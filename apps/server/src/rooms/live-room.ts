import { randomUUID } from 'node:crypto';

import { CloseCode, type ClientMessage, type PlayerId, type SocialMessage } from '@sudoku/model';

import type { Results } from '../accounts/results';
import type { Recordings } from '../challenges/recordings';
import type { Unsubscribe } from '../storage/database';
import type { Ledger } from '../storage/ledger';
import { Tasks } from '../tasks';
import type { Connection } from './connection';
import { InvalidAction, Journal, RoomGone } from './journal';
import { isFinish, recordingOf, resultsOf } from './outcome';
import type { Action, Entry, Result } from './replica';
import type { Social } from './social';

const PULSE = 15_000;
const HANDOVER = 1_000;
const REACTION_REST = 200;
const TRY_AGAIN_LATER = 1013;

const isSocial = (message: ClientMessage): message is SocialMessage =>
  message.type === 'meet' || message.type === 'befriend' || message.type === 'report';

type Timer = ReturnType<typeof setTimeout> | undefined;

export interface Surroundings {
  ledger: Ledger;
  results: Results;
  recordings: Recordings;
  social: Social;
  onClose: (room: LiveRoom) => void;
}

export class LiveRoom {
  readonly code: string;
  readonly #id = randomUUID();
  readonly #surroundings: Surroundings;
  readonly #journal: Journal;
  readonly #tasks = new Tasks();
  readonly #connections = new Map<string, Connection>();
  readonly #retiring = new WeakSet<Connection>();
  readonly #reactedAt = new WeakMap<Connection, number>();
  #unsubscribe: Unsubscribe | null = null;
  #pulse: Timer;
  #alarm: Timer;
  #recording: Promise<void> = Promise.resolve();
  #isClosed = false;

