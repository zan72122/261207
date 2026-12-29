// 動物1匹の体の動きと気持ち。のぞく → 駆けてくる → 踊る → 遊ぶ。
import * as THREE from 'three';
import { clamp, damp, dampAngle, ease, mix, sat, smooth, PI, TAU } from './util.js';

const V3 = THREE.Vector3, tmp = new V3();
const S = Math.sin, Cc = Math.cos, abs = Math.abs;

export class Actor {
  constructor(i, def, r, spot, env) {
    Object.assign(this, { i, def, ...r, env, spot, size: def.size }); this.isBird = def.sp === 'bird'; this.flyer = def.gait === 'fly';
    this.p = new V3().copy(spot.p); this.y = 0; this.yaw = spot.yaw || 0; this.state = 'hidden'; this.t = 0; this.seed = i * 7.31 + 1.3; this.up = 0; this.jy = 0; this.jv = 0; this.spin = 0; this.sq = 0; this.sqv = 0; this.blink = 1 + i * .37; this.cheer = 0; this.dizzy = 0; this.vel = 0; this.gp = 0; this.flap = 0; this.air = 0; this.slot = null; this.goal = new V3(); this.wait = 0; this.act = 'idle'; this.at = 0; this.happy = 0; this.foot = 0; this.tilt = 0; this.rollA = 0;
    this.mesh.visible = false; this.mesh.scale.setScalar(this.size); this.o = {}; for (const k of ['bx', 'by', 'bz', 'hx', 'hy', 'hz', 'al', 'ar', 'alf', 'arf', 'll', 'lr', 'ear', 'tail', 'tailx', 'jy', 'rx']) this.o[k] = 0;
  }
  // ---- 指示 ----
  peek() { if (this.state !== 'hidden') return; this.state = 'peek'; this.t = 0; this.mesh.visible = true; this.pop = 1; }
  join(slot) { this.slot = slot; this.state = 'travel'; this.t = 0; this.next = 'dance'; this.mesh.visible = true; this.path = null; this.bounce(3.2); }
  leaveDance() { if (this.state === 'dance' || this.state === 'travel') { this.state = 'play'; this.act = 'idle'; this.at = Math.random() * 1.2; this.perched = false; this.t = 0; } }
  bounce(v = 3.6) { if (this.jy <= .001) { this.jv = v; this.sqv += 2.5; } }
  poke() { this.cheer = 1; this.bounce(4.6); this.spinV = (this.i % 2 ? 1 : -1) * TAU; this.spinT = .001; }
  hopAside(from) { const dx = this.p.x - from.x, dz = this.p.z - from.z, l = Math.hypot(dx, dz) || 1; this.state = 'play'; this.act = 'go'; this.goal.set(clamp(this.p.x + dx / l * 2.6, -8.3, 8.3), 0, clamp(this.p.z + dz / l * 2.2, -5, 6)); this.fast = 1.5; this.at = 3; this.bounce(3); }

  moveTo(gx, gz, dt, speed, stop = .06) {
    // 雪だるまを丸くよけて進む
    let dx = gx - this.p.x, dz = gz - this.p.z; const d = Math.hypot(dx, dz); if (d < stop) { this.vel = damp(this.vel, 0, 9, dt); return true; }
    dx /= d; dz /= d;
    for (const c of this.env.solids()) { const ox = this.p.x - c.x, oz = this.p.z - c.z, l = Math.hypot(ox, oz), lim = c.r + this.size * .35 + .25; if (l < lim + .9 && (d > 1.7 || l < lim - .3) && this.t < 9) { const dot = -(ox * dx + oz * dz) / l; if (dot > .1 || l < lim) { const side = Math.sign(ox * dz - oz * dx) || 1, k = sat((lim + .9 - l) / .9); dx += (ox / l * .8 - side * oz / l * -1.1) * k; dz += (oz / l * .8 + side * ox / l * -1.1) * k; const q = Math.hypot(dx, dz) || 1; dx /= q; dz /= q; } } }
    const v = Math.min(speed, d * 3.2 + .5); this.vel = damp(this.vel, v, 6, dt); this.p.x += dx * this.vel * dt; this.p.z += dz * this.vel * dt; this.yaw = dampAngle(this.yaw, Math.atan2(dx, dz), 9, dt); return false;
  }

