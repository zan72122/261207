// 水に浮く物（舟・水鳥）：泉が涸れている間は砂に座り、水が来たら浮く。砂の高さと傾きをここで調べ、動かす計算は町の頂点シェーダがする
import { view } from './gl.js'; import { W } from './world.js'; import { clamp } from './base/math.js';
export function floaters(o, P) {
  const M = P.meta, I = view(P, M.inst), out = [], B2 = 2 * 256 * 128 * 4, B3 = 3 * 256 * 128 * 4, of = new Map(), R = (q, v) => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
  for (let i = 0; i < I.length / 16; i++) { const g = I[i * 16 + 3], q = of.get(g); q ? q.push(i) : of.set(g, [i]); }
  for (let g = 0; g < o.n; g++) {
    const k = o.name(g), a = o.at(g), boat = k.includes('boat'); if (o.par[g] || (!boat && !k.startsWith('duck')) || !of.has(g) || Math.abs(a[1]) > 0.3 || W.H(a[0], a[2]) > -0.35) continue;
    const i = of.get(g)[0], s = i * 16, p = M.protos.find((q) => i >= q.i[0] && i < q.i[0] + q.i[1]), q = [...I.subarray(s + 4, s + 8)], sc = [I[s + 8], I[s + 9], I[s + 10]], lo = p.lo.map((v, j) => v * sc[j]), hi = p.lo.map((v, j) => (2 * p.c[j] - v) * sc[j]), c = [I[s], I[s + 1], I[s + 2]];
    // 船底の下の砂に、平らな面を当てはめる
    let n = 0, m = [0, 0, 0], xx = 0, xz = 0, zz = 0, xh = 0, zh = 0; const S = []; for (let u = -3; u <= 3; u++) for (let v = -2; v <= 2; v++) { const r = R(q, [lerp2(lo[0], hi[0], 0.5 + u * 0.12), 0, lerp2(lo[2], hi[2], 0.5 + v * 0.18)]), x = c[0] + r[0], z = c[2] + r[2], h = W.H(x, z); S.push([x, z, h]); m[0] += x; m[1] += z; m[2] += h; n++; } m = m.map((v) => v / n);
    for (const [x, z, h] of S) { const X = x - m[0], Z = z - m[1], H = h - m[2]; xx += X * X; xz += X * Z; zz += Z * Z; xh += X * H; zh += Z * H; } const det = xx * zz - xz * xz || 1; let gx = (xh * zz - zh * xz) / det, gz = (zh * xx - xh * xz) / det; const hc = m[2] + gx * (c[0] - m[0]) + gz * (c[2] - m[1]);
    // 人が乗っていれば傾きを小さく、空の舟は少し横へもたれる
    const wide = hi[0] - lo[0] > hi[2] - lo[2], side = R(q, wide ? [0, 0, 1] : [1, 0, 0]), ax = R(q, wide ? [1, 0, 0] : [0, 0, 1]), L = (wide ? hi[0] - lo[0] : hi[2] - lo[2]) / 2, H = (wide ? hi[2] - lo[2] : hi[0] - lo[0]) / 2, ride = [];
    if (boat) for (let j = 0; j < o.n; j++) { if (j === g || o.par[j]) continue; const b = o.at(j), dx = b[0] - c[0], dz = b[2] - c[2]; if (Math.abs(dx) + Math.abs(dz) > 6 || b[1] < -0.3 || b[1] > 0.5 || o.name(j).includes('boat')) continue; if (Math.abs(dx * ax[0] + dz * ax[2]) < L * 0.8 && Math.abs(dx * side[0] + dz * side[2]) < H * 0.9) ride.push(j); }
    const lean = boat ? (ride.length ? 0.02 : 0.075) * (g % 2 ? 1 : -1) : 0; let fx = -gx + side[0] * lean, fz = -gz + side[2] * lean; const l = Math.hypot(fx, fz), mx = ride.length ? 0.09 : 0.16; if (l > mx) { fx *= mx / l; fz *= mx / l; }
    const y0 = clamp(hc - (c[1] + lo[1]) - (boat ? 0.07 : 0.01), -1.9, 0); o.S.set([fx, fz, y0, 1], B3 + g * 4); for (const j of ride) o.S[B2 + j * 4 + 1] = g + 1; out.push({ g, boat, y0, bottom: c[1] + lo[1], ride, inst: [i, ...ride.flatMap((j) => of.get(j) || [])] });
  }
  return out;
}
// 物ごとの本当の大きさ（世界の座標の箱）と、形の番号。すわる席や持ち上げる道具の高さを決めるのに使う
export function bounds(o, P) {
  const M = P.meta, I = view(P, M.inst), out = new Map(), R = (q, v) => { const [x, y, z, w] = q, a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
  for (let k = 0; k < M.protos.length; k++) { const p = M.protos[k]; for (let i = p.i[0]; i < p.i[0] + p.i[1]; i++) { const s = i * 16, g = I[s + 3]; let b = out.get(g); if (!b) out.set(g, (b = { lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9], inst: [], q: [...I.subarray(s + 4, s + 8)], p: [I[s], I[s + 1], I[s + 2]] })); b.inst.push(i); for (let c = 0; c < 8; c++) { const v = [0, 1, 2].map((a) => ((c >> a) & 1 ? 2 * p.c[a] - p.lo[a] : p.lo[a]) * I[s + 8 + a]), r = R(b.q, v); for (let a = 0; a < 3; a++) { b.lo[a] = Math.min(b.lo[a], I[s + a] + r[a]); b.hi[a] = Math.max(b.hi[a], I[s + a] + r[a]); } } } }
  return out;
}
const lerp2 = (a, b, t) => a + (b - a) * t;
