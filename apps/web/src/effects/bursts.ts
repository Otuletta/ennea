import type { Palette } from './palette';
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

function outward(speed: number): { vx: number; vy: number; angle: number } {
  const angle = between(0, Math.PI * 2);
  return { vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, angle };
}

export function explosion(at: Point, unit: number, { fire, smoke, isDark }: Palette): Particle[] {
  return [
    { ...at, shape: 'glow', size: unit * 3.4, color: fire[0]!, life: 260, isLight: isDark },
    { ...at, shape: 'ring', size: unit * 0.4, growth: 9, color: fire[1]!, life: 620 },
    { ...at, shape: 'ring', size: unit * 0.3, growth: 7, color: fire[2]!, life: 780, delay: 70 },
    ...times(26, () => ({
      ...at,
      ...outward(between(0.4, 4.2) * unit),
      shape: 'smoke',
      size: unit * between(0.35, 0.8),
      growth: 1.5,
      drag: 3.4,
      gravity: -unit * 0.6,
      color: smoke,
      alpha: 0.5,
      life: between(900, 1_700),
      delay: between(60, 220),
    })),
    ...times(46, () => ({
      ...at,
      ...outward(between(1, 8) * unit),
      shape: 'glow',
      size: unit * between(0.22, 0.62),
      growth: -0.6,
      drag: 4.2,
      color: oneOf(fire),
      life: between(380, 860),
      isLight: isDark,
    })),
    ...times(30, () => ({
      ...at,
      ...outward(between(3, 12) * unit),
      shape: 'shard',
      size: unit * between(0.05, 0.13),
      gravity: unit * 16,
      drag: 1.1,
      spin: between(-14, 14),
      color: oneOf(fire),
      life: between(700, 1_350),
    })),
  ];
}

export function flames(area: Area, unit: number, { fire, isDark }: Palette): Particle[] {
  const isOnSide = Math.random() < 0.34;
  const x = isOnSide
    ? oneOf([area.left + unit * 0.05, area.left + area.width - unit * 0.05])
    : between(area.left, area.left + area.width);
  const y = area.top + area.height * (isOnSide ? between(0.5, 1) : between(0.97, 1.01));
  const heat = Math.random();
  return [
    {
      x,
      y,
      vx: between(-0.3, 0.3) * unit,
      vy: -between(1.1, isOnSide ? 1.9 : 3) * unit,
      shape: 'glow',
      size: unit * between(0.24, 0.56),
      growth: -0.75,
      color: fire[heat < 0.2 ? 0 : heat < 0.55 ? 1 : 2]!,
      alpha: 0.8,
      life: between(420, 900),
      isLight: isDark,
    },
    ...(Math.random() < 0.16 ? [ember({ x, y }, unit, fire)] : []),
  ];
}

export function burning(
  at: Point,
  digit: string,
  unit: number,
  { fire, smoke, isDark }: Palette,
): Particle[] {
  return [
    {
      ...at,
      shape: 'glyph',
      mark: digit,
      size: unit * 0.52,
      vy: -unit * 0.5,
      growth: 0.12,
      color: fire[2]!,
      life: 1_000,
    },
    ...times(22, () => ({
      x: at.x + between(-0.28, 0.28) * unit,
      y: at.y + between(-0.1, 0.4) * unit,
      vx: between(-0.4, 0.4) * unit,
      vy: -between(0.7, 2.3) * unit,
      shape: 'glow',
      size: unit * between(0.16, 0.36),
      growth: -0.7,
      color: oneOf(fire),
      life: between(380, 860),
      delay: between(0, 260),
      isLight: isDark,
    })),
    ...times(9, () => ember(at, unit, fire)),
    ...times(5, () => ({
      ...at,
      vx: between(-0.3, 0.3) * unit,
      vy: -between(0.6, 1.2) * unit,
      shape: 'smoke',
      size: unit * 0.3,
      growth: 1.4,
      alpha: 0.35,
      color: smoke,
      life: 1_300,
      delay: between(260, 520),
    })),
  ];
}

export function falling(at: Point, digit: string, unit: number, { ink }: Palette): Particle[] {
  return [
    {
      ...at,
      vx: between(-5, 5) * unit,
      vy: -between(4, 8) * unit,
      gravity: unit * 24,
      spin: between(-9, 9),
      shape: 'glyph',
      mark: digit,
      size: unit * 0.55,
      color: ink,
      life: 1_500,
    },
  ];
}

export function steam(area: Area, unit: number, { steam: color }: Palette): Particle[] {
  return times(28, () => ({
    x: between(area.left, area.left + area.width),
    y: area.top + area.height * between(0.9, 1),
    vx: between(-0.3, 0.3) * unit,
    vy: -between(0.8, 2.4) * unit,
    shape: 'smoke',
    size: unit * between(0.3, 0.6),
    growth: 1.7,
    drag: 0.8,
    alpha: 0.42,
    color,
    life: between(900, 1_700),
    delay: between(0, 220),
  }));
}

export function shattering(at: Point, unit: number, { ice }: Palette, count = 34): Particle[] {
  return [
    { ...at, shape: 'ring', size: unit * 0.5, growth: 6, color: ice[1]!, life: 560 },
    ...times(count, () => ({
      ...at,
      ...outward(between(1.5, 8) * unit),
      shape: 'crystal',
      size: unit * between(0.07, 0.2),
      gravity: unit * 7,
      drag: 1.7,
      spin: between(-6, 6),
      color: oneOf(ice),
      life: between(620, 1_250),
    })),
  ];
}

