// 問い3: 粒子と物理の物体を同時に大量に出したときの上限。 計測の中身は src/bench_limit.js、ここは起動・くり返し・保存・まとめだけ
//   node test/q3.mjs             全部（下の PARTS を1本ずつ。各1分以内）→ results/q3.json と results/q3.md まで作る
//   node test/q3.mjs <分割名>    1本だけ。例: node test/q3.mjs fast-rain
//   node test/q3.mjs report      測り直さず results/q3-*.json から q3.json と q3.md を作り直す
//   DRAFT=1 node test/q3.mjs …   動作確認。静かになるのを待たずに走り、結果は dev/q3/ へ（正式な results/ は触らない）
// 分割: fast=CPUそのまま／slow=CPUを4倍遅く。sleep・rain・shake=物体の状態ごとの格子、bodies=物体だけ
//       game=本物のゲームに粒子を足す、paint=画素塗りの参考（GPUなし）、area=塗る面積の計算（時間は測らない）
// 時間計測は QUIET=1 tools/slot.sh で自分を包み直し、他の重い処理が止まっている間だけ走る。混んでいた回は捨てて測り直す
import { spawnSync } from 'child_process'; import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs'; import { createServer } from 'http'; import { extname } from 'path'; import { createRequire } from 'module';
import { GL_ARGS } from '../tools/page.mjs'; import { Flow, coverage, quant, crossing, BODIES, STATES } from '../src/bench_limit.js'; import { Particles, STRIDE } from '../src/particles.js'; import { rng } from './util.mjs';
const root = new URL('..', import.meta.url).pathname, self = new URL(import.meta.url).pathname, draft = !!process.env.DRAFT, dir = root + (draft ? 'dev/q3/' : 'results/'), out = p => `${dir}q3-${p}.json`; if (draft) mkdirSync(dir, { recursive: true });
const PARTS = ['area', 'fast-sleep', 'fast-rain', 'fast-shake', 'slow-sleep', 'slow-rain', 'slow-shake', 'fast-bodies', 'slow-bodies', 'game', 'paint'];
const GRID = [0, 1000, 3000, 6000, 12000, 20000, 40000], MORE = [...GRID, 80000, 160000], NB = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000], REPS = 3;
const VIEW = { x0: -847, x1: 847, y0: -64, y1: 1206 };    // 満杯時に見える世界（1366×1024 の画面、高さ1270）
const what = process.argv[2], f2 = v => +(+v).toPrecision(4), load = () => readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).map(Number);
const cpu = () => { const v = readFileSync('/proc/stat', 'utf8').split('\n')[0].trim().split(/\s+/).slice(1).map(Number); return { steal: v[7] || 0, all: v.slice(0, 8).reduce((a, b) => a + b, 0) }; };

if (!what) {
  const t = Date.now(), bad = []; for (const p of PARTS) if (spawnSync(process.execPath, [self, p], { stdio: 'inherit' }).status) bad.push(p);
  report(); console.log(`全部で ${((Date.now() - t) / 1000).toFixed(0)}秒`); if (bad.length) { console.error('失敗: ' + bad.join(' / ')); process.exit(1); }
} else if (what === 'report') report();
else if (!PARTS.includes(what)) { console.error('分割名: ' + PARTS.join(' / ') + ' / report'); process.exit(1); }
else if (what === 'area') await area();
else if (!process.env.Q3_IN) { const env = { ...process.env, Q3_IN: '1' }; if (draft) delete env.QUIET; else env.QUIET = '1'; process.exit(spawnSync(root + 'tools/slot.sh', [process.execPath, self, what], { stdio: 'inherit', env }).status ?? 1); }
else await one(what);

