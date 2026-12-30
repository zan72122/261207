import { Group, Mesh, InstancedMesh, InstancedBufferAttribute, PlaneGeometry, SphereGeometry, ConeGeometry, CylinderGeometry, TorusGeometry, BufferGeometry, BufferAttribute, Matrix4, Quaternion, Vector3, Euler, Color, DynamicDrawUsage, MeshStandardMaterial } from 'three';
import { TAU, clamp, mix, damp, ss, hyp, rnd, pick, baked, shells, Builder, trs, V3, Spring, ease } from './util.js';
import { fur, soft, faceMat, faceTexture, jelly, albumen, N } from './mats.js';
import { ground, pondE, POND, NEST, SLAB, PEAK, TREE, BED, COOP } from './world.js';
import { TYPES } from './egg.js';

const M = new Matrix4(), M2 = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), E = new Euler(), C = new Color(), A = new Vector3(), B3 = new Vector3(), Z = new Vector3(0, 0, 1), O = new Matrix4().makeScale(0, 0, 0);
export const wrap = (a) => { a = (a + Math.PI) % TAU; return a < 0 ? a + Math.PI : a - Math.PI; };
const turn = (a, b, k, dt) => a + wrap(b - a) * (1 - Math.exp(-k * dt));
export const EYE = { open: 0, blink: 1, happy: 2, shock: 3, dizzy: 4, tight: 5, worry: 6, star: 7, smile: 8, laugh: 9, oh: 10, flat: 11, wavy: 12, omega: 13, blush: 14, nose: 15, peek: 16, peekb: 17, band: 18, sleep: 19, heart: 20 };

// ── 目・口・ほっぺ。全員ぶんを1回で描く
export class Faces {
  constructor(scene, cap = 230) { const g = new PlaneGeometry(1, 1, 6, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -0.24 * (p.getX(i) ** 2 + p.getY(i) ** 2) + 0.05); g.computeVertexNormals(); this.k = new InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.k.setUsage(DynamicDrawUsage); g.setAttribute('iK', this.k); this.im = new InstancedMesh(g, faceMat(faceTexture()), cap); this.im.frustumCulled = false; this.im.renderOrder = 2; this.im.instanceMatrix.setUsage(DynamicDrawUsage); this.cap = cap; this.n = 0; scene.add(this.im); }
  // W: 親の行列 / p: 位置 / n: 向き / w,h: 大きさ / roll: 面内の回転
  add(W, px, py, pz, nx, ny, nz, w, h, cell, flip = 0, roll = 0, al = 1) { if (this.n >= this.cap || al < 0.02) return; A.set(nx, ny, nz).normalize(); Q.setFromUnitVectors(Z, A); if (roll) { E.set(0, 0, roll); const q = new Quaternion().setFromEuler(E); Q.multiply(q); } M.compose(P.set(px, py, pz), Q, S.set(w, h, Math.min(w, h))).premultiply(W); const i = this.n++; this.im.setMatrixAt(i, M); this.k.setXYZW(i, cell % N, Math.floor(cell / N), al, flip); }
  // 顔ひとそろい：楕円の上に並べる
  end() { this.im.count = this.n; this.im.instanceMatrix.needsUpdate = true; this.k.needsUpdate = true; this.n = 0; }
}

class Fur { // 毛つきの一体もの
  constructor(name, o, L, tint) { const g = baked(name, tint); this.g = new Group(); const a = new Mesh(g, fur({ ...o })), sm = fur({ ...o, shell: true }); a.castShadow = a.receiveShadow = true; const b = new Mesh(shells(g, L), sm); b.receiveShadow = true; b.castShadow = false; this.g.add(a, b); this.sway = sm.userData.uSway.value; }
}
const beakMat = () => new MeshStandardMaterial({ color: 0xffa62b, roughness: 0.42 });

