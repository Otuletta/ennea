import type { Contender, WeekView } from '@sudoku/model';

import type { Database } from '../storage/database';

const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;
const FIRST_MONDAY = 4 * DAY;

interface Row extends Contender {
  before: number;
}

export class Weeks {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async of(member: string, now = Date.now()): Promise<WeekView> {
    const monday = now - ((now - FIRST_MONDAY) % WEEK);
    const rows = await this.#database.query<Row>(
      `WITH circle AS (
         SELECT $1 AS member
         UNION
         SELECT CASE WHEN asker = $1 THEN asked ELSE asker END
         FROM friendships WHERE state = 'friends' AND $1 IN (asker, asked)
       )
       SELECT
         users.id,
         users.name,
         users.id = $1 AS "isYou",
         COALESCE(sum(points) FILTER (WHERE ended_at >= $2::timestamptz), 0)::int AS points,
         (count(results.id) FILTER (WHERE ended_at >= $2::timestamptz))::int AS games,
         COALESCE(sum(points) FILTER (WHERE ended_at < $2::timestamptz), 0)::int AS before
       FROM circle
       JOIN users ON users.id = circle.member
       LEFT JOIN results
         ON results.member = users.id
         AND (won OR mode <> 'solo')
         AND ended_at >= $3::timestamptz
         AND ended_at < $4::timestamptz
       GROUP BY users.id
       ORDER BY points DESC, lower(users.name), users.id`,
      [member, ...[monday, monday - WEEK, monday + WEEK].map((at) => new Date(at).toISOString())],
    );
    return {
      endsAt: monday + WEEK,
      table: rows.map(({ before: _, ...contender }) => contender),
      last: winnersOf(rows),
    };
  }
}

function winnersOf(rows: Row[]): WeekView['last'] {
  const points = Math.max(...rows.map(({ before }) => before));
  if (points === 0 || rows.length === 1) return null;
  const winners = rows.filter(({ before }) => before === points);
  return { points, winners: winners.map(({ name, isYou }) => ({ name, isYou })) };
}
