'use strict';
/* c249 けんじゃの たまごを そだてる — rules, input and animation.
   Chain: three same-coloured balls in one pan fuse into a heavy crystal (A)
   -> the beam angle follows the weight difference (B)
   -> while the beam is tilted the egg charge grows with the measured angle (C)
   -> a crystal on the other pan levels the beam and the charge leaves the egg as a stone on the shelf (D). */

const V3 = THREE.Vector3;
const STAGE_COLORS = [['r', 'b'], ['r', 'b', 'y'], ['r', 'b', 'y', 'g', 'p']];
const NEED = 2;                 // stones per stage
const T_FULL = [6.5, 7, 7];     // seconds of one-crystal tilt to fill the egg
const FEED = 0.3;               // charge a ball adds when given to the egg
const BUBBLE_W = 0.06;          // a loose ball is light; a crystal weighs 1
const SLIP = 0.26;              // rad: beyond this the egg slides off the cradle
const BAND_F = [0.2, 0.3, 0.4, 0.7, 0.8, 0.9];

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rand = mulberry32(249);           // logic only (initial trays, refills)
const vrand = Math.random;              // visual-only randomness
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ease = u => u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2;

const G = {
  stage: 0, phase: 'PLAY', outcome: null, time: 0, phaseT: 0,
  charge: 0, chargeShown: 0, growth: 0, tilted: false, tiltColor: null, tiltSide: 0, tiltTime: 0,
  stones: [], stageStones: 0, bands: [], pendingStone: null,
  sel: null, idle: 0, view: 'close', orbitYaw: 0, orbitPitch: 0,
  lastDrop: null, log: [], hint: null,
};
const balls = [];
const flyingStones = [];
const BAL = () => W.balances[G.stage];
function log(ev, data) { G.log.push(Object.assign({ t: +G.time.toFixed(3), ev, stage: G.stage }, data || {})); }

// ---------------------------------------------------------------- balls
W.scene.updateMatrixWorld(true);
W.balances.forEach(b => b.spots.forEach(s => { s.world = b.root.localToWorld(s.local.clone()); }));

function makeBall(color, b) {
  let ball = balls.find(o => o.state === 'GONE');
  if (!ball) {
    const mesh = new THREE.Mesh(W.ballGeo, W.BALL_MAT[color]);
    mesh.castShadow = true;
    W.scene.add(mesh);
    ball = { id: balls.length, mesh };
    balls.push(ball);
  }
  W.scene.attach(ball.mesh);
  Object.assign(ball, { color, b, r: b.sp.ballR, state: 'TRAY', spot: null, pan: null, slot: -1, fly: null, fuse: null, bob: vrand() * 6 });
  ball.mesh.material = W.BALL_MAT[color];
  ball.mesh.scale.setScalar(ball.r);
  ball.mesh.visible = true;
  return ball;
}
W.balances.forEach(b => {
  const cols = STAGE_COLORS[b.i], n = b.spots.length, list = [];
  for (let j = 0; j < n; j++) list.push(cols[j % cols.length]);
  for (let j = n - 1; j > 0; j--) { const k = Math.floor(rand() * (j + 1)); [list[j], list[k]] = [list[k], list[j]]; }
  b.spots.forEach((s, j) => { const ball = makeBall(list[j], b); ball.spot = s; s.ball = ball; ball.mesh.position.copy(s.world); });
});

function flyTo(ball, dest, dur, arc, onArrive) {
  W.scene.attach(ball.mesh);
  ball.fly = { from: ball.mesh.position.clone(), dest, t: 0, dur, arc, onArrive };
  ball.state = 'FLY';
}
function destVec(d) { return typeof d === 'function' ? d() : d; }

function trayCounts(b) {
  const c = {};
  STAGE_COLORS[b.i].forEach(k => c[k] = 0);
  b.spots.forEach(s => { if (s.ball && s.ball.state !== 'GONE') c[s.ball.color] = (c[s.ball.color] || 0) + 1; });
  return c;
}
function chooseRefill(b) {
  const counts = trayCounts(b), cols = STAGE_COLORS[b.i];
  for (const p of b.pans) {
    const inPan = p.slots.filter(Boolean);
    if (inPan.length) { const c = inPan[0].color; if (counts[c] < 3 - inPan.length) return c; }
  }
  let best = cols[0];
  cols.forEach(c => { if (counts[c] > counts[best]) best = c; });
  if (counts[best] < 3) return best;
  return cols[Math.floor(rand() * cols.length)];
}
function refill(b, spot, delay) {
  spot.pending = delay;
}
function spawnRefill(b, spot) {
  const ball = makeBall(chooseRefill(b), b);
  ball.mesh.position.copy(b.root.localToWorld(b.jarMouth.clone()));
  spot.ball = ball; ball.spot = spot;
  flyTo(ball, spot.world, 0.5, 0.6, () => { ball.state = 'TRAY'; ball.mesh.position.copy(spot.world); });
}
function sendHome(ball) {
  // back to a free tray spot, or into the jar when the tray is full
  const b = ball.b;
  const free = b.spots.find(s => !s.ball && s.pending == null);
  if (free) {
    free.ball = ball; ball.spot = free;
    flyTo(ball, free.world, 0.45, 0.6, () => { ball.state = 'TRAY'; ball.mesh.position.copy(free.world); });
  } else {
    ball.spot = null;
    flyTo(ball, b.root.localToWorld(b.jarMouth.clone()), 0.45, 0.6, () => { ball.state = 'GONE'; ball.mesh.visible = false; });
  }
}
function leaveTray(ball) {
  const s = ball.spot;
  if (s) { s.ball = null; ball.spot = null; refill(ball.b, s, 0.55); }
}

// ---------------------------------------------------------------- pans, crystals, weights
function panWeight(p) { return p.crystals.length + p.slots.filter(s => s && s.state === 'PAN').length * BUBBLE_W; }
function placeInPan(ball, pan) {
  const others = pan.slots.filter(Boolean);
  if (others.length && others[0].color !== ball.color) {
    others.forEach(o => { pan.slots[o.slot] = null; o.pan = null; o.slot = -1; sendHome(o); });
    log('swap', { pan: pan.side, color: ball.color });
  }
  const idx = pan.slots.indexOf(null);
  if (idx < 0) { sendHome(ball); return; }
  pan.slots[idx] = ball; ball.pan = pan; ball.slot = idx;
  flyTo(ball, () => pan.g.localToWorld(pan.slotLocal[idx].clone()), 0.42, 0.55, () => {
    ball.state = 'PAN'; pan.g.attach(ball.mesh); ball.mesh.position.copy(pan.slotLocal[idx]);
    sfx('place'); spark(ball.mesh.getWorldPosition(new V3()), W.PAL[ball.color], 5, 0.8);
    checkFuse(pan);
  });
}
function checkFuse(pan) {
  if (!pan.slots.every(s => s && s.state === 'PAN')) return;
  const c = pan.slots[0].color;
  if (!pan.slots.every(s => s.color === c)) return;
  const b = BAL(), s = b.sp.panR / 0.62;
  const mesh = new THREE.Mesh(W.crystalGeo, W.CRYSTAL_MAT[c]);
  mesh.castShadow = true;
  const k = pan.crystals.length;
  mesh.position.copy(pan.crystalLocal).add(new V3(0, k * 0.34 * s, 0));
  mesh.userData = { pop: 0, s };
  mesh.scale.setScalar(0.001);
  pan.g.add(mesh);
  pan.crystals.push({ color: c, mesh });
  pan.slots.forEach(o => { o.state = 'FUSE'; o.fuse = { t: 0, from: o.mesh.position.clone(), to: mesh.position.clone() }; });
  pan.slots = [null, null, null];
  log('fuse', { pan: pan.side, color: c, crystalsL: b.pans[0].crystals.length, crystalsR: b.pans[1].crystals.length });
  sfx('fuse');
  spark(pan.g.localToWorld(mesh.position.clone()), W.PAL[c], 22, 2.2);
}

