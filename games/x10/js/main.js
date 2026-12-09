/* 進行・入力・描画ループ */
(function () {
  'use strict';
  const G = window.G;

  const bg = document.getElementById('bg');
  const glc = document.getElementById('gl');
  const fg = document.getElementById('fg');
  const bgx = bg.getContext('2d');
  const fgx = fg.getContext('2d');

  const L = (G.L = {});
  const S = (G.S = {
    t: 0, phase: 'play', sun: 0, sunReveal: 0, shadowA: 0.03, finT: -1,
    pressing: false, wiggle: 0, build: 0, mode: 'idle', holdMax: 0, autoBuild: false, autoTarget: 0.75,
    lastInput: -10, lastSneeze: -10, sneezeAt: -10, hint: 0, pops: 0, seed: null,
    happy: 0, unison: 0, gustFinalSent: false,
  });
  const FALLBACK_T = 46;

  let textures = null;
  let dpr = 1;
  let base = [1, 0, 0, 1, 0, 0];
  let baseBG = [1, 0, 0, 1, 0, 0];

  function makeTextures() {
    const T = G.Textures;
    textures = {
      kid: T.kidTee(), dad: T.dadTee(), dress: T.dress(), towel: T.towel(),
      sockA: T.sock({ base: '#fbfbf8', accent: '#f48fb1', cuff: '#f8c3d4', seed: 41 }),
      sockB: T.sock({ base: '#e2463b', accent: '#ffffff', stripe: '#ffffff', cuff: '#ffffff', seed: 42, flip: true }),
      sockC: T.sock({ base: '#2f4a7a', accent: '#f5c542', seed: 43 }),
      sockD: T.sock({ base: '#93d9a3', accent: '#ffffff', dots: '#ffffff', seed: 44, flip: true }),
      hanky: T.hanky('#e8768e', '#f3b5c4', 51),
      face: T.faceTowel(),
    };
  }

  // ---------- レイアウト ----------
  function layout() {
    const cssW = Math.max(1, window.innerWidth), cssH = Math.max(1, window.innerHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    let s, W, H, oy;
    if (cssW / cssH >= 1.25) { s = cssH / 1000; W = cssW / s; H = 1000; oy = 0; }
    else { W = 1250; s = cssW / W; H = cssH / s; oy = (H - 1000) * 0.62; }
    Object.assign(L, { W, H, oy, s, top: -oy, bottom: H - oy, cssW, cssH });
    L.poleY = 172;
    L.poleX0 = 30; L.poleX1 = W - 70;
    L.floorY = 760; L.floorTop = 758;
    L.shX = 0.12; L.shZ = 0.3;
    L.dogX = Math.max(150, W * 0.1); L.dogY = Math.min(L.bottom - 26, 958); L.dogS = 0.92;
    L.foxX = L.dogX + 214; L.foxY = Math.min(L.bottom - 14, 978);
    L.pinX = W - 150; L.pinBaseY = Math.min(L.bottom - 20, 968); L.pinY = 628;
    L.sunX = W * 0.6; L.sunY = 80;
    const x0 = 46, x1 = W - 96;
    const span = x1 - x0;
    L.k = G.clamp(span / 1480, 0.62, 1.02);
    const widths = [200, 250, 262, 212, 285].map((w) => w * L.k);
    const sum = widths.reduce((a, b) => a + b, 0);
    L.gap = (span - sum) / 4;
    L.itemX0 = x0;
    L.widths = widths;
    G.proj.cx = W * 0.5; G.proj.cy = 420; G.proj.f = 2600;

    const pxW = Math.round(cssW * dpr), pxH = Math.round(cssH * dpr);
    fg.width = pxW; fg.height = pxH;
    const bdpr = Math.min(dpr, 1.5);
    bg.width = Math.round(cssW * bdpr); bg.height = Math.round(cssH * bdpr);
    G.GLR.resize(pxW, pxH, W, H, oy);
    const k = s * dpr;
    base = [k, 0, 0, k, 0, oy * k];
    const kb = s * bdpr;
    baseBG = [kb, 0, 0, kb, 0, oy * kb];
    buildLaundry();
    L.birdSpots = [];
    const its = G.Cloth.items;
    const cx = (n) => its.find((i) => i.name === n).restCx;
    L.birdSpots = [(cx('kid') + cx('sockA')) / 2 + 40, (cx('dad') + cx('dress')) / 2, (cx('dress') + cx('towel')) / 2 + 10];
    G.Scene.layout(L, kb);
    G.Dog.layout(L, k);
    G.Props.layout(L);
  }

  function buildLaundry() {
    const C = G.Cloth;
    const prev = new Map();
    for (const it of C.items) prev.set(it.name, { wet: it.wet, progress: it.progress, dry: it.dry, puddle: it.puddle });
    C.reset();
    const k = L.k, y0 = L.poleY, tx = textures;
    const centers = [];
    let x = L.itemX0;
    for (const w of L.widths) { centers.push(x + w / 2); x += w + L.gap; }

    const hang = (name, tex, cx, nx, ny, u0, u1, col, hcol, z) => {
      const it = C.buildCloth({ name, tex, k, nx, ny, ox: cx - (tex.w * k) / 2, oy: y0 + 40 * k, oz: z || 0, color: col });
      C.hangOnHanger(it, cx, y0 + 4, u0, u1);
      it.hangerCol = hcol;
      return it;
    };
    hang('kid', tx.kid, centers[0], 11, 12, 0.22, 0.78, [246, 169, 191], '#f7b6c8');

    // ピンチハンガー
    const fw = L.widths[1], fd = 64 * k;
    const f = C.buildFrame(centers[1], y0 + 4, fw, fd, 92 * k);
    const drop = 24 * k;
    const fx0 = centers[1] - fw / 2;
    const clipSock = (name, tex, edge, tc, flip, col) => {
      const w = tex.w * k;
      const xc = fx0 + tc * fw;
      const u1 = flip ? 0.5 : 0.25, u2 = flip ? 0.75 : 0.5;
      const z = edge === 'front' ? fd / 2 : -fd / 2;
      const it = C.buildCloth({ name, tex, k, nx: 5, ny: 8, ox: xc - ((u1 + u2) / 2) * w, oy: f.fy + drop, oz: z, color: col });
      const dt = (0.125 * w) / fw;
      C.clipToFrame(it, f, edge, [[tc - dt, u1], [tc + dt, u2]], drop);
      return it;
    };
    const clipSquare = (name, tex, edge, t1, nx, ny, col) => {
      const w = tex.w * k;
      const z = edge === 'front' ? fd / 2 : -fd / 2;
      const it = C.buildCloth({ name, tex, k, nx, ny, ox: fx0 + t1 * fw, oy: f.fy + drop, oz: z, color: col });
      C.clipToFrame(it, f, edge, [[t1, 0], [t1 + w / fw, 1]], drop);
      return it;
    };
    clipSquare('face', tx.face, 'back', 0.1, 5, 6, [191, 227, 199]);
    clipSock('sockC', tx.sockC, 'back', 0.62, false, [47, 74, 122]);
    clipSock('sockD', tx.sockD, 'back', 0.89, true, [147, 217, 163]);
    clipSock('sockA', tx.sockA, 'front', 0.1, false, [250, 250, 248]);
    clipSquare('hanky', tx.hanky, 'front', 0.33, 5, 5, [240, 170, 185]);
    clipSock('sockB', tx.sockB, 'front', 0.9, true, [226, 70, 59]);

    hang('dad', tx.dad, centers[2], 13, 15, 0.22, 0.78, [169, 203, 230], '#f2f2f2');
    hang('dress', tx.dress, centers[3], 11, 14, 0.27, 0.73, [247, 212, 83], '#fffbe8');

    const tw = tx.towel.w * k;
    const towel = C.buildCloth({ name: 'towel', tex: tx.towel, k, nx: 13, ny: 16, ox: centers[4] - tw / 2, oy: y0 - 2, oz: 0, color: [244, 240, 230] });
    C.pinToPole(towel, [0.04, 0.5, 0.96], y0 - 2);
    towel.pinCol = '#7cc4e8';

    C.finalizeLRA();
    for (const it of C.items) {
      const p = prev.get(it.name);
      if (p) Object.assign(it, p);
      it.idxOrder = centers;
    }
    G.GLR.setup(C.items);
  }

  // ---------- 進み具合 ----------
  function boost() {
    return 1 + G.clamp((S.t - 12) / 28, 0, 1) * 1.6;
  }
  function dryAmount(g, it, r) {
    return 0.42 * Math.pow(g.S, 0.6) * (0.3 + 0.7 * Math.exp(-r / g.reach)) * boost();
  }

  // ---------- くしゃみ ----------
  const tmpW = { x: 0, y: 0, z: 0 };
  function doSneeze(Sx) {
    const n = G.Dog.nose();
    G.Dog.sneeze(Sx);
    S.mode = 'sneeze'; S.sneezeAt = S.t; S.lastSneeze = S.t; S.build = 0; S.holdMax = 0; S.autoBuild = false;
    const O = { x: n.x, y: n.y, z: 180 };
    let dx = L.W * 0.55 - O.x, dy = 330 - O.y, dz = -O.z;
    const dl = Math.sqrt(dx * dx + dy * dy + dz * dz);
    dx /= dl; dy /= dl; dz /= dl;
    const reach = 300 + 1300 * Sx;
    // これで全部乾く？
    let final = S.phase === 'play' && S.t >= FALLBACK_T;
    if (S.phase === 'play' && !final) {
      final = true;
      for (const it of G.Cloth.items) {
        const rx = it.restCx - O.x, ry = it.restCy - O.y, rz = it.depth - O.z;
        const r = Math.sqrt(rx * rx + ry * ry + rz * rz);
        if (it.progress + dryAmount({ S: Sx, reach }, it, r) < 1) { final = false; break; }
      }
    }
    if (final) S.gustFinalSent = true;
    G.Wind.add({ ox: O.x, oy: O.y, oz: O.z, dx, dy, dz, t0: S.t, S: Sx, U: 1200 + 3800 * Sx, reach, L: 420 + 560 * Sx, speed: 1250 + 550 * Sx, final });
    // 見た目：風の筋・空気のかたまり
    const ang = Math.atan2(dy, dx);
    const ns = 8 + Math.round(16 * Sx);
    for (let i = 0; i < ns; i++) {
      const sp = (Math.random() - 0.5) * (0.9 + 0.5 * Sx);
      G.Props.add({
        type: 'streak', x: n.x + 6, y: n.y, ang: ang + sp * 0.9 + 0.15, d: 0, len: 70 + 190 * Sx * Math.random() + 40,
        speed: 1100 + 700 * Sx, curl: (Math.random() - 0.5) * 0.5, w: 1.5 + 3.5 * Sx * Math.random() + 1, alpha: 0.25 + 0.35 * Sx,
        ph: Math.random() * 6, life: 0.6 + 0.6 * Sx, max: 0.6 + 0.6 * Sx,
      });
    }
    for (let i = 0; i < 3 + Sx * 4; i++) {
      G.Props.add({ type: 'puff', x: n.x + 10 + i * 9, y: n.y - i * 4 + (Math.random() - 0.5) * 10, size: 14 + 16 * Sx, life: 0.45, max: 0.45, vx: Math.cos(ang) * 300, vy: Math.sin(ang) * 300 });
    }
    // 舞い上がる葉や花びら
    const nl = Math.round(2 + 8 * Sx);
    for (let i = 0; i < nl; i++) {
      const fromFox = Math.random() < 0.5;
      G.Props.add({
        type: fromFox ? 'leaf' : 'petal',
        x: fromFox ? L.foxX + (Math.random() - 0.5) * 60 : L.W * (0.56 + Math.random() * 0.13),
        y: fromFox ? L.foxY - 120 - Math.random() * 80 : 690 - Math.random() * 30,
        vx: 0, vy: 0, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 8,
        size: fromFox ? 7 + Math.random() * 4 : 4 + Math.random() * 2,
        col: fromFox ? (Math.random() < 0.5 ? '#79a548' : '#5d8a3a') : (Math.random() < 0.5 ? '#f39a1e' : '#ffc93a'),
        life: 3 + Math.random() * 2, max: 5, floor: 960,
      });
    }
    for (let i = 0; i < 10 + 20 * Sx; i++) {
      G.Props.add({ type: 'dust', x: n.x + Math.random() * 200, y: n.y - Math.random() * 200, vx: 0, vy: 0, size: 1 + Math.random() * 1.5, rot: 0, vr: 0, life: 1.5, max: 1.5 });
    }
    // 綿毛が鼻についていたら飛ばす
    if (S.seed && S.seed.stuck) {
      G.Props.add({ type: 'seed', x: S.seed.x, y: S.seed.y, vx: Math.cos(ang) * 500, vy: Math.sin(ang) * 500, rot: 0, vr: 3, size: 1, life: 4, max: 4, floor: 2000 });
      S.seed = null;
    }
    G.Audio.sneeze(Sx, -0.6);
    G.Audio.whoosh(Sx);
  }

  function onGustHit(g, it, r) {
    const pan = G.clamp((it.restCx / L.W) * 2 - 1, -1, 1);
    const local = Math.exp(-r / g.reach);
    if (S.phase === 'play') {
      const d = g.final ? 1.5 : dryAmount(g, it, r);
      it.progress = Math.min(1.2, it.progress + d);
      if (g.final) popItem(it, pan);
      else {
        it.flash = Math.max(it.flash, 0.04 + 0.12 * local * g.S);
        if (d > 0.1) {
          G.Audio.glint(pan);
          sparkleOn(it, Math.round(2 + 6 * d));
        }
      }
    } else {
      it.flash = Math.max(it.flash, 0.05 * g.S);
    }
    // しぶき
    const n = Math.round(it.wet * (3 + 34 * g.S * local));
    sprayFrom(it, n, g);
  }

  function popItem(it, pan) {
    if (it.dry) return;
    it.dry = true;
    it.popT = S.t;
    it.flash = 0.75;
    G.Cloth.shake(it, 7);
    sparkleOn(it, 16);
    const q = it.restCx;
    G.Props.add({ type: 'ring', x: q, y: it.restCy, r: Math.max(it.w, it.h) * 0.7, life: 0.6, max: 0.6 });
    G.Audio.pop(S.pops, pan);
    S.pops++;
    if (S.pops >= G.Cloth.items.length && S.phase === 'play') startFinale();
  }

  const pp = { x: 0, y: 0 };
  function sparkleOn(it, n) {
    const C = G.Cloth;
    for (let i = 0; i < n; i++) {
      const g = it.nodes[Math.floor(Math.random() * it.nodes.length)];
      G.project(C.X[g], C.Y[g], C.Z[g], pp);
      G.Props.add({ type: 'sparkle', x: pp.x, y: pp.y, size: 7 + Math.random() * 10, rot: Math.random() * 3, life: 0.5 + Math.random() * 0.5, max: 1, vx: 0, vy: -20 });
    }
  }

  function sprayFrom(it, n, g) {
    const C = G.Cloth;
    if (!it.bottom.length) return;
    for (let i = 0; i < n; i++) {
      const node = Math.random() < 0.7 ? it.bottom[Math.floor(Math.random() * it.bottom.length)] : it.nodes[Math.floor(Math.random() * it.nodes.length)];
      G.project(C.X[node], C.Y[node], C.Z[node], pp);
      let dx = pp.x - g.ox, dy = pp.y - g.oy;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      dx /= d; dy /= d;
      const sp = 250 + 500 * g.S * Math.random();
      G.Props.add({ type: 'spray', x: pp.x, y: pp.y, z: C.Z[node], vx: dx * sp + 150, vy: dy * sp * 0.5 - 120 * Math.random(), life: 3, max: 3, floor: L.floorY + 34 + it.depth * 0.5 + (Math.random() - 0.5) * 16, item: it });
    }
  }

  function startFinale() {
    S.phase = 'finale';
    S.finT = 0;
    G.Audio.finale();
    G.Dog.hop();
  }

  // ---------- 入力 ----------
  const pointers = new Map();
  let primary = null;
  function toStage(e) {
    const r = fg.getBoundingClientRect();
    return { x: (e.clientX - r.left) / L.s, y: (e.clientY - r.top) / L.s - L.oy };
  }
  function onDown(e) {
    e.preventDefault();
    G.Audio.init();
    const p = toStage(e);
    pointers.set(e.pointerId, { x: p.x, y: p.y });
    S.lastInput = S.t;
    G.Props.add({ type: 'ripple', x: p.x, y: p.y, life: 0.5, max: 0.5 });
    const hit = G.Cloth.poke(p.x, p.y, 0, 0, 80, 10);
    if (hit && hit.wet > 0.2) {
      for (let i = 0; i < Math.round(hit.wet * 4); i++) spawnDrip(hit);
    }
    if (primary === null) {
      primary = e.pointerId;
      S.pressing = true;
      S.wiggle = 0;
      G.Cloth.grabStart(p.x, p.y);
      try { fg.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    }
  }
  function onMove(e) {
    const q = pointers.get(e.pointerId);
    if (!q) return;
    e.preventDefault();
    const p = toStage(e);
    const dx = p.x - q.x, dy = p.y - q.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    q.x = p.x; q.y = p.y;
    S.lastInput = S.t;
    if (e.pointerId === primary) {
      S.wiggle = Math.min(1, S.wiggle + d * 0.004);
      G.Cloth.grabMove(p.x, p.y);
    }
    if (d > 1) G.Cloth.poke(p.x, p.y, dx * 0.12, dy * 0.12, 60, 0.5);
  }
  function onUp(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (e.pointerId === primary) {
      primary = null;
      S.pressing = false;
      G.Cloth.grabEnd();
      // ほかの指がまだ触れていたら、それを主にする
      if (pointers.size) { primary = pointers.keys().next().value; S.pressing = true; }
    }
  }
  fg.addEventListener('pointerdown', onDown, { passive: false });
  fg.addEventListener('pointermove', onMove, { passive: false });
  fg.addEventListener('pointerup', onUp);
  fg.addEventListener('pointercancel', onUp);
  fg.addEventListener('lostpointercapture', onUp);
  window.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => G.Audio.pause(document.hidden));
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  // ---------- しずく ----------
  function spawnDrip(it) {
    const C = G.Cloth;
    if (!it.bottom.length) return;
    const node = it.bottom[Math.floor(Math.random() * it.bottom.length)];
    G.project(C.X[node], C.Y[node], C.Z[node], pp);
    G.Props.add({ type: 'drop', x: pp.x, y: pp.y + 3, z: C.Z[node], vx: (C.X[node] - C.PX[node]) * 60, vy: 0, life: 3, max: 3, floor: L.floorY + 34 + it.depth * 0.5 + (Math.random() - 0.5) * 14, item: it });
  }
  function onLand(p) {
    if (p.item && S.phase === 'play') p.item.puddle = Math.min(1, p.item.puddle + (p.type === 'drop' ? 0.03 : 0.012));
    if (Math.random() < (p.type === 'drop' ? 0.6 : 0.12)) G.Audio.drip(G.clamp((p.x / L.W) * 2 - 1, -1, 1));
  }

  // ---------- 綿毛（放っておいたときのくしゃみ） ----------
  function startSeed() {
    const n = G.Dog.nose();
    const fromRight = Math.random() < 0.5;
    S.seed = {
      t: 0, dur: 2.8, stuck: false,
      x0: fromRight ? L.W * 0.42 : n.x - 120, y0: L.top - 30,
      x: 0, y: 0, ph: Math.random() * 6,
    };
    G.Audio.fluff(-0.5);
  }
  function updateSeed(dt) {
    const sd = S.seed;
    if (!sd) return;
    const n = G.Dog.nose();
    if (!sd.stuck) {
      sd.t += dt;
      const k = Math.min(1, sd.t / sd.dur);
      const e = G.easeInOut(k);
      const tx = n.x + 4, ty = n.y - 8;
      const mx = (sd.x0 + tx) / 2 + 160, my = (sd.y0 + ty) / 2 - 40;
      const u = 1 - e;
      sd.x = u * u * sd.x0 + 2 * u * e * mx + e * e * tx + Math.sin(S.t * 2.3 + sd.ph) * 26 * (1 - k);
      sd.y = u * u * sd.y0 + 2 * u * e * my + e * e * ty + Math.cos(S.t * 1.7 + sd.ph) * 14 * (1 - k);
      if (k >= 1) {
        sd.stuck = true;
        if (S.mode === 'idle') { S.mode = 'build'; S.autoBuild = true; S.autoTarget = 0.62 + Math.random() * 0.25; }
      }
    } else {
      sd.x = n.x + 4; sd.y = n.y - 8;
    }
  }

  // ---------- 更新 ----------
  function update(dt) {
    S.t += dt;
    const t = S.t;

    // 犬の状態
    const dog = G.Dog.st;
    if (S.mode === 'idle') {
      if (S.pressing) {
        S.mode = 'build'; S.autoBuild = false;
        if (dog.sneezeT > 0.45) dog.sneezeT = -1;
      }
    } else if (S.mode === 'sneeze') {
      if (t - S.sneezeAt > 0.5) S.mode = 'idle';
    }
    if (S.mode === 'build') {
      if (S.pressing && S.autoBuild) S.autoBuild = false;
      const rate = (1 / 1.25) * (1 + S.wiggle * 0.6);
      S.build = Math.min(1, S.build + rate * dt);
      S.wiggle = Math.max(0, S.wiggle - dt * 1.2);
      if (S.autoBuild) {
        if (S.build >= S.autoTarget) doSneeze(S.build);
      } else if (!S.pressing) {
        if (S.build >= 0.22) doSneeze(S.build);
      } else if (S.build >= 1) {
        S.holdMax += dt;
        if (S.holdMax > 0.3) doSneeze(1);
      }
    } else if (S.build > 0) {
      S.build = Math.max(0, S.build - dt * 3);
    }
    dog.b = S.mode === 'build' ? S.build : 0;
    dog.happy = S.happy;

    // 放置したら綿毛
    const idleDelay = S.phase === 'play' ? 4.2 : 9;
    if (!S.seed && S.mode === 'idle' && !S.pressing && t - S.lastInput > idleDelay && t - S.lastSneeze > idleDelay) startSeed();
    if (S.seed && S.pressing && !S.seed.stuck) {
      G.Props.add({ type: 'seed', x: S.seed.x, y: S.seed.y, vx: 0, vy: 0, rot: 0, vr: 1, size: 1, life: 3, max: 3, floor: 2000 });
      S.seed = null;
    }
    updateSeed(dt);
    // 最後の保険：時間内に必ず大きな変化を
    if (S.phase === 'play' && t >= FALLBACK_T && !S.gustFinalSent && S.mode === 'idle' && !S.pressing && !S.seed) {
      S.mode = 'build'; S.autoBuild = true; S.autoTarget = 0.8;
    }

    // 鼻先の吸い込み
    const n = G.Dog.nose();
    if (S.mode === 'build' && Math.random() < dt * (4 + 22 * S.build)) {
      const a = -Math.PI * (0.15 + Math.random() * 0.7) + 0.4, r = 90 + Math.random() * 170;
      G.Props.add({ type: 'dust', x: n.x + Math.cos(a) * r + 30, y: n.y + Math.sin(a) * r, vx: 0, vy: 0, size: 1.2 + Math.random() * 1.6, rot: 0, vr: 0, life: 1.1, max: 1.1, suck: true });
    }
    G.Wind.suck.level = S.mode === 'build' ? S.build : 0;
    G.Wind.suck.x = n.x; G.Wind.suck.y = n.y; G.Wind.suck.z = 180;

    // 大団円
    if (S.phase === 'finale' || S.phase === 'after') {
      S.finT += dt;
      const f = S.finT;
      S.sunReveal = G.smoothstep(0.3, 2.0, f);
      S.sun = G.smoothstep(0.2, 2.4, f);
      S.happy = G.smoothstep(0.2, 0.8, f);
      const bank = G.Scene.bankObj;
      bank.x = G.easeInOut(G.clamp(f / 3.2, 0, 1)) * (L.W * 0.75);
      bank.y = -G.easeInOut(G.clamp(f / 3.2, 0, 1)) * 60;
      bank.a = 1 - G.smoothstep(1.2, 3.4, f) * 0.85;
      let un = G.smoothstep(0.6, 1.6, f) * (1 - G.smoothstep(6.5, 9.5, f) * 0.6);
      S.unison = un;
      if (f < 3.2 && Math.random() < dt * 14) {
        const its = G.Cloth.items;
        sparkleOn(its[Math.floor(Math.random() * its.length)], 1);
      }
      if (S.phase === 'finale' && f > 9.5) S.phase = 'after';
      if (S.phase === 'after') {
        // ときどき みんなでいっせいに
        const k = (f - 9.5) % 11;
        S.unison = 0.4 + 0.45 * G.smoothstep(0, 1.2, k) * (1 - G.smoothstep(4, 6, k));
      }
    }
    S.shadowA = 0.03 + 0.22 * S.sun;
    G.Wind.unison = S.unison;
    G.Wind.unisonPhase += dt * (Math.PI * 2 / 1.9);
    const sunny = S.sun;
    G.Wind.amb.bx = 15 + 25 * sunny;
    G.Wind.amb.bz = 100 + 60 * sunny;
    G.Wind.amb.amp = 140 + 90 * sunny;

    // 風（突風の先端が洗濯物に届いたら）
    G.Wind.update(t, onGustHit);

    // 洗濯物の状態
    for (const it of G.Cloth.items) {
      const target = it.dry ? 0 : 1 - 0.68 * Math.min(1, it.progress);
      it.wet = G.approach(it.wet, target, it.dry ? 6 : 2.2, dt);
      it.flash = Math.max(0, it.flash - dt * 2.2);
      it.glow = it.dry ? 0.35 * S.sun : 0;
      // しずく
      const rate = it.wet * it.wet * (it.kind === 'small' ? 0.6 : 1.0) * 1.6 * (it.w * it.h) / 60000;
      if (Math.random() < rate * dt) spawnDrip(it);
      if (S.phase !== 'play') it.puddle = Math.max(0, it.puddle - dt * 0.22);
    }

    G.Cloth.step(dt, t);
    G.Scene.update(dt, t, S);
    G.Props.updateFox(dt, t, { on: S.mode === 'build' && !S.autoBuild, nose: n, wiggle: S.wiggle });
    G.Props.updatePin(dt, t);
    G.Props.updateParts(dt, t, onLand);
    G.Dog.update(dt, t);
    const idleFor = Math.min(t - S.lastInput, t - S.lastSneeze);
    S.hint = G.approach(S.hint, S.phase === 'play' && idleFor > 2.5 && S.mode === 'idle' ? 1 : 0, 2, dt);

    // 音
    let e = 0, ePan = 0, eSum = 0;
    for (const it of G.Cloth.items) {
      const v = it.energy * (it.w * it.h) / 40000;
      e += v; ePan += v * ((it.restCx / L.W) * 2 - 1); eSum += v;
    }
    G.Audio.update(dt, {
      build: S.mode === 'build' ? S.build : 0,
      gust: G.Wind.level(t),
      flapEnergy: G.clamp((e - 2) / 30, 0, 1),
      flapPan: eSum > 0 ? ePan / eSum : 0,
      crisp: S.sun > 0.5,
      pinOmega: G.Props.pin.om,
      birdsHome: true,
    });
  }

  // ---------- 描画 ----------
  function lighting() {
    const s = S.sun;
    const mix = (a, b) => [G.lerp(a[0], b[0], s), G.lerp(a[1], b[1], s), G.lerp(a[2], b[2], s)];
    const Lv = [0.28, -0.62, -0.42];
    const l = Math.hypot(Lv[0], Lv[1], Lv[2]);
    return {
      sun: 0.12 + 0.95 * s,
      L: [Lv[0] / l, Lv[1] / l, Lv[2] / l],
      sky: mix([0.86, 0.88, 0.92], [0.92, 0.96, 1.05]),
      gnd: mix([0.52, 0.53, 0.55], [0.72, 0.68, 0.62]),
      sunC: [1.05, 0.98, 0.86],
      sat: 0.8 + 0.28 * s,
      expo: 0.9 + 0.12 * s,
      tint: mix([0.94, 0.97, 1.03], [1.03, 1.0, 0.95]),
      shadowA: 0,
      floorY: L.floorY, floorTop: L.floorTop, shX: L.shX, shZ: L.shZ,
    };
  }

  function render() {
    const t = S.t;
    // 背景
    bgx.setTransform(baseBG[0], 0, 0, baseBG[3], 0, baseBG[5]);
    G.Scene.drawBG(bgx, S, t, G.Cloth.items);
    // 布
    G.GLR.render(G.Cloth.items, lighting());
    // 前景
    fgx.setTransform(1, 0, 0, 1, 0, 0);
    fgx.clearRect(0, 0, fg.width, fg.height);
    fgx.setTransform(base[0], 0, 0, base[3], 0, base[5]);
    G.Scene.drawPole(fgx);
    G.Props.drawHangers(fgx);
    G.Props.drawPin(fgx, t);
    G.Dog.draw(fgx, base, S);
    fgx.setTransform(base[0], 0, 0, base[3], 0, base[5]);
    G.Props.drawFox(fgx);
    G.Props.drawFoxHint(fgx, S.hint);
    if (S.seed) G.Props.drawSeed(fgx, S.seed.x, S.seed.y, Math.sin(t * 2) * 0.5, 1, 1.15);
    G.Scene.drawFlyingBirds(fgx, t);
    G.Props.drawParts(fgx, t);
    // 晴れ間の光
    if (S.sunReveal > 0.01) {
      const g = fgx.createRadialGradient(L.sunX, L.sunY, 10, L.sunX, L.sunY, L.W * 0.7);
      g.addColorStop(0, `rgba(255,248,225,${0.28 * S.sunReveal})`);
      g.addColorStop(0.35, `rgba(255,244,215,${0.08 * S.sunReveal})`);
      g.addColorStop(1, 'rgba(255,244,215,0)');
      fgx.fillStyle = g;
      fgx.fillRect(0, L.top, L.W, L.H);
    }
    G.Scene.grade(fgx, S, true);
  }

  // ---------- ループ ----------
  let last = 0;
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000 || 0.016));
    last = now;
    try {
      update(dt);
      render();
    } catch (err) {
      console.error(err);
    }
    requestAnimationFrame(frame);
  }

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 150);
  });

  function start() {
    G.GLR.init(glc);
    makeTextures();
    G.Scene.init();
    layout();
    requestAnimationFrame((n) => { last = n; requestAnimationFrame(frame); });
  }

  // テスト用の窓口（画面には何も出ない）
  window.__x10 = {
    S, L, G,
    sneeze(s) { doSneeze(s); },
    finale() { for (const it of G.Cloth.items) it.progress = 1.2; S.gustFinalSent = true; doSneeze(0.9); },
  };

  start();
})();
