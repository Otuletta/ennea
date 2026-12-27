import type { PlayerId } from './room';

export type Hazard = 'burn' | 'fog' | 'lock' | 'blackout' | 'bomb' | 'amnesia' | 'thinIce' | 'debt';

export type Boost =
  | 'fever'
  | 'reveal'
  | 'shield'
  | 'spotlight'
  | 'counterattack'
  | 'domino'
  | 'mirror'
  | 'theft'
  | 'wildcard'
  | 'blizzard'
  | 'autoNotes';

export type Trouble =
  | { type: 'burn'; next: number; left: number }
  | { type: 'fog'; block: number; until: number }
  | { type: 'lock'; block: number; until: number }
  | { type: 'blackout'; until: number }
  | { type: 'bomb'; cell: number; until: number }
  | { type: 'thinIce'; until: number }
  | { type: 'debt'; left: number };

export interface Deck {
  hazards: Hazard[];
  boosts: Boost[];
}

export interface HandView {
  player: PlayerId;
  held: Boost | null;
  charge: number;
  needed: number;
  armed: Boost[];
  trouble: Trouble | null;
  frozenUntil: number | null;
  feverUntil: number | null;
  spotlight: number | null;
}

export interface PowersView {
  deck: Deck;
  golden: number | null;
  hands: HandView[];
}
