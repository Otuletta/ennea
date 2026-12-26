import { randomUuid } from '../room/uuid';

const KEY = 'sudoku.runs';
const MOST = 30;

interface Kept {
  code: string;
  run: string;
}

export const shelfOf = (code: string) => `sudoku.challenge.${code}`;

export function runIn(code: string): string | null {
  return runs().find((kept) => kept.code === code)?.run ?? null;
}

export function startRun(code: string): string {
  const known = runIn(code);
  if (known) return known;
  const run = randomUuid();
  keepRun(code, run);
  return run;
}

export function keepRun(code: string, run: string): void {
  const all = [...runs().filter((kept) => kept.code !== code), { code, run }];
  all.slice(0, -MOST).forEach((old) => localStorage.removeItem(shelfOf(old.code)));
  try {
    localStorage.setItem(KEY, JSON.stringify(all.slice(-MOST)));
  } catch {
    return;
  }
}

function runs(): Kept[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]');
  } catch {
    return [];
  }
}
