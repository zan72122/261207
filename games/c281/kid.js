'use strict';
// The child who holds the one permission, and every throwable object.
const ITEMS = {
  egg: { kind: 'egg', power: 0, round: false, noise: 0 },
  paint: { kind: 'paint', power: 0, round: false, noise: 0 },
  pebble: { kind: 'pebble', tool: true, power: 1, round: false, noise: 1, mass: 0.6 },
  ball: { kind: 'ball', tool: true, power: 2, round: true, noise: 2, mass: 1 },
  brick: { kind: 'brick', tool: true, power: 3, round: false, noise: 3, mass: 2 },
  iron: { kind: 'iron', tool: true, power: 5, round: true, noise: 5, mass: 3.5 },
};
const TOOL_ORDER = ['pebble', 'ball', 'brick', 'iron'];
const PAINTS = [0xe8412f, 0x2f7fe0, 0xf5c326, 0x3fae5a, 0xb04fd0];

const ITEM_GEO = (function () {
  const eggPts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16, y = (t - 0.5) * 0.085;
    const r = Math.sin(t * PI) * 0.031 * (1 + 0.16 * (0.5 - t) * -1);
    eggPts.push(new T.Vector2(Math.max(0.0001, r), y));
  }
  const pebble = new T.IcosahedronGeometry(0.05, 2);
  { const p = pebble.attributes.position, rr = seeded(8), v = V3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 0.85 + 0.25 * Math.sin(v.x * 60 + 1) * Math.cos(v.y * 50) + rr() * 0.02; v.multiplyScalar(k); v.y *= 0.72; p.setXYZ(i, v.x, v.y, v.z); }
    pebble.computeVertexNormals(); }
  const brick = roundedBox(0.2, 0.065, 0.1, 0.01, 2);
  return {
    egg: new T.LatheGeometry(eggPts, 20),
    balloon: new T.SphereGeometry(0.058, 20, 14),
    knot: new T.ConeGeometry(0.014, 0.024, 8),
    pebble, brick,
    ball: new T.SphereGeometry(0.058, 24, 16),
    iron: new T.SphereGeometry(0.064, 24, 16),
  };
})();
const ITEM_MAT = {
  egg: new T.MeshStandardMaterial({ color: 0xf3e4cc, roughness: 0.55 }),
  pebble: new T.MeshStandardMaterial({ color: 0x8d877e, roughness: 0.85 }),
  ball: new T.MeshStandardMaterial({ map: TEX.ball, roughness: 0.6 }),
  brick: new T.MeshStandardMaterial({ map: TEX.brick, roughness: 0.9 }),
  iron: new T.MeshStandardMaterial({ color: 0x3a3d42, metalness: 0.9, roughness: 0.32 }),
};
function paintMat(c) { return finish('balloon' + c, () => new T.MeshStandardMaterial({ color: c, roughness: 0.22, metalness: 0.05 })); }
function makeItem(kind, color) {
  let m;
  if (kind === 'paint') {
    m = new T.Group();
    const b = new T.Mesh(ITEM_GEO.balloon, paintMat(color)); b.scale.set(1, 1.12, 1); m.add(b);
    const k = new T.Mesh(ITEM_GEO.knot, paintMat(color)); k.position.y = -0.07; k.rotation.x = PI; m.add(k);
  } else if (kind === 'egg') m = new T.Mesh(ITEM_GEO.egg, ITEM_MAT.egg);
  else m = new T.Mesh(ITEM_GEO[kind], ITEM_MAT[kind]);
  m.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  m.userData.kind = kind;
  return m;
}

