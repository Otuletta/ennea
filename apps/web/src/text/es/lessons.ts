import type { Hint, Step, Technique } from '../../engine';
import type { Explanation } from '../shapes';
import { bridge, houseOf, placed, reasons, removed } from '../steps';
import { list } from './formats';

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
      return {
        title: TECHNIQUE_NAMES[hint.step.technique],
        body: LESSONS[hint.step.technique](hint.step),
        action: actionFor(hint.step),
      };
  }
}

type Lesson = (step: Step) => string;

const TECHNIQUE_NAMES: Record<Technique, string> = {
  fullHouse: 'Última casilla',
  hiddenSingleInBlock: 'Único sitio',
  hiddenSingleInLine: 'Único sitio',
  nakedSingle: 'Único número',
  pointing: 'En línea',
  claiming: 'Encerrado',
  nakedPair: 'Pareja',
  nakedTriple: 'Trío',
  nakedQuad: 'Cuarteto',
  hiddenPair: 'Pareja oculta',
  hiddenTriple: 'Trío oculto',
  hiddenQuad: 'Cuarteto oculto',
  xWing: 'X-Wing',
  swordfish: 'Pez espada',
  jellyfish: 'Medusa',
  skyscraper: 'Rascacielos',
  twoStringKite: 'Cometa',
  xyWing: 'XY-Wing',
  xyzWing: 'XYZ-Wing',
  wWing: 'W-Wing',
  uniqueRectangle: 'Rectángulo único',
  bugPlusOne: 'La que sobra',
  xChain: 'Cadena',
  xyChain: 'Cadena de parejas',
  alternatingChain: 'Cadena alterna',
};

const LESSONS: Record<Technique, Lesson> = {
  fullHouse: (step) => `En ${house(step)} solo falta el ${placed(step)}.`,
  hiddenSingleInBlock: (step) => `En este bloque, el ${placed(step)} solo cabe aquí.`,
  hiddenSingleInLine: (step) => `En ${house(step)}, el ${placed(step)} solo cabe aquí.`,
  nakedSingle: (step) => `Descartados los demás, aquí solo puede ir el ${placed(step)}.`,
  pointing: (step) =>
    `En el bloque, el ${list(reasons(step))} solo cabe en una línea. El resto de esa línea se queda sin él.`,
  claiming: (step) =>
    `En ${house(step)}, el ${list(reasons(step))} solo cabe dentro de un bloque. El resto del bloque se queda sin él.`,
  nakedPair: (step) => shared(step, 'dos'),
  nakedTriple: (step) => shared(step, 'tres'),
  nakedQuad: (step) => shared(step, 'cuatro'),
  hiddenPair: (step) => reserved(step, 'dos'),
  hiddenTriple: (step) => reserved(step, 'tres'),
  hiddenQuad: (step) => reserved(step, 'cuatro'),
  xWing: (step) => fish(step, 'dos'),
  swordfish: (step) => fish(step, 'tres'),
  jellyfish: (step) => fish(step, 'cuatro'),
  skyscraper: (step) =>
    `El ${list(reasons(step))} tiene dos sitios en cada línea marcada, y dos de ellos se ven entre sí. Al menos uno de los otros dos lo lleva: lo que ven ambos se queda sin él.`,
  twoStringKite: (step) =>
    `El ${list(reasons(step))} tiene dos sitios en la fila y dos en la columna, y un bloque las une. Una de las puntas lo lleva: lo que ven ambas se queda sin él.`,
  xyWing: (step) =>
    `Cada casilla marcada tiene dos opciones. Sea cual sea la del centro, una de las otras dos será el ${list(removed(step))}.`,
  xyzWing: (step) =>
    `Una de las tres casillas marcadas será el ${list(removed(step))}. Lo que ven las tres se queda sin él.`,
  wWing: (step) =>
    `Las dos casillas iguales no pueden ser a la vez el ${list(bridge(step))}. Una de ellas será el ${list(removed(step))}.`,
  uniqueRectangle: () =>
    'Si las cuatro esquinas quedaran con los mismos dos números, habría dos soluciones. Este sudoku solo tiene una.',
  bugPlusOne: (step) =>
    `Todas las casillas libres tienen dos opciones menos esta. Para que haya una sola solución, aquí va el ${placed(step)}.`,
  xChain: (step) =>
    `Sigue la línea: si un extremo no es ${list(reasons(step))}, el otro sí. Lo que ven ambos se queda sin él.`,
  xyChain: (step) =>
    `Sigue la línea: uno de los dos extremos será el ${list(removed(step))}. Lo que ven ambos se queda sin él.`,
  alternatingChain: () =>
    'Sigue la línea: uno de los dos extremos es cierto. Lo que choca con ambos queda descartado.',
};

function shared(step: Step, amount: string): string {
  return `Estas ${amount} casillas se reparten ${eachReason(step)}. Las demás de la zona se quedan sin ellos.`;
}

function reserved(step: Step, amount: string): string {
  return `En estas ${amount} casillas van ${eachReason(step)}, porque no caben en otro sitio. Los demás números sobran ahí.`;
}

function fish(step: Step, amount: string): string {
  const isInRows = houseOf(step).kind === 'row';
  const [bases, covers] = isInRows ? ['filas', 'columnas'] : ['columnas', 'filas'];
  return `En ${amount} ${bases}, el ${list(reasons(step))} solo cabe en las mismas ${amount} ${covers}. El resto de esas ${covers} se queda sin él.`;
}

function house(step: Step): string {
  const { kind, index } = houseOf(step);
  if (kind === 'block') return 'este bloque';
  return `la ${kind === 'row' ? 'fila' : 'columna'} ${index + 1}`;
}

function eachReason(step: Step): string {
  return list(reasons(step).map((digit) => `el ${digit}`));
}

export function techniqueName(technique: Technique): string {
  return TECHNIQUE_NAMES[technique];
}

function actionFor({ conclusion }: Step): string {
  if (conclusion.type === 'place') return `Poner el ${conclusion.candidates.digit}`;
  return conclusion.candidates.length === 1 ? 'Descartarlo' : 'Descartarlos';
}
