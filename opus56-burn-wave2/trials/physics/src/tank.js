// 水槽（ボールプールの器）。奥の板・ふかふかの柱・床の扉・絵の目盛り・栓。
// 絵は起動時に「高さの地図 → 法線 → 光」で1画素ずつ陰影を計算して焼き、毎フレームはスプライトだけ（最大 約55枚）。
import { oklin, ok } from './color.js';

const W = 620, TOP = 1290, CX = 656, HALF = 37;             // 内側の壁 x、柱の高さ、柱の中心 x、柱の半幅
const K = 2, SEG = 86, PM = 9, PBOT = -74;                  // 焼く解像度(px/世界px)、クッション1つの高さ、余白、柱の下端
const TH = 82, NSEG = 6;                                    // 床の厚み、扉1枚あたりのクッション数
const BR = 43, BM = 58, PR = 58;                            // バッジの半径と絵の半幅、栓の半径
const TUBE0 = 16, TUBE = 9.5;                               // 光の溝の下端と半幅
const MARKS = [143, 338, 559, 780];
const STRIPE = [[0.80, 0.125, 8], [0.955, 0.044, 14], [0.86, 0.105, 162], [0.955, 0.044, 14], [0.80, 0.105, 238], [0.955, 0.044, 14], [0.79, 0.105, 303], [0.955, 0.044, 14]];
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };

// ---------- 陰影の計算 ----------
const LUT = new Uint8Array(4097); for (let i = 0; i <= 4096; i++) { const v = i / 4096; LUT[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); }
const KEY = oklin(0.99, 0.03, 85).map(v => v * 0.92), SKY = oklin(0.93, 0.045, 255).map(v => v * 0.62), GND = oklin(0.66, 0.11, 325).map(v => v * 0.62), RIM = oklin(0.95, 0.05, 250), CAV = oklin(0.36, 0.13, 292);
const LD = [-0.42, 0.66, 0.62], HV = [-0.42, 0.66, 1.62].map((v, i, a) => v / Math.hypot(...a));

const SPEC = new Float32Array(1025); for (let i = 0; i <= 1024; i++) { const v = i / 1024; SPEC[i] = 0.85 * v ** 90 + 0.16 * v ** 14; }
function blur(src, w, h, r) {                               // 箱ぼかし（縦横1回ずつ）
  const a = new Float32Array(src.length), b = new Float32Array(src.length), n = 1 / (2 * r + 1);
  for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += src[o + clamp(x, 0, w - 1)]; for (let x = 0; x < w; x++) { a[o + x] = s * n; s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += a[clamp(y, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { b[y * w + x] = s * n; s += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x]; } }
  return b;
}
// m = {w,h, H:高さ(px), C:色(線形RGB×3), A:不透明度, G:つや0..1.5}。cav=くぼみの暗さ、cr=くぼみを見る半径
function shade(m, { cav = 0.055, cr = 9, amb = 1, sat = 1 } = {}) {
  const { w, h, H, C, A, G } = m, c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, B = blur(H, w, h, cr);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    if (A[i] <= 0) continue;
    const l = x ? i - 1 : i, r = x < w - 1 ? i + 1 : i, u = y ? i - w : i, d = y < h - 1 ? i + w : i;
    let nx = (H[l] - H[r]) * 0.5, ny = (H[d] - H[u]) * 0.5; const q = 1 / Math.sqrt(nx * nx + ny * ny + 1); nx *= q; ny *= q; const nz = q;
    const nl = nx * LD[0] + ny * LD[1] + nz * LD[2], df = Math.max(0, (nl + 0.32) / 1.32), hy = ny * 0.5 + 0.5, nh = Math.max(0, nx * HV[0] + ny * HV[1] + nz * HV[2]);
    const ao = clamp(1 - (B[i] - H[i]) * cav, 0.18, 1.12), f1 = 1 - nz, fr = f1 * f1 * f1, gl = G[i], sp = gl * SPEC[(nh * 1024) | 0] * Math.min(1, ao), j = i * 3, o = i * 4;
    for (let k = 0; k < 3; k++) {
      const li = KEY[k] * df + (GND[k] + (SKY[k] - GND[k]) * hy) * amb, a = C[j + k];
      let v = a * li; v = ao < 1 ? mix(v * CAV[k] * 1.6, v, ao) : v * ao;     // くぼみは黒でなく青紫へ
      v += sp + fr * 0.17 * RIM[k] * (0.4 + 0.6 * hy) * (0.4 + gl * 0.6);
      if (v > 0.8) v = 0.8 + 0.2 * (1 - Math.exp(-(v - 0.8) * 3.2));
      D[o + k] = LUT[(clamp(v) * 4096) | 0];
    }
    D[o + 3] = clamp(A[i]) * 255;
  }
  g.putImageData(im, 0, 0); return c;
}
const field = (w, h) => { w = Math.ceil(w); h = Math.ceil(h); return { w, h, H: new Float32Array(w * h), C: new Float32Array(w * h * 3), A: new Float32Array(w * h), G: new Float32Array(w * h) }; };
const put = (m, i, H, c, A, G) => { m.H[i] = H; m.C[i * 3] = c[0]; m.C[i * 3 + 1] = c[1]; m.C[i * 3 + 2] = c[2]; m.A[i] = A; m.G[i] = G; };

