// 丘の動物たち・糸まき・気球・お手本の手
import * as THREE from 'three';
import { baked } from './store.js';
import { E, C, skin, Parts } from './sdf.js';
import { buildAnimal, rig } from './animals.js';
import { clamp, damp, lch, mix, sat, wrapPi, PI, TAU } from './util.js';
import { lathe, parts, softMat, toGeo } from './kit.js';
const V3 = THREE.Vector3;

export const CAST = [
  { sp: 'rabbit', v: 0, size: 1.7, x: 0, z: 0, yaw: 0, voice: 0, flyer: true }, { sp: 'bear', v: 0, size: 1.95, x: 2.7, z: -1.2, yaw: -.25, voice: 1 }, { sp: 'hedgehog', v: 0, size: 1.2, x: -1.95, z: .7, yaw: .3, voice: 2 }, { sp: 'mouse', v: 0, size: 1.05, x: 1.55, z: 1.5, yaw: -.2, voice: 3 }, { sp: 'fox', v: 0, size: 1.6, x: -3.9, z: -1.1, yaw: .4, voice: 4 },
];
export class Friend {
  constructor(o, mat, h, seated) { Object.assign(this, o); const b = buildAnimal(o), r = rig(b, mat); this.mesh = r.mesh; this.b = r.b; this.rest = r.rest; this.y0 = h; this.mesh.scale.setScalar(o.size); this.mesh.position.set(o.x, h, o.z); this.p = this.mesh.position; this.t = Math.random() * 9; this.hop = 0; this.hv = 0; this.joy = 0; this.blink = 2; this.next = 2 + Math.random() * 5; this.seated = seated; this.sq = 0; }
  cheer(k = 1) { this.hv = Math.max(this.hv, 2.6 + k); this.joy = 1.4; }
  update(dt, look, wind) {
    this.t += dt; const { b, t } = this, S = this.size; this.joy = Math.max(0, this.joy - dt); this.next -= dt; if (this.next < 0) { this.next = 3 + Math.random() * 6; if (!this.flyer) this.hv = 2.2; this.wave = 1.6; } this.wave = Math.max(0, (this.wave || 0) - dt);
    if (this.hop > 0 || this.hv > 0) { this.hv -= 11 * dt; this.hop += this.hv * dt; if (this.hop <= 0) { this.hop = 0; this.sq = .16; this.hv = this.joy > .5 ? 2.8 : 0; } } this.sq = damp(this.sq, 0, 9, dt);
    const dx = look.x - this.p.x, dy = look.y - this.p.y - S * .7, dz = look.z - this.p.z, yaw = clamp(wrapPi(Math.atan2(dx, dz) - this.yaw), -.7, .7), pit = clamp(Math.atan2(dy, Math.hypot(dx, dz)), -.2, .62), j = sat(this.joy), sw = Math.sin(t * 1.9);
    this.mesh.position.y = this.y0 + this.hop; this.mesh.scale.set(S * (1 + this.sq * .5), S * (1 - this.sq + .012 * Math.sin(t * 2.4)), S * (1 + this.sq * .5)); this.mesh.rotation.y = this.yaw + yaw * .35; b.body.rotation.set(-pit * .2, 0, sw * .03); b.head.rotation.set(-pit * .85 + Math.sin(t * 1.1) * .03, yaw * .55, sw * .04 + Math.sin(t * .7) * .04);
    const ew = wind * .5, fl = Math.sin(t * 6 + this.x) * .09 * (.4 + wind); if (this.sp === 'rabbit') { b.earL.rotation.set(ew * .75 + fl, 0, -.1 - ew * .5); b.earR.rotation.set(ew * .75 + fl * .8, 0, .1 - ew * .5); } else { b.earL.rotation.z = fl * .6; b.earR.rotation.z = -fl * .6; } b.tail.rotation.y = Math.sin(t * 4) * (.12 + j * .3);
    if (this.flyer) { const pull = Math.sin(t * 2.6) * .05; b.armL.rotation.set(-1.25 + pull - pit * .3, -.25, .5); b.armR.rotation.set(-1.25 - pull - pit * .3, .25, -.5); b.body.rotation.x -= .06 + wind * .05; }
    else { const w = Math.max(j, sat(this.wave)), f = Math.sin(t * 11); b.armL.rotation.z = damp(b.armL.rotation.z, w > 0 ? 2.3 + f * .25 : .1 + sw * .08, 9, dt); b.armR.rotation.z = damp(b.armR.rotation.z, j > 0 ? -2.3 - f * .25 : -.1 - sw * .08, 9, dt); }
    this.blink -= dt; if (this.blink < 0) this.blink = 1.8 + Math.random() * 3.6; b.eyes.scale.y = this.blink < .12 ? .12 : 1;
  }
}
// 糸まき。糸をのばすたびにくるくる回る。
export function reelGeo() { return toGeo(parts(P => { const wd = lch(.72, .1, 68), r = lch(.6, .17, 28); lathe(P, [[.02, -.2, wd], [.2, -.2, wd], [.2, -.14, wd], [.13, -.13, r], [.16, 0, r], [.13, .13, r], [.2, .14, wd], [.2, .2, wd], [.02, .2, wd]], wd, { seg: 20 }); P.tube([[0, -.42, 0], [0, .42, 0]], .04, lch(.55, .08, 50), 0, { seg: 8 }); })); }

