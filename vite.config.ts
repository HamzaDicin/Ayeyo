import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  // chrome61 is the oldest WebView that can load the game; Android 8 phones ship with newer ones.
  build: { target: 'chrome61', chunkSizeWarningLimit: 1600 },
  test: { include: ['tests/**/*.test.ts'] },
});
