// 問い1の計測（担当16）。眠らせる処理の3方式を、同じ山・同じ雨・同じ揺れで比べる。
//  - 前半の「計測の核」は DOM に触れない。Node の test/q1.mjs からも同じ物を使う
//  - 後半は実機用のページ（保護者・開発者向け。文字を出してよい）。画面を1回押すと全部測って表と棒グラフを出す
//    まとめ方: node build.mjs src/bench_sleep.js bench-sleep.html --title "眠らせる処理の計測"
import { World, SLEEP_OFF, SLEEP_MATTER, SLEEP_PLUS } from './physics.js';

// ================================================================ 計測の核
export const MODES = [
  { id: 'off', mode: SLEEP_OFF, name: '眠りなし' },
  { id: 'matter', mode: SLEEP_MATTER, name: 'Matter式' },
  { id: 'plus', mode: SLEEP_PLUS, name: '補強版' },
];
export const COUNTS = [100, 300, 600];
export const RAIN = 45, RAIN_EVERY = 6;                 // 場面B: 45個を6歩に1個（毎秒10個）降らせる
export const SCENES = {
  A: { name: '静かな山', note: '積み上げて落ち着いた後。何もしない', frames: 90, sleepFirst: 300 },
  B: { name: '降り続ける山', note: '眠った山(N−45個)に毎秒10個。最初の1.5秒は数えず、次の3秒を測り、ちょうどN個で終わる', frames: 180, skip: 90, sleepFirst: 300, short: RAIN },
  C: { name: '総動き', note: '8歩ごとに全員を突き上げる。誰も眠れない', frames: 90, skip: 24, sleepFirst: 0 },
  D: { name: '一斉に起こした直後', note: '静かな山を全員起こし、誰も眠り直せない最初の55歩', frames: 55, sleepFirst: 300, wake: true },
};
export const MIXES = {
  std: { name: '玉7割・星3割', kinds: ['ball', 'ball', 'ball', 'ball', 'ball', 'ball', 'ball', 'star', 'star', 'star'] },
  ball: { name: '玉だけ', kinds: ['ball'] },
  star: { name: '星だけ', kinds: ['star'] },
};
export const ORDERS = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0], [0, 2, 1], [1, 0, 2]]; // 3回で各方式が1・2・3番手を1度ずつ
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

