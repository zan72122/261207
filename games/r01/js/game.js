'use strict';
// 本体：状態・入力・組み立て・描画ループ

const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let DPR = 1, BG = null, TRAY = null, KIT = null, NEXTPIC = null;
const G = {
  ri: 0, R: null, parts: [], st: null, phase: 'build', t: 0, timeScale: 1,
  view: { ox: 0, oy: 0, sc: 1 }, slide: 1, sA: 1, sR: 1,
  bot: null, drag: null, flies: [], anims: [], timers: [], script: null,
  pauseT: 0, idleT: 0, nudgeT: 0, idleReactT: 4, items: [], held: null, itemA: 1,
  nextOn: false, nextA: 0, dancing: false, noteT: 0, img: {},
};
window.__g = G;

const later = (s, fn) => G.timers.push({ t: s, fn });
function run(gen) { const r = gen.next(); if (!r.done) G.anims.push(gen); }
const isOn = id => G.parts.some(q => q.p.id === id && q.state === 'on');
const available = q => q.p.needs.every(isOn);
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

// ---------- 部品の画像キャッシュ ----------
function partCanvas(p, sc, st) {
  const pad = 10, bw = (p.bb[2] - p.bb[0] + pad * 2) * sc, bh = (p.bb[3] - p.bb[1] + pad * 2) * sc;
  const c2 = document.createElement('canvas');
  c2.width = Math.max(2, Math.ceil(bw * DPR)); c2.height = Math.max(2, Math.ceil(bh * DPR));
  const c = c2.getContext('2d');
  c.setTransform(DPR * sc, 0, 0, DPR * sc, DPR * (bw / 2 - p.cx * sc), DPR * (bh / 2 - p.cy * sc));
  p.draw(c, st);
  return { cv: c2, w: bw, h: bh };
}
function tinted(src, col) {
  const c2 = document.createElement('canvas'); c2.width = src.width; c2.height = src.height;
  const c = c2.getContext('2d'); c.drawImage(src, 0, 0);
  c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, c2.width, c2.height);
  return c2;
}
function ghostOf(img) {
  const blue = tinted(img.cv, '#1f6fd6'), pale = tinted(img.cv, '#d4ebff');
  const c2 = document.createElement('canvas'); c2.width = img.cv.width; c2.height = img.cv.height;
  const c = c2.getContext('2d'), o = Math.max(2, 4 * DPR * L.U);
  for (let a = 0; a < 8; a++) c.drawImage(blue, Math.cos(a * Math.PI / 4) * o, Math.sin(a * Math.PI / 4) * o);
  c.globalAlpha = 0.92; c.drawImage(pale, 0, 0);
  return { cv: c2, w: img.w, h: img.h };
}
function buildCaches() {
  const R = G.R, st0 = newState(R), cells = trayCells(R.parts);
  G.cells = cells;
  for (const q of G.parts) {
    const p = q.p, cell = cells[q.k], bw = p.bb[2] - p.bb[0] + 20, bh = p.bb[3] - p.bb[1] + 20;
    q.thumbSc = Math.min(cell.w * 0.86 / bw, cell.h * 0.84 / bh, G.sA * 0.8);
    q.full = partCanvas(p, G.sA, st0);
    q.thumb = partCanvas(p, q.thumbSc, st0);
    q.ghost = ghostOf(q.full);
    q.shadow = { cv: tinted(q.full.cv, '#3a2410'), w: q.full.w, h: q.full.h };
  }
  TRAY = buildTray(R.parts, DPR);
  KIT = buildKitBox(R, DPR);
  const o = ROBOTS[1 - G.ri], s = L.btn.r * 1.5;
  NEXTPIC = { cv: robotPic(o, s, s, DPR), s };
}
function computeScales() {
  const bb = G.R.bb, U = L.U;
  G.sA = Math.min((L.groundA - 64 * U) / (-bb[1]), (L.W * 0.72) / (bb[2] - bb[0]), 1.62 * U);
  G.sR = Math.min(1.08 * U, (L.groundR - L.H * 0.2) / (-bb[1]));
}
function asmView() { const bb = G.R.bb; return { ox: L.W * 0.5 - (bb[0] + bb[2]) / 2 * G.sA, oy: L.groundA, sc: G.sA }; }
function rewView() { return { ox: L.W * 0.5, oy: L.groundR, sc: G.sR }; }

