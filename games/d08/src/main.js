// d08 みかん山の おうち — a garden sandbox on a mikan hillside.
// Tap: trees drop mikan (they grow back), the door opens (windows glow, chimney smokes),
// the chest pops its treasures out, flowers bloom bigger, clouds rain glitter.
// Drag: look around the garden. No text, no goal, no failure.
import * as THREE from '../lib/three.module.js';
import { GLTFLoader } from '../lib/addons/loaders/GLTFLoader.js';
import { mergeVertices } from '../lib/addons/utils/BufferGeometryUtils.js';
import { grassTexture, pathTexture, starTexture, puffTexture, interiorTexture, spillTexture, wingTexture } from './textures.js';
import { createSky, createEnvironment, COLORS } from './sky.js';
import { Sparkles, Smoke, Flakes } from './fx.js';
import { Sound } from './audio.js';
import { buildLand } from './land.js';

const params = new URLSearchParams(location.search);
const V3 = THREE.Vector3;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const easeOut = (k) => 1 - Math.pow(1 - k, 3);

// ---------------------------------------------------------------- renderer
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
let pixelRatio = params.has('dpr') ? Number(params.get('dpr')) : Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(pixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(COLORS.horizon, 70, 720);
const camera = new THREE.PerspectiveCamera(42, 1, 0.2, 1200);

const SUN_DIR = new V3(-0.62, 0.78, 0.34).normalize();
const sun = new THREE.DirectionalLight(0xfff0d8, 2.9);
sun.position.copy(SUN_DIR).multiplyScalar(22);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 4, far: 46 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.025;
sun.shadow.radius = 2.5;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xd8ecff, 0x84a05c, 1.25);
scene.add(hemi);
scene.add(createSky(SUN_DIR));
scene.environment = createEnvironment(renderer, SUN_DIR);
scene.environmentIntensity = 0.55;

const sound = new Sound();
const sparkles = new Sparkles(starTexture());
const smoke = new Smoke(puffTexture());
const flakes = new Flakes(200);
scene.add(sparkles.points, smoke.points, flakes.mesh);

// ---------------------------------------------------------------- shared state
let time = 0;
let lastInput = -1e9;          // time of the last real touch
let bigEventAt = -1;           // time of the first big change
const timers = [];
const after = (sec, fn) => timers.push({ at: time + sec, fn });
const entities = [];
const pickables = [];          // everything the tap ray may hit
const landTargets = [];        // surfaces glitter can settle on

