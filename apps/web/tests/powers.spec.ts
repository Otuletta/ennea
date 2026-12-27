import type { Page } from '@playwright/test';

import type { Boost, ContestView, HandView, RoomEvent, Trouble } from '@sudoku/model';

import { BOOSTS, HAZARDS } from '../src/text/es';
import type { Guest, Party } from './party';
import { solve } from './solver';
import { expect, test } from './support';
import { Wire } from './wire';

test.describe.configure({ timeout: 45_000 });

const ME = 1;
const LEO = 2;
const NEXT = 60_000;
const RUSH = 10_000;

const names = (descriptions: Record<string, { name: string }>) =>
  new RegExp(
    Object.values(descriptions)
      .map(({ name }) => name)
      .join('|'),
  );

const slotOf = (page: Page) => page.getByRole('button', { name: /^(Poder,|Usar )/ });
const statusOf = (page: Page, status: RegExp) => page.locator('.state').getByText(status);
const newsOf = (page: Page) => page.locator('.herald');

async function rehearse(party: Party): Promise<{ guest: Guest; wire: Wire; open: number[] }> {
  const [guest, rival] = await party.gather('race', 'beginner', ['Ana', 'Leo'], { powers: true });
  const wire = await Wire.under(guest!.page);
  await expect(guest!.page.getByRole('button', { name: 'Falta Leo' })).toBeVisible();
  const { open } = await party.start([guest!, rival!]);
  return { guest: guest!, wire, open };
}

function handOf({ powers }: ContestView): HandView {
  return powers!.hands.find(({ player }) => player === ME)!;
}

test('whoever opens the room chooses whether there are powers', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'beginner', ['Ana', 'Leo'], { powers: true });
  await expect(leo!.option('Modo', 'Carrera')).toBeDisabled();
  await expect(leo!.powers).toBeDisabled();
  await ana!.powers.click();
  await expect(leo!.powers).not.toBeChecked();
  await ana!.powers.click();
  await expect(leo!.powers).toBeChecked();

  await leo!.press('Estoy listo');
  await ana!.press('Empezar');
  for (const title of ['Al fallar', 'Al ir en racha']) {
    const heading = leo!.page.getByRole('heading', { name: title });
    await expect(heading.locator('xpath=..').getByRole('listitem')).toHaveCount(3);
  }
  await expect(slotOf(leo!.page)).toHaveAccessibleName('Poder, 0 de 8 aciertos', {
    timeout: 14_000,
  });
});

test('everybody can read what the powers do before starting', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'beginner', ['Ana', 'Leo'], { powers: true });
  const details = [...Object.values(HAZARDS), ...Object.values(BOOSTS)].map(({ detail }) => detail);
  await leo!.press('Ver los poderes');
  await ana!.press('Ver los poderes');
  for (const { page } of [ana!, leo!]) {
    const guide = page.getByRole('dialog', { name: 'Poderes' });
    const buttons = guide.getByRole('listitem').getByRole('button');
    await expect(buttons).toHaveCount(details.length);
    const read: string[] = [];
    for (const button of await buttons.all()) {
      await button.click();
      read.push(await guide.locator('.about p').innerText());
    }
    expect(read.toSorted()).toEqual(details.toSorted());
    await page.keyboard.press('Escape');
    await expect(guide).toBeHidden();
  }
});

test('a room without powers plays as always', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'beginner', ['Ana', 'Leo']);
  await party.start([ana!, leo!]);
  await expect(slotOf(ana!.page)).toHaveCount(0);
  await ana!.page.keyboard.press('p');
  await expect(ana!.page.getByRole('dialog')).toBeHidden();
});

