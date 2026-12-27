import type { PlayerId } from '@sudoku/model';

export interface RivalSide {
  id: number;
  name: string;
  color: number;
  players: PlayerId[];
  isMine: boolean;
  isAway: boolean;
  place: number;
  value: string;
  share: number;
  note: string;
}
