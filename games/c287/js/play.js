'use strict';
// あげないよ！ トルコアイス — the vendor offers, the hand comes, the ice slips away.

// ---------- renderer, scene, light ----------
const canvas = document.getElementById('play');
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
let dpr = Math.min(window.devicePixelRatio || 1, 2);
renderer.setPixelRatio(dpr);
const scene = new T.Scene();
buildMaterials();
scene.fog = new T.Fog(0xf2c8a2, 17, 58);
scene.add(makeSky());
scene.environment = makeEnvironment(renderer);
scene.add(new T.HemisphereLight(0xffe6c8, 0x5b3e30, 0.75));
const sun = new T.DirectionalLight(0xffd3a0, 2.7);
sun.position.set(-5.5, 8.5, 7);
sun.target.position.set(0, 0, -1.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 30 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.025;
scene.add(sun, sun.target);
const warm = new T.PointLight(0xffb36b, 2.6, 5, 2);
warm.position.set(0, 1.9, 0.15);
scene.add(warm);
makeGround(scene);
makeTown(scene);
makeFestoons(scene);
const stall = makeStall(scene);
const dress = makeDress(scene);
const confetti = makeConfetti(scene);
const camera = new T.PerspectiveCamera(45, 1, 0.1, 200);

// ---------- tuning ----------
const TOTAL = 24; // customers to serve
const POOL = 32; // people who can gather
const V_DROP = 2800; // finger speed (CSS px/s) that flings the scoop off the rod
const GRAB_R = 0.085; // metres between finger tips and the scoop
const TEASE_FOR_SHOW = 3; // teases before a catch counts as a proper show
const REGION = { x0: -1.3, x1: 1.3, z0: -1.15, z1: 0.3 };
const HOME = V(0.14, 1.36, -0.02);
const STAGE = [
  null,
  // 1: one slow hand
  { hands: 1, base: 0.6, grow: 0.12, speed: 0.42, windup: 0.8, turn: 0.7, over: 0.1, overGrow: 0.05, lead: 0.15 },
  // 2: both hands, arms that keep stretching
  { hands: 2, base: 0.92, grow: 0.24, speed: 0.46, windup: 0.66, turn: 1.1, over: 0.2, overGrow: 0.09, lead: 0.45, delay: 0.38 },
  // 3: many customers who walk round the stall
  { hands: 1, base: 0.84, grow: 0.16, speed: 0.5, windup: 0.6, turn: 1.6, over: 0.16, overGrow: 0.06, lead: 0.3 },
];
const stageOf = (n) => (n <= 7 ? 1 : n <= 15 ? 2 : 3);
const STATIONS = {
  front: { pos: V(0, 0, -0.8), face: V(0, 0, 1), via: [] },
  left: { pos: V(-1.62, 0, -0.02), face: V(1, 0, 0), via: [V(-1.05, 0, -1.6), V(-1.78, 0, -0.95)] },
  right: { pos: V(1.62, 0, -0.02), face: V(-1, 0, 0), via: [V(1.05, 0, -1.6), V(1.8, 0, -0.95)] },
  leftRear: { pos: V(-1.52, 0, 1.02), face: V(0.85, 0, -0.5).normalize(), via: [V(-1.05, 0, -1.6), V(-1.9, 0, -0.8), V(-2.0, 0, 0.45)] },
  rightRear: { pos: V(1.52, 0, 1.02), face: V(-0.85, 0, -0.5).normalize(), via: [V(1.05, 0, -1.6), V(1.92, 0, -0.8), V(2.0, 0, 0.45)] },
};
const EXIT = {
  front: [V(-1.0, 0, -1.4), V(-2.6, 0, -1.05), V(-3.6, 0, 0.8), V(-4.1, 0, 3.6), V(-4.3, 0, 7.5)],
  left: [V(-2.25, 0, 0.4), V(-3.4, 0, 1.5), V(-4.1, 0, 3.6), V(-4.3, 0, 7.5)],
  leftRear: [V(-2.3, 0, 1.3), V(-3.4, 0, 2.0), V(-4.1, 0, 3.6), V(-4.3, 0, 7.5)],
  right: [V(2.3, 0, 0.4), V(3.6, 0, 1.6), V(4.2, 0, 3.6), V(4.5, 0, 7.5)],
  rightRear: [V(2.3, 0, 1.3), V(3.6, 0, 2.0), V(4.2, 0, 3.6), V(4.5, 0, 7.5)],
};
// queue spots along a winding line into the street
const QP = (() => {
  const line = [V(0, 0, -1.75), V(0.1, 0, -2.55), V(0.5, 0, -3.3), V(1.15, 0, -3.95), V(1.95, 0, -4.45), V(2.85, 0, -4.85), V(3.8, 0, -5.2), V(4.7, 0, -5.6), V(5.3, 0, -6.3), V(5.6, 0, -7.2), V(5.75, 0, -8.1), V(5.8, 0, -9.2), V(5.8, 0, -10.6), V(5.8, 0, -12.2), V(5.8, 0, -13.6)];
  const out = [line[0].clone()];
  let acc = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i],
      L = a.distanceTo(b);
    let d = 0.72 - acc;
    while (d <= L) {
      out.push(V().lerpVectors(a, b, d / L));
      d += 0.72;
    }
    acc = L - (d - 0.72);
  }
  return out;
})();
const SPAWN = V(5.8, 0, -14.4);

// ---------- game state ----------
const G = {
  phase: 'INTRO',
  time: 0,
  introT: 0,
  served: 0,
  teases: 0,
  drops: 0,
  spawned: 0,
  lastSpawn: -9,
  needScoop: false,
  scoopAt: -1,
  results: [],
  trace: [],
  iceCount: 0,
  flourish: 0,
  shake: 0,
  endT: 0,
  fallen: [],
};
const rod = { P: HOME.clone(), target: HOME.clone(), vel: V(), prev: HOME.clone(), mode: 'FREE', t: 0, from: V(), tub: 0, stretch: 0 };
const ice = { state: 'NONE', obj: null, vel: V(), spin: V(), owner: null };
const input = { id: null, x: 0, y: 0, x0: 0, y0: 0, t0: 0, moved: 0, samples: [], speed: 0, lastT: 0 };

// rod and vendor
const rodMesh = new T.Mesh(GEO.cyl(10), MAT.chrome);
rodMesh.castShadow = true;
scene.add(rodMesh);
const rodEnd = new T.Mesh(GEO.sphere(10), MAT.brass);
rodEnd.scale.setScalar(0.022);
scene.add(rodEnd);
const rodTip = new T.Mesh(GEO.cone(10), MAT.brass);
rodTip.scale.set(0.014, 0.03, 0.014);
scene.add(rodTip);
const vendor = makePerson(
  { kind: 'adult', build: 1.16, tall: 1.03, skin: 0xe0a77e, hair: 0x2b1d14, hairStyle: 'short', top: 0xf6f1e6, bottom: 0x2f2f38, skirt: false, shoe: 0x2b1d14, hat: null, glasses: false, whiskers: false, balloon: null, bag: null, scarf: null },
  true
);
vendor.root.position.set(0.12, 0, 0.68);
vendor.root.rotation.y = PI;
scene.add(vendor.root);
const rodArm = vendor.arms[0]; // world +x side, nearest the camera
const freeArm = vendor.arms[1];

