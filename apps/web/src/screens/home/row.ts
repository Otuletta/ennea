import type { Level } from '@sudoku/model';

import { figureOf, turned } from '../../components/figures';

export type Pick = Level | 'daily';

export interface Frame {
  from: number;
  to: number;
  size: number;
  gap: number;
}

export interface Standing {
  digit: number;
  x: number;
  y: number;
  tilt: number;
  scale: number;
  reach: number;
}

const ROWS: Record<Pick, readonly (readonly [digit: number, tilt: number])[]> = {
  beginner: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => [digit, 0]),
  easy: [1, 3, 2, 4, 5, 6, 8, 7, 9].map((digit) => [digit, 0]),
  medium: [
    [4, 0],
    [1, 8],
    [2, 0],
    [7, 0],
    [3, -9],
    [6, 0],
    [5, 0],
    [9, 0],
    [8, 7],
  ],
  hard: [
    [7, 0],
    [2, -12],
    [9, 0],
    [1, 14],
    [6, 0],
    [3, 90],
    [8, 0],
    [4, -8],
    [5, 10],
  ],
  expert: [
    [5, 12],
    [8, 90],
    [3, 0],
    [9, -14],
    [1, 16],
    [7, 0],
    [2, 90],
    [6, -10],
    [4, 0],
  ],
  master: [
    [6, 90],
    [3, -14],
    [8, 0],
    [5, 180],
    [1, 18],
    [9, 90],
    [4, -12],
    [7, 180],
    [2, 14],
  ],
  daily: [
    [2, 0],
    [6, 0],
    [1, 10],
    [9, 0],
    [4, 0],
    [8, -9],
    [3, 0],
    [7, 0],
    [5, 0],
  ],
};

export function rowOf(pick: Pick, { from, to, size, gap }: Frame): Standing[] {
  const figures = ROWS[pick].map(([digit, tilt]) => ({
    digit,
    tilt,
    ...turned(figureOf(digit, size), tilt),
  }));
  const total = figures.reduce((sum, { width }) => sum + width, gap * (figures.length - 1));
  const scale = Math.min(1, (to - from) / total);
  let edge = (from + to - total * scale) / 2;
  return figures
    .map(({ digit, tilt, width, height }) => {
      const reach = (width * scale) / 2;
      const standing = { digit, tilt, scale, reach, x: edge + reach, y: (-height * scale) / 2 };
      edge += (width + gap) * scale;
      return standing;
    })
    .sort((one, other) => one.digit - other.digit);
}
