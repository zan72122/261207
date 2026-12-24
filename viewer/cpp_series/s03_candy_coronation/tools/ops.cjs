const { chromium, devices } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const root = process.argv[2];
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, q.url.split('?')[0].replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': { '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' }[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const touch of [false, true]) {
    const ctx = await b.newContext(touch ? devices['iPhone 13'] : { viewport: { width: 1280, height: 720 } }); const pg = await ctx.newPage(); const errs = [], bad = [];
    pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('response', r => { if (r.status() >= 400) bad.push(r.url()); });
    await pg.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**', r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(__dirname, 'node_modules/three', r.request().url().split('three@0.170.0/')[1])) }));
    await pg.goto(`http://localhost:${srv.address().port}/index.html?shot`);
    await pg.waitForFunction(() => window.__view?.ready() || window.__error, null, { timeout: 240000 });
    const st = () => pg.evaluate(() => ({ p: __view.camera.position.toArray(), t: __view.controls.target.toArray() }));
    const settle = () => pg.waitForTimeout(6000);
    const d = (a) => Math.hypot(...a.p.map((v, i) => v - a.t[i])), mv = (a, c) => Math.hypot(...a.map((v, i) => v - c[i]));
    const rep = async (name, f) => { await pg.evaluate(() => __view.preset('full')); await settle(); const a = await st(); await f(); await settle(); const c = await st(); console.log(touch ? 'touch' : 'mouse', name, 'camera moved', mv(a.p, c.p).toFixed(3), 'target moved', mv(a.t, c.t).toFixed(3), 'distance', d(a).toFixed(2), '->', d(c).toFixed(2)); };
    if (!touch) {
      const drag = async (btn) => { await pg.mouse.move(640, 300); await pg.mouse.down({ button: btn }); await pg.mouse.move(820, 340, { steps: 6 }); await pg.mouse.up({ button: btn }); };
      await rep('left-drag(rotate)', () => drag('left')); await rep('wheel(zoom)', async () => { await pg.mouse.move(640, 300); await pg.mouse.wheel(0, -600); }); await rep('right-drag(pan)', () => drag('right'));
    } else {
      const s = await ctx.newCDPSession(pg); const T = async (frames) => { for (let i = 0; i < frames.length; i++) await s.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: frames[i].map(([x, y], id) => ({ x, y, id })) }); await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
      const seq = (f) => Array.from({ length: 8 }, (_, i) => f(i));
      await rep('1finger(rotate)', () => T(seq(i => [[150 + i * 12, 300]]))); await rep('pinch(zoom)', () => T(seq(i => [[170 - i * 10, 300], [220 + i * 10, 300]]))); await rep('2finger(pan)', () => T(seq(i => [[140 + i * 10, 300 + i * 6], [240 + i * 10, 300 + i * 6]])));
      await pg.evaluate(() => __view.preset('full')); await settle(); await pg.screenshot({ path: process.argv[3] || 'phone.png', timeout: 120000 });
    }
    console.log('errors', errs, 'http>=400', bad, 'render info', await pg.evaluate(() => { __view.render(); const r = __view.renderer.info.render; return { calls: r.calls, triangles: r.triangles }; }));
    await ctx.close();
  }
  await b.close(); srv.close();
})();
