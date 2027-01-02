// Genera public/og.jpg (la imagen que sale al compartir el enlace). Antes: npm run dev
import sharp from 'sharp';
import { chromium } from './navegador.mjs';

// Es la portada sin cabecera ni botones. Lo que sobra arriba es el sitio del menú, y se corta.
const [ancho, alto, menu] = [1200, 630, 62];

const browser = await chromium.launch({ args: ['--disable-gpu'] });
const page = await browser.newPage({ viewport: { width: ancho, height: alto + menu }, deviceScaleFactor: 2, reducedMotion: 'reduce' });
await page.goto('http://localhost:4321/', { waitUntil: 'load' });
await page.addStyleTag({
  content: `astro-dev-toolbar, .top, .dock, .skip, .hero .cta, .hero .tabla span, .hero .burbujas { display: none !important }
    .hero .tabla { font-size: 1.25rem !important } .hero .lead { font-size: 1.75rem !important; margin-bottom: 1rem }`,
});
await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].filter((i) => i.loading !== 'lazy').map((i) => i.decode().catch(() => {}))]));
await page.waitForTimeout(200);
const foto = await page.screenshot({ clip: { x: 0, y: menu, width: ancho, height: alto } });
const { size } = await sharp(foto).resize(ancho, alto).jpeg({ quality: 84, mozjpeg: true }).toFile('public/og.jpg');
console.log('public/og.jpg', `${(size / 1024) | 0} KB`);
await browser.close();
