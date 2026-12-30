// 地形と「雪の高さ場」。雪は見た目だけでなく実データ（10cm格子）で、
// 配達で増え、雪だるまが通ると掘れ、屋根から落ちると山になる。
import * as THREE from 'three';
import { W, U, patch, WORLD_GLSL } from './look.js';
import { clamp, lerp, smooth, noise2, fbm2, rng, oklch, TAU } from './util.js';

export const POND = { x: 0.2, z: -12.4, rx: 3.7, rz: 2.35 };
const wob = x => 0.42 * Math.sin(x * 0.55 + 0.6) + 0.22 * Math.sin(x * 1.31 + 2);
export const cliffZ = [x => -5.15 + wob(x) * 0.7, x => -19.9 + wob(x + 7) * 0.7];
export const STEP = 2.2;

// 雪を除いた素の地面の高さ
export function h0(x, z) {
  const c1 = cliffZ[0](x), c2 = cliffZ[1](x);
  let y = STEP * smooth(c1 + 0.45, c1 - 0.45, z) + STEP * smooth(c2 + 0.45, c2 - 0.45, z);
  const ax = Math.abs(x);
  const side = Math.max(0, ax - 11.5);
  y += lerp(0.10, 0.035, smooth(-30, -42, z)) * Math.pow(side, 1.35) * (0.75 + 0.5 * noise2(x * 0.09 + 3, z * 0.09));
  const back = Math.max(0, -37.5 - z);
  y += 0.012 * Math.pow(back, 1.35) * (0.6 + 0.8 * noise2(x * 0.07, z * 0.07 + 5));
  y += 0.16 * (fbm2(x * 0.23, z * 0.23, 3) - 0.5) * smooth(0, 3, ax < 11.5 ? 3 : 3);
  // 手前へなだらかに落とす
  if (z > 9) y -= 0.07 * (z - 9) ** 1.6;
  const pd = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
  if (pd < 1.35) y = lerp(STEP - 0.10, y, smooth(0.94, 1.32, pd));
  return y;
}
export const terraceOf = z => (z > -5.2 ? 0 : z > -20 ? 1 : 2);

const N = W.NX * W.NZ;
export const field = {
  snow: new Float32Array(N), pack: new Float32Array(N), warm: new Float32Array(N), ao: new Float32Array(N).fill(1),
  target: new Float32Array(N), keep: new Float32Array(N).fill(1),
  half: new Uint16Array(N * 4), dirty: null,
};
const F = field;
const ix = x => (x - W.X0) / W.CELL, iz = z => (z - W.Z0) / W.CELL;
function mark(i0, j0, i1, j1) {
  const d = F.dirty;
  if (!d) F.dirty = [i0, j0, i1, j1];
  else { d[0] = Math.min(d[0], i0); d[1] = Math.min(d[1], j0); d[2] = Math.max(d[2], i1); d[3] = Math.max(d[3], j1); }
}
export const markAll = () => mark(0, 0, W.NX - 1, W.NZ - 1);

function bil(arr, x, z) {
  const fx = clamp(ix(x), 0, W.NX - 1.001), fz = clamp(iz(z), 0, W.NZ - 1.001);
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * W.NX + i;
  return lerp(lerp(arr[k], arr[k + 1], u), lerp(arr[k + W.NX], arr[k + W.NX + 1], u), v);
}
export const snowAt = (x, z) => bil(F.snow, x, z);
export const heightAt = (x, z) => h0(x, z) + bil(F.snow, x, z);

// 長方形のところを、まわりと同じ高さに平らにならす（そりの置き場所）
export function level(x, z, hx, hz) {
  let s = 0, n = 0; for (let a = -1; a <= 1; a += .25) for (const b of [-1.5, -1, 1, 1.5]) { s += heightAt(x + a * hx, z + b * hz); n++; } const L = s / n;
  eachIn(x, z, hx + .5, (k, wx, wz, dx, dz) => { const q = Math.max(Math.abs(dx) - hx, Math.abs(dz) - hz), t = 1 - smooth(-.1, .5, q); if (t > 0) { const v = Math.max(.02, L - h0(wx, wz)); F.snow[k] = lerp(F.snow[k], v, t); F.target[k] = lerp(F.target[k], v, t); } });
}
export function eachIn(x, z, r, fn) {
  const i0 = Math.max(0, Math.floor(ix(x - r))), i1 = Math.min(W.NX - 1, Math.ceil(ix(x + r)));
  const j0 = Math.max(0, Math.floor(iz(z - r))), j1 = Math.min(W.NZ - 1, Math.ceil(iz(z + r)));
  if (i1 < i0 || j1 < j0) return;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const wx = W.X0 + i * W.CELL, wz = W.Z0 + j * W.CELL;
    fn(j * W.NX + i, wx, wz, wx - x, wz - z);
  }
  mark(i0, j0, i1, j1);
}

