// ふたりで おかいもの
import {
  Scene, PerspectiveCamera, WebGLRenderer, NeutralToneMapping, PCFSoftShadowMap, DirectionalLight, HemisphereLight,
  Color, Mesh, Group, Vector2, Vector3, Quaternion, Euler, Raycaster, Plane, CylinderGeometry, MeshLambertMaterial, MeshBasicMaterial, TorusGeometry,
} from 'three';
import { PI, TAU, sin, cos, abs, min, max, sqrt, hypot, floor, clamp, mix, smooth, damp, outBack, outCubic, outElastic, rnd, pick, shuffle, tween, after, runTweens, Spring, atan2, sign, AREA } from './util.js';
import { clay, glowClay, Kit, box, V, puff, heart } from './geo.js';
import { ITEMS, NAMES, itemGeo, BIGS, bigGeo } from './items.js';
import { farFriend, Critter, mitten, PINK, SKY } from './critters.js';
import { roomLight } from './light.js';
import { buildShop, buildDoors, Basket, BK, LANE, REG, SLOTS, TOP_Y, paperBag, cashier, PartyBall, cordBetween, capsule, CUPS, Blind, wishCloud } from './stage.js';
import { buildMeadow, Cloth, Flowers, onHill, PIC, CLOTH } from './picnic.js';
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
const hemi = new HemisphereLight(0xffffff, 0xffe3de, 0.62);
scene.add(hemi);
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
buildMeadow(scene);
const cloth = new Cloth(), flowers = new Flowers(scene);
scene.add(cloth.g);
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

/* ================= the light of the day: morning, noon, evening ================= */
const DAY = [
  { sun: 0xffecc6, si: 2.3, sky: 0xfffaf0, low: 0xffe0cf, hi: 0.7, bg: 0xfff0da, env: 0.62, x: -8.6, y: 13 },
  { sun: 0xfff5e8, si: 2.35, sky: 0xffffff, low: 0xffe3de, hi: 0.62, bg: 0xffe6ec, env: 0.62, x: -6.5, y: 15 },
  { sun: 0xffc48c, si: 2.3, sky: 0xffdfe8, low: 0xffcfa8, hi: 0.72, bg: 0xffc9b4, env: 0.5, x: 7.5, y: 11.5 },
];
const day = { x: -6.5, y: 15 };
function setLight(i, sec = 0) {
  const d = DAY[i], a = { sun: sun.color.clone(), sky: hemi.color.clone(), low: hemi.groundColor.clone(), bg: scene.background.clone(), si: sun.intensity, hi: hemi.intensity, env: scene.environmentIntensity, x: day.x, y: day.y };
  const put = (k) => {
    sun.color.copy(a.sun).lerp(cA.set(d.sun), k); hemi.color.copy(a.sky).lerp(cA.set(d.sky), k); hemi.groundColor.copy(a.low).lerp(cA.set(d.low), k); scene.background.copy(a.bg).lerp(cA.set(d.bg), k);
    sun.intensity = mix(a.si, d.si, k); hemi.intensity = mix(a.hi, d.hi, k); scene.environmentIntensity = mix(a.env, d.env, k); day.x = mix(a.x, d.x, k); day.y = mix(a.y, d.y, k);
  };
  sec ? tween(sec, put, { ease: smooth }) : put(1);
}
const cA = new Color();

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
  sun.position.set(view.x + day.x, day.y, 13.5);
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
  ev: {}, rest: [], born: 1, turn: 0, turnSide: -1, turnT: -9, first1: 0, blinds: 0, day: [], eaten: 0,
  splits: 0, stretches: 0, bigs: 0, lifts: 0, chords: 0, bursts2: 0, helped: 0, duoT: 99, idle: 0, noHold: 9, showerT: 0,
};
const goods = [], pairs = [], friends = [];
const ptr = new Map();
const setPhase = (p) => { phase = p; phaseT = 0; G.idle = 0; hideMits(); };
const duo = () => G.duoT < 16;
// Every kind of event in the shop is counted by name. The names are the rows of the map in WORLDVIEW.md.
const note = (k) => { G.ev[k] = (G.ev[k] || 0) + 1; };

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
  glow(on) { this.mesh.material = on ? hot : this.sparkle || (this.slot && this.slot.cup !== undefined) ? shine : clay; }
}