function drop(w, R, kinds) {
  const k = kinds[R() * kinds.length | 0], r = k === 'ball' ? 17 + R() * 7 : 23 + R() * 5;
  return w.add(k, (R() - 0.5) * (w.width - 80), 1300 + R() * 60, r, { a: R() * 6.28, vy: -6 });
}
function* pourTo(w, R, n, kinds, settle) {
  while (w.n < n) { for (let i = 0; i < 2 && w.n < n; i++) drop(w, R, kinds); for (let s = 0; s < 4; s++) w.step(); yield; }
  for (let s = 0; s < settle; s++) { w.step(); if (s % 8 === 0) yield; }
}
// 山を作る。どの方式にも肩入れしないよう「眠りなし」で積み、出来た山を3方式へ写して使う。
// 45個少ない山（場面B用）を先に作り、それに足してN個の山にする。長い計算なので少しずつ進める（yield）
export function* buildPiles(n, mix = 'std', seed = 1) {
  const R = rng(seed * 1000 + n), kinds = MIXES[mix].kinds, w = new World({ sleepMode: SLEEP_OFF });
  yield* pourTo(w, R, n - RAIN, kinds, 420); const less = cloneWorld(w, SLEEP_OFF);
  yield* pourTo(w, R, n, kinds, 420);
  return { n, mix, full: w, less };
}
// 山をそっくり写す。方式ごとの設定値（しきい値など）だけは写す先の物を残す。物理の中身が変わっても動くよう一般的に書く
export function cloneWorld(src, mode) {
  const w = new World({ sleepMode: mode }), base = new World({ sleepMode: src.sleepMode });
  for (const k of Object.keys(src)) {
    const a = src[k]; if (typeof a === 'function' || a === undefined) continue;
    if (a === null || typeof a !== 'object') { if (base[k] === w[k]) w[k] = a; continue; }
    copy(w, k, a);
  }
  return w;
}
function copy(o, k, a) {
  const b = o[k];
  if (ArrayBuffer.isView(a)) { if (b && b.length === a.length) b.set(a); else o[k] = a.slice(); }
  else if (Array.isArray(a)) o[k] = a.slice();
  else if (b && a.constructor === Object) for (const q of Object.keys(a)) { if (a[q] && typeof a[q] === 'object') copy(b, q, a[q]); else b[q] = a[q]; }
  else o[k] = structuredClone(a);
}
// 場面ごとの出発点。A・B・D は方式ごとに300歩進めて、眠れる物を先に眠らせておく（計測には入れない）
export function prepare(piles, sceneId, m) {
  const S = SCENES[sceneId], w = cloneWorld(S.short ? piles.less : piles.full, MODES[m].mode);
  for (let s = 0; s < S.sleepFirst; s++) w.step();
  return w;
}
// 1回分。act() は毎歩の前に呼ぶ仕掛け（計測の外）
export class Run {
  constructor(ready, sceneId, m, mix, round) {
    this.S = SCENES[sceneId]; this.id = sceneId; this.w = cloneWorld(ready, MODES[m].mode); this.k = 0;
    this.R = rng(77 + round * 13); this.kinds = MIXES[mix].kinds; this.left = this.S.short || 0;
    if (this.S.wake) this.w.wakeAll();
  }
  act() {
    const w = this.w, R = this.R, k = this.k++;
    if (this.id === 'B' && this.left > 0 && k % RAIN_EVERY === 0) { this.left--; drop(w, R, this.kinds); }
    if (this.id === 'C' && k % 8 === 0) for (let q = 0; q < w.n; q++) w.impulse(w.list[q], (R() - 0.5) * 3, 1 + R() * 1.5, (R() - 0.5) * 0.04);
  }
  sum() { let s = 0; const w = this.w; for (let q = 0; q < w.n; q++) { const i = w.list[q]; s += w.x[i] * 1.37 + w.y[i] + w.a[i]; } return s; } // 動きが同じかを確かめる値
}
// 混み具合を見るための決まった計算（約1ms×5の中央値）
let sink = 0;
export function probe(reps = 5) {
  const t = [];
  for (let q = 0; q < reps; q++) { const a = performance.now(); let s = 1.1; for (let i = 0; i < 120000; i++) s = s * 1.0000001 + (i & 7) * 1e-9; sink += s; t.push(performance.now() - a); }
  return t.sort((a, b) => a - b)[reps >> 1];
}
export function stats(a) {
  const s = Array.from(a).sort((x, y) => x - y), n = s.length, q = p => s[Math.min(n - 1, Math.floor(p * n))];
  return { mean: s.reduce((x, y) => x + y, 0) / n, med: q(0.5), p95: q(0.95), max: s[n - 1] };
}
// 時計の刻み（Safari は 1ms のことがある）
export function clockStep() { let m = 1e9, t = performance.now(); for (let k = 0; k < 40; k++) { let u; do u = performance.now(); while (u === t); m = Math.min(m, u - t); t = u; } return m; }

