import { COURSE, LESSONS, type Technique } from '@sudoku/model';

import { EXERCISES } from '../lessons/lesson-game.svelte';
import { LEVELS } from './es';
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

export const stageOf = (lesson: Technique) => LESSONS.indexOf(lesson) + 1;

export const courseText = {
  learn: 'Aprender',
  title: 'Camino',
  progress: (learnt: number) =>
    learnt === total ? `Ya sabes las ${total} técnicas.` : `Sabes ${learnt} de ${total} técnicas.`,
  howItWorks: 'Cada etapa enseña una técnica y abre la siguiente.',
  goal: (isWon: boolean) => (isWon ? 'Camino completo' : 'Final del camino'),

  name: (lesson: Technique) => LONGER_NAMES[lesson] ?? techniqueName(lesson),
  summary: (lesson: Technique) => SUMMARIES[lesson] ?? '',
  stage: (lesson: Technique) => `Etapa ${stageOf(lesson)} de ${total}, ${levelOf(lesson)}`,
  state: (lesson: Technique, isLearnt: boolean, isOpen: boolean) => {
    const state = isLearnt ? 'aprendida' : isOpen ? 'abierta' : 'cerrada';
    return `Etapa ${stageOf(lesson)}, ${courseText.name(lesson)}, ${state}`;
  },

  start: (stage: number) => `Empezar la etapa ${stage}`,
  repeat: (stage: number) => `Repasar la etapa ${stage}`,
  locked: (stage: number) => `Antes, termina la etapa ${stage - 1}`,

  example: 'Mira',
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
  proven: (proven: number) => ({ title: 'Eso es', body: `Llevas ${proven} de ${EXERCISES}.` }),
  learnt: (lesson: Technique) => ({
    title: 'Aprendida',
    body:
      stageOf(lesson) === total
        ? 'Era la última. Has completado el camino.'
        : `Se abre la etapa ${stageOf(lesson) + 1}.`,
  }),
};

function levelOf(lesson: Technique): string {
  const { level } = COURSE.find(({ techniques }) => techniques.includes(lesson))!;
  return LEVELS[level].toLowerCase();
}
