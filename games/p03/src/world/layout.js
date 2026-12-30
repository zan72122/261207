// 里の地図。高さ・川・道・林・歩ける所は、すべてここから引く（見た目と当たりがずれない）
import { rng, smooth, clamp, lerp } from '../engine/common.js';
export const HALF = 112, GN = 449, GS = HALF * 2 / (GN - 1); // 0.5m 格子
const cat = (p, n = 14) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)]; for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; o.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3))); } } o.push(p[p.length - 1].slice()); return o; };
export const curve = cat;
// 川：x, z, 水面の高さ, 半幅
export const RIVER = cat([[50, -80, 7.2, 1.6], [45, -62, 6.2, 1.7], [39, -49, 5.4, 1.8], [35.5, -42.5, 4.9, 1.9], [34, -38, 2.0, 2.6], [31, -27, 1.35, 2.5], [30.5, -13, .75, 2.6], [32, 1, .15, 2.7], [31, 15, -.45, 2.7], [25, 29, -1.0, 2.8], [19, 42, -1.5, 3], [14, 57, -2.0, 3.2], [8, 78, -2.7, 3.4], [4, 112, -3.6, 3.6]]);
export const PATHS = [
  { k: 'stone', w: 1.35, p: cat([[-6.2, -4.6], [-4, -1.2], [0, 1.5], [6, .4], [9.5, -2.8]]) }, { k: 'stone', w: 1.25, p: cat([[0, 1.5], [-6, 3.4], [-12, 2.6], [-18, 1.2]]) },
  { k: 'dirt', w: 1.3, p: cat([[-18, 1.2], [-26, -1], [-33, -7], [-37, -17], [-32, -26], [-21, -29], [-10, -26.5], [-1, -23], [6, -18], [10, -11], [10, -5]]) },
  { k: 'dirt', w: 1.0, p: cat([[-37, -17], [-39.6, -20.4], [-40.9, -23.4]]) },
  { k: 'dirt', w: 1.25, p: cat([[6, .4], [15, -.6], [23, -2], [28, -2.2], [36, -2.2], [40, -1], [43, 3]]) }, { k: 'dirt', w: 1.2, p: cat([[0, 1.5], [1.6, 7], [6.5, 12], [9.5, 18], [10.5, 26], [10, 36], [8, 43]]) },
  { k: 'dirt', w: 1.05, p: cat([[14.6, -1], [15.2, -8.6], [17.2, -16], [20.2, -23], [23.6, -29.2], [25, -31.6]]) }, { k: 'dirt', w: 1.0, p: cat([[23, -2], [26, .6], [28.2, 3]]) }, { k: 'dirt', w: 1, p: cat([[-12, 2.6], [-14, 9], [-15.5, 15], [-17.5, 23]]) },
];
export const PADDY = [{ x0: -13, x1: 7.4, z0: 16.5, z1: 23, y: -.55 }, { x0: -14, x1: 8.2, z0: 24.2, z1: 31, y: -1.0 }, { x0: -13, x1: 7.6, z0: 32.2, z1: 38.5, y: -1.45 }];
export const POND = { x: 19.0, z: -5.6, r: 2.5, y: -.10 };
// 池からあふれた水が田へ落ちる溝：x, z, 水面
export const DITCH = cat([[18.6, -3.4, -.12], [18.0, -1, -.16], [17.4, 2.4, -.20], [15.6, 7.4, -.26], [12.8, 12.2, -.32], [9.6, 16.2, -.38], [6.9, 18.2, -.42]], 10);
export const PLACE = { house: [-7.5, -9.2, 0], shed: [11.0, -6.6, 0], kura: [-17.2, -9.5, .16], kamado: [1.3, -9.8, 0], well: [6.1, -8.4], jar: [3.15, -8.3], bridge: [31.7, -2.2], wheel: [15.55, 7.5], spring: [27.6, -33.6], jizo: [-14.6, -.9], glow: [-42.4, -25.4], sakura: [[4.2, 6.6], [-10.6, 8.6], [23.4, -7.4], [39.5, -9.5], [18.5, 13.5]], hokora: [44.8, 5.2] };
const N2 = (() => { const r = rng(5), g = Float32Array.from({ length: 4096 }, () => r() * 2 - 1); return (x, z) => { const a = Math.floor(x), b = Math.floor(z); let u = x - a, v = z - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (i, j) => g[((i * 37 + j * 113) & 4095)]; return (h(a, b) * (1 - u) + h(a + 1, b) * u) * (1 - v) + (h(a, b + 1) * (1 - u) + h(a + 1, b + 1) * u) * v; }; })();
export const noise = (x, z) => N2(x, z) * .65 + N2(x * 2.1 + 7, z * 2.1) * .35;
function near(p, x, z) { let best = 1e9, bi = 0, bt = 0; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), qx = a[0] + dx * t - x, qz = a[1] + dz * t - z, d = qx * qx + qz * qz; if (d < best) { best = d; bi = i; bt = t; } } return [Math.sqrt(best), bi, bt]; }
export const nearPath = near, ditchD = (x, z) => x > 3 && x < 23 && z > -6 && z < 21 ? near(DITCH, x, z)[0] : 99;
const F = () => new Float32Array(GN * GN);
export const G = { h: F(), river: F(), wy: F(), rw: F(), path: F(), stone: F(), grove: F() };
const rectD = (r, x, z) => Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1);
export const groveAt = (x, z) => { // 1=密な竹林
  const n = noise(x * .09, z * .09) * 4; const w = smooth(-17.5, -23, x + n) * smooth(34, 22, z + n * .6), no = smooth(-17, -22.5, z + n) * smooth(24, 16, x - n * .5); const e = smooth(50, 56, x + n) * smooth(30, 10, Math.abs(z + 8)); return Math.max(w, no, e * .8); };