/* ---------- shelf slots ---------- */
const slots = SLOTS.map((s) => ({ ...s, name: null, front: null, stock: [], wait: 0 }));
const cups = CUPS.map((s) => ({ ...s, name: null, front: null, wait: 0 }));
const blinds = CUPS.map((s, i) => { const b = new Blind(i); scene.add(b.g); return b; });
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
  // Whatever is not on the shelf waits in the cupboards: the shop always has all fifteen.
  const rest = first ? ['pudding', 'corn', 'cheese', 'grapes', 'broccoli'] : shuffle(NAMES.filter((n) => !set.includes(n)));
  cups.forEach((s, i) => {
    if (s.front) { s.front.kill(); s.front = null; }
    s.name = rest[i];
    refill(s, 0.1);
  });
}
function refill(s, delay = 0) {
  const g = new Good(s.name), d = g.def;
  g.slot = s;
  s.front = g;
  g.home = V(s.x, s.y + d.bot, s.z);
  g.mesh.position.set(s.x, s.y + d.bot, -0.5);
  pose(g.mesh, d);
  g.glow(false);
  g.ready = false;
  g.size = 0.01;
  tween(0.34, (k) => { g.size = mix(0.4, 1, k); if (g.state === 'shelf') g.mesh.position.z = mix(-0.5, s.z, min(1, k)); }, { delay, ease: outBack, done: () => (g.ready = true) });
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
  note('toss');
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
  if (phase === 'eat' && !cancelled) {
    const e = eaterNear(g.b, 1.7);
    if (e || (p.t < 0.32 && hypot(p.x - p.sx, p.y - p.sy) < 20)) { g.ptr = null; feed(g, e || hungry(g)); return; }
  }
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
    tx = clamp(w.x, W.xMid - 6, W.xMid + 6); ty = clamp(w.y + 0.28, 0.55, 8.6); tz = HOLD_Z;
    // Keep it out of the pile: over the basket it hovers above the goods.
    if (abs(tx - W.bk.x) < BK.hw + W.bk.d + 0.3 && ty < BK.rim + 0.75) ty = BK.rim + 0.75;
  } else { tx = g.home.x; ty = g.home.y + 0.12; tz = g.home.z + (g.slot.cup === undefined ? 0.55 : 1.0); }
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
  const twins = { e: null };
  [a, b].forEach((p, i) => {
    const s = i ? 1 : -1, h = new Good(g.name, 'half');
    h.share = twins;
    h.mesh.position.set(x + dir.x * s * 0.95, y + dir.y * s * 0.95, HOLD_Z);
    h.state = 'free';
    h.moved = true;
    if (ptr.has(p.id)) { pickUp(h, p); h.moved = true; } else { const bb = h.body(); bb.vx = s * 2; bb.vy = 4; }
    h.sq.v += 10;
  });
  g.kill();
  G.splits++;
  note('split');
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
  grant(nm, b);
  if (caught && hold.length) {
    note('catch');
    G.combo++;
    G.comboT = 3.2;
    G.air++;
    g.sparkle = true;
    g.glow(false);
    S.catch(G.combo, pan(b.x));
    fx.stars(b.x, BK.rim + 0.9, LANE + 0.8, 5 + min(8, G.combo), 0, 3.6 + min(3, G.combo * 0.4));
    if (G.combo % 3 === 0) { friends.forEach((f) => f.c.cheer(1)); puppy.cheer(1.4); S.yip(pan(puppy.root.position.x)); fx.hearts(b.x, BK.rim + 0.8, LANE + 0.8, 4); }
  } else {
    note('scoop');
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
  const bk = W.bk, hw = BK.hw + bk.d + riders.filter(Boolean).length * 0.22; // friends on the grips reach out for things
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
  if (phase !== 'shop' || G.noHold < 0.7 || puppy.busy) return null;
  let best = null, bs = 1e9;
  for (const g of goods) {
    if (g.state !== 'free' || !g.b) continue;
    const b = g.b;
    if (b.air) { const s = b.y - 20 + abs(b.x - W.bk.x) * 0.3; if (s < bs) { bs = s; best = b.x + b.vx * 0.3; } }
    else { const s = abs(b.x - W.bk.x); if (s < bs) { bs = s; best = b.x; } }
  }
  if (best !== null && !G.pushed) note('dogPush');
  G.pushed = best !== null;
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
    note('bigMini');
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
  note('lift');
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
  if (stretchHeld < 90) { stretchHeld = 100; G.stretches++; note('stretch'); hideMits(); }
  if (big && big.g.state === 'top') bigJump();
  else if (big && big.g.state === 'free') hopIn(big.g);
  if (time - G.showerT > 7 && friends.length) {
    G.showerT = time;
    note('shower');
    friends.forEach((f, i) => after(0.25 + i * 0.13, () => { if (phase === 'shop') friendToss(f, true); }));
  }
}
function bigJump() {
  const g = big.g, m = g.mesh, x0 = m.position.x, y0 = m.position.y, z0 = m.position.z;
  note('bigHop');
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
// Ten seats in the shop. Nobody disappears: the one who came first moves out to live on the hills by the meadow.
const FOLK = 'o05-folk', FOLKS = 24, folk = [];
const eldest = (l) => l.reduce((a, b) => ((b.n || 0) < (a.n || 0) ? b : a));
const save = (more = []) => {
  const seats = [...friends.map((f) => f.d), ...more], out = folk.map((f) => f.d);
  while (seats.length > 10) { const d = eldest(seats); seats.splice(seats.indexOf(d), 1); out.push(d); }
  try { localStorage.setItem(KEY, JSON.stringify(seats)); localStorage.setItem(FOLK, JSON.stringify(out.slice(-FOLKS))); } catch (e) { /* private mode */ }
};
function settle(d) {
  const i = folk.length, g = farFriend(d.kin, d.hat), p = onHill(i % 3 === 2 ? 1 : 2, PIC + mix(-6, 8.4, (i * 0.618034 + 0.35) % 1), 0.62 + ((i * 0.37) % 1) * 0.3);
  if (folk.length >= FOLKS) { const f = folk.shift(); p.copy(f.p); f.g.removeFromParent(); }
  g.position.copy(p);
  g.scale.setScalar(1.02);
  scene.add(g);
  const f = { d, g, p, y: new Spring(0, 190, 9), t: rnd(9) };
  folk.push(f);
  return f;
}
function runFolk(dt) {
  for (const f of folk) {
    f.t += dt;
    if (f.t > 4.5) { f.t = rnd(2.5); f.y.v += 3.4; }
    const y = f.y.step(dt);
    f.g.position.y = f.p.y + abs(y);
    f.g.rotation.z = sin(f.t * 2.2) * 0.05 + y * 0.1;
  }
}
function addFriend(d, c) {
  c = c || new Critter(d.kin, FS).dress(d.hat, d.hold, d.gem);
  const f = { d, c, cool: 0 };
  friends.push(f);
  scene.add(c.root);
  return f;
}
function seatFriends() {
  riders[0] = riders[1] = null;
  friends.forEach((f, i) => { f.ride = undefined; f.c.up = 0; f.c.root.position.copy(spot(i)); f.c.root.rotation.set(0, 0, 0); f.c.root.scale.setScalar(FS); });
}
function friendToss(f, quiet) {
  f.cool = 2.6;
  note('friendToss');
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
  note('full');
  clearWishes();
  S.full();
  fx.confetti(W.bk.x, BK.rim + 1.4, LANE + 0.6, 34, 5);
  puppy.cheer(2);
  friends.forEach((f) => f.c.cheer(2));
  // Nothing is left behind: loose things on the floor jump in as well.
  releaseAll();
  after(0.25, () => goods.filter((g) => g.state === 'free').forEach((g, i) => after(i * 0.06, () => {
    if (g.state !== 'free' || !g.b) return;
    if (G.order.length < 21) hopIn(g);
    else backToShelf(g);
  })));
  after(1.45, travel);
}
// More than the counter can hold: the thing hops back to where it came from.
function backToShelf(g) {
  const s = [...slots, ...cups].find((q) => q.name === g.name) || slots[2], p = g.mesh.position.clone();
  g.state = 'home';
  g.drop();
  tween(0.7, (k) => { g.mesh.position.set(mix(p.x, s.x, k), mix(p.y, s.y + 0.6, k) + sin(k * PI) * 1.6, mix(p.z, -0.5, k * k)); g.size = mix(1, 0.75, k); }, { done: () => g.kill() });
}
function releaseAll() {
  for (const p of ptr.values()) letPointer(p, true);
}
function travel() {
  setPhase('go');
  for (const g of [...goods]) if (g.state === 'free' || g.state === 'hop') { if (!g.b.inB) enter(g); }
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
  ridersOff();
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
  if (two) tween(0.3, (k) => { riser.position.y = mix(1.4, 2.62, k); keeper.root.position.y = mix(1.35, 2.25, k); G.rise = k; }, { ease: outBack });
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
  if (p) G.self = false;
  if (g.state !== 'line') return;
  g.state = 'bag';
  G.idle = 0;
  const i = G.scanN++, both = p && G.scanWho !== null && G.scanWho !== p.id && time - G.scanT < 0.26;
  G.scanWho = p ? p.id : null;
  G.scanT = time;
  if (both) { G.chords++; note('chord'); fx.rainbow(g.to.x, g.to.y, g.to.z + 0.8); keeper.cheer(1); puppy.cheer(0.8); }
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
  if (riser.visible) tween(0.4, (k) => { riser.position.y = mix(2.62, 1.4, k); keeper.root.position.y = mix(2.25, 1.35, k); G.rise = 1 - k; }, { delay: 0.2, done: () => (riser.visible = false) });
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
    // A finger only rests on a rope: the puppy comes all the same.
    else if (phase === 'ball' && held && phaseT > 20) { if (G.dogRope === null) dogToRope(pull[0].x > pull[1].x ? 1 : 0); if (phaseT > 27) burst(false); }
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
  note('dogRope');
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
  if (together) { G.bursts2++; note('burst'); }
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
  // Up to four of that kind fly in. The big one stays out of it when it can: everybody is going to share it at the picnic.
  const kin = belts.filter((g) => (g.big ? g.def.mini : g.name) === c.d.hat && !g.used), src = (kin.some((g) => !g.big) ? kin.filter((g) => !g.big) : kin).slice(0, 4);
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
  note('gift');
  c.d.n = G.born++;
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
function join() {
  // The new friends take their places. With all ten seats taken, the one who came first gives up the seat and walks off to the meadow.
  const news = caps.map((c) => ({ d: c.d, c: c.f })), leave = [];
  riders[0] = riders[1] = null;
  friends.forEach((f) => (f.ride = undefined));
  const from = news.map((n) => n.c.root.position.clone()), all = news.map((n) => {
    if (friends.length < 10) return addFriend(n.d, n.c);
    const old = friends.filter((f) => !news.some((m) => m.d === f.d)).reduce((a, b) => ((b.d.n || 0) < (a.d.n || 0) ? b : a)), i = friends.indexOf(old), f = addFriend(n.d, n.c);
    friends.pop();
    friends[i] = f;
    leave.push(old);
    note('moveOut');
    return f;
  });
  caps = [];
  leave.forEach((f) => settle(f.d));
  save();
  return { from, all, leave };
}
function goHome() {
  setPhase('back');
  G.trip++;
  const { from, all, leave } = join();
  seatFriends();
  // What was bought in the morning is kept for the picnic in the evening.
  G.day = belts.filter((g) => !g.used).sort((a, b) => (b.big ? 1 : 0) - (a.big ? 1 : 0)).map((g) => [g.name, g.big ? 'big' : g.half ? 'half' : 'whole']);
  belts.forEach((g) => g.kill());
  belts = [];
  bags.forEach((b) => { b.in.length = 0; });
  newTrip();
  setLight(1, 1.9);
  puppy.busy = true;
  puppy.walk = 1;
  S.toss(0);
  leave.forEach((f, i) => {
    // They come the other way, waving.
    const r = f.c.root;
    r.rotation.set(0, 1.1, 0);
    r.scale.setScalar(1.2);
    f.c.walk = 1;
    tween(2.6, (k) => { r.position.set(mix(4.4 - i * 1.6, 24, k), abs(sin(k * 26)) * 0.25, 4.4); f.c.wave = 1; f.c.update(1 / 60); }, { ease: (t) => t, done: () => r.removeFromParent() });
  });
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
      if (friends.length === 10) parade();
    },
  });
}
function parade() {
  if (G.paraded) return;
  G.paraded = true;
  friends.forEach((f, i) => after(i * 0.16, () => { f.c.cheer(2.5); friendToss(f, false); fx.confetti(f.c.root.position.x, TOP_Y + 1, 1.6, 14, 4); }));
}
function newTrip() {
  Object.assign(G, { fill: 0, cap: min(14, 8 + G.trip * 2 + floor(friends.length * 0.3)), order: [], first: null, last: null, air: 0, combo: 0, paid: false, dogRope: null, scanN: 0, wantLift: 0, turn: 0, rise: 0 });
  Object.assign(W, { xMid: 0, xLim: 6.3 });
  wishT = 3.5;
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
  if (o.open && time - o.at < 0.6 && by !== 'dog') { G.duoT = 0; note('doors'); S.chime(true); fx.confetti(0, 5, 7, 90, 8); fx.rainbow(0, 4.5, 7); }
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
        note('dogDoor');
        openDoor(1 - i, 'dog');
        tween(1.0, (k) => puppy.root.position.set(mix(x1, o.side * 4, min(1, k)), 0, mix(5.2, LANE + 1, k)), { done: () => { dogX = puppy.root.position.x; puppy.busy = false; } });
      },
    });
  });
}

