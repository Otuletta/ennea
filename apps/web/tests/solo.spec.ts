import { levels } from './menu';
import { MEDIUM, beforeSkyscraper, savedGame } from './puzzles';
import { solve } from './solver';
import { expect, test } from './support';

const open = [...MEDIUM.givens].flatMap((given, cell) => (given === '.' ? [cell] : []));
const answer = (cell: number) => Number(MEDIUM.solution[cell]);
const wrong = (cell: number) => {
  const used = [...MEDIUM.givens].filter((given) => given !== '.');
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].find(
    (digit) => digit !== answer(cell) && used.includes(String(digit)),
  )!;
};

test('starts a fresh game with an empty cell selected', async ({ table, page }) => {
  await table.open();
  await expect(page.getByRole('gridcell')).toHaveCount(81);
  await expect(page.getByRole('gridcell', { selected: true })).toHaveAccessibleName(/vacía$/);
});

test('can be solved from start to finish with the keyboard', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  for (const cell of open) await table.place(cell, answer(cell));
  await expect(page.getByRole('heading', { name: 'Resuelto' })).toBeVisible();
  await expect(page.getByText('Sin fallos y sin pistas.')).toBeVisible();
  await page.getByRole('button', { name: 'Otra partida' }).click();
  await expect(page.getByRole('gridcell', { name: /vacía$/ })).not.toHaveCount(0);
});

test('can be played with the mouse alone', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  const [cell] = open as [number];
  await table.cell(cell).click();
  await page
    .getByRole('group', { name: 'Números' })
    .getByRole('button')
    .nth(answer(cell) - 1)
    .click();
  await expect(table.cell(cell)).toHaveAccessibleName(new RegExp(`, ${answer(cell)}$`));
});

test('ends after three mistakes and offers the same puzzle again', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  for (const cell of open.slice(0, 3)) await table.place(cell, wrong(cell));
  await expect(page.getByRole('heading', { name: 'Casi' })).toBeVisible();
  await page.getByRole('button', { name: 'Otra vez' }).click();
  await expect(page.getByRole('gridcell', { name: /vacía$/ })).toHaveCount(open.length);
});

test('repeating a wrong digit erases it and undo brings it back', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  const [cell] = open as [number];
  await table.place(cell, wrong(cell));
  await expect(table.cell(cell)).toHaveAccessibleName(/incorrecto$/);
  await page.keyboard.press(String(wrong(cell)));
  await expect(table.cell(cell)).toHaveAccessibleName(/vacía$/);
  await table.tool('Deshacer').click();
  await expect(table.cell(cell)).toHaveAccessibleName(/incorrecto$/);
});

test('takes notes and clears them when a peer is solved', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  const [first, second] = open as [number, number];
  await table.cell(second).click();
  await table.tool('Notas').click();
  await page.keyboard.press(String(answer(first)));
  await page.keyboard.press(String(answer(second)));
  await table.tool('Notas').click();
  await table.place(first, answer(first));
  await expect(table.cell(second)).toHaveAccessibleName(new RegExp(`notas ${answer(second)}$`));
});

test('notes are switched on and off from the keyboard', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  const [first, second] = open as [number, number];
  await expect(table.tool('Notas')).toHaveAttribute('aria-keyshortcuts', 'N');
  await table.cell(first).click();
  await page.keyboard.press('n');
  await expect(table.tool('Notas')).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press(String(answer(first)));
  await expect(table.cell(first)).toHaveAccessibleName(new RegExp(`notas ${answer(first)}$`));
  await page.keyboard.press('n');
  await expect(table.tool('Notas')).toHaveAttribute('aria-pressed', 'false');

  await table.cell(second).click();
  await page.keyboard.press(`Shift+Digit${answer(second)}`);
  await expect(table.cell(second)).toHaveAccessibleName(new RegExp(`notas ${answer(second)}$`));
});

