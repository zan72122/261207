// バスの うしろ — エンジンハッチを開けて、動くメカをのぞく
import * as THREE from '../vendor/three.module.min.js';
import { RoomEnvironment } from '../vendor/jsm/environments/RoomEnvironment.js';
import { Sound } from './audio.js';
import * as TX from './textures.js';
import { buildWorld, LIFT, PUL, CRANK_Y, CRANK_Z, CRANK_R, ROD_L } from './world.js';

const Q = new URLSearchParams(location.search);
const stage = document.getElementById('stage');
const hintEl = document.getElementById('hint');

// ---------------------------------------------------------------- 描画の準備
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
renderer.setPixelRatio(Q.has('lite') ? 1 : Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = !Q.has('lite');
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = TX.skyTexture();
scene.fog = new THREE.Fog('#f6dcc8', 36, 85);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.5;

const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200);
const hemi = new THREE.HemisphereLight('#d9eaff', '#b59a7c', 0.95);
const sun = new THREE.DirectionalLight('#fff0dc', 2.3);
sun.position.set(6, 11, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -7, near: 1, far: 40 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
scene.add(hemi, sun, sun.target);

const sound = new Sound();
const before = scene.children.slice();
let W;
try {
  W = await buildWorld(scene, { fallback: Q.has('fallback') });
} catch (e) {
  // GLBの組み立て中に思わぬ失敗があっても、基本図形の代用品で遊べるようにする
  console.warn('GLBでの組み立てに失敗、代用品で作りなおす', e);
  scene.children.filter((c) => !before.includes(c)).forEach((c) => scene.remove(c));
  W = await buildWorld(scene, { fallback: true });
}
const N = W.N;
const V3 = THREE.Vector3;
console.log(`[bus] source=${W.source}${W.url ? ' ' + W.url : ''} tris=${W.tris} pipeFix=${W.pipeFix}`);

// ---------------------------------------------------------------- 状態
const A_OPEN = THREE.MathUtils.degToRad(102);
const A_MAX = THREE.MathUtils.degToRad(112);
const IDLE = Math.PI * 2 * 0.55;
const OMAX = Math.PI * 2 * 2.0;
// ?fixed のときは1コマ=1/60秒として進める（遅い環境での確認用）
const FIXED = Q.has('fixed');
let vclock = 0;
const now = () => (FIXED ? vclock : performance.now() / 1000);
const S = {
  a: 0, av: 0, aTarget: 0, hissed: false, openedOnce: false,
  theta: 0, omega: IDLE, spin: null, rpm: 0, gaugeA: 2.2,
  look: { yaw: 0, pitch: 0, ty: 0, tp: 0, rel: 0 }, camB: 0,
  lightMode: 0, lamps: 0, charge: 0, cool: 0, vroomT: -10, celebT: -10,
  lastInput: now(), usedSpin: false, nextPuff: 1.2, shake: 0,
  ptr: null, down: null, led: { mode: 'bus', until: 0, x: 0, t: 0 },
};
const bump = new Map(); // ぷるん（部品のゆれ）
// ゲーム内時間で動くタイマー（ミリ秒指定）
const timers = [];
function later(fn, ms) { timers.push({ at: now() + ms / 1000, fn }); }
function runTimers(t) { for (let i = timers.length - 1; i >= 0; i--) if (t >= timers[i].at) { const f = timers[i].fn; timers.splice(i, 1); f(); } }
const flashes = new Map(); // タップした部品が少し光る

// ---------------------------------------------------------------- 粒（煙・きらきら・しずく）
const fx = new THREE.Group(); scene.add(fx);
const pickFx = new THREE.Group(); scene.add(pickFx);
function makePool(n, parent, matFn) {
  const items = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(matFn()); s.visible = false; parent.add(s);
    items.push({ s, life: 0, max: 1, v: new V3(), size0: 1, size1: 1, g: 0, op: 1, rot: 0, kind: '' });
  }
  return {
    items,
    spawn() {
      let best = items[0];
      for (const it of items) { if (it.life <= 0) { best = it; break; } if (it.life < best.life) best = it; }
      best.s.visible = true; return best;
    },
  };
}
const puffs = makePool(36, pickFx, () => new THREE.SpriteMaterial({ map: W.tex.puff, color: '#eef0f4', transparent: true, depthWrite: false, opacity: 0 }));
puffs.items.forEach((it) => { it.s.userData.part = 'Puff'; it.s.userData.item = it; });
const sparks = makePool(70, fx, () => new THREE.SpriteMaterial({ map: W.tex.star, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
const drops = makePool(30, fx, () => new THREE.SpriteMaterial({ map: W.tex.glow, color: '#7fd0ff', transparent: true, depthWrite: false, opacity: 0 }));
const flows = makePool(24, fx, () => new THREE.SpriteMaterial({ map: W.tex.glow, color: '#9fe8ff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
const rings = [];
for (let i = 0; i < 4; i++) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.075, 8, 28), new THREE.MeshStandardMaterial({ color: '#f4f5f8', roughness: 1, transparent: true, opacity: 0, depthWrite: false }));
  m.visible = false; fx.add(m); rings.push({ m, life: 0 });
}
const PASTEL = ['#ffd84a', '#ff8fb8', '#8fe3ff', '#b6f08a', '#ffffff', '#ffb36b', '#c9a6ff'];

function exhaustTipWorld() { return N.Exhaust.localToWorld(W.exhaustTip.clone()); }
function emitPuff(n = 2, scale = 1) {
  const tip = exhaustTipWorld();
  for (let i = 0; i < n; i++) {
    const it = puffs.spawn();
    it.s.position.copy(tip).add(new V3((Math.random() - 0.5) * 0.1, (Math.random() - 0.5) * 0.1, 0.05 + i * 0.08));
    const closeUp = S.camB;
    it.v.set(-0.12 - closeUp * 0.12 + (Math.random() - 0.5) * 0.25, 0.55 + closeUp * 0.3 + Math.random() * 0.3, 0.45 - closeUp * 0.25 + Math.random() * 0.3).multiplyScalar(0.8 + scale * 0.3);
    it.max = it.life = 2.6 + Math.random() * 1.2;
    it.size0 = 0.25 * scale; it.size1 = (1.1 + Math.random() * 0.5) * scale;
    it.op = 0.85; it.rot = (Math.random() - 0.5) * 0.6; it.g = 0;
    it.s.material.rotation = Math.random() * 6;
    it.s.material.color.setHSL(0.6, 0.08, 0.9 + Math.random() * 0.06);
  }
}
function emitRing() {
  const r = rings.find((x) => x.life <= 0) || rings[0];
  r.m.position.copy(exhaustTipWorld()).add(new V3(0, 0, 0.1));
  r.m.scale.setScalar(0.6); r.life = 2.4; r.m.visible = true;
}
function emitSparkles(p, n = 8, spd = 1.6, size = 0.22, colors = PASTEL) {
  for (let i = 0; i < n; i++) {
    const it = sparks.spawn();
    it.s.position.copy(p);
    const a = Math.random() * Math.PI * 2, b = (Math.random() - 0.3) * 1.4;
    it.v.set(Math.cos(a) * Math.cos(b), Math.sin(b) + 0.4, Math.sin(a) * Math.cos(b) * 0.6 + 0.4).multiplyScalar(spd * (0.5 + Math.random() * 0.7));
    it.max = it.life = 0.7 + Math.random() * 0.6;
    it.size0 = size * (0.7 + Math.random() * 0.6); it.size1 = it.size0 * 0.2;
    it.g = -2.2; it.op = 1; it.rot = (Math.random() - 0.5) * 8;
    it.s.material.color.set(colors[(Math.random() * colors.length) | 0]);
  }
}
function emitDrops(p, n = 12) {
  for (let i = 0; i < n; i++) {
    const it = drops.spawn();
    it.s.position.copy(p);
    const a = Math.random() * Math.PI * 2;
    it.v.set(Math.cos(a) * (0.4 + Math.random() * 0.8), 2.2 + Math.random() * 1.6, Math.sin(a) * (0.4 + Math.random() * 0.8));
    it.max = it.life = 1.1; it.size0 = 0.14 + Math.random() * 0.08; it.size1 = it.size0 * 0.8;
    it.g = -7; it.op = 0.95; it.rot = 0;
  }
}
// 配管の中を流れる光
const flowRuns = [];
function startFlow() {
  const path = W.pipePath;
  const lens = []; let L = 0;
  for (let i = 1; i < path.length; i++) { const d = path[i].distanceTo(path[i - 1]); lens.push(d); L += d; }
  for (let k = 0; k < 6; k++) flowRuns.push({ s: -k * 0.35, L, lens, it: null });
}
function pathPoint(s, lens) {
  const path = W.pipePath;
  let i = 0;
  while (i < lens.length && s > lens[i]) { s -= lens[i]; i++; }
  if (i >= lens.length) return path[path.length - 1].clone();
  return path[i].clone().lerp(path[i + 1], s / lens[i]);
}
function updateParticles(dt) {
  for (const pool of [puffs, sparks, drops, flows]) {
    for (const it of pool.items) {
      if (it.life <= 0) { if (it.s.visible) it.s.visible = false; continue; }
      it.life -= dt;
      const k = 1 - Math.max(it.life, 0) / it.max;
      it.v.y += it.g * dt;
      if (pool === puffs) it.v.multiplyScalar(Math.exp(-dt * 0.35));
      it.s.position.addScaledVector(it.v, dt);
      const sz = it.size0 + (it.size1 - it.size0) * (pool === puffs ? 1 - Math.pow(1 - k, 2.2) : k);
      it.s.scale.setScalar(sz);
      it.s.material.rotation += it.rot * dt;
      const fadeIn = pool === puffs ? Math.min(1, k * 8) : 1;
      it.s.material.opacity = it.op * fadeIn * (pool === puffs ? Math.pow(1 - k, 1.3) : (1 - k * k));
      if (it.life <= 0) it.s.visible = false;
    }
  }
  for (const r of rings) {
    if (r.life <= 0) { r.m.visible = false; continue; }
    r.life -= dt;
    const k = 1 - r.life / 2.4;
    r.m.position.add(new V3(-0.05 * dt, 0.75 * dt, 0.6 * dt));
    r.m.scale.setScalar(0.6 + k * 2.4);
    r.m.material.opacity = 0.8 * (1 - k);
  }
  for (let i = flowRuns.length - 1; i >= 0; i--) {
    const f = flowRuns[i];
    f.s += dt * 2.6;
    if (f.s > 0 && !f.it) {
      f.it = flows.spawn(); f.it.max = 99; f.it.life = 99; f.it.g = 0; f.it.v.set(0, 0, 0); f.it.op = 0.95; f.it.rot = 0;
      f.it.size0 = f.it.size1 = 0.26;
    }
    if (f.it) {
      if (f.s >= f.L) { f.it.life = 0; flowRuns.splice(i, 1); continue; }
      f.it.s.position.copy(W.bus.localToWorld(pathPoint(f.s, f.lens)));
    }
  }
}

// ---------------------------------------------------------------- LED表示（絵だけ）
const ICONS = {
  bus: ['..###########.', '.#..#..#..#..#', '.#..#..#..#..#', '.#############', '.#############', '###############', '..##.......##.', '..##.......##.'],
  heart: ['.###...###.', '#####.#####', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'],
  star: ['.....#.....', '....###....', '....###....', '###########', '.#########.', '..#######..', '..###.###..', '.###...###.', '.##.....##.'],
  smile: ['...#####...', '.##.....##.', '#.........#', '#..#...#..#', '#.........#', '#.#.....#.#', '#..#####..#', '#.........#', '.##.....##.', '...#####...'],
};
let ledKey = '';
function iconCells(name, ox, oy, color) {
  const cells = new Array(TX.LED_W * TX.LED_H).fill(0);
  const rows = ICONS[name];
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '#') continue;
      const X = ox + x, Y = oy + y;
      if (X >= 0 && X < TX.LED_W && Y >= 0 && Y < TX.LED_H) cells[Y * TX.LED_W + X] = color || 1;
    }
  });
  return cells;
}
function updateLED(dt, t) {
  const L = S.led;
  L.t += dt;
  if (L.until && t > L.until) { L.mode = 'bus'; L.until = 0; }
  let key, cells;
  if (L.mode === 'bus' && S.rpm > 0.32) {
    const bars = Math.round(S.rpm * 10);
    key = 'bars' + bars + (Math.floor(t * 8) % 2);
    cells = new Array(TX.LED_W * TX.LED_H).fill(0);
    for (let x = 0; x < TX.LED_W; x++) {
      const h = Math.max(1, Math.round((0.35 + 0.65 * Math.abs(Math.sin(x * 0.7 + t * 9))) * bars * TX.LED_H / 10));
      for (let y = TX.LED_H - h; y < TX.LED_H; y++) cells[y * TX.LED_W + x] = y < 3 ? '#ff5a3c' : y < 6 ? '#ffd23a' : '#7cf07a';
    }
  } else if (L.mode === 'bus') {
    const x = Math.floor(L.t * 5) % (TX.LED_W + 16) - 15;
    key = 'bus' + x;
    cells = iconCells('bus', x, 2);
  } else {
    const pulse = Math.floor(t * 4) % 2;
    const col = L.mode === 'heart' ? (pulse ? '#ff6f9a' : '#ff3d6e') : L.mode === 'star' ? (pulse ? '#ffe45a' : '#ffb52e') : (pulse ? '#7fe3ff' : '#ffa424');
    key = L.mode + pulse;
    const rows = ICONS[L.mode];
    cells = iconCells(L.mode, Math.floor((TX.LED_W - rows[0].length) / 2), Math.floor((TX.LED_H - rows.length) / 2), col);
  }
  if (key !== ledKey) { ledKey = key; TX.drawLED(W.tex.led, cells); }
}
function ledShow(mode, secs = 2.5) { S.led.mode = mode; S.led.until = now() + secs; }

