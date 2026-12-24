// 地形：設計地形＋液滴侵食（堆積つき）＋くぼみ解析＋質量保存の流れ場。すべて seed から決まる。
import { clamp, lerp, sstep, fbm, ridged, vnoise, RNG, spline } from '../core/math.js';
export const NA = 1024, EXT = 1024, CELL = (2 * EXT) / NA;      // 近域 2048m 四方 / 2m
export const NB = 512, EXTB = 8192, CELLB = (2 * EXTB) / NB;    // 遠域 16km 四方 / 32m
export const NW = 256;                                          // 流れ場 8m
export const HOLLOWS = [{ x: -58, z: -95, r: 30, y: 11.0, d: 7.5 }, { x: 40, z: -66, r: 15, y: 23.5, d: 3.2 }, { x: -120, z: -190, r: 24, y: 4.0, d: 4.5 }];
export const PRINCESS = { x: 0, z: -9 };
export const VILLAGE = { x: 20, z: -430, r: 135 }, TOWER = { x: 150, z: -520 };
export const riverZ = (x) => -262 + 26 * Math.sin(x / 135) + 11 * Math.sin(x / 47 + 1.3);
export const riverY = (x) => 1.2 + 0.0042 * x;
export const riverHalf = (x) => lerp(5.2 + 1.6 * Math.sin(x / 61 + 0.4), 34, sstep(700, 1080, Math.abs(x))); // 遠くでは広い流れになる
const riverBank = (x) => lerp(95, 430, sstep(620, 1100, Math.abs(x)));

