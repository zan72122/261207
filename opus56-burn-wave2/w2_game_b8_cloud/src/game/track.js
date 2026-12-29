// 周回の線路と列車。弧長 0 = ホームの原点、増える向き = 進行方向（東へ出て、雲の上を回り、西から帰る）
import { add, sub, mul, norm, cross, clamp, smooth, lerp } from '../base/math.js';
export class Track {
  constructor(W) { this.p = W.loop; this.n = this.p.length / 3; this.L = W.loopLen; this.last = this.L - (this.n - 1) * 4; }
  mod(s) { s %= this.L; return s < 0 ? s + this.L : s; }
  at(s) { s = this.mod(s); const n = this.n; let i = Math.min(Math.floor(s / 4), n - 1), f = i === n - 1 ? (s - i * 4) / this.last : s / 4 - i; const g = (k) => { k = ((k % n) + n) % n; return [this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2]]; }; const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), o = [0, 0, 0]; for (let k = 0; k < 3; k++) o[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); return o; }
  dir(s, h = 3) { return norm(sub(this.at(s + h), this.at(s - h))); }
  // 車両の行列: 前後の台車の位置から。roll = 曲線での傾き
  car(s, half, roll = 0, bob = 0) { const a = this.at(s + half), b = this.at(s - half), z = norm(sub(a, b)); let x = norm(cross([0, 1, 0], z)), y = cross(z, x); if (roll) { const c = Math.cos(roll), q = Math.sin(roll), x2 = add(mul(x, c), mul(y, q)), y2 = add(mul(x, -q), mul(y, c)); x = x2; y = y2; } const o = add(mul(add(a, b), 0.5), mul(y, bob)); return new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, o[0], o[1], o[2], 1]); }
  curve(s) { const a = this.dir(s - 12), b = this.dir(s + 12); return a[0] * b[2] - a[2] * b[0]; } // 曲がり具合（左が負）
}
// 編成: 機関車・炭水車・展望車・客車5両。head = 機関車の先頭の弧長
export const OFF = { loco: 5.6, tender: 14.0, deck: 25.7, coach: 42.4, gap: 16.7 }, DECK_Y = 1.12;
export class Train {
  constructor(track, world, st) { this.t = track; this.w = world; this.head = -9999; this.v = 0; this.dist = 0; this.show = false; const W = world.m, T = W.train, P = W.pids, c0 = T.cars[3][0], stride = T.coachStride; this.cars = []; const add1 = (k, off, half, rw, po) => { const c = { k, off, half, rw, po, s: 0, m: world.ident, show: false }; this.cars.push(c); world.cars.push(c); };
    add1(0, OFF.loco, 3.4, 0.72, 0); add1(1, OFF.tender, 2.2, 0.42, 0); add1(2, OFF.deck, 5.4, 0.43, 0);
    let id = P.length; for (let i = 0; i < 5; i++) { let po = 0; if (i) { const sid = st.get(`coach_${i + 1}`) ?? st.get('coach_1'); po = id - c0; for (let j = 0; j < stride; j++) world.putPid(id++, P[c0 + j], sid); } add1(3, OFF.coach + i * OFF.gap, 5.4, 0.43, po); } world.syncPid(); this.deck = this.cars[2]; this.loco = this.cars[0]; }
  set(head, time) { const v = Math.abs(this.v); this.head = head; for (const c of this.cars) { const s = head - c.off, cv = this.t.curve(s), roll = clamp(cv * v * 0.0065, -0.075, 0.075), bob = v > 0.5 ? Math.sin(time * 7.3 + c.off) * 0.006 * Math.min(1, v / 14) : 0; c.m = this.t.car(s, c.half, roll, bob); c.s = this.dist; c.show = this.show; c.at = s; } }
  // 車両局所 → 世界
  pt(c, p) { const m = c.m; return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; }
  inv(c, p) { const m = c.m, x = p[0] - m[12], y = p[1] - m[13], z = p[2] - m[14]; return [m[0] * x + m[1] * y + m[2] * z, m[4] * x + m[5] * y + m[6] * z, m[8] * x + m[9] * y + m[10] * z]; }
  yaw(c) { return Math.atan2(c.m[8], c.m[10]); }
}
// 一周の速さの形: 0..T 秒で 0..1 をなめらかに（発車でじわり、駅の手前でゆっくり）
export function rideProfile(T, up = 6, down = 9) { const N = 600, a = new Float32Array(N + 1); let s = 0; for (let i = 1; i <= N; i++) { const t = ((i - 0.5) / N) * T; const v = smooth(0, up, t) * lerp(0.03, 1, smooth(T, T - down, t)); s += v; a[i] = s; } for (let i = 0; i <= N; i++) a[i] /= s; return (t) => { const x = clamp(t / T) * N, i = Math.min(N - 1, Math.floor(x)); return lerp(a[i], a[i + 1], x - i); }; }
