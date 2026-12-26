import type { Level, Race, Recording } from '@sudoku/model';

import { disguise } from '../engine';
import type { Database } from '../storage/database';

const MOST_PER_LEVEL = 200;
const FASTEST_CELL = 1_000;
const LONGEST_RACE = 2 * 60 * 60 * 1000;

export class Recordings {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async keep(id: string, recording: Recording): Promise<void> {
    if (!isWorthRacing(recording)) return;
    const { level } = recording.puzzle;
    await this.#database.query(
      'INSERT INTO recordings (id, level, recording) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [id, level, JSON.stringify(recording)],
    );
    await this.#database.query(
      `DELETE FROM recordings WHERE id IN (
         SELECT id FROM recordings WHERE level = $1 ORDER BY kept_at DESC, id OFFSET $2
       )`,
      [level, MOST_PER_LEVEL],
    );
  }

  async draw(level: Level): Promise<Race | null> {
    const [kept] = await this.#database.query<{ recording: Recording }>(
      'SELECT recording FROM recordings WHERE level = $1 ORDER BY random() LIMIT 1',
      [level],
    );
    if (!kept) return null;
    const { puzzle, rules, elapsed, hints, pace } = disguise(kept.recording);
    return { puzzle, rules: { ...rules, hintLimit: hints }, elapsed, pace };
  }
}

function isWorthRacing({ isWon, elapsed, pace }: Recording): boolean {
  return isWon && elapsed >= pace.length * FASTEST_CELL && elapsed <= LONGEST_RACE;
}
