import type { Page } from '@playwright/test';

import { blockOf } from '../src/play/cells';
import { expect, test } from './support';
import { Wire } from './wire';

test.describe.configure({ timeout: 45_000 });

const heading = (name: string) => ({ name, exact: true });
const digitAt = (page: Page, cell: number) =>
  page.locator('.digits').first().locator('.square').nth(cell).locator('.digit');

test('a race ends for everyone when somebody fills the board', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  const puzzle = await party.start(guests);

  await puzzle.finish(leo);
  await expect(leo.page.getByRole('heading', heading('Has ganado'))).toBeVisible();
  await expect(ana.page.getByRole('heading', heading('Gana Leo'))).toBeVisible();

  await ana.press('Repasar');
  const standings = ana.page.getByRole('list', { name: 'Clasificación' });
  await standings.getByRole('button', { name: 'Leo' }).click();
  await expect.poll(async () => (await ana.digits()).includes(0), { timeout: 12_000 }).toBe(false);
  await ana.page.keyboard.press('Escape');

  await ana.press('Volver a la sala');
  await expect(leo.page.getByRole('button', { name: 'Estoy listo' })).toBeVisible();
});

test('the results stay on screen when somebody leaves', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo', 'Mar']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  const puzzle = await party.start(guests);
  await puzzle.finish(ana);
  await ana.press('Repasar');
  const timeline = ana.page.getByRole('slider');
  await expect(timeline).toBeVisible();

  await leo.press('Salir de la sala');
  await ana.page.waitForTimeout(800);
  expect(await timeline.isVisible()).toBe(true);
});

