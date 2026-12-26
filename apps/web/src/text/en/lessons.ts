import type { Step, Technique } from '../../engine';
import type * as es from '../es';
import { bridge, houseOf, placed, reasons, removed } from '../steps';
import { list } from './formats';

type Lesson = (step: Step) => string;

const TECHNIQUE_NAMES: Record<Technique, string> = {
  fullHouse: 'Full house',
  hiddenSingleInBlock: 'Hidden single',
  hiddenSingleInLine: 'Hidden single',
  nakedSingle: 'Naked single',
  pointing: 'Pointing',
  claiming: 'Claiming',
  nakedPair: 'Naked pair',
  nakedTriple: 'Naked triple',
  nakedQuad: 'Naked quad',
  hiddenPair: 'Hidden pair',
  hiddenTriple: 'Hidden triple',
  hiddenQuad: 'Hidden quad',
  xWing: 'X-Wing',
  swordfish: 'Swordfish',
  jellyfish: 'Jellyfish',
  skyscraper: 'Skyscraper',
  twoStringKite: 'Two-string kite',
  xyWing: 'XY-Wing',
  xyzWing: 'XYZ-Wing',
  wWing: 'W-Wing',
  uniqueRectangle: 'Unique rectangle',
  bugPlusOne: 'Odd one out',
  xChain: 'X-Chain',
  xyChain: 'XY-Chain',
  alternatingChain: 'Alternating chain',
};

const LESSONS: Record<Technique, Lesson> = {
  fullHouse: (step) => `Only the ${placed(step)} is missing in ${house(step)}.`,
  hiddenSingleInBlock: (step) => `In this block, the ${placed(step)} fits only here.`,
  hiddenSingleInLine: (step) => `In ${house(step)}, the ${placed(step)} fits only here.`,
  nakedSingle: (step) => `With the others ruled out, only the ${placed(step)} can go here.`,
  pointing: (step) =>
    `In the block, the ${list(reasons(step))} fits only along one line. The rest of that line loses it.`,
  claiming: (step) =>
    `In ${house(step)}, the ${list(reasons(step))} fits only inside one block. The rest of the block loses it.`,
  nakedPair: (step) => shared(step, 'two'),
  nakedTriple: (step) => shared(step, 'three'),
  nakedQuad: (step) => shared(step, 'four'),
  hiddenPair: (step) => reserved(step, 'two'),
  hiddenTriple: (step) => reserved(step, 'three'),
  hiddenQuad: (step) => reserved(step, 'four'),
  xWing: (step) => fish(step, 'two'),
  swordfish: (step) => fish(step, 'three'),
  jellyfish: (step) => fish(step, 'four'),
  skyscraper: (step) =>
    `The ${list(reasons(step))} has two places in each marked line, and two of them see each other. At least one of the other two holds it: whatever both see loses it.`,
  twoStringKite: (step) =>
    `The ${list(reasons(step))} has two places in the row and two in the column, and a block joins them. One of the ends holds it: whatever both see loses it.`,
  xyWing: (step) =>
    `Each marked cell has two options. Whatever the middle one turns out to be, one of the other two will be the ${list(removed(step))}.`,
  xyzWing: (step) =>
    `One of the three marked cells will be the ${list(removed(step))}. Whatever all three see loses it.`,
  wWing: (step) =>
    `The two matching cells cannot both be the ${list(bridge(step))}. One of them will be the ${list(removed(step))}.`,
  uniqueRectangle: () =>
    'If the four corners were left with the same two digits, there would be two solutions. This sudoku has only one.',
  bugPlusOne: (step) =>
    `Every open cell has two options except this one. For there to be a single solution, the ${placed(step)} goes here.`,
  xChain: (step) =>
    `Follow the line: if one end is not ${list(reasons(step))}, the other one is. Whatever both see loses it.`,
  xyChain: (step) =>
    `Follow the line: one of the two ends will be the ${list(removed(step))}. Whatever both see loses it.`,
  alternatingChain: () =>
    'Follow the line: one of the two ends is true. Whatever clashes with both is ruled out.',
};

export const explain: typeof es.explain = (hint) => {
  switch (hint.type) {
    case 'fixMistakes':
      return hint.cells.length === 1
        ? { title: 'There is a mistake', body: 'This digit does not go here.', action: 'Erase it' }
        : {
            title: 'There are mistakes',
            body: 'These digits do not go here.',
            action: 'Erase them',
          };
    case 'reveal':
      return {
        title: 'No shortcut',
        body: 'No known technique solves this position. Here is a digit.',
        action: `Place the ${hint.candidate.digit}`,
      };
    case 'deduce':
      return {
        title: TECHNIQUE_NAMES[hint.step.technique],
        body: LESSONS[hint.step.technique](hint.step),
        action: actionFor(hint.step),
      };
  }
};

export const techniqueName: typeof es.techniqueName = (technique) => TECHNIQUE_NAMES[technique];

function shared(step: Step, amount: string): string {
  return `These ${amount} cells share ${eachReason(step)}. The others in the area lose them.`;
}

function reserved(step: Step, amount: string): string {
  return `These ${amount} cells hold ${eachReason(step)}, which fit nowhere else. No other digit goes there.`;
}

function fish(step: Step, amount: string): string {
  const isInRows = houseOf(step).kind === 'row';
  const [bases, covers] = isInRows ? ['rows', 'columns'] : ['columns', 'rows'];
  return `In ${amount} ${bases}, the ${list(reasons(step))} fits only in the same ${amount} ${covers}. The rest of those ${covers} loses it.`;
}

function house(step: Step): string {
  const { kind, index } = houseOf(step);
  return kind === 'block' ? 'this block' : `${kind} ${index + 1}`;
}

function eachReason(step: Step): string {
  return list(reasons(step).map((digit) => `the ${digit}`));
}

function actionFor({ conclusion }: Step): string {
  if (conclusion.type === 'place') return `Place the ${conclusion.candidates.digit}`;
  return conclusion.candidates.length === 1 ? 'Rule it out' : 'Rule them out';
}
