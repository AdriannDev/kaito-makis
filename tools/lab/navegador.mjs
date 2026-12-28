// Playwright no es dependencia de la web: se busca en el proyecto y luego en la máquina.
import { createRequire } from 'node:module';

function load() {
  for (const from of [import.meta.url, '/']) {
    try {
      return createRequire(from)('playwright');
    } catch (e) {
      if (e.code !== 'MODULE_NOT_FOUND') throw e;
    }
  }
  console.error('Falta Playwright. Instálalo con:\n  npm install --no-save playwright && npx playwright install chromium');
  process.exit(1);
}

export const { chromium } = load();
