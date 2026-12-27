import { ARRIVING, paceOf } from '../effects/writing';
import { columnOf } from '../play/cells';
import { dice, type Partials, type Spot, type Studio } from './studio';
import { BOWL, GLASS, METAL, SCALE, VIBES, knock, note, pitchFor, topple } from './wood';

export interface Standing {
  digit: number;
  tilt: number;
}

type Step = readonly [after: number, degree: number, force: number, pan?: number];

const COIN: Partials = [
  [1, 1, 0.3],
  [2.41, 0.6, 0.2],
  [4.1, 0.3, 0.1],
];
const LYING = 45;
const RUB = 0.24;
const MOST_RUBS = 12;

function ring(studio: Studio, at: number, midi: number, force: number, spot?: Spot): void {
  note(studio, studio.effects, at, midi, force, spot);
}

function steps(studio: Studio, at: number, list: readonly Step[], spot?: Spot): void {
  for (const [after, degree, force, pan = 0] of list) {
    ring(studio, at + after, SCALE[degree]!, force, { pan, ...spot });
  }
}

function crackle(
  studio: Studio,
  at: number,
  seconds: number,
  count: number,
  { low, high, gain }: { low: number; high: number; gain: number },
): void {
  const random = dice(count * 31);
  for (let grain = 0; grain < count; grain += 1) {
    studio.hiss(studio.effects, at + random() ** 1.3 * seconds, 0.008 + random() * 0.028, {
      from: low + random() * (high - low),
      q: 1.2,
      gain: gain * (0.35 + random() * 0.65),
      pan: (random() - 0.5) * 1.4,
      wet: 0.35,
    });
  }
}

function tick(studio: Studio, at: number, gain: number): void {
  knock(studio, at, 86, gain);
}

