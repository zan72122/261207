'use strict';
// 本体：状態・入力・組み立て・描画ループ

const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let DPR = 1, BG = null, TRAY = null, KIT = null, NEXTPIC = null, VIG = null;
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
    q.flash = tinted(q.full.cv, '#fffbea');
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
  G.parts = G.R.parts.map((p, k) => ({ p, k, state: 'tray', snapT: 9, flashT: 9, ox: 0, oy: 0 }));
  G.shake = { t: 9, a: 0 }; G.thud = { t: 9, a: 0 }; G.whiteT = 9;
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
const easeIn = t => t * t * t;
// 勢いよく吸いこまれる（だんだん速く）。差しこみ型は「横に来て→ぐっと押しこむ」
function suckIn(q, x0, y0, s0) {
  const tg = targetOf(q), J = q.p.joint, sc = G.view.sc, pre = J && J.pre;
  const px = pre ? tg.x + pre[0] * sc : tg.x, py = pre ? tg.y + pre[1] * sc : tg.y;
  const d0 = Math.min(0.17, 0.07 + dist(x0, y0, px, py) / (2400 * L.U));
  q.state = 'fly';
  if (pre && J.preMode === 'push') {
    G.flies.push({ q, x0, y0, s0, x1: px, y1: py, s1: G.sA, t: 0, d: d0, sk: true, ease: easeIn, then: () => {
      G.flies.push({ q, x0: px, y0: py, s0: G.sA, x1: px, y1: py, s1: G.sA, t: 0, d: 0.12, sk: true, then: () => {
        G.flies.push({ q, x0: px, y0: py, s0: G.sA, x1: tg.x, y1: tg.y, s1: G.sA, t: 0, d: 0.09, sk: true, ease: easeIn, then: () => attach(q) });
      } });
    } });
  } else G.flies.push({ q, x0, y0, s0, x1: px, y1: py, s1: G.sA, t: 0, d: d0, sk: true, ease: easeIn, then: () => attach(q) });
}
// 「バコンッ」：大きさ k に比例して、ゆれ・沈み込み・光・欠片
function attach(q) {
  const J = q.p.joint, k = q.p.k, U = L.U, st = G.st;
  q.state = 'on'; q.snapT = 0; q.flashT = 0;
  if (J && J.pre && J.preMode === 'lock') { q.ox = J.pre[0]; q.oy = J.pre[1]; } else { q.ox = 0; q.oy = 0; }
  Snd.bang(k);
  G.shake = { t: 0, a: (2 + 13 * k) * U };
  G.thud = { t: 0, a: 1 + 7 * k };
  G.bot.sq = 0.3 + 1.3 * k;
  burst(q, k);
  G.pauseT = 2.1 + 0.6 * k; G.idleT = 0; G.idleReactT = 6;
  const done = G.parts.every(x => x.state === 'on');
  if (done) G.whiteT = 0;
  // 2段目：回して／すべらせて「カチリ」とロック
  if (J && J.twist) {
    st[J.twist.key] = 0;
    later(0.34, () => { run(tw(st, J.twist.key, J.twist.ang, 0.16)); later(0.16, () => { Snd.lock(); lockSpark(q); }); });
  }
  if (J && J.pre && J.preMode === 'lock') later(0.34, () => { run(all(tw(q, 'ox', 0, 0.16), tw(q, 'oy', 0, 0.16))); later(0.16, () => { Snd.lock(); lockSpark(q); }); });
  if (done) { later(1.0, () => { G.script = (G.R.kind === 'arm' ? reward1 : reward2)(); G.script.next(); }); return; }
  later(1.05, () => react(q.p.react));
}
const SHARD = ['#ffffff', '#fff3b0', '#ffd24a', '#d5dbe2', '#9aa3ad'];
function jointScreen(q, x, y) { const v = G.view; return [v.ox + (x + q.ox) * v.sc, v.oy + (y + q.oy) * v.sc]; }
function burst(q, k) {
  const J = q.p.joint, U = L.U;
  let pts, cx, cy;
  if (J) { pts = J.pts; cx = J.cx; cy = J.cy; }
  else { pts = []; for (let x = q.p.bb[0]; x <= q.p.bb[2]; x += 8) pts.push([x, q.p.bb[3] - 4]); cx = q.p.cx; cy = q.p.bb[3] - 4; }
  const [sx, sy] = jointScreen(q, cx, cy);
  const n = Math.round(6 + 34 * k);
  for (let i = 0; i < n; i++) {
    const p = pts[Math.floor(Math.random() * pts.length)], [px, py] = jointScreen(q, p[0], p[1]);
    const a = Math.atan2(py - sy, px - sx) + (Math.random() - 0.5) * 1.4 + (J ? 0 : -Math.PI / 2 * Math.random());
    const sp = (160 + Math.random() * 360) * U * (0.6 + 0.7 * k);
    const col = Math.random() < 0.3 && J && J.mat ? J.mat : SHARD[Math.floor(Math.random() * SHARD.length)];
    fxShard(px, py, Math.cos(a) * sp, Math.sin(a) * sp - (120 + 260 * Math.random()) * U * (0.4 + k), (4 + Math.random() * 6) * U * (0.7 + 0.9 * k), col);
  }
  const ns = Math.round(5 + 9 * k);
  for (let i = 0; i < ns; i++) fxStreak(sx, sy, i * Math.PI * 2 / ns + Math.random() * 0.3, (40 + 150 * k) * U);
  fxRing(sx, sy, (40 + 160 * k) * U);
}
function lockSpark(q) { const J = q.p.joint, [x, y] = jointScreen(q, J.cx, J.cy); fxSpark(x, y, 46 * L.U); }

