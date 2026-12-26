import { isDeepStrictEqual } from 'node:util';

import {
  CHALLENGE_CODE_LENGTH,
  type ChallengeView,
  type Race,
  type Recording,
  type RunRequest,
  type Run,
} from '@sudoku/model';

import { isUuid, tidyName } from '../checks';
import { randomCode } from '../codes';
import { InvalidRequest, NotFound } from '../requests';
import type { Database, Query } from '../storage/database';
import { readGame } from './game';

const DAYS_UNTOUCHED = 60;
const MOST_RUNS = 100;

interface Entrant {
  id: string;
  name: string;
  recording: Recording;
}

export class Challenges {
  readonly #database: Database;

  constructor(database: Database) {
    this.#database = database;
  }

  async open(body: unknown): Promise<string> {
    const host = readEntrant(body);
    const { puzzle, rules, elapsed, hints, pace, isWon } = host.recording;
    if (!isWon) throw new InvalidRequest('Only a solved game can be a challenge');
    const race: Race = { puzzle, rules: { ...rules, hintLimit: hints }, elapsed, pace };

    await this.#sweep();
    for (;;) {
      const code = randomCode(CHALLENGE_CODE_LENGTH);
      const isOpen = await this.#database.transaction(async (query) => {
        const opened = await query(
          `INSERT INTO challenges (code, host, race) VALUES ($1, $2, $3)
           ON CONFLICT DO NOTHING RETURNING code`,
          [code, host.name, JSON.stringify(race)],
        );
        if (opened.length === 0) return false;
        await addRun(query, code, host);
        return true;
      });
      if (isOpen) return code;
    }
  }

  async view(code: string, run: string | null): Promise<ChallengeView> {
    const [[challenge], runs] = await Promise.all([
      this.#database.query<Pick<ChallengeView, 'host' | 'race'>>(
        'SELECT host, race FROM challenges WHERE code = $1',
        [code],
      ),
      this.#database.query<Run>(
        `SELECT
           name, is_won AS "isWon", COALESCE(id = $2, false) AS "isYours",
           elapsed, solved, mistakes, hints
         FROM runs WHERE challenge = $1
         ORDER BY is_won DESC, CASE WHEN is_won THEN elapsed ELSE -solved END, ran_at`,
        [code, run],
      ),
    ]);
    if (!challenge) throw new NotFound('Nobody knows this challenge');
    return { ...challenge, runs };
  }

  async enter(code: string, body: unknown): Promise<ChallengeView> {
    const entrant = readEntrant(body);
    const { race } = await this.view(code, null);
    const { puzzle, rules } = entrant.recording;
    if (!isDeepStrictEqual({ puzzle, rules }, { puzzle: race.puzzle, rules: race.rules })) {
      throw new InvalidRequest('This is another game');
    }
    await this.#database.transaction(async (query) => {
      await query('UPDATE challenges SET touched_at = now() WHERE code = $1', [code]);
      await addRun(query, code, entrant);
    });
    return this.view(code, entrant.id);
  }

  async #sweep(): Promise<void> {
    await this.#database.query(
      'DELETE FROM challenges WHERE touched_at < now() - make_interval(days => $1)',
      [DAYS_UNTOUCHED],
    );
  }
}

function readEntrant(body: unknown): Entrant {
  const { run, name, game } = (body ?? {}) as Partial<RunRequest>;
  if (!isUuid(run) || typeof name !== 'string' || tidyName(name) === '') {
    throw new InvalidRequest('This is not a run');
  }
  return { id: run, name: tidyName(name), recording: readGame(game) };
}

async function addRun(query: Query, code: string, { id, name, recording }: Entrant): Promise<void> {
  const { isWon, elapsed, pace, mistakes, hints } = recording;
  await query(
    `INSERT INTO runs (challenge, id, name, is_won, elapsed, solved, mistakes, hints)
     SELECT $1, $2, $3, $4, $5, $6, $7, $8
     WHERE (SELECT count(*) FROM runs WHERE challenge = $1) < $9
     ON CONFLICT DO NOTHING`,
    [code, id, name, isWon, elapsed, pace.length, mistakes, hints, MOST_RUNS],
  );
}
