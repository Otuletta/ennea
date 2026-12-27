import { chosenLevel, levels } from './menu';
import { MEDIUM, savedGame } from './puzzles';
import { solve } from './solver';
import { expect, test } from './support';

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
  await expect(chosenLevel(page)).toHaveText('Medio');
  await levels(page).getByRole('button', { name: 'Experto' }).click();
  await expect(chosenLevel(page)).toHaveText('Experto');
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(table.cell(0)).toBeAttached();
  await expect(page).toHaveURL('/solo');

  await page.goto('/');
  await expect(chosenLevel(page)).toHaveText('Experto');
  await expect(page.getByRole('button', { name: /^Seguir la partida, Experto/ })).toBeVisible();
});

test('the mistakes allowed are chosen before playing and remembered', async ({ page, table }) => {
  await page.goto('/');
  const limits = page.getByRole('group', { name: 'Límite de fallos' });
  await expect(limits.getByRole('button', { pressed: true })).toHaveAccessibleName('3 fallos');
  await limits.getByRole('button', { name: '1 fallo', exact: true }).click();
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
  await expect(chosenLevel(page)).toHaveText('Medio');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await expect(chosenLevel(page)).toHaveText('Experto');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page.getByRole('button', { name: /^Seguir la partida, Difícil/ })).toBeVisible();
});

test('every level brings its own row of numbers to the front', async ({ page }) => {
  await page.goto('/');
  const row = page.locator('.stage svg');
  let last = '';
  const settle = async (previous: string) => {
    await expect
      .poll(async () => {
        const now = await row.innerHTML();
        const isStill = now === last && now !== previous;
        last = now;
        return isStill;
      })
      .toBe(true);
    return last;
  };
  await expect(chosenLevel(page)).toHaveText('Medio');
  const seen = new Set<string>();
  for (const name of ['Difícil', 'Experto', 'Maestro', 'Principiante', 'Fácil', 'Medio']) {
    await page.keyboard.press('ArrowRight');
    await expect(chosenLevel(page)).toHaveText(name);
    seen.add(await settle([...seen].at(-1) ?? ''));
  }
  expect(seen.size).toBe(6);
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
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await expect(page.getByRole('button', { name: /^Seguir la partida/ })).toBeHidden();
  await page.getByRole('button', { name: 'Cerrar' }).click();
  await expect(page.getByRole('button', { name: /^Seguir la partida/ })).toBeVisible();

  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await page.getByRole('button', { name: 'Dejar esta y empezar otra' }).click();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  expect(await table.digits()).not.toEqual([...MEDIUM.givens].map((given) => Number(given) || 0));
});

test('each level keeps its own unfinished game', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM));
  await page.getByRole('button', { name: 'Nivel: Medio' }).click();
  await page.getByRole('radio', { name: 'Fácil' }).click();
  await expect(page.getByRole('button', { name: 'Nivel: Fácil' })).toBeVisible();
  const easy = await table.digits();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await levels(page)
    .getByRole('button', { name: /^Medio/ })
    .click();
  await page.getByRole('button', { name: /^Seguir la partida, Medio/ }).click();
  await expect(table.cell(0)).toBeAttached();
  expect(await table.digits()).toEqual([...MEDIUM.givens].map((given) => Number(given) || 0));

  await page.getByRole('button', { name: 'Nivel: Medio' }).click();
  await page.getByRole('radio', { name: 'Fácil' }).click();
  await expect.poll(() => table.digits()).toEqual(easy);
});

test('a game left halfway in the previous version is not lost', async ({ page, table }) => {
  await page.goto('/ajustes');
  await page.evaluate(
    (game) => {
      localStorage.clear();
      localStorage.setItem('sudoku.game.v1', game);
    },
    JSON.stringify(savedGame(MEDIUM)),
  );
  await page.goto('/');
  await page.getByRole('button', { name: /^Seguir la partida, Medio/ }).click();
  await expect(table.cell(0)).toBeAttached();
  expect(await table.digits()).toEqual([...MEDIUM.givens].map((given) => Number(given) || 0));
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
