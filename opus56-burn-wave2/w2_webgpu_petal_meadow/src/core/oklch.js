// 全ての色は OKLCH で定義し、ここで線形sRGB / sRGB8 に変換する。
export function oklabToLinear(L, a, b) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
}
// 色域外は彩度を下げて収める（明度と色相を保つ）
export function oklch(L, C, H) {
  const h = (H * Math.PI) / 180; let c = C, rgb;
  for (let i = 0; i < 24; i++) { rgb = oklabToLinear(L, c * Math.cos(h), c * Math.sin(h)); if (Math.min(...rgb) >= -0.0005 && Math.max(...rgb) <= 1.0005) break; c *= 0.94; }
  return rgb.map((v) => Math.min(1, Math.max(0, v)));
}
export const toS = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
// [L,C,H] → sRGB8 を u32 に詰める（a は 0..1）
export function pack(lch, a = 1) { const c = oklch(lch[0], lch[1], lch[2]).map((v) => Math.round(toS(v) * 255)); return ((Math.round(a * 255) << 24) | (c[2] << 16) | (c[1] << 8) | c[0]) >>> 0; }
export const mixLch = (a, b, t) => { let dh = ((b[2] - a[2] + 540) % 360) - 180; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + dh * t]; };
export const vary = (lch, rng, dL = 0.03, dC = 0.015, dH = 6) => [lch[0] + (rng() - 0.5) * 2 * dL, Math.max(0.004, lch[1] + (rng() - 0.5) * 2 * dC), lch[2] + (rng() - 0.5) * 2 * dH];
