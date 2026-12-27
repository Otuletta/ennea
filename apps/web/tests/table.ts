import type { Locator, Page } from '@playwright/test';

import type { SavedGame } from '@sudoku/model';

import { solve } from './solver';

export class Table {
  constructor(readonly page: Page) {}

  async open(saved?: SavedGame): Promise<void> {
    if (saved) {
      await this.page.addInitScript((game) => {
        const { level } = JSON.parse(game).puzzle;
        localStorage.setItem('sudoku.level', level);
        localStorage[`sudoku.game.v1.${level}`] ??= game;
      }, JSON.stringify(saved));
    }
    await this.page.goto('/solo');
    if (saved) await this.page.getByRole('button', { name: 'Seguir', exact: true }).last().click();
  }

  cell(index: number): Locator {
    return this.page.locator(`#cell-${index}`);
  }

  tool(name: string | RegExp): Locator {
    return this.page.getByRole('toolbar').getByRole('button', { name, exact: true });
  }

  async place(index: number, digit: number): Promise<void> {
    await this.cell(index).click();
    await this.page.keyboard.press(String(digit));
  }

  async digits(): Promise<number[]> {
    const names = await this.page
      .getByRole('gridcell')
      .evaluateAll((cells) => cells.map((cell) => cell.ariaLabel ?? ''));
    return names.map((name) => Number(/, (\d)$/.exec(name)?.[1] ?? 0));
  }

  async answer(): Promise<number> {
    const cell = await this.page
      .getByRole('gridcell', { selected: true })
      .evaluate(({ id }) => Number(id.replace('cell-', '')));
    return solve(await this.digits())[cell]!;
  }

  async askUntil(technique: string): Promise<void> {
    const lesson = this.page.getByRole('heading', { level: 2 });
    await this.tool(/pista/i).click();
    while ((await lesson.innerText()) !== technique) {
      await this.page.getByRole('button', { name: /^(Descartar|Poner)/ }).click();
      await lesson.waitFor({ state: 'detached' });
      await this.tool(/pista/i).click();
    }
  }
}
