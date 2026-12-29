// ふたりで おかいもの
import {
  Scene, PerspectiveCamera, WebGLRenderer, NeutralToneMapping, PCFSoftShadowMap, DirectionalLight, HemisphereLight,
  Color, Mesh, Group, Vector2, Vector3, Quaternion, Euler, Raycaster, Plane, CylinderGeometry, MeshLambertMaterial,
} from 'three';
import { PI, TAU, sin, cos, abs, min, max, sqrt, hypot, floor, clamp, mix, smooth, damp, outBack, outCubic, outElastic, rnd, pick, shuffle, tween, after, runTweens, Spring, atan2, sign } from './util.js';
import { clay, glowClay, Kit, box, V } from './geo.js';
import { ITEMS, NAMES, itemGeo, BIGS, bigGeo } from './items.js';
import { Critter, mitten, PINK, SKY } from './critters.js';
import { roomLight } from './light.js';
import { buildShop, buildDoors, Basket, BK, LANE, REG, SLOTS, TOP_Y, paperBag, cashier, PartyBall, cordBetween, capsule } from './stage.js';
import { World } from './physics.js';
import { FX, CANDY } from './fx.js';
import { S } from './audio.js';

/* ================= renderer ================= */
const scene = new Scene();
scene.background = new Color(0xffe6ec);
const cam = new PerspectiveCamera(28, 1.4, 1, 90);
const gl = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
document.body.appendChild(gl.domElement);
gl.toneMapping = NeutralToneMapping;
gl.toneMappingExposure = 1.02;
gl.shadowMap.enabled = true;
gl.shadowMap.type = PCFSoftShadowMap;
scene.environment = roomLight(gl);
scene.environmentIntensity = 0.62;
scene.add(new HemisphereLight(0xffffff, 0xffe3de, 0.62));
const sun = new DirectionalLight(0xfff5e8, 2.35);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10.5, right: 10.5, top: 8.5, bottom: -7, near: 4, far: 36 });
sun.shadow.normalBias = 0.035;
sun.shadow.bias = -0.0003;
sun.shadow.radius = 3.2;
scene.add(sun, sun.target);

const hot = glowClay(0.28), shine = glowClay(0.12);
const { belt } = buildShop(scene);
const fx = new FX(scene);
const W = new World();
const basket = new Basket();
scene.add(basket.g);
const doors = buildDoors();
doors.forEach((d) => { d.position.set(0, 0, 6.1); d.open = 0; d.shake = new Spring(0, 260, 9); scene.add(d); });
const hosts = ['bunny', 'bear'].map((k, i) => {
  const c = new Critter(k, 2.05);
  c.root.position.set(doors[i].side * 3.7, 0.75, 0.75);
  doors[i].add(c.root);
  return c;
});
const puppy = new Critter('puppy', 1.02);
scene.add(puppy.root);
const keeper = new Critter('sheep', 1.95);
keeper.root.position.set(REG, 1.35, -0.15);
scene.add(keeper.root);
const till = cashier();
till.g.position.set(REG + 4.4, 2.0, 0.05);
till.g.scale.setScalar(0.95);
scene.add(till.g);
const bags = [paperBag(PINK), paperBag(SKY)];
bags.forEach((b, i) => { b.position.set(REG + (i ? 5.2 : -5.2), 0.12, 5.0); b.rotation.y = i ? -0.12 : 0.12; b.sq = new Spring(0, 240, 10); b.in = []; scene.add(b); });
const riser = new Kit().add(box(13, 1, 1.05, 0.1, 2), 0xffd0dd, { rough: 0.45 }).add(box(13.05, 0.16, 1.1, 0.07, 2), 0xffffff, { p: [0, 0.45, 0], rough: 0.4 }).mesh({ ao: 0.2 });
riser.position.set(REG, 1.4, 1.62);
riser.visible = false;
scene.add(riser);
const ball = new PartyBall();
scene.add(ball.g, ...ball.ropes);
const mits = [mitten(PINK, 1), mitten(SKY, -1)];
mits.forEach((m) => { m.visible = false; m.castShadow = false; m.scale.setScalar(1.15); scene.add(m); });

/* ================= view ================= */
const view = { x: 0, zoom: 1.3, y: 3.95, shake: 0, w: 1, h: 1 };
const PITCH = 0.225;
function placeCam() {
  const asp = view.w / view.h, t = Math.tan((cam.fov * PI) / 360);
  const d = max(10.1 / 2 / t, 14.2 / 2 / (t * asp)) * view.zoom;
  const sx = view.shake * sin(time * 61) * 0.12, sy = view.shake * cos(time * 53) * 0.12;
  cam.position.set(view.x + sx, view.y + sin(PITCH) * d + sy, 1.3 + cos(PITCH) * d);
  cam.lookAt(view.x + sx, view.y + sy, 1.3);
  cam.updateMatrixWorld();
  sun.position.set(view.x - 6.5, 15, 13.5);
  sun.target.position.set(view.x, 3.2, 0.5);
}
let pr = 1, prCap = 9; // prCap drops only when that really makes frames faster
function resize() {
  view.w = window.innerWidth;
  view.h = window.innerHeight;
  pr = min(window.devicePixelRatio || 1, 2, sqrt(4.3e6 / (view.w * view.h)), prCap);
  gl.setPixelRatio(pr);
  gl.setSize(view.w, view.h);
  cam.aspect = view.w / view.h;
  cam.updateProjectionMatrix();
}
const ray = new Raycaster(), ndc = new Vector2(), plane = new Plane(new Vector3(0, 0, 1), 0), hitV = new Vector3(), scr = new Vector3();
function worldAt(x, y, z) {
  ndc.set((x / view.w) * 2 - 1, 1 - (y / view.h) * 2);
  ray.setFromCamera(ndc, cam);
  plane.constant = -z;
  return ray.ray.intersectPlane(plane, hitV) || hitV;
}
function toScreen(x, y, z) {
  scr.set(x, y, z).project(cam);
  return scr.set((scr.x * 0.5 + 0.5) * view.w, (0.5 - scr.y * 0.5) * view.h, 0);
}
const upx = () => min(view.h / 10.1, view.w / 14.2); // pixels per world unit, near enough
const pan = (x) => clamp((x - view.x) / 7, -1, 1);

/* ================= state ================= */
let time = 0, phase = 'door', phaseT = 0;
const G = {
  trip: 0, fill: 0, cap: 8, order: [], first: null, last: null, air: 0, combo: 0, comboT: 0,
  splits: 0, stretches: 0, bigs: 0, lifts: 0, chords: 0, bursts2: 0, helped: 0, duoT: 99, idle: 0, noHold: 9, showerT: 0,
};
const goods = [], pairs = [], friends = [];
const ptr = new Map();
const setPhase = (p) => { phase = p; phaseT = 0; G.idle = 0; hideMits(); };
const duo = () => G.duoT < 16;

/* ================= goods ================= */
class Good {
  constructor(name, kind = 'whole') {
    this.name = name;
    this.half = kind === 'half';
    this.big = kind === 'big';
    this.def = this.big ? BIGS[name] : ITEMS[name];
    this.mesh = new Mesh(this.big ? bigGeo(name) : itemGeo(name, this.half), clay);
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.sq = new Spring(0, 300, 13);
    this.size = 1;
    this.state = 'shelf';
    this.age = 0;
    this.ptr = null;
    scene.add(this.mesh);
    goods.push(this);
  }
  get weight() { return this.big ? 3 : this.half ? 0.6 : 1; }
  body() {
    if (!this.b) {
      const sph = this.big ? [[0, 0, 0, 0.95]] : this.def.sph;
      this.b = W.add({ sph, s: this.half ? 0.78 : 1, mass: this.big ? 5 : 0 });
      this.b.good = this;
      const m = this.mesh;
      Object.assign(this.b, { x: m.position.x, y: m.position.y, z: m.position.z, qx: m.quaternion.x, qy: m.quaternion.y, qz: m.quaternion.z, qw: m.quaternion.w });
      W.place(this.b);
    }
    return this.b;
  }
  drop() {
    if (this.b) W.remove(this.b);
    this.b = null;
  }
  kill() {
    this.drop();
    this.mesh.removeFromParent();
    const i = goods.indexOf(this);
    if (i >= 0) goods.splice(i, 1);
  }
  glow(on) { this.mesh.material = on ? hot : this.sparkle ? shine : clay; }
}

/* ---------- shelf slots ---------- */
const slots = SLOTS.map((s) => ({ ...s, name: null, front: null, stock: [], wait: 0 }));
const pose = (m, d) => m.rotation.set(d.tilt || 0, d.turn || 0, d.lean || 0);
function stockShelf(first) {
  let set;
  if (first) set = ['berry', 'donut', 'apple', 'cake', 'banana', 'milk', 'carrot', 'bread', 'orange', 'onigiri'];
  else {
    // Every kind of friend stays possible: at least one good per family.
    const fam = {};
    for (const n of shuffle([...NAMES])) (fam[ITEMS[n].kin] ||= []).push(n);
    const must = Object.values(fam).map((a) => a.pop());
    set = shuffle([...must, ...shuffle(Object.values(fam).flat()).slice(0, 10 - must.length)]);
  }
  slots.forEach((s, i) => {
    if (s.front) { s.front.kill(); s.front = null; }
    s.stock.forEach((m) => m.removeFromParent());
    s.name = set[i];
    const d = ITEMS[s.name];
    s.stock = [-0.52, 0.52].map((dx) => {
      const m = new Mesh(itemGeo(s.name, false), clay);
      m.position.set(s.x + dx, s.y + d.bot, -0.42);
      pose(m, d);
      m.castShadow = m.receiveShadow = true;
      m.scale.setScalar(0.92);
      scene.add(m);
      return m;
    });
    refill(s, first ? 0 : 0.2 + i * 0.05);
  });
}
function refill(s, delay = 0) {
  const g = new Good(s.name), d = g.def;
  g.slot = s;
  s.front = g;
  g.home = V(s.x, s.y + d.bot, s.z);
  g.mesh.position.set(s.x, s.y + d.bot, -0.4);
  pose(g.mesh, d);
  g.ready = false;
  g.size = 0.01;
  tween(0.34, (k) => { g.size = mix(0.4, 1, k); if (g.state === 'shelf') g.mesh.position.z = mix(-0.4, s.z, min(1, k)); }, { delay, ease: outBack, done: () => (g.ready = true) });
}
function leaveSlot(g) {
  if (g.slot) { g.slot.front = null; g.slot.wait = 0.45; g.slot = null; }
}

