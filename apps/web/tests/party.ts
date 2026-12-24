import { expect, type Browser, type Page } from '@playwright/test';

import type { Level, Mode } from '@sudoku/model';

import { LEVELS, MODES } from '../src/text/es';
import { solve } from './solver';
import { Table } from './table';

export class Guest extends Table {
  constructor(
    page: Page,
    readonly name: string,
  ) {
    super(page);
  }

  async press(name: string | RegExp): Promise<void> {
    await this.page.getByRole('button', { name }).click();
  }
}

export class Party {
  readonly #browser: Browser;
  readonly #problems: string[];
  readonly #address: string;

  constructor(browser: Browser, address: string, problems: string[]) {
    this.#browser = browser;
    this.#address = address;
    this.#problems = problems;
  }

  async guest(name: string): Promise<Guest> {
    const context = await this.#browser.newContext({ baseURL: this.#address });
    await context.addInitScript((own) => localStorage.setItem('sudoku.name', own), name);
    const page = await context.newPage();
    watch(page, this.#problems);
    return new Guest(page, name);
  }

  async gather(mode: Mode, level: Level, names: string[]): Promise<Guest[]> {
    const guests = await Promise.all(names.map((name) => this.guest(name)));
    const [host, ...others] = guests as [Guest, ...Guest[]];
    await host.page.goto('/');
    await host.page.getByRole('radio', { name: 'Con amigos' }).click();
    await host.press(/^Crear sala/);
    await expect(host.page.getByRole('list', { name: 'Jugadores' })).toContainText(host.name);

    for (const guest of others) {
      await guest.page.goto(new URL(host.page.url()).pathname);
      await expect(host.page.getByRole('list', { name: 'Jugadores' })).toContainText(guest.name);
    }
    for (const choice of [MODES[mode], LEVELS[level]]) {
      await host.page.getByRole('radio', { name: choice }).click();
      await expect(others[0]!.page.getByRole('radio', { name: choice })).toBeChecked();
    }
    return guests;
  }

  async start([host, ...others]: Guest[]): Promise<Puzzle> {
    for (const guest of others) await guest.press('Estoy listo');
    await host!.press('Empezar');
    await expect(host!.page.getByRole('group', { name: 'Números' })).toBeVisible();
    await expect(host!.page.getByRole('timer', { name: /^Empieza/ })).toBeHidden();
    return Puzzle.on(host!);
  }
}

export class Puzzle {
  readonly open: number[];
  readonly #solution: number[];

  private constructor(givens: number[]) {
    this.open = givens.flatMap((digit, cell) => (digit === 0 ? [cell] : []));
    this.#solution = solve(givens);
  }

  static async on(guest: Guest): Promise<Puzzle> {
    return new Puzzle(await guest.digits());
  }

  answer(cell: number): number {
    return this.#solution[cell]!;
  }

  wrong(cell: number): number {
    return (this.answer(cell) % 9) + 1;
  }

  async finish(guest: Guest, cells = this.open): Promise<void> {
    for (const cell of cells) await guest.place(cell, this.answer(cell));
  }
}

export function watch(page: Page, problems: string[]): void {
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    const isWarning = message.text().includes('svelte.dev/e/');
    if (message.type() === 'error' || isWarning) problems.push(message.text());
  });
}
