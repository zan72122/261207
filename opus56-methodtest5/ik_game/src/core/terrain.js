// 簡略化した地形：0.5m升の高さの表が1枚だけ。描く地面・足が踏む地面・指が指す地面が、同じ三角形を読む。
// 足を置く高さは表を1回引くだけ（ノイズ計算も障害物の探索もしない）。岩や木は踏まずに、よける。
const fract = x => x - Math.floor(x), sm = t => t * t * t * (t * (t * 6 - 15) + 10);
export const hash2 = (x, y) => fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453123);
export function vnoise(x, y) { const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), v = sm(y - j), a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
export const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const CELL = .5, GN = 152, X0 = -GN * CELL / 2, EDGE = 21.5, WATER = -.20, HILL = [0, -14.2];
// 小川の中心線 x(z)（東側を南北に流れる）
export const streamX = z => 11.2 + 1.5 * Math.sin(z * .20 + .5) + .5 * Math.sin(z * .47);
export const streamD = (x, z) => Math.abs(x - streamX(z)) * .94;
function shape(x, z) {
  let h = (vnoise(x * .085 + 3.1, z * .085 + 7.7) - .5) * .95 + (vnoise(x * .24 + 11.3, z * .24 + 1.9) - .5) * .22;
  const d = Math.hypot(x - HILL[0], z - HILL[1]); h = lerp(h, 1.15, ss(9.5, 2.6, d) * .96);                        // 北の丘
  h *= ss(1.2, 5.5, Math.hypot(x, z - 1)) * .8 + .2;                                                                  // まんなかの広場は平ら
  const s = streamD(x, z); h = lerp(-.02, h, ss(1.6, 5.2, s)); h -= .40 * ss(1.55, .55, s);                          // 小川
  const e = Math.hypot(x, z); h += ss(23, 34, e) * 1.6;                                                               // 端は木立の土手で高くなる
  return h;
}
export const H = new Float32Array((GN + 1) * (GN + 1)), NX = new Float32Array(H.length), NZ = new Float32Array(H.length);
for (let j = 0; j <= GN; j++) for (let i = 0; i <= GN; i++) H[j * (GN + 1) + i] = shape(X0 + i * CELL, X0 + j * CELL);
for (let j = 0; j <= GN; j++) for (let i = 0; i <= GN; i++) { const w = GN + 1, a = Math.max(0, i - 1), b = Math.min(GN, i + 1), c = Math.max(0, j - 1), d = Math.min(GN, j + 1), k = j * w + i; NX[k] = -(H[j * w + b] - H[j * w + a]) / ((b - a) * CELL); NZ[k] = -(H[d * w + i] - H[c * w + i]) / ((d - c) * CELL); }
export function groundH(x, z) {
  let u = (x - X0) / CELL, v = (z - X0) / CELL; u = u < 0 ? 0 : u > GN - .001 ? GN - .001 : u; v = v < 0 ? 0 : v > GN - .001 ? GN - .001 : v;
  const i = u | 0, j = v | 0, k = j * (GN + 1) + i, a = H[k], c = H[k + GN + 2]; u -= i; v -= j;
  if (u > v) { const b = H[k + 1]; return a + (b - a) * u + (c - b) * v; } const d = H[k + GN + 1]; return a + (d - a) * v + (c - d) * u;
}
export function groundN(x, z, o = [0, 1, 0]) {
  let u = (x - X0) / CELL, v = (z - X0) / CELL; u = clamp(u, 0, GN - .001); v = clamp(v, 0, GN - .001); const i = u | 0, j = v | 0, k = j * (GN + 1) + i, w = GN + 1; u -= i; v -= j;
  const g = A => (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + w] * (1 - u) + A[k + w + 1] * u) * v, nx = g(NX), nz = g(NZ), l = Math.hypot(nx, 1, nz); o[0] = nx / l; o[1] = 1 / l; o[2] = nz / l; return o;
}
// 指の光線と地面の交点（表の上を歩く）
export function rayGround(o, d, max = 60) { let t = 0, p = o[1] - groundH(o[0], o[2]); if (d[1] > -.015) return null; for (let i = 0; i < 160; i++) { const s = Math.max(.06, p * .55); t += s; if (t > max) return null; const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t, q = y - groundH(x, z); if (q < 0) { let a = t - s, b = t; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; o[1] + d[1] * m - groundH(o[0] + d[0] * m, o[2] + d[2] * m) < 0 ? b = m : a = m; } return [o[0] + d[0] * b, 0, o[2] + d[2] * b, b]; } p = q; } return null; }