// 雪だるまの通り道を彫る（両側に小さく盛り上がる）
export function carve(x, z, r, floor = 0.05, strength = 1) {
  const onPond = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) < 1;
  eachIn(x, z, r * 1.75, (k, wx, wz, dx, dz) => {
    const d = Math.hypot(dx, dz) / r;
    if (d < 1) {
      const t = 1 - smooth(0.62, 1, d);
      const fl = onPond ? 0 : floor;
      if (F.snow[k] > fl) F.snow[k] = lerp(F.snow[k], fl, t * strength);
      F.pack[k] = Math.max(F.pack[k], t);
    } else {
      const t = (1 - smooth(1.0, 1.75, d)) * smooth(0.9, 1.15, d);
      const cap = F.target[k] * 1.0 + 0.085;
      if (F.snow[k] < cap && F.target[k] > 0.04) F.snow[k] = lerp(F.snow[k], cap, t * 0.35 * strength);
    }
  });
}

// 雪の山を盛る。落ちてきた量そのものが高さになる
export function pile(x, z, r, h, seed = 0) {
  eachIn(x, z, r * 1.25, (k, wx, wz, dx, dz) => {
    const n = 0.78 + 0.44 * noise2(wx * 1.7 + seed, wz * 1.7);
    const d = Math.hypot(dx, dz) / (r * n);
    if (d < 1) { const a = h * Math.pow(1 - d * d, 1.4) * (0.85 + 0.3 * noise2(wx * 3.1, wz * 3.1 + seed)); F.snow[k] += a; F.target[k] += a; F.pack[k] *= 0.4; }
  });
}

// 崖を埋める雪の坂道。t:0→1
export const RAMPS = [{ x: 2.35, z0: -2.55, z1: -6.0, w: 1.75, y0: 0, y1: STEP }, { x: 0.45, z0: -17.1, z1: -20.9, w: 1.8, y0: STEP, y1: STEP * 2 }];
const rampBase = [null, null];
export function setRamp(n, t) {
  const R = RAMPS[n], cz = (R.z0 + R.z1) / 2, rr = Math.max(R.w * 1.6, (R.z0 - R.z1) / 2 + 0.6);
  if (!rampBase[n]) rampBase[n] = new Map();
  const B = rampBase[n];
  eachIn(R.x, cz, rr, (k, wx, wz) => {
    const u = clamp((R.z0 - wz) / (R.z0 - R.z1), -0.25, 1.1);
    const prof = lerp(R.y0, R.y1, smooth(-0.02, 1.0, u) * 0.5 + clamp(u) * 0.5) + 0.12;
    const side = 1 - smooth(R.w * 0.62, R.w * 1.55, Math.abs(wx - R.x) + 0.35 * (noise2(wx * 1.3, wz * 1.3) - 0.5));
    const ends = smooth(-0.22, 0.05, u) * (1 - smooth(1.0, 1.1, u));
    const need = Math.max(0, prof - h0(wx, wz) + 0.10 * (noise2(wx * 2.2, wz * 2.2) - 0.5)) * side * ends;
    if (!B.has(k)) B.set(k, F.snow[k]);
    const b = B.get(k), v = Math.max(b, lerp(b, need, t));
    if (v > F.snow[k]) { F.snow[k] = v; F.target[k] = Math.max(F.target[k], v); }
  });
  if (t >= 1) rampBase[n] = null;
}

