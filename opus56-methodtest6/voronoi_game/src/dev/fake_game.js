// 仮のゲーム：本物と同じ窓口（window.__game）だけを持つ箱の場面。道具（tools/*.mjs）が正しく動くかを試すためのもの
// わざと壊す：?bug=count|nan|dup|bounds|path|unknown|small|stuck|escape|error|text|frozen|lostbird|url
import * as THREE from 'three';
import { rng } from '../core/rng.js';
import { oklch } from '../gfx/color.js';

const bug = new URLSearchParams(location.search).get('bug') || '';
const canvas = document.querySelector('canvas') || document.body.appendChild(document.createElement('canvas'));
const R = { S: 0.34, M: 0.6, L: 0.95, G: 2 }, HP = { S: 1, M: 2, L: 2, G: 4 };
const gl = new THREE.WebGLRenderer({ canvas, antialias: true }); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.06, 260); cam.rotation.order = 'YXZ';
const fit = () => { gl.setPixelRatio(devicePixelRatio); gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }; fit(); addEventListener('resize', fit);
const col = (L, C, H) => new THREE.Color().setRGB(...oklch(L, C, H).map((v) => Math.sqrt(v)));
const mats = { ground: [0.74, 0.05, 75], rock: [0.62, 0.05, 60], tile: [0.6, 0.06, 40], 'window-glass': [0.7, 0.17, 330], 'gate-door': [0.55, 0.04, 285], bird: [0.93, 0.02, 90], gem: [0.6, 0.2, 320], shard: [0.68, 0.06, 60] };
for (const k in mats) mats[k] = new THREE.MeshBasicMaterial({ color: col(...mats[k]) });
const box = new THREE.BoxGeometry(1, 1, 1), pathX = (z) => 0.8 * Math.sin(z * 0.5), errors = [];
let scene, S, loop = 0, birds = 1, paused = false, fps = 0, yaw = 0, pitch = -0.08, pos = { x: 0, z: 8.2 }, goal = null, lastTap = null, clock = 0, turned = -9;

