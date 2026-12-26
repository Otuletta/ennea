import { LESSONS } from '@sudoku/model';

export interface PathShape {
  image: 'flat' | 'upright';
  columns: number;
  pitch: { x: number; y: number };
  size: { width: number; height: number };
  origin: { x: number; y: number };
}

export const FLAT: PathShape = {
  image: 'flat',
  columns: 6,
  pitch: { x: 122 / 35, y: 170 / 35 },
  size: { width: 27, height: 30.393 },
  origin: { x: 13.5, y: 12.876 },
};

export const UPRIGHT: PathShape = {
  image: 'upright',
  columns: 4,
  pitch: { x: 76 / 24, y: 80 / 24 },
  size: { width: 26.4, height: 20.498 },
  origin: { x: 17.95, y: 1.199 },
};

export interface Stretch {
  row: number;
  from: number;
  to: number;
}

export const rowOf = (index: number, { columns }: PathShape) => Math.floor(index / columns);

export function columnOf(index: number, { columns }: PathShape): number {
  const along = index % columns;
  return Math.floor(index / columns) % 2 === 0 ? along : columns - 1 - along;
}

export function stretchesOf(isTied: (index: number) => boolean, shape: PathShape): Stretch[] {
  const stretches: Stretch[] = [];
  LESSONS.forEach((_, index) => {
    if (!isTied(index)) return;
    const [row, column] = [rowOf(index, shape), columnOf(index, shape)];
    const last = stretches.at(-1);
    const isNext = last?.row === row && (column === last.to + 1 || column === last.from - 1);
    if (!isNext) stretches.push({ row, from: column, to: column });
    else if (column > last.to) last.to = column;
    else last.from = column;
  });
  return stretches;
}