// 計測の本体。plan = { scenes:'ABCD', counts, mixes, rounds, seed }。host = { next():次のコマを待つ, draw(w,k):[書き込みms, 命令ms], tell(状況), pause():画面に譲る }
// 返り値: 条件ごとの集計の配列
export async function measure(plan, host = {}) {
  const { scenes = 'ABCD', counts = COUNTS, mixes = ['std'], rounds = 3, seed = 1, limit = 1.25, retryFor = 15 } = plan, cells = new Map(), pause = host.pause || (() => 0);
  let ref = 0, retries = 0, dropped = 0, done = 0; const total = rounds * mixes.length * counts.length * [...scenes].reduce((s, c) => s + SCENES[c].frames + 40, 0) * 3, jitter = host.dither || 0;
  const ready = new Map(), R = rng(5);
  for (const mix of mixes) for (const n of counts) {
    host.tell?.({ phase: 'build', n, mix, p: 0 });
    const it = buildPiles(n, mix, seed); let r, k = 0; while (!(r = it.next()).done) if (++k % 6 === 0) await pause();
    for (const s of scenes) for (let m = 0; m < 3; m++) { ready.set(`${mix}|${n}|${s}|${m}`, prepare(r.value, s, m)); await pause(); }
  }
  // 暖機: 全方式・全場面を少しずつ動かしてから測り始める
  for (const [key, w] of ready) { const [mix, , s, m] = key.split('|'), run = new Run(w, s, +m, mix, 99); for (let k = 0; k < 90; k++) { run.act(); run.w.step(); if (host.draw && k % 4 === 0) host.draw(run.w, k); } await pause(); }
  await host.begin?.(); ref = probe(9);
  for (let round = 0; round < rounds; round++) {
    for (const mix of mixes) for (const n of counts) for (const s of scenes) for (const m of ORDERS[round % ORDERS.length]) {
      const S = SCENES[s], key = `${mix}|${n}|${s}|${m}`; host.tell?.({ phase: 'run', n, mix, scene: s, mode: m, round, rounds, p: done / total });
      let b;
      for (let tries = 0; ; tries++) {
        const p0 = probe(); b = await block(ready.get(key), s, m, mix, round); const p1 = probe();
        ref = Math.min(ref, p0, p1); b.busy = Math.max(p0, p1) / ref;
        if (b.busy <= limit || tries >= 3 || retries > retryFor) break; dropped++; retries++; // 混んでいた回は捨てて測り直す（長引かないよう上限あり）
      }
      done += S.frames + 40;
      let c = cells.get(key); if (!c) cells.set(key, c = { mix, n, scene: s, mode: MODES[m].id, blocks: [] }); c.blocks.push(b);
    }
    host.round?.(summarize(cells), round + 1);
  }
  return { cells: summarize(cells), ref, dropped, sink: sink > 0 };

  async function block(w0, s, m, mix, round) {
    const run = new Run(w0, s, m, mix, round), w = run.w, S = run.S, F = S.frames, b = { step: [], write: [], draw: [], gap: [], awake: 0, solved: 0, contacts: 0, n: 0 };
    for (let k = 0; k < (S.skip || 0); k++) { run.act(); w.step(); }
    let last = 0;
    for (let k = 0; k < F; k++) {
      if (host.next) { const t = await host.next(); if (last) b.gap.push(t - last); last = t; }
      run.act(); if (jitter) for (let i = R() * jitter | 0; i > 0; i--) sink += i & 1;  // 時計が粗い端末では測り始めをずらし、平均の偏りを消す
      const t0 = performance.now(); w.step(); const t1 = performance.now();
      b.step.push(t1 - t0); if (host.draw) { const d = host.draw(w, k); b.write.push(d[0]); b.draw.push(d[1]); }
      b.awake += w.stats.awake / F; b.solved += w.stats.solved / F; b.contacts += w.nc / F; b.n += w.n / F;
    }
    b.sum = run.sum(); return b;
  }
}
const cat = (B, k) => B.flatMap(b => b[k]), avg = a => a.reduce((x, y) => x + y, 0) / a.length;
function summarize(cells) {
  return [...cells.values()].map(({ blocks: B, ...c }) => {
    const tot = b => b.step.map((v, i) => v + (b.write[i] || 0) + (b.draw[i] || 0)), gaps = cat(B, 'gap');
    return { ...c, frames: B.length * B[0].step.length, step: stats(cat(B, 'step')), frame: stats(B.flatMap(tot)),
      write: B[0].write.length ? avg(cat(B, 'write')) : 0, draw: B[0].draw.length ? avg(cat(B, 'draw')) : 0,
      rounds: B.map(b => avg(b.step)), roundsFrame: B.map(b => avg(tot(b))), busy: B.map(b => b.busy), sums: B.map(b => b.sum),
      bodies: avg(B.map(b => b.n)), awake: avg(B.map(b => b.awake)), solved: avg(B.map(b => b.solved)), contacts: avg(B.map(b => b.contacts)),
      gap: gaps.length ? { med: stats(gaps).med, slow: gaps.filter(g => g > 20).length / gaps.length } : null };
  });
}
export const get = (cells, scene, n, mode, mix = 'std') => cells.find(c => c.scene === scene && c.n === n && c.mode === mode && c.mix === mix);

