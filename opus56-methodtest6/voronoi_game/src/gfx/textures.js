import * as THREE from 'three';
import { rng } from '../core/rng.js';
import { oklch } from './color.js';

// 継ぎ目のない3次元ノイズ（rgb=傾き, a=値）。1回読むだけで凸凹の向きと濃淡が両方とれる
export function noiseTexture() {
  const N = 64, val = new Float32Array(N * N * N), r = rng(77);
  for (const [cells, amp] of [[8, 0.62], [16, 0.3], [32, 0.14]]) {
    const g = new Float32Array(cells ** 3 * 3);
    for (let i = 0; i < g.length; i += 3) { const d = r.dir(); g[i] = d[0]; g[i + 1] = d[1]; g[i + 2] = d[2]; }
    const k = N / cells, w = new Float32Array(k), f = new Float32Array(k);
    for (let i = 0; i < k; i++) { const t = (i + 0.5) / k; f[i] = t; w[i] = t * t * t * (t * (t * 6 - 15) + 10); }
    const G = (x, y, z, dx, dy, dz) => { const i = (((z % cells) * cells + (y % cells)) * cells + (x % cells)) * 3; return g[i] * dx + g[i + 1] * dy + g[i + 2] * dz; };
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const X = (x / k) | 0, Y = (y / k) | 0, Z = (z / k) | 0, a = x % k, b = y % k, c = z % k, fx = f[a], fy = f[b], fz = f[c], u = w[a], v = w[b], q = w[c];
      const l = (p, s, t) => p + (s - p) * t;
      const m = l(l(G(X, Y, Z, fx, fy, fz), G(X + 1, Y, Z, fx - 1, fy, fz), u), l(G(X, Y + 1, Z, fx, fy - 1, fz), G(X + 1, Y + 1, Z, fx - 1, fy - 1, fz), u), v);
      const n = l(l(G(X, Y, Z + 1, fx, fy, fz - 1), G(X + 1, Y, Z + 1, fx - 1, fy, fz - 1), u), l(G(X, Y + 1, Z + 1, fx, fy - 1, fz - 1), G(X + 1, Y + 1, Z + 1, fx - 1, fy - 1, fz - 1), u), v);
      val[(z * N + y) * N + x] += amp * l(m, n, q);
    }
  }
  const d = new Uint8Array(N * N * N * 4), at = (x, y, z) => val[((z & 63) * N + (y & 63)) * N + (x & 63)];
  const b = (v) => Math.max(0, Math.min(255, Math.round(v * 127.5 + 127.5)));
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
    d[i] = b((at(x + 1, y, z) - at(x - 1, y, z)) * 3.2); d[i + 1] = b((at(x, y + 1, z) - at(x, y - 1, z)) * 3.2); d[i + 2] = b((at(x, y, z + 1) - at(x, y, z - 1)) * 3.2); d[i + 3] = b(at(x, y, z) * 1.55);
  }
  return tex3(d, N, true);
}
// 石の粒・水晶のつぶ用（r=いちばん近い点までの距離, g=境目までの近さ, b=粒ごとの乱数, a=別の乱数）
export function cellTexture() {
  const N = 48, C = 8, k = N / C, r = rng(99), p = new Float32Array(C ** 3 * 5), d = new Uint8Array(N * N * N * 4);
  for (let i = 0; i < p.length; i++) p[i] = r();
  for (let z = 0, i = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
    const fx = (x + 0.5) / k, fy = (y + 0.5) / k, fz = (z + 0.5) / k, X = fx | 0, Y = fy | 0, Z = fz | 0;
    let a = 9, b = 9, id = 0;
    for (let c = -1; c < 2; c++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) {
      const q = ((((Z + c + C) % C) * C + ((Y + e + C) % C)) * C + ((X + f + C) % C)) * 5;
      const dx = X + f + p[q] - fx, dy = Y + e + p[q + 1] - fy, dz = Z + c + p[q + 2] - fz, s = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (s < a) { b = a; a = s; id = q; } else if (s < b) b = s;
    }
    d[i] = Math.min(255, a * 200); d[i + 1] = Math.min(255, (b - a) * 330); d[i + 2] = p[id + 3] * 255; d[i + 3] = p[id + 4] * 255;
  }
  return tex3(d, N, true);
}
// 粒ごとの向き（きらめき用。補間しない）
export function facetTexture() {
  const N = 32, r = rng(5), d = new Uint8Array(N * N * N * 4);
  for (let i = 0; i < d.length; i += 4) { const v = r.dir(); d[i] = v[0] * 127 + 128; d[i + 1] = v[1] * 127 + 128; d[i + 2] = v[2] * 127 + 128; d[i + 3] = r() * 255; }
  const t = tex3(d, N, false); t.minFilter = t.magFilter = THREE.NearestFilter;
  return t;
}
function tex3(d, N, mip) {
  const t = new THREE.Data3DTexture(d, N, N, N);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.generateMipmaps = mip; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}