// ---------- 柱と床（ふかふかのクッション） ----------
const PIPE = oklin(0.93, 0.07, 60), THREAD = oklin(0.985, 0.02, 90), WELL = oklin(0.40, 0.115, 288), LIP = oklin(0.94, 0.075, 80), AMBER = oklin(0.86, 0.165, 76);
const stripe = STRIPE.map(c => oklin(...c));
// クッション1つぶん。u=幅方向-1..1、v=長さ方向-1..1、arc=縫い目の進み。戻り値は共有の入れ物
const CU = { h: 0, c: stripe[0], g: 0.6 };
function cushion(u, v, n, amp, len, arc) {
  const av = Math.abs(v), au = Math.abs(u), pr = Math.sqrt(Math.max(0, 1 - au ** 2.4)), dl = (1 - av) * len * 0.5;
  let h = amp * pr * (0.22 + 0.78 * Math.sqrt(1 - av ** 3.4)); CU.c = stripe[((n % 8) + 8) % 8]; CU.g = 0.62;
  const near = Math.exp(-dl / 11); h += pr * near * 2.1 * Math.sin(arc * 0.42 + n * 2.3 + Math.sin(arc * 0.17 + n * 1.3) * 1.6);   // 縫い目に寄るしわ
  const st = dl - 9.5; if (Math.abs(st) < 2.4) { h -= 0.9 * Math.exp(-st * st / 1.4); const q = (((arc + st * 0.8) % 7) + 7) % 7; if (Math.abs(st) < 0.8 && q < 4.4) { h += 0.7 * Math.sin(q / 4.4 * Math.PI); CU.c = CU.t || (CU.t = THREAD); CU.g = 0.3; } }   // 縫い糸
  if (dl < 3.4) { h = amp * pr * 0.42 + Math.sqrt(11.56 - dl * dl) * 1.25; CU.c = PIPE; CU.g = 0.9; }                                // 継ぎ目の丸ひも
  CU.h = h; return CU;
}
function bakePillar(end) {
  const m = field((HALF + PM) * 2 * K, (TOP - PBOT) * K);
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const X = (x + 0.5) / K - HALF - PM, Y = TOP - (y + 0.5) / K, n = Math.floor(Y / SEG), v = (Y / SEG - n) * 2 - 1, av = Math.abs(v), foot = n < 0 ? 4 : 0;
    const hw = HALF + foot - 5.5 * av ** 6, u = X / hw, a = clamp((hw - Math.abs(X)) * K + 0.5); if (a <= 0) { m.H[y * m.w + x] = 0; continue; }
    const q = cushion(clamp(u, -1, 1), v, n, 31, SEG, Math.asin(clamp(u, -1, 1)) * hw); let h = q.h, c = q.c, g = q.g;
    const cy = clamp(Y, TUBE0, end), d = Math.hypot(X, Y - cy);                                                                     // 光の溝
    if (d < TUBE + 4.6) { if (d < TUBE) { h = 22 - 12 * Math.sqrt(1 - (d / TUBE) ** 2); c = Y < TUBE0 ? AMBER : WELL; g = 0.25; } else { const e = (d - TUBE - 2.3) / 2.3; h = 27 + 4.5 * Math.sqrt(Math.max(0, 1 - e * e)); c = LIP; g = 1; } }
    put(m, y * m.w + x, h * K, c, a, g);
  }
  return shade(m, { cav: 0.036, cr: 12 });
}
function bakeLeaf() {                                       // 床の扉の片側。x=0 が中央の合わせ目、右端が柱
  const L = W + 30, m = field((L + PM * 2) * K, (TH + PM * 2) * K), P = W / NSEG;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const X = (x + 0.5) / K - PM, Y = (y + 0.5) / K - PM - TH / 2, n = Math.max(0, Math.floor(X / P)), v = (X / P - n) * 2 - 1, av = Math.abs(v);
    let hw = TH / 2 - 4 * av ** 7; if (X < 24) { const e = 1 - Math.max(0, X) / 24; hw = Math.min(hw, TH / 2 - 24 + 24 * Math.sqrt(Math.max(0, 1 - e * e))); }
    const a = X < 0 ? 0 : clamp((hw - Math.abs(Y)) * K + 0.5) * clamp(X * K + 0.5); if (a <= 0) continue;
    const u = clamp(Y / hw, -1, 1), q = cushion(u, X < P / 2 ? v * 0.93 : v, n + 1, 33, P, Math.asin(u) * hw); put(m, y * m.w + x, q.h * K, q.c, a, q.g);
  }
  return shade(m, { cav: 0.036, cr: 12 });
}
function bakeKnob() {                                       // 柱の上の丸い飾り
  const R = 40, S = (R + 8) * 2 * K, m = field(S, S), gold = oklin(0.86, 0.13, 86);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const X = (x + 0.5) / K - R - 8, Y = (y + 0.5) / K - R - 8, r = Math.hypot(X, Y), a = clamp((R - r) * K + 0.5); if (a <= 0) continue;
    const z = Math.sqrt(Math.max(0, R * R - r * r)), k = Math.floor(((Math.atan2(X, z) / Math.PI + 0.5) * 6)); put(m, y * S + x, z * K, Y > R * 0.72 ? gold : stripe[(k * 2) % 8 + (k & 1 ? 1 : 0)], a, 1.1);
  }
  return shade(m, { cav: 0 });
}