function updateBalance(b, dt) {
  const D = panWeight(b.pans[0]) - panWeight(b.pans[1]);
  b.target = b.override != null ? b.override : clamp(D * b.sp.thetaU, -0.38, 0.38);
  const n = Math.ceil(dt / (1 / 120));
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    b.vel += (30 * (b.target - b.theta) - 6.5 * b.vel) * h;
    b.theta += b.vel * h;
  }
  b.beam.rotation.z = b.theta;
  const c = Math.cos(b.theta), s = Math.sin(b.theta);
  b.pans[0].g.position.set(-b.sp.arm * c, b.sp.H - b.sp.arm * s, 0);
  b.pans[1].g.position.set(b.sp.arm * c, b.sp.H + b.sp.arm * s, 0);
  b.pans.forEach(p => { p.g.rotation.z = clamp(-b.vel * 0.06, -0.12, 0.12); });
  const anyCrystal = b.pans[0].crystals.length + b.pans[1].crystals.length > 0;
  const lv = Math.abs(b.theta) < 0.03 && (anyCrystal || (b === BAL() && G.phase === 'LEVEL'));
  b.levelGem.material.emissiveIntensity += ((lv ? 2.2 : 0.25) - b.levelGem.material.emissiveIntensity) * Math.min(1, dt * 8);
  b.pans.forEach(p => p.crystals.forEach(cr => {
    const u = cr.mesh.userData;
    if (u.pop < 1) u.pop = Math.min(1, u.pop + dt * 3.2);
    const e = u.pop < 1 ? Math.sin(u.pop * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1;
    const sh = u.shrink != null ? u.shrink : 1;
    cr.mesh.scale.set(0.17 * u.s * e * sh, 0.27 * u.s * e * sh, 0.17 * u.s * e * sh);
    cr.mesh.rotation.y += dt * 0.8;
  }));
}

// ---------------------------------------------------------------- the egg on the cradle
function cradleLocal(b) { return new V3(0, b.cupY + 0.035 * b.sp.sc, 0); }
function eggScale() { return 1.18 + 0.085 * G.growth; }
function eggCenterWorld() { return W.eggRoot.localToWorld(new V3(0, W.EGG_H * eggScale() * 0.5, 0)); }
function seatEgg(b) {
  b.beam.add(W.eggRoot);
  W.eggRoot.position.copy(cradleLocal(b));
  W.eggRoot.rotation.set(0, 0, 0);
}
seatEgg(W.balances[0]);

// ---------------------------------------------------------------- input
const canvas = W.renderer.domElement;
const ptr = { id: null, x0: 0, y0: 0, x: 0, y: 0, t0: 0, mode: null, ball: null, moved: false, dragging: false, yaw0: 0, pitch0: 0 };
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2(), dragPlane = new THREE.Plane();

function toScreen(v) { const p = v.clone().project(W.camera); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight }; }
function panCenterWorld(p) { return p.g.localToWorld(new V3(0, -BAL().sp.hang + 0.08, 0)); }
function pickRadius() { return Math.max(44, innerHeight * 0.06); }
function pickBall(x, y) {
  let best = null, bd = pickRadius();
  balls.forEach(o => {
    if (o.b !== BAL() || (o.state !== 'TRAY' && o.state !== 'SEL')) return;
    const s = toScreen(o.mesh.getWorldPosition(new V3()));
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < bd) { bd = d; best = o; }
  });
  return best;
}
// The drop point decides where the ball goes: nearest of the two pans and the egg, each within its own radius.
function pickTarget(x, y) {
  const b = BAL();
  const L = toScreen(panCenterWorld(b.pans[0])), R = toScreen(panCenterWorld(b.pans[1])), E = toScreen(eggCenterWorld());
  const dL = Math.hypot(x - L.x, y - L.y), dR = Math.hypot(x - R.x, y - R.y), dE = Math.hypot(x - E.x, y - E.y);
  const rP = Math.max(80, 0.11 * innerHeight), rE = Math.max(64, 0.085 * innerHeight);
  let target = null;
  if (dE <= rE && dE < dL && dE < dR) target = 'EGG';
  else if (dL <= rP && dL <= dR) target = 'L';
  else if (dR <= rP) target = 'R';
  return { target, dL, dR, dE, rP, rE, L, R, E };
}
function pointerWorld(x, y) {
  const b = BAL();
  ndc.set(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, W.camera);
  const anchor = b.root.localToWorld(new V3(0, b.sp.H * 0.55, 1.0));
  dragPlane.setFromNormalAndCoplanarPoint(W.camera.getWorldDirection(new V3()).negate(), anchor);
  const out = new V3();
  return raycaster.ray.intersectPlane(dragPlane, out) ? out : anchor;
}

function dropAt(ball, x, y) {
  const pick = pickTarget(x, y);
  G.lastDrop = { x: Math.round(x), y: Math.round(y), target: pick.target, dL: +pick.dL.toFixed(1), dR: +pick.dR.toFixed(1), dE: +pick.dE.toFixed(1), rP: +pick.rP.toFixed(1), rE: +pick.rE.toFixed(1), charge: +G.charge.toFixed(3), theta: +BAL().theta.toFixed(3) };
  log('drop', Object.assign({ color: ball.color }, G.lastDrop));
  if (G.phase !== 'PLAY' || !pick.target) { returnToSpot(ball); return; }
  leaveTray(ball);
  if (pick.target === 'EGG') feedEgg(ball);
  else placeInPan(ball, BAL().pans[pick.target === 'L' ? 0 : 1]);
}
function returnToSpot(ball) {
  if (ball.spot) flyTo(ball, ball.spot.world, 0.3, 0.2, () => { ball.state = 'TRAY'; ball.mesh.position.copy(ball.spot.world); });
  else sendHome(ball);
}
function select(ball) {
  if (G.sel && G.sel !== ball) { const o = G.sel; G.sel = null; returnToSpot(o); }
  G.sel = ball; ball.state = 'SEL'; sfx('pick');
}
function deselect() { if (G.sel) { const o = G.sel; G.sel = null; returnToSpot(o); } }

