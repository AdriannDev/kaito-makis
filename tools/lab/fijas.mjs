// Genera public/quietos/*.webp con el motor 3D. Antes: npm run lab
// node tools/lab/fijas.mjs [id…]
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import sharp from 'sharp';

const { chromium } = createRequire('/')('playwright');
const makis = JSON.parse(readFileSync('src/data/makis.json', 'utf8')).map((m) => m.id);
const pick = process.argv.slice(2);
const jobs = (pick.length ? pick : ['portada', 'rollo', ...makis]).map((id) => ({
  id, size: id === 'rollo' ? [1400, 900] : id === 'portada' ? [900, 900] : [640, 720],
}));
mkdirSync('public/quietos/mini', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [width, height] = job.size;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    page.on('pageerror', (e) => console.log(job.id, e.message));
    await page.goto(`http://localhost:4400/fijas.html?q=${job.id}`);
    await page.waitForFunction(() => document.title === 'listo', null, { timeout: 40000 });
    const png = await page.screenshot({ omitBackground: true });
    const out = `public/quietos/${job.id}.webp`;
    const { size } = await sharp(png).webp({ quality: job.id === 'rollo' ? 68 : 82, alphaQuality: 88, effort: 5 }).toFile(out);
    // versión chica para la lista de la carta
    if (makis.includes(job.id)) await sharp(png).resize(224).webp({ quality: 80, alphaQuality: 85, effort: 5 }).toFile(`public/quietos/mini/${job.id}.webp`);
    console.log(out, `${(size / 1024) | 0} KB`);
    await page.close();
  }
};
await Promise.all([worker(), worker()]);
await browser.close();