/* ---------- picking, tossing, holding ---------- */
function pickUp(g, p) {
  g.state = 'held';
  g.ptr = p;
  g.heldT = 0;
  g.moved = !g.slot;
  g.glow(true);
  g.sq.v -= 5;
  p.kind = 'item';
  p.obj = g;
  const b = g.body();
  b.held = true;
  b.ghost = false;
  b.vx = b.vy = b.vz = 0;
  S.pickup(g.def.note, pan(b.x));
}
function toss(g) {
  // The tap: a high, slow arc from the shelf into the aisle. About 1.2 s to catch it.
  const b = g.body(), T = 1.22, gs = 0.62, gy = W.g * gs;
  leaveSlot(g);
  g.state = 'free';
  g.ptr = null;
  g.glow(false);
  b.held = false;
  b.air = true;
  b.gs = gs;
  b.out = b.z - b.R > 1.5;
  b.vx = clamp(-b.x * 0.06 + rnd(-0.35, 0.35), -0.8, 0.8);
  b.vz = (LANE - b.z) / T;
  b.vy = (1.9 - b.y - 0.5 * gy * T * T) / T;
  b.wx = rnd(-3, 3); b.wy = rnd(-2, 2); b.wz = rnd(-3.4, 3.4);
  S.toss(pan(b.x));
}
function letGo(g, p, cancelled) {
  if (g.state !== 'held') return;
  if (g.slot && !g.moved) { toss(g); return; }
  const b = g.b;
  leaveSlot(g);
  g.state = 'free';
  g.ptr = null;
  g.glow(false);
  b.held = false;
  b.air = true;
  b.out = true;
  b.gs = 0.8;
  const v = hypot(b.vx, b.vy) || 1, c = min(1, 8 / v) * (cancelled ? 0.2 : 0.75);
  b.vx *= c; b.vy *= c; b.vz = 0;
  b.wz = -b.vx * 0.7;
  S.toss(pan(b.x));
}
const HOLD_Z = 2.75;
function carry(g, dt) {
  const b = g.b, p = g.ptr;
  g.heldT += dt;
  if (!g.moved && hypot(p.x - p.sx, p.y - p.sy) > 15) { g.moved = true; leaveSlot(g); }
  let tx, ty, tz;
  if (g.moved) {
    const w = worldAt(p.x, p.y, HOLD_Z);
    tx = clamp(w.x, -6, 6); ty = clamp(w.y + 0.28, 0.55, 8.6); tz = HOLD_Z;
    // Keep it out of the pile: over the basket it hovers above the goods.
    if (abs(tx - W.bk.x) < BK.hw + W.bk.d + 0.3 && ty < BK.rim + 0.75) ty = BK.rim + 0.75;
  } else { tx = g.home.x; ty = g.home.y + 0.12; tz = g.home.z + 0.55; }
  const k = min(26, 0.9 / dt);
  b.vx = (tx - b.x) * k; b.vy = (ty - b.y) * k; b.vz = (tz - b.z) * k;
  const v = hypot(b.vx, b.vy, b.vz);
  if (v > 60) { b.vx *= 60 / v; b.vy *= 60 / v; b.vz *= 60 / v; }
  // Turn upright, lean into the motion.
  qa.setFromEuler(eu.set((g.def.tilt || 0) * 0.5, g.half ? 0.2 : (g.def.turn || 0) * 0.7, clamp(-b.vx * 0.03, -0.5, 0.5) + (g.def.lean || 0) * 0.4));
  qb.set(b.qx, b.qy, b.qz, b.qw).slerp(qa, 1 - Math.exp(-11 * dt));
  b.qx = qb.x; b.qy = qb.y; b.qz = qb.z; b.qw = qb.w;
  b.wx = b.wy = b.wz = 0;
}
const qa = new Quaternion(), qb = new Quaternion(), eu = new Euler();

/* ---------- two hands on one thing: half each ---------- */
const strandMat = (c) => new MeshLambertMaterial({ color: c, emissive: c.clone().multiplyScalar(0.3) });
const strandGeo = () => new CylinderGeometry(1, 1, 1, 14, 12, true).rotateZ(PI / 2);
function startPair(g, a, b) {
  g.state = 'pair';
  leaveSlot(g);
  g.moved = true;
  g.ptr = null;
  g.glow(true);
  g.b.held = true;
  a.kind = b.kind = 'pair';
  const wa = worldAt(a.x, a.y, HOLD_Z).clone(), wb = worldAt(b.x, b.y, HOLD_Z).clone();
  const q = { g, a, b, d0: max(0.25, wa.distanceTo(wb)), k: 0, halves: null, strand: null, id: ++pairId };
  a.obj = b.obj = q;
  pairs.push(q);
  g.sq.v += 6;
  S.wobble(pan(g.b.x));
}
let pairId = 0;
const SPLIT = 2.1;
function runPair(q, dt) {
  const { g, a, b } = q;
  const pa = worldAt(a.x, a.y, HOLD_Z).clone(), pb = worldAt(b.x, b.y, HOLD_Z).clone();
  pa.y += 0.2; pb.y += 0.2;
  const dir = pb.clone().sub(pa), dist = max(0.001, dir.length());
  dir.divideScalar(dist);
  const ext = max(0, dist - q.d0);
  q.k = clamp(ext / SPLIT);
  const mid = pa.clone().add(pb).multiplyScalar(0.5), body = g.b;
  body.vx = (mid.x - body.x) * 20; body.vy = (max(0.6, mid.y) - body.y) * 20; body.vz = (HOLD_Z - body.z) * 20;
  if (q.k > 0.05 && !q.halves) {
    q.halves = [0, 1].map(() => {
      const m = new Mesh(g.big ? bigGeo(g.name) : itemGeo(g.name, true), hot);
      m.castShadow = true;
      scene.add(m);
      return m;
    });
    const col = new Color(g.def.col).lerp(new Color(0xfff4dc), 0.8);
    q.strand = new Mesh(strandGeo(), strandMat(col));
    q.base = q.strand.geometry.attributes.position.array.slice();
    scene.add(q.strand);
  }
  if (q.halves) {
    const on = q.k > 0.03;
    g.mesh.visible = !on;
    q.strand.visible = on;
    const off = 0.24 + ext * 0.56, shake = q.k * 0.05;
    q.halves.forEach((m, i) => {
      const s = i ? 1 : -1;
      m.visible = on;
      m.position.set(body.x + dir.x * off * s + rnd(-shake, shake), body.y + dir.y * off * s + rnd(-shake, shake), HOLD_Z);
      m.rotation.set(0, 0.12 * s, dir.x * -0.25 * s * q.k);
      m.scale.set(1 + 0.12 * q.k, 1 - 0.08 * q.k, 1);
    });
    const A = q.strand.geometry.attributes.position, arr = A.array, L = off * 2;
    for (let i = 0; i < arr.length; i += 3) {
      const u = q.base[i] * 2, r = mix(0.44, 0.4, q.k) * (1 - 0.72 * sqrt(q.k) * (1 - u * u * u * u));
      arr[i] = q.base[i] * L; arr[i + 1] = q.base[i + 1] * r + sin(u * 5 + time * 30) * 0.025 * q.k; arr[i + 2] = q.base[i + 2] * r * 0.6;
    }
    A.needsUpdate = true;
    q.strand.geometry.computeVertexNormals();
    // Soft dough that comes out from behind the two cut faces.
    q.strand.position.set(body.x, body.y, HOLD_Z - 0.3);
    q.strand.rotation.z = atan2(dir.y, dir.x);
    if (on) S.stretch(q.k, q.id, pan(body.x));
  }
  if (q.k >= 1) splitPair(q, dir);
}
function endPair(q, keep) {
  const i = pairs.indexOf(q);
  if (i >= 0) pairs.splice(i, 1);
  if (q.halves) q.halves.forEach((m) => m.removeFromParent());
  if (q.strand) { q.strand.removeFromParent(); q.strand.geometry.dispose(); q.strand.material.dispose(); }
  q.g.mesh.visible = true;
  if (keep) {
    // One hand let go: it snaps back whole into the other hand.
    q.g.state = 'free';
    pickUp(q.g, keep);
    q.g.moved = true;
    q.g.sq.v += 9 * (0.3 + q.k);
    S.boing(pan(q.g.b.x));
  }
}
function splitPair(q, dir) {
  const { g, a, b } = q, x = g.b.x, y = g.b.y;
  endPair(q);
  [a, b].forEach((p, i) => {
    const s = i ? 1 : -1, h = new Good(g.name, 'half');
    h.mesh.position.set(x + dir.x * s * 0.95, y + dir.y * s * 0.95, HOLD_Z);
    h.state = 'free';
    h.moved = true;
    if (ptr.has(p.id)) { pickUp(h, p); h.moved = true; } else { const bb = h.body(); bb.vx = s * 2; bb.vy = 4; }
    h.sq.v += 10;
  });
  g.kill();
  G.splits++;
  S.split(pan(x));
  fx.stars(x, y, HOLD_Z, 10, 0, 5.5);
  fx.hearts(x, y, HOLD_Z, 6);
  fx.halo(x, y, HOLD_Z + 0.5, 0xffffff, 0.5, 3, 0.4);
  view.shake = 0.5;
  puppy.cheer(1.2);
  friends.forEach((f) => f.c.cheer(1));
}

