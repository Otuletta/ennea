import type { Bus, Partials, Spot, Studio } from './studio';

export const MARIMBA: Partials = [
  [1, 1, 0.75],
  [3.984, 0.2, 0.17],
  [9.92, 0.07, 0.05],
];
export const KALIMBA: Partials = [
  [1, 1, 1.25],
  [2.98, 0.07, 0.5],
  [6.27, 0.12, 0.1],
];
export const BOWL: Partials = [
  [1, 1, 4.2],
  [2.002, 0.28, 3.2],
  [2.71, 0.1, 1.6],
  [5.2, 0.03, 0.5],
];
export const GLASS: Partials = [
  [1, 1, 1.9],
  [2.756, 0.2, 0.8],
  [5.404, 0.09, 0.3],
  [8.933, 0.035, 0.12],
];
export const VIBES: Partials = [
  [1, 1, 2.2],
  [4, 0.13, 0.6],
  [10.1, 0.03, 0.1],
];
export const METAL: Partials = [
  [1, 1, 0.5],
  [1.483, 0.8, 0.42],
  [2.137, 0.65, 0.34],
  [3.071, 0.5, 0.26],
  [4.63, 0.34, 0.16],
];
const BLOCK: Partials = [
  [1, 1, 0.09],
  [2.7, 0.45, 0.05],
  [5.2, 0.18, 0.025],
];

export const SCALE = [65, 67, 69, 72, 74, 77, 79, 81, 84] as const;

const REBOUNDS = [
  [0, 1],
  [0.13, 0.42],
  [0.21, 0.18],
] as const;

export const pitchFor = (digit: number) => SCALE[digit - 1]!;

export function note(
  studio: Studio,
  bus: Bus,
  at: number,
  midi: number,
  force = 1,
  spot: Spot = {},
): void {
  studio.strike(bus, at, midi, { partials: MARIMBA, gain: 0.42 * force, ...spot });
  studio.strike(bus, at, midi + 12, { partials: KALIMBA, gain: 0.09 * force, ...spot });
  studio.hiss(bus, at, 0.018, { from: 1700, gain: 0.12 * force, wet: 0.2, ...spot });
}

export function knock(
  studio: Studio,
  at: number,
  midi: number,
  gain: number,
  spot: Spot = {},
): void {
  studio.strike(studio.effects, at, midi, { partials: BLOCK, gain, wet: 0.35, ...spot });
  studio.hiss(studio.effects, at, 0.012, { from: 1300, gain: gain * 0.5, wet: 0.2, ...spot });
}

export function topple(
  studio: Studio,
  at: number,
  midi: number,
  gain: number,
  spot: Spot = {},
): void {
  for (const [after, force] of REBOUNDS) knock(studio, at + after, midi, gain * force, spot);
}
