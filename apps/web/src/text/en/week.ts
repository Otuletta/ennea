import type { WeekView } from '@sudoku/model';

import type * as es from '../es';
import { timeLeft } from '../formats';
import { count, list, numeral } from './formats';

export const weekText: typeof es.weekText = {
  title: 'Week',
  open: 'This week',
  table: 'Table of the week',
  games: (games) => count(games, 'game', 'games'),
  advice: ({ endsAt, table, last }, now) => {
    const goal =
      table.length > 1
        ? 'Whoever earns the most points from Monday to Sunday wins.'
        : 'Add friends and see who earns the most points from Monday to Sunday.';
    return [goal, ending(endsAt - now), last && lastWeek(last)].filter(Boolean).join(' ');
  },
};

function ending(milliseconds: number): string {
  const { days, hours } = timeLeft(milliseconds);
  if (days > 0) return `${count(days, 'day', 'days')} left.`;
  if (hours > 0) return `${count(hours, 'hour', 'hours')} left.`;
  return 'Less than an hour left.';
}

function lastWeek({ points, winners }: NonNullable<WeekView['last']>): string {
  const score = `with ${numeral(points)} points`;
  const [first] = winners;
  if (winners.length > 1) {
    const tied = winners.map(({ name, isYou }) => (isYou ? 'you' : name));
    return `Last week ${list(tied)} tied, ${score}.`;
  }
  return `Last week ${first!.isYou ? 'you' : first!.name} won, ${score}.`;
}
