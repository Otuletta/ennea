import type { Candidate, House } from './board';

export interface Link {
  from: Candidate;
  to: Candidate;
  kind: 'strong' | 'weak';
}

export type Technique =
  | 'fullHouse'
  | 'hiddenSingleInBlock'
  | 'hiddenSingleInLine'
  | 'nakedSingle'
  | 'pointing'
  | 'claiming'
  | 'nakedPair'
  | 'hiddenPair'
  | 'nakedTriple'
  | 'hiddenTriple'
  | 'nakedQuad'
  | 'hiddenQuad'
  | 'xWing'
  | 'skyscraper'
  | 'twoStringKite'
  | 'xyWing'
  | 'uniqueRectangle'
  | 'wWing'
  | 'xyzWing'
  | 'bugPlusOne'
  | 'swordfish'
  | 'xChain'
  | 'xyChain'
  | 'jellyfish'
  | 'alternatingChain';

export interface Award {
  points: number;
  multiplier: number;
  technique: Technique;
}

export interface Step {
  technique: Technique;
  conclusion:
    { type: 'place'; candidates: Candidate } | { type: 'eliminate'; candidates: Candidate[] };
  evidence: { houses: House[]; candidates: Candidate[]; links: Link[] };
}

export interface Progress {
  at: number;
  cell: number;
  digit: number;
  award: Award | null;
}

export interface Stall {
  at: number;
  lasted: number;
  missed: Step;
}
