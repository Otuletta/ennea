import { createSubscriber } from 'svelte/reactivity';

import { today } from './calendar';

const MINUTE = 60_000;

const follow = createSubscriber((update) => {
  const timer = setInterval(update, MINUTE);
  document.addEventListener('visibilitychange', update);
  return () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', update);
  };
});

export function currentDay(): number {
  follow();
  return today();
}
