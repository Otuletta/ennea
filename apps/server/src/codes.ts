import { randomInt } from 'node:crypto';

export function randomCode(length: number): string {
  return Array.from({ length }, () => randomInt(1, 10)).join('');
}
