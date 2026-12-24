import {
  Session,
  type Action,
  type Candidate,
  type GameEvent,
  type GameView,
  type Hint,
  type Level,
  type Rejection,
} from '../engine';
import { CELLS, CENTER, DIGITS, cellsOf, columnOf, distance, rowOf } from './cells';
import { loadGame, saveGame } from './storage';

export interface Wave {
  id: number;
  origin: number;
  cells: number[];
  grand: boolean;
}

const FIRST_LEVEL: Level = 'medium';
const HINT_SAFE = new Set<Action['type']>(['requestHint', 'pause', 'resume']);

export class Game {
  #session: Session;
  #view = $state.raw() as GameView;
  #pendingHint = $state.raw<Hint | null>(null);
  #elapsed = $state(0);
  #waveCount = 0;

  round = $state(0);
  selected = $state(CENTER);
  digit = $state<number | null>(null);
  noting = $state(false);
  hinting = $state(false);
  mistakes = $state(0);
  refusals = $state(0);
  waves = $state.raw<Wave[]>([]);

  readonly seconds = $derived(Math.floor(this.#elapsed / 1000));
  readonly remaining = $derived(CELLS.filter((cell) => !this.isSettled(cell)).length);
  readonly isOver = $derived(this.view.status === 'won' || this.view.status === 'lost');
  readonly hasProgress = $derived(this.view.canUndo && !this.isOver);
  readonly hint = $derived(this.hinting ? this.#pendingHint : null);
  readonly hintsLeft = $derived(
    this.view.rules.hintLimit === null ? null : this.view.rules.hintLimit - this.view.hints,
  );
  readonly canHint = $derived(this.#pendingHint !== null || this.hintsLeft !== 0);
  readonly canErase = $derived.by(() => {
    const square = this.view.board[this.selected]!;
    return square.kind === 'notes' ? square.value.length > 0 : !this.isSettled(this.selected);
  });
  readonly completed = $derived(
    new Set(
      DIGITS.filter(
        (digit) =>
          CELLS.filter((cell) => this.isSettled(cell) && this.digitAt(cell) === digit).length === 9,
      ),
    ),
  );

  constructor() {
    this.#session = resumeOrStart();
    this.#enter();
  }

  get view(): GameView {
    return this.#view;
  }

  digitAt(cell: number): number | null {
    const square = this.view.board[cell]!;
    return square.kind === 'notes' ? null : square.value;
  }

  isSettled(cell: number): boolean {
    return this.view.board[cell]!.kind !== 'notes' && !this.view.wrong.includes(cell);
  }

  start(level: Level): void {
    this.#session = Session.start(level);
    this.#enter();
  }

  retry(): void {
    this.#session = Session.replay(this.#session.save());
    this.#enter();
  }

  tick(): void {
    this.#elapsed = this.#session.elapsed();
  }

  select(cell: number): void {
    this.selected = cell;
    this.digit = this.digitAt(cell) ?? this.digit;
  }

  move(rows: number, columns: number): void {
    const clamp = (value: number) => Math.min(8, Math.max(0, value));
    const row = clamp(rowOf(this.selected) + rows);
    const column = clamp(columnOf(this.selected) + columns);
    this.select(row * 9 + column);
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

  toggleNoting(): void {
    this.noting = !this.noting;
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

  endWave(id: number): void {
    this.waves = this.waves.filter((wave) => wave.id !== id);
  }

  #enter(): void {
    this.#pendingHint = null;
    this.hinting = false;
    this.noting = false;
    this.digit = null;
    this.waves = [];
    this.round += 1;
    this.#sync();
    this.selected = CELLS.filter((cell) => this.digitAt(cell) === null).reduce(
      (closest, cell) => (distance(cell, CENTER) < distance(closest, CENTER) ? cell : closest),
      0,
    );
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
    const lit = new Set<number>();
    let origin = this.selected;

    for (const event of events) {
      switch (event.type) {
        case 'placed':
          origin = event.cell;
          this.select(event.cell);
          break;
        case 'mistakeMade':
          this.mistakes += 1;
          break;
        case 'houseCompleted':
          cellsOf(event.house).forEach((cell) => lit.add(cell));
          break;
        case 'digitCompleted':
          CELLS.filter((cell) => this.digitAt(cell) === event.digit).forEach((cell) =>
            lit.add(cell),
          );
          break;
        case 'hintGiven':
          this.#show(event.hint);
          break;
        case 'won':
          CELLS.forEach((cell) => lit.add(cell));
          break;
      }
    }

    if (lit.size > 0) {
      const grand = this.view.status === 'won';
      this.#waveCount += 1;
      this.waves = [...this.waves, { id: this.#waveCount, origin, cells: [...lit], grand }];
    }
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

function resumeOrStart(): Session {
  const saved = loadGame();
  if (saved) {
    try {
      return Session.restore(saved);
    } catch {
      return Session.start(FIRST_LEVEL);
    }
  }
  return Session.start(FIRST_LEVEL);
}