/* ================= whose hand: a ring of that colour round whatever is touched ================= */
const HAND = [PINK, SKY];
const marks = Array.from({ length: 6 }, () => {
  const m = new Mesh(new TorusGeometry(1, 0.055, 8, 44), new MeshBasicMaterial({ color: PINK, transparent: true, opacity: 0.85, depthTest: false }));
  m.renderOrder = 5;
  m.visible = false;
  scene.add(m);
  return m;
});
// Left is pink, right is sky. When two fingers are down they never share a colour.
function handOf(p) {
  const side = p.x < view.w / 2 ? 0 : 1, o = [...ptr.values()].filter((q) => q !== p && q.used && q.kind !== 'none');
  return o.length === 1 && o[0].hand === side ? 1 - side : side;
}
function runMarks() {
  let n = 0;
  const ring = (x, y, z, r, h) => {
    const m = marks[n++];
    if (!m) return;
    m.visible = true;
    m.position.set(x, y, z);
    m.rotation.x = -PITCH;
    m.scale.setScalar(r * (1 + sin(time * 7) * 0.035));
    m.material.color.set(HAND[h]);
  };
  if (AREA) for (const p of ptr.values()) {
    if (p.kind === 'item' && p.obj.b) ring(p.obj.b.x, p.obj.b.y, p.obj.b.z + 0.3, p.obj.b.R * 1.12 + 0.12, p.hand);
    else if (p.kind === 'pair' && p.obj.g.b) { const w = worldAt(p.x, p.y, HOLD_Z); ring(w.x, w.y + 0.2, HOLD_Z + 0.3, 0.72, p.hand); }
    else if (p.kind === 'big') { const w = worldAt(p.x, p.y, HOLD_Z); ring(w.x, w.y, HOLD_Z + 0.9, 0.5, p.hand); }
    else if (p.kind === 'blind') { const s = CUPS[p.obj]; ring(s.x, 2.3 + blinds[p.obj].tab.position.y - 0.3, 1.3, 0.45, p.hand); }
    else if (p.kind === 'basket') {
      // Each hand has its own grip: the left one, or the right one.
      const o = hold.find((q) => q !== p), s = o ? (p.x < o.x ? -1 : 1) : p.hand ? 1 : -1;
      const grip = (q, r) => ring(W.bk.x + q * (BK.hw + W.bk.d + 0.42), BK.rim + 0.14, LANE + 0.2, r, q < 0 ? 0 : 1);
      grip(s, 0.56);
      // The free grip breathes in its own colour: this one is for the other hand. (METHOD2.md: hands meet at the basket.)
      if (!o && duo()) grip(-s, 0.5 + 0.12 * sin(time * 5));
    }
  }
  for (; n < marks.length; n++) marks[n].visible = false;
}

/* ================= cupboards: one lifts the cloth, the other takes it out ================= */
let dogCup = null;
function cupAt(x, y) {
  const w = worldAt(x, y, 1.05);
  return w.y < 0.3 || w.y > 2.42 ? -1 : CUPS.findIndex((s) => abs(w.x - s.x) < 1.13);
}
function touchCup(i, p) {
  const s = cups[i], b = blinds[i];
  p.used = true;
  if (b.open.x > 0.5 && s.front && s.front.ready) {
    const other = [...ptr.values()].some((q) => q !== p && q.kind === 'blind' && q.obj === i);
    if (other) { note('holdOpen'); fx.hearts(s.x, 1.6, 1.6, 3); }
    pickUp(s.front, p);
    return;
  }
  p.kind = 'blind';
  p.obj = i;
  G.blinds++;
  note('blind');
  hideMits();
  S.blind(1, pan(s.x));
}
function runCups(dt) {
  const shop = phase === 'shop';
  blinds.forEach((b, i) => {
    const s = cups[i], who = shop && [...ptr.values()].find((p) => p.kind === 'blind' && p.obj === i);
    if (who) {
      b.stay = 2.6;
      // One finger alone: the puppy comes to hold the cloth, so the finger is free again.
      if (who.t > 1.1 && !duo() && ptr.size === 1) dogToCup(i);
    } else b.stay = shop ? b.stay - dt : 0;
    const on = who || b.stay > 0 || dogCup === i || hint.blind === i, was = b.open.to;
    b.open.to = on ? 1 : 0;
    b.open.k = on ? 130 : 22;
    b.open.c = on ? 14 : 9;
    if (was && !on) S.blind(0, pan(s.x));
    // A cloth nobody has tried yet lifts its hem now and then.
    if (shop && !on && G.blinds < 3 && Math.random() < dt * 0.09) { b.open.v += 2.6; }
    b.open.step(dt);
    if (b.open.x < 0) { b.open.x = 0; b.open.v *= -0.3; }
    b.set(min(1.05, b.open.x));
    if (s.front && s.front.state === 'shelf') s.front.mesh.visible = b.open.x > 0.02; // nothing to draw behind a closed cloth
    if (shop && !s.front && (s.wait -= dt) <= 0) refill(s);
  });
}
function dogToCup(i) {
  if (puppy.busy || dogCup !== null) return;
  dogCup = -1;
  note('dogCup');
  const c = puppy, r = c.root, p0 = r.position.clone(), s = CUPS[i], side = s.x > 0 ? 1 : -1, x1 = s.x + side * 1.0;
  c.busy = true;
  c.walk = 1;
  S.yip(pan(x1));
  tween(0.5, (k) => { r.position.set(mix(p0.x, x1, k), sin(k * PI) * 0.35, mix(p0.z, 1.95, k)); r.rotation.y = sign(x1 - p0.x) * 1.2; }, {
    done: () => {
      dogCup = i;
      c.walk = 0;
      r.rotation.y = -side * 1.9;
      const g = cups[i].front;
      let t = 0;
      const wait = () => {
        t += 0.25;
        if (phase === 'shop' && t < 5 && cups[i].front === g) { after(0.25, wait); return; }
        after(0.4, () => {
          dogCup = null;
          if (phase !== 'shop') { c.busy = phase === 'go'; return; }
          c.walk = 1;
          tween(0.4, (k) => r.position.set(x1, 0, mix(1.95, LANE + 1, k)), { done: () => { c.busy = phase !== 'shop'; dogX = x1; } });
        });
      };
      wait();
    },
  });
}

/* ================= taking turns: left, right, left, right ================= */
const lampGeo = puff(heart(0.17), 0.09, 0.04, 2, 7), lampOff = new MeshLambertMaterial({ color: 0xfff1df, emissive: 0x3a2c28 }), lampOn = HAND.map((c) => new MeshBasicMaterial({ color: c }));
const turnLamps = [-1.2, 1.2, -0.72, 0.72, -0.24, 0.24].map((x) => { const m = new Mesh(lampGeo, lampOff); m.position.set(x, TOP_Y - 0.1, 1.42); m.sq = new Spring(0, 260, 9); scene.add(m); return m; });
const TURNS = 6;
function takeTurn(x, h) {
  // The middle pile belongs to nobody, so it counts for whoever's turn it is.
  const side = x < -0.5 ? 0 : x > 0.5 ? 1 : G.turnSide < 0 ? h : 1 - G.turnSide;
  if (time - G.turnT < 4.5 && side !== G.turnSide && G.turn) G.turn++;
  else { G.turn = 1; G.first1 = side; }
  G.turnSide = side;
  G.turnT = time;
  turnLamps.forEach((m) => { if (lampSide(m) === side) m.sq.v += 6; });
  if (G.turn > 1) {
    S.turn(G.turn, side ? 0.5 : -0.5);
    friends.forEach((f) => { if ((f.c.root.position.x > 0 ? 1 : 0) === side) f.c.cheer(0.7); });
  }
  if (G.turn >= TURNS) {
    // Six in a row: every cupboard opens at once.
    note('turns');
    G.turnT = time - 3.2;
    after(0.35, () => {
      if (phase !== 'shop') return;
      S.allOpen();
      blinds.forEach((b, i) => after(i * 0.07, () => { b.stay = 6; fx.stars(CUPS[i].x, 1.6, 1.5, 5, 0, 3); }));
      friends.forEach((f) => f.c.cheer(2));
      puppy.cheer(2);
    });
    G.turn = 0;
    G.shine = time;
  }
}
const lampSide = (m) => (m.position.x < 0 ? 0 : 1);
function runTurns(dt) {
  if (G.turn && time - G.turnT > 4.5) G.turn = 0;
  const all = time - (G.shine ?? -9) < 1.6, cnt = [ceil((G.turn - G.first1) / 2), ceil((G.turn - 1 + G.first1) / 2)];
  turnLamps.forEach((m, i) => {
    const s = i % 2, on = all ? sin(time * 16 + i) > -0.3 : floor(i / 2) < cnt[s];
    const mat = on ? lampOn[s] : lampOff;
    if (m.material !== mat) { m.material = mat; if (on) m.sq.v += 9; }
    m.scale.setScalar(1 + m.sq.step(dt) + (on ? 0.25 : 0));
  });
}
const ceil = Math.ceil;