export function snowstorm(view: Area, unit: number, { snow }: Palette): Particle[] {
  return times(7, (index) => {
    const isGust = index === 0;
    return {
      x: view.left + between(-0.25, 0.7) * view.width,
      y: view.top + between(-0.1, 0.85) * view.height,
      vx: between(9, 17) * unit,
      vy: between(1.4, 4.4) * unit,
      angle: 0.22,
      shape: isGust ? 'streak' : 'dot',
      size: isGust ? unit * between(0.7, 1.6) : unit * between(0.025, 0.08),
      alpha: isGust ? 0.28 : 0.95,
      color: snow,
      life: between(620, 1_250),
    };
  });
}

export function forgetting(at: Point, digits: string[], unit: number, { ink }: Palette) {
  return digits.map((digit, index): Particle => ({
    x: at.x + ((index % 3) - 1) * unit * 0.26,
    y: at.y + (Math.floor(index / 3) - 1) * unit * 0.26,
    vx: between(-1.3, 1.3) * unit,
    vy: -between(0.7, 2.3) * unit,
    drag: 0.7,
    spin: between(-3, 3),
    growth: 0.5,
    shape: 'glyph',
    mark: digit,
    size: unit * 0.24,
    color: ink,
    alpha: 0.9,
    life: between(900, 1_700),
    delay: between(0, 260),
  }));
}

export function coins(at: Point, unit: number, { gold }: Palette, count: number): Particle[] {
  return times(count, () => ({
    ...at,
    vx: between(-2.4, 2.4) * unit,
    vy: -between(3, 6) * unit,
    gravity: unit * 19,
    shape: 'coin',
    size: unit * between(0.1, 0.17),
    color: oneOf(gold),
    life: between(900, 1_300),
  }));
}

export function sparkling(
  at: Point,
  unit: number,
  colors: readonly string[],
  count = 20,
): Particle[] {
  return times(count, () => ({
    ...at,
    ...outward(between(0.8, 4.6) * unit),
    shape: 'star',
    size: unit * between(0.07, 0.2),
    growth: -0.5,
    drag: 2.8,
    spin: between(-4, 4),
    color: oneOf(colors),
    life: between(520, 1_100),
  }));
}

export function twinkle(at: Point, unit: number, colors: readonly string[]): Particle {
  return {
    x: at.x + between(-0.42, 0.42) * unit,
    y: at.y + between(-0.42, 0.42) * unit,
    vy: -unit * 0.35,
    shape: 'star',
    size: unit * between(0.06, 0.13),
    spin: 1.4,
    color: oneOf(colors),
    life: between(620, 1_050),
  };
}

export function rising(area: Area, unit: number, { gold }: Palette): Particle {
  return {
    x: between(area.left, area.left + area.width),
    y: area.top + area.height * between(0.6, 1.02),
    vx: between(-0.2, 0.2) * unit,
    vy: -between(0.8, 2) * unit,
    shape: 'star',
    size: unit * between(0.05, 0.12),
    spin: between(-3, 3),
    color: oneOf(gold),
    life: between(800, 1_500),
  };
}

export function fuse(at: Point, unit: number, { fire }: Palette): Particle {
  return {
    ...at,
    ...outward(between(0.4, 1.7) * unit),
    gravity: unit * 3,
    shape: 'dot',
    size: unit * between(0.016, 0.034),
    color: oneOf(fire.slice(0, 3)),
    life: between(200, 460),
  };
}

export function toppling(from: Point, to: Point, unit: number, { boon }: Palette): Particle[] {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const count = Math.max(3, Math.round(distance / (unit * 0.34)));
  const side = to.x >= from.x ? 1 : -1;
  return times(count, (index) => ({
    x: from.x + ((to.x - from.x) * index) / (count - 1),
    y: from.y + ((to.y - from.y) * index) / (count - 1) + unit * 0.2,
    shape: 'tile',
    size: unit * 0.42,
    spin: side * 4.6,
    color: boon[index % 2]!,
    life: 420,
    delay: index * 58,
  }));
}

export function sweeping(area: Area, unit: number, { boon, isDark }: Palette): Particle[] {
  return times(26, (index) => ({
    x: area.left - unit * 0.4,
    y: area.top + ((index + 0.5) / 26) * area.height,
    vx: (area.width / 0.62) * between(0.96, 1.04),
    shape: 'glow',
    size: unit * 0.62,
    color: boon[1]!,
    alpha: isDark ? 0.34 : 0.5,
    life: 640,
    isLight: isDark,
  }));
}

export function glimmer(at: Point, unit: number, color: string, isDark: boolean): Particle {
  return {
    x: at.x + between(-0.1, 0.1) * unit,
    y: at.y + between(-0.1, 0.1) * unit,
    shape: 'glow',
    size: unit * 0.3,
    growth: -0.8,
    color,
    alpha: 0.6,
    life: 360,
    isLight: isDark,
  };
}

function ember(at: Point, unit: number, fire: readonly string[]): Particle {
  return {
    ...at,
    vx: between(-1.3, 1.3) * unit,
    vy: -between(2, 5) * unit,
    drag: 0.7,
    shape: 'dot',
    size: unit * between(0.018, 0.045),
    color: oneOf(fire.slice(0, 3)),
    life: between(800, 1_700),
  };
}
