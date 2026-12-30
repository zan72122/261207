// node tools/shot.cjs <page?query> <out.png> [width height dpr]   Serves this folder and photographs a page once window.done is set.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.env.ROOT || path.join(__dirname, '..')); const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png' };
const extra = process.env.EXTRA; // a second folder, served under /extra/
const server = http.createServer((q, s) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = extra && u.startsWith('/extra/') ? path.join(extra, u.slice(7)) : path.join(root, u); fs.readFile(f, (e, d) => { if (e) { s.writeHead(404); s.end(); } else { s.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); s.end(d); } }); });
(async () => { const [, , page, out, w = 1194, h = 834, dpr = 1] = process.argv; await new Promise((r) => server.listen(0, '127.0.0.1', r)); const port = server.address().port;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr }); let bad = 0;
  p.on('console', (m) => { if (m.type() !== 'log' && !m.text().includes('GPU stall')) { bad++; console.log(m.type(), m.text().slice(0, 1500)); } else console.log(m.text().slice(0, 600)); }); p.on('pageerror', (e) => { bad++; console.log('pageerror', String(e.stack || e).slice(0, 900)); });
  await p.goto(`http://127.0.0.1:${port}/${page}`, { waitUntil: "commit" }); await p.waitForFunction('window.done === true', null, { timeout: +(process.env.WAIT || 100000) }).catch(() => { bad++; console.log('TIMEOUT'); });
  if (out && out !== '-') await p.screenshot({ path: out, timeout: 90000 }); const info = await p.evaluate(() => JSON.stringify(window.info || window.times || {})); console.log(info.slice(0, 6000));
  if (process.env.EVAL) console.log(await p.evaluate(process.env.EVAL)); await b.close(); server.close(); process.exit(bad ? 1 : 0); })();
