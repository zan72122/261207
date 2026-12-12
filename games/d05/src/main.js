// d05 ベッドの ジャンプけんさかん — main loop, physics of the little inspector, input.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { setMaxAniso, starTexture, arrowTexture } from './textures.js';
import { initAudio, sfx } from './audio.js';
import { BED_TYPES, Bed } from './bed.js';
import { Pillow } from './pillows.js';
import { Girl } from './girl.js';
import { Feathers } from './feathers.js';
import { Card, STARS } from './card.js';
import { Room, BAY } from './room.js';
import { Robot } from './robot.js';

const GRAV = 9.0;
const MAX_LEVEL = 4;
const HOME_Z = 0.14;

// ---------------- renderer / scene ----------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: (window.devicePixelRatio || 1) < 2, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
setMaxAniso(renderer.capabilities.getMaxAnisotropy());
let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(pixelRatio);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xdfeefa);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;

const camera = new THREE.PerspectiveCamera(36, 4 / 3, 0.1, 60);
let camDist = 5.6;

const hemi = new THREE.HemisphereLight(0xe6f0ff, 0xcfb48f, 0.95);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0dc, 2.7);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera; sc.left = -3.8; sc.right = 3.8; sc.top = 3.4; sc.bottom = -2.6; sc.near = 1; sc.far = 18;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3;
scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight(0xdfeaff, 0.45);
scene.add(fill); scene.add(fill.target);

// ---------------- world ----------------
const room = new Room(scene);
const beds = BED_TYPES.map((_, i) => new Bed(i, scene));
const allPillows = [];
for (const b of beds) {
  b.bay = room.makeBay(b.group);
  b.card = new Card(b);
  b.pillows = b.type.pillows.map((d) => new Pillow(d, b, scene));
  b.pendingStars = 0;
  b.slot = null;
  allPillows.push(...b.pillows);
}
const feathers = new Feathers(scene);
const robot = new Robot(scene);
const girl = new Girl(scene);

const mod = (a, n) => ((a % n) + n) % n;
let cur = 0;
function bedForSlot(slot) { return beds[mod(slot, beds.length)]; }
function placeBeds(c) {
  // keep the 4 bays the camera can see; only beds out of view are moved
  const view = Math.ceil((camX - 4.9) / BAY);
  const s0 = Math.max(c - 2, Math.min(c - 1, view));
  for (let i = s0; i <= s0 + 3; i++) {
    const b = bedForSlot(i);
    if (b.slot === i) continue;
    b.slot = i;
    b.group.position.x = i * BAY;
    b.field.reset(); b.updateMesh(true);
    feathers.clearBed(b);
    b.card.reset(); b.pendingStars = 0;
    for (const p of b.pillows) p.reset();
  }
}
const curBed = () => bedForSlot(cur);

// flying stars & next-arrow
const starTex = starTexture();
const flying = [];
const arrow = new THREE.Sprite(new THREE.SpriteMaterial({ map: arrowTexture(), transparent: true, depthWrite: false }));
arrow.scale.set(0.55, 0.55, 1); arrow.visible = false; scene.add(arrow);

// ---------------- the inspector's state ----------------
const P = {
  x: 0.1, y: 1.0, z: HOME_Z, vx: 0, vy: 0, contact: false, bed: null, base: 0,
  level: 0, queued: 0, auto: false, targetX: 0.1, mode: 'bed', big: false, landV: 0,
};
let now = 0, lastInput = -1e9, userStarted = false;
let autoTimer = 1.4, autoCount = 0, autoBurst = 4;
let cheerT = 0, doneT = -1, shake = 0;
let camX = 0, camLookY = 0.98, camY = 2.75;
placeBeds(cur);

function bedUnder(x, z) {
  for (const b of beds) if (b.field.inside(x - b.x, z, 0.04)) return b;
  return null;
}

function landing(b, vin, s) {
  P.contact = true; P.bed = b; P.base = s; P.landV = vin;
  if (P.mode === 'hop') { P.mode = 'bed'; }
  const lx = P.x - b.x;
  if (vin > 0.9) {
    const k = Math.min(1.4, (vin - 0.9) / 3.4);
    const n = Math.round(b.type.featherAmt * k * 13);
    if (n > 0) { feathers.emit(P.x, s + 0.03, P.z, n, 0.8 + k * 0.5, 1.2 + vin * 0.35, b.type.key === 'fluffy' ? 0.55 : 0.35); }
    feathers.kickBed(b, lx, P.z, vin * 0.7);
    for (const p of b.pillows) {
      const dx = p.pos.x - P.x, dz = p.pos.z - P.z; const d = Math.hypot(dx, dz);
      const f = vin * Math.exp(-d / 0.85) * (b.type.key === 'air' ? 1.25 : 1);
      if (f > 0.8) p.jolt(f * 0.55, Math.sign(dx) * f * 0.1, (Math.random() - 0.5) * f * 3.2);
    }
    sfx.land(b.type.key, vin / 4.5);
    room.shake(vin / 5);
    shake = Math.min(0.03, vin * 0.004);
    if (b === curBed() && vin > 2.0 && !b.card.stamped && b.card.stars + b.pendingStars < STARS) spawnStar(b);
    if (b.type.key === 'water' && vin > 1.5) sfx.ripple();
  }
}

