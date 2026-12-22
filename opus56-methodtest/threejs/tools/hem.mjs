// 裾上げ: スカートの各列を「初めて床に触れる位置」で裁ち、上の布を列方向に取り直す(後ろだけ引き裾を残す)
import { readPack, writePack } from './lib/pack.mjs';
const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
export function hemSkirt(m, W, { y0 = .013, front = -.002, train = .085 } = {}) {
  const A = m.attrs, H = A.uv.a.length / 2 / W, p = A.pos.a; const S = new Float64Array(W * H), cut = new Float64Array(W);
  for (let i = 0; i < W; i++) { let s = 0, c = -1; for (let j = 1; j < H; j++) { const a = (j * W + i) * 3, b = a - W * 3; const d = Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]); s += d; S[j * W + i] = s; if (c < 0 && p[a + 1] < y0) { const t = (p[b + 1] - y0) / Math.max(1e-6, p[b + 1] - p[a + 1]); c = s - d + d * t; } } if (c < 0) c = s; const e = ((H - 1) * W + i) * 3; const th = Math.abs(Math.atan2(p[e], p[e + 2])) * 57.3; cut[i] = Math.min(s, c + front + (train - front) * ss(125, 172, th)); }
  const n = W - 1, at = (F, i) => F[(i % n + n) % n]; let f = Float64Array.from({ length: W }, (_, i) => { let v = 9; for (let k = -5; k <= 5; k++) v = Math.min(v, at(cut, i + k)); return v; }); { const g = new Float64Array(W); for (let i = 0; i < W; i++) { let q = 0, w = 0; for (let k = -24; k <= 24; k++) { const e = Math.exp(-k * k / 160); q += at(f, i + k) * e; w += e; } g[i] = q / w; } f = g; }
  const out = {}; for (const k of ['pos', 'nor', 'tang', 'uv']) out[k] = new Float32Array(A[k].a.length); let ymax = 0;
  for (let i = 0; i < W; i++) { let q = 0; for (let j = 0; j < H; j++) { const s = f[i] * j / (H - 1); while (q < H - 2 && S[(q + 1) * W + i] < s) q++; const s0 = S[q * W + i], s1 = S[(q + 1) * W + i], t = Math.min(1, Math.max(0, (s - s0) / Math.max(1e-9, s1 - s0))); for (const k of ['pos', 'nor', 'tang', 'uv']) { const c = A[k].n; for (let d = 0; d < c; d++) out[k][(j * W + i) * c + d] = A[k].a[(q * W + i) * c + d] * (1 - t) + A[k].a[((q + 1) * W + i) * c + d] * t; } if (j === H - 1) ymax = Math.max(ymax, out.pos[(j * W + i) * 3 + 1]); } }
  for (const k in out) A[k].a = out[k]; console.log('hem cut', Math.min(...f).toFixed(3), Math.max(...f).toFixed(3), 'hem y max', ymax.toFixed(3));
}
