import { WebGLRenderer, Scene, PerspectiveCamera, DirectionalLight, HemisphereLight, Color, NeutralToneMapping, PCFSoftShadowMap, Vector3, Matrix4, Quaternion, Euler, Raycaster, Plane, Vector2, Mesh, InstancedMesh, TorusGeometry, SphereGeometry, ConeGeometry, CylinderGeometry, MeshStandardMaterial } from 'three';
import { TAU, clamp, mix, damp, ss, hyp, rnd, pick, seed, baked, V3, Spring, ease, Builder, trs } from './util.js';
import { buildWorld, Flags, Flowers, ground, pondE, POND, SLAB, PEAK, NEST, BED, TREE, COOP } from './world.js';
import { makeEnv, U, solid, ghostMat } from './mats.js';
import { EggSet, TYPES, eggLookSeed } from './egg.js';
import { Faces, Hen, Sheep, Chicks, Yolks, EYE, KIND, wrap } from './actors.js';
import { Fx } from './fx.js';
import { Snd } from './audio.js';

const $ = (s) => document.querySelector(s), QS = new URLSearchParams(location.search);
if (QS.has('seed')) seed(+QS.get('seed'));
const seed0 = QS.has('seed') ? +QS.get('seed') : Date.now();
// ── 描画の土台
const R = new WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance', stencil: false });
let DPR = Math.min(devicePixelRatio || 1, 2); R.toneMapping = NeutralToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = PCFSoftShadowMap;
const scene = new Scene(); scene.environment = makeEnv(R); scene.environmentIntensity = 0.55;
const cam = new PerspectiveCamera(28, 1.4, 1, 140), camT = V3(), camB = { d: 19 };
const sun = new DirectionalLight(0xfff0d2, 2.9), hemi = new HemisphereLight(0xcfe6ff, 0xb9c98a, 0.75);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 8, bottom: -7, near: 1, far: 34 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3; scene.add(sun, sun.target, hemi);
const W = buildWorld(scene), flags = new Flags(scene), flowers = new Flowers(scene), F = new Faces(scene), E3 = new EggSet(scene), fx = new Fx(scene), hen = new Hen(scene), sheep = new Sheep(scene), chicks = new Chicks(scene), yolks = new Yolks(scene), snd = new Snd();
seed(seed0);
const spoonG = baked('spoon', 0x9a5a48), spoonM = solid({ roughness: 0.55 }), spoons = [0, 1].map(() => { const m = new Mesh(spoonG, spoonM); m.castShadow = m.receiveShadow = true; m.visible = false; m.scale.setScalar(0); scene.add(m); return m; });
const cups = new InstancedMesh(E3.whole.m.geometry, ghostMat(), 7), cupS = Array(7).fill(0); cups.frustumCulled = false; cups.renderOrder = 1; scene.add(cups);

const M = new Matrix4(), Q = new Quaternion(), P = V3(), S = V3(), E = new Euler(), C = new Color(), C2 = new Color(), UP = V3(0, 1, 0);
const CONF = [0xff8fb0, 0xffd65c, 0x8fd3f5, 0x9fe6bb, 0xc7adf5, 0xffffff], FLW = [[0xff8fb0, 0xffffff], [0xffd65c, 0xffffff], [0xc7adf5, 0xffc4d8], [0xff9f6b, 0xffe08a], [0x9fd8ff, 0xffffff]];

// ── 遊びの状態
const G = { round: 0, phase: 'play', count: 0, dance: 0, beat: 0, t: 0, ts: 1, placed: 0, broken: 0, hatched: 0, caught: 0, saved: 0, bounce: 0, idle: 0, started: false, phT: 0, taps: 0, day: 0, last: '' };
const CAP = () => [3, 5, 7][Math.min(G.round, 2)];
const eggs = [], bits = [], carr = [], todo = [], ptrs = new Map(); let slow = [], uid = 0, bag = [];
const after = (d, f) => todo.push({ t: G.t + d, f });
const slot = (i, n = CAP()) => { if (n === 3) { const a = i * TAU / 3 + 2.6; return [NEST.x + Math.cos(a) * 0.62, NEST.z + Math.sin(a) * 0.52]; } if (n === 5) { const a = i * TAU / 5 + 2.2; return [NEST.x + Math.cos(a) * 0.86, NEST.z + Math.sin(a) * 0.72]; } if (i === 6) return [NEST.x, NEST.z]; const a = i * TAU / 6 + 3.1; return [NEST.x + Math.cos(a) * 0.96, NEST.z + Math.sin(a) * 0.8]; };
const bedSlot = (i) => [BED.x + [-0.98, 0.02, 1.0][i], BED.z + [-0.05, 0.3, -0.12][i]];
const nextType = () => { if (G.round >= 1 && !G.goldOut && (G.sinceGold = (G.sinceGold || 0) + 1) > 6) { G.goldOut = 1; G.sinceGold = 0; return 6; } if (!bag.length) { bag = [0, 1, 2, 3, 4, 5].filter((t) => !eggs.some((e) => e.type === t && e.st !== 'nest')); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } return bag.pop() ?? Math.floor(rnd(6)); };
const newEgg = (o) => { const e = { id: ++uid, type: 0, sd: eggLookSeed(uid * 3 + 1), st: 'bed', x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, q: new Quaternion(), wx: 0, wz: 0, crack: 0, ring: 0, glow: 0, tx: new Spring(0, 70, 3.2), tz: new Spring(0, 70, 3.2), s: 1, t: 0, bl: rnd(3), m: new Matrix4(), ...o }; eggs.push(e); return e; };
const EB = 0.57; // たまごの中心の高さ
const gy = (x, z) => { const u = hyp((x - SLAB.x) / 1.42, (z - SLAB.z) / 1.02); return u < 0.94 ? Math.max(ground(x, z), SLAB.y) : ground(x, z); };
G.floor = (x, z) => gy(x, z);
const OBS = () => [[PEAK.x, PEAK.z, 0.78, 'peak'], [TREE.x, TREE.z, 0.85, 'tree'], [COOP.x + 0.1, COOP.z + 0.2, 1.75, 'coop'], [sheep.x, sheep.z, 0.92, 'sheep'], [hen.x, hen.z, 0.72, 'hen']];
G.avoid = (c, r) => { const e = pondE(c.x, c.z); if (e < 1.36) { const a = Math.atan2((c.z - POND.z) / POND.rz, (c.x - POND.x) / POND.rx); c.x = POND.x + Math.cos(a) * POND.rx * 1.36; c.z = POND.z + Math.sin(a) * POND.rz * 1.36; } for (const [x, z, q] of [...OBS(), [SLAB.x, SLAB.z, 1.35], [NEST.x, NEST.z, 1.75], [BED.x, BED.z, 1.55]]) { const dx = c.x - x, dz = c.z - z, d = hyp(dx, dz), m = q + r; if (d < m) { const k = d || 0.01; c.x = x + (dx / k) * m; c.z = z + (dz / k) * m; } } c.x = clamp(c.x, -6.7, 6.8); c.z = clamp(c.z, -4.1, 5.0); };
G.wander = (c) => { for (let i = 0; i < 12; i++) { const o = { x: c.x + rnd(-2.6, 2.6), z: c.z + rnd(-1.9, 1.9) }; if (o.x < -3 || o.x > 6.6 || o.z < -3.6 || o.z > 4.7) continue; const a = o.x, b = o.z; G.avoid(o, 0.35); if (hyp(a - o.x, b - o.z) < 0.02) return [a, b]; } return [clamp(c.x, -3, 6), clamp(c.z, -1, 2)]; };

// ── カメラ
const cz = { k: 0, kt: 0, hold: 0, f: V3(0, 0, 0), shake: 0, amt: 1 };
function punch(x, y, z, hold = 1.6, amt = 1) { if (carr.some((c) => c.egg)) return; cz.f.set(x, y, z); cz.kt = 1; cz.hold = hold; cz.amt = amt; }
function camera(dt) {
  if (cz.hold > 0 && (cz.hold -= dt) <= 0) cz.kt = 0; if (carr.length) cz.kt = Math.min(cz.kt, 0.001); cz.k = damp(cz.k, cz.kt, cz.kt ? 9 : 3.2, dt); cz.shake = damp(cz.shake, 0, 7, dt);
  const k = cz.k * cz.amt, p = 0.565 - 0.1 * k, d = camB.d * (1 - 0.47 * k), b = 0.55; camT.set(mix(0, cz.f.x, 0.8 * k), mix(b, cz.f.y, 0.7 * k), mix(0.32, cz.f.z, 0.8 * k)); const sx = cz.shake * Math.sin(G.rt * 71) * 0.11, sy = cz.shake * Math.sin(G.rt * 57) * 0.11;
  cam.position.set(camT.x * 0.92 + sx + 0.12 * Math.sin(G.rt * 0.23), camT.y + d * Math.sin(p) + sy, camT.z + d * Math.cos(p)); cam.lookAt(camT.x + sx, camT.y + sy, camT.z);
}
const toScreen = (x, y, z) => { P.set(x, y, z).project(cam); return [(P.x * 0.5 + 0.5) * innerWidth, (-P.y * 0.5 + 0.5) * innerHeight]; };
const ray = new Raycaster(), pl = new Plane(UP, 0), v2 = new Vector2(); const hit = (sx, sy, h, o) => { v2.set((sx / innerWidth) * 2 - 1, -(sy / innerHeight) * 2 + 1); ray.setFromCamera(v2, cam); pl.constant = -h; return ray.ray.intersectPlane(pl, o); };
const ppu = () => { const a = toScreen(0, 0.5, 1), b = toScreen(1, 0.5, 1); return Math.abs(b[0] - a[0]); };

// ── 朝・昼・夕・夜
const DAYS = [
  { sun: 0xfff0d2, si: 2.9, p: [-6, 11, 7.5], sky: 0xcfe6ff, gr: 0xb9c98a, hi: 0.75, env: 0.55, a: 0x4fb0ee, b: 0xbfe8fb, c: 0xfff3d6, rim: 0xbfe0ff, st: 0, cl: 0.42, clc: 0xaecbe0, ex: 1 },
  { sun: 0xfff8ea, si: 3.1, p: [2.5, 13, 6.5], sky: 0xc4ecff, gr: 0xc2d491, hi: 0.8, env: 0.58, a: 0x36a3f0, b: 0xa5e2ff, c: 0xe9fbff, rim: 0xc8ecff, st: 0, cl: 0.46, clc: 0xb8d6ea, ex: 1 },
  { sun: 0xffb877, si: 2.9, p: [8.5, 7.5, 6], sky: 0xffcfc4, gr: 0xc9a582, hi: 0.72, env: 0.45, a: 0xff9f8a, b: 0xffc98f, c: 0xffeab0, rim: 0xffc6a0, st: 0, cl: 0.35, clc: 0xf0a08c, ex: 1 },
  { sun: 0xa9c0ff, si: 1.75, p: [-5, 12, 5], sky: 0x8fa4e8, gr: 0x5f7a86, hi: 0.95, env: 0.34, a: 0x1f2c6b, b: 0x3f57a8, c: 0x8a8fd6, rim: 0xa8b8ff, st: 1.3, cl: 0.22, clc: 0x6f80c8, ex: 1.06 },
]; const cur = {}, LK = ['sun', 'sky', 'gr', 'a', 'b', 'c', 'rim', 'clc'], LN = ['si', 'hi', 'env', 'st', 'cl', 'ex'];
function light(k) { const D = DAYS[G.day % 4]; for (const c of LK) { cur[c] = cur[c] || new Color(D[c]); cur[c].lerp(C.setHex(D[c]), k); } for (const n of LN) cur[n] = cur[n] === undefined ? D[n] : mix(cur[n], D[n], k); cur.p = cur.p || V3(...D.p); cur.p.lerp(P.set(...D.p), k); sun.color.copy(cur.sun); sun.intensity = cur.si; sun.position.copy(cur.p); hemi.color.copy(cur.sky); hemi.groundColor.copy(cur.gr); hemi.intensity = cur.hi; scene.environmentIntensity = cur.env; const u = W.sky.uniforms; u.a.value.copy(cur.a); u.b.value.copy(cur.b); u.c.value.copy(cur.c); u.st.value = cur.st; U.rim.value.copy(cur.rim); W.cloud.emissive.copy(cur.clc); W.cloud.emissiveIntensity = cur.cl; W.cloud.color.copy(cur.sun).lerp(C2.setHex(0xffffff), 0.5); G.dim = damp(G.dim || 0, G.phase === 'ready' ? 0.16 + 0.07 * G.taps : G.phase === 'burst' && !G.lit ? 0.45 : 0, 5, G.dt || 0.016); if (G.flash) G.flash = Math.max(0, G.flash - (G.dt || 0.016) * 1.5); R.toneMappingExposure = cur.ex * (1 - G.dim) * (1 + 0.6 * (G.flash || 0) ** 2); }

