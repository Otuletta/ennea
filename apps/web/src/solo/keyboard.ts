import { hasSystemKey, type Command } from '../play/keyboard';
import { sessionCommand } from '../play/session-keyboard';
import type { SoloGame } from './solo-game.svelte';

export function soloCommand(event: KeyboardEvent, game: SoloGame): Command | undefined {
  if (event.code === 'KeyP' && !hasSystemKey(event) && !game.isOver) {
    return () => game.togglePause();
  }
  return sessionCommand(event, game);
}
