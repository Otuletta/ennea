import type { PlayerId } from '@sudoku/model';

export const GRACE = 5_000;

export interface Seat {
  player: PlayerId;
  token: string;
  connection: string | null;
  leftAt: number | null;
}

export interface Arrival {
  token: string;
  connection: string;
  member: string | null;
}

interface Outcast {
  player: PlayerId;
  token: string;
  member: string | null;
}

export interface SavedSeats {
  next: PlayerId;
  taken: Seat[];
  members: Record<PlayerId, string>;
  outcasts?: Outcast[];
}

export class Seats {
  #next: PlayerId;
  #taken: Seat[];
  #members: Record<PlayerId, string>;
  #outcasts: Outcast[];

  constructor(saved: SavedSeats = { next: 1, taken: [], members: {} }) {
    this.#next = saved.next;
    this.#taken = saved.taken;
    this.#members = saved.members;
    this.#outcasts = saved.outcasts ?? [];
  }

  get taken(): readonly Readonly<Seat>[] {
    return this.#taken;
  }

  memberAs(player: PlayerId): string | undefined {
    return this.#members[player];
  }

  of(player: PlayerId): Readonly<Seat> | undefined {
    return this.#taken.find((seat) => seat.player === player);
  }

  find(token: string, previous: string | null): PlayerId {
    const own = this.#taken.find((seat) => seat.token === token);
    const left = this.#taken.find((seat) => seat.token === previous && seat.connection === null);
    return (own ?? left)?.player ?? this.#next;
  }

  take(player: PlayerId, { token, connection, member }: Arrival): void {
    this.release(player);
    this.#taken.push({ player, token, connection, leftAt: null });
    this.#next = Math.max(this.#next, player + 1);
    const { [player]: _, ...others } = this.#members;
    this.#members = member === null ? others : { ...others, [player]: member };
  }

  vacate(player: PlayerId, connection: string, now: number): boolean {
    const isTaken = this.of(player)?.connection === connection;
    if (isTaken) this.#change(player, { connection: null, leftAt: now });
    return isTaken;
  }

  settle(player: PlayerId): void {
    this.#change(player, { leftAt: null });
  }

  banish(player: PlayerId): void {
    const seat = this.of(player);
    if (!seat) return;
    const outcast = { player, token: seat.token, member: this.memberAs(player) ?? null };
    this.#outcasts = [...this.#outcasts, outcast];
    this.release(player);
  }

  isBanished(player: PlayerId): boolean {
    return this.#outcasts.some((outcast) => outcast.player === player);
  }

  isOutcast(tokens: (string | null)[], member: string | null): boolean {
    return this.#outcasts.some(
      (outcast) => tokens.includes(outcast.token) || (member !== null && member === outcast.member),
    );
  }

  release(player: PlayerId): void {
    this.#taken = this.#taken.filter((seat) => seat.player !== player);
  }

  save(): SavedSeats {
    return {
      next: this.#next,
      taken: this.#taken,
      members: this.#members,
      outcasts: this.#outcasts,
    };
  }

  #change(player: PlayerId, change: Partial<Seat>): void {
    this.#taken = this.#taken.map((seat) =>
      seat.player === player ? { ...seat, ...change } : seat,
    );
  }
}
