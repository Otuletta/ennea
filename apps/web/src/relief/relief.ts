import type { Level } from '@sudoku/model';
import { cubicInOut, cubicOut } from 'svelte/easing';
import { prefersReducedMotion } from 'svelte/motion';

import { layout } from '../layout/layout.svelte';
import { CELLS, CENTER, distance } from '../play/cells';
import { framingOf } from './framing';
import { LANDSCAPES, PLAIN, type Landscape } from './landscapes';
import { Painter } from './painter';

const RESHAPE = 1100;
const SPREAD = 0.42;
const SWAP = 0.3;
const FADE_IN = 700;
const REFINEMENTS = 10;
const FOLLOW = 0.09;
const STILL = 0.004;
const PIXELS = { phone: 1_300_000, other: 3_000_000 };
const SLOW_FRAME = 40;
const GOAL = 28;
const PATIENCE = 3;
const COARSEST = 0.35;
const STEADY = 0.6;

interface Reshape {
  startedAt: number;
  from: Pick<Relief, 'heights' | 'digits' | 'glows'>;
  to: Landscape;
}

class Relief {
  readonly canvas = document.createElement('canvas');
  heights = [...PLAIN.heights];
  digits = [...PLAIN.digits];
  glows = CELLS.map(() => 0);

  #painter: Painter | null = null;
  #isStarted = false;
  #landscape: Landscape = PLAIN;
  #reshape: Reshape | null = null;
  #look: [number, number] = [0, 0];
  #target: [number, number] = [0, 0];
  #isDark = true;
  #pass = 0;
  #frame = 0;
  #quality = 1;
  #isMoving = false;
  #slowFrames = 0;
  #lastMoved = 0;

  mount(place: HTMLElement): () => void {
    place.append(this.canvas);
    if (!this.#isStarted) void this.#start();
    this.#refresh();
    return () => {
      cancelAnimationFrame(this.#frame);
      this.#frame = 0;
      this.canvas.remove();
    };
  }

  show(level: Level): void {
    const landscape = LANDSCAPES[level];
    if (landscape === this.#landscape) return;
    this.#landscape = landscape;
    if (this.#painter) this.#rise();
  }

  light(isDark: boolean): void {
    if (this.#isDark === isDark) return;
    this.#isDark = isDark;
    this.#refresh();
    this.#paint();
  }

  follow(x: number, y: number): void {
    if (prefersReducedMotion.current || this.#quality < STEADY) return;
    this.#target = [x, y];
    this.#wake();
  }

  resize(): void {
    this.#refresh();
  }

  async #start(): Promise<void> {
    this.#isStarted = true;
    this.canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      this.#painter = null;
    });
    this.canvas.addEventListener('webglcontextrestored', async () => {
      this.#painter = await Painter.on(this.canvas);
      this.#refresh();
    });

    this.#painter = await Painter.on(this.canvas);
    if (!this.#painter) return;
    this.#rise();
    if (!prefersReducedMotion.current) this.canvas.animate({ opacity: [0, 1] }, FADE_IN);
  }

  #rise(): void {
    const { heights, digits, glows } = this;
    this.#reshape = {
      startedAt: performance.now(),
      from: { heights: [...heights], digits: [...digits], glows: [...glows] },
      to: this.#landscape,
    };
    this.#wake();
  }

  #refresh(): void {
    this.#pass = 0;
    this.#wake();
  }

  #wake(): void {
    if (this.canvas.isConnected) this.#frame ||= requestAnimationFrame(this.#tick);
  }

  #tick = (now: number): void => {
    this.#frame = 0;
    if (!this.#painter) return;
    const wasMoving = this.#isMoving;
    this.#isMoving = this.#advance(now);
    if (this.#isMoving || wasMoving) this.#pass = 0;
    this.#adapt(now);
    this.#paint();
    if (this.#isMoving || this.#pass < REFINEMENTS * this.#quality ** 2) this.#wake();
  };

  #advance(now: number): boolean {
    const isTurning = this.#look.some((look, axis) => {
      return Math.abs(this.#target[axis]! - look) > STILL;
    });
    this.#look = this.#look.map((look, axis) => {
      return look + (this.#target[axis]! - look) * FOLLOW;
    }) as [number, number];

    if (!this.#reshape) return isTurning;
    const { startedAt, from, to } = this.#reshape;
    const progress = prefersReducedMotion.current ? 1 : Math.min(1, (now - startedAt) / RESHAPE);
    for (const cell of CELLS) {
      const share = clamp((progress - delayOf(cell)) / (1 - SPREAD));
      const glow = Number(cell === to.beacon);
      this.heights[cell] = mix(from.heights[cell]!, to.heights[cell]!, spring(share));
      this.glows[cell] = mix(from.glows[cell]!, glow, cubicInOut(share));
      this.digits[cell] = share < SWAP ? from.digits[cell]! : to.digits[cell]!;
    }
    if (progress === 1) this.#reshape = null;
    return true;
  }

  #adapt(now: number): void {
    const gap = this.#lastMoved && now - this.#lastMoved;
    this.#lastMoved = this.#isMoving ? now : 0;
    this.#slowFrames = gap > SLOW_FRAME ? this.#slowFrames + 1 : 0;
    if (this.#slowFrames < PATIENCE) return;
    this.#slowFrames = 0;
    this.#quality = Math.max(COARSEST, this.#quality * Math.sqrt(GOAL / gap));
  }

  #paint(): void {
    const { clientWidth, clientHeight } = this.canvas;
    if (!this.#painter || clientWidth * clientHeight === 0) return;
    const budget = layout.isPhone ? PIXELS.phone : PIXELS.other;
    const affordable = Math.sqrt(budget / (clientWidth * clientHeight));
    const quality = this.#isMoving ? this.#quality : 1;
    const density = Math.min(devicePixelRatio, affordable) * quality;
    const width = Math.round(clientWidth * density);
    const height = Math.round(clientHeight * density);
    if (this.canvas.width !== width || this.canvas.height !== height) {
      Object.assign(this.canvas, { width, height });
      this.#pass = 0;
    }

    const { heights, digits, glows } = this;
    const framing = framingOf(layout.name, clientWidth / clientHeight);
    const picture = { heights, digits, glows, look: this.#look, isDark: this.#isDark, framing };
    this.#painter.paint(picture, this.#pass);
    this.#pass += 1;
  }
}

function delayOf(cell: number): number {
  return (distance(cell, CENTER) / distance(0, CENTER)) * SPREAD;
}

function clamp(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}

function spring(share: number): number {
  return cubicOut(share) + share * (1 - share) ** 2 * 0.9;
}

export const relief = new Relief();
