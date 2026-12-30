// スモークテスト。 node core/smoke.mjs --game m09 [--suite live,script,monkey,map,screens,lost,soak] [--mutant id] [--out results/smoke-m09.json]
// 終了コード： 0 = 合格 ／ 1 = 破綻あり ／ 2 = 道具の側の問題
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadGame, openGame, closeBrowser, pool, argv } from './run.mjs';
const OPS = join(ROOT, 'core/ops.js');

const SCREENS = [['iPad 横 11型', 1194, 834, 1], ['iPad 横 12.9型', 1366, 1024, 1], ['iPad 横 旧10.2型', 1080, 810, 1], ['iPad 横・Safari の枠つき', 1194, 715, 1], ['iPad 縦', 834, 1194, 1], ['iPad 画面2分割', 590, 834, 1], ['iPad 画面3分の1', 375, 834, 1], ['iPhone 横', 844, 390, 0], ['iPhone 縦', 390, 844, 0], ['パソコン', 1920, 1080, 0]];
const fromPage = async (o, r = {}) => { const e = await o.page.evaluate(() => window.__K.T.errors).catch(() => []); return Object.assign(r, { errors: e, net: o.net, crash: o.crash }); };
const troubles = r => [...(r.errors || []).map(e => ({ id: `${e.kind}（${e.phase}の段階）`, detail: e.msg.split('\n').slice(0, 3).join(' | '), n: e.n })), ...(r.net || []).map(d => ({ id: '通信', detail: d })), ...(r.crash || []).filter(c => !/pageerror/.test(c)).map(d => ({ id: '停止', detail: d }))];

// ── 1. 実物のまま動かす：本物の時計・本物の描画・ブラウザ本来のタッチ ──
async function live(game, opt) {
  const o = await openGame(game, Object.assign({ cfg: { seed: 1, clock: 'real', gl: 'real', audio: 'on' }, viewport: opt.small || { width: 597, height: 417 }, inject: [OPS] }, opt.open)), out = [];
  const snap = () => o.page.evaluate(() => { const K = window.__K, p = K.pixels(64); let m = 0, v = 0; if (p) { const L = []; for (let i = 0; i < p.length; i += 4) L.push(p[i] * .3 + p[i + 1] * .6 + p[i + 2] * .1); m = L.reduce((a, b) => a + b, 0) / L.length; v = Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length); } return { frames: K.T.frames, state: window.__ADAPTER.state(), px: p ? [...p] : null, mean: m, sd: v, gl: K.gls.map(g => g.isContextLost() ? 'lost' : g.getError()) }; });
  const phase = p => o.page.evaluate(p => { window.__K.T.phase = p; }, p);
  const ok = await o.page.evaluate(() => window.__K.boot()); if (!ok) { out.push({ id: '起動しない', detail: '制限時間内に準備が終わらない' }); const r = await fromPage(o); await o.close(); return { found: [...out, ...troubles(r)] }; }
  await phase('放置'); const a = await snap(); await o.page.waitForTimeout(opt.idle || 6000); const b = await snap();
  if (b.frames - a.frames < 3) out.push({ id: '画面が止まっている（放置）', detail: `6秒で ${b.frames - a.frames} コマ` }); if (!(b.state.t > a.state.t)) out.push({ id: 'ゲームの時間が進まない（放置）', detail: `${a.state.t} → ${b.state.t}` });
  if (!b.px || b.sd < 4) out.push({ id: '画面が一色', detail: `明るさの平均 ${b.mean.toFixed(1)}、ばらつき ${b.sd.toFixed(1)}` });
  await phase('入力'); const cdp = await o.ctx.newCDPSession(o.page), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const vp = o.page.viewportSize(), rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })(), t0 = Date.now(); let n = 0; const f0 = await o.page.evaluate(() => window.__ADAPTER.feedback());
  while (Date.now() - t0 < (opt.input || 14000)) { const things = await o.page.evaluate(() => { const A = window.__ADAPTER; return A.things().map(t => A.find(t)).filter(Boolean).map(p => [p.x, p.y]); }); const p = n % 2 && things.length ? things[(n >> 1) % things.length] : [rnd() * vp.width, rnd() * vp.height]; await touch('touchStart', [p]); await o.page.waitForTimeout(60); if (n % 3 === 0) for (let i = 1; i <= 5; i++) { await touch('touchMove', [[Math.min(vp.width - 2, p[0] + i * 14), Math.max(2, p[1] - i * 6)]]); await o.page.waitForTimeout(30); } await touch('touchEnd', []); await o.page.waitForTimeout(120); n++; }
  const c = await snap(), f1 = await o.page.evaluate(() => window.__ADAPTER.feedback()), auto = opt.autoKinds || []; const got = Object.keys(f1).filter(k => !auto.includes(k)).reduce((s, k) => s + (f1[k] - (f0[k] || 0)), 0);
  if (c.frames - b.frames < 5) out.push({ id: '画面が止まっている（入力）', detail: `${c.frames - b.frames} コマ` }); if (!(c.state.t > b.state.t)) out.push({ id: 'ゲームの時間が進まない（入力）', detail: `${b.state.t} → ${c.state.t}` }); if (got === 0) out.push({ id: '本物のタッチに無反応', detail: `${n} 回さわって返事が 0 回` }); if (c.sd < 4) out.push({ id: '画面が一色（入力後）', detail: `ばらつき ${c.sd.toFixed(1)}` });
  if (c.px && a.px) { let d = 0; for (let i = 0; i < c.px.length; i++) d += Math.abs(c.px[i] - a.px[i]); if (d / c.px.length < .3) out.push({ id: '画面が変わらない', detail: `平均の差 ${(d / c.px.length).toFixed(2)}` }); }
  for (const s of [a, b, c]) for (const g of s.gl) if (g) out.push({ id: 'WebGL エラー', detail: String(g) });
  const r = await fromPage(o); await o.close(); return { found: [...out, ...troubles(r)], info: { touches: n, answers: got, frames: [a.frames, b.frames, c.frames], state: c.state } };
}