  update(dt, beat) {
    if (this.state === 'hidden') return; this.t += dt; const o = this.o, e = this.env, sz = this.size, T = e.time + this.seed;
    for (const k in o) o[k] = 0;
    // ばね：つぶれ・ジャンプ
    this.sqv += (-this.sq * 210 - this.sqv * 13) * dt; this.sq = clamp(this.sq + this.sqv * dt, -.32, .32);
    if (this.jv || this.jy > 0) { this.jv -= 13 * dt; this.jy += this.jv * dt; if (this.jy <= 0) { this.jy = 0; if (this.jv < -1.5) { this.sqv -= Math.min(4, -this.jv * .9); if (!this.perched) e.land(this); } this.jv = 0; } }
    if (this.spinT) { this.spinT += dt * 1.7; if (this.spinT >= 1) { this.spinT = 0; this.spin = 0; } else this.spin = ease(this.spinT) * this.spinV; }
    this.cheer = Math.max(0, this.cheer - dt * .9);
    let gy = e.ground(this.p.x, this.p.z), moving = false;
    o.hz = .05 * S(T * .9); o.tail = .12 * S(T * 2.3); o.al = o.ar = .06 * S(T * 1.7);

    if (this.state === 'peek') {
      // 茂みの後ろから、ぴょこんと顔を出したりひっこめたり
      const sp = this.spot; this.p.x = sp.p.x; this.p.z = sp.p.z; const duck = S(T * .37) > .82 && this.t > 3 && !this.cheer ? 1 : 0; this.up = damp(this.up, duck ? .25 : 1, this.t < 1 ? 7 : 5, dt);
      gy = sp.y - (sp.rope ? 0 : (1 - this.up) * 1.15 * sz) + sp.lift * this.up; this.yaw = dampAngle(this.yaw, Math.atan2(e.look.x - this.p.x, e.look.z - this.p.z) * .8, 3, dt); o.hz += .16 * S(T * .8); o.bz = .07 * S(T * .8); o.hy = .2 * S(T * .53);
      if (sp.rope) { gy = sp.y + .03 * S(T * 1.3); this.mesh.scale.setScalar(sz * Math.min(1, this.up * 1.05)); }
      if (this.cheer) { o.al = o.ar = 1.35 * sat(this.cheer * 3) + .3 * S(T * 16); }
    } else if (this.state === 'travel' || (this.state === 'play' && this.act === 'go')) {
      moving = true; let gx, gz, spd = (this.fast || 1) * { hop: 3.5, run: 4.0, waddle: 3.1, skip: 3.9, roll: 4.1, fly: 4.6 }[this.def.gait] * (this.state === 'travel' ? 1.12 : .62);
      if (this.state === 'travel') { const s = e.slotPos(this.slot, tmp); gx = s.x; gz = s.z; } else { gx = this.goal.x; gz = this.goal.z; }
      const done = this.moveTo(gx, gz, dt, spd * (this.t > 7 && this.state === 'travel' ? 1.5 : 1), this.state === 'travel' ? .3 + this.t * .03 : .1);
      if (this.isBird && this.slot && this.slot.perch !== undefined && this.state === 'travel') { const s = e.slotPos(this.slot, tmp), d = Math.hypot(s.x - this.p.x, s.z - this.p.z); this.air = damp(this.air, Math.max(0, s.y - gy) + .5 * sat(d), 2.6, dt); }
      else if (this.flyer) { const d = Math.hypot(gx - this.p.x, gz - this.p.z); this.air = damp(this.air, sat(d / 2.4) * (this.isBird ? 1.7 : 2.0), 4, dt); }
      if (done) { if (this.state === 'travel') { this.state = this.next; this.t = 0; this.fast = 1; if (!(this.slot.perch !== undefined)) this.air = 0; this.sqv -= 3; e.arrived(this); } else { this.act = 'idle'; this.at = 1 + Math.random() * 3.5; this.fast = 1; this.air = 0; } }
      this.gait(dt, o);
    } else if (this.state === 'dance') this.dance(dt, beat, o, e);
    else if (this.state === 'play') this.play(dt, o, e, T);
    if (!moving) this.vel = damp(this.vel, 0, 8, dt);
    if (this.flyer && this.state !== 'travel' && !this.perched && !(this.state === 'play' && this.act === 'go')) this.air = damp(this.air, 0, 5, dt);
    if (this.perched) { const s = e.slotPos(this.slot, tmp); this.p.set(s.x, 0, s.z); gy = s.y; this.air = 0; }

    // ---- 体に反映 ----
    const { b, mesh } = this, ch = sat(this.cheer * 2.5);
    if (ch && this.state !== 'peek') { o.al = mix(o.al, 1.5 + .28 * S(T * 15), ch); o.ar = mix(o.ar, 1.5 - .28 * S(T * 15), ch); }
    const f = this.flyer ? S(T * 26) * sat(this.air * 2) : 0; if (this.flyer && this.air > .08) { o.al = 1.25 + f * .95; o.ar = 1.25 + f * .95; o.ll = o.lr = .7; }
    mesh.position.set(this.p.x, gy + this.air + this.jy + o.jy * sz, this.p.z); mesh.rotation.set(0, this.yaw + this.spin + o.by, 0);
    const q = this.sq; mesh.scale.set(sz * (1 - q * .55), sz * (1 + q), sz * (1 - q * .55)); if (this.state === 'peek' && this.spot.rope) mesh.scale.multiplyScalar(Math.min(1, this.up * 1.05));
    b.root.rotation.x = o.rx; if (o.rx || this.wasRoll) { const h = .48; b.root.position.set(0, h - Cc(o.rx) * h, -S(o.rx) * h); this.wasRoll = o.rx !== 0; }
    b.body.rotation.set(o.bx, 0, o.bz); b.body.position.y = this.rest.body.y; b.head.rotation.set(o.hx, o.hy, o.hz);
    b.armL.rotation.set(-o.alf, 0, o.al); b.armR.rotation.set(-o.arf, 0, -o.ar);
    b.legL.rotation.x = o.ll; b.legR.rotation.x = o.lr;
    const vy = clamp((this.jv + (o.vy || 0)) * .06, -.4, .4), ear = o.ear + .05 * S(T * 1.9) - vy; b.earL.rotation.set(ear, 0, .06 * S(T * 2.7) - q * .8); b.earR.rotation.set(ear, 0, .06 * S(T * 2.2 + 1) + q * .8);
    b.tail.rotation.set(o.tailx, o.tail, 0); b.tail2.rotation.set(0, o.tail * .9, 0);
    this.blink -= dt; if (this.blink < -.15) this.blink = 1.5 + Math.random() * 3.6; const bl = this.blink < 0 ? Math.max(.08, abs(this.blink + .075) / .075) : 1, ey = this.eyeY; b.eyes.scale.set(1, Math.min(1, bl), 1); if (ey) b.eyes.position.y = this.rest.eyes.y;
  }

