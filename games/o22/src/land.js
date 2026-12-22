// 島の形の正本。道のサンプル列 → 地形 → 接地高さ、の順に同じ数字から作る
import { TAU, clamp, lerp, ss, noise } from './util.js';
const D = Math.PI / 180;
export const pol = (deg, r) => [Math.cos(deg * D) * r, Math.sin(deg * D) * r];
export const HW = .62;          // 道の半幅
export const DS = .1;           // 道のサンプル間隔
const R0 = 7.8, H0 = .9;
const node = d => { const [x, z] = pol(d, R0); return { x, z, tx: -Math.sin(d * D), tz: Math.cos(d * D) }; };
export const NODES = { P1: node(44), M1: node(136), P2: node(160), M2: node(264), P3: node(284), M3: node(376) };

class Edge {
  constructor(id, a, b, pts, hs) {
    this.id = id; this.a = a; this.b = b; this.gate = null; this.bridge = null;
    const A = NODES[a], B = NODES[b], p = [[A.x, A.z], ...pts.map(q => pol(q[0], q[1])), [B.x, B.z]], n = p.length;
    const L = (i, j) => Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]);
    const m = p.map((_, i) => i === 0 ? [A.tx * L(0, 1), A.tz * L(0, 1)] : i === n - 1 ? [B.tx * L(n - 1, n - 2), B.tz * L(n - 1, n - 2)] : [(p[i + 1][0] - p[i - 1][0]) / 2, (p[i + 1][1] - p[i - 1][1]) / 2]);
    const raw = [];
    for (let i = 0; i < n - 1; i++) for (let k = 0; k < 200 + (i === n - 2 ? 1 : 0); k++) {
      const t = k / 200, t2 = t * t, t3 = t2 * t, a = 2 * t3 - 3 * t2 + 1, b = t3 - 2 * t2 + t, c = -2 * t3 + 3 * t2, d = t3 - t2;
      raw.push([a * p[i][0] + b * m[i][0] + c * p[i + 1][0] + d * m[i + 1][0], a * p[i][1] + b * m[i][1] + c * p[i + 1][1] + d * m[i + 1][1]]);
    }
    // 角をなめらかに：曲げエネルギー最小の線を解く（両端の位置と向きは固定、途中の点には柔らかく寄せる）
    for (let rep = 0; rep < 3; rep++) {
      const c = [0]; for (let i = 1; i < raw.length; i++) c.push(c[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
      const N = Math.round(c[c.length - 1] / .15), st = c[c.length - 1] / N, q = [];
      for (let i = 0, j = 0; i <= N; i++) { const s = i * st; while (j < raw.length - 2 && c[j + 1] < s) j++; const u = (s - c[j]) / (c[j + 1] - c[j]); q.push([lerp(raw[j][0], raw[j + 1][0], u), lerp(raw[j][1], raw[j + 1][1], u)]); }
      const M = Array.from({ length: N + 1 }, () => new Float64Array(N + 3)), k = 1 / st ** 3;
      for (let i = 1; i < N; i++) for (const [a, u] of [[-1, 1], [0, -2], [1, 1]]) for (const [b, v] of [[-1, 1], [0, -2], [1, 1]]) M[i + a][i + b] += u * v * k;
      const pin = (i, x, z, w) => { M[i][i] += w; M[i][N + 1] += x * w; M[i][N + 2] += z * w; };
      pin(0, A.x, A.z, 1e9); pin(1, A.x + A.tx * st, A.z + A.tz * st, 1e9); pin(N, B.x, B.z, 1e9); pin(N - 1, B.x - B.tx * st, B.z - B.tz * st, 1e9);
      for (const t of pts) { const [x, z] = pol(t[0], t[1]); let b = 1e9, j = 0; q.forEach((v, i) => { const d = Math.hypot(v[0] - x, v[1] - z); if (d < b) { b = d; j = i; } }); pin(j, x, z, t[2] ?? 1.2); }
      for (let i = 0; i <= N; i++) for (let r = i + 1; r <= Math.min(N, i + 2); r++) { const f = M[r][i] / M[i][i]; if (f) { for (let c = i; c <= Math.min(N, i + 2); c++) M[r][c] -= f * M[i][c]; M[r][N + 1] -= f * M[i][N + 1]; M[r][N + 2] -= f * M[i][N + 2]; } }
      for (let i = N; i >= 0; i--) { let x = M[i][N + 1], z = M[i][N + 2]; for (let c = i + 1; c <= Math.min(N, i + 2); c++) { x -= M[i][c] * q[c][0]; z -= M[i][c] * q[c][1]; } q[i] = [x / M[i][i], z / M[i][i]]; }
      raw.length = 0; raw.push(...q);
    }
    let cl = [0]; for (let i = 1; i < raw.length; i++) cl.push(cl[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const HL = cl[cl.length - 1];
    // 高さ：指定点を単調3次でなめらかにつなぐ（端は水平）
    const hk = hs.map(h => [h[0] * HL, h[1]]), sl = hk.map((q, i) => { if (!i || i === hk.length - 1) return 0; const u = (q[1] - hk[i - 1][1]) / (q[0] - hk[i - 1][0]), v = (hk[i + 1][1] - q[1]) / (hk[i + 1][0] - q[0]); return u * v <= 0 ? 0 : 2 * u * v / (u + v); });
    const hAt = s => { let i = 0; while (i < hk.length - 2 && s > hk[i + 1][0]) i++; const w = hk[i + 1][0] - hk[i][0], t = clamp((s - hk[i][0]) / w), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * hk[i][1] + (t3 - 2 * t2 + t) * w * sl[i] + (3 * t2 - 2 * t3) * hk[i + 1][1] + (t3 - t2) * w * sl[i + 1]; };
    const d3 = []; let acc = 0, px, py, pz;
    raw.forEach((q, i) => { const y = hAt(cl[i]); if (i) acc += Math.hypot(q[0] - px, y - py, q[1] - pz); d3.push([acc, q[0], y, q[1]]); px = q[0]; py = y; pz = q[1]; });
    this.n = Math.round(acc / DS); this.len = acc; this.ds = acc / this.n;
    this.x = new Float64Array(this.n + 1); this.y = new Float64Array(this.n + 1); this.z = new Float64Array(this.n + 1);
    for (let i = 0, j = 0; i <= this.n; i++) { const s = i * this.ds; while (j < d3.length - 2 && d3[j + 1][0] < s) j++; const u = clamp((s - d3[j][0]) / (d3[j + 1][0] - d3[j][0])); this.x[i] = lerp(d3[j][1], d3[j + 1][1], u); this.y[i] = lerp(d3[j][2], d3[j + 1][2], u); this.z[i] = lerp(d3[j][3], d3[j + 1][3], u); }
    this.tx = new Float64Array(this.n + 1); this.tz = new Float64Array(this.n + 1);
    for (let i = 0; i <= this.n; i++) { let a, b; if (i === 0) { a = A.tx; b = A.tz; } else if (i === this.n) { a = B.tx; b = B.tz; } else { a = this.x[i + 1] - this.x[i - 1]; b = this.z[i + 1] - this.z[i - 1]; } const l = Math.hypot(a, b); this.tx[i] = a / l; this.tz[i] = b / l; }
  }
  // 距離 s・横ずれ lat の点。o に x,y,z,tx,tz(進行方向),slope(勾配) を書く。左右の法線は (-tz, tx)
  at(s, lat, o) {
    const f = clamp(s / this.ds, 0, this.n - 1e-6), i = Math.floor(f), u = f - i;
    const tx = lerp(this.tx[i], this.tx[i + 1], u), tz = lerp(this.tz[i], this.tz[i + 1], u), l = Math.hypot(tx, tz);
    o.tx = tx / l; o.tz = tz / l;
    // メッシュと同じ三角形の上に乗るよう、断面を直線補間する
    const ax = this.x[i] - this.tz[i] * lat, az = this.z[i] + this.tx[i] * lat, bx = this.x[i + 1] - this.tz[i + 1] * lat, bz = this.z[i + 1] + this.tx[i + 1] * lat;
    o.x = lerp(ax, bx, u); o.z = lerp(az, bz, u); o.y = lerp(this.y[i], this.y[i + 1], u);
    const i0 = Math.max(0, i - 1), i1 = Math.min(this.n, i + 2); o.slope = (this.y[i1] - this.y[i0]) / Math.hypot(this.x[i1] - this.x[i0], this.z[i1] - this.z[i0]);
    return o;
  }
  near(x, z) { let b = 1e9, j = 0; for (let i = 0; i <= this.n; i++) { const d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2; if (d < b) { b = d; j = i; } } return { d: Math.sqrt(b), i: j, s: j * this.ds, y: this.y[j] }; }
}
const flat = [[0, H0], [1, H0]];
export const E = {
  c3: new Edge('c3', 'M3', 'P1', [[30, 7.85]], [[0, H0], [.5, 1.02], [1, H0]]),
  a1: new Edge('a1', 'P1', 'M1', [[66, 9.7], [90, 10.1], [114, 9.7]], flat),
  b1: new Edge('b1', 'P1', 'M1', [[70, 5.2, 4], [90, 4.35, 4], [110, 5.2, 4]], [[0, H0], [.22, H0], [.5, 1.25], [.78, H0], [1, H0]]),
  c1: new Edge('c1', 'M1', 'P2', [[148, 7.85]], flat),
  a2: new Edge('a2', 'P2', 'M2', [[178, 5.6, .5], [190, 4.95], [204, 5.8], [214, 7.75], [226, 9.5], [238, 10.0], [248, 9.4, .5]], [[0, H0], [.13, .98], [.2, 1.35], [.34, 2.6], [.43, 3.06], [.5, 3.12], [.58, 3.06], [.67, 2.6], [.81, 1.35], [.88, .98], [1, H0]]),
  b2: new Edge('b2', 'P2', 'M2', [[176, 9.5, .5], [188, 10.0], [202, 9.3], [214, 7.55], [226, 5.8], [238, 5.3], [248, 5.9, .5]], [[0, H0], [.2, .82], [.5, .34], [.8, .82], [1, H0]]),
  c2: new Edge('c2', 'M2', 'P3', [[274, 7.85]], flat),
  a3: new Edge('a3', 'P3', 'M3', [[306, 9.7], [330, 10.1], [354, 9.7]], flat),
  b3: new Edge('b3', 'P3', 'M3', [[310, 5.2, 4], [330, 4.35, 4], [350, 5.2, 4]], [[0, H0], [.24, .95], [.5, 1.8], [.76, .95], [1, H0]]),
};
export const EL = Object.values(E);
// 分かれ道：want 0 = 外まわり/高い道（橋）、1 = 遠回り
export const SW = [
  { id: 0, node: 'P1', a: E.a1, b: E.b1, next: E.c1 },
  { id: 1, node: 'P2', a: E.a2, b: E.b2, next: E.c2 },
  { id: 2, node: 'P3', a: E.a3, b: E.b3, next: E.c3 },
];
const mid = E.a1.len / 2, mid3 = E.a3.len / 2;
E.a1.gate = { sw: 0, s0: mid - 1.8, s1: mid + 1.8, leaves: 1 };
E.a3.gate = { sw: 2, s0: mid3 - 1.8, s1: mid3 + 1.8, leaves: 2 };
E.a1.bridge = [mid - 1.8, mid + 1.8]; E.a3.bridge = [mid3 - 1.8, mid3 + 1.8];
// 立体交差
export const CROSS = (() => { let b = 1e9, r = null; for (let i = 0; i <= E.a2.n; i++) if (E.a2.y[i] > 2) { const q = E.b2.near(E.a2.x[i], E.a2.z[i]); if (q.d < b) { b = q.d; r = { sa: i * E.a2.ds, sb: q.s, x: E.a2.x[i], z: E.a2.z[i] }; } } return r; })();
E.a2.bridge = [CROSS.sa - 2.7, CROSS.sa + 2.7];
export const onBridge = (e, s, m = 0) => !!e.bridge && s > e.bridge[0] - m && s < e.bridge[1] + m;

// 家：道の s 位置から side 方向へ離して置く
const o = {};
const house = (kind, e, deg, r) => {
  const [x, z] = pol(deg, r), q = E[e].near(x, z); E[e].at(q.s, 0, o);
  const side = Math.sign((x - o.x) * -o.tz + (z - o.z) * o.tx);
  return { kind, edge: E[e], s: q.s, side, x, z, y: o.y, off: q.d, yaw: Math.atan2(o.x - x, o.z - z), lat: 1.2 * side };
};
export const HOUSES = [
  house('rabbit', 'c3', 30, 5.3), house('duck', 'a1', 69.5, 7.52), house('cat', 'b1', 110.5, 7.52), house('penguin', 'a2', 191, 7.5),
  house('elephant', 'b2', 239, 7.7), house('frog', 'a3', 309.5, 7.66), house('fox', 'b3', 350.5, 7.52),
];
// 待つ場所：家の横、道のわき。別の道・海・家にかからない側を選ぶ
for (const h of HOUSES) {
  let best = -1;
  for (const d of [1.45, -1.45, 1.7, -1.7, 1.2, -1.2]) for (const sd of [1, -1]) {
    const s = h.s + d, lat = 1.25 * h.side * sd; if (s < .5 || s > h.edge.len - .5 || onBridge(h.edge, s, h.edge.gate ? 1.2 : .2)) continue; h.edge.at(s, lat, o);
    let q = Math.min(1.35, ...EL.filter(e => e !== h.edge).map(e => e.near(o.x, o.z).d), ...HOUSES.map(k => Math.hypot(k.x - o.x, k.z - o.z))) - (sd < 0 ? .25 : 0) + (d > 0 ? .01 : 0);
    if (q > best) { best = q; h.js = s; h.lat = lat; h.clear = q; }
  }
}
export const LEVER = (() => { const [x, z] = pol(157, 10.0); return { x, z, y: .9 }; })();

const coast = th => 11.55 + .42 * Math.sin(th * 3 + 1) + .25 * Math.sin(th * 5 + 2.2) + .15 * Math.sin(th * 11);
const COVES = [{ th: 90, r0: 6.8 }, { th: 330, r0: 6.8 }].map(c => ({ ...c, c: Math.cos(c.th * D), s: Math.sin(c.th * D) }));
export const seaMask = (x, z) => { let m = 0; for (const c of COVES) { const u = x * c.c + z * c.s, v = -x * c.s + z * c.c, w = lerp(.45, 1.6, ss(c.r0, 9.6, u)) + ss(10.2, 11.9, u) * .7; m = Math.max(m, ss(c.r0 - .5, c.r0 + .5, u) * (1 - ss(w - .35, w + .45, Math.abs(v)))); } return m; };
function base(x, z) {
  const r = Math.hypot(x, z), th = Math.atan2(z, x), rc = coast(th);
  let h = lerp(-1.7, .84 + .16 * (noise(x * .5 + 9, z * .5 + 4) - .5), ss(rc + 1.2, rc - .8 - 2.1 * ss(.35, .9, .5 + .5 * Math.sin(th * 2 - 1.1 + Math.sin(th * 3))), r));
  h += 2.25 * ss(4.1, 1.7, r + .2 * Math.sin(th * 5));
  return lerp(h, -1.5, seaMask(x, z));
}
function height(x, z) {
  let h = base(x, z), W = 0, A = 0, H = 0, cap = 99;
  for (const e of EL) {
    let b = 1e9, j = -1;
    for (let i = 0; i <= e.n; i += 1) { if (e.bridge && i * e.ds > e.bridge[0] && i * e.ds < e.bridge[1]) continue; const d = (e.x[i] - x) ** 2 + (e.z[i] - z) ** 2; if (d < b) { b = d; j = i; } }
    const d = Math.sqrt(b); if (d > 2.1) continue;
    const w = 1 - ss(.85, 2.05, d), a = w / (b + .03); W = Math.max(W, w); A += a; H += a * e.y[j];
    if (d < .95) cap = Math.min(cap, e.y[j] - .05 + ss(.72, .95, d) * .35);
  }
  for (const q of HOUSES) { const d = Math.hypot(x - q.x, z - q.z); if (d > 2) continue; const w = 1 - ss(1.2, 2, d), a = w / (d * d * .6 + .03); W = Math.max(W, w); A += a; H += a * (q.y + .05); }
  { const d = Math.hypot(x - LEVER.x, z - LEVER.z); if (d < 1.3) { const w = 1 - ss(.6, 1.3, d); W = Math.max(W, w); A += w * 2; H += w * 2 * LEVER.y; } }
  if (A > 0) h = lerp(h, H / A - .05, W);
  return Math.min(h, cap);
}
export const TN = 156, TS = 13.4;       // 地形の格子
const cell = 2 * TS / TN;
export const TH = new Float32Array((TN + 1) * (TN + 1));
for (let j = 0; j <= TN; j++) for (let i = 0; i <= TN; i++) TH[i + j * (TN + 1)] = height(-TS + i * cell, -TS + j * cell);
// 地形メッシュと同じ三角形で高さを読む
export function ground(x, z) {
  const fx = clamp((x + TS) / cell, 0, TN - 1e-4), fz = clamp((z + TS) / cell, 0, TN - 1e-4), i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = i + j * (TN + 1);
  const a = TH[k], b = TH[k + 1], c = TH[k + TN + 1], d = TH[k + TN + 2];
  return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
// 上から見て一番上の足場。道（橋以外と石橋）と地形の高い方
export function top(x, z, skipHigh = false) {
  let y = ground(x, z), path = false;
  for (const e of EL) { if (skipHigh && e === E.a2) continue; const q = e.near(x, z); if (q.d < HW && !(e.gate && onBridge(e, q.s)) && q.y > y) { e.at(q.s, 0, o); y = q.y; path = true; } }
  return { y, path };
}
export const pathDist = (x, z, not) => { let b = 99; for (const e of EL) if (e !== not) b = Math.min(b, e.near(x, z).d); return b; };