const mesh = (type, x, y, z, sx, sy = sx, sz = sx) => { const m = new THREE.Mesh(box, mats[type] || mats.tile); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.userData.sem = type; scene.add(m); return m; };
function goStage(n) {
  const r = rng(100 + n * 7 + loop * 31); scene = new THREE.Scene(); scene.background = col(0.86, 0.045, 240);
  S = { n, t: 0, rocks: [], shards: [], gems: [], timers: [], tiles: { placed: 0, total: 48 }, set: 0, total: 9, chain: { best: 0, now: 0 }, gateOpen: false, birds: [], nextId: 0 };
  mesh('ground', 0, -0.05, 0, 24, 0.1, 24);
  S.tileMesh = new THREE.InstancedMesh(box, mats.tile, 48); S.tileMesh.userData.sem = 'tile'; scene.add(S.tileMesh);
  S.paneMesh = new THREE.InstancedMesh(box, mats['window-glass'], 9); S.paneMesh.userData.sem = 'window-glass'; scene.add(S.paneMesh); placeSlots();
  mesh('gate-door', 0, 1.4, -9.5, 2.6, 2.8, 0.4);
  for (let i = 0; i < 8; i++) { const s = i % 2 ? -1 : 1, z = 5 - i * 1.6; addRock(s * r.range(2.2, 4.5) + pathX(z), z, r.pick(['S', 'M', 'L']), i % 3 === 1); }
  if (n === 2) addRock(3.6, -7, 'G', false);
  if (bug === 'path') addRock(pathX(1), 1, 'M', false);
  if (bug === 'small') S.tiny = mesh('flower', 2, 0.02, 14, 0.04);
  for (let i = 0; i < birds; i++) S.birds.push(mesh('bird', -1.2 + i * 0.6, 0.3, 3.4 - i * 0.3, 0.45));
  pos = { x: 0, z: 8.2 }; yaw = 0; pitch = -0.08; goal = null; place();
}
const M4 = new THREE.Matrix4();
function placeSlots() {
  for (let i = 0; i < 48; i++) { const z = 6.4 - ((i >> 1) / 23) * 14.8, on = i < S.tiles.placed; M4.makeScale(0.5, on ? 0.05 : 0.01, 0.55); M4.setPosition(pathX(z) + (i % 2 ? 0.28 : -0.28), 0.01, z); S.tileMesh.setMatrixAt(i, M4); }
  for (let i = 0; i < 9; i++) { M4.makeScale(0.5, 0.5, i < S.set ? 0.2 : 0.05); M4.setPosition((i % 3) * 0.6 - 0.6, 1 + ((i / 3) | 0) * 0.6, -9.25); S.paneMesh.setMatrixAt(i, M4); }
  S.tileMesh.instanceMatrix.needsUpdate = S.paneMesh.instanceMatrix.needsUpdate = true;
}
function addRock(x, z, size, egg) { const r = R[size], k = { id: S.nextId++, size, x, y: r * 0.8, z, r, hp: HP[size], state: 'intact', egg }; k.mesh = mesh('rock', x, k.y, z, r * 1.6); k.mesh.userData.sem = null; S.rocks.push(k); return k; }
const after = (dt, f) => S.timers.push({ at: S.t + dt, f });
function hit(k) {
  if (k.state === 'open') return; k.hp--; k.state = 'cracked'; if (lastTap && !lastTap.tHit) lastTap.tHit = performance.now();
  if (bug === 'error' && S.rocks.filter((q) => q.state === 'open').length === 2) errors.push('わざと出したエラー');
  if (k.hp <= 0) open(k);
}
function open(k) {
  if (k.state === 'open') return; k.state = 'open'; scene.remove(k.mesh); S.chain.now++; S.chain.best = Math.max(S.chain.best, S.chain.now); after(2.5, () => { S.chain.now = 0; });
  const n = { S: 6, M: 10, L: 16, G: 30 }[k.size];
  for (let i = 0; i < n; i++) { const a = i * 2.4, m = mesh('shard', k.x + Math.cos(a) * k.r, 0.06, k.z + Math.sin(a) * k.r, 0.12); S.shards.push(m); after(1.2 + i * 0.05, () => { scene.remove(m); S.shards.splice(S.shards.indexOf(m), 1); if (bug !== 'stuck' && S.tiles.placed < 48) { S.tiles.placed++; placeSlots(); } }); }
  const g = mesh('gem', k.x, 0.2, k.z, 0.16); g.userData.fly = false; S.gems.push(g);
  after(2, () => { g.userData.fly = true; }); after(3, () => { scene.remove(g); S.gems.splice(S.gems.indexOf(g), 1); if (bug !== 'stuck') S.set = Math.min(9, S.set + 1); placeSlots(); if (S.set >= 9 && S.tiles.placed >= 40) S.gateOpen = true; });
  if (k.egg) after(0.8, () => { const q = S.rocks.filter((o) => o.state !== 'open').sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z))[0]; if (q) { q.hp = 1; hit(q); } });
  if (bug === 'escape') S.rocks[0].x = 30;
  if (S.rocks.every((o) => o.state === 'open') && !S.gateOpen) after(1.5, () => { for (let i = 0; i < 3; i++) addRock(-3 + i * 3 || 3.2, -3 + i, 'M', false); });
}
function place() { cam.position.set(pos.x, 1.55, pos.z); cam.rotation.set(pitch, yaw, 0); cam.updateMatrixWorld(true); }
function tick(dt) {
  S.t += dt; clock += dt;
  if (goal) { const dx = goal.x - pos.x, dz = goal.z - pos.z, d = Math.hypot(dx, dz), s = Math.min(d, 2.4 * dt); if (d < 0.05) goal = null; else { pos.x += (dx / d) * s; pos.z += (dz / d) * s; } }
  if (bug !== 'frozen') scene.background.setRGB(0.7 + 0.1 * Math.sin(S.t), 0.78, 0.88); if (bug !== 'frozen') S.birds.forEach((b, i) => { b.position.y = 0.3 + 0.3 * Math.abs(Math.sin(S.t * 3 + i)); });
  for (const q of S.timers.filter((q) => q.at <= S.t)) { S.timers.splice(S.timers.indexOf(q), 1); q.f(); if (q.stop) return; }
  // 4秒なぞらなければ、次の岩（ひらいた門）の方へゆっくり向きなおる。見失って行き詰まらないため
  if (clock - turned > 4) { const q = S.gateOpen ? { x: 0, z: -9.5 } : S.rocks.filter((k) => k.state !== 'open').sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z))[0]; if (q) { const w = Math.atan2(pos.x - q.x, pos.z - q.z), d = Math.atan2(Math.sin(w - yaw), Math.cos(w - yaw)); yaw += d * Math.min(1, dt * 1.2); pitch += (-0.12 - pitch) * Math.min(1, dt * 1.2); } }
  if (bug === 'nan' && S.t > 20) pos.x = NaN;
  if (S.pass && S.t > S.pass) { birds = bug === 'lostbird' ? 0 : birds + 1; if (S.n === 2) { loop++; goStage(0); } else goStage(S.n + 1); }
  place();
}
const ray = new THREE.Raycaster(), v3 = new THREE.Vector3();
function onTap(x, y) {
  lastTap = { t0: performance.now(), tHit: 0, tShown: 0, fractureMs: 1 };
  ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), cam);
  const near = S.rocks.filter((k) => k.state !== 'open' && ray.ray.distanceToPoint(v3.set(k.x, k.y, k.z)) < k.r * 1.25).sort((a, b) => Math.hypot(a.x - pos.x, a.z - pos.z) - Math.hypot(b.x - pos.x, b.z - pos.z))[0];
  if (near) { after(0.1, () => hit(near)); return; }
  if (S.gateOpen && !S.pass && ray.ray.distanceToPoint(v3.set(0, 1.4, -9.5)) < 1.6) { S.pass = S.t + 1.5; return; }
  const p = ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3()); if (p) { const d = Math.hypot(p.x, p.z), k = d > 9.5 ? 9.5 / d : 1; goal = { x: p.x * k, z: p.z * k }; }
}
const ptr = new Map();
canvas.style.touchAction = 'none';
canvas.addEventListener('pointerdown', (e) => ptr.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, far: 0 }));
canvas.addEventListener('pointermove', (e) => { const p = ptr.get(e.pointerId); if (!p) return; p.far = Math.max(p.far, Math.hypot(e.clientX - p.x0, e.clientY - p.y0)); if (p.far > 14) { turned = clock; yaw += (e.clientX - p.x) * 0.004; pitch = Math.max(-0.8, Math.min(0.4, pitch + (e.clientY - p.y) * 0.003)); place(); } p.x = e.clientX; p.y = e.clientY; });
canvas.addEventListener('pointerup', (e) => { const p = ptr.get(e.pointerId); ptr.delete(e.pointerId); if (p && p.far <= 14) onTap(e.clientX, e.clientY); });
canvas.addEventListener('pointercancel', (e) => ptr.delete(e.pointerId));
const fire = (type, x, y, id = 90) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y, bubbles: true, pointerType: 'touch' }));
const render = () => { gl.render(scene, cam); if (lastTap && lastTap.tHit && !lastTap.tShown) lastTap.tShown = performance.now(); };
const item = (id, type, x, y, z, hx, hy, hz, o = {}) => ({ id, type, position: [x, y, z], bounds: [[x - hx, y - hy, z - hz], [x + hx, y + hy, z + hz]], movable: false, interact: 'none', collision: 'none', ...o });
function semantics() {
  const a = [item('ground', 'ground', 0, -0.05, 0, 12, 0.05, 12, { collision: 'ground' }), item('gate', 'gate-door', 0, 1.4, -9.5, 1.3, 1.4, 0.2, { interact: 'tap', collision: 'solid' })], m = new THREE.Matrix4(), e = m.elements;
  for (const [q, type] of [[S.tileMesh, 'tile'], [S.paneMesh, 'window-glass']]) for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, m); a.push(item(`${type}-${i}`, type, e[12], e[13], e[14], e[0] / 2, e[5] / 2, e[10] / 2)); }
  for (const k of S.rocks) if (k.state !== 'open') a.push(item(`rock-${k.id}`, 'rock', k.x, k.y, k.z, k.r, k.r, k.r, { interact: 'tap', collision: 'solid' }));
  const list = (type, l, o) => l.forEach((b) => { const p = b.position, h = b.scale.x / 2; a.push(item(`${type}-${b.id}`, type, p.x, p.y, p.z, h, h, h, o)); });
  list('bird', S.birds, { movable: true, interact: 'none' }); list('gem', S.gems, { movable: true, interact: 'tap' }); list('shard', S.shards, { movable: true, collision: 'solid' });
  if (bug === 'small') list('flower', [S.tiny], { interact: 'tap' });
  if (bug === 'count') a.splice(a.findIndex((q) => q.type === 'tile'), 1);
  if (bug === 'dup') a[3].id = a[2].id; if (bug === 'bounds') a[4].bounds.reverse(); if (bug === 'unknown') a[1].type = 'mystery';
  return a;
}
function sceneCount() { const n = {}; scene.traverse((o) => { const k = o.userData.sem; if (k) n[k] = (n[k] || 0) + (o.isInstancedMesh ? o.count : 1); }); const r = S.rocks.filter((k) => k.mesh.parent).length; if (r) n.rock = r; if (bug === 'unknown') { n.mystery = n['gate-door']; delete n['gate-door']; } return n; }
window.__game = {
  ready: false, errors,
  state: () => ({ stage: S.n, loop, t: clock, rocks: S.rocks.map(({ mesh, ...k }) => k), tiles: { ...S.tiles }, gems: { set: S.set, total: S.total, loose: S.gems.filter((g) => !g.userData.fly).length, inFlight: S.gems.filter((g) => g.userData.fly).length }, birds, chain: { ...S.chain }, gateOpen: S.gateOpen, bodies: S.shards.length, camera: { x: pos.x, y: 1.55, z: pos.z, yaw, pitch }, fps, lastTap: lastTap && { ...lastTap }, errors: [...errors] }),
  tap: (x, y) => { fire('pointerdown', x, y); fire('pointerup', x, y); },
  drag: (x0, y0, x1, y1) => { fire('pointerdown', x0, y0); for (let i = 1; i <= 8; i++) fire('pointermove', x0 + ((x1 - x0) * i) / 8, y0 + ((y1 - y0) * i) / 8); fire('pointerup', x1, y1); },
  tapRock: (id) => { const k = S.rocks.find((q) => q.id === id); if (k) after(0.1, () => hit(k)); }, tapGem: () => {}, tapGate: () => { if (S.gateOpen && !S.pass) S.pass = S.t + 1.5; },
  goStage, step: (dt, n = 1) => { for (let i = 0; i < n; i++) tick(dt); }, render, pause: (b) => { paused = b; },
  project: (x, y, z) => { v3.set(x, y, z).project(cam); return [((v3.x + 1) / 2) * innerWidth, ((1 - v3.y) / 2) * innerHeight, v3.z < 1 && Math.abs(v3.x) < 1 && Math.abs(v3.y) < 1]; },
  semantics, sceneCount,
};
if (bug === 'text') document.body.append(Object.assign(document.createElement('div'), { textContent: 'スタート' }));
if (bug === 'url') fetch('https://example.invalid/a.json').catch(() => {});
goStage(0);
let last = performance.now();
(function loopf(now) { requestAnimationFrame(loopf); const dt = Math.min(0.05, Math.max(0, (now - last) / 1000 || 0)); last = now || last; if (paused) return; if (dt) fps = fps * 0.9 + 0.1 / dt; tick(dt); render(); })(last);
window.__game.ready = true; window.__done = true;
