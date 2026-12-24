import type { Hint, Progress, Square, Stall } from '../engine';
import { CENTER, DIGITS } from '../play/cells';
import { Play, type Phase } from '../play/play.svelte';

const RUN_TIME = 14_000;

export interface Track {
  id: number;
  name: string;
  tint: string;
  solves: Progress[];
  stalls: Stall[];
}

export class Replay extends Play {
  readonly #givens: Square[];
  readonly #sharesBoard: boolean;
  #frame = 0;

  readonly tracks: Track[];
  readonly duration: number;
  readonly total: number;
  readonly phase: Phase = 'review';

  at = $state(0);
  running = $state(false);
  watched = $state(0);
  stall = $state.raw<Stall | null>(null);

  readonly track = $derived.by(
    () => this.tracks.find(({ id }) => id === this.watched) ?? this.tracks[0]!,
  );
  readonly #shown = $derived.by(() => {
    const tracks = this.#sharesBoard ? this.tracks : [this.track];
    return tracks
      .flatMap(({ solves, tint }) => solves.map((solve) => ({ ...solve, tint })))
      .filter(({ at }) => at <= this.at)
      .sort((a, b) => a.at - b.at);
  });
  readonly board: Square[] = $derived.by(() => {
    const board = [...this.#givens];
    for (const { cell, digit } of this.#shown) board[cell] = { kind: 'filled', value: digit };
    return board;
  });
  readonly #tints = $derived(new Map(this.#shown.map(({ cell, tint }) => [cell, tint])));

  constructor(board: Square[], tracks: Track[], sharesBoard: boolean) {
    super();
    this.#givens = board.map((square) =>
      square.kind === 'given' ? square : { kind: 'notes', value: [] },
    );
    this.#sharesBoard = sharesBoard;
    this.tracks = tracks;
    this.watched = tracks[0]?.id ?? 0;
    this.duration = Math.max(1, ...tracks.flatMap(({ solves }) => solves.map(({ at }) => at)));
    this.total = this.#givens.filter(({ kind }) => kind === 'notes').length;
    this.round = 1;
    this.seek(this.duration);
  }

  override tintOf(cell: number): string | null {
    return this.#sharesBoard ? (this.#tints.get(cell) ?? null) : null;
  }

  seek(at: number): void {
    this.at = Math.min(this.duration, Math.max(0, at));
    this.stall = null;
    const last = this.#shown.at(-1);
    this.selected = last?.cell ?? CENTER;
    this.digit = null;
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

  study(stall: Stall): void {
    this.stop();
    this.seek(stall.at);
    this.stall = stall;
    const { conclusion, evidence } = stall.missed;
    if (conclusion.type === 'place') {
      this.selected = conclusion.candidates.cell;
      this.digit = conclusion.candidates.digit;
    } else {
      this.digit =
        DIGITS.find((digit) => evidence.candidates.every((c) => c.digit === digit)) ?? null;
    }
  }

  toggle(): void {
    if (this.running) this.stop();
    else this.#run();
  }

  stop(): void {
    cancelAnimationFrame(this.#frame);
    this.running = false;
  }

  enter(): void {}

  protected override findHint(): Hint | null {
    return this.stall ? { type: 'deduce', step: this.stall.missed } : null;
  }

  #run(): void {
    if (this.at >= this.duration) this.seek(0);
    this.running = true;
    let previous = performance.now();
    const advance = (now: number) => {
      this.seek(this.at + ((now - previous) / RUN_TIME) * this.duration);
      previous = now;
      if (this.at >= this.duration) this.stop();
      else this.#frame = requestAnimationFrame(advance);
    };
    this.#frame = requestAnimationFrame(advance);
  }
}
