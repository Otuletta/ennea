import type { Level } from '../engine';
import { Preference } from '../storage/preference.svelte';
import { LEVELS } from '../text';

export type MistakeLimit = number | null;

export const MISTAKE_LIMITS: readonly MistakeLimit[] = [1, 3, 5, 10, null];

export const chosenLevel = new Preference<Level>(
  'sudoku.level',
  Object.keys(LEVELS) as Level[],
  'medium',
);
export const startsWithNotes = new Preference('sudoku.autonotes', [false, true], false);
export const chosenLimit = new Preference<MistakeLimit>('sudoku.mistakes', MISTAKE_LIMITS, 3);
