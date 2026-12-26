import type { WeekView } from '@sudoku/model';

import { numeral } from './es';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const names = new Intl.ListFormat('es', { type: 'conjunction' });

export const weekText = {
  title: 'Semana',
  open: 'Esta semana',
  table: 'Tabla de la semana',
  games: (games: number) => `${games} ${games === 1 ? 'partida' : 'partidas'}`,
  advice: ({ endsAt, table, last }: WeekView, now: number) => {
    const goal =
      table.length > 1
        ? 'Gana quien más puntos sume de lunes a domingo.'
        : 'Agrega amigos y mirad quién suma más puntos de lunes a domingo.';
    return [goal, timeLeft(endsAt - now), last && lastWeek(last)].filter(Boolean).join(' ');
  },
};

function timeLeft(milliseconds: number): string {
  const days = Math.floor(milliseconds / DAY);
  if (days > 0) return days === 1 ? 'Queda 1 día.' : `Quedan ${days} días.`;
  const hours = Math.floor(milliseconds / HOUR);
  if (hours > 0) return hours === 1 ? 'Queda 1 hora.' : `Quedan ${hours} horas.`;
  return 'Queda menos de una hora.';
}

function lastWeek({ points, winners }: NonNullable<WeekView['last']>): string {
  const score = `con ${numeral(points)} puntos`;
  const [first] = winners;
  if (winners.length > 1) {
    const tied = winners.map(({ name, isYou }) => (isYou ? 'tú' : name));
    return `La semana pasada empatasteis ${names.format(tied)}, ${score}.`;
  }
  return first!.isYou
    ? `La semana pasada ganaste, ${score}.`
    : `La semana pasada ganó ${first!.name}, ${score}.`;
}