canvas.addEventListener('pointerdown', e => {
  unlockAudio();
  if (ptr.id !== null) return;
  ptr.id = e.pointerId;
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  Object.assign(ptr, { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: performance.now(), moved: false, dragging: false, ball: null, mode: 'free', yaw0: G.orbitYaw, pitch0: G.orbitPitch });
  G.idle = 0; G.hint = null;
  if (G.phase === 'PLAY') {
    const b = pickBall(e.clientX, e.clientY);
    if (b) { ptr.mode = 'ball'; ptr.ball = b; }
  }
});
canvas.addEventListener('pointermove', e => {
  if (e.pointerId !== ptr.id) return;
  ptr.x = e.clientX; ptr.y = e.clientY;
  if (!ptr.moved && Math.hypot(ptr.x - ptr.x0, ptr.y - ptr.y0) > 12) ptr.moved = true;
  if (!ptr.moved) return;
  if (ptr.mode === 'ball' && G.phase === 'PLAY') {
    if (!ptr.dragging) {
      ptr.dragging = true;
      if (G.sel && G.sel !== ptr.ball) deselect();
      G.sel = null;
      ptr.ball.state = 'HELD'; ptr.ball.fly = null;
      W.scene.attach(ptr.ball.mesh);
      sfx('pick');
    }
  } else if (ptr.mode === 'free') {
    G.orbitYaw = clamp(ptr.yaw0 - (ptr.x - ptr.x0) * 0.0035, -0.7, 0.7);
    G.orbitPitch = clamp(ptr.pitch0 + (ptr.y - ptr.y0) * 0.0022, -0.12, 0.42);
  }
});
function endPointer(e, cancelled) {
  if (e.pointerId !== ptr.id) return;
  ptr.id = null;
  const x = e.clientX, y = e.clientY;
  if (ptr.mode === 'ball') {
    const ball = ptr.ball;
    if (ptr.dragging) {
      if (cancelled || G.phase !== 'PLAY') returnToSpot(ball);
      else dropAt(ball, x, y);
    } else if (!cancelled && G.phase === 'PLAY') {
      if (G.sel === ball) deselect(); else select(ball);
    }
  } else if (ptr.mode === 'free' && !ptr.moved && !cancelled) {
    if (G.sel && G.phase === 'PLAY') { const ball = G.sel; G.sel = null; dropAt(ball, x, y); }
    else if (G.phase === 'END') { G.view = G.view === 'wide' ? 'close' : 'wide'; }
  }
  ptr.mode = null; ptr.ball = null; ptr.dragging = false;
}
canvas.addEventListener('pointerup', e => { unlockAudio(); endPointer(e, false); });
canvas.addEventListener('pointercancel', e => endPointer(e, true));
canvas.addEventListener('lostpointercapture', e => endPointer(e, true));
canvas.addEventListener('contextmenu', e => e.preventDefault());
document.getElementById('again').addEventListener('click', () => location.reload());
const soundBtn = document.getElementById('sound');
soundBtn.addEventListener('click', () => { unlockAudio(); muted = !muted; soundBtn.classList.toggle('off', muted); });

// ---------------------------------------------------------------- egg feeding and the three endings
function feedEgg(ball) {
  flyTo(ball, eggCenterWorld, 0.4, 0.5, () => {
    ball.state = 'GONE'; ball.mesh.visible = false;
    if (G.phase !== 'PLAY') return;
    if (G.charge >= 1) { startPetrify(ball.color); return; }
    G.charge = Math.min(1, G.charge + FEED);
    log('feed', { color: ball.color, charge: +G.charge.toFixed(3) });
    sfx('feed'); spark(eggCenterWorld(), W.PAL[ball.color], 16, 1.6);
  });
}

function rules(dt) {
  const b = BAL(), L = b.pans[0], R = b.pans[1];
  const dc = L.crystals.length - R.crystals.length;
  if (Math.abs(b.target) > SLIP && Math.abs(b.theta) > SLIP) { startRoll(Math.sign(b.theta)); return; }
  if (dc !== 0) {
    if (!G.tilted) {
      G.tilted = true; G.tiltSide = Math.sign(dc); G.tiltColor = (dc > 0 ? L : R).crystals[0].color; G.tiltTime = 0;
      log('tilt', { side: G.tiltSide, color: G.tiltColor });
      sfx('tilt');
    }
    G.tiltTime += dt;
    const ang = Math.abs(b.theta);
    if (ang > 0.06 && G.charge < 1) {
      G.charge = Math.min(1, G.charge + dt * (ang / b.sp.thetaU) / T_FULL[G.stage]);
      if (G.charge >= 1) { log('full', {}); sfx('full'); }
    }
  } else if (L.crystals.length && R.crystals.length && Math.abs(b.theta) < 0.035) {
    startLevel();
  }
}

function stoneTier(C) { return C < 0.35 ? 0 : C < 1 ? 1 : 2; }
function startLevel() {
  const C = G.charge, tier = stoneTier(C), b = BAL();
  G.phase = 'LEVEL'; G.phaseT = 0; G.levelFired = false;
  G.pendingStone = { color: G.tiltColor || b.pans[0].crystals[0].color, C: +C.toFixed(3), tier, k: G.stones.length };
  log('level', { charge: +C.toFixed(3), tier, tiltTime: +G.tiltTime.toFixed(2) });
  sfx('level');
  G.selBefore = null; deselect();
}
function updateLevel(dt) {
  const b = BAL(), t = G.phaseT;
  const crys = b.pans.flatMap(p => p.crystals);
  crys.forEach(c => {
    c.mesh.userData.shrink = Math.max(0, 1 - t / 0.6);
    if (Math.random() < 0.6 && t < 0.6) sparkPath(c.mesh.getWorldPosition(new V3()), eggCenterWorld(), W.PAL[c.color], 0.55);
  });
  if (t >= 0.6 && !G.levelFired) {
    G.levelFired = true;
    b.pans.forEach(p => { p.crystals.forEach(c => p.g.remove(c.mesh)); p.crystals = []; });
    const ps = G.pendingStone;
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(W.PAL[ps.color]), flatShading: true });
    if (ps.tier === 0) { mat.color.lerp(new THREE.Color(0x9a948c), 0.45); mat.roughness = 0.75; mat.emissive = mat.color.clone(); mat.emissiveIntensity = 0.04; }
    else if (ps.tier === 1) { mat.roughness = 0.25; mat.metalness = 0.1; mat.emissive = new THREE.Color(W.PAL[ps.color]); mat.emissiveIntensity = 0.3; }
    else { mat.roughness = 0.15; mat.metalness = 0.2; mat.emissive = new THREE.Color(W.PAL[ps.color]); mat.emissiveIntensity = 0.7; }
    const mesh = new THREE.Mesh(W.makeStoneGeo(ps.k + 1), mat);
    const r = [0.13, 0.18, 0.25][ps.tier];
    mesh.scale.setScalar(r); mesh.castShadow = true;
    mesh.position.copy(W.eggRoot.localToWorld(new V3(0, W.EGG_H * eggScale() + 0.05, 0)));
    W.scene.add(mesh);
    const niche = W.niches[ps.k];
    const st = { mesh, from: mesh.position.clone(), to: niche.pos.clone().add(new V3(0, r * 0.95, 0)), t: 0, dur: 1.15, info: ps, niche, spin: new V3(vrand() - 0.5, vrand() - 0.5, vrand() - 0.5) };
    flyingStones.push(st);
    G.stones.push(Object.assign({ mesh }, ps));
    G.bands.push({ f: BAND_F[ps.k], w: 0.045, color: new THREE.Color(W.PAL[ps.color]).lerp(new THREE.Color(0xfff4de), ps.tier === 0 ? 0.45 : 0) });
    W.paintEgg(G.bands, false);
    G.growth += 0.5 + ps.C;
    G.charge = 0; G.tilted = false; G.tiltColor = null; G.tiltSide = 0;
    G.squash = 0;
    log('stone', { k: ps.k, color: ps.color, tier: ps.tier, C: ps.C, growth: +G.growth.toFixed(3) });
    sfx('stone');
    spark(eggCenterWorld(), W.PAL[ps.color], 28, 2.4);
  }
  if (t >= 1.95) {
    G.stageStones++;
    if (G.stageStones >= NEED) { if (G.stage === 2) startHatch(); else startTravel(); }
    else G.phase = 'PLAY';
  }
}
function updateStones(dt) {
  for (let i = flyingStones.length - 1; i >= 0; i--) {
    const s = flyingStones[i];
    s.t += dt;
    const u = Math.min(1, s.t / s.dur), e = ease(u);
    s.mesh.position.lerpVectors(s.from, s.to, e);
    s.mesh.position.y += Math.sin(Math.PI * u) * 1.6;
    s.mesh.rotation.x += s.spin.x * dt * 8; s.mesh.rotation.y += s.spin.y * dt * 8;
    if (u >= 1) {
      flyingStones.splice(i, 1);
      s.niche.rim.material.emissiveIntensity = [0.3, 0.9, 1.8][s.info.tier];
      spark(s.to, W.PAL[s.info.color], 14 + s.info.tier * 10, 1.4);
      sfx('land');
    }
  }
  G.stones.forEach((s, k) => { if (s.tier === 2 && Math.random() < 0.03) spark(s.mesh.position, 0xffffff, 1, 0.5); });
}

