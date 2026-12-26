import { account } from '../account/account.svelte';
import { shareRecording } from '../challenge/api';
import {
  Session,
  type Action,
  type GameEvent,
  type GameView,
  type Hint,
  type Level,
  type Rejection,
  type Review,
  type SavedGame,
  type Square,
  type Status,
} from '../engine';
import { CELLS, cellsOf } from '../play/cells';
import { placementIn } from '../play/hints';
import { Play, type Phase } from '../play/play.svelte';
import { bestScores } from './best-scores.svelte';
import { chosenLimit } from './preferences.svelte';
import type { Shelf } from './shelf';

const HINT_SAFE = new Set<Action['type']>(['requestHint', 'pause', 'resume']);
const PHASES: Record<Status, Phase> = {
  playing: 'playing',
  paused: 'hidden',
  won: 'solved',
  lost: 'over',
};

export class SoloGame extends Play {
  readonly #shelf: Shelf;
  #session: Session;
  #view = $state.raw() as GameView;
  #pendingHint = $state.raw<Hint | null>(null);

  elapsed = $state(0);
  hinting = $state(false);

  readonly board: Square[] = $derived(this.#view.board);
  readonly phase: Phase = $derived(PHASES[this.#view.status]);
  readonly seconds = $derived(Math.floor(this.elapsed / 1000));
  readonly isOver = $derived(this.phase === 'solved' || this.phase === 'over');
  readonly hasProgress = $derived(this.#view.canUndo && !this.isOver);
  readonly best = $derived(bestScores.of(this.#view.level));
  readonly isRecord = $derived(
    this.phase === 'solved' && this.#view.score.total >= (this.best ?? 0),
  );
  readonly hintsLeft = $derived(
    this.#view.rules.hintLimit === null ? null : this.#view.rules.hintLimit - this.#view.hints,
  );
  readonly canHint = $derived(this.#pendingHint !== null || this.hintsLeft !== 0);
  readonly canErase = $derived.by(() => {
    const square = this.board[this.selected]!;
    return square.kind === 'notes' ? square.value.length > 0 : !this.isSettled(this.selected);
  });

  constructor(session: Session, shelf: Shelf) {
    super();
    this.#shelf = shelf;
    this.#session = session;
    this.#enter();
  }

  get view(): GameView {
    return this.#view;
  }

  start(level: Level): void {
    this.#session = Session.start(level, chosenLimit.current);
    this.#enter();
  }

  review(): Review {
    return this.#session.review();
  }

  save(): SavedGame {
    return this.#session.save();
  }

  retry(): void {
    this.#session = Session.replay(this.#session.save());
    this.#enter();
  }

  tick(): void {
    this.elapsed = this.#session.elapsed();
  }

  enter(digit: number, asNote = this.noting): void {
    const isRepeated = this.digitAt(this.selected) === digit;
    if (this.isSettled(this.selected)) return;
    if (asNote) {
      this.#apply({ type: 'toggleNotes', cells: [this.selected], digit });
    } else if (isRepeated) {
      this.erase();
    } else if (!this.completed.has(digit)) {
      this.#apply({ type: 'place', cell: this.selected, digit });
    }
  }

  fillNotes(): void {
    this.#apply({ type: 'fillNotes' });
  }

  erase(): void {
    this.#apply({ type: 'erase', cells: [this.selected] });
  }

  undo(): void {
    this.#apply({ type: 'undo' });
  }

  redo(): void {
    this.#apply({ type: 'redo' });
  }

  requestHint(): void {
    this.#apply({ type: 'requestHint' });
  }

  followHint(): void {
    this.#apply({ type: 'followHint' });
  }

  dismissHint(): void {
    this.hinting = false;
  }

  pause(): void {
    if (this.view.status === 'playing') this.#apply({ type: 'pause' });
  }

  resume(): void {
    if (this.view.status === 'paused') this.#apply({ type: 'resume' });
  }

  togglePause(): void {
    if (this.view.status === 'paused') this.resume();
    else this.pause();
  }

  protected override findWrong(): number[] {
    return this.#view.wrong;
  }

  protected override findHint(): Hint | null {
    return this.hinting ? this.#pendingHint : null;
  }

  protected finish(won: boolean, elapsed: number): void {
    const { level, score } = this.#view;
    if (won) bestScores.raise(level, score.total);
    account.record({ level, won, seconds: Math.floor(elapsed / 1000), points: score.total });
    if (won && account.profile) shareRecording(this.save()).catch(() => undefined);
  }

  #enter(): void {
    this.#pendingHint = null;
    this.hinting = false;
    this.#sync();
    this.deal();
  }

  #apply(action: Action): void {
    const outcome = this.#session.apply(action);
    if (outcome.type === 'rejected') {
      this.#refuse(outcome.rejection);
      return;
    }
    if (!HINT_SAFE.has(action.type)) {
      this.#pendingHint = null;
      this.hinting = false;
    }
    this.#sync();
    this.#react(outcome.events);
  }

  #refuse({ reason }: Rejection): void {
    if (reason === 'nothingToChange' || reason === 'cellLocked') this.refusals += 1;
  }

  #sync(): void {
    this.#view = this.#session.view();
    this.tick();
    this.#shelf.save(this.#session.save());
  }

  #react(events: GameEvent[]): void {
    const lit: number[] = [];
    let origin = this.selected;

    for (const event of events) {
      switch (event.type) {
        case 'placed':
          origin = event.cell;
          this.select(event.cell);
          break;
        case 'scored':
          this.sparks.add({
            kind: 'award',
            cell: event.cell,
            tint: 'var(--ink)',
            award: event.award,
          });
          break;
        case 'mistakeMade':
          this.mistakes += 1;
          break;
        case 'houseCompleted':
          lit.push(...cellsOf(event.house));
          break;
        case 'digitCompleted':
          lit.push(...CELLS.filter((cell) => this.digitAt(cell) === event.digit));
          break;
        case 'hintGiven':
          this.#show(event.hint);
          break;
        case 'won':
          lit.push(...CELLS);
          this.finish(true, event.elapsed);
          break;
        case 'lost':
          this.finish(false, event.elapsed);
          break;
      }
    }

    this.light(origin, lit, this.phase === 'solved');
  }

  #show(hint: Hint): void {
    this.#pendingHint = hint;
    this.hinting = true;
    if (hint.type === 'fixMistakes') this.select(hint.cells[0]!);
    const placement = placementIn(hint);
    if (placement) this.selected = placement.cell;
  }
}
