import { painters, type Shape } from './painters';

export interface Point {
  x: number;
  y: number;
}

export interface Particle extends Point {
  shape: Shape;
  size: number;
  color: string;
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
  mark?: string;
  isLight?: boolean;
}

export interface Flight {
  from: Point;
  to: Point;
  arc: number;
  life: number;
  trail: (at: Point) => Particle;
  head: Omit<Particle, 'x' | 'y' | 'life'>;
  land?: (at: Point) => void;
}

interface Living extends Required<Omit<Particle, 'delay'>> {
  age: number;
}

interface Flying extends Flight {
  age: number;
}

const MOST = 900;

export class Swarm {
  #living: Living[] = [];
  #flying: Flying[] = [];

  get isEmpty(): boolean {
    return this.#living.length === 0 && this.#flying.length === 0;
  }

  add(...particles: Particle[]): void {
    const room = MOST - this.#living.length;
    for (const { delay = 0, ...particle } of particles.slice(0, Math.max(0, room))) {
      this.#living.push({
        vx: 0,
        vy: 0,
        gravity: 0,
        drag: 0,
        angle: 0,
        spin: 0,
        growth: 0,
        alpha: 1,
        mark: '',
        isLight: false,
        ...particle,
        age: -delay,
      });
    }
  }

  launch(flight: Flight): void {
    this.#flying.push({ ...flight, age: 0 });
  }

  clear(): void {
    this.#living = [];
    this.#flying = [];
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

    const landed = this.#flying.filter((flight) => {
      flight.age += elapsed;
      this.add(flight.trail(positionOf(flight)));
      return flight.age >= flight.life;
    });
    this.#flying = this.#flying.filter((flight) => !landed.includes(flight));
    landed.forEach(({ land, to }) => land?.(to));
  }

  draw(context: CanvasRenderingContext2D): void {
    for (const particle of this.#living) {
      if (particle.age < 0) continue;
      const progress = particle.age / particle.life;
      const opacity = particle.alpha * Math.min(1, progress * 12) * (1 - progress) ** 0.8;
      paint(context, particle, particle.size * (1 + particle.growth * progress), opacity);
    }
    for (const flight of this.#flying) {
      const angle = (flight.head.angle ?? 0) + (flight.head.spin ?? 0) * (flight.age / 1000);
      const head = { mark: '', isLight: false, ...flight.head, ...positionOf(flight), angle };
      paint(context, head, head.size, 1);
    }
  }
}

function positionOf({ from, to, arc, age, life }: Flying): Point {
  const t = Math.min(1, age / life);
  const eased = t * t * (3 - 2 * t);
  return {
    x: from.x + (to.x - from.x) * eased,
    y: from.y + (to.y - from.y) * eased - Math.sin(Math.PI * eased) * arc,
  };
}

function paint(
  context: CanvasRenderingContext2D,
  particle: Pick<Living, 'x' | 'y' | 'angle' | 'shape' | 'color' | 'mark' | 'isLight'>,
  size: number,
  opacity: number,
): void {
  context.save();
  context.globalAlpha = Math.max(0, Math.min(1, opacity));
  context.globalCompositeOperation = particle.isLight ? 'lighter' : 'source-over';
  context.translate(particle.x, particle.y);
  context.rotate(particle.angle);
  painters[particle.shape](context, size, particle.color, particle.mark);
  context.restore();
}
