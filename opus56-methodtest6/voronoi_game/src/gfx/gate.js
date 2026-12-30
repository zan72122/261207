// 門と、ボロノイのステンドグラスの窓。門は自然石を組んだもの。窓の絵は小さな絵にも描き、色の光として地面へ落とす
import * as THREE from 'three';
import { U, mat, xfData, allocRows, releaseRows } from './shared.js';
import { staticRockMaterial, staticDepth } from './minerals.js';
import { makeRock, computeNormals, octTable, OCT } from '../core/rockshape.js';
import { rng, vnoise, smooth } from '../core/rng.js';
import { oklch } from './color.js';

export const GATE = { R: 1.15, cy: 3.3, gz: 0.13, doorW: 1.7, doorH: 1.98 };
const { R: WR, cy: CY, gz: GZ } = GATE, HR = WR + 0.055, NG = 24, LINE = 0.021, PM = 1.1; // PM＝窓の絵の余白（桟の外の輪の影）
const blank = () => { const w = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1); w.needsUpdate = true; return w; };
const smax = (a, b, k) => { const d = a - b; return 0.5 * (a + b + Math.sqrt(d * d + k * k)); };

// ---------------------------------------------------------------- 円の中のボロノイ
function clipCell(P, T, nx, ny, d, tag) { // nx*x+ny*y<=d の側を残す。T[i] は P[i]→P[i+1] の辺の相手
  const Q = [], S = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], da = nx * a[0] + ny * a[1] - d, db = nx * b[0] + ny * b[1] - d;
    if (da <= 0) { Q.push(a); S.push(T[i]); if (db > 0) { const t = da / (da - db); Q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); S.push(tag); } }
    else if (db <= 0) { const t = da / (da - db); Q.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); S.push(T[i]); }
  }
  return [Q, S];
}
function centroid(P) { let A = 0, x = 0, y = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = a[0] * b[1] - a[1] * b[0]; A += c; x += (a[0] + b[0]) * c; y += (a[1] + b[1]) * c; } return [x / (3 * A), y / (3 * A), A / 2]; }
export function diskVoronoi(n, seed = 1) {
  const disk = Array.from({ length: 72 }, (_, i) => [Math.cos((i / 72) * Math.PI * 2), Math.sin((i / 72) * Math.PI * 2)]);
  const cellsOf = (S) => S.map((s, i) => { let P = disk, T = disk.map(() => -1); S.forEach((q, j) => { if (j === i) return; const nx = q[0] - s[0], ny = q[1] - s[1], d = (q[0] * q[0] + q[1] * q[1] - s[0] * s[0] - s[1] * s[1]) / 2; [P, T] = clipCell(P, T, nx, ny, d, j); }); return { P, T }; });
  let best = null, bq = -1;
  for (let k = 0; k < 28; k++) { // いくつか作り、いちばん短い桟が長いもの（細いガラスのないもの）を選ぶ
    const r = rng(seed * 131 + k * 17 + 5), S = [];
    for (let i = 0; i < n; i++) { let b = null, bd = -1; for (let c = 0; c < 6; c++) { const a = r() * 6.2832, q = Math.sqrt(r()) * 0.95, p = [Math.cos(a) * q, Math.sin(a) * q]; let m = 1 - q + 0.2; for (const s of S) m = Math.min(m, Math.hypot(p[0] - s[0], p[1] - s[1])); if (m > bd) { bd = m; b = p; } } S.push(b); }
    let C = cellsOf(S); for (let it = 0; it < 3; it++) { C.forEach((c, i) => { const g = centroid(c.P); S[i][0] += (g[0] - S[i][0]) * 0.8; S[i][1] += (g[1] - S[i][1]) * 0.8; }); C = cellsOf(S); }
    let q = 1; for (const c of C) { const A = centroid(c.P)[2]; q = Math.min(q, A * n / Math.PI * 0.45); c.T.forEach((t, i) => { if (t >= 0) { const a = c.P[i], b = c.P[(i + 1) % c.P.length]; q = Math.min(q, Math.hypot(a[0] - b[0], a[1] - b[1])); } }); }
    if (q > bq) { bq = q; best = C; }
  }
  return best.map(({ P, T }) => { const g = centroid(P); return { poly: P, tag: T, c: [g[0], g[1]] }; });
}

// ---------------------------------------------------------------- 形の部品
class Mesh3 { // 頂点をためる小さな入れ物
  constructor(extra) { this.p = []; this.n = []; this.i = []; this.e = extra.map(() => []); this.extra = extra; }
  v(p, n, ...ex) { const k = this.p.length / 3; this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); ex.forEach((q, j) => (typeof q === 'number' ? this.e[j].push(q) : this.e[j].push(...q))); return k; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3)); this.extra.forEach(([name, sz], j) => g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(this.e[j]), sz))); g.setIndex(this.p.length / 3 > 65535 ? new THREE.BufferAttribute(new Uint32Array(this.i), 1) : new THREE.BufferAttribute(new Uint16Array(this.i), 1)); return g; }
}
// 下のくぐり口の、上のふち（ゆるい弓なり）
const archY = (x) => GATE.doorH - 0.02 - 0.42 * Math.pow(Math.min(1.3, Math.abs(x) / 0.95), 2.6) + 0.05 * vnoise(x * 2.7, 3.1, 0.4, 5);

