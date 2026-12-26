import { readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect } from '@playwright/test';

const pathOf = (email: string) => join(tmpdir(), 'sudoku-mailbox', encodeURIComponent(email));

export async function codeFor(email: string): Promise<string> {
  return (await letterFor(email, /^\d{6}/)).slice(0, 6);
}

export async function letterFor(email: string, expected: RegExp): Promise<string> {
  let letter = '';
  await expect(async () => {
    letter = await readFile(pathOf(email), 'utf8');
    expect(letter).toMatch(expected);
  }).toPass({ timeout: 4_000 });
  await rm(pathOf(email));
  return letter;
}
