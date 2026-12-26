import { mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.TEST_PORT ?? 4174);
const VIEWPORT = { width: 1440, height: 900 };
const FIREFOX_HOME = join(tmpdir(), 'sudoku-firefox');
const NO_KEYS = { DATABASE_URL: '', GOOGLE_CLIENT_ID: '', APPLE_CLIENT_ID: '', RESEND_API_KEY: '' };

mkdirSync(FIREFOX_HOME, { recursive: true });

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  timeout: 20_000,
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: VIEWPORT,
        permissions: ['clipboard-read', 'clipboard-write'],
        launchOptions: { args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] },
      },
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        viewport: VIEWPORT,
        launchOptions: {
          env: { ...process.env, CFFIXED_USER_HOME: FIREFOX_HOME },
          firefoxUserPrefs: { 'network.http.fast-fallback-to-IPv4': false },
        },
      },
    },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport: VIEWPORT } },
  ],
  use: {
    locale: 'es-ES',
    baseURL: `http://localhost:${PORT}`,
    actionTimeout: 4_000,
    trace: { mode: 'retain-on-failure', screenshots: false },
  },
  webServer: {
    command: `npm run build --prefix ../.. && npm run preview -- --port ${PORT} --strictPort`,
    port: PORT,
    env: NO_KEYS,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
