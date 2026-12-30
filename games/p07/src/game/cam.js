// 自由視点。姫の後ろを追い、さわって回すとその向きのまま。壁と地面にめりこまない
import * as T from 'three';
import { clamp, damp, angd, ss, U } from '../engine/common.js';
export class Cam {
  constructor(w, nav) { this.w = w; this.nav = nav; this.yaw = 2.6; this.pitch = .24; this.dist = 5.2; this.d = 5.2; this.t = new T.Vector3(); this.idle = 9; this.vy = 0; this.vp = 0; this.shot = null; this.k = 0; this.see = 0; this.solids = w.L.solids.filter(s => s.cam); this.p = new T.Vector3(); this.l = new T.Vector3(); this.fov = 46; }
  drag(dx, dy) { this.vy = -dx * .0052; this.vp = dy * .0036; this.yaw += this.vy; this.pitch = clamp(this.pitch + this.vp, -.22, 1.05); this.idle = 0; if (this.shot && this.shot.soft) this.release(); }
  // 見せ場：場所と向きをゆっくり変える。さわれば姫へ戻る
  look(from, to, dur = 4, o = {}) { this.shot = { from: new T.Vector3(...from), to: new T.Vector3(...to), t: 0, dur, soft: true, fov: o.fov || 42, drift: o.drift || [0, 0, 0], ...o }; }
  release() { if (this.shot) this.shot.t = Math.max(this.shot.t, this.shot.dur); }
  hit(px, py, pz, x, y, z) { // 姫から見てカメラまでの間に大きな物があるか。あれば手前まで寄る割合
    let m = 1; for (let i = 3; i <= 14; i++) { const k = i / 14, X = px + (x - px) * k, Y = py + (y - py) * k, Z = pz + (z - pz) * k; if (Y < this.nav.y(X, Z) + .22) return Math.max(.2, (i - 1) / 14); for (const s of this.solids) { if (Y > s.y1) continue; const dx = X - s.x, dz = Z - s.z; let q; if (s.k === 'c') q = Math.hypot(dx, dz) < s.r + .25; else { const c = Math.cos(s.rot), n = Math.sin(s.rot); q = Math.abs(dx * c - dz * n) < s.hw + .25 && Math.abs(dx * n + dz * c) < s.hd + .25; } if (q) return Math.max(.2, (i - 1) / 14); } } return m;
  }
  update(dt, a, moving) {
    const c = this.w.cam; this.idle += dt; if (this.idle > .05) { this.yaw += this.vy *= Math.exp(-dt * 6); } if (moving && this.idle > 2.2) { const back = a.yaw + Math.PI, e = angd(this.yaw, back); this.yaw += clamp(e, -1, 1) * dt * .55 * ss(2.2, 3.4, this.idle) * (Math.abs(e) > 2.6 ? .3 : 1); this.pitch = damp(this.pitch, .24, .9, dt); } else if (this.idle > 3.5 && this.pitch > .34) this.pitch = damp(this.pitch, .30, .6, dt);
    this.t.x = damp(this.t.x, a.x, 9, dt); this.t.z = damp(this.t.z, a.z, 9, dt); this.t.y = damp(this.t.y, a.y + 1.0, 6, dt); const cp = Math.cos(this.pitch), D = this.dist, dx = Math.sin(this.yaw) * cp, dy = Math.sin(this.pitch), dz = Math.cos(this.yaw) * cp; const k = this.hit(this.t.x, this.t.y, this.t.z, this.t.x + dx * D, this.t.y + dy * D, this.t.z + dz * D); const want = D * k; this.d = want < this.d ? damp(this.d, want, 12, dt) : damp(this.d, want, 2.2, dt);
    const P = this.p.set(this.t.x + dx * this.d, this.t.y + dy * this.d + .12, this.t.z + dz * this.d), G = this.nav.gy0(P.x, P.z) + .28; if (P.y < G) P.y = G; const L = this.l.copy(this.t); let fov = this.fov, w = 0; const s = this.shot; if (s) { s.t += dt; w = (s.cut ? 1 : ss(0, 1.1, s.t)) * (1 - ss(s.dur, s.dur + 1.1, s.t)); if (s.t > s.dur + 1.1) this.shot = null; const q = s.t / s.dur; P.x += (s.from.x + s.drift[0] * q - P.x) * w; P.y += (s.from.y + s.drift[1] * q - P.y) * w; P.z += (s.from.z + s.drift[2] * q - P.z) * w; L.lerp(s.to, w); fov += (s.fov - fov) * w; if (s.follow) { const f = s.follow(); L.lerp(this.tmp ||= new T.Vector3(), 0); s.to.lerp(new T.Vector3(...f), 1 - Math.exp(-dt * 4)); } }
    this.w_ = w; c.position.copy(P); c.up.set(0, 1, 0); c.lookAt(L); const asp = c.aspect; c.fov = asp < 1.2 ? Math.min(75, fov * 1.25) : fov; U.uSee.value.set(a.x, a.y + .75, a.z, 1 - w); this.w.focus.copy(L).addScaledVector(this.f ||= new T.Vector3(), 0); const d = this.f.copy(L).sub(P); const l = d.length(); this.w.focus.copy(P).addScaledVector(d.normalize(), Math.min(l, 13) + 3.5);
  }
}