// ── 2. 決められた操作列：同じ種の「何もしない回」とくらべる ──
async function script(game, S, opt) {
  const jobs = []; for (const c of S.cases) for (const idle of [false, true]) jobs.push({ c, idle });
  const run = async ({ c, idle }) => {
    const o = await openGame(game, Object.assign({ cfg: { seed: 1 }, inject: [OPS] }, opt.open));
    const r = await o.page.evaluate(async ({ c, idle }) => {
      const K = window.__K, O = window.__OPS, A = window.__ADAPTER; if (c.early) { K.T.phase = '起動前の入力'; for (const [u, v] of c.early) { K.guard(() => K.hand.press(9, u * innerWidth, v * innerHeight)); K.guard(() => K.hand.lift(9)); } K.T.phase = 'load'; }
      if (!await K.boot()) return { dead: true }; const w = O.watcher(); await O.play([{ wait: c.warm || .02 }], { watch: w });
      let ops = c.ops; if (c.control === 'ops-without-last') { await O.play(ops.slice(0, -1), { watch: w }); ops = ops.slice(-1); }
      K.T.phase = '操作'; const s0 = A.state(), f0 = A.feedback(); const n = idle ? c.frames : await O.play(ops, { watch: w }); if (idle) await O.play([], { idle: true, frames: n, watch: w }); await O.play([{ wait: c.after || .5 }], { watch: w });
      return { n, d: O.diff(s0, A.state()), f: O.diff(f0, A.feedback()), print: K.hash(A.print()), found: w.found, missed: [...O.missed] };
    }, { c, idle }); const t = await fromPage(o, r); await o.close(); return t;
  };
  const first = await pool(jobs.filter(j => !j.idle), opt.par, run); const second = await pool(jobs.filter(j => j.idle), opt.par, (j, i) => { j.c = Object.assign({}, j.c, { frames: first[i].n || 1, early: undefined }); return run(j); });
  return S.cases.map((c, i) => {
    const a = first[i], b = second[i], bad = [...troubles(a), ...(a.found || [])]; if (a.failed || a.dead) return { name: c.name, bad: [{ id: '最後まで動かない', detail: a.failed || '起動しない' }] }; for (const m of a.missed || []) bad.push({ id: '触るはずの物が見つからない', detail: m });
    for (const [k, v] of Object.entries(c.more || {})) { const g = (a.d[k] || 0) - (b.d[k] || 0); if (g < v) bad.push({ id: `効き目が足りない: ${k}`, detail: `何もしない回との差 ${g}（${v} 以上のはず）` }); }
    for (const k of c.back || []) if (!((a.f[k] || 0) > (b.f[k] || 0))) bad.push({ id: '無反応', detail: `「${k}」の返事が、何もしない回より多くない（${a.f[k] || 0} 対 ${b.f[k] || 0}）` });
    if (!c.still && (c.differ || !c.more && !c.back) && a.print === b.print) bad.push({ id: '無反応', detail: '最後の状態が、何もしない回と完全に同じ' });
    return { name: c.name, bad, got: { 増えた数: a.d, 返事: a.f } };
  });
}