// ---------- ふっくらした絵（道 → 距離 → 膨らみ） ----------
function edt(f, n, st, off, d, v, z) {                      // 1次元の距離変換（二乗）
  let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20;
  for (let q = 1; q < n; q++) { let s; do { const p = v[k]; s = ((f[off + q * st] + q * q) - (f[off + p * st] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && k-- > 0); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; }
  k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const e = q - v[k]; d[q] = e * e + f[off + v[k] * st]; } for (let q = 0; q < n; q++) f[off + q * st] = d[q];
}
// path(g): 中心原点・y下向き・世界pxで塗る。R=膨らみの丸み、col=[L,C,H] または (x,y)=>線形RGB、hole=へこませる
function puff(size, k, path, { R = 10, col, gloss = 1, top = 1, soft = 1, ring = 0 }) {
  const S = Math.round(size * k), c = canvas(S, S), g = c.getContext('2d', { willReadFrequently: true }); g.translate(S / 2, S / 2); g.scale(k, k); g.fillStyle = g.strokeStyle = ok(0.7, 0.1, 0); path(g);
  const px = g.getImageData(0, 0, S, S).data, m = field(S, S), f = new Float64Array(S * S), d = new Float64Array(S), v = new Int32Array(S), z = new Float64Array(S + 1), rr = R * k;
  for (let i = 0; i < S * S; i++) { m.A[i] = px[i * 4 + 3] / 255; f[i] = m.A[i] > 0.5 ? 1e9 : 0; }
  for (let x = 0; x < S; x++) edt(f, S, S, x, d, v, z); for (let y = 0; y < S; y++) edt(f, S, 1, y * S, d, v, z);
  const lin = typeof col === 'function' ? col : (q => () => q)(oklin(...col));
  for (let i = 0; i < S * S; i++) { const e = 1 - Math.min(1, Math.sqrt(f[i]) / rr), q = lin(((i % S) + 0.5 - S / 2) / k, (((i / S) | 0) + 0.5 - S / 2) / k); m.H[i] = rr * top * Math.sqrt(1 - e * e); m.C[i * 3] = q[0]; m.C[i * 3 + 1] = q[1]; m.C[i * 3 + 2] = q[2]; m.G[i] = gloss; }
  const s = Math.max(1, Math.round(soft * k)); m.H = blur(blur(m.H, S, S, s), S, S, s);
  return shade(m, { cav: 0.05, cr: Math.round(4 * k), ring });
}
function shadowOf(src, r, a) {                              // 絵の形のやわらかい影（青紫）
  const { width: w, height: h } = src, d = src.getContext('2d').getImageData(0, 0, w, h).data, A = new Float32Array(w * h); for (let i = 0; i < w * h; i++) A[i] = d[i * 4 + 3];
  const B = blur(blur(A, w, h, r), w, h, r), c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), q = oklin(0.30, 0.11, 288).map(v => LUT[(v * 4096) | 0]);
  for (let i = 0; i < w * h; i++) { im.data[i * 4] = q[0]; im.data[i * 4 + 1] = q[1]; im.data[i * 4 + 2] = q[2]; im.data[i * 4 + 3] = B[i] * a; } g.putImageData(im, 0, 0); return c;
}
const circle = (r, x = 0, y = 0) => g => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
function starPath(g, R, r, n = 5, x = 0, y = 0, round = 5) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, q = i & 1 ? r : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); g.lineJoin = 'round'; g.lineWidth = round * 2; g.stroke(); }

