import { columnOf, rowOf } from '../play/cells';

export const ARRIVING = 0.3;
const PASS = 2;
const LANDING = 0.6;

export const WRITING = ARRIVING + PASS + LANDING;

export const paceOf = (count: number) => PASS / Math.max(27, count);

const alongRow = (cell: number) => (rowOf(cell) % 2 === 0 ? columnOf(cell) : -columnOf(cell));

export function writtenAt(cells: readonly number[]): Map<number, number> {
  const path = cells.toSorted((a, b) => rowOf(a) - rowOf(b) || alongRow(a) - alongRow(b));
  return new Map(path.map((cell, order) => [cell, ARRIVING + order * paceOf(path.length)]));
}
