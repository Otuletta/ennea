import { account } from '../account/account.svelte';
import { shareRecording } from '../challenge/api';
import { Session, type GameEvent, type Level, type Review, type SavedGame } from '../engine';
import { SessionGame } from '../play/session-game.svelte';
import { OWN_COLOR } from '../room/teams';
import { bestScores } from './best-scores.svelte';
import { chosenLimit, startsWithNotes } from './preferences.svelte';
import type { Shelf } from './shelf';

export class SoloGame extends SessionGame {
  readonly #shelf: Shelf;

  elapsed = $state(0);

  readonly seconds = $derived(Math.floor(this.elapsed / 1000));
  readonly hasProgress = $derived(this.view.canUndo && !this.isOver);
  readonly best = $derived(bestScores.of(this.view.level));
  readonly isRecord = $derived(
    this.phase === 'solved' && this.view.score.total >= (this.best ?? 0),
  );

  constructor(session: Session, shelf: Shelf) {
    super();
    this.#shelf = shelf;
    this.take(session);
  }

  start(level: Level): void {
    this.take(Session.start(level, chosenLimit.current));
    this.prepare();
  }

  prepare(): void {
    if (startsWithNotes.current) this.fillNotes();
  }

  review(): Review {
    return this.session.review();
  }

  save(): SavedGame {
    return this.session.save();
  }

  retry(): void {
    this.take(Session.replay(this.save()));
    this.prepare();
  }

  tick(): void {
    this.elapsed = this.session.elapsed();
  }

  pause(): void {
    if (this.view.status === 'playing') this.apply({ type: 'pause' });
  }

  resume(): void {
    if (this.view.status === 'paused') this.apply({ type: 'resume' });
  }

  togglePause(): void {
    if (this.view.status === 'paused') this.resume();
    else this.pause();
  }

  protected finish(won: boolean, elapsed: number): void {
    const { level, score } = this.view;
    if (won) bestScores.raise(level, score.total);
    account.record({ level, won, seconds: Math.floor(elapsed / 1000), points: score.total });
    if (won && account.profile) shareRecording(this.save()).catch(() => undefined);
  }

  protected override sync(): void {
    super.sync();
    this.tick();
    this.#shelf.save(this.save());
  }

  protected override react(event: GameEvent): void {
    super.react(event);
    switch (event.type) {
      case 'scored':
        this.sparks.add({
          kind: 'award',
          cell: event.cell,
          color: OWN_COLOR,
          award: event.award,
        });
        break;
      case 'won':
      case 'lost':
        this.finish(event.type === 'won', event.elapsed);
        break;
    }
  }
}
