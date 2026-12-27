import { backOut, cubicIn, cubicOut } from 'svelte/easing';
import { prefersReducedMotion } from 'svelte/motion';
import type { TransitionConfig } from 'svelte/transition';

interface Timing {
  delay?: number;
  duration?: number;
}

interface Climb extends Timing {
  distance?: number;
}

export function land(_: Element, { delay = 0, duration = 460 }: Timing = {}): TransitionConfig {
  return {
    ...pace(delay, duration),
    css: (t) =>
      `opacity: ${cubicOut(t)}; transform: scale(${0.4 + 0.6 * backOut(t)}); filter: blur(${(1 - cubicOut(t)) * 6}px)`,
  };
}

export function dissolve(_: Element, { delay = 0, duration = 220 }: Timing = {}): TransitionConfig {
  return {
    ...pace(delay, duration),
    easing: cubicIn,
    css: (t, u) => `opacity: ${t}; transform: scale(${1 + u * 0.25}); filter: blur(${u * 6}px)`,
  };
}

export function rise(
  _: Element,
  { delay = 0, duration = 380, distance = 14 }: Climb = {},
): TransitionConfig {
  return {
    ...pace(delay, duration),
    easing: cubicOut,
    css: (t, u) => `opacity: ${t}; transform: translateY(calc(${u * distance} * var(--u)))`,
  };
}

export function unfold(_: Element, { delay = 0, duration = 260 }: Timing = {}): TransitionConfig {
  return {
    ...pace(delay, duration),
    easing: cubicOut,
    css: (t, u) =>
      `opacity: ${t}; transform: translateY(calc(${u * -10} * var(--u))) scale(${1 - u * 0.04})`,
  };
}

function pace(delay: number, duration: number): TransitionConfig {
  return prefersReducedMotion.current ? { delay: 0, duration: 0 } : { delay, duration };
}
