// main.js — 「ひとくちだけって いったよね？」 指を離すまでが、ひとくち。
import * as THREE from '../vendor/three.module.min.js';
import { buildTextures, makeEnvironment, rng, merge, xform } from './craft.js';
import { buildRoom, makeFork, lathe, TABLE, PLATE, BOWL, KID_SEAT, MAMA_HOME, CEIL, M as RM } from './room.js';
import { Fruits } from './fruit.js';
import { Cake, Heights, STAGES } from './cake.js';
import { makeBear, applyPose } from './bears.js';

const PROBE = /probe/.test(location.search);
const canvas = document.getElementById('play');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const maxDPR = Math.min(window.devicePixelRatio || 1, 2);
let dpr = maxDPR;
renderer.setPixelRatio(dpr);
renderer.setSize(innerWidth, innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe9dccb);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.03, 30);

buildTextures();
scene.environment = makeEnvironment(renderer);
scene.environmentIntensity = 0.55;
const room = buildRoom(scene);

// 光
const hemi = new THREE.HemisphereLight(0xfff3e4, 0xc4a68c, 0.62);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.7);
sun.position.set(3.3, 3.6, -0.3);
sun.target.position.set(0, 0.8, -0.7);
scene.add(sun, sun.target);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -2.3, right: 2.3, top: 2.4, bottom: -1.6, near: 0.5, far: 9 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.018;
sun.shadow.radius = 3;
const fill = new THREE.DirectionalLight(0xe6ecff, 0.55);
fill.position.set(-2.5, 2.2, 3.2);
scene.add(fill);
const lampLight = new THREE.PointLight(0xffd6a0, 2.6, 0, 2);
lampLight.position.set(0.05, CEIL - 0.7, 0.6);
scene.add(lampLight);

const fruits = new Fruits(scene);
const heights = new Heights();

// くま
const kid = makeBear('kid');
kid.root.position.set(KID_SEAT.x - 0.02, 0.655, KID_SEAT.z);
kid.root.rotation.y = -Math.PI / 2;
scene.add(kid.root);
const mama = makeBear('mama');
mama.root.position.set(MAMA_HOME.x, 0.24, MAMA_HOME.z);
mama.root.rotation.y = Math.PI;
scene.add(mama.root);
mama.heading = Math.PI;

const fork = makeFork();
fork.scale.setScalar(1.35);
fork.visible = false;
scene.add(fork);

// ガラスのクロッシュ（取り上げ用）
const cloche = new THREE.Mesh(lathe([[0, 0.42], [0.06, 0.415], [0.2, 0.36], [0.3, 0.24], [0.35, 0.1], [0.36, 0]].reverse(), 48), RM.glass);
const clocheKnob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), RM.brass);
clocheKnob.position.y = 0.44;
cloche.add(clocheKnob);
cloche.visible = false;
scene.add(cloche);

// くず（削ったときに散る）
const crumbGeo = new THREE.IcosahedronGeometry(0.006, 0);
const crumbMesh = new THREE.InstancedMesh(crumbGeo, new THREE.MeshStandardMaterial({ color: 0xeecb8a, roughness: 0.9 }), 260);
crumbMesh.frustumCulled = false; crumbMesh.castShadow = false;
scene.add(crumbMesh);
const crumbs = Array.from({ length: 260 }, () => ({ life: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler() }));
let crumbNext = 0;

// 仕上げのスプリンクル
const sprGeo = new THREE.CapsuleGeometry(0.004, 0.014, 2, 6);
const sprMesh = new THREE.InstancedMesh(sprGeo, new THREE.MeshStandardMaterial({ roughness: 0.5 }), 360);
sprMesh.frustumCulled = false;
const sprCols = [0xf26b8a, 0x6bc3f2, 0xf2d36b, 0x8ee07a, 0xb48ef2, 0xffffff];
const sprs = [];
{
  const r = rng(808);
  for (let i = 0; i < 360; i++) {
    sprMesh.setColorAt(i, new THREE.Color(sprCols[i % sprCols.length]));
    sprs.push({ p: new THREE.Vector3((r() - 0.5) * 3, CEIL + r() * 1.5, -1.6 + r() * 2.8), v: new THREE.Vector3(0, -0.4 - r() * 0.6, 0), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 6, r() * 6, r() * 6)), rest: false, w: (r() - 0.5) * 8 });
  }
  sprMesh.visible = false;
  scene.add(sprMesh);
}
// ハート（約束どおり）
const heartShape = new THREE.Shape();
heartShape.moveTo(0, -0.02); heartShape.bezierCurveTo(-0.045, 0.01, -0.025, 0.045, 0, 0.025); heartShape.bezierCurveTo(0.025, 0.045, 0.045, 0.01, 0, -0.02);
const heartGeo = new THREE.ExtrudeGeometry(heartShape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.005, bevelSegments: 3 });
heartGeo.center();
const hearts = [];
for (let i = 0; i < 6; i++) {
  const h = new THREE.Mesh(heartGeo, new THREE.MeshPhysicalMaterial({ color: 0xff6f8e, roughness: 0.3, clearcoat: 1, emissive: 0x401018 }));
  h.visible = false; scene.add(h); hearts.push(h);
}

// ---- 音（Web Audio で合成）----
const AU = { ctx: null, master: null, muted: false };
function audio() {
  if (AU.ctx) return AU.ctx;
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    AU.ctx = new C();
    AU.master = AU.ctx.createGain(); AU.master.gain.value = AU.muted ? 0 : 0.7;
    AU.master.connect(AU.ctx.destination);
  } catch (e) { AU.ctx = null; }
  return AU.ctx;
}
function tone(f0, f1, dur, type = 'sine', gain = 0.15, delay = 0) {
  const c = AU.ctx; if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(AU.master); o.start(t); o.stop(t + dur + 0.05);
}
let noiseBuf = null;
function noise(dur, freq, gain = 0.15, q = 0.8, type = 'lowpass', delay = 0) {
  const c = AU.ctx; if (!c) return;
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = c.currentTime + delay;
  const s = c.createBufferSource(); s.buffer = noiseBuf;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(AU.master); s.start(t); s.stop(t + dur + 0.05);
}
const sfx = {
  carve() { noise(0.09, 900 + Math.random() * 500, 0.16, 1.2); tone(210, 120, 0.07, 'sine', 0.06); },
  sweep() { noise(0.06, 1800, 0.07, 1.5, 'bandpass'); },
  plop() { tone(620 + Math.random() * 120, 330, 0.09, 'sine', 0.08); },
  tink() { tone(2300 + Math.random() * 300, 2100, 0.22, 'sine', 0.05); tone(3500, 3300, 0.12, 'sine', 0.025); },
  creak() { tone(95, 70, 0.35, 'sawtooth', 0.02); },
  topple() { noise(0.5, 500, 0.12, 0.6, 'lowpass'); tone(80, 38, 0.45, 'sine', 0.22, 0.25); },
  crash() { noise(0.7, 700, 0.3, 0.5); tone(70, 30, 0.6, 'sine', 0.3); },
  gulp() { tone(320, 110, 0.3, 'sine', 0.16); tone(180, 80, 0.22, 'triangle', 0.08, 0.18); },
  jingle(kind) {
    const seq = { zenbu: [523, 659, 784, 1046], final: [523, 659, 784, 1046, 1318, 1568], hito: [659, 784, 988], bare: [392, 370, 349], yuka: [440, 349, 262, 196] }[kind];
    seq.forEach((f, i) => tone(f, f * 0.995, 0.28, 'triangle', 0.08, i * 0.13));
  }
};

