'use strict';
// ============================================================
//  まだだよ、ジャーン — 本体
// ============================================================
(() => {
  const { circ, ell, rrect, fs, clamp, lerp } = ART;
  const R = (a, b) => a + Math.random() * (b - a);
  const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const cv = document.getElementById('c');
  const g = cv.getContext('2d');

  // ---------------- 画面 ----------------
  let dpr = 1, cw = 0, ch = 0, sc = 1, ox = 0, oy = 0, dprCap = 2;
  let bgCanvas = null, frameCanvas = null;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    cw = window.innerWidth; ch = window.innerHeight;
    cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    sc = Math.min(cw / W, ch / H);
    ox = (cw - W * sc) / 2; oy = (ch - H * sc) / 2;
    bgCanvas = document.createElement('canvas'); bgCanvas.width = cv.width; bgCanvas.height = cv.height;
    const bg = bgCanvas.getContext('2d');
    bg.setTransform(sc * dpr, 0, 0, sc * dpr, ox * dpr, oy * dpr);
    BG.draw(bg);
    frameCanvas = document.createElement('canvas'); frameCanvas.width = cv.width; frameCanvas.height = cv.height;
    const fg = frameCanvas.getContext('2d');
    fg.setTransform(sc * dpr, 0, 0, sc * dpr, ox * dpr, oy * dpr);
    BG.frame(fg);
  }
  window.addEventListener('resize', resize);
  resize();
  const toWorld = (cx, cy) => ({ x: (cx - ox) / sc, y: (cy - oy) / sc });

  // ---------------- パーティクル ----------------
  const parts = [];
  const rings = [];
  const flowers = [];
  const PARTS = {
    bubble(x, y, kind, dur, s) { parts.push({ type: 'bubble', x, y, kind, life: 0, max: dur || 1.4, s: (s || 1) * 13 }); },
    puffAt(x, y, n, col) {
      for (let i = 0; i < n; i++) parts.push({ type: 'puff', x: x + R(-6, 6), y: y + R(-4, 4), vx: R(-40, 40), vy: R(-50, -10), life: 0, max: R(0.6, 1.1), s: R(6, 12), col });
    },
    steam(x, y) { parts.push({ type: 'puff', x, y, vx: R(-15, 15), vy: R(-70, -40), life: 0, max: 0.8, s: R(4, 7), col: '#ffffff' }); },
    sweatFly(x, y, n, drip) {
      for (let i = 0; i < n; i++) {
        const s = Math.random() < 0.5 ? -1 : 1;
        parts.push({ type: 'sweat', x: x + s * 14, y, vx: s * R(60, 160), vy: R(-260, -120), life: 0, max: 2.5, s: R(4, 6), drip: !!drip, floor: drip ? CAST.CON.y - 2 : R(560, 640) });
      }
    },
    feather(x, y) { parts.push({ type: 'feather', x, y, vx: R(-60, 60), vy: R(-200, -80), life: 0, max: 3.5, rot: R(0, 6), vr: R(-2, 2) }); },
  };
  CAST.bind(PARTS, SND);

  function burst(x, y, I) {
    const n = 10 + Math.round(46 * I);
    const cols = ['#ff6fa8', '#ffd84d', '#6cc6ff', '#7be08a', '#b18cff', '#ff9f4d'];
    for (let i = 0; i < n; i++) {
      const a = R(0, Math.PI * 2), sp = R(180, 520) * (0.6 + I);
      parts.push({ type: Math.random() < 0.65 ? 'note' : 'star', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, life: 0, max: R(0.9, 1.6) + I, s: R(9, 16) * (0.8 + I * 0.6), col: cols[i % cols.length], rot: R(-0.5, 0.5), vr: R(-4, 4), dbl: Math.random() < 0.3 });
    }
    const nr = 1 + Math.round(2 * I);
    for (let i = 0; i < nr; i++) rings.push({ x, y, life: -i * 0.12, max: 0.6 + 0.4 * I, R: 260 + 900 * I, w: 5 + 8 * I });
    if (I > 0.2) {
      const nc = Math.round(30 + 170 * I);
      for (let i = 0; i < nc; i++) parts.push({ type: 'confetti', x: R(-50, W + 50), y: R(-260, -10), vx: R(-40, 40), vy: R(60, 200), life: 0, max: 4 + I * 2.5, s: R(5, 9), col: cols[i % cols.length], rot: R(0, 6), vr: R(-8, 8) });
    }
  }
  function tapSpark(x, y) {
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; parts.push({ type: 'spark', x, y, vx: Math.cos(a) * 140, vy: Math.sin(a) * 140, life: 0, max: 0.35, s: 5 }); }
  }
  function feedNote(fromX, fromY) {
    const cols = ['#ff6fa8', '#ffd84d', '#6cc6ff', '#7be08a', '#b18cff'];
    parts.push({ type: 'feed', x: fromX, y: fromY, sx: fromX, sy: fromY, life: 0, max: R(0.45, 0.7), s: R(8, 11), col: cols[Math.floor(R(0, 5))], rot: R(-0.4, 0.4) });
  }
  function throwFlower(I) {
    const src = [...CAST.box, ...CAST.crowd][Math.floor(R(0, 24))];
    const tx = R(300, 900), ty = R(596, 632);
    const sx = src ? src.x : R(0, W), sy = src ? src.y : 800;
    flowers.push({ x: sx, y: sy, sx, sy, tx, ty, t: 0, dur: R(0.7, 1.1), landed: false, col: ['#ff6fa8', '#ff4f6a', '#ffd84d', '#b18cff', '#ffffff'][Math.floor(R(0, 5))], rot: R(-1, 1), alpha: 1 });
  }

  function updParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life += dt;
      if (p.life > p.max) { parts.splice(i, 1); continue; }
      switch (p.type) {
        case 'note': case 'star': p.vy += 260 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; break;
        case 'confetti': p.vy = Math.min(p.vy + 40 * dt, 170); p.x += (p.vx + Math.sin(p.life * 4 + p.rot) * 40) * dt; p.y += p.vy * dt; p.rot += p.vr * dt; break;
        case 'puff': p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.95; p.vy *= 0.95; break;
        case 'spark': p.x += p.vx * dt; p.y += p.vy * dt; break;
        case 'feather': p.vy = Math.min(p.vy + 200 * dt, 50); p.x += (p.vx + Math.sin(p.life * 3) * 60) * dt; p.vx *= 0.97; p.y += p.vy * dt; p.rot = Math.sin(p.life * 3) * 0.8; break;
        case 'sweat':
          p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.y > p.floor && p.vy > 0) {
            if (p.drip) { CAST.con.puddle = Math.min(1.6, CAST.con.puddle + 0.06); if (dripBudget > 0) { dripBudget -= 1; SND.drip(0.6, (p.x - 600) / 600); } }
            parts.splice(i, 1);
          }
          break;
        case 'feed': {
          const u = sm(p.life / p.max);
          p.x = lerp(p.sx, ball.x, u) + Math.sin(u * Math.PI) * 30; p.y = lerp(p.sy, ball.y, u) - Math.sin(u * Math.PI) * 60;
          if (p.life + dt > p.max) ball.gulp = 1;
          break;
        }
        case 'bubble': p.y -= 6 * dt; break;
      }
    }
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].life += dt; if (rings[i].life > rings[i].max) rings.splice(i, 1); }
    for (const f of flowers) {
      if (!f.landed) {
        f.t += dt; const u = clamp(f.t / f.dur, 0, 1);
        f.x = lerp(f.sx, f.tx, u); f.y = lerp(f.sy, f.ty, u) - Math.sin(u * Math.PI) * 220; f.rot += dt * 6;
        if (u >= 1) { f.landed = true; f.rot = R(-0.4, 0.4); }
      }
    }
  }
  function drawParts(g, layer) {
    for (const p of parts) {
      const a = 1 - clamp((p.life - p.max * 0.7) / (p.max * 0.3), 0, 1);
      if (layer === 'stage' && !(p.type === 'sweat')) continue;
      if (layer === 'top' && p.type === 'sweat') continue;
      g.globalAlpha = a;
      switch (p.type) {
        case 'note': ART.note(g, p.x, p.y, p.s, p.col, p.rot, p.dbl); break;
        case 'star': ART.star(g, p.x, p.y, p.s, p.col, p.rot); break;
        case 'feed': g.globalAlpha = 1; ART.note(g, p.x, p.y, p.s, p.col, p.rot); break;
        case 'confetti':
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.scale(1, Math.abs(Math.cos(p.life * 6 + p.rot)) + 0.15);
          g.fillStyle = p.col; g.fillRect(-p.s / 2, -p.s * 0.35, p.s, p.s * 0.7); g.restore(); break;
        case 'puff': {
          const s = p.s * (1 + p.life * 1.5);
          g.globalAlpha = a * 0.85;
          circ(g, p.x, p.y, s); fs(g, p.col, 'rgba(59,36,51,0.35)', 1.5);
          circ(g, p.x + s * 0.6, p.y + s * 0.2, s * 0.7); fs(g, p.col);
          break;
        }
        case 'spark': ART.star(g, p.x, p.y, p.s * (1 - p.life / p.max) + 2, '#fff6b0', p.life * 8); break;
        case 'sweat': ART.sweatDrop(g, p.x, p.y, p.s, Math.atan2(p.vy, p.vx) - Math.PI / 2 + Math.PI); break;
        case 'feather':
          g.save(); g.translate(p.x, p.y); g.rotate(p.rot);
          ell(g, 0, 0, 5, 16); fs(g, '#ffd2e6', OL, 1.3);
          g.beginPath(); g.moveTo(0, 18); g.lineTo(0, -14); g.lineWidth = 1; g.strokeStyle = OL; g.stroke();
          g.restore(); break;
        case 'bubble': {
          const u = p.life / p.max;
          const s = p.s * Math.min(1, p.life * 6) * (u > 0.85 ? 1 - (u - 0.85) / 0.15 : 1);
          if (s > 0.5) ART.bubble(g, p.x, p.y, s, p.kind, 1);
          break;
        }
      }
      g.globalAlpha = 1;
    }
  }
  function drawRings(g) {
    for (const r of rings) {
      if (r.life < 0) continue;
      const u = r.life / r.max;
      const rad = 30 + r.R * sm(u);
      g.globalAlpha = (1 - u) * 0.7;
      circ(g, r.x, r.y, rad); g.lineWidth = r.w * (1 - u) + 2; g.strokeStyle = '#fff6d0'; g.stroke();
      circ(g, r.x, r.y, rad * 0.92); g.lineWidth = r.w * 0.5 * (1 - u) + 1; g.strokeStyle = '#ff9fc4'; g.stroke();
      g.globalAlpha = 1;
    }
  }
  function drawFlowers(g, landed) {
    for (const f of flowers) {
      if (f.landed !== landed) continue;
      g.save(); g.globalAlpha = f.alpha; g.translate(f.x, f.y); g.rotate(f.rot);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(-6, 22); g.lineTo(6, 22); g.closePath(); fs(g, '#7be08a', OL, 1.5);
      for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.7; circ(g, Math.cos(a) * 8, Math.sin(a) * 8 - 2, 7); fs(g, f.col, OL, 1.5); circ(g, Math.cos(a) * 8, Math.sin(a) * 8 - 2, 2.5); fs(g, '#ffe27a'); }
      g.restore();
    }
  }

  // ---------------- 状態 ----------------
  const GRACE = 1.0;
  const G = {
    state: 'title', t: 0, st: 0,
    cycle: 0, cycleT0: 0, ev: null,
    h: 0, relI: 0, rel: 0, A: 3, relX: 600, relY: 300,
    down: false, fx: 600, fy: 400,
    touched: false, noTouch: 0, holds: 0, idleT: 0,
    shake: 0, shakeT: 0, flash: 0, open: 0,
    nextEvt: 0, creakAt: 0,
  };
  window.__G = G;
  let dripBudget = 3;
  const ball = { x: BALL_HOME.x, y: 360, r: 40, vis: 1, held: false, sq: 0, sqv: 0, I: 0, t: 0, face: 'normal', gulp: 0, pop: 0 };
  G.ball = ball;

  const Ifrom = (h) => h < 0.25 ? 0.04 : Math.min(1, Math.pow(h / 16, 0.8));
  G.Ifrom = Ifrom;

  function startCycle() {
    G.state = 'cycle'; G.st = 0;
    G.cycle++;
    G.touched = G.down;
    const lead = 0.08;
    G.cycleT0 = G.t + lead;
    const a0 = SND.now() + lead;
    const B = SND.BEAT;
    if (SND.ok()) { SND.tap(a0); SND.tap(a0 + 0.25 * B); }
    G.ev = SND.phrase((G.cycle - 1) % SND.PHRASE_N, a0 + 2 * B);
    G.lastMel = -99;
    ball.vis = 0; ball.pop = 1; ball.x = BALL_HOME.x; ball.y = BALL_HOME.y; ball.r = 8;
    CAST.resetGags(); CAST.resetCycle();
    for (const f of flowers) f.fade = true;
    SND.setShimmer(0);
  }
  function beatNow() { return (G.t - G.cycleT0) / SND.BEAT - 2; }

  function doRelease(I, natural) {
    G.state = 'after'; G.st = 0; G.rel = 0;
    G.relI = I; G.A = 2.6 + 3.8 * I;
    G.relX = ball.x; G.relY = ball.y;
    SND.finale(I);
    SND.setShimmer(0);
    G.shake = 4 + 34 * I; G.shakeT = 0; G.flash = 0.25 + 0.65 * I;
    burst(ball.x, ball.y, I);
    CAST.onRelease(I, ball.x, ball.y);
    ball.vis = 0; ball.held = false;
    if (natural && !G.touched) G.noTouch++; else G.noTouch = 0;
    if (!natural && G.h > 1.5) G.holds++;
    G.flowersToThrow = I > 0.45 ? Math.round(3 + 10 * I) : 0;
    G.flowerAcc = 0;
  }

  // ---------------- 入力 ----------------
  const ptrs = new Map();
  function onDown(e) {
    e.preventDefault();
    SND.unlock();
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const w = toWorld(e.clientX, e.clientY);
    G.fx = w.x; G.fy = w.y; G.lastPtr = e.pointerId;
    const was = G.down;
    G.down = true; G.touched = true; G.noTouch = 0;
    tapSpark(w.x, w.y);
    if (G.state === 'title') { G.state = 'opening'; G.st = 0; SND.applause(SND.now() + 0.1, 2.2, 40, 0.35); return; }
    if (G.state === 'idle') { startCycle(); }
    if (!was && ball.vis > 0.3 && (G.state === 'cycle' || G.state === 'poised' || G.state === 'idle')) SND.squish(0.8);
  }
  function onMove(e) {
    if (!ptrs.has(e.pointerId)) return;
    e.preventDefault();
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (e.pointerId === G.lastPtr || ptrs.size === 1) { const w = toWorld(e.clientX, e.clientY); G.fx = w.x; G.fy = w.y; G.lastPtr = e.pointerId; }
  }
  function onUp(e) {
    SND.unlock();
    if (!ptrs.has(e.pointerId)) return;
    ptrs.delete(e.pointerId);
    if (ptrs.size === 0) { G.down = false; }
    else { const [id, p] = [...ptrs.entries()][ptrs.size - 1]; G.lastPtr = id; const w = toWorld(p.x, p.y); G.fx = w.x; G.fy = w.y; }
  }
  cv.addEventListener('pointerdown', onDown, { passive: false });
  window.addEventListener('pointermove', onMove, { passive: false });
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  document.addEventListener('touchend', () => SND.unlock(), { passive: true });
  ['touchstart', 'touchmove', 'touchend', 'gesturestart'].forEach(ev => document.addEventListener(ev, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }));
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { ptrs.clear(); G.down = false; SND.suspend(); }
    else SND.resume();
  });

  // ---------------- 更新 ----------------
  const M = {};
  function update(dt) {
    G.t += dt; G.st += dt;
    dripBudget = Math.min(3, dripBudget + dt * 2.5);
    const t = G.t;
    M.t = t; M.down = G.down;
    // 状態遷移
    if (G.state === 'opening') {
      G.open = sm(G.st / 1.6);
      if (G.st > 1.8) { G.open = 1; startCycle(); }
    }
    if (G.state === 'cycle') {
      const b = beatNow();
      if (b >= SND.CLIMAX_BEAT) {
        G.state = G.down ? 'hold' : 'poised'; G.st = 0; G.h = 0;
      }
    }
    if (G.state === 'poised') {
      if (G.down) { G.state = 'hold'; G.st = 0; G.h = 0; }
      else if (G.st > (G.cycle <= 1 ? GRACE * 1.6 : GRACE)) doRelease(0.04, true);
    }
    if (G.state === 'hold') {
      G.h += dt;
      if (!G.down) doRelease(Ifrom(G.h), false);
    }
    if (G.state === 'after') {
      G.rel += dt;
      if (G.flowersToThrow > 0 && G.rel > 0.7) {
        G.flowerAcc += dt * 9;
        while (G.flowerAcc > 1 && G.flowersToThrow > 0) { G.flowerAcc -= 1; G.flowersToThrow--; throwFlower(G.relI); }
      }
      if (G.rel > G.A) {
        if (G.noTouch >= 3) { G.state = 'idle'; G.st = 0; G.idleT = 0; }
        else startCycle();
      }
    }
    if (G.state === 'idle') {
      G.idleT += dt;
      if (Math.floor(G.idleT / 7) !== G.lastTune && G.idleT > 2) { G.lastTune = Math.floor(G.idleT / 7); SND.tune(0.5); }
    }
    // M を組み立て
    let mode = G.state;
    if (G.state === 'cycle') { M.beat = beatNow(); mode = M.beat < 0 ? 'intro' : 'play'; }
    if (G.state === 'after') mode = G.rel < 0.7 ? 'blast' : 'after';
    M.mode = mode;
    M.h = G.state === 'hold' ? G.h : 0;
    M.ten = clamp(M.h / 14, 0, 1);
    M.rel = G.rel; M.I = G.relI; M.A = G.A; M.rx = G.relX; M.ry = G.relY;

    // ---- ボール ----
    ball.t += dt;
    const holdLike = G.state === 'hold' || G.state === 'poised';
    let tr = 40, home = { x: BALL_HOME.x, y: BALL_HOME.y };
    if (G.state === 'title' || G.state === 'opening') { home = { x: 600, y: 380 + Math.sin(t * 2.4) * 10 }; tr = 46; ball.vis = 1; }
    if (G.state === 'opening') { const u = sm(G.st / 1.6); home = { x: 600, y: lerp(380, BALL_HOME.y, u) }; }
    if (G.state === 'cycle') {
      const b = M.beat;
      tr = b < 0 ? 12 : 14 + 38 * sm(b / SND.CLIMAX_BEAT);
      ball.vis = Math.min(1, ball.vis + dt * 4);
      home.y += Math.sin(t * 3) * 4;
    }
    if (holdLike) {
      const I = Ifrom(G.h);
      tr = 52 + (G.state === 'hold' ? 40 * I : Math.sin(G.st * 10) * 3);
      ball.I = G.state === 'hold' ? I : 0;
    } else ball.I = 0;
    if (G.state === 'idle') { home.y += Math.sin(t * 2.2) * 8; tr = 46; ball.vis = Math.min(1, ball.vis + dt * 3); }
    ball.held = G.down && ball.vis > 0.3 && (G.state === 'cycle' || holdLike || G.state === 'idle');
    // ヒントの手で押している（デモ）
    const hint = hintState();
    G.hint = hint;
    let tx = home.x, ty = home.y;
    if (ball.held) { tx = G.fx; ty = G.fy - ball.r * 0.45; }
    tx = clamp(tx, 40, W - 40); ty = clamp(ty, 40, H - 40);
    const fol = ball.held ? 22 : 6;
    ball.x += (tx - ball.x) * Math.min(1, dt * fol);
    ball.y += (ty - ball.y) * Math.min(1, dt * fol);
    ball.r += (tr - ball.r) * Math.min(1, dt * 6);
    if (ball.gulp > 0) { ball.gulp = Math.max(0, ball.gulp - dt * 5); }
    const demo = (G.state === 'idle' || G.state === 'title') && hint && hint.press > 0.5;
    const pressed = ball.held || demo;
    const sqT = pressed ? 1 : 0;
    ball.sqv += ((sqT - ball.sq) * 260 - ball.sqv * 14) * dt;
    ball.sq += ball.sqv * dt;
    ball.face = pressed ? 'strain' : (G.state === 'idle' || G.state === 'title' ? 'happy' : 'normal');
    M.bx = ball.x; M.by = ball.y; M.br = ball.r;

    // ---- 演奏中：音符がボールへ ----
    if (G.state === 'cycle' && G.ev && M.beat >= 0) {
      for (const mb of G.ev.mel) {
        if (mb > G.lastMel && mb <= M.beat) {
          G.lastMel = mb;
          const src = CAST.mus[Math.floor(R(0, CAST.mus.length))];
          if (src.hx) feedNote(src.hx, src.hy - 10);
          if (Math.random() < 0.5) { const s2 = CAST.mus[Math.floor(R(0, CAST.mus.length))]; if (s2.hx) feedNote(s2.hx, s2.hy - 10); }
        }
      }
      if (M.beat >= 6 && Math.random() < dt * 14) { const s3 = CAST.mus[Math.floor(R(0, CAST.mus.length))]; if (s3.hx) feedNote(s3.hx, s3.hy - 10); }
    }

    // ---- 気まずい空気の音 ----
    if (SND.ok()) {
      if (G.state === 'hold') {
        SND.setRoom(0.02 + 0.05 * M.ten);
        const cym = CAST.mus.find(m => m.role === 'cym');
        SND.setShimmer(G.h > 1.5 ? clamp(cym.trem * 0.035 * (0.6 + 0.4 * Math.random()), 0, 0.06) : 0);
        if (G.h > 2 && t > G.creakAt) { G.creakAt = t + R(2.5, 6) * (1.3 - M.ten * 0.6); SND.creak(0.5 + 0.4 * M.ten, R(-0.8, 0.8)); }
      } else if (G.state === 'title' || G.state === 'idle') {
        SND.setRoom(0.012);
        if (G.state === 'idle' && t > G.creakAt) { G.creakAt = t + R(3, 7); if (Math.random() < 0.6) SND.mumble(0.12, R(-0.8, 0.8)); else SND.whisper(0.08, R(-0.8, 0.8)); }
      } else SND.setRoom(0.006);
    }

    CAST.update(dt, M);
    updParts(dt);
    for (let i = flowers.length - 1; i >= 0; i--) { const f = flowers[i]; if (f.fade) { f.alpha -= dt * 2; if (f.alpha <= 0) flowers.splice(i, 1); } }
    G.flash = Math.max(0, G.flash - dt * 1.8);
    G.shakeT += dt;
  }

  // ヒントの手
  function hintState() {
    const t = G.t;
    if (G.state === 'title') {
      const c = (t % 1.6) / 1.6;
      const press = c > 0.35 && c < 0.6 ? 1 : 0;
      return { x: ball.x + 6, y: ball.y + 18 - (press ? 0 : 14) + (c < 0.35 ? (0.35 - c) * 80 : 0), a: 1, press };
    }
    if (G.state === 'idle') {
      const c = G.idleT % 3.6;
      let a = 1, off = 0, press = 0;
      if (c < 0.6) { off = (0.6 - c) / 0.6 * 120; a = c / 0.6; }
      else if (c < 2.8) { press = 1; }
      else if (c < 3.3) { off = (c - 2.8) / 0.5 * 120; a = 1 - (c - 2.8) / 0.5; }
      else a = 0;
      return { x: ball.x + 4 + off * 0.6, y: ball.y + ball.r * 0.45 + off, a, press };
    }
    const need = G.holds === 0 || G.noTouch >= 1;
    if (!need || G.down) return null;
    if (G.state === 'cycle' && M.beat > 3) {
      const u = clamp((M.beat - 3) / 1.5, 0, 1);
      return { x: ball.x + 4 + (1 - u) * 70, y: ball.y + ball.r * 0.45 + (1 - u) * 110, a: u, press: u >= 1 ? 1 : 0 };
    }
    if (G.state === 'poised') return { x: ball.x + 4, y: ball.y + ball.r * 0.45, a: 1, press: 1 };
    return null;
  }

  // ---------------- 描画 ----------------
  function render() {
    // ゆれ
    let sx = 0, sy = 0;
    if (G.shake > 0) {
      const dec = Math.exp(-G.shakeT * (3.2 - G.relI * 1.6));
      const a = G.shake * dec;
      sx = Math.sin(G.t * 61) * a + Math.sin(G.t * 37) * a * 0.4;
      sy = Math.cos(G.t * 53) * a * 0.7;
      if (a < 0.2) G.shake = 0;
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#1a0610'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(bgCanvas, sx * sc * dpr, sy * sc * dpr);
    g.setTransform(sc * dpr, 0, 0, sc * dpr, (ox + sx * sc) * dpr, (oy + sy * sc) * dpr);

    const showStage = G.state !== 'title';
    // 舞台
    const curtain = G.state === 'title' || G.state === 'opening';
    g.save(); g.beginPath();
    if (curtain) g.rect(BG.STAGE.x0, BG.STAGE.top, BG.STAGE.x1 - BG.STAGE.x0, BG.STAGE.lip - BG.STAGE.top);
    else g.rect(BG.STAGE.x0 - 24, BG.STAGE.top, BG.STAGE.x1 - BG.STAGE.x0 + 48, BG.STAGE.lip - BG.STAGE.top + 10);
    g.clip();
    if (G.state !== 'title') {
      CAST.drawStage(g, M);
      drawFlowers(g, true);
      drawParts(g, 'stage');
      CAST.drawConductor(g, M);
    }
    g.restore();
    if (G.state !== 'title') { CAST.drawFlying(g, M); drawFlowers(g, false); }
    if (G.state === 'title' || G.state === 'opening') {
      BG.mainCurtain(g, G.state === 'title' ? 0 : G.open, G.t);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(frameCanvas, sx * sc * dpr, sy * sc * dpr);
      g.setTransform(sc * dpr, 0, 0, sc * dpr, (ox + sx * sc) * dpr, (oy + sy * sc) * dpr);
    }
    CAST.drawBoxes(g, M);
    CAST.drawCrowd(g, M);
    // 客席はすこし暗く
    let gr = g.createLinearGradient(0, 660, 0, H + 60);
    gr.addColorStop(0, 'rgba(20,0,12,0.05)'); gr.addColorStop(1, 'rgba(20,0,12,0.35)');
    g.fillStyle = gr; g.fillRect(-400, 660, W + 800, H);
    // 待っている間：会場がうす暗くなり、ボールにスポット
    const dim = G.state === 'hold' ? 0.12 + 0.3 * M.ten : (G.state === 'poised' ? 0.1 : 0);
    G.dim = lerp(G.dim || 0, dim, 0.08);
    if (G.dim > 0.01) {
      const rg = g.createRadialGradient(ball.x, ball.y, ball.r * 0.8, ball.x, ball.y, ball.r * 4 + 120);
      rg.addColorStop(0, 'rgba(10,0,25,0)'); rg.addColorStop(1, 'rgba(10,0,25,' + G.dim.toFixed(3) + ')');
      g.fillStyle = rg; g.fillRect(-400, -300, W + 800, H + 600);
    }
    drawRings(g);
    // ボール
    if (ball.vis > 0.01) {
      const popS = ball.pop > 0 ? 1 : 1;
      const r = ball.r * (1 + ball.gulp * 0.12);
      const jitA = G.state === 'hold' ? 1 + 6 * ball.I : (G.state === 'poised' ? 1 : 0);
      const jx = jitA ? (Math.random() - 0.5) * jitA : 0, jy = jitA ? (Math.random() - 0.5) * jitA : 0;
      g.globalAlpha = ball.vis;
      ART.ball(g, {
        x: ball.x + jx, y: ball.y + jy + ball.sq * r * 0.1, r: r * popS, sqx: 1 + ball.sq * 0.14, sqy: 1 - ball.sq * 0.16,
        I: ball.I, held: ball.held, t: ball.t, face: ball.face, look: { x: 0, y: 0 }
      });
      g.globalAlpha = 1;
    }
    drawParts(g, 'top');
    // ヒントの手
    const hs = G.hint;
    if (hs && hs.a > 0.01) ART.hand(g, hs.x, hs.y, 0.9, hs.a * 0.92, hs.press ? 0.6 + Math.sin(G.t * 8) * 0.4 : 0);
    // フラッシュ
    if (G.flash > 0.01) {
      g.fillStyle = 'rgba(255,250,235,' + Math.min(0.85, G.flash).toFixed(3) + ')';
      g.fillRect(-400, -300, W + 800, H + 600);
    }
  }

  // ---------------- ループ ----------------
  let last = performance.now();
  // 重い端末では解像度を少しずつ下げる（なめらかさ優先）
  let perfAcc = 0, perfN = 0;
  function watchPerf(ms) {
    if (window.__noAdapt || G.state === 'title' || document.hidden || ms > 200) return;
    perfAcc += ms; perfN++;
    if (perfN >= 90) {
      const avg = perfAcc / perfN; perfAcc = 0; perfN = 0;
      if (avg > 24 && dprCap > 1 && Math.min(window.devicePixelRatio || 1, dprCap) > 1) { dprCap = Math.max(1, Math.min(window.devicePixelRatio || 1, dprCap) - 0.35); resize(); G.dprCap = dprCap; }
    }
  }
  function frame(now) {
    if (window.__pause) { last = now; requestAnimationFrame(frame); return; }
    watchPerf(now - last);
    let dt = (now - last) / 1000; last = now;
    if (dt > 0.1) dt = 0.1;
    if (dt < 0) dt = 0;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  // テスト用（時間を進める・中身を見る）
  window.__dbg = () => ({ parts: parts.length, rings: rings.length, flowers: flowers.length, confetti: parts.filter(p => p.type === 'confetti').length, notes: parts.filter(p => p.type === 'note' || p.type === 'star').length, shake: G.shake, flash: G.flash, ball: { x: ball.x, y: ball.y, r: ball.r, held: ball.held, vis: ball.vis, I: ball.I }, dpr });
  window.__step = (sec, fps) => { fps = fps || 60; const n = Math.round(sec * fps); for (let i = 0; i < n; i++) update(1 / fps); render(); };
  update(0.016);
  requestAnimationFrame(frame);
})();
