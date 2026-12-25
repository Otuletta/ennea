import { InvalidRequest } from '../requests';
import type { Database } from '../storage/database';

const LAST_DAY = 100_000;

export class Dailies {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async add(member: string, days: unknown): Promise<number[]> {
    if (!Array.isArray(days) || !days.every(isDay)) throw new InvalidRequest('These are not days');
    const solved = await this.#database.query<{ day: number }>(
      `WITH added AS (
         INSERT INTO dailies (member, day)
         SELECT $1, day::int FROM json_array_elements_text($2::json) AS day
         ON CONFLICT DO NOTHING
         RETURNING day
       )
       SELECT day FROM dailies WHERE member = $1
       UNION SELECT day FROM added
       ORDER BY day`,
      [member, JSON.stringify(days)],
    );
    return solved.map(({ day }) => day);
  }
}

function isDay(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0 && Number(value) <= LAST_DAY;
}
