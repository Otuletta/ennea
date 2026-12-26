import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';

import { WebSocket } from 'ws';

import type {
  ChatLine,
  Command,
  ContestView,
  Mode,
  PlayerId,
  RoomEvent,
  RoomRequest,
  RoomView,
  ServerMessage,
} from '@sudoku/model';

import { Accounts } from '../src/accounts/accounts';
import { Dailies } from '../src/accounts/dailies';
import { Results } from '../src/accounts/results';
import type { AccountSettings } from '../src/accounts/settings';
import { Friends } from '../src/friends/friends';
import type { Mail, SendMail } from '../src/mail/mail';
import { Reports } from '../src/reports/reports';
import { Rooms } from '../src/rooms/rooms';
import { Social } from '../src/rooms/social';
import { createServer } from '../src/server';
import type { Database } from '../src/storage/database';
import { Embedded } from '../src/storage/embedded';
import { Ledger } from '../src/storage/ledger';
import { Postgres } from '../src/storage/postgres';
import { migrate } from '../src/storage/schema';

const PATIENCE = 12_000;

export class World {
  readonly database: Database;
  readonly codes = new Map<string, string>();
  readonly reports: Mail[] = [];
  readonly settings: AccountSettings = {
    secret: 'a secret that only the tests know about',
    site: { address: 'http://127.0.0.1', hosts: ['127.0.0.1:*'] },
    hasLimits: false,
    google: { clientId: 'sudoku', clientSecret: 'test' },
    apple: null,
    sendMail: (mail) => this.deliver(mail),
  };
  deliver: SendMail = async (mail) => {
    const [code] = mail.subject.match(/^\d{6}/) ?? [];
    if (code) this.codes.set(mail.to, code);
    else this.reports.push(mail);
  };
  readonly #servers: Server[] = [];
  readonly #guests: Guest[] = [];
  readonly #work: Promise<void>[] = [];

  private constructor(database: Database) {
    this.database = database;
  }

  static async create(): Promise<World> {
    const address = process.env.TEST_DATABASE_URL;
    const database = address ? new Postgres({ pooled: address, direct: address }) : new Embedded();
    await migrate(database);
    return new World(database);
  }

  async instance(life: number | null = null): Promise<string> {
    const keepAlive = (work: Promise<void>) => void this.#work.push(work);
    const results = new Results(this.database);
    const accounts = new Accounts(this.database, this.settings, keepAlive);
    const dailies = new Dailies(this.database);
    const friends = new Friends(this.database);
    const social = new Social(friends, new Reports(this.database, (mail) => this.deliver(mail)));
    const rooms = new Rooms(new Ledger(this.database), results, social);
    const services = { rooms, results, dailies, friends, accounts };
    const server = createServer(services, { timeLeft: () => life, keepAlive });
    this.#servers.push(server);
    await once(server.listen(0, '127.0.0.1'), 'listening');
    return `127.0.0.1:${(server.address() as AddressInfo).port}`;
  }

  async open(host: string, request: Partial<RoomRequest> = {}): Promise<string> {
    const settings = { mode: 'race', level: 'beginner', powers: false } as const;
    const response = await post(host, { access: 'invited', settings, ...request });
    return ((await response.json()) as { code: string }).code;
  }

  async guest(host: string, code: string, seat?: Seat, cookie?: string): Promise<Guest> {
    const guest = new Guest(host, code, seat, cookie);
    this.#guests.push(guest);
    await guest.opened;
    return guest;
  }

  async player(
    host: string,
    code: string,
    name: string,
    seat?: Seat,
    cookie?: string,
  ): Promise<Guest> {
    const guest = await this.guest(host, code, seat, cookie);
    guest.join(name);
    await guest.until(() => guest.view !== null);
    return guest;
  }