// ── 運ぶ：スプーンの上のたまごは、急ぐほど大きくぐらつく
const CY = 0.78; // スプーンの高さ
const RIM = () => (G.placed === 0 && G.round === 0 ? 0.44 : 0.345);
function grab(e, id, x, y) {
  let si = 0; while (carr.some((c) => c.si === si)) si++; if (si > 1) return null;
  const c = { id, egg: e, si, sx: x, sy: y, x: e.x, z: e.z, y: e.y - 0.48, vx: 0, vz: 0, ox: 0, oz: 0, ovx: 0, ovz: 0, off: 0, t: 0, cool: 0, tick: 0, ax: 0, az: 0, s: 0, over: 0, tr: [], empty: 0 };
  e.st = 'carry'; e.c = c; e.t = 0; e.slot = -1; carr.push(c); snd.play('pick'); snd.play('peep'); G.idle = 0; cz.kt = 0; cz.hold = 0; hen.setEye(EYE.open, 0.1); return c;
}
function carry(c, dt) {
  c.t += dt; c.off = damp(c.off, 1, 8, dt); c.cool -= dt; const e = c.egg; let h = CY; const f = e || c.lost; if (!e && c.lost && c.lost.st === 'fall') h = clamp(c.lost.y - 1.0, 0.1, CY); hit(c.sx, c.sy, 1.15, P); const tx = clamp(P.x, -6.6, 6.7), tz = clamp(P.z - 0.5 * c.off, -4.0, 4.8), w = 15, px = c.vx, pz = c.vz;
  const n = dt > 0.012 ? 2 : 1, q = dt / n; for (let i = 0; i < n; i++) { c.vx += ((tx - c.x) * w * w - 2 * w * 0.95 * c.vx) * q; c.vz += ((tz - c.z) * w * w - 2 * w * 0.95 * c.vz) * q; const sp = hyp(c.vx, c.vz), mx = 17; if (sp > mx) { c.vx *= mx / sp; c.vz *= mx / sp; } c.x += c.vx * q; c.z += c.vz * q; }
  const ax = (c.vx - px) / Math.max(dt, 0.004), az = (c.vz - pz) / Math.max(dt, 0.004); c.ax = damp(c.ax, ax, 16, dt); c.az = damp(c.az, az, 16, dt); c.y = damp(c.y, ground(c.x, c.z) * 0.3 + h, 10, dt); c.s = damp(c.s, 1, 16, dt);
  c.tr.unshift([c.x, c.z]); if (c.tr.length > 140) c.tr.pop();
  if (e) {
    // 障害物にこつん
    for (const [ox, oz, r, k] of OBS()) { const dx = c.x - ox, dz = c.z - oz, d = hyp(dx, dz), m = r + 0.42; if (d < m) { const nx = dx / (d || 1), nz = dz / (d || 1), vr = -(c.vx * nx + c.vz * nz); c.x = ox + nx * m; c.z = oz + nz * m; if (vr > 0) { c.vx += nx * vr * 1.35; c.vz += nz * vr * 1.35; } if (vr > 1.6 && c.cool <= 0 && c.t > 0.35) { c.cool = 0.45; if (bump(c, nx, nz, vr, k)) return; } } }
    const K = 62, D = 4.4, calm = 1 - clamp(cz.k * 4 - 0.1); /* カメラが動いた分の揺れは数えない */ for (let i = 0; i < n; i++) { c.ovx += (-c.ax * calm - c.ox * K - c.ovx * D) * q; c.ovz += (-c.az * calm - c.oz * K - c.ovz * D) * q; c.ox += c.ovx * q; c.oz += c.ovz * q; }
    const rim = RIM() * (1 + 1.2 * clamp(cz.k * 3)), o = hyp(c.ox, c.oz), l = clamp(o / rim); c.l = Math.max(l, damp(c.l || 0, l, 4, dt)); const L = clamp((c.l - 0.3) / 0.6);
    c.tick -= dt * (1 + 9 * L); if (c.tick < 0 && c.t > 0.3) { c.tick = 1; if (L > 0.08) { snd.play('tick', L); if (L > 0.5) hen.setEye(EYE.worry, 0.2); } }
    if (o > rim && c.t > 0.3) { drop(c, 'slip'); return; }
    e.x = c.x + c.ox * 0.7; e.z = c.z + c.oz * 0.7; e.y = damp(e.y, c.y + 0.47 + o * o * 0.6, 26, dt); E.set((c.oz / rim) * 0.72, 0, (-c.ox / rim) * 0.72); e.q.setFromEuler(E);
    // 巣に着いたら自然におさまる
    const dn = hyp(c.x - NEST.x, (c.z + 0.1 - NEST.z) / 0.92); if (G.phase === 'play' && dn < 1.28) { c.over += dt; if (c.over > 0.12 || dn < 0.7) { place(c); return; } } else c.over = 0;
  } else { const l = c.lost; if (!l || l.st !== 'fall') { c.dead = c.dead || 0; if ((c.dead += dt) > 0.25) { free(c); return; } } else if (l.t > 0.17 && l.vy < 0.4 && hyp(l.x - c.x, l.z - c.z) < 0.6 && l.y - c.y > 0.25 && l.y - c.y < 0.95) rescue(c, l); }
}
const free = (c) => { const i = carr.indexOf(c); if (i >= 0) carr.splice(i, 1); c.gone = 1; };
function drop(c, why, vx = 0, vy = 1.75, vz = 0) {
  const e = c.egg; c.egg = null; e.c = null; e.st = 'fall'; e.t = 0; e.why = why; const o = hyp(c.ox, c.oz) || 1; if (why === 'slip') { vx = c.vx * 0.42 + (c.ox / o) * 1.1; vz = c.vz * 0.42 + (c.oz / o) * 1.1; e.wx = (c.oz / o) * 6; e.wz = (-c.ox / o) * 6; c.lost = e; slow = [[1.5, 0.4]]; snd.play('oops'); G.last = 'slip'; } e.vx = vx; e.vy = vy; e.vz = vz; if (why !== 'slip') free(c);
  react('gasp', e); if (chicks.L.length) helpers(e);
}
function rescue(c, l) { c.egg = l; l.c = c; l.st = 'carry'; c.lost = null; c.ox = clamp((l.x - c.x) * 0.5, -0.2, 0.2); c.oz = clamp((l.z - c.z) * 0.5, -0.2, 0.2); c.ovx = c.ovz = 0; c.cool = 0.5; c.t = 0; c.l = 0; slow = []; G.caught++; snd.play('catch'); fx.burst('star', l.x, l.y, l.z, 9, 3.4, { s: 0.11, life: 0.7, g: 5, cols: [0xffe26a, 0xffffff, 0xffa8c4] }); hen.jump(3.2); hen.flapT = 0.5; hen.setEye(EYE.happy, 0.8); }
function bump(c, nx, nz, v, k) {
  const e = c.egg; c.ovx += nx * Math.min(v, 6) * 0.5; c.ovz += nz * Math.min(v, 6) * 0.5; cz.shake = Math.min(1, v * 0.1); fx.burst('star', e.x - nx * 0.4, e.y, e.z - nz * 0.4, 5, 2.5, { s: 0.08, life: 0.5, cols: [0xffffff, 0xffe26a] });
  if (k === 'sheep') { sheep.jump(3.2); sheep.setEye(EYE.shock, 0.7, EYE.oh); sheep.yt = Math.atan2(c.x - sheep.x, c.z - sheep.z); sheep.calm = 1.2; snd.play('baa', 1.15); } if (k === 'hen') { hen.jump(3); snd.play('cluck', 2); }
  if (v > 5.5 && (k === 'peak' || k === 'tree' || k === 'coop')) { free(c); e.c = null; e.x -= nx * 0.35; e.z -= nz * 0.35; crack(e, k === 'peak' ? 'hero' : 'wall', v, k); return true; }
  e.crack = Math.min(1, e.crack + 0.5); snd.play('tinycrack'); if (e.crack >= 1) { crumble(c); return true; } return false;
}
const inNest = (x, z) => hyp(x - NEST.x, (z - NEST.z) / 0.92);
function place(c) { const e = c.egg; c.egg = null; free(c); settle(e); }
function settle(e) {
  const used = new Set(eggs.filter((q) => q.st === 'nest').map((q) => q.slot)); let i = 0, b = 9, bi = 0; for (; i < CAP(); i++) if (!used.has(i)) { const [x, z] = slot(i), d = hyp(x - e.x, z - e.z); if (d < b) { b = d; bi = i; } }
  const [x, z] = slot(bi); e.st = 'nest'; e.slot = bi; e.c = null; e.t = 0; e.fx = e.x; e.fy = e.y; e.fz = e.z; e.gx = x; e.gz = z; e.land = 0; G.count++; G.placed++; e.ang = rnd(-0.16, 0.16); G.last = 'nest'; e.no = G.count - 1; slow = []; if (e.air) { G.bounce++; fx.burst('petal', NEST.x, 1.2, NEST.z, 30, 5, { s: 0.09, life: 2, g: 3, drag: 1.2, floor: 1, cols: CONF }); snd.play('fan'); }
}
function landed(e) { // 巣にぽふっ
  snd.play('place', e.no); snd.play('straw'); e.tx.kick(rnd(-2, 2)); e.tz.kick(rnd(-3, 3)); for (const q of eggs) if (q.st === 'nest' && q !== e) { q.tx.kick(rnd(-2, 2)); q.tz.kick(rnd(-2, 2)); }
  fx.burst('heart', e.gx, 1.2, e.gz, 5, 2.2, { r: 0.35, s: 0.085, life: 1.1, g: -0.6, drag: 1.4, lo: 0.8, hi: 1.4, col: 0xff7d9d }); fx.burst('star', e.gx, 0.7, e.gz, 7, 2.6, { s: 0.085, life: 0.7, g: 5, cols: [0xffe26a, 0xffffff] }); flowers.ring(NEST.x, NEST.z, pick(FLW), 2, 2.05, 2.5);
  hen.jump(2.6); hen.flapT = 0.45; hen.setEye(EYE.happy, 1); after(0.12, () => snd.play('cluck', 2)); for (const c of chicks.L) if (rnd() < 0.6) after(rnd(0.4), () => { chicks.jump(c, 2.6); c.eye = EYE.happy; c.eT = 0.8; }); save();
  if (G.count >= CAP() && G.phase === 'play') { G.phase = 'warm'; after(0.75, warm); }
}
function release(c) {
  const e = c.egg; if (!e) { free(c); return; } const v = hyp(c.vx, c.vz);
  if (v > 4.6) { snd.play('swish'); const k = Math.min(1, 9.5 / v); slow = [[1.1, 0.62]]; drop(c, 'throw', c.vx * 0.72 * k, 3.4, c.vz * 0.72 * k); e.wx = c.vz * 0.7; e.wz = -c.vx * 0.7; G.last = 'throw'; return; }
  if (G.phase === 'play' && inNest(c.x, c.z) < 1.75) { place(c); return; }
  if (inBed(e.x, e.z) && toBed(e)) { e.c = null; c.egg = null; free(c); fade.push({ c, e: null, t: 0 }); snd.play('straw'); return; }
  e.st = 'down'; e.t = 0; c.egg = null; e.c = null; c.down = e; free(c); fade.push({ c, e, t: 0 });
}
const fade = [], holds = []; // 役目を終えたスプーン・黄身をのせたまま困っているスプーン

