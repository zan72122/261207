// 遠域（外側）の縞畑の区割り：common.wgsl の farParcel と同じ式を JS で引く。木や家を畑の真ん中へ置かないために使う
import { hash2 } from '../core/math.js';
const pcg = (v) => { const s = (Math.imul(v, 747796405) + 2891336453) >>> 0, w = Math.imul((s >>> ((s >>> 28) + 4)) ^ s, 277803737) >>> 0; return ((w >>> 22) ^ w) >>> 0; };
const q5 = (f) => f * f * f * (f * (f * 6 - 15) + 10);
// 雑音画像と同じ値（1単位=1格子、64周期、画素の半分だけずれる）
export const tn = (x, y, k) => { x -= 1 / 16; y -= 1 / 16; const i = Math.floor(x), j = Math.floor(y), u = q5(x - i), v = q5(y - j), h = (a, b) => hash2(a & 63, b & 63, 900 + k); return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
export function farField(x, z) { // 戻り値：縁までの距離 m（畑の中=正、野原=0）
  if (Math.max(Math.abs(x), Math.abs(z)) < 1000) return 0; const c = Math.cos(0.35), s = Math.sin(0.35), qx = c * x - s * z + (tn(x / 260, z / 260, 0) - 0.5) * 190, qz = s * x + c * z + (tn(x / 260, z / 260, 1) - 0.5) * 190;
  const cx = Math.floor(qx / 330), cz = Math.floor(qz / 210), fx = qx / 330 - cx, fz = qz / 210 - cz, h = (pcg((Math.imul((cx + 5000) >>> 0, 7919) + ((cz + 5000) >>> 0)) >>> 0) >>> 8) / 16777216;
  return h > 0.36 ? 0 : Math.min(Math.min(fx, 1 - fx) * 330, Math.min(fz, 1 - fz) * 210); }
