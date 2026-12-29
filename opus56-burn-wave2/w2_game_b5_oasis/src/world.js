// 世界の高さと地図。足もと・カメラ・水・描画が同じ表を引く。x=東, y=上, z=南（m）。泉の中心が原点、満水の水面が y=0
import { clamp, lerp, sstep } from './base/math.js'; import { view } from './gl.js';
export const W = { near: null, mid: null, far: null, surf: null, walk: null, pool: -9 };
const bil = (T, x, z) => { const u = clamp(x / T.c + T.o, 0, T.N - 1.001), v = clamp(z / T.c + T.o, 0, T.N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * T.N + i, h = T.h; return (h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + T.N] * (1 - a) + h[k + T.N + 1] * a) * b; };
const inside = (T, x, z) => { const e = (T.N / 2 - 1) * T.c - Math.max(Math.abs(x), Math.abs(z)); return e; };
// 細かい層ほど上に重ね、縁で下の層へ溶かす（描画の頂点シェーダと同じ式）
export const wNear = (x, z) => (W.near ? sstep(0, 14, inside(W.near, x, z)) : 0), wMid = (x, z) => (W.mid ? sstep(0, 300, inside(W.mid, x, z)) : 0);
W.H = (x, z) => { if (!W.near) return W.fb(x, z); if (!W.far) return bil(W.near, x, z); const a = wNear(x, z); if (a >= 1) return bil(W.near, x, z); const b = wMid(x, z), m = b > 0 ? bil(W.mid, x, z) : 0, f = b < 1 ? bil(W.far, x, z) : 0, q = lerp(f, m, b); return a > 0 ? lerp(q, bil(W.near, x, z), a) : q; };
// 歩ける面（石段・桟橋・床を含む）
W.S = (x, z) => (W.surf && inside(W.surf, x, z) > 0.5 ? Math.max(bil(W.surf, x, z), -9) : W.H(x, z));
// 滑らかな面と傾き：[高さ, d/dx, d/dz]
const E = 0.14; W.Sn = (x, z) => { const a = W.S(x - E, z), b = W.S(x + E, z), c = W.S(x, z - E), d = W.S(x, z + E); return [(a + b + c + d) * 0.25, (b - a) / (2 * E), (d - c) / (2 * E)]; };
W.fb = (x, z) => { const y = -z, a = Math.hypot(x, y) - 34, b = 29 - Math.hypot(x, y - 12.5), h = clamp(0.5 + 0.5 * (a - b) / 4, 0, 1), d = b * (1 - h) + a * h + 4 * h * (1 - h); return d < 0 ? Math.max(-2.6, d * 0.32) : Math.min(1.2 + 0.4 * Math.sin(x * 0.1) + d * 0.02, d * 0.16); };
W.poolD = (x, z) => W.pool - W.H(x, z);
export function openGround(P) { const m = P.meta, mk = (t) => { const q = view(P, t.d), h = new Float32Array(q.length), N = t.N; let p = 0; for (let j = 0; j < N; j++) { let a = j ? q0[(j - 1) * N] : 0; for (let i = 0; i < N; i++) { const k = j * N + i; a = (a + q[k]) & 65535; q0[k] = a; h[k] = t.lo + a * t.s; } } void p; return { N, c: t.c, o: N / 2, h }; }; let q0; for (const k of ['near', 'mid', 'far', 'surf']) if (m[k]) { q0 = new Uint16Array(m[k].N * m[k].N); W[k] = mk(m[k]); W[k].c = m[k].c; } if (m.walk) W.walk = { N: m.walk.N, c: m.walk.c, o: m.walk.N / 2, d: view(P, m.walk.d).slice() }; W.meta = m; return W; }
// 姫の計算は大人寸法で行い、0.80 倍で世界に置く
export const PS = 0.80; export const PW = { H: (x, z) => W.S(x * PS, z * PS) / PS, Hn: (x, z) => { const q = W.Sn(x * PS, z * PS); q[0] /= PS; return q; }, N: (x, z) => { const q = W.Sn(x * PS, z * PS), l = Math.hypot(q[1], 1, q[2]); return [-q[1] / l, 1 / l, -q[2] / l]; } };
