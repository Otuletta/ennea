import type * as es from '../es';
import { duration, timeOf } from '../formats';
import { count } from './formats';
import { LEVELS, text } from './general';

const cellsOf = (cells: number) => count(cells, 'cell', 'cells');

const ORDINALS = [
  'First',
  'Second',
  'Third',
  'Fourth',
  'Fifth',
  'Sixth',
  'Seventh',
  'Eighth',
  'Ninth',
];

export const challengeText: typeof es.challengeText = {
  challenge: 'Challenge',
  challengeTip: 'Make a link so that someone else can play against this game.',
  notCreated: 'Could not create it',
  own: 'Your challenge',
  invitation: 'Send it to anyone. They will play this same board.',
  terms: 'This is their time. Same board, and there is only one try.',
  shareIt: 'Share challenge',
  times: 'Times',
  onlyOnce: 'Same board, and there is only one try.',
  accept: 'Take the challenge',
  standings: 'Challenge standings',
  seeStandings: 'Standings',
  seeTimes: 'See the times',
  place: (place) => ORDINALS[place - 1] ?? `Place ${place}`,
  before: (margin, name) => `${duration(margin)} ahead of ${name}.`,
  behind: (margin, name) => `${duration(margin)} behind ${name}.`,
  alone: 'Nobody else has finished it yet.',
  unsent: 'Your result will be sent when the connection is back.',
  opening: 'Opening the challenge',
  missing: { title: 'This challenge does not exist', body: 'It may have expired. Check the link.' },
  failed: { title: 'Could not open it', body: 'Check your connection and try again.' },
  tryAgain: 'Try again',
  runDetail: ({ isWon, mistakes, hints, solved }, total) =>
    isWon ? text.summary(mistakes, hints) : `Not finished, ${text.progress(solved, total)}`,
  share: (level, elapsed) =>
    `I challenge you on Enneada: ${LEVELS[level].toLowerCase()} sudoku in ${timeOf(elapsed)}. Can you beat me?`,

  against: (name) => (name ? `${name}’s challenge` : 'Against a recording'),
  versus: (name) => (name ? `${name}’s challenge` : 'against a recording'),
  recording: 'Recording',
  playRecording: 'Play a recording',

  lead: (cells) => {
    if (cells === 0) return 'You are tied';
    return cells > 0 ? `${cellsOf(cells)} ahead` : `${cellsOf(-cells)} behind`;
  },
  hasFinished: 'Finished',
  won: (margin, name) => `You were ${timeOf(margin)} faster than ${name ?? 'the recording'}.`,
  beaten: (margin, name) => `${name ?? 'The recording'} was ${timeOf(margin)} faster.`,
};
