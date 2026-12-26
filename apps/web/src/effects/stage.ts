import { columnOf, rowOf } from '../play/cells';
import * as bursts from './bursts';
import type { Area } from './bursts';
import type { Cue, Lost, Place } from './cues';
import type { Palette } from './palette';
import { Swarm, type Particle, type Point } from './swarm';

const FINEST = 2;
const LONGEST_FRAME = 50;
const FLIGHT = 720;
const GUSTS = { every: 60, lasts: 1_500 };

export type Upkeep = 'burn' | 'fever' | 'fuse';

interface Emitter {
  every: number;
  left: number;
  due: number;
  emit: (board: Area, unit: number) => Particle | Particle[];
}

export class Stage {
  readonly #canvas: HTMLCanvasElement;
  readonly #palette: () => Palette;
  readonly #swarm = new Swarm();
  readonly #emitters = new Map<Upkeep | 'gale', Emitter>();
  #frame = 0;
  #previous = 0;

  constructor(canvas: HTMLCanvasElement, palette: () => Palette) {
    this.#canvas = canvas;
    this.#palette = palette;
  }

  play(cue: Cue): void {
    const board = areaOf('board');
    if (!board) return;
    this.#perform(cue, board, board.width / 9);
    this.#wake();
  }

  keepBurning(isOn: boolean): void {
    this.#keep('burn', isOn, 9, (board, unit) => bursts.flames(board, unit, this.#palette()));
  }

  keepFever(isOn: boolean): void {
    this.#keep('fever', isOn, 70, (board, unit) => bursts.rising(board, unit, this.#palette()));
  }

