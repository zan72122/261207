const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [root, out, list, w = '1280', h = '720'] = process.argv.slice(2);
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: +w, height: +h } }); const errs = [];
  pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text().slice(0, 600)); }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(__dirname, 'node_modules/three', r.request().url().split('three@0.170.0/')[1])) }));
  await pg.goto(`http://localhost:${srv.address().port}/index.html?shot`);
  await pg.waitForFunction(() => window.__view?.ready() || window.__error, null, { timeout: 240000 });
  for (const v of list.split(',')) { await pg.evaluate(k => { __view.preset(k); __view.render(); }, v); await pg.waitForTimeout(1500); await pg.screenshot({ path: `${out}/${v}.png`, timeout: 120000 }); }
  console.log('error', await pg.evaluate(() => window.__error || null)); console.log('console', errs.slice(0, 6));
  await b.close(); srv.close();
})();