// ── 3. でたらめな操作：約束が破れないかを見張り、破れたら操作列を短くして再現手順を作る ──
async function monkey(game, S, opt) {
  const make = seed => { let s = seed * 48271 % 2147483647 || 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647, things = [...(S.keyThings || []), ...(S.monkeyThings || ['bubble', 'bubble:2', 'sky', 'hero'])], spot = () => r() < .45 ? things[r() * things.length | 0] : [r(), r()], one = () => { const q = r(); if (q < .32) return { tap: spot(), times: 1 + (r() * 4 | 0) }; if (q < .52) return { hold: spot(), sec: .3 + r() * 3, end: r() < .15 ? 'pointercancel' : undefined }; if (q < .82) return { drag: [spot(), [r(), r()], [r(), r()], [r(), r()]].slice(0, 2 + (r() * 3 | 0)), sec: .15 + r() * 3, end: r() < .1 ? 'pointercancel' : undefined }; if (q < .90) return { mash: 6 + r() * 8, sec: 1 + r() * 4 }; return { wait: .2 + r() * 3 }; };
    const ops = []; let len = 0; const cost = o => o.wait || o.sec && !o.tap || .25 * (o.times || 1); while (len < (opt.sec || 120)) { const q = r(); let o; if (q < .22) { o = { together: Array.from({ length: 2 + (r() * 3 | 0) }, () => [{ wait: r() * .6 }, one(), one()]) }; len += 3; } else if (q < .25) { o = { hold: spot(), sec: .4, end: 'none' }; ops.push(o); o = { hide: 1 + r() * 60 }; len += .5; } else { o = one(); len += cost(o); } ops.push(o); } return ops; };
  const trial = async (seed, ops) => { const o = await openGame(game, Object.assign({ cfg: { seed }, inject: [OPS] }, opt.open)); const r = await o.page.evaluate(async ({ ops, seed }) => { const K = window.__K, O = window.__OPS; if (!await K.boot()) return { dead: true }; K.T.phase = '操作'; const w = O.watcher(); await O.play(ops, { seed, watch: w }); K.hand.liftAll(); await O.play([{ wait: 4 }], { watch: w }); return { found: w.found, max: w.max, state: window.__ADAPTER.state() }; }, { ops, seed }); const t = await fromPage(o, r); await o.close(); return Object.assign(t, { all: [...troubles(t), ...(t.found || []), ...(t.dead ? [{ id: '起動しない' }] : [])] }); };
  const seeds = Array.from({ length: opt.seeds || 24 }, (_, i) => 1000 + i), res = await pool(seeds, opt.par, s => trial(s, make(s))), found = new Map();
  res.forEach((r, i) => { if (r.failed) r.all = [{ id: '道具の問題', detail: r.failed }]; for (const f of r.all) { const e = found.get(f.id) || { id: f.id, detail: f.detail, runs: [] }; e.runs.push(seeds[i]); found.set(f.id, e); } });
  if (!opt.noShrink) for (const e of found.values()) { // 再現手順を短くする（半分ずつ捨てて、まだ起きるなら捨てたままにする）
    const seed = e.runs[0]; let ops = make(seed), k = 2, tries = 0; const still = async q => { tries++; const r = await trial(seed, q); return (r.all || []).some(f => f.id === e.id); };
    while (ops.length > 1 && tries < 60) { const size = Math.ceil(ops.length / k), cuts = []; for (let i = 0; i < ops.length; i += size) cuts.push(ops.filter((_, j) => j < i || j >= i + size)); const oks = await pool(cuts, opt.par, still), hit = oks.findIndex(v => v === true); if (hit >= 0) { ops = cuts[hit]; k = Math.max(2, k - 1); } else if (size === 1) break; else k = Math.min(ops.length, k * 2); }
    e.repro = { seed, ops, tries, from: make(seed).length };
  }
  return { runs: seeds.length, secEach: opt.sec || 120, found: [...found.values()], max: res.reduce((m, r) => { for (const k in r.max || {}) m[k] = Math.max(m[k] || 0, r.max[k]); return m; }, {}) };
}

