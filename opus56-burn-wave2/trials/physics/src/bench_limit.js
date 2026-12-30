// 問い3の計測（担当17）。物理の物体と粒子を同時に大量に出し、どこまでなら1コマに収まるかを測る。
//  - 計測の核は window.__limit に出してある。test/q3.mjs（自動計測）も実機のページも同じ物を使う
//  - 実機用のページ（保護者・開発者向け。文字を出してよい）：画面のボタンを1回押すと、表・図・コマ落ちの始まる粒子数が出る
//    まとめ方: node build.mjs src/bench_limit.js bench-limit.html --title "同時に出せる数の計測"
// 1コマの主スレッド時間 = 物理1歩 ＋ 粒子1歩（死んだ分の補充を含む） ＋ 描画データの書き込み ＋ 描画命令。画素を塗る時間は含まない
import { World } from './physics.js';
import { Renderer } from './gl.js';
import { BodyPass } from './bodies.js';
import { ParticlePass } from './particlepass.js';
import { Particles, STRIDE, life, size, speed, zone, color, shape, spin, gravity, drag, drift, fade, grow, colorTo, attract, swirl } from './particles.js';
import { ok } from './color.js';

export const BODIES = [0, 100, 300, 600, 900], PARTS = [0, 1000, 3000, 6000, 12000, 20000, 40000];
export const STATES = { sleep: '眠り', rain: '降り続け', shake: '総動き' };
export const LIMITS = { 60: { safe: 8, max: 14 }, 120: { safe: 4, max: 7 } };        // 主スレッドに使ってよい時間 ms。95%点で判定
const RAIN = 45, RAIN_EVERY = 6, PI = Math.PI, now = () => performance.now();
const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const quant = (a, q) => { if (!a.length) return NaN; const s = Float64Array.from(a).sort(), k = (s.length - 1) * q, i = Math.floor(k); return s[i] + (s[Math.min(s.length - 1, i + 1)] - s[i]) * (k - i); };

