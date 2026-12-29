// 小さなSDFモデラー：滑らかにつないだ形をメッシュ化し、陰り(AO)と色を頂点に焼き込む
export const V = (x, y, z) => [x, y, z];
export const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
export const mix = (a, b, t) => a + (b - a) * t;
export const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const ss = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const sphere = (p, c, r) => len(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;
export const ell = (p, c, r) => {
  const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2];
  const k0 = len(x / r[0], y / r[1], z / r[2]);
  const k1 = len(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return k1 < 1e-6 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
export const cap = (p, a, b, ra, rb = ra) => {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2];
  const px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
  const t = cl((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz));
  return len(px - bx * t, py - by * t, pz - bz * t) - mix(ra, rb, t);
};
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const rotX = (p, a, c = [0, 0, 0]) => { const s = Math.sin(a), k = Math.cos(a), y = p[1] - c[1], z = p[2] - c[2]; return [p[0], c[1] + y * k - z * s, c[2] + y * s + z * k]; };
export const rotZ = (p, a, c = [0, 0, 0]) => { const s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k, p[2]]; };
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 ^ 0x5bd1e995); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const noise = (x, y, z) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const f = (t) => t * t * (3 - 2 * t); const u = f(x - xi), v = f(y - yi), w = f(z - zi);
  const g = (a, b, c) => h3(xi + a, yi + b, zi + c);
  return mix(mix(mix(g(0, 0, 0), g(1, 0, 0), u), mix(g(0, 1, 0), g(1, 1, 0), u), v), mix(mix(g(0, 0, 1), g(1, 0, 1), u), mix(g(0, 1, 1), g(1, 1, 1), u), v), w) * 2 - 1;
};
export const fbm = (x, y, z, o = 3) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s; };
export const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
export const cmix = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

const grad = (f, p, e) => {
  const x = f([p[0] + e, p[1], p[2]]) - f([p[0] - e, p[1], p[2]]);
  const y = f([p[0], p[1] + e, p[2]]) - f([p[0], p[1] - e, p[2]]);
  const z = f([p[0], p[1], p[2] + e]) - f([p[0], p[1], p[2] - e]);
  const l = len(x, y, z) || 1; return [x / l, y / l, z / l, l / (2 * e)];
};

// f: 距離関数 / col(p,n)->[r,g,b] / fur(p,n)->0..1 / box: [min,max] / h: 格子の細かさ
export function mesh({ f, col, fur = () => 0, min, max, h, ao = 0.5, ground = false }) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / h) + 1);
  const at = (i, j, k) => i + n[0] * (j + n[1] * k);
  const g = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++)
    g[at(i, j, k)] = f([min[0] + i * h, min[1] + j * h, min[2] + k * h]);
  const id = new Int32Array(g.length).fill(-1), P = [];
  const C = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const v = C.map((c) => g[at(i + c[0], j + c[1], k + c[2])]);
    let s = [0, 0, 0], m = 0;
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) {
      const t = v[a] / (v[a] - v[b]); m++;
      for (let q = 0; q < 3; q++) s[q] += mix(C[a][q], C[b][q], t);
    }
    if (!m) continue;
    let p = [min[0] + (i + s[0] / m) * h, min[1] + (j + s[1] / m) * h, min[2] + (k + s[2] / m) * h];
    for (let q = 0; q < 4; q++) { const G = grad(f, p, h * 0.2), d = f(p) / Math.max(G[3], 0.5); p = [p[0] - G[0] * d, p[1] - G[1] * d, p[2] - G[2] * d]; }
    id[at(i, j, k)] = P.length; P.push(p);
  }
  const I = [];
  const quad = (a, b, c, d, flip) => {
    if (a < 0 || b < 0 || c < 0 || d < 0) return;
    const D = (u, v) => (P[u][0] - P[v][0]) ** 2 + (P[u][1] - P[v][1]) ** 2 + (P[u][2] - P[v][2]) ** 2;
    const t = D(a, c) < D(b, d) ? [a, b, c, a, c, d] : [a, b, d, b, c, d];
    for (let q = 0; q < 6; q += 3) flip ? I.push(t[q], t[q + 2], t[q + 1]) : I.push(t[q], t[q + 1], t[q + 2]);
  };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const a = g[at(i, j, k)] < 0;
    if (a !== g[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !a);
    if (a !== g[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !a);
    if (a !== g[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !a);
  }
  // 陰り：法線側の半球へ何本か飛ばして、周りの形にどれだけふさがれているかを見る
  const dirs = []; for (let i = 0; i < 40; i++) { const y = 1 - (i + 0.5) / 20, r = Math.sqrt(1 - y * y), a = i * 2.39996; dirs.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  const N = [], COL = [], AO = [], FUR = [];
  for (const p of P) {
    const G = grad(f, p, h * 0.35), nn = [G[0], G[1], G[2]]; N.push(nn);
    let occ = 0, w = 0;
    for (const d of dirs) {
      const c = d[0] * nn[0] + d[1] * nn[1] + d[2] * nn[2]; if (c < 0.1) continue; w += c;
      let o = 0;
      for (const t of [0.12, 0.3, 0.6, 1]) {
        const s = t * ao, q = [p[0] + nn[0] * h * 0.3 + d[0] * s, p[1] + nn[1] * h * 0.3 + d[1] * s, p[2] + nn[2] * h * 0.3 + d[2] * s];
        let v = f(q); if (ground) v = Math.min(v, q[1]);
        o = Math.max(o, (1 - t * 0.6) * cl(0.6 - v / (s * 0.9)));
      }
      occ += c * o;
    }
    AO.push(cl(1 - occ / w)); COL.push(col(p, nn)); FUR.push(cl(fur(p, nn)));
  }
  return { P, N, COL, AO, FUR, I };
}

// 差分をとって1文字ずつの文字列にする（配信時の gzip がよく効く）
const A = []; for (let c = 35; c < 127; c++) if (c !== 92) A.push(String.fromCharCode(c)); // 91文字
const enc = (vals) => { let s = ''; for (const v of vals) { const z = v >= 0 ? v * 2 : -v * 2 - 1; if (z < 70) s += A[z]; else if (z < 70 + 20 * 91) { const q = z - 70; s += A[70 + ((q / 91) | 0)] + A[q % 91]; } else { const q = z; s += A[90] + A[(q / 8281) | 0] + A[((q / 91) | 0) % 91] + A[q % 91]; } } return s; };
export function pack(m) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of m.P) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
  const S = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 1600;
  const D = (arr) => { let q = 0; return enc(arr.map((v) => { const d = v - q; q = v; return d; })); };
  // 三角形の並びを番号順にして差分を小さくする
  const T = []; for (let i = 0; i < m.I.length; i += 3) { let t = [m.I[i], m.I[i + 1], m.I[i + 2]]; while (t[0] !== Math.min(...t)) t = [t[1], t[2], t[0]]; T.push(t); }
  T.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const ix = []; let l = 0; for (const t of T) { ix.push(t[0] - l, t[1] - t[0], t[2] - t[0]); l = t[0]; }
  const r = (x) => +x.toFixed(4);
  return { n: m.P.length, t: m.I.length, s: +S.toPrecision(5), o: lo.map(r),
    p: [0, 1, 2].map((i) => D(m.P.map((p) => Math.round((p[i] - lo[i]) / S)))),
    c: [0, 1, 2].map((i) => D(m.COL.map((c) => cl(Math.round(c[i] / 3), 0, 85)))),
    a: D(m.AO.map((a) => Math.round(a * 40))), f: D(m.FUR.map((a) => Math.round(a * 20))), i: enc(ix) };
}
