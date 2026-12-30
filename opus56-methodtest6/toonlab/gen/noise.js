// 格子ノイズ。period に正の整数を渡すと格子が巻き戻り、1 タイルで厳密に連続する。
// period = 0 は巻き戻しなし（板 1 枚の内部など、継ぎ目が別の場所にある局所座標用）。

import { hash2, mix32 } from './hash.js';

const GX = [1, 0.9238795, 0.7071068, 0.3826834, 0, -0.3826834, -0.7071068, -0.9238795, -1, -0.9238795, -0.7071068, -0.3826834, 0, 0.3826834, 0.7071068, 0.9238795];
const GY = [0, 0.3826834, 0.7071068, 0.9238795, 1, 0.9238795, 0.7071068, 0.3826834, 0, -0.3826834, -0.7071068, -0.9238795, -1, -0.9238795, -0.7071068, -0.3826834];

function wrap(i, p) {
  if (p === 0) return i;
  const m = i % p;
  return m < 0 ? m + p : m;
}

/** 2D 勾配ノイズ -> おおよそ [-1, 1] */
export function noise2(seed, x, y, px = 0, py = 0) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const fx = x - xi;
  const fy = y - yi;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const x0 = wrap(xi, px);
  const x1 = wrap(xi + 1, px);
  const y0 = wrap(yi, py);
  const y1 = wrap(yi + 1, py);
  const a = hash2(seed, x0, y0) >>> 28;
  const b = hash2(seed, x1, y0) >>> 28;
  const c = hash2(seed, x0, y1) >>> 28;
  const d = hash2(seed, x1, y1) >>> 28;
  const na = GX[a] * fx + GY[a] * fy;
  const nb = GX[b] * (fx - 1) + GY[b] * fy;
  const nc = GX[c] * fx + GY[c] * (fy - 1);
  const nd = GX[d] * (fx - 1) + GY[d] * (fy - 1);
  const top = na + (nb - na) * u;
  const bot = nc + (nd - nc) * u;
  return (top + (bot - top) * v) * 1.5;
}

/** 2D fbm。周期は octave ごとに 2 倍されるので整数性が保たれる。 */
export function fbm2(seed, x, y, px, py, octaves, gain = 0.5) {
  let sum = 0;
  let amp = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o += 1) {
    sum += amp * noise2(mix32(seed + o * 0x9e37), x, y, px, py);
    norm += amp;
    amp *= gain;
    x *= 2; y *= 2; px *= 2; py *= 2;
  }
  return sum / norm;
}

/** 1D の値ノイズ -> [-1, 1]。line は独立な系列の番号（糸 1 本ごと、など）。 */
export function noise1(seed, line, x, p = 0) {
  const xi = Math.floor(x);
  const f = x - xi;
  const t = f * f * (3 - 2 * f);
  const a = hash2(seed, wrap(xi, p), line);
  const b = hash2(seed, wrap(xi + 1, p), line);
  return ((a + (b - a) * t) / 2147483648) - 1;
}
