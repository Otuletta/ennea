import type { Look } from './look';
import type { Particle, Point } from './swarm';

export interface Area {
  left: number;
  top: number;
  width: number;
  height: number;
}

const between = (low: number, high: number) => low + Math.random() * (high - low);
const oneOf = <Item>(items: readonly Item[]) => items[Math.floor(Math.random() * items.length)]!;
const times = (count: number, make: (index: number) => Particle) =>
  Array.from({ length: count }, (_, index) => make(index));

const ICE = {
  light: ['#ffffff', '#c3d6e6', '#93afc8'],
  dark: ['#eef5fb', '#c2d5e6', '#8fabc4'],
};
const SNOW = { light: ['#ffffff', '#a9bdd1', '#8ea7c0'], dark: ['#edf4fb', '#b9cadb'] };

const nameOf = ({ isDark }: Look) => (isDark ? 'dark' : 'light');

function outward(speed: number): Pick<Particle, 'vx' | 'vy' | 'angle'> {
  const angle = between(0, Math.PI * 2);
  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, angle };
}

export function shattering(at: Point, unit: number, look: Look, count = 30): Particle[] {
  return times(count, () => ({
    ...at,
    ...outward(between(1.5, 7) * unit),
    shape: 'crystal',
    size: unit * between(0.05, 0.15),
    gravity: unit * 9,
    drag: 1.7,
    spin: between(-6, 6),
    color: oneOf(ICE[nameOf(look)]),
    life: between(620, 1_250),
  }));
}

export function steam(area: Area, unit: number): Particle[] {
  return times(16, () => ({
    x: between(area.left, area.left + area.width),
    y: area.top + area.height * between(0.9, 1),
    vx: between(-0.3, 0.3) * unit,
    vy: -between(0.8, 2.2) * unit,
    angle: between(0, 6),
    spin: between(-0.4, 0.4),
    shape: 'smoke',
    size: unit * between(0.7, 1.2),
    growth: 0.9,
    drag: 0.8,
    alpha: 0.75,
    life: between(900, 1_700),
    delay: between(0, 220),
  }));
}

export function snowstorm(view: Area, unit: number, look: Look): Particle[] {
  return times(9, (index) => {
    const isFlake = index === 0 && Math.random() < 0.6;
    const near = between(0.35, 1);
    return {
      x: view.left + between(-0.25, 0.7) * view.width,
      y: view.top + between(-0.1, 0.85) * view.height,
      vx: between(8, 13) * unit * near,
      vy: between(2, 5) * unit * near,
      angle: 0.4,
      spin: isFlake ? between(-3, 3) : 0,
      shape: isFlake ? 'flake' : 'streak',
      size: isFlake ? unit * between(0.2, 0.42) : unit * 0.1 * near * near,
      alpha: 0.95,
      color: oneOf(SNOW[nameOf(look)]),
      life: between(620, 1_250),
    };
  });
}