// ================================================================ 描く側（ページだけ）
async function makeScreen(canvas, vw, vh, dpr) {
  const { Renderer } = await import('./gl.js'), { BodyPass } = await import('./bodies.js');
  const d = new Renderer(canvas); d.resize(vw, vh, dpr); const H = 1270; d.camera({ x: 0, y: H / 2 - 64, s: vh / H });
  let bodies = new BodyPass(d); d.onRestore = () => { bodies = new BodyPass(d); };
  const env = { key: [1, 0.94, 0.84], keyDir: [-0.5, 0.65, 0.6], sky: [0.42, 0.55, 0.72], ground: [0.3, 0.26, 0.3], shadow: [0.03, 0.02, 0.09], glow: 0 };
  const o = { pattern: 0, lit: 0, eye: 0, ao: 0, squash: 0, seed: 0, scale: 1, look: null }, KIND = { ball: 0, star: 1, heart: 2, egg: 3 }, res = [0, 0], al = 0.5;
  // 1コマ分: 補間した位置を描画用の配列へ書き（write）、描画命令を出す（draw）
  function frame(w, k) {
    const t0 = performance.now(); d.begin(); d.space('world'); bodies.begin();
    for (let q = 0; q < w.n; q++) {
      const i = w.list[q]; o.eye = w.asleep[i]; o.pattern = i % 6; o.seed = i * 0.618 % 1;
      bodies.push(w.px[i] + (w.x[i] - w.px[i]) * al, w.py[i] + (w.y[i] - w.py[i]) * al, w.pa[i] + (w.a[i] - w.pa[i]) * al, w.r[i], KIND[w.shape[i]], i % 6, o);
    }
    const t1 = performance.now(); bodies.shadows(env); bodies.flush(env, k / 60); d.end(); const t2 = performance.now();
    res[0] = t1 - t0; res[1] = t2 - t1; return res;
  }
  // 画素を塗り終わるまで待った時間（GPUのない機械では参考にならない）
  function paint(w) { const gl = d.gl, px = new Uint8Array(4), T = []; for (let k = 0; k < 12; k++) { const t = performance.now(); frame(w, k); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); T.push(performance.now() - t); } return stats(T.slice(2)); }
  return { d, frame, paint };
}
const raf = () => new Promise(r => requestAnimationFrame(r)), rest = () => new Promise(r => setTimeout(r, 0));

