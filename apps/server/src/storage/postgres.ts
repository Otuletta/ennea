import { PostgresDialect } from 'kysely';
import { Client, Pool, type ClientBase } from 'pg';

import { Tasks } from '../tasks';
import type { Database, Query, Subscriber, Unsubscribe } from './database';

const MOST_CLIENTS = 8;
const CONNECT_PATIENCE = 5_000;
const QUERY_PATIENCE = 8_000;
const FIRST_RETRY = 100;
const LONGEST_RETRY = 5_000;

export interface Addresses {
  pooled: string;
  direct: string;
}

export class Postgres implements Database {
  readonly pool: Pool;
  readonly dialect: PostgresDialect;
  readonly #listener: Listener;

  constructor({ pooled, direct }: Addresses) {
    this.pool = new Pool({
      connectionString: pooled,
      max: MOST_CLIENTS,
      idleTimeoutMillis: 5_000,
      connectionTimeoutMillis: CONNECT_PATIENCE,
      query_timeout: QUERY_PATIENCE,
    });
    this.dialect = new PostgresDialect({ pool: this.pool });
    this.pool.on('error', (error) => console.error(error));
    this.#listener = new Listener(direct);
  }

  static fromEnvironment(): Postgres {
    const { DATABASE_URL, DATABASE_URL_UNPOOLED } = process.env;
    if (!DATABASE_URL) throw new Error('DATABASE_URL is missing');
    return new Postgres({ pooled: DATABASE_URL, direct: DATABASE_URL_UNPOOLED || DATABASE_URL });
  }

  query: Query = (text, values) => queryWith(this.pool)(text, values);

  async transaction<Result>(work: (query: Query) => Promise<Result>): Promise<Result> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const result = await work(queryWith(client));
      await client.query('COMMIT');
      client.release();
      return result;
    } catch (error) {
      client.release(true);
      throw error;
    }
  }

  subscribe(channel: string, subscriber: Subscriber): Promise<Unsubscribe> {
    return this.#listener.subscribe(channel, subscriber);
  }

  async close(): Promise<void> {
    await Promise.all([this.#listener.close(), this.pool.end()]);
  }
}

interface Link {
  client: Client;
  commands: Tasks;
}

class Listener {
  readonly #address: string;
  readonly #subscribers = new Map<string, Set<Subscriber>>();
  #link: Link | null = null;
  #failures = 0;

  constructor(address: string) {
    this.#address = address;
  }

  async subscribe(channel: string, subscriber: Subscriber): Promise<Unsubscribe> {
    const others = this.#subscribers.get(channel) ?? new Set();
    this.#subscribers.set(channel, others.add(subscriber));
    try {
      const { client, commands } = (this.#link ??= this.#connect());
      await commands.run(() => listen(client, channel));
    } catch (error) {
      this.#forget(channel, subscriber);
      throw error;
    }
    return () => this.#unsubscribe(channel, subscriber);
  }

  async close(): Promise<void> {
    this.#subscribers.clear();
    await this.#hangUp();
  }

  async #unsubscribe(channel: string, subscriber: Subscriber): Promise<void> {
    this.#forget(channel, subscriber);
    if (this.#subscribers.size === 0) return this.#hangUp();
    const link = this.#link;
    await link?.commands.run(async () => {
      if (this.#subscribers.has(channel)) return;
      await link.client.query(`UNLISTEN ${link.client.escapeIdentifier(channel)}`);
    });
  }

  #forget(channel: string, subscriber: Subscriber): void {
    const subscribers = this.#subscribers.get(channel);
    subscribers?.delete(subscriber);
    if (subscribers?.size === 0) this.#subscribers.delete(channel);
  }

  #connect(): Link {
    const client = new Client({
      connectionString: this.#address,
      connectionTimeoutMillis: CONNECT_PATIENCE,
      query_timeout: QUERY_PATIENCE,
      keepAlive: true,
    });
    const link = { client, commands: new Tasks() };
    client.on('notification', ({ channel, payload }) => {
      for (const { onMessage } of this.#subscribers.get(channel) ?? []) onMessage(payload ?? '');
    });
    client.on('error', (error) => console.error(error));
    client.on('end', () => this.#recover(link));
    link.commands.run(() => this.#open(client)).catch((error) => this.#giveUp(link, error));
    return link;
  }

  async #open(client: Client): Promise<void> {
    await client.connect();
    for (const [channel, subscribers] of this.#subscribers) {
      await listen(client, channel);
      for (const { onGap } of subscribers) onGap();
    }
    this.#failures = 0;
  }

  async #recover(lost: Link): Promise<void> {
    if (this.#link !== lost) return;
    this.#link = null;
    const wait = Math.min(FIRST_RETRY * 2 ** this.#failures, LONGEST_RETRY);
    this.#failures += 1;
    await new Promise((resolve) => setTimeout(resolve, wait));
    if (this.#subscribers.size > 0) this.#link ??= this.#connect();
  }

  async #giveUp(link: Link, error: unknown): Promise<void> {
    console.error(error);
    await link.client.end().catch(() => undefined);
    await this.#recover(link);
  }

  async #hangUp(): Promise<void> {
    const link = this.#link;
    this.#link = null;
    await link?.commands.run(() => link.client.end());
  }
}

async function listen(client: Client, channel: string): Promise<void> {
  await client.query(`LISTEN ${client.escapeIdentifier(channel)}`);
}

function queryWith(client: Pool | ClientBase): Query {
  return async <Row>(text: string, values?: unknown[]) =>
    (await client.query(text, values)).rows as Row[];
}
