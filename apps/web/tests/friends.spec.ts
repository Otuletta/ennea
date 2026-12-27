import { Member, signInByEmail } from './member';
import type { Guest, Party } from './party';
import { expect, test } from './support';

const LOOK = { timeout: 8_000 };

async function enter({ page, name }: Guest): Promise<Member> {
  const member = await Member.signIn(page, name);
  await page.goto('/amigos');
  return member;
}

async function pair(party: Party): Promise<[Member, Member]> {
  const [ana, leo] = await Promise.all([party.guest('Ana'), party.guest('Leo')]);
  return Promise.all([enter(ana), enter(leo)]);
}

test('two people become friends with a number and meet in a room', async ({ party }) => {
  test.setTimeout(40_000);
  const [ana, leo] = await pair(party);
  const number = (await ana.page.locator('output').innerText()).replace(/\D/g, '');
  await ana.page.getByRole('button', { name: 'Inicio' }).click();

  await leo.page.getByRole('button', { name: 'Agregar amigo' }).click();
  await leo.page.keyboard.type(number);
  await leo.page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(leo.page.getByText('Solicitud enviada a Ana.')).toBeVisible();
  await expect(leo.page.getByRole('button', { name: /^Ana\s+Pendiente/ })).toBeVisible();

  await ana.lookAgain();
  await ana.page.getByRole('button', { name: 'Amigos, 1 solicitud' }).click();
  await ana.page.getByRole('button', { name: 'Aceptar a Leo' }).click();
  await expect(ana.page.getByText('Leo ya está entre tus amigos.')).toBeVisible();

  await ana.page.getByRole('button', { name: 'Inicio' }).click();
  await ana.page.getByRole('button', { name: 'Online' }).click();
  await ana.page.getByRole('button', { name: /^Crear sala/ }).click();
  await ana.page
    .getByRole('button', { name: /^Invitar/ })
    .first()
    .click();
  await ana.page.getByRole('button', { name: 'Invitar a Leo' }).click();
  await expect(ana.page.getByText('Invitación enviada')).toBeVisible();

  await leo.page.getByRole('button', { name: 'Inicio' }).click();
  await leo.lookAgain();
  const notice = leo.page.getByRole('alert').filter({ hasText: 'Ana te invita a su sala' });
  await notice.getByRole('button', { name: 'Entrar' }).click();
  await expect(leo.page.getByRole('list', { name: 'Jugadores' })).toContainText('Ana');
  await expect(notice).toBeHidden();
  await expect(ana.page.getByText('En la sala')).toBeVisible(LOOK);
  await ana.page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await expect(ana.page.getByRole('list', { name: 'Jugadores' })).toContainText('Leo');
});

test('the points of the week rank you among your friends', async ({ party }) => {
  test.setTimeout(40_000);
  const [ana, leo] = await pair(party);
  await ana.page.getByRole('button', { name: 'Esta semana' }).click();
  const table = ana.page.getByRole('list', { name: 'Tabla de la semana' }).getByRole('listitem');
  await expect(table).toHaveText([/^\s*Tú\s*0 partidas\s*1\s*0$/]);
  await expect(ana.page.getByText(/^Agrega amigos y mirad quién suma más puntos/)).toBeVisible();

  await ana.befriend(leo);
  await leo.play(1_800);
  await ana.play(900);
  await ana.lookAgain();
  await expect(table).toHaveText([
    /^\s*Leo\s*1 partida\s*1\s*1800$/,
    /^\s*Tú\s*1 partida\s*2\s*900$/,
  ]);
  await expect(
    ana.page.getByText(/^Gana quien más puntos sume de lunes a domingo\. Queda/),
  ).toBeVisible();
  await ana.page.getByRole('button', { name: 'Volver' }).click();
  await expect(ana.page.getByRole('list', { name: 'Tus amigos' })).toContainText('Leo');
});

test('an invited friend can say no, and be removed after asking', async ({ party }) => {
  test.setTimeout(40_000);
  const [ana, leo] = await pair(party);
  await ana.befriend(leo);
  await ana.lookAgain();
  await ana.page.getByRole('button', { name: 'Invitar a Leo' }).click();
  await expect(ana.page.getByRole('list', { name: 'Jugadores' })).toContainText('Tú');

  await leo.lookAgain();
  await leo.page.getByRole('button', { name: 'Ahora no' }).click();
  await expect(leo.page.getByText('Ana te invita a su sala')).toBeHidden();
  await ana.page.getByRole('button', { name: /^Invitar,/ }).click();
  await expect(ana.page.getByRole('button', { name: 'Invitar a Leo' })).toBeVisible(LOOK);

  await ana.page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await ana.page.getByRole('button', { name: 'Salir de la sala' }).click();
  await expect(ana.page).toHaveURL('/online');
  await ana.page.goto('/amigos');
  await ana.page.getByRole('button', { name: /^Leo\s+En línea/ }).click();
  await ana.page.getByRole('button', { name: 'Quitar' }).click();
  await expect(ana.page.getByText('¿Quitar a Leo de tus amigos?')).toBeVisible();
  await ana.page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(ana.page.getByText('Leo está en línea.')).toBeVisible();
  await ana.page.getByRole('button', { name: 'Quitar' }).click();
  await ana.page.getByRole('button', { name: 'Quitar' }).click();
  await expect(ana.page.getByRole('heading', { name: 'Aún no tienes amigos' })).toBeVisible();
});

test('a link adds its owner, also for somebody without an account', async ({ party }) => {
  const [ana, { page }] = await Promise.all([party.guest('Ana'), party.guest('Noa')]);
  const { number } = await (await enter(ana)).friends();
  await page.goto(`/amigos/${number}`);
  await expect(page.getByText('Entra en tu cuenta para agregar')).toBeVisible();
  await page.getByText('Entrar en tu cuenta').click();

  await signInByEmail(page);
  await expect(page).toHaveURL(`/amigos/${number}`);
  await expect(page.getByRole('textbox', { name: 'Su número' })).toHaveValue(number);
  await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  await expect(page.getByText('Solicitud enviada a Ana.')).toBeVisible();
  await expect(page).toHaveURL('/amigos');
});

test('a request can be declined', async ({ party }) => {
  const [ana, leo] = await pair(party);
  await leo.friends({ type: 'ask', number: (await ana.friends()).number });
  await ana.lookAgain();
  await ana.page.getByRole('button', { name: /^Leo\s+Quiere agregarte/ }).click();
  await expect(ana.page.getByText('Leo quiere agregarte.')).toBeVisible();
  await ana.page.getByRole('button', { name: 'Rechazar', exact: true }).click();
  await expect(ana.page.getByRole('heading', { name: 'Aún no tienes amigos' })).toBeVisible();
});

test('a wrong number is explained and can be corrected', async ({ page }) => {
  const { number } = await (await Member.signIn(page, 'Ana')).friends();
  await page.goto('/amigos');
  await page.getByRole('button', { name: 'Agregar amigo' }).click();
  const field = page.getByRole('textbox', { name: 'Su número' });
  await expect(field).toBeFocused();
  await page.keyboard.type(number);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Ese es tu número.');
  await field.fill(number === '123456789' ? '987654321' : '123456789');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('Nadie tiene ese número.');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Agregar amigo' })).toBeVisible();
});
