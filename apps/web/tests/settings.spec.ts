import { openAccount } from './menu';
import { solve } from './solver';
import { expect, test } from './support';

test('the look, the language and the name stay as they were chosen', async ({ page, table }) => {
  await table.page.goto('/ajustes');
  await page.getByRole('radio', { name: 'Oscuro' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('textbox', { name: 'Tu nombre' }).fill('Ana');
  await page.keyboard.press('Tab');
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('radio', { name: 'Dark' })).toBeChecked();
  await expect(page.getByRole('radio', { name: 'English' })).toBeChecked();
  await expect(page.getByRole('textbox', { name: 'Your name' })).toHaveValue('Ana');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

  await page.getByRole('radio', { name: 'Light' }).click();
  await page.getByRole('radio', { name: 'Español' }).click();
  await expect(page.getByRole('heading', { name: 'Ajustes' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('the account is reached from the home screen and from the settings', async ({ page }) => {
  await page.goto('/');
  await openAccount(page);
  await expect(page).toHaveURL('/cuenta');
  await page.goto('/ajustes');
  await page.getByRole('button', { name: 'Tu cuenta' }).click();
  await expect(page).toHaveURL('/cuenta');
});

test('a new game starts with its notes and with the chosen limit', async ({ page, table }) => {
  await page.goto('/ajustes');
  const limits = page.getByRole('radiogroup', { name: 'Límite de fallos' });
  await expect(limits.getByRole('radio', { name: '3 fallos' })).toBeChecked();
  await page.getByRole('radio', { name: 'Sí', exact: true }).click();
  await limits.getByRole('radio', { name: '1 fallo', exact: true }).click();
  await expect(limits.getByRole('radio', { name: '1 fallo', exact: true })).toBeChecked();

  await page.getByRole('button', { name: 'Inicio' }).click();
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(table.cell(0)).toBeAttached();
  const board = await table.digits();
  const cell = board.indexOf(0);
  const solution = solve(board);
  await expect(table.cell(cell)).toHaveAccessibleName(new RegExp(`notas.*${solution[cell]}`));

  await table.place(cell, (solution[cell]! % 9) + 1);
  await expect(page.getByRole('heading', { name: 'Casi' })).toBeVisible();
});

test('a new game starts without notes unless they were asked for', async ({ page, table }) => {
  await page.goto('/ajustes');
  await expect(page.getByRole('radio', { name: 'No', exact: true })).toBeChecked();
  await table.open();
  await expect(table.cell(0)).toBeAttached();
  const cell = (await table.digits()).indexOf(0);
  await expect(table.cell(cell)).not.toHaveAccessibleName(/notas/);
});
