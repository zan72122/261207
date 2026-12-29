// 雪玉と雪だるま。大きさは転がして集めた雪の量で決まり、完成すると生きて動きだす。
import * as THREE from 'three';
import { ITEMS, itemGeo } from './decor.js';
import { fbm, noise3, clamp, damp, ease, easeOutBack, mix, sat, PI, TAU } from './util.js';

const V3 = THREE.Vector3, Zp = new V3(0, 0, 1);
let ballGeo;
function snowballGeo() {
  if (ballGeo) return ballGeo;
  const g = new THREE.SphereGeometry(1, 72, 54), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .042 * fbm(x * 2.1 + 4, y * 2.1, z * 2.1, 3) + .014 * noise3(x * 7, y * 7, z * 7); p.setXYZ(i, x * k, y * k, z * k); }
  g.computeVertexNormals();
  // 継ぎ目の法線をそろえる
  const n = g.attributes.normal, W = 73; for (let j = 0; j <= 54; j++) { const a = j * W, b = a + 72, v = new V3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  return ballGeo = g;
}

export class Ball {
  constructor(scene, mat) { this.m = new THREE.Mesh(snowballGeo(), mat); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; scene.add(this.m); this.p = new V3(); this.v = new V3(); this.r = .4; this.pop = 0; this.hop = 0; this.q = this.m.quaternion; }
  roll(dx, dz) { const d = Math.hypot(dx, dz); if (d < 1e-6) return; this.q.premultiply(new THREE.Quaternion().setFromAxisAngle(new V3(dz / d, 0, -dx / d), d / this.r)); }
  place(y) { const k = 1 + .16 * Math.sin(this.pop * 9) * this.pop; this.m.position.set(this.p.x, y + this.r * .93 + this.hop, this.p.z); this.m.scale.set(this.r * k, this.r * (2 - k), this.r * k); }
}

