import { Session, type Level, type SavedGame } from '../engine';
import { lasting } from '../play/lasting.svelte';
import { LEVELS } from '../text';
import { chosenLevel, chosenLimit } from './preferences.svelte';
import { Shelf } from './shelf';
import { SoloGame } from './solo-game.svelte';

const KEY = 'sudoku.game.v1';

const games = new Map<Level, SoloGame>();

keepApart();

export function currentGame(): SoloGame {
  const level = chosenLevel.current;
  return find(level) ?? begin(level);
}

export function unfinishedGame(level: Level): SoloGame | null {
  const game = find(level);
  return game && !game.isOver ? game : null;
}

export function unfinishedLevels(): Set<Level> {
  return new Set((Object.keys(LEVELS) as Level[]).filter(unfinishedGame));
}

export function startGame(level: Level): void {
  chosenLevel.current = level;
  const game = games.get(level);
  if (game) game.start(level);
  else begin(level);
}

export function playLevel(level: Level): void {
  const waiting = unfinishedGame(level);
  chosenLevel.current = level;
  if (waiting) waiting.resume();
  else startGame(level);
}

function find(level: Level): SoloGame | null {
  const known = games.get(level);
  if (known) return known;
  const saved = shelfOf(level).resume();
  return saved && open(level, saved);
}

function begin(level: Level): SoloGame {
  const game = open(level, Session.start(level, chosenLimit.current));
  game.prepare();
  return game;
}

function open(level: Level, session: Session): SoloGame {
  const game = lasting(() => new SoloGame(session, shelfOf(level)));
  games.set(level, game);
  return game;
}

function shelfOf(level: Level): Shelf {
  return new Shelf(`${KEY}.${level}`);
}

function keepApart(): void {
  const together = localStorage.getItem(KEY);
  if (!together) return;
  const level = levelOf(together);
  if (level) {
    localStorage.setItem(`${KEY}.${level}`, together);
    chosenLevel.current = level;
  }
  localStorage.removeItem(KEY);
}

function levelOf(saved: string): Level | undefined {
  try {
    const { level } = (JSON.parse(saved) as SavedGame).puzzle;
    return level in LEVELS ? level : undefined;
  } catch {
    return undefined;
  }
}
