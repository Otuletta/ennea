import type {
  Access,
  ChatLine,
  Command,
  PlayerId,
  Recap,
  Recording,
  RoomRejection,
  RoomGlance,
  RoomView,
  Settings,
} from '@sudoku/model';

import { Room, type Delivery, type Outcome } from '../engine';
import { GRACE, Seats, type Arrival, type SavedSeats } from './seats';

export type Action =
  | ({ type: 'enter'; previous: string | null; name: string } & Arrival)
  | { type: 'drop'; player: PlayerId; connection: string }
  | { type: 'absent'; player: PlayerId }
  | { type: 'command'; player: PlayerId; command: Command }
  | { type: 'tick' };

export interface Entry {
  id: string;
  at: number;
  action: Action;
}

export interface Snapshot {
  room: string;
  seats: SavedSeats;
  clock: number;
}

export type Result =
  | { type: 'applied'; deliveries: Delivery[]; isFleeting: boolean }
  | { type: 'refused'; rejection: RoomRejection | null }
  | { type: 'banished' };

interface Deadline {
  at: number;
  action: Action;
}

const REFUSED: Result = { type: 'refused', rejection: null };
const BANISHED: Result = { type: 'banished' };
const UNNOTICED: Result = { type: 'applied', deliveries: [], isFleeting: false };

export class Replica {
  #room: Room;
  #seats: Seats;
  #clock: number;

  constructor({ room, seats, clock }: Snapshot) {
    this.#room = Room.restore(room);
    this.#seats = new Seats(seats);
    this.#clock = clock;
  }

  static blank(settings: Settings, access: Access): { snapshot: Snapshot; openings: number } {
    const room = Room.open(settings, access);
    const snapshot = { room: room.save(), seats: new Seats().save(), clock: 0 };
    return { snapshot, openings: room.openings };
  }

  get clock(): number {
    return this.#clock;
  }

  get openings(): number {
    return this.#room.openings;
  }

  get seats(): Seats {
    return this.#seats;
  }

  get deadline(): Deadline | null {
    const deadlines: Deadline[] = this.#seats.taken.flatMap(({ player, leftAt }) =>
      leftAt === null ? [] : [{ at: leftAt + GRACE, action: { type: 'absent', player } }],
    );
    const { nextTick } = this.#room;
    if (nextTick !== null) deadlines.push({ at: nextTick, action: { type: 'tick' } });
    return deadlines.reduce<Deadline | null>(
      (first, next) => (first && first.at <= next.at ? first : next),
      null,
    );
  }

  apply({ at, action }: Entry): Result {
    const result = this.#perform(action, at);
    if (result.type === 'applied' && !result.isFleeting) this.#clock = at;
    return result;
  }

  view(player: PlayerId): RoomView | null {
    return this.#room.view(player);
  }

  chat(): ChatLine[] {
    return this.#room.chat();
  }

  glance(): RoomGlance | null {
    const [someone] = this.#seats.taken;
    const roster = someone && this.view(someone.player)?.roster;
    if (roster?.access !== 'invited') return null;
    const { settings, players, host } = roster;
    return {
      settings,
      players: players
        .filter(({ presence }) => presence !== 'gone')
        .map(({ id, name, ready }) => ({ name, ready, isHost: id === host })),
    };
  }

  discard(): void {
    this.#room.discard();
  }

  recap(): Recap | null {
    return this.#room.recap();
  }

  recording(): Recording | null {
    return this.#room.recording();
  }

  save(): Snapshot {
    return { room: this.#room.save(), seats: this.#seats.save(), clock: this.#clock };
  }

  restore({ room, seats, clock }: Snapshot): void {
    this.#room.discard();
    this.#room = Room.restore(room);
    this.#seats = new Seats(seats);
    this.#clock = clock;
  }

  #perform(action: Action, at: number): Result {
    switch (action.type) {
      case 'enter':
        return this.#enter(action, at);
      case 'drop':
        return this.#seats.vacate(action.player, action.connection, at) ? UNNOTICED : REFUSED;
      case 'absent':
        return this.#markAbsent(action.player, at);
      case 'command':
        return this.#handle(action.player, action.command, at);
      case 'tick':
        return resultOf(this.#room.tick(at));
    }
  }

  #enter({ previous, name, ...arrival }: Action & { type: 'enter' }, at: number): Result {
    if (this.#seats.isOutcast([arrival.token, previous], arrival.member)) return BANISHED;
    const player = this.#seats.find(arrival.token, previous);
    const result = resultOf(this.#room.join(player, name, at));
    if (result.type === 'applied') this.#seats.take(player, arrival);
    return result;
  }

  #markAbsent(player: PlayerId, at: number): Result {
    const leftAt = this.#seats.of(player)?.leftAt ?? null;
    if (leftAt === null || at < leftAt + GRACE) return REFUSED;
    this.#seats.settle(player);
    const result = resultOf(this.#room.disconnect(player, at));
    return result.type === 'applied' ? result : UNNOTICED;
  }

  #handle(player: PlayerId, command: Command, at: number): Result {
    const result = resultOf(this.#room.handle(player, command, at));
    if (result.type !== 'applied') return result;
    if (command.type === 'leave') this.#seats.release(player);
    if (command.type === 'kick') this.#seats.banish(command.player);
    return result;
  }
}

function resultOf(outcome: Outcome): Result {
  if (outcome.type === 'rejected') return { type: 'refused', rejection: outcome.rejection };
  const { deliveries } = outcome;
  const isFleeting = deliveries.length > 0 && deliveries.every(({ view }) => view === null);
  return { type: 'applied', deliveries, isFleeting };
}
