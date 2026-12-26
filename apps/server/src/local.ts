import type { Server } from 'node:http';
import { networkInterfaces } from 'node:os';

import { providersFrom } from './accounts/settings';
import { mailbox } from './mail/mailbox';
import { createServer } from './server';
import { createServices } from './services';
import { Embedded } from './storage/embedded';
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
  const setup = { settings, sendMail: settings.sendMail, keepAlive: platform.keepAlive };
  return Array.from({ length: INSTANCES }, () =>
    createServer(createServices(database, setup), platform),
  );
}

function ownHosts(): string[] {
  const addresses = Object.values(networkInterfaces()).flatMap((all) => all ?? []);
  const reachable = addresses.filter(({ family }) => family === 'IPv4');
  return ['localhost', ...reachable.map(({ address }) => address)].map((host) => `${host}:*`);
}
