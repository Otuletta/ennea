import { EXERCISES, LESSONS, type Technique } from '@sudoku/model';

import { stageOf } from '../stages';
import { techniqueName } from './lessons';

const SUMMARIES: Partial<Record<Technique, string>> = {
  fullHouse: 'A una zona le falta un solo número.',
  hiddenSingleInBlock: 'En un bloque, un número solo cabe en una casilla.',
  hiddenSingleInLine: 'En una fila o columna, un número solo cabe en una casilla.',
  nakedSingle: 'En una casilla solo queda un número posible.',
  pointing: 'En un bloque, un número solo cabe en una línea y sobra en el resto de ella.',
  claiming: 'En una línea, un número solo cabe en un bloque y sobra en el resto de él.',
  nakedPair: 'Dos casillas se reparten dos números, que sobran en las demás.',
  hiddenPair: 'Dos números solo caben en dos casillas: ahí no va ninguno más.',
  nakedTriple: 'Tres casillas se reparten tres números, que sobran en las demás.',
  hiddenTriple: 'Tres números solo caben en tres casillas: ahí no va ninguno más.',
  xWing: 'En dos filas, un número solo cabe en las mismas dos columnas, o al revés.',
  skyscraper: 'Dos líneas con dos sitios para un número, unidas por un lado.',
  twoStringKite: 'Una fila y una columna con dos sitios para un número, unidas por un bloque.',
  xyWing: 'Tres casillas con dos opciones, unidas por la del centro.',
  uniqueRectangle: 'Cuatro esquinas que no pueden quedarse con los mismos dos números.',
  wWing: 'Dos casillas con las mismas opciones, unidas por uno de sus números.',
  xyzWing: 'Como el XY-Wing, pero la del centro tiene tres opciones.',
  bugPlusOne: 'Todas las casillas libres tienen dos opciones, menos una.',
  swordfish: 'Como el X-Wing, pero con tres filas y tres columnas.',
  xChain: 'Una cadena que une los sitios de un solo número.',
  xyChain: 'Una cadena que une casillas con dos opciones.',
  alternatingChain: 'Una cadena que cambia de casilla y de número.',
};

const LONGER_NAMES: Partial<Record<Technique, string>> = {
  hiddenSingleInBlock: 'Único sitio en el bloque',
  hiddenSingleInLine: 'Único sitio en la línea',
};

const total = LESSONS.length;

export const courseText = {
  learn: 'Aprender',
  backToPath: 'Volver al camino',
  progress: (learnt: number) =>
    learnt === total ? `Ya sabes las ${total} técnicas.` : `Sabes ${learnt} de ${total} técnicas.`,
  left: (left: number): string => {
    if (left === 0) return 'Camino completo';
    return left === 1 ? 'Queda una técnica por aprender' : `Quedan ${left} técnicas por aprender`;
  },

  name: (lesson: Technique) => LONGER_NAMES[lesson] ?? techniqueName(lesson),
  summary: (lesson: Technique) => SUMMARIES[lesson] ?? '',
  state: (lesson: Technique, isLearnt: boolean, isOpen: boolean) => {
    const state = isLearnt ? 'aprendida' : isOpen ? 'abierta' : 'cerrada';
    return `Etapa ${stageOf(lesson)}, ${courseText.name(lesson)}, ${state}`;
  },

  start: 'Empezar',
  repeat: 'Repasar',
  open: (stage: number, isLearnt: boolean) =>
    `${isLearnt ? 'Repasar' : 'Empezar'} la etapa ${stage}`,
  locked: (stage: number) => `Antes, termina la etapa ${stage - 1}`,

  stage: (stage: number) => `Etapa ${stage}`,
  soFar: (proven: number) => `Llevas ${proven} de ${EXERCISES}`,
  count: (proven: number) => `${proven}/${EXERCISES}`,
  task: 'Úsala y pon un número.',
  skip: 'Ya me la sé',
  practice: 'Practicar',
  another: 'Probar con otra',
  explain: 'Ver cómo',
  onward: 'Siguiente',
  nextStage: 'Siguiente etapa',

  exampleSeen: { title: 'Ahora tú', body: `Encuentra ${EXERCISES} sin ayuda.` },
  hintSeen: { title: 'Así sale', body: 'Con pista no cuenta. Prueba con otra.' },
  missed: { title: 'Ahí no va', body: 'Mira cómo sale o prueba con otra.' },
  strayed: { title: 'Casi', body: 'Es correcto, pero sale con otra técnica.' },
  proven: (proven: number) => ({
    title: 'Eso es',
    body: `Llevas ${proven} de ${EXERCISES}.`,
  }),
  learnt: (lesson: Technique) => ({
    title: 'Aprendida',
    body:
      stageOf(lesson) === total
        ? 'Era la última. Ya conoces todas las técnicas.'
        : `Se abre la etapa ${stageOf(lesson) + 1}.`,
  }),
};