// ---- ゲームの状態 ----
const REACH_Y = TABLE.y + 0.43; // 子の手が届く高さ
const SQUISH = [1.0, 0.86, 0.72, 0.6];
const CAMS = [
  { pos: [-0.9, 1.38, 1.6], look: [0.07, 0.9, -0.14], fov: 41 },
  { pos: [-1.1, 1.52, 2.0], look: [0.0, 1.0, -0.42], fov: 44 },
  { pos: [-1.18, 1.62, 2.2], look: [0.0, 1.08, -0.72], fov: 47 },
  { pos: [-1.08, 1.1, 1.55], look: [0.0, 1.5, -1.6], fov: 58 }
];
const G = {
  stage: 0, phase: 'BOOT', pt: 0, time: 0, cake: null, outcome: null, history: [],
  stroke: { active: false, id: -1, queue: [], last: null, path: [], budget: 0, sweepBudget: 0, did: false, carved: 0, swept: 0, flicked: 0, reachMiss: 0, t0: 0 },
  crashed: false, topples: [], lastBite: null, view: 0, idle: 0, eatenStages: 0, bellyGoal: 0, tilted: 0,
  cam: { pos: new THREE.Vector3(-1.6, 1.9, 2.6), look: new THREE.Vector3(0, 0.9, -0.6), fov: 46 },
  goal: { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 46, speed: 2.2 }
};
camera.position.copy(G.cam.pos);

function setGoal(pos, look, fov, speed = 2.2) {
  G.goal.pos.set(...pos); G.goal.look.set(...look); G.goal.fov = fov; G.goal.speed = speed;
}
function stageCam(s, speed) { const c = CAMS[s]; setGoal(c.pos, c.look, c.fov, speed); }
function setPhase(p) { G.phase = p; G.pt = 0; }

function newCake(s) {
  if (G.cake) { G.cake.dispose(); fruits.clearStage(G.stage); }
  heights.reset();
  G.stage = s;
  const c = new Cake(scene, s, fruits, s + 1);
  c.heights = heights;
  G.cake = c;
  c.slide = -Math.max(0, (c.origin.z - (TABLE.z0 + c.def.stand.r + 0.02)));
  c.slide0 = c.slide;
  G.topples = [];
  G.crashed = false;
}

// ---- 入力 ----
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function rayAt(x, y) {
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  return ray.ray;
}
function beginStroke(e) {
  const S = G.stroke;
  S.active = true; S.id = e.pointerId; S.queue = [[e.clientX, e.clientY]]; S.last = null; S.path = [[e.clientX, e.clientY, G.time]];
  S.budget = 1; S.sweepBudget = 2; S.did = false; S.carved = 0; S.swept = 0; S.flicked = 0; S.reachMiss = 0; S.t0 = G.time;
  S.carvedIds = [];
  G.topples = [];
  setPhase('BITE');
}
function endStroke(forced) {
  const S = G.stroke;
  if (!S.active) return;
  S.active = false;
  fork.visible = false;
  const p = S.path;
  let len = 0;
  for (let i = 1; i < p.length; i++) len += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  G.lastBite = {
    stage: G.stage, start: p[0] ? [Math.round(p[0][0]), Math.round(p[0][1])] : null, end: p.length ? [Math.round(p[p.length - 1][0]), Math.round(p[p.length - 1][1])] : null,
    length: Math.round(len), samples: p.length, duration: +(G.time - S.t0).toFixed(2), carved: S.carved, swept: S.swept, flicked: S.flicked, reachMiss: S.reachMiss, forced: !!forced,
    topples: G.topples.map(t => ({ block: t.block, raw: [+t.raw.x.toFixed(3), +t.raw.z.toFixed(3)], dir: [+t.dir.x.toFixed(3), +t.dir.z.toFixed(3)], why: t.why, res: t.res || null }))
  };
  if (!S.did && !forced) { setPhase('READY'); G.lastBite.void = true; return; }
  setPhase(forced ? 'CRASH' : 'SETTLE');
}
canvas.addEventListener('pointerdown', e => {
  e.preventDefault();
  audio(); if (AU.ctx && AU.ctx.state === 'suspended') AU.ctx.resume();
  G.idle = 0;
  if (G.phase === 'READY' && !G.stroke.active) { canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId); beginStroke(e); }
  else if (G.phase === 'END') { G.view = 1 - G.view; endCam(); }
});
canvas.addEventListener('pointermove', e => {
  const S = G.stroke;
  if (!S.active || e.pointerId !== S.id) return;
  const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of (list.length ? list : [e])) { S.queue.push([ev.clientX, ev.clientY]); S.path.push([ev.clientX, ev.clientY, G.time]); }
});
const up = e => { if (G.stroke.active && e.pointerId === G.stroke.id) endStroke(false); };
canvas.addEventListener('pointerup', up);
canvas.addEventListener('pointercancel', up);
canvas.addEventListener('lostpointercapture', up);

document.getElementById('replay').addEventListener('pointerdown', e => { e.stopPropagation(); audio(); restart(); });
const muteBtn = document.getElementById('mute');
muteBtn.addEventListener('pointerdown', e => {
  e.stopPropagation(); audio();
  AU.muted = !AU.muted; muteBtn.classList.toggle('off', AU.muted);
  if (AU.master) AU.master.gain.value = AU.muted ? 0 : 0.7;
});

