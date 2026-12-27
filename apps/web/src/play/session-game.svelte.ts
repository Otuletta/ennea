import type {
  Action,
  GameEvent,
  GameView,
  Hint,
  Rejection,
  Session,
  Square,
  Status,
} from '../engine';
import { soundOut } from '../sound/moves';
import { CELLS, cellsOf } from './cells';
import { placementIn } from './hints';
import { Play, type Phase } from './play.svelte';

const HINT_SAFE = new Set<Action['type']>(['requestHint', 'pause', 'resume']);
const PHASES: Record<Status, Phase> = {
  playing: 'playing',
  paused: 'hidden',
  won: 'solved',
  lost: 'over',
};

export abstract class SessionGame extends Play {
  protected session!: Session;
  #view = $state.raw() as GameView;
  #pendingHint = $state.raw<Hint | null>(null);

  hinting = $state(false);

  readonly board: Square[] = $derived(this.#view.board);
  readonly phase: Phase = $derived(this.findPhase());
  readonly isOver = $derived(this.phase === 'solved' || this.phase === 'over');
  readonly hintsLeft = $derived(
    this.#view.rules.hintLimit === null ? null : this.#view.rules.hintLimit - this.#view.hints,
  );
  readonly canHint = $derived(this.#pendingHint !== null || this.hintsLeft !== 0);
  readonly canErase = $derived.by(() => {
    const square = this.board[this.selected]!;
    return square.kind === 'notes' ? square.value.length > 0 : !this.isSettled(this.selected);
  });

  get view(): GameView {
    return this.#view;
  }

  enter(digit: number, asNote = this.noting): void {
    const isRepeated = this.digitAt(this.selected) === digit;
    if (this.isSettled(this.selected)) return;
    if (asNote) {
      this.apply({ type: 'toggleNotes', cells: [this.selected], digit });
    } else if (isRepeated) {
      this.erase();
    } else if (!this.completed.has(digit)) {
      this.apply({ type: 'place', cell: this.selected, digit });
    }
  }

  fillNotes(): void {
    this.apply({ type: 'fillNotes' });
  }

  erase(): void {
    this.apply({ type: 'erase', cells: [this.selected] });
  }

  undo(): void {
    this.apply({ type: 'undo' });
  }

  redo(): void {
    this.apply({ type: 'redo' });
  }

  requestHint(): void {
    this.apply({ type: 'requestHint' });
  }

  followHint(): void {
    this.apply({ type: 'followHint' });
  }

  dismissHint(): void {
    this.hinting = false;
  }

  protected findPhase(): Phase {
    return PHASES[this.#view.status];
  }

  protected override findWrong(): number[] {
    return this.#view.wrong;
  }

  protected override findHint(): Hint | null {
    return this.hinting ? this.#pendingHint : null;
  }

  protected take(session: Session): void {
    this.session = session;
    this.#pendingHint = null;
    this.hinting = false;
    this.sync();
    this.deal();
  }

  protected sync(): void {
    this.#view = this.session.view();
  }

  protected apply(action: Action): void {
    const outcome = this.session.apply(action);
    if (outcome.type === 'rejected') {
      this.#turnDown(outcome.rejection);
      return;
    }
    if (!HINT_SAFE.has(action.type)) {
      this.#pendingHint = null;
      this.hinting = false;
    }
    this.sync();
    this.#light(outcome.events);
    soundOut(outcome.events);
    for (const event of outcome.events) this.react(event);
  }

  protected react(event: GameEvent): void {
    switch (event.type) {
      case 'placed':
        this.select(event.cell);
        break;
      case 'mistakeMade':
        this.mistakes += 1;
        break;
      case 'hintGiven':
        this.#show(event.hint);
        break;
    }
  }

  #turnDown({ reason }: Rejection): void {
    if (reason === 'nothingToChange' || reason === 'cellLocked') this.refuse();
  }

  #light(events: GameEvent[]): void {
    const origin = events.find(({ type }) => type === 'placed');
    const lit = events.flatMap((event) => {
      if (event.type === 'houseCompleted') return cellsOf(event.house);
      if (event.type === 'won') return CELLS;
      if (event.type !== 'digitCompleted') return [];
      return CELLS.filter((cell) => this.digitAt(cell) === event.digit);
    });
    this.light(
      origin?.type === 'placed' ? origin.cell : this.selected,
      lit,
      this.phase === 'solved',
    );
  }

  #show(hint: Hint): void {
    this.#pendingHint = hint;
    this.hinting = true;
    if (hint.type === 'fixMistakes') this.select(hint.cells[0]!);
    const placement = placementIn(hint);
    if (placement) this.selected = placement.cell;
  }
}
