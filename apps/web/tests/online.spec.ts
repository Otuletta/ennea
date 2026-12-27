import type { Page } from '@playwright/test';

import type { Level } from '@sudoku/model';

import { LEVELS } from '../src/text/es';
import type { Guest, Party } from './party';
import { expect, test } from './support';

test.describe.configure({ timeout: 45_000 });

const OWN_LEVEL: Record<string, Level> = { chromium: 'hard', firefox: 'expert', webkit: 'master' };

const searching = (page: Page) => page.getByRole('button', { name: 'Dejar de buscar' }).first();

async function search(party: Party, name: string, mode: string, level: Level): Promise<Guest> {
  const guest = await party.guest(name);
  await guest.page.goto('/online');
  await guest.turn('Modo', mode);
  await guest.turn('Nivel', LEVELS[level]);
  await guest.press('Buscar partida');
  await expect(searching(guest.page)).toBeVisible();
  await expect(guest.page).toHaveURL(/\/\d{6}$/);
  return guest;
}

test('strangers looking for the same thing play together and can look again', async ({ party }, {
  project,
}) => {
  const level = OWN_LEVEL[project.name]!;
  const ana = await search(party, 'Ana', 'Duelo', level);
  const leo = await search(party, 'Leo', 'Duelo', level);
  expect(leo.page.url()).toBe(ana.page.url());
  await Promise.all(
    [ana, leo].map(async ({ page }) => {
      await expect(page.getByRole('timer', { name: /^Empieza/ })).toBeVisible({ timeout: 10_000 });
      await expect(page.getByText('Igualados')).toBeVisible({ timeout: 20_000 });
    }),
  );

  await ana.press('Reacciones');
  await expect(ana.page.getByRole('dialog', { name: 'Reacciones' })).toBeVisible();
  await expect(ana.page.getByRole('textbox')).toHaveCount(0);
  await ana.press('Aplauso');
  for (const { page } of [ana, leo]) {
    await expect(page.locator('.bubbles').getByRole('img', { name: 'Aplauso' })).toBeVisible();
  }

  await leo.leaveMatch();
  await expect(ana.page.getByRole('heading', { name: 'Has ganado', exact: true })).toBeVisible();
  const played = ana.page.url();
  await ana.press('Buscar otra');
  await expect(searching(ana.page)).toBeVisible();
  expect(ana.page.url()).not.toBe(played);
});

test('different levels are never mixed', async ({ party }, { project }) => {
  const level = OWN_LEVEL[project.name]!;
  const ana = await search(party, 'Ana', 'Conquista', level);
  const leo = await search(party, 'Leo', 'Conquista', 'beginner');
  expect(leo.page.url()).not.toBe(ana.page.url());
  await expect(ana.page.getByRole('status')).toHaveText(/^Buscamos a alguien/);
});

test('a search can be given up', async ({ party }, { project }) => {
  const ana = await search(party, 'Ana', 'En equipo', OWN_LEVEL[project.name]!);
  await searching(ana.page).click();
  await expect(ana.page).toHaveURL('/online');
  await expect(ana.page.getByRole('radio', { name: 'En equipo' })).toBeChecked();
});
