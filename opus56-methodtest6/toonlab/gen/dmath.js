// 決定論のための数学関数。
// Math.sin / pow / exp は ECMAScript 仕様上「実装依存の近似」なので、JS エンジンが違うと
// 末尾ビットがずれ得る。ここでは四則演算と floor だけで組み、どのエンジンでも同じ値にする。

const LN2 = 0.6931471805599453;
const TAU = 6.283185307179586;

/** 2^x （相対誤差 1e-9 程度） */
export function exp2(x) {
  const n = Math.floor(x);
  const f = (x - n) * LN2;
  let term = 1;
  let sum = 1;
  for (let k = 1; k <= 11; k += 1) { term *= f / k; sum += term; }
  let p = 1;
  let e = n < 0 ? -n : n;
  let b = n < 0 ? 0.5 : 2;
  while (e > 0) { if (e & 1) p *= b; b *= b; e >>= 1; }
  return sum * p;
}

/** log2(x), x > 0 */
export function log2(x) {
  let e = 0;
  while (x >= 1.4142135623730951) { x *= 0.5; e += 1; }
  while (x < 0.7071067811865476) { x *= 2; e -= 1; }
  const z = (x - 1) / (x + 1);
  const z2 = z * z;
  let term = z;
  let sum = 0;
  for (let k = 1; k <= 19; k += 2) { sum += term / k; term *= z2; }
  return e + (2 * sum) / LN2;
}

export function pow(x, y) { return x <= 0 ? 0 : exp2(log2(x) * y); }

export function sin(x) {
  x -= Math.floor(x / TAU + 0.5) * TAU; // [-pi, pi]
  if (x > TAU / 4) x = TAU / 2 - x;
  else if (x < -TAU / 4) x = -TAU / 2 - x;
  const x2 = x * x;
  return x * (1 - x2 / 6 * (1 - x2 / 20 * (1 - x2 / 42 * (1 - x2 / 72 * (1 - x2 / 110 * (1 - x2 / 156))))));
}

export function cos(x) { return sin(x + TAU / 4); }

export const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a, b, t) => a + (b - a) * t;
export function smooth(a, b, x) {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function srgbToLinear(c) { return c <= 0.04045 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4); }

// linear -> sRGB(0..255) は表引き＋線形補間。暗部の精度を保つため sqrt 領域で等間隔に刻む。
const LUT_N = 4096;
const LUT = new Float64Array(LUT_N + 2);
for (let i = 0; i <= LUT_N + 1; i += 1) {
  const l = (i / LUT_N) * (i / LUT_N);
  LUT[i] = 255 * (l <= 0.0031308 ? l * 12.92 : 1.055 * pow(l, 1 / 2.4) - 0.055);
}
export function linearToSrgb255(l) {
  if (l <= 0) return 0;
  if (l >= 1) return 255;
  const x = Math.sqrt(l) * LUT_N;
  const i = Math.floor(x);
  return LUT[i] + (LUT[i + 1] - LUT[i]) * (x - i);
}

/** '#rrggbb' -> linear RGB */
export function hexToLinear(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [srgbToLinear(((n >> 16) & 255) / 255), srgbToLinear(((n >> 8) & 255) / 255), srgbToLinear((n & 255) / 255)];
}