export class Hen {
  constructor(scene) {
    this.g = new Group(); this.body = new Group(); this.g.add(this.body); scene.add(this.g); this.g.scale.setScalar(0.98);
    const b = new Fur('hen', { len: 0.13, dens: 27, thick: 0.72 }, 12); this.body.add(b.g); this.fb = b;
    this.head = new Group(); this.head.position.set(0, 1.2, 0.42); this.body.add(this.head); const h = new Fur('henhead', { len: 0.085, dens: 33, thick: 0.7 }, 10); this.head.add(h.g); this.fh = h;
    this.w = [-1, 1].map((s) => { const w = new Fur('henwing', { len: 0.075, dens: 30, thick: 0.72 }, 8), g = new Group(); w.g.scale.x = s; g.add(w.g); g.position.set(s * 0.64, 1.12, 0.12); this.body.add(g); return g; });
    const bm = beakMat(), cone = (r, l) => { const g = new SphereGeometry(1, 18, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), k = z > 0 ? 1 - 0.72 * z : 1; p.setXYZ(i, p.getX(i) * r * k, p.getY(i) * r * 0.62 * k - (z > 0 ? 0.03 * z * z : 0), z * l); } g.computeVertexNormals(); return g; };
    this.bu = new Group(); this.bl = new Group(); const u = new Mesh(cone(0.135, 0.27), bm), l = new Mesh(cone(0.105, 0.2), bm); u.castShadow = true; this.bu.add(u); this.bl.add(l); this.bu.position.set(0, 0.56, 0.5); this.bl.position.set(0, 0.5, 0.48); this.head.add(this.bu, this.bl);
    this.lg = new Group(); const B = new Builder(); for (const s of [-1, 1]) { B.add(new CylinderGeometry(0.05, 0.045, 0.42, 8), trs([s * 0.25, 0.22, 0.05]), 0xf59a2b); for (let i = 0; i < 3; i++) B.add(new SphereGeometry(1, 10, 6), trs([s * 0.25 + (i - 1) * 0.1, 0.045, 0.17 - Math.abs(i - 1) * 0.03], [0, (i - 1) * 0.5, 0], [0.05, 0.045, 0.16]), 0xffa62b); } const lm = new Mesh(B.geo(), soft()); lm.castShadow = true; this.lg.add(lm); this.g.add(this.lg);
    this.x = -5.15; this.z = -0.35; this.y = 0; this.vy = 0; this.yaw = 0.75; this.yt = 0.75; this.hy = 0; this.hp = 0; this.sq = new Spring(0, 190, 11); this.tilt = new Spring(0, 90, 9); this.flap = 0; this.flapT = 0; this.wing = new Spring(0.05, 110, 11); this.cheek = 0; this.open = new Spring(0, 260, 20); this.eye = EYE.open; this.mouthT = 0; this.act = null; this.at = 0; this.look = V3(0, 1, 0); this.worry = 0; this.blink = 2; this.t = 0; this.warm = 0; this.home = [this.x, this.z]; this.walk = null; this.eyeT = 0;
  }
  do(n, o = {}) { this.sq.t = 0; this.tilt.t = 0; this.open.t = 0; this.wing.t = 0.05; this.act = n; this.at = 0; this.o = o; }
  setEye(e, t) { this.eye = e; this.eyeT = t; }
  jump(v) { if (this.y <= 0.02) { this.vy = v; this.y = 0.03; this.sq.kick(4); } }
  go(x, z, f, sp = 2.6) { this.walk = { x, z, f, sp }; }
  step(dt, F, snd) {
    this.t += dt; const t = this.t; this.at += dt; if (this.eyeT > 0 && (this.eyeT -= dt) <= 0) this.eye = EYE.open;
    if (this.walk) { const w = this.walk, dx = w.x - this.x, dz = w.z - this.z, d = hyp(dx, dz); if (d < 0.08) { this.x = w.x; this.z = w.z; this.walk = null; w.f && w.f(); } else { const v = Math.min(w.sp * dt, d); this.x += (dx / d) * v; this.z += (dz / d) * v; this.yt = Math.atan2(dx, dz); if (this.y <= 0) { this.jump(2.1); this.flapT = 0.15; } } }
    this.y += this.vy * dt; this.vy -= 15 * dt; const gy = this.base || 0; if (this.y < gy) { if (this.vy < -1.5) { this.sq.kick(this.vy * 1.1); this.land && this.land(); } this.y = gy; this.vy = 0; }
    if (this.act === 'lay') { const a = this.at; if (a < 0.62) { this.sq.t = -0.2; this.eye = EYE.tight; this.eyeT = 0.1; this.tilt.t = 0.06 * Math.sin(a * 60); } else if (!this.o.done) { this.o.done = 1; this.sq.t = 0; this.sq.kick(7); this.tilt.t = 0; this.jump(3.4); this.flapT = 0.5; this.setEye(EYE.happy, 0.9); this.open.kick(9); this.o.f && this.o.f(); this.act = null; } }
    if (this.act === 'faint') { const a = this.at; if (a < 1.5) { this.tilt.t = -1.28; this.setEye(EYE.dizzy, 0.2); this.cheek = 0; } else { this.tilt.t = 0; this.act = null; this.setEye(EYE.open, 0.1); this.sq.kick(4); } }
    if (this.act === 'laugh') { const a = this.at; this.setEye(EYE.happy, 0.12); this.open.t = 0.5 + 0.5 * Math.sin(a * 24); this.tilt.t = 0.14 * Math.sin(a * 12); this.wing.t = 0.5; if (a > (this.o.t || 1.3)) { this.act = null; this.open.t = 0; this.tilt.t = 0; this.wing.t = 0.05; } }
    this.yaw = turn(this.yaw, this.yt, 7, dt); const wl = this.worry; const f = this.flapT > 0; if (f) this.flapT -= dt; this.flap = damp(this.flap, f ? 1 : 0, 14, dt);
    // 頭は見ている物を追う
    const lx = this.look.x - this.x, lz = this.look.z - this.z, ly = this.look.y - (this.y + 1.7); const ty = clamp(wrap(Math.atan2(lx, lz) - this.yaw), -1.15, 1.15), tp = clamp(-Math.atan2(ly, hyp(lx, lz)), -0.7, 0.55); this.hy = damp(this.hy, ty, 9, dt); this.hp = damp(this.hp, tp, 9, dt);
    if ((this.blink -= dt) < -0.12) this.blink = rnd(1.4, 4);
    const sq = this.sq.step(dt), br = 0.012 * Math.sin(t * 2.6); this.tilt.step(dt); this.wing.step(dt); this.open.step(dt); this.warm = damp(this.warm, this.warmT || 0, 4, dt);
    this.g.position.set(this.x, ground(this.x, this.z) + this.y, this.z); this.g.rotation.y = this.yaw + (wl > 0.5 ? 0.02 * Math.sin(t * 55) * wl : 0); const sy = 1 + sq + br + this.warm * 0.04 * Math.sin(t * 7); this.body.scale.set(1 / Math.sqrt(sy) * (1 + this.warm * 0.12), sy, 1 / Math.sqrt(sy) * (1 + this.warm * 0.12)); this.body.rotation.z = this.tilt.x; this.body.position.y = Math.abs(Math.sin(this.tilt.x)) * 0.35 - this.warm * 0.2; this.lg.rotation.z = this.tilt.x * 0.9; this.lg.visible = this.warm < 0.4;
    this.head.rotation.set(this.hp + 0.03 * Math.sin(t * 1.7), this.hy, 0.05 * Math.sin(t * 1.3) + this.tilt.x * 0.2, 'YXZ'); this.head.position.y = 1.2 + sq * 0.5 - wl * 0.05;
    const fl = Math.sin(t * 46) * this.flap; const cz = this.cheek = damp(this.cheek, wl > 0.35 ? wl : 0, 8, dt);
    this.w.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(-cz * 2.1, 0, s * (this.wing.x + 0.05 + (0.95 + 0.75 * fl) * this.flap + cz * 0.35)); });
    const o = clamp(this.open.x, 0, 1.2); this.bu.rotation.x = -o * 0.38; this.bl.rotation.x = o * 0.62;
    this.fb.sway.set(0, -this.vy * 0.04, 0);
    this.g.updateMatrixWorld(true); const H = this.head.matrixWorld; let e = this.eye; if (e === EYE.open && wl > 0.3) e = EYE.worry; if ((e === EYE.open || e === EYE.worry) && this.blink < 0) e = EYE.blink; const big = e === EYE.shock || e === EYE.dizzy ? 1.35 : 1;
    for (const s of [-1, 1]) { F.add(H, s * 0.185, 0.7, 0.505 - 0.02, s * 0.36, 0.1, 1, 0.19 * big, 0.21 * big, e, s > 0 && e === EYE.tight ? 1 : e === EYE.worry && s > 0 ? 1 : 0); F.add(H, s * 0.3, 0.53, 0.41, s * 0.8, 0, 1, 0.24, 0.18, EYE.blush); }
  }
  headTop(m) { return m.copy(this.head.matrixWorld).multiply(M2.makeTranslation(0, 0.98, 0.16)); }
}

