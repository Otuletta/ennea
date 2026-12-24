import type { Level, Mode, RecordView, SoloResult } from '@sudoku/model';

import { InvalidRequest } from '../requests';
import type { Database } from '../storage/database';

const LEVELS: Level[] = ['beginner', 'easy', 'medium', 'hard', 'expert', 'master'];
const LONGEST_GAME = 7 * 24 * 60 * 60;
const MOST_POINTS = 50_000;
const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export interface Result {
  id: string;
  member: string;
  mode: Mode | 'solo';
  level: Level;
  won: boolean;
  seconds: number | null;
  points: number | null;
}

export class Results {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async add(results: Result[]): Promise<void> {
    if (results.length === 0) return;
    await this.#database.query(
      `INSERT INTO results (id, member, mode, level, won, seconds, points)
       SELECT result.* FROM json_to_recordset($1::json) AS
         result (
           id text, member text, mode text, level text, won boolean, seconds int, points int
         )
       JOIN users ON users.id = result.member
       ON CONFLICT DO NOTHING`,
      [JSON.stringify(results)],
    );
  }

  async addSolo(member: string, body: unknown): Promise<void> {
    if (!Array.isArray(body) || !body.every(isSoloResult)) {
      throw new InvalidRequest('These are not results');
    }
    await this.add(
      body.map(({ id, level, won, seconds, points = null }) => ({
        id,
        member,
        mode: 'solo',
        level,
        won,
        seconds,
        points,
      })),
    );
  }

  of(member: string): Promise<RecordView[]> {
    return this.#database.query<RecordView>(
      `SELECT
         mode,
         level,
         count(*)::int AS played,
         (count(*) FILTER (WHERE won))::int AS won,
         min(seconds) FILTER (WHERE won) AS best,
         max(points) FILTER (WHERE won) AS points
       FROM results WHERE member = $1
       GROUP BY mode, level`,
      [member],
    );
  }
}

function isSoloResult(value: unknown): value is SoloResult {
  const { id, level, won, seconds, points = 0 } = (value ?? {}) as Partial<SoloResult>;
  return (
    typeof id === 'string' &&
    ID.test(id) &&
    LEVELS.includes(level as Level) &&
    typeof won === 'boolean' &&
    isCount(seconds, LONGEST_GAME) &&
    isCount(points, MOST_POINTS)
  );
}

function isCount(value: unknown, most: number): boolean {
  return Number.isInteger(value) && Number(value) >= 0 && Number(value) <= most;
}
