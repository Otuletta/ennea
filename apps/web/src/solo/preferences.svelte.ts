import type { Level } from '../engine';
import { LEVELS } from '../text';

export type MistakeLimit = number | null;

export const MISTAKE_LIMITS: readonly MistakeLimit[] = [1, 3, 5, 10, null];

class Preference<Value> {
  readonly #key: string;
  #current = $state() as Value;

  constructor(key: string, options: readonly Value[], first: Value) {
    const saved = options.map(String).indexOf(localStorage.getItem(key) ?? '');
    this.#key = key;
    this.#current = saved < 0 ? first : options[saved]!;
  }

  get current(): Value {
    return this.#current;
  }

  set current(value: Value) {
    this.#current = value;
    localStorage.setItem(this.#key, String(value));
  }
}

export const chosenLevel = new Preference<Level>(
  'sudoku.level',
  Object.keys(LEVELS) as Level[],
  'medium',
);
export const startsWithNotes = new Preference('sudoku.autonotes', [false, true], false);
export const chosenLimit = new Preference<MistakeLimit>('sudoku.mistakes', MISTAKE_LIMITS, 3);