export function build() {
  for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) {
    const x = i * GS - HALF, z = j * GS - HALF, k = j * GN + i; const [rd, ri, rt] = near(RIVER, x, z), a = RIVER[ri], b = RIVER[Math.min(ri + 1, RIVER.length - 1)], wy = lerp(a[2], b[2], rt), hw = lerp(a[3], b[3], rt); G.river[k] = rd; G.wy[k] = wy; G.rw[k] = hw;
    let pd = 99, st = 99; if (Math.abs(x) < 62 && Math.abs(z) < 62) for (const p of PATHS) { const d = near(p.p, x, z)[0] - p.w; if (p.k === 'stone') st = Math.min(st, d); else pd = Math.min(pd, d); } G.path[k] = pd; G.stone[k] = st;
    const side = x > a[0] ? 1 : 0;
    let h = -z * .012 + noise(x * .055, z * .055) * .55 + noise(x * .21, z * .21) * .10;
    const north = smooth(-38, -66, z), west = smooth(-44, -80, x), east = smooth(50, 88, x), south = smooth(48, 92, z);
    h += north * (15 + noise(x * .03, z * .03) * 6) + west * (15 + noise(x * .035 + 9, z * .03) * 6) + east * (13 + noise(x * .03, z * .03 + 4) * 5) + south * (3 + 7 * smooth(20, 70, Math.abs(x - 6)) + noise(x * .04, z * .04) * 3);
    h += smooth(12, 30, Math.hypot(x + 34, z + 16)) < 1 ? (1 - smooth(8, 26, Math.hypot(x + 38, z + 22))) * 1.1 : 0;      // 林の奥は小高い
    const vf = 1 - smooth(13, 24, Math.hypot(x * .85, (z + 1) * 1.05)); h = lerp(h, 0, vf);
    for (const p of PADDY) { const d = rectD(p, x, z); h = lerp(h, d < -.05 ? p.y : p.y + .30, 1 - smooth(.55, 2.6, d)); }
    const pf = Math.min(pd, st); if (pf < 1.5) h = lerp(h - .035, h, smooth(-.4, .5, pf));
    const pp = Math.hypot(x - POND.x, z - POND.z); h = lerp(lerp(POND.y - .42, h, smooth(POND.r - .9, POND.r + .25, pp)), h, pp > POND.r + .3 ? 1 : 0);
    if (x > 4 && x < 22 && z > -5 && z < 20) { const [dd, di, dt] = near(DITCH, x, z), dy = lerp(DITCH[di][2], DITCH[Math.min(di + 1, DITCH.length - 1)][2], dt); if (dd < 1.5 && !(x < 7.4 && z > 16.5)) { h = lerp(h, dy + .16, 1 - smooth(.7, 1.5, dd)); h = lerp(dy - .24, h, smooth(.22, .62, dd)); } }
    const bank = smooth(hw * .55, hw + 1.9, rd), lvl = wy + .42 + (rd - hw) * .05; h = lerp(h, lerp(wy - .62 + noise(x * .6, z * .6) * .12, lvl, bank), 1 - smooth(hw + 1.2, hw + 9, rd) * 1);
    if (z < -36 && z > -58) { const c = smooth(-37.5, -41.5, z) * (1 - smooth(6, 15, rd)); h += c * 0; h = Math.max(h, lerp(h, wy + 1.9 + noise(x * .3, z * .3) * .8, smooth(hw + .4, hw + 2.2, rd) * smooth(-37, -40, z) * (1 - smooth(8, 18, rd)))); }
    G.h[k] = h; G.grove[k] = groveAt(x, z) * smooth(.5, 1.8, pf) * smooth(hw + 1.2, hw + 3, rd) * (1 - clamp(vf * 1.4));
  }
}
const samp = f => (x, z) => { const u = clamp((x + HALF) / GS, 0, GN - 1.001), v = clamp((z + HALF) / GS, 0, GN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + GN] * (1 - a) + f[k + GN + 1] * a) * b; };
export const H = samp(G.h), riverD = samp(G.river), riverY = samp(G.wy), riverW = samp(G.rw), pathD = samp(G.path), stoneD = samp(G.stone), grove = samp(G.grove);
export const slope = (x, z) => { const e = .5; return Math.hypot(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)); };
export const normalAt = (x, z) => { const e = .5, a = H(x - e, z) - H(x + e, z), b = H(x, z - e) - H(x, z + e), q = Math.hypot(a, 1, b); return [a / q, 1 / q, b / q]; };

