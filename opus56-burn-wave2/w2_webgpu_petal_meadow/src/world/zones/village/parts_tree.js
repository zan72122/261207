// 村の花木：太枝→小枝→葉（花）の塊。塊は暗い芯＋表面の小さな葉や5弁の花で作り、遠くでも寄っても紙片に見えないようにする。
import { V, Q, RNG, TAU, clamp, lerp } from '../../../core/math.js';
const S = (d, a, b, c) => [a, b, c][d];
// 5弁の花（上向き +y）。近は折れのある花弁、中は三角の花弁
const five = (m, R, d) => { for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU, P = (q, da, y) => [Math.cos(a + da) * q * R, y * R, Math.sin(a + da) * q * R]; m.face(d === 2 ? [P(0.06, 0, 0), P(0.66, -0.46, 0.20), P(1, -0.10, 0.30), P(0.66, 0.46, 0.20)] : [P(0, 0, 0), P(0.92, -0.42, 0.24), P(0.92, 0.42, 0.24)]); } };
function skeleton(m, d, r) {
  const L = [], limb = (a, b, r0, r1) => m.tube([a, V.add(V.lerp(a, b, 0.5), [(r() - 0.5) * 0.16, 0.10, (r() - 0.5) * 0.16]), b], (t) => lerp(r0, r1, t), S(d, 3, 5, 7), { cap: false });
  m.set({ mat: 'bark', color: [0.48, 0.045, 55], tint: 0, sway: 0 }); m.tube([[0, -0.15, 0], [0.05, 0.5, 0.02], [0.09, 1.15, -0.02], [0.02, 1.75, 0]], (t) => lerp(0.20, 0.125, Math.pow(t, 0.6)), S(d, 3, 6, 9), { cap: false });
  for (let k = 0; k < 5; k++) { const a = 0.4 + (k / 5) * TAU + (r() - 0.5) * 0.5, y0 = 1.25 + 0.12 * k, q = 1.05 + r() * 0.3, e = [Math.cos(a) * q, 2.35 + r() * 0.45, Math.sin(a) * q]; if (d || k < 3) limb([0.05, y0, 0], e, 0.09, 0.045); L.push([e[0] * 1.12, e[1] + 0.22, e[2] * 1.12, 0.74 + r() * 0.16]); const b = a + 0.62, f = [Math.cos(b) * q * 0.62, 3.0 + r() * 0.35, Math.sin(b) * q * 0.62]; if (d) limb(V.lerp([0.05, y0, 0], e, 0.55), f, 0.05, 0.028); const R = 0.66 + r() * 0.16; if (d || k % 2 === 0) L.push([f[0], f[1] + 0.2, f[2], R]); }
  L.push([0.05, 3.72, -0.05, 0.70]); return L;
}
function crown(m, d, r, L, bloom) {
  for (const [x, y, z, R] of L) {
    m.set({ mat: 'leaf', tint: 1, color: bloom ? [0.80, 0.02, 60] : [0.70, 0.02, 100], ao: bloom ? 0.72 : 0.62, sway: 0.08 }); if (d < 2) m.in(x, y, z, { yaw: r() * TAU }, () => { const q = R * S(d, 0.78, 0.58, 0); m.ball([q, q * 0.78, q], S(d, 5, 7, 7), S(d, 3, 4, 4)); });
    const n = bloom ? S(d, 13, 78, 215) : S(d, 13, 66, 240);
    for (let i = 0; i < n; i++) { const a = r() * TAU, h = 1 - 1.96 * r(), q = Math.sqrt(Math.max(0, 1 - h * h)), nn = [Math.cos(a) * q, h, Math.sin(a) * q], t = Math.sqrt(r()), k = R * lerp(S(d, 0.76, 0.66, 0.34), 1.06, t), up = clamp((y + h * R * 0.8 - 2.0) / 2.4, 0, 1), ao = (0.76 + 0.24 * clamp(0.5 + h * 0.6, 0, 1)) * (d === 2 ? 0.72 + 0.28 * t : 1), P = [x + nn[0] * k, y + nn[1] * k * 0.80, z + nn[2] * k], nq = V.norm([nn[0] + (r() - 0.5) * 0.7, nn[1] + 0.4, nn[2] + (r() - 0.5) * 0.7]);
      const lf = bloom && r() < 0.14, tan = V.norm([(r() - 0.5) * 1.8 + nn[0] * 0.5, (r() - 0.6) * 1.2, (r() - 0.5) * 1.8 + nn[2] * 0.5]);
      if (bloom && !lf) m.set({ mat: 'petal', tint: 1, color: [0.90 + 0.06 * up + r() * 0.04, 0.02, 40], ao, sway: 0.12 }); else m.set({ mat: 'leaf', tint: lf ? 0 : 1, color: lf ? [0.64 + r() * 0.08, 0.12, 126] : [0.82 + 0.12 * up + r() * 0.06, 0.02, 100], ao, sway: 0.12 });
      m.in(...P, { quat: Q.look(tan, nq) }, () => (bloom && !lf && d && i % 2 ? five(m, S(d, 0, 0.175, 0.135) * (0.8 + r() * 0.45), d) : bloom && !lf && d ? m.leaf(S(d, 0, 0.24, 0.17), S(d, 0, 0.21, 0.15), { seg: 1, bend: 0.4 }) : m.leaf(S(d, 0.44, 0.28, 0.22) * (0.8 + r() * 0.4), S(d, 0.36, 0.19, 0.145), { seg: 1, bend: 0.25 }))); }
  }
}
export function defineTrees(kit) {
  kit.define('village_tree_apple', (m, d) => { const r = RNG(19), L = skeleton(m, d, r); crown(m, d, r, L, false);
    for (let i = 0; i < S(d, 6, 20, 28); i++) { const [x, y, z, R] = L[i % L.length], a = r() * TAU, h = -0.55 + r() * 0.8, q = Math.sqrt(1 - h * h); m.set({ mat: 'fruit', color: [0.95 + r() * 0.04, 0.02, 60], tint: 2, ao: 1, sway: 0.08 }); m.in(x + Math.cos(a) * q * R * 1.02, y + h * R * 0.8, z + Math.sin(a) * q * R * 1.02, {}, () => m.ball(S(d, 0.11, 0.08, 0.065), S(d, 4, 6, 8), S(d, 2, 4, 5))); } m.set({ tint: 0, sway: 0, ao: 1 }); }, { px: [42, 14], tintA: [0.64, 0.125, 128], tintB: [0.64, 0.17, 30] });
  kit.define('village_tree_blossom', (m, d) => { const r = RNG(23), L = skeleton(m, d, r); crown(m, d, r, L, true); m.set({ tint: 0, sway: 0, ao: 1 }); }, { px: [42, 14], tintA: [0.86, 0.09, 2] });
}
