// 色は全て OKLCH で定義し、線形 sRGB へ変換する
import * as THREE from 'three';
export function oklch(L, C, h) {
  const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return new THREE.Vector3(Math.max(0, 4.0767416621 * l - 3.3077115913 * m + .2309699292 * s), Math.max(0, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s), Math.max(0, -.0041960863 * l - .7034186147 * m + 1.707614701 * s));
}
export const mul = (v, s) => v.clone().multiplyScalar(s);
