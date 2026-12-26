import { COURSE, LESSONS, type Level, type Technique } from '@sudoku/model';

export function stageOf(lesson: Technique): number {
  return LESSONS.indexOf(lesson) + 1;
}

export function levelOf(lesson: Technique): Level {
  return COURSE.find(({ techniques }) => techniques.includes(lesson))!.level;
}
