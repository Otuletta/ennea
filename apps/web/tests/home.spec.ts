import type { Page } from '@playwright/test';

import { MEDIUM, savedGame } from './puzzles';
import { solve } from './solver';
import { expect, test } from './support';

const levelOf = (page: Page) => page.getByRole('heading', { level: 1 });

test('has its name and its icons', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Enneada');

  const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
  await expect(icons).toHaveCount(3);
  for (const icon of await icons.all()) {
    const response = await request.get((await icon.getAttribute('href'))!);
    expect(response.headers()['content-type']).toMatch(/^image\//);
  }
});

test('starts a game of the chosen level and remembers it', async ({ page, table }) => {
  await page.goto('/');
  await expect(levelOf(page)).toHaveText('Medio');
  await expect(page.getByText('Parejas, tríos y líneas')).toBeVisible();
  for (const next of ['Difícil', 'Experto']) {
    await page.getByRole('button', { name: 'Nivel siguiente' }).click();
    await expect(levelOf(page)).toHaveText(next);
  }
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(table.cell(0)).toBeAttached();
  await expect(page).toHaveURL('/solo');

  await page.goto('/');
  await expect(levelOf(page)).toHaveText('Experto');
  await expect(page.getByRole('button', { name: /^Seguir la partida, Experto/ })).toBeVisible();
});

test('the mistakes allowed are chosen before playing and remembered', async ({ page, table }) => {
  await page.goto('/ajustes');
  await page.getByRole('button', { name: 'Límite de fallos: 3 fallos' }).click();
  await page.getByRole('radio', { name: '1 fallo', exact: true }).click();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(table.cell(0)).toBeAttached();
  const board = await table.digits();
  const cell = board.indexOf(0);
  await table.place(cell, (solve(board)[cell]! % 9) + 1);
  await expect(page.getByRole('heading', { name: 'Casi' })).toBeVisible();
  await expect(page.getByText(/^1 fallo en 0:\d\d\./)).toBeVisible();

  await page.goto('/ajustes');
  await expect(page.getByRole('button', { name: 'Límite de fallos: 1 fallo' })).toBeVisible();
});

test('levels can be chosen and played from the keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(levelOf(page)).toHaveText('Medio');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(levelOf(page)).toHaveText('Experto');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page.getByRole('button', { name: /^Seguir la partida, Difícil/ })).toBeVisible();
});

test('levels go round and every one shows its own knot', async ({ page }) => {
  await page.goto('/');
  const levels = {
    hard: 'Difícil',
    expert: 'Experto',
    master: 'Maestro',
    beginner: 'Principiante',
    easy: 'Fácil',
    medium: 'Medio',
  };
  for (const [level, name] of Object.entries(levels)) {
    await page.getByRole('button', { name: 'Nivel siguiente' }).click();
    await expect(levelOf(page)).toHaveText(name);
    await expect(page.locator(`img[src*="knot-${level}"]`)).toBeVisible();
  }
});

test('the menu opens from the logo and closes with the keyboard', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir el menú' }).click();
  const menu = page.getByRole('navigation', { name: 'Más formas de jugar' });
  await expect(menu.getByRole('button')).toHaveCount(6);
  await expect(page.getByRole('link', { name: 'Privacidad' })).toHaveAttribute(
    'href',
    '/privacidad',
  );
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(levelOf(page)).toHaveText('Medio');
});

test('offers the unfinished game and goes back to it running', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM));
  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page.getByRole('button', { name: 'Nueva partida' })).toBeVisible();
  await page.getByRole('button', { name: /^Seguir la partida/ }).click();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  expect(await table.digits()).toEqual([...MEDIUM.givens].map((given) => Number(given) || 0));
});

test('the unfinished game is thrown away only after asking', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM));
  await page.getByRole('button', { name: 'Inicio' }).click();
  await page.getByRole('button', { name: 'Descartar la partida' }).click();
  await expect(page.getByRole('alertdialog', { name: '¿Descartar la partida?' })).toBeVisible();
  await page.getByRole('button', { name: 'No', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Seguir la partida/ })).toBeVisible();

  await page.getByRole('button', { name: 'Descartar la partida' }).click();
  await page.getByRole('button', { name: 'Descartar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Jugar', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Seguir la partida/ })).toBeHidden();
  expect(await page.evaluate(() => localStorage['sudoku.game.v1'])).toBeUndefined();
});

test('the browser back button returns to the previous screen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Online' }).click();
  await expect(page).toHaveURL('/online');
  await expect(page.getByRole('heading', { name: 'Online' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('group', { name: 'Niveles' })).toBeVisible();
});

test('the browser is told to keep the chosen theme as it is', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/ajustes');
  const scheme = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  expect(await scheme()).toMatch(/^(only dark|dark only)$/);
  await page.getByRole('radio', { name: 'Claro' }).click();
  await expect.poll(scheme).toMatch(/^(only light|light only)$/);
});

test('typing a code anywhere opens that room', async ({ page }) => {
  await page.goto('/online');
  await expect(page.getByRole('heading', { name: 'Online' })).toBeVisible();
  await page.keyboard.type('481527');
  await expect(page).toHaveURL('/481527');
  await expect(page.getByText('Sala 481527')).toBeVisible();
});

test('pasted codes are cleaned up', async ({ page }) => {
  await page.goto('/online');
  await page.getByRole('button', { name: 'Tengo un código' }).click();
  await page.getByRole('textbox', { name: 'Código de la sala' }).fill(' 481-527 ');
  await expect(page).toHaveURL('/481527');
});
