import { randomUUID } from 'node:crypto';

import type { Page } from '@playwright/test';

import type { SoloResult } from '@sudoku/model';

import { codeFor } from './mailbox';
import { chooseName } from './member';
import { openAccount } from './menu';
import { MEDIUM, savedGame } from './puzzles';
import { expect, test } from './support';

const open = [...MEDIUM.givens].flatMap((given, cell) => (given === '.' ? [cell] : []));
const recordAt = (page: Page, level: string) =>
  page.getByRole('list', { name: 'Récords' }).getByRole('listitem').filter({ hasText: level });
const newEmail = () => `${randomUUID()}@example.com`;

async function askForCode(page: Page, email: string): Promise<string> {
  await page.getByRole('textbox', { name: '¿Cuál es tu correo?' }).fill(email);
  await page.getByRole('button', { name: 'Enviar código' }).click();
  await expect(page.getByText(`Lo hemos enviado a ${email}`)).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'Código del correo' })).toBeFocused();
  return codeFor(email);
}

async function enterByEmail(page: Page): Promise<string> {
  const email = newEmail();
  await page.goto('/cuenta');
  await page.keyboard.type(await askForCode(page, email));
  await chooseName(page, 'Ana');
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  return email;
}

async function keepResults(page: Page, results: Partial<SoloResult>[]): Promise<void> {
  const complete = results.map((result) => ({
    id: randomUUID(),
    level: 'hard',
    won: true,
    seconds: 300,
    points: 1500,
    ...result,
  }));
  await page.addInitScript((kept) => {
    localStorage.setItem('sudoku.results', localStorage['sudoku.results'] ?? kept);
  }, JSON.stringify(complete));
}

