import type { WeekView } from '@sudoku/model';

import { timeLeft } from '../formats';
import { count, list, numeral } from './formats';

export const weekText = {
  title: 'Semana',
  open: 'Esta semana',
  table: 'Tabla de la semana',
  games: (games: number) => count(games, 'partida', 'partidas'),
  advice: ({ endsAt, table, last }: WeekView, now: number) => {
    const goal =
      table.length > 1
        ? 'Gana quien más puntos sume de lunes a domingo.'
        : 'Agrega amigos y mirad quién suma más puntos de lunes a domingo.';
    return [goal, ending(endsAt - now), last && lastWeek(last)].filter(Boolean).join(' ');
  },
};

function ending(milliseconds: number): string {
  const { days, hours } = timeLeft(milliseconds);
  if (days > 0) return days === 1 ? 'Queda 1 día.' : `Quedan ${days} días.`;
  if (hours > 0) return hours === 1 ? 'Queda 1 hora.' : `Quedan ${hours} horas.`;
  return 'Queda menos de una hora.';
}

function lastWeek({ points, winners }: NonNullable<WeekView['last']>): string {
  const score = `con ${numeral(points)} puntos`;
  const [first] = winners;
  if (winners.length > 1) {
    const tied = winners.map(({ name, isYou }) => (isYou ? 'tú' : name));
    return `La semana pasada empatasteis ${list(tied)}, ${score}.`;
  }
  return first!.isYou
    ? `La semana pasada ganaste, ${score}.`
    : `La semana pasada ganó ${first!.name}, ${score}.`;
}
