import type { Theme } from '../theme/theme.svelte';

export interface Palette {
  fire: string[];
  smoke: string;
  steam: string;
  ice: string[];
  snow: string;
  gold: string[];
  boon: string[];
  harm: string;
  ink: string;
}

const PALETTES: Record<Theme, Palette> = {
  dark: {
    fire: ['#f0dcae', '#e3b184', '#d98a66', '#9c5a48'],
    smoke: '#5a6a75',
    steam: '#b9cbd5',
    ice: ['#eef5f8', '#c9dde8', '#9dbccd'],
    snow: '#e3edf2',
    gold: ['#f2e3bd', '#dcc48f', '#c4a467'],
    boon: ['#f1ead9', '#dec2a1', '#c9a27c'],
    harm: '#e39c88',
    ink: '#eae6da',
  },
  light: {
    fire: ['#f0cf93', '#e6a87c', '#d17f5d', '#a2553c'],
    smoke: '#93a3ae',
    steam: '#a9bfcb',
    ice: ['#ffffff', '#b4cfdd', '#86aabd'],
    snow: '#ffffff',
    gold: ['#e6c98a', '#cba662', '#a88242'],
    boon: ['#d9a777', '#be8a5e', '#883f2c'],
    harm: '#b4604c',
    ink: '#1b354b',
  },
};

export const paletteFor = (theme: Theme): Palette => PALETTES[theme];
