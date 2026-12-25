import type { Page } from '@playwright/test';

import { solve } from './solver';
import { expect, test } from './support';
import type { Table } from './table';

const DAY = 86_400_000;

const title = (page: Page) => page.getByRole('heading', { name: /^Sudoku del día, / });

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
