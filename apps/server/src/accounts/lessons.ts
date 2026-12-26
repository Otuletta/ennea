import { LESSONS, type Technique } from '@sudoku/model';

import { InvalidRequest } from '../requests';
import type { Database } from '../storage/database';

export class Lessons {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async add(member: string, body: unknown): Promise<Technique[]> {
    if (!areLessons(body)) throw new InvalidRequest('These are not lessons');
    if (body.length > 0) {
      await this.#database.query(
        `INSERT INTO lessons (member, technique)
         SELECT $1, json_array_elements_text($2::json)
         ON CONFLICT DO NOTHING`,
        [member, JSON.stringify(body)],
      );
    }
    const learnt = await this.#database.query<{ technique: Technique }>(
      'SELECT technique FROM lessons WHERE member = $1',
      [member],
    );
    return learnt.map(({ technique }) => technique);
  }
}

function areLessons(value: unknown): value is Technique[] {
  return Array.isArray(value) && value.every((technique) => LESSONS.includes(technique));
}
