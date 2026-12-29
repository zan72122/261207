// カメラ：姫のまわりを自由に回り、寄り引きできる。見せ場では決めた構図へなめらかに寄り、指が触れたらすぐ返す
import { add, sub, mul, mix3, norm, len, dist, clamp, lerp, smooth, ease, wrap, damp } from '../base/math.js';
export const MIN = 1.5, MAX = 165;
export class Camera {
  constructor(nav) { this.nav = nav; this.yaw = 0.2; this.pitch = 0.32; this.dist = 13; this.ty = 0.2; this.tp = 0.32; this.td = 13; this.vy = 0; this.vp = 0; this.tgt = [0, 1, 0]; this.eye = [4, 9, 20]; this.fwd = [0, 0, -1]; this.fov = 0.80; this.base = 0; this.d = 13; this.shot = null; this.k = 0; this.touch = 99; this.lift = 0; this.pull = 1; this.home = [0, 3, -4]; this.shake = 0; this.floor = -1e9; }
  // 指で回す・寄せる
  drag(dx, dy) { this.ty -= dx * 3.4; this.tp = clamp(this.tp + dy * 2.4, -0.42, 1.35); this.vy = -dx * 3.4; this.vp = dy * 2.4; this.grab(); } zoom(k) { this.td = clamp(this.td * k, MIN, MAX); this.grab(); }
  grab() { this.touch = 0; if (this.shot && !this.shot.done) this.free(1.0); }
  // 見せ場の構図 {path:(t)=>({eye,at,fov}), T:秒, in:, out:}
  play(path, T, { fin = 1.4, out = 1.6, hold = false } = {}) { if (this.shot) { this.from = { eye: this.eye.slice(), at: this.at.slice(), fov: this.fovN }; } else this.from = null; this.shot = { path, T, t: 0, fin, out, hold, done: false }; this.xk = 0; }
  free(out = 1.6) { if (this.shot && !this.shot.done) { this.shot.done = true; this.shot.out = out; this.shot.te = this.shot.t; this.shot.k0 = this.k; } }
  clear(p) { const a = this.nav.near.at(p); return a < 90 ? a : this.nav.far.at(p); }
  // 追う点 p, 車両の向き base（列車に乗っている間、視点も一緒に回る）
  update(dt, p, base = 0, moving = false) {
    this.touch += dt; let db = wrap(base - this.base); this.base = base; this.ty += db; this.yaw += db; const k = 1 - Math.exp(-dt * 11); this.yaw += (this.ty - this.yaw) * k; this.pitch += (this.tp - this.pitch) * k; this.dist *= Math.pow(this.td / this.dist, 1 - Math.exp(-dt * 8)); if (this.touch > 0.05) { this.ty += this.vy * Math.exp(-this.touch * 5) * 0.25; this.tp = clamp(this.tp + this.vp * Math.exp(-this.touch * 5) * 0.25, -0.42, 1.35); }
    const far = smooth(16, 110, this.dist), near = 1 - smooth(1.6, 7, this.dist); const c = mix3([p[0], p[1] + lerp(1.05, 1.24, near) + this.lift, p[2]], this.home, moving ? 0 : far * 0.85); const s = moving ? 1 : 1 - Math.exp(-dt * 6); for (let i = 0; i < 3; i++) this.tgt[i] = lerp(this.tgt[i], c[i], s); if (moving) this.tgt = c;
    const cp = Math.cos(this.pitch), d = [Math.sin(this.yaw) * cp, Math.sin(this.pitch), Math.cos(this.yaw) * cp]; this.d0 = d; // 目は注視点から d の向き
    let ok = this.dist, pad = clamp(this.dist * 0.05, 0.22, 0.9); { let t = Math.min(0.9, this.dist); const start = this.clear(add(this.tgt, mul(d, t))); if (start < pad) t = Math.min(this.dist, 1.3); let hit = false; for (let i = 0; i < 70 && t < this.dist; i++) { const q = add(this.tgt, mul(d, t)), r = this.clear(q); if (r < pad) { hit = true; break; } t += Math.max(0.12, (r - pad) * 0.85); } ok = hit ? Math.max(1.2, t - 0.1) : this.dist; }
    this.blocked = ok < this.dist * 0.98; this.d = ok < this.d ? lerp(this.d, ok, 1 - Math.exp(-dt * 16)) : lerp(this.d, ok, 1 - Math.exp(-dt * 3)); let e = add(this.tgt, mul(d, this.d)); for (let i = 0; i < 30 && this.clear(e) < 0.16; i++) e = add(e, [0, 0.25, 0]);
    let at = this.tgt, fov = this.fovBase ?? 0.80; const S = this.shot; if (S) { S.t += dt; if (!S.done && S.t >= S.T && !S.hold) { S.done = true; S.te = S.t; S.k0 = 1; } this.k = S.done ? S.k0 * (1 - ease((S.t - S.te) / S.out)) : S.fin <= 0 ? 1 : ease(S.t / S.fin); const q = S.path(S.t); let qe = q.eye, qa = q.at, qf = q.fov ?? fov; if (this.from && S.fin > 0 && !S.done) { const u = ease(S.t / S.fin); qe = mix3(this.from.eye, qe, u); qa = mix3(this.from.at, qa, u); qf = lerp(this.from.fov, qf, u); this.k = 1; } e = mix3(e, qe, this.k); at = mix3(at, qa, this.k); fov = lerp(fov, qf, this.k); if (S.done && S.t - S.te >= S.out) { this.shot = null; this.k = 0; } }
    if (this.shake > 0.001) { this.shake *= Math.exp(-dt * 3.2); const t = performance.now() * 0.001; e = add(e, [Math.sin(t * 31) * this.shake * 0.05, Math.sin(t * 37 + 1) * this.shake * 0.05, 0]); }
    this.eye = e; this.at = at; this.fovN = fov; const f = sub(at, e); this.fwd = len(f) < 1e-4 ? [0, 0, -1] : norm(f); void dist; void damp;
  }
  // 縦長の画面では縦の画角を広げて横の見える幅を保つ
  fovy(asp) { const f = this.fovN; return asp >= 1.3 ? f : 2 * Math.atan(Math.tan(f / 2) * Math.pow(1.3 / asp, 0.62)); }
}