// customers
const folk = folkSpecs(POOL).map((s, i) => {
  const c = makePerson(s);
  Object.assign(c, {
    n: i + 1,
    state: 'OFF',
    pos: V(),
    face: V(0, 0, 1),
    path: null,
    pathI: 0,
    speed: s.kind === 'kid' ? 1.35 : s.kind === 'elder' ? 0.95 : 1.15,
    walkPh: rnd() * TAU,
    walking: false,
    spot: -1,
    stage: stageOf(i + 1),
    lean: 0,
    leanVis: 0,
    leanKick: 0,
    teases: 0,
    waitT: 0,
    station: null,
    sad: false,
    eager: 0,
    result: null,
    happyT: 0,
    cheerT: 0,
    moodT: 0,
    cone: null,
    maxLen: 0,
    hop: rnd() * TAU,
  });
  c.root.visible = false;
  scene.add(c.root);
  return c;
});
const stationBusy = () => {
  const b = {};
  for (const c of folk) if ((c.state === 'TO_STATION' || c.state === 'WAIT') && c.station) b[c.station] = c;
  return b;
};

// ---------- HUD ----------
const hud = {
  row: document.getElementById('cones'),
  hint: document.getElementById('hint'),
  tap: document.getElementById('taphint'),
  again: document.getElementById('again'),
  mute: document.getElementById('mute'),
  cones: [],
};
for (let i = 0; i < TOTAL; i++) {
  const d = document.createElement('i');
  d.className = 'cone' + (i === 7 || i === 15 ? ' gap' : '');
  d.innerHTML = '<svg viewBox="0 0 20 30"><path class="w" d="M4 12 L10 29 L16 12 Z"/><circle class="s" cx="10" cy="9" r="6.5"/></svg>';
  hud.row.appendChild(d);
  hud.cones.push(d);
}
function markHud(k, result) {
  const d = hud.cones[k - 1];
  if (d) d.classList.add(result === 'SERVED' ? 'star' : 'got');
}

// ---------- spawning and paths ----------
function spawnNext(force) {
  if (G.spawned >= POOL || G.phase === 'END') return null;
  const c = folk[G.spawned++];
  c.root.visible = true;
  c.snap = true;
  c.state = 'ARRIVE';
  c.pos.copy(SPAWN).add(V(rr(-0.2, 0.2), 0, rr(-0.3, 0.3)));
  c.spot = QP.length - 1;
  c.path = [QP[QP.length - 1].clone()];
  c.pathI = 0;
  G.lastSpawn = G.time;
  return c;
}
function queueList() {
  return folk.filter((c) => c.state === 'ARRIVE' || c.state === 'QUEUE' || c.state === 'QMOVE').sort((a, b) => a.n - b.n);
}
function refreshQueue() {
  const q = queueList();
  q.forEach((c, r) => {
    if (r < c.spot) {
      const old = c.spot;
      c.spot = r;
      if (c.state === 'QUEUE') {
        c.state = 'QMOVE';
        c.path = [];
        for (let i = old - 1; i >= r; i--) c.path.push(QP[i].clone());
        c.pathI = 0;
      } else if (c.state === 'ARRIVE' || c.state === 'QMOVE') {
        for (let i = old - 1; i >= r; i--) c.path.push(QP[i].clone());
      }
    }
  });
  // send the front of the queue to a free station
  const busy = stationBusy();
  const active = Object.keys(busy).length;
  const head = q[0];
  if (!head || head.state === 'ARRIVE' || head.spot > 1) return;
  const st = head.stage;
  const allowed = st < 3 ? ['front'] : head.n >= 21 ? ['leftRear', 'rightRear', 'front'] : ['left', 'right', 'front'];
  const cap = st < 3 ? 1 : 3;
  if (active >= cap) return;
  if (st < 3 && busy.front) return;
  const free = allowed.find((k) => !busy[k]);
  if (!free) return;
  head.state = 'TO_STATION';
  head.station = free;
  head.path = [...STATIONS[free].via.map((p) => p.clone()), STATIONS[free].pos.clone()];
  head.pathI = 0;
}
function walk(c, dt) {
  const tgt = c.path[c.pathI];
  if (!tgt) return true;
  const d = V(tgt.x - c.pos.x, 0, tgt.z - c.pos.z);
  const L = d.length();
  const step = c.speed * dt;
  c.walking = true;
  c.walkPh += dt * c.speed * 8.5;
  if (L > 1e-4) c.face.lerp(d.multiplyScalar(1 / L), damp(9, dt)).normalize();
  if (L <= step) {
    c.pos.set(tgt.x, 0, tgt.z);
    c.pathI++;
    if (c.pathI >= c.path.length) {
      c.walking = false;
      return true;
    }
  } else c.pos.addScaledVector(d, step);
  return false;
}

// ---------- the ice ----------
function newIce() {
  const f = FLAVOURS[G.iceCount % FLAVOURS.length];
  G.iceCount++;
  const o = makeIce(f, G.iceCount * 1.7);
  o.scale.setScalar(0.01);
  scene.add(o);
  ice.obj = o;
  ice.state = 'ROD';
  ice.born = G.time;
}
function placeIceOnRod(dt) {
  const o = ice.obj;
  const apex = V(rod.P.x, rod.P.y - 0.158, rod.P.z);
  o.position.copy(apex);
  const s = smooth((G.time - ice.born) / 0.3);
  o.scale.setScalar(Math.max(0.01, s));
  // squash and stretch with the pull of the rod
  const v = rod.vel;
  const sp = Math.min(v.length(), 4);
  o.rotation.set(clamp(v.z * 0.08, -0.35, 0.35), 0, clamp(-v.x * 0.08, -0.35, 0.35));
  const sc = o.userData.scoop;
  const st = rod.stretch;
  sc.scale.set(1 - st * 0.22, 1 + st * 0.55 + sp * 0.02, 1 - st * 0.22);
  sc.position.y = 0.158 + st * 0.02;
}

// ---------- reach logic (the chain) ----------
const _s = V(),
  _w = V(),
  _t = V();
