export type Level = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert' | 'master';

export type Status = 'playing' | 'paused' | 'won' | 'lost';

export type Square =
  | { kind: 'given'; value: number }
  | { kind: 'filled'; value: number }
  | { kind: 'notes'; value: number[] };

export interface Rules {
  feedback: 'instant' | 'whenFilled';
  mistakeLimit: number | null;
  hintLimit: number | null;
  tidyNotes: boolean;
}

export interface GameView {
  level: Level;
  status: Status;
  board: Square[];
  wrong: number[];
  mistakes: number;
  hints: number;
  rules: Rules;
  canUndo: boolean;
  canRedo: boolean;
}

export interface Candidate {
  cell: number;
  digit: number;
}

export interface House {
  kind: 'row' | 'column' | 'block';
  index: number;
}

export interface Link {
  from: Candidate;
  to: Candidate;
  kind: 'strong' | 'weak';
}

export type Technique =
  | 'fullHouse'
  | 'hiddenSingleInBlock'
  | 'hiddenSingleInLine'
  | 'nakedSingle'
  | 'pointing'
  | 'claiming'
  | 'nakedPair'
  | 'hiddenPair'
  | 'nakedTriple'
  | 'hiddenTriple'
  | 'nakedQuad'
  | 'hiddenQuad'
  | 'xWing'
  | 'skyscraper'
  | 'twoStringKite'
  | 'xyWing'
  | 'uniqueRectangle'
  | 'wWing'
  | 'xyzWing'
  | 'bugPlusOne'
  | 'swordfish'
  | 'xChain'
  | 'xyChain'
  | 'jellyfish'
  | 'alternatingChain';

export interface Step {
  technique: Technique;
  conclusion:
    { type: 'place'; candidates: Candidate } | { type: 'eliminate'; candidates: Candidate[] };
  evidence: { houses: House[]; candidates: Candidate[]; links: Link[] };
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
