import type { Boost, Hazard } from '@sudoku/model';

import { powerImage } from '../components/power-images';

const urls = import.meta.glob<string>('../assets/effects/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

const SHEETS = {
  lock: { columns: 4, rows: 3 },
  coin: { columns: 6, rows: 4 },
  card: { columns: 6, rows: 4 },
  sling: { columns: 4, rows: 2 },
  domino: { columns: 6, rows: 8 },
};

export type SheetName = keyof typeof SHEETS;
export type PropName = SheetName | 'bomb' | 'bulb' | 'token' | 'lamp' | 'frost';
export type PictureName = PropName | `power/${Hazard | Boost | 'freeze'}`;

const NEEDED: Partial<Record<Hazard | Boost | 'freeze', PictureName[]>> = {
  freeze: ['frost'],
  lock: ['lock'],
  blackout: ['bulb'],
  bomb: ['bomb'],
  amnesia: ['power/amnesia'],
  debt: ['coin'],
  fever: ['token'],
  reveal: ['power/reveal'],
  shield: ['power/shield'],
  spotlight: ['lamp'],
  counterattack: ['sling'],
  domino: ['domino'],
  mirror: ['power/mirror'],
  theft: ['power/theft', 'power/shield'],
  wildcard: ['card'],
  blizzard: ['power/blizzard'],
  autoNotes: ['power/autoNotes'],
};

const pictures = new Map<PictureName, HTMLImageElement>();

export function pictureOf(name: PictureName): HTMLImageElement | null {
  let picture = pictures.get(name);
  if (!picture) {
    picture = new Image();
    picture.src = name.startsWith('power/')
      ? powerImage(name.slice(6) as Hazard | Boost)!
      : urls[`../assets/effects/${name}.webp`]!;
    pictures.set(name, picture);
  }
  return picture.complete && picture.naturalWidth > 0 ? picture : null;
}

export async function prepare(powers: readonly (Hazard | Boost | 'freeze')[]): Promise<void> {
  const names = powers.flatMap((power) => NEEDED[power] ?? []);
  names.forEach(pictureOf);
  await Promise.all(
    names.map((name) =>
      pictures
        .get(name)!
        .decode()
        .catch(() => undefined),
    ),
  );
}

export const framesOf = (name: SheetName) => SHEETS[name].columns * SHEETS[name].rows;

export function drawFrame(
  context: CanvasRenderingContext2D,
  name: SheetName,
  progress: number,
  x: number,
  y: number,
  width: number,
  height = width,
): void {
  const sheet = pictureOf(name);
  if (!sheet) return;
  const { columns, rows } = SHEETS[name];
  const last = columns * rows - 1;
  const frame = Math.max(0, Math.min(last, Math.round(progress * last)));
  const [wide, tall] = [sheet.naturalWidth / columns, sheet.naturalHeight / rows];
  const [left, top] = [(frame % columns) * wide, Math.floor(frame / columns) * tall];
  context.drawImage(sheet, left, top, wide, tall, x, y, width, height);
}
