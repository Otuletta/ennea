import type { Recording, SavedGame } from '@sudoku/model';

import { recordGame } from '../engine';
import { InvalidRequest } from '../requests';

const LONGEST_GAME = 7 * 24 * 60 * 60 * 1000;

export function readGame(game: unknown): Recording {
  const recording = replay(game);
  if (recording.rules.feedback !== 'instant' || recording.elapsed > LONGEST_GAME) {
    throw new InvalidRequest('Nobody plays like this');
  }
  return recording;
}

function replay(game: unknown): Recording {
  try {
    return recordGame(game as SavedGame);
  } catch (cause) {
    throw new InvalidRequest('The game cannot be replayed', { cause });
  }
}
