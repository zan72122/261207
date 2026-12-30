// 姫
import * as THREE from 'three';
import { rig, shape } from '../geo/shapes.js';
import { uber, depthMat, staticMesh, U } from '../gfx/uber.js';
import { drawFace } from './face.js';
import { groundAt } from '../world/layout.js';
import { GB, curve } from '../geo/gb.js';
import { P, C, mix, oklch } from '../gfx/palette.js';
import { nest } from '../world/shop.js';
import { feather, drop } from '../world/scenery.js';
import { goodsLike, glassMat, skinMat, skinDep } from './inst.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sm = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)); const angd = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
export class Princess {
  constructor(scene) {
    this.fo = { value: new THREE.Vector2(0, .5) }; this.m = rig('princess', uber({ P_FACE: 1, P_PRIN: 1 }, { uFace: { value: drawFace() }, uFaceO: this.fo }), skinDep()); this.m.frustumCulled = false; scene.add(this.m); this.B = this.m.B; this.p = V(-1.2, 0, 12.6); this.ry = PI; this.v = 0; this.ph = 0; this.t = 0; this.path = null; this.mouth = 0; this.blink = 2; this.act = null; this.at = 0; this.look = 0; this.tl = [0, 0, 0, 0]; this.pull = 1; this.sit = 0;
    // 肩掛けの羽根（届けるたび一枚）
    this.fe = goodsLike(feather(1), 12); this.fe.castShadow = true; const Q = new THREE.Quaternion(), M = new THREE.Matrix4(); for (let i = 0; i < 12; i++) { const r2 = i >= 7, k = r2 ? i - 7 - 2 : i - 3, a = PI + k * (r2 ? .36 : .37), y = r2 ? .905 : .84, R = r2 ? .155 : .192; Q.setFromEuler(new THREE.Euler(.42, a, 0, 'YXZ')); M.compose(V(Math.sin(a) * R * 1.22, y - .99, Math.cos(a) * R * .98 + .042), Q, V(1.25, 1.12, 1)); this.fe.setMatrixAt(i, M); } this.fe.count = 0; this.B.cape.add(this.fe); this.nf = 0;
  }
  addFeather(col) { if (this.nf >= 12) return; const i = [3, 2, 4, 9, 1, 5, 8, 10, 0, 6, 7, 11][this.nf]; this.fe.iCol.setXYZW(i, ...col, 1); this.fe.iFx.setXY(i, U.uTime.value, 0); this.fe.iCol.needsUpdate = this.fe.iFx.needsUpdate = true; this.nf++; this.fe.count = 12; }
  featherPos(o = V()) { return this.B.cape.localToWorld(o.set(0, -.12, -.16)); }
  go(path, cb) { this.path = path; this.cb = cb; }
  stop() { this.path = null; this.cb = null; }
  do(a, d = 1.2) { this.act = a; this.at = 0; this.ad = d; }
  update(dt) {
    this.t += dt; const B = this.B; let want = 0; if (this.path && !this.hold) { const q = this.path[0], dx = q[0] - this.p.x, dz = q[1] - this.p.z, d = Math.hypot(dx, dz), last = this.path.length === 1; if (d < (last ? .12 : .45)) { this.path.shift(); if (!this.path.length) { this.path = null; const c = this.cb; this.cb = null; c && c(); } } else { const a = Math.atan2(dx, dz), da = angd(this.ry, a); this.ry += da * (1 - Math.exp(-9 * dt)); want = 5.6 * clamp(1.15 - Math.abs(da) * .8, .12, 1) * (last ? clamp(d * 1.6, .25, 1) : 1); const st = Math.min(d, this.v * dt); this.p.x += dx / d * st; this.p.z += dz / d * st; } } else if (this.face !== undefined && this.face !== null) this.ry += angd(this.ry, this.face) * (1 - Math.exp(-7 * dt));
    this.v = sm(this.v, want, want > this.v ? 6 : 11, dt); const g = !this.fly && groundAt(this.p.x, this.p.z); if (g) this.p.y = sm(this.p.y, g.y + (g.isl >= 0 ? .045 : 0), 16, dt); const w = clamp(this.v / 5.6, 0, 1); const old = this.ph; this.ph += dt * (this.v * 2.05); if (Math.floor(this.ph / PI) !== Math.floor(old / PI) && w > .25) this.step?.(g && g.br >= 0);
    const s = Math.sin(this.ph), c = Math.cos(this.ph), br = Math.sin(this.t * 1.9); this.m.position.copy(this.p); this.m.rotation.y = this.ry; const R = (b, x = 0, y = 0, z = 0) => b.rotation.set(x, y, z); const bob = Math.abs(c) * .045 * w; B.hips.position.y = .62 + bob - (1 - w) * .004 * br;
    let aL = [.25 * w - s * .75 * w + .05, 0, .10 - w * .04], fL = [-.35 * w - .12, 0, 0], aR = [.72 * this.pull + (1 - this.pull) * (s * .6 * w), 0, -.05 - .05 * this.pull], fR = [-.10, 0, 0], hx = .03 * br * (1 - w), hz = 0, hy = this.look, lean = .10 * w, hop = 0, mouth = this.mouth;
    if (this.act) { this.at += dt; const k = this.at / this.ad; if (k >= 1) this.act = null; else { const e = Math.sin(Math.min(1, k * 1.0) * PI); if (this.act === 'cheer') { aL = [-.5 * e, 0, 2.5 * e]; fL = [-.3, 0, .3 * e]; aR = [.72 * this.pull * (1 - e) - .4 * e, 0, -2.4 * e]; hop = Math.abs(Math.sin(k * PI * 3)) * .20 * e; mouth = 1; this.eye = 3; } if (this.act === 'take') { aL = [-1.5 * e, 0, .15]; fL = [-.5 * e, 0, 0]; hx += .18 * e; mouth = 1; } if (this.act === 'give') { aL = [-1.75 * e, 0, .05]; fL = [-.15, 0, 0]; lean += .14 * e; mouth = 1; } if (this.act === 'wave') { aL = [-.2, 0, 2.5 * e]; fL = [0, 0, .5 * Math.sin(k * 22) * e]; hz = .12 * e; mouth = 1; } } }
    if (this.sit) { const k = this.sit; aL = [-.25, 0, 1.55]; fL = [-.25, 0, .75]; aR = [-.25, 0, -1.55]; fR = [-.25, 0, -.75]; const sw = Math.sin(this.t * 2.1) * .16; R(B.legL, -1.35 * k, 0, .05); R(B.legR, -1.35 * k, 0, -.05); R(B.kneeL, .95 * k + sw, 0, 0); R(B.kneeR, .95 * k - sw, 0, 0); R(B.skirt, -.72 * k, 0, 0); mouth = 1; }
    else { R(B.legL, -s * .62 * w, 0, 0); R(B.legR, s * .62 * w, 0, 0); R(B.kneeL, Math.max(0, c) * .85 * w + .04, 0, 0); R(B.kneeR, Math.max(0, -c) * .85 * w + .04, 0, 0); R(B.footL, Math.max(0, s) * .3 * w, 0, 0); R(B.footR, Math.max(0, -s) * .3 * w, 0, 0); R(B.skirt, .10 * w + .05 * Math.sin(this.ph * 2) * w + .012 * br, 0, .05 * s * w); }
    R(B.hips, lean * .5, s * .06 * w, c * .03 * w); R(B.spine, lean * .5, 0, 0); R(B.chest, .02 * br, -s * .10 * w, 0); R(B.neck, -lean * .5, 0, 0); this.hd = sm(this.hd || 0, hy, 5, dt); R(B.head, hx - lean * .3 + (this.up || 0), this.hd + s * .03 * w, hz + .03 * Math.sin(this.t * .7)); R(B.armL, ...aL); R(B.foreL, ...fL); R(B.armR, ...aR); R(B.foreR, ...fR); R(B.cape, .10 * w + .06 * Math.sin(this.ph * 2 + 1) * w + .02 * br, 0, 0); R(B.sash, .18 * w + .1 * Math.sin(this.ph * 2) * w, 0, 0); this.m.position.y += hop;
    const T = this.tl; T[0] += (-(.28 * w + .10 * Math.sin(this.ph * 2 + .6) * w + (this.fly ? .35 : 0)) - T[0]) * 60 * dt * .12; T[1] = .09 * s * w + .03 * Math.sin(this.t * 1.3); for (const [k, q] of [['L', 1], ['R', -1]]) { R(B['tail1' + k], -T[0] * .55, 0, T[1] + q * .04 * w); R(B['tail2' + k], -T[0] * .8, 0, T[1] * 1.4 + q * .03 * br); R(B['tail3' + k], -T[0] * .9, 0, T[1] * 1.8); }
    this.blink -= dt; let e = this.act === 'cheer' ? 3 : 0; if (this.blink < .16 && e === 0) e = this.blink > .11 || this.blink < .04 ? 1 : 2; if (this.blink < 0) this.blink = 1.8 + Math.random() * 2.6; this.fo.value.set(e * .25, mouth ? 0 : .5);
  }
}