function logTrace(e) {
  e.t = +G.time.toFixed(3);
  G.trace.push(e);
  if (G.trace.length > 400) G.trace.shift();
}
function iceOffered() {
  return ice.state === 'ROD' && rod.mode === 'FREE' && G.phase === 'PLAY';
}
function startWindup(c, arm, st) {
  arm.state = 'WINDUP';
  arm.t = 0;
  arm.windup = Math.max(0.36, st.windup - 0.045 * Math.min(c.lean, 6));
  c.moodT = 0;
  setMood(c, 'open');
}
function launch(c, arm, st, secondary) {
  const lean = Math.min(c.lean, 8);
  const aim = V().copy(rod.P).addScaledVector(rod.vel, st.lead * (secondary ? 1 : 0.5));
  arm.dir.subVectors(aim, arm.pos).normalize();
  arm.travel = 0;
  arm.maxTravel = arm.pos.distanceTo(aim) + st.over + st.overGrow * lean;
  arm.speed = st.speed * (1 + 0.1 * lean);
  arm.turn = st.turn * (1 + 0.12 * lean);
  arm.state = 'REACH';
  arm.t = 0;
  SFX.reach();
}
function dodge(c, arm) {
  c.teases++;
  G.teases++;
  c.lean++;
  c.leanKick = 1;
  c.moodT = 0.7;
  setMood(c, c.lean >= 3 ? 'frown' : 'o');
  const before = { lean: c.lean - 1, deco: dress.placed.length, queue: queueList().length };
  dress.add(G.time);
  dress.gust = 1;
  spawnNext();
  stall.bellVel += 5;
  G.flourish = 1;
  SFX.bell(1 + (G.teases % 5) * 0.06);
  SFX.whoosh(0.8);
  logTrace({ id: 'DODGED', n: c.n, stage: c.stage, teases: c.teases, lean: c.lean, zone: +(zoneOf(c) * 1).toFixed(3), decorations: dress.placed.length, queue: queueList().length, before });
  for (const q of folk) if (q.state === 'QUEUE' || q.state === 'QMOVE') q.cheerT = Math.max(q.cheerT, rr(0.2, 0.5));
}
function catchIce(c, arm) {
  ice.state = 'CAUGHT';
  ice.owner = c;
  c.cone = ice.obj;
  c.coneArm = arm;
  arm.state = 'HOLD';
  arm.t = 0;
  for (const q of folk)
    for (const a of q.arms)
      if (a !== arm && (a.state === 'REACH' || a.state === 'WINDUP')) {
        a.state = 'RETRACT';
      }
  c.result = c.teases >= TEASE_FOR_SHOW ? 'SERVED' : 'SNATCHED';
  c.state = 'HAPPY';
  c.happyT = 0;
  G.served++;
  G.results.push(c.result);
  markHud(G.served, c.result);
  if (c.result === 'SERVED') {
    dress.addRosette(G.time);
    confetti.burst(V(rod.P.x, 2.0, rod.P.z - 0.2), 90, 2.2, 2.6);
    SFX.cheer();
    for (const q of folk) if (q.state === 'QUEUE' || q.state === 'QMOVE' || q.state === 'WAIT') q.cheerT = rr(0.8, 1.3);
  } else SFX.caught();
  G.scoopAt = G.time + 0.55;
  logTrace({ id: 'CAUGHT', result: c.result, n: c.n, stage: c.stage, teases: c.teases, served: G.served });
}
function drop(reason, speed) {
  ice.state = 'FLY';
  const o = ice.obj;
  // the scoop is flung along the yank, up and over, and lands where it lands
  ice.vel.copy(rod.vel).setY(0).multiplyScalar(0.2);
  if (ice.vel.length() > 0.8) ice.vel.setLength(0.8);
  ice.vel.y = 1.9;
  ice.spin.set(rr(-8, 8), rr(-3, 3), rr(-8, 8));
  o.userData.scoop.scale.set(1, 1, 1);
  for (const c of folk) {
    if (c.state !== 'WAIT') continue;
    c.sad = true;
    setMood(c, 'frown');
    for (const a of c.arms) if (a.state === 'REACH' || a.state === 'WINDUP') a.state = 'RETRACT';
  }
  G.needScoop = true;
  G.drops++;
  G.shake = 0.4;
  SFX.drop();
  logTrace({ id: 'DROPPED', reason, speed: Math.round(speed) });
}
function zoneOf(c) {
  return c.maxLen * 0.92;
}
function restHand(c, arm, S, out) {
  // hands hang, or rise toward the ice when it is near
  const f = c.face,
    side = V(f.z, 0, -f.x).multiplyScalar(arm.side);
  const L = arm.Lu + arm.Lf;
  out.copy(S).addScaledVector(UP, -L * 0.9).addScaledVector(side, 0.05).addScaledVector(f, 0.05);
  if (c.eager > 0 && ice.state === 'ROD') {
    const toIce = _t.subVectors(rod.P, S).normalize();
    const lift = V().copy(S).addScaledVector(toIce, L * 0.55).addScaledVector(UP, -0.05);
    out.lerp(lift, smooth(c.eager) * 0.8);
  }
  return out;
}
function updateArm(c, arm, i, st, dt, zone, offered) {
  const S = shoulderWorld(c, arm, V());
  arm.cool -= dt;
  const rest = restHand(c, arm, S, _w);
  switch (arm.state) {
    case 'REST': {
      arm.pos.lerp(rest, damp(7, dt));
      if (!offered || c.sad) break;
      const d = S.distanceTo(rod.P);
      if (i === 0 && arm.cool <= 0 && d < zone) startWindup(c, arm, st);
      if (i === 1 && arm.cool <= 0) {
        const other = c.arms.find((a) => a !== arm);
        if (other.state === 'REACH' && other.t > st.delay && d < zone * 1.15) startWindup(c, arm, st);
      }
      break;
    }
    case 'WINDUP': {
      arm.t += dt;
      const toIce = V().subVectors(rod.P, S).normalize();
      const cock = V().copy(S).addScaledVector(toIce, 0.12).addScaledVector(UP, 0.1).addScaledVector(c.face, -0.06);
      arm.pos.lerp(cock, damp(9, dt));
      arm.dir.copy(toIce);
      if (!offered) {
        arm.state = 'RETRACT';
        break;
      }
      if (arm.t >= arm.windup) launch(c, arm, st, i === 1);
      break;
    }
    case 'REACH': {
      arm.t += dt;
      if (ice.state === 'ROD') {
        const want = V().subVectors(rod.P, arm.pos).normalize();
        const ang = arm.dir.angleTo(want);
        if (ang > 1e-4) arm.dir.lerp(want, Math.min(1, (arm.turn * dt) / ang)).normalize();
      }
      const sp = arm.speed * (0.35 + 0.65 * smooth(arm.t / 0.2));
      arm.pos.addScaledVector(arm.dir, sp * dt);
      arm.travel += sp * dt;
      let limit = false;
      const off = V().subVectors(arm.pos, S);
      if (off.length() > c.maxLen) {
        arm.pos.copy(S).addScaledVector(off.normalize(), c.maxLen);
        limit = true;
      }
      const tip = V().copy(arm.pos).addScaledVector(arm.dir, 0.06 * arm.hs);
      if (iceOffered() && tip.distanceTo(rod.P) < GRAB_R) catchIce(c, arm);
      else if (arm.travel >= arm.maxTravel || limit) {
        arm.state = 'CLUTCH';
        arm.t = 0;
        if (ice.state === 'ROD') dodge(c, arm);
      }
      break;
    }
    case 'CLUTCH':
      arm.t += dt;
      if (arm.t > 0.32) arm.state = 'RETRACT';
      break;
    case 'RETRACT':
      arm.pos.lerp(rest, damp(5, dt));
      if (arm.pos.distanceTo(rest) < 0.05) {
        arm.state = 'REST';
        arm.cool = 0.45;
      }
      break;
    case 'HOLD': {
      arm.t += dt;
      const f = c.face;
      const mouth = V().copy(c.head.getWorldPosition(V())).add(V(0, c.headCenter - 0.02, 0)).addScaledVector(f, 0.2);
      arm.pos.lerp(mouth.addScaledVector(UP, -0.08), damp(6, dt));
      arm.dir.copy(UP).addScaledVector(f, 0.4).normalize();
      break;
    }
  }
}

