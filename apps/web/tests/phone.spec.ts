import type { Page } from '@playwright/test';

import { chosenLevel } from './menu';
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

async function openRecords(page: Page): Promise<void> {
  const profile = { name: 'Ana', email: 'ana@example.com', isNamed: true };
  await page.route('**/api/account', (route) => route.fulfill({ json: { ways: [], profile } }));
  await page.route('**/api/results', (route) => route.fulfill({ json: [] }));
  await page.goto('/records');
}

test('a sheet can be thrown away or used to choose', async ({ page }) => {
  await openRecords(page);
  const sheet = page.getByRole('dialog', { name: 'Modo' });
  const title = page.getByRole('heading', { name: 'Modo', exact: true });

  await page.getByRole('button', { name: 'Modo: Solo' }).tap();
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(600);
  const { x, y } = (await title.boundingBox())!;
  await page.mouse.move(x + 60, y);
  await page.mouse.down();
  await page.mouse.move(x + 60, y + 200, { steps: 5 });
  await page.mouse.up();
  await expect(sheet).toBeHidden();

  await page.getByRole('button', { name: 'Modo: Solo' }).tap();
  await sheet.getByRole('radio', { name: /^Duelo/ }).tap();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole('button', { name: 'Modo: Duelo' })).toBeVisible();
});

test('the edge that tints the browser bar follows the theme and the sheet', async ({ page }) => {
  const edge = () =>
    page.evaluate(() => {
      const strip = document.elementFromPoint(innerWidth / 2, innerHeight - 3)!;
      return getComputedStyle(strip).backgroundColor;
    });
  await page.goto('/ajustes');
  await expect.poll(edge).toBe('rgb(219, 225, 233)');
  await page.getByRole('radio', { name: 'Oscuro' }).tap();
  await expect.poll(edge).toBe('rgb(15, 19, 24)');

  await openRecords(page);
  await page.getByRole('button', { name: 'Modo: Solo' }).tap();
  await expect.poll(edge).toBe('rgb(38, 48, 60)');
  await page.keyboard.press('Escape');
  await expect.poll(edge).toBe('rgb(15, 19, 24)');
});

test('a swipe goes to the next level and round to the first one', async ({ page }) => {
  const chosen = chosenLevel(page);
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
  await swipe(20);
  await expect(chosen).toHaveText('Difícil');
  for (const level of ['Experto', 'Maestro', 'Principiante']) {
    await swipe(-80);
    await expect(chosen).toHaveText(level);
  }
  await swipe(80);
  await expect(chosen).toHaveText('Maestro');
});

test('a room code is typed on its own keypad', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Online' }).tap();
  await page.getByRole('button', { name: 'Con código' }).tap();
  const entry = page.getByRole('textbox', { name: 'Código de la sala' });
  for (const digit of [1, 1, 1, 2]) await page.getByRole('button', { name: `${digit}` }).tap();
  await expect(entry).toHaveValue('1112');
  await page.getByRole('button', { name: 'Borrar' }).tap();
  for (const digit of [1, 1, 9]) await page.getByRole('button', { name: `${digit}` }).tap();
  await expect(page).toHaveURL('/111119');
  await expect(page.getByRole('heading', { name: '111 119' })).toBeVisible();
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
  const technique = (await stall.getAttribute('aria-label'))!.split(', ')[1]!;
  await stall.tap();
  await expect(page.getByRole('heading', { name: technique })).toBeVisible();
  await page.getByRole('button', { name: 'Cerrar' }).tap();
  await expect(page.getByRole('button', { name: 'Ver la partida' })).toBeVisible();
});

test('the host sets the room up in a sheet and shares it', async ({ party }) => {
  const [ana, leo] = [await party.guest('Ana'), await party.guest('Leo')];
  for (const { page } of [ana, leo]) await page.setViewportSize(UPRIGHT);
  await ana.page.addInitScript(() => {
    navigator.share = async ({ url } = {}) => void (document.title = `shared ${url}`);
  });
  await ana.page.goto('/online');
  await ana.press(/^Crear sala/);
  await ana.press(/^Invitar/);
  await ana.press('Compartir enlace');
  await expect(ana.page).toHaveTitle(`shared ${ana.page.url()}`);
  await ana.page.keyboard.press('Escape');

  await leo.page.goto(new URL(ana.page.url()).pathname);
  await ana.option('Modo').click();
  const sheet = ana.page.getByRole('dialog', { name: 'Modo' });
  await ana.page.setViewportSize(TURNED);
  await expect(ana.page.locator('html')).toHaveAttribute('data-layout', 'phone turned');
  await sheet.getByRole('radio', { name: /^Duelo/ }).click();
  await expect(sheet).toBeHidden();
  await ana.pick('Nivel', 'Difícil');
  await ana.powers.click();
  await expect(leo.option('Modo', 'Duelo')).toBeDisabled();
  await expect(leo.option('Nivel', 'Difícil')).toBeDisabled();
  await expect(leo.powers).not.toBeChecked();
  await expect(leo.powers).toBeDisabled();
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
    const frost = ana.page.getByRole('status', { name: /^Congelado \d s$/ });
    await expect(frost).toBeVisible();
    await expect(frost).toBeHidden({ timeout: 8_000 });
    await ana.cell(cell).click();
    await key(ana.page, puzzle.answer(cell)).click();
    await expect(ana.cell(cell)).toHaveAccessibleName(new RegExp(`, ${puzzle.answer(cell)}$`));
  });
});
