import { rmSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

const demo = process.env.VITE_EDITION === 'demo';
/** The demo holds the first land only, so the pictures of the others are left out. */
const firstLandOnly = { name: 'first-land-only', closeBundle() { if (!demo) return; for (const dir of ['dist/art', 'dist/music']) for (const f of readdirSync(dir)) if (/^(ceelka|suuqa|xeebta|jidka)/.test(f)) rmSync(`${dir}/${f}`); } };
export default defineConfig({
  base: './',
  plugins: [firstLandOnly],
  // chrome61 is the oldest WebView that can load the game; Android 8 phones ship with newer ones.
  build: { target: 'chrome61', chunkSizeWarningLimit: 1600 },
  test: { include: ['tests/**/*.test.ts'] },
});
