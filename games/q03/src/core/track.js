// 滑り台・小道・虹に共通の「線」。弧長で引ける位置と座標枠（進行 t・上 n・左 b）を返す。
import { v, clamp, lerp } from './m.js';

function catmull(p0, p1, p2, p3, t) {
  const d = (a, b) => Math.max(1e-4, Math.pow(v.dist(a, b), .5));
  const t0 = 0, t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3), u = lerp(t1, t2, t);
  const mix = (a, b, x, y) => { const k = (u - x) / (y - x); return v.lerp(a, b, k); };
  const A1 = mix(p0, p1, t0, t1), A2 = mix(p1, p2, t1, t2), A3 = mix(p2, p3, t2, t3);
  const B1 = mix(A1, A2, t0, t2), B2 = mix(A2, A3, t1, t3);
  return mix(B1, B2, t1, t2);
}

export class Track {
  constructor(points, { step = .08, bank = 0 } = {}) {
    const P = points, raw = [];
    const ext = [v.mad(P[0], v.sub(P[1], P[0]), -1), ...P, v.mad(P.at(-1), v.sub(P.at(-1), P.at(-2)), 1)];
    for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 40; k++) raw.push(catmull(ext[i], ext[i + 1], ext[i + 2], ext[i + 3], k / 40));
    raw.push(P.at(-1));
    const L = [0]; for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + v.dist(raw[i], raw[i - 1]));
    this.length = L.at(-1);
    const n = Math.ceil(this.length / step), pts = []; let j = 0;
    for (let i = 0; i <= n; i++) { const s = this.length * i / n; while (j < L.length - 2 && L[j + 1] < s) j++; pts.push(v.lerp(raw[j], raw[j + 1], clamp((s - L[j]) / (L[j + 1] - L[j] || 1)))); }
    this.n = n; this.p = pts; this.t = []; this.up = []; this.b = []; this.k = [];
    for (let i = 0; i <= n; i++) this.t.push(v.norm(v.sub(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)])));
    // 水平面での曲がり（左曲がりが正）
    for (let i = 0; i <= n; i++) { const a = this.t[Math.max(0, i - 3)], b = this.t[Math.min(n, i + 3)], ds = this.length / n * (Math.min(n, i + 3) - Math.max(0, i - 3)); this.k.push((a[2] * b[0] - a[0] * b[2]) / (ds || 1)); }
    const ks = this.k.map((_, i) => { let s = 0, w = 0; for (let o = -14; o <= 14; o++) { const g = Math.exp(-o * o / 90), m = clamp(i + o, 0, n); s += this.k[m] * g; w += g; } return s / w; }); this.k = ks;
    for (let i = 0; i <= n; i++) {
      const t = this.t[i]; let b = v.norm(v.cross([0, 1, 0], t)), u = v.cross(t, b);
      const a = clamp(ks[i] * bank, -.6, .6), c = Math.cos(a), s = Math.sin(a);
      // 内側へ傾ける
      const u2 = v.add(v.mul(u, c), v.mul(b, s)), b2 = v.sub(v.mul(b, c), v.mul(u, s));
      this.up.push(u2); this.b.push(b2);
    }
  }
  at(s) {
    const x = clamp(s / this.length) * this.n, i = Math.min(this.n - 1, Math.floor(x)), f = x - i, L = (a) => v.lerp(a[i], a[i + 1], f);
    const t = v.norm(L(this.t)), n0 = v.norm(L(this.up)), b = v.norm(v.cross(n0, t)), n = v.cross(t, b);
    return { p: L(this.p), t, n, b, k: lerp(this.k[i], this.k[i + 1], f) };
  }
}
