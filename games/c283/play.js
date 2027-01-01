'use strict';
// Game loop. Everything that changes the room is decided here from state
// variables: what is in the drum, how far the dial was turned, how much
// foam is in the drum and on the floor, and how wet the floor is.

const VERIFY = location.hash.includes('verify');
const cv = document.querySelector('#play');
const renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = T.SRGBColorSpace;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(pixelRatio);

const scene = new T.Scene();
scene.background = new T.Color(0xefe3d2);
scene.environment = makeEnvironment(renderer);
const camera = new T.PerspectiveCamera(36, 1, 0.08, 40);

const hemi = new T.HemisphereLight(0xfff3e4, 0x9b7b5c, 0.75);
scene.add(hemi);
const key = new T.DirectionalLight(0xfff0dc, 2.3);
key.position.set(-1.6, 4.6, 3.2);
key.target.position.set(0.3, 0, -0.4);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -3, right: 3.2, top: 2.8, bottom: -2.6, near: 0.5, far: 11 });
key.shadow.bias = -0.0004;
key.shadow.normalBias = 0.02;
key.shadow.radius = 3;
scene.add(key, key.target);
const rim = new T.DirectionalLight(0xdcecff, 1.0);
rim.position.set(1.2, 2.6, -3.5);
scene.add(rim);
const bounce = new T.PointLight(0xffe6c8, 0.6, 6, 1.6);
bounce.position.set(0.6, 1.9, 1.2);
scene.add(bounce);

const R = buildRoom(scene);
const M = buildMachine(scene);
const K = buildKid(scene);
const F = buildFoam(scene);
const P = buildParticles(scene);
const AU = buildAudio();
scene.updateMatrixWorld(true);
trimShadows(scene);

// ---- state ---------------------------------------------------------------
const SPOTS = [
  [-0.32, 0.02],
  [0.12, -0.08],
  [0.58, -0.16],
  [1.03, -0.08],
  [1.46, 0.08],
  [-0.08, 0.5],
  [0.4, 0.44],
  [0.88, 0.5],
  [1.34, 0.62],
];
const FIRST = ['tshirt', 'duck', 'crayonR', 'bathbomb', 'shampoo', 'pan', 'sock', 'balloon', 'teddy'];
const REST_IDS = ITEM_DEFS.map((d) => d[0]).filter((id) => !FIRST.includes(id));
const ITEM_SCALE = 1.35;
const MAX_LOAD = 4;
const SPIN_TIME = 6;
const G = {
  stage: 0,
  phase: 'PLAY',
  load: [],
  cands: [],
  deck: FIRST.concat(REST_IDS),
  deckI: 0,
  hung: [],
  flying: [],
  outcome: null,
  history: [],
  rampages: 0,
  time: 0,
  idle: 0,
  wash: null,
  mix: null,
  seen: new Set(),
  cycle: 0,
  basket: [],
  retiring: [],
};
M.state = 'LOAD';
M.st = 0;

function nextId() {
  if (G.deckI >= G.deck.length) {
    // second lap: shuffle the whole catalogue with the seeded generator
    const all = ITEM_DEFS.map((d) => d[0]);
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    G.deck = G.deck.concat(all);
  }
  return G.deck[G.deckI++];
}

const CHEST_MOUTH = V3(1.92, 0.45, 0.58);
function spawnCandidate(x, z, fromChest = true) {
  const it = makeItem(nextId());
  G.seen.add(it.id);
  it.rest.scale.setScalar(ITEM_SCALE);
  it.home = { x, z };
  it.yaw = rr(-0.45, 0.45) + (it.def.lay ? 0.3 : 0);
  it.rest.rotation.y = it.yaw;
  it.ph = rr(0, TAU);
  scene.add(it.rest);
  it.shadow = contactShadow(it.rest, Math.max(it.size.x, 0.12) * 1.5, Math.max(it.def.lay ? it.size.y : it.size.z, 0.1) * 1.5, 0.42, 0.003);
  if (fromChest) {
    it.state = 'ARRIVE';
    it.fly = { t: 0, d: 0.75 + rand() * 0.2, p0: CHEST_MOUTH.clone(), p1: V3(x, 0, z) };
    it.rest.position.copy(CHEST_MOUTH);
  } else {
    it.state = 'REST';
    it.rest.position.set(x, 0, z);
  }
  G.cands.push(it);
  return it;
}
function refill() {
  let delay = 0;
  for (const [x, z] of SPOTS) {
    if (G.cands.length >= 11) break;
    const busy = G.cands.some((c) => Math.hypot(c.home.x - x, c.home.z - z) < 0.27);
    if (busy) continue;
    const it = spawnCandidate(x, z, true);
    it.fly.t = -delay;
    delay += 0.12;
  }
  if (delay > 0) {
    R.lid.userData.pop = 1;
    sfx('whoosh');
  }
}

// ---- washing chemistry ---------------------------------------------------
const WHITE = new T.Color(1, 1, 1);
function computeMix(load) {
  let f = 0,
    h = 0,
    w = 0,
    glitter = 0,
    paper = 0,
    soft = 0,
    bad = 0;
  const dye = new T.Color(0, 0, 0),
    hues = [];
  for (const it of load) {
    f += it.f + it.foamed * 1.2;
    h += it.h + (it.def.bounce ? 0.3 : 0);
    glitter += it.def.glitter ? 1 : 0;
    paper += it.def.paper ? 1 : 0;
    soft += it.def.soft ? 1 : 0;
    bad += it.def.ok ? 0 : 1;
    const dyes = [];
    if (it.dye) dyes.push([it.dye, it.s]);
    if (it.dyed) dyes.push([it.dyed, 0.35]);
    for (const [c, s] of dyes) {
      dye.r += c.r * s;
      dye.g += c.g * s;
      dye.b += c.b * s;
      w += s;
      if (s >= 0.5) {
        const hsl = c.getHSL({});
        if (!hues.some((q) => Math.min(Math.abs(q - hsl.h), 1 - Math.abs(q - hsl.h)) < 0.07)) hues.push(hsl.h);
      }
    }
  }
  const mix_ = { F: f, I: h, dyeAmt: w, dye: w > 0 ? dye.multiplyScalar(1 / w) : null, rainbow: hues.length >= 3, hues: hues.length, glitter, paper, soft, bad, n: load.length };
  mix_.foamColor = WHITE.clone();
  if (mix_.rainbow) mix_.foamColor.setHSL(0.78, 0.6, 0.86);
  else if (mix_.dye) mix_.foamColor.lerp(mix_.dye, clamp(w * 0.38, 0, 0.72));
  mix_.waterColor = new T.Color(0x9fd3ef);
  if (mix_.dye) mix_.waterColor.lerp(mix_.dye, clamp(w * 0.55, 0, 0.88));
  if (mix_.rainbow) mix_.waterColor.setHSL(0.8, 0.55, 0.6);
  return mix_;
}

// Floor wetness under the washer (0..1): puddles make it slide.
function slipUnderMachine() {
  const bx = M.base.position.x,
    bz = M.base.position.z;
  let s = 0;
  for (const p of F.puddles) {
    const d = Math.hypot(p.x - bx, p.z - bz);
    if (d < p.r + 0.35) s += clamp((p.r + 0.35 - d) / 0.35) * clamp(p.r / 0.3);
  }
  return clamp(s * 0.6);
}

function startWash(theta) {
  const mx = computeMix(G.load);
  G.mix = mx;
  G.wash = {
    theta,
    t: 0,
    F: mx.F,
    I: mx.I,
    slip: slipUnderMachine(),
    drumFoam: 0,
    overflow: 0,
    shake: 0,
    overload: 0,
    walk: 0,
    emit: 0,
    peakShake: 0,
    log: [],
  };
  G.outcome = null;
  setState('CLOSE');
  sfx('click');
  K.pose = 'peek';
  K.face = 'sneaky';
}

