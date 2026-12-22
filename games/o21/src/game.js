/* ===================================================================
   ゲーム本体
   =================================================================== */
const PAL = { pink: [1.0, 0.66, 0.74], lemon: [1.0, 0.86, 0.50], mint: [0.66, 0.92, 0.80], lav: [0.79, 0.72, 0.98], peach: [1.0, 0.78, 0.60], sky: [0.62, 0.84, 0.98], milk: [1.0, 0.95, 0.87] };
const PKEY = Object.keys(PAL);
const TOPS = {
  straw: { r: 19, v: [0, 1, 2, 3], bowl: 0 }, choco: { r: 12, v: [7, 8, 9], bowl: 1 }, orange: { r: 21, v: [16, 17], bowl: 2 },
  blue: { r: 13.5, v: [4, 5, 6], bowl: 3 }, konp: { r: 10.5, v: [10, 11, 12, 13, 14, 15], bowl: 4 }, kiwi: { r: 19.5, v: [18, 19], bowl: 5 }
};
const TKEY = ['straw', 'choco', 'orange', 'blue', 'konp', 'kiwi'];
const BOWLS = [[-350, -228], [-420, -100], [-462, 38], [350, -228], [420, -100], [462, 38]];
const TIERS = [{ z: 95, y: 455 }, { z: 12, y: 372 }, { z: 178, y: 548 }];
const SHELF_R = 118;
const FACE_R = 0.36;

