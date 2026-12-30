// 検査の共通部品。遊ぶときは使わない。使い方： node dev/semantics.cjs （playwright が要る）
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
exports.ROOT = ROOT;
exports.open = async (q = '?manual&q=1&seed=5', w = 1194, h = 834) => {
  const srv = http.createServer((a, b) => { const f = path.join(ROOT, decodeURIComponent(a.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { b.statusCode = 404; b.end(); return; } b.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(b); });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), c = await br.newContext({ viewport: { width: w, height: h }, hasTouch: true }), p = await c.newPage(), errs = [];
  p.on('pageerror', (e) => errs.push(String(e.stack).slice(0, 400))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
  await p.goto(`http://127.0.0.1:${srv.address().port}/index.html${q}`); await p.waitForFunction(() => window.__game && window.__game.ready, { timeout: 60000 });
  return { p, errs, close: async () => { await br.close(); srv.close(); } };
};
