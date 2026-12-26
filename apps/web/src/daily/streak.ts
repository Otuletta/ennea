import { monthOf } from './calendar';

const WORTH_SAVING = 2;

export interface Streak {
  length: number;
  forgiven: ReadonlySet<number>;
}

export function streakOn(day: number, solved: ReadonlySet<number>): Streak {
  const forgiven = new Set<number>();
  let length = 0;
  let lastMonth: number | null = null;

  for (let at = Math.min(day, ...solved); at < day; at += 1) {
    const isAlone = solved.has(at + 1) || at + 1 === day;
    if (solved.has(at)) {
      length += 1;
    } else if (length >= WORTH_SAVING && isAlone && lastMonth !== monthOf(at)) {
      lastMonth = monthOf(at);
      forgiven.add(at);
    } else {
      length = 0;
    }
  }
  return { length: solved.has(day) ? length + 1 : length, forgiven };
}