function react(kind) {
  const st = G.st;
  switch (kind) {
    case 'clank': Snd.clank(); break;
    case 'spin': st.spin = 14; Snd.whirr(1.2); break;
    case 'track': st.spin = 12; Snd.whirr(1.3, 0.9); break;
    case 'motor': st.shake = 1; Snd.whirr(0.7, 0.8); break;
    case 'battery': run(shineA()); break;
    case 'power': run(flowA()); break;
    case 'arm': run(armWave()); break;
    case 'lift': run(forkWave()); break;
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
  if (ok && dist(d.x, d.y, tg.x, tg.y) < 300 * L.U) { suckIn(q, d.x, d.y, d.sc); return; }
  const cc = cellCenter(q);
  G.flies.push({ q, x0: d.x, y0: d.y, s0: d.sc, x1: cc.x, y1: cc.y, s1: q.thumbSc, t: 0, d: 0.32, then: () => { q.state = 'tray'; } });
  Snd.back();
  if (!ok) G.nudgeT = 1.2;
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
  for (const q of G.parts) { q.snapT += dt; q.flashT += dt; }
  G.shake.t += dt; G.thud.t += dt; G.whiteT += dt;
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
    if (ok && dist(d.x, d.y, tg.x, tg.y) < 80 * U) { G.drag = null; suckIn(q, d.x, d.y, d.sc); }
  }
  for (let i = G.flies.length - 1; i >= 0; i--) {
    const f = G.flies[i]; f.t += dt;
    if (f.t >= f.d) { G.flies.splice(i, 1); if (f.then) f.then(); }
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
  const th = G.thud.t < 1 ? G.thud.a * Math.exp(-G.thud.t * 8) * Math.cos(G.thud.t * 24) : 0;
  c.save(); c.translate(sx, v.oy + (b.jy + th) * sc); c.rotate(b.tilt * b.flip);
  c.scale(sc * b.flip * (1 + 0.03 * b.sq), sc * (1 - 0.05 * b.sq));
  for (const q of on) {
    const p = q.p, J = p.joint;
    c.save(); c.translate(q.ox, q.oy);
    if (q.snapT < 0.9) {
      // 衝撃で奥まで沈んで、跳ね返る
      const e = Math.exp(-q.snapT * 9) * Math.cos(q.snapT * 32), dep = 3 + 11 * p.k;
      if (J && J.pulse) { const s2 = 1 + (0.06 + 0.12 * p.k) * e; c.translate(J.pulse[0], J.pulse[1]); c.scale(s2, s2); c.translate(-J.pulse[0], -J.pulse[1]); }
      else if (J && J.dir) c.translate(J.dir[0] * e * dep, J.dir[1] * e * dep);
      else c.translate(0, e * dep);
    }
    p.draw(c, G.st);
    // はまった部品全体が一瞬光る
    if (q.flashT < 0.34 && q.flash) {
      const w = q.full.w / G.sA, h = q.full.h / G.sA;
      c.globalAlpha = (0.55 + 0.4 * p.k) * Math.pow(1 - q.flashT / 0.34, 1.5);
      c.drawImage(q.flash, p.cx - w / 2, p.cy - h / 2, w, h); c.globalAlpha = 1;
    }
    c.restore();
  }
  if (G.phase === 'build') drawSockets(c);
  c.restore();
}
// まだ付いていない部品の受け口（へこみ／バヨネットの軸）
function drawSockets(c) {
  for (const q of G.parts) {
    if (q.state === 'on' || !q.p.joint) continue;
    for (const s of q.p.joint.shapes) {
      if (!isOn(s.host)) continue;
      if (s.bay) drawBayKey(c, s.bay.cx, s.bay.cy, s.bay.poly, 0); else drawCavity(c, s.sock);
    }
  }
}
// いま付けたい部品の受け口を光らせる（ロボット座標で）
function robotSpace(c, fn) {
  const v = G.view, b = G.bot;
  c.save(); c.translate(v.ox + b.x * v.sc, v.oy + b.jy * v.sc); c.scale(v.sc * b.flip, v.sc); fn(); c.restore();
}
function activeJoint() {
  if (G.phase !== 'build') return null;
  if (G.drag && available(G.drag.q)) return G.drag.q;
  const f = G.flies.find(f => f.sk);
  if (f) return f.q;
  if (!G.drag && G.pauseT <= 0) return suggested();
  return null;
}
function plugGlow(c, q, x, y, sc, a) {
  const p = q.p, J = p.joint; if (!J) return;
  c.save(); c.translate(x, y); c.scale(sc, sc); c.translate(-p.cx, -p.cy);
  for (const s of J.shapes) glowPolys(c, s.plug, a, 2.2 / Math.max(0.6, sc / G.sA));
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
  let shx = 0, shy = 0;
  if (G.shake && G.shake.t < 0.6) {
    const e = G.shake.a * Math.exp(-G.shake.t * 11);
    shx = e * Math.sin(G.shake.t * 95); shy = e * Math.cos(G.shake.t * 83);
    c.fillStyle = '#e9d7bb'; c.fillRect(0, 0, L.W, L.H);
    c.setTransform(DPR, 0, 0, DPR, shx * DPR, shy * DPR);
  }
  c.drawImage(BG, 0, 0, L.W, L.H);
  drawLive(c, G.t);
  c.drawImage(KIT, L.W * 0.022, L.wallY - 150 * U, KIT.width / DPR, KIT.height / DPR);
  drawItems(c, false);
  // ゴースト（はまる場所の輪郭）
  if (G.phase === 'build') {
    let gq = null, a = 0;
    const sf = G.flies.find(f => f.sk);
    if (G.drag && available(G.drag.q)) { gq = G.drag.q; a = 0.55 + 0.4 * G.drag.near + 0.1 * Math.sin(G.t * 8); }
    else if (sf) { gq = sf.q; a = 0.95; }
    else if (!G.drag && G.pauseT <= 0) { gq = suggested(); a = 0.55 + 0.25 * Math.sin(G.t * 3.2); }
    if (gq) { const tg = targetOf(gq); c.globalAlpha = Math.max(0, Math.min(1, a)); drawImg(c, gq.ghost, tg.x, tg.y, 1); c.globalAlpha = 1; }
  }
  if (G.robotFront) { drawItems(c, true); drawRobot(c); }
  else { drawRobot(c); drawItems(c, true); }
  // はめる形の強調：近づくほど周りを少し暗くし、受け口を光らせる
  const aq = activeJoint();
  if (aq && aq.p.joint) {
    const J = aq.p.joint, v = G.view, near = G.drag && G.drag.q === aq ? G.drag.near : (aq.state === 'fly' ? 1 : 0);
    if (near > 0.05) {
      const jx = v.ox + J.cx * v.sc, jy = v.oy + J.cy * v.sc;
      c.globalAlpha = 0.34 * near * near; c.drawImage(VIG, jx - L.W - 20, jy - L.H - 20, 2 * L.W + 40, 2 * L.H + 40); c.globalAlpha = 1;
    }
    const a = (G.drag || aq.state === 'fly') ? 0.6 + 0.4 * near + 0.15 * Math.sin(G.t * 10) : 0.45 + 0.3 * Math.sin(G.t * 4);
    robotSpace(c, () => { for (const s of J.shapes) if (isOn(s.host)) glowPolys(c, s.sock, Math.min(1, a), 2.2 + 1.8 * near); });
  }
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
    const k = (f.ease || ease)(Math.min(1, f.t / f.d)), s = (f.s0 + (f.s1 - f.s0) * k) / G.sA;
    const x = f.x0 + (f.x1 - f.x0) * k, y = f.y0 + (f.y1 - f.y0) * k;
    drawImg(c, f.q.full, x, y, s);
    if (f.sk) plugGlow(c, f.q, x, y, s * G.sA, 1);
  }
  if (G.drag) {
    const d = G.drag, s = d.sc / G.sA;
    c.globalAlpha = 0.22; drawImg(c, d.q.shadow, d.x + 12 * U, d.y + 22 * U, s); c.globalAlpha = 1;
    drawImg(c, d.q.full, d.x, d.y, s);
    if (available(d.q)) plugGlow(c, d.q, d.x, d.y, d.sc, 0.55 + 0.45 * d.near + 0.12 * Math.sin(G.t * 10));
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

// 周辺を暗くするビネット（小さく描いて拡大＝軽い）
function buildVig() {
  const w = 192, h = Math.round(192 * L.H / L.W), s = w / (2 * L.W + 40);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const c = cv.getContext('2d'), g = c.createRadialGradient(w / 2, h / 2, 110 * L.U * s, w / 2, h / 2, Math.max(L.W, L.H) * 0.75 * s);
  g.addColorStop(0, 'rgba(20,15,5,0)'); g.addColorStop(1, 'rgba(20,15,5,1)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  return cv;
}
// ---------- 起動とループ ----------
function finalFlash(c) {
  if (G.whiteT < 0.4) { c.setTransform(DPR, 0, 0, DPR, 0, 0); c.fillStyle = 'rgba(255,252,235,' + (0.4 * (1 - G.whiteT / 0.4)) + ')'; c.fillRect(0, 0, L.W, L.H); }
}
function resize() {
  const W = window.innerWidth, H = window.innerHeight;
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  layout(W, H);
  BG = buildBG(DPR);
  VIG = buildVig();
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
  update(dt); render(dt); finalFlash(ctx);
  requestAnimationFrame(frame);
}
measureParts();
resize();
setupRobot(0);
window.addEventListener('resize', () => { clearTimeout(resize.t); resize.t = setTimeout(resize, 120); });
requestAnimationFrame(t => { last = t; requestAnimationFrame(frame); });
