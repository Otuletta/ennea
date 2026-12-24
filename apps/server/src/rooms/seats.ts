import type { PlayerId } from '@sudoku/model';

export const GRACE = 5_000;

export interface Seat {
  player: PlayerId;
  token: string;
  connection: string | null;
  leftAt: number | null;
}

export interface SavedSeats {
  next: PlayerId;
  taken: Seat[];
}

export class Seats {
  #next: PlayerId;
  #taken: Seat[];

  constructor({ next, taken }: SavedSeats = { next: 1, taken: [] }) {
    this.#next = next;
    this.#taken = taken;
  }

  get taken(): readonly Readonly<Seat>[] {
    return this.#taken;
  }

  of(player: PlayerId): Readonly<Seat> | undefined {
    return this.#taken.find((seat) => seat.player === player);
  }

  find(token: string, previous: string | null): PlayerId {
    const own = this.#taken.find((seat) => seat.token === token);
    const left = this.#taken.find((seat) => seat.token === previous && seat.connection === null);
    return (own ?? left)?.player ?? this.#next;
  }

  take(player: PlayerId, token: string, connection: string): void {
    this.release(player);
    this.#taken.push({ player, token, connection, leftAt: null });
    this.#next = Math.max(this.#next, player + 1);
  }

  vacate(player: PlayerId, connection: string, now: number): boolean {
    const isTaken = this.of(player)?.connection === connection;
    if (isTaken) this.#change(player, { connection: null, leftAt: now });
    return isTaken;
  }

  settle(player: PlayerId): void {
    this.#change(player, { leftAt: null });
  }

  release(player: PlayerId): void {
    this.#taken = this.#taken.filter((seat) => seat.player !== player);
  }

  save(): SavedSeats {
    return { next: this.#next, taken: this.#taken };
  }

  #change(player: PlayerId, change: Partial<Seat>): void {
    this.#taken = this.#taken.map((seat) =>
      seat.player === player ? { ...seat, ...change } : seat,
    );
  }
}
