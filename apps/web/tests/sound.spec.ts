import type { Page } from '@playwright/test';

import { loudness } from './ear';
import type { Guest } from './party';
import { solve } from './solver';
import { expect, test } from './support';

const HEARD = 0.004;

const toBeHeard = (page: Page) => expect.poll(() => loudness(page)).toBeGreaterThan(HEARD);
const toBeSilent = (page: Page) =>
  expect.poll(() => loudness(page), { timeout: 8_000 }).toBeLessThan(HEARD / 4);

test('the music accompanies a game and rests with it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await toBeHeard(page);
  await page.getByRole('button', { name: 'Pausar' }).click();
  await toBeSilent(page);
  await page.getByRole('button', { name: 'Seguir' }).first().click();
  await toBeHeard(page);
});

test('a game can be silenced and stays silent', async ({ page, table }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await toBeHeard(page);
  await page.getByRole('button', { name: 'Silenciar' }).click();
  await toBeSilent(page);

  await page.reload();
  await page.getByRole('button', { name: 'Seguir' }).first().click();
  const board = await table.digits();
  const cell = board.indexOf(0);
  await table.place(cell, solve(board)[cell]!);
  expect(await loudness(page)).toBe(0);

  await page.getByRole('button', { name: 'Activar el sonido' }).click();
  await toBeHeard(page);
});

test('the music and the effects have a volume of their own', async ({ page, table }) => {
  await page.goto('/ajustes');
  const music = page.getByRole('slider', { name: 'Música' });
  const effects = page.getByRole('slider', { name: 'Efectos' });
  await expect(music).toHaveAttribute('aria-valuenow', '75');

  await music.press('ArrowLeft');
  await expect(music).toHaveAttribute('aria-valuenow', '70');
  await toBeHeard(page);
  await music.press('Home');
  await expect(music).toHaveAttribute('aria-valuenow', '0');
  const { x, y, width, height } = (await effects.boundingBox())!;
  await page.mouse.click(x + width / 2, y + height / 2);
  await expect(effects).toHaveAttribute('aria-valuenow', '50');

  await page.reload();
  await expect(music).toHaveAttribute('aria-valuenow', '0');
  await expect(effects).toHaveAttribute('aria-valuenow', '50');

  await page.getByRole('button', { name: 'Inicio' }).click();
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(table.cell(0)).toBeAttached();
  await toBeSilent(page);
  const board = await table.digits();
  const cell = board.indexOf(0);
  await table.place(cell, solve(board)[cell]!);
  await toBeHeard(page);
});

test('a match is counted down and played with sound', async ({ party }) => {
  const guests = await party.gather('race', 'easy', ['Ana', 'Leo'], { powers: true });
  const [ana, leo] = guests as [Guest, Guest];
  await leo.press('Estoy listo');
  await ana.press('Empezar');
  const countdown = ana.page.getByRole('timer', { name: /^Empieza en/ });
  await expect(countdown).toBeVisible();
  await toBeHeard(ana.page);
  await expect(countdown).toBeHidden({ timeout: 10_000 });
  await toBeHeard(leo.page);
  await leo.press('Silenciar');
  await toBeSilent(leo.page);
  await toBeHeard(ana.page);
});
