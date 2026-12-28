// Genera public/og.jpg (la imagen que sale al compartir el enlace). Antes: npm run dev
import sharp from 'sharp';
import { chromium } from './navegador.mjs';

const browser = await chromium.launch({ args: ['--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await page.goto('http://localhost:4321/', { waitUntil: 'load' });
await page.addStyleTag({
  content: `astro-dev-toolbar, nav, .top .btn, .menu, .lead, .cta, .hoy, .abre, .skip { display: none !important }
    .top { top: 2.25rem !important; background: none !important } .logo { width: 8.5rem !important; margin: 0 !important }
    .hero { min-height: 630px !important; padding-top: 10rem !important } .copy { width: 34rem !important }`,
});
await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].filter((i) => i.loading !== 'lazy').map((i) => i.decode().catch(() => {}))]));
await page.waitForTimeout(200);
const { size } = await sharp(await page.screenshot()).resize(1200, 630).jpeg({ quality: 84, mozjpeg: true }).toFile('public/og.jpg');
console.log('public/og.jpg', `${(size / 1024) | 0} KB`);
await browser.close();
