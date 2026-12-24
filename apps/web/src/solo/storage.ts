import { Session, type SavedGame } from '../engine';

const KEY = 'sudoku.game.v1';

function loadGame(): SavedGame | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function saveGame(game: SavedGame): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(game));
  } catch {
    return;
  }
}

export function forgetGame(): void {
  localStorage.removeItem(KEY);
}

export function resumeGame(): Session | null {
  const saved = loadGame();
  if (!saved) return null;
  try {
    return Session.restore(saved);
  } catch {
    return null;
  }
}