// ── 自由に飛ぶ・ころがるたまご。どこに当たったかで割れ方が決まる
const sheepTop = () => 1.75 + sheep.stack * 0.45;
function flying(e, dt) {
  e.t += dt; e.vy -= 12 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; Q.setFromEuler(E.set(e.wx * dt, 0, e.wz * dt)); e.q.premultiply(Q); const v = hyp(e.vx, e.vy, e.vz), g = gy(e.x, e.z);
  if (Math.abs(e.x) > 7.3 || e.z < -4.7 || e.z > 5.3) { e.x = clamp(e.x, -7.3, 7.3); e.z = clamp(e.z, -4.7, 5.3); e.vx *= -0.3; e.vz *= -0.3; }
  if (e.vy < 0 || v > 5) {
    if (inNest(e.x, e.z) < 1.72 && e.y < 1.15 && e.vy < 0) { if (G.phase === 'play') { settle(e); return; } e.vy = 4; e.vx = -2.2; e.vz = rnd(-1, 1); snd.play('boing', 0.9); return; }
    if (hyp(e.x - PEAK.x, e.z - PEAK.z) < 0.92 && e.y - 0.42 < 1.12 * (1 - hyp(e.x - PEAK.x, e.z - PEAK.z) / 1.15)) return crack(e, 'hero', v, 'peak');
    if (hyp(e.x - TREE.x, e.z - TREE.z) < 0.95 && e.y > 0.75) return crack(e, 'wall', v, 'tree');
    { const dx = e.x - COOP.x, dz = e.z - COOP.z, k = Math.cos(COOP.a), s = Math.sin(COOP.a), lx = dx * k - dz * s, lz = dx * s + dz * k; if (Math.abs(lx) < 1.5 && Math.abs(lz) < 1.3 && e.y < 2.6 && e.y > 0.75) return crack(e, 'wall', v, 'coop'); }
    if (hyp(e.x - sheep.x, e.z - sheep.z) < 1.02 && e.y - 0.5 < 1.5) return crack(e, 'sheep', v, 'sheep');
    if (hyp(e.x - hen.x, e.z - hen.z) < 0.85 && e.y - 0.5 < 1.95 && !hen.base) return crack(e, 'hen', v, 'hen');
    if (e.vy < 0) {
      for (const y of yolks.L) if (y.st === 'home' && !y.parent && y.kind !== KIND.pond && hyp(e.x - y.x, e.z - y.z) < 0.5 + 0.28 * y.r && e.y - EB < y.y + 0.5 * y.r && e.y > y.y) { bounceOn(e, y.x, y.z, 5.4 + y.r * 0.5, 0); y.sq.kick(-9); y.wob = 1; yolks.setFace(y, EYE.tight, EYE.laugh, 0.7); snd.play('boing', 1.25 / y.r); snd.play('yolk', y.note % 7); return; }
      for (const c of chicks.L) if (c.st !== 'air' && hyp(e.x - c.x, e.z - c.z) < 0.62 && e.y - EB < c.y + 0.72 && e.y > c.y + 0.3) { bounceOn(e, c.x, c.z, 5.3, 1); c.sq.kick(-6); c.eye = EYE.tight; c.eT = 0.5; snd.play('boing', 1.7); snd.play('chirp', c.type); helpers(e); return; }
    }
  }
  if (pondE(e.x, e.z) < 1.02 && e.y < 0.1) return crack(e, 'pond', v, 'pond');
  if (e.y - EB < g) {
    if (hyp((e.x - BED.x) / 1.75, (e.z - BED.z) / 1.05) < 1) { if (e.vy < -2.2) { e.y = g + EB; e.vy *= -0.32; e.vx *= 0.4; e.vz *= 0.4; snd.play('straw'); } else rest(e); return; }
    const on = Math.abs(g - SLAB.y) < 0.02 && hyp((e.x - SLAB.x) / 1.42, (e.z - SLAB.z) / 1.02) < 0.94;
    if (-e.vy > 2.1) return crack(e, on ? 'sun' : 'grass', v, on ? 'slab' : 'grass'); e.y = g + EB; e.vy = 0; e.vx *= 0.7; e.vz *= 0.7; if (hyp(e.vx, e.vz) < 0.5) rest(e);
  }
}
function bounceOn(e, x, z, vy, help) { e.y += 0.05; e.air = (e.air || 0) + 1; slow = [[0.5, 0.75]]; const dx = NEST.x - e.x, dz = NEST.z - e.z, d = hyp(dx, dz), T = (2 * vy) / 12; if (help || rnd() < 0.5) { const go = Math.min(d, help ? 2.7 : 1.9); e.vx = (dx / d) * go / T; e.vz = (dz / d) * go / T; } else { const a = rnd(TAU); e.vx = Math.cos(a) * 1.4; e.vz = Math.sin(a) * 1.1; } e.vy = vy; e.wx = rnd(-5, 5); e.wz = rnd(-6, 6); e.t = 0; G.saved++; G.last = 'bounce'; fx.ring(x, gy(x, z) + 0.1, z, 0.9, 0.4); fx.burst('star', e.x, e.y - 0.4, e.z, 6, 3, { s: 0.09, life: 0.6, cols: [0xffe26a, 0xffffff, 0xffa8c4] }); cz.kt = 0; }
const inBed = (x, z) => hyp((x - BED.x) / 1.75, (z - BED.z) / 1.05) < 1;
function toBed(e) { const used = new Set(eggs.filter((q) => (q.st === 'bed' || q.st === 'lay') && q !== e).map((q) => q.slot)); let s = -1, d = 9; for (let i = 0; i < 3; i++) if (!used.has(i)) { const [x, z] = bedSlot(i), q = hyp(x - e.x, z - e.z); if (q < d) { d = q; s = i; } } if (s < 0) return false; const [x, z] = bedSlot(s); Object.assign(e, { st: 'bed', slot: s, gx: x, gz: z, t: 0, vx: 0, vy: 0, vz: 0, fq: e.q.clone() }); e.tx.kick(rnd(-3, 3)); e.tz.kick(rnd(-3, 3)); return true; }
function rest(e) { if (inBed(e.x, e.z) && toBed(e)) return; e.st = 'rest'; e.t = 0; e.vx = e.vz = e.vy = 0; e.fq = e.q.clone(); e.tx.kick(rnd(-3, 3)); e.tz.kick(rnd(-3, 3)); }
function helpers(e) { // ヒナたちが落ちる先へ走って受け止める
  const T = (e.vy + Math.sqrt(Math.max(0, e.vy * e.vy + 24 * Math.max(0.1, e.y - 1.1)))) / 12, lx = e.x + e.vx * T, lz = e.z + e.vz * T; if (pondE(lx, lz) < 1.2) return; chicks.L.filter((c) => c.st === 'walk' && hyp(c.x - lx, c.z - lz) < 3.4).sort((a, b) => hyp(a.x - lx, a.z - lz) - hyp(b.x - lx, b.z - lz)).slice(0, 4).forEach((c, i) => { c.run = 1; c.wait = 0; c.fol = 0; c.tx = lx + (i ? rnd(-0.4, 0.4) : 0); c.tz = lz + (i ? rnd(-0.3, 0.3) : 0); c.eye = EYE.shock; c.eT = 1; after(1.4, () => (c.run = 0)); }); }

// ── われた！
const setSlow = (a) => { slow = a; };
function piece(k, e, vx, vy, vz, o = {}) { if (bits.length > 70) bits.shift(); bits.push({ k, type: e.type, sd: e.sd, x: e.x, y: e.y, z: e.z, vx, vy, vz, q: e.q.clone(), wx: rnd(-9, 9), wy: rnd(-5, 5), wz: rnd(-9, 9), t: 0, life: rnd(9, 14), s: e.s, rest: 0, ...o }); }
function shatter(e, pow, dx = 0, dz = 0) { E3.shard.forEach((s, i) => { const d = V3(...s.d).applyQuaternion(e.q), c = V3(...s.c).applyQuaternion(e.q), v = pow * rnd(0.7, 1.25); piece(i, e, d.x * v + dx, Math.abs(d.y) * v * 0.8 + pow * rnd(0.5, 1), d.z * v + dz, { x: e.x + c.x, y: e.y + c.y, z: e.z + c.z }); }); }
function halves(e, pow, hat) { const u = V3(0, 1, 0).applyQuaternion(e.q), sx = u.x || rnd(-0.4, 0.4); if (!hat) piece('cap', e, sx * pow + pow * 0.7, pow * 1.5, u.z * pow, {}); piece('cup', e, -sx * pow - pow * 0.6, pow * 0.75, -u.z * pow, {}); }
function crack(e, kind, v, where) {
  const ix = eggs.indexOf(e); if (ix < 0) return; eggs.splice(ix, 1); for (const c of [...carr]) if (c.lost === e) { free(c); fade.push({ c, e: null, t: 0 }); } if (e.type === 6) { G.goldOut = 0; }
  G.broken++; G.last = kind; const pow = clamp((v - 2) / 5, 0.25, 1.35); let style = v < 3.7 ? 'pakka' : v > 5.7 ? 'smash' : G.sty === 'pakka' ? 'smash' : 'pakka'; if (kind === 'hero') style = 'pakka'; if (kind === 'wall') style = 'smash'; G.sty = style; G.style = style; const gold = e.type === 6, K = gold ? KIND.gold : KIND[kind]; const x = e.x, z = e.z, g = kind === 'pond' ? -0.13 : gy(x, z), y0 = kind === 'grass' || kind === 'sun' ? g + 0.2 : e.y;
  setSlow([[0.075, 0.03], [0.62, 0.34], [0.35, 0.7]]); snd.hush(kind === 'wall' ? 2.6 : 1.75); snd.play('crack', pow); cz.shake = 0.25 + 0.6 * pow; punch(x, y0 + 0.7, z, 8, 1); G.idle = -3;
  if (style === 'smash') shatter(e, 2.6 + pow * 2.2, e.vx * 0.25, e.vz * 0.25); else halves(e, 2 + pow, kind !== 'pond' && kind !== 'hero');
  const yk = yolks.add({ x, y: y0, z, type: e.type, kind: K, r: gold ? 1.12 : 1, gold: gold ? 1 : 0, yaw: 0, hat: -1, note: yolks.L.length }); yk.ringN = where; G.focus = yk;
  react('shock', yk, pow, kind); if (gold) { fx.rays(x, y0 + 0.6, z - 0.5, 9, 1.8, 0.8); after(0.9, () => golden(yk)); }
  if (kind === 'pond') return pondFall(yk, x, z, pow);
  fx.burst('white', x, y0 + 0.1, z, Math.round(9 + 12 * pow), 3 + 3 * pow, { s: 0.075, life: 1.1, g: 11, floor: 2 }); fx.burst('star', x, y0 + 0.2, z, 10, 5, { s: 0.1, life: 0.6, g: 2, drag: 3, cols: [0xffffff, 0xffe26a] });
  if (kind === 'wall') return wallHit(yk, x, z, where, y0);
  if (kind === 'grass') W.flatten(x, z, 1.25, 1, 3); snd.play('splat', 0.7 + 0.4 * pow); fx.ring(x, g + 0.08, z, 1.3 + pow, 0.45);
  if (kind === 'grass' || kind === 'sun') { const c = fx.crown(x, z, kind === 'sun' ? SLAB.y + 0.03 : g, style === 'smash' ? 0.55 + 0.45 * pow : 0.3, [e.vx * 0.1, e.vz * 0.1]); c.flat = kind === 'sun'; } else fx.crown(x, z, y0 - 0.25, 0.28, [0, 0], 0.62).flat = true;
  const H = style === 'smash' ? 1.9 + pow * 0.9 : 0.95; if (kind === 'sheep' || kind === 'hen') return hatFall(yk, kind, H + 0.7); if (kind === 'hero') return heroFall(yk);
  after(0.05, () => snd.play('up', 0.5));
  let hx = x, hz = z; if (kind === 'sun') { const n = yolks.L.filter((q) => q.kind === KIND.sun && q !== yk).length, s = [[-0.15, 0.1], [0.72, -0.12], [-0.92, -0.1]][n % 3]; hx = SLAB.x + s[0]; hz = SLAB.z + s[1]; makeRoom(KIND.sun, 3, yk); } else [hx, hz] = roomy(x, z);
  arc(yk, hx, () => gy(hx, hz), hz, H, 0.62 + H * 0.12, () => landYolk(yk, kind));
}
const okY = (x, z, me) => pondE(x, z) > 1.62 && inNest(x, z) > 2.15 && hyp((x - BED.x) / 1.5, (z - BED.z) / 1.1) > 1.45 && hyp(x - PEAK.x, z - PEAK.z) > 1.15 && hyp(x - TREE.x, z - TREE.z) > 1.25 && hyp(x - COOP.x, z - COOP.z) > 2.1 && hyp((x - SLAB.x) / 1.75, (z - SLAB.z) / 1.35) > 1 && Math.abs(x) < 6.4 && z > -3.9 && z < 4.6 && !yolks.L.some((q) => q !== me && !q.parent && q.st === 'home' && hyp(q.x - x, q.z - z) < 0.42 * (q.r + 1));
const roomy = (x, z, me) => { if (okY(x, z, me)) return [x, z]; for (let r = 0.3; r < 4; r += 0.3) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + r, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (okY(X, Z, me)) return [X, Z]; } return [x, z]; };
function arc(y, tx, ty, tz, H, T, done) { y.st = 'arc'; y.a = { x: y.x, y: y.y, z: y.z, tx, ty, tz, H, T, t: 0, done }; y.parent = null; }
const face = (y, e, m, t) => yolks.setFace(y, e, m, t);
// 着地 → 一瞬の「間」 → ぷるん！ → みんなで笑う
function landYolk(y, kind, soft) {
  if (kind !== 'sun') W.flatten(y.x, y.z, 0.95 * y.r, 1); y.st = 'home'; y.t2 = 0; y.gy = y.y; y.roll = 0; y.pitch = 0; y.sq.x = 0; y.sq.v = 0; y.sq.kick(-15); y.wob = 1; snd.play('splat', 0.55); fx.ring(y.x, y.y + 0.06, y.z, 1.1, 0.35); fx.burst('white', y.x, y.y + 0.1, y.z, 7, 2.6, { s: 0.055, life: 0.7, g: 11, floor: 2 }); face(y, EYE.dizzy, EYE.wavy); hop(0.9, y.x, y.z);
  if (kind === 'sun') return sunny(y);
  after(0.3, () => { face(y, EYE.open, EYE.flat); y.bl = 0; snd.play('blink'); });
  after(0.75, () => cheer(y, kind));
}
function cheer(y, kind, o = {}) { // 笑いの山
  cz.hold = Math.min(cz.hold, 1.35); G.idle = 0;
  y.sq.kick(9); y.wob = 1; face(y, EYE.happy, EYE.laugh, 1.7); snd.play('purun', 1 / y.r); snd.play('yolk', y.note % 7); if (y.hat < 0 && G.style === 'pakka' && y.kind !== KIND.sun && y.kind !== KIND.pond) { y.hat = 1; after(0.02, () => snd.play('pop', 1.4)); }
  if (!y.parent && kind !== 'pond') { const n = flowers.ring(y.x, y.z, pick(FLW), 8, 0.72, 1.45); for (let i = 0; i < n; i++) after(i * 0.07, () => snd.play('flower', i)); }
  fx.burst('petal', y.x, y.y + 0.7, y.z, 16, 3.6, { s: 0.075, life: 2.2, g: 2.6, drag: 1.4, floor: 1, cols: CONF }); react('laugh', y); const k = y.kind; if (!flags.got[k]) after(1.15, () => { if (!flags.open(k)) return; const p = flags.world(k); snd.play('flag'); fx.burst('star', p.x, p.y - 0.5, p.z + 0.3, 14, 3, { s: 0.11, life: 1, g: 2, cols: CONF, delay: 0.4 }); if (flags.got.every((v) => v)) after(1.6, allFlags); save(); }); after(0.3, refill); after(2.4, crowd); save();
}
function react(k, y, pow = 0.6, kind) {
  G.look = y; const near = (c) => hyp(c.x - y.x, c.z - y.z);
  if (k === 'gasp') { hen.setEye(EYE.shock, 1); hen.open.kick(8); sheep.setEye(EYE.shock, 0.9, EYE.oh); for (const c of chicks.L) if (!c.run) { c.eye = EYE.shock; c.eT = 0.9; } }
  if (k === 'shock') { if (kind !== 'hen') after(0.12, () => { snd.play('shock'); hen.jump(4.6); hen.flapT = 0.9; hen.setEye(EYE.shock, 1.6); hen.open.x = 0.9; fx.burst('feather', hen.x, 1.6, hen.z, 9, 3, { s: 0.13, life: 2.2, g: 1.6, drag: 1.8, floor: 1 }); if (pow > 0.95 || G.broken % 4 === 0) after(0.5, () => { if (!hen.act) { hen.do('faint'); snd.play('down', 0.35); } }); }); if (kind !== 'sheep') after(0.16, () => { sheep.jump(2.8); sheep.setEye(EYE.shock, 1.4, EYE.oh); sheep.calm = 2.4; }); for (const c of chicks.L) after(0.08 + near(c) * 0.06, () => { chicks.jump(c, 3 + rnd(1)); c.eye = EYE.shock; c.eT = 1.3; c.face = Math.atan2(y.x - c.x, y.z - c.z); c.wait = 2.2; c.run = 0; }); for (const q of yolks.L) if (q !== y && q.st === 'home') after(0.1 + near(q) * 0.05, () => { q.sq.kick(5); q.wob = 0.7; face(q, EYE.shock, EYE.oh, 1.1); }); }
  if (k === 'laugh') { snd.play('giggle', 1); after(0.12, () => { if (hen.act !== 'faint') { hen.do('laugh', { t: 1.2 }); snd.play('henlaugh'); } }); after(0.22, () => { sheep.setEye(EYE.happy, 1.3, EYE.laugh); sheep.jump(1.8); if (kind !== 'sheep') snd.play('baa', 1.25); }); for (const c of chicks.L) after(0.1 + near(c) * 0.05 + rnd(0.15), () => { chicks.jump(c, 2.4); c.eye = EYE.happy; c.eT = 1.4; if (rnd() < 0.5) snd.play('chirp', c.type, 0.08); }); for (const q of yolks.L) if (q !== y && q.st === 'home') after(0.15 + near(q) * 0.05, () => { q.sq.kick(5); face(q, EYE.happy, EYE.laugh, 1.3); }); }
}
const hop = (v, x, z) => { for (const c of chicks.L) if (hyp(c.x - x, c.z - z) < 2.5) chicks.jump(c, v * 2); };
// ひなたの石：あちち → はぁ〜（日なたぼっこ）
function sunny(y) { snd.play('sizzle', 2.4); y.flat = 0.8; for (let i = 0; i < 12; i++) after(i * 0.11, () => fx.add('puff', y.x + rnd(-0.5, 0.5), y.y + 0.15, y.z + rnd(-0.3, 0.4), { s: 0.07, grow: 0.17, life: 1.3, g: -1.1, vy: 0.5, drag: 0.8 })); after(0.25, () => face(y, EYE.tight, EYE.wavy)); for (let i = 0; i < 3; i++) after(0.3 + i * 0.24, () => { y.sq.kick(8); y.hv = 2.6; snd.play('pop', 1.3 + i * 0.15); }); after(1.05, () => { y.t2 = 0; y.sun = 1; snd.play('ahh'); }); after(1.3, () => { cheer(y, 'sun'); y.mouth = EYE.smile; }); }
function pondFall(y, x, z, pow) {
  y.st = 'hide'; const k = 0.8 + 0.5 * pow; snd.play('splash', k); rip(x, z, 1.6); fx.burst('water', x, 0, z, 34, 6.2 * k, { s: 0.085, life: 1.4, g: 11, lo: 0.75, hi: 1.45, r: 0.25 }); fx.ring(x, -0.08, z, 1.5, 0.7, 0xe8ffff); makeRoom(KIND.pond, 3, y);
  const hx = clamp(x, POND.x - 1.25, POND.x + 1.25), hz = clamp(z, POND.z - 0.55, POND.z + 0.6); y.x = hx; y.z = hz; for (let i = 0; i < 4; i++) after(0.55 + i * 0.16, () => { fx.add('water', hx + rnd(-0.2, 0.2), -0.05, hz + rnd(-0.15, 0.15), { s: 0.07, vy: 1, life: 0.4 }); if (i === 0) snd.play('bubble'); rip(hx, hz, 0.35); });
  after(1.35, () => { y.y = -0.7; face(y, EYE.tight, EYE.oh); snd.play('pop', 0.8); snd.play('splash', 0.45); fx.burst('water', hx, 0, hz, 14, 4, { s: 0.07, life: 1, g: 11, lo: 0.8, hi: 1.4 }); arc(y, hx, () => -0.2, hz, 1.1, 0.6, () => { y.st = 'home'; y.t2 = 0; y.fl = [hx, hz, rnd(TAU)]; y.sq.kick(-8); y.wob = 1; rip(hx, hz, 1); face(y, EYE.open, EYE.flat); snd.play('blink'); after(0.4, () => { // 口からぴゅー
        face(y, EYE.tight, EYE.oh, 0.6); for (let i = 0; i < 12; i++) after(i * 0.03, () => fx.add('water', y.x, y.y + 0.25, y.z + 0.4, { s: 0.05, vx: 0.5, vy: 3.1, vz: 1.5, life: 0.8, g: 9 })); snd.play('swish', 0.8); }); after(0.95, () => cheer(y, 'pond')); }); });
}
function hatFall(y, who, H) { const A = who === 'sheep' ? sheep : hen, me = makeRoom(KIND[who], who === 'sheep' ? 3 : 1, y); const n = who === 'sheep' ? yolks.L.filter((q) => q.kind === KIND.sheep && q !== y && q.parent).length : 0; A.setEye(EYE.tight, 0.6); if (who === 'sheep') { sheep.calm = 3.4; sheep.stack = n; sheep.yt = 0.25; sheep.sq.kick(-4); sheep.hp.t = 0; } else { hen.sq.kick(-4); hen.yt = 0.35; } after(0.05, () => snd.play('up', 0.5)); const T3 = V3(); y.parent = null;
  arc(y, () => { A.headTop(M); T3.setFromMatrixPosition(M); return T3.x; }, () => T3.y + n * 0.5, () => T3.z, H, 0.85, () => { y.st = 'home'; y.t2 = 0; y.par = A; y.pn = n; y.x = y.z = 0; y.y = n * 0.52; y.yaw = 0; y.sq.kick(-13); y.wob = 1; y.sk = 0.4; y.skirt = 0.85; A.sq.kick(-5); snd.play('splat', 0.6); face(y, EYE.open, EYE.flat); A.setEye(EYE.open, 0.8); snd.play('blink'); if (who === 'sheep') { sheep.stack = n + 1; sheep.setEye(EYE.open, 9, EYE.flat); }
    after(0.75, () => { A.setEye(EYE.shock, 0.8); if (who === 'sheep') { sheep.jump(3.6); sheep.mouth = EYE.oh; sheep.mT = 0.8; snd.play('baa', 0.9); } else { snd.play('shock'); hen.jump(4.4); hen.flapT = 1; hen.open.x = 1; fx.burst('feather', hen.x, 1.6, hen.z, 16, 3.6, { s: 0.14, life: 2.4, g: 1.6, drag: 1.8, floor: 1 }); } }); after(1.25, () => cheer(y, who)); }); }
