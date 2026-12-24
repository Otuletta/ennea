import { flushSync } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';

export type TransitionKind = 'theme' | 'screen';

let latest: ViewTransition | null = null;

export function transition(kind: TransitionKind, update: () => void): Promise<void> {
  if (!document.startViewTransition || prefersReducedMotion.current) {
    update();
    return Promise.resolve();
  }

  const { dataset } = document.documentElement;
  dataset.transition = kind;
  const running = document.startViewTransition(() => {
    update();
    flushSync();
  });
  running.ready.catch(() => undefined);
  latest = running;
  return running.finished.finally(() => {
    if (latest === running) delete dataset.transition;
  });
}