test('every note is filled in at once, and undone and redone the same way', async ({
  table,
  page,
}) => {
  await table.open(savedGame(MEDIUM));
  const noted = page.getByRole('gridcell', { name: /notas/ });
  await table.tool('Autonotas').click();
  await expect(noted).toHaveCount(open.length);
  for (const cell of open) {
    const notes = (await table.cell(cell).getAttribute('aria-label'))!.split('notas')[1]!;
    expect(notes).toContain(String(answer(cell)));
  }
  await table.tool('Deshacer').click();
  await expect(noted).toHaveCount(0);
  await table.tool('Rehacer').click();
  await expect(noted).toHaveCount(open.length);
  await expect(table.tool('Rehacer')).toBeDisabled();

  await page.keyboard.press('ControlOrMeta+z');
  await expect(noted).toHaveCount(0);
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(noted).toHaveCount(open.length);
  await page.keyboard.press('ControlOrMeta+z');
  await page.keyboard.press('Shift+N');
  await expect(noted).toHaveCount(open.length);
});

test('a game without a limit goes on after any number of mistakes', async ({ table, page }) => {
  await page.addInitScript(() => localStorage.setItem('sudoku.level', 'beginner'));
  await page.goto('/ajustes');
  await page.getByRole('button', { name: /^Límite de fallos/ }).click();
  await page.getByRole('radio', { name: 'Sin límite' }).click();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  const board = await table.digits();
  const solution = solve(board);
  const empty = board.flatMap((digit, cell) => (digit === 0 ? [cell] : [])).slice(0, 5);
  for (const cell of empty) await table.place(cell, (solution[cell]! % 9) + 1);
  await expect(page.getByRole('img', { name: '5 fallos' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
});

test('digits score, and a streak multiplies them until a mistake', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM, open.slice(0, 9)));
  const score = page.getByRole('img', { name: /puntos/ });
  const points = async () => parseInt((await score.getAttribute('aria-label'))!);
  await expect(score).toHaveAccessibleName(/racha ×1, faltan 1 para ×2$/);

  const [tenth, eleventh, twelfth] = open.slice(9, 12) as [number, number, number];
  const before = await points();
  await table.place(tenth, answer(tenth));
  await expect(page.locator('.award')).toHaveText(/^\+\d+/);
  await expect(score).toHaveAccessibleName(/racha ×2, faltan 15 para ×3$/);
  const doubled = await points();
  await table.place(eleventh, answer(eleventh));
  await expect.poll(points).toBeGreaterThanOrEqual(doubled + 20);
  expect(doubled).toBeGreaterThan(before);

  const kept = await points();
  await table.place(twelfth, wrong(twelfth));
  await expect(score).toHaveAccessibleName(`${kept} puntos, racha ×1, faltan 10 para ×2`);
});

test('the best score of each level is remembered', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM, open.slice(1)));
  const finish = () => table.place(open[0]!, answer(open[0]!));
  await finish();
  await expect(page.getByText('Tu récord en Medio', { exact: true })).toBeVisible();
  const best = await page.evaluate(() => JSON.parse(localStorage['sudoku.best']).medium);
  await expect(page.getByText(`${best} puntos. Sin fallos y sin pistas.`)).toBeVisible();

  await page.evaluate(() => {
    localStorage.setItem('sudoku.best', '{"medium":9999}');
    localStorage.removeItem('sudoku.game.v1.medium');
  });
  await page.reload();
  await page.getByRole('button', { name: 'Seguir', exact: true }).last().click();
  await finish();
  const beaten = page.getByText(/^Tu récord en Medio.*9999/);
  await expect(beaten).toBeVisible();
  await page.reload();
  await expect(beaten).toBeVisible();
});

test('equal digits stand out only while standing on one of them', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM, open.slice(1)));
  const digit = answer(open[1]!);
  const equals = [...MEDIUM.solution].filter((other) => Number(other) === digit).length;
  const visible = equals - (answer(open[0]!) === digit ? 1 : 0);
  await table.cell(open[1]!).click();
  await expect(page.locator('.match')).toHaveCount(visible);
  await table.cell(open[0]!).click();
  await expect(page.locator('.match')).toHaveCount(0);
});

