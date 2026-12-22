// Cost of the light-to-dark shift alone: park above the first dark section, switch the theme, trace 1.5 s.
// node scripts/perf/shift.mjs <url> [runs=3]   (software raster so paint cost shows up)
import { chromium } from 'playwright';
const [url, runs = '3'] = process.argv.slice(2);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', ...(process.env.SWRASTER ? ['--disable-gpu-rasterization'] : [])] });
const out = [];
for (let k = 0; k < +runs; k++) {
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
  const page = await ctx.newPage(); await page.addInitScript((n) => { sessionStorage.setItem('sr-seen', '1'); window.__noshift = n; }, !!process.env.NOSHIFT);
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +(process.env.CPU || 4) });
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(7000);
  const y = await page.evaluate(() => document.querySelector('[data-dark]').getBoundingClientRect().top + scrollY - innerHeight * 1.2);
  await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(3000);
  if (process.env.CSS) await page.addStyleTag({ content: process.env.CSS });
  if (process.env.WARM) { await page.evaluate(() => { const f = []; let last = performance.now(), t0 = last; const loop = (n) => { f.push(n - last); last = n; if (n - t0 < 1400) requestAnimationFrame(loop); else window.__fr = { rafFrames: f.length, worst: Math.round(Math.max(...f)), over33: f.filter((d) => d > 33).length }; }; requestAnimationFrame(loop); if (!window.__noshift) document.documentElement.classList.add('is-dark', 'shifting'); }); await page.waitForTimeout(1600); await page.evaluate(() => document.documentElement.classList.remove('is-dark')); await page.waitForTimeout(1500); }
  const events = []; cdp.on('Tracing.dataCollected', (d) => events.push(...d.value)); const done = new Promise((r) => cdp.on('Tracing.tracingComplete', r));
  await cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,cc,disabled-by-default-devtools.timeline.frame', transferMode: 'ReportEvents' });
  await page.evaluate(() => { const f = []; let last = performance.now(), t0 = last; const loop = (n) => { f.push(n - last); last = n; if (n - t0 < 1400) requestAnimationFrame(loop); else window.__fr = { rafFrames: f.length, worst: Math.round(Math.max(...f)), over33: f.filter((d) => d > 33).length }; }; requestAnimationFrame(loop); if (!window.__noshift) document.documentElement.classList.add('is-dark', 'shifting'); }); await page.waitForTimeout(1600);
  await cdp.send('Tracing.end'); await done;
  const main = events.find((e) => e.name === 'thread_name' && e.args?.name === 'CrRendererMain')?.tid;
  const sum = (f) => Math.round(events.filter(f).reduce((a, e) => a + (e.dur || 0) / 1000, 0));
  const fr = await page.evaluate(() => window.__fr);
  out.push({ style: sum((e) => e.tid === main && e.name === 'UpdateLayoutTree'), paint: sum((e) => e.tid === main && /^(Paint|PrePaint)$/.test(e.name)), raster: sum((e) => e.name === 'RasterTask'),
    drawn: events.filter((e) => e.name === 'DrawFrame' || e.name === 'Graphics.Pipeline.DrawAndSwap').length, ...fr });
  await ctx.close();
}
console.log(JSON.stringify(out));
await b.close();
