// Motion for anything that lives: beat-locked hops, springy squash, pop-off toppings, blinking, waving.
import { TAU, clamp, lerp, damp, ss, rnd } from './kit.js';

export class Bud {
  constructor(rig) { Object.assign(this, { rig, key: rig.key, kind: rig.kind, st: 'off', x: 0, y: 0, z: 0, tx: 0, tz: 0, yaw: 0, tyaw: .5, jy: 0, jv: 0, sq: 0, sqv: 0, spin: 0, ty: 0, tv: 0, tr: 0, blink: rnd(1, 4), happy: 0, sing: 0, arm: 0, armT: 0, act: null, press: 0, scale: 1, tscale: 1, swing: 0, sv: 0, off: rnd(0, 1), popT: 0, slot: -1, ground: 0, phase: rnd(TAU) }); }
  get h() { return this.rig.h * this.scale; }
  jump(v = 5, spin = 0) { if (this.jy > .5) return; this.jv = Math.max(this.jv, v); if (this.jy <= 0) { this.jy = .001; this.sqv += 1.6; } if (spin) this.spin += spin; this.tv = Math.max(this.tv, v * .55); this.happy = Math.max(this.happy, .5); }
  squash(v) { this.sqv -= v; }
  do(type, d = 1) { if (!this.act) this.act = { type, t: 0, d }; }
  // step: 0 walk, 1 hop, 2 hop+arms, 3 hop+turns, 4 party; beat: float; moving: 0..1
  update(dt, beat, step, moving, speed) {
    const r = this.rig, f = ((beat % 1) + 1) % 1, B = Math.floor(beat), free = this.st === 'hold' || this.st === 'arc';
    let y = 0, hs = 0, roll = 0, ox = 0, arm = 0, flip = 0, stretch = 0, wob = 0, extraSpin = 0;
    if (!free) {
      if (step === 0) { y = Math.abs(Math.sin(f * TAU)) * .07; roll = Math.sin(beat * Math.PI) * .075; hs = -Math.cos(f * TAU * 2) * .018; arm = .12 + Math.sin(beat * Math.PI) * .1; }
      else { const c = .2, H = [0, .2, .27, .32, .4][step]; if (f < c) { hs = -Math.sin(f / c * Math.PI) * .13; } else { const u = (f - c) / (1 - c); y = H * 4 * u * (1 - u); hs = .055 * Math.sin(u * Math.PI); }
        const a = speed * c * .5; ox = f < c ? lerp(a, -a, f / c) : lerp(-a, a, ss(0, 1, (f - c) / (1 - c))); ox *= moving;
        roll = step > 1 ? Math.sin(beat * Math.PI) * .09 : Math.sin(beat * Math.PI) * .045;
        arm = step === 1 ? .25 + y : step === 2 ? (B % 2 ? .3 : .75) : step === 3 ? (B % 4 === 3 ? 1 : .55) : (B % 4 < 2 ? .95 : .45); }
      if (r.pogo) { y *= 1.35; }
    }
    // free jump
    if (this.jv || this.jy > 0) { this.jv -= 21 * dt; this.jy += this.jv * dt; if (this.jy <= 0) { this.sqv -= clamp(-this.jv * .42, 0, 3.2); this.jy = 0; this.jv = 0; this.landed = true; } }
    this.sqv += (-this.sq * 210 - this.sqv * 13) * dt; this.sq = clamp(this.sq + this.sqv * dt, -.42, .42); this.press = damp(this.press, this.held ? 1 : 0, 16, dt);
    if (this.act) { const A = this.act; A.t += dt / A.d; const t = A.t, e = Math.sin(clamp(t) * Math.PI), s = ss(0, 1, t); if (A.type === 'roll') { flip = -s * TAU; } else if (A.type === 'flip') { extraSpin = 0; flip = s * TAU; } else if (A.type === 'top') extraSpin = s * TAU * 3; else if (A.type === 'tall') { stretch = Math.sin(t * Math.PI) * .42 + Math.sin(t * 30) * .03 * (1 - t); extraSpin = s * TAU; } else if (A.type === 'wobble') { wob = Math.sin(t * 34) * .24 * (1 - t); stretch = Math.sin(t * 26) * .13 * (1 - t); } else if (A.type === 'puff') stretch = -.0, this.puff = e * .28; arm = 1; if (t >= 1) { this.act = null; this.puff = 0; } }
    const d = this.spin * (1 - Math.exp(-7 * dt)); this.spin -= d; this.spun = (this.spun || 0) + d; if (this.spin < .01) { this.spin = 0; this.spun = 0; }
    this.yaw = damp(this.yaw, this.tyaw, 7, dt); this.scale = damp(this.scale, this.tscale, 6, dt);
    const S = this.sq + hs + stretch - this.press * .24, sy = Math.max(.35, 1 + S), sx = Math.max(.5, 1 - S * .55) * (1 + (this.puff || 0)), g = r.root;
    g.position.set(this.x + ox * this.scale, this.y + this.ground + (y + this.jy) * this.scale, this.z); g.rotation.set(0, this.yaw + (this.spun || 0) + extraSpin, 0); g.scale.setScalar(this.scale);
    r.sq.scale.set(sx, sy, sx); this.sv += (-this.swing * 90 - this.sv * 7) * dt; this.swing += this.sv * dt;
    r.sq.rotation.z = roll + wob + this.swing; r.sq.rotation.x = 0; r.sq.position.set(0, 0, 0);
    if (flip) { const c = r.h * .45, R = this.act && this.act.type === 'roll'; if (R) { r.sq.rotation.z = flip; r.sq.position.set(-Math.sin(-flip) * c * 1, c - Math.cos(flip) * c, 0); r.sq.position.x = Math.sin(flip) * c; } else { r.sq.rotation.x = -flip; r.sq.position.set(0, c - Math.cos(flip) * c, Math.sin(flip) * c); } }
    // topping pops off and drops back
    if (r.top) { this.tv -= 17 * dt; this.ty += this.tv * dt; if (this.ty < 0) { this.ty = 0; this.tv = this.tv < -1.4 ? -this.tv * .36 : 0; } this.tr = this.ty > .02 ? this.tr + dt * 7 : damp(this.tr % TAU, 0, 12, dt); r.top.position.y = r.topY + this.ty; r.top.rotation.y = this.tr; r.top.rotation.z = Math.sin(this.tr) * Math.min(.5, this.ty); }
    // arms: 0 down, 1 up
    if (r.aL) { this.sing = Math.max(0, this.sing - dt); const T = free ? 1 : this.sing > 0 || this.jy > .25 ? 1 : Math.max(arm, this.armT); this.arm = damp(this.arm, T, 14, dt); const w = (this.wave || free) ? Math.sin(beat * TAU * 1.5) * .28 : 0, a = this.arm; r.aL.rotation.z = -(.42 + 2.05 * a + w); if (!r.wand) r.aR.rotation.z = .42 + 2.05 * a - w; const sw = step === 0 ? Math.sin(beat * Math.PI * 2) * .5 * moving : 0; r.aL.rotation.x = -sw; if (!r.wand) r.aR.rotation.x = sw; }
    // feet
    for (let k = 0; k < r.feet.length; k++) { const q = r.feet[k], s = k ? 1 : -1, air = y + this.jy; let L = 0, F = 0; if (free) { L = -.02; F = Math.sin(beat * TAU * 2 + k * Math.PI) * .12; } else if (step === 0) { const p = Math.sin(f * TAU + (k ? Math.PI : 0)); L = Math.max(0, p) * .1; F = Math.cos(f * TAU + (k ? Math.PI : 0)) * .1 * moving; } else { F = air > .03 ? s * Math.sin(f * Math.PI) * .09 : 0; L = -Math.min(.05, air * .2); } q.position.set(q.userData.x * (1 + this.press * .25), .13 + L * 1, .04 + F); q.rotation.x = -F * 2; }
    if (flip) for (const q of r.feet) q.visible = false; else for (const q of r.feet) q.visible = true;
    // face
    this.happy = Math.max(0, this.happy - dt); this.blink -= dt; const joy = this.happy > 0 || this.press > .3 || !!this.act; r.eyes.visible = !joy; r.happy.visible = joy; r.eyes.scale.y = this.blink < .12 ? Math.max(.08, Math.abs(this.blink - .06) / .06) : 1; if (this.blink < 0) this.blink = rnd(1.8, 5);
    const op = this.sing > 0 || joy || free; r.open.visible = op; if (r.key !== 'pony') r.smile.visible = !op;
  }
}