// travel to the next balance: the egg hops over the stepping stones, the sage walks along
function sageSpot(s) { const b = W.balances[s]; return b.root.localToWorld(new V3(-(b.sp.arm + 0.75), 0, 1.3)); }
function startTravel() {
  const from = BAL(), to = W.balances[G.stage + 1];
  G.phase = 'TRAVEL'; G.phaseT = 0;
  W.scene.attach(W.eggRoot);
  const pts = [W.eggRoot.position.clone()];
  pts.push(from.root.localToWorld(new V3(from.sp.arm * 0.62, 0, 0.95)));
  W.hopPaths[G.stage].forEach(p => pts.push(p.clone()));
  pts.push(to.root.localToWorld(new V3(-to.sp.arm * 0.62, 0, 0.95)));
  to.beam.updateMatrixWorld(true);
  pts.push(to.beam.localToWorld(cradleLocal(to)));
  G.hops = pts; G.hopDur = 0.46;
  G.travelFrom = sageSpot(G.stage); G.travelTo = sageSpot(G.stage + 1);
  G.travelTotal = (pts.length - 1) * G.hopDur + 0.5;
  log('travel', { from: G.stage, to: G.stage + 1 });
  G.orbitYaw *= 0.3; G.orbitPitch *= 0.3;
}
function updateTravel(dt) {
  const t = G.phaseT - 0.35;
  if (t > 0) {
    const n = G.hops.length - 1, i = Math.min(n - 1, Math.floor(t / G.hopDur)), u = Math.min(1, (t - i * G.hopDur) / G.hopDur);
    const a = G.hops[i], c = G.hops[i + 1];
    const p = a.clone().lerp(c, u);
    p.y += Math.sin(Math.PI * u) * (0.45 + Math.abs(c.y - a.y) * 0.4);
    W.eggRoot.position.copy(p);
    W.eggBody.rotation.z = Math.sin(u * Math.PI) * -0.35;
    if (u > 0.92 && G.lastHop !== i) { G.lastHop = i; sfx('hop'); spark(c, 0xfff4de, 4, 0.6); }
  }
  if (G.phaseT >= G.travelTotal + 0.35) {
    G.stage++; G.stageStones = 0; G.charge = 0; G.tilted = false; G.lastHop = -1;
    W.eggBody.rotation.z = 0;
    seatEgg(BAL());
    G.phase = 'PLAY'; G.idle = 0;
    log('arrive', { stage: G.stage });
  }
}

function startRoll(side) {
  const b = BAL();
  G.phase = 'SLIP'; G.phaseT = 0; G.rollSide = side;
  b.override = side * 0.36;
  G.charge = 0;
  deselect();
  W.scene.attach(W.eggRoot);
  const R = W.PLAT_R[b.i], P = b.root.position;
  const loc = (x, y, z) => b.root.localToWorld(new V3(x, y, z));
  const lowEnd = b.beam.localToWorld(new V3(-side * b.sp.arm * 0.55, b.sp.bw * 0.5 + 0.03, 0));
  const floorA = loc(-side * (b.sp.arm * 0.85), 0, 0.75);
  const edge = loc(-side * (R - 0.3), 0, 0.1);
  const gx = P.x - side * (R + 0.8), gz = P.z + 1.2;
  const ground = new V3(gx, W.groundHeight(gx, gz), gz);
  const bx = P.x - side * (R + 1.0), bz = W.STREAM_Z - 1.35;
  const bank = new V3(bx, W.groundHeight(bx, bz), bz);
  const water = new V3(P.x - side * (R + 1.15), -0.56, W.STREAM_Z);
  G.rollKeys = [
    { t: 0, p: W.eggRoot.position.clone() },
    { t: 0.75, p: lowEnd, mode: 'slide' },
    { t: 1.2, p: floorA, mode: 'fall' },
    { t: 2.0, p: edge, mode: 'roll' },
    { t: 2.45, p: ground, mode: 'fall' },
    { t: 3.3, p: bank, mode: 'roll' },
    { t: 3.75, p: water, mode: 'fall' },
  ];
  G.rollLast = W.eggRoot.position.clone();
  log('slip', { side, theta: +b.theta.toFixed(3), target: +b.target.toFixed(3) });
  sfx('slip');
}
function updateRoll(dt) {
  const t = G.phaseT, K = G.rollKeys;
  const last = K[K.length - 1];
  if (t < last.t) {
    let i = 0; while (i < K.length - 2 && t > K[i + 1].t) i++;
    const a = K[i], c = K[i + 1], u = clamp((t - a.t) / (c.t - a.t), 0, 1);
    const p = a.p.clone().lerp(c.p, c.mode === 'slide' ? u * u : u);
    if (c.mode === 'fall') { p.y = a.p.y + (c.p.y - a.p.y) * u * u + Math.sin(Math.PI * u) * 0.25; }
    if (c.mode === 'roll') p.y += Math.abs(Math.sin(u * Math.PI * 3)) * 0.06;
    W.eggRoot.position.copy(p);
  } else {
    if (!G.splashed) {
      G.splashed = true; sfx('splash');
      spark(last.p, 0xbfe6ff, 40, 2.6);
      G.ripple = 0;
      G.outcome = 'ROLLED'; G.phase = 'END'; G.view = 'close'; G.endT = 0;
      log('end', { outcome: 'ROLLED' });
    }
  }
  const d = W.eggRoot.position.clone().sub(G.rollLast);
  d.y = 0;
  const L = d.length();
  if (L > 1e-5) {
    const axis = new V3(d.z, 0, -d.x).normalize();
    W.eggRoot.rotateOnWorldAxis(axis, L / (W.EGG_R * eggScale()));
  }
  G.rollLast.copy(W.eggRoot.position);
}
function floatEgg(dt) {
  // the lost egg floats downstream, bobbing
  const p = W.eggRoot.position;
  p.x += dt * 0.45 * (G.endT < 30 ? 1 : 0);
  p.y = -0.6 + Math.sin(G.time * 2.1) * 0.035 + 0.05;
  W.eggRoot.rotation.x += (0.35 - W.eggRoot.rotation.x) * dt;
  W.eggRoot.rotation.z += (Math.PI / 2 - W.eggRoot.rotation.z) * dt * 0.8;
  if (G.ripple != null) {
    G.ripple += dt;
    const r = W.ripple; r.position.set(p.x, -0.57, W.STREAM_Z);
    const u = (G.ripple % 2.2) / 2.2;
    r.scale.setScalar(0.3 + u * 1.4); r.material.opacity = 0.6 * (1 - u);
  }
}

