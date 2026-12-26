import type { Hint, Square, Stall } from '../engine';
import { CENTER } from '../play/cells';
import { digitBehind } from '../play/hints';
import { Play, type Phase } from '../play/play.svelte';
import { momentsIn, type Moment } from './moments';
import { penOf, washOf } from '../ropes/colors';
import { isStanding, type Solved, type Track } from './track';

export const SPEEDS = [1, 2, 4, 8, 16];
const LONGEST_FRAME = 100;

interface Options {
  sharesBoard?: boolean;
  isWashed?: boolean;
  turn?: Solved | null;
}

export class Replay extends Play {
  readonly #givens: Square[];
  readonly #sharesBoard: boolean;
  readonly #isWashed: boolean;
  readonly #turn: Solved | null;
  #frame = 0;

  readonly tracks: Track[];
  readonly duration: number;
  readonly total: number;
  readonly phase: Phase = 'review';

  at = $state(0);
  running = $state(false);
  speed = $state(SPEEDS[0]!);
  watched = $state(0);
  stall = $state.raw<Stall | null>(null);

  readonly track = $derived.by(
    () => this.tracks.find(({ id }) => id === this.watched) ?? this.tracks[0]!,
  );
  readonly #visible = $derived.by(() => (this.#sharesBoard ? this.tracks : [this.track]));
  readonly moments: Moment[] = $derived.by(() => momentsIn(this.#visible, this.#turn));
  readonly moment: Moment | null = $derived(
    this.moments.findLast(({ at, lasted }) => at <= this.at && this.at < at + lasted) ?? null,
  );
  readonly #shown = $derived.by(() => {
    return this.#visible
      .flatMap(({ solves, color }) => solves.map((solve) => ({ ...solve, color })))
      .filter((solve) => isStanding(solve, this.at))
      .sort((a, b) => a.at - b.at);
  });
  readonly board: Square[] = $derived.by(() => {
    const board = [...this.#givens];
    for (const { cell, digit } of this.#shown) board[cell] = { kind: 'filled', value: digit };
    return board;
  });
  readonly #colors = $derived(new Map(this.#shown.map(({ cell, color }) => [cell, color])));

  constructor(
    board: Square[],
    tracks: Track[],
    { sharesBoard = false, isWashed = false, turn = null }: Options = {},
  ) {
    super();
    this.#givens = board.map((square) =>
      square.kind === 'given' ? square : { kind: 'notes', value: [] },
    );
    this.#sharesBoard = sharesBoard;
    this.#isWashed = isWashed;
    this.#turn = turn;
    this.tracks = tracks;
    this.watched = tracks[0]?.id ?? 0;
    this.duration = Math.max(1, ...tracks.flatMap(({ solves }) => solves.map(({ at }) => at)));
    this.total = this.#givens.filter(({ kind }) => kind === 'notes').length;
    this.round = 1;
    this.seek(this.duration);
  }

  override inkOf(cell: number): string | null {
    const color = this.#colorOf(cell);
    return color === null ? null : penOf(color);
  }

  override washOf(cell: number): string | null {
    const color = this.#isWashed ? this.#colorOf(cell) : null;
    return color === null ? null : washOf(color);
  }

  seek(at: number): void {
    this.at = Math.min(this.duration, Math.max(0, at));
    this.stall = null;
    const last = this.#shown.at(-1);
    this.selected = last?.cell ?? CENTER;
  }

  close(): void {
    this.seek(this.at);
  }

  step(direction: 1 | -1): void {
    this.stop();
    const moments = this.tracks.flatMap(({ solves }) => solves.map(({ at }) => at));
    const candidates = moments.filter((at) => (at - this.at) * direction > 0);
    if (candidates.length > 0) {
      this.seek(direction > 0 ? Math.min(...candidates) : Math.max(...candidates));
    } else if (direction < 0) {
      this.seek(0);
    }
  }

  watch(id: number): void {
    this.watched = id;
    this.seek(this.at);
  }

  visit(moment: Moment): void {
    this.stop();
    this.seek(moment.at);
    if (moment.kind !== 'stall') return;
    this.stall = moment.stall;
    const { conclusion } = moment.stall.missed;
    if (conclusion.type === 'place') this.selected = conclusion.candidates.cell;
  }

  toggle(): void {
    if (this.running) this.stop();
    else this.#run();
  }

  accelerate(direction: 1 | -1): void {
    this.speed = SPEEDS[SPEEDS.indexOf(this.speed) + direction] ?? this.speed;
  }

  changeSpeed(): void {
    this.speed = SPEEDS[(SPEEDS.indexOf(this.speed) + 1) % SPEEDS.length]!;
  }

  solvesOf(id: number): Solved[] {
    const solves = this.tracks.find((track) => track.id === id)?.solves ?? [];
    return solves.filter((solve) => isStanding(solve, this.at));
  }

  stop(): void {
    cancelAnimationFrame(this.#frame);
    this.running = false;
  }

  enter(): void {}

  fillNotes(): void {}

  protected override findHint(): Hint | null {
    return this.stall ? { type: 'deduce', step: this.stall.missed } : null;
  }

  protected override findDigit(): number | null {
    return this.hint && digitBehind(this.hint);
  }

  #colorOf(cell: number): number | null {
    return this.#sharesBoard ? (this.#colors.get(cell) ?? null) : null;
  }

  #run(): void {
    if (this.at >= this.duration) this.seek(0);
    this.running = true;
    let previous = performance.now();
    const advance = (now: number) => {
      const from = this.at;
      this.seek(from + Math.min(now - previous, LONGEST_FRAME) * this.speed);
      this.#celebrate(from);
      previous = now;
      if (this.at >= this.duration) this.stop();
      else this.#frame = requestAnimationFrame(advance);
    };
    this.#frame = requestAnimationFrame(advance);
  }

  #celebrate(from: number): void {
    for (const { at, cell, color, award } of this.#shown) {
      if (at > from && award) this.sparks.add({ kind: 'award', cell, color, award });
    }
  }
}
