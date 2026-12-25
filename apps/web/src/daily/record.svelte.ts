const KEY = 'sudoku.daily.record';
const PENDING_KEY = 'sudoku.daily.pending';

class DailyRecord {
  #solved = $state.raw<ReadonlySet<number>>(new Set(read(KEY)));

  get pending(): number[] {
    return read(PENDING_KEY) ?? read(KEY) ?? [];
  }

  has(day: number): boolean {
    return this.#solved.has(day);
  }

  streakOn(day: number): number {
    let last = this.has(day) ? day : day - 1;
    let streak = 0;
    while (this.has(last)) {
      streak += 1;
      last -= 1;
    }
    return streak;
  }

  add(day: number): void {
    const pending = [...this.pending, day];
    this.#keep([...(read(KEY) ?? this.#solved), day], pending);
  }

  adopt(days: number[], sent: number[]): void {
    const pending = this.pending.filter((day) => !sent.includes(day));
    this.#keep([...days, ...pending], pending);
  }

  #keep(solved: number[], pending: number[]): void {
    this.#solved = new Set(solved);
    write(KEY, this.#solved);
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