// 5µs刻みの時計を使うため、ページを隔離する見出し（COOP/COEP）付きで配る
async function browser(path) {
  const MIME = { '.js': 'text/javascript', '.html': 'text/html; charset=utf-8' }, head = t => ({ 'content-type': t, 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' });
  const s = createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/limit') { r.writeHead(200, head(MIME['.html'])); return r.end('<!doctype html><html lang="ja"><meta charset="utf-8"><body><script type="module" src="/src/bench_limit.js"></script></body></html>'); }
    if (u === '/game') { r.writeHead(200, head(MIME['.html'])); return r.end('<!doctype html><html lang="ja"><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden}canvas{position:fixed;inset:0}</style><canvas id="c"></canvas><script type="module" src="/src/main.js"></script></html>'); }
    if (!existsSync(root + u) || !extname(u)) { r.writeHead(404); return r.end(); } r.writeHead(200, head(MIME[extname(u)] || 'application/octet-stream')); r.end(readFileSync(root + u)); });
  await new Promise(k => s.listen(0, '127.0.0.1', k)); const { chromium } = createRequire(import.meta.url)('playwright'), b = await chromium.launch({ args: GL_ARGS }), c = await b.newContext({ viewport: { width: 1366, height: 1024 }, deviceScaleFactor: 1 }), p = await c.newPage(), errors = [];
  p.on('pageerror', e => errors.push(String(e.stack || e))); p.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push(m.text()); });
  await p.goto(`http://127.0.0.1:${s.address().port}${path}`); const cdp = await c.newCDPSession(p);
  return { p, errors, slow: rate => cdp.send('Emulation.setCPUThrottlingRate', { rate }), version: b.version(), close: async () => { await b.close(); s.close(); } };
}
function shuffle(a, R) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

