import type { Page } from '@playwright/test';

import { dailyText } from '../src/text/es';
import { Member } from './member';
import { openMenu } from './menu';
import { solve } from './solver';
import { expect, test } from './support';
import type { Table } from './table';

const DAY = 86_400_000;

const daily = (page: Page, state: string) =>
  page.getByRole('button', { name: `Sudoku del día${state}`, exact: true });

const thisDay = () => {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY;
};

async function solveBefore(page: Page, days: number[]): Promise<void> {
  await page.goto('/');
  await openMenu(page);
  await expect(daily(page, '')).toBeVisible();
  await page.evaluate((kept) => {
    localStorage.clear();
    localStorage.setItem('sudoku.daily.record', kept);
  }, JSON.stringify(days));
}

async function open(table: Table): Promise<number[]> {
  await table.page.goto('/diario');
  await table.page.getByRole('button', { name: 'Jugar', exact: true }).click();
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
  await openMenu(page);
  await page.getByRole('button', { name: 'Sudoku del día' }).click();
  await expect(page).toHaveURL('/diario');
  await expect(page.getByRole('heading', { name: dailyText.dayName(thisDay()) })).toBeVisible();
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(table.cell(0)).toBeAttached();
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
    /^Enneada, sudoku del \d+ de \S+ \S+ en \d+:\d\d\. Sin fallos y sin pistas\./,
  );
  expect(result).toContain('Llevas 3 días seguidos.');
  expect(result).toContain('/diario');

  await page.getByRole('button', { name: 'Inicio' }).click();
  await openMenu(page);
  await expect(daily(page, ', resuelto, racha de 3 días')).toBeVisible();
});

test('the streak follows the account to another device', async ({ party }) => {
  test.setTimeout(60_000);
  const [phone, computer] = [await party.guest('Ana'), await party.guest('Ana')];
  const today = thisDay();
  await solveBefore(phone.page, [today - 5, today - 2, today - 1]);
  await phone.page.reload();
  await openMenu(phone.page);
  await expect(daily(phone.page, ', racha de 2 días')).toBeVisible();

  const member = await Member.signIn(phone.page, 'Ana');
  await phone.page.reload();
  await expect
    .poll(() => phone.page.evaluate(() => localStorage['sudoku.daily.pending']))
    .toBe('[]');
  await openMenu(phone.page);
  await computer.page.context().addCookies(await phone.page.context().cookies());
  await computer.page.goto('/');
  await openMenu(computer.page);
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
  await openMenu(page);
  await expect(daily(page, ', racha de 3 días')).toBeVisible();
  await expect.poll(() => page.evaluate(() => localStorage['sudoku.daily.pending'])).toBe('[]');

  await page.goto('/cuenta');
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('textbox', { name: '¿Cuál es tu correo?' })).toBeVisible();
  await Member.signIn(page, 'Leo');
  await page.goto('/');
  await openMenu(page);
  await expect(daily(page, '')).toBeVisible();
});

test('a day solved without a connection reaches the account later', async ({ page }) => {
  const today = thisDay();
  await Member.signIn(page, 'Ana');
  await page.route('**/api/daily', (route) => route.abort());
  await solveBefore(page, [today - 2, today - 1]);
  await page.reload();
  await openMenu(page);
  await expect(daily(page, ', racha de 2 días')).toBeVisible();
  await page.unroute('**/api/daily');
  await page.reload();
  await expect.poll(() => page.evaluate(() => localStorage['sudoku.daily.pending'])).toBe('[]');
  await openMenu(page);
  await expect(daily(page, ', racha de 2 días')).toBeVisible();
});

test('a new one waits on the home screen after midnight', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 25, 23, 58) });
  await page.addInitScript(
    (day) => localStorage.setItem('sudoku.daily.record', JSON.stringify([day])),
    Date.UTC(2026, 11, 25) / DAY,
  );
  await page.goto('/');
  await openMenu(page);
  await expect(daily(page, ', resuelto')).toBeVisible();
  await page.clock.runFor('03:00');
  await expect(daily(page, '')).toBeVisible();
});

test('the page of the day turns at midnight', async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 25, 23, 58) });
  await page.goto('/diario');
  await expect(page.getByRole('heading', { name: 'Viernes 25' })).toBeVisible();
  await page.clock.runFor('03:00');
  await expect(page.getByRole('heading', { name: 'Sábado 26' })).toBeVisible();
});

const dayIn2026 = (month: number, day: number) => Date.UTC(2026, month - 1, day) / DAY;

const daysOf = (month: number, days: number[]) => days.map((day) => dayIn2026(month, day));

