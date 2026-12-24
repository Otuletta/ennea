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
  await expect(page.getByRole('heading', { name: 'Atascos' })).toBeVisible();
  const stall = page.getByRole('listitem').getByRole('button').first();
  await expect(stall).toContainText('40 s sin avanzar');
  const technique = await stall.locator('span').innerText();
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

test('goes back to the finished board', async ({ page }) => {
  await page.getByRole('button', { name: 'Salir del repaso' }).click();
  await expect(page.getByRole('button', { name: 'Repasar' })).toBeVisible();
});
