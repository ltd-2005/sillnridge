// Bakes the paper grain (an SVG feTurbulence filter) into a PNG once.
// Chrome re-runs an SVG filter every time a tile is painted, which made every
// repaint (scrolling, the night shift) expensive. node scripts/bake-grain.mjs
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
const SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45 0 0 0 0 .45 0 0 0 0 .42 0 0 0 .55 0'/></filter><rect width='180' height='180' filter='url(#n)' opacity='.38'/></svg>`;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const p = await b.newPage({ viewport: { width: 180, height: 180 }, deviceScaleFactor: 2 });
await p.setContent(`<html><body style="margin:0;background:transparent">${SVG}</body></html>`);
await p.locator('svg').screenshot({ path: '/tmp/grain.png', omitBackground: true });
await b.close();
// The colour is one flat grey (the filter works in linearRGB, so .45 comes out as 177); only alpha varies. WebP alpha at q60 differs by under 1/255 on average.
execFileSync('python3', ['-I', '-c', `
from PIL import Image
import numpy as np
a = np.asarray(Image.open('/tmp/grain.png'))[..., 3]
C = [Image.new('L', (a.shape[1], a.shape[0]), v) for v in (177, 177, 172)]
Image.merge('RGBA', C + [Image.fromarray(a)]).save('public/textures/grain.webp', quality=50, alpha_quality=60, method=6)
`], { stdio: 'inherit' });
console.log('wrote public/textures/grain.webp');
