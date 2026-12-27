import type { Locator, Page } from '@playwright/test';

export function levels(page: Page): Locator {
  return page.getByRole('group', { name: 'Niveles' });
}

export function chosenLevel(page: Page): Locator {
  return levels(page).getByRole('button', { pressed: true });
}

export async function openAccount(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Tu cuenta' }).click();
}
