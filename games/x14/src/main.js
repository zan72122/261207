import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildRoom } from './room.js';
import { buildFurniture } from './furniture.js';
import { Game } from './game.js';
import { bakeStatic } from './bake.js';
import { initBlocks } from './props.js';
import { Sound } from './audio.js';
import { blobTexture, hairNormalTexture } from './textures.js';

const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: DEBUG });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.92;
document.getElementById('stage').appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xd9cdb8);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.32;

const camera = new THREE.PerspectiveCamera(45, 1, 0.05, 40);
const blocks = initBlocks(scene);
const room = buildRoom(scene);
const furniture = buildFurniture(scene);
bakeStatic(room.group);
bakeStatic(furniture.group);
const sound = new Sound();
const mats = {
  body: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 }),
  skin: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 }),
  hair: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.38, normalMap: hairNormalTexture(), normalScale: new THREE.Vector2(0.55, 0.55), anisotropy: 0.65, sheen: 0.25, sheenRoughness: 0.5, sheenColor: new THREE.Color('#8a6a50') }),
  eye: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.1 }),
};
const game = new Game(scene, sound, mats, blobTexture());

// ---------- カメラ ----------
const CAM0 = new THREE.Vector3(0, 2.82, 4.5);
const CAM1 = new THREE.Vector3(0, 2.86, 4.75);
const CORE = [];
for (const [x, z] of [[-1.35, -1.25], [1.35, -1.25], [-1.35, 0.85], [1.35, 0.85]]) {
  CORE.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 1.15, z));
}
CORE.push(new THREE.Vector3(-0.85, 0, 1.2), new THREE.Vector3(0.25, 0, 1.2));
const WIDE = [...CORE, new THREE.Vector3(-1.65, 0, 1.15), new THREE.Vector3(1.6, 0, 1.15), new THREE.Vector3(0.3, 0, 1.35)];
const TOP = new THREE.Vector3(0, 1.55, -2.1);
let camBlend = 0;
let camBlendT = 0;
const _cp = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();

function fitCamera(t) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  const portrait = THREE.MathUtils.clamp((1.25 - camera.aspect) / 0.75, 0, 1);
  const FIT = portrait > 0.5 ? CORE : WIDE;
  _cp.lerpVectors(CAM0, CAM1, camBlend);
  _cp.z -= portrait * 0.55;
  _cp.x += Math.sin(t * 0.11) * 0.04;
  _cp.y += Math.sin(t * 0.07) * 0.015;
  camera.position.copy(_cp);
  // 縦方向の角度の範囲から見下ろす角度を決める
  let lo = Infinity;
  let hi = -Infinity;
  for (const p of FIT) {
    const a = Math.atan2(_cp.y - p.y, _cp.z - p.z);
    lo = Math.min(lo, a);
    hi = Math.max(hi, a);
  }
  const ta = Math.atan2(_cp.y - TOP.y, _cp.z - TOP.z);
  lo = Math.min(lo, ta);
  let pitch = (lo + hi) / 2;
  _e.set(-pitch, Math.sin(t * 0.09) * 0.008, 0, 'YXZ');
  camera.quaternion.setFromEuler(_e);
  camera.updateMatrixWorld(true);
  const inv = camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  let tx = 0;
  let ty = 0;
  for (const p of FIT) {
    _p.copy(p).applyMatrix4(inv);
    const d = -_p.z;
    tx = Math.max(tx, Math.abs(_p.x / d));
    ty = Math.max(ty, Math.abs(_p.y / d));
  }
  _p.copy(TOP).applyMatrix4(inv);
  ty = Math.max(ty, Math.abs(_p.y / -_p.z));
  let tv = Math.max(ty, tx / camera.aspect) * 1.04;
  // 縦長の画面：余った高さは床より窓側に使う
  if (tx / camera.aspect > ty) {
    const extra = Math.atan(tv) - Math.atan(ty);
    pitch -= extra * 0.3;
    _e.set(-pitch, Math.sin(t * 0.09) * 0.008, 0, 'YXZ');
    camera.quaternion.setFromEuler(_e);
  }
  camera.fov = THREE.MathUtils.clamp((2 * Math.atan(tv) * 180) / Math.PI, 30, 92);
  camera.updateProjectionMatrix();
}

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
}
window.addEventListener('resize', resize);
resize();

