const DAY = 86_400_000;

export function today(): number {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
}

export function dateOf(day: number): Date {
  return new Date(day * DAY);
}
