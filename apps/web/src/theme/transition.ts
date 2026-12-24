import { flushSync } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';

export type TransitionKind = 'theme' | 'screen';

let latest: ViewTransition | null = null;

export function transition(kind: TransitionKind, update: () => void): ViewTransition | null {
  if (!document.startViewTransition || prefersReducedMotion.current) {
    update();
    return null;
  }

  const { dataset } = document.documentElement;
  dataset.transition = kind;
  const running = document.startViewTransition(() => {
    update();
    flushSync();
  });
  running.ready.catch(() => undefined);
  latest = running;
  running.finished.finally(() => {
    if (latest === running) delete dataset.transition;
  });
  return running;
}
