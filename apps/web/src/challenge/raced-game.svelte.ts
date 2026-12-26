import type { Race } from '@sudoku/model';

import { Session } from '../engine';
import type { Shelf } from '../solo/shelf';
import { SoloGame } from '../solo/solo-game.svelte';

export interface Rival {
  name: string | null;
  race: Race;
}

export class RacedGame extends SoloGame {
  readonly rival: Rival;

  readonly rivalCells = $derived.by(() =>
    this.rival.race.pace.filter(({ at }) => at <= this.elapsed).map(({ cell }) => cell),
  );
  readonly solved = $derived.by(() => this.rival.race.pace.length - this.remaining);
  readonly lead = $derived(this.solved - this.rivalCells.length);
  readonly isWinner = $derived.by(
    () => this.phase === 'solved' && this.elapsed < this.rival.race.elapsed,
  );
  readonly margin = $derived.by(() => Math.abs(this.elapsed - this.rival.race.elapsed));

  constructor(rival: Rival, shelf: Shelf) {
    super(shelf.resume() ?? Session.replay(rival.race), shelf);
    this.rival = rival;
  }
}
