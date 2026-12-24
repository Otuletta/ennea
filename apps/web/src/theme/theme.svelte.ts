import { prefersReducedMotion } from 'svelte/motion';

export type Theme = 'dark' | 'light';

const KEY = 'sudoku.theme';
const GROUND: Record<Theme, string> = { dark: '#05070d', light: '#f7f8f6' };

class ThemeSwitch {
  current = $state<Theme>(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

  constructor() {
    this.#paint();
  }

  toggle(origin: DOMRect): void {
    this.current = this.current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, this.current);

    if (!document.startViewTransition || prefersReducedMotion.current) {
      this.#paint();
      return;
    }
    const transition = document.startViewTransition(() => this.#paint());
    transition.ready.then(() => reveal(origin)).catch(() => undefined);
  }

  #paint(): void {
    document.documentElement.dataset.theme = this.current;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', GROUND[this.current]);
  }
}

function reveal(origin: DOMRect): void {
  const x = origin.x + origin.width / 2;
  const y = origin.y + origin.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  document.documentElement.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    {
      duration: 620,
      easing: 'cubic-bezier(.5, 0, .1, 1)',
      pseudoElement: '::view-transition-new(root)',
    },
  );
}

export const theme = new ThemeSwitch();