class Game {
  constructor(cv, imgs) {
    this.cv = cv; this.R = new Renderer(cv); this.R.setImages(imgs); this.snd = new Sound(); this.rng = makeRng((Date.now() ^ 0x5bd1e995) >>> 0);
    const bounds = { x0: -575, x1: 575, y0: -262, y1: 268, edge: [[-228, 300], [-100, 366], [38, 410], [130, 498], [268, 560]] };
    this.D = new Dough({ bounds, seed: 5, obstacles: BOWLS.map(b => ({ x: b[0], y: b[1], r: 74 })) });
    this.F = new Field(bounds); this.time = 0; this.clock = 20; this.acc = 0; this.last = 0; this.ptr = new Map(); this.parts = []; this.breads = []; this.oven = []; this.fly = []; this.falls = []; this.freeSlots = []; this.slotN = 0; this.flare = 0; this.flareT = 0; this.idle = 0; this.dropT = 0; this.nextCol = 0; this.baked = 0; this.scaleQ = 1; this.ft = 16; this.fN = 0; this.touchXY = null; this.shelfC = 7; this.uiT = 0; this.smoke = 0;
    this.chick = { x: 120, y: 205, a: 0, t: 1, st: 'idle', hop: 0, vx: 0, vy: 0, pose: 0, z: 0, blink: 2, cheer: 0 };
    const start = [[-190, 90, 200, 'pink', null], [30, -60, 230, 'lemon', 'peach'], [215, 95, 190, 'mint', null], [-150, -120, 170, 'lav', 'milk']];
    for (const s of start) this.D.spawn(s[0], s[1], s[2], PAL[s[3]], s[4] ? PAL[s[4]] : null);
    for (const [k, b] of [['straw', 0], ['blue', 1], ['straw', 0], ['konp', 2]]) { const q = this.D.blobs[b]; this.newTop(k, q.x + (this.rng() - 0.5) * 70, q.y + (this.rng() - 0.2) * 60); }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; this.save(); }); cv.addEventListener('webglcontextrestored', () => location.reload());
    this.resize(); this.bind(); this.R.setField(this.F); this.F.update(this.D, 1 / 60); this.load();
    for (let i = 0; i < 20; i++) this.step();
  }
  /* ---------- 画面 ---------- */
  resize() { const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2); this.vw = w; this.vh = h; this.cv.style.width = w + 'px'; this.cv.style.height = h + 'px'; this.R.resize(w, h, dpr * this.scaleQ); this.layoutShelf(); }
  uv(px, py) { const v = this.R.view; return { u: v[0] + px / this.vw * (v[2] - v[0]), v: v[3] - py / this.vh * (v[3] - v[1]) }; }
  table(px, py, z) { const q = this.uv(px, py); return unproject(q.u, q.v, z || 0); }
  toScreen(x, y, z) { const p = project(x, y, z || 0), v = this.R.view; return { x: (p.u - v[0]) / (v[2] - v[0]) * this.vw, y: (v[3] - p.v) / (v[3] - v[1]) * this.vh, s: p.s * this.vh / (v[3] - v[1]) }; }
  /* ---------- 指 ---------- */
  bind() {
    const c = this.cv, opt = { passive: false }; const stop = e => e.preventDefault();
    c.addEventListener('pointerdown', e => { stop(e); try { c.setPointerCapture(e.pointerId); } catch (x) {} this.down(e.pointerId, e.clientX, e.clientY); }, opt);
    c.addEventListener('pointermove', e => { stop(e); this.move(e.pointerId, e.clientX, e.clientY); }, opt);
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) c.addEventListener(n, e => { this.up(e.pointerId, n !== 'pointerup'); }, opt);
    for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(n, stop, opt);
    document.addEventListener('touchend', () => this.snd.unlock(), opt); window.addEventListener('resize', () => this.resize()); window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 300));
    document.addEventListener('visibilitychange', () => { if (document.hidden) { for (const id of [...this.ptr.keys()]) this.up(id, true); this.save(); } else { this.last = 0; if (this.snd.ctx) this.snd.unlock(); } });
    window.addEventListener('pagehide', () => this.save());
  }
  hitBowl(px, py) { for (let i = 0; i < 6; i++) { const s = this.toScreen(BOWLS[i][0], BOWLS[i][1], 45); if (Math.hypot(px - s.x, (py - s.y) * 1.05) < 78 * s.s) return i; } return -1; }
  hitBread(px, py) { let b = null, bd = 1e9; for (const r of this.breads) { if (!r.sx) continue; const d = Math.hypot(px - r.sx, py - r.sy); if (d < r.sr * 1.05 + 8 && d < bd) { bd = d; b = r; } } return b; }
  down(id, px, py) {
    this.snd.unlock(); this.idle = 0; const P = { px, py, x0: px, y0: py, t: 0, kind: 'none', moved: 0 }; this.ptr.set(id, P); const T = this.table(px, py, 0), Th = this.table(px, py, 22);
    this.touchXY = { x: T.x, y: T.y, t: 3 };
    const bw = this.hitBowl(px, py); if (bw >= 0) { P.kind = 'top'; P.type = TKEY[bw]; this.holdTop(P, id, px, py); this.snd.pick(bw); this.burst(px, py, 5, [1, .9, .6], 60); return; }
    const c = this.chick, cs = this.toScreen(c.x, c.y, 40); if (Math.hypot(px - cs.x, py - cs.y) < 58 * cs.s && !this.nearDough(Th, 6)) { P.kind = 'chick'; c.cheer = 1.6; c.t = 0; this.snd.chirp(3); this.burst(cs.x, cs.y, 8, [1, .85, .4], 90); return; }
    const loose = this.D.tops.find(t => !t.blob && t.type !== 'face' && !(t.fly > 0) && !t.held && Math.hypot(t.x - T.x, t.y - T.y) < 34); if (loose) { P.kind = 'top'; P.type = loose.type; P.top = loose; loose.held = id; loose.z = 0; this.snd.pick(2); return; }
    if (Th.y < 330) { const g = this.D.grab(id, Th.x, Math.min(Th.y, 268), 46); if (g) { P.kind = 'dough'; P.g = g; P.blob = g.blob; this.snd.tone(210, { to: 170, dur: 0.12, vol: 0.10, wet: 0.1 }); return; } }
    const br = this.hitBread(px, py); if (br) { P.kind = 'bread'; this.tapBread(br); return; }
    const o = this.toScreen(OVEN.x, OVEN.y, 60); if (Math.hypot(px - o.x, py - o.y) < 150 * o.s) { P.kind = 'oven'; this.flareT = 1; this.snd.flame(); this.burst(o.x, o.y, 14, [1, .55, .2], 150); return; }
    this.snd.puff(); this.puff(T.x, T.y, 5, 0.5); this.burst(px, py, 4, [1, .95, .8], 50); P.kind = 'air';
  }
  nearDough(T, r) { return this.D.nearest(T.x, T.y, r + 12) >= 0; }
  move(id, px, py) {
    const P = this.ptr.get(id); if (!P) return; P.moved += Math.hypot(px - P.px, py - P.py); P.px = px; P.py = py; this.idle = 0; const T = this.table(px, py, 0); this.touchXY = { x: T.x, y: T.y, t: 3 };
    if (P.kind === 'dough') { const Th = this.table(px, py, 22); const gy = clamp(Th.y, -285, 292), gl = this.D.xlim(gy) + 16; this.D.moveGrab(id, clamp(Th.x, -gl, gl), gy); P.wantOven = this.ovenNear(px, py, Th); }
    else if (P.kind === 'top') { if (P.top) this.dragTop(P, px, py); }
    else if (P.kind === 'air' && P.moved > 60) { P.moved = 0; this.puff(T.x, T.y, 2, 0.35); const b = this.hitBread(px, py); if (b && b !== P.lb) { P.lb = b; this.tapBread(b); } }
    else if (P.kind === 'bread') { const b = this.hitBread(px, py); if (b && b !== P.lb) { P.lb = b; this.tapBread(b); } }
  }
  up(id, cancel) {
    const P = this.ptr.get(id); if (!P) return; this.ptr.delete(id); this.snd.endStretch(id);
    if (P.kind === 'dough') {
      const g = this.D.grabs.find(q => q.pid === id); const b = g && this.D.byId.get(g.blob);
      if (b && P.t < 0.32 && P.moved < 16 && !cancel) { this.D.release(id); this.D.poke(b, g.x, g.y); this.snd.boing(b.R); b.happy = 1.4; this.hearts(b.x, b.y, 3); } else this.D.release(id);
    } else if (P.kind === 'top' && P.top) {
      const t = P.top; t.held = 0; const tap = P.t < 0.32 && P.moved < 18;
      if (tap && P.fromBowl) { this.D.tops = this.D.tops.filter(q => q !== t); this.tossTops(P.type, 3); } else { t.fly = 1; t.vz = 30; t.vx = 0; t.vy = 0; }
    }
  }
  ovenNear(px, py, T) { const o = this.toScreen(OVEN.x, OVEN.y - 4, 50); return Math.hypot((px - o.x) * 0.9, py - o.y) < 128 * o.s || (T.y > 246 && Math.abs(T.x - OVEN.x) < 125); }
  /* ---------- 具材 ---------- */
  newTop(type, x, y, ex) { const d = TOPS[type]; return this.D.addTop(type, x, y, d.r * (0.92 + this.rng() * 0.16), Object.assign({ vi: d.v[this.rng() * d.v.length | 0], flip: this.rng() < 0.5, z: 0, fly: 0, tilt: (this.rng() - 0.5) * 0.7 }, ex || {})); }
  holdTop(P, id, px, py) { const T = this.table(px, py, 40); P.fromBowl = true; P.top = this.newTop(P.type, T.x, T.y, { held: id, z: 40 }); P.lx = null; }
  dragTop(P, px, py) {
    const t = P.top, T = this.table(px, py, 46); t.x = clamp(T.x, -640, 640); t.y = clamp(T.y, -300, 330); t.z = 46; const G = this.table(px, py, 18);
    // 生地の上を通ると ぱらぱら落ちる
    if (P.fromBowl && this.F.sample(this.F.Sm, G.x, G.y) > 1.25) { const gap = TOPS[P.type].r * 2.5; if (P.lx === null || Math.hypot(G.x - P.lx, G.y - P.ly) > gap) { if (this.roomFor(G.x, G.y, TOPS[P.type].r)) { const n = this.newTop(P.type, G.x + (this.rng() - .5) * 8, G.y + (this.rng() - .5) * 8, { fly: 1, z: 40, vz: 10 }); n.age = 0; P.lx = G.x; P.ly = G.y; } } }
  }
  roomFor(x, y, r) { const i = this.D.nearest(x, y, 40); if (i < 0) return true; const id = this.D.comp[i], b = this.D.byId.get(id); let a = 0; for (const t of this.D.tops) if (t.blob === id && t.type !== 'face') a += t.r * t.r * 3.2; return a + r * r * 3 < b.n * A0 * 0.62; }
  tossTops(type, n) {          // ボウルをタップ：近い生地へ ぴょんぴょん飛んでいく
    const bw = BOWLS[TOPS[type].bowl]; const bl = this.D.blobs.filter(b => b.n >= CRUMB).sort((a, b) => Math.hypot(a.x - bw[0], a.y - bw[1]) - Math.hypot(b.x - bw[0], b.y - bw[1])); if (!bl.length) return; const b = bl.find(q => this.roomFor(q.x, q.y, TOPS[type].r)) || bl[0];
    for (let i = 0; i < n; i++) { const a = this.rng() * 6.28, q = Math.sqrt(this.rng()) * b.R * 0.62; const t = this.newTop(type, bw[0], bw[1], { fly: 1, z: 60 }); t.arc = { x0: bw[0] + (this.rng() - .5) * 30, y0: bw[1], bid: b.id, ox: Math.cos(a) * q, oy: Math.sin(a) * q, t: -i * 0.11, d: 0.62, x1: b.x, y1: b.y }; }
  }
  updTops(dt) {
    const D = this.D; let loose = 0;
    for (const t of D.tops) {
      if (t.type === 'face') continue;
      if (t.arc) { const a = t.arc; a.t += dt / a.d; const b = D.byId.get(a.bid); if (b) { a.x1 = b.mx !== undefined ? lerp(b.x, b.mx, .5) : b.x; a.y1 = b.my !== undefined ? lerp(b.y, b.my, .5) : b.y; } const k = clamp(a.t, 0, 1), X = a.x1 + a.ox, Y = a.y1 + a.oy; t.x = lerp(a.x0, X, k); t.y = lerp(a.y0, Y, k); t.z = lerp(60, 20, k) + 150 * 4 * k * (1 - k) * 0.7; t.hide = a.t < 0; if (a.t >= 1) { t.arc = null; t.fly = 0.01; t.z = 8; t.vz = -40; } continue; }
      if (t.fly > 0 && !t.held) { t.vz -= 1500 * dt; t.z += t.vz * dt; const on = this.F.sample(this.F.Sm, t.x, t.y) > 1.02, h = on ? this.F.height(t.x, t.y) * 0.8 : 0;
        if (t.z <= h) { if (on && this.roomFor(t.x, t.y, t.r)) { t.fly = 0; t.z = 0; t.pop = 1; } else if (Math.abs(t.vz) > 160) { t.vz = -t.vz * 0.42; t.z = h + 1; t.vx += (this.rng() - .5) * 120; t.vy += (this.rng() - .6) * 120; } else { t.fly = 0; t.z = 0; if (on) { t.vx = (this.rng() - .5) * 300; t.vy = -120; } this.snd.tone(700, { to: 420, dur: 0.06, vol: 0.04 }); } } else { t.x += t.vx * dt; t.y += t.vy * dt; } }
      t.pop = Math.max(0, (t.pop || 0) - dt * 3.4); if (!t.blob && !t.held && !t.arc) { loose++; t.looseT = (t.looseT || 0) + dt; } else t.looseT = 0;
    }
    if (loose > 26) { const o = D.tops.filter(t => !t.blob && !t.held && !t.arc && t.type !== 'face').sort((a, b) => b.looseT - a.looseT)[0]; if (o) this.eatTop(o); }
  }
  eatTop(t) { this.D.tops = this.D.tops.filter(q => q !== t); const s = this.toScreen(t.x, t.y, 8); this.burst(s.x, s.y, 6, [1, .9, .7], 60); this.snd.pick(4); }
  /* ---------- 顔 ---------- */
  updFaces(dt) {
    const D = this.D, own = new Map();
    for (const t of D.tops) if (t.type === 'face' && t.blob && !t.die) { const o = own.get(t.blob); if (!o || t.grow > o.grow) { if (o) o.die = 1; own.set(t.blob, t); } else t.die = 1; }
    for (const b of D.blobs) if (b.n >= CRUMB && b.age > 0.12 && !own.has(b.id)) { const f = D.addTop('face', b.mx || b.x, b.my || b.y, 14, { blob: b.id, grow: 0, blink: 1 + this.rng() * 3, face: true }); own.set(b.id, f); f.surprise = b.age < 1 ? 0.8 : 0; }
    const tp = this.touchXY; const night = this.L ? this.L.night : 0;
    for (const t of D.tops) if (t.type === 'face') {
      const b = D.byId.get(t.blob); if (!b || b.n < CRUMB) t.die = 1; if (t.die) { t.grow -= dt * 6; continue; } t.grow = Math.min(1, t.grow + dt * 3.2);
      const wantR = clamp(Math.sqrt(4 * Math.max(b.mu || 400, 60)) * 0.62, 13, 46) ; t.fr = (t.fr || wantR) + (wantR - (t.fr || wantR)) * Math.min(1, dt * 5); t.r = t.fr * 0.72;
      const mx = b.mx === undefined ? b.x : b.mx, my = (b.my === undefined ? b.y : b.my) - t.fr * 0.12, k = Math.min(1, dt * (b.grabbed ? 1.6 : 3)); t.look = (t.look || 0) - dt; if (t.look <= 0) { t.look = 0.35; this.faceSpot(t, b, mx, my); } t.x += (mx + (t.ox || 0) - t.x) * k; t.y += (my + (t.oy || 0) - t.y) * k;
      // 表情
      const pull = b.pull || 0, st = clamp(pull / 420, 0, 1); t.surprise = Math.max(0, (t.surprise || 0) - dt); b.happy = Math.max(0, (b.happy || 0) - dt); b.sleep = !b.grabbed && !(b.happy > 0) && (this.idle > 26 || (night > 0.7 && this.idle > 9)) ? Math.min(1, (b.sleep || 0) + dt * 0.5) : Math.max(0, (b.sleep || 0) - dt * 3);
      t.blink -= dt; if (t.blink < -0.15) t.blink = 1.4 + this.rng() * 4; let bl = t.blink < 0 ? 1 - Math.abs(t.blink + 0.075) / 0.075 : 0; if (b.sleep > 0.5) bl = 1; const mo = Math.max(st, t.surprise > 0 ? 0.7 : 0, b.sleep > .5 ? 0.13 + 0.07 * Math.sin(this.time * 1.7 + b.phase) : 0); t.mo = (t.mo || 0) + (mo - (t.mo || 0)) * Math.min(1, dt * 14);
      t.bl = b.happy > 0 && st < 0.25 ? 3 : bl; let lx = Math.sin(this.time * 0.5 + b.phase * 3) * 0.7, ly = Math.sin(this.time * 0.37 + b.phase) * 0.4; if (tp && tp.t > 0) { const dx = tp.x - t.x, dy = tp.y - t.y, d = Math.hypot(dx, dy) + 40; lx = dx / d; ly = dy / d; } t.lx = (t.lx || 0) + (lx - (t.lx || 0)) * Math.min(1, dt * 7); t.ly = (t.ly || 0) + (ly - (t.ly || 0)) * Math.min(1, dt * 7);
      const el = clamp((b.elong - 1.15) * 0.32, 0, 0.42), ca = Math.cos(2 * (b.ang || 0)); const sx = 1 + el * ca + b.q1 * 0.25, sy = 1 - el * ca * 0.75 - b.q1 * 0.25 + st * 0.06; t.sx = (t.sx || 1) + (sx - (t.sx || 1)) * Math.min(1, dt * 9); t.sy = (t.sy || 1) + (sy - (t.sy || 1)) * Math.min(1, dt * 9);
    }
    D.tops = D.tops.filter(t => !(t.type === 'face' && t.die && t.grow <= 0)); if (tp) tp.t -= dt;
  }
  faceSpot(t, b, mx, my) {           // 顔は、具材に隠れない ふっくらした場所を探して そっと動く
    const near = this.D.tops.filter(q => q.blob === b.id && q.type !== 'face'); if (!near.length) { t.ox = t.oy = 0; return; }
    const r = t.fr, full = this.F.height(mx, my), Q = Math.sqrt(4 * Math.max(b.mu || 400, 60)); let best = 1e9, bx = 0, by = 0;
    for (let i = 0; i < 25; i++) {
      const q = i === 0 ? 0 : i < 9 ? 0.26 : i < 17 ? 0.44 : 0.60, a = i * 0.7854 + (i >= 9 && i < 17 ? 0.39 : 0), ox = Math.cos(a) * q * Q, oy = Math.sin(a) * q * Q * 0.85, X = mx + ox, Y = my + oy;
      const h = Math.min(this.F.height(X, Y), this.F.height(X - r * .62, Y), this.F.height(X + r * .62, Y)); let c = q * 0.8 + 3 * Math.max(0, 0.72 - h / Math.max(full, 4)) + 0.25 * Math.hypot(ox - (t.ox || 0), oy - (t.oy || 0)) / Q + (Y > my ? 0.12 : 0);
      for (const g of near) { const d = Math.hypot((g.x - X) / (r * 0.72 + g.r), (g.y + g.r * 0.3 - Y) / (r * 0.55 + g.r)); if (d < 1) c += 1.5 * (1 - d) + 0.25; }
      if (c < best) { best = c; bx = ox; by = oy; }
    }
    t.ox = bx; t.oy = by;
  }
  /* ---------- 石窯とパン ---------- */
  allocSlot() { if (this.freeSlots.length) return this.freeSlots.pop(); let s = this.slotN++; if ((s >> 6) >= this.R.pages.length) this.R.addPage(); return s; }
  makeRec(b) {                       // 今の形・色・具材をそのまま写し取る（形は台の上と同じ式）
    const D = this.D, F = this.F, G = 64, idx = []; for (let i = 0; i < D.n; i++) if (D.comp[i] === b.id) idx.push(i);
    let rot = 0; if (b.elong > 1.5) { rot = (b.ang > 0 ? 0.62 : -0.62) - b.ang; rot *= sstep(1.5, 2.2, b.elong); if (Math.abs(b.ang) < 0.75) rot = 0; }
    const c = Math.cos(rot), s = Math.sin(rot), X = [], Y = []; let ex = 0; let ax = 1e9, bx = -1e9, ay = 1e9, by = -1e9; for (const i of idx) { const dx = D.x[i] - b.x, dy = D.y[i] - b.y, x = dx * c - dy * s, y = dx * s + dy * c; X.push(x); Y.push(y); ax = Math.min(ax, x); bx = Math.max(bx, x); ay = Math.min(ay, y); by = Math.max(by, y); }
    const mx = (ax + bx) / 2, my = (ay + by) / 2; ex = Math.max(bx - ax, by - ay) / 2; const L = (ex + 30) * 1.16, cell = 2 * L / G, S = new Float32Array(G * G), W = new Float32Array(G * G * 4), rr = Math.max(KR, cell * 2.2), sc = b.s / 3.0 * (KR * KR) / (rr * rr); const wR = 0.9 * sstep(0.105, 0.035, b.err) * sstep(1.45, 1.15, b.elong);
    idx.forEach((i, q) => { const px = (X[q] - mx + L) / cell - 0.5, py = (Y[q] - my + L) / cell - 0.5, r = rr / cell, m = F.boost[i] * sc; for (let y = Math.max(0, Math.ceil(py - r)); y <= Math.min(G - 1, py + r); y++) for (let x = Math.max(0, Math.ceil(px - r)); x <= Math.min(G - 1, px + r); x++) { const d = 1 - ((x - px) ** 2 + (y - py) ** 2) / (r * r); if (d <= 0) continue; const w = d * d * d, o = y * G + x, w2 = w * w + 1e-5; S[o] += w * m; W[o * 4] += w2 * D.cr[i]; W[o * 4 + 1] += w2 * D.cg[i]; W[o * 4 + 2] += w2 * D.cb[i]; W[o * 4 + 3] += w2; } });
    if (wR > 0.01) for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const o = y * G + x; if (S[o] <= 0) continue; const X0 = (x + .5) * cell - L + mx, Y0 = (y + .5) * cell - L + my, d = (b.R - Math.hypot(X0, Y0)) / CELL; S[o] = Math.max(0.001, S[o] + (clamp(1 + d * 0.62, 0, 2.6) - S[o]) * wR); }
    const rec = this.finishRec(G, L, S, W); rec.tops = [];
    for (const t of D.tops) if (t.blob === b.id && !(t.fly > 0) && !t.arc) { const dx = t.x - b.x, dy = t.y - b.y, x = dx * c - dy * s - mx, y = dx * s + dy * c - my; if (t.type === 'face') { rec.face = { x, y, h: F.height(t.x, t.y), r: t.fr || 20 }; continue; } rec.tops.push({ x, y, h: F.height(t.x, t.y) + t.r * 0.34, q: t.r * 1.42, uv: this.topUV(t.vi), sink: 0.32, flip: t.flip }); }
    rec.tops.sort((p, q) => q.y - p.y); if (!rec.face) rec.face = { x: 0, y: -4, h: 34, r: 20 }; rec.n = b.n; return rec;
  }
  finishRec(G, L, S, W) {
    const cell = 2 * L / G, U = new Float32Array(G * G), cv = new Float32Array(G * G), g2 = cell * cell; let lo = 1e9, hi = -1e9, le = 1e9, ri = -1e9;
    for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) { const o = y * G + x, v = S[o]; if (v <= 0) continue; const gx = (S[o + 1] - S[o - 1]) / 2, gy = (S[o + G] - S[o - G]) / 2; cv[o] = clamp((v - 1) / (Math.hypot(gx, gy) + 1e-3) + 0.5, 0, 1); if (v > 1) { lo = Math.min(lo, y); hi = Math.max(hi, y); le = Math.min(le, x); ri = Math.max(ri, x); } }
    for (let it = 0; it < 110; it++) for (let y = 1; y < G - 1; y++) for (let x = 1; x < G - 1; x++) { const o = y * G + x, k = cv[o]; if (k === 0 && S[o] <= 0.05) continue; const t = (U[o - 1] + U[o + 1] + U[o - G] + U[o + G] + g2 * k) / (4 + 7 * (1 - k)); U[o] += (t - U[o]) * 1.72; if (U[o] < 0) U[o] = 0; }
    const A = new Float32Array(G * G * 4), C = new Uint8Array(G * G * 4); for (let o = 0; o < G * G; o++) { A[o * 4] = S[o]; A[o * 4 + 1] = U[o]; const w = W[o * 4 + 3]; if (w > 0) { for (let k = 0; k < 3; k++) C[o * 4 + k] = clamp(Math.round(W[o * 4 + k] / w * 255), 0, 255); C[o * 4 + 3] = 255; } }
    if (lo > hi) { lo = hi = le = ri = G / 2; } const h = 34, y0 = (lo + .5) * cell - L, y1 = (hi + .5) * cell - L; return { G, L, A, C, tops: [], bot: y0 * Math.SQRT1_2 - 1, top: y1 * Math.SQRT1_2 + h * 0.5, w: (ri - le + 1) * cell, cx: ((le + ri + 1) / 2) * cell - L };
  }
  discRec(n, c1, c2) { const G = 64, R = Math.sqrt(n * A0 / Math.PI), L = (R + 30) * 1.16, cell = 2 * L / G, S = new Float32Array(G * G), W = new Float32Array(G * G * 4); for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const X = (x + .5) * cell - L, Y = (y + .5) * cell - L, o = y * G + x, d = (R - Math.hypot(X, Y)) / CELL; S[o] = clamp(1 + d * 0.62, 0, 2.6); if (S[o] > 0) { const c = c2 && Math.sin(X * 0.045 + Y * 0.03 + Math.sin(Y * 0.05) * 1.6) > 0.25 ? c2 : c1; for (let k = 0; k < 3; k++) W[o * 4 + k] = c[k]; W[o * 4 + 3] = 1; } } const r = this.finishRec(G, L, S, W); r.face = { x: 0, y: -4, h: 38, r: 30 }; return r; }
  topUV(i) { const x = i % 6, y = i / 6 | 0; return [x * 192 / 1152, 1 - (y + 1) * 192 / 1664, (x + 1) * 192 / 1152, 1 - y * 192 / 1664]; }
  chickUV(d, p) { return [d * 224 / 1152, 1 - (768 + (p + 1) * 224) / 1664, (d + 1) * 224 / 1152, 1 - (768 + p * 224) / 1664]; }
  suckOven(b) {                      // 窯の前では、のびきった生地がまるく縮んでから ぴょんと入る
    b.suck = { x: OVEN.x, y: 268 - Math.min(b.R, 95), t: 0 }; this.snd.slurp();
    for (const [id, P] of this.ptr) if (P.kind === 'dough') { const g = this.D.grabs.find(q => q.pid === id); if (g && g.blob === b.id) { P.kind = 'done'; this.snd.endStretch(id); this.D.release(id); } }
  }
  feedOven(b) {
    const rec = this.makeRec(b); rec.slot = this.allocSlot(); rec.x0 = b.x; rec.y0 = b.y; rec.t = 0; rec.st = 'in'; rec.bake = 0; rec.seed = this.rng(); rec.pos = this.oven.length % 3;
    for (const [id, P] of this.ptr) if (P.kind === 'dough') { const g = this.D.grabs.find(q => q.pid === id); if (g && g.blob === b.id) { P.kind = 'done'; this.snd.endStretch(id); } }
    this.D.remove(b.id); this.F.onRemove(this.D); this.R.capture(rec, 0, 1, this.L); this.oven.push(rec); if (!b.suck) this.snd.slurp(); this.dropT = Math.max(this.dropT, 0.9); const s = this.toScreen(OVEN.x, OVEN.y, 60); this.burst(s.x, s.y, 12, [1, .7, .3], 140);
  }
  updOven(dt) {
    const D = this.D;
    for (const g of [...D.grabs]) { const P = this.ptr.get(g.pid); const b = D.byId.get(g.blob); if (!b || !P) continue; const near = P.wantOven ? 1 : 0; b.glow = (b.glow || 0) + (near - (b.glow || 0)) * Math.min(1, dt * 9); if (near && b.n >= CRUMB) { P.ov = (P.ov || 0) + dt; if (P.ov > 0.10 && this.oven.length + D.blobs.filter(q => q.suck).length < 4 && !b.suck) this.suckOven(b); } else P.ov = 0; }
    for (const b of [...D.blobs]) { if (b.suck) { b.suck.t += dt; b.glow = Math.min(1, (b.glow || 0) + dt * 6); if (b.n >= CRUMB && b.suck.t > 0.16 && ((b.err < 0.14 && b.elong < 1.6) || b.suck.t > 0.9)) this.feedOven(b); } else if (!b.grabbed) b.glow = (b.glow || 0) * 0.9; }
    let baking = 0;
    this.oven.forEach((r, i) => {
      r.t += dt; r.px = r.px === undefined ? 0 : r.px; const n = this.oven.length, tx = (i - (n - 1) / 2) * (n > 1 ? 62 : 0); r.px += (tx - r.px) * Math.min(1, dt * 6);
      if (r.st === 'in') { if (r.t > 0.55) { r.st = 'bake'; r.t = 0; this.snd.land(); this.flareT = 0.7; } }
      else if (r.st === 'bake') { baking = 1; const k = clamp(r.t / 4.0, 0, 1); r.bake = sstep(0, 1, k); r.puff = 1 + 0.24 * sstep(0, 0.8, k) + 0.02 * Math.sin(r.t * 9) * (1 - k); if (k >= 1 || this.frameNo % (this.lite || 2) === 0) this.R.capture(r, r.bake, r.puff, this.L); if (this.rng() < 0.12) this.flareT = Math.max(this.flareT, 0.35); if (k >= 1) { r.st = 'out'; r.t = 0; r.puff = 1.24; this.snd.ding(); this.launch(r); } }
    });
    this.oven = this.oven.filter(r => r.st === 'in' || r.st === 'bake'); this.baking = baking; this.flareT = Math.max(baking * 0.35, this.flareT - dt * 0.8); this.flare += (this.flareT - this.flare) * Math.min(1, dt * 6);
  }
  launch(r) { r.i = this.breads.length; this.breads.push(r); r.st = 'fly'; r.t = 0; r.age = 0; r.w0 = 0; r.w1 = 0; r.blink = 2; this.baked++; if (this.breads.length > 248) { const o = this.breads.shift(); this.R.freeRec(o); this.freeSlots.push(o.slot); } this.layoutShelf(); this.R.freeRec(r); this.chick.cheer = 2.4; const s = this.toScreen(OVEN.x, OVEN.y, 70); this.burst(s.x, s.y, 22, [1, .85, .45], 260); this.saveT = 2; }
  layoutShelf() {                    // 数が増えたら、少しずつ詰めて ずっと並べ続ける
    const N = this.breads.length, v = this.R.view, rows = N <= 33 ? 1 : N <= 65 ? 2 : 3, need = N / [3, 5, 7][rows - 1], c = need <= 7 ? 7 : 7 + Math.ceil((need - 7) / 3) * 3; this.shelfC = c;   // いちばん上の段は積まない
    this.breads.forEach((r, i) => {  // 段が埋まったら、うしろに積み重ねる
      const q = i / c | 0, tier = q < 3 ? q : (q - 3) % 2, row = q < 3 ? 0 : 1 + (q - 3 >> 1), k = i % c, T = TIERS[tier]; const left = unprojectAt(v[0], T) + 26, wd = (SHELF_R - left) / (c + (rows - 1) * 0.5);
      r.tier = tier; r.row = row; r.tx = SHELF_R - (k + 0.5 + (row % 2) * 0.5) * wd; r.ty = T.y + row * 9; r.tz = T.z + row * (rows === 2 ? 34 : 25); r.sw = wd; r.k = this.breadK(r, wd, rows);
    });
  }
  breadK(r, wd, rows) { const vis = Math.max(wd, rows === 1 ? 62 : 54); return Math.min(vis * 1.08 / r.w, [88, 66, 56][rows - 1] / (r.top - r.bot), 0.95); }
  tapBread(r) { r.w1 += 9; r.happy = 1.2; this.snd.shelf(r.i); this.burst(r.sx, r.sy, 7, [1, .9, .55], 110); for (const o of this.breads) if (o !== r && o.tier === r.tier && Math.abs(o.tx - r.tx) < o.sw * 1.6) o.w1 += 3; }
  updBreads(dt) {
    this.breads.forEach((r, i) => { r.i = i; r.t += dt; r.age += dt; r.w1 += (-r.w0 * 260 - r.w1 * 7) * dt; r.w0 += r.w1 * dt; r.w0 = clamp(r.w0, -0.35, 0.35); r.happy = Math.max(0, (r.happy || 0) - dt); r.cx_ = r.cx_ === undefined ? r.tx : r.cx_ + (r.tx - r.cx_) * Math.min(1, dt * 5); r.cy_ = r.cy_ === undefined ? r.ty : r.cy_ + (r.ty - r.cy_) * Math.min(1, dt * 5); r.cz_ = r.cz_ === undefined ? r.tz : r.cz_ + (r.tz - r.cz_) * Math.min(1, dt * 5); r.kk = r.kk === undefined ? r.k : r.kk + (r.k - r.kk) * Math.min(1, dt * 5); r.blink -= dt; if (r.blink < -0.15) r.blink = 2 + this.rng() * 5; if (r.st === 'fly' && r.t > 1.15) { r.st = 'shelf'; r.w1 = -11; this.snd.shelf(i); for (const o of this.breads) if (o !== r && o.tier === r.tier) o.w1 += 4 * Math.exp(-Math.abs(o.tx - r.tx) / 90); this.burst(r.sx || 0, r.sy || 0, 10, [1, .9, .6], 130); } });
    // 棚のパンは ときどき 順番に ぽよんと揺れる
    this.wave = (this.wave || 0) + dt; if (this.wave > 9) { this.wave = 0; this.breads.forEach((r, i) => { r.delay = 0.05 * (r.tx + 700) / 60; }); } for (const r of this.breads) if (r.delay > 0) { r.delay -= dt; if (r.delay <= 0) r.w1 += 5; }
  }
  /* ---------- 新しい生地が ふってくる ---------- */
  updDrops(dt) {
    const D = this.D, big = D.blobs.filter(b => b.n >= CRUMB).length; this.dropT -= dt; let mass = D.n; for (const f of this.falls) mass += f.n;
    if (this.dropT <= 0 && this.falls.length < 2 && (mass < 640 || (big + this.falls.length < 2 && mass < 900))) {
      const p = this.findSpot(); if (p) { this.nextCol++; const a = PKEY[(this.nextCol * 3 + (this.rng() * 2 | 0)) % 7]; let c = this.rng() < 0.45 ? PKEY[this.rng() * 7 | 0] : null; if (c === a) c = null; const n = 165 + (this.rng() * 70 | 0); const f = this.discRec(n, PAL[a], c ? PAL[c] : null); f.n = n; f.c1 = PAL[a]; f.c2 = c ? PAL[c] : null; f.x = p.x; f.y = p.y; f.t = 0; f.slot = this.allocSlot(); this.R.capture(f, 0, 1, this.L); this.falls.push(f); this.dropT = 1.6; this.snd.tone(900, { to: 260, glide: 0.6, dur: 0.65, vol: 0.05, wet: 0.4 }); }
    }
    for (const f of this.falls) { f.t += dt; if (f.t > 0.72) { f.done = 1; const b = D.spawn(f.x, f.y, f.n, f.c1, f.c2); if (b) { b.z = 0.6; b.zv = 2; b.q1v = 4 * (this.rng() - .5); this.F.onRemove(D); } this.R.freeRec(f); this.freeSlots.push(f.slot); this.snd.land(); this.puff(f.x, f.y, 14, 1.1); const c = this.chick; if (Math.hypot(c.x - f.x, c.y - f.y) < 220) { c.cheer = 0.7; } } } this.falls = this.falls.filter(f => !f.done);
  }
  findSpot() { let best = null, bd = 55; for (let k = 0; k < 40; k++) { const y = (this.rng() - .5) * 360, x = (this.rng() - .5) * 2 * (300 + y * 0.28), i = this.D.nearest(x, y, 1e5); let d = i < 0 ? 999 : Math.hypot(this.D.x[i] - x, this.D.y[i] - y); for (const f of this.falls) d = Math.min(d, Math.hypot(f.x - x, f.y - y) - 80); for (const b of BOWLS) d = Math.min(d, Math.hypot(b[0] - x, b[1] - y) - 40); if (y > 120 && Math.abs(x - OVEN.x) < 150) d *= 0.4; if (d > bd) { bd = d; best = { x, y }; } } return best; }
  /* ---------- ひよこ ---------- */
  updChick(dt) {
    const c = this.chick, D = this.D; c.t -= dt; c.blink -= dt; if (c.blink < -0.13) c.blink = 1.5 + this.rng() * 3.5; c.cheer = Math.max(0, c.cheer - dt); const b = D.bounds;
    if (c.pull && (c.st !== 'pull' || c.t <= 0)) { const q = D.byId.get(c.pull); D.release(-7); this.snd.endStretch(-7); c.pull = 0; if (q) { this.snd.boing(q.R); q.happy = 1.3; q.round = Math.max(q.round, 1); } c.st = 'idle'; c.t = 1.2; c.cheer = 0.8; }
    const i = c.pull ? -1 : D.nearest(c.x, c.y, 70); if (i >= 0) { const dx = c.x - D.x[i], dy = c.y - D.y[i], d = Math.hypot(dx, dy) || 1; c.x += dx / d * 220 * dt; c.y += dy / d * 220 * dt; if (c.st !== 'walk' && c.t > 0.2) c.t = 0; c.push = (c.push || 0) + dt; if (c.push > 0.5) { c.push = -1.5; this.snd.chirp(1); } }
    if (c.t <= 0) {
      const loose = D.tops.filter(t => t.type !== 'face' && !t.blob && !t.held && !t.arc && !(t.fly > 0) && t.looseT > 5); let k = this.rng();
      if (loose.length) { const t = loose[0]; c.gx = t.x; c.gy = t.y; c.eat = t; c.st = 'walk'; c.t = 6; }
      else if (this.idle > 14 && k < 0.55 && D.blobs.length) { const q = D.blobs[this.rng() * D.blobs.length | 0], a = this.rng() * 6.28; c.gx = q.x + Math.cos(a) * (q.R + 34); c.gy = q.y + Math.sin(a) * (q.R + 34); c.st = 'walk'; c.t = 5; c.poke = q.id; }
      else if (k < 0.55) { c.st = 'walk'; c.t = 4; for (let z = 0; z < 8; z++) { c.gy = -210 + this.rng() * 440; c.gx = (this.rng() - .5) * 2 * (330 + c.gy * 0.28); if (D.nearest(c.gx, c.gy, 95) < 0) break; } }
      else if (k < 0.75) { c.st = 'peck'; c.t = 0.9; } else { c.st = 'idle'; c.t = 1 + this.rng() * 2; c.a = this.rng() < 0.6 ? (this.rng() - .5) * 1.2 : c.a; }
    }
    c.pose = c.blink < 0 ? 1 : 0; c.z = 0;
    if (c.st === 'walk') { const dx = c.gx - c.x, dy = c.gy - c.y, d = Math.hypot(dx, dy); c.hop += dt * 3.4; const ph = c.hop % 1; c.z = Math.sin(ph * Math.PI) * 16; if (ph < 0.8) { const v = 120; c.x += dx / (d + 1) * v * dt; c.y += dy / (d + 1) * v * dt; } if (d > 8) { const a = Math.atan2(dx, -dy); let e = a - c.a; while (e > Math.PI) e -= 6.283; while (e < -Math.PI) e += 6.283; c.a += e * Math.min(1, dt * 9); } if (c.z > 7) c.pose = 2;
      if (d < 14 || c.t < 0.05) { if (c.eat && !c.eat.blob && D.tops.includes(c.eat) && d < 30) { this.eatTop(c.eat); c.st = 'peck'; c.t = 0.8; this.snd.chirp(1); } else if (c.poke) { const q = D.byId.get(c.poke); if (q && !q.grabbed && !q.suck && Math.hypot(q.x - c.x, q.y - c.y) < q.R + 80 && this.rng() < 0.6 && D.nearest(c.x, c.y, 110) >= 0) {   // 生地をくわえて びよーん（遊び方の お手本）
          const j = D.nearest(c.x, c.y, 110); D.grab(-7, D.x[j], D.y[j], 46); c.pull = q.id; c.st = 'pull'; c.t = 1.5; c.pa = Math.atan2(c.y - q.y, c.x - q.x); if (Math.abs(c.x + Math.cos(c.pa) * 130) > D.xlim(c.y) - 30) c.pa += Math.cos(c.pa) * Math.sin(c.pa) > 0 ? 0.9 : -0.9; c.a = Math.atan2(q.x - c.x, -(q.y - c.y)); this.snd.chirp(1);
        } else if (q && Math.hypot(q.x - c.x, q.y - c.y) < q.R + 70) { D.poke(q, c.x, c.y); q.round = Math.max(q.round, .6); this.snd.boing(q.R); q.happy = 1.2; c.a = Math.atan2(q.x - c.x, -(q.y - c.y)); c.st = 'peck'; c.t = 0.7; } else c.t = 0; } else c.t = 0; c.eat = null; c.poke = 0; } }
    else if (c.st === 'pull') { const v = 105 * Math.min(1, c.t * 2.5); c.x += Math.cos(c.pa) * v * dt; c.y += Math.sin(c.pa) * v * dt; c.hop += dt * 5; c.z = Math.abs(Math.sin(c.hop * Math.PI)) * 5; c.pose = 3; D.moveGrab(-7, c.x - Math.cos(c.pa) * 56, c.y - Math.sin(c.pa) * 60); const g = D.grabs.find(q => q.pid === -7); if (g) this.snd.stretch(-7, g.sp * 0.7, g.ext || 0, 0); else c.t = 0; }
    else if (c.st === 'peck') { c.pose = Math.sin(c.t * 16) > 0 ? 3 : 0; }
    if (c.cheer > 0) { const j = c.cheer * 2.6 % 1; c.z = Math.sin(j * Math.PI) * 34; c.pose = 2; c.a *= 0.9; }
    for (const o of BOWLS) { const dx = c.x - o[0], dy = c.y - o[1], d = Math.hypot(dx, dy); if (d < 96) { c.x = o[0] + dx / d * 96; c.y = o[1] + dy / d * 96; } }
    c.y = clamp(c.y, b.y0 + 10, 250); const xl = D.xlim(c.y) - 26; c.x = clamp(c.x, -xl, xl);
  }
  /* ---------- 粒 ---------- */
  burst(sx, sy, n, col, v) { const q = this.uv(sx, sy); for (let i = 0; i < n && this.parts.length < 420; i++) { const a = this.rng() * 6.28, s = v * (0.35 + this.rng() * 0.8) / this.vh; this.parts.push({ k: 3, u: q.u, v: q.v, vu: Math.cos(a) * s / ASP, vv: Math.sin(a) * s + 0.05, g: -0.10, l: 0.7 + this.rng() * 0.6, L: 1.2, s: (0.006 + this.rng() * 0.010), col: [col[0] * (0.8 + this.rng() * .4), col[1] * (0.8 + this.rng() * .4), col[2] * (0.8 + this.rng() * .6)], star: 1 }); } }
  puff(x, y, n, k) { for (let i = 0; i < n && this.parts.length < 420; i++) { const a = this.rng() * 6.28, r = 30 * k, p = project(x + Math.cos(a) * r, y + Math.sin(a) * r, 4); this.parts.push({ k: 5, u: p.u, v: p.v, vu: Math.cos(a) * 0.05 * k, vv: Math.sin(a) * 0.035 * k + 0.012, g: 0, l: 0.8 + this.rng() * 0.4, L: 1.2, s: 0.022 * k + this.rng() * 0.014, gr: 0.05, col: [1, .97, .92], a: 0.38, x, y, sd: this.rng() * 50 }); } }
  hearts(x, y, n) { const p = this.toScreen(x, y, 40); this.burst(p.x, p.y, n * 3, [1, .55, .65], 120); }
  updParts(dt) {
    for (const p of this.parts) { p.l -= dt; p.vv += (p.g || 0) * dt; p.u += p.vu * dt; p.v += p.vv * dt; p.vu *= 1 - dt * 1.6; p.vv *= 1 - dt * 1.6; if (p.gr) p.s += p.gr * dt; } this.parts = this.parts.filter(p => p.l > 0);
    // 窓の光に舞う ほこりと、焼きたての湯気
    const L = this.L; if (L && this.rng() < 0.09 * L.day + 0.04 && this.parts.length < 300) this.parts.push({ k: 3, u: this.rng(), v: 0.1 + this.rng() * 0.8, vu: 0.006 + this.rng() * 0.012, vv: (this.rng() - .5) * 0.012, l: 5, L: 5, s: 0.0025 + this.rng() * 0.0032, col: L.day > .4 ? [1, .92, .7] : [1, .75, .4], a: 0.42, dust: 1, sd: this.rng() * 6 });
    for (const r of this.breads) if (r.st === 'shelf' && r.age < 26 && this.rng() < 0.05 && r.su) this.parts.push({ k: 5, u: r.su + (this.rng() - .5) * 0.02, v: r.sv + 0.02, vu: (this.rng() - .5) * 0.006, vv: 0.03, l: 2, L: 2, s: 0.012, gr: 0.012, col: [1, 1, 1], a: 0.13, light: 1, sd: this.rng() * 50 });
  }
  /* ---------- 1/60 秒 ---------- */
  step() {
    const dt = 1 / 60, D = this.D; this.frameNo = (this.frameNo || 0) + 1; this.time += dt; this.clock += dt; this.idle += dt; for (const P of this.ptr.values()) P.t += dt;
    D.step(); const ev = D.events; D.events = [];
    for (const e of ev) {
      if (e.type === 'merge' || e.type === 'crumb') this.F.onMerge(e.a, e.b);
      if (e.type === 'tear') { this.snd.tear(); const s = this.toScreen(e.x, e.y, 20); this.burst(s.x, s.y, 16, [1, .85, .95], 220); for (const id of [e.a, e.b]) for (const t of D.tops) if (t.type === 'face' && t.blob === id) t.surprise = 0.9; }
      else if (e.type === 'merge') { this.snd.merge(); const s = this.toScreen(e.x, e.y, 30); this.burst(s.x, s.y, 14, [1, .8, .5], 180); const b = D.byId.get(e.a); if (b) b.happy = 1.6; }
      else if (e.type === 'stick') { this.snd.plop(TKEY.indexOf(e.top.type)); e.top.pop = 1; const b = D.byId.get(e.top.blob); if (b) { b.zv -= 1.6; if (this.rng() < .4) b.happy = 0.8; } }
      else if (e.type === 'crumb') this.snd.tone(520, { to: 780, glide: .05, dur: 0.1, vol: 0.05 });
    }
    this.F.update(D, dt); this.updTops(dt); this.updFaces(dt); this.updOven(dt); this.updBreads(dt); this.updDrops(dt); this.updChick(dt); this.updParts(dt);
    for (const g of D.grabs) { const P = this.ptr.get(g.pid); if (P && P.kind === 'dough') this.snd.stretch(g.pid, g.sp, g.ext || 0, 0); }
    // 放っておくと 生地がひとりでに ぽよんと動く
    this.auto = (this.auto || 4) - dt; if (this.auto <= 0) { this.auto = 2.6 + this.rng() * 3.5; const b = D.blobs[this.rng() * D.blobs.length | 0]; if (b && !b.grabbed && b.n >= CRUMB && !(b.sleep > .5 && this.rng() < .6)) { const a = this.rng() * 6.28; b.q1v += Math.cos(a) * 3.2; b.q2v += Math.sin(a) * 3.2; b.zv += 3; } }
    if (this.saveT > 0) { this.saveT -= dt; if (this.saveT <= 0) this.save(); }
  }
  /* ---------- 時刻と光 ---------- */
  light() {
    const T = 260, p = (this.clock / T) % 1, t = this.time; const seg = (a, b) => sstep(a, b, p); const night = seg(0.62, 0.72) * (1 - seg(0.90, 0.98)), sunset = seg(0.50, 0.60) * (1 - seg(0.62, 0.72)), dawn = seg(0.88, 0.95) + (p < 0.06 ? 1 - seg(0, 0.06) : 0); const day = clamp(1 - night, 0, 1);
    const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp(k, 0, 1))); let wd = [0.92, 0.92, 0.93]; wd = mix3(wd, [1.0, 0.66, 0.46], sunset); wd = mix3(wd, [0.92, 0.76, 0.76], dawn * (1 - night)); wd = mix3(wd, [0.085, 0.12, 0.24], night);
    const fl = 0.90 + 0.07 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 12.7 + 1.3) + 0.04 * Math.sin(t * 3.1), f = (0.62 + 0.55 * night + 0.25 * sunset) * fl * (1 + this.flare * 0.9), l = (night + sunset * 0.35) * 0.92; const wf = [f, f, f], wl = [l, l, l];
    const sh = [wd[0] * 0.86 + l * 0.80 + f * 0.04, wd[1] * 0.84 + l * 0.50 + f * 0.02, wd[2] * 0.84 + l * 0.28]; this.snd.night = night; this.L = { wd, wf, wl, shelf: sh, night, day, t, flare: this.flare }; return this.L;
  }
  /* ---------- 描く ---------- */
  draw() {
    const R = this.R, D = this.D, F = this.F, L = this.light(); R.setField(F); const v = R.view;
    for (const t of D.tops) { if (t.type === 'face' || t.held || t.fly > 0 || t.arc) continue; if (t.blob) R.dec(t.x, t.y - 2, t.r * 1.5, 0.85 * Math.min(1, t.sink + .2)); }
    R.fieldPass(); R.mainPass(L); R.sn = 0; let page = 0; const flush = p => { if (R.sn && p !== page) R.sprites(L, page); page = p; };
    // 陳列棚（奥の段から）
    const order = this.breads.filter(r => r.st === 'shelf').sort((a, b) => b.ty - a.ty || a.tx - b.tx);
    for (const r of order) this.drawBread(r, flush); if (R.sn) R.sprites(L, page);
    for (const r of this.oven) this.drawOven(r, flush); if (R.sn) R.sprites(L, page);
    // 台の上のもの（奥から）
    const S = []; const c = this.chick; S.push({ y: c.y, f: () => this.drawChick() });
    for (const t of D.tops) { if (t.hide) continue; S.push({ y: t.held || t.arc ? -900 : t.y + (t.type === 'face' ? 6 : 0), f: () => t.type === 'face' ? this.drawFace(t) : this.drawTop(t) }); }
    for (const f of this.falls) S.push({ y: f.y, f: () => this.drawFall(f, flush) }); S.sort((a, b) => b.y - a.y); for (const s of S) s.f(); if (R.sn) R.sprites(L, page);
    for (const r of this.breads) if (r.st === 'fly') this.drawBread(r, flush);
    // 光：豆電球のにじみ、炎の照り、粒
    if (L.wl[0] > 0.03) for (let k = 0; k < 2; k++) { const T = [[95, 426], [178, 518]][k]; for (let i = 0; i < 20; i++) { const p = project(-730 + 868 * i / 19 , T[1] - 11, T[0] - 23.5 - (i % 2 ? 4.5 : 0)); if (p.u < v[0] - .02) continue; const tw = 0.75 + 0.25 * Math.sin(this.time * 2 + i * 1.9 + k * 2); R.add(p.u, p.v, 0.045, 0.045, 3, { col: [1, .62, .26], a: 0.34 * L.wl[0] * tw }); } }
    { const p = project(OVEN.x, OVEN.y, 62); R.add(p.u, p.v, 0.30, 0.24, 3, { col: [1, .42, .12], a: (0.10 + 0.16 * this.flare + 0.10 * L.night) * L.wf[0] }); }
    for (const p of this.parts) { const k = p.l / p.L, a = (p.a === undefined ? 0.95 : p.a) * (p.dust ? Math.sin(Math.min(1, k) * Math.PI) * (0.5 + 0.5 * Math.sin(this.time * 2 + p.sd * 5)) : Math.min(1, k * 2)); if (p.k === 3) R.add(p.u, p.v, p.s * 2.4, p.s * 2.4, 3, { col: p.col, a, rot: p.star ? p.l * 2 : 0, p: [p.star ? 0.9 : 0, 0, 0, 0] }); else R.add(p.u, p.v, p.s, p.s, 5, { col: p.col, a, p: [p.sd, p.sd * 1.7, 0, 0], x: p.x || 0, y: p.y || 0, light: p.light || 0 }); }
    for (const P of this.ptr.values()) { const q = this.uv(P.px, P.py), w = 0.5 + 0.5 * Math.sin(this.time * 6); R.add(q.u, q.v, 0.05 + 0.006 * w, 0.05 + 0.006 * w, 6, { col: [1, .95, .8], a: 0.20, p: [0.8, 0, 0, 0] }); }
    if (R.sn) R.sprites(L, page);
  }
  drawTop(t) {
    const R = this.R; let h = 0; if (t.blob) h = this.F.height(t.x, t.y); const z = t.blob ? h + t.r * 0.30 : t.z + t.r * 0.62, p = project(t.x, t.y, z), k = 1.42 * t.r * p.s * (1 + 0.22 * Math.sin((t.pop || 0) * Math.PI) + (t.held ? 0.18 : 0));
    const g = project(t.x, t.y, 0); if (!t.blob) R.add(g.u + 0.004, g.v - 0.002, t.r * 1.25 * g.s, t.r * 0.75 * g.s, 4, { a: 0.42 * clamp(1 - t.z / 130, 0.2, 1), x: t.x, y: t.y, mask: t.held || t.arc || t.fly > 0 ? 0 : 1.2 });
    R.add(p.u, p.v, k, k, 0, { uv: this.topUV(t.vi), flip: t.flip, rot: t.tilt * 0.5 + (t.blob ? 0 : Math.sin(t.rot) * 0.4), sink: t.blob ? 0.34 * t.sink : 0, x: t.x, y: t.y, mask: t.held || t.arc ? 0 : t.blob || t.fly > 0 ? 1 : 1.2 });
  }
  faceAt(u, v, r, o) { this.R.add(u, v, r * 1.25 * (o.sx || 1), r * 1.08 * (o.sy || 1), 2, { a: o.a === undefined ? 1 : o.a, p: [o.bl || 0, o.mo || 0, o.lx || 0, o.ly || 0], x: o.x || 0, y: o.y || 0, light: o.light || 0, mask: o.mask || 0, rot: o.rot || 0 }); }
  drawFace(t) { const h = this.F.height(t.x, t.y); if (h < 2) return; const p = project(t.x, t.y, h), g = t.grow < 1 ? 1 + 0.25 * Math.sin(t.grow * Math.PI) : 1; this.faceAt(p.u, p.v, (t.fr || 20) * p.s * Math.max(0.01, t.grow * g), { sx: t.sx, sy: t.sy, bl: t.bl, mo: t.mo, lx: t.lx, ly: t.ly, x: t.x, y: t.y, mask: 1 }); }
  /* パンの絵を 画像座標 (u,v)=足もと に置く */
  putBread(r, u, v, s, o) {
    const R = this.R, L = r.L, sx = o.sx || 1, sy = o.sy || 1, k = s, cy = v + (-r.bot) * k * sy, cu = u - r.cx * k * sx / ASP; const c = Math.cos(o.rot || 0), sn = Math.sin(o.rot || 0);
    if (o.shade) R.add(cu + 0.006 * o.shade / ASP, cy - 0.008 * o.shade, L * k * sx * 1.03, L * k * sy * 1.0, 7, { uv: R.slotUV(r.slot), rot: o.rot, a: 0.42, mask: o.mask || 0, x: o.x, y: o.y });
    R.add(cu, cy, L * k * sx, L * k * sy, 1, { uv: R.slotUV(r.slot), rot: o.rot, light: o.light, mask: o.mask || 0, x: o.x, y: o.y, a: o.a, p: o.add ? [o.add * 1, o.add * .5, o.add * .15, 0] : null });
    const f = r.face, pf = r.puff || 1, fx = f.x * k * sx, fy = (f.y * Math.SQRT1_2 + f.h * pf * Math.SQRT1_2) * k * sy; this.faceAt(cu + (fx * c - fy * sn) / ASP, cy + (fx * sn + fy * c), f.r * k, { sx, sy, bl: o.bl, mo: o.mo || 0, lx: o.lx || 0, ly: o.ly || 0, light: o.light, mask: o.mask || 0, x: o.x, y: o.y, rot: o.rot, a: o.a }); return { u: cu, v: cy };
  }
  drawBread(r, flush) {
    flush(r.slot >> 6); const p = project(r.cx_, r.cy_, r.cz_), sx = 1 - r.w0 * 0.8, sy = 1 + r.w0, R = this.R, night = this.L.night; let k = r.kk * p.s;
    const bl = r.happy > 0 ? 3 : (r.i * 7 + 3) % 5 === 0 || night > 0.75 ? 1 : r.blink < 0 ? 1 - Math.abs(r.blink + .075) / .075 : 0;
    if (r.st === 'fly') { const t = clamp(r.t / 1.15, 0, 1), a = project(OVEN.x, OVEN.y + 22, 6), e = t * t * (3 - 2 * t), k0 = this.ovenK(r) * a.s, u = lerp(a.u, p.u, e), v = lerp(a.v, p.v, e) + Math.min(0.30, 0.86 - Math.max(a.v, p.v)) * 4 * t * (1 - t) * (1 - 0.35 * t); k = lerp(k0, k, e) * (1 + 0.35 * Math.sin(t * Math.PI)); const q = this.putBread(r, u, v, k, { rot: Math.sin(t * Math.PI * 2) * 0.35, light: 1, bl: 3, add: 0.10 * (1 - t) }); if (this.rng() < 0.8) { const s = this.vh, vv = R.view; this.burst((q.u - vv[0]) / (vv[2] - vv[0]) * this.vw, (vv[3] - q.v) / (vv[3] - vv[1]) * s, 1, [1, .85, .5], 40); } return; }
    const q = this.putBread(r, p.u, p.v, k, { sx, sy, light: 1, shade: 1, bl, lx: Math.sin(this.time * .4 + r.i), ly: 0 }); const s = R.view; r.su = q.u; r.sv = q.v; r.sx = (q.u - s[0]) / (s[2] - s[0]) * this.vw; r.sy = (s[3] - q.v) / (s[3] - s[1]) * this.vh; r.sr = Math.max(r.w * 0.5, 30) * k * this.vh / (s[3] - s[1]);
  }
  ovenK(r) { const n = this.oven.length; return Math.min((n > 1 ? 88 : 128) / r.w, 74 / (r.top - r.bot), 0.9); }
  drawOven(r, flush) {
    flush(r.slot >> 6); const g = project(OVEN.x + r.px, OVEN.y + 22, 2); let k = this.ovenK(r) * g.s;
    if (r.st === 'in') { const t = clamp(r.t / 0.55, 0, 1), a = project(r.x0, r.y0, 0), e = t * t; const st = Math.sin(t * Math.PI); const base = a.v + r.bot * a.s; this.putBread(r, lerp(a.u + r.cx * a.s / ASP, g.u, e), lerp(base, g.v, e) + 0.06 * st, lerp(a.s, k, e), { sx: 1 - 0.18 * st, sy: 1 + 0.25 * st, light: t < .5 ? 0 : 2, x: lerp(r.x0, OVEN.x, e), y: lerp(r.y0, OVEN.y, e), bl: 3, mo: 0 }); return; }
    const w = Math.sin(r.t * 10) * 0.015 * (1 - r.bake); this.putBread(r, g.u, g.v, k, { shade: 0.7, sx: 1 + w, sy: 1 - w, light: 2, mask: 2, bl: r.t < .6 ? 0 : 1, mo: r.bake > .3 ? 0.14 + 0.05 * Math.sin(r.t * 4) : 0, add: 0.03 + 0.03 * Math.sin(this.time * 9) });
  }
  drawFall(f, flush) { flush(f.slot >> 6); const t = f.t / 0.72, z = 900 * (1 - t * t), p = project(f.x, f.y, z), g = project(f.x, f.y, 0); this.R.add(g.u + .004, g.v, 95 * g.s * (0.5 + 0.5 * t), 62 * g.s * (0.5 + .5 * t), 4, { a: 0.55 * t, x: f.x, y: f.y }); this.putBread(f, p.u, p.v + f.bot * p.s, p.s, { sx: 1 - 0.10 * t, sy: 1 + 0.16 * t, light: 0, x: f.x, y: f.y, mo: 0.8 }); }
  drawChick() { const c = this.chick, R = this.R, p = project(c.x, c.y, c.z), g = project(c.x, c.y, 0), a = Math.atan2(Math.sin(c.a), Math.cos(c.a)), d = Math.min(4, Math.round(Math.abs(a) / (Math.PI / 4))), h = 1.5 * 47 * p.s, br = 1 + 0.02 * Math.sin(this.time * 3); R.add(g.u + 0.003, g.v, 40 * g.s, 23 * g.s, 4, { a: 0.5 - c.z * 0.006, x: c.x, y: c.y, mask: 1.2 }); R.add(p.u, p.v + h * 0.51, h / br, h * br, 0, { uv: this.chickUV(d, c.pose), flip: a < 0, col: [1.10, 0.86, 1.0], p: [.02, .012, .02, 0], x: c.x, y: c.y, mask: c.z > 24 ? 1 : 1.2 }); }
  /* ---------- くり返し ---------- */
  frame(ts) {
    requestAnimationFrame(t => this.frame(t)); if (this.manual || this.lost) return; if (!this.last) this.last = ts; let dt = Math.min(0.1, (ts - this.last) / 1000); this.last = ts; this.tickFrame(dt);
  }
  tickFrame(dt) {
    if (!this.L) this.light(); this.acc += dt; let n = 0; const t0 = performance.now(); while (this.acc >= 1 / 60 - 1e-4 && n < 3) { this.step(); this.acc -= 1 / 60; n++; } if (this.acc > 0.05) this.acc = 0; this.simMs = lerp(this.simMs || 5, performance.now() - t0, 0.05);
    this.snd.tick(this.baking ? 1 : 0); if (n || !this.drawn) { this.draw(); this.drawn = true; }   // 120Hz の画面では動きのあった回だけ描く
    // 重いときは解像度を下げて なめらかさを優先
    if (dt > 0.001) { this.ft = lerp(this.ft, dt * 1000, 0.04); this.fN++; }
    if (this.fN > 90 && this.ft > 21 && !this.qLock && this.scaleQ > 0.5) {
      if (this.scaleQ === 1) this.ft0 = this.ft; const nx = this.scaleQ * 0.85;
      if (nx < 0.65 && this.ft > this.ft0 * 0.93) { this.scaleQ = 1; this.qLock = true; } else this.scaleQ = Math.max(0.5, nx);   // 下げても速くならないなら元の画質へ戻す
      this.ft = 16; this.fN = 0; this.resize();
    }
  }
  /* ---------- 並んだパンを覚えておく ---------- */
  save() { try { const q = a => { let s = ''; for (let i = 0; i < a.length; i++) s += String.fromCharCode(a[i]); return btoa(s); }; const list = this.breads.slice(-60).map(r => { if (r.pk) return r.pk; const N = r.G * r.G, b = new Uint8Array(N * 2); for (let o = 0; o < N; o++) { b[o] = clamp(Math.round(r.A[o * 4] / 3 * 255), 0, 255); b[N + o] = clamp(Math.round(Math.sqrt(r.A[o * 4 + 1]) * 4), 0, 255); } const c = new Uint8Array(32 * 32 * 3); for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) for (let k = 0; k < 3; k++) c[(y * 32 + x) * 3 + k] = r.C[((y * 2) * 64 + x * 2) * 4 + k]; r.pk = { L: +r.L.toFixed(2), a: rle(b), c: q(c), t: r.tops.map(t => [Math.round(t.x), Math.round(t.y), Math.round(t.h), +t.q.toFixed(1), t.vi === undefined ? this.uvIdx(t.uv) : t.vi, t.flip ? 1 : 0]), f: [r.face.x, r.face.y, r.face.h, r.face.r].map(v => Math.round(v)), n: r.n }; return r.pk; }); localStorage.setItem('o21.breads', JSON.stringify(list)); } catch (e) { /* 保存できない環境でも遊びは続く */ } }
  uvIdx(uv) { return Math.round(uv[0] * 6) + 6 * Math.round((1 - uv[3]) * 1664 / 192); }
  load() {
    try { const s = localStorage.getItem('o21.breads'); if (!s) return; this.light(); for (const p of JSON.parse(s).slice(-60)) { const G = 64, N = G * G, b = unrle(p.a, N * 2), c = atob(p.c), S = new Float32Array(N), W = new Float32Array(N * 4); for (let o = 0; o < N; o++) { S[o] = b[o] / 255 * 3; const x = (o & 63) >> 1, y = (o >> 6) >> 1, q = (y * 32 + x) * 3; const r = c.charCodeAt(q), g = c.charCodeAt(q + 1), l = c.charCodeAt(q + 2); if (r + g + l > 0) { W[o * 4] = r / 255; W[o * 4 + 1] = g / 255; W[o * 4 + 2] = l / 255; W[o * 4 + 3] = 1; } }
      const r = this.finishRec(G, p.L, S, W); r.tops = p.t.map(t => ({ x: t[0], y: t[1], h: t[2], q: t[3], uv: this.topUV(t[4]), vi: t[4], sink: 0.32, flip: !!t[5] })); r.face = { x: p.f[0], y: p.f[1], h: p.f[2], r: p.f[3] }; r.n = p.n; r.pk = p; r.slot = this.allocSlot(); r.bake = 1; r.puff = 1.24; r.st = 'shelf'; r.t = 0; r.age = 99; r.w0 = 0; r.w1 = 0; r.blink = 2 + this.rng() * 3; r.i = this.breads.length; this.breads.push(r); this.R.capture(r, 1, 1.24, this.L); this.R.freeRec(r); }
      this.layoutShelf(); } catch (e) { try { localStorage.removeItem('o21.breads'); } catch (x) {} }
  }
  state() {
    const D = this.D; let sum = 0; for (const b of D.blobs) sum += b.area; return { time: this.time, particles: D.n, blobs: D.blobs.map(b => ({ id: b.id, n: b.n, x: b.x, y: b.y, R: b.R, area: b.area, want: b.n * A0, elong: b.elong, grabbed: b.grabbed })), areaSum: sum, areaWant: D.n * A0, toppings: D.tops.filter(t => t.type !== 'face').length, stuck: D.tops.filter(t => t.type !== 'face' && t.blob).length, faces: D.tops.filter(t => t.type === 'face').length, oven: this.oven.map(r => r.st), shelf: this.breads.length, baked: this.baked, falls: this.falls.length, stats: D.stats, sound: Object.assign({}, this.snd.mon), night: this.L ? this.L.night : 0, simMs: this.simMs, frameMs: this.ft, scale: this.scaleQ };
  }
}
function unprojectAt(u, T) { const dep = (T.y - CAMY) * CP - (T.z - CAMZ) * SP; return (u * 2 - 1) * TV * ASP * dep; }
function rle(b) { let s = ''; let i = 0; while (i < b.length) { let n = 1; while (i + n < b.length && b[i + n] === b[i] && n < 250) n++; if (b[i] === 0 || n > 3) { s += String.fromCharCode(255, n, b[i]); } else { n = 1; s += b[i] === 255 ? String.fromCharCode(254) : String.fromCharCode(b[i]); } i += n; } return btoa(s); }
function unrle(t, N) { const s = atob(t), o = new Uint8Array(N); let k = 0; for (let i = 0; i < s.length && k < N; i++) { const c = s.charCodeAt(i); if (c === 255) { const n = s.charCodeAt(i + 1), v = s.charCodeAt(i + 2); for (let j = 0; j < n && k < N; j++) o[k++] = v; i += 2; } else o[k++] = c; } return o; }

(function boot() {
  const cv = document.getElementById('c'), im = {}, names = Object.keys(ART); let left = names.length;
  const go = () => { const g = new Game(cv, im); window.__game = { g, state: () => g.state(), manual(on) { g.manual = on; }, run(sec) { for (let i = 0; i < Math.round(sec * 60); i++) g.step(); g.draw(); }, down: (id, x, y) => g.down(id, x, y), move: (id, x, y) => g.move(id, x, y), up: id => g.up(id), screen: (x, y, z) => g.toScreen(x, y, z || 0), setClock(s) { g.clock = s; } }; requestAnimationFrame(t => g.frame(t)); document.body.classList.add('on'); };
  names.forEach(n => { const i = new Image(); i.onload = () => { im[n] = i; if (--left === 0) go(); }; i.src = ART[n]; });
})();
