import type { Page } from '@playwright/test';

import { beforeSkyscraper } from './puzzles';
import { expect, test } from './support';

const SIZES = [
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
  [720, 900],
  [960, 1080],
] as const;

test('the home screen fits every window', async ({ page }) => {
  await page.goto('/');
  await expectToFit(page, 'levels');
  await page.getByRole('radio', { name: 'Con amigos' }).click();
  await expectToFit(page, 'rooms');
  await page.getByRole('radio', { name: 'Con el mundo' }).click();
  await expectToFit(page, 'modes');
});

test('the account screens fit every window', async ({ page }) => {
  await page.route('**/api/auth/email-otp/*', (route) => route.fulfill({ json: {} }));
  await page.route('**/api/account', (route) =>
    route.fulfill({ json: { ways: ['google', 'apple', 'email'], profile: null } }),
  );
  await page.goto('/cuenta');
  await expectToFit(page, 'ways');
  await page.getByRole('button', { name: /^Correo/ }).click();
  await page.keyboard.type('a.really.long.name.for.an.email@example.com');
  await expectToFit(page, 'email');
  await page.keyboard.press('Enter');
  await expectToFit(page, 'code');

  const profile = { name: 'Ana', email: 'a.really.long.name.for.an.email@example.com' };
  await page.route('**/api/account', (route) => route.fulfill({ json: { ways: [], profile } }));
  await page.route('**/api/results', (route) => route.fulfill({ json: [] }));
  await page.reload();
  await expectToFit(page, 'profile');
  await page.getByRole('button', { name: 'Borrar cuenta' }).click();
  await expectToFit(page, 'farewell');
});

test('a game with a long hint fits every window', async ({ page, table }) => {
  await table.open(beforeSkyscraper());
  await table.askUntil('Rascacielos');
  await expectToFit(page, 'hint');
});

const NAMES = ['Ana', 'Leo', 'Mar', 'Noa', 'Iker', 'Vera', 'Hugo', 'Sol'];
const ROOMS = [
  ['race', 3],
  ['duel', 2],
  ['conquest', 3],
  ['lines', 8],
  ['survival', 8],
  ['coop', 3],
] as const;

for (const [mode, size] of ROOMS) {
  test(`a ${mode} room fits every window from start to finish`, async ({ party }) => {
    test.setTimeout(60_000);
    const guests = await party.gather(mode, 'beginner', NAMES.slice(0, size));
    const { page } = guests[0]!;
    await expectToFit(page, 'lobby');
    const puzzle = await party.start(guests);
    await expectToFit(page, 'match');
    await puzzle.finish(guests[0]!);
    await expect(page.getByRole('slider')).toBeVisible();
    await expectToFit(page, 'results');
  });
}

async function expectToFit(page: Page, screen: string): Promise<void> {
  await page.waitForTimeout(700);
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(120);
    expect.soft(await misplaced(page), `${screen} at ${width}×${height}`).toEqual([]);
  }
}

function misplaced(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const parts =
      '.mark, .slab, .deck, .panel .status, .panel .heading, .side > *, .corner, .answer > *';
    const boxes = [...document.querySelectorAll(parts)]
      .map((box) => ({ name: box.classList[0]!, rect: box.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width > 0 && rect.height > 0);
    const outside = boxes
      .filter(
        ({ rect }) =>
          rect.left < 0 || rect.top < 0 || rect.right > innerWidth || rect.bottom > innerHeight,
      )
      .map(({ name }) => `${name} is cut off`);
    const overlaps = boxes.flatMap((a, index) =>
      boxes
        .slice(index + 1)
        .filter(
          (b) =>
            Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left) > 1 &&
            Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top) > 1,
        )
        .map((b) => `${a.name} overlaps ${b.name}`),
    );
    const loose = [...document.querySelectorAll('html, body, .slab, .deck > *')]
      .filter((frame) => {
        frame.scrollTo(50, 50);
        return frame.scrollLeft > 0 || frame.scrollTop > 0;
      })
      .map((frame) => `${frame.classList[0] ?? frame.localName} can slide`);
    return [...outside, ...overlaps, ...loose];
  });
}
