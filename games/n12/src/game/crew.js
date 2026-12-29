// one passenger or piece of cargo: sits on an anchor (quay, ship slot, island, dolphin back) and hops between them
import { toy, V3, Q4 } from './kit.js';
import { KINDS, HUEC } from './shared.js';
import { lin } from './mats.js';
import { sin, cos, PI, TAU, min, max, exp, lerp, rnd, atan2, clamp, abs, ss } from './util.js';
export const HC = HUEC.map(lin);
const UP = new V3(0, 1, 0), _q = new Q4, _q2 = new Q4, _v = new V3, _w = new V3, wrap = a => ((a + PI) % TAU + TAU) % TAU - PI;
export class Rider {
  constructor(i, scene) { this.K = KINDS[i]; this.i = i; this.g = toy(this.K.n); this.g.frustumCulled = false; scene.add(this.g); this.a = { o: null, p: new V3, ry: 0, s: 1 }; this.h = null; this.pos = new V3; this.jy = 0; this.jv = 0; this.sq = 0; this.sv = 0; this.ph = rnd(TAU); this.yaw = 0; this.look = null; this.lw = 0; this.glow = 0; this.gT = 0; this.c = HC[this.K.h]; this.tilt = 0; this.alive = this.i % 24 < 24; this.next = rnd(2, 9); this.on = true; }
  base(a, out) { if (a.o) { a.o.updateWorldMatrix(true, false); return out.copy(a.p).applyMatrix4(a.o.matrixWorld); } return out.copy(a.p); }
  place(o, p, ry = 0, s = 1) { this.a = { o, p: p.clone ? p.clone() : new V3(...p), ry, s }; this.h = null; this.yaw = ry; this.jy = this.jv = 0; this.base(this.a, this.pos); return this; }
  hop(o, p, ry, { d = .72, h = 1.7, s = 1, cb, flip = 0, wait = 0 } = {}) { const f = this.pos.clone(); this.h = { f, s0: this.a.s, y0: this.yaw, t: -wait, d, h, cb, flip }; this.a = { o, p: p.clone ? p.clone() : new V3(...p), ry, s }; this.sv += 2.5; }
  get busy() { return !!this.h; }
  cheer(k = 1) { if (this.jy <= .02 && !this.h) { this.jv = 3.1 * k; this.sv -= 2.5 * k; } }
  squash(k = 1) { this.sv += 5.5 * k; }
  update(dt, t, cam) {
    const g = this.g, a = this.a; g.visible = this.on; if (!this.on) return; this.base(a, _v); let s = a.s, ry = a.ry, flip = 0;
    if (a.o) a.o.getWorldQuaternion(_q); else _q.identity();
    if (this.h) { const h = this.h; h.t += dt; const u = clamp(h.t / h.d); _w.lerpVectors(h.f, _v, u); _w.y += h.h * 4 * u * (1 - u); this.pos.copy(_w); s = lerp(h.s0, a.s, u); ry = h.y0 + wrap(a.ry - h.y0) * ss(0, 1, u); flip = h.flip * u * TAU; if (h.t < 0) this.sq = .22 * ss(-.18, 0, h.t); if (u >= 1) { const cb = h.cb; this.h = null; this.sv = 6.5; cb && cb(this); } }
    else { this.jv -= 13 * dt; this.jy += this.jv * dt; if (this.jy < 0) { if (this.jv < -1) this.sv += -this.jv * 1.5; this.jy = 0; this.jv = 0; } this.pos.copy(_v); this.pos.y += this.jy * s; if ((this.next -= dt) < 0) { this.next = rnd(4, 11); if (this.lively !== 0) this.cheer(rnd(.35, .6)); } }
    // look at the camera or at a point, never turning the back completely
    const L = this.look || (cam && this.faceCam !== 0 ? cam.position : null); if (L && !this.h) { _w.set(0, 0, 1).applyQuaternion(_q); const oy = atan2(_w.x, _w.z), want = wrap(atan2(L.x - this.pos.x, L.z - this.pos.z) - oy - a.ry), lim = this.look ? 3.2 : this.faceCam || 1.25; ry = a.ry + clamp(want, -lim, lim); }
    this.yaw += wrap(ry - this.yaw) * (1 - exp(-dt * (this.h ? 20 : 5)));
    this.sv += (-this.sq * 190 - this.sv * 11) * dt; this.sq = clamp(this.sq + this.sv * dt, -.28, .34); const br = .012 * sin(t * 2.3 + this.ph), y = 1 - this.sq + br, xz = 1 + this.sq * .55 - br * .5;
    g.position.copy(this.pos); g.quaternion.copy(_q).multiply(_q2.setFromAxisAngle(UP, this.yaw)); if (flip) g.quaternion.multiply(_q2.setFromAxisAngle(_w.set(1, 0, 0), flip)); g.scale.set(s * xz, s * y, s * xz);
    this.glow += (this.gT - this.glow) * (1 - exp(-dt * 6)); g.emis(this.c, this.glow * (.75 + .25 * sin(t * 5 + this.ph)));
  }
}
