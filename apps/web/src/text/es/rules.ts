import type { House } from '@sudoku/model';

import { text } from './general';

const THIS: Record<House['kind'], string> = {
  row: 'esta fila',
  column: 'esta columna',
  block: 'este bloque',
};

export const rulesText = {
  title: 'Cómo se juega',
  step: (step: number, total: number) => `Paso ${step} de ${total}`,

  steps: {
    board: {
      title: 'El tablero',
      body: 'Llena las casillas vacías con números del 1 al 9. Los que ya vienen puestos no cambian.',
    },
    rule: {
      title: 'Sin repetir',
      body: 'Cada fila, cada columna y cada bloque de 3×3 lleva los nueve números, una sola vez cada uno.',
    },
    notes: {
      title: 'Eso es',
      body: 'Si dudas, apunta en pequeño los números que caben con «Notas». Con «Auto» se apuntan todos.',
    },
    keys: { title: 'Con el teclado' },
    end: {
      title: 'Ya sabes jugar',
      body: 'Llena el tablero sin repetir ningún número. Con el último, ganas la partida.',
    },
  },
  help: (limit: number | null) => ({
    title: 'Fallos y pistas',
    body: [
      'Cada número mal puesto es un fallo.',
      limit === null ? 'Juegas sin límite.' : `Con ${text.limit(limit)} se acaba la partida.`,
      'Si te atascas, pide una pista.',
    ].join(' '),
  }),

  skip: 'Saltar',
  tryIt: 'Prueba tú',
  task: (kind: House['kind']) => `A ${THIS[kind]} solo le falta un número. Ponlo.`,
  missed: (kind: House['kind']) => `Ese ya está en ${THIS[kind]}. Busca el que falta.`,

  place: 'Poner',
  jot: 'Apuntar',
  move: 'Moverse',
  space: 'Espacio',
};
