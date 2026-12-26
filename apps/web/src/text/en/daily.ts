import { dateOf, daysOf } from '../../daily/calendar';
import type { DayState } from '../../daily/record.svelte';
import type * as es from '../es';
import { clock } from '../formats';
import type { Purpose } from '../shapes';
import { date, dayName, monthName, weekdays, yearOf } from './formats';
import { LEVELS, text } from './general';

const STATES: Record<DayState, string> = {
  solved: 'solved',
  late: 'solved later',
  open: 'not solved',
};

const VERBS: Record<Purpose, string> = { play: 'Play', resume: 'Resume', see: 'See' };

export const dailyText: typeof es.dailyText = {
  calendar: 'Calendar',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  date,
  dayName,
  month: monthName,
  year: yearOf,
  weekdays,
  day: (day, state, isForgiven) =>
    `${date(day)}, ${isForgiven ? 'saved by the joker' : STATES[state]}`,
  level: (day, level) => `${date(day)}, ${LEVELS[level].toLowerCase()}`,

  about: (day, isToday, level, state, isForgiven) =>
    [
      isToday ? 'Today' : dayName(day),
      LEVELS[level],
      isForgiven ? 'saved by the joker' : state !== 'open' && STATES[state],
    ]
      .filter(Boolean)
      .join(', '),
  today: 'Today',
  verbs: VERBS,
  solved: 'Solved',
  open: (day, isToday, purpose) => `${VERBS[purpose]} ${isToday ? 'today’s' : date(day)}`,
  isSolved: (day) => `${date(day)}, solved`,

  streak: (days) => (days > 1 ? `${days} days in a row.` : 'Play every day and build a streak.'),
  joker: (savedOn) =>
    savedOn === null
      ? 'You get one joker a month: miss a day and the streak goes on.'
      : `This month’s joker already saved your streak on day ${dateOf(savedOn).getUTCDate()}.`,

  medalProgress: (solved, days) =>
    solved === days ? 'Medal won' : `${solved} of ${days} days for the medal`,
  towardsMedal: (month, solved) => {
    const days = daysOf(month).length;
    return solved === days
      ? `You have won the ${monthName(month)} medal.`
      : `${solved} of the ${days} days of the month.`;
  },
};

export const dailyResult: typeof es.dailyResult = ({ day, streak, seconds, view }) => {
  const lines = [
    `Enneada, sudoku of ${date(day)}`,
    `${LEVELS[view.level]} in ${clock(seconds)}. ${text.summary(view.mistakes, view.hints)}`,
  ];
  if (streak > 1) lines.push(text.streak(streak));
  return lines.join('\n');
};