// ---------------------------------------------------------------- 大きな「ブルン！」
function vroom() {
  const t = now();
  S.vroomT = t; S.shake = 1; S.cool = 3.2; S.charge = 0;
  sound.puff(true); later(() => sound.horn(), 180);
  emitPuff(7, 1.5); emitRing(); later(emitRing, 350);
  emitSparkles(exhaustTipWorld(), 10, 2.2, 0.3);
  emitSparkles(W.bus.localToWorld(new V3(0, 2.4, 0.8)), 14, 2.6, 0.3);
  ledShow('heart', 2.6);
  if (S.lamps < 5) {
    S.lamps++;
    const lamp = W.lamps[S.lamps - 1];
    later(() => { sound.chime(S.lamps - 1); emitSparkles(lamp.glow.getWorldPosition(new V3()), 10, 1.4, 0.22, ['#' + lamp.color.getHexString(), '#ffffff']); }, 420);
    if (S.lamps === 5) later(celebrate, 1300);
  }
}
function celebrate() {
  S.celebT = now();
  sound.fanfare();
  ledShow('star', 5);
  const c = W.bus.localToWorld(new V3(0, 2.6, 0.9));
  for (let i = 0; i < 4; i++) later(() => emitSparkles(c.clone().add(new V3((Math.random() - 0.5) * 4, Math.random() * 2, 0)), 16, 3, 0.34), i * 260);
  later(() => { S.lamps = 0; }, 5200);
}