/* ================= basket ================= */
const hold = []; // pointers on the basket, at most two
const stretch = new Spring(0, 170, 11);
const bump = new Spring(0, 260, 11); // vertical squash
let stretchHeld = 0;
function grabBasket(p) {
  if (hold.length >= 2) { p.kind = 'none'; return; }
  p.kind = 'basket';
  const w = worldAt(p.x, p.y, LANE + 1);
  p.wx = w.x;
  p.off = W.bk.x - w.x;
  hold.push(p);
  if (hold.length === 2) {
    const [a, b] = hold;
    a.wx = worldAt(a.x, a.y, LANE + 1).x;
    G.sep0 = abs(a.wx - b.wx);
    G.str0 = W.bk.d;
    G.mid0 = W.bk.x - (a.wx + b.wx) / 2;
    S.boing(pan(W.bk.x));
  }
  bump.v -= 1.6;
  S.touch(pan(W.bk.x));
}
function dropBasket(p) {
  const i = hold.indexOf(p);
  if (i < 0) return;
  hold.splice(i, 1);
  if (hold.length) {
    const q = hold[0];
    q.off = W.bk.x - worldAt(q.x, q.y, LANE + 1).x;
    if (W.bk.d > 0.35) {
      // Snap back: everything inside hops.
      S.boing(pan(W.bk.x));
      kickPile(1.2 + W.bk.d * 1.6);
    }
  } else if (W.bk.d > 0.35) { S.boing(pan(W.bk.x)); kickPile(1 + W.bk.d * 1.4); }
  stretchHeld = 0;
}
const inBasket = () => goods.filter((g) => g.state === 'in');
function kickPile(v) {
  for (const g of goods) if (g.b && g.b.inB) { g.b.vy += v * rnd(0.6, 1.2); g.b.wx += rnd(-2, 2); g.b.wz += rnd(-2, 2); }
  bump.v -= v * 0.7;
}
function runBasket(dt) {
  const bk = W.bk, hasBig = goods.some((g) => g.big && (g.state === 'in' || g.state === 'lift'));
  // The more it holds, the wider it grows: an overflowing pile stays in.
  let tx = bk.x, ts = max(hasBig ? 0.92 : 0, clamp((G.order.length + (hasBig ? 3 : 0) - 10) * 0.13, 0, 1.7)), k = 0, vmax = 30;
  if (hold.length === 2) {
    const [a, b] = hold;
    const wa = worldAt(a.x, a.y, LANE + 1).x, wb = worldAt(b.x, b.y, LANE + 1).x;
    ts = clamp(G.str0 + (abs(wa - wb) - G.sep0) / 2, ts, 2.5);
    tx = (wa + wb) / 2 + G.mid0;
    k = 20;
    G.noHold = 0;
    if (bk.d > 0.25) S.stretch(clamp(bk.d / 2.4), 'b', pan(bk.x));
    if (bk.d > 0.8) stretchHeld += dt; else stretchHeld = 0;
    if (stretchHeld > 0.22) onStretch();
  } else if (hold.length === 1) {
    const p = hold[0];
    tx = worldAt(p.x, p.y, LANE + 1).x + p.off;
    k = 20;
    G.noHold = 0;
  } else if (hint.push) {
    tx = hint.pushX; k = 6; vmax = 7; // the sky-blue mitten shows how
  } else {
    G.noHold += dt;
    const t = dogTarget(dt);
    if (t !== null) { tx = t; k = 7; vmax = duo() ? 2.6 : 5.2; }
  }
  const lim = 4.3 - bk.d;
  tx = clamp(tx, -lim, lim);
  let v = clamp((tx - bk.x) * k, -vmax, vmax);
  if (hold.length === 0) v = damp(bk.vx, v, 9, dt);
  const cap = 230 * dt;
  v = clamp(v, bk.vx - cap, bk.vx + cap);
  bk.ax = (v - bk.vx) / dt;
  bk.vx = v;
  stretch.to = ts;
  const d0 = stretch.x;
  stretch.step(dt);
  if (stretch.x < -0.12) { stretch.x = -0.12; stretch.v *= -0.4; }
  bk.d = d0;
  bk.vd = (stretch.x - d0) / dt;
}
function afterBasket(dt) {
  const bk = W.bk;
  bk.x += bk.vx * dt; // bodies were carried along inside W.step
  const q = bump.step(dt);
  basket.setStretch(max(-0.12, bk.d));
  basket.g.position.set(bk.x, 0, LANE);
  basket.g.scale.set(1 - q * 0.25, 1 + q * 0.6, 1 - q * 0.25);
  basket.g.rotation.z = clamp(-bk.vx * 0.006, -0.12, 0.12);
  for (const w of basket.wheels) w.rotation.z = -bk.x / 0.25;
}
let popCount = 0;
function enter(g) {
  const b = g.b, bk = W.bk;
  b.inB = true;
  b.vx = (b.vx - bk.vx) * 0.35;
  b.vz *= 0.3;
  b.gs = 1;
  g.state = 'in';
  G.fill += g.weight;
  const nm = g.big ? g.def.mini : g.name;
  if (!G.first) G.first = nm;
  G.last = nm;
  G.order.push(g);
  showHat();
  const caught = b.air && !g.scooped;
  if (caught && hold.length) {
    G.combo++;
    G.comboT = 3.2;
    G.air++;
    g.sparkle = true;
    g.glow(false);
    S.catch(G.combo, pan(b.x));
    fx.stars(b.x, BK.rim + 0.9, LANE + 0.8, 5 + min(8, G.combo), 0, 3.6 + min(3, G.combo * 0.4));
    if (G.combo % 3 === 0) { friends.forEach((f) => f.c.cheer(1)); puppy.cheer(1.4); S.yip(pan(puppy.root.position.x)); fx.hearts(b.x, BK.rim + 0.8, LANE + 0.8, 4); }
  } else {
    S.scoop(pan(b.x));
    fx.stars(b.x, BK.rim + 0.7, LANE + 0.8, 3, 0xffffff, 2.6);
  }
  b.air = false;
  bump.v -= g.big ? 5 : 1.9;
  if (g.big) { G.bigs++; bigIn(W.bk.x); }
  if (G.fill >= G.cap && phase === 'shop') basketFull();
}
function hopIn(g) {
  // Scooped up from the floor: a cheerful little jump over the rim.
  const b = g.b, x0 = b.x - W.bk.x, y0 = b.y, z0 = b.z, ox = rnd(-0.55, 0.55) * (BK.hw + W.bk.d * 0.8);
  g.state = 'hop';
  g.scooped = true;
  b.ghost = true;
  g.sq.v += 6;
  tween(0.46, (k) => {
    if (!g.b) return;
    b.x = W.bk.x + mix(x0, ox, k);
    b.z = mix(z0, LANE + rnd(-0.01, 0.01), k);
    b.y = mix(y0, BK.rim + 1.05, k) + sin(k * PI) * 0.9;
    W.spin(b, 0.1, 0, 0.16);
    W.place(b);
  }, { done: () => { if (!g.b || phase === 'door') return; b.ghost = false; b.vx = W.bk.vx; b.vy = -1.5; b.vz = 0; enter(g); } });
}
function checkGoods(dt) {
  const bk = W.bk, hw = BK.hw + bk.d;
  let loose = 0;
  for (const g of [...goods]) {
    g.age += dt;
    const b = g.b;
    if (!b || g.state !== 'free' || b.held) continue;
    const dx = abs(b.x - bk.x);
    if (b.vy < 1.2 && b.y < BK.rim + 1.25 && b.y > BK.rim - 0.15 && dx < hw + 0.32 && abs(b.z - LANE) < BK.hd + 0.42) { enter(g); continue; }
    // A falling thing near the basket leans towards it, so a small hand can catch.
    if (b.air && b.vy < 0 && b.y > BK.rim && dx < hw + 1.15) { b.vx += sign(bk.x - b.x) * 9 * dt; b.vz += (LANE - b.z) * 5 * dt; }
    if (!b.air || b.y < BK.rim - 0.15) {
      loose++;
      if (dx < hw + b.R * 0.55 + 0.1 && b.y < BK.rim && b.out) hopIn(g);
    }
  }
  if (loose > 7) { const o = goods.filter((g) => g.state === 'free' && g.b && !g.b.air).sort((a, b) => b.age - a.age)[0]; if (o) hopIn(o); }
}

/* ================= puppy: the second pair of hands when you are alone ================= */
// The puppy wears whatever there is most of in the basket right now. That is
// also the hat the souvenir will wear, so the rule can be seen before the checkout.
const dogHat = new Mesh(itemGeo('berry', false), clay);
dogHat.castShadow = true;
dogHat.visible = false;
puppy.head.add(dogHat);
const hatSq = new Spring(1, 260, 9);
let hatName = null;
function showHat() {
  const c = {};
  let best = null;
  for (const g of G.order) { const n = g.big ? g.def.mini : g.name; c[n] = (c[n] || 0) + (g.big ? 1.5 : 1); }
  for (const n in c) if (!best || c[n] > c[best] || (c[n] === c[best] && n === hatName)) best = n;
  if (best === hatName) return;
  hatName = best;
  dogHat.visible = !!best;
  if (!best) return;
  const d = ITEMS[best];
  dogHat.geometry = itemGeo(best, false);
  dogHat.position.set(0, 0.73 + d.bot * 0.56, 0);
  dogHat.rotation.set(-0.08, (d.turn || 0) * 0.6, 0.1);
  hatSq.x = 0.2;
  fx.stars(puppy.root.position.x, puppy.root.position.y + 1.7, puppy.root.position.z + 0.5, 5, 0xffffff, 2.4);
}
let dogSide = -1, dogX = -3;
function dogTarget() {
  if (phase !== 'shop' || G.noHold < 0.7) return null;
  let best = null, bs = 1e9;
  for (const g of goods) {
    if (g.state !== 'free' || !g.b) continue;
    const b = g.b;
    if (b.air) { const s = b.y - 20 + abs(b.x - W.bk.x) * 0.3; if (s < bs) { bs = s; best = b.x + b.vx * 0.3; } }
    else { const s = abs(b.x - W.bk.x); if (s < bs) { bs = s; best = b.x; } }
  }
  return best;
}
function runDog(dt) {
  dogHat.scale.setScalar(0.56 * max(0.05, hatSq.step(dt)));
  const c = puppy, r = c.root, bk = W.bk;
  if (c.busy) { c.update(dt); return; }
  if (phase === 'shop' || phase === 'full') {
    const pushing = hold.length === 0 && abs(bk.vx) > 0.35;
    if (abs(bk.vx) > 0.6) dogSide = -sign(bk.vx);
    let side = dogSide;
    if (bk.x + side * 3.4 < -6.2) side = 1;
    if (bk.x + side * 3.4 > 6.2) side = -1;
    const gap = BK.hw + bk.d + (pushing ? 0.72 : 1.15);
    const want = clamp(bk.x + side * gap, -6.3, 6.3);
    const d = want - dogX;
    const sp = clamp(d * 7, -11, 11);
    dogX += sp * dt;
    c.walk = damp(c.walk, min(1, abs(sp) / 2.2), 12, dt);
    const face = pushing ? -side * 1.25 : abs(sp) > 1 ? sign(sp) * 1.2 : -side * 0.5;
    r.rotation.y = damp(r.rotation.y, face, 9, dt);
    r.position.set(dogX, 0, LANE + 1.0);
    c.look = clamp((bk.x - dogX) * 0.05, -0.3, 0.3);
  }
  c.update(dt);
}