export class Sheep {
  constructor(scene) {
    this.g = new Group(); this.body = new Group(); this.g.add(this.body); scene.add(this.g); this.g.scale.setScalar(0.95); const b = new Fur('sheep', { len: 0.07, dens: 24, thick: 0.85 }, 9, 0xb08a96); this.body.add(b.g); this.head = new Group(); this.head.position.set(0, 1.16, 0.98); this.body.add(this.head); this.head.add(new Fur('sheephead', { len: 0.055, dens: 36, thick: 0.82 }, 7).g);
    this.legs = [[-0.32, 0.42], [0.32, 0.42], [-0.32, -0.45], [0.32, -0.45]].map(([x, z]) => { const B = new Builder(); B.add(new CylinderGeometry(0.105, 0.09, 0.5, 12), trs([0, -0.22, 0]), 0x7a5148); B.add(new SphereGeometry(0.115, 12, 8), trs([0, -0.45, 0.02], [0, 0, 0], [1, 0.6, 1.15]), 0x4a2f2d); const m = new Mesh(B.geo(), soft()); m.position.set(x, 0.52, z); m.castShadow = true; this.g.add(m); return m; });
    this.x = -2.3; this.z = -0.6; this.y = 0; this.vy = 0; this.yaw = 0.5; this.yt = 0.5; this.sq = new Spring(0, 170, 10); this.eye = EYE.open; this.eyeT = 0; this.mouth = EYE.omega; this.mT = 0; this.blink = 1; this.t = 0; this.hy = 0; this.hp = new Spring(0, 60, 9); this.look = V3(0, 1, 5); this.tx = this.x; this.tz = this.z; this.wait = 6; this.wk = 0; this.sleepy = 0; this.stack = 0; this.pend = 0; this.calm = 0; this.sit = 0; this.sk = 0; this.lookAt = null;
  }
  setEye(e, t, m, mt) { this.eye = e; this.eyeT = t; if (m !== undefined) { this.mouth = m; this.mT = mt || t; } }
  jump(v) { if (this.y <= 0.02) { this.vy = v; this.y = 0.03; } }
  step(dt, F) {
    this.t += dt; const t = this.t; if (this.eyeT > 0 && (this.eyeT -= dt) <= 0) this.eye = EYE.open; if (this.mT > 0 && (this.mT -= dt) <= 0) this.mouth = EYE.omega; if ((this.blink -= dt) < -0.12) this.blink = rnd(1.5, 4.5); if (this.calm > 0) this.calm -= dt;
    let mv = 0; if (this.calm <= 0 && this.y <= 0) { const dx = this.tx - this.x, dz = this.tz - this.z, d = hyp(dx, dz); if (d > 0.1 && this.wait <= 0) { const w = Math.atan2(dx, dz); this.yt = w; const al = Math.max(0, Math.cos(wrap(w - this.yaw))); const v = Math.min((this.sp || 0.55) * dt * al, d); this.x += (dx / d) * v; this.z += (dz / d) * v; mv = al; } else { this.wait -= dt; if (this.wait <= 0 && d <= 0.1) { this.tx = this.left || rnd() < 0.75 ? rnd(-2.7, -2.0) : rnd(0.55, 0.95); this.tz = rnd(-0.85, -0.25); this.wait = 0; this.next = rnd(2.5, 6); } if (d <= 0.1 && this.next) { this.wait = this.next; this.next = 0; this.yt = rnd(-0.7, 0.7); this.hp.t = rnd() < 0.45 ? 0.75 : 0; } if (d > 0.1) this.hp.t = 0; } }
    mv = Math.max(mv, this.push || 0); this.push = 0; this.wk += dt * 8 * mv; this.y += this.vy * dt; this.vy -= 15 * dt; if (this.y < 0) { if (this.vy < -1.5) this.sq.kick(this.vy * 1.2); this.y = 0; this.vy = 0; }
    this.yaw = turn(this.yaw, this.yt, 2.6, dt); const sq = this.sq.step(dt), sy = 1 + sq + 0.012 * Math.sin(t * 2); this.hp.step(dt); this.sk = damp(this.sk, this.sit, 6, dt); if (this.lookAt) this.look.set(this.lookAt.x, this.lookAt.y + 0.3, this.lookAt.z);
    const lx = this.look.x - this.x, lz = this.look.z - this.z, ly = this.look.y - 1.2; this.hy = damp(this.hy, clamp(wrap(Math.atan2(lx, lz) - this.yaw), -0.72, 0.72) * (this.hp.t > 0.3 ? 0.2 : 1), 5, dt); const pit = this.hp.x + (this.hp.t > 0.3 ? 0 : clamp(-Math.atan2(ly, hyp(lx, lz)), -0.55, 0.3));
    this.g.position.set(this.x, ground(this.x, this.z) + this.y, this.z); this.g.rotation.y = this.yaw; this.body.scale.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)); this.body.position.y = 0.03 * Math.abs(Math.sin(this.wk)) - 0.3 * this.sk; this.body.rotation.z = 0.03 * Math.sin(this.wk);
    this.legs.forEach((l, i) => (l.scale.y = 1 - 0.62 * this.sk, l.position.y = 0.52 - 0.3 * this.sk, l.rotation.x = this.y > 0 ? (i < 2 ? -0.7 : 0.7) : 0.42 * mv * Math.sin(this.wk + (i % 3 ? Math.PI : 0))));
    this.head.rotation.set(pit, this.hy, 0.04 * Math.sin(t * 1.1), 'YXZ'); this.head.position.y = 1.16 + (this.hp.x > 0.3 ? -0.25 * this.hp.x : 0);
    this.g.updateMatrixWorld(true); const H = this.head.matrixWorld; let e = this.eye; if (e === EYE.open && this.blink < 0) e = EYE.blink; const big = e === EYE.shock || e === EYE.dizzy ? 1.4 : 1;
    for (const s of [-1, 1]) { F.add(H, s * 0.145, 0.05, 0.425, s * 0.42, 0.12, 1, 0.145 * big, 0.165 * big, e, s > 0 && e === EYE.tight ? 1 : 0); if (e !== EYE.shock) F.add(H, s * 0.225, -0.07, 0.4, s * 0.8, -0.1, 1, 0.16, 0.12, EYE.blush); }
    F.add(H, 0, -0.045, 0.5, 0, 0.35, 1, 0.12, 0.12, EYE.nose); F.add(H, 0, -0.15, 0.488, 0, -0.35, 1, 0.16, 0.14, this.mouth);
  }
  headTop(m) { return m.copy(this.head.matrixWorld).multiply(M2.makeTranslation(0, 0.47, 0.02)); }
}

