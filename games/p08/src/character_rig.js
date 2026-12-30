// Skeleton + analytic IK for one character. Everything is solved in model space (feet at y=0, facing +z) and
// written straight into the bone texture, so a character costs one draw call and no scene-graph bones.
import * as THREE from 'three';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const _m = new THREE.Matrix4(), _b0 = new THREE.Matrix4(), _b1 = new THREE.Matrix4(), _x = V(), _y = V(), _z = V(), _t = V(), _t2 = V(), _p = V(), _q = Q(), _q2 = Q();
export const NAMES = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'];

/** quaternion that carries the frame (d0,h0) onto (d1,h1); d = bone direction, h = hinge axis */
function frameQuat(d0, h0, d1, h1, out) {
  _x.copy(d0).normalize(); _y.copy(h0).addScaledVector(_x, -h0.dot(_x)).normalize(); _z.crossVectors(_x, _y); _b0.makeBasis(_x, _y, _z).transpose();
  _x.copy(d1).normalize(); _y.copy(h1).addScaledVector(_x, -h1.dot(_x)).normalize(); _z.crossVectors(_x, _y); _b1.makeBasis(_x, _y, _z);
  return out.setFromRotationMatrix(_b1.multiply(_b0));
}

export class Rig {
  constructor(spec) {
    const n = spec.length; this.n = n; this.names = spec.map(b => b.name);
    const byName = Object.fromEntries(spec.map((b, i) => [b.name, i]));
    this.i = {}; for (const k of NAMES) { if (!(k in byName)) throw new Error('character: bone missing ' + k); this.i[k] = byName[k]; }
    this.parent = spec.map(b => b.parent == null || b.parent === -1 ? -1 : typeof b.parent === 'number' ? b.parent : byName[b.parent]);
    this.rest = spec.map(b => new THREE.Vector3().fromArray(b.pos));
    this.off = this.rest.map((r, i) => this.parent[i] < 0 ? r.clone() : r.clone().sub(this.rest[this.parent[i]]));
    this.q = spec.map(Q); this.Q = spec.map(Q); this.X = spec.map(V);
    this.order = []; const done = new Set(); while (this.order.length < n) for (let i = 0; i < n; i++) if (!done.has(i) && (this.parent[i] < 0 || done.has(this.parent[i]))) { done.add(i); this.order.push(i); }
    const R = k => this.rest[this.i[k]];
    this.extra = this.order.filter(i => !NAMES.includes(this.names[i]));
    this.limbs = {};
    for (const s of ['L', 'R']) {
      const arm = R('arm' + s), fore = R('fore' + s), hand = R('hand' + s), leg = R('leg' + s), shin = R('shin' + s), foot = R('foot' + s);
      const d0 = fore.clone().sub(arm), f0 = hand.clone().sub(fore), a = d0.length(), b = f0.length(); d0.normalize(); f0.normalize();
      const back = new THREE.Vector3(0, 0, -1), fwd = new THREE.Vector3(0, 0, 1), mx = Math.sign(arm.x) || (s === 'L' ? 1 : -1);
      // palm normal at rest: across the forearm, towards the thigh
      const palm = new THREE.Vector3(-mx * -f0.y, -Math.abs(f0.x), 0).normalize(); palm.addScaledVector(f0, -palm.dot(f0)).normalize();
      this.limbs['arm' + s] = { a, b, d0, f0, h0: new THREE.Vector3().crossVectors(back, d0).normalize(), palm, mx, len: a + b, i: [this.i['arm' + s], this.i['fore' + s], this.i['hand' + s]] };
      const l0 = shin.clone().sub(leg), s0 = foot.clone().sub(shin), la = l0.length(), lb = s0.length(); l0.normalize(); s0.normalize();
      this.limbs['leg' + s] = { a: la, b: lb, d0: l0, f0: s0, h0: new THREE.Vector3().crossVectors(fwd, l0).normalize(), h1: new THREE.Vector3().crossVectors(fwd, s0).normalize(), mx, len: la + lb, ankle: foot.y, foot: foot.clone(), i: [this.i['leg' + s], this.i['shin' + s], this.i['foot' + s]] };
    }
    this.legLen = this.limbs.legL.len; this.armLen = this.limbs.armL.len; this.height = R('head').y;
    const bones = spec.map(b => { const o = new THREE.Bone(); o.name = b.name; o.matrixAutoUpdate = false; o.matrixWorldAutoUpdate = false; return o; });
    const inv = this.rest.map(r => new THREE.Matrix4().makeTranslation(-r.x, -r.y, -r.z));
    this.skeleton = new THREE.Skeleton(bones, inv); this.skeleton.computeBoneTexture(); this.dirty = true;
    // several passes (moon shadow, lamp shadow, reflection, main) draw the same pose: upload the bone texture once
    this.skeleton.update = () => { if (this.dirty) { this.skeleton.boneTexture.needsUpdate = true; this.dirty = false; } };
    for (const i of this.order) this.fk(i); this.finish();
  }
  fk(i) { const p = this.parent[i]; if (p < 0) { this.X[i].copy(this.off[i]); this.Q[i].copy(this.q[i]); } else { this.X[i].copy(this.off[i]).applyQuaternion(this.Q[p]).add(this.X[p]); this.Q[i].multiplyQuaternions(this.Q[p], this.q[i]); } }
  /** position of a child joint given its (already solved) parent */
  joint(i, out) { const p = this.parent[i]; return out.copy(this.off[i]).applyQuaternion(this.Q[p]).add(this.X[p]); }
  /** two-bone solve. S root joint, T target (moved to what is reachable), pole = where the elbow/knee points. returns mid joint in E */
  twoBone(S, T, a, b, pole, E, soft = .95) {
    _t.subVectors(T, S); let d = _t.length(); const L = a + b; if (d < 1e-5) { _t.set(0, -1, 0); d = 1e-5; } else _t.multiplyScalar(1 / d);
    const k = soft * L; if (d > k) d = k + (L * .9985 - k) * (1 - Math.exp(-(d - k) / (L * .9985 - k))); d = Math.max(d, Math.abs(a - b) + .25 * Math.min(a, b));
    const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)); _p.copy(pole).addScaledVector(_t, -pole.dot(_t)); if (_p.lengthSq() < 1e-8) _p.set(0, 0, 1).addScaledVector(_t, -_t.z); _p.normalize();
    E.copy(S).addScaledVector(_t, x).addScaledVector(_p, h); T.copy(S).addScaledVector(_t, d); this._pole = _p; this._dir = _t;
  }
  /** T = where the middle of the palm should be; grip = wrist-to-palm distance */
  arm(l, T, pole, palm, flex, dev, grip) {
    const [ia, ib, ic] = l.i, S = this.joint(ia, this.X[ia]), T0 = (this._T ||= V()).copy(T); let len = l.a + l.b; T.lerp(S, grip / (len + grip));
    for (let k = 0; k < 2; k++) { this.twoBone(S, T, l.a, l.b, pole, this.X[ib]); _t2.subVectors(T, this.X[ib]).normalize(); T.copy(T0).addScaledVector(_t2, -grip); }
    this.twoBone(S, T, l.a, l.b, pole, this.X[ib]);
    const E = this.X[ib]; this.X[ic].copy(T); const h1 = (this._h ||= V()).crossVectors(this._pole, this._dir);
    const d1 = (this._d ||= V()).subVectors(E, S).normalize(), f1 = (this._f ||= V()).subVectors(T, E).normalize();
    // upper arm: half of the humeral twist only, so the shoulder does not wring; reference = the chest's own frame
    const Qc = this.Q[this.parent[ia]]; _x.copy(l.d0).applyQuaternion(Qc); _q.setFromUnitVectors(_x, d1).multiply(Qc); const dd = (this._dd ||= V()).copy(d1);
    frameQuat(l.d0, l.h0, dd, h1, _q2); this.Q[ia].copy(_q).slerp(_q2, .5);
    _x.copy(l.f0).applyQuaternion(this.Q[ia]); this.Q[ib].setFromUnitVectors(_x, f1).multiply(this.Q[ia]);
    // turn the palm: half in the forearm, the rest at the wrist
    _y.copy(l.palm).applyQuaternion(this.Q[ib]); _z.copy(palm).addScaledVector(f1, -palm.dot(f1)); const m = _z.length(); let tw = 0;
    if (m > 1e-3) { _z.multiplyScalar(1 / m); tw = Math.atan2(_t2.crossVectors(_y, _z).dot(f1), _y.dot(_z)) * Math.min(1, m * 2.5); tw = Math.max(-1.9, Math.min(1.9, tw)); }
    _q.setFromAxisAngle(f1, tw * .5); this.Q[ib].premultiply(_q); this.Q[ic].copy(this.Q[ib]).premultiply(_q);
    _x.crossVectors(l.palm, l.f0); _q.setFromAxisAngle(_x.normalize(), -flex); this.Q[ic].multiply(_q); if (dev) { _q.setFromAxisAngle(l.palm, dev * l.mx); this.Q[ic].multiply(_q); }
  }
  leg(l, T, pole, qFoot) {
    const [ia, ib, ic] = l.i, S = this.joint(ia, this.X[ia]); this.twoBone(S, T, l.a, l.b, pole, this.X[ib], .97); const E = this.X[ib]; this.X[ic].copy(T);
    const h1 = (this._h ||= V()).crossVectors(this._pole, this._dir), d1 = (this._d ||= V()).subVectors(E, S), f1 = (this._f ||= V()).subVectors(T, E);
    frameQuat(l.d0, l.h0, d1, h1, this.Q[ia]); frameQuat(l.f0, l.h1, f1, h1, this.Q[ib]); this.Q[ic].copy(qFoot);
  }
  finish() {
    for (const i of this.extra) this.fk(i);
    const M = this.skeleton.boneMatrices; for (let i = 0; i < this.n; i++) { _m.makeRotationFromQuaternion(this.Q[i]); const r = this.rest[i], x = this.X[i], e = _m.elements; e[12] = x.x - (e[0] * r.x + e[4] * r.y + e[8] * r.z); e[13] = x.y - (e[1] * r.x + e[5] * r.y + e[9] * r.z); e[14] = x.z - (e[2] * r.x + e[6] * r.y + e[10] * r.z); _m.toArray(M, i * 16); }
    this.dirty = true;
  }
  /** world matrices of the bones, for anyone who asks the skeleton where a joint is */
  publish(world, list) { for (const i of list) this.skeleton.bones[i].matrixWorld.makeRotationFromQuaternion(this.Q[i]).setPosition(this.X[i]).premultiply(world); }
}
