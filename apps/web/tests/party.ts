import { expect, type Browser, type Locator, type Page } from '@playwright/test';

import type { Level, Mode } from '@sudoku/model';

import { LEVELS, MODES } from '../src/text/es';
import { listenTo } from './ear';
import { Extra } from './extra';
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

  async leaveMatch(): Promise<void> {
    await this.press('Salir de la sala');
    await this.page.getByRole('button', { name: 'Salir', exact: true }).click();
  }

  get powers(): Locator {
    return this.page.getByRole('switch', { name: 'Poderes' });
  }

  option(kind: 'Modo' | 'Nivel', chosen?: string): Locator {
    const name = chosen ? `${kind}: ${chosen}` : new RegExp(`^${kind}: `);
    return this.page.getByRole('button', { name, exact: true });
  }

  async pick(kind: 'Modo' | 'Nivel', option: string): Promise<void> {
    await this.option(kind).click();
    await this.page.getByRole('radio', { name: new RegExp(`^${option}`) }).click();
  }

  async turn(kind: 'Modo' | 'Nivel', option: string): Promise<void> {
    const wheel = this.page.getByRole('radiogroup', { name: kind });
    const word = wheel.getByRole('radio', { name: option, exact: true });
    await word.press('Enter');
    await expect(word).toBeChecked();
  }

  async choose(player: string, option: string): Promise<void> {
    const seats = this.page.getByRole('list', { name: 'Jugadores' });
    await seats.getByRole('button', { name: player }).click();
    await this.page.getByRole('dialog').getByRole('button', { name: option }).click();
  }
}

interface Options {
  powers?: boolean;
}

export class Party {
  readonly #browser: Browser;
  readonly #problems: string[];
  readonly #address: string;
  readonly #extras: Extra[] = [];

  constructor(browser: Browser, address: string, problems: string[]) {
    this.#browser = browser;
    this.#address = address;
    this.#problems = problems;
  }

  async guest(name: string): Promise<Guest> {
    const context = await this.#browser.newContext({ baseURL: this.#address });
    await listenTo(context);
    await context.addInitScript((own) => localStorage.setItem('sudoku.name', own), name);
    const page = await context.newPage();
    watch(page, this.#problems);
    return new Guest(page, name);
  }

  async open(mode: Mode, level: Level, name: string, options?: Options): Promise<Guest> {
    const [host] = await this.gather(mode, level, [name], options);
    return host!;
  }

  async gather(mode: Mode, level: Level, names: string[], options?: Options): Promise<Guest[]> {
    const guests = await Promise.all(names.map((name) => this.guest(name)));
    await this.meet(mode, level, guests, options);
    return guests;
  }

  async meet(
    mode: Mode,
    level: Level,
    guests: Guest[],
    { powers = false }: Options = {},
  ): Promise<void> {
    const [host, ...others] = guests as [Guest, ...Guest[]];
    await host.page.goto('/online');
    await host.press(/^Crear sala/);
    await expect(host.page.getByRole('list', { name: 'Jugadores' })).toContainText('Tú');

    for (const guest of others) {
      await guest.page.goto(new URL(host.page.url()).pathname);
      await expect(host.page.getByRole('list', { name: 'Jugadores' })).toContainText(guest.name);
    }
    const last = guests.at(-1)!;
    await host.pick('Modo', MODES[mode]);
    await expect(last.option('Modo', MODES[mode])).toBeVisible();
    await host.pick('Nivel', LEVELS[level]);
    await expect(last.option('Nivel', LEVELS[level])).toBeVisible();
    if (!powers) {
      await host.powers.click();
      await expect(last.powers).not.toBeChecked();
    }
  }

  async fill(host: Guest, names: string[]): Promise<Extra[]> {
    const { origin, pathname } = new URL(host.page.url());
    const code = pathname.split('/').at(-1)!;
    const extras: Extra[] = [];
    for (const name of names) extras.push(await Extra.join(origin, code, name));
    this.#extras.push(...extras);
    await expect(host.page.getByRole('list', { name: 'Jugadores' })).toContainText(names.at(-1)!);
    return extras;
  }

  dismiss(): void {
    this.#extras.forEach((extra) => extra.leave());
  }

  async start([host, ...others]: Guest[]): Promise<Puzzle> {
    for (const guest of others) await guest.press('Estoy listo');
    for (const extra of this.#extras) extra.command({ type: 'setReady', ready: true });
    await host!.press('Empezar');
    const keys = host!.page.getByRole('group', { name: 'Números' }).getByRole('button');
    await expect(keys.first()).toBeEnabled({ timeout: 14_000 });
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
    const results = guest.page.getByRole('button', { name: 'Repasar' });
    for (const cell of cells) {
      try {
        await guest.place(cell, this.answer(cell));
      } catch (error) {
        if (await results.isVisible()) return;
        throw error;
      }
    }
  }
}

export function watch(page: Page, problems: string[]): void {
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => {
    const isWarning = message.text().includes('svelte.dev/e/');
    if (message.type() === 'error' || isWarning) problems.push(message.text());
  });
}
