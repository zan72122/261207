// SHライトプローブの空間補間（three.js の LightProbe は使わない）。
// 三つの体積（外・天文台の中・岩屋の中）を持ち、体積どうしは境目でなめらかに混ぜる。
// 体積の中は8点の三線形補間。壁の中に落ちた無効な点は重みを0にして、残りで割り直す。
import { G, L, LAMP_COL, INDOOR } from './light.js';
const CH = 96, K = new Float32Array(CH);
let D, VOL, H, count = 0, spent = 0;
export const stats = { get count() { return count; }, get ms() { return spent; }, reset() { count = 0; spent = 0; } };
export function initProbes(h, data, ground) { D = data; VOL = h.probe.vol; H = ground; VOL.layout = h.layout; }
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function addVol(v, x, y, z, w, outdoor) {
  let fx = (x - v.x0) / v.dx, fz = (z - v.z0) / v.dz; const [nx, ny, nz] = v.n;
  fx = Math.min(nx - 1.001, Math.max(0, fx)); fz = Math.min(nz - 1.001, Math.max(0, fz));
  const yy = outdoor ? y - H(x, z) : y, Y = v.y; let j = 0; while (j < ny - 2 && yy > Y[j + 1]) j++;
  const fy = Math.min(1, Math.max(0, (yy - Y[j]) / (Y[j + 1] - Y[j]))), i = fx | 0, k = fz | 0, u = fx - i, q = fz - k;
  let tot = 0; const W = addVol.W, I = addVol.I;
  for (let c = 0; c < 8; c++) { const a = c & 1, b = c >> 1 & 1, d = c >> 2; const o = (v.start + ((j + b) * nz + k + d) * nx + i + a) * CH; const g = (a ? u : 1 - u) * (b ? fy : 1 - fy) * (d ? q : 1 - q) * D[o + 95]; W[c] = g; I[c] = o; tot += g; }
  if (tot < 1e-3) { tot = 0; for (let c = 0; c < 8; c++) { const o = I[c]; W[c] = D[o + 95] + 1e-4; tot += W[c]; } }
  for (let c = 0; c < 8; c++) { const g = W[c] / tot * w; if (g < 1e-5) continue; const o = I[c]; for (let m = 0; m < 95; m++) K[m] += D[o + m] * g; }
}
addVol.W = new Float32Array(8); addVol.I = new Int32Array(8);
export function zoneWeights(x, z) {
  const O = VOL.layout.O, Q = VOL.layout.GROT; const inn = 1 - ss(4.35, 5.25, Math.hypot(x - O[0], z - O[1]));
  const gx = x - Q[0], gz = z - Q[1]; const gro = (1 - ss(2.6, 4.3, gx)) * (1 - ss(2.4, 3.3, Math.hypot(Math.min(gx, 0) * 0.9, gz)));
  return [inn, gro];
}
// 位置 → 補間した SH(L2, rgb) と灯籠の見え方。out: Float32Array(27), vis: Float32Array(8)
export function sampleProbe(x, y, z, out, vis) {
  const t0 = performance.now(); K.fill(0); const [a, b] = zoneWeights(x, z), o = 1 - a - b;
  if (o > 0.002) addVol(VOL.out, x, y, z, o, true); if (a > 0.002) addVol(VOL.inn, x, y, z, a, false); if (b > 0.002) addVol(VOL.gro, x, y, z, b, false);
  const d = G.uDayTint.value, n = G.uNgtTint.value.x, l = L.lamp, c = LAMP_COL, gd = 1 + (INDOOR - 1) * (a + b);
  for (let k = 0; k < 9; k++) { out[k * 3] = K[k * 3] * d.x * gd + K[27 + k * 3] * n; out[k * 3 + 1] = K[k * 3 + 1] * d.y * gd + K[28 + k * 3] * n; out[k * 3 + 2] = K[k * 3 + 2] * d.z * gd + K[29 + k * 3] * n; }
  for (let i = 0; i < 8; i++) { vis[i] = K[86 + i]; const w = l[i]; if (w > 0.001) for (let k = 0; k < 4; k++) { const s = K[54 + i * 4 + k] * w; out[k * 3] += s * c.x; out[k * 3 + 1] += s * c.y; out[k * 3 + 2] += s * c.z; } }
  count++; spent += performance.now() - t0; return out;
}
