// 長時間・でたらめ操作の耐久試験（担当19）
//   node test/soak.mjs run <型> <種> <分>      Node だけ。src/main.js を仮の画面の上でそのまま動かし、指の操作（pointerdown/move/up）を流し込む
//   node test/soak.mjs browser <項目> [種]     本物のブラウザ（heap / context / resize / tab / touch）
//   node test/soak.mjs report                   dev/soak/out/*.json → results/soak.json
//   環境変数 SRC=<dir> で src の写しを使える（制作中の書き換えを避けるため）
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'fs'; import { resolve } from 'path'; import { pathToFileURL } from 'url';
const root = resolve(new URL('..', import.meta.url).pathname), OUT = root + '/dev/soak/out', SRC = resolve(process.env.SRC || root + '/src'); mkdirSync(OUT, { recursive: true });
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const r1 = v => Math.round(v * 10) / 10, r3 = v => Math.round(v * 1000) / 1000;

// ================================================================ 仮の画面（DOM・Canvas2D・WebGL2 の代わり。描く命令は全部受け流す）
function fakeDom(vw, vh, search) {
  const L = {}, on = (n, f) => (L[n] ||= []).push(f), fire = (n, e) => { for (const f of L[n] || []) f(e); };
  const grad = { addColorStop() { } }, special = {
    createImageData: (w, h) => typeof w === 'object' ? { width: w.width, height: w.height, data: new Uint8ClampedArray(w.width * w.height * 4) } : { width: w, height: h, data: new Uint8ClampedArray(Math.max(4, w * h * 4)) },
    getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad, createPattern: () => ({ setTransform() { } }), measureText: () => ({ width: 10 }), isPointInPath: () => false,
  };
  const ctx2d = canvas => new Proxy({ canvas }, { get: (o, k) => k in o ? o[k] : special[k] || (() => { }), set: (o, k, v) => (o[k] = v, true) });
  let glN = 1; const glS = { getShaderParameter: () => true, getProgramParameter: (p, q) => q === 'LINK' ? true : 0, isContextLost: () => false, getExtension: () => null, getParameter: () => 8192, getUniformLocation: () => ({}), getAttribLocation: () => 0, getError: () => 0, getShaderInfoLog: () => '', getProgramInfoLog: () => '' };
  const gl = new Proxy({ LINK_STATUS: 'LINK' }, { get: (o, k) => k in o ? o[k] : glS[k] || (typeof k === 'string' && /^[A-Z0-9_]+$/.test(k) ? k.length : () => ({ id: glN++ })) });
  const canvas = id => { const CL = {}; const c = { id, width: 1, height: 1, style: { setProperty() { } }, classList: { add() { } }, remove() { }, addEventListener: (n, f) => (CL[n] ||= []).push(f), fire: (n, e) => { for (const f of CL[n] || []) f(e); }, getContext(t) { return t === '2d' ? (this._c ||= ctx2d(this)) : gl; } }; return c; };
  const els = { c: canvas('c'), load: null };
  const doc = { hidden: false, getElementById: id => els[id] ?? null, createElement: () => canvas(''), addEventListener: (n, f) => on('doc:' + n, f), documentElement: { style: {} }, body: { style: {} } };
  Object.assign(globalThis, { document: doc, location: { search }, innerWidth: vw, innerHeight: vh, devicePixelRatio: 2, addEventListener: on, requestAnimationFrame: () => 0, Path2D: class { constructor() { return new Proxy({}, { get: () => () => { } }); } }, ImageData: class { constructor(w, h) { if (typeof w === 'object') { this.data = w; this.width = h; } else { this.data = new Uint8ClampedArray(w * h * 4); this.width = w; this.height = h; } } } });
  globalThis.window = globalThis;
  return { fire, canvas: els.c, doc };
}

