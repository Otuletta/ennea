import { expect, test as base, type Locator, type Page } from '@playwright/test';

import type { SavedGame } from '../src/engine/types';

export class Table {
  constructor(readonly page: Page) {}

  async open(saved?: SavedGame): Promise<void> {
    if (saved) {
      await this.page.addInitScript((game) => {
        localStorage.setItem('sudoku.game.v1', localStorage['sudoku.game.v1'] ?? game);
      }, JSON.stringify(saved));
    }
    await this.page.goto('/');
    if (saved) await this.page.getByRole('grid').locator('..').getByText('Seguir').click();
  }

  cell(index: number): Locator {
    return this.page.locator(`#cell-${index}`);
  }

  tool(name: string | RegExp): Locator {
    return this.page.getByRole('toolbar').getByRole('button', { name });
  }

  async askUntil(technique: string): Promise<void> {
    const lesson = this.page.locator('.status h2');
    await this.tool(/pista/i).click();
    while ((await lesson.innerText()) !== technique) {
      await this.page.getByRole('button', { name: /^(Descartar|Poner)/ }).click();
      await expect(lesson).toHaveCount(0);
      await this.tool(/pista/i).click();
    }
  }

  async place(index: number, digit: number): Promise<void> {
    await this.cell(index).click();
    await this.page.keyboard.press(String(digit));
  }
}

export const test = base.extend<{ table: Table }>({
  table: async ({ page }, use) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') problems.push(message.text());
    });
    await use(new Table(page));
    expect(problems).toEqual([]);
  },
});

export { expect };
