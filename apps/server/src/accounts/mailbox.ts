import { mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { SendCode } from './mail';

const FOLDER = join(tmpdir(), 'sudoku-mailbox');

export const mailbox: SendCode = async (email, code) => {
  await mkdir(FOLDER, { recursive: true });
  await writeFile(join(FOLDER, encodeURIComponent(email)), code);
  console.info(`Code for ${email}: ${code}`);
};
