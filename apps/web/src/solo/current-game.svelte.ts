import { Session, type Level } from '../engine';
import { chosenLevel } from './chosen-level.svelte';
import { SoloGame } from './solo-game.svelte';
import { resumeGame } from './storage';

let current: SoloGame | null = null;

export function currentGame(): SoloGame {
  return current ?? open(resumeGame() ?? Session.start(chosenLevel.current));
}

export function unfinishedGame(): SoloGame | null {
  if (!current) {
    const saved = resumeGame();
    if (saved) open(saved);
  }
  return current && !current.isOver ? current : null;
}

export function startGame(level: Level): void {
  chosenLevel.current = level;
  if (current) current.start(level);
  else open(Session.start(level));
}

function open(session: Session): SoloGame {
  let game!: SoloGame;
  $effect.root(() => {
    game = new SoloGame(session);
  });
  current = game;
  return game;
}
