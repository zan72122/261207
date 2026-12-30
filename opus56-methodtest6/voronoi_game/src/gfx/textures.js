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
// 本物のめのうの順番に学ぶ：外皮 → 広い帯と細い線の束がかわるがわる → 白い石英 → 水晶（空洞は 0.58 あたりから）
// H,C,L=主役の色  H2=差し色  A=差し色の[明るさ,あざやかさ]  D=締めの細い線[明るさ,あざやかさ,色]  M=乳白の色み  wide=広い帯の太さ  fine=細い線の束の多さ
export const PALS = [
  { name: 'もも', H: 26, C: 0.125, L: 0.77, H2: 62, A: [0.84, 0.105], D: [0.63, 0.15, 22], M: 72, wide: 1, fine: 0.5 },
  { name: 'だいだい', H: 58, C: 0.155, L: 0.76, H2: 38, A: [0.66, 0.17], D: [0.55, 0.15, 32], M: 82, wide: 1.25, fine: 0.4 },
  { name: 'はちみつ', H: 82, C: 0.145, L: 0.82, H2: 62, A: [0.72, 0.145], D: [0.58, 0.12, 55], M: 95, wide: 0.8, fine: 0.65 },
  { name: 'わかば', H: 155, C: 0.115, L: 0.73, H2: 190, A: [0.78, 0.09], D: [0.52, 0.1, 168], M: 120, wide: 1.1, fine: 0.5 },
  { name: 'みずいろ', H: 210, C: 0.1, L: 0.78, H2: 180, A: [0.83, 0.085], D: [0.57, 0.115, 232], M: 195, wide: 1, fine: 0.7 },
  { name: 'あお', H: 258, C: 0.15, L: 0.63, H2: 222, A: [0.77, 0.1], D: [0.48, 0.16, 266], M: 235, wide: 1.3, fine: 0.55 },
  { name: 'すみれ', H: 302, C: 0.15, L: 0.63, H2: 338, A: [0.77, 0.115], D: [0.48, 0.16, 296], M: 330, wide: 1.1, fine: 0.5 },
  { name: 'ばら', H: 356, C: 0.165, L: 0.67, H2: 322, A: [0.75, 0.13], D: [0.54, 0.18, 2], M: 25, wide: 0.9, fine: 0.6 },
];
export function rampTexture() {
  const W = 1024, d = new Uint8Array(W * PALS.length * 4), Z = 0.445;
  PALS.forEach((p, row) => {
    const r = rng(row * 31 + 5), B = [];
    let u = 0.03, kind = 0;
    const add = (w, L, C, H, soft, dL = 0) => { B.push({ u, w, L, C, H, soft, dL }); u += w; };
    const milk = (w, k = 1) => add(w, r.range(0.865, 0.92), r.range(0.03, 0.055) * k, p.M + r.range(-12, 12), r.range(0.001, 0.004), r.range(-0.03, 0.02));
    add(0.014, 0.88, 0.05, p.M, 0.002);
    while (u < Z) {
      const q = r();
      if (kind % 2 === 0) { // 広い帯：中でゆっくり濃くなる
        const w = r.range(0.026, 0.058) * p.wide;
        if (q < 0.62) add(w, p.L + r.range(-0.03, 0.05), p.C * r.range(0.9, 1.1), p.H + r.range(-7, 7), r.range(0.002, 0.008), r.range(-0.1, 0.12));
        else add(w * 0.8, p.A[0], p.A[1], p.H2, r.range(0.002, 0.008), r.range(-0.07, 0.08));
        if (r() < 0.6) add(r.range(0.003, 0.006), ...p.D, 0.0012);
        if (r() < 0.55) add(r.range(0.01, 0.028), p.L + 0.11, p.C * 0.55, r() < 0.4 ? p.H2 : p.H, 0.005, -0.05); // うすく色づいて透ける帯
        milk(r.range(0.005, 0.014));
      } else if (q < p.fine) { // 細い線の束
        const n = 3 + r.int(4), w = r.range(0.0035, 0.0065);
        for (let i = 0; i < n; i++) { const t = i / n; add(w * r.range(0.7, 1.5), p.L + 0.09 - t * 0.05, p.C * (0.55 + 0.4 * t), i % 3 === 2 ? p.H2 : p.H, 0.0012); milk(w * r.range(0.6, 1.6), 1.3); }
      } else milk(r.range(0.014, 0.03)); // 広い乳白
      kind++;
    }
    const lab = (b, x) => { const t = Math.min(1, Math.max(0, (x - b.u) / b.w)), h = (b.H * Math.PI) / 180; return [b.L + b.dL * (t - 0.5), b.C * Math.cos(h), b.C * Math.sin(h)]; };
    for (let i = 0; i < W; i++) {
      const x = (i + 0.5) / W; let c, a = 0;
      if (x < 0.02) c = oklch(p.L, p.C * 1.1, p.H); // いちばん外は、その石を代表する色（ひび・筋に使う。外皮にかくれて見えない）
      else if (x < Z) {
        let j = 0; while (j < B.length - 1 && B[j + 1].u <= x) j++;
        let v = lab(B[j], x); const nx = B[j + 1], pv = B[j - 1];
        const mixTo = (o, k) => { const w = lab(o, x); v = v.map((q, n) => q + (w[n] - q) * k); };
        if (nx && nx.u - x < nx.soft) mixTo(nx, 0.5 * (1 - (nx.u - x) / nx.soft)); else if (pv && x - B[j].u < B[j].soft) mixTo(pv, 0.5 * (1 - (x - B[j].u) / B[j].soft));
        c = oklch(v[0] + 0.007 * Math.sin(x * 1300), Math.hypot(v[1], v[2]), (Math.atan2(v[2], v[1]) * 180) / Math.PI);
        a = Math.max(0, (x - Z + 0.03) / 0.03) * 0.35;
      } else { // 白い石英から、色づいた水晶へ
        const t = Math.min(1, (x - Z) / 0.13), k = t * t * (3 - 2 * t); a = 0.35 + 0.65 * Math.min(1, t * 2.4);
        c = oklch(0.95 + (p.L + 0.06 - 0.95) * k, 0.02 + p.C * 0.95 * k, p.M + ((((p.H - p.M) % 360) + 540) % 360 - 180) * Math.min(1, k * 1.6));
      }
      const e = (v) => Math.round(Math.sqrt(Math.min(1, v)) * 255); // 平方根で入れて、読むときに二乗する
      const o = (row * W + i) * 4; d[o] = e(c[0]); d[o + 1] = e(c[1]); d[o + 2] = e(c[2]); d[o + 3] = a * 255;
    }
  });
  const t = new THREE.DataTexture(d, W, PALS.length, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.wrapS = THREE.ClampToEdgeWrapping; t.needsUpdate = true;
  return t;
}
