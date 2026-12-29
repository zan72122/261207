/* 手ざわりの実測（Node）。ゲームが使う js/soft.js をそのまま動かして測る。  node tools/feel.js [key=value ...] */
const { Soft, FEEL, DT, N } = require('../js/soft.js');
const over = {}; for (const a of process.argv.slice(2)) { const [k, v] = a.split('='); if (k in FEEL) over[k] = +v; }
const FR = 1 / 60, SUB = Math.round(FR / DT);
const RAY = [0, -.42, -.9075];                    // ゲームのカメラとほぼ同じ見下ろし
function measure(feel, S = 1) {
  const F = { ...FEEL, ...feel }, out = {};
  /* 静止するまで落ち着かせた状態を1回だけ作り、各測定はその写しから始める */
  const base = new Soft(); base.feel = F; base.reset(S); for (let i = 0; i < 480; i++) base.step(DT); base.normals();
  const make = () => { const s = new Soft(); s.feel = F; s.reset(S); s.x.set(base.x); s.v.set(base.v); s.nor.set(base.nor); s.m = base.m.slice(); return s; };
  /* カメラにいちばん向いた頂点 */
  const front = s => { let b = 0, bd = 9; for (let i = 0; i < N; i++) { const d = s.nor[i*3]*RAY[0] + s.nor[i*3+1]*RAY[1] + s.nor[i*3+2]*RAY[2]; if (d < bd) { bd = d; b = i; } } return b; };
  const width = s => { let a = 9, b = -9; for (let i = 0; i < N; i++) { a = Math.min(a, s.x[i*3]); b = Math.max(b, s.x[i*3]); } return b - a; };
  const hei = s => { let a = 9, b = -9; for (let i = 0; i < N; i++) { const h = s.x[i*3+1]*.9075 - s.x[i*3+2]*.42; a = Math.min(a, h); b = Math.max(b, h); } return b - a; }; // 画面での縦幅
  const at = (s, i) => [s.x[i*3], s.x[i*3+1], s.x[i*3+2]], dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2], sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  /* F3 F4 F5：押す → 離す */
  const press = (hold, watch) => {
    const s = make(), i = front(s), p0 = at(s, i), w0 = width(s), v0 = hei(s), h0 = s.m[1], c = s.grab(i, RAY), rows = [];
    for (let t = 0; t < hold + watch; t += DT) { if (t >= hold && c.alive) s.release(c); s.step(DT); if (rows.length % 4 === 0) s.normals(); rows.push({ t: t + DT, d: dot(sub(at(s, i), p0), c.push) / S, w: width(s) / w0 - 1, v: hei(s) / v0 - 1, h: (s.m[1] - h0) / S }); }
    return rows;
  };
  const L = press(.5, 1.6), pick = (r, t) => r.reduce((a, b) => Math.abs(b.t - t) < Math.abs(a.t - t) ? b : a);
  out.F3a = pick(L, .1).d; out.F3b = pick(L, .5).d; out.F5 = pick(L, .5).w;
  const T = press(.06, .8); out.F3c = Math.max(...T.map(r => r.d)); out.F7 = -pick(L, .5).v; out.F7t = -Math.min(...T.map(r => r.v));
  const rel = L.filter(r => r.t > .5), d0 = pick(L, .5).d, z = rel.find(r => r.d <= 0);
  out.F8 = Math.max(...rel.map(r => r.v)); out.F4a = z ? (z.t - .5) * 1000 : NaN; out.F4b = -Math.min(...rel.map(r => r.d)) / d0;
  let last = .5; for (const r of rel) if (Math.abs(r.d) > .05 * d0) last = r.t; out.F4d = last - .5;
  /* F4c：全身のゆれ（重心の上下）のゼロ交差から */
  { const zc = []; const e = rel[rel.length-1].h; for (let i = 1; i < rel.length; i++) if ((rel[i-1].h - e) * (rel[i].h - e) < 0) zc.push(rel[i].t); const k = Math.min(zc.length - 1, 6); out.F4c = k > 0 ? k / 2 / (zc[k] - zc[0]) : NaN; }
  /* F1：800px/s 直線ドラッグ。実の半径 S=1 は画面で約 118px（12.9型） */
  { const s = make(), PX = 118, i = front(s), c = s.grab(i, RAY), sp = 800 / PX; for (let k = 0; k < 24; k++) s.step(DT);
    let fx = 0, l = []; for (let f = 0; f < 8; f++) { fx += sp * FR; if (fx > .95 * S) break; c.d = [fx, 0, 0]; for (let k = 0; k < SUB; k++) s.step(DT); l.push((fx - (s.x[i*3] - c.p0[0])) / sp * 1000); } out.F1 = l[l.length-1]; out.F1n = l.length; }
  /* F2：1.5Hz ±0.4R。最小二乗で位相を出す */
  { const s = make(), i = front(s), c = s.grab(i, RAY), W = 2 * Math.PI * 1.5; let A = [0,0], B = [0,0]; for (let f = 0; f < 200; f++) { const t = f * FR; for (let k = 0; k < SUB; k++) { c.d = [.4 * S * Math.sin(W * (t + (k + 1) * DT)), 0, 0]; s.step(DT); } if (f >= 80) { const u = W * (f + 1) * FR, sn = Math.sin(u), cs = Math.cos(u), g = s.x[i*3], m = s.m[0]; A[0] += g*sn; A[1] += g*cs; B[0] += m*sn; B[1] += m*cs; } }
    out.F2 = (Math.atan2(A[1], A[0]) - Math.atan2(B[1], B[0])) / W * 1000; out.F2amp = Math.hypot(...B) / Math.hypot(...A); }
  out.rows = L; return out;
}
const SPEC = { F1:['追随の遅れ ms',8,-1,17], F2:['本体の遅れ ms',80,60,110], F3a:['沈み 100ms',.20,.16,.24], F3b:['沈み 500ms',.30,.25,.35], F3c:['短タップ沈み',.14,.12,1], F4a:['返り ms',60,40,80], F4b:['行き過ぎ',.32,.22,.42], F4c:['ゆれ Hz',4.5,3.8,5.5], F4d:['収まり s',.8,.6,1.1], F5:['ふくらみ',.08,.05,.12],
  /* 後から足した「画面で見える量」。輪郭のたて幅の変化 */ F7:['つぶれ 500ms',.12,.08,.16], F7t:['つぶれ短タップ',.08,.05,.13], F8:['離すとのびる',.05,.03,.08] };
if (require.main === module) {
  const S = +(process.argv.find(a => a.startsWith('S=')) || 'S=1').slice(2), r = measure(over, S);
  for (const k in SPEC) { const [n, g, a, b] = SPEC[k], v = r[k]; console.log(`${k.padEnd(4)} ${n.padEnd(10, '　')} 目標 ${String(g).padEnd(5)} 実測 ${v.toFixed(3).padStart(8)}  ${v >= a && v <= b ? 'OK' : '★外れ'}`); }
  console.log('重心の振れ幅／つまんだ点', r.F2amp.toFixed(3));
  if (process.argv.includes('trace')) for (const x of r.rows.filter((_, i) => i % 8 === 0)) console.log(x.t.toFixed(3), x.d.toFixed(3), x.w.toFixed(3), x.h.toFixed(3));
}
module.exports = { measure, SPEC };
