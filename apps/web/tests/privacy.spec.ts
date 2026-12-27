import { expect, test } from './support';

test('the privacy page opens from its address without an account', async ({ page, table }) => {
  await table.page.goto('/privacidad');
  await expect(page).toHaveTitle('Privacidad · Enneada');
  await expect(page.getByRole('heading', { name: 'Privacidad', level: 1 })).toBeVisible();
  const contact = page.getByRole('link', { name: 'play.ennea@gmail.com' });
  await expect(contact).toHaveAttribute('href', 'mailto:play.ennea@gmail.com');
  await expect(contact).toBeInViewport({ ratio: 1 });

  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page).toHaveURL('/');
  await expect(page).toHaveTitle('Enneada');
});

test('it is linked from the settings and from the ways to enter', async ({ page }) => {
  await page.goto('/ajustes');
  await page.getByRole('button', { name: 'Privacidad' }).click();
  await expect(page).toHaveURL('/privacidad');

  await page.goto('/cuenta');
  const opened = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Privacidad' }).click();
  await expect(await opened).toHaveURL('/privacidad');
});

test('each section opens from the list and gives way to the next', async ({ page }) => {
  await page.goto('/privacidad');
  const first = page.getByRole('button', { name: 'Si juegas sin cuenta' });
  await first.focus();
  await page.keyboard.press('Enter');
  const title = page.getByRole('heading', { level: 2 });
  await expect(title).toHaveText('Si juegas sin cuenta');
  await page.getByRole('button', { name: 'Siguiente' }).click();
  await expect(title).toHaveText('Si entras en una cuenta');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Si entras en una cuenta' })).toBeFocused();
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
    await page.getByRole('button', { name: 'Si entras en una cuenta' }).click();
    const ending = page.getByText(/^Una cookie mantiene tu sesión abierta/);
    await expect(ending).toBeVisible();
    await page.keyboard.press('End');
    await expect(ending).toBeInViewport({ ratio: 0.99 });
    const { scroll, client } = await page
      .locator('.page')
      .evaluate((frame) => ({ scroll: frame.scrollWidth, client: frame.clientWidth }));
    expect(scroll, `${width}×${height} slides sideways`).toBe(client);

    await page.getByRole('button', { name: 'Volver a la lista' }).last().click();
    await page.getByRole('button', { name: 'Borrar tus datos' }).click();
    const contact = page.locator('.page').getByRole('link', { name: 'play.ennea@gmail.com' });
    await expect(contact).toBeVisible();
    await page.keyboard.press('End');
    await expect(contact).toBeInViewport({ ratio: 1 });
  }
});