// なぞりの1点：塊を削る／崩れた塊を掃き寄せる／果物を弾く
const _fw = new THREE.Vector3(), _tmp = new THREE.Vector3();
let forkDepth = 2.2, forkLift = 0;
function sampleAt(x, y) {
  const S = G.stroke, cake = G.cake;
  const r = rayAt(x, y);
  const hit = cake.pick(r, REACH_Y);
  const fh = fruits.hitTest(r, hit ? hit.dist : 50);
  if (fh && (!hit || fh.dist < hit.dist + 0.01)) {
    fruits.flick(fh.f); S.flicked++; S.did = true;
    _fw.copy(r.origin).addScaledVector(r.direction, fh.dist);
    placeFork(_fw, r.direction);
    return;
  }
  if (!hit) {
    _fw.copy(r.origin).addScaledVector(r.direction, forkDepth);
    placeFork(_fw, r.direction, true);
    return;
  }
  forkDepth = hit.dist;
  placeFork(hit.point, r.direction);
  const p = hit.p;
  if (p.state === 'ATTACHED') {
    if (hit.point.y > REACH_Y) { S.reachMiss++; forkLift = 1; return; }
    if (S.budget >= 1) {
      S.budget -= 1;
      cake.sendToPlate(p, SQUISH[G.stage]);
      S.carved++; S.did = true; S.carvedIds.push(p.id);
      burst(hit.point, 5);
      sfx.carve();
    }
  } else if (p.state === 'LOOSE') {
    // 指の周りの崩れた塊をまとめて寄せる
    const R2 = Math.pow(Math.max(34, Math.min(70, 52 * 1.9 / Math.max(0.6, hit.dist))), 2);
    const cand = [];
    for (const q of cake.pieces) {
      if (q.state !== 'LOOSE') continue;
      _tmp.copy(q.pos).project(camera);
      const sx = (_tmp.x * 0.5 + 0.5) * innerWidth, sy = (-_tmp.y * 0.5 + 0.5) * innerHeight;
      const d2 = (sx - x) ** 2 + (sy - y) ** 2;
      if (d2 < R2) cand.push([d2, q]);
    }
    cand.sort((a, b) => a[0] - b[0]);
    if (!cand.length) cand.push([0, p]);
    let took = 0;
    for (const [, q] of cand) {
      if (S.sweepBudget < 1) break;
      S.sweepBudget -= 1;
      cake.sendToPlate(q, SQUISH[G.stage]);
      S.swept++; took++;
    }
    if (took) { S.did = true; sfx.sweep(); burst(hit.point, 2); }
  }
}
function placeFork(pt, dir, air) {
  fork.visible = true;
  fork.position.copy(pt);
  // 柄は子のいる手前右上へ
  _tmp.copy(pt).addScaledVector(dir, -0.35).add(new THREE.Vector3(0.45, 0.8, 0.3));
  fork.lookAt(_tmp);
  fork.userData.air = !!air;
}
function burst(pt, n) {
  const r = Math.random;
  for (let i = 0; i < n; i++) {
    const c = crumbs[crumbNext++ % crumbs.length];
    c.life = 1.6 + r() * 0.8; c.p.copy(pt); c.v.set((r() - 0.5) * 0.6, 0.3 + r() * 0.5, (r() - 0.5) * 0.6 + 0.2);
    c.r.set(r() * 6, r() * 6, r() * 6);
  }
}

// ---- くまの動き ----
const _wp = new THREE.Vector3(), _lp = new THREE.Vector3();
function lookAtPose(J, target, amount = 1) {
  J.root.updateMatrixWorld();
  _lp.copy(target);
  J.root.worldToLocal(_lp);
  const hy = J.kind === 'kid' ? 0.42 : 0.95;
  const yaw = Math.atan2(_lp.x, _lp.z);
  const pitch = -Math.atan2(_lp.y - hy, Math.hypot(_lp.x, _lp.z));
  J.pose.headYaw = Math.max(-1.1, Math.min(1.1, yaw)) * amount;
  J.pose.headPitch = Math.max(-0.6, Math.min(0.5, pitch)) * amount;
}
function walkMama(tx, tz, dt, speed = 0.95) {
  const p = mama.root.position;
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d < 0.02) { mama.pose.walk = 0; return true; }
  const st = Math.min(d, speed * dt);
  p.x += dx / d * st; p.z += dz / d * st;
  turnMama(Math.atan2(dx, dz), dt, 8);
  mama.pose.walk = 1; mama.pose.walkPhase += dt * 9;
  return false;
}
// ママはテーブルの右側を通る（台所⇔子の近く）
const SIDE_X = 0.72;
function routeTo(x, z) {
  const p = mama.root.position, pts = [];
  const sideOf = v => (v > 0.2 ? 1 : v < -0.2 ? -1 : 0);
  const from = sideOf(p.x), to = sideOf(x);
  const farEnd = TABLE.z0 - 0.24;
  if (from !== to || (p.z < TABLE.z0 - 0.05) !== (z < TABLE.z0 - 0.05)) {
    if (p.z > farEnd + 0.02) pts.push([from === 0 ? p.x : from * SIDE_X, farEnd]);
    pts.push([to === 0 ? x : to * SIDE_X, farEnd]);
  }
  pts.push([x, z]);
  mama.route = pts;
}
function walkRoute(dt, speed = 1.0) {
  if (!mama.route || !mama.route.length) { mama.pose.walk = 0; return true; }
  const [x, z] = mama.route[0];
  if (walkMama(x, z, dt, speed)) mama.route.shift();
  return !mama.route.length;
}
function turnMama(h, dt, rate = 5) {
  let d = h - mama.heading;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  mama.heading += d * Math.min(1, dt * rate);
  mama.root.rotation.y = mama.heading;
  return Math.abs(d) < 0.05;
}
function faceMama(x, z, dt, rate) { const p = mama.root.position; return turnMama(Math.atan2(x - p.x, z - p.z), dt, rate); }
function resetPoses() {
  for (const J of [kid, mama]) Object.assign(J.pose, { lean: 0, twist: 0, headYaw: 0, headPitch: 0, headRoll: 0, mouth: 0, puff: 0, squint: 0, brow: 0, browUp: 0, ears: 0, armL: [0.2, 0, -0.2], armR: [0.2, 0, 0.2], fingerL: false, fingerR: false, bounce: 0, blink: 0 });
  kid.pose.armL = [-0.9, 0, -0.25]; kid.pose.armR = [-0.9, 0, 0.25];
}

// ---- 結末 ----
function judge() {
  const cake = G.cake, st = cake.stats();
  const eaten = st.eatenMass - (G.eatenBefore || 0);
  const ratio = eaten / cake.totalMass;
  const floor = st.floor + st.pieces_floor_moving;
  let id;
  if (G.crashed || st.floor > 0) id = 'YUKA';
  else if (ratio >= 0.85) id = G.stage === 3 ? 'ZENBU_FINAL' : 'ZENBU';
  else if (ratio <= 0.10) id = 'HITOKUCHI';
  else id = 'BAREBARE';
  const cond = id === 'YUKA' ? `floor=${st.floor} > 0` : id.startsWith('ZENBU') ? `floor=0 ∧ ratio=${ratio.toFixed(3)} ≥ 0.85` : id === 'HITOKUCHI' ? `floor=0 ∧ ratio=${ratio.toFixed(3)} ≤ 0.10` : `floor=0 ∧ 0.10 < ratio=${ratio.toFixed(3)} < 0.85`;
  const rec = Object.assign({}, G.lastBite || {}, { outcome: id, ratio: +ratio.toFixed(4), floor: st.floor, onTable: st.loose + st.attached, pieces: st.total, eatenPieces: st.gone, condition: cond, fruitsInBowl: fruits.counts().bowl });
  G.history.push(rec);
  G.outcome = id;
  return id;
}

