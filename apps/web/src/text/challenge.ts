import type { Run } from '@sudoku/model';

import type { Level } from '../engine';
import { LEVELS, clock, text } from './es';

const casillas = (cells: number) => `${cells} ${cells === 1 ? 'casilla' : 'casillas'}`;

export const challengeText = {
  challenge: 'Retar',
  challengeTip: 'Crea un enlace para que otra persona juegue contra esta partida.',
  notCreated: 'No se ha podido crear',
  title: 'Reto',
  by: (name: string, level: Level) => `${LEVELS[level]}, de ${name}`,
  terms: 'Mismo tablero y mismas reglas para todos. Gana quien tarde menos, y solo hay un intento.',
  invitation:
    'Pasa el enlace para que jueguen este mismo tablero cuando quieran. Aquí verás los tiempos de todos.',
  accept: 'Aceptar el reto',
  standings: 'Clasificación del reto',
  seeStandings: 'Clasificación',
  opening: 'Abriendo el reto',
  missing: { title: 'Este reto no existe', body: 'Puede que haya caducado. Revisa el enlace.' },
  failed: { title: 'No se ha podido abrir', body: 'Comprueba tu conexión y prueba otra vez.' },
  tryAgain: 'Probar otra vez',
  runDetail: ({ isWon, mistakes, hints, solved }: Run, total: number) =>
    isWon ? text.summary(mistakes, hints) : `Sin terminar, ${text.progress(solved, total)}`,
  share: (level: Level, elapsed: number) =>
    `Te reto en ennea: sudoku ${LEVELS[level].toLowerCase()} en ${timeOf(elapsed)}. ¿Puedes ganarme?`,

  against: (name: string | null) => (name ? `Reto de ${name}` : 'Contra una grabación'),
  recording: 'Grabación',
  recordingOffer:
    'Ahora mismo no hay nadie más buscando esto. Puedes seguir esperando o jugar una carrera contra una partida grabada de este nivel.',
  playRecording: 'Jugar contra una grabada',

  lead: (cells: number) => {
    if (cells === 0) return 'Vais igual';
    return cells > 0 ? `Le sacas ${casillas(cells)}` : `Te saca ${casillas(-cells)}`;
  },
  hasFinished: 'Ha terminado',
  won: (margin: number, name: string | null) =>
    `Has tardado ${timeOf(margin)} menos que ${name ?? 'la partida grabada'}.`,
  beaten: (margin: number, name: string | null) =>
    `${name ?? 'La partida grabada'} tardó ${timeOf(margin)} menos.`,
};

export function timeOf(milliseconds: number): string {
  return clock(Math.floor(milliseconds / 1000));
}