export function buildTerrain(world) {
  const seed = world.seed | 0, rng = RNG('terrain' + seed);
  const base = (x, z) => {
    const r = Math.hypot(x, z);
    // 姫の丘
    const wob = 1 + 0.10 * vnoise(x / 70 + 3, z / 70 - 1, seed + 5);
    const hill = 47 / (1 + Math.pow((r * wob) / 64, 2.25)); // 頂が小さく谷がよく見える丘
    // うねる丘陵。遠いほど高く、地平線まで続く
    const roll = 20 * fbm(x / 430 + 1.7, z / 430 + 0.4, 4, seed + 11) + 6 * fbm(x / 120, z / 120, 3, seed + 23);
    const far = sstep(520, 2600, r), vfar = sstep(3800, 7600, r);
    const dome = (f, k) => { const q = 0.5 + 0.5 * vnoise(x / f + 0.37 * k, z / f + 0.61 * k, seed + 37 + k); return q * q * (3 - 2 * q); }; const near2 = sstep(420, 1100, r); // 丸い丘を大中小で重ねる（峰は尖らせない）
    const ridge = 150 * far * dome(1250, 1) + 62 * near2 * dome(520, 5) + 20 * near2 * dome(210, 9) + 60 * sstep(2400, 5200, r) * fbm(x / 900, z / 900, 4, seed + 41);
    const mount = vfar * 560 * Math.pow(ridged(x / 5200 + 2.2, z / 5200 - 0.6, 6, seed + 53), 1.6);
    const back = 26 * sstep(620, 1000, -z) * (0.6 + 0.4 * vnoise(x / 260, 4.2, seed + 3));
    let h = 7 + roll * sstep(60, 330, r) * lerp(0.55, 1, sstep(300, 800, r)) + ridge + mount + hill + back;
    // 村の斜面（姫の丘へ顔を向けて上る）と塔の塚
    const dv = Math.hypot((x - VILLAGE.x) / 1.25, z - VILLAGE.z), mv = 1 - sstep(130, 260, dv);
    const slope = 6 + clamp(-268 - z, 0, 420) * 0.062 + 2.2 * vnoise(x / 80, z / 80, seed + 61);
    h = lerp(h, slope, mv);
    const dt = Math.hypot(x - TOWER.x, z - TOWER.z); h = lerp(h, 25 + 3.0 * (1 - sstep(0, 34, dt)), 1 - sstep(24, 80, dt));
    return h;
  };
  const river = (x, z, h) => { const d = Math.abs(z - riverZ(x)), w = riverHalf(x), y = riverY(x), R = riverBank(x); const bed = y - 1.5 * (1 - sstep(w * 0.35, w * 1.08, d)); const bank = y + 0.35 + 5.5 * sstep(w, R, d) + 0.02 * d; const m = 1 - sstep(w * 1.2, R, d); return d < w * 1.15 ? Math.min(bed + (d > w ? (d - w) * 0.5 : 0), h) : lerp(h, Math.min(h, bank), m); };
  const hollow = (x, z, h) => { for (const c of HOLLOWS) { const dx = x - c.x, dz = z - c.z, t = c.t || 0.6, u = dx * Math.cos(t) + dz * Math.sin(t), v = -dx * Math.sin(t) + dz * Math.cos(t); const d = Math.hypot(u * 0.78, v * 1.12) * (1 + 0.22 * vnoise(x / (c.r * 0.75), z / (c.r * 0.75), 91) + 0.07 * vnoise(x / 7, z / 7, 92)); if (d < c.r * 2.3) h = lerp(h, c.y + c.d * Math.pow(d / c.r, 2.2) * (1 - 0.35 * sstep(0.9, 1.6, d / c.r)), 1 - sstep(c.r * 0.55, c.r * 1.9, d)); } return h; };
  const H = new Float32Array(NA * NA);
  for (let j = 0; j < NA; j++) for (let i = 0; i < NA; i++) { const x = -EXT + (i + 0.5) * CELL, z = -EXT + (j + 0.5) * CELL; H[j * NA + i] = river(x, z, base(x, z)); }
  // 液滴侵食と堆積。姫の丘の頂・村・塔・川は守る
  const protect = (x, z) => Math.max(1 - sstep(20, 46, Math.hypot(x, z)), 1 - sstep(150, 230, Math.hypot(x - VILLAGE.x, z - VILLAGE.z)), 1 - sstep(60, 110, Math.hypot(x - TOWER.x, z - TOWER.z)), 1 - sstep(12, 40, Math.abs(z - riverZ(x))));
  erode(H, NA, 90000, rng, (i, j) => 1 - protect(-EXT + (i + 0.5) * CELL, -EXT + (j + 0.5) * CELL));
  for (let j = 0; j < NA; j++) for (let i = 0; i < NA; i++) { const x = -EXT + (i + 0.5) * CELL, z = -EXT + (j + 0.5) * CELL; H[j * NA + i] = hollow(x, z, H[j * NA + i]); }
  // 区画担当からの整地（円形・道に沿う均し）
  for (const e of world.flats) { const i0 = Math.max(0, Math.floor((e.x - e.r2 + EXT) / CELL)), i1 = Math.min(NA - 1, Math.ceil((e.x + e.r2 + EXT) / CELL)), j0 = Math.max(0, Math.floor((e.z - e.r2 + EXT) / CELL)), j1 = Math.min(NA - 1, Math.ceil((e.z + e.r2 + EXT) / CELL)); let y = e.y; if (y == null) { y = H[clamp(Math.round((e.z + EXT) / CELL - 0.5), 0, NA - 1) * NA + clamp(Math.round((e.x + EXT) / CELL - 0.5), 0, NA - 1)]; e.y = y; } y += e.dy || 0; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(-EXT + (i + 0.5) * CELL - e.x, -EXT + (j + 0.5) * CELL - e.z), m = 1 - sstep(e.r, e.r2, d); if (m > 0) H[j * NA + i] = lerp(H[j * NA + i], y, m); } }
  const HB = new Float32Array(NB * NB);
  for (let j = 0; j < NB; j++) for (let i = 0; i < NB; i++) { const x = -EXTB + (i + 0.5) * CELLB, z = -EXTB + (j + 0.5) * CELLB, k = sstep(3400, 2500, Math.abs(x)); const h = base(x, z); HB[j * NB + i] = k > 0 ? lerp(h, river(x, z, h), k) : h; }
  return makeTerrain(world, H, HB);
}

