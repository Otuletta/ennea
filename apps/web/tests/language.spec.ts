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
    await expect(page).toHaveURL('/online');
    await expect(page.getByRole('button', { name: 'Find a match' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Level: Medium' })).toBeVisible();
  });

  test('links in Spanish open the same screen', async ({ page, table }) => {
    await table.page.goto('/diario/calendario');
    await expect(page).toHaveURL('/daily/calendar');
    await expect(page.getByRole('button', { name: 'Previous month' })).toBeVisible();
    await page.goto('/aprender/1');
    await expect(page).toHaveURL('/learn/1');
    await expect(page.getByRole('button', { name: 'I know it' })).toBeVisible();
    await page.goto('/como-se-juega');
    await expect(page).toHaveURL('/how-to-play');
    await expect(page.getByRole('heading', { name: 'The board' })).toBeVisible();
    await page.goto('/privacidad');
    await expect(page).toHaveURL('/privacy');
    await expect(page).toHaveTitle('Privacy · Enneada');
  });

  test('the code to sign in comes in English', async ({ page }) => {
    const email = `english-${crypto.randomUUID()}@example.com`;
    await page.goto('/account');
    await page.getByLabel('What is your email?').fill(email);
    await page.getByRole('button', { name: 'Send code' }).click();
    await expect(page.getByText(`We sent it to ${email}`)).toBeVisible();
    const letter = await letterFor(email, /^\d{6}/);
    expect(letter).toContain('is your Enneada code');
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

test('the language is changed in the settings, and it is remembered', async ({ page, table }) => {
  await table.page.goto('/ajustes');
  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
  await expect(page).toHaveURL('/settings');

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Settings', level: 1 })).toBeVisible();
  await page.getByRole('radio', { name: 'Español' }).click();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page.getByRole('button', { name: 'Jugar' })).toBeVisible();
});

test('a game goes on when the language changes in another tab', async ({
  context,
  page,
  table,
}) => {
  await table.open(savedGame(MEDIUM));
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  const other = await context.newPage();
  await other.goto('/ajustes');
  await other.getByRole('radio', { name: 'English' }).click();
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(page.getByRole('img', { name: /^\d+ cells left$/ })).toBeVisible();
  await expect(page).toHaveURL('/solo');
});
