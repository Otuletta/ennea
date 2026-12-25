import type { Server } from 'node:http';
import { networkInterfaces } from 'node:os';

import { Accounts } from './accounts/accounts';
import { mailbox } from './accounts/mailbox';
import { Dailies } from './accounts/dailies';
import { Results } from './accounts/results';
import { providersFrom } from './accounts/settings';
import { Friends } from './friends/friends';
import { Rooms } from './rooms/rooms';
import { createServer } from './server';
import { Embedded } from './storage/embedded';
import { Ledger } from './storage/ledger';
import { Postgres } from './storage/postgres';
import { migrate } from './storage/schema';

const INSTANCES = 2;
const SECRET = 'only good for playing on this computer';

export async function createLocalServers(): Promise<Server[]> {
  const { DATABASE_URL, CONNECTION_LIFE, AUTH_SECRET } = process.env;
  const database = DATABASE_URL ? Postgres.fromEnvironment() : new Embedded();
  await migrate(database);

  const platform = {
    timeLeft: () => (CONNECTION_LIFE ? Number(CONNECTION_LIFE) : null),
    keepAlive: () => undefined,
  };
  const providers = providersFrom(process.env);
  const settings = {
    ...providers,
    sendCode: providers.sendCode ?? mailbox,
    secret: AUTH_SECRET || SECRET,
    site: { address: 'http://localhost', hosts: ownHosts() },
    hasLimits: false,
  };
  return Array.from({ length: INSTANCES }, () => {
    const results = new Results(database);
    const rooms = new Rooms(new Ledger(database), results);
    const dailies = new Dailies(database);
    const friends = new Friends(database);
    const accounts = new Accounts(database, settings, platform.keepAlive);
    return createServer({ rooms, results, dailies, friends, accounts }, platform);
  });
}

function ownHosts(): string[] {
  const addresses = Object.values(networkInterfaces()).flatMap((all) => all ?? []);
  const reachable = addresses.filter(({ family }) => family === 'IPv4');
  return ['localhost', ...reachable.map(({ address }) => address)].map((host) => `${host}:*`);
}
