import type { Candidate, Hint, Step } from '../engine';
import { CELLS, blockOf, cellsOf, columnOf, rowOf } from './cells';
import type { Play } from './play.svelte';

export function placementIn(hint: Hint): Candidate | null {
  if (hint.type === 'reveal') return hint.candidate;
  if (hint.type !== 'deduce' || hint.step.conclusion.type !== 'place') return null;
  return hint.step.conclusion.candidates;
}

export function digitBehind(hint: Hint): number | null {
  const placement = placementIn(hint);
  if (placement) return placement.digit;
  if (hint.type !== 'deduce') return null;
  const [first, ...others] = new Set(hint.step.evidence.candidates.map(({ digit }) => digit));
  return others.length === 0 ? (first ?? null) : null;
}

export function cellsBehind(step: Step, play: Play): Set<number> {
  const { technique, conclusion, evidence } = step;
  const concluded = conclusion.type === 'place' ? [conclusion.candidates] : conclusion.candidates;
  const involved = [...evidence.candidates, ...concluded];
  const cells = [...evidence.houses.flatMap(cellsOf), ...involved.map(({ cell }) => cell)];

  if (technique === 'nakedSingle') cells.push(...concluded.flatMap(peersOf));
  else cells.push(...placedAlready(involved, play));
  return new Set(cells);
}

function placedAlready(candidates: Candidate[], play: Play): number[] {
  const digits = new Set(candidates.map(({ digit }) => digit));
  if (digits.size !== 1) return [];
  return CELLS.filter((cell) => digits.has(play.digitAt(cell) ?? 0));
}

function peersOf({ cell }: Candidate): number[] {
  return CELLS.filter(
    (other) =>
      rowOf(other) === rowOf(cell) ||
      columnOf(other) === columnOf(cell) ||
      blockOf(other) === blockOf(cell),
  );
}
