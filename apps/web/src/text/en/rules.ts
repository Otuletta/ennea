import type { House } from '@sudoku/model';

import type * as es from '../es';
import { text } from './general';

const THIS: Record<House['kind'], string> = {
  row: 'this row',
  column: 'this column',
  block: 'this block',
};

export const rulesText: typeof es.rulesText = {
  title: 'How to play',
  step: (step, total) => `Step ${step} of ${total}`,

  steps: {
    board: {
      title: 'The board',
      body: 'Fill the empty cells with digits from 1 to 9. The ones already there never change.',
    },
    rule: {
      title: 'No repeats',
      body: 'Every row, every column and every 3×3 block holds all nine digits, once each.',
    },
    notes: {
      title: 'That’s it',
      body: 'Not sure? Jot down the digits that fit with “Notes”. “Auto” jots them all down.',
    },
    keys: { title: 'With the keyboard' },
    end: {
      title: 'You know how to play',
      body: 'Fill the board without repeating a digit. The last one wins the game.',
    },
  },
  help: (limit) => ({
    title: 'Mistakes and hints',
    body: [
      'Every wrong digit is a mistake.',
      limit === null ? 'You play without a limit.' : `The game ends at ${text.limit(limit)}.`,
      'If you get stuck, ask for a hint.',
    ].join(' '),
  }),

  skip: 'Skip',
  tryIt: 'Your turn',
  task: (kind) => `Only one digit is missing from ${THIS[kind]}. Place it.`,
  missed: (kind) => `That one is already in ${THIS[kind]}. Look for the missing one.`,

  place: 'Place',
  jot: 'Jot down',
  move: 'Move',
  space: 'Space',
};