async function openCalendar(page: Page, solved: number[]): Promise<void> {
  await page.clock.install({ time: new Date(2026, 11, 18, 12) });
  await page.addInitScript((kept) => {
    localStorage['sudoku.daily.record'] ??= kept;
  }, JSON.stringify(solved));
  await page.goto('/diario/calendario');
}

test('one missed day a month does not break the streak', async ({ page }) => {
  await openCalendar(page, daysOf(12, [10, 11, 12, 13, 14, 16, 17]));
  await expect(page.getByText(/^Llevas 7 días seguidos\./)).toBeVisible();
  await expect(
    page.getByText(/El comodín de este mes ya salvó tu racha el día 15\./),
  ).toBeVisible();
  await expect(
    page.getByRole('button', { name: '15 de diciembre, salvado por el comodín' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await openMenu(page);
  await expect(daily(page, ', racha de 7 días')).toBeVisible();
});

test('a second missed day in the same month starts the streak again', async ({ page }) => {
  await openCalendar(page, daysOf(12, [9, 10, 12, 13, 14, 16, 17]));
  await expect(page.getByText(/^Llevas 2 días seguidos\./)).toBeVisible();
  await expect(page.getByRole('button', { name: '15 de diciembre, sin resolver' })).toBeVisible();
});

test('two missed days in a row are not forgiven', async ({ page }) => {
  await openCalendar(page, daysOf(12, [10, 11, 12, 13, 16, 17]));
  await expect(page.getByText(/^Llevas 2 días seguidos\./)).toBeVisible();
  await expect(page.getByText(/Tienes un comodín al mes/)).toBeVisible();
});

test('a past day can be played for the medal but not for the streak', async ({ table }) => {
  test.setTimeout(40_000);
  const { page } = table;
  const november = Array.from({ length: 30 }, (_, index) => index + 1).filter((day) => day !== 29);
  await openCalendar(page, [...daysOf(11, november), ...daysOf(12, [17])]);
  await page.getByRole('button', { name: 'Mes anterior' }).click();
  await expect(page.getByRole('heading', { name: 'Noviembre' })).toBeVisible();
  await expect(page.getByText('29 de 30 días para la medalla')).toBeVisible();
  await page.getByRole('button', { name: '29 de noviembre, salvado por el comodín' }).click();
  await page.getByRole('button', { name: 'Jugar el 29 de noviembre' }).click();
  await expect(page).toHaveURL('/diario/2026-11-29');
  await expect(table.cell(0)).toBeAttached();

  const board = await table.digits();
  const solution = solve(board);
  const cells = board.flatMap((digit, cell) => (digit === 0 ? [cell] : []));
  await table.place(cells[0]!, solution[cells[0]!]!);
  await page.goBack();
  await page.getByRole('button', { name: 'Mes anterior' }).click();
  await page.getByRole('button', { name: '29 de noviembre, salvado por el comodín' }).click();
  await page.getByRole('button', { name: 'Seguir el 29 de noviembre' }).click();
  for (const cell of cells.slice(1)) await table.place(cell, solution[cell]!);
  await expect(page.getByText(/Has ganado la medalla de noviembre\.$/)).toBeVisible();

  await page.reload();
  await expect(page).toHaveURL('/diario/calendario');
  await page.getByRole('button', { name: 'Mes anterior' }).click();
  await expect(page.getByText('Medalla ganada')).toBeVisible();
  await expect(
    page.getByRole('button', { name: '29 de noviembre, resuelto más tarde' }),
  ).toBeVisible();
  await expect(page.getByText(/^Juega cada día y haz una racha\./)).toBeVisible();
});

test('days that have not come yet cannot be played', async ({ page }) => {
  await openCalendar(page, []);
  await expect(page.getByRole('button', { name: '19 de diciembre, sin resolver' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Mes siguiente' })).toBeDisabled();
  await page.goto('/diario/2026-12-19');
  await expect(page.getByRole('button', { name: 'Abrir el menú' })).toBeVisible();
});

test('once solved the daily leads to the calendar and its game can be seen again', async ({
  table,
}) => {
  test.setTimeout(40_000);
  const { page } = table;
  await finish(table);
  await page.getByRole('button', { name: 'Inicio' }).click();
  await openMenu(page);
  await page.getByRole('button', { name: 'Sudoku del día, resuelto' }).click();
  await expect(page).toHaveURL('/diario/calendario');
  await page.getByRole('button', { name: 'Ver el de hoy' }).click();
  await expect(page.getByRole('button', { name: 'Copiar resultado' })).toBeVisible();
});