test('the first mistake freezes and the second one brings a punishment', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'beginner', ['Ana', 'Leo'], { powers: true });
  const puzzle = await party.start([ana!, leo!]);
  const [solved, first, second] = puzzle.open as [number, number, number];

  await ana!.place(solved, puzzle.answer(solved));
  await ana!.place(first, puzzle.wrong(first));
  await expect(ana!.page.getByRole('status', { name: /^Congelado \d s$/ })).toBeVisible();
  await ana!.page.waitForTimeout(RUSH);
  await expect(ana!.page.getByRole('status', { name: /^Congelado/ })).toBeHidden();
  await ana!.place(second, puzzle.wrong(second));
  await expect(newsOf(ana!.page)).toHaveText(names(HAZARDS));
  await expect(ana!.page.getByRole('status', { name: /^Congelado \d/ })).toBeHidden();
});

test('eight right answers in a row win a power to be used at will', async ({ party }) => {
  const [ana, leo] = await party.gather('race', 'beginner', ['Ana', 'Leo'], { powers: true });
  const puzzle = await party.start([ana!, leo!]);
  const slot = slotOf(ana!.page);
  await puzzle.finish(ana!, puzzle.open.slice(0, 8));

  await expect(slot).toHaveAccessibleName(/^Usar /);
  const name = (await slot.getAttribute('aria-label'))!.replace('Usar ', '');
  const boosts = Object.entries(BOOSTS).filter(([, boost]) => boost.name === name);
  expect(boosts).toHaveLength(1);

  await ana!.cell(puzzle.open.at(-1)!).click();
  await ana!.page.keyboard.press('p');
  if (name === BOOSTS.theft.name) {
    await expect(ana!.page.getByRole('dialog', { name: '¿A quién?' })).toBeVisible();
  } else {
    await expect(slot).not.toHaveAccessibleName(`Usar ${name}`);
  }
});

test('every punishment is told and shown where it happens', async ({ party }) => {
  const { guest, wire, open } = await rehearse(party);
  const { page } = guest;
  const cell = open[0]!;
  const block = Math.floor(cell / 27) * 3 + Math.floor((cell % 9) / 3);
  const until = Date.now() + NEXT;
  const troubles: [Trouble, status: RegExp, cell: RegExp | null][] = [
    [{ type: 'burn', next: until, left: 3 }, /^Quemadura/, null],
    [{ type: 'fog', block, until }, /^Niebla \d+ s/, /, tapada por la niebla$/],
    [{ type: 'lock', block, until }, /^Candado \d+ s/, /, cerrada$/],
    [{ type: 'blackout', until }, /^A oscuras \d+ s/, null],
    [{ type: 'bomb', cell, until }, /^Bomba: \d+ s/, /, con una bomba$/],
    [{ type: 'thinIce', until }, /^Hielo fino \d+ s/, null],
    [{ type: 'debt', left: 3 }, /^Deuda: 3 aciertos/, null],
  ];

  for (const [trouble, status, described] of troubles) {
    const { name, detail } = HAZARDS[trouble.type];
    wire.stage(
      (contest) => (handOf(contest).trouble = trouble),
      [{ type: 'punished', player: ME, hazard: trouble.type, from: LEO }],
    );
    await expect(newsOf(page)).toHaveText(
      new RegExp(`^\\s*${name} Te l[ao] manda Leo\\. ${detail}$`),
    );
    await expect(statusOf(page, status)).toBeVisible();
    if (described) await expect(guest.cell(cell)).toHaveAccessibleName(described);
  }
});

test('a locked block takes no digits and darkness hides what is complete', async ({ party }) => {
  const { guest, wire, open } = await rehearse(party);
  const { page } = guest;
  const solution = solve(await guest.digits());
  for (const one of open.filter((cell) => solution[cell] === 1)) await guest.place(one, 1);
  const cell = open.find((cell) => solution[cell] !== 1)!;
  const block = Math.floor(cell / 27) * 3 + Math.floor((cell % 9) / 3);
  const until = Date.now() + NEXT;

  const keys = page.getByRole('group', { name: 'Números' }).getByRole('button');
  await expect(keys.first()).toHaveAccessibleName('1, completo');
  wire.stage((contest) => (handOf(contest).trouble = { type: 'blackout', until }));
  await expect(keys.first()).toHaveAccessibleName('1');

  wire.stage((contest) => (handOf(contest).trouble = { type: 'lock', block, until }));
  await expect(guest.cell(cell)).toHaveAccessibleName(/cerrada$/);
  await guest.place(cell, 5);
  await page.waitForTimeout(300);
  await expect(guest.cell(cell)).toHaveAccessibleName(/vacía, cerrada$/);
});