function setState(s) {
  M.state = s;
  M.st = 0;
}

// The per-step rule set of the running washer.
function stepWash(dt) {
  const W = G.wash,
    th = W.theta;
  W.t += dt;
  // drum speed follows the dial
  const omegaT = 2.5 + 16 * th;
  M.omega = damp(M.omega, omegaT, 1.2, dt);
  // foam: grows with foaming things and agitation, drains slowly
  const rate = 0.12 * W.F * (0.3 + th) - 0.15;
  W.drumFoam = Math.max(0, W.drumFoam + rate * dt);
  if (W.drumFoam > 1) {
    const spill = (W.drumFoam - 1) * 2.2 * dt;
    W.overflow += spill;
    W.drumFoam -= spill * 0.5;
    W.emit += spill;
    while (W.emit > 0.05) {
      W.emit -= 0.05;
      emitFoam(W.drumFoam - 1);
    }
  }
  M.foamLevel = W.drumFoam;
  // imbalance: heavy things at speed, worse on a wet floor
  W.slip = damp(W.slip, slipUnderMachine(), 2, dt);
  const shakeT = W.I * th * th * (1 + 0.9 * W.slip);
  W.shake = damp(W.shake, shakeT, 3, dt);
  W.peakShake = Math.max(W.peakShake, W.shake);
  if (W.shake > 1) W.overload += dt;
  else W.overload = Math.max(0, W.overload - dt);
}

const _v = V3(),
  _w = V3();
function emitFoam(excess) {
  const seam = M.body.localToWorld(V3(rr(-0.12, 0.12), 0, MD / 2 + 0.08));
  const fwd = V3(0, 0, 1).transformDirection(M.base.matrixWorld);
  const sp = rr(0.5, 1.0) * (0.8 + excess);
  const b = spawnBlob(F, seam.x, seam.z, fwd.x * sp + rr(-0.35, 0.35), fwd.z * sp + rr(-0.15, 0.15), rr(0.07, 0.125) * (0.85 + clamp(excess, 0, 0.5)), G.mix.foamColor);
  const door = M.body.localToWorld(V3(0, DOOR_Y - HOLE_R, MD / 2 + 0.04));
  burst(P, door, 2, G.mix.foamColor, 0.5, 0.012, 0.6);
  if (rand() < 0.4) burst(P, M.body.localToWorld(V3(-0.18, 0.74, MD / 2 + 0.04)), 2, G.mix.foamColor, 0.3, 0.014, 0.9, 0.2);
  sfx('bubble');
}

// ---- machine state machine -------------------------------------------------
const TIP_DIR = V3(0.55, 0, 0.83).normalize();
function stepMachine(dt) {
  M.st += dt;
  const s = M.state;
  if (s === 'LOAD') {
    M.doorTarget = 1;
    M.omega = damp(M.omega, 0, 3, dt);
    M.waterLevel = damp(M.waterLevel, -DRUM_R - 0.01, 2, dt);
    M.foamLevel = damp(M.foamLevel, 0, 1.5, dt);
  } else if (s === 'CLOSE') {
    M.doorTarget = 0;
    if (M.doorOpen < 0.02) {
      setState('FILL');
      sfx('water');
    }
  } else if (s === 'FILL') {
    M.waterLevel = damp(M.waterLevel, -DRUM_R + 0.115, 2.4, dt);
    M.omega = damp(M.omega, 1.6, 2, dt);
    M.water.uniforms.color.value.lerp(G.mix.waterColor, 1 - Math.exp(-1.5 * dt));
    if (M.st > 1.0) setState('SPIN');
  } else if (s === 'SPIN' || s === 'WALK') {
    stepWash(dt);
    M.water.uniforms.color.value.lerp(G.mix.waterColor, 1 - Math.exp(-1.2 * dt));
    const W = G.wash;
    if (s === 'SPIN') {
      if (W.overload > 0.4) {
        setState('WALK');
        K.pose = 'panic';
        K.face = 'panic';
        sfx('alarm');
      } else if (W.t > SPIN_TIME) {
        G.outcome = W.overflow > 0.25 ? 'FOAM_PANIC' : 'HUNG';
        W.log.push(['decide', W.t, W.overflow, W.peakShake]);
        setState('DRAIN');
      }
    } else {
      // hopping across the floor
      const hopF = 5.5 + 3 * W.shake;
      M.hop += dt * hopF;
      const sp = 0.22 * W.shake * (1 + W.slip);
      M.base.position.addScaledVector(TIP_DIR, sp * dt);
      W.walk += sp * dt;
      if (Math.floor(M.hop / PI) !== Math.floor((M.hop - dt * hopF) / PI)) sfx('thump');
      pushCandidates(M.base.position, 0.5);
      if (W.walk > 0.55) {
        setState('TIP');
        M.tipV = 0;
      }
    }
  } else if (s === 'TIP') {
    M.tipV += 7 * dt;
    M.tilt.rotation.z = Math.max(-PI / 2, M.tilt.rotation.z - M.tipV * dt);
    M.omega = damp(M.omega, 0, 2, dt);
    if (M.tilt.rotation.z <= -PI / 2 + 1e-4) {
      sfx('crash');
      spillOut();
      G.outcome = 'RAMPAGE';
      G.rampages++;
      G.stage = 2;
      finishWash();
      setState('DOWN');
      K.pose = 'hide';
      K.face = 'panic';
    }
  } else if (s === 'DOWN') {
    M.doorTarget = 1;
    M.omega = damp(M.omega, 0, 2, dt);
    M.waterLevel = damp(M.waterLevel, -DRUM_R - 0.01, 3, dt);
    M.foamLevel = damp(M.foamLevel, 0, 2, dt);
    // a weak push only rocks it
    M.rock = damp(M.rock || 0, 0, 4, dt);
    M.tilt.rotation.z = -PI / 2 + Math.max(0, M.rock) * 0.35;
  } else if (s === 'RIGHT') {
    const u = clamp(M.st / 0.9);
    M.tilt.rotation.z = -PI / 2 * (1 - (1 - (1 - u) ** 3) * 1.0) + sin(u * PI) * 0.0;
    if (u >= 1) {
      M.tilt.rotation.z = 0;
      if (!M.walkHome) M.walkHome = { from: M.base.position.clone(), t: 0 };
      M.walkHome.t += dt;
      const v = clamp(M.walkHome.t / 1.1);
      M.base.position.lerpVectors(M.walkHome.from, MACHINE_HOME, smooth(v));
      M.base.position.y = mix(M.walkHome.from.y, MACHINE_HOME.y, v) + Math.abs(sin(v * PI * 4)) * 0.03;
      if (v >= 1) {
        M.walkHome = null;
        M.base.position.copy(MACHINE_HOME);
        M.tilt.rotation.z = 0;
        setState('LOAD');
        refill();
        K.pose = 'idle';
        K.face = 'smile';
      }
    }
  } else if (s === 'DRAIN') {
    M.omega = damp(M.omega, 0, 1.8, dt);
    M.waterLevel = damp(M.waterLevel, -DRUM_R - 0.01, 2.2, dt);
    M.foamLevel = damp(M.foamLevel, G.outcome === 'FOAM_PANIC' ? 0.5 : 0.1, 1.5, dt);
    if (M.st > 1.1) {
      setState('OPEN');
      sfx('ding');
    }
  } else if (s === 'OPEN') {
    M.doorTarget = 1;
    if (M.doorOpen > 0.85) {
      beginUnload();
      setState('UNLOAD');
    }
  } else if (s === 'UNLOAD') {
    if (G.flying.length === 0 && M.st > 0.3) {
      finishWash();
      if (!G.finaled && G.hung.length >= LINE.slots) {
        G.finaled = true;
        G.phase = 'FINALE';
        G.finaleAt = G.time;
        K.pose = 'cheer';
        K.face = 'happy';
        sfx('fanfare');
      } else refill();
      setState('LOAD');
    }
  }
  // machine never floats: on the tray or on the floor
  if (s !== 'RIGHT' && s !== 'TIP' && s !== 'DOWN') {
    const onTray = Math.abs(M.base.position.x - MACHINE_HOME.x) < 0.4 && Math.abs(M.base.position.z - MACHINE_HOME.z) < 0.37;
    const baseY = onTray ? MACHINE_HOME.y : 0;
    const hopY = s === 'WALK' ? Math.abs(sin(M.hop)) * 0.035 * clamp(G.wash.shake, 0, 2.5) : 0;
    M.base.position.y = damp(M.base.position.y, baseY, 12, dt) + 0 * hopY;
    M.frame.position.y = hopY;
  }
  M.doorOpen = damp(M.doorOpen, M.doorTarget, M.state === 'DOWN' ? 9 : 4.5, dt);
  M.drumAngle += M.omega * dt;
  // shaking
  const sh = G.wash && (s === 'SPIN' || s === 'WALK') ? G.wash.shake : 0;
  const tt = G.time;
  M.body.position.x = sin(tt * 37) * sh * 0.006;
  M.body.position.z = cos(tt * 29) * sh * 0.004;
  M.body.rotation.z = sin(tt * 23) * sh * 0.012;
  M.body.rotation.x = sin(tt * 31) * sh * 0.006;
}