export const EFFECTS = {
  place(studio: Studio, at: number, { digit, streak = 1 }: { digit: number; streak?: number }) {
    const midi = pitchFor(digit);
    ring(studio, at, midi, 0.95, { wet: 0.7 });
    if (streak >= 2) ring(studio, at + 0.055, midi + 12, 0.34, { pan: 0.3 });
    if (streak >= 3) ring(studio, at + 0.11, midi + 19, 0.24, { pan: -0.3 });
  },
  matePlaces(studio: Studio, at: number, { digit }: { digit: number }) {
    ring(studio, at, pitchFor(digit), 0.26, { pan: 0.35, wet: 1.4 });
  },
  complete(studio: Studio, at: number, { digit }: { digit: number }) {
    ring(studio, at, pitchFor(digit), 0.95, { wet: 0.7 });
    steps(studio, at + 0.1, [
      [0, 0, 0.36, -0.4],
      [0.075, 2, 0.4, -0.2],
      [0.15, 3, 0.44],
      [0.225, 5, 0.48, 0.2],
      [0.3, 7, 0.52, 0.4],
    ]);
  },
  pencil(studio: Studio, at: number, { digit = 5 }: { digit?: number } = {}) {
    studio.hiss(studio.effects, at, 0.035, { from: 4200, to: 2600, q: 1.1, gain: 0.5, wet: 0.2 });
    studio.strike(studio.effects, at, pitchFor(digit) + 12, {
      partials: [[1, 1, 0.12]],
      gain: 0.16,
      wet: 0.4,
    });
  },
  erase(studio: Studio, at: number) {
    const rub = { q: 0.7, gain: 0.5, attack: 0.05, wet: 0.3 };
    studio.hiss(studio.effects, at, 0.17, { from: 1500, to: 4200, ...rub });
  },
  refuse(studio: Studio, at: number) {
    knock(studio, at, 48, 0.16);
  },
  wrong(studio: Studio, at: number) {
    topple(studio, at, 53, 0.34);
  },
  win(studio: Studio, at: number) {
    SCALE.forEach((midi, index) => {
      const spot = { pan: (index - 4) * 0.12 };
      ring(studio, at + index * 0.095, midi, 0.34 + index * 0.025, spot);
    });
    steps(studio, at + 1.05, [
      [0, 0, 0.36],
      [0, 3, 0.36],
      [0, 5, 0.36],
    ]);
    studio.pad(studio.effects, at + 0.8, [53, 60, 69], 1.7, { gain: 0.05, cutoff: 1100 });
  },
  lose(studio: Studio, at: number) {
    [5, 3, 2, 0].forEach((degree, index) => {
      ring(studio, at + 0.12 + index * 0.24, SCALE[degree]! - 12, 0.5 - index * 0.05);
    });
    topple(studio, at + 1.1, 50, 0.2);
  },
  row(studio: Studio, at: number, { standing }: { standing: readonly Standing[] }) {
    standing.forEach(({ digit, tilt }, index) => {
      const when = at + 0.06 + index * 0.045;
      const pan = (index - 4) * 0.14;
      if (Math.abs(tilt) > LYING) topple(studio, when, 50 + digit, 0.2, { pan });
      else ring(studio, when, pitchFor(digit), tilt === 0 ? 0.32 : 0.24, { pan, wet: 0.8 });
    });
  },
  turn(studio: Studio, at: number) {
    knock(studio, at, 81, 0.2);
  },
  count(studio: Studio, at: number) {
    ring(studio, at, SCALE[0], 0.55);
  },
  go(studio: Studio, at: number) {
    steps(studio, at, [
      [0, 0, 0.44],
      [0, 3, 0.44],
      [0, 5, 0.44],
      [0.09, 8, 0.36],
    ]);
  },
  message(studio: Studio, at: number) {
    steps(studio, at, [
      [0, 4, 0.36, 0.25],
      [0.09, 6, 0.36, 0.25],
    ]);
  },
  join(studio: Studio, at: number) {
    steps(studio, at, [
      [0, 0, 0.42],
      [0.11, 3, 0.42],
    ]);
  },

  fly(studio: Studio, at: number) {
    const air = { q: 0.9, gain: 0.16, attack: 0.3, pan: -0.4, toPan: 0.4 };
    studio.hiss(studio.effects, at, 0.72, { from: 500, to: 1900, ...air });
    knock(studio, at + 0.72, 69, 0.14);
  },
  gained(studio: Studio, at: number) {
    EFFECTS.fly(studio, at);
    steps(studio, at + 0.72, [
      [0, 0, 0.36],
      [0.055, 2, 0.38],
      [0.11, 3, 0.4],
      [0.165, 5, 0.42],
      [0.26, 8, 0.46],
    ]);
  },
  freeze(studio: Studio, at: number) {
    [89, 92, 96, 99, 103].forEach((midi, index) => {
      const spot = { pan: (index - 2) * 0.3, wet: 1.2 };
      const chime = { partials: GLASS, gain: 0.085, length: 0.8, ...spot };
      studio.strike(studio.effects, at + index * 0.032, midi, chime);
    });
    const frost = { type: 'highpass', gain: 0.07, attack: 0.02 } as const;
    studio.hiss(studio.effects, at, 0.85, { from: 8500, to: 3200, ...frost });
    crackle(studio, at + 0.12, 0.55, 14, { low: 3500, high: 8000, gain: 0.1 });
  },
  crack(studio: Studio, at: number) {
    const ice = { low: 2400, high: 7200, gain: 0.24 };
    crackle(studio, at + 0.26, 0.12, 8, ice);
    crackle(studio, at + 0.42, 0.14, 11, ice);
    crackle(studio, at + 0.6, 0.2, 16, ice);
    studio.sweep(studio.effects, at + 0.6, 0.3, { from: 190, to: 70, gain: 0.2, wet: 0.5 });
  },
  kindle(studio: Studio, at: number) {
    const flame = { q: 0.6, gain: 0.3, attack: 0.2 };
    studio.hiss(studio.effects, at, 0.8, { from: 300, to: 1200, ...flame });
    crackle(studio, at + 0.1, 0.9, 14, { low: 900, high: 3600, gain: 0.3 });
  },
  burn(studio: Studio, at: number) {
    const flame = { q: 0.6, gain: 0.6, attack: 0.16 };
    studio.hiss(studio.effects, at, 0.7, { from: 300, to: 1700, ...flame });
    const embers = { type: 'lowpass', gain: 0.8, attack: 0.3, wet: 0.3 } as const;
    studio.hiss(studio.effects, at + 0.2, 1.45, { from: 420, to: 260, ...embers });
    crackle(studio, at + 0.15, 1.5, 34, { low: 900, high: 4200, gain: 0.5 });
  },
  douse(studio: Studio, at: number) {
    const steam = { q: 0.6, gain: 0.4, attack: 0.03 };
    studio.hiss(studio.effects, at, 0.8, { from: 4200, to: 700, ...steam });
  },
  fog(studio: Studio, at: number) {
    const air = { q: 1.1, gain: 0.4, attack: 0.9, pan: -0.7, toPan: 0.7 };
    studio.hiss(studio.effects, at, 2.4, { from: 260, to: 620, ...air });
    studio.pad(studio.effects, at, [53, 60], 1.6, { gain: 0.07, cutoff: 520 });
  },
  lock(studio: Studio, at: number) {
    crackle(studio, at, 0.4, 9, { low: 1800, high: 4200, gain: 0.16 });
    studio.strike(studio.effects, at + 0.42, 62, { partials: METAL, gain: 0.09, wet: 0.7 });
    studio.strike(studio.effects, at + 0.45, 69, { partials: METAL, gain: 0.06, wet: 0.7 });
    studio.sweep(studio.effects, at + 0.42, 0.2, { from: 150, to: 55, gain: 0.3, wet: 0.2 });
    knock(studio, at + 0.66, 74, 0.2);
  },
  blackout(studio: Studio, at: number) {
    knock(studio, at, 76, 0.24);
    const falling = { from: 420, to: 60, gain: 0.24, type: 'triangle', wet: 0.5 } as const;
    studio.sweep(studio.effects, at, 0.95, falling);
  },
  bomb(studio: Studio, at: number) {
    const fuse = { type: 'highpass', gain: 0.07, attack: 0.1, wet: 0.3 } as const;
    studio.hiss(studio.effects, at, 1.7, { from: 3800, to: 6000, ...fuse });
    [0, 0.45, 0.85, 1.18, 1.44].forEach((after) => tick(studio, at + after, 0.26));
  },
  explode(studio: Studio, at: number) {
    const boom = { from: 165, to: 34, gain: 0.7, attack: 0.002, wet: 0.35 };
    studio.sweep(studio.effects, at, 1.1, boom);
    const dust = { type: 'lowpass', gain: 0.65, attack: 0.003, wet: 0.7 } as const;
    studio.hiss(studio.effects, at, 1.3, { from: 2200, to: 90, ...dust });
    crackle(studio, at + 0.16, 1.1, 24, { low: 600, high: 3200, gain: 0.2 });
  },
  defuse(studio: Studio, at: number) {
    tick(studio, at, 0.26);
    steps(studio, at + 0.1, [
      [0, 3, 0.44],
      [0.09, 5, 0.44],
    ]);
  },
  forget(studio: Studio, at: number, { rubs }: { rubs: number }) {
    for (let rub = 0; rub < Math.min(rubs, MOST_RUBS); rub += 1) {
      const pan = rub % 2 ? 0.25 : -0.25;
      const felt = { q: 0.7, gain: 0.34, attack: 0.05, wet: 0.3, pan };
      studio.hiss(studio.effects, at + 0.3 + rub * RUB, 0.12, { from: 1300, to: 2600, ...felt });
      studio.hiss(studio.effects, at + 0.42 + rub * RUB, 0.12, { from: 2600, to: 1300, ...felt });
    }
  },
  write(studio: Studio, at: number, { cells }: { cells: number[] }) {
    const pace = paceOf(cells.length);
    cells.forEach((cell, order) => {
      const after = at + ARRIVING + order * pace;
      const pan = (columnOf(cell) / 8 - 0.5) * 0.7;
      const lead = { from: 4300 - (order % 3) * 500, to: 2500, q: 1.1, gain: 0.3, wet: 0.2, pan };
      studio.hiss(studio.effects, after, Math.min(0.05, pace * 0.8), lead);
    });
    const climb = [0, 2, 4, 5, 7, 8];
    climb.forEach((degree, step) => {
      const after = at + ARRIVING + (step / climb.length) * cells.length * pace;
      ring(studio, after, SCALE[degree]!, 0.2 + step * 0.03, { wet: 0.9 });
    });
  },
  thinIce(studio: Studio, at: number) {
    crackle(studio, at, 0.5, 12, { low: 2800, high: 7600, gain: 0.2 });
    studio.sweep(studio.effects, at, 0.9, { from: 1500, to: 520, gain: 0.04, wet: 2 });
  },
  debt(studio: Studio, at: number) {
    [0, 0.12, 0.21].forEach((after, index) => {
      const coin = { partials: COIN, gain: 0.12, wet: 0.6 };
      studio.strike(studio.effects, at + after, 88 - index * 5, coin);
    });
  },
  toll(studio: Studio, at: number) {
    studio.strike(studio.effects, at + 0.05, 91, { partials: COIN, gain: 0.12, wet: 0.7 });
    for (const [after, gain] of [
      [1.05, 0.16],
      [1.19, 0.08],
      [1.28, 0.05],
    ] as const) {
      studio.strike(studio.effects, at + after, 81, { partials: COIN, gain, wet: 0.5 });
    }
    studio.sweep(studio.effects, at + 1.75, 0.5, { from: 520, to: 160, gain: 0.07, wet: 0.8 });
  },
  double(studio: Studio, at: number) {
    steps(studio, at + 0.16, [
      [0, 5, 0.34, -0.3],
      [0.08, 8, 0.4, 0.3],
    ]);
  },
  fever(studio: Studio, at: number) {
    const warmth = { from: 150, to: 520, gain: 0.13, type: 'triangle', attack: 0.2 } as const;
    studio.sweep(studio.effects, at, 0.7, { ...warmth, wet: 0.7 });
    [0, 2, 3, 5, 7, 8].forEach((degree, index) => {
      const spot = { pan: index % 2 ? 0.4 : -0.4 };
      ring(studio, at + 0.1 + index * 0.09, SCALE[degree]!, 0.28 + index * 0.03, spot);
    });
  },
  reveal(studio: Studio, at: number) {
    [5, 7, 8].forEach((degree, index) => {
      ring(studio, at + 0.2 + index * 0.1, SCALE[degree]! + 12, 0.22);
    });
    ring(studio, at + 0.52, SCALE[5], 0.5);
  },
  shield(studio: Studio, at: number) {
    studio.strike(studio.effects, at, 60, { partials: BOWL, gain: 0.2, attack: 0.02, wet: 1 });
    studio.strike(studio.effects, at, 72, { partials: BOWL, gain: 0.1, attack: 0.05, wet: 1.2 });
  },
  mirror(studio: Studio, at: number) {
    [0, 3, 5].forEach((degree, index) => {
      ring(studio, at + index * 0.08, SCALE[degree]!, 0.36, { pan: -0.75 });
      ring(studio, at + 0.62 - index * 0.08, SCALE[degree]!, 0.3, { pan: 0.75, wet: 1.6 });
    });
  },
  blocked(studio: Studio, at: number) {
    knock(studio, at + 0.45, 71, 0.34);
    studio.strike(studio.effects, at + 0.45, 65, { partials: BOWL, gain: 0.2, wet: 1 });
  },
  spotlight(studio: Studio, at: number) {
    knock(studio, at, 74, 0.2);
    studio.strike(studio.effects, at + 0.05, 77, {
      partials: BOWL,
      gain: 0.14,
      attack: 0.06,
      wet: 1.2,
    });
    ring(studio, at + 0.18, SCALE[8], 0.3, { wet: 1.4 });
  },
  shoot(studio: Studio, at: number) {
    const rubber = { from: 130, to: 250, gain: 0.09, type: 'triangle', attack: 0.4 } as const;
    studio.sweep(studio.effects, at + 0.25, 0.68, { ...rubber, wet: 0.2 });
    knock(studio, at + 0.95, 57, 0.4);
    const air = { q: 1.1, gain: 0.3, attack: 0.05, pan: -0.2, toPan: 0.6 };
    studio.hiss(studio.effects, at + 0.95, 0.42, { from: 2600, to: 800, ...air });
  },
  dominoes(studio: Studio, at: number) {
    const PIECES = 9;
    for (let piece = 0; piece < PIECES; piece += 1) {
      const along = piece / (PIECES - 1);
      knock(studio, at + 0.5 + along ** 0.85 * 0.9, 67 + piece * 2, 0.2, {
        pan: along * 1.4 - 0.7,
      });
    }
    ring(studio, at + 1.5, SCALE[5], 0.55);
  },
  theft(studio: Studio, at: number) {
    [0, 1, 2, 3].forEach((step) => knock(studio, at + step * 0.09, 58 + step * 2, 0.16));
    const air = { q: 1.1, gain: 0.24, attack: 0.05, pan: 0.6, toPan: -0.6 };
    studio.hiss(studio.effects, at + 0.38, 0.34, { from: 900, to: 3800, ...air });
  },
  card(studio: Studio, at: number) {
    const paper = { q: 0.8, gain: 0.3, attack: 0.03, wet: 0.3 };
    studio.hiss(studio.effects, at + 0.3, 0.16, { from: 1800, to: 4200, ...paper });
    knock(studio, at + 1.1, 64, 0.2);
    steps(studio, at + 1.12, [
      [0, 2, 0.34],
      [0, 5, 0.34],
      [0, 8, 0.34],
    ]);
  },
  blizzard(studio: Studio, at: number) {
    const gust = { q: 2.2, gain: 0.8, attack: 0.6, pan: -0.9, toPan: 0.9 };
    studio.hiss(studio.effects, at, 2.2, { from: 420, to: 1200, ...gust });
    const draught = { q: 3, gain: 0.45, attack: 0.5, pan: 0.8, toPan: -0.8 };
    studio.hiss(studio.effects, at + 0.3, 1.7, { from: 1700, to: 760, ...draught });
  },
  golden(studio: Studio, at: number) {
    [5, 7, 8].forEach((degree, index) => {
      const chime = { partials: VIBES, gain: 0.17, wet: 1 };
      studio.strike(studio.effects, at + index * 0.12, SCALE[degree]!, chime);
      ring(studio, at + index * 0.12, SCALE[degree]!, 0.24);
    });
  },
};

export type Effect = keyof typeof EFFECTS;
export type Detail<Name extends Effect> = Parameters<(typeof EFFECTS)[Name]>[2];