// 岩の中の色。横＝表面からの深さ（0=外皮, 1=中心）、縦＝色の組
// 本物のめのうの順番に学ぶ：外皮 → 細い同心のしま → 白い石英 → 水晶
export const PALS = [
  { name: 'もも', H: 8, C: 0.13, L: 0.68, H2: 40 }, { name: 'だいだい', H: 58, C: 0.14, L: 0.74, H2: 25 },
  { name: 'はちみつ', H: 85, C: 0.13, L: 0.82, H2: 60 }, { name: 'わかば', H: 152, C: 0.115, L: 0.72, H2: 185 },
  { name: 'みずいろ', H: 212, C: 0.1, L: 0.76, H2: 175 }, { name: 'あお', H: 256, C: 0.14, L: 0.62, H2: 225 },
  { name: 'すみれ', H: 303, C: 0.14, L: 0.62, H2: 340 }, { name: 'ばら', H: 350, C: 0.16, L: 0.64, H2: 310 },
];
export function rampTexture() {
  const W = 512, d = new Uint8Array(W * PALS.length * 4);
  PALS.forEach((p, row) => {
    const r = rng(row * 31 + 5), bands = [];
    let u = 0.0;
    while (u < 0.62) {
      const w = r() < 0.55 ? r.range(0.006, 0.016) : r.range(0.02, 0.055), k = r();
      // 明るい帯と濃い帯を、だいたい交互に。ときどき乳白とへり色が入る
      const pale = bands.length % 2 === 0;
      bands.push({ u, w, L: pale ? r.range(0.86, 0.94) : p.L + r.range(-0.1, 0.1), C: pale ? r.range(0.02, 0.05) : p.C * r.range(0.75, 1.1), H: k < 0.25 ? p.H2 : p.H + r.range(-10, 10) });
      u += w;
    }
    for (let i = 0; i < W; i++) {
      const x = i / W;
      let b = bands[0];
      for (const q of bands) if (q.u <= x) b = q;
      let c, a;
      if (x < 0.62) {
        const fine = 0.012 * Math.sin(x * 900) + 0.01 * Math.sin(x * 2100);
        c = oklch(b.L + fine, b.C, b.H); a = 0;
        if (x > 0.5) a = (x - 0.5) / 0.12;
      } else { const t = (x - 0.62) / 0.38; c = oklch(0.92 - t * 0.2, 0.035 + t * p.C * 0.9, p.H); a = 1; }
      const e = (v) => Math.round(Math.sqrt(Math.min(1, v)) * 255); // 平方根で入れて、読むときに二乗する
      const o = (row * W + i) * 4; d[o] = e(c[0]); d[o + 1] = e(c[1]); d[o + 2] = e(c[2]); d[o + 3] = a * 255;
    }
  });
  const t = new THREE.DataTexture(d, W, PALS.length, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}