function heroFall(y) { // とんがり岩で ぱっかーん
  const old = yolks.L.filter((q) => q.kind === KIND.hero && q !== y && q.st === 'home'); for (const q of old) toGrass(q); snd.play('up', 0.35); face(y, EYE.tight, EYE.flat); y.x = PEAK.x; y.z = PEAK.z + 0.1; y.y = PEAK.h * 1.05; for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; fx.add('star', PEAK.x, 1.5, PEAK.z, { vx: Math.cos(a) * 5, vy: Math.sin(a) * 4 + 1, vz: 0.5, s: 0.13, life: 0.8, g: 0, drag: 2.5, col: i % 2 ? 0xffe26a : 0xff9fb8 }); }
  arc(y, PEAK.x + 0.05, () => PEAK.h * 0.98, PEAK.z + 0.05, 1.5, 0.95, () => { y.st = 'home'; y.t2 = 0; y.gy = y.y; y.hv = 0; y.sk = 0; y.skirt = 0; y.sq.kick(-10); snd.play('taiko'); cz.shake = 0.5; fx.rays(y.x, y.y + 0.4, y.z - 0.5, 8, 1.5, 0.8); face(y, EYE.star, EYE.flat); fx.ring(y.x, y.y + 0.05, y.z, 1.5, 0.5, 0xfff0a0); after(0.3, () => { y.sq.kick(4); y.pitch = -0.14; }); after(0.95, () => { y.pitch = 0; cheer(y, 'hero'); }); }); }
function wallHit(y, x, z, where, y0) { // ぺちゃ → つーー → ぽてっ
  const T = where === 'tree'; let wx, wz, bx, bz; if (T) { const a = clamp(Math.atan2(x - TREE.x, z - TREE.z), -0.9, 0.35); wx = TREE.x + Math.sin(a) * 0.62; wz = TREE.z + Math.cos(a) * 0.62; bx = TREE.x + Math.sin(a) * 1.4; bz = TREE.z + Math.cos(a) * 1.4; y.yaw = a; } else { const k = Math.cos(COOP.a), s = Math.sin(COOP.a), lx = clamp((x - COOP.x) * k - (z - COOP.z) * s, 0.6, 1.0); wx = COOP.x + lx * k + 1.0 * s; wz = COOP.z - lx * s + 1.0 * k; bx = COOP.x + lx * k + 1.9 * s; bz = COOP.z - lx * s + 1.9 * k; y.yaw = COOP.a; }
  y.st = 'wall'; y.x = wx; y.z = wz; y.y = T ? clamp(y0, 1.5, 1.9) : 1.38; y.dz = 0.42; y.sq.kick(6); face(y, EYE.tight, EYE.wavy); y.wob = 1; snd.play('splat', 1.1); fx.ring(wx, y.y, wz, 0.9, 0.3); y.sl = 0; y.wy0 = y.y; y.yaw0 = y.yaw; y.wl = { x: wx - Math.sin(y.yaw) * 0.1, z: wz - Math.cos(y.yaw) * 0.1, t: y.y, b: y.y, s: 0.2 }; after(0.55, () => { face(y, EYE.open, EYE.flat); snd.play('squeak', 1.35); y.sl = 1; }); y.done = () => { y.dz = 1; const [hx, hz] = roomy(bx, bz, y); arc(y, hx, () => gy(hx, hz), hz, 0.35, 0.42, () => landYolk(y, 'wall')); snd.play('pop', 0.9); }; }
function crumble(c) { // スプーンの上で ぽろぽろ…
  const e = c.egg; c.egg = null; eggs.splice(eggs.indexOf(e), 1); if (e.type === 6) G.goldOut = 0; G.broken++; G.last = 'crumble'; G.style = 'pakka'; snd.hush(2.2); snd.play('crack', 0.5); shatter(e, 1.5); free(c); holds.push(c); sheep.tx = clamp(sheep.x + (sheep.x > c.x ? 1 : -1), -1.7, 1.6); sheep.wait = 0; const y = yolks.add({ x: c.x, y: c.y, z: c.z, type: e.type, kind: e.type === 6 ? KIND.gold : KIND.grass, gold: e.type === 6 ? 1 : 0, yaw: 0 }); y.st = 'spoon'; y.c = c; c.hold = y; c.lost = null; face(y, EYE.open, EYE.flat); y.sq.kick(-6); y.wob = 1; react('gasp', y); after(0.35, () => snd.play('blink')); after(0.8, () => snd.play('blink'));
  punch(c.x, 1.3, c.z + 0.6, 8, 1); G.idle = -3; after(1.15, () => { holds.splice(holds.indexOf(c), 1); fade.push({ c, e: null, t: 0 }); const [hx, hz] = roomy(c.x, c.z + 0.4, y); snd.play('down', 0.4); face(y, EYE.shock, EYE.oh); react('shock', y, 0.4, 'grass'); arc(y, hx, () => gy(hx, hz), hz, 0.5, 0.6, () => landYolk(y, 'grass')); if (y.gold) after(0.7, () => golden(y)); }); }
