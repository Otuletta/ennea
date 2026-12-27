import type { Look } from './look';
import { pictureOf } from './pictures';
import { puff, sheetWith, type Brush } from './strokes';

export interface Point {
  x: number;
  y: number;
}

export type Shape = 'smoke' | 'dot' | 'crystal' | 'flake' | 'streak';

export interface Particle extends Point {
  shape: Shape;
  size: number;
  color?: string;
  life: number;
  delay?: number;
  vx?: number;
  vy?: number;
  gravity?: number;
  drag?: number;
  angle?: number;
  spin?: number;
  growth?: number;
  alpha?: number;
}

interface Living extends Required<Omit<Particle, 'delay'>> {
  age: number;
}

const MOST = 700;
const PUFF = 160;
const PUFFS = 3;

export class Swarm {
  #living: Living[] = [];

  get isEmpty(): boolean {
    return this.#living.length === 0;
  }

  add(...particles: Particle[]): void {
    const room = MOST - this.#living.length;
    for (const { delay = 0, ...particle } of particles.slice(0, Math.max(0, room))) {
      this.#living.push({
        color: '#fff',
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 0,
        angle: 0,
        spin: 0,
        growth: 0,
        alpha: 1,
        ...particle,
        age: -delay,
      });
    }
  }

  clear(): void {
    this.#living = [];
  }

  advance(elapsed: number): void {
    const seconds = elapsed / 1000;
    for (const particle of this.#living) {
      particle.age += elapsed;
      if (particle.age < 0) continue;
      const kept = Math.exp(-particle.drag * seconds);
      particle.vx *= kept;
      particle.vy = particle.vy * kept + particle.gravity * seconds;
      particle.x += particle.vx * seconds;
      particle.y += particle.vy * seconds;
      particle.angle += particle.spin * seconds;
    }
    this.#living = this.#living.filter(({ age, life }) => age < life);
  }

  draw(brush: Brush, look: Look): void {
    for (const particle of this.#living) {
      if (particle.age < 0) continue;
      const t = particle.age / particle.life;
      const alpha = particle.alpha * Math.min(1, t * 12) * (1 - t) ** 0.8;
      const size = particle.size * (1 + particle.growth * t);
      if (alpha <= 0.004 || size <= 0) continue;
      brush.save();
      brush.globalAlpha = Math.min(1, alpha);
      brush.translate(particle.x, particle.y);
      brush.rotate(particle.angle);
      painters[particle.shape](brush, size, particle.color, look, particle.life);
      brush.restore();
    }
  }
}

type Painter = (brush: Brush, size: number, color: string, look: Look, seed: number) => void;

const painters: Record<Shape, Painter> = {
  smoke(brush, size, _, look, seed) {
    const kind = Math.floor(seed) % PUFFS;
    const cloud = sheetWith(`puff/${look.isDark}/${kind}`, PUFF, (sheet) =>
      puff(sheet, look, PUFF / 2, PUFF / 2, PUFF * 0.34, { seconds: 1, seed: kind * 1.7 + 1 }),
    );
    brush.drawImage(cloud, -size, -size, size * 2, size * 2);
  },
  dot(brush, size, color) {
    brush.fillStyle = color;
    brush.beginPath();
    brush.arc(0, 0, size, 0, Math.PI * 2);
    brush.fill();
  },
  crystal(brush, size, color) {
    brush.fillStyle = color;
    brush.beginPath();
    brush.moveTo(0, -size * 1.5);
    brush.lineTo(size * 0.45, 0);
    brush.lineTo(0, size * 1.5);
    brush.lineTo(-size * 0.45, 0);
    brush.fill();
  },
  flake(brush, size) {
    const flake = pictureOf('power/blizzard');
    if (flake) brush.drawImage(flake, -size, -size, size * 2, size * 2);
  },
  streak(brush, size, color) {
    brush.fillStyle = color;
    brush.beginPath();
    brush.ellipse(0, 0, size * 2.2, size * 0.8, 0, 0, Math.PI * 2);
    brush.fill();
  },
};
