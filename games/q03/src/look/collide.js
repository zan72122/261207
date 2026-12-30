// 外見側が姿勢から作る、当たりの形。揺れものだけがこれを避ける（体は動かない）。
import { J } from '../motion/rig.js';
export function pushCapsule(x, o, a, b, r) {
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x[o] - a[0], py = x[o + 1] - a[1], pz = x[o + 2] - a[2], L = bx * bx + by * by + bz * bz || 1e-9;
  let h = (px * bx + py * by + pz * bz) / L; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
  if (d < r && d > 1e-6) { const k = (r - d) / d; x[o] += dx * k; x[o + 1] += dy * k; x[o + 2] += dz * k; return true; } return false;
}
// 支えの面（地面・階段・樋）より内へ入らない
export function pushSupport(x, o, s, gap) {
  if (s.r > 0) {
    const cx = s.p[0] + s.n[0] * s.r, cy = s.p[1] + s.n[1] * s.r, cz = s.p[2] + s.n[2] * s.r, px = x[o] - cx, py = x[o + 1] - cy, pz = x[o + 2] - cz, t = px * s.t[0] + py * s.t[1] + pz * s.t[2];
    const dx = px - s.t[0] * t, dy = py - s.t[1] * t, dz = pz - s.t[2] * t, d = Math.sqrt(dx * dx + dy * dy + dz * dz), R = s.r - gap; if (d > R && d < s.r * 1.6) { const k = (R - d) / d; x[o] += dx * k; x[o + 1] += dy * k; x[o + 2] += dz * k; }
  } else { const d = (x[o] - s.p[0]) * s.n[0] + (x[o + 1] - s.p[1]) * s.n[1] + (x[o + 2] - s.p[2]) * s.n[2] - gap; if (d < 0) { x[o] -= s.n[0] * d; x[o + 1] -= s.n[1] * d; x[o + 2] -= s.n[2] * d; } }
}
const part = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export function limbs(wp) { // 骨の位置から作る当たり
  return { torso: [wp[J.hips], wp[J.neck], .118], head: wp[J.head], thighL: [wp[J.thighL], wp[J.shinL]], thighR: [wp[J.thighR], wp[J.shinR]], shinL: [wp[J.shinL], part(wp[J.shinL], wp[J.footL], .5)], shinR: [wp[J.shinR], part(wp[J.shinR], wp[J.footR], .5)], handL: wp[J.handL], handR: wp[J.handR] };
}
