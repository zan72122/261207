// play.js — 遊びの流れ、指の入力、手元の道具棚と残骸トレイ、カメラ、表示
(function () {
'use strict';
const S = window.STAGE, M = window.SMASH, K = window.KILN, A = window.SOUND;
const V3 = THREE.Vector3, Q = THREE.Quaternion;
const canvas = document.getElementById('play');
S.init(canvas);
M.init(S.scene);
const scene = S.scene, camera = S.camera, renderer = S.renderer;

const game = window.GAME = {
  phase: 'INTRO', stage: 0, results: [], toolsLeft: [], selected: null, held: null,
  broken: 0, total: 0, clock: 0, combo: 0, chainLog: [], comboT: 0, slowT: 0, endState: null, stageState: null, settleT: 0, firstUse: false, history: []
};

// ------------------------------------------------------------ 手元（カメラに付いた道具台と残骸トレイ）
const dock = new THREE.Group(); camera.add(dock); dock.position.set(0, 0, -1);
const plankMat = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(K.woodCanvas(512, 64, '#6a4327', '#2b170b', 5)), roughness: 0.55 });
plankMat.map.colorSpace = THREE.SRGBColorSpace;
const plank = new THREE.Mesh(new THREE.BoxGeometry(1, 0.016, 0.08), plankMat);
dock.add(plank);
const tray = new THREE.Group(); dock.add(tray);
const feltMat = new THREE.MeshStandardMaterial({ color: '#23302d', roughness: 0.95 });
const trayBoard = new THREE.Mesh(new THREE.BoxGeometry(0.355, 0.008, 0.1), feltMat); tray.add(trayBoard);
const trayRim = new THREE.Mesh(S.boxes([[0, 0.004, -0.053, 0.37, 0.014, 0.008], [0, 0.004, 0.053, 0.37, 0.014, 0.008], [-0.181, 0.004, 0, 0.008, 0.014, 0.114], [0.181, 0.004, 0, 0.008, 0.014, 0.114]]), plankMat);
tray.add(trayRim);
const slotMat = new THREE.MeshStandardMaterial({ color: '#1a2421', roughness: 1 });
const SLOTS = 33;
for (let i = 0; i < SLOTS; i++) {
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.0115, 20), slotMat);
  s.rotation.x = -Math.PI / 2; s.position.copy(slotPos(i)); s.position.y = 0.0045; tray.add(s);
}
function slotPos(i) { const col = i % 11, row = (i / 11) | 0; return new V3(-0.15 + col * 0.03, 0.004, -0.03 + row * 0.03); }
tray.rotation.x = 0.55; tray.scale.setScalar(0.8);
const selRing = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.004, 8, 40), new THREE.MeshBasicMaterial({ color: '#ffe08a', transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
selRing.rotation.x = Math.PI / 2; selRing.visible = false; dock.add(selRing);
let dockTools = [];
const dockScale = { iron: 0.34, bowl: 0.3, wave: 0.36, bat: 0.27 };
let halfH = 0.36, halfW = 0.52;

function layoutDock() {
  halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  halfW = halfH * camera.aspect;
  plank.scale.x = halfW * 2 * 0.98;
  plank.position.set(0, -halfH + 0.026, -0.03);
  tray.position.set(halfW - 0.165, -halfH + 0.05, -0.035);
  let x = -halfW + 0.07;
  for (const d of dockTools) {
    const w = d.type === 'bat' ? 0.13 : 0.08;
    const top = -halfH + 0.034;
    if (d.type === 'bat') { d.mesh.position.set(x + w * 0.4, top + 0.004, -0.03); d.mesh.rotation.set(0, 0, -1.0); }
    else d.mesh.position.set(x + w * 0.35, top + S.TOOL[d.type].r * dockScale[d.type] + 0.002, -0.03);
    d.home = d.mesh.position.clone();
    x += w;
  }
}
function buildDock(stage) {
  for (const d of dockTools) dock.remove(d.mesh);
  dockTools = [];
  for (const type of S.TOOLSETS[stage]) {
    const m = S.makeTool(type);
    m.scale.setScalar(dockScale[type]);
    m.traverse(function (o) { o.castShadow = false; o.receiveShadow = false; });
    dock.add(m);
    dockTools.push({ type: type, mesh: m, used: false });
  }
  game.selected = null;
  layoutDock();
}
function toolsLeft() { let n = 0; for (const d of dockTools) if (!d.used) n++; return n; }
function takeDock(d) { d.used = true; d.mesh.visible = false; if (game.selected === d) { game.selected = null; } }
function nextOfType(type) { for (const d of dockTools) if (!d.used && d.type === type) return d; return null; }

// ------------------------------------------------------------ 残骸の飛行
const flights = [];
let remnants = [];
function sendRemnant(ev) {
  const it = ev.item;
  const g = K.remnantGeometry(it.prof, K.CLASS[it.cls].segs, it.vFoot, it.fns);
  g.computeBoundingBox();
  const bb = g.boundingBox, rad = Math.max(bb.max.x, -bb.min.x, bb.max.z, -bb.min.z);
  const m = new THREE.Mesh(g, S.glaze);
  m.position.copy(ev.footPos); m.quaternion.copy(ev.footQ);
  scene.add(m);
  const slot = remnants.length + flights.length;
  flights.push({ mesh: m, from: ev.footPos.clone(), q0: ev.footQ.clone(), t: 0, slot: slot, scale: 0.0125 / rad, dur: 0.95 + Math.random() * 0.2, delay: 0.25 });
}
function stepFlights(dt) {
  for (let k = flights.length - 1; k >= 0; k--) {
    const f = flights[k];
    f.delay -= dt; if (f.delay > 0) continue;
    f.t += dt / f.dur;
    const sp = slotPos(Math.min(SLOTS - 1, f.slot));
    const target = tray.localToWorld(sp.clone());
    const tq = tray.getWorldQuaternion(new Q());
    const e = f.t < 1 ? 1 - Math.pow(1 - f.t, 3) : 1;
    const p = new V3().lerpVectors(f.from, target, e);
    p.y += Math.sin(Math.min(1, f.t) * Math.PI) * 0.5;
    f.mesh.position.copy(p);
    f.mesh.quaternion.slerpQuaternions(f.q0, tq, e);
    f.mesh.scale.setScalar(1 + (f.scale - 1) * e);
    if (f.t >= 1) {
      tray.attach(f.mesh);
      f.mesh.position.copy(sp); f.mesh.quaternion.identity(); f.mesh.scale.setScalar(f.scale);
      remnants.push(f.mesh);
      flights.splice(k, 1);
      A.click();
    }
  }
}

// ------------------------------------------------------------ 連鎖を見せる線
const linePool = [];
for (let i = 0; i < 24; i++) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(39), 3));
  const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthTest: false }));
  l.renderOrder = 5; l.frustumCulled = false; l.visible = false; scene.add(l); linePool.push({ line: l, t: 0 });
}
let lineCursor = 0;
function chainLine(a, b) {
  const L = linePool[lineCursor]; lineCursor = (lineCursor + 1) % linePool.length;
  const arr = L.line.geometry.attributes.position.array;
  const lift = 0.12 + a.distanceTo(b) * 0.25;
  for (let k = 0; k <= 12; k++) {
    const f = k / 12;
    arr[k * 3] = a.x + (b.x - a.x) * f; arr[k * 3 + 1] = a.y + (b.y - a.y) * f + Math.sin(f * Math.PI) * lift; arr[k * 3 + 2] = a.z + (b.z - a.z) * f + 0.05;
  }
  L.line.geometry.attributes.position.needsUpdate = true;
  L.t = 0.8; L.line.visible = true;
}
function stepLines(dt) { for (const L of linePool) if (L.t > 0) { L.t -= dt; L.line.material.opacity = Math.max(0, L.t / 0.8); if (L.t <= 0) L.line.visible = false; } }