function finishWash() {
  const W = G.wash;
  G.history.push({
    items: G.load.map((i) => i.id),
    theta: W ? W.theta : 0,
    F: W ? W.F : 0,
    I: W ? W.I : 0,
    overflow: W ? W.overflow : 0,
    peakShake: W ? W.peakShake : 0,
    slip: W ? W.slip : 0,
    outcome: G.outcome,
    hung: G.hung.length,
    blobs: F.blobs.length,
    puddles: F.puddles.length,
    stage: G.stage,
  });
  G.load = [];
  setMeter(M, 0);
  M.foamLevel = Math.min(M.foamLevel, 0.4);
}

// The washer pushes toys out of its path when it walks.
function pushCandidates(pos, r) {
  for (const c of G.cands) {
    if (c.state !== 'REST') continue;
    const dx = c.home.x - pos.x,
      dz = c.home.z - pos.z,
      d = Math.hypot(dx, dz) + 1e-6;
    if (d < r) {
      c.home.x += (dx / d) * (r - d);
      c.home.z += (dz / d) * (r - d);
      c.home.x = clamp(c.home.x, ROOM.x0 + 0.2, ROOM.x1 - 0.3);
      c.home.z = clamp(c.home.z, -0.9, 1.5);
    }
  }
}

// Rampage end: the door bursts, everything flies out, water gushes.
function spillOut() {
  const door = M.body.localToWorld(V3(0, DOOR_Y, MD / 2 + 0.1));
  const fwd = V3(0, 0, 1).transformDirection(M.body.matrixWorld);
  M.doorOpen = 1;
  M.doorTarget = 1;
  const col = G.mix ? G.mix.foamColor : WHITE;
  addPuddle(F, door.x + fwd.x * 0.35, door.z + 0.45, 0.55, G.mix ? G.mix.waterColor : WHITE);
  for (let i = 0; i < 7; i++) spawnBlob(F, door.x + rr(-0.15, 0.15), door.z + 0.15, rr(-0.6, 0.9), rr(0.6, 1.4), rr(0.08, 0.13), col);
  burst(P, door, 40, G.mix ? G.mix.waterColor : 0x9fd3ef, 1.6, 0.016, 1.0);
  for (const it of G.load) {
    const wp = it.rest.getWorldPosition(V3());
    scene.attach(it.rest);
    it.rest.position.copy(wp);
    it.rest.quaternion.identity();
    it.rest.rotation.y = rr(-0.6, 0.6);
    it.rest.scale.setScalar(ITEM_SCALE);
    if (it.def.consume) {
      it.state = 'GONE';
      it.rest.visible = false;
      burst(P, wp, 10, col, 0.7);
      continue;
    }
    it.state = 'EJECT';
    it.vel = V3(rr(-0.7, 1.2), rr(1.4, 2.4), rr(1.3, 2.4));
    it.spin = V3(rr(-8, 8), rr(-8, 8), rr(-8, 8));
    it.shadow.visible = true;
    G.cands.push(it);
  }
}

// ---- inserting things --------------------------------------------------------
function doorWorld() {
  return M.body.localToWorld(V3(0, DOOR_Y, MD / 2 + 0.02));
}
function canLoad() {
  return M.state === 'LOAD' && G.phase === 'PLAY' && G.load.length + G.cands.filter((c) => c.state === 'TOSS').length < MAX_LOAD;
}
function toss(it) {
  it.state = 'TOSS';
  const p0 = it.rest.position.clone();
  it.fly = { t: 0, d: 0.5, p0, p1: doorWorld().add(V3(0, 0.03, 0.05)), s0: it.rest.scale.x };
  it.shadow.visible = false;
  sfx('whoosh');
  K.pose = 'giggle';
  K.face = 'sneaky';
  G.idle = 0;
}
function intoDrum(it) {
  it.state = 'IN';
  M.inner.attach(it.rest);
  it.drumS = clamp(0.072 / (it.r * ITEM_SCALE), 0.28, 0.9) * ITEM_SCALE;
  it.rest.scale.setScalar(it.drumS);
  it.ta = rr(0, 0.6);
  it.dz = rr(-0.13, 0.07);
  it.fall = null;
  it.spinA = V3(rr(0, TAU), rr(0, TAU), 0);
  G.cands = G.cands.filter((c) => c !== it);
  G.load.push(it);
  const bad = G.load.filter((i) => !i.def.ok).length;
  setMeter(M, Math.min(5, bad + (G.load.some((i) => i.foamed) ? 1 : 0)));
  M.gulp = 1;
  sfx(it.def.ok ? 'plop' : 'gulp');
  burst(P, doorWorld(), 6, 0xdff2ff, 0.5, 0.01, 0.5);
}

const _e3 = new T.Euler();
function stepDrumContents(dt) {
  const spinB = smooth((M.omega - 6) / 8);
  const n = G.load.length;
  G.load.forEach((it, i) => {
    const rad = DRUM_R - 0.055;
    let x, y;
    if (it.fall) {
      it.fall.t += dt;
      const u = clamp(it.fall.t / 0.34);
      x = mix(it.fall.x, it.fall.x1, u);
      y = mix(it.fall.y, it.fall.y1, u * u);
      if (u >= 1) {
        it.fall = null;
        it.ta = rr(0, 0.35);
      }
    } else {
      it.ta += M.omega * dt * (M.omega > 0.2 ? 1 : 0);
      const lift = mix(1.75 + 0.15 * (i % 3), 1e9, spinB);
      if (it.ta > lift && spinB < 0.9) {
        const a = -PI / 2 + it.ta;
        it.fall = { t: 0, x: cos(a) * rad, y: sin(a) * rad, x1: rr(-0.03, 0.03), y1: -rad };
      }
      const rest = M.state === 'LOAD' || M.state === 'OPEN' || M.state === 'UNLOAD' ? (i - (n - 1) / 2) * 0.22 : 0;
      const a = -PI / 2 + (M.omega > 0.2 ? it.ta : rest);
      x = cos(a) * rad;
      y = sin(a) * rad;
    }
    it.rest.position.set(x, y + 0.02 * it.drumS, it.dz);
    it.spinA.x += M.omega * dt * 0.6 * (1 - spinB);
    it.spinA.y += M.omega * dt * 0.4;
    it.rest.rotation.set(it.spinA.x * (M.omega > 0.2 ? 1 : 0), it.spinA.y, M.drumAngle * spinB);
  });
}

