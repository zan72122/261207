// 割れ方の質を数値にする（計算だけなので node で。乱数は種から決まり、箱の混み具合で値は変わらない）
import { rockOf } from '../../src/core/fracturer.js';
import { fracture, makeSeeds } from '../../src/core/voronoi.js';
import { icosphere } from '../../src/core/rockshape.js';
import { SIZES, surf, tapDir, DIRS6, nearest6, optA, optB, med, pct, rng } from './common.js';
const r3 = (x) => +x.toFixed(3), mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
// 破片ごとの、点 p からいちばん近い頂点までの距離
function nearDist(f, p) { const d = new Float64Array(f.n).fill(1e9), P = f.position; for (let v = 0; v < f.vertexCount; v++) { const c = f.id[v * 4], q = Math.hypot(P[v * 3] - p[0], P[v * 3 + 1] - p[1], P[v * 3 + 2] - p[2]); if (q < d[c]) d[c] = q; } return d; }
// ひびの集まる中心：表面のひび（外側の面で、両端とも縄張りの境目にある辺）の長さを、まわり σ=0.3R でならした密度がいちばん高い所
const grid = icosphere(3).dir;
function crackCenter(s, f) {
  const I = f.index, P = f.position, E = f.edge, D = f.id, seg = [], tri = [];
  for (let t = 0; t < I.length; t += 3) { if (D[I[t] * 4 + 1] !== 0) continue; let ar = 0; { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; ar = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2; tri.push(P[a], P[a + 1], P[a + 2], ar); }
    for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + (k + 1) % 3]; if (E[a] < 1e-5 && E[b] < 1e-5) { const x = a * 3, y = b * 3; seg.push((P[x] + P[y]) / 2, (P[x + 1] + P[y + 1]) / 2, (P[x + 2] + P[y + 2]) / 2, Math.hypot(P[x] - P[y], P[x + 1] - P[y + 1], P[x + 2] - P[y + 2])); } } }
  const g2 = 1 / (2 * (0.3 * s.radius) ** 2), cut = (0.8 * s.radius) ** 2; let best = null, bm = -1;
  const sum = (a, q) => { let m = 0; for (let i = 0; i < a.length; i += 4) { const x = a[i] - q[0], y = a[i + 1] - q[1], z = a[i + 2] - q[2], d = x * x + y * y + z * z; if (d < cut) m += a[i + 3] * Math.exp(-d * g2); } return m; };
  for (let i = 0; i < grid.length; i += 3) { const q = surf(s, [grid[i], grid[i + 1], grid[i + 2]]), m = sum(seg, q) / (sum(tri, q) + 1e-9); if (m > bm) { bm = m; best = q; } }
  return best;
}
// 2つの割れ方がどれだけ同じか：1＝まったく同じ。破片ごとの「いちばん重なる相手との重なり（IoU）」を体積で重みづけた平均
function sampler(s, cavity, m = 1500) { const r = rng(77), a = []; while (a.length < m * 3) { const d = r.dir(), q = s.R(...d), u = Math.cbrt(cavity ** 3 + (1 - cavity ** 3) * r()); a.push(d[0] * q * u * s.sc[0], d[1] * q * u * s.sc[1], d[2] * q * u * s.sc[2]); } return a; }
function label(s, o, pts) { const S = makeSeeds(s, o), L = new Uint8Array(pts.length / 3); for (let i = 0; i < L.length; i++) { let b = 1e9; for (let j = 0; j < o.n; j++) { const x = pts[i * 3] - S[j * 3], y = pts[i * 3 + 1] - S[j * 3 + 1], z = pts[i * 3 + 2] - S[j * 3 + 2], d = x * x + y * y + z * z; if (d < b) { b = d; L[i] = j; } } } return L; }
export function alike(A, B, n) { const c = new Float64Array(n * n), a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < A.length; i++) { c[A[i] * n + B[i]]++; a[A[i]]++; b[B[i]]++; } let s = 0; for (let i = 0; i < n; i++) { let m = 0; for (let j = 0; j < n; j++) { const k = c[i * n + j]; if (k) m = Math.max(m, k / (a[i] + b[j] - k)); } s += m * a[i]; } return s / A.length; }