// ---------- per-customer update ----------
function updateFolk(c, dt) {
  if (c.state === 'OFF' || c.state === 'GONE') return;
  c.walking = false;
  c.cheerT -= dt;
  c.moodT -= dt;
  switch (c.state) {
    case 'ARRIVE':
    case 'QMOVE':
      if (walk(c, dt)) c.state = 'QUEUE';
      break;
    case 'QUEUE':
      c.face.lerp(V(-c.pos.x * 0.6, 0, -c.pos.z).normalize(), damp(2, dt)).normalize();
      break;
    case 'TO_STATION':
      if (walk(c, dt)) {
        c.state = 'WAIT';
        c.waitT = 0;
      }
      break;
    case 'WAIT':
      c.face.lerp(STATIONS[c.station].face, damp(6, dt)).normalize();
      break;
    case 'HAPPY':
      c.happyT += dt;
      if (c.happyT > (c.result === 'SERVED' ? 1.6 : 1.0)) {
        c.state = 'LEAVE';
        c.path = EXIT[c.station].map((p) => p.clone());
        c.pathI = 0;
        c.station = null;
      }
      break;
    case 'LEAVE':
      if (walk(c, dt)) {
        c.state = 'GONE';
        c.root.visible = false;
        if (c.cone) {
          scene.remove(c.cone);
          c.cone = null;
        }
      }
      break;
  }
  // body placement, lean and hop
  c.leanKick *= Math.exp(-dt * 4);
  const leanT = c.state === 'WAIT' || c.state === 'HAPPY' ? Math.min(c.lean, 7) : 0;
  c.leanVis += (leanT - c.leanVis) * damp(c.state === 'WAIT' ? 5 : 2, dt);
  const lv = c.leanVis + c.leanKick * 0.6;
  let y = 0;
  if (c.cheerT > 0) y = Math.abs(Math.sin(c.cheerT * 9)) * 0.08;
  if (c.state === 'HAPPY') y = Math.abs(Math.sin(c.happyT * (c.result === 'SERVED' ? 8 : 5))) * (c.result === 'SERVED' ? 0.16 : 0.05);
  if (c.state === 'QUEUE') y = Math.max(0, Math.sin(G.time * 3 + c.hop)) * 0.015 * (1 + Math.min(G.teases, 20) * 0.08);
  if (c.walking) y = Math.abs(Math.sin(c.walkPh)) * 0.025;
  const fwd = Math.min(lv, 6) * 0.034;
  c.root.position.set(c.pos.x + c.face.x * fwd, y + Math.min(lv, 3) * 0.012, c.pos.z + c.face.z * fwd);
  c.root.rotation.y = Math.atan2(c.face.x, c.face.z);
  c.torso.rotation.x = Math.min(lv, 7) * 0.072 + (c.spec.kind === 'elder' ? 0.1 : 0) - (c.state === 'HAPPY' && c.result === 'SERVED' ? 0.12 : 0);
  const sw = c.walking ? Math.sin(c.walkPh) * 0.55 : 0;
  c.legs[0].rotation.x = sw;
  c.legs[1].rotation.x = -sw;
  c.root.updateMatrixWorld(true);
  // head: watch the ice (or the floor where it fell)
  let look = null;
  if (ice.obj && (ice.state === 'ROD' || ice.state === 'FLY' || ice.state === 'FLOOR')) look = ice.obj.getWorldPosition(V()).add(V(0, 0.15, 0));
  if (c.cone) look = c.cone.getWorldPosition(V()).add(V(0, 0.2, 0));
  if (c.walking && !c.cone) look = V().copy(c.root.position).addScaledVector(c.face, 3).add(V(0, 1.2, 0));
  if (look) {
    const hp = c.head.getWorldPosition(V()).add(V(0, c.headCenter, 0));
    const d = c.torso.worldToLocal(look.clone()).sub(c.torso.worldToLocal(hp.clone()));
    const yaw = clamp(Math.atan2(d.x, d.z), -1.1, 1.1);
    const pitch = clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.6, 0.7);
    c.head.rotation.order = 'YXZ';
    c.head.rotation.y += (yaw - c.head.rotation.y) * damp(6, dt);
    c.head.rotation.x += (pitch - c.head.rotation.x) * damp(6, dt);
  }
  // blink
  c.blinkT -= dt;
  if (c.blinkT < 0) c.blinkT = rr(2, 5);
  c.eyes.scale.y = c.blinkT < 0.12 ? 0.15 : c.mood === 'o' || c.mood === 'open' ? 1.15 : 1;
  // mood
  if (c.moodT < 0 && c.state === 'WAIT' && !c.sad && !c.arms.some((a) => a.state === 'WINDUP' || a.state === 'REACH')) setMood(c, c.eager > 0.3 ? 'grin' : 'smile');
  if (c.state === 'HAPPY' || c.state === 'LEAVE') setMood(c, c.result === 'SERVED' ? 'grin' : 'smile');
  if (c.cheerT > 0 && c.state !== 'WAIT') setMood(c, 'grin');
  // arms
  const st = STAGE[c.stage];
  if (c.state === 'WAIT') {
    c.waitT += dt;
    // short customers stretch upward as far as tall ones reach forward
    const lift = Math.max(0, 1.22 - shoulderWorld(c, c.arms[0], V()).y) * 0.95;
    c.maxLen = st.base + st.grow * Math.min(c.lean, 8) + lift + Math.min(c.waitT * 0.012, 0.2);
    const offered = iceOffered();
    const zone = zoneOf(c);
    let near = 9;
    const order = c.arms.slice().sort((a, b) => shoulderWorld(c, a, V()).distanceTo(rod.P) - shoulderWorld(c, b, V()).distanceTo(rod.P));
    for (const a of order) near = Math.min(near, shoulderWorld(c, a, V()).distanceTo(rod.P));
    c.eager += ((offered ? clamp(1.5 - near / zone) : 0) - c.eager) * damp(5, dt);
    // the busy arm stays primary until it is back at rest
    if (c.primary && c.primary.state !== 'REST') order.sort((a) => (a === c.primary ? -1 : 1));
    c.primary = order[0];
    order.forEach((a, i) => {
      if (i < st.hands) updateArm(c, a, i, st, dt, zone, offered);
      else a.pos.lerp(restHand(c, a, shoulderWorld(c, a, V()), V()), damp(6, dt));
    });
  } else {
    c.eager = 0;
    for (const a of c.arms) {
      const S = shoulderWorld(c, a, V());
      if (a.state === 'HOLD') {
        updateArm(c, a, 0, st, dt, 0, false);
        continue;
      }
      a.state = 'REST';
      const rest = restHand(c, a, S, V());
      if (c.walking) rest.addScaledVector(c.face, Math.sin(c.walkPh) * 0.09 * a.side);
      if (c.cheerT > 0 || (c.state === 'HAPPY' && c.result === 'SERVED')) rest.copy(S).add(V(0, 0.38, 0)).addScaledVector(c.face, 0.05).add(V(c.face.z * a.side * 0.12, 0, -c.face.x * a.side * 0.12));
      if (c.snap) a.pos.copy(rest);
      a.pos.lerp(rest, damp(8, dt));
      a.dir.subVectors(a.pos, S).normalize();
    }
  }
  if (c.snap) for (const a of c.arms) a.pos.copy(restHand(c, a, shoulderWorld(c, a, V()), V()));
  c.snap = false;
  for (const a of c.arms) {
    const grip = a.state === 'CLUTCH' || a.state === 'HOLD';
    const d = a.state === 'REACH' || a.state === 'WINDUP' || a.state === 'CLUTCH' || a.state === 'HOLD' ? a.dir : V().subVectors(a.pos, shoulderWorld(c, a, V()));
    poseArm(c, a, a.pos, d, grip);
  }
  // the cone travels in a fist
  if (c.cone) {
    const a = c.coneArm;
    a.hand.updateMatrixWorld(true);
    const p = a.hand.localToWorld(V(0, 0.05, 0.01));
    c.cone.position.copy(p).add(V(0, -0.02, 0));
    c.cone.rotation.set(0, 0, 0);
    c.cone.scale.setScalar(1);
    const sc = c.cone.userData.scoop;
    sc.scale.lerp(V(1, 1, 1), damp(6, dt));
    if (c.state === 'LEAVE') sc.scale.multiplyScalar(1 - dt * 0.03);
  }
}