// ---- rest, floating, foam contact (the room feeding back into choices) -----
function stepCandidates(dt) {
  for (const c of G.cands) {
    if (c.state === 'ARRIVE') {
      c.fly.t += dt;
      const u = clamp(c.fly.t / c.fly.d);
      if (c.fly.t < 0) continue;
      c.rest.position.lerpVectors(c.fly.p0, c.fly.p1, u);
      c.rest.position.y += sin(u * PI) * 0.7;
      c.rest.rotation.x = (1 - u) * 3;
      if (u >= 1) {
        c.state = 'REST';
        c.rest.rotation.x = 0;
        sfx('tap');
      }
      continue;
    }
    if (c.state === 'TOSS') {
      c.fly.t += dt;
      const u = clamp(c.fly.t / c.fly.d);
      c.fly.p1.copy(doorWorld()).add(V3(0, 0.02, 0.04));
      c.rest.position.lerpVectors(c.fly.p0, c.fly.p1, u);
      c.rest.position.y += sin(u * PI) * 0.45;
      c.rest.scale.setScalar(mix(c.fly.s0, ITEM_SCALE * 0.7, u));
      c.rest.rotation.x += dt * 6;
      if (u >= 1) intoDrum(c);
      continue;
    }
    if (c.state === 'RETURN') {
      c.fly.t += dt;
      const u = smooth(c.fly.t / 0.35);
      c.rest.position.lerpVectors(c.fly.p0, V3(c.home.x, 0, c.home.z), u);
      if (u >= 1) (c.state = 'REST'), (c.shadow.visible = true);
      continue;
    }
    if (c.state === 'EJECT') {
      c.vel.y -= 9.8 * dt;
      c.rest.position.addScaledVector(c.vel, dt);
      c.rest.rotation.x += c.spin.x * dt;
      c.rest.rotation.z += c.spin.z * dt;
      const p = c.rest.position;
      if (p.x > ROOM.x1 - 0.25) (p.x = ROOM.x1 - 0.25), (c.vel.x *= -0.5);
      if (p.z > 1.45) (p.z = 1.45), (c.vel.z *= -0.4);
      if (p.y < 0) {
        p.y = 0;
        c.vel.y *= -0.35;
        c.vel.x *= 0.6;
        c.vel.z *= 0.6;
        c.spin.multiplyScalar(0.5);
        if (Math.abs(c.vel.y) < 0.4) {
          c.state = 'REST';
          c.home = { x: p.x, z: p.z };
          c.rest.rotation.set(0, c.rest.rotation.y, 0);
          sfx('tap');
        }
      }
      continue;
    }
    if (c.state !== 'REST') continue;
    // foam contact: A (drum foam) → B (room blob) → C (this toy)
    let touched = null,
      covered = false;
    for (const b of F.blobs) {
      const d = Math.hypot(b.x - c.home.x, b.z - c.home.z);
      const cr = c.r * ITEM_SCALE;
      if (d < b.r + cr * 0.55) touched = b;
      if (d < b.r * 0.75 && b.r * 1.9 > cr) covered = true;
    }
    if (touched && !c.foamed) foamCoat(c, touched.color);
    c.buried = covered;
    // floating on a puddle
    let wet = false;
    for (const p of F.puddles) if (Math.hypot(p.x - c.home.x, p.z - c.home.z) < p.r * 0.9) wet = true;
    c.wet = wet;
    const bob = wet && c.def.float ? 0.02 + sin(G.time * 2.2 + c.ph) * 0.012 : 0;
    if (wet && c.def.float) {
      c.home.x += sin(G.time * 0.3 + c.ph) * 0.02 * dt;
      c.home.z += cos(G.time * 0.27 + c.ph) * 0.02 * dt;
    }
    const tx = c.home.x,
      tz = c.home.z;
    c.rest.position.x = damp(c.rest.position.x, tx, 6, dt);
    c.rest.position.z = damp(c.rest.position.z, tz, 6, dt);
    c.rest.position.y = damp(c.rest.position.y, bob, 6, dt);
    c.rest.rotation.z = wet && c.def.float ? sin(G.time * 1.7 + c.ph) * 0.12 : 0;
    const hop = c.def.float && c.id === 'balloon' ? 0.0 : 0;
  }
}

// A toy the foam reached: wears a foam cap, takes the foam's colour and
// carries extra foam into its next wash.
function foamCoat(c, color) {
  c.foamed = 1;
  const top = c.def.lay ? c.size.z : c.size.y;
  const coat = group(c.rest, 0, top * 0.9 + 0.005, 0);
  const m = F.mat.clone();
  m.color.copy(color).lerp(WHITE, 0.25);
  for (let i = 0; i < 6; i++) {
    const s = mesh(coat, sphere(1, 12, 9), m, rr(-0.5, 0.5) * c.size.x * 0.5, rr(-0.2, 0.3) * 0.03, rr(-0.3, 0.3) * 0.05);
    s.scale.setScalar(rr(0.014, 0.028) + (i === 0 ? 0.01 : 0));
  }
  c.coat = coat;
  const sat = color.getHSL({}).s * (1 - color.getHSL({}).l);
  if (sat > 0.04) {
    c.dyed = color.clone();
    c.rest.traverse((o) => {
      if (o.isMesh && !o.userData.keep && o.userData.base && o.parent !== coat) o.material.color.lerp(color, 0.3 * c.absorb + 0.1);
    });
  }
  burst(P, V3(c.home.x, top * ITEM_SCALE, c.home.z), 4, color, 0.25, 0.01, 0.5);
}

