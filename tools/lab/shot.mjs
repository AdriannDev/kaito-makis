// node tools/lab/shot.mjs salida.png "query" [ancho] [alto]
import { createRequire } from 'node:module';
const { chromium } = createRequire('/')('playwright');
const jobs = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (let i = 0; i < jobs.length; i += 4) {
  const [out, query, w = '900', h = '900'] = jobs.slice(i, i + 4);
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('console', (m) => ['error', 'warning'].includes(m.type()) && !m.text().includes('ReadPixels') && console.log(m.type(), m.text().slice(0, 600)));
  p.on('pageerror', (e) => console.log('pageerror', e.message.slice(0, 600)));
  await p.goto(`http://localhost:4400/?${query}`);
  await p.waitForFunction('window.ready', null, { timeout: 25000 });
  await p.screenshot({ path: out });
  console.log(out, await p.title());
  await p.close();
}
await b.close();
