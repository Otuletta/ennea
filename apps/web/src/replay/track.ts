import type { PlayerId } from '@sudoku/model';

import type { Progress, Stall } from '../engine';

export interface Solved extends Progress {
  player?: PlayerId;
  lostAt?: number;
}

export interface Track {
  id: number;
  name: string;
  color: number;
  solves: Solved[];
  stalls: Stall[];
}

export function isStanding({ at, lostAt = Infinity }: Solved, now: number): boolean {
  return at <= now && now < lostAt;
}

export function stepsOf({ solves }: Track): { at: number; count: number }[] {
  const changes = solves.flatMap(({ at, lostAt }) => [
    { at, by: 1 },
    ...(lostAt === undefined ? [] : [{ at: lostAt, by: -1 }]),
  ]);
  let count = 0;
  return changes
    .sort((a, b) => a.at - b.at)
    .map(({ at, by }) => {
      count += by;
      return { at, count };
    });
}
