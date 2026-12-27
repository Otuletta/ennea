import type { Locator, Page } from '@playwright/test';

import {
  LESSONS,
  type ContestView,
  type FriendsView,
  type HandView,
  type Invitation,
  type Person,
  type SolvedDays,
  type WeekView,
} from '@sudoku/model';

import { speak } from './language';
import { Member } from './member';
import { levels } from './menu';
import { MEDIUM, beforeSkyscraper, savedGame } from './puzzles';
import { solve } from './solver';
import { expect, test } from './support';
import { Wire } from './wire';

const WINDOWS = [
  [1024, 640],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1920, 1080],
  [2560, 1080],
  [2560, 1440],
  [3440, 1440],
  [3840, 2160],
] as const;
const TALL_WINDOWS = [
  [720, 900],
  [960, 1080],
] as const;
const UPRIGHT_PHONES = [
  [320, 568],
  [360, 640],
  [375, 553],
  [390, 664],
  [390, 844],
  [430, 932],
] as const;
const TURNED_PHONES = [
  [874, 293],
  [640, 360],
  [667, 331],
  [667, 375],
  [844, 390],
  [932, 430],
] as const;
const LAYOUTS = {
  wide: WINDOWS,
  tall: TALL_WINDOWS,
  'phone upright': UPRIGHT_PHONES,
  'phone turned': TURNED_PHONES,
};
const TOUCH_REACH = 19;
const open = [...MEDIUM.givens].flatMap((given, cell) => (given === '.' ? [cell] : []));
const STALL = 9_000;
const LONG = 59_000;

test.describe.configure({ timeout: 240_000 });

test('the home screen fits every window', async ({ page }) => {
  await page.goto('/');
  await expectToFit(page, 'levels');
  await levels(page).getByRole('button', { name: 'Principiante' }).click();
  await expectToFit(page, 'the level with the longest name');
  await mockFriends(page, ['Leo', 'Mar', 'Noa'], []);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Amigos, 3 en línea' })).toBeVisible();
  await expectToFit(page, 'friends online');
});

test('the home screen fits every window with an unfinished game', async ({ page, table }) => {
  await table.open(savedGame(MEDIUM));
  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page.getByRole('button', { name: /^Seguir la partida/ })).toBeVisible();
  await expectToFit(page, 'unfinished game');
  await page.getByRole('button', { name: 'Nueva partida' }).click();
  await expect(page.getByRole('button', { name: 'Dejar esta y empezar otra' })).toBeVisible();
  await expectToFit(page, 'leaving the game for another');
});

test('the home screen fits every window with a long streak', async ({ page }) => {
  await keepStreak(page, 365);
  await mockFriends(page, ['Leo', 'Mar', 'Noa'], []);
  await page.goto('/');
  await page.getByRole('button', { name: /^Sudoku del día, resuelto, racha de 365 días$/ }).click();
  await expect(page.getByRole('button', { name: /^Jugar, .*racha de 365 días$/ })).toBeVisible();
  await expectToFit(page, 'streak');
});

test('the online screens fit every window', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sudoku.name', 'Maximiliano Fernánde'));
  await page.goto('/online');
  await expectToFit(page, 'online');
  await page.getByRole('button', { name: 'Tengo un código' }).click();
  await page.keyboard.type('1111');
  await expectToFit(page, 'room code');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Buscar partida' }).click();
  await expect(page.getByRole('heading', { name: 'Buscando' })).toBeVisible();
  await expectToFit(page, 'search');
});

test('the settings fit every window', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('sudoku.name', 'Maximiliano Fernánde'));
  await page.goto('/ajustes');
  await expectToFit(page, 'settings');
});

test('the records fit every window', async ({ page }) => {
  await page.addInitScript(() => {
    const best = { beginner: 9_999, easy: 12_480, medium: 29_980, hard: 34_120, master: 99_990 };
    localStorage.setItem('sudoku.best', JSON.stringify(best));
  });
  await page.goto('/records');
  await expectToFit(page, 'records');
});

