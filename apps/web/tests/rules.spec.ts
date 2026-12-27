import type { Page } from '@playwright/test';

import { expect, test } from './support';
import type { Table } from './table';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

const title = (page: Page) => page.getByRole('heading', { level: 2 });

async function next(page: Page, expected: string): Promise<void> {
  await button(page, 'Siguiente').click();
  await expect(title(page)).toHaveText(expected);
}

async function reachTheTry({ page }: Table): Promise<void> {
  await page.goto('/como-se-juega');
  await expect(title(page)).toHaveText('El tablero');
  await next(page, 'Sin repetir');
  await button(page, 'Siguiente').click();
  await expect(page.getByRole('heading', { name: 'Prueba tú' })).toBeVisible();
}

test('the rules are told step by step, and end in a game', async ({ table }) => {
  const { page } = table;
  await page.goto('/aprender');
  await button(page, 'Cómo se juega').click();
  await expect(page).toHaveURL('/como-se-juega');
  await expect(title(page)).toHaveText('El tablero');
  await expect(page.getByRole('img', { name: 'Paso 1 de 7' })).toBeVisible();

  await reachTheTry(table);
  const answer = await table.answer();
  await page.keyboard.press(String((answer % 9) + 1));
  await expect(page.getByText(/^Ese ya está en est[ae] (fila|columna|bloque)\./)).toBeVisible();
  await page.keyboard.press(String(answer));
  await expect(title(page)).toHaveText('Eso es');
  await expect(page.getByRole('gridcell', { name: /notas/ }).first()).toBeAttached();

  await next(page, 'Fallos y pistas');
  await expect(page.getByText(/Con 3 fallos se acaba la partida\./)).toBeVisible();
  await next(page, 'Con el teclado');
  await next(page, 'Ya sabes jugar');
  await expect(page.getByRole('gridcell', { name: /vacía|notas/ })).toHaveCount(0);

  await button(page, 'Jugar').click();
  await expect(page).toHaveURL('/solo');
  await expect(button(page, 'Pausar')).toBeVisible();
});

test('going back to the try brings another board', async ({ table }) => {
  const { page } = table;
  await reachTheTry(table);
  const board = await table.digits();
  await page.keyboard.press(String(await table.answer()));
  await expect(title(page)).toHaveText('Eso es');
  await button(page, 'Volver').click();
  await expect(page.getByRole('heading', { name: 'Prueba tú' })).toBeVisible();
  expect(await table.digits()).not.toEqual(board);
});

test('an unfinished game is not lost by learning the rules', async ({ table }) => {
  const { page } = table;
  await table.open();
  await expect(table.cell(0)).toBeAttached();
  const board = await table.digits();
  await reachTheTry(table);
  await page.keyboard.press(String(await table.answer()));
  for (const step of ['Fallos y pistas', 'Con el teclado', 'Ya sabes jugar']) {
    await next(page, step);
  }
  await button(page, 'Jugar').click();
  await expect(page).toHaveURL('/solo');
  await page.getByRole('button', { name: 'Nivel: Principiante' }).click();
  await page.getByRole('radio', { name: 'Medio' }).click();
  await expect.poll(() => table.digits()).toEqual(board);
});

test.describe('on a phone', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 760 } });

  test('nothing is told about the keyboard', async ({ table }) => {
    const { page } = table;
    await page.goto('/como-se-juega');
    await expect(page.getByRole('img', { name: 'Paso 1 de 6' })).toBeVisible();
  });
});