  async start(mode: Mode, hosts: string[]): Promise<{ code: string; guests: Guest[] }> {
    const settings = { mode, level: 'beginner', powers: false } as const;
    const code = await this.open(hosts[0]!, { settings });
    const guests: Guest[] = [];
    for (const host of hosts) guests.push(await this.player(host, code, `P${guests.length}`));
    const [first, ...others] = guests as [Guest, ...Guest[]];
    others.forEach((guest) => guest.command({ type: 'setReady', ready: true }));
    await first.until(() => first.players.filter(({ ready }) => ready).length === others.length);
    first.command({ type: 'start' });
    await Promise.all(guests.map((guest) => guest.untilKickoff()));
    return { code, guests };
  }

  async close(): Promise<void> {
    this.#guests.forEach((guest) => guest.vanish());
    this.#servers.forEach((server) => server.close());
    await Promise.all(this.#work);
    await this.database.query('DELETE FROM rooms');
    await this.database.query('DELETE FROM users');
    await this.database.close();
  }
}

export interface Seat {
  token: string;
  previous: string | null;
}

export class Guest {
  readonly seat: Seat;
  readonly opened: Promise<unknown>;
  readonly messages: ServerMessage[] = [];
  readonly #socket: WebSocket;
  readonly #waiting = new Set<() => void>();

  you: PlayerId = 0;
  view: RoomView | null = null;
  closeCode: number | null = null;

  constructor(
    host: string,
    code: string,
    seat: Seat = { token: randomUUID(), previous: null },
    cookie = '',
  ) {
    this.seat = seat;
    this.#socket = new WebSocket(`ws://${host}/api/rooms?code=${code}`, { headers: { cookie } });
    this.opened = once(this.#socket, 'open');
    this.#socket.on('message', (data) => this.#receive(JSON.parse(data.toString())));
    this.#socket.on('close', (code) => {
      this.closeCode = code;
      this.#wake();
    });
  }

  get players(): RoomView['roster']['players'] {
    return this.view?.roster.players ?? [];
  }

  get contest(): ContestView {
    if (!this.view || this.view.stage.type === 'lobby') throw new Error('Nobody is playing');
    return this.view.stage.contest;
  }

  get openCells(): number[] {
    return this.contest.board.flatMap(({ kind }, cell) => (kind === 'notes' ? [cell] : []));
  }

  get events(): RoomEvent[] {
    return this.messages.flatMap((message) => (message.type === 'update' ? message.events : []));
  }

  async chat(): Promise<ChatLine[]> {
    const isChat = (message: ServerMessage) => message.type === 'chat';
    const before = this.messages.filter(isChat).length;
    this.say({ type: 'chat' });
    await this.until(() => this.messages.filter(isChat).length > before);
    return this.messages.findLast((message) => message.type === 'chat')!.lines;
  }

  join(name: string): void {
    this.say({ type: 'join', name, ...this.seat });
  }

  command(command: Command): void {
    this.say({ type: 'command', command });
  }

  say(message: unknown): void {
    this.#socket.send(typeof message === 'string' ? message : JSON.stringify(message));
  }

  leave(): void {
    this.command({ type: 'leave' });
    this.#socket.close();
  }

  vanish(): void {
    this.#socket.terminate();
  }

  untilKickoff(): Promise<void> {
    return this.until(
      () => this.view?.stage.type === 'playing' && Date.now() >= this.contest.startsAt,
    );
  }

  async until(condition: () => boolean): Promise<void> {
    const deadline = Date.now() + PATIENCE;
    while (!condition()) {
      if (Date.now() > deadline) throw new Error(`Waited in vain for ${condition}`);
      await new Promise<void>((resolve) => {
        const timer = setTimeout(done, 50);
        const waiting = this.#waiting;
        function done() {
          clearTimeout(timer);
          waiting.delete(done);
          resolve();
        }
        waiting.add(done);
      });
    }
  }

  #receive(message: ServerMessage): void {
    this.messages.push(message);
    if (message.type === 'welcome') this.you = message.you;
    if (message.type === 'update' && message.view) this.view = message.view;
    this.#wake();
  }

  #wake(): void {
    this.#waiting.forEach((wake) => wake());
  }
}

export function post(host: string, body: unknown): Promise<Response> {
  return fetch(`http://${host}/api/rooms`, {
    method: 'POST',
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

export function pause(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
