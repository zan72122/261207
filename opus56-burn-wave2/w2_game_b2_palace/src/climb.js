// 「よっこいしょ」：両手で裾をつまむ → 持ち上げる → 片足を段にかける → 体を押し上げる → 反対の足をおろす → 裾を放す。下りは「ひょい」と短く
import { sm, mixf, wrap } from './body.js';
export class Climb {
  constructor(l, a, P, body) {
    this.l = l; this.t = 0; this.a = a; this.x0 = P.x; this.z0 = P.z; this.y0 = P.y; this.yaw0 = P.yaw; this.yaw = Math.atan2(l.dx, l.dz); this.dy = wrap(this.yaw - this.yaw0); const w = l.e1 - l.e0, flat = l.hm - l.h1 < .10; this.up = l.hm - l.h0 > .21; this.r = l.hm - l.h0; this.sS = Math.max(0, l.e0 - .31);
    this.K = l.e0 + Math.min(w, .22) / 2 - .045; this.sE = flat ? Math.max(l.e0 + .40, .5) : l.e1 + .30; for (let k = 0; k < 9; k++) { const q = this.sE + (k ? Math.ceil(k / 2) * .06 * (k % 2 ? 1 : -1) : 0); if (q < l.e1 + .2 && !flat) continue; if (P.w.free(a[0] + l.dx * q, a[1] + l.dz * q)) { this.sE = q; break; } }      // 着地は、立てる升の中に
    this.flat = flat; this.done = 0; this.k = 0; this.lift = 0; this.hand = 0; this.act = {}; this.first = this.up ? 1 : (body.A[0].foot.p.x - P.x) * l.dx + (body.A[0].foot.p.z - P.z) * l.dz > 0 ? 1 : 0; this.T = this.up ? 2.45 : 1.72; this.go = this.up ? 2.12 : 1.42; this.ev = [];
  }
  at(s, side) { const { dx, dz } = this.l; return [this.a[0] + dx * s + dz * side, this.a[1] + dz * s - dx * side]; }
  foot(B, i, s, dur, y, clr) { const [x, z] = this.at(s, i ? -.062 : .062); const F = B.A[i].foot, top = Math.max(F.p.y, y ?? -9); B.stepTo(i, x, z, this.yaw, dur, y === undefined ? clr : Math.max(clr, this.l.hm + clr - top), y); }
  once(k, t) { if (this.k === k && this.t >= t) { this.k++; return true; } return false; }
  update(dt, P, B) {
    this.t += dt; const t = this.t, l = this.l, f = this.first, o = 1 - f, A = this.act; let s, y;
    const s0 = (this.x0 - this.a[0]) * l.dx + (this.z0 - this.a[1]) * l.dz, lat0 = (this.x0 - this.a[0]) * l.dz - (this.z0 - this.a[1]) * l.dx;
    if (this.up) {
      if (this.once(0, .02)) this.foot(B, o, this.sS, .32, undefined, .05); if (this.once(1, .30)) this.foot(B, f, this.sS + .02, .24, undefined, .04); if (this.once(2, .84)) { this.foot(B, f, this.K, .46, l.hm, .07); this.ev.push('step'); } if (this.once(3, 1.42)) { this.foot(B, o, this.flat ? this.K + .26 : l.e1 + .17, .46, this.flat ? undefined : l.h1, .09); this.ev.push('push'); } if (this.once(4, 1.86)) { this.foot(B, f, this.sE - .02, .32, undefined, .08); this.ev.push('land'); }
      this.hand = sm(.06, .40, t) * (1 - sm(2.02, 2.38, t)); this.lift = sm(.40, .82, t) * (1 - sm(1.95, 2.40, t)) + .10 * Math.sin(Math.PI * sm(.72, 1.02, t)); const sK = this.K + .03; s = t < 1.08 ? mixf(s0, this.sS, sm(.02, .5, t)) - .025 * Math.sin(Math.PI * sm(.80, 1.12, t)) : t < 1.62 ? mixf(this.sS, sK, sm(1.06, 1.60, t)) : mixf(sK, this.sE, sm(1.60, 2.14, t));
      y = mixf(this.y0, l.h0, sm(0, .3, t)); y = mixf(y, l.hm, Math.pow(sm(1.20, 1.74, t), 1.0)); if (!this.flat) y = mixf(y, l.h1, sm(1.70, 2.06, t));
      A.crouch = .085 * sm(.04, .34, t) * (1 - sm(.44, .80, t)) + .050 * sm(1.02, 1.24, t) * (1 - sm(1.38, 1.72, t)) + .035 * Math.sin(Math.PI * sm(1.98, 2.36, t)) - .008 * sm(1.6, 1.75, t) * (1 - sm(1.8, 2, t)); A.lean = .20 * sm(.04, .34, t) * (1 - sm(.46, .82, t)) - .07 * Math.sin(Math.PI * sm(.62, 1.02, t)) + .27 * sm(1.0, 1.26, t) * (1 - sm(1.46, 1.82, t)) + .04 * Math.sin(Math.PI * sm(1.85, 2.2, t)); A.lookDown = sm(.02, .28, t) * (1 - sm(1.55, 1.95, t)); A.tilt = .10 * Math.sin(Math.PI * sm(1.05, 1.75, t)) * (f ? 1 : -1); A.shift = (f ? 1 : -1) * (.030 * sm(.66, .88, t) * (1 - sm(1.12, 1.4, t)) - .026 * sm(1.3, 1.5, t) * (1 - sm(1.8, 2.0, t))); A.hipRoll = (f ? -1 : 1) * .07 * sm(.80, 1.02, t) * (1 - sm(1.3, 1.6, t)); A.hipYaw = (f ? 1 : -1) * .10 * sm(.85, 1.2, t) * (1 - sm(1.4, 1.7, t)); A.chest = .02; A.nod = -.10 * sm(1.95, 2.15, t) * (1 - sm(2.3, 2.45, t));
    } else {
      if (this.once(0, .02)) this.foot(B, o, this.sS, .28, undefined, .05); if (this.once(1, .46)) { this.foot(B, f, this.flat ? this.sE : l.e1 + .19, .44, l.h1, .08); this.ev.push('hop'); } if (this.once(2, .98)) { this.foot(B, o, this.sE, .36, undefined, Math.max(.07, l.hm - Math.max(l.h0, l.h1) + .06)); this.ev.push('land'); }
      this.hand = sm(.02, .30, t) * (1 - sm(1.34, 1.66, t)); this.lift = .82 * sm(.24, .54, t) * (1 - sm(1.26, 1.68, t)); s = t < .55 ? mixf(s0, this.sS + .03, sm(.02, .5, t)) : mixf(this.sS + .03, this.sE, sm(.52, 1.20, t)); y = mixf(mixf(this.y0, l.h0, sm(0, .25, t)), l.h1, sm(.62, 1.02, t)); A.crouch = .05 * sm(.02, .25, t) * (1 - sm(.3, .5, t)) + .055 * Math.sin(Math.PI * sm(.84, 1.30, t)); A.lean = .15 * sm(.02, .25, t) * (1 - sm(.32, .6, t)) + .05 * Math.sin(Math.PI * sm(.5, 1.1, t)); A.lookDown = sm(.0, .25, t) * (1 - sm(1.0, 1.3, t)); A.shift = (f ? 1 : -1) * .028 * sm(.3, .5, t) * (1 - sm(.7, .95, t)); A.tilt = A.hipRoll = A.hipYaw = A.nod = 0;
    }
    A.still = 1; const la = lat0 * (1 - sm(0, .45, t)); P.x = this.a[0] + l.dx * s + l.dz * la; P.z = this.a[1] + l.dz * s - l.dx * la; P.y = y; P.yaw = wrap(this.yaw0 + this.dy * sm(0, .42, t)); return t >= this.T;
  }
}
