import type { Page } from '@playwright/test';

import type { Guest } from './party';
import { expect, test } from './support';
import { Wire } from './wire';

test.describe.configure({ timeout: 45_000 });

const PHONE = { width: 390, height: 844 };

const chat = (page: Page) => page.getByRole('dialog', { name: 'Chat' });
const field = (page: Page) => page.getByRole('textbox', { name: 'Mensaje' });

async function write(page: Page, message: string): Promise<void> {
  await field(page).fill(message);
  await field(page).press('Enter');
}

test('friends write to each other and latecomers read what was said', async ({ party }) => {
  const [ana, leo] = (await party.gather('race', 'easy', ['Ana', 'Leo'])) as [Guest, Guest];
  await ana.press('Chat');
  await expect(field(ana.page)).toBeFocused();
  await write(ana.page, '¿Jugamos\tya?');
  await expect(chat(ana.page).getByRole('log')).toContainText('¿Jugamos ya?');
  await expect(leo.page.getByText('¿Jugamos ya?')).toBeVisible();

  await leo.press('Chat, 1 mensaje nuevo');
  await write(leo.page, 'Cuando quieras');
  await expect(chat(ana.page).getByRole('log')).toContainText(/Leo\s*Cuando quieras/);
  await leo.page.keyboard.press('Escape');
  await expect(leo.page.getByRole('button', { name: 'Chat', exact: true })).toBeVisible();

  const mar = await party.guest('Mar');
  await mar.page.goto(new URL(ana.page.url()).pathname);
  await mar.press('Chat');
  await expect(chat(mar.page).getByRole('log')).toContainText(/Jugamos ya.*Cuando quieras/s);
});

test('writing in a match never touches the board', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [Guest, Guest];
  const puzzle = await party.start(guests);
  const board = await ana.digits();
  const [cell] = puzzle.open as [number];
  await ana.cell(cell).click();
  await ana.page.keyboard.press('c');
  await expect(field(ana.page)).toBeFocused();
  await ana.page.keyboard.type(`n ${puzzle.answer(cell)} c`);
  await ana.page.keyboard.press('Enter');
  await expect(leo.page.getByText(`n ${puzzle.answer(cell)} c`)).toBeVisible();
  expect(await ana.digits()).toEqual(board);

  await ana.page.keyboard.press('Escape');
  await expect(chat(ana.page)).toBeHidden();
  await ana.place(cell, puzzle.answer(cell));
  await expect(ana.cell(cell)).toHaveAccessibleName(new RegExp(`, ${puzzle.answer(cell)}$`));
});

test('a reaction flies over the board of everyone', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [Guest, Guest];
  await party.start(guests);
  await leo.page.setViewportSize(PHONE);
  await leo.press('Chat');
  await leo.press('Fuego');
  await expect(leo.page.getByRole('dialog', { name: 'Chat' })).toBeHidden();
  for (const { page } of guests) {
    await expect(page.locator('.bubbles').getByRole('img', { name: 'Fuego' })).toBeVisible();
  }
  await expect(ana.page.locator('.bubbles').getByText('Leo')).toBeVisible();
  await expect(ana.page.locator('.bubbles').getByRole('img')).toBeHidden({ timeout: 8_000 });
  await expect(ana.page.getByRole('button', { name: 'Chat', exact: true })).toBeVisible();
});

test('a message lost with the connection goes back to the form', async ({ party }) => {
  const [ana, leo] = (await party.gather('race', 'easy', ['Ana', 'Leo'])) as [Guest, Guest];
  const wire = await Wire.under(ana.page);
  await ana.press('Chat');
  wire.isMute = true;
  await write(ana.page, '¿Sigues ahí?');
  await expect(field(ana.page)).toHaveValue('');
  await wire.cut();
  await expect(field(ana.page)).toHaveValue('¿Sigues ahí?');
  wire.mend();
  const send = ana.page.getByRole('button', { name: 'Enviar' });
  await expect(send).toBeEnabled({ timeout: 8_000 });
  await send.click();
  await expect(leo.page.getByText('¿Sigues ahí?')).toBeVisible();
  await expect(field(ana.page)).toHaveValue('');
});

test('the space bar presses the buttons of the chat', async ({ party }) => {
  const guests = await party.gather('coop', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [Guest, Guest];
  await party.start(guests);
  await ana.press('Chat');
  await ana.page.getByRole('button', { name: 'Risa', exact: true }).focus();
  await ana.page.keyboard.press('Space');
  await expect(leo.page.locator('.bubbles').getByRole('img', { name: 'Risa' })).toBeVisible();
});

test('whoever misses the rematch is told that the others are playing', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo', 'Mar']);
  const [ana, leo, mar] = guests as [Guest, Guest, Guest];
  const wire = await Wire.under(mar.page);
  await expect(mar.page.getByRole('list', { name: 'Jugadores' })).toContainText('Leo');
  const puzzle = await party.start(guests);
  await puzzle.finish(ana);
  await expect(mar.page.getByRole('button', { name: 'Revancha' })).toBeVisible();
  await wire.cut();
  await ana.press('Revancha');
  await leo.press('Aceptar revancha');
  await expect(ana.page.getByRole('group', { name: 'Números' })).toBeVisible({ timeout: 12_000 });
  wire.mend();
  await expect(mar.page.getByRole('heading', { name: 'Ya están jugando' })).toBeVisible({
    timeout: 12_000,
  });
});

test('a rematch starts as soon as everybody accepts it', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [Guest, Guest];
  const puzzle = await party.start(guests);
  const before = await leo.digits();
  await puzzle.finish(ana);

  await ana.press('Repasar');
  await expect(ana.page.getByRole('slider')).toBeVisible();
  await leo.press('Revancha');
  await expect(leo.page.getByRole('button', { name: 'Esperando a Ana' })).toBeVisible();
  await expect(ana.page.locator('.bubbles').getByText('Quiere la revancha')).toBeVisible();
  await ana.press('Salir del repaso');
  const standings = ana.page.getByRole('list', { name: 'Clasificación' });
  await expect(standings).toContainText('Quiere revancha');
  await leo.press('Esperando a Ana');
  await expect(ana.page.getByRole('button', { name: 'Revancha', exact: true })).toBeVisible();

  await ana.press('Revancha');
  await leo.press('Aceptar revancha');
  for (const { page } of guests) {
    await expect(page.getByRole('group', { name: 'Números' })).toBeVisible();
    await expect(page.locator('.bubbles')).not.toContainText('Quiere la revancha');
  }
  expect(await leo.digits()).not.toEqual(before);
});

test('there is no rematch without a rival', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [Guest, Guest];
  const puzzle = await party.start(guests);
  await puzzle.finish(ana);
  await leo.press('Salir de la sala');
  await expect(ana.page.getByRole('button', { name: 'Falta un rival' })).toBeDisabled();
  await expect(ana.page.getByRole('button', { name: 'Volver a la sala' })).toBeEnabled();
});
