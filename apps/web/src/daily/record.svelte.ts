import type { SolvedDays } from '@sudoku/model';

import { daysOf } from './calendar';
import { streakOn, type Streak } from './streak';

const KEY = 'sudoku.daily.record';
const LATE_KEY = 'sudoku.daily.late';
const PENDING_KEY = 'sudoku.daily.pending';

export type DayState = 'solved' | 'late' | 'open';

class DailyRecord {
  #onTime = $state.raw<ReadonlySet<number>>(new Set(read(KEY)));
  #late = $state.raw<ReadonlySet<number>>(new Set(read(LATE_KEY)));

  get pending(): number[] {
    return read(PENDING_KEY) ?? read(KEY) ?? [];
  }

  has(day: number): boolean {
    return this.#onTime.has(day) || this.#late.has(day);
  }

  stateOf(day: number): DayState {
    if (this.#onTime.has(day)) return 'solved';
    return this.#late.has(day) ? 'late' : 'open';
  }

  solvedIn(month: number): number {
    return daysOf(month).filter((day) => this.has(day)).length;
  }

  streakOn(day: number): Streak {
    return streakOn(day, this.#onTime);
  }

  sort(days: number[]): SolvedDays {
    const onTime = new Set(read(KEY) ?? this.#onTime);
    return {
      onTime: days.filter((day) => onTime.has(day)),
      late: days.filter((day) => !onTime.has(day)),
    };
  }

  add(day: number, isLate: boolean): void {
    const pending = [...this.pending, day];
    const onTime = [...(read(KEY) ?? this.#onTime)];
    const late = [...(read(LATE_KEY) ?? this.#late)];
    (isLate ? late : onTime).push(day);
    this.#keep({ onTime, late }, pending);
  }

  adopt(solved: SolvedDays, sent: number[]): void {
    const pending = this.pending.filter((day) => !sent.includes(day));
    const { onTime, late } = this.sort(pending);
    this.#keep({ onTime: [...solved.onTime, ...onTime], late: [...solved.late, ...late] }, pending);
  }

  #keep({ onTime, late }: SolvedDays, pending: number[]): void {
    this.#onTime = new Set(onTime);
    this.#late = new Set(late);
    write(KEY, this.#onTime);
    write(LATE_KEY, this.#late);
    write(PENDING_KEY, new Set(pending));
  }
}

function read(key: string): number[] | null {
  try {
    const days: number[] | null = JSON.parse(localStorage.getItem(key) ?? 'null');
    return days && days.filter(Number.isInteger);
  } catch {
    return null;
  }
}

function write(key: string, days: ReadonlySet<number>): void {
  try {
    localStorage.setItem(key, JSON.stringify([...days]));
  } catch {
    return;
  }
}

export const dailyRecord = new DailyRecord();
