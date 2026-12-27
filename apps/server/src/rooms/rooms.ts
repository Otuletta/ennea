import { CODE_LENGTH, CloseCode, type RoomGlance, type RoomRequest } from '@sudoku/model';

import type { Results } from '../accounts/results';
import type { Recordings } from '../challenges/recordings';
import { randomCode } from '../codes';
import { InvalidRequest, NotFound } from '../requests';
import type { Ledger, Opening } from '../storage/ledger';
import type { Connection } from './connection';
import { LiveRoom } from './live-room';
import { Replica } from './replica';
import type { Social } from './social';

const TRY_AGAIN_LATER = 1013;
const BEFORE_ANY = -1;

export class Rooms {
  readonly #ledger: Ledger;
  readonly #results: Results;
  readonly #recordings: Recordings;
  readonly #social: Social;
  readonly #live = new Map<string, Promise<LiveRoom | null>>();

  constructor(ledger: Ledger, results: Results, recordings: Recordings, social: Social) {
    this.#ledger = ledger;
    this.#results = results;
    this.#recordings = recordings;
    this.#social = social;
  }

  async open(request: RoomRequest): Promise<string> {
    const { snapshot, openings } = blankRoom(request);
    const { access, settings } = request;
    const pool = access === 'world' ? `${settings.mode}/${settings.level}` : null;
    const draw = (): Opening => ({ code: randomCode(CODE_LENGTH), pool, openings, snapshot });

    await this.#ledger.sweep();
    if (pool) return this.#ledger.match(pool, draw);
    for (;;) {
      const opening = draw();
      if (await this.#ledger.open(opening)) return opening.code;
    }
  }

  async glance(code: string): Promise<RoomGlance> {
    const history = await this.#ledger.historyAfter(code, BEFORE_ANY);
    if (!history?.snapshot) throw new NotFound('Nobody knows this room');
    const replica = new Replica(history.snapshot);
    try {
      for (const entry of history.entries) replica.apply(entry);
      const glance = replica.glance();
      if (!glance) throw new NotFound('There is nobody to see in this room');
      return glance;
    } finally {
      replica.discard();
    }
  }

  async serve(
    code: string,
    connection: Connection,
    identify: () => Promise<string | null>,
  ): Promise<void> {
    try {
      connection.member = await identify();
      const room = await this.#admit(code, connection);
      if (!room) return connection.close(CloseCode.roomNotFound);
      await connection.closed;
      await room.detach(connection);
    } catch (error) {
      console.error(error);
      connection.close(TRY_AGAIN_LATER);
    }
  }

  async #admit(code: string, connection: Connection): Promise<LiveRoom | null> {
    for (;;) {
      const room = await this.#find(code);
      if (!room || room.attach(connection)) return room;
    }
  }

  #find(code: string): Promise<LiveRoom | null> {
    const known = this.#live.get(code);
    if (known) return known;

    const forget = () => {
      if (this.#live.get(code) === opening) this.#live.delete(code);
    };
    const opening: Promise<LiveRoom | null> = LiveRoom.open(code, {
      ledger: this.#ledger,
      results: this.#results,
      recordings: this.#recordings,
      social: this.#social,
      onClose: forget,
    });
    this.#live.set(code, opening);
    opening.then((room) => room ?? forget(), forget);
    return opening;
  }
}

function blankRoom(request: RoomRequest): ReturnType<typeof Replica.blank> {
  try {
    const { settings, access } = request;
    return Replica.blank(settings, access);
  } catch (cause) {
    throw new InvalidRequest('The room cannot be opened', { cause });
  }
}
