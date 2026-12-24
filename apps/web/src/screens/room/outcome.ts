import type { Standing } from '@sudoku/model';

import type { Match } from '../../room/match.svelte';
import type { Room } from '../../room/room.svelte';
import { text } from '../../text/es';

export function describeOutcome(room: Room, match: Match, standings: Standing[]): string {
  if (room.mode === 'coop') return match.remaining === 0 ? text.coopVictory : text.coopAbandoned;

  const [first, second] = standings;
  const winner = room.teams.of(first?.team ?? -1);
  if (!winner || second?.place === 1) return text.tie;

  const isGroup = winner.players.length > 1;
  if (winner.isMine) return isGroup ? text.teamVictory : text.victory;
  return isGroup ? text.teamDefeat(winner.name) : text.defeat(winner.name);
}