// 紙吹雪
const confN = 260;
const confMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.03, 0.045), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), confN);
confMesh.frustumCulled = false; confMesh.visible = false; scene.add(confMesh);
const conf = []; const confCols = ['#f3c34a', '#e8536b', '#5bc0eb', '#9bd16c', '#ffffff', '#c58df2'];
for (let i = 0; i < confN; i++) { conf.push({ p: new V3(), v: new V3(), r: new V3(), w: new V3(), on: false }); confMesh.setColorAt(i, new THREE.Color(confCols[i % confCols.length])); }
function confetti(center, n, spread) {
  let c = 0;
  for (let i = 0; i < confN && c < n; i++) {
    const f = conf[i]; if (f.on) continue;
    f.on = true; c++;
    f.p.set(center.x + (Math.random() - 0.5) * spread, center.y + Math.random() * 0.6, center.z + (Math.random() - 0.5) * 0.8);
    f.v.set((Math.random() - 0.5) * 1.2, 1 + Math.random() * 2, (Math.random() - 0.2) * 1.2);
    f.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); f.w.set(Math.random() * 8, Math.random() * 8, Math.random() * 8);
  }
  confMesh.visible = true;
}
const dummy = new THREE.Object3D();
function stepConfetti(dt) {
  if (!confMesh.visible) return;
  let any = false;
  for (let i = 0; i < confN; i++) {
    const f = conf[i];
    if (f.on) {
      any = true;
      f.v.y -= 2.2 * dt; f.v.multiplyScalar(1 - 1.6 * dt); f.v.y = Math.max(f.v.y, -0.7);
      f.p.addScaledVector(f.v, dt); f.p.x += Math.sin(M.time * 3 + i) * 0.003;
      f.r.addScaledVector(f.w, dt);
      if (f.p.y < 0.01) { f.p.y = 0.01; f.v.set(0, 0, 0); f.w.set(0, 0, 0); f.r.x = -Math.PI / 2; }
    }
    dummy.position.copy(f.on ? f.p : new V3(0, -5, 0)); dummy.rotation.set(f.r.x, f.r.y, f.r.z); dummy.updateMatrix();
    confMesh.setMatrixAt(i, dummy.matrix);
  }
  confMesh.instanceMatrix.needsUpdate = true;
  confMesh.instanceColor.needsUpdate = true;
  if (!any) confMesh.visible = false;
}