// ================================================================ 子どもの操作の型。s = 歩、F = 指の道具
const TYPES = {
  idle: '放置（何も触らない）', skytap: '空の連打', scribble: '空をなぐり描き', piletap: '山の連打', stir: '山のかき混ぜ続け', egg: 'たまごだけ狙う', chaos: '全部でたらめ（指1〜5本・画面外・取り消し・押しっぱなし・画面を隠す）', noplug: 'どんどん降らせ、栓は抜かずに放置',
};
function child(type, F, R, G) {
  const pull = () => { // 栓：触った所から下へ引く（3回に1回は軽く押すだけ）
    if (G.g.phase !== 'plug' || G.g.phaseT < 60 || F.has(9)) return; const [x, y] = F.scr(0, -10); F.down(9, x, y); if (R() < 0.33) { F.up(9); return; }
    F.plan(9, Array.from({ length: 12 }, (_, i) => [x, y + (i + 1) * 9]));
  };
  const sky = () => [60 + R() * (F.vw - 120), 60 + R() * F.vh * 0.25], pile = () => { const x = (R() - 0.5) * 1180, [px, py] = F.scr(x, Math.max(20, G.g.surfaceAt(x) * (0.15 + 0.8 * R()))); return [px, py]; };
  const M = {
    idle() { }, noplug(s) { if (G.g.phase !== 'play') { F.up(1); return; } M.scribble(s, 1); },
    skytap(s) { if (s % 11 === 0) { F.up(1); F.down(1, ...sky()); } else if (s % 11 === 5) F.up(1); if (R() < 0.01) pull(); },
    scribble(s, only) { // 押したまま大きく往復、時々離す
      if (!F.has(1)) { if (s % 40 === 0) F.down(1, ...sky()); return; } const q = s / 9;
      F.move(1, F.vw * (0.5 + 0.44 * Math.sin(q) * Math.cos(q * 0.13)), 70 + F.vh * 0.18 * (1 + Math.sin(q * 1.7))); if (R() < 0.004) F.up(1); if (!only && R() < 0.01) pull();
    },
    piletap(s) { if (s % 10 === 0) { F.up(1); if (G.g.count > 3) F.down(1, ...pile()); } else if (s % 10 === 4) F.up(1); if (R() < 0.01) pull(); },
    stir(s) {
      if (!F.has(1)) { if (G.g.count > 8) F.down(1, ...pile()); return; } const [a, b] = F.scr(480 * Math.sin(s / 23), Math.max(30, G.g.level * (0.45 + 0.4 * Math.sin(s / 37)))); F.move(1, a, b); if (R() < 0.003) F.up(1); if (R() < 0.01) pull();
    },
    egg(s) {
      if (s % 20 === 10) F.up(1); if (s % 20) return; const w = G.g.world; for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (G.g.kind[i] === 3 && w.y[i] < G.view.top - 200) { F.down(1, ...F.scr(w.x[i] + (R() - 0.5) * 20, w.y[i])); break; } } if (R() < 0.05) pull();
    },
    chaos(s) {
      const id = 1 + (R() * 5 | 0), q = R(); if (q < 0.06) { if (!F.has(id)) F.down(id, R() * F.vw, R() * F.vh); } else if (q < 0.12) F.up(id, R() < 0.2);
      for (const k of F.ids()) if (R() < 0.7) { const t = F.at(k); F.move(k, t[0] + (R() - 0.5) * 260, t[1] + (R() - 0.5) * 220); }
      if (R() < 0.0006) F.hide(); if (R() < 0.004) pull();
    },
  };
  return M[type];
}

