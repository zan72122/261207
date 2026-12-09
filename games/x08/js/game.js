'use strict';
// ---- ゲームの進行 ----
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let dpr = 1, cw = 0, ch = 0;
  const view = { s: 1, left: 0, top: 0, right: 1600, bottom: 900, w: 1600, h: 900 };
  const cam = { x: 0, y: 0, sx: 0, sy: 0, shake: 0 };
  const TURNIP_X = 1215;
  const DROP_LINE_Y = 782; // これより上で離すと列に入る

  const G = {
    t: 0, state: 'idle', animals: [], line: [], drag: null, down: null, turnip: null, round: 0,
    particles: [], events: [], hole: 0, holeX: TURNIP_X, best6: bestScore(ORDER),
    lastInput: 0, firstPop: false, seq: null, lastAutoJoin: 0, pendingPull: false, pendingT: 0,
    harvest: [], hint: null, hintCool: 0, nextTug: 3, tugT: 0, lineQ: 0, nextBird: 3, nextLark: 12,
    regrowT: 0, landed: false, flyApex: false, nextNuzzle: 6, dprCap: 2,
  };
  window.__x08 = G; // 自動テスト用

  // ---------- 画面の大きさ ----------
  function resize() {
    dpr = Math.min(G.dprCap, window.devicePixelRatio || 1);
    cw = window.innerWidth; ch = window.innerHeight;
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    // 縦長の画面では横の余白を少し削って大きく見せる
    const portrait = ch > cw * 1.05;
    const needW = portrait ? 1190 : 1440, cx = portrait ? 805 : 865;
    const s = Math.min(cw / needW, ch / 620);
    view.s = s; view.w = cw / s; view.h = ch / s;
    view.left = cx - view.w / 2; view.right = view.left + view.w;
    G.portrait = portrait && cw < 600;
    const extra = Math.max(0, view.h - 620);
    view.bottom = 900 + extra * 0.25; view.top = view.bottom - view.h;
    Scene.build(view, s * dpr);
    Scene.buildOverlay(cw, ch);
    layoutHomes();
  }

  function layoutHomes() {
    const homes = { cow: 0.08, pig: 0.27, mouse: 0.43, rabbit: 0.56, cat: 0.71, dog: 0.86 };
    const L = view.left + 90, W = view.w - 180;
    const yb = Math.min(view.bottom - 14, 905);
    const ys = { cow: yb - 4, pig: yb - 16, mouse: yb - 44, rabbit: yb - 22, cat: yb - 40, dog: yb - 12 };
    for (const a of G.animals) {
      const m = Math.max(a.sp.front, a.sp.back) + 12;
      a.home = { x: clamp(L + W * homes[a.id], view.left + m, view.right - m), y: Math.max(806, ys[a.id]) };
      if (a.mode === 'wait') { a.tx = a.home.x; a.ty = a.home.y; if (a.arrived) { a.x = a.tx; a.y = a.ty; } }
    }
  }

  // ---------- 列の並べかた ----------
  function layoutLine(gapIndex, gapW) {
    const tn = G.turnip;
    let xf = tn.x - Turnip.halfWidthAtGround(tn) - 2;
    for (let i = 0; i <= G.line.length; i++) {
      if (i === gapIndex) xf -= gapW;
      if (i === G.line.length) break;
      const a = G.line[i];
      a.tx = xf - a.sp.front; a.ty = WORLD.LINE_Y;
      xf = a.tx - a.sp.back + 14;
    }
  }
  function insertIndexAt(x) {
    let k = 0;
    for (const a of G.line) { const cx = a.tx + (a.sp.front - a.sp.back) / 2; if (cx > x) k++; }
    return k;
  }
  function lineTailX() {
    if (!G.line.length) return G.turnip.x - Turnip.halfWidthAtGround(G.turnip);
    const a = G.line[G.line.length - 1];
    return a.tx - a.sp.back + 14;
  }

  const qOf = T => clamp(Math.log2(T + 1) / Math.log2(G.best6 + 1), 0, 1);
  const PENTA = [0, 2, 4, 7, 9];
  function pitchFor(q) {
    const steps = Math.round(q * 16);
    const oct = Math.floor(steps / 5), deg = steps % 5;
    return 196 * Math.pow(2, (oct * 12 + PENTA[deg]) / 12);
  }
  const risePeak = q => G.turnip.r * (0.08 + 0.64 * q);
  function updateLineQ() {
    if (!G.line.length) { G.lineQ = 0; return; }
    const s = chainScores(G.line.map(a => a.id));
    G.lineQ = qOf(s[s.length - 1]);
  }

  // ---------- 予定 ----------
  function schedule(dt, fn) { G.events.push({ t: G.t + dt, fn }); }
  function runEvents() {
    if (!G.events.length) return;
    const due = G.events.filter(e => e.t <= G.t);
    if (!due.length) return;
    G.events = G.events.filter(e => e.t > G.t);
    due.sort((a, b) => a.t - b.t).forEach(e => e.fn());
  }

  // ---------- つぶ（土煙・土くれ・光） ----------
  function addP(p) { if (G.particles.length < 520) G.particles.push(p); }
  function dust(x, y, n, power, spr, spreadX) {
    spreadX = spreadX === undefined ? 30 : spreadX;
    for (let i = 0; i < n; i++) {
      addP({ k: 'dust', x: x + rand(-spreadX, spreadX), y: y + rand(-6, 4), vx: rand(-70, 70) * power, vy: rand(-60, -8) * power,
        life: 0, max: rand(0.9, 1.9), r0: rand(8, 18) * (0.7 + power * 0.35), r1: rand(34, 70) * (0.6 + power * 0.45), a: rand(0.25, 0.5), spr: spr || (Math.random() < 0.6 ? 'brown' : 'tan') });
    }
  }
  function dustAtTurnip(n, power) {
    const tn = G.turnip; const hw = Turnip.halfWidthAtGround(tn) + 20;
    for (let i = 0; i < n; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const x = tn.x + side * rand(hw * 0.6, hw * 1.15);
      addP({ k: 'dust', x, y: tn.groundY + rand(-4, 8), vx: side * rand(30, 140) * power, vy: rand(-70, -10) * power,
        life: 0, max: rand(1.0, 2.0), r0: rand(10, 20), r1: rand(40, 80) * (0.6 + power * 0.4), a: rand(0.25, 0.5), spr: Math.random() < 0.6 ? 'brown' : 'tan' });
    }
  }
  function dustAtFeet(a, n) { dust(a.x - a.face * a.sp.back * 0.5, a.y + 2, n, 0.5, 'tan', a.sp.back * 0.5); }
  function clods(x, y, n, power) {
    for (let i = 0; i < n; i++) {
      addP({ k: 'clod', x: x + rand(-90, 90), y: y - rand(0, 20), vx: rand(-1, 1) * 360 * power, vy: -rand(250, 900) * power,
        r: rand(3, 9), rot: rand(0, TAU), vr: rand(-10, 10), ground: rand(WORLD.LINE_Y - 4, WORLD.LINE_Y + 60), life: 0, max: rand(2.5, 4), rest: false,
        col: pick(['#6e4a30', '#7d573a', '#5c3c25', '#8a6446']) });
    }
  }
  function sparks(x, y, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), s = rand(0.3, 1) * (speed || 220);
      addP({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0, max: rand(0.5, 1.1), s: rand(4, 10) });
    }
  }
  function leafBits(x, y, n) {
    for (let i = 0; i < n; i++) addP({ k: 'leaf', x: x + rand(-40, 40), y: y + rand(-60, 0), vx: rand(-200, 200), vy: -rand(100, 500), rot: rand(0, TAU), vr: rand(-8, 8), life: 0, max: rand(2.5, 4), ground: rand(WORLD.LINE_Y, WORLD.LINE_Y + 50), s: rand(5, 9) });
  }
  function fluff(x, y, n) {
    for (let i = 0; i < n; i++) addP({ k: 'fluff', x: x + rand(-10, 10), y: y + rand(-10, 10), vx: rand(-40, 60), vy: rand(-60, -10), life: 0, max: rand(3, 6), ph: rand(0, TAU) });
  }
  function updateParticles(dt) {
    for (const p of G.particles) {
      p.life += dt;
      if (p.k === 'dust') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.exp(-1.6 * dt); p.vy *= Math.exp(-1.3 * dt); p.vy -= 6 * dt;
      } else if (p.k === 'clod' || p.k === 'leaf') {
        if (!p.rest) {
          p.vy += (p.k === 'leaf' ? 500 : 1700) * dt; if (p.k === 'leaf') { p.vx *= Math.exp(-1.5 * dt); p.vy = Math.min(p.vy, 120); }
          p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          if (p.y > p.ground && p.vy > 0) { p.y = p.ground; p.vy *= -0.25; p.vx *= 0.45; p.vr *= 0.5; if (Math.abs(p.vy) < 50) p.rest = true; }
        }
      } else if (p.k === 'spark') {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.exp(-3 * dt); p.vy *= Math.exp(-3 * dt);
      } else if (p.k === 'fluff') {
        p.vx += (Scene.windAt(G.t, p.x) * 40 + 15 - p.vx) * dt * 0.8; p.vy += (Math.sin(G.t * 2 + p.ph) * 10 - 12 - p.vy) * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
    }
    G.particles = G.particles.filter(p => p.life < p.max);
  }
  function drawParticles(kinds) {
    for (const p of G.particles) {
      if (!kinds.includes(p.k)) continue;
      const u = p.life / p.max;
      if (p.k === 'dust') {
        const r = lerp(p.r0, p.r1, easeOutCubic(u));
        ctx.globalAlpha = p.a * Math.pow(1 - u, 1.3) * Math.min(1, u * 8);
        ctx.drawImage(Scene.dustSprites[p.spr], p.x - r, p.y - r, r * 2, r * 2);
        ctx.globalAlpha = 1;
      } else if (p.k === 'clod') {
        ctx.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.75, 0, 0, TAU); ctx.fill();
        ctx.fillStyle = 'rgba(200,165,125,0.45)'; ctx.beginPath(); ctx.arc(-p.r * 0.3, -p.r * 0.3, p.r * 0.35, 0, TAU); ctx.fill();
        ctx.restore(); ctx.globalAlpha = 1;
      } else if (p.k === 'leaf') {
        ctx.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = '#5d9a3e'; ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.45, 0, 0, TAU); ctx.fill();
        ctx.restore(); ctx.globalAlpha = 1;
      } else if (p.k === 'spark') {
        const a = Math.pow(1 - u, 1.5);
        ctx.globalAlpha = a;
        const r = p.s * 3;
        ctx.drawImage(Scene.dustSprites.light, p.x - r, p.y - r, r * 2, r * 2);
        ctx.strokeStyle = 'rgba(255,250,225,0.9)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(p.x - p.s, p.y); ctx.lineTo(p.x + p.s, p.y); ctx.moveTo(p.x, p.y - p.s * 1.3); ctx.lineTo(p.x, p.y + p.s * 1.3); ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (p.k === 'fluff') {
        ctx.globalAlpha = Math.min(1, (1 - u) * 3) * 0.9;
        ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x, p.y + 6); ctx.stroke();
        for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.35; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(a) * 4, p.y + Math.sin(a) * 4); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
    }
  }

  // ---------- 動物を列へ ----------
  function joinLine(a, idx, hurry) {
    a.mode = 'line';
    idx = clamp(idx, 0, G.line.length);
    G.line.splice(idx, 0, a);
    a.reachT = 0.6; a.arrived = false; a.hurry = hurry || 1.25; a.dropping = false;
    a.mouthT = 0.45; a.happyT = 0.8;
    Sound.animal(a.id);
    layoutLine(); updateLineQ();
  }
  function autoJoin() {
    const waiting = G.animals.filter(a => a.mode === 'wait');
    if (!waiting.length) return null;
    const tail = G.line[G.line.length - 1];
    let best = null, bs = -1;
    for (const a of waiting) {
      let s = Math.random() * 0.2;
      s += tail ? linkMult(tail.id, a.id) : (a.id === 'dog' ? 3 : 1);
      if (s > bs) { bs = s; best = a; }
    }
    joinLine(best, G.line.length, G.t > 34 ? 1.9 : 1.3);
    G.lastAutoJoin = G.t;
    return best;
  }
  function onArrive(a) {
    if (a.mode === 'line') {
      a.face = 1; a.hurry = 1;
      dustAtFeet(a, 3); Sound.plop();
      a.jumpV = 90;
      const i = G.line.indexOf(a);
      const nb = [G.line[i - 1], G.line[i + 1]].filter(Boolean);
      for (const b of nb) {
        if (isFriend(a.id, b.id)) { a.happyT = 1.4; b.happyT = 1.4; a.glow = Math.max(a.glow, 0.4); b.glow = Math.max(b.glow, 0.4); }
      }
    } else if (a.mode === 'wait' && a.dropping) {
      dustAtFeet(a, 2); Sound.plop();
    }
    a.dropping = false;
  }

  // ---------- せーの！ ----------
  function startPull() {
    if (G.state !== 'idle' || !G.line.length) return;
    if (G.line.some(a => !a.arrived)) { G.pendingPull = true; G.pendingT = G.t; return; }
    G.pendingPull = false;
    G.state = 'pull'; G.hint = null;
    const list = G.line.slice(), ids = list.map(a => a.id);
    const scores = chainScores(ids);
    const seq = G.seq = { list, ids, scores, full: ids.length === ORDER.length, q: 0 };
    Sound.callSeeno(); Sound.drum(0.55);
    list.forEach(a => { a.squashT = 0.09; a.leanT = 0.07; a.reachT = 1; a.happyT = 0; });
    schedule(0.42, () => { Sound.drum(0.75); list.forEach(a => { a.squashT = 0.03; }); });
    let tb = 0.85, iv = 0.42;
    for (let i = 0; i < ids.length; i++) { const k = i; schedule(tb, () => beat(k)); tb += iv; iv = Math.max(0.2, iv * 0.86); }
    schedule(tb + 0.15, () => heave(1));
    schedule(tb + 0.95, () => heave(2));
    schedule(tb + 1.3, () => (seq.full ? pop() : settle()));
  }
  function beat(i) {
    const s = G.seq, a = s.list[i], T = s.scores[i], q = qOf(T);
    s.q = q;
    const m = i > 0 ? linkMult(s.ids[i - 1], s.ids[i]) : 1;
    a.glow = 1; a.leanT = -0.22; a.leanV -= 2.5; a.jumpV = 110; a.mouthT = 0.35;
    for (let j = 0; j < i; j++) { const b = s.list[j]; b.leanV -= 2.2; b.leanT = -0.2 - q * 0.08; }
    const tn = G.turnip;
    tn.shake = Math.max(tn.shake, 1.5 + 16 * q * q);
    tn.riseTarget = risePeak(q) * 0.55;
    Turnip.kick(tn, 1 + q * 3);
    Sound.marimba(pitchFor(q), 0.32);
    Sound.setRumble(0.1 + 0.45 * q);
    Sound.crackle(q);
    dustAtTurnip(2 + Math.floor(q * 14), 0.5 + q);
    dustAtFeet(a, 2 + Math.floor(q * 3));
    if (m > 1) {
      const prev = s.list[i - 1];
      const mx = (prev.x - prev.sp.back + a.x + a.sp.front) / 2;
      const my = WORLD.LINE_Y - Math.min(prev.sp.top, a.sp.top) * 0.55;
      sparks(mx, my, 10 + m * 5, 160 + m * 40);
      Sound.chime(pitchFor(q) * 2, 0.15);
      if (m >= 4) Sound.sparkle(pitchFor(q) * 2);
      cam.shake = Math.max(cam.shake, 4 + 10 * q);
      prev.happyT = 1.1; a.happyT = 1.1; prev.jumpV = 210; a.jumpV = 250; prev.glow = 1;
      dustAtTurnip(6 + m * 3, 1.1 + q);
      tn.shake += 4 * m;
    }
  }
  function heave(k) {
    const s = G.seq, q = qOf(s.scores[s.scores.length - 1]);
    Sound.callHeave(k); Sound.drum(0.9);
    s.list.forEach(a => { a.leanT = -0.3 - 0.06 * k; a.leanV -= 3; a.squashT = 0.03; a.mouthT = 0.7; a.glow = Math.max(a.glow, 0.6); });
    const tn = G.turnip;
    tn.shake = Math.max(tn.shake, 3 + 20 * q * q * (k === 2 ? 1.15 : 1));
    tn.riseTarget = risePeak(q) * (k === 1 ? 0.8 : 1.0) * (s.full && k === 2 ? 1.25 : 1);
    Turnip.kick(tn, 3 + q * 4);
    Sound.setRumble(0.25 + 0.6 * q);
    dustAtTurnip(10 + Math.floor(q * 20), 1 + q);
    cam.shake = Math.max(cam.shake, 3 + 9 * q);
    s.list.forEach(a => dustAtFeet(a, 2));
  }
  function settle() {
    const s = G.seq, q = qOf(s.scores[s.scores.length - 1]);
    const tn = G.turnip;
    tn.riseTarget = 0; tn.crack = Math.max(tn.crack, q * 0.85);
    Sound.setRumble(0); Sound.boing(0.16); Sound.breath();
    s.list.forEach(a => { a.leanT = 0.14; a.leanV += 1.5; a.squashT = 0; a.mouthT = 0; });
    schedule(0.35, () => s.list.forEach(a => { a.leanT = 0; a.happyT = 0.9; }));
    schedule(0.65, () => {
      s.list.forEach(a => { a.reachT = 0.6; });
      G.state = 'idle'; G.seq = null; G.lastInput = Math.max(G.lastInput, G.t - 2);
    });
  }

  // ---------- すっぽーん！ ----------
  function pop() {
    const s = G.seq, q = qOf(s.scores[s.scores.length - 1]);
    G.state = 'fly'; G.firstPop = true; G.landed = false; G.flyApex = false; G.popT = G.t;
    const tn = G.turnip;
    tn.cy = Turnip.centerY(tn);
    tn.state = 'flying'; tn.vy = -(1500 + 1300 * q); tn.vx = 26; tn.rotV = 2.0 + q * 1.4; tn.dirt = 1; tn.shake = 0;
    G.hole = 1; G.holeX = tn.x;
    Sound.setRumble(0); Sound.pop(); Sound.whoosh(1.6, true); Sound.callPop();
    cam.shake = 26;
    clods(tn.x, tn.groundY, 70, 1);
    dust(tn.x, tn.groundY, 36, 1.8, null, 120);
    leafBits(tn.x, tn.groundY - 60, 10);
    s.list.forEach((a, j) => schedule(0.02 * j, () => tumble(a)));
    s.list.forEach((a, j) => {
      schedule(0.6 + j * 0.2, () => { Sound.giggle(a.id); a.mouthT = 1.4; });
      schedule(1.8 + j * 0.18, () => { Sound.giggle(a.id); a.mouthT = 1.2; });
    });
    for (const b of Scene.butterflies) { b.rest = 0; b.timer = 0; }
  }
  function tumble(a) {
    a.mode = 'tumble'; a.groundY = a.y;
    a.vx = -(130 + Math.random() * 90) * Math.pow(5 / (a.sp.size + 1), 0.3);
    a.vy = -(330 + Math.random() * 140);
    a.rotV = -(7 + Math.random() * 3);
    a.happyT = 8; a.reachT = 0; a.leanT = 0; a.lean = 0; a.leanV = 0; a.glow = 0;
    a.jump = 0; a.jumpV = 0;
  }
  function onLand() {
    G.state = 'celebrate';
    // 落ちてきたかぶを見て、もう一度大わらい
    G.animals.forEach((a, j) => { if (a.mode === 'lie' || a.mode === 'tumble') schedule(0.15 + j * 0.12, () => { Sound.giggle(a.id); a.mouthT = 1.3; a.happyT = 5; }); });
    G.animals.forEach((a, j) => schedule(1.7 + j * 0.12, () => getUp(a)));
    G.animals.forEach((a, j) => {
      for (let k = 0; k < 3; k++) schedule(2.7 + j * 0.12 + k * 0.62, () => { a.jumpV = 330 + Math.random() * 60; a.happyT = 1; if (k === 0) { Sound.animal(a.id); a.mouthT = 0.6; } });
    });
    schedule(2.6, () => { fluff(G.turnip.x - 100, G.turnip.landY - 60, 14); Sound.sparkle(784, 0.1); });
    schedule(7.0, harvestRoll);
  }
  function getUp(a) {
    // 角度を (-2π, 0] にそろえて、後ろでんぐり返しで起きあがる
    let r = a.rot % TAU; if (r > 0) r -= TAU;
    a.rot = r; a.rotTarget = r < -Math.PI * 0.5 ? -TAU : 0;
    a.mode = 'getup'; a.kick = 0; a.vx = 0;
    a.jumpV = 260;
  }
  function harvestRoll() {
    const tn = G.turnip;
    tn.state = 'rolling'; tn.vx = 250;
    Sound.whoosh(1.2, false);
    G.line = [];
    G.animals.forEach((a, j) => {
      a.mode = 'wait'; a.tx = a.home.x; a.ty = a.home.y; a.arrived = false; a.hurry = 1.1; a.reachT = 0; a.happyT = 1.5;
    });
    G.state = 'harvest';
  }
  function startRegrow() {
    G.harvest.push(G.turnip.color);
    G.round++;
    G.turnip = Turnip.create(G.round, TURNIP_X, WORLD.LINE_Y + 2);
    G.turnip.state = 'growing'; G.turnip.grow = 0;
    G.state = 'regrow'; G.regrowT = 0; G.harp = false;
  }

  // ---------- 指で ----------
  function toWorld(e) {
    return { x: e.clientX / view.s + view.left + cam.x, y: e.clientY / view.s + view.top + cam.y };
  }
  function drawOrderAnimals() {
    return G.animals.slice().sort((a, b) => {
      if (a.mode === 'drag') return 1; if (b.mode === 'drag') return -1;
      const ya = a.mode === 'tumble' || a.mode === 'lie' ? a.groundY : a.y;
      const yb = b.mode === 'tumble' || b.mode === 'lie' ? b.groundY : b.y;
      if (Math.abs(ya - yb) > 0.5) return ya - yb;
      return G.line.indexOf(a) - G.line.indexOf(b);
    });
  }
  function hitTurnip(p) {
    const tn = G.turnip;
    if (!(tn.state === 'planted')) return false;
    return Math.abs(p.x - tn.x) < 175 && p.y > tn.groundY - 300 && p.y < tn.groundY + 40;
  }
  const canArrange = () => G.state === 'idle' || G.state === 'regrow';

  function onDown(e) {
    e.preventDefault();
    Sound.init();
    if (G.down) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* なし */ }
    const p = toWorld(e);
    G.lastInput = G.t; G.hint = null;
    G.down = { id: e.pointerId, x: p.x, y: p.y, sx: e.clientX, sy: e.clientY, t: G.t, target: null };
    const order = drawOrderAnimals().reverse();
    for (const a of order) {
      if ((a.mode === 'wait' || a.mode === 'line' || a.mode === 'cheer' || a.mode === 'getup') && hitAnimal(a, p.x, p.y)) { G.down.target = a; break; }
    }
    if (!G.down.target && hitTurnip(p)) G.down.target = 'turnip';
  }
  function onMove(e) {
    if (!G.down || e.pointerId !== G.down.id) return;
    e.preventDefault();
    const p = toWorld(e);
    G.lastInput = G.t;
    const moved = Math.hypot(e.clientX - G.down.sx, e.clientY - G.down.sy);
    const tg = G.down.target;
    if (!G.drag && tg && tg !== 'turnip' && moved > 9 && canArrange() && (tg.mode === 'wait' || tg.mode === 'line')) startDrag(tg, p);
    if (G.drag) { G.drag.px = p.x; G.drag.py = p.y; }
  }
  function onUp(e) {
    if (!G.down || e.pointerId !== G.down.id) return;
    e.preventDefault();
    const p = toWorld(e);
    const moved = Math.hypot(e.clientX - G.down.sx, e.clientY - G.down.sy);
    if (G.drag) endDrag();
    else if (G.down.target && moved < 24) tap(G.down.target, p);
    else if (!G.down.target && moved < 24) tapEmpty(p);
    G.down = null;
    G.lastInput = G.t;
  }

  function tap(tg, p) {
    if (tg === 'turnip') {
      if (G.state !== 'idle') return;
      if (!G.line.length) { autoJoin(); G.pendingPull = true; G.pendingT = G.t; return; }
      startPull();
      return;
    }
    const a = tg;
    if (a.mode === 'wait' && canArrange()) { joinLine(a, G.line.length, 1.35); return; }
    a.jumpV = 260; a.happyT = 1; a.mouthT = 0.5; a.earFlick = 0.6; a.wag = 1;
    Sound.animal(a.id);
  }
  function tapEmpty(p) {
    // 何もないところ：土や草が少しはねる
    if (p.y > WORLD.FIELD_TOP) dust(p.x, p.y, 3, 0.3, 'tan', 8);
  }

  function startDrag(a, p) {
    if (a.mode === 'line') { G.line.splice(G.line.indexOf(a), 1); }
    a.prevMode = a.mode; a.mode = 'drag';
    G.drag = { a, offX: a.x - p.x, offY: a.y - p.y - 14, px: p.x, py: p.y };
    a.surprise = 1; a.happyT = 0; a.reachT = 0; a.arrived = false; a.dropping = false;
    Sound.pickup();
    layoutLine(); updateLineQ();
  }
  function dragInLineZone() { return G.drag && (G.drag.py + G.drag.offY) < DROP_LINE_Y; }
  function endDrag() {
    const a = G.drag.a;
    const inLine = dragInLineZone();
    G.drag = null; a.surprise = 0;
    if (inLine) {
      const k = insertIndexAt(a.x + a.face * (a.sp.front - a.sp.back) / 2);
      joinLine(a, k, 1.6); a.dropping = true;
    } else {
      a.mode = 'wait';
      const m = Math.max(a.sp.front, a.sp.back) * 0.7 + 10;
      a.tx = clamp(a.x, view.left + m, view.right - m);
      a.ty = clamp(Math.max(a.y, 806), 806, Math.min(view.bottom - 12, 905));
      a.home = { x: a.tx, y: a.ty };
      a.arrived = false; a.dropping = true; a.hurry = 1.5;
      layoutLine(); updateLineQ();
    }
  }

  // ---------- 手のヒント ----------
  function showHint() {
    if (G.t < G.hintCool) return;
    const waiting = G.animals.filter(a => a.mode === 'wait' && a.arrived);
    const tn = G.turnip;
    if (waiting.length && (G.line.length < 2 || (G.hintFlip = !G.hintFlip))) {
      const tx = lineTailX();
      waiting.sort((a, b) => Math.abs(a.x - tx) - Math.abs(b.x - tx));
      const a = waiting[0];
      G.hint = { type: 'drag', t: 0, a, x0: a.x + a.face * (a.sp.front - a.sp.back) * 0.3, y0: a.y - a.sp.top * 0.45, x1: tx - 60, y1: WORLD.LINE_Y - 50, dur: 2.6, reps: 2 };
    } else if (G.line.length) {
      G.hint = { type: 'tap', t: 0, x: tn.x - 10, y: tn.groundY - 40, dur: 2.0, reps: 2 };
    }
  }
  function drawHand(x, y, press, alpha) {
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = alpha;
    const s = (1 - press * 0.12) * 1.35; ctx.scale(s, s);
    ctx.rotate(-0.35);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(10, 50, 26, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff6ee'; ctx.strokeStyle = 'rgba(120,90,70,0.65)'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-7, 2); ctx.quadraticCurveTo(-7, -6, 0, -6); ctx.quadraticCurveTo(7, -6, 7, 2);
    ctx.lineTo(7, 26); ctx.quadraticCurveTo(14, 20, 20, 26); ctx.quadraticCurveTo(27, 22, 31, 30);
    ctx.quadraticCurveTo(38, 28, 40, 37); ctx.lineTo(40, 52); ctx.quadraticCurveTo(38, 72, 18, 74);
    ctx.lineTo(4, 74); ctx.quadraticCurveTo(-12, 70, -16, 54); ctx.lineTo(-24, 38);
    ctx.quadraticCurveTo(-27, 30, -19, 29); ctx.quadraticCurveTo(-13, 30, -7, 40);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(150,115,90,0.4)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(20, 27); ctx.lineTo(20, 40); ctx.moveTo(31, 31); ctx.lineTo(31, 42); ctx.stroke();
    ctx.restore();
  }
  function updateHint(dt) {
    const h = G.hint; if (!h) return;
    h.t += dt;
    if (Math.floor(h.t / h.dur) >= h.reps) { G.hint = null; G.hintCool = G.t + 2.5; }
  }
  function drawHint() {
    const h = G.hint; if (!h) return;
    const k = h.t % h.dur;
    if (h.type === 'drag') {
      const a = h.a;
      if (a.mode !== 'wait') { G.hint = null; return; }
      h.x0 = a.x + a.face * (a.sp.front - a.sp.back) * 0.3; h.y0 = a.y - a.sp.top * 0.45;
      let x, y, press = 0, alpha = 1;
      if (k < 0.4) { x = h.x0; y = h.y0 + 20 * (1 - k / 0.4); alpha = k / 0.4; }
      else if (k < 0.6) { x = h.x0; y = h.y0; press = (k - 0.4) / 0.2; }
      else if (k < 1.9) { const u = easeInOut((k - 0.6) / 1.3); x = lerp(h.x0, h.x1, u); y = lerp(h.y0, h.y1, u) - Math.sin(u * Math.PI) * 60; press = 1; }
      else { x = h.x1; y = h.y1; press = 1 - (k - 1.9) / 0.3; alpha = 1 - clamp((k - 2.2) / 0.4, 0, 1); }
      // 持っていかれる動物の影
      if (k > 0.6 && k < 1.9) {
        ctx.globalAlpha = 0.35;
        const u = easeInOut((k - 0.6) / 1.3);
        ctx.save(); ctx.translate(lerp(0, h.x1 - h.x0, u), lerp(0, h.y1 - h.y0, u) - Math.sin(u * Math.PI) * 60);
        drawAnimal(ctx, a, G.t);
        ctx.restore(); ctx.globalAlpha = 1;
      }
      drawHand(x, y, press, alpha * 0.97);
    } else {
      const u = k / h.dur;
      const tap1 = Math.max(0, 1 - Math.abs(k - 0.6) / 0.15), tap2 = Math.max(0, 1 - Math.abs(k - 1.1) / 0.15);
      const press = Math.max(tap1, tap2);
      const alpha = Math.min(1, k / 0.3) * (1 - clamp((k - 1.6) / 0.4, 0, 1));
      for (const tc of [0.6, 1.1]) {
        if (k > tc) {
          const rr = (k - tc) * 120; ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.7 - (k - tc) * 1.4)})`; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(h.x, h.y, rr, rr * 0.6, 0, 0, TAU); ctx.stroke();
        }
      }
      drawHand(h.x, h.y, press, alpha * 0.97);
      void u;
    }
  }

  // 縦長のスマホでは「よこにしてね」の絵（文字なし）
  function drawRotateHint(t) {
    const x = cw / 2, y = ch * 0.16, k = Math.min(cw, ch) / 390;
    const ph = (t % 3.2) / 3.2;
    const ang = ph < 0.35 ? 0 : ph < 0.65 ? easeInOut((ph - 0.35) / 0.3) * Math.PI / 2 : Math.PI / 2;
    const a = ph > 0.85 ? (1 - ph) / 0.15 : Math.min(1, ph / 0.1);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.globalAlpha = 0.75 * a;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, 46, -Math.PI * 0.9, -Math.PI * 0.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(46 * Math.cos(-Math.PI * 0.4), 46 * Math.sin(-Math.PI * 0.4));
    ctx.lineTo(46 * Math.cos(-Math.PI * 0.4) - 9, 46 * Math.sin(-Math.PI * 0.4) - 2);
    ctx.moveTo(46 * Math.cos(-Math.PI * 0.4), 46 * Math.sin(-Math.PI * 0.4));
    ctx.lineTo(46 * Math.cos(-Math.PI * 0.4) + 1, 46 * Math.sin(-Math.PI * 0.4) - 10); ctx.stroke();
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-16, -28, 32, 56, 6) : ctx.rect(-16, -28, 32, 56); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 21, 2.5, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.restore();
  }

  // ---------- 見守り役（放っておいても1分以内に一度は抜ける） ----------
  function director() {
    if (G.state !== 'idle' || G.drag || G.down) return;
    const idle = G.t - G.lastInput;
    const waiting = G.animals.filter(a => a.mode === 'wait');
    if (G.pendingPull) {
      if (G.line.every(a => a.arrived) || G.t - G.pendingT > 2.5) {
        G.line.forEach(a => { if (!a.arrived) { a.x = a.tx; a.y = a.ty; a.arrived = true; a.face = 1; } });
        G.pendingPull = false; startPull();
      }
      return;
    }
    if (!G.firstPop) {
      const urgent = G.t > 34;
      if (waiting.length && ((urgent && G.t - G.lastAutoJoin > 0.8) || (idle > 7.5 && G.t - G.lastAutoJoin > 6.5))) autoJoin();
      if (!waiting.length && G.line.every(a => a.arrived)) {
        if ((G.t > 44 && idle > 2.5) || G.t > 49) startPull();
      }
    } else {
      if (waiting.length && idle > 16 && G.t - G.lastAutoJoin > 10) autoJoin();
      if (!waiting.length && idle > 12 && G.line.every(a => a.arrived)) startPull();
    }
    if (idle > 5 && !G.hint && G.state === 'idle') showHint();
  }

  // ---------- 動物の毎フレーム ----------
  function updateAnimal(a, dt) {
    const t = G.t;
    if (a.mode === 'drag') {
      const d = G.drag;
      const tx = d.px + d.offX, ty = d.py + d.offY;
      const ox = a.x;
      a.x = damp(a.x, tx, 22, dt); a.y = damp(a.y, ty, 22, dt);
      a.vx = (a.x - ox) / Math.max(dt, 1e-3);
      spring(a, 'swing', clamp(-a.vx * 0.0011, -0.55, 0.55), 60, 6, dt);
      a.dangle = damp(a.dangle, 1, 10, dt);
      a.legAmp = 0; a.jump = 0; a.jumpV = 0;
      if (Math.abs(a.vx) > 30) a.face = a.vx > 0 ? 1 : -1;
    } else if (a.mode === 'tumble') {
      a.vy += 1900 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.rotV * dt;
      a.x = Math.max(a.x, view.left + a.sp.back * 0.6 + 20);
      if (a.y >= a.groundY && a.vy > 0) {
        a.y = a.groundY; a.vy = 0;
        a.mode = 'lie'; dust(a.x, a.y, 4, 0.6, 'tan', 30);
        // 一番近い「あおむけ」の角度へ
        const k = Math.round((a.rot + Math.PI) / TAU);
        a.rotTarget = -Math.PI + k * TAU;
        if (a.rot > a.rotTarget + 0.4) a.rotTarget = a.rot - 0.1 > -Math.PI ? -Math.PI : a.rotTarget;
      }
    } else if (a.mode === 'lie') {
      a.x += a.vx * dt; a.vx = damp(a.vx, 0, 5, dt);
      a.x = Math.max(a.x, view.left + a.sp.back * 0.6 + 20);
      a.rotV += ((a.rotTarget + Math.sin(t * 10 + a.seed) * 0.12 - a.rot) * 70 - a.rotV * 7) * dt;
      a.rot += a.rotV * dt;
      a.kick = damp(a.kick, 1, 6, dt);
      a.jump = Math.abs(Math.sin(t * 9 + a.seed)) * 4.5;
    } else if (a.mode === 'getup') {
      const tgt = a.rotTarget;
      a.rotV += ((tgt - a.rot) * 90 - a.rotV * 12) * dt;
      a.rot += a.rotV * dt;
      a.kick = damp(a.kick, 0, 8, dt);
      a.x += a.vx * dt;
      if (Math.abs(tgt - a.rot) < 0.03 && Math.abs(a.rotV) < 0.5) { a.rot = 0; a.rotV = 0; a.mode = 'cheer'; a.y = a.groundY; a.face = 1; }
    } else {
      // 歩く
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
      if (d > 1.2) {
        if (a.dropping) {
          const ox = a.x, oy = a.y;
          a.x = damp(a.x, a.tx, 9, dt); a.y = damp(a.y, a.ty, 9, dt);
          a.speedNow = 0; a.dangle = damp(a.dangle, 0.6, 6, dt);
          void ox; void oy;
          if (d < 4) { a.x = a.tx; a.y = a.ty; }
        } else {
          const sp = a.sp.speed * (a.hurry || 1);
          const step = Math.min(d, sp * dt * clamp(d / 40, 0.3, 1));
          a.x += dx / d * step; a.y += dy / d * step;
          a.speedNow = step / dt;
          if (Math.abs(dx) > 3) a.face = dx > 0 ? 1 : -1;
        }
        a.arrived = false;
      } else {
        a.x = a.tx; a.y = a.ty; a.speedNow = 0;
        if (!a.arrived) { a.arrived = true; onArrive(a); }
        if (a.mode === 'line') a.face = 1;
      }
      a.dangle = damp(a.dangle, 0, 8, dt);
    }
    if (a.mode !== 'drag') spring(a, 'swing', 0, 60, 8, dt);

    // 足の動き
    const moving = a.speedNow > 8 && !a.dropping;
    if (a.sp.gait === 'hop') {
      if (moving) { a.hopPh += dt * 10; a.hopY = Math.abs(Math.sin(a.hopPh)) * 16; }
      else a.hopY = damp(a.hopY || 0, 0, 12, dt);
      a.legAmp = damp(a.legAmp, moving ? 0.25 : 0, 10, dt);
      a.legPhase += dt * (moving ? 10 : 0);
    } else {
      a.legAmp = damp(a.legAmp, moving ? (a.sp.gait === 'scurry' ? 0.75 : 0.5) : 0, 10, dt);
      const legLen = -a.sp.body.y * 0.9 + 6;
      a.legPhase += dt * (moving ? a.speedNow / legLen * 1.6 : 0);
    }

    // ばね
    if (a.mode === 'line' || a.mode === 'wait' || a.mode === 'cheer') {
      let lt = a.leanT;
      if (a.mode === 'line' && G.state === 'idle' && G.tugT > 0 && a.arrived) lt = -0.1 - 0.08 * G.lineQ;
      if (a.mode !== 'line') lt = 0;
      spring(a, 'lean', lt, 140, 13, dt);
    } else if (a.mode !== 'tumble' && a.mode !== 'lie' && a.mode !== 'getup') {
      spring(a, 'lean', 0, 140, 13, dt);
    } else { a.lean = damp(a.lean, 0, 8, dt); }
    const breath = Math.sin(t * 2.3 + a.seed) * 0.012;
    spring(a, 'squash', (a.mode === 'line' || a.mode === 'wait' || a.mode === 'cheer' ? a.squashT : 0) + breath, 220, 18, dt);
    a.reach = damp(a.reach, a.mode === 'line' ? a.reachT : 0, 8, dt);
    // ジャンプ
    if (a.jumpV !== 0 || a.jumpH > 0) {
      a.jumpH = (a.jumpH || 0) + a.jumpV * dt; a.jumpV -= 1900 * dt;
      if (a.jumpH <= 0 && a.jumpV < 0) { a.jumpH = 0; a.jumpV = 0; }
    }
    if (a.mode !== 'lie') a.jump = (a.jumpH || 0) + (a.hopY || 0);
    // 表情
    a.blinkT -= dt; if (a.blinkT < 0) { a.blink = 1; a.blinkT = rand(2.2, 5.5); }
    a.blink = damp(a.blink, 0, 12, dt);
    a.happyT -= dt; a.happy = damp(a.happy, a.happyT > 0 ? 1 : 0, 12, dt);
    a.mouthT -= dt; a.mouth = damp(a.mouth, a.mouthT > 0 ? 1 : 0, 14, dt);
    a.glow = damp(a.glow, 0, 2.4, dt);
    a.wag = damp(a.wag, (a.mode === 'line' && a.id === 'dog') ? 0.3 : 0, 1.5, dt);
    a.earFlick = Math.max(0, a.earFlick - dt);
    a.surprise = damp(a.surprise, 0, 3, dt);
    // 待っている間のしぐさ
    if (a.mode === 'wait' && a.arrived && !a.dropping) {
      a.idleT -= dt;
      if (a.idleT < 0) {
        a.idleT = rand(3, 7);
        const r = Math.random();
        if (r < 0.3) a.face *= -1;
        else if (r < 0.55) {
          const m = Math.max(a.sp.front, a.sp.back) + 12;
          a.tx = clamp(a.home.x + rand(-55, 55), view.left + m, view.right - m);
          a.ty = clamp(a.home.y + rand(-8, 8), 806, Math.min(view.bottom - 12, 905));
          a.arrived = false; a.hurry = 0.55;
        } else if (r < 0.75) { a.jumpV = 200; }
        else { a.earFlick = 0.6; a.happyT = 1.2; a.wag = 0.8; }
      }
    }
  }

  // ---------- 1フレーム ----------
  function update(dt) {
    G.t += dt;
    const t = G.t;
    runEvents();
    director();
    const tn = G.turnip;

    // 列のふだんの「ひっぱり」
    if (G.state === 'idle' && G.line.length && !G.drag) {
      G.nextTug -= dt;
      if (G.nextTug < 0) {
        G.nextTug = rand(3.2, 5.2); G.tugT = 0.5;
        tn.shake = Math.max(tn.shake, 0.8 + 7 * G.lineQ);
        Turnip.kick(tn, 0.4 + G.lineQ);
        if (G.lineQ > 0.4) Sound.crackle(G.lineQ * 0.4);
        if (G.lineQ > 0.55) dustAtTurnip(Math.floor(G.lineQ * 4), 0.5);
      }
      // なかよし同士がときどき顔を見合わせる
      G.nextNuzzle -= dt;
      if (G.nextNuzzle < 0) {
        G.nextNuzzle = rand(4, 8);
        for (let i = 1; i < G.line.length; i++) {
          const a = G.line[i - 1], b = G.line[i];
          if (a.arrived && b.arrived && isFriend(a.id, b.id) && Math.random() < 0.7) { a.happyT = 1.3; b.happyT = 1.3; b.earFlick = 0.5; a.wag = 0.8; b.glow = Math.max(b.glow, 0.3); }
        }
      }
    }
    G.tugT -= dt;
    if (G.state === 'idle') tn.shake = Math.max(tn.shake, 0.25 + G.lineQ * 1.4);

    for (const a of G.animals) updateAnimal(a, dt);

    // かぶ
    if (tn.state === 'planted' || tn.state === 'growing') tn.shake = damp(tn.shake, 0, 2.6, dt);
    Turnip.update(tn, dt, t);
    if (tn.state === 'flying') {
      if (tn.vy > 0 && !G.flyApex) {
        G.flyApex = true; Sound.chime(1568, 0.14); sparks(tn.x, tn.cy - tn.r * 0.5, 22, 260); Sound.whoosh(1.4, false);
      }
      const landY = WORLD.LINE_Y + 34 - tn.r * 0.95;
      if (tn.vy > 0 && tn.cy >= landY) {
        tn.cy = landY;
        if (tn.vy > 380) {
          const v = tn.vy; tn.vy = -v * 0.3; tn.rotV *= 0.45;
          Sound.thud(clamp(v / 2500, 0.4, 1)); cam.shake = Math.max(cam.shake, clamp(v / 140, 6, 20));
          dust(tn.x, landY + tn.r * 0.9, 18, 1.4, null, 80); clods(tn.x, landY + tn.r * 0.9, 16, 0.5);
          if (!G.landed) { G.landed = true; onLand(); }
        } else {
          tn.state = 'landed'; tn.landY = landY; tn.vx = 25;
          const k = Math.round((tn.rot - tn.restRot) / TAU);
          tn.restRot = tn.restRot + k * TAU;
          tn.rotV = 0;
        }
      }
    }
    if (G.state === 'harvest' && tn.state === 'rolling' && tn.x > view.right + tn.r * 2.2) startRegrow();
    if (G.state === 'regrow') {
      G.regrowT += dt;
      G.hole = clamp(1 - G.regrowT / 1.0, 0, 1);
      if (G.regrowT > 0.9) G.turnip.grow = clamp((G.regrowT - 0.9) / 2.6, 0, 1);
      if (!G.harp && G.regrowT > 0.9) { G.harp = true; Sound.harp(G.turnip.color === 'red' ? 440 : 392); sparks(TURNIP_X, WORLD.LINE_Y - 30, 10, 90); }
      if (G.regrowT > 3.6) {
        G.turnip.state = 'planted'; G.turnip.grow = 1;
        G.state = 'idle'; G.lastInput = Math.max(G.lastInput, G.t - 2); G.hint = null;
        layoutLine(); updateLineQ();
      }
    }

    // 列の位置（かぶの太さにあわせて）
    if (!G.drag && (G.state === 'idle' || G.state === 'pull')) layoutLine();
    if (G.drag) {
      if (dragInLineZone()) {
        const a = G.drag.a;
        layoutLine(insertIndexAt(a.x + a.face * (a.sp.front - a.sp.back) / 2), a.sp.front + a.sp.back - 14);
      } else layoutLine();
    }

    updateParticles(dt);
    updateHint(dt);

    // カメラ
    if (tn.state === 'flying' && G.t - G.popT > 0.85) {
      // ころがる動物を少し見せてから、かぶを追って空へ
      const target = Math.min(0, tn.cy - view.top - view.h * (tn.vy < 0 ? 0.56 : 0.4));
      cam.y = damp(cam.y, target, tn.vy < 0 ? 5 : 4.2, dt);
    } else cam.y = damp(cam.y, 0, 3.2, dt);
    cam.shake = damp(cam.shake, 0, 6, dt);
    cam.sx = noise1(t * 28, 1) * cam.shake; cam.sy = noise1(t * 31, 2) * cam.shake * 0.8;

    // まわりの世界
    Scene.update(dt, t, view);
    const perches = Scene.flowers.map(f => ({ x: f.topX || f.x, y: (f.topY || f.y - f.h) - 3 }));
    if (tn.state === 'planted') perches.push({ x: tn.x - 60, y: tn.groundY - 200 }, { x: tn.x + 70, y: tn.groundY - 190 });
    const scare = clamp(tn.shake / 10 + cam.shake / 10, 0, 1);
    Scene.updateButterflies(dt, t, view, perches, scare);
    if (Sound.ready) {
      if (t > G.nextBird) { G.nextBird = t + rand(4, 11); Sound.bird(); }
      if (t > G.nextLark) { G.nextLark = t + rand(18, 32); Sound.lark(); }
      if (Math.random() < dt * 0.3) Sound.windLevel((Scene.windAt(t, 800) + 1) / 2);
      if (G.state === 'idle' || G.state === 'regrow') Sound.setRumble(0);
    }
  }

  // ---------- 描く ----------
  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const S = view.s * dpr;
    const cx = cam.x + cam.sx, cy = cam.y + cam.sy;
    ctx.setTransform(S, 0, 0, S, -(view.left + cx) * S, -(view.top + cy) * S);
    const t = G.t, tn = G.turnip;
    Scene.drawSky(ctx, view, { x: cx, y: cy }, t);
    Scene.drawSwallow(ctx, t);
    Scene.drawBG(ctx);
    Scene.drawHarvest(ctx, G.harvest);
    Turnip.drawHole(ctx, tn, G.hole, G.holeX);
    const planted = tn.state === 'planted' || tn.state === 'growing';
    if (planted) {
      // ヒントの時、かぶがふんわり光る
      const full = G.state === 'idle' && G.line.length === ORDER.length;
      const glow = (G.hint && G.hint.type === 'tap' ? 0.5 : 0) + (full ? 0.35 : 0);
      if (glow > 0) {
        const pg = glow * (0.6 + 0.4 * Math.sin(t * 4));
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(tn.x, tn.groundY - 60, 10, tn.x, tn.groundY - 60, 260);
        g.addColorStop(0, `rgba(255,230,150,${0.35 * pg})`); g.addColorStop(1, 'rgba(255,230,150,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(tn.x, tn.groundY - 60, 260, 0, TAU); ctx.fill();
        ctx.restore();
      }
      Turnip.draw(ctx, tn, t);
      Turnip.drawMound(ctx, tn, t);
    }
    drawParticles(['clod', 'leaf']);
    // 奥から手前へ：動物・草・転がったかぶ
    const items = [];
    for (const a of G.animals) {
      const gy = a.mode === 'tumble' || a.mode === 'lie' || a.mode === 'getup' ? a.groundY : (a.mode === 'drag' ? 99999 : a.y);
      items.push({ y: gy + (G.line.indexOf(a) >= 0 ? G.line.indexOf(a) * 0.01 : 0), a });
    }
    for (const tf of Scene.tufts) items.push({ y: tf.y, tuft: tf });
    for (const f of Scene.flowers) items.push({ y: f.y, flower: f });
    if (!planted && tn.state !== 'flying') items.push({ y: tn.landY + tn.r * 0.95, turnip: true });
    items.sort((p, q) => p.y - q.y);
    for (const it of items) {
      if (it.a) {
        const a = it.a;
        let sy = a.y;
        if (a.mode === 'tumble' || a.mode === 'lie' || a.mode === 'getup') sy = a.groundY;
        else if (a.mode === 'drag') sy = dragInLineZone() ? WORLD.LINE_Y : Math.max(a.y + 26, 806);
        else if (a.dropping) sy = a.ty;
        drawAnimalShadow(ctx, a, sy);
        drawAnimal(ctx, a, t);
      } else if (it.tuft) {
        Scene.drawTuft(ctx, it.tuft, t);
      } else if (it.flower) {
        Scene.drawFlower(ctx, it.flower, t);
      } else if (it.turnip) {
        Turnip.draw(ctx, tn, t);
      }
    }
    if (tn.state === 'flying') Turnip.draw(ctx, tn, t);
    drawParticles(['dust', 'fluff']);
    Scene.drawButterflies(ctx);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; drawParticles(['spark']); ctx.restore();
    Scene.drawCloudShadows(ctx, view, t);
    drawHint();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    Scene.drawLight(ctx, cw, ch, t);
    if (G.portrait) drawRotateHint(t);
  }

  // ---------- はじまり ----------
  function init() {
    for (const id of ORDER) G.animals.push(createAnimal(id));
    G.turnip = Turnip.create(0, TURNIP_X, WORLD.LINE_Y + 2);
    resize();
    for (const a of G.animals) { a.x = a.home.x; a.y = a.home.y; a.tx = a.x; a.ty = a.y; a.face = a.x < 865 ? 1 : -1; }
    // はじめは柴犬がひとりでかぶを引っぱっている
    const dog = G.animals.find(a => a.id === 'dog');
    dog.mode = 'line'; G.line.push(dog); dog.reach = 0.6; dog.reachT = 0.6;
    layoutLine(); dog.x = dog.tx; dog.y = dog.ty; dog.face = 1; dog.arrived = true;
    updateLineQ();
    canvas.addEventListener('pointerdown', onDown, { passive: false });
    canvas.addEventListener('pointermove', onMove, { passive: false });
    canvas.addEventListener('pointerup', onUp, { passive: false });
    canvas.addEventListener('pointercancel', onUp, { passive: false });
    // 指が画面の外で離れた時などの取りこぼし対策
    const release = () => { if (G.drag) endDrag(); G.down = null; };
    canvas.addEventListener('lostpointercapture', e => { if (G.down && e.pointerId === G.down.id) release(); });
    window.addEventListener('blur', release);
    window.addEventListener('resize', () => { resize(); layoutLine(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) Sound.suspend(); else Sound.resume(); });
    document.addEventListener('contextmenu', e => e.preventDefault());
    let last = performance.now();
    let slowAcc = 0, slowN = 0;
    const frame = now => {
      const raw = (now - last) / 1000;
      const dt = Math.min(0.034, Math.max(0, raw));
      last = now;
      // 重い端末では解像度を少し下げる
      if (raw > 0 && raw < 0.5 && !document.hidden) {
        slowAcc += raw; slowN++;
        if (slowN >= 90) {
          const avg = slowAcc / slowN; slowAcc = 0; slowN = 0;
          const cur = Math.min(G.dprCap, window.devicePixelRatio || 1);
          if (avg > 1 / 40 && cur > 1) { G.dprCap = Math.max(1, cur - 0.35); resize(); layoutLine(); }
        }
      }
      // 引っぱりや飛ぶところは細かく計算する
      const n = dt > 0.02 ? 2 : 1;
      for (let i = 0; i < n; i++) update(dt / n);
      render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  // テスト用の入口
  G.api = { startPull: () => startPull(), joinLine: (id, idx) => { const a = G.animals.find(x => x.id === id); if (a && a.mode === 'wait') joinLine(a, idx === undefined ? G.line.length : idx, 3); }, view, cam };
  init();
})();