// 顔。awake: ぱっちり / 眠り: 閉じた目
function face(g, x, y, s, awake, ink = [0.33, 0.09, 340]) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round'; const I = ok(...ink);
  for (const k of [-1, 1]) {
    const q = g.createRadialGradient(k * 9.6, 4.6, 0, k * 9.6, 4.6, 4.4); q.addColorStop(0, ok(0.74, 0.18, 12, awake ? 0.75 : 0.42)); q.addColorStop(1, ok(0.74, 0.18, 12, 0)); g.fillStyle = q; g.fillRect(k * 9.6 - 5, -1, 10, 11);
    if (awake) { g.fillStyle = I; g.beginPath(); g.ellipse(k * 5.6, 0, 2.35, 3.1, 0, 0, 7); g.fill(); g.fillStyle = ok(0.985, 0.02, 90); g.beginPath(); g.arc(k * 5.6 - 0.75, -1.15, 1.05, 0, 7); g.fill(); g.beginPath(); g.arc(k * 5.6 + 0.8, 1.2, 0.5, 0, 7); g.fill(); }
    else { g.strokeStyle = I; g.globalAlpha = 0.72; g.lineWidth = 1.35; g.beginPath(); g.arc(k * 5.8, -1.0, 2.9, 0.35, Math.PI - 0.35); g.stroke(); g.globalAlpha = 1; }
  }
  if (awake) { g.fillStyle = ok(0.55, 0.19, 15); g.beginPath(); g.moveTo(-2.7, 3.4); g.quadraticCurveTo(0, 4.2, 2.7, 3.4); g.quadraticCurveTo(2.2, 7.3, 0, 7.3); g.quadraticCurveTo(-2.2, 7.3, -2.7, 3.4); g.fill(); }
  else { g.strokeStyle = I; g.globalAlpha = 0.6; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 3.4, 1.7, 0.3, Math.PI - 0.3); g.stroke(); }
  g.restore();
}
// バッジ：ふちどり(ドーナツ) ＋ 場面色の盤 ＋ ふっくらした主役 ＋ 顔
function badge(kind, awake) {
  const k = 2.25, size = BM * 2, S = Math.round(size * k), out = canvas(S, S), g = out.getContext('2d');
  const C = (L, c, h) => awake ? [L, c, h] : [mix(L, 0.87, 0.6), c * 0.46 + 0.014, h];                                       // 眠り色：淡いが色みは残す
  const layer = (c, sh = 0, dy = 0, r = 4) => { if (sh) g.drawImage(shadowOf(c, r, sh), 0, dy * k); g.drawImage(c, 0, 0); }, P = (path, o) => puff(size, k, path, o), Z = 1.17;
  const disc = [[0.80, 0.15, 145], [0.80, 0.145, 48], [0.50, 0.155, 268], [0.47, 0.155, 300]][kind], disc2 = [[0.90, 0.10, 190], [0.80, 0.14, 350], [0.62, 0.15, 235], [0.62, 0.17, 330]][kind], rim = [[0.80, 0.155, 0], [0.90, 0.13, 92], [0.84, 0.12, 215], [0.80, 0.12, 310]][kind];
  const d1 = oklin(...C(...disc)), d2 = oklin(...C(...disc2)), grad = (x, y) => { const q = sm(-28, 28, y); return [mix(d2[0], d1[0], q), mix(d2[1], d1[1], q), mix(d2[2], d1[2], q)]; };
  layer(P(circle(BR), { R: 7, col: C(...rim), gloss: 1.1 }), 0.62, 3, 9);
  layer(P(circle(BR - 7), { R: 3, col: C(0.965, 0.035, 88), gloss: 0.6 }), 0, 0);
  const dc = P(circle(BR - 8.6), { R: 40, top: -0.16, col: grad, gloss: 0.35, soft: 2 }); layer(dc);
  g.save(); g.translate(S / 2, S / 2); g.scale(k, k); g.beginPath(); g.arc(0, 0, BR - 8.6, 0, 7); g.clip();                 // 盤の中の飾りと、ふちの影
  if (kind >= 2) for (const [x, y, r] of [[-20, -14, 1.5], [21, -8, 1.2], [-22, 9, 1.0], [17, 18, 1.4], [-9, -24, 1.0], [12, -23, 1.3]]) { g.fillStyle = ok(0.97, 0.05, 95, awake ? 0.9 : 0.5); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const e = g.createRadialGradient(0, 3, BR - 20, 0, 3, BR - 6); e.addColorStop(0, ok(0.3, 0.12, 290, 0)); e.addColorStop(1, ok(0.3, 0.12, 290, awake ? 0.42 : 0.24)); g.fillStyle = e; g.fillRect(-40, -40, 80, 80); g.restore();
  const I = (path, o) => puff(size, k, q => { q.scale(Z, Z); path(q); }, o);
  const F = (x, y, s, ink) => { g.save(); g.translate(S / 2, S / 2); g.scale(k * Z, k * Z); face(g, x, y, s, awake, ink); g.restore(); };
  if (kind === 0) {                                          // 花
    layer(I(q => { for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; q.beginPath(); q.ellipse(Math.cos(a) * 16, Math.sin(a) * 16, 10.8, 9.2, a, 0, 7); q.fill(); } }, { R: 9, col: C(0.79, 0.165, 2), soft: 0.7 }), 0.6, 2.4, 5);
    layer(I(circle(14.5), { R: 12, col: C(0.90, 0.16, 92), soft: 0.8 }), 0.55, 1.2, 3); F(0, -0.5, 1.0);
  } else if (kind === 1) {                                   // 虹と雲
    const B = [[0.74, 0.19, 15], [0.83, 0.155, 62], [0.91, 0.155, 98], [0.83, 0.14, 160], [0.76, 0.13, 240]];
    B.forEach((c, i) => layer(I(q => { q.lineWidth = 5.4; q.lineCap = 'butt'; q.beginPath(); q.arc(0, 10, 27 - i * 4.7, Math.PI, 0); q.lineTo(27 - i * 4.7, 14); q.moveTo(-27 + i * 4.7, 10); q.lineTo(-27 + i * 4.7, 14); q.stroke(); }, { R: 4, col: C(...c), soft: 0.8 }), i ? 0 : 0.6, 2, 5));
    layer(I(q => { for (const [x, y, r] of [[-20, 15, 8.5], [-9, 11, 10.5], [5, 10, 12], [18, 14, 9.5], [-2, 17, 9], [10, 18, 8]]) circle(r, x, y)(q); }, { R: 11, col: awake ? [0.975, 0.02, 75] : [0.93, 0.03, 40], gloss: 0.7, soft: 1.4 }), 0.6, 1.6, 4); F(0, 11.5, 0.98);
  } else if (kind === 2) {                                   // 星
    layer(I(q => starPath(q, 22, 12.4, 5, 0, 1.5, 5.6), { R: 13, col: C(0.90, 0.165, 93), soft: 1.1 }), 0.7, 2.4, 5); F(0, 1.5, 1.12);
  } else {                                                   // 三日月（顔は太い所に）
    layer(I(q => { q.beginPath(); q.arc(-2, 1, 26, 0, 7); q.fill(); q.globalCompositeOperation = 'destination-out'; circle(17.5, 15.5, -9)(q); q.globalCompositeOperation = 'source-over'; }, { R: 13, col: C(0.925, 0.115, 92), soft: 1.2 }), 0.75, 2.4, 5);
    F(-8.5, 9.5, 0.98); layer(I(q => starPath(q, 5.2, 2.6, 5, 14.5, -10, 1.7), { R: 5, col: C(0.93, 0.13, 80), soft: 0.4 }), 0.6, 1.4, 3);
  }
  g.save(); g.translate(S / 2, S / 2); g.scale(k, k);        // 盤をおおう薄いガラスの照り
  g.beginPath(); g.arc(0, 0, BR - 8.6, 0, 7); g.clip(); const s = g.createLinearGradient(-14, -30, 2, 4); s.addColorStop(0, ok(0.985, 0.02, 230, 0.42)); s.addColorStop(1, ok(0.985, 0.02, 230, 0)); g.fillStyle = s; g.beginPath(); g.ellipse(-8, -19, 23, 12, -0.42, 0, 7); g.fill(); g.restore();
  return out;
}

