// CA の盤面を「遊べる森」に組み立てる。検査に通った盤面だけを返す。
import { rng32, generateCA, components, largest, keepLargest, openBy2, geodesic, farthest } from './ca.js';
import { deadEnds, clearance, los } from './metrics.js';

export const CELL = 1.3;      // 1マス = 1.3 m
export const SUB = 5;         // 地形と歩行の細かい格子（1マスを5分割 = 0.26 m）
export const PAD = 6;         // 盤の外側に見せる土手（マス）
export const GSUB = 3;        // 光る苔の格子（1マスを3分割）
export const WALK_F = 0.44;   // 土手の場 F がこれより小さい所を歩ける
export const AGENT_R = 0.30;  // 主人公の半径 (m)

/** 段階ごとの生成の設定。p と iters は results/ の実測から選んだ（METHOD.md 1章） */
export const STAGES = [
  { id: 'dusk',  w: 22, h: 17, p: 0.40, iters: 5, big: 3, animals: ['rabbit', 'squirrel', 'hedgehog'], minArea: 105, minSpan: 15 },
  { id: 'moon',  w: 26, h: 20, p: 0.42, iters: 5, big: 4, animals: ['frog', 'owl', 'fox'], minArea: 150, minSpan: 20 },
  { id: 'dawn',  w: 30, h: 22, p: 0.44, iters: 5, big: 5, animals: ['bear', 'fawn', 'mouse'], minArea: 190, minSpan: 25 },
];
/** 朝の広場。密度をぐっと下げ、まん中を開けた盤面 */
export const PLAZA = { id: 'plaza', w: 22, h: 19, p: 0.34, iters: 5, big: 0, animals: [], minArea: 150, minSpan: 8, plaza: true };

export function valueNoise(seed) {
  const r = rng32(seed), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = r();
  const at = (x, y) => P[((x & 255) << 8) | (y & 255)];
  const n2 = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let fx = x - X, fy = y - Y; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = at(X, Y), b = at(X + 1, Y), c = at(X, Y + 1), d = at(X + 1, Y + 1); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  n2.fbm = (x, y, o = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < o; i++) { s += a * n2(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= 0.5; } return s / t; };
  return n2;
}

/** 0/1 の格子を、なめらかな土手の場 F（0 = 道、1 = 土手の中）に変える。2次 B スプライン＋ゆがみ */
export function makeField(g, w, h, seed) {
  const nx = (w + 2 * PAD) * SUB + 1, nz = (h + 2 * PAD) * SUB + 1, F = new Float32Array(nx * nz), n = valueNoise(seed ^ 0x51ed);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 1 : g[y * w + x];
  const B = t => [0.5 * (0.5 - t) ** 2, 0.75 - t * t, 0.5 * (0.5 + t) ** 2];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    let x = i / SUB - PAD, y = j / SUB - PAD;               // マス座標（マス c の中心は c + 0.5）
    const wx = (n.fbm(x * 0.55, y * 0.55, 3) - 0.5) * 0.95, wy = (n.fbm(x * 0.55 + 40, y * 0.55 + 70, 3) - 0.5) * 0.95; x += wx; y += wy;
    const cx = Math.floor(x), cy = Math.floor(y), bx = B(x - cx - 0.5), by = B(y - cy - 0.5); let s = 0;
    for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) s += at(cx + p, cy + q) * bx[p + 1] * by[q + 1];
    F[j * nx + i] = s;
  }
  return { F, nx, nz, step: CELL / SUB, ox: -PAD * CELL, oz: -PAD * CELL };
}

/** 歩行用の格子。blocked: 1 = 入れない（土手、物、体の半径ぶん） */
export function makeNav(field, obstacles) {
  const { F, nx, nz, step, ox, oz } = field, raw = new Uint8Array(nx * nz);
  for (let i = 0; i < raw.length; i++) raw[i] = F[i] > WALK_F ? 1 : 0;
  for (const o of obstacles) {
    const r = o.r, i0 = Math.max(0, Math.floor((o.x - r - ox) / step)), i1 = Math.min(nx - 1, Math.ceil((o.x + r - ox) / step)), j0 = Math.max(0, Math.floor((o.z - r - oz) / step)), j1 = Math.min(nz - 1, Math.ceil((o.z + r - oz) / step));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (Math.hypot(ox + i * step - o.x, oz + j * step - o.z) < r) raw[j * nx + i] = 1;
  }
  const cl = clearance(raw, nx, nz), blocked = new Uint8Array(nx * nz); const need = AGENT_R / step;
  for (let i = 0; i < blocked.length; i++) blocked[i] = cl[i] <= need ? 1 : 0;
  return { blocked, clear: cl, nx, nz, step, ox, oz };
}

