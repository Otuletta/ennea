import type { Candidate, Step } from '../engine';
import { CELLS, blockOf, cellsOf, columnOf, rowOf } from './cells';
import type { Game } from './game.svelte';

export function cellsBehind(step: Step, game: Game): Set<number> {
  const { technique, conclusion, evidence } = step;
  const concluded = conclusion.type === 'place' ? [conclusion.candidates] : conclusion.candidates;
  const involved = [...evidence.candidates, ...concluded];
  const cells = [...evidence.houses.flatMap(cellsOf), ...involved.map(({ cell }) => cell)];

  if (technique === 'nakedSingle') cells.push(...concluded.flatMap(peersOf));
  else cells.push(...placedAlready(involved, game));
  return new Set(cells);
}

function placedAlready(candidates: Candidate[], game: Game): number[] {
  const digits = new Set(candidates.map(({ digit }) => digit));
  if (digits.size !== 1) return [];
  return CELLS.filter((cell) => digits.has(game.digitAt(cell) ?? 0));
}

function peersOf({ cell }: Candidate): number[] {
  return CELLS.filter(
    (other) =>
      rowOf(other) === rowOf(cell) ||
      columnOf(other) === columnOf(cell) ||
      blockOf(other) === blockOf(cell),
  );
}
