// 姫の車と、しずくのびん
import * as THREE from 'three';
import { rig, shape } from '../geo/shapes.js';
import { uber, depthMat, staticMesh, U } from '../gfx/uber.js';
import { groundAt } from '../world/layout.js';
import { GB, curve } from '../geo/gb.js';
import { P, C, mix, oklch } from '../gfx/palette.js';
import { nest } from '../world/shop.js';
import { feather, drop } from '../world/scenery.js';
import { goodsLike, glassMat, skinMat, skinDep } from './inst.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)); const angd = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export class Cart {
  constructor(scene) {
    const g = new GB(); this.g = new THREE.Group(); scene.add(this.g); g.mat(P.woodL, 'wood', .8); g.push().T(0, .52, 0); g.push().S(1, 1, 1.28); nest(g, .50, .32, 16, 5); g.pop(); g.pop(); g.mat(P.wood, 'wood', .8); for (const s of [-1, 1]) { g.at(s * .30, .46, .05, q => q.box(.07, .07, 1.55, .016)); g.tube(curve([[s * .30, .46, .8], [s * .22, .5, 1.1], [s * .06, .62, 1.38]], 10), .03, 7); } for (const z of [-.45, .1, .5]) g.at(0, .48, z, q => q.box(.7, .05, .09, .012)); g.mat(P.wickerD, 'wicker', .8); g.at(0, .62, 1.38, q => q.push().RX(1.2).torus(.045, .022, 12, 6).pop()); g.mat(P.wood, 'wood', .7); g.push().T(-.2, .62, 1.4).RZ(PI / 2).cyl(.022, .022, .4, 8).pop(); g.mat(P.woodD, 'wood', .8); g.push().T(-.56, .36, -.05).RZ(-PI / 2).cyl(.035, .035, 1.12, 8).pop(); g.at(0, .47, -.80, q => q.box(.66, .05, .44, .014)); g.mat(P.gold, 'cloth', .6); g.at(0, .51, -.80, q => q.torus(.185, .014, 22, 5));
    this.m = staticMesh(g.build()); this.g.add(this.m); this.wh = []; for (const s of [-1, 1]) { const w = new GB(); w.push().RZ(PI / 2); w.mat(P.wood, 'wood', .75).torus(.36, .045, 28, 8); w.mat(P.wickerD, 'wicker', .8).torus(.392, .02, 28, 5); w.mat(P.woodL, 'wood', .75); for (let i = 0; i < 8; i++) { const a = i * PI / 4; w.tube([V(0, 0, 0), V(Math.sin(a) * .35, 0, Math.cos(a) * .35)], .02, 6); } w.at(0, -.05, 0, q => q.cyl(.075, .075, .1, 12)); w.mat(P.gold, 'gold', .3).at(0, s > 0 ? -.075 : .04, 0, q => q.sph(.045, .035, .045, 10, 6)); w.pop(); const m = staticMesh(w.build()); m.position.set(s * .58, .40, -.05); this.g.add(m); this.wh.push(m); }
    // しずくのびん
    const j = new GB(); j.mat(C(.95, .02, 220), 'glass', .04).lathe([[0, .0], [.15, .0], [.178, .03], [.182, .30], [.16, .36], [.125, .385], [.125, .42], [.14, .43]], 26); this.jar = new THREE.Mesh(j.build(), glassMat()); this.jar.position.set(0, .50, -.80); this.jar.renderOrder = 3; this.g.add(this.jar); this.dr = goodsLike(drop(), 40); this.dr.position.copy(this.jar.position); this.dr.castShadow = false; this.g.add(this.dr); const M = new THREE.Matrix4(); this.slots = []; for (let l = 0; this.slots.length < 40; l++) { const n = l % 2 ? 6 : 7; for (let i = 0; i < n && this.slots.length < 40; i++) { const a = i / (n === 7 ? 6 : 6) * 2 * PI + l * .5, r = i === 6 ? 0 : .105; this.slots.push(V(Math.sin(a) * r, .055 + l * .062, Math.cos(a) * r)); } } this.slots.forEach((p, i) => { M.compose(p, new THREE.Quaternion().setFromEuler(new THREE.Euler((i * 37 % 10) / 6 - .8, i, (i * 13 % 10) / 6 - .8)), V(.52, .52, .52)); this.dr.setMatrixAt(i, M); }); this.dr.count = 0; this.n = 0;
    this.p = V(-1.2, 0, 14.4); this.ry = PI; this.items = []; this.t = 0; this.wob = 0;
  }
  setDrops(n) { if (n > this.n) for (let i = this.n; i < Math.min(40, n); i++) this.dr.iFx.setXY(i, U.uTime.value, 0); this.n = n; this.dr.count = Math.min(40, n); this.dr.iFx.needsUpdate = true; }
  slot(i) { const a = i * 2.4, l = i < 5 ? 0 : 1, r = i === 0 ? 0 : l ? .16 : .27; return V(Math.sin(a) * r * .9, .76 + l * .17, Math.cos(a) * r * 1.25); }
  jarPos(o = V()) { return this.g.localToWorld(o.set(0, 1.02, -.80)); }
  update(dt, pr) { this.t += dt; const hx = pr.p.x - Math.sin(pr.ry) * .24, hz = pr.p.z - Math.cos(pr.ry) * .24; const L = 1.42; let dx = hx - this.p.x, dz = hz - this.p.z, d = Math.hypot(dx, dz) || 1; const ox = this.p.x, oz = this.p.z; this.p.x = hx - dx / d * L; this.p.z = hz - dz / d * L; const ry = Math.atan2(dx, dz); this.ry = ry; const g = groundAt(this.p.x, this.p.z), y = g ? g.y + (g.isl >= 0 ? .045 : 0) : pr.p.y; this.p.y = sm(this.p.y, y, 14, dt); const mv = (this.p.x - ox) * Math.sin(ry) + (this.p.z - oz) * Math.cos(ry); for (const w of this.wh) w.rotation.x += mv / .4; this.wob = sm(this.wob, 0, 3, dt); const sp = Math.min(1, Math.abs(mv) / dt / 5); this.g.position.copy(this.p); this.g.position.y += Math.abs(Math.sin(this.t * 13)) * .012 * sp; this.g.rotation.set(-Math.atan2(pr.p.y - this.p.y, L) * .9, ry, Math.sin(this.t * 9) * .012 * sp + Math.sin(this.t * 14) * .06 * this.wob, 'YXZ'); this.items.forEach((it, i) => { if (it.fly) return; const s = this.slot(i); it.m.position.lerp(s, 1 - Math.exp(-9 * dt)); it.m.position.y += Math.abs(Math.sin(this.t * 13 + i * 2)) * .004 * sp; }); }
}
// 鳥：息づかい、首かしげ、まばたき、はねる、はばたく
