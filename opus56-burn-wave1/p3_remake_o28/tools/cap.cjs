// P3 共通：固定場面の再現と撮影（仮想時計・乱数固定・手動コマ送り）
// 使い方は tools/README.md
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function open(o) {
  const { file, w = 1024, h = 768, seed = 7, out, scale = .5, dpr = 1, fps = 15, init = '', real = false, touch = true, shard = 0, shards = 1 } = o;
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch });
  const page = await ctx.newPage();
  const log = { errors: [], net: [] };
  page.on('pageerror', e => log.errors.push(String(e).slice(0, 400)));
  page.on('console', m => { if (m.type() === 'error') log.errors.push('console: ' + m.text().slice(0, 300)) });
  page.on('request', r => { const u = r.url(); if (!u.startsWith('file:') && !u.startsWith('data:') && !u.startsWith('blob:')) log.net.push(u) });
  await page.addInitScript(({ seed, real }) => {
    let s = seed * 7919 | 0; Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
    if (!real) { window.__vt = 1000; performance.now = () => window.__vt; window.requestAnimationFrame = () => 0; window.AudioContext = undefined; window.webkitAudioContext = undefined; } // 手動コマ送りに入る前に実時間で進むと分担ごとに世界がずれるため、rAF を止める。音は実時間で乱数を消費するので映像撮影では切る（音は audio.cjs で検査）
  }, { seed, real });
  if (init) await page.addInitScript(init);
  await page.goto('file://' + path.resolve(file), { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction('window.__game', null, { timeout: 120000 });
  if (!real) await page.evaluate(sc => { __game.manual(true); try { scale = sc } catch (_) { } document.getElementById('veil').style.display = 'none'; }, scale);
  const g = { page, browser, log, out, fps, n: 0, t: 0, frames: [], series: [], probe: null, rec: false };
  // 仮想時間を sec 進める。rec 中は fps ごとに描画して保存
  g.step = async (sec) => {
    const sub = Math.round(60 / fps), total = Math.max(1, Math.round(sec * 60)); let left = total;
    while (left > 0) {
      const n = Math.min(sub, left); left -= n; g.t += n / 60;
      const st = await page.evaluate(({ n, pr }) => { __vt += n * 1000 / 60; __game.step(n, 1 / 60); return pr ? (0, eval)('(' + pr + ')()') : null }, { n, pr: g.probe && String(g.probe) });
      if (st) g.series.push({ t: +g.t.toFixed(3), ...st });
      if (g.rec) { const k = g.n++; if (k % shards === shard) { if (!0) await g.ev(() => __game.render()); await g.shot(`f${String(k).padStart(4, '0')}`, true) } }
    }
  };
  g.shot = async (name, isFrame) => { const p = path.join(out, isFrame ? 'frames' : '', name + '.jpg'); fs.mkdirSync(path.dirname(p), { recursive: true }); await page.screenshot({ path: p, type: 'jpeg', quality: isFrame ? 82 : 88, timeout: 120000 }); if (isFrame) g.frames.push(p); return p };
  g.sn = 0; g.snap = async name => { if (g.sn++ % shards !== shard) return null; await page.evaluate(() => __game.render()); return g.shot(name) };
  const pev = (type, id, x, y) => page.evaluate(({ type, id, x, y }) => { const c = document.elementFromPoint(x, y) || document.getElementById('c'); const t = window.__cap && window.__cap[id] || c; if (type === 'pointerdown' && window.__cap) window.__cap[id] = c; (window.__cap = window.__cap || {})[id] = type === 'pointerup' || type === 'pointercancel' ? null : t; t.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true, buttons: 1, pressure: .5 })); const d = document.getElementById('__dot') || (() => { const e = document.createElement('div'); e.id = '__dot'; e.style.cssText = 'position:fixed;width:34px;height:34px;margin:-17px;border-radius:50%;background:rgba(255,255,255,.55);border:3px solid rgba(80,60,140,.8);pointer-events:none;z-index:9;display:none'; document.body.append(e); return e })(); d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.display = type === 'pointerup' ? 'none' : 'block' }, { type, id, x, y });
  g.down = (x, y, id = 1) => pev('pointerdown', id, x, y); g.move = (x, y, id = 1) => pev('pointermove', id, x, y); g.up = (x, y, id = 1) => pev('pointerup', id, x, y);
  g.tap = async (x, y, hold = .1, id = 1) => { await g.down(x, y, id); await g.step(hold); await g.up(x, y, id) };
  // pts=[[x,y],...] を dur 秒でなぞる。end=false なら離さない
  g.drag = async (pts, dur = 1, { id = 1, end = true, hold = 0 } = {}) => { await g.down(pts[0][0], pts[0][1], id); const N = Math.max(2, Math.round(dur * fps)); let L = [0]; for (let i = 1; i < pts.length; i++)L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const T = L[L.length - 1] || 1; for (let i = 1; i <= N; i++) { const s = i / N * T; let k = 1; while (k < pts.length - 1 && L[k] < s) k++; const f = (s - L[k - 1]) / ((L[k] - L[k - 1]) || 1); await g.move(pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * f, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * f, id); await g.step(dur / N) } if (hold) await g.step(hold); const e = pts[pts.length - 1]; if (end) await g.up(e[0], e[1], id); return e };
  // 雲の画面位置。kind: 0わた 1雨 2雪 / 'any'。中央に近いもの優先
  g.clouds = () => page.evaluate(() => { camera(); return __game.state().clouds.map(c => ({ ...c, px: c.s[0], py: c.s[1] })) });
  g.cloud = async kind => { const cs = (await g.clouds()).filter(c => c.px > w * .12 && c.px < w * .88); const a = cs.filter(c => kind === 'any' || c.q[kind] === Math.max(...c.q)); return (a.length ? a : cs).sort((p, q) => Math.abs(p.px - w / 2) - Math.abs(q.px - w / 2))[0] };
  g.state = () => page.evaluate(() => __game.state());
  g.ev = (f, a) => page.evaluate(f, a);
  g.sheet = (name, every = 5, cols = 4, tw = 480, from = 0, to = 1e9) => { const L = g.frames.filter((_, i) => i >= from && i < to && (i - from) % every === 0); const p = path.join(out, name + '.jpg'); spawnSync('montage', [...L, '-tile', cols + 'x', '-geometry', tw + 'x+4+4', '-background', '#222', '-quality', '86', p]); return p };
  g.mp4 = name => { const p = path.join(out, name + '.mp4'); const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(out, 'frames', 'f%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '22', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', p]); if (r.status) console.error(String(r.stderr)); return p };
  g.close = async (o = {}) => { fs.writeFileSync(path.join(out, 'log.json'), JSON.stringify({ errors: log.errors, net: log.net, series: g.series }, null, 0)); if (!o.keepFrames) fs.rmSync(path.join(out, 'frames'), { recursive: true, force: true }); await browser.close() };
  return g;
}
module.exports = { open, sleep };