export const navIndex = (N, x, z) => Math.min(N.nz - 1, Math.max(0, Math.round((z - N.oz) / N.step))) * N.nx + Math.min(N.nx - 1, Math.max(0, Math.round((x - N.ox) / N.step)));

/** 入口からの歩行距離（ただの幅優先。検査用なので、置く側の計算とは別に数えなおす） */
export function flood(N, x, z) {
  const { blocked, nx, nz } = N, d = new Int32Array(nx * nz).fill(-1), q = new Int32Array(nx * nz); let a = 0, b = 0; const s = navIndex(N, x, z);
  if (blocked[s]) return { d, count: 0 }; d[s] = 0; q[b++] = s;
  while (a < b) { const c = q[a++], i = c % nx, k = d[c] + 1; if (i > 0 && !blocked[c - 1] && d[c - 1] < 0) { d[c - 1] = k; q[b++] = c - 1; } if (i < nx - 1 && !blocked[c + 1] && d[c + 1] < 0) { d[c + 1] = k; q[b++] = c + 1; } if (c >= nx && !blocked[c - nx] && d[c - nx] < 0) { d[c - nx] = k; q[b++] = c - nx; } if (c < nx * (nz - 1) && !blocked[c + nx] && d[c + nx] < 0) { d[c + nx] = k; q[b++] = c + nx; } }
  return { d, count: b };
}

export const REACH = { big: 1.6, small: 1.25, animal: 1.4, goal: 0.6 };

/**
 * 到達可能性の検査。入口から、全部の大きなキノコ・小さなキノコ・動物・出口の前まで、
 * 主人公の体の幅で実際に歩いて行けるかを確かめる。だめなものの名前を返す（空なら合格）。
 */
export function verifyBoard(b) {
  const { d } = flood(b.nav, b.start.x, b.start.z), N = b.nav, bad = [];
  const near = (o, r) => { const k = Math.ceil(r / N.step), c = navIndex(N, o.x, o.z), ci = c % N.nx, cj = (c / N.nx) | 0; for (let j = Math.max(0, cj - k); j <= Math.min(N.nz - 1, cj + k); j++) for (let i = Math.max(0, ci - k); i <= Math.min(N.nx - 1, ci + k); i++) if (d[j * N.nx + i] >= 0 && Math.hypot(i - ci, j - cj) * N.step <= r) return true; return false; };
  b.big.forEach((o, i) => { if (!near(o, REACH.big)) bad.push('big' + i); });
  b.small.forEach((o, i) => { if (!near(o, REACH.small)) bad.push('small' + i); });
  b.animals.forEach((o, i) => { if (!near(o, REACH.animal)) bad.push('animal' + i); });
  if (!near(b.goal.door, REACH.goal)) bad.push('goal');
  return bad;
}

const xy = (c, w) => [c % w, (c / w) | 0];
const pos = (c, w) => ({ x: (c % w + 0.5) * CELL, z: (((c / w) | 0) + 0.5) * CELL });

function carve(g, w, h, cx, cy, r) { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (Math.hypot(x - cx, y - cy) <= r) g[y * w + x] = 0; }

