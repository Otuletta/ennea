import type { Database } from './database';

const STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY,
    name text NOT NULL,
    email text NOT NULL UNIQUE,
    "emailVerified" boolean NOT NULL,
    image text,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
  )`,
  'ALTER TABLE users ADD COLUMN IF NOT EXISTS "isNamed" boolean NOT NULL DEFAULT false',
  `CREATE TABLE IF NOT EXISTS sessions (
    id text PRIMARY KEY,
    "expiresAt" timestamptz NOT NULL,
    token text NOT NULL UNIQUE,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL,
    "ipAddress" text,
    "userAgent" text,
    "userId" text NOT NULL REFERENCES users ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS accounts (
    id text PRIMARY KEY,
    "accountId" text NOT NULL,
    "providerId" text NOT NULL,
    "userId" text NOT NULL REFERENCES users ON DELETE CASCADE,
    "accessToken" text,
    "refreshToken" text,
    "idToken" text,
    "accessTokenExpiresAt" timestamptz,
    "refreshTokenExpiresAt" timestamptz,
    scope text,
    password text,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS verifications (
    id text PRIMARY KEY,
    identifier text NOT NULL,
    value text NOT NULL,
    "expiresAt" timestamptz NOT NULL,
    "createdAt" timestamptz NOT NULL DEFAULT now(),
    "updatedAt" timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS rate_limits (
    id text PRIMARY KEY,
    key text NOT NULL UNIQUE,
    count int NOT NULL,
    "lastRequest" bigint NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS "sessions_userId_idx" ON sessions ("userId")',
  'CREATE INDEX IF NOT EXISTS "accounts_userId_idx" ON accounts ("userId")',
  'CREATE INDEX IF NOT EXISTS verifications_identifier_idx ON verifications (identifier)',
  `CREATE TABLE IF NOT EXISTS results (
    id text PRIMARY KEY,
    member text NOT NULL REFERENCES users ON DELETE CASCADE,
    mode text NOT NULL,
    level text NOT NULL,
    won boolean NOT NULL,
    seconds int,
    ended_at timestamptz NOT NULL DEFAULT now()
  )`,
  'ALTER TABLE results ADD COLUMN IF NOT EXISTS points int',
  'CREATE INDEX IF NOT EXISTS results_of_member ON results (member, mode, level)',
  'CREATE INDEX IF NOT EXISTS results_of_week ON results (member, ended_at)',
  `CREATE TABLE IF NOT EXISTS dailies (
    member text NOT NULL REFERENCES users ON DELETE CASCADE,
    day int NOT NULL,
    PRIMARY KEY (member, day)
  )`,
  'ALTER TABLE dailies ADD COLUMN IF NOT EXISTS on_time boolean NOT NULL DEFAULT true',
  `CREATE TABLE IF NOT EXISTS lessons (
    member text NOT NULL REFERENCES users ON DELETE CASCADE,
    technique text NOT NULL,
    PRIMARY KEY (member, technique)
  )`,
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
  `CREATE TABLE IF NOT EXISTS cards (
    member text PRIMARY KEY REFERENCES users ON DELETE CASCADE,
    number text NOT NULL UNIQUE,
    room text,
    seen_at timestamptz NOT NULL DEFAULT now()
  )`,
  `CREATE TABLE IF NOT EXISTS friendships (
    asker text NOT NULL REFERENCES users ON DELETE CASCADE,
    asked text NOT NULL REFERENCES users ON DELETE CASCADE,
    state text NOT NULL DEFAULT 'asked',
    PRIMARY KEY (asker, asked)
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS friendships_pair
    ON friendships (least(asker, asked), greatest(asker, asked))`,
  'CREATE INDEX IF NOT EXISTS friendships_of_asked ON friendships (asked)',
  `CREATE TABLE IF NOT EXISTS invitations (
    guest text NOT NULL REFERENCES users ON DELETE CASCADE,
    host text NOT NULL REFERENCES users ON DELETE CASCADE,
    room text NOT NULL REFERENCES rooms ON DELETE CASCADE,
    sent_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (guest, room)
  )`,
  'CREATE INDEX IF NOT EXISTS invitations_of_room ON invitations (room)',
  `CREATE TABLE IF NOT EXISTS challenges (
    code text PRIMARY KEY,
    host text NOT NULL,
    race json NOT NULL,
    touched_at timestamptz NOT NULL DEFAULT now()
  )`,
  'CREATE INDEX IF NOT EXISTS challenges_touched_at ON challenges (touched_at)',
  `CREATE TABLE IF NOT EXISTS runs (
    challenge text NOT NULL REFERENCES challenges ON DELETE CASCADE,
    id text NOT NULL,
    name text NOT NULL,
    is_won boolean NOT NULL,
    elapsed int NOT NULL,
    solved int NOT NULL,
    mistakes int NOT NULL,
    hints int NOT NULL,
    ran_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (challenge, id)
  )`,
  `CREATE TABLE IF NOT EXISTS recordings (
    id text PRIMARY KEY,
    level text NOT NULL,
    recording json NOT NULL,
    kept_at timestamptz NOT NULL DEFAULT now()
  )`,
  'CREATE INDEX IF NOT EXISTS recordings_of_level ON recordings (level, kept_at)',
  `CREATE TABLE IF NOT EXISTS reports (
    room text NOT NULL,
    reporter int NOT NULL,
    reported int NOT NULL,
    sent_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (room, reporter, reported)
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