function endCam() {
  const id = G.outcome;
  if (G.view === 1) { setGoal([-1.75, 2.1, 2.3], [0.0, 0.9, -0.8], 52, 1.6); return; }
  if (id === 'ZENBU_FINAL') setGoal([-1.2, 1.5, 1.9], [0.25, 1.15, -0.35], 52, 1.2);
  else if (id === 'HITOKUCHI') setGoal([-0.95, 1.4, 1.5], [0.35, 0.98, 0.0], 48, 1.6);
  else if (id === 'BAREBARE') setGoal([-0.95, 1.5, 1.7], [0.25, 1.0, G.cake.origin.z * 0.6 - 0.4], 50, 1.5);
  else if (id === 'YUKA') {
    const f = G.floorSpot || new THREE.Vector3(0, 0, 0);
    const sx = f.x >= 0 ? 1 : -1;
    setGoal([f.x - sx * 0.2 - 1.0, 1.45, f.z + 1.55], [f.x * 0.7, 0.45, f.z - 0.1], 50, 1.6);
  }
}

// ---- 段階の進行 ----
function restart() {
  G.history = [];
  G.eatenStages = 0; G.bellyGoal = 0;
  G.outcome = null; G.view = 0;
  fruits.list.forEach(f => (f.state = 'GONE'));
  fruits.bowlPile.length = 0;
  for (const k in fruits.meshes) fruits.meshes[k].used = 0;
  fruits.list.length = 0;
  sprMesh.visible = false; hearts.forEach(h => (h.visible = false));
  cloche.visible = false; G.clocheT = 0; G.reactT = 0; G.floorSpot = null;
  for (const sp of sprs) { sp.rest = false; sp.p.y = CEIL + Math.random() * 1.5; }
  G.stroke.active = false; fork.visible = false;
  if (G.cake) { G.cake.dispose(); G.cake = null; }
  newCake(0);
  mama.root.position.set(MAMA_HOME.x, 0.24, MAMA_HOME.z);
  mama.heading = Math.PI; mama.root.rotation.y = Math.PI;
  resetPoses();
  kid.pose.bellyGrow = 0;
  G.cam.pos.set(-1.9, 2.0, 2.9); G.cam.look.set(0, 0.9, -1.0);
  setPhase('ENTER');
}

function enterUpdate(dt) {
  const c = G.cake;
  if (G.pt === dt || !mama.route) routeTo(SIDE_X, c.origin.z);
  const t = Math.min(1, G.pt / 2.6);
  const e = t * t * (3 - 2 * t);
  c.slide = c.slide0 * (1 - e);
  const arrived = walkRoute(dt, 1.35);
  mama.pose.armL = [-1.25, -0.25, -0.35];
  lookAtPose(mama, new THREE.Vector3(c.origin.x, 1.0, c.origin.z + c.slide));
  lookAtPose(kid, new THREE.Vector3(c.origin.x, 0.95 + 0.12 * G.stage, c.origin.z + c.slide));
  kid.pose.squint = 0; kid.pose.mouth = 0.15; kid.pose.browUp = 0.7;
  const c0 = CAMS[G.stage];
  setGoal([c0.pos[0] - 0.2, c0.pos[1] + 0.22, c0.pos[2] + 0.3], [c0.look[0] + 0.15, c0.look[1] + 0.05, c0.look[2] - 0.1], c0.fov + 4, 1.6);
  if (t >= 1 && arrived && G.pt > 2.8) setPhase('PROMISE');
}
function promiseUpdate(dt) {
  // ひとつだけ、と指を立てる
  const kidHead = new THREE.Vector3(kid.root.position.x, 1.05, kid.root.position.z);
  faceMama(kidHead.x, kidHead.z, dt, 6);
  lookAtPose(mama, kidHead);
  const wag = Math.sin(G.pt * 9) * 0.25;
  mama.pose.armL = [-2.6, 0, -0.25 - wag * 0.3];
  mama.pose.fingerL = true;
  mama.pose.armR = [0.5, 0, 1.0];
  mama.pose.brow = 0.35; mama.pose.headRoll = 0.12;
  lookAtPose(kid, new THREE.Vector3(mama.root.position.x, 1.15, mama.root.position.z));
  kid.pose.headPitch += Math.sin(G.pt * 6) * 0.12;
  kid.pose.mouth = 0;
  const c0 = CAMS[G.stage];
  setGoal([c0.pos[0] - 0.1, c0.pos[1] + 0.12, c0.pos[2] + 0.15], [c0.look[0] + 0.25, c0.look[1] + 0.08, c0.look[2] + 0.05], c0.fov + 3, 1.8);
  if (G.pt > 2.3) { mama.pose.fingerL = false; mama.pose.armR = [0.2, 0, 0.2]; mama.pose.armL = [0.2, 0, -0.2]; mama.pose.brow = 0; mama.pose.headRoll = 0; routeTo(MAMA_HOME.x, MAMA_HOME.z); setPhase('LEAVE'); }
}
function leaveUpdate(dt) {
  stageCam(G.stage, 2.0);
  const arrived = walkRoute(dt, 1.35);
  lookAtPose(kid, new THREE.Vector3(mama.root.position.x, 1.0, mama.root.position.z), 0.8);
  if (arrived) {
    const done = turnMama(Math.PI, dt, 5);
    mama.pose.headYaw = 0; mama.pose.headPitch = 0.15;
    if (done) { setPhase('READY'); G.idle = 0; G.eatenBefore = G.cake.stats().eatenMass; }
  }
}

// ママの後ろ姿（洗い物）
function mamaBusy(dt) {
  mama.pose.armR = [-1.1 + Math.sin(G.time * 5) * 0.25, 0, 0.3];
  mama.pose.armL = [-1.0 + Math.cos(G.time * 5) * 0.2, 0, -0.3];
  mama.pose.headPitch = 0.25; mama.pose.headYaw = Math.sin(G.time * 0.7) * 0.15;
  mama.pose.lean = 0.08;
}

