import { dateOf, daysOf, weekdayOf } from '../../daily/calendar';
import type { DailyGame } from '../../daily/daily-game.svelte';
import type { DayState } from '../../daily/record.svelte';
import type { Level } from '../../engine';
import { clock } from '../formats';
import type { Purpose } from '../shapes';
import { date, dayName, monthName, weekdayName, weekdays, yearOf } from './formats';
import { LEVELS, text } from './general';

const STATES: Record<DayState, string> = {
  solved: 'resuelto',
  late: 'resuelto más tarde',
  open: 'sin resolver',
};

const VERBS: Record<Purpose, string> = { play: 'Jugar', resume: 'Seguir', see: 'Ver' };

export const dailyText = {
  calendar: 'Calendario',
  previousMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  dayName: (day: number) => capital(dayName(day)),
  weekday: (day: number) => capital(weekdayName(day)),
  month: (month: number) => capital(monthName(month)),
  year: yearOf,
  weekdays,
  day: (day: number, state: DayState, isForgiven: boolean) =>
    `${date(day)}, ${isForgiven ? 'salvado por el comodín' : STATES[state]}`,

  today: 'Hoy',
  verbs: VERBS,
  solved: 'Resuelto',
  open: (day: number, isToday: boolean, purpose: Purpose) =>
    `${VERBS[purpose]} el ${isToday ? 'de hoy' : date(day)}`,
  isSolved: (day: number) => `${date(day)}, resuelto`,

  streak: (days: number) =>
    days > 1 ? `Llevas ${days} días seguidos.` : 'Juega cada día y haz una racha.',
  streakTitle: (days: number) => (days > 1 ? `${days} días seguidos` : 'Empieza tu racha'),
  inARow: (days: number): string => (days === 1 ? 'día de racha' : 'días seguidos'),
  outOf: (month: number) => `de los ${daysOf(month).length} días de ${monthName(month)}`,
  levelOf: (day: number, level: Level) => {
    const weekday = weekdayOf(day);
    if (weekday === 0) return `${LEVELS[level]}, el más fácil de la semana.`;
    if (weekday === 6) return `${LEVELS[level]}, el más difícil de la semana.`;
    return `Nivel ${LEVELS[level].toLowerCase()}.`;
  },
  onDay: (day: number, isToday: boolean, level: Level) =>
    `${isToday ? 'Hoy' : capital(dayName(day))}, ${LEVELS[level]}`,
  states: {
    solved: 'Resuelto',
    late: 'Resuelto más tarde',
    forgiven: 'Salvado por el comodín',
    started: 'A medias',
    open: 'Sin empezar',
  },
  medalAndStreak: (solved: number, days: number, streak: number) =>
    [
      solved === days ? 'Medalla ganada.' : `${solved} de ${days} días para la medalla.`,
      streak > 1 ? `Racha de ${streak} días.` : '',
    ]
      .filter(Boolean)
      .join(' '),
  ofTheDay: 'Sudoku del día',
  joker: (savedOn: number | null) =>
    savedOn === null
      ? 'Tienes un comodín al mes: si faltas un día, la racha sigue.'
      : `El comodín de este mes ya salvó tu racha el día ${dateOf(savedOn).getUTCDate()}.`,
};

export function dailyResult({ day, streak, seconds, view }: DailyGame): string {
  const lines = [
    `Enneada, sudoku del ${date(day)}`,
    `${LEVELS[view.level]} en ${clock(seconds)}. ${text.summary(view.mistakes, view.hints)}.`,
  ];
  if (streak > 1) lines.push(text.streak(streak));
  return lines.join('\n');
}

function capital(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