function golden(y) { for (let i = 0; i < 6; i++) after(i * 0.28, () => { const x = clamp(y.x + rnd(-3.2, 3.2), -5, 5), yy = rnd(2.6, 4), z = -1.5 + rnd(-1, 1), c = CONF[i % 5]; snd.play('firework', i); after(0.38, () => fx.burst('star', x, yy, z, 20, 4.6, { s: 0.12, life: 1.2, g: 2.2, drag: 1.8, lo: -1.5, hi: 1.5, cols: [c, 0xffffff, 0xffe26a] })); }); }
function allFlags() { G.allFlags = 1; snd.play('fan'); snd.play('shimmer'); for (let i = 0; i < 8; i++) after(i * 0.16, () => { const p = flags.world(i); flags.m[i].spin = 0.0001; fx.burst('petal', p.x, p.y, p.z + 0.3, 12, 3.6, { s: 0.1, life: 2.6, g: 2.4, drag: 1.2, floor: 1, cols: CONF }); }); rainbow(1); }
// 満員のときは、いちばん古い子が草むらへ引っ越す。草むらが混んだら2人がくっついて大きくなる
function toGrass(q) { const at = q.m ? V3().setFromMatrixPosition(q.m) : V3(q.x, q.y, q.z); q.x = at.x; q.y = at.y; q.z = at.z; q.par = q.parent = null; q.kind = KIND.grass; q.flat = 1; q.fl = null; q.sun = 0; q.hat = q.hat < 0 ? -1 : q.hat; const [hx, hz] = roomy(at.x + rnd(-1.5, 1.5), Math.min(4, at.z + 1.5), q); face(q, EYE.happy, EYE.laugh); arc(q, hx, () => gy(hx, hz), hz, 1.2, 0.8, () => { q.st = 'home'; q.t2 = 9; q.gy = q.y; W.flatten(q.x, q.z, 0.95 * q.r, 1); q.sq.kick(-9); q.wob = 1; snd.play('boing', 1.3); face(q, EYE.open, EYE.smile); crowd(); }); }
function makeRoom(k, n, me) { const L = yolks.L.filter((q) => q.kind === k && q !== me && q.st === 'home'); if (L.length >= n) toGrass(L[0]); if (k === KIND.sheep) yolks.L.filter((q) => q.kind === k && q !== me && q.par).forEach((q, i) => (q.pn = i)); }
function crowd() { // 草むらは9人まで。小さい子どうしから、くっついて大きくなる
  const L = yolks.L.filter((q) => q.st === 'home' && !q.par && (q.kind === KIND.grass || q.kind === KIND.wall || q.kind === KIND.gold)); if (L.length <= 9 || G.join > G.t) return; let b = 99, A, B; for (const a of L) for (const c of L) if (a !== c && !(a.gold && c.gold)) { const d = hyp(a.x - c.x, a.z - c.z) * 0.4 + a.r + c.r; if (d < b) { b = d; A = a; B = c; } } if (!A) return; if (A.r < B.r || B.gold) [A, B] = [B, A]; G.join = G.t + 1; face(B, EYE.happy, EYE.laugh); snd.play('up', 0.4); W.flatten(B.x, B.z, 1, 0);
  arc(B, A.x, () => A.y + 0.3, A.z, 1.3, 0.7, () => { const i = yolks.L.indexOf(B); if (i >= 0) yolks.L.splice(i, 1); A.r = Math.min(1.8, Math.cbrt(A.r ** 3 + B.r ** 3)); A.sq.kick(-12); A.wob = 1; snd.play('purun', 0.8); face(A, EYE.star, EYE.laugh, 1.2); fx.burst('star', A.x, A.y + 0.6, A.z, 12, 4, { s: 0.11, life: 0.8, cols: CONF }); save(); after(1.1, crowd); });
}
let ripI = 0; const rip = (x, z, a) => U.rip.value[ripI++ % 6].set(x, z, U.t.value, a);

// ── めんどり：たまごを産む
function refill() { if (G.phase !== 'play' && G.phase !== 'party') return; if (hen.walk || hen.act === 'faint' || hen.base || hyp(hen.x - hen.home[0], hen.z - hen.home[1]) > 0.3) return; if (hen.act === 'lay' || hen.tw || eggs.filter((e) => e.st === 'rest').length > 5) return; const used = new Set(eggs.filter((e) => e.st === 'bed' || e.st === 'lay').map((e) => e.slot)); let s = -1; for (const i of [1, 2, 0]) if (!used.has(i)) { s = i; break; } if (s < 0) return; hen.yt = 0.5; hen.do('lay', { f: () => { const [x, z] = bedSlot(s), e = newEgg({ type: nextType(), st: 'lay', slot: s, x: hen.x + 0.3, y: 0.5, z: hen.z + 0.4, gx: x, gz: z }); e.fx = e.x; e.fy = e.y; e.fz = e.z; fx.burst('petal', e.x, 0.6, e.z, 6, 2.5, { s: 0.06, life: 1, g: 3, drag: 1, cols: CONF }); if (e.type === 6) snd.play('shimmer'); after(0.9, refill); } }); snd.play('lay'); }

// ── 巣がいっぱい → あたためる → こんこん → いっせいに かえる
function warm() {
  G.phase = 'warm'; hen.act = null; hen.tilt.t = 0; hen.open.t = 0; snd.play('proud'); snd.mode = 'sneak';
  hen.go(NEST.x - 2.05, NEST.z - 0.75, () => { hen.yt = 1.2; hen.tw = { x: hen.x, z: hen.z, t: 0, T: 0.62, tx: NEST.x, tz: NEST.z - 0.06, b0: 0, b1: 0.42, f: () => { hen.base = 0.42; hen.yt = 0.1; hen.warmT = 1; hen.sq.kick(-4); hen.setEye(EYE.happy, 2); snd.play('warm'); snd.play('straw'); for (let i = 0; i < 9; i++) after(i * 0.17, () => fx.add('heart', NEST.x + rnd(-1.1, 1.1), 1.4, NEST.z + 0.6, { s: 0.12, vy: 1.3, g: 0, life: 1.3, col: 0xff7d9d, spin: 2 })); punch(NEST.x, 1.2, NEST.z, 30, 0.75); after(1.75, () => { hen.warmT = 0; hen.yt = -1.4; hen.tw = { x: NEST.x, z: NEST.z, t: 0, T: 0.62, tx: NEST.x - 2.05, tz: NEST.z - 0.75, b0: 0.42, b1: 0, f: () => { hen.base = 0; hen.yt = 1.1; ready(); } }; snd.play('pop', 0.8); hen.flapT = 0.5; }); } }; hen.flapT = 0.6; hen.sq.kick(5); snd.play('cluck', 2); }, 5.2);
}
function ready() { G.phase = 'ready'; G.lit = 0; G.taps = 0; G.phT = 0; G.idle = 0; for (const e of eggs) if (e.st === 'nest') e.glowT = 0.35; snd.play('shimmer'); chicks.L.slice(0, 12).forEach((c, i) => { const a = 1.9 + i * 0.24; c.fol = 0; c.tx = NEST.x + Math.cos(a) * (2.5 + (i % 2) * 0.6); c.tz = NEST.z + Math.sin(a) * (2.2 + (i % 2) * 0.5); c.wait = 0; c.stay = 1; }); }
function knock(x, z) {
  const N = eggs.filter((e) => e.st === 'nest'); if (!N.length) return; const e = N.sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0]; if (G.lastK && G.rt - G.lastK < 0.12) return; G.lastK = G.rt; G.taps++; G.phT = 0; const n = G.taps; e.ring = Math.min(1, e.ring + 0.5); e.tx.kick(rnd(-5, 5)); e.tz.kick(rnd(-6, 6)); e.hopv = 2.2; snd.play('knock', n * 2); snd.play('peep'); fx.burst('star', e.x, 1.1, e.z, 5, 2.4, { s: 0.08, life: 0.5, cols: [0xffe26a, 0xffffff] });
  N.slice(1).forEach((q, i) => after(0.09 + i * 0.05, () => { q.ring = Math.min(1, q.ring + 0.3); q.tx.kick(rnd(-4, 4)); q.tz.kick(rnd(-4, 4)); q.hopv = 1.3; snd.play('knock', n * 2 + i + 1); })); for (const q of N) q.glowT = Math.min(1, 0.35 + n * 0.2); if (n >= 4) { G.phase = 'burst'; snd.play('roll', 0.8); snd.hush(1.0); punch(NEST.x, 1, NEST.z, 3, 0.9); after(0.8, () => burst(e.x, e.z)); }
}
const spot = (i) => { const r = Math.floor(i / 7), k = i % 7, x = ((k % 2 ? 1 : -1) * Math.ceil(k / 2)) * 0.88 + (r % 2 ? 0.44 : 0) - 0.1; return [x, 1.3 - r * 0.78 - 0.035 * x * x]; };
function burst(x, z) { // ひびが入って、顔を出して、いっせいに「ぴよっ」
  const N = eggs.filter((e) => e.st === 'nest').sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z)), born = []; setSlow([[0.06, 0.05], [0.55, 0.4]]); cz.shake = 0.9; G.flash = G.lit = 1; snd.play('crack', 1); fx.ring(NEST.x, 0.8, NEST.z, 3.4, 0.8, 0xfff2b0); fx.rays(NEST.x, 1.5, NEST.z - 0.6, 13, 2.6, 0.85); punch(NEST.x, 1.05, NEST.z, 20, 1);
  N.forEach((e, i) => after(i * 0.09, () => {
    eggs.splice(eggs.indexOf(e), 1); if (e.type === 6) G.goldOut = 0; G.hatched++; snd.play('hatch', i); const a = Math.atan2(e.z - NEST.z, e.x - NEST.x) + rnd(-0.3, 0.3); e.q.identity(); piece('cap', e, Math.cos(a) * 1.8 + rnd(-1, 1), 6.8 + rnd(2), Math.sin(a) * 1.4 + rnd(1)); piece('cup', e, 0, 0, 0, { rest: 1, life: 4.2 }); fx.burst('petal', e.x, 1, e.z, 13, 6.4, { s: 0.11, life: 3.2, g: 2.8, drag: 1.1, lo: 0.7, hi: 1.5, floor: 1, cols: CONF }); fx.burst('star', e.x, 1, e.z, 8, 5.5, { s: 0.12, life: 0.9, g: 4, cols: [0xffe26a, 0xffffff, TYPES[e.type].chick] });
    const c = chicks.add(e.x, 0.42, e.z, { type: e.type, st: 'sit', y0: 0.42, yaw: rnd(-0.3, 0.3), eye: EYE.tight, eT: 0.32, band: e.crack > 0.2 ? 1 : 0, grow: 0.2, alt: i % 2, gold: e.type === 6, nohat: 1 }); c.sq.kick(8); born.push(c); after(0.34, () => { c.eye = EYE.star; c.eT = 3; }); if (e.type === 6) golden({ x: e.x }); }));
  const T = N.length * 0.09; after(T + 0.62, () => { born.forEach((c, i) => { c.sq.kick(7); snd.play('chirp', [0, 2, 4, 7, 9, 11, 14][i % 7], 0.17); after(0.17, () => snd.play('chirp', [0, 2, 4, 7, 9, 11, 14][i % 7] + 1, 0.15)); }); fx.burst('heart', NEST.x, 1.35, NEST.z, 9, 3.6, { r: 1.1, s: 0.12, life: 1.5, g: -0.7, drag: 1.3, lo: 0.25, hi: 0.95, col: 0xff7d9d }); hen.jump(3.4); hen.flapT = 0.8; hen.setEye(EYE.happy, 2); });
  after(T + 1.5, () => { party(); born.forEach((c, i) => after(i * 0.085, () => { const [tx, tz] = spot(chicks.L.indexOf(c)), vy = 7.6 + (i % 3) * 0.5, T2 = (2 * vy) / 11 + 0.05; Object.assign(c, { st: 'air', tilt: 0, vx: (tx - c.x) / T2, vz: (tz - c.z) / T2, vy, y: 0.6, tx, tz, hat: i % 5 === 1 ? 1 : -1 }); c.sq.kick(6); snd.play('pop', 1 + i * 0.09); fx.burst('petal', c.x, 0.9, c.z, 9, 5, { s: 0.11, life: 2.6, g: 2.8, drag: 1.1, lo: 0.7, floor: 1, cols: CONF }); c.land = () => { snd.play('chirp', c.type); fx.ring(c.x, c.y + 0.05, c.z, 0.7, 0.3); flowers.ring(c.x, c.z, pick(FLW), 1, 0.4, 0.7); c.land = null; if (G.dance) c.st = 'dance'; c.tx = tx; c.tz = tz; }; })); });
}
function party() { // 山場。失敗で住みついた子たちが合唱に加わる
  G.phase = 'party'; G.phT = 0; G.dance = 11.5; snd.play('fan'); G.count = 0; punch(0.1, 1.15, 0.9, 9.5, 0.66); after(0.35, () => { cannon(-1); cannon(1); }); for (let i = 0; i < 7 + Math.min(9, G.round * 3); i++) after(0.8 + i * 0.62, () => { const f = i % 3 === 2; balloon(f ? pick([-1, 1]) * rnd(3.4, 4.6) : rnd(-5, 5), f ? rnd(1.8, 2.6) : rnd(-3.6, -1.4)); }); after(0.9, () => { snd.mode = 'party'; snd.choir = yolks.L.length; snd.party = chicks.L.length; }); chicks.L.forEach((c, i) => { [c.sx, c.sz] = spot(i); if (c.st !== 'sit') { c.tx = c.sx; c.tz = c.sz; c.fol = c.run = 0; if (c.st === 'walk') c.st = 'dance'; c.alt = i % 2; } }); hen.jump(4); hen.flapT = 1.6; hen.setEye(EYE.happy, 3); after(0.5, () => hen.go(-3.3, 0.5, () => (hen.yt = 0.4), 4.6)); sheep.tx = 2.15; sheep.tz = -0.75; sheep.wait = 0; sheep.calm = 0; sheep.next = 12; sheep.sp = 1.7; G.round++; after(1.4, () => (G.day = G.round)); after(1.2, () => rainbow(1)); G.goldOut = eggs.some((e) => e.type === 6); after(6, () => { if (G.phase === 'party') G.phase = 'play'; save(); }); }
