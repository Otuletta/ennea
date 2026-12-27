export const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));

export function smooth(from: number, to: number, value: number): number {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export const mix = (from: number, to: number, t: number) => from + (to - from) * t;
export const easeOut = (value: number) => 1 - (1 - clamp(value)) ** 3;
export const easeIn = (value: number) => clamp(value) ** 3;

export function spring(value: number): number {
  const t = clamp(value) - 1;
  return 1 + 2.4 * t ** 3 + 1.4 * t ** 2;
}

export function bounce(value: number): number {
  const t = clamp(value);
  if (t < 0.55) return (t / 0.55) ** 2;
  if (t < 0.82) return 1 - 0.14 * (1 - ((t - 0.685) / 0.135) ** 2);
  return 1 - 0.035 * (1 - ((t - 0.91) / 0.09) ** 2);
}

export function wobble(value: number, lasts: number, speed: number): number {
  return value > 0 && value < lasts ? Math.sin(value * speed) * (1 - value / lasts) : 0;
}

export function scatter(seed: number): number {
  const wave = Math.sin(seed * 127.1 + 11.7) * 43_758.5453;
  return wave - Math.floor(wave);
}