// ================================================================ 粒子：実際の演出（src/fx.js）の主な9種を写した混ぜ方。割合の合計は1。1粒あたりの塗る面積も、満杯の祝いの実測（約4100px²）にそろえてある
const CREAM = [0.97, 0.04, 92], GOLD = [0.88, 0.15, 88], MOON = [0.96, 0.07, 98], RAINBOW = [[0.74, 0.19, 12], [0.80, 0.16, 55], [0.91, 0.16, 98], [0.86, 0.17, 150], [0.82, 0.13, 215], [0.72, 0.16, 268]];
const glitter = u => (1 - u) * (0.45 + 0.55 * Math.abs(Math.sin(u * PI * 5))), soft = u => Math.min(1, u * 5) * Math.min(1, (1 - u) * 2.5);
export const MIX = [
  // 名前, 割合, 定義
  ['burst', 0.17, { add: 0.45, init: [life(34, 62), size(16, 36), zone(30), speed(3, 10, 'out'), color([GOLD, CREAM], { keep: 0.3 }), shape('sparkle', 'sparkle', 'dot'), spin(-0.08, 0.08)], act: [gravity(0.07), drag(0.055), grow(0.1, 1, 'early'), fade(0, 1, glitter)] }],
  ['tail', 0.18, { add: 0.65, init: [life(20, 32), size(18, 27), speed(0, 0.35), color([CREAM, MOON], { keep: 0.2 }), shape('dot')], act: [fade(0.8, 0), grow(1, 0.12)] }],
  ['fw', 0.16, { add: 0.75, stretch: 0.8, init: [life(48, 78), size(14, 20), speed(6, 12.5), color(RAINBOW), shape('streak')], act: [drag(0.052), gravity(0.045), colorTo([MOON]), fade(1, 0, 'late'), grow(0.35, 1, 'early')] }],
  ['petal', 0.13, { add: 0, init: [life(140, 230), size(26, 46), zone(60, 20), speed(6, 21, PI * 0.3, PI * 0.7), color(RAINBOW), shape('petal'), spin(-0.05, 0.05)], act: [gravity(0.055), drag(0.028), drift(34, 95), fade(1, 0, 'late'), grow(0.3, 1, 'early')] }],
  ['moon', 0.12, { add: 0.65, init: [life(110, 190), size(12, 30), zone(80, 30), speed(2.5, 8, PI * 0.36, PI * 0.64), color([MOON, CREAM]), shape('dot', 'sparkle'), spin(-0.02, 0.02)], act: [drag(0.014), gravity(0.012), drift(20, 120), fade(0, 1, soft)] }],
  ['conf', 0.10, { add: 0, init: [life(200, 280), size(20, 36), speed(0.5, 3, -PI * 0.7, -PI * 0.3), color(RAINBOW), shape('petal', 'petal', 'petal', 'heart'), spin(-0.07, 0.07)], act: [gravity(0.055), drag(0.014), drift(30, 90), fade(1, 0, 'late')] }],
  ['bub', 0.06, { add: 0.15, init: [life(70, 130), size(18, 58), speed(1.8, 5, PI * 0.42, PI * 0.58), color(RAINBOW), shape('bubble')], act: [drift(12, 70), grow(0, 1, 'early'), fade(1, 0, 'late')] }],
  ['wisp', 0.04, { add: 0.7, init: [life(46, 70), size(20, 26), speed(3, 6, PI * 0.15, PI * 0.85), color([CREAM]), shape('dot')], act: [attract(0.0004, 0.9), swirl(0.0004), fade(1, 0.5), grow(1, 0.6)] }],
  ['glow', 0.04, { add: 0.9, init: [life(14, 22), size(200, 230), color([[0.90, 0.10, 85]]), shape('dot')], act: [fade(0.75, 0, 'out'), grow(0.35, 1, 'out')] }],
];
// いつも「ちょうど N 個」生きている噴水。死んだ分を毎歩、12個ずつ あちこちから補充する（本物の演出も十数個ずつの小さな爆発の集まり）
export class Flow {
  constructor(cap, R = rng(11)) {
    this.R = R; this.P = new Particles({ cap, R, reserve: 0 }); this.want = 0; this.o = { n: 1, color: 0, tx: 0, ty: 0 };
    this.K = MIX.map(([name, share, d]) => ({ name, share, k: this.P.define(name, { ...d, max: Math.max(1, Math.ceil(cap * share)) }), want: 0 }));
  }
  set(n) {                                             // 数を変える。増えた分は年齢をばらして入れ、すぐ定常状態にする
    this.want = n; let left = n; this.K.forEach((q, i) => { q.want = i === this.K.length - 1 ? Math.max(0, Math.min(left, q.k.max)) : Math.min(left, Math.round(n * q.share)); left -= q.want; });
    if (left > 0) this.K[0].want += Math.min(left, this.K[0].k.max - this.K[0].want);
    for (const q of this.K) { const k = q.k, a = k.n; if (a > q.want) k.n = q.want; }
    this.P.count = this.K.reduce((s, q) => s + q.k.n, 0); const from = this.K.map(q => q.k.n); this.fill();
    this.K.forEach((q, i) => { const k = q.k; for (let j = from[i]; j < k.n; j++) k.age[j] = Math.floor(this.R() * 0.98 / k.inv[j]); });
  }
  fill() {
    const R = this.R, P = this.P, o = this.o;
    for (const q of this.K) for (let m = q.want - q.k.n; m > 0; m -= 12) { const x = (R() - 0.5) * 1300, y = R() * 1100; o.n = m < 12 ? m : 12; o.color = R() * 6 | 0; o.tx = q.name === 'wisp' ? x + 300 : undefined; o.ty = q.name === 'wisp' ? y + 200 : undefined; P.emit(q.name, x, y, o); }
  }
  step() { this.P.step(); this.fill(); }
}

