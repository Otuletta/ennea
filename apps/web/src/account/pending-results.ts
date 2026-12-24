import type { SoloResult } from '@sudoku/model';

const KEY = 'sudoku.results';
const MOST = 500;

export function pendingResults(): SoloResult[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}

export function keepResult(result: SoloResult): void {
  save([...pendingResults(), result].slice(-MOST));
}

export function forgetResults(sent: SoloResult[]): void {
  const ids = new Set(sent.map(({ id }) => id));
  save(pendingResults().filter(({ id }) => !ids.has(id)));
}

function save(results: SoloResult[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(results));
  } catch {
    return;
  }
}
