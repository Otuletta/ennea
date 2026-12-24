import type { Server } from 'node:http';

import { Rooms } from './rooms/rooms';
import { createServer } from './server';
import { Embedded } from './storage/embedded';
import { Ledger } from './storage/ledger';
import { Postgres } from './storage/postgres';
import { migrate } from './storage/schema';

const INSTANCES = 2;

export async function createLocalServers(): Promise<Server[]> {
  const { DATABASE_URL, CONNECTION_LIFE } = process.env;
  const database = DATABASE_URL ? Postgres.fromEnvironment() : new Embedded();
  await migrate(database);

  const platform = {
    timeLeft: () => (CONNECTION_LIFE ? Number(CONNECTION_LIFE) : null),
    keepAlive: () => undefined,
  };
  return Array.from({ length: INSTANCES }, () =>
    createServer(new Rooms(new Ledger(database)), platform),
  );
}
