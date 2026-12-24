import type { Entry, Snapshot } from '../rooms/replica';
import type { Database, Subscriber, Unsubscribe } from './database';

const STALE = 45;
const LONGEST_IDLE = 30 * 60;

export interface History {
  base: number;
  snapshot: Snapshot | null;
  entries: Entry[];
}

export interface Pulse {
  version: number;
  present: string[];
}

export interface Addition {
  version: number;
  entry: Entry;
  openings: number;
  notice: string;
}

export interface Opening {
  code: string;
  snapshot: Snapshot;
  pool: string | null;
  openings: number;
}

export class Ledger {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async sweep(): Promise<void> {
    await this.#database.query(
      'DELETE FROM rooms WHERE touched_at < now() - make_interval(secs => $1)',
      [LONGEST_IDLE],
    );
  }

  async open(opening: Opening): Promise<boolean> {
    return insertRoom(this.#database.query, opening);
  }

  async match(pool: string, draw: () => Opening): Promise<string> {
    return this.#database.transaction(async (query) => {
      await query('SELECT pg_advisory_xact_lock(hashtext($1))', [pool]);
      const [found] = await query<{ code: string }>(
        `UPDATE rooms SET openings = openings - 1
         WHERE code = (
           SELECT code FROM rooms
           WHERE pool = $1 AND openings > 0 AND touched_at > now() - make_interval(secs => $2)
           ORDER BY openings, opened_at
           LIMIT 1
         )
         RETURNING code`,
        [pool, STALE],
      );
      if (found) return found.code;

      for (;;) {
        const opening = draw();
        if (await insertRoom(query, { ...opening, openings: opening.openings - 1 })) {
          return opening.code;
        }
      }
    });
  }

  async historyAfter(code: string, version: number): Promise<History | null> {
    const [history] = await this.#database.query<History>(
      `SELECT
         version AS base,
         CASE WHEN version > $2 THEN snapshot END AS snapshot,
         COALESCE((
           SELECT json_agg(entry ORDER BY entries.version) FROM entries
           WHERE entries.code = $1 AND entries.version > GREATEST(rooms.version, $2)
         ), '[]') AS entries
       FROM rooms WHERE code = $1`,
      [code, version],
    );
    return history ?? null;
  }

  async append(code: string, { version, entry, openings, notice }: Addition): Promise<boolean> {
    const added = await this.#database.query(
      `WITH added AS (
         INSERT INTO entries (code, version, entry)
         SELECT code, $2::int, $3::json FROM rooms WHERE code = $1 AND version < $2::int
         ON CONFLICT DO NOTHING
         RETURNING version
       ), advertised AS (
         UPDATE rooms SET openings = $4::int FROM added
         WHERE code = $1 AND openings <> $4::int
       )
       SELECT pg_notify($5, $6) FROM added`,
      [code, version, JSON.stringify(entry), openings, channelOf(code), notice],
    );
    return added.length > 0;
  }

  async compact(code: string, version: number, snapshot: Snapshot): Promise<void> {
    await this.#database.query(
      `WITH saved AS (
         UPDATE rooms SET version = $2, snapshot = $3 WHERE code = $1 AND version < $2
       )
       DELETE FROM entries USING rooms
       WHERE rooms.code = $1 AND entries.code = $1 AND entries.version <= rooms.version`,
      [code, version, JSON.stringify(snapshot)],
    );
  }

  async pulse(code: string, attendee: string): Promise<Pulse | null> {
    const [pulse] = await this.#database.query<Pulse>(
      `UPDATE rooms SET
         touched_at = now(),
         attendance = attendance || jsonb_build_object($2::text, extract(epoch FROM now()))
       WHERE code = $1
       RETURNING
         GREATEST(version, (SELECT max(version) FROM entries WHERE code = $1)) AS version,
         ARRAY(
           SELECT key FROM jsonb_each_text(attendance)
           WHERE value::float > extract(epoch FROM now()) - $3
         ) AS present`,
      [code, attendee, STALE],
    );
    return pulse ?? null;
  }

  async withdraw(code: string, attendee: string): Promise<void> {
    await this.#database.query(
      'UPDATE rooms SET touched_at = now(), attendance = attendance - $2 WHERE code = $1',
      [code, attendee],
    );
  }

  async announce(code: string, notice: string): Promise<void> {
    await this.#database.query('SELECT pg_notify($1, $2)', [channelOf(code), notice]);
  }

  subscribe(code: string, subscriber: Subscriber): Promise<Unsubscribe> {
    return this.#database.subscribe(channelOf(code), subscriber);
  }
}

async function insertRoom(
  query: Database['query'],
  { code, snapshot, pool, openings }: Opening,
): Promise<boolean> {
  const added = await query(
    `INSERT INTO rooms (code, pool, openings, snapshot) VALUES ($1, $2, $3, $4)
     ON CONFLICT DO NOTHING RETURNING code`,
    [code, pool, openings, JSON.stringify(snapshot)],
  );
  return added.length > 0;
}

function channelOf(code: string): string {
  return `room_${code}`;
}
