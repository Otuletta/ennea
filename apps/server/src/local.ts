import type { Server } from 'node:http';
import { networkInterfaces } from 'node:os';

import { Accounts } from './accounts/accounts';
import { Dailies } from './accounts/dailies';
import { Results } from './accounts/results';
import { providersFrom } from './accounts/settings';
import { Friends } from './friends/friends';
import { mailbox } from './mail/mailbox';
import { Reports } from './reports/reports';
import { Rooms } from './rooms/rooms';
import { Social } from './rooms/social';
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
    sendMail: providers.sendMail ?? mailbox,
    secret: AUTH_SECRET || SECRET,
    site: { address: 'http://localhost', hosts: ownHosts() },
    hasLimits: false,
  };
  return Array.from({ length: INSTANCES }, () => {
    const results = new Results(database);
    const dailies = new Dailies(database);
    const friends = new Friends(database);
    const social = new Social(friends, new Reports(database, settings.sendMail));
    const rooms = new Rooms(new Ledger(database), results, social);
    const accounts = new Accounts(database, settings, platform.keepAlive);
    return createServer({ rooms, results, dailies, friends, accounts }, platform);
  });
}

function ownHosts(): string[] {
  const addresses = Object.values(networkInterfaces()).flatMap((all) => all ?? []);
  const reachable = addresses.filter(({ family }) => family === 'IPv4');
  return ['localhost', ...reachable.map(({ address }) => address)].map((host) => `${host}:*`);
}
