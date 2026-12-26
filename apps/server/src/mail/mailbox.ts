import { mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { SendMail } from './mail';

const FOLDER = join(tmpdir(), 'sudoku-mailbox');

export const mailbox: SendMail = async ({ to, subject, text }) => {
  await mkdir(FOLDER, { recursive: true });
  await writeFile(join(FOLDER, encodeURIComponent(to)), `${subject}\n\n${text}`);
  console.info(`Mail for ${to}: ${subject}`);
};
