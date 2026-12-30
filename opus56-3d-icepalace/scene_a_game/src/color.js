// 色は全て OKLCH(L, C, H°) で定義する。純白・純黒・彩度0は使わない（oklch() が検査して弾く）
import { Vector3 } from 'three';
export const PAL = {}; // 使用した色の台帳（検証フックから監査できる）
export function oklch(L, C, H, k = 1, name) {
  if (!(C > 0.0005) || L >= 0.9995 || L <= 0.02) throw new Error(`色規約違反 L=${L} C=${C}`);
  const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  let l = L + .3963377774 * a + .2158037573 * b, m = L - .1055613458 * a - .0638541728 * b, s = L - .0894841775 * a - 1.2914855480 * b;
  l = l ** 3; m = m ** 3; s = s ** 3;
  const v = new Vector3(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s);
  v.x = Math.max(v.x, 0); v.y = Math.max(v.y, 0); v.z = Math.max(v.z, 0);
  PAL[name || `${L}/${C}/${H}`] = [L, C, H];
  return v.multiplyScalar(k);
}
// GLSL定数としての埋め込み
export const O = (L, C, H, k = 1) => { const v = oklch(L, C, H, k); return `vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`; };
