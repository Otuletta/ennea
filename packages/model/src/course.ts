import type { Level } from './board';
import type { Technique } from './solver';

export const COURSE: { level: Level; techniques: Technique[] }[] = [
  { level: 'beginner', techniques: ['fullHouse', 'hiddenSingleInBlock'] },
  { level: 'easy', techniques: ['hiddenSingleInLine', 'nakedSingle'] },
  {
    level: 'medium',
    techniques: ['pointing', 'claiming', 'nakedPair', 'hiddenPair', 'nakedTriple'],
  },
  {
    level: 'hard',
    techniques: ['hiddenTriple', 'xWing', 'skyscraper', 'twoStringKite', 'xyWing'],
  },
  {
    level: 'expert',
    techniques: [
      'uniqueRectangle',
      'wWing',
      'xyzWing',
      'bugPlusOne',
      'swordfish',
      'xChain',
      'xyChain',
    ],
  },
  { level: 'master', techniques: ['alternatingChain'] },
];

export const LESSONS: Technique[] = COURSE.flatMap(({ techniques }) => techniques);
export const EXERCISES = 3;