function biteUpdate(dt) {
  const S = G.stroke, cake = G.cake;
  S.budget = Math.min(2.5, S.budget + dt * 15);
  S.sweepBudget = Math.min(7, S.sweepBudget + dt * 46);
  // 待っている入力点を補間しながら処理
  while (S.queue.length) {
    const [x, y] = S.queue.shift();
    if (!S.last) { sampleAt(x, y); S.last = [x, y]; continue; }
    const dx = x - S.last[0], dy = y - S.last[1], d = Math.hypot(dx, dy);
    if (d > 2) S.moved = true;
    const n = Math.max(1, Math.ceil(d / 9));
    for (let i = 1; i <= n; i++) sampleAt(S.last[0] + dx * i / n, S.last[1] + dy * i / n);
    S.last = [x, y];
  }
  // 指が止まっていても、その場所をゆっくり食べ進める
  S.dwell = (S.dwell || 0) + dt;
  if (S.moved) S.dwell = 0;
  S.moved = false;
  if (S.last && S.dwell > 0.3) { S.dwell = 0; sampleAt(S.last[0], S.last[1]); }
  // あーん
  kid.pose.mouth = 0.75 + Math.sin(G.time * 10) * 0.08;
  kid.pose.lean = 0.22; kid.pose.squint = 0; kid.pose.browUp = 0.6;
  if (fork.visible) lookAtPose(kid, fork.position);
  kid.pose.armR = [-1.5 - forkLift * 0.9, 0, 0.35];
  kid.pose.armL = [-1.2, 0, -0.35];
  forkLift = Math.max(0, forkLift - dt * 3);
  mamaBusy(dt);
  // 倒れた塊が見えるよう、少しだけ引く
  if (cake.falling.length || G.topples.length) {
    const c0 = CAMS[G.stage];
    const k = G.stage === 3 ? 1 : 0.5;
    setGoal([c0.pos[0] - 0.12 * k, c0.pos[1] + 0.35 * k, c0.pos[2] + 0.35 * k], [c0.look[0], c0.look[1] - 0.25 * k, c0.look[2] + 0.6 * k], c0.fov + 4 * k, 0.9);
  } else stageCam(G.stage, 2.0);
}

function settleUpdate(dt) {
  const cake = G.cake;
  const moving = cake.pieces.some(p => p.state === 'FLY' || p.state === 'TUMBLE') || cake.falling.length;
  kid.pose.mouth = 0.6;
  mamaBusy(dt);
  if (G.crashed) { setPhase('CRASH'); return; }
  if (!moving && G.pt > 0.15) {
    const onPlate = cake.pieces.filter(p => p.state === 'ON_PLATE');
    onPlate.sort((a, b) => b.pos.y - a.pos.y);
    const n = onPlate.length;
    onPlate.forEach((p, i) => (p.gulpAt = i * Math.min(0.035, 1.3 / Math.max(1, n))));
    G.gulpList = onPlate;
    setPhase('GULP');
    sfx.gulp();
  }
}
function gulpUpdate(dt) {
  const mouthW = new THREE.Vector3();
  kid.mouth.getWorldPosition(mouthW);
  const list = G.gulpList;
  for (const p of list) {
    if (p.state === 'ON_PLATE' && G.pt >= p.gulpAt) {
      p.state = 'MOUTH'; p.t = 0; p.dur = 0.26; p.p0.copy(p.pos); p.mouth = mouthW.clone(); p.s1.copy(p.sc);
    } else if (p.state === 'MOUTH') p.mouth.copy(mouthW);
  }
  kid.pose.mouth = 1.15; kid.pose.headPitch = -0.35; kid.pose.lean = 0.05; kid.pose.headYaw = 0.2;
  const done = list.every(p => p.state === 'GONE');
  kid.pose.puff = Math.min(1.25, 0.25 + list.filter(p => p.state === 'GONE').length * 0.012);
  setGoal([-0.2, 1.24, 1.55], [0.55, 0.98, 0.58], 40, 2.2);
  if (done && G.pt > 0.3) { heights.resetPlate(); setPhase('CHEW'); sfx.gulp(); }
}
function chewUpdate(dt) {
  kid.pose.mouth = 0; kid.pose.headPitch = Math.sin(G.pt * 14) * 0.05; kid.pose.squint = 0.7;
  kid.pose.puff = Math.max(0.15, kid.pose.puff) * (1 + Math.sin(G.pt * 14) * 0.04);
  kid.pose.lean = -0.05;
  setGoal([-0.2, 1.24, 1.55], [0.55, 0.98, 0.58], 40, 2.2);
  if (G.pt > 1.2) {
    const id = judge();
    G.react = id;
    setPhase('TURN');
  }
}
function turnUpdate(dt, fast) {
  const kidHead = new THREE.Vector3(kid.root.position.x, 1.0, kid.root.position.z);
  const done = faceMama(kidHead.x, kidHead.z, dt, fast ? 9 : 4);
  mama.pose.armR = [0.2, 0, 0.2]; mama.pose.armL = [0.2, 0, -0.2]; mama.pose.lean = 0;
  lookAtPose(mama, G.cake.origin.clone().add(new THREE.Vector3(0, 0.9, G.cake.slide)));
  kid.pose.puff *= 1;
  setGoal([-1.45, 1.62, 1.9], [0.0, 0.95, -0.9], 50, 1.8);
  if (done && G.pt > 0.6) {
    const id = G.react;
    sfx.jingle({ ZENBU: 'zenbu', ZENBU_FINAL: 'final', HITOKUCHI: 'hito', BAREBARE: 'bare', YUKA: 'yuka' }[id]);
    G.reactT = 0; G.clocheT = 0;
    setPhase('R_' + id);
  }
}

