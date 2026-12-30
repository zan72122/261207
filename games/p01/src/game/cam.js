// 追いかけるカメラ。ドラッグで自由に見まわせる。仕掛けが動くときは、水の行き先を少しだけ見せる
import * as THREE from 'three';
import { G } from '../gl/shared.js';
const ease = t => t * t * (3 - 2 * t), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)); const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class CamRig {
  constructor(cam) { this.cam = cam; this.yaw = Math.PI; this.pitch = .20; this.dist = 5.6; this.tgt = V(0, 1, 10); this.k = 0; this.shot = null; this.idle = 9; this.pos = V(0, 0, 0); this.look = V(0, 0, 0); this.zoom = 1; this.shake = 0; this.fovBase = 42; }
  // 次の仕掛けの方へ、姫のまわりをゆっくり回りこむ。指で回したらやめる
  off(h, p) { const d = Math.atan2(h.x - p[0], h.z - p[2]) - this.yaw; return Math.atan2(Math.sin(d), Math.cos(d)); }
  sweep(d, sec) { this.sw = { a: this.yaw, d, t: 0, s: sec, p: this.pitch }; }
  drag(dx, dy) { this.sw = null; this.di = 0; this.yaw -= dx * .0052; this.pitch = Math.min(1.15, Math.max(-.62, this.pitch + dy * .0040)); this.idle = 0; if (this.shot && this.shot.t > .8) this.endShot(); }
  // 見せ場：p=カメラ位置 l=見る点（関数でもよい） d=長さ[s]
  show(p, l, d = 4, o = {}) { this.shot = { p: V(...p), l: typeof l === 'function' ? l : () => l, d, t: 0, fov: o.fov ?? 42, drift: o.drift ?? [0, 0, 0], in: o.in ?? 1.1, out: o.out ?? 1.2 }; if (this.k < .02) this.k = .02; this.q = this.q ?? null; this.from = { p: this.cam.position.clone(), l: this.lastL.clone(), fov: this.cam.fov }; this.kk = 0; }
  endShot() { if (!this.shot) return; this.from = { p: this.cam.position.clone(), l: this.lastL.clone(), fov: this.cam.fov }; this.outD = this.shot.out; this.shot = null; this.kk = 0; }
  // カメラの移り変わり。まっすぐ行くと姫をつき抜けるときは、姫のまわりを回りこむ
  path(a, b, e, h) {
    const f = this.from; if (f.arc === undefined) { const ax = a.x - h.x, az = a.z - h.z, dx = b.x - a.x, dz = b.z - a.z, l2 = dx * dx + dz * dz || 1, u = Math.min(1, Math.max(0, -(ax * dx + az * dz) / l2)), d = Math.hypot(ax + dx * u, az + dz * u), ra = Math.hypot(ax, az), rb = Math.hypot(b.x - h.x, b.z - h.z); f.arc = d < 1.9 && Math.min(ra, rb) > .8 && Math.max(ra, rb) < 16; const q = Math.atan2(b.x - h.x, b.z - h.z) - Math.atan2(ax, az); f.sgn = Math.sin(q) >= 0 ? 1 : -1; const v = this.avoid; if (v && Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) > 2.2) { const w = Math.atan2(v[0] - h.x, v[1] - h.z) - Math.atan2(ax, az); f.sgn = Math.sin(w) >= 0 ? -1 : 1; } /* ポコのいない側を回る */ }
    if (!f.arc) return a.clone().lerp(b, e); const ra = Math.hypot(a.x - h.x, a.z - h.z), rb = Math.hypot(b.x - h.x, b.z - h.z), t0 = Math.atan2(a.x - h.x, a.z - h.z); let q = Math.atan2(b.x - h.x, b.z - h.z) - t0; q = Math.atan2(Math.sin(q), Math.cos(q)); if (q * f.sgn < -.6) q += 2 * Math.PI * f.sgn; f.slow = 1.45; const r = Math.max(ra + (rb - ra) * e, Math.min(ra, rb, 2.6)), t = t0 + q * e; return V(h.x + Math.sin(t) * r, a.y + (b.y - a.y) * e, h.z + Math.cos(t) * r);
  }
  update(dt, h, nav) { // h: {x,y,z,yaw,speed}
    this.idle += dt; this.di = (this.di ?? 9) + dt; const s = this.shot; this.tgt.x = damp(this.tgt.x, h.x, 7, dt); this.tgt.z = damp(this.tgt.z, h.z, 7, dt); this.tgt.y = damp(this.tgt.y, h.y + .92, 5, dt);
    if (this.sw) { const w = this.sw; w.t = Math.min(1, w.t + dt / w.s); const e = ease(w.t); this.yaw = w.a + w.d * e; this.pitch = w.p + (.20 - w.p) * e; if (w.t >= 1) this.sw = null; }
    else if (this.idle > 1.6 && h.speed > .3) { let d = h.yaw + Math.PI - this.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); const away = Math.abs(d) > 2.5 ? .25 : 1; this.yaw += d * (1 - Math.exp(-.85 * away * Math.min(1, h.speed / 2) * dt)); this.pitch = damp(this.pitch, .20, .5, dt); }
    const fw = Math.max(0, Math.min(1, (-76.6 - this.tgt.z) / 1.6)) * Math.max(0, Math.min(1, (this.tgt.z + 82.4) / 1.4)) * Math.max(0, Math.min(1, (-Math.cos(this.yaw) - .1) / .5)) * Math.max(0, Math.min(1, (2.9 - Math.abs(this.tgt.x)) / 1.2)); this.lift = damp(this.lift ?? 0, fw, 4, dt); /* 祭壇ごしに見る時は、上から見おろす */
    const want = this.dist * this.zoom * (1 - .12 * this.lift), pt = Math.max(this.pitch, this.pitch + (.46 - this.pitch) * this.lift), cp = Math.cos(pt); let D = want; const dx = Math.sin(this.yaw) * cp, dz = Math.cos(this.yaw) * cp, dy = Math.sin(pt);
    // 部屋の外へ出ない
    const lim = (a, b, lo, hi) => { if (b > 1e-4) return (hi - a) / b; if (b < -1e-4) return (lo - a) / b; return 99; }; const xl = this.tgt.z < -76 ? 9.6 : this.tgt.z < -48 && this.tgt.z > -69 ? 8.8 : 12.0; D = Math.min(D, Math.max(1.2, lim(this.tgt.x, dx, -xl, xl)), Math.max(1.2, lim(this.tgt.z, dz, -97.5, 19)));
    // 扉の壁（z=-41〜-42.1）ごしにならないよう、壁の手前で止める
    for (const [w0, w1] of [[-41, -42.1]]) { const near = this.tgt.z > (w0 + w1) / 2 ? w0 + .35 : w1 - .35, far = this.tgt.z > (w0 + w1) / 2 ? w1 : w0, end = this.tgt.z + dz * D; if ((this.tgt.z - w0) * (end - w0) < 0 || (this.tgt.z - w1) * (end - w1) < 0) { const u = (far - this.tgt.z) / dz, x = this.tgt.x + dx * Math.min(u, D); if (Math.abs(x) > 1.75) D = Math.min(D, Math.max(1.5, (near - this.tgt.z) / dz)); } }
    this.cd = this.cd === undefined ? D : D < this.cd ? damp(this.cd, D, 9, dt) : damp(this.cd, D, 2, dt); D = this.cd; this.pos.set(this.tgt.x + dx * D, this.tgt.y + dy * D + .25, this.tgt.z + dz * D); let fy = -99; const k = nav.ix(this.pos.x, this.pos.z); if (k >= 0 && nav.k[k]) fy = nav.H(k); this.pos.y = Math.max(this.pos.y, fy + .35, h.y + .28); this.look.set(this.tgt.x, this.tgt.y + .18 + Math.max(0, -this.pitch) * 2.2, this.tgt.z);
    let P = this.pos, Lk = this.look, F = this.fovBase;
    if (s) { s.t += dt; const u = s.t / s.d; const sp = V(s.p.x + s.drift[0] * u, s.p.y + s.drift[1] * u, s.p.z + s.drift[2] * u); const l = s.l(s.t); this.sl = this.sl ?? V(...l); if (s.t <= dt * 1.5) this.sl.set(...l); this.sl.lerp(V(...l), 1 - Math.exp(-5 * dt)); this.kk = Math.min(1, s.t / (s.in * (this.from.slow ?? 1))); const e = ease(this.kk); P = this.path(this.from.p, sp, e, h); Lk = this.from.l.clone().lerp(this.sl, e); F = this.from.fov + (s.fov - this.from.fov) * e; if (s.t >= s.d) this.endShot(); }
    else if (this.from) { this.kk = Math.min(1, this.kk + dt / ((this.outD ?? 1.1) * (this.from.slow ?? 1))); const e = ease(this.kk); P = this.path(this.from.p, this.pos, e, h); Lk = this.from.l.clone().lerp(this.look, e); F = this.from.fov + (this.fovBase - this.from.fov) * e; if (this.kk >= 1) this.from = null; }
    this.cam.position.copy(P); this.lastL = (this.lastL ?? V()).copy(Lk); this.cam.lookAt(Lk); if (Math.abs(this.cam.fov - F) > .01) { this.cam.fov = F; this.cam.updateProjectionMatrix(); } G.uFocus.value.set(h.x, h.y + .75, h.z, s ? 0 : 1);
  }
  snap(h) { this.tgt.set(h.x, h.y + .92, h.z); this.cd = undefined; this.shot = null; this.from = null; this.sl = undefined; }
}
