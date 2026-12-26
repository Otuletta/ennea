import { COLORS } from '../ropes/colors';

export function colorOf(id: string): number {
  return [...id].reduce((total, letter) => total + letter.charCodeAt(0), 0) % COLORS;
}
