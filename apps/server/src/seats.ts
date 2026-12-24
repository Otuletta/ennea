import type { PlayerId } from '@sudoku/model';

export interface SavedSeats {
  next: PlayerId;
  taken: Record<string, PlayerId>;
}

export class Seats {
  #next: PlayerId;
  readonly #taken: Map<string, PlayerId>;

  constructor(saved: SavedSeats = { next: 1, taken: {} }) {
    this.#next = saved.next;
    this.#taken = new Map(Object.entries(saved.taken));
  }

  claim(token: string, previous: string | null, isFree: (player: PlayerId) => boolean): PlayerId {
    const own = this.#taken.get(token);
    if (own !== undefined) return own;

    const left = previous === null ? undefined : this.#taken.get(previous);
    if (left !== undefined && isFree(left)) {
      this.#taken.delete(previous!);
      this.#taken.set(token, left);
      return left;
    }

    const player = this.#next;
    this.#next += 1;
    this.#taken.set(token, player);
    return player;
  }

  release(player: PlayerId): void {
    for (const [token, owner] of this.#taken) {
      if (owner === player) this.#taken.delete(token);
    }
  }

  save(): SavedSeats {
    return { next: this.#next, taken: Object.fromEntries(this.#taken) };
  }
}
