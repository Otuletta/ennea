import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

import { roomServer } from './vite/room-server.ts';

export default defineConfig({
  plugins: [svelte(), roomServer()],
  build: { target: 'es2022' },
});
