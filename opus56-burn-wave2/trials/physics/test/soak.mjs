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
const [cmd, a, b, c] = process.argv.slice(2);
if (cmd === 'run') await run(a, +b, +c);
