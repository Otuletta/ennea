import type { PlayerId } from '@sudoku/model';

export interface RivalSide {
  id: number;
  name: string;
  color: number;
  players: PlayerId[];
  isMine: boolean;
  isAway: boolean;
  solved: number;
  loose: number;
  points: number;
  share: number;
  blocks: number;
  note: string;
}
