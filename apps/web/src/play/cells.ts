import type { Candidate, House } from '../engine';

export const CELLS = Array.from({ length: 81 }, (_, cell) => cell);
export const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];
export const ROWS = Array.from({ length: 9 }, (_, row) => CELLS.slice(row * 9, row * 9 + 9));
export const CENTER = 40;

export const rowOf = (cell: number) => Math.floor(cell / 9);
export const columnOf = (cell: number) => cell % 9;
export const blockOf = (cell: number) =>
  Math.floor(rowOf(cell) / 3) * 3 + Math.floor(columnOf(cell) / 3);

const GUTTER = 0.013;
const SPAN = (1 - 2 * GUTTER) / 9;

export const middleOf = (line: number) =>
  (line + 0.5) * SPAN * 9 + Math.floor(line / 3) * GUTTER * 9;
export const shiftOf = (line: number) => (middleOf(line) - line - 0.5) * 100;

export function distance(from: number, to: number): number {
  return Math.hypot(rowOf(from) - rowOf(to), columnOf(from) - columnOf(to));
}

export function cellsOf({ kind, index }: House): number[] {
  const groupOf = { row: rowOf, column: columnOf, block: blockOf }[kind];
  return CELLS.filter((cell) => groupOf(cell) === index);
}

export function areaOf({ kind, index }: House) {
  if (kind === 'row') return { x: 0, y: index, width: 9, height: 1 };
  if (kind === 'column') return { x: index, y: 0, width: 1, height: 9 };
  return { x: (index % 3) * 3, y: Math.floor(index / 3) * 3, width: 3, height: 3 };
}

const NOTE_STEP = 0.28;

export function pointOf({ cell, digit }: Candidate) {
  return {
    x: middleOf(columnOf(cell)) + (((digit - 1) % 3) - 1) * NOTE_STEP,
    y: middleOf(rowOf(cell)) + (Math.floor((digit - 1) / 3) - 1) * NOTE_STEP,
  };
}