// ---------------------------------------------------------------- タップ・ドラッグ
const ray = new THREE.Raycaster(); ray.camera = camera;
const ndc = new THREE.Vector2();
const pickRoots = [W.root, pickFx];
const DRIVE = { Fan: 'fanp', Belt: 'crank', Belt2: 'alt', EngineBlock: 'rub' };
const IMMEDIATE = new Set(['RearLight_L', 'RearLight_R', 'Cone_1', 'Cone_2', 'Toolbox', 'Bucket', 'Exhaust', 'Plug', 'OilCap', 'Gauge', 'Pipes', 'Lamps', 'Wheel_L', 'Wheel_R']);

// ?touchviz のとき、さわっている所に丸を出す（スクリーンショット用）
const tv = Q.has('touchviz') ? Object.assign(document.body.appendChild(document.createElement('div')), {}) : null;
if (tv) tv.style.cssText = 'position:fixed;left:0;top:0;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(255,255,255,.45);border:4px solid rgba(255,255,255,.95);box-shadow:0 0 0 3px rgba(60,50,90,.35);pointer-events:none;z-index:6;opacity:0';
function touchViz(e, on) { if (!tv) return; tv.style.opacity = on ? 1 : 0; tv.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; }
function visibleChain(o) { for (; o; o = o.parent) if (!o.visible) return false; return true; }
// 再帰で当てて、親の方へたどって部品名を見つける
function partOf(o) {
  for (let x = o; x; x = x.parent) {
    if (x.userData && x.userData.noPick) return null;
    if (x.userData && x.userData.part) return { part: x.userData.part, node: x };
  }
  return null;
}
function pick(cx, cy) {
  const r = renderer.domElement.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickRoots, true);
  let puff = null, main = null;
  for (const h of hits) {
    if (!visibleChain(h.object) || h.object.userData.noPick) continue;
    if (h.object.userData.part === 'Puff') {
      if (!puff && h.object.material.opacity > 0.2) puff = h;
      continue;
    }
    const p = partOf(h.object);
    if (!p) continue;
    main = { ...p, hit: h };
    break;
  }
  return { puff, main };
}
function screenOf(worldP) {
  const v = worldP.clone().project(camera);
  const r = renderer.domElement.getBoundingClientRect();
  return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
}
function pulleyWorld(key) { const p = PUL[key]; return W.bus.localToWorld(new V3(p.x, p.y, PUL.z)); }

