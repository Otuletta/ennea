import { readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { expect } from '@playwright/test';

const pathOf = (email: string) => join(tmpdir(), 'sudoku-mailbox', encodeURIComponent(email));

export async function codeFor(email: string): Promise<string> {
  let code = '';
  await expect(async () => {
    code = await readFile(pathOf(email), 'utf8');
    expect(code).toMatch(/^\d{6}$/);
  }).toPass({ timeout: 4_000 });
  await rm(pathOf(email));
  return code;
}
