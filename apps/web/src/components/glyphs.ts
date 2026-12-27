import { boxOf, type Box } from './figures';

const LETTERS: Record<string, readonly [left: number, right: number, up: number, down: number]> = {
  A: [-8, 637, 662, 0],
  B: [-22, 576, 660, 0],
  C: [-20, 577, 678, 18],
  D: [-22, 628, 660, 0],
  E: [-22, 527, 660, 0],
  F: [-22, 513, 660, 0],
  G: [-20, 641, 678, 18],
  H: [-22, 669, 660, 0],
  I: [-22, 279, 660, 0],
  J: [-7, 405, 660, 18],
  K: [-22, 645, 660, 0],
  L: [-22, 517, 660, 0],
  M: [-20, 769, 660, 0],
  N: [-31, 617, 660, 3],
  O: [-20, 650, 678, 18],
  P: [-22, 547, 660, 0],
  Q: [-20, 650, 678, 225],
  R: [-22, 618, 660, 0],
  S: [-30, 492, 678, 18],
  T: [-20, 606, 660, 0],
  U: [-20, 629, 660, 18],
  V: [4, 627, 660, 3],
  W: [-4, 912, 660, 3],
  X: [-4, 610, 660, 0],
  Y: [-8, 583, 660, 0],
  Z: [-20, 539, 660, 0],
  Á: [-8, 637, 876, 0],
  É: [-22, 527, 876, 0],
  Í: [-22, 290, 876, 0],
  Ó: [-20, 650, 876, 18],
  Ú: [-20, 629, 876, 18],
  Ñ: [-31, 617, 860, 3],
  ':': [-64, 236, 502, 15],
  a: [-29, 517, 496, 15],
  b: [-22, 557, 701, 15],
  c: [-24, 468, 496, 15],
  d: [-24, 550, 701, 15],
  e: [-24, 477, 496, 15],
  f: [-21, 429, 711, 0],
  g: [-14, 518, 498, 230],
  h: [-22, 561, 701, 0],
  i: [-22, 256, 700, 0],
  j: [107, 229, 700, 240],
  k: [-22, 569, 701, 0],
  l: [-22, 262, 701, 0],
  m: [-20, 852, 496, 0],
  n: [-20, 559, 496, 0],
  o: [-24, 521, 496, 15],
  p: [-20, 553, 496, 230],
  q: [-24, 555, 496, 230],
  r: [-20, 430, 496, 0],
  s: [-29, 412, 496, 15],
  t: [-6, 350, 621, 15],
  u: [-19, 547, 490, 15],
  v: [-5, 525, 481, 3],
  w: [-10, 769, 481, 3],
  x: [-13, 556, 481, 0],
  y: [-7, 523, 481, 240],
  z: [-23, 447, 481, 0],
  á: [-29, 517, 772, 15],
  é: [-24, 477, 772, 15],
  í: [-22, 271, 772, 0],
  ó: [-24, 521, 772, 15],
  ú: [-19, 547, 772, 15],
  ñ: [-20, 559, 722, 0],
};

const measured = new Map<string, Box>();

export function glyphBox(glyph: string): Box {
  if (/^\d$/.test(glyph)) return boxOf(Number(glyph));
  const known = LETTERS[glyph];
  if (known) {
    const [left, right, up, down] = known;
    return { left, right, up, down };
  }
  const box = measured.get(glyph) ?? measure(glyph);
  measured.set(glyph, box);
  return box;
}

function measure(glyph: string): Box {
  const pen = document.createElement('canvas').getContext('2d')!;
  pen.font = '1000px "DM Serif Display", "Times New Roman", serif';
  const metrics = pen.measureText(glyph);
  return {
    left: metrics.actualBoundingBoxLeft,
    right: metrics.actualBoundingBoxRight,
    up: metrics.actualBoundingBoxAscent,
    down: metrics.actualBoundingBoxDescent,
  };
}

export function initialOf(name: string): string {
  return [...name.trim()][0]?.toLocaleUpperCase() ?? '?';
}

let ruler: CanvasRenderingContext2D | undefined;

export function widthOf(word: string): number {
  if (!ruler) {
    ruler = document.createElement('canvas').getContext('2d')!;
    ruler.font = '1000px "DM Serif Display", "Times New Roman", serif';
    ruler.fontKerning = 'none';
  }
  return ruler.measureText(word).width / 1000;
}