test('the calendar fits every window', async ({ page }) => {
  await keepStreak(page, 365);
  await page.goto('/diario/calendario');
  await expect(page.getByText(/Racha de 365 días/)).toBeVisible();
  await expectToFit(page, 'calendar');
  await page.getByRole('button', { name: 'Mes anterior' }).click();
  await expectToFit(page, 'calendar of a past month');
});

test('the privacy page fits every window', async ({ page }) => {
  await page.goto('/privacidad');
  await expectToFit(page, 'list of sections');
  await page.getByRole('button', { name: 'Si entras en una cuenta' }).click();
  await expectToFit(page, 'a section');
});

test('the learning path fits every window', async ({ page }) => {
  await page.addInitScript((learnt) => {
    localStorage.setItem('sudoku.lessons', learnt);
  }, JSON.stringify(LESSONS));
  await page.goto('/aprender');
  await page.getByRole('button', { name: /^Etapa 13, / }).click();
  await expectToFit(page, 'path');
  await page.getByRole('button', { name: 'Repasar la etapa 13' }).click();
  await expect(page.getByRole('button', { name: 'Ya me la sé' })).toBeVisible();
  await expectToFit(page, 'example');
  await page.getByRole('button', { name: 'Ya me la sé' }).click();
  await expect(page.getByRole('button', { name: 'Pista' })).toBeVisible();
  await expectToFit(page, 'exercise');
});

test('the rules fit every window', async ({ page, table }) => {
  const next = page.getByRole('button', { name: 'Siguiente' });
  await page.goto('/como-se-juega');
  await expectToFit(page, 'the board');
  await next.click();
  await expectToFit(page, 'the rule');
  await next.click();
  await expectToFit(page, 'a cell to try');
  const answer = await table.answer();
  await page.keyboard.press(String((answer % 9) + 1));
  await expect(page.getByText(/^Ese ya está/)).toBeVisible();
  await expectToFit(page, 'a try that is wrong');
  await page.keyboard.press(String(answer));
  await expectToFit(page, 'the notes');
});

test('the end of the rules fits every window', async ({ page, table }) => {
  const next = page.getByRole('button', { name: 'Siguiente' });
  await page.goto('/como-se-juega');
  await next.click();
  await next.click();
  await page.keyboard.press(String(await table.answer()));
  await next.click();
  await expectToFit(page, 'mistakes and hints');
  await page.setViewportSize({ width: WINDOWS[0][0], height: WINDOWS[0][1] });
  await next.click();
  await expect(page.getByRole('heading', { name: 'Con el teclado' })).toBeVisible();
  await expectToFit(page, 'the keys', { wide: WINDOWS, tall: TALL_WINDOWS });
  await next.click();
  await expectToFit(page, 'the end');
});

test('a lesson fits every window when it ends', async ({ page }) => {
  await page.goto('/aprender/1');
  await page.getByRole('button', { name: /^Poner/ }).click();
  await expect(page.getByRole('button', { name: 'Practicar' })).toBeVisible();
  await expectToFit(page, 'end of the example');
});

test('a challenge fits every window', async ({ page }) => {
  const host = 'Maximiliano Fernández';
  const { puzzle, rules } = savedGame(MEDIUM);
  const pace = open.map((cell, index) => ({ at: (index + 1) * 6_000, cell }));
  const race = { puzzle, rules, elapsed: open.length * 6_000, pace };
  const runs = NAMES.map((name, index) => ({
    name: index === 0 ? host : name,
    isWon: index < 5,
    isYours: false,
    elapsed: race.elapsed * (index + 1),
    solved: open.length - index,
    mistakes: index % 3,
    hints: index,
  }));
  await page.addInitScript(() => localStorage.setItem('sudoku.name', 'Ana'));
  await page.route('**/api/challenges*', (route) => route.fulfill({ json: { host, race, runs } }));
  await page.goto('/reto/111111111111');
  await expectToFit(page, 'challenge');
  await page.getByRole('button', { name: 'Ver los tiempos' }).click();
  await expectToFit(page, 'times of a challenge');
  await page.getByRole('button', { name: 'Aceptar el reto' }).click();
  await expect(page.getByRole('list', { name: 'Rivales' })).toBeVisible();
  await expectToFit(page, 'racing a game');
});