class Kid {
  constructor(scene) {
    const root = (this.root = new T.Group());
    scene.add(root);
    const M = {
      jacket: new T.MeshStandardMaterial({ color: 0xeaa53b, roughness: 0.52 }),
      pants: new T.MeshStandardMaterial({ color: 0x2c3c5a, roughness: 0.85 }),
      skin: new T.MeshStandardMaterial({ color: 0xf2c4a0, roughness: 0.62 }),
      hair: new T.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.7 }),
      hat: new T.MeshStandardMaterial({ map: TEX.knit, roughness: 0.95 }),
      scarf: new T.MeshStandardMaterial({ map: TEX.scarf, roughness: 0.95 }),
      mitt: new T.MeshStandardMaterial({ color: 0x3f8f5e, roughness: 0.9 }),
      shoe: new T.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.6 }),
      sole: new T.MeshStandardMaterial({ color: 0xd8453b, roughness: 0.7 }),
      eye: new T.MeshStandardMaterial({ color: 0x1b1412, roughness: 0.2 }),
      white: new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
      cheek: new T.MeshStandardMaterial({ color: 0xf29a8a, roughness: 0.8, transparent: true, opacity: 0.55 }),
    };
    const mesh = (g, m, x = 0, y = 0, z = 0, p = root) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
    const grp = (x, y, z, p) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
    // puffy jacket: a lathe with quilted ridges
    const jp = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28, y = 0.46 + t * 0.44;
      let r = 0.16 + 0.03 * Math.sin(t * PI) - 0.05 * Math.pow(t, 4);
      r += 0.008 * Math.abs(Math.sin(t * PI * 5));
      jp.push(new T.Vector2(r, y));
    }
    jp.unshift(new T.Vector2(0.001, 0.46)); jp.push(new T.Vector2(0.001, 0.9));
    this.body = grp(0, 0, 0, root);
    const torso = mesh(new T.LatheGeometry(jp, 28), M.jacket, 0, 0, 0, this.body);
    torso.scale.set(1, 1, 0.82);
    mesh(new T.BoxGeometry(0.012, 0.36, 0.01), new T.MeshStandardMaterial({ color: 0x8d6a2a, metalness: 0.6, roughness: 0.4 }), 0, 0.68, 0.152, this.body);
    mesh(new T.TorusGeometry(0.085, 0.035, 10, 20), M.scarf, 0, 0.9, 0, this.body).rotation.x = PI / 2;
    const tail = mesh(new T.BoxGeometry(0.07, 0.22, 0.02), M.scarf, 0.05, 0.8, -0.12, this.body); tail.rotation.set(0.15, 0, 0.1);
    // legs
    this.legs = [-1, 1].map((s) => {
      const hip = grp(s * 0.075, 0.5, 0, this.body);
      mesh(new T.CapsuleGeometry(0.058, 0.16, 4, 10), M.pants, 0, -0.11, 0, hip);
      const knee = grp(0, -0.25, 0, hip);
      mesh(new T.CapsuleGeometry(0.05, 0.14, 4, 10), M.pants, 0, -0.09, 0, knee);
      const shoe = mesh(roundedBox(0.1, 0.075, 0.18, 0.03), M.shoe, 0, -0.2, 0.03, knee);
      mesh(roundedBox(0.104, 0.025, 0.185, 0.01), M.sole, 0, -0.235, 0.03, knee);
      return { hip, knee, shoe };
    });
    // head
    this.head = grp(0, 0.98, 0, this.body);
    const h = this.head;
    mesh(new T.SphereGeometry(0.155, 28, 20), M.skin, 0, 0.07, 0, h).scale.set(1, 0.98, 0.96);
    mesh(new T.SphereGeometry(0.162, 28, 20, 0, TAU, 0, PI * 0.62), M.hair, 0, 0.078, -0.012, h).rotation.x = -0.35;
    const hat = mesh(new T.SphereGeometry(0.168, 28, 16, 0, TAU, 0, PI * 0.48), M.hat, 0, 0.1, -0.005, h); hat.rotation.x = -0.18;
    mesh(new T.TorusGeometry(0.152, 0.03, 10, 28), M.hat, 0, 0.13, 0.01, h).rotation.x = PI / 2 - 0.18;
    mesh(new T.IcosahedronGeometry(0.055, 2), M.white, 0, 0.275, -0.05, h);
    for (const s of [-1, 1]) {
      mesh(new T.SphereGeometry(0.028, 12, 8), M.skin, s * 0.152, 0.06, -0.005, h);
      const e = mesh(new T.SphereGeometry(0.02, 12, 8), M.eye, s * 0.055, 0.07, 0.142, h); e.scale.set(1, 1.25, 0.6);
      mesh(new T.SphereGeometry(0.006, 6, 4), M.white, s * 0.055 + 0.006, 0.08, 0.152, h);
      const c = mesh(new T.SphereGeometry(0.026, 10, 6), M.cheek, s * 0.085, 0.02, 0.128, h); c.scale.set(1, 0.6, 0.4);
    }
    const mouth = mesh(new T.TorusGeometry(0.02, 0.005, 6, 12, PI), M.eye, 0, 0.018, 0.148, h); mouth.rotation.z = PI;
    // arms: index 0 = right hand (local -x when facing +z), 1 = left
    this.arms = [-1, 1].map((s) => {
      const sh = grp(s * 0.175, 0.84, 0, this.body);
      mesh(new T.CapsuleGeometry(0.055, 0.13, 4, 10), M.jacket, 0, -0.1, 0, sh);
      const el = grp(0, -0.2, 0, sh);
      mesh(new T.CapsuleGeometry(0.05, 0.11, 4, 10), M.jacket, 0, -0.08, 0, el);
      const hand = grp(0, -0.19, 0, el);
      mesh(new T.SphereGeometry(0.048, 14, 10), M.mitt, 0, 0, 0, hand).scale.set(1, 1.1, 0.9);
      mesh(new T.SphereGeometry(0.022, 8, 6), M.mitt, s * -0.035, 0.01, 0.025, hand);
      return { sh, el, hand, s };
    });
    this.hold = grp(0, -0.06, 0.02, this.arms[0].hand);
    this.held = null;
    this.pos = V3(); this.yaw = 0; this.targetYaw = 0;
    this.walkTo = null; this.walkPhase = 0; this.speed = 0;
    this.throwT = -1; this.throwCb = null; this.released = false;
    this.look = null; this.t = 0; this.joy = 0; this.slump = 0;
  }
  place(p, yaw) { this.pos.copy(p); this.yaw = this.targetYaw = yaw; this.walkTo = null; this.root.position.copy(p); this.root.rotation.y = yaw; }
  setHeld(kind, color) {
    if (this.held) { this.hold.remove(this.held); this.held = null; }
    if (kind) { this.held = makeItem(kind, color); this.held.scale.setScalar(1.35); this.hold.add(this.held); }
  }
  handWorld() { const v = V3(); this.hold.getWorldPosition(v); return v; }
  faceTo(p) { this.targetYaw = Math.atan2(p.x - this.pos.x, p.z - this.pos.z); }
  startThrow(target, cb) {
    this.faceTo(target); this.throwT = 0; this.throwCb = cb; this.released = false;
  }
  update(dt, groundAt) {
    this.t += dt;
    if (this.walkTo && this.throwT < 0) {
      const d = this.walkTo.clone().sub(this.pos); d.y = 0;
      const L = d.length();
      if (L < 0.05) { this.walkTo = null; this.speed = 0; }
      else {
        this.speed = damp(this.speed, Math.min(1.7, L * 2.5), 8, dt);
        d.multiplyScalar(Math.min(1, (this.speed * dt) / L));
        this.pos.add(d);
        this.targetYaw = Math.atan2(d.x, d.z);
        this.walkPhase += dt * this.speed * 7.5;
      }
    } else this.speed = damp(this.speed, 0, 10, dt);
    this.pos.y = groundAt(this.pos.x, this.pos.y + 0.3, this.pos.z);
    let dy = this.targetYaw - this.yaw;
    while (dy > PI) dy -= TAU; while (dy < -PI) dy += TAU;
    this.yaw += dy * (1 - Math.exp(-(this.throwT >= 0 ? 18 : 9) * dt));
    this.root.position.copy(this.pos);
    this.root.rotation.y = this.yaw;
    const w = clamp(this.speed / 1.2), ph = this.walkPhase;
    const bob = Math.abs(Math.sin(ph)) * 0.025 * w + Math.sin(this.t * 2.2) * 0.004;
    this.body.position.y = bob + (this.joy > 0 ? Math.abs(Math.sin(this.t * 9)) * 0.09 * this.joy : 0);
    this.body.rotation.x = this.slump * 0.25;
    this.legs.forEach((l, i) => {
      const s = i ? 1 : -1;
      l.hip.rotation.x = Math.sin(ph) * 0.6 * w * s;
      l.knee.rotation.x = Math.max(0, -Math.sin(ph) * s) * 0.9 * w;
    });
    const [R, L] = this.arms;
    L.sh.rotation.set(-Math.sin(ph) * 0.5 * w, 0, 0.18 + (this.joy > 0 ? 2.3 * this.joy : 0));
    L.el.rotation.x = -0.35;
    if (this.throwT >= 0) {
      this.throwT += dt;
      const t = this.throwT;
      let a, e;
      if (t < 0.2) { const k = smooth(t / 0.2); a = mix(-0.6, 2.5, k); e = mix(-0.8, -1.7, k); }
      else if (t < 0.32) { const k = smooth((t - 0.2) / 0.12); a = mix(2.5, -1.35, k); e = mix(-1.7, -0.15, k); }
      else { const k = smooth((t - 0.32) / 0.35); a = mix(-1.35, 0.1, k); e = mix(-0.15, -0.3, k); }
      R.sh.rotation.set(a, 0, -0.12);
      R.el.rotation.x = e;
      this.body.rotation.y = t < 0.2 ? -0.35 * smooth(t / 0.2) : -0.35 + 0.6 * smooth((t - 0.2) / 0.2);
      if (!this.released && t >= 0.27) {
        this.released = true;
        const cb = this.throwCb; this.throwCb = null;
        cb && cb(this.handWorld());
      }
      if (t > 0.7) { this.throwT = -1; this.body.rotation.y = 0; }
    } else {
      const holding = !!this.held;
      R.sh.rotation.set(holding ? -0.55 : Math.sin(ph) * 0.5 * w, 0, -0.18 - (this.joy > 0 ? 2.3 * this.joy : 0));
      R.el.rotation.x = holding ? -1.1 : -0.35;
      this.body.rotation.y = damp(this.body.rotation.y, 0, 8, dt);
    }
    // head looks at the chosen pane or the aim point
    if (this.look) {
      const hp = V3(); this.head.getWorldPosition(hp);
      const d = this.look.clone().sub(hp);
      let ly = Math.atan2(d.x, d.z) - this.yaw;
      while (ly > PI) ly -= TAU; while (ly < -PI) ly += TAU;
      const lp = Math.atan2(d.y, Math.hypot(d.x, d.z));
      this.head.rotation.y = damp(this.head.rotation.y, clamp(ly, -0.9, 0.9), 6, dt);
      this.head.rotation.x = damp(this.head.rotation.x, clamp(-lp, -0.5, 0.35) + this.slump * 0.5, 6, dt);
    }
    this.joy = Math.max(0, this.joy - dt * 0.5);
  }
}