/* ================= big one on top of the shelf ================= */
let big = null;
function setBig() {
  if (big && big.g.state === 'top') big.g.kill();
  const name = Object.keys(BIGS)[G.trip % 3], g = new Good(name, 'big');
  g.state = 'top';
  g.mesh.position.set(0, TOP_Y + (name === 'cake' ? 0.95 : 0.97), 0.25);
  if (name === 'donut') g.mesh.rotation.x = -0.12;
  big = { g, gave: false, wob: new Spring(0, 90, 4), hands: [], lifts: 0 };
  g.size = 0.01;
  tween(0.6, (k) => (g.size = k * 0.94), { ease: outBack, delay: 0.3 });
}
function pokeBig() {
  big.wob.v += rnd(1.6, 2.2) * (Math.random() < 0.5 ? -1 : 1);
  S.wobble(0);
  G.wantLift = 1;
  if (!big.gave && big.g.state === 'top') {
    // Alone you still get something: a small one shakes loose.
    big.gave = true;
    after(0.35, () => { if (phase === 'shop') spawnFrom(big.g.def.mini, big.g.mesh.position, 0); });
  }
}
// Too big for one: it only wobbles. With a hand from each of you it lifts off,
// tilts with whoever is higher, and drops the moment one lets go.
const bigFree = () => big && (big.g.state === 'top' || big.g.state === 'free' || big.g.state === 'lift');
function grabBig(p) {
  p.used = true;
  const h = big.hands;
  if (h.length >= 2) return;
  p.kind = 'big';
  h.push(p);
  if (h.length === 1) { pokeBig(); if (big.g.b) big.g.b.vx += (big.g.b.x > worldAt(p.x, p.y, HOLD_Z).x ? 1 : -1) * 1.6; return; }
  const g = big.g, a = worldAt(h[0].x, h[0].y, HOLD_Z).clone(), b = worldAt(h[1].x, h[1].y, HOLD_Z).clone();
  if (g.state === 'top') g.mesh.rotation.z = 0;
  const body = g.body();
  body.held = true;
  body.out = true;
  body.vx = body.vy = body.vz = 0;
  g.state = 'lift';
  big.off = V(g.mesh.position.x - (a.x + b.x) / 2, g.mesh.position.y - (a.y + b.y) / 2, 0);
  big.lifts++;
  G.lifts++;
  hideMits();
  S.boing(pan(body.x));
  friends.forEach((f) => f.c.cheer(2));
  puppy.cheer(2);
  fx.stars(body.x, body.y, HOLD_Z + 0.6, 8);
}
function carryBig(dt) {
  const { g, hands: [p, q], off } = big, b = g.b;
  const a = worldAt(p.x, p.y, HOLD_Z).clone(), c = worldAt(q.x, q.y, HOLD_Z).clone();
  off.multiplyScalar(Math.exp(-4 * dt));
  const tx = clamp((a.x + c.x) / 2 + off.x, -5.4, 5.4);
  let ty = clamp((a.y + c.y) / 2 + off.y + 0.15, 1.0, 8);
  if (abs(tx - W.bk.x) < BK.hw + W.bk.d + 0.4) ty = max(ty, BK.rim + 1.25);
  // Heavy: it follows a little late.
  b.vx = clamp((tx - b.x) * 11, -20, 20); b.vy = clamp((ty - b.y) * 11, -20, 20); b.vz = (HOLD_Z - b.z) * 9;
  const lean = a.x < c.x ? atan2(c.y - a.y, max(0.6, c.x - a.x)) : atan2(a.y - c.y, max(0.6, a.x - c.x));
  qa.setFromEuler(eu.set(0, 0, clamp(lean, -0.9, 0.9) + sin(time * 9) * 0.03));
  qb.set(b.qx, b.qy, b.qz, b.qw).slerp(qa, 1 - Math.exp(-9 * dt));
  b.qx = qb.x; b.qy = qb.y; b.qz = qb.z; b.qw = qb.w;
  b.wx = b.wy = b.wz = 0;
}
function leaveBig(p) {
  const i = big.hands.indexOf(p);
  if (i < 0) return;
  big.hands.splice(i, 1);
  const g = big.g;
  if (g.state !== 'lift') return;
  const b = g.b;
  g.state = 'free';
  b.held = false;
  b.air = true;
  b.gs = 1;
  b.vx = clamp(b.vx, -6, 6); b.vy = clamp(b.vy, -4, 5); b.vz = 0;
  // Dropped towards the hand that is still holding on.
  b.wz = i === 0 ? -2 : 2;
  big.hands.length = 0;
  S.toss(pan(b.x));
}
function bigIn(x) {
  stretch.v += 5;
  kickPile(4.2);
  view.shake = 1.4;
  S.bigLand();
  fx.dust(x - 1.6, 0.1, LANE + 1, 8, 1.8);
  fx.dust(x + 1.6, 0.1, LANE + 1, 8, 1.8);
  fx.stars(x, BK.rim + 1.2, LANE + 1, 14, 0, 7);
  fx.hearts(x, BK.rim + 1.4, LANE + 1, 6);
  friends.forEach((f) => f.c.cheer(2));
  puppy.cheer(2);
  for (const q of goods) if (q.state === 'free' && q.b && !q.b.held) { q.b.vy += rnd(3, 5); q.b.vx += rnd(-1.5, 1.5); }
}
function spawnFrom(name, at, x) {
  const g = new Good(name), b0 = g.mesh.position;
  b0.set(at.x, at.y, 1.75);
  g.state = 'free';
  const b = g.body();
  b.out = true;
  b.air = true;
  b.gs = 0.6;
  const T = 1.25, gy = W.g * b.gs;
  b.vx = (x === undefined ? 0 : clamp(x - at.x, -5, 5)) / T;
  b.vz = (LANE - 1.75) / T;
  b.vy = (1.9 - at.y - 0.5 * gy * T * T) / T;
  b.wz = rnd(-4, 4);
  b.wx = rnd(-3, 3);
  g.size = 0.3;
  tween(0.25, (k) => (g.size = mix(0.3, 1, k)));
  S.toss(pan(at.x));
  return g;
}
function onStretch() {
  if (phase !== 'shop') return;
  if (stretchHeld < 90) { stretchHeld = 100; G.stretches++; hideMits(); }
  if (big && big.g.state === 'top') bigJump();
  else if (big && big.g.state === 'free') hopIn(big.g);
  if (time - G.showerT > 7 && friends.length) {
    G.showerT = time;
    friends.forEach((f, i) => after(0.25 + i * 0.13, () => { if (phase === 'shop') friendToss(f, true); }));
  }
}
function bigJump() {
  const g = big.g, m = g.mesh, x0 = m.position.x, y0 = m.position.y, z0 = m.position.z;
  g.state = 'fly';
  big.hands.length = 0;
  friends.forEach((f) => f.c.cheer(2));
  puppy.cheer(2);
  S.roll();
  tween(0.3, (k) => (g.sq.x = -0.22 * sin(k * PI)));
  tween(1.0, (k) => {
    m.position.set(mix(x0, W.bk.x, smooth(k)), mix(y0, BK.rim + 1.0, k * k) + sin(min(1, k * 1.25) * PI) * 0.7, mix(z0, LANE, smooth(min(1, k * 1.4))));
    m.rotation.z = k * TAU * (big.g.name === 'cake' ? 1 : -1) * smooth(k);
  }, {
    delay: 0.28,
    done: () => {
      m.rotation.set(0, 0, 0);
      const b = g.body();
      b.out = true;
      b.air = true;
      b.vy = -5;
      enter(g);
    },
  });
}

/* ================= friends on the shelf ================= */
const spot = (i) => { const s = i % 2 ? 1 : -1, n = floor(i / 2); return V(s * (1.72 + n * 1.02), TOP_Y + 0.1, 0.5 + (n % 2) * 0.15); };
const KEY = 'o05-friends', FS = 0.8;
const save = (more = []) => { try { localStorage.setItem(KEY, JSON.stringify([...friends.map((f) => f.d), ...more].slice(-10))); } catch (e) { /* private mode */ } };
function addFriend(d, c) {
  c = c || new Critter(d.kin, FS).dress(d.hat, d.hold, d.gem);
  const f = { d, c, cool: 0 };
  friends.push(f);
  scene.add(c.root);
  return f;
}
function seatFriends() {
  friends.forEach((f, i) => { f.c.root.position.copy(spot(i)); f.c.root.rotation.set(0, 0, 0); f.c.root.scale.setScalar(FS); });
}
function friendToss(f, quiet) {
  f.cool = 2.6;
  f.c.cheer(1);
  f.c.hop(1.2);
  if (!quiet) S.friend(friends.indexOf(f), pan(f.c.root.position.x));
  const p = f.c.root.position;
  tween(0.35, (k) => (f.c.in.position.y = sin(k * PI) * 0.7), { done: () => (f.c.in.position.y = 0) });
  spawnFrom(f.d.hat, V(p.x, p.y + 1.1, p.z), quiet ? W.bk.x + rnd(-1.5, 1.5) : p.x * 0.75 + rnd(-0.6, 0.6));
}