// ------------------------------------------------------------ カメラ
const cam = { target: new V3(0, 1.2, 0), dist: 9, yaw: 0, pitch: 0.25, yawOff: 0, pitchOff: 0, shake: 0, pos: new V3(0, 3, 9), look: new V3(0, 1, 0), move: null };
function stationView(i) { const st = S.STATIONS[i]; return { target: new V3(st.target[0], st.target[1], st.target[2]), dist: st.dist, pitch: st.pitch }; }
function overview() { return { target: new V3(0, 0.95, 0.9), dist: 9.2, pitch: 0.2 }; }
function moveCamera(view, dur) {
  cam.move = { from: { target: cam.target.clone(), dist: cam.dist, pitch: cam.pitch, yawOff: cam.yawOff, pitchOff: cam.pitchOff }, to: view, t: 0, dur: dur };
}
function stepCamera(dt) {
  if (cam.move) {
    const m = cam.move;
    m.t += dt / m.dur;
    const e = m.t >= 1 ? 1 : m.t * m.t * (3 - 2 * m.t);
    cam.target.lerpVectors(m.from.target, m.to.target, e);
    cam.dist = m.from.dist + (m.to.dist - m.from.dist) * e;
    cam.pitch = m.from.pitch + (m.to.pitch - m.from.pitch) * e;
    cam.yawOff = m.from.yawOff * (1 - e); cam.pitchOff = m.from.pitchOff * (1 - e);
    if (m.t >= 1) cam.move = null;
  }
  const yaw = cam.yaw + cam.yawOff, pitch = cam.pitch + cam.pitchOff;
  const want = new V3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(cam.dist).add(cam.target);
  cam.pos.lerp(want, 1 - Math.exp(-dt * 10));
  cam.look.lerp(cam.target, 1 - Math.exp(-dt * 10));
  cam.shake *= Math.exp(-dt * 7);
  camera.position.copy(cam.pos);
  if (cam.shake > 0.0005) camera.position.add(new V3((Math.random() - 0.5), (Math.random() - 0.5), (Math.random() - 0.5)).multiplyScalar(cam.shake));
  camera.lookAt(cam.look);
  // 主光源は今の棚を照らす
  S.key.position.set(cam.target.x - 1.7, 3.9, 3.4);
  S.key.target.position.set(cam.target.x, 0.7, 0.3);
}

