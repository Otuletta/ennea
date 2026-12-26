import { Session, type Level } from '../engine';
import { lasting } from '../play/lasting.svelte';
import { chosenLevel, chosenLimit } from './preferences.svelte';
import { Shelf } from './shelf';
import { SoloGame } from './solo-game.svelte';

const shelf = new Shelf('sudoku.game.v1');

let current: SoloGame | null = null;

export function currentGame(): SoloGame {
  if (current) return current;
  const saved = shelf.resume();
  return saved ? open(saved) : begin(chosenLevel.current);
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
  else begin(level);
}

export function discardGame(): void {
  current = null;
  shelf.forget();
}

function begin(level: Level): SoloGame {
  const game = open(Session.start(level, chosenLimit.current));
  game.prepare();
  return game;
}

function open(session: Session): SoloGame {
  return (current = lasting(() => new SoloGame(session, shelf)));
}
