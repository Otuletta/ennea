import type { Candidate, Hint, House, Level, Step, Technique } from '../engine';

export const LEVELS: Record<Level, string> = {
  beginner: 'Principiante',
  easy: 'Fácil',
  medium: 'Medio',
  hard: 'Difícil',
  expert: 'Experto',
  master: 'Maestro',
};

export interface Explanation {
  title: string;
  body: string;
  action: string;
}

const count = (amount: number, one: string, many: string) =>
  `${amount} ${amount === 1 ? one : many}`;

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

export function explain(hint: Hint): Explanation {
  switch (hint.type) {
    case 'fixMistakes':
      return hint.cells.length === 1
        ? { title: 'Hay un fallo', body: 'Este número no va aquí.', action: 'Borrarlo' }
        : { title: 'Hay fallos', body: 'Estos números no van aquí.', action: 'Borrarlos' };
    case 'reveal':
      return {
        title: 'Sin atajo',
        body: 'Ninguna técnica conocida resuelve esta posición. Te doy un número.',
        action: `Poner el ${hint.candidate.digit}`,
      };
    case 'deduce':
      return { ...TECHNIQUES[hint.step.technique](hint.step), action: actionFor(hint.step) };
  }
}

type Lesson = (step: Step) => Omit<Explanation, 'action'>;

const TECHNIQUES: Record<Technique, Lesson> = {
  fullHouse: (step) => ({
    title: 'Última casilla',
    body: `En ${house(step)} solo falta el ${placed(step)}.`,
  }),
  hiddenSingleInBlock: (step) => ({
    title: 'Único sitio',
    body: `En este bloque, el ${placed(step)} solo cabe aquí.`,
  }),
  hiddenSingleInLine: (step) => ({
    title: 'Único sitio',
    body: `En ${house(step)}, el ${placed(step)} solo cabe aquí.`,
  }),
  nakedSingle: (step) => ({
    title: 'Único número',
    body: `Descartados los demás, aquí solo puede ir el ${placed(step)}.`,
  }),
  pointing: (step) => ({
    title: 'En línea',
    body: `En el bloque, el ${reason(step)} solo cabe en una línea. El resto de esa línea se queda sin él.`,
  }),
  claiming: (step) => ({
    title: 'Encerrado',
    body: `En ${house(step)}, el ${reason(step)} solo cabe dentro de un bloque. El resto del bloque se queda sin él.`,
  }),
  nakedPair: (step) => ({ title: 'Pareja', body: shared(step, 'dos') }),
  nakedTriple: (step) => ({ title: 'Trío', body: shared(step, 'tres') }),
  nakedQuad: (step) => ({ title: 'Cuarteto', body: shared(step, 'cuatro') }),
  hiddenPair: (step) => ({ title: 'Pareja oculta', body: reserved(step, 'dos') }),
  hiddenTriple: (step) => ({ title: 'Trío oculto', body: reserved(step, 'tres') }),
  hiddenQuad: (step) => ({ title: 'Cuarteto oculto', body: reserved(step, 'cuatro') }),
  xWing: (step) => ({ title: 'X-Wing', body: fish(step, 'dos') }),
  swordfish: (step) => ({ title: 'Pez espada', body: fish(step, 'tres') }),
  jellyfish: (step) => ({ title: 'Medusa', body: fish(step, 'cuatro') }),
  skyscraper: (step) => ({
    title: 'Rascacielos',
    body: `El ${reason(step)} tiene dos sitios en cada línea marcada, y dos de ellos se ven entre sí. Al menos uno de los otros dos lo lleva: lo que ven ambos se queda sin él.`,
  }),
  twoStringKite: (step) => ({
    title: 'Cometa',
    body: `El ${reason(step)} tiene dos sitios en la fila y dos en la columna, y un bloque las une. Una de las puntas lo lleva: lo que ven ambas se queda sin él.`,
  }),
  xyWing: (step) => ({
    title: 'XY-Wing',
    body: `Cada casilla marcada tiene dos opciones. Sea cual sea la del centro, una de las otras dos será el ${removed(step)}.`,
  }),
  xyzWing: (step) => ({
    title: 'XYZ-Wing',
    body: `Una de las tres casillas marcadas será el ${removed(step)}. Lo que ven las tres se queda sin él.`,
  }),
  wWing: (step) => ({
    title: 'W-Wing',
    body: `Las dos casillas iguales no pueden ser a la vez el ${bridge(step)}. Una de ellas será el ${removed(step)}.`,
  }),
  uniqueRectangle: () => ({
    title: 'Rectángulo único',
    body: 'Si las cuatro esquinas quedaran con los mismos dos números, habría dos soluciones. Este sudoku solo tiene una.',
  }),
  bugPlusOne: (step) => ({
    title: 'La que sobra',
    body: `Todas las casillas libres tienen dos opciones menos esta. Para que haya una sola solución, aquí va el ${placed(step)}.`,
  }),
  xChain: (step) => ({
    title: 'Cadena',
    body: `Sigue la línea: si un extremo no es ${reason(step)}, el otro sí. Lo que ven ambos se queda sin él.`,
  }),
  xyChain: (step) => ({
    title: 'Cadena de parejas',
    body: `Sigue la línea: uno de los dos extremos será el ${removed(step)}. Lo que ven ambos se queda sin él.`,
  }),
  alternatingChain: () => ({
    title: 'Cadena alterna',
    body: 'Sigue la línea: uno de los dos extremos es cierto. Lo que choca con ambos queda descartado.',
  }),
};

