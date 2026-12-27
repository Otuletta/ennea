import type * as es from '../es';
import { count } from './formats';

export const HAZARDS: typeof es.HAZARDS = {
  burn: { name: 'Burn', detail: 'You lose a digit every 4 s. Get one right to put it out.' },
  fog: { name: 'Fog', detail: 'A block is hidden for 10 s.' },
  lock: { name: 'Lock', detail: 'A block is closed for 15 s.' },
  blackout: { name: 'Blackout', detail: 'Matching digits do not light up for 15 s.' },
  bomb: { name: 'Bomb', detail: 'Solve its cell within 20 s or lose 2 digits.' },
  amnesia: { name: 'Amnesia', detail: 'Your notes in a block are wiped.' },
  thinIce: { name: 'Thin ice', detail: 'Slip again within 20 s and you freeze twice as long.' },
  debt: { name: 'Debt', detail: 'Your next 3 correct digits earn no points.' },
};

export const BOOSTS: typeof es.BOOSTS = {
  fever: { name: 'Fever', detail: 'Your points are worth double for 15 s.' },
  reveal: { name: 'Reveal', detail: 'Places a digit for you.' },
  shield: { name: 'Shield', detail: 'Your next mistake goes unpunished.' },
  spotlight: { name: 'Spotlight', detail: 'Lights up the easiest cell.' },
  counterattack: { name: 'Counterattack', detail: 'Sends a rival a punishment.' },
  domino: { name: 'Domino', detail: 'Your next correct digit places another in its block.' },
  mirror: { name: 'Mirror', detail: 'Sends back the next attack.' },
  theft: { name: 'Theft', detail: 'Takes the power a rival is keeping.' },
  wildcard: { name: 'Wildcard', detail: 'Fills the empty cell you choose.' },
  blizzard: { name: 'Blizzard', detail: 'Freezes all your rivals for 3 s.' },
  autoNotes: { name: 'Auto notes', detail: 'Writes the notes you are missing.' },
};

export const AILMENTS: typeof es.AILMENTS = {
  freeze: 'Frozen',
  burn: HAZARDS.burn.name,
  fog: HAZARDS.fog.name,
  lock: HAZARDS.lock.name,
  blackout: HAZARDS.blackout.name,
  bomb: HAZARDS.bomb.name,
  thinIce: HAZARDS.thinIce.name,
  debt: HAZARDS.debt.name,
};

export const RESCUE: typeof es.RESCUE = {
  name: 'Counterattack',
  detail: 'Frees a teammate from a punishment.',
};

export const powersText: typeof es.powersText = {
  powers: 'Powers',
  on: 'With powers',
  off: 'No powers',
  offDetail: 'A mistake only freezes you for a few seconds.',
  settingDetail: 'A mistake brings a punishment. 8 correct digits in a row earn a power.',
  drawn: 'Each game draws three and three.',
  inThisGame: 'In this game',
  hazards: 'For a mistake',
  boosts: 'For a streak',
  rare: 'The rare ones',
  rareDetail: 'With 16 correct in a row.',
  golden: 'Golden cell',
  goldenDetail: 'Whoever solves it first earns a power.',
  power: 'Power',
  charge: (charge, needed) => `${charge} of ${needed} correct`,
  chargeShort: (charge, needed) => `${charge}/${needed}`,
  use: (name) => `Use ${name}`,
  about: 'See the powers',
  armed: (name) => `${name} is on`,
  armedAlready: 'You already have one on.',
  pickEmptyCell: 'Choose an empty cell first.',
  notedAlready: 'All your cells have notes already.',
  toWhom: 'Who gets it?',
  busy: 'Already has a punishment',
  unharmed: 'Has no punishment',
  emptyHanded: 'Keeps no power',
  keeps: (name) => `Keeps ${name}`,
  nobody: 'There is nobody you can send it to right now.',
  nobodyToHelp: 'Nobody on your team has a punishment right now.',
  shortCounterattack: 'Counter',

  inFever: (seconds) => `Fever ${seconds} s`,
  burning: 'Burn: get one right',
  fogged: (seconds) => `Fog ${seconds} s`,
  locked: (seconds) => `Lock ${seconds} s`,
  dark: (seconds) => `Blackout ${seconds} s`,
  ticking: (seconds) => `Bomb: ${seconds} s`,
  onThinIce: (seconds) => `Thin ice ${seconds} s`,
  inDebt: (left) => `Debt: ${count(left, 'digit', 'digits')}`,

  sentBy: (name) => `From ${name}`,
  bounced: (name) => `${name} sent it back to you.`,
  reflected: (name) => `You send it back to ${name}.`,
  robbed: (name) => `${name} took your power.`,
  blizzardFrom: (name) => `${name}’s blizzard: 3 s without placing digits.`,
  shielded: 'The mistake does not count.',
  goldenGoesTo: (name) => `${name} gets it.`,
  exploded: 'You lose the digits it reached.',
  defused: 'Defused in time.',
  relievedByMate: 'Freed you from the punishment.',
  notedByMate: (name) => `${name} writes the missing notes.`,

  fogCell: 'hidden by the fog',
  lockedCell: 'closed',
  bombCell: 'with a bomb',
  goldenCell: 'golden',
  spotlitCell: 'lit up',
};
