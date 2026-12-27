import { columnOf, middleOf as middleOfLine, rowOf } from '../play/cells';
import { GALE, SHOT, actsFor, burnt, flight, mist, type Act } from './acts';
import * as bursts from './bursts';
import type { Area } from './bursts';
import type { Cue, Place } from './cues';
import type { Look } from './look';
import { CELL } from './strokes';
import { Swarm, type Point } from './swarm';

const FINEST = 2;
const LONGEST_FRAME = 50;
const GUST = 40;
const FLYING = 1.5;

interface Playing extends Act {
  age: number;
}

export class Stage {
  readonly #canvas: HTMLCanvasElement;
  readonly #look: () => Look;
  readonly #swarm = new Swarm();
  #acts: Playing[] = [];
  #gale = 0;
  #gust = 0;
  #frame = 0;
  #previous = 0;

  constructor(canvas: HTMLCanvasElement, look: () => Look) {
    this.#canvas = canvas;
    this.#look = look;
  }

  play(cue: Cue): void {
    const board = areaOf('board');
    if (!board) return;
    this.#perform(cue, board, board.width / 9);
    this.#wake();
  }

  close(): void {
    cancelAnimationFrame(this.#frame);
    this.#frame = 0;
    this.#gale = 0;
    this.#acts = [];
    this.#swarm.clear();
  }

  #perform(cue: Cue, board: Area, unit: number): void {
    const at = (cell: number) => centerOf(cell, board);
    switch (cue.kind) {
      case 'freeze':
        this.#swarm.add(...bursts.shattering(at(cue.cell), unit, this.#look()));
        break;
      case 'crack':
        this.#swarm.add(...bursts.shattering(at(cue.cell), unit * 1.4, this.#look(), 60));
        shake(9);
        break;
      case 'douse':
        this.#swarm.add(...bursts.steam(board, unit));
        break;
      case 'blizzard':
        this.#gale = GALE * 1000;
        this.#acts.push({ ...mist(innerWidth, innerHeight), age: 0 });
        break;
      case 'explode':
        shake(cue.isOwn ? 14 : 6);
        break;
      case 'burn':
        for (const { cell, marks } of cue.lost) {
          const color = colorAt(cell) ?? this.#look().mine;
          for (const mark of marks) this.#stage(burnt(mark, color, inCells(cell)), board, unit);
        }
        break;
      case 'fly':
        this.#throw(cue, board, unit);
        break;
    }
    const setting = { at: inCells, center: { x: CELL * 4.5, y: CELL * 4.5 } };
    for (const act of actsFor(cue, setting)) this.#stage(act, board, unit);
  }

  #stage({ draw, lasts }: Act, { left, top }: Area, unit: number): void {
    this.#acts.push({
      lasts,
      age: 0,
      draw(brush, look, seconds) {
        brush.translate(left, top);
        brush.scale(unit / CELL, unit / CELL);
        draw(brush, look, seconds);
      },
    });
  }

  #throw({ power, from, to, isShot }: Cue & { kind: 'fly' }, board: Area, unit: number): void {
    const start =
      typeof from === 'object' && 'cell' in from ? centerOf(from.cell, board) : spotOf(from);
    const origin = start ?? middleOf(board);
    const target = spotOf(to) ?? { x: middleOf(board).x, y: board.top };
    const far = Math.hypot(target.x - origin.x, target.y - origin.y);
    const act = flight(power, origin, target, Math.min(unit * 2.4, far * 0.3), unit * FLYING);
    this.#acts.push({ ...act, age: isShot ? -SHOT : 0 });
  }

  #wake(): void {
    if (this.#frame !== 0) return;
    this.#previous = performance.now();
    this.#frame = requestAnimationFrame((now) => this.#advance(now));
  }

  #advance(now: number): void {
    const elapsed = Math.min(LONGEST_FRAME, now - this.#previous);
    this.#previous = now;
    this.#blow(elapsed);
    this.#swarm.advance(elapsed);
    for (const act of this.#acts) act.age += elapsed / 1000;
    this.#acts = this.#acts.filter(({ age, lasts }) => age < lasts);
    this.#paint();
    const isDone = this.#swarm.isEmpty && this.#acts.length === 0 && this.#gale <= 0;
    this.#frame = isDone ? 0 : requestAnimationFrame((next) => this.#advance(next));
  }

  #blow(elapsed: number): void {
    if (this.#gale <= 0) return;
    this.#gale -= elapsed;
    const board = areaOf('board');
    if (!board) return;
    for (this.#gust += elapsed; this.#gust > GUST; this.#gust -= GUST) {
      this.#swarm.add(...bursts.snowstorm(viewport(), board.width / 9, this.#look()));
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
    const brush = this.#canvas.getContext('2d');
    if (!brush) return;
    const look = this.#look();
    brush.setTransform(1, 0, 0, 1, 0, 0);
    brush.clearRect(0, 0, width, height);
    brush.scale(scale, scale);
    this.#swarm.draw(brush, look);
    for (const { age, draw } of this.#acts) {
      if (age < 0) continue;
      brush.save();
      draw(brush, look, age);
      brush.restore();
    }
  }
}

const viewport = (): Area => ({ left: 0, top: 0, width: innerWidth, height: innerHeight });

const inCells = (cell: number): Point => ({
  x: middleOfLine(columnOf(cell)) * CELL,
  y: middleOfLine(rowOf(cell)) * CELL,
});

function find(selector: string): HTMLElement | null {
  return document.querySelector<HTMLElement>(selector);
}

function colorAt(cell: number): string | null {
  const digit = find(`[data-square='${cell}'] .mine`);
  return digit && getComputedStyle(digit).color;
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
  return {
    x: left + middleOfLine(columnOf(cell)) * unit,
    y: top + middleOfLine(rowOf(cell)) * unit,
  };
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
