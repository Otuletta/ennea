import { LONGEST_NAME } from '@sudoku/model';

import { tidy } from '../text/tidy';
import { randomUuid } from './uuid';

const NAME_KEY = 'sudoku.name';
const seatKey = (code: string) => `sudoku.seat.${code}`;

class Identity {
  #name = $state(tidy(localStorage.getItem(NAME_KEY) ?? ''));

  get name(): string {
    return this.#name;
  }

  set name(name: string) {
    this.#name = tidy(name).slice(0, LONGEST_NAME);
    localStorage.setItem(NAME_KEY, this.#name);
  }
}

export const identity = new Identity();

export interface Seat {
  token: string;
  previous: string | null;
}

export function seatIn(code: string): Seat {
  const key = seatKey(code);
  const previous = localStorage.getItem(key);
  const token = sessionStorage.getItem(key) ?? randomUuid();
  sessionStorage.setItem(key, token);
  localStorage.setItem(key, token);
  return { token, previous: previous === token ? null : previous };
}

export function forgetSeat(code: string): void {
  sessionStorage.removeItem(seatKey(code));
  localStorage.removeItem(seatKey(code));
}
