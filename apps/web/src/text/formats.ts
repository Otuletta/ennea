import type { Language } from '@sudoku/model';

import { WEEK, dateOf, daysOf } from '../daily/calendar';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

export function formatsIn(language: Language) {
  const lists = new Intl.ListFormat(language);
  const numerals = new Intl.NumberFormat(language);
  const inUtc = (options: Intl.DateTimeFormatOptions) => {
    const format = new Intl.DateTimeFormat(language, { ...options, timeZone: 'UTC' });
    return (day: number) => format.format(dateOf(day));
  };
  const [monthAt, yearAt, weekdayAt, initialAt] = [
    inUtc({ month: 'long' }),
    inUtc({ year: 'numeric' }),
    inUtc({ weekday: 'long' }),
    inUtc({ weekday: 'narrow' }),
  ];
  const numeral = (value: number) => numerals.format(value);

  return {
    numeral,
    list: (items: (number | string)[]) => lists.format(items.map(String)),
    count: (amount: number, one: string, many: string) =>
      `${numeral(amount)} ${amount === 1 ? one : many}`,
    date: inUtc({ day: 'numeric', month: 'long' }),
    monthName: (month: number) => monthAt(daysOf(month)[0]!),
    yearOf: (month: number) => yearAt(daysOf(month)[0]!),
    dayName: (day: number) => `${weekdayAt(day)} ${dateOf(day).getUTCDate()}`,
    weekdayName: weekdayAt,
    weekdays: WEEK.map(initialAt),
  };
}

export function clock(seconds: number): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const rest = pad(seconds % 60);
  return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`;
}

export function timeOf(milliseconds: number): string {
  return clock(Math.floor(milliseconds / 1000));
}

export function timeLeft(milliseconds: number): { days: number; hours: number } {
  return { days: Math.floor(milliseconds / DAY), hours: Math.floor(milliseconds / HOUR) };
}

export function duration(milliseconds: number): string {
  const seconds = Math.round(milliseconds / 1000);
  return seconds < 60 ? `${seconds} s` : clock(seconds);
}
