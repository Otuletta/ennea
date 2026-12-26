import type { Player, PlayerId, Roster, TeamId } from '@sudoku/model';

import { tintOf } from '../ropes/colors';
import { list } from '../text';

export interface Side {
  team: TeamId;
  name: string;
  players: Player[];
  isMine: boolean;
  color: number;
  tint: string;
}

export const OWN_COLOR = 0;
export const OWN_TINT = tintOf(OWN_COLOR);

export class Teams {
  readonly sides: Side[];
  readonly #roster: Roster;
  readonly #you: PlayerId;
  readonly #colors = new Map<PlayerId, number>();

  constructor(roster: Roster, you: PlayerId) {
    this.#roster = roster;
    this.#you = you;
    const mine = roster.players.find(({ id }) => id === you)?.team;
    const teams = [...new Set(roster.players.map(({ team }) => team))].sort((a, b) => a - b);
    const others = teams.filter((team) => team !== mine);
    this.sides = teams.map((team) => {
      const players = roster.players.filter((player) => player.team === team);
      const color = team === mine ? OWN_COLOR : others.indexOf(team) + 1;
      return {
        team,
        name: list(players.map(({ name }) => name)),
        players,
        isMine: team === mine,
        color,
        tint: tintOf(color),
      };
    });
    for (const { players, isMine, color } of this.sides) {
      for (const { id } of players) if (!isMine) this.#colors.set(id, color);
    }
    this.mates.forEach(({ id }, index) => this.#colors.set(id, others.length + index + 1));
    this.#colors.set(you, OWN_COLOR);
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

  colorOfPlayer(id: PlayerId): number {
    return this.#colors.get(id) ?? OWN_COLOR;
  }

  tintOfPlayer(id: PlayerId): string {
    return tintOf(this.colorOfPlayer(id));
  }

  nameOf(id: PlayerId): string {
    return this.#roster.players.find((player) => player.id === id)?.name ?? '';
  }
}