test('digits of the player look different from the given ones', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM, open.slice(1)));
  const ink = (kind: string) =>
    page
      .locator(kind)
      .first()
      .evaluate((digit) => getComputedStyle(digit).color);
  await table.cell(open[0]!).click();
  expect(await ink('.digit.mine')).not.toBe(await ink('.digit:not(.mine)'));
});

test('a complete digit is ticked off the list', async ({ table, page }) => {
  const [last, ...others] = open as [number, ...number[]];
  const digit = answer(last);
  const other = others.find((cell) => answer(cell) !== digit)!;
  await table.open(
    savedGame(
      MEDIUM,
      others.filter((cell) => cell !== other),
    ),
  );
  const key = page
    .getByRole('group', { name: 'Números' })
    .getByRole('button')
    .nth(digit - 1);
  await expect(key).toHaveAccessibleName(String(digit));
  await expect(key.locator('svg')).toHaveCount(0);
  await table.place(last, digit);
  await expect(key).toHaveAccessibleName(`${digit}, completo`);
  await expect(key.locator('svg')).toBeVisible();
});

test('the light on the board does not follow the mouse', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  const light = () =>
    page.evaluate(() => {
      const board = document.querySelector('[role=grid]')!;
      const lit = [document.body, board, ...board.querySelectorAll('.square')];
      return lit.map((each) => getComputedStyle(each).background).join();
    });
  await table.cell(0).hover();
  const before = await light();
  await table.cell(80).hover();
  await page.waitForTimeout(400);
  expect(await light()).toBe(before);
});

test('explains a hard step and applies it', async ({ table, page }) => {
  await table.open(beforeSkyscraper());
  await table.askUntil('Rascacielos');
  await page.getByRole('button', { name: /^Descartar/ }).click();
  await expect(page.getByRole('heading', { name: 'Rascacielos' })).toBeHidden();
  await expect(page.getByRole('gridcell', { name: /notas/ })).not.toHaveCount(0);
});

test('a closed hint can be opened again for free', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  await table.tool('3 pistas').click();
  await page.getByRole('button', { name: 'Cerrar' }).click();
  await table.tool('2 pistas').click();
  await page.getByRole('button', { name: 'Cerrar' }).click();
  await expect(table.tool('2 pistas')).toBeEnabled();
});

test('keeps the game after a reload, hidden until resumed', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  const [cell] = open as [number];
  await table.place(cell, answer(cell));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Seguir' }).first()).toBeVisible();
  await page.keyboard.press('p');
  await expect(table.cell(cell)).toHaveAccessibleName(new RegExp(`, ${answer(cell)}$`));
});

test('the board stays alive when the game is resumed from the home screen', async ({
  table,
  page,
}) => {
  await table.open(savedGame(MEDIUM));
  const [cell] = open as [number];
  await page.getByRole('button', { name: 'Inicio' }).click();
  await expect(page.getByRole('button', { name: /^Seguir/ })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: /^Seguir/ }).click();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  await table.place(cell, answer(cell));
  await expect(table.cell(cell)).toHaveAccessibleName(new RegExp(`, ${answer(cell)}$`));
});

test('the board stays alive when another game starts after a reload', async ({ table, page }) => {
  await table.open(savedGame(MEDIUM));
  await page.reload();
  await page.getByRole('button', { name: 'Inicio' }).click();
  await levels(page).getByRole('button', { name: 'Fácil' }).click();
  await page.getByRole('button', { name: 'Jugar', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
  const cell = (await table.digits()).indexOf(0);
  await table.place(cell, 5);
  await expect(table.cell(cell)).not.toHaveAccessibleName(/vacía$/);
});

test('remembers the chosen theme', async ({ table, page }) => {
  await page.goto('/ajustes');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.getByRole('radio', { name: 'Oscuro' }).click();
  await table.open();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});