// ================================================================ 物体：山を1度だけ作って写しを取り、毎回そこから始める
const KINDS = ['ball', 'star', 'heart', 'egg'];
function drop(w, R, top) {                               // 遊びの後半と同じ割合：玉5割・星2.6割・ハート2.1割・たまご3%
  const q = R(), k = q < 0.5 ? 0 : q < 0.76 ? 1 : q < 0.97 ? 2 : 3, r = k === 0 ? 17 + R() * 7 : k === 3 ? 38 + R() * 4 : 23 + R() * 5;
  return w.add(KINDS[k], (R() - 0.5) * (w.width - 90), top + R() * 60, r, { a: R() * 6.28, vy: -6, w: (R() - 0.5) * 0.1, rest: k ? 0.16 : 0.34 });
}
const isV = ArrayBuffer.isView;
function copy(d, s) {                                    // World の中身を丸ごと写す（中の作りが変わっても動くように、名前を決め打ちしない）
  for (const k of Object.keys(s)) { const v = s[k]; if (typeof v === 'function') continue;
    if (isV(v)) { if (isV(d[k]) && d[k].length === v.length) d[k].set(v); else d[k] = v.slice(); }
    else if (Array.isArray(v)) { if (Array.isArray(d[k])) { d[k].length = v.length; for (let i = 0; i < v.length; i++) d[k][i] = v[i]; } else d[k] = v.slice(); }
    else if (v instanceof Map || v instanceof Set) d[k] = new v.constructor(v);
    else if (v && typeof v === 'object') { if (!d[k] || typeof d[k] !== 'object') d[k] = {}; copy(d[k], v); }
    else d[k] = v; }
  return d;
}
class Pile {
  constructor() { this.shots = new Map(); this.live = new World({ sleepMode: 2 }); this.R = rng(1); this.k = 0; this.n = 0; this.state = 'sleep'; }
  build(n, state, steps = 420) {
    const key = n + state; if (this.shots.has(key)) return this.shots.get(key).info;
    const w = new World({ sleepMode: 2 }), R = rng(n * 7 + 3), base = state === 'rain' ? Math.max(0, n - RAIN) : n;
    while (w.n < base) { for (let i = 0; i < 3 && w.n < base; i++) drop(w, R, 1350); for (let s = 0; s < 4; s++) w.step(); }
    for (let s = 0; s < steps; s++) w.step();
    let forced = 0; if (state !== 'shake') for (let k = 0; k < w.n; k++) if (!w.asleep[w.list[k]]) { w.sleep(w.list[k]); forced++; }
    if (state === 'sleep') for (let s = 0; s < 3; s++) w.step();
    if (state === 'rain') for (let s = 0; s < 90; s++) { if (s % RAIN_EVERY === 0) drop(w, R, 1250); w.step(); }   // 最初の15個が山に届いて、ふだんの状態になってから
    if (state === 'shake') for (let s = 0; s < 48; s++) { this.shake(w, R, s); w.step(); }
    let top = 0; for (let k = 0; k < w.n; k++) top = Math.max(top, w.y[w.list[k]]);
    const info = { forced, start: w.n, top: Math.round(top) }; this.shots.set(key, { w, info }); return info;
  }
  shake(w, R, s) { if (s % 8 === 0) for (let q = 0; q < w.n; q++) w.impulse(w.list[q], (R() - 0.5) * 3, 1 + R() * 1.5, (R() - 0.5) * 0.04); }
  use(n, state) { this.n = n; this.state = state; this.k = 0; this.R = rng(n + 99); if (n) { this.build(n, state); copy(this.live, this.shots.get(n + state).w); } }
  step() {
    if (!this.n) return; const w = this.live, k = this.k++;
    if (this.state === 'shake') this.shake(w, this.R, k); else if (this.state === 'rain' && k % RAIN_EVERY === 0 && w.n < this.n) drop(w, this.R, 1250);
    w.step();
  }
}

