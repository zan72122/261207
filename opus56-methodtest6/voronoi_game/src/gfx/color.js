// 色は全部 OKLCH で決める。返り値は線形 sRGB（光の計算に使う値）
export function oklch(L, C, H) {
  const h = (H * Math.PI) / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => Math.max(0, v));
}
export const mul = (c, k) => c.map((v) => v * k);
const enc = (v) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);
export const css = (L, C, H, a = 1) => { const c = oklch(L, C, H).map((v) => Math.round(Math.min(1, enc(v)) * 255)); return `rgba(${c.join(',')},${a})`; };
export const glsl = (L, C, H, k = 1) => `vec3(${oklch(L, C, H).map((v) => (v * k).toFixed(5)).join(',')})`;
// GLSL の中で {oklch(L,C,H)} と書いた所を値に置きかえる
export const withColors = (src) => src.replace(/\{oklch\(([^)]*)\)\}/g, (_, a) => glsl(...a.split(',').map(Number)));
