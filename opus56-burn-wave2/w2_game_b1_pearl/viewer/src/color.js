// color.js — every colour in the game is written as OKLCH and turned into linear light here (no pure white, black or neutral grey)
import * as THREE from 'three';
export function oklch(L, C, Hdeg) {
  const h = Hdeg * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.2914855480 * b) ** 3;
  return new THREE.Vector3(Math.max(0, 4.0767416621 * l - 3.3077115913 * m + .2309699292 * s), Math.max(0, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s), Math.max(0, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s));
}
export const lum = c => .2126 * c.x + .7152 * c.y + .0722 * c.z;
export function lightcol(C, H, p) { const c = oklch(.8, C, H); return c.multiplyScalar(p / lum(c)); }
export const css = (L, C, H, a = 1) => `oklch(${L} ${C} ${H} / ${a})`;
