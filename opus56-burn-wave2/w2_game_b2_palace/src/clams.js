// 貝：上の殻が蝶番のまわりに開く。中の真珠は開くまで見えず、すき間から灯りがもれる
import * as THREE from 'three';
import { U, lidMat, pearlMat, haloMat } from './shaders.js';
import { damp, clamp } from './rig.js';
export class Clam {
  constructor(it, parts, o = {}) {
    this.it = it; this.id = it.id; this.big = !!o.big; this.g = new THREE.Group(); this.open = 0; this.v = 0; this.want = 0; this.max = it.movable.angle * Math.PI / 180; this.k = o.big ? 9 : 34; this.c = o.big ? 5.2 : 7.4; this.jig = 0; this.pos = new THREE.Vector3(...it.interact.point); this.bub = 0; this.has = false; this.tease = 0;
    const ax = new THREE.Vector3(...it.movable.axis), pv = new THREE.Vector3(...it.movable.pivot); this.M = []; for (const p of parts) { const m = lidMat({ ax, pv }); m.uniforms.uA.value = -this.max; m.uniforms.uPc.value.set(...it.pearl.center, it.pearl.radius); const q = new THREE.Mesh(p.geometry, m); q.position.copy(p.position); q.quaternion.copy(p.quaternion); q.scale.copy(p.scale); if (!q.geometry.boundingSphere) q.geometry.computeBoundingSphere(); if (!q.geometry.userData.wide) { q.geometry.boundingSphere.radius *= 2.1; q.geometry.userData.wide = 1; } this.g.add(q); this.M.push(m); }
    this.pp = new THREE.Vector3(...it.pearl.center); this.pr = it.pearl.radius; this.pearl = new THREE.Mesh(new THREE.IcosahedronGeometry(1, o.big ? 5 : 4), pearlMat({ col: o.col })); this.pearl.scale.setScalar(this.pr); this.pearl.position.copy(this.pp); this.g.add(this.pearl); this.halo = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), haloMat({ a: 0, col: o.hcol || [1, .84, .62] })); this.halo.renderOrder = 7; this.halo.position.copy(this.pp); this.g.add(this.halo); this.col = o.col;
    const f = it.movable.front; this.fr = new THREE.Vector3(...f);
  }
  set(want) { this.want = want; }
  nudge(v = 3) { this.v += v; }
  update(dt, T, fx) {
    const br = this.want === 0 && this.has ? .045 + .04 * Math.max(0, Math.sin(T * 1.1 + this.pp.x * 3)) + this.tease * .10 : 0; const tg = this.want > 0 ? this.want : br; this.v += ((tg - this.open) * this.k - this.v * this.c) * dt; this.open += this.v * dt; if (this.open < 0) { this.open = 0; this.v *= -.25; } if (this.open > 1.12) { this.open = 1.12; this.v *= -.2; }
    const a = (this.open + (this.want > .5 ? .012 * Math.sin(T * 1.7 + this.pp.z) : 0) - 1) * this.max; for (const m of this.M) { m.uniforms.uA.value = a; m.uniforms.uOp.value = clamp(this.open, 0, 1); m.uniforms.uHas.value = damp(m.uniforms.uHas.value, this.has ? 1 : 0, 3, dt); }
    { const e = clamp(this.open * 1.35, 0, 1), q = 1 - e * e * (3 - 2 * e), s = this.it.pearl.sink || [0, 0, 0], r = this.pr * (1 - (1 - (this.it.pearl.shrink ?? 1)) * q) * (this.big ? 1 + .22 * (1 - q) : 1); this.pearl.position.set(this.pp.x + s[0] * q, this.pp.y + s[1] * q, this.pp.z + s[2] * q); this.pearl.scale.setScalar(r); this.halo.position.copy(this.pearl.position); }
    this.pearl.visible = this.has; this.halo.visible = this.has; const hs = this.pr * (this.big ? 2.7 : 3.4) * (.9 + .08 * Math.sin(T * 2.6)); this.halo.scale.setScalar(hs * (this.open > .3 ? 1 : .8)); this.halo.material.uniforms.uA.value = this.has ? (.30 + .5 * clamp(this.open * 1.6, 0, 1)) * (this.big ? .55 : .9) + this.tease * .3 : 0; this.pearl.material.uniforms.uLit.value = .35 + .3 * Math.sin(T * 2.2 + this.pp.x);
    // 開いた貝からは泡の小さな流れが立ち続ける
    this.bub -= dt; if (this.bub < 0) { const on = this.open > .45; this.bub = on ? (this.big ? .05 : .22) : (this.has ? 1.1 + Math.random() : 3 + Math.random() * 4); fx.burst.emit(this.pp.x + this.fr.x * this.pr * (on ? 0 : 1.6), this.pp.y + this.pr * (on ? .6 : .2), this.pp.z + this.fr.z * this.pr * (on ? 0 : 1.6), 1, { spread: this.pr * (on ? .9 : .5), up: .55, out: .05, r: this.big ? .030 : .017, life: 3.4, over: .05 }); }
  }
}
