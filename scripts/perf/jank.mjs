// Per-section scroll probe. node scripts/perf/jank.mjs <url> [desktop|phone] [wheel|fling]
// wheel = real wheel input through Lenis; fling = big jumps. CPU throttled 4x.
import { chromium } from 'playwright';
const [url, kind = 'desktop', mode = 'wheel'] = process.argv.slice(2), phone = kind === 'phone';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' });
const page = await ctx.newPage(); const errors = [];
page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.addInitScript(() => { sessionStorage.setItem('sr-seen', '1'); window.__lt = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => __lt.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true }); });
await (await ctx.newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 4 });
await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(9000);
const load = await page.evaluate(() => ({ longTasks: __lt.length, longest: Math.max(0, ...__lt.map((x) => x[1])), blocked: __lt.reduce((a, [, d]) => a + Math.max(0, d - 50), 0) }));
await page.evaluate(() => {
  const rows = (window.__rows = {}); window.__all = []; let last = performance.now(); window.__on = true;
  const secs = [...document.querySelectorAll('main > section, main > div, footer')];
  window.__sec = () => { const m = innerHeight / 2; for (const el of secs) { const r = el.getBoundingClientRect(); if (r.top <= m && r.bottom >= m) return (el.className || el.tagName).toString().split(' ')[0]; } return 'other'; };
  const row = (k) => rows[k] ||= { frames: 0, slow: 0, worst: 0, shift: 0, loaf: 0, script: '' };
  const loop = (now) => { const dt = now - last; last = now; __all.push(dt); const r = row(__sec()); r.frames++; if (dt > 24) r.slow++; r.worst = Math.max(r.worst, Math.round(dt)); if (__on) requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  const watch = (type, fn) => { try { new PerformanceObserver((l) => l.getEntries().forEach(fn)).observe({ type }); } catch {} };
  watch('layout-shift', (e) => { if (!e.hadRecentInput) { const r = row(__sec()); r.shift = +(r.shift + e.value).toFixed(3); } });
  watch('long-animation-frame', (e) => { const r = row(__sec()); if (e.duration > r.loaf) { r.loaf = Math.round(e.duration);
    const s = [...(e.scripts || [])].sort((a, b) => b.duration - a.duration)[0];
    r.script = s ? `${s.sourceFunctionName || s.invoker || ''} ${Math.round(s.duration)}` : ''; } });
});
const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
if (mode === 'fling') { for (const f of [0.5, 1, 0, 0.25, 0.75, 0]) { await page.evaluate((y) => scrollTo(0, y), H * f); await page.waitForTimeout(900); } }
else if (phone) { for (let y = 0; y <= H; y += 40) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(16); } }
else { await page.mouse.move(700, 450); let y = 0; while (y < H) { await page.mouse.wheel(0, 120); await page.waitForTimeout(40); y = await page.evaluate(() => scrollY); if (y >= H - 2) break; } }
await page.waitForTimeout(1000);
const res = await page.evaluate(() => { __on = false; const f = __all.slice(2);
  return { frames: f.length, slow: f.filter((d) => d > 24).length, stutter: f.filter((d) => d > 33).length, worst: Math.round(Math.max(...f)), blocked: Math.round(f.filter((d) => d > 50).reduce((a, d) => a + d - 50, 0)), rows: __rows }; });
const { rows, ...sum } = res;
console.log(JSON.stringify({ kind, mode, load, ...sum, overflow: await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), errors }));
if (process.env.TABLE) console.table(rows);
await browser.close();