test('in conquest every cell belongs to whoever solves it', async ({ party }) => {
  const guests = await party.gather('conquest', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  const puzzle = await party.start(guests);
  const [first, ...rest] = puzzle.open as [number, ...number[]];

  await ana.place(first, puzzle.answer(first));
  await expect(leo.cell(first)).toHaveAccessibleName(new RegExp(`, ${puzzle.answer(first)}$`));
  await expect(ana.page.getByRole('img', { name: /^10 puntos, racha ×1/ })).toBeVisible();
  await expect(leo.page.getByText('Puesto 2 de 2')).toBeVisible();

  await puzzle.finish(ana, rest);
  await expect(ana.page.getByRole('heading', heading('Has ganado'))).toBeVisible();
});

test('a duel ends when somebody pulls the whole rope', async ({ party }) => {
  const guests = await party.gather('duel', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  const puzzle = await party.start(guests);

  await puzzle.finish(ana, puzzle.open.slice(0, 2));
  await expect(ana.page.getByText('Ganas por 20')).toBeVisible();
  await expect(leo.page.getByText('Pierdes por 20')).toBeVisible();
  await puzzle.finish(leo, puzzle.open.slice(0, 2));
  await expect(leo.page.getByText('Igualados')).toBeVisible();

  await puzzle.finish(ana, puzzle.open.slice(2, 19));
  await expect(ana.page.getByRole('heading', heading('Has ganado'))).toBeVisible();
  await expect(leo.page.getByRole('heading', heading('Gana Ana'))).toBeVisible();
  expect((await ana.digits()).includes(0)).toBe(true);
});

test('three blocks in a line win before the board is full', async ({ party }) => {
  const guests = await party.gather('lines', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  const puzzle = await party.start(guests);
  const inBlock = (block: number) => puzzle.open.filter((cell) => blockOf(cell) === block);

  await puzzle.finish(leo, inBlock(4));
  const standings = leo.page.getByRole('list', { name: 'Clasificación' });
  await expect(standings.getByRole('listitem').first()).toHaveText(/^1?\s*Tú\s+1 \/ 3\s*$/);
  for (const block of [0, 1, 2]) await puzzle.finish(ana, inBlock(block));
  await expect(ana.page.getByRole('heading', heading('Has ganado'))).toBeVisible();
  await expect(leo.page.getByRole('heading', heading('Gana Ana'))).toBeVisible();
  expect((await leo.digits()).includes(0)).toBe(true);
});

test('in a sprint the clock runs down and whoever solved more cells wins', async ({ party }) => {
  const guests = await party.gather('sprint', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  const wire = await Wire.under(ana.page);
  await expect(ana.page.getByRole('list', { name: 'Jugadores' })).toContainText('Leo');
  const puzzle = await party.start(guests);
  await expect(ana.page.getByRole('timer', { name: /^2:5\d$/ })).toBeVisible();

  await puzzle.finish(leo, puzzle.open.slice(0, 2));
  await puzzle.finish(ana, puzzle.open.slice(0, 1));
  await expect(ana.cell(puzzle.open[0]!)).toHaveAccessibleName(/, \d$/);
  await expect(leo.page.getByText('Puesto 1 de 2')).toBeVisible();
  await expect(ana.page.getByText('Puesto 2 de 2')).toBeVisible();

  wire.stage((contest) => (contest.endsAt = Date.now() + 9_000));
  await expect(ana.page.getByRole('timer', { name: /^0:0\d$/ })).toHaveClass(/urgent/);
});

test('whoever is last when time runs out is eliminated and can watch', async ({ party }) => {
  test.setTimeout(100_000);
  const guests = await party.gather('survival', 'beginner', ['Ana', 'Leo', 'Mar']);
  const [ana, leo, mar] = guests as [(typeof guests)[0], (typeof guests)[0], (typeof guests)[0]];
  const puzzle = await party.start(guests);

  await puzzle.finish(ana, puzzle.open.slice(0, 3));
  await puzzle.finish(leo, puzzle.open.slice(0, 2));
  await expect(mar.page.getByText('Vas último')).toBeVisible();
  await expect(mar.page.getByRole('heading', heading('Eliminado'))).toBeVisible({
    timeout: 65_000,
  });
  await expect(ana.page.getByText('Puesto 1 de 3')).toBeVisible();

  await leo.leaveMatch();
  await expect(ana.page.getByRole('heading', heading('Has ganado'))).toBeVisible();
  await expect(mar.page.getByRole('heading', heading('Gana Ana'))).toBeVisible();
});

test('a team shares the board, sees each other and wins together', async ({ party }) => {
  const guests = await party.gather('coop', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  const puzzle = await party.start(guests);

  await leo.cell(puzzle.open[0]!).click();
  await expect(ana.page.locator('.lens')).toBeVisible();
  await leo.press('Señalar');
  await expect(ana.page.locator('.ping')).toBeVisible();

  const [first, second] = puzzle.open as [number, number];
  await ana.place(first, puzzle.answer(first));
  await expect(leo.cell(first)).toHaveAccessibleName(new RegExp(`, ${puzzle.answer(first)}$`));
  await leo.place(second, puzzle.answer(second));
  for (const [{ page }, own, other] of [
    [ana, first, second],
    [leo, second, first],
  ] as const) {
    await expect(page.getByRole('img', { name: /^20 puntos, racha ×1/ })).toBeVisible();
    const team = page.getByRole('list', { name: 'Equipo' }).getByRole('listitem');
    await expect(team).toHaveText([/^1\s*Tú\s+10\s*$/, /^\d\s*(Ana|Leo)\s+10\s*$/]);
    const theirs = await digitAt(page, other).evaluate((digit) => getComputedStyle(digit).color);
    await expect(digitAt(page, own)).not.toHaveCSS('color', theirs);
  }

  const half = Math.floor(puzzle.open.length / 2);
  await Promise.all([
    puzzle.finish(ana, puzzle.open.slice(2, half)),
    puzzle.finish(leo, puzzle.open.slice(half)),
  ]);
  for (const { page } of guests) {
    await expect(page.getByRole('heading', heading('Resuelto entre todos'))).toBeVisible();
    await expect(page.getByText(/puntos por los números y \d+ por el tiempo/)).toBeVisible();
  }
});

test('moves typed faster than the network answers are all kept', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana] = guests as [(typeof guests)[0]];
  const puzzle = await party.start(guests);
  const moves = puzzle.open.slice(0, 12).map((cell) => [cell, puzzle.answer(cell)] as const);

  await ana.page.evaluate((moves) => {
    for (const [cell, digit] of moves) {
      const square = document.querySelector(`#cell-${cell}`)!;
      square.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: `${digit}`, code: `Digit${digit}` }),
      );
    }
  }, moves);
  await expect
    .poll(async () => (await ana.digits()).filter((digit) => digit === 0).length)
    .toBe(puzzle.open.length - moves.length);
});

