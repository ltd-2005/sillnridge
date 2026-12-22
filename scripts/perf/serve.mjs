// Tiny gzip static server for perf runs: node scripts/perf/serve.mjs <dir> <port>
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { extname, join } from 'node:path';
const [,, dir = 'dist', port = '4173'] = process.argv;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.woff': 'font/woff', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
http.createServer(async (q, s) => {
  const p = decodeURIComponent(q.url.split('?')[0]);
  try {
    let b = await readFile(join(dir, p.endsWith('/') ? p + 'index.html' : p));
    const t = T[extname(p) || '.html'] || 'application/octet-stream';
    const h = { 'content-type': t, 'cache-control': 'max-age=600' };
    if (/text|javascript|svg/.test(t) && /gzip/.test(q.headers['accept-encoding'] || '')) { b = gzipSync(b); h['content-encoding'] = 'gzip'; }
    s.writeHead(200, h); s.end(b);
  } catch { s.writeHead(404); s.end(); }
}).listen(+port);
