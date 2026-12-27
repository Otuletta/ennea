import type * as es from '../es';
import { timeOf } from '../formats';
import { count } from './formats';
import { LEVELS, text } from './general';

const cellsOf = (cells: number) => count(cells, 'cell', 'cells');

export const challengeText: typeof es.challengeText = {
  challenge: 'Challenge',
  challengeTip: 'Make a link so that someone else can play against this game.',
  notCreated: 'Could not create it',
  own: 'Your challenge',
  invitation: (level, elapsed) =>
    `${LEVELS[level]}, in ${timeOf(elapsed)}. Send the challenge to anyone. They will play this same board whenever they can.`,
  terms: (level, elapsed) =>
    `${LEVELS[level]}. Untied in ${timeOf(elapsed)}. Same board, and there is only one try.`,
  accept: 'Take the challenge',
  standings: 'Challenge standings',
  seeStandings: 'Standings',
  seeTimes: 'See the times',
  ahead: 'You are ahead',
  place: (place, players) => `Place ${place} of ${players}`,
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
  recording: 'Recording',
  recordingOffer:
    'Nobody else wants this right now. You can keep waiting or race against a recorded game of this level.',
  playRecording: 'Play a recording',

  lead: (cells) => {
    if (cells === 0) return 'You are tied';
    return cells > 0 ? `${cellsOf(cells)} ahead` : `${cellsOf(-cells)} behind`;
  },
  hasFinished: 'Finished',
  won: (margin, name) => `You were ${timeOf(margin)} faster than ${name ?? 'the recording'}.`,
  beaten: (margin, name) => `${name ?? 'The recording'} was ${timeOf(margin)} faster.`,
};