// ---------- the vendor and the rod ----------
function updateVendor(dt) {
  const vr = vendor.root;
  const tx = clamp(rod.P.x * 0.5 + 0.12, -0.55, 0.75);
  vr.position.x += (tx - vr.position.x) * damp(3, dt);
  const apex = V(rod.P.x, rod.P.y - 0.158, rod.P.z);
  const yaw = PI + clamp(Math.atan2(apex.x - vr.position.x, -(apex.z - vr.position.z)) * -0.25, -0.35, 0.35);
  vr.rotation.y += (yaw - vr.rotation.y) * damp(4, dt);
  G.flourish *= Math.exp(-dt * 2.2);
  vendor.torso.rotation.x = 0.06 + Math.sin(G.time * 14) * 0.03 * G.flourish;
  vendor.torso.rotation.z = Math.sin(G.time * 9) * 0.05 * G.flourish;
  vr.updateMatrixWorld(true);
  // a long rod slides through the fist; the fist stays in front of the chest
  const sh = shoulderWorld(vendor, rodArm, V());
  const toA = V().subVectors(apex, sh);
  const dA = toA.length();
  const dirA = toA.clone().normalize();
  const grip = V().copy(sh).addScaledVector(dirA, clamp(dA - 0.75, 0.24, 0.46));
  grip.y = Math.min(grip.y, mix(1.12, apex.y, 0.3));
  const rd = V().subVectors(apex, grip).normalize();
  const back = V().copy(apex).addScaledVector(rd, -1.3);
  segment(rodMesh, back, apex, 0.0105);
  rodEnd.position.copy(back);
  rodTip.position.copy(apex).addScaledVector(rd, -0.025);
  rodTip.quaternion.setFromUnitVectors(UP, rd);
  poseArm(vendor, rodArm, grip, rd, true);
  // the free hand rests on the counter, or flourishes after a tease
  const rest = V(vr.position.x - 0.3, 1.0, 0.36);
  const up = V(vr.position.x - 0.36 + Math.sin(G.time * 12) * 0.06, 1.72, 0.56);
  const fh = rest.lerp(up, smooth(G.flourish * 1.6));
  poseArm(vendor, freeArm, fh, V(0, G.flourish > 0.2 ? 1 : 0.2, -1).normalize(), false);
  // head follows the show; a cheeky grin after each tease
  const target = ice.obj ? ice.obj.getWorldPosition(V()).add(V(0, 0.15, 0)) : V(0, 1.4, -1);
  const hp = vendor.head.getWorldPosition(V()).add(V(0, vendor.headCenter, 0));
  const d = vendor.torso.worldToLocal(target.clone()).sub(vendor.torso.worldToLocal(hp));
  vendor.head.rotation.order = 'YXZ';
  vendor.head.rotation.y += (clamp(Math.atan2(d.x, d.z), -0.9, 0.9) - vendor.head.rotation.y) * damp(5, dt);
  vendor.head.rotation.x += (clamp(-Math.atan2(d.y, Math.hypot(d.x, d.z)), -0.5, 0.6) - vendor.head.rotation.x) * damp(5, dt);
  setMood(vendor, G.flourish > 0.15 ? 'grin' : ice.state === 'FLOOR' || ice.state === 'FLY' ? 'o' : 'smile');
  vendor.blinkT -= dt;
  if (vendor.blinkT < 0) vendor.blinkT = rr(2, 5);
  vendor.eyes.scale.y = vendor.blinkT < 0.12 ? 0.15 : 1;
  // bell swing
  stall.bellVel += -stall.bellSwing * 40 * dt;
  stall.bellVel *= Math.exp(-dt * 1.6);
  stall.bellSwing += stall.bellVel * dt;
  stall.bell.rotation.z = stall.bellSwing * 0.12;
}
function updateRod(dt) {
  if (rod.mode === 'FREE') {
    rod.P.lerp(rod.target, damp(24, dt));
  } else if (rod.mode === 'SCOOP') {
    rod.t += dt / 1.15;
    const tub = stall.tubs[rod.tub];
    const above = V().copy(tub.pos).add(V(0, 0.44, 0));
    const dip = V().copy(tub.pos).add(V(0, 0.17, 0));
    const lift = V().copy(tub.pos).add(V(0, 0.5, -0.05));
    const t = rod.t;
    if (t < 0.3) rod.P.lerpVectors(rod.from, above, smooth(t / 0.3));
    else if (t < 0.5) rod.P.lerpVectors(above, dip, smooth((t - 0.3) / 0.2));
    else if (t < 0.7) rod.P.lerpVectors(dip, lift, smooth((t - 0.5) / 0.2));
    else rod.P.lerpVectors(lift, HOME, smooth((t - 0.7) / 0.3));
    tub.open = smooth(clamp((t - 0.12) / 0.2)) * (1 - smooth(clamp((t - 0.72) / 0.2)));
    if (t >= 0.5 && ice.state !== 'ROD') {
      newIce();
      SFX.scoop();
    }
    if (t >= 1) {
      rod.mode = 'FREE';
      rod.target.copy(rod.P);
      for (const c of folk)
        if (c.sad) {
          c.sad = false;
          setMood(c, 'smile');
        }
    }
  }
  for (const tub of stall.tubs) tub.lid.rotation.x = -tub.open * 1.25;
  // velocity and stretch
  const v = V().subVectors(rod.P, rod.prev).multiplyScalar(1 / Math.max(dt, 1e-3));
  rod.vel.lerp(v, damp(18, dt));
  rod.prev.copy(rod.P);
  if (!G.manual && performance.now() - input.lastT > 90) input.speed *= Math.exp(-dt * 12);
  const st = clamp((input.speed - V_DROP * 0.5) / (V_DROP * 0.5));
  rod.stretch += (st - rod.stretch) * damp(20, dt);
}
function updateIce(dt) {
  if (!ice.obj) return;
  if (ice.state === 'ROD') placeIceOnRod(dt);
  else if (ice.state === 'FLY') {
    const o = ice.obj;
    ice.vel.y -= 9.8 * dt;
    o.position.addScaledVector(ice.vel, dt);
    o.rotation.x += ice.spin.x * dt;
    o.rotation.z += ice.spin.z * dt;
    const onCounter = Math.abs(o.position.x) < 1.17 && Math.abs(o.position.z) < 0.4;
    const floor = onCounter ? 0.975 : 0.0;
    if (o.position.y < floor + 0.03) land(o, floor);
  }
}
function land(o, floor) {
  ice.state = 'FLOOR';
  SFX.splat();
  const sc = o.userData.scoop;
  // cone rolls onto its side; the scoop slumps beside it
  o.position.y = floor + 0.045;
  o.rotation.set(0, rnd() * TAU, PI / 2 - 0.15);
  const w = sc.getWorldPosition(V());
  o.remove(sc);
  scene.add(sc);
  sc.position.set(w.x, floor + 0.028, w.z);
  sc.rotation.set(0, rnd() * TAU, 0);
  sc.scale.set(1.35, 0.55, 1.35);
  const puddle = new T.Mesh(GEO.cyl(24), o.userData.mat);
  puddle.scale.set(0.085, 0.006, 0.07);
  puddle.position.set(w.x, floor + 0.001, w.z);
  puddle.receiveShadow = true;
  scene.add(puddle);
  G.fallen.push(o, sc, puddle);
  while (G.fallen.length > 36) scene.remove(G.fallen.shift());
}
function startScoop(i) {
  rod.mode = 'SCOOP';
  rod.t = 0;
  rod.from.copy(rod.P);
  rod.tub = i;
  G.needScoop = false;
  G.scoopAt = -1;
  SFX.clink();
}