// ================================================================ 1コマ
export class Rig {
  constructor(canvas, { cap = 40000, vw = 64, vh = 48, dpr = 1 } = {}) {
    this.draw = new Renderer(canvas); const gl = this.draw.gl, dr = gl.drawArraysInstanced.bind(gl); this.light = false;
    gl.drawArraysInstanced = (a, b, c, n) => dr(a, b, c, this.light && n > 1 ? 1 : n);           // light: 命令も転送もそのまま、GPU 側の仕事だけ1個分に減らす（主スレッドの時間だけを濁りなく測るため）
    this.B = new BodyPass(this.draw); this.pp = new ParticlePass(this.draw, cap); this.pile = new Pile(); this.flows = new Map(); this.cap = cap;
    this.cam = { x: 0, y: 571, s: 1 }; this.size(vw, vh, dpr); this.o = { pattern: 0, lit: 0, eye: 0, ao: 0, squash: 0, seed: 0, scale: 1, look: null }; this.px1 = new Uint8Array(4);
    this.env = { key: [1, 0.95, 0.85], keyDir: [-0.4, 0.7, 0.6], sky: [0.5, 0.6, 0.8], ground: [0.35, 0.3, 0.3], shadow: [0.08, 0.06, 0.16], glow: 0.4 }; this.t = 0; this.back = null;
    const seed = this.seed = new Float32Array(2000), R = rng(5); for (let i = 0; i < 2000; i++) seed[i] = R();
  }
  size(vw, vh, dpr) { this.draw.resize(vw, vh, dpr); this.cam.s = vh / 1270; }            // 満杯時のカメラ（見える高さ 1270）
  flow(n) { let f = this.flows.get(n); if (!f) { f = new Flow(Math.max(1, n)); f.set(n); for (let s = 0; s < 120; s++) f.step(); this.flows.set(n, f); } return f; }
  frame(F, out) {
    const d = this.draw, B = this.B, p = this.pile, t0 = now(); p.step();
    const t1 = now(); if (F && F.want) F.step();
    const t2 = now(); d.camera(this.cam); d.begin(); if (this.back) this.back(d); d.space('world'); B.begin(); this.t += 1 / 60;
    if (p.n) { const w = p.live, o = this.o, S = this.seed; for (let k = 0; k < w.n; k++) { const i = w.list[k]; o.pattern = i % 6; o.lit = i % 9 === 0 ? 0.35 : 0; o.eye = w.asleep[i]; o.ao = S[i]; o.seed = S[i]; B.push(w.px[i] + (w.x[i] - w.px[i]), w.py[i] + (w.y[i] - w.py[i]), w.pa[i] + (w.a[i] - w.pa[i]), w.r[i], KINDS.indexOf(w.shape[i]), i % 6, o); } }
    B.shadows(this.env); B.flush(this.env, this.t);
    const t3 = now(); if (F && F.want) this.pp.flush(F.P, this.t, 1); d.end();
    const t4 = now(); if (out) { out.phys.push(t1 - t0); out.part.push(t2 - t1); out.body.push(t3 - t2); out.pdraw.push(t4 - t3); out.all.push(t4 - t0); }
  }
  sync() { const gl = this.draw.gl; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, this.px1); }        // GPU 側が終わるまで待つ（計測の外）
  // 1マス：物体 n 個（状態 state）× 粒子 m 個。描いて待つのをくり返す。skip コマは捨てる
  cell(n, state, m, { frames = 90, min = 36, budget = 350, skip = 8 } = {}) {
    const F = m ? this.flow(m) : null, out = { phys: [], part: [], body: [], pdraw: [], all: [] }; this.pile.use(n, state); let awake = 0, solved = 0;
    for (let i = 0; i < skip; i++) { this.frame(F); this.sync(); } const t = now(); let i = 0;
    for (; i < frames && (i < min || now() - t < budget); i++) { this.frame(F, out); awake += n ? this.pile.live.stats.awake : 0; solved += n ? this.pile.live.stats.solved || 0 : 0; this.sync(); }
    const o = { n, state, m, frames: i, bodies: n ? this.pile.live.n : 0, awake: awake / i, solved: solved / i, drawn: F ? this.pp.n : 0, alive: F ? F.P.count : 0 };
    for (const k in out) { o[k] = quant(out[k], 0.5); o[k + 95] = quant(out[k], 0.95); } o.mean = out.all.reduce((a, b) => a + b, 0) / i; o.max = Math.max(...out.all); return o;
  }
}
let sink = 0;
export function probe(k = 9) { const a = new Float64Array(512), v = []; for (let r = 0; r < k; r++) { const t = now(); for (let j = 0; j < 260; j++) for (let i = 0; i < 512; i++) a[i] = a[i] * 0.999 + Math.sqrt(i + j); v.push(now() - t); sink += a[7]; } return quant(v, 0.5); } // 決まった計算の速さ。混み具合の物差し

