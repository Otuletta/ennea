import { EXERCISES, LESSONS, type Technique } from '@sudoku/model';

import type * as es from '../es';
import { levelOf, stageOf } from '../stages';
import { LEVELS } from './general';
import { techniqueName } from './lessons';

const SUMMARIES: Partial<Record<Technique, string>> = {
  fullHouse: 'A row, column or block is missing a single digit.',
  hiddenSingleInBlock: 'In a block, a digit fits in only one cell.',
  hiddenSingleInLine: 'In a row or column, a digit fits in only one cell.',
  nakedSingle: 'Only one digit is still possible in a cell.',
  pointing: 'In a block, a digit fits only along one line, so the rest of the line loses it.',
  claiming: 'In a line, a digit fits only inside one block, so the rest of the block loses it.',
  nakedPair: 'Two cells share two digits, so the others lose them.',
  hiddenPair: 'Two digits fit only in two cells: nothing else goes there.',
  nakedTriple: 'Three cells share three digits, so the others lose them.',
  hiddenTriple: 'Three digits fit only in three cells: nothing else goes there.',
  xWing: 'In two rows, a digit fits only in the same two columns, or the other way around.',
  skyscraper: 'Two lines with two places for a digit, joined at one end.',
  twoStringKite: 'A row and a column with two places for a digit, joined by a block.',
  xyWing: 'Three cells with two options each, joined by the middle one.',
  uniqueRectangle: 'Four corners that cannot be left with the same two digits.',
  wWing: 'Two cells with the same options, joined by one of their digits.',
  xyzWing: 'Like the XY-Wing, but the middle cell has three options.',
  bugPlusOne: 'Every open cell has two options, except one.',
  swordfish: 'Like the X-Wing, but with three rows and three columns.',
  xChain: 'A chain that joins the places of a single digit.',
  xyChain: 'A chain that joins cells with two options.',
  alternatingChain: 'A chain that changes both cell and digit.',
};

const LONGER_NAMES: Partial<Record<Technique, string>> = {
  hiddenSingleInBlock: 'Hidden single in a block',
  hiddenSingleInLine: 'Hidden single in a line',
};

const total = LESSONS.length;

export const courseText: typeof es.courseText = {
  learn: 'Learn',
  title: 'Path',
  progress: (learnt) =>
    learnt === total
      ? `You know all ${total} techniques.`
      : `You know ${learnt} of ${total} techniques.`,
  howItWorks: 'Each stage teaches one technique and opens the next.',
  goal: (isWon) => (isWon ? 'Path complete' : 'End of the path'),

  name: (lesson) => LONGER_NAMES[lesson] ?? techniqueName(lesson),
  summary: (lesson) => SUMMARIES[lesson] ?? '',
  stage: (lesson) =>
    `Stage ${stageOf(lesson)} of ${total}, ${LEVELS[levelOf(lesson)].toLowerCase()}`,
  state: (lesson, isLearnt, isOpen) => {
    const state = isLearnt ? 'learned' : isOpen ? 'open' : 'locked';
    return `Stage ${stageOf(lesson)}, ${courseText.name(lesson)}, ${state}`;
  },

  start: (stage) => `Start stage ${stage}`,
  repeat: (stage) => `Repeat stage ${stage}`,
  locked: (stage) => `Finish stage ${stage - 1} first`,

  example: 'Look',
  count: (proven) => `${proven}/${EXERCISES}`,
  task: 'Use it to place a digit.',
  skip: 'I know it',
  practice: 'Practice',
  another: 'Try another',
  explain: 'See how',
  onward: 'Next',
  nextStage: 'Next stage',

  exampleSeen: { title: 'Your turn', body: `Find ${EXERCISES} without help.` },
  hintSeen: { title: 'That is how', body: 'With a hint it does not count. Try another.' },
  missed: { title: 'Not there', body: 'See how it goes or try another.' },
  strayed: { title: 'Almost', body: 'It is right, but it takes another technique.' },
  proven: (proven) => ({ title: 'That is it', body: `${proven} of ${EXERCISES} done.` }),
  learnt: (lesson) => ({
    title: 'Learned',
    body:
      stageOf(lesson) === total
        ? 'That was the last one. You have finished the path.'
        : `Stage ${stageOf(lesson) + 1} is open.`,
  }),
};