// ---------- input ----------
const _fw = V(),
  _rt = V();
function dragScale() {
  return 2.4 / Math.max(500, Math.min(innerHeight, innerWidth * 0.75));
}
function onDown(x, y, t, id) {
  if (input.id !== null) return;
  SFX.start();
  Object.assign(input, { id, x, y, x0: x, y0: y, t0: t, moved: 0, samples: [{ x, y, t }], speed: 0, lastT: t });
}
function onMove(x, y, t, id) {
  if (id !== input.id) return;
  const dx = x - input.x,
    dy = y - input.y;
  input.x = x;
  input.y = y;
  input.moved += Math.hypot(dx, dy);
  input.lastT = t;
  input.samples.push({ x, y, t });
  while (input.samples.length > 2 && t - input.samples[0].t > 80) input.samples.shift();
  const s0 = input.samples[0],
    span = (t - s0.t) / 1000;
  if (span > 0.008) input.speed = Math.hypot(x - s0.x, y - s0.y) / span;
  if (G.phase !== 'PLAY' || rod.mode !== 'FREE') return;
  camera.getWorldDirection(_fw);
  _fw.y = 0;
  _fw.normalize();
  _rt.crossVectors(_fw, UP);
  const k = dragScale();
  rod.target.addScaledVector(_rt, dx * k).addScaledVector(_fw, -dy * k);
  rod.target.x = clamp(rod.target.x, REGION.x0, REGION.x1);
  rod.target.z = clamp(rod.target.z, REGION.z0, REGION.z1);
  // a yank that is too violent flings the sticky scoop off the rod
  if (ice.state === 'ROD' && input.speed > V_DROP) drop('flick', input.speed);
  if (G.teases > 0) hud.hint.classList.remove('on');
}
function onUp(x, y, t, id) {
  SFX.start(); // iOS unlocks audio on the end of a touch
  if (id !== input.id) return;
  if (input.moved < 14 && t - input.t0 < 450) onTap(x, y);
  input.id = null;
  input.samples = [];
}
function screenOf(p) {
  const q = p.clone().project(camera);
  return { x: (q.x * 0.5 + 0.5) * innerWidth, y: (-q.y * 0.5 + 0.5) * innerHeight };
}
function onTap(x, y) {
  if (G.phase !== 'PLAY') return;
  if (G.needScoop && rod.mode === 'FREE' && (ice.state === 'FLOOR' || ice.state === 'FLY')) {
    let best = -1,
      bd = 1e9;
    stall.tubs.forEach((tub, i) => {
      const s = screenOf(V().copy(tub.pos).add(V(0, 0.15, 0)));
      const d = Math.hypot(s.x - x, s.y - y);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    const r = Math.max(70, innerHeight * 0.11);
    logTrace({ id: 'TAP', x: Math.round(x), y: Math.round(y), tubDist: Math.round(bd), accepted: bd < r });
    if (bd < r) startScoop(best);
  }
}
// each event carries its own time, so batched or coalesced moves keep their true speed
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  onDown(e.clientX, e.clientY, e.timeStamp, e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  if (evs.length > 1) for (const c of evs) onMove(c.clientX, c.clientY, c.timeStamp || e.timeStamp, e.pointerId);
  else onMove(e.clientX, e.clientY, e.timeStamp, e.pointerId);
});
canvas.addEventListener('pointerup', (e) => onUp(e.clientX, e.clientY, e.timeStamp, e.pointerId));
canvas.addEventListener('pointercancel', (e) => onUp(e.clientX, e.clientY, e.timeStamp + 9999, e.pointerId));
hud.mute.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  SFX.start();
  hud.mute.classList.toggle('off', SFX.toggle());
});
hud.again.addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  SFX.start();
  reset();
});

// ---------- camera ----------
const CAMS = [null, { pos: V(2.2, 2.45, 3.25), look: V(-0.3, 1.2, -0.85), fov: 43 }, { pos: V(2.35, 2.45, 3.45), look: V(-0.3, 1.25, -0.75), fov: 45 }, { pos: V(0.95, 3.95, 4.55), look: V(0, 1.0, -0.12), fov: 48 }];
const cam = { pos: CAMS[1].pos.clone(), look: CAMS[1].look.clone(), fov: 45, stage: 1 };
function updateCamera(dt) {
  let stage = 1;
  for (const c of folk) if (c.state === 'TO_STATION' || c.state === 'WAIT') stage = Math.max(stage, c.stage);
  if (G.phase === 'PLAY') cam.stage = Math.max(cam.stage, stage);
  const base = CAMS[cam.stage];
  const tp = V().copy(base.pos).add(V(rod.P.x * 0.22, 0, 0));
  const tl = V().copy(base.look).add(V(rod.P.x * 0.3, 0, (rod.P.z + 0.4) * 0.15));
  let fov = base.fov;
  if (G.phase === 'INTRO') {
    const k = smooth(G.introT / 2.8);
    tp.lerpVectors(V(-3.8, 6.2, 11), tp, k);
    tl.lerpVectors(V(0, 1.6, -3.5), tl, k);
    cam.pos.copy(tp);
    cam.look.copy(tl);
  } else if (G.phase === 'END') {
    const a = -0.5 + Math.min(G.endT * 0.25, 3.3);
    tp.set(Math.sin(a) * 5.3, 2.9 + Math.sin(G.endT * 0.3) * 0.25, Math.cos(a) * 5.3 - 0.4);
    tl.set(0, 1.55, -0.2);
    fov = 48;
    cam.pos.lerp(tp, damp(1.5, dt));
    cam.look.lerp(tl, damp(1.5, dt));
  } else {
    cam.pos.lerp(tp, damp(2.2, dt));
    cam.look.lerp(tl, damp(3, dt));
  }
  const aspect = innerWidth / innerHeight;
  cam.fov += ((aspect < 1.2 ? fov * 1.25 : fov) - cam.fov) * damp(2, dt);
  G.shake *= Math.exp(-dt * 6);
  camera.position.copy(cam.pos).add(V(Math.sin(G.time * 50) * G.shake * 0.03, Math.cos(G.time * 43) * G.shake * 0.02, 0));
  camera.fov = cam.fov;
  camera.updateProjectionMatrix();
  camera.lookAt(cam.look);
}

