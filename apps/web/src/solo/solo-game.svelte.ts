import { account } from '../account/account.svelte';
import {
  Session,
  type Action,
  type Candidate,
  type GameEvent,
  type GameView,
  type Hint,
  type Level,
  type Rejection,
  type Review,
  type Square,
  type Status,
} from '../engine';
import { CELLS, cellsOf } from '../play/cells';
import { Play, type Phase } from '../play/play.svelte';
import { bestScores } from './best-scores.svelte';
import { saveGame } from './storage';

const HINT_SAFE = new Set<Action['type']>(['requestHint', 'pause', 'resume']);
const PHASES: Record<Status, Phase> = {
  playing: 'playing',
  paused: 'hidden',
  won: 'solved',
  lost: 'over',
};

export class SoloGame extends Play {
  #session: Session;
  #view = $state.raw() as GameView;
  #pendingHint = $state.raw<Hint | null>(null);
  #elapsed = $state(0);

  hinting = $state(false);

  readonly board: Square[] = $derived(this.#view.board);
  readonly phase: Phase = $derived(PHASES[this.#view.status]);
  readonly seconds = $derived(Math.floor(this.#elapsed / 1000));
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

  constructor(session: Session) {
    super();
    this.#session = session;
    this.#enter();
  }

  get view(): GameView {
    return this.#view;
  }

  start(level: Level): void {
    this.#session = Session.start(level);
    this.#enter();
  }

  review(): Review {
    return this.#session.review();
  }

  retry(): void {
    this.#session = Session.replay(this.#session.save());
    this.#enter();
  }

  tick(): void {
    this.#elapsed = this.#session.elapsed();
  }

  enter(digit: number, asNote = this.noting): void {
    const isRepeated = this.digitAt(this.selected) === digit;
    this.digit = digit;

    if (this.isSettled(this.selected)) return;
    if (asNote) {
      this.#apply({ type: 'toggleNotes', cells: [this.selected], digit });
    } else if (isRepeated) {
      this.erase();
    } else if (!this.completed.has(digit)) {
      this.#apply({ type: 'place', cell: this.selected, digit });
    }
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

  togglePause(): void {
    this.#apply({ type: this.view.status === 'paused' ? 'resume' : 'pause' });
  }

  protected override findWrong(): number[] {
    return this.#view.wrong;
  }

  protected override findHint(): Hint | null {
    return this.hinting ? this.#pendingHint : null;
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
    saveGame(this.#session.save());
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
            multiplier: event.multiplier,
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
          this.#record(true, event.elapsed);
          break;
        case 'lost':
          this.#record(false, event.elapsed);
          break;
      }
    }

    this.light(origin, lit, this.phase === 'solved');
  }

  #record(won: boolean, elapsed: number): void {
    const { level, score } = this.#view;
    if (won) bestScores.raise(level, score.total);
    account.record({ level, won, seconds: Math.floor(elapsed / 1000), points: score.total });
  }

  #show(hint: Hint): void {
    this.#pendingHint = hint;
    this.hinting = true;
    if (hint.type === 'fixMistakes') this.select(hint.cells[0]!);
    if (hint.type === 'reveal') this.#aim(hint.candidate);
    if (hint.type === 'deduce') {
      const { conclusion, evidence } = hint.step;
      if (conclusion.type === 'place') this.#aim(conclusion.candidates);
      else this.digit = onlyDigit(evidence.candidates);
    }
  }

  #aim({ cell, digit }: Candidate): void {
    this.selected = cell;
    this.digit = digit;
  }
}

function onlyDigit(candidates: Candidate[]): number | null {
  const [first, ...others] = new Set(candidates.map(({ digit }) => digit));
  return others.length === 0 ? (first ?? null) : null;
}
