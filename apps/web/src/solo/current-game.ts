import { Session, type Level } from '../engine';
import { SoloGame } from './solo-game.svelte';
import { resumeGame } from './storage';

const FIRST_LEVEL: Level = 'medium';

let current: SoloGame | null = null;

export function currentGame(): SoloGame {
  current ??= new SoloGame(resumeGame() ?? Session.start(FIRST_LEVEL));
  return current;
}

export function unfinishedGame(): SoloGame | null {
  if (!current) {
    const saved = resumeGame();
    if (saved) current = new SoloGame(saved);
  }
  return current && !current.isOver ? current : null;
}

export function startGame(level: Level): void {
  if (current) current.start(level);
  else current = new SoloGame(Session.start(level));
}
