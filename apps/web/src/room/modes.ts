import type { Mode } from '@sudoku/model';

interface Traits {
  hasRivals: boolean;
  sharesBoard: boolean;
  isDecidedByPoints: boolean;
  mostTeams: number;
}

export const MOST_PLAYERS = 16;
export const MOST_STRANGERS = 8;

const traits = (changes: Partial<Traits> = {}): Traits => ({
  hasRivals: true,
  sharesBoard: false,
  isDecidedByPoints: false,
  mostTeams: MOST_PLAYERS,
  ...changes,
});

export const TRAITS: Record<Mode, Traits> = {
  race: traits(),
  sprint: traits(),
  duel: traits({ isDecidedByPoints: true, mostTeams: 2 }),
  conquest: traits({ sharesBoard: true, isDecidedByPoints: true }),
  lines: traits({ sharesBoard: true }),
  survival: traits(),
  coop: traits({ hasRivals: false, sharesBoard: true, mostTeams: 1 }),
};