test('the friends fit every window', async ({ page }) => {
  await page.goto('/amigos');
  await expectToFit(page, 'friends without an account');
  await Member.signIn(page, 'Ana');
  await page.reload();
  await expectToFit(page, 'no friends yet');
  await mockFriends(page, [...NAMES, 'Maximiliano Fernández'], []);
  await page.reload();
  await expectToFit(page, 'friends');
  await page.getByRole('button', { name: /^Maximiliano/ }).click();
  await expectToFit(page, 'a friend');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Agregar amigo' }).click();
  await expectToFit(page, 'adding a friend');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Invitar a Leo' }).click();
  await page
    .getByRole('button', { name: /^Invitar(,|$)/ })
    .first()
    .click();
  await expectToFit(page, 'inviting');
});

test('the week fits every window', async ({ page }) => {
  await mockFriends(page, NAMES, []);
  const table = [...NAMES, 'Maximiliano Fernández'].map((name, index) => ({
    id: name,
    name,
    isYou: index === 3,
    points: 123_456 - index * 1_000,
    games: 40 - index,
  }));
  const last = { points: 123_456, winners: [{ name: 'Maximiliano Fernández', isYou: false }] };
  const week: WeekView = { endsAt: Date.now() + 3 * 86_400_000, table, last };
  await page.route('**/api/week', (route) => route.fulfill({ json: week }));
  await page.goto('/amigos');
  await page.getByRole('button', { name: 'Esta semana' }).click();
  await expect(page.getByRole('list', { name: 'Tabla de la semana' })).toBeVisible();
  await expectToFit(page, 'week');
});

test('an invitation fits every window', async ({ page }) => {
  await mockFriends(page, ['Leo'], [{ room: '111111', host: 'Maximiliano Fernández' }]);
  await page.goto('/');
  const notice = page.getByRole('alert');
  await expect(notice).toBeVisible();
  for (const [layout, sizes] of Object.entries(LAYOUTS)) {
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await expect(page.locator('html')).toHaveAttribute('data-layout', layout);
      await stillness(page);
      for (const part of [notice, ...(await notice.getByRole('button').all())]) {
        const { x, y, ...size } = (await part.boundingBox())!;
        const fits = x >= 0 && y >= 0 && x + size.width <= width && y + size.height <= height;
        expect.soft(fits && size.height > 28, `invitation at ${width}×${height}`).toBe(true);
      }
    }
  }
});

test('the account screens fit every window', async ({ page }) => {
  await page.route('**/api/auth/email-otp/*', (route) => route.fulfill({ json: {} }));
  await page.route('**/api/account', (route) =>
    route.fulfill({ json: { ways: ['google', 'apple', 'email'], profile: null } }),
  );
  await page.goto('/cuenta');
  await expectToFit(page, 'ways');
  const field = page.getByRole('textbox', { name: '¿Cuál es tu correo?' });
  await field.fill('a.really.long.name.for.an.email@example.com');
  await expectToFit(page, 'email');
  await field.press('Enter');
  await expect(page.getByRole('textbox', { name: 'Código del correo' })).toBeVisible();
  await expectToFit(page, 'code');

  const email = 'a.really.long.name.for.an.email@example.com';
  let profile = { name: 'Maximiliano Fernánde', email, isNamed: false };
  await page.route('**/api/account', (route) => route.fulfill({ json: { ways: [], profile } }));
  await page.route('**/api/results', (route) => route.fulfill({ json: [] }));
  await page.reload();
  await expectToFit(page, 'name');
  profile = { ...profile, isNamed: true };
  await keepStreak(page, 365);
  await page.reload();
  await expect(page.locator('dl').getByText('365')).toBeVisible();
  await expectToFit(page, 'profile');
  await page.getByRole('button', { name: 'Borrar cuenta' }).click();
  await expectToFit(page, 'farewell');
});

