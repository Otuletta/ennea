import { CONTACT } from '@sudoku/model';

import { letterFor } from './mailbox';
import { Member } from './member';
import { expect, test } from './support';

test.describe.configure({ timeout: 45_000 });

const seatOf = (name: string) => new RegExp(`^${name}`);

test('the host hands the room over and the new one decides', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  await ana!.choose('Leo', 'Hacer líder');

  await expect(leo!.page.getByText('Ahora llevas tú la sala')).toBeVisible();
  await leo!.page.getByRole('radio', { name: 'Conquista' }).click();
  await expect(ana!.page.getByRole('radio', { name: 'Conquista' })).toBeChecked();
  await expect(ana!.page.getByRole('button', { name: 'Estoy listo' })).toBeVisible();

  await ana!.page.getByRole('button', { name: seatOf('Leo') }).click();
  const menu = ana!.page.getByRole('dialog', { name: 'Leo' });
  await expect(menu.getByRole('button', { name: 'Denunciar' })).toBeVisible();
  await expect(menu.getByRole('button', { name: 'Hacer líder' })).toBeHidden();
  await expect(menu.getByRole('button', { name: 'Expulsar de la sala' })).toBeHidden();
});

test('whoever is kicked out leaves at once and cannot come back', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  const address = leo!.page.url();
  await ana!.choose('Leo', 'Expulsar de la sala');
  await ana!.page.getByRole('dialog').getByRole('button', { name: 'Expulsar' }).click();

  const farewell = leo!.page.getByRole('heading', { name: 'Te han expulsado de la sala' });
  await expect(farewell).toBeVisible();
  await expect(ana!.page.getByRole('list', { name: 'Jugadores' })).not.toContainText('Leo');
  await leo!.page.goto(address);
  await expect(farewell).toBeVisible();
});

test('somebody can be kicked out in the middle of a match', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo', 'Mar']);
  const [ana, leo, mar] = guests;
  await party.start(guests);
  await ana!.page.getByRole('button', { name: 'Jugadores' }).click();
  const panel = ana!.page.getByRole('dialog');
  await panel.getByRole('button', { name: seatOf('Leo') }).click();
  await panel.getByRole('button', { name: 'Expulsar de la sala' }).click();
  await panel.getByRole('button', { name: 'Expulsar' }).click();

  await expect(
    leo!.page.getByRole('heading', { name: 'Te han expulsado de la sala' }),
  ).toBeVisible();
  const rivals = mar!.page.getByRole('list', { name: 'Rivales' });
  await expect(rivals.getByRole('listitem').filter({ hasText: 'Leo' })).toContainText('Se ha ido');
});

test('a report reaches the mailbox of ennea with its reason', async ({ party, browserName }) => {
  test.skip(browserName !== 'chromium', 'All browsers would share that mailbox');
  const [ana, leo] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  await leo!.press('Chat');
  await leo!.page.getByRole('textbox', { name: 'Mensaje' }).fill('Eres malísima');
  await leo!.page.keyboard.press('Enter');
  await expect(ana!.page.getByRole('button', { name: /^Chat, / })).toBeVisible();

  await ana!.choose('Leo', 'Denunciar');
  const form = ana!.page.getByRole('dialog', { name: 'Denunciar a Leo' });
  await expect(form.getByRole('button', { name: 'Enviar denuncia' })).toBeDisabled();
  await form.getByRole('radio', { name: 'Insultos o acoso' }).check({ force: true });
  await form.getByRole('textbox').fill('No para de insultar.');
  await form.getByRole('button', { name: 'Enviar denuncia' }).click();
  await expect(form.getByText(/^Denuncia enviada/)).toBeVisible();

  const letter = await letterFor(CONTACT, /^Denuncia a Leo/);
  expect(letter).toContain('Insultos o acoso');
  expect(letter).toContain('No para de insultar.');
  expect(letter).toContain('Eres malísima');

  await form.getByRole('button', { name: 'Volver' }).click();
  const again = ana!.page.getByRole('button', { name: 'Denuncia enviada' });
  await expect(again).toBeDisabled();
});

test('two players with an account become friends in the room', async ({ party }) => {
  const [ana, leo] = await Promise.all([party.guest('Ana'), party.guest('Leo')]);
  await Promise.all([Member.signIn(ana.page, 'Ana'), Member.signIn(leo.page, 'Leo')]);
  await party.meet('race', 'easy', [ana, leo]);

  await ana.choose('Leo', 'Agregar a amigos');
  await expect(ana.page.getByRole('button', { name: 'Solicitud enviada' })).toBeVisible();
  await leo.choose('Ana', 'Aceptar como amigo');
  await expect(leo.page.getByRole('button', { name: 'Ya está entre tus amigos' })).toBeVisible();
});

test('a guest is told that friends need an account', async ({ party }) => {
  const [ana] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  await ana!.page.getByRole('button', { name: seatOf('Leo') }).click();
  const offer = ana!.page.getByRole('button', { name: /^Agregar a amigos/ });
  await expect(offer).toBeDisabled();
  await expect(offer).toContainText('Hace falta que entres en tu cuenta.');
  await ana!.page.keyboard.press('Escape');
  await expect(ana!.page.getByRole('dialog')).toBeHidden();
});
