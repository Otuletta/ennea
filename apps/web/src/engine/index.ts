import type { Action, GameView, Level, Outcome, Review, SavedGame, Technique } from '@sudoku/model';

import init, { Game } from './wasm/sudoku_web.js';
import wasmUrl from './wasm/sudoku_web_bg.wasm?url';

export type * from '@sudoku/model';

export async function loadEngine(): Promise<void> {
  await init({ module_or_path: wasmUrl });
}

export class Session {
  readonly #game: Game;

  private constructor(game: Game) {
    this.#game = game;
  }

  static start(level: Level, mistakeLimit: number | null): Session {
    const seed = crypto.getRandomValues(new BigUint64Array(1))[0]!;
    return new Session(Game.start(level, seed, mistakeLimit, now()));
  }

  static daily(day: number): Session {
    return new Session(Game.daily(day, now()));
  }

  static lesson(technique: Technique, seed: number): Session {
    return new Session(Game.lesson(technique, seed, now()));
  }

  static restore(saved: SavedGame): Session {
    return new Session(Game.restore(saved));
  }

  static replay({ puzzle, rules }: Pick<SavedGame, 'puzzle' | 'rules'>): Session {
    const session = Session.restore({ puzzle, rules, startedAt: Date.now(), journal: [] });
    session.apply({ type: 'resume' });
    return session;
  }

  apply(action: Action): Outcome {
    return this.#game.apply(action, now());
  }

  view(): GameView {
    return this.#game.view();
  }

  review(): Review {
    return this.#game.review();
  }

  elapsed(): number {
    return Number(this.#game.elapsed(now()));
  }

  save(): SavedGame {
    return this.#game.save();
  }
}

function now(): bigint {
  return BigInt(Date.now());
}