function buildRocks(seed, gh) {
  const r = rng(seed * 977 + 3), rocks = [], sgn = r() < 0.5 ? 1 : -1;
  const add = (o) => { rocks.push(o); return o; };
  // 岩ひとつ：makeRock を回して置き、くぐり口と窓へはみ出した所だけを、なめらかに押しもどす
  const stone = (type, sd, c, sc, rot, level, opt = {}) => {
    const s = makeRock(sd, { radius: 1, scale: sc, planes: opt.planes ?? 10, rough: opt.rough ?? 0.055, level }), p = new Float32Array(s.pos.length), n = s.nrm;
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot)), e = m.elements;
    for (let i = 0; i < p.length; i += 3) {
      const a = s.pos[i], b = s.pos[i + 1], d = s.pos[i + 2];
      let x = e[0] * a + e[4] * b + e[8] * d + c[0], y = e[1] * a + e[5] * b + e[9] * d + c[1], z = e[2] * a + e[6] * b + e[10] * d + c[2];
      if (opt.side) { const w = smooth(2.5, 1.7, y), L = 0.85 + 0.05 * vnoise(y * 2.1, z * 2.3, opt.side * 3, 7) - 0.03 * smooth(0.4, 0, y); const q = x * opt.side; x = opt.side * (q + (smax(q, L, 0.1) - q) * w); }
      if (opt.win) { const dy = y - CY, q = Math.hypot(x, dy) || 1e-3, t = smax(q, WR + 0.2 + 0.9 * Math.max(0, Math.abs(z - GZ) - 0.15), 0.12) / q; x *= t; y = CY + dy * t; }
      p[i] = x; p[i + 1] = y; p[i + 2] = z;
    }
    computeNormals(p, s.idx, n);
    return add({ type, p, n, idx: s.idx, c, s, inv: m.clone().transpose().elements, sc, tab: octTable(s) });
  };
  // 上にわたした大岩（窓の円がぬけている）。円のふちから表をまわって裏のふちまで、一周分の網を張る
  {
    const s = makeRock(seed * 31 + 8, { radius: 1, scale: [1, 1, 1], planes: 13, rough: 0.055, level: 1 }), sc = [2.04, 1.68, 0.55], NT = 112, NF = 30, p = [], idx = [];
    const at = (th, ph) => { const x = Math.sin(ph) * Math.cos(th), y = Math.sin(ph) * Math.sin(th), z = Math.cos(ph), q = s.R(x, y, z); return [x * q * sc[0], y * q * sc[1], z * q * sc[2]]; };
    for (let i = 0; i < NT; i++) {
      const th = (i / NT) * Math.PI * 2, rim = (lo, hi) => { for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2, a = at(th, m); if (Math.hypot(a[0], a[1]) < HR) lo = m; else hi = m; } return (lo + hi) / 2; };
      const f0 = rim(0.1, Math.PI / 2), f1 = rim(Math.PI - 0.1, Math.PI / 2);
      for (let j = 0; j < NF; j++) {
        const u = j / (NF - 1), a = at(th, f0 + (f1 - f0) * (u < 0.6 ? u / 0.6 * 0.62 : 0.62 + (u - 0.6) / 0.4 * 0.38)); let q = Math.hypot(a[0], a[1]);
        const front = a[2] > GZ, w = front ? smooth(HR - 0.01, HR + 0.27, q) : smooth(HR - 0.01, HR + 0.5, q);
        let z = GZ + (a[2] - GZ) * Math.sqrt(w), y = CY + a[1], x = a[0]; if (j === 0 || j === NF - 1) z = GZ - 0.02;
        const ay = archY(x), k = smooth(1.5, 0.9, Math.abs(x)); if (y < CY) y += (smax(y, ay, 0.07) - y) * k;
        p.push(x, y, z);
      }
    }
    for (let i = 0; i < NT; i++) for (let j = 0; j < NF - 1; j++) { const a = i * NF + j, b = ((i + 1) % NT) * NF + j; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const P = new Float32Array(p), I = new Uint32Array(idx), N = new Float32Array(P.length); computeNormals(P, I, N);
    add({ type: 'gate-window-rock', p: P, n: N, idx: I, c: [0, CY, 0], s, inv: null, sc, tab: octTable(s), ring: true });
  }
  for (const d of [-1, 1]) {
    const big = d === sgn, k = big ? 1 : 0.92;
    stone('gate-pillar', seed * 13 + 21 + d, [d * 1.5, 0.98, 0.02], [0.78 * k, 1.72, 0.74], [r.range(-0.04, 0.04), r() * 6, d * r.range(-0.02, 0.07)], 4, { side: d, planes: 11, rough: 0.05 });
    stone('gate-shoulder', seed * 17 + 40 + d, [d * (big ? 1.88 : 1.82), big ? 2.36 : 2.2, -0.05], [big ? 0.62 : 0.56, big ? 0.74 : 0.6, 0.55], [0.08, r() * 6, d * 0.16], 3, { side: d, win: true });
    stone('gate-base', seed * 19 + 60 + d, [d * (big ? 2.18 : 2.02), gh(d * 2.1, 0.25) + 0.22, 0.3], [big ? 0.72 : 0.56, big ? 0.6 : 0.46, 0.6], [0, r() * 6, 0], 3, { side: d });
    stone('gate-base', seed * 23 + 70 + d, [d * 1.36, gh(d * 1.36, 0.72) + 0.06, 0.74], [0.42, big ? 0.27 : 0.34, 0.34], [0, r() * 6, 0], 3, { side: d });
  }
  stone('gate-cap', seed * 29 + 5, [-sgn * 0.98, CY + 1.36, -0.03], [0.72, 0.42, 0.46], [0, r() * 6, sgn * 0.42], 3, { win: true });
  stone('gate-step', seed * 37 + 9, [0.04, gh(0, 0.1) - 0.1, 0.12], [1.06, 0.17, 0.52], [0, 0.05, 0.01], 3, { planes: 12 });
  for (let i = 0; i < 7; i++) { // 根もとの小石
    const d = i % 2 ? 1 : -1, x = d * r.range(1.05, 2.75), z = 0.5 + 0.75 * r() * (1.25 - Math.abs(Math.abs(x) - 1.7)), q = r.range(0.05, 0.15);
    stone('gate-pebble', seed * 41 + i * 7, [x, gh(x, z) + q * 0.25, z], [q * r.range(1, 1.5), q * 0.75, q], [r() * 0.5, r() * 6, 0], 2, { planes: 10 });
  }
  // すみの暗さ：点ごとに、まわりの岩と地面でふさがれている割合を数える
  const inside = (o, x, y, z) => {
    if (o.ring) { const dy = y - CY; if (Math.hypot(x, dy) < WR + 0.12 || y < archY(x)) return false; }
    let a = x - o.c[0], b = y - o.c[1], d = z - o.c[2]; if (o.inv) { const e = o.inv, X = e[0] * a + e[4] * b + e[8] * d, Y = e[1] * a + e[5] * b + e[9] * d; d = e[2] * a + e[6] * b + e[10] * d; a = X; b = Y; }
    a /= o.sc[0]; b /= o.sc[1]; d /= o.sc[2]; const l = Math.sqrt(a * a + b * b + d * d); if (l > 1.25) return false; if (l < 0.6) return true;
    const h = Math.abs(a) + Math.abs(b) + Math.abs(d); let u = a / h, v = d / h; if (b < 0) { const t = u; u = (1 - Math.abs(v)) * (t < 0 ? -1 : 1); v = (1 - Math.abs(t)) * (v < 0 ? -1 : 1); }
    const i = Math.min(OCT - 1, ((u * 0.5 + 0.5) * OCT) | 0), j = Math.min(OCT - 1, ((v * 0.5 + 0.5) * OCT) | 0); return l < (o.tab[j * OCT + i] / 255) * 1.6;
  };
  const rd = rng(9), D = Array.from({ length: 14 }, () => rd.dir()), big = rocks.filter((o) => o.type !== 'gate-pebble');
  for (const o of rocks) {
    const n = o.p.length / 3; o.ao = new Float32Array(n); const bury = new Uint8Array(n);
    for (let i = 0; i < n; i++) {
      const x = o.p[i * 3], y = o.p[i * 3 + 1], z = o.p[i * 3 + 2], a = o.n[i * 3], b = o.n[i * 3 + 1], c = o.n[i * 3 + 2]; let hit = 0, tot = 0;
      for (let k = 0; k < D.length; k++) {
        let [u, v, w] = D[k]; const s = u * a + v * b + w * c; u = u * 0.8 + a * (s < 0 ? 0.6 - 2 * s * 0.8 : 0.6); v = v * 0.8 + b * (s < 0 ? 0.6 - 2 * s * 0.8 : 0.6); w = w * 0.8 + c * (s < 0 ? 0.6 - 2 * s * 0.8 : 0.6);
        const f = k % 2 ? 0.12 : 0.36, X = x + u * f, Y = y + v * f, Z = z + w * f; tot++;
        if (Y < gh(X, Z)) { hit++; continue; }
        for (const q of big) if (q !== o && inside(q, X, Y, Z)) { hit++; break; }
      }
      o.ao[i] = Math.pow(1 - hit / tot, 1.35) * 0.9 + 0.1;
      if (hit === tot) bury[i] = 1;
    }
    // 他の岩や地面に完全に埋まった三角形は捨てる
    const I = []; for (let t = 0; t < o.idx.length; t += 3) if (!(bury[o.idx[t]] && bury[o.idx[t + 1]] && bury[o.idx[t + 2]])) I.push(o.idx[t], o.idx[t + 1], o.idx[t + 2]); o.idx = I;
  }
  return rocks;
}
function mergeRocks(rocks) {
  let nv = 0, ni = 0; for (const o of rocks) { nv += o.p.length / 3; ni += o.idx.length; }
  const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), a = new Float32Array(nv), I = new Uint32Array(ni); let v = 0, k = 0;
  for (const o of rocks) { p.set(o.p, v * 3); n.set(o.n, v * 3); a.set(o.ao, v); for (let i = 0; i < o.idx.length; i++) I[k++] = o.idx[i] + v; v += o.p.length / 3; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.setAttribute('aAO', new THREE.BufferAttribute(a, 1)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}

// ガラス1枚ずつ：まんなかがふくらみ、ふちが面取りされた立体
function buildGlass(cells) {
  const m = new Mesh3([['aP', 2], ['aE', 3]]), rings = [1, 0.94, 0.86, 0.74, 0.54, 0.27];
  cells.forEach((cell, id) => {
    const { poly, tag, c } = cell, L = []; // 直線の辺（円の辺は半径で見る）
    poly.forEach((a, i) => { if (tag[i] < 0) return; const b = poly[(i + 1) % poly.length], x = b[1] - a[1], y = a[0] - b[0], l = Math.hypot(x, y); L.push([x / l, y / l, (x * a[0] + y * a[1]) / l]); });
    const rim = tag.includes(-1), K = 26;
    const dist = (x, y, o = 0) => { let s = 0; for (const q of L) s += Math.exp(-K * (q[2] - o * 0.25 - q[0] * x - q[1] * y)); if (rim) s += Math.exp(-K * (1 - o - Math.hypot(x, y))); return Math.max(0, -Math.log(s) / K); };
    const D = dist(c[0], c[1], 0.04), H = (x, y) => { const d = dist(x, y, 0.04), // 桟と輪の下では低くして、つきぬけを防ぐ
      q = Math.min(1, d / D), b = smooth(0, 0.085, d); return 0.03 * b + 0.055 * Math.sqrt(Math.max(0, 1 - (1 - q) * (1 - q))); };
    const B = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], n = tag[i] < 0 ? 1 : Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.075)); for (let k = 0; k < n; k++) B.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]); });
    const put = (x, y, s) => { const e = 0.012, h = H(x, y), gx = (H(x + e, y) - H(x - e, y)) / (2 * e * WR), gy = (H(x, y + e) - H(x, y - e)) / (2 * e * WR), l = Math.hypot(gx, gy, 1); return m.v([x * WR, CY + y * WR, GZ - 0.012 + h], [-gx / l, -gy / l, 1 / l], [x, y], [id, dist(x, y) * WR, s]); };
    const id0 = rings.map((s) => B.map((b) => put(c[0] + (b[0] - c[0]) * s, c[1] + (b[1] - c[1]) * s, s))), mid = put(c[0], c[1], 0), n = B.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (let k = 0; k < rings.length - 1; k++) { const a = id0[k][i], b = id0[k][j], d = id0[k + 1][i], e = id0[k + 1][j]; m.i.push(a, b, d, b, e, d); } m.i.push(id0[rings.length - 1][i], id0[rings.length - 1][j], mid); }
  });
  return m.geo();
}
// 真鍮の桟：両はしがふくらんだ丸い棒＋合流部の玉＋外の輪
function buildCames(cells) {
  const m = new Mesh3([['aC', 2]]), J = new Map(), r0 = LINE; let bars = 0;
  const near = (x, y) => { let b = 0, bd = 9; cells.forEach((c, i) => { const d = Math.hypot(c.c[0] - x, c.c[1] - y); if (d < bd) { bd = d; b = i; } }); return b; };
  const strip = (A, B, n) => { for (let k = 0; k < n; k++) { const j = (k + 1) % n; m.i.push(A[k], B[k], A[j], A[j], B[k], B[j]); } };
  cells.forEach((c, i) => c.tag.forEach((t, e) => {
    if (t < i) return; const a = c.poly[e], b = c.poly[(e + 1) % c.poly.length], A = [a[0] * WR, a[1] * WR], B = [b[0] * WR, b[1] * WR], l = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / l, uy = (B[1] - A[1]) / l; bars++;
    for (const q of [a, b]) { const k = `${Math.round(q[0] * 400)},${Math.round(q[1] * 400)}`; if (!J.has(k)) J.set(k, [q, i, t]); }
    const T = [0, 0.025, 0.065, l - 0.065, l - 0.025, l].filter((q, k, s) => k === 0 || q > s[k - 1]); let prev = null;
    for (const q of T) {
      const d = Math.min(q, l - q), rr = r0 * (1 + 0.75 * Math.exp(-d / 0.028)), sl = -0.75 * r0 / 0.028 * Math.exp(-d / 0.028) * (q < l / 2 ? 1 : -1), ring = [];
      for (let k = 0; k < 7; k++) { const f = (k / 7) * Math.PI * 2, cx = Math.cos(f), cz = Math.sin(f), n = [-uy * cx - ux * sl, ux * cx - uy * sl, cz], nl = Math.hypot(...n); ring.push(m.v([A[0] + ux * q - uy * cx * rr, CY + A[1] + uy * q + ux * cx * rr, GZ + 0.012 + cz * rr * 1.25], n.map((v) => v / nl), [i, t])); }
      if (prev) strip(ring, prev, 7); prev = ring;
    }
  }));
  for (const [q, i, t] of J.values()) { const rr = r0 * 1.95, U8 = 8, V6 = 5, P = []; for (let v = 0; v <= V6; v++) { const a = (v / V6) * Math.PI, row = []; for (let u = 0; u < U8; u++) { const b = (u / U8) * Math.PI * 2, n = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; row.push(m.v([q[0] * WR + n[0] * rr, CY + q[1] * WR + n[1] * rr, GZ + 0.012 + n[2] * rr * 0.85], n, [i, t])); } P.push(row); } for (let v = 0; v < V6; v++) strip(P[v + 1], P[v], U8); }
  for (const [rad, tr, sz, z] of [[WR + 0.032, 0.05, 1.2, 0.03], [WR - 0.024, 0.016, 1.5, 0.032]]) {
    const NT = 76, NS = 7; let prev = null, first = null;
    for (let i = 0; i <= NT; i++) { const th = (i / NT) * Math.PI * 2, cx = Math.cos(th), cy = Math.sin(th), id = near(cx, cy), k = tr * (1 + 0.1 * vnoise(cx * 3, cy * 3, tr * 50, 3)), ring = i === NT ? first : []; if (i < NT) for (let j = 0; j < NS; j++) { const a = (j / NS) * Math.PI * 2, n = [Math.cos(a) * cx, Math.cos(a) * cy, Math.sin(a)]; ring.push(m.v([cx * rad + n[0] * k, CY + cy * rad + n[1] * k, GZ + z + n[2] * k * sz], n, [id, id])); } if (!first) first = ring; if (prev) strip(ring, prev, NS); prev = ring; }
  }
  return { geo: m.geo(), bars, joints: J.size };
}
// くぐり口の光の膜（格子の板）
function buildDoor() {
  const m = new Mesh3([['aT', 1]]), nx = 10, ny = 10; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = -1.2 + (2.4 * i) / nx; m.v([x, -0.35 + (2.6 * j) / ny, -0.16], [0, 0, 1], 0); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; m.i.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  return m.geo();
}
// 根もとの草むら
function buildGrass(seed, gh, kind) {
  const r = rng(seed * 61 + 4), m = new Mesh3([['aG', 3]]); let tufts = 0;
  for (let i = 0; i < 20; i++) {
    const d = i % 2 ? 1 : -1, ax = r.range(0.98, 2.95), x0 = d * ax, z0 = ax > 2.6 ? r.range(-0.1, 0.5) : ax < 1.25 ? r.range(0.72, 1.12) : r.range(0.75, 1.1), n = 24 + r.int(14), S = (kind > 1.5 ? 0.8 : 1) * r.range(0.75, 1.2); tufts++;
    for (let b = 0; b < n; b++) {
      const a = r() * 6.2832, q = r() * 0.11, x = x0 + Math.cos(a) * q, z = z0 + Math.sin(a) * q, y = gh(x, z) - 0.02, h = S * r.range(0.1, 0.3), lean = r.range(0.25, 1.0) * h, da = a + r.range(-0.6, 0.6), w = r.range(0.004, 0.0085), px = -Math.sin(da), pz = Math.cos(da), c = r(); let prev = null;
      for (let k = 0; k <= 3; k++) { const t = k / 3, cx = x + Math.cos(da) * lean * t * t, cz = z + Math.sin(da) * lean * t * t, cy = y + h * (t - 0.18 * t * t), ww = w * [0.55, 1, 0.72, 0][k], nn = [Math.cos(da) * 0.5, 0.75, Math.sin(da) * 0.5 + 0.3], l = Math.hypot(...nn); const row = [m.v([cx - px * ww, cy, cz - pz * ww], nn.map((v) => v / l), [t, c, i]), m.v([cx + px * ww, cy, cz + pz * ww], nn.map((v) => v / l), [t, c, i])]; if (prev) { m.i.push(prev[0], prev[1], row[0]); if (k < 3) m.i.push(prev[1], row[1], row[0]); } prev = row; }
    }
  }
  return { geo: m.geo(), tufts };
}

