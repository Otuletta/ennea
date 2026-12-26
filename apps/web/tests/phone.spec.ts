import type { Page } from '@playwright/test';

import { MEDIUM, beforeSkyscraper, savedGame } from './puzzles';
import { expect, test } from './support';

const UPRIGHT = { width: 390, height: 664 };
const DESKTOP = { width: 1280, height: 800 };
const TURNED = { width: 750, height: 342 };

const open = [...MEDIUM.givens].flatMap((given, cell) => (given === '.' ? [cell] : []));
const answer = (cell: number) => Number(MEDIUM.solution[cell]);

const key = (page: Page, digit: number) =>
  page
    .getByRole('group', { name: 'Números' })
    .getByRole('button')
    .nth(digit - 1);

test.use({ viewport: UPRIGHT, hasTouch: true });

test('a turn can be played, noted and undone with the thumbs', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM));
  const [first, second] = open as [number, number];
  await table.cell(first).tap();
  await key(page, answer(first)).tap();
  await expect(table.cell(first)).toHaveAccessibleName(new RegExp(`, ${answer(first)}$`));

  await table.tool('Notas').tap();
  await table.cell(second).tap();
  await key(page, answer(second)).tap();
  await expect(table.cell(second)).toHaveAccessibleName(new RegExp(`notas ${answer(second)}$`));

  await table.tool('Deshacer').tap();
  await table.tool('Deshacer').tap();
  await expect(table.cell(first)).toHaveAccessibleName(/vacía$/);
});

test('turning the phone keeps the game as it was', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM));
  const [first, second] = open as [number, number];
  await table.cell(first).tap();
  await key(page, answer(first)).tap();
  await table.cell(second).tap();
  await table.tool('Notas').tap();

  await page.setViewportSize(TURNED);
  await expect(page.locator('html')).toHaveAttribute('data-layout', 'phone turned');
  await expect(table.cell(second)).toHaveAttribute('aria-selected', 'true');
  await expect(table.tool('Notas')).toHaveAttribute('aria-pressed', 'true');
  await key(page, answer(second)).tap();
  await expect(table.cell(second)).toHaveAccessibleName(new RegExp(`notas ${answer(second)}$`));
  await expect(table.cell(first)).toHaveAccessibleName(new RegExp(`, ${answer(first)}$`));
});

test('a hint is explained and applied under the board', async ({ page, table }) => {
  await table.open(beforeSkyscraper());
  await table.askUntil('Rascacielos');
  await expect(page.getByRole('group', { name: 'Números' })).toBeHidden();
  await page.getByRole('button', { name: /^Descartar/ }).tap();
  await expect(page.getByRole('heading', { name: 'Rascacielos' })).toBeHidden();
  await expect(page.getByRole('group', { name: 'Números' })).toBeVisible();
});

test('the level sheet can be thrown away or start another game', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM, open.slice(0, 3)));
  const sheet = page.getByRole('dialog', { name: 'Nueva partida' });
  const title = page.getByRole('heading', { name: 'Nueva partida', exact: true });

  await page.getByRole('button', { name: 'Medio. Nueva partida' }).tap();
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(600);
  const { x, y } = (await title.boundingBox())!;
  await page.mouse.move(x + 60, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y + 200, { steps: 5 });
  await page.mouse.up();
  await expect(sheet).toBeHidden();
  await expect(page.getByText(`Quedan ${open.length - 3}`, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Medio. Nueva partida' }).tap();
  await sheet.getByRole('button', { name: /^Fácil/ }).tap();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole('button', { name: 'Fácil. Nueva partida' })).toBeVisible();
});

test('the edge that tints the browser bar follows the theme and the sheet', async ({
  page,
  table,
}) => {
  const edge = () =>
    page.evaluate(() => {
      const strip = document.elementFromPoint(innerWidth / 2, innerHeight - 3)!;
      return getComputedStyle(strip).backgroundColor;
    });
  await table.open(savedGame(MEDIUM));
  await expect.poll(edge).toBe('rgb(201, 219, 225)');

  await page.getByRole('button', { name: 'Modo oscuro' }).tap();
  await expect.poll(edge).toBe('rgb(27, 67, 75)');

  await page.getByRole('button', { name: 'Medio. Nueva partida' }).tap();
  await expect.poll(edge).toBe('rgb(18, 36, 48)');
  await page.keyboard.press('Escape');
  await expect.poll(edge).toBe('rgb(27, 67, 75)');
});