// ---------- 栓 ----------
function bakePlug() {
  const k = 2.2, size = (PR + 12) * 2, c = canvas(size * k, size * k), g = c.getContext('2d'), P = (p, o) => puff(size, k, p, o), layer = (q, a, dy, r) => { if (a) g.drawImage(shadowOf(q, r, a), 0, dy * k); g.drawImage(q, 0, 0); };
  layer(P(circle(PR), { R: 10, col: [0.70, 0.195, 26], gloss: 1.2 }), 0.7, 3.5, 9);
  layer(P(circle(PR - 13), { R: 3, col: [0.96, 0.045, 85], gloss: 0.9 }), 0.35, 0.5, 3);
  layer(P(circle(PR - 16.5), { R: 46, top: 0.62, col: [0.72, 0.195, 24], gloss: 1.25, soft: 2 }), 0.5, 1, 3);
  layer(P(q => { q.beginPath(); q.roundRect(-9, -30, 18, 16, 7); q.fill(); }, { R: 6, col: [0.88, 0.13, 86], gloss: 1.3 }), 0.7, 2.5, 4);
  return c;
}
function bakeRing() {                                       // 金色の輪。上端(0,-28)を支点に揺れる
  const k = 2.2, size = 84, c = canvas(size * k, size * k), g = c.getContext('2d'), q = puff(size, k, z => { z.lineWidth = 12; z.beginPath(); z.arc(0, 0, 26, 0, 7); z.stroke(); }, { R: 6, col: [0.89, 0.145, 86], gloss: 1.5, soft: 1 });
  g.drawImage(shadowOf(q, 6, 0.8), 1.5 * k, 4 * k); g.drawImage(q, 0, 0); return c;
}

// ---------- 光・ガラス ----------
function radial(S, stops) { const c = canvas(S, S), g = c.getContext('2d'), q = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); for (const [p, col, a] of stops) q.addColorStop(p, ok(...col, a)); g.fillStyle = q; g.fillRect(0, 0, S, S); return c; }
const inner = a => 0.5 + 0.5 * Math.cos(a);                 // 右向き(水槽の内側)=1、左向き=0
function bakeRays(off) {                                    // 光の放射。山にかぶらないよう、内側は長さも明るさも半分
  const S = 256, c = canvas(S, S), g = c.getContext('2d'); g.translate(S / 2, S / 2);
  for (let i = 0; i < 12; i++) {
    const a = (i + off) * Math.PI / 6, n = sm(0.25, 0.8, inner(a)), R0 = 53, L = R0 + ((i & 1 ? 92 : 124) - R0) * (1 - 0.5 * n), q = g.createRadialGradient(0, 0, 40, 0, 0, L); g.save(); g.rotate(a);
    q.addColorStop(0, ok(0.95, 0.12, 88, 0.85 * (1 - 0.5 * n))); q.addColorStop(1, ok(0.95, 0.12, 88, 0)); g.fillStyle = q; for (let j = 0; j < 4; j++) { const w = 0.045 + j * 0.03; g.globalAlpha = 0.3; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L, -w, w); g.fill(); } g.restore();
  }
  return c;
}
function sided(c) {                                         // 光の輪の内側(右半分)を半分に弱める
  const g = c.getContext('2d'), w = c.width, q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0.42, ok(0.9, 0.05, 90, 1)); q.addColorStop(0.72, ok(0.9, 0.05, 90, 0.42)); q.addColorStop(1, ok(0.9, 0.05, 90, 0.3)); g.globalCompositeOperation = 'destination-in'; g.fillStyle = q; g.fillRect(0, 0, w, c.height); return c;
}
function bakeSpark() {
  const S = 72, c = canvas(S, S), g = c.getContext('2d'), h = S / 2, q = g.createRadialGradient(h, h, 0, h, h, h); q.addColorStop(0, ok(0.96, 0.10, 92, 0.85)); q.addColorStop(0.5, ok(0.93, 0.13, 86, 0.18)); q.addColorStop(1, ok(0.9, 0.14, 80, 0)); g.fillStyle = q; g.fillRect(0, 0, S, S);
  g.fillStyle = ok(0.985, 0.04, 95); g.beginPath(); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g[i ? 'lineTo' : 'moveTo'](h + Math.cos(a) * (h - 3), h + Math.sin(a) * (h - 3)); g.quadraticCurveTo(h + Math.cos(a + 0.785) * 3.4, h + Math.sin(a + 0.785) * 3.4, h + Math.cos(a + Math.PI / 2) * (h - 3), h + Math.sin(a + Math.PI / 2) * (h - 3)); } g.fill(); return c;
}
function bakeBack() {                                       // 奥の薄いガラス：下と隅ほど少し濃い
  const w = 260, h = 268, m = canvas(w, h), g = m.getContext('2d'), im = g.createImageData(w, h), a = oklin(0.60, 0.13, 245).map(v => LUT[(v * 4096) | 0]), b = oklin(0.38, 0.15, 280).map(v => LUT[(v * 4096) | 0]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const Y = Math.max(0, (h - y - 0.5) * 5 - 40), X = Math.max(0, Math.min(x, w - 1 - x) * 5 - 30), low = Math.exp(-Y / 420), side = Math.exp(-X / 34) * 0.30, dep = Math.exp(-Y / 46) * 0.22, al = clamp(0.02 + 0.23 * low + side * (0.4 + 0.6 * low) + dep) * sm(0, 24, y), k = clamp(low * 0.8 + side), o = (y * w + x) * 4, n = (((x * 7 + y * 13) % 5) - 2) * 0.35; for (let i = 0; i < 3; i++) im.data[o + i] = mix(a[i], b[i], k); im.data[o + 3] = al * 255 + n; }
  g.putImageData(im, 0, 0); return m;
}
function bakeShine() {                                      // 手前のガラスの斜めのつや
  const w = 256, h = 512, c = canvas(w, h), g = c.getContext('2d'); g.save(); g.transform(1, 0, -0.42, 1, 170, 0);
  for (const [x, ww, a] of [[-10, 74, 0.30], [76, 20, 0.22]]) { const q = g.createLinearGradient(x, 0, x + ww, 0); q.addColorStop(0, ok(0.98, 0.03, 220, 0)); q.addColorStop(0.18, ok(0.98, 0.03, 220, a)); q.addColorStop(0.75, ok(0.98, 0.03, 220, a * 0.55)); q.addColorStop(1, ok(0.98, 0.03, 220, 0)); g.fillStyle = q; g.fillRect(x, 0, ww, h); }
  g.restore(); g.globalCompositeOperation = 'destination-in'; const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, ok(0.9, 0.05, 0, 0)); f.addColorStop(0.25, ok(0.9, 0.05, 0, 1)); f.addColorStop(0.6, ok(0.9, 0.05, 0, 0.7)); f.addColorStop(1, ok(0.9, 0.05, 0, 0)); g.fillStyle = f; g.fillRect(0, 0, w, h); return c;
}
function bakeWell() { const c = canvas(8, 80), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 80); q.addColorStop(0, ok(0.46, 0.14, 288, 0)); q.addColorStop(0.35, ok(0.40, 0.15, 288, 0.62)); q.addColorStop(1, ok(0.30, 0.13, 285, 0.95)); g.fillStyle = q; g.fillRect(0, 0, 8, 80); return c; }
function bakeLiquid() {                                     // 光の水（縦に引き伸ばす。上下は一様）
  const w = 40, c = canvas(w, 16), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, ok(0.80, 0.165, 62)); q.addColorStop(0.22, ok(0.90, 0.16, 84)); q.addColorStop(0.42, ok(0.975, 0.075, 98)); q.addColorStop(0.7, ok(0.90, 0.16, 84)); q.addColorStop(1, ok(0.76, 0.165, 55)); g.fillStyle = q; g.fillRect(0, 0, w, 16); return c;
}
function bakeSurface() {                                    // 水面：丸く盛りあがった光の頭
  const w = 40, h = 40, c = canvas(w, h), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, ok(0.80, 0.165, 62)); q.addColorStop(0.22, ok(0.90, 0.16, 84)); q.addColorStop(0.42, ok(0.975, 0.075, 98)); q.addColorStop(0.7, ok(0.90, 0.16, 84)); q.addColorStop(1, ok(0.76, 0.165, 55)); g.fillStyle = q;
  g.beginPath(); g.moveTo(0, h); g.lineTo(0, 22); g.quadraticCurveTo(0, 6, 20, 6); g.quadraticCurveTo(w, 6, w, 22); g.lineTo(w, h); g.fill(); g.fillStyle = ok(0.99, 0.03, 98, 0.95); g.beginPath(); g.ellipse(18, 14, 11, 4.4, 0, 0, 7); g.fill(); return c;
}
function bakeGlass() {                                      // 溝の手前のガラスの照り（縦に引き伸ばす）
  const w = 40, c = canvas(w, 16), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, w, 0), G = a => ok(0.985, 0.02, 230, a); q.addColorStop(0, ok(0.34, 0.12, 290, 0.42)); q.addColorStop(0.16, G(0.05)); q.addColorStop(0.25, G(0.46)); q.addColorStop(0.34, G(0.36)); q.addColorStop(0.44, G(0.03)); q.addColorStop(0.80, G(0)); q.addColorStop(0.88, G(0.26)); q.addColorStop(1, ok(0.34, 0.12, 290, 0.35)); g.fillStyle = q; g.fillRect(0, 0, w, 16); return c;
}

