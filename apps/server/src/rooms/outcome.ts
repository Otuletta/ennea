import type { Recording } from '@sudoku/model';

import type { Result as MemberResult } from '../accounts/results';
import type { Replica, Result } from './replica';

export function isFinish(result: Result): boolean {
  return (
    result.type === 'applied' &&
    result.deliveries.some(({ events }) => events.some(({ type }) => type === 'finished'))
  );
}

export function resultsOf(code: string, replica: Replica, endedAt: number): MemberResult[] {
  const [view] = replica.seats.taken.flatMap(({ player }) => replica.view(player) ?? []);
  if (view?.stage.type !== 'finished') return [];

  const { roster, stage } = view;
  const { mode, level } = roster.settings;
  const { startsAt } = stage.contest;
  const champions = stage.standings.filter(({ place }) => place === 1).map(({ team }) => team);

  return roster.players.flatMap(({ id, team, presence }) => {
    const member = replica.seats.memberAs(id);
    if (!member) return [];
    const isFilled = hasFilledBoard(replica, id);
    const standing = stage.standings.find((side) => side.team === team);
    const isChampion = champions.length === 1 && champions[0] === team && presence !== 'gone';
    return {
      id: `${code}/${startsAt}/${id}`,
      member,
      mode,
      level,
      won: isChampion && (mode !== 'coop' || isFilled),
      seconds: isFilled ? Math.round((endedAt - startsAt) / 1000) : null,
      points: standing?.points ?? null,
    };
  });
}

export function recordingOf(replica: Replica): Recording | null {
  const [view] = replica.seats.taken.flatMap(({ player }) => replica.view(player) ?? []);
  return view?.roster.access === 'world' ? replica.recording() : null;
}

function hasFilledBoard(replica: Replica, player: number): boolean {
  const stage = replica.view(player)?.stage;
  return stage?.type === 'finished' && stage.contest.board.every(({ kind }) => kind !== 'notes');
}
