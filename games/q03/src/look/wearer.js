// 外見。Pose を読んで描くだけ。Pose への書き込みは無い（tools/trial.mjs がビット比較で確かめる）。
import * as THREE from 'three';
import { q as Q, v as V } from '../core/m.js';
import { J, S, JOINTS } from '../motion/rig.js';
import { baked } from '../core/baked.js';
import { REST, rigid, merge, torso, bodice, trim, limb, puff, cuff, sheet, C } from './body.js';
import { skinMat, clothMat, hairMat, goldMat, shoeMat } from './materials.js';
import { Face } from './face.js'; import { Skirt } from './skirt.js'; import { Locks } from './hair.js'; import { OUTFITS } from './outfits.js'; import { limbs } from './collide.js';
export const LIFT = { A: .02, B: .042, C: .062 };           // 靴底の厚み（外見側だけが知る）
const PAL = { A: { base: [.541, .29, .184], light: [.851, .541, .333], dark: [.369, .173, .125] }, B: { base: [.914, .663, .29], light: [1, .867, .549], dark: [.722, .439, .173] }, C: { base: [.561, .467, .788], light: [.824, .741, .965], dark: [.361, .275, .588] } };
const at = (g, { p = [0, 0, 0], r = [0, 0, 0], s = 1 }) => { g = g.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r, 'YXZ')), new THREE.Vector3(s, s, s))); return g; };

function build(o, M) {
  const SK = C('#ffe3d2'), skin = [rigid(baked('head'), J.head), rigid(baked('hand'), J.handL), rigid(baked('hand', { flip: true }), J.handR), torso(SK)];
  if (o.glove) for (const k of [1, 2]) { const c = skin[k].attributes.color, g = C(o.glove); for (let i = 0; i < c.count; i++) { const l = Math.min(1, c.getY(i) / SK.g * 1.05); c.setXYZ(i, g.r * l, g.g * l, g.b * l); } }
  for (const s of [1, -1]) skin.push(limb('arm', s, o.arm), limb('leg', s, o.leg));
  const hair = [rigid(baked('hair' + o.hair), J.head)], cloth = [], gold = [], b = o.bodice, tone = C(b.trim);
  cloth.push(bodice(b), trim(b.neck, .0075, tone, .012, 26), trim(() => .068, .013, C(b.belt), .012));
  for (const s of [1, -1]) { if (o.sleeve) cloth.push(puff(s, o.sleeve), cuff('arm', s, (o.sleeve.len + .002) / .32, .041, .0095, C(o.sleeveTrim), 9)); if (o.straps) for (let k = 0; k < 3; k++) cloth.push(cuff('arm', s, .02 + k * .055, .046 + k * .001, .0105, C(o.straps), 10)); if (o.sock) cloth.push(cuff('leg', s, .5, .05, .011, C('#ffffff'), 9)); if (o.glove) cloth.push(cuff('arm', s, .4, .037, .0065, C('#fff0ff'), 10)); if (!o.sock && !o.glove && o.id === 'A') cloth.push(cuff('arm', s, .95, .026, .007, C('#ffd0dd'), 7)); }
  if (o.bow) cloth.push(rigid(at(baked(o.bow.mesh), { p: o.bow.at, r: [0, o.bow.ry ?? Math.PI, 0], s: o.bow.scale }), J.hips));
  if (o.bows) for (const s of [1, -1]) cloth.push(rigid(at(baked(o.bows), { p: [s * .292, .455, .035], r: [-.25, s * .75, -s * .25], s: .98 }), J.head));
  if (o.tiara) gold.push(rigid(baked('tiara', { ao: .5 }), J.head));
  if (o.crown) for (let i = 0; i < 17; i++) { const a = i / 17 * Math.PI * 2, e = .77 + .17 * Math.cos(a - Math.PI), x = Math.sin(a) * Math.cos(e) * .345, y = .268 + Math.sin(e) * .335, z = Math.cos(a) * Math.cos(e) * .325; cloth.push(rigid(at(baked(i % 3 ? 'bloomV' : 'bloomW'), { p: [x, y + .03, z], r: [-e * .75, a, i], s: i % 3 ? .82 : 1.05 }), J.head)); }
  // 胸もとの飾り
  const gem = new THREE.SphereGeometry(.013, 16, 12), gc = C(b.gem); gem.setAttribute('color', new THREE.Float32BufferAttribute([...Array(gem.attributes.position.count)].flatMap(() => [gc.r, gc.g, gc.b]), 3)); const gy = b.neck(0) - .012; gold.push(rigid(at(gem, { p: [0, gy, .118], s: 1.1 }), J.hips));
  const g0 = gold.at(-1), si = g0.attributes.skinIndex; for (let i = 0; i < si.count; i++) si.setX(i, J.chest);
  const shoes = [rigid(baked('shoe' + o.shoe), J.footL), rigid(baked('shoe' + o.shoe, { flip: true }), J.footR)];
  return { skin: merge(skin), hair: merge(hair), cloth: merge(cloth), gold: merge(gold), shoes: merge(shoes) };
}

