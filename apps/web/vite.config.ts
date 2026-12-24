import { cloudflare } from '@cloudflare/vite-plugin';
import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig(({ isPreview }) => ({
  plugins: [
    svelte(),
    cloudflare({
      inspectorPort: false,
      persistState: !isPreview,
      types: { generate: false },
    }),
  ],
  environments: { client: { build: { target: 'es2022' } } },
}));