async function one(name) {
  const t0 = Date.now(), l0 = load(), c0 = cpu(), [speed, st] = name.split('-'), slow = speed === 'slow', b = await browser(name === 'game' ? '/game' : '/limit'), { p } = b; let cells = [], extra = {}, dropped = 0;
  if (name === 'game') cells = await game(p, b, extra);
  else if (name === 'paint') cells = await p.evaluate(() => { const L = __limit, r = window.rig = new L.Rig(document.createElement('canvas'), { vw: 1366, vh: 1024 }); r.back = L.backdrop(r.draw); const o = [];
    for (const m of [0, 1000, 3000, 6000, 12000]) { const F = m ? r.flow(m) : null, v = []; r.pile.use(600, 'rain'); for (let i = 0; i < 9; i++) { const a = performance.now(); r.frame(F); r.sync(); if (i > 1) v.push(performance.now() - a); } o.push({ n: 600, m, med: L.quant(v, 0.5), max: Math.max(...v) }); } return o; });
  else {
    const plan = st === 'bodies' ? NB.flatMap(n => ['rain', 'shake'].map(s => [n, s, 0])) : (slow ? GRID : MORE).flatMap(m => (st === 'sleep' ? BODIES : BODIES.filter(n => n)).map(n => [n, st, m]));
    await p.evaluate(plan => { const L = __limit, r = window.rig = new L.Rig(document.createElement('canvas'), { cap: 160000 }); r.light = true; L.probe(60);
      for (const [n, s, m] of plan) { if (n) r.pile.build(n, s); if (m) r.flow(m); } for (const m of [1000, 40000]) for (const s of ['shake', 'rain']) r.cell(300, s, m, { frames: 60, budget: 300 }); }, plan);   // 山づくり・粒子の準備・暖機（計測の外）
    if (slow) await b.slow(4); const ref = await p.evaluate(() => __limit.probe(25)), R = rng(5), got = new Map(plan.map(q => [q.join(), []])), lim = slow ? 1.4 : 1.25; let queue = Array.from({ length: REPS }, () => shuffle(plan, R)).flat(), tries = 0;
    while (queue.length) { const q = queue.shift(), r = await p.evaluate(([n, s, m, o]) => { const L = __limit, a = L.probe(), c = rig.cell(n, s, m, o), z = L.probe(); return { ...c, busy: Math.max(a, z) }; }, [...q, slow ? { frames: 60, min: 24, budget: 420, skip: 6 } : { frames: 90, min: 36, budget: 260, skip: 8 }]);
      if (r.busy > ref * lim && tries < plan.length) { tries++; dropped++; queue.push(q); continue; } got.get(q.join()).push(r); }   // 前後の「決まった計算」が遅い回は、混んでいたとみなして捨てる
    extra.ref = ref; extra.clock = await p.evaluate(() => { let m = 1; for (let i = 0; i < 2000; i++) { const a = performance.now(); let b = a; while (b === a) b = performance.now(); m = Math.min(m, b - a); } return m; });
    for (const [n, s, m] of plan) { const g = got.get([n, s, m].join()), md = k => quant(g.map(q => q[k]), 0.5), c = { n, state: s, m, reps: g.length, frames: g.reduce((a, q) => a + q.frames, 0), awake: md('awake'), solved: md('solved'), drawn: md('drawn'), p95: md('all95'), lo: Math.min(...g.map(q => q.all95)), hi: Math.max(...g.map(q => q.all95)), med: md('all'), mean: md('mean') }; for (const k of ['phys', 'part', 'body', 'pdraw']) { c[k] = md(k); c[k + 95] = md(k + 95); } cells.push(c); }
  }
  const c1 = cpu(), info = { part: name, draft, at: new Date(t0 + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ') + ' JST', sec: (Date.now() - t0) / 1000, loadBefore: l0, loadAfter: load(), steal: (c1.steal - c0.steal) / (c1.all - c0.all), dropped, chromium: b.version, ...extra };
  await b.close(); if (b.errors.length) { console.error('ページの誤り:\n' + b.errors.join('\n')); process.exit(1); }
  writeFileSync(out(name), JSON.stringify({ info, cells }, (k, v) => typeof v === 'number' ? f2(v) : v, 1)); console.log(`[${name}] ${info.sec.toFixed(0)}秒 負荷 ${l0[0]}→${info.loadAfter[0]} 捨てた回 ${dropped}`);
  if (process.env.SHOW) for (const c of cells) if (name === 'paint' || name === 'game' || [0, 600, 1000].includes(c.n)) console.log('  ' + JSON.stringify(c, (k, v) => typeof v === 'number' ? f2(v) : v).slice(0, 330));
}

// 本物のゲーム（満杯の手前、降らせ続けている最中）に、本物の演出の粒子を足して1コマを測る
async function game(p, b, extra) {
  await p.waitForFunction(() => window.__game?.ready, null, { timeout: 30000 });
  await p.evaluate(() => { const G = __game, gl = G.view.draw.gl, d = gl.drawArraysInstanced.bind(gl); G.freeze(true); gl.drawArraysInstanced = (a, q, c, n) => d(a, q, c, Math.min(n, 1)); G.goStage(3); G.spawn(130); const px = new Uint8Array(4);
    const names = ['burst', 'tail', 'fw', 'petal', 'moon', 'conf', 'fwin', 'fwdot', 'willow', 'spiral', 'glint', 'lamp', 'bead'].map(n => 'fx.' + n).filter(n => G.P.kinds.has(n)); let c = 0;
    window.fillUp = want => { let g = 0; while (G.P.count < want && g++ < 900) { const n = names[c++ % names.length]; G.P.emit(n, ((c * 197) % 1200) - 600, (c * 331) % 1100, { n: 12, color: c % 6 }); } };
    window.run = (want, frames) => { const v = [], s = [], w = [], ps = [];
      for (let i = 0; i < frames + 20; i++) { G.pour(Math.sin(i * 0.05) * 480, true); const t0 = performance.now(); fillUp(want); G.step(1); const t1 = performance.now(); G.draw(); const t2 = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i >= 20) { v.push(t2 - t0); s.push(t1 - t0); w.push(t2 - t1); ps.push(G.P.count); } }
      const P = (a, k) => a.sort((x, y) => x - y)[Math.floor((a.length - 1) * k)], z = G.state(); return { p95: P(v, 0.95), med: P(v, 0.5), step95: P(s, 0.95), draw95: P(w, 0.95), alive: P(ps, 0.5), count: z.count, awake: z.awake, phase: z.phase }; }; });
  const cells = []; extra.start = await p.evaluate(() => __game.state()); await p.evaluate(() => run(6000, 60));
  for (const slow of [1, 4]) { await b.slow(slow); for (const want of [0, 1200, 3500, 6000]) { const g = []; for (let r = 0; r < REPS; r++) {   // 毎回560個に減らしてから、降らせながら測る（満杯の祝いに入らないように）
      await p.evaluate(() => { const g = __game.g, w = g.world; let k = 0; while (g.count > 560 && k++ < 200) { let hi = -1; for (let q = 0; q < w.n; q++) { const i = w.list[q]; if (i !== g.friend && (hi < 0 || w.y[i] > w.y[hi])) hi = i; } g._gone(hi); } __game.P.clear(); });
      g.push(await p.evaluate(([w, f]) => run(w, f), [want, slow > 1 ? 60 : 90])); }
    const md = k => quant(g.map(q => q[k]), 0.5); cells.push({ slow, want, alive: md('alive'), count: md('count'), awake: md('awake'), phase: g[0].phase, p95: md('p95'), lo: Math.min(...g.map(q => q.p95)), hi: Math.max(...g.map(q => q.p95)), med: md('med'), step95: md('step95'), draw95: md('draw95') }); } }
  return cells;
}

// 塗る面積。計測の混ぜ方と、本物の演出（src/fx.js）の両方で、粒の四角が画面の何倍になるか
async function area() {
  const buf = new Float32Array(40000 * STRIDE), avg = (v, k) => v.reduce((s, q) => s + q[k], 0) / v.length, size = [0.1, 0.5, 0.9, 0.99]; let mixSize = [];
  const mix = GRID.slice(1).map(m => { const F = new Flow(m), v = []; F.set(m); for (let s = 0; s < 420; s++) { F.step(); if (s >= 240 && s % 20 === 0) v.push(coverage(F.P, buf, VIEW)); } if (m === 6000) { const n = F.P.write(buf), d = []; for (let i = 0; i < n; i++) d.push(buf[i * STRIDE + 2]); mixSize = size.map(q => quant(d, q)); } return { m, k: avg(v, 'k'), big: avg(v, 'big'), per: avg(v, 'per') }; });
  const real = [];
  try {
    const { makeFx } = await import('../src/fx.js'), go = (name, steps, f) => { const R = rng(9), P = new Particles({ cap: 6000, R }), fx = makeFx(P, R), v = [], d = [], V = { ...VIEW };
      for (let s = 0; s < steps; s++) { f(fx, s, R); fx.ambient(name === '虹の段階' ? 1 : 3, V); P.step(); const c = coverage(P, buf, V); v.push(c); if (s % 10 === 0) for (let i = 0; i < c.n; i++) d.push(buf[i * STRIDE + 2]); }
      const n = v.map(q => q.n), k = v.map(q => q.k), tot = avg(v, 'k') || 1e-9; real.push({ name, nMed: quant(n, 0.5), nMax: Math.max(...n), kMed: quant(k, 0.5), k95: quant(k, 0.95), kMax: Math.max(...k), per: tot * 1694 * 1270 / Math.max(1, avg(v, 'n')), bigShare: avg(v, 'big') / tot, dropped: P.dropped, size: size.map(q => quant(d, q)) }); };
    go('ふだん（降らせる）', 900, (fx, s, R) => { fx.pour(Math.sin(s / 30) * 480, 1050, s / 72 % 6 | 0); if (s % 6 === 0) fx.land(Math.sin(s / 30) * 480, 780, 9 + R() * 6, s % 6); if (s % 9 === 0) fx.wake(Math.sin(s / 30) * 480, 770, s % 6, 0); });
    go('連鎖30個', 420, (fx, s, R) => { if (s < 180 && s % 6 === 0) { const x = (R() - 0.5) * 700, y = 300 + R() * 450; fx.wake(x, y, 2, s / 6); fx.wisp(x, y, 2, 0, 1090); } if (s === 186) fx.chainEnd(0, 500, 30); });
    go('虹の段階', 420, (fx, s) => { if (s === 5) fx.stage(1, -620, 620, 338); });
    go('満杯の祝い', 600, (fx, s) => fx.finale(s / 60));
  } catch (e) { console.error('fx.js の実測を飛ばしました: ' + e.message); }
  const r = [20.5, 25.5, 25.5, 40], share = [0.5, 0.26, 0.21, 0.03], one = r.reduce((s, r, i) => s + share[i] * (2 * r * 1.18) ** 2, 0), body = [300, 600, 900].map(n => ({ n, k: n * one * 3 / (1694 * 1270) }));  // 物体：影・本体・光のにじみの3回。四角は輪郭より2割弱大きい
  writeFileSync(out('area'), JSON.stringify({ info: { part: 'area', draft }, mix, mixSize, real, body }, (k, v) => typeof v === 'number' ? f2(v) : v, 1)); console.log('[area] ' + mix.map(q => `${q.m}個 ${f2(q.k)}倍`).join('、')); if (process.env.SHOW) for (const r of real) console.log('  ' + JSON.stringify(r, (k, v) => typeof v === 'number' ? f2(v) : v));
}

function report() { console.log('report は後で'); }