// 降雪で全体が深くなる。keep(軒下・玄関は浅め)で重みづけ。
export function addSnowTarget(d) { for (let k = 0; k < N; k++) F.target[k] += d * F.keep[k]; }
let rowCur = 0;
export function settle(dt, rate) { // 数行ずつ、目標の深さへゆっくり近づく
  const rows = 84, j0 = rowCur, j1 = Math.min(W.NZ, rowCur + rows), pass = W.NZ / rows, a = 1 - Math.exp(-rate * dt * pass);
  for (let k = j0 * W.NX; k < j1 * W.NX; k++) { const s = F.snow[k], t = F.target[k]; if (s < t) { F.snow[k] = s + (t - s) * a * (1 - 0.55 * F.pack[k]); F.pack[k] *= 1 - a * 0.5; } }
  mark(0, j0, W.NX - 1, j1 - 1);
  rowCur = j1 >= W.NZ ? 0 : j1;
}

// --- 窓明かり（地面・壁・木に落ちるあたたかい光）---------------------------
export const lights = [];
export function addLight(x, z, r, k = 1) { const L = { x, z, r, k, v: 0, want: 0, last: -1 }; lights.push(L); return L; }
export function updateLights(dt) {
  for (const L of lights) {
    if (Math.abs(L.v - L.want) < 0.004 && L.last === L.v) continue;
    L.v = Math.abs(L.v - L.want) < 0.004 ? L.want : lerp(L.v, L.want, 1 - Math.exp(-3.2 * dt));
    if (Math.abs(L.v - L.last) < 0.03 && L.v !== L.want) continue;
    const d = L.v - Math.max(0, L.last); L.last = L.v;
    eachIn(L.x, L.z, L.r, (k, wx, wz, dx, dz) => { const q = Math.hypot(dx, dz * 1.12) / L.r; if (q < 1) F.warm[k] = Math.max(0, F.warm[k] + d * L.k * (1 - q) ** 2 * (1 + 1.2 * (1 - q))); });
  }
}
export function stampAO(x, z, r, v, hard = 0.45) { eachIn(x, z, r, (k, wx, wz, dx, dz) => { const q = Math.hypot(dx, dz) / r; if (q < 1) F.ao[k] *= 1 - v * (1 - smooth(hard, 1, q)); }); }
export function stampAOBox(x, z, hw, hd, rot, soft, v) {
  const c = Math.cos(rot), s = Math.sin(rot);
  eachIn(x, z, Math.hypot(hw, hd) + soft, (k, wx, wz, dx, dz) => {
    const lx = Math.abs(dx * c - dz * s) - hw, lz = Math.abs(dx * s + dz * c) - hd;
    const q = Math.hypot(Math.max(lx, 0), Math.max(lz, 0)); if (q < soft) F.ao[k] *= 1 - v * (1 - q / soft) ** 2;
  });
}
export function keepBox(x, z, hw, hd, rot, soft, keep, drift = 0) { // 家の足もと：積もりにくく、壁ぎわに吹きだまり
  const c = Math.cos(rot), s = Math.sin(rot);
  eachIn(x, z, Math.hypot(hw, hd) + soft, (k, wx, wz, dx, dz) => {
    const lx = Math.abs(dx * c - dz * s) - hw, lz = Math.abs(dx * s + dz * c) - hd;
    const q = Math.hypot(Math.max(lx, 0), Math.max(lz, 0)); if (q < soft) { F.keep[k] = Math.min(F.keep[k], lerp(keep, 1, q / soft)); }
  });
}

