import type { Page } from '@playwright/test';

import { Member } from './member';
import { solve } from './solver';
import { expect, test } from './support';
import type { Table } from './table';

const DAY = 86_400_000;

const title = (page: Page) => page.getByRole('heading', { name: /^Sudoku del día, / });

const daily = (page: Page, state: string) =>
  page.getByRole('button', { name: `Sudoku del día${state}`, exact: true });

const thisDay = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
};

async function solveBefore(page: Page, days: number[]): Promise<void> {
  await page.goto('/');
  await expect(daily(page, '')).toBeVisible();
  await page.evaluate((kept) => {
    localStorage.clear();
    localStorage.setItem('sudoku.daily.record', kept);
  }, JSON.stringify(days));
}

async function open(table: Table): Promise<number[]> {
  await table.page.goto('/diario');
  await expect(title(table.page)).toBeVisible();
  await expect(table.cell(0)).toBeAttached();
  return table.digits();
}

async function finish(table: Table): Promise<void> {
  const board = await open(table);
  const solution = solve(board);
  for (const [cell, digit] of board.entries()) {
    if (digit === 0) await table.place(cell, solution[cell]!);
  }
}

test('everybody gets the same sudoku today and another one tomorrow', async ({ table, party }) => {
  const { page } = table;
  await page.goto('/');
  await page.getByRole('button', { name: 'Sudoku del día' }).click();
  await expect(page).toHaveURL('/diario');
  await expect(title(page)).toBeVisible();
  const board = await table.digits();

  expect(await open(await party.guest('Leo'))).toEqual(board);

  const mar = await party.guest('Mar');
  await mar.page.clock.setSystemTime(Date.now() + DAY);
  expect(await open(mar)).not.toEqual(board);
});

test('the daily sudoku is kept apart from the other game', async ({ table }) => {
  const { page } = table;
  await table.open();
  await expect(table.cell(0)).toBeAttached();
  const other = await table.digits();
  const board = await open(table);
  expect(board).not.toEqual(other);
  const cell = board.indexOf(0);
  await table.place(cell, solve(board)[cell]!);

  await page.reload();
  await page.getByRole('button', { name: 'Seguir', exact: true }).last().click();
  await expect(table.cell(cell)).toHaveAccessibleName(new RegExp(`, ${solve(board)[cell]}$`));
  await page.goto('/solo');
  await expect(table.cell(0)).toBeAttached();
  expect(await table.digits()).toEqual(other);
});

test('solving it every day makes a streak that can be shared', async ({ table }) => {
  test.setTimeout(40_000);
  const { page } = table;
  await page.addInitScript((day) => {
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / day;
    localStorage['sudoku.daily.record'] ??= JSON.stringify([today - 4, today - 2, today - 1]);
  }, DAY);
  await finish(table);
  await expect(page.getByText('Llevas 3 días seguidos.')).toBeVisible();

  await page.evaluate(() => {
    navigator.clipboard.writeText = async (result) => void (document.title = result);
  });
  await page.getByRole('button', { name: 'Copiar resultado' }).click();
  await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible();
  const result = await page.evaluate(() => document.title);
  expect(result).toMatch(
    /^ennea, sudoku del \d+ de \S+ \S+ en \d+:\d\d\. Sin fallos y sin pistas\./,
  );
  expect(result).toContain('Llevas 3 días seguidos.');
  expect(result).toContain('/diario');

  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page.getByRole('button', { name: 'Sudoku del día, resuelto' })).toBeVisible();
});

test('the streak follows the account to another device', async ({ party }) => {
  test.setTimeout(60_000);
  const [phone, computer] = [await party.guest('Ana'), await party.guest('Ana')];
  const today = thisDay();
  await solveBefore(phone.page, [today - 5, today - 2, today - 1]);
  await phone.page.reload();
  await expect(daily(phone.page, ', racha de 2 días')).toBeVisible();

  const member = await Member.signIn(phone.page, 'Ana');
  await phone.page.reload();
  await expect
    .poll(() => phone.page.evaluate(() => localStorage['sudoku.daily.pending']))
    .toBe('[]');
  await computer.page.context().addCookies(await phone.page.context().cookies());
  await computer.page.goto('/');
  await expect(daily(computer.page, ', racha de 2 días')).toBeVisible();

  await finish(computer);
  await expect(computer.page.getByText('Llevas 3 días seguidos.')).toBeVisible();
  await expect
    .poll(() => computer.page.evaluate(() => localStorage['sudoku.daily.pending']))
    .toBe('[]');
  await member.lookAgain();
  await expect(daily(phone.page, ', resuelto, racha de 3 días')).toBeVisible();
  await phone.page.goto('/cuenta');
  await expect(phone.page.getByText('Racha del día: 3 días')).toBeVisible();
});

test('each account sees only its own streak on a shared computer', async ({ page }) => {
  const today = thisDay();
  await solveBefore(page, [today - 3, today - 2, today - 1]);
  await Member.signIn(page, 'Ana');
  await page.reload();
  await expect(daily(page, ', racha de 3 días')).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage['sudoku.daily.pending'])).toBe('[]');

  await page.goto('/cuenta');
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('textbox', { name: '¿Cuál es tu correo?' })).toBeVisible();
  await Member.signIn(page, 'Leo');
  await page.goto('/');
  await expect(daily(page, '')).toBeVisible();
});

test('a day solved without a connection reaches the account later', async ({ page }) => {
  const today = thisDay();
  await Member.signIn(page, 'Ana');
  await page.route('**/api/daily', (route) => route.abort());
  await solveBefore(page, [today - 2, today - 1]);
  await page.reload();
  await expect(daily(page, ', racha de 2 días')).toBeVisible();
  await page.unroute('**/api/daily');
  await page.reload();
  await expect.poll(() => page.evaluate(() => localStorage['sudoku.daily.pending'])).toBe('[]');
  await expect(daily(page, ', racha de 2 días')).toBeVisible();
});

test('a new one waits on the home screen after midnight', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 25, 23, 58) });
  await page.addInitScript(
    (day) => localStorage.setItem('sudoku.daily.record', JSON.stringify([day])),
    Date.UTC(2026, 11, 25) / DAY,
  );
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Sudoku del día, resuelto' })).toBeVisible();
  await page.clock.runFor('03:00');
  await expect(page.getByRole('button', { name: 'Sudoku del día', exact: true })).toBeVisible();
});