test('a mistake freezes only the player who made it', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  const puzzle = await party.start(guests);
  const [first, second] = puzzle.open as [number, number];

  await ana.place(first, puzzle.wrong(first));
  const frost = ana.page.getByRole('status', { name: /^Congelado \d s$/ });
  await expect(frost).toBeVisible();
  await ana.place(second, puzzle.answer(second));
  await expect(ana.cell(second)).toHaveAccessibleName(/vacía$/);
  await leo.place(second, puzzle.answer(second));
  await expect(leo.cell(second)).not.toHaveAccessibleName(/vacía$/);

  await expect(frost).toBeHidden({ timeout: 8_000 });
  await ana.place(second, puzzle.answer(second));
  await expect(ana.cell(second)).not.toHaveAccessibleName(/vacía$/);
});

test('reloading keeps the seat and the board', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana] = guests as [(typeof guests)[0]];
  const puzzle = await party.start(guests);
  const [first, second] = puzzle.open as [number, number];
  await ana.place(first, puzzle.answer(first));

  await ana.page.reload();
  await expect(ana.cell(first)).toHaveAccessibleName(new RegExp(`, ${puzzle.answer(first)}$`));
  await ana.place(second, puzzle.answer(second));
  await expect(ana.cell(second)).toHaveAccessibleName(new RegExp(`, ${puzzle.answer(second)}$`));
});

test('moves made without network arrive when it comes back', async ({ party }) => {
  const guests = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  const [ana] = guests as [(typeof guests)[0]];
  const puzzle = await party.start(guests);
  const cells = puzzle.open.slice(0, 3);

  let isDown = false;
  let cut = () => {};
  await ana.page.routeWebSocket(/\/api\/rooms/, (socket) => {
    if (isDown) return void socket.close();
    const server = socket.connectToServer();
    cut = () => void Promise.all([socket.close(), server.close()]);
  });
  await ana.page.reload();
  await expect(ana.cell(0)).toBeAttached();

  isDown = true;
  cut();
  await expect(ana.page.getByText(/^Sin conexión/)).toBeVisible();
  await puzzle.finish(ana, cells);
  isDown = false;

  for (const cell of cells) {
    await expect(ana.cell(cell)).toHaveAccessibleName(new RegExp(`, ${puzzle.answer(cell)}$`), {
      timeout: 10_000,
    });
  }
  await expect(ana.page.getByText(/^Sin conexión/)).toBeHidden();
});

test('two windows of the same browser are two players', async ({ party }) => {
  const [ana] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  const second = await ana!.page.context().newPage();
  await second.goto(ana!.page.url());
  await expect(second.getByRole('button', { name: 'Estoy listo' })).toBeVisible();
  const seats = ana!.page.getByRole('list', { name: 'Jugadores' }).getByRole('listitem');
  await expect(seats).toHaveCount(3);
  await expect(seats.filter({ hasText: 'Ana' })).toHaveCount(1);
});

test('players can pair up and split again before starting', async ({ party }) => {
  const guests = await party.gather('conquest', 'easy', ['Ana', 'Leo', 'Mar']);
  const leo = guests[1]!;
  await expect(leo.page.getByText('Toca a alguien para ir en su equipo.')).toBeVisible();
  await expect(leo.page.getByText('Ir por libre')).toBeHidden();
  await leo.choose('Ana', 'Ir con Ana');
  await expect(leo.page.getByText('Ir por libre')).toBeVisible();
  await expect(leo.page.getByRole('button', { name: /Ir por libre/ })).toBeVisible();
  const colors = await leo.page
    .getByRole('list', { name: 'Jugadores' })
    .getByRole('listitem')
    .evaluateAll((seats: HTMLElement[]) =>
      seats.map((seat) => seat.style.getPropertyValue('--color')),
    );
  expect(colors[0]).toBe(colors[1]);
  expect(colors[2]).not.toBe(colors[1]);
  await leo.press(/Ir por libre/);
  await expect(leo.page.getByRole('button', { name: /Ir por libre/ })).toBeHidden();
});