function takeoff() {
  const b = P.bed;
  const capLevel = P.auto ? 2 : MAX_LEVEL;
  P.level = Math.min(capLevel, P.level + P.queued);
  const H = (0.25 + 0.2 * P.level) * b.type.phys.hMul;
  P.vy = Math.sqrt(2 * GRAV * H);
  P.contact = false; P.queued = 0;
  const T = (2 * P.vy) / GRAV;
  P.vx = Math.max(-1.3, Math.min(1.3, (P.targetX - P.x) / T));
  P.big = P.level >= 3;
  sfx.jump(P.level);
}

function stepGirl(h) {
  const cb = curBed();
  if (!P.contact) {
    P.vy -= GRAV * h;
    P.y += P.vy * h; P.x += P.vx * h;
    if (P.mode === 'bed') {
      const lo = cb.x - cb.type.L / 2 + 0.45, hi = cb.x + cb.type.L / 2 - 0.22;
      if (P.x < lo) { P.x = lo; P.vx = Math.abs(P.vx) * 0.3; }
      if (P.x > hi) { P.x = hi; P.vx = -Math.abs(P.vx) * 0.3; }
    }
    if (P.vy <= 0) {
      const b = bedUnder(P.x, P.z);
      if (b) {
        const s = b.field.heightAt(P.x - b.x, P.z);
        if (P.y <= s) landing(b, -P.vy, s);
      } else if (P.y <= 0) {
        P.y = 0; P.vy = 0; P.contact = true; P.bed = null; P.base = 0;
        setTimeout(() => hopTo(cur, true), 400);
      }
    }
  } else if (P.bed) {
    const b = P.bed, ph = b.type.phys;
    const pen = P.base - P.y;
    const C = 2 * ph.zeta * Math.sqrt(ph.K);
    const pc = b.type.thick * 0.6;
    let F = pen > 0 ? ph.K * pen * (1 + Math.pow(pen / pc, 4)) - C * P.vy : 0;
    if (P.queued > 0 && P.vy > -1.2) F += 26;
    P.vy += (F - GRAV) * h;
    P.y += P.vy * h;
    const floorY = b.type.base + 0.04;
    if (P.y < floorY) { P.y = floorY; if (P.vy < 0) P.vy = 0; }
    P.x += P.vx * h; P.vx *= Math.exp(-9 * h);
    if (P.y >= P.base && P.vy > 0) {
      if (P.queued > 0) takeoff();
      else if (P.vy > 0.75) { P.contact = false; P.level = Math.max(0, P.level - 1); P.big = false; P.vx = 0; }
      else { P.y = P.base; P.vy = 0; P.level = 0; }
    }
  }
}

function hopTo(slot, force = false) {
  if (P.mode === 'hop' && !force) return;
  if (slot === cur && !force) return;
  const dir = Math.sign(slot - cur) || 1;
  cur = slot; placeBeds(cur);
  const b = curBed();
  const tx = b.x + (dir > 0 ? -0.15 : 0.25);
  const T = 0.95;
  const ty = b.field.restAt(tx - b.x, HOME_Z);
  P.mode = 'hop'; P.contact = false; P.bed = null; P.queued = 0; P.level = 1; P.big = true;
  P.vx = (tx - P.x) / T;
  P.vy = (ty - P.y + 0.5 * GRAV * T * T) / T;
  P.targetX = tx;
  doneT = -1; arrow.visible = false; cheerT = 0;
  sfx.hop();
}

function spawnStar(b) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, depthTest: false }));
  sp.scale.set(0.2, 0.2, 1); sp.renderOrder = 10;
  scene.add(sp);
  const slot = b.card.stars + b.pendingStars; b.pendingStars++;
  flying.push({ sp, b, slot, t: 0, from: new THREE.Vector3(P.x, P.base + 0.15, P.z + 0.15), to: new THREE.Vector3() });
}

