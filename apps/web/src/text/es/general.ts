import type {
  Award,
  Level,
  Mode,
  Person,
  Reaction,
  ReportReason,
  RecordView,
  Score,
  SignInWay,
} from '@sudoku/model';

import { count, list, numeral } from './formats';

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
  sprint: 'Contrarreloj',
  duel: 'Duelo',
  conquest: 'Conquista',
  lines: 'Tres en raya',
  survival: 'Supervivencia',
  coop: 'En equipo',
};

export const MODE_DETAILS: Record<Mode, string> = {
  race: 'Cada uno en su tablero. Gana quien lo llena antes.',
  sprint: 'Tres minutos. Gana quien más casillas acierta.',
  duel: 'Uno contra uno. Cada acierto tira de la cuerda, y los difíciles tiran más.',
  conquest: 'Un tablero para todos. Cada casilla es de quien la resuelve.',
  lines: 'Gana quien se queda tres bloques en línea.',
  survival: 'Cada poco cae quien va último.',
  coop: 'Todos juntos en el mismo tablero.',
};

export const REACTIONS: Record<Reaction, { face: string; name: string }> = {
  clap: { face: '👏', name: 'Aplauso' },
  fire: { face: '🔥', name: 'Fuego' },
  laugh: { face: '😂', name: 'Risa' },
  wow: { face: '😮', name: 'Asombro' },
  cry: { face: '😭', name: 'Llanto' },
  hurry: { face: '⏳', name: 'Date prisa' },
};

export const REPORTS: Record<ReportReason, string> = {
  abuse: 'Insultos o acoso',
  name: 'Nombre ofensivo',
  spam: 'Molesta en el chat',
  cheating: 'Hace trampas',
  other: 'Otra cosa',
};

export const WAYS: Record<SignInWay, string> = {
  google: 'Google',
  apple: 'Apple',
  email: 'Correo',
};

const CODE_PROBLEMS: Record<string, string> = {
  INVALID_OTP: 'Ese código no es. Prueba otra vez.',
  OTP_EXPIRED: 'Ese código ha caducado. Pide otro.',
  TOO_MANY_ATTEMPTS: 'Demasiados intentos. Pide otro código.',
  INVALID_EMAIL: 'Ese correo no parece correcto.',
};

const TOO_MANY_REQUESTS = 429;

export function codeProblem({ status, code }: { status: number; code: string }): string {
  if (status === TOO_MANY_REQUESTS) return 'Demasiados intentos. Espera un minuto.';
  return CODE_PROBLEMS[code] ?? text.notOpened;
}

export const COPY_LABELS = {
  done: 'Copiado',
  failed: 'No se ha podido copiar',
};