  gait(dt, o) {
    const g = this.def.gait, v = this.vel, sz = this.size; this.gp += dt * { hop: 2.1, run: 2.9, waddle: 1.75, skip: 2.1, roll: 1, fly: 1 }[g] * sat(v / 1.6 + .25); const ph = this.gp * TAU, k = sat(v / 1.2), old = this.foot; this.foot = Math.floor(this.gp * 2);
    if (this.foot !== old && this.air < .15 && k > .3) this.env.step(this, this.foot % 2 ? 1 : -1);
    if (g === 'hop') { const u = this.gp % 1, h = Math.max(0, S(u * PI)); o.jy = h * .42 * k; o.vy = Cc(u * PI) * 4 * k; o.bx = (.22 - .3 * u) * k; o.ll = o.lr = (.9 - 1.7 * u) * k; o.al = o.ar = .5 * h * k; o.alf = o.arf = .5 * k; if (u < .12) this.sqv -= 9 * dt * 10 * k; }
    else if (g === 'run') { o.ll = S(ph) * .95 * k; o.lr = -o.ll; o.alf = -S(ph) * .8 * k; o.arf = S(ph) * .8 * k; o.bx = .2 * k; o.hx = -.14 * k; o.jy = abs(S(ph)) * .085 * k; o.tailx = .3 * k + .1 * S(ph * 2); o.tail = .25 * S(ph); }
    else if (g === 'waddle') { o.ll = S(ph) * .7 * k; o.lr = -o.ll; o.bz = S(ph) * .14 * k; o.hz = -S(ph) * .1 * k; o.alf = -S(ph) * .6 * k; o.arf = S(ph) * .6 * k; o.jy = abs(S(ph)) * .055 * k; o.tail = .3 * S(ph); }
    else if (g === 'skip') { const u = abs(S(ph * .5)); o.jy = u * .24 * k; o.ll = S(ph * .5) * 1.0 * k; o.lr = -o.ll; o.alf = -S(ph * .5) * .9 * k; o.arf = -o.alf; o.bx = .1; o.vy = Cc(ph) * 2; }
    else if (g === 'roll') { if (v > 1.3) { this.rollA += v * dt / (.48 * sz); o.rx = this.rollA; o.bx = .6; o.hx = .5; o.alf = o.arf = 1.2; o.ll = o.lr = -1.1; } else { this.rollA = 0; o.ll = S(ph * 3) * .6 * k; o.lr = -o.ll; } }
  }

