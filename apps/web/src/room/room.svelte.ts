import {
  CloseCode,
  type Access,
  type Command,
  type Mode,
  type Player,
  type PlayerId,
  type Recap,
  type RoomEvent,
  type RoomRejection,
  type RoomView,
  type Roster,
  type ServerMessage,
  type Settings,
  type TeamId,
} from '@sudoku/model';

import { sound } from '../sound/sound.svelte';
import { text } from '../text';
import { socketUrl } from './api';
import { Connection } from './connection';
import { forgetSeat, identity, seatIn, type Seat } from './identity.svelte';
import { Match, type MatchLink } from './match.svelte';
import { MOST_PLAYERS, MOST_STRANGERS, TRAITS } from './modes';
import { People } from './people.svelte';
import { ServerClock } from './server-clock';
import { Talk } from './talk.svelte';
import { OWN_COLOR, Teams } from './teams';

export type PowersView = 'deck' | 'target';
export type RoomEnd = 'missing' | 'full' | 'started' | 'replaced' | 'kicked' | 'left' | 'failed';

const ENDS: Record<number, RoomEnd> = {
  [CloseCode.left]: 'left',
  [CloseCode.kicked]: 'kicked',
  [CloseCode.roomNotFound]: 'missing',
  [CloseCode.seatTaken]: 'replaced',
  [CloseCode.invalidMessage]: 'failed',
};

const STILL_SEATED = new Set<RoomEnd>(['replaced', 'started', 'kicked']);

const REFUSED_ENTRY: Partial<Record<RoomRejection['reason'], RoomEnd>> = {
  roomFull: 'full',
  lobbyOnly: 'started',
};

export class Room implements MatchLink {
  readonly code: string;
  readonly talk: Talk;
  readonly people: People;
  readonly #seat: Seat;
  readonly #clock = new ServerClock();
  readonly #connection: Connection;
  #isReturning = false;
  #wanted: Settings | null = null;
  #view = $state.raw<RoomView | null>(null);
  #you = $state<PlayerId>(0);

  isOnline = $state(false);
  end = $state<RoomEnd | null>(null);
  match = $state.raw<Match | null>(null);
  recap = $state.raw<Recap | null>(null);
  powers = $state<PowersView | null>(null);
  isReviewing = $state(false);

