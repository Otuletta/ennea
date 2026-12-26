export const COLORS = 16;

export const tintOf = (color: number) => `var(--tint-${color % COLORS})`;
export const penOf = (color: number) => `var(--pen-${color % COLORS})`;
export const washOf = (color: number) =>
  `color-mix(in srgb, var(--cell), ${tintOf(color)} var(--wash-strength))`;
