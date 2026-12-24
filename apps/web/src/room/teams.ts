import type { Player, PlayerId, Roster, TeamId } from '@sudoku/model';

import { list } from '../text/lists';

const TINTS = 8;

export interface Side {
  team: TeamId;
  name: string;
  players: Player[];
  isMine: boolean;
  tint: string;
}

export const OWN_TINT = 'var(--ink)';
const tint = (index: number) => `var(--tint-${index % TINTS})`;

export class Teams {
  readonly sides: Side[];
  readonly #roster: Roster;
  readonly #you: PlayerId;

  constructor(roster: Roster, you: PlayerId) {
    this.#roster = roster;
    this.#you = you;
    const mine = roster.players.find(({ id }) => id === you)?.team;
    const teams = [...new Set(roster.players.map(({ team }) => team))].sort((a, b) => a - b);
    this.sides = teams.map((team) => {
      const players = roster.players.filter((player) => player.team === team);
      return {
        team,
        name: list(players.map(({ name }) => name)),
        players,
        isMine: team === mine,
        tint: team === mine ? OWN_TINT : tint(team),
      };
    });
  }

  get mine(): Side | undefined {
    return this.sides.find(({ isMine }) => isMine);
  }

  get mates(): Player[] {
    return this.mine?.players.filter(({ id }) => id !== this.#you) ?? [];
  }

  of(team: TeamId): Side | undefined {
    return this.sides.find((side) => side.team === team);
  }

  tintOfPlayer(id: PlayerId): string {
    if (id === this.#you) return OWN_TINT;
    const player = this.#roster.players.find((candidate) => candidate.id === id);
    if (!player) return OWN_TINT;
    if (player.team !== this.mine?.team) return tint(player.team);
    return tint(this.#roster.players.indexOf(player));
  }

  nameOf(id: PlayerId): string {
    return this.#roster.players.find((player) => player.id === id)?.name ?? '';
  }
}