// ふうせん：お祝いに空へのぼる。さわると はじける
const bal = [], balM = (() => { const B = new Builder(), g = new SphereGeometry(0.42, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.42; p.setXYZ(i, p.getX(i) * (1 + 0.16 * y), y * 0.5, p.getZ(i) * (1 + 0.16 * y)); } g.computeVertexNormals(); B.add(g, trs([0, 0, 0]), 0xffffff); B.add(new ConeGeometry(0.075, 0.11, 10), trs([0, -0.53, 0]), 0xeeeeee); B.add(new CylinderGeometry(0.009, 0.009, 1.1, 5), trs([0, -1.12, 0]), 0xffffff); const m = new InstancedMesh(B.geo(), new MeshStandardMaterial({ vertexColors: true, roughness: 0.16 }), 24); m.frustumCulled = false; m.castShadow = true; m.count = 0; for (let i = 0; i < 24; i++) m.setColorAt(i, C.setHex(0xffffff)); scene.add(m); return m; })();
const balloon = (x, z, o = {}) => { if (bal.length < 24) bal.push({ x, z, y: ground(x, z) + 0.75, t: 0, v: rnd(1.0, 1.45), ph: rnd(TAU), s: rnd(0.95, 1.3), col: pick([0xff6f97, 0xffc93c, 0x5cbcf5, 0x6fd69a, 0xb48cf5, 0xff9a5c]), sq: new Spring(0, 120, 7), n: Math.floor(rnd(8)), ...o }); };
function popBal(b) { const i = bal.indexOf(b); if (i < 0) return; bal.splice(i, 1); snd.play('pop', 1.1); snd.play('place', b.n); fx.burst('conf', b.x, b.y, b.z, 9, 4.2, { s: 0.1, life: 2.2, g: 3, drag: 1.6, lo: -0.6, hi: 1.4, floor: 1, cols: [b.col, 0xffffff, b.col] }); fx.burst('star', b.x, b.y, b.z, 7, 4, { s: 0.11, life: 0.7, g: 1, drag: 2, cols: [0xffffff, 0xffe26a] }); G.pops = (G.pops || 0) + 1; }
const pickBal = (x, y, u) => near(x, y, bal, (b) => [b.x, b.y, b.z], u * 0.72);
function balloons(d) { let n = 0; for (let i = bal.length - 1; i >= 0; i--) { const b = bal[i]; b.t += d; const gr = b.t < 0.55 ? ease.back(clamp(b.t / 0.55)) : 1; b.y += b.v * d * ss(0.3, 1.2, b.t); b.x += Math.sin(G.rt * 1.1 + b.ph) * d * 0.22; const sq = 1 + b.sq.step(d); if (b.y > 7.5) { bal.splice(i, 1); continue; } E.set(0.05 * Math.sin(G.rt * 1.3 + b.ph), b.ph, 0.09 * Math.sin(G.rt * 1.7 + b.ph)); balM.setMatrixAt(n, M.compose(P.set(b.x, b.y, b.z), Q.setFromEuler(E), S.set(b.s * sq, b.s / sq, b.s * sq).multiplyScalar(gr))); balM.setColorAt(n++, C.setHex(b.col)); } balM.count = n; balM.visible = n > 0; if (n) { balM.instanceMatrix.needsUpdate = true; balM.instanceColor.needsUpdate = true; } }
const cannon = (s) => { for (let i = 0; i < 26; i++) { const a = rnd(0.95, 1.35), v = rnd(7, 11); fx.add(i % 5 < 3 ? 'conf' : 'dot', s * 4.6, 0.4, 2.6 + rnd(-0.3, 0.3), { vx: -s * Math.cos(a) * v, vy: Math.sin(a) * v, vz: rnd(-3, 0.5), s: rnd(0.09, 0.15), life: rnd(3, 4.6), g: 3.4, drag: 1.1, floor: 1, col: pick(CONF) }); } snd.play('pop', 0.6); };
let rb; function rainbow(on) { if (!rb) { rb = new Mesh(new TorusGeometry(13, 1.25, 20, 90, Math.PI), new MeshStandardMaterial({ transparent: true, opacity: 0, depthWrite: false, roughness: 1 })); rb.material.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vq;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvq=position.xy;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vq;').replace('#include <opaque_fragment>', 'float h=clamp((14.2-length(vq))/2.4,0.,1.);vec3 c=.5+.5*cos(6.28318*(h*.86+vec3(0.,.67,.33)));outgoingLight=mix(c,vec3(1.),.38);diffuseColor.a*=smoothstep(0.,.12,h)*smoothstep(1.,.86,h);\n#include <opaque_fragment>'); }; rb.position.set(0.5, -14.4, -27); scene.add(rb); } if (rb) rb.t = on; }

// ── さわる
const near = (x, y, L, f, r) => { let b = null, d0 = r; for (const o of L) { const [sx, sy] = toScreen(...f(o)), d = hyp(sx - x, sy - y); if (d < d0) { d0 = d; b = o; } } return b; };
const pickEgg = (x, y, r) => near(x, y, eggs.filter((e) => e.st === 'bed' || e.st === 'rest' || (e.st === 'lay' && e.t > 0.3)), (e) => [e.x, e.y + 0.05, e.z], r);
function down(id, x, y) {
  if (!G.live) return;
  if (!snd.on) snd.init(); snd.resume(); if (!G.started) start(); G.idle = 0; hideHand(); const u = ppu(), p = { x, y, t: G.rt }; ptrs.set(id, p);
  const e = pickEgg(x, y, u * 0.98); if (e && carr.length < 2) { p.c = grab(e, id, x, y); return; }
  if (G.phase === 'ready') { const s = toScreen(NEST.x, 0.6, NEST.z); if (hyp(s[0] - x, (s[1] - y) * 1.2) < u * 2.1) { hit(x, y, 0.6, P); knock(P.x, P.z); p.k = 1; return; } }
  if (cz.kt && G.phase === 'play') cz.hold = Math.min(cz.hold, 0.15); tap(x, y, u);
}
function tap(x, y, u) {
  const b = bal.length && pickBal(x, y, u); if (b) { popBal(b); return; }
  const q = near(x, y, eggs.filter((e) => e.st === 'nest'), (e) => [e.x, e.y, e.z], u * 0.55); const c = near(x, y, chicks.L, (c) => [c.x, c.y + 0.45, c.z], u * 0.6), k = near(x, y, yolks.L.filter((q) => q.st === 'home' && q.m), (q) => { P.set(0, 0.25, 0).applyMatrix4(q.m); return [P.x, P.y, P.z]; }, u * 0.62), h = near(x, y, [hen], () => [hen.x, 1.2, hen.z], u * 1.15), s = near(x, y, [sheep], () => [sheep.x, 1, sheep.z], u * 1.05);
  if (q && G.phase === 'play') { q.tx.kick(rnd(-4, 4)); q.tz.kick(rnd(-5, 5)); snd.play('peep'); snd.play('knock', 1); return; }
  if (k) { k.sq.kick(9); k.wob = 1; if (!k.par && k.kind !== KIND.pond) k.hv = 3.4; if (k.kind === KIND.pond) rip(k.x, k.z, 1); face(k, EYE.happy, EYE.laugh, 1); snd.play('yolk', k.note % 7); snd.play('purun', 1.2 / k.r); fx.burst('note', k.par ? P.x : k.x, 1.2, k.par ? P.z : k.z, 2, 1.6, { s: 0.13, life: 1, g: -0.4, drag: 1.2, cols: CONF, lo: 1 }); return; }
  if (c) { chicks.jump(c, 4); if (c.st === 'dance') c.sq.kick(6); c.eye = EYE.happy; c.eT = 1; snd.play('chirp', c.note % 8, 0.2); fx.burst('note', c.x, c.y + 0.9, c.z, 2, 1.6, { s: 0.12, life: 1, g: -0.4, drag: 1.2, cols: CONF, lo: 1 }); return; }
  if (h) { hen.jump(3.2); hen.flapT = 0.5; hen.setEye(EYE.happy, 0.8); hen.open.kick(8); snd.play('cluck', 3); fx.burst('feather', hen.x, 1.5, hen.z, 3, 2, { s: 0.11, life: 1.6, g: 1.4, drag: 1.6, floor: 1 }); return; } if (s) { sheep.jump(2.6); sheep.sq.kick(5); sheep.setEye(EYE.happy, 0.9, EYE.laugh); snd.play('baa', 1.1); return; }
  for (let i = 0; i < 8; i++) { const w = flags.world(i), a = toScreen(w.x, w.y - 0.5, w.z); if (hyp(a[0] - x, a[1] - y) < u * 0.5) { flags.m[i].spin = 0.45; snd.play('pop', 1.3); return; } }
  if (G.dance > 0) { hit(x, y, 1.2, P); const X = clamp(P.x, -6, 6), Z = clamp(P.z, -2, 4), c = pick(CONF); snd.play('firework', Math.floor(rnd(5))); after(0.36, () => fx.burst('star', X, 1.6, Z, 16, 4.6, { s: 0.13, life: 1.1, g: 2.4, drag: 1.8, lo: -1.2, hi: 1.5, cols: [c, 0xffffff, 0xffe26a] })); return; }
  hit(x, y, 0, P); const X = P.x, Z = P.z; if (pondE(X, Z) < 1.05) { rip(X, Z, 1.1); snd.play('splash', 0.35); fx.burst('water', X, 0, Z, 8, 3, { s: 0.055, life: 0.8, g: 10, lo: 0.8, hi: 1.4 }); return; } if (Z > -5 && Z < 5.6) { fx.burst('star', X, ground(X, Z) + 0.25, Z, 5, 2.2, { s: 0.07, life: 0.55, g: 3, cols: CONF }); snd.play('tap'); U.push.value[7].set(X, Z, 1.1, 1.6); }
}
function move(id, x, y) { const p = ptrs.get(id); if (!p) return; const d = hyp(x - p.x, y - p.y); p.x = x; p.y = y; G.idle = 0; if (!p.c && bal.length) { const b = pickBal(x, y, ppu() * 0.75); if (b) { popBal(b); return; } } if (p.c && !p.c.gone) { p.c.sx = x; p.c.sy = y; return; } if (p.c && p.c.gone) return; if (p.k) { p.d = (p.d || 0) + d; if (G.phase === 'ready' && p.d > ppu() * 0.8) { p.d = 0; hit(x, y, 0.6, P); if (inNest(P.x, P.z) < 1.9) knock(P.x, P.z); } return; } const e = pickEgg(x, y, ppu() * 0.6); if (e && carr.length < 2) p.c = grab(e, id, x, y); else { hit(x, y, 0, P); U.push.value[7].set(P.x, P.z, 1.0, 1.3); } }
function up(id) { const p = ptrs.get(id); if (!p) return; ptrs.delete(id); if (p.c && !p.c.gone && !p.c.hold) release(p.c); snd.resume(); }
const el = $('#c'); for (const [n, f] of [['pointerdown', (e) => { if (e.cancelable) e.preventDefault(); down(e.pointerId, e.clientX, e.clientY); }], ['pointermove', (e) => move(e.pointerId, e.clientX, e.clientY)], ['pointerup', (e) => up(e.pointerId)], ['pointercancel', (e) => up(e.pointerId)]]) addEventListener(n, f, { passive: false });
for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, (e) => { if (e.cancelable) e.preventDefault(); if (n === 'touchend' && snd.on) snd.resume(); }, { passive: false });
document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const k of [...ptrs.keys()]) up(k); snd.c && snd.c.suspend && snd.c.suspend(); } else snd.resume(); });

// ── お手本の手（文字のかわり）
const hand = $('#hand'); let hT = 0; const hideHand = () => { hT = 0; hand.style.opacity = 0; };
function hint(dt) {
  if (G.dance > 0 || ptrs.size || carr.length || cz.kt > 0.5 && G.phase !== 'ready') return; const w = G.started ? (G.placed + G.broken < 2 ? 4 : 9) : 1.2; if (G.idle < w) return; let a, b, tapp = 0; if (G.phase === 'ready') { a = b = toScreen(NEST.x + 0.2, 0.7, NEST.z + 0.3); tapp = 1; if (G.idle < 1.6) return; } else if (G.phase === 'play') { const e = eggs.find((e) => e.st === 'bed' && e.slot === 2) || eggs.find((e) => e.st === 'bed' || e.st === 'rest'); if (!e) return; a = toScreen(e.x, e.y, e.z); b = toScreen(NEST.x - 0.3, 0.7, NEST.z); } else return;
  hT += dt; const T = tapp ? 1.1 : 3.4, u = (hT % T) / T; let x, y, s, o; if (tapp) { x = a[0]; y = a[1]; s = 1 - 0.2 * Math.exp(-(((u - 0.4) * 9) ** 2)); o = 1; } else { const m = ease.io(clamp((u - 0.18) / 0.58)); x = mix(a[0], b[0], m); y = mix(a[1], b[1], m) - Math.sin(m * Math.PI) * innerHeight * 0.05; s = u < 0.14 ? mix(1.25, 1, u / 0.14) : u > 0.8 ? mix(1, 1.25, (u - 0.8) / 0.2) : 1; o = ss(0, 0.08, u) * ss(1, 0.88, u); } hand.style.opacity = o; hand.style.transform = `translate(${x}px,${y}px) scale(${s})`;
}
function start() { G.started = true; document.body.classList.add('go'); snd.play('crack', 0.6); setTimeout(() => document.body.classList.add('gone'), 1700); }

