import { columnOf, rowOf } from '../play/cells';
import type { Framing } from './framing';
import fragmentSource from './relief.frag.glsl?raw';
import vertexSource from './screen.vert.glsl?raw';

export interface Picture {
  heights: number[];
  digits: number[];
  glows: number[];
  look: [x: number, y: number];
  isDark: boolean;
  framing: Framing;
}

const FONT = '"Urbanist Variable"';
const DIGITS = '123456789';
const STAMP = 160;
const BEACONS = 2;
const FAINTEST = 0.02;
const GOLDEN = [0.7549, 0.5698] as const;

export class Painter {
  readonly #gl: WebGL2RenderingContext;
  readonly #program: WebGLProgram;
  readonly #places = new Map<string, WebGLUniformLocation | null>();

  private constructor(gl: WebGL2RenderingContext, program: WebGLProgram, stamps: TexImageSource) {
    this.#gl = gl;
    this.#program = program;
    gl.useProgram(program);

    addTexture(gl, 0, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stamps);
    gl.uniform1i(this.#place('numerals'), 0);
    addTexture(gl, 1, gl.NEAREST);
    gl.uniform1i(this.#place('columns'), 1);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA);
  }

  static async on(canvas: HTMLCanvasElement): Promise<Painter | null> {
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return null;
    const [program, stamps] = await Promise.all([link(gl), drawNumerals()]);
    return program && new Painter(gl, program, stamps);
  }

  paint({ heights, digits, glows, look, isDark, framing }: Picture, pass: number): void {
    const gl = this.#gl;
    const { width, height } = gl.canvas;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(this.#place('resolution'), width, height);
    gl.uniform2f(this.#place('jitter'), ...jitterOf(pass));
    gl.uniform1f(this.#place('dark'), Number(isDark));
    gl.uniform2f(this.#place('look'), ...look);
    gl.uniform2f(this.#place('angle'), framing.yaw, framing.pitch);
    gl.uniform1f(this.#place('zoom'), framing.zoom);
    gl.uniform2f(this.#place('shift'), ...framing.shift);
    gl.uniform4fv(this.#place('beacons'), beaconsOf(heights, glows));

    const columns = heights.flatMap((height, cell) => [height, digits[cell]!, glows[cell]!, 0]);
    const texels = new Float32Array(columns);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, heights.length, 1, 0, gl.RGBA, gl.FLOAT, texels);

    gl.blendColor(0, 0, 0, 1 / (pass + 1));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  #place(name: string): WebGLUniformLocation | null {
    if (!this.#places.has(name)) {
      this.#places.set(name, this.#gl.getUniformLocation(this.#program, name));
    }
    return this.#places.get(name)!;
  }
}

function jitterOf(pass: number): [number, number] {
  if (pass === 0) return [0, 0];
  return [((pass * GOLDEN[0]) % 1) - 0.5, ((pass * GOLDEN[1]) % 1) - 0.5];
}

function beaconsOf(heights: number[], glows: number[]): number[] {
  const place = (line: number) => line + 0.2 * Math.floor(line / 3) - 4.2;
  const lit = glows.flatMap((glow, cell) => (glow > FAINTEST ? [cell] : []));
  const beacons = lit
    .sort((a, b) => glows[b]! - glows[a]!)
    .slice(0, BEACONS)
    .flatMap((cell) => [
      place(columnOf(cell)),
      heights[cell]! * 0.8,
      place(rowOf(cell)),
      glows[cell]!,
    ]);
  return [...beacons, ...Array(BEACONS * 4 - beacons.length).fill(0)];
}

async function link(gl: WebGL2RenderingContext): Promise<WebGLProgram | null> {
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);

  while (parallel && !gl.isContextLost()) {
    if (gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) break;
    await new Promise(requestAnimationFrame);
  }
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

function addTexture(gl: WebGL2RenderingContext, unit: number, filter: number): void {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

async function drawNumerals(): Promise<HTMLCanvasElement> {
  const font = `600 ${STAMP * 0.92}px ${FONT}`;
  await document.fonts.load(font, DIGITS).catch(() => undefined);

  const sheet = document.createElement('canvas');
  sheet.width = STAMP * DIGITS.length;
  sheet.height = STAMP;
  const pen = sheet.getContext('2d')!;
  pen.font = `${font}, sans-serif`;
  pen.textAlign = 'center';
  pen.fillRect(0, 0, sheet.width, sheet.height);
  pen.fillStyle = 'white';
  for (const [index, digit] of [...DIGITS].entries()) {
    pen.fillText(digit, (index + 0.5) * STAMP, STAMP * 0.82);
  }
  return sheet;
}
