import type { Square } from '@sudoku/model';

const CELLS = Array.from({ length: 81 }, (_, cell) => cell);
const blockOf = (cell: number) => Math.floor(cell / 27) * 3 + Math.floor((cell % 9) / 3);
const sees = (a: number, b: number) =>
  a !== b &&
  (a % 9 === b % 9 || Math.floor(a / 9) === Math.floor(b / 9) || blockOf(a) === blockOf(b));
const PEERS = CELLS.map((cell) => CELLS.filter((other) => sees(cell, other)));

export function solve(board: Square[]): number[] {
  const grid = board.map((square) => (square.kind === 'notes' ? 0 : square.value));
  if (!fill(grid)) throw new Error('The board has no solution');
  return grid;
}

function fill(grid: number[]): boolean {
  let best: { cell: number; digits: number[] } | null = null;
  for (const cell of CELLS) {
    if (grid[cell] !== 0) continue;
    const seen = new Set(PEERS[cell]!.map((peer) => grid[peer]));
    const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((digit) => !seen.has(digit));
    if (!best || digits.length < best.digits.length) best = { cell, digits };
  }
  if (!best) return true;
  for (const digit of best.digits) {
    grid[best.cell] = digit;
    if (fill(grid)) return true;
  }
  grid[best.cell] = 0;
  return false;
}