// ── 続きから：牧場に残ったものを覚えておく
const KEY = 'o02-tamago-1'; let sv = 0; const save = () => { sv = 1; };
function store() { sv = 0; if (QS.has('new')) return; try { localStorage.setItem(KEY, JSON.stringify({ r: G.round, n: eggs.filter((e) => e.st === 'nest').map((e) => [e.type, +e.crack.toFixed(1)]), c: chicks.L.map((c) => [c.type, c.band, c.hat]), y: yolks.L.filter((y) => y.st === 'home').map((y) => [y.kind, y.type, +y.r.toFixed(2), +y.x.toFixed(2), +y.z.toFixed(2), y.hat]), f: flags.got, w: flowers.L.map((f) => [+f.x.toFixed(1), +f.z.toFixed(1), 0]).slice(-160), s: [G.placed, G.broken, G.hatched] })); } catch (e) {} }
function load() {
  let d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} if (!d || QS.has('new')) return; try {
    G.round = d.r; G.day = d.r; [G.placed, G.broken, G.hatched] = d.s; d.f.forEach((v, i) => v && flags.open(i, true)); if (d.f.every((v) => v)) rainbow(1); d.w.forEach((w, i) => flowers.add(w[0], w[1], pick(FLW[i % 5]))); for (const [t, b, h] of d.c) { const c = { x: rnd(-2.5, 6), z: rnd(-1.2, 1.8) }; G.avoid(c, 0.3); chicks.add(c.x, 0.4, c.z, { type: t, band: b, hat: h, gold: t === 6 }); }
    let sn = 0; for (const [k, t, r, x, z, h] of d.y) { const y = yolks.add({ kind: k, type: t, r, x, z, hat: h, st: 'home', t2: 9, sk: 1, gold: k === KIND.gold ? 1 : 0 }); y.y = y.gy = gy(x, z); face(y, EYE.open, EYE.smile); if (k === KIND.sheep || k === KIND.hen) { y.par = k === KIND.sheep ? sheep : hen; y.pn = k === KIND.sheep ? sn++ : 0; y.x = y.z = 0; y.y = y.pn * 0.52; sheep.stack = sn; } else if (k === KIND.grass || k === KIND.wall || k === KIND.gold) W.flatten(x, z, 0.95 * r, 1); if (k === KIND.pond) { y.fl = [x, z, rnd(TAU)]; y.y = -0.2; } if (k === KIND.hero) y.y = y.gy = PEAK.h * 0.98; if (k === KIND.sun) { y.flat = 0.8; y.sun = 1; } }
    d.n.slice(0, CAP() - 1).forEach(([t, c], i) => { const [x, z] = slot(i); newEgg({ type: t, crack: c, st: 'nest', slot: i, x, z, gx: x, gz: z, fx: x, fy: 1, fz: z, t: 9, land: 1, no: i }); G.count++; }); } catch (e) { localStorage.removeItem(KEY); }
}

// ── 1こまぶん進める
G.rt = 0; const PV = V3();
function step(dt) {
  G.rt += dt; G.dt = dt; let ts = 1; if (slow.length) { ts = slow[0][1]; if ((slow[0][0] -= dt) <= 0) slow.shift(); } G.ts = damp(G.ts, ts, ts < G.ts ? 60 : 14, dt); const d = dt * G.ts; G.t += d; U.t.value = G.rt; const t = G.t; G.idle += dt; G.phT += d; G.beat = snd.beat();
  for (let i = 0; i < todo.length; i++) if (todo[i].t <= G.t) { const f = todo[i].f; todo.splice(i--, 1); f(); }
  for (const c of [...carr]) carry(c, dt);
  // たまご
  for (const e of [...eggs]) {
    e.bl -= d; if (e.bl < -0.12) e.bl = rnd(1, 3); const a = e.tx.step(d), b = e.tz.step(d); let y = 0;
    if (e.st === 'lay') { e.t += d; const u = clamp(e.t / 0.55), g = ground(e.gx, e.gz) + 0.14 + EB; e.x = mix(e.fx, e.gx, u); e.z = mix(e.fz, e.gz, u); e.y = mix(e.fy, g, u) + 1.5 * 4 * u * (1 - u); E.set(u * TAU, 0, 0); e.q.setFromEuler(E); if (u >= 1) { e.st = 'bed'; e.t = 0; e.tx.kick(4); e.tz.kick(rnd(-4, 4)); snd.play('straw'); snd.play('pop', 1.2); } }
    else if (e.st === 'bed' || e.st === 'rest') { e.t += d; const k = e.st === 'bed' ? 0.14 : 0; const g = gy(e.x, e.z) + k + EB; e.y = damp(e.y, g, 16, d); if (e.st === 'bed' && e.gx !== undefined) { e.x = damp(e.x, e.gx, 9, d); e.z = damp(e.z, e.gz, 9, d); } if (e.st === 'bed' && G.phase === 'play' && !carr.length) { const p = (G.rt * 0.8 + e.slot * 0.33) % 3; if (p < 0.02 && G.idle > 2) { e.tz.kick(3.2); } } E.set(a, 0, b); Q.setFromEuler(E); if (e.fq && e.t < 0.6) e.q.slerpQuaternions(e.fq, Q, ease.io(clamp(e.t / 0.5))); else e.q.copy(Q); }
    else if (e.st === 'fall') flying(e, d);
    else if (e.st === 'down') { e.t += d; e.y = damp(e.y, gy(e.x, e.z) + EB, 9, d); e.q.slerp(Q.identity(), 0.2); if (pondE(e.x, e.z) < 1.0) { e.st = 'fall'; e.vy = -1; e.vx = e.vz = 0; e.wx = e.wz = 0; } else if (e.t > 0.42) { const o = { x: e.x, z: e.z }; if (inNest(e.x, e.z) < 2.1) { const q = inNest(e.x, e.z) || 1; e.x = NEST.x + ((e.x - NEST.x) / q) * 2.15; e.z = NEST.z + ((e.z - NEST.z) / q) * 2.15; } rest(e); snd.play('pop', 0.9); } }
    else if (e.st === 'nest') { e.t += d; const u = clamp(e.t / 0.34), g = 0.19 + EB; if (u < 1) { e.x = mix(e.fx, e.gx, ease.io(u)); e.z = mix(e.fz, e.gz, ease.io(u)); e.y = mix(e.fy, g, u) + 0.6 * 4 * u * (1 - u); } else { if (!e.land) { e.land = 1; landed(e); } e.x = e.gx; e.z = e.gz; if (e.hopv || e.hy > 0) { e.hy = (e.hy || 0) + (e.hopv || 0) * d; e.hopv = (e.hopv || 0) - 14 * d; if (e.hy <= 0) { e.hy = 0; e.hopv = 0; } } e.y = g + (e.hy || 0); if (e.glowT) { e.glow = damp(e.glow, e.glowT * (0.75 + 0.25 * Math.sin(G.rt * 7 + e.slot)), 5, d); if (rnd() < d * (0.8 + G.taps)) { e.tx.kick(rnd(-3, 3)); e.tz.kick(rnd(-3, 3)); } } if (G.phase === 'burst') { e.x += rnd(-0.03, 0.03); e.z += rnd(-0.02, 0.02); e.y += rnd(0.05); } } const sq = hen.base && hen.warm > 0.3 ? 1 : 0; E.set(a * 0.5, 0, b * 0.5 + (e.ang || 0)); e.q.setFromEuler(E); y = sq; }
    const h = e.st === 'nest' || e.st === 'bed' || e.st === 'rest' ? EB : 0; PV.set(0, h, 0).applyQuaternion(e.q); e.m.compose(P.set(e.x + PV.x, e.y - h + PV.y, e.z + PV.z), e.q, S.setScalar(e.s)); E3.whole.push(e.m, e.type, e.sd, e.crack >= 1 ? 1 : e.crack * 0.75, e.ring, e.glow); if (e.crack > 0.2) F.add(e.m, 0.03, 0.08, 0.425, 0.05, 0.12, 1, 0.36, 0.36, e.bl < 0 ? EYE.peekb : EYE.peek);
  }
  // 殻のかけら
  for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += d; if (b.t > b.life) { bits.splice(i, 1); continue; } if (!b.rest) { b.vy -= 11 * d; b.x += b.vx * d; b.y += b.vy * d; b.z += b.vz * d; Q.setFromEuler(E.set(b.wx * d, b.wy * d, b.wz * d)); b.q.premultiply(Q); const r = typeof b.k === 'number' ? 0.05 : 0.3, g = pondE(b.x, b.z) < 1 ? -0.2 : gy(b.x, b.z); if (b.y - r < g && b.vy < 0) { b.y = g + r; b.vy *= -0.36; b.vx *= 0.55; b.vz *= 0.55; b.wx *= 0.5; b.wy *= 0.5; b.wz *= 0.5; if (Math.abs(b.vy) < 0.7) b.rest = 1; } } const s = b.s * ss(b.life, b.life - 0.6, b.t); M.compose(P.set(b.x, b.y, b.z), b.q, S.setScalar(s)); (typeof b.k === 'number' ? E3.shard[b.k] : E3[b.k]).push(M, b.type, b.sd); }
  // みんなの目線
  const cE = carr.find((c) => c.egg), lk = G.look && G.look.st !== 'hide' && !G.look.par && (G.look.st !== 'home' || G.look.t2 < 2.2) ? G.look : null, fE = eggs.find((e) => e.st === 'fall'), tg = fE || lk || (cE && cE.egg) || eggs.find((e) => e.st === 'lay'); if (tg) { hen.look.set(tg.x, tg.y + 0.2, tg.z); sheep.look.set(tg.x, tg.y, tg.z); } else if (rnd() < d * 0.4) { const r = rnd(); hen.look.set(...(r < 0.4 ? [NEST.x, 0.8, NEST.z] : r < 0.7 ? [BED.x, 0.5, BED.z] : [0, 6, 16])); sheep.look.set(rnd(-4, 4), rnd(0.5, 6), rnd(2, 14)); }
  hen.worry = damp(hen.worry, cE ? clamp(((cE.l || 0) - 0.25) * 1.5) : 0, 7, dt); snd.tension = hen.worry; if (hen.worry > 0.55 && rnd() < dt * 7) fx.add('water', hen.x + rnd(-0.5, 0.5), 2.3, hen.z + 0.4, { s: 0.055, vx: rnd(-1.4, 1.4), vy: 1.7, life: 0.6 }); if (!cE && !hen.act && G.phase === 'play' && !hen.walk && !hen.base && hyp(hen.x - hen.home[0], hen.z - hen.home[1]) < 0.4) { hen.yt = 0.55; G.lay = (G.lay || 0) + d; if (G.lay > 1.1) { G.lay = 0; refill(); } }
  if (cE) hen.yt = Math.atan2(cE.x - hen.x, cE.z - hen.z) * 0.6 + 0.2;
  if (G.phase === 'play' || G.phase === 'warm') { if (!G.dance) snd.mode = cE ? 'sneak' : 'calm'; } else if (G.phase === 'ready') { snd.mode = 'sneak'; if (G.phT > 3.4) knock(NEST.x + rnd(-1, 1), NEST.z + rnd(-0.6, 0.6)); punch(NEST.x, 1, NEST.z, 0.3, 0.75); }
  // 山場のおどり
  if (G.dance > 0) { const b0 = Math.floor(G.beat), nb = b0 !== G.b0; G.b0 = b0; G.dance -= dt; if (nb) { for (const y of yolks.L) if (y.st === 'home') { y.sq.kick((b0 + y.note) % 2 ? 6 : -4); if (!y.par && y.kind !== KIND.pond && (b0 + y.note) % 2) y.hv = 3; face(y, EYE.happy, (b0 + y.note) % 2 ? EYE.laugh : EYE.smile, 0.6); if (rnd() < 0.5 && y.m) { P.set(0, 0.6, 0).applyMatrix4(y.m); fx.add('note', P.x, P.y, P.z, { s: 0.13, vx: rnd(-0.5, 0.5), vy: 1.4, g: -0.2, drag: 0.8, life: 1.3, col: pick(CONF), spin: 2 }); } } if (b0 % 2 === 0) { if (!hen.walk) hen.jump(2.8); hen.flapT = 0.28; hen.setEye(EYE.happy, 0.6); hen.open.kick(7); } else { sheep.jump(2.2); sheep.setEye(EYE.happy, 0.5, EYE.laugh); } if (hyp(sheep.tx - sheep.x, sheep.tz - sheep.z) < 0.15) { sheep.calm = 1; sheep.yt = -0.3; sheep.hp.t = 0; } for (let i = 0; i < 7; i++) fx.add(i % 3 ? 'conf' : 'dot', rnd(-5, 5), rnd(3.6, 4.8), rnd(-1.5, 3), { s: rnd(0.09, 0.14), vy: -0.7, g: 0.8, drag: 0.5, life: 3.6, floor: 1, col: pick(CONF) }); if (G.round >= 3 && b0 % 3 === 0) { const x = rnd(-5, 5), y = rnd(3, 4.4), c = pick(CONF); snd.play('firework', b0 % 5); after(0.38, () => fx.burst('star', x, y, -2.5, 18, 4.4, { s: 0.13, life: 1.2, g: 2, drag: 1.8, lo: -1.5, hi: 1.5, cols: [c, 0xffffff] })); } } for (const c of chicks.L) if (c.st === 'walk' && !c.run && c.sx !== undefined) { c.st = 'dance'; c.tx = c.sx; c.tz = c.sz; } if (G.dance <= 0) { G.dance = 0; snd.mode = 'calm'; sheep.sp = 0.55; sheep.wait = 1; sheep.next = 0; for (const c of chicks.L) { const [x, z] = G.wander(c); c.tx = x; c.tz = z; c.wait = rnd(0.2, 2.5); } hen.go(...hen.home, () => { hen.yt = 0.6; refill(); }, 5.2); } }
  // ヒナはスプーンのあとをついてくる
  if (cE) { let i = 0; for (const c of chicks.L) if (c.st === 'walk' && !c.run && i < 7) { const p = cE.tr[Math.min(cE.tr.length - 1, 16 + i * 13)]; c.fol = 1; c.tx = p[0]; c.tz = p[1] + 0.35; c.wait = 0; i++; } } else for (const c of chicks.L) if (c.fol) { c.fol = 0; c.tx = c.x; c.tz = c.z; c.wait = rnd(0.5, 2); }
  // きみまる
  for (const y of [...yolks.L]) { y.t += d; y.t2 = (y.t2 || 0) + d; if (y.st === 'arc') { const a = y.a; a.t += d; const u = clamp(a.t / a.T), v = (q) => (typeof q === 'function' ? q() : q), X = v(a.tx), Y = v(a.ty), Z = v(a.tz); y.x = mix(a.x, X, u); y.z = mix(a.z, Z, u); y.y = mix(a.y, Y, u) + a.H * 4 * u * (1 - u); y.roll = u < 0.9 ? TAU * ease.io(u / 0.9) * (y.x > 0 ? -1 : 1) : 0; y.sq.t = 0.28 * Math.cos(u * Math.PI) ** 2; y.sk = damp(y.sk, 0, 12, d); if (u >= 1) { y.sq.t = 0; y.roll = 0; y.y = Y; a.done(); } }
    else if (y.st === 'home') { y.skirt = y.kind === KIND.sun ? 1.35 : y.kind === KIND.hero || y.kind === KIND.pond ? 0 : y.par ? 0.85 : 1; y.sk = damp(y.sk, y.skirt, y.kind === KIND.sun ? 3 : 7, d); if (y.par) { y.parent = y.parent || new Matrix4(); y.par.headTop(y.parent); y.y = damp(y.y, y.pn * 0.52, 10, d); y.roll = 0.05 * Math.sin(G.rt * 3 + y.pn * 1.4) * (1 + y.pn); } else if (y.fl) { const q = y.fl; y.x = damp(y.x, POND.x + clamp(q[0] - POND.x, -1.2, 1.2) * 0.85 + 0.25 * Math.sin(G.rt * 0.31 + q[2]), 0.8, d); y.z = damp(y.z, POND.z + clamp(q[1] - POND.z, -0.5, 0.55) * 0.9 + 0.14 * Math.cos(G.rt * 0.27 + q[2]), 0.8, d); for (const o of yolks.L) if (o !== y && o.fl) { const dx = y.x - o.x, dz = y.z - o.z, q2 = hyp(dx, dz); if (q2 < 1.15 && q2 > 0.01) { y.x += (dx / q2) * d * 0.7; y.z += (dz / q2) * d * 0.35; } } y.y = -0.2 + 0.035 * Math.sin(G.rt * 2 + q[2]); y.roll = 0.07 * Math.sin(G.rt * 1.6 + q[2]); if (rnd() < d * 0.5) rip(y.x, y.z, 0.22); } else { y.hv = y.hv || 0; if (y.hv || y.y > y.gy) { y.y += y.hv * d; y.hv -= 14 * d; if (y.y <= y.gy) { y.y = y.gy; if (y.hv < -1) { y.sq.kick(-5); } y.hv = 0; } } if (y.kind !== KIND.sun && !G.dance && y.t2 > 3 && rnd() < d * 0.16) { y.hv = 2; y.sq.kick(5); } if (y.kind === KIND.sun && rnd() < d * 0.8) fx.add('puff', y.x + rnd(-0.4, 0.4), y.y + 0.2, y.z, { s: 0.04, grow: 0.1, life: 1.2, g: -0.7, vy: 0.3 }); } const tw = tg && tg !== y && !y.par ? clamp(wrap(Math.atan2(tg.x - y.x, tg.z - y.z)), -0.8, 0.8) : y.kind === KIND.sun ? 0.12 : 0; y.yaw = damp(y.yaw, tw, 5, d); if (y.gold && rnd() < d * 3) fx.add('star', y.x + rnd(-0.4, 0.4), y.y + rnd(0.3, 0.8), y.z + 0.3, { s: 0.07, life: 0.7, g: -0.5, col: 0xffe26a, spin: 3 }); }
    else if (y.st === 'wall') { if (y.sl) { y.sl += d; y.y -= d * (0.55 + 0.4 * Math.sin(y.sl * 14)); y.roll = 0.12 * Math.sin(y.sl * 11); if (rnd() < d * 14) fx.add('white', y.x + rnd(-0.12, 0.12), y.y + 0.5, y.z + 0.1, { s: 0.05, vy: -0.25, g: 0, life: 1.5 }); if (y.y < 0.62) { y.st = 'x'; y.roll = 0; y.done(); } } }
    else if (y.st === 'spoon') { y.c.hz = y.c.hz ?? y.c.z + 0.9; y.c.z = damp(y.c.z, y.c.hz, 4, d); y.c.y = damp(y.c.y, CY + 0.1, 6, d); y.c.ax = 9 * Math.sin(G.rt * 26) * ss(0.7, 1.1, y.t); y.x = y.c.x; y.z = y.c.z; y.y = y.c.y + 0.12; y.gy = y.y - 0.02; y.sk = damp(y.sk, 0.55, 6, d); } }
  // めんどりの大ジャンプ
  if (hen.tw) { const w = hen.tw; w.t += d; const u = clamp(w.t / w.T); hen.x = mix(w.x, w.tx, u); hen.z = mix(w.z, w.tz, u); hen.base = Math.max(0, mix(w.b0, w.b1, u) + 1.6 * 4 * u * (1 - u)); hen.y = hen.base; hen.vy = 0; if (u >= 1) { hen.tw = null; hen.base = w.b1; w.f(); } }
  if (G.phase === 'warm' && hen.base === 0.42 && !hen.tw) hen.base = 0.42;
  // 草をよける
  let pi = 0; const pv = U.push.value; for (const c of carr) pv[pi++].set(c.x, c.z + 0.3, 1.2, 0.7); if (hen) pv[pi++].set(hen.x, hen.z, 0.95, 1); pv[pi++].set(sheep.x, sheep.z, 1.1, 1); for (const e of eggs) if ((e.st === 'rest' || e.st === 'fall') && pi < 6) pv[pi++].set(e.x, e.z, 0.7, 1); for (; pi < 7; pi++) pv[pi].z = 0; pv[7].w = damp(pv[7].w, 0, 3, dt);
  hen.step(d, F); sheep.step(d, F); chicks.step(d, F, E3, G.rt, G); if (chicks.L.length && rnd() < d * 0.25 * Math.min(4, chicks.L.length) && !G.dance) snd.play('chirp', Math.floor(rnd(7)), 0.035); if (rnd() < d * 0.05 && !cE) snd.play('cluck', 2);
  for (const y of yolks.L) if (y.par) y.par.headTop((y.parent = y.parent || new Matrix4())); const hid = yolks.L.filter((y) => y.st === 'hide'); const Ls = yolks.L; if (hid.length) yolks.L = Ls.filter((y) => y.st !== 'hide'); yolks.draw(d, F, E3, G.rt); yolks.L = Ls;
  // スプーン
  for (let i = fade.length - 1; i >= 0; i--) { const f = fade[i]; f.t += dt; f.c.s = damp(f.c.s, 0, 14, dt); f.c.y -= dt * 0.8; f.c.z += dt * 2; if (f.t > 0.45) fade.splice(i, 1); } spoons.forEach((m) => (m.visible = false)); for (const c of [...carr, ...holds, ...fade.map((f) => f.c)]) { const m = spoons[c.si]; if (m.visible) continue; m.visible = c.s > 0.02; m.position.set(c.x, c.y, c.z); m.rotation.set(clamp(c.az * 0.012, -0.3, 0.3), 0.22 - clamp(c.vx * 0.012, -0.2, 0.2), clamp(-c.ax * 0.012, -0.3, 0.3)); m.scale.setScalar(ease.back(clamp(c.s)) * 0.98); }
  // 巣のくぼみ＝あと何個か
  { const n = CAP(), used = new Set(eggs.filter((e) => e.st === 'nest').map((e) => e.slot)), on = G.phase === 'play' && G.dance < 1; cups.material.uniforms.k.value = damp(cups.material.uniforms.k.value, cE ? 0.55 + 0.45 * Math.sin(G.rt * 5) : 0, 8, dt); for (let i = 0; i < 7; i++) { const [x, z] = slot(Math.min(i, n - 1)), want = on && i < n && !used.has(i); if (want && cupS[i] < 0.01) { cupS[i] = 0.01; G.cq = Math.max(G.cq || 0, G.rt) + 0.13; const at = G.cq; cupS['w' + i] = at; after(at - G.rt, () => snd.play('flower', i)); } cupS[i] = want ? (G.rt < cupS['w' + i] ? 0.01 : damp(cupS[i], 1, 9, dt)) : damp(cupS[i], 0, 18, dt); if (!want && cupS[i] < 0.02) cupS[i] = 0; const pu = cE ? 0.03 * Math.sin(G.rt * 5 - i) : 0; Q.setFromEuler(E.set(0, 0, 0.12 * Math.sin(i * 2.4))); cups.setMatrixAt(i, M.compose(P.set(x, 0.19 + EB * (0.6 + 0.4 * cupS[i]), z), Q, S.setScalar(cupS[i] < 0.02 ? 0 : cupS[i] * 0.95 + pu))); } cups.instanceMatrix.needsUpdate = true; }
  E3.end(); F.end(); flowers.step(d); balloons(d); flags.step(dt, G.rt); fx.step(d, cam); for (const f of W.tick) f(dt, G.rt); light(1 - Math.exp(-dt * 0.7)); if (rb) { rb.material.opacity = damp(rb.material.opacity, rb.t && G.day % 4 !== 3 ? 0.72 : 0, 1.2, dt); rb.visible = rb.material.opacity > 0.01; }
  if (rnd() < dt * 1.1) fx.add('petal', rnd(3.5, 8), rnd(3, 4), rnd(-3, 0), { s: 0.07, vx: -0.7, vy: -0.3, g: 0.35, drag: 0.4, life: 7, col: 0xffb7cd, floor: 1 }); if (cur.st > 0.5 && rnd() < dt * 4) fx.add('star', rnd(-7, 7), rnd(0.4, 1.8), rnd(-3, 4), { s: 0.045, vy: 0.25, vx: rnd(-0.4, 0.4), g: 0, life: 2.6, col: 0xe8ff9a, spin: 1 });
  camera(dt); hint(dt); snd.tick(dt); if (sv && (sv += dt) > 1.6) store();
}
function size() { const w = innerWidth, h = innerHeight; cam.aspect = w / h; camB.d = 19 * Math.max(1, 1.43 / cam.aspect); cam.updateProjectionMatrix(); R.setPixelRatio(DPR); R.setSize(w, h, false); }
addEventListener('resize', size); size();
el.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (G.rt > 5) { store(); setTimeout(() => location.reload(), 500); } }); // 描画を取り上げられたら、続きから開き直す