class Spring {
  constructor(x = 0, k = 120, c = 11) { this.x = x; this.v = 0; this.target = x; this.k = k; this.c = c; }
  step(dt) {
    const n = dt > 0.02 ? 2 : 1, h = dt / n;
    for (let i = 0; i < n; i++) {
      this.v += (this.k * (this.target - this.x) - this.c * this.v) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}

const LAWN = '#6cb047';

// Path slabs are 6 cm tall: things resting on them sit a bit higher.
const PATH_RECTS = [[0, 4.6, 0.7, 1.3], [0.15, 2.6, 0.65, 0.9], [0, 1.15, 0.65, 0.65]];
function groundAt(x, z) {
  for (const [cx, cz, hx, hz] of PATH_RECTS) if (Math.abs(x - cx) < hx && Math.abs(z - cz) < hz) return 0.06;
  return 0;
}

// ---------------------------------------------------------------- loading
const loader = new GLTFLoader();
loader.load('assets/scene.glb', (gltf) => {
  try { build(gltf.scene); } catch (e) { console.error(e); }
}, undefined, (err) => console.error(err));

function smoothGeometry(geo) {
  let g = geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position') g.deleteAttribute(k);
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  return g;
}

function planarUV(mesh, scale) {
  const g = mesh.geometry;
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  const v = new V3();
  mesh.updateWorldMatrix(true, false);
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).applyMatrix4(mesh.matrixWorld);
    uv[i * 2] = v.x * scale; uv[i * 2 + 1] = v.z * scale;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

function register(entity) {
  entities.push(entity);
  entity.obj.userData.entity = entity;
  pickables.push(entity.obj);
  return entity;
}

let house, chest, trees = [], flowers = [], clouds = [], butterfly;
const bodies = [];             // fallen mikan
const treasures = [];
let mikanGeo, mikanMat;
let grassUniforms;
let ready = false;

function build(root) {
  scene.add(root);
  root.updateMatrixWorld(true);
  const N = (name) => root.children.find((o) => o.name === name);
  const meshesOf = (o) => { const a = []; o.traverse((c) => c.isMesh && a.push(c)); return a; };

  // default shadow flags
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // ---- ground, path, lawn texture
  const grassTex = grassTexture(renderer);
  const ground = N('Ground');
  for (const m of meshesOf(ground)) {
    planarUV(m, 0.42);
    m.castShadow = false;
    if (m.material.name === 'Grass') {
      m.material.map = grassTex;
      m.material.color.set(LAWN);
      m.material.roughness = 0.95;
    }
  }
  const path = N('Path');
  for (const m of meshesOf(path)) {
    planarUV(m, 0.9);
    m.material.map = pathTexture(renderer);
    m.material.color.set('#e3cf9f');
    m.material.roughness = 0.95;
    m.castShadow = false;
  }
  // the garden sits on top of a mikan hill that falls away to the sea
  const lawnMat = ground.children.find((m) => m.material && m.material.name === 'Grass').material;
  // the disc's earthy rim would show as a thin brown line where the lawn meets the hillside
  for (const m of meshesOf(ground)) if (m.material.name === 'Dirt') m.material = lawnMat;
  const { hill: meadow, sea, far } = buildLand(renderer, lawnMat);
  scene.add(meadow, sea, far);

  // grass tufts sway in the breeze (vertex shader), own material
  const grass = N('Grass');
  for (const m of meshesOf(grass)) {
    m.castShadow = false;
    m.material = m.material.clone();
    m.material.color.set('#5ea83c');
    m.material.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = { value: 0 };
      grassUniforms = sh.uniforms;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        float bend = clamp(position.y / 0.35, 0.0, 1.0);
        transformed.x += sin(uTime * 1.6 + position.x * 1.3 + position.z * 0.7) * 0.05 * bend;
        transformed.z += cos(uTime * 1.3 + position.z * 1.1) * 0.03 * bend;`);
    };
  }

  // background-ish pieces
  for (const name of ['Fence', 'Rocks']) for (const m of meshesOf(N(name))) m.material.roughness = 0.9;
  const statics = [ground, path, grass, N('Fence'), N('Rocks'), meadow];
  for (const s of statics) pickables.push(s);
  landTargets.push(ground, path, N('Fence'), N('Rocks'), meadow);

  // ---- mikan look (smooth, glossy peel)
  const m0 = N('Mikan_1_1');
  mikanGeo = smoothGeometry(m0.geometry);
  mikanMat = m0.material.clone();
  mikanMat.roughness = 0.42;
  mikanMat.color.set('#ff8c1a');

  buildHouse(N, meshesOf);
  buildTrees(N, meshesOf);
  buildChest(N, meshesOf);
  buildFlowers(N, meshesOf);
  buildClouds(N, meshesOf);
  buildButterfly();
  for (const t of trees) landTargets.push(t.obj);
  landTargets.push(house.body, house.roof, chest.base, chest.lid);

  onResize();
  renderer.compile(scene, camera);
  ready = true;
  document.getElementById('loading').classList.add('gone');
  time = 0;
  scheduleIntro();
}

// ---------------------------------------------------------------- house
function buildHouse(N, meshesOf) {
  const body = N('HouseBody'), roof = N('HouseRoof'), wins = N('HouseWindows'), door = N('Door');
  const winMat = wins.material.clone();
  wins.material = winMat;
  winMat.emissive.set('#ffb347');
  winMat.roughness = 0.15;
  winMat.metalness = 0.0;
  const dayGlass = new THREE.Color('#a9c7d8'), litGlass = new THREE.Color('#ffd98a');
  wins.castShadow = false;
  for (const m of meshesOf(roof)) if (m.material.name === 'Roof') { m.material.roughness = 0.7; }

  // the room behind the door (hidden inside the closed door's thickness)
  const inMat = new THREE.MeshBasicMaterial({ map: interiorTexture(), color: 0x404040 });
  const interior = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 1.18), inMat);
  interior.position.set(0, 0.02 + 0.59, -1.446);
  scene.add(interior);
  // light pool on the path
  const spillMat = new THREE.MeshBasicMaterial({ map: spillTexture(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const spillGeo = new THREE.PlaneGeometry(1.5, 1.7);
  spillGeo.rotateX(-Math.PI / 2);
  const spill = new THREE.Mesh(spillGeo, spillMat);
  spill.position.set(0, 0.066, -1.43 + 0.86);
  spill.renderOrder = 2;
  scene.add(spill);
  const lamp = new THREE.PointLight(0xffbf72, 0, 5, 2);
  lamp.position.set(0, 0.9, -1.0);
  scene.add(lamp);

  const group = new THREE.Group();          // pick proxy: all house parts share one entity
  house = {
    kind: 'house', obj: group, body, roof, door, open: false,
    doorS: new Spring(0, 34, 7.5), lights: 0, lightsTarget: 0, smokeOn: false, smokeT: 0, closeAt: Infinity, busyUntil: 0,
    anchors: [new V3(0, 0.7, -1.35), new V3(0, 2.7, -2.6), new V3(-0.78, 1.15, -1.4), new V3(0.78, 1.15, -1.4)],
    tap(point, auto) { auto ? (this.open ? null : houseOpen(true)) : (this.open ? houseClose() : houseOpen(false)); },
    update(dt) {
      door.rotation.y = -1.78 * Math.abs(this.doorS.step(dt));   // bounces off the frame, never into the wall
      this.lights += (this.lightsTarget - this.lights) * Math.min(1, dt * 1.6);
      const L = this.lights;
      winMat.color.lerpColors(dayGlass, litGlass, L);
      winMat.emissiveIntensity = 0.05 + L * 2.6;
      const openK = clamp(this.doorS.x, 0, 1);
      inMat.color.setScalar(0.25 + 0.75 * L);
      spillMat.opacity = L * openK * 0.5;
      lamp.intensity = L * openK * 3.5;
      if (this.smokeOn) {
        this.smokeT -= dt;
        if (this.smokeT <= 0) { this.smokeT = 0.24; smoke.puff(0.75, 3.28, -2.95, 1); }
      }
      if (time > this.closeAt) houseClose(true);
    },
  };
  // let rays that hit any part of the house resolve to the house entity
  for (const o of [body, roof, wins, door]) o.userData.entity = house;
  entities.push(house);
  pickables.push(body, roof, wins, door);
}

function houseOpen(auto) {
  const h = house;
  if (h.open) return;
  h.open = true;
  markBig();
  h.doorS.target = 1;
  sound.creak(true);
  after(0.55, () => { if (h.open) { h.lightsTarget = 1; sound.warm(); } });
  after(1.4, () => { if (h.open) { h.smokeOn = true; h.smokeT = 0; } });
  h.closeAt = time + (auto ? 20 : 26);
}
function houseClose() {
  const h = house;
  if (!h.open) return;
  h.open = false;
  h.closeAt = Infinity;
  h.smokeOn = false;
  h.lightsTarget = 0;
  after(0.35, () => { if (!h.open) { h.doorS.target = 0; sound.creak(false); } });
}

// ---------------------------------------------------------------- trees & mikan
const GREEN_MIKAN = new THREE.Color('#5c9a2c');
const RIPE_MIKAN = new THREE.Color('#ff8c1a');

function buildTrees(N, meshesOf) {
  for (let i = 1; i <= 3; i++) {
    const obj = N(`Tree_${i}`);
    for (const m of meshesOf(obj)) {
      if (m.material.name.startsWith('Leaf')) {
        m.geometry = smoothGeometry(m.geometry);
        m.material.roughness = 0.62;
        m.userData.leaf = true;
      }
    }
    const tree = {
      kind: 'tree', obj, i, scale: obj.scale.x, phase: i * 1.9, shake: new Spring(0, 85, 6), slots: [],
      leafColor: obj.children.find((c) => c.userData.leaf).material.color.clone(),
      anchors: [new V3()],
      tap(point, auto) { shakeTree(this, point, auto); },
      update(dt) {
        const s = this.shake.step(dt);
        obj.rotation.z = Math.sin(time * 0.9 + this.phase) * 0.012 + Math.sin(time * 2.3 + this.phase) * 0.004 + s * 0.07;
        obj.rotation.x = Math.sin(time * 0.7 + this.phase * 1.3) * 0.008 + s * 0.035;
        this.anchors[0].set(obj.position.x, 1.5 * this.scale, obj.position.z);
        for (const sl of this.slots) updateSlot(this, sl, dt);
      },
    };
    for (let j = 1; j <= 4; j++) {
      const m = N(`Mikan_${i}_${j}`);
      m.geometry = mikanGeo;
      m.material = mikanMat.clone();
      obj.attach(m);
      const slot = { tree, local: m.position.clone(), ls: m.scale.x, mesh: m, state: 'ripe', grow: 1, wait: 0, ph: j * 1.3 };
      m.userData.slot = slot;
      tree.slots.push(slot);
    }
    register(tree);
    trees.push(tree);
  }
}

function updateSlot(tree, sl, dt) {
  if (sl.state === 'empty') {
    sl.wait -= dt;
    if (sl.wait <= 0) {
      const m = new THREE.Mesh(mikanGeo, mikanMat.clone());
      m.castShadow = true;
      m.position.copy(sl.local);
      m.userData.slot = sl;
      tree.obj.add(m);
      sl.mesh = m; sl.state = 'growing'; sl.grow = 0;
    }
  } else if (sl.state === 'growing') {
    sl.grow = Math.min(1, sl.grow + dt / 11);
    const k = sl.grow;
    sl.mesh.scale.setScalar(sl.ls * (0.18 + 0.82 * easeOut(k)));
    sl.mesh.material.color.lerpColors(GREEN_MIKAN, RIPE_MIKAN, clamp((k - 0.35) / 0.6, 0, 1));
    if (k >= 1) {
      sl.state = 'ripe';
      const w = sl.mesh.getWorldPosition(new V3());
      sparkles.twinkle(w.x, w.y + 0.05, w.z, '#fff3b0', 0.3);
    }
  }
  if (sl.mesh && sl.state !== 'empty') {
    // hanging fruit dangles a little
    sl.mesh.position.set(sl.local.x, sl.local.y + Math.sin(time * 1.8 + sl.ph) * 0.006, sl.local.z);
  }
}

function shakeTree(tree, point, auto) {
  tree.shake.v += auto ? 5 : 8;
  sound.rustle(auto ? 0.6 : 1);
  // a couple of leaves let go
  const n = auto ? 1 : 2;
  for (let k = 0; k < n; k++) {
    const a = rand(0, Math.PI * 2), r = rand(0.3, 0.7) * tree.scale;
    const p = new V3(tree.obj.position.x + Math.cos(a) * r, rand(1.1, 1.7) * tree.scale, tree.obj.position.z + Math.abs(Math.sin(a)) * r);
    flakes.spawn(p, tree.leafColor.clone().offsetHSL(0, 0, rand(0, 0.08)), new V3(rand(-0.3, 0.3), 0.2, rand(0, 0.4)), groundAt, { scale: 1.3 });
  }
  const ripe = tree.slots.filter((s) => s.state === 'ripe');
  if (ripe.length) {
    // the one closest to the finger falls
    let best = ripe[0], bd = Infinity;
    const w = new V3();
    for (const s of ripe) {
      s.mesh.getWorldPosition(w);
      const d = point ? w.distanceToSquared(point) : Math.random();
      if (d < bd) { bd = d; best = s; }
    }
    after(0.12, () => dropMikan(tree, best));
    if (!auto) markBig();
  } else {
    // nothing ripe: the young ones swell faster
    for (const s of tree.slots) if (s.state === 'growing') {
      s.grow = Math.min(0.999, s.grow + 0.22);
      const w = s.mesh.getWorldPosition(new V3());
      sparkles.twinkle(w.x, w.y, w.z, '#fff6c8', 0.26);
    }
  }
}

function dropMikan(tree, slot) {
  if (slot.state !== 'ripe') return;
  const m = slot.mesh;
  scene.attach(m);
  m.scale.setScalar(1);
  slot.mesh = null; slot.state = 'empty'; slot.wait = 1.4;
  m.userData.slot = null;
  const out = new V3(m.position.x - tree.obj.position.x, 0, m.position.z - tree.obj.position.z).normalize();
  const body = {
    kind: 'mikan', obj: m, pos: m.position, vel: new V3(out.x * rand(0.15, 0.45), rand(0.1, 0.5), out.z * rand(0.15, 0.45) + 0.15),
    r: 0.11, sleep: 0, age: 0, fade: -1, lastThud: 0,
    anchors: [m.position], small: true,
    tap() { kickBody(this); },
  };
  register(body);
  bodies.push(body);
  // too many on the lawn: the oldest quietly sink away
  const live = bodies.filter((b) => b.fade < 0);
  if (live.length > 16) live[0].fade = 0;
}

function kickBody(b) {
  b.vel.set(rand(-0.9, 0.9), rand(2.6, 3.4), rand(-0.4, 0.9));
  b.sleep = 0;
  sound.pop(rand(480, 620));
  sparkles.burst(b.pos, 6, '#ffd27a', { speed: 1.0, size: 0.16 });
}

const HOUSE_BOX = { x0: -1.55, x1: 1.55, z0: -3.9, z1: -1.3, h: 2.2 };
const _n = new V3(), _q = new THREE.Quaternion(), _ax = new V3();
function updateBodies(dt) {
  const h = dt / 2;
  for (let step = 0; step < 2; step++) {
    for (const b of bodies) {
      if (b.sleep > 0.6) continue;
      const p = b.pos, v = b.vel, r = b.r;
      v.y -= 9.8 * h;
      p.addScaledVector(v, h);
      const gy = groundAt(p.x, p.z) + r;
      if (p.y < gy) {
        p.y = gy;
        if (v.y < -1.0) {
          if (time - b.lastThud > 0.12) { sound.thud(clamp(-v.y / 4.5, 0.15, 1)); b.lastThud = time; }
          v.y = -v.y * 0.36;
        } else v.y = 0;
        const f = Math.max(0, 1 - 3.6 * h);
        v.x *= f; v.z *= f;
      }
      // house walls
      if (p.y < HOUSE_BOX.h && p.x > HOUSE_BOX.x0 - r && p.x < HOUSE_BOX.x1 + r && p.z > HOUSE_BOX.z0 - r && p.z < HOUSE_BOX.z1 + r) {
        const dx0 = p.x - (HOUSE_BOX.x0 - r), dx1 = HOUSE_BOX.x1 + r - p.x, dz0 = p.z - (HOUSE_BOX.z0 - r), dz1 = HOUSE_BOX.z1 + r - p.z;
        const m = Math.min(dx0, dx1, dz0, dz1);
        if (m === dx0) { p.x -= dx0; v.x = -Math.abs(v.x) * 0.4; } else if (m === dx1) { p.x += dx1; v.x = Math.abs(v.x) * 0.4; }
        else if (m === dz0) { p.z -= dz0; v.z = -Math.abs(v.z) * 0.4; } else { p.z += dz1; v.z = Math.abs(v.z) * 0.4; }
      }
      // tree trunks and the chest
      for (const t of trees) pushCircle(p, v, t.obj.position.x, t.obj.position.z, 0.18 * t.scale + r, 1.2);
      pushCircle(p, v, 2.5, 2.7, 0.62 + r, 0.55);
      // fence rails
      if (p.x > -4.96 && p.x < -1.35 && p.y < 0.7 && Math.abs(p.z - 4.55) < 0.04 + r) {
        const s = p.z > 4.55 ? 1 : -1;
        p.z = 4.55 + s * (0.04 + r); v.z = s * Math.abs(v.z) * 0.4;
      }
      // stay on the hill
      const d = Math.hypot(p.x, p.z);
      if (d > 8.4) { p.x *= 8.4 / d; p.z *= 8.4 / d; v.x *= -0.3; v.z *= -0.3; }
    }
    // mikan against mikan: they stack and topple
    for (let i = 0; i < bodies.length; i++) {
      const a = bodies[i];
      for (let j = i + 1; j < bodies.length; j++) {
        const c = bodies[j];
        const rr = a.r + c.r;
        _n.subVectors(c.pos, a.pos);
        const d2 = _n.lengthSq();
        if (d2 >= rr * rr || d2 < 1e-10) continue;
        const d = Math.sqrt(d2);
        _n.multiplyScalar(1 / d);
        const pen = rr - d;
        a.pos.addScaledVector(_n, -pen * 0.5);
        c.pos.addScaledVector(_n, pen * 0.5);
        const rv = (c.vel.x - a.vel.x) * _n.x + (c.vel.y - a.vel.y) * _n.y + (c.vel.z - a.vel.z) * _n.z;
        if (rv < 0) {
          const imp = -rv * 0.65;
          a.vel.addScaledVector(_n, -imp);
          c.vel.addScaledVector(_n, imp);
        }
        if (pen > 0.004) { a.sleep = 0; c.sleep = 0; }
      }
    }
  }
  for (let i = bodies.length - 1; i >= 0; i--) {
    const b = bodies[i];
    b.age += dt;
    // roll
    const sp = Math.hypot(b.vel.x, b.vel.z);
    if (sp > 0.01 && b.pos.y < groundAt(b.pos.x, b.pos.z) + b.r + 0.02) {
      _ax.set(b.vel.z, 0, -b.vel.x).normalize();
      _q.setFromAxisAngle(_ax, (sp * dt) / b.r);
      b.obj.quaternion.premultiply(_q);
    }
    const moving = b.vel.lengthSq() > 0.004;
    b.sleep = moving ? 0 : b.sleep + dt;
    if (b.sleep > 0.6) b.vel.set(0, 0, 0);
    if (b.fade >= 0) {
      b.fade += dt;
      b.obj.scale.setScalar(Math.max(0.001, 1 - b.fade / 1.4));
      b.pos.y -= dt * 0.04;
      if (b.fade > 1.4) removeEntity(b, i);
    }
  }
}
function pushCircle(p, v, cx, cz, rad, maxY) {
  if (p.y > maxY) return;
  const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
  if (d < rad && d > 1e-6) {
    const nx = dx / d, nz = dz / d;
    p.x = cx + nx * rad; p.z = cz + nz * rad;
    const vn = v.x * nx + v.z * nz;
    if (vn < 0) { v.x -= 1.4 * vn * nx; v.z -= 1.4 * vn * nz; }
  }
}
function removeEntity(b, i) {
  scene.remove(b.obj);
  b.obj.material.dispose();
  bodies.splice(i, 1);
  const ei = entities.indexOf(b); if (ei >= 0) entities.splice(ei, 1);
  const pi = pickables.indexOf(b.obj); if (pi >= 0) pickables.splice(pi, 1);
}

// ---------------------------------------------------------------- treasure chest
const TREASURE_INFO = {
  Gem_1: { color: '#ff3355', note: 4 }, Gem_2: { color: '#33ee77', note: 6 }, Gem_3: { color: '#4f7bff', note: 8 },
  Coin_1: { color: '#ffd24a', note: 5 }, Coin_2: { color: '#ffd24a', note: 7 }, Coin_3: { color: '#ffd24a', note: 9 },
};
function buildChest(N) {
  const base = N('ChestBase'), lid = N('ChestLid');
  const lidQ = lid.quaternion.clone();
  const qx = new THREE.Quaternion(), xAxis = new V3(1, 0, 0);
  chest = {
    kind: 'chest', obj: base, base, lid, state: 'closed', lidS: new Spring(0, 70, 8), returnAt: Infinity,
    anchors: [new V3(2.5, 0.45, 2.7)],
    tap(point, auto) {
      if (this.state === 'closed') chestOpen(auto);
      else if (this.state === 'open') chestGather();
      else this.lidS.v += 1.5;
    },
    update(dt) {
      const a = Math.abs(this.lidS.step(dt));   // lid bounces when it shuts
      qx.setFromAxisAngle(xAxis, -1.95 * a);
      lid.quaternion.copy(lidQ).multiply(qx);
      if (this.state === 'open' && time > this.returnAt) chestGather();
    },
  };
  lid.userData.entity = chest;
  pickables.push(lid);
  register(chest);
  const order = ['Gem_1', 'Coin_1', 'Gem_2', 'Coin_2', 'Gem_3', 'Coin_3'];
  order.forEach((name, i) => {
    const obj = N(name);
    const info = TREASURE_INFO[name];
    if (name.startsWith('Gem')) { obj.material.emissiveIntensity = 1; }
    const t = {
      kind: 'treasure', obj, name, coin: name.startsWith('Coin'), color: info.color, note: info.note, idx: i,
      home: obj.position.clone(), homeQ: obj.quaternion.clone(), state: 'home', small: true,
      p0: new V3(), p1: new V3(), q0: new THREE.Quaternion(), q1: new THREE.Quaternion(), u: 0, dur: 1, hgt: 1,
      spinAxis: new V3(), spin: 0, hop: 0, anchors: [obj.position],
      tap() {
        if (this.state === 'ground') {
          this.state = 'hop'; this.u = 0; this.dur = 0.7; this.hgt = 0.55;
          this.p0.copy(obj.position); this.p1.copy(obj.position);
          this.q0.copy(obj.quaternion); this.q1.copy(obj.quaternion);
          this.spinAxis.set(0, 1, 0); this.spin = Math.PI * 2;
          sound.note(this.note, 0.13, 0);
          sparkles.burst(obj.position, 10, this.color, { speed: 1.3, size: 0.2 });
        } else if (this.state === 'home') chest.tap();
      },
    };
    obj.userData.entity = t;
    treasures.push(t);
  });
}

function chestOpen(auto) {
  chest.state = 'opening';
  chest.lidS.target = 1;
  sound.clack();
  markBig();
  const spots = [];
  treasures.forEach((t, i) => {
    // landing spots: a fan in front of the chest, spaced apart
    const ang = -1.25 + (i / (treasures.length - 1)) * 2.5 + rand(-0.12, 0.12);
    const rad = rand(1.0, 1.55);
    let x = 2.5 + Math.sin(ang) * rad, z = 2.7 + Math.cos(ang) * rad;
    if (x < 1.05) x = 1.05 + rand(0, 0.2);
    spots.push([x, z]);
    after(0.45 + i * 0.42, () => {
      t.state = 'fly'; t.u = 0; t.dur = 1.0; t.hgt = rand(1.3, 1.8);
      t.p0.copy(t.obj.position);
      const rest = t.coin ? 0.018 : 0.098;
      t.p1.set(x, groundAt(x, z) + rest, z);
      t.q0.copy(t.obj.quaternion);
      t.q1.setFromEuler(new THREE.Euler(t.coin ? 0 : rand(0, 6), rand(0, 6), t.coin ? 0 : rand(0, 6)));
      t.spinAxis.set(rand(-1, 1), 1, rand(-1, 1)).normalize(); t.spin = Math.PI * 2 * (t.coin ? 3 : 2);
      registerTreasure(t);
      sound.note(t.note, auto ? 0.09 : 0.14, 0);
      sparkles.burst(new V3(2.5, 0.6, 2.7), 8, t.color, { speed: 1.2, size: 0.2 });
    });
  });
  after(0.45 + treasures.length * 0.42 + 0.9, () => { chest.state = 'open'; chest.returnAt = time + 24; });
}
function registerTreasure(t) {
  if (!entities.includes(t)) { entities.push(t); pickables.push(t.obj); }
}
function chestGather() {
  chest.state = 'closing';
  chest.returnAt = Infinity;
  treasures.forEach((t, i) => {
    after(i * 0.2, () => {
      t.state = 'return'; t.u = 0; t.dur = 0.75; t.hgt = 0.9;
      t.p0.copy(t.obj.position); t.p1.copy(t.home);
      t.q0.copy(t.obj.quaternion); t.q1.copy(t.homeQ);
      t.spinAxis.set(0, 1, 0); t.spin = Math.PI * 2;
      sound.note(t.note - 2, 0.07, 0);
    });
  });
  after(treasures.length * 0.2 + 0.85, () => {
    chest.lidS.target = 0;
    after(0.35, () => sound.clack());
    after(0.6, () => { chest.state = 'closed'; });
    for (const t of treasures) {
      t.state = 'home';
      const ei = entities.indexOf(t); if (ei >= 0) entities.splice(ei, 1);
      const pi = pickables.indexOf(t.obj); if (pi >= 0) pickables.splice(pi, 1);
    }
  });
}
const _qs = new THREE.Quaternion();
function updateTreasures(dt) {
  for (const t of treasures) {
    const o = t.obj;
    if (t.state === 'fly' || t.state === 'return' || t.state === 'hop') {
      t.u = Math.min(1, t.u + dt / t.dur);
      const u = t.u;
      o.position.lerpVectors(t.p0, t.p1, u);
      o.position.y += 4 * t.hgt * u * (1 - u);
      _qs.setFromAxisAngle(t.spinAxis, t.spin * easeOut(u));
      o.quaternion.slerpQuaternions(t.q0, t.q1, easeInOut(u)).premultiply(_qs);
      if (u >= 1) {
        o.quaternion.copy(t.q1);
        if (t.state === 'return') t.state = 'home';
        else {
          t.state = 'ground'; t.landT = time;
          sound.note(t.note + 2, 0.05, 0);
          sparkles.burst(o.position, 5, t.color, { speed: 0.7, size: 0.16 });
        }
      }
    } else if (t.state === 'ground') {
      // small settling bounce after landing, then a slow twinkle
      const s = time - t.landT;
      if (s < 0.6) o.position.y = t.p1.y + Math.abs(Math.sin(s * 10)) * 0.12 * (1 - s / 0.6);
      if (Math.random() < dt * 0.7) sparkles.twinkle(o.position.x + rand(-0.06, 0.06), o.position.y + 0.08, o.position.z + rand(-0.06, 0.06), t.coin ? '#fff1a8' : t.color, 0.24);
    }
  }
}

// ---------------------------------------------------------------- flowers
function buildFlowers(N, meshesOf) {
  for (let i = 1; i <= 8; i++) {
    const obj = N(`Flower_${i}`);
    let petals, center, petalColor;
    for (const m of meshesOf(obj)) {
      const nm = m.material.name;
      if (nm.startsWith('Petal')) { petals = m; petalColor = m.material.color.clone(); m.geometry = smoothGeometry(m.geometry); m.material.roughness = 0.55; }
      else if (nm === 'FlowerCenter') { center = m; m.geometry = smoothGeometry(m.geometry); }
    }
    const f = {
      kind: 'flower', obj, i, base: obj.scale.x, level: 0, s: new Spring(1, 150, 9), petals, center, petalColor,
      regrow: 1, ph: i * 2.1, anchors: [new V3()],
      tap(point, auto) { growFlower(this, auto); },
      update(dt) {
        const k = this.s.step(dt);
        obj.scale.setScalar(this.base * k);
        this.regrow = Math.min(1, this.regrow + dt / 2.6);
        const spread = (1 + (k - 1) * 0.7) * (0.25 + 0.75 * easeOut(this.regrow));
        petals.scale.set(spread, 0.6 + 0.4 * easeOut(this.regrow), spread);
        center.scale.set(1 + (k - 1) * 0.6, 1, 1 + (k - 1) * 0.6);
        obj.rotation.z = Math.sin(time * 1.3 + this.ph) * 0.05;
        obj.rotation.x = Math.cos(time * 1.1 + this.ph) * 0.04;
        this.anchors[0].set(obj.position.x, 0.56 * this.base * k, obj.position.z);
      },
    };
    register(f);
    flowers.push(f);
  }
}

function growFlower(f, auto) {
  const top = f.anchors[0];
  // a butterfly resting here takes off when the flower moves
  if (butterfly.mode === 'perch' && butterfly.perch === f) {
    butterfly.mode = 'fly';
    butterfly.vel.set(rand(-0.4, 0.4), 1.2, rand(-0.2, 0.4));
    pickButterflyTarget(butterfly);
    if (butterfly.perch === f) butterfly.perch = flowers[(f.i % flowers.length)];
  }
  if (f.level < 4) {
    f.level++;
    f.s.target = 1 + 0.15 * f.level;
    f.s.v += 2.2;
    sound.bloom(f.level, auto ? 0.6 : 1);
    sparkles.burst(new V3(top.x, top.y + 0.1, top.z), 4, '#ffe27a', { speed: 0.8, size: 0.15 });
  } else {
    // in full bloom: the petals let go and drift down, a fresh bud starts over
    f.level = 0;
    f.s.target = 1;
    f.s.v -= 1.5;
    f.regrow = 0;
    sound.whoosh(auto ? 0.6 : 1);
    sound.bloom(5, 0.6);
    const r = 0.25 * f.base * f.s.x;
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      flakes.spawn(new V3(top.x + Math.cos(a) * r, top.y, top.z + Math.sin(a) * r), f.petalColor.clone().offsetHSL(0, 0, rand(-0.04, 0.06)),
        new V3(Math.cos(a) * rand(0.6, 1.2), rand(1.0, 1.8), Math.sin(a) * rand(0.6, 1.2)), groundAt, { scale: rand(1.1, 1.5) });
    }
  }
  if (!auto && f.level >= 3) markBig();
}

// ---------------------------------------------------------------- clouds
function buildClouds(N, meshesOf) {
  for (let i = 1; i <= 3; i++) {
    const obj = N(`Cloud_${i}`);
    for (const m of meshesOf(obj)) {
      m.geometry = smoothGeometry(m.geometry);
      m.material.emissive.set('#ffffff');
      m.material.emissiveIntensity = 0.32;
      m.material.roughness = 1;
      m.castShadow = false; m.receiveShadow = false;
    }
    // keep every cloud inside the sky part of the view (the front one is moved back a little)
    const base = new V3(...CLOUD_BASE[i - 1]);
    const c = {
      kind: 'cloud', obj, i, base, amp: CLOUD_BASE[i - 1][3], scale: obj.scale.x, ph: i * 2.4, sq: new Spring(0, 90, 7), rain: 0,
      anchors: [obj.position],
      tap(point, auto) {
        this.sq.v += auto ? 2.5 : 4;
        this.rain = auto ? 45 : 70;
        sound.shimmer(auto ? 0.6 : 1);
        if (!auto) markBig();
      },
      update(dt) {
        const s = this.sq.step(dt);
        obj.position.x = this.base.x + Math.sin(time * 0.035 + this.ph) * this.amp;
        obj.position.z = this.base.z;
        obj.position.y = this.base.y + Math.sin(time * 0.31 + this.ph) * 0.12;
        obj.scale.set(this.scale * (1 + s * 0.12), this.scale * (1 - s * 0.18), this.scale * (1 + s * 0.12));
        if (this.rain > 0) {
          // glitter falls from the underside and settles wherever it lands
          let n = Math.min(this.rain, Math.max(1, Math.round(dt * 48)));
          this.rain -= n;
          while (n-- > 0) {
            const a = rand(0, Math.PI * 2), rr = Math.sqrt(Math.random()) * 1.1 * this.scale;
            const x = obj.position.x + Math.cos(a) * rr, z = obj.position.z + Math.sin(a) * rr * 0.7;
            const y = obj.position.y - 0.25 * this.scale;
            sparkles.glitter(x, y, z, landHeight(x, y, z), GLITTER[(Math.random() * GLITTER.length) | 0]);
          }
        }
      },
    };
    register(c);
    clouds.push(c);
  }
}
const CLOUD_BASE = [[-4.2, 5.5, -3.6, 1.6], [3.6, 5.9, -4.6, 1.6], [0.4, 5.6, 1.0, 1.8]];
const GLITTER = ['#fff6c0', '#ffffff', '#ffd6ec', '#cfe8ff', '#ffe08a'];
const _ray = new THREE.Raycaster();
const _down = new V3(0, -1, 0);
function landHeight(x, y, z) {
  _ray.set(new V3(x, y, z), _down);
  _ray.far = 30;
  const hit = _ray.intersectObjects(landTargets, true)[0];
  return hit ? hit.point.y + 0.03 : groundAt(x, z) + 0.03;
}

// ---------------------------------------------------------------- butterfly (ナミアゲハ)
function buildButterfly() {
  const g = new THREE.Group();
  const wingGeo = new THREE.PlaneGeometry(0.2, 0.2);
  wingGeo.translate(0.1, 0, 0);
  wingGeo.rotateX(Math.PI / 2);
  const wmat = new THREE.MeshStandardMaterial({ map: wingTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 });
  const R = new THREE.Mesh(wingGeo, wmat);
  const L = new THREE.Mesh(wingGeo, wmat);
  L.scale.x = -1;
  const bodyGeo = new THREE.CapsuleGeometry(0.012, 0.1, 2, 6);
  bodyGeo.rotateX(Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: '#2a2218', roughness: 0.8 }));
  g.add(R, L, body);
  for (const m of [R, L, body]) { m.castShadow = true; }
  g.scale.setScalar(1.6);
  g.position.set(-2, 1.6, 2.5);
  scene.add(g);
  butterfly = {
    kind: 'butterfly', obj: g, R, L, small: true, mode: 'fly', vel: new V3(0.3, 0, 0), target: new V3(0, 1.5, 2), perch: null, timer: 0,
    speed: 0.9, flap: 0, anchors: [g.position],
    tap() {
      this.mode = 'fly'; this.perch = null;
      this.target.set(rand(-4, 4), rand(3.0, 3.8), rand(-0.5, 3.5));
      this.speed = 2.0; this.timer = 2.5;
      this.vel.y += 1.5;
      sound.whoosh(0.6);
      sparkles.burst(g.position, 6, '#fff3a0', { speed: 0.8, size: 0.14 });
    },
    update(dt) { updateButterfly(this, dt); },
  };
  register(butterfly);
  pickButterflyTarget(butterfly);
}
function pickButterflyTarget(b) {
  const r = Math.random();
  b.perch = null;
  b.perchTree = null;
  if (r < 0.62) {
    // prefers the biggest flowers
    let total = 0;
    for (const f of flowers) total += (f.level + 1) * (f.level + 1);
    let x = Math.random() * total;
    for (const f of flowers) { x -= (f.level + 1) * (f.level + 1); if (x <= 0) { b.perch = f; break; } }
    b.perch = b.perch || flowers[0];
  } else if (r < 0.8) {
    // swallowtails love citrus: visit a mikan tree
    const t = trees[(Math.random() * trees.length) | 0];
    b.perchTree = t;
    b.target.set(t.obj.position.x + rand(-0.4, 0.4), rand(1.2, 1.9) * t.scale, t.obj.position.z + 0.85 * t.scale);
  } else {
    b.target.set(rand(-4.5, 4.5), rand(1.0, 2.8), rand(-0.5, 4.2));
  }
  b.speed = 0.9;
  b.timer = 0;
}
const _d = new V3(), _look = new V3();
function updateButterfly(b, dt) {
  const g = b.obj;
  let flapK;
  if (b.mode === 'fly') {
    if (b.perch) b.target.copy(b.perch.anchors[0]).add(_d.set(0, 0.06, 0));
    _d.subVectors(b.target, g.position);
    const dist = _d.length();
    const near = clamp(dist / 0.8, 0.18, 1);
    _d.normalize().multiplyScalar(b.speed * near);
    b.vel.lerp(_d, Math.min(1, dt * (near < 1 ? 5 : 1.8)));
    b.vel.y += Math.sin(time * 6.5) * 1.6 * dt * near;   // bobbing, fluttery flight
    b.vel.x += Math.sin(time * 2.1) * 0.5 * dt * near;
    g.position.addScaledVector(b.vel, dt);
    // keep out of the house
    const p = g.position;
    if (p.y < 3.6 && p.x > -1.8 && p.x < 1.8 && p.z > -4.1 && p.z < -1.1) {
      p.z = -1.1; b.vel.z = Math.max(b.vel.z, 0.3); b.vel.y += 2.0 * dt;   // slide up and away from the wall
    }
    if (p.y < 0.35) { p.y = 0.35; b.vel.y = Math.abs(b.vel.y); }
    b.timer -= dt;
    if (b.timer < 0) b.speed = 0.9;
    _look.copy(g.position).add(_d.set(b.vel.x, b.vel.y * 0.3, b.vel.z));
    g.lookAt(_look);
    flapK = 0.5 + 0.5 * Math.sin(time * 2 * Math.PI * 7.5);
    if (dist < (b.perch ? 0.1 : 0.3)) {
      if (b.perch || b.perchTree) { b.mode = 'perch'; b.timer = rand(3, 6.5); g.rotation.set(0, g.rotation.y, 0); }
      else pickButterflyTarget(b);
    }
  } else {
    if (b.perch) g.position.copy(b.perch.anchors[0]).add(_d.set(0, 0.03, 0));
    g.rotation.y += Math.sin(time * 0.7) * 0.2 * dt;
    flapK = 0.3 + 0.7 * Math.pow(0.5 + 0.5 * Math.sin(time * 2.4), 2);
    b.timer -= dt;
    if (b.timer < 0) { b.mode = 'fly'; b.perchTree = null; b.vel.set(rand(-0.3, 0.3), 1.0, rand(-0.3, 0.3)); pickButterflyTarget(b); }
  }
  const ang = b.mode === 'fly' ? -0.25 + flapK * 1.35 : 0.15 + flapK * 1.0;
  b.R.rotation.z = ang;
  b.L.rotation.z = -ang;
}

// ---------------------------------------------------------------- tapping
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const _p = new V3();
function entityOf(o) {
  while (o) { if (o.userData.entity) return o.userData.entity; o = o.parent; }
  return null;
}
function screenOf(v) {
  _p.copy(v).project(camera);
  return [(_p.x * 0.5 + 0.5) * innerWidth, (-_p.y * 0.5 + 0.5) * innerHeight, _p.z];
}
function nearestEntity(x, y, maxPx, smallOnly) {
  let best = null, bd = maxPx * maxPx;
  for (const e of entities) {
    if (smallOnly && !e.small) continue;
    if (e.kind === 'butterfly' && e.mode === 'perch') continue;
    if (e.kind === 'treasure' && e.state !== 'ground') continue;
    for (const a of e.anchors) {
      const [sx, sy, sz] = screenOf(a);
      if (sz > 1) continue;
      const d = (sx - x) ** 2 + (sy - y) ** 2;
      if (d < bd) { bd = d; best = e; }
    }
  }
  return best;
}

function handleTap(x, y) {
  if (!ready) return;
  ndc.set((x / innerWidth) * 2 - 1, -(y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(pickables, true);
  let target = null, groundPoint = null, hitPoint = null;
  for (const h of hits) {
    const e = entityOf(h.object);
    if (e) { target = e; hitPoint = h.point; break; }
    groundPoint = h.point; break;
  }
  // small things (fallen mikan, treasure, butterfly) are hard to hit: give them a generous halo
  const S = Math.min(innerWidth, innerHeight);
  const small = nearestEntity(x, y, S * 0.065, true);
  if (small && small !== target && (!target || target.kind === 'tree' || target.kind === 'chest' || target.kind === 'house')) {
    if (!(target && target.kind === 'chest' && small.kind === 'treasure' && chest.state !== 'open')) { target = small; hitPoint = null; }
  }
  if (!target) target = nearestEntity(x, y, S * 0.09, false);
  if (target) {
    if (target.kind === 'treasure' && target.state === 'home') target = chest;
    target.lastUsed = time;
    target.tap(hitPoint, false);
    return;
  }
  if (groundPoint) { groundPoke(groundPoint); return; }
  // tapped the sky or the sea: the nearest cloud answers, or a little star blinks there
  const cl = nearestEntity(x, y, S * 0.3, false);
  if (cl && cl.kind === 'cloud') { cl.lastUsed = time; cl.tap(null, false); return; }
  const p = raycaster.ray.at(14, new V3());
  sparkles.burst(p, 7, ['#fff6c0', '#ffffff', '#cfe8ff'], { speed: 0.9, size: 0.3, lift: 0 });
  sound.note(5 + ((Math.random() * 4) | 0), 0.07, 0);
}

function groundPoke(p) {
  sound.pof();
  const onPath = groundAt(p.x, p.z) > 0;
  const col = new THREE.Color(onPath ? '#d9c391' : '#78b84c');
  for (let k = 0; k < 4; k++) {
    const a = rand(0, Math.PI * 2);
    flakes.spawn(new V3(p.x, p.y + 0.02, p.z), col.clone().offsetHSL(0, 0, rand(-0.06, 0.08)),
      new V3(Math.cos(a) * 0.5, rand(1.4, 2.0), Math.sin(a) * 0.5), groundAt, { scale: 0.7, stay: 6 });
  }
}

function markBig() { if (bigEventAt < 0) bigEventAt = time; }

// ---------------------------------------------------------------- idle life & hints
let nextHint = 8, nextAuto = 16;
const recent = [];
function scheduleIntro() {
  // within the first few seconds something big happens on its own: lights go on in the house
  after(3.6, () => { if (!house.open && time - lastInput > 1.5) houseOpen(true); });
  // safety net: if busy little fingers kept it from happening, try again
  after(9, () => { if (bigEventAt < 0 && !house.open) houseOpen(true); });
  after(20, () => { if (bigEventAt < 0) chestOpen(true); });
}
function idleLife() {
  const idle = time - Math.max(lastInput, 0);
  if (lastInput > 0 && idle < 1) { nextHint = time + 9; nextAuto = time + 18; }
  const pool = [house, chest, ...trees, ...flowers.filter((f, i) => i % 2 === 0), ...clouds];
  if (time > nextHint) {
    // twinkling ring around something tappable (no words)
    const cand = pool.filter((e) => !recent.includes(e));
    const e = cand[(Math.random() * cand.length) | 0] || pool[0];
    const a = e.anchors[0];
    const rad = e.kind === 'house' ? 0.7 : e.kind === 'flower' ? 0.3 : e.kind === 'cloud' ? 1.2 : 0.75;
    sparkles.orbit(a, rad, 6, '#fff0a0', 3);
    nextHint = time + 11;
  }
  if (time > nextAuto) {
    // the garden keeps living: wind drops a mikan, a cloud twinkles, a flower opens...
    const opts = [...trees, ...clouds, ...flowers];
    if (chest.state === 'closed' || chest.state === 'open') opts.push(chest);
    if (!house.open) opts.push(house);
    const e = opts[(Math.random() * opts.length) | 0];
    e.tap(null, true);
    recent.push(e); if (recent.length > 4) recent.shift();
    nextAuto = time + rand(12, 16);
  }
}

// ---------------------------------------------------------------- camera
const cam = {
  az: 0, el: 0.25, r: 12, vaz: 0, vel: 0, homeAz: 0, homeEl: 0.25, lastDrag: -99,
  target: new V3(0, 1.6, 0.6), drag: null,
};
function fitRadius() {
  const vf = THREE.MathUtils.degToRad(camera.fov);
  const hf = 2 * Math.atan(Math.tan(vf / 2) * camera.aspect);
  return Math.max(4.6 / Math.tan(vf / 2), 7.1 / Math.tan(hf / 2));
}
function updateCamera(dt) {
  const intro = clamp(time / 3.2, 0, 1);
  const e = easeInOut(intro);
  if (!cam.drag) {
    cam.az += cam.vaz * dt; cam.el += cam.vel * dt;
    cam.vaz *= Math.pow(0.04, dt); cam.vel *= Math.pow(0.04, dt);
    if (time - cam.lastDrag > 6) {
      // drift back to the home view, breathing slightly
      const k = Math.min(1, dt * 0.5);
      cam.az += (cam.homeAz + Math.sin(time * 0.11) * 0.05 - cam.az) * k;
      cam.el += (cam.homeEl - cam.el) * k;
    }
  }
  cam.az = clamp(cam.az, -0.85, 0.85);
  cam.el = clamp(cam.el, 0.12, 0.7);
  const az = lerp(0.6, cam.az, e), el = lerp(0.62, cam.el, e), r = cam.r * lerp(1.3, 1, e);
  camera.position.set(
    cam.target.x + Math.sin(az) * Math.cos(el) * r,
    cam.target.y + Math.sin(el) * r,
    cam.target.z + Math.cos(az) * Math.cos(el) * r);
  camera.lookAt(cam.target);
}

// ---------------------------------------------------------------- input
canvas.addEventListener('pointerdown', (ev) => {
  ev.preventDefault();
  sound.unlock();
  lastInput = time;
  if (!cam.drag) {
    cam.drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, sx: ev.clientX, sy: ev.clientY, moved: false, t: performance.now() };
    try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
  }
  handleTap(ev.clientX, ev.clientY);
});
canvas.addEventListener('pointermove', (ev) => {
  const d = cam.drag;
  if (!d || d.id !== ev.pointerId) return;
  const dx = ev.clientX - d.x, dy = ev.clientY - d.y;
  if (!d.moved && Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > 14) d.moved = true;
  if (d.moved) {
    const now = performance.now();
    const k = 2.4 / Math.min(innerWidth, innerHeight);
    cam.az -= dx * k;
    cam.el += dy * k * 0.6;
    const ddt = Math.max(1, now - d.t) / 1000;
    cam.vaz = (-dx * k) / ddt * 0.5; cam.vel = (dy * k * 0.6) / ddt * 0.5;
    d.t = now;
    cam.lastDrag = time;
    lastInput = time;
  }
  d.x = ev.clientX; d.y = ev.clientY;
});
const endDrag = (ev) => {
  sound.unlock();
  if (cam.drag && cam.drag.id === ev.pointerId) {
    if (performance.now() - cam.drag.t > 80) { cam.vaz = 0; cam.vel = 0; }
    cam.drag = null;
  }
};
canvas.addEventListener('pointerup', endDrag);
canvas.addEventListener('pointercancel', endDrag);
window.addEventListener('touchend', () => sound.unlock(), { passive: true });
for (const t of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick']) document.addEventListener(t, (e) => e.preventDefault());

// ---------------------------------------------------------------- resize / quality
function onResize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = camera.aspect < 1 ? 50 : 42;
  camera.updateProjectionMatrix();
  cam.r = fitRadius();
  const sc = (h * pixelRatio) / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2));
  sparkles.setScale(sc); smoke.setScale(sc);
}
window.addEventListener('resize', onResize);
let perfAcc = 0, perfN = 0;
function adaptQuality(dt) {
  if (params.has('dpr') || time < 4) return;
  perfAcc += dt; perfN++;
  if (perfN >= 90) {
    const avg = perfAcc / perfN;
    perfAcc = 0; perfN = 0;
    if (avg > 1 / 42 && pixelRatio > 1.25) { pixelRatio = Math.max(1.25, pixelRatio - 0.25); onResize(); }
  }
}

// ---------------------------------------------------------------- loop
let last = performance.now();
let updMs = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (!ready) return;
  time += dt;
  const u0 = performance.now();
  for (let i = timers.length - 1; i >= 0; i--) if (time >= timers[i].at) { const t = timers[i]; timers.splice(i, 1); t.fn(); }
  if (grassUniforms) grassUniforms.uTime.value = time;
  for (const e of entities) if (e.update) e.update(dt);
  updateBodies(dt);
  updateTreasures(dt);
  idleLife();
  sparkles.update(dt, time);
  smoke.update(dt, time);
  flakes.update(dt, time);
  updateCamera(dt);
  updMs = updMs * 0.95 + (performance.now() - u0) * 0.05;
  renderer.render(scene, camera);
  adaptQuality(dt);
}
requestAnimationFrame(frame);

// test hook (used by the automated checks; harmless for play)
window.__d08 = {
  get ready() { return ready; }, get time() { return time; }, get bigEventAt() { return bigEventAt; },
  tapWorld(v) { const [x, y] = screenOf(new V3(v[0], v[1], v[2])); handleTap(x, y); return [x, y]; },
  screenOf: (v) => screenOf(new V3(v[0], v[1], v[2])),
  setDpr(n) { pixelRatio = n; onResize(); },
  fallen: () => bodies.map((b) => b.pos.toArray()),
  treasurePos: () => treasures.map((t) => t.obj.position.toArray()),
  camAz: () => cam.az,
  triCount() {
    const out = {};
    scene.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh) return;
      const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3;
      let top = o; while (top.parent && top.parent !== scene) top = top.parent;
      const key = top.type === 'Group' && top.name === 'Scene' ? 'glb' : (top.name || top.type);
      out[key] = (out[key] || 0) + n;
    });
    return out;
  },
  state() {
    return {
      houseOpen: house.open, lights: +house.lights.toFixed(2), door: +house.doorS.x.toFixed(2), smoke: smoke.p.length,
      chest: chest.state, treasures: treasures.map((t) => t.state), fallen: bodies.length,
      slots: trees.map((t) => t.slots.map((s) => s.state[0]).join('')), flowers: flowers.map((f) => f.level),
      sparkles: sparkles.p.length, flakes: flakes.p.length, butterfly: butterfly.mode, pixelRatio,
      tris: renderer.info.render.triangles, calls: renderer.info.render.calls, updMs: +updMs.toFixed(2),
      audio: sound.ctx ? sound.ctx.state : 'none',
    };
  },
  anchors() { return Object.fromEntries(entities.filter((e) => e.kind !== 'mikan').map((e, i) => [e.kind + (e.i || e.name || ''), e.anchors[0].toArray()])); },
};
