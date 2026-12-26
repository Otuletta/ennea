import type { Rules, SavedGame } from './solo';

export interface Milestone {
  at: number;
  cell: number;
}

export interface Recording {
  puzzle: SavedGame['puzzle'];
  rules: Rules;
  elapsed: number;
  points: number;
  mistakes: number;
  hints: number;
  isWon: boolean;
  pace: Milestone[];
}

export type Race = Pick<Recording, 'puzzle' | 'rules' | 'elapsed' | 'pace'>;

export interface Run {
  name: string;
  isWon: boolean;
  isYours: boolean;
  elapsed: number;
  solved: number;
  mistakes: number;
  hints: number;
}

export interface ChallengeView {
  host: string;
  race: Race;
  runs: Run[];
}

export interface RunRequest {
  run: string;
  name: string;
  game: SavedGame;
}
