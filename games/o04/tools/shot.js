/* 画面を撮る。 node tools/shot.js <出力フォルダ> <手順名...>  （リポジトリの静的配信を内蔵） */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), MIME = { '.html':'text/html', '.js':'text/javascript' };
exports.serve = () => new Promise(r => { const s = http.createServer((q, a) => { let p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (p.endsWith('/')) p += 'index.html'; fs.readFile(p, (e, d) => { a.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(p)] || 'text/plain' }); a.end(d || ''); }); }).listen(0, () => r(s)); });
exports.open = async (o = {}) => {
  const s = await exports.serve(), b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: o.w || 1366, height: o.h || 1024 }, deviceScaleFactor: o.dpr || 1, hasTouch: true }), p = await c.newPage(), log = [];
  p.on('console', m => log.push(m.type() + ': ' + m.text())); p.on('pageerror', e => log.push('ERR ' + e.message + '\n' + (e.stack||'').split('\n').slice(0,4).join('\n')));
  await p.goto(`http://localhost:${s.address().port}/index.html?keep&dpr=${o.dpr || 1}${o.q || ''}`); await p.waitForTimeout(400);
  if (!await p.evaluate(() => !!window.O04)) { console.error(log.join('\n')); await b.close(); s.close(); throw new Error('ゲームが起動していない'); }
  await p.evaluate(() => { O04.manual = true; let s = 5; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; window.run = (sec, dt = 1/60) => { for (let i = 0, n = Math.round(sec/dt); i < n; i++) O04.update(dt); }; window.ptr = (t, id, x, y) => document.getElementById('c').dispatchEvent(new PointerEvent('pointer' + t, { pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true, pointerType: 'touch' }));
    window.at = (i, dx = 0, dy = 0) => { const s = O04.fruits[i].s, e = O04.g, b = e.project(s.m), r = s.S * e.H / (2 * e.tv * b[2]); return [b[0] + dx*r, b[1] + dy*r]; };
    window.drag = (i, id, dx, dy, sec, hold = .15, sx = 0, sy = 0) => { const a = at(i, sx, sy), b = at(i, sx+dx, sy+dy); ptr('down', id, ...a); run(.06); const n = Math.max(1, Math.round(sec*60)); for (let k = 1; k <= n; k++) { ptr('move', id, a[0]+(b[0]-a[0])*k/n, a[1]+(b[1]-a[1])*k/n); run(1/60); } run(hold); };
    window.tap = (i, id = 1, dx = 0, dy = 0) => { ptr('down', id, ...at(i, dx, dy)); run(.09); ptr('up', id, 0, 0); run(.12); };
    window.grow = (i, mix, G) => { const f = O04.fruits[i]; f.mix = mix; f.G = G; f.s.St = f.s.S = O04.size(f, G); f.seen = G > .42; f.ripe = G >= 1; f.s.place(); }; });
  return { p, log, close: async () => { await b.close(); s.close(); } };
};
exports.snap = async (p, f) => { await p.evaluate(() => O04.draw()); await p.screenshot({ path: f }); };
