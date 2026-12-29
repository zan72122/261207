// Confetti, stars, puffs and rings: four instanced pools.
import { InstancedMesh, MeshBasicMaterial, MeshLambertMaterial, Matrix4, Quaternion, Vector3, Color, Euler, RingGeometry, SphereGeometry, DynamicDrawUsage, DoubleSide, BoxGeometry, TorusGeometry } from 'three';
import { puff, star, heart } from './geo.js';
import { rnd, pick, sin, cos, PI, TAU, max, min, exp, clamp } from './util.js';

const m4 = new Matrix4(), q = new Quaternion(), p = new Vector3(), s = new Vector3(), e = new Euler(), col = new Color(), ZERO = new Matrix4().makeScale(0, 0, 0);
export const CANDY = [0xff6f9f, 0xffd23f, 0x58c8ff, 0x8fe36b, 0xc08bff, 0xff9d4d, 0xffffff];

class Pool {
  constructor(scene, geo, mat, n) {
    this.im = new InstancedMesh(geo, mat, n);
    this.im.instanceMatrix.setUsage(DynamicDrawUsage);
    this.im.frustumCulled = false;
    this.im.setColorAt(0, col.set(0xffffff));
    this.a = [];
    this.n = n;
    this.i = 0;
    this.live = 0;
    for (let i = 0; i < n; i++) { this.a.push({ t: 0 }); this.im.setMatrixAt(i, ZERO); }
    scene.add(this.im);
  }
  spawn(o) {
    const k = this.i;
    this.i = (k + 1) % this.n;
    this.a[k] = Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: -9, drag: 1.2, s: 0.2, life: 1, t: 1, a: rnd(TAU), b: rnd(TAU), c: rnd(TAU), wa: rnd(-7, 7), wb: rnd(-7, 7), wc: rnd(-7, 7), flat: false, grow: 0 }, o);
    this.a[k].t = this.a[k].life;
    this.im.setColorAt(k, col.set(o.col || 0xffffff));
    this.im.instanceColor.needsUpdate = true;
  }
  step(dt) {
    let live = 0;
    for (let i = 0; i < this.n; i++) {
      const o = this.a[i];
      if (o.t <= 0) continue;
      o.t -= dt;
      if (o.t <= 0) { this.im.setMatrixAt(i, ZERO); live++; continue; }
      live++;
      const f = exp(-o.drag * dt);
      o.vx *= f; o.vy = o.vy * f + o.g * dt; o.vz *= f;
      o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
      if (o.floor !== undefined && o.y < o.floor) { o.y = o.floor; o.vx = o.vz = o.vy = 0; o.wa = o.wb = o.wc = 0; o.a = PI / 2; o.b = 0; }
      o.a += o.wa * dt; o.b += o.wb * dt; o.c += o.wc * dt;
      const u = o.t / o.life, k = o.s * (o.grow ? 1 + (1 - u) * o.grow : 1) * min(1, u * 4) * min(1, (1 - u) * 12 + 0.25);
      m4.compose(p.set(o.x, o.y, o.z), q.setFromEuler(o.flat ? e.set(-0.2, 0, o.c) : e.set(o.a, o.b, o.c)), s.set(k, k, k));
      this.im.setMatrixAt(i, m4);
    }
    this.im.visible = live > 0;
    if (live) this.im.instanceMatrix.needsUpdate = true;
  }
}

export class FX {
  constructor(scene) {
    const basic = (o = {}) => new MeshBasicMaterial({ color: 0xffffff, ...o });
    const conf = new BoxGeometry(1, 0.62, 0.06);
    this.conf = new Pool(scene, conf, new MeshLambertMaterial({ color: 0xffffff, emissive: 0x555555 }), 340);
    this.star = new Pool(scene, puff(star(1), 0.3, 0.12, 2, 2), basic(), 110);
    this.heart = new Pool(scene, puff(heart(0.8), 0.35, 0.14, 2, 5), basic(), 40);
    this.puff = new Pool(scene, new SphereGeometry(1, 10, 8), new MeshLambertMaterial({ color: 0xffffff, emissive: 0x999999 }), 70);
    this.ring = new Pool(scene, new TorusGeometry(1, 0.07, 8, 36), basic({ transparent: true, opacity: 0.85, depthTest: false }), 26);
    this.ring.im.renderOrder = 20;
    this.all = [this.conf, this.star, this.heart, this.puff, this.ring];
  }
  step(dt) { for (const a of this.all) a.step(dt); }
  stars(x, y, z, n = 6, c, sp = 4) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd(0.5);
      this.star.spawn({ x, y, z: z + 0.3, vx: cos(a) * sp * rnd(0.7, 1.2), vy: sin(a) * sp * rnd(0.7, 1.2) + 1, vz: rnd(0, 1.5), g: -4, drag: 3, s: rnd(0.11, 0.2), life: rnd(0.5, 0.85), flat: true, col: c || pick([0xffd23f, 0xfff0a0, 0xff9dc0]) });
    }
  }
  hearts(x, y, z, n = 5, c = 0xff6f9f) {
    for (let i = 0; i < n; i++) this.heart.spawn({ x: x + rnd(-0.5, 0.5), y, z: z + 0.4, vx: rnd(-1.4, 1.4), vy: rnd(1.5, 3.4), g: 0.6, drag: 1.6, s: rnd(0.12, 0.22), life: rnd(0.9, 1.5), flat: true, wc: rnd(-1, 1), c: rnd(-0.4, 0.4), col: c });
  }
  dust(x, y, z, n = 5, k = 1) {
    for (let i = 0; i < n; i++) this.puff.spawn({ x: x + rnd(-0.2, 0.2), y: y + 0.08, z: z + rnd(-0.1, 0.2), vx: rnd(-2.2, 2.2) * k, vy: rnd(0.2, 1.2) * k, vz: rnd(-0.5, 1) * k, g: 0.4, drag: 4, s: rnd(0.08, 0.17) * k, life: rnd(0.3, 0.55), col: 0xfff3ea });
  }
  confetti(x, y, z, n = 60, sp = 7, floor) {
    for (let i = 0; i < n; i++) {
      const a = rnd(TAU), v = sp * rnd(0.25, 1);
      this.conf.spawn({ x, y, z, vx: cos(a) * v, vy: sin(a) * v * 0.8 + sp * 0.35, vz: rnd(-0.2, 0.7) * sp * 0.6, g: -5.5, drag: 1.5, s: rnd(0.12, 0.22), life: rnd(2, 3.8), col: pick(CANDY), floor });
    }
  }
  halo(x, y, z, c, size = 0.4, grow = 1.6, life = 0.45) {
    this.ring.spawn({ x, y, z, g: 0, drag: 0, s: size, life, grow, flat: true, wc: 0, col: c });
  }
  rainbow(x, y, z) {
    [0xff6f9f, 0xffb23f, 0xffe75a, 0x7fe07a, 0x58c8ff, 0xb98bff].forEach((c, i) => this.halo(x, y, z - i * 0.01, c, 0.35 + i * 0.16, 2.6, 0.8 + i * 0.03));
  }
}
