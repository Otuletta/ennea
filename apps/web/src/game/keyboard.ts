import type { Game } from './game.svelte';

const MOVES: Record<string, [rows: number, columns: number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export function handleKey(event: KeyboardEvent, game: Game): void {
  const command = commandFor(event, game);
  if (!command) return;
  event.preventDefault();
  command();
}

function commandFor(event: KeyboardEvent, game: Game): (() => void) | undefined {
  const { code, shiftKey, altKey } = event;
  const withSystemKey = event.metaKey || event.ctrlKey;
  const isPlaying = game.view.status === 'playing';

  if (altKey || game.isOver) return;
  if (withSystemKey) {
    if (event.key.toLowerCase() !== 'z' || !isPlaying) return;
    return () => (shiftKey ? game.redo() : game.undo());
  }
  if (code === 'KeyP') return () => game.togglePause();
  if (!isPlaying) return;

  const digit = /^(?:Digit|Numpad)([1-9])$/.exec(code)?.[1];
  if (digit) return () => game.enter(Number(digit), shiftKey || game.noting);

  const move = MOVES[code];
  if (move) return () => game.move(...move);

  switch (code) {
    case 'Backspace':
    case 'Delete':
      return () => game.erase();
    case 'KeyN':
      return () => game.toggleNoting();
    case 'KeyH':
      return () => (game.canHint ? game.requestHint() : undefined);
    case 'Escape':
      return game.hinting ? () => game.dismissHint() : undefined;
  }
}