  // 踊り：32拍でひとめぐりの振り付け。輪の位置で少しずつずれて波になる。
  dance(dt, beat, o, e) {
    const sl = this.slot, bt = beat, fr = bt % 1, sec = Math.floor((bt % 32) / 4), a = sl.a || 0, big = this.size > 1.6, half = bt * .5, L = S(bt * PI), boun = abs(S(bt * PI)), s = sat(this.t * 1.5), tw = this.i % 2 ? 1 : -1;
    this.perched = sl.perch !== undefined;
    if (!this.perched) { const p = e.slotPos(sl, tmp); const d = Math.hypot(p.x - this.p.x, p.z - this.p.z); this.p.x = damp(this.p.x, p.x, 7, dt); this.p.z = damp(this.p.z, p.z, 7, dt); let face = Math.atan2(e.cam.x * .35 - this.p.x, e.cam.z - this.p.z), tang = p.dir ? Math.atan2(p.tx * p.dir, p.tz * p.dir) : face; if (p.dir) { let df = Math.atan2(S(tang - face), Cc(tang - face)); face += clamp(df, -1.05, 1.05) * .8; } this.yaw = dampAngle(this.yaw, face, 5, dt); }
    else this.yaw = dampAngle(this.yaw, (sl.perch === 0 ? -.35 : sl.perch === 1 ? .35 : 0), 4, dt);
    const u = (bt * .5) % 1, jump = Math.max(0, S(u * TAU));
    let old = this.foot; this.foot = Math.floor(bt); if (this.foot !== old && !this.perched) { e.step(this, this.foot % 2 ? 1 : -1); this.sqv -= big ? 1 : 1.5; }
    if (this.isBird) { o.jy = boun * .16; o.al = o.ar = .25 + (sec % 4 === 2 ? 1.1 + S(bt * TAU * 2) * .5 : boun * .7); o.hz = L * .3; o.hy = S(half * PI) * .4; o.tailx = boun * .4; return; }
    const m = [0, 0, 1, 1, 2, 3, 4, 4][sec];
    if (m === 0) { o.jy = boun * .13; o.ll = L * .65; o.lr = -L * .65; o.alf = -L * .75; o.arf = L * .75; o.al = o.ar = .55; o.bz = L * .1; o.hz += -L * .16; o.hx = -.08; }
    else if (m === 1) { o.jy = boun * .11; o.al = 1.0 + .7 * L; o.ar = 1.0 - .7 * L; o.bz = -L * .17; o.hz += L * .2; o.ll = L > 0 ? L * .5 : 0; o.lr = L < 0 ? -L * .5 : 0; }
    else if (m === 2) { const w = ((bt % 4) / 4 - (a + PI) / TAU + 1) % 1, j = w < .3 ? S(w / .3 * PI) : 0; o.jy = j * .85; o.al = o.ar = .4 + j * 1.2; o.ll = -j * .5; o.lr = j * .5; o.vy = w < .3 ? Cc(w / .3 * PI) * 4 : 0; o.hx = -j * .25; o.bz = L * .05 * (1 - j); }
    else if (m === 3) { const g = ((bt % 4) / 4), z = ease(sat(g * 1.6 - (this.i % 2) * .5)); o.by = z * TAU * tw; o.al = o.ar = 1.25 + .2 * S(bt * TAU); o.jy = boun * .1; o.tail = .5; }
    else { const cl = Math.pow(boun, .6); o.al = 1.38 + .3 * L; o.ar = 1.38 - .3 * L; o.bz = L * .2; o.hz += L * .16; o.jy = boun * .14; o.hx = -.15; o.ll = Math.max(0, L) * .35; o.lr = Math.max(0, -L) * .35; }
    o.ear += .1 * boun; o.tail += .35 * L; for (const k of ['jy', 'al', 'ar', 'bz', 'by', 'll', 'lr', 'alf', 'arf']) o[k] *= s;
  }

