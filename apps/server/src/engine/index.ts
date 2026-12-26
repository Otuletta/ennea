import { readFileSync } from 'node:fs';

import type {
  Access,
  ChatLine,
  Command,
  PlayerId,
  Recap,
  Recording,
  RoomEvent,
  RoomRejection,
  RoomView,
  SavedGame,
  Settings,
} from '@sudoku/model';

import {
  disguise as rawDisguise,
  initSync,
  record,
  Room as RawRoom,
} from './wasm/sudoku_server.js';

initSync({ module: readFileSync(new URL('./wasm/sudoku_server_bg.wasm', import.meta.url)) });

export interface Delivery {
  to: PlayerId;
  events: RoomEvent[];
  view: RoomView | null;
}

export type Rejected = { type: 'rejected'; rejection: RoomRejection };
export type Outcome = { type: 'accepted'; deliveries: Delivery[] } | Rejected;

export class Room {
  readonly #room: RawRoom;

  private constructor(room: RawRoom) {
    this.#room = room;
  }

  static open(settings: Settings, access: Access): Room {
    return new Room(RawRoom.open(settings, access, randomSeed()));
  }

  static restore(saved: string): Room {
    return new Room(RawRoom.restore(saved));
  }

  get openings(): number {
    return this.#room.openings();
  }

  get nextTick(): number | null {
    const due = this.#room.nextTick();
    return due === undefined ? null : Number(due);
  }

  save(): string {
    return this.#room.save();
  }

  join(player: PlayerId, name: string, now: number): Outcome {
    return this.#room.join(player, name, BigInt(now));
  }

  disconnect(player: PlayerId, now: number): Outcome {
    return this.#room.disconnect(player, BigInt(now));
  }

  handle(player: PlayerId, command: Command, now: number): Outcome {
    return this.#room.handle(player, command, BigInt(now));
  }

  tick(now: number): Outcome {
    return this.#room.tick(BigInt(now));
  }

  view(player: PlayerId): RoomView | null {
    return this.#room.view(player);
  }

  chat(): ChatLine[] {
    return this.#room.chat();
  }

  recap(): Recap | null {
    return this.#room.recap();
  }

  recording(): Recording | null {
    return this.#room.recording();
  }

  discard(): void {
    this.#room.free();
  }
}

export function recordGame(game: SavedGame): Recording {
  return record(game);
}

export function disguise(recording: Recording): Recording {
  return rawDisguise(recording, randomSeed());
}

function randomSeed(): bigint {
  return crypto.getRandomValues(new BigUint64Array(1))[0]!;
}