// ── 4. 返事の地図：いろいろな場面で、画面を格子に区切ってぜんぶ触る ──
async function map(game, S, opt) {
  const nx = 12, ny = 8, per = 8, cells = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) cells.push([i, j]); const jobs = []; for (const m of S.moments) for (let k = 0; k < cells.length; k += per) jobs.push({ m, set: cells.filter((_, q) => q % (cells.length / per) === k / per) });
  const res = await pool(jobs, opt.par, async ({ m, set }) => { const o = await openGame(game, Object.assign({ cfg: { seed: 1 }, inject: [OPS] }, opt.open)); const r = await o.page.evaluate(async ({ m, set, nx, ny, auto }) => { const K = window.__K, O = window.__OPS, A = window.__ADAPTER; await K.boot(); await O.play([{ until: m.until, max: 240 }]); const out = []; const sum = f => Object.keys(f).filter(k => !auto.includes(k)).reduce((s, k) => s + f[k], 0);
    for (const [i, j] of set) { const x = (i + .5) / nx * innerWidth, y = (j + .5) / ny * innerHeight, kind = A.what ? A.what(x, y) : '', a = sum(A.feedback()); K.hand.press(1, x, y); let d = sum(A.feedback()) - a; await K.frame(); d = Math.max(d, sum(A.feedback()) - a); for (let q = 0; q < 4; q++) await K.frame(); K.hand.lift(1); for (let q = 0; q < 9; q++) await K.frame(); out.push({ i, j, kind, d }); } return { out }; }, { m, set, nx, ny, auto: S.autoKinds || [] }); const t = await fromPage(o, r); await o.close(); return t; });
  return S.moments.map(m => { const R = jobs.map((j, i) => j.m === m ? res[i] : null).filter(Boolean), c = R.flatMap(r => r.out || []); return { name: m.name, touched: c.length, silent: c.filter(q => q.d <= 0), kinds: c.reduce((o, q) => (o[q.kind] = (o[q.kind] || 0) + 1, o), {}), bad: R.flatMap(r => r.failed ? [{ id: '最後まで動かない', detail: r.failed }] : troubles(r)), cells: c }; });
}

// ── 5. 画面の大きさ：大事な物が画面の中にあり、指で触れる大きさか ──
async function screens(game, S, opt) {
  return (await pool(SCREENS, opt.par, async ([name, width, height, must]) => { const o = await openGame(game, Object.assign({ cfg: { seed: 1 }, viewport: { width, height }, inject: [OPS] }, opt.open)); const r = await o.page.evaluate(async things => { const K = window.__K, O = window.__OPS, A = window.__ADAPTER; await K.boot(); await O.play([{ wait: 3 }]); const out = {}; for (const t of things) { const p = A.find(t, K.mulberry(5)); if (!p) { out[t] = null; continue; } const k = A.what(p.x, p.y); let n = 0; const g = 4; for (let dx = -120; dx <= 120; dx += g) for (let dy = -120; dy <= 120; dy += g) { const x = p.x + dx, y = p.y + dy; if (x >= 0 && y >= 0 && x < innerWidth && y < innerHeight && A.what(x, y) === k) n += g * g; } out[t] = Math.round(Math.sqrt(n)); } return { out }; }, S.keyThings || []); const t = await fromPage(o, r); await o.close(); return Object.assign(t, { name, width, height, must }); })).map(r => ({ name: r.name, must: !!r.must, size: `${r.width}×${r.height}`, touch: r.out, bad: [...(r.failed ? [{ id: '最後まで動かない', detail: r.failed }] : troubles(r)), ...Object.entries(r.out || {}).filter(([, v]) => v === null || v < 44).map(([k, v]) => ({ id: '指で触りにくい', detail: `${k}: ${v === null ? '画面に無い' : v + 'px 四方ぶん（目安 44px）'}` }))] }));
}

