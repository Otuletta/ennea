import type { Level, Mode } from '@sudoku/model';

import { count, list } from './lists';

export const LEVELS: Record<Level, string> = {
  beginner: 'Principiante',
  easy: 'Fácil',
  medium: 'Medio',
  hard: 'Difícil',
  expert: 'Experto',
  master: 'Maestro',
};

export const LEVEL_DETAILS: Record<Level, string> = {
  beginner: 'Un solo hueco por bloque',
  easy: 'Filas, columnas y descartes',
  medium: 'Parejas, tríos y líneas',
  hard: 'X-Wing, rascacielos y cuartetos',
  expert: 'Cadenas y peces',
  master: 'Cadenas alternas',
};

export const MODES: Record<Mode, string> = {
  race: 'Carrera',
  duel: 'Duelo',
  conquest: 'Conquista',
  lines: 'Tres en raya',
  survival: 'Supervivencia',
  coop: 'En equipo',
};

export const MODE_DETAILS: Record<Mode, string> = {
  race: 'Cada uno en su tablero. Gana quien lo llena antes.',
  duel: 'Uno contra uno. Cada acierto tira de la cuerda, y los difíciles tiran más.',
  conquest: 'Un tablero para todos. Cada casilla es de quien la resuelve.',
  lines: 'Un tablero para todos. Gana quien se queda tres bloques en línea.',
  survival: 'Cada uno en su tablero. Cada poco cae quien va último.',
  coop: 'Todos juntos en el mismo tablero.',
};

