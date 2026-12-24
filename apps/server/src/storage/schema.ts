import type { Database } from './database';

const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS rooms (
    code text PRIMARY KEY,
    pool text,
    openings int NOT NULL DEFAULT 0,
    version int NOT NULL DEFAULT 0,
    snapshot json NOT NULL,
    attendance jsonb NOT NULL DEFAULT '{}',
    opened_at timestamptz NOT NULL DEFAULT now(),
    touched_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS entries (
    code text NOT NULL REFERENCES rooms ON DELETE CASCADE,
    version int NOT NULL,
    entry json NOT NULL,
    PRIMARY KEY (code, version)
  )`,
  'CREATE INDEX IF NOT EXISTS rooms_touched_at ON rooms (touched_at)',
  'CREATE INDEX IF NOT EXISTS rooms_with_openings ON rooms (pool, openings) WHERE openings > 0',
];

export async function migrate(database: Database): Promise<void> {
  await database.transaction(async (query) => {
    await query("SELECT pg_advisory_xact_lock(hashtext('sudoku.schema'))");
    for (const statement of STATEMENTS) await query(statement);
  });
}