/* ================= full basket -> checkout ================= */
let belts = [];
function basketFull() {
  setPhase('full');
  S.full();
  fx.confetti(W.bk.x, BK.rim + 1.4, LANE + 0.6, 34, 5);
  puppy.cheer(2);
  friends.forEach((f) => f.c.cheer(2));
  // Nothing is left behind: loose things on the floor jump in as well.
  releaseAll();
  after(0.25, () => goods.filter((g) => g.state === 'free').forEach((g, i) => after(i * 0.06, () => {
    if (g.state !== 'free' || !g.b) return;
    if (G.order.length < 21) hopIn(g);
    else { fx.stars(g.b.x, g.b.y, g.b.z, 5); g.kill(); }
  })));
  after(1.45, travel);
}
function releaseAll() {
  for (const p of ptr.values()) letPointer(p, true);
}
function travel() {
  setPhase('go');
  for (const g of goods) if (g.state === 'free' || g.state === 'hop') { if (!g.b.inB) enter(g); }
  hold.length = 0;
  belts = G.order.slice();
  for (const g of belts) {
    syncGood(g, 0);
    g.state = 'ride';
    g.drop();
    basket.g.attach(g.mesh);
  }
  const x0 = W.bk.x, x1 = REG - 8.6;
  puppy.busy = true;
  puppy.cheer(3);
  keeper.wave = 3;
  tween(1.75, (k) => {
    const x = mix(x0, x1, k);
    W.bk.x = x;
    basket.g.position.set(x, abs(sin(k * 22)) * 0.05, LANE);
    for (const w of basket.wheels) w.rotation.z = -x / 0.25;
    puppy.root.position.set(x - BK.hw - W.bk.d - 0.72, 0, LANE + 0.6);
    puppy.root.rotation.y = 1.3;
    puppy.walk = 1;
    view.x = mix(0, REG, smooth(k * 1.02));
  }, { ease: smooth, done: pour });
}
function pour() {
  setPhase('line');
  const g0 = basket.g, x0 = g0.position.x;
  view.x = REG;
  puppy.walk = 0;
  tween(0.5, (k) => { puppy.root.position.set(mix(x0 - 2.4, REG - 2.9, k), mix(0, 0.82, k) + sin(k * PI) * 0.8, mix(LANE + 0.6, 5.0, k)); puppy.root.rotation.y = mix(1.3, 0.5, k); }, { done: () => (puppy.busy = false) });
  S.toss(-0.6);
  tween(0.75, (k) => {
    g0.position.set(mix(x0, REG, k), mix(0, 5.2, k) + sin(k * PI) * 1.6, mix(LANE, 2.3, k));
    g0.rotation.z = -PI * smooth(clamp((k - 0.35) / 0.65));
  }, { done: lineUp });
}
function lineUp() {
  // Same things stand together, so what you bought the most of is easy to see.
  const cnt = {};
  belts.forEach((g) => { const n = g.big ? g.def.mini : g.name; cnt[n] = (cnt[n] || 0) + (g.big ? 1.5 : 1); });
  G.cnt = cnt;
  const key = (g) => { const n = g.big ? g.def.mini : g.name; return -cnt[n] * 100 + ITEMS[n].note + (g.big ? -0.5 : 0); };
  const list = belts.slice().sort((a, b) => key(a) - key(b));
  const wt = (g) => (g.big ? 1.9 : 1), tot = list.reduce((s, g) => s + wt(g), 0);
  const two = tot > 10.5, rows = [[], []];
  if (two) { let acc = 0; for (const g of list) { (acc < tot / 2 ? rows[0] : rows[1]).push(g); acc += wt(g); } } else rows[0] = list;
  riser.visible = two;
  if (two) tween(0.3, (k) => { riser.position.y = mix(1.4, 2.62, k); keeper.root.position.y = mix(1.35, 2.25, k); }, { ease: outBack });
  belts = [];
  rows.forEach((row, r) => {
    const w = row.reduce((s, g) => s + wt(g), 0), gap = min(1.36, 12.3 / max(1, w));
    let x = REG - (w * gap) / 2;
    row.forEach((g) => {
      x += (wt(g) * gap) / 2;
      const bot = g.big ? (g.name === 'cake' ? 0.95 : 1.0) : g.def.bot;
      g.size = g.big ? 0.95 : min(1, gap / 1.12);
      g.to = V(x, (two && r === 1 ? 3.14 : 2.1) + bot * g.size, two ? (r ? 1.62 : 3.0) : 2.5);
      x += (wt(g) * gap) / 2;
      belts.push(g);
    });
  });
  basket.g.updateMatrixWorld(true);
  belts.forEach((g, i) => {
    scene.attach(g.mesh);
    g.mesh.scale.setScalar(1);
    g.state = 'line';
    const p0 = g.mesh.position.clone(), q0 = g.mesh.quaternion.clone(), q1 = new Quaternion().setFromEuler(eu.set(g.big ? 0 : g.def.tilt || 0, g.half ? 0.15 : g.big ? 0 : (g.def.turn || 0) * 0.8, g.big ? 0 : (g.def.lean || 0) * 0.5));
    const up = V(rnd(-3, 3), rnd(0.8, 2), 0);
    tween(0.62, (k, t) => {
      g.mesh.position.lerpVectors(p0, g.to, k).addScaledVector(up, sin(t * PI) * 0.8);
      g.mesh.quaternion.slerpQuaternions(q0, q1, smooth(t * 1.1));
    }, { delay: 0.08 + i * 0.055, ease: (t) => t * t * (2 - t), done: () => { g.sq.v -= 5; S.bump(3 + rnd(3), pan(g.to.x)); fx.dust(g.to.x, g.to.y - 0.5, g.to.z + 0.3, 2, 0.8); } });
  });
  fx.confetti(REG, 5.2, 2.6, 20, 5);
  const g0 = basket.g, n = belts.length;
  tween(0.6, (k) => { g0.position.y = 5.2 + k * 6; }, { delay: 0.35 + n * 0.055, ease: (t) => t * t, done: () => (g0.visible = false) });
  keeper.cheer(1.5);
  after(0.75 + n * 0.055, () => { setPhase('scan'); G.scanN = 0; G.scanT = -9; G.scanWho = null; });
  till.lamps.forEach((l) => (l.material = till.mat[0]));
}
function scan(g, p) {
  if (g.state !== 'line') return;
  g.state = 'bag';
  G.idle = 0;
  const i = G.scanN++, both = p && G.scanWho !== null && G.scanWho !== p.id && time - G.scanT < 0.26;
  G.scanWho = p ? p.id : null;
  G.scanT = time;
  if (both) { G.chords++; fx.rainbow(g.to.x, g.to.y, g.to.z + 0.8); keeper.cheer(1); puppy.cheer(0.8); }
  S.beep(i, pan(g.to.x), both);
  fx.halo(g.to.x, g.to.y, g.to.z + 0.7, both ? 0xffffff : 0xff5f93, 0.45, 1.6, 0.4);
  fx.stars(g.to.x, g.to.y, g.to.z + 0.4, both ? 9 : 4, both ? 0 : 0xffe35c, 3.4);
  keeper.nod.v += 4.5;
  g.glow(true);
  const lit = floor((G.scanN / belts.length) * 10 + 0.001);
  till.lamps.forEach((l, j) => { if (j < lit && l.material !== till.mat[1]) l.material = till.mat[1]; });
  // Into the nearer bag: one for each of you.
  const side = p ? (p.x > view.w / 2 ? 1 : 0) : g.to.x > REG ? 1 : 0, bag = bags[side], n = bag.in.length;
  bag.in.push(g);
  g.bag = bag;
  const a = g.mesh.position.clone(), z = V(bag.position.x + ((n * 0.618) % 1 - 0.5) * 1.15, bag.position.y + 1.62 + min(n, 7) * 0.09, bag.position.z + ((n * 0.382) % 1 - 0.5) * 0.5);
  const spin = rnd(-1, 1) * 2.4, r0 = g.mesh.rotation.z, s0 = g.size, s1 = g.big ? 0.8 : 0.86;
  tween(0.13, (k) => (g.mesh.position.y = a.y + k * 0.35));
  tween(0.55, (k) => {
    g.mesh.position.set(mix(a.x, z.x, k), mix(a.y + 0.35, z.y, k) + sin(k * PI) * 2.1, mix(a.z, z.z, k));
    g.mesh.rotation.z = r0 + spin * k * 0.35;
    g.size = mix(s0, s1, k);
  }, {
    delay: 0.13, done: () => {
      g.glow(false);
      bag.sq.v -= 3.4;
      S.bag(pan(bag.position.x));
      if (bag.in.length > 7) { const o = bag.in[bag.in.length - 8]; o.mesh.visible = false; }
      if (G.scanN >= belts.length && !G.paid && belts.every((q) => q.state === 'bag')) { G.paid = true; after(0.45, pay); }
    },
  });
}
function pay() {
  setPhase('pay');
  S.drawer();
  tween(0.35, (k) => (till.drawer.position.z = 0.14 + k * 1.0), { ease: outBack });
  tween(0.4, (k) => (till.drawer.position.z = 1.14 - k), { delay: 1.8 });
  for (let i = 0; i < 16; i++) fx.star.spawn({ x: REG + 4.4 + rnd(-0.6, 0.6), y: 2.9, z: 1.6, vx: rnd(-3, 2), vy: rnd(4, 8), vz: rnd(0, 2), g: -12, drag: 0.6, s: rnd(0.13, 0.2), life: rnd(0.8, 1.3), flat: true, col: 0xffd23f });
  keeper.cheer(2);
  if (riser.visible) tween(0.4, (k) => { riser.position.y = mix(2.62, 1.4, k); keeper.root.position.y = mix(2.25, 1.35, k); }, { delay: 0.2, done: () => (riser.visible = false) });
  after(0.9, ballDown);
}

/* ================= party ball ================= */
const pull = [new Spring(0, 90, 11), new Spring(0, 90, 11)];
const PB = { y: 14, vy: 0, on: false, open: 0, tilt: new Spring(0, 60, 5), solo: 0, tries: 0, done: false, ropeUp: 1 };
const GRIP = { x: 4.15, y: 4.75, z: 4.1, run: 1.7 };
function ballDown() {
  setPhase('ball');
  Object.assign(PB, { on: true, open: 0, wait: 0, solo: 0, tries: 0, done: false });
  ball.half.forEach((h) => (h.rotation.z = 0));
  tween(0.95, (k) => { PB.y = mix(12.5, 6.55, k); PB.ropeUp = 1 - k; }, { ease: outElastic });
  S.roll();
}
function runBall(dt) {
  const vis = PB.on;
  ball.g.visible = vis;
  ball.ropes.forEach((r) => (r.visible = vis && !PB.done));
  if (!vis) return;
  let held = 0;
  pull.forEach((s, i) => {
    const who = [...ptr.values()].find((p) => p.kind === 'rope' && p.obj === i);
    if (who) {
      const w = worldAt(who.x, who.y, GRIP.z);
      s.to = clamp(who.p0 + (who.wy - w.y) / GRIP.run, 0, 1.08);
      s.k = 420; s.c = 32;
      held++;
      if (s.x > 0.08) S.creak(s.x, i ? 0.6 : -0.6);
    } else if (G.dogRope === i) { s.to = 1; s.k = 120; s.c = 14; }
    else { s.to = 0; s.k = 90; s.c = 7; }
    s.step(dt);
  });
  const a = pull[0].x, b = pull[1].x;
  PB.tilt.to = PB.done ? 0 : (a - b) * 0.42;
  PB.tilt.step(dt);
  ball.g.position.set(REG, PB.y - (a + b) * 0.12, 2.6);
  ball.g.rotation.z = PB.tilt.x + sin(time * 1.4) * 0.03;
  if (!PB.done) {
    ball.half[0].rotation.z = -a * 0.2 - max(0, min(a, b)) * 0.1;
    ball.half[1].rotation.z = b * 0.2 + max(0, min(a, b)) * 0.1;
    if ((a > 0.35 || b > 0.35) && Math.random() < dt * 14) {
      const s = a > b ? -1 : 1;
      fx.conf.spawn({ x: REG + s * 0.4 + rnd(-0.3, 0.3), y: PB.y - 0.9, z: 3.2, vx: rnd(-0.6, 0.6), vy: -0.5, g: -3, drag: 1.5, s: rnd(0.1, 0.17), life: 1.8, col: pick(CANDY) });
    }
    // Both ropes down together: this is what two people came for.
    if (a > 0.62 && b > 0.62 && phase === 'ball') burst(G.dogRope === null);
    else if (phase === 'ball' && held === 0 && (PB.wait += dt) > 9) {
      // Nobody pulls: the puppy takes one rope, and in the end does the job alone.
      if (G.dogRope === null) dogToRope(1);
      if (PB.wait > 17) burst(false);
    }
    else if (held === 1 && max(a, b) > 0.5) { PB.solo += dt; if (PB.solo > 1.15 && G.dogRope === null) dogToRope(a > b ? 1 : 0); }
  }
  ball.ropes.forEach((r, i) => {
    const s = r.side, x = REG + s * GRIP.x, up = PB.ropeUp * 5, y = GRIP.y - pull[i].x * GRIP.run + up + sin(time * 2 + i) * 0.04, py = 9.0 + up;
    r.wheel.position.set(x, py, GRIP.z);
    r.wheel.rotation.z = pull[i].x * 5;
    r.grip.position.set(x, y, GRIP.z);
    r.grip.rotation.z = sin(time * 2.2 + i * 2) * 0.05;
    cordBetween(r.cord, V(x, y + 0.55, GRIP.z), V(x, py, GRIP.z));
    cordBetween(r.link, V(x, py + 0.2, GRIP.z), V(REG + s * 1.0, PB.y + 0.4, 2.6));
    const beck = G.idle > 1.2 ? max(0, sin(time * 4)) * 0.22 : 0;
    r.mt.position.y = -0.15 - beck;
    r.mt.visible = ![...ptr.values()].some((p) => p.kind === 'rope' && p.obj === i);
  });
}
function dogToRope(i) {
  G.dogRope = -1;
  G.helped++;
  const c = puppy, r = c.root, x0 = r.position.x, x1 = REG + (i ? 1 : -1) * GRIP.x;
  c.busy = true;
  c.walk = 1;
  S.yip(pan(x1));
  tween(0.55, (k) => { r.position.set(mix(x0, x1, k), 0.82 * (1 - k) + sin(k * PI) * 0.5, 5.3); r.rotation.y = sign(x1 - x0) * 1.2; }, {
    done: () => {
      tween(0.34, (k) => r.position.set(x1, k * 3.0 + sin(k * PI) * 0.7, mix(5.3, GRIP.z + 0.5, k)), {
        done: () => { G.dogRope = i; c.walk = 0.6; r.rotation.y = 0; c.hang = i; },
      });
    },
  });
}
function burst(together) {
  setPhase('gift');
  PB.done = true;
  G.together = together;
  if (together) G.bursts2++;
  S.burst(together);
  view.shake = together ? 1.6 : 0.8;
  fx.confetti(REG, PB.y, 3.2, together ? 230 : 110, together ? 10 : 7.5, 2.14);
  fx.stars(REG, PB.y, 3.4, 16, 0, 8);
  if (together) { fx.rainbow(REG, PB.y - 0.4, 4); after(0.25, () => { fx.confetti(REG - 5.5, 3, 4, 40, 9); fx.confetti(REG + 5.5, 3, 4, 40, 9); }); fx.hearts(REG, PB.y - 1, 4, 14); }
  tween(1.5, (k) => { ball.half[0].rotation.z = -k * 1.75; ball.half[1].rotation.z = k * 1.75; }, { ease: outElastic });
  keeper.cheer(3);
  releaseAll();
  if (puppy.hang !== undefined) {
    const r = puppy.root, y0 = r.position.y;
    puppy.hang = undefined;
    tween(0.45, (k) => (r.position.y = y0 * (1 - k * k)), { done: () => { const x = r.position.x, z = r.position.z; tween(0.5, (k) => { r.position.set(mix(x, REG - 2.9, k), 0.82 * k + sin(k * PI) * 0.8, mix(z, 5, k)); }, { done: () => { puppy.busy = false; puppy.walk = 0; } }); } });
  }
  puppy.cheer(3);
  G.dogRope = null;
  giftTime(together);
  tween(0.8, (k) => (PB.y = 6.55 + k * 7), { delay: 2.4, ease: (t) => t * t, done: () => (PB.on = false) });
}