function flashPart(node) { if (node) flashes.set(node, 1); }
function boing(node, amt = 1) { bump.set(node, { t: 0, amt }); }

function doTap(part, node, hit) {
  const p = hit ? hit.point : null;
  switch (part) {
    case 'RearLight_L': case 'RearLight_R':
      S.lightMode = (S.lightMode + 1) % 3; sound.click(); sound.tink(1250, 0.12); S.lightPulse = 1; break;
    case 'Cone_1': case 'Cone_2':
      sound.boing(); boing(N[part], 1.2); break;
    case 'Toolbox': {
      const tb = W.toolbox; tb.open = !tb.open; sound.tink(tb.open ? 660 : 520, 0.2); if (tb.open) later(() => sound.pop(), 160);
      boing(N.Toolbox, 0.5); break;
    }
    case 'Bucket':
      sound.splash(); emitDrops(W.bucket.water.getWorldPosition(new V3()), 14); W.bucket.ripple = 1; boing(N.Bucket, 0.6); break;
    case 'Exhaust':
      sound.puff(true); emitPuff(4, 1.2); emitRing(); break;
    case 'Plug': {
      const i = node.userData.index ?? 0; firePlug(i, true); sound.spark(); S.omega = Math.min(S.omega + 2.5, OMAX * 1.15); break;
    }
    case 'OilCap':
      W.oil.t = 0; sound.pop(); later(() => sound.tink(990, 0.12), 380); break;
    case 'Gauge':
      W.gauge.wig = 1; sound.tink(1560, 0.1); break;
    case 'Pipes':
      startFlow(); for (let i = 0; i < 5; i++) later(() => sound.pop(), i * 120); break;
    case 'Lamps':
      for (let i = 0; i < Math.max(1, S.lamps); i++) later(() => sound.chime(i), i * 110);
      S.lampWave = 1; break;
    case 'Wheel_L': case 'Wheel_R':
      sound.knock(); boing(N[part], 0.6); break;
  }
  if (part !== 'Lamps' && part !== 'Puff') flashPart(node);
  if (p) emitSparkles(p, 6, 1.2, 0.16);
}
function doTapUp(part, node, hit) {
  const p = hit ? hit.point : null;
  if (part === 'BusBody') { sound.knock(); S.wobble = 1; }
  else if (part === 'LED') { const m = ['heart', 'star', 'smile']; ledShow(m[(m.indexOf(S.led.mode) + 1) % 3], 2.5); sound.tink(1046, 0.14); }
  else if (part === 'Ground') sound.tink(1400, 0.05);
  if (p) emitSparkles(p, 5, 1.0, 0.14);
}
function popPuff(h) {
  const it = h.object.userData.item;
  if (!it || it.life <= 0) return;
  sound.pop();
  emitSparkles(h.object.position.clone(), 9, 1.5, 0.2, ['#ffffff', '#ffe9a8', '#bfe8ff']);
  it.life = 0; it.s.visible = false;
}

