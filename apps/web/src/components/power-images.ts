import type { IconName } from './icons';

const images = import.meta.glob<string>('../assets/powers/*.webp', {
  eager: true,
  import: 'default',
  query: '?url',
});

export const powerImage = (name: IconName | 'golden'): string | undefined =>
  images[`../assets/powers/${name}.webp`];
