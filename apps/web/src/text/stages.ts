import { LESSONS, type Technique } from '@sudoku/model';

export function stageOf(lesson: Technique): number {
  return LESSONS.indexOf(lesson) + 1;
}
