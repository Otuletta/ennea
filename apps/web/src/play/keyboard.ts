import type { Play } from './play.svelte';

export type Command = () => void;

export interface Shortcut {
  keys: string;
  shown: string;
}

const COMMAND = /Mac|iPad|iPhone/.test(navigator.platform)
  ? { key: 'Meta', shown: '⌘' }
  : { key: 'Control', shown: 'Ctrl ' };

export const hasKeyboard = matchMedia('(hover: hover) and (pointer: fine)').matches;

export const SHORTCUTS = {
  hint: { keys: 'H', shown: 'H' },
  notes: { keys: 'N', shown: 'N' },
  autoNotes: { keys: 'Shift+N', shown: '⇧N' },
  chat: { keys: 'C', shown: 'C' },
  power: { keys: 'P', shown: 'P' },
  ping: { keys: 'Space', shown: '␣' },
  erase: { keys: 'Backspace', shown: '⌫' },
  undo: { keys: `${COMMAND.key}+Z`, shown: `${COMMAND.shown}Z` },
  redo: { keys: `Shift+${COMMAND.key}+Z`, shown: `⇧${COMMAND.shown}Z` },
} satisfies Record<string, Shortcut>;

export const tipOf = (label: string, shortcut?: Shortcut) =>
  shortcut ? `${label} (${shortcut.shown})` : label;

const MOVES: Record<string, [rows: number, columns: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export const hasSystemKey = (event: KeyboardEvent) =>
  event.metaKey || event.ctrlKey || event.altKey;

function isForControl({ target, code }: KeyboardEvent): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const pressesButton = code === 'Space' && target.closest('dialog, [role="dialog"]') !== null;
  return target.matches('input, textarea') || pressesButton;
}

export function runKey(event: KeyboardEvent, command: Command | undefined): void {
  if (!command || isForControl(event)) return;
  event.preventDefault();
  command();
}

export function playCommand(event: KeyboardEvent, play: Play): Command | undefined {
  if (hasSystemKey(event) || play.phase !== 'playing') return;

  const digit = /^(?:Digit|Numpad)([1-9])$/.exec(event.code)?.[1];
  if (digit) return () => play.enter(Number(digit), event.shiftKey || play.noting);

  const move = MOVES[event.code];
  if (move) return () => play.move(...move);
  if (event.code === 'KeyN') {
    return () => (event.shiftKey ? play.fillNotes() : play.toggleNoting());
  }
}
