// 数学の土台：行列（逆Z）、四元数、乱数、雑音、スプライン。外部依存なし。node とブラウザの両方で動く。
export const TAU = Math.PI * 2;
export const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  mad: (a, b, s) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
};
// 列優先 4x4
export const M4 = {
  ident: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  // 逆Z・無限遠
  persp(fovy, aspect, near) { const f = 1 / Math.tan(fovy / 2); return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, 0, -1, 0, 0, near, 0]; },
  // 逆Zの正射影（z: near→1, far→0）
  ortho(l, r, b, t, n, f) { return [2 / (r - l), 0, 0, 0, 0, 2 / (t - b), 0, 0, 0, 0, 1 / (f - n), 0, -(r + l) / (r - l), -(t + b) / (t - b), f / (f - n), 1]; },
  lookAt(e, c, up = [0, 1, 0]) { const z = V.norm(V.sub(e, c)); let x = V.cross(up, z); if (V.len(x) < 1e-5) x = [1, 0, 0]; x = V.norm(x); const y = V.cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1]; },
  trs(p, q, s) { const [x, y, z, w] = q; const m = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0, 2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, p[0], p[1], p[2], 1]; for (let i = 0; i < 3; i++) { m[i] *= s[0]; m[4 + i] *= s[1]; m[8 + i] *= s[2]; } return m; },
  pt(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; },
  dir(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]]; },
  // 法線用（余因子行列）
  nrm(m, n) { const a = [m[0], m[1], m[2]], b = [m[4], m[5], m[6]], c = [m[8], m[9], m[10]]; const x = V.cross(b, c), y = V.cross(c, a), z = V.cross(a, b); return V.norm([x[0] * n[0] + y[0] * n[1] + z[0] * n[2], x[1] * n[0] + y[1] * n[1] + z[1] * n[2], x[2] * n[0] + y[2] * n[1] + z[2] * n[2]]); },
  inv(m) { const a = Float64Array.from(m), o = Float64Array.from(M4.ident()); for (let c = 0; c < 4; c++) { let p = c; for (let r = c; r < 4; r++) if (Math.abs(a[c * 4 + r]) > Math.abs(a[c * 4 + p])) p = r; for (let k = 0; k < 4; k++) { let t = a[k * 4 + c]; a[k * 4 + c] = a[k * 4 + p]; a[k * 4 + p] = t; t = o[k * 4 + c]; o[k * 4 + c] = o[k * 4 + p]; o[k * 4 + p] = t; } const d = a[c * 4 + c]; for (let k = 0; k < 4; k++) { a[k * 4 + c] /= d; o[k * 4 + c] /= d; } for (let r = 0; r < 4; r++) if (r !== c) { const f = a[c * 4 + r]; for (let k = 0; k < 4; k++) { a[k * 4 + r] -= f * a[k * 4 + c]; o[k * 4 + r] -= f * o[k * 4 + c]; } } } return Array.from(o); },
};
// 四元数 [x,y,z,w]
export const Q = {
  id: () => [0, 0, 0, 1],
  axis(a, t) { const s = Math.sin(t / 2), n = V.norm(a); return [n[0] * s, n[1] * s, n[2] * s, Math.cos(t / 2)]; },
  yaw: (t) => [0, Math.sin(t / 2), 0, Math.cos(t / 2)],
  mul(a, b) { return [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; },
  // 局所 +z を dir へ、局所 +y を up に近づける向き
  look(dir, up = [0, 1, 0]) { const z = V.norm(dir); let x = V.cross(up, z); if (V.len(x) < 1e-5) x = V.cross([1, 0, 0.01], z); x = V.norm(x); const y = V.cross(z, x), t = x[0] + y[1] + z[2]; let q; if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; } else if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; } else if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; } else { const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; } return Q.norm ? Q.norm(q) : q; },
  fromTo(a, b) { a = V.norm(a); b = V.norm(b); const d = V.dot(a, b); if (d < -0.99999) { let p = V.cross(a, [1, 0, 0]); if (V.len(p) < 1e-4) p = V.cross(a, [0, 0, 1]); return Q.axis(p, Math.PI); } const c = V.cross(a, b), q = [c[0], c[1], c[2], 1 + d], l = Math.hypot(...q); return q.map((v) => v / l); },
  rot(q, v) { const u = [q[0], q[1], q[2]], s = q[3], a = V.cross(u, v), b = V.cross(u, V.add(a, V.mul(v, s))); return V.add(v, V.mul(b, 2)); },
};
// 乱数（mulberry32）。rng() は [0,1)。補助を関数に付ける。
export function RNG(seed) {
  let s = (typeof seed === 'string' ? hashStr(seed) : seed) >>> 0;
  const f = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (a, b) => a + (b - a) * f();
  f.int = (a, b) => a + Math.floor(f() * (b - a + 1));
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.chance = (p) => f() < p;
  f.gauss = () => Math.sqrt(-2 * Math.log(1 - f() * 0.999999)) * Math.cos(TAU * f());
  f.fork = (k) => RNG((s ^ hashStr(String(k))) >>> 0);
  return f;
}
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function hash2(x, y, seed = 0) { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function vnoise(x, y, seed = 0) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j; const u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10); const a = hash2(i, j, seed), b = hash2(i + 1, j, seed), c = hash2(i, j + 1, seed), d = hash2(i + 1, j + 1, seed); return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1; }
export function fbm(x, y, oct = 5, seed = 0, gain = 0.5, lac = 2.03) { let a = 1, s = 0, n = 0; for (let k = 0; k < oct; k++) { s += a * vnoise(x, y, seed + k * 17); n += a; a *= gain; const nx = x * lac * 0.8 - y * lac * 0.6, ny = x * lac * 0.6 + y * lac * 0.8; x = nx + 13.7; y = ny - 7.1; } return s / n; }
export function ridged(x, y, oct = 5, seed = 0) { let a = 1, s = 0, n = 0; for (let k = 0; k < oct; k++) { const v = 1 - Math.abs(vnoise(x, y, seed + k * 31)); s += a * v * v; n += a; a *= 0.5; const nx = x * 1.62 - y * 1.21, ny = x * 1.21 + y * 1.62; x = nx + 5.2; y = ny + 1.3; } return s / n; }
// Catmull-Rom（2D/3D 兼用）。pts を n 分割で補間して返す。
export function spline(pts, perSeg = 8, closed = false) {
  const n = pts.length, out = [], g = (i) => closed ? pts[((i % n) + n) % n] : pts[clamp(i, 0, n - 1)], segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) for (let k = 0; k < perSeg; k++) { const t = k / perSeg, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); out.push(b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t))); }
  if (!closed) out.push(pts[n - 1].slice()); return out;
}