function onDown(e) {
  sound.unlock();
  touchViz(e, true);
  S.lastInput = now(); setHint(null);
  const { puff, main } = pick(e.clientX, e.clientY);
  if (puff) popPuff(puff);
  if (S.ptr !== null) { // 2本目の指はタップだけ
    if (main && IMMEDIATE.has(main.part)) doTap(main.part, main.node, main.hit);
    return;
  }
  S.ptr = e.pointerId;
  try { renderer.domElement.setPointerCapture(e.pointerId); } catch (_) { /* ok */ }
  const d = S.down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: now(), moved: false, mode: 'look-pending', main, total: 0 };
  if (!main) return;
  const part = main.part;
  if (part === 'EngineHatch') {
    d.mode = 'hatch';
    S.hatchDrag = { y0: e.clientY, a0: S.a, ly: e.clientY, lt: now(), vel: 0 };
    flashPart(N.EngineHatch);
  } else if (DRIVE[part] && S.a > 0.55) {
    d.mode = 'drive';
    let key = DRIVE[part];
    if (main.hit.object.name === 'BeltLoop') {
      const lp = W.bus.worldToLocal(main.hit.point.clone());
      key = ['crank', 'alt', 'fanp'].reduce((b, k) => (Math.hypot(PUL[k].x - lp.x, PUL[k].y - lp.y) < Math.hypot(PUL[b].x - lp.x, PUL[b].y - lp.y) ? k : b), 'crank');
    }
    const piv = key === 'rub' ? null : screenOf(pulleyWorld(key));
    S.spin = { key, piv, last: piv ? Math.atan2(e.clientY - piv.y, e.clientX - piv.x) : 0, lt: now(), part, node: main.node };
    flashPart(main.node);
  } else if (IMMEDIATE.has(part)) {
    doTap(part, main.node, main.hit);
  } else {
    d.mode = 'tapup';
  }
}
function onMove(e) {
  if (S.ptr === e.pointerId) touchViz(e, true);
  if (e.pointerId !== S.ptr || !S.down) return;
  const d = S.down, t = now();
  S.lastInput = t;
  const dx = e.clientX - d.lx, dy = e.clientY - d.ly;
  d.total += Math.hypot(dx, dy);
  if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 12) d.moved = true;
  if (d.mode === 'hatch') {
    const H = renderer.domElement.clientHeight;
    const k = A_OPEN / (0.36 * H);
    const na = THREE.MathUtils.clamp(S.hatchDrag.a0 - (e.clientY - S.hatchDrag.y0) * k, -0.03, A_MAX);
    const dtm = Math.max(t - S.hatchDrag.lt, 1 / 120);
    S.hatchDrag.vel = THREE.MathUtils.lerp(S.hatchDrag.vel, (na - S.a) / dtm, 0.5);
    S.hatchDrag.lt = t;
    if (na > 0.08 && S.a <= 0.08) sound.creak(true);
    S.a = na; S.av = 0;
  } else if (d.mode === 'drive') {
    const sp = S.spin;
    let dth = 0;
    if (sp.key === 'rub') {
      dth = Math.hypot(dx, dy) * 0.014;
    } else {
      const r = Math.hypot(e.clientX - sp.piv.x, e.clientY - sp.piv.y);
      const ang = Math.atan2(e.clientY - sp.piv.y, e.clientX - sp.piv.x);
      let da = ang - sp.last;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      sp.last = ang;
      if (r > 14) dth = THREE.MathUtils.clamp(da, -1.2, 1.2) * PUL[sp.key].r / PUL.crank.r;
    }
    const dtm = Math.max(t - sp.lt, 1 / 120);
    sp.lt = t;
    S.theta += dth;
    S.omega = THREE.MathUtils.clamp(THREE.MathUtils.lerp(S.omega, dth / dtm, 0.3), -OMAX * 1.1, OMAX * 1.1);
    if (Math.abs(dth) > 0) S.spinAccum = (S.spinAccum || 0) + Math.abs(dth);
    if (S.spinAccum > 6) S.usedSpin = true;
  } else if (d.mode === 'look-pending' || d.mode === 'tapup') {
    if (d.moved) d.mode = 'look';
  }
  if (d.mode === 'look') {
    S.look.ty = THREE.MathUtils.clamp(S.look.ty - dx * 0.0035, -0.5, 0.5);
    S.look.tp = THREE.MathUtils.clamp(S.look.tp + dy * 0.0025, -0.12, 0.32);
    S.look.rel = 0;
  }
  d.lx = e.clientX; d.ly = e.clientY;
}
function onUp(e) {
  sound.unlock(); // iOSは指を離したときにも音の許可を取りなおす
  touchViz(e, false);
  if (e.pointerId !== S.ptr) return;
  const d = S.down, t = now();
  S.ptr = null; S.down = null;
  if (!d) return;
  const isTap = !d.moved && t - d.t < 0.6;
  if (d.mode === 'hatch') {
    const hd = S.hatchDrag; S.hatchDrag = null;
    if (isTap) {
      S.aTarget = S.a > A_OPEN * 0.5 ? 0 : A_OPEN;
    } else if (hd.vel > 2.2) S.aTarget = A_OPEN;
    else if (hd.vel < -2.2) S.aTarget = 0;
    else S.aTarget = S.a > A_OPEN * 0.38 ? A_OPEN : 0;
    if (!isTap) S.av = THREE.MathUtils.clamp(hd.vel, -6, 6);
    sound.creak(S.aTarget > 0);
    if (S.aTarget > 0) { S.openedOnce = true; S.hissed = false; }
  } else if (d.mode === 'drive') {
    if (isTap) {
      const part = S.spin.part;
      const kick = part === 'EngineBlock' ? 4 : part === 'Fan' ? 4.5 : 3.5;
      S.omega = THREE.MathUtils.clamp(S.omega + kick * (S.omega < 0 ? -1 : 1), -OMAX * 1.15, OMAX * 1.15);
      if (part === 'EngineBlock') { sound.brrm(); boing(N.EngineBlock, 0.25); } else sound.tink(part === 'Fan' ? 760 : 980, 0.14);
      if (d.main) emitSparkles(d.main.hit.point, 6, 1.2, 0.16);
    }
    S.spin = null;
  } else if (d.mode === 'tapup' && isTap && d.main) {
    doTapUp(d.main.part, d.main.node, d.main.hit);
  } else if (d.mode === 'look-pending' && isTap && !d.main) {
    sound.tink(1400, 0.04);
  }
  if (d.mode === 'look') S.look.rel = t;
}
renderer.domElement.addEventListener('pointerdown', onDown);
renderer.domElement.addEventListener('pointermove', onMove);
renderer.domElement.addEventListener('pointerup', onUp);
renderer.domElement.addEventListener('pointercancel', onUp);
renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

