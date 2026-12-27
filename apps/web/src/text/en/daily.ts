import { dateOf, daysOf, weekdayOf } from '../../daily/calendar';
import type { DayState } from '../../daily/record.svelte';
import type * as es from '../es';
import { clock } from '../formats';
import type { Purpose } from '../shapes';
import { date, dayName, monthName, weekdayName, weekdays, yearOf } from './formats';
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
  dayName,
  weekday: weekdayName,
  month: monthName,
  year: yearOf,
  weekdays,
  day: (day, state, isForgiven) =>
    `${date(day)}, ${isForgiven ? 'saved by the joker' : STATES[state]}`,

  today: 'Today',
  verbs: VERBS,
  solved: 'Solved',
  open: (day, isToday, purpose) => `${VERBS[purpose]} ${isToday ? 'today’s' : date(day)}`,
  isSolved: (day) => `${date(day)}, solved`,

  streak: (days) => (days > 1 ? `${days} days in a row.` : 'Play every day and build a streak.'),
  streakTitle: (days) => (days > 1 ? `${days} days in a row` : 'Start your streak'),
  inARow: (days) => (days === 1 ? 'day streak' : 'days in a row'),
  outOf: (month) => `of the ${daysOf(month).length} days of ${monthName(month)}`,
  levelOf: (day, level) => {
    const weekday = weekdayOf(day);
    if (weekday === 0) return `${LEVELS[level]}, the easiest of the week.`;
    if (weekday === 6) return `${LEVELS[level]}, the hardest of the week.`;
    return `${LEVELS[level]} level.`;
  },
  onDay: (day, isToday, level) => `${isToday ? 'Today' : dayName(day)}, ${LEVELS[level]}`,
  states: {
    solved: 'Solved',
    late: 'Solved later',
    forgiven: 'Saved by the joker',
    started: 'Halfway',
    open: 'Not started',
  },
  medalAndStreak: (solved, days, streak) =>
    [
      solved === days ? 'Medal won.' : `${solved} of ${days} days for the medal.`,
      streak > 1 ? `${streak}-day streak.` : '',
    ]
      .filter(Boolean)
      .join(' '),
  ofTheDay: 'Sudoku of the day',
  joker: (savedOn) =>
    savedOn === null
      ? 'You get one joker a month: miss a day and the streak goes on.'
      : `This month’s joker already saved your streak on day ${dateOf(savedOn).getUTCDate()}.`,
};

export const dailyResult: typeof es.dailyResult = ({ day, streak, seconds, view }) => {
  const lines = [
    `Enneada, sudoku of ${date(day)}`,
    `${LEVELS[view.level]} in ${clock(seconds)}. ${text.summary(view.mistakes, view.hints)}.`,
  ];
  if (streak > 1) lines.push(text.streak(streak));
  return lines.join('\n');
};