  readonly settings = $derived<Settings>(
    this.#view?.roster.settings ?? { mode: 'race', level: 'medium', powers: false },
  );
  readonly players = $derived(this.#view?.roster.players ?? []);
  readonly stage = $derived(this.#view?.stage.type ?? null);
  readonly me = $derived(this.players.find(({ id }) => id === this.#you));
  readonly host = $derived(this.players.find(({ id }) => id === this.#view?.roster.host));
  readonly isHost = $derived(this.me !== undefined && this.me === this.host);
  readonly teams = $derived(
    new Teams(
      this.#view?.roster ?? {
        access: 'invited',
        settings: this.settings,
        host: null,
        players: [],
        departsAt: null,
        rematch: [],
      },
      this.#you,
    ),
  );
  readonly unready = $derived(
    this.players.filter((player) => player !== this.host && !player.ready),
  );
  readonly needsRivals = $derived(
    TRAITS[this.settings.mode].hasRivals && this.teams.sides.length < 2,
  );
  readonly access = $derived<Access>(this.#view?.roster.access ?? 'invited');
  readonly isChatty = $derived(this.access === 'invited');
  readonly #online = $derived(this.players.filter(({ presence }) => presence === 'online'));
  readonly #rematch = $derived(this.#view?.roster.rematch ?? []);
  readonly wantsRematch = $derived(this.#rematch.includes(this.#you));
  readonly isAskedForRematch = $derived(this.#rematch.length > 0 && !this.wantsRematch);
  readonly undecided = $derived(this.#online.filter(({ id }) => !this.#rematch.includes(id)));
  readonly canRepeat = $derived(
    !TRAITS[this.settings.mode].hasRivals || new Set(this.#online.map(({ team }) => team)).size > 1,
  );
  readonly departsAt = $derived(this.#view?.roster.departsAt ?? null);
  readonly seats = $derived.by(() => {
    if (this.access === 'invited') return MOST_PLAYERS;
    return this.settings.mode === 'duel' ? 2 : MOST_STRANGERS;
  });
  readonly present = $derived(this.players.filter(({ presence }) => presence !== 'gone'));
  readonly canPair = $derived(
    this.stage === 'lobby' &&
      this.access === 'invited' &&
      TRAITS[this.settings.mode].hasRivals &&
      this.players.length > 2,
  );
  readonly freeTeam = $derived.by(() => {
    const taken = new Set(this.players.map(({ team }) => team));
    const { mostTeams } = TRAITS[this.settings.mode];
    return Array.from({ length: mostTeams }, (_, team) => team).find((team) => !taken.has(team));
  });

  constructor(code: string) {
    this.code = code;
    this.#seat = seatIn(code);
    this.talk = new Talk(
      (message) => this.#connection.send(message),
      (player) => player === this.#you,
    );
    this.people = new People((message) => this.#connection.send(message));
    this.#connection = new Connection(socketUrl(code), {
      greeting: () => ({ type: 'join', name: identity.name, ...this.#seat }),
      onMessage: (message) => this.#receive(message),
      onDrop: () => this.#lose(),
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
    if (!this.isOnline) return;
    this.#wanted = { ...(this.#wanted ?? this.settings), ...change };
    this.send({ type: 'configure', settings: this.#wanted });
  }

  joinTeam(team: TeamId): void {
    this.send({ type: 'switchTeam', team });
  }

  canJoin({ team }: Player): boolean {
    return this.canPair && team !== this.me?.team;
  }

  get canGoAlone(): boolean {
    return this.canPair && this.teams.mates.length > 0 && this.freeTeam !== undefined;
  }

  goAlone(): void {
    if (this.freeTeam !== undefined) this.joinTeam(this.freeTeam);
  }

  colorOf({ id, team }: Player): number {
    const areSides = TRAITS[this.settings.mode].hasRivals;
    return areSides ? (this.teams.of(team)?.color ?? OWN_COLOR) : this.teams.colorOfPlayer(id);
  }

  passHost(player: PlayerId): void {
    this.send({ type: 'passHost', player });
  }

  kick(player: PlayerId): void {
    this.send({ type: 'kick', player });
  }

  toggleTalk(): void {
    this.powers = null;
    this.people.close();
    this.talk.toggle();
  }

  openPerson(player: PlayerId): void {
    this.powers = null;
    this.talk.close();
    this.people.look(player);
  }

  togglePeople(): void {
    this.powers = null;
    this.talk.close();
    if (this.people.view) this.people.close();
    else this.people.list();
  }

  usePower(): void {
    const usage = this.match?.arsenal?.use();
    if (usage === undefined || usage === 'used') {
      this.powers = null;
      return;
    }
    this.showPowers(usage === 'aiming' ? 'target' : 'deck');
  }

  showPowers(view: PowersView): void {
    this.talk.close();
    this.people.close();
    this.powers = this.powers === view ? null : view;
  }

  toggleReady(): void {
    this.send({ type: 'setReady', ready: !this.me?.ready });
  }

  isCalling(player: PlayerId): boolean {
    return this.#rematch.includes(player);
  }

  askForRematch(wanted: boolean): void {
    this.send({ type: 'rematch', wanted });
  }

  leave(): void {
    this.send({ type: 'leave' });
    this.#finish('left');
  }

  close(): void {
    this.#connection.close();
  }

  #lose(): void {
    this.isOnline = false;
    this.#wanted = null;
    this.#clock.forget();
    this.talk.lose();
    this.people.lose();
  }

  #receive(message: ServerMessage): void {
    if ('now' in message) this.#clock.learn(message.now);
    switch (message.type) {
      case 'welcome':
        this.#you = message.you;
        this.#isReturning ||= !this.isOnline;
        this.isOnline = true;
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
      case 'chat':
        this.talk.load(message.lines);
        break;
      case 'met':
        this.people.learnBond(message.player, message.as);
        break;
      case 'reported':
        this.people.learnReport(message.player, message.isSent);
        break;
    }
  }

  #update(view: RoomView | null, events: RoomEvent[]): void {
    if (!view) {
      events.forEach((event) => this.#notice(event));
      return;
    }
    if (this.#view && view.version < this.#view.version) return;
    const before = this.#view?.roster ?? view.roster;
    this.#view = view;
    if (isSame(view.roster.settings, this.#wanted)) this.#wanted = null;
    this.#listen(events, view.said);
    this.#announceChanges(before, view.roster);
    const isReturning = this.#isReturning;
    this.#isReturning = false;
    const { stage } = view;
    if (stage.type === 'lobby') {
      this.match = null;
      this.recap = null;
      this.powers = null;
      this.isReviewing = false;
      return;
    }

    const standings = stage.type === 'finished' ? stage.standings : null;
    if (this.match?.startsAt === stage.contest.startsAt) {
      this.match.update(stage.contest, standings, events);
      if (isReturning) this.match.resume();
    } else {
      this.recap = null;
      this.isReviewing = false;
      this.talk.hush();
      this.match = new Match(this, stage.contest, standings);
    }
    if (standings) this.powers = null;
    if (standings && !this.recap) this.#connection.send({ type: 'recap' });
  }

  #notice(event: RoomEvent): void {
    if (event.type === 'reacted') {
      this.talk.watch(event.player, this.teams.nameOf(event.player), event.reaction);
    } else {
      this.match?.react(event);
    }
  }

  #listen(events: RoomEvent[], said: number): void {
    for (const event of events) if (event.type === 'said') this.talk.hear(event.line);
    this.talk.catchUp(said);
  }

  #announceChanges(before: Roster, { rematch, host, players }: Roster): void {
    const known = new Set(before.players.map(({ id }) => id));
    if (players.some(({ id }) => id !== this.#you && !known.has(id))) sound.play('join');
    for (const player of this.isReviewing ? rematch : []) {
      if (player === this.#you || before.rematch.includes(player)) continue;
      this.talk.announce(player, this.teams.nameOf(player), text.wantsRematch);
    }
    if (host !== null && before.host !== null && host !== before.host) {
      const isYou = host === this.#you;
      this.talk.announce(host, this.teams.nameOf(host), isYou ? text.youLead : text.leads);
    }
  }

  #refuse(rejection: RoomRejection): void {
    this.#wanted = null;
    if (rejection.reason === 'tooFast') {
      this.talk.slowDown();
      return;
    }
    const refusedEntry = this.isOnline ? undefined : REFUSED_ENTRY[rejection.reason];
    if (refusedEntry) this.#finish(refusedEntry);
    else this.match?.turnDown(rejection);
  }

  #finish(end: RoomEnd): void {
    this.end = end;
    this.close();
    if (!STILL_SEATED.has(end)) forgetSeat(this.code);
  }
}

function isSame(settings: Settings, other: Settings | null): boolean {
  return (
    settings.mode === other?.mode &&
    settings.level === other.level &&
    settings.powers === other.powers
  );
}
