'use strict';
/* toybox16 共通ランタイム。部屋（部品）は TOYBOX.room({...}) で自分を登録するだけ。
   約束の全文は FRAMEWORK.md。 */
const TOYBOX = (() => {
  const W = 1366, H = 1024, DT = 1 / 60, TAU = Math.PI * 2;
  const BLEED = Object.freeze({ x: -240, y: -60, w: 1846, h: 1144 });
  const THUMB = Object.freeze({ w: 300, h: 210 });
  const HOME = Object.freeze({ x: 72, y: 72, r: 50, zone: 150 });
  const defs = [], errors = [];
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const fail = (where, e) => {
    const m = where + ': ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : e);
    if (errors.length < 50) errors.push(m);
    if (typeof console !== 'undefined') console.error('[toybox] ' + m);
  };

  function room(def) {
    for (const k of ['id', 'slug', 'accent', 'create', 'thumb']) if (!def[k]) throw new Error('room: ' + k + ' がない');
    if (defs.some(d => d.id === def.id)) throw new Error('room: id 重複 ' + def.id);
    defs.push(def);
    defs.sort((a, b) => a.id < b.id ? -1 : 1);
  }

  function mulberry(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------------- 音 ---------------- */
  const audio = { ctx: null, out: null, noise: null };
  function audioUnlock() {
    try {
      if (!audio.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const c = audio.ctx = new AC();
        const comp = c.createDynamicsCompressor();
        comp.threshold.value = -18; comp.ratio.value = 6;
        const m = c.createGain(); m.gain.value = 0.55;
        m.connect(comp); comp.connect(c.destination); audio.out = m;
        const b = audio.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
        const d = b.getChannelData(0), r = mulberry(7);
        for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
      }
      if (audio.ctx.state !== 'running') { const p = audio.ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) { audio.ctx = null; }
  }
  function makeSfx(live, label) {
    let bus = null, voices = 0; const holds = new Set();
    const getBus = () => {
      if (!live || !audio.ctx || audio.ctx.state !== 'running') return null;
      if (!bus) { bus = audio.ctx.createGain(); bus.connect(audio.out); }
      return bus;
    };
    const check = (fn, o, keys) => {
      for (const k of keys) if (o[k] !== undefined && !Number.isFinite(o[k])) { fail(label + ' sfx.' + fn, new Error(k + ' が数値でない: ' + o[k])); return false; }
      return true;
    };
    const env = (g, t, a, dur, vol) => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
    };
    const start = (src, g, t, len) => {
      voices++; src.onended = () => { voices--; try { g.disconnect(); } catch (e) {} };
      src.start(t); src.stop(t + len);
    };
    return {
      tone(o = {}) {
        if (!check('tone', o, ['f', 'to', 'dur', 'vol', 'delay', 'attack'])) return;
        const b = getBus(); if (!b || voices > 28) return;
        const c = audio.ctx, t = c.currentTime + Math.max(0, o.delay || 0);
        const dur = clamp(o.dur || 0.3, 0.02, 6), a = clamp(o.attack || 0.006, 0.002, 2);
        const os = c.createOscillator(), g = c.createGain();
        os.type = o.type || 'sine';
        os.frequency.setValueAtTime(clamp(o.f || 440, 20, 9000), t);
        if (o.to) os.frequency.exponentialRampToValueAtTime(clamp(o.to, 20, 9000), t + a + dur);
        env(g, t, a, dur, clamp(o.vol === undefined ? 0.25 : o.vol, 0, 0.5));
        os.connect(g); g.connect(b); start(os, g, t, a + dur + 0.03);
      },
      noise(o = {}) {
        if (!check('noise', o, ['f', 'to', 'dur', 'vol', 'delay', 'attack', 'q'])) return;
        const b = getBus(); if (!b || voices > 28) return;
        const c = audio.ctx, t = c.currentTime + Math.max(0, o.delay || 0);
        const dur = clamp(o.dur || 0.2, 0.02, 6), a = clamp(o.attack || 0.004, 0.002, 2);
        const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
        s.buffer = audio.noise; s.loop = true;
        fl.type = o.kind || 'bandpass'; fl.Q.value = clamp(o.q || 1, 0.1, 20);
        fl.frequency.setValueAtTime(clamp(o.f || 1000, 30, 12000), t);
        if (o.to) fl.frequency.exponentialRampToValueAtTime(clamp(o.to, 30, 12000), t + a + dur);
        env(g, t, a, dur, clamp(o.vol === undefined ? 0.2 : o.vol, 0, 0.5));
        s.connect(fl); fl.connect(g); g.connect(b); start(s, g, t, a + dur + 0.03);
      },
      hold(o = {}) {
        const st = { f: o.f || 440, vol: o.vol || 0 }; let n = null, dead = false;
        const make = () => {
          const b = getBus(); if (!b || n || dead) return;
          const c = audio.ctx, g = c.createGain(); g.gain.value = 0.0001;
          let src, fr;
          if (o.type === 'noise') {
            src = c.createBufferSource(); src.buffer = audio.noise; src.loop = true;
            const fl = c.createBiquadFilter(); fl.type = o.kind || 'bandpass'; fl.Q.value = clamp(o.q || 1, 0.1, 20);
            src.connect(fl); fl.connect(g); fr = fl.frequency;
          } else { src = c.createOscillator(); src.type = o.type || 'sine'; src.connect(g); fr = src.frequency; }
          fr.value = clamp(st.f, 20, 12000); g.connect(b); src.start(); n = { src, g, fr };
        };
        const h = {
          set(p = {}) {
            if (dead || !check('hold.set', p, ['f', 'vol'])) return;
            if (p.f !== undefined) st.f = p.f;
            if (p.vol !== undefined) st.vol = p.vol;
            if (!n && st.vol > 0.0005) make();
            if (n) {
              const t = audio.ctx.currentTime;
              n.fr.setTargetAtTime(clamp(st.f, 20, 12000), t, 0.03);
              n.g.gain.setTargetAtTime(clamp(st.vol, 0, 0.4), t, 0.05);
            }
          },
          stop() {
            if (dead) return; dead = true; holds.delete(h);
            if (n) { try { const t = audio.ctx.currentTime; n.g.gain.setTargetAtTime(0, t, 0.05); n.src.stop(t + 0.4); } catch (e) {} }
          },
        };
        holds.add(h); h.set(st); return h;
      },
      kill() {
        for (const h of [...holds]) h.stop();
        if (bus) { const b = bus; try { b.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.12); } catch (e) {} setTimeout(() => { try { b.disconnect(); } catch (e) {} }, 900); bus = null; }
        live = false;
      },
    };
  }

  /* ---------------- 共通の住人「ころん」 ---------------- */
  function buddy(g, o = {}) {
    const s = o.s || 1, joy = clamp(o.joy || 0, 0, 1);
    const lx = clamp(o.lookX || 0, -1, 1), ly = clamp(o.lookY || 0, -1, 1);
    g.save();
    g.translate(o.x || 0, o.y || 0); g.rotate(o.tilt || 0); g.scale(s, s * (1 + joy * 0.04));
    g.fillStyle = '#e98b4a';
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 15, -3, 12, 6, 0, 0, TAU); g.fill(); }
    const wing = 1.15 - joy * 1.75;
    for (const d of [-1, 1]) {
      g.save(); g.translate(d * 38, -50); g.scale(d, 1); g.rotate(wing);
      g.fillStyle = '#f0ad3e'; g.beginPath(); g.ellipse(14, 4, 21, 12, 0.25, 0, TAU); g.fill(); g.restore();
    }
    const body = g.createRadialGradient(-16, -74, 6, 0, -48, 66);
    body.addColorStop(0, '#fff3c4'); body.addColorStop(0.45, '#ffd766'); body.addColorStop(1, '#eda63a');
    g.fillStyle = body; g.beginPath();
    g.moveTo(0, -106); g.bezierCurveTo(34, -106, 46, -66, 46, -44); g.bezierCurveTo(46, -14, 26, -2, 0, -2);
    g.bezierCurveTo(-26, -2, -46, -14, -46, -44); g.bezierCurveTo(-46, -66, -34, -106, 0, -106); g.fill();
    g.fillStyle = 'rgba(255,250,228,.75)'; g.beginPath(); g.ellipse(0, -27, 27, 21, 0, 0, TAU); g.fill();
    g.fillStyle = '#6fbf73';
    g.save(); g.translate(0, -103); g.rotate(-0.5 + lx * 0.12); g.beginPath(); g.ellipse(0, -11, 6, 13, 0, 0, TAU); g.fill();
    g.rotate(1.05); g.beginPath(); g.ellipse(0, -9, 5, 11, 0, 0, TAU); g.fill(); g.restore();
    const ex = lx * 5, ey = ly * 4;
    g.fillStyle = 'rgba(244,120,96,.42)';
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 28 + ex * 0.5, -58 + ey * 0.5, 8, 5.5, 0, 0, TAU); g.fill(); }
    g.fillStyle = g.strokeStyle = '#4a3226'; g.lineWidth = 3.4; g.lineCap = 'round';
    for (const d of [-1, 1]) {
      const x = d * 16 + ex, y = -70 + ey;
      if (o.blink) { g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.stroke(); }
      else if (joy > 0.6) { g.beginPath(); g.arc(x, y + 3, 6, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { g.beginPath(); g.ellipse(x, y, 4.6, 5.8, 0, 0, TAU); g.fill(); g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.4, y - 2, 1.7, 0, TAU); g.fill(); g.restore(); }
    }
    g.fillStyle = '#ee8440'; g.beginPath(); g.moveTo(-8 + ex, -60 + ey); g.quadraticCurveTo(ex, -66 + ey, 8 + ex, -60 + ey);
    g.quadraticCurveTo(ex, -50 + ey + joy * 3, -8 + ex, -60 + ey); g.fill();
    g.restore();
  }

  /* ---------------- 部屋インスタンス ---------------- */
  // mode: 'live'（本番） / 'test'（検査。音なし・手動コマ送り）
  function makeRoom(def, seed, mode, res) {
    const label = 'room-' + def.id, layers = [], rnd = mulberry(seed);
    const r = { def, sparks: 0, dead: false, steps: 0, onSpark: null, ptr: null, drawing: false };
    const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); layers.push(c); return c; };
    const sfx = makeSfx(mode === 'live', label);
    const rand = () => { if (r.drawing) fail(label, new Error('draw() の中で api.rand は禁止')); return rnd(); };
    const api = Object.freeze({
      W, H, BLEED, DT, TAU, clamp, lerp, smooth, sfx, buddy,
      rand, range: (a, b) => a + (b - a) * rand(), pick: a => a[Math.floor(rand() * a.length)],
      canvas: mk,
      layer(w, h, paint, scale) {
        const k = scale || Math.min(res, 1.5), c = mk(w * k, h * k), g = c.getContext('2d');
        g.scale(k, k); if (paint) paint(g); return c;
      },
      spark(x, y) { r.sparks++; if (r.onSpark) r.onSpark(Number.isFinite(x) ? x : W / 2, Number.isFinite(y) ? y : H / 2); },
    });
    const guard = (name, fn) => { if (r.dead) return undefined; try { return fn(); } catch (e) { r.dead = true; fail(label + '.' + name, e); return undefined; } };
    let inst = null;
    guard('create', () => { inst = def.create(api); for (const k of ['update', 'draw', 'down', 'move', 'up', 'hint', 'state']) if (typeof inst[k] !== 'function') throw new Error(k + '() がない'); });
    r.feed = (k, x, y, cancelled) => {
      let p = r.ptr;
      if (k === 'down') { p = r.ptr = { x, y, px: x, py: y, sx: x, sy: y, vx: 0, vy: 0, cancelled: false, _x: x, _y: y }; guard('down', () => inst.down(p)); }
      else if (p) {
        p.px = p.x; p.py = p.y; p.x = x; p.y = y;
        if (k === 'move') guard('move', () => inst.move(p));
        else { p.cancelled = !!cancelled; r.ptr = null; guard('up', () => inst.up(p)); }
      }
    };
    // 速度はコマ単位で推定: 事前に最新位置を渡す
    r.velocity = (x, y, dt) => { const p = r.ptr; if (!p) return; dt = Math.max(dt, 1 / 240); p.vx = lerp(p.vx, (x - p._x) / dt, 0.6); p.vy = lerp(p.vy, (y - p._y) / dt, 0.6); p._x = x; p._y = y; };
    r.step = () => { r.steps++; guard('update', () => inst.update(DT)); };
    r.draw = (g, view) => { r.drawing = true; g.save(); guard('draw', () => inst.draw(g, view)); g.restore(); r.drawing = false; };
    r.hint = () => guard('hint', () => inst.hint());
    r.state = () => guard('state', () => inst.state());
    r.kill = () => { r.dead = true; try { if (inst && inst.dispose) inst.dispose(); } catch (e) { fail(label + '.dispose', e); } sfx.kill(); for (const c of layers) c.width = c.height = 0; layers.length = 0; };
    r.layerPixels = () => layers.reduce((s, c) => s + c.width * c.height, 0);
    return r;
  }

  const hintValid = h => h && Array.isArray(h.path) && h.path.length > 0 && h.path.every(q => Number.isFinite(q[0]) && Number.isFinite(q[1]));
  function along(path, t) {
    if (path.length < 2) return path[0];
    const seg = []; let L = 0;
    for (let i = 1; i < path.length; i++) { const d = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); seg.push(d); L += d; }
    let d = clamp(t, 0, 1) * L;
    for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const u = seg[i] ? clamp(d / seg[i], 0, 1) : 1; return [lerp(path[i][0], path[i + 1][0], u), lerp(path[i][1], path[i + 1][1], u)]; } d -= seg[i]; }
    return path[path.length - 1];
  }
  const hintMs = h => h.ms || (h.path.length > 1 ? 800 : 120);

  /* ================= 外枠（おもちゃ箱）================= */
  let cv, g, view = { x: 0, y: 0, w: W, h: H }, S = 1, quality = 1, baseRes = 1;
  let scene = 'hub', cur = null, curIdx = -1, tr = 0, clock = 0;
  const lit = new Set(), stars = [], confetti = [];
  let queue = [], pid = null, pidMoved = 0, homePress = 0;
  let idle = 0, ghost = null, touched = false;
  const hub = { bounce: [], ptr: null, bud: { i: 5, from: 5, t: 1, wait: 2 }, party: 0, over: -1, layer: null, thumbs: [], next: 0 };
  let hubSfx = null, hubRand = mulberry(1);
  const CW = 315, CH = 232, GX = (W - CW * 4) / 2, GY = (H - CH * 4) / 2 + 10;
  const cell = i => ({ x: GX + (i % 4) * CW + 12, y: GY + Math.floor(i / 4) * CH + 13, w: CW - 24, h: 204 });
  const cellAt = (x, y) => { const c = Math.floor((x - GX) / CW), r = Math.floor((y - GY) / CH); const i = r * 4 + c; return c >= 0 && c < 4 && r >= 0 && r < 4 && i < defs.length ? i : -1; };
  const SCALE = [0, 2, 4, 7, 9], note = i => 261.63 * Math.pow(2, (SCALE[i % 5] + 12 * Math.floor(i / 5)) / 12);
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }

  function resize() {
    const w = Math.max(200, window.innerWidth), h = Math.max(150, window.innerHeight);
    baseRes = Math.min(window.devicePixelRatio || 1, 2);
    const q = baseRes * quality;
    cv.width = Math.round(w * q); cv.height = Math.round(h * q);
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    S = Math.min(cv.width / W, cv.height / H);
    view = { x: (W - cv.width / S) / 2, y: (H - cv.height / S) / 2, w: cv.width / S, h: cv.height / S };
    if (hub.layerK !== Math.min(S / quality, 1.5)) hub.layer = null;
  }
  const toStage = (cx, cy) => { const k = cv.width / window.innerWidth; return [cx * k / S + view.x, cy * k / S + view.y]; };
  const toScreen = (x, y) => { const k = cv.width / window.innerWidth; return [(x - view.x) * S / k, (y - view.y) * S / k]; };

  function enter(i) {
    if (scene !== 'hub' || i < 0 || i >= defs.length) return;
    curIdx = i; cur = makeRoom(defs[i], (Date.now() ^ (i * 7919)) >>> 0, 'live', S / quality);
    cur.onSpark = (x, y) => { lit.add(defs[i].id); if (stars.length < 60) for (let k = 0; k < 14; k++) stars.push({ x, y, vx: (hubRand() - .5) * 560, vy: -hubRand() * 520 - 60, t: 0, d: hubRand() * .25, h: hubRand() }); };
    scene = 'enter'; tr = 0; idle = 0; ghost = null; touched = false;
    if (hubSfx) hubSfx.tone({ f: note(i), to: note(i) * 2, dur: .5, type: 'triangle', vol: .16 });
  }
  function leave() {
    if (scene !== 'room') return;
    if (cur && cur.ptr) cur.feed('up', cur.ptr.x, cur.ptr.y, true);
    scene = 'exit'; tr = 1; ghost = null; idle = 0;
    if (hubSfx) hubSfx.tone({ f: note(curIdx) * 2, to: note(curIdx), dur: .4, type: 'triangle', vol: .12 });
    if (lit.size === defs.length && defs.length > 1) hub.party = 14;
  }

  function hubFeed(k, x, y) {
    if (k === 'down') { hub.ptr = { x, y, sx: x, sy: y, far: 0 }; hub.over = -1; }
    const p = hub.ptr; if (!p) return;
    p.x = x; p.y = y; p.far = Math.max(p.far, Math.hypot(x - p.sx, y - p.sy));
    const i = cellAt(x, y);
    if (k !== 'up' && i !== hub.over) { hub.over = i; if (i >= 0) { hub.bounce[i] = 1; if (hubSfx) hubSfx.tone({ f: note(i), dur: .35, type: 'triangle', vol: .14 }); } }
    if (k === 'up') { const a = cellAt(p.sx, p.sy); hub.ptr = null; hub.over = -1; if (i >= 0 && a === i && p.far < 90) enter(i); }
  }

  function flush(dt) {
    const q = queue; queue = [];
    if (scene === 'room' && cur && cur.ptr) { let l = cur.ptr; for (const e of q) if (e.k !== 'down') l = e; cur.velocity(l.x, l.y, dt); }
    for (const e of q) {
      if (e.k === 'down') {
        idle = 0; ghost = null; touched = true;
        if (scene === 'room' && Math.hypot(e.x - HOME.x - view.x, e.y - HOME.y - Math.min(0, view.y)) < HOME.r * 1.35) { homePress = 1; continue; }
      }
      if (homePress) {
        if (e.k === 'up') { homePress = 0; if (!e.c && Math.hypot(e.x - HOME.x - view.x, e.y - HOME.y - Math.min(0, view.y)) < HOME.r * 2) leave(); }
        continue;
      }
      if (scene === 'hub') hubFeed(e.k, e.x, e.y); else if (scene === 'room') cur.feed(e.k, e.x, e.y, e.c);
    }
  }

  function step() {
    clock += DT;
    if (scene === 'enter') { tr += DT / .55; if (tr >= 1) { tr = 1; scene = 'room'; } }
    if (scene === 'exit') { tr -= DT / .5; if (tr <= 0) { tr = 0; cur.kill(); cur = null; scene = 'hub'; hub.bounce[curIdx] = 1; } }
    if (cur && scene !== 'exit') { cur.step(); if (cur.dead) { cur.kill(); cur = null; scene = 'hub'; tr = 0; } }
    for (let i = 0; i < defs.length; i++) hub.bounce[i] = Math.max(0, (hub.bounce[i] || 0) - DT * 1.8);
    if (scene === 'hub') {
      const b = hub.bud;
      if (b.t < 1) { b.t = Math.min(1, b.t + DT / .7); if (b.t === 1) { hub.bounce[b.i] = Math.max(hub.bounce[b.i] || 0, .7); b.wait = 2.5 + hubRand() * 2.5; } }
      else if ((b.wait -= DT) <= 0 && defs.length > 1) {
        const un = defs.map((d, i) => i).filter(i => i !== b.i && !lit.has(defs[i].id)), all = defs.map((d, i) => i).filter(i => i !== b.i), a = un.length ? un : all;
        b.from = b.i; b.i = a[Math.floor(hubRand() * a.length)]; b.t = 0;
      }
      if (hub.party > 0) {
        hub.party -= DT;
        if (confetti.length < 160 && hubRand() < .5) confetti.push({ x: view.x + hubRand() * view.w, y: view.y - 20, v: 90 + hubRand() * 130, a: hubRand() * 6, h: Math.floor(hubRand() * 6), t: 0 });
        const n = Math.floor(hub.party * 5); if (n !== hub.pn) { hub.pn = n; const i = (70 - n) % 16; hub.bounce[(i + 16) % 16] = 1; if (hubSfx) hubSfx.tone({ f: note(((i + 16) % 16) % 10), dur: .3, type: 'triangle', vol: .1 }); }
      }
    }
    for (let i = confetti.length - 1; i >= 0; i--) { const c = confetti[i]; c.t += DT; c.y += c.v * DT; c.x += Math.sin(c.t * 3 + c.a) * 60 * DT; if (c.y > view.y + view.h + 30) confetti.splice(i, 1); }
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i]; s.t += DT; const hx = HOME.x + view.x, hy = HOME.y;
      if (s.t < .55 + s.d) { s.x += s.vx * DT; s.y += s.vy * DT; s.vx *= .96; s.vy = s.vy * .96 + 9; }
      else { const u = clamp((s.t - .55 - s.d) / .6, 0, 1); s.x = lerp(s.x, hx, u * .25); s.y = lerp(s.y, hy, u * .25); if (u >= 1) stars.splice(i, 1); }
    }
    // 放置が続いたら「ゆびのお手本」を見せる
    if (scene === 'hub' || scene === 'room') {
      idle += DT;
      if (ghost) { ghost.t += DT; if (ghost.t > ghost.dur + 1.1) { ghost = null; idle = 0; } }
      else if (idle > (scene === 'hub' ? 6 : touched ? 9 : 2.2) && !(cur && cur.ptr)) {
        let h = null;
        if (scene === 'room') h = cur.hint(); else { const c = cell(hub.bud.i); h = { path: [[c.x + c.w / 2, c.y + c.h / 2 + 20]] }; }
        if (hintValid(h)) ghost = { h, t: 0, dur: Math.max(.5, hintMs(h) / 1000 * 1.5) }; else idle = 0;
      }
    }
  }

  const CONF = ['#ff7b6b', '#ffd05a', '#6ecb8b', '#62b6f0', '#b48cf0', '#ff9ec7'];
  function paintHubLayer() {
    const k = hub.layerK = Math.min(S / quality, 1.5), c = document.createElement('canvas'); c.width = Math.ceil(BLEED.w * k); c.height = Math.ceil(BLEED.h * k);
    const q = c.getContext('2d'); q.scale(k, k); q.translate(-BLEED.x, -BLEED.y);
    const wd = q.createLinearGradient(0, 0, 0, H); wd.addColorStop(0, '#d9a469'); wd.addColorStop(1, '#b67a45');
    q.fillStyle = wd; q.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
    const r = mulberry(33);
    for (let i = 0; i < 150; i++) { const y = BLEED.y + r() * BLEED.h, a = r() * 6; q.strokeStyle = r() < .5 ? 'rgba(120,70,30,.10)' : 'rgba(255,225,170,.12)'; q.lineWidth = 1 + r() * 3; q.beginPath(); for (let x = BLEED.x; x <= BLEED.x + BLEED.w; x += 60) q.lineTo(x, y + Math.sin(x * .004 + a) * 9); q.stroke(); }
    // 箱のふち: ぬり分けた木のわくと、しんちゅうの角金具
    const X0 = 8, Y0 = 6, X1 = W - 8, Y1 = H - 6, ring = (o, r, col) => { rr(q, X0 + o, Y0 + o, X1 - X0 - o * 2, Y1 - Y0 - o * 2, r); q.fillStyle = col; q.fill(); };
    const out = q.createLinearGradient(0, 0, 0, H); out.addColorStop(0, '#8a5530'); out.addColorStop(1, '#5e371c');
    q.fillStyle = out; q.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
    for (let i = 0; i < 90; i++) { const y = BLEED.y + r() * BLEED.h, a = r() * 6; q.strokeStyle = r() < .5 ? 'rgba(50,24,8,.16)' : 'rgba(255,214,160,.08)'; q.lineWidth = 1 + r() * 3; q.beginPath(); for (let x = BLEED.x; x <= BLEED.x + BLEED.w; x += 60) q.lineTo(x, y + Math.sin(x * .005 + a) * 8); q.stroke(); }
    for (let i = 5; i > 0; i--) { rr(q, X0 - i * 5, Y0 - i * 2 + 6, X1 - X0 + i * 10, Y1 - Y0 + i * 6, 56 + i * 4); q.fillStyle = 'rgba(40,18,4,.10)'; q.fill(); }
    const rim = q.createLinearGradient(0, 0, W * .4, H); rim.addColorStop(0, '#ff9c86'); rim.addColorStop(.5, '#ee6f5e'); rim.addColorStop(1, '#cf5147');
    ring(0, 52, rim); ring(4, 49, 'rgba(255,255,255,.28)'); ring(7, 47, rim); ring(22, 38, '#a63d36'); ring(25, 36, wd);
    q.save(); rr(q, X0 + 25, Y0 + 25, X1 - X0 - 50, Y1 - Y0 - 50, 36); q.clip();
    for (let i = 0; i < 130; i++) { const y = r() * H, a = r() * 6; q.strokeStyle = r() < .5 ? 'rgba(120,70,30,.10)' : 'rgba(255,225,170,.13)'; q.lineWidth = 1 + r() * 3; q.beginPath(); for (let x = 0; x <= W; x += 60) q.lineTo(x, y + Math.sin(x * .004 + a) * 9); q.stroke(); }
    const sh = q.createLinearGradient(0, Y0 + 25, 0, Y0 + 75); sh.addColorStop(0, 'rgba(70,32,10,.38)'); sh.addColorStop(1, 'rgba(70,32,10,0)'); q.fillStyle = sh; q.fillRect(0, 0, W, 100);
    const sl = q.createLinearGradient(X0 + 25, 0, X0 + 62, 0); sl.addColorStop(0, 'rgba(70,32,10,.32)'); sl.addColorStop(1, 'rgba(70,32,10,0)'); q.fillStyle = sl; q.fillRect(0, 0, 80, H); q.restore();
    for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      q.save(); q.translate(sx ? X1 : X0, sy ? Y1 : Y0); q.scale(sx ? -1 : 1, sy ? -1 : 1);
      const br = q.createLinearGradient(sx ? 90 : 0, sy ? 90 : 0, sx ? 0 : 90, sy ? 0 : 90); br.addColorStop(0, '#ffe9a6'); br.addColorStop(.5, '#e9b94c'); br.addColorStop(1, '#b98326');
      q.fillStyle = br; q.beginPath(); q.moveTo(52, -3); q.lineTo(96, -3); q.quadraticCurveTo(104, 12, 96, 26); q.lineTo(56, 26); q.quadraticCurveTo(26, 28, 26, 56); q.lineTo(26, 96); q.quadraticCurveTo(12, 104, -3, 96); q.lineTo(-3, 52); q.quadraticCurveTo(-3, -3, 52, -3); q.fill();
      for (const [cx, cy] of [[82, 11], [11, 82], [22, 22]]) { q.fillStyle = 'rgba(120,76,16,.55)'; q.beginPath(); q.arc(cx, cy, 6, 0, TAU); q.fill(); q.fillStyle = '#fff2c2'; q.beginPath(); q.arc(cx - (sx ? -1.5 : 1.5), cy - (sy ? -1.5 : 1.5), 3, 0, TAU); q.fill(); }
      q.restore();
    }
    for (let i = 0; i < 16; i++) {
      const b = cell(i);
      rr(q, b.x - 9, b.y - 9, b.w + 18, b.h + 18, 32); q.fillStyle = 'rgba(94,52,22,.38)'; q.fill();
      rr(q, b.x - 5, b.y - 3, b.w + 14, b.h + 14, 30); q.fillStyle = 'rgba(255,232,190,.5)'; q.fill();
      rr(q, b.x - 6, b.y - 6, b.w + 12, b.h + 12, 28); q.fillStyle = '#7d4a26'; q.fill();
    }
    hub.layer = c;
  }
  function drawHub() {
    if (!hub.layer) paintHubLayer();
    g.drawImage(hub.layer, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
    const tk = Math.min(S / quality, 1.5);
    for (let n = 0; n < Math.min(4, defs.length); n++) { const i = hub.next++ % defs.length; drawThumb(i, tk); }
    for (let i = 0; i < defs.length; i++) {
      if (scene !== 'hub' && i === curIdx && tr > .02) continue;
      if (!hub.thumbs[i]) drawThumb(i, tk);
      const c = cell(i), b = hub.bounce[i] || 0, k = 1 + Math.sin(b * Math.PI * 3) * .06 * b;
      g.save(); g.translate(c.x + c.w / 2, c.y + c.h / 2); g.scale(k, 2 - k); g.translate(-c.w / 2, -c.h / 2);
      rr(g, 0, 0, c.w, c.h, 24); g.save(); g.clip(); g.drawImage(hub.thumbs[i], 0, 0, c.w, c.h); g.restore();
      g.lineWidth = 7; g.strokeStyle = defs[i].accent; g.stroke();
      g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.45)'; rr(g, 5, 5, c.w - 10, c.h - 10, 20); g.stroke(); g.restore();
      const on = lit.has(defs[i].id), lx = c.x + c.w / 2, ly = c.y - 7, pu = on ? .75 + .25 * Math.sin(clock * 3 + i) : 0;
      if (on) { const gl = g.createRadialGradient(lx, ly, 2, lx, ly, 34); gl.addColorStop(0, `rgba(255,232,130,${.9 * pu})`); gl.addColorStop(1, 'rgba(255,220,110,0)'); g.fillStyle = gl; g.fillRect(lx - 34, ly - 34, 68, 68); }
      g.fillStyle = on ? '#ffe98a' : '#94643c'; g.beginPath(); g.arc(lx, ly, 10, 0, TAU); g.fill();
      g.fillStyle = on ? '#fffbe0' : 'rgba(255,240,210,.35)'; g.beginPath(); g.arc(lx - 3, ly - 3, 3.4, 0, TAU); g.fill();
    }
    const b = hub.bud; if (b.i < defs.length) {
      const A = cell(b.from), B = cell(b.i), u = smooth(b.t), x = lerp(A.x + 48, B.x + 48, u), y = lerp(A.y + 6, B.y + 6, u) - Math.sin(u * Math.PI) * 120;
      const lk = hub.ptr ? [clamp((hub.ptr.x - x) / 200, -1, 1), clamp((hub.ptr.y - y) / 200, -1, 1)] : [Math.sin(clock * .8) * .7, .5];
      buddy(g, { x, y: y + Math.abs(Math.sin(clock * (hub.party > 0 ? 9 : 2.2))) * (hub.party > 0 ? -14 : -2.5), s: .62, lookX: lk[0], lookY: lk[1], joy: b.t < 1 || hub.party > 0 ? 1 : 0, blink: clock % 3.4 < .13 });
    }
    for (const c of confetti) { g.save(); g.translate(c.x, c.y); g.rotate(c.a + c.t * 3); g.scale(1, Math.cos(c.t * 5 + c.a)); g.fillStyle = CONF[c.h]; g.fillRect(-9, -6, 18, 12); g.restore(); }
  }
  function drawThumb(i, k) {
    let c = hub.thumbs[i]; const w = Math.ceil(THUMB.w * k), h = Math.ceil(THUMB.h * k);
    if (!c) c = hub.thumbs[i] = document.createElement('canvas');
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const q = c.getContext('2d'); q.setTransform(k, 0, 0, k, 0, 0);
    q.save(); q.fillStyle = defs[i].accent; q.fillRect(0, 0, THUMB.w, THUMB.h);
    try { defs[i].thumb(q, clock + i * 1.7); } catch (e) { fail('room-' + defs[i].id + '.thumb', e); }
    q.restore();
  }
  function star(x, y, r, a, col) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5, d = i % 2 ? r * .48 : r; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); g.fill(); }
  function drawHome() {
    const x = HOME.x + view.x, y = HOME.y + Math.min(0, view.y), r = HOME.r * (homePress ? .9 : 1);
    g.save(); g.translate(x, y); g.globalAlpha = scene === 'room' ? 1 : tr * tr;
    g.fillStyle = 'rgba(70,40,20,.22)'; g.beginPath(); g.arc(0, 5, r, 0, TAU); g.fill();
    g.fillStyle = '#fff6e2'; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.scale(r / 50, r / 50);
    g.fillStyle = '#c98a4e'; rr(g, -28, -20, 56, 42, 8); g.fill();
    const col = ['#ff8f7a', '#ffd05a', '#6ecb8b', '#62b6f0'];
    for (let i = 0; i < 4; i++) { g.fillStyle = col[i]; rr(g, -23 + (i % 2) * 24, -15 + (i >> 1) * 17, 22, 15, 4); g.fill(); }
    if (lit.has(defs[curIdx] && defs[curIdx].id)) star(27, -25, 14 + Math.sin(clock * 4) * 1.5, clock * .6, '#ffd23f');
    g.restore();
  }
  function drawGhost() {
    if (!ghost) return;
    const { h, t, dur } = ghost, a = clamp(t / .3, 0, 1) * clamp((dur + 1.1 - t) / .4, 0, 1), u = clamp((t - .4) / dur, 0, 1);
    const p = along(h.path, h.path.length > 1 ? smooth(u) : 0), press = t > .4 && t < .4 + dur ? 1 : 0;
    g.save(); g.globalAlpha = a * .92; g.translate(p[0], p[1]);
    if (press) { const w = h.path.length > 1 ? .5 : (u * 1.0); g.strokeStyle = `rgba(255,255,255,${1 - w * .8})`; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 22 + w * 46, 0, TAU); g.stroke(); }
    const lift = press ? 0 : -10; g.translate(-lift, -lift); g.rotate(-.42);
    g.lineJoin = 'round'; g.beginPath();
    g.moveTo(-13, 8); g.arc(0, 8, 13, Math.PI, 0); g.lineTo(13, 52); g.quadraticCurveTo(48, 50, 50, 74); g.lineTo(46, 108); g.quadraticCurveTo(40, 126, 18, 126); g.lineTo(-4, 126); g.quadraticCurveTo(-20, 122, -34, 88); g.quadraticCurveTo(-34, 72, -13, 82); g.closePath();
    g.strokeStyle = 'rgba(74,60,90,.55)'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#fffdf7'; g.fill();
    g.restore();
  }
  function render() {
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#5c371d'; g.fillRect(0, 0, cv.width, cv.height);
    g.setTransform(S, 0, 0, S, -view.x * S, -view.y * S);
    if (scene !== 'room') drawHub();
    if (cur) {
      if (scene === 'room') { g.save(); g.beginPath(); g.rect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.clip(); cur.draw(g, view); g.restore(); }
      else {
        const e = smooth(tr), c = cell(curIdx), R = { x: lerp(c.x, view.x, e), y: lerp(c.y, view.y, e), w: lerp(c.w, view.w, e), h: lerp(c.h, view.h, e) }, k = Math.max(R.w / view.w, R.h / view.h);
        g.save(); rr(g, R.x, R.y, R.w, R.h, 24 * (1 - e) + .01); g.clip();
        g.save(); g.translate(R.x + R.w / 2, R.y + R.h / 2); g.scale(k, k); g.translate(-view.x - view.w / 2, -view.y - view.h / 2); cur.draw(g, view); g.restore();
        if (hub.thumbs[curIdx] && e < .6) { g.globalAlpha = 1 - e / .6; g.drawImage(hub.thumbs[curIdx], R.x, R.y, R.w, R.h); }
        g.restore();
      }
      if (cur) drawHome();
    }
    for (const s of stars) star(s.x, s.y, 13, s.t * 5 + s.h * 6, s.h < .5 ? '#ffd23f' : '#fff2a8');
    drawGhost();
  }

  function boot() {
    cv = document.getElementById('stage'); g = cv.getContext('2d', { alpha: false });
    hubRand = mulberry(Date.now() >>> 0); hubSfx = makeSfx(true, 'hub'); hub.bud.i = hub.bud.from = Math.floor(hubRand() * Math.min(12, defs.length));
    resize(); window.addEventListener('resize', resize);
    const push = (k, e, c) => { const [x, y] = toStage(e.clientX, e.clientY); queue.push({ k, x, y, c: !!c }); };
    cv.addEventListener('pointerdown', e => {
      e.preventDefault(); audioUnlock();
      if (pid !== null && pid !== e.pointerId) { // 手のひらが置きっぱなしなら新しい指に交代
        if (performance.now() - pidMoved < 500) return;
        const l = queue.length ? queue[queue.length - 1] : (cur && cur.ptr) || hub.ptr; queue.push({ k: 'up', x: l ? l.x : 0, y: l ? l.y : 0, c: true });
      }
      pid = e.pointerId; pidMoved = performance.now(); push('down', e);
    });
    window.addEventListener('pointermove', e => { if (e.pointerId === pid) { pidMoved = performance.now(); push('move', e); } });
    const end = c => e => { audioUnlock(); if (e.pointerId === pid) { pid = null; push('up', e, c); } };
    window.addEventListener('pointerup', end(false)); window.addEventListener('pointercancel', end(true));
    for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); if (n === 'touchend') audioUnlock(); }, { passive: false });
    document.addEventListener('visibilitychange', () => { if (audio.ctx) { if (document.hidden) audio.ctx.suspend(); else audio.ctx.resume(); } last = 0; });
    let last = 0, acc = 0, slow = 0, frames = 0, lastErr = 0, qKey = 'hub'; const qs = {}, qOf = k => qs[k] || (qs[k] = { q: 1, before: 0 });
    const frame = ts => {
      requestAnimationFrame(frame);
      const dt = last ? Math.min(.1, (ts - last) / 1000) : DT; last = ts; acc += dt;
      try {
        flush(dt); let n = 0; while (acc >= DT - 1e-5 && n < 5) { step(); acc -= DT; n++; } if (n === 5) acc = 0;
        render();
      } catch (e) { if (ts - lastErr > 1000) { lastErr = ts; fail('shell', e); } }
      stats.frames++; frames++; slow += dt;
      // 画質は場所ごとに自動調整。下げても速くならなければ（低電力モードの30コマ固定など）元へ戻して以後さわらない
      const key = scene === 'room' ? defs[curIdx].id : 'hub'; if (key !== qKey && scene !== 'enter' && scene !== 'exit') { qKey = key; frames = 0; slow = 0; const q = qOf(key).q; if (q !== quality) { quality = q; resize(); } }
      if (frames >= 90) {
        const avg = slow / frames, m = qOf(qKey); stats.avg = avg; frames = 0; slow = 0;
        if (m.before && avg > m.before * .92) { m.q = m.prev; m.before = 0; m.fixed = true; quality = m.q; resize(); }
        else if (!m.fixed && avg > .024 && m.q > .5) { m.before = avg; m.prev = m.q; m.q = quality = Math.max(.5, m.q * .8); resize(); }
        else m.before = 0;
      }
    };
    requestAnimationFrame(frame);
  }
  const stats = { frames: 0, avg: 0 };

  /* ================= 検査用の口 ================= */
  const T = [], small = { c: null };
  const V0 = { x: 0, y: 0, w: W, h: H };
  function shotCanvas(h, w, hh) { const c = document.createElement('canvas'); c.width = w; c.height = hh; const q = c.getContext('2d', { willReadFrequently: true }); q.scale(w / W, hh / H); T[h].draw(q, V0); return c; }
  const px = h => shotCanvas(h, 342, 256).getContext('2d').getImageData(0, 0, 342, 256).data;
  const pdiff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 18) n++; return n / (a.length / 4); };
  const test = {
    ids: () => defs.map(d => d.id), def: id => { const d = defs.find(q => q.id === id); return { id: d.id, slug: d.slug, accent: d.accent }; },
    make(id, seed) { T.push(makeRoom(defs.find(d => d.id === id), seed, 'test', 1)); return T.length - 1; },
    kill(h) { T[h].kill(); },
    step(h, n) { for (let i = 0; i < n; i++) T[h].step(); },
    // 指を1本動かす。各コマ: 速度推定 → 入力 → update（本番と同じ順）
    gesture(h, hint, onStep, stepper) {
      const r = T[h], n = Math.max(2, Math.round(hintMs(hint) / 1000 / DT)), p0 = hint.path[0]; let c = 0;
      const tick = () => { if (stepper) stepper(); else r.step(); c++; if (onStep) onStep(c); };
      r.feed('down', p0[0], p0[1]); tick();
      for (let i = 1; i <= n; i++) { const q = along(hint.path, i / n); r.velocity(q[0], q[1], DT); if (hint.path.length > 1) r.feed('move', q[0], q[1]); tick(); }
      const e = hint.path[hint.path.length - 1]; r.velocity(e[0], e[1], DT); r.feed('up', e[0], e[1], false); tick();
      return c;
    },
    gestureWith: (h, hint, stepper) => test.gesture(h, hint, null, stepper), drawOn: (h, q) => T[h].draw(q, V0),
    hint: h => { const q = T[h].hint(); return hintValid(q) ? { path: q.path, ms: hintMs(q) } : null; },
    state: h => T[h].state(), sparks: h => T[h].sparks, dead: h => T[h].dead, layerPixels: h => T[h].layerPixels(),
    px, pdiff, diff: (a, b) => pdiff(px(a), px(b)),
    shot: (h, w = W, hh = H) => shotCanvas(h, w, hh).toDataURL('image/png'),
    thumb(id, t, k = 2) { const c = document.createElement('canvas'); c.width = THUMB.w * k; c.height = THUMB.h * k; const q = c.getContext('2d', { willReadFrequently: true }); q.scale(k, k); const d = defs.find(z => z.id === id); q.fillStyle = d.accent; q.fillRect(0, 0, THUMB.w, THUMB.h); d.thumb(q, t); return c; },
    ops(h) { // 1コマの描画命令数と時間
      const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); let n = 0;
      const pr = new Proxy(q, { get(t, k) { const v = t[k]; if (typeof v === 'function') return (...a) => { n++; return v.apply(t, a); }; return v; }, set(t, k, v) { t[k] = v; return true; } });
      T[h].draw(pr, V0); const t0 = performance.now(); for (let i = 0; i < 5; i++) T[h].draw(q, V0); q.getImageData(0, 0, 1, 1); return { ops: n, ms: (performance.now() - t0) / 5 };
    },
  };
  // 統合版の外から様子を見る口（検証スクリプト用。遊びには影響しない）
  const probe = { scene: () => scene, roomId: () => cur ? cur.def.id : null, state: () => cur ? cur.state() : null, hint: () => { const h = cur && cur.hint(); return hintValid(h) ? { path: h.path, ms: hintMs(h) } : null; }, sparks: () => cur ? cur.sparks : 0, lit: () => [...lit], cell, toScreen, home: () => toScreen(HOME.x + view.x, HOME.y + Math.min(0, view.y)), hub: () => ({ over: hub.over, bounce: hub.bounce.slice(0, defs.length).map(v => +(v || 0).toFixed(2)), party: hub.party, buddy: hub.bud.i }), stats, ghost: () => !!ghost, quality: () => quality, view: () => view };

  if (typeof document !== 'undefined') {
    const go = () => { if (!/manual/.test(location.hash)) boot(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else setTimeout(go, 0);
  }
  return { room, errors, test, probe, W, H, BLEED, THUMB };
})();