// ---- results ---------------------------------------------------------------
let rainbowTex = null;
function rainbow() {
  if (!rainbowTex)
    rainbowTex = tex(
      canvas(256, 256, (g, w, h) => {
        const cols = ['#ff6b6b', '#ffb347', '#ffe66b', '#7ed957', '#5bc8ff', '#9a7bff'];
        cols.forEach((c, i) => {
          g.fillStyle = c;
          g.fillRect(0, (i * h) / 6, w, h / 6 + 1);
        });
      }),
      1,
      2
    );
  return rainbowTex;
}
function makeProduct(it, mx, outcome) {
  const p = makeItem(it.id);
  // hang upright, whatever pose it had on the floor
  p.pivot.rotation.set(0, 0, 0);
  p.pivot.position.set(0, 0, 0);
  const meshes = [];
  p.model.traverse((o) => o.isMesh && !o.userData.keep && meshes.push(o));
  if (it.dyed) meshes.forEach((o) => o.material.color.lerp(it.dyed, 0.3 * p.absorb + 0.1));
  if (mx.dye && !mx.rainbow) {
    const k = clamp(mx.dyeAmt * 0.5, 0, 0.9) * p.absorb;
    meshes.forEach((o) => o.material.color.lerp(mx.dye, k));
  }
  if (mx.rainbow) {
    meshes.forEach((o, i) => {
      if (p.def.soft && o.material.map) {
        o.material.map = rainbow();
        o.material.color.set(0xffffff);
      } else o.material.color.lerp(new T.Color().setHSL((i * 0.16 + 0.02) % 1, 0.75, 0.62), 0.7);
      o.material.needsUpdate = true;
    });
  }
  const sp = p.def.special;
  const S = p.model.scale;
  if (sp === 'stub') S.set(1, 0.55, 1);
  if (sp === 'shrink') S.setScalar(0.6);
  if (sp === 'pop') S.set(0.62, 0.32, 0.62);
  if (sp === 'squeeze') S.set(1, 1, 0.4);
  if (sp === 'inflate') S.set(1.5, 1.5, 2.6);
  if (sp === 'grow' && mx.F > 2.5) S.setScalar(1.3);
  if (p.def.soft && G.wash && G.wash.theta > 0.7) S.multiplyScalar(0.72);
  if (sp === 'empty') p.model.traverse((o) => o.userData.liquid && (o.visible = false));
  if (sp === 'ripe')
    for (let i = 0; i < 9; i++) {
      const d = mesh(p.model, sphere(0.008, 8, 6), std(0x5a3a1a, 0.6), rr(-0.08, 0.08), rr(0.03, 0.07), rr(0.015, 0.025), false);
      d.scale.set(1, 0.6, 0.3);
    }
  const bb = new T.Box3().setFromObject(p.model);
  const sz = bb.getSize(V3());
  const around = (n, geo, m, sc) => {
    for (let i = 0; i < n; i++) {
      const o = mesh(p.model, geo, m, rr(bb.min.x, bb.max.x), rr(bb.min.y, bb.max.y), (rand() < 0.5 ? bb.max.z : bb.min.z) + rr(-0.004, 0.004), false);
      o.scale.setScalar(sc * rr(0.6, 1.3));
      o.rotation.set(rr(0, 3), rr(0, 3), rr(0, 3));
      o.position.divide(S);
    }
  };
  if (mx.paper) around(34, new T.BoxGeometry(1, 1, 0.15), std(0xffffff, 0.9), 0.012);
  if (mx.glitter) around(30, new T.OctahedronGeometry(1), std(0xffe27a, 0.15, 0.8, { emissive: 0xffc94a, emissiveIntensity: 0.5 }), 0.006);
  if (outcome === 'FOAM_PANIC' || it.foamed) {
    const m = F.mat.clone();
    m.color.copy(mx.foamColor);
    for (let i = 0; i < 7; i++) {
      const o = mesh(p.model, sphere(1, 12, 9), m, rr(bb.min.x, bb.max.x) / S.x, (bb.max.y - rr(0, 0.02)) / S.y, rr(-0.02, 0.03) / S.z, false);
      o.scale.set(1 / S.x, 1 / S.y, 1 / S.z).multiplyScalar(rr(0.012, 0.026));
    }
  }
  p.outcome = outcome;
  return p;
}

function beginUnload() {
  const mx = G.mix;
  let delay = 0;
  for (const it of G.load) {
    const wp = it.rest.getWorldPosition(V3());
    if (it.def.consume) {
      it.state = 'GONE';
      setTimeoutSim(delay, () => {
        it.rest.visible = false;
        burst(P, doorWorld(), 12, mx.foamColor, 0.6, 0.012, 0.6);
        sfx('fizz');
      });
      delay += 0.2;
      continue;
    }
    // a full pole: the oldest piece drops into the basket to make room
    const taken = new Set(G.hung.map((h) => h.slot).concat(G.flying.map((f) => f.slot)));
    let slot = -1;
    for (let i = 0; i < LINE.slots; i++) if (!taken.has(i)) (slot = i), (i = LINE.slots);
    if (slot < 0) {
      slot = G.cycle++ % LINE.slots;
      retire(slot);
    }
    const prod = makeProduct(it, mx, G.outcome);
    const hang = new T.Group();
    hang.add(prod.pivot);
    const sz = new T.Box3().setFromObject(prod.pivot).getSize(V3());
    const fit = Math.min(1.7, 0.27 / Math.max(sz.x, 0.05), 0.36 / Math.max(sz.y, 0.05));
    const drop = slot % 2 ? 0.07 : 0.0;
    prod.pivot.scale.setScalar(fit);
    prod.pivot.position.y = -sz.y * fit - 0.03 - drop;
    if (drop) mesh(hang, cyl(0.0015, 0.0015, drop + 0.01, 5), std(0xffffff, 0.6), 0, -0.03 - drop / 2, 0, false);
    prod.hangH = sz.y * fit;
    // clothespin
    const pin = group(hang, 0, -0.012 - drop, 0.0);
    const wood = std(0xe8c99a, 0.6);
    for (const dz of [-0.007, 0.007]) mesh(pin, rbox(0.014, 0.06, 0.008, 0.003), wood, 0, -0.01, dz);
    mesh(pin, new T.TorusGeometry(0.006, 0.002, 6, 12), metal(0xcccccc), 0, -0.005, 0).rotation.y = PI / 2;
    scene.add(hang);
    hang.position.copy(doorWorld());
    hang.scale.setScalar(0.4);
    const f = { hang, prod, slot, t: -delay, d: 1.0, p0: doorWorld(), p1: slotPos(slot), it };
    G.flying.push(f);
    setTimeoutSim(delay, () => {
      it.rest.visible = false;
      it.state = 'GONE';
      sfx('whoosh');
    });
    delay += 0.32;
  }
  if (G.outcome === 'HUNG') {
    K.pose = 'cheer';
    K.face = 'happy';
  } else {
    K.pose = 'panic';
    K.face = 'wow';
  }
}

const timers = [];
function setTimeoutSim(d, fn) {
  timers.push({ t: d, fn });
}
function stepTimers(dt) {
  for (let i = timers.length - 1; i >= 0; i--) {
    timers[i].t -= dt;
    if (timers[i].t <= 0) {
      const f = timers[i].fn;
      timers.splice(i, 1);
      f();
    }
  }
}

function stepFlying(dt) {
  for (const f of G.flying) {
    f.t += dt;
    const u = clamp(f.t / f.d);
    if (f.t < 0) {
      f.hang.visible = false;
      continue;
    }
    f.hang.visible = true;
    const e = smooth(u);
    f.hang.position.lerpVectors(f.p0, f.p1, e);
    f.hang.position.y += sin(u * PI) * 0.55;
    f.hang.scale.setScalar(mix(0.4, 1, smooth(u * 1.4)));
    f.hang.rotation.z = (1 - e) * 4;
    if (u >= 1) {
      f.done = true;
      f.hang.rotation.z = 0;
      G.hung.push({ hang: f.hang, prod: f.prod, slot: f.slot, id: f.it.id, outcome: f.prod.outcome, ph: rr(0, TAU), swing: 0.5 });
      burst(P, f.p1.clone().add(V3(0, -0.05, 0.05)), 8, f.prod.outcome === 'FOAM_PANIC' ? 0xffffff : 0xffe07a, 0.4, 0.01, 0.6);
      sfx('chime', f.slot);
    }
  }
  G.flying = G.flying.filter((f) => !f.done);
  const shake = G.wash && (M.state === 'SPIN' || M.state === 'WALK') ? G.wash.shake : 0;
  for (const h of G.hung) {
    h.swing = damp(h.swing, 0.05 + shake * 0.15, 0.8, dt);
    h.hang.rotation.z = sin(G.time * 1.6 + h.ph) * h.swing * 0.35;
    h.hang.rotation.y = -0.15 + sin(G.time * 0.7 + h.ph) * h.swing * 0.3;
  }
}

