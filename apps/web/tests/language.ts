import { expect, type Page } from '@playwright/test';

import type { Language } from '@sudoku/model';

const KEY = 'sudoku.language';

export async function speak(page: Page, language: Language): Promise<void> {
  await page.evaluate(
    ([key, language]) => {
      localStorage.setItem(key, language);
      dispatchEvent(new StorageEvent('storage', { key }));
    },
    [KEY, language] as const,
  );
  await expect(page.locator('html')).toHaveAttribute('lang', language);
}