// 描く面積：書き出した粒子の四角が、画面の何倍になるか（画面からはみ出す分は除く）。view={x0,x1,y0,y1} 世界座標
const PAD = [1.7, 1.25, 1.12, 1.3, 1.08, 1.06, 1.0];      // particlepass.js の頂点シェーダと同じ余白
export function coverage(P, buf, view, px = 1.6) {
  const n = P.write(buf), W = view.x1 - view.x0, H = view.y1 - view.y0; let sum = 0, big = 0;
  for (let i = 0; i < n; i++) { const q = i * STRIDE, s = buf[q + 4], r = Math.max(buf[q + 2] / 2, 1.2 / px), pad = PAD[s] + 1.5 / (r * px), st = buf[q + 10], c = Math.cos(buf[q + 3]), v = Math.sin(buf[q + 3]);
    let w = pad * 2, h = pad * 2, off = 0; if (s === 4) w *= Math.max(0.16, Math.abs(st)); if (s === 6) { const t = Math.max(1, st); w = pad * 2 + 2 * t - 1 - 1; off = -(t - 1); }
    const cx = buf[q] + off * r * c, cy = buf[q + 1] + off * r * v, hx = (Math.abs(c) * w + Math.abs(v) * h) * r / 2, hy = (Math.abs(v) * w + Math.abs(c) * h) * r / 2;
    const ix = Math.min(cx + hx, view.x1) - Math.max(cx - hx, view.x0), iy = Math.min(cy + hy, view.y1) - Math.max(cy - hy, view.y0); if (ix <= 0 || iy <= 0) continue;
    const a = w * h * r * r * (ix * iy) / (4 * hx * hy); sum += a; if (a > 0.01 * W * H) big += a; }
  return { n, k: sum / (W * H), big: big / (W * H), per: n ? sum / n : 0 };
}

// ================================================================ 実機のページ
const el = (tag, css = '', html = '') => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html) e.innerHTML = html; return e; };
const raf = () => new Promise(r => requestAnimationFrame(r)), nap = (ms = 0) => new Promise(r => setTimeout(r, ms));
const C = { ink: ok(0.27, 0.05, 285), sub: ok(0.50, 0.04, 285), line: ok(0.90, 0.02, 285), surf: ok(0.985, 0.006, 285), bg: ok(0.93, 0.025, 285), btn: ok(0.47, 0.17, 285), good: ok(0.93, 0.06, 155), mid: ok(0.94, 0.08, 95), bad: ok(0.89, 0.07, 25), red: ok(0.55, 0.19, 25), amb: ok(0.62, 0.13, 70) };
const RAMP = { 0: ok(0.80, 0.09, 255), 300: ok(0.67, 0.14, 255), 600: ok(0.53, 0.16, 258), 900: ok(0.38, 0.13, 262) };  // 物体の数は順序のある量なので、1色の濃さで表す

async function refresh() { await raf(); const v = []; let a = await raf(); for (let i = 0; i < 60; i++) { const b = await raf(); v.push(b - a); a = b; } return quant(v, 0.5); }

// 背景の代わり：ゲームの場面と同じ、画面いっぱいの絵4枚（1枚目は不透明）
function backdrop(draw) {
  const T = [0, 1, 2, 3].map(k => { const c = document.createElement('canvas'); c.width = 1600; c.height = 1200; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1200); g.addColorStop(0, ok(0.45 + k * 0.1, 0.1, 265 - k * 20, k ? 0.05 : 1)); g.addColorStop(1, ok(0.75, 0.1, 330 + k * 15, k ? 0.3 : 1)); x.fillStyle = g; x.fillRect(0, 0, 1600, 1200); return draw.tex(c); });
  return d => { d.space('scene'); for (const t of T) d.sprite(t, 800, 600, 1600, 1200); };
}