/* ================= wishes: a friend shows what they would love to eat ================= */
const wishes = [null, null], riders = [null, null];
const clouds = [-1, 1].map((s) => { const g = new Group(), c = wishCloud(s), it = new Mesh(itemGeo('apple', false), clay); g.add(c, it); g.it = it; g.visible = false; scene.add(g); return g; });
let wishT = 4;
function runWishes(dt) {
  clouds.forEach((g, s) => {
    const w = wishes[s];
    if (!w) return;
    w.t += dt;
    const k = outBack(min(1, w.t * 2.4)) * (1 + sin(w.t * 2.6) * 0.03);
    g.scale.setScalar(max(0.001, k));
    g.rotation.z = sin(w.t * 1.7) * 0.05;
    if (w.t > w.beck) { w.beck = w.t + rnd(5, 8); w.f.c.hop(0.8); w.f.c.wave = 1; }
  });
  if (phase !== 'shop' || (wishT -= dt) > 0) return;
  wishT = 5;
  const open = [0, 1].filter((s) => !wishes[s] && !riders[s] && friends.some((f) => (f.c.root.position.x > 0 ? 1 : 0) === s && f.ride === undefined));
  if (!open.length || G.fill > G.cap * 0.6) return;
  const s = pick(open), f = pick(friends.filter((q) => (q.c.root.position.x > 0 ? 1 : 0) === s && q.ride === undefined));
  const from = Math.random() < 0.35 && G.blinds ? cups : slots, name = pick(from.filter((q) => !wishes.some((w) => w && w.name === q.name))).name, d = ITEMS[name], g = clouds[s];
  wishes[s] = { f, name, t: 0, beck: 0.4 };
  g.it.geometry = itemGeo(name, false);
  g.it.scale.setScalar(0.56);
  g.it.position.set(0, 0.03 + (d.bot - 0.5) * 0.3, 0.24);
  pose(g.it, d);
  g.position.set(sign(f.c.root.position.x) * max(abs(f.c.root.position.x), 2.15), 6.34, 1.9); // clear of the little lamps in the middle
  g.visible = true;
  note('wish');
  S.wish(pan(g.position.x));
}
function showWish(s) {
  const w = wishes[s], q = [...slots, ...cups].find((o) => o.name === w.name);
  note('showWish');
  w.f.c.hop(1.2);
  w.f.c.wave = 1.2;
  clouds[s].rotation.z = 0.25;
  S.wish(pan(clouds[s].position.x));
  if (!q) return;
  if (q.cup !== undefined) blinds[q.cup].stay = 4;
  [0, 0.35, 0.7].forEach((t) => after(t, () => { if (q.front && q.front.state === 'shelf') { q.front.sq.v += 8; fx.stars(q.x, q.y + 0.6, q.z + 0.9, 3, 0xffffff, 1.6); } }));
}
function clearWishes() { wishes.forEach((w, s) => { if (w) { wishes[s] = null; tween(0.25, (k) => clouds[s].scale.setScalar(max(0.001, 1 - k)), { done: () => { if (!wishes[s]) clouds[s].visible = false; } }); } }); }
const seatOf = (s, v) => v.set(W.bk.x + (s ? 1 : -1) * (BK.hw + W.bk.d + 0.5), BK.rim + 0.2, LANE);
function grant(name, b) {
  const s = wishes.findIndex((w) => w && w.name === name);
  if (s < 0) return;
  // Wish come true: down from the shelf and onto the grip, to come shopping too.
  const { f } = wishes[s], c = f.c, p0 = c.root.position.clone(), p1 = V(), g = clouds[s];
  wishes[s] = null;
  wishT = max(wishT, 3);
  note('ride');
  f.loves = name;
  f.ride = s;
  f.on = false;
  riders[s] = f;
  c.cheer(2.5);
  S.granted(pan(p0.x));
  fx.hearts(g.position.x, g.position.y, g.position.z, 9);
  tween(0.2, (k) => g.scale.setScalar(1 + k * 0.5), { done: () => (g.visible = false) });
  c.hop(1.5);
  tween(0.8, (k) => {
    seatOf(s, p1);
    c.root.position.set(mix(p0.x, p1.x, smooth(k)), mix(p0.y, p1.y, k * k) + sin(k * PI) * 1.3, mix(p0.z, p1.z, smooth(min(1, k * 1.5))) + sin(k * PI) * 0.6);
  }, { delay: 0.12, done: () => { f.on = true; c.hop(1.4); bump.v -= 2; S.boing(pan(W.bk.x)); fx.stars(c.root.position.x, 2.6, LANE + 0.6, 6); } });
}
function runRiders() {
  riders.forEach((f, s) => {
    if (!f || !f.on) return;
    const r = f.c.root;
    if (phase === 'shop' || phase === 'full' || phase === 'go') { seatOf(s, r.position); r.position.y += basket.g.position.y; r.rotation.z = clamp(-W.bk.vx * 0.02, -0.3, 0.3); f.c.up = hold.length ? 0.7 : 0; }
    else if (f.at !== undefined) { r.position.y = f.at + (G.rise || 0) * 0.95; r.rotation.z = 0; f.c.up = 0; }
  });
}
function ridersOff() {
  // At the checkout they stand beside the shopkeeper and watch.
  riders.forEach((f, s) => {
    if (!f) return;
    const r = f.c.root, p0 = r.position.clone(), x = REG + (s ? 1 : -1) * 2.5;
    f.on = false;
    f.at = undefined;
    r.rotation.z = 0;
    tween(0.6, (k) => r.position.set(mix(p0.x, x, k), mix(p0.y, 2.1, k) + sin(k * PI) * 1.8, mix(p0.z, 0.55, k)), { done: () => { f.on = true; f.at = 2.1; f.c.hop(1); f.c.cheer(1.2); } });
  });
}

