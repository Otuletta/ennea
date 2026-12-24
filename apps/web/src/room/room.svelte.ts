import {
  CloseCode,
  type Command,
  type Mode,
  type PlayerId,
  type Recap,
  type RoomEvent,
  type RoomRejection,
  type RoomView,
  type ServerMessage,
  type Settings,
  type TeamId,
} from '@sudoku/model';

import { socketUrl } from './api';
import { Connection } from './connection';
import { forgetSeat, identity, seatIn, type Seat } from './identity.svelte';
import { Match, type MatchLink } from './match.svelte';
import { ServerClock } from './server-clock';
import { Teams } from './teams';

export type RoomEnd = 'missing' | 'full' | 'started' | 'replaced' | 'left' | 'failed';

const ENDS: Record<number, RoomEnd> = {
  [CloseCode.left]: 'left',
  [CloseCode.roomNotFound]: 'missing',
  [CloseCode.seatTaken]: 'replaced',
  [CloseCode.invalidMessage]: 'failed',
};

const REFUSED_ENTRY: Partial<Record<RoomRejection['reason'], RoomEnd>> = {
  roomFull: 'full',
  lobbyOnly: 'started',
};

export class Room implements MatchLink {
  readonly code: string;
  readonly #seat: Seat;
  readonly #clock = new ServerClock();
  readonly #connection: Connection;
  #view = $state.raw<RoomView | null>(null);
  #you = $state<PlayerId>(0);

  isOnline = $state(false);
  end = $state<RoomEnd | null>(null);
  match = $state.raw<Match | null>(null);
  recap = $state.raw<Recap | null>(null);

  readonly settings = $derived<Settings>(
    this.#view?.roster.settings ?? { mode: 'race', level: 'medium' },
  );
  readonly players = $derived(this.#view?.roster.players ?? []);
  readonly stage = $derived(this.#view?.stage.type ?? null);
  readonly me = $derived(this.players.find(({ id }) => id === this.#you));
  readonly host = $derived(this.players.find(({ id }) => id === this.#view?.roster.host));
  readonly isHost = $derived(this.me !== undefined && this.me === this.host);
  readonly teams = $derived(
    new Teams(
      this.#view?.roster ?? { settings: this.settings, host: null, players: [] },
      this.#you,
    ),
  );
  readonly unready = $derived(
    this.players.filter((player) => player !== this.host && !player.ready),
  );
  readonly needsRivals = $derived(this.settings.mode !== 'coop' && this.teams.sides.length < 2);

  constructor(code: string) {
    this.code = code;
    this.#seat = seatIn(code);
    this.#connection = new Connection(socketUrl(code), {
      onOpen: () => this.#enter(),
      onMessage: (message) => this.#receive(message),
      onDrop: () => (this.isOnline = false),
      onEnd: (reason) => this.#finish(ENDS[reason] ?? 'failed'),
    });
  }

  get you(): PlayerId {
    return this.#you;
  }

  get mode(): Mode {
    return this.settings.mode;
  }

  now(): number {
    return this.#clock.now();
  }

  send(command: Command): void {
    this.#connection.send({ type: 'command', command });
  }

  configure(change: Partial<Settings>): void {
    this.send({ type: 'configure', settings: { ...this.settings, ...change } });
  }

  joinTeam(team: TeamId): void {
    this.send({ type: 'switchTeam', team });
  }

  goAlone(): void {
    const taken = new Set(this.players.map(({ team }) => team));
    let free = 0;
    while (taken.has(free)) free += 1;
    this.joinTeam(free);
  }

  toggleReady(): void {
    this.send({ type: 'setReady', ready: !this.me?.ready });
  }

  leave(): void {
    this.send({ type: 'leave' });
    this.#finish('left');
  }

  close(): void {
    this.#connection.close();
  }

  #enter(): void {
    this.#clock.forget();
    this.#connection.send({ type: 'join', name: identity.name, ...this.#seat });
  }

  #receive(message: ServerMessage): void {
    if ('now' in message) this.#clock.learn(message.now);
    switch (message.type) {
      case 'welcome':
        this.#you = message.you;
        this.isOnline = true;
        this.match?.forgetInFlight();
        break;
      case 'update':
        this.#update(message.view, message.events);
        break;
      case 'rejected':
        this.#refuse(message.rejection);
        break;
      case 'recap':
        this.recap = message.recap;
        break;
    }
  }

  #update(view: RoomView | null, events: RoomEvent[]): void {
    if (!view) {
      events.forEach((event) => this.match?.react(event));
      return;
    }
    this.#view = view;
    const { stage } = view;
    if (stage.type === 'lobby') {
      this.match = null;
      this.recap = null;
      return;
    }

    const standings = stage.type === 'finished' ? stage.standings : null;
    if (this.match?.startsAt === stage.contest.startsAt) {
      this.match.update(stage.contest, standings, events);
    } else {
      this.recap = null;
      this.match = new Match(this, stage.contest, standings);
    }
    if (standings && !this.recap) this.#connection.send({ type: 'recap' });
  }

  #refuse(rejection: RoomRejection): void {
    const refusedEntry = this.me ? undefined : REFUSED_ENTRY[rejection.reason];
    if (refusedEntry) this.#finish(refusedEntry);
    else this.match?.refuse(rejection);
  }

  #finish(end: RoomEnd): void {
    this.end = end;
    this.close();
    if (end !== 'replaced' && end !== 'started') forgetSeat(this.code);
  }
}
