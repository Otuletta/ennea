import { randomUUID } from 'node:crypto';

import type { Action, Rules, RunRequest, SavedGame, Square } from '@sudoku/model';

import { solve } from './solver';

export const FIRST =
  '...5.314.....1..8.....4.3.9..6..5.1.1..934..8.5.1..2..3.5.7.....8..2.....693.1...';
export const SECOND =
  '..4.8.71......7.....6.2.5835....6.....87.13.....8....4647.3.8.....4......53.1.9..';

const RULES: Rules = { feedback: 'instant', mistakeLimit: 3, hintLimit: 3, tidyNotes: true };
const START = 1_000;
const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

interface Play {
  givens?: string;
  rules?: Partial<Rules>;
  pace?: number;
  mistakes?: number;
  isHelped?: boolean;
  solves?: number;
}

export function playedGame(play: Play = {}): SavedGame {
  const { givens = FIRST, rules, pace = 2_000, mistakes = 0, isHelped = false, solves } = play;
  const board = boardOf(givens);
  const answers = solve(board);
  const open = openIn(board);
  const place = (cell: number, digit: number): Action => ({ type: 'place', cell, digit });

  const [first] = open as [number];
  const slips = DIGITS.filter((digit) => digit !== answers[first]).slice(0, mistakes);
  const actions: Action[] = [
    ...(isHelped ? [{ type: 'requestHint' } as const] : []),
    ...slips.map((digit) => place(first, digit)),
    ...open.slice(0, solves).map((cell) => place(cell, answers[cell]!)),
  ];
  return {
    puzzle: { givens, level: 'medium' },
    rules: { ...RULES, ...rules },
    startedAt: START,
    journal: actions.map((action, turn) => ({ at: START + (turn + 1) * pace, action })),
  };
}

export function boardOf(givens: string): Square[] {
  return [...givens].map((digit) =>
    Number(digit) ? { kind: 'given', value: Number(digit) } : { kind: 'notes', value: [] },
  );
}

export function openIn(board: Square[]): number[] {
  return board.flatMap(({ kind }, cell) => (kind === 'notes' ? [cell] : []));
}

export function runOf(name: string, game: SavedGame = playedGame()): RunRequest {
  return { run: randomUUID(), name, game };
}
