// d01「ちずの かたちあわせ」 — drag the continents into the empty world map.
(function () {
  'use strict';
  const D = window.D01;
  const AU = window.D01Audio;
  const cv = document.getElementById('c');
  const ctx = cv.getContext('2d');

  const TAU = Math.PI * 2;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const outCubic = (t) => 1 - Math.pow(1 - t, 3);
  const inOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
  const outBack = (t, s) => { const c1 = s || 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const pick = (a) => a[(Math.random() * a.length) | 0];

  // ------------------------------------------------------------------ assets
  const SPRITES = ['kangaroo', 'koala', 'ewe', 'blossom', 'mango', 'camel', 'watermelon', 'giraffe', 'zebra',
    'elephant', 'parrot', 'sloth', 'llama', 'pineapple', 'eagle', 'polar_bear', 'beaver', 'bison',
    'sunflower', 'ear_of_corn', 'maple_leaf', 'tulip', 'cow', 'deer', 'tiger', 'two-hump_camel',
    'panda', 'rice_ball', 'cherry_blossom', 'penguin', 'seal', 'whale', 'dolphin', 'turtle',
    'sailboat', 'deciduous_tree'];
  const IMG = {};
  let seaImg = null, landImg = null;
  function loadImage(src) {
    return new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; });
  }

  // ------------------------------------------------------------------ view
  let W = 0, H = 0, DPR = 1, S = 1, OX = 0, OY = 0, VIS = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const FR = D.FRAME;
  function computeView() {
    W = window.innerWidth; H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    S = Math.min(W / (FR[2] - FR[0]), H / (FR[3] - FR[1]));
    OX = W / 2 - ((FR[0] + FR[2]) / 2) * S;
    OY = H / 2 - ((FR[1] + FR[3]) / 2) * S;
    VIS = { x0: -OX / S, y0: -OY / S, x1: (W - OX) / S, y1: (H - OY) / S };
  }
  const setMap = (c) => c.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, DPR * OY);
  const setScreen = (c) => c.setTransform(DPR, 0, 0, DPR, 0, 0);
  const toMap = (cx, cy) => ({ x: (cx - OX) / S, y: (cy - OY) / S });

  // ------------------------------------------------------------------ helper sprites
  function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  const glowSpr = (() => {
    const c = makeCanvas(64, 64), x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,250,225,0.65)'); g.addColorStop(1, 'rgba(255,240,200,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  })();
  const starSpr = (() => {
    const c = makeCanvas(64, 64), x = c.getContext('2d');
    x.translate(32, 32);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 10);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(-32, -32, 64, 64);
    x.fillStyle = 'rgba(255,255,255,0.9)';
    for (let k = 0; k < 2; k++) { x.save(); x.rotate(k * Math.PI / 2); x.beginPath(); x.moveTo(-30, 0); x.quadraticCurveTo(0, -2.2, 30, 0); x.quadraticCurveTo(0, 2.2, -30, 0); x.fill(); x.restore(); }
    return c;
  })();
  const shadowSpr = (() => {
    const c = makeCanvas(64, 32), x = c.getContext('2d');
    x.translate(32, 16); x.scale(1, 0.5);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 32);
    g.addColorStop(0, 'rgba(30,25,10,0.55)'); g.addColorStop(0.6, 'rgba(30,25,10,0.25)'); g.addColorStop(1, 'rgba(30,25,10,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 32, 0, TAU); x.fill(); return c;
  })();
  function makeCloud(w, h, seed) {
    const c = makeCanvas(w, h), x = c.getContext('2d');
    let s = seed;
    const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const puffs = [];
    for (let i = 0; i < 9; i++) {
      const px = w * (0.2 + 0.6 * r()), py = h * (0.45 + 0.25 * r()), pr = h * (0.18 + 0.16 * r());
      puffs.push([px, py, pr]);
    }
    puffs.push([w * 0.5, h * 0.42, h * 0.3]);
    for (const [px, py, pr] of puffs) {
      const g = x.createRadialGradient(px - pr * 0.3, py - pr * 0.4, pr * 0.1, px, py, pr);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(244,248,252,0.95)'); g.addColorStop(1, 'rgba(220,232,244,0)');
      x.fillStyle = g; x.beginPath(); x.arc(px, py, pr, 0, TAU); x.fill();
    }
    // a soft grey underside
    x.globalCompositeOperation = 'source-atop';
    const gb = x.createLinearGradient(0, h * 0.35, 0, h);
    gb.addColorStop(0, 'rgba(160,180,205,0)'); gb.addColorStop(1, 'rgba(150,170,195,0.45)');
    x.fillStyle = gb; x.fillRect(0, 0, w, h);
    return c;
  }
  function makeCloudShadow(cloud) {
    const pad = 30, c = makeCanvas(cloud.width + pad * 2, cloud.height + pad * 2), x = c.getContext('2d');
    x.shadowColor = 'rgba(10,30,50,1)'; x.shadowBlur = 18; x.shadowOffsetX = 4000;
    x.drawImage(cloud, pad - 4000, pad); return c;
  }

  // ------------------------------------------------------------------ geometry
  const hitX = makeCanvas(1, 1).getContext('2d');
  const DOCK = { x: 958, y: 562, w: 340, h: 310 };
  const pieces = D.pieces.map((d, i) => {
    const [x0, y0, x1, y1] = d.bbox;
    const p = { id: d.id, i, x0, y0, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
    p.path = new Path2D(); p.lpath = new Path2D(); p.edge = [];
    for (const ring of d.rings) {
      ring.forEach(([x, y], k) => {
        if (k) { p.path.lineTo(x, y); p.lpath.lineTo(x - p.cx, y - p.cy); } else { p.path.moveTo(x, y); p.lpath.moveTo(x - p.cx, y - p.cy); }
      });
      p.path.closePath(); p.lpath.closePath();
      let acc = 0;
      for (let k = 1; k < ring.length; k++) {
        acc += Math.hypot(ring[k][0] - ring[k - 1][0], ring[k][1] - ring[k - 1][1]);
        if (acc > 9) { acc = 0; p.edge.push(ring[k]); }
      }
    }
    p.diag = Math.hypot(p.w, p.h);
    p.ds = clamp(Math.min(1, DOCK.w / p.w, DOCK.h / p.h), 0.5, 1);
    p.creatures = d.creatures.map((c, k) => makeCreature(c, p, k));
    p.state = 'hidden';
    p.x = DOCK.x; p.y = DOCK.y; p.sc = p.ds; p.rot = 0; p.alpha = 0;
    p.misses = 0; p.idleT = 0; p.st = 0; p.flashT = -99; p.hintT = -99; p.nudgeT = -99; p.lastHint = -99; p.lastNudge = -99;
    return p;
  });
  const inside = (p, x, y) => hitX.isPointInPath(p.path, x, y);

  const GR = D.grid;
  function gridAt(x, y) {
    const gx = Math.floor(x / GR.cell), gy = Math.floor(y / GR.cell);
    if (gy < 0 || gy >= GR.h || gx < 0 || gx >= GR.w) return '0';
    return GR.rows[gy][gx];
  }
  function isWater(x, y) {
    const g = gridAt(x, y);
    if (g === '0') return true;
    if (g === '2') {
      for (const p of pieces) if (p.state === 'placed' && x > p.x0 && x < p.x0 + p.w && y > p.y0 && y < p.y0 + p.h && inside(p, x, y)) return false;
      return true;
    }
    return false;
  }
  const onIce = (x, y) => gridAt(x, y) === '3' && gridAt(x, y - 10) === '3';
  const clearSea = D.seaPts.filter(([x, y]) => {
    for (let dy = -40; dy <= 40; dy += 8) for (let dx = -48; dx <= 48; dx += 8) if (gridAt(x + dx, y + dy) !== '0') return false;
    return true;
  });

  // ------------------------------------------------------------------ layers
  const bgC = makeCanvas(1, 1), bgX = bgC.getContext('2d');
  const landC = makeCanvas(1, 1), landX = landC.getContext('2d');

  function buildPieceBitmaps(p) {
    const r = DPR * S;
    const pad = 2;
    const c = makeCanvas((p.w + pad * 2) * r, (p.h + pad * 2) * r), x = c.getContext('2d');
    x.setTransform(r, 0, 0, r, (pad + p.w / 2) * r, (pad + p.h / 2) * r);
    x.save(); x.clip(p.lpath);
    const L = D.landImg;
    x.drawImage(landImg, L.x - p.cx, L.y - p.cy, L.w, L.h);
    x.restore();
    x.lineJoin = 'round';
    x.lineWidth = 1.1; x.strokeStyle = 'rgba(70,52,30,0.55)'; x.stroke(p.lpath);
    p.bmp = c; p.pad = pad;
    // soft silhouette shadow
    const sp = 22, big = 6000;
    const sc = makeCanvas((p.w + sp * 2) * r, (p.h + sp * 2) * r), sx = sc.getContext('2d');
    sx.setTransform(r, 0, 0, r, (sp + p.w / 2) * r - big, (sp + p.h / 2) * r);
    sx.shadowColor = 'rgba(8,30,55,1)'; sx.shadowBlur = 9 * r; sx.shadowOffsetX = big;
    sx.fill(p.lpath);
    p.shBmp = sc; p.sp = sp;
    // golden glow outline (target hint + snap light)
    const gp = 26;
    const gc = makeCanvas((p.w + gp * 2) * r, (p.h + gp * 2) * r), gx = gc.getContext('2d');
    gx.setTransform(r, 0, 0, r, (gp + p.w / 2) * r, (gp + p.h / 2) * r);
    gx.lineJoin = 'round';
    gx.shadowColor = 'rgba(255,214,90,1)'; gx.shadowBlur = 14 * r;
    gx.lineWidth = 5; gx.strokeStyle = 'rgba(255,240,170,1)'; gx.stroke(p.lpath);
    gx.shadowBlur = 0; gx.lineWidth = 2; gx.strokeStyle = 'rgba(255,255,240,1)'; gx.stroke(p.lpath);
    p.glowBmp = gc; p.gp = gp;
  }

  function rebuildBg() {
    bgC.width = cv.width; bgC.height = cv.height;
    bgX.setTransform(1, 0, 0, 1, 0, 0);
    bgX.fillStyle = '#2b7fbf'; bgX.fillRect(0, 0, bgC.width, bgC.height);
    setMap(bgX);
    bgX.drawImage(seaImg, 0, 0, D.W0, D.H0);
    // the slots: a soft rim + white dashed shoreline
    bgX.lineJoin = 'round'; bgX.lineCap = 'round';
    for (const p of pieces) {
      bgX.lineWidth = 5; bgX.strokeStyle = 'rgba(20,80,120,0.22)'; bgX.setLineDash([]); bgX.stroke(p.path);
      bgX.lineWidth = 2.4; bgX.strokeStyle = 'rgba(255,255,255,0.92)'; bgX.setLineDash([7, 7]); bgX.stroke(p.path);
    }
    bgX.setLineDash([]);
  }

  function rebuildLand() {
    landC.width = cv.width; landC.height = cv.height;
    landX.setTransform(1, 0, 0, 1, 0, 0);
    landX.clearRect(0, 0, landC.width, landC.height);
    setMap(landX);
    for (const p of pieces) {
      if (p.state !== 'placed') continue;
      landX.globalAlpha = 0.42;
      landX.drawImage(p.shBmp, p.x0 - p.sp + 2.5, p.y0 - p.sp + 3.5, p.w + p.sp * 2, p.h + p.sp * 2);
      landX.globalAlpha = 1;
      landX.drawImage(p.bmp, p.x0 - p.pad, p.y0 - p.pad, p.w + p.pad * 2, p.h + p.pad * 2);
    }
  }

  function rebuildAll() {
    computeView();
    if (!seaImg) return;
    for (const p of pieces) buildPieceBitmaps(p);
    rebuildBg();
    rebuildLand();
  }

  // ------------------------------------------------------------------ game state
  const G = {
    t: 0, started: false, fade: 0, mode: 'play', cur: null, queue: [], idleAll: 0, busy: 3,
    ambT: 6, event: null, plays: 0, rainbowT: -99, celebT: -99, lastPlip: -9,
  };
  const timers = [];
  const later = (s, fn) => timers.push({ at: G.t + s, fn });

  const P = { rings: [], drops: [], sparks: [], puffs: [], petals: [], trails: [], prints: [], glints: [], bubbles: [], leaves: [], snow: [] };

  function ring(x, y, r0, r1, life, a, lw, col) { P.rings.push({ x, y, r0, r1, life, a: a == null ? 0.6 : a, lw: lw || 1.4, col: col || '255,255,255', age: 0 }); }
  function drop(x, y, z, vx, vy, vz, big) { P.drops.push({ x, y, z, vx, vy, vz, s: big ? rand(1.6, 2.6) : rand(1.0, 1.8) }); }
  function spark(x, y, vx, vy, life, size, col, add) { P.sparks.push({ x, y, vx, vy, life, size, col: col || 0, age: 0, add: add !== false }); }
  function puff(x, y, r0, r1, life, a, col) { P.puffs.push({ x, y, r0, r1, life, a, col: col || 0, age: 0 }); }

  // ------------------------------------------------------------------ creatures
  function makeCreature(d, piece, k) {
    return {
      img: d.img, hx: d.x, hy: d.y, s: d.s, kind: d.kind, piece, k,
      alive: false, born: -99, outT: -99, ph: Math.random() * TAU,
      dx: 0, dy: 0, tx: 0, pause: rand(0.6, 2.5), flip: 1, rot: 0, moving: false,
      jumpT: -99, hopK: -1, hopsLeft: 0, hop0: 0, hop1: 0, peek: 0.3, peekHold: -99,
      emit: rand(0.4, 1.5), slide: null, printT: 0, printSide: 1, liftT: -99,
    };
  }
  const residents = [];
  D.ice.slice(0, 6).forEach(([x, y], i) => {
    const kind = i === 4 ? 'seal' : 'penguin';
    const c = makeCreature({ img: kind, x, y, s: kind === 'seal' ? 48 : rand(34, 40), kind }, null, i);
    c.alive = true; c.born = -99;
    residents.push(c);
  });
  // a second penguin beside a few of them
  [0, 2, 5].forEach((i) => {
    const [x, y] = D.ice[i];
    const c = makeCreature({ img: 'penguin', x: x + 26, y: y + 6, s: 30, kind: 'penguin' }, null, 9 + i);
    c.alive = true; residents.push(c);
  });

  function creatureOk(c, x, y) {
    if (c.piece) return inside(c.piece, x, y) && inside(c.piece, x, y - c.s * 0.3);
    return onIce(x, y);
  }

  function popCreature(c, n) {
    c.alive = true; c.born = G.t; c.outT = -99;
    AU.pop(n);
    const fy = c.kind === 'soar' ? c.hy - c.s * 0.25 : c.hy;
    for (let i = 0; i < 10; i++) {
      const a = rand(0, TAU), v = rand(18, 50);
      spark(c.hx, fy - c.s * 0.35, Math.cos(a) * v, Math.sin(a) * v * 0.7 - 10, rand(0.5, 0.9), rand(5, 9), 1);
    }
    for (let i = 0; i < 5; i++) puff(c.hx + rand(-c.s * 0.3, c.s * 0.3), c.hy + rand(-2, 2), 2, rand(8, 13), rand(0.6, 0.9), 0.35, 1);
  }

  function tapCreature(c) {
    if (G.t - c.jumpT < 0.5) return;
    c.jumpT = G.t;
    if (c.kind === 'peek') c.peekHold = G.t;
    AU.boing(c.k);
    for (let i = 0; i < 6; i++) {
      const a = rand(-Math.PI, 0), v = rand(25, 55);
      spark(c.hx + c.dx, c.hy + c.dy - c.s * 0.6, Math.cos(a) * v, Math.sin(a) * v, rand(0.5, 0.8), rand(4, 7), 1);
    }
    if (c.kind === 'sakura') for (let i = 0; i < 8; i++) emitPetal(c);
  }

  function chooseTarget(c, range) {
    for (let k = 0; k < 8; k++) {
      const tx = rand(-range, range);
      if (Math.abs(tx - c.dx) < range * 0.25) continue;
      if (creatureOk(c, c.hx + tx, c.hy) && creatureOk(c, c.hx + (tx + c.dx) / 2, c.hy)) return tx;
    }
    return 0;
  }

  function emitPetal(c) {
    const x = c.hx + rand(-c.s * 0.5, c.s * 0.5), y = c.hy - c.s * rand(0.3, 0.8);
    P.petals.push({ x, y, z: rand(10, 18), vx: rand(6, 16), vy: rand(2, 8), vz: rand(-3, 2), rot: rand(0, TAU), spin: rand(-3, 3), age: 0, landed: -1, sway: rand(0, TAU) });
  }

  function updateCreature(c, dt) {
    if (!c.alive) return;
    const t = G.t;
    if (c.outT > 0 && t - c.outT > 0.4) { c.alive = false; return; }
    switch (c.kind) {
      case 'walk':
      case 'penguin': {
        if (c.slide) {
          const sl = c.slide; sl.k += dt / sl.dur;
          const k = Math.min(1, sl.k);
          c.dx = lerp(sl.from, sl.to, outCubic(k));
          c.rot = (sl.to > sl.from ? 1 : -1) * 1.25 * Math.min(1, k * 4, (1 - k) * 4 + 0.0);
          if (k < 0.9) sl.trail.pts.push([c.hx + c.dx, c.hy - 4]);
          if (k >= 1) { c.slide = null; c.rot = 0; c.pause = rand(1.5, 3); }
          break;
        }
        const sp = c.kind === 'penguin' ? c.s * 0.35 : c.s * 0.22;
        if (c.pause > 0) {
          c.pause -= dt; c.moving = false;
          c.dy *= 0.8; c.rot *= 0.85;
          if (c.pause <= 0) {
            if (c.kind === 'penguin' && Math.random() < 0.3) {
              const to = chooseTarget(c, c.s * 1.4);
              if (to !== 0) {
                const tr = { pts: [], age: 0 }; P.trails.push(tr);
                c.slide = { from: c.dx, to, k: 0, dur: 1.6, trail: tr };
                c.flip = to > c.dx ? -1 : 1;
                break;
              }
            }
            c.tx = chooseTarget(c, c.kind === 'penguin' ? c.s * 1.1 : c.s * 0.75);
          }
        } else {
          const d = c.tx - c.dx, st = sp * dt;
          if (Math.abs(d) <= st) { c.dx = c.tx; c.pause = rand(1.2, 4); }
          else {
            c.dx += Math.sign(d) * st; c.moving = true; c.flip = d > 0 ? -1 : 1;
            if (c.kind === 'penguin') {
              c.rot = Math.sin(t * 11 + c.ph) * 0.16; c.dy = -Math.abs(Math.sin(t * 11 + c.ph)) * 1.5;
              c.printT -= dt;
              if (c.printT <= 0) { c.printT = 0.18; c.printSide *= -1; P.prints.push({ x: c.hx + c.dx, y: c.hy - 1 + c.printSide * 1.6, age: 0 }); }
            } else {
              c.rot = Math.sin(t * 7 + c.ph) * 0.035; c.dy = -Math.abs(Math.sin(t * 7 + c.ph)) * c.s * 0.035;
            }
          }
        }
        break;
      }
      case 'hop': {
        if (c.hopK >= 0) {
          c.hopK += dt / 0.42;
          const k = Math.min(1, c.hopK);
          c.dx = lerp(c.hop0, c.hop1, k); c.dy = -Math.sin(Math.PI * k) * c.s * 0.3;
          c.rot = (c.hop1 > c.hop0 ? 1 : -1) * (0.5 - k) * -0.35;
          if (k >= 1) {
            c.dy = 0; c.rot = 0; c.hopK = -1; c.hopsLeft--;
            puff(c.hx + c.dx, c.hy, 1, 6, 0.6, 0.25, 2);
            if (c.hopsLeft > 0) {
              const nx = c.dx + (c.hop1 - c.hop0);
              if (Math.abs(nx) <= c.s * 0.6 && creatureOk(c, c.hx + nx, c.hy)) { c.hop0 = c.dx; c.hop1 = nx; c.hopK = 0; } else c.pause = rand(1, 2.5);
            } else c.pause = rand(1.4, 3.5);
          }
        } else {
          c.pause -= dt;
          c.dy = 0; c.rot = 0;
          if (c.pause <= 0) {
            const dir = c.dx > 0 ? -1 : c.dx < 0 ? 1 : (Math.random() < 0.5 ? -1 : 1);
            const step = c.s * 0.32 * dir;
            if (Math.abs(c.dx + step) <= c.s * 0.6 && creatureOk(c, c.hx + c.dx + step, c.hy)) { c.hop0 = c.dx; c.hop1 = c.dx + step; c.hopK = 0; c.hopsLeft = 2 + ((Math.random() * 2) | 0); c.flip = dir > 0 ? -1 : 1; }
            else c.pause = 1;
          }
        }
        break;
      }
      case 'sway': c.rot = Math.sin(t * 0.8 + c.ph) * 0.05; break;
      case 'flap': {
        c.pause -= dt;
        if (c.pause <= 0) { c.pause = rand(1.4, 3.2); c.hopK = 0; if (Math.random() < 0.4) c.flip *= -1; }
        if (c.hopK >= 0) { c.hopK += dt / 0.35; const k = Math.min(1, c.hopK); c.dy = -Math.sin(Math.PI * k) * c.s * 0.22; if (k >= 1) { c.hopK = -1; c.dy = 0; } }
        break;
      }
      case 'swing': c.rot = Math.sin(t * 1.1 + c.ph) * 0.13; break;
      case 'soar': {
        const a = t * 0.5 + c.ph;
        c.dx = Math.cos(a) * c.s * 0.6; c.dy = Math.sin(a) * c.s * 0.22;
        c.flip = -Math.sin(a) > 0 ? -1 : 1; c.rot = Math.cos(a) * 0.08;
        break;
      }
      case 'peek': {
        const hold = t - c.peekHold < 3;
        const target = hold ? 1 : ((t + c.ph * 3) % 7) < 4 ? 0.95 : 0.2;
        c.peek += (target - c.peek) * Math.min(1, dt * 2.5);
        break;
      }
      case 'tree': c.rot = Math.sin(t * 0.7 + c.ph) * 0.03; c.dx = Math.sin(t * 0.45 + c.ph) * c.s * 0.07; break;
      case 'bamboo': c.dx = Math.sin(t * 0.6 + c.ph) * 2.5; c.rot = Math.sin(t * 0.6 + c.ph) * 0.04; break;
      case 'flower': c.rot = Math.sin(t * 1.3 + c.ph) * 0.08; break;
      case 'food': c.dy = Math.sin(t * 1.6 + c.ph) * 1.6; c.emit -= dt; if (c.emit <= 0) { c.emit = rand(3, 6); spark(c.hx + rand(-c.s * 0.25, c.s * 0.25), c.hy - c.s * rand(0.5, 0.85), 0, 0, 0.7, rand(9, 13), 2); } break;
      case 'sakura':
        c.rot = Math.sin(t * 1.1 + c.ph) * 0.06;
        c.emit -= dt; if (c.emit <= 0) { c.emit = rand(0.45, 1.1); emitPetal(c); }
        break;
      case 'leaf':
        c.rot = Math.sin(t * 1.2 + c.ph) * 0.12;
        c.emit -= dt;
        if (c.emit <= 0) { c.emit = rand(4, 8); P.leaves.push({ x: c.hx + rand(-6, 6), y: c.hy - c.s * 0.8, z: 0, fall: 0, vx: rand(4, 10), rot: rand(0, TAU), spin: rand(-2, 2), age: 0, landed: -1 }); }
        break;
      case 'seal': {
        c.pause -= dt;
        if (c.pause <= 0) { c.pause = rand(4, 8); c.liftT = t; }
        const k = (t - c.liftT) / 1.6;
        c.rot = k < 1 ? -Math.sin(Math.PI * k) * 0.18 : 0;
        break;
      }
    }
  }

  function popScale(c) {
    if (c.outT > 0) return Math.max(0, 1 - (G.t - c.outT) / 0.35);
    const k = (G.t - c.born) / 0.6;
    if (k >= 1) return 1;
    if (k <= 0) return 0;
    return outBack(k, 2.6);
  }

  function drawSprite(im, x, y, w, h, ax, ay) { ctx.drawImage(im, -w * ax + x, -h * ay + y, w, h); }

  function drawBamboo(x, y, s) {
    const offs = [[-0.55, 1.35], [-0.25, 1.7], [0.28, 1.55], [0.58, 1.2]];
    for (const [ox, hh] of offs) {
      const bx = x + ox * s, top = y - hh * s, bw = s * 0.085;
      const g = ctx.createLinearGradient(bx - bw, 0, bx + bw, 0);
      g.addColorStop(0, '#4f8a2a'); g.addColorStop(0.45, '#a6d25e'); g.addColorStop(1, '#3d7020');
      ctx.fillStyle = g; ctx.fillRect(bx - bw / 2, top, bw, y - top);
      ctx.fillStyle = 'rgba(40,80,20,0.8)';
      for (let ny = y - s * 0.3; ny > top + 2; ny -= s * 0.3) ctx.fillRect(bx - bw * 0.62, ny, bw * 1.24, 1.4);
      ctx.fillStyle = '#5fa333';
      for (let l = 0; l < 3; l++) {
        ctx.save(); ctx.translate(bx, top + l * s * 0.18); ctx.rotate((l % 2 ? 1 : -1) * 0.9 + Math.sin(G.t + ox * 5) * 0.08);
        ctx.beginPath(); ctx.ellipse(s * 0.16, 0, s * 0.17, s * 0.045, 0, 0, TAU); ctx.fill(); ctx.restore();
      }
    }
  }

  function drawMound(x, y, s) {
    const g = ctx.createRadialGradient(x - s * 0.2, y - s * 0.25, s * 0.05, x, y - s * 0.05, s * 0.8);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#eef4fa'); g.addColorStop(1, '#c5d6e6');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, s * 0.75, s * 0.3, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
  }

  function drawCreature(c) {
    const ps = popScale(c);
    if (ps <= 0.002) return;
    const im = IMG[c.img];
    if (!im) return;
    const t = G.t;
    const k = c.s / Math.max(im.width, im.height);
    const w = im.width * k, h = im.height * k;
    const jk = (t - c.jumpT) / 0.6;
    const jump = jk >= 0 && jk < 1 ? -Math.sin(Math.PI * jk) * c.s * 0.45 : 0;
    const squash = jk >= 0.85 && jk < 1.15 ? 1 - Math.sin(Math.PI * (jk - 0.85) / 0.3) * 0.12 : 1;
    const x = c.hx + c.dx, y = c.hy + c.dy + jump;
    const breathe = 1 + Math.sin(t * 2.2 + c.ph) * 0.012;

    if (c.kind === 'soar') {
      ctx.globalAlpha = 0.22 * ps;
      ctx.drawImage(shadowSpr, x - w * 0.3 + 10, c.hy + 18 - 4, w * 0.6, 8);
      ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(x, y - c.s * 0.35); ctx.rotate(c.rot); ctx.scale(c.flip * ps, ps);
      ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
      return;
    }
    // ground shadow
    const shW = (c.kind === 'tree' ? c.s * 1.2 : c.kind === 'flower' || c.kind === 'sakura' ? c.s * 1.3 : w * 0.78) * ps * (1 + jump / (c.s * 1.6));
    if (c.kind !== 'swing' && c.kind !== 'peek') {
      ctx.globalAlpha = 0.55;
      ctx.drawImage(shadowSpr, c.hx + c.dx - shW / 2 + 1.5, c.hy - shW * 0.09 + 1, shW, shW * 0.2);
      ctx.globalAlpha = 1;
    }
    ctx.save();
    ctx.translate(x, y);
    switch (c.kind) {
      case 'swing': {
        ctx.translate(0, -c.s * 0.55); ctx.rotate(c.rot); ctx.scale(ps, ps);
        ctx.drawImage(im, -w / 2, -h * 0.1, w, h);
        break;
      }
      case 'peek': {
        ctx.scale(ps, ps);
        ctx.save(); ctx.beginPath(); ctx.rect(-c.s, -c.s * 2, c.s * 2, c.s * 2 - c.s * 0.05); ctx.clip();
        const up = (1 - c.peek) * h * 0.62 + jump;
        ctx.drawImage(im, -w / 2, -h - c.s * 0.05 + up - jump, w, h);
        ctx.restore();
        drawMound(0, -jump, c.s);
        break;
      }
      case 'tree': {
        const tr = IMG.deciduous_tree;
        ctx.rotate(c.rot); ctx.scale(ps, ps);
        const tk = (c.s * 1.45) / Math.max(tr.width, tr.height);
        ctx.drawImage(tr, -tr.width * tk / 2, -tr.height * tk, tr.width * tk, tr.height * tk);
        const kw = w * 0.62, kh = h * 0.62;
        ctx.drawImage(im, -kw / 2 + c.dx * 0.6 - c.s * 0.04, -c.s * 0.72 - kh / 2, kw, kh);
        break;
      }
      case 'bamboo': {
        ctx.scale(ps, ps);
        ctx.save(); ctx.rotate(c.rot * 0.5); drawBamboo(-c.dx, 0, c.s); ctx.restore();
        ctx.rotate(c.rot);
        ctx.scale(1, breathe + Math.max(0, Math.sin(t * 5 + c.ph)) * 0.02);
        ctx.drawImage(im, -w / 2, -h, w, h);
        break;
      }
      case 'flower':
      case 'sakura': {
        ctx.scale(ps, ps);
        const offs = c.kind === 'sakura' ? [[-0.45, -0.1, 0.8], [0.4, -0.35, 0.7], [0, 0, 1]] : [[-0.42, 0.04, 0.8], [0.42, 0.06, 0.85], [0, 0, 1]];
        for (let i = 0; i < offs.length; i++) {
          const [ox, oy, sc] = offs[i];
          ctx.save(); ctx.translate(ox * c.s, oy * c.s);
          ctx.rotate(Math.sin(t * 1.3 + c.ph + i * 1.7) * 0.09);
          ctx.drawImage(im, -w * sc / 2, -h * sc, w * sc, h * sc);
          ctx.restore();
        }
        break;
      }
      default: {
        ctx.rotate(c.rot);
        ctx.scale(c.flip * ps * (2 - squash), ps * squash * breathe);
        ctx.drawImage(im, -w / 2, -h, w, h);
      }
    }
    ctx.restore();
  }

  // ------------------------------------------------------------------ pieces flow
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

  function startRound() {
    G.mode = 'play';
    G.queue = G.plays === 0 ? pieces.slice() : shuffle(pieces.slice());
    G.plays++;
    later(1.0, nextPiece);
  }

  function nextPiece() {
    const p = G.queue.shift();
    if (!p) { celebrate(); return; }
    G.cur = p;
    p.state = 'emerging'; p.st = 0; p.x = DOCK.x; p.y = DOCK.y; p.sc = p.ds * 0.8; p.rot = 0; p.alpha = 0;
    p.misses = 0; p.idleT = 0; p.lastHint = G.t - (G.placed() === 0 ? 4 : 0); p.lastNudge = G.t; p.ringT = 0;
    AU.emerge();
    const rr = Math.max(p.w, p.h) * p.ds * 0.5;
    for (let i = 0; i < 3; i++) later(i * 0.25, () => ring(DOCK.x, DOCK.y, rr * 0.5, rr * 1.3, 1.6, 0.5, 2));
    for (let i = 0; i < 22; i++) {
      const a = rand(0, TAU), rad = rr * rand(0.4, 0.9);
      drop(DOCK.x + Math.cos(a) * rad, DOCK.y + Math.sin(a) * rad * 0.8, 2, Math.cos(a) * rand(10, 35), Math.sin(a) * rand(8, 25), rand(40, 90));
    }
  }
  G.placed = () => pieces.filter((p) => p.state === 'placed').length;

  const snapR = (p) => Math.min(260, clamp(p.diag * 0.2, 80, 150) + 30 * p.misses);

  function grabbable(p) { return p && (p.state === 'floating' || p.state === 'returning' || p.state === 'guided' || (p.state === 'emerging' && p.st > 0.25)); }

  function hitPiece(p, m) {
    const lx = (m.x - p.x) / p.sc, ly = (m.y - p.y) / p.sc;
    const mg = 40 / p.sc;
    if (Math.abs(lx) > p.w / 2 + mg || Math.abs(ly) > p.h / 2 + mg) return false;
    return true;
  }

  function beginSnap(p) {
    p.state = 'snapping'; p.st = 0; p.fx = p.x; p.fy = p.y; p.fsc = p.sc; p.frot = p.rot;
  }

  function placed(p) {
    p.state = 'placed'; p.x = p.cx; p.y = p.cy; p.sc = 1; p.rot = 0; p.alpha = 1;
    p.flashT = G.t;
    rebuildLand();
    AU.snap();
    G.busy = Math.max(G.busy, 6);
    // light: expanding ring + sparkles along the coast
    for (let i = 0; i < 46; i++) {
      const e = pick(p.edge);
      const a = Math.atan2(e[1] - p.cy, e[0] - p.cx) + rand(-0.4, 0.4);
      const v = rand(20, 70);
      spark(e[0], e[1], Math.cos(a) * v, Math.sin(a) * v, rand(0.6, 1.2), rand(7, 14), 0);
    }
    // the sea splashes against the new coast
    for (let i = 0; i < 70; i++) {
      const e = pick(p.edge);
      const a = Math.atan2(e[1] - p.cy, e[0] - p.cx) + rand(-0.6, 0.6);
      const v = rand(14, 48);
      drop(e[0], e[1], 1, Math.cos(a) * v, Math.sin(a) * v, rand(50, 120), true);
    }
    for (let i = 0; i < 14; i++) {
      const e = pick(p.edge);
      const a = Math.atan2(e[1] - p.cy, e[0] - p.cx);
      const ex = e[0] + Math.cos(a) * 6, ey = e[1] + Math.sin(a) * 6;
      if (isWater(ex, ey)) later(rand(0, 0.3), () => ring(ex, ey, 3, rand(22, 38), 2.2, 0.55, 1.6));
    }
    // inhabitants appear one by one
    const list = p.creatures.slice().sort((a, b) => (a.kind === 'soar') - (b.kind === 'soar') || a.hy - b.hy);
    list.forEach((c, i) => later(0.8 + i * 0.55, () => popCreature(c, i)));
    const done = 0.8 + list.length * 0.55 + 1.3;
    G.busy = Math.max(G.busy, done + 1);
    later(done, () => { if (G.mode === 'play') nextPiece(); });
  }

  // small waves lapping at the shore of the floating land
  function lapAt(p) {
    const e = pick(p.edge);
    const ex = p.x + (e[0] - p.cx) * p.sc, ey = p.y + (e[1] - p.cy) * p.sc;
    const a = Math.atan2(ey - p.y, ex - p.x);
    const wx = ex + Math.cos(a) * 3, wy = ey + Math.sin(a) * 3;
    if (isWater(wx, wy)) ring(wx, wy, 2, rand(9, 15), 1.8, 0.45, 1.2);
  }

  function guide(p) {
    p.state = 'guided'; p.st = 0; p.fx = p.x; p.fy = p.y; p.fsc = p.sc;
    p.hintT = G.t;
  }

  function updatePiece(p, dt) {
    const t = G.t;
    switch (p.state) {
      case 'emerging': {
        p.st += dt;
        const k = Math.min(1, p.st / 1.25);
        p.sc = p.ds * (0.8 + 0.2 * outBack(k, 2));
        p.alpha = Math.min(1, k * 1.8);
        p.x = DOCK.x; p.y = DOCK.y + (1 - outCubic(k)) * 16;
        if (k >= 1) {
          p.state = 'floating'; p.st = 0;
          // the very first piece shows where it belongs right away
          if (G.plays === 1 && G.placed() === 0) { p.hintT = G.t + 0.4; p.lastHint = G.t; later(0.4, () => AU.hint()); }
        }
        break;
      }
      case 'floating': {
        p.st += dt; p.idleT += dt;
        const bobX = Math.sin(t * 0.7) * 3, bobY = Math.sin(t * 1.5) * 3.2;
        let nx = 0, ny = 0;
        const nk = (t - p.nudgeT) / 2.6;
        if (nk >= 0 && nk < 1) {
          const amt = Math.sin(Math.PI * nk) * 0.3;
          const dx = p.cx - DOCK.x, dy = p.cy - DOCK.y, d = Math.hypot(dx, dy) || 1;
          const L = Math.min(d * amt, 170 * Math.sin(Math.PI * nk));
          nx = dx / d * L; ny = dy / d * L;
          if (Math.random() < 0.5) spark(p.x + rand(-20, 20), p.y + rand(-20, 20), dx / d * 40, dy / d * 40, 0.8, rand(6, 10), 0);
        }
        p.x += (DOCK.x + bobX + nx - p.x) * Math.min(1, dt * 4);
        p.y += (DOCK.y + bobY + ny - p.y) * Math.min(1, dt * 4);
        p.rot = Math.sin(t * 0.9) * 0.018;
        p.sc += (p.ds - p.sc) * Math.min(1, dt * 5);
        p.ringT -= dt;
        if (p.ringT <= 0) { p.ringT = 0.35; lapAt(p); }
        // gentle help when nobody touches it
        if (p.idleT > 6 && t - p.lastHint > 7) { p.lastHint = t; p.hintT = t; AU.hint(); }
        if (p.idleT > 15 && t - p.lastNudge > 10) { p.lastNudge = t; p.nudgeT = t; }
        if (p.idleT > 32 && nk >= 1) guide(p);
        break;
      }
      case 'dragging': {
        const dr = drag;
        p.sc += (1 - p.sc) * (1 - Math.exp(-dt * 9));
        let x = dr.mx - dr.gx * p.sc, y = dr.my - dr.gy * p.sc;
        const dx = p.cx - x, dy = p.cy - y, d = Math.hypot(dx, dy);
        const R = snapR(p), Rm = R * 1.9;
        if (d < Rm) { const f = 0.5 * Math.pow(1 - d / Rm, 1.4); x += dx * f; y += dy * f; }
        x = clamp(x, VIS.x0 + 30, VIS.x1 - 30); y = clamp(y, VIS.y0 + 30, VIS.y1 - 30);
        const vx = (x - p.x) / Math.max(dt, 0.001);
        p.x += (x - p.x) * (1 - Math.exp(-dt * 30));
        p.y += (y - p.y) * (1 - Math.exp(-dt * 30));
        p.rot += (clamp(vx * 0.00012, -0.07, 0.07) - p.rot) * Math.min(1, dt * 8);
        p.near = d < Rm ? 1 - d / Rm : 0;
        // wake behind the moving land
        p.wakeT = (p.wakeT || 0) - dt;
        if (p.wakeT <= 0 && Math.abs(vx) + Math.abs(dy) > 0) {
          p.wakeT = 0.08;
          const e = pick(p.edge);
          const wx = p.x + (e[0] - p.cx) * p.sc, wy = p.y + (e[1] - p.cy) * p.sc;
          if (isWater(wx, wy)) puff(wx, wy, 2, rand(6, 10), 1.6, 0.3);
        }
        if (Math.hypot(p.cx - p.x, p.cy - p.y) < R * 0.42 && p.sc > 0.9) { drag = null; beginSnap(p); }
        break;
      }
      case 'returning': {
        p.st += dt;
        const k = Math.min(1, p.st / 0.75), e = outCubic(k);
        p.x = lerp(p.fx, DOCK.x, e); p.y = lerp(p.fy, DOCK.y, e); p.sc = lerp(p.fsc, p.ds, e); p.rot = lerp(p.frot, 0, e);
        if (k >= 1) { p.state = 'floating'; p.st = 0; }
        break;
      }
      case 'guided': {
        p.st += dt;
        const k = Math.min(1, p.st / 2.8), e = inOutSine(k);
        p.x = lerp(p.fx, p.cx, e); p.y = lerp(p.fy, p.cy, e) - Math.sin(Math.PI * k) * 20; p.sc = lerp(p.fsc, 1, e);
        p.rot = Math.sin(Math.PI * k) * 0.03;
        if (Math.random() < 0.6) spark(p.x + rand(-30, 30), p.y + rand(-20, 20), rand(-10, 10), rand(-10, 10), 0.9, rand(6, 10), 0);
        if (k >= 1) beginSnap(p);
        break;
      }
      case 'snapping': {
        p.st += dt;
        const k = Math.min(1, p.st / 0.26), e = outCubic(k);
        p.x = lerp(p.fx, p.cx, e); p.y = lerp(p.fy, p.cy, e);
        p.sc = lerp(p.fsc, 1, e) * (1 + Math.sin(Math.PI * k) * 0.035); p.rot = lerp(p.frot || 0, 0, e);
        if (k >= 1) placed(p);
        break;
      }
      case 'sinking': {
        p.st += dt;
        const k = Math.min(1, p.st / 0.9);
        p.alpha = 1 - k; p.sc = 1 - 0.04 * k;
        if (k >= 1) { p.state = 'hidden'; p.alpha = 0; }
        break;
      }
    }
  }

  function drawPiece(p, lifted) {
    const a = p.alpha;
    if (a <= 0.002) return;
    const r = lifted ? 1 : 0;
    const off = lerp(7, 16, r) * p.sc, offy = lerp(10, 24, r) * p.sc;
    ctx.save();
    ctx.translate(p.x + off, p.y + offy); ctx.rotate(p.rot); ctx.scale(p.sc, p.sc);
    ctx.globalAlpha = a * (lifted ? 0.32 : 0.4);
    ctx.drawImage(p.shBmp, -p.w / 2 - p.sp, -p.h / 2 - p.sp, p.w + p.sp * 2, p.h + p.sp * 2);
    ctx.restore();
    ctx.save();
    ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(p.sc, p.sc);
    ctx.globalAlpha = a;
    ctx.drawImage(p.bmp, -p.w / 2 - p.pad, -p.h / 2 - p.pad, p.w + p.pad * 2, p.h + p.pad * 2);
    if (lifted) {
      // a sunny sheen while it is held
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.08 + 0.05 * Math.sin(G.t * 4);
      ctx.drawImage(p.bmp, -p.w / 2 - p.pad, -p.h / 2 - p.pad, p.w + p.pad * 2, p.h + p.pad * 2);
    }
    ctx.restore();
  }

  function drawGlow(p, a, grow) {
    if (a <= 0.003) return;
    const g = 1 + (grow || 0);
    ctx.save();
    ctx.globalAlpha = Math.min(1, a);
    ctx.translate(p.cx, p.cy); ctx.scale(g, g);
    ctx.drawImage(p.glowBmp, -p.w / 2 - p.gp, -p.h / 2 - p.gp, p.w + p.gp * 2, p.h + p.gp * 2);
    ctx.restore();
  }

  // ------------------------------------------------------------------ celebration & reset
  const replay = { visible: false, t0: 0, x: 0, y: 0, r: 46 };
  function celebrate() {
    G.mode = 'celebrate'; G.celebT = G.t; G.cur = null; G.busy = 14;
    AU.complete();
    const order = pieces.slice().sort((a, b) => a.cx - b.cx);
    order.forEach((p, i) => later(0.3 + i * 0.5, () => {
      AU.note(i + 2);
      for (let k = 0; k < 30; k++) {
        const e = pick(p.edge);
        spark(e[0], e[1], rand(-30, 30), rand(-40, 0), rand(0.8, 1.4), rand(8, 14), 0);
      }
      p.flashT = G.t;
    }));
    later(2.0, () => { G.rainbowT = G.t; });
    const all = pieces.flatMap((p) => p.creatures).concat(residents).filter((c) => c.alive).sort((a, b) => a.hx - b.hx);
    all.forEach((c, i) => later(3.0 + i * 0.07, () => { c.jumpT = G.t; }));
    later(5.5, () => { replay.visible = true; replay.t0 = G.t; });
  }

  function resetGame() {
    if (G.mode === 'resetting') return;
    G.mode = 'resetting'; replay.visible = false; G.busy = 6;
    AU.back();
    let n = 0;
    for (const p of pieces) for (const c of p.creatures) if (c.alive) { const d = n++ * 0.04; later(d, () => { c.outT = G.t; }); }
    const t1 = n * 0.04 + 0.5;
    pieces.forEach((p, i) => later(t1 + i * 0.3, () => {
      p.state = 'sinking'; p.st = 0; p.x = p.cx; p.y = p.cy; p.alpha = 1;
      rebuildLand();
      for (let k = 0; k < 10; k++) { const e = pick(p.edge); ring(e[0], e[1], 2, rand(16, 30), 2, 0.5, 1.4); }
      AU.splash(0.8);
    }));
    later(t1 + pieces.length * 0.3 + 1.2, () => { G.rainbowT = -99; startRound(); });
  }

  // ------------------------------------------------------------------ ambient sea life
  const boat = { x: 800, y: 402, dir: 1, x0: 772, x1: 1004, wake: 0, pause: 0, s: 40 };
  const gulls = { list: [], next: 14 };
  const clouds = [];
  function initClouds() {
    const defs = [[170, 70, 3, 300, 12], [130, 56, 11, 640, 9], [150, 62, 23, 180, 14]];
    defs.forEach(([w, h, seed, y, sp], i) => {
      const img = makeCloud(w * 2, h * 2, seed);
      clouds.push({ img, sh: makeCloudShadow(img), w, h, x: FR[0] + (i * 0.37 + 0.1) * (FR[2] - FR[0]), y, sp });
    });
  }

  function pickSeaSpot(avoidDock) {
    const ok = clearSea.filter(([x, y]) => x > VIS.x0 + 60 && x < VIS.x1 - 60 && y > VIS.y0 + 60 && y < VIS.y1 - 60 &&
      !(avoidDock && Math.abs(x - DOCK.x) < DOCK.w * 0.75 && Math.abs(y - DOCK.y) < DOCK.h * 0.75) &&
      !(Math.abs(y - boat.y) < 50 && x > boat.x0 - 40 && x < boat.x1 + 40));
    return ok.length ? pick(ok) : null;
  }

  function startEvent() {
    const r = Math.random();
    const spot = pickSeaSpot(true);
    if (!spot) return;
    const [x, y] = spot;
    if (r < 0.42) G.event = { type: 'whale', x, y, t: 0, s: 66, flip: Math.random() < 0.5 ? 1 : -1, spouts: [1.6, 3.7] };
    else if (r < 0.84) G.event = { type: 'dolphin', x, y, t: 0, s: 40, dir: Math.random() < 0.5 ? -1 : 1, jumps: [0, 0.45, 1.9] };
    else {
      const a = rand(0, TAU);
      G.event = { type: 'turtle', x, y, t: 0, s: 40, vx: Math.cos(a) * 6, vy: Math.sin(a) * 4, dur: 11 };
    }
  }

  function updateEvent(ev, dt) {
    ev.t += dt;
    if (ev.type === 'whale') {
      if (ev.t < 0.05 && !ev.r0) { ev.r0 = 1; ring(ev.x, ev.y, 10, 40, 2, 0.4, 1.6); }
      for (let i = 0; i < ev.spouts.length; i++) if (ev.t >= ev.spouts[i]) { ev.spouts.splice(i, 1); whaleSpout(ev); }
      if (ev.t > 5.4 && !ev.r1) { ev.r1 = 1; ring(ev.x, ev.y, 10, 44, 2.2, 0.4, 1.6); }
      return ev.t < 7;
    }
    if (ev.type === 'dolphin') {
      const pos = dolphinPos(ev);
      for (const j of pos) {
        if (j.k >= 0 && !j.d.a) { j.d.a = 1; splashAt(j.x0, j.y0, 0.7); }
        if (j.k >= 1 && !j.d.b) { j.d.b = 1; splashAt(j.x1, j.y1, 1); }
      }
      return ev.t < 3.4;
    }
    if (ev.type === 'turtle') {
      const nx = ev.x + ev.vx * dt, ny = ev.y + ev.vy * dt;
      if (gridAt(nx + ev.vx * 4, ny + ev.vy * 4) !== '0') { ev.vx *= -1; ev.vy *= -1; } else { ev.x = nx; ev.y = ny; }
      if (Math.random() < dt * 1.5) P.bubbles.push({ x: ev.x + rand(-6, 6), y: ev.y - 6, age: 0, life: rand(1.2, 2), r: rand(1.2, 2.4) });
      return ev.t < ev.dur;
    }
    return false;
  }

  function whaleSpout(ev) {
    AU.spout();
    const bx = ev.x - ev.flip * ev.s * 0.18, by = ev.y - ev.s * 0.18;
    for (let i = 0; i < 34; i++) drop(bx + rand(-2, 2), by, rand(26, 34), rand(-16, 16), rand(-8, 8), rand(30, 95), Math.random() < 0.5);
    for (let i = 0; i < 4; i++) puff(bx + rand(-4, 4), by - rand(28, 44), 3, rand(10, 16), 1.5, 0.35, 1);
  }

  function splashAt(x, y, g) {
    AU.splash(g);
    ring(x, y, 2, 22, 1.8, 0.5, 1.5);
    later(0.2, () => ring(x, y, 2, 14, 1.4, 0.4, 1.2));
    for (let i = 0; i < 14; i++) { const a = rand(0, TAU), v = rand(10, 30); drop(x, y, 1, Math.cos(a) * v, Math.sin(a) * v * 0.6, rand(40, 85)); }
  }

  function dolphinPos(ev) {
    return ev.jumps.map((j0, i) => {
      const k = (ev.t - j0) / 1.05;
      const x0 = ev.x + i * 18 * ev.dir * -1 + (i === 2 ? ev.dir * -40 : 0), y0 = ev.y + i * 6;
      const x1 = x0 + ev.dir * 74, y1 = y0 + 4;
      ev.ds = ev.ds || [{}, {}, {}];
      return { k, x0, y0, x1, y1, d: ev.ds[i] };
    });
  }

  function drawEvent(ev) {
    if (ev.type === 'whale') {
      const im = IMG.whale; if (!im) return;
      const t = ev.t;
      const rise = t < 1.2 ? outCubic(t / 1.2) : t > 5.4 ? 1 - Math.min(1, (t - 5.4) / 1.4) : 1;
      const k = ev.s / Math.max(im.width, im.height), w = im.width * k, h = im.height * k;
      const sink = (1 - rise) * h * 0.5;
      ctx.save();
      ctx.beginPath(); ctx.rect(ev.x - w, ev.y - h * 1.5, w * 2, h * 1.5 + h * 0.08); ctx.clip();
      ctx.globalAlpha = 0.35 + 0.65 * rise;
      ctx.translate(ev.x, ev.y + sink + Math.sin(t * 1.4) * 1.5); ctx.scale(ev.flip, 1);
      ctx.drawImage(im, -w / 2, -h * 0.72, w, h);
      ctx.restore();
      // foam at the waterline
      ctx.globalAlpha = 0.45 * rise;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(ev.x, ev.y + h * 0.07, w * 0.5, 4, 0, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (ev.type === 'dolphin') {
      const im = IMG.dolphin; if (!im) return;
      const k0 = ev.s / Math.max(im.width, im.height), w = im.width * k0, h = im.height * k0;
      for (const j of dolphinPos(ev)) {
        if (j.k < 0 || j.k > 1) continue;
        const x = lerp(j.x0, j.x1, j.k), y = lerp(j.y0, j.y1, j.k) - Math.sin(Math.PI * j.k) * 42;
        const vx = (j.x1 - j.x0), vy = (j.y1 - j.y0) - Math.cos(Math.PI * j.k) * 42 * Math.PI;
        const ang = Math.atan2(vy, vx);
        ctx.globalAlpha = 0.25; ctx.drawImage(shadowSpr, x - 14, lerp(j.y0, j.y1, j.k) - 3, 28, 7); ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(x, y);
        if (ev.dir < 0) { ctx.rotate(ang - (-1.9)); ctx.drawImage(im, -w / 2, -h / 2, w, h); }
        else { ctx.rotate(ang - (-1.24)); ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h / 2, w, h); }
        ctx.restore();
      }
    } else if (ev.type === 'turtle') {
      const im = IMG.turtle; if (!im) return;
      const k = ev.s / Math.max(im.width, im.height), w = im.width * k, h = im.height * k;
      const env = Math.min(1, ev.t / 1.5, (ev.dur - ev.t) / 1.5);
      ctx.save(); ctx.globalAlpha = 0.55 * env;
      ctx.translate(ev.x, ev.y + Math.sin(ev.t * 2) * 1.2);
      ctx.rotate(Math.sin(ev.t * 1.3) * 0.06);
      ctx.scale(ev.vx > 0 ? -1 : 1, 1);
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }

  function updateAmbient(dt) {
    if (G.busy > 0) G.busy -= dt;
    if (G.event) {
      if (!updateEvent(G.event, dt)) { G.event = null; G.ambT = rand(6, 11); }
    } else {
      G.ambT -= dt;
      const dragging = G.cur && (G.cur.state === 'dragging' || G.cur.state === 'snapping');
      if (G.ambT <= 0 && G.busy <= 0 && !dragging) startEvent();
    }
    // sailboat
    if (boat.pause > 0) { boat.pause -= dt; if (boat.pause <= 0) boat.dir *= -1; }
    else {
      boat.x += boat.dir * 6.5 * dt;
      if (boat.x > boat.x1 || boat.x < boat.x0) { boat.x = clamp(boat.x, boat.x0, boat.x1); boat.pause = 3; }
      boat.wake -= dt;
      if (boat.wake <= 0) { boat.wake = 0.22; puff(boat.x - boat.dir * boat.s * 0.42, boat.y + 1 + rand(-1.5, 1.5), 1.5, rand(7, 11), 3.2, 0.42); }
    }
    // gulls
    gulls.next -= dt;
    if (gulls.next <= 0) {
      gulls.next = rand(22, 38);
      const dir = Math.random() < 0.5 ? 1 : -1;
      const y = rand(VIS.y0 + 120, (VIS.y0 + VIS.y1) / 2);
      const n = 2 + ((Math.random() * 2) | 0);
      for (let i = 0; i < n; i++) gulls.list.push({ x: dir > 0 ? VIS.x0 - 40 - i * 34 : VIS.x1 + 40 + i * 34, y: y + i * 16 * (i % 2 ? 1 : -1), dir, ph: rand(0, TAU), sp: rand(42, 52) });
    }
    gulls.list = gulls.list.filter((g) => { g.x += g.dir * g.sp * dt; g.y += Math.sin(G.t * 0.8 + g.ph) * 4 * dt; return g.x > VIS.x0 - 200 && g.x < VIS.x1 + 200; });
    // clouds
    for (const c of clouds) { c.x += c.sp * dt; if (c.x - c.w > VIS.x1 + 20) c.x = VIS.x0 - c.w - rand(20, 200); }
    // sea glints
    while (P.glints.length < 14) {
      const [x, y] = pick(D.seaPts);
      P.glints.push({ x: x + rand(-4, 4), y: y + rand(-4, 4), age: -rand(0, 1.5), life: rand(1.0, 1.8), s: rand(7, 13) });
    }
    // light snowfall over Antarctica
    if (P.snow.length < 28 && Math.random() < dt * 6) {
      const x = rand(VIS.x0, VIS.x1);
      const ys = [];
      for (let y = VIS.y1; y > VIS.y0 + 200; y -= 8) { if (gridAt(x, y) === '3') ys.push(y); }
      if (ys.length) { const ly = pick(ys); P.snow.push({ x, y: ly - rand(60, 120), ly, vx: rand(-4, 4), vy: rand(10, 16), age: 0, landed: -1, s: rand(1.1, 2.0) }); }
    }
  }

  function drawGull(g) {
    const f = Math.sin(G.t * 9 + g.ph);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#0b2a40';
    ctx.beginPath(); ctx.ellipse(g.x + 6, g.y + 46, 7, 2.4, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(g.x, g.y); ctx.scale(g.dir, 1);
    ctx.strokeStyle = '#4a5560'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-11, -f * 5); ctx.quadraticCurveTo(-5, -4 - f * 3, 0, 0); ctx.quadraticCurveTo(5, -4 - f * 3, 11, -f * 5); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0.5, 3.2, 1.7, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // rainbow bitmap: soft bands that fade out toward the sea at both feet
  const RB = { cx: 962, cy: 650, R: 196, img: null };
  function buildRainbow() {
    const pad = 10, w = RB.R * 2 + pad * 2, h = RB.R + pad * 2;
    const r = 2;
    const c = makeCanvas(w * r, h * r), x = c.getContext('2d');
    x.scale(r, r);
    const cols = ['255,70,70', '255,155,45', '255,232,70', '90,205,100', '70,155,255', '95,95,225', '175,95,215'];
    x.lineCap = 'butt';
    for (let i = 0; i < cols.length; i++) {
      x.strokeStyle = 'rgba(' + cols[i] + ',0.95)';
      x.lineWidth = 8.5;
      x.beginPath(); x.arc(pad + RB.R, pad + RB.R, RB.R - 4 - i * 7.5, Math.PI, Math.PI * 2); x.stroke();
    }
    x.globalCompositeOperation = 'destination-in';
    const g = x.createLinearGradient(0, pad, 0, pad + RB.R);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,0.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    RB.img = c; RB.w = w; RB.h = h; RB.pad = pad;
  }
  function drawRainbow() {
    const k = (G.t - G.rainbowT);
    if (k < 0 || G.rainbowT < 0) return;
    if (!RB.img) buildRainbow();
    ctx.globalAlpha = Math.min(1, k / 2.5) * 0.5;
    ctx.drawImage(RB.img, RB.cx - RB.R - RB.pad, RB.cy - RB.R - RB.pad, RB.w, RB.h);
    ctx.globalAlpha = 1;
  }

  function drawReplay() {
    if (!replay.visible) return;
    const k = Math.min(1, (G.t - replay.t0) / 0.6);
    const s = outBack(k, 2) * (1 + Math.sin(G.t * 2.4) * 0.04);
    replay.x = W - 74; replay.y = H - 74;
    setScreen(ctx);
    ctx.save(); ctx.translate(replay.x, replay.y); ctx.scale(s, s);
    ctx.shadowColor = 'rgba(0,30,60,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 4;
    const g = ctx.createLinearGradient(0, -46, 0, 46);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e3eef8');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 46, 0, TAU); ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#2f86d2'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 22, -Math.PI * 0.35, Math.PI * 1.35); ctx.stroke();
    const ax = Math.cos(-Math.PI * 0.35) * 22, ay = Math.sin(-Math.PI * 0.35) * 22;
    ctx.fillStyle = '#2f86d2';
    ctx.beginPath(); ctx.moveTo(ax + 11, ay - 2); ctx.lineTo(ax - 7, ay - 12); ctx.lineTo(ax - 4, ay + 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ------------------------------------------------------------------ particles
  function updateParticles(dt) {
    P.rings = P.rings.filter((r) => (r.age += dt) < r.life);
    P.drops = P.drops.filter((d) => {
      d.vz -= 240 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
      if (d.z <= 0) { if (isWater(d.x, d.y) && Math.random() < 0.6) ring(d.x, d.y, 0.5, rand(5, 9), 1.1, 0.45, 1); return false; }
      return true;
    });
    P.sparks = P.sparks.filter((s) => { s.age += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= 0.97; s.vy *= 0.97; return s.age < s.life; });
    P.puffs = P.puffs.filter((p) => (p.age += dt) < p.life);
    P.trails = P.trails.filter((tr) => (tr.age += dt) < 12);
    P.prints = P.prints.filter((p) => (p.age += dt) < 9);
    P.glints = P.glints.filter((g) => (g.age += dt) < g.life);
    P.bubbles = P.bubbles.filter((b) => { b.age += dt; b.y -= 4 * dt; return b.age < b.life; });
    P.petals = P.petals.filter((p) => {
      p.age += dt;
      if (p.landed < 0) {
        p.vz -= 9 * dt; p.vz = Math.max(p.vz, -9);
        p.x += (p.vx + Math.sin(p.age * 2.4 + p.sway) * 10) * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.spin * dt;
        if (p.z <= 0) { p.z = 0; p.landed = 0; p.water = isWater(p.x, p.y); if (p.water) ring(p.x, p.y, 0.5, 6, 1.6, 0.35, 0.8); }
        return p.age < 20;
      }
      p.landed += dt;
      if (p.water) { p.x += 2.2 * dt; p.rot += 0.1 * dt; }
      return p.landed < 7;
    });
    P.leaves = P.leaves.filter((l) => {
      l.age += dt;
      if (l.landed < 0) {
        l.fall += dt * 9; l.x += (l.vx + Math.sin(l.age * 3) * 14) * dt; l.rot += l.spin * dt;
        if (l.fall > 26) { l.landed = 0; }
        return true;
      }
      l.landed += dt; return l.landed < 5;
    });
    P.snow = P.snow.filter((s) => {
      s.age += dt;
      if (s.landed < 0) { s.x += s.vx * dt; s.y += s.vy * dt; if (s.y >= s.ly) { s.landed = 0; } return true; }
      s.landed += dt; return s.landed < 6;
    });
  }

  function drawWaterFx() {
    // sun glints
    ctx.globalCompositeOperation = 'lighter';
    for (const g of P.glints) {
      if (g.age < 0) continue;
      const k = g.age / g.life, a = Math.sin(Math.PI * k);
      ctx.globalAlpha = a * 0.55;
      const s = g.s * (0.6 + 0.4 * a);
      ctx.drawImage(starSpr, g.x - s / 2, g.y - s / 2, s, s);
    }
    ctx.globalCompositeOperation = 'source-over';
    // wakes and foam
    for (const p of P.puffs) {
      if (p.col !== 0) continue;
      const k = p.age / p.life;
      const r = lerp(p.r0, p.r1, outCubic(k));
      ctx.globalAlpha = p.a * (1 - k);
      ctx.drawImage(glowSpr, p.x - r, p.y - r * 0.6, r * 2, r * 1.2);
    }
    // ripples
    ctx.lineWidth = 1.4;
    for (const r of P.rings) {
      const k = r.age / r.life;
      const rad = lerp(r.r0, r.r1, outCubic(k));
      ctx.globalAlpha = r.a * (1 - k) * (1 - k);
      ctx.strokeStyle = 'rgba(' + r.col + ',1)';
      ctx.lineWidth = r.lw * (1 - k * 0.5);
      ctx.beginPath(); ctx.ellipse(r.x, r.y, rad, rad * 0.82, 0, 0, TAU); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // turtle bubbles
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.8;
    for (const b of P.bubbles) { ctx.globalAlpha = 1 - b.age / b.life; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // sailboat
    const bi = IMG.sailboat;
    if (bi) {
      const k = boat.s / Math.max(bi.width, bi.height), w = bi.width * k, h = bi.height * k;
      ctx.globalAlpha = 0.25; ctx.drawImage(shadowSpr, boat.x - w * 0.5 + 4, boat.y - 4, w, 9); ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(boat.x, boat.y + Math.sin(G.t * 1.6) * 1.2); ctx.rotate(Math.sin(G.t * 1.1) * 0.05); ctx.scale(boat.dir > 0 ? 1 : -1, 1);
      ctx.drawImage(bi, -w / 2, -h, w, h); ctx.restore();
    }
    if (G.event) drawEvent(G.event);
  }

  function drawGroundFx() {
    // penguin trails & footprints in the snow
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const tr of P.trails) {
      if (tr.pts.length < 2) continue;
      ctx.globalAlpha = 0.5 * (1 - tr.age / 12);
      ctx.strokeStyle = '#9fb6cc'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(tr.pts[0][0], tr.pts[0][1]);
      for (const q of tr.pts) ctx.lineTo(q[0], q[1]);
      ctx.stroke();
    }
    ctx.fillStyle = '#8fa8bf';
    for (const p of P.prints) { ctx.globalAlpha = 0.6 * (1 - p.age / 9); ctx.fillRect(p.x - 1, p.y - 0.6, 2, 1.2); }
    // landed snow, petals, leaves
    ctx.fillStyle = '#ffffff';
    for (const s of P.snow) if (s.landed >= 0) { ctx.globalAlpha = 0.9 * (1 - s.landed / 6); ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, TAU); ctx.fill(); }
    for (const p of P.petals) if (p.landed >= 0) drawPetal(p, 1 - p.landed / 7);
    const ml = IMG.maple_leaf;
    for (const l of P.leaves) if (l.landed >= 0 && ml) { ctx.globalAlpha = 1 - l.landed / 5; drawLeaf(l, ml); }
    ctx.globalAlpha = 1;
  }

  function drawPetal(p, a) {
    ctx.globalAlpha = a;
    ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(p.rot);
    ctx.fillStyle = '#ffc4d8'; ctx.beginPath(); ctx.ellipse(0, 0, 3.2, 2, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ff9fbf'; ctx.beginPath(); ctx.ellipse(-0.8, 0, 1.4, 0.9, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  function drawLeaf(l, ml) {
    ctx.save(); ctx.translate(l.x, l.y + l.fall); ctx.rotate(l.rot);
    ctx.drawImage(ml, -7, -7, 14, 14); ctx.restore();
  }

  function drawAirFx() {
    for (const p of P.petals) if (p.landed < 0) drawPetal(p, 1);
    const ml = IMG.maple_leaf;
    for (const l of P.leaves) if (l.landed < 0 && ml) { ctx.globalAlpha = 1; drawLeaf(l, ml); }
    ctx.globalAlpha = 1;
    // snow flakes in the air (a soft grey rim so they show on the ice)
    for (const s of P.snow) {
      if (s.landed >= 0) continue;
      ctx.fillStyle = 'rgba(120,150,180,0.35)'; ctx.beginPath(); ctx.arc(s.x + 0.6, s.y + 0.6, s.s + 0.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(s.x, s.y, s.s, 0, TAU); ctx.fill();
    }
    // water drops in the air
    for (const d of P.drops) {
      ctx.fillStyle = 'rgba(20,70,110,0.18)'; ctx.beginPath(); ctx.arc(d.x, d.y, d.s * 0.9, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(235,248,255,0.95)'; ctx.beginPath(); ctx.arc(d.x, d.y - d.z, d.s, 0, TAU); ctx.fill();
    }
    // dust / mist puffs
    for (const p of P.puffs) {
      if (p.col === 0) continue;
      const k = p.age / p.life, r = lerp(p.r0, p.r1, outCubic(k));
      ctx.globalAlpha = p.a * (1 - k);
      ctx.drawImage(glowSpr, p.x - r, p.y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    // sparkles
    for (const s of P.sparks) {
      const k = s.age / s.life, a = Math.sin(Math.PI * Math.min(1, k * 1.3));
      const sz = s.size * (1 - k * 0.4);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * 0.9;
      ctx.drawImage(s.col === 2 ? starSpr : glowSpr, s.x - sz / 2, s.y - sz / 2, sz, sz);
      if (s.col !== 1) { ctx.globalAlpha = a * 0.5; ctx.drawImage(starSpr, s.x - sz, s.y - sz, sz * 2, sz * 2); }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------------ input
  let drag = null;
  let downInfo = null;
  function onDown(e) {
    AU.unlock();
    if (!G.started) return;
    if (drag) return;
    e.preventDefault();
    G.idleAll = 0;
    const m = toMap(e.clientX, e.clientY);
    if (G.cur) G.cur.idleT = 0;
    if (replay.visible && Math.hypot(e.clientX - replay.x, e.clientY - replay.y) < replay.r + 18) { resetGame(); return; }
    const p = G.cur;
    if (grabbable(p) && hitPiece(p, m)) {
      try { cv.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      if (p.state === 'emerging') { p.alpha = 1; }
      p.state = 'dragging'; p.near = 0;
      drag = { id: e.pointerId, p, gx: (m.x - p.x) / p.sc, gy: (m.y - p.y) / p.sc, mx: m.x, my: m.y };
      AU.pickup();
      return;
    }
    downInfo = { x: e.clientX, y: e.clientY, t: G.t, m };
    // creatures respond right away
    let best = null, bd = 1e9;
    for (const c of allCreatures()) {
      if (!c.alive || popScale(c) < 0.9) continue;
      const cx = c.hx + c.dx, cy = c.hy + c.dy - (c.kind === 'soar' ? c.s * 0.35 : c.s * 0.45);
      const d = Math.hypot(m.x - cx, m.y - cy);
      if (d < Math.max(30, c.s * 0.7) && d < bd) { bd = d; best = c; }
    }
    if (best) { tapCreature(best); downInfo = null; return; }
    if (G.event && G.event.type === 'whale' && Math.hypot(m.x - G.event.x, m.y - G.event.y) < 50 && G.event.t > 1 && G.event.t < 5.2) { whaleSpout(G.event); downInfo = null; return; }
    const land = pieces.find((q) => q.state === 'placed' && inside(q, m.x, m.y));
    if (land && G.t - G.lastPlip > 0.12) {
      G.lastPlip = G.t;
      AU.note((Math.random() * 6) | 0);
      for (let i = 0; i < 9; i++) { const a = rand(0, TAU), v = rand(15, 45); spark(m.x, m.y, Math.cos(a) * v, Math.sin(a) * v, rand(0.5, 0.9), rand(6, 11), i % 3 ? 1 : 2); }
      return;
    }
    if (isWater(m.x, m.y) && G.t - G.lastPlip > 0.12) {
      G.lastPlip = G.t;
      AU.plip();
      ring(m.x, m.y, 2, 26, 1.6, 0.7, 1.8);
      later(0.18, () => ring(m.x, m.y, 2, 16, 1.3, 0.5, 1.4));
      for (let i = 0; i < 8; i++) { const a = rand(0, TAU), v = rand(8, 24); drop(m.x, m.y, 1, Math.cos(a) * v, Math.sin(a) * v * 0.6, rand(35, 70)); }
    }
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    e.preventDefault();
    const m = toMap(e.clientX, e.clientY);
    drag.mx = m.x; drag.my = m.y;
    G.idleAll = 0;
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const p = drag.p; drag = null;
    if (p.state !== 'dragging') return;
    const d = Math.hypot(p.cx - p.x, p.cy - p.y);
    if (d < snapR(p)) { beginSnap(p); return; }
    p.misses++;
    p.state = 'returning'; p.st = 0; p.fx = p.x; p.fy = p.y; p.fsc = p.sc; p.frot = p.rot;
    p.hintT = G.t + 0.4; p.lastHint = G.t; p.idleT = 0;
    AU.back();
  }
  cv.addEventListener('pointerdown', onDown, { passive: false });
  cv.addEventListener('pointermove', onMove, { passive: false });
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
  cv.addEventListener('lostpointercapture', onUp);
  document.addEventListener('touchend', () => AU.unlock(), { passive: true });
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  function allCreatures() { return pieces.flatMap((p) => p.creatures).concat(residents); }

  // ------------------------------------------------------------------ main loop
  function update(dt) {
    G.t += dt;
    G.idleAll += dt;
    if (G.fade < 1) G.fade = Math.min(1, G.fade + dt / 0.9);
    const due = timers.filter((tm) => tm.at <= G.t);
    if (due.length) {
      for (const tm of due) timers.splice(timers.indexOf(tm), 1);
      for (const tm of due) tm.fn();
    }
    for (const p of pieces) updatePiece(p, dt);
    for (const c of allCreatures()) updateCreature(c, dt);
    updateAmbient(dt);
    updateParticles(dt);
    if (G.mode === 'celebrate' && replay.visible && G.t - replay.t0 > 50 && G.idleAll > 50) resetGame();
  }

  function draw() {
    setScreen(ctx);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(bgC, 0, 0);
    setMap(ctx);
    drawWaterFx();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(landC, 0, 0);
    setMap(ctx);
    // cloud shadows drift over land and sea
    for (const c of clouds) { ctx.globalAlpha = 0.13; ctx.drawImage(c.sh, c.x - 30 + 34, c.y - 30 + 58, c.w + 60, c.h + 60); }
    ctx.globalAlpha = 1;
    drawGroundFx();
    // pieces that are leaving the map
    for (const p of pieces) if (p.state === 'sinking') drawPiece(p, false);
    // target hint glow
    const cur = G.cur;
    if (cur && cur.state !== 'placed' && cur.state !== 'hidden') {
      const hk = (G.t - cur.hintT) / 2.6;
      let a = 0;
      if (hk >= 0 && hk < 1) a = Math.abs(Math.sin(hk * Math.PI * 2)) * 0.9;
      if (cur.state === 'dragging') a = Math.max(a, 0.18 + (cur.near || 0) * 0.85);
      if (cur.state === 'guided') a = Math.max(a, 0.7);
      drawGlow(cur, a, 0);
    }
    // creatures, back to front
    const cs = allCreatures().filter((c) => c.alive).sort((a, b) => (a.kind === 'soar') - (b.kind === 'soar') || a.hy - b.hy);
    for (const c of cs) drawCreature(c);
    // placed flash
    for (const p of pieces) {
      const fk = (G.t - p.flashT) / 0.9;
      if (fk >= 0 && fk < 1 && p.state === 'placed') {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * (1 - fk) * (1 - fk);
        ctx.drawImage(p.bmp, p.x0 - p.pad, p.y0 - p.pad, p.w + p.pad * 2, p.h + p.pad * 2); ctx.restore();
        drawGlow(p, 1.2 * (1 - fk), fk * 0.03);
        // ring of light
        const R = Math.max(p.w, p.h) * (0.4 + fk * 0.55);
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 * (1 - fk);
        ctx.strokeStyle = 'rgba(255,236,170,1)'; ctx.lineWidth = 10 * (1 - fk) + 1;
        ctx.beginPath(); ctx.ellipse(p.cx, p.cy, R, R * 0.8, 0, 0, TAU); ctx.stroke(); ctx.restore();
      }
    }
    drawAirFx();
    // the current loose piece
    if (cur && cur.state !== 'placed' && cur.state !== 'hidden' && cur.state !== 'sinking') drawPiece(cur, cur.state === 'dragging' || cur.state === 'guided' || cur.state === 'snapping');
    drawRainbow();
    for (const g of gulls.list) drawGull(g);
    for (const c of clouds) { ctx.globalAlpha = 0.86; ctx.drawImage(c.img, c.x, c.y, c.w, c.h); }
    ctx.globalAlpha = 1;
    drawReplay();
    if (G.fade < 1) { setScreen(ctx); ctx.fillStyle = 'rgba(235,246,255,' + (1 - G.fade) + ')'; ctx.fillRect(0, 0, W, H); }
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (G.started) { update(dt); draw(); }
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => { if (G.started) rebuildAll(); else computeView(); });

  // ------------------------------------------------------------------ boot
  computeView();
  setScreen(ctx); ctx.fillStyle = '#ebf6ff'; ctx.fillRect(0, 0, W, H);
  const loads = [loadImage('assets/sea.jpg').then((im) => { seaImg = im; }), loadImage('assets/land.jpg').then((im) => { landImg = im; })]
    .concat(SPRITES.map((n) => loadImage('assets/img/' + n + '.png').then((im) => { IMG[n] = im; })));
  Promise.all(loads).then(() => {
    initClouds();
    rebuildAll();
    G.started = true;
    startRound();
    requestAnimationFrame(frame);
  });

  // test hooks (used by the screenshot script; harmless for players)
  window.D01Game = {
    G, pieces, residents,
    autoPlace() { const p = G.cur; if (p && grabbable(p)) { p.state = 'floating'; guide(p); p.st = 2.7; } },
    fast(n) { for (let i = 0; i < n; i++) update(1 / 60); },
    bench(n) { const t0 = performance.now(); for (let i = 0; i < n; i++) { update(1 / 60); draw(); } return (performance.now() - t0) / n; },
  };
})();
