import { WEEK, dateOf, daysOf } from '../daily/calendar';
import type { DailyGame } from '../daily/daily-game.svelte';
import type { DayState } from '../daily/record.svelte';
import { LEVELS, clock, text } from './es';

const inUtc = (options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('es', { ...options, timeZone: 'UTC' });

const dates = inUtc({ day: 'numeric', month: 'long' });
const months = inUtc({ month: 'long' });
const years = inUtc({ year: 'numeric' });
const weekdays = inUtc({ weekday: 'narrow' });

const STATES: Record<DayState, string> = {
  solved: 'resuelto',
  late: 'resuelto más tarde',
  open: 'sin resolver',
};

export const dailyText = {
  title: 'Diario',
  calendar: 'Calendario',
  previousMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  date: (day: number) => dates.format(dateOf(day)),
  month: (month: number) => capital(months.format(dateOf(daysOf(month)[0]!))),
  year: (month: number) => years.format(dateOf(daysOf(month)[0]!)),
  weekdays: WEEK.map((day) => weekdays.format(dateOf(day))),
  day: (day: number, state: DayState, isForgiven: boolean) =>
    `${dates.format(dateOf(day))}, ${isForgiven ? 'salvado por el comodín' : STATES[state]}`,
  level: (day: number, level: keyof typeof LEVELS) =>
    `${dates.format(dateOf(day))}, ${LEVELS[level].toLowerCase()}`,

  open: (day: number, isToday: boolean, verb: 'Jugar' | 'Seguir' | 'Ver') =>
    `${verb} el ${isToday ? 'de hoy' : dates.format(dateOf(day))}`,
  isSolved: (day: number) => `${dates.format(dateOf(day))}, resuelto`,

  streak: (days: number) =>
    days > 1 ? `Llevas ${days} días seguidos.` : 'Juega cada día y haz una racha.',
  joker: (savedOn: number | null) =>
    savedOn === null
      ? 'Tienes un comodín al mes: si faltas un día, la racha sigue.'
      : `El comodín de este mes ya salvó tu racha el día ${dateOf(savedOn).getUTCDate()}.`,

  medal: (month: number) => `Medalla de ${months.format(dateOf(daysOf(month)[0]!))}`,
  medalProgress: (solved: number, days: number) =>
    solved === days ? 'Todos los días resueltos' : `${solved} de ${days} días`,
  towardsMedal: (month: number, solved: number) => {
    const days = daysOf(month).length;
    return solved === days
      ? `Has ganado la medalla de ${months.format(dateOf(daysOf(month)[0]!))}.`
      : `Llevas ${solved} de los ${days} días del mes.`;
  },
};

export function dailyResult({ day, streak, seconds, view }: DailyGame): string {
  const lines = [
    `ennea, sudoku del ${dates.format(dateOf(day))}`,
    `${LEVELS[view.level]} en ${clock(seconds)}. ${text.summary(view.mistakes, view.hints)}`,
  ];
  if (streak > 1) lines.push(text.streak(streak));
  return lines.join('\n');
}

function capital(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
