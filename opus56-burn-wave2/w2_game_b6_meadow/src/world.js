// 世界の高さと地図。遊びの計算（足もと・カメラ）と描画が同じ関数を引く
import { clamp, lerp } from './base/math.js'; import { MeshoptDecoder as MD } from 'meshoptimizer/decoder'; import { openPack, view } from './gl.js';
export const W = { meta: null, H: null };
export async function loadWorld(u8) {
  await MD.ready; const P = openPack(u8), m = P.meta; W.P = P; W.meta = m;
  const nr = m.near, G = new Float32Array(nr.N * nr.N), q = view(P, nr.d); for (let i = 0; i < G.length; i++) G[i] = q[i] / nr.k + nr.y0; W.G = G;
  const N = nr.N, c = nr.c, h0 = (N - 1) / 2;
  // 二次Bスプライン：格子の角を立てず、法線まで滑らか
  const o = [0, 0, 0]; W.Hn = (x, z) => { const u = clamp(x / c + h0, 1, N - 2.001), v = clamp(z / c + h0, 1, N - 2.001), i = Math.round(u), j = Math.round(v), a = u - i, b = v - j; const x0 = 0.5 * (0.5 - a) * (0.5 - a), x1 = 0.75 - a * a, x2 = 0.5 * (0.5 + a) * (0.5 + a), z0 = 0.5 * (0.5 - b) * (0.5 - b), z1 = 0.75 - b * b, z2 = 0.5 * (0.5 + b) * (0.5 + b); const k = j * N + i, r0 = k - N, r2 = k + N; const A = G[r0 - 1] * x0 + G[r0] * x1 + G[r0 + 1] * x2, B = G[k - 1] * x0 + G[k] * x1 + G[k + 1] * x2, C = G[r2 - 1] * x0 + G[r2] * x1 + G[r2 + 1] * x2; const d = (p) => (G[p - 1] * (a - 0.5) - 2 * a * G[p] + G[p + 1] * (a + 0.5)); o[0] = A * z0 + B * z1 + C * z2; o[1] = (d(r0) * z0 + d(k) * z1 + d(r2) * z2) / c; o[2] = (A * (b - 0.5) - 2 * b * B + C * (b + 0.5)) / c; return o; };
  // 遠くは同心円の網から引く
  const f = m.far, S = f.seg, R = f.R, d = view(P, f.d), F = new Uint16Array(d.length); for (let j = 0; j < R.length; j++) for (let i = 0; i < S; i++) F[j * S + i] = (d[j * S + i] + (i ? F[j * S + i - 1] : j ? F[(j - 1) * S] : 0)) & 65535; const FH = (W.FH = new Float32Array(F.length)); for (let i = 0; i < F.length; i++) FH[i] = F[i] / f.k + f.y0;
  W.H = (x, z) => { const r = Math.hypot(x, z); if (r < 150) return W.Hn(x, z)[0]; let a = 0, b = R.length - 1; while (b - a > 1) { const k = (a + b) >> 1; if (R[k] <= r) a = k; else b = k; } const t = clamp((r - R[a]) / (R[b] - R[a]), 0, 1), u = ((Math.atan2(z, x) / (Math.PI * 2) + 1) % 1) * S, i = Math.floor(u) % S, i1 = (i + 1) % S, g = u - Math.floor(u); return lerp(lerp(FH[a * S + i], FH[a * S + i1], g), lerp(FH[b * S + i], FH[b * S + i1], g), t); };
  W.N = (x, z) => { const q = W.Hn(x, z), l = Math.hypot(q[1], 1, q[2]); return [-q[1] / l, 1 / l, -q[2] / l]; };
  const g = m.gmap, ga = view(P, g.pl[0]), gb = view(P, g.pl[1]), gd = view(P, g.pl[2]); W.gm = { N: g.N, c: g.c, ga, gb, gd };
  const samp = (A, x, z) => { const u = clamp(x / g.c + g.N / 2 - 0.5, 0, g.N - 1.001), v = clamp(z / g.c + g.N / 2 - 0.5, 0, g.N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * g.N + i; return lerp(lerp(A[k], A[k + 1], a), lerp(A[k + g.N], A[k + g.N + 1], a), b); };
  W.path = (x, z) => samp(ga, x, z) / 25 - 1; W.field = (x, z) => samp(gb, x, z) / 20 - 6; W.fid = (x, z) => gd[clamp(Math.round(z / g.c + g.N / 2 - 0.5), 0, g.N - 1) * g.N + clamp(Math.round(x / g.c + g.N / 2 - 0.5), 0, g.N - 1)];
  return W;
}
// meshopt で縮めた網を戻す
export function mesh16(P, s) { const v = new Uint8Array(s.nv * 16), i = new Uint32Array(s.ni); MD.decodeVertexBuffer(v, s.nv, 16, view(P, s.v)); MD.decodeIndexBuffer(new Uint8Array(i.buffer), s.ni, 4, view(P, s.i)); return { v, i: s.nv <= 65535 ? new Uint16Array(i) : i, c: s.c, h: s.h, n: s.ni, nv: s.nv }; }
