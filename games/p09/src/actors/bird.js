// 鳥（店主・親鳥・ひな・つばめ）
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
export class Bird {
  constructor(name, o = {}) { this.name = name; let mat = skinMat(); if (o.tint) { mat = uber({ P_TINT: 1 }, { uTint: { value: new THREE.Vector3(...o.tint) } }); } this.m = rig(name, mat, skinDep()); this.B = this.m.B; this.s = o.scale || 1; this.m.scale.setScalar(this.s); this.t = Math.random() * 20; this.ny = 0; this.nx = 0; this.nt = 0; this.tilt = 0; this.bl = Math.random() * 3; this.happy = 0; this.hopT = 0; this.flap = 0; this.home = V(0, 0, 0); this.lookAt = null; this.hover = name === 'humming'; this.h = this.m.geometry.boundingBox.max.y * this.s; this.ph = Math.random() * 6; }
  cheer(d = 2.2) { this.happy = d; } shake() { this.no = 1.1; } nod() { this.pk = .7; }
  update(dt) {
    this.t += dt; const t = this.t, B = this.B; this.nt -= dt; if (this.nt < 0) { this.nt = .7 + Math.random() * 2.2; this.ty = (Math.random() - .5) * .9; this.tz = (Math.random() - .5) * .35; this.tx = (Math.random() - .4) * .16; if (this.lookAt) { const v = this.m.worldToLocal(this.lookAt.clone()); this.ty = clamp(Math.atan2(v.x, v.z), -1.1, 1.1) + (Math.random() - .5) * .15; } } this.ny = sm(this.ny, this.ty || 0, 13, dt); this.nx = sm(this.nx, this.tx || 0, 13, dt); this.tilt = sm(this.tilt, this.tz || 0, 10, dt); let nz = this.tilt, ny = this.ny, nx = this.nx;
    if (this.no > 0) { this.no -= dt; nz = Math.sin(this.no * 7) * .4; } if (this.pk > 0) { this.pk -= dt; nx += Math.sin((1 - this.pk / .7) * PI) * .55; }
    this.bl -= dt; if (this.bl < 0) this.bl = 1.5 + Math.random() * 3.5; B.eyes.scale.y = this.bl < .13 || this.happy > 0 && this.happy < 99 && Math.sin(t * 5) > .75 ? .15 : 1; const br = Math.sin(t * 2.2 + this.ph); B.body.scale.set(1 + br * .012, 1 - br * .010, 1 + br * .016); let hop = 0, fl = this.flap, sq = 0; if (this.happy > 0) { this.happy -= dt; const e = Math.min(1, this.happy * 2); hop = Math.abs(Math.sin(t * 7.5)) * .30 * e; fl = Math.max(fl, .75 * e); nz += Math.sin(t * 7.5) * .14 * e; B.beak.rotation.x = Math.max(0, Math.sin(t * 15)) * .12 * e; } else B.beak.rotation.x = sm(B.beak.rotation.x, 0, 10, dt); if (this.hover) { fl = 1.0; hop += .32 + Math.sin(t * 2.4) * .06; }
    const f = fl ? (Math.sin(t * (this.hover ? 46 : this.air ? 9 : 17)) * .75 + (this.air ? .85 : .95)) * fl : 0, idle = Math.max(0, Math.sin(t * .8 + this.ph) - .93) * 3; B.wingL.rotation.z = f * 1.25 + idle + .03 * br; B.wingR.rotation.z = -B.wingL.rotation.z; if (this.air) { B.wingL.rotation.x = B.wingR.rotation.x = .5; B.legL.rotation.x = B.legR.rotation.x = 1.0; } B.tail.rotation.x = Math.sin(t * 1.7) * .06 - (this.happy > 0 ? Math.sin(t * 20) * .12 : 0); if (B.neck2) { B.neck1.rotation.set(nx * .3 + Math.sin(t * 1.1) * .03, ny * .3, nz * .3); B.neck2.rotation.set(nx * .3, ny * .3, nz * .3); B.head.rotation.set(nx * .5, ny * .5, nz * .5); } else { B.neck1.rotation.set(nx * .3, ny * .35, nz * .35); B.head.rotation.set(nx * .7, ny * .65, nz * .65); }
    this.m.position.set(this.home.x, this.home.y + hop * this.s, this.home.z);
  }
}
