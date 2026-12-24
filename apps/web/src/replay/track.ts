import type { PlayerId } from '@sudoku/model';

import type { Progress, Stall } from '../engine';

export interface Solved extends Progress {
  player?: PlayerId;
}

export interface Track {
  id: number;
  name: string;
  tint: string;
  solves: Solved[];
  stalls: Stall[];
}
