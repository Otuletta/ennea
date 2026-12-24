import { PGlite, type Transaction } from '@electric-sql/pglite';
import { PGliteDialect } from 'kysely';

import type { Database, Query, Subscriber, Unsubscribe } from './database';

export class Embedded implements Database {
  readonly #postgres = new PGlite();
  readonly dialect = new PGliteDialect({ pglite: this.#postgres });

  query: Query = (text, values) => queryWith(this.#postgres)(text, values);

  transaction<Result>(work: (query: Query) => Promise<Result>): Promise<Result> {
    return this.#postgres.transaction((transaction) => work(queryWith(transaction)));
  }

  async subscribe(channel: string, { onMessage }: Subscriber): Promise<Unsubscribe> {
    return this.#postgres.listen(channel, onMessage);
  }

  async close(): Promise<void> {
    await this.#postgres.close();
  }
}

function queryWith(client: PGlite | Transaction): Query {
  return async <Row>(text: string, values?: unknown[]) =>
    (await client.query<Row>(text, values)).rows;
}