if (typeof document !== 'undefined') page();
async function page() {
  const canvas = document.getElementById('c') || document.body.appendChild(Object.assign(document.createElement('canvas'), { id: 'c' }));
  document.getElementById('load')?.remove();
  // 自動計測用の入口（test/q1.mjs）。画素塗りが主スレッドの邪魔をしないよう粗い解像度で描く
  let scr = null; const screen = async dpr => { if (!scr) scr = await makeScreen(canvas, innerWidth, innerHeight, dpr); else scr.d.resize(innerWidth, innerHeight, dpr); return scr; };
  window.__bench = {
    clock: clockStep, isolated: () => !!globalThis.crossOriginIsolated,
    // paced: 毎コマ画面の更新を待つ（実際の遊びと同じ間隔）。そうでなければ3コマに1度だけ待って早く回す
    async run(plan, { paced = false, throttle = 1 } = {}) {
      const s = await screen(0.1); let k = 0; const set = v => throttle > 1 ? window.__throttle(v) : 0;
      const r = await measure(plan, { next: () => paced || ++k % 3 === 0 ? raf() : performance.now(), draw: s.frame, begin: () => set(throttle) }); await set(1); return r;
    },
    async paint(n, dpr = 1) { const s = await screen(dpr), it = buildPiles(n); let r; while (!(r = it.next()).done); return s.paint(r.value.full); },
    show(res) { ui.result(res, { clock: 0.005 }); },
  };
  const ui = makeUI(async () => {
    const s = await screen(Math.min(2, devicePixelRatio || 1)), clock = clockStep(), t0 = performance.now(); let res;
    // 空回し1msが何回分かを測り、時計が粗い時だけ測り始めを0〜1msずらす
    let spin = 0; if (clock > 0.2) { const a = performance.now(); let k = 0; while (performance.now() - a < 20) for (let i = 0; i < 1000; i++) { sink += i & 1; k++; } spin = k / 20 * clock; }
    const q = new URLSearchParams(location.search), rounds = +q.get('rounds') || 3, counts = q.get('counts') ? q.get('counts').split(',').map(Number) : COUNTS; // ?rounds=1&counts=600 で短く測れる
    res = await measure({ rounds, counts, limit: 1.6 }, { next: raf, draw: s.frame, pause: rest, dither: spin, tell: q => ui.tell(q), round: cells => ui.note(cells) });
    ui.result(res, { clock, sec: (performance.now() - t0) / 1000 });
  });
}