// ---------------------------------------------------------------- 毎フレーム
function firePlug(i, manual) {
  const p = W.pistons[i];
  p.f = 1;
  const pl = W.plugs[i];
  pl.t = 1;
  if (manual) emitSparkles(pl.spark.getWorldPosition(new V3()), 7, 1.0, 0.14, ['#cfefff', '#ffffff', '#9fdcff']);
}
const _q = new THREE.Quaternion(), _up = new V3(0, 1, 0);
function updateHatch(dt) {
  if (!S.hatchDrag) {
    const steps = Math.ceil(dt / (1 / 240));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      S.av += (60 * (S.aTarget - S.a) - 10.5 * S.av) * h;
      S.a += S.av * h;
      if (S.a < 0) {
        if (S.av < -1.0) { sound.clunk(); S.shake = Math.max(S.shake, 0.35); }
        S.a = 0; S.av = -S.av * 0.18;
      }
      if (S.a > A_MAX) { S.a = A_MAX; S.av = 0; }
    }
  }
  if (!S.hissed && S.a > A_OPEN * 0.85) { S.hissed = true; sound.hiss(); }
  if (S.a < A_OPEN * 0.3) S.hissed = false;
  const hatch = N.EngineHatch;
  hatch.rotation.x = -S.a;
  hatch.updateMatrix();
  for (const st of W.struts) {
    const B = st.Bl.clone().applyEuler(hatch.rotation).add(hatch.position);
    const dir = B.clone().sub(st.A); const len = dir.length(); dir.normalize();
    _q.setFromUnitVectors(_up, dir);
    st.a.position.copy(st.A); st.a.quaternion.copy(_q); st.a.scale.set(1, Math.min(len, 0.55), 1);
    st.r.position.copy(st.A).addScaledVector(dir, 0.4); st.r.quaternion.copy(_q); st.r.scale.set(1, Math.max(len - 0.4, 0.01), 1);
  }
  const open01 = THREE.MathUtils.clamp(S.a / A_OPEN, 0, 1);
  W.bayLight.intensity = 2.6 * THREE.MathUtils.smoothstep(open01, 0.15, 0.7);
  W.bayLampMat.emissiveIntensity = 1.6 * THREE.MathUtils.smoothstep(open01, 0.15, 0.6);
  return open01;
}
function updateDrive(dt, t) {
  if (!S.spin) {
    S.omega += (IDLE - S.omega) * (1 - Math.exp(-dt / 1.3));
    S.theta += S.omega * dt;
  } else if (t - S.spin.lt > 0.06) {
    S.omega *= Math.exp(-dt * 8);
  }
  S.rpm = THREE.MathUtils.clamp(Math.abs(S.omega) / OMAX, 0, 1);
  const th = S.theta;
  N.Belt.rotation.z = -th;
  N.Belt2.rotation.z = -th * PUL.crank.r / PUL.alt.r;
  N.Fan.rotation.z = -th * PUL.crank.r / PUL.fanp.r;
  W.tex.belt.offset.x = ((th * PUL.crank.r) / W.beltLen) % 1;
  W.fanBlur.opacity = 0.5 * THREE.MathUtils.smoothstep(S.rpm, 0.45, 1.0);
  const ep = N.EngineBlock.position;
  for (const p of W.pistons) {
    const psi = th + p.phase;
    p.web.rotation.x = psi;
    const y1 = CRANK_Y + CRANK_R * Math.cos(psi), z1 = CRANK_Z + CRANK_R * Math.sin(psi);
    const s = CRANK_R * Math.sin(psi);
    const y2 = y1 + Math.sqrt(ROD_L * ROD_L - s * s);
    p.piston.position.y = y2 + 0.035 - ep.y;
    p.rod.position.set(p.x - ep.x, (y1 + y2) / 2 - ep.y, (z1 + CRANK_Z) / 2 - ep.z);
    p.rod.rotation.x = Math.atan2(CRANK_Z - z1, y2 - y1);
    p.rod.scale.y = ROD_L;
    const cnt = Math.floor((th + p.fire) / (Math.PI * 4));
    if (p.cnt === undefined) p.cnt = cnt;
    if (cnt > p.cnt) firePlug(W.pistons.indexOf(p), false);
    p.cnt = cnt;
    p.f = Math.max(0, (p.f || 0) - dt * 4.5);
    p.flashMat.opacity = p.f * 0.95;
  }
  for (const pl of W.plugs) {
    pl.t = Math.max(0, pl.t - dt * 5);
    pl.spark.material.opacity = pl.t;
    pl.spark.scale.setScalar(0.001 + pl.t * 0.26);
    pl.spark.material.rotation += dt * 6;
  }
  // ぜんぶ回すと「ブルン！」
  S.cool = Math.max(0, S.cool - dt);
  if (S.rpm > 0.8) S.charge += dt; else S.charge = Math.max(0, S.charge - dt * 0.6);
  if (S.charge > 0.6 && S.cool <= 0) vroom();
  // 回転計
  const ga = 2.2 - 4.4 * S.rpm;
  S.gaugeA += (ga - S.gaugeA) * (1 - Math.exp(-dt * 10));
  W.gauge.wig = Math.max(0, W.gauge.wig - dt * 1.5);
  W.gauge.needle.rotation.z = S.gaugeA + Math.sin(t * 30) * 0.4 * W.gauge.wig + Math.sin(t * 47) * 0.02 * S.rpm;
}
function updateLights(dt, t) {
  const vf = Math.max(0, 1 - (t - S.vroomT) / 1.4);
  const cel = t - S.celebT < 5;
  const on = ((t * 1.5) % 1) < 0.55;
  S.lightPulse = Math.max(0, (S.lightPulse || 0) - dt * 2);
  for (const L of W.lights) {
    let am = (S.lightMode === 0 || (S.lightMode === 1 && L.side < 0) || (S.lightMode === 2 && L.side > 0)) && on;
    if (vf > 0 || cel) am = ((t * 7) % 1) < 0.5;
    if (L.amber) L.amber.emissiveIntensity = am ? 1.5 : 0.04;
    L.gAmber.material.opacity = am ? 0.55 : 0;
    const red = 0.45 + S.rpm * 0.8 + vf * 1.6 + S.lightPulse * 0.8;
    if (L.red) L.red.emissiveIntensity = red;
    L.gRed.material.opacity = Math.min(0.8, 0.12 + S.rpm * 0.3 + vf * 0.5 + S.lightPulse * 0.3);
    L.amberOn = am;
  }
  for (const m of W.markers) {
    const L = W.lights.find((l) => l.side === m.side);
    m.mat.emissiveIntensity = L.amberOn ? 2.6 : 0.15;
  }
  // 進み具合ランプ
  S.lampWave = Math.max(0, (S.lampWave || 0) - dt * 1.2);
  W.lamps.forEach((lp, i) => {
    let lit = i < S.lamps ? 1 : 0;
    if (cel) lit = 0.5 + 0.5 * Math.sin(t * 12 + i * 1.3);
    const wave = S.lampWave * Math.max(0, Math.sin(S.lampWave * 10 - i * 0.8));
    const v = Math.max(lit, wave * 0.8);
    lp.mat.emissiveIntensity = 0.06 + v * 2.6;
    lp.glow.material.opacity = v * 0.85;
  });
}
function updateProps(dt, t) {
  for (const [node, b] of bump) {
    b.t += dt;
    const k = Math.exp(-b.t * 6) * Math.sin(b.t * 26) * b.amt;
    if (node.name.startsWith('Cone')) { node.rotation.z = 0.22 * Math.exp(-b.t * 3.5) * Math.sin(b.t * 13) * b.amt; node.scale.set(1 + 0.05 * k, 1 - 0.08 * k, 1 + 0.05 * k); }
    else node.scale.set(1 + 0.06 * k, 1 - 0.09 * k, 1 + 0.06 * k);
    if (b.t > 2) { bump.delete(node); node.scale.set(1, 1, 1); if (node.name.startsWith('Cone')) node.rotation.z = 0; }
  }
  for (const [node, f] of flashes) {
    const nf = f - dt * 2.5;
    node.traverse((o) => {
      if (!o.isMesh || !o.material || !o.material.emissive || o.material.userData.noFlash) return;
      const m = o.material;
      if (!m.userData.e0) m.userData.e0 = m.emissive.clone();
      m.emissive.copy(m.userData.e0).addScalar(0.28 * Math.max(nf, 0));
    });
    if (nf <= 0) flashes.delete(node); else flashes.set(node, nf);
  }
  // 工具箱
  const tb = W.toolbox;
  tb.a += ((tb.open ? 1 : 0) - tb.a) * (1 - Math.exp(-dt * 9));
  tb.lidPiv.rotation.x = -1.9 * tb.a;
  tb.s += ((tb.open ? 1 : 0) - tb.s) * (1 - Math.exp(-dt * (tb.open ? 5 : 12)));
  tb.tools.scale.setScalar(Math.max(0.001, tb.s));
  tb.tools.position.y = 0.55 + 0.38 * tb.s + (tb.open ? Math.sin(t * 3) * 0.02 : 0);
  tb.tools.rotation.y = tb.open ? Math.sin(t * 1.4) * 0.5 : 0;
  // オイルのふた
  const oil = W.oil;
  oil.t += dt;
  const ot = oil.t;
  oil.g.position.y = oil.y0 + (ot < 0.7 ? Math.sin(ot / 0.7 * Math.PI) * 0.32 : 0);
  oil.g.rotation.y = ot < 0.7 ? ot * 18 : 0;
  // バケツの水
  const bk = W.bucket;
  bk.ripple = Math.max(0, bk.ripple - dt * 1.2);
  bk.water.position.y = 0.47 + Math.sin(t * 18) * 0.025 * bk.ripple;
  bk.water.scale.set(1 + Math.sin(t * 14) * 0.05 * bk.ripple, 1, 1 + Math.cos(t * 14) * 0.05 * bk.ripple);
}
// ---------------------------------------------------------------- カメラ
const VIEW = {
  wide: { target: new V3(0, 2.85, 0.6), w: 11.2, h: 7.6, pitch: 0.1 },
  open: { target: new V3(0, 2.5, 0.6), w: 5.9, h: 4.0, pitch: 0.16 },
};
function fitDist(w, h) {
  const vf = THREE.MathUtils.degToRad(camera.fov);
  const dh = (h / 2) / Math.tan(vf / 2);
  const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  const dw = (w / 2) / Math.tan(hf / 2);
  return Math.max(dh, dw);
}
const _t = new V3();
function updateCamera(dt, t, open01) {
  const goal = THREE.MathUtils.smoothstep(open01, 0.05, 0.85);
  S.camB += (goal - S.camB) * (1 - Math.exp(-dt * 3.2));
  const b = S.camB;
  if (S.look.rel && t - S.look.rel > 3.5 && !S.down) { S.look.ty *= Math.exp(-dt * 1.5); S.look.tp *= Math.exp(-dt * 1.5); }
  S.look.yaw += (S.look.ty - S.look.yaw) * (1 - Math.exp(-dt * 8));
  S.look.pitch += (S.look.tp - S.look.pitch) * (1 - Math.exp(-dt * 8));
  const dist = THREE.MathUtils.lerp(fitDist(VIEW.wide.w, VIEW.wide.h), fitDist(VIEW.open.w, VIEW.open.h), b);
  _t.lerpVectors(VIEW.wide.target, VIEW.open.target, b);
  const pitch = THREE.MathUtils.lerp(VIEW.wide.pitch, VIEW.open.pitch, b) + S.look.pitch;
  const yaw = S.look.yaw + Math.sin(t * 0.25) * 0.012;
  camera.position.set(_t.x + dist * Math.sin(yaw) * Math.cos(pitch), _t.y + dist * Math.sin(pitch), _t.z + dist * Math.cos(yaw) * Math.cos(pitch));
  camera.lookAt(_t);
}
// ---------------------------------------------------------------- 手のヒント（文字なし）
let hintMode = null;
function setHint(m) {
  hintMode = m;
  if (!m) { hintEl.style.opacity = 0; hintEl.classList.remove('press'); }
}
function updateHint(t) {
  const idle = t - S.lastInput;
  const open = S.a > A_OPEN * 0.6;
  let want = null;
  if (!S.down) {
    if (!open && idle > (S.openedOnce ? 7 : 2.2)) want = 'hatch';
    else if (open && S.a > A_OPEN * 0.9 && idle > (S.usedSpin ? 9 : 3.5)) want = 'fan';
  }
  if (want !== hintMode) setHint(want);
  if (!want) return;
  hintEl.classList.add('press');
  const tipX = 46, tipY = 6;
  let x, y, op = 1;
  if (want === 'hatch') {
    const a = screenOf(W.handle.getWorldPosition(new V3()));
    const ph = (t % 2.4) / 2.4;
    const e = ph < 0.15 ? 0 : ph > 0.8 ? 1 : (ph - 0.15) / 0.65;
    const ease = e * e * (3 - 2 * e);
    const H = renderer.domElement.clientHeight;
    x = a.x; y = a.y - ease * H * 0.2;
    op = ph < 0.08 ? ph / 0.08 : ph > 0.85 ? (1 - ph) / 0.15 : 1;
  } else {
    const c = screenOf(N.Fan.getWorldPosition(new V3()));
    const e = screenOf(N.Fan.localToWorld(new V3(0.36, 0, 0)));
    const R = Math.max(30, Math.hypot(e.x - c.x, e.y - c.y));
    const ang = t * 3.2;
    x = c.x + Math.cos(ang) * R; y = c.y + Math.sin(ang) * R;
  }
  hintEl.style.opacity = op;
  hintEl.style.transform = `translate(${x - tipX}px, ${y - tipY}px)`;
}
// ---------------------------------------------------------------- 回す
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (!sound.ctx) return;
  if (document.hidden) sound.ctx.suspend(); else sound.ctx.resume();
});
resize();

