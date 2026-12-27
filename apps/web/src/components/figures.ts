export interface Box {
  left: number;
  right: number;
  up: number;
  down: number;
}

const BOXES: readonly Box[] = [
  { left: -30, right: 500, up: 645, down: 15 },
  { left: -24, right: 328, up: 644, down: 0 },
  { left: -52, right: 492, up: 649, down: 0 },
  { left: -61, right: 498, up: 649, down: 15 },
  { left: -24, right: 510, up: 642, down: 0 },
  { left: -60, right: 501, up: 634, down: 15 },
  { left: -32, right: 499, up: 649, down: 15 },
  { left: -27, right: 467, up: 634, down: 0 },
  { left: -28, right: 474, up: 649, down: 15 },
  { left: -31, right: 500, up: 649, down: 20 },
];

export const boxOf = (digit: number): Box => BOXES[digit]!;

export interface Figure {
  width: number;
  height: number;
  dx: number;
  dy: number;
}

export function figureOf(digit: number, size: number): Figure {
  const { left, right, up, down } = boxOf(digit);
  return {
    width: ((left + right) * size) / 1000,
    height: ((up + down) * size) / 1000,
    dx: ((left - right) * size) / 2000,
    dy: ((up - down) * size) / 2000,
  };
}

export function turned(
  { width, height }: Pick<Figure, 'width' | 'height'>,
  tilt: number,
): { width: number; height: number } {
  const angle = (tilt * Math.PI) / 180;
  const [sine, cosine] = [Math.abs(Math.sin(angle)), Math.abs(Math.cos(angle))];
  return { width: width * cosine + height * sine, height: height * cosine + width * sine };
}