// ── ヒナ。何羽いても描画は数回
export class Chicks {
  constructor(scene, cap = 40) {
    this.cap = cap; this.L = []; const o = { len: 0.085, dens: 40, thick: 0.72 }, g = baked('chick', 0xc88a4a), wg = baked('chickwing', 0xc88a4a); const mk = (geo, mat, n, cast) => { const m = new InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = true; m.instanceMatrix.setUsage(DynamicDrawUsage); m.count = 0; for (let i = 0; i < n; i++) m.setColorAt(i, C.setHex(0xffffff)); scene.add(m); return m; };
    this.b = mk(g, fur(o), cap, true); this.s = mk(shells(g, 8), fur({ ...o, shell: true }), cap, false); this.near = this.s.geometry; this.far = shells(g, 6); this.zoom = 0; this.w = mk(wg, fur({ len: 0.05, dens: 44 }), cap * 2, true); this.ws = mk(shells(wg, 4), fur({ len: 0.05, dens: 44, thick: 0.72, shell: true }), cap * 2, false);
    const B = new Builder(); B.add(new ConeGeometry(0.052, 0.13, 14), trs([0, 0.6, 0.335], [Math.PI / 2 - 0.05, 0, 0], [1.15, 1, 0.75]), 0xffa22b); B.add(new ConeGeometry(0.04, 0.09, 12), trs([0, 0.563, 0.32], [Math.PI / 2 + 0.25, 0, 0], [1, 1, 0.7]), 0xf28a1c); for (const s of [-1, 1]) { B.add(new CylinderGeometry(0.02, 0.02, 0.16, 6), trs([s * 0.1, 0.07, 0.0]), 0xf59a2b); for (let i = 0; i < 3; i++) B.add(new SphereGeometry(1, 7, 5), trs([s * 0.1 + (i - 1) * 0.036, 0.012, 0.055 - Math.abs(i - 1) * 0.01], [0, (i - 1) * 0.5, 0], [0.019, 0.017, 0.06]), 0xffa62b); }
    this.h = mk(B.geo(), soft({ roughness: 0.45 }), cap, true); this.F = null;
  }
  add(x, y, z, o = {}) { if (this.L.length >= this.cap) this.full(); const c = { x, y, z, vx: 0, vy: 0, vz: 0, yaw: rnd(TAU), type: 0, st: 'air', sq: new Spring(0, 230, 11), ph: rnd(TAU), hop: 0, tx: x, tz: z, wait: 0, eye: EYE.open, eT: 0, bl: rnd(3), sc: rnd(1.14, 1.28), hat: -1, band: 0, flap: 0, tilt: 0, sp: rnd(0.85, 1.15), note: this.L.length, ...o }; c.col = TYPES[c.type].chick; this.L.push(c); return c; }
  jump(c, v) { if (c.st === 'ride') { c.rv = Math.max(c.rv || 0, v * 0.62); c.sq.kick(4); return; } if (c.st === 'tuck') { c.sq.kick(3); return; } if (c.st !== 'air' && c.st !== 'egg') { c.vy = v; c.st = 'air'; c.sq.kick(4); } }
  step(dt, F, eggs, t, G) {
    let n = 0; const L = this.L;
    this.s.geometry = L.length > 12 && this.zoom < 0.25 ? this.far : this.near; // 大ぜいで、引いて見ている時は毛の層をへらす
    for (const c of L) {
      if (c.eT > 0 && (c.eT -= dt) <= 0) c.eye = EYE.open; if ((c.bl -= dt) < -0.11) c.bl = rnd(1.2, 4.5);
      if (c.st === 'air') { c.vy -= 11 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.flap = 1; const g = G.floor(c.x, c.z); if (c.y < g && c.vy < 0) { c.y = g; c.sq.kick(c.vy * 1.6); if (c.vy < -3.6) { c.vy *= -0.3; } else { c.st = 'walk'; c.wait = rnd(0.3, 1); c.vx = c.vz = 0; c.land && c.land(c); } } }
      else if (c.st === 'walk') {
        // 小さく跳ねながら目あてへ
        const dx = c.tx - c.x, dz = c.tz - c.z, d = hyp(dx, dz); c.flap = damp(c.flap, c.run ? 1 : 0, 10, dt);
        if (c.wait > 0 && !c.run) { c.wait -= dt; if (c.fy !== undefined && c.face === undefined) c.yaw = turn(c.yaw, c.fy, 3, dt); } else if (d > 0.12) { const sp = (c.run ? 3.3 : c.fol ? 1.9 : 0.95) * c.sp * Math.min(1, d * 2); c.hop += dt * (c.run ? 15 : 10); const st = 0.35 + 0.65 * Math.abs(Math.sin(c.hop)); c.x += (dx / d) * sp * st * dt; c.z += (dz / d) * sp * st * dt; c.yaw = turn(c.yaw, Math.atan2(dx, dz), 9, dt); c.hh = Math.abs(Math.sin(c.hop)) * (c.run ? 0.17 : 0.1); } else { c.hh = 0; if (!c.fol) { const [x, z] = G.wander(c); c.tx = x; c.tz = z; c.wait = rnd(1.5, 5); c.fy = rnd() < 0.85 ? rnd(-0.75, 0.75) : undefined; } }
        // 池と石をよける・おたがいに押し合う
        G.avoid(c, 0.3); for (const o of L) if (o !== c && o !== c.mate && o.st === 'walk') { const ax = c.x - o.x, az = c.z - o.z, q = hyp(ax, az); if (q < 0.66 && q > 0.001) { const k = (0.66 - q) * 0.12; c.x += (ax / q) * k; c.z += (az / q) * k; } }
        c.y = G.floor(c.x, c.z) + (c.hh || 0); if (c.face !== undefined && c.wait > 0) c.yaw = turn(c.yaw, c.face, 6, dt);
      } else if (c.st === 'ride') { c.pos(c); c.rh = Math.max(0, (c.rh || 0) + (c.rv || 0) * dt); c.rv = c.rh > 0 ? (c.rv || 0) - 13 * dt : 0; c.y += c.rh; c.yaw = turn(c.yaw, c.yt || 0, 9, dt); c.flap = damp(c.flap, c.rh > 0.02 ? 1 : 0, 14, dt);
      } else if (c.st === 'tuck') { c.td -= dt; if (c.td < 0) { const dx = c.tx - c.x, dz = c.tz - c.z, d = hyp(dx, dz), v = Math.min(d, 3.9 * dt); if (d > 0.03) { c.x += (dx / d) * v; c.z += (dz / d) * v; } c.inn = d < 0.12; c.hop += dt * (c.inn ? 5 : 16); c.y = G.floor(c.x, c.z) + Math.abs(Math.sin(c.hop)) * (c.inn ? 0.015 : 0.14); c.yaw = turn(c.yaw, c.inn ? c.ta : Math.atan2(dx, dz), 9, dt); c.flap = damp(c.flap, c.inn ? 0 : 1, 12, dt); c.tilt = c.inn ? 0.07 * Math.sin(t * 5 + c.ph) : 0; }
      } else if (c.st === 'sit') { c.t = (c.t || 0) + dt; c.y = c.y0 + 0.05 * Math.abs(Math.sin(c.t * 9 + c.ph)); c.yaw = turn(c.yaw, 0.25 * Math.sin(c.t * 5 + c.ph), 8, dt); c.tilt = 0.12 * Math.sin(c.t * 8 + c.ph); c.flap = damp(c.flap, c.t > 0.35 ? 0.9 : 0, 10, dt);
      } else if (c.st === 'dance') { // 列の自分の場所へ走ってから、拍に合わせて跳ねる
        const dx = c.tx - c.x, dz = c.tz - c.z, d = hyp(dx, dz), v = Math.min(d, 3.4 * dt); if (d > 0.02) { c.x += (dx / d) * v; c.z += (dz / d) * v; } const far = d > 0.3, b = G.beat + (c.alt ? 0.5 : 0), turnT = (G.beat % 8 > 7 ? ((G.beat % 8) - 7) * TAU : 0) + 0.45 * Math.sin(G.beat * Math.PI * 0.5);
        c.y = G.floor(c.x, c.z) + Math.abs(Math.sin(far ? (c.hop += dt * 15) : b * Math.PI)) * (far ? 0.16 : 0.42); c.yaw = turn(c.yaw, far ? Math.atan2(dx, dz) : turnT, 12, dt); c.flap = far ? 1 : 0.55 + 0.45 * Math.sin(G.beat * Math.PI); c.tilt = far ? 0 : 0.2 * Math.sin(b * Math.PI); if (!G.dance) { c.st = 'walk'; c.tilt = 0; c.tx = c.x; c.tz = c.z; } }
      const sq = c.sq.step(dt), sy = clamp(1 + sq + 0.015 * Math.sin(t * 5 + c.ph), 0.45, 1.6), k = c.sc * (c.grow !== undefined ? (c.grow = Math.min(1, c.grow + dt * 5)) : 1); E.set(0, c.yaw, c.tilt, 'YXZ'); Q.setFromEuler(E); M.compose(P.set(c.x, c.y, c.z), Q, S.set(k / Math.sqrt(sy), k * sy, k / Math.sqrt(sy))); if (!c.m) c.m = new Matrix4(); c.m.copy(M); C.setHex(c.col);
      for (const im of [this.b, this.s]) { im.setMatrixAt(n, M); im.setColorAt(n, C); } this.h.setMatrixAt(n, M);
      for (const s of [-1, 1]) { const f = c.flap * (0.9 + 0.7 * Math.sin(t * 50 + c.ph)); E.set(0, 0, s * (0.18 + f)); M2.compose(P.set(s * 0.275, 0.43, -0.02), Q.setFromEuler(E), S.set(s, 1, 1)).premultiply(c.m); const j = n * 2 + (s > 0 ? 1 : 0); this.w.setMatrixAt(j, M2); this.w.setColorAt(j, C); this.ws.setMatrixAt(j, M2); this.ws.setColorAt(j, C); }
      let e = c.eye; if (e === EYE.open && c.bl < 0) e = EYE.blink; const big = e === EYE.shock ? 1.35 : 1; for (const s of [-1, 1]) { F.add(c.m, s * 0.112, 0.665, 0.315, s * 0.42, 0.12, 1, 0.092 * big, 0.105 * big, e, s > 0 && e === EYE.tight ? 1 : 0); F.add(c.m, s * 0.175, 0.585, 0.29, s * 0.75, 0, 1, 0.12, 0.085, EYE.blush); }
      if (c.band) F.add(c.m, 0.1, 0.82, 0.19, 0.3, 1, 0.8, 0.22, 0.22, EYE.band);
      if (c.hat >= 0) { E.set(-0.12, c.ph, 0.13); M.compose(P.set(0.01, 0.72, 0.03), Q.setFromEuler(E), S.setScalar(0.64)).premultiply(c.m); eggs.cap.push(M, c.type, c.ph); }
      n++;
    }
    for (const [im, k] of [[this.b, 1], [this.s, 1], [this.h, 1], [this.w, 2], [this.ws, 2]]) { im.count = n * k; im.visible = n > 0; if (n) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; } }
  }
}

