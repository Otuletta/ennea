import { randomUUID } from 'node:crypto';

import type { Ledger } from '../storage/ledger';
import { Replica, type Action, type Entry, type Result, type Snapshot } from './replica';

const ENTRIES_PER_SNAPSHOT = 64;
const MOST_FAILURES = 5;
const FIRST_RETRY = 50;

export interface Notice {
  from: string;
  version: number | null;
  entry: Entry;
}

export interface JournalHandlers {
  onEntry: (entry: Entry, result: Result) => void;
  onReload: () => void;
}

export class RoomGone extends Error {}
export class InvalidAction extends Error {}

export class Journal {
  readonly #code: string;
  readonly #writer: string;
  readonly #ledger: Ledger;
  readonly #handlers: JournalHandlers;
  #replica!: Replica;
  #version = -1;

  constructor(code: string, writer: string, ledger: Ledger, handlers: JournalHandlers) {
    this.#code = code;
    this.#writer = writer;
    this.#ledger = ledger;
    this.#handlers = handlers;
  }

  get replica(): Replica {
    return this.#replica;
  }

  get version(): number {
    return this.#version;
  }

  async commit(action: Action): Promise<Result> {
    const entry: Entry = { id: randomUUID(), at: 0, action };
    for (let failures = 0; ;) {
      const before = this.#replica.save();
      entry.at = Math.max(Date.now(), this.#replica.clock);
      const result = this.#draft(entry, before);
      if (result.type !== 'applied') return result;
      if (result.isFleeting) {
        this.#handlers.onEntry(entry, result);
        return result;
      }

      try {
        if (await this.#append(entry)) {
          this.#advance(entry, result);
          await this.#compact();
          return result;
        }
        this.#replica.restore(before);
      } catch (error) {
        this.#replica.restore(before);
        failures += 1;
        if (failures >= MOST_FAILURES) throw error;
        await pause(FIRST_RETRY * 2 ** failures);
      }
      const landed = (await this.#catchUpPatiently()).get(entry.id);
      if (landed) return landed;
    }
  }

  async catchUp(): Promise<ReadonlyMap<string, Result>> {
    const history = await this.#ledger.historyAfter(this.#code, this.#version);
    if (!history) throw new RoomGone();

    if (history.snapshot) {
      this.#replica = new Replica(history.snapshot);
      this.#version = history.base;
    }
    const results = new Map(history.entries.map((entry) => [entry.id, this.#follow(entry)]));
    if (history.snapshot) this.#handlers.onReload();
    return results;
  }

  async hear({ from, version, entry }: Notice): Promise<void> {
    if (from === this.#writer) return;
    if (version === null) this.#handlers.onEntry(entry, this.#replica.apply(entry));
    else if (version === this.#version + 1) this.#follow(entry);
    else if (version > this.#version) await this.catchUp();
  }

  async announce(entry: Entry): Promise<void> {
    await this.#ledger.announce(this.#code, this.#noticeOf(entry, null));
  }

  #draft(entry: Entry, before: Snapshot): Result {
    try {
      return this.#replica.apply(entry);
    } catch (cause) {
      this.#replica.restore(before);
      throw new InvalidAction('The engine cannot perform the action', { cause });
    }
  }

  #append(entry: Entry): Promise<boolean> {
    const version = this.#version + 1;
    return this.#ledger.append(this.#code, {
      version,
      entry,
      openings: this.#replica.openings,
      notice: this.#noticeOf(entry, version),
    });
  }

  #follow(entry: Entry): Result {
    const result = this.#replica.apply(entry);
    this.#advance(entry, result);
    return result;
  }

  #advance(entry: Entry, result: Result): void {
    this.#version += 1;
    this.#handlers.onEntry(entry, result);
  }

  async #catchUpPatiently(): Promise<ReadonlyMap<string, Result>> {
    for (let failures = 1; ; failures += 1) {
      try {
        return await this.catchUp();
      } catch (error) {
        if (error instanceof RoomGone || failures >= MOST_FAILURES) throw error;
        await pause(FIRST_RETRY * 2 ** failures);
      }
    }
  }

  async #compact(): Promise<void> {
    if (this.#version % ENTRIES_PER_SNAPSHOT !== 0) return;
    await this.#ledger
      .compact(this.#code, this.#version, this.#replica.save())
      .catch((error) => console.error(error));
  }

  #noticeOf(entry: Entry, version: number | null): string {
    return JSON.stringify({ from: this.#writer, version, entry } satisfies Notice);
  }
}

function pause(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}
