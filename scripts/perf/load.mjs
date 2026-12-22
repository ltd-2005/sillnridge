// First screen on a slow, far link. node scripts/perf/load.mjs <url> [desktop|phone] [mbps=2] [latency=150]
// Reports when the hero drawing is ready (cover lifted), and bytes by type.
import { chromium } from 'playwright';
const [url, kind = 'desktop', mbps = 2, lat = 150] = process.argv.slice(2), phone = kind === 'phone';
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const ctx = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1440, height: 900 }, deviceScaleFactor: phone ? 3 : 2, isMobile: phone, hasTouch: phone, serviceWorkers: 'block' });
const p = await ctx.newPage(), cdp = await ctx.newCDPSession(p);
await p.addInitScript(() => { addEventListener('hero:ready', () => (window.__hero = performance.now())); });
await cdp.send('Network.enable'); await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: +lat, downloadThroughput: (+mbps * 1e6) / 8, uploadThroughput: 1e6 / 8 });
const types = new Map(), bytes = {}, files = []; let tReady = null;
cdp.on('Network.responseReceived', (e) => types.set(e.requestId, [e.type, e.response.url.split('/').pop()]));
cdp.on('Network.loadingFinished', (e) => { const [k, f] = types.get(e.requestId) || ['other', '?']; bytes[k] = (bytes[k] || 0) + e.encodedDataLength; files.push(`${f} ${Math.round(e.encodedDataLength / 1024)}KB${tReady === null ? '' : ' (after)'}`); if (tReady === null) bytes.beforeReady = (bytes.beforeReady || 0) + e.encodedDataLength; });
const t0 = Date.now(); await p.goto(url, { waitUntil: 'commit' });
let tFonts = null;
for (let i = 0; i < 240 && tReady === null; i++) {
  await p.waitForTimeout(250);
  const s = await p.evaluate(() => ({ hero: !!window.__hero, lifted: !document.querySelector('.cover') || getComputedStyle(document.querySelector('.cover')).transform !== 'none' && document.querySelector('.cover').classList.contains('lift'), fonts: document.fonts.status === 'loaded' }));
  if (s.fonts && tFonts === null) tFonts = Date.now() - t0;
  if (s.hero && s.lifted) tReady = Date.now() - t0;
}
await p.waitForTimeout(3000);
console.log(JSON.stringify({ kind, mbps, tFonts, tReady, kb: Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, Math.round(v / 1024)])) }));
if (process.env.FILES) console.log(files.join('\n'));
await b.close();
