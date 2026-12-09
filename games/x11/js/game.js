'use strict';
(function () {
  const TAU = Math.PI * 2;
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d', { alpha: false });
  let W = 1, H = 1, DPR = 1, S0 = 1, CX = 0, CY = 0, F = 800, CAMOFF = 150, SUMCX = 1560;
  const D0 = 800, H0 = 245;
  const cam = { x: 0, h: H0, D: D0 };

  // ---------------- terrain ----------------
  const M0 = 1400, M1 = 1920, M2 = 2160, M3 = 2680, HM = 330;
  const START_X = 170, SUMMIT_X = 2040, TREE_X = 1000;
  const WORLD_L = -1500, WORLD_R = 4300;
  const ZF = 105, ZE = 270;
  function gz(z) { const a = Math.abs(z); if (a <= ZF) return 1; if (a >= ZE) return 0; return 0.5 + 0.5 * Math.cos(Math.PI * (a - ZF) / (ZE - ZF)); }
  function hBase(x) {
    if (x <= M0 || x >= M3) return 0;
    if (x < M1) { const t = (x - M0) / (M1 - M0); return HM * (1 - Math.cos(Math.PI * t)) / 2; }
    if (x <= M2) { const t = (x - M1) / (M2 - M1); return HM + 14 * Math.sin(Math.PI * t); }
    const t = (x - M2) / (M3 - M2); return HM * (1 + Math.cos(Math.PI * t)) / 2;
  }
  function hAt(x, z) {
    const b = hBase(x); if (b <= 0) return 0;
    const g = gz(z); if (g <= 0) return 0;
    const lump = (U.n1(x * 0.031 + z * 0.017 + 3.1) - 0.5) * 16 + (U.n1(x * 0.093 + z * 0.06 + 7.7) - 0.5) * 6;
    return Math.max(0, (b + lump * Math.min(1, b / 70)) * g);
  }
  function slopeAt(x, z) { return (hAt(x + 8, z) - hAt(x - 8, z)) / 16; }

  function P(x, y, z) { const k = F / (cam.D - z); return [CX + (x - cam.x) * k, CY + (cam.h - y) * k, k]; }

  // ---------------- static world ----------------
  const OBJ = [];
  const DRIFTS = [];
  const STATIC_DECALS = [];
  const CHUNKS = [];
  (function buildWorld() {
    const r = U.rng(2024);
    for (let x = WORLD_L; x < WORLD_R; x += 140 + r() * 170) OBJ.push({ t: 'ever', x, z: -1320 - r() * 260, v: (r() * 3) | 0, s: 0.6 + r() * 0.35, flip: r() < 0.5 });
    for (let x = WORLD_L + 80; x < WORLD_R; x += 650 + r() * 450) OBJ.push({ t: 'bareFar', x, z: -1080 - r() * 160, v: (r() * 2) | 0, s: 0.6 + r() * 0.2, flip: r() < 0.5 });
    for (let x = WORLD_L; x < WORLD_R; x += 300) OBJ.push({ t: 'fence', x, x1: x + 300, z: -900 });
    for (let x = WORLD_L + 200; x < WORLD_R; x += 430 + r() * 260) {
      if (x > 200 && x < 1150) continue;
      OBJ.push({ t: 'shrub', x, z: -730 - r() * 60, v: (r() * 2) | 0, s: 0.9 + r() * 0.4, flip: r() < 0.5 });
    }
    OBJ.push({ t: 'jungle', x: -180, z: -620 });
    OBJ.push({ t: 'slide', x: 420, z: -660 });
    OBJ.push({ t: 'swing', x: 960, z: -680 });
    OBJ.push({ t: 'lamp', x: 10, z: -270 });
    OBJ.push({ t: 'bench', x: 380, z: -270 });
    OBJ.push({ t: 'snowman', x: 680, z: -215 });
    OBJ.push({ t: 'bareNear', x: TREE_X, z: -200, v: 0, flip: false, dump: true });
    OBJ.push({ t: 'lamp', x: 1300, z: -300 });
    OBJ.push({ t: 'bareNear', x: -480, z: -280, v: 1, flip: true });
    OBJ.push({ t: 'bareNear', x: 3050, z: -300, v: 1, flip: false });
    OBJ.push({ t: 'bench', x: 3350, z: -260 });
    OBJ.push({ t: 'lamp', x: 2860, z: -420 });
    for (let x = WORLD_L; x < WORLD_R; x += 300 + r() * 360) OBJ.push({ t: 'grass', x, z: 340 + r() * 50, v: (r() * 3) | 0, s: 0.55 + r() * 0.3, flip: r() < 0.5 });
    OBJ.forEach((o) => { o.z0 = o.z; });

    for (let i = 0; i < 110; i++) {
      const x = WORLD_L + r() * (WORLD_R - WORLD_L), z = -680 + r() * 1050;
      if (hBase(x) > 0 && Math.abs(z) < ZE + 20) continue;
      DRIFTS.push({ x, z, w: 120 + r() * 280, a: 0.35 + r() * 0.4 });
    }
    // old boot prints of children who walked across the plaza
    const trail = (x0, z0, x1, z1, bend) => {
      const n = Math.floor(Math.hypot(x1 - x0, z1 - z0) / 24);
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const x = U.lerp(x0, x1, t) + Math.sin(t * Math.PI) * bend;
        const z = U.lerp(z0, z1, t) + Math.sin(t * Math.PI * 2) * bend * 0.2;
        const side = (i % 2) ? 6 : -6;
        if (hBase(x) > 0) continue;
        STATIC_DECALS.push({ t: 'boot', x: x + side * 0.3, z: z + side, r: 5 });
      }
    };
    trail(-500, 330, 1150, -560, 160);
    trail(450, 340, 1350, -420, -120);
    trail(-900, -500, 300, 360, 90);
    trail(2900, 340, 3600, -500, 100);
    // chunks of plowed snow on the mound
    for (let i = 0; i < 260; i++) {
      const x = M0 + 60 + r() * (M3 - M0 - 120), z = -ZE + 20 + r() * (ZE * 2 - 40);
      if (hAt(x, z) < 20) continue;
      CHUNKS.push({ t: 'chunk', x, z, r: 4 + r() * 9, b: r() });
    }
    // old sled grooves on the left slope
    for (let j = 0; j < 2; j++) {
      const zz = 120 + j * 50;
      for (let x = M0 + 60; x < M1 - 30; x += 14) STATIC_DECALS.push({ t: 'groove', x, z: zz + Math.sin(x * 0.01 + j) * 8, r: 9 });
    }
  })();

  // mound slices (precomputed heights + lighting)
  const MZ = []; for (let z = -ZE; z <= ZE; z += 18) MZ.push(z);
  const MX = []; for (let x = M0 - 6; x <= M3 + 6; x += 12) MX.push(x);
  const SUN_L = (() => { const v = [-0.6, 0.75, 0.28]; const L = Math.hypot(v[0], v[1], v[2]); return [v[0] / L, v[1] / L, v[2] / L]; })();
  const MOUND = MZ.map((z) => {
    const hs = MX.map((x) => hAt(x, z));
    const stops = [];
    for (let i = 0; i <= 12; i++) {
      const x = M0 + (M3 - M0) * i / 12;
      const dhx = (hAt(x + 8, z) - hAt(x - 8, z)) / 16, dhz = (hAt(x, z + 8) - hAt(x, z - 8)) / 16;
      let n = [-dhx, 1, -dhz]; const L = Math.hypot(n[0], n[1], n[2]); n = [n[0] / L, n[1] / L, n[2] / L];
      const dl = n[0] * SUN_L[0] + n[1] * SUN_L[1] + n[2] * SUN_L[2];
      const bo = 0.55 + 0.45 * n[1] + 0.08 * Math.max(0, -n[0]);
      const bs = U.clamp(0.25 + 0.2 * n[1] + 0.7 * Math.max(0, dl), 0, 1);
      // near the foot of the pile the snow blends into the flat ground colour
      const fb = U.sstep(3, 55, hBase(x) * gz(z));
      stops.push([U.mix([198, 208, 220], [244, 246, 250], bo), U.mix([168, 192, 228], [255, 253, 248], bs), fb]);
    }
    let jA = hs.length, jB = -1;
    hs.forEach((h, j) => { if (h > 0.3) { jA = Math.min(jA, j); jB = Math.max(jB, j); } });
    return { z, hs, stops, maxH: Math.max.apply(null, hs), jA: Math.max(0, jA - 1), jB: Math.min(hs.length - 1, jB + 1) };
  });

  // ---------------- sky layout ----------------
  const MASSES = [];
  const CUMULI = [];
  (function () {
    const r = U.rng(99);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 6; col++) {
      MASSES.push({ u: (col + 0.2 + r() * 0.6) / 5.2 - 0.08, v: (row + 0.15 + r() * 0.5) / 3.1, s: 1.0 + r() * 0.7, idx: (r() * 4) | 0, ph: r() * TAU });
    }
    [[0.05, 0.62], [0.52, 0.45], [0.74, 0.7], [0.95, 0.5]].forEach((q, i) => CUMULI.push({ u: q[0], v: q[1], s: 0.5 + r() * 0.35, idx: i % 3 }));
  })();

  // ---------------- state ----------------
  let st = null;
  const flakes = [];
  for (let i = 0; i < 170; i++) flakes.push({ x: Math.random(), y: Math.random(), d: 0.25 + Math.random() * 0.75, ph: Math.random() * TAU });

  function makeAnimal(sp, i) {
    return {
      sp, i, slot: i / 6 * TAU, x: 0, y: 0, z: 0, facing: 0, headYaw: 0, headYawT: 0, headPitch: 0, headPitchT: 0,
      sq: { v: 0, vel: 0 }, lean: 0, hop: 0, hopV: 0, hopDelay: -1, blink: 0, blinkT: U.rr(1, 4), breath: Math.random() * TAU,
      lookT: U.rr(1, 3.5), happy: 0, mouth: 0, mouthT: 0, snowCap: 0, capWob: 0, shakeT: -1, earTw: 0, earT: U.rr(2, 6),
      tailPh: Math.random() * TAU, scarfPh: Math.random() * TAU, step: 0, stepAmp: 0, breathT: U.rr(0.4, 3), shiv: 0,
      rOff: U.rr(-4, 4), cheer: 0, cheerPh: Math.random() * TAU, lookCam: 0,
      lx: 0, lz: 0, fromX: 0, fromZ: 0, fromF: 0, order: 0, slide: 0, sv: 0, sDelay: 0, sz: 0, landT: -1
    };
  }
  function makeBirds() {
    const b = [];
    for (let i = 0; i < 5; i++) {
      b.push({
        x: 480 + i * 30 + Math.random() * 25, z: 50 + Math.random() * 110, y: 0, state: 'ground', dir: Math.random() < 0.5 ? 1 : -1,
        peck: 0, peckT: U.rr(0.3, 2), hopT: U.rr(0.5, 2.5), hopY: 0, hopV: 0, flap: 0,
        fx: 0, fy: 0, fz: 0, tx: 0, ty: 0, tz: 0, ft: 0, fd: 1, delay: 0, peak: 140, stage: 0
      });
    }
    return b;
  }
  function newState() {
    return {
      t: 0, phase: 'play', introT: 0, w: 0, clearT: -1, warm: 0, pushes: 0, lastInput: 0,
      fade: 1, fadeDir: -1, treeDumped: false, dumpT: -1, summitT: 0, slideT: 0, landedT: -1,
      huddle: { X: START_X, tX: START_X, vx: 0, moveDelay: 0, rot: 0.45, rotV: 0, comp: { v: 0, vel: 0 }, lastPush: -9, queued: 0, slipT: -1, slip: 0, wigT: 3 },
      animals: An.SPECIES.map((sp, i) => makeAnimal(sp, i)),
      parts: [], decals: STATIC_DECALS.slice(), birds: makeBirds(), glints: [], clumps: [],
      snowman: { v: 0, vel: 0 }, chirpT: 4, steamT: 0, plopT: 0, fanfare: false, touch: [], sunDone: false
    };
  }

  // ---------------- resize ----------------
  function resize() {
    W = Math.max(1, window.innerWidth); H = Math.max(1, window.innerHeight);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    if (W * H * DPR * DPR > 3.0e6) DPR = Math.max(1, Math.sqrt(3.0e6 / (W * H)));
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    const land = W / H >= 1.15;
    S0 = land ? Math.min(H / 720, W / 1000) : Math.min(W / 600, H / 980);
    CY = Math.min(H - 435 * S0, H * 0.45);
    CX = W * (land ? 0.4 : 0.47);
    // narrow screens: keep the huddle nearer the middle and frame the summit tighter
    const nar = U.clamp((1.15 - W / H) / 0.6, 0, 1);
    CAMOFF = U.lerp(150, 75, nar);
    SUMCX = U.lerp(1560, 1820, nar);
    F = S0 * D0;
    Sp.buildFar(S0 * DPR);
  }

  // ---------------- particles ----------------
  function addP(p) { if (st.parts.length < 800) st.parts.push(p); }
  function puff(x, y, z, vx, vy, vz, size, life, alpha, grow) {
    addP({ k: 0, x, y, z, vx, vy, vz, g: -6, drag: 2.2, life, max: life, size, grow: grow || 1.6, a: alpha });
  }
  function flake(x, y, z, vx, vy, vz, size, life) {
    addP({ k: 1, x, y, z, vx, vy, vz, g: 520, drag: 1.2, life, max: life, size, grow: 0, a: 0.95, ph: Math.random() * TAU });
  }
  function snowBurst(x, y, z, dirx, dirz, power) {
    for (let i = 0; i < 3; i++) puff(x + U.rr(-8, 8), y + U.rr(2, 10), z + U.rr(-6, 6), dirx * U.rr(30, 80) * power, U.rr(30, 70) * power, dirz * U.rr(30, 80) * power, U.rr(16, 28), U.rr(0.7, 1.1), 0.5);
    for (let i = 0; i < 8; i++) {
      const sp = U.rr(40, 150) * power;
      flake(x + U.rr(-10, 10), y + 4, z + U.rr(-8, 8), dirx * sp + U.rr(-30, 30), U.rr(90, 230) * power, dirz * sp + U.rr(-30, 30), U.rr(1.4, 3.4), U.rr(0.7, 1.4));
    }
  }

  // ---------------- input ----------------
  const pointers = new Map();
  function screenToHit(px, py) {
    // returns what's under the finger: bird / animal / snowman / tree
    let best = null, bd = 1e9;
    for (const b of st.birds) {
      const p = P(b.x, b.y + 10, b.z);
      const d = Math.hypot(px - p[0], py - p[1]);
      if (d < Math.max(34, 40 * p[2]) && d < bd) { bd = d; best = { t: 'bird', b }; }
    }
    if (best) return best;
    for (const a of st.animals) {
      const info = An.headInfo(a);
      const p = P(a.x, a.y + info.top * 0.5, a.z);
      const d = Math.hypot(px - p[0], py - p[1]);
      if (d < 70 * p[2] && d < bd) { bd = d; best = { t: 'animal', a }; }
    }
    if (best) return best;
    const sm = OBJ.find((o) => o.t === 'snowman');
    const ps = P(sm.x, 100, sm.z);
    if (Math.abs(px - ps[0]) < 80 * ps[2] && Math.abs(py - ps[1]) < 110 * ps[2]) return { t: 'snowman' };
    for (const o of OBJ) {
      if (o.t !== 'bareNear') continue;
      const p0 = P(o.x, 0, o.z);
      const top = P(o.x, 1100, o.z);
      if (Math.abs(px - p0[0]) < 520 * p0[2] && py < P(o.x, 330, o.z)[1] && py > top[1]) return { t: 'tree', o, px, py };
    }
    return null;
  }
  function tapAt(px, py) {
    A.unlock();
    st.lastInput = st.t;
    const hit = screenToHit(px, py);
    for (let i = 0; i < 7; i++) st.touch.push({ x: px, y: py, vx: U.rr(-1, 1) * 90 * S0, vy: U.rr(-1.2, 0.2) * 90 * S0, life: U.rr(0.4, 0.8), s: U.rr(1.5, 3.5) * S0 });
    if (hit) {
      if (hit.t === 'bird') birdsFly([hit.b], true);
      else if (hit.t === 'animal') {
        const a = hit.a;
        a.lookCam = 2.2; a.happy = 1; a.hopDelay = 0.01; a.mouth = 1; a.mouthT = 0.5; a.earTw = 1;
        A.squeak(a.sp.voice);
      } else if (hit.t === 'snowman') {
        st.snowman.vel += 7;
        A.plop();
      } else if (hit.t === 'tree') {
        A.rustle();
        const o = hit.o;
        for (let i = 0; i < 26; i++) {
          const x = o.x + U.rr(-420, 420), y = U.rr(320, 820), z = o.z + U.rr(-40, 60);
          flake(x, y, z, U.rr(-20, 20), U.rr(-40, 10), U.rr(-10, 30), U.rr(1.5, 3.2), U.rr(1.5, 2.6));
        }
      }
    }
    push();
  }
  function onDown(e) {
    e.preventDefault();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, dist: 0 });
    tapAt(e.clientX, e.clientY);
  }
  function onMove(e) {
    const p = pointers.get(e.pointerId);
    if (!p) return;
    e.preventDefault();
    const d = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    p.dist += d; p.x = e.clientX; p.y = e.clientY;
    if (d > 2) st.touch.push({ x: p.x, y: p.y, vx: U.rr(-30, 30) * S0, vy: U.rr(-40, 10) * S0, life: U.rr(0.3, 0.6), s: U.rr(1.2, 2.8) * S0 });
    const step = 130 * S0;
    if (p.dist > step) { p.dist -= step; st.lastInput = st.t; push(); }
  }
  function onUp(e) { pointers.delete(e.pointerId); A.unlock(); }
  cv.addEventListener('pointerdown', onDown, { passive: false });
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());

  // ---------------- the push ----------------
  function push() {
    st.lastInput = st.t;
    if (st.phase === 'summit') {
      st.animals.forEach((a) => { a.hopDelay = 0.02 + a.order * 0.05; a.happy = 1; });
      A.squeak(st.animals[(Math.random() * 6) | 0].sp.voice);
      if (st.summitT > 5.5) startSlide();
      return;
    }
    if (st.phase === 'slide') {
      st.animals.forEach((a) => { if (a.slide === 2) { a.hopDelay = 0.02 + Math.random() * 0.15; a.happy = 1; } });
      A.squeak(st.animals[(Math.random() * 6) | 0].sp.voice);
      return;
    }
    const h = st.huddle;
    if (st.t - h.lastPush < 0.3) { h.queued = 1; return; }
    doPush();
  }
  function doPush() {
    const h = st.huddle;
    h.lastPush = st.t; h.queued = 0;
    st.pushes++;
    h.comp.vel += 4.4;
    const onSlope = h.X > M0 - 60;
    const step = onSlope ? 66 : 84;
    h.tX = Math.min(SUMMIT_X, h.tX + step);
    h.moveDelay = 0.11;
    if (onSlope && h.tX < SUMMIT_X - 1) { h.slipT = 0.6; h.slip = 10; }
    h.rotV += 0.45;
    A.push(1);
    for (const a of st.animals) {
      a.sq.vel += U.rr(2.6, 3.6);
      a.hopDelay = 0.12 + Math.random() * 0.1;
      if (Math.random() < 0.6) a.happy = 1;
      const th = a.slot + h.rot;
      const cx = Math.cos(th), cz = Math.sin(th);
      snowBurst(a.x + cx * 22, a.y, a.z + cz * 22, cx, cz, onSlope ? 1.1 : 1);
      // paw prints
      for (let s = -1; s <= 1; s += 2) {
        const fx = a.x + cx * 14 - cz * s * 15, fz = a.z + cz * 14 + cx * s * 15;
        st.decals.push({ t: 'paw', x: fx, z: fz, r: 6 });
      }
    }
    st.decals.push({ t: 'tramp', x: h.X, z: 0, r: 110 });
    if (st.decals.length > 1500) st.decals.splice(STATIC_DECALS.length, 60);
  }

  // ---------------- birds ----------------
  function birdTarget(b) {
    if (st.phase !== 'play') return null;
    const nx = b.x + U.rr(480, 600);
    if (b.x < M0 - 150) {
      if (nx < M0 - 180) return { x: nx, z: U.rr(60, 170) };
      return { x: SUMMIT_X + U.rr(40, 150), z: U.rr(-140, -100) };
    }
    if (b.x < M3) return { x: M3 + U.rr(140, 380), z: U.rr(-80, 160) };
    return null;
  }
  function birdsFly(list, tapped) {
    let any = false;
    for (const b of list) {
      if (b.state !== 'ground') continue;
      let tg = birdTarget(b);
      if (!tg) tg = { x: b.x + U.rr(-120, 120), z: U.clamp(b.z + U.rr(-60, 60), -150, 200) };
      b.state = 'fly'; b.fx = b.x; b.fy = b.y; b.fz = b.z; b.tx = tg.x; b.tz = tg.z; b.ty = hAt(tg.x, tg.z);
      b.ft = 0; b.fd = U.clamp(Math.abs(tg.x - b.x) / 300, 0.9, 2.4); b.delay = Math.random() * 0.25; b.peak = U.rr(110, 190);
      b.dir = tg.x >= b.x ? 1 : -1;
      any = true;
    }
    if (any) { A.flutter(); if (tapped || Math.random() < 0.5) A.chirp(0.05); }
  }
  function updateBirds(dt) {
    const h = st.huddle;
    for (const b of st.birds) {
      if (b.state === 'ground') {
        b.peckT -= dt;
        if (b.peckT <= 0) { b.peckT = U.rr(0.4, 1.8); b.peckA = 0.35; }
        if (b.peckA > 0) { b.peckA -= dt; b.peck = Math.sin((0.35 - b.peckA) / 0.35 * Math.PI); } else b.peck = 0;
        b.hopT -= dt;
        if (b.hopT <= 0) {
          b.hopT = U.rr(0.8, 2.8); b.hopV = 110;
          if (Math.random() < 0.3) b.dir *= -1;
          b.hopDX = b.dir * U.rr(4, 12);
        }
        if (b.hopV > 0 || b.hopY > 0) {
          b.hopV -= 900 * dt; b.hopY += b.hopV * dt;
          if (b.hopDX) b.x += b.hopDX * dt * 4;
          if (b.hopY <= 0) { b.hopY = 0; b.hopV = 0; b.hopDX = 0; }
        }
        b.y = hAt(b.x, b.z);
        if (st.phase === 'play' && h.X + 175 > b.x && b.x > h.X - 120) birdsFly([b], false);
      } else {
        if (b.delay > 0) { b.delay -= dt; continue; }
        b.ft += dt;
        const u = U.clamp(b.ft / b.fd, 0, 1);
        const e = U.ease(u);
        b.x = U.lerp(b.fx, b.tx, e); b.z = U.lerp(b.fz, b.tz, e);
        b.y = U.lerp(b.fy, b.ty, e) + Math.sin(u * Math.PI) * b.peak;
        b.flap += dt * (u > 0.85 ? 22 : 38);
        if (u >= 1) { b.state = 'ground'; b.y = b.ty; b.hopY = 0; b.peckT = 0.6; b.dir = Math.random() < 0.5 ? 1 : -1; }
      }
    }
    if (st.w > 0.5) {
      st.chirpT -= dt;
      if (st.chirpT <= 0) { st.chirpT = U.rr(3, 8); A.chirp(0.035); }
    }
  }

  // ---------------- events ----------------
  function startClearing() {
    st.clearT = 0;
    A.chime();
    A.setWind(0.02);
    st.animals.forEach((a) => { a.lookCam = 0; });
  }
  function startSummit() {
    st.phase = 'summit'; st.summitT = 0; st.fanfare = false;
    const sorted = st.animals.slice().sort((p, q) => p.x - q.x);
    sorted.forEach((a, j) => {
      a.order = j;
      a.lx = SUMMIT_X - 150 + j * 60; a.lz = 16 + ((j % 2) ? -16 : 12);
      a.fromX = a.x; a.fromZ = a.z; a.fromF = a.facing;
    });
    // birds come to the summit
    st.birds.forEach((b, i) => {
      b.state = 'fly'; b.fx = b.x; b.fy = b.y; b.fz = b.z;
      b.tx = SUMMIT_X - 160 + i * 75 + U.rr(-15, 15); b.tz = U.rr(-150, -110); b.ty = hAt(b.tx, b.tz);
      b.ft = 0; b.fd = U.rr(1.8, 2.6); b.delay = 0.8 + i * 0.15; b.peak = U.rr(120, 200);
      b.dir = b.tx >= b.x ? 1 : -1;
    });
  }
  function startSlide() {
    if (st.phase !== 'summit') return;
    st.phase = 'slide'; st.slideT = 0; st.landedT = -1;
    const sorted = st.animals.slice().sort((p, q) => q.x - p.x);
    sorted.forEach((a, j) => {
      a.sDelay = j * 0.55; a.slide = 0; a.sv = 0; a.landT = -1;
      a.sz = -70 + j * 30;
      a.fric = 1.1 + j * 0.32;
    });
  }
  function resetGame() {
    st = newState();
    st.fade = 1; st.fadeDir = -1;
    A.setWind(0.05);
  }

  // ---------------- update ----------------
  function update(dt) {
    st.t += dt;
    st.introT += dt;
    const h = st.huddle;

    // fade
    if (st.fadeDir < 0) st.fade = Math.max(0, st.fade - dt * 1.1);
    else if (st.fadeDir > 0) { st.fade = Math.min(1, st.fade + dt * 0.8); if (st.fade >= 1) { resetGame(); return; } }

    // weather change (the one big change)
    if (st.clearT < 0 && st.phase === 'play' && (st.pushes >= 5 || st.t > 36)) startClearing();
    if (st.clearT >= 0) {
      st.clearT += dt;
      st.w = U.ease(st.clearT / 4.2);
      st.warm = U.clamp((st.clearT - 1.4) / 3.2, 0, 1);
    }

    // huddle physics
    U.spring(h.comp, 0, 110, 10.5, dt);
    if (h.moveDelay > 0) { h.moveDelay -= dt; h.vx = 0; }
    else { const nx = U.damp(h.X, h.tX, 5.2, dt); h.vx = (nx - h.X) / Math.max(dt, 1e-4); h.X = nx; }
    if (h.slipT > 0) { h.slipT -= dt; if (h.slipT <= 0) h.tX -= h.slip; }
    h.rot += (0.075 + h.rotV) * dt;
    h.rotV = U.damp(h.rotV, 0, 2.2, dt);
    if (h.queued && st.t - h.lastPush > 0.3 && st.phase === 'play') doPush();

    // idle invitation
    const idle = st.t - st.lastInput;
    if (st.phase === 'play' && st.introT > 5 && idle > 6) {
      h.wigT -= dt;
      if (h.wigT <= 0) {
        h.wigT = 3.2;
        h.comp.vel += 1.3;
        const a = st.animals[(Math.random() * 6) | 0];
        a.lookCam = 2; a.hopDelay = 0.05; a.happy = 1;
      }
    }

    // tree dumps its snow
    if (!st.treeDumped && st.phase === 'play' && h.X > TREE_X - 60) {
      st.treeDumped = true; st.dumpT = 0;
      A.rustle();
      st.animals.forEach((a, i) => {
        st.clumps.push({ a, x: a.x + U.rr(-6, 6), z: a.z, y: a.y + U.rr(520, 620), vy: -U.rr(20, 80), delay: i * 0.07 + Math.random() * 0.12, hit: false });
      });
      for (let i = 0; i < 70; i++) flake(TREE_X + U.rr(-350, 350), U.rr(380, 760), U.rr(-140, 120), U.rr(-20, 20), U.rr(-60, 0), U.rr(-10, 10), U.rr(1.5, 3.5), U.rr(1.6, 2.6));
    }
    if (st.dumpT >= 0) {
      st.dumpT += dt;
      if (st.dumpT > 1.8 && st.dumpT - dt <= 1.8) { st.animals.forEach((a) => { a.shakeT = 0; }); A.shake(); }
    }
    st.plopT -= dt;
    for (let i = st.clumps.length - 1; i >= 0; i--) {
      const c = st.clumps[i];
      if (c.delay > 0) { c.delay -= dt; continue; }
      c.vy -= 950 * dt; c.y += c.vy * dt;
      c.x = U.damp(c.x, c.a.x, 3, dt); c.z = U.damp(c.z, c.a.z, 3, dt);
      const top = c.a.y + An.headInfo(c.a).top - 6;
      if (c.y <= top) {
        c.a.snowCap = 1; c.a.blink = 1; c.a.sq.vel += 2.2; c.a.happy = 0;
        for (let k = 0; k < 4; k++) puff(c.x, top + 8, c.z, U.rr(-50, 50), U.rr(20, 60), U.rr(-30, 30), U.rr(14, 22), 0.8, 0.6);
        for (let k = 0; k < 8; k++) flake(c.x, top + 6, c.z, U.rr(-90, 90), U.rr(60, 160), U.rr(-60, 60), U.rr(1.5, 3), 1);
        if (st.plopT <= 0) { A.plop(); st.plopT = 0.12; }
        st.clumps.splice(i, 1);
      }
    }

    // summit?
    if (st.phase === 'play' && h.X >= SUMMIT_X - 3) startSummit();
    if (st.phase === 'summit') {
      st.summitT += dt;
      if (!st.fanfare && st.summitT > 1.25) {
        st.fanfare = true;
        A.fanfare();
        st.animals.forEach((a) => {
          snowBurst(a.x, a.y, a.z, 0, 1, 1.6);
          for (let k = 0; k < 6; k++) flake(a.x + U.rr(-30, 30), a.y + 40, a.z, U.rr(-120, 120), U.rr(200, 380), U.rr(-60, 60), U.rr(1.5, 3.5), U.rr(1.2, 2));
        });
      }
      if (st.summitT > 12) startSlide();
    }
    if (st.phase === 'slide') {
      st.slideT += dt;
      let allLanded = true;
      st.animals.forEach((a) => { if (a.slide !== 2) allLanded = false; });
      if (allLanded) {
        if (st.landedT < 0) st.landedT = 0;
        st.landedT += dt;
        if (st.landedT > 4.5 && st.fadeDir === 0) st.fadeDir = 1;
      }
    }
    if (st.fade <= 0 && st.fadeDir < 0) st.fadeDir = 0;

    updateAnimals(dt);
    updateBirds(dt);
    updateParticles(dt);
    updateCamera(dt);
  }

  const SUN_YAW = Math.atan2(-0.8, -0.6);
  function updateAnimals(dt) {
    const h = st.huddle;
    const env = st;
    st.animals.forEach((a, idx) => {
      const sp = a.sp;
      // ---- positions by phase ----
      if (st.phase === 'play') {
        const th = a.slot + h.rot;
        const R = (76 + a.rOff) * (1 - 0.2 * h.comp.v);
        a.x = h.X + Math.cos(th) * R;
        a.z = Math.sin(th) * R * 0.92;
        a.facing = th + Math.sin(st.t * 0.7 + a.i) * 0.06;
        const sl = slopeAt(a.x, a.z);
        a.lean = -Math.cos(th) * h.comp.v * 0.8 + Math.atan(sl) * 0.35;
        const moving = Math.abs(h.vx) > 6;
        a.stepAmp = U.damp(a.stepAmp, moving ? 1 : 0, 8, dt);
        a.step += dt * 15;
      } else if (st.phase === 'summit') {
        const e = U.ease(U.inv(0, 1.3, st.summitT));
        a.x = U.lerp(a.fromX, a.lx, e); a.z = U.lerp(a.fromZ, a.lz, e);
        a.facing = U.lerpAngle(a.fromF, Math.PI / 2 + (a.order - 2.5) * 0.09, e);
        a.stepAmp = U.damp(a.stepAmp, e < 1 ? 1 : 0, 6, dt); a.step += dt * 14;
        a.lean = U.damp(a.lean, 0, 5, dt);
        if (st.summitT > 1.3) {
          a.cheer = U.damp(a.cheer, 1, 4, dt);
          a.cheerPh += dt * 4;
          const cyc = (st.summitT - 1.3) % 1.6;
          if (cyc < dt * 1.01 && st.summitT > 1.32) a.hopDelay = 0.02 + a.order * 0.09;
          a.mouth = U.damp(a.mouth, 0.8, 5, dt);
          if (Math.random() < dt * 0.6) a.happy = 1;
        }
      } else if (st.phase === 'slide') {
        if (st.slideT < a.sDelay) {
          a.cheer = U.damp(a.cheer, 0.6, 3, dt); a.cheerPh += dt * 4;
        } else if (a.slide === 0) {
          a.slide = 1; a.sv = 70;
          A.whoosh(1.5); A.squeak(sp.voice * 1.15);
        }
        if (a.slide === 1) {
          a.cheer = U.damp(a.cheer, 0.3, 3, dt);
          a.facing = U.lerpAngle(a.facing, 0.25, Math.min(1, dt * 5));
          const sl = slopeAt(a.x, a.z);
          if (a.x < M3 - 20) {
            a.sv = U.clamp(a.sv + (-sl * 560 - 25) * dt, 70, 560);
          } else {
            a.sv *= Math.exp(-a.fric * dt);
          }
          a.x += a.sv * dt;
          a.z = U.damp(a.z, a.sz, 1.4, dt);
          a.lean = U.damp(a.lean, -Math.atan(sl) * 0.75, 8, dt);
          a.happy = 1; a.mouth = 0.85;
          a.sq.v = U.damp(a.sq.v, 0.08, 6, dt);
          if (Math.random() < dt * 30) {
            puff(a.x + 20, hAt(a.x + 20, a.z) + 4, a.z, U.rr(30, 90), U.rr(20, 60), U.rr(-30, 30), U.rr(12, 22), 0.8, 0.45);
            flake(a.x + 24, hAt(a.x + 24, a.z) + 4, a.z, U.rr(60, 200), U.rr(60, 200), U.rr(-50, 50), U.rr(1.4, 3), U.rr(0.6, 1.1));
          }
          if (a.x > M3 - 20 && a.sv < 45) {
            a.slide = 2; a.landT = 0;
            snowBurst(a.x + 10, a.y, a.z, 1, 0, 1.4);
            A.plop(); a.hopDelay = 0.1; a.lookCam = 3;
          }
        } else if (a.slide === 2) {
          a.landT += dt;
          a.facing = U.lerpAngle(a.facing, Math.PI / 2, Math.min(1, dt * 3));
          a.lean = U.damp(a.lean, 0, 5, dt);
          a.cheer = U.damp(a.cheer, 0.5 + 0.5 * Math.sin(st.t * 2 + a.i), 3, dt); a.cheerPh += dt * 4;
          a.mouth = U.damp(a.mouth, 0.5, 3, dt);
        }
        a.stepAmp = U.damp(a.stepAmp, 0, 6, dt);
      }

      // hop
      if (a.hopDelay > 0) { a.hopDelay -= dt; if (a.hopDelay <= 0) a.hopV = U.rr(130, 175) * (st.phase === 'play' ? 1 : 1.35); }
      if (a.hopV !== 0 || a.hop > 0) {
        a.hopV -= 1100 * dt; a.hop += a.hopV * dt;
        if (a.hop <= 0) { a.hop = 0; a.hopV = 0; }
      }
      a.y = hAt(a.x, a.z) + a.hop;

      // squish
      U.spring(a.sq, 0, 140, 9, dt);

      // head look
      a.lookT -= dt;
      if (a.lookCam > 0) a.lookCam -= dt;
      if (a.lookT <= 0) {
        a.lookT = U.rr(1.5, 4);
        const r = Math.random();
        if (r < 0.38) a.lookCam = U.rr(1.2, 2.6);
        else a.headYawT = U.rr(-0.8, 0.8);
      }
      let yawT = a.headYawT, pitchT = 0;
      if (a.lookCam > 0 || st.phase !== 'play') yawT = U.clamp(U.wrapAngle(Math.PI / 2 - a.facing), -1.2, 1.2);
      if (st.clearT >= 0 && st.clearT < 2.6) { yawT = U.clamp(U.wrapAngle(SUN_YAW - a.facing), -1.2, 1.2); pitchT = 0.45; a.mouth = U.damp(a.mouth, 0.55, 6, dt); }
      if (st.clearT > 2.6 && st.clearT - dt <= 2.6) { a.hopDelay = 0.05 + a.i * 0.06; a.happy = 1; if (a.i % 2 === 0) A.squeak(sp.voice); }
      let shakeYaw = 0;
      if (a.shakeT >= 0) {
        a.shakeT += dt;
        const s = Math.max(0, 1 - a.shakeT / 0.95);
        shakeYaw = Math.sin(a.shakeT * 40) * 0.75 * s;
        a.lean += Math.sin(a.shakeT * 40 + 1) * 0.12 * s;
        if (a.snowCap > 0) {
          a.snowCap = Math.max(0, a.snowCap - dt * 1.7);
          const info = An.headInfo(a);
          if (Math.random() < 0.7) flake(a.x, a.y + info.top, a.z, U.rr(-160, 160), U.rr(40, 170), U.rr(-90, 90), U.rr(1.5, 3.2), U.rr(0.6, 1));
          if (Math.random() < 0.15) puff(a.x, a.y + info.top, a.z, U.rr(-60, 60), U.rr(10, 50), U.rr(-30, 30), U.rr(10, 18), 0.6, 0.5);
        }
        if (a.shakeT > 0.95) { a.shakeT = -1; a.happy = 1; a.hopDelay = 0.05; }
      }
      a.headYaw = U.damp(a.headYaw, yawT, 5, dt) ;
      a.headYawShake = shakeYaw;
      a.headPitch = U.damp(a.headPitch, pitchT, 4, dt);
      a.capWob += dt * 6;

      // blink, ears, tail, scarf, breath
      a.blinkT -= dt;
      if (a.blinkT <= 0) { a.blinkT = U.rr(2, 5); a.blink = 1; }
      a.blink = Math.max(0, a.blink - dt * 7);
      a.earT -= dt;
      if (a.earT <= 0) { a.earT = U.rr(2, 6); a.earTw = 1; }
      a.earTw = Math.max(0, a.earTw - dt * 4);
      const tailSpeed = sp.id === 'shiba' ? (a.happy > 0.3 || st.warm > 0.5 ? 14 : 5) : sp.id === 'fox' ? 2.2 : sp.id === 'cat' ? 1.6 : 3;
      a.tailPh += dt * tailSpeed;
      a.scarfPh += dt * (1.6 + Math.abs(st.huddle.vx) * 0.02);
      a.breath += dt * 2.2;
      a.happy = Math.max(0, a.happy - dt * 1.1);
      if (a.mouthT > 0) a.mouthT -= dt;
      else if (st.phase === 'play' && !(st.clearT >= 0 && st.clearT < 2.6)) a.mouth = U.damp(a.mouth, 0, 6, dt);
      a.shiv = (1 - st.warm) * Math.sin(st.t * 55 + a.i * 2.1) * 0.55 * (st.phase === 'play' ? 1 : 0);

      // breath puffs (cold air)
      a.breathT -= dt;
      if (a.breathT <= 0) {
        a.breathT = U.rr(2.2, 3.4);
        const hy = a.facing + a.headYaw;
        if (Math.sin(hy) > -0.45) {
          const info = An.headInfo(a);
          const k = 1 - 0.55 * st.warm;
          puff(a.x + Math.cos(hy) * info.fwd, a.y + info.mouth, a.z + Math.sin(hy) * info.fwd, Math.cos(hy) * 24, 10, Math.sin(hy) * 24, 7, 1.6, 0.42 * k, 3.2);
        }
      }
    });
  }

  function updateParticles(dt) {
    const ps = st.parts;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life -= dt;
      if (p.life <= 0) { ps.splice(i, 1); continue; }
      const dr = Math.exp(-p.drag * dt);
      p.vx *= dr; p.vz *= dr; p.vy = p.vy * dr - p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.k === 1) {
        const gy = hAt(p.x, p.z);
        if (p.y < gy) { ps.splice(i, 1); continue; }
      }
    }
    // steam when warm
    if (st.warm > 0.3 && st.phase === 'play') {
      st.steamT -= dt;
      if (st.steamT <= 0) {
        st.steamT = st.clearT < 14 ? 0.22 : 0.9;
        const h = st.huddle;
        addP({ k: 3, x: h.X + U.rr(-60, 60), y: hAt(h.X, 0) + U.rr(100, 140), z: U.rr(-30, 30), vx: U.rr(-6, 6), vy: U.rr(16, 26), vz: 0, g: 0, drag: 0.2, life: 2.6, max: 2.6, size: 26, grow: 2.4, a: 0.13 * st.warm });
      }
    }
    // glints in the sun
    if (st.w > 0.15) {
      while (st.glints.length < 70) {
        const sx = Math.random() * W, sy = CY + 8 + Math.random() * (H - CY - 8);
        const d = F * cam.h / Math.max(1, sy - CY);
        const z = cam.D - d;
        if (z < -160 || z > 360) { st.glints.push({ dead: true, life: 0 }); continue; }
        const x = cam.x + (sx - CX) * d / F;
        st.glints.push({ x, z, y: hAt(x, z) + 1, ph: Math.random() * TAU, life: U.rr(1, 4), sp: U.rr(2, 5) });
      }
      for (let i = st.glints.length - 1; i >= 0; i--) { const g = st.glints[i]; g.life -= dt; if (g.life <= 0) st.glints.splice(i, 1); }
    }
    // touch sparkles (screen space)
    for (let i = st.touch.length - 1; i >= 0; i--) {
      const t = st.touch[i];
      t.life -= dt;
      if (t.life <= 0) { st.touch.splice(i, 1); continue; }
      t.x += t.vx * dt; t.y += t.vy * dt; t.vy += 160 * S0 * dt;
    }
    if (st.touch.length > 120) st.touch.splice(0, st.touch.length - 120);
    // snow wobble
    U.spring(st.snowman, 0, 60, 4, dt);
    // falling snow
    const dens = 1 - st.w;
    for (const f of flakes) {
      f.y += dt * (0.045 + 0.085 * f.d) * (H / Math.max(H, 600)) ;
      f.x += dt * (Math.sin(st.t * 0.8 + f.ph) * 0.01 - 0.006) * f.d;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      if (f.x < -0.02) f.x += 1.04;
      if (f.x > 1.02) f.x -= 1.04;
    }
    st.snowDens = dens;
  }

  function updateCamera(dt) {
    const h = st.huddle;
    const onM = U.sstep(M0 - 300, M0 + 200, h.X);
    let tx = h.X + CAMOFF - 40 * onM * (CAMOFF / 150), th = H0 + hBase(h.X) * 0.9 + 60 * onM, tD = D0 + 180 * onM;
    if (st.phase === 'summit') {
      const e = U.ease(U.inv(1.0, 4.5, st.summitT));
      tx = U.lerp(tx, SUMCX, e); th = U.lerp(th, 560, e); tD = U.lerp(D0, 1450, e);
    } else if (st.phase === 'slide') {
      let sx = 0, n = 0;
      st.animals.forEach((a) => { if (a.slide > 0) { sx += a.x; n++; } });
      const mx = n ? sx / n : SUMMIT_X;
      tx = mx + 60; th = 300 + hBase(mx) * 0.55; tD = 1080;
    }
    if (st.introT < 4.8 && st.phase === 'play') {
      const e = U.ease(U.inv(1.3, 4.6, st.introT));
      cam.x = U.lerp(1150, tx, e); cam.h = U.lerp(440, th, e); cam.D = U.lerp(1850, tD, e);
      return;
    }
    const rate = st.phase === 'play' ? 3 : 1.6;
    cam.x = U.damp(cam.x, tx, rate, dt);
    cam.h = U.damp(cam.h, th, rate, dt);
    cam.D = U.damp(cam.D, tD, 1.5, dt);
  }

  // ---------------- render ----------------
  function drawSprite(s, x, y, z, sc, flip) {
    const p = P(x, y, z);
    const k = p[2] * sc;
    const w = s.w * k, hgt = s.h * k;
    const left = p[0] - s.ax * k, top = p[1] - s.ay * k;
    if (left > W || left + w < 0 || top > H || top + hgt < 0) return p;
    if (flip) {
      ctx.save(); ctx.translate(p[0], 0); ctx.scale(-1, 1);
      ctx.drawImage(s.c, -s.ax * k, top, w, hgt);
      ctx.restore();
    } else ctx.drawImage(s.c, left, top, w, hgt);
    return p;
  }
  const sunPos = () => [W * 0.3, Math.max(46 * S0, Math.min(CY * 0.3, H * 0.15))];

  // the sky (gradient, sun glow and the overcast cloud deck) is painted into a small cached image
  let skyC = null, skyG = null, skyW = -1, skyT = -9, skyKey = '';
  function paintSky(w) {
    const sc = 0.5 * DPR;
    const cw = Math.max(1, Math.ceil(W * sc)), ch = Math.max(1, Math.ceil((CY + 4) * sc));
    if (!skyC || skyC.width !== cw || skyC.height !== ch) { skyC = U.canvas(cw, ch); skyG = skyC.getContext('2d'); }
    const g0 = skyG;
    g0.setTransform(sc, 0, 0, sc, 0, 0);
    const top = U.mix([150, 160, 172], [56, 124, 206], w);
    const mid = U.mix([186, 193, 201], [118, 174, 228], w);
    const hor = U.mix([214, 218, 223], [216, 233, 246], w);
    const g = g0.createLinearGradient(0, 0, 0, CY);
    g.addColorStop(0, U.css(top)); g.addColorStop(0.62, U.css(mid)); g.addColorStop(1, U.css(hor));
    g0.fillStyle = g; g0.fillRect(0, 0, W, CY + 4);
    const [sx, sy] = sunPos();
    if (w > 0.01) {
      const R = Math.max(W, H) * 0.6;
      const sg = g0.createRadialGradient(sx, sy, 0, sx, sy, R);
      sg.addColorStop(0, 'rgba(255,250,232,' + (0.95 * w).toFixed(3) + ')');
      sg.addColorStop(0.06, 'rgba(255,244,214,' + (0.6 * w).toFixed(3) + ')');
      sg.addColorStop(0.3, 'rgba(255,236,200,' + (0.16 * w).toFixed(3) + ')');
      sg.addColorStop(1, 'rgba(255,236,200,0)');
      g0.fillStyle = sg; g0.fillRect(0, 0, W, CY + 4);
    }
    if (w < 0.999) {
      const push = Math.pow(w, 1.25) * Math.max(W, H) * 1.3;
      g0.globalAlpha = 1 - U.sstep(0.25, 1, w);
      for (const m of MASSES) {
        const scale = m.s * Math.max(W / 900, CY / 330 * 0.8);
        const mw = 760 * scale, mh = 330 * scale;
        let x = m.u * W + Math.sin(st.t * 0.04 + m.ph) * 24 * S0;
        let y = m.v * CY * 1.05 - mh * 0.15;
        const dx = x - sx, dy = y - sy, L = Math.hypot(dx, dy) || 1;
        x += dx / L * push; y += dy / L * push * 0.6;
        g0.drawImage(Sp.clouds[m.idx], x - mw / 2, y - mh / 2, mw, mh);
      }
      g0.globalAlpha = 1;
    }
  }
  let raysC = null;
  function makeRays() {
    const n = 512;
    raysC = U.canvas(n, n);
    const g = raysC.getContext('2d');
    g.translate(n / 2, n / 2);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU + (i % 2) * 0.07;
      const rg = g.createLinearGradient(0, 0, Math.cos(a) * n / 2, Math.sin(a) * n / 2);
      rg.addColorStop(0, 'rgba(255,246,220,0.5)'); rg.addColorStop(1, 'rgba(255,246,220,0)');
      g.fillStyle = rg;
      const wd = 0.035 + (i % 3) * 0.015;
      g.beginPath(); g.moveTo(0, 0);
      g.lineTo(Math.cos(a - wd) * n / 2, Math.sin(a - wd) * n / 2);
      g.lineTo(Math.cos(a + wd) * n / 2, Math.sin(a + wd) * n / 2);
      g.closePath(); g.fill();
    }
  }
  function drawSky() {
    const w = st.w;
    const key = W + 'x' + H + ':' + DPR;
    if (key !== skyKey || Math.abs(w - skyW) > 0.002 || st.t - skyT > 0.4 || st.t < skyT) {
      paintSky(w); skyKey = key; skyW = w; skyT = st.t;
    }
    ctx.drawImage(skyC, 0, 0, W, CY + 4);
    const [sx, sy] = sunPos();
    if (w > 0.01) {
      for (const c of CUMULI) {
        const span = W + 900 * S0;
        const x = ((c.u * span - st.t * 5 * S0 - cam.x * 0.03 * S0) % span + span) % span - 450 * S0;
        const s = c.s * S0;
        ctx.globalAlpha = w * 0.95;
        ctx.drawImage(Sp.cumulus[c.idx], x, c.v * CY - 240 * s, 640 * s, 300 * s);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(255,255,250,' + Math.min(1, w * 1.3).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(sx, sy, 24 * S0, 0, TAU); ctx.fill();
      const ray = Math.sin(U.clamp(st.clearT / 6, 0, 1) * Math.PI);
      if (ray > 0.02 && st.clearT < 6) {
        if (!raysC) makeRays();
        const R = Math.max(W, H) * 1.5;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = ray * 0.55;
        ctx.translate(sx, sy); ctx.rotate(st.t * 0.03);
        ctx.drawImage(raysC, -R, -R, R * 2, R * 2);
        ctx.restore();
      }
    }
  }

  function drawFar() {
    const kC = F / (cam.D + 16000), kM = F / (cam.D + 60000);
    if (Sp.mountains) {
      const yb = CY + cam.h * kM + 2 * S0;
      const x0 = W / 2 - 1300 * S0 - (cam.x - 1200) * kM;
      ctx.drawImage(Sp.mountains.c, x0, yb - 170 * S0, 2600 * S0, 170 * S0);
    }
    if (Sp.city) {
      const yb = CY + cam.h * kC + 3 * S0;
      const x0 = W / 2 - 1300 * S0 - (cam.x - 1200) * kC;
      ctx.drawImage(Sp.city.c, x0, yb - 200 * S0, 2600 * S0, 200 * S0);
      // haze at the horizon
      const hg = ctx.createLinearGradient(0, yb - 60 * S0, 0, yb + 4);
      const hc = U.mix([214, 219, 225], [222, 234, 246], st.w);
      hg.addColorStop(0, U.css(hc, 0)); hg.addColorStop(1, U.css(hc, 0.55));
      ctx.fillStyle = hg; ctx.fillRect(0, yb - 60 * S0, W, 64 * S0);
    }
  }

  function groundCols(w) {
    return [U.mix([210, 216, 224], [214, 228, 243], w), U.mix([226, 231, 237], [238, 244, 251], w), U.mix([237, 240, 244], [252, 252, 253], w)];
  }
  // the ground colour at a given screen row (same ramp as drawGround)
  function groundAtY(y, w) {
    const c = groundCols(w), t = U.clamp((y - CY) / Math.max(1, H - CY), 0, 1);
    return t < 0.22 ? U.mix(c[0], c[1], t / 0.22) : U.mix(c[1], c[2], (t - 0.22) / 0.78);
  }
  function drawGround() {
    const c = groundCols(st.w);
    const g = ctx.createLinearGradient(0, CY, 0, H);
    g.addColorStop(0, U.css(c[0])); g.addColorStop(0.22, U.css(c[1])); g.addColorStop(1, U.css(c[2]));
    ctx.fillStyle = g; ctx.fillRect(0, CY, W, H - CY);
  }

  function fore(z, y) { return U.clamp((cam.h - y) / (cam.D - z), 0.08, 0.7); }

  function drawDecal(d, y) {
    const p = P(d.x, y, d.z);
    if (p[0] < -200 || p[0] > W + 200 || p[1] > H + 40 || p[1] < CY - 400) return;
    const k = p[2], fo = fore(d.z, y);
    if (d.t === 'tramp') {
      const rx = d.r * k, ry = d.r * k * fo * 1.4;
      ctx.globalAlpha = 0.17;
      ctx.drawImage(Sp.shadow, p[0] - rx, p[1] - ry, rx * 2, ry * 2);
      ctx.globalAlpha = 1;
    } else if (d.t === 'chunk') {
      const rx = d.r * k, ry = d.r * k * 0.7;
      ctx.fillStyle = 'rgba(120,140,175,' + (0.16 + 0.08 * st.w).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(p[0] + rx * 0.25, p[1] + ry * 0.35, rx, ry * 0.8, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,' + (0.55 + 0.3 * d.b).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(p[0], p[1], rx * 0.9, ry * 0.75, 0, 0, TAU); ctx.fill();
    } else {
      const rx = d.r * k * (d.t === 'groove' ? 1.5 : 1), ry = Math.max(0.6, d.r * k * fo * (d.t === 'boot' ? 1.9 : 1.2));
      ctx.fillStyle = d.t === 'groove' ? 'rgba(110,135,175,0.16)' : 'rgba(105,128,165,0.26)';
      ctx.beginPath(); ctx.ellipse(p[0], p[1], rx, ry, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.ellipse(p[0], p[1] + ry * 0.55, rx * 0.8, ry * 0.4, 0, 0, Math.PI); ctx.fill();
    }
  }
  function drawShadowAt(x, z, r, alpha, y) {
    if (y === undefined) y = hAt(x, z);
    const p = P(x, y, z);
    const k = p[2], fo = fore(z, y);
    const rx = r * k, ry = Math.max(2, r * k * fo * 1.5);
    ctx.globalAlpha = alpha * (0.75 - 0.15 * st.w);
    ctx.drawImage(Sp.shadow, p[0] - rx, p[1] - ry * 0.8, rx * 2, ry * 2);
    if (st.w > 0.02) {
      ctx.globalAlpha = alpha * 0.6 * st.w;
      ctx.drawImage(Sp.shadow, p[0] - rx * 0.6, p[1] - ry * 0.5, rx * 2.6, ry * 1.8);
    }
    ctx.globalAlpha = 1;
  }

  function moundBucket(z) { return U.clamp(Math.floor((z + ZE) / 18), 0, MZ.length - 1); }

  function drawObj(o) {
    switch (o.t) {
      case 'ever': drawSprite(Sp.evergreen[o.v], o.x, 0, o.z, o.s, o.flip); break;
      case 'bareFar': drawSprite(Sp.bareFar[o.v], o.x, 0, o.z, o.s, o.flip); break;
      case 'bareNear': drawSprite(Sp.bareNear[o.v], o.x, 0, o.z, 1, o.flip); break;
      case 'shrub': drawSprite(Sp.shrub[o.v], o.x, 0, o.z, o.s, o.flip); break;
      case 'grass': drawSprite(Sp.grass[o.v], o.x, hAt(o.x, o.z), o.z, o.s, o.flip); break;
      case 'bench': drawSprite(Sp.bench, o.x, 0, o.z, 1, false); break;
      case 'lamp': drawSprite(Sp.lamp, o.x, 0, o.z, 1, false); break;
      case 'slide': drawSprite(Sp.slide, o.x, 0, o.z, 1, false); break;
      case 'jungle': drawSprite(Sp.jungle, o.x, 0, o.z, 1, false); break;
      case 'swing': {
        const p = drawSprite(Sp.swing, o.x, 0, o.z, 1, false);
        const k = p[2];
        if (p[0] < -300 * k || p[0] > W + 300 * k) break;
        for (let i = 0; i < 2; i++) {
          const ox = (i ? 95 : -95), topY = p[1] - 272 * k;
          const ang = Math.sin(st.t * 1.25 + i * 1.9) * 0.07;
          const L = 200 * k;
          const sx = p[0] + ox * k + Math.sin(ang) * L, sy = topY + Math.cos(ang) * L;
          ctx.strokeStyle = 'rgba(120,124,128,0.95)'; ctx.lineWidth = Math.max(1, 1.6 * k);
          ctx.beginPath();
          ctx.moveTo(p[0] + (ox - 24) * k, topY); ctx.lineTo(sx - 24 * k, sy);
          ctx.moveTo(p[0] + (ox + 24) * k, topY); ctx.lineTo(sx + 24 * k, sy);
          ctx.stroke();
          ctx.fillStyle = '#3d3f44'; ctx.fillRect(sx - 30 * k, sy - 3 * k, 60 * k, 7 * k);
          ctx.fillStyle = '#f7f9fc';
          ctx.beginPath(); ctx.ellipse(sx, sy - 3 * k, 29 * k, 6 * k, 0, Math.PI, TAU); ctx.fill();
        }
        break;
      }
      case 'snowman': {
        const p = drawSprite(Sp.snowman, o.x, 0, o.z, 1, false);
        const k = p[2];
        ctx.save();
        ctx.translate(p[0] + 2 * k, p[1] - 186 * k);
        ctx.rotate(st.snowman.v * 0.05);
        ctx.translate(0, -Math.abs(st.snowman.v) * 0.6 * k);
        const b = Sp.bucket;
        ctx.drawImage(b.c, -b.ax * k, -b.ay * k, b.w * k, b.h * k);
        ctx.restore();
        break;
      }
      case 'fence': {
        const p0 = P(o.x, 0, o.z), p1 = P(o.x1, 0, o.z);
        if (p1[0] < 0 || p0[0] > W) break;
        const k = p0[2];
        ctx.strokeStyle = '#6b5644'; ctx.lineWidth = Math.max(1, 5 * k);
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1] - 30 * k); ctx.lineTo(p1[0], p1[1] - 30 * k);
        ctx.moveTo(p0[0], p0[1] - 62 * k); ctx.lineTo(p1[0], p1[1] - 62 * k);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(250,252,255,0.95)'; ctx.lineWidth = Math.max(1, 3 * k);
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1] - 66 * k); ctx.lineTo(p1[0], p1[1] - 66 * k); ctx.stroke();
        for (let x = o.x; x < o.x1; x += 60) {
          const q = P(x, 0, o.z);
          ctx.fillStyle = '#5a4838'; ctx.fillRect(q[0] - 3.5 * k, q[1] - 74 * k, 7 * k, 74 * k);
          ctx.fillStyle = '#fafcff'; ctx.beginPath(); ctx.ellipse(q[0], q[1] - 75 * k, 6 * k, 3.4 * k, 0, 0, TAU); ctx.fill();
        }
        // snow bank at the fence foot
        ctx.fillStyle = 'rgba(244,247,251,0.9)';
        ctx.fillRect(p0[0], p0[1] - 8 * k, p1[0] - p0[0], 9 * k);
        break;
      }
    }
  }

  function drawSlice(i, w, bucket) {
    const sl = MOUND[i];
    const d = cam.D - sl.z;
    if (sl.maxH < 0.5 || d < 60) { if (bucket) bucket.forEach((f) => f()); return; }
    const k = F / d;
    const gy = CY + cam.h * k;
    const x0 = CX + (MX[0] - cam.x) * k, x1 = CX + (MX[MX.length - 1] - cam.x) * k;
    if (x1 < 0 || x0 > W || gy - sl.maxH * k > H + 4) { if (bucket) bucket.forEach((f) => f()); return; }
    // fill only the band between this slice's crest and the next (nearer) slice's crest: the nearer one covers the rest.
    // Only across the part where there is snow piled up, so the flat ground around the mound keeps its own colour.
    const nx = MOUND[i + 1];
    const hasN = nx && nx.maxH >= 0.5 && cam.D - nx.z > 60;
    const jA = hasN ? Math.min(sl.jA, nx.jA) : sl.jA, jB = hasN ? Math.max(sl.jB, nx.jB) : sl.jB;
    ctx.beginPath(); ctx.moveTo(CX + (MX[jA] - cam.x) * k, gy);
    for (let j = jA; j <= jB; j++) ctx.lineTo(CX + (MX[j] - cam.x) * k, CY + (cam.h - sl.hs[j]) * k);
    ctx.lineTo(CX + (MX[jB] - cam.x) * k, gy);
    if (hasN) {
      const k2 = F / (cam.D - nx.z);
      const gy2 = CY + cam.h * k2;
      ctx.lineTo(CX + (MX[jB] - cam.x) * k2, gy2);
      for (let j = jB; j >= jA; j--) ctx.lineTo(CX + (MX[j] - cam.x) * k2, CY + (cam.h - nx.hs[j]) * k2 + 1.5);
      ctx.lineTo(CX + (MX[jA] - cam.x) * k2, gy2);
    }
    ctx.closePath();
    const g = ctx.createLinearGradient(CX + (M0 - cam.x) * k, 0, CX + (M3 - cam.x) * k, 0);
    const gc = groundAtY(gy, w);
    for (let j = 0; j <= 12; j++) { const S = sl.stops[j]; g.addColorStop(j / 12, U.css(U.mix(gc, U.mix(S[0], S[1], w), S[2]))); }
    ctx.fillStyle = g; ctx.fill();
    // soft lit rim on top
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.06 + 0.08 * w).toFixed(3) + ')';
    ctx.lineWidth = Math.max(1, 1.2 * k);
    ctx.beginPath();
    for (let j = 1; j < MX.length - 1; j++) {
      const X = CX + (MX[j] - cam.x) * k, Y = CY + (cam.h - sl.hs[j]) * k + 1;
      if (j === 1) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
    }
    ctx.stroke();
    if (bucket) bucket.forEach((f) => f());
  }

  let gradeC = null, gradeW = -1, gradeKey = '';
  function drawGrade(w) {
    const key = W + 'x' + H;
    if (!gradeC || key !== gradeKey || Math.abs(w - gradeW) > 0.003) {
      const cw = Math.max(2, Math.ceil(W / 6)), ch = Math.max(2, Math.ceil(H / 6));
      if (!gradeC || gradeC.width !== cw || gradeC.height !== ch) gradeC = U.canvas(cw, ch);
      const g = gradeC.getContext('2d');
      g.setTransform(cw / W, 0, 0, ch / H, 0, 0);
      g.clearRect(0, 0, W, H);
      // cold grey-blue veil on the overcast day, a faint warm veil in the sun
      g.fillStyle = 'rgba(' + U.mix([96, 112, 138], [255, 214, 160], w).map((v) => v | 0).join(',') + ',' + U.lerp(0.26, 0.07, w).toFixed(3) + ')';
      g.fillRect(0, 0, W, H);
      const vg = g.createRadialGradient(W / 2, H * 0.55, Math.min(W, H) * 0.42, W / 2, H * 0.55, Math.max(W, H) * 0.85);
      vg.addColorStop(0, 'rgba(20,30,50,0)'); vg.addColorStop(1, 'rgba(20,30,50,' + (0.22 - 0.08 * w).toFixed(3) + ')');
      g.fillStyle = vg; g.fillRect(0, 0, W, H);
      gradeKey = key; gradeW = w;
    }
    ctx.drawImage(gradeC, 0, 0, W, H);
  }

  function render() {
    const w = st.w;
    const env = { w, warm: st.warm };
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawSky();
    drawFar();
    drawGround();

    // ---- ground-level marks ----
    for (const d of DRIFTS) {
      const p = P(d.x, 0, d.z);
      const ww = d.w * p[2];
      if (p[0] + ww < 0 || p[0] - ww > W || p[1] > H + 30) continue;
      const hh = ww * fore(d.z, 0) * 0.9;
      ctx.globalAlpha = d.a * (0.6 + 0.4 * w);
      ctx.drawImage(Sp.drift, p[0] - ww / 2, p[1] - hh * 0.55, ww, hh);
    }
    ctx.globalAlpha = 1;
    const buckets = new Array(MZ.length);
    const toBucket = (z, fn) => { const b = moundBucket(z); (buckets[b] || (buckets[b] = [])).push(fn); };
    for (const d of st.decals) {
      if (hBase(d.x) > 0 && Math.abs(d.z) < ZE) toBucket(d.z, () => drawDecal(d, hAt(d.x, d.z)));
      else drawDecal(d, 0);
    }
    for (const c of CHUNKS) toBucket(c.z, () => drawDecal(c, hAt(c.x, c.z) + 2));
    // static object shadows
    for (const o of OBJ) {
      if (o.t === 'bench') drawShadowAt(o.x + 10, o.z + 6, 150, 0.4, 0);
      else if (o.t === 'snowman') drawShadowAt(o.x + 6, o.z + 6, 75, 0.55, 0);
      else if (o.t === 'lamp') drawShadowAt(o.x, o.z, 30, 0.5, 0);
      else if (o.t === 'bareNear') drawShadowAt(o.x + 20, o.z + 10, 120, 0.35, 0);
    }
    // hint ring (invites the first tap / after idling)
    const h = st.huddle;
    if (st.phase === 'play' && st.introT > 4.5 && (st.pushes === 0 || st.t - st.lastInput > 6)) {
      const pulse = (st.t * 0.8) % 1;
      const p = P(h.X, hAt(h.X, 0), 0);
      const fo = fore(0, hAt(h.X, 0));
      for (let i = 0; i < 2; i++) {
        const u = (pulse + i * 0.5) % 1;
        const rr = (120 + 90 * u) * p[2];
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * (1 - u)).toFixed(3) + ')';
        ctx.lineWidth = 5 * p[2] * (1 - u) + 1;
        ctx.beginPath(); ctx.ellipse(p[0], p[1] + 4 * p[2], rr, rr * fo * 1.4, 0, 0, TAU); ctx.stroke();
      }
    }
    // animal & bird shadows
    for (const a of st.animals) {
      const gy = hAt(a.x, a.z);
      const r = a.sp.body.rx * a.sp.size * (1 - Math.min(0.5, a.hop / 80));
      const f = () => drawShadowAt(a.x + 4, a.z + 4, r * 1.25, 0.6, gy);
      if (hBase(a.x) > 0) toBucket(a.z, f); else f();
    }
    for (const b of st.birds) {
      const gy = hAt(b.x, b.z);
      const f = () => drawShadowAt(b.x, b.z, 13, 0.45 * U.clamp(1 - (b.y - gy) / 200, 0, 1), gy);
      if (hBase(b.x) > 0) toBucket(b.z, f); else f();
    }

    // ---- sorted scene ----
    const items = [];
    for (const o of OBJ) {
      const k = F / (cam.D - o.z);
      const sx = CX + (o.x - cam.x) * k;
      const half = (o.t === 'bareNear' ? 600 : o.t === 'ever' ? 200 : o.t === 'fence' ? 0 : 300) * k;
      if (o.t === 'fence') { const sx1 = CX + (o.x1 - cam.x) * k; if (sx1 < 0 || sx > W) continue; }
      else if (sx + half < 0 || sx - half > W) continue;
      items.push({ z: o.z, o });
    }
    // mound slices
    const kF = F / (cam.D - ZE), kB = F / (cam.D + ZE);
    const mVisible = (CX + (M3 - cam.x) * Math.max(kF, kB) > 0) && (CX + (M0 - cam.x) * Math.min(kF, kB) < W);
    if (mVisible) for (let i = 0; i < MZ.length; i++) items.push({ z: MZ[i] - 0.01, slice: i });
    for (const a of st.animals) items.push({ z: a.z, a });
    for (const b of st.birds) items.push({ z: b.z + 0.5, b });
    items.sort((p, q) => p.z - q.z);
    for (const it of items) {
      if (it.o) drawObj(it.o);
      else if (it.slice !== undefined) drawSlice(it.slice, w, buckets[it.slice]);
      else if (it.a) {
        const a = it.a;
        const p = P(a.x, a.y, a.z);
        if (p[0] < -200 || p[0] > W + 200) continue;
        const hy = a.headYaw; a.headYaw = hy + (a.headYawShake || 0);
        An.draw(ctx, a, p[0], p[1], p[2], env);
        a.headYaw = hy;
      } else if (it.b) {
        const b = it.b;
        const p = P(b.x, b.y, b.z);
        if (p[0] < -60 || p[0] > W + 60) continue;
        An.drawSparrow(ctx, b, p[0], p[1], p[2], env);
      }
    }
    // mound pieces that never got drawn because the mound is off screen still need ground decals: ignore

    // falling clumps
    for (const c of st.clumps) {
      if (c.delay > 0) continue;
      const p = P(c.x, c.y, c.z);
      const s = 34 * p[2];
      ctx.drawImage(Sp.clump, p[0] - s / 2, p[1] - s / 2, s, s);
    }
    // particles
    for (const pt of st.parts) {
      const p = P(pt.x, pt.y, pt.z);
      if (p[0] < -100 || p[0] > W + 100 || p[1] < -100 || p[1] > H + 100) continue;
      const u = pt.life / pt.max;
      if (pt.k === 1) {
        let a = Math.min(1, u * 3) * pt.a;
        if (w > 0.1) a *= 0.6 + 0.4 * Math.abs(Math.sin(st.t * 14 + pt.ph));
        ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')';
        const s = Math.max(1, pt.size * p[2]);
        ctx.fillRect(p[0] - s / 2, p[1] - s / 2, s, s);
      } else {
        const s = pt.size * p[2] * (1 + (1 - u) * pt.grow);
        ctx.globalAlpha = pt.a * Math.min(1, u * 1.6) * (pt.k === 0 ? Math.min(1, (1 - u) * 6 + 0.2) : Math.min(1, (1 - u) * 3));
        ctx.drawImage(Sp.puff, p[0] - s / 2, p[1] - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
    // glints
    if (w > 0.15) {
      for (const g of st.glints) {
        if (g.dead) continue;
        if (Math.abs(g.x - h.X) < 140 && g.z < 90 && st.phase === 'play') continue;
        const tw = Math.pow(Math.max(0, Math.sin(st.t * g.sp + g.ph)), 8) * (w - 0.15) / 0.85;
        if (tw < 0.03) continue;
        const p = P(g.x, g.y, g.z);
        const s = (10 + 10 * tw) * S0 * Math.min(1.4, p[2] / S0);
        ctx.globalAlpha = tw;
        ctx.drawImage(Sp.glint, p[0] - s / 2, p[1] - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    }
    // falling snow (screen space)
    if (st.snowDens > 0.01) {
      ctx.fillStyle = '#ffffff';
      for (const f of flakes) {
        const a = st.snowDens * (0.35 + 0.55 * f.d);
        const s = (1 + 2.6 * f.d) * S0;
        ctx.globalAlpha = a;
        ctx.beginPath(); ctx.arc(f.x * W, f.y * H, s, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // ---- light grading: grey cold day -> warm sunshine (one cached multiply image incl. vignette) ----
    drawGrade(w);

    // touch sparkles
    for (const t of st.touch) {
      ctx.globalAlpha = Math.min(1, t.life * 2.5);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(t.x, t.y, t.s, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (st.fade > 0.001) {
      ctx.fillStyle = 'rgba(250,252,255,' + st.fade.toFixed(3) + ')';
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ---------------- loop ----------------
  let last = 0, paused = false;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (paused) { last = ts; return; }
    let dt = last ? (ts - last) / 1000 : 0.016;
    last = ts;
    if (dt > 0.05) dt = 0.05;
    if (dt <= 0) return;
    update(dt);
    render();
  }
  document.addEventListener('visibilitychange', () => { paused = document.hidden; });

  function boot() {
    resize();
    Sp.build(U.clamp(S0 * DPR, 1, 2));
    An.init(ctx);
    st = newState();
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', () => setTimeout(resize, 200));
    requestAnimationFrame(frame);
  }
  boot();

  // hook for automated checks (not visible to players)
  window.__x11 = {
    get st() { return st; },
    push: () => push(),
    tap: (x, y) => tapAt(x, y),
    step: (sec) => { const n = Math.round(sec / 0.02); for (let i = 0; i < n; i++) update(0.02); render(); },
    skipIntro: () => { st.introT = 10; },
    cam
  };
})();
