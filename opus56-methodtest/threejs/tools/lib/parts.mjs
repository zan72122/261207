// 彫刻の共通部品: 角丸の箱、組紐の透かし、迫持の輪
import { gothic, vn2 } from './site.mjs';
const cr = (P, t) => { const n = P.length - 1, f = Math.min(n - 1e-6, t * n), i = Math.floor(f), u = f - i; const g = (k) => P[Math.max(0, Math.min(n, k))]; return P[0].map((_, c) => { const a = g(i - 1)[c], b = g(i)[c], d = g(i + 1)[c], e = g(i + 2)[c]; return b + .5 * u * (d - a + u * (2 * a - 5 * b + 4 * d - e + u * (3 * (b - d) + e - a))); }); };
export const box = (S, c, h, r = .012, o = {}) => S.fn(c, Math.hypot(...h) + .01, (x, y, z) => { const a = Math.abs(x - c[0]) - h[0] + r, b = Math.abs(y - c[1]) - h[1] + r, d = Math.abs(z - c[2]) - h[2] + r; return Math.min(Math.max(a, b, d), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(d, 0)) - r; }, { k: .010, ...o });
export const outline = (o, off, a, b, z, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const p = gothic(o, i / n, off); return [p[0], p[1], z, a, b]; });
export const ribbon = (S, P, w, t, o = {}) => { const n = o.n ?? 90; const nd = []; for (let i = 0; i <= n; i++) { const p = cr(P, i / n); nd.push([p[0], p[1], p[2], w, t]); } S.tube(nd, { k: o.k ?? .008, sub: 1 }); };
// 組紐: 輪を作って交差する帯 + 内側で交わる2本。s=縮尺, y0=下端からの持ち上げ
export function knot(S, { sx = 1, sy = 1, y = 0, z = .05, w = .052, t = .05, d = .042 } = {}) {
  const T = (L) => L.map(([a, b, c]) => [a * sx, y + b * sy, z + c * d]);
  const H = [[-.62, .30, 0], [-.625, .85, 0], [-.61, 1.35, 0], [-.55, 1.78, .3], [-.38, 2.10, -.6], [-.14, 2.33, .9], [.13, 2.50, .9], [.235, 2.69, 0], [.14, 2.87, 0], [0, 2.92, 0]]; const M = H.slice(0, -1).reverse().map(([a, b, c]) => [-a, b, c === .9 ? -.9 : c === -.6 ? .8 : c]); ribbon(S, T([...H, ...M]), w, t, { n: 150 });
  for (const s of [1, -1]) ribbon(S, T([[-.36, .30, 0], [-.44, .72, 0], [-.45, 1.12, 0], [-.34, 1.50, 0], [-.12, 1.80, .8 * s], [.13, 2.02, .8 * s], [.33, 2.22, -.7], [.52, 2.42, .6], [.60, 2.60, -.4]].map(([a, b, c]) => [a * s, b, c])), w * .84, t * .9, { n: 90 });
  for (const s of [1, -1]) ribbon(S, T([[-.12, 1.80, 0], [-.10, 1.60, 0], [-.18, 1.42, 0], [-.27, 1.46, 0], [-.25, 1.58, 0], [-.19, 1.57, 0]].map(([a, b, c]) => [a * s, b, c])), w * .5, t * .7, { n: 40 });
}
export const chip = (x, y, z, f, s) => vn2(x * f + z * f * .73, y * f - z * f * .41, s);