// ── 歩ける所（1マス0.5m）。川は橋だけ、田は畦だけ
export const NAV = { n: 224, s: .5, o: -56, ok: new Uint8Array(224 * 224), cost: new Float32Array(224 * 224) }, BLOCK = [];
export const blockC = (x, z, r) => BLOCK.push({ x, z, r }), blockR = (x, z, w, d, a = 0) => BLOCK.push({ x, z, w: w / 2, d: d / 2, c: Math.cos(a), s: Math.sin(a) });
export const BRIDGE = { x0: 27.6, x1: 35.8, z: -2.2, w: 1.0 };
export const onBridge = (x, z) => x > BRIDGE.x0 && x < BRIDGE.x1 && Math.abs(z - BRIDGE.z) < BRIDGE.w;
export const bridgeY = x => { const t = (x - BRIDGE.x0) / (BRIDGE.x1 - BRIDGE.x0); return .60 + Math.sin(clamp(t) * Math.PI) * .52; };
// 竈と水がめの前の踏み台（5歳の背でも釜に手が届く）
export const STEPS = [[PLACE.kamado[0] - .62, PLACE.kamado[1] + .70], [PLACE.jar[0], PLACE.jar[1] + .76]], stepAt = (x, z) => STEPS.some(([a, b]) => Math.abs(x - a) < .33 && Math.abs(z - b) < .20);
// 川の水くみ場。岸から水ぎわまで下りる4段の石
export const KISHI = { x: 28.05, z: 3.55, y: 0 }; const kishiY = (x, z) => { const k = Math.floor((x - KISHI.x + .18) / .28); if (k < 0 || k > 4 || Math.abs(z - KISHI.z) > .78) return -9; return (KISHI.y ||= riverY(29, 3) + .42) + .08 - .16 * Math.min(k, 3); };
export const groundY = (x, z) => onBridge(x, z) ? Math.max(bridgeY(x), H(x, z)) : Math.max(H(x, z), x > 27.8 && x < 29.3 ? kishiY(x, z) : -9) + (stepAt(x, z) ? .198 : 0);
export function hits(x, z, r = .3) { for (const b of BLOCK) { const dx = x - b.x, dz = z - b.z; if (b.r !== undefined) { if (dx * dx + dz * dz < (b.r + r) ** 2) return true; } else { const u = dx * b.c - dz * b.s, v = dx * b.s + dz * b.c; if (Math.abs(u) < b.w + r && Math.abs(v) < b.d + r) return true; } } return false; }
export function walkable(x, z) {
  if (onBridge(x, z)) return Math.abs(z - BRIDGE.z) < BRIDGE.w - .25; if (Math.hypot((x + 1) / 51, (z - 1) / 46) > 1) return false; if (riverD(x, z) < riverW(x, z) + .1) return false;
  for (const p of PADDY) if (rectD(p, x, z) < -.1) return false; if (Math.hypot(x - POND.x, z - POND.z) < POND.r + .1) return false; if (slope(x, z) > 1.15) return false; return !hits(x, z, .32); }