function erode(H, N, drops, rng, maskFn) {
  const R = 2, brush = []; let ws = 0; for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) { const d = Math.hypot(x, y); if (d <= R) { brush.push([x, y, 1 - d / (R + 0.5)]); ws += 1 - d / (R + 0.5); } }
  for (const b of brush) b[2] /= ws;
  for (let n = 0; n < drops; n++) {
    let x = 4 + rng() * (N - 9), y = 4 + rng() * (N - 9), dx = 0, dy = 0, v = 1, w = 1, s = 0;
    for (let k = 0; k < 42; k++) {
      const i = x | 0, j = y | 0, u = x - i, t = y - j, o = j * N + i, a = H[o], b = H[o + 1], c = H[o + N], d = H[o + N + 1];
      const gx = (b - a) * (1 - t) + (d - c) * t, gy = (c - a) * (1 - u) + (d - b) * u, h0 = a * (1 - u) * (1 - t) + b * u * (1 - t) + c * (1 - u) * t + d * u * t;
      dx = dx * 0.12 - gx * 0.88; dy = dy * 0.12 - gy * 0.88; const l = Math.hypot(dx, dy); if (l < 1e-5) break; dx /= l; dy /= l;
      const nx = x + dx, ny = y + dy; if (nx < 3 || ny < 3 || nx > N - 5 || ny > N - 5) break;
      const ni = nx | 0, nj = ny | 0, nu = nx - ni, nt = ny - nj, no = nj * N + ni, h1 = H[no] * (1 - nu) * (1 - nt) + H[no + 1] * nu * (1 - nt) + H[no + N] * (1 - nu) * nt + H[no + N + 1] * nu * nt, dh = h1 - h0;
      const cap = Math.max(-dh, 0.02) * v * w * 5.0, m = maskFn(i, j);
      if (s > cap || dh > 0) { const dep = dh > 0 ? Math.min(dh, s) : (s - cap) * 0.28; s -= dep; const q = dep * m; H[o] += q * (1 - u) * (1 - t); H[o + 1] += q * u * (1 - t); H[o + N] += q * (1 - u) * t; H[o + N + 1] += q * u * t; }
      else { const er = Math.min((cap - s) * 0.24, -dh) * m; for (const q of brush) H[(j + q[1]) * N + i + q[0]] -= er * q[2]; s += er; }
      v = Math.sqrt(Math.max(0.04, v * v - dh * 0.9)); w *= 0.975; x = nx; y = ny;
    }
  }
}