// ------------------------------------------------------------ 表示（文字なしの記号）
const hud = document.getElementById('hud');
const el = function (id) { return document.getElementById(id); };
const ICON = {
  next: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="rgba(255,248,235,0.92)"/><path d="M24 16 L44 32 L24 48" fill="none" stroke="#6a3b1f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  retry: '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="rgba(255,248,235,0.92)"/><path d="M45 25 A15 15 0 1 0 47 37" fill="none" stroke="#6a3b1f" stroke-width="6" stroke-linecap="round"/><path d="M38 14 L48 25 L35 29 Z" fill="#6a3b1f"/></svg>'
};
el('next').innerHTML = ICON.next; el('retry').innerHTML = ICON.retry;
function showButtons(next, retry) {
  el('next').style.display = next ? 'block' : 'none';
  el('retry').style.display = retry ? 'block' : 'none';
}
function updateHud() {
  el('count').textContent = game.broken + ' / ' + game.total;
  const pips = el('pips').children;
  for (let i = 0; i < 3; i++) {
    const r = game.results[i];
    pips[i].className = 'pip' + (i === game.stage && (game.phase === 'PLAY') ? ' now' : '') + (r === 'STAGE_CLEAR' ? ' clear' : r === 'STAGE_LEFT' ? ' left' : '');
  }
  el('pilebar').style.height = Math.min(100, M.pile.peak / 0.35 * 100).toFixed(1) + '%';
}
function badge(x, y, n) {
  const b = document.createElement('div'); b.className = 'badge';
  b.innerHTML = '<svg viewBox="0 0 40 24"><path d="M3 12 a6 6 0 0 1 6-6 h7 a6 6 0 0 1 0 12 h-7 a6 6 0 0 1 -6 -6z M18 12 a6 6 0 0 1 6-6 h7 a6 6 0 0 1 0 12 h-7 a6 6 0 0 1 -6-6z" fill="none" stroke="#fff" stroke-width="3"/></svg><b>×' + n + '</b>';
  b.style.left = x + 'px'; b.style.top = y + 'px';
  hud.appendChild(b);
  setTimeout(function () { b.remove(); }, 1100);
}
function toScreen(p) {
  const v = p.clone().project(camera);
  return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, z: v.z };
}

// ------------------------------------------------------------ 入力
const ray = new THREE.Raycaster();
const ptr = { id: null, mode: null, x: 0, y: 0, sx: 0, sy: 0, t0: 0, cand: null, moved: 0, lastX: 0, lastY: 0 };
function ndc(x, y) { return new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1); }
function rayPlaneZ(x, y, z) {
  ray.setFromCamera(ndc(x, y), camera);
  const o = ray.ray.origin, d = ray.ray.direction;
  if (Math.abs(d.z) < 1e-4) return null;
  const t = (z - o.z) / d.z; if (t < 0) return null;
  return o.clone().addScaledVector(d, t);
}
function rayPlaneY(x, y, h) {
  ray.setFromCamera(ndc(x, y), camera);
  const o = ray.ray.origin, d = ray.ray.direction;
  if (d.y > -0.02) return o.clone().addScaledVector(new V3(d.x, 0, d.z).normalize(), 3.5).setY(h);
  const t = (h - o.y) / d.y;
  return o.clone().addScaledVector(d, t);
}
function dockPick(x, y) {
  let best = null, bd = 1e9;
  for (const d of dockTools) {
    if (d.used) continue;
    const p = toScreen(d.mesh.getWorldPosition(new V3()));
    const dist = Math.hypot(p.x - x, p.y - y);
    if (dist < bd) { bd = dist; best = d; }
  }
  return bd < Math.max(56, innerHeight * 0.075) ? best : null;
}
function dockTop() { return toScreen(new V3(0, -halfH + 0.09, -1).applyMatrix4(camera.matrixWorld)).y; }
function heldTarget(t) {
  const st = S.STATIONS[game.stage], sh = S.shelves[game.stage];
  let p;
  if (t.type === 'bowl') {
    p = rayPlaneY(ptr.x, ptr.y, t.r);
    p.y = t.r + M.pileHeight(p.x, p.z);
    p.z = Math.max(sh.depth + t.r, Math.min(3.2, p.z));
  } else {
    p = rayPlaneZ(ptr.x, ptr.y, sh.holdZ) || t.p.clone();
    p.y = Math.max(t.r + M.pileHeight(p.x, sh.holdZ), Math.min(2.4, p.y));
  }
  p.x = Math.max(st.x - 1.7, Math.min(st.x + 1.7, p.x));
  return p;
}
function itemAt(x, y) {
  ray.setFromCamera(ndc(x, y), camera);
  const meshes = [];
  for (const it of M.items) if (it.station === game.stage && it.state !== 'BROKEN') meshes.push(it.mesh);
  const h = ray.intersectObjects(meshes, false)[0];
  if (!h) return null;
  for (const it of M.items) if (it.mesh === h.object) return { item: it, point: h.point };
  return null;
}