// ---- 気球 ----
export class Balloon {
  constructor(scene, shared, mat, cols, who, pos) {
    this.g = new THREE.Group(); this.base = pos.clone(); this.t = Math.random() * 9; this.lift = 0; this.lv = 0; const body = () => parts(P => {
      const prof = []; for (let i = 0; i <= 22; i++) { const a = i / 22, y = -Math.cos(a * PI) * 2.5, r = Math.sin(a * PI) * 2.35 * (y < 0 ? 1 - .16 * (y / 2.5) ** 2 * 1.7 : 1); prof.push([Math.max(.02, i === 0 ? .62 : r + (i < 5 ? .5 * (1 - i / 5) : 0)), y + 5.2]); }
      lathe(P, prof, 0, { seg: 48, tint: (t, u) => { const k = Math.floor(t / TAU * 12 + .001) % cols.length, band = u > .42 && u < .56; return band ? lch(.97, .02, 90) : cols[k]; } }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.ball([Math.sin(a) * 2.42, 5.2, Math.cos(a) * 2.42], [.17, .17, .05], cols[(i + 1) % cols.length], 0, { n: [Math.sin(a), 0, Math.cos(a)], seg: 10 }); }
      for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) P.tube([[x * .48, .55, z * .48], [x * .5, 2.95, z * .5]], .025, lch(.6, .06, 60), 0, { seg: 5 }); lathe(P, [[.5, -.35], [.62, -.3], [.7, .5], [.76, .52], [.76, .62], [.62, .62], [.58, .1], [.02, .05]], 0, { seg: 22, tint: (t, u, p) => p[1] > .5 ? lch(.6, .1, 45) : lch(.74 + .05 * (Math.floor(t * 7) % 2), .09, 72) });
    }); const m = new THREE.Mesh(baked('balloon-' + who.sp, () => toGeo(body())), mat); this.g.add(m); this.fl = new THREE.Mesh(toGeo(parts(P => { P.ball([0, 0, 0], [.16, .42, .16], [3.2, 1.7, .5], 0, { n: [0, 0, 1], seg: 12 }); })), new THREE.MeshBasicMaterial({ vertexColors: true })); this.fl.position.y = 1.9; this.g.add(this.fl); this.f = new Friend({ ...who, x: 0, z: 0, yaw: 0, size: .95 }, shared.fur, -.05, true); this.g.add(this.f.mesh); this.g.scale.setScalar(1.25); scene.add(this.g); this.flame = 0;
  }
  tap() { this.flame = 1.2; this.lv += 3.2; this.f.cheer(.4); }
  update(dt, kp, wind) { this.t += dt; const y = this.base.y, d = kp.y - y; this.near = Math.abs(d) < 26; this.g.visible = this.near; if (!this.near) return; this.flame = Math.max(0, this.flame - dt); this.lv += (-this.lift * 1.4 - this.lv * .8) * dt; this.lift += this.lv * dt; this.g.position.set(this.base.x + Math.sin(this.t * .23) * 1.6, y + clamp(d, -12, 12) * .45 + this.lift + Math.sin(this.t * .7) * .3, this.base.z + clamp(d, -12, 12) * .5); this.g.rotation.set(Math.sin(this.t * .6) * .03, Math.sin(this.t * .17) * .3, Math.sin(this.t * .8) * .04); const a = .35 + .1 * Math.sin(this.t * 17) + sat(this.flame) * 1.5 + (Math.sin(this.t * .5) > .8 ? .5 : 0); this.fl.scale.set(.8 + a * .3, a, .8 + a * .3); this.f.update(dt, new V3(kp.x - this.g.position.x, kp.y - this.g.position.y, kp.z - this.g.position.z), wind); this.at = this.g.position; }
}

// ---- お手本の手（白い手袋） ----
export function gloveMesh(shared) {
  const geo = baked('glove', () => { const w = lch(.985, .008, 80), P = new Parts().addSkin(skin([E([0, -.5, 0], [.33, .34, .2], w, 0), C([-.13, -.3, .02], [-.15, .36, .06], .115, .1, w, 0, { k: .06 }), C([.05, -.28, .08], [.05, -.12, .17], .11, .1, w, 0, { k: .05 }), C([.21, -.34, .07], [.21, -.2, .15], .1, .092, w, 0, { k: .05 }), C([-.3, -.5, .04], [-.44, -.2, .1], .105, .09, w, 0, { k: .07 })], [], .035)); const c = lch(.66, .19, 28); lathe(P, [[.26, -.98], [.31, -.96], [.3, -.8], [.25, -.78]], c, { seg: 24 }); return toGeo(P); }), m = new THREE.Mesh(geo, softMat(shared)); m.material.depthTest = true; m.scale.setScalar(0); m.visible = false; return m;
}
export { mix };