// ---------- hints without words ----------
function updateHints() {
  const showDrag = G.phase === 'PLAY' && G.teases === 0 && G.served === 0 && ice.state === 'ROD' && rod.mode === 'FREE';
  hud.hint.classList.toggle('on', showDrag);
  if (showDrag) {
    const s = screenOf(rod.P);
    hud.hint.style.transform = `translate(${s.x}px, ${s.y + 40}px)`;
  }
  const showTap = G.phase === 'PLAY' && G.needScoop && (ice.state === 'FLOOR' || ice.state === 'FLY');
  hud.tap.classList.toggle('on', showTap);
  if (showTap) {
    const s = screenOf(V().copy(stall.tubs[0].pos).add(V(0, 0.15, 0)));
    hud.tap.style.transform = `translate(${s.x}px, ${s.y}px)`;
  }
  hud.again.classList.toggle('pulse', G.phase === 'END' && G.endT > 3);
}

// ---------- main update ----------
function update(dt) {
  G.time += dt;
  if (G.phase === 'INTRO') {
    G.introT += dt;
    if (G.introT >= 2.8) G.phase = 'PLAY';
  }
  if (G.phase === 'END') G.endT += dt;
  updateRod(dt);
  refreshQueue();
  for (const c of folk) updateFolk(c, dt);
  updateVendor(dt);
  updateIce(dt);
  if (G.scoopAt > 0 && G.time >= G.scoopAt && rod.mode === 'FREE' && ice.state === 'CAUGHT') {
    G.scoopAt = -1;
    startScoop(rnd() < 0.5 ? 0 : 1);
  }
  // nobody left waiting? call another customer in from the street
  const q = queueList().length;
  const need = cam.stage >= 3 ? 3 : 2;
  if (G.phase === 'PLAY' && q < need && G.time - G.lastSpawn > 1.6) spawnNext();
  if (G.phase === 'PLAY' && G.served >= TOTAL && !folk.some((c) => c.state === 'HAPPY')) {
    G.phase = 'END';
    G.endT = 0;
    confetti.burst(V(0, 2.6, -0.3), 200, 2.8, 3.2);
    SFX.cheer();
    for (const c of folk) if (c.state === 'QUEUE' || c.state === 'QMOVE' || c.state === 'WAIT') c.cheerT = 99;
  }
  if (G.phase === 'END' && Math.floor(G.endT * 1.5) !== Math.floor((G.endT - dt) * 1.5)) confetti.burst(V(rr(-1, 1), 2.6, rr(-1, 0.5)), 24, 1.6, 2);
  dress.update(G.time, dt);
  confetti.update(dt);
  updateCamera(dt);
  updateHints();
}

// ---------- reset ----------
function reset() {
  for (const c of folk) {
    if (c.cone) scene.remove(c.cone);
    Object.assign(c, { state: 'OFF', path: null, spot: -1, lean: 0, leanVis: 0, teases: 0, waitT: 0, station: null, sad: false, result: null, cone: null, cheerT: 0 });
    c.root.visible = false;
    for (const a of c.arms) a.state = 'REST';
  }
  for (const o of G.fallen) scene.remove(o);
  if (ice.obj && ice.state !== 'CAUGHT') scene.remove(ice.obj);
  Object.assign(G, { phase: 'INTRO', introT: 0, served: 0, teases: 0, drops: 0, spawned: 0, lastSpawn: -9, needScoop: false, scoopAt: -1, results: [], iceCount: 0, fallen: [], endT: 0 });
  ice.state = 'NONE';
  ice.obj = null;
  rod.P.copy(HOME);
  rod.target.copy(HOME);
  rod.prev.copy(HOME);
  rod.mode = 'FREE';
  for (const tub of stall.tubs) tub.open = 0;
  cam.stage = 1;
  dress.placed.length = 0;
  dress.rosPlaced.length = 0;
  for (const k in dress.meshes) for (const m of dress.meshes[k]) m.count = 0;
  for (const s of dress.strings)
    if (s.mesh) {
      scene.remove(s.mesh);
      s.mesh = null;
    }
  for (const d of hud.cones) d.classList.remove('got', 'star');
  // the first customer is already at the counter, three more wait in line
  const first = spawnNext();
  first.state = 'WAIT';
  first.station = 'front';
  first.pos.copy(STATIONS.front.pos);
  first.face.set(0, 0, 1);
  for (let i = 0; i < 3; i++) {
    const c = spawnNext();
    c.state = 'QUEUE';
    c.spot = i;
    c.pos.copy(QP[i]);
  }
  newIce();
  ice.born = -1;
}

// ---------- loop ----------
function resize() {
  const w = innerWidth,
    h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();
let last = performance.now(),
  slow = 0,
  frames = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!G.manual) update(dt);
  renderer.render(scene, camera);
  // keep the frame rate smooth on tablets by trimming resolution
  frames++;
  slow = slow * 0.95 + (dt > 0.024 ? 1 : 0) * 0.05;
  if (frames > 90 && slow > 0.5 && dpr > 1.05 && !G.manual) {
    dpr = Math.max(1, dpr - 0.25);
    renderer.setPixelRatio(dpr);
    resize();
    slow = 0;
    frames = 0;
  }
}
reset();
requestAnimationFrame(frame);

// ---------- verification hooks (used by the browser checks in TRACE.md) ----------
window.C287 = {
  G,
  rod,
  ice,
  folk,
  dress,
  camera,
  renderer,
  reset,
  update,
  manual(on) {
    G.manual = on;
  },
  step(sec, dt = 1 / 60) {
    for (let t = 0; t < sec - 1e-9; t += dt) update(dt);
  },
  touch(kind, x, y, t, id = 1) {
    if (kind === 'down') onDown(x, y, t, id);
    else if (kind === 'move') onMove(x, y, t, id);
    else onUp(x, y, t, id);
  },
  screenOf,
  snapshot() {
    const front = folk.find((c) => c.state === 'WAIT' || c.state === 'HAPPY');
    return {
      phase: G.phase,
      ice: ice.state,
      rodMode: rod.mode,
      needScoop: G.needScoop,
      teases: G.teases,
      served: G.served,
      drops: G.drops,
      decorations: dress.placed.length,
      rosettes: dress.rosPlaced.length,
      queue: queueList().length,
      spawned: G.spawned,
      camStage: cam.stage,
      customer: front && { n: front.n, state: front.state, lean: front.lean, teases: front.teases, zone: +zoneOf(front).toFixed(3), sad: front.sad, mood: front.mood, arms: front.arms.map((a) => a.state), holding: !!front.cone },
      P: rod.P.toArray().map((v) => +v.toFixed(3)),
    };
  },
};