/** 1回ぶんの試行。だめなら { fail: 理由 } */
export function tryBoard(st, seed, tm = null) {
  const { w, h } = st, rnd = rng32(seed ^ 0x9e3779b9), T = () => (tm ? performance.now() : 0); let t = T();
  const lap = k => { if (tm) { const n = performance.now(); tm[k] = (tm[k] || 0) + n - t; t = n; } };
  let g = generateCA({ w, h, p: st.p, iters: st.iters, seed }); lap('ca');
  const rawComps = components(g, w, h).sizes.length; const rawGrid = g;
  if (st.plaza) carve(g = g.slice(), w, h, w / 2 - 0.5, h / 2 - 0.5, 6.2);
  g = keepLargest(openBy2(keepLargest(g, w, h), w, h), w, h);
  let area = 0; for (const v of g) area += 1 - v;
  if (area < st.minArea) { lap('place'); return { fail: 'area', rawComps }; }
  // 入口と出口：いちばん遠い2点
  let s = g.indexOf(0), d = geodesic(g, w, h, [s]); s = farthest(d); d = geodesic(g, w, h, [s]); let e = farthest(d);
  if (st.plaza) { const c = Math.round(h / 2 - 0.5) * w + Math.round(w / 2 - 0.5); e = c; d = geodesic(g, w, h, [e]); s = farthest(d); d = geodesic(g, w, h, [s]); }
  if (d[e] < st.minSpan) { lap('place'); return { fail: 'span', rawComps }; }
  const [sx, sy] = xy(s, w), [ex, ey] = xy(e, w);
  if (!st.plaza) { carve(g, w, h, sx, sy, 1.6); carve(g, w, h, ex, ey, 2.7); }
  // 大きな木：出口の広がりの、いちばん奥。うろは来る道のほうを向く
  const prev = new Int32Array(w * h); d = geodesic(g, w, h, [s], prev); let k = e; for (let i = 0; i < 4 && prev[k] >= 0; i++) k = prev[k];
  let [kx, ky] = xy(k, w), ax = ex - kx, ay = ey - ky, al = Math.hypot(ax, ay) || 1; ax /= al; ay /= al;
  const back = st.plaza ? 0 : 1.35, goal = { x: (ex + 0.5 + ax * back) * CELL, z: (ey + 0.5 + ay * back) * CELL, fx: -ax, fz: -ay, r: 1.55 };
  goal.door = { x: goal.x + goal.fx * 2.25, z: goal.z + goal.fz * 2.25 };
  const start = { ...pos(s, w), cell: s };
  // 置き場所
  const cl = clearance(g, w, h), dead = deadEnds(g, w, h, d, 3), taken = [], used = [];
  const ok = (c, m) => !g[c] && d[c] < Infinity && Math.hypot(c % w - ex, ((c / w) | 0) - ey) > 4 && d[c] > 2.6 && taken.every(t => Math.hypot(t % w - c % w, ((t / w) | 0) - ((c / w) | 0)) >= m);
  const wallside = (c, r, m) => { let b = -1, bs = -1e9; const [x, y] = xy(c, w); for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) { const X = x + p, Y = y + q; if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1) continue; const i = Y * w + X; if (!ok(i, m)) continue; const v = -Math.abs(cl[i] - 1.2) * 2 - Math.hypot(p, q) * 0.5 + rnd() * 0.3; if (v > bs) { bs = v; b = i; } } return b; };
  const put = (c) => { taken.push(c); return c; };
  const spread = (m) => { // いま置いてある物から、歩いていちばん遠い所
    const dd = geodesic(g, w, h, [s, ...taken]); let b = -1, bs = -1; for (let i = 0; i < g.length; i++) if (ok(i, m) && cl[i] < 2.2) { const v = dd[i] + rnd() * 1.5; if (v > bs && dd[i] < Infinity) { bs = v; b = i; } } return b; };
  const spots = [];
  if (!st.plaza) {
    // 最初のキノコは、入口から見える近さに（やり方を見つけるための1本）
    let f = -1, fs = 1e9; for (let i = 0; i < g.length; i++) if (ok(i, 0) && d[i] >= 3.5 && d[i] <= 7 && cl[i] < 2.2 && los(g, w, s, i)) { const v = Math.abs(d[i] - 4.6) + rnd() * 0.8; if (v < fs) { fs = v; f = i; } }
    if (f < 0) { lap('place'); return { fail: 'first', rawComps }; } spots.push(put(f));
    const tips = dead.filter(q => !q.far && ok(q.cell, 0)).sort((a, b) => b.back - a.back);
    for (const q of tips) { if (spots.length >= st.big + st.animals.length) break; const c = wallside(q.cell, 1, 2.5); if (c >= 0) spots.push(put(c)); }
    while (spots.length < st.big + st.animals.length) { const c = spread(3); if (c < 0) { lap('place'); return { fail: 'room', rawComps }; } spots.push(put(c)); }
  }
  // 最初の1本はキノコ、次はなるべく近い所に動物。あとは交互に散らす
  const first = spots.shift(), rest = spots.sort((a, b) => d[a] - d[b]), an = [], bg = first === undefined ? [] : [first];
  const nA = st.animals.length, nB = st.big - 1; for (let i = 0, a = 0, b = 0; i < rest.length; i++) { if ((a <= b * nA / Math.max(1, nB) && a < nA) || b >= nB) { an.push(rest[i]); a++; } else { bg.push(rest[i]); b++; } }
  const jit = (c, r) => { const q = pos(c, w); const n = grad(cl, c, w); return { x: q.x - n[0] * r, z: q.z - n[1] * r, cell: c, nx: n[0], nz: n[1] }; };
  const big = bg.map(c => jit(c, 0.28)), animals = an.map((c, i) => ({ ...jit(c, 0.34), kind: st.animals[i] }));
  // 小さなキノコ：物どうしを結ぶ道のわきに、光が届く間隔で
  const small = [], sm = [], nodes = [first, ...bg.slice(1), ...an, e].filter(c => c !== undefined);
  const sok = (c, m) => ok(c, 2.1) && cl[c] < 2.6 && sm.every(t => Math.hypot(t % w - c % w, ((t / w) | 0) - ((c / w) | 0)) >= m);
  const want = st.plaza ? 0 : Math.round(area / 15);
  for (let i = 1; i < nodes.length && sm.length < want; i++) { let c = nodes[i], run = 0; const lim = d[c]; while (c >= 0 && prev[c] >= 0) { run++; if (run >= 3) { let bst = -1, bv = 9; const [x, y] = xy(c, w); for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const I = (y + q) * w + x + p; if (x + p < 1 || y + q < 1 || x + p >= w - 1 || y + q >= h - 1 || !sok(I, 3)) continue; const v = Math.abs(cl[I] - 1.1) + rnd() * 0.5; if (v < bv) { bv = v; bst = I; } } if (bst >= 0) { sm.push(bst); run = 0; if (sm.length >= want) break; } } c = prev[c]; } }
  while (sm.length < want) { const dd = geodesic(g, w, h, [...taken, ...sm]); let b = -1, bs = 2.4; for (let i = 0; i < g.length; i++) if (sok(i, 2.6) && dd[i] < Infinity && dd[i] + rnd() > bs) { bs = dd[i]; b = i; } if (b < 0) break; sm.push(b); }
  for (const c of sm) small.push(jit(c, 0.3));
  // 行き止まりには、かならず何かが待っている
  const all = [...taken, ...sm]; const empty = dead.filter(q => !q.far && Math.hypot(q.cell % w - ex, ((q.cell / w) | 0) - ey) > 4.5 && d[q.cell] > 3 && !all.some(c => Math.hypot(c % w - q.cell % w, ((c / w) | 0) - ((q.cell / w) | 0)) <= 3.2));
  if (empty.length) { lap('place'); return { fail: 'emptyend', rawComps }; }
  lap('place');
  const field = makeField(g, w, h, seed);
  // 土手に埋まらないよう、場 F の低いほうへ少しずつ寄せる
  const Fat = (x, z) => { const i = Math.round((x - field.ox) / field.step), j = Math.round((z - field.oz) / field.step); return field.F[j * field.nx + i]; };
  const ease = (o, lim) => { for (let k = 0; k < 14 && Fat(o.x, o.z) > lim; k++) { const e = .4, gx = Fat(o.x + e, o.z) - Fat(o.x - e, o.z), gz = Fat(o.x, o.z + e) - Fat(o.x, o.z - e), l = Math.hypot(gx, gz) || 1; o.x -= gx / l * .13; o.z -= gz / l * .13; } };
  big.forEach(o => ease(o, .13)); small.forEach(o => ease(o, .27)); animals.forEach(o => ease(o, .24)); lap('field');
  const obstacles = [{ x: goal.x, z: goal.z, r: goal.r }, ...big.map(o => ({ x: o.x, z: o.z, r: 0.5 })), ...small.map(o => ({ x: o.x, z: o.z, r: 0.2 })), ...animals.map(o => ({ x: o.x, z: o.z, r: 0.38 }))];
  const nav = makeNav(field, obstacles); lap('nav');
  const b = { stage: st, seed, w, h, grid: g, rawGrid, rawComps, area, span: d[e], start, goal, big, small, animals, field, nav, obstacles, dead, dist: d };
  const bad = verifyBoard(b); lap('verify');
  if (bad.length) return { fail: 'unreachable', bad, rawComps, board: b };
  return b;
}
function grad(cl, c, w) { let x = cl[c + 1] - cl[c - 1], y = cl[c + w] - cl[c - w]; const l = Math.hypot(x, y); return l < 1e-3 ? [0, 0] : [x / l, y / l]; }

/** 合格した盤面だけを返す。落ちたら次の種で作りなおす */
export function makeBoard(st, seed, stats) {
  for (let k = 0; k < 400; k++) {
    const b = tryBoard(st, (seed + k * 1000003) >>> 0);
    if (stats) { stats.tries = k + 1; if (b.fail) stats.fails = { ...stats.fails, [b.fail]: (stats.fails?.[b.fail] || 0) + 1 }; }
    if (!b.fail) { b.tries = k + 1; return b; }
  }
  throw new Error('盤面が作れない');
}
