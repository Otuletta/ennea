import { SHADERS, type ShaderName } from './shaders';

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Settings {
  seconds?: number;
  amount?: number;
  variant?: number;
  isDark?: boolean;
  area?: readonly [number, number, number, number];
  ink?: readonly [number, number, number];
  detail?: number;
  texture?: HTMLImageElement | HTMLCanvasElement | null;
}

const LARGEST = 1280;
const VERTEX = `#version 300 es
in vec2 corner;
void main() { gl_Position = vec4(corner, 0, 1); }`;

interface Glass {
  canvas: HTMLCanvasElement;
  gl: WebGL2RenderingContext;
  programs: Map<ShaderName, WebGLProgram>;
  stills: WeakMap<HTMLImageElement, WebGLTexture>;
  moving: WebGLTexture;
}

let glass: Glass | null | undefined;

export function pour(
  context: CanvasRenderingContext2D,
  shader: ShaderName,
  box: Box,
  settings: Settings,
): boolean {
  glass ??= open();
  if (!glass || settings.texture === null) return false;
  const { a, b } = context.getTransform();
  const scale = Math.hypot(a, b) * (settings.detail ?? 1);
  const width = Math.min(LARGEST, Math.max(1, Math.round(box.width * scale)));
  const height = Math.min(LARGEST, Math.max(1, Math.round(box.height * scale)));
  fit(glass, width, height);
  if (!run(glass, shader, width, height, settings)) return false;
  const top = glass.canvas.height - height;
  context.drawImage(glass.canvas, 0, top, width, height, box.x, box.y, box.width, box.height);
  return true;
}

function open(): Glass | null {
  const canvas = document.createElement('canvas');
  canvas.width = 0;
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) return null;
  canvas.addEventListener('webglcontextlost', () => (glass = undefined), { once: true });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return { canvas, gl, programs: new Map(), stills: new WeakMap(), moving: textureIn(gl) };
}

function fit({ canvas }: Glass, width: number, height: number): void {
  if (canvas.width < width) canvas.width = width;
  if (canvas.height < height) canvas.height = height;
}

function run(
  { gl, programs, stills, moving, canvas }: Glass,
  shader: ShaderName,
  width: number,
  height: number,
  settings: Settings,
): boolean {
  const program = programs.get(shader) ?? compile(gl, SHADERS[shader]);
  if (!program) return false;
  programs.set(shader, program);
  gl.useProgram(program);
  gl.viewport(0, 0, width, height);
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(0, 0, Math.min(canvas.width, width + 1), Math.min(canvas.height, height + 1));

  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform2f(at('size'), width, height);
  gl.uniform1f(at('seconds'), settings.seconds ?? 0);
  gl.uniform1f(at('amount'), settings.amount ?? 1);
  gl.uniform1f(at('variant'), settings.variant ?? 1);
  gl.uniform1f(at('dark'), settings.isDark ? 1 : 0);
  gl.uniform4fv(at('area'), settings.area ?? [0, 0, 1, 1]);
  gl.uniform3fv(at('ink'), settings.ink ?? [0, 0, 0]);
  if (settings.texture) bind(gl, stills, moving, settings.texture);

  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  return true;
}

function bind(
  gl: WebGL2RenderingContext,
  stills: WeakMap<HTMLImageElement, WebGLTexture>,
  moving: WebGLTexture,
  source: HTMLImageElement | HTMLCanvasElement,
): void {
  const isStill = source instanceof HTMLImageElement;
  const known = isStill ? stills.get(source) : undefined;
  const texture = known ?? (isStill ? textureIn(gl) : moving);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  if (known) return;
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  if (isStill) stills.set(source, texture);
}

function textureIn(gl: WebGL2RenderingContext): WebGLTexture {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

function compile(gl: WebGL2RenderingContext, source: string): WebGLProgram | null {
  const program = gl.createProgram();
  for (const [type, text] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, source],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, 'corner');
  gl.linkProgram(program);
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;
  console.error(gl.getProgramInfoLog(program));
  return null;
}