test('every power leaves its trace on the screen', async ({ party }) => {
  const { guest, wire, open } = await rehearse(party);
  const { page } = guest;
  const [cell, other] = open as [number, number];
  const use = (boost: Boost, target: number | null = null): RoomEvent => {
    return { type: 'powerUsed', player: ME, boost, target };
  };

  wire.stage((contest) => (handOf(contest).feverUntil = Date.now() + NEXT), [use('fever')]);
  await expect(statusOf(page, /^Fiebre \d+ s/)).toBeVisible();
  wire.stage((contest) => (handOf(contest).armed = ['shield']), [use('shield')]);
  await expect(page.getByText('Escudo en marcha')).toBeVisible();
  wire.stage(() => undefined, [{ type: 'powerBlocked', player: ME, by: 'shield', from: null }]);
  await expect(newsOf(page)).toHaveText('Escudo El fallo no cuenta.');
  wire.stage((contest) => (handOf(contest).spotlight = cell), [use('spotlight')]);
  await expect(guest.cell(cell)).toHaveAccessibleName(/, iluminada$/);

  const filled = (contest: ContestView) => (contest.board[cell] = { kind: 'filled', value: 5 });
  for (const by of ['reveal', 'domino', 'wildcard'] as const) {
    wire.stage(filled, [
      { type: 'cellSolved', player: ME, team: 0, cell, digit: 5, award: null, by },
    ]);
    await expect(guest.cell(cell)).toHaveAccessibleName(/, 5$/);
    wire.stage((contest) => (contest.powers!.golden = other));
    await expect(guest.cell(cell)).toHaveAccessibleName(/, vacía$/);
    await expect(guest.cell(other)).toHaveAccessibleName(/, vacía, dorada$/);
  }

  wire.stage(
    (contest) => (contest.frozenUntil = Date.now() + 3_000),
    [{ type: 'powerUsed', player: LEO, boost: 'blizzard', target: null }],
  );
  await expect(newsOf(page)).toHaveText('Ventisca Ventisca de Leo: 3 s sin poner números.');
  await expect(page.getByRole('status', { name: /^Congelado \d s$/ })).toBeVisible();
});

test('automatic notes are a power that writes only what is missing', async ({ party }) => {
  const { guest, wire, open } = await rehearse(party);
  const { page } = guest;
  const [mine, ...others] = open as [number, ...number[]];
  const noted = page.getByRole('gridcell', { name: /notas/ });
  await expect(page.getByRole('button', { name: /autonotas/i })).toHaveCount(0);

  wire.stage((contest) => {
    contest.board[mine] = { kind: 'notes', value: [5] };
    handOf(contest).held = 'autoNotes';
  });
  await expect(slotOf(page)).toHaveAccessibleName('Usar Autonotas');

  const write = (contest: ContestView) => {
    for (const cell of others) contest.board[cell] = { kind: 'notes', value: [1, 2] };
    contest.board[mine] = { kind: 'notes', value: [5] };
  };
  const used: RoomEvent = { type: 'powerUsed', player: ME, boost: 'autoNotes', target: null };
  wire.stage(write, [used]);
  await expect(noted).toHaveCount(open.length);
  await expect(page.locator('.notes.written')).toHaveCount(others.length);
  await expect(page.locator('.notes.written')).toHaveCount(0);

  wire.stage((contest) => {
    write(contest);
    handOf(contest).held = 'autoNotes';
  });
  await slotOf(page).click();
  await expect(newsOf(page)).toHaveText('Autonotas Ya tienes notas en todas las casillas.');
});