// ================================================================ Node の部
async function run(type, seed, minutes) {
  const small = seed % 2 === 0, vw = small ? 1194 : 1366, vh = small ? 834 : 1024, dom = fakeDom(vw, vh, `?seed=${seed}`);
  const V = await import(pathToFileURL(SRC + '/view.js')); V.View.prototype.buildScene = function (k) { this.layers[k] = []; this.small[k] = {}; }; // 背景の絵だけは描かない
  await import(pathToFileURL(SRC + '/main.js')); const G = globalThis.__game; for (let i = 0; i < 400 && !G.ready; i++) await new Promise(r => setTimeout(r, 5)); if (!G.ready) throw new Error('読み込みが終わらない');
  const g = G.g, w = g.world, P = G.P, R = rng(seed * 7919 + 13), CAP = 1000, steps = Math.round(minutes * 3600), T0 = process.cpuUsage().user, W0 = Date.now();
  const issues = {}, note = (k, s, d) => { const q = issues[k] ||= { 回数: 0, 最初の歩: s, 最初の内容: d }; q.回数++; q.最後の歩 = s; if (typeof d === 'object' && d.v != null && !(q.最大 >= d.v)) { q.最大 = d.v; q.最大の内容 = { 歩: s, ...d }; } };
  // 指
  const T = new Map(), plans = new Map(), ev = (id, x, y) => ({ pointerId: id, clientX: x, clientY: y, preventDefault() { } });
  const F = { vw, vh, scr: (x, y) => G.screen(x, y), has: id => T.has(id), ids: () => [...T.keys()].filter(k => k < 9), at: id => T.get(id),
    down(id, x, y) { T.set(id, [x, y]); dom.canvas.fire('pointerdown', ev(id, x, y)); }, move(id, x, y) { if (!T.has(id)) return; T.set(id, [x, y]); dom.fire('pointermove', ev(id, x, y)); },
    up(id, cancel) { if (!T.has(id)) return; const [x, y] = T.get(id); T.delete(id); plans.delete(id); dom.fire(cancel ? 'pointercancel' : 'pointerup', ev(id, x, y)); }, plan(id, pts) { plans.set(id, pts); },
    hide() { dom.doc.hidden = true; dom.fire('doc:visibilitychange', {}); dom.doc.hidden = false; dom.fire('doc:visibilitychange', {}); T.clear(); plans.clear(); } };
  // 物が消える所を見張る
  const lost = { 迷子: 0, 排水の時間切れ: 0 }, og = g._gone.bind(g); g._gone = i => { if (i !== g.friend) { if (g.phase === 'drain') { if (w.y[i] >= -250) { lost.排水の時間切れ++; note('排水中に画面内で消えた', s, { v: r1(w.y[i]), x: r1(w.x[i]) }); } } else if (!(g.kind[i] === 3 && g._egg[i] <= 0 && g.crack[i] > 0)) { lost.迷子++; note('物が理由なく消えた', s, { x: r1(w.x[i]), y: r1(w.y[i]), kind: g.kind[i], phase: g.phase }); } } og(i); };
  const evc = {}, laps = []; let lap = { 始まり: 0 }, prevLoops = 0, lastCount = 0, lastUp = 0, phaseAt = 0, phase = g.phase, s = 0, buried = 0, hidden = 0, handsOff = 0, hint = '', hintAt = 0;
  const maxPhase = {}, maxP = { 粒子: 0, 種類別: {} }, fstart = new Int32Array(CAP).fill(-1), act = child(type, F, R, G), max = { 個数: 0, 物体: 0, 壁の食い込み: 0, 床の食い込み: 0, 速さ: 0, 埋もれ続け: 0, 画面の上へ出た: 0, 個数が増えない: 0, 山の高さ: 0, 浮いて眠る時間: 0 };
  const bins = {}, pstage = {}; let bt = process.cpuUsage().user, bk = '';
  const oev = g._ev.bind(g); g._ev = (t, x, y, o) => { evc[t] = (evc[t] || 0) + 1; if (!Number.isFinite(x) || !Number.isFinite(y)) note('出来事の場所が NaN', s, t);
    if (t === 'loop') { if (g._bonus.length || g._bonusLeft || g._bursts.length || g._wide) note('前の周のおまけ等が次の周へ持ち越し', s, { v: g._bonus.length / 2, 予約: [...g._bonus], left: g._bonusLeft, bursts: g._bursts.length }); if (g.world.airFriction !== 0.995) note('空気抵抗が戻っていない', s, g.world.airFriction); }
    oev(t, x, y, o); };
  const mem = []; const gc = () => { if (globalThis.gc) { globalThis.gc(); mem.push({ 分: r1(s / 3600), MB: r1(process.memoryUsage().heapUsed / 1e6), 配列MB: r1(process.memoryUsage().arrayBuffers / 1e6) }); } };
  for (; s < steps; s++) {
    if (s % 18000 === 600) gc();
    for (const [id, pts] of plans) { const p = pts.shift(); if (p) F.move(id, ...p); else F.up(id); }
    act(s); G.step(1);
    // ---- 毎歩の検査
    if (g.count > 600) note('個数の上限超過', s, { v: g.count }); if (w.n > 601) note('物体の上限超過', s, { v: w.n }); max.個数 = Math.max(max.個数, g.count); max.物体 = Math.max(max.物体, w.n);
    if (g.phase !== phase) { maxPhase[phase] = Math.max(maxPhase[phase] || 0, s - phaseAt); phase = g.phase; phaseAt = s; lap[phase] = r1(s / 60); }
    if (g.phase === 'play') { if (g.count > lastCount) { lastUp = s; } lastCount = g.count; const d = s - lastUp; if (d > max.個数が増えない) max.個数が増えない = d; if (d === 900) note('15秒以上 個数が増えない', s, { count: g.count, stage: g.stage, cloudx: r1(g.cloud.x), cy: r1(g.cloud.y), bonusLeft: g._bonusLeft }); } else { lastUp = s; lastCount = 0; }
    if (g.loops !== prevLoops) { if (g.loops !== prevLoops + 1) note('周回が飛んだ', s, g.loops); prevLoops = g.loops; lap.終わり = r1(s / 60); lap.秒 = r1(lap.終わり - lap.始まり); laps.push(lap); lap = { 始まり: r1(s / 60) }; }
    if (g.phase === 'play' && g.phaseT > 2 && g.friendKind !== g.loops % 4) note('おともだちの順番が違う', s, { loops: g.loops, kind: g.friendKind });
    const f = g.friend; if (g.phase === 'play' && f < 0) note('おともだちがいない', s, { phaseT: g.phaseT });
    if (f >= 0) { if (w.y[f] - 44 > G.view.top) hidden++; else hidden = 0; if (hidden > max.画面の上へ出た) max.画面の上へ出た = hidden; if (hidden === 120) note('おともだちが2秒以上画面の上の外', s, { y: r1(w.y[f]), top: r1(G.view.top) }); }
    if (T.size) handsOff = 0; else if (++handsOff === 40 && g._pour) note('指を離しても降り続ける', s, {}); if (handsOff === 40 && G.input.pull !== 0) note('栓の引き量が戻らない(input.pull)', s, { v: r3(G.input.pull), phase: g.phase });
    if (g.events.length) note('出来事が流れ残る', s, { v: g.events.length });
    // ---- 時々の検査
    if (s % 10 === 0) {
      const top = G.view.top;
      if (f >= 0) { let cov = 0; for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (i !== f && Math.abs(w.x[i] - w.x[f]) < 40 && w.y[i] > w.y[f] + 30 && w.y[i] < w.y[f] + 400 && w.vx[i] ** 2 + w.vy[i] ** 2 < 4) cov++; } buried = cov >= 2 ? buried + 10 : 0; if (buried > max.埋もれ続け) { max.埋もれ続け = buried; } if (buried === 300) note('おともだちが5秒以上埋もれたまま', s, { 上の数: cov, _cover: g._cover, y: r1(w.y[f]), phase: g.phase }); }
      for (let k = 0; k < w.n; k++) {
        const i = w.list[k], v = Math.hypot(w.vx[i], w.vy[i]); if (!(Number.isFinite(w.x[i] + w.y[i] + w.a[i] + v + w.w[i] + w.motion[i]) && Number.isFinite(g.lit[i] + g.eye[i] + g.scale[i] + g.ao[i] + g.squash[i]))) { note('NaN', s, { i, x: w.x[i], y: w.y[i] }); continue; }
        if (g.lit[i] < -0.001 || g.lit[i] > 1.001 || g.eye[i] < 0 || g.eye[i] > 1 || g.scale[i] < 0 || g.scale[i] > 1.001 || g.ao[i] < -0.001 || g.ao[i] > 1.001 || Math.abs(g.squash[i]) > 1) note('見た目の値が範囲外', s, { lit: g.lit[i], eye: g.eye[i], scale: g.scale[i], ao: g.ao[i], squash: g.squash[i] });
        if (v > max.速さ) max.速さ = v; let lo = 1e9, l = 1e9, r = 1e9; for (let q = i * 8; q < i * 8 + w.np[i]; q++) { lo = Math.min(lo, w.wy[q] - w.lr[q]); l = Math.min(l, w.wx[q] - w.lr[q] + 620); r = Math.min(r, 620 - w.wx[q] - w.lr[q]); }
        const wall = -Math.min(l, r), fl = w.floorOpen || g.floor > 0 ? 0 : -lo; if (wall > max.壁の食い込み) max.壁の食い込み = wall; if (fl > max.床の食い込み) max.床の食い込み = fl;
        if (wall > 12) note('壁へ12px以上食い込む', s, { v: r1(wall), x: r1(w.x[i]), y: r1(w.y[i]), kind: g.kind[i], phase: g.phase }); if (fl > 12) note('床へ12px以上食い込む', s, { v: r1(fl), x: r1(w.x[i]), kind: g.kind[i] });
        if (Math.abs(w.x[i]) > 620) note('壁の外に中心が出た', s, { x: r1(w.x[i]), y: r1(w.y[i]), phase: g.phase });
        if (w.asleep[i] && w.y[i] > max.山の高さ) max.山の高さ = w.y[i]; if (w.asleep[i] && w.y[i] > top + w.r[i]) note('画面の上の外で眠る物', s, { v: r1(w.y[i] - top), 個数: g.count });
      }
      let free = w.free.length; if (free + w.n !== CAP) note('番号の管理が合わない', s, { free, n: w.n }); if (w.n - (f >= 0 ? 1 : 0) !== g.count) note('個数の数え違い', s, { n: w.n, count: g.count });
    }
    if (s % 120 === 0) { // 宙に浮いたまま眠る物：下から支える接触がなく、左右から挟まれてもいない
      for (let k = 0; k < w.n; k++) {
        const i = w.list[k]; if (!w.asleep[i]) { fstart[i] = -1; continue; } let ok = false, near = 1e9, L = 0, Rr = 0; for (let q = i * 8; q < i * 8 + w.np[i]; q++) { near = Math.min(near, w.wy[q] - w.lr[q]); if (w.wx[q] - w.lr[q] + 620 < 2.5) L = 1; if (620 - w.wx[q] - w.lr[q] < 2.5) Rr = 1; } if (near < 2.5) ok = true;
        for (let m = 0; m < w.n && !ok; m++) { const j = w.list[m]; if (j === i) continue; const R2 = w.r[i] + w.r[j] + 30; if ((w.x[i] - w.x[j]) ** 2 + (w.y[i] - w.y[j]) ** 2 > R2 * R2) continue;
          for (let p = i * 8; p < i * 8 + w.np[i] && !ok; p++) for (let q = j * 8; q < j * 8 + w.np[j]; q++) { const dx = w.wx[q] - w.wx[p], dy = w.wy[q] - w.wy[p], d = Math.hypot(dx, dy) || 1e-6, gap = d - w.lr[p] - w.lr[q]; if (gap < 2.5) { if (dx < 0) L = 1; else Rr = 1; if (L && Rr) { ok = true; break; } } if (dy / d < -0.05) { if (gap < near) near = gap; if (gap < 2.5) { ok = true; break; } } } }
        if (ok) { fstart[i] = -1; continue; } if (fstart[i] < 0) { fstart[i] = s; continue; }
        const d = s - fstart[i]; if (d >= 120) { if (d > max.浮いて眠る時間) max.浮いて眠る時間 = d; note(near > 6 ? '宙に浮いて眠る(すき間6px超, 2秒以上)' : '宙に浮いて眠る(すき間6px以下)', s, { v: r1(Math.min(near, 999)), 秒: r1(d / 60), i, x: r1(w.x[i]), y: r1(w.y[i]), kind: g.kind[i], count: g.count, 横の接触: L + Rr }); }
      }
      let c = 0; for (const K of P.order) { c += K.n; if (K.n > (maxP.種類別[K.name] || 0)) maxP.種類別[K.name] = K.n; for (let i = 0; i < K.n; i++) if (!Number.isFinite(K.x[i] + K.y[i] + K.size[i] + K.inv[i])) { note('粒子が NaN', s, K.name); break; } } if (c > maxP.粒子) maxP.粒子 = c; if (c > 6000) note('粒子の上限超過', s, { v: c });
      const pk = `周${Math.min(g.loops, 99)}段${g.stage}${g.phase === 'play' ? '' : g.phase}`; const q = pstage[pk] ||= [0, 0]; q[0] += c; q[1]++;
      const now = process.cpuUsage().user, k2 = `${g.phase}:${Math.min(5, g.count / 100 | 0)}`; if (k2 === bk) { ((bins[k2] ||= {})[g.loops] ||= []).push((now - bt) / 120); } bk = k2; bt = process.cpuUsage().user;
    }
    const h = G.state === 0 ? '' : (s % 30 === 0 ? G.state().hint : hint); if (h !== hint) { if (hint) { const d = s - hintAt; if (d > 520) note('手本の手が長く出たまま', s, { v: d, hint }); } hint = h; hintAt = s; if (h) evc['手本:' + h] = (evc['手本:' + h] || 0) + 1; }
  }
  // 最後：全部の指を離して20秒。粒子が空気の粒だけに戻るか
  for (const id of [...T.keys()]) F.up(id); const pc0 = P.count; for (let k = 0; k < 1200; k++) { G.step(1); s++; } gc();
  const perf = {}; for (const k in bins) { perf[k] = {}; for (const l in bins[k]) { const a = bins[k][l].sort((x, y) => x - y); perf[k]['周' + l] = { us中央: r1(a[a.length >> 1]), 標本: a.length }; } }
  const ps = {}; for (const k in pstage) ps[k] = r1(pstage[k][0] / pstage[k][1]);
  const out = { 型: type, 説明: TYPES[type], 種: seed, 画面: `${vw}x${vh}`, 分: minutes, 歩: s, 周回: g.loops, 月に残った: [...g.done], 最後: { phase: g.phase, count: g.count, stage: g.stage }, 不具合: issues, 最大: Object.fromEntries(Object.entries(max).map(([k, v]) => [k, r1(v)])), 局面の最長歩: maxPhase, 消えた物: lost, 出来事: evc, 周: laps, 粒子: { ...maxP, 捨てた数: P.dropped, 生まれた数: P.born, 終わりの時: pc0, '20秒後': P.count, 発生器: P.streams.length, 場面ごとの平均: ps }, 接触あふれ: w.stats.overflow, '1歩のCPU時間(us)': perf, 記憶: mem, CPU秒: r1((process.cpuUsage().user - T0) / 1e6), 実時間秒: r1((Date.now() - W0) / 1000), src: SRC.replace(root, '.') };
  writeFileSync(`${OUT}/${process.env.TAG || ''}${type}-${seed}.json`, JSON.stringify(out, null, 1));
  console.log(`${type} 種${seed} ${minutes}分 周回${g.loops} CPU${out.CPU秒}秒 実${out.実時間秒}秒 粒子最大${maxP.粒子} 終わり${pc0}→${P.count} 記憶${mem.map(m => m.MB).join('/')} あふれ${w.stats.overflow}`); console.log(' 最大', JSON.stringify(out.最大), '局面', JSON.stringify(maxPhase), JSON.stringify(lost));
  for (const k in issues) console.log(' ! ' + k, JSON.stringify(issues[k]));
}

