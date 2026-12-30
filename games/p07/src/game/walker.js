// 道をたどって歩く人
import { clamp, damp, angd } from '../engine/common.js';
export class Walker {
  constructor(a, nav, o = {}) { this.a = a; this.nav = nav; this.vm = o.v || 1.5; this.path = null; this.i = 0; this.face = null; this.then = null; this.turn = 0; }
  put(x, z, yaw = 0) { const a = this.a; a.x = a.px = x; a.z = a.pz = z; a.yaw = a.pyaw = yaw; a.y = this.nav.y(x, z); this.path = null; a.v = 0; return this; }
  // 行き先・向き・着いたらすること。near＝行ける所まででよい、fail＝行けない時にすること
  to(x, z, o = {}) { this.goal = { x, z, n: 0, near: !!o.near }; this.then = o.then || null; this.face = o.face || null; this.steer = null; this.stopAt = o.stop || 0; this.fail = o.fail || this.failD || null; this.a.sitT = 0; if (this.seek() && (o.near || !this.path.partial)) return true; this.lose(); return false; }
  seek() { const a = this.a, G = this.goal, p = this.nav.path(a.x, a.z, G.x, G.z); this.stuck = 0; if (!p) { this.path = null; return false; } this.path = p; this.i = 0; let L = 0, q = [a.x, a.z]; for (const e of p) { L += Math.hypot(e[0] - q[0], e[1] - q[1]); q = e; } this.len = L; G.e = p.partial && !G.near ? null : q; return true; }
  lose() { this.path = null; this.then = null; this.face = null; const f = this.fail; this.fail = null; if (f) f(); }
  nod() { this.a.nodT = 1.35; }
  stop() { this.path = null; this.then = null; this.face = null; this.steer = null; }
  // 指の方へ歩き続ける
  lead(x, z) { this.steer = [x, z]; this.path = null; this.then = null; this.face = null; this.a.sitT = 0; }
  get moving() { return !!(this.path || this.steer); }
  update(dt, wind) {
    const a = this.a, nav = this.nav; let want = 0, ty = null; if (a.act && !a.act.move && this.path) { want = 0; } else if (this.steer) { const dx = this.steer[0] - a.x, dz = this.steer[1] - a.z, d = Math.hypot(dx, dz); if (d > .35) { ty = Math.atan2(dx, dz); want = clamp(d * .9, .8, 3.4); } }
    else if (this.path) { let left = 0, q = [a.x, a.z]; for (let i = this.i; i < this.path.length; i++) { const p = this.path[i]; left += Math.hypot(p[0] - q[0], p[1] - q[1]); q = p; } left -= this.stopAt; const p = this.path[this.i]; if (p) { const dx = p[0] - a.x, dz = p[1] - a.z, d = Math.hypot(dx, dz), last = this.i === this.path.length - 1; ty = Math.atan2(dx, dz); if (!last && d < .32 + a.v * .06) this.i++; want = Math.min(this.vm * (this.len > 9 ? 1.42 : 1), .35 + left * 2.4); if (left < .10 || (last && d < .10)) this.arrive(); if (a.sit > .3) want = 0; } else this.arrive(); if (this.path) { this.stuck += dt; if (this.stuck > 1.2) { if (Math.hypot(a.x - (this.sx ?? 1e9), a.z - (this.sz ?? 1e9)) < .12 && !a.act) { this.arrive(); } this.sx = a.x; this.sz = a.z; this.stuck = 0; } } }
    if (!this.path && this.face && !this.steer) { const e = angd(a.yaw, Math.atan2(this.face[0] - a.x, this.face[2] - a.z)); a.yaw += clamp(e, -1, 1) * Math.min(1, dt * 7); if (Math.abs(e) < .16) { this.face = null; const t = this.then; this.then = null; if (t) t(); } }
    if (ty !== null) { const e = angd(a.yaw, ty); a.yaw += clamp(e * Math.min(1, dt * 8), -dt * 7, dt * 7); if (Math.abs(e) > .9) want *= .25; }
    a.v = damp(a.v, want, want > a.v ? 5 : 9, dt); if (a.v < .02) a.v = 0; const nx = a.x + Math.sin(a.yaw) * a.v * dt, nz = a.z + Math.cos(a.yaw) * a.v * dt; if (nav.at(nx, nz) || !nav.at(a.x, a.z)) { a.x = nx; a.z = nz; } else if (nav.at(nx, a.z)) a.x = nx; else if (nav.at(a.x, nz)) a.z = nz; else a.v *= .5; a.y = damp(a.y, nav.y(a.x, a.z), 16, dt); a.update(dt, wind);
  }
  // 着いた。まだ遠ければ（木戸が開いた、角でつかえた）今いる所から道を取り直す
  arrive() { const a = this.a, G = this.goal; if (!G.e || Math.hypot(G.e[0] - a.x, G.e[1] - a.z) > this.stopAt + .6) { if (G.n++ < 3 && this.seek() && G.e) return; return this.lose(); } this.path = null; if (!this.face) { const t = this.then; this.then = null; if (t) t(); } }
}
