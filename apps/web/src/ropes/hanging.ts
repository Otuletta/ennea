interface Seat {
  x: number;
  top: number;
  end: number;
  width: number;
  length: number;
  room: number;
}

interface Plan {
  seats: Seat[];
  bar: number | null;
  size: number;
  gap: number;
}

interface Area {
  width: number;
  height: number;
}

const SHAPE = 6;
const TIP = 0.976;
export const MOST_IN_LINE = 6;
const MARK = 0.22;
const SHORTEST = 0.24;

const ENDS = {
  flat: { few: [0.7, 0.8, 0.65, 0.755, 0.675], some: [0.52, 0.81], many: [0.6, 0.79] },
  upright: { few: [0.62, 0.86, 0.64, 0.88, 0.61], some: [0.6, 0.86], many: [0.6, 0.86] },
};
const UPPER_ENDS = [0.32, 0.67];
const LOWER_ENDS = [0.4, 0.8];

export function arrange(
  reaches: readonly (number | undefined)[],
  area: Area,
  isNarrow: boolean,
): Plan {
  const count = reaches.length;
  const isUpright = isNarrow || area.height > area.width;
  const isSplit = isUpright && count > MOST_IN_LINE;
  const unit = area.height / (isUpright ? 620 : 860);
  const size = Math.max(
    13,
    unit * (count > MOST_IN_LINE ? (isSplit ? 15 : 24) : isUpright ? 18 : 26),
  );

  if (isSplit) {
    const half = Math.ceil(count / 2);
    const bar = area.height * 0.48;
    const upper = line(reaches.slice(0, half), { ...area, height: bar }, unit, size, UPPER_ENDS);
    const lower = line(
      reaches.slice(half),
      { ...area, height: area.height - bar },
      unit,
      size,
      LOWER_ENDS,
      0.02,
    ).map((seat) => ({ ...seat, top: bar, end: seat.end + bar }));
    return { seats: [...upper, ...lower], bar, size, gap: 4 * unit };
  }
  const ends = isUpright ? ENDS.upright : ENDS.flat;
  const pattern = count > 8 ? ends.many : count > 5 ? ends.some : ends.few;
  const mark = isUpright ? MARK : 0;
  return { seats: line(reaches, area, unit, size, pattern, mark), bar: null, size, gap: 6 * unit };
}

function line(
  reaches: readonly (number | undefined)[],
  { width, height }: Area,
  unit: number,
  size: number,
  ends: readonly number[],
  mark = MARK,
): Seat[] {
  const isUpright = mark > 0;
  const from = width * mark;
  const breadth = width - from - (isUpright ? width * 0.03 : 0);
  const pitch = Math.min(breadth / reaches.length, isUpright ? width * 0.155 : width * 0.205);
  const middle = from + breadth / 2;
  const isTight = pitch < size * 5;
  const label = Math.max(44, size * 3);
  const stagger = size * 2.7;
  const longest = Math.min(
    isUpright ? 0.82 : 0.78,
    1 - (size * 3 + (isTight ? stagger : 0)) / height,
  );
  let last = -Infinity;
  return reaches.map((reach, index) => {
    const x = middle + (index - (reaches.length - 1) / 2) * pitch;
    const end = reach === undefined ? endAt(index) : clearOf(last, endOf(reach));
    last = end;
    const thick = Math.min(isUpright ? 112 * unit : 262 * unit, pitch * 2.1);
    const length = Math.max(thick * SHAPE, end / TIP);
    const room = Math.min(
      pitch * (reach === undefined || isTight ? 1.6 : 1),
      2 * (width - x),
      2 * x,
    );
    return { x, top: 0, end, width: length / SHAPE, length, room: Math.max(44, room - 4) };
  });

  function endAt(index: number): number {
    return Math.min(ends[index % ends.length]! * height, height - label);
  }

  function clearOf(neighbour: number, end: number): number {
    if (!isTight || Math.abs(end - neighbour) >= stagger) return end;
    return neighbour + stagger <= height - label ? neighbour + stagger : neighbour - stagger;
  }

  function endOf(reach: number): number {
    return height * (SHORTEST + (longest - SHORTEST) * reach);
  }
}
