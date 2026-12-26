import type { Level } from '@sudoku/model';

import type { Theme } from '../theme/theme.svelte';

type Orientation = 'flat' | 'upright';

export type RopeName =
  | `knot-${Level}`
  | `loosening-${Level}`
  | `rival-${number}`
  | `${'day' | 'day-tied' | 'end' | 'free' | 'path' | 'path-tied'}-${Orientation}`
  | 'challenge'
  | 'entrance'
  | 'lasso'
  | 'loose'
  | 'pair'
  | 'pair-left'
  | 'pair-right'
  | 'pair-upright'
  | 'ring'
  | 'team'
  | 'three'
  | 'tied'
  | 'tied-flat'
  | 'time'
  | 'tug'
  | 'weave';

const FILES = import.meta.glob<string>('./images/*.avif', {
  eager: true,
  query: '?url',
  import: 'default',
});
const LONGEST_WAIT = 700;

const shown = new Map<RopeName, number>();

export function ropeImage(name: RopeName, theme: Theme): string {
  return FILES[`./images/${name}-${theme}.avif`]!;
}

export function keepShown(name: RopeName): () => void {
  shown.set(name, (shown.get(name) ?? 0) + 1);
  return () => {
    const uses = shown.get(name)! - 1;
    if (uses > 0) shown.set(name, uses);
    else shown.delete(name);
  };
}

export async function fetchRope(name: RopeName, theme: Theme): Promise<void> {
  const image = new Image();
  image.src = ropeImage(name, theme);
  await image.decode().catch(() => undefined);
}

export async function fetchShownRopes(theme: Theme): Promise<void> {
  const fetched = Promise.all([...shown.keys()].map((name) => fetchRope(name, theme)));
  await Promise.race([fetched, new Promise((resolve) => setTimeout(resolve, LONGEST_WAIT))]);
}