// --- 道（静的マスク）---------------------------------------------------------
const pathData = new Uint8Array(N * 4);
export function paintPath(pts, w) {
  for (let s = 0; s < pts.length - 1; s++) {
    const [ax, az] = pts[s], [bx, bz] = pts[s + 1], L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.12);
    for (let q = 0; q <= n; q++) {
      const x = lerp(ax, bx, q / n), z = lerp(az, bz, q / n), r = w * (0.88 + 0.25 * noise2(x * 0.9, z * 0.9));
      eachIn(x, z, r * 1.3, (k, wx, wz, dx, dz) => { const v = 255 * (1 - smooth(r * 0.72, r * 1.25, Math.hypot(dx, dz))); if (v > pathData[k * 4]) pathData[k * 4] = v; });
    }
  }
}
export const pathAt = k => pathData[k * 4] / 255;
export function initSnow() { // 最初の雪：道はうっすら掃いてあり、上の段ほど深い
  for (let j = 0; j < W.NZ; j++) for (let i = 0; i < W.NX; i++) {
    const k = j * W.NX + i, x = W.X0 + i * W.CELL, z = W.Z0 + j * W.CELL, t = terraceOf(z);
    const base = [0.16, 0.20, 0.24][t] + 0.10 * (fbm2(x * 0.5, z * 0.5, 3) - 0.5);
    const p = pathAt(k), pd = Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
    let s = lerp(base, 0.0, p * (t === 0 ? 1.0 : 0.45)); s *= lerp(0.5, 1, F.keep[k]);
    if (pd < 1.05) s = lerp(Math.max(0, 0.20 * (noise2(x * 0.75 + 4, z * 0.9) - 0.42)), s, smooth(0.93, 1.05, pd));
    F.snow[k] = Math.max(0, s); F.target[k] = F.snow[k]; F.pack[k] = 0; F.warm[k] = 0;
    if (pd < 1.25) pathData[k * 4] = 0;
    pathData[k * 4 + 1] = pd < 1.3 ? 255 * (1 - smooth(0.96, 1.02, pd)) : 0;
  }
  for (const L of lights) { L.v = 0; L.last = -1; L.want = 0; }
  if (pathTex) pathTex.needsUpdate = true;
  markAll();
}