/* ================= the souvenir ================= */
let caps = [];
function giftTime(two) {
  const names = Object.keys(G.cnt).sort((a, b) => G.cnt[b] - G.cnt[a]);
  const n = belts.length, gem = G.air >= max(3, n * 0.4);
  const a = { kin: ITEMS[G.first].kin, hat: names[0], hold: G.last, gem };
  const list = [a];
  if (two) {
    // The pair is always two different animals, taken from the rest of the shopping when possible.
    const kins = [names[1], ...G.order.map((g) => (g.big ? g.def.mini : g.name))].filter(Boolean).map((k) => ITEMS[k].kin).filter((k) => k !== a.kin);
    list.push({ kin: kins[0] || pick(['bunny', 'bear', 'mouse', 'frog', 'penguin'].filter((k) => k !== a.kin)), hat: names[1] || names[0], hold: G.first, gem });
  }
  caps = list.map((d, i) => {
    const g = capsule(i ? SKY : PINK), x = REG + (two ? (i ? 1.75 : -1.75) : 0);
    g.position.set(REG, PB.y - 0.5, 3.0);
    g.scale.setScalar(0.6);
    scene.add(g);
    const c = { d, g, x, y: 3.1, open: false, ready: false, sq: new Spring(0, 220, 8), t: 0 };
    tween(1.1, (k, t) => {
      g.position.set(mix(REG, x, smooth(t)), mix(PB.y - 0.5 > 9 ? 6 : 6, c.y, k), 3.0);
      g.scale.setScalar(mix(0.6, 1, min(1, t * 2)));
      g.rotation.z = sin(t * 14) * 0.25 * (1 - t);
    }, {
      ease: (t) => { const q = t * 1.35; return q < 1 ? q * q : 1 - abs(sin((q - 1) * 9)) * 0.14 * max(0, 1.35 - q) * 2.8; },
      done: () => { S.bump(6, 0); c.sq.v -= 5; hatFly(c, i); },
    });
    return c;
  });
}
function hatFly(c, i) {
  // The hat is made of what you bought the most: those fly out of the bags into the capsule.
  const src = belts.filter((g) => (g.big ? g.def.mini : g.name) === c.d.hat && !g.used).slice(0, 4);
  src.forEach((g, j) => {
    g.used = true;
    g.mesh.visible = true;
    const p0 = g.mesh.position.clone(), s0 = g.size;
    g.glow(true);
    tween(0.6, (k) => {
      g.mesh.position.set(mix(p0.x, c.x, k), mix(p0.y, c.y + 0.4, k) + sin(k * PI) * 2.2, mix(p0.z, 3.6, k));
      g.mesh.rotation.z += 0.1;
      g.size = mix(s0, 0.25, k * k);
    }, { delay: j * 0.13, done: () => { g.mesh.visible = false; c.sq.v -= 4; S.marimba && S.ok('in') && S.marimba(72 + j * 4, S.ctx.currentTime, 0.25); fx.stars(c.x, c.y + 0.5, 3.8, 4, 0, 3); } });
  });
  after(0.6 + src.length * 0.13 + 0.15, () => { c.ready = true; });
}
function openCap(c) {
  if (c.open || !c.ready) return;
  c.open = true;
  save(caps.filter((q) => q.open).map((q) => q.d)); // kept even if the tablet is put away right now
  G.idle = 0;
  S.pop();
  const f = new Critter(c.d.kin, 0.6).dress(c.d.hat, c.d.hold, c.d.gem);
  c.f = f;
  scene.add(f.root);
  f.root.position.set(c.x, 2.4, 3.0);
  fx.stars(c.x, c.y + 0.6, 3.6, 14, 0, 6);
  fx.confetti(c.x, c.y + 0.6, 3.4, 40, 6, 2.14);
  const hi = c.g.hi, lo = c.g.lo;
  tween(0.8, (k) => { hi.position.set(k * 1.2 * (c.x < REG ? -1 : 1), k * 4.5 - k * k * 2, -k * 1.5); hi.rotation.set(-k * 3, 0, k * 4); hi.scale.setScalar(1 - k * k); });
  tween(0.35, (k) => lo.scale.setScalar(1 - k), { delay: 0.15, done: () => c.g.removeFromParent() });
  tween(0.55, (k) => f.root.scale.setScalar(mix(0.2, 1.75, k)), { ease: outBack });
  tween(0.5, (k) => (f.root.position.y = 2.12 + sin(k * PI) * 1.2), { done: () => { f.hop(1); } });
  f.cheer(3);
  after(0.3, () => S.hello(c.d.kin.length + (c.x > REG ? 2 : 0)));
  if (caps.every((q) => q.open)) {
    // Two friends hold hands.
    if (caps.length === 2) after(1.0, () => caps.forEach((q, i) => { tween(0.5, (k) => (q.f.root.position.x = mix(q.x, REG + (i ? 1.0 : -1.0), k)), { ease: smooth }); q.f.root.rotation.y = i ? -0.25 : 0.25; }));
    after(1.0, () => caps.forEach((q) => fx.hearts(q.f.root.position.x, 4.6, 3.4, 5)));
    G.byeT = 0;
    after(0.8, () => setPhase('hello'));
    tween(0.9, (k) => { view.zoom = mix(1, 0.74, k); view.y = mix(3.95, 3.75, k); }, { delay: 0.35, ease: smooth });
  }
}
function goHome() {
  setPhase('back');
  G.trip++;
  const news = caps.map((c) => ({ d: c.d, c: c.f }));
  // Ten seats. The earliest friends wave and make room.
  while (friends.length + news.length > 10) { const f = friends.shift(); f.c.root.removeFromParent(); }
  if (friends.length) seatFriends();
  const from = news.map((n) => n.c.root.position.clone());
  const all = news.map((n) => addFriend(n.d, n.c));
  save();
  belts.forEach((g) => g.kill());
  belts = [];
  bags.forEach((b) => { b.in.length = 0; });
  newTrip();
  puppy.busy = true;
  puppy.walk = 1;
  S.toss(0);
  tween(1.9, (k) => {
    view.x = mix(REG, 0, smooth(k));
    view.zoom = mix(0.74, 1, smooth(k * 1.5));
    view.y = mix(3.75, 3.95, smooth(k * 1.5));
    all.forEach((f, i) => {
      const to = spot(friends.indexOf(f)), r = f.c.root;
      r.position.set(mix(from[i].x, to.x, smooth(k)), mix(from[i].y, to.y, k) + sin(k * PI) * 1.6 + abs(sin(k * 9)) * 0.5, mix(from[i].z, to.z, smooth(k)));
      r.scale.setScalar(mix(1.75, FS, smooth(k)));
      r.rotation.y = 0;
      f.c.walk = 1;
    });
    puppy.root.position.set(mix(REG - 2.9, -3.2, smooth(k * 1.03)), 0.82 * max(0, 1 - k * 6), 4.6);
    puppy.root.rotation.y = -1.3;
  }, {
    done: () => {
      puppy.busy = false;
      dogX = -3.2;
      all.forEach((f) => { f.c.walk = 0; f.c.cheer(1.5); fx.stars(f.c.root.position.x, TOP_Y + 0.8, 1.4, 8); });
      seatFriends();
      S.chime(false);
      setPhase('shop');
      if (friends.length === 10 && !G.paraded) { G.paraded = true; parade(); }
    },
  });
}
function parade() {
  friends.forEach((f, i) => after(i * 0.16, () => { f.c.cheer(2.5); friendToss(f, false); fx.confetti(f.c.root.position.x, TOP_Y + 1, 1.6, 14, 4); }));
}
function newTrip() {
  Object.assign(G, { fill: 0, cap: min(14, 8 + G.trip * 2 + floor(friends.length * 0.3)), order: [], first: null, last: null, air: 0, combo: 0, paid: false, dogRope: null, scanN: 0, wantLift: 0 });
  Object.assign(W.bk, { x: 0, vx: 0, ax: 0, d: 0, vd: 0 });
  stretch.x = stretch.v = stretch.to = 0;
  basket.g.visible = true;
  basket.g.rotation.set(0, 0, 0);
  basket.g.position.set(0, 0, LANE);
  showHat();
  stockShelf(G.trip === 0);
  setBig();
}

/* ================= doors ================= */
function openDoor(i, by) {
  const d = doors[i];
  if (d.open) return;
  d.open = 1;
  d.at = time;
  S.door();
  const o = doors[1 - i];
  if (o.open && time - o.at < 0.6 && by !== 'dog') { G.duoT = 0; S.chime(true); fx.confetti(0, 5, 7, 90, 8); fx.rainbow(0, 4.5, 7); }
  else S.chime(false);
  tween(1.0, (k) => (d.position.x = d.side * 11.5 * k), { ease: (t) => t * t * (3 - 2 * t), done: () => { d.removeFromParent(); d.visible = false; } });
  hosts[i].cheer(2);
  if (o.open) {
    tween(1.5, (k) => (view.zoom = mix(1.3, 1, k)), { delay: 0.15, ease: smooth });
    after(0.75, () => { if (phase === 'door') { setPhase('shop'); puppy.busy = false; } });
  }
  else after(1.5, () => {
    if (o.open) return;
    // Nobody at the other door: the puppy pushes it open.
    const x0 = d.side * 7, x1 = o.side * 1.6;
    puppy.busy = true;
    puppy.walk = 1;
    S.yip(0);
    tween(0.7, (k) => { puppy.root.position.set(mix(x0, x1, k), 0, 5.2); puppy.root.rotation.y = o.side * 1.3; }, {
      done: () => {
        openDoor(1 - i, 'dog');
        tween(1.0, (k) => puppy.root.position.set(mix(x1, o.side * 4, min(1, k)), 0, mix(5.2, LANE + 1, k)), { done: () => { dogX = puppy.root.position.x; puppy.busy = false; } });
      },
    });
  });
}

