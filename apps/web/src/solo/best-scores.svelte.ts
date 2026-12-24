import type { Level } from '../engine';

const KEY = 'sudoku.best';

type Scores = Partial<Record<Level, number>>;

class BestScores {
  #scores = $state.raw<Scores>(load());

  of(level: Level): number | null {
    return this.#scores[level] ?? null;
  }

  raise(level: Level, points: number): void {
    if (points <= (this.of(level) ?? 0)) return;
    this.#scores = { ...this.#scores, [level]: points };
    save(this.#scores);
  }
}

function load(): Scores {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

function save(scores: Scores): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(scores));
  } catch {
    return;
  }
}

export const bestScores = new BestScores();
