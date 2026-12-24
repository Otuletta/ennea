import type { Command, PlayerId, Recap, RoomEvent, RoomRejection, RoomView } from '@sudoku/model';

import { initSync, Room as RawRoom } from './wasm/sudoku_server.js';
import module from './wasm/sudoku_server_bg.wasm';

initSync({ module });

export interface Delivery {
  to: PlayerId;
  events: RoomEvent[];
  view: RoomView | null;
}

export type Outcome =
  { type: 'accepted'; deliveries: Delivery[] } | { type: 'rejected'; rejection: RoomRejection };

export class Room {
  readonly #room: RawRoom;

  private constructor(room: RawRoom) {
    this.#room = room;
  }

  static open(settings: unknown): Room {
    const seed = crypto.getRandomValues(new BigUint64Array(1))[0]!;
    return new Room(RawRoom.open(settings, seed));
  }

  static restore(saved: string): Room {
    return new Room(RawRoom.restore(saved));
  }

  save(): string {
    return this.#room.save();
  }

  join(player: PlayerId, name: string): Outcome {
    return this.#room.join(player, name);
  }

  disconnect(player: PlayerId): Outcome {
    return this.#room.disconnect(player);
  }

  handle(player: PlayerId, command: Command): Outcome {
    return this.#room.handle(player, command, BigInt(Date.now()));
  }

  recap(): Recap {
    return this.#room.recap();
  }
}
