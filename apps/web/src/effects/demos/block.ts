import type { Look } from '../look';
import { smooth } from '../motion';
import { CELL, apart, digit, type Brush } from '../strokes';

export const SIDE = CELL * 3;

export interface Demo {
  length: number;
  draw(brush: Brush, look: Look, seconds: number): void;
}

export interface Added {
  mark: number;
  color: string;
  scale?: number;
  alpha?: number;
}

interface BlockOptions {
  alphaOf?: (cell: number) => number;
  added?: Record<number, Added>;
  lit?: Record<number, { color: string; alpha: number }>;
}

export const GIVEN = [4, 0, 8, 0, 1, 6, 2, 9, 0];
const MINE = new Set([0, 4, 6]);
const INSET = 7;

export const middle = (cell: number) => ({
  x: ((cell % 3) + 0.5) * CELL,
  y: (Math.floor(cell / 3) + 0.5) * CELL,
});

export const colorIn = (look: Look, cell: number) => (MINE.has(cell) ? look.mine : look.ink);

export function block(
  brush: Brush,
  look: Look,
  { alphaOf = () => 1, added = {}, lit = {} }: BlockOptions = {},
): void {
  brush.fillStyle = look.panel;
  brush.fillRect(0, 0, SIDE, SIDE);
  for (const [cell, { color, alpha }] of Object.entries(lit)) {
    if (alpha <= 0) continue;
    const { x, y } = middle(Number(cell));
    apart(brush, () => {
      brush.globalAlpha = alpha;
      brush.fillStyle = color;
      brush.beginPath();
      brush.roundRect(
        x - CELL / 2 + INSET,
        y - CELL / 2 + INSET,
        CELL - INSET * 2,
        CELL - INSET * 2,
        20,
      );
      brush.fill();
    });
  }
  brush.strokeStyle = look.line;
  brush.lineWidth = 2;
  brush.beginPath();
  for (const line of [CELL, CELL * 2]) {
    brush.moveTo(line, 16);
    brush.lineTo(line, SIDE - 16);
    brush.moveTo(16, line);
    brush.lineTo(SIDE - 16, line);
  }
  brush.stroke();

  const inkOn = (cell: number, color: string) => {
    const light = lit[cell];
    return light?.color === look.chosen && light.alpha > 0.5 ? look.chosenInk : color;
  };
  GIVEN.forEach((mark, cell) => {
    if (mark === 0) return;
    const { x, y } = middle(cell);
    digit(brush, mark, x, y, { color: inkOn(cell, colorIn(look, cell)), alpha: alphaOf(cell) });
  });
  for (const [cell, { mark, color, scale, alpha }] of Object.entries(added)) {
    const { x, y } = middle(Number(cell));
    digit(brush, mark, x, y, { color: inkOn(Number(cell), color), scale, alpha });
  }
}

export function scene(brush: Brush, { isDark }: Look): void {
  const air = brush.createLinearGradient(0, 0, 0, SIDE);
  air.addColorStop(0, isDark ? '#232c37' : '#fdfeff');
  air.addColorStop(0.72, isDark ? '#1c242d' : '#f2f5f9');
  air.addColorStop(1, isDark ? '#171e26' : '#e3e9f0');
  brush.fillStyle = air;
  brush.fillRect(0, 0, SIDE, SIDE);
}

export function ground(
  brush: Brush,
  { isDark }: Look,
  x: number,
  y: number,
  width: number,
  height: number,
  alpha = 1,
): void {
  if (alpha <= 0) return;
  const tone = isDark ? '0 0 0' : '34 48 63';
  apart(brush, () => {
    brush.translate(x, y);
    brush.scale(1, height / width);
    const shade = brush.createRadialGradient(0, 0, 0, 0, 0, width);
    shade.addColorStop(0, `rgb(${tone} / ${(isDark ? 0.55 : 0.34) * alpha})`);
    shade.addColorStop(0.55, `rgb(${tone} / ${(isDark ? 0.3 : 0.17) * alpha})`);
    shade.addColorStop(1, `rgb(${tone} / 0)`);
    brush.fillStyle = shade;
    brush.fillRect(-width, -width, width * 2, width * 2);
  });
}

export function standing(
  brush: Brush,
  look: Look,
  mark: number,
  x: number,
  y: number,
  size: number,
  color: string,
  { turn = 0, lift = 0, hasShadow = true } = {},
): void {
  if (hasShadow) ground(brush, look, x, y + 4, size * 0.3, size * 0.05, 1 - smooth(0, 80, lift));
  apart(brush, () => {
    brush.translate(x, y - lift);
    brush.rotate(turn);
    brush.font = `${size}px 'DM Serif Display', serif`;
    brush.textAlign = 'center';
    brush.textBaseline = 'alphabetic';
    brush.fillStyle = color;
    brush.fillText(String(mark), 0, 0);
  });
}
