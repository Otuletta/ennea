import { pour } from './glass';
import type { Look } from './look';
import { clamp, scatter } from './motion';
import { drawFrame, pictureOf, type PictureName, type SheetName } from './pictures';

export const CELL = 440 / 3;

export type Brush = CanvasRenderingContext2D;

export interface Shadow {
  blur?: number;
  across?: number;
  down?: number;
  strength?: number;
}

export interface Pose extends Shadow {
  turn?: number;
  alpha?: number;
  scale?: number;
}

export interface Inking {
  color: string;
  size?: number;
  scale?: number;
  alpha?: number;
  turn?: number;
}

const sheets = new Map<string, Brush>();

export function sheetFor(name: string, side: number): Brush {
  let sheet = sheets.get(name);
  if (sheet) {
    sheet.setTransform(1, 0, 0, 1, 0, 0);
    sheet.clearRect(0, 0, side, side);
    return sheet;
  }
  const canvas = document.createElement('canvas');
  canvas.width = side;
  canvas.height = side;
  sheet = canvas.getContext('2d')!;
  sheets.set(name, sheet);
  return sheet;
}

export function sheetWith(
  name: string,
  side: number,
  draw: (sheet: Brush) => void,
): HTMLCanvasElement {
  if (!sheets.has(name)) draw(sheetFor(name, side));
  return sheets.get(name)!.canvas;
}

const shadeOf = ({ isDark }: Look, light: number, dark: number, strength = 1) =>
  isDark ? `rgb(0 0 0 / ${dark * strength})` : `rgb(34 48 63 / ${light * strength})`;

const stretchOf = (brush: Brush) => {
  const { a, b } = brush.getTransform();
  return Math.hypot(a, b);
};

export function apart(brush: Brush, draw: () => void): void {
  brush.save();
  draw();
  brush.restore();
}

export function castShadow(
  brush: Brush,
  look: Look,
  { blur = 12, across = 6, down = 12, strength = 1 }: Shadow = {},
): void {
  const stretch = stretchOf(brush);
  brush.shadowColor = shadeOf(look, 0.36, 0.6, strength);
  brush.shadowBlur = blur * stretch;
  brush.shadowOffsetX = across * stretch;
  brush.shadowOffsetY = down * stretch;
}

export function digit(
  brush: Brush,
  mark: string | number,
  x: number,
  y: number,
  { color, size = 108, scale = 1, alpha = 1, turn = 0 }: Inking,
): void {
  if (alpha <= 0 || scale <= 0) return;
  apart(brush, () => {
    brush.globalAlpha *= alpha;
    brush.translate(x, y);
    brush.rotate(turn);
    brush.scale(scale, scale);
    brush.fillStyle = color;
    brush.font = `${size}px 'DM Serif Display', serif`;
    brush.textAlign = 'center';
    brush.textBaseline = 'alphabetic';
    brush.fillText(String(mark), 0, size * 0.355);
  });
}

function pose(
  brush: Brush,
  look: Look,
  x: number,
  y: number,
  { turn = 0, alpha = 1, scale = 1, ...shadow }: Pose,
  draw: () => void,
): void {
  if (alpha <= 0 || scale <= 0) return;
  apart(brush, () => {
    brush.globalAlpha *= alpha;
    if (shadow.strength !== 0) castShadow(brush, look, shadow);
    brush.translate(x, y);
    brush.rotate(turn);
    brush.scale(scale, scale);
    draw();
  });
}

export function object(
  brush: Brush,
  look: Look,
  name: PictureName,
  x: number,
  y: number,
  size: number,
  how: Pose = {},
): void {
  const picture = pictureOf(name);
  if (!picture) return;
  pose(brush, look, x, y, how, () => brush.drawImage(picture, -size / 2, -size / 2, size, size));
}

export function turning(
  brush: Brush,
  look: Look,
  name: SheetName,
  progress: number,
  x: number,
  y: number,
  size: number,
  how: Pose = {},
): void {
  pose(brush, look, x, y, how, () => drawFrame(brush, name, progress, -size / 2, -size / 2, size));
}

