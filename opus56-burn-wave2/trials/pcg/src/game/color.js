import { Color, LinearSRGBColorSpace } from 'three';
// 色はすべて OKLCH で決める
function lin(L, C, H) {
  const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => Math.min(1, Math.max(0, v)));
}
export const ok = (L, C, H) => new Color().setRGB(...lin(L, C, H), LinearSRGBColorSpace);
export const css = (L, C, H, a = 1) => `rgba(${lin(L, C, H).map(v => Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055))).join(',')},${a})`;
export const PLANK = [null, [.80, .155, 78], [.68, .185, 22], [.60, .165, 285]]; // 長さ 1=はちみつ 2=さんご 3=すみれ
