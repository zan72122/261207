// 積み木の壁：庭の水遊び場
(function () {
  'use strict';
  const { Layout, WaterSim, Ground, Draw: D, Sound: S } = window;
  const K = D.K;
  const PAD = 260;
  const TAU = Math.PI * 2;
  const Q0 = 16500;
  const clamp = D.clamp, lerp = D.lerp;

  const cvGL = document.getElementById('gl');
  const cvFX = document.getElementById('fx');
  const fx = cvFX.getContext('2d');
  const params = new URLSearchParams(location.search);
  const DEBUG = params.has('debug');

  let world = null, sim = null, renderer = null, ground = null, bricks = null;
  let kind = null;
  let view = { scale: 1, ox: 0, oy: 0, dpr: 1, sw: 0, sh: 0 };
  let Gm = null;
  let packA = null, packB = null;

  // ---------------- 描画器 ----------------
  function FlatView(canvas) {
    this.c = canvas.getContext('2d');
    this.canvas = canvas;
  }
  FlatView.prototype.setGround = function (g) { this.g = g; };
  FlatView.prototype.setSimSize = function (nx, ny) {
    this.nx = nx; this.ny = ny;
    this.wc = document.createElement('canvas'); this.wc.width = nx; this.wc.height = ny;
    this.wx = this.wc.getContext('2d');
    this.img = this.wx.createImageData(nx, ny);
  };
  FlatView.prototype.uploadSim = function (a) {
    const d = this.img.data;
    for (let i = 0; i < this.nx * this.ny; i++) {
      const dep = a[i * 4] / 255 * 10, wet = a[i * 4 + 1] / 255;
      const al = clamp(dep * 0.5, 0, 0.75);
      d[i * 4] = 60 * (1 - al) + 40; d[i * 4 + 1] = 90 + 40 * al; d[i * 4 + 2] = 110 + 60 * al;
      d[i * 4 + 3] = Math.max(al, wet * 0.35) * 255;
    }
    this.wx.putImageData(this.img, 0, 0);
  };
  FlatView.prototype.render = function (p) {
    const c = this.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = '#4c6e36'; c.fillRect(0, 0, this.canvas.width, this.canvas.height);
    c.setTransform(p.scale, 0, 0, p.scale, p.ox, p.oy);
    c.drawImage(this.g.canvas, this.g.x0, this.g.y0, this.g.w, this.g.h);
    c.imageSmoothingEnabled = true;
    c.drawImage(this.wc, 0, 0, this.nx * p.cell, this.ny * p.cell);
  };

  // ---------------- 画面 ----------------
  function computeView() {
    const sw = window.innerWidth, sh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (sw * sh * dpr * dpr > 3.6e6) dpr = Math.sqrt(3.6e6 / (sw * sh));
    const L = world.L, W = world.W, H = world.H;
    const sf = L.safe;
    const cover = Math.max(sw / W, sh / H);
    const fit = Math.min(sw / (sf[2] - sf[0]), sh / (sf[3] - sf[1]));
    // 描いた地面（PAD込み）より外が見えないよう、下限をつける
    const scale = Math.max(Math.min(cover, fit), sw / (W + 2 * PAD), sh / (H + 2 * PAD));
    const vw = sw / scale, vh = sh / scale;
    let cx = (sf[0] + sf[2]) / 2, cy = (sf[1] + sf[3]) / 2;
    let left = cx - vw / 2, top = cy - vh / 2;
    left = clamp(left, -PAD, Math.max(-PAD, W + PAD - vw));
    top = clamp(top, -PAD, Math.max(-PAD, H + PAD - vh));
    if (vw > W + 2 * PAD) left = W / 2 - vw / 2;
    if (vh > H + 2 * PAD) top = H / 2 - vh / 2;
    view = { scale, ox: -left * scale, oy: -top * scale, dpr, sw, sh, left, top, vw, vh };
    for (const c of [cvGL, cvFX]) {
      c.width = Math.round(sw * dpr); c.height = Math.round(sh * dpr);
      c.style.width = sw + 'px'; c.style.height = sh + 'px';
    }
  }

  function toWorld(cx, cy) { return [(cx - view.ox) / view.scale, (cy - view.oy) / view.scale]; }

  // ---------------- ゲームの準備 ----------------
  const NAT = [224, 188, 140];
  function makeBlocks(L) {
    const box = { x: L.box.x, y: L.box.y, w: 184, d: 112, h: 44 };
    const list = [];
    let id = 0;
    const add = (shape, l, w, h, col, k, lx, ly, lz, below) => {
      const b = { id: id++, shape, l, w, h, col, kind: k, x: box.x + lx, y: box.y + ly, a: 0, z: lz, vz: 0,
        state: 'box', placed: false, slot: { lx, ly, lz }, below, aT: 0, rotT: 0, wig: 0, hop: 0 };
      list.push(b);
      return b.id;
    };
    const pc = [NAT, [206, 72, 58], NAT, [58, 110, 184], NAT, [238, 186, 58]];
    const b0 = add('plank', 120, 28, 28, pc[0], 'natural', -22, -31, 4, -1);
    const b1 = add('plank', 120, 28, 28, pc[2], 'natural', -22, 0, 4, -1);
    const b2 = add('plank', 120, 28, 28, pc[4], 'natural', -22, 31, 4, -1);
    add('plank', 120, 28, 28, pc[1], 'paint', -22, -31, 32, b0);
    add('plank', 120, 28, 28, pc[3], 'paint', -22, 0, 32, b1);
    add('plank', 120, 28, 28, pc[5], 'paint', -22, 31, 32, b2);
    const c0 = add('cube', 40, 40, 40, NAT, 'natural', 61, -24, 4, -1);
    const c1 = add('cyl', 40, 40, 40, [92, 160, 90], 'paint', 61, 24, 4, -1);
    add('cyl', 40, 40, 40, NAT, 'natural', 61, -24, 44, c0);
    add('cube', 40, 40, 40, [206, 72, 58], 'paint', 61, 24, 44, c1);
    return { list, box };
  }

  function makePlants(L, rr) {
    const b = L.bed;
    const out = [];
    const gapAt = (x) => b.gaps.some((g) => x > g[0] - 14 && x < g[1] + 14);
    const nSun = Math.max(3, Math.round((b.x1 - b.x0) / 130));
    for (let i = 0; i < nSun; i++) {
      const x = b.x0 + 48 + i * (b.x1 - b.x0 - 96) / (nSun - 1) + (rr() - 0.5) * 16;
      out.push({ type: 'sun', x, y: b.y0 + 32 + rr() * 6, H: 140 + rr() * 22, ph: rr() * 6, dir: rr() < 0.5 ? -1 : 1, lean: (rr() - 0.5) * 0.2, b: 0, bT: 0, jig: 0 });
    }
    const nAsa = nSun - 1;
    for (let i = 0; i < nAsa; i++) {
      const x = b.x0 + 48 + (i + 0.5) * (b.x1 - b.x0 - 96) / (nSun - 1);
      const flowers = [];
      const cols = [[80, 90, 220], [150, 80, 210], [230, 90, 160], [90, 120, 235]];
      for (let k = 0; k < 4; k++) flowers.push({ i: 7 + k * 4 + (rr() * 2 | 0), dx: (rr() - 0.5) * 16, dy: (rr() - 0.5) * 6, col: cols[(rr() * cols.length) | 0], d: rr() * 0.3, s: rr() < 0.5 ? -1 : 1 });
      out.push({ type: 'asagao', x, y: L.fenceY + 8, H: 112 + rr() * 16, ph: rr() * 6, b: 0, bT: 0, jig: 0, flowers });
    }
    const front = [];
    const span = b.x1 - b.x0 - 50;
    const nF = Math.round(span / 52);
    const fcols = [[238, 70, 120], [255, 140, 30], [250, 200, 40], [220, 50, 60], [255, 110, 40], [245, 120, 170]];
    for (let i = 0; i < nF; i++) {
      const x = b.x0 + 25 + i * span / (nF - 1);
      if (gapAt(x)) continue;
      const t = i % 2 ? 'marigold' : 'zinnia';
      front.push({ type: t, x: x + (rr() - 0.5) * 10, y: b.y1 - 12 - rr() * 6, H: 62 + rr() * 18, r: t === 'marigold' ? 15 : 16, col: fcols[(rr() * fcols.length) | 0], ph: rr() * 6, dir: rr() < 0.5 ? -1 : 1, b: 0, bT: 0, jig: 0 });
    }
    return out.concat(front);
  }

  function makeCanopy(L, rr) {
    const leaves = [];
    const gen = (tx, ty, r, n) => {
      for (let i = 0; i < n; i++) {
        const a = rr() * TAU, d = Math.sqrt(rr()) * r;
        const x = tx + Math.cos(a) * d, y = ty + Math.sin(a) * d * 0.55;
        if (y > 70 + (rr() * 40)) continue;
        const c = rr();
        leaves.push({ x, y, a: rr() * TAU, s: 12 + rr() * 12, ph: rr() * 6, amp: 0.4 + rr() * 0.6,
          col: c < 0.3 ? 'rgba(46,92,34,0.95)' : c < 0.6 ? 'rgba(62,116,42,0.95)' : c < 0.85 ? 'rgba(88,146,56,0.92)' : 'rgba(132,180,74,0.9)' });
      }
    };
    gen(L.tree.x, L.tree.y, L.tree.r * 0.55, 420);
    gen(L.tree2.x, L.tree2.y, L.tree2.r * 0.6, 160);
    leaves.sort((p, q) => p.s - q.s);
    return { leaves };
  }

  function newGame(k) {
    kind = k;
    world = Layout.makeWorld(k);
    const L = world.L;
    sim = new WaterSim(world);
    const src = sim.addSource(L.source.x, L.source.y, 24, Q0);
    sim.foamSpots.push({ x: L.source.x, y: L.source.y, r: 30, a: 0.85 });
    const rr = Ground.rng(4242);
    const bl = makeBlocks(L);
    Gm = {
      t: 0, L, src, rr,
      blocks: bl.list, box: bl.box,
      plants: makePlants(L, rr),
      ducks: [
        { x: L.pond.x - 26, y: L.pond.y + 6, z: 0, s: 1.0, face: 1, tilt: -0.28, float: 0, vx: 0, vy: 0, ph: 0, hop: 0, ringT: 0 },
        { x: L.pond.x + 30, y: L.pond.y + 30, z: 0, s: 0.62, face: -1, tilt: 0.3, float: 0, vx: 0, vy: 0, ph: 2, hop: 0, ringT: 0.6 }
      ],
      wheel: { x: L.wheel.x, y: L.wheel.y, ang: 0, om: 0, wet: 0, q: 0, lastPad: 0 },
      butterflies: [], drops: [], rings: [], sparks: [], leaves: [], mist: [], dust: [],
      targets: { flower: { done: false, at: -1 }, pond: { done: false, at: -1, fill: 0 }, wheel: { done: false, at: -1, acc: 0 } },
      finale: { on: false, t: 0, f: 0, sched: -1 },
      lastInput: 0, inputs: 0,
      drags: new Map(),
      canopy: makeCanopy(L, rr),
      hint: { show: 0, cyc: 0, which: null },
      assistUsed: false,
      dirty: true,
      leafT: 4, birdT: 3, hoseBurst: 0, hoseWob: 0,
      flowerCells: null, glow: 0, rain: 0
    };
    // 花壇の水路（入口と出口を除く）
    const fc = [];
    for (const kk of world.bedCells) {
      const x = (kk % world.nx + 0.5) * world.cell, y = ((kk / world.nx | 0) + 0.5) * world.cell;
      if (y < L.bed.y1 - 22 && Layout.nearest(world.flowerLoop, x, y).d < 14) fc.push(kk);
    }
    Gm.flowerCells = fc;
    for (const p of Gm.plants) {
      const cells = [];
      for (const kk of world.bedCells) {
        const x = (kk % world.nx + 0.5) * world.cell, y = ((kk / world.nx | 0) + 0.5) * world.cell;
        if (Math.hypot(x - p.x, (y - p.y) * 1.2) < 62) cells.push(kk);
      }
      p.cells = cells;
    }
    sim.setBlocks(Gm.blocks);
    // 先に水を流しておく
    for (let i = 0; i < 6.5 * 180; i++) sim.step(1 / 180);
    for (let i = 0; i < 8; i++) sim.post(0.15);
    packA = new Uint8Array(world.N * 4);
    packB = new Uint8Array(world.N * 4);
  }

  function buildGraphics() {
    const ts = clamp(view.scale * view.dpr, 0.8, 1.4);
    const maxT = renderer && renderer.maxTex ? renderer.maxTex : 4096;
    const tsc = Math.min(ts, (maxT - 4) / (world.W + 2 * PAD), (maxT - 4) / (world.H + 2 * PAD));
    ground = Ground.paintGround(world, tsc, PAD);
    // 静かなものの影を地面に焼く
    bakeStaticShadows(ground, tsc);
    renderer.setGround(ground);
    renderer.setSimSize(world.nx, world.ny, world.W, world.H);
    bricks = D.bricksSprite(world.L, Math.min(2, view.scale * view.dpr * 1.1));
    Gm.groundScale = tsc;
  }

  function bakeStaticShadows(g, ts) {
    const c = g.canvas.getContext('2d');
    c.setTransform(ts, 0, 0, ts, PAD * ts, PAD * ts);
    const L = world.L;
    c.__px = ts;
    // 木箱
    const bx = Gm.box;
    const pts = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const x = bx.x + sx * bx.w / 2, y = bx.y + sy * bx.d / 2;
      pts.push([x, y], [x + bx.h * D.SDX, y + bx.h * D.SDY]);
    }
    D.shadowPoly(c, D.hull(pts), 0.32, 6 * ts);
    // 立水栓
    const f = L.faucet;
    const fp = [];
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = f.x + sx * 13, y = f.y + sy * 13; fp.push([x, y], [x + 104 * D.SDX, y + 104 * D.SDY]); }
    D.shadowPoly(c, D.hull(fp), 0.3, 5 * ts);
    // 花壇のレンガ
    const b = L.bed;
    D.shadowPoly(c, [[b.x0 - 14, b.y1 + 14], [b.x1 + 14, b.y1 + 14], [b.x1 + 14 + 22 * D.SDX, b.y1 + 14 + 22 * D.SDY], [b.x0 - 14 + 22 * D.SDX, b.y1 + 14 + 22 * D.SDY]], 0.3, 3 * ts);
    D.shadowPoly(c, [[b.x1 + 14, L.fenceY], [b.x1 + 14 + 22 * D.SDX, L.fenceY], [b.x1 + 14 + 22 * D.SDX, b.y1 + 14 + 22 * D.SDY], [b.x1 + 14, b.y1 + 14]], 0.3, 3 * ts);
    // 水車
    const w = L.wheel;
    c.fillStyle = 'rgba(20,20,10,0.18)';
    c.beginPath(); c.ellipse(w.x + 24, w.y + 26, 50, 22, 0.3, 0, TAU); c.fill();
    // 小物の影はそれぞれの描画で
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ---------------- 積み木の操作 ----------------
  function obbOf(b) {
    if (b.shape === 'cyl') return { x: b.x, y: b.y, a: 0, hl: b.l / 2, hw: b.l / 2 };
    return { x: b.x, y: b.y, a: b.a, hl: b.l / 2, hw: b.w / 2 };
  }
  function satMTV(A, B) {
    const axes = [];
    for (const o of [A, B]) { axes.push([Math.cos(o.a), Math.sin(o.a)]); axes.push([-Math.sin(o.a), Math.cos(o.a)]); }
    let best = 1e9, bax = null;
    const dx = B.x - A.x, dy = B.y - A.y;
    for (const ax of axes) {
      const proj = (o) => {
        const c = Math.cos(o.a), s = Math.sin(o.a);
        return Math.abs((c * ax[0] + s * ax[1]) * o.hl) + Math.abs((-s * ax[0] + c * ax[1]) * o.hw);
      };
      const d = dx * ax[0] + dy * ax[1];
      const ov = proj(A) + proj(B) - Math.abs(d);
      if (ov <= 0) return null;
      if (ov < best) { best = ov; bax = d > 0 ? [-ax[0], -ax[1]] : ax; }
    }
    return [bax[0] * best, bax[1] * best];
  }
  function obstacles(except) {
    const L = world.L, b = L.bed;
    const obs = [
      { x: (b.x0 + b.x1) / 2, y: (L.fenceY + b.y1 + 14) / 2, a: 0, hl: (b.x1 - b.x0) / 2 + 16, hw: (b.y1 + 14 - L.fenceY) / 2 + 2 },
      { x: L.faucet.x, y: L.faucet.y, a: 0, hl: 20, hw: 20 },
      { x: L.wheel.x, y: L.wheel.y, a: 0, hl: 52, hw: 36 },
      { x: L.nozzle.x, y: L.nozzle.y, a: 0, hl: 26, hw: 14 }
    ];
    for (const o of Gm.blocks) if (o !== except && (o.state === 'ground' || o.state === 'fall' || o.state === 'fly')) {
      const tx = o.state === 'ground' ? o.x : (o.tx !== undefined ? o.tx : o.x);
      const ty = o.state === 'ground' ? o.y : (o.ty !== undefined ? o.ty : o.y);
      const ob = obbOf(o); ob.x = tx; ob.y = ty; ob.a = o.state === 'ground' ? o.a : (o.aT !== undefined ? o.aT : o.a);
      if (o.shape === 'cyl') ob.a = 0;
      ob.hl += 1; ob.hw += 1;
      obs.push(ob);
    }
    return obs;
  }
  function resolvePos(b, x, y, a) {
    const L = world.L;
    const me = obbOf(b); me.x = x; me.y = y; me.a = b.shape === 'cyl' ? 0 : a;
    const obs = obstacles(b);
    for (let it = 0; it < 10; it++) {
      let moved = false;
      for (const o of obs) {
        const m = satMTV(o, me);
        if (m) { me.x -= m[0] * 1.02; me.y -= m[1] * 1.02; moved = true; }
      }
      me.x = clamp(me.x, 30, world.W - 30);
      me.y = clamp(me.y, L.fenceY + 30, world.H - 24);
      if (!moved) break;
    }
    return [me.x, me.y];
  }

  function inBoxArea(wx, wy) {
    const bx = Gm.box;
    return wx > bx.x - bx.w / 2 - 6 && wx < bx.x + bx.w / 2 + 6 && wy > bx.y - bx.d / 2 - bx.h * K - 30 && wy < bx.y + bx.d / 2 + 6;
  }
  function accessibleInBox() {
    const inb = Gm.blocks.filter((b) => b.state === 'box');
    return inb.filter((b) => !inb.some((o) => o.below === b.id));
  }
  function pickFromBox(wx, wy, preferPlank) {
    const acc = accessibleInBox();
    if (!acc.length) return null;
    let best = null, bd = 1e9;
    for (const b of acc) {
      let d = Math.hypot(b.x - wx, b.y - (b.z + b.h) * K - wy);
      if (preferPlank && b.shape !== 'plank') d += 1000;
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }
  function freeSlotBlock(b) { // 箱へ戻す
    b.state = 'boxfly';
    const bx = Gm.box;
    // 空いている場所：元の場所の下が箱にあればそのまま
    const s = b.slot;
    let lz = s.lz;
    if (b.below >= 0 && Gm.blocks[b.below].state !== 'box') {
      // 下が無い：下の段へ
      lz = 4;
    }
    // 同じ場所に別のものが入っていたら上へ
    for (const o of Gm.blocks) if (o !== b && o.state === 'box' && Math.abs(o.x - (bx.x + s.lx)) < 4 && Math.abs(o.y - (bx.y + s.ly)) < 4 && o.z >= lz - 1) lz = o.z + o.h;
    b.fly = { x0: b.x, y0: b.y, z0: b.z, a0: b.a, x1: bx.x + s.lx, y1: bx.y + s.ly, z1: lz, a1: 0, t: 0, dur: 0.45, h: 50 };
    b.tx = b.fly.x1; b.ty = b.fly.y1;
  }

  function blockScreenHull(b) {
    const z0 = b.z, z1 = b.z + b.h;
    let pts = [];
    if (b.shape === 'cyl') {
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; const x = b.x + Math.cos(a) * b.l / 2, y = b.y + Math.sin(a) * b.l / 2; pts.push([x, y - z0 * K], [x, y - z1 * K]); }
    } else for (const p of D.corners(b)) pts.push([p[0], p[1] - z0 * K], [p[0], p[1] - z1 * K]);
    return D.hull(pts);
  }
  function distToPoly(P, x, y) {
    let inside = false, md = 1e9;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[i], b = P[j];
      if (((a[1] > y) !== (b[1] > y)) && (x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0])) inside = !inside;
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      md = Math.min(md, Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y));
    }
    return inside ? 0 : md;
  }
  function hitBlock(wx, wy) {
    const cand = Gm.blocks.filter((b) => b.state === 'ground').sort((p, q) => sortKeyBlock(q) - sortKeyBlock(p));
    let best = null, bd = 18;
    for (const b of cand) {
      const d = distToPoly(blockScreenHull(b), wx, wy);
      if (d < bd) { bd = d; best = b; if (d === 0) break; }
    }
    return best;
  }
  function sortKeyBlock(b) {
    if (b.shape === 'cyl') return b.y + b.l / 2;
    return Math.max(...D.corners(b).map((p) => p[1]));
  }

  function hintSpots() {
    const L = world.L;
    return ['flower', 'pond', 'wheel'].map((k) => ({ key: k, x: L.hints[k].x, y: L.hints[k].y, a: L.hints[k].a }));
  }
  function spotTaken(sp) {
    for (const b of Gm.blocks) {
      if (b.state !== 'ground' && b.state !== 'fly' && b.state !== 'fall') continue;
      const x = b.tx !== undefined && b.state !== 'ground' ? b.tx : b.x, y = b.ty !== undefined && b.state !== 'ground' ? b.ty : b.y;
      if (Math.hypot(x - sp.x, y - sp.y) < 34) return true;
    }
    return false;
  }

  function dropBlock(b, fromTap) {
    const L = world.L;
    let x = b.x, y = b.y, a = b.a;
    if (inBoxArea(x, y - b.z * K) && !fromTap) { freeSlotBlock(b); S.pop(); return; }
    let snapped = false;
    if (b.shape === 'plank') {
      let best = null, bd = 120;
      for (const sp of hintSpots()) {
        if (spotTaken(sp)) continue;
        const d = Math.hypot(sp.x - x, (sp.y - y) * 1.1);
        if (d < bd) { bd = d; best = sp; }
      }
      if (best) { x = best.x; y = best.y; a = best.a; snapped = true; }
      if (!snapped) {
        // 流れに直角に向ける
        let vx = 0, vy = 0;
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const v = sim.velAt(x + i * 10, y + j * 10); vx += v[0]; vy += v[1]; }
        if (Math.hypot(vx, vy) / 9 > 20 && sim.depthAt(x, y) > 0.3) {
          let na = Math.atan2(vy, vx) + Math.PI / 2;
          while (na - a > Math.PI / 2) na -= Math.PI;
          while (na - a < -Math.PI / 2) na += Math.PI;
          a = na;
        }
      }
    }
    const p = snapped ? [x, y] : resolvePos(b, x, y, a);
    b.state = 'fall';
    b.tx = p[0]; b.ty = p[1]; b.aT = a;
    b.vz = b.z > 30 ? -60 : 0;
  }

  function landBlock(b) {
    b.state = 'ground'; b.placed = true; b.z = 0;
    Gm.dirty = true;
    const dep = Math.max(sim.depthAt(b.x, b.y), sim.depthAt(b.x + 20, b.y), sim.depthAt(b.x - 20, b.y), sim.depthAt(b.x, b.y + 20), sim.depthAt(b.x, b.y - 20));
    if (dep > 0.3) {
      S.splash(0.9);
      for (let i = 0; i < 22; i++) {
        const a = Math.random() * TAU, sp = 60 + Math.random() * 120;
        Gm.drops.push({ x: b.x + Math.cos(a) * 30, y: b.y + Math.sin(a) * 18, z: 4, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: 160 + Math.random() * 200, r: 1.5 + Math.random() * 2.2 });
      }
      Gm.rings.push({ x: b.x, y: b.y, r: 30, vr: 70, life: 1, max: 1 });
      sim.poke(b.x, b.y, 0.6);
    } else {
      S.knock(1);
      for (let i = 0; i < 10; i++) {
        const a = Math.random() * TAU;
        Gm.dust.push({ x: b.x + Math.cos(a) * 40, y: b.y + Math.sin(a) * 14, z: 2, vx: Math.cos(a) * 40, vy: Math.sin(a) * 20, vz: 30 + Math.random() * 40, life: 0.8 });
      }
    }
  }

  function flyBlockTo(b, x, y, a) {
    const p = resolvePos(b, x, y, a);
    b.state = 'fly';
    b.fly = { x0: b.x, y0: b.y, z0: b.z, a0: b.a, x1: p[0], y1: p[1], z1: 0, a1: a, t: 0, dur: 0.9, h: 140 };
    b.tx = p[0]; b.ty = p[1]; b.aT = a;
    S.pop();
  }

  function currentHint() {
    const order = ['flower', 'pond', 'wheel'];
    for (const k of order) {
      if (Gm.targets[k].done) continue;
      const sp = hintSpots().find((s) => s.key === k);
      return { key: k, sp, taken: spotTaken(sp) };
    }
    return null;
  }

  function assist(sp) {
    let b = accessibleInBox().filter((o) => o.shape === 'plank')[0];
    if (!b) {
      // 置いてある板から、ヒントに使っていないものを動かす
      const spots = hintSpots();
      const free = Gm.blocks.filter((o) => o.state === 'ground' && o.shape === 'plank' && !spots.some((s) => Math.hypot(s.x - o.x, s.y - o.y) < 40));
      b = free[0];
    }
    if (!b) return false;
    b.placed = false; Gm.dirty = true;
    b.state = 'fly';
    b.fly = { x0: b.x, y0: b.y, z0: b.z, a0: b.a, x1: sp.x, y1: sp.y, z1: 0, a1: sp.a, t: 0, dur: 1.1, h: 160 };
    b.tx = sp.x; b.ty = sp.y; b.aT = sp.a;
    S.pop();
    return true;
  }

  // ---------------- 入力 ----------------
  function onDown(e) {
    e.preventDefault();
    S.resume();
    if (!Gm) return;
    Gm.lastInput = Gm.t; Gm.inputs++;
    const [wx, wy] = toWorld(e.clientX, e.clientY);
    const d = { id: e.pointerId, sx: e.clientX, sy: e.clientY, t0: performance.now(), wx, wy, block: null, moved: false, fromBox: false };
    // 置いてある積み木
    const hb = hitBlock(wx, wy);
    if (hb && !Array.from(Gm.drags.values()).some((o) => o.block === hb)) {
      d.block = hb;
      d.offx = hb.x - wx; d.offy = hb.y - hb.h * 0.5 * K - wy;
      d.grabbed = false;
    } else if (inBoxArea(wx, wy)) {
      const b = pickFromBox(wx, wy, false);
      if (b) {
        d.block = b; d.fromBox = true; d.offx = 0; d.offy = -24;
        b.state = 'drag'; b.placed = false; b.wig = 0;
        d.grabbed = true;
        S.pop();
      } else {
        boxShake();
      }
    }
    Gm.drags.set(e.pointerId, d);
    try { cvFX.setPointerCapture(e.pointerId); } catch (er) { /* なし */ }
  }

  function onMove(e) {
    if (!Gm) return;
    const d = Gm.drags.get(e.pointerId);
    if (!d) return;
    e.preventDefault();
    const [wx, wy] = toWorld(e.clientX, e.clientY);
    d.wx = wx; d.wy = wy;
    const dist = Math.hypot(e.clientX - d.sx, e.clientY - d.sy);
    if (dist > 9) d.moved = true;
    if (d.block && !d.grabbed && d.moved) {
      const b = d.block;
      b.state = 'drag'; b.placed = false; Gm.dirty = true;
      d.grabbed = true;
      S.pop();
    }
    Gm.lastInput = Gm.t;
  }

  function onUp(e) {
    if (!Gm) return;
    const d = Gm.drags.get(e.pointerId);
    if (!d) return;
    e.preventDefault();
    Gm.drags.delete(e.pointerId);
    Gm.lastInput = Gm.t;
    const quick = performance.now() - d.t0 < 380 && !d.moved;
    const b = d.block;
    if (b) {
      if (d.fromBox && quick) {
        // 箱をトンとたたいた：積み木がぴょんと飛んでいく
        const h = currentHint();
        if (h && !h.taken && b.shape === 'plank') flyBlockTo(b, h.sp.x, h.sp.y, h.sp.a);
        else {
          const a = Math.random() * TAU;
          flyBlockTo(b, Gm.box.x + Math.cos(a) * 170, Gm.box.y + Math.sin(a) * 120, Math.random() < 0.5 ? 0 : Math.PI / 2);
        }
        return;
      }
      if (!d.grabbed && quick) {
        // まわす
        b.aT = b.a + Math.PI / 4; b.rotT = 0.28; b.hop = 1;
        S.tok();
        return;
      }
      if (b.state === 'drag') dropBlock(b, false);
      return;
    }
    if (quick) tapAt(d.wx, d.wy);
  }

  function boxShake() {
    Gm.boxShake = 0.4;
    S.knock(0.5);
  }

  function tapAt(wx, wy) {
    const L = world.L;
    // アヒル
    for (const dk of Gm.ducks) {
      if (Math.hypot(wx - dk.x, wy - (dk.y - 22 * dk.s * K)) < 40 * dk.s + 10) {
        dk.hop = 1; S.squeak();
        if (dk.float) Gm.rings.push({ x: dk.x, y: dk.y, r: 14, vr: 50, life: 1, max: 1 });
        return;
      }
    }
    // 水車
    const w = Gm.wheel;
    if (Math.hypot(wx - w.x, wy - (w.y - 32 * K)) < 58) { w.om += 3.5; S.clack(); return; }
    // ホース・ノズル・蛇口
    if (Math.hypot(wx - L.nozzle.x, wy - L.nozzle.y) < 44 || Math.hypot(wx - L.faucet.x, wy - (L.faucet.y - 40)) < 50) {
      Gm.hoseBurst = 1.4; Gm.hoseWob = 1; S.whoosh(); return;
    }
    // 花
    for (const p of Gm.plants) {
      const hx = p.x, hy = p.y - (p.type === 'asagao' ? p.H * 0.5 : p.H * 0.85) * K;
      if (Math.hypot(wx - hx, wy - hy) < (p.type === 'sun' ? 40 : 28)) {
        p.jig = 1;
        if (p.b > 0.8) { S.sparkle(); for (let i = 0; i < 6; i++) Gm.sparks.push({ x: hx + (Math.random() - 0.5) * 30, y: hy + (Math.random() - 0.5) * 30, life: 1, s: 3 + Math.random() * 4 }); }
        else S.tok();
        return;
      }
    }
    // 水
    if (sim.depthAt(wx, wy) > 0.25) {
      sim.poke(wx, wy, 1.4);
      S.plip();
      Gm.rings.push({ x: wx, y: wy, r: 4, vr: 60, life: 1, max: 1 });
      Gm.rings.push({ x: wx, y: wy, r: 2, vr: 38, life: 1.3, max: 1.3 });
      for (let i = 0; i < 8; i++) {
        const a = Math.random() * TAU, sp = 30 + Math.random() * 60;
        Gm.drops.push({ x: wx, y: wy, z: 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.7, vz: 120 + Math.random() * 120, r: 1.2 + Math.random() * 1.5 });
      }
      return;
    }
    // 土
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * TAU;
      Gm.dust.push({ x: wx, y: wy, z: 1, vx: Math.cos(a) * 30, vy: Math.sin(a) * 18, vz: 20 + Math.random() * 30, life: 0.7 });
    }
    S.noise(900, 0.7, 0.08, 0.08, 0, 'lowpass');
  }

  // ---------------- 更新 ----------------
  function update(dt) {
    const g = Gm, L = world.L;
    g.t += dt;
    const t = g.t;

    // ドラッグ中の積み木
    for (const d of g.drags.values()) {
      const b = d.block;
      if (!b || b.state !== 'drag') continue;
      const tx = d.wx + d.offx, ty = d.wy + d.offy + b.z * K;
      b.x += (tx - b.x) * Math.min(1, dt * 22);
      b.y += (ty - b.y) * Math.min(1, dt * 22);
      b.z += (46 - b.z) * Math.min(1, dt * 12);
      b.x = clamp(b.x, -PAD * 0.5, world.W + PAD * 0.5); b.y = clamp(b.y, L.fenceY - 40, world.H + PAD * 0.5);
    }
    // 積み木の動き
    for (const b of g.blocks) {
      if (b.state === 'fall') {
        b.x += (b.tx - b.x) * Math.min(1, dt * 16);
        b.y += (b.ty - b.y) * Math.min(1, dt * 16);
        let da = b.aT - b.a; b.a += da * Math.min(1, dt * 14);
        b.vz -= 1900 * dt; b.z += b.vz * dt;
        if (b.z <= 0) {
          b.z = 0;
          if (b.vz < -260) { b.vz = -b.vz * 0.22; S.knock(0.35); }
          else { b.x = b.tx; b.y = b.ty; b.a = b.aT; landBlock(b); }
        }
      } else if (b.state === 'fly' || b.state === 'boxfly') {
        const f = b.fly;
        f.t += dt;
        const p = clamp(f.t / f.dur, 0, 1);
        const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        b.x = lerp(f.x0, f.x1, e); b.y = lerp(f.y0, f.y1, e);
        b.z = lerp(f.z0, f.z1, p) + f.h * 4 * p * (1 - p);
        b.a = lerp(f.a0, f.a1, e);
        if (p >= 1) {
          if (b.state === 'boxfly') { b.state = 'box'; b.z = f.z1; b.a = 0; S.knock(0.4); }
          else { b.state = 'fall'; b.vz = -200; b.z = 0.01; b.tx = f.x1; b.ty = f.y1; b.aT = f.a1; }
        }
      } else if (b.state === 'ground') {
        if (b.rotT > 0) {
          b.rotT -= dt;
          b.a += (b.aT - b.a) * Math.min(1, dt * 18);
          b.z = Math.sin(clamp(1 - b.rotT / 0.28, 0, 1) * Math.PI) * 10;
          if (b.rotT <= 0) {
            b.a = b.aT; b.z = 0;
            const p = resolvePos(b, b.x, b.y, b.a);
            b.x = p[0]; b.y = p[1];
            g.dirty = true;
            S.knock(0.45);
          }
        }
      }
      if (b.wig > 0) b.wig = Math.max(0, b.wig - dt);
    }
    for (const b of g.blocks) b.placed = b.state === 'ground';
    if (g.dirty) { sim.setBlocks(g.blocks); g.dirty = false; }

    // 水源
    g.hoseBurst = Math.max(0, g.hoseBurst - dt);
    g.hoseWob = Math.max(0, g.hoseWob - dt * 0.8);
    const fin = g.finale;
    g.src.q = Q0 * (1 + (g.hoseBurst > 0 ? 0.8 : 0) + fin.f * 0.35);

    // 水のシミュレーション
    const steps = clamp(Math.ceil(dt * 180 - 0.01), 2, 6);
    const sdt = Math.min(dt, 1 / 30) / steps;
    for (let i = 0; i < steps; i++) sim.step(sdt);
    sim.post(dt);
    packSim();

    // 目標：花壇
    const tg = g.targets;
    let fmax = 0;
    for (const k of g.flowerCells) if (sim.D[k] > fmax) fmax = sim.D[k];
    if (!tg.flower.done && fmax > 0.35) {
      tg.flower.done = true; tg.flower.at = t;
      S.chime('big');
    }
    for (const p of g.plants) {
      if (p.bT < 1) {
        let m = 0;
        for (const k of p.cells) if (sim.D[k] > m) m = sim.D[k];
        if (m > 0.3) { p.bT = 1; p.bStart = t; burstAt(p); }
        else if (tg.flower.done && t - tg.flower.at > 2.2 + Math.abs(p.x - L.bed.gaps[0][1]) / 300) { p.bT = 1; p.bStart = t; burstAt(p); }
      }
      if (p.b < p.bT) p.b = Math.min(p.bT, p.b + dt / 2.4);
      p.jig = Math.max(0, p.jig - dt * 1.2);
    }
    if (tg.flower.done && g.butterflies.length < 3 && t - tg.flower.at > 2.5 + g.butterflies.length * 1.6) spawnButterfly();

    // 目標：池
    let vol = 0, cap = 0;
    for (const k of world.pondCells) { vol += sim.D[k]; cap += Math.max(0, world.pondSill - world.T[k]); }
    tg.pond.fill = cap > 0 ? vol / cap : 0;
    if (!tg.pond.done && tg.pond.fill > 0.5) { tg.pond.done = true; tg.pond.at = t; S.chime('small'); setTimeout(() => S.squeak(), 400); sparkleRing(L.pond.x, L.pond.y - 10, 70); }

    // 目標：水車
    const w = g.wheel;
    let q = 0;
    for (const k of world.wheelCells) q += sim.D[k] * Math.abs(sim.vx[k]);
    q /= Math.max(1, world.wheelCells.length);
    w.q += (q - w.q) * Math.min(1, dt * 2);
    const target = clamp(w.q / 26, 0, 5.5);
    w.om += (target - w.om) * Math.min(1, dt * 1.2);
    w.ang -= w.om * dt;
    w.wet = Math.max(w.wet * Math.exp(-dt / 30), w.q > 5 ? 1 : 0);
    if (!tg.wheel.done) {
      if (w.q > 14) tg.wheel.acc += dt; else tg.wheel.acc = Math.max(0, tg.wheel.acc - dt);
      if (tg.wheel.acc > 1.0) { tg.wheel.done = true; tg.wheel.at = t; S.chime('small'); sparkleRing(w.x, w.y - 30, 60); }
    }
    // 水車のしぶき
    const padPhase = Math.floor(-w.ang / (TAU / 8));
    if (padPhase !== w.lastPad) {
      w.lastPad = padPhase;
      if (w.om > 0.8) {
        if (Math.random() < 0.6) S.clack();
        for (let i = 0; i < 3 + w.om; i++) g.drops.push({ x: w.x + (Math.random() - 0.3) * 30, y: w.y + (Math.random() - 0.5) * 24, z: 6, vx: -40 - Math.random() * 60 * w.om / 3, vy: (Math.random() - 0.5) * 30, vz: 60 + Math.random() * 90 * w.om / 3, r: 1.2 + Math.random() * 1.6 });
      }
    }

    // アヒル
    for (const dk of g.ducks) {
      const dep = sim.depthSmooth(dk.x, dk.y);
      const fl = dep > 2.2 ? 1 : 0;
      if (fl && !dk.float) { g.rings.push({ x: dk.x, y: dk.y, r: 10, vr: 40, life: 1.2, max: 1.2 }); }
      dk.float = fl;
      if (fl) {
        const v = sim.velAt(dk.x, dk.y);
        dk.vx += (v[0] * 0.25 - dk.vx) * dt * 0.8 + Math.sin(t * 0.3 + dk.ph) * dt * 4;
        dk.vy += (v[1] * 0.25 - dk.vy) * dt * 0.8 + Math.cos(t * 0.23 + dk.ph) * dt * 3;
        const ex = (dk.x - L.pond.x) / 1.15, ey = dk.y - L.pond.y;
        const er = Math.hypot(ex, ey), lim = L.pond.r * 0.55;
        if (er > lim) { dk.vx -= ex / er * (er - lim) * dt * 2; dk.vy -= ey / er * (er - lim) * dt * 2; }
        // ほかのアヒルとぶつからない
        for (const o of g.ducks) if (o !== dk) { const dx = dk.x - o.x, dy = dk.y - o.y, dd = Math.hypot(dx, dy); if (dd < 40 && dd > 0.1) { dk.vx += dx / dd * dt * 30; dk.vy += dy / dd * dt * 30; } }
        dk.vx *= Math.exp(-dt * 0.6); dk.vy *= Math.exp(-dt * 0.6);
        dk.x += dk.vx * dt; dk.y += dk.vy * dt;
        dk.tilt += (Math.sin(t * 1.7 + dk.ph) * 0.06 - dk.tilt) * Math.min(1, dt * 3);
        dk.z = Math.sin(t * 2.1 + dk.ph) * 1.2;
        if (Math.abs(dk.vx) > 3) dk.face += ((dk.vx > 0 ? 1 : -1) - dk.face) * Math.min(1, dt * 3);
        dk.ringT -= dt;
        if (dk.ringT <= 0) { dk.ringT = 1.4 + Math.random(); g.rings.push({ x: dk.x, y: dk.y, r: 16 * dk.s, vr: 22, life: 1.6, max: 1.6, soft: 1 }); }
      } else {
        dk.z = 0;
      }
      if (dk.hop > 0) { dk.hop = Math.max(0, dk.hop - dt * 2.2); dk.z += Math.sin(dk.hop * Math.PI) * 14; }
    }

    // チョウ
    updateButterflies(dt);

    // 着水点のしぶき
    const srcN = 1 + (g.hoseBurst > 0 ? 2 : 0);
    for (let i = 0; i < srcN; i++) if (Math.random() < 0.7) {
      const a = Math.random() * TAU, sp = 20 + Math.random() * 50;
      g.drops.push({ x: L.source.x - 4 + Math.cos(a) * 6, y: L.source.y + Math.sin(a) * 4, z: 2, vx: Math.cos(a) * sp + 20, vy: Math.sin(a) * sp * 0.6, vz: 50 + Math.random() * 90, r: 1 + Math.random() * 1.4 });
    }

    // 粒・波紋
    for (let i = g.drops.length - 1; i >= 0; i--) {
      const p = g.drops[i];
      p.vz -= 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.z <= 0) {
        if (p.r > 1.8 && sim.depthAt(p.x, p.y) > 0.25 && g.rings.length < 60) g.rings.push({ x: p.x, y: p.y, r: 1, vr: 26, life: 0.5, max: 0.5 });
        g.drops.splice(i, 1);
      }
    }
    if (g.drops.length > 400) g.drops.splice(0, g.drops.length - 400);
    for (let i = g.rings.length - 1; i >= 0; i--) { const r = g.rings[i]; r.life -= dt; r.r += r.vr * dt; if (r.life <= 0) g.rings.splice(i, 1); }
    for (let i = g.sparks.length - 1; i >= 0; i--) { const s = g.sparks[i]; s.life -= dt * 0.9; s.y -= dt * 10; if (s.life <= 0) g.sparks.splice(i, 1); }
    for (let i = g.dust.length - 1; i >= 0; i--) { const p = g.dust[i]; p.life -= dt; p.vz -= 200 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z = Math.max(0, p.z + p.vz * dt); if (p.life <= 0) g.dust.splice(i, 1); }

    // 落ち葉
    g.leafT -= dt;
    if (g.leafT <= 0 && g.leaves.length < 7) {
      g.leafT = 7 + Math.random() * 9;
      const c = g.canopy.leaves[(Math.random() * g.canopy.leaves.length) | 0];
      if (c) g.leaves.push({ x: c.x, y: Math.max(c.y, L.fenceY + 10) + 40, z: 160, vz: -30, a: Math.random() * TAU, va: (Math.random() - 0.5) * 3, ph: Math.random() * 6, life: 40, s: 0.9 + Math.random() * 0.4, col: ['#6a9a3a', '#8aae44', '#b8a040', '#9a7a30'][(Math.random() * 4) | 0], onWater: 0 });
    }
    for (let i = g.leaves.length - 1; i >= 0; i--) {
      const lf = g.leaves[i];
      if (lf.z > 0) {
        lf.z += lf.vz * dt; lf.x += Math.sin(t * 2 + lf.ph) * 30 * dt + 12 * dt; lf.y += 14 * dt;
        lf.a += lf.va * dt;
        if (lf.z <= 0) { lf.z = 0; if (sim.depthAt(lf.x, lf.y) > 0.3) { g.rings.push({ x: lf.x, y: lf.y, r: 3, vr: 20, life: 0.8, max: 0.8 }); } }
      } else {
        const dep = sim.depthAt(lf.x, lf.y);
        lf.onWater = dep > 0.25 ? 1 : 0;
        if (lf.onWater) {
          const v = sim.velAt(lf.x, lf.y);
          lf.x += v[0] * dt * 0.75; lf.y += v[1] * dt * 0.75;
          lf.a += (v[0] * 0.004 + Math.sin(t + lf.ph) * 0.2) * dt;
          if (sim.B[Math.floor(lf.y / world.cell) * world.nx + Math.floor(lf.x / world.cell)] > 0) lf.life = Math.min(lf.life, 2);
        }
        lf.life -= dt * (lf.onWater ? 1 : 1.5);
        const dr = L.drain;
        if (Math.abs(lf.x - dr.x) < dr.s / 2 && Math.abs(lf.y - dr.y) < dr.s / 2) lf.life = Math.min(lf.life, 0.6);
        if (lf.life <= 0 || lf.x < 0 || lf.x > world.W || lf.y > world.H) g.leaves.splice(i, 1);
      }
    }

    // 鳥の声
    g.birdT -= dt;
    if (g.birdT <= 0) { g.birdT = 6 + Math.random() * 12; S.bird(); }

    // ヒントと手助け
    updateHints(dt);

    // 仕上げ
    if (tg.flower.done && tg.pond.done && tg.wheel.done && !fin.on) {
      if (fin.sched < 0) fin.sched = t + 2.5;
      if (t >= fin.sched) { fin.on = true; fin.t = 0; S.chime('final'); S.whoosh(); Gm.hoseBurst = 0; }
    }
    if (fin.on) {
      fin.t += dt;
      fin.f = clamp(fin.t / 4, 0, 1);
      g.glow = fin.f;
      g.rain = clamp((fin.t - 1.5) / 4, 0, 1);
      // 霧
      const nz = L.nozzle;
      for (let i = 0; i < 6; i++) {
        const a = -0.2 + Math.random() * 0.9;
        const sp = 160 + Math.random() * 160;
        g.mist.push({ x: nz.x + 20, y: nz.y, z: 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.6 + 20, vz: 330 + Math.random() * 180, life: 3, r: 0.8 + Math.random() * 1.8 });
      }
      for (let i = g.mist.length - 1; i >= 0; i--) {
        const p = g.mist[i];
        p.vz -= 260 * dt; p.vx *= Math.exp(-dt * 0.5); p.vy *= Math.exp(-dt * 0.5);
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.life -= dt;
        if (p.z <= 0 || p.life <= 0) g.mist.splice(i, 1);
      }
      if (g.butterflies.length < 5 && Math.random() < dt * 0.3) spawnButterfly();
      if (Math.random() < dt * 1.5) { const p = g.plants[(Math.random() * g.plants.length) | 0]; g.sparks.push({ x: p.x + (Math.random() - 0.5) * 40, y: p.y - p.H * 0.8 * K, life: 1, s: 3 + Math.random() * 3 }); }
    }

    // 音
    let flowAmt = 0;
    {
      const vx = sim.velAt(L.source.x + 120, L.source.y);
      flowAmt = clamp(Math.hypot(vx[0], vx[1]) / 200, 0, 1) * 0.5 + w.om / 10 + (g.hoseBurst > 0 ? 0.4 : 0) + fin.f * 0.4;
    }
    S.update(dt, flowAmt, 1 + fin.f);
  }

  function burstAt(p) {
    const hy = p.y - (p.type === 'asagao' ? p.H * 0.6 : p.H * 0.85) * K;
    for (let i = 0; i < 5; i++) Gm.sparks.push({ x: p.x + (Math.random() - 0.5) * 36, y: hy + (Math.random() - 0.5) * 30, life: 0.8 + Math.random() * 0.6, s: 3 + Math.random() * 4 });
    if (Math.random() < 0.5) S.sparkle();
  }
  function sparkleRing(x, y, r) {
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU;
      Gm.sparks.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.6, life: 0.9 + Math.random() * 0.5, s: 3 + Math.random() * 4 });
    }
    S.sparkle();
  }

  function spawnButterfly() {
    const L = world.L;
    const cols = [['#fbfbf5', '#5a5a55'], ['#fff3a0', '#a08a30'], ['#fbfbf5', '#5a5a55'], ['#ffe9b0', '#c08030'], ['#f5f5ff', '#6a6a80']];
    const c = cols[Gm.butterflies.length % cols.length];
    const fromRight = Math.random() < 0.5;
    Gm.butterflies.push({ x: fromRight ? world.W + 30 : -30, y: L.fenceY + 60 + Math.random() * 200, z: 90 + Math.random() * 60, vx: 0, vy: 0, vz: 0, fl: Math.random() * 6, dir: 0, col: c[0], edge: c[1], tgt: null, rest: 0, ph: Math.random() * 6 });
  }
  function updateButterflies(dt) {
    const g = Gm;
    for (const f of g.butterflies) {
      if (!f.tgt || (f.rest <= 0 && f.atT)) {
        const bloomed = g.plants.filter((p) => p.b > 0.7 && p.type !== 'asagao');
        if (Math.random() < 0.75 && bloomed.length) {
          const p = bloomed[(Math.random() * bloomed.length) | 0];
          f.tgt = { x: p.x, y: p.y + 1, z: p.H * (p.type === 'sun' ? 0.98 : 0.95) + 4 };
        } else {
          f.tgt = { x: 120 + Math.random() * (world.W - 240), y: world.L.fenceY + 80 + Math.random() * (world.H - world.L.fenceY - 160), z: 40 + Math.random() * 80 };
        }
        f.atT = false;
      }
      if (f.rest > 0) {
        f.rest -= dt;
        f.fl += dt * (2 + Math.sin(g.t * 3) * 1.5);
        if (f.rest <= 0) { f.tgt = null; f.vz = 60; }
        continue;
      }
      const dx = f.tgt.x - f.x, dy = f.tgt.y - f.y, dz = f.tgt.z - f.z;
      const dd = Math.hypot(dx, dy, dz);
      const sp = 70;
      f.vx += ((dx / dd) * sp + Math.sin(g.t * 3 + f.ph) * 40 - f.vx) * dt * 2;
      f.vy += ((dy / dd) * sp + Math.cos(g.t * 2.3 + f.ph) * 30 - f.vy) * dt * 2;
      f.vz += ((dz / dd) * sp + Math.sin(g.t * 5 + f.ph) * 40 - f.vz) * dt * 2;
      f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt;
      f.fl += dt * 26;
      const ndir = Math.atan2(f.vy - f.vz * K * 0.3, f.vx) + Math.PI / 2;
      let da = ndir - f.dir; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
      f.dir += da * Math.min(1, dt * 4);
      if (dd < 8) { f.rest = 2 + Math.random() * 3; f.atT = true; f.x = f.tgt.x; f.y = f.tgt.y; f.z = f.tgt.z; }
    }
  }

  function updateHints(dt) {
    const g = Gm, t = g.t;
    const h = currentHint();
    const dragging = Array.from(g.drags.values()).some((d) => d.block && d.block.state === 'drag');
    const flying = g.blocks.some((b) => b.state === 'fly' || b.state === 'fall');
    let want = false;
    if (h && !h.taken && !dragging && !flying) {
      const idle = t - g.lastInput;
      if (h.key === 'flower') want = t > 3 && idle > 1.5;
      else want = idle > 7;
    }
    g.hint.show += ((want ? 1 : 0) - g.hint.show) * Math.min(1, dt * 3);
    if (want) g.hint.cyc += dt; else g.hint.cyc = 0;
    g.hint.which = h ? h.sp : null;
    // 箱の一番上の板をゆらす
    if (want && Math.floor(t * 2) % 4 === 0) { const b = accessibleInBox().find((o) => o.shape === 'plank'); if (b) b.wig = 0.5; }
    // 手助け
    if (h && !h.taken && !dragging && !flying) {
      const idle = t - g.lastInput;
      if (h.key === 'flower' && !g.targets.flower.done && ((t > 30 && idle > 4) || t > 44) && !g.assistUsed) { if (assist(h.sp)) g.assistUsed = true; }
      else if (h.key !== 'flower' && idle > 55) { if (assist(h.sp)) g.lastInput = t - 20; }
    }
  }

  function packSim() {
    const N = world.N, D_ = sim.D, T = sim.T, nx = world.nx, cell = world.cell;
    const A = packA, B = packB;
    for (let k = 0; k < N; k++) {
      const d = D_[k];
      const o = k * 4;
      A[o] = Math.min(255, d * 1.7 * 25.5);
      A[o + 1] = sim.wet[k] * 255;
      A[o + 2] = sim.foam[k] * 255;
      A[o + 3] = 255;
      B[o] = clamp(sim.vx[k] / 600 + 0.5, 0, 1) * 255;
      B[o + 1] = clamp(sim.vy[k] / 600 + 0.5, 0, 1) * 255;
      let gx = 0, gy = 0;
      if (d > 0.15) {
        const i = k % nx;
        if (i > 0 && i < nx - 1 && D_[k - 1] > 0.15 && D_[k + 1] > 0.15) gx = (T[k + 1] + D_[k + 1] - T[k - 1] - D_[k - 1]) / (2 * cell) * 16;
        if (k >= nx && k < N - nx && D_[k - nx] > 0.15 && D_[k + nx] > 0.15) gy = (T[k + nx] + D_[k + nx] - T[k - nx] - D_[k - nx]) / (2 * cell) * 16;
      }
      B[o + 2] = clamp(gx / 4 + 0.5, 0, 1) * 255;
      B[o + 3] = clamp(gy / 4 + 0.5, 0, 1) * 255;
    }
    renderer.uploadSim(A, B);
  }

  // ---------------- 描画 ----------------
  function render() {
    const g = Gm, L = world.L, t = g.t;
    const s = view.scale * view.dpr;
    renderer.render({
      ox: view.ox * view.dpr, oy: view.oy * view.dpr, scale: s, time: t, cell: world.cell,
      sun: 1.0 + g.glow * 0.06, cloud: 1 - g.glow,
      tree: [L.tree.x, L.tree.y, L.tree.r, 1], tree2: [L.tree2.x, L.tree2.y, L.tree2.r, 0.8], glow: g.glow
    });
    const c = fx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, cvFX.width, cvFX.height);
    c.setTransform(s, 0, 0, s, view.ox * view.dpr, view.oy * view.dpr);
    c.__px = s;

    // 波紋
    c.lineWidth = 1.4;
    for (const r of g.rings) {
      const a = clamp(r.life / r.max, 0, 1);
      c.strokeStyle = 'rgba(255,255,255,' + (a * (r.soft ? 0.35 : 0.6)) + ')';
      c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU); c.stroke();
    }
    // 水に浮かぶ葉
    for (const lf of g.leaves) if (lf.z <= 0) D.drawLeafSprite(c, lf.x, lf.y, lf.a, lf.s, lf.col);
    // 積み木の影と水ぎわ
    for (const b of g.blocks) {
      if (b.state === 'box' || b.state === 'boxfly') continue;
      D.blockShadow(c, b);
    }
    // ホース
    D.drawHose(c, L, t, Math.sin(t * 13) * (0.6 + g.hoseWob * 3) + Math.sin(t * 2.1) * 0.8);
    // 植物の影
    c.fillStyle = 'rgba(25,30,10,0.16)';
    for (const p of g.plants) {
      if (p.type === 'asagao') continue;
      const hgt = p.H * lerp(0.7, 1, p.b);
      c.beginPath(); c.ellipse(p.x + hgt * D.SDX * 0.55, p.y + hgt * D.SDY * 0.55, 8 + hgt * 0.06, 5, 0.9, 0, TAU); c.fill();
    }
    // アヒルの影（乾いているとき）
    for (const dk of g.ducks) if (!dk.float) { c.fillStyle = 'rgba(25,20,10,0.25)'; c.beginPath(); c.ellipse(dk.x + 10 * dk.s, dk.y + 5 * dk.s, 24 * dk.s, 9 * dk.s, 0.3, 0, TAU); c.fill(); }
    // 水ぎわの輪
    for (const b of g.blocks) {
      if (b.state !== 'ground') continue;
      const dep = Math.max(sim.depthAt(b.x, b.y - 18), sim.depthAt(b.x, b.y + 18), sim.depthAt(b.x - 22, b.y), sim.depthAt(b.x + 22, b.y));
      b.wl = dep * 1.7;
      if (b.wl > 0.4) D.waterRing(c, b, t, clamp(b.wl / 2, 0, 1));
    }

    // 並べて描く
    const items = [];
    items.push({ y: L.bed.y1 + 14, f: () => c.drawImage(bricks.canvas, bricks.x, bricks.y, bricks.w, bricks.h) });
    for (const p of g.plants) {
      if (p.type === 'asagao') items.push({ y: p.y - 0.5, f: () => D.drawAsagao(c, withJig(p, t), t) });
      else if (p.type === 'sun') items.push({ y: p.y, f: () => D.drawSunflower(c, withJig(p, t), t) });
      else items.push({ y: p.y, f: () => D.drawSmallFlower(c, withJig(p, t), t) });
    }
    items.push({ y: g.box.y + g.box.d / 2, f: () => drawBox(c, t) });
    for (const b of g.blocks) {
      if (b.state === 'box' || b.state === 'boxfly' || b.state === 'drag') continue;
      items.push({ y: sortKeyBlock(b) + (b.state === 'fly' ? 40 : 0), f: () => D.drawBlock(c, b, { waterline: b.state === 'ground' ? b.wl : 0 }) });
    }
    items.push({ y: g.wheel.y + 26, f: () => D.drawWheel(c, g.wheel, t) });
    for (const dk of g.ducks) items.push({ y: dk.y, f: () => D.drawDuck(c, dk, t) });
    items.push({ y: L.faucet.y + 13, f: () => D.drawFaucet(c, L.faucet, t, 1 + g.finale.f) });
    items.push({ y: L.nozzle.y + 6, f: () => { D.drawNozzle(c, L, t, 0); D.drawJet(c, L, t, 1 + (g.hoseBurst > 0 ? 0.4 : 0), 0); } });
    const dec = L.decor;
    items.push({ y: dec.bucket.y, f: () => D.drawBucket(c, dec.bucket, t) });
    items.push({ y: dec.shovel.y, f: () => D.drawShovel(c, dec.shovel) });
    items.push({ y: dec.can.y, f: () => D.drawCan(c, dec.can) });
    items.push({ y: dec.sandals.y, f: () => D.drawSandals(c, dec.sandals) });
    items.push({ y: dec.ball.y, f: () => D.drawBall(c, dec.ball, t) });
    items.sort((p, q) => p.y - q.y);
    for (const it of items) it.f();

    // 粒
    for (const p of g.drops) {
      c.fillStyle = 'rgba(225,242,255,0.85)';
      c.beginPath(); c.arc(p.x, p.y - p.z * K, p.r, 0, TAU); c.fill();
    }
    for (const p of g.dust) {
      c.fillStyle = 'rgba(170,140,100,' + clamp(p.life, 0, 0.6) + ')';
      c.beginPath(); c.arc(p.x, p.y - p.z * K, 2.2, 0, TAU); c.fill();
    }
    // 舞う葉
    for (const lf of g.leaves) if (lf.z > 0) {
      c.fillStyle = 'rgba(20,20,10,0.15)'; c.beginPath(); c.ellipse(lf.x + lf.z * D.SDX, lf.y + lf.z * D.SDY, 6, 3, 0, 0, TAU); c.fill();
      D.drawLeafSprite(c, lf.x, lf.y - lf.z * K, lf.a, lf.s, lf.col);
    }
    // チョウ
    for (const f of g.butterflies) D.drawButterfly(c, f, t);
    // ドラッグ中の積み木（いちばん上）
    for (const b of g.blocks) if (b.state === 'drag') D.drawBlock(c, b, {});
    // きらきら
    for (const sp of g.sparks) {
      const a = clamp(sp.life, 0, 1);
      const sz = sp.s * (0.6 + 0.4 * Math.sin(sp.life * 12));
      c.fillStyle = 'rgba(255,255,230,' + a + ')';
      c.beginPath();
      c.moveTo(sp.x, sp.y - sz * 2); c.quadraticCurveTo(sp.x, sp.y, sp.x + sz * 2, sp.y); c.quadraticCurveTo(sp.x, sp.y, sp.x, sp.y + sz * 2); c.quadraticCurveTo(sp.x, sp.y, sp.x - sz * 2, sp.y); c.quadraticCurveTo(sp.x, sp.y, sp.x, sp.y - sz * 2);
      c.fill();
    }
    // 木の葉
    D.drawCanopy(c, g.canopy, t);
    // 霧と虹
    if (g.finale.on) {
      for (const p of g.mist) {
        c.fillStyle = 'rgba(240,248,255,' + clamp(p.life * 0.25, 0, 0.5) + ')';
        c.beginPath(); c.arc(p.x, p.y - p.z * K, p.r, 0, TAU); c.fill();
      }
      const rb = kind === 'land' ? { x: world.W * 0.5, y: world.H * 1.02, r: world.W * 0.62, cut: 0.02 } : { x: world.W * 0.5, y: world.H * 0.92, r: world.W * 0.86, cut: 0.02 };
      D.drawRainbow(c, rb, g.rain * (0.92 + 0.08 * Math.sin(t * 0.8)));
      // 霧のかすみ
      const nz = L.nozzle;
      const hz = c.createRadialGradient(nz.x + 120, nz.y - 140, 10, nz.x + 120, nz.y - 140, 260);
      hz.addColorStop(0, 'rgba(255,255,255,' + (0.18 * g.rain) + ')'); hz.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = hz; c.fillRect(nz.x - 200, nz.y - 420, 640, 560);
    }
    // ヒント
    if (g.hint.show > 0.02 && g.hint.which) drawHint(c, t);
    if (DEBUG) drawDebug(c);
  }

  function withJig(p, t) {
    if (p.jig <= 0) return p;
    const q = Object.assign({}, p);
    q.ph = p.ph + Math.sin(p.jig * 14) * p.jig * 0.8;
    return q;
  }

  function drawBox(c, t) {
    const bx = Gm.box;
    let sh = 0;
    if (Gm.boxShake > 0) { Gm.boxShake -= 1 / 60; sh = Math.sin(Gm.t * 50) * 2 * Gm.boxShake; }
    c.save(); c.translate(sh, 0);
    D.drawBoxBack(c, bx);
    const inb = Gm.blocks.filter((b) => b.state === 'box' || b.state === 'boxfly').sort((p, q) => (p.z - q.z) || (p.y - q.y));
    for (const b of inb) {
      if (b.wig > 0) {
        const w = Math.sin(Gm.t * 30) * b.wig * 3;
        c.save(); c.translate(0, -Math.abs(w)); D.drawBlock(c, b, {}); c.restore();
      } else D.drawBlock(c, b, {});
    }
    D.drawBoxFront(c, bx);
    // 箱の縁より上に出ている積み木はもう一度
    for (const b of inb) if (b.z + b.h > bx.h + 2 && b.state === 'box') {
      c.save();
      c.beginPath(); c.rect(bx.x - bx.w / 2 - 10, -2000, bx.w + 20, 2000 + (bx.y + bx.d / 2 - bx.h * K - 4));
      c.clip();
      if (b.wig > 0) c.translate(0, -Math.abs(Math.sin(Gm.t * 30) * b.wig * 3));
      D.drawBlock(c, b, {});
      c.restore();
    }
    c.restore();
  }

  function drawHint(c, t) {
    const g = Gm, h = g.hint.which;
    const a = g.hint.show;
    D.drawGhost(c, h, t, a);
    const cyc = (g.hint.cyc % 3.4) / 3.4;
    const bx = g.box;
    const sx = bx.x - 22, sy = bx.y - 40;
    let hx, hy, press = 0, alpha = a, carry = false;
    if (cyc < 0.15) { hx = sx; hy = sy - (1 - cyc / 0.15) * 30; alpha *= cyc / 0.15; }
    else if (cyc < 0.25) { hx = sx; hy = sy; press = (cyc - 0.15) / 0.1; carry = cyc > 0.2; }
    else if (cyc < 0.72) {
      const p = (cyc - 0.25) / 0.47, e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      hx = lerp(sx, h.x, e); hy = lerp(sy, h.y, e) - Math.sin(p * Math.PI) * 60; press = 1; carry = true;
    } else if (cyc < 0.82) { hx = h.x; hy = h.y; press = 1 - (cyc - 0.72) / 0.1; carry = cyc < 0.76; }
    else { hx = h.x; hy = h.y - (cyc - 0.82) / 0.18 * 30; alpha *= 1 - (cyc - 0.82) / 0.18; }
    if (carry) {
      const fb = { x: hx, y: hy + 8, a: lerp(0, h.a, clamp((cyc - 0.25) / 0.47, 0, 1)), l: 120, w: 28, h: 28, z: 10 + press * 6, col: [255, 250, 240], kind: 'paint', shape: 'plank' };
      c.save(); c.globalAlpha = 0.55 * a; D.drawBlock(c, fb, {}); c.restore();
    }
    D.drawHand(c, hx, hy, 1.15, press, alpha);
  }

  function drawDebug(c) {
    const L = world.L;
    c.fillStyle = 'rgba(255,0,0,0.6)';
    for (const sp of hintSpots()) { c.beginPath(); c.arc(sp.x, sp.y, 6, 0, TAU); c.fill(); }
  }

  // ---------------- ループ ----------------
  let last = 0, running = false;
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (!(dt > 0)) dt = 1 / 60;
    dt = Math.min(dt, 1 / 20);
    update(dt);
    render();
  }

  function start() {
    let k = window.innerWidth >= window.innerHeight * 0.95 ? 'land' : 'port';
    if (params.get('layout') === 'port' || params.get('layout') === 'land') k = params.get('layout');
    newGame(k);
    computeView();
    try {
      if (params.has('flat')) throw new Error('flat');
      renderer = new window.GLView(cvGL);
    } catch (e) {
      renderer = new FlatView(cvGL);
    }
    buildGraphics();
    packSim();
    document.body.classList.add('ready');
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }

  let resizeTimer = 0;
  function onResize() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!Gm) return;
      const k = window.innerWidth >= window.innerHeight * 0.95 ? 'land' : 'port';
      if (k !== kind && !params.get('layout')) {
        newGame(k);
        computeView();
        buildGraphics();
      } else {
        const old = view.scale * view.dpr;
        computeView();
        const now = view.scale * view.dpr;
        if (Math.abs(now / old - 1) > 0.35) buildGraphics();
      }
    }, 200);
  }

  cvFX.addEventListener('pointerdown', onDown, { passive: false });
  cvFX.addEventListener('pointermove', onMove, { passive: false });
  cvFX.addEventListener('pointerup', onUp, { passive: false });
  cvFX.addEventListener('pointercancel', onUp, { passive: false });
  window.addEventListener('resize', onResize);
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { running = false; S.suspend(); }
    else if (!running && Gm) { running = true; last = performance.now(); requestAnimationFrame(frame); if (Gm.inputs) S.resume(); }
  });

  // テスト用
  window.__game = {
    get state() { return Gm; }, get sim() { return sim; }, get world() { return world; }, get view() { return view; },
    step(n, dt) { for (let i = 0; i < n; i++) update(dt || 1 / 60); render(); },
    perf(n) { let tu = 0, tr = 0; for (let i = 0; i < n; i++) { const a = performance.now(); update(1 / 60); const b = performance.now(); render(); tr += performance.now() - b; tu += b - a; } return [tu / n, tr / n]; },
    tapWorld(x, y) { tapAt(x, y); },
    place(key) { const h = hintSpots().find((s) => s.key === key); const b = accessibleInBox().find((o) => o.shape === 'plank'); if (b && h) { b.state = 'drag'; b.x = h.x + 30; b.y = h.y + 20; b.z = 40; dropBlock(b, false); } },
    toScreen(x, y, z) { return [x * view.scale + view.ox, (y - (z || 0) * K) * view.scale + view.oy]; },
    pause() { running = false; }, resume() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  };

  window.addEventListener('load', () => setTimeout(start, 30));
})();
