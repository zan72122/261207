// 破砕の正しさ：破片の体積の合計が岩の体積と一致するか、網目が閉じているか
import { makeRock } from '../src/core/rockshape.js';
import { fracture } from '../src/core/voronoi.js';
let worst = 0, bad = 0, total = 0, open = 0;
const vol = (P, I) => { let v = 0; for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; v += (P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) + P[a + 1] * (P[b + 2] * P[c] - P[b] * P[c + 2]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c])) / 6; } return v; };
for (const n of [10, 25, 50, 100]) for (let s = 1; s <= 25; s++) {
  const rock = makeRock(s * 31, { radius: 0.6, level: 4 });
  const f = fracture(rock, { n, seed: s, impact: [0.3, 0.4, 0.2], focus: 0.5 });
  const V = vol(rock.pos, rock.idx), sum = f.frags.reduce((a, q) => a + (q ? q.vol : 0), 0), err = Math.abs(sum - V) / V;
  worst = Math.max(worst, err); total++;
  // 閉じているか：法線×面積の総和が破片ごとに0
  const A = new Float64Array(n * 4);
  for (let t = 0; t < f.index.length; t += 3) { const [a, b, c] = [f.index[t] * 3, f.index[t + 1] * 3, f.index[t + 2] * 3], P = f.position, id = f.id[f.index[t] * 4] * 4; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; A[id] += x; A[id + 1] += y; A[id + 2] += z; A[id + 3] += Math.hypot(x, y, z); }
  for (let i = 0; i < n; i++) if (A[i * 4 + 3] > 1e-6) { const r = Math.hypot(A[i * 4], A[i * 4 + 1], A[i * 4 + 2]) / A[i * 4 + 3]; if (r > 0.01) open++; }
  bad += f.frags.filter((q) => !q).length;
}
console.log({ cases: total, worstVolumeError: worst, openFragments: open, emptyFragments: bad, fragments: 25 * 185 });