test('an email and a code are enough to enter, and the session stays', async ({ page, table }) => {
  await table.page.goto('/');
  await openAccount(page);
  await expect(page).toHaveURL('/cuenta');
  const email = newEmail();
  await page.keyboard.type(await askForCode(page, email));
  await chooseName(page, 'Ana');
  await expect(page.getByText(email, { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByText(email, { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await openAccount(page);
  await expect(page.getByText(email, { exact: true })).toBeVisible();
});

test('a wrong code is explained and another one can be asked for', async ({ page }) => {
  await page.goto('/cuenta');
  const email = newEmail();
  const code = await askForCode(page, email);
  await page.keyboard.type(code === '111111' ? '222222' : '111111');
  await expect(page.getByRole('alert')).toHaveText('Ese código no es. Prueba otra vez.');
  await expect(page.getByRole('textbox', { name: 'Código del correo' })).toHaveValue('');

  await page.getByRole('button', { name: 'Enviar otro' }).click();
  const second = await codeFor(email);
  await page.getByRole('textbox', { name: 'Código del correo' }).fill(second);
  await chooseName(page, 'Ana');
  await expect(page.getByText(email, { exact: true })).toBeVisible();
});

test('the name follows the account to another device', async ({ page, browser }) => {
  const email = await enterByEmail(page);
  await page.goto('/ajustes');
  await page.getByRole('textbox', { name: 'Tu nombre' }).fill('Anita');
  await page.keyboard.press('Tab');
  await page.waitForLoadState('networkidle');

  const context = await browser.newContext();
  const elsewhere = await context.newPage();
  await elsewhere.goto(new URL('/', page.url()).href);
  await elsewhere.evaluate(() => localStorage.setItem('sudoku.name', 'Otra'));
  await elsewhere.goto(new URL('/cuenta', page.url()).href);
  await elsewhere.keyboard.type(await askForCode(elsewhere, email));
  await expect(elsewhere.getByRole('heading', { name: 'Anita' })).toBeVisible();
  await elsewhere.goto(new URL('/ajustes', page.url()).href);
  await expect(elsewhere.getByRole('textbox', { name: 'Tu nombre' })).toHaveValue('Anita');
  await context.close();
});

test('games won before having an account are not lost', async ({ page }) => {
  await keepResults(page, [
    { seconds: 251 },
    { seconds: 400, points: 1720 },
    { won: false, seconds: 30, points: 9000 },
  ]);
  await enterByEmail(page);
  await expect.poll(() => page.evaluate(() => localStorage['sudoku.results'])).toBe('[]');
  await page.goto('/records');
  await expect(recordAt(page, 'Difícil')).toHaveText(/^\s*Difícil\s*1720\s*4:11\s*2\s*$/);
  await expect(page.getByText('2 resueltos en total')).toBeVisible();
  const kept = await (await page.request.get('/api/results')).json();
  expect(kept).toMatchObject([{ mode: 'solo', level: 'hard', played: 3, won: 2 }]);
  await expect.poll(() => page.evaluate(() => localStorage['sudoku.best'])).toBe('{"hard":1720}');
});

test('a game solved while signed in is added', async ({ page, table }) => {
  await enterByEmail(page);
  await table.open(savedGame(MEDIUM));
  for (const cell of open) await table.place(cell, Number(MEDIUM.solution[cell]));
  await expect(page.getByRole('heading', { name: 'Resuelto' })).toBeVisible();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await page.getByRole('button', { name: 'Récords' }).click();
  await expect(recordAt(page, 'Medio')).toHaveText(/^\s*Medio\s*\d+\s*\d+:\d\d\s*1\s*$/);
});

test('signing out goes back to the ways of entering', async ({ page, table }) => {
  await enterByEmail(table.page);
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await expect(page.getByRole('textbox', { name: '¿Cuál es tu correo?' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('textbox', { name: '¿Cuál es tu correo?' })).toBeVisible();
});

test('deleting the account asks first and forgets the results', async ({ page }) => {
  await keepResults(page, [{}]);
  const email = await enterByEmail(page);
  await page.getByRole('button', { name: 'Borrar cuenta' }).click();
  await expect(page.getByRole('alert')).toContainText('No se puede deshacer');
  await page.getByRole('button', { name: 'Conservar mi cuenta' }).click();
  await expect(page.getByText(email, { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Borrar cuenta' }).click();
  await page.getByRole('button', { name: 'Borrar para siempre' }).click();
  await expect(page.getByRole('textbox', { name: '¿Cuál es tu correo?' })).toBeVisible();
  await page.keyboard.type(await askForCode(page, email));
  await chooseName(page);
  await page.goto('/records');
  await expect(page.getByText('0 resueltos en total')).toBeVisible();
  await expect(page.getByText('Sin jugar')).toHaveCount(6);
});

test('whoever enters chooses the name that others see', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('sudoku.name', 'Leo'));
  await page.goto('/cuenta');
  await page.keyboard.type(await askForCode(page, newEmail()));
  const field = page.getByRole('textbox', { name: '¿Qué nombre quieres que se vea?' });
  const use = page.getByRole('button', { name: 'Usar este nombre' });
  await expect(field).toHaveValue('Leo');
  await field.fill('   ');
  await expect(use).toBeDisabled();

  await page.reload();
  await expect(field).toHaveValue('Leo');
  await field.fill(' Leo el Rápido ');
  await page.route('**/api/auth/update-user', (route) => route.abort());
  await use.click();
  await expect(page.getByRole('alert')).toHaveText('No se ha podido conectar. Prueba otra vez.');
  await page.unroute('**/api/auth/update-user');
  await field.press('Enter');
  await expect(page.getByRole('heading', { name: 'Leo el Rápido' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Leo el Rápido' })).toBeVisible();
});

test('entering with Google also asks for the name', async ({ page }) => {
  const profile = { name: 'Eva', email: 'eva@example.com', isNamed: false };
  const ways = ['google', 'email'];
  await page.route('**/api/account', (route) => route.fulfill({ json: { ways, profile } }));
  await page.route('**/api/results', (route) => route.fulfill({ json: [] }));
  let asked: unknown;
  await page.route('**/api/auth/update-user', (route) => {
    asked = route.request().postDataJSON();
    return route.fulfill({ json: { status: true } });
  });
  await page.goto('/cuenta');
  const field = page.getByRole('textbox', { name: '¿Qué nombre quieres que se vea?' });
  await expect(field).toHaveValue('Eva');
  await chooseName(page, 'Evita');
  await expect(page.getByText('eva@example.com')).toBeVisible();
  expect(asked).toEqual({ name: 'Evita' });
});

test.describe('with Google and Apple', () => {
  test.beforeEach(async ({ page }) => {
    const ways = ['google', 'apple', 'email'];
    await page.route('**/api/account', (route) => route.fulfill({ json: { ways, profile: null } }));
  });

  test('leaves for the provider and explains a refusal on the way back', async ({ page }) => {
    let asked: unknown;
    await page.route('**/api/auth/sign-in/social', (route) => {
      asked = route.request().postDataJSON();
      return route.fulfill({ json: { url: '/cuenta?error=access_denied' } });
    });
    await page.goto('/cuenta');
    await page.getByRole('button', { name: /Google$/ }).click();
    await expect(page.getByRole('alert')).toHaveText('No se ha podido entrar. Prueba otra vez.');
    await expect(page).toHaveURL('/cuenta');
    expect(asked).toMatchObject({ provider: 'google', callbackURL: '/cuenta' });
  });

  test('email is one more way, and there is a way back', async ({ page }) => {
    await page.route('**/api/auth/email-otp/*', (route) => route.fulfill({ json: {} }));
    await page.goto('/cuenta');
    await expect(page.getByRole('button', { name: /Apple$/ })).toBeVisible();
    const field = page.getByRole('textbox', { name: '¿Cuál es tu correo?' });
    await expect(field).toBeFocused();
    await field.fill('ana@example.com');
    await field.press('Enter');
    await expect(page.getByRole('textbox', { name: 'Código del correo' })).toBeFocused();
    await expect(page.getByRole('button', { name: /Apple$/ })).toBeHidden();
    await page.getByRole('button', { name: 'Volver' }).click();
    await expect(field).toHaveValue('ana@example.com');
    await expect(page.getByRole('button', { name: /Apple$/ })).toBeVisible();
    await page.getByRole('button', { name: 'Inicio' }).click();
    await expect(page).toHaveURL('/');
  });
});

test('without the server the game still works and says what happens', async ({ page }) => {
  await page.route('**/api/account', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Jugar', exact: true })).toBeEnabled();
  await page.goto('/ajustes');
  await expect(page.getByRole('button', { name: 'Privacidad' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tu cuenta' })).toBeHidden();
  await page.goto('/cuenta');
  await expect(page.getByRole('alert')).toHaveText('No se ha podido conectar. Prueba otra vez.');
  await page.unroute('**/api/account');
  await page.getByRole('button', { name: 'Reintentar' }).click();
  await expect(page.getByRole('textbox', { name: '¿Cuál es tu correo?' })).toBeVisible();
});
