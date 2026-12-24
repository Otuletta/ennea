import { defineConfig, exports } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'sudoku',
    entrypoint: '../server/src/index.ts',
    compatibilityDate: '2026-12-15',
    assets: { notFoundHandling: 'single-page-application' },
    exports: { RoomServer: exports.durableObject({ storage: 'sqlite' }) },
  },
});
