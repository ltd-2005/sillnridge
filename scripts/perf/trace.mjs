// Main-thread split while wheel-scrolling (or loading). node scripts/perf/trace.mjs <url> [desktop|phone] [scroll|load] [from] [to]
import { chromium } from 'playwright';
const [url, kind = 'desktop', what = 'scroll', from = '0', to = '1'] = process.argv.slice(2), phone = kind === 'phone';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: 1, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' });
const page = await ctx.newPage();
await page.addInitScript(() => sessionStorage.setItem('sr-seen', '1'));
const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const events = []; cdp.on('Tracing.dataCollected', (d) => events.push(...d.value));
const done = new Promise((r) => cdp.on('Tracing.tracingComplete', r));
const start = () => cdp.send('Tracing.start', { categories: 'devtools.timeline,disabled-by-default-devtools.timeline,v8.execute,disabled-by-default-v8.cpu_profiler', transferMode: 'ReportEvents' });
if (what === 'load') { await start(); await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(9000); }
else {
  await page.goto(url, { waitUntil: 'load' }); await page.waitForTimeout(9000);
  const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  await page.evaluate((y) => scrollTo(0, y), H * +from); await page.waitForTimeout(2500);
  await start(); await page.mouse.move(700, 450);
  if (phone) { for (let y = H * +from; y <= H * +to; y += 40) { await page.evaluate((y) => scrollTo(0, y), y); await page.waitForTimeout(16); } }
  else { for (let i = 0; i < 400; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(40); if ((await page.evaluate(() => scrollY)) >= H * +to - 2) break; } }
  await page.waitForTimeout(800);
}
await cdp.send('Tracing.end'); await done;
const run = {}; for (const e of events) if (e.name === 'RunTask' && e.dur) run[e.tid] = (run[e.tid] || 0) + e.dur;
const main = +Object.entries(run).sort((a, b) => b[1] - a[1])[0][0];
const names = { script: ['FunctionCall', 'EvaluateScript', 'v8.compile', 'FireAnimationFrame', 'EventDispatch', 'TimerFire'], style: ['UpdateLayoutTree'], layout: ['Layout'], paint: ['PrePaint', 'Paint', 'Layerize'], commit: ['Commit'], gc: ['MajorGC', 'MinorGC'] };
const sum = {}; const cnt = {};
for (const e of events) { if (e.tid !== main || !e.dur) continue; cnt[e.name] = (cnt[e.name] || 0) + 1;
  for (const [k, l] of Object.entries(names)) if (l.includes(e.name)) sum[k] = (sum[k] || 0) + e.dur / 1000; }
// nested script events double count; take only FireAnimationFrame+EventDispatch+TimerFire+EvaluateScript top levels roughly: report FAF separately
const faf = events.filter((e) => e.tid === main && e.name === 'FireAnimationFrame').reduce((a, e) => a + e.dur / 1000, 0);
const frames = cnt.PrePaint || 1;
const prof = new Map(); const NODES = new Map(); // hot functions
for (const e of events) { if (e.name !== 'ProfileChunk') continue; const c = e.args?.data?.cpuProfile; if (!c) continue;
  (c.nodes || []).forEach((n) => NODES.set(n.id, n)); const nodes = NODES; (c.samples || []).forEach((s, i) => { const n = nodes.get(s); const dt = (e.args.data.timeDeltas || [])[i] || 0;
    if (n) { const k = `${n.callFrame.functionName || '(anon)'} ${(n.callFrame.url || '').split('/').pop()}:${n.callFrame.lineNumber}`; prof.set(k, (prof.get(k) || 0) + dt / 1000); } }); }
const top = [...prof].filter(([k]) => !/^\((idle|program|root|garbage)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${Math.round(v)}ms ${k}`);
console.log(JSON.stringify({ kind, what, from, to, frames, rafMs: Math.round(faf), styleMs: Math.round(sum.style || 0), layoutMs: Math.round(sum.layout || 0), paintMs: Math.round(sum.paint || 0), gcMs: Math.round(sum.gc || 0),
  stylePerFrame: +((cnt.UpdateLayoutTree || 0) / frames).toFixed(2), layoutPerFrame: +((cnt.Layout || 0) / frames).toFixed(2) }));
console.log(top.join('\n'));
await b.close();
