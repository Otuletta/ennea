import type { Dialect } from 'kysely';

export type Query = <Row = unknown>(text: string, values?: unknown[]) => Promise<Row[]>;

export interface Subscriber {
  onMessage: (payload: string) => void;
  onGap: () => void;
}

export type Unsubscribe = () => Promise<void>;

export interface Database {
  readonly dialect: Dialect;
  query: Query;
  transaction<Result>(work: (query: Query) => Promise<Result>): Promise<Result>;
  subscribe(channel: string, subscriber: Subscriber): Promise<Unsubscribe>;
  close(): Promise<void>;
}