function updateStars(dt) {
  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i];
    f.t += dt / 0.8;
    f.b.card.slotWorld(f.slot, f.to);
    const t = Math.min(1, f.t), e = t * t * (3 - 2 * t);
    const mx = (f.from.x + f.to.x) / 2, my = Math.max(f.from.y, f.to.y) + 0.7, mz = (f.from.z + f.to.z) / 2 + 0.2;
    const a = (1 - e) * (1 - e), bq = 2 * (1 - e) * e, c = e * e;
    f.sp.position.set(a * f.from.x + bq * mx + c * f.to.x, a * f.from.y + bq * my + c * f.to.y, a * f.from.z + bq * mz + c * f.to.z);
    const s = 0.12 + 0.14 * Math.sin(t * Math.PI) + (1 - t) * 0.04;
    f.sp.scale.set(s, s, 1);
    f.sp.material.rotation = t * 4;
    if (f.t >= 1) {
      scene.remove(f.sp); f.sp.material.dispose();
      flying.splice(i, 1);
      f.b.pendingStars--;
      f.b.card.addStar();
      sfx.star(f.slot);
      if (f.b.card.stars >= STARS && !f.b.card.stamped) setTimeout(() => f.b.card.startStamp(), 350);
    }
  }
}

// pillows hitting things
const fx = {
  pillowImpact(p, impact, onBed) {
    sfx.pillow(impact / 3);
    if (impact > 1.6) feathers.emit(p.pos.x, p.pos.y, p.pos.z, Math.min(6, Math.round(impact * 1.5)), 0.6, 0.9, 0.5);
    if (!onBed) feathers.kickFloor(p.pos.x, p.pos.z, 0.45, impact * 0.6);
  },
};

// ---------------- input ----------------
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const pointers = new Map();
const tmpV = new THREE.Vector3();
const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

function setRay(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
}
function rayPlaneZ(z, out) {
  planeZ.constant = -z;
  return ray.ray.intersectPlane(planeZ, out);
}
function rayPlaneY(y, out) {
  const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y);
  return ray.ray.intersectPlane(pl, out);
}

const hint = document.getElementById('hint');
function hideHint() { if (hint) hint.style.opacity = '0'; }