// ── 6. 描画が止められたとき（WebGL の消失）：続きから遊べるか。画面の向きが変わったとき ──
async function lost(game, S, opt) {
  const one = async (name, before) => { const o = await openGame(game, Object.assign({ cfg: { seed: 1, gl: 'off' }, inject: [OPS] }, opt.open)); const bad = [];
    const a = await o.page.evaluate(async before => { const K = window.__K, O = window.__OPS, A = window.__ADAPTER; await K.boot(); K.T.phase = '操作'; await O.play(before); K.T.phase = '描画の消失'; const s = A.state(); const c = document.querySelector('canvas'); c.dispatchEvent(new Event('webglcontextlost', { cancelable: true })); return s; }, before);
    const nav = o.page.waitForNavigation({ timeout: 15000 }).then(() => true, () => false); o.page.evaluate(async () => { for (let i = 0; i < 120; i++) await window.__K.frame(); }).catch(() => { }); const again = await nav; let b = null, w = [];
    if (!again) bad.push({ id: '描画が消えたあと、もどらない', detail: '読み直しが起きない' }); else { const r = await o.page.evaluate(async () => { const K = window.__K, O = window.__OPS, A = window.__ADAPTER; await K.boot(); const s = A.state(), w = O.watcher(); await O.play([{ wait: 25 }], { watch: w }); return { s, w: w.found }; }); b = r.s; w = r.w; for (const k of S.keep || game.keep || []) if (b[k] < a[k]) bad.push({ id: `引きつがれない: ${k}`, detail: `${a[k]} → ${b[k]}` }); }
    const t = await fromPage(o); await o.close(); return { name, bad: [...bad, ...w, ...troubles(t)], before: a, after: b }; };
  const turn = async () => { const o = await openGame(game, Object.assign({ cfg: { seed: 1 }, inject: [OPS] }, opt.open)); const w = await (async () => { await o.page.evaluate(async () => { await window.__K.boot(); window.__W = window.__OPS.watcher(); await window.__OPS.play([{ wait: 15 }, { hold: 'bubble', sec: .5, end: 'none' }], { watch: window.__W }); }); for (const [w, h] of [[834, 1194], [1194, 834], [590, 834], [1194, 834]]) { await o.page.setViewportSize({ width: w, height: h }); await o.page.evaluate(async () => { window.__K.T.phase = '画面の向き'; await window.__OPS.play([{ wait: 2.5 }], { watch: window.__W }); }); } return o.page.evaluate(async () => { window.__K.hand.liftAll(); await window.__OPS.play([{ wait: 8 }], { watch: window.__W }); return window.__W.found; }); })(); const t = await fromPage(o); await o.close(); return { name: '玉をつかんだまま、画面の向きを4回変える', bad: [...w, ...troubles(t)] }; };
  const L = (S.lost || [{ name: 'ふつうの庭で', before: [{ wait: 20 }] }]); return [...await pool(L, opt.par, l => one('描画の消失：' + l.name, l.before)), await turn()];
}