  // 自由な遊び：散歩・雪投げ・くるくる・寝ころぶ・雪を見上げる
  play(dt, o, e, T) {
    this.at -= dt; const k = this.act;
    if (k === 'idle' && this.at <= 0) {
      const r = Math.random();
      if (r < .5 || this.flyer) { this.act = 'go'; e.wander(this, this.goal); this.at = 9; }
      else if (r < .68) { this.act = 'throw'; this.at = 1.5; this.mate = e.friend(this); this.thrown = false; }
      else if (r < .8) { this.act = 'catch'; this.at = 3.2; } else if (r < .9) { this.act = 'roll'; this.at = 3.4; } else { this.act = 'hop'; this.at = 2.2; }
    }
    if (k === 'throw') { const m = this.mate; if (m) this.yaw = dampAngle(this.yaw, Math.atan2(m.p.x - this.p.x, m.p.z - this.p.z), 7, dt); const u = 1.5 - this.at; if (u < .6) { o.bx = .35 * sat(u * 4); o.arf = 1.0 * sat(u * 4); o.ar = -.2; } else { const w = sat((u - .6) / .16); o.ar = mix(2.3, .5, w); o.arf = mix(-.2, 1.3, w); o.bx = mix(-.15, .15, w); if (w > .5 && !this.thrown) { this.thrown = true; e.toss(this, m); } } if (this.at <= 0) { this.act = 'idle'; this.at = .8 + Math.random() * 2; } }
    else if (k === 'catch') { o.hx = -.42; o.al = 1.4 + .25 * S(T * 5); o.ar = 1.4 - .25 * S(T * 5); o.hz = .14 * S(T * 2); this.yaw += dt * .55; if (this.at <= 0) { this.act = 'idle'; this.at = 1; } }
    else if (k === 'roll') { const u = sat((3.4 - this.at) * 2.2) * sat(this.at * 2.2); o.rx = -1.25 * u; o.al = o.ar = u * (1.4 + .7 * S(T * 5.5)); o.ll = u * .5 * S(T * 5.5); o.lr = -o.ll; if (this.at <= 0) { this.act = 'idle'; this.at = .6; this.bounce(2.6); } }
    else if (k === 'hop') { if (this.jy <= .001 && this.at > .4) this.bounce(3); o.al = o.ar = 1.4 + .4 * S(T * 9); if (this.at <= 0) { this.act = 'idle'; this.at = 1.2; } }
    else { o.hy = .5 * S(T * .6); o.hz += .1 * S(T * 1.1); const lx = e.look; if (S(T * .21) > .2) this.yaw = dampAngle(this.yaw, Math.atan2(lx.x - this.p.x, lx.z - this.p.z), 2, dt); }
  }
}