function startPetrify(color) {
  G.phase = 'PETRIFYING'; G.phaseT = 0; G.petrifyColor = color;
  log('petrify', { color, charge: +G.charge.toFixed(3) });
  sfx('petrify');
  deselect();
}
function updatePetrify(dt) {
  const t = G.phaseT;
  if (t < 0.5) { W.eggMat.emissive.setRGB(1, 1, 1); W.eggMat.emissiveIntensity = t / 0.5 * 1.2; }
  else if (!G.petrified) {
    G.petrified = true;
    W.paintEgg(G.bands, true);
    W.eggMat.roughness = 0.78;
    spark(eggCenterWorld(), 0xd8d2cb, 30, 1.8);
  } else { W.eggMat.emissiveIntensity = Math.max(0, W.eggMat.emissiveIntensity - dt * 1.5); }
  G.charge = 0;
  if (t >= 1.8 && !G.petrifyFly) {
    W.scene.attach(W.eggRoot);
    G.petrifyFly = { from: W.eggRoot.position.clone(), to: W.bigNiche.pos.clone().add(new V3(0, 0.02, 0)), q0: W.eggRoot.quaternion.clone() };
  }
  if (G.petrifyFly) {
    const u = clamp((t - 1.8) / 1.5, 0, 1), f = G.petrifyFly;
    W.eggRoot.position.lerpVectors(f.from, f.to, ease(u));
    W.eggRoot.position.y += Math.sin(Math.PI * u) * 1.4;
    W.eggRoot.quaternion.slerp(new THREE.Quaternion(), u);
    if (u >= 1 && G.phase !== 'END') {
      G.outcome = 'PETRIFIED'; G.phase = 'END'; G.view = 'close'; G.endT = 0;
      W.bigNiche.rim.material.emissiveIntensity = 0.6;
      sfx('land'); spark(f.to, 0xe8e2da, 20, 1.2);
      log('end', { outcome: 'PETRIFIED' });
    }
  }
}

function startHatch() {
  G.phase = 'HATCHING'; G.phaseT = 0;
  log('hatch', { growth: +G.growth.toFixed(3) });
}
function updateHatch(dt) {
  const t = G.phaseT;
  if (t < 1.4) {
    W.eggBody.rotation.z = Math.sin(t * 34) * 0.06 * (t / 1.4);
    if (Math.random() < 0.3) spark(eggCenterWorld(), 0xfff1a0, 1, 1);
  } else if (!G.capOff) {
    G.capOff = { t: 0, from: W.eggTop.getWorldPosition(new V3()) };
    W.eggBody.rotation.z = 0;
    W.scene.attach(W.eggTop);
    const b = BAL();
    G.capOff.to = b.root.localToWorld(new V3(1.0, W.EGG_H * eggScale() * 0.985, -0.75));
    G.capOff.q = W.eggTop.quaternion.clone();
    W.baby.g.visible = true;
    W.baby.g.position.copy(W.eggRoot.getWorldPosition(new V3()).add(new V3(0, W.EGG_H * eggScale() * 0.4, 0)));
    W.baby.g.scale.setScalar(0.001);
    sfx('hatch');
    spark(eggCenterWorld(), 0xffffff, 50, 2.8);
  }
  if (G.capOff) {
    const c = G.capOff; c.t += dt;
    const u = clamp(c.t / 0.9, 0, 1);
    W.eggTop.position.lerpVectors(c.from, c.to, u);
    W.eggTop.position.y += Math.sin(Math.PI * u) * 0.9;
    W.eggTop.rotation.set(-Math.PI * u, 0, -u * 0.25);
    const bu = clamp(c.t / 0.6, 0, 1);
    const sc = eggScale() * 0.95 * (bu < 1 ? Math.sin(bu * Math.PI * 0.7) / Math.sin(Math.PI * 0.7) : 1);
    W.baby.g.scale.setScalar(Math.max(0.001, sc));
    if (c.t > 0.7 && Math.random() < 0.5) spark(W.baby.g.position.clone().add(new V3((vrand() - 0.5) * 2, 1.5, (vrand() - 0.5))), W.PAL[W.COLOR_KEYS[Math.floor(vrand() * 5)]], 2, 1.2);
    if (c.t > 1.0 && !G.great) {
      // the baby's wand lifts one great rainbow stone up to the crown of the shelf
      const g = W.makeStoneGeo(11);
      const col = [], cc = new THREE.Color(), pc = g.attributes.position.count;
      for (let i = 0; i < pc; i += 3) { cc.setHex(W.PAL[W.COLOR_KEYS[(i / 3) % 5]]); for (let j = 0; j < 3; j++) col.push(cc.r, cc.g, cc.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.15, metalness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.25 }));
      m.scale.setScalar(0.34); m.castShadow = true;
      m.position.copy(W.baby.wand.getWorldPosition(new V3()));
      W.scene.add(m);
      G.great = { m, from: m.position.clone(), to: W.bigNiche.pos.clone().add(new V3(0, 0.33, 0)), t: 0 };
      sfx('stone');
    }
    if (G.great && G.great.t < 1.3) {
      const gs = G.great; gs.t += dt;
      const u = clamp(gs.t / 1.3, 0, 1);
      gs.m.position.lerpVectors(gs.from, gs.to, ease(u)); gs.m.position.y += Math.sin(Math.PI * u) * 1.2;
      gs.m.rotation.y += dt * 3;
      if (u >= 1) { W.bigNiche.rim.material.emissiveIntensity = 1.8; spark(gs.to, 0xffffff, 30, 1.6); sfx('land'); }
    }
    if (c.t > 2.4 && G.phase !== 'END') {
      G.outcome = 'HATCHED'; G.phase = 'END'; G.view = 'close'; G.endT = 0;
      log('end', { outcome: 'HATCHED' });
    }
  }
}

