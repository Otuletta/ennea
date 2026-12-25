import { expect, test } from './support';

test('the privacy page opens from its address without an account', async ({ page, table }) => {
  await table.page.goto('/privacidad');
  await expect(page).toHaveTitle('Privacidad · ennea');
  await expect(page.getByRole('heading', { name: 'Privacidad', level: 1 })).toBeVisible();
  const contact = page.getByRole('link', { name: 'play.ennea@gmail.com' });
  await expect(contact).toHaveAttribute('href', 'mailto:play.ennea@gmail.com');
  await expect(contact).not.toBeInViewport();
  await page.keyboard.press('End');
  await expect(contact).toBeInViewport({ ratio: 1 });

  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page).toHaveURL('/');
  await expect(page).toHaveTitle('ennea');
});

test('it is linked from the home and from the ways to enter', async ({ page }) => {
  for (const address of ['/', '/cuenta']) {
    await page.goto(address);
    const opened = page.waitForEvent('popup');
    await page.getByRole('link', { name: 'Privacidad' }).click();
    await expect(await opened).toHaveURL('/privacidad');
  }
});

test('it can be read to the end on a phone', async ({ page }) => {
  for (const [width, height] of [
    [390, 740],
    [320, 480],
    [740, 340],
    [568, 270],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto('/privacidad');
    const contact = page.getByRole('link', { name: 'play.ennea@gmail.com' });
    await contact.scrollIntoViewIfNeeded();
    await expect(contact).toBeInViewport({ ratio: 1 });
    const { scroll, client } = await page
      .locator('.page')
      .evaluate((frame) => ({ scroll: frame.scrollWidth, client: frame.clientWidth }));
    expect(scroll, `${width}×${height} slides sideways`).toBe(client);
  }
});