// ── 7. 長時間 ──
async function soak(game, S, opt) {
  const kinds = [['放置', [{ wait: 0 }]], ['連打', [{ mash: 5, sec: 20 }]], ['いろいろ', S.soakOps || [{ hold: 'straw', sec: 2 }, { drag: ['bubble', [.3, .3], [.7, .4]], sec: 3 }, { tap: 'sky', times: 3 }, { wait: 2 }]]], min = opt.minutes || 30;
  return pool(kinds, opt.par, async ([name, ops]) => { const o = await openGame(game, Object.assign({ cfg: { seed: 5 }, inject: [OPS] }, opt.open)); const r = await o.page.evaluate(async ({ ops, min }) => { const K = window.__K, O = window.__OPS, A = window.__ADAPTER; await K.boot(); K.T.phase = '長時間'; const w = O.watcher(), end = K.T.frames + min * 3600, cost = []; let seed = 1; while (K.T.frames < end) { const f0 = K.T.frames, t0 = K.real.now(); while (K.T.frames < f0 + 3600 && K.T.frames < end) await O.play(ops[0].wait === 0 ? [{ wait: 20 }] : ops, { watch: w, seed: seed++ }); cost.push(+((K.real.now() - t0) / (K.T.frames - f0)).toFixed(4)); } return { found: w.found, max: w.max, cost, state: A.state() }; }, { ops, min }); const t = await fromPage(o, r); await o.close(); const c = t.cost || [], head = c.slice(1, 6).sort((a, b) => a - b)[2], tail = c.slice(-5).sort((a, b) => a - b)[2], bad = [...troubles(t), ...(t.found || [])]; if (c.length > 12 && tail > head * 1.6) bad.push({ id: '長く遊ぶと重くなる', detail: `1コマの計算 ${head}ms → ${tail}ms` }); return { name: `${name} ${min}分`, bad, msPerFrame: [head, tail], max: t.max, state: t.state }; });
}

export async function smoke(id, opt = {}) {
  const game = await loadGame(id); let S = await import(pathToFileURL(join(game.dir, 'smoke.mjs'))); const suites = opt.suites || ['live', 'script', 'monkey', 'map', 'screens', 'lost', 'soak'], o = Object.assign({ par: 4, autoKinds: S.autoKinds }, opt), R = { game: id, title: game.title, at: new Date().toISOString(), took: {} };
  if (opt.only) S = Object.assign({}, S, { cases: S.cases.filter(c => c.name.includes(opt.only)) }); const F = { live, script, monkey, map, screens, lost, soak }; for (const s of suites) { const t = Date.now(); process.stderr.write(`[${s}]\n`); R[s] = s === 'live' ? await live(game, o) : await F[s](game, S, o); R.took[s] = Math.round((Date.now() - t) / 100) / 10; }
  const list = []; const add = (suite, where, bad, must = true) => { for (const b of bad || []) list.push({ suite, where, id: b.id, detail: b.detail, must, at: b.at }); };
  if (R.live) add('live', '実物', R.live.found); for (const c of R.script || []) add('script', c.name, c.bad); if (R.monkey) for (const f of R.monkey.found) list.push({ suite: 'monkey', where: `${f.runs.length}/${R.monkey.runs} 回`, id: f.id, detail: f.detail, must: f.id !== '道具の問題', repro: f.repro }); for (const m of R.map || []) { add('map', m.name, m.bad); if (m.silent.length) list.push({ suite: 'map', where: m.name, id: '返事のない場所', detail: `${m.silent.length}/${m.touched} か所（${[...new Set(m.silent.map(s => s.kind))].join('・')}）`, must: true }); } for (const s of R.screens || []) add('screens', s.name, s.bad, s.must); for (const l of R.lost || []) add('lost', l.name, l.bad); for (const l of R.soak || []) add('soak', l.name, l.bad);
  R.found = list; R.pass = !list.some(l => l.must); return R;
}
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const a = argv(); let code = 2; try {
    const R = await smoke(a.game || 'm09', { suites: a.suite && String(a.suite).split(','), seeds: a.seeds && +a.seeds, sec: a.sec && +a.sec, minutes: a.minutes && +a.minutes, par: a.par ? +a.par : 4, noShrink: !!a.noshrink });
    const out = resolve(ROOT, a.out || `results/smoke-${R.game}.json`); mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, JSON.stringify(R, null, 1));
    console.log(`${R.pass ? '合格' : '破綻あり'}：${R.title}  （${Object.entries(R.took).map(([k, v]) => `${k} ${v}秒`).join('、')}）`); for (const f of R.found) console.log(`${f.must ? '×' : '△'} [${f.suite}] ${f.where}: ${f.id} … ${String(f.detail).slice(0, 220)}${f.repro ? `\n    再現: 種${f.repro.seed} ${JSON.stringify(f.repro.ops).slice(0, 400)}（${f.repro.from}手 → ${f.repro.ops.length}手、${f.repro.tries}回試行）` : ''}`); console.log('記録: ' + out); code = R.pass ? 0 : 1;
  } catch (e) { console.error('道具の問題:', e); } await closeBrowser(); process.exit(code);
}
