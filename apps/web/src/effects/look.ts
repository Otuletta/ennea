import type { Theme } from '../theme/theme.svelte';

export interface Look {
  isDark: boolean;
  panel: string;
  ink: string;
  mine: string;
  line: string;
  chosen: string;
  chosenInk: string;
  same: string;
  soft: string;
  accent: string;
  harm: string;
  crowd: string[];
}

const LOOKS: Record<Theme, Look> = {
  light: {
    isDark: false,
    panel: '#fbfcfe',
    ink: '#26323f',
    mine: '#93591c',
    line: 'rgb(38 50 63 / 0.11)',
    chosen: '#e2b67f',
    chosenInk: '#5e380e',
    same: '#c6d5e8',
    soft: '#4d5967',
    accent: '#b98445',
    harm: '#a6503d',
    crowd: ['#b4834a', '#6c9c97', '#b58392', '#8f86af'],
  },
  dark: {
    isDark: true,
    panel: '#1f2731',
    ink: '#e4e9f0',
    mine: '#ebc08a',
    line: 'rgb(228 233 240 / 0.1)',
    chosen: '#d9a868',
    chosenInk: '#1e1407',
    same: '#3e546f',
    soft: '#a0abb9',
    accent: '#d9a868',
    harm: '#d98873',
    crowd: ['#d9a868', '#8dbdb7', '#d3a2b1', '#ada4ce'],
  },
};

export const lookFor = (theme: Theme): Look => LOOKS[theme];
