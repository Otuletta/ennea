import { attachDatabasePool, getDeadline, waitUntil } from '@vercel/functions';

import { Accounts } from './accounts/accounts';
import { Dailies } from './accounts/dailies';
import { Results } from './accounts/results';
import { providersFrom } from './accounts/settings';
import { Friends } from './friends/friends';
import { Reports } from './reports/reports';
import { Rooms } from './rooms/rooms';
import { Social } from './rooms/social';
import { createServer } from './server';
import { Ledger } from './storage/ledger';
import { Postgres } from './storage/postgres';

const FAREWELL = 5_000;

const {
  AUTH_SECRET,
  VERCEL_URL = '',
  VERCEL_BRANCH_URL = VERCEL_URL,
  VERCEL_PROJECT_PRODUCTION_URL = VERCEL_URL,
} = process.env;

const database = Postgres.fromEnvironment();
attachDatabasePool(database.pool);

const providers = providersFrom(process.env);
const settings = AUTH_SECRET && {
  ...providers,
  secret: AUTH_SECRET,
  site: {
    address: `https://${VERCEL_PROJECT_PRODUCTION_URL}`,
    hosts: [
      VERCEL_PROJECT_PRODUCTION_URL,
      `www.${VERCEL_PROJECT_PRODUCTION_URL}`,
      VERCEL_BRANCH_URL,
      VERCEL_URL,
    ],
  },
  hasLimits: true,
};
const results = new Results(database);
const friends = new Friends(database);
const social = new Social(friends, new Reports(database, providers.sendMail));

export default createServer(
  {
    rooms: new Rooms(new Ledger(database), results, social),
    results,
    dailies: new Dailies(database),
    friends,
    accounts: settings ? new Accounts(database, settings, waitUntil) : null,
  },
  {
    timeLeft: () => {
      const deadline = getDeadline();
      return deadline ? deadline.getTime() - FAREWELL - Date.now() : null;
    },
    keepAlive: waitUntil,
  },
);
