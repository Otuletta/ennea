import type { Level } from '@sudoku/model';

import { CELLS, columnOf, rowOf } from '../play/cells';

export interface Landscape {
  digits: number[];
  heights: number[];
  beacon: number;
}

const GIVENS: Record<Level, string> = {
  beginner: '5........7.852..1..937185..1....9..5.891.723.4..6....7..246135..6..357.1........9',
  easy: '43..1....6.5......79.54...1.8.7...6.5.7.9.3.4.4...3.5.3...71.86......2.3....6..45',
  medium: '9.........7...1....356.7...54..6..2.39.8.5.14.6..1..75...3.256....4...3.........2',
  hard: '..........753..2..4.82..6...369..8..8..6.7..9..9..256...4..91.7..3..695..........',
  expert: '....2....925..1...7.89....1.9.2..4....2...3....1..3.8.5....61.8...7..964....1....',
  master: '.21......8..4.....9.5.12........8.4.54.....91.3.5........25.7.3.....6..5......42.',
};

const FLAT = 0.16;
const LOWEST = 0.42;
const STEP = 0.27;
const TALL = 7;
const STAGE = { column: 5.4, row: 4.1 };

export const PLAIN: Landscape = {
  digits: CELLS.map(() => 0),
  heights: CELLS.map(() => FLAT),
  beacon: -1,
};

export const LANDSCAPES = Object.fromEntries(
  Object.entries(GIVENS).map(([level, givens]) => [level, raise(givens)]),
) as Record<Level, Landscape>;

function raise(givens: string): Landscape {
  const digits = [...givens].map((given) => Number(given) || 0);
  const toStage = (cell: number) =>
    Math.hypot(columnOf(cell) - STAGE.column, rowOf(cell) - STAGE.row);
  return {
    digits,
    heights: digits.map((digit) => (digit === 0 ? FLAT : LOWEST + digit * STEP)),
    beacon: CELLS.filter((cell) => digits[cell]! >= TALL).reduce((best, cell) =>
      toStage(cell) < toStage(best) ? cell : best,
    ),
  };
}