// ---------------------------------------------------------------- 画面（文字あり。計測者向け）
function makeUI(start) {
  const C = { ink: '#1d1a2b', sub: '#625d78', line: '#dcd8ea', surf: '#fbfaff', off: '#257de0', matter: '#f47230', plus: '#00b894' }; // 3色は色覚の違いに耐える並び（検証済みの既定配色の1〜3番）
  const el = (t, css, html) => { const e = document.createElement(t); if (css) e.style.cssText = css; if (html !== undefined) e.innerHTML = html; return e; };
  const css = el('style'); css.textContent = `#bn{position:fixed;inset:0;font:15px/1.5 -apple-system,"Hiragino Sans","Noto Sans CJK JP",sans-serif;color:${C.ink};display:flex;align-items:center;justify-content:center}
#bn .card{background:${C.surf};border-radius:18px;padding:22px 26px;max-width:760px;box-shadow:0 10px 40px rgba(40,30,90,.28)}
#bn.full{background:${C.surf};display:block;overflow:auto;touch-action:pan-y;padding:14px 22px;box-sizing:border-box}
#bn h1{font-size:20px;margin:0 0 6px}#bn p{margin:6px 0;color:${C.sub}}#bn button{font-family:inherit;font-size:20px;font-weight:600;line-height:1;color:${C.surf};background:#4636b8;border:0;border-radius:14px;padding:18px 34px;margin-top:10px}
#bn .strip{position:absolute;left:0;right:0;top:0;padding:10px 18px;background:rgba(251,250,255,.93)}#bn .bar{height:8px;border-radius:4px;background:#d9d3f3;margin-top:6px;overflow:hidden}#bn .bar i{display:block;height:100%;background:#4636b8;border-radius:4px}
#bn table{border-collapse:collapse;width:100%;font-size:13px;line-height:1.25;font-variant-numeric:tabular-nums}#bn th,#bn td{padding:3px 5px;text-align:right;border-bottom:1px solid ${C.line};white-space:nowrap}#bn th{color:${C.sub};font-weight:600}#bn td:first-child,#bn th:first-child{text-align:left}
#bn .key{display:inline-block;width:11px;height:11px;border-radius:3px;margin:0 5px 0 14px;vertical-align:-1px}#bn .ch{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:4px 0 8px}#bn svg{width:100%;height:auto;display:block}#bn .tip{position:fixed;pointer-events:none;background:${C.ink};color:${C.surf};padding:7px 10px;border-radius:8px;font-size:13px;display:none;white-space:pre-line;z-index:2}`;
  document.head.append(css); const root = el('div'); root.id = 'bn'; document.body.append(root);
  // まとめ用の土台は指の動きを全部止めるので、結果の表だけは縦に送れるようにする
  window.addEventListener('touchmove', e => { if (root.classList.contains('full')) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  const card = el('div', '', `<h1>「眠らせる処理」の計測（問い1）</h1><p>物を100・300・600個ためて、止まった物を眠らせる処理の3方式を比べます。場面は4つ、くり返しは3回。機種の速さに応じて3〜5分かかります。画面を1回押すと始まり、終わると表と棒グラフが出ます。</p><p>・充電しながら、ほかのアプリを閉じて測ってください（低電力モードは切る）<br>・途中で画面を触らず、画面を消さないでください<br>・時間は「物理1歩＋描画データの書き込み＋描画命令」の主スレッド時間です</p>`), btn = el('button', '', 'はかる'); card.className = 'card'; card.append(btn); root.append(card);
  let strip = null, live = '';
  root.addEventListener('click', () => { root.innerHTML = ''; strip = el('div'); strip.className = 'strip'; root.append(strip); start().catch(e => { root.innerHTML = ''; root.append(el('div', '', `<h1>止まりました</h1><p>${String(e.message || e).replace(/</g, '&lt;')}</p>`)); root.firstChild.className = 'card'; }); }, { once: true });
  const f = (v, d = 2) => v >= 100 ? v.toFixed(0) : v.toFixed(d);
  return {
    tell(q) { if (strip) strip.innerHTML = (q.phase === 'build' ? `${q.n}個の山を作っています…` : `${q.round + 1}回目／${q.rounds}回　${q.n}個　${SCENES[q.scene].name}　${MODES[q.mode].name}`) + live + `<div class="bar"><i style="width:${(q.p * 100).toFixed(1)}%"></i></div>`; },
    note(cells) { const a = get(cells, 'B', 600, 'off'), b = get(cells, 'B', 600, 'plus'); if (a) live = `　<span style="color:${C.sub}">（途中経過 600個・降り続ける山：なし ${f(a.frame.mean)}ms → 補強版 ${f(b.frame.mean)}ms）</span>`; },
    result({ cells, dropped }, info) {
      root.className = 'full'; root.innerHTML = '';
      const keys = MODES.map(m => `<i class="key" style="background:${C[m.id]}"></i>${m.name}`).join('');
      root.append(el('div', 'display:flex;align-items:baseline;gap:18px', `<h1>1コマにかかる主スレッド時間（平均、ミリ秒）</h1><span>${keys}</span>`));
      const top = Math.max(...cells.map(c => c.frame.mean)) * 1.08, unit = [0.5, 1, 2, 5, 10, 20, 50].find(u => top / u <= 5) || 100, grid = el('div'); grid.className = 'ch'; root.append(grid);
      const tip = el('div'); tip.className = 'tip'; root.append(tip); const W = 280, Hh = 190, L = 30, B = 20, T = 14, ph = Hh - B - T, y = v => T + ph - v / top * ph;
      for (const s of Object.keys(SCENES)) {
        let g = ''; for (let v = 0; v <= top; v += unit) g += `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="${C.line}"/><text x="${L - 5}" y="${y(v) + 4}" text-anchor="end" fill="${C.sub}" font-size="11">${v}</text>`;
        COUNTS.forEach((n, a) => { const cx = L + (W - L) * (a + 0.5) / 3; g += `<text x="${cx}" y="${Hh - 5}" text-anchor="middle" fill="${C.sub}" font-size="12">${n}個</text>`;
          MODES.forEach((m, b) => { const c = get(cells, s, n, m.id); if (!c) return; const x = cx + (b - 1.5) * 23 + 1, h = Math.max(1, y(0) - y(c.frame.mean)), r = Math.min(4, h), yy = y(0) - h;
            g += `<path data-k="${s}|${n}|${m.id}" fill="${C[m.id]}" d="M${x} ${y(0)}V${yy + r}q0 ${-r} ${r} ${-r}h${21 - 2 * r}q${r} 0 ${r} ${r}V${y(0)}z"/>`;
            if (n === 600) g += `<text x="${x + 10.5}" y="${yy - 4}" text-anchor="middle" fill="${C.ink}" font-size="11">${f(c.frame.mean, 1)}</text>`; }); });
        const p = el('div', '', `<b>${s} ${SCENES[s].name}</b><svg viewBox="0 0 ${W} ${Hh}">${g}</svg>`); grid.append(p);
      }
      const hover = e => { const q = e.target.dataset?.k; if (!q) { tip.style.display = 'none'; return; } const [s, n, m] = q.split('|'), c = get(cells, s, +n, m); tip.textContent = `${SCENES[s].name} ${n}個 ${MODES.find(x => x.id === m).name}\n平均 ${f(c.frame.mean)}ms（物理 ${f(c.step.mean)}）\n中央 ${f(c.frame.med)} ／95%点 ${f(c.frame.p95)} ／最大 ${f(c.frame.max)}\n起きている数 ${c.awake.toFixed(0)} ／解いた接触 ${c.solved.toFixed(0)}`; tip.style.display = 'block'; tip.style.left = Math.min(innerWidth - 270, e.clientX + 12) + 'px'; tip.style.top = e.clientY + 14 + 'px'; };
      grid.addEventListener('pointermove', hover); grid.addEventListener('pointerdown', hover);
      let h = `<tr><th>場面</th><th>個数</th>${MODES.map(m => `<th>${m.name}<br>平均（うち物理）</th><th>95%点</th>`).join('')}<th>差<br>なし−補強版</th><th>倍率</th><th>起きている数<br>なし/Matter/補強</th><th>遅れたコマ<br>なし/Matter/補強</th></tr>`;
      for (const s of Object.keys(SCENES)) for (const n of COUNTS) { const c = MODES.map(m => get(cells, s, n, m.id)); if (!c[0]) continue;
        h += `<tr><td>${s} ${SCENES[s].name}</td><td>${n}</td>${c.map(q => `<td>${f(q.frame.mean)}（${f(q.step.mean)}）</td><td>${f(q.frame.p95)}</td>`).join('')}<td><b>${f(c[0].frame.mean - c[2].frame.mean).replace(/^-(0\.00)$/, '$1')}</b></td><td>${f(c[0].frame.mean / c[2].frame.mean, 1)}倍</td><td>${c.map(q => q.awake.toFixed(0)).join('/')}</td><td>${c.map(q => q.gap ? (q.gap.slow * 100).toFixed(0) + '%' : '–').join('/')}</td></tr>`; }
      root.append(el('table', '', h));
      root.append(el('p', 'font-size:12px', `「遅れたコマ」は画面の更新が20msより空いた割合（画素を塗る時間も含む実際のなめらかさ）。1コマの持ち時間は60コマ/秒で16.7ms。時計の刻み ${f(info.clock, 3)}ms${info.clock > 0.2 ? '（刻みが粗いので、中央値・95%点は刻み単位の目安。平均は測り始めをずらして偏りを消してある）' : ''}${info.sec ? `。計測 ${info.sec.toFixed(0)}秒` : ''}。混雑で捨てた回 ${dropped}。${navigator.userAgent.replace(/</g, '')}`));
    },
  };
}
