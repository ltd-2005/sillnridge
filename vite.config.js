import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const input = Object.fromEntries(
  readdirSync(__dirname).filter((f) => f.endsWith('.html')).map((f) => [f.replace('.html', ''), resolve(__dirname, f)])
);

export default defineConfig({
  base: './',
  build: { rollupOptions: { input }, assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
