import type { Level } from '../engine';
import { LEVELS } from '../text/es';

const KEY = 'sudoku.level';
const FIRST: Level = 'medium';

class ChosenLevel {
  #current = $state<Level>(lastChosen() ?? FIRST);

  get current(): Level {
    return this.#current;
  }

  set current(level: Level) {
    this.#current = level;
    localStorage.setItem(KEY, level);
  }
}

function lastChosen(): Level | undefined {
  const saved = localStorage.getItem(KEY);
  return (Object.keys(LEVELS) as Level[]).find((level) => level === saved);
}

export const chosenLevel = new ChosenLevel();
