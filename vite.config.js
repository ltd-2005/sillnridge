import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const input = Object.fromEntries(
  readdirSync(__dirname).filter((f) => f.endsWith('.html')).map((f) => [f.replace('.html', ''), resolve(__dirname, f)])
);

// Preload the one font file the first screen needs (Inter Tight latin), so
// headlines and the welcome word don't wait for the stylesheet to be parsed.
const preloadFont = {
  name: 'preload-font', apply: 'build',
  transformIndexHtml: { order: 'post', handler(html, { bundle }) {
    const f = Object.keys(bundle || {}).find((k) => /inter-tight-latin-wght-normal-.*\.woff2$/.test(k));
    return f ? html.replace('</head>', `<link rel="preload" as="font" type="font/woff2" crossorigin href="./${f}">\n</head>`) : html;
  } },
};

export default defineConfig({
  base: './',
  plugins: [preloadFont],
  build: { rollupOptions: { input }, assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
});