// ---------------------------------------------------------------- sparks
const sparks = [];
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new V3(), _c = new THREE.Color();
function spark(pos, color, n, speed) {
  for (let i = 0; i < n; i++) {
    if (sparks.length >= W.SPARK_N) sparks.shift();
    const v = new V3(vrand() - 0.5, vrand() * 0.9 + 0.2, vrand() - 0.5).normalize().multiplyScalar(speed * (0.4 + vrand() * 0.8));
    sparks.push({ p: pos.clone(), v, life: 0, max: 0.6 + vrand() * 0.6, color, size: 0.6 + vrand() * 0.8 });
  }
}
function sparkPath(a, b, color, dur) {
  if (sparks.length >= W.SPARK_N) sparks.shift();
  const mid = a.clone().lerp(b, 0.5); mid.y += 0.45 + vrand() * 0.2;
  sparks.push({ path: [a.clone(), mid, b.clone()], p: a.clone(), life: 0, max: dur, color, size: 0.9 });
}
function updateSparks(dt) {
  const mesh = W.sparkMesh;
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.life += dt;
    if (s.life >= s.max) { sparks.splice(i, 1); continue; }
    if (s.path) {
      const u = s.life / s.max, [a, m, b] = s.path;
      s.p.set(0, 0, 0).addScaledVector(a, (1 - u) * (1 - u)).addScaledVector(m, 2 * u * (1 - u)).addScaledVector(b, u * u);
    } else {
      s.v.y -= dt * 2.2; s.p.addScaledVector(s.v, dt); s.v.multiplyScalar(1 - dt * 1.2);
    }
  }
  for (let i = 0; i < W.SPARK_N; i++) {
    const s = sparks[i];
    if (!s) { _m.makeScale(0, 0, 0); mesh.setMatrixAt(i, _m); continue; }
    const k = s.size * Math.sin(Math.PI * Math.min(1, s.life / s.max)) * 1.2;
    _q.setFromAxisAngle(new V3(0, 1, 0), s.life * 6);
    _m.compose(s.p, _q, _s.set(k, k, k));
    mesh.setMatrixAt(i, _m);
    mesh.setColorAt(i, _c.setHex(s.color));
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

// ---------------------------------------------------------------- ball animation
function updateBalls(dt) {
  balls.forEach(o => {
    if (o.state === 'GONE') return;
    if (o.state === 'FLY') {
      const f = o.fly; f.t += dt;
      const u = Math.min(1, f.t / f.dur), d = destVec(f.dest);
      o.mesh.position.lerpVectors(f.from, d, ease(u));
      o.mesh.position.y += Math.sin(Math.PI * u) * f.arc;
      if (u >= 1) { o.fly = null; f.onArrive(); }
    } else if (o.state === 'TRAY') {
      if (o.spot) { o.mesh.position.copy(o.spot.world); o.mesh.position.y += Math.sin(G.time * 2 + o.bob) * 0.004; }
    } else if (o.state === 'SEL') {
      const target = o.spot.world.clone(); target.y += 0.34 + Math.sin(G.time * 5) * 0.04;
      o.mesh.position.lerp(target, Math.min(1, dt * 12));
    } else if (o.state === 'HELD') {
      const p = pointerWorld(ptr.x, ptr.y);
      o.mesh.position.lerp(p, Math.min(1, dt * 22));
    } else if (o.state === 'FUSE') {
      o.fuse.t += dt;
      const u = Math.min(1, o.fuse.t / 0.3);
      o.mesh.position.lerpVectors(o.fuse.from, o.fuse.to, u);
      o.mesh.scale.setScalar(o.r * (1 - u * 0.9));
      if (u >= 1) { o.state = 'GONE'; o.mesh.visible = false; W.scene.attach(o.mesh); }
    }
  });
  // refills
  W.balances.forEach(b => b.spots.forEach(s => {
    if (s.pending != null) { s.pending -= dt; if (s.pending <= 0) { s.pending = null; if (!s.ball) spawnRefill(b, s); } }
  }));
  // selection ring and target hints
  const sel = G.sel || (ptr.dragging ? ptr.ball : null);
  if (G.sel) {
    W.selRing.visible = true;
    W.selRing.position.copy(G.sel.mesh.position);
    W.selRing.rotation.set(Math.PI / 2, 0, G.time * 2);
    W.selRing.material.color.setHex(W.PAL[G.sel.color]);
  } else W.selRing.visible = false;
  const b = BAL();
  let hover = null;
  if (ptr.dragging && G.phase === 'PLAY') hover = pickTarget(ptr.x, ptr.y).target;
  b.pans.forEach((p, i) => {
    const want = sel && G.phase === 'PLAY' ? (hover === (i ? 'R' : 'L') ? 0.95 : 0.25 + 0.15 * Math.sin(G.time * 6)) : 0;
    p.glow.material.opacity += (want - p.glow.material.opacity) * Math.min(1, dt * 10);
    if (sel) p.glow.material.color.setHex(W.PAL[sel.color]).lerp(new THREE.Color(0xffffff), 0.5);
  });
  G.hoverEgg = hover === 'EGG';
}

// ---------------------------------------------------------------- egg, lamps, sage, hint hand
function updateEgg(dt) {
  G.chargeShown += (G.charge - G.chargeShown) * Math.min(1, dt * (G.charge < G.chargeShown ? 4 : 10));
  const C = G.chargeShown;
  const sc = eggScale() * (1 + 0.07 * C);
  G.squash = G.squash == null ? 1 : Math.min(1, G.squash + dt * 2.2);
  const sq = 1 - Math.sin(G.squash * Math.PI) * 0.16;
  W.eggBody.scale.set(sc / Math.sqrt(sq), sc * sq, sc / Math.sqrt(sq));
  const col = G.tiltColor ? new THREE.Color(W.PAL[G.tiltColor]) : new THREE.Color(0xfff1c0);
  if (G.phase === 'PLAY' || G.phase === 'LEVEL') {
    W.eggMat.emissive.copy(col);
    W.eggMat.emissiveIntensity = 0.06 + 0.4 * C + (G.hoverEgg ? 0.3 : 0);
    if (C >= 0.999 && G.phase === 'PLAY') W.eggBody.rotation.z = Math.sin(G.time * 28) * 0.045;
    else if (G.phase === 'PLAY') W.eggBody.rotation.z *= 0.8;
  } else if (G.phase !== 'PETRIFYING' && G.outcome !== 'PETRIFIED') {
    W.eggMat.emissiveIntensity *= Math.max(0, 1 - dt * 2);
  }
  const halo = W.halo.material;
  const hw = G.outcome === 'PETRIFIED' || G.phase === 'PETRIFYING' ? 0 : (0.05 + 0.3 * C) * (0.8 + 0.2 * Math.sin(G.time * 5));
  halo.opacity += (hw - halo.opacity) * Math.min(1, dt * 6);
  halo.color.copy(col);
  const b = BAL();
  const lit = Math.floor(C * 8 + 0.001);
  b.lamps.forEach((l, j) => {
    const on = j < lit;
    l.material.emissive.copy(col);
    l.material.emissiveIntensity += ((on ? (C >= 0.999 ? 1.3 + Math.sin(G.time * 10) * 0.6 : 1.4) : 0) - l.material.emissiveIntensity) * Math.min(1, dt * 10);
    l.material.color.setHex(on ? 0xffffff : 0x7a6f80);
  });
  // flowing light from the low crystal into the egg while tilted
  if (G.phase === 'PLAY' && G.tilted && Math.abs(b.theta) > 0.06) {
    G.flowAcc = (G.flowAcc || 0) + dt;
    while (G.flowAcc > 0.07) {
      G.flowAcc -= 0.07;
      const low = b.pans[b.theta > 0 ? 0 : 1];
      if (low.crystals.length) {
        const a = low.g.localToWorld(low.crystals[0].mesh.position.clone());
        sparkPath(a, eggCenterWorld(), W.PAL[low.crystals[0].color], 0.9);
      }
    }
  }
}

const POSES = {
  idle: { l: [0, -0.12], r: [-0.35, 0.18], head: [0, 0.25], lean: 0, finger: 0 },
  shh: { l: [-2.05, 0.5], r: [-0.3, 0.2], head: [0.05, 0.55], lean: -0.04, finger: 1 },
  eager: { l: [-1.45, 0.6], r: [-1.3, -0.45], head: [-0.15, 0.2], lean: 0.12, finger: 0 },
  cheer: { l: [-0.2, -2.6], r: [-0.2, 2.5], head: [-0.25, 0], lean: -0.05, finger: 0 },
  reach: { l: [-1.4, -0.2], r: [-1.4, 0.3], head: [0.3, 0.4], lean: 0.18, finger: 0 },
  sad: { l: [-0.2, -0.05], r: [-0.25, 0.05], head: [0.45, 0.1], lean: 0.08, finger: 0 },
  walk: { l: [0.3, -0.1], r: [-0.3, 0.15], head: [0, 0], lean: 0.05, finger: 0 },
};
function sagePose() {
  if (G.phase === 'TRAVEL') return 'walk';
  if (G.phase === 'LEVEL') return 'cheer';
  if (G.phase === 'HATCHING' || G.outcome === 'HATCHED') return 'cheer';
  if (G.phase === 'SLIP') return 'reach';
  if (G.outcome === 'ROLLED' || G.outcome === 'PETRIFIED' || G.phase === 'PETRIFYING') return 'sad';
  if (G.tilted && G.charge >= 0.999) return 'eager';
  if (G.tilted) return 'shh';
  return 'idle';
}
const sageState = { pos: null, l: [0, 0], r: [0, 0], head: [0, 0], lean: 0, finger: 0, walk: 0 };
function updateSage(dt) {
  const s = W.sage;
  if (!sageState.pos) sageState.pos = sageSpot(0);
  let target;
  if (G.phase === 'TRAVEL') {
    const u = smooth(0.2, G.travelTotal + 0.2, G.phaseT);
    target = G.travelFrom.clone().lerp(G.travelTo, u);
    target.z -= Math.sin(u * Math.PI) * 0.3;
    sageState.walk += dt * 9;
  } else target = sageSpot(G.stage);
  sageState.pos.lerp(target, Math.min(1, dt * (G.phase === 'TRAVEL' ? 10 : 2)));
  const p = sageState.pos;
  const sy = surfaceY(p.x, p.z);
  s.g.position.set(p.x, sy + (G.phase === 'TRAVEL' ? Math.abs(Math.sin(sageState.walk)) * 0.06 : 0), p.z);
  // face toward the egg
  const e = W.eggRoot.getWorldPosition(new V3());
  const yaw = Math.atan2(e.x - p.x, e.z - p.z);
  s.g.rotation.y += (clamp(yaw, -1.6, 1.6) * 0.45 - s.g.rotation.y) * Math.min(1, dt * 4);
  const P = POSES[sagePose()];
  const k = Math.min(1, dt * 6);
  sageState.l[0] += (P.l[0] - sageState.l[0]) * k; sageState.l[1] += (P.l[1] - sageState.l[1]) * k;
  sageState.r[0] += (P.r[0] - sageState.r[0]) * k; sageState.r[1] += (P.r[1] - sageState.r[1]) * k;
  sageState.head[0] += (P.head[0] - sageState.head[0]) * k; sageState.head[1] += (P.head[1] - sageState.head[1]) * k;
  sageState.lean += (P.lean - sageState.lean) * k;
  const wig = G.phase === 'TRAVEL' ? Math.sin(sageState.walk) * 0.5 : 0;
  const cheerBob = sagePose() === 'cheer' ? Math.sin(G.time * 9) * 0.25 : 0;
  s.arms[0].sh.rotation.set(sageState.l[0] + wig, 0, sageState.l[1] - cheerBob);
  s.arms[1].sh.rotation.set(sageState.r[0] - wig, 0, sageState.r[1] + cheerBob);
  s.head.rotation.set(sageState.head[0], sageState.head[1] + (sagePose() === 'shh' ? Math.sin(G.time * 1.6) * 0.35 : 0), 0);
  s.body.rotation.x = sageState.lean;
  s.finger.visible = P.finger > 0;
  s.orb.material.emissiveIntensity = 1 + 0.4 * Math.sin(G.time * 3) + (G.tilted ? 0.8 * G.chargeShown : 0);
  s.hat.rotation.z = sagePose() === 'sad' ? 0.25 : 0;
  // baby sage
  if (W.baby.g.visible) {
    const t = G.time;
    W.baby.arms[0].rotation.z = -1.2 - Math.sin(t * 8) * 0.4;
    W.baby.arms[1].rotation.z = 1.2 + Math.sin(t * 8 + 1) * 0.4;
    W.baby.g.rotation.y = Math.sin(t * 1.3) * 0.3;
    if (Math.random() < 0.1) spark(W.baby.wand.getWorldPosition(new V3()).add(new V3(0, 0.3 * eggScale(), 0)), 0xfff1a0, 1, 0.6);
  }
}
function surfaceY(x, z) {
  for (let i = 0; i < 3; i++) { const P = W.S[i]; if (Math.hypot(x - P.x, z - P.z) < W.PLAT_R[i] - 0.05) return P.y; }
  return W.groundHeight(x, z);
}

function computeHint() {
  const b = BAL();
  const tray = balls.filter(o => o.b === b && o.state === 'TRAY');
  const byColor = c => tray.filter(o => o.color === c);
  for (const p of b.pans) {
    const inPan = p.slots.filter(Boolean);
    if (inPan.length && !p.crystals.length) { const c = byColor(inPan[0].color); if (c.length) return { ball: c[0], pan: p }; }
  }
  const L = b.pans[0], R = b.pans[1];
  const counts = trayCounts(b);
  const best = Object.keys(counts).sort((a, c) => counts[c] - counts[a])[0];
  if (!L.crystals.length && !R.crystals.length) return byColor(best).length ? { ball: byColor(best)[0], pan: L } : null;
  if (L.crystals.length !== R.crystals.length && (G.charge >= 1 || G.idle > 12)) {
    const raised = L.crystals.length > R.crystals.length ? R : L;
    const inPan = raised.slots.filter(Boolean);
    const c = inPan.length ? inPan[0].color : best;
    return byColor(c).length ? { ball: byColor(c)[0], pan: raised } : null;
  }
  return null;
}
function updateHint(dt) {
  G.idle += dt;
  const h = W.hand;
  const wait = G.tilted && G.charge < 1 ? 12 : (G.stage === 0 && G.stones.length === 0 ? 3 : 6);
  if (G.phase !== 'PLAY' || G.sel || ptr.id !== null || G.idle < wait) { h.visible = false; G.hint = null; return; }
  if (!G.hint || G.hint.t > 2.6) {
    const plan = computeHint();
    if (!plan) { h.visible = false; return; }
    G.hint = Object.assign({ t: 0 }, plan);
  }
  const H = G.hint; H.t += dt;
  const camDir = W.camera.position.clone().sub(H.ball.mesh.position).normalize();
  const a = H.ball.mesh.position.clone().addScaledVector(camDir, 0.25);
  const pc = panCenterWorld(H.pan); const bp = pc.clone().addScaledVector(W.camera.position.clone().sub(pc).normalize(), 0.3);
  let p, press = 0;
  const t = H.t;
  if (t < 0.5) p = a.clone().add(new V3(0.3, 0.5 * (1 - t / 0.5), 0.2));
  else if (t < 0.8) { p = a.clone(); press = 1; }
  else if (t < 1.8) { const u = ease((t - 0.8) / 1.0); p = a.clone().lerp(bp, u); p.y += Math.sin(Math.PI * u) * 0.6; press = 1; }
  else { p = bp.clone(); p.y += (t - 1.8) * 0.5; }
  h.visible = true;
  h.position.copy(p).add(new V3(0, press ? 0.0 : 0.05, 0));
  h.lookAt(W.camera.position);
  h.rotateX(-0.35);
  h.scale.setScalar((BAL().sp.sc) * (press ? 0.92 : 1));
}

// ---------------------------------------------------------------- camera
function stageView(s) {
  const P = W.S[s], k = W.BSPEC[s].sc;
  return { look: new V3(P.x, P.y + 1.3 * k + 0.25, P.z + 0.6), dist: 8.4 * k + 1.1, pitch: 0.21, yaw: 0 };
}
const WIDE = { look: new V3(0.2, 2.1, -0.6), dist: 22, pitch: 0.2, yaw: 0 };
const cam = { look: stageView(0).look.clone(), dist: stageView(0).dist, pitch: 0.21, yaw: 0 };
function desiredView() {
  if (G.phase === 'END' && G.endT > 4.5 && !G.autoWide) { G.autoWide = true; G.view = 'wide'; }
  if (G.phase === 'TRAVEL') {
    const a = stageView(G.stage), b = stageView(G.stage + 1);
    const u = smooth(0.25, G.travelTotal, G.phaseT);
    return { look: a.look.clone().lerp(b.look, u), dist: a.dist + (b.dist - a.dist) * u + Math.sin(u * Math.PI) * 2.5, pitch: 0.24, yaw: 0 };
  }
  if (G.phase === 'SLIP' || G.outcome === 'ROLLED') {
    if (G.view === 'wide' && G.phase === 'END') return WIDE;
    const e = W.eggRoot.getWorldPosition(new V3());
    return { look: e.clone().add(new V3(0, 0.5, 0)), dist: 7.8, pitch: 0.42, yaw: -G.rollSide * 0.62 };
  }
  if (G.phase === 'END' || G.phase === 'HATCHING' || G.phase === 'PETRIFYING') {
    if (G.view === 'wide' && G.phase === 'END') return WIDE;
    if (G.outcome === 'PETRIFIED' || G.petrifyFly) {
      const n = W.bigNiche.pos; const u = G.petrifyFly ? smooth(1.8, 3.3, G.phaseT) : 1;
      const v = stageView(G.stage);
      const close = { look: n.clone().add(new V3(0, -0.4, 1)), dist: 9, pitch: 0.12 };
      return { look: v.look.clone().lerp(close.look, u), dist: v.dist + (close.dist - v.dist) * u, pitch: 0.21 + (close.pitch - 0.21) * u, yaw: 0 };
    }
    const e = W.eggRoot.getWorldPosition(new V3());
    return { look: e.clone().add(new V3(0, 0.45, 0)), dist: 6.2, pitch: 0.18, yaw: 0 };
  }
  const v = stageView(G.stage);
  if (G.tilted) { v.look.y += 0.25 * G.chargeShown; v.dist -= 1.0 * G.chargeShown; v.yaw = -BAL().theta * 0.25; }
  return v;
}
function updateCamera(dt) {
  const d = desiredView();
  const k = Math.min(1, dt * (G.phase === 'TRAVEL' ? 4 : 2.6));
  cam.look.lerp(d.look, k);
  cam.dist += (d.dist - cam.dist) * k;
  cam.pitch += (d.pitch + G.orbitPitch - cam.pitch) * k;
  cam.yaw += ((d.yaw || 0) + G.orbitYaw - cam.yaw) * k;
  const asp = innerWidth / innerHeight;
  const dist = cam.dist * Math.pow(Math.max(1, 1.43 / asp), 0.85);
  const c = W.camera;
  c.position.set(cam.look.x + Math.sin(cam.yaw) * Math.cos(cam.pitch) * dist, cam.look.y + Math.sin(cam.pitch) * dist, cam.look.z + Math.cos(cam.yaw) * Math.cos(cam.pitch) * dist);
  c.lookAt(cam.look);
  c.updateMatrixWorld();
  // keep the shadow frustum around what we look at
  W.sun.position.set(cam.look.x + 5, cam.look.y + 10, cam.look.z + 7);
  W.sun.target.position.copy(cam.look);
  const wideCam = G.phase === 'END' && G.view === 'wide';
  const sc = W.sun.shadow.camera, half = wideCam ? 16 : 8;
  if (sc.right !== half) { sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.updateProjectionMatrix(); }
}

// ---------------------------------------------------------------- audio
let AC = null, muted = false;
function unlockAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
  if (AC && AC.state === 'suspended') AC.resume();
}
function tone(f, d, type, g, delay, f2) {
  if (!AC || muted) return;
  const t = AC.currentTime + (delay || 0);
  const o = AC.createOscillator(), v = AC.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
  v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g || 0.12, t + 0.015); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(v).connect(AC.destination); o.start(t); o.stop(t + d + 0.05);
}
function sfx(n) {
  switch (n) {
    case 'pick': tone(880, 0.1, 'triangle', 0.08); break;
    case 'place': tone(520, 0.12, 'sine', 0.1); break;
    case 'fuse': [523, 659, 784].forEach((f, i) => tone(f, 0.25, 'triangle', 0.1, i * 0.06)); break;
    case 'tilt': tone(220, 0.5, 'sawtooth', 0.04, 0, 150); break;
    case 'full': [988, 1319].forEach((f, i) => tone(f, 0.3, 'sine', 0.07, i * 0.08)); break;
    case 'feed': tone(660, 0.2, 'sine', 0.09, 0, 990); break;
    case 'level': tone(1047, 0.6, 'sine', 0.12); tone(1568, 0.6, 'sine', 0.06, 0.05); break;
    case 'stone': [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.22, 'triangle', 0.08, i * 0.07)); break;
    case 'land': tone(392, 0.15, 'triangle', 0.08); break;
    case 'hop': tone(330, 0.12, 'sine', 0.07, 0, 520); break;
    case 'slip': tone(440, 0.9, 'triangle', 0.08, 0, 110); break;
    case 'splash': tone(180, 0.5, 'sawtooth', 0.04, 0, 60); tone(900, 0.3, 'sine', 0.04, 0.05, 300); break;
    case 'petrify': tone(160, 0.9, 'square', 0.05, 0, 80); break;
    case 'hatch': [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.35, 'triangle', 0.09, i * 0.09)); break;
  }
}

