import type { Page } from '@playwright/test';

import { Member } from './member';
import type { Guest, Party } from './party';
import { MEDIUM, savedGame } from './puzzles';
import { expect, test } from './support';
import type { Table } from './table';

test.describe.configure({ timeout: 45_000 });

const open = [...MEDIUM.givens].flatMap((given, cell) => (given === '.' ? [cell] : []));
const last = open.at(-1)!;
const OWN_MODE: Record<string, string> = {
  chromium: 'Supervivencia',
  firefox: 'Conquista',
  webkit: 'Tres en raya',
};

const standings = (page: Page) =>
  page.getByRole('list', { name: 'Clasificación del reto' }).getByRole('listitem');

const place = (table: Table, cell: number) => table.place(cell, Number(MEDIUM.solution[cell]));

async function win(table: Table): Promise<void> {
  await table.open(savedGame(MEDIUM, open.slice(0, -1)));
  await place(table, last);
  await expect(table.page.getByRole('heading', { name: 'Resuelto', exact: true })).toBeVisible();
  await table.page.getByRole('button', { name: 'Retar' }).click();
}

async function challenge(party: Party): Promise<{ ana: Guest; path: string }> {
  const ana = await party.guest('Ana');
  await win(ana);
  await expect(ana.page).toHaveURL(/\/reto\/[1-9]{12}$/);
  await expect(ana.page.getByRole('heading', { name: 'Tu reto' })).toBeVisible();
  return { ana, path: new URL(ana.page.url()).pathname };
}

async function accept(party: Party, name: string, path: string): Promise<Guest> {
  const guest = await party.guest(name);
  await guest.page.goto(path);
  await expect(guest.page.getByRole('heading', { name: 'Reto de Ana' })).toBeVisible();
  await guest.press('Ver los tiempos');
  await expect(standings(guest.page)).toHaveText([/^\s*Ana/]);
  await guest.press('Aceptar el reto');
  await expect(guest.cell(0)).toBeAttached();
  return guest;
}

test('a solved game can be raced by whoever opens its link', async ({ party }) => {
  const { ana, path } = await challenge(party);
  const leo = await accept(party, 'Leo', path);
  await expect(leo.page.getByRole('region', { name: 'Rivales' })).toContainText('Ana');
  for (const cell of open) await place(leo, cell);
  await expect(leo.page.getByRole('heading', { name: 'Has ganado', exact: true })).toBeVisible();
  await expect(leo.page.getByText(/menos que Ana\.$/)).toBeVisible();
  await expect(leo.page.getByRole('button', { name: 'Otra partida' })).toBeHidden();

  await leo.press('Clasificación');
  await expect(standings(leo.page)).toHaveText([/^\s*Tú/, /^\s*Ana/]);
  await leo.page.reload();
  await expect(standings(leo.page)).toHaveCount(2);
  await expect(leo.page.getByRole('button', { name: 'Copiar enlace' })).toBeVisible();
  await expect(leo.page.getByRole('button', { name: 'Aceptar el reto' })).toBeHidden();

  await ana.page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(standings(ana.page)).toHaveText([/^\s*Leo/, /^\s*Tú/]);
});

test('a challenge left halfway goes on where it was', async ({ party }) => {
  const { path } = await challenge(party);
  const leo = await accept(party, 'Leo', path);
  await place(leo, open[0]!);
  await leo.page.reload();
  await leo.press('Seguir');
  await expect(leo.cell(open[0]!)).toHaveAccessibleName(
    new RegExp(`, ${MEDIUM.solution[open[0]!]}$`),
  );
});

test('there is only one try, and failing counts', async ({ party }) => {
  const { path } = await challenge(party);
  const leo = await accept(party, 'Leo', path);
  const [first] = open as [number];
  const wrong = [1, 2, 3, 4].filter((digit) => digit !== Number(MEDIUM.solution[first]));
  for (const digit of wrong.slice(0, 3)) await leo.place(first, digit);
  await expect(leo.page.getByRole('button', { name: 'Clasificación' })).toBeVisible();
  await expect(leo.page.getByRole('button', { name: 'Reintentar' })).toBeHidden();
  await leo.press('Clasificación');
  await expect(standings(leo.page)).toHaveText([/^\s*Ana/, /^\s*Tú\s*Sin terminar, 0/]);
});

test('a run that could not be sent is sent later', async ({ party }) => {
  const { path } = await challenge(party);
  const leo = await accept(party, 'Leo', path);
  await leo.page.route('**/api/challenges/runs*', () => undefined);
  for (const cell of open) await place(leo, cell);
  await expect(leo.page.getByRole('heading', { name: 'Has ganado', exact: true })).toBeVisible();
  await leo.page.unroute('**/api/challenges/runs*');
  await leo.page.reload();
  await expect(standings(leo.page)).toHaveText([/^\s*Tú/, /^\s*Ana/]);
});

test('whoever has no name yet is asked for it', async ({ table, party }) => {
  await win(table);
  await table.page.getByRole('textbox', { name: '¿Cómo te llamas?' }).fill('Mar');
  await table.page.keyboard.press('Enter');
  await expect(table.page).toHaveURL(/\/reto\//);
  await expect(table.page.getByText(/^Medio, en \d/)).toBeVisible();

  const guest = await party.guest('');
  await guest.page.goto(new URL(table.page.url()).pathname);
  await expect(guest.page.getByRole('heading', { name: 'Reto de Mar' })).toBeVisible();
  await guest.press('Aceptar el reto');
  await guest.page.getByRole('textbox', { name: '¿Cómo te llamas?' }).fill('Leo');
  await guest.page.keyboard.press('Enter');
  await expect(guest.cell(0)).toBeAttached();
});

test('a link that leads nowhere says so', async ({ page }) => {
  await page.goto('/reto/111111111111');
  await expect(page.getByRole('heading', { name: 'Este reto no existe' })).toBeVisible();
  await page.getByText('Inicio', { exact: true }).click();
  await expect(page).toHaveURL('/');
});

test('when nobody shows up a recorded game can be raced', async ({ party }, { project }) => {
  const mar = await party.guest('Mar');
  await mar.page.goto('/');
  await Member.signIn(mar.page, 'Mar');
  const game = savedGame(MEDIUM, open);
  game.journal.forEach((entry, index) => (entry.at += index * 1000));
  await mar.page.request.post('/api/recordings', {
    data: game,
    headers: { origin: new URL(mar.page.url()).origin },
  });

  const ana = await party.guest('Ana');
  await ana.page.goto('/online');
  await ana.pick('Nivel', 'Medio');
  await ana.pick('Modo', OWN_MODE[project.name]!);
  await ana.press('Buscar partida');
  const offer = ana.page.getByRole('button', { name: 'Jugar contra una grabada' });
  await expect(ana.page.getByRole('button', { name: 'Dejar de buscar' })).toBeVisible();
  await expect(offer).toBeHidden();
  await expect(offer).toBeVisible({ timeout: 25_000 });
  await expect(ana.page.getByText(/^Ahora mismo no hay nadie más buscando esto/)).toBeVisible();
  await offer.click();

  await expect(ana.page).toHaveURL('/online/grabada');
  await expect(ana.page.getByRole('region', { name: 'Rivales' })).toContainText('Grabación');
  const board = await ana.digits();
  await ana.page.reload();
  await ana.page.getByRole('button', { name: 'Seguir', exact: true }).last().click();
  expect(await ana.digits()).toEqual(board);
});
