import { hasSystemKey, playCommand, type Command } from '../play/keyboard';
import type { SoloGame } from './solo-game.svelte';

export function soloCommand(event: KeyboardEvent, game: SoloGame): Command | undefined {
  if (game.isOver) return;
  const isPlaying = game.phase === 'playing';

  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'z') {
    if (!isPlaying) return;
    return () => (event.shiftKey ? game.redo() : game.undo());
  }
  if (hasSystemKey(event)) return;
  if (event.code === 'KeyP') return () => game.togglePause();
  if (!isPlaying) return;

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
