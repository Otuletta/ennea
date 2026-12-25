import { Session, type Level } from '../engine';
import { lasting } from '../play/lasting.svelte';
import { chosenLevel, chosenLimit } from './preferences.svelte';
import { Shelf } from './shelf';
import { SoloGame } from './solo-game.svelte';

const shelf = new Shelf('sudoku.game.v1');

let current: SoloGame | null = null;

export function currentGame(): SoloGame {
  return current ?? open(shelf.resume() ?? Session.start(chosenLevel.current, chosenLimit.current));
}

export function unfinishedGame(): SoloGame | null {
  if (!current) {
    const saved = shelf.resume();
    if (saved) open(saved);
  }
  return current && !current.isOver ? current : null;
}

export function startGame(level: Level): void {
  chosenLevel.current = level;
  if (current) current.start(level);
  else open(Session.start(level, chosenLimit.current));
}

export function discardGame(): void {
  current = null;
  shelf.forget();
}

function open(session: Session): SoloGame {
  return (current = lasting(() => new SoloGame(session, shelf)));
}
