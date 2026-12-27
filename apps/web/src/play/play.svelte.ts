import type { Hint, Square } from '../engine';
import { sound } from '../sound/sound.svelte';
import { CELLS, CENTER, DIGITS, columnOf, distance, rowOf } from './cells';
import { cellsBehind, digitBehind, placementIn } from './hints';
import { Sparks } from './sparks.svelte';

export type Phase = 'playing' | 'hidden' | 'review' | 'solved' | 'over';

export interface Wave {
  id: number;
  origin: number;
  cells: number[];
  grand: boolean;
}

export abstract class Play {
  readonly sparks = new Sparks();
  #waveCount = 0;

  round = $state(0);
  selected = $state(CENTER);
  noting = $state(false);
  mistakes = $state(0);
  refusals = $state(0);
  waves = $state.raw<Wave[]>([]);

  abstract readonly board: Square[];
  abstract readonly phase: Phase;

  readonly wrong: number[] = $derived(this.findWrong());
  readonly hint: Hint | null = $derived(this.findHint());
  readonly ghosts: ReadonlyMap<number, number> = $derived(this.findGhosts());
  readonly digit: number | null = $derived(this.findDigit());
  readonly lit: ReadonlySet<number> | null = $derived(this.findLit());
  readonly remaining = $derived(CELLS.filter((cell) => !this.isSettled(cell)).length);
  readonly progress = $derived.by(() => {
    const open = this.board.filter(({ kind }) => kind !== 'given').length;
    return open === 0 ? 1 : 1 - this.remaining / open;
  });
  readonly placed = $derived.by(() => {
    const counts = new Map(DIGITS.map((digit) => [digit, 0]));
    for (const cell of CELLS) {
      const digit = this.digitAt(cell);
      if (digit !== null && this.isSettled(cell)) counts.set(digit, counts.get(digit)! + 1);
    }
    return counts;
  });
  readonly hasBlanks = $derived.by(() =>
    this.board.some(({ kind, value }) => kind === 'notes' && value.length === 0),
  );
  readonly isDark: boolean = $derived(this.findDarkness());
  readonly completed = $derived(new Set(DIGITS.filter((digit) => this.placed.get(digit) === 9)));

  readonly shownComplete = $derived(this.isDark ? new Set<number>() : this.completed);

  abstract enter(digit: number, asNote?: boolean): void;

  inkOf(_cell: number): string | null {
    return null;
  }

  washOf(_cell: number): string | null {
    return null;
  }

  isCovered(_cell: number): boolean {
    return false;
  }

  writtenAt(_cell: number): number | null {
    return null;
  }

  captionOf(_cell: number): string | null {
    return null;
  }

  digitAt(cell: number): number | null {
    const square = this.board[cell]!;
    return square.kind === 'notes' ? null : square.value;
  }

  isSettled(cell: number): boolean {
    return this.board[cell]!.kind !== 'notes' && !this.wrong.includes(cell);
  }

  select(cell: number): void {
    this.selected = cell;
  }

  move(rows: number, columns: number): void {
    const clamp = (value: number) => Math.min(8, Math.max(0, value));
    const row = clamp(rowOf(this.selected) + rows);
    const column = clamp(columnOf(this.selected) + columns);
    this.select(row * 9 + column);
  }

  toggleNoting(): void {
    this.noting = !this.noting;
  }

  endWave(id: number): void {
    this.waves = this.waves.filter((wave) => wave.id !== id);
  }

  protected refuse(): void {
    this.refusals += 1;
    sound.play('refuse');
  }

  protected findDarkness(): boolean {
    return false;
  }

  protected findWrong(): number[] {
    return [];
  }

  protected findHint(): Hint | null {
    return null;
  }

  protected findGhosts(): ReadonlyMap<number, number> {
    const suggestion = this.hint && placementIn(this.hint);
    return new Map(suggestion ? [[suggestion.cell, suggestion.digit]] : []);
  }

  protected findLit(): ReadonlySet<number> | null {
    return this.hint?.type === 'deduce' ? cellsBehind(this.hint.step, this) : null;
  }

  protected findDigit(): number | null {
    if (this.hint && this.hint.type !== 'fixMistakes') return digitBehind(this.hint);
    return this.digitAt(this.selected) ?? this.ghosts.get(this.selected) ?? null;
  }

  protected deal(): void {
    this.noting = false;
    this.waves = [];
    this.sparks.clear();
    this.round += 1;
    this.selected = CELLS.filter((cell) => this.digitAt(cell) === null).reduce(
      (closest, cell) => (distance(cell, CENTER) < distance(closest, CENTER) ? cell : closest),
      0,
    );
  }

  protected light(origin: number, cells: Iterable<number>, grand = false): void {
    const lit = [...new Set(cells)];
    if (lit.length === 0) return;
    this.#waveCount += 1;
    this.waves = [...this.waves, { id: this.#waveCount, origin, cells: lit, grand }];
  }
}