test('a swipe goes to the next level and stops at the last one', async ({ page }) => {
  const chosen = page.getByRole('radio', { checked: true });
  const swipe = (distance: number) =>
    page.locator('main').evaluate((surface, distance) => {
      const touch = { pointerType: 'touch', isPrimary: true, bubbles: true };
      const send = (type: string, clientX: number) =>
        surface.dispatchEvent(new PointerEvent(type, { ...touch, clientX }));
      send('pointerdown', 200);
      send('pointermove', 200 + distance);
      send('pointerup', 200 + distance);
    }, distance);
  await page.goto('/');
  await expect(chosen).toHaveText('Medio');
  await swipe(-80);
  await expect(chosen).toHaveText('Difícil');
  await expect(page.getByText('X-Wing, rascacielos y cuartetos')).toBeVisible();
  await swipe(20);
  await expect(chosen).toHaveText('Difícil');
  for (let times = 0; times < 4; times += 1) await swipe(80);
  await expect(chosen).toHaveText('Principiante');
});

test('a room code is typed on its own keypad', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Online' }).tap();
  await page.getByRole('button', { name: /^Tengo un código/ }).tap();
  const entry = page.getByRole('status');
  for (const digit of [1, 1, 1, 2]) await page.getByRole('button', { name: `${digit}` }).tap();
  await expect(entry).toContainText(/1\s*1\s*1\s*2/);
  await page.getByRole('button', { name: 'Borrar' }).tap();
  for (const digit of [1, 1, 9]) await page.getByRole('button', { name: `${digit}` }).tap();
  await expect(page).toHaveURL('/111119');
  await expect(page.getByRole('heading', { name: 'Sala 111119' })).toBeVisible();
});

test('a stall is studied from its card', async ({ page, table }) => {
  await page.clock.install();
  await table.open(savedGame(MEDIUM));
  for (const [index, cell] of open.entries()) {
    if (index === 5) await page.clock.runFor(40_000);
    await table.place(cell, answer(cell));
  }
  await page.clock.runFor(2_000);
  await page.getByRole('button', { name: 'Repasar' }).tap();
  const stall = page.getByRole('button', { name: /sin avanzar/ }).first();
  const technique = await stall.locator('span').innerText();
  await stall.tap();
  await expect(page.getByRole('heading', { name: technique })).toBeVisible();
  await expect(page.getByText('sin avanzar', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await expect(page.getByRole('button', { name: 'Otra partida' })).toBeVisible();
});

test('the host sets the room up in a sheet and shares it', async ({ party }) => {
  const [ana, leo] = [await party.guest('Ana'), await party.guest('Leo')];
  for (const { page } of [ana, leo]) await page.setViewportSize(UPRIGHT);
  await ana.page.addInitScript(() => {
    navigator.share = async ({ url } = {}) => void (document.title = `shared ${url}`);
  });
  await ana.page.goto('/online');
  await ana.press(/^Crear sala/);
  await ana.press('Compartir enlace');
  await expect(ana.page).toHaveTitle(`shared ${ana.page.url()}`);

  await leo.page.goto(new URL(ana.page.url()).pathname);
  await ana.press('Modo, con poderes Carrera');
  const sheet = ana.page.getByRole('dialog', { name: 'Modo y nivel' });
  await ana.page.setViewportSize(TURNED);
  await expect(ana.page.locator('html')).toHaveAttribute('data-layout', 'phone turned');
  await sheet.getByRole('button', { name: /^Duelo/ }).click();
  await sheet.getByRole('radio', { name: 'Difícil' }).click();
  await sheet.getByRole('switch', { name: 'Poderes' }).click();
  await ana.page.keyboard.press('Escape');
  await expect(sheet).toBeHidden();
  await expect(ana.page.getByRole('button', { name: 'Modo Duelo' })).toBeVisible();
  await expect(leo.page.getByText('Duelo', { exact: true })).toBeVisible();
  await expect(leo.page.getByText('Difícil', { exact: true })).toBeVisible();
  await expect(leo.page.getByText('Modo', { exact: true })).toBeVisible();
  await expect(leo.page.getByRole('button', { name: /Duelo/ })).toHaveCount(0);
});

test.describe('in a match', () => {
  test.use({ viewport: DESKTOP, hasTouch: false });
  test.setTimeout(45_000);

  test('a mistake freezes the keypad until it thaws', async ({ party }) => {
    const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
    const [ana] = guests as [(typeof guests)[0]];
    await ana.page.setViewportSize(UPRIGHT);
    const puzzle = await party.start(guests);
    const [cell] = puzzle.open as [number];
    await ana.place(cell, puzzle.wrong(cell));
    await expect(ana.page.getByRole('status')).toContainText(/Congelado\s*\d s/);
    await expect(ana.page.getByText('Congelado')).toBeHidden({ timeout: 8_000 });
    await ana.cell(cell).click();
    await key(ana.page, puzzle.answer(cell)).click();
    await expect(ana.cell(cell)).toHaveAccessibleName(new RegExp(`, ${puzzle.answer(cell)}$`));
  });
});
