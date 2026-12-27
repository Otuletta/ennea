import type { Boost, Hazard } from '@sudoku/model';

import type { Cue, Cues } from '../effects/cues';
import type { Effect } from './effects';
import { sound } from './sound.svelte';

const FLIGHT = 0.72;
const SHOT = 0.95;
const HIT = 0.45;

const STRIKES = {
  burn: 'kindle',
  fog: 'fog',
  lock: 'lock',
  blackout: 'blackout',
  bomb: 'bomb',
  amnesia: null,
  thinIce: 'thinIce',
  debt: 'debt',
} as const satisfies Record<Hazard, Effect | null>;

const USES = {
  fever: 'fever',
  reveal: null,
  shield: 'shield',
  spotlight: 'spotlight',
  counterattack: null,
  domino: 'turn',
  mirror: 'mirror',
  theft: 'theft',
  wildcard: null,
  blizzard: null,
  autoNotes: null,
} as const satisfies Record<Boost, Effect | null>;

const ARRIVES = { nobody: 0, rival: FLIGHT, you: SHOT + FLIGHT };

export function hearPowers(cues: Cues): () => void {
  return cues.listen(hear);
}

function hear(cue: Cue): void {
  switch (cue.kind) {
    case 'freeze':
    case 'crack':
    case 'douse':
    case 'defuse':
    case 'toll':
    case 'reveal':
    case 'double':
    case 'blizzard':
    case 'burn':
    case 'explode':
      sound.play(cue.kind);
      break;
    case 'gold':
      sound.play('golden');
      break;
    case 'forget':
      sound.play('forget', { rubs: cue.lost.length });
      break;
    case 'write':
      sound.play('write', { cells: cue.cells });
      break;
    case 'wildcard':
      sound.play('card');
      break;
    case 'topple':
      sound.play('dominoes');
      break;
    case 'block':
      sound.play('blocked');
      if (cue.by === 'mirror') sound.play('mirror', undefined, HIT);
      break;
    case 'use': {
      const use = USES[cue.power];
      if (use) sound.play(use);
      break;
    }
    case 'strike': {
      const strike = STRIKES[cue.hazard];
      if (strike) sound.play(strike, undefined, ARRIVES[cue.from]);
      break;
    }
    case 'fly':
      if (cue.isShot) sound.play('shoot');
      else if (cue.to === 'slot') sound.play('gained');
      else if (cue.from === 'slot') sound.play('theft');
      else sound.play('fly');
      break;
  }
}