// 二次Bスプライン補間（WGSL の heightA と同じ式）
function bspl(H, N, ext, cell, x, z) {
  const u = (x + ext) / cell - 0.5, v = (z + ext) / cell - 0.5, i = Math.round(u), j = Math.round(v), a = u - i, b = v - j;
  const wx = [0.5 * (0.5 - a) ** 2, 0.75 - a * a, 0.5 * (0.5 + a) ** 2], wz = [0.5 * (0.5 - b) ** 2, 0.75 - b * b, 0.5 * (0.5 + b) ** 2]; let s = 0;
  for (let q = 0; q < 3; q++) for (let p = 0; p < 3; p++) s += wx[p] * wz[q] * H[clamp(j + q - 1, 0, N - 1) * N + clamp(i + p - 1, 0, N - 1)];
  return s;
}
function makeTerrain(world, H, HB) {
  const heightAt = (x, z) => { const e = Math.max(Math.abs(x), Math.abs(z)), m = sstep(900, 1008, e); let h = 0; if (m < 1) h += (1 - m) * bspl(H, NA, EXT, CELL, x, z); if (m > 0) h += m * bspl(HB, NB, EXTB, CELLB, x, z); return h; };
  const normalAt = (x, z, d = 1) => { const a = heightAt(x - d, z) - heightAt(x + d, z), b = heightAt(x, z - d) - heightAt(x, z + d), l = Math.hypot(a, 2 * d, b); return [a / l, (2 * d) / l, b / l]; };
  const slopeAt = (x, z) => { const n = normalAt(x, z, 1.5); return Math.acos(clamp(n[1], -1, 1)); };
  // くぼみ解析：広い平均との差（TPI）→ 遮蔽と環境遮蔽
  const wide = boxBlur(boxBlur(H, NA, 13), NA, 13), mid = boxBlur(boxBlur(H, NA, 4), NA, 4);
  const shelter = new Float32Array(NA * NA), ao = new Float32Array(NA * NA);
  for (let k = 0; k < NA * NA; k++) { const t = H[k] - wide[k], s = H[k] - mid[k]; shelter[k] = sstep(0.8, 5.2, -t); ao[k] = clamp(1 - 0.048 * Math.max(0, -t) - 0.24 * Math.max(0, -s), 0.55, 1); }
  const smp = (F, x, z) => { const u = clamp((x + EXT) / CELL - 0.5, 0, NA - 1.001), v = clamp((z + EXT) / CELL - 0.5, 0, NA - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * NA + i; return (F[o] * (1 - a) + F[o + 1] * a) * (1 - b) + (F[o + NA] * (1 - a) + F[o + NA + 1] * a) * b; };
  const flow = solveFlow(H, seedless(world));
  return { H, HB, heightAt, normalAt, slopeAt, shelter, ao, shelterAt: (x, z) => smp(shelter, x, z), flow, flowAt: (x, z, wx, wz) => flowAt(flow, x, z, wx, wz) };
}
const seedless = (w) => w;
function boxBlur(A, N, r) { const T = new Float32Array(N * N), O = new Float32Array(N * N), w = 1 / (2 * r + 1); for (let j = 0; j < N; j++) { let s = 0; for (let i = -r; i <= r; i++) s += A[j * N + clamp(i, 0, N - 1)]; for (let i = 0; i < N; i++) { T[j * N + i] = s * w; s += A[j * N + Math.min(N - 1, i + r + 1)] - A[j * N + Math.max(0, i - r)]; } } for (let i = 0; i < N; i++) { let s = 0; for (let j = -r; j <= r; j++) s += T[clamp(j, 0, N - 1) * N + i]; for (let j = 0; j < N; j++) { O[j * N + i] = s * w; s += T[Math.min(N - 1, j + r + 1) * N + i] - T[Math.max(0, j - r) * N + i]; } } return O; }

// 流れ場：∇·(h(W+∇φ))=0 を解く。h=大気層の厚さ（丘の上で薄い→風が速い）。東風・南風の2基底を解き、実時間では線形合成する
function solveFlow(H) {
  const N = NW, c = 8, h = new Float32Array(N * N), T = 78;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let q = 0; q < 4; q++) for (let p = 0; p < 4; p++) s += H[(j * 4 + q) * NA + i * 4 + p]; h[j * N + i] = clamp(T - s / 16, 14, 90); }
  const out = new Float32Array(N * N * 4), solve = (wx, wz) => {
    const f = new Float32Array(N * N), at = (i, j) => clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1);
    for (let it = 0; it < 260; it++) for (let p = 0; p < 2; p++) for (let j = 1; j < N - 1; j++) for (let i = 1 + ((j + p) & 1); i < N - 1; i += 2) {
      const o = j * N + i, e = (h[o] + h[o + 1]) * 0.5, w = (h[o] + h[o - 1]) * 0.5, s = (h[o] + h[o + N]) * 0.5, n = (h[o] + h[o - N]) * 0.5;
      const rhs = -((e - w) * wx + (s - n) * wz) * c; const g = (e * f[o + 1] + w * f[o - 1] + s * f[o + N] + n * f[o - N] - rhs) / (e + w + s + n); f[o] += 1.86 * (g - f[o]);
    }
    return (i, j) => [wx + (f[at(i + 1, j)] - f[at(i - 1, j)]) / (2 * c), wz + (f[at(i, j + 1)] - f[at(i, j - 1)]) / (2 * c)];
  };
  // rhs の符号：∇·(h∇φ) = -∇h·W
  const X = solve(1, 0), Z = solve(0, 1);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = X(i, j), b = Z(i, j), o = (j * N + i) * 4; out[o] = a[0]; out[o + 1] = a[1]; out[o + 2] = b[0]; out[o + 3] = b[1]; }
  return out;
}
function flowAt(F, x, z, wx, wz) { const N = NW, u = clamp((x + EXT) / 8 - 0.5, 0, N - 1.001), v = clamp((z + EXT) / 8 - 0.5, 0, N - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, g = (k) => { const o = (j * N + i) * 4 + k; return (F[o] * (1 - a) + F[o + 4] * a) * (1 - b) + (F[o + N * 4] * (1 - a) + F[o + N * 4 + 4] * a) * b; }; return [g(0) * wx + g(2) * wz, g(1) * wx + g(3) * wz]; }

// 道・畑・空き地を field テクスチャへ焼く
export function bakeFields(world, T) {
  const N = NA, f0 = new Uint8Array(N * N * 4), f1 = new Uint8Array(N * N * 4), road = new Float32Array(N * N).fill(16);
  for (const r of world.roads) { const P = r.pts, w = r.width / 2; for (let k = 0; k < P.length - 1; k++) { const a = P[k], b = P[k + 1], pad = w + 17, x0 = Math.min(a[0], b[0]) - pad, x1 = Math.max(a[0], b[0]) + pad, z0 = Math.min(a[1], b[1]) - pad, z1 = Math.max(a[1], b[1]) + pad; const i0 = Math.max(0, Math.floor((x0 + EXT) / CELL)), i1 = Math.min(N - 1, Math.ceil((x1 + EXT) / CELL)), j0 = Math.max(0, Math.floor((z0 + EXT) / CELL)), j1 = Math.min(N - 1, Math.ceil((z1 + EXT) / CELL)), dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = -EXT + (i + 0.5) * CELL, z = -EXT + (j + 0.5) * CELL, t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L, 0, 1), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) - w; if (d < road[j * N + i]) road[j * N + i] = d; } } }
  const allow = new Float32Array(N * N).fill(1), pid = new Uint8Array(N * N), edge = new Float32Array(N * N).fill(-8), pnear = new Uint8Array(N * N);
  world.parcels.forEach((p, k) => { const id = k + 1, xs = p.poly.map((q) => q[0]), zs = p.poly.map((q) => q[1]); const i0 = Math.max(0, Math.floor((Math.min(...xs) + EXT) / CELL) - 4), i1 = Math.min(N - 1, Math.ceil((Math.max(...xs) + EXT) / CELL) + 4), j0 = Math.max(0, Math.floor((Math.min(...zs) + EXT) / CELL) - 4), j1 = Math.min(N - 1, Math.ceil((Math.max(...zs) + EXT) / CELL) + 4); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const o = j * N + i, x = -EXT + (i + 0.5) * CELL, z = -EXT + (j + 0.5) * CELL, d = polyDist(p.poly, x, z); if (d > 0) pid[o] = id; if (d > edge[o]) { edge[o] = d; pnear[o] = id; } } }); // edge は畑の縁までの符号つき距離：補間して使うので縁が階段にならない
  for (const c of world.clears) { const R = Math.hypot(c.w, c.d) / 2 + 3, i0 = Math.max(0, Math.floor((c.x - R + EXT) / CELL)), i1 = Math.min(N - 1, Math.ceil((c.x + R + EXT) / CELL)), j0 = Math.max(0, Math.floor((c.z - R + EXT) / CELL)), j1 = Math.min(N - 1, Math.ceil((c.z + R + EXT) / CELL)), cs = Math.cos(c.yaw || 0), sn = Math.sin(c.yaw || 0); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = -EXT + (i + 0.5) * CELL - c.x, z = -EXT + (j + 0.5) * CELL - c.z, u = Math.abs(x * cs - z * sn) - c.w / 2, v = Math.abs(x * sn + z * cs) - c.d / 2, d = c.round ? Math.hypot(x, z) - c.w / 2 : Math.max(u, v); const m = sstep(-0.4, 1.6, d); allow[j * N + i] = Math.min(allow[j * N + i], m); } }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const o = j * N + i, x = -EXT + (i + 0.5) * CELL, z = -EXT + (j + 0.5) * CELL, q = o * 4; const dr = Math.abs(z - riverZ(x)) - riverHalf(x);
    const id = pid[o]; f0[q] = pnear[o]; f0[q + 1] = Math.round(255 * clamp(0.5 + edge[o] / 16, 0, 1));
    f0[q + 2] = Math.round(255 * clamp(0.5 + 0.5 * fbm(x / 34, z / 34, 3, world.seed + 71), 0, 1)); f0[q + 3] = Math.round((clamp(road[o], -1, 15) + 1) / 16 * 255);
    const wet = 1 - sstep(0, 26, dr); f1[q] = Math.round(255 * allow[o] * sstep(-0.6, 1.2, dr)); f1[q + 1] = Math.round(255 * wet); f1[q + 2] = Math.round(255 * T.ao[o]); f1[q + 3] = Math.round(255 * T.shelter[o]);
  }
  const at = (x, z) => { const i = clamp(Math.round((x + EXT) / CELL - 0.5), 0, N - 1), j = clamp(Math.round((z + EXT) / CELL - 0.5), 0, N - 1), o = j * N + i; return { road: road[o], allow: allow[o], parcel: pid[o], river: Math.abs(z - riverZ(x)) - riverHalf(x) }; };
  return { f0, f1, road, at };
}
export function polyDist(P, x, z) { let inside = false, d = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[i], [bx, bz] = P[j]; if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside; const ex = bx - ax, ez = bz - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); } return inside ? d : -d; }
