import { Accounts, type KeepAlive } from './accounts/accounts';
import { Dailies } from './accounts/dailies';
import { Lessons } from './accounts/lessons';
import { Results } from './accounts/results';
import type { AccountSettings } from './accounts/settings';
import type { Services } from './api';
import { Challenges } from './challenges/challenges';
import { Recordings } from './challenges/recordings';
import { Friends } from './friends/friends';
import { Weeks } from './friends/weeks';
import type { SendMail } from './mail/mail';
import { Reports } from './reports/reports';
import { Rooms } from './rooms/rooms';
import { Social } from './rooms/social';
import type { Database } from './storage/database';
import { Ledger } from './storage/ledger';

interface Setup {
  settings: AccountSettings | null;
  sendMail: SendMail | null;
  keepAlive: KeepAlive;
}

export function createServices(
  database: Database,
  { settings, sendMail, keepAlive }: Setup,
): Services {
  const results = new Results(database);
  const recordings = new Recordings(database);
  const friends = new Friends(database);
  const social = new Social(friends, new Reports(database, sendMail));
  return {
    rooms: new Rooms(new Ledger(database), results, recordings, social),
    results,
    dailies: new Dailies(database),
    lessons: new Lessons(database),
    friends,
    weeks: new Weeks(database),
    challenges: new Challenges(database),
    recordings,
    accounts: settings ? new Accounts(database, settings, keepAlive) : null,
  };
}
