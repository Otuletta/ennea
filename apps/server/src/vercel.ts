import { attachDatabasePool, getDeadline, waitUntil } from '@vercel/functions';

import { providersFrom } from './accounts/settings';
import { createServer } from './server';
import { createServices } from './services';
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
const settings = AUTH_SECRET
  ? {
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
    }
  : null;

export default createServer(
  createServices(database, { settings, sendMail: providers.sendMail, keepAlive: waitUntil }),
  {
    timeLeft: () => {
      const deadline = getDeadline();
      return deadline ? deadline.getTime() - FAREWELL - Date.now() : null;
    },
    keepAlive: waitUntil,
  },
);