// 登り方式：粒子を増やしながら本物の画面更新で回し、コマ落ち（間隔が1.5倍以上）が5%を超える所を探す
async function climb(rig, n, state, hz, tell, top = 60000) {
  const F = new Flow(top), base = hz, log = []; rig.pile.build(n || 1, state);
  const trial = async m => {
    rig.pile.use(n, state); F.set(m); let a = 0; const gaps = [], busy = []; for (let i = 0; i < 12; i++) { a = await raf(); rig.frame(F); }
    for (let i = 0; i < 60; i++) { const t = now(); rig.frame(F); busy.push(now() - t); const b = await raf(); gaps.push(b - a); a = b; }
    const late = gaps.slice(1).filter(g => g > base * 1.5).length / (gaps.length - 1), q = { m, late, gap: quant(gaps, 0.5), gap95: quant(gaps, 0.95), busy: quant(busy, 0.5), busy95: quant(busy, 0.95) }; log.push(q); tell(q, log); return late <= 0.05; };
  const sure = async m => await trial(m) || await trial(m);   // 1回だけの引っかかりは やり直す
  if (!await sure(0)) return { n, state, ok: -1, bad: 0, log };
  let good = 0, bad = 0; for (let m = 1000; m <= top; m = Math.min(top, Math.round(m * 1.45 / 100) * 100)) { if (await sure(m)) { good = m; if (m === top) break; } else { bad = m; break; } }
  if (bad) for (let k = 0; k < 4 && bad - good > 400; k++) { const m = Math.round((good + bad) / 200) * 100; if (await sure(m)) good = m; else bad = m; }
  return { n, state, ok: good, bad, log };
}

export function crossing(pts, T) {                       // pts=[[粒子数, ms]…]（少ない順）。ms が T を超える粒子数を直線補間で。{v, over: 測った範囲で超えない}
  let top = 0; const p = pts.map(([m, v]) => [m, top = Math.max(top, v)]); if (p[0][1] > T) return { v: -1 };
  for (let i = 1; i < p.length; i++) if (p[i][1] > T) return { v: p[i - 1][0] + (p[i][0] - p[i - 1][0]) * (T - p[i - 1][1]) / (p[i][1] - p[i - 1][1]) };
  return { v: p[p.length - 1][0], over: true };
}
const num = v => Math.round(v).toLocaleString('ja-JP');