// ---- stage of the room -------------------------------------------------------
const BASKET = V3(-1.52, 0.26, -1.08);
function retire(slot) {
  const h = G.hung.find((q) => q.slot === slot);
  if (!h) return;
  G.hung = G.hung.filter((q) => q !== h);
  G.retiring.push({ h, t: 0, p0: h.hang.position.clone(), p1: BASKET.clone().add(V3(rr(-0.12, 0.12), Math.min(G.basket.length, 8) * 0.018, rr(-0.1, 0.1))) });
}
function stepRetiring(dt) {
  for (const r of G.retiring) {
    r.t += dt;
    const u = clamp(r.t / 0.9);
    r.h.hang.position.lerpVectors(r.p0, r.p1, smooth(u));
    r.h.hang.position.y += sin(u * PI) * 0.4;
    r.h.hang.scale.setScalar(mix(1, 0.6, u));
    r.h.hang.rotation.z = u * 2.2;
    if (u >= 1) {
      r.done = true;
      G.basket.push(r.h);
      if (G.basket.length > 10) G.basket.shift().hang.visible = false;
      sfx('tap');
    }
  }
  G.retiring = G.retiring.filter((r) => !r.done);
}
function stepFinale(dt) {
  stepRetiring(dt);
  if (G.phase !== 'FINALE') return;
  // after the celebration the room stays open for more washing
  if (G.time - G.finaleAt > 9) {
    G.phase = 'PLAY';
    K.pose = 'idle';
    refill();
    return;
  }
  K.pose = 'cheer';
  K.face = 'happy';
  G.confetti = (G.confetti || 0) + dt;
  if (G.confetti > 0.35) {
    G.confetti = 0;
    const cols = [0xff6b6b, 0xffd36a, 0x7ed957, 0x5bc8ff, 0xc38bff, 0xffffff];
    burst(P, V3(rr(LINE.x0, LINE.x1), LINE.y + 0.5, LINE.z + 0.4), 10, cols[Math.floor(rand() * 6)], 0.6, 0.011, 1.6, 0.4);
  }
  for (const h of G.hung) h.swing = Math.max(h.swing, 0.35);
}
function stepStage(dt) {
  if (G.stage === 0 && F.volume > 2.2) {
    G.stage = 1;
    G.stageAt = G.time;
    sfx('alarm');
  }
  const bub = G.stage >= 1 ? clamp(0.3 + F.volume / 10) : 0;
  drawBubbles(F, G.time, bub);
  const warm = G.stage === 2 ? 0.0 : 0;
  hemi.color.setHSL(mix(0.08, 0.8, G.stage >= 1 ? clamp(F.volume / 12) * 0.08 : 0), 0.6, 0.93);
}

// ---- camera ----------------------------------------------------------------
const CAM = {
  room: { t: V3(0.4, 0.7, -0.34), d: 4.25, yaw: 0.15, pitch: 0.35 },
  wash: { t: V3(-0.42, 0.52, -0.9), d: 2.35, yaw: 0.3, pitch: 0.2 },
  line: { t: V3(1.0, 1.18, -0.8), d: 3.4, yaw: 0.08, pitch: 0.14 },
  follow: { t: V3(0, 0.45, 0), d: 2.9, yaw: 0.22, pitch: 0.3 },
  finale: { t: V3(0.35, 1.0, -0.55), d: 4.7, yaw: 0.12, pitch: 0.24 },
};
const cam = { t: CAM.room.t.clone(), d: CAM.room.d, yaw: CAM.room.yaw, pitch: CAM.room.pitch, uy: 0, up: 0, view: 'room' };
function camGoal() {
  if (G.phase === 'FINALE') return CAM.finale;
  const s = M.state;
  if (s === 'CLOSE' || s === 'FILL' || s === 'SPIN' || s === 'DRAIN' || s === 'OPEN') return CAM.wash;
  if (s === 'WALK' || s === 'TIP' || s === 'DOWN' || s === 'RIGHT') {
    CAM.follow.t.copy(M.base.position).add(V3(0.2, 0.4, 0.1));
    return CAM.follow;
  }
  if (s === 'UNLOAD') return CAM.line;
  return CAM.room;
}
function stepCamera(dt) {
  const g = camGoal();
  cam.view = Object.keys(CAM).find((k) => CAM[k] === g);
  const k = 2.2;
  cam.t.x = damp(cam.t.x, g.t.x, k, dt);
  cam.t.y = damp(cam.t.y, g.t.y, k, dt);
  cam.t.z = damp(cam.t.z, g.t.z, k, dt);
  cam.d = damp(cam.d, g.d, k, dt);
  cam.yaw = damp(cam.yaw, g.yaw + cam.uy + (G.phase === 'FINALE' ? sin((G.time - G.finaleAt) * 0.3) * 0.22 : 0), k, dt);
  cam.pitch = damp(cam.pitch, clamp(g.pitch + cam.up, 0.02, 0.95), k, dt);
  applyCamera();
}
function applyCamera() {
  const cp = Math.cos(cam.pitch);
  camera.position.set(cam.t.x + cam.d * Math.sin(cam.yaw) * cp, cam.t.y + cam.d * Math.sin(cam.pitch), cam.t.z + cam.d * Math.cos(cam.yaw) * cp);
  camera.lookAt(cam.t);
  camera.updateMatrixWorld();
}

// ---- input -------------------------------------------------------------------
let W_ = 1,
  H_ = 1;
function toScreen(v) {
  const p = v.clone().project(camera);
  return { x: ((p.x + 1) / 2) * W_, y: ((1 - p.y) / 2) * H_, z: p.z };
}
function pxSize(world, r) {
  const d = camera.position.distanceTo(world);
  return (r / (d * Math.tan((camera.fov * PI) / 360))) * (H_ / 2);
}
function candCenter(c) {
  const h = (c.def.lay ? c.size.z : c.size.y) * ITEM_SCALE;
  return c.rest.position.clone().add(V3(0, h * 0.5 + 0.02, 0));
}
function pickCand(x, y) {
  let best = null,
    bd = 1e9;
  for (const c of G.cands) {
    if (c.state !== 'REST' || c.buried) continue;
    const w = candCenter(c);
    const s = toScreen(w);
    const d = Math.hypot(s.x - x, s.y - y);
    const lim = Math.max(pxSize(w, c.r * ITEM_SCALE) * 1.15, 46);
    if (d < lim && d / lim < bd) (bd = d / lim), (best = c);
  }
  return best && { c: best, score: bd };
}
function pickBlob(x, y) {
  let best = null,
    bd = 1e9;
  for (const b of F.blobs) {
    const w = V3(b.x, b.r * 0.5, b.z);
    const s = toScreen(w);
    const d = Math.hypot(s.x - x, s.y - y);
    const lim = Math.max(pxSize(w, b.r) * 1.1, 30);
    if (d < lim && d / lim < bd) (bd = d / lim), (best = b);
  }
  return best && { b: best, score: bd };
}
function dialScreen() {
  return toScreen(M.body.localToWorld(M.dialPos.clone()));
}
function doorScreen() {
  const c = doorWorld();
  return Object.assign(toScreen(c), { r: pxSize(c, HOLE_R + 0.04) });
}
function machineScreen() {
  const c = M.body.localToWorld(V3(0, MH / 2, 0));
  return Object.assign(toScreen(c), { r: pxSize(c, 0.5) });
}

