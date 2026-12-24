import type { Candidate, House, Level, Square } from './board';
import type { Award, Progress, Stall, Step } from './solver';

export type Status = 'playing' | 'paused' | 'won' | 'lost';

export interface Rules {
  feedback: 'instant' | 'whenFilled';
  mistakeLimit: number | null;
  hintLimit: number | null;
  tidyNotes: boolean;
}

export interface Score {
  total: number;
  digits: number;
  time: number;
  multiplier: number;
  climb: { taken: number; needed: number } | null;
}

export interface GameView {
  level: Level;
  status: Status;
  board: Square[];
  wrong: number[];
  mistakes: number;
  hints: number;
  score: Score;
  rules: Rules;
  canUndo: boolean;
  canRedo: boolean;
}

export type Hint =
  | { type: 'fixMistakes'; cells: number[] }
  | { type: 'deduce'; step: Step }
  | { type: 'reveal'; candidate: Candidate };

export type Action =
  | { type: 'place'; cell: number; digit: number }
  | { type: 'erase'; cells: number[] }
  | { type: 'toggleNotes'; cells: number[]; digit: number }
  | { type: 'fillNotes' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'requestHint' }
  | { type: 'followHint' }
  | { type: 'pause' }
  | { type: 'resume' };

export type GameEvent =
  | { type: 'placed'; cell: number; digit: number }
  | { type: 'scored'; cell: number; award: Award; multiplier: number }
  | { type: 'mistakeMade'; cell: number; digit: number }
  | { type: 'houseCompleted'; house: House }
  | { type: 'digitCompleted'; digit: number }
  | { type: 'erased'; cells: number[] }
  | { type: 'notesChanged'; cells: number[] }
  | { type: 'reverted'; cells: number[] }
  | { type: 'reapplied'; cells: number[] }
  | { type: 'hintGiven'; hint: Hint }
  | { type: 'filledWithMistakes' }
  | { type: 'paused' }
  | { type: 'resumed' }
  | { type: 'won'; elapsed: number }
  | { type: 'lost'; elapsed: number };

export interface Rejection {
  reason:
    | 'gameOver'
    | 'paused'
    | 'alreadyRunning'
    | 'cellLocked'
    | 'nothingToChange'
    | 'noHintsLeft'
    | 'noPendingHint';
}

export type Outcome =
  { type: 'accepted'; events: GameEvent[] } | { type: 'rejected'; rejection: Rejection };

export interface SavedGame {
  puzzle: { givens: string; level: Level };
  rules: Rules;
  startedAt: number;
  journal: { at: number; action: Action }[];
}

export interface Review {
  elapsed: number;
  mistakes: number;
  hints: number;
  progress: Progress[];
  stalls: Stall[];
}