test('a bomb that goes off takes digits away', async ({ party }) => {
  const { guest, wire, open } = await rehearse(party);
  const [bomb, lost] = open as [number, number];
  wire.stage((contest) => {
    contest.board[lost] = { kind: 'filled', value: 7 };
    handOf(contest).trouble = { type: 'bomb', cell: bomb, until: Date.now() + NEXT };
  });
  await expect(guest.cell(lost)).toHaveAccessibleName(/, 7$/);
  wire.stage(
    () => undefined,
    [{ type: 'cellsLost', player: ME, team: 0, cells: [lost], to: 'bomb' }],
  );
  await expect(guest.cell(lost)).toHaveAccessibleName(/, vacía$/);
  await expect(newsOf(guest.page)).toHaveText('Bomba Pierdes los números que ha alcanzado.');
});

test('a power against a rival asks for whom when there are several', async ({ party }) => {
  const host = await party.open('race', 'beginner', 'Ana', { powers: true });
  await party.fill(host, ['Leo', 'Mar', 'Noa']);
  const { page } = host;
  const wire = await Wire.under(page);
  await expect(page.getByRole('list', { name: 'Jugadores' })).toContainText('Noa');
  await party.start([host]);
  wire.stage((contest) => {
    const [ana, leo] = contest.powers!.hands;
    ana!.held = 'counterattack';
    leo!.trouble = { type: 'debt', left: 2 };
  });

  await slotOf(page).click();
  const panel = page.getByRole('dialog', { name: '¿A quién?' });
  await expect(panel.getByRole('button', { name: /^Leo/ })).toBeDisabled();
  await panel.getByRole('button', { name: /^Mar/ }).click();
  await expect(panel).toBeHidden();
});

test('the powers of the game can be looked up at any time', async ({ party }) => {
  const { guest, wire } = await rehearse(party);
  const { page } = guest;
  wire.stage((contest) => {
    contest.powers!.deck = {
      hazards: ['burn', 'fog', 'bomb'],
      boosts: ['fever', 'theft', 'blizzard'],
    };
  });
  await page.keyboard.press('p');
  const panel = page.getByRole('dialog', { name: 'Poderes' });
  await expect(panel.getByText('En esta partida')).toBeVisible();
  await expect(panel.getByRole('button', { pressed: true })).toHaveText(HAZARDS.burn.name);
  await expect(panel.getByText(HAZARDS.burn.detail)).toBeVisible();
  const drawn = [
    ...(['fog', 'bomb', 'burn'] as const).map((id) => HAZARDS[id].name),
    ...(['fever', 'theft', 'blizzard'] as const).map((id) => BOOSTS[id].name),
  ];
  await expect(panel.locator('button.drawn')).toHaveText(drawn);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
});

test('nothing flies around for whoever asks for less motion', async ({ party }) => {
  const { guest, wire } = await rehearse(party);
  const { page } = guest;
  const isDrawing = () =>
    page
      .locator('canvas')
      .evaluateAll((all: HTMLCanvasElement[]) => all.some(({ width }) => width >= innerWidth));
  const burn = () =>
    wire.stage(
      (contest) => (handOf(contest).trouble = { type: 'burn', next: Date.now() + NEXT, left: 3 }),
      [{ type: 'punished', player: ME, hazard: 'burn', from: LEO }],
    );

  await page.emulateMedia({ reducedMotion: 'reduce' });
  burn();
  await expect(statusOf(page, /^Quemadura/)).toBeVisible();
  await page.waitForTimeout(300);
  expect(await isDrawing()).toBe(false);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  burn();
  await expect.poll(isDrawing).toBe(true);
});
