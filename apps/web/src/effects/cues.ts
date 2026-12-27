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
  | { kind: 'write'; cells: number[] }
  | { kind: 'explode'; cell: number; lost: Lost[]; isOwn: boolean }
  | { kind: 'wildcard'; cell: number; mark: string }
  | { kind: 'topple'; from: number; cell: number }
  | { kind: 'block'; by: 'shield' | 'mirror' }
  | { kind: 'use'; power: Boost }
  | { kind: 'strike'; hazard: Hazard; from: 'nobody' | 'rival' | 'you' }
  | {
      kind: 'fly';
      power: Boost | Hazard;
      from: Place | { cell: number };
      to: Place;
      isShot?: boolean;
    };

export class Cues {
  readonly #listeners = new Set<(cue: Cue) => void>();

  give(cue: Cue): void {
    for (const listen of this.#listeners) listen(cue);
  }

  listen(listener: (cue: Cue) => void): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }
}
