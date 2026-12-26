import { LESSONS } from '@sudoku/model';
import type { Page } from '@playwright/test';

import { Member } from './member';
import { solve } from './solver';
import { expect, test } from './support';
import type { Table } from './table';

const HOUSES = Array.from({ length: 9 }, (_, index) => {
  const [row, column] = [Math.floor(index / 3) * 3, (index % 3) * 3];
  const along = Array.from({ length: 9 }, (_, step) => step);
  return [
    along.map((step) => index * 9 + step),
    along.map((step) => step * 9 + index),
    along.map((step) => (row + Math.floor(step / 3)) * 9 + column + (step % 3)),
  ];
}).flat();

const button = (page: Page, name: string | RegExp) =>
  page.getByRole('button', { name, exact: true });

const title = (page: Page) => page.getByRole('heading', { level: 2 });

const blanksIn = (house: number[], board: number[]) => house.filter((cell) => board[cell] === 0);

const hardest = (board: number[]) =>
  board
    .flatMap((digit, cell) => (digit === 0 ? [cell] : []))
    .map((cell) => ({
      cell,
      blanks: HOUSES.filter((house) => house.includes(cell)).map(
        (house) => blanksIn(house, board).length,
      ),
    }))
    .sort((one, other) => Math.min(...other.blanks) - Math.min(...one.blanks))[0]!.cell;

async function startFirst(page: Page): Promise<void> {
  await page.goto('/aprender/1');
  await button(page, 'Ya me la sé').click();
  await expect(button(page, 'Pista')).toBeEnabled();
}

async function useFullHouse(table: Table): Promise<void> {
  const board = await table.digits();
  const [cell] = HOUSES.map((house) => blanksIn(house, board)).find(({ length }) => length === 1)!;
  await table.place(cell!, solve(board)[cell!]!);
}

async function learnFirst(table: Table): Promise<void> {
  await startFirst(table.page);
  for (const proven of [1, 2]) {
    await useFullHouse(table);
    await expect(title(table.page)).toHaveText('Eso es');
    await expect(table.page.getByRole('img', { name: `${proven}/3` })).toBeVisible();
    await button(table.page, 'Siguiente').click();
    await expect(button(table.page, 'Pista')).toBeEnabled();
  }
  await useFullHouse(table);
  await expect(title(table.page)).toHaveText('Aprendida');
}

test('three exercises without help open the next stage', async ({ table }) => {
  const { page } = table;
  await page.goto('/');
  await button(page, 'Abrir el menú').click();
  await button(page, 'Aprender').click();
  await expect(page).toHaveURL('/aprender');
  await expect(page.getByText(/^Sabes 0 de 22 técnicas\./)).toBeVisible();
  await button(page, /^Etapa 2, .*, cerrada$/).click();
  await expect(button(page, 'Antes, termina la etapa 1')).toBeDisabled();

  await learnFirst(table);
  await button(page, 'Siguiente etapa').click();
  await expect(page).toHaveURL('/aprender/2');
  await expect(title(page)).toHaveText('Único sitio');

  await button(page, 'Volver al camino').click();
  await page.reload();
  await expect(page.getByText(/^Sabes 1 de 22 técnicas\./)).toBeVisible();
  await expect(button(page, 'Empezar la etapa 2')).toBeVisible();
  await expect(button(page, 'Etapa 1, Última casilla, aprendida')).toBeVisible();
});

test('the example is played step by step before practising', async ({ page }) => {
  await page.goto('/aprender/1');
  await expect(title(page)).toHaveText('Última casilla');
  await button(page, /^Poner el \d$/).click();
  await expect(title(page)).toHaveText('Ahora tú');
  await button(page, 'Practicar').click();
  await expect(page.getByRole('img', { name: '0/3' })).toBeVisible();
});

test('mistakes, other techniques and hints do not count', async ({ table }) => {
  const { page } = table;
  await startFirst(page);
  const board = await table.digits();
  const cell = hardest(board);
  const right = solve(board)[cell]!;
  const wrong = [1, 2, 3, 4, 5, 6, 7, 8, 9].find(
    (digit) => digit !== right && board.filter((placed) => placed === digit).length < 9,
  );
  await table.place(cell, wrong!);
  await expect(title(page)).toHaveText('Ahí no va');

  await button(page, 'Ver cómo').click();
  await expect(title(page)).toHaveText('Última casilla');
  await button(page, /^Poner el \d$/).click();
  await expect(title(page)).toHaveText('Así sale');

  await button(page, 'Probar con otra').click();
  await expect(button(page, 'Pista')).toBeEnabled();
  const another = await table.digits();
  const harder = hardest(another);
  await table.place(harder, solve(another)[harder]!);
  await expect(title(page)).toHaveText('Casi');

  await button(page, 'Probar con otra').click();
  await button(page, 'Pista').click();
  await button(page, 'Cerrar').click();
  await useFullHouse(table);
  await expect(title(page)).toHaveText('Así sale');
  await expect(page.getByRole('img', { name: '0/3' })).toBeVisible();
});

test('every lesson has an example that ends with a number', async ({ page }) => {
  test.setTimeout(90_000);
  await page.addInitScript((learnt) => {
    localStorage.setItem('sudoku.lessons', learnt);
  }, JSON.stringify(LESSONS));
  await page.goto('/aprender');
  await expect(page.getByText(/^Ya sabes las 22 técnicas\./)).toBeVisible();
  await expect(page.getByRole('img', { name: 'Camino completo' })).toBeVisible();

  for (const stage of LESSONS.keys()) {
    await page.goto(`/aprender/${stage + 1}`);
    const steps = stage < 4 || LESSONS[stage] === 'bugPlusOne' ? ['Poner'] : ['Descartar', 'Poner'];
    for (const step of steps) await button(page, new RegExp(`^${step}`)).click();
    await expect(title(page)).toHaveText('Ahora tú');
  }
});

test('what is learnt follows the account to another device', async ({ party }) => {
  test.setTimeout(60_000);
  const [phone, computer] = [await party.guest('Ana'), await party.guest('Ana')];
  await learnFirst(phone);
  await Member.signIn(phone.page, 'Ana');
  await phone.page.reload();
  await expect
    .poll(() => phone.page.evaluate(() => localStorage['sudoku.lessons.pending']))
    .toBe('[]');

  await computer.page.context().addCookies(await phone.page.context().cookies());
  await computer.page.goto('/aprender');
  await expect(computer.page.getByText(/^Sabes 1 de 22 técnicas\./)).toBeVisible();
});

test('a stage that is still closed leads back to the path', async ({ page }) => {
  for (const address of ['/aprender/2', '/aprender/23', '/aprender/99']) {
    await page.goto(address);
    await expect(page).toHaveURL('/aprender');
  }
});