let last = now();
function frame() {
  if (FIXED) vclock += 1 / 60;
  const t = now();
  const dt = Math.min(0.05, t - last); last = t;
  runTimers(t);
  const open01 = updateHatch(dt);
  updateDrive(dt, t);
  // ハッチの取っ手：閉じているときは、ほんのり光って誘う
  W.handleMat.emissiveIntensity = (1 - open01) * (0.25 + 0.25 * Math.sin(t * 4));
  // ときどき煙
  S.nextPuff -= dt * (1 + 5 * S.rpm);
  if (S.nextPuff <= 0) {
    emitPuff(S.rpm > 0.5 ? 3 : 2, 0.8 + S.rpm * 0.6);
    if (S.rpm < 0.5) sound.puff(false);
    S.nextPuff = 2.0 + Math.random() * 2.2;
  }
  updateLights(dt, t);
  updateProps(dt, t);
  updateParticles(dt);
  updateLED(dt, t);
  // ゆれ
  S.shake = Math.max(0, S.shake - dt * 1.4);
  S.wobble = Math.max(0, (S.wobble || 0) - dt * 1.6);
  const vib = 0.003 + S.rpm * 0.012 + S.shake * 0.04;
  W.bus.position.y = LIFT + Math.sin(t * (40 + S.rpm * 60)) * vib;
  W.bus.position.x = Math.sin(t * 31) * vib * 0.4;
  W.bus.rotation.z = Math.sin(t * 9) * 0.012 * S.wobble + Math.sin(t * 23) * S.shake * 0.006;
  updateCamera(dt, t, open01);
  updateHint(t);
  sound.setEngine(S.rpm, open01);
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
document.getElementById('loading').classList.add('hide');
requestAnimationFrame(frame);

// 確認用（スクリーンショット撮影など）
window.__game = { S, W, camera, scene, vroom, A_OPEN, OMAX, IDLE, ready: true };
