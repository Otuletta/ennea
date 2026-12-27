import { turned } from './figures';
import { glyphBox } from './glyphs';

export type Ink = 'blue' | 'navy' | 'sand';

export interface Figure {
  glyph: string;
  ink?: Ink;
  color?: string;
  look?: 'dashed' | 'faint';
  tilt?: number;
  lies?: 1 | -1;
  lean?: number;
  isMirrored?: boolean;
  isFlat?: boolean;
  scale?: number;
  width?: number;
  gap?: number;
}

export interface Placed {
  figure: Figure;
  x: number;
  y: number;
  tilt: number;
  scale: number;
  reach: number;
  baseline: number;
  glyphs: { glyph: string; x: number }[];
}

export interface Lineup {
  placed: Placed[];
  width: number;
  height: number;
}

export const BODY = 100;

const UNIT = BODY / 1000;
const LETTER_GAP = 2.4;

export function lineUp(figures: readonly Figure[], gap: number): Lineup {
  let edge = 0;
  let height = 0;
  const placed = figures.map((figure, index) => {
    const { scale = 1, lies = 0, tilt = lies * 90 } = figure;
    const boxes = [...figure.glyph].map(glyphBox);
    let end = 0;
    const starts = boxes.map(({ left, right }) => {
      const start = end + left * UNIT;
      end += (left + right) * UNIT + LETTER_GAP;
      return start;
    });
    const body = end - LETTER_GAP;
    const up = Math.max(...boxes.map((box) => box.up)) * UNIT;
    const down = Math.max(...boxes.map((box) => box.down)) * UNIT;
    const size = turned({ width: body * scale, height: (up + down) * scale }, tilt);
    const room = Math.max(size.width, figure.width ?? 0);
    const x = edge + room / 2;
    edge += room + (index < figures.length - 1 ? (figure.gap ?? gap) : 0);
    height = Math.max(height, size.height);
    return {
      figure,
      x,
      y: -size.height / 2,
      tilt,
      scale,
      reach: size.width / 2,
      baseline: (up - down) / 2,
      glyphs: [...figure.glyph].map((glyph, at) => ({ glyph, x: starts[at]! - body / 2 })),
    };
  });
  return { placed, width: edge, height };
}

export function lineUpAcross(
  figures: readonly Figure[],
  [width, height]: readonly [width: number, height: number],
  gap: number,
): { lineup: Lineup; size: number } {
  const tight = lineUp(figures, gap);
  const size = Math.min((height * BODY) / tight.height, (width * BODY) / tight.width);
  const spare = (width * BODY) / size - tight.width;
  const wider = figures.length > 1 ? spare / (figures.length - 1) : 0;
  const spread = figures.map((figure) => ({ ...figure, gap: (figure.gap ?? gap) + wider }));
  return { lineup: lineUp(spread, gap), size };
}

export function nameFigures(name: string, color: string): Figure[] {
  return [...name.replace(/\s+/g, '')].map((glyph, index) =>
    index === 0 ? { glyph, color } : { glyph, ink: index % 2 === 1 ? 'navy' : 'blue' },
  );
}