const ptr = { id: null, kind: null, x0: 0, y0: 0, x: 0, y: 0, t0: 0, moved: 0, target: null, a0: 0, acc: 0, th0: 0 };
const ray = new T.Raycaster();
function pointerRay(x, y) {
  ray.setFromCamera(new T.Vector2((x / W_) * 2 - 1, -(y / H_) * 2 + 1), camera);
  return ray.ray;
}
function onDown(e) {
  if (ptr.id !== null) return;
  AU.wake();
  ptr.id = e.pointerId;
  cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
  ptr.x0 = ptr.x = e.clientX;
  ptr.y0 = ptr.y = e.clientY;
  ptr.t0 = performance.now();
  ptr.moved = 0;
  ptr.kind = 'orbit';
  ptr.target = null;
  G.idle = 0;
  hint.on = false;
  const x = e.clientX,
    y = e.clientY;
  if (M.state === 'DOWN') {
    const ms = machineScreen();
    if (Math.hypot(ms.x - x, ms.y - y) < ms.r * 1.1) {
      ptr.kind = 'right';
      return;
    }
  }
  if (M.state === 'LOAD' && G.phase === 'PLAY' && G.load.length > 0) {
    const ds = dialScreen();
    if (Math.hypot(ds.x - x, ds.y - y) < Math.max(pxSize(M.body.localToWorld(M.dialPos.clone()), 0.07), 44)) {
      ptr.kind = 'dial';
      ptr.a0 = Math.atan2(y - ds.y, x - ds.x);
      ptr.acc = 0;
      ptr.th0 = 0;
      ptr.dial = ds;
      sfx('tick');
      return;
    }
  }
  // the closer hit wins between a toy and a foam heap
  const hb = pickBlob(x, y);
  const hc = canLoad() ? pickCand(x, y) : null;
  if (hc && (!hb || hc.score <= hb.score)) {
    const c = hc.c;
    {
      ptr.kind = 'item';
      ptr.target = c;
      c.state = 'DRAG';
      c.shadow.visible = false;
      c.drag0 = c.rest.position.clone();
      const cc = candCenter(c);
      ptr.depth0 = cc.clone().sub(camera.position).dot(camera.getWorldDirection(V3()));
      ptr.dOff = c.rest.position.clone().sub(cc);
      sfx('tap');
      return;
    }
  }
  if (hb) {
    ptr.kind = 'foam';
    ptr.target = hb.b;
  }
}
function onMove(e) {
  if (e.pointerId !== ptr.id) return;
  const x = e.clientX,
    y = e.clientY;
  const dx = x - ptr.x,
    dy = y - ptr.y;
  ptr.x = x;
  ptr.y = y;
  ptr.moved = Math.max(ptr.moved, Math.hypot(x - ptr.x0, y - ptr.y0));
  if (ptr.kind === 'orbit') {
    cam.uy = clamp(cam.uy - dx * 0.004, -0.7, 0.7);
    cam.up = clamp(cam.up + dy * 0.003, -0.3, 0.45);
  } else if (ptr.kind === 'item') dragItem(ptr.target, x, y);
  else if (ptr.kind === 'dial') {
    const a = Math.atan2(y - ptr.dial.y, x - ptr.dial.x);
    let d = a - ptr.a0;
    if (d > PI) d -= TAU;
    if (d < -PI) d += TAU;
    ptr.a0 = a;
    ptr.acc += d;
    const th = clamp(ptr.acc / (PI * 1.5));
    if (Math.floor(th * 16) !== Math.floor(M.dialTurn * 16)) sfx('tick');
    setDial(M, th, 0.6);
  }
}
function dragItem(c, x, y) {
  const r = pointerRay(x, y);
  const door = doorScreen();
  const dd = Math.hypot(x - door.x, y - door.y),
    d0 = Math.max(Math.hypot(ptr.x0 - door.x, ptr.y0 - door.y), 1);
  const k = clamp(1 - dd / d0);
  const doorDepth = doorWorld().sub(camera.position).dot(camera.getWorldDirection(V3()));
  const depth = mix(ptr.depth0, doorDepth - 0.1, k);
  const dir = r.direction.clone();
  const fw = camera.getWorldDirection(V3());
  const t = depth / dir.dot(fw);
  const p = camera.position.clone().addScaledVector(dir, t).add(ptr.dOff.clone().multiplyScalar(1 - k));
  p.y = Math.max(p.y, 0.02);
  c.rest.position.copy(p);
  c.rest.rotation.z = sin(G.time * 8) * 0.08;
  M.gulp = Math.max(M.gulp || 0, dd < door.r * 1.6 ? 0.5 : 0);
}
function onUp(e) {
  if (e.pointerId !== ptr.id) return;
  const x = ptr.x,
    y = ptr.y;
  const tap = ptr.moved < 12 && performance.now() - ptr.t0 < 600;
  if (ptr.kind === 'item') {
    const c = ptr.target;
    const door = doorScreen();
    const inDoor = Math.hypot(x - door.x, y - door.y) < door.r * 1.45;
    if ((tap || inDoor) && canLoad()) toss(c);
    else {
      c.state = 'RETURN';
      c.fly = { t: 0, p0: c.rest.position.clone() };
      sfx('tap');
    }
  } else if (ptr.kind === 'dial') {
    const th = tap ? 0.12 : M.dialTurn;
    if (th >= 0.02) {
      setDial(M, th, 0);
      startWash(th);
    } else setDial(M, 0, 0);
  } else if (ptr.kind === 'right') {
    const dy = y - ptr.y0;
    if (dy < -60) {
      setState('RIGHT');
      sfx('heave');
      K.pose = 'push';
      K.face = 'wow';
    } else {
      M.rock = 0.6;
      sfx('thump');
    }
  } else if (ptr.kind === 'foam' && tap) {
    popBlob(ptr.target);
  }
  ptr.id = null;
  ptr.kind = null;
}
function popBlob(b) {
  const i = F.blobs.indexOf(b);
  if (i < 0) return;
  F.blobs.splice(i, 1);
  addPuddle(F, b.x, b.z, b.r * 1.45, b.color);
  burst(P, V3(b.x, b.r * 0.6, b.z), 18, b.color, 0.7, 0.012, 0.7);
  sfx('pop');
}
cv.addEventListener('pointerdown', onDown);
cv.addEventListener('pointermove', onMove);
cv.addEventListener('pointerup', onUp);
cv.addEventListener('pointercancel', (e) => {
  if (e.pointerId !== ptr.id) return;
  if (ptr.kind === 'item') {
    ptr.target.state = 'RETURN';
    ptr.target.fly = { t: 0, p0: ptr.target.rest.position.clone() };
  }
  if (ptr.kind === 'dial') setDial(M, 0, 0);
  ptr.id = null;
  ptr.kind = null;
});

// ---- hint hand -------------------------------------------------------------
const hint = { on: false, t: 0 };
hint.hand = (() => {
  const g = new T.Group();
  const m = std(0xffffff, 0.5, 0, { transparent: true, opacity: 0.85, depthTest: false, emissive: 0x555555 });
  const palm = mesh(g, sphere(1, 18, 14), m, 0, 0, 0, false);
  palm.scale.set(0.9, 1, 0.5);
  const idx = mesh(g, new T.CapsuleGeometry(0.28, 0.9, 6, 10), m, -0.2, 1.15, 0.05, false);
  for (let i = 0; i < 3; i++) mesh(g, sphere(0.34, 12, 10), m, 0.15 + i * 0.28 - 0.2, 0.75 - i * 0.05, 0.25, false);
  const th = mesh(g, new T.CapsuleGeometry(0.26, 0.5, 6, 10), m, -0.75, 0.2, 0.1, false);
  th.rotation.z = 0.9;
  g.traverse((o) => (o.renderOrder = 20));
  g.visible = false;
  scene.add(g);
  return g;
})();
function stepHint(dt) {
  G.idle += dt;
  let path = null;
  if (ptr.id === null && G.phase === 'PLAY' && G.idle > 3.2) {
    if (M.state === 'LOAD' && G.load.length === 0) {
      const c = G.cands.find((c) => c.state === 'REST' && !c.buried);
      if (c) {
        const a = toScreen(candCenter(c)),
          b = doorScreen();
        path = (u) => {
          const e = smooth(clamp(u * 1.3));
          return { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e) - sin(e * PI) * 60, press: u < 0.77 };
        };
      }
    } else if (M.state === 'LOAD' && G.load.length > 0) {
      const d = dialScreen();
      path = (u) => {
        const a = -PI * 0.75 + smooth(clamp(u * 1.25)) * PI * 1.2;
        return { x: d.x + cos(a) * 34, y: d.y + sin(a) * 34, press: u < 0.8 };
      };
    } else if (M.state === 'DOWN') {
      const m = machineScreen();
      path = (u) => ({ x: m.x, y: m.y + 40 - smooth(clamp(u * 1.3)) * 150, press: u < 0.77 });
    }
  }
  hint.on = !!path;
  hint.hand.visible = hint.on;
  if (!path) {
    hint.t = 0;
    return;
  }
  hint.t += dt;
  const u = (hint.t % 2.2) / 2.2;
  const p = path(u);
  const r = pointerRay(p.x + 8, p.y + 22);
  hint.hand.position.copy(r.origin).addScaledVector(r.direction, 1.2);
  hint.hand.quaternion.copy(camera.quaternion);
  hint.hand.scale.setScalar(0.022 * (p.press ? 0.92 : 1.05));
}

