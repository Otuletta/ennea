import type { Boost, Hazard, PlayerId } from '@sudoku/model';

export interface Lost {
  cell: number;
  marks: string[];
}

export type Place = 'board' | 'slot' | { player: PlayerId };

export type Cue =
  | { kind: 'douse' | 'blizzard' }
  | { kind: 'freeze' | 'crack' | 'defuse' | 'toll' | 'reveal' | 'gold' | 'double'; cell: number }
  | { kind: 'burn' | 'forget'; lost: Lost[] }
  | { kind: 'explode'; cell: number; lost: Lost[]; isOwn: boolean }
  | { kind: 'wildcard'; cell: number; mark: string }
  | { kind: 'topple'; from: number; cell: number }
  | { kind: 'block'; by: 'shield' | 'mirror' }
  | { kind: 'use'; power: Boost }
  | {
      kind: 'fly';
      power: Boost | Hazard;
      from: Place | { cell: number };
      to: Place;
      isShot?: boolean;
    };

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