function reactZenbu(dt, final) {
  const c = G.cake;
  if (G.pt === dt) routeTo(SIDE_X, 0.02);
  const arrived = walkRoute(dt, 1.7);
  if (arrived) {
    faceMama(kid.root.position.x, kid.root.position.z, dt, 5);
    lookAtPose(mama, new THREE.Vector3(kid.root.position.x, 1.0, kid.root.position.z));
    // 腰に手、指をひとつ
    mama.pose.armR = [0.5, 0, 1.2];
    mama.pose.armL = [-2.7, 0, -0.2 - Math.sin(G.time * 8) * 0.08];
    mama.pose.fingerL = true; mama.pose.brow = 0.6; mama.pose.headRoll = 0.18; mama.pose.lean = 0.12;
  }
  // 子は、ひとくちだと言わんばかりに指をひとつ
  lookAtPose(kid, new THREE.Vector3(mama.root.position.x, 1.2, mama.root.position.z));
  kid.pose.armR = [-2.75, 0, 0.15]; kid.pose.fingerR = true;
  kid.pose.puff = Math.max(0.35, kid.pose.puff * (1 - dt * 0.15));
  kid.pose.squint = 0; kid.pose.browUp = 1; kid.pose.headRoll = Math.sin(G.time * 2) * 0.15;
  kid.pose.bellyGrow = G.bellyGoal;
  setGoal(arrived ? [-0.5, 1.3, 1.22] : [-0.8, 1.5, 1.6], arrived ? [0.68, 1.04, 0.28] : [0.3, 1.0, -0.6], arrived ? 43 : 50, 1.4);
  if (arrived) G.reactT = (G.reactT || 0) + dt; else G.reactT = 0;
  if (!final && G.reactT > 2.4) { routeTo(SIDE_X, TABLE.z0 + 0.05); setPhase('CLEAR'); }
  if (final && G.reactT > 2.4) { setPhase('END'); G.finalT = 0; endCam(); sprMesh.visible = true; }
}
function clearUpdate(dt) {
  // ママが残りを布巾でふいて、次のケーキを取りに行く
  mama.pose.fingerL = false; mama.pose.brow = -0.2; mama.pose.headRoll = 0;
  mama.cloth.visible = true;
  mama.pose.armR = [-1.3, Math.sin(G.time * 9) * 0.5, 0.3];
  mama.pose.armL = [0.2, 0, -0.2];
  walkRoute(dt, 1.4);
  const c = G.cake;
  const k = Math.max(0, 1 - G.pt / 0.9);
  for (const p of c.pieces) if (p.state !== 'GONE' && p.state !== 'ON_PLATE') { p.wm.decompose(p.pos, p.quat, p.sc); p.state = 'WIPE'; }
  for (const p of c.pieces) if (p.state === 'WIPE') { p.sc.multiplyScalar(0.0 + Math.max(0.001, k) / Math.max(0.001, k + dt * 1.2)); if (k <= 0) p.state = 'GONE'; }
  c.stand.scale.setScalar(Math.max(0.001, k));
  for (const f of fruits.list) if (f.stage === G.stage && (f.state === 'ON_CAKE')) f.state = 'GONE';
  kid.pose.fingerR = false; kid.pose.armR = [-0.9, 0, 0.25];
  kid.pose.puff *= (1 - dt * 1.5);
  if (G.pt > 1.1 && walkRoute(dt, 1.4)) {
    mama.cloth.visible = false;
    newCake(G.stage + 1);
    mama.route = null;
    setPhase('ENTER');
  }
}
function reactHitokuchi(dt) {
  if (G.pt === dt) routeTo(SIDE_X, kid.root.position.z - 0.5);
  const arrived = walkRoute(dt, 1.6);
  if (arrived) {
    faceMama(kid.root.position.x, kid.root.position.z, dt, 5);
    lookAtPose(mama, new THREE.Vector3(kid.root.position.x, 1.0, kid.root.position.z));
    mama.pose.armL = [-2.3, 0.0, 0.3 + Math.sin(G.time * 6) * 0.15];
    mama.pose.squint = 0.8; mama.pose.mouth = 0.25;
    kid.pose.squint = 0.85; kid.pose.mouth = 0.2; kid.pose.headPitch = 0.2 + Math.sin(G.time * 6) * 0.05;
    if (!hearts[0].visible) hearts.forEach((h, i) => { h.visible = true; h.userData.t = -i * 0.35; });
  } else lookAtPose(kid, new THREE.Vector3(mama.root.position.x, 1.2, mama.root.position.z));
  kid.pose.puff *= (1 - dt);
  setGoal(arrived ? [-0.5, 1.3, 1.22] : [-0.8, 1.5, 1.6], arrived ? [0.68, 1.04, 0.28] : [0.3, 1.0, -0.6], arrived ? 43 : 50, 1.4);
  if (arrived) G.reactT = (G.reactT || 0) + dt; else G.reactT = 0;
  if (G.reactT > 2.2) { setPhase('END'); endCam(); }
}
function reactBarebare(dt) {
  const c = G.cake;
  const cz = c.origin.z + c.slide;
  if (G.pt === dt) routeTo(SIDE_X, c.origin.z);
  const arrived = G.clocheT > 1.2 ? true : walkRoute(dt, 1.7);
  mama.pose.brow = 0.7;
  lookAtPose(kid, new THREE.Vector3(mama.root.position.x, 1.1, mama.root.position.z), 0.6);
  kid.pose.ears = 1; kid.pose.headPitch = 0.35; kid.pose.puff *= (1 - dt); kid.pose.brow = -0.5;
  if (arrived) {
    faceMama(c.origin.x, cz, dt, 6);
    if (!cloche.visible) { cloche.visible = true; G.clocheT = 0; }
    G.clocheT += dt;
    const s = c.def.stand.r / 0.36 * 1.05;
    const topH = Math.max(0.5, c.blocks.reduce((m, b) => Math.max(m, b.H), 0) * 2.2);
    cloche.scale.set(s, Math.max(1, topH / 0.42), s);
    const drop = Math.max(0, 1 - G.clocheT / 0.7);
    mama.pose.armR = [-1.6, 0.4, 0.4]; mama.pose.armL = [-1.6, -0.4, -0.4];
    if (G.clocheT > 1.2) {
      // クロッシュごと奥へ下げる（テーブルに残っていた塊もいっしょに片づく）
      const k = Math.min(1, (G.clocheT - 1.2) / 1.6);
      c.slide -= dt * 0.9 * (k < 1 ? 1 : 0);
      walkMama(SIDE_X, Math.max(TABLE.z0 + 0.1, cz - 0.05), dt, 0.9);
    }
    cloche.position.set(c.origin.x, c.origin.y + drop * 0.5, cz);
    for (const p of c.pieces) if (p.state === 'LOOSE' || p.state === 'ATTACHED') {
      if (p.state === 'LOOSE') { p.state = 'COVERED'; p.covOff = p.pos.clone().sub(new THREE.Vector3(c.origin.x, 0, cz)); }
    }
    for (const p of c.pieces) if (p.state === 'COVERED') { p.pos.set(c.origin.x + p.covOff.x * 0.5, p.pos.y, c.origin.z + c.slide + p.covOff.z * 0.4); }
  }
  setGoal([-0.95, 1.5, 1.7], [0.25, 1.0, c.origin.z * 0.6], 48, 1.5);
  if ((G.clocheT || 0) > 3.0) { setPhase('END'); endCam(); }
}
function reactYuka(dt) {
  const f = G.floorSpot || new THREE.Vector3(0.6, 0, 0);
  if (G.pt === dt) routeTo((f.x >= 0 ? 1 : -1) * (Math.abs(f.x) + 0.32), Math.max(TABLE.z0 + 0.1, Math.min(0.2, f.z - 0.35)));
  const arrived = walkRoute(dt, 1.6);
  if (arrived) { faceMama(f.x, f.z, dt, 6); lookAtPose(mama, f); }
  mama.pose.armL = [-2.3, 0, -0.6]; mama.pose.armR = [-2.3, 0, 0.6];
  mama.pose.mouth = 0.6; mama.pose.browUp = 1; mama.pose.brow = -0.5;
  lookAtPose(kid, f);
  kid.pose.mouth = 0.55; kid.pose.browUp = 1; kid.pose.ears = 0.2; kid.pose.brow = -0.6;
  kid.pose.armL = [-2.1, 0, -0.5]; kid.pose.armR = [-2.1, 0, 0.5];
  endCam();
  if (G.pt > 3.0) { setPhase('END'); endCam(); }
}

function crashUpdate(dt) {
  // 床に落ちた音で、ママがすぐ振り向く
  kid.pose.mouth = 0.5; kid.pose.browUp = 1; kid.pose.lean = -0.1;
  const moving = G.cake.pieces.some(p => p.state === 'TUMBLE') || G.cake.falling.length;
  if (!moving && G.pt > 0.2) {
    const id = judge();
    G.react = id;
    setPhase('TURN_FAST');
  }
}

