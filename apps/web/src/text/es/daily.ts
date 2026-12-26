import { dateOf, daysOf } from '../../daily/calendar';
import type { DailyGame } from '../../daily/daily-game.svelte';
import type { DayState } from '../../daily/record.svelte';
import type { Level } from '../../engine';
import { clock } from '../formats';
import type { Purpose } from '../shapes';
import { date, dayName, monthName, weekdays, yearOf } from './formats';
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
  date,
  dayName: (day: number) => capital(dayName(day)),
  month: (month: number) => capital(monthName(month)),
  year: yearOf,
  weekdays,
  day: (day: number, state: DayState, isForgiven: boolean) =>
    `${date(day)}, ${isForgiven ? 'salvado por el comodín' : STATES[state]}`,
  level: (day: number, level: Level) => `${date(day)}, ${LEVELS[level].toLowerCase()}`,

  about: (day: number, isToday: boolean, level: Level, state: DayState, isForgiven: boolean) =>
    [
      isToday ? 'Hoy' : capital(dayName(day)),
      LEVELS[level],
      isForgiven ? 'salvado por el comodín' : state !== 'open' && STATES[state],
    ]
      .filter(Boolean)
      .join(', '),
  today: 'Hoy',
  verbs: VERBS,
  solved: 'Resuelto',
  open: (day: number, isToday: boolean, purpose: Purpose) =>
    `${VERBS[purpose]} el ${isToday ? 'de hoy' : date(day)}`,
  isSolved: (day: number) => `${date(day)}, resuelto`,

  streak: (days: number) =>
    days > 1 ? `Llevas ${days} días seguidos.` : 'Juega cada día y haz una racha.',
  joker: (savedOn: number | null) =>
    savedOn === null
      ? 'Tienes un comodín al mes: si faltas un día, la racha sigue.'
      : `El comodín de este mes ya salvó tu racha el día ${dateOf(savedOn).getUTCDate()}.`,

  medalProgress: (solved: number, days: number) =>
    solved === days ? 'Medalla ganada' : `${solved} de ${days} días para la medalla`,
  towardsMedal: (month: number, solved: number) => {
    const days = daysOf(month).length;
    return solved === days
      ? `Has ganado la medalla de ${monthName(month)}.`
      : `Llevas ${solved} de los ${days} días del mes.`;
  },
};

export function dailyResult({ day, streak, seconds, view }: DailyGame): string {
  const lines = [
    `Enneada, sudoku del ${date(day)}`,
    `${LEVELS[view.level]} en ${clock(seconds)}. ${text.summary(view.mistakes, view.hints)}`,
  ];
  if (streak > 1) lines.push(text.streak(streak));
  return lines.join('\n');
}

function capital(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
