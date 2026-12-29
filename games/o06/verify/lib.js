const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'); const mt = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
exports.open = async (o = {}) => {
  const srv = http.createServer((q, r) => { const p = path.join(o.root || root, decodeURIComponent(q.url.split('?')[0])); const f = p.endsWith('/') ? p + 'index.html' : p; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': mt[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); }); await new Promise(r => srv.listen(0, r));
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }); const pg = await b.newPage({ viewport: { width: o.w || 1194, height: o.h || 834 }, deviceScaleFactor: o.dpr || 1, hasTouch: true });
  if (o.init) await pg.addInitScript(o.init); const errs = []; pg.on('pageerror', e => errs.push('PAGEERR ' + e.message)); pg.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ' ' + m.text()); });
  await pg.goto(`http://localhost:${srv.address().port}/${o.page || 'index.html'}${o.q || '?seed=7&scale=1'}${o.hash === undefined ? '#test' : o.hash}`); return { pg, errs, b, close: async () => { await b.close(); srv.close(); } };
};