test('a game with a long hint fits every window', async ({ page, table }) => {
  await table.open(beforeSkyscraper());
  await table.askUntil('Rascacielos');
  await expectToFit(page, 'hint');
});

test('a won game fits every window', async ({ page, table }) => {
  await page.addInitScript(() => localStorage.setItem('sudoku.best', '{"medium":29999}'));
  await table.open(savedGame(MEDIUM, open.slice(2)));
  const [first, last] = open as [number, number];
  const answer = Number(MEDIUM.solution[first]);
  for (const miss of [(answer % 9) + 1, ((answer + 1) % 9) + 1]) await table.place(first, miss);
  await table.tool(/pista/i).click();
  await table.place(first, answer);
  await expectToFit(page, 'mistakes');
  await table.place(last, Number(MEDIUM.solution[last]));
  await expect(page.getByText('Tu récord en Medio: 29.999')).toBeVisible();
  await expectToFit(page, 'won');
});

test('the daily sudoku fits every window from start to finish', async ({ page, table }) => {
  await page.goto('/diario');
  await expectToFit(page, 'daily');
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(table.cell(0)).toBeAttached();
  await expectToFit(page, 'daily game');
  const board = await table.digits();
  const solution = solve(board);
  for (const [cell, digit] of board.entries()) {
    if (digit === 0) await table.place(cell, solution[cell]!);
  }
  await expect(page.getByRole('heading', { name: 'Resuelto' })).toBeVisible();
  await expectToFit(page, 'daily solved');
});

test('the sheets of modes and levels fit every phone', async ({ page }) => {
  await mockFriends(page, [], []);
  await page.goto('/records');
  await expectSheetToFit(page, 'modes', /^Modo: |^Mode: /);
  await page.goto('/solo');
  await expectSheetToFit(page, 'levels', /^Nivel: |^Level: /);
});

test('the chat fits every phone', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'easy', ['Ana', 'Leo']);
  await expectSheetToFit(ana!.page, 'empty chat', 'Chat');
  await leo!.press('Chat');
  for (const line of ['Hola', 'Una frase bastante larga para que ocupe más de una línea', 'Ya']) {
    await leo!.page.getByRole('textbox', { name: 'Mensaje' }).fill(line);
    await leo!.page.keyboard.press('Enter');
  }
  await expectSheetToFit(ana!.page, 'chat', /^Chat/);
});

const NAMES = ['Ana', 'Leo', 'Mar', 'Noa', 'Iker', 'Vera', 'Hugo', 'Sol'];
const CROWD = [
  ...['Alejandro Magno', 'Bea', 'Leo', 'Mar', 'Noa', 'Iker', 'Vera', 'Hugo', 'Sol'],
  ...['Carmen', 'Dani', 'Eva', 'Fran', 'Gael', 'Inés'],
];
const ROOMS = [
  ['race', 3],
  ['sprint', 3],
  ['duel', 2],
  ['conquest', 3],
  ['lines', 8],
  ['survival', 8],
  ['coop', 8],
] as const;

for (const [mode, size] of ROOMS) {
  test(`a ${mode} room fits every window from start to finish`, async ({ party }) => {
    const guests = await party.gather(mode, 'beginner', NAMES.slice(0, size), {
      powers: true,
    });
    const { page } = guests[0]!;
    await expectToFit(page, `${mode} lobby`);
    const puzzle = await party.start(guests);
    await expectToFit(page, `${mode} match`);
    await puzzle.finish(guests[0]!);
    await expectResultsToFit(page, mode);
  });
}