test('the host waits until everyone is ready', async ({ party }) => {
  const guests = await party.gather('race', 'easy', ['Ana', 'Leo']);
  const [ana, leo] = guests as [(typeof guests)[0], (typeof guests)[0]];
  await expect(ana.page.getByRole('button', { name: 'Falta Leo' })).toBeDisabled();
  await leo.press('Estoy listo');
  await expect(ana.page.getByRole('button', { name: 'Empezar' })).toBeEnabled();
  await leo.press('Salir de la sala');
  await expect(ana.page.getByRole('button', { name: 'Falta un rival' })).toBeDisabled();
});

test('a mode and a level picked in a row are both kept on a slow network', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  await Wire.under(ana!.page, 200);
  await ana!.pick('Modo', 'Conquista');
  await ana!.pick('Nivel', 'Experto');
  for (const guest of [ana!, leo!]) {
    await expect(guest.option('Nivel', 'Experto')).toBeVisible();
    await expect(guest.option('Modo', 'Conquista')).toBeVisible();
  }
});

test('what is picked without a connection is not applied later', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  const wire = await Wire.under(ana!.page);
  await expect(ana!.option('Nivel', 'Fácil')).toBeVisible();
  await wire.cut();
  await expect(ana!.page.getByText('Sin conexión. Reintentando.')).toBeVisible();
  await ana!.pick('Modo', 'Conquista');
  wire.mend();
  await expect(ana!.page.getByText('Sin conexión. Reintentando.')).toBeHidden({ timeout: 8_000 });
  await ana!.pick('Nivel', 'Experto');
  await expect(leo!.option('Nivel', 'Experto')).toBeVisible();
  await expect(leo!.option('Modo', 'Carrera')).toBeVisible();
});

test('a name with strange characters can still play', async ({ party }) => {
  const [host, guest] = await Promise.all([party.guest('Leo'), party.guest('Ana\tBel')]);
  await party.meet('race', 'easy', [host]);
  await guest.page.goto(new URL(host.page.url()).pathname);
  await expect(host.page.getByRole('list', { name: 'Jugadores' })).toContainText('Ana Bel');
});

test('the link can be copied and leads to the room', async ({ party }) => {
  const [ana] = await party.gather('coop', 'easy', ['Ana', 'Leo']);
  await ana!.press('Copiar enlace');
  await expect(ana!.page.getByRole('button', { name: 'Copiado' })).toBeVisible();

  const link = ana!.page.url();
  await ana!.press('Salir de la sala');
  await ana!.press('Tengo un código');
  await ana!.page.getByRole('textbox', { name: 'Código de la sala' }).press('ControlOrMeta+v');
  await expect(ana!.page).toHaveURL(link);
});

test('the code can be copied and pasted to get in', async ({ party }) => {
  const [ana] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  const link = ana!.page.url();
  await ana!.press('Copiar código');
  await expect(ana!.page.getByRole('button', { name: 'Copiado' })).toBeVisible();

  await ana!.press('Salir de la sala');
  await expect(ana!.page.getByRole('button', { name: 'Tengo un código' })).toBeVisible();
  await ana!.page.keyboard.press('ControlOrMeta+v');
  await expect(ana!.page).toHaveURL(link);
});

test('says so when the link cannot be copied', async ({ party }) => {
  const [ana] = await party.gather('coop', 'easy', ['Ana', 'Leo']);
  await ana!.page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new DOMException('', 'NotAllowedError'));
  });
  await ana!.press('Copiar enlace');
  await expect(ana!.page.getByRole('button', { name: 'No se ha podido copiar' })).toBeVisible();
});

test('a room that does not exist says so', async ({ party }) => {
  const ana = await party.guest('Ana');
  await ana.page.goto('/111111');
  await expect(ana.page.getByRole('heading', heading('Esta sala no existe'))).toBeVisible();
});

test('latecomers are told to wait', async ({ party }) => {
  const guests = await party.gather('race', 'easy', ['Ana', 'Leo']);
  await party.start(guests);
  const mar = await party.guest('Mar');
  await mar.page.goto(guests[0]!.page.url());
  await expect(mar.page.getByRole('heading', heading('Ya están jugando'))).toBeVisible();
});