export class Tank {
  constructor(draw) {
    this.d = draw; const T = (c, o) => draw.tex(c, o);
    this.tPillar = T(bakePillar(MARKS[3])); this.tLeaf = T(bakeLeaf()); this.tKnob = T(bakeKnob());
    this.tOff = [0, 1, 2, 3].map(k => T(badge(k, false))); this.tOn = [0, 1, 2, 3].map(k => T(badge(k, true)));
    this.tPlug = T(bakePlug()); this.tRing = T(bakeRing()); this.tHole = T(radial(128, [[0, [0.28, 0.12, 285], 0.95], [0.72, [0.34, 0.13, 288], 0.92], [0.86, [0.40, 0.14, 290], 0.6], [1, [0.45, 0.14, 292], 0]]));
    this.tBack = T(bakeBack()); this.tShine = T(bakeShine()); this.tWell = T(bakeWell()); this.tLiquid = T(bakeLiquid()); this.tSurf = T(bakeSurface()); this.tGlass = T(bakeGlass()); this.tRays = T(bakeRays(0)); this.tRays2 = T(bakeRays(0.5));
    const glow = () => radial(128, [[0, [0.93, 0.13, 88], 0.9], [0.3, [0.90, 0.14, 82], 0.48], [0.62, [0.84, 0.15, 70], 0.14], [1, [0.80, 0.15, 60], 0]]); this.tGlow = T(glow()); this.tHalo = T(sided(glow()));
    this.tSpark = T(bakeSpark()); this.tWave = T(radial(256, [[0.62, [0.95, 0.10, 90], 0], [0.80, [0.95, 0.11, 88], 0.30], [0.88, [0.97, 0.07, 92], 0.95], [0.94, [0.95, 0.11, 88], 0.30], [1, [0.93, 0.13, 84], 0]])); this.tBubble = T(radial(32, [[0, [0.99, 0.02, 95], 0.95], [0.55, [0.99, 0.03, 95], 0.75], [1, [0.98, 0.05, 95], 0]]));
    this.lv = -1; this.last = 0; this.on = new Float32Array(4); this.pop = new Float32Array(4); this.wave = 0; this.pl = 0; this.gone = false;
    this.o = { rot: 0, alpha: 1, add: 0, flip: false, tint: [1, 1, 1], ax: 0.5, ay: 0.5 }; this.tint = [1, 1, 1]; this.white = [1, 1, 1]; this.tintB = [1, 1, 1]; this.dim = 1;
  }
  s(tex, x, y, w, h, rot, alpha, add, flip, tint) { if (alpha <= 0.004) return; const o = this.o; o.rot = rot; o.alpha = alpha; o.add = add; o.flip = flip; o.tint = tint; this.d.sprite(tex, x, y, w, h, o); }
  light(st) {                                               // 場面の光で少しだけ染める
    const e = st.env, T = this.tint; if (!e) return; let mx = 0.001; for (let i = 0; i < 3; i++) { T[i] = e.key[i] * 0.6 + e.sky[i] * 0.4; if (T[i] > mx) mx = T[i]; }
    const g = e.glow || 0, dim = 1 - 0.09 * g, B = this.tintB; this.dim = 1 - 0.5 * g; for (let i = 0; i < 3; i++) { const c = T[i] / mx; T[i] = mix(1, c, 0.13) * dim; B[i] = mix(1, c, 0.06) * (1 - 0.08 * g); }
  }
  step(st) {                                                // 灯りとゆれの動き（描画回数でなく st.t の差で進む）
    const first = this.lv < 0, dt = clamp(st.t - this.last, 0, 0.1);
    if (!(st.plug > 0.02)) { this.pl = 0; this.gone = false; } else { if (st.plugPull >= 0.98 || st.open > 0.01) this.gone = true; this.pl = this.gone ? Math.min(1, Math.max(this.pl, st.plugPull || 0) + dt * 4) : st.plugPull || 0; }   // 抜けた栓は、消えるまで戻ってこない
    if (st.t === this.last && !first) return; this.last = st.t;
    const v = first || dt <= 0 ? 0 : Math.abs(st.level - this.lv) / dt; this.lv = st.level; this.wave += (clamp(v / 90) - this.wave) * (1 - Math.exp(-dt * 3));   // 水位は渡された高さそのまま（なめらかにするのは呼ぶ側）
    for (let k = 0; k < 4; k++) { const want = k < st.reached ? 1 : 0; if (first) this.on[k] = want; else { if (want && this.on[k] < 0.02 && !this.pop[k]) this.pop[k] = 1; this.on[k] += (want - this.on[k]) * (1 - Math.exp(-dt * (want ? 9 : 3))); } if (this.pop[k] > 0) this.pop[k] = Math.max(0, this.pop[k] - dt / 1.3); }
  }
  back(st) {
    this.step(st); this.light(st); const w = this.white;
    this.s(this.tBack, 0, TOP / 2 - 20, W * 2 + 60, TOP + 40, 0, 1, 0, false, w);
    this.s(this.tWell, 0, -36, W * 2, 88, 0, sm(0, 0.12, st.open), 0, false, w);
  }
  front(st) {
    const T = this.tint, w = this.white, t = st.t, G = (st.env && st.env.glow) || 0, fin = st.finale || 0, M = st.marks || MARKS, far = clamp(0.94 / (this.d.cam ? this.d.cam.s : 1), 1, 1.24), lv = clamp(this.lv, 0, M[3] + 30);
    // 床の扉：柱ぎわの蝶番を軸に、中央から下へ折れる
    const op = clamp(st.open), th = 1.5 * op ** 2.1, L = W + 30 + PM * 2, hx = W + 30, cs = Math.cos(th), sn = Math.sin(th), arm = L / 2 - PM;
    if (op < 1) for (let k = -1; k <= 1; k += 2) this.s(this.tLeaf, k * (hx - arm * cs), -TH / 2 - arm * sn, L, TH + PM * 2, k * th, 1, 0, k < 0, T);
    // 手前のガラスのつや
    this.s(this.tShine, -330, 640, 520, 1040, 0, 0.34 * this.dim, 0, false, w); this.s(this.tShine, 395, 600, 300, 900, 0, 0.20 * this.dim, 0, false, w);
    // 柱
    const ph = TOP - PBOT, pw = (HALF + PM) * 2, py = (TOP + PBOT) / 2;
    for (let k = -1; k <= 1; k += 2) { this.s(this.tKnob, k * CX, TOP + 33, 96, 96, 0, 1, 0, false, T); }
    for (let k = -1; k <= 1; k += 2) this.s(this.tPillar, k * CX, py, pw, ph, 0, 1, 0, false, T);
    // 光の水位
    const tw = TUBE * 2, y0 = TUBE0 - 5, top = Math.max(y0 + 6, Math.min(lv, M[3])), hgt = top - y0, bob = Math.sin(t * 2.1) * (0.8 + this.wave * 2.2);
    const sy = top + bob, gz = 62 + Math.sin(t * 3) * 5;     // 同じ絵を左右続けて描き、描画の回数を減らす
    for (let k = -1; k <= 1; k += 2) this.s(this.tGlow, k * CX, (y0 + sy) / 2, 74 + 26 * G, hgt + 70, 0, 0.30 + 0.16 * G + 0.25 * fin, 1, false, w);
    for (let k = -1; k <= 1; k += 2) this.s(this.tLiquid, k * CX, (y0 + sy - 8) / 2, tw, Math.max(1, sy - 8 - y0), 0, 1, 0, false, w);
    for (let k = -1; k <= 1; k += 2) this.s(this.tSurf, k * CX, sy - 4, tw, 20, Math.sin(t * 3.1 + k) * 0.05 * (1 + this.wave * 2), 1, 0, false, w);
    if (hgt > 40) for (let i = 0; i < 6; i++) { const u = (t * (0.16 + 0.03 * (i % 3)) + i * 0.37) % 1, z = 4 + (i % 3) * 1.5; this.s(this.tBubble, (i < 3 ? -CX : CX) + Math.sin(t * 2 + i * 2.4) * 3, y0 + 8 + u * (hgt - 24), z, z, 0, 0.75 * Math.sin(u * Math.PI), 0, false, w); }
    for (let k = -1; k <= 1; k += 2) this.s(this.tGlass, k * CX, (y0 + M[3]) / 2, tw, M[3] - y0 + 6, 0, 0.8, 0, false, w);
    for (let k = -1; k <= 1; k += 2) this.s(this.tGlow, k * CX, sy, gz, gz, 0, 0.62, 1, false, w);
    // 絵の目盛り（左の柱）。カメラが引いた時は far 倍に大きくして見やすさを保つ
    for (let k = 0; k < 4; k++) {
      const x = -CX + 9, y = M[k], on = this.on[k], p = this.pop[k], next = k === st.reached ? 1 : 0, pu = 0.5 + 0.5 * Math.sin(t * 2.6), jump = fin ? Math.max(0, Math.sin(t * 5 - k * 0.8)) * fin : 0;
      let sc = 1 + next * 0.075 * pu + 0.42 * Math.sin(p * Math.PI) * p + jump * 0.10; const rot = on * Math.sin(t * 1.7 + k * 1.3) * 0.055 + Math.sin(p * 26) * p * 0.22, z = BM * 2 * sc * far;
      if (next) this.s(this.tHalo, x, y, (146 + 30 * pu) * far, (146 + 30 * pu) * far, 0, 0.34 + 0.56 * pu, 0.45, false, w); for (let i = 0; next && i < 2; i++) { const u = (t * 0.41 + i * 0.5) % 1, q = (84 + 74 * u) * far; this.s(this.tWave, x, y, q, q, 0, (1 - u) * sm(0, 0.15, u) * 0.85, 0.35, false, w); }
      if (on > 0.01) { const b = (1 + p * 0.9 + fin * 0.35) * far; const m = 0.5 + 0.5 * Math.sin(t * 1.3 + k * 1.1), ra = on * (0.78 + 0.22 * p), sw = Math.sin(t * 0.7 + k) * 0.06; this.s(this.tHalo, x, y, 176 * b, 176 * b, 0, on * (0.62 + 0.38 * p), 0.55, false, w); this.s(this.tRays, x, y, 204 * b, 204 * b, sw, ra * (0.3 + 0.7 * m), 0.6, false, w); this.s(this.tRays2, x, y, 204 * b, 204 * b, -sw, ra * (1 - 0.7 * m), 0.6, false, w); }
      if (on < 0.99) this.s(this.tOff[k], x, y, z, z, rot, 1, 0, false, this.tintB); if (on > 0.01) { this.s(this.tOn[k], x, y + jump * 5, z, z, rot, on, 0, false, w); for (let i = 0; i < 2; i++) { const u = (t * 0.42 + i * 0.5 + k * 0.23) % 1, a = Math.floor(t * 0.42 + i * 0.5 + k * 0.23) * 2.4 + i * 3 + k, q = Math.sin(u * Math.PI) * 21 * on; this.s(this.tSpark, x + Math.cos(a) * 42 * far, y + Math.sin(a) * 42 * far, q, q, u * 1.2, 1, 0.35, false, w); } }
    }
    if (st.plug > 0) this.plug(st, t, op, w, far);
  }
  plug(st, t, op, w, far) {                                      // 栓：ときどき「ぷるぷるっ」と震え、下へ引きたそうに沈む
    const a = clamp(st.plug), pull = clamp(this.pl), c = (t % 2.1) / 2.1, sh = pull > 0 ? 0 : Math.exp(-c * 5) * Math.sin(c * 62), tug = pull > 0 ? 0 : Math.max(0, Math.sin(c * Math.PI * 2 - 2.6)) * 5;
    const born = a < 1 ? 1 + 0.28 * Math.sin(a * Math.PI) : 1, grow = sm(0, 0.8, a) * born * far, off = pull < 0.3 ? pull * 40 : 12 + (pull - 0.3) ** 2 * 420, st1 = pull < 0.3 ? pull * 0.5 : Math.max(0, 0.15 - (pull - 0.3) * 0.6);
    const x = Math.sin(pull * 20) * pull * 5, y = -5 + (far - 1) * 45 - tug - off, sx = grow * (1 - st1 * 0.5), sy = grow * (1 + st1 + tug * 0.008), z = (PR + 12) * 2, rot = sh * 0.09 + Math.sin(pull * 9) * pull * 0.3;
    if (pull > 0.12) this.s(this.tHole, 0, -36, PR * 1.9, 62, 0, a * sm(0.12, 0.4, pull) * (1 - sm(0.02, 0.25, op)), 0, false, w);
    const gl = 0.5 + 0.5 * Math.sin(t * 3); this.s(this.tGlow, x, y, 250 + 30 * gl, 220 + 30 * gl, 0, a * (0.42 + 0.3 * gl) * (1 - pull), 1, false, w);
    this.s(this.tPlug, x, y, z * sx, z * sy, rot, clamp(a * 3), 0, false, w);
    const r = rot + Math.sin(t * 3.1) * 0.10 * (1 - pull) + sh * 0.25, ry = y + 20 * sy, len = 28 * sy * (1 + st1); this.s(this.tRing, x + Math.sin(r) * len, ry - Math.cos(r) * len, 84 * sx, 84 * sy * (1 + st1), r, clamp(a * 3), 0, false, w);
  }
}
