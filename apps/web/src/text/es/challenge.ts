import type { Run } from '@sudoku/model';

import type { Level } from '../../engine';
import { timeOf } from '../formats';
import { count } from './formats';
import { LEVELS, text } from './general';

const casillas = (cells: number) => count(cells, 'casilla', 'casillas');

export const challengeText = {
  challenge: 'Retar',
  challengeTip: 'Crea un enlace para que otra persona juegue contra esta partida.',
  notCreated: 'No se ha podido crear',
  own: 'Tu reto',
  invitation: (level: Level, elapsed: number) =>
    `${LEVELS[level]}, en ${timeOf(elapsed)}. Pásale el reto a quien quieras. Jugará este mismo tablero, cuando pueda.`,
  terms: (level: Level, elapsed: number) =>
    `${LEVELS[level]}. Lo soltó en ${timeOf(elapsed)}. Mismo tablero, y solo hay un intento.`,
  accept: 'Aceptar el reto',
  standings: 'Clasificación del reto',
  seeStandings: 'Clasificación',
  seeTimes: 'Ver los tiempos',
  ahead: 'Vas en cabeza',
  place: (place: number, players: number) => `Puesto ${place} de ${players}`,
  alone: 'Nadie más lo ha terminado todavía.',
  unsent: 'Tu resultado se enviará cuando vuelva la conexión.',
  opening: 'Abriendo el reto',
  missing: { title: 'Este reto no existe', body: 'Puede que haya caducado. Revisa el enlace.' },
  failed: { title: 'No se ha podido abrir', body: 'Comprueba tu conexión y prueba otra vez.' },
  tryAgain: 'Probar otra vez',
  runDetail: ({ isWon, mistakes, hints, solved }: Run, total: number) =>
    isWon ? text.summary(mistakes, hints) : `Sin terminar, ${text.progress(solved, total)}`,
  share: (level: Level, elapsed: number) =>
    `Te reto en Enneada: sudoku ${LEVELS[level].toLowerCase()} en ${timeOf(elapsed)}. ¿Puedes ganarme?`,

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