for (const mode of ['race', 'conquest', 'lines', 'coop'] as const) {
  test(`a ${mode} room of sixteen fits every window from start to finish`, async ({ party }) => {
    const host = await party.open(mode, 'beginner', 'Ana', { powers: true });
    await party.fill(host, CROWD);
    await expectToFit(host.page, `full ${mode} lobby`);
    const puzzle = await party.start([host]);
    await expectToFit(host.page, `full ${mode} match`);
    await puzzle.finish(host);
    await expectResultsToFit(host.page, `full ${mode}`);
  });
}

for (const [mode, rivals] of [
  ['race', 3],
  ['duel', 1],
  ['conquest', 5],
  ['lines', 7],
  ['survival', 15],
  ['coop', 15],
] as const) {
  test(`a ${mode} match full of powers fits every window`, async ({ party }) => {
    const host = await party.open(mode, 'beginner', 'Ana', { powers: true });
    await party.fill(host, CROWD.slice(0, rivals));
    const { page } = host;
    const wire = await Wire.under(page);
    await expect(page.getByRole('list', { name: 'Jugadores' })).toContainText(CROWD[rivals - 1]!);
    await party.start([host]);

    wire.stage((contest) => (contest.startsAt = Date.now() + LONG));
    await expect(page.getByRole('timer', { name: /^Empieza/ })).toBeVisible();
    await expectToFit(page, `${mode} countdown with powers`);
    wire.stage((contest) => handsOf(contest).forEach(burden));
    await expect(page.getByRole('button', { name: 'Usar Contraataque' })).toBeVisible();
    await expectToFit(page, `${mode} match full of powers`);
  });
}

test('the powers and whom to aim at fit every phone', async ({ party }) => {
  const host = await party.open('race', 'beginner', 'Ana', { powers: true });
  await party.fill(host, CROWD);
  const { page } = host;
  await expectSheetToFit(page, 'every power', 'Ver los poderes');
  const wire = await Wire.under(page);
  await expect(page.getByRole('list', { name: 'Jugadores' })).toContainText(CROWD.at(-1)!);
  await party.start([host]);
  await expectSheetToFit(page, 'powers', /^Poder,/);
  wire.stage((contest) => {
    const [mine, ...others] = handsOf(contest);
    mine!.held = 'counterattack';
    others.slice(4).forEach(burden);
  });
  await expectSheetToFit(page, 'rivals to aim at', 'Usar Contraataque');
});

test('the guide of powers fits every big window', async ({ party }) => {
  const { page } = await party.open('race', 'beginner', 'Ana', { powers: true });
  await page.getByRole('button', { name: 'Ver los poderes' }).click();
  await expectToFit(page, 'every power', { wide: WINDOWS, tall: TALL_WINDOWS });
});

test('the players and what can be done with them fit every phone', async ({ party }) => {
  const host = await party.open('race', 'beginner', 'Ana');
  await party.fill(host, CROWD);
  const { page } = host;
  await expectSheetToFit(page, 'player', /^Alejandro Magno/);
  await expectSheetToFit(page, 'report', /^Alejandro Magno/, ['Denunciar']);
  await expectSheetToFit(page, 'kick', /^Alejandro Magno/, ['Expulsar de la sala']);
  await expectSheetToFit(page, 'players', /^Alejandro Magno/, ['Denunciar', 'Volver']);
});

for (const mode of ['coop', 'survival'] as const) {
  test(`crowded ${mode} results full of moments fit every window`, async ({ party }) => {
    const guests = await party.gather(mode, 'hard', NAMES);
    const { page } = guests[0]!;
    const puzzle = await party.start(guests);
    for (const [from, to] of [[0, 6], [6, 12], [12]] as const) {
      await page.waitForTimeout(STALL);
      await puzzle.finish(guests[0]!, puzzle.open.slice(from, to));
    }
    await expectResultsToFit(page, `crowded ${mode}`);
    expect(await page.locator('.moment').count()).toBeGreaterThanOrEqual(4);
  });
}