// ---------------------------------------------------------------- 色の染み広がり（窓と、小さな絵の両方で使う）
const SPREAD = `uniform vec4 uGem[${NG}]; float spread(vec2 p, float s, float k){ float e=s*.72+texture(tNoise,vec3(p*.42,.3)).a*.62+texture(tNoise,vec3(p*1.7,.7)).a*.16-.33; return smoothstep(.0,.3,k*1.5-e-.03)*step(.0005,k); }\n`;
const TINT = `vec3 tintOf(vec3 g){ float m=max(max(g.r,g.g),max(g.b,.001)); return clamp(g/m,.004,1.); }\n`;

export function createGate(ctx, { x = 0, z = -9.5, rotY = 0, look, cells = 14, seed = 1, ptSlot = 3 } = {}) {
  cells = Math.min(NG, Math.max(5, cells | 0)); look = look || { kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) };
  const group = new THREE.Group(), co = Math.cos(rotY), si = Math.sin(rotY), y0 = ctx.ground.h(x, z);
  group.position.set(x, y0, z); group.rotation.y = rotY; group.updateMatrixWorld(true);
  const W = (p) => [x + p[0] * co + p[2] * si, y0 + p[1], z - p[0] * si + p[2] * co], gh = (a, b) => ctx.ground.h(x + a * co + b * si, z - a * si + b * co) - y0;
  const V = diskVoronoi(cells, seed), cells2D = V.map((c) => ({ poly: c.poly.map((p) => [p[0], p[1]]), c: [c.c[0], c.c[1]] })), n = V.length;
  const own = { uGem: { value: Array.from({ length: NG }, () => new THREE.Vector4(0, 0, 0, 0)) }, uOpen: { value: 0 }, uGX: { value: new THREE.Vector3(co, 0, -si) }, uGN: { value: new THREE.Vector3(si, 0, co) }, uGO: { value: new THREE.Vector3(x, y0, z) }, uKindG: { value: look.kind } };

  // 岩
  const rocks = buildRocks(seed, gh), rockM = staticRockMaterial(look, 0.9), rock = new THREE.Mesh(mergeRocks(rocks), rockM); rock.name = 'gate-rock'; rock.userData.sem = { in: ['gate-pillar', 'gate-base', 'gate-shoulder', 'gate-cap', 'gate-window-rock', 'gate-step', 'gate-pebble'] };
  rockM.fragmentShader = rockM.fragmentShader.replace('smoothstep(.6,.0,abs(gN.y-1.))', `smoothstep(.6,.0,abs(gN.y-1.))*smoothstep(${(y0 + 0.45).toFixed(3)},${(y0 + 0.2).toFixed(3)},vW.y)`); // 接触の影は根もとだけ
  ctx.pipe.cast(rock, staticDepth()); group.add(rock);

  // 柱と根もとの岩の下に、やわらかい接触の影
  const feet = rocks.filter((o) => o.type === 'gate-pillar' || o.type === 'gate-base'), rows = allocRows(feet.length);
  if (rows >= 0) feet.forEach((o, i) => { const w = W(o.c), f = Math.max(o.sc[0], o.sc[2]); xfData.set([w[0], w[1], w[2], 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, f * 1.02, 0.8, 0], (rows + i) * 16); });

  // 桟
  const cm = buildCames(V), came = new THREE.Mesh(cm.geo, mat({ uniforms: own, vs: 'in vec2 aC; out vec3 vW,vN,vL; flat out ivec2 vC; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vL=position; vN=mat3(modelMatrix)*normal; vC=ivec2(aC+.5); gl_Position=projectionMatrix*viewMatrix*w; }',
    fs: `in vec3 vW,vN,vL; flat in ivec2 vC; uniform vec3 uGN; ${SPREAD}${TINT}
    void main(){ vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); vec4 a=nz(vL*1.3),b=nz(vL*5.1); vec3 N=bump(gN,a.xyz*.5+b.xyz*.35,.28);
      float pat=smoothstep(-.05,.55,a.a+b.a*.45); vec3 F0=mix({oklch(.82,.105,84)},{oklch(.52,.075,58)},pat*.7); float ro=mix(.24,.5,pat), nv=max(dot(N,V),.03), f=dot(gN,uGN);
      vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-ro); vec3 R=reflect(-V,N), H=normalize(uSun+V); float nl=sat(dot(N,uSun));
      vec3 ev=envAt(R,ro); ev=mix(ev,vec3(dot(ev,vec3(.3,.5,.2)))*vec3(1.12,1.,.84),.65); float hi=pow(sat(dot(N,normalize(V+vec3(0.,.75,0.)))),mix(46.,12.,pat));
      vec3 c=ev*F*(.55+.55*smoothstep(-.4,.7,N.y))+vec3(dot(ambient(N),vec3(.33)))*vec3(1.08,1.,.86)*F0*.34+F0*hi*(uFogSun*.55+uAmb[2]*.3)+uSunCol*shadowAt(vW,gN)*nl*(F0*.18+F*min(ggx(sat(dot(N,H)),ro*ro)*.25,8.));
      // となりのガラスの色が、桟の横はらに映る
      for(int i=0;i<2;i++){ vec4 g=uGem[clamp(i==0?vC.x:vC.y,0,${NG - 1})]; c+=F0*tintOf(g.rgb)*g.w*(1.-abs(dot(gN,uGN)))*uSunCol*.12; }
      c*=mix(.5,1.,smoothstep(-.1,.75,f)); oC=vec4(fogged(c,vW),1.); }` })); came.name = 'gate-came'; came.userData.sem = { one: 'window-came' }; group.add(came);

  // ガラス
  const glassG = buildGlass(V), glass = new THREE.Mesh(glassG, mat({ uniforms: own, transparent: true, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false, side: THREE.DoubleSide,
    vs: 'in vec2 aP; in vec3 aE; out vec3 vW,vN; out vec2 vP; out vec2 vE; flat out int vI; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vP=aP; vE=aE.yz; vI=int(aE.x+.5); gl_Position=projectionMatrix*viewMatrix*w; }',
    fs: `in vec3 vW,vN; in vec2 vP; in vec2 vE; flat in int vI; uniform vec3 uGX,uGN; ${SPREAD}${TINT}
    // ガラスの中の小さな泡：x=泡の中か, yz=泡のふくらみの向き
    vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
    vec3 bubbles(vec2 p, float id){ vec3 o=vec3(0.); for(int i=0;i<2;i++){ float S=i==0?9.:19.; vec2 u=p*S+id*7.3, c=floor(u); vec3 h=h3(c+float(i)*41.); vec2 d=u-c-.3-h.xy*.4; float r=mix(.05,.2,h.z*h.z), l=length(d), w=fwidth(l), m=step(.74,fract(h.x*13.7+h.y*5.1))*(1.-smoothstep(r-w,r+w,l))*(1.-smoothstep(.15,.5,w)); o+=vec3(m*smoothstep(r*.35,r*.92,l),d/r*m); } return o; }
    void main(){
      vec3 V=normalize(cameraPosition-vW), gN=normalize(vN); float id=float(vI), an=id*2.399; vec4 g=uGem[vI]; float k=spread(vP+id,vE.y,g.w);
      // 吹きガラスのゆがみ：1枚ごとに向きのちがう流れ
      vec2 q=mat2(cos(an),sin(an),-sin(an),cos(an))*vP; vec4 a=nz(vec3(q*vec2(.2,.42),id*.31)), b=nz(vec3(q*vec2(.55,1.5),id*.57+.3)), c3=nz(vec3(vP*2.6,id*.2));
      vec3 bb=bubbles(vP,id); float bub=bb.x; vec2 sl=normalize(vec2(dot(uSun,uGX),uSun.y)+1e-4), nl=vec2(dot(gN,uGX),gN.y)+a.xy*.10+b.xy*.09;
      vec3 N=normalize(gN+uGX*(a.x*.14+b.x*.12+c3.x*.04)+vec3(0.,1.,0.)*(a.y*.14+b.y*.12+c3.y*.04)); if(dot(N,V)<0.) N=-N;
      // 向こう側の光：ふくらみで曲がった視線の先（さかさの景色）＋裏から当たる日
      vec3 T=normalize(-V-(uGX*nl.x+vec3(0.,1.,0.)*nl.y)*1.25-vec3(uGX*bb.y+vec3(0.,1.,0.)*bb.z)*.35); float gl=pow(sat(dot(T,uSun)),3.);
      vec3 sky=mix(uFogCol*1.05,uAmb[2]*.8,smoothstep(.0,.8,T.y)); sky=mix(sky,uFogSun,gl*.8); sky=mix(sky,uAmb[3]*.55,smoothstep(.02,-.42,T.y));
      float sh=shadowAt(vW-uGN*.06,-uGN); vec3 sun=uSunCol*sh; float lens=dot(nl,-sl); // 日の入る側と反対のふちに光が集まる
      float fw=pow(sat(dot(-V,uSun)*.5+.5),4.), edge=smoothstep(.012,.085,vE.x), deep=1.-smoothstep(.02,.19,vE.x), glint=pow(sat(dot(bb.yz,-sl)*1.1-.1),3.), rimL=(1.-edge)*smoothstep(.0,.02,vE.x);
      // 空のガラス：うすい乳白（日を通すと少し暖かく、厚い所は少し青い）
      float cloud=sat(.42+fract(id*.618)*.3+a.a*1.1+b.a*.5); vec3 milk=mix({oklch(.94,.05,78)},{oklch(.80,.07,240)},cloud);
      vec3 e=sky*.40*mix(.8,1.12,cloud)+milk*(sun*(.045+.20*fw)*(1.+lens*1.3)*(1.+.25*b.a)+ambient(N)*.15); e*=mix(.74,1.,edge)*(1.-.14*deep); e+=milk*sun*(rimL*max(lens,0.)*.14+glint*.05); e*=1.-bub*.09; e*=.94; float ea=.50+.32*(1.-edge)+.16*deep+.34*(cloud-.5)+bub*.08;
      // 宝石のガラス：厚みで深くなる色＋内側の輝き
      float thick=1.02+.62*a.a+.42*b.a+.12*c3.a+.85*deep-lens*.6; vec3 t=tintOf(g.rgb), tr=pow(t,vec3(clamp(thick,.5,2.8))); float lum=mix(1.,.46/(dot(t,vec3(.25,.65,.1))+.18),.34);
      vec3 cg=tr*lum*(sky*.42+sun*(.05+.36*fw)*(1.+lens*1.1)*(1.+.7*b.a)*(1.16-.40*deep-.22*vE.y)+uAmb[2]*.08); cg*=mix(.68,1.,edge); cg+=pow(t,vec3(.8))*lum*sun*fw*(rimL*max(lens,0.)*.55+.2*glint); cg*=1.-bub*.14;
      float fr=.06+.94*pow(1.-sat(dot(N,V)),5.); vec3 refl=envAt(reflect(-V,N),.1)*fr;
      vec3 c=mix(e,cg,k); float al=mix(sat(ea),.985,k); float wave=k*(1.-k)*4.*step(.0005,g.w)*step(g.w,.9995); c+=pow(t,vec3(.5))*wave*uSunCol*.16;
      c=c+refl; oC=vec4(fogged(c,vW)*al,al);
    }` })); glass.name = 'gate-glass'; glass.userData.sem = { in: ['window-glass'], ids: 'aE' }; glass.renderOrder = 3; group.add(glass);

  // くぐり口の光
  const doorM = mat({ uniforms: own, vs: 'out vec3 vW,vL; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vL=position; gl_Position=projectionMatrix*viewMatrix*w; }',
    fs: `in vec3 vW,vL; uniform vec3 uGX,uGN; uniform float uOpen,uKindG;
    void main(){
      vec3 v=normalize(vW-cameraPosition); vec3 d=vec3(dot(v,uGX),v.y,max(-dot(v,uGN),.12)); vec2 s=d.xy/d.z; float k=uOpen;
      // 奥のけしき：光る霧と、かさなる丘。次の場所の色をほんのり帯びる
      vec3 far=mix({oklch(.95,.055,86)},{oklch(.90,.10,78)},k), tn=uKindG<.5?{oklch(.60,.08,205)}:uKindG<1.5?{oklch(.56,.09,312)}:{oklch(.70,.085,66)};
      float glow=exp(-dot((vL.xy-vec2(.08,1.42))*vec2(1.25,1.0),(vL.xy-vec2(.08,1.42))*vec2(1.25,1.0))*1.9);
      vec3 c=mix(mix(far,uAmb[2],.32),far,sat(1.3-s.y*2.-(vL.y-1.2)*.5))*mix(1.08,1.5,k)*(.72+.85*glow);
      for(int i=0;i<4;i++){ float D=i==0?20.:i==1?10.:i==2?5.:2.2; vec2 p=vL.xy+s*D; vec4 hn=nz(vec3(p.x*(i==0?.018:i==1?.03:i==2?.05:.09)+float(i)*.23,float(i)*.37+.1,.4));
        float h=(i==0?2.6:i==1?1.75:i==2?1.05:.45)+hn.a*(i==0?1.8:i==1?1.0:i==2?.6:.32)+p.x*p.x*(i==0?.004:i==1?.012:i==2?.035:.10), m=smoothstep(.02+D*.012,-.02-D*.012,p.y-h), dn=sat((h-p.y)/(.5+D*.12));
        vec3 lc=mix(far*.95,tn,i==0?.30:i==1?.52:i==2?.74:.92)*mix(1.,1.55,k*.9); lc=mix(lc,far*mix(.95,1.7,k),dn*(i==3?.42:.74)); lc=mix(lc,far*1.5,k*.42)*(.86+.55*glow); c=mix(c,lc,m*mix(.92,.62,k)); }
      // 奥へつづく光の道
      { float dz=(vL.y+.02)/max(-s.y,.012), px=vL.x+s.x*dz, cx=sin(dz*.42)*.55*smoothstep(0.,4.,dz); float w=1.-smoothstep(.34,.62,abs(px-cx)); c+=far*w*smoothstep(-.004,-.05,s.y)*exp(-dz*.05)*mix(.30,.6,k); }
      // 奥からの光のにじみ
      vec4 n0=nz(vec3(vL.x*.16+vL.y*.05,vL.y*.05,uTime*.012)); c*=1.+n0.a*mix(.12,.3,k); c+=uFogSun*glow*glow*mix(.34,.95,k); { vec2 rp=vL.xy-vec2(.08,1.55); float an=atan(rp.x,-rp.y), ra=nz(vec3(an*.33,uTime*.006,.7)).a; c*=1.+(ra*.55+.1)*smoothstep(.15,.8,length(rp))*mix(.35,.6,k); }
      // うすい膜：朝もやのように、ゆっくり動く。まんなかからほどける
      vec4 f1=nz(vec3(vL.x*.2,vL.y*.09-uTime*.008,uTime*.014)), f2=nz(vec3(vL.xy*vec2(.5,.2)+f1.xy*.05,uTime*.02+.5));
      float r=length((vL.xy-vec2(0.,1.))*vec2(.95,.62))+f1.a*.28+f2.a*.12, op=k*1.75, veil=smoothstep(op-.28,op+.06,r+.02)*(1.-smoothstep(.93,1.,k)), rim=exp(-abs(r-op+.1)*5.)*smoothstep(0.,.08,k)*(1.-smoothstep(.8,1.,k));
      vec3 vc=mix({oklch(.95,.035,90)},{oklch(.88,.04,215)},sat(f1.a*.8+f2.a*.5+.42))*(.78+.14*f2.a+.40*glow); c=mix(c,vc,veil*(.34+.22*f1.a)); c+=uFogSun*rim*.3;
      float side=smoothstep(.62,1.02,abs(vL.x)+f2.a*.04), top=smoothstep(1.45,2.,vL.y); c*=1.-(.42*side+.14*top)*(1.-k*.55);
      oC=vec4(fogged(c,vW),1.); }` });
  const door = new THREE.Mesh(buildDoor(), doorM); door.name = 'gate-door'; door.userData.sem = { one: 'gate-door' }; group.add(door);

  // 草
  const gk = look.kind, gr = buildGrass(seed, gh, gk), grass = new THREE.Mesh(gr.geo, mat({ uniforms: { uCa: { value: new THREE.Vector3(...(gk < 0.5 ? oklch(0.52, 0.075, 122) : gk < 1.5 ? oklch(0.46, 0.075, 150) : oklch(0.5, 0.05, 185))) }, uCb: { value: new THREE.Vector3(...(gk < 0.5 ? oklch(0.80, 0.08, 104) : gk < 1.5 ? oklch(0.66, 0.08, 135) : oklch(0.72, 0.055, 310))) } }, side: THREE.DoubleSide,
    vs: 'in vec3 aG; uniform float uTime; out vec3 vW,vN,vG; void main(){ vec4 w=modelMatrix*vec4(position,1.); float s=aG.x*aG.x; w.x+=sin(uTime*1.3+aG.z*1.7+aG.y*2.)*.016*s; w.z+=cos(uTime*1.1+aG.z+aG.y*3.)*.012*s; vW=w.xyz; vN=mat3(modelMatrix)*normal; vG=aG; gl_Position=projectionMatrix*viewMatrix*w; }',
    fs: 'in vec3 vW,vN,vG; uniform vec3 uCa,uCb; void main(){ vec3 V=normalize(cameraPosition-vW), N=normalize(vN); Surf s; s.N=N; s.alb=mix(uCa,uCb,sat(vG.x*.75+(vG.y-.5)*.6))*(.85+.3*vG.y); s.alb=mix({oklch(.50,.05,80)},s.alb,smoothstep(.0,.35,vG.x)); s.rough=.6; s.f0=.03; s.ao=mix(.4,1.,smoothstep(0.,.5,vG.x))*aoAt(vW); s.wrap=.4; s.trans=s.alb*2.2; s.emit=vec3(0.); oC=vec4(fogged(shade(s,vW,V,vec3(0.,1.,0.)),vW),1.); }' })); grass.name = 'gate-grass'; grass.userData.sem = { in: ['gate-grass'], pad: 0.02 }; group.add(grass);

  // 窓の絵（色の光）
  const rt = new THREE.WebGLRenderTarget(512, 512, { depthBuffer: false, type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
  const winScene = new THREE.Scene(), winCam = new THREE.Camera(), winMesh = new THREE.Mesh(glassG, mat({ uniforms: own, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
    vs: `in vec2 aP; in vec3 aE; out vec2 vP,vE; flat out int vI; void main(){ vP=aP; vE=aE.yz; vI=int(aE.x+.5); gl_Position=vec4(aP/${PM.toFixed(3)},0.,1.); }`,
    fs: `in vec2 vP,vE; flat in int vI; uniform float uKindG; ${SPREAD}${TINT} void main(){ vec4 g=uGem[vI]; float id=float(vI), k=spread(vP+id,vE.y,g.w), an=id*2.399; vec2 q=mat2(cos(an),sin(an),-sin(an),cos(an))*vP; vec4 a=nz(vec3(q*vec2(.22,.5),id*.31)), b=nz(vec3(q*vec2(.7,1.7),id*.57+.3));
      float ln=smoothstep(${(LINE * 0.8).toFixed(4)},${(LINE * 1.5).toFixed(4)},vE.x);
      vec3 e={oklch(.82,.03,88)}*(.92+.3*a.a+.2*b.a), t=tintOf(g.rgb); vec3 c=pow(t,vec3(1.05+.35*a.a+.25*b.a))*vec3(.95,1.05,uKindG<.5?2.3:uKindG<1.5?1.7:1.5); // 黄土色の地面でも青が青く見えるよう、青を強める
      c*=(1.+.25*b.a)*1.85*mix(1.,.45/(dot(t,vec3(.3,.6,.1))+.2),.45); oC=vec4(mix(e,c,k)*ln,1.); }` }));
  winMesh.frustumCulled = false; winScene.add(winMesh); const cc = new THREE.Color(); let dirty = true;
  const paint = () => { const r = ctx.pipe.r, a = r.getClearAlpha(), prev = r.getRenderTarget(); r.getClearColor(cc); r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(); r.render(winScene, winCam); r.setRenderTarget(prev); r.setClearColor(cc, a); dirty = false; };
  const bind = () => { U.tWin.value = rt.texture; U.uWinC.value.set(...W([0, CY, GZ])); U.uWinR.value.copy(own.uGX.value); U.uWinN.value.copy(own.uGN.value); U.uWinS.value.set(WR * PM, 1, 0, 0); };
  bind(); paint();

  const gem = Array.from({ length: n }, () => null), anim = new Float32Array(n), light = { pos: W([0, 1.15, 0.55]), col: [0, 0, 0], w: 0.7 };
  const slotPos = (i) => W([V[i].c[0] * WR, CY + V[i].c[1] * WR, GZ + 0.09]);
  // 物理で当たる球：柱を縦に数個ずつ＋根もとの岩＋光の膜の奥
  const statics = []; const ball = (p, r) => { const q = W(p); statics.push({ x: q[0], y: q[1], z: q[2], r }); };
  for (const o of rocks) { if (o.type === 'gate-pillar') for (const h of [0.15, 0.75, 1.35]) ball([o.c[0], h, o.c[2]], 0.62); else if (o.type === 'gate-base') ball(o.c, Math.min(...o.sc) * 0.9); }
  for (const a of [-0.55, 0, 0.55]) ball([a, 0.35, -0.75], 0.5);
  const box = (type, id, p, inter, coll) => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const q of p) { const w = W(q); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], w[k]); hi[k] = Math.max(hi[k], w[k]); } } return { id, type, position: lo.map((v, k) => (v + hi[k]) / 2), bounds: [lo, hi], movable: false, interact: inter, collision: coll }; };
  const tri3 = (a) => { const o = []; for (let i = 0; i < a.length; i += 3) o.push([a[i], a[i + 1], a[i + 2]]); return o; };
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), lr = new THREE.Ray(), hp = new THREE.Vector3(), pl = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.3);

  return {
    group, cellCount: n, cells2D, slotPos, statics, light, doorPos: W([0, gh(0, 0.2), 0]), windowCenter: W([0, CY, GZ]), windowRadius: WR,
    slotColor: (i) => (gem[i] ? gem[i].slice() : null),
    setGem(i, rgb) { if (i < 0 || i >= n) return; if (!gem[i]) anim[i] = 0.001; gem[i] = [rgb[0], rgb[1], rgb[2]]; own.uGem.value[i].set(rgb[0], rgb[1], rgb[2], anim[i]); dirty = true; },
    get filled() { return gem.reduce((a, g) => a + (g ? 1 : 0), 0); },
    reset() { for (let i = 0; i < n; i++) { gem[i] = null; anim[i] = 0; own.uGem.value[i].set(0, 0, 0, 0); } dirty = true; this.open(0); },
    open(k) { own.uOpen.value = Math.min(1, Math.max(0, k)); },
    // 門のどこをさわっても当たり（5歳の指にあわせて大きめ）
    hit(ray) { lr.copy(ray).applyMatrix4(inv); if (!lr.intersectPlane(pl, hp)) return false; return hp.y > -0.2 && hp.y < CY + 1.7 && Math.abs(hp.x) < (hp.y > 2 ? 2 : 2.5); },
    bind,
    update(dt, t) {
      for (let i = 0; i < n; i++) if (gem[i] && anim[i] < 1) { anim[i] = Math.min(1, anim[i] + dt / 0.6); own.uGem.value[i].w = anim[i]; dirty = true; }
      if (dirty) paint();
      const k = own.uOpen.value, p = U.uPt.value[ptSlot], c = U.uPtC.value[ptSlot], g = 1.4 + 11 * k * (1 + 0.04 * Math.sin(t * 1.7)); light.col = [g, g * 0.7, g * 0.36];
      if (p) { p.set(light.pos[0], light.pos[1], light.pos[2], light.w); c.set(...light.col); }
    },
    semantics() {
      const s = rocks.map((o, i) => box(o.type, `${o.type}-${i}`, tri3(o.p), 'none', o.type === 'gate-pebble' || o.type === 'gate-step' ? 'none' : 'solid'));
      V.forEach((c, i) => s.push({ ...box('window-glass', `glass-${i}`, c.poly.map((p) => [p[0] * WR, CY + p[1] * WR, GZ]), 'receive-gem', 'none'), filled: !!gem[i] }));
      s.push({ ...box('window-came', 'came', [[-WR, CY - WR, GZ], [WR, CY + WR, GZ]], 'none', 'none'), bars: cm.bars, joints: cm.joints });
      s.push(box('gate-door', 'door', [[-0.85, 0, -0.16], [0.85, GATE.doorH, -0.16]], 'tap', 'none'));
      const G = gr.geo.attributes, by = Array.from({ length: gr.tufts }, () => []); for (let i = 0; i < G.position.count; i++) by[G.aG.getZ(i)].push([G.position.getX(i), G.position.getY(i), G.position.getZ(i)]); by.forEach((p, i) => s.push(box('gate-grass', `gate-grass-${i}`, p, 'none', 'none')));
      return s;
    },
    dispose() {
      ctx.pipe.uncast(rock); if (rows >= 0) releaseRows(rows, feet.length); group.removeFromParent(); for (const m of [rock, came, glass, door, grass, winMesh]) { m.geometry.dispose(); m.material.dispose(); }
      if (U.tWin.value === rt.texture) { U.tWin.value = blank(); U.uWinS.value.set(1, 0, 0, 0); } rt.dispose(); if (U.uPtC.value[ptSlot]) U.uPtC.value[ptSlot].set(0, 0, 0);
    },
  };
}