export function buildNav() { const { n, s, o } = NAV; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = o + (i + .5) * s, z = o + (j + .5) * s; NAV.ok[j * n + i] = walkable(x, z) ? 1 : 0; NAV.cost[j * n + i] = Math.min(pathD(x, z), stoneD(x, z)) < 0 ? .85 : 1; } }
const cell = (x, z) => [clamp(Math.floor((x - NAV.o) / NAV.s), 0, NAV.n - 1), clamp(Math.floor((z - NAV.o) / NAV.s), 0, NAV.n - 1)];
export function free(x, z) { const [i, j] = cell(x, z); return NAV.ok[j * NAV.n + i] === 1; }
export function nearestFree(x, z, max = 40) { if (free(x, z)) return [x, z]; const [ci, cj] = cell(x, z); let best = null, bd = 1e9; for (let r = 1; r < max && (!best || r * r < bd * 1.0); r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = ci + i, b = cj + j; if (a < 0 || b < 0 || a >= NAV.n || b >= NAV.n || !NAV.ok[b * NAV.n + a]) continue; const d = i * i + j * j; if (d < bd) { bd = d; best = [NAV.o + (a + .5) * NAV.s, NAV.o + (b + .5) * NAV.s]; } } return best; }
const sight = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / .22); for (let i = 1; i < n; i++) if (!free(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n))) return false; return true; };
export function route(x0, z0, x1, z1) { // A*。5歳の指先が川の向こうを指しても、橋をまわって着く
  const s = nearestFree(x0, z0), e = nearestFree(x1, z1); if (!s || !e) return []; if (sight(s, e)) return [e]; const n = NAV.n, [si, sj] = cell(...s), [ei, ej] = cell(...e), S = sj * n + si, E = ej * n + ei, g = new Float32Array(n * n).fill(1e9), from = new Int32Array(n * n).fill(-1), heap = []; let hd = null;
  const hh = k => { const dx = Math.abs(k % n - ei), dy = Math.abs((k / n | 0) - ej); return (Math.max(dx, dy) + .414 * Math.min(dx, dy)) * .85; }; const push = (k, f) => { let i = heap.push([f, k]) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= f) break; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; } }, pop = () => { const t = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[i], heap[c]] = [heap[c], heap[i]]; i = c; } } return t; };
  g[S] = 0; push(S, hh(S)); let bestK = S, bestH = hh(S); while (heap.length) { const [f, k] = pop(); if (k === E) { bestK = E; break; } if (f > g[k] + hh(k) + 1e-3) continue; const h0 = hh(k); if (h0 < bestH) { bestH = h0; bestK = k; } const i = k % n, j = k / n | 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= n || v >= n) continue; const q = v * n + u; if (!NAV.ok[q] || (a && b && (!NAV.ok[j * n + u] || !NAV.ok[v * n + i]))) continue; const c = g[k] + (a && b ? 1.414 : 1) * NAV.cost[q]; if (c < g[q] - 1e-4) { g[q] = c; from[q] = k; push(q, c + hh(q)); } } }
  let k = bestK, pts = []; while (k !== S && k >= 0) { pts.push([NAV.o + (k % n + .5) * NAV.s, NAV.o + ((k / n | 0) + .5) * NAV.s]); k = from[k]; } pts.reverse(); if (bestK === E) pts.push(e); const out = []; let cur = s, i = 0; while (i < pts.length) { let j = pts.length - 1; while (j > i && !sight(cur, pts[j])) j--; out.push(pts[j]); cur = pts[j]; i = j + 1; } return out; }