export const text = {
  newGame: 'Nueva partida',
  losesProgress: 'La partida actual se perderá.',
  hint: 'Pista',
  hintsLeft: (left: number) => (left === 0 ? 'Sin pistas' : count(left, 'pista', 'pistas')),
  notes: 'Notas',
  erase: 'Borrar',
  undo: 'Deshacer',
  pause: 'Pausar',
  resume: 'Seguir',
  lightMode: 'Modo claro',
  darkMode: 'Modo oscuro',
  close: 'Cerrar',
  board: 'Tablero',
  tools: 'Herramientas',
  digits: 'Números',
  options: 'Opciones',
  playAnother: 'Otra partida',
  retry: 'Reintentar',
  won: 'Resuelto',
  lost: 'Se acabó',
  remaining: (cells: number) =>
    `${cells === 1 ? 'Queda' : 'Quedan'} ${count(cells, 'casilla', 'casillas')}`,
  mistakes: (made: number, limit: number | null) =>
    limit === null
      ? count(made, 'fallo', 'fallos')
      : `${count(made, 'fallo', 'fallos')} de ${limit}`,
  summary: (mistakes: number, hints: number) => {
    if (mistakes === 0 && hints === 0) return 'Sin fallos y sin pistas.';
    if (hints === 0) return `Con ${count(mistakes, 'fallo', 'fallos')} y sin pistas.`;
    if (mistakes === 0) return `Sin fallos y con ${count(hints, 'pista', 'pistas')}.`;
    return `Con ${count(mistakes, 'fallo', 'fallos')} y ${count(hints, 'pista', 'pistas')}.`;
  },
  outOfMistakes: (limit: number) => `Has llegado a ${count(limit, 'fallo', 'fallos')}.`,
  title: 'Sudoku',
  home: 'Inicio',
  alone: 'Solo',
  friends: 'Con amigos',
  world: 'Con el mundo',
  levels: 'Niveles',
  modes: 'Modos de juego',
  chooseLevel: '¿Cuánto quieres pensar hoy?',
  chooseRoom: 'Crea una sala o entra con un código.',
  chooseWorld: 'Te emparejamos con quien busque el mismo modo y nivel.',
  rooms: 'Salas',
  createRoom: 'Crear sala',
  createDetail: 'Dentro eliges el modo y el nivel, e invitas a quien quieras. Hasta 8.',
  haveCode: 'Tengo un código',
  roomCode: 'Código de la sala',
  yourName: 'Tu nombre',
  continueGame: 'Seguir la partida',
  notOpened: 'No se ha podido conectar. Prueba otra vez.',

  review: 'Repasar',
  leaveReview: 'Salir del repaso',
  timeline: 'Momento de la partida',
  playReplay: 'Ver la partida',
  pauseReplay: 'Parar',
  stalls: 'Atascos',
  noStalls: 'Sin atascos.',
  stallsOf: (name: string) => `Atascos de ${name}`,
  noStallsOf: (name: string) => `${name}: sin atascos.`,
  stalled: (time: string, lasted: string) => `${lasted} sin avanzar desde ${time}`,
  turningPoint: 'Momento decisivo',
  bestMoves: 'Mejores jugadas',
  bestMove: (points: number, name: string, time: string) => `+${points}, ${name}, ${time}`,

  room: 'Sala',
  askName: '¿Cómo te llamas?',
  invited: (code: string) => `Sala ${code}`,
  enter: 'Entrar',
  copyLink: 'Copiar enlace',
  copied: 'Copiado',
  notCopied: 'No se ha podido copiar',
  share: 'Entra quien tenga el código o el enlace.',
  mode: 'Modo',
  level: 'Nivel',
  players: 'Jugadores',
  hosting: 'Anfitrión',
  isReady: 'Listo',
  offline: 'Sin conexión',
  joinTeam: (name: string) => `Ir con ${name}`,
  goAlone: 'Ir por libre',
  start: 'Empezar',
  ready: 'Estoy listo',
  notReady: 'Todavía no',
  duelInTeams: 'Dos equipos. Cada acierto tira de la cuerda, y los difíciles tiran más.',
  needsRivals: 'Falta un rival',
  waitingFor: (names: string[]) =>
    `${names.length === 1 ? 'Falta' : 'Faltan'} ${names.length > 3 ? names.length : list(names)}`,
  waitingForHost: (name: string) => `${name} empieza la partida.`,
  leaveRoom: 'Salir de la sala',

  findMatch: 'Buscar partida',
  lookingFor: 'Buscamos a alguien que quiera jugar a lo mismo.',
  nobodyYet: 'Ahora mismo no hay nadie más buscando esto. Empezáis en cuanto llegue alguien.',
  startsSoon: (seconds: number) =>
    seconds > 0 ? `Empieza en ${seconds} s. Aún puede entrar más gente.` : 'Empieza ya.',
  stopSearching: 'Dejar de buscar',
  searchAnother: 'Buscar otra',

  position: (place: number, sides: number) => `Puesto ${place} de ${sides}`,
  points: (points: number) => count(points, 'punto', 'puntos'),
  blocks: (blocks: number) => count(blocks, 'bloque', 'bloques'),
  lead: (points: number) => {
    if (points === 0) return 'Igualados';
    return points > 0 ? `Ganas por ${points}` : `Pierdes por ${-points}`;
  },
  rope: 'Cuerda',
  blockMap: 'Bloques conquistados',
  you: 'Tú',
  cutIn: (time: string) => `Próxima caída en ${time}`,
  inDanger: 'Vas último',
  eliminated: 'Eliminado',
  keepWatching: (place: number, sides: number) =>
    `Has quedado ${place} de ${sides}. Puedes quedarte a mirar.`,
  frozen: (seconds: number) => `Congelado ${seconds} s`,
  ping: 'Señalar',
  rivals: 'Rivales',
  team: 'Equipo',
  gaveUp: 'Se ha ido',
  startsIn: (seconds: number) => `Empieza en ${seconds}`,

  victory: 'Has ganado',
  teamVictory: 'Habéis ganado',
  coopVictory: 'Resuelto entre todos',
  coopAbandoned: 'Partida terminada',
  defeat: (name: string) => `Gana ${name}`,
  teamDefeat: (names: string) => `Ganan ${names}`,
  tie: 'Empate',
  standings: 'Clasificación',
  backToRoom: 'Volver a la sala',
  hostDecides: (name: string) => `Cuando ${name} vuelva a la sala, irás también.`,

  connecting: 'Entrando en la sala',
  reconnecting: 'Sin conexión. Reintentando.',
  ends: {
    missing: { title: 'Esta sala no existe', body: 'Puede que haya caducado. Revisa el código.' },
    full: { title: 'La sala está llena', body: 'Caben 8 jugadores.' },
    started: { title: 'Ya están jugando', body: 'Podrás entrar cuando terminen esta partida.' },
    replaced: {
      title: 'Sala abierta en otra pestaña',
      body: 'Sigue jugando allí, o vuelve a entrar desde aquí.',
    },
    left: { title: 'Has salido de la sala', body: 'Puedes volver mientras siga abierta.' },
    failed: { title: 'Algo ha fallado', body: 'La sala ha cortado la conexión.' },
  },

  cell: (row: number, column: number, content: string) =>
    `Fila ${row}, columna ${column}, ${content}`,
  emptyCell: 'vacía',
  cellNotes: (digits: number[]) => `notas ${list(digits)}`,
  wrongDigit: (digit: number) => `${digit}, incorrecto`,
  digit: (digit: number, left: number) =>
    left === 0 ? `${digit}, completo` : `${digit}, ${left === 1 ? 'falta' : 'faltan'} ${left}`,
};

export function clock(seconds: number): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  const rest = pad(seconds % 60);
  return hours > 0 ? `${hours}:${pad(minutes)}:${rest}` : `${minutes}:${rest}`;
}

export function duration(milliseconds: number): string {
  const seconds = Math.round(milliseconds / 1000);
  return seconds < 60 ? `${seconds} s` : clock(seconds);
}