test('a review full of moments fits every window', async ({ page, table }) => {
  await page.clock.install();
  await table.open(savedGame(MEDIUM));
  for (const [index, cell] of open.entries()) {
    if ([5, 15, 25].includes(index)) await page.clock.runFor(40_000);
    await table.place(cell, Number(MEDIUM.solution[cell]));
  }
  await page.clock.runFor(2_000);
  await page.getByRole('button', { name: 'Repasar' }).click();
  await expect(momentsOn(page)).toHaveCount(4);
  await expectToFit(page, 'review');
});

function handsOf({ powers }: ContestView): HandView[] {
  return powers!.hands;
}

function burden(hand: HandView): void {
  const until = Date.now() + LONG;
  hand.held = 'counterattack';
  hand.trouble = { type: 'lock', block: 4, until };
  hand.feverUntil = until;
}

function momentsOn(page: Page): Locator {
  return page.getByRole('listitem').getByRole('button', { name: /sin avanzar|^\D+\+\d+/ });
}

async function keepStreak(page: Page, length: number): Promise<void> {
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000;
  const days = Array.from({ length }, (_, ago) => today - ago);
  const json: SolvedDays = { onTime: days, late: [] };
  await page.route('**/api/daily', (route) => route.fulfill({ json }));
  await page.addInitScript((kept) => {
    localStorage.setItem('sudoku.daily.record', kept);
  }, JSON.stringify(days));
}

async function mockFriends(page: Page, names: string[], invitations: Invitation[]): Promise<void> {
  const profile = { name: 'Ana', email: 'ana@example.com', isNamed: true };
  const people = names.map((name, index): Person => ({
    id: name,
    name,
    bond: index === 0 && names.length > 3 ? 'asks' : 'friend',
    isOnline: index % 4 !== 3,
    isHere: false,
    isInvited: index === 1,
  }));
  const json: FriendsView = { number: '482915637', people, invitations };
  await page.route('**/api/account', (route) => route.fulfill({ json: { ways: [], profile } }));
  await page.route('**/api/results', (route) => route.fulfill({ json: [] }));
  await page.route('**/api/friends*', (route) => route.fulfill({ json }));
}

async function expectToFit(
  page: Page,
  screen: string,
  layouts: Partial<typeof LAYOUTS> = LAYOUTS,
): Promise<void> {
  for (const [layout, sizes] of Object.entries(layouts)) {
    for (const [index, [width, height]] of sizes.entries()) {
      await page.setViewportSize({ width, height });
      await expect(page.locator('html')).toHaveAttribute('data-layout', layout);
      await page.waitForTimeout(index === 0 ? 900 : 120);
      for (const language of ['en', 'es'] as const) {
        await speak(page, language);
        await stillness(page);
        const place = `${screen} at ${width}×${height} in ${language}`;
        expect.soft(await misplaced(page), place).toEqual([]);
      }
    }
  }
}

async function expectResultsToFit(page: Page, match: string): Promise<void> {
  const review = page.getByRole('button', { name: 'Repasar' });
  await expect(review).toBeVisible({ timeout: 10_000 });
  await expectToFit(page, `${match} results`);
  await review.click();
  await expect(page.getByRole('slider')).toBeVisible();
  await expectToFit(page, `${match} review`);
}

async function expectSheetToFit(
  page: Page,
  sheet: string,
  opener: string | RegExp,
  steps: string[] = [],
): Promise<void> {
  for (const layout of ['phone upright', 'phone turned'] as const) {
    const sizes = LAYOUTS[layout];
    await page.setViewportSize({ width: sizes[0][0], height: sizes[0][1] });
    await page.getByRole('button', { name: opener }).click();
    for (const name of steps) await page.getByRole('dialog').getByRole('button', { name }).click();
    await expectToFit(page, sheet, { [layout]: sizes });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  }
}

async function stillness(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const passing = document
      .getAnimations()
      .filter(({ effect }) => effect?.getComputedTiming().endTime !== Infinity);
    await Promise.allSettled(passing.map(({ finished }) => finished));
  });
}

