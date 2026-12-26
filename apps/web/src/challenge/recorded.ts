import type { Race } from '@sudoku/model';

import { lasting } from '../play/lasting.svelte';
import { Shelf } from '../solo/shelf';
import { RacedGame } from './raced-game.svelte';

const RACE_KEY = 'sudoku.recorded.race';
const shelf = new Shelf('sudoku.recorded.game');

let current: RacedGame | null = null;

export function recordedGame(): RacedGame | null {
  const race = current ? null : keptRace();
  if (race) current = open(race);
  return current;
}

export function raceAgainst(race: Race): void {
  shelf.forget();
  localStorage.setItem(RACE_KEY, JSON.stringify(race));
  current = open(race);
}

function open(race: Race): RacedGame {
  return lasting(() => new RacedGame({ name: null, race }, shelf));
}

function keptRace(): Race | null {
  try {
    return JSON.parse(localStorage.getItem(RACE_KEY) ?? 'null');
  } catch {
    return null;
  }
}