canvas.addEventListener('pointerdown', function (e) {
  e.preventDefault();
  A.unlock();
  if (ptr.id !== null) return;
  ptr.id = e.pointerId; ptr.x = ptr.sx = ptr.lastX = e.clientX; ptr.y = ptr.sy = ptr.lastY = e.clientY; ptr.t0 = game.clock; ptr.moved = 0;
  ptr.mode = 'pending'; ptr.cand = null;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
  if (game.phase === 'INTRO') { startGame(); ptr.mode = 'none'; return; }
  if (game.phase === 'PLAY') {
    ptr.cand = dockPick(e.clientX, e.clientY);
    if (!ptr.cand && game.selected) { ptr.mode = 'aim'; showCharge(true); }
  }
});
canvas.addEventListener('pointermove', function (e) {
  if (e.pointerId !== ptr.id) return;
  e.preventDefault();
  const dx = e.clientX - ptr.lastX, dy = e.clientY - ptr.lastY;
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.lastX = e.clientX; ptr.lastY = e.clientY;
  ptr.moved = Math.max(ptr.moved, Math.hypot(ptr.x - ptr.sx, ptr.y - ptr.sy));
  if (ptr.mode === 'pending' && ptr.moved > 10) {
    if (ptr.cand && game.phase === 'PLAY') startHold(ptr.cand);
    else ptr.mode = 'orbit';
  }
  if (ptr.mode === 'aim' && ptr.moved > 16) { ptr.mode = 'orbit'; showCharge(false); }
  if (ptr.mode === 'orbit') {
    cam.yawOff = Math.max(-0.75, Math.min(0.75, cam.yawOff - dx * 0.0042));
    cam.pitchOff = Math.max(-0.1, Math.min(0.5, cam.pitchOff + dy * 0.003));
  }
});
function endPointer(e) {
  if (e.pointerId !== ptr.id) return;
  e.preventDefault();
  const dur = game.clock - ptr.t0;
  if (ptr.mode === 'hold') releaseHold();
  else if (ptr.mode === 'pending' && game.phase === 'PLAY') {
    if (ptr.cand) { game.selected = game.selected === ptr.cand ? null : ptr.cand; A.click(); }
    else { const hit = itemAt(ptr.x, ptr.y); if (hit) M.poke(hit.item); }
  } else if (ptr.mode === 'aim') { showCharge(false); aimLaunch(ptr.x, ptr.y, dur); }
  ptr.id = null; ptr.mode = null;
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
document.addEventListener('gesturestart', function (e) { e.preventDefault(); });

function showCharge(on) { el('charge').style.display = on ? 'block' : 'none'; }

function startHold(d) {
  const p0 = d.mesh.getWorldPosition(new V3());
  takeDock(d);
  const mesh = S.makeTool(d.type);
  const t = M.spawnTool(d.type, mesh, p0);
  t.hits = 0; t.from = d;
  game.held = t; ptr.mode = 'hold';
  game.firstUse = true;
  game.history.push({ t: +M.time.toFixed(3), act: 'hold', tool: d.type });
}
function releaseHold() {
  const t = game.held; game.held = null;
  if (!t) return;
  // 手元に戻した（何にも当てていない）なら道具を返す
  const hitsNow = M.log.filter(function (r) { return r.t >= t.bornT; }).length;
  if (ptr.y > dockTop() && hitsNow === 0 && t.type !== 'wave') {
    scene.remove(t.mesh); M.tools.splice(M.tools.indexOf(t), 1);
    t.from.used = false; t.from.mesh.visible = true;
    return;
  }
  if (t.type === 'wave') {
    const r = M.burst(t.p.clone(), t.charge, game.stage);
    scene.remove(t.mesh); M.tools.splice(M.tools.indexOf(t), 1);
    A.boom(t.charge); cam.shake = 0.03 + 0.05 * t.charge;
    game.history.push({ t: +M.time.toFixed(3), act: 'burst', charge: +t.charge.toFixed(3), shelf: r.shelf });
    return;
  }
  const v = t.vel.clone();
  if (v.length() > 9) v.setLength(9);
  if (t.type === 'bowl') v.y = 0;
  else v.z -= 0.35 * Math.hypot(v.x, v.y);
  M.release(t, v);
  if (v.length() > 2) A.whoosh(v.length());
  game.history.push({ t: +M.time.toFixed(3), act: 'release', tool: t.type, v: [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)] });
}
function aimLaunch(x, y, dur) {
  const d = game.selected;
  if (!d || d.used) return;
  const power = Math.max(0, Math.min(1, dur / 1.0));
  const sh = S.shelves[game.stage];
  const hit = itemAt(x, y);
  let T = hit ? hit.point.clone() : rayPlaneZ(x, y, sh.holdZ - 0.1);
  if (!T) return;
  T.x = Math.max(sh.st.x - 1.7, Math.min(sh.st.x + 1.7, T.x));
  const p0 = d.mesh.getWorldPosition(new V3());
  takeDock(d);
  game.firstUse = true;
  if (d.type === 'wave') {
    const r = M.burst(T, power, game.stage);
    A.boom(power); cam.shake = 0.03 + 0.05 * power;
    game.history.push({ t: +M.time.toFixed(3), act: 'tapBurst', charge: +power.toFixed(3), shelf: r.shelf });
    return;
  }
  const t = M.spawnTool(d.type, S.makeTool(d.type), p0);
  t.held = false; t.free = true;
  if (d.type === 'bowl') {
    t.p.set(T.x + (cam.pos.x - T.x) * 0.3, t.r, Math.min(3.0, sh.depth + 1.8));
    const to = new V3(T.x, t.r, sh.depth).sub(t.p).normalize();
    t.v.copy(to.multiplyScalar(1.2 + 5.4 * power));
  } else {
    const s = 2.2 + 4.8 * power, dist = T.distanceTo(p0), tau = Math.max(0.12, dist / s);
    t.v.copy(T).sub(p0).divideScalar(tau); t.v.y += 0.5 * 9.8 * tau;
    if (d.type === 'bat') t.w.set(0, 0, -14);
  }
  A.whoosh(4);
  game.history.push({ t: +M.time.toFixed(3), act: 'tapLaunch', tool: d.type, power: +power.toFixed(3) });
}
// spawnTool の生まれた時刻（手元に戻す判定用）
const _spawn = M.spawnTool;
M.spawnTool = function (type, mesh, p) { const t = _spawn(type, mesh, p, game.stage); t.bornT = M.time; return t; };

