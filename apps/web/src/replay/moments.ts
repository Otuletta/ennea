import type { Stall } from '../engine';
import type { Solved, Track } from './track';

export type Moment =
  | { kind: 'stall'; at: number; lasted: number; stall: Stall }
  | { kind: 'move' | 'turn'; at: number; lasted: number; solve: Solved };

const MOST_MOMENTS = 4;
const LEAST_POINTS = 20;
const LINGER = 3_000;

export function momentsIn(tracks: Track[], turn: Solved | null): Moment[] {
  const turns = turn ? [toMoment('turn', turn)] : [];
  const stalls = tracks
    .flatMap(({ stalls }) => stalls)
    .sort((a, b) => b.lasted - a.lasted)
    .map((stall): Moment => ({ kind: 'stall', at: stall.at, lasted: stall.lasted, stall }));
  const moves = tracks
    .flatMap(({ solves }) => solves)
    .filter(({ award, at }) => award !== null && award.points >= LEAST_POINTS && at !== turn?.at)
    .sort((a, b) => b.award!.points - a.award!.points || a.at - b.at)
    .map((solve) => toMoment('move', solve));

  return [...turns, ...alternate(stalls, moves)].slice(0, MOST_MOMENTS).sort((a, b) => a.at - b.at);
}

function toMoment(kind: 'move' | 'turn', solve: Solved): Moment {
  return { kind, at: solve.at, lasted: LINGER, solve };
}

function alternate<T>(first: T[], second: T[]): T[] {
  const longest = Math.max(first.length, second.length);
  return Array.from({ length: longest }, (_, index) => [first[index], second[index]])
    .flat()
    .filter((item) => item !== undefined);
}