// ---- UI buttons ----------------------------------------------------------------
document.querySelector('#again').addEventListener('click', () => location.reload());
const muteBtn = document.querySelector('#mute');
muteBtn.addEventListener('click', () => {
  AU.wake();
  AU.setOn(!AU.on);
  muteBtn.classList.toggle('off', !AU.on);
});

// ---- frame -----------------------------------------------------------------------
function resize() {
  W_ = window.innerWidth;
  H_ = window.innerHeight;
  renderer.setSize(W_, H_, false);
  camera.aspect = W_ / H_;
  // keep the whole corner in view on narrower screens
  camera.fov = W_ / H_ < 1.3 ? 36 * (1.3 / (W_ / H_)) ** 0.7 : 36;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

const DT = 1 / 60;
function step(dt) {
  G.time += dt;
  stepTimers(dt);
  stepMachine(dt);
  stepDrumContents(dt);
  const obstacles = [
    { x: M.base.position.x + (M.state === 'DOWN' || M.state === 'TIP' ? 0.43 : 0), z: M.base.position.z, hw: M.state === 'DOWN' ? 0.45 : 0.32, hd: 0.32 },
    { x: K.root.position.x, z: K.root.position.z, hw: 0.14, hd: 0.12 },
    { x: 1.98, z: 0.62, hw: 0.3, hd: 0.26 },
    { x: -1.52, z: -1.08, hw: 0.27, hd: 0.27 },
    { x: 2.32, z: -1.18, hw: 0.17, hd: 0.17 },
  ];
  stepFoam(F, dt, obstacles);
  stepCandidates(dt);
  stepFlying(dt);
  stepParticles(P, dt);
  stepStage(dt);
  stepFinale(dt);
  // kid looks at whatever is happening
  const look = M.state === 'LOAD' ? (ptr.kind === 'item' ? ptr.target.rest.position : doorWorld()) : M.base.position.clone().add(V3(0, 0.5, 0.3));
  if (M.state === 'LOAD' && K.pose !== 'idle' && M.st > 2.5 && ptr.id === null) {
    K.pose = G.stage >= 1 ? 'point' : 'idle';
    K.face = G.stage >= 1 ? 'wow' : 'smile';
  }
  stepKid(K, dt, look);
  stepCamera(dt);
  stepHint(dt);
  // machine details
  M.gulp = damp(M.gulp || 0, 0, 5, dt);
  M.gasket.scale.setScalar(1 + M.gulp * 0.06);
  setDial(M, M.state === 'LOAD' ? M.dialTurn : damp(M.dialTurn, 0, 2, dt), M.state === 'LOAD' && G.load.length && ptr.kind !== 'dial' ? 0.35 + 0.35 * sin(G.time * 5) : 0);
  if (M.state === 'LOAD' && ptr.kind !== 'dial') M.dialTurn = damp(M.dialTurn, 0, 6, dt);
  const prog = M.state === 'SPIN' ? G.wash.t / SPIN_TIME : M.state === 'FILL' ? 0.05 : M.state === 'DRAIN' || M.state === 'OPEN' ? 1 : 0;
  setProgress(M, prog, M.state === 'WALK' || M.state === 'DOWN' ? G.time : 0);
  // toy chest lid pops when new things come out
  if (R.lid.userData.pop) {
    R.lid.userData.pop = Math.max(0, R.lid.userData.pop - dt * 2);
    R.lid.rotation.x = -1.95 + sin(R.lid.userData.pop * PI * 3) * 0.2 * R.lid.userData.pop;
  }
  AU.hum(M.omega, G.wash && (M.state === 'SPIN' || M.state === 'WALK') ? G.wash.shake : 0, M.foamLevel);
}

function draw() {
  drawDrum(M, G.time, G.mix ? G.mix.foamColor : null);
  drawFoam(F, G.time);
  renderer.render(scene, camera);
}

// adaptive resolution: keep the frame rate on tablets
let acc = 0,
  last = performance.now(),
  slow = 0,
  frames = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const el = Math.min((now - last) / 1000, 0.1);
  last = now;
  if (!VERIFY) {
    acc += el;
    let n = 0;
    while (acc >= DT && n < 4) {
      step(DT);
      acc -= DT;
      n++;
    }
    if (n === 4) acc = 0;
    frames++;
    if (el > 0.028) slow++;
    if (frames > 90) {
      if (slow > 40 && pixelRatio > 1) {
        pixelRatio = Math.max(1, pixelRatio - 0.25);
        renderer.setPixelRatio(pixelRatio);
        resize();
      }
      frames = 0;
      slow = 0;
    }
  }
  if (!VERIFY) draw();
}

refill();
for (const c of G.cands) {
  c.state = 'REST';
  c.rest.position.set(c.home.x, 0, c.home.z);
  c.rest.rotation.x = 0;
}
applyCamera();
requestAnimationFrame(loop);

// test access for the verification record (reads state, advances time)
window.__c283 = {
  renderer,
  G,
  M,
  F,
  K,
  cam,
  camera,
  step(sec) {
    const n = Math.round(sec / DT);
    for (let i = 0; i < n; i++) step(DT);
  },
  draw,
  doorScreen,
  dialScreen,
  machineScreen,
  candScreen: (id) => {
    const c = G.cands.find((c) => c.id === id && c.state === 'REST');
    return c ? toScreen(candCenter(c)) : null;
  },
  blobScreen: (i) => {
    const b = F.blobs[i];
    return b ? toScreen(V3(b.x, b.r * 0.5, b.z)) : null;
  },
  computeMix,
  classify,
};

/* Outcome rule evaluated by the running washer (stepWash / stepMachine):
 *   shake  → I·θ²·(1+0.9·slip); overload accumulates while shake > 1.
 *   overload > 0.4 s before the 6 s spin ends       → WALK → TIP → RAMPAGE
 *   otherwise at t = 6 s: overflow > 0.25            → FOAM_PANIC
 *                         overflow ≤ 0.25            → HUNG
 * classify() restates the same comparisons for the verification table; the
 * game itself never calls it. */
function classify(h) {
  if (h.outcome === 'RAMPAGE') return { id: 'RAMPAGE', cond: `shake ${h.peakShake.toFixed(2)} > 1 (overload > 0.4 s)` };
  if (h.overflow > 0.25) return { id: 'FOAM_PANIC', cond: `overflow ${h.overflow.toFixed(2)} > 0.25, shake ${h.peakShake.toFixed(2)} ≤ 1` };
  return { id: 'HUNG', cond: `overflow ${h.overflow.toFixed(2)} ≤ 0.25, shake ${h.peakShake.toFixed(2)} ≤ 1` };
}
