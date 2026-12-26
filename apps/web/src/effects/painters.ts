import { ICONS } from '../components/icons';

type Painter = (
  context: CanvasRenderingContext2D,
  size: number,
  color: string,
  mark: string,
) => void;

const SPRITE = 64;
const ICON_GRID = 24;
const sprites = new Map<string, HTMLCanvasElement>();
const paths = new Map<string, Path2D>();

export type Shape =
  | 'glow'
  | 'smoke'
  | 'dot'
  | 'shard'
  | 'crystal'
  | 'streak'
  | 'ring'
  | 'glyph'
  | 'icon'
  | 'badge'
  | 'tile'
  | 'coin'
  | 'star';

export const painters: Record<Shape, Painter> = {
  glow(context, size, color) {
    context.drawImage(spriteOf(color, 0.12), -size, -size, size * 2, size * 2);
  },
  smoke(context, size, color) {
    context.drawImage(spriteOf(color, 0), -size, -size, size * 2, size * 2);
  },
  dot(context, size, color) {
    context.fillStyle = color;
    context.beginPath();
    context.arc(0, 0, size, 0, Math.PI * 2);
    context.fill();
  },
  shard(context, size, color) {
    polygon(context, color, [
      [-size, -size * 0.4],
      [size * 0.5, -size * 0.8],
      [size, size * 0.3],
      [-size * 0.3, size * 0.8],
    ]);
  },
  crystal(context, size, color) {
    polygon(context, color, [
      [0, -size * 1.5],
      [size * 0.45, 0],
      [0, size * 1.5],
      [-size * 0.45, 0],
    ]);
  },
  streak(context, size, color) {
    context.strokeStyle = color;
    context.lineWidth = Math.max(1, size * 0.16);
    context.lineCap = 'round';
    context.beginPath();
    context.moveTo(-size, 0);
    context.lineTo(size, 0);
    context.stroke();
  },
  ring(context, size, color) {
    context.strokeStyle = color;
    context.lineWidth = Math.max(1.5, size * 0.06);
    context.beginPath();
    context.arc(0, 0, size, 0, Math.PI * 2);
    context.stroke();
  },
  glyph(context, size, color, mark) {
    context.fillStyle = color;
    context.font = `500 ${size}px 'Urbanist Variable', sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(mark, 0, 0);
  },
  icon(context, size, color, mark) {
    const scale = size / ICON_GRID;
    context.scale(scale, scale);
    context.translate(-ICON_GRID / 2, -ICON_GRID / 2);
    context.strokeStyle = color;
    context.lineWidth = 1.8;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.stroke(pathOf(ICONS[mark as keyof typeof ICONS]));
  },
  badge(context, size, color, mark) {
    painters.dot(context, size, color, '');
    context.globalCompositeOperation = 'destination-out';
    painters.icon(context, size * 1.25, color, mark);
  },
  tile(context, size, color) {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(-size * 0.28, -size, size * 0.56, size, size * 0.12);
    context.fill();
  },
  coin(context, size, color) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(0, 0, size * Math.abs(Math.cos(performance.now() / 90)), size, 0, 0, 7);
    context.fill();
  },
  star(context, size, color) {
    context.fillStyle = color;
    context.beginPath();
    for (let point = 0; point < 8; point += 1) {
      const reach = point % 2 === 0 ? size : size * 0.28;
      const angle = (point / 8) * Math.PI * 2;
      context.lineTo(Math.sin(angle) * reach, -Math.cos(angle) * reach);
    }
    context.fill();
  },
};

function polygon(context: CanvasRenderingContext2D, color: string, corners: number[][]): void {
  context.fillStyle = color;
  context.beginPath();
  corners.forEach(([x, y]) => context.lineTo(x!, y!));
  context.fill();
}

function pathOf(shape: string): Path2D {
  const path = paths.get(shape) ?? new Path2D(shape);
  paths.set(shape, path);
  return path;
}

function spriteOf(color: string, core: number): HTMLCanvasElement {
  const name = `${color}/${core}`;
  const known = sprites.get(name);
  if (known) return known;
  const sprite = document.createElement('canvas');
  sprite.width = SPRITE;
  sprite.height = SPRITE;
  const context = sprite.getContext('2d')!;
  const center = SPRITE / 2;
  const shade = context.createRadialGradient(center, center, 0, center, center, center);
  shade.addColorStop(0, color);
  shade.addColorStop(core, color);
  shade.addColorStop(1, `${color}00`);
  context.fillStyle = shade;
  context.fillRect(0, 0, SPRITE, SPRITE);
  sprites.set(name, sprite);
  return sprite;
}
