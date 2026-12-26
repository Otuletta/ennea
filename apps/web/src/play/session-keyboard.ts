import { hasSystemKey, playCommand, type Command } from './keyboard';
import type { SessionGame } from './session-game.svelte';

export function sessionCommand(event: KeyboardEvent, game: SessionGame): Command | undefined {
  if (game.phase !== 'playing') return;
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
    return () => (event.shiftKey ? game.redo() : game.undo());
  }
  if (hasSystemKey(event)) return;

  switch (event.code) {
    case 'Backspace':
    case 'Delete':
      return () => game.erase();
    case 'KeyH':
      return game.canHint ? () => game.requestHint() : undefined;
    case 'Escape':
      return game.hinting ? () => game.dismissHint() : undefined;
    default:
      return playCommand(event, game);
  }
}
