import { Session, type SavedGame } from '../engine';

type Stored = SavedGame & { edition?: number };

export class Shelf {
  readonly #key: string;
  readonly #edition: number;

  constructor(key: string, edition = 0) {
    this.#key = key;
    this.#edition = edition;
  }

  save(game: SavedGame): void {
    try {
      localStorage.setItem(this.#key, JSON.stringify({ ...game, edition: this.#edition }));
    } catch {
      return;
    }
  }

  forget(): void {
    localStorage.removeItem(this.#key);
  }

  resume(): Session | null {
    try {
      const saved: Stored | null = JSON.parse(localStorage.getItem(this.#key) ?? 'null');
      return saved && (saved.edition ?? 0) === this.#edition ? Session.restore(saved) : null;
    } catch {
      return null;
    }
  }
}
