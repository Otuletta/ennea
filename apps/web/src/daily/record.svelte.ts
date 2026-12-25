const KEY = 'sudoku.daily.record';

class DailyRecord {
  #solved = $state.raw<ReadonlySet<number>>(load());

  has(day: number): boolean {
    return this.#solved.has(day);
  }

  add(day: number): void {
    this.#solved = new Set([...this.#solved, day]);
    save(this.#solved);
  }

  streakUntil(day: number): number {
    let streak = 0;
    while (this.has(day - streak)) streak += 1;
    return streak;
  }
}

function load(): Set<number> {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return new Set();
  }
}

function save(days: ReadonlySet<number>): void {
  try {
    localStorage.setItem(KEY, JSON.stringify([...days]));
  } catch {
    return;
  }
}

export const dailyRecord = new DailyRecord();