  keepFuse(cell: number | null): void {
    this.#keep('fuse', cell !== null, 34, (board, unit) => {
      const { x, y } = centerOf(cell!, board);
      return bursts.fuse({ x: x + unit * 0.24, y: y - unit * 0.42 }, unit, this.#palette());
    });
  }

  close(): void {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#emitters.clear();
    this.#swarm.clear();
  }

  #keep(name: Upkeep, isOn: boolean, every: number, emit: Emitter['emit']): void {
    if (!isOn) this.#emitters.delete(name);
    else {
      this.#emitters.set(name, { every, emit, left: Infinity, due: 0 });
      this.#wake();
    }
  }

  #perform(cue: Cue, board: Area, unit: number): void {
    const palette = this.#palette();
    const at = (cell: number) => centerOf(cell, board);
    switch (cue.kind) {
      case 'freeze':
        this.#swarm.add(...bursts.shattering(at(cue.cell), unit, palette));
        break;
      case 'crack':
        this.#swarm.add(...bursts.shattering(at(cue.cell), unit * 1.4, palette, 70));
        shake(9);
        break;
      case 'ignite':
        this.#repeat(30, () => this.#swarm.add(...bursts.flames(board, unit * 1.3, palette)));
        break;
      case 'douse':
        this.#swarm.add(...bursts.steam(board, unit, palette));
        break;
      case 'block':
        this.#swarm.add(...bursts.sweeping(board, unit, palette));
        break;
      case 'blizzard':
        this.#emitters.set('gale', {
          every: GUSTS.every,
          left: GUSTS.lasts,
          due: 0,
          emit: (_, size) => bursts.snowstorm(viewport(), size, palette),
        });
        break;
      case 'burn':
        this.#consume(cue.lost, at, (from, mark) => bursts.burning(from, mark, unit, palette));
        break;
      case 'explode':
        this.#swarm.add(...bursts.explosion(at(cue.cell), unit, palette));
        this.#consume(cue.lost, at, (from, mark) => bursts.falling(from, mark, unit, palette));
        shake(cue.isOwn ? 14 : 6);
        break;
      case 'forget':
        for (const { cell, marks } of cue.lost) {
          this.#swarm.add(...bursts.forgetting(at(cell), marks, unit, palette));
        }
        break;
      case 'defuse':
      case 'reveal':
        this.#swarm.add(...bursts.sparkling(at(cue.cell), unit, palette.boon));
        break;
      case 'wildcard':
        this.#swarm.add(...bursts.sparkling(at(cue.cell), unit * 1.3, palette.gold, 40));
        break;
      case 'gold':
        this.#swarm.add(...bursts.sparkling(at(cue.cell), unit, palette.gold, 30));
        this.#swarm.add(...bursts.coins(at(cue.cell), unit, palette, 9));
        break;
      case 'toll':
        this.#swarm.add(...bursts.coins(at(cue.cell), unit, palette, 3));
        break;
      case 'topple':
        this.#swarm.add(...bursts.toppling(at(cue.from), at(cue.cell), unit, palette));
        break;
      case 'use':
        this.#show(cue.icon, middleOf(board), unit, palette);
        break;
      case 'fly':
        this.#throw(cue, board, unit, palette);
        break;
    }
  }

  #consume(
    lost: Lost[],
    at: (cell: number) => Point,
    burst: (from: Point, mark: string) => Particle[],
  ): void {
    for (const { cell, marks } of lost) {
      for (const mark of marks) this.#swarm.add(...burst(at(cell), mark));
    }
  }

  #show(icon: string, at: Point, unit: number, { boon }: Palette): void {
    this.#swarm.add(
      { ...at, shape: 'ring', size: unit * 0.8, growth: 3, color: boon[2]!, life: 620 },
      {
        ...at,
        shape: 'icon',
        mark: icon,
        size: unit * 0.9,
        growth: 0.9,
        color: boon[1]!,
        life: 760,
      },
    );
  }

  #throw(
    { icon, from, to, isHarm }: Cue & { kind: 'fly' },
    board: Area,
    unit: number,
    palette: Palette,
  ): void {
    const start = typeof from === 'object' && 'cell' in from ? centerOf(from.cell, board) : null;
    const origin = start ?? spotOf(from as Place) ?? middleOf(board);
    const target = spotOf(to) ?? { x: middleOf(board).x, y: board.top };
    const color = isHarm ? palette.harm : palette.gold[1]!;
    this.#swarm.launch({
      from: origin,
      to: target,
      arc: Math.min(unit * 2.4, Math.hypot(target.x - origin.x, target.y - origin.y) * 0.3),
      life: FLIGHT,
      head: { shape: 'badge', mark: icon, size: unit * 0.42, color, spin: isHarm ? 5 : 0 },
      trail: (at) => bursts.glimmer(at, unit, color, palette.isDark),
      land: (at) => {
        const colors = isHarm ? [palette.harm, palette.fire[1]!] : palette.gold;
        this.#swarm.add(...bursts.sparkling(at, unit * 0.8, colors, 16));
      },
    });
  }

  #repeat(count: number, act: () => void): void {
    for (let turn = 0; turn < count; turn += 1) act();
  }

  #wake(): void {
    if (this.#frame !== 0) return;
    this.#previous = performance.now();
    this.#frame = requestAnimationFrame((now) => this.#advance(now));
  }

  #advance(now: number): void {
    const elapsed = Math.min(LONGEST_FRAME, now - this.#previous);
    this.#previous = now;
    this.#emit(elapsed);
    this.#swarm.advance(elapsed);
    this.#paint();
    const isDone = this.#swarm.isEmpty && this.#emitters.size === 0;
    this.#frame = isDone ? 0 : requestAnimationFrame((next) => this.#advance(next));
  }

  #emit(elapsed: number): void {
    const board = areaOf('board');
    if (!board) return;
    for (const [name, emitter] of this.#emitters) {
      emitter.left -= elapsed;
      emitter.due -= elapsed;
      for (; emitter.due <= 0; emitter.due += emitter.every) {
        this.#swarm.add(...[emitter.emit(board, board.width / 9)].flat());
      }
      if (emitter.left <= 0) this.#emitters.delete(name);
    }
  }

  #paint(): void {
    const scale = Math.min(FINEST, devicePixelRatio);
    const width = Math.round(innerWidth * scale);
    const height = Math.round(innerHeight * scale);
    if (this.#canvas.width !== width || this.#canvas.height !== height) {
      this.#canvas.width = width;
      this.#canvas.height = height;
    }
    const context = this.#canvas.getContext('2d');
    if (!context) return;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, width, height);
    context.scale(scale, scale);
    this.#swarm.draw(context);
  }
}

const viewport = (): Area => ({ left: 0, top: 0, width: innerWidth, height: innerHeight });

function find(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector);
}

function areaOf(anchor: 'board' | 'slot'): Area | null {
  return visibleArea(find(`[data-anchor='${anchor}']`));
}

function visibleArea(element: HTMLElement | null): Area | null {
  const box = element?.getBoundingClientRect();
  return box && box.width > 0 ? box : null;
}

function spotOf(place: Place): Point | null {
  const area =
    typeof place === 'string'
      ? areaOf(place)
      : visibleArea(find(`[data-players~='${place.player}']`));
  return area && middleOf(area);
}

function middleOf({ left, top, width, height }: Area): Point {
  return { x: left + width / 2, y: top + height / 2 };
}

function centerOf(cell: number, { left, top, width }: Area): Point {
  const unit = width / 9;
  return { x: left + (columnOf(cell) + 0.5) * unit, y: top + (rowOf(cell) + 0.5) * unit };
}

function shake(strength: number): void {
  const steps = [0, -1, 0.8, -0.55, 0.35, -0.15, 0];
  const frames = steps.map((step, index) => {
    const across = (step * strength).toFixed(1);
    const down = (step * strength * (index % 2 === 0 ? 0.5 : -0.4)).toFixed(1);
    return { translate: `${across}px ${down}px` };
  });
  find("[data-anchor='board']")?.animate(frames, { duration: 520, easing: 'ease-out' });
}
