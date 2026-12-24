// 姫：骨は持たない。体ごと滑るように進み、傾き・浮き沈み・くるりの回転と、布と髪の揺れ（頂点の計算）だけで動きを出す
import * as THREE from 'three';
import { U, skinned } from './shaders.js';
import { damp, clamp, wrap } from './rig.js'; import { real } from './geo.js';
export class Princess {
  constructor(gltf, world, fx) {
    this.w = world; this.fx = fx; this.g = new THREE.Group(); this.g.name = 'princess'; this.in = new THREE.Group(); this.g.add(this.in); this.M = [];
    for (const n of ['pr_face', 'pr_body', 'pr_hair', 'pr_strands', 'pr_skirt', 'pr_bodice', 'pr_cap', 'pr_eyes', 'pr_lash', 'pr_jewel', 'pr_sleeves']) { const o = gltf.getObjectByName(n); if (!o) { console.info('no', n); continue; } const map = o.material && o.material.map; const m = skinned(map, { blend: n === 'pr_sleeves', depth: n === 'pr_sleeves', two: n === 'pr_sleeves' || n === 'pr_skirt' || n === 'pr_hair' || n === 'pr_strands' || n === 'pr_lash', eye: n === 'pr_eyes', dyn: n === 'pr_skirt' || n === 'pr_bodice' || n === 'pr_body', hair: n === 'pr_hair' || n === 'pr_strands' }); const q = new THREE.Mesh(real(o), m); q.name = n; q.frustumCulled = false; if (n === 'pr_sleeves') q.renderOrder = 3; this.in.add(q); this.M.push(m); }
    this.x = 0; this.z = 0; this.y = world.float(0, 0); this.yaw = -36 * Math.PI / 180; this.face = null; this.sp = 0; this.path = []; this.on = null; this.roll = 0; this.pitch = 0; this.spin = 0; this.spinV = 0; this.hop = 0; this.hopV = 0; this.vx = 0; this.vz = 0; this.bob = 0; this.max = 3.1; this.travel = 0; this.lv = new THREE.Vector3(); this.trail = 0; this.turnV = 0; this.arrived = true; this.pos = new THREE.Vector3(); this.sync(0);
  }
  go(x, z, cb, face) { const L = this.w.route(this.x, this.z, x, z); this.on = cb || null; this.face = face || null; if (!L) { this.path = []; if (cb) { this.on = null; cb(false); } return false; } this.path = L; this.arrived = false; return true; }
  lookTo(x, z) { this.face = [x, z]; }
  twirl(n = 1) { this.spinV = Math.max(this.spinV, 5.2 + n * 2.1); this.spinN = (this.spinN || 0) + n; this.left = (this.left || 0) + n * Math.PI * 2; }
  jump(v = 1.5) { this.hopV = Math.max(this.hopV, v); }
  get moving() { return this.path.length > 0; }
  update(dt, T) {
    let dx = 0, dz = 0, rem = 0; if (this.path.length) { const p = this.path[0]; dx = p[0] - this.x; dz = p[1] - this.z; const d = Math.hypot(dx, dz); rem = d; for (let i = 1; i < this.path.length; i++) rem += Math.hypot(this.path[i][0] - this.path[i - 1][0], this.path[i][1] - this.path[i - 1][1]); if (d < Math.max(.06, this.sp * dt * 1.2) || (this.path.length > 1 && d < .22)) { this.path.shift(); if (!this.path.length) { this.arrived = true; const f = this.on; this.on = null; if (f) f(true); } } if (d > 1e-4) { dx /= d; dz /= d; } }
    const want = this.path.length ? Math.min(this.max, .35 + Math.sqrt(Math.max(rem - .05, 0) * 2.6)) : 0; this.sp = damp(this.sp, want, this.path.length ? 2.6 : 5, dt); const k = 1 - Math.exp(-7 * dt); this.vx += (dx * this.sp - this.vx) * k; this.vz += (dz * this.sp - this.vz) * k; if (!this.path.length) { this.vx *= Math.exp(-6 * dt); this.vz *= Math.exp(-6 * dt); }
    let nx = this.x + this.vx * dt, nz = this.z + this.vz * dt; if (!this.w.free(nx, nz)) { if (this.w.free(nx, this.z)) nz = this.z; else if (this.w.free(this.x, nz)) nx = this.x; else { nx = this.x; nz = this.z; } if (this.path.length) { const p = this.path[0], q = Math.hypot(p[0] - this.x, p[1] - this.z); if (this.w.free(p[0], p[1]) && q > .02) { const s = Math.min(1, this.sp * dt / q); const ax = this.x + (p[0] - this.x) * s, az = this.z + (p[1] - this.z) * s; if (this.w.free(ax, az)) { nx = ax; nz = az; } } } }
    this.travel += Math.hypot(nx - this.x, nz - this.z); this.x = nx; this.z = nz; const v = Math.hypot(this.vx, this.vz);
    // 行く手の高さも見て、早めにふわりと浮く
    const a = this.w.float(this.x, this.z), b = v > .3 ? this.w.float(this.x + this.vx * .32, this.z + this.vz * .32) : a, c = v > .3 && this.w.free(this.x + this.vx * .16, this.z + this.vz * .16) ? this.w.float(this.x + this.vx * .16, this.z + this.vz * .16) : a; const ty = Math.max(a, Math.min(b, a + .9), Math.min(c, a + .9)); this.y = ty > this.y ? Math.max(damp(this.y, ty, 9, dt), a) : damp(this.y, ty, 3.2, dt);
    let ty2; if (v > .35) ty2 = Math.atan2(this.vx, this.vz); else if (this.face) ty2 = Math.atan2(this.face[0] - this.x, this.face[1] - this.z); if (ty2 !== undefined) { const e = wrap(ty2 - this.yaw), r = clamp(e * 4.2, -4.2, 4.2); this.turnV = damp(this.turnV, r, 8, dt); } else this.turnV = damp(this.turnV, 0, 5, dt); this.yaw = wrap(this.yaw + this.turnV * dt);
    if (this.left > 0) { this.spinV = damp(this.spinV, clamp(this.left * 1.7, .7, 8.5), 6, dt); const s = Math.min(this.left, this.spinV * dt); this.left -= s; this.spin += s; if (this.left <= 1e-4) { this.left = 0; } } else this.spinV = damp(this.spinV, 0, 4, dt);
    if (this.hop > 0 || this.hopV > 0) { this.hop += this.hopV * dt; this.hopV -= 2.6 * dt; if (this.hop <= 0) { this.hop = 0; this.hopV = 0; } }
    const s = Math.sin(this.yaw), co = Math.cos(this.yaw); this.lv.set(this.vx * co - this.vz * s, 0, this.vx * s + this.vz * co); this.pitch = damp(this.pitch, clamp(this.lv.z * .055, -.1, .17), 4, dt); this.roll = damp(this.roll, clamp(-this.turnV * v * .028, -.13, .13), 4, dt); this.bob = Math.sin(T * 1.35) * .014 + Math.sin(T * .8 + 1) * .008 - .012;
    this.trail += dt * (v > .5 ? 1 : 0); if (this.trail > .16) { this.trail = 0; this.fx.burst.emit(this.x - this.vx * .12, this.y + .25 + Math.random() * .6, this.z - this.vz * .12, 1, { spread: .3, up: .4, out: .12, r: .016, life: 2.2 }); }
    this.sync(T);
  }
  sync(T) { this.g.position.set(this.x, this.y + this.bob + this.hop, this.z); this.g.rotation.y = this.yaw; this.in.rotation.set(this.pitch, this.spin, this.roll, 'YXZ'); this.pos.copy(this.g.position); U.uPr.value.copy(this.pos); const w = this.yaw + this.spin, s = Math.sin(w), c = Math.cos(w); for (const m of this.M) { const u = m.uniforms; u.uSpin.value = this.spinV * (this.left > 0 || this.spinV > .2 ? 1 : 0) * .16 + this.turnV * .05; u.uVel.value.set(this.vx * c - this.vz * s, this.hopV, this.vx * s + this.vz * c); u.uYaw.value = w; } }
}
