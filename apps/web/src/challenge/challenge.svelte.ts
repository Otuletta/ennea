import type { ChallengeView } from '@sudoku/model';

import type { SavedGame } from '../engine';
import { RequestFailed } from '../network/request';
import { lasting } from '../play/lasting.svelte';
import { identity } from '../room/identity.svelte';
import { randomUuid } from '../room/uuid';
import { Shelf } from '../solo/shelf';
import { fetchChallenge, openChallenge, sendRun } from './api';
import { RacedGame, type Rival } from './raced-game.svelte';
import { keepRun, runIn, shelfOf, startRun } from './runs';

const NOT_FOUND = 404;

export type ChallengeState = 'loading' | 'ready' | 'missing' | 'failed';

export class Challenge {
  readonly code: string;
  readonly #shelf: Shelf;

  state = $state<ChallengeState>('loading');
  view = $state.raw<ChallengeView | null>(null);
  game = $state.raw<ChallengeGame | null>(null);

  readonly own = $derived(this.view?.runs.find(({ isYours }) => isYours) ?? null);
  readonly isOver = $derived(this.own !== null || (this.game?.isOver ?? false));

  constructor(code: string) {
    this.code = code;
    this.#shelf = new Shelf(shelfOf(code));
  }

  static async open(game: SavedGame): Promise<string> {
    const run = randomUuid();
    const code = await openChallenge({ run, name: identity.name, game });
    keepRun(code, run);
    return code;
  }

  async load(): Promise<void> {
    try {
      this.view = await fetchChallenge(this.code, runIn(this.code));
      this.state = 'ready';
    } catch (error) {
      const isMissing = error instanceof RequestFailed && error.status === NOT_FOUND;
      if (!this.view) this.state = isMissing ? 'missing' : 'failed';
      return;
    }
    if (!this.game && this.#shelf.resume()) this.#sit();
    await this.tell();
  }

  play(): void {
    startRun(this.code);
    if (!this.game) this.#sit();
    this.game!.resume();
  }

  async tell(): Promise<void> {
    const run = runIn(this.code);
    if (!run || this.own || !this.game?.isOver) return;
    try {
      const { name } = identity;
      this.view = await sendRun(this.code, { run, name, game: this.game.save() });
    } catch {
      return;
    }
  }

  #sit(): void {
    const { host, race } = this.view!;
    const rival = { name: host, race };
    this.game = lasting(() => new ChallengeGame(rival, this.#shelf, () => void this.tell()));
  }
}

class ChallengeGame extends RacedGame {
  readonly #onfinish: () => void;

  constructor(rival: Rival, shelf: Shelf, onfinish: () => void) {
    super(rival, shelf);
    this.#onfinish = onfinish;
  }

  protected override finish(won: boolean, elapsed: number): void {
    super.finish(won, elapsed);
    this.#onfinish();
  }
}