// ---------- self-check: three inputs, three outcomes, and the lean chain ----------
// Runs the real input handler and update loop on a synthetic clock.
C287.verify = function () {
  const C = C287;
  const frame = 1000 / 60;
  const run = {};
  const begin = () => {
    C.manual(true);
    C.reset();
    C.step(3.2);
    run.tm = 100000;
    run.x = 600;
    run.y = 600;
    C.touch('down', run.x, run.y, run.tm);
  };
  const moveBy = (dy, frames) => {
    const y0 = run.y;
    for (let i = 1; i <= frames; i++) {
      run.tm += frame;
      run.y = y0 + (dy * i) / frames;
      C.touch('move', run.x, run.y, run.tm);
      C.step(1 / 60);
    }
  };
  // drag the finger until the tip reaches a world point (inverse of the drag mapping)
  const fingerTo = (p, frames = 30) => {
    const fw = V();
    camera.getWorldDirection(fw);
    fw.y = 0;
    fw.normalize();
    const rt = V().crossVectors(fw, UP);
    const d = V().subVectors(p, rod.target);
    d.y = 0;
    const k = dragScale();
    const dx = d.dot(rt) / k,
      dy = -d.dot(fw) / k;
    const x0 = run.x,
      y0 = run.y;
    for (let i = 1; i <= frames; i++) {
      run.tm += frame;
      run.x = x0 + (dx * i) / frames;
      run.y = y0 + (dy * i) / frames;
      C.touch('move', run.x, run.y, run.tm);
      C.step(1 / 60);
    }
  };
  const customer = () => folk.find((c) => c.state === 'WAIT');
  const waitForClose = () => {
    const c = customer();
    for (let k = 0; k < 600; k++) {
      C.step(1 / 60);
      run.tm += frame;
      const a = c.arms.find((q) => q.state === 'REACH');
      if (a && V().copy(a.pos).addScaledVector(a.dir, 0.06 * a.hs).distanceTo(rod.P) < 0.17) return a;
    }
    return null;
  };
  const outcomeAfter = (n0) => {
    for (let k = 0; k < 300 && G.trace.length === n0; k++) C.step(1 / 60);
    return G.trace.slice(n0).find((e) => e.id !== 'TAP');
  };
  const cases = [
    { input: '無操作（指を置いたまま 0 px）', dy: 0, frames: 0 },
    { input: '手前へ 200 px を 250 ms（800 px/s）', dy: 200, frames: 15 },
    { input: '手前へ 300 px を 83 ms（3600 px/s）', dy: 300, frames: 5 },
  ];
  const rows = cases.map((cs) => {
    begin();
    moveBy(-150, 36); // offer: push the ice toward the customer
    const before = C.snapshot();
    const arm = waitForClose();
    const armAtInput = arm && arm.state;
    const n0 = G.trace.length;
    const t0 = run.tm;
    if (cs.frames) moveBy(cs.dy, cs.frames);
    const speed = cs.frames ? Math.round(cs.dy / ((run.tm - t0) / 1000)) : 0;
    const out = outcomeAfter(n0);
    const now = C.snapshot();
    C.step(30); // leave it alone: nothing is corrected automatically
    const later = C.snapshot();
    C.touch('up', run.x, run.y, run.tm + 5000);
    return {
      input: cs.input,
      fingerSpeed: speed,
      armState: armAtInput,
      condition:
        out.id === 'DROPPED'
          ? `${speed} > V_DROP(${V_DROP})`
          : out.id === 'CAUGHT'
          ? `${speed} ≤ ${V_DROP} かつ 指先と球の距離 < ${GRAB_R}`
          : `${speed} ≤ ${V_DROP} かつ 伸ばし切り（travel ≥ maxTravel または |手−肩| ≥ maxLen）`,
      state: out.id === 'CAUGHT' ? 'CAUGHT/' + out.result : out.id,
      before: { ice: before.ice, lean: before.customer.lean, decorations: before.decorations, queue: before.queue },
      after: { ice: now.ice, lean: now.customer && now.customer.lean, mood: now.customer && now.customer.mood, holding: now.customer && now.customer.holding, decorations: now.decorations, queue: now.queue, needScoop: now.needScoop, rod: now.rodMode, served: now.served },
      after30s: { ice: later.ice, needScoop: later.needScoop, served: later.served, rod: later.rodMode },
    };
  });
  // chain: A (offer) → B (hand) → C (lean) → A's trigger distance grows
  begin();
  const c = customer();
  const S = shoulderWorld(c, c.arms[0], V());
  const z0 = zoneOf(c);
  // a point on the line from the shoulder toward the vendor, just outside the first zone
  const toV = V(0 - S.x, 0, 0.2 - S.z).normalize();
  const probe = (dist) => {
    const flat = Math.sqrt(Math.max(0, dist * dist - (1.36 - S.y) ** 2));
    return V(S.x + toV.x * flat, 1.36, S.z + toV.z * flat);
  };
  const p1 = probe(z0 + 0.06);
  fingerTo(p1, 30);
  C.step(2.5);
  const triggeredBefore = c.arms.some((a) => a.state !== 'REST');
  fingerTo(probe(z0 - 0.2), 30);
  waitForClose();
  const n0 = G.trace.length;
  moveBy(200, 15);
  const first = outcomeAfter(n0);
  C.step(1.2);
  const z1 = zoneOf(c);
  fingerTo(p1, 30);
  let triggeredAfter = false;
  for (let k = 0; k < 150 && !triggeredAfter; k++) {
    C.step(1 / 60);
    triggeredAfter = c.arms.some((a) => a.state === 'WINDUP' || a.state === 'REACH');
  }
  C.touch('up', run.x, run.y, run.tm + 5000);
  const chain = {
    offeredAt: +S.distanceTo(p1).toFixed(3),
    zoneBefore: +z0.toFixed(3),
    triggeredBefore,
    dodge: first && first.id,
    leanAfter: c.lean,
    zoneAfter: +z1.toFixed(3),
    triggeredAfter,
  };
  const ids = rows.map((r) => r.state);
  const ok = new Set(ids).size === 3 && ids.includes('DODGED') && ids.includes('DROPPED') && ids.some((s) => s.startsWith('CAUGHT')) && !chain.triggeredBefore && chain.triggeredAfter;
  C.manual(false);
  C.reset();
  return { ok, rows, chain };
};
/*
  Three inputs during the same reach (customer 1, stage 1, the ice offered 150 px forward):
  1) no finger movement, 0 px/s      → tip within GRAB_R of the scoop           → CAUGHT/SNATCHED
     the cone moves into the customer's fist, they walk off, the vendor re-scoops, customer 2 steps up.
  2) 200 px toward the vendor in 250 ms, 800 px/s (≤ V_DROP) → the hand runs out of reach → DODGED
     the scoop stays on the rod, the customer leans in (lean 0→1, reach zone grows), an ornament
     drops onto the stall and one more person joins the queue; the next offer triggers from further.
  3) 300 px toward the vendor in 83 ms, 3600 px/s (> V_DROP) → the scoop flies off → DROPPED
     the cone and scoop lie on the counter, the rod is empty, the customer is sad and reaches for
     nothing; only a tap on a tub brings a new scoop. Nothing restores it by itself.
*/
