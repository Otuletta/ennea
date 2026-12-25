import { dateOf } from '../daily/calendar';
import type { DailyGame } from '../daily/daily-game.svelte';
import { LEVELS, clock, text } from './es';

const dates = new Intl.DateTimeFormat('es', { day: 'numeric', month: 'long', timeZone: 'UTC' });

export function dailyResult({ day, streak, seconds, view }: DailyGame): string {
  const lines = [
    `ennea, sudoku del ${dates.format(dateOf(day))}`,
    `${LEVELS[view.level]} en ${clock(seconds)}. ${text.summary(view.mistakes, view.hints)}`,
  ];
  if (streak > 1) lines.push(text.streak(streak));
  return lines.join('\n');
}
