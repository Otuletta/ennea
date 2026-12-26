import type { Recap } from '@sudoku/model';

import type { Track } from '../../replay/track';
import { OWN_COLOR, type Teams } from '../../room/teams';

export function teamTracks({ teams: recaps }: Recap, teams: Teams): Track[] {
  return recaps
    .map(({ team, solves, stalls }) => {
      const side = teams.of(team);
      const name = side?.isMine ? '' : (side?.name ?? '');
      return { id: team, name, color: side?.color ?? OWN_COLOR, solves, stalls };
    })
    .sort((a, b) => Number(b.id === teams.mine?.team) - Number(a.id === teams.mine?.team));
}

export function playerTracks({ teams: recaps }: Recap, teams: Teams): Track[] {
  const [recap] = recaps;
  if (!recap) return [];
  const players = teams.mine?.players ?? [];
  const mates = teams.mates.map(({ id }) => id);
  return players
    .toSorted((a, b) => Number(mates.includes(a.id)) - Number(mates.includes(b.id)))
    .map(({ id }, index) => ({
      id,
      name: '',
      color: teams.colorOfPlayer(id),
      solves: recap.solves.filter(({ player }) => player === id),
      stalls: index === 0 ? recap.stalls : [],
    }));
}