export function glow(
  brush: Brush,
  x: number,
  y: number,
  radius: number,
  alpha: number,
  tone = '240 176 92',
): void {
  if (alpha <= 0) return;
  const light = brush.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, `rgb(255 240 206 / ${alpha})`);
  light.addColorStop(0.2, `rgb(${tone} / ${alpha * 0.7})`);
  light.addColorStop(0.55, `rgb(${tone} / ${alpha * 0.2})`);
  light.addColorStop(1, `rgb(${tone} / 0)`);
  brush.fillStyle = light;
  brush.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

export function sparks(
  brush: Brush,
  x: number,
  y: number,
  { count, seconds, speed, seed }: { count: number; seconds: number; speed: number; seed: number },
): void {
  apart(brush, () => {
    brush.lineCap = 'round';
    for (let spark = 0; spark < count; spark += 1) {
      const t = (seconds * 1.6 + scatter(seed + spark)) % 1;
      const angle = scatter(seed + spark * 3.1) * Math.PI * 2;
      const reach = speed * (0.4 + 0.6 * scatter(seed + spark * 7.7)) * t;
      const left = 1 - t;
      const [across, down] = [Math.cos(angle), Math.sin(angle)];
      const [atX, atY] = [x + across * reach, y + down * reach + 46 * t * t];
      brush.strokeStyle = `rgb(${t < 0.35 ? '255 226 160' : '226 140 58'} / ${left})`;
      brush.lineWidth = 2.8 * left + 0.4;
      brush.beginPath();
      brush.moveTo(atX, atY);
      brush.lineTo(atX - across * 9 * left, atY - down * 9 * left);
      brush.stroke();
    }
  });
}

export function rings(
  brush: Brush,
  x: number,
  y: number,
  {
    seconds,
    from,
    by,
    color,
    width = 7,
  }: {
    seconds: number;
    from: number;
    by: number;
    color: string;
    width?: number;
  },
): void {
  for (let ring = 0; ring < 2; ring += 1) {
    const t = clamp(seconds - ring * 0.18);
    if (t <= 0 || t >= 1) continue;
    apart(brush, () => {
      brush.globalAlpha *= (1 - t) * 0.65;
      brush.strokeStyle = color;
      brush.lineWidth = width * (1 - t) + 0.6;
      brush.beginPath();
      brush.arc(x, y, from + by * t, 0, Math.PI * 2);
      brush.stroke();
    });
  }
}

export function puff(
  brush: Brush,
  look: Look,
  x: number,
  y: number,
  radius: number,
  {
    seconds,
    seed,
    alpha = 1,
    isSooty = false,
    detail = 1,
  }: {
    seconds: number;
    seed: number;
    alpha?: number;
    isSooty?: boolean;
    detail?: number;
  },
): void {
  if (alpha <= 0 || radius <= 0) return;
  const side = radius / 0.34;
  apart(brush, () => {
    brush.globalAlpha *= alpha;
    pour(
      brush,
      'puff',
      { x: x - side / 2, y: y - side / 2, width: side, height: side },
      { seconds, variant: seed, amount: isSooty ? 1 : 0, isDark: look.isDark, detail },
    );
  });
}

export function twinkles(
  brush: Brush,
  x: number,
  y: number,
  seconds: number,
  { count = 7, alpha = 1, spread = 122 }: { count?: number; alpha?: number; spread?: number } = {},
): void {
  apart(brush, () => {
    brush.fillStyle = '#fff3d2';
    brush.shadowColor = 'rgb(214 150 60 / 0.9)';
    brush.shadowBlur = 8 * stretchOf(brush);
    for (let star = 0; star < count; star += 1) {
      const t = (seconds * 0.55 + scatter(star * 3)) % 1;
      const reach = (6 + 11 * scatter(star * 7)) * Math.sin(t * Math.PI) * alpha;
      if (reach < 1) continue;
      const centerX = x + (scatter(star + 2) - 0.5) * spread;
      const centerY = y + (scatter(star * 5 + 1) - 0.5) * spread;
      brush.beginPath();
      for (let point = 0; point < 8; point += 1) {
        const radius = point % 2 === 1 ? reach * 0.16 : reach;
        const angle = (point * Math.PI) / 4;
        brush.lineTo(centerX + Math.cos(angle) * radius, centerY + Math.sin(angle) * radius);
      }
      brush.fill();
    }
  });
}