function page() {
  document.getElementById('load')?.remove(); const old = document.getElementById('c'); if (old) old.style.display = 'none';
  const root = el('div', `position:fixed;inset:0;overflow:auto;background:${C.bg};color:${C.ink};font:15px/1.6 -apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif;-webkit-user-select:text;user-select:text`); document.body.append(root);
  addEventListener('touchmove', e => { if (root.contains(e.target)) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  const card = el('div', `position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(720px,86vw);background:${C.surf};border-radius:20px;padding:26px 32px;text-align:center`,
    `<h1 style="font-size:22px;margin:0 0 8px">物と粒子を同時にどこまで出せるか（問い3）</h1><p style="margin:0 0 18px;color:${C.sub};text-align:left">ボールプールの物体と演出の粒子を増やしながら、この端末の上限を探します。約2分かかります。途中で画面にさわらず、低電力モードを切り、ほかのアプリを閉じておいてください。</p>`);
  const btn = el('button', `font:600 21px/1 inherit;font-family:inherit;color:${C.surf};background:${C.btn};border:0;border-radius:14px;padding:19px 44px`, '計測を始める'); card.append(btn); root.append(card);
  btn.addEventListener('click', () => { card.remove(); start(root).catch(e => { root.innerHTML = `<p style="padding:30px">計測が止まりました：${e.message}</p>`; throw e; }); }, { once: true });
}

async function start(root) {
  root.style.background = 'transparent'; root.style.pointerEvents = 'none'; const cv = el('canvas', 'position:fixed;left:0;top:0'); document.body.insertBefore(cv, root);
  const strip = el('div', `position:absolute;left:0;right:0;top:0;padding:12px 22px;background:${C.surf};font-variant-numeric:tabular-nums`); root.append(strip); const tell = (p, s) => { strip.innerHTML = `<b>${s}</b><div style="height:7px;border-radius:4px;background:${C.line};margin-top:6px"><div style="height:7px;border-radius:4px;width:${(p * 100).toFixed(0)}%;background:${C.btn}"></div></div>`; };
  tell(0, '画面の更新の速さを調べています'); await nap(300); const gap = await refresh(), hz = Math.round(1000 / gap), fps = hz > 90 ? 120 : 60, L = LIMITS[fps];
  // 1) 主スレッドの表（小さな画面に描いて、塗る時間を除く）
  const rig = new Rig(cv, { cap: 60000 }); rig.light = true; const nB = [0, 300, 600, 900], nP = [0, 3000, 6000, 12000, 20000, 40000], cells = []; let k = 0; const total = 2 * nB.length * nP.length;
  for (const m of nP) { tell(0.02, `準備しています（粒子 ${num(m)} 個）`); await nap(); if (m) rig.flow(m); }
  for (const s of ['rain', 'shake']) for (const n of nB) { if (n) { tell(0.03 + 0.4 * k / total, `${n}個の山を作っています`); await nap(); rig.pile.build(n, s); }
    for (const m of nP) { k++; if (!n && s === 'shake') { cells.push({ ...cells.find(c => !c.n && c.m === m), state: s }); continue; } tell(0.03 + 0.4 * k / total, `主スレッドの時間：物体 ${n}個（${STATES[s]}）＋ 粒子 ${num(m)}個`); await nap(); cells.push(rig.cell(n, s, m, { frames: 80, min: 30, budget: 500 })); } }
  // 2) 本物の大きさで登る（塗る時間も含む）
  const W = innerWidth, H = innerHeight, D = Math.min(2, devicePixelRatio || 1); rig.light = false; rig.size(W, H, D); rig.back = backdrop(rig.draw); const ups = [], plan = [[600, 'rain'], [600, 'shake'], [0, 'sleep']];
  for (let i = 0; i < plan.length; i++) { const [n, s] = plan[i]; tell(0.45 + 0.18 * i, `${n}個の山を作っています`); await nap(); ups.push(await climb(rig, n, s, gap, (q, log) => tell(0.45 + 0.18 * (i + Math.min(1, log.length / 16)), `コマ落ちを探しています：物体 ${n}個${n ? `（${STATES[s]}）` : ''} ＋ 粒子 ${num(q.m)}個　遅れたコマ ${(q.late * 100).toFixed(0)}%`))); }
  cv.remove(); root.style.pointerEvents = 'auto'; const res = { hz, fps, screen: [W, H, D], ua: navigator.userAgent, cells, ups }; window.__limit.result = res; report(root, res, L); return res;
}

function report(root, R, L) {
  root.innerHTML = ''; root.style.background = C.bg; const box = el('div', `margin:14px auto;max-width:1280px;background:${C.surf};border-radius:18px;padding:16px 24px`); root.append(box);
  const nB = [...new Set(R.cells.map(c => c.n))], nP = [...new Set(R.cells.map(c => c.m))], at = (s, n, m) => R.cells.find(c => c.state === s && c.n === n && c.m === m), up = u => u.ok < 0 ? '粒子0でもコマ落ち' : u.bad ? `${num(u.ok)}個` : `${num(u.ok)}個以上`;
  let h = `<h1 style="font-size:20px;margin:0 0 2px">この端末の上限（画面 ${R.screen[0]}×${R.screen[1]}・${R.screen[2]}倍、毎秒 ${R.hz} コマ）</h1><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:8px 0 12px">`;
  for (const u of R.ups) h += `<div style="border-left:5px solid ${C.btn};padding:2px 0 2px 12px"><div style="color:${C.sub}">物体 ${u.n}個${u.n ? `（${STATES[u.state]}）` : ''}と同時に出せる粒子</div><div style="font-size:27px;font-weight:650;line-height:1.3">${up(u)}</div></div>`;
  h += `</div><p style="margin:0 0 10px;color:${C.sub}">上の数字は、塗る時間も含めて実際に画面を動かし、遅れたコマが5%を超えない最大の粒子数です。ゲームで使う粒子の上限は、その7割以下を目安にしてください。</p>`;
  const W = 600, H = 270, l = 44, b = 34, t = 12, r = 74, all = R.cells.map(c => c.all95), top = Math.min(40, Math.max(L.max * 1.35, ...all) * 1.05), mx = nP[nP.length - 1], X = v => l + (W - l - r) * v / mx, Y = v => H - b - (H - b - t) * Math.min(v, top) / top, unit = [1, 2, 5, 10, 20].find(u => top / u <= 6) || 20;
  h += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:18px">';
  for (const s of ['rain', 'shake']) { let g = ''; for (let v = 0; v <= top; v += unit) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${C.line}"/><text x="${l - 7}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="${C.sub}">${v}</text>`;
    for (const v of [0, 10000, 20000, 30000, 40000]) if (v <= mx) g += `<text x="${X(v)}" y="${H - 14}" text-anchor="middle" font-size="12" fill="${C.sub}">${num(v)}</text>`;
    for (const [v, c, w] of [[L.safe, C.amb, '安全'], [L.max, C.red, '限界']]) if (v < top) g += `<line x1="${l}" x2="${W - r}" y1="${Y(v)}" y2="${Y(v)}" stroke="${c}" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${l + 6}" y="${Y(v) - 5}" font-size="12" fill="${C.sub}">${w} ${v}ms</text>`;
    let last = 1e9; for (const n of nB) { const p = nP.map(m => [X(m), Y(at(s, n, m).all95)]); g += `<path d="M${p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${RAMP[n]}" stroke-width="2.2" stroke-linejoin="round"/>`; p.forEach((q, i) => { g += `<circle cx="${q[0]}" cy="${q[1]}" r="4" fill="${RAMP[n]}" stroke="${C.surf}" stroke-width="1.5"><title>物体${n}個・粒子${num(nP[i])}個：${at(s, n, nP[i]).all95.toFixed(1)}ms</title></circle>`; }); const y = last = Math.min(last - 14, p[p.length - 1][1] + 4); g += `<text x="${W - r + 9}" y="${y}" font-size="12" fill="${C.ink}">物体${n}個</text>`; }
    h += `<div><b>1コマの主スレッド時間（${STATES[s]}、95%点、ミリ秒）</b><svg viewBox="0 0 ${W} ${H}" style="width:100%;display:block">${g}<text x="${(l + W - r) / 2}" y="${H}" text-anchor="middle" font-size="12" fill="${C.sub}">粒子の数</text></svg></div>`; }
  h += '</div>'; const td = 'padding:3px 9px;text-align:right;border-bottom:1px solid ' + C.line;
  h += `<table style="border-collapse:collapse;width:100%;font-size:13px;line-height:1.35;font-variant-numeric:tabular-nums;margin-top:6px"><tr><th style="${td};text-align:left">95%点（ms）</th>${nP.map(m => `<th style="${td}">粒子 ${num(m)}</th>`).join('')}<th style="${td}">安全 ${L.safe}ms まで</th><th style="${td}">限界 ${L.max}ms まで</th></tr>`;
  for (const s of ['rain', 'shake']) for (const n of nB) { if (!n && s === 'shake') continue; const pts = nP.map(m => [m, at(s, n, m).all95]), lim = T => { const q = crossing(pts, T); return q.v < 0 ? '粒子0でも超過' : (q.over ? '' : '約') + num(Math.round(q.v / 100) * 100) + (q.over ? ' 以上' : ''); };
    h += `<tr><td style="${td};text-align:left">物体 ${n}個${n ? `（${STATES[s]}）` : ''}</td>${pts.map(([, v]) => `<td style="${td};background:${v <= L.safe ? C.good : v <= L.max ? C.mid : C.bad}">${v.toFixed(1)}${v <= L.safe ? '' : v <= L.max ? ' △' : ' ×'}</td>`).join('')}<td style="${td}">${lim(L.safe)}</td><td style="${td}">${lim(L.max)}</td></tr>`; }
  h += `</table><p style="font-size:12px;color:${C.sub};margin:8px 0 0">表と図は JavaScript の計算と描画命令だけの時間で、塗る時間は含みません。△は安全の線、×は限界の線を超えた所。「降り続け」はふだんの遊び、「総動き」は全員が起きて揺れている最悪の場合。Safari の時計は1ms刻みなので、表の値は±1msの幅があります。</p>`;
  box.innerHTML = h;
}

if (typeof window !== 'undefined') { window.__limit = { Rig, Flow, Pile, probe, coverage, quant, crossing, climb, refresh, backdrop, BODIES, PARTS, result: null, start: () => document.querySelector('button').click() }; page(); }
