import type { Action, SavedGame } from '../src/engine/types';

export interface Fixture {
  level: SavedGame['puzzle']['level'];
  givens: string;
  solution: string;
}

export const MEDIUM: Fixture = {
  level: 'medium',
  givens: '......8......85..37..93..5..91..87.467.....982.47..31..5..21..68..69......6......',
  solution: '543176829129485673768932451391258764675314298284769315457821936812693547936547182',
};

const HARD: Fixture = {
  level: 'hard',
  givens: '..5.2..6.......47...78.1.35........9..47.92..3........79.5.48...51.......8..9.6..',
  solution: '945327168138956472627841935872463519564719283319285746796534821251678394483192657',
};

const SOLVED_BEFORE_SKYSCRAPER = [
  17, 79, 5, 47, 67, 8, 6, 80, 68, 24, 70, 61, 71, 62, 72, 69, 75, 44, 53, 0, 12,
];

export function savedGame(
  { level, givens, solution }: Fixture,
  solved: number[] = [],
  hintLimit: number | null = 3,
): SavedGame {
  const startedAt = Date.now() - 60_000;
  const place = (cell: number): Action => ({ type: 'place', cell, digit: Number(solution[cell]) });
  return {
    puzzle: { givens, level },
    rules: { feedback: 'instant', mistakeLimit: 3, hintLimit, tidyNotes: true },
    startedAt,
    journal: solved.map((cell, index) => ({ at: startedAt + index * 1000, action: place(cell) })),
  };
}

export const beforeSkyscraper = () => savedGame(HARD, SOLVED_BEFORE_SKYSCRAPER, null);
