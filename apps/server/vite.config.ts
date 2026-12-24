import { cp } from 'node:fs/promises';

import { defineConfig } from 'vitest/config';

const WASM = 'wasm/sudoku_server_bg.wasm';

export default defineConfig({
  plugins: [
    {
      name: 'engine',
      apply: 'build',
      closeBundle: () => cp(`src/engine/${WASM}`, `dist/${WASM}`),
    },
  ],
  build: {
    ssr: true,
    target: 'node22',
    emptyOutDir: true,
    rolldownOptions: {
      input: ['src/vercel.ts', 'src/local.ts', 'src/migrate.ts'],
      output: { chunkFileNames: '[name].js' },
    },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    testTimeout: 20_000,
    fileParallelism: !process.env.TEST_DATABASE_URL,
  },
});
