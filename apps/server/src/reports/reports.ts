import type { PlayerId } from '@sudoku/model';

import { reportLetter, type Complaint } from '../mail/letters';
import type { SendMail } from '../mail/mail';
import type { Database } from '../storage/database';

const MOST_A_DAY = 40;
const MOST_IN_A_ROOM = 10;

export interface Report extends Complaint {
  from: PlayerId;
  about: PlayerId;
}

export class Reports {
  readonly #database: Database;
  readonly #sendMail: SendMail | null;

  constructor(database: Database, sendMail: SendMail | null) {
    this.#database = database;
    this.#sendMail = sendMail;
  }

  async send({ from, about, ...complaint }: Report): Promise<boolean> {
    if (!this.#sendMail) return false;
    const key = [complaint.room, from, about];
    const [report] = await this.#database.query<{ isNew: boolean }>(
      `WITH expired AS (DELETE FROM reports WHERE sent_at < now() - interval '1 day'),
       recent AS (SELECT * FROM reports WHERE sent_at >= now() - interval '1 day'),
       added AS (
         INSERT INTO reports (room, reporter, reported)
         SELECT $1, $2, $3
         WHERE (SELECT count(*) FROM recent) < $4
           AND (SELECT count(*) FROM recent WHERE room = $1) < $5
         ON CONFLICT DO NOTHING
         RETURNING true AS "isNew"
       )
       SELECT "isNew" FROM added
       UNION ALL
       SELECT false FROM recent WHERE room = $1 AND reporter = $2 AND reported = $3`,
      [...key, MOST_A_DAY, MOST_IN_A_ROOM],
    );
    if (!report?.isNew) return report !== undefined;

    try {
      await this.#sendMail(reportLetter(complaint));
      return true;
    } catch (error) {
      console.error(error);
      await this.#database.query(
        'DELETE FROM reports WHERE room = $1 AND reporter = $2 AND reported = $3',
        key,
      );
      return false;
    }
  }
}
