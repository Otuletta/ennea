import { attachDatabasePool, getDeadline, waitUntil } from '@vercel/functions';

import { Rooms } from './rooms/rooms';
import { createServer } from './server';
import { Ledger } from './storage/ledger';
import { Postgres } from './storage/postgres';

const FAREWELL = 5_000;

const database = Postgres.fromEnvironment();
attachDatabasePool(database.pool);

export default createServer(new Rooms(new Ledger(database)), {
  timeLeft: () => {
    const deadline = getDeadline();
    return deadline ? deadline.getTime() - FAREWELL - Date.now() : null;
  },
  keepAlive: waitUntil,
});