// ------------------------------------------------------------ 遊びの流れ
function startGame() {
  el('title').classList.add('gone');
  game.phase = 'FLY';
  moveCamera(stationView(0), 2.2);
  beginStage(0);
}
function beginStage(i) {
  game.stage = i; game.phase = 'PLAY'; game.settleT = 0; game.stageState = null;
  buildDock(i);
  showButtons(false, false);
  if (!cam.move) moveCamera(stationView(i), 1.8);
  updateHud();
}
function finishStage(state) {
  game.phase = state === 'STAGE_CLEAR' ? 'CLEAR' : 'LEFT';
  game.results[game.stage] = state;
  game.stageState = state;
  game.history.push({ t: +M.time.toFixed(3), act: 'stage', stage: game.stage + 1, state: state, intact: M.intact(game.stage) });
  if (state === 'STAGE_CLEAR') { A.fanfare(true); confetti(new V3(S.STATIONS[game.stage].x, 1.6, 0.8), 70, 1.6); }
  else A.fanfare(false);
  selRing.visible = false;
  showButtons(true, state === 'STAGE_LEFT');
  updateHud();
}
function goNext() {
  A.click();
  if (game.phase !== 'CLEAR' && game.phase !== 'LEFT') return;
  if (game.stage < 2) { moveCamera(stationView(game.stage + 1), 2.0); beginStage(game.stage + 1); }
  else endGame();
}
function endGame() {
  const all = M.intact() === 0;
  game.endState = all ? 'END_ALL' : 'END_LEFT';
  game.phase = 'END';
  for (const d of dockTools) dock.remove(d.mesh);
  dockTools = [];
  moveCamera(overview(), 2.6);
  showButtons(false, true);
  game.history.push({ t: +M.time.toFixed(3), act: 'end', state: game.endState, intact: M.intact() });
  if (all) { A.fanfare(true); setTimeout(function () { confetti(new V3(0, 2.4, 1.2), 240, 11); }, 900); }
  updateHud();
}
function restart() {
  A.click();
  M.wipe();
  for (const it of M.items) {
    if (it.holder.parent) it.holder.parent.remove(it.holder);
    if (it.stand && it.stand.parent) it.stand.parent.remove(it.stand);
    it.mesh.geometry.dispose();
  }
  for (const r of remnants) { tray.remove(r); r.geometry.dispose(); }
  for (const f of flights) { scene.remove(f.mesh); f.mesh.geometry.dispose(); }
  remnants = []; flights.length = 0;
  for (const f of conf) f.on = false;
  const items = S.populate(2026);
  M.reset(items);
  game.results = []; game.endState = null; game.broken = 0; game.total = items.length; game.history = []; game.chainLog = []; game.combo = 0;
  S.paintSky(0); S._dawn = 0; S.setClock(11 * 60 + 58);
  moveCamera(stationView(0), 1.6);
  beginStage(0);
}
el('next').addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); A.unlock(); goNext(); });
el('retry').addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); A.unlock(); restart(); });
el('mute').addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); A.unlock(); A.setMuted(!A.muted); el('mute').classList.toggle('off', A.muted); });
el('reset').addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); A.unlock(); restart(); });