// ---------- 入力 ----------
const ray = new THREE.Raycaster();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const ndc = new THREE.Vector2();
function floorPoint(x, y) {
  ndc.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const out = new THREE.Vector3();
  return ray.ray.intersectPlane(floorPlane, out) ? out : null;
}
const fx = document.getElementById('fx');
function ripple(x, y) {
  const d = document.createElement('div');
  d.className = 'ripple';
  d.style.left = x + 'px';
  d.style.top = y + 'px';
  fx.appendChild(d);
  setTimeout(() => d.remove(), 700);
}
let drag = null;
const stage = document.getElementById('stage');
stage.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  sound.unlock();
  ripple(e.clientX, e.clientY);
  game.tapAt(floorPoint(e.clientX, e.clientY));
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, acc: 0 };
  hintHide();
});
stage.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const d = Math.hypot(e.clientX - drag.x, e.clientY - drag.y);
  drag.x = e.clientX;
  drag.y = e.clientY;
  drag.acc += d;
  if (drag.acc > 120) {
    drag.acc = 0;
    game.dragPush();
    ripple(e.clientX, e.clientY);
  }
});
const endDrag = () => (drag = null);
stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);
window.addEventListener('touchend', () => sound.unlock(), { passive: true });
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- 手のヒント ----------
const hint = document.getElementById('hint');
let hintOn = false;
function hintHide() {
  hintOn = false;
  hint.classList.remove('show');
}
let tapTimer = 0;
game.onAutoPush = () => {
  hint.classList.remove('tap');
  void hint.offsetWidth;
  hint.classList.add('tap');
  clearTimeout(tapTimer);
  tapTimer = setTimeout(() => hint.classList.remove('tap'), 700);
};
game.onClose = () => {
  camBlendT = game.time;
  room.setSunBoost(1.22);
};
const _hp = new THREE.Vector3();
function updateHint() {
  const g = game;
  const want = !g.closed && (g.phase === 'idle' || hint.classList.contains('tap')) && g.time - g.lastInput > 0.9 && g.time - g.lastPushEnd > 0.4 && g.canAdvance();
  if (want !== hintOn) {
    hintOn = want;
    hint.classList.toggle('show', want);
  }
  const tail = g.tailActor().kid;
  _hp.copy(tail.backPoint).project(camera);
  const x = (_hp.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-_hp.y * 0.5 + 0.5) * window.innerHeight;
  hint.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}

// ---------- ループ ----------
let last = performance.now();
let pr = Math.min(window.devicePixelRatio || 1, 2);
let slow = 0;
let fast = 0;
let frames = 0;
function frame(now) {
  const raw = (now - last) / 1000;
  const dt = Math.min(0.05, Math.max(0.0001, raw));
  last = now;
  // 重いときは解像度を少し下げる
  if (++frames > 90 && document.visibilityState === 'visible' && raw < 0.5) {
    if (raw > 0.024) slow++;
    else slow = Math.max(0, slow - 1);
    if (raw < 0.0175) fast++;
    else fast = 0;
    if (slow > 45 && pr > 1) {
      pr = Math.max(1, pr - 0.25);
      renderer.setPixelRatio(pr);
      resize();
      slow = 0;
    }
  }
  step(dt);
  requestAnimationFrame(frame);
}
function step(dt) {
  game.update(dt);
  const t = game.time;
  if (game.closed || game.phase === 'closing') camBlend = Math.min(1, camBlend + dt / 3);
  const cb = camBlend * camBlend * (3 - 2 * camBlend);
  const save = camBlend;
  camBlend = cb;
  fitCamera(t);
  camBlend = save;
  room.update(t, dt);
  furniture.update(t);
  blocks.sync();
  sound.update(dt);
  updateHint();
  renderer.render(scene, camera);
}
const MANUAL = params.has('manual');
if (!MANUAL) requestAnimationFrame(frame);

if (DEBUG) {
  window.__x14 = {
    game,
    camera,
    renderer,
    advance(sec, fps = 30) {
      const n = Math.max(1, Math.round(sec * fps));
      for (let i = 0; i < n - 1; i++) {
        game.update(1 / fps);
        room.update(game.time, 1 / fps);
        if (game.closed || game.phase === 'closing') camBlend = Math.min(1, camBlend + 1 / fps / 3);
      }
      step(1 / fps);
    },
    render() {
      step(1 / 60);
    },
    tap(x, y) {
      game.tapAt(floorPoint(x, y));
    },
  };
}
