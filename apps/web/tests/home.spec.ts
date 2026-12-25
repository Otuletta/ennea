import { MEDIUM, savedGame } from './puzzles';
import { solve } from './solver';
import { expect, test } from './support';

test('has its name and its icons', async ({ page, request }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('ennea');

  const icons = page.locator('link[rel="icon"], link[rel="apple-touch-icon"]');
  await expect(icons).toHaveCount(3);
  for (const icon of await icons.all()) {
    const response = await request.get((await icon.getAttribute('href'))!);
    expect(response.headers()['content-type']).toMatch(/^image\//);
  }
});

test('starts a game of the chosen level and remembers it', async ({ page, table }) => {
  const chosen = page.getByRole('radio', { checked: true });
  await page.goto('/');
  await expect(chosen).toHaveText('Medio');
  await page.getByRole('radio', { name: 'Experto' }).click();
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Experto. Nueva partida' })).toBeVisible();
  await expect(table.cell(0)).toBeAttached();
  await expect(page).toHaveURL('/solo');

  await page.goto('/');
  await expect(chosen).toHaveText('Experto');
});

test('the mistakes allowed are chosen before playing and remembered', async ({ page, table }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Límite de fallos: 3 fallos' }).click();
  await page.getByRole('radio', { name: '1 fallo', exact: true }).click();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(table.cell(0)).toBeAttached();
  const board = await table.digits();
  const cell = board.indexOf(0);
  await table.place(cell, (solve(board)[cell]! % 9) + 1);
  await expect(page.getByRole('heading', { name: 'Se acabó' })).toBeVisible();
  await expect(page.getByText('Has llegado a 1 fallo.')).toBeVisible();

  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Límite de fallos: 1 fallo' })).toBeVisible();
});

test('a level chosen inside a game is remembered too', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM));
  await page.getByRole('button', { name: 'Medio. Nueva partida' }).click();
  await page.getByRole('button', { name: 'Fácil', exact: true }).click();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page.getByRole('radio', { checked: true })).toHaveText('Fácil');
});

test('levels can be chosen and played from the keyboard', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('radio', { checked: true })).toHaveText('Medio');
  await page.keyboard.press('ArrowRight');
  await page.getByRole('radio', { name: 'Difícil' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Experto' })).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Difícil. Nueva partida' })).toBeVisible();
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
  await page.getByRole('button', { name: /^Buscar partida/ }).click();
  await expect(page).toHaveURL('/online/buscar');
  await page.goBack();
  await expect(page.getByRole('group', { name: 'Formas de jugar' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('radiogroup', { name: 'Niveles' })).toBeVisible();
});

test('the relief is drawn, follows the theme and changes with the level', async ({ page }) => {
  await page.goto('/');
  const light = () =>
    page.evaluate(() => {
      const relief = document.querySelector<HTMLCanvasElement>('.landscape canvas')!;
      const gl = relief.getContext('webgl2');
      if (!gl) return null;
      const { width, height } = relief;
      const row = new Uint8Array(width * 4);
      gl.readPixels(0, Math.round(height / 2), width, 1, gl.RGBA, gl.UNSIGNED_BYTE, row);
      return row.reduce((sum, value) => sum + value, 0) / row.length;
    });
  await page.waitForTimeout(2_000);
  const first = await light();
  test.skip(first === null, 'This browser has no graphics card to draw with');
  expect(first).toBeGreaterThan(0);

  await page.getByRole('radio', { name: 'Principiante' }).click();
  await expect.poll(light).not.toBeCloseTo(first!, 0);
  const before = (await light())!;
  await page.getByRole('button', { name: /^Modo/ }).click();
  await expect.poll(async () => Math.abs((await light())! - before)).toBeGreaterThan(20);
});

test('the browser is told to keep the chosen theme as it is', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const scheme = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  expect(await scheme()).toMatch(/^(only dark|dark only)$/);
  await page.getByRole('button', { name: 'Modo claro' }).click();
  await expect.poll(scheme).toMatch(/^(only light|light only)$/);
});

test('typing a code anywhere opens that room', async ({ page }) => {
  await page.goto('/online');
  await expect(page.getByRole('group', { name: 'Formas de jugar' })).toBeVisible();
  await page.keyboard.type('481527');
  await expect(page).toHaveURL('/481527');
  await expect(page.getByText('Sala 481527')).toBeVisible();
});

test('pasted codes are cleaned up', async ({ page }) => {
  await page.goto('/online');
  await page.getByRole('textbox', { name: 'Código de la sala' }).fill(' 481-527 ');
  await expect(page).toHaveURL('/481527');
});
