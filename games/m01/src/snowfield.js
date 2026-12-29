// 積もった雪。転がした跡はへこみ、縁は盛り上がり、降る雪でゆっくり埋まっていく。
import * as THREE from 'three';
import { clamp, fbm, noise3, smooth, sat, mix } from './util.js';

export const FW = 288, FH = 216, FX = -14, FZ = -9, FSX = 28, FSZ = 21;
const toHalf = THREE.DataUtils.toHalfFloat;

// 変化しない地形。遊び場は平らに近く、外へ行くほど雪の丘になる。
export function baseHeight(x, z) {
  const q = Math.hypot(x / 11.5, (z - 1) / 9.5);
  const flat = .34 * fbm(x * .2 + 3, 0, z * .27, 2) + .05 * noise3(x * .62 + z * .3, 4, z * .8);
  const hill = smooth(.9, 2.3, q) * (1.5 + 1.6 * fbm(x * .07 + 9, 2, z * .07, 3));
  return flat + (z > 8 ? hill * .15 : hill);
}

export class SnowField {
  constructor() {
    const n = FW * FH;
    this.d = new Float32Array(n); this.rest = new Float32Array(n); this.grain = new Float32Array(n);
    this.half = new Uint16Array(n);
    for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) this.grain[j * FW + i] = .5 + .5 * noise3(i * .37, 1, j * .37) + .35 * noise3(i * .9, 5, j * .9);
    this.tex = new THREE.DataTexture(this.half, FW, FH, THREE.RedFormat, THREE.HalfFloatType);
    this.tex.magFilter = this.tex.minFilter = THREE.LinearFilter; this.tex.needsUpdate = true;
    this.row = 0; this.dirty = false;
  }
  cell(x, z) { return [(x - FX) / FSX * FW - .5, (z - FZ) / FSZ * FH - .5]; }
  // その場所の雪面の高さ
  height(x, z) {
    const [u, v] = this.cell(x, z), i = clamp(Math.floor(u), 0, FW - 2), j = clamp(Math.floor(v), 0, FH - 2), a = sat(u - i), b = sat(v - j), q = j * FW + i, d = this.d;
    return baseHeight(x, z) + mix(mix(d[q], d[q + 1], a), mix(d[q + FW], d[q + FW + 1], a), b);
  }
  // 半径 r の玉で深さ depth の溝を掘る。返り値は「まっさらな雪だった割合」0..1
  carve(x, z, r, depth, ridge = .05) {
    const R = r * 1.45, sx = FSX / FW, sz = FSZ / FH, [u, v] = this.cell(x, z);
    const i0 = Math.max(1, Math.floor(u - R / sx)), i1 = Math.min(FW - 2, Math.ceil(u + R / sx)), j0 = Math.max(1, Math.floor(v - R / sz)), j1 = Math.min(FH - 2, Math.ceil(v + R / sz));
    let got = 0, all = 1e-6;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const q = Math.hypot((i - u) * sx, (j - v) * sz) / r, k = j * FW + i, o = this.d[k];
      if (q < 1) {
        const t = -depth * Math.pow(1 - q * q, .7) * (.85 + .15 * this.grain[k]);
        all -= t;
        if (o > t) { got += Math.min(o - t, -t); this.d[k] = t; }
      } else if (q < 1.45) {
        const h = ridge * Math.sin((q - 1) / .45 * Math.PI) * (.4 + .9 * this.grain[k]);
        if (o > -.02 && o < h) this.d[k] = h;
      }
      this.half[k] = toHalf(this.d[k]);
    }
    this.dirty = true;
    return sat(got / all);
  }
  // なだらかな盛り上がり（雪だるまの足もと、飾りの台座）
  mound(x, z, r, h, keep = true) {
    const sx = FSX / FW, sz = FSZ / FH, [u, v] = this.cell(x, z), R = r * 1.6;
    for (let j = Math.max(1, Math.floor(v - R / sz)); j <= Math.min(FH - 2, v + R / sz); j++) for (let i = Math.max(1, Math.floor(u - R / sx)); i <= Math.min(FW - 2, u + R / sx); i++) {
      const q = Math.hypot((i - u) * sx, (j - v) * sz) / r, t = h * smooth(1.6, .55, q) * (.92 + .16 * this.grain[j * FW + i]), k = j * FW + i;
      if (keep) this.rest[k] = Math.max(this.rest[k], t);
      if (this.d[k] < t) this.d[k] = t;
      this.half[k] = toHalf(this.d[k]);
    }
    this.dirty = true;
  }
  clearRest() { this.rest.fill(0); }
  // 降り積もる雪が跡を埋める（数行ずつ）
  update(dt, rate = .016) {
    const rows = 18, a = 1 - Math.exp(-rate * dt * FH / rows);
    for (let n = 0; n < rows; n++) {
      const j = this.row; this.row = (this.row + 1) % FH;
      if (j < 1 || j > FH - 2) continue;
      for (let i = 1; i < FW - 1; i++) {
        const k = j * FW + i, e = this.rest[k] - this.d[k];
        if (e !== 0) { this.d[k] = Math.abs(e) < .0015 ? this.rest[k] : this.d[k] + e * a + Math.sign(e) * .0004; this.half[k] = toHalf(this.d[k]); }
      }
    }
    this.tex.needsUpdate = true;
  }
}