export class Snowman {
  constructor(scene, bodyBall, matProp, C0) {
    this.g = new THREE.Group(); this.g.position.copy(C0); scene.add(this.g); this.scene = scene; this.matProp = matProp;
    this.R = bodyBall.r; this.r = 0; this.body = new THREE.Group(); this.g.add(this.body); this.head = new THREE.Group(); this.body.add(this.head);
    this.bm = bodyBall.m; this.bm.position.set(0, this.R * .88, 0); this.bm.scale.setScalar(this.R); this.body.add(this.bm);
    this.on = {}; this.alive = 0; this.sq = 0; this.sqv = 0; this.hop = 0; this.hv = 0; this.t = 0; this.blink = 3; this.look = new V3(); this.nod = 0; this.wave = 0; this.yaw = 0; this.baseYaw = 0; this.scale = 1; this.dance = 0; this.beat = 0;
  }
  get h() { return this.R * 1.7 + this.r * 1.72; }
  putHead(ball) {
    this.r = ball.r; this.hm = ball.m; this.headY = this.R * .88 + this.R * .8; this.head.position.set(0, this.headY, 0);
    this.hm.position.set(0, this.r * .82, 0); this.hm.scale.setScalar(this.r); this.head.add(this.hm);
  }
  // 飾りの付く位置・向き・大きさ
  slot(it) {
    const r = this.r, R = this.R, q = new THREE.Quaternion(), hc = r * .82, bc = R * .88;
    const dirOn = (x, y, z, rad, cy, push = 0) => { const d = new V3(x, y, z).normalize(); return { p: new V3(0, cy, 0).addScaledVector(d, rad * (1 - .012 + push)), q: new THREE.Quaternion().setFromUnitVectors(Zp, d) }; };
    const face = (x, y, z, s, push) => ({ par: this.head, ...dirOn(x, y, z, r, hc, push), s: s * r });
    switch (it.id) {
      case 'eyeL': return face(-.36, .16, .92, 1.12, .02);
      case 'eyeR': return face(.36, .16, .92, 1.12, .02);
      case 'nose': return face(0, -.03, 1, 1.12, -.02);
      case 'mouth': return face(0, -.33, .94, 1.12, .03);
      case 'cheekL': return face(-.62, -.17, .77, 1.12, .03);
      case 'cheekR': return face(.62, -.17, .77, 1.12, .03);
      case 'hat': return { par: this.head, p: new V3(.05 * r, hc + r * .62, -.03 * r), q: q.setFromEuler(new THREE.Euler(-.06, .12, -.1)), s: r * .98 };
      case 'scarf': return { par: this.body, p: new V3(0, this.headY + .1 * r, 0), q: q.setFromEuler(new THREE.Euler(.05, 0, 0)), s: r * .98 };
      case 'bell': { const y = this.headY - .13 * r - .1 * R, zz = Math.sqrt(Math.max(.05, R * R - (y - bc) ** 2)); return { par: this.body, p: new V3(-.16 * r, y - .12 * r, Math.max(zz * 1.0, r * .82) + .07 * r), q: q.setFromEuler(new THREE.Euler(-.42, 0, 0)), s: r * .92 }; }
      case 'armL': return { par: this.body, p: new V3(-R * .86, bc + R * .4, .05), q, s: Math.max(R, r) * .98 };
      case 'armR': return { par: this.body, p: new V3(R * .86, bc + R * .4, .05), q, s: Math.max(R, r) * .98 };
      default: { const i = it.s, a = dirOn(0, [.13, -.15, -.43][i], [.99, .99, .9][i], R, bc, .035); return { par: this.body, ...a, s: R * .78 }; }
    }
  }
  attach(it, mesh, variant) { const s = this.slot(it); s.par.add(mesh); mesh.position.copy(s.p); mesh.quaternion.copy(s.q); mesh.scale.setScalar(s.s); this.on[it.id] = { it, mesh, v: variant, s, pop: 1 }; this.kick(.5); }
  worldOf(it) { const s = this.slot(it); this.g.updateMatrixWorld(true); const p = s.p.clone().applyMatrix4(s.par.matrixWorld), q = s.par.getWorldQuaternion(new THREE.Quaternion()).multiply(s.q); return { p, q, s: s.s * this.g.scale.x }; }
  change(id) { const o = this.on[id]; if (!o) return; o.v = (o.v + 1) % 4; o.mesh.geometry = itemGeo(o.it, o.v); o.pop = 1; this.kick(.35); return o; }
  kick(v) { this.sqv -= v * 5; }
  jump(v = 4) { if (this.hop <= .01) { this.hv = v; this.sqv += 3; } }
  // 頭や腕の先（小鳥のとまる所）
  perch(k) { this.g.updateMatrixWorld(true); const v = new V3(); if (k === 2) { const hat = this.on.hat, hh = [.95, .97, .98, .1][hat ? hat.v : 3]; return v.set(.05 * this.r, this.r * (.82 + .62 + hh * .98), 0).applyMatrix4(this.head.matrixWorld); } const a = this.on[k ? 'armR' : 'armL']; if (!a) return v.set(k ? this.R : -this.R, this.R * 2, 0).applyMatrix4(this.body.matrixWorld); return v.set((k ? 1 : -1) * .5, .165, .05).applyMatrix4(a.mesh.matrixWorld); }
  update(dt, ground) {
    this.t += dt; const al = this.alive;
    this.sqv += (-this.sq * 190 - this.sqv * 9) * dt; this.sq += this.sqv * dt; this.sq = clamp(this.sq, -.3, .3);
    if (this.hv || this.hop > 0) { this.hv -= 15 * dt; this.hop += this.hv * dt; if (this.hop <= 0) { this.hop = 0; if (this.hv < -1) { this.landed = -this.hv; this.sqv -= Math.min(4.5, -this.hv * .9); } this.hv = 0; } }
    const b = this.beat, d = this.dance * al, sway = Math.sin(b * PI / 2) * .085 * d + Math.sin(this.t * .9) * .012 * al, bob = Math.abs(Math.sin(b * PI)) * .05 * d;
    const s = this.sq + .012 * Math.sin(this.t * 2.1) * al;
    this.body.scale.set(1 - s * .5, 1 + s + bob * .7, 1 - s * .5); this.body.rotation.z = sway; this.yaw = damp(this.yaw, this.baseYaw, 4, dt); this.body.rotation.y = this.yaw + Math.sin(b * PI / 4) * .1 * d;
    this.g.position.y = ground + this.hop - .04 * this.R;
    this.head.rotation.z = -sway * 1.7 + Math.sin(b * PI / 2 + .6) * .07 * d; this.head.rotation.y = damp(this.head.rotation.y, clamp(this.look.x, -.55, .55) * al, 3, dt); this.head.rotation.x = damp(this.head.rotation.x, clamp(this.look.y, -.18, .25) * al, 3, dt) + this.nod;
    this.head.position.y = this.headY ? this.headY + (bob * .8 + Math.max(0, s) * .4) * this.r : 0;
    this.nod = damp(this.nod, 0, 6, dt); this.wave = Math.max(0, this.wave - dt * .55);
    this.blink -= dt; if (this.blink < -.16) this.blink = 1.8 + Math.random() * 3.2;
    const bl = this.blink < 0 && al > .5 ? Math.max(.08, Math.abs(this.blink + .08) / .08) : 1;
    for (const id in this.on) {
      const o = this.on[id]; o.pop = Math.max(0, o.pop - dt * 2.4); const k = 1 + .42 * Math.sin(o.pop * 11) * o.pop; let y = 1;
      if (id[0] === 'e' && o.v !== 2) y = Math.min(1, bl);
      o.mesh.scale.set(o.s.s * k, o.s.s * k * y, o.s.s * k);
      if (o.it.k === 'arm') { const L = o.it.s, w = L > 0 ? this.wave : this.wave * .25; o.mesh.rotation.z = L * ((.12 + .42 * Math.sin(b * PI + (L > 0 ? 0 : PI))) * d + Math.min(1, w * 3) * (.45 + .4 * Math.sin(this.t * 11)) + .05 * Math.sin(this.t * 1.7 + L)); }
      if (id === 'bell') o.mesh.rotation.z = Math.sin(this.t * 6) * .12 * d;
    }
  }
  // 触った所にある飾りを探す（画面上の距離）
  pick(proj, x, y) { let best = null, bd = 1e9; for (const id in this.on) { const o = this.on[id], w = new V3(); o.mesh.updateWorldMatrix(true, false); const c = o.mesh.geometry.boundingSphere; w.copy(c.center).applyMatrix4(o.mesh.matrixWorld); const e = proj(w), rad = Math.max(26, c.radius * o.mesh.getWorldScale(new V3()).x * e.ppu * (o.it.k === 'scarf' ? .5 : .9)), d = Math.hypot(e.x - x, e.y - y) / rad; if (d < 1 && d * (o.it.k === 'hat' || o.it.k === 'scarf' ? 1.5 : 1) < bd) { bd = d; best = id; } } return best; }
}
