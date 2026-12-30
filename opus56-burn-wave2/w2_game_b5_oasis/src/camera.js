// カメラ：注視点のまわりを回る。見回し・平行移動・ズーム・追従。地面と建物のすり抜けを防ぐ。
// 山場の構図も同じ「向き・見下ろし・距離・注視点」で表し、ゆっくり混ぜる（急に回り込まない）
import { M4, V, clamp, lerp, sstep } from './base/math.js'; import { W } from './world.js';
export const persp = (fy, a, n, f) => { const t = 1 / Math.tan(fy / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; };
export const MIN_D = 1.15, MAX_D = 95; export const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const minPitch = (D) => lerp(-0.32, 0.07, sstep(16, 70, D));
export class Camera {
  constructor() { this.yaw = this.tyaw = 0; this.pitch = this.tpitch = 0.2; this.dist = this.tdist = 6; this.pan = [0, 0]; this.tgt = [0, 1, 0]; this.d = 6; this.eye = [0, 2, 6]; this.fov = 0.82; this.cine = null; this.ck = 0; this.fy = this.fov; this.VP = null; this.w = 4; this.h = 3; this.far = 30000; this.ep = undefined; this.sw = this.sa = this.lift = 0; }
  update(dt, p, snap) {
    const k = snap ? 1 : 1 - Math.exp(-dt * 9), k2 = snap || !(this.slow > 0) ? k : 1 - Math.exp(-dt * lerp(9, 1.7, Math.min(1, this.slow))); this.slow = Math.max(0, (this.slow || 0) - dt); this.yaw += (this.tyaw - this.yaw) * k; this.pitch += (this.tpitch - this.pitch) * k2; this.dist *= Math.pow(this.tdist / this.dist, k2);
    const c = this.cine, m = c ? this.ck * this.ck * this.ck * (this.ck * (this.ck * 6 - 15) + 10) : 0; let yaw = this.yaw, pit = this.pitch, D = this.dist; if (m > 0) { yaw += wrapA(c.yaw - yaw) * m; pit = lerp(pit, c.pitch, m); D *= Math.pow(c.dist / D, m); } this.cm = m; this.ey = yaw; this.D = D;
    const nr = 1 - sstep(1.4, 7, D), far = sstep(11, 55, D), px = p[0] + this.pan[0], pz = p[2] + this.pan[1], cx = lerp(px, px * 0.35, far), cz = lerp(pz, pz * 0.35, far), pan = Math.hypot(...this.pan), own = 1 - sstep(0.3, 2.5, pan), gy = lerp(W.S(cx, cz), 0.3, far);
    let want = [cx, lerp(gy, p[1], own * (1 - far)) + (lerp(0.86, 1.13, nr) - (this.low0 || 0)) * (1 - far) + far * 1.2, cz]; if (m > 0) want = V.lerp(want, c.tgt, m); const s = snap ? 1 : 1 - Math.exp(-dt * 6.5); for (let i = 0; i < 3; i++) this.tgt[i] += (want[i] - this.tgt[i]) * s;
    // 手前の斜面が姫を隠さない高さまで見下ろす
    let mn = -9; { const dx = Math.sin(yaw), dz = Math.cos(yaw), [x0, y0, z0] = this.tgt, yy = y0 - 0.45; for (let t = 0.7; t < D; t += 0.4 + t * 0.12) mn = Math.max(mn, Math.atan2(W.H(x0 + dx * t, z0 + dz * t) + 0.35 - yy, t) + 0.04); } const P = c && c.sky && m > 0 ? lerp(Math.max(this.pitch, minPitch(this.dist), mn), c.pitch, m) : Math.max(pit, minPitch(D), mn); if (this.ep === undefined || snap) this.ep = P; this.ep += (P - this.ep) * (1 - Math.exp(-dt * 5)); this.solve(dt, snap);
  }
  dir(yaw = this.ey, pitch = this.ep) { const c = Math.cos(pitch); return [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c]; }
  // 目を置いてよい余白（m）。0 以上なら安全。建物は「屋根の上」と「屋根の下の空き」の2つの高さで見る
  low(e) { return e[1] - Math.max(W.H(e[0], e[2]), W.pool) - this.gm; }
  free(e) { let m = this.low(e); if (W.block) { const b = W.block, i = Math.round(e[0] / b.c + b.o), j = Math.round(e[2] / b.c + b.o); if (i > 0 && j > 0 && i < b.N - 1 && j < b.N - 1) { const k = j * b.N + i; this.bh = b.h[k] - W.H(e[0], e[2]); m = Math.min(m, Math.max(e[1] - b.h[k] - 0.18, W.ceil ? Math.min(W.ceil.h[k] - 0.20 - e[1], e[1] - W.surf.h[k] - 0.12) : -9)); } } return m; }
  // その向きで、どこまで下がれるか。柱や塀のような薄い物（合わせて 0.9m まで）は点描で透けるので通り抜ける
  scan(yaw) {
    const d = this.dir(yaw), T = this.tgt, D = this.D, t0 = 0.75, n = 44, st = (D - t0) / n, at = (t) => [T[0] + d[0] * t, T[1] + d[1] * t, T[2] + d[2] * t]; if (st <= 0) return D; let cum = 0, ok = t0, hit = false, tall = 0;
    for (let i = 1; i <= n; i++) { const t = t0 + st * i; if (this.free(at(t)) >= 0) { if (cum > (tall < 3 ? 2.0 : 0.9)) break; ok = t; } else { cum += st; hit = true; tall = Math.max(tall, this.bh); /* 荷らくだや荷車ほどの高さの物は、寄らずに透かして見る */ } }
    if (hit && ok < D) { let a = ok, b = ok + st; for (let q = 0; q < 5; q++) { const m = (a + b) / 2; this.free(at(m)) < 0 ? (b = m) : (a = m); } ok = a; }
    // 遠くまで見渡す時は、間に建物があっても目の位置さえ空いていれば通す
    if (ok < D * 0.6 && D > 9 && this.free(at(D)) > 0.4) ok = D; return ok;
  }
  solve(dt, snap) {
    this.gm = clamp(this.D * 0.05, 0.16, 1.0); const need = Math.min(this.D * 0.9, 2.5), y0 = this.ey; let want = 0;
    // 壁ぎわで近づきすぎる時は、上へ逃げずに、いちばん近い空いた向きへゆっくり回り込む
    if (this.D > 1.3 && (this.cm || 0) < 0.02 && this.scan(y0) < need) { if (this.sa && this.scan(y0 + this.sa) >= need) want = this.sa; else { const g = this.sw < 0 ? -1 : 1; let bs = -1; for (const a of [0.3, 0.6, 0.9, 1.25, 1.6, 2.0, 2.5, 3.0]) { let hit = false; for (const q of [g, -g]) { const v = this.scan(y0 + a * q); if (v >= need) { want = a * q; hit = true; break; } if (v > bs + 0.3) { bs = v; want = a * q; } } if (hit) break; } } }
    this.sa = want; this.sw += (want - this.sw) * (snap ? 1 : 1 - Math.exp(-dt * 2.4)); if ((this.cm || 0) >= 0.02) this.sw *= 1 - this.cm; this.ey = y0 + this.sw;
    const d = this.dir(), at = (t) => [this.tgt[0] + d[0] * t, this.tgt[1] + d[1] * t, this.tgt[2] + d[2] * t], ok = this.scan(this.ey);
    this.d = snap ? ok : ok < this.d ? lerp(this.d, ok, 1 - Math.exp(-dt * 7)) : lerp(this.d, ok, 1 - Math.exp(-dt * 3)); let e = at(this.d); const up = Math.max(0, -this.low(e)); this.lift = snap ? up : up > this.lift ? up : lerp(this.lift, up, 1 - Math.exp(-dt * 3)); e[1] += this.lift; this.eye = e;
  }
  matrices(w, h) { this.w = w; this.h = h; const a = w / h, fy = a < 1 ? 2 * Math.atan(Math.tan(this.fov / 2) * Math.min(1.45, 1 / a) ** 0.72) : this.fov, dd = Math.max(0.4, V.dist(this.eye, this.tgt)), n = clamp(dd * 0.05, 0.05, 0.8); this.fy = fy; this.near = n; this.P = persp(fy, a, n, this.far); /* 姫を画面のやや下に置き、空と町を広く見せる */ this.sy = 0.20 * (1 - sstep(0.30, 0.95, this.ep || 0)) * sstep(1.6, 4.5, this.D || 6) * (1 - 0.6 * sstep(12, 60, this.D || 6)) * (1 - (this.cm || 0)); this.P[9] = this.sy; this.V = M4.lookAt(this.eye, this.tgt); this.VP = M4.mul(this.P, this.V); this.iVP = M4.inv(this.VP); this.px = (2 * Math.tan(fy / 2)) / h; this.pl = planes(this.VP); return this; }
  box(lo, hi) { return inBox(this.pl, lo, hi); }
  sphere(x, y, z, r) { for (const p of this.pl) if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r * p[4]) return false; return true; }
  project(p) { const m = this.VP; if (!m) return null; const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= 0) return null; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) * 0.5 + 0.5, 0.5 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * 0.5, w]; }
  ray(u, v) { const f = V.norm(V.sub(this.tgt, this.eye)), r = V.norm(V.cross(f, [0, 1, 0])), up = V.cross(r, f), t = Math.tan(this.fy / 2), x = (u * 2 - 1) * t * (this.w / this.h), y = (1 - v * 2 + this.sy) * t; return V.norm([f[0] + r[0] * x + up[0] * y, f[1] + r[1] * x + up[1] * y, f[2] + r[2] * x + up[2] * y]); }
}
export const planes = (m) => { const r = (i, s) => { const p = [m[3] + s * m[i], m[7] + s * m[4 + i], m[11] + s * m[8 + i], m[15] + s * m[12 + i]]; p.push(Math.hypot(p[0], p[1], p[2])); return p; }; return [r(0, 1), r(0, -1), r(1, 1), r(1, -1), r(2, 1)]; };
export const inBox = (pl, lo, hi) => { for (const p of pl) if (p[0] * (p[0] > 0 ? hi[0] : lo[0]) + p[1] * (p[1] > 0 ? hi[1] : lo[1]) + p[2] * (p[2] > 0 ? hi[2] : lo[2]) + p[3] < 0) return false; return true; };
// 視線と、歩ける面の交点
export function pickGround(o, d, max = 260) { let t = 0.2, prev = 0.2; for (let i = 0; i < 500 && t < max; i++) { const h = o[1] + d[1] * t - W.S(o[0] + d[0] * t, o[2] + d[2] * t); if (h < 0) { let a = prev, b = t; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; o[1] + d[1] * m - W.S(o[0] + d[0] * m, o[2] + d[2] * m) < 0 ? (b = m) : (a = m); } return [o[0] + d[0] * b, o[1] + d[1] * b, o[2] + d[2] * b]; } prev = t; t += Math.max(0.04, h * 0.45); } return null; }
