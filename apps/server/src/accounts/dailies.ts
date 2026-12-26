import type { SolvedDays } from '@sudoku/model';

import { isCount } from '../checks';
import { InvalidRequest } from '../requests';
import type { Database } from '../storage/database';

const LAST_DAY = 100_000;

export class Dailies {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async add(member: string, body: unknown): Promise<SolvedDays> {
    if (!isSolvedDays(body)) throw new InvalidRequest('These are not days');
    const { onTime, late } = body;
    if (onTime.length + late.length > 0) {
      await this.#database.query(
        `INSERT INTO dailies (member, day, on_time)
         SELECT $1, day::int, bool_or(on_time) FROM (
           SELECT json_array_elements_text($2::json) AS day, true AS on_time
           UNION ALL
           SELECT json_array_elements_text($3::json), false
         ) AS solved
         GROUP BY day
         ON CONFLICT (member, day) DO UPDATE SET on_time = dailies.on_time OR excluded.on_time`,
        [member, JSON.stringify(onTime), JSON.stringify(late)],
      );
    }
    const days = await this.#database.query<{ day: number; onTime: boolean }>(
      'SELECT day, on_time AS "onTime" FROM dailies WHERE member = $1 ORDER BY day',
      [member],
    );
    return {
      onTime: days.filter(({ onTime }) => onTime).map(({ day }) => day),
      late: days.filter(({ onTime }) => !onTime).map(({ day }) => day),
    };
  }
}

function isSolvedDays(value: unknown): value is SolvedDays {
  const { onTime, late } = (value ?? {}) as Partial<SolvedDays>;
  return areDays(onTime) && areDays(late);
}

function areDays(value: unknown): value is number[] {
  return Array.isArray(value) && value.every((day) => isCount(day, LAST_DAY));
}
