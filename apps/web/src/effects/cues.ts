import type { PlayerId } from '@sudoku/model';

import type { IconName } from '../components/icons';

export interface Lost {
  cell: number;
  marks: string[];
}

export type Place = 'board' | 'slot' | { player: PlayerId };

export type Cue =
  | { kind: 'ignite' | 'douse' | 'block' | 'blizzard' }
  | { kind: 'freeze' | 'crack'; cell: number }
  | { kind: 'burn'; lost: Lost[] }
  | { kind: 'explode'; cell: number; lost: Lost[]; isOwn: boolean }
  | { kind: 'forget'; lost: Lost[] }
  | { kind: 'defuse' | 'toll' | 'reveal' | 'wildcard' | 'gold'; cell: number }
  | { kind: 'topple'; from: number; cell: number }
  | { kind: 'use'; icon: IconName }
  | { kind: 'fly'; icon: IconName; from: Place | { cell: number }; to: Place; isHarm: boolean };

export class Cues {
  #listener: ((cue: Cue) => void) | null = null;

  give(cue: Cue): void {
    this.#listener?.(cue);
  }

  listen(listener: (cue: Cue) => void): () => void {
    this.#listener = listener;
    return () => {
      if (this.#listener === listener) this.#listener = null;
    };
  }
}
