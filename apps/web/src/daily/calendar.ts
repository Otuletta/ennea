const DAY = 86_400_000;
const MONTHS = 12;
const FIRST_MONDAY = 4;

export const WEEK = [0, 1, 2, 3, 4, 5, 6].map((index) => FIRST_MONDAY + index);
export const FIRST_DAY = Date.UTC(2026, 0, 1) / DAY;

export function today(): number {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
}

export function dateOf(day: number): Date {
  return new Date(day * DAY);
}

export function monthOf(day: number): number {
  const date = dateOf(day);
  return date.getUTCFullYear() * MONTHS + date.getUTCMonth();
}

export function daysOf(month: number): number[] {
  const [first, next] = [startOf(month), startOf(month + 1)];
  return Array.from({ length: next - first }, (_, index) => first + index);
}

export function weekdayOf(day: number): number {
  return (day - FIRST_MONDAY) % WEEK.length;
}

export function isoOf(day: number): string {
  return dateOf(day).toISOString().slice(0, 10);
}

export function playableDay(iso: string): number | null {
  const day = Date.parse(iso) / DAY;
  return day >= FIRST_DAY && day <= today() && isoOf(day) === iso ? day : null;
}

function startOf(month: number): number {
  return Date.UTC(Math.floor(month / MONTHS), month % MONTHS) / DAY;
}