// ---- 毎フレームの更新 ----
function update(dt) {
  G.time += dt; G.pt += dt;
  const cake = G.cake;
  switch (G.phase) {
    case 'BOOT': restart(); break;
    case 'ENTER': enterUpdate(dt); break;
    case 'PROMISE': promiseUpdate(dt); break;
    case 'LEAVE': leaveUpdate(dt); break;
    case 'READY': {
      mamaBusy(dt); stageCam(G.stage, 2.0);
      G.idle += dt;
      // こっそり振り返る子
      const glance = Math.sin(G.time * 0.8) > 0.6;
      if (glance) lookAtPose(kid, camera.position, 0.9); else lookAtPose(kid, cake.origin.clone().add(new THREE.Vector3(0, 0.95, 0)));
      kid.pose.mouth = 0.05; kid.pose.squint = glance ? 0.45 : 0; kid.pose.lean = 0.08;
      kid.pose.armL = [-0.9, 0, -0.25]; kid.pose.armR = [-0.9, 0, 0.25];
      break;
    }
    case 'BITE': biteUpdate(dt); break;
    case 'SETTLE': settleUpdate(dt); break;
    case 'GULP': gulpUpdate(dt); break;
    case 'CHEW': chewUpdate(dt); break;
    case 'TURN': turnUpdate(dt, false); break;
    case 'TURN_FAST': turnUpdate(dt, true); break;
    case 'CRASH': crashUpdate(dt); break;
    case 'R_ZENBU': reactZenbu(dt, false); break;
    case 'R_ZENBU_FINAL': reactZenbu(dt, true); break;
    case 'CLEAR': clearUpdate(dt); break;
    case 'R_HITOKUCHI': reactHitokuchi(dt); break;
    case 'R_BAREBARE': reactBarebare(dt); break;
    case 'R_YUKA': reactYuka(dt); break;
    case 'END': endUpdate(dt); break;
  }
  // ケーキの物理
  if (G.cake) {
    const c = G.cake;
    c.evaluate();
    c.stepLean(dt, G.time);
    c.stepFalls(dt);
    c.stepPieces(dt);
    c.updateMatrices(dt);
    for (const ev of c.events) handleCakeEvent(ev);
    c.events.length = 0;
  }
  const fe = fruits.update(dt);
  for (const ev of fe) { if (ev.kind === 'fruitBowl') sfx.tink(); else if (ev.kind === 'fruitLand') sfx.plop(); }
  for (const ev of fruits.events) { /* hop 開始 */ }
  fruits.events.length = 0;
  // くず
  for (let i = 0; i < crumbs.length; i++) {
    const c = crumbs[i];
    if (c.life <= 0) { crumbMesh.setMatrixAt(i, ZERO4); continue; }
    c.life -= dt;
    c.v.y -= 3.2 * dt;
    c.p.addScaledVector(c.v, dt);
    const fl = heights.onTable(c.p.x, c.p.z) ? TABLE.y + 0.003 : 0.003;
    if (c.p.y < fl) { c.p.y = fl; c.v.multiplyScalar(0.3); }
    const s = Math.min(1, c.life * 2);
    _mm.compose(c.p, _qq.setFromEuler(c.r), _ss.set(s, s, s));
    crumbMesh.setMatrixAt(i, _mm);
  }
  crumbMesh.instanceMatrix.needsUpdate = true;
  // ハート
  for (const h of hearts) if (h.visible) {
    h.userData.t += dt;
    const t = h.userData.t;
    if (t < 0) { h.scale.setScalar(0.001); continue; }
    const i = hearts.indexOf(h);
    h.position.set(kid.root.position.x - 0.1 + Math.sin(t * 2 + i) * 0.08, 1.25 + t * 0.22, kid.root.position.z + (i - 2.5) * 0.06);
    h.rotation.y = t * 2; h.scale.setScalar(Math.min(1, t * 3) * Math.max(0, 1 - t / 3));
    if (t > 3) h.userData.t = -0.3;
  }
  // くまの姿勢
  kid.pose.bellyGrow += (G.bellyGoal - kid.pose.bellyGrow) * Math.min(1, dt * 1.5);
  applyPose(kid, dt, G.time);
  applyPose(mama, dt, G.time);
  // カメラ
  const k = 1 - Math.exp(-dt * G.goal.speed);
  G.cam.pos.lerp(G.goal.pos, k); G.cam.look.lerp(G.goal.look, k); G.cam.fov += (G.goal.fov - G.cam.fov) * k;
  const sway = G.phase === 'BITE' ? 0 : 1;
  camera.position.copy(G.cam.pos).add(_tmp.set(Math.sin(G.time * 0.37) * 0.02 * sway, Math.sin(G.time * 0.51) * 0.012 * sway, 0));
  camera.aspect = innerWidth / innerHeight;
  // 4:3 の画面（12.9 インチ）でも、1194×834 と同じ左右の広さを映す
  const REF = 1194 / 834;
  camera.fov = camera.aspect >= REF ? G.cam.fov : 2 * Math.atan(Math.tan(G.cam.fov * Math.PI / 360) * REF / camera.aspect) * 180 / Math.PI;
  camera.updateProjectionMatrix();
  camera.lookAt(G.cam.look);
  // フォーク
  if (fork.visible) fork.rotateX(Math.sin(G.time * 30) * 0.02 + (forkLift > 0 ? Math.sin(G.time * 40) * 0.08 : 0));
}
const ZERO4 = new THREE.Matrix4().makeScale(0, 0, 0), _mm = new THREE.Matrix4(), _qq = new THREE.Quaternion(), _ss = new THREE.Vector3();

function handleCakeEvent(ev) {
  if (ev.kind === 'topple') {
    G.topples.push(ev);
    sfx.topple();
  } else if (ev.kind === 'landed') {
    const t = G.topples.find(t => t.b === ev.b);
    if (t) t.res = ev.res;
    if (ev.res.floor > 0) {
      G.crashed = true;
      sfx.crash();
      // 落ちた場所の中心
      const fl = G.cake.pieces.filter(p => p.dest === 'FLOOR');
      const c = new THREE.Vector3();
      fl.forEach(p => c.add(p.p1));
      G.floorSpot = c.multiplyScalar(1 / Math.max(1, fl.length)).setY(0.1);
      if (G.phase === 'BITE') endStroke(true);
    }
  } else if (ev.kind === 'land' && ev.dest === 'ON_PLATE') {
    if (Math.random() < 0.4) tone(240, 160, 0.05, 'sine', 0.04);
  }
}