function shared(step: Step, amount: string): string {
  return `Estas ${amount} casillas se reparten ${eachReason(step)}. Las demás de la zona se quedan sin ellos.`;
}

function reserved(step: Step, amount: string): string {
  return `En estas ${amount} casillas van ${eachReason(step)}, porque no caben en otro sitio. Los demás números sobran ahí.`;
}

function fish(step: Step, amount: string): string {
  const inRows = step.evidence.houses[0]?.kind === 'row';
  const [bases, covers] = inRows ? ['filas', 'columnas'] : ['columnas', 'filas'];
  return `En ${amount} ${bases}, el ${reason(step)} solo cabe en las mismas ${amount} ${covers}. El resto de esas ${covers} se queda sin él.`;
}

function house(step: Step): string {
  const [{ kind, index }] = step.evidence.houses as [House];
  if (kind === 'block') return 'este bloque';
  return `la ${kind === 'row' ? 'fila' : 'columna'} ${index + 1}`;
}

function placed({ conclusion }: Step): number | undefined {
  return conclusion.type === 'place' ? conclusion.candidates.digit : undefined;
}

function removed({ conclusion }: Step): string {
  return conclusion.type === 'eliminate' ? digitsOf(conclusion.candidates) : '';
}

function bridge({ conclusion, evidence }: Step): string {
  const gone = conclusion.type === 'eliminate' ? conclusion.candidates[0]?.digit : undefined;
  return digitsOf(evidence.candidates.filter(({ digit }) => digit !== gone));
}

function reason({ evidence }: Step): string {
  return digitsOf(evidence.candidates);
}

function eachReason({ evidence }: Step): string {
  return list(distinct(evidence.candidates).map((digit) => `el ${digit}`));
}

function digitsOf(candidates: Candidate[]): string {
  return list(distinct(candidates));
}

function distinct(candidates: Candidate[]): number[] {
  return [...new Set(candidates.map(({ digit }) => digit))].sort();
}

function list(items: (number | string)[]): string {
  return new Intl.ListFormat('es').format(items.map(String));
}

function actionFor({ conclusion }: Step): string {
  if (conclusion.type === 'place') return `Poner el ${conclusion.candidates.digit}`;
  return conclusion.candidates.length === 1 ? 'Descartarlo' : 'Descartarlos';
}
