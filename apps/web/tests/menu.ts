import type { Page } from '@playwright/test';

export async function openMenu(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Abrir el menú' }).click();
}

export async function openAccount(page: Page): Promise<void> {
  await openMenu(page);
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByRole('button', { name: 'Tu cuenta' }).click();
}
