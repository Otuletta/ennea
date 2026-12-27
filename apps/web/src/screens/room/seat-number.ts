import { boxOf } from '../../components/figures';

export const FIGURE_SIZE = 100;

const GAP = 2;
const PAIR_SCALE = 0.74;

export interface SeatNumber {
  glyphs: { digit: string; x: number }[];
  baseline: number;
  scale: number;
  width: number;
  height: number;
}

export function seatNumber(number: number): SeatNumber {
  const digits = [...String(number)];
  const boxes = digits.map((digit) => boxOf(Number(digit)));
  const unit = FIGURE_SIZE / 1000;
  const scale = digits.length > 1 ? PAIR_SCALE : 1;
  let end = 0;
  const starts = boxes.map(({ left, right }) => {
    const start = end + left * unit;
    end += (left + right) * unit + GAP;
    return start;
  });
  const width = end - GAP;
  const up = Math.max(...boxes.map((box) => box.up)) * unit;
  const down = Math.max(...boxes.map((box) => box.down)) * unit;
  return {
    glyphs: digits.map((digit, index) => ({ digit, x: starts[index]! - width / 2 })),
    baseline: (up - down) / 2,
    scale,
    width: width * scale,
    height: (up + down) * scale,
  };
}
