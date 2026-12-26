import { letterFor } from './mailbox';
import { MEDIUM, savedGame } from './puzzles';
import { expect, test } from './support';

test.describe('with a browser in English', () => {
  test.use({ locale: 'en-GB' });

  test('the game speaks English from the start', async ({ page, table }) => {
    await table.page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('meta[name=description]')).toHaveAttribute(
      'content',
      /^Sudokus graded/,
    );
    await page.getByRole('button', { name: 'Online' }).click();
    await page.getByRole('button', { name: /^Find a match/ }).click();
    await expect(page).toHaveURL('/online/search');
    await expect(page.getByText('Pick a mode and a level.')).toBeVisible();
  });

  test('links in Spanish open the same screen', async ({ page, table }) => {
    await table.page.goto('/diario/calendario');
    await expect(page).toHaveURL('/daily/calendar');
    await expect(page.getByRole('heading', { name: 'Daily' })).toBeVisible();
    await page.goto('/aprender/1');
    await expect(page).toHaveURL('/learn/1');
    await expect(page.getByRole('button', { name: 'I know it' })).toBeVisible();
    await page.goto('/privacidad');
    await expect(page).toHaveURL('/privacy');
    await expect(page).toHaveTitle('Privacy · ennea');
  });

  test('the code to sign in comes in English', async ({ page }) => {
    const email = `english-${crypto.randomUUID()}@example.com`;
    await page.goto('/account');
    await page.getByLabel('What is your email?').fill(email);
    await page.getByRole('button', { name: 'Send code' }).click();
    await expect(page.getByText(`We sent it to ${email}`)).toBeVisible();
    const letter = await letterFor(email, /^\d{6}/);
    expect(letter).toContain('is your ennea code');
    expect(letter).toContain('It expires in 10 minutes.');
  });
});

test.describe('with a browser in another language', () => {
  test.use({ locale: 'ja-JP' });

  test('the game speaks English', async ({ page, table }) => {
    await table.page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test('the button changes the language, and it is remembered', async ({ page, table }) => {
  await table.page.goto('/privacidad');
  await page.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'Privacy', level: 1 })).toBeVisible();
  await expect(page).toHaveURL('/privacy');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Privacy', level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByRole('button', { name: 'Friends' })).toBeVisible();
  await page.getByRole('button', { name: 'Español' }).click();
  await expect(page.getByRole('button', { name: 'Amigos' })).toBeVisible();
});

test('a game goes on when the language changes in another tab', async ({
  context,
  page,
  table,
}) => {
  await table.open(savedGame(MEDIUM));
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  const other = await context.newPage();
  await other.goto('/');
  await other.getByRole('button', { name: 'English' }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(page.getByText(/^\d+ cells left$/)).toBeVisible();
  await expect(page).toHaveURL('/solo');
});