/* ================= the picnic ================= */
const PS = 1.5, spread = [new Spring(0.14, 150, 13), new Spring(0.14, 150, 13)];
const guest = { c: puppy, d: {}, ate: 0 };
let autoT = 0;
function picnicSeat(i, n) {
  // Behind the cloth, from the middle outwards; more than five make a second row. The last place in front is the puppy's.
  const front = n > 6 ? ceil(n / 2) : n, dog = i === n - 1, m = i < front - 1 || dog ? front : n - front, j = dog ? front - 1 : i < front - 1 ? i : i - (front - 1);
  const gap = min(2.3, 10.4 / front), k = ceil(j / 2) * (j & 1 ? 1 : -1), back = i >= front - 1 && !dog;
  // The second row sits on the log, in the gaps of the first.
  const x = (k - (m & 1 ? 0 : 0.5) + (back && m === front ? -0.5 : 0)) * gap;
  return V(PIC + x, back ? 0.62 : 0, back ? -1.7 : 0.3);
}
function goPicnic() {
  setPhase('stroll');
  const first = riders.filter(Boolean), { from, all, leave } = join();
  leave.forEach((f, i) => {
    // Up the hill, hopping, to a place of their own.
    const r = f.c.root, q = folk[folk.length - leave.length + i], x = PIC + 3 + i * 1.5;
    q.g.visible = false;
    r.scale.setScalar(PS);
    tween(3.4, (k) => { const u = clamp(k * 1.5 - 0.5); r.position.set(mix(x, q.p.x, u), mix(0, q.p.y, u) + abs(sin(k * 24)) * 0.4, mix(2, q.p.z, u)); r.scale.setScalar(mix(PS, 1.02, u)); f.c.update(1 / 60); }, { ease: (t) => t, done: () => { r.removeFromParent(); q.g.visible = true; q.y.v += 5; fx.stars(q.p.x, q.p.y + 1, q.p.z + 0.5, 6); } });
  });
  friends.sort((a, b) => (first.includes(b) || all.includes(b)) - (first.includes(a) || all.includes(a)));
  friends.forEach((f, i) => { f.ate = 0; f.seat = picnicSeat(i, friends.length + 1); f.c.up = 0; f.c.root.rotation.set(0, 0, 0); if (!all.includes(f)) { f.c.root.position.copy(f.seat); f.c.root.scale.setScalar(PS); } });
  guest.ate = 0;
  guest.seat = picnicSeat(friends.length, friends.length + 1);
  spread.forEach((s, i) => { s.x = s.to = 0.14; s.v = 0; s.done = s.dog = false; cloth.set(i, 0.14); });
  G.cloth = null;
  setLight(2, 2.4);
  puppy.busy = true;
  puppy.walk = 1;
  const p0 = puppy.root.position.clone(), carry0 = belts.map((g) => [g, g.mesh.position.x - g.bag.position.x, g.mesh.position.y - g.bag.position.y, g.mesh.position.z - g.bag.position.z]), b0 = bags.map((b) => b.position.clone());
  S.toss(0);
  tween(2.7, (k) => {
    const e = smooth(k);
    view.x = mix(REG, PIC, e);
    view.zoom = mix(0.74, 0.9, e);
    view.y = mix(3.75, 3.35, e);
    // The two paper bags hop along to the meadow with everything in them.
    bags.forEach((b, i) => b.position.set(mix(b0[i].x, PIC + (i ? 6.1 : -6.1), e), b0[i].y * (1 - e) + abs(sin(k * 15 + i * 1.5)) * 0.35 * (1 - k * k), mix(b0[i].z, 2.4, e)));
    for (const [g, x, y, z] of carry0) g.mesh.position.set(g.bag.position.x + x, g.bag.position.y + y, g.bag.position.z + z);
    all.forEach((f, i) => { const r = f.c.root; r.position.set(mix(from[i].x, f.seat.x, e), mix(from[i].y, f.seat.y, min(1, k * 1.6)) + abs(sin(k * 13)) * 0.5 * (1 - k), mix(from[i].z, f.seat.z, e)); r.scale.setScalar(mix(1.75, PS, e)); f.c.walk = 1; });
    puppy.root.position.set(mix(p0.x, guest.seat.x, e), 0.82 * max(0, 1 - k * 6) + abs(sin(k * 17)) * 0.1, mix(p0.z, guest.seat.z + 0.25, e));
    puppy.root.rotation.y = 1.3 * (1 - smooth(k * 6 - 5));
  }, {
    done: () => {
      all.forEach((f) => (f.c.walk = 0));
      puppy.walk = 0;
      friends.forEach((f) => f.c.cheer(1.5));
      setPhase('cloth');
      S.chime(false);
    },
  });
}
const cnr = V();
function runCloth(dt) {
  if (phase !== 'cloth') { spread.forEach((s, i) => { if (s.x < 1.0001 || abs(s.v) > 0.01) { s.step(dt); cloth.set(i, clamp(s.x, 0.1, 1.06)); } }); return tabs(); }
  let touched = 0;
  spread.forEach((s, i) => {
    const who = [...ptr.values()].find((p) => p.kind === 'corner' && p.obj === i);
    if (who && !s.done && !s.dog) { touched++; s.to = clamp(who.k0 + ((i ? 1 : -1) * (worldAt(who.x, who.y, 3.7).x - who.wx)) / (CLOTH.w * 0.78), 0.14, 1); }
    s.step(dt);
    cloth.set(i, clamp(s.x, 0.1, 1.06));
    if (!s.done && s.x > 0.86) {
      s.done = true;
      s.to = 1;
      s.at = time;
      S.flap(i ? 0.5 : -0.5);
      fx.dust(PIC + (i ? 1 : -1) * CLOTH.w, 0.1, 3.4, 8, 1.6);
      const o = spread[1 - i];
      if (o.done && who && time - o.at < 0.7 && G.cloth !== 'dog') { note('cloth'); S.chord(); fx.rainbow(PIC, 2.2, 4.4); fx.confetti(PIC, 2.5, 3.5, 60, 7); friends.forEach((f) => f.c.cheer(2.5)); }
    }
  });
  // Nobody at the other corner: the puppy takes it in its mouth.
  const grip = (i) => [...ptr.values()].some((p) => p.kind === 'corner' && p.obj === i), left = [0, 1].filter((i) => !spread[i].done);
  const one = left.length ? left.find((i) => !grip(i)) ?? left[0] : -1;
  if (one >= 0) {
    const half = spread[1 - one].done && time - spread[1 - one].at > 1.3;
    if (!puppy.pull && (half || (G.idle > 6 && phaseT > 5 && !touched) || phaseT > 13) && ![...ptr.values()].some((p) => p.kind === 'corner' && p.obj === one && p.t < 6)) dogPull(one);
  } else if (!G.served) { G.served = true; after(0.7, serve); }
  tabs();
}
function tabs() { cloth.tabs.forEach((m, i) => { cloth.corner(i, cnr); m.position.set(cnr.x - PIC, cnr.y + 0.05, cnr.z); m.visible = phase === 'cloth' || phase === 'stroll'; }); }
function dogPull(i) {
  puppy.pull = true;
  spread[i].dog = true;
  G.cloth = 'dog';
  note('dogCloth');
  const r = puppy.root, p0 = r.position.clone();
  puppy.walk = 1;
  S.yip(0);
  cloth.corner(i, cnr);
  const q = cnr.clone();
  tween(0.6, (k) => { r.position.set(mix(p0.x, q.x, k), sin(k * PI) * 0.3, mix(p0.z, 4.6, k)); r.rotation.y = sign(q.x - p0.x) * 1.3; }, {
    done: () => tween(0.75, (k) => { spread[i].to = max(spread[i].to, k * 1.02); r.position.x = PIC + (i ? 1 : -1) * (CLOTH.w * max(0.14, spread[i].x) + 0.2); r.rotation.y = (i ? 1 : -1) * 1.3; }, { done: () => { const p1 = r.position.clone(); r.rotation.y = i ? -1.3 : 1.3; tween(0.6, (k) => r.position.set(mix(p1.x, guest.seat.x, k), sin(k * PI) * 0.4, mix(p1.z, guest.seat.z + 0.25, k)), { done: () => { puppy.pull = false; puppy.walk = 0; r.rotation.y = 0; } }); } }),
  });
}
function serve() {
  setPhase('eat');
  Object.assign(W, { xMid: PIC, xLim: 4.9 });
  Object.assign(W.bk, { x: PIC - 99, vx: 0, ax: 0, d: 0, vd: 0 });
  // First what was just bought. What was kept from the morning follows out of the bags as soon as there is room on the cloth.
  const list = belts.filter((g) => !g.used);
  G.rest = G.day;
  G.day = [];
  G.selfEat = false;
  G.ateT = time;
  belts.filter((g) => g.used).forEach((g) => g.kill());
  belts = [];
  // The big one from the morning belongs in the middle from the start.
  while (G.rest.length && G.rest[0][1] === 'big') list.push(fromBag(G.rest.shift(), list.length));
  G.foods = list.length + G.rest.length;
  list.forEach((g, i) => { g.state = 'wait'; after(0.15 + i * 0.1, () => outOfBag(g, i)); });
  bags.forEach((b) => (b.in.length = 0));
  autoT = 2;
}
function fromBag([name, kind], i) {
  const g = new Good(name, kind), b = bags[i % 2];
  g.bag = b;
  g.mesh.position.set(b.position.x, b.position.y + 1.5, b.position.z);
  return g;
}
function outOfBag(g, i) {
  if (phase !== 'eat') return;
  const b = g.body(), T = 0.95, gy = W.g * 0.8;
  g.age = 0;
  g.mesh.visible = true;
  g.glow(false);
  g.size = g.big ? 0.95 : 1;
  g.state = 'free';
  Object.assign(b, { out: true, air: true, gs: 0.8, z: max(b.z, 2.4) });
  b.vx = (PIC + (g.big ? 0 : mix(-3.8, 3.8, (i * 0.618 + 0.2) % 1)) - b.x) / T;
  b.vz = (mix(1.95, 3.75, (i * 0.382) % 1) - b.z) / T;
  b.vy = (0.6 - b.y - 0.5 * gy * T * T) / T;
  b.wz = rnd(-3, 3);
  g.bag.sq.v += 3;
  S.toss(pan(b.x));
}
const mouth = (e, out) => out.set(e.c.root.position.x, e.c.root.position.y + (e === guest ? 0.85 : 0.98) * e.c.root.scale.x, e.c.root.position.z + 0.45);
const eaters = () => [...friends, guest], mv = V();
function eaterNear(b, r) {
  // Judged the way it looks on the screen, not by depth.
  const s = toScreen(b.x, b.y, b.z), x = s.x, y = s.y, u = upx() / view.zoom;
  let best = null, bd = r * u;
  for (const e of eaters()) { mouth(e, mv); const q = toScreen(mv.x, mv.y, mv.z), d = hypot(q.x - x, q.y - y); if (d < bd) { bd = d; best = e; } }
  return best;
}
const likes = (e, n) => e.d.hat === n || e.loves === n;
function hungry(g) {
  const n = g.big ? g.def.mini : g.name;
  const full = (e) => e.ate - likes(e, n) * 1.5 + (g.share && g.share.e === e ? 9 : 0);
  return eaters().sort((a, b) => full(a) - full(b) || abs(a.c.root.position.x - g.mesh.position.x) - abs(b.c.root.position.x - g.mesh.position.x))[0];
}
function feed(g, e) {
  if (g.ptr) G.selfEat = false;
  g.state = 'eat';
  g.drop();
  g.glow(false);
  e.ate++;
  G.eaten++;
  G.ateT = time;
  const n = g.name, m = g.mesh, p0 = m.position.clone(), s0 = g.size, best = likes(e, n), p1 = V(), h = pan(e.c.root.position.x);
  note(best ? 'favourite' : 'feed');
  if (g.share) {
    // The two halves of one thing, eaten by two friends.
    const o = g.share.e;
    if (o && o !== e) { note('share'); after(0.95, () => { for (const q of [o, e]) { q.c.hop(2); q.c.cheer(2.4); mouth(q, mv); fx.hearts(mv.x, mv.y + 0.8, mv.z, 6); } S.yum(0); }); }
    g.share.e = e;
  }
  e.c.up = 1;
  e.c.look = 0;
  const at = () => mouth(e, p1);
  tween(0.42, (k) => { at(); m.position.set(mix(p0.x, p1.x, k), mix(p0.y, p1.y, k) + sin(k * PI) * 0.9, mix(p0.z, p1.z, smooth(k))); m.rotation.z += 0.05; g.size = mix(s0, 0.72, k); }, {
    done: () => [0, 1, 2].forEach((i) => after(i * 0.24, () => {
      at();
      m.position.copy(p1);
      g.size = [0.55, 0.36, 0][i];
      g.sq.v += 5;
      e.c.hop(0.7);
      e.c.nod.v += 4;
      S.munch(i, h);
      for (let j = 0; j < 4; j++) fx.puff.spawn({ x: p1.x + rnd(-0.2, 0.2), y: p1.y - 0.1, z: p1.z + 0.35, vx: rnd(-1.4, 1.4), vy: rnd(0.4, 1.8), vz: rnd(0, 0.8), g: -6, drag: 1.5, s: rnd(0.05, 0.09), life: 0.55, col: g.def.col });
      if (i < 2) return;
      g.kill();
      e.c.up = 0;
      e.c.cheer(best ? 2.4 : 1.2);
      fx.hearts(p1.x, p1.y + 0.7, p1.z, best ? 9 : 4);
      if (best) { S.yum(h); e.c.hop(2); }
      bloom(best ? 2 : 1);
    })),
  });
}
function biteBig(g) {
  // Too big for one: everybody takes a bite at the same time.
  if (g.bites >= 4 || g.cool > time) return;
  g.bites = (g.bites || 0) + 1;
  g.cool = time + 0.45;
  note('bigBite');
  G.eaten++;
  G.ateT = time;
  eaters().forEach((e, i) => after(i * 0.03, () => { e.c.hop(1); e.c.nod.v += 5; e.c.cheer(0.8); }));
  S.munch(g.bites, pan(g.mesh.position.x));
  S.munch(g.bites + 1, pan(g.mesh.position.x));
  g.sq.v += 6;
  const s0 = g.size, s1 = g.bites >= 4 ? 0.01 : s0 * 0.8;
  tween(0.2, (k) => (g.size = mix(s0, s1, k)), { done: () => { if (g.bites >= 4) { g.state = 'eat'; g.kill(); } } });
  for (let j = 0; j < 12; j++) fx.puff.spawn({ x: g.mesh.position.x + rnd(-0.6, 0.6), y: rnd(0.4, 1.4), z: g.mesh.position.z + 0.7, vx: rnd(-2.4, 2.4), vy: rnd(1, 3.5), vz: rnd(0, 1.4), g: -7, drag: 1.2, s: rnd(0.07, 0.13), life: 0.8, col: g.def.col });
  bloom(2);
}
const FKEY = 'o05-flowers';
function bloom(n) {
  for (let i = 0; i < n; i++) after(i * 0.16, () => {
    note('bloom');
    const p = flowers.add();
    S.bloom(flowers.n);
    if (folk.length) pick(folk).y.v += 5;
    if (p) fx.stars(p.x, 0.75, p.z + 0.2, 5, 0xffffff, 2);
    try { localStorage.setItem(FKEY, flowers.n); } catch (e) { /* private mode */ }
  });
}
function runEat(dt) {
  const foods = goods.filter((g) => g.state === 'free' || g.state === 'held' || g.state === 'pair' || g.state === 'eat' || g.state === 'wait');
  const seen = new Set();
  for (const g of foods) {
    if (!g.b || g.big) continue;
    if (g.state === 'held') { const e = eaterNear(g.b, 2.0); if (e) { seen.add(e); e.c.look = clamp((g.b.x - e.c.root.position.x) * 0.5, -0.6, 0.6); } }
    else if (g.state === 'free' && g.b.air && g.b.vy < 3 && g.age > 0.5) { const e = eaterNear(g.b, 0.62); if (e && !g.served0) feed(g, e); }
  }
  for (const e of eaters()) if (!goods.some((g) => g.state === 'eat')) { e.c.up = seen.has(e) ? 1 : 0; if (!seen.has(e)) e.c.look = 0; }
  for (const g of goods) if (g.state === 'free') { g.age += dt; if (g.b && !g.b.air) g.served0 = false; }
  if (G.rest.length && foods.length < 8 && (G.restT = (G.restT || 0) - dt) <= 0) { G.restT = 0.28; outOfBag(fromBag(G.rest.shift(), G.rest.length), G.rest.length); }
  // Left alone, they help themselves, one at a time.
  if ((G.idle > 5 || min(phaseT, time - G.ateT) > 11 || G.selfEat) && (autoT -= dt) <= 0) {
    if (G.idle <= 5) G.selfEat = true;
    autoT = 0.95;
    const g = goods.find((q) => q.state === 'free' && q.b && !q.b.air);
    if (g) g.big ? biteBig(g) : feed(g, hungry(g));
    else {
      // Only something that a finger will not let go of: somebody eats it out of the hand.
      const h = goods.find((q) => q.state === 'held' && q.heldT > 7);
      if (h) { h.ptr.kind = 'none'; h.ptr = null; feed(h, hungry(h)); }
    }
  }
  if (!foods.length && !G.rest.length && phaseT > 2.5) {
    setPhase('eve');
    note('picnic');
    S.thanks();
    eaters().forEach((e, i) => after(i * 0.06, () => { e.c.cheer(3); e.c.hop(1.4); e.c.up = 0; }));
    fx.confetti(PIC - 4, 6.5, 1.5, 50, 5);
    fx.confetti(PIC + 4, 6.5, 1.5, 50, 5);
    after(3.4, closeDoors);
  }
}
function closeDoors() {
  // The doors slide shut on the day, and open again on the next morning.
  setPhase('close');
  releaseAll();
  S.door();
  const z0 = view.zoom, y0 = view.y;
  doors.forEach((d) => { d.open = 0; d.visible = true; d.shake.x = d.shake.v = 0; d.position.z = 6.1; scene.add(d); });
  hosts.forEach((h) => { h.hi = 0; h.cheer(1.5); });
  tween(1.25, (k) => { doors.forEach((d) => (d.position.x = PIC + d.side * 11.5 * (1 - k))); view.zoom = mix(z0, 1.3, k); view.y = mix(y0, 3.95, k); }, { ease: smooth, done: nextDay });
}
function nextDay() {
  G.trip++;
  G.days = (G.days || 0) + 1;
  note('newDay');
  for (const g of [...goods]) if (g.state !== 'shelf' && g.state !== 'top') g.kill();
  view.x = 0;
  doors.forEach((d) => (d.position.x = 0));
  bags.forEach((b, i) => { b.position.set(REG + (i ? 5.2 : -5.2), 0.12, 5.0); b.in.length = 0; });
  G.served = false;
  seatFriends();
  puppy.busy = false;
  puppy.pull = false;
  puppy.walk = 0;
  puppy.root.rotation.y = 0.5;
  dogX = -3.2;
  puppy.root.position.set(-3.2, 0, LANE + 1);
  newTrip();
  setLight(0);
  day0 = time;
  S.chime(true);
  setPhase('door');
}
let day0 = 0;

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
  const p = { id, x, y, sx: x, sy: y, t: 0, kind: 'none', obj: null, no: fingerNo++, used: false, hand: 0 };
  p.hand = handOf(p);
  ptr.set(id, p);
  G.idle = 0;
  const u = upx(), w = worldAt(x, y, 8);
  fx.halo(w.x, w.y, 8, HAND[p.hand], 0.14, 1.8, 0.35);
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
  if (phase === 'cloth') {
    const i = near(x, y, [0, 1], (n) => cloth.corner(n, cnr), 1.7 * u);
    if (i !== null && !spread[i].done && ![...ptr.values()].some((q) => q !== p && q.kind === 'corner' && q.obj === i)) { Object.assign(p, { kind: 'corner', obj: i, used: true, k0: spread[i].x, wx: worldAt(x, y, 3.7).x }); S.touch(i ? 0.6 : -0.6); return; }
  }
  if (phase === 'eat') {
    const h = near(x, y, goods, (g) => g.state === 'held' && !g.half && g.ptr !== p && g.b, 1.0 * u), l = near(x, y, goods, (g) => g.state === 'free' && !g.big && g.b, 0.85 * u);
    if (h && !(AREA && l && farther(h.b, l.b, p))) { p.used = true; clash(p, h.ptr, 'item'); startPair(h, h.ptr, p); return; }
    if (l) { p.used = true; pickUp(l, p); return; }
    const B = near(x, y, goods, (g) => g.state === 'free' && g.big && g.b, 1.3 * u);
    if (B) { p.used = true; biteBig(B); return; }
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
  if (!pokePeople(p, u)) S.touch(pan(w.x));
}
function pokePeople(p, u) {
  const c = near(p.x, p.y, [puppy, keeper, ...(phase === 'shop' ? [] : friends.map((f) => f.c))], (q) => ({ x: q.root.position.x, y: q.root.position.y + (q === keeper ? 2 : 0.8 * q.root.scale.x), z: q.root.position.z }), 1.0 * u);
  if (!c && (phase === 'cloth' || phase === 'eat' || phase === 'eve')) {
    const f = near(p.x, p.y, folk, (q) => ({ x: q.p.x, y: q.p.y + 0.8, z: q.p.z }), 0.7 * u);
    if (f) { p.used = true; f.y.v += 6; S.friend(folk.indexOf(f) % 5, pan(f.p.x)); fx.hearts(f.p.x, f.p.y + 1.6, f.p.z + 0.5, 3); return true; }
  }
  if (!c) return false;
  c.cheer(1.2);
  c.hop(1);
  const r = c.root.position;
  fx.hearts(r.x, r.y + (c === keeper ? 3 : 1.4), r.z + 0.5, 4);
  c === puppy ? S.yip(pan(r.x)) : S.friend(1, pan(r.x));
  return true;
}
// Is this finger nearer to b than to a?
function farther(a, b, p) {
  const s = toScreen(a.x, a.y, a.z), d = hypot(s.x - p.x, s.y - p.y), q = toScreen(b.x, b.y, b.z);
  return d > 0.5 * upx() && hypot(q.x - p.x, q.y - p.y) < d;
}
// Two people on one thing at the same moment: kept in a list for the measurement in METHOD2.md.
const clashes = [];
const clash = (p, q, kind) => { if (q && q !== p) clashes.push({ t: time, a: q.id, b: p.id, kind }); };
function downShop(p, u) {
  const { x, y } = p;
  const free = near(x, y, goods, (g) => g.state === 'free' && !g.big && g.b && !g.b.inB && g.b, 0.78 * u);
  const front = near(x, y, slots, (s) => s.front && s.front.ready && s.front.state === 'shelf' && s.front.home, 1.2 * u);
  // 1. Something the other person is holding: tug of war.
  const h = near(x, y, goods, (g) => g.state === 'held' && !g.half && !g.big && g.ptr !== p && g.b, 1.0 * u);
  if (h) {
    // Both tapped the same pile at once: there is enough for both, so the first one flies off and the next moves up.
    if (AREA && h.slot && !h.moved && h.heldT < 0.35) {
      const s = h.slot, q = h.ptr;
      note('both');
      toss(h);
      q.kind = 'none';
      q.obj = null;
      refill(s);
      s.front.ready = true;
      p.used = true;
      pickUp(s.front, p);
      return;
    }
    // Not aimed at it: take the free thing that is nearer to the finger.
    const alt = AREA && ((free && farther(h.b, free.b, p)) || (front && farther(h.b, front.front.home, p)));
    if (!alt) { p.used = true; clash(p, h.ptr, 'item'); startPair(h, h.ptr, p); return; }
  }
  // 2. The big one, wherever it is.
  if (bigFree()) { const m = big.g.mesh.position, c = toScreen(m.x, m.y, m.z); if (hypot(c.x - x, c.y - y) < 1.12 * u) { clash(p, big.hands[0], 'big'); grabBig(p); return; } }
  // 3. Something loose in the air or on the floor.
  if (free) { p.used = true; pickUp(free, p); free.moved = true; free.scooped = false; return; }
  // 4. The basket, with generous edges around both grips, unless the finger is plainly on a cupboard.
  const w = worldAt(x, y, LANE + 1), bk = W.bk, bw = BK.hw + bk.d, dx = abs(w.x - bk.x), inY = w.y < BK.rim + 0.75 && w.y > -0.7, ci = cupAt(x, y);
  const grip = AREA && dx < bw + 1.05 && w.y > BK.rim - 0.75; // the whole handle counts as basket, as it looks
  if (dx < bw + (grip ? 1.05 : 0.95) && inY && (grip || !(ci >= 0 && dx > bw + 0.62))) { p.used = true; clash(p, hold[0], 'basket'); grabBasket(p); return; }
  // 5. The cupboards.
  if (ci >= 0) { const o = [...ptr.values()].find((q) => q !== p && q.kind === 'blind' && q.obj === ci); if (o && !(blinds[ci].open.x > 0.5)) clash(p, o, 'blind'); touchCup(ci, p); return; }
  // 6. A wish: the friend shows where it is.
  const c = near(x, y, [0, 1].filter((s) => wishes[s]), (s) => clouds[s].position, 0.62 * u);
  if (c !== null) { p.used = true; showWish(c); return; }
  // 7. Friends on top.
  const f = near(x, y, friends, (q) => ({ x: q.c.root.position.x, y: q.c.root.position.y + 0.55, z: q.c.root.position.z }), 0.6 * u);
  if (f) { p.used = true; if (f.cool <= 0) friendToss(f); else { f.c.hop(1); f.c.cheer(0.6); S.friend(2, pan(x)); } return; }
  // 8. The shelf: the nearest thing within reach of the finger.
  if (front) { p.used = true; takeTurn(front.x, p.hand); pickUp(front.front, p); return; }
  if (!pokePeople(p, u)) S.touch(pan(w.x));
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
  else if (p.kind === 'corner') { const s = spread[p.obj]; if (!s.done) s.to = clamp(s.x, 0.14, 1); }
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
const hint = { t: 0, kind: null, cool: 2.5, slot: null, blind: -1 };
function hideMits() { hint.kind = null; hint.push = false; hint.blind = -1; mits.forEach((m) => (m.visible = false)); }
function runHints(dt) {
  if (phase === 'cloth' || phase === 'eat') return meadowHints();
  if (phase !== 'shop') return;
  const active = [...ptr.values()].some((p) => p.used);
  hint.cool -= dt;
  // Held for a moment by one person: the other mitten offers to pull.
  const h = goods.find((g) => g.state === 'held' && !g.half && g.moved && g.heldT > 0.7);
  if (h && G.splits < 3) {
    const m = mits[1 - h.ptr.hand], s = h.b.x > 0 ? -1 : 1, k = (time * 0.9) % 1;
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
    } else if (hint.kind === 'blind') {
      // The pink mitten lifts the cloth and keeps it up; the sky one takes the thing out.
      if (active || t > 3.4) { hideMits(); hint.cool = 8; return; }
      const s = hint.slot, a = mits[0], b = mits[1], up = smooth((t - 0.4) * 2.5), y0 = 2.3 + blinds[s.cup].tab.position.y - 0.45, sc = smooth(min(t * 4, (3.4 - t) * 4)) * 1.1, tap = smooth(clamp((t - 1.5) / 0.35));
      a.visible = b.visible = true;
      if (up > 0.1) hint.blind = s.cup;
      a.position.set(s.x - 0.35, y0, 1.7); a.rotation.set(-0.2, 0, 0.25);
      b.position.set(s.x + 1.1 - tap * 0.7, 0.75 + tap * 0.15, 2.2 - tap * 0.6); b.rotation.set(-0.3, 0, -0.35);
      a.scale.setScalar(max(0.001, sc)); b.scale.setScalar(max(0.001, sc));
      if (t > 1.9 && !hint.did) { hint.did = true; if (s.front && s.front.ready && s.front.state === 'shelf') toss(s.front); }
      if (t > 2.0) { hint.pushX = s.x; hint.push = true; }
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
  const cup = cups.filter((s) => s.front && s.front.ready && abs(s.x - W.bk.x) > 2.6);
  if (!active && G.idle > 3.6 && G.fill >= 2 && G.blinds < 2 && cup.length) { hint.slot = pick(cup); start('blind'); }
  else if (!active && G.idle > 3.2 && G.fill < 2) { hint.slot = pick(slots.filter((s) => s.front && abs(s.x) > 1 && abs(s.x) < 4)); if (hint.slot) start('play'); }
  else if (!active && G.idle > 7) { hint.slot = pick(slots.filter((s) => s.front && abs(s.x) < 4)); if (hint.slot) start('play'); }
  else if (big && big.g.state === 'top' && G.stretches < 3 && hold.length === 0 && phaseT > (G.stretches ? 24 : 9) && (duo() || G.trip > 0)) start(G.lifts <= G.stretches && G.trip ? 'lift' : 'wide');
}

function meadowHints() {
  mits.forEach((m) => (m.visible = false));
  hint.kind = null;
  if (phase === 'cloth') {
    // One mitten at each corner, pulling outwards.
    spread.forEach((s, i) => {
      if (s.done || puppy.pull || [...ptr.values()].some((p) => p.kind === 'corner' && p.obj === i)) return;
      const m = mits[i], k = (time * 0.7) % 1, d = i ? 1 : -1;
      cloth.corner(i, cnr);
      hint.kind = 'corner';
      m.visible = true;
      m.position.set(cnr.x + d * (0.15 + smooth(k * 1.5 - 0.2) * 1.3), cnr.y + 0.35, cnr.z + 0.5);
      m.rotation.set(-0.3, 0, -d * 0.5);
      m.scale.setScalar(max(0.001, smooth(min(k * 7, (1 - k) * 7)) * 1.25));
    });
  } else if (G.idle > 2.2 && G.idle < 5 && phaseT > 2.4) {
    const g = goods.find((q) => q.state === 'free' && !q.big && q.b && !q.b.air);
    if (!g) return;
    const m = mits[0], e = hungry(g), k = clamp((G.idle - 2.2) / 2.6), t = smooth(k * 1.6 - 0.3);
    mouth(e, mv);
    hint.kind = 'feed';
    m.visible = true;
    m.position.set(mix(g.b.x, mv.x, t), mix(g.b.y + 0.3, mv.y, t), mix(g.b.z + 0.8, 1.6, t));
    m.rotation.set(-0.3, 0, 0.25);
    m.scale.setScalar(max(0.001, smooth(min(k * 8, (1 - k) * 8)) * 1.1));
  }
}

/* ================= per frame ================= */
function syncGood(g, dt) {
  const m = g.mesh, b = g.b;
  if (b) { m.position.set(b.x, b.y, b.z); m.quaternion.set(b.qx, b.qy, b.qz, b.qw); }
  const q = dt ? g.sq.step(dt) : g.sq.x, s = g.size;
  if (g.bites) m.position.y -= 0.95 * (1 - s);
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
    runTurns(dt);
    for (const g of goods) if (g.state === 'held') carry(g, dt);
    for (const q of [...pairs]) runPair(q, dt);
    if (big && big.g.state === 'lift') carryBig(dt);
    runBasket(dt);
    W.step(dt);
    afterBasket(dt);
    checkGoods(dt);
    runHints(dt);
  } else if (phase === 'eat') {
    for (const g of goods) if (g.state === 'held') carry(g, dt);
    for (const q of [...pairs]) runPair(q, dt);
    W.step(dt);
    runEat(dt);
  }
  if (phase === 'cloth' || phase === 'eat') runHints(dt);
  if (view.x < 14) { runCups(dt); runWishes(dt); }
  if (view.x > 38) { runCloth(dt); flowers.step(dt); runFolk(dt); }
  runMarks();
  for (const g of goods) if (g.state !== 'ride') syncGood(g, dt);
  if (big && big.g.state === 'top') {
    const w = big.wob.step(dt), m = big.g.mesh;
    m.rotation.z = w * 0.22 + sin(time * 1.1) * 0.02;
    m.position.x = w * 0.1;
    big.y0 ??= m.position.y;
    big.lift = damp(big.lift || 0, 0, 6, dt);
    m.position.y = big.y0 + big.lift * 0.3;
  }
  runRiders();
  for (const f of friends) { f.cool -= dt; f.c.update(dt); }
  runDog(dt);
  if (puppy.hang !== undefined) puppy.root.position.y = GRIP.y - pull[puppy.hang].x * GRIP.run - 1.15;
  if (view.x > 12 && phase !== 'close') {
    keeper.look = clamp(([...ptr.values()][0] ? worldAt([...ptr.values()][0].x, [...ptr.values()][0].y, 3).x - REG : 0) * 0.08, -0.5, 0.5);
    keeper.update(dt);
    belt.position.x = REG + (phase === 'line' || phase === 'scan' ? ((time * 0.35) % 0.4) : 0);
    for (const b of bags) { const q = b.sq.step(dt), n = b.in.length; b.scale.set(1.12 + min(n, 9) * 0.012 - q * 0.3, 1.08 + q, 1.12 + min(n, 9) * 0.03 - q * 0.3); }
    runBall(dt);
    for (const c of caps) { if (!c.open) { const q = c.sq.step(dt); c.t += dt; if (c.ready) { c.g.scale.set(1 - q * 0.5, 1 + q, 1 - q * 0.5); c.g.rotation.z = sin(c.t * 9) * 0.1 * max(0, sin(c.t * 2.2)); } } else if (c.f && phase !== 'back') c.f.update(dt); }
    if (phase === 'scan') {
      // Touching beside the last few things must not keep everybody waiting: what counts is that nothing rang.
      const quiet = min(phaseT, time - G.scanT);
      if (G.idle > 2.5 || quiet > 3) { const g = belts.find((q) => q.state === 'line'); if (g) { const m = mits[0], k = (time * 0.8) % 1; m.visible = true; m.scale.setScalar(1); m.position.set(mix(g.to.x - 0.2, g.to.x + 3, smooth(k)), g.to.y - 0.3, g.to.z + 0.9); m.rotation.set(-0.3, 0, 0.3); } } else mits[0].visible = false;
      if (quiet > 6) G.self = true; // from here on they ring by themselves, until a finger finds one again
      if ((G.idle > 6.5 || G.self) && time - G.scanT > 0.7) { const g = belts.find((q) => q.state === 'line'), i = G.idle; if (g) { scan(g, null); G.idle = i; } }
    }
    if (phase === 'gift') caps.forEach((c) => { if (c.ready && !c.open) { c.wait = (c.wait || 0) + dt; if (c.wait > 5) openCap(c); } });
    if (phase === 'hello' && (G.byeT += dt) > 3.6 && (G.idle > 1.3 || G.byeT > 10)) { G.byeT = -99; G.trip % 2 ? goPicnic() : goHome(); }
  } else if (ball.g.visible) { PB.on = false; ball.g.visible = false; ball.ropes.forEach((r) => (r.visible = false)); }
  if (phase === 'door') doors.forEach((d, i) => {
    d.shake.step(dt);
    const k = max(0, sin(time * 3.4)) * 0.12;
    d.mt.position.x = d.side * (1.25 + k * (d.open ? 0 : 1.6));
    d.mt.rotation.z = -d.side * (0.15 + k);
    if (!d.open) d.position.x = d.side * abs(d.shake.x) * 0.3;
    if (time - day0 > 1 + i * 2.2 && !hosts[i].hi) { hosts[i].hi = 1; hosts[i].wave = 2; }
  });
  doors.forEach((d, i) => { if (d.visible) hosts[i].update(dt); });
  fx.step(dt);
  S.level = phase === 'shop' ? (G.fill < G.cap * 0.3 ? 0 : G.fill < G.cap * 0.65 ? 1 : 2) + (hold.length > 1 ? 1 : 0) : phase === 'ball' ? 2 : phase === 'eat' ? min(3, floor(G.eaten / 4)) : 3;
  S.mode = phase === 'scan' || phase === 'line' || phase === 'pay' ? 'reg' : view.x > 38 ? 'eve' : 'shop';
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
  const ok = (d) => d && ITEMS[d.hat] && ITEMS[d.hold] && /^(bunny|bear|mouse|frog|penguin)$/.test(d.kin);
  for (const d of old.slice(-10)) if (ok(d)) { d.n = +d.n || 0; addFriend(d); G.born = max(G.born, d.n + 1); }
  for (const d of JSON.parse(localStorage.getItem(FOLK) || '[]').slice(-FOLKS)) if (ok(d)) settle(d);
} catch (e) { /* start with an empty shelf */ }
try { const n = clamp(floor(+localStorage.getItem(FKEY) || 0), 0, flowers.cap); for (let i = 0; i < n; i++) flowers.add(true); } catch (e) { /* bare lawn */ }
seatFriends();
setLight(0);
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
  window.__o05 = { folk, G, W, cups, blinds, wishes, riders, clashes, spread, cloth, flowers, eaters, mouth: (e) => { const v = V(); mouth(e, v); return v; }, PIC, CUPS, goods, slots, friends, hold, pairs, ptr, view, S, PB, pull, get caps() { return caps; }, get belts() { return belts; }, get big() { return big; }, get hint() { return hint; }, get phase() { return phase; }, basket, puppy, down, move, up, update, toScreen: (x, y, z) => { const s = toScreen(x, y, z); return [s.x, s.y]; }, render: () => gl.render(scene, cam), info: gl.info, GRIP, REG, LANE };
}
if (!/[?&]debug=step/.test(location.search)) requestAnimationFrame(loop);
else { update(1 / 60); while (later.length) warm(); gl.render(scene, cam); }
document.documentElement.dataset.ready = '1';