// ---------------------------------------------------------------- main loop
function step(dt) {
  G.time += dt; G.phaseT += dt;
  if (G.phase === 'END') G.endT += dt;
  W.scene.updateMatrixWorld();
  W.balances.forEach(b => updateBalance(b, dt));
  if (G.phase === 'PLAY') rules(dt);
  else if (G.phase === 'LEVEL') updateLevel(dt);
  else if (G.phase === 'TRAVEL') updateTravel(dt);
  else if (G.phase === 'SLIP') updateRoll(dt);
  else if (G.phase === 'PETRIFYING') updatePetrify(dt);
  else if (G.phase === 'HATCHING') updateHatch(dt);
  else if (G.phase === 'END') { if (G.outcome === 'ROLLED') floatEgg(dt); if (G.outcome === 'HATCHED') updateHatch(dt); }
  updateBalls(dt);
  updateStones(dt);
  updateEgg(dt);
  updateSage(dt);
  updateHint(dt);
  updateSparks(dt);
  updateCamera(dt);
  // ambient motion
  const wp = W.water.geometry.attributes.position, base = W.waterBase;
  for (let i = 0; i < wp.count; i++) wp.setZ(i, base[i * 3 + 2] + Math.sin(base[i * 3] * 0.9 + G.time * 1.6 + base[i * 3 + 1] * 2.2) * 0.025);
  wp.needsUpdate = true;
  W.lanternGlow.forEach((l, i) => { l.material.emissiveIntensity = 2 + Math.sin(G.time * 3 + i * 1.7) * 0.25; });
}

let lastT = performance.now(), slowFrames = 0, frames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastT) / 1000; lastT = now;
  if (!(dt > 0)) dt = 1 / 60;
  dt = Math.min(dt, 1 / 20);
  step(dt);
  W.renderer.render(W.scene, W.camera);
  frames++;
  if (dt > 1 / 28) slowFrames++;
  if (frames % 90 === 0) {
    const pr = W.renderer.getPixelRatio();
    if (slowFrames > 45 && pr > 1) { W.renderer.setPixelRatio(Math.max(1, pr - 0.5)); W.resize(); }
    slowFrames = 0;
  }
}
requestAnimationFrame(frame);
