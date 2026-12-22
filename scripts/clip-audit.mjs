// Reports text that is cut by a clipping ancestor. node scripts/clip-audit.mjs <baseUrl> <width>
import { chromium } from 'playwright';
const [,, base = 'http://127.0.0.1:5173', width = '1440'] = process.argv;
const pages = ['index', 'story', 'method', 'work', 'project', 'services', 'preservation', 'journal', 'journal-story', 'regions', 'drawings', 'careers', 'contact'];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: +width, height: 900 } });
let total = 0;
for (const pg of pages) {
  await p.goto(`${base}/${pg}.html`);
  await p.waitForTimeout(4500);
  // walk down so every reveal fires, then wait for them to finish
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < H; y += 600) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(120); }
  await p.waitForTimeout(2500);
  const bad = await p.evaluate(() => {
    const out = [];
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      const fs = parseFloat(getComputedStyle(el).fontSize);
      if (fs < 14 || el.closest('.mq-track, .btn-roll, [aria-hidden="true"]')) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      for (const rect of r.getClientRects()) {
        if (rect.width < 1) continue;
        // ink box: glyphs reach ~0.1em beyond the content box for big type
        const pad = fs * 0.02;
        let a = el;
        while (a && a !== document.body) {
          const cs = getComputedStyle(a);
          const clips = cs.overflow !== 'visible' || cs.overflowX !== 'visible' || cs.overflowY !== 'visible';
          if (clips && !(a.classList.contains('acc-inner') && !a.closest('.is-open'))) {
            const ar = a.getBoundingClientRect();
            if (rect.top + pad < ar.top - 0.5 || rect.bottom - pad > ar.bottom + 0.5 || rect.left + pad < ar.left - 0.5 || rect.right - pad > ar.right + 0.5) {
              if (ar.width > 0 && ar.height > 0) out.push(`${n.textContent.trim().slice(0, 40)} | cut by ${a.tagName}.${[...a.classList].join('.')} (${Math.round(rect.top - ar.top)}/${Math.round(ar.bottom - rect.bottom)})`);
            }
            break;
          }
          a = a.parentElement;
        }
      }
    }
    return [...new Set(out)];
  });
  total += bad.length;
  if (bad.length) console.log(`\n${pg} @${width}:\n  ` + bad.slice(0, 12).join('\n  '));
}
console.log(`\n${total} clipped text pieces at ${width}px`);
await b.close();