// --- テクスチャ -------------------------------------------------------------
let snowTex, srcTex, pathTex, uploaded = false;
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer);
function toHalf(v) { if (v < 6.2e-5) return 0; f32[0] = v; const x = u32[0]; return ((x >> 13) - 0x1c000) & 0x7fff; }
function pack(i0, j0, i1, j1) { const h = F.half; for (let j = j0; j <= j1; j++) for (let i = i0, k = j * W.NX + i0; i <= i1; i++, k++) { const o = k * 4; h[o] = toHalf(F.snow[k]); h[o + 1] = toHalf(F.pack[k]); h[o + 2] = toHalf(F.warm[k]); h[o + 3] = toHalf(F.ao[k]); } }
export function initTextures() {
  pack(0, 0, W.NX - 1, W.NZ - 1);
  const mk = () => { const t = new THREE.DataTexture(F.half, W.NX, W.NZ, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; return t; };
  snowTex = mk(); snowTex.needsUpdate = true; srcTex = mk(); U.uSnowTex.value = snowTex;
  pathTex = new THREE.DataTexture(pathData, W.NX, W.NZ, THREE.RGBAFormat, THREE.UnsignedByteType); pathTex.minFilter = pathTex.magFilter = THREE.LinearFilter; pathTex.needsUpdate = true; U.uPathTex.value = pathTex;
  F.dirty = null;
}
const box = new THREE.Box2(), dst = new THREE.Vector2();
export function upload(renderer) {
  if (!F.dirty) return; const [a, b, c, d] = F.dirty; F.dirty = null; pack(a, b, c, d);
  if (!uploaded) { snowTex.needsUpdate = true; uploaded = true; return; }
  box.min.set(a, b); box.max.set(c + 1, d + 1); dst.set(a, b);
  renderer.copyTextureToTexture(srcTex, snowTex, box, dst);
}
export const forceReupload = () => { uploaded = false; markAll(); };

function noiseTexture() { // R:なめらかノイズ G:細かいノイズ B:粒の位相 A:粒の強さ（タイル可）
  const n = 256, d = new Uint8Array(n * n * 4), r = rng(77);
  const tile = (f, seed) => { const g = new Float32Array(f * f); const q = rng(seed); for (let i = 0; i < f * f; i++) g[i] = q(); return (x, y) => { const X = x * f / n, Y = y * f / n, xi = X | 0, yi = Y | 0; let u = X - xi, v = Y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const G = (a, b) => g[((b % f) * f) + (a % f)]; return lerp(lerp(G(xi, yi), G(xi + 1, yi), u), lerp(G(xi, yi + 1), G(xi + 1, yi + 1), u), v); }; };
  const A = [tile(8, 1), tile(16, 2), tile(32, 3), tile(64, 4)], B = [tile(64, 5), tile(128, 6)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const o = (y * n + x) * 4;
    d[o] = 255 * (A[0](x, y) * 0.5 + A[1](x, y) * 0.27 + A[2](x, y) * 0.15 + A[3](x, y) * 0.08);
    d[o + 1] = 255 * (B[0](x, y) * 0.55 + B[1](x, y) * 0.45); d[o + 2] = 255 * r(); d[o + 3] = 255 * Math.pow(r(), 3);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
function cobbleTexture() { // RGB:石の色 A:高さ
  const n = 512, d = new Uint8Array(n * n * 4), r = rng(5), g = 9, pts = [];
  for (let j = 0; j < g; j++) for (let i = 0; i < g; i++) pts.push([(i + 0.5 + (j % 2) * 0.5 + r.range(-0.17, 0.17)) / g, (j + 0.5 + r.range(-0.15, 0.15)) / g, r(), r()]);
  const cA = [0.78, 0.68, 0.60], cB = [0.62, 0.60, 0.67], cC = [0.86, 0.77, 0.66];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = x / n, v = y / n; let d1 = 9, d2 = 9, p = null;
    const cj = Math.floor(v * g);
    for (let jj = cj - 2; jj <= cj + 2; jj++) { const J = ((jj % g) + g) % g; for (let i = 0; i < g; i++) { const q = pts[J * g + i]; let dx = Math.abs(u - q[0] % 1); dx = Math.min(dx, 1 - dx); let dy = Math.abs(v - q[1]); dy = Math.min(dy, 1 - dy); const D = Math.pow(Math.pow(dx * g * 0.92, 2.6) + Math.pow(dy * g, 2.6), 1 / 2.6); if (D < d1) { d2 = d1; d1 = D; p = q; } else if (D < d2) d2 = D; } }
    const e = smooth(0.02, 0.26, d2 - d1), top = e * (0.86 + 0.14 * (1 - d1)), n1 = noise2(x * 0.09, y * 0.09) * 0.16 + noise2(x * 0.35, y * 0.35) * 0.08;
    const o = (y * n + x) * 4;
    for (let c = 0; c < 3; c++) { let col = lerp(lerp(cA[c], cB[c], p[2]), cC[c], p[3] * 0.6) * (0.86 + n1); col = lerp([0.46, 0.40, 0.42][c], col, e); d[o + c] = 255 * clamp(col); }
    d[o + 3] = 255 * top;
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

export function buildGround(scene) {
  U.uNoise.value = noiseTexture();
  initTextures();
  const xs = []; for (let i = 0; i <= 140; i++) xs.push(-14 + i * 0.2); let e = 0.3; for (let x = 14; x < 70;) { x += e; e *= 1.32; xs.push(x); xs.unshift(-x); }
  const zs = []; { let z = 17; while (z > 10.01) { zs.push(z); z -= 1; } } for (let z = 10; z >= -41.01; z -= 0.2) zs.push(+z.toFixed(2)); { let z = -41, s = 0.35; while (z > -85) { z -= s; s *= 1.3; zs.push(z); } }
  const mat = patch(new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0 }), {
    key: 'ground', dust: 0, rim: 0, uniforms: { uCobble: { value: cobbleTexture() }, uIceT: U.uTime },
    vertPars: `uniform sampler2D uSnowTex; varying vec3 vBaseN; ${WORLD_GLSL}`,
    vert: `vBaseN = normal; transformed.y += texture2D(uSnowTex, worldUV(position.xz)).r;`,
    fragPars: `varying vec3 vBaseN; uniform sampler2D uPathTex, uCobble; vec3 gN; float gIce; float gSnow; float gRough; vec3 gSpark;`,
    frag: `
      vec2 suv = worldUV(vWPos.xz); vec2 tx = vec2(1.0/${W.NX.toFixed(1)}, 1.0/${W.NZ.toFixed(1)});
      vec4 pth = texture2D(uPathTex, suv);
      float hx = texture2D(uSnowTex, suv + vec2(tx.x,0.)).r - texture2D(uSnowTex, suv - vec2(tx.x,0.)).r;
      float hz = texture2D(uSnowTex, suv + vec2(0.,tx.y)).r - texture2D(uSnowTex, suv - vec2(0.,tx.y)).r;
      vec2 grad = -vBaseN.xz / max(vBaseN.y, 0.2) + vec2(hx, hz) / ${(W.CELL * 2).toFixed(2)};
      vec4 n1 = texture2D(uNoise, vWPos.xz * 0.115); vec4 n2 = texture2D(uNoise, vWPos.xz * 0.52 + 0.37);
      float e2 = 0.012;
      float nb = n2.g; float nbx = texture2D(uNoise, vWPos.xz * 0.52 + 0.37 + vec2(e2,0.)).g, nbz = texture2D(uNoise, vWPos.xz * 0.52 + 0.37 + vec2(0.,e2)).g;
      float sd = fieldS.r;
      gSnow = smoothstep(0.012, 0.075, sd + (n2.r - 0.5) * 0.045);
      gIce = pth.g * (1.0 - smoothstep(0.004, 0.03, sd));
      // 地面の下地（石畳／冬の草地）
      vec4 cob = texture2D(uCobble, vWPos.xz * 0.40);
      vec3 grass = mix(vec3(0.150,0.165,0.085), vec3(0.235,0.200,0.115), n1.r) * (0.75 + 0.5 * n2.g);
      vec3 bare = mix(grass, cob.rgb, smoothstep(0.35, 0.6, pth.r + (n2.r - 0.5) * 0.2));
      bare = mix(bare, bare * vec3(0.80,0.84,0.95), 0.35);
      // 崖の地肌
      float steep = smoothstep(0.75, 0.55, vBaseN.y);
      bare = mix(bare, mix(vec3(0.225,0.195,0.200), vec3(0.330,0.290,0.280), n2.r), steep);
      vec3 snowC = mix(vec3(0.835,0.875,0.955), vec3(0.905,0.925,0.965), n1.r);
      snowC = mix(snowC, vec3(0.70,0.79,0.94), fieldS.g * 0.50);
      snowC *= 1.0 - 0.10 * (1.0 - smoothstep(0.0, 0.25, sd));
      { vec2 q = (vWPos.xz - vec2(${POND.x.toFixed(2)},${POND.z.toFixed(2)})) / vec2(${POND.rx.toFixed(2)},${POND.rz.toFixed(2)}); bare = mix(vec3(0.50,0.66,0.78), bare, smoothstep(1.10, 1.45, length(q))); } // 池の縁は凍った水の色
      diffuseColor.rgb = mix(bare, snowC, gSnow);
      if (gIce > 0.001) {
        vec2 p = vWPos.xz; float cr = abs(texture2D(uNoise, p * 0.060 + 0.2).r - 0.5); float cr2 = abs(texture2D(uNoise, p * 0.145 + 0.7).r - 0.5);
        float crack = (1.0 - smoothstep(0.0, 0.010, cr)) * 0.75 + (1.0 - smoothstep(0.0, 0.010, cr2)) * 0.45;
        float deep = texture2D(uNoise, p * 0.05 + vec2(uTime * 0.004, 0.)).r;
        vec3 ice = mix(vec3(0.045,0.190,0.270), vec3(0.150,0.420,0.500), deep) + crack * vec3(0.30,0.40,0.44);
        float edge = 1.0 - smoothstep(0.75, 1.0, length((p - vec2(${POND.x.toFixed(2)},${POND.z.toFixed(2)})) / vec2(${POND.rx.toFixed(2)},${POND.rz.toFixed(2)})));
        ice = mix(vec3(0.52,0.70,0.78), ice, edge);
        diffuseColor.rgb = mix(diffuseColor.rgb, ice, gIce);
      }
      diffuseColor.rgb *= mix(vec3(0.42, 0.40, 0.62), vec3(1.0), fieldS.a);
      vec2 micro = vec2(nbx - nb, nbz - nb) / e2 * mix(0.10, 0.013, gSnow) * 0.35;
      grad += micro * (1.0 - gIce);
      if (gSnow < 0.98) { float cx = texture2D(uCobble, (vWPos.xz + vec2(0.02,0.)) * 0.40).a, cz = texture2D(uCobble, (vWPos.xz + vec2(0.,0.02)) * 0.40).a; grad += vec2(cx - cob.a, cz - cob.a) / 0.02 * 0.055 * pth.r * (1.0 - gSnow); }
      grad *= 1.0 - gIce * 0.85;
      gN = normalize(vec3(-grad.x, 1.0, -grad.y));
      gRough = mix(mix(0.72, 0.93, gSnow), 0.10, gIce);
      // 雪のきらめき
      vec3 vd = cameraPosition - vWPos; float vl = length(vd); vd /= vl; gSpark = vec3(0.0);
      { vec2 cell = vWPos.xz * 15.0; vec4 q = texture2D(uNoise, (floor(cell) + 0.5) / 256.0); vec2 f = fract(cell) - 0.5; float a = q.b * 6.283 + uTime * (0.25 + q.g * 0.5);
        float tw = pow(max(0.0, sin(a + dot(vd.xz, vec2(37.0, 53.0)))), 26.0); gSpark = vec3(tw * q.a * smoothstep(0.42, 0.05, length(f)) * gSnow * (1.0 - fieldS.g * 0.6) * smoothstep(0.55, 0.85, gN.y) * smoothstep(33.0, 21.0, vl)); }
    `,
  });
  const inner = mat.onBeforeCompile;
  mat.onBeforeCompile = sh => {
    inner(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <normal_fragment_maps>', `normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);`)
      .replace('roughnessFactor = mix(roughnessFactor, 0.92, dustK);', 'roughnessFactor = gRough;')
      .replace('#include <opaque_fragment>', `
        { // 雪の中を通る光：影側が青く沈みすぎないよう、透けた光を足す
          float wrap = clamp(dot(gN, uSunDir) * 0.5 + 0.5, 0.0, 1.0);
          outgoingLight += diffuseColor.rgb * uAmb * gSnow * (0.02 + 0.10 * wrap) * fieldS.a;
          outgoingLight += gSpark * (uSunCol * 0.55 + uAmb * 0.8 + uWarmCol * fieldS.b * uWarmK * 2.0) * uGlit;
          vec3 vd2 = normalize(cameraPosition - vWPos); float fr = 0.06 + 0.94 * pow(1.0 - max(0.0, dot(vd2, gN)), 4.0);
          vec3 rfl = reflect(-vd2, gN); vec3 skyr = mix(uSkyLow, uSkyMid, clamp(rfl.y * 2.0, 0.0, 1.0));
          outgoingLight = mix(outgoingLight, outgoingLight * 0.85 + mix(skyr, vec3(0.38, 1.00, 1.32) * dot(skyr, vec3(0.3, 0.5, 0.2)), 0.72) * 0.95, gIce * clamp(fr * 1.5, 0.0, 0.85));
          outgoingLight += uWarmCol * fieldS.b * uWarmK * 0.10 * gIce;
        }
        #include <opaque_fragment>`);
  };
  const cuts = [[0, zs.findIndex(z => z <= -5.8)], null, null]; const c2 = zs.findIndex(z => z <= -20.8); cuts[1] = [cuts[0][1], c2]; cuts[2] = [c2, zs.length - 1];
  const group = new THREE.Group();
  for (const [a, b] of cuts) {
    const nx = xs.length, nz = b - a + 1, pos = new Float32Array(nx * nz * 3), nor = new Float32Array(nx * nz * 3), idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
    let p = 0, t = 0;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const x = xs[i], z = zs[a + j], h = 0.06, y = h0(x, z);
      pos[p] = x; pos[p + 1] = y; pos[p + 2] = z;
      const gx = (h0(x + h, z) - h0(x - h, z)) / (2 * h), gz = (h0(x, z + h) - h0(x, z - h)) / (2 * h), l = Math.hypot(gx, 1, gz);
      nor[p] = -gx / l; nor[p + 1] = 1 / l; nor[p + 2] = -gz / l; p += 3;
      if (i < nx - 1 && j < nz - 1) { const k = j * nx + i; idx[t++] = k; idx[t++] = k + 1; idx[t++] = k + nx; idx[t++] = k + 1; idx[t++] = k + nx + 1; idx[t++] = k + nx; }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); g.boundingSphere.radius += 3;
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; group.add(m);
  }
  scene.add(group); return group;
}
