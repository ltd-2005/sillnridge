// Screenshots of a page at given scroll positions.
// node scripts/shots.mjs <url> <outPrefix> <width> <height> <y1,y2,...|full>
import { chromium } from 'playwright';
const [,, url, out, w = '1440', h = '900', ys = '0'] = process.argv;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
const errs = [];
p.on('pageerror', (e) => errs.push('ERR ' + e.message));
p.on('console', (m) => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
await p.goto(url, { waitUntil: 'load' });
await p.waitForTimeout(6500);
const H = await p.evaluate(() => document.documentElement.scrollHeight);
let list = ys === 'full' ? Array.from({ length: Math.ceil(H / +h) }, (_, i) => i * +h) : ys.split(',').map(Number);
let i = 0;
for (const y of list) {
  await p.evaluate((y) => window.scrollTo(0, y), y);
  await p.waitForTimeout(3200);
  await p.screenshot({ path: `${out}-${String(i++).padStart(2, '0')}.jpg`, quality: 70 });
}
const overflow = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
console.log(JSON.stringify({ H, overflow, errs: errs.slice(0, 8) }));
await b.close();