// 靴底の代表点（足首の座標）。方位ごとに、いちばん低い点を残す
function soles(g, j) { const p = g.attributes.position, s = g.attributes.skinIndex, R = REST[j], best = {}; for (let i = 0; i < p.count; i++) if (s.getX(i) === j) { const x = p.getX(i) - R[0], y = p.getY(i) - R[1], z = p.getZ(i) - R[2], k = Math.round(x / .02) + ',' + Math.round(z / .02); if (!best[k] || y < best[k][1]) best[k] = [x, y, z]; } const L = Object.values(best), m = Math.min(...L.map(v => v[1])); return L.filter(v => v[1] < m + .045); }

export class Wearer {
  constructor(parent) {
    this.group = new THREE.Group(); parent.add(this.group); this.group.matrixAutoUpdate = false;
    this.bones = JOINTS.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = false; return b; });
    this.skeleton = new THREE.Skeleton(this.bones, REST.map(r => new THREE.Matrix4().makeTranslation(-r[0], -r[1], -r[2])));
    this.mats = { skin: skinMat(), hair: hairMat(), cloth: clothMat({ vertexColors: true, sheenK: .3 }), gold: goldMat(), shoes: shoeMat() }; this.face = new Face(); this.cache = {}; this.lift = 0; this.fit = [0, 0];
    this.floor = null;                                       // 床の高さ (x,z)=>y。世界が渡す。動作側とは無関係に、靴だけが読む
  }
  skinned(g, m, shadow = true) { const x = new THREE.SkinnedMesh(g, m); x.bindMode = 'detached'; x.bind(this.skeleton, new THREE.Matrix4()); x.frustumCulled = false; x.castShadow = shadow; x.receiveShadow = true; return x; }
  prepare(i) {
    if (this.cache[i]) return this.cache[i]; const o = OUTFITS[i], g = build(o), meshes = Object.entries(g).map(([k, geo]) => this.skinned(geo, this.mats[k]));
    const map = o.skirtTex(), skirt = new Skirt(o.skirt, clothMat({ map, sheen: o.sheen, sheenK: .38, glitter: o.glitter }), clothMat({ color: o.inner, sheenK: .2, roughness: .85 })), locks = new Locks(o.locks(), PAL[o.hair], this.mats.hair), face = this.skinned(this.face.geometry, this.face.material, false); face.renderOrder = 2;
    const group = new THREE.Group(); group.add(...meshes, face, ...skirt.meshes, locks.mesh); return this.cache[i] = { o, group, skirt, locks, lift: LIFT[o.shoe], sole: [soles(g.shoes, J.footL), soles(g.shoes, J.footR)] };
  }
  // 差し替え。体の動きには触れない。揺れものだけ初期化する。
  wear(i) { const n = this.prepare(i); if (this.now) this.group.remove(this.now.group); this.now = n; this.index = i; this.group.add(n.group); n.skirt.sim.reset(); n.locks.sim.reset(); if (this.last) this.update(1 / 60, this.last); }
  update(dt, P) {
    this.last = P; const k = this.now; if (!k) return; const lift = k.lift * P.s[S.stand], N = P.s[S.stand] > .5 ? [0, 1, 0] : P.support.n; // 靴底の厚みぶんだけ、描く位置を持ち上げる
    const wp = this.wp = P.wp.map(p => V.mad(p, N, lift)), wq = P.wq; this.lift = lift;
    for (let i = 0; i < JOINTS.length; i++) { const b = this.bones[i], q = wq[i], p = wp[i]; TQ.set(q[0], q[1], q[2], q[3]); TP.set(p[0], p[1], p[2]); b.matrixWorld.compose(TP, TQ, ONE); }
    // 靴の形は素足と違うので、かかとやつま先が床へ入ったぶんだけ、足首から先を描く位置で持ち上げる
    if (this.floor) [J.footL, J.footR].forEach((j, i) => { let up = 0; if (P.s[S.stand] > .5 && P.s[i ? S.contactR : S.contactL] > .5) { const f = this.floor(wp[j][0], wp[j][2]), e = this.bones[j].matrixWorld.elements; let lo = 9; for (const v of k.sole[i]) { const y = e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13]; if (y < lo) lo = y; } up = Math.min(.04, Math.max(0, f - lo)); } this.fit[i] = up > this.fit[i] ? up : this.fit[i] + (up - this.fit[i]) * Math.min(1, dt * 14); if (this.fit[i] > 1e-4) { wp[j] = [wp[j][0], wp[j][1] + this.fit[i], wp[j][2]]; this.bones[j].matrixWorld.elements[13] = wp[j][1]; } });
    const B = limbs(wp); k.locks.update(dt, P, wp, wq, B); k.skirt.update(dt, P, wp, B); this.face.update(P, dt);
  }
}
const TQ = new THREE.Quaternion(), TP = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
