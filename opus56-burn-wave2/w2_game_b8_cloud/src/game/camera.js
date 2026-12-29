// カメラ：姫のまわりを自由に回り、寄り引きできる。見せ場では決めた構図へなめらかに寄り、指が触れたらすぐ返す
import { add, sub, mul, mix3, norm, len, dist, clamp, lerp, smooth, ease, wrap, damp } from '../base/math.js';
export const MIN = 1.5, MAX = 165;
export class Camera {
  constructor(nav) { this.nav = nav; this.yaw = 0.2; this.pitch = 0.32; this.dist = 13; this.ty = 0.2; this.tp = 0.32; this.td = 13; this.vy = 0; this.vp = 0; this.tgt = [0, 1, 0]; this.eye = [4, 9, 20]; this.fwd = [0, 0, -1]; this.fov = 0.80; this.base = 0; this.d = 13; this.shot = null; this.k = 0; this.touch = 99; this.lift = 0; this.pull = 1; this.home = [0, 3, -4]; this.shake = 0; this.floor = -1e9; }
  // 指で回す・寄せる
  drag(dx, dy) { this.ty -= dx * 3.4; this.tp = clamp(this.tp + dy * 2.4, -0.42, 1.35); this.vy = -dx * 3.4; this.vp = dy * 2.4; this.grab(); } zoom(k) { this.td = clamp(this.td * k, MIN, MAX); this.vy = this.vp = 0; /* 前のドラッグの余韻を持ち越さない */ this.grab(); }
  grab() { this.touch = 0; if (this.shot && !this.shot.done) this.free(1.0); }
  // 見せ場の構図 {path:(t)=>({eye,at,fov}), T:秒, in:, out:}
  play(path, T, { fin = 1.4, out = 1.6, hold = false } = {}) { if (this.shot) { this.from = { eye: this.eye.slice(), at: this.at.slice(), fov: this.fovN }; } else this.from = null; this.shot = { path, T, t: 0, fin, out, hold, done: false }; this.xk = 0; }
  free(out = 1.6) { if (this.shot && !this.shot.done) { this.shot.done = true; this.shot.out = out; this.shot.te = this.shot.t; this.shot.k0 = this.k; } }
  // 停まっている列車も障害物（展望車は低いので床と手すりだけ）
  trainD(p) { const T = this.train; let m = 99; if (!T) return m; for (const c of T.cars) { if (c.at === undefined) continue; const dx = p[0] - c.m[12], dz = p[2] - c.m[14]; if (dx * dx + dz * dz > 400) continue; const q = T.inv(c, p), hy = c.k === 2 ? 1.1 : 1.95, cy = c.k === 2 ? 1.0 : 1.95, hz = c.k === 0 ? 5.6 : c.k === 1 ? 3.2 : 8.0; const x = Math.max(0, Math.abs(q[0]) - 1.5), y = Math.max(0, Math.abs(q[1] - cy) - hy), z = Math.max(0, Math.abs(q[2]) - hz); m = Math.min(m, Math.hypot(x, y, z)); } return m; }
  clear(p) { const a = this.nav.near.at(p); return Math.min(a < 90 ? a : this.nav.far.at(p), this.train ? this.trainD(p) : 99); }
  // 目への道すじ: 注視点から d の向きへ何 m 進めるか。柱のように細い物（左右がすぐ開けている物）は越えてよい
  reach(o, d, L, pad0, t = 0.9) { t = Math.min(t, L); let pad = pad0; const sx = d[2], sz = -d[0], q = Math.hypot(sx, sz) || 1; for (let i = 0; i < 90 && t < L; i++) { pad = Math.min(pad0, 0.10 + t * 0.06); /* 姫のそばの低い荷物は、すれすれでも見えていればよい */ const p = add(o, mul(d, t)), r = this.clear(p); if (r < pad && t > 1) { const w = 0.62, a = this.clear([p[0] + (sx / q) * w, p[1], p[2] + (sz / q) * w]), b = this.clear([p[0] - (sx / q) * w, p[1], p[2] - (sz / q) * w]); if (Math.max(r, 0) < pad && a > 0.2 && b > 0.2 && t + 0.5 < L) { t += 0.3; continue; } return t; } t += Math.max(0.12, (r - pad) * 0.85); } return L; }
  // 追う点 p, 車両の向き base（列車に乗っている間、視点も一緒に回る）
  update(dt, p, base = 0, moving = false) {
    this.touch += dt; let db = wrap(base - this.base); this.base = base; this.ty += db; this.yaw += db; const k = 1 - Math.exp(-dt * 11); this.yaw += (this.ty - this.yaw) * k; this.pitch += (this.tp - this.pitch) * k; { const d0 = this.dist; this.dist *= Math.pow(this.td / this.dist, 1 - Math.exp(-dt * 8)); const q = this.dist / d0; if (q < 1 || !this.blocked) this.d *= q; } // 指の寄り引きには目の距離も遅れずついてくる
    if (this.touch > 0.05) { this.ty += this.vy * Math.exp(-this.touch * 5) * 0.25; this.tp = clamp(this.tp + this.vp * Math.exp(-this.touch * 5) * 0.25, -0.42, 1.35); }
    const far = smooth(16, 110, this.dist), near = 1 - smooth(1.6, 7, this.dist); const c = mix3([p[0], p[1] + lerp(1.05, 1.24, near) + this.lift, p[2]], this.home, moving ? 0 : far * 0.85); const s = moving ? 1 : 1 - Math.exp(-dt * 6); for (let i = 0; i < 3; i++) this.tgt[i] = lerp(this.tgt[i], c[i], s); if (moving) this.tgt = c;
    // 見上げるとき、目は足もとの高さで止まり、視線だけが空へ向く
    const lo = Math.asin(clamp((0.55 - lerp(1.05, 1.24, near) - this.lift) / Math.max(0.8, this.dist), -0.95, 0.4)), Pb = this.pitch > lo + 0.06 ? this.pitch : lo + 0.06 * Math.exp((this.pitch - lo - 0.06) / 0.06), tilt = Pb - this.pitch;
    // 列車・屋根・荷物にさえぎられ続けるときは、越えられる角度まで見下ろす（柱がよぎるだけなら動かない）
    const pad0 = clamp(this.dist * 0.05, 0.22, 0.9), ray = (pt) => { const cq = Math.cos(pt); return this.reach(this.tgt, [Math.sin(this.yaw) * cq, Math.sin(pt), Math.cos(this.yaw) * cq], this.dist, pad0); }; let ex = 0; const r0 = moving || (this.shot && !this.shot.done) ? this.dist : ray(Pb), shut = r0 < this.dist * 0.98; this.xt = clamp((this.xt || 0) + (shut ? dt : -dt * 2), 0, 0.7); if (shut && (this.train || this.xt > 0.3)) { let b = r0; for (let q = 0.08; Pb + q < 1.3; q += 0.08) { const r = ray(Pb + q); if (r > b + 1.5) { b = r; ex = q; } if (r >= this.dist * 0.98) break; } } else if (shut) ex = this.ex || 0; this.ex = lerp(this.ex || 0, ex, 1 - Math.exp(-dt * 2.2));
    const P = Pb + this.ex, cp = Math.cos(P), d = [Math.sin(this.yaw) * cp, Math.sin(P), Math.cos(this.yaw) * cp]; this.d0 = d; // 目は注視点から d の向き
    let ok = this.dist, pad = clamp(this.dist * 0.05, 0.22, 0.9); { const t0 = Math.min(0.9, this.dist), t = this.reach(this.tgt, d, this.dist, pad, this.clear(add(this.tgt, mul(d, t0))) < pad ? 1.3 : t0); ok = t < this.dist ? Math.max(1.2, t - 0.1) : this.dist; }
    // 目そのものが物に埋まりそうなら素早く寄る。間に柱がよぎっただけなら少し待ち、続くときだけゆっくり寄る
    this.blocked = ok < this.dist * 0.98; const solid = !moving && this.clear(add(this.tgt, mul(d, this.d))) < 0.25; this.bt = clamp((this.bt || 0) + (ok < this.dist * 0.85 ? dt : -dt * 2), 0, 0.8); if (this.blocked && !solid && this.bt < 0.45) ok = Math.min(this.dist, Math.max(ok, this.d)); if (moving) ok = this.bt < 0.45 ? this.dist : Math.max(ok, 3.2);
    { const k = ok < this.d ? (solid ? 9 : 3) : moving ? 1.6 : 1.8, dd = (ok - this.d) * (1 - Math.exp(-dt * k)), m = (solid ? 26 : 9) * dt; this.d += clamp(dd, -m, m); } let e = add(this.tgt, mul(d, this.d)); for (let i = 0; i < 30 && this.clear(e) < 0.16; i++) e = add(e, [0, 0.25, 0]);
    let at = tilt > 0.001 ? add(this.tgt, [0, Math.tan(Math.min(tilt, 0.6) * 0.8) * this.d, 0]) : this.tgt, fov = this.fovBase ?? 0.80; const S = this.shot; if (S) { S.t += dt; if (!S.done && S.t >= S.T && !S.hold) { S.done = true; S.te = S.t; S.k0 = 1; } this.k = S.done ? S.k0 * (1 - ease((S.t - S.te) / S.out)) : S.fin <= 0 ? 1 : ease(S.t / S.fin); const q = S.path(S.t); let qe = q.eye, qa = q.at, qf = q.fov ?? fov; if (this.from && S.fin > 0 && !S.done) { const u = ease(S.t / S.fin); qe = mix3(this.from.eye, qe, u); qa = mix3(this.from.at, qa, u); qf = lerp(this.from.fov, qf, u); this.k = 1; } e = mix3(e, qe, this.k); at = mix3(at, qa, this.k); fov = lerp(fov, qf, this.k); if (S.done && S.t - S.te >= S.out) { this.shot = null; this.k = 0; } }
    if (this.shake > 0.001) { this.shake *= Math.exp(-dt * 3.2); const t = performance.now() * 0.001; e = add(e, [Math.sin(t * 31) * this.shake * 0.05, Math.sin(t * 37 + 1) * this.shake * 0.05, 0]); }
    this.eye = e; this.at = at; this.fovN = fov; const f = sub(at, e); this.fwd = len(f) < 1e-4 ? [0, 0, -1] : norm(f); void dist; void damp;
  }
  // 縦長の画面では縦の画角を広げて横の見える幅を保つ
  fovy(asp) { const f = this.fovN; return asp >= 1.3 ? f : 2 * Math.atan(Math.tan(f / 2) * Math.pow(1.3 / asp, 0.62)); }
}