// ------------------------------------------------------------ 出来事の処理
function handleEvents() {
  const ev = M.events; M.events = [];
  for (const e of ev) {
    if (e.type === 'chain') game.chainLog.push({ t: +M.time.toFixed(3), ev: 'push', kind: e.kind, from: e.from ? e.from.id : 'shelf', to: e.to.id, toState: e.to.state });
    else if (e.type === 'shatter') game.chainLog.push({ t: +M.time.toFixed(3), ev: 'shatter', item: e.item.id, cause: e.cause, depth: e.depth, from: e.item.chainFrom === undefined ? null : e.item.chainFrom });
    else if (e.type === 'tip' || e.type === 'fall') game.chainLog.push({ t: +M.time.toFixed(3), ev: e.type, item: e.item.id });
    if (e.type === 'shatter') {
      game.broken++;
      sendRemnant(e);
      const size = e.item.cls === 'b' ? 2 : e.item.cls === 'm' ? 1 : 0;
      A.shatter(size, e.energy);
      cam.shake = Math.min(0.06, cam.shake + 0.008 + size * 0.01 + e.energy * 0.003);
      if (e.energy > 3 || e.depth > 0) game.slowT = Math.max(game.slowT, 0.06);
      if (e.depth > 0) {
        game.combo = game.comboT > 0 ? game.combo + 1 : 1; game.comboT = 1.3;
        const s = toScreen(e.pos);
        if (s.z < 1) badge(s.x, s.y, game.combo + 1);
      }
    } else if (e.type === 'hit') {
      if (e.outcome === 'CRACKED') A.crack();
      else if (e.outcome === 'NUDGED') A.bonk(e.item.cls === 'b');
      if (e.outcome !== 'SHATTERED') M.emitDust(e.point, 6, 0.3, [1, 1, 1], 0.2, 0.4);
    } else if (e.type === 'chain' && e.kind !== 'topple' && e.kind !== 'rock') {
      const from = e.from ? (e.from.state === 'BROKEN' && e.from.lastCenter ? e.from.lastCenter.clone() : e.from.e0.clone().lerp(e.from.e1, 0.5)) : new V3(e.to.shelf.st.x, 1.9, e.to.shelf.depth);
      chainLine(from, e.to.e0.clone().lerp(e.to.e1, 0.5));
    } else if (e.type === 'tink') A.tink(e.v);
    else if (e.type === 'shelf') {
      if (e.outcome === 'SHELF_STILL') { A.wood(2); cam.shake += 0.01; }
      else { A.thud(0.3); cam.shake += 0.03; }
    } else if (e.type === 'thud') A.thud(0.1);
    else if (e.type === 'crash') { A.crash(); cam.shake = 0.12; game.slowT = 0.1; }
    else if (e.type === 'toolLand') A.wood(e.v);
    else if (e.type === 'toolWood') A.wood(e.v);
    else if (e.type === 'poke') A.bonk(false);
  }
}