// ================================================================ ブラウザの部
async function openGame(seed, o = {}) {
  const { chromium } = (await import('module')).createRequire(import.meta.url)('playwright'), { serve, GL_ARGS } = await import('../tools/page.mjs');
  const srv = await serve(), br = await chromium.launch({ args: [...GL_ARGS, '--autoplay-policy=no-user-gesture-required', '--js-flags=--expose-gc', '--enable-precise-memory-info'] }), cx = await br.newContext({ viewport: { width: o.w || 1366, height: o.h || 1024 }, deviceScaleFactor: o.dpr || 1, hasTouch: true }), p = await cx.newPage(), errors = [];
  p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); p.on('pageerror', e => errors.push(String(e.stack || e).slice(0, 600))); p.on('request', q => { if (!q.url().startsWith(srv.url) && !/^(data|blob):/.test(q.url())) errors.push('外部通信: ' + q.url()); });
  await p.addInitScript(() => { // GL と音の資源を数える
    const C = window.__cnt = {}, W = WebGL2RenderingContext.prototype; for (const k of ['Texture', 'Buffer', 'VertexArray', 'Program', 'Framebuffer', 'Shader']) { const a = W['create' + k], d = W['delete' + k]; C[k] = 0; W['create' + k] = function (...q) { C[k]++; return a.apply(this, q); }; W['delete' + k] = function (x) { if (x) C[k]--; return d.call(this, x); }; }
    C.texImage = 0; const ti = W.texImage2D; W.texImage2D = function (...q) { C.texImage++; return ti.apply(this, q); }; C.bufferData = 0; const bd = W.bufferData; W.bufferData = function (...q) { C.bufferData++; return bd.apply(this, q); };
    C.canvas = 0; const ce = document.createElement; document.createElement = function (t, ...q) { if (t === 'canvas') C.canvas++; return ce.call(this, t, ...q); };
    C.audio = 0; const B = window.BaseAudioContext?.prototype; if (B) for (const k of Object.getOwnPropertyNames(B)) if (/^create(Gain|Osc|BufferSource|Biquad|Stereo|Panner|Dynamics|Convolver|Delay|WaveShaper)/.test(k)) { const f = B[k]; B[k] = function (...q) { C.audio++; return f.apply(this, q); }; }
  });
  const t0 = Date.now(); await p.goto(`${srv.url}/dev/soak/soak.html?seed=${seed}&shot=1`); await p.waitForFunction(() => window.__game && __game.ready, null, { timeout: 90000 }); const load = Date.now() - t0, cdp = await cx.newCDPSession(p);
  await cdp.send('HeapProfiler.enable');
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id = 0]) => ({ x, y, id })) });
  const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); return r1((await cdp.send('Runtime.getHeapUsage')).usedSize / 1e6); };
  await p.evaluate(() => { window.__grab = () => { __game.draw(); const gl = __game.view.draw.gl, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); const N = 48, o = []; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let s = [0, 0, 0], n = 0; for (let v = y * h / N | 0; v < ((y + 1) * h / N | 0); v += 3) for (let u = x * w / N | 0; u < ((x + 1) * w / N | 0); u += 3) { const i = (v * w + u) * 4; s[0] += b[i]; s[1] += b[i + 1]; s[2] += b[i + 2]; n++; } o.push(s[0] / n, s[1] / n, s[2] / n); } return o; }; window.__diff = (a, b) => { let m = 0, s = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); s += d; if (d > m) m = d; } return { 平均: +(s / a.length).toFixed(2), 最大: +m.toFixed(1) }; }; });
  return { p, cdp, errors, touch, heap, load, close: async () => { await br.close(); srv.close(); } };
}
const BR = {
  // 早送り＋本物の指。1本で何周もさせ、資源と時間の伸びを見る
  async heap(seed) {
    const h = await openGame(seed), { p } = h, R = rng(seed * 31), rows = [], t0 = Date.now(), limit = +(process.env.SEC || 38) * 1000; await p.evaluate(() => __game.freeze(true));
    const snap = async () => { const e = await p.evaluate(() => { const g = __game, G = g.perf, n0 = G.steps, s0 = G.step, f0 = G.fx, d = []; let t = performance.now(); g.step(60); const st = (performance.now() - t) / 60, sg = (G.step - s0) / (G.steps - n0); const gl = g.view.draw.gl, px = new Uint8Array(4); for (let i = 0; i < 3; i++) { t = performance.now(); g.draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); d.push(performance.now() - t); } d.sort((a, b) => a - b); return { ...g.state(), done: g.g.done.length, 歩ms: +st.toFixed(3), うち物理と規則: +sg.toFixed(3), 描画ms: +d[1].toFixed(1), 描画命令: g.view.draw.stats.draws, cnt: { ...__cnt } }; }); rows.push({ 周: e.loops, 段: e.stage, 局面: e.phase, 個数: e.count, 起きている: e.awake, 粒子: e.particles, 歩: e.tick, 歩ms: e.歩ms, 描画ms: e.描画ms, 描画命令: e.描画命令, ヒープMB: await h.heap(), 資源: e.cnt }); };
    let down = false, tick = 0, want = [0, 50, 200, 350, 520], next = 0, laps = 0;
    while (Date.now() - t0 < limit) {
      const s = await p.evaluate(n => { __game.step(n); const s = __game.state(); return { phase: s.phase, count: s.count, loops: s.loops, pu: __game.screen(0, -10) }; }, 24); tick += 24;
      if (s.loops !== laps) { laps = s.loops; next = 0; }
      if (s.phase === 'plug') { if (down) { await h.touch('touchEnd', []); down = false; } await h.touch('touchStart', [[s.pu[0], s.pu[1]]]); for (let k = 1; k < 9; k++) await h.touch('touchMove', [[s.pu[0], Math.min(1020, s.pu[1] + k * 13)]]); await h.touch('touchEnd', []); await p.evaluate(() => __game.step(60)); continue; }
      const x = 683 + 560 * Math.sin(tick / 70), y = 150 + 90 * Math.sin(tick / 40);
      if (!down) { await h.touch('touchStart', [[x, y]]); down = true; } else if (R() < 0.04) { await h.touch('touchEnd', []); down = false; for (let k = 0; k < 3; k++) { const q = [100 + R() * 1160, 600 + R() * 380]; await h.touch('touchStart', [q]); await h.touch('touchMove', [[q[0] + 50, q[1] - 20]]); await h.touch('touchEnd', []); } } else await h.touch('touchMove', [[x, y]]);
      if (s.phase === 'play' && next < want.length && s.count >= want[next]) { await snap(); next++; }
    }
    if (down) await h.touch('touchEnd', []); const end = await p.evaluate(() => { const s = __game.state(); return { ...s, inputPull: __game.input.pull, kick: __game.snd.stat }; }), f = await h.heap(); await h.close(); return { 読み込みms: h.load, 終わり: end, 最後のヒープMB: f, 記録: rows, 誤り: h.errors };
  },
  // 文脈消失 → 復帰で絵が戻るか
  async context(seed) {
    const h = await openGame(seed), { p } = h, out = []; await p.evaluate(() => { __game.freeze(true); __game.spawn(120); __game.step(120); });
    for (let k = 0; k < 3; k++) {
      const r = await p.evaluate(async () => { const g = __game, d = g.view.draw, gl = d.gl, x = window.__lx ||= gl.getExtension('WEBGL_lose_context'), wait = ms => new Promise(r => setTimeout(r, ms)), a = __grab(), c0 = { ...__cnt }, a2 = __grab(); x.loseContext(); let n = 0; while (!d.lost && n++ < 100) await wait(10); const lost = d.lost; let err = ''; try { g.step(30); g.draw(); } catch (e) { err = String(e.stack).slice(0, 400); } await wait(50); const t = performance.now(); let q = 0; const o = d.onRestore; d.onRestore = () => { const t1 = performance.now(); try { o(); } catch (e) { err += String(e.stack).slice(0, 400); } q = performance.now() - t1; }; x.restoreContext(); n = 0; while ((d.lost || !q) && n++ < 3000) await wait(10); d.onRestore = o; const ms = performance.now() - t; const b = __grab(); const ge = gl.getError(); return { 消えた: lost, 戻った: !d.lost, 作り直しms: Math.round(q), 復帰までms: Math.round(ms), 同じ絵どうしの差: __diff(a, a2), 前後の差: __diff(a, b), glの誤り: ge, 誤り: err, 個数: g.state().count, 資源の差: Object.fromEntries(Object.keys(c0).map(k => [k, __cnt[k] - c0[k]])) }; });
      r.ヒープMB = await h.heap(); out.push(r); if (k === 0) await p.screenshot({ path: root + '/dev/soak/context.png' });
    }
    const live = await p.evaluate(async () => { const g = __game; g.freeze(false); const t0 = g.state().tick; window.__lx.loseContext(); await new Promise(r => setTimeout(r, 600)); const t1 = g.state().tick; window.__lx.restoreContext(); await new Promise(r => setTimeout(r, 4000)); return { 消失中に進んだ歩: t1 - t0, 復帰後に進んだ歩: g.state().tick - t1, lost: g.view.draw.lost }; });
    await h.close(); return { 読み込みms: h.load, 回: out, 動いている最中: live, 誤り: h.errors };
  },
  // 画面の大きさ・向きが変わる
  async resize(seed) {
    const h = await openGame(seed), { p } = h, out = []; await p.evaluate(() => { __game.freeze(true); __game.spawn(150); __game.step(60); });
    for (const [w, H] of [[1194, 834], [1366, 1024], [834, 1194], [1194, 834], [1024, 1366], [1366, 1024]]) {
      await p.setViewportSize({ width: w, height: H }); await p.waitForTimeout(250);
      const a = await p.evaluate(() => { const g = __game, v = g.view, c = v.canvas, top0 = v.top; g.step(1); const [px, py] = g.screen(300, v.top - 200), q = v.toWorld(px, py); return { 画布: [c.width, c.height], 見た目: [c.clientWidth, c.clientHeight], 窓: [innerWidth, innerHeight], 直後のtop: Math.round(top0), 次の歩のtop: Math.round(v.top), 見える横幅: Math.round(v.vw / v.cam.s), 往復の誤差: +Math.hypot(q[0] - 300, q[1] - (v.top - 200)).toFixed(4), 指: [px, py], くも: g.g.cloud.y, 絵: (() => { const o = __grab(); let s = 0; for (const x of o) s += x; return Math.round(s / o.length); })() }; });
      await h.touch('touchStart', [a.指]); await h.touch('touchMove', [[a.指[0] + 2, a.指[1]]]); const b = await p.evaluate(() => { __game.step(40); return { cx: Math.round(__game.g.cloud.x), pour: __game.g._pour, count: __game.g.count }; }); await h.touch('touchEnd', []); const c = await p.evaluate(() => { __game.step(40); return { pour: __game.g._pour }; });
      out.push({ 大きさ: `${w}x${H}`, ...a, 指へ来たくも: b, 離した後に降る: c.pour });
    }
    // 指を置いたまま回転
    await h.touch('touchStart', [[600, 150]]); await p.setViewportSize({ width: 1194, height: 834 }); await p.waitForTimeout(200); await p.evaluate(() => __game.step(60)); await h.touch('touchEnd', []); const held = await p.evaluate(() => { __game.step(60); return { pour: __game.g._pour, count: __game.g.count, pull: __game.input.pull }; });
    // 動かしたまま何度も変える
    await p.evaluate(() => __game.freeze(false)); for (let k = 0; k < 6; k++) { await p.setViewportSize(k & 1 ? { width: 1194, height: 834 } : { width: 1366, height: 1024 }); await p.waitForTimeout(150); } const fin = await p.evaluate(() => ({ st: __game.state(), c: [__game.view.canvas.width, __game.view.canvas.height] })); await p.screenshot({ path: root + '/dev/soak/resize.png' });
    await h.close(); return { 回: out, 指を置いたまま: held, 最後: fin, 誤り: h.errors };
  },
  // 隠れて戻る（別のタブ・ホーム画面）。指を置いたまま隠れる場合も
  async tab(seed) {
    const h = await openGame(seed), { p } = h, st = () => p.evaluate(() => ({ tick: __game.state().tick, count: __game.g.count, pour: __game.g._pour, hidden: document.hidden, audio: __game.snd.ctx?.state })); const out = {};
    await h.touch('touchStart', [[500, 150]]); await p.waitForTimeout(1500); out.前 = await st();
    const real = await (async () => { const q = await p.context().newPage(); await q.goto('about:blank'); await q.bringToFront(); await p.waitForTimeout(700); const s = await st(); await q.close(); return s.hidden; })(); out.本物のタブ切替で隠れた = real;
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(300); out.隠れた直後 = await st();
    await p.waitForTimeout(2500); out.隠れて2_5秒 = await st(); await p.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(1500); out.戻って1_5秒 = await st(); await h.touch('touchEnd', []);
    // 主スレッドが5秒止まった後に、溜まった時間を一気に進めないか
    out.停止 = await p.evaluate(async () => { const a = __game.state().tick, t = performance.now(); while (performance.now() - t < 3000); const r = []; for (let i = 0; i < 4; i++) { await new Promise(r => requestAnimationFrame(r)); r.push(__game.state().tick - a); } return r; });
    await h.touch('touchStart', [[700, 150]]); await p.waitForTimeout(600); await h.touch('touchEnd', []); out.戻った後も指が効く = await st(); await h.close(); return { ...out, 誤り: h.errors };
  },
  // そのままの速さで、音を出しながら指5本のでたらめ
  async live(seed) {
    const h = await openGame(seed, { w: 1194, h: 834 }), { p } = h, R = rng(seed * 97), T = new Map(), rows = [], t0 = Date.now(); await p.evaluate(() => { __game.freeze(true); __game.spawn(180); __game.freeze(false); });
    const arr = () => [...T].map(([id, q]) => [...q, id]); let k = 0;
    while (Date.now() - t0 < 30000) {
      const id = R() * 5 | 0; if (R() < 0.35) { if (T.has(id)) { T.delete(id); await h.touch('touchEnd', arr()); } else { T.set(id, [R() * 1194, R() * 834]); await h.touch('touchStart', arr()); } } else if (T.size) { for (const q of T.values()) { q[0] = Math.max(0, Math.min(1193, q[0] + (R() - 0.5) * 200)); q[1] = Math.max(0, Math.min(833, q[1] + (R() - 0.5) * 200)); } await h.touch('touchMove', arr()); }
      if (R() < 0.02) { T.clear(); await h.touch('touchCancel', []); } await p.waitForTimeout(20); if (++k % 120 === 0) rows.push({ 秒: r1((Date.now() - t0) / 1000), ...await p.evaluate(() => ({ count: __game.g.count, tick: __game.state().tick, 粒子: __game.P.count, 音の部品: __cnt.audio, 鳴っている: __game.snd.V ? __game.snd.V.filter(v => v.src).length : -1, tex: __cnt.Texture, buf: __cnt.Buffer })), ヒープMB: await h.heap() });
    }
    await h.touch('touchEnd', []); await p.waitForTimeout(500); const end = await p.evaluate(() => ({ ...__game.state(), pour: __game.g._pour, stat: __game.snd.stat })); await h.close(); return { 記録: rows, 終わり: end, 誤り: h.errors };
  },
};
async function browser(name, seed = 1) { const t = Date.now(), r = { 項目: name, 種: seed, ...await BR[name](seed) }; r.実時間秒 = r1((Date.now() - t) / 1000); writeFileSync(`${OUT}/${process.env.TAG || ''}browser-${name}-${seed}.json`, JSON.stringify(r, null, 1)); console.log(name, JSON.stringify(r).slice(0, 6000)); }

const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === 'run') await run(a, +b, +c);
if (cmd === 'browser') { await browser(a, +(b || 1)); process.exit(0); }
