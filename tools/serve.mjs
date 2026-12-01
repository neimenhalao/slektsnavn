// Lokal server for bygget: node tools/serve.mjs [port] [mappe]  → http://localhost:4380/slektsnavn/
// Standardmappe: %TEMP%\slektsnavn-dist (bygg med OUT=%TEMP%\slektsnavn-dist node tools/build.mjs), ellers dist/.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const ROT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +(process.argv[2] || 4380);
const DIST = process.argv[3] || (existsSync(path.join(os.tmpdir(), 'slektsnavn-dist')) ? path.join(os.tmpdir(), 'slektsnavn-dist') : path.join(ROT, 'dist'));
const BP = process.env.SITE_DOMAIN ? '' : '/slektsnavn';
const TYPER = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };
createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/' && BP) { res.writeHead(302, { Location: BP + '/' }); return res.end(); }
  if (BP && p.startsWith(BP)) p = p.slice(BP.length) || '/';
  let f = path.join(DIST, p);
  try { if ((await stat(f)).isDirectory()) f = path.join(f, 'index.html'); } catch { f = path.join(DIST, '404.html'); res.statusCode = 404; }
  try { res.setHeader('Content-Type', TYPER[path.extname(f)] || 'application/octet-stream'); res.end(await readFile(f)); } catch { res.statusCode = 404; res.end('404'); }
}).listen(PORT, () => console.log(`http://localhost:${PORT}${BP}/  (${DIST})`));
