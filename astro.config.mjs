import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://kai-to.pe',
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  vite: { build: { cssTarget: ['chrome100', 'safari15.4'], assetsInlineLimit: 0 } },
});