// ---------- ロボットの準備 ----------
function setupRobot(i) {
  G.ri = i; G.R = ROBOTS[i]; G.st = newState(G.R);
  G.parts = G.R.parts.map((p, k) => ({ p, k, state: 'tray', snapT: 9 }));
  G.bot = { x: 0, dir: 1, flip: 1, jy: 0, jv: 0, tilt: 0, sq: 0 };
  G.items = []; G.held = null; G.itemA = 1; G.robotFront = false; G.nextOn = false; G.nextA = 0; G.dancing = false;
  G.drag = null; G.flies = []; G.anims = []; G.timers = [];
  G.phase = 'build'; G.pauseT = 1.2; G.idleT = 0; G.idleReactT = 5;
  computeScales(); G.view = asmView(); G.slide = 1;
  buildCaches();
  G.script = (function* () { yield* wait(0.2); Snd.servo(0.2); yield* tw(G, 'slide', 0, 0.9); })();
  G.script.next();
}
function targetOf(q) { const v = G.view; return { x: v.ox + q.p.cx * v.sc, y: v.oy + q.p.cy * v.sc }; }
function cellCenter(q) { const c = G.cells[q.k]; return { x: c.x + c.w / 2, y: trayTop() + c.y + c.h / 2 }; }
function trayTop() { return L.trayY + G.slide * (L.trayH + 50 * L.U); }
function suggested() { return G.parts.find(q => q.state === 'tray' && available(q)); }

// ---------- 取り付け ----------
function attach(q) {
  q.state = 'on'; q.snapT = 0;
  Snd.click();
  const tg = targetOf(q);
  fxRing(tg.x, tg.y, 110 * L.U);
  G.bot.sq = 1; G.pauseT = 1.6; G.idleT = 0; G.idleReactT = 6;
  const done = G.parts.every(x => x.state === 'on');
  if (done) { later(0.2, () => { G.script = (G.R.kind === 'arm' ? reward1 : reward2)(); G.script.next(); }); return; }
  later(0.38, () => react(q.p.react));
}
function react(kind) {
  const st = G.st;
  switch (kind) {
    case 'clank': Snd.clank(); break;
    case 'spin': st.spin = 14; Snd.whirr(1.2); break;
    case 'track': st.spin = 12; Snd.whirr(1.3, 0.9); break;
    case 'motor': st.shake = 1; Snd.whirr(0.7, 0.8); break;
    case 'battery': run(shineA()); break;
    case 'power': run(flowA()); break;
    case 'eyes': if (st.power) run(eyesOn()); else Snd.ding(); break;
    case 'arm': run(armWave()); break;
    case 'lift': run(forkWave()); break;
    case 'beacon': Snd.ding(); run(beaconTest()); break;
  }
}

