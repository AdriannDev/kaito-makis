import { defineConfig } from 'astro/config';

export default defineConfig({
  // Dirección pública de la web. Sin ella no se escriben el enlace canónico ni los datos que la necesitan.
  site: process.env.SITE_URL || undefined,
  // Carpeta donde vive la web si no es la raíz del dominio, por ejemplo /kaito-makis
  base: process.env.BASE_PATH || '/',
  compressHTML: true,
  build: { inlineStylesheets: 'auto' },
  vite: { build: { cssTarget: ['chrome100', 'safari15.4'], assetsInlineLimit: 0 } },
});