/* ================= touch: every finger has its own job ================= */
let fingerNo = 0;
function near(x, y, list, at, r) {
  let best = null, bd = 1e9;
  for (const o of list) {
    const p = at(o);
    if (!p) continue;
    const s = toScreen(p.x, p.y, p.z), d = hypot(s.x - x, s.y - y);
    if (d < r && d < bd) { bd = d; best = o; }
  }
  return best;
}
function down(id, x, y) {
  S.unlock();
  const p = { id, x, y, sx: x, sy: y, t: 0, kind: 'none', obj: null, no: fingerNo++, used: false };
  ptr.set(id, p);
  G.idle = 0;
  const u = upx(), w = worldAt(x, y, 8);
  fx.halo(w.x, w.y, 8, p.no % 2 ? SKY : PINK, 0.14, 1.8, 0.35);
  if (phase === 'door') {
    const i = x < view.w / 2 ? 0 : 1;
    p.kind = 'door';
    if (doors[i].open) { if (!doors[1 - i].open) doors[1 - i].shake.v += 2; } else openDoor(i);
    return;
  }
  if (phase === 'shop') return downShop(p, u);
  if (phase === 'scan') { p.kind = 'scan'; scanAt(p); return; }
  if (phase === 'ball') {
    const i = near(x, y, [0, 1], (n) => ball.ropes[n].grip.position, 1.75 * u);
    if (i !== null && ![...ptr.values()].some((q) => q !== p && q.kind === 'rope' && q.obj === i) && G.dogRope !== i) {
      p.kind = 'rope';
      p.obj = i;
      p.p0 = max(pull[i].x, 0.12);
      p.wy = worldAt(x, y, GRIP.z).y;
      p.used = true;
      S.touch(i ? 0.6 : -0.6);
      return;
    }
  }
  if (phase === 'gift' || phase === 'hello') {
    const c = near(x, y, caps, (q) => (q.f ? { x: q.f.root.position.x, y: 3.6, z: 3 } : { x: q.x, y: q.y, z: 3 }), 1.7 * u);
    if (c) {
      if (c.f) { c.f.cheer(1.3); c.f.hop(1); S.friend(c.d.kin.length, pan(c.x)); fx.hearts(c.f.root.position.x, 4.4, 3.4, 3); }
      else if (c.ready) openCap(c);
      else { c.sq.v -= 4; S.wobble(0); }
      return;
    }
  }
  pokePeople(p, u);
}
function pokePeople(p, u) {
  const c = near(p.x, p.y, [puppy, keeper], (q) => ({ x: q.root.position.x, y: q.root.position.y + (q === keeper ? 2 : 0.7), z: q.root.position.z }), 1.0 * u);
  if (!c) return false;
  c.cheer(1.2);
  c.hop(1);
  const r = c.root.position;
  fx.hearts(r.x, r.y + (c === keeper ? 3 : 1.4), r.z + 0.5, 4);
  c === puppy ? S.yip(pan(r.x)) : S.friend(1, pan(r.x));
  return true;
}
function downShop(p, u) {
  const { x, y } = p;
  // 1. Something the other person is holding: tug of war.
  const h = near(x, y, goods, (g) => g.state === 'held' && !g.half && !g.big && g.ptr !== p && g.b, 1.0 * u);
  if (h) { p.used = true; startPair(h, h.ptr, p); return; }
  // 2. The big one, wherever it is.
  if (bigFree()) { const m = big.g.mesh.position, c = toScreen(m.x, m.y, m.z); if (hypot(c.x - x, c.y - y) < 1.12 * u) { grabBig(p); return; } }
  // 3. Something loose in the air or on the floor.
  const l = near(x, y, goods, (g) => g.state === 'free' && !g.big && g.b && !g.b.inB && g.b, 0.78 * u);
  if (l) { p.used = true; pickUp(l, p); l.moved = true; l.scooped = false; return; }
  // 4. The basket, with generous edges around both grips.
  const w = worldAt(x, y, LANE + 1), bk = W.bk;
  if (abs(w.x - bk.x) < BK.hw + bk.d + 0.95 && w.y < BK.rim + 0.75 && w.y > -0.7) { p.used = true; grabBasket(p); return; }
  // 5. Friends on top.
  const f = near(x, y, friends, (q) => ({ x: q.c.root.position.x, y: TOP_Y + 0.6, z: q.c.root.position.z }), 0.6 * u);
  if (f) { p.used = true; if (f.cool <= 0) friendToss(f); else { f.c.hop(1); f.c.cheer(0.6); S.friend(2, pan(x)); } return; }
  // 6. The shelf: the nearest thing within reach of the finger.
  const g = near(x, y, slots, (s) => s.front && s.front.ready && s.front.state === 'shelf' && s.front.home, 1.2 * u);
  if (g) { p.used = true; pickUp(g.front, p); return; }
  pokePeople(p, u);
}
function scanAt(p) {
  const g = near(p.x, p.y, belts, (q) => q.state === 'line' && q.mesh.position, 0.78 * upx());
  if (g) { p.used = true; scan(g, p); }
}
function move(id, x, y) {
  const p = ptr.get(id);
  if (!p) return;
  const ox = p.x, oy = p.y;
  p.x = x;
  p.y = y;
  if (p.kind === 'scan' && phase === 'scan') {
    // A fast swipe skips pixels; walk along it so no item is missed.
    const n = max(1, Math.ceil(hypot(x - ox, y - oy) / 26));
    for (let i = 1; i <= n; i++) { p.x = mix(ox, x, i / n); p.y = mix(oy, y, i / n); scanAt(p); }
  }
}
function letPointer(p, cancelled) {
  if (p.kind === 'item' && p.obj.state === 'held' && p.obj.ptr === p) letGo(p.obj, p, cancelled);
  else if (p.kind === 'pair') { const q = p.obj; if (pairs.includes(q)) { const other = q.a === p ? q.b : q.a; if (cancelled) { endPair(q); q.g.state = 'free'; q.g.glow(false); q.g.b.held = false; q.g.b.air = true; q.g.b.out = true; other.kind = 'none'; } else endPair(q, other); } }
  else if (p.kind === 'basket') dropBasket(p);
  else if (p.kind === 'big') leaveBig(p);
  else if (p.kind === 'rope' && p.t < 0.3 && phase === 'ball') { pull[p.obj].v += 6; if (++PB.tries >= 5 && G.dogRope === null) { PB.solo = 9; dogToRope(p.obj ? 0 : 1); G.keep = p.obj; } }
  p.kind = 'none';
  p.obj = null;
}
function up(id, cancelled) {
  const p = ptr.get(id);
  if (!p) return;
  S.unlock();
  ptr.delete(id);
  letPointer(p, cancelled);
}
const el = gl.domElement, opt = { passive: false };
el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (e.button > 0) return; down(e.pointerId, e.clientX, e.clientY); }, opt);
window.addEventListener('pointermove', (e) => { const p = ptr.get(e.pointerId); if (p) move(e.pointerId, e.clientX, e.clientY); }, opt);
window.addEventListener('pointerup', (e) => up(e.pointerId, false), opt);
window.addEventListener('pointercancel', (e) => up(e.pointerId, true), opt);
// Safari: no zoom, no scroll, no long-press menu, whatever two people do at once.
for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(n, (e) => { if (e.cancelable) e.preventDefault(); if (n === 'touchend') S.unlock(); }, opt);
window.addEventListener('blur', () => { for (const id of [...ptr.keys()]) up(id, true); });
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { for (const id of [...ptr.keys()]) up(id, true); S.hush(true); } else { S.hush(false); lastT = 0; }
});
el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setTimeout(() => location.reload(), 400); });
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 250));

/* ================= wordless hints with the pair of mittens ================= */
const hint = { t: 0, kind: null, cool: 2.5, slot: null };
function hideMits() { hint.kind = null; hint.push = false; mits.forEach((m) => (m.visible = false)); }
function runHints(dt) {
  if (phase !== 'shop') return;
  const active = [...ptr.values()].some((p) => p.used);
  hint.cool -= dt;
  // Held for a moment by one person: the other mitten offers to pull.
  const h = goods.find((g) => g.state === 'held' && !g.half && g.moved && g.heldT > 0.7);
  if (h && G.splits < 3) {
    const m = mits[h.ptr.no % 2 ? 0 : 1], s = h.b.x > 0 ? -1 : 1, k = (time * 0.9) % 1;
    mits.forEach((q) => (q.visible = q === m));
    hint.kind = 'grab';
    m.position.set(h.b.x + s * (0.75 + smooth(k * 1.6 - 0.5) * 1.1), h.b.y - 0.15, HOLD_Z + 0.6);
    m.rotation.set(-0.1, 0, s * -0.5);
    m.scale.setScalar(0.95 * smooth(min(k * 6, (1 - k) * 6)));
    return;
  }
  if (hint.kind === 'grab') { hideMits(); hint.cool = max(hint.cool, 1.5); }
  if (hint.kind) {
    hint.t += dt;
    const t = hint.t;
    if (hint.kind === 'play') {
      if (active) { hideMits(); hint.cool = 7; return; }
      const s = hint.slot, a = mits[0], b = mits[1], tap = smooth(clamp((t - 0.5) / 0.25)) - smooth(clamp((t - 0.85) / 0.3));
      a.visible = b.visible = true;
      a.position.set(s.x + 0.35, s.y - 0.25 - tap * -0.25, 2.1 - tap * 0.7);
      a.rotation.set(-0.35 - tap * 0.3, 0, 0.35);
      b.position.set(W.bk.x + BK.hw + 0.55, 1.55, LANE + 1.1);
      b.rotation.set(-0.15, 0, -0.3);
      const sc = smooth(min(t * 4, (2.7 - t) * 4)) * 1.15;
      a.scale.setScalar(max(0.001, sc)); b.scale.setScalar(max(0.001, sc));
      if (t > 0.72 && !hint.did) { hint.did = true; if (s.front && s.front.ready && s.front.state === 'shelf') toss(s.front); }
      if (t > 1.0 && t <= 2.7) { hint.pushX = s.x; hint.push = true; }
      if (t > 2.7) { hint.push = false; hideMits(); hint.cool = 9; }
    } else if (hint.kind === 'lift') {
      // One mitten on each side of the big one, lifting together.
      if (big.g.state !== 'top' || t > 4.6) { hideMits(); hint.cool = 5; return; }
      const k = (t * 0.65) % 1, m0 = big.g.mesh.position, up = smooth(k * 1.6 - 0.4) * 0.55, sc = max(0.001, smooth(min(k * 7, (1 - k) * 7)) * 1.2);
      mits.forEach((m, i) => { const s = i ? 1 : -1; m.visible = true; m.position.set(m0.x + s * 1.12, m0.y - 0.45 + up, 1.7); m.rotation.set(-0.1, 0, -s * 0.5); m.scale.setScalar(sc); });
      big.lift = up;
    } else if (hint.kind === 'wide') {
      if (hold.length) { hideMits(); hint.cool = 12; return; }
      const k = (t * 0.55) % 1, e = smooth(k * 1.5 - 0.25), sc = max(0.001, smooth(min(k * 7, (1 - k) * 7)) * 1.25);
      mits.forEach((m, i) => { const s = i ? 1 : -1; m.visible = true; m.position.set(W.bk.x + s * (BK.hw + 0.55 + e * 1.1), BK.rim + 0.05, LANE + 1); m.rotation.set(-0.1, 0, -s * 0.4); m.scale.setScalar(sc); });
      stretch.v += sin(k * PI) * dt * 14 * (e > 0.05 && k < 0.7 ? 1 : 0);
      if (t > 5.4) { hideMits(); hint.cool = 14; }
    }
    return;
  }
  if (G.wantLift && !active && big && big.g.state === 'top' && G.lifts < 3) { G.wantLift = 0; hint.kind = 'lift'; hint.t = 0; return; }
  if (hint.cool > 0) return;
  const start = (k) => { hint.kind = k; hint.t = 0; hint.did = false; };
  if (!active && G.idle > 3.2 && G.fill < 2) { hint.slot = pick(slots.filter((s) => s.front && abs(s.x) > 1 && abs(s.x) < 4)); if (hint.slot) start('play'); }
  else if (!active && G.idle > 7) { hint.slot = pick(slots.filter((s) => s.front && abs(s.x) < 4)); if (hint.slot) start('play'); }
  else if (big && big.g.state === 'top' && G.stretches < 3 && hold.length === 0 && phaseT > (G.stretches ? 24 : 9) && (duo() || G.trip > 0)) start(G.lifts <= G.stretches && G.trip ? 'lift' : 'wide');
}