// ------------------------------------------------------------ 毎フレーム
let lastT = performance.now(), manual = false, fpsAcc = 0, fpsN = 0, dprStep = 0;
function update(dt) {
  const realDt = dt;
  game.clock += dt;
  if (game.slowT > 0) { game.slowT -= dt; dt *= 0.3; }
  if (game.comboT > 0) game.comboT -= dt;
  const st = game.stage;
  // 持っている道具は指に実時間でついてくる（ヒットストップ中も）
  if (game.held) M.moveHeld(game.held, heldTarget(game.held), realDt, st, S.shelves[st]);
  M.step(dt);
  handleEvents();
  stepFlights(dt); stepLines(dt); stepConfetti(dt);
  stepCamera(dt);
  // 段階の判定
  if (game.phase === 'PLAY') {
    const intact = M.intact(st), busy = M.busy(st);
    if (intact === 0) { game.settleT += dt; if (game.settleT > (busy ? 2.2 : 0.7)) finishStage('STAGE_CLEAR'); }
    else if (toolsLeft() === 0 && !game.held && !busy) { game.settleT += dt; if (game.settleT > 0.8) finishStage('STAGE_LEFT'); }
    else game.settleT = 0;
  }
  // 部屋の明るさ＝割れた割合
  const relief = game.total ? game.broken / game.total : 0;
  const dawn = game.endState === 'END_ALL' ? 1 : 0;
  S.hemi.intensity = 0.62 + 0.3 * relief + 0.3 * dawn;
  S.key.intensity = 2.5 + 0.6 * relief;
  S.key.color.setHSL(0.08, 0.55 + 0.25 * relief, 0.82);
  if (game.endState === 'END_ALL' && (S._dawn || 0) < 1) { S._dawn = Math.min(1, (S._dawn || 0) + dt * 0.4); S.paintSky(S._dawn); S.setClock(11 * 60 + 58 + 2 * S._dawn); }
  // 選択中の道具の輪
  if (game.selected && !game.selected.used && game.phase === 'PLAY') {
    selRing.visible = true; selRing.position.copy(game.selected.home); selRing.position.y = -halfH + 0.036;
    selRing.scale.setScalar(1 + Math.sin(M.time * 6) * 0.08);
  } else selRing.visible = false;
  // ためている間の輪
  if (ptr.mode === 'aim') {
    const c = Math.min(1, (game.clock - ptr.t0) / 1.0);
    const ch = el('charge'); ch.style.left = ptr.x + 'px'; ch.style.top = ptr.y + 'px';
    ch.style.setProperty('--c', c.toFixed(3));
  }
  // ヒントの指
  const hint = el('hint');
  if (game.phase === 'PLAY' && !game.firstUse && dockTools.length) {
    const a = toScreen(dockTools[0].mesh.getWorldPosition(new V3()));
    const tgt = M.items.find(function (it) { return it.station === st && it.state !== 'BROKEN'; });
    if (tgt) {
      const b = toScreen(tgt.e1);
      const f = (M.time * 0.6) % 1, e = f < 0.7 ? f / 0.7 : 1;
      hint.style.display = 'block';
      hint.style.left = (a.x + (b.x - a.x) * e) + 'px'; hint.style.top = (a.y + (b.y - a.y) * e) + 'px';
      hint.style.opacity = f < 0.85 ? 0.9 : 0;
    }
  } else hint.style.display = 'none';
  updateHud();
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (!manual) update(dt);
  renderer.render(scene, camera);
  // 重い端末では解像度を下げる
  fpsAcc += dt; fpsN++;
  if (fpsAcc > 2) {
    const avg = fpsAcc / fpsN; fpsAcc = 0; fpsN = 0;
    if (!manual && avg > 0.024 && S.dpr > 1.0 && dprStep < 4) { S.dpr = Math.max(1, S.dpr - 0.25); dprStep++; renderer.setPixelRatio(S.dpr); }
  }
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = camera.aspect < 1.2 ? 50 : 40;
  camera.updateProjectionMatrix();
  layoutDock();
}
addEventListener('resize', resize);

// 起動
const items = S.populate(2026);
M.reset(items);
game.total = items.length;
cam.target.copy(overview().target); cam.dist = 8.6; cam.pitch = 0.24; cam.pos.set(0, 3, 8.6);
resize();
updateHud();
requestAnimationFrame(frame);

// 検証用（ゲームの判定には使わない）
window.__c231 = {
  game: game, M: M, S: S, cam: cam,
  manual: function (on) { manual = on; lastT = performance.now(); },
  advance: function (sec, step) { const h = step || 1 / 60; let n = Math.round(sec / h); while (n-- > 0) update(h); renderer.render(scene, camera); },
  ptr: function (type, x, y) {
    const ev = new PointerEvent('pointer' + type, { pointerId: 7, clientX: x, clientY: y, bubbles: true, cancelable: true, pointerType: 'touch', isPrimary: true });
    canvas.dispatchEvent(ev);
  },
  screenOf: function (p) { return toScreen(p); },
  dockScreen: function () { return dockTools.map(function (d) { const s = toScreen(d.mesh.getWorldPosition(new V3())); return { type: d.type, used: d.used, x: s.x, y: s.y }; }); },
  itemScreen: function (id) { const it = M.items[id]; return toScreen(new V3().addVectors(it.e0, it.e1).multiplyScalar(0.5)); },
  summary: function () {
    return { phase: game.phase, stage: game.stage + 1, broken: game.broken, total: game.total, intact: M.intact(), intactStage: M.intact(game.stage), toolsLeft: toolsLeft(), results: game.results.slice(), end: game.endState,
      remnants: remnants.length, flying: flights.length, pileShards: M.pileShards.n, pilePeak: +M.pile.peak.toFixed(4), pileCount: M.pile.count, activeShards: M.shards.length,
      shelf3: S.shelves[2].state, shelf3beta: +S.shelves[2].beta.toFixed(3), states: M.items.map(function (it) { return it.state[0] + (it.cracked ? '*' : ''); }).join('') };
  },
  goNext: goNext, restart: restart,
  jump: function (i) { el('title').classList.add('gone'); moveCamera(stationView(i), 0.05); beginStage(i); },
  info: function () { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geoms: renderer.info.memory.geometries, tex: renderer.info.memory.textures, dpr: S.dpr }; }
};
})();