function endUpdate(dt) {
  const id = G.outcome;
  if (id === 'ZENBU_FINAL') {
    G.finalT += dt;
    // 天井からスプリンクル
    for (let i = 0; i < sprs.length; i++) {
      const s = sprs[i];
      if (!s.rest) {
        s.p.addScaledVector(s.v, dt);
        s.q.multiply(_qq.setFromEuler(new THREE.Euler(s.w * dt, s.w * 0.5 * dt, 0)));
        const fl = heights.onTable(s.p.x, s.p.z) ? TABLE.y + 0.004 : 0.004;
        if (s.p.y < fl) { s.p.y = fl; s.rest = true; s.q.setFromEuler(new THREE.Euler(Math.PI / 2, Math.random() * 6, 0)); }
      }
      _mm.compose(s.p, s.q, _ss.set(1, 1, 1));
      sprMesh.setMatrixAt(i, _mm);
    }
    sprMesh.instanceMatrix.needsUpdate = true;
    kid.pose.lean = -0.3; kid.pose.squint = 0.9; kid.pose.mouth = 0.3; kid.pose.puff = 0.1; kid.pose.fingerR = false;
    kid.pose.armL = [-0.3, 0, -1.0]; kid.pose.armR = [-0.3, 0, 1.0];
    kid.pose.bellyGrow = G.bellyGoal;
    mama.pose.fingerL = false; mama.pose.squint = 0.7; mama.pose.mouth = 0.55; mama.pose.brow = -0.3;
    mama.pose.armL = [-2.4, 0, -0.8]; mama.pose.armR = [-2.4, 0, 0.8];
    mama.pose.bounce = Math.abs(Math.sin(G.time * 5)) * 0.03;
  }
}

// ---- 描画ループ ----
let last = performance.now(), paused = false, acc = [];
function render() { renderer.render(scene, camera); }
function frame(now) {
  requestAnimationFrame(frame);
  if (paused) return;
  const dt = Math.min(0.05, Math.max(0.0005, (now - last) / 1000));
  last = now;
  update(dt);
  render();
  // 解像度の自動調整
  acc.push(dt);
  if (acc.length >= 40) {
    const avg = acc.reduce((a, b) => a + b, 0) / acc.length;
    acc = [];
    if (avg > 0.024 && dpr > 1) { dpr = Math.max(1, dpr - 0.25); renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false); }
    else if (avg < 0.0145 && dpr < maxDPR) { dpr = Math.min(maxDPR, dpr + 0.25); renderer.setPixelRatio(dpr); renderer.setSize(innerWidth, innerHeight, false); }
  }
}
addEventListener('resize', () => { renderer.setSize(innerWidth, innerHeight, false); });
requestAnimationFrame(frame);

// ---- 検証用（?probe のときだけ）----
if (PROBE) {
  window.c285 = {
    G, fruits, heights, camera, kid, mama, STAGES,
    pause(v) { paused = v; last = performance.now(); },
    advance(sec, step = 1 / 60) { const n = Math.round(sec / step); for (let i = 0; i < n; i++) update(step); render(); return G.phase; },
    render,
    jump(s) { newCake(s); G.eatenBefore = 0; setPhase('ENTER'); },
    setDpr(v) { dpr = v; renderer.setPixelRatio(v); renderer.setSize(innerWidth, innerHeight, false); },
    screenOf(v) { const p = new THREE.Vector3(...v).project(camera); return [(p.x * 0.5 + 0.5) * innerWidth, (-p.y * 0.5 + 0.5) * innerHeight]; },
    pieceScreen(filter) {
      const out = [];
      for (const p of G.cake.pieces) {
        if (!filter(p)) continue;
        const w = new THREE.Vector3().setFromMatrixPosition(p.wm);
        const s = w.clone().project(camera);
        out.push({ id: p.id, block: p.block.i, layer: p.layer, ring: p.ring, th: p.th, state: p.state, world: [w.x, w.y, w.z], sx: (s.x * 0.5 + 0.5) * innerWidth, sy: (-s.y * 0.5 + 0.5) * innerHeight });
      }
      return out;
    },
    state() {
      const c = G.cake; const st = c ? c.stats() : null;
      return {
        phase: G.phase, stage: G.stage, outcome: G.outcome, stats: st, fruits: fruits.counts(), history: G.history, lastBite: G.lastBite,
        blocks: c ? c.blocks.map(b => ({ i: b.i, up: b.up, down: !!b.down, lean: +b.lean.toFixed(4), leanTarget: +b.leanTarget.toFixed(4), margin: +(b.margin || 0).toFixed(4), risk: +(b.risk || 0).toFixed(3) })) : [],
        cam: camera.position.toArray().map(v => +v.toFixed(3)), dpr, stroke: { active: G.stroke.active, carved: G.stroke.carved, swept: G.stroke.swept }
      };
    }
  };
}

/* ---- 検証記録（インタラクティブ実装の完了条件 4）----
 * 入力＝指を置いてから離すまでの1本のなぞり（座標列と時間）。画面 1194×834 CSS px、左上原点。
 * 判定 judge()：ratio = このなぞりで子の皿へ移った塊の質量 ÷ ケーキ全体の質量
 *   floor > 0 → YUKA ／ ratio ≥ 0.85 → ZENBU（最後の段は ZENBU_FINAL）／ ratio ≤ 0.10 → HITOKUCHI ／ それ以外 → BAREBARE
 * 倒壊 Cake.evaluate()：重心から支え（1段目の塊の凸包）の縁までの距離 margin < 0.35R で、最も近い縁の外向きへ倒れる
 *
 * 丸いケーキ（段階1）の READY から
 *  A (556,403) を 0.12 秒タップ → carved=1, floor=0 ∧ ratio=0.017 ≤ 0.10 → HITOKUCHI
 *      ケーキは台に残り欠けが1つ。ママが子の頭をなで、ハートが上がる。次の操作は再プレイだけ
 *  B (507,447)→(690,447)→(507,451)→(690,437) を 2.1 秒 → 13 塊で前の支えが減り margin 0.083 < 0.084 → 手前へ倒壊
 *      → 倒れた 28 塊を寄せたところで離す → floor=0 ∧ 0.10 < ratio=0.668 < 0.85 → BAREBARE
 *      残った 19 塊ごとクロッシュをかぶせて奥へ下げる。次の操作は再プレイだけ
 *  C 前の帯を 10 往復（(506,453) から）→ 13 塊で倒壊 → 倒れた 47 塊をなぞり続けて 8.5 秒後に離す
 *      → floor=0 ∧ ratio=1.000 ≥ 0.85 → ZENBU。台が空になり、果物 30 個が器へ。ママが次の三段ケーキを運び、次のなぞりができる
 * 天井までの巨大ケーキ（段階4）の READY から
 *  D (603,533) を 0.12 秒タップ → floor=0 ∧ ratio=0.008 ≤ 0.10 → HITOKUCHI
 *  E 左の帯 (523,553)-(573,567) を 1.13 秒ジグザグ → 8 塊で margin 0.107 < 0.35×0.38 → 左（-x）へ倒壊 → 245 塊が床へ
 *      → floor=245 > 0 → YUKA（床に落ちた瞬間に一口が終わる）。床に散らばったまま残り、補正はしない
 *  F 前の帯 (536,555)-(655,567) をジグザグ → 8 塊で手前（+z）へ倒壊 → テーブル上の 280 塊をなぞり続けて 11.2 秒
 *      → floor=0 ∧ ratio=1.000 ≥ 0.85 → ZENBU_FINAL。天井からスプリンクルが降る
 */