// ── きみまる：割れたたまごから出てくる黄身の子
export const KIND = { grass: 0, sun: 1, pond: 2, sheep: 3, hen: 4, wall: 5, hero: 6, gold: 7 };
export class Yolks {
  constructor(scene, cap = 26) {
    this.L = []; const g = new SphereGeometry(0.4, 36, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, (y < 0 ? y * 0.62 : y * 0.9) + 0.248); } g.computeVertexNormals(); this.j = new InstancedBufferAttribute(new Float32Array(cap * 4), 4); g.setAttribute('iJ', this.j); const mk = (geo, mat, n, cast = true) => { const m = new InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = true; m.count = 0; m.visible = false; m.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(m); return m; };
    this.b = mk(g, jelly(), cap); for (let i = 0; i < cap; i++) this.b.setColorAt(i, C.setHex(0xffffff)); this.cap = cap;
    // しろみ：ふちがぷっくりした、いびつな円
    { const T = 60, R = [0, 0.4, 0.66, 0.82, 0.93, 0.985, 1, 0.97], H = [0.62, 0.62, 0.7, 0.95, 0.88, 0.55, 0.15, -0.1], pp = [], ix = []; R.forEach((r, j) => { for (let i = 0; i < T; i++) { const a = (i / T) * TAU, k = 1 + (0.1 * Math.sin(a * 3 + 0.6) + 0.07 * Math.sin(a * 5 + 2) + 0.035 * Math.sin(a * 9)) * r; pp.push(Math.cos(a) * r * k, H[j] * 0.1, Math.sin(a) * r * k); } }); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < T; i++) { const a = j * T + i, b = j * T + ((i + 1) % T); ix.push(a, b, a + T, b, b + T, a + T); } const w = new BufferGeometry(); w.setAttribute('position', new BufferAttribute(new Float32Array(pp), 3)); w.setIndex(ix); w.computeVertexNormals(); this.s = mk(w, albumen(), cap); }
    const V = soft({ roughness: 0.18 }); { const B = new Builder(); for (const s of [-1, 1]) { const l = new SphereGeometry(1, 20, 14); B.add(l, trs([s * 0.148, 0, 0], [0, s * 0.33, s * -0.06], [0.135, 0.1, 0.04]), 0x2c2540, { low: 0x5b3f7a }); B.add(new TorusGeometry(1, 0.12, 8, 28), trs([s * 0.148, 0, 0.004], [0, s * 0.33, s * -0.06], [0.135, 0.1, 0.16]), 0xff5f8f); B.add(new SphereGeometry(1, 8, 6), trs([s * 0.148 - 0.04, 0.035, 0.036], [0, 0, 0.5], [0.032, 0.013, 0.008]), 0xffffff); } B.add(new CylinderGeometry(0.018, 0.018, 0.08, 8), trs([0, 0.02, 0.035], [0, 0, Math.PI / 2]), 0xff5f8f); this.gl = mk(B.geo(), V, 6); }
    { const B = new Builder(); B.add(new TorusGeometry(0.43, 0.15, 16, 48), trs([0, 0, 0], [Math.PI / 2, 0, 0]), 0xffffff, { grad: (x, y, z) => ((Math.atan2(z, x) / TAU + 1) * 8 % 2 < 1 ? 1 : 0), low: 0xff5f78 }); this.rg = mk(B.geo(), soft({ roughness: 0.3 }), 6); }
    { const B = new Builder(); B.add(new TorusGeometry(0.352, 0.045, 10, 40), trs([0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1.35]), 0xffffff); B.add(new SphereGeometry(0.05, 14, 10), trs([0, 0.0, 0.39], [0, 0, 0], [1, 1, 0.35]), 0xff3b3b); for (const s of [-1, 1]) B.add(new SphereGeometry(1, 8, 6), trs([s * 0.09, -0.02, -0.44], [0.3, s * -0.5, s * 0.7], [0.035, 0.13, 0.02]), 0xffffff); this.hb = mk(B.geo(), soft(), 6); }
  }
  add(o) { const y = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: rnd(-0.4, 0.4), r: 1, kind: 0, type: 0, st: 'air', sq: new Spring(0, 150, 6.5), wob: 0, ph: rnd(TAU), eye: EYE.shock, eT: 99, mouth: EYE.oh, mT: 99, bl: rnd(3), skirt: 0, sk: 0, hat: -1, t: 0, roll: 0, gold: 0, note: this.L.length, alive: 1, lx: 0, ...o }; this.L.push(y); return y; }
  setFace(y, e, m, t = 99) { y.eye = e; y.eT = t; y.mouth = m; y.mT = t; }
  // 描画。動きは game.js 側が決める
  draw(dt, F, eggs, t) {
    let n = 0, a = 0, r = 0, h = 0, k = 0;
    for (const y of this.L) {
      if (y.eT < 50 && (y.eT -= dt) <= 0) { y.eye = EYE.open; y.eT = 99; } if (y.mT < 50 && (y.mT -= dt) <= 0) { y.mouth = EYE.smile; y.mT = 99; } if ((y.bl -= dt) < -0.12) y.bl = rnd(1.2, 4);
      y.wob = damp(y.wob, 0, 2.2, dt); const sy = clamp(1 + y.sq.step(dt), 0.22, 2.1), q = y.r / Math.sqrt(sy); y.m = y.m || new Matrix4();
      E.set(y.pitch || 0, y.yaw, y.roll, 'YXZ'); Q.setFromEuler(E); if (y.roll || y.pitch) { P.set(0, 0.3 * y.r, 0).applyQuaternion(Q); P.set(y.x - P.x, y.y + 0.3 * y.r - P.y, y.z - P.z); } else P.set(y.x, y.y, y.z); y.m.compose(P, Q, S.set(q, y.r * sy * (y.flat || 1), q)); if (y.parent) y.m.premultiply(y.parent);
      if (n < this.cap) { this.b.setMatrixAt(n, y.m); this.b.setColorAt(n, C.setHex(TYPES[y.type].yolk)); this.j.setXYZW(n, 0.012 + y.wob * 0.07, y.ph, y.gold * (0.12 + 0.08 * Math.sin(t * 5)), 0); n++; }
      if (y.kind === KIND.sun && y.sun) { M.compose(P.set(0, 0.345, 0.345), Q.setFromEuler(E.set(-0.2, 0, 0)), S.setScalar(ease.back(clamp(y.t2 * 2.5)))).premultiply(y.m); this.gl.setMatrixAt(a++, M); }
      else { let e = y.eye; if (e === EYE.open && y.bl < 0) e = EYE.blink; const big = e === EYE.shock || e === EYE.dizzy ? 1.35 : 1; for (const s of [-1, 1]) F.add(y.m, s * 0.135, 0.335, 0.345, s * 0.36, 0.2, 1, 0.125 * big, 0.145 * big, e, s > 0 && e === EYE.tight ? 1 : 0); }
      for (const s of [-1, 1]) F.add(y.m, s * 0.24, 0.255, 0.31, s * 0.75, 0, 1, 0.14, 0.1, EYE.blush, 0, 0, 0.9); F.add(y.m, 0, 0.225, 0.392, 0, -0.05, 1, 0.17, 0.15, y.mouth);
      if (y.kind === KIND.pond && y.fl) { M.compose(P.set(0, 0.13, 0), Q.identity(), S.setScalar(ease.elastic(clamp(y.t2 * 1.4)))).premultiply(y.m); this.rg.setMatrixAt(r++, M); }
      if (y.kind === KIND.hero && y.st === 'home') { M.compose(P.set(0, 0.44, 0), Q.setFromEuler(E.set(-0.1, 0, 0)), S.setScalar(0.96)).premultiply(y.m); this.hb.setMatrixAt(h++, M); }
      if (y.hat >= 0 && y.kind !== KIND.hero) { E.set(-0.1, y.ph, 0.16); M.compose(P.set(0.01, 0.46, -0.01), Q.setFromEuler(E), S.setScalar(0.78)).premultiply(y.m); eggs.cap.push(M, y.type, y.ph); }
      if (y.wl) { // 壁にはりついた しろみ：すべり落ちるにつれて のびる
        const w = y.wl; if (y.st === 'wall') w.b = y.y; w.s = damp(w.s, y.st === 'wall' ? 1 : 0, y.st === 'wall' ? 16 : 5, dt); if (w.s < 0.02 && y.st !== 'wall') y.wl = null; else if (k < this.cap) { const L = Math.max(0, w.t - w.b) / 2; M.compose(P.set(w.x, w.b + 0.3 + L, w.z), Q.setFromEuler(E.set(Math.PI / 2, y.yaw0 ?? y.yaw, 0, 'YXZ')), S.set(0.66 * w.s * (1 - 0.12 * L), 0.9 * w.s, (0.6 + L) * w.s)); this.s.setMatrixAt(k++, M); } }
      if (y.sk > 0.01 && k < this.cap) { const w = 1 + 0.03 * Math.sin(t * 4 + y.ph) - y.sq.x * 0.25; if (y.parent) M.compose(P.set(0, -0.02, 0), Q.identity(), S.set(0.62 * y.sk * w, 1.1, 0.62 * y.sk * w)).premultiply(y.m); else M.compose(P.set(y.x, (y.gy ?? y.y) + 0.012, y.z), Q.setFromEuler(E.set(y.sp || 0, y.yaw + y.ph, 0, 'YXZ')), S.set(0.74 * y.r * y.sk * w, y.r * (0.8 + 0.4 * y.sk), 0.74 * y.r * y.sk * w)); this.s.setMatrixAt(k++, M); }
    }
    this.b.count = n; this.gl.count = Math.min(a, 6); this.rg.count = Math.min(r, 6); this.hb.count = Math.min(h, 6); this.s.count = k; for (const m of [this.b, this.gl, this.rg, this.hb, this.s]) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; } if (this.b.instanceColor) this.b.instanceColor.needsUpdate = true; this.j.needsUpdate = true;
  }
}
