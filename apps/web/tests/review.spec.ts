import { MEDIUM, savedGame } from './puzzles';
import { expect, test } from './support';

const open = [...MEDIUM.givens].flatMap((given, cell) => (given === '.' ? [cell] : []));

test.beforeEach(async ({ page, table }) => {
  await page.clock.install();
  await table.open(savedGame(MEDIUM));
  for (const [index, cell] of open.entries()) {
    if (index === 5) await page.clock.runFor(40_000);
    await table.place(cell, Number(MEDIUM.solution[cell]));
  }
  await page.clock.runFor(2_000);
  await page.getByRole('button', { name: 'Repasar' }).click();
  await expect(page.getByRole('slider')).toBeVisible();
});

test('shows where the player got stuck and what was missing', async ({ page }) => {
  await expect(page.getByRole('list', { name: 'Momentos' })).toBeVisible();
  const stall = page.getByRole('listitem').getByRole('button', { name: /^40 s sin avanzar/ });
  const technique = (await stall.getAttribute('aria-label'))!.split(', ')[1]!;
  await stall.click();
  await expect(page.getByRole('heading', { name: technique })).toBeVisible();
  await expect(page.getByRole('slider')).toHaveAttribute('aria-valuetext', /^0:0\d$/);
});

test('moves through the game with the keyboard', async ({ page, table }) => {
  const placed = async () => (await table.digits()).filter((digit) => digit > 0).length;
  await page.keyboard.press('Home');
  await expect.poll(placed).toBe(81 - open.length);
  await page.keyboard.press('ArrowRight');
  await expect.poll(placed).toBeGreaterThan(81 - open.length);
  await page.keyboard.press('End');
  await expect.poll(placed).toBe(81);
});

test('plays at the pace of the game and as fast as asked', async ({ page }) => {
  const seconds = async () => Number(await page.getByRole('slider').getAttribute('aria-valuenow'));
  const elapsed = async (time: number) => {
    const before = await seconds();
    await page.clock.runFor(time);
    return (await seconds()) - before;
  };

  await page.keyboard.press('Home');
  await page.getByRole('button', { name: 'Ver la partida' }).click();
  expect(await elapsed(5_000)).toBeCloseTo(5, -1);
  await page.getByRole('button', { name: 'Velocidad ×1' }).click();
  await page.keyboard.press('ArrowUp');
  await expect(page.getByRole('button', { name: 'Velocidad ×4' })).toBeVisible();
  expect(await elapsed(5_000)).toBeCloseTo(20, -1);
});

test('goes back to the finished board', async ({ page }) => {
  await page.getByRole('button', { name: 'Salir del repaso' }).click();
  await expect(page.getByRole('button', { name: 'Repasar' })).toBeVisible();
});