function misplaced(page: Page): Promise<string[]> {
  return page.evaluate(
    ({ reach, across }) => {
      const BOARD = '.place > .square';
      const SHAPES = `${BOARD}, .mark, kbd`;
      const scope =
        document.querySelector('dialog[open], main > .panel') ?? document.querySelector('main')!;
      const parts = [...scope.querySelectorAll<HTMLElement>('*')].filter(isPart).map((part) => ({
        part: part as Element,
        name: part.innerText?.trim().split('\n')[0] || part.classList[0] || part.localName,
        rect: visibleRect(part),
        ink: inkOf(part),
      }));
      const digits = [...scope.querySelectorAll<SVGTextElement>('.figure text')]
        .filter((glyph) => glyph.checkVisibility({ opacityProperty: true }))
        .map((glyph) => {
          const ink = inkOfDigit(glyph);
          return { part: glyph.ownerSVGElement!, name: `big ${glyph.textContent}`, rect: ink, ink };
        });
      const boxes = [...parts, ...digits].filter(
        ({ rect, ink }) => rect.width * rect.height * ink.width * ink.height > 0,
      );

      const outside = boxes
        .filter(({ ink }) => ink.left < -1 || ink.top < -1)
        .concat(
          boxes.filter(({ ink }) => ink.right > innerWidth + 1 || ink.bottom > innerHeight + 1),
        )
        .map(({ name }) => `${name} is cut off`);
      const overlaps = boxes.flatMap((a, index) =>
        boxes
          .slice(index + 1)
          .filter(
            (b) =>
              !(digits.includes(a as never) && digits.includes(b as never)) &&
              !a.part.contains(b.part) &&
              !b.part.contains(a.part) &&
              Math.min(a.ink.right, b.ink.right) - Math.max(a.ink.left, b.ink.left) > 1 &&
              Math.min(a.ink.bottom, b.ink.bottom) - Math.max(a.ink.top, b.ink.top) > 1,
          )
          .map((b) => `${a.name} overlaps ${b.name}`),
      );
      const crowded = [...scope.querySelectorAll<HTMLElement>('.choices > button')]
        .filter(({ scrollHeight, clientHeight }) => scrollHeight > clientHeight + 1)
        .map(({ innerText }) => `${innerText.split('\n')[0]} does not fit its row`);
      const loose = [...document.querySelectorAll('html, body, main, main > *')]
        .filter((frame) => {
          frame.scrollTo(50, 50);
          return Math.max(frame.scrollLeft, frame.scrollTop) > 0.5;
        })
        .map((frame) => `${frame.classList[0] ?? frame.localName} can slide`);
      const isPhone = document.documentElement.dataset.layout!.startsWith('phone');
      const tiny = isPhone ? boxes.filter(isHardToTouch).map(({ name }) => `${name} is tiny`) : [];
      return [...outside, ...overlaps, ...crowded, ...loose, ...tiny];

      function isPart(part: HTMLElement): boolean {
        if (part.closest('svg')) return false;
        if (part.matches(SHAPES)) return true;
        if (part.closest('.keys') && !part.matches('button')) return false;
        if (part.closest(`${BOARD}, .mark, [aria-hidden="true"]`)) return false;
        const { visibility, color, opacity } = getComputedStyle(part);
        if (visibility === 'hidden' || color === 'rgba(0, 0, 0, 0)') return false;
        if (part.matches('input') && opacity === '0') return false;
        if (part.matches('button, input, [role="slider"]')) return true;
        return [...part.childNodes].some(
          (node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim() !== '',
        );
      }

      function inkOfDigit(glyph: SVGTextElement): DOMRect {
        const size = parseFloat(getComputedStyle(glyph).fontSize);
        const [baseline, start] = [glyph.y.baseVal[0]!.value, glyph.x.baseVal[0]?.value ?? 0];
        const width = glyph.getComputedTextLength();
        const left = getComputedStyle(glyph).textAnchor === 'middle' ? start - width / 2 : start;
        const matrix = glyph.getScreenCTM()!;
        const corners = [0.06, 0.94].flatMap((across) =>
          [0.64, 0].map((up) =>
            new DOMPoint(left + across * width, baseline - up * size).matrixTransform(matrix),
          ),
        );
        const [xs, ys] = [corners.map(({ x }) => x), corners.map(({ y }) => y)];
        const [x, y] = [Math.min(...xs), Math.min(...ys)];
        return clipped(glyph.ownerSVGElement!, {
          left: x,
          top: y,
          right: Math.max(...xs),
          bottom: Math.max(...ys),
        });
      }

      function inkOf(part: HTMLElement): DOMRect {
        const { backgroundColor, fontSize } = getComputedStyle(part);
        const isShape = part.matches(`${SHAPES}, .keys > button, input, [role="slider"]`);
        if (isShape || backgroundColor !== 'rgba(0, 0, 0, 0)') return visibleRect(part);
        const { left, top, width, height } = visibleRect(part, true);
        const air = 0.16 * parseFloat(fontSize);
        const tail = /^[\d:]+$/.test(part.innerText.trim()) ? 2 * air : air;
        return new DOMRect(left, top + air, width, Math.max(0, height - air - tail));
      }

      function visibleRect(part: HTMLElement, onlyContents = false): DOMRect {
        const isControl = part.matches(`${SHAPES}, button, input, [role="slider"]`);
        const boxes =
          isControl && !onlyContents ? [part.getBoundingClientRect()] : contentsOf(part);
        const clip = {
          left: Math.min(...boxes.map(({ left }) => left)),
          top: Math.min(...boxes.map(({ top }) => top)),
          right: Math.max(...boxes.map(({ right }) => right)),
          bottom: Math.max(...boxes.map(({ bottom }) => bottom)),
        };
        const { right } = clip;
        if (isControl) clip.right = Math.min(right, part.getBoundingClientRect().right);
        return clipped(part, clip);
      }

      function contentsOf(part: HTMLElement): DOMRect[] {
        const words = document.createTreeWalker(part, NodeFilter.SHOW_TEXT);
        const boxes = [...part.querySelectorAll('svg')].map((svg) => svg.getBoundingClientRect());
        while (words.nextNode()) {
          const word = words.currentNode;
          if (word.parentElement!.closest('svg') || !word.textContent!.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(word);
          boxes.push(range.getBoundingClientRect());
        }
        return boxes;
      }

      function clipped(part: Element, clip: Record<'left' | 'top' | 'right' | 'bottom', number>) {
        for (let frame = part; frame !== scope; frame = frame.parentElement!) {
          if (frame.localName === 'svg' || getComputedStyle(frame).overflowX === 'visible')
            continue;
          const edge = frame.getBoundingClientRect();
          clip.left = Math.max(clip.left, edge.left);
          clip.top = Math.max(clip.top, edge.top);
          clip.right = Math.min(clip.right, edge.right);
          clip.bottom = Math.min(clip.bottom, edge.bottom);
        }
        const width = Math.max(0, clip.right - clip.left);
        return new DOMRect(clip.left, clip.top, width, Math.max(0, clip.bottom - clip.top));
      }

      function isHardToTouch({ part, rect }: (typeof boxes)[number]): boolean {
        const { offsetWidth, offsetHeight } = part as HTMLElement;
        const isPartlyScrolled = rect.width < offsetWidth - 1 || rect.height < offsetHeight - 1;
        if (!(part instanceof HTMLElement) || !part.matches('button')) return false;
        if (isPartlyScrolled) return false;
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        return [
          [x - across, y],
          [x + across, y],
          [x, y - reach],
          [x, y + reach],
        ].some(([left, top]) => !part.contains(document.elementFromPoint(left!, top!)));
      }
    },
    {
      reach: Math.min(TOUCH_REACH, page.viewportSize()!.height / 20),
      across: Math.min(TOUCH_REACH, page.viewportSize()!.width / 20),
    },
  );
}
