import type { GameEvent } from '../engine';
import { sound } from './sound.svelte';

type Kind = GameEvent['type'];

export function soundOut(events: readonly GameEvent[]): void {
  const find = <Type extends Kind>(kind: Type) =>
    events.find((event): event is GameEvent & { type: Type } => event.type === kind);
  const has = (...kinds: Kind[]) => events.some(({ type }) => kinds.includes(type));

  const placed = find('placed');
  if (has('mistakeMade')) sound.play('wrong');
  else if (placed && has('won')) sound.play('place', { digit: placed.digit });
  else if (placed && has('houseCompleted', 'digitCompleted')) sound.play('complete', placed);
  else if (placed) {
    sound.play('place', { digit: placed.digit, streak: find('scored')?.award.multiplier });
  } else if (has('erased', 'reverted')) sound.play('erase');
  else if (has('notesChanged', 'reapplied')) sound.play('pencil');

  if (has('won')) sound.play('win', undefined, 0.35);
  if (has('lost')) sound.play('lose', undefined, 0.45);
}