// ── はじまり：最初のたまご3つはもうある
W.keep = () => { for (const y of yolks.L) if (y.st === 'home' && !y.par && !y.fl && y.kind !== KIND.sun && y.kind !== KIND.hero) W.flatten(y.x, y.z, 0.95 * y.r, 1); };
load(); { const n = Math.min(3, 3); for (let i = 0; i < n; i++) { const [x, z] = bedSlot(i); newEgg({ type: G.round ? nextType() : [3, 0, 2][i], slot: i, x, z, y: ground(x, z) + 0.14 + EB }); } } light(1);
let last = 0, ft = 16, slowN = 0; const manual = QS.has('manual');
function frame(now) { if (!manual) requestAnimationFrame(frame); const raw = now - last; last = now; const dt = clamp(raw / 1000, 0.001, 0.05); step(dt); if (!G.skip) R.render(scene, cam); ft = mix(ft, Math.min(raw, 100), 0.05); if (ft > 21.5 && DPR > 1.2 && ++slowN > 50) { slowN = -30; DPR = Math.max(1.2, DPR - (ft > 30 ? 0.5 : 0.25)); size(); if (DPR < 1.5 && sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.set(1024, 1024); sun.shadow.map && sun.shadow.map.dispose(); sun.shadow.map = null; } } else if (ft < 19) slowN = Math.max(0, slowN - 1); }
// 使う材質をぜんぶ先に用意しておく（割れた瞬間に止まらないように）
function warmUp() { rainbow(0); const L = []; scene.traverse((o) => { if (!o.isMesh) return; L.push([o, o.visible, o.count]); o.visible = true; if (o.isInstancedMesh) o.count = Math.max(1, o.count); }); R.render(scene, cam); for (const [o, v, n] of L) { o.visible = v; if (o.isInstancedMesh) o.count = n; } }
camera(0.016);
const go = () => { warmUp(); if (manual) { step(0.016); R.render(scene, cam); } else requestAnimationFrame((t) => { last = t - 16; frame(t); }); requestAnimationFrame(() => document.body.classList.add('on')); G.live = 1; if (window.__game) window.__game.ready = true; };
window.__game = { ready: false, state: () => ({ phase: G.phase, round: G.round, need: CAP(), nest: G.count, placed: G.placed, broken: G.broken, hatched: G.hatched, caught: G.caught, bounced: G.saved, chicks: chicks.L.length, balloons: bal.length, pops: G.pops || 0, yolks: yolks.L.map((y) => Object.keys(KIND)[y.kind] + ':' + y.st), flags: flags.got.slice(), flowers: flowers.L.length, eggs: eggs.map((e) => [e.st, e.type, +e.x.toFixed(2), +e.y.toFixed(2), +e.z.toFixed(2)]), last: G.last, style: G.style, dance: +G.dance.toFixed(1), t: +G.rt.toFixed(2), ts: +G.ts.toFixed(2), dpr: DPR }), step: (n = 1, dt = 1 / 60) => { for (let i = 0; i < n; i++) step(dt); }, render: () => R.render(scene, cam), screen: toScreen, info: () => ({ ...R.info.render, geo: R.info.memory.geometries, prog: R.info.programs.length }), scene, G, eggs, hen, sheep, chicks, yolks, flags, snd, spots: { POND, SLAB, PEAK, NEST, BED, TREE, COOP } };
if (manual || !R.extensions.has('KHR_parallel_shader_compile')) go(); else { rainbow(0); let once = 0; const f = () => once++ || go(); setTimeout(f, 6000); R.compileAsync(scene, cam).then(f, f); }
