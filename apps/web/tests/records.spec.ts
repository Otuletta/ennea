import type { RecordView } from '@sudoku/model';

import { signInByEmail } from './member';
import { openMenu } from './menu';
import { expect, test } from './support';

test('a guest sees the best points of this device and can sign in', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage['sudoku.best'] ??= JSON.stringify({ easy: 1450 });
    localStorage['sudoku.name'] ??= 'Ana';
  });
  await page.goto('/');
  await openMenu(page);
  await page.getByRole('button', { name: 'Récords' }).click();
  await expect(page).toHaveURL('/records');
  const levels = page.getByRole('list', { name: 'Récords' }).getByRole('listitem');
  await expect(levels).toHaveText([
    'Principiante –',
    'Fácil 1450',
    'Medio –',
    'Difícil –',
    'Experto –',
    'Maestro –',
  ]);

  await page.getByRole('button', { name: 'Entrar en tu cuenta' }).click();
  await signInByEmail(page);
  await expect(page).toHaveURL('/records');
  await expect(page.getByText('0 resueltos en total')).toBeVisible();
});

test('each mode has its own records', async ({ page }) => {
  const profile = { name: 'Ana', email: 'ana@example.com', isNamed: true };
  const records: RecordView[] = [
    { mode: 'solo', level: 'easy', played: 5, won: 4, best: 200, points: 1450 },
    { mode: 'duel', level: 'medium', played: 3, won: 2, best: 432, points: 1800 },
    { mode: 'duel', level: 'hard', played: 1, won: 1, best: 3695, points: null },
  ];
  await page.route('**/api/account', (route) => route.fulfill({ json: { ways: [], profile } }));
  await page.route('**/api/results', (route) => route.fulfill({ json: records }));
  await page.goto('/records');
  await expect(page.getByText('4 resueltos en total')).toBeVisible();

  await page.getByRole('button', { name: 'Modo: Solo' }).click();
  await page.getByRole('radio', { name: 'Duelo' }).click();
  await expect(page.getByText('3 ganadas en total')).toBeVisible();
  const levels = page.getByRole('list', { name: 'Récords' }).getByRole('listitem');
  await expect(levels.filter({ hasText: 'Fácil' })).toHaveText('Fácil – Sin jugar');
  await expect(levels.filter({ hasText: 'Medio' })).toHaveText(
    /^\s*Medio\s*7:12\s*1800 puntos\s*2 ganadas$/,
  );
  await expect(levels.filter({ hasText: 'Difícil' })).toHaveText(
    /^\s*Difícil\s*1:01:35\s*1 ganada$/,
  );
});

test('records that cannot be reached say so', async ({ page }) => {
  const profile = { name: 'Ana', email: 'ana@example.com', isNamed: true };
  await page.route('**/api/account', (route) => route.fulfill({ json: { ways: [], profile } }));
  await page.route('**/api/results', (route) => route.abort());
  await page.goto('/records');
  await expect(page.getByRole('alert')).toHaveText('No se ha podido conectar. Prueba otra vez.');
});