export function quality(z, rocks = 8, taps = 4) {
  const { n, cavity, rock } = SIZES[z], W = { A: [], B: [], C: [] }, near = { A: [], B: [], C: [] }, off = { A: [], B: [], C: [] }, chip = { A: [], B: [], C: [] }, big = { A: [], B: [], C: [] }, first = { A: [], B: [], C: [] }, angC = [];
  const again = { A: [], B: [], C: [] }, turn = { A: [], B: [], C: [] }, same6 = [];
  for (let k = 0; k < rocks; k++) {
    const s = rockOf(500 + k, rock), r = rng(900 + k), R = s.radius, pts = sampler(s, cavity), fa = fracture(s, optA(z, k + 1)), la = label(s, optA(z, k + 1), pts), dirs = [];
    const cc = { A: crackCenter(s, fa) }, C6 = [];
    for (let t = 0; t < taps; t++) {
      const d = tapDir(r), p = surf(s, d), i6 = nearest6(d); dirs.push([d, p, i6]); angC.push(Math.acos(Math.min(1, DIRS6[i6][0] * d[0] + DIRS6[i6][1] * d[1] + DIRS6[i6][2] * d[2])) * 57.2958);
      C6[i6] ??= fracture(s, optB(z, k * 10 + i6, surf(s, DIRS6[i6]))); const F = { A: fa, B: fracture(s, optB(z, 70 + k * 10 + t, p)), C: C6[i6] };
      for (const w of 'ABC') {
        const f = F[w], dd = nearDist(f, p), v = f.frags.map((q) => (q ? q.vol : 0)), all = med(v.filter((q) => q > 0)), nr = v.filter((q, i) => q > 0 && dd[i] < 0.3 * R), tot = v.reduce((a, b) => a + b, 0);
        W[w].push(med(nr) / all); near[w].push(nr.length); big[w].push(Math.max(...v) / tot);
        const c = w === 'A' ? cc.A : crackCenter(s, f); off[w].push(Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]) / R);
        const o3 = v.map((q, i) => i).filter((i) => v[i] > 0).sort((a, b) => dd[a] - dd[b]).slice(0, 4); chip[w].push(o3.reduce((a, i) => a + v[i], 0) / tot);
        first[w].push(Math.max(...o3.map((i) => Math.cbrt(v[i] / 4.18879) * 2)) / R);
      }
    }
    for (let i = 0; i < dirs.length; i++) for (let j = 0; j < i; j++) {
      const L = (o) => label(s, o, pts), oi = optB(z, 70 + k * 10 + i, dirs[i][1]), oj = optB(z, 70 + k * 10 + j, dirs[j][1]);
      turn.A.push(alike(la, la, n)); turn.B.push(alike(L(oi), L(oj), n)); const ci = L(optB(z, k * 10 + dirs[i][2], surf(s, DIRS6[dirs[i][2]]))), cj = L(optB(z, k * 10 + dirs[j][2], surf(s, DIRS6[dirs[j][2]]))); turn.C.push(alike(ci, cj, n)); same6.push(dirs[i][2] === dirs[j][2] ? 1 : 0);
    }
    { const o = optB(z, 70 + k * 10, dirs[0][1]), o2 = { ...o, seed: o.seed + 5555 }; again.A.push(alike(la, la, n)); again.C.push(1); again.B.push(alike(label(s, o, pts), label(s, o2, pts), n)); }
  }
  const T = (o, fn = med) => ({ A: r3(fn(o.A)), B: r3(fn(o.B)), C: r3(fn(o.C)) });
  return { n, 試行: rocks * taps, たたいた近くの細かさ: T(W), 近くの破片の数: T(near, mean), ひびの中心のずれ_R: T(off), ずれ_p90: T(off, (a) => pct(a, 0.9)), 一回目に外れる4個の体積の割合: T(chip), 外れる4個の最大の差しわたし_R: T(first), いちばん大きい破片の割合: T(big), 同じ所をもう一度_一致度: T(again, mean), 別の所をたたく_一致度: T(turn, mean), Cで同じ用意が選ばれた割合: r3(mean(same6)), Cの向きのずれ_度: { 中央: +med(angC).toFixed(1), 最大: +Math.max(...angC).toFixed(1) } };
}
// たたいた点へ寄せる強さ（focus）を変えると、質はどう動くか
export function focusSweep(z = 'M', rocks = 8, taps = 3) {
  const out = {}; for (const fo of [0, 0.3, 0.5, 0.7, 0.85, 1]) {
    const W = [], O = [], B = [], C = []; for (let k = 0; k < rocks; k++) { const s = rockOf(500 + k, SIZES[z].rock), r = rng(900 + k); for (let t = 0; t < taps; t++) { const p = surf(s, tapDir(r)), f = fracture(s, optB(z, 70 + k * 10 + t, p, fo)), dd = nearDist(f, p), v = f.frags.map((q) => (q ? q.vol : 0)), tot = v.reduce((a, b) => a + b, 0), c = crackCenter(s, f); W.push(med(v.filter((q, i) => q > 0 && dd[i] < 0.3 * s.radius)) / med(v.filter((q) => q > 0))); O.push(Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]) / s.radius); B.push(Math.max(...v) / tot); C.push(v.map((q, i) => i).filter((i) => v[i] > 0).sort((a, b) => dd[a] - dd[b]).slice(0, 4).reduce((a, i) => a + v[i], 0) / tot); } }
    out[fo] = { 近くの細かさ: r3(med(W)), ひびの中心のずれ_R: r3(med(O)), 一回目に外れる4個の体積: r3(med(C)), いちばん大きい破片: r3(med(B)) };
  } return out;
}
if (import.meta.url === `file://${process.argv[1]}`) { const t = Date.now(); console.log('focus', focusSweep()); for (const z of process.argv[2] || 'M') console.log(z, JSON.stringify(quality(z), null, 1), Date.now() - t + 'ms'); }
