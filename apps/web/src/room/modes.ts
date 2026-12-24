import type { Mode } from '@sudoku/model';

interface Traits {
  hasRivals: boolean;
  sharesBoard: boolean;
  paysPoints: boolean;
  mostTeams: number;
}

export const MOST_PLAYERS = 8;

const traits = (changes: Partial<Traits> = {}): Traits => ({
  hasRivals: true,
  sharesBoard: false,
  paysPoints: false,
  mostTeams: MOST_PLAYERS,
  ...changes,
});

export const TRAITS: Record<Mode, Traits> = {
  race: traits(),
  duel: traits({ paysPoints: true, mostTeams: 2 }),
  conquest: traits({ sharesBoard: true, paysPoints: true }),
  lines: traits({ sharesBoard: true }),
  survival: traits(),
  coop: traits({ hasRivals: false, sharesBoard: true, mostTeams: 1 }),
};
