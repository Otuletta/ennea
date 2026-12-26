import type { Candidate, House, Step } from '../engine';

export function placed({ conclusion }: Step): number | undefined {
  return conclusion.type === 'place' ? conclusion.candidates.digit : undefined;
}

export function removed({ conclusion }: Step): number[] {
  return conclusion.type === 'eliminate' ? digitsOf(conclusion.candidates) : [];
}

export function reasons({ evidence }: Step): number[] {
  return digitsOf(evidence.candidates);
}

export function bridge({ conclusion, evidence }: Step): number[] {
  const gone = conclusion.type === 'eliminate' ? conclusion.candidates[0]?.digit : undefined;
  return digitsOf(evidence.candidates.filter(({ digit }) => digit !== gone));
}

export function houseOf({ evidence }: Step): House {
  return evidence.houses[0]!;
}

function digitsOf(candidates: Candidate[]): number[] {
  return [...new Set(candidates.map(({ digit }) => digit))].sort();
}
