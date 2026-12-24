import { Postgres } from './storage/postgres';
import { migrate } from './storage/schema';

const database = Postgres.fromEnvironment();
await migrate(database);
await database.close();
