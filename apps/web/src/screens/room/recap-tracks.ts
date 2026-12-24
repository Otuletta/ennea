import type { Recap, Solve } from '@sudoku/model';

import type { Track } from '../../replay/replay.svelte';
import { OWN_TINT, type Teams } from '../../room/teams';

export function teamTracks({ teams: recaps }: Recap, teams: Teams): Track[] {
  return recaps
    .map(({ team, solves, stalls }) => {
      const side = teams.of(team);
      const name = side?.isMine ? '' : (side?.name ?? '');
      return { id: team, name, tint: side?.tint ?? OWN_TINT, solves, stalls };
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
      tint: teams.tintOfPlayer(id),
      solves: recap.solves.filter(({ player }) => player === id),
      stalls: index === 0 ? recap.stalls : [],
    }));
}

export function bestMoves({ teams: recaps }: Recap, least: number, most: number): Solve[] {
  return recaps
    .flatMap(({ solves }) => solves)
    .filter(({ award }) => award !== null && award.points >= least)
    .sort((a, b) => b.award!.points - a.award!.points || a.at - b.at)
    .slice(0, most);
}