// ---------- 入力 ----------
function hitTray(x, y) {
  if (G.phase !== 'build' || G.slide > 0.05) return null;
  for (const q of G.parts) {
    if (q.state !== 'tray') continue;
    const c = G.cells[q.k], ty = trayTop();
    if (x >= c.x - 6 && x <= c.x + c.w + 6 && y >= ty + c.y - 30 * L.U && y <= ty + c.y + c.h + 10) return q;
  }
  return null;
}
function robotHit(x, y) {
  if (!G.parts.some(q => q.state === 'on')) return false;
  const v = G.view, b = G.bot, bb = G.R.bb;
  const xs = [v.ox + (b.x + bb[0] * b.flip) * v.sc, v.ox + (b.x + bb[2] * b.flip) * v.sc];
  return x > Math.min(...xs) && x < Math.max(...xs) && y > v.oy + (bb[1] + b.jy) * v.sc && y < v.oy + 10;
}
function onDown(e) {
  e.preventDefault(); Snd.init();
  if (G.drag) return;
  const x = e.clientX, y = e.clientY;
  const q = hitTray(x, y);
  if (q) {
    const cc = cellCenter(q);
    G.drag = { q, id: e.pointerId, fx: x, fy: y, x: cc.x, y: cc.y, sc: q.thumbSc };
    q.state = 'drag'; G.idleT = 0; Snd.pick();
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    return;
  }
  if (G.phase === 'reward' && G.nextOn && G.nextA > 0.5 && dist(x, y, L.btn.x, L.btn.y) < L.btn.r * 1.2) { goNext(); return; }
  if (robotHit(x, y)) poke();
}
function onMove(e) { const d = G.drag; if (d && e.pointerId === d.id) { d.fx = e.clientX; d.fy = e.clientY; G.idleT = 0; } }
function onUp(e) {
  const d = G.drag; if (!d || e.pointerId !== d.id) return;
  G.drag = null;
  const q = d.q, tg = targetOf(q), ok = available(q) && G.phase === 'build';
  if (ok && dist(d.x, d.y, tg.x, tg.y) < 300 * L.U) {
    G.flies.push({ q, x0: d.x, y0: d.y, s0: d.sc, x1: tg.x, y1: tg.y, s1: G.sA, t: 0, d: 0.14, on: true });
  } else {
    const cc = cellCenter(q);
    G.flies.push({ q, x0: d.x, y0: d.y, s0: d.sc, x1: cc.x, y1: cc.y, s1: q.thumbSc, t: 0, d: 0.32, on: false });
    Snd.back();
    if (!ok) G.nudgeT = 1.2;
  }
  q.state = 'fly';
}
function poke() {
  const st = G.st, b = G.bot;
  if (G.phase === 'reward' || G.phase === 'boot') {
    if (b.jy === 0) { b.jv = -380; Snd.beep(); run(blinkA()); }
  } else if (st.power) { Snd.beep(); st.spin = 5; if (st.eyes) run(blinkA()); b.sq = 1; }
  else { Snd.land(); b.sq = 1; }
}
function goNext() {
  G.nextOn = false; Snd.pick(); G.phase = 'leave'; G.dancing = false;
  if (G.held && G.held.kind === 'block') { G.held.held = false; G.held.y = -BLOCK / 2; }
  G.held = null;
  G.script = (function* () {
    yield* all(tw(G.st, 'claw', 0.4, 0.2), tw(G.bot, 'tilt', 0, 0.2));
    yield* turn(1); Snd.beep();
    yield* all(roll(halfWorld() + 420, 320), tw(G, 'itemA', 0, 1.2));
    Snd.drive(0);
    setupRobot(1 - G.ri);
  })();
  G.script.next();
}
cv.addEventListener('pointerdown', onDown, { passive: false });
cv.addEventListener('pointermove', onMove, { passive: false });
cv.addEventListener('pointerup', onUp);
cv.addEventListener('pointercancel', onUp);
document.addEventListener('touchstart', e => { Snd.init(); if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
document.addEventListener('touchend', () => Snd.init());
document.addEventListener('gesturestart', e => e.preventDefault());

// ---------- 更新 ----------
function update(dt) {
  G.t += dt; const st = G.st, b = G.bot; st.t += dt;
  for (let i = G.timers.length - 1; i >= 0; i--) { const tm = G.timers[i]; tm.t -= dt; if (tm.t <= 0) { G.timers.splice(i, 1); tm.fn(); } }
  for (let i = G.anims.length - 1; i >= 0; i--) if (G.anims[i].next(dt).done) G.anims.splice(i, 1);
  if (G.script) { const s = G.script; if (s.next(dt).done && G.script === s) G.script = null; }
  // ジャンプ
  b.jv += 2200 * dt; b.jy += b.jv * dt;
  if (b.jy >= 0) { if (b.jv > 350) { b.sq = 0.7; if (G.phase !== 'build') Snd.land(); } b.jy = 0; b.jv = 0; }
  b.sq *= Math.exp(-dt * 7);
  st.wheel += st.spin * dt; st.track += st.spin * 34 * dt; st.spin *= Math.exp(-dt * 1.6); if (Math.abs(st.spin) < 0.05) st.spin = 0;
  st.shake = Math.max(0, st.shake - dt * 1.4);
  if (st.beaconOn) st.beacon += dt * 6;
  if (st.eyes > 0 && Math.random() < dt * 0.25 && st.blink === 1) run(blinkA());
  for (const q of G.parts) q.snapT += dt;
  // 組み立て中の小さな動き（電気が通ったあと）
  if (G.phase === 'build' && st.power && !G.drag && G.idleT < 5.5) {
    G.idleReactT -= dt;
    if (G.idleReactT <= 0) {
      G.idleReactT = 4 + Math.random() * 3;
      const r = Math.random();
      if (r < 0.4) { st.spin = 4; Snd.whirr(0.5, 0.7); }
      else if (r < 0.7 && isOn('arm')) run(armTo(240, -170 + Math.random() * 40, 0.4, Math.random(), true));
      else if (r < 0.7 && isOn('lift')) run(forkTo(24 + Math.random() * 40, 0.5, true));
      else if (st.eyes) { run(blinkA()); Snd.beep(); }
    }
  }
  // ドラッグ
  const d = G.drag;
  if (d) {
    const q = d.q, tg = targetOf(q), U = L.U, ok = available(q);
    d.sc += (G.sA - d.sc) * Math.min(1, dt * 12);
    let gx = d.fx, gy = d.fy - 50 * U;
    if (ok) {
      const dd = dist(gx, gy, tg.x, tg.y), mag = 240 * U;
      if (dd < mag) { const k = (1 - dd / mag) * 0.6; gx += (tg.x - gx) * k; gy += (tg.y - gy) * k; }
    }
    const f = Math.min(1, dt * 24); d.x += (gx - d.x) * f; d.y += (gy - d.y) * f;
    d.near = ok ? Math.max(0, 1 - dist(d.x, d.y, tg.x, tg.y) / (300 * U)) : 0;
    if (ok && dist(d.x, d.y, tg.x, tg.y) < 64 * U) { G.drag = null; attach(q); }
  }
  for (let i = G.flies.length - 1; i >= 0; i--) {
    const f = G.flies[i]; f.t += dt;
    if (f.t >= f.d) { G.flies.splice(i, 1); if (f.on) attach(f.q); else f.q.state = 'tray'; }
  }
  // つかんだ荷物
  const h = G.held;
  if (h) {
    if (h.kind === 'block') { const w = wristPos(ARM1, st); h.x = b.x + b.flip * w[0]; h.y = b.jy + w[1] + GRIP; }
    else { h.x = b.x + b.flip * FORK_C; h.y = b.jy - Math.max(0, st.fork - 2); }
  }
  if (G.dancing) { G.noteT -= dt; if (G.noteT <= 0) { G.noteT = 0.45; const v = G.view; fxNote(v.ox + (b.x + (Math.random() - 0.5) * 200) * v.sc, v.oy - 330 * v.sc); } }
  G.pauseT -= dt; G.nudgeT -= dt;
  if (G.phase === 'build' && !G.drag) G.idleT += dt;
  G.nextA += ((G.nextOn ? 1 : 0) - G.nextA) * Math.min(1, dt * 3);
}

// ---------- 描画 ----------
function drawImg(c, img, x, y, s) { c.drawImage(img.cv, x - img.w * s / 2, y - img.h * s / 2, img.w * s, img.h * s); }
function drawRobot(c) {
  const v = G.view, b = G.bot, sc = v.sc, bb = G.R.bb;
  const on = G.parts.filter(q => q.state === 'on').sort((a, z) => a.p.z - z.p.z);
  if (!on.length) return;
  const sx = v.ox + b.x * sc;
  c.save(); c.translate(sx, v.oy); c.scale(1, 0.16);
  const w = (bb[2] - bb[0]) * sc * 0.5 * Math.max(0.6, 1 + b.jy / 500), cx = (bb[0] + bb[2]) / 2 * sc * b.flip;
  const g = c.createRadialGradient(cx, 0, 0, cx, 0, w); g.addColorStop(0, 'rgba(50,30,10,0.35)'); g.addColorStop(1, 'rgba(50,30,10,0)');
  c.fillStyle = g; circ(c, cx, 0, w); c.fill(); c.restore();
  c.save(); c.translate(sx, v.oy + b.jy * sc); c.rotate(b.tilt * b.flip);
  c.scale(sc * b.flip * (1 + 0.03 * b.sq), sc * (1 - 0.05 * b.sq));
  for (const q of on) {
    if (q.snapT < 0.3) { const k = 1 - q.snapT / 0.3; c.save(); c.translate(0, -12 * k * k); q.p.draw(c, G.st); c.restore(); }
    else q.p.draw(c, G.st);
  }
  c.restore();
}
function drawItems(c, front) {
  if (!G.items.length) return;
  const v = G.view;
  c.save(); c.globalAlpha = G.itemA; c.translate(v.ox, v.oy); c.scale(v.sc, v.sc);
  for (const it of G.items) {
    if (!!it.front !== front) continue;
    if (it.kind === 'block') drawBlock(c, it); else drawPallet(c, it);
  }
  c.restore();
}
function render(dt) {
  const c = ctx, U = L.U;
  c.setTransform(DPR, 0, 0, DPR, 0, 0);
  c.drawImage(BG, 0, 0, L.W, L.H);
  drawLive(c, G.t);
  c.drawImage(KIT, L.W * 0.022, L.wallY - 150 * U, KIT.width / DPR, KIT.height / DPR);
  drawItems(c, false);
  // ゴースト（はまる場所の輪郭）
  if (G.phase === 'build') {
    let gq = null, a = 0;
    if (G.drag && available(G.drag.q)) { gq = G.drag.q; a = 0.55 + 0.4 * G.drag.near + 0.1 * Math.sin(G.t * 8); }
    else if (!G.drag && G.pauseT <= 0) { gq = suggested(); a = 0.55 + 0.25 * Math.sin(G.t * 3.2); }
    if (gq) { const tg = targetOf(gq); c.globalAlpha = Math.max(0, Math.min(1, a)); drawImg(c, gq.ghost, tg.x, tg.y, 1); c.globalAlpha = 1; }
  }
  if (G.robotFront) { drawItems(c, true); drawRobot(c); }
  else { drawRobot(c); drawItems(c, true); }
  drawFX(c, dt);
  // トレイ
  if (G.slide < 0.999) {
    const ty = trayTop();
    c.drawImage(TRAY, L.trayX - 10 * U, ty - 4 * U, TRAY.width / DPR, TRAY.height / DPR);
    const sug = (G.phase === 'build' && G.pauseT <= 0) ? suggested() : null;
    for (const q of G.parts) {
      if (q.state !== 'tray') continue;
      const cc = cellCenter(q);
      let y = cc.y;
      if (q === sug) {
        const hopA = G.nudgeT > 0 ? 18 : 7;
        y -= Math.abs(Math.sin(G.t * (G.nudgeT > 0 ? 9 : 3.2))) * hopA * U;
        glow(c, cc.x, cc.y + 10 * U, G.cells[q.k].w * 0.6, 'rgba(255,250,200,A)', 0.75);
      }
      drawImg(c, q.thumb, cc.x, y, 1);
    }
    // 放っておいたときのヒント：部品の影が はまる場所まで すうっと動く
    if (sug && G.idleT > 6 && !G.drag) {
      const p = ((G.idleT - 6) % 3.4) / 1.8;
      if (p < 1) {
        const cc = cellCenter(sug), tg = targetOf(sug), e = ease(p);
        const s = (sug.thumbSc + (G.sA - sug.thumbSc) * e) / G.sA;
        c.globalAlpha = Math.sin(p * Math.PI) * 0.55;
        drawImg(c, sug.full, cc.x + (tg.x - cc.x) * e, cc.y + (tg.y - cc.y) * e - Math.sin(p * Math.PI) * 60 * U, s);
        c.globalAlpha = 1;
      }
    }
  }
  for (const f of G.flies) {
    const k = ease(Math.min(1, f.t / f.d)), s = (f.s0 + (f.s1 - f.s0) * k) / G.sA;
    drawImg(c, f.q.full, f.x0 + (f.x1 - f.x0) * k, f.y0 + (f.y1 - f.y0) * k, s);
  }
  if (G.drag) {
    const d = G.drag, s = d.sc / G.sA;
    c.globalAlpha = 0.22; drawImg(c, d.q.shadow, d.x + 12 * U, d.y + 22 * U, s); c.globalAlpha = 1;
    drawImg(c, d.q.full, d.x, d.y, s);
  }
  // つぎのロボットボタン
  if (G.nextA > 0.02) {
    const B = L.btn, s = (0.7 + 0.3 * G.nextA) * (1 + 0.04 * Math.sin(G.t * 3));
    c.save(); c.globalAlpha = G.nextA; c.translate(B.x, B.y); c.scale(s, s);
    circ(c, 4 * U, 8 * U, B.r); c.fillStyle = 'rgba(60,40,20,0.25)'; c.fill();
    circ(c, 0, 0, B.r); c.fillStyle = '#ffffff'; c.fill();
    c.lineWidth = 6 * U; c.strokeStyle = G.ri === 0 ? '#f2b705' : '#2f6fd6'; c.stroke();
    c.drawImage(NEXTPIC.cv, -NEXTPIC.s / 2, -NEXTPIC.s / 2, NEXTPIC.s, NEXTPIC.s);
    c.restore();
  }
}

// ---------- 起動とループ ----------
function resize() {
  const W = window.innerWidth, H = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  layout(W, H);
  BG = buildBG(DPR);
  if (G.R) {
    computeScales(); buildCaches();
    const v = (G.phase === 'build') ? asmView() : rewView();
    Object.assign(G.view, v);
    if (G.phase === 'boot') G.slide = 1;
  }
}
let last = 0;
function frame(ts) {
  const dt = Math.min(0.05, Math.max(0, (ts - last) / 1000 || 0)) * G.timeScale; last = ts;
  update(dt); render(dt);
  requestAnimationFrame(frame);
}
measureParts();
resize();
setupRobot(0);
window.addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 120); });
requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