function onDown(e) {
  e.preventDefault();
  initAudio();
  userStarted = true; lastInput = now; hideHint();
  setRay(e.clientX, e.clientY);
  const info = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: now, mode: 'tap', pillow: null };
  // grab a pillow?
  const hits = ray.intersectObjects(allPillows.map((p) => p.mesh), false);
  if (hits.length) {
    const p = hits[0].object.userData.pillow;
    info.mode = 'pillow'; info.pillow = p; info.planeZ = p.pos.z;
    p.drag = { target: p.pos.clone() };
    sfx.pillow(0.3);
    pointers.set(e.pointerId, info);
    return;
  }
  const hp = rayPlaneZ(0, tmpV);
  const b = curBed();
  const wx = hp ? hp.x : b.x;
  if (P.mode === 'bed' && wx > b.x + 1.5) hopTo(cur + 1);
  else if (P.mode === 'bed' && wx < b.x - 1.55) hopTo(cur - 1);
  else {
    P.queued = Math.min(2, P.queued + 1); P.auto = false;
    P.targetX = Math.max(b.x - 0.55, Math.min(b.x + 0.78, wx));
    info.onBed = ray.intersectObject(b.top, false).length > 0;
  }
  pointers.set(e.pointerId, info);
}
function onMove(e) {
  const info = pointers.get(e.pointerId);
  if (!info) return;
  e.preventDefault();
  info.x = e.clientX; info.y = e.clientY;
  lastInput = now;
  const dx = info.x - info.x0, dy = info.y - info.y0;
  if (info.mode === 'tap' && Math.hypot(dx, dy) > 18) {
    info.mode = info.onBed ? 'press' : 'swipe';
    if (info.mode === 'press') sfx.press(curBed().type.key);
  }
}
function onUp(e) {
  const info = pointers.get(e.pointerId);
  initAudio();
  if (!info) return;
  pointers.delete(e.pointerId);
  if (info.mode === 'pillow') {
    const p = info.pillow; p.drag = null;
    const v = p.vel; const sp = v.length(); if (sp > 5) v.multiplyScalar(5 / sp);
    p.omega += (Math.random() - 0.5) * 4;
  } else if (info.mode === 'swipe' || info.mode === 'press') {
    const dx = info.x - info.x0;
    if (info.mode === 'swipe' && Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(info.y - info.y0)) hopTo(cur + (dx < 0 ? 1 : -1));
  }
}
canvas.addEventListener('pointerdown', onDown, { passive: false });
window.addEventListener('pointermove', onMove, { passive: false });
window.addEventListener('pointerup', onUp);
window.addEventListener('pointercancel', onUp);
for (const ev of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) {
  document.addEventListener(ev, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
}
document.addEventListener('touchend', () => initAudio(), { passive: true });

function applyPointers() {
  const b = curBed();
  for (const info of pointers.values()) {
    setRay(info.x, info.y);
    if (info.mode === 'pillow') {
      const hp = rayPlaneZ(info.planeZ, tmpV);
      if (hp) { hp.y = Math.max(0.12, Math.min(2.6, hp.y)); info.pillow.drag.target.copy(hp); }
    } else if (info.mode === 'press' || (info.mode === 'tap' && now - info.t0 > 0.35 && info.onBed)) {
      if (info.mode === 'tap') { info.mode = 'press'; sfx.press(b.type.key); }
      const hp = rayPlaneY(b.field.top, tmpV);
      if (hp) {
        const lx = hp.x - b.x, lz = hp.z;
        if (b.field.inside(lx, lz, 0.05)) info.press = [lx, lz];
        else info.press = null;
      }
    }
  }
}

// ---------------- layout ----------------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const V = Math.max(3.65, 4.9 / camera.aspect);
  camDist = V / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------------- main loop ----------------
const SUB = 1 / 240;
let last = performance.now();
let perfAcc = 0, perfN = 0, perfCool = 3;

function update(dt) {
  now += dt;
  const b = curBed();
  applyPointers();

  // autoplay when nobody is touching: the inspector keeps testing on her own
  const idle = now - lastInput;
  const autoMode = !userStarted || idle > 4;
  if (autoMode && P.mode === 'bed' && pointers.size === 0) {
    autoTimer -= dt;
    if (autoTimer <= 0 && P.contact && P.queued === 0) {
      if (autoCount >= autoBurst) { autoTimer = 1.8 + Math.random() * 1.6; autoCount = 0; autoBurst = 3 + Math.floor(Math.random() * 4); }
      else {
        P.queued = 1; P.auto = true; autoCount++; autoTimer = 0.1;
        P.targetX = b.x + (-0.4 + Math.random() * 1.0);
      }
    }
  }
  if (b.card.stamped && P.mode === 'bed') {
    doneT = doneT < 0 ? 0 : doneT + dt;
    if (doneT > 4.5 && idle > 6 && P.contact && cheerT <= 0) hopTo(cur + 1);
  }

  // physics substeps
  const n = Math.max(1, Math.ceil(dt / SUB)), h = dt / n;
  for (let s = 0; s < n; s++) {
    stepGirl(h);
    for (const bb of beds) {
      const f = bb.field;
      if (P.contact && P.bed === bb) {
        const lx = P.x - bb.x;
        const depth = f.restAt(lx, P.z) - P.y;
        if (depth > 0.002) {
          f.press(lx, P.z, depth, bb.type.field.R, P.vy);
          if (bb.type.field.sag) f.press(lx * 0.6, 0, depth * bb.type.field.sag, 0.75, P.vy * 0.3);
        }
      }
      if (bb === b) for (const info of pointers.values()) {
        if (info.mode === 'press' && info.press) f.press(info.press[0], info.press[1], bb.type.key === 'fluffy' ? 0.2 : 0.12, 0.14, -0.3);
      }
      if (f.awake > 0 || f.presses.length) { f.step(h); f.presses.length = 0; }
    }
  }
  for (const bb of beds) {
    const f = bb.field;
    if (f.energy > 8e-4 || f.disp > 4e-4) f.awake = Math.max(f.awake, 0.4);
    f.awake -= dt;
    bb.updateMesh();
  }
  // pillows
  const h2 = dt / 2;
  for (let s = 0; s < 2; s++) for (const p of allPillows) p.step(h2, GRAV, fx);
  feathers.update(dt, beds, Math.sin(now * 0.2) * 0.05);
  robot.update(dt, camX, feathers, allPillows);
  for (const bb of beds) if (bb.card.update(dt)) {
    sfx.stamp(); cheerT = 1.8; doneT = 0;
  }
  updateStars(dt);
  if (Math.random() < dt * 0.2) feathers.clearFar(camX, 7);

  // next-bed arrow
  if (b.card.stamped && doneT > 1.2 && P.mode === 'bed') {
    const nb = bedForSlot(cur + 1);
    arrow.visible = true;
    arrow.position.set(nb.x - 0.55, 1.55 + Math.sin(now * 3) * 0.06, 0.4);
    const s = 0.5 + Math.sin(now * 4) * 0.04;
    arrow.scale.set(s, s, 1);
    arrow.material.opacity = Math.min(1, (doneT - 1.2) * 2);
  } else arrow.visible = false;

  // pose
  cheerT = Math.max(0, cheerT - dt);
  let compress = 0;
  if (P.contact && P.bed) compress = Math.max(0, (P.base - P.y) / (P.bed.type.thick * 0.5));
  const facing = P.mode === 'hop' ? Math.sign(P.vx) * 0.9 : Math.max(-0.6, Math.min(0.6, P.vx * 0.6));
  girl.root.position.set(P.x, P.y, P.z);
  girl.pose(dt, {
    compress, air: !P.contact, vy: P.vy, cheer: cheerT > 0 ? 1 : 0, facing,
    tuck: P.big ? Math.max(0, 0.55 * (1 - Math.abs(P.vy) / 3)) : 0.08,
    legFwd: P.vy < 0 ? 0.18 : 0, spread: P.big ? 1 : 0.3,
    idle: P.contact && Math.abs(P.vy) < 0.05 && P.queued === 0, big: P.big,
  });

  // camera
  const tx = P.mode === 'hop' ? P.x : b.x + Math.max(-0.25, Math.min(0.25, (P.x - b.x) * 0.25)) + 0.12;
  camX += (tx - camX) * Math.min(1, dt * (P.mode === 'hop' ? 4 : 2));
  const headY = P.y + 1.1;
  const lift = Math.max(0, headY - 2.35);
  camLookY += (0.98 + lift * 0.75 - camLookY) * Math.min(1, dt * 5);
  camY += (2.75 + lift * 0.7 - camY) * Math.min(1, dt * 5);
  shake *= Math.exp(-dt * 10);
  const sh = shake * Math.sin(now * 60);
  camera.position.set(camX + sh * 0.3, camY + sh, camDist);
  camera.lookAt(camX, camLookY, 0);
  sun.position.set(camX - 2.6, 6.2, 4.6); sun.target.position.set(camX + 0.3, 0.3, -0.2);
  fill.position.set(camX + 4, 3, 5); fill.target.position.set(camX, 0.6, 0);
  room.update(dt, camX);
  placeBeds(cur);

  if (hint && hint.style.opacity !== '0') {
    tmpV.set(P.x + 0.35, Math.max(P.y, 0.6) + 0.4, P.z + 0.3).project(camera);
    hint.style.transform = `translate(${((tmpV.x + 1) / 2) * window.innerWidth}px, ${((1 - tmpV.y) / 2) * window.innerHeight}px)`;
  }
}

let paused = false;
function frame(t) {
  requestAnimationFrame(frame);
  const raw = (t - last) / 1000; last = t;
  const dt = Math.min(0.05, Math.max(0.001, raw));
  if (!paused) update(dt);
  renderer.render(scene, camera);
  // adaptive resolution
  perfCool -= raw;
  if (perfCool < 0) {
    perfAcc += raw; perfN++;
    if (perfN >= 90) {
      const avg = perfAcc / perfN; perfAcc = 0; perfN = 0;
      if (avg > 0.019 && pixelRatio > 1) { pixelRatio = Math.max(1, pixelRatio - 0.25); renderer.setPixelRatio(pixelRatio); resize(); perfCool = 2; }
    }
  }
}
requestAnimationFrame(frame);

// debug / screenshot hooks
window.__d05 = {
  P, beds, get cur() { return cur; }, hopTo, renderer,
  goto(slot) { cur = slot; camX = slot * BAY + 0.12; placeBeds(cur); const bb = curBed(); P.x = bb.x + 0.1; P.y = bb.field.top + 0.3; P.vy = 0; P.contact = false; P.mode = 'bed'; camX = bb.x + 0.12; },
  tap(wx) { userStarted = true; lastInput = now; P.queued = Math.min(2, P.queued + 1); P.auto = false; P.targetX = wx; hideHint(); },
  stars(n) { const bb = curBed(); for (let i = 0; i < n; i++) bb.card.addStar(); if (bb.card.stars >= STARS) bb.card.startStamp(); },
  get pixelRatio() { return pixelRatio; },
  pause(v) { paused = v; },
  step(n, render = true, dt = 1 / 60) { for (let i = 0; i < n; i++) update(dt); if (render) renderer.render(scene, camera); },
  get now() { return now; },
  project(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return [((v.x + 1) / 2) * window.innerWidth, ((1 - v.y) / 2) * window.innerHeight]; },
  allPillows, feathers,
};
