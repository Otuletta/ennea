import { LONGEST_NAME, type Level } from '@sudoku/model';

const LEVELS: Level[] = ['beginner', 'easy', 'medium', 'hard', 'expert', 'master'];
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export function isLevel(value: unknown): value is Level {
  return LEVELS.includes(value as Level);
}

export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID.test(value);
}

export function isCount(value: unknown, most: number): value is number {
  return Number.isInteger(value) && Number(value) >= 0 && Number(value) <= most;
}

export function tidyName(name: string): string {
  return name
    .replace(/\p{Cc}+/gu, ' ')
    .trim()
    .slice(0, LONGEST_NAME);
}