export const text = {
  description: 'Sudokus graduados por lo que cuesta resolverlos.',
  newGame: 'Nueva partida',
  losesProgress: 'La partida actual se perderá.',
  mistakeLimit: 'Límite de fallos',
  limit: (limit: number | null) =>
    limit === null ? 'Sin límite' : count(limit, 'fallo', 'fallos'),
  daily: 'Sudoku del día',
  dailyShort: 'Del día',
  dailyState: (isDone: boolean, streak: number) =>
    ['Sudoku del día', isDone && 'resuelto', streak > 1 && `racha de ${streak} días`]
      .filter(Boolean)
      .join(', '),
  dailyStreak: (days: number) => `Racha del día: ${count(days, 'día', 'días')}`,
  dailyLevel: (level: Level) => `Sudoku del día, ${LEVELS[level].toLowerCase()}`,
  streak: (days: number) => (days > 1 ? `Llevas ${days} días seguidos.` : 'Mañana tienes otro.'),
  shareResult: 'Compartir',
  copyResult: 'Copiar resultado',
  hint: 'Pista',
  hintsLeft: (left: number) => (left === 0 ? 'Sin pistas' : count(left, 'pista', 'pistas')),
  notes: 'Notas',
  notesTip: 'Con Mayús y un número apuntas una sola nota.',
  autoNotes: 'Autonotas',
  autoNotesShort: 'Auto',
  autoNotesTip: 'Apunta en cada casilla vacía los números que caben.',
  erase: 'Borrar',
  undo: 'Deshacer',
  redo: 'Rehacer',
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
  retry: 'Otra vez',
  won: 'Resuelto',
  lost: 'Casi',
  remaining: (cells: number) =>
    `${cells === 1 ? 'Queda' : 'Quedan'} ${count(cells, 'casilla', 'casillas')}`,
  left: (cells: number) => `${cells === 1 ? 'Queda' : 'Quedan'} ${cells}`,
  mistakes: (made: number, limit: number | null) => {
    if (made === 0) return 'Sin fallos';
    const mistakes = count(made, 'fallo', 'fallos');
    return limit === null ? mistakes : `${mistakes} de ${limit}`;
  },
  summary: (mistakes: number, hints: number) => {
    if (mistakes === 0 && hints === 0) return 'Sin fallos y sin pistas.';
    if (hints === 0) return `Con ${count(mistakes, 'fallo', 'fallos')} y sin pistas.`;
    if (mistakes === 0) return `Sin fallos y con ${count(hints, 'pista', 'pistas')}.`;
    return `Con ${count(mistakes, 'fallo', 'fallos')} y ${count(hints, 'pista', 'pistas')}.`;
  },
  outOfMistakes: (limit: number, time: string) =>
    `${count(limit, 'fallo', 'fallos')} en ${time}. El nudo sigue atado.`,
  score: ({ total, multiplier, climb }: Score, counting: boolean, isRecord: boolean) => {
    const points = count(total, 'punto', 'puntos');
    if (!counting) return isRecord ? `${points}, récord` : points;
    const next = climb ? `, faltan ${climb.needed - climb.taken} para ×${multiplier + 1}` : '';
    return `${points}, racha ×${multiplier}${next}`;
  },
  record: 'Récord',
  bonus: (points: number) => `+${numeral(points)} por el tiempo`,
  progress: (solved: number, total: number) => `${solved} / ${total}`,
  recordIn: (level: Level) => `Tu récord en ${LEVELS[level]}`,
  bestIn: (level: Level, best: number) => `Tu récord en ${LEVELS[level]}: ${numeral(best)}`,
  earned: ({ digits, time }: Score, best: number | null = null) => {
    const parts =
      time > 0
        ? `${numeral(digits)} puntos por los números y ${numeral(time)} por el tiempo.`
        : `${count(digits, 'punto', 'puntos')} por los números.`;
    return best === null ? parts : `${parts} Tu récord: ${numeral(best)}.`;
  },
  title: 'ennea',
  settings: 'Ajustes',
  appearance: 'Aspecto',
  themes: { light: 'Claro', dark: 'Oscuro' },
  language: 'Idioma',
  startWithNotes: 'Autonotas al empezar',
  privacy: 'Privacidad',
  home: 'Inicio',
  openMenu: 'Abrir el menú',
  closeMenu: 'Cerrar el menú',
  previousLevel: 'Nivel anterior',
  nextLevel: 'Nivel siguiente',
  play: 'Jugar',
  alone: 'Solo',
  online: 'Online',
  friends: 'Amigos',
  moreWays: 'Más formas de jugar',
  levels: 'Niveles',
  modes: 'Modos de juego',
  onlineAdvice: 'Cualquiera puede entrar, sin cuenta.',
  playingAs: 'Juegas como',
  searching: 'Buscando',
  codeAdvice: 'Son seis cifras. Te las da quien creó la sala.',
  seatsTaken: (players: number, seats: number) => `${players} de ${seats}`,
  askLeave: '¿Salir de la partida?',
  leavingIsFinal: 'No podrás volver a esta partida.',
  stay: 'Seguir jugando',
  leave: 'Salir',
  chooseSearch: 'Elige modo y nivel. Te emparejamos con quien busque lo mismo.',
  waysToPlay: 'Formas de jugar',
  searchDetail: 'Contra alguien que busque el mismo modo y nivel.',
  needsAccount: 'Hace falta una cuenta',
  notConnected: 'Sin conexión',
  noAccounts: 'Las cuentas no están disponibles',
  onlineStaysOpen: 'Puedes jugar solo u online sin una.',
  createRoom: 'Crear sala',
  createDetail: 'Eliges modo y nivel e invitas a quien quieras. Hasta 16.',
  haveCode: 'Tengo un código',
  roomCode: 'Código de la sala',
  yourName: 'Tu nombre',
  continueGame: 'Seguir la partida',
  discardGame: 'Descartar la partida',
  askDiscard: '¿Descartar la partida?',
  discard: 'Descartar',
  no: 'No',
  tryAgain: 'Reintentar',
  notOpened: 'No se ha podido conectar. Prueba otra vez.',

  yourFriends: 'Tus amigos',
  addFriend: 'Agregar amigo',
  friendsAdvice: 'Mira quién está en línea e invita a jugar.',
  addAdvice: 'Pasa tu número o agrega a alguien con el suyo.',
  typeTheirs: 'Escribe el número de quien quieras agregar.',
  yourNumber: 'Tu número',
  theirNumber: 'Su número',
  addMe: 'Agrégame en ennea',
  sendRequest: 'Enviar solicitud',
  digitsLeft: (digits: number) => (digits === 1 ? 'Falta una cifra' : `Faltan ${digits} cifras`),
  send: 'Enviar',
  fromLink: 'Este es el número de quien te ha pasado el enlace.',
  friendsNeedAccount: 'Con una cuenta puedes agregar amigos e invitarlos a tus salas.',
  linkNeedsAccount: 'Entra en tu cuenta para agregar a quien te ha pasado el enlace.',
  noFriends: 'Aún no tienes amigos',
  onlineNow: (friends: number) => `${friends} en línea`,
  nameless: 'Sin nombre',
  personStatus: ({ bond, isOnline }: Person): string => {
    if (bond === 'asks') return 'Solicitud';
    if (bond === 'asked') return 'Pendiente';
    return isOnline ? 'En línea' : 'Desconectado';
  },
  aboutPerson: ({ bond, isOnline }: Person, name: string) => {
    if (bond === 'asks') return `${name} quiere agregarte.`;
    if (bond === 'asked') return `${name} aún no ha aceptado tu solicitud.`;
    return isOnline ? `${name} está en línea.` : `${name} no está en línea ahora.`;
  },
  requestSent: (name: string) => `Solicitud enviada a ${name}.`,
  nowFriends: (name: string) => `${name} ya está entre tus amigos.`,
  alreadyAdded: 'Ya tenías a esta persona en tu lista.',
  numberUnknown: 'Nadie tiene ese número.',
  numberIsYours: 'Ese es tu número.',
  accept: 'Aceptar',
  acceptPerson: (name: string) => `Aceptar a ${name}`,
  decline: 'Rechazar',
  invite: 'Invitar',
  invitePerson: (name: string) => `Invitar a ${name}`,
  inviteSent: 'Invitación enviada',
  inviteFriends: 'Invitar amigos',
  isHere: 'En la sala',
  remove: 'Quitar',
  cancelRequest: 'Cancelar solicitud',
  askRemove: (name: string) => `¿Quitar a ${name} de tus amigos?`,
  invitesYou: (name: string) => `${name} te invita a su sala`,
  notNow: 'Ahora no',
  pendingRequests: (requests: number) => count(requests, 'solicitud', 'solicitudes'),

  account: 'Tu cuenta',
  signIn: 'Entrar en tu cuenta',
  hello: 'Hola',
  chooseName: '¿Qué nombre quieres que se vea?',
  whoSeesName: 'Lo verán tus amigos y quien juegue contigo. Puedes cambiarlo cuando quieras.',
  useName: 'Usar este nombre',
  whyAccount: 'Para tener amigos y guardar tus récords.',
  ways: 'Formas de entrar',
  notSignedIn: 'No se ha podido entrar. Prueba otra vez.',
  openingAccount: 'Abriendo tu cuenta',
  codeByEmail: 'Te mandamos un código. Sin contraseñas.',
  askEmail: '¿Cuál es tu correo?',
  yourEmail: 'Tu correo',
  sendCode: 'Enviar código',
  askCode: 'Escribe el código',
  codeSent: (email: string) => `Lo hemos enviado a ${email}`,
  emailCode: 'Código del correo',
  changeEmail: 'Cambiar correo',
  sendAnother: 'Enviar otro',
  back: 'Volver',
  signOut: 'Cerrar sesión',
  deleteAccount: 'Borrar cuenta',
  deletesEverything: 'Se borran tu cuenta, tus resultados y tus amigos. No se puede deshacer.',
  deleteForever: 'Borrar para siempre',
  cancel: 'Cancelar',
  records: 'Récords',
  wins: (won: number, mode: RecordView['mode']) =>
    mode === 'solo' ? count(won, 'resuelto', 'resueltos') : count(won, 'ganada', 'ganadas'),
  allWins: (won: number, mode: RecordView['mode']) => `${text.wins(won, mode)} en total`,
  bestScores: 'Tus mejores puntos. Con una cuenta, también tus tiempos.',
  unplayed: 'Sin jugar',

  review: 'Repasar',
  leaveReview: 'Salir del repaso',
  timeline: 'Momento de la partida',
  playReplay: 'Ver la partida',
  pauseReplay: 'Parar',
  watch: 'Ver',
  moments: 'Momentos',
  momentsOf: (name: string) => `Momentos de ${name}`,
  noMoments: 'Sin atascos.',
  noMomentsOf: (name: string) => `${name}: sin atascos.`,
  stuck: 'sin avanzar',
  stalled: (time: string, lasted: string) => `${lasted} sin avanzar, ${time}`,
  turningPoint: 'Momento decisivo',
  move: ({ points, multiplier }: Award, name: string, time: string) =>
    [`+${numeral(points * multiplier)}`, name, time].filter(Boolean).join(', '),
  speed: (speed: number) => `Velocidad ×${speed}`,

  room: 'Sala',
  askName: '¿Cómo te llamas?',
  invited: (code: string) => `Sala ${code}`,
  enter: 'Entrar',
  shareLink: 'Compartir enlace',
  copyLink: 'Copiar enlace',
  copyCode: 'Copiar código',
  share: 'Entra quien tenga el código o el enlace.',
  mode: 'Modo',
  level: 'Nivel',
  modeAndLevel: 'Modo y nivel',
  players: 'Jugadores',
  hosting: 'Líder',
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

  playersIn: (players: number) => count(players, 'jugador', 'jugadores'),
  seeOptions: 'Opciones',
  befriend: 'Agregar a amigos',
  befriendWithAccount: 'Hace falta que entres en tu cuenta.',
  playsAsGuest: 'Juega sin cuenta.',
  acceptFriend: 'Aceptar como amigo',
  friendAsked: 'Solicitud enviada',
  areFriends: 'Ya está entre tus amigos',
  passHost: 'Hacer líder',
  leads: 'Ahora lleva la sala',
  youLead: 'Ahora llevas tú la sala',
  kick: 'Expulsar de la sala',
  kickNow: 'Expulsar',
  askKick: (name: string) => `¿Expulsar a ${name}?`,
  kickIsFinal: 'Saldrá ahora mismo y no podrá volver a esta sala.',
  report: 'Denunciar',
  reportPerson: (name: string) => `Denunciar a ${name}`,
  reportWhy: '¿Qué ha pasado?',
  reportDetails: 'Cuéntanos más, si quieres',
  sendReport: 'Enviar denuncia',
  reportSent: 'Denuncia enviada',
  reportThanks: 'Denuncia enviada. La leeremos y veremos qué hacer. Gracias por avisar.',
  reportFailed: (contact: string) => `No se ha podido enviar. Escríbenos a ${contact}.`,

  chat: 'Chat',
  unreadChat: (lines: number) => `Chat, ${count(lines, 'mensaje nuevo', 'mensajes nuevos')}`,
  reactions: 'Reacciones',
  message: 'Mensaje',
  writeMessage: 'Escribe algo',
  nothingSaid: 'Aún no ha escrito nadie.',
  tooFast: 'Vas muy rápido. Espera un momento.',

  findMatch: 'Buscar partida',
  lookingFor: 'Buscamos a alguien que quiera jugar a lo mismo.',
  nobodyYet: 'Ahora mismo no hay nadie más buscando esto. Empezáis en cuanto llegue alguien.',
  startsSoon: (seconds: number) =>
    seconds > 0 ? `Empieza en ${seconds} s. Aún puede entrar más gente.` : 'Empieza ya.',
  stopSearching: 'Dejar de buscar',
  searchAnother: 'Buscar otra',

  cellsSolved: (cells: number) => count(cells, 'casilla', 'casillas'),
  position: (place: number, sides: number) => `Puesto ${place} de ${sides}`,
  points: (points: number) => count(points, 'punto', 'puntos'),
  fewPoints: (points: number) => `${numeral(points)} pts`,
  total: ({ total, time }: Score) =>
    `${count(total, 'punto', 'puntos')}${time > 0 ? `, ${numeral(time)} por el tiempo` : ''}`,
  pointsUnit: (points: number): string => (points === 1 ? 'punto' : 'puntos'),
  blocks: (blocks: number) => count(blocks, 'bloque', 'bloques'),
  lead: (points: number) => {
    if (points === 0) return 'Igualados';
    return points > 0 ? `Ganas por ${points}` : `Pierdes por ${-points}`;
  },
  rope: 'Cuerda',
  blockMap: 'Bloques conquistados',
  you: 'Tú',
  cutIn: (time: string) => `Caída en ${time}`,
  inDanger: 'Vas último',
  eliminated: 'Eliminado',
  keepWatching: (place: number, sides: number) =>
    `Has quedado ${place} de ${sides}. Puedes quedarte a mirar.`,
  frozen: 'Congelado',
  seconds: (seconds: number) => `${seconds} s`,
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
  rematch: 'Revancha',
  acceptRematch: 'Aceptar revancha',
  wantsRematch: 'Quiere la revancha',
  waitingRematch: (names: string[]) =>
    `Esperando a ${names.length > 2 ? names.length : list(names)}`,
  backToRoom: 'Volver a la sala',
  hostDecides: (name: string) => `Cuando ${name} vuelva a la sala, irás también.`,

  connecting: 'Entrando en la sala',
  reconnecting: 'Sin conexión. Reintentando.',
  ends: {
    missing: { title: 'Esta sala no existe', body: 'Puede que haya caducado. Revisa el código.' },
    full: { title: 'La sala está llena', body: 'Caben 16 jugadores.' },
    started: { title: 'Ya están jugando', body: 'Podrás entrar cuando terminen esta partida.' },
    replaced: {
      title: 'Sala abierta en otra pestaña',
      body: 'Sigue jugando allí, o vuelve a entrar desde aquí.',
    },
    kicked: {
      title: 'Te han expulsado de la sala',
      body: 'Puedes crear otra o entrar en una distinta.',
    },
    left: { title: 'Has salido de la sala', body: 'Puedes volver mientras siga abierta.' },
    failed: { title: 'Algo ha fallado', body: 'La sala ha cortado la conexión.' },
    membersOnly: { title: 'Hace falta una cuenta', body: 'Entra y vuelves directo a la sala.' },
  },

  cell: (row: number, column: number, content: string) =>
    `Fila ${row}, columna ${column}, ${content}`,
  emptyCell: 'vacía',
  cellNotes: (digits: number[]) => `notas ${list(digits)}`,
  wrongDigit: (digit: number) => `${digit}, incorrecto`,
  digit: (digit: number, left: number) =>
    left === 0 ? `${digit}, completo` : `${digit}, ${left === 1 ? 'falta' : 'faltan'} ${left}`,
};