/* ================= per frame ================= */
function syncGood(g, dt) {
  const m = g.mesh, b = g.b;
  if (b) { m.position.set(b.x, b.y, b.z); m.quaternion.set(b.qx, b.qy, b.qz, b.qw); }
  const q = dt ? g.sq.step(dt) : g.sq.x, s = g.size;
  m.scale.set(s * (1 - q * 0.5), s * (1 + q), s * (1 - q * 0.5));
}
W.floorHit = (b, v) => {
  const g = b.good;
  if (!g) return;
  b.gs = 1;
  if (v > 1.5) { S.bump(v, pan(b.x)); g.sq.v -= min(9, v * 0.9); fx.dust(b.x, 0.05, b.z + 0.3, 3, min(1.4, v / 6)); }
  if (G.combo) { G.combo = 0; }
};
function update(dt) {
  time += dt;
  phaseT += dt;
  G.idle += dt;
  let busy = 0;
  for (const p of ptr.values()) { p.t += dt; if (p.used && p.kind !== 'none') busy++; }
  G.duoT = busy >= 2 ? 0 : G.duoT + dt;
  if (G.comboT > 0 && (G.comboT -= dt) <= 0) G.combo = 0;
  runTweens(dt);
  view.shake = damp(view.shake, 0, 7, dt);
  placeCam();

  const shop = phase === 'shop' || phase === 'full';
  if (shop) {
    for (const s of slots) if (!s.front && (s.wait -= dt) <= 0) refill(s);
    for (const g of goods) if (g.state === 'held') carry(g, dt);
    for (const q of [...pairs]) runPair(q, dt);
    if (big && big.g.state === 'lift') carryBig(dt);
    runBasket(dt);
    W.step(dt);
    afterBasket(dt);
    checkGoods(dt);
    runHints(dt);
  }
  for (const g of goods) if (g.state !== 'ride') syncGood(g, dt);
  if (big && big.g.state === 'top') {
    const w = big.wob.step(dt), m = big.g.mesh;
    m.rotation.z = w * 0.22 + sin(time * 1.1) * 0.02;
    m.position.x = w * 0.1;
    big.y0 ??= m.position.y;
    big.lift = damp(big.lift || 0, 0, 6, dt);
    m.position.y = big.y0 + big.lift * 0.3;
  }
  for (const f of friends) { f.cool -= dt; f.c.update(dt); }
  runDog(dt);
  if (puppy.hang !== undefined) puppy.root.position.y = GRIP.y - pull[puppy.hang].x * GRIP.run - 1.15;
  if (view.x > 12) {
    keeper.look = clamp(([...ptr.values()][0] ? worldAt([...ptr.values()][0].x, [...ptr.values()][0].y, 3).x - REG : 0) * 0.08, -0.5, 0.5);
    keeper.update(dt);
    belt.position.x = REG + (phase === 'line' || phase === 'scan' ? ((time * 0.35) % 0.4) : 0);
    for (const b of bags) { const q = b.sq.step(dt), n = b.in.length; b.scale.set(1.12 + min(n, 9) * 0.012 - q * 0.3, 1.08 + q, 1.12 + min(n, 9) * 0.03 - q * 0.3); }
    runBall(dt);
    for (const c of caps) { if (!c.open) { const q = c.sq.step(dt); c.t += dt; if (c.ready) { c.g.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5); c.g.rotation.z = sin(c.t * 9) * 0.1 * max(0, sin(c.t * 2.2)); } } else if (c.f && phase !== 'back') c.f.update(dt); }
    if (phase === 'scan') {
      if (G.idle > 2.5) { const g = belts.find((q) => q.state === 'line'); if (g) { const m = mits[0], k = (time * 0.8) % 1; m.visible = true; m.scale.setScalar(1); m.position.set(mix(g.to.x - 0.2, g.to.x + 3, smooth(k)), g.to.y - 0.3, g.to.z + 0.9); m.rotation.set(-0.3, 0, 0.3); } } else mits[0].visible = false;
      if (G.idle > 6.5 && time - G.scanT > 0.7) { const g = belts.find((q) => q.state === 'line'), i = G.idle; if (g) { scan(g, null); G.idle = i; } }
    }
    if (phase === 'gift') caps.forEach((c) => { if (c.ready && !c.open) { c.wait = (c.wait || 0) + dt; if (c.wait > 5) openCap(c); } });
    if (phase === 'hello' && (G.byeT += dt) > 3.6 && (G.idle > 1.3 || G.byeT > 10)) { G.byeT = -99; goHome(); }
  } else if (ball.g.visible) { PB.on = false; ball.g.visible = false; ball.ropes.forEach((r) => (r.visible = false)); }
  if (phase === 'door') doors.forEach((d, i) => {
    d.shake.step(dt);
    const k = max(0, sin(time * 3.4)) * 0.12;
    d.mt.position.x = d.side * (1.25 + k * (d.open ? 0 : 1.6));
    d.mt.rotation.z = -d.side * (0.15 + k);
    if (!d.open) d.position.x = d.side * abs(d.shake.x) * 0.3;
    if (time > 1 + i * 2.2 && !hosts[i].hi) { hosts[i].hi = 1; hosts[i].wave = 2; }
  });
  doors.forEach((d, i) => { if (d.visible) hosts[i].update(dt); });
  fx.step(dt);
  S.level = phase === 'shop' ? (G.fill < G.cap * 0.3 ? 0 : G.fill < G.cap * 0.65 ? 1 : 2) + (hold.length > 1 ? 1 : 0) : phase === 'ball' ? 2 : 3;
  S.mode = phase === 'scan' || phase === 'line' || phase === 'pay' ? 'reg' : 'shop';
  S.music();
}

/* ================= start ================= */
let lastT = 0, slow = 0, frames = 0, tried = 0, before = 2, adapt = true;
function loop(t) {
  requestAnimationFrame(loop);
  const raw = lastT ? (t - lastT) / 1000 : 1 / 60;
  lastT = t;
  if (raw < 0.004) return;
  const dt = clamp(raw, 1 / 125, 1 / 28);
  update(dt);
  gl.render(scene, cam);
  // If the tablet is hot or old, trade sharpness for smoothness, and undo it when it did not help
  // (in low power mode the browser itself holds the frame rate down).
  if (raw < 0.2 && ++frames > 90) {
    slow += raw;
    if (frames === 210) {
      const ms = slow / 120;
      if (tried) { if (ms > tried * 0.9) { prCap = before; adapt = false; resize(); } tried = 0; }
      if (adapt && ms > 0.0225 && pr > 1.05) { tried = ms; before = pr; prCap = max(1, pr * 0.8); resize(); }
      slow = 0;
      frames = 0;
    }
  }
  warm();
}
// Build the remaining shapes a few at a time while the doors are still closed.
const later = [];
for (const n of NAMES) later.push(() => itemGeo(n, true));
for (const n of NAMES) later.push(() => itemGeo(n, false));
for (const n of Object.keys(BIGS)) later.push(() => bigGeo(n));
function warm() { if (later.length) later.shift()(); }

resize();
try {
  const old = JSON.parse(localStorage.getItem(KEY) || '[]');
  for (const d of old.slice(-10)) if (ITEMS[d.hat] && ITEMS[d.hold] && /^(bunny|bear|mouse|frog|penguin)$/.test(d.kin)) addFriend(d);
} catch (e) { /* start with an empty shelf */ }
seatFriends();
puppy.root.position.set(-3.2, 0, LANE + 1);
newTrip();
// Draw one of everything rare behind the closed doors, so nothing compiles in the middle of a laugh.
const seed = [new Mesh(strandGeo(), strandMat(new Color(0xffffff))), new Mesh(itemGeo('apple', true), hot), new Mesh(itemGeo('apple', true), shine)];
seed.forEach((m) => { m.position.set(0, 3, 1); m.scale.setScalar(0.01); m.frustumCulled = false; scene.add(m); });
after(1, () => seed.forEach((m) => m.removeFromParent()));
ball.g.visible = false;
ball.ropes.forEach((r) => (r.visible = false));
placeCam();
if (/[?&]debug/.test(location.search)) {
  window.__o05 = { G, W, goods, slots, friends, hold, pairs, ptr, view, S, PB, pull, get caps() { return caps; }, get belts() { return belts; }, get big() { return big; }, get hint() { return hint; }, get phase() { return phase; }, basket, puppy, down, move, up, update, toScreen: (x, y, z) => { const s = toScreen(x, y, z); return [s.x, s.y]; }, render: () => gl.render(scene, cam), info: gl.info, GRIP, REG, LANE };
}
if (!/[?&]debug=step/.test(location.search)) requestAnimationFrame(loop);
else { update(1 / 60); while (later.length) warm(); gl.render(scene, cam); }
document.documentElement.dataset.ready = '1';
