// 丘を下る道の土の段。ひと続きの段ごとに、実際の地面へ合わせて1つの形を作る。
// いちばん上の踏み面は地面の高さから始め、側面は土と草の肩で地面へなだらかに落とす（第2回監査 A-26）
import { ID, along } from './lib.js';
import { Q, RNG, TAU, clamp, lerp, sstep, vnoise } from '../../../core/math.js';
import { CONST } from '../../../core/palette.js';
const W = 1.0, ST = 0.1;
export function hillStairs(c, path) {
  const F = along(path, ST), at = (p, s) => { const q = F[clamp(Math.round(p), 0, F.length - 1)]; return [q[0] + Math.cos(q[2]) * s, q[1] - Math.sin(q[2]) * s]; }, g = (p, s) => c.h(...at(p, s)), H = F.map(([x, z]) => c.h(x, z));
  // 勾配のある所を踏み面へ切る。3段に満たない切れ端は坂のままにする
  const flights = []; let cur = null, i = 30; while (i < F.length - 40) { const k = (H[i] - H[Math.min(F.length - 1, i + 12)]) / 1.2; if (k < 0.16) { cur = null; i += 3; continue; } const n = Math.round(clamp(0.27 / k, 0.72, 1.45) / ST), j = Math.min(F.length - 1, i + n); if (!cur) flights.push((cur = [])); cur.push({ i, j }); i = j; }
  const L = flights.filter((f) => f.length > 2), S = F.map(() => null);
  L.forEach((T, k) => {
    T.forEach((t, n) => { const m = Math.max(g(t.i, -W), g(t.i, -W / 2), g(t.i, W / 2), g(t.i, W)); t.y = Math.max(H[t.i], H[t.j]) + 0.015 + 0.5 * Math.max(0, m - H[t.i]); if (n) t.y = Math.min(t.y, T[n - 1].y - 0.10); const [x0, z0] = F[t.i], [x1, z1] = F[t.j]; t.D = Math.hypot(x1 - x0, z1 - z0); t.yaw = Math.atan2(x1 - x0, z1 - z0); });
    const first = T[0], last = T[T.length - 1], ramp = (p, s) => { const t = clamp((p - first.i) / (first.j - first.i), 0, 1); return lerp(g(p, s) - 0.02, first.y, sstep(0, 0.75, t)); };
    // 肩の高さ：踏み面の中ほどを結ぶ線
    const line = (p, s) => { if (p >= last.j) return lerp((last.y + g(last.j, s)) / 2, g(p, s) - 0.05, clamp((p - last.j) / 5, 0, 1)); const n = Math.max(0, T.findIndex((t) => p < t.j)), t = T[n], q = clamp((p - t.i) / (t.j - t.i), 0, 1), a = n ? (T[n - 1].y + t.y) / 2 : t.y, b = n + 1 < T.length ? (t.y + T[n + 1].y) / 2 : (t.y + g(t.j, s)) / 2, y = lerp(a, b, q) - 0.02; return n ? y : Math.min(y, ramp(p, s)); };
    const out = (p, s) => 1.12 + clamp(1.5 * (line(p, s) - g(p, s * 1.4)) + 0.28, 0.28, 0.95), fade = (p) => sstep(first.i, first.i + 9, p) * (1 - clamp((p - last.j) / 5, 0, 1)), rib = (p, s, o) => { const e = out(p, s), k = fade(p), y = line(p, s) - 0.035 * (1 - k), h = 0.035 * k; return o <= 1.12 ? y + h * sstep(0.97, 1.12, o) : lerp(y + h, g(p, s * e) - 0.07, sstep(1.12, e, o) * 0.6 + 0.4 * clamp((o - 1.12) / (e - 1.12), 0, 1)); };
    for (let p = first.i; p <= Math.min(F.length - 1, last.j + 5); p++) S[p] = rib;
    const O = [F[(first.i + last.j) >> 1][0], 0, F[(first.i + last.j) >> 1][1]]; O[1] = c.h(O[0], O[2]); const loc = (x, y, z) => [x - O[0], y - O[1], z - O[2]];
    c.kit.define(ID + 'hillstairs' + k, (m, d) => {
      const r = RNG(740 + k), [, S1, S2] = CONST.SOIL, EARTH = [0.572, 0.060, 60];
      T.forEach((t, n) => {
        const [x0, z0] = F[t.i], ce = Math.cos(t.yaw), se = Math.sin(t.yaw), P = (x, y, z) => loc(x0 + ce * x + se * z, y, z0 - se * x + ce * z), low = n + 1 < T.length ? T[n + 1].y - 0.06 : Math.min(g(t.j, -W), H[t.j], g(t.j, W)) - 0.12, D = t.D, b0 = n ? -0.16 : 0;
        const top = (x, z) => { const q = clamp(z / D, 0, 1); let y = t.y; if (!n) { const w = [x0 + ce * x + se * z, z0 - se * x + ce * z]; y = lerp(c.h(...w) - 0.02, t.y, sstep(0, 0.75, q)); } return y + (d ? 0.012 * vnoise(x * 4 + n * 3, z * 5, 3) + 0.006 * vnoise(x * 13, z * 13 + n, 5) : 0); };
        m.set({ mat: 'plain', color: EARTH, ao: 1, tint: 0 }); const nu = [n ? 1 : 2, 4, 10][d], nv = [n ? 1 : 2, n ? 2 : 5, n ? 5 : 11][d]; m.grid(nu, nv, (u, v) => { const x = (0.5 - u) * 2 * W, z = lerp(b0, D - 0.03, v); return P(x, top(x, z), z); });
        m.set({ color: S1, ao: 0.92 }); m.face([P(-W, low, D - 0.03), P(W, low, D - 0.03), P(W, t.y, D - 0.03), P(-W, t.y, D - 0.03)]); if (d) for (const s of [-1, 1]) { const A = P(s * W, top(s * W, 0) - 0.4, 0), B = P(s * W, low, D - 0.03), C = P(s * W, t.y, D - 0.03), E = P(s * W, top(s * W, 0), 0); m.face(s > 0 ? [B, A, E, C] : [A, B, C, E]); }
        m.set({ ao: 1 }); if (d) for (let e = 0; e < d * 3; e++) { m.set({ mat: 'plain', color: [S2[0] + (r() - 0.5) * 0.12, 0.028, 74 + r() * 16] }); const x = r.range(-0.85, 0.85), z = r.range(n ? 0.08 : D * 0.6, D - 0.2); m.in(...P(x, t.y + 0.003, z), { yaw: r() * TAU }, () => m.blob([r.range(0.025, 0.06), 0.02, r.range(0.02, 0.045)], d * 3, d + 1, 0.2, e, 2)); }
        if (d) for (let e = 0; e < [0, 5, 16][d]; e++) { const x = r.range(-0.95, 0.95), z = r.range(n ? 0.03 : D * 0.35, D - 0.18), R = r.range(0.018, 0.045), a0 = r() * TAU, k = r.range(0.5, 0.9), y = top(x, z) + 0.007; m.set({ mat: 'plain', color: [0.66 + r() * 0.12, 0.034, 66 + r() * 16] }); m.face([0, 1, 2, 3, 4].map((q) => { const a = a0 - (q / 5) * TAU; return P(x + Math.cos(a) * R, y, z + Math.sin(a) * R * k); })); }
        // 縁の丸太と、手前の留め杭
        m.in(...P(0, 0, 0), { yaw: t.yaw }, () => { const y = t.y - 0.045, z = D - 0.05, R = r.range(0.105, 0.122); m.set({ mat: 'bark', color: [0.58 + (r() - 0.5) * 0.06, 0.066, 56 + (r() - 0.5) * 8] }); m.in(-W - 0.12, y, z, { rz: -Math.PI / 2 }, () => m.cyl(R, R * 0.93, 2 * W + 0.24, [4, 6, 10][d], { cap: false })); m.set({ mat: 'wood', color: [0.80, 0.065, 72] }); if (d) for (const s of [-1, 1]) m.in(s * (W + 0.12), y, z, { rz: -Math.PI / 2 }, () => m.disc(R * (s > 0 ? 0.93 : 1), 0, [4, 6, 10][d], s)); if (d) for (const s of [-0.7, 0.7]) { m.set({ mat: 'wood', color: [0.50 + (r() - 0.5) * 0.06, 0.058, 50] }); m.in(s, t.y - 0.62, z + 0.14, {}, () => m.cyl(0.04, 0.036, 0.68, d + 3)); } });
      });
      // 両側の肩：内側は土、外側は草の色へ
      const p0 = first.i, p1 = Math.min(F.length - 1, last.j + 5), nl = Math.max(3, Math.round((p1 - p0) / [14, 7, 3.5][d])); for (const s of [-1, 1]) for (const [q0, q1, col, nq] of [[0, 0.42, EARTH, [1, 2, 3][d]], [0.42, 1, [0.50, 0.085, 118], [1, 2, 4][d]]]) { m.set({ mat: 'plain', color: col, ao: 0.96 }); m.grid(nl, nq, (u, v) => { const p = lerp(p0, p1, u), e = out(p, s), o = lerp(0.97, e, lerp(q0, q1, v)), a = Math.floor(p), f = p - a, A = at(a, s * o), B = at(a + 1, s * o), x = lerp(A[0], B[0], f), z = lerp(A[1], B[1], f); return loc(x, rib(p, s, o) + (d ? 0.03 * fade(p) * vnoise(x * 2.4, z * 2.4, 9) * sstep(0, 0.2, v * (q1 - q0) + q0) : 0), z); }, { flip: s < 0 }); }
      m.set({ ao: 1 });
    }, { px: [230, 48] });
    c.place(ID + 'hillstairs' + k, { pos: O });
  });
  // 肩の上に草を植えるための高さ（肩の無い所は地面）
  return { flights: L.map((T) => [T[0].i, T[T.length - 1].j]), y: (m, s, o) => { const p = clamp(Math.round(m / ST), 0, F.length - 1), G = g(p, s * o); return S[p] ? Math.max(G, S[p](p, s, Math.min(o, 2.2))) : G; } };
}
