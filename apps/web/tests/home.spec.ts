import { MEDIUM, savedGame } from './puzzles';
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

test('starts a game of the chosen level', async ({ page, table }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Experto/ }).click();
  await expect(page.getByRole('button', { name: 'Experto. Nueva partida' })).toBeVisible();
  await expect(table.cell(0)).toBeAttached();
  await expect(page).toHaveURL('/solo');
});

test('levels can be chosen with the arrow keys', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Principiante/ }).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Fácil. Nueva partida' })).toBeVisible();
});

test('offers the unfinished game and goes back to it running', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM));
  await page.getByRole('button', { name: 'Inicio' }).click();
  await page.getByRole('button', { name: /^Seguir la partida/ }).click();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  expect(await table.digits()).toEqual([...MEDIUM.givens].map((given) => Number(given) || 0));
});

test('the browser back button returns to the previous screen', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Fácil/ }).click();
  await expect(page.getByRole('grid')).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('group', { name: 'Niveles' })).toBeVisible();
});

test('typing a code anywhere opens that room', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Con amigos' }).click();
  await page.keyboard.type('481527');
  await expect(page).toHaveURL('/481527');
  await expect(page.getByText('Sala 481527')).toBeVisible();
});

test('pasted codes are cleaned up', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('radio', { name: 'Con amigos' }).click();
  await page.getByRole('textbox', { name: 'Código de la sala' }).fill(' 481-527 ');
  await expect(page).toHaveURL('/481527');
});