  private constructor(code: string, surroundings: Surroundings) {
    this.code = code;
    this.#surroundings = surroundings;
    this.#journal = new Journal(code, this.#id, surroundings.ledger, {
      onEntry: (entry, result) => this.#settle(entry, result),
      onReload: () => this.#refresh(),
    });
  }

  static async open(code: string, surroundings: Surroundings): Promise<LiveRoom | null> {
    const room = new LiveRoom(code, surroundings);
    try {
      await room.#tasks.run(() => room.#load());
      return room;
    } catch (error) {
      await room.#close(TRY_AGAIN_LATER);
      if (error instanceof RoomGone) return null;
      throw error;
    }
  }

  attach(connection: Connection): boolean {
    if (this.#isClosed) return false;
    this.#connections.set(this.#addressOf(connection), connection);
    connection.listen((message) =>
      isSocial(message)
        ? this.#socialize(connection, message)
        : this.#attempt(() => this.#receive(connection, message)),
    );
    return true;
  }

  async detach(connection: Connection): Promise<void> {
    await this.#attempt(async () => {
      const { player } = connection;
      const address = this.#addressOf(connection);
      this.#connections.delete(address);
      if (player !== null)
        await this.#journal.commit({ type: 'drop', player, connection: address });
    });
    if (this.#connections.size === 0) await this.#close(TRY_AGAIN_LATER);
  }

  async #load(): Promise<void> {
    this.#unsubscribe = await this.#surroundings.ledger.subscribe(this.code, {
      onMessage: (notice) => void this.#attempt(() => this.#journal.hear(JSON.parse(notice))),
      onGap: () => void this.#attempt(async () => void (await this.#journal.catchUp())),
    });
    await this.#journal.catchUp();
    await this.#feelPulse();
  }

  async #attempt(task: () => Promise<void>): Promise<void> {
    try {
      await this.#tasks.run(async () => {
        if (this.#isClosed) return;
        await task();
        this.#setAlarm();
      });
    } catch (error) {
      const isGone = error instanceof RoomGone;
      if (!isGone) console.error(error);
      await this.#close(isGone ? CloseCode.roomNotFound : TRY_AGAIN_LATER);
    }
  }

  async #receive(connection: Connection, message: ClientMessage): Promise<void> {
    const action = this.#actionFor(connection, message);
    if (!action) return this.#answer(connection, message);
    if (this.#isRestless(connection, message)) return;
    try {
      const result = await this.#journal.commit(action);
      if (result.type === 'refused' && result.rejection) {
        connection.send({ type: 'rejected', rejection: result.rejection, now: Date.now() });
      }
      if (result.type === 'banished') connection.close(CloseCode.kicked);
    } catch (error) {
      if (!(error instanceof InvalidAction)) throw error;
      connection.close(CloseCode.invalidMessage);
    }
  }

  async #socialize(connection: Connection, message: SocialMessage): Promise<void> {
    const { player } = connection;
    if (player === null) return;
    const { social } = this.#surroundings;
    try {
      connection.send(await social.answer(this.code, this.#journal.replica, player, message));
    } catch (error) {
      console.error(error);
    }
  }

  #isRestless(connection: Connection, message: ClientMessage): boolean {
    if (message.type !== 'command' || message.command?.type !== 'react') return false;
    const now = Date.now();
    if (now - (this.#reactedAt.get(connection) ?? 0) < REACTION_REST) return true;
    this.#reactedAt.set(connection, now);
    return false;
  }

  #answer(connection: Connection, { type }: ClientMessage): void {
    if (connection.player === null) return;
    const { replica } = this.#journal;
    if (type === 'chat') connection.send({ type, lines: replica.chat() });
    if (type === 'recap') {
      const recap = replica.recap();
      if (recap) connection.send({ type, recap });
    }
  }

  async #feelPulse(): Promise<void> {
    const pulse = await this.#surroundings.ledger.pulse(this.code, this.#id);
    if (!pulse) throw new RoomGone();

    for (const { player, connection } of this.#journal.replica.seats.taken) {
      if (connection === null || this.#isPresent(connection, pulse.present)) continue;
      await this.#journal.commit({ type: 'drop', player, connection });
    }
    if (pulse.version > this.#journal.version) await this.#journal.catchUp();

    clearTimeout(this.#pulse);
    this.#pulse = setTimeout(() => void this.#attempt(() => this.#feelPulse()), PULSE);
  }

  #isPresent(connection: string, present: string[]): boolean {
    const room = connection.slice(0, connection.indexOf('/'));
    return room === this.#id ? this.#connections.has(connection) : present.includes(room);
  }

  #settle(entry: Entry, result: Result): void {
    const { action } = entry;
    if (action.type === 'enter') this.#welcome(action.connection);
    if (result.type !== 'applied') return;

    if (isFinish(result)) this.#record(entry.at);
    const now = Date.now();
    let areAllHere = true;
    for (const { to, events, view } of result.deliveries) {
      const connection = this.#connectionOf(to);
      connection?.send({ type: 'update', events, view, now });
      areAllHere &&= connection !== undefined;
    }
    if (!result.isFleeting) this.#reconcile();
    else if (!areAllHere && this.#isOwn(action)) {
      this.#journal.announce(entry).catch((error) => console.error(error));
    }
  }

  #record(endedAt: number): void {
    const { replica } = this.#journal;
    const { results, recordings } = this.#surroundings;
    const race = recordingOf(replica);
    this.#recording = Promise.all([
      results.add(resultsOf(this.code, replica, endedAt)),
      race && recordings.keep(`${this.code}/${endedAt}`, race),
    ]).then(
      () => undefined,
      (error) => console.error(error),
    );
  }

  #isOwn(action: Action): boolean {
    return action.type === 'command' && this.#connectionOf(action.player) !== undefined;
  }

  #welcome(address: string): void {
    const connection = this.#connections.get(address);
    const seat = this.#journal.replica.seats.taken.find((taken) => taken.connection === address);
    if (!connection || !seat) return;
    connection.player = seat.player;
    connection.send({ type: 'welcome', you: seat.player, now: Date.now() });
  }

  #refresh(): void {
    const now = Date.now();
    for (const { player } of this.#journal.replica.seats.taken) {
      const view = this.#journal.replica.view(player);
      const connection = this.#connectionOf(player);
      if (view) connection?.send({ type: 'update', events: [], view, now });
    }
    this.#reconcile();
  }

  #reconcile(): void {
    for (const [address, connection] of this.#connections) {
      if (connection.player === null || this.#retiring.has(connection)) continue;
      const seat = this.#journal.replica.seats.of(connection.player);
      if (!seat) this.#dismiss(connection, this.#farewellFor(connection));
      else if (seat.connection === null) this.#dismiss(connection, TRY_AGAIN_LATER);
      else if (seat.connection !== address) {
        this.#retiring.add(connection);
        setTimeout(() => this.#dismiss(connection, CloseCode.seatTaken), HANDOVER);
      }
    }
  }

  #farewellFor({ player }: Connection): number {
    const wasKicked = player !== null && this.#journal.replica.seats.isBanished(player);
    return wasKicked ? CloseCode.kicked : CloseCode.left;
  }

  #dismiss(connection: Connection, code: number): void {
    connection.player = null;
    connection.close(code);
  }

  #connectionOf(player: PlayerId): Connection | undefined {
    const address = this.#journal.replica.seats.of(player)?.connection;
    return address ? this.#connections.get(address) : undefined;
  }

  #addressOf({ id }: Connection): string {
    return `${this.#id}/${id}`;
  }

  #actionFor(connection: Connection, message: ClientMessage): Action | null {
    switch (message.type) {
      case 'join': {
        const { token, previous, name } = message;
        const { member } = connection;
        const address = this.#addressOf(connection);
        return { type: 'enter', connection: address, member, token, previous, name };
      }
      case 'command': {
        const { player } = connection;
        return player === null ? null : { type: 'command', player, command: message.command };
      }
      default:
        return null;
    }
  }

  #setAlarm(): void {
    clearTimeout(this.#alarm);
    const { deadline } = this.#journal.replica;
    if (!deadline) return;
    const ring = () =>
      void this.#attempt(async () => void (await this.#journal.commit(deadline.action)));
    this.#alarm = setTimeout(ring, Math.max(0, deadline.at - Date.now()));
  }

  async #close(code: number): Promise<void> {
    if (this.#isClosed) return;
    this.#isClosed = true;
    clearTimeout(this.#pulse);
    clearTimeout(this.#alarm);
    this.#surroundings.onClose(this);
    for (const connection of this.#connections.values()) this.#dismiss(connection, code);
    const { ledger } = this.#surroundings;
    const withdrawal = ledger.withdraw(this.code, this.#id);
    const farewells = [this.#unsubscribe?.(), withdrawal, this.#recording];
    for (const result of await Promise.allSettled(farewells)) {
      if (result.status === 'rejected') console.error(result.reason);
    }
  }
}
