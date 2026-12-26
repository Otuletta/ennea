import { fetchShownRopes } from '../ropes/images';
import { transition } from './transition';

export type Theme = 'dark' | 'light';

const KEY = 'sudoku.theme';
const GROUND: Record<Theme, string> = { dark: '#293740', light: '#e7f0f4' };

class ThemeSwitch {
  current = $state<Theme>(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
  painted = $state<Theme>(this.current);
  settled = $state<Theme>(this.current);

  constructor() {
    this.#paint();
  }

  async toggle(origin: DOMRect): Promise<void> {
    this.current = this.current === 'dark' ? 'light' : 'dark';
    localStorage.setItem(KEY, this.current);

    aimReveal(origin);
    await fetchShownRopes(this.current);
    await transition('theme', () => this.#paint());
    this.settled = this.current;
  }

  #paint(): void {
    this.painted = this.current;
    document.documentElement.dataset.theme = this.current;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', GROUND[this.current]);
  }
}

function aimReveal(origin: DOMRect): void {
  const x = origin.x + origin.width / 2;
  const y = origin.y + origin.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));

  const { style } = document.documentElement;
  style.setProperty('--reveal-at', `${x}px ${y}px`);
  style.setProperty('--reveal-radius', `${radius}px`);
}

export const theme = new ThemeSwitch();
