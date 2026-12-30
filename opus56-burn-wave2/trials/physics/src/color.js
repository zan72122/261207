// 色は全て OKLCH(L 0-1, C 0-0.37, H 度) で定義する。純白・純黒・無彩色の灰は使わない。
export function oklin(L, C, H) {                       // → 線形 sRGB [r,g,b]（光の計算用）
  const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(v => Math.max(0, v));
}
const enc = v => v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
export function okrgb(L, C, H) { return oklin(L, C, H).map(v => Math.min(1, enc(v))); } // → sRGB 0-1
export function ok(L, C, H, a = 1) {                   // → Canvas2D 用の文字列
  const [r, g, b] = okrgb(L, C, H).map(v => Math.round(v * 255)); return `rgba(${r},${g},${b},${a})`;
}
// 溜まる物の6色（世界観の基準色。全部品で共有）
export const ITEM_COLORS = [
  [0.70, 0.20, 5],    // いちご（ピンク）
  [0.77, 0.16, 55],   // みかん
  [0.88, 0.16, 95],   // レモン
  [0.82, 0.15, 155],  // メロン（ミント）
  [0.74, 0.14, 235],  // そら（水色）
  [0.70, 0.16, 305],  // ぶどう（ラベンダー）
];
