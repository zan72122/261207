// ---------- ゲームの中心：写真＝空間の窓 ----------
'use strict';
const W = 1200, H = 900, C = 10, COLS = W / C, ROWS = H / C;
const KHW = 16, KH = 44, STEP = 54, GRAV = 2000, WALK = 180, AUTO_WALK = 150;

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
let DPR = 1, SC = 1, OX = 0, OY = 0, Q = 1;
const E = { x0: 0, x1: W, y0: 0, y1: H };
let dprCap = 2;

const G = {
  mode: 'title', t: 0, time: 0, stage: 0, st: null, sp: null, layer: null,
  world: null, album: [], fx: [], timers: [],
  P: null, K: null, B: null, ped: { fill: 0 }, tele: { power: 0, cable: 0 },
  autoT: 2, stuck: false, entered: false, idleT: 0, flash: 0, rewindFx: 0,
  ct: 0, clearFlags: {}, snap: null, endT: 0, devT: -1, ptr: null, birdT: 4,
  perf: { n: 0, sum: 0, checked: 0 },
};

// ---------- 当たり判定（10px のマス） ----------
function makeGrid(cols, rows) { return { cols, rows, a: new Uint8Array(cols * rows) }; }
function gridFill(g, x, y, w, h) {
  const c0 = Math.max(0, Math.floor(x / C)), c1 = Math.min(g.cols, Math.ceil((x + w) / C));
  const r0 = Math.max(0, Math.floor(y / C)), r1 = Math.min(g.rows, Math.ceil((y + h) / C));
  for (let r = r0; r < r1; r++) for (let c = c0; c < c1; c++) g.a[r * g.cols + c] = 1;
}
// 写真の中の座標 → 世界の座標（rot は 90°右回りの回数）
function toWorld(lx, ly) {
  const P = G.P, w = P.w, h = P.h, X = P.rx, Y = P.ry;
  switch (P.rot) {
    case 1: return { x: X + h - ly, y: Y + lx };
    case 2: return { x: X + w - lx, y: Y + h - ly };
    case 3: return { x: X + ly, y: Y + w - lx };
    default: return { x: X + lx, y: Y + ly };
  }
}
function solid(x, y) {
  if (y < 0) return false;
  const P = G.P;
  if (P && P.state === 'placed' && x >= P.rx && x < P.rx + P.rw && y >= P.ry && y < P.ry + P.rh) {
    const u = x - P.rx, v = y - P.ry;
    let lx, ly;
    switch (P.rot) {
      case 1: lx = v; ly = P.h - u; break;
      case 2: lx = P.w - u; ly = P.h - v; break;
      case 3: lx = P.w - v; ly = u; break;
      default: lx = u; ly = v;
    }
    const cx = Math.floor(lx / C), cy = Math.floor(ly / C), g = P.grid;
    if (cx < 0 || cy < 0 || cx >= g.cols || cy >= g.rows) return false;
    return g.a[cy * g.cols + cx] === 1;
  }
  if (y >= H) return false;
  const cx = clamp(Math.floor(x / C), 0, COLS - 1), cy = Math.floor(y / C);
  return G.world.a[cy * COLS + cx] === 1;
}
const groundUnder = (x, y) => solid(x - 12, y + 1) || solid(x, y + 1) || solid(x + 12, y + 1);
const feetIn = (x, y) => solid(x - 12, y) || solid(x, y) || solid(x + 12, y);
function bodyHits(x, y) {
  for (const dx of [-12, 0, 12]) for (const dy of [4, 20, 36]) if (solid(x + dx, y - dy)) return true;
  return false;
}
function surfaceBelow(x, y, maxD) {
  for (let yy = y; yy < y + maxD; yy += 2) if (solid(x, yy + 1)) return yy;
  return null;
}

// ---------- 面の準備 ----------
function loadStage(i) {
  G.stage = i; const st = STAGES[i]; G.st = st;
  G.world = makeGrid(COLS, ROWS);
  st.world((x, y, w, h) => gridFill(G.world, x, y, w, h));
  const pd = st.photo;
  const grid = makeGrid(pd.w / C, pd.h / C);
  pd.solid((x, y, w, h) => gridFill(grid, x, y, w, h));
  G.P = {
    def: pd, w: pd.w, h: pd.h, grid, rot: pd.rot0, ang: pd.rot0 * Math.PI / 2, angT: pd.rot0 * Math.PI / 2,
    state: 'tray', x: 0, y: 0, s: 0.4, rx: pd.target.x, ry: pd.target.y, rw: pd.w, rh: pd.h,
    flyT: 0, from: null, placedT: 0, kitAt: null, snapped: false, off: { x: 0, y: 0 }, pendingRot: false, glowT: 0, appear: 0,
  };
  setRect();
  G.K = {
    x: st.start.x, y: st.start.y, vy: 0, on: true, face: 1, phase: 0, moving: false, tx: null, auto: false, goal: null,
    dy: 0, mode: 'hidden', hist: [], blinkT: 2, blink: 0, happyT: 0, jumpT: 0, reachT: 0, puzzT: 0, popT: 0,
    scale: 1, alpha: 1, rot: 0, idleT: 0, rw: null, fl: null,
  };
  G.B = { state: 'inPhoto', x: 0, y: 0, vy: 0, ang: 0, t: 0, from: null };
  G.ped = { fill: 0, glow: 0 }; G.tele = { power: 0, cable: 0 };
  G.autoT = 2.5; G.stuck = false; G.entered = false; G.idleT = 0; G.timers = []; G.fx = [];
  G.tries = 0;
  G.sp = st.prep(Q);
  buildLayer();
}
function setRect() {
  const P = G.P; const odd = P.rot % 2 === 1;
  P.rw = odd ? P.h : P.w; P.rh = odd ? P.w : P.h;
}
function cardHome() { return { x: E.x1 - 150, y: E.y1 - 150 }; }
function cardScale() { return 190 / Math.max(G.P.w, G.P.h); }
function rotBtn() { const h = cardHome(); return { x: h.x - 190, y: h.y + 40, r: 50 }; }
function rewBtn() { return { x: E.x0 + 84, y: E.y1 - 84, r: 48 }; }
function targetCenter() { const P = G.P; return { x: P.rx + P.rw / 2, y: P.ry + P.rh / 2 }; }
function after(sec, fn) { G.timers.push({ at: G.time + sec, fn }); }

// ---------- 写真の操作 ----------
function startDrag(p) {
  const P = G.P; P.state = 'drag'; P.snapped = false;
  P.off.x = P.x - p.x; P.off.y = P.y - p.y;
  Snd.tap();
}
function dragMove(p) {
  const P = G.P, home = cardHome(), T = targetCenter();
  const k = easeOut(clamp((Math.hypot(p.x - home.x, p.y - home.y) - 50) / 230, 0, 1));
  const s = lerp(cardScale(), 1, k);
  const cx = p.x + P.off.x, cy = p.y + P.off.y;
  const d = Math.hypot(cx - T.x, cy - T.y);
  const snap = k > 0.45 && d < 250;
  if (snap && !P.snapped) Snd.tap();
  P.off.x *= 0.9; P.off.y *= 0.9;
  P.snapped = snap;
  P.dx = snap ? lerp(cx, T.x, 0.85) : cx;
  P.dy = snap ? lerp(cy, T.y, 0.85) : cy;
  P.ds = snap ? 1 : s;
}
function dragEnd() {
  const P = G.P;
  P.from = { x: P.x, y: P.y, s: P.s };
  P.flyT = 0;
  if (P.snapped) { P.state = 'fly'; }
  else { P.state = 'back'; }
}
function placePhoto() {
  const P = G.P, K = G.K, B = G.B;
  P.state = 'placed'; P.placedT = 0; P.glowT = 0; G.tries = (G.tries || 0) + 1;
  G.stuck = false; G.entered = false;
  P.kitAt = { x: K.x, y: K.y };
  const bd = P.def.battery;
  const c = toWorld(bd.x, bd.y - 22);
  B.x = c.x; B.y = c.y + 22; B.vy = 0; B.state = 'free'; B.top = B.y;
  B.ang = [0, Math.PI / 2, Math.PI, -Math.PI / 2][P.rot];
  if (bodyHits(K.x, K.y) && K.mode === 'normal') {
    let ok = false;
    for (let up = 10; up <= 80; up += 10) if (!bodyHits(K.x, K.y - up)) { K.y -= up; ok = true; break; }
    if (!ok) { K.x = P.rx - 26; const s = surfaceBelow(K.x, P.ry - 60, 800); if (s != null) K.y = s; }
    K.on = false; K.vy = 0;
  }
  K.tx = null; K.auto = false;
  Snd.shutter();
  G.flashRect = 1;
  // ふちに光の粒
  for (let i = 0; i < 26; i++) {
    const side = i % 4, k = Math.random();
    const x = side === 0 ? P.rx + k * P.rw : side === 1 ? P.rx + P.rw : side === 2 ? P.rx + k * P.rw : P.rx;
    const y = side === 0 ? P.ry : side === 1 ? P.ry + k * P.rh : side === 2 ? P.ry + P.rh : P.ry + k * P.rh;
    addFx({ type: 'spark', x, y, vx: (Math.random() - 0.5) * 60, vy: -20 - Math.random() * 60, life: 0.8 + Math.random() * 0.5, size: 6 + Math.random() * 6 });
  }
  G.autoT = 1.3;
}
function returnPhoto(withRot) {
  const P = G.P, K = G.K, B = G.B;
  if (P.state !== 'placed' || B.state === 'inserted' || B.state === 'inserting') return;
  const inRect = K.x > P.rx - KHW && K.x < P.rx + P.rw + KHW && K.y > P.ry - 10 && K.y < P.ry + P.rh + 30;
  const carrying = B.state === 'carried';
  P.state = 'back'; P.flyT = 0;
  const T = targetCenter(); P.from = { x: T.x, y: T.y, s: 1 };
  P.pendingRot = !!withRot;
  B.state = 'inPhoto';
  G.stuck = false;
  if ((inRect || carrying || !groundUnder(K.x, K.y)) && K.mode === 'normal' && P.kitAt) {
    K.mode = 'float'; K.fl = { x0: K.x, y0: K.y, x1: P.kitAt.x, y1: P.kitAt.y, t: 0 };
  }
  K.tx = null;
  Snd.rewind(); G.rewindFx = 1;
  G.autoT = 3;
}
function rotateTray() {
  const P = G.P;
  P.rot = (P.rot + 3) % 4; P.angT -= Math.PI / 2;
  setRect();
  Snd.rotate();
  for (let i = 0; i < 8; i++) { const h = cardHome(), a = i / 8 * TAU; addFx({ type: 'spark', x: h.x + Math.cos(a) * 110, y: h.y + Math.sin(a) * 110, vx: Math.cos(a) * 40, vy: Math.sin(a) * 40, life: 0.5, size: 6 }); }
}
function pressRotate() {
  const P = G.P;
  if (P.state === 'tray') rotateTray();
  else if (P.state === 'placed') returnPhoto(true);
}

// ---------- こねこ ----------
function goTo(x, goal) { const K = G.K; K.tx = clamp(x, 24, 1176); K.auto = true; K.goal = goal; }
function tryMove(step, careful) {
  const K = G.K, dir = Math.sign(step);
  const nx = K.x + step, ex = nx + dir * KHW;
  let top = K.y, climbed = 0;
  while (solid(ex, top - 1) && climbed <= STEP) { top -= 2; climbed += 2; }
  if (climbed > STEP) return 'wall';
  for (const hx of [nx - dir * KHW * 0.6, nx, ex]) for (let hy = top - KH; hy < top - 3; hy += 8) if (solid(hx, hy)) return 'wall';
  if (careful && climbed === 0) {
    const lx = nx + dir * (KHW + 4);
    let g = false;
    for (let yy = K.y + 1; yy < K.y + STEP + 12; yy += 4) if (solid(lx, yy)) { g = true; break; }
    if (!g) return 'cliff';
  }
  K.x = nx;
  if (climbed > 0) { K.dy += climbed; K.y = top; if (climbed > 20) Snd.hop(); }
  return 'ok';
}
function kittenStop(reason) {
  const K = G.K;
  const wasAuto = K.auto, goal = K.goal;
  K.tx = null; K.auto = false; K.goal = null;
  if (wasAuto && (goal === 'battery' || goal === 'ped')) {
    G.stuck = true; G.autoT = 5;
    if (reason === 'under') K.reachT = 2.4; else K.puzzT = 1.6;
  } else if (wasAuto) { G.autoT = 4 + Math.random() * 4; }
}
function updateKitten(dt) {
  const K = G.K, B = G.B, st = G.st;
  K.blinkT -= dt; if (K.blinkT < 0) { K.blink = 0.13; K.blinkT = 2 + Math.random() * 3; }
  K.blink = Math.max(0, K.blink - dt);
  K.happyT = Math.max(0, K.happyT - dt); K.jumpT = Math.max(0, K.jumpT - dt);
  K.reachT = Math.max(0, K.reachT - dt); K.puzzT = Math.max(0, K.puzzT - dt);
  K.dy *= Math.exp(-dt * 14);
  if (K.mode === 'pop') {
    K.popT += dt; K.scale = easeBack(K.popT / 0.5); K.alpha = 1;
    if (K.popT >= 0.5) { K.mode = 'normal'; K.scale = 1; }
    return;
  }
  if (K.mode === 'rewind') {
    const r = K.rw; r.t += dt;
    const k = ease(r.t / r.dur);
    const idx = Math.round(lerp(r.frames.length - 1, 0, k));
    const f = r.frames[idx]; K.x = f[0]; K.y = f[1]; K.face = -f[2];
    if (r.t >= r.dur) {
      K.mode = 'normal'; K.hist.length = Math.max(0, r.j); K.vy = 0; K.on = true; K.dy = 0;
      K.face = f[2]; K.puzzT = 1.0; G.autoT = 2.5;
    }
    return;
  }
  if (K.mode === 'float') {
    const f = K.fl; f.t += dt;
    const k = ease(f.t / 0.75);
    K.x = lerp(f.x0, f.x1, k); K.y = lerp(f.y0, f.y1, k) - Math.sin(k * Math.PI) * 50;
    if (f.t >= 0.75) { K.mode = 'normal'; K.vy = 0; K.on = groundUnder(K.x, K.y); K.dy = 0; }
    return;
  }
  if (K.mode !== 'normal') return;
  // 歩く
  K.moving = false;
  if (K.tx !== null && K.on) {
    const d = K.tx - K.x;
    if (Math.abs(d) < 3) {
      const goal = K.goal; const wasAuto = K.auto;
      K.tx = null; K.auto = false; K.goal = null;
      if (wasAuto && goal === 'battery' && B.state === 'free') { K.goal = goal; K.auto = true; kittenStop('under'); }
      else if (wasAuto && goal === 'wander') G.autoT = 5 + Math.random() * 4;
    } else {
      const dir = Math.sign(d); K.face = dir;
      const step = Math.min(Math.abs(d), (K.auto ? AUTO_WALK : WALK) * dt) * dir;
      const r = tryMove(step, K.auto);
      if (r === 'ok') { K.moving = true; K.phase += dt * 15; K.idleT = 0; }
      else kittenStop(r);
    }
  }
  K.x = clamp(K.x, 24, 1176);
  // 重力
  if (K.on && !groundUnder(K.x, K.y)) { K.on = false; K.vy = 0; K.fallFrom = K.y; }
  if (!K.on) {
    K.vy = Math.min(K.vy + GRAV * dt, 1100);
    let d = K.vy * dt;
    while (d > 0) {
      const s = Math.min(d, 8); d -= s;
      const ny = K.y + s;
      if (feetIn(K.x, ny)) { K.y = Math.floor(ny / C) * C; K.vy = 0; K.on = true; break; }
      K.y = ny;
    }
    if (K.on && K.y - (K.fallFrom || K.y) > 30) { K.dy = -4; }
    if (!K.on && K.y > st.fallY && K.hist.length) { startRewind(); return; }
  }
  // 記録（巻き戻し用）
  K.hist.push([K.x, K.y, K.face, K.on ? 1 : 0]);
  if (K.hist.length > 420) K.hist.splice(0, 60);
  if (!K.moving && K.on) K.idleT += dt;
}
function startRewind() {
  const K = G.K;
  let j = K.hist.length - 1;
  while (j > 0 && !K.hist[j][3]) j--;
  j = Math.max(0, j - 22);
  const frames = K.hist.slice(j);
  K.mode = 'rewind'; K.tx = null; K.auto = false;
  K.rw = { frames, j, t: 0, dur: clamp(frames.length / 60 * 0.55, 0.7, 1.5) };
  Snd.fall(); setTimeout(() => Snd.rewind(), 250);
  G.rewindFx = 1;
}
function tapKitten() {
  const K = G.K;
  if (K.mode !== 'normal' || !K.on) return;
  K.jumpT = 0.5; K.happyT = 0.9; Snd.mew();
  for (let i = 0; i < 5; i++) addFx({ type: 'heart', x: K.x + (Math.random() - 0.5) * 30, y: K.y - 60, vx: (Math.random() - 0.5) * 40, vy: -60 - Math.random() * 40, life: 1, size: 10 });
}

// ---------- 電池・台座・扉 ----------
function updateBattery(dt) {
  const B = G.B, K = G.K, st = G.st;
  B.t += dt;
  if (B.state === 'free') {
    B.ang *= Math.exp(-dt * 5);
    const g = solid(B.x - 8, B.y + 1) || solid(B.x + 8, B.y + 1);
    if (!g) {
      B.vy = Math.min(B.vy + GRAV * dt, 1100);
      let d = B.vy * dt;
      while (d > 0) {
        const s = Math.min(d, 8); d -= s;
        const ny = B.y + s;
        if (solid(B.x - 8, ny) || solid(B.x + 8, ny)) {
          B.y = Math.floor(ny / C) * C;
          if (B.vy > 400) { Snd.pop(0); for (let i = 0; i < 6; i++) addFx({ type: 'dust', x: B.x, y: B.y, vx: (Math.random() - 0.5) * 90, vy: -Math.random() * 40, life: 0.5, size: 5 }); }
          B.vy = 0; break;
        }
        B.y = ny;
      }
      if (B.y > H + 80) { B.state = 'lost'; G.stuck = true; }
    }
    if (K.mode === 'normal' && Math.abs(K.x - B.x) < 34 && Math.abs(K.y - B.y) < 30) {
      B.state = 'carried'; K.happyT = 1.2; Snd.pick();
      for (let i = 0; i < 10; i++) addFx({ type: 'spark', x: B.x, y: B.y - 24, vx: (Math.random() - 0.5) * 160, vy: -Math.random() * 160, life: 0.7, size: 8 });
      G.autoT = 1.4; K.tx = null; K.auto = false;
    }
  } else if (B.state === 'carried') {
    B.x = K.x - K.face * 2; B.y = K.y + K.dy - 66 + Math.sin(G.t * 3) * 3 - (K.jumpT > 0 ? Math.sin(K.jumpT / 0.5 * Math.PI) * 26 : 0);
    B.ang = Math.sin(G.t * 2) * 0.08;
    const p = st.pedestal;
    if (K.mode === 'normal' && Math.abs(K.x - p.x) < 48 && Math.abs(K.y - p.y) < 14) {
      B.state = 'inserting'; B.from = { x: B.x, y: B.y }; B.it = 0;
    }
  } else if (B.state === 'inserting') {
    B.it += dt;
    const k = ease(B.it / 0.45), p = st.pedestal;
    B.x = lerp(B.from.x, p.x, k); B.y = lerp(B.from.y, p.y - 58, k) - Math.sin(k * Math.PI) * 40; B.ang = 0;
    if (B.it >= 0.45) {
      B.state = 'inserted'; G.ped.fill = 1; Snd.insert(); G.ped.glow = 1;
      for (let i = 0; i < 12; i++) addFx({ type: 'spark', x: p.x, y: p.y - 80, vx: (Math.random() - 0.5) * 200, vy: -Math.random() * 180, life: 0.8, size: 8 });
      after(0.7, () => { G.tele.cableOn = true; });
      after(1.5, () => { G.tele.on = true; Snd.power(); });
      after(3.0, () => { G.autoT = 0; });
    }
  }
}
function updateTele(dt) {
  const T = G.tele, K = G.K, st = G.st;
  if (T.cableOn) T.cable = Math.min(1, T.cable + dt * 1.6);
  if (T.on) T.power = Math.min(1, T.power + dt * 1.2);
  G.ped.glow = Math.max(0, G.ped.glow - dt);
  if (T.power >= 1 && K.mode === 'normal' && K.on && Math.abs(K.x - st.tele.x) < 16 && Math.abs(K.y - st.tele.y) < 12) startClear();
}

// ---------- 演出の粒 ----------
function addFx(f) { if (G.fx.length < 220) { f.t = 0; f.max = f.life; G.fx.push(f); } }
function updateFx(dt) {
  for (let i = G.fx.length - 1; i >= 0; i--) {
    const f = G.fx[i]; f.t += dt;
    if (f.t >= f.life && !f.keep) { G.fx.splice(i, 1); continue; }
    if (f.type === 'balloon') { f.vy = Math.max(-140, f.vy - 40 * dt); f.x += Math.sin(G.t * 1.5 + f.seed) * 0.4; }
    else if (f.type === 'petal') { f.vy = 40; f.x += Math.sin(G.t * 2 + f.seed) * 0.8; }
    else if (f.type === 'spark' || f.type === 'heart') f.vy += (f.type === 'heart' ? -20 : 60) * dt;
    else if (f.type === 'dust') f.vy += 100 * dt;
    if (f.type !== 'flower' && f.type !== 'ring' && f.type !== 'rainbow') { f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt; }
  }
}

// ---------- クリア ----------
function startClear() {
  const K = G.K; G.mode = 'clear'; G.ct = 0; K.mode = 'warp'; K.tx = null;
  Snd.warp(); G.clearFlags = {};
}
function flourish(type, k, step) {
  const st = G.st;
  if (type === 'flowers') {
    const xs = [80, 180, 300, 380, 820, 900, 1000, 1150, 240, 130];
    if (step < xs.length) {
      const x = xs[step];
      addFx({ type: 'flower', x, y: 620, life: 99, keep: true, size: 2.6 + (step % 3) * 0.4, c: ['#ff7aa8', '#ffd23e', '#ffffff', '#ff9a52', '#b88cff'][step % 5] });
      Snd.pop(step);
    }
  } else if (type === 'rainbow') {
    if (step === 0) { addFx({ type: 'rainbow', x: 600, y: 700, life: 99, keep: true }); Snd.develop(); }
    if (step > 2 && step < 9) for (let i = 0; i < 4; i++) addFx({ type: 'petal', x: E.x0 + Math.random() * (E.x1 - E.x0), y: -20 + Math.random() * 60, vx: 0, vy: 40, life: 6, size: 5, seed: Math.random() * 9 });
  } else if (type === 'balloons') {
    if (step < 8) {
      addFx({ type: 'balloon', x: 120 + step * 120 + Math.random() * 40, y: 720, vx: 0, vy: -40, life: 8, seed: step, c: ['#ff6b6b', '#4dabf7', '#ffd43b', '#69db7c', '#b197fc', '#ff922b', '#f783ac', '#63e6be'][step] });
      Snd.chime(step);
    }
  } else if (type === 'stars') {
    if (step < 10) {
      const p = st.tele;
      for (let i = 0; i < 3; i++) addFx({ type: 'star', x: p.x, y: p.y - 100, vx: -100 - Math.random() * 500, vy: -200 - Math.random() * 250, life: 3, size: 10 + Math.random() * 8, c: ['#ffe066', '#ffffff', '#a5d8ff'][i] });
      Snd.chime(step);
    }
  }
}
function updateClear(dt) {
  const ct = (G.ct += dt), K = G.K, F = G.clearFlags, st = G.st;
  if (ct < 0.8) {
    const k = ct / 0.8;
    K.x = lerp(K.x, st.tele.x, 0.1); K.scale = 1 - ease(k); K.rot = k * 4; K.alpha = 1 - k * 0.5;
    if (Math.random() < 0.5) addFx({ type: 'spark', x: st.tele.x + (Math.random() - 0.5) * 100, y: st.tele.y - 100 + (Math.random() - 0.5) * 160, vx: 0, vy: -30, life: 0.6, size: 7 });
  } else K.mode = 'gone';
  if (ct > 0.9 && !F.flare) { F.flare = true; Snd.sparkle(); addFx({ type: 'ring', x: st.tele.x, y: st.tele.y - 100, life: 1.2, size: 1 }); }
  const fstart = 2.0;
  if (ct > fstart) {
    const step = Math.floor((ct - fstart) / 0.2);
    if (F.step !== step && step < 11) { F.step = step; flourish(st.flourish, 0, step); }
  }
  if (ct > 4.6 && !F.snap) {
    F.snap = true;
    // ★ 撮影：この世界が1枚の写真になる
    drawScene(true);
    const s = makeCanvas(800, 600);
    s.getContext('2d').drawImage(cv, OX * DPR, OY * DPR, W * Q, H * Q, 0, 0, 800, 600);
    G.snap = s; G.snapT = 0;
    G.flash = 1; Snd.shutter();
    G.fx = [];
    if (G.stage + 1 < STAGES.length) {
      loadStage(G.stage + 1);
      G.devT = 0; Snd.develop();
      G.K.mode = 'hidden';
    } else {
      G.mode = 'ending'; G.endT = 0; buildEndLayer(); G.devT = 0;
    }
  }
  if (F.snap && G.mode === 'clear' && G.snapT > 1.6 && !F.pop) {
    F.pop = true; G.album.push(G.snap); G.snap = null;
    popKitten();
    G.mode = 'play';
  }
}
function popKitten() {
  const K = G.K; K.mode = 'pop'; K.popT = 0; K.scale = 0; K.rot = 0; K.alpha = 1;
  Snd.mew();
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; addFx({ type: 'spark', x: K.x + Math.cos(a) * 20, y: K.y - 25 + Math.sin(a) * 20, vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, life: 0.6, size: 7 }); }
}
function restart() {
  G.album = []; G.endF = {}; G.mode = 'play'; loadStage(0); G.devT = 0; Snd.develop();
  after(0.9, popKitten);
}

// ---------- 入力 ----------
function toLogical(e) { return { x: (e.clientX - OX) / SC, y: (e.clientY - OY) / SC }; }
const near = (p, b, pad) => Math.hypot(p.x - b.x, p.y - b.y) < b.r + (pad || 12);
function onDown(e) {
  Snd.init();
  if (G.ptr !== null && G.ptr !== e.pointerId) return;
  const p = toLogical(e);
  G.idleT = 0;
  if (G.mode === 'title') {
    G.mode = 'play'; Snd.tap(); G.titleOut = 1;
    after(0.35, popKitten);
    return;
  }
  if (G.mode === 'ending') {
    if (G.endT > 5.5 && near(p, endBtn(), 20)) { Snd.tap(); restart(); }
    else if (G.endT > 4) { G.K.jumpT = 0.5; G.K.happyT = 1; Snd.mew(); }
    return;
  }
  if (G.mode !== 'play') return;
  const P = G.P, K = G.K, B = G.B;
  const canBtn = B.state !== 'inserted' && B.state !== 'inserting';
  if (P.def.rotatable && canBtn && (P.state === 'tray' || P.state === 'placed') && near(p, rotBtn(), 16)) { pressRotate(); return; }
  if (P.state === 'placed' && canBtn && near(p, rewBtn(), 16)) { returnPhoto(false); return; }
  if (P.state === 'tray') {
    const h = cardHome(), s = cardScale();
    if (Math.abs(p.x - h.x) < P.w * s / 2 + 40 && Math.abs(p.y - h.y) < P.h * s / 2 + 50) {
      G.ptr = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (er) { }
      startDrag(p); dragMove(p); return;
    }
  }
  if (K.mode !== 'normal') return;
  if (Math.hypot(p.x - K.x, p.y - (K.y - 26)) < 50) { tapKitten(); return; }
  K.tx = clamp(p.x, 24, 1176); K.auto = false; K.goal = null; G.autoT = 3;
  addFx({ type: 'tap', x: p.x, y: p.y, life: 0.5, size: 1 });
  Snd.tap();
}
function onMove(e) {
  if (G.ptr !== e.pointerId) return;
  if (G.P && G.P.state === 'drag') dragMove(toLogical(e));
}
function onUp(e) {
  if (G.ptr !== e.pointerId) return;
  G.ptr = null;
  if (G.P && G.P.state === 'drag') dragEnd();
}
cv.addEventListener('pointerdown', onDown);
cv.addEventListener('pointermove', onMove);
cv.addEventListener('pointerup', onUp);
cv.addEventListener('pointercancel', onUp);
['touchstart', 'touchend', 'mousedown', 'keydown'].forEach(ev => window.addEventListener(ev, () => Snd.init(), { passive: true }));
document.addEventListener('gesturestart', e => e.preventDefault());

// ---------- 更新 ----------
function update(dt) {
  G.t += dt; G.time += dt; G.idleT += dt;
  for (let i = G.timers.length - 1; i >= 0; i--) if (G.time >= G.timers[i].at) { const f = G.timers[i].fn; G.timers.splice(i, 1); f(); }
  G.flash = Math.max(0, G.flash - dt * 1.6);
  G.rewindFx = Math.max(0, G.rewindFx - dt * 1.1);
  G.flashRect = Math.max(0, (G.flashRect || 0) - dt * 2.2);
  G.titleOut = Math.max(0, (G.titleOut || 0) - dt * 2.5);
  if (G.devT >= 0) { G.devT += dt; if (G.devT > 2) G.devT = -1; }
  if (G.snap) G.snapT += dt;
  updateFx(dt);
  if (G.mode === 'ending') { G.endT += dt; updateEnding(dt); return; }
  if (G.mode === 'title') return;
  const P = G.P;
  // 写真の動き
  P.ang += (P.angT - P.ang) * Math.min(1, dt * 12);
  const home = cardHome(), cs = cardScale();
  if (P.state === 'tray') {
    P.appear = Math.min(1, P.appear + dt * 2);
    P.x = home.x; P.y = home.y + Math.sin(G.t * 2) * 5; P.s = cs * easeBack(P.appear);
  } else if (P.state === 'drag') {
    P.x = lerp(P.x, P.dx, Math.min(1, dt * 22)); P.y = lerp(P.y, P.dy, Math.min(1, dt * 22)); P.s = lerp(P.s, P.ds, Math.min(1, dt * 14));
  } else if (P.state === 'fly') {
    P.flyT += dt; const k = easeOut(P.flyT / 0.22), T = targetCenter();
    P.x = lerp(P.from.x, T.x, k); P.y = lerp(P.from.y, T.y, k); P.s = lerp(P.from.s, 1, k);
    if (P.flyT >= 0.22) placePhoto();
  } else if (P.state === 'back') {
    P.flyT += dt; const k = ease(P.flyT / 0.5);
    P.x = lerp(P.from.x, home.x, k); P.y = lerp(P.from.y, home.y, k) - Math.sin(k * Math.PI) * 60; P.s = lerp(P.from.s, cs, k);
    if (P.flyT >= 0.5) { P.state = 'tray'; P.appear = 1; if (P.pendingRot) { P.pendingRot = false; rotateTray(); } }
  } else if (P.state === 'placed') {
    P.placedT += dt; P.glowT = Math.max(0, P.glowT - dt);
  }
  if (G.mode === 'clear') { updateClear(dt); return; }
  if (G.mode !== 'play') return;
  updateKitten(dt);
  updateBattery(dt);
  updateTele(dt);
  const K = G.K, B = G.B;
  // 初めて写真の中へ
  if (P.state === 'placed' && !G.entered && K.mode === 'normal' && K.x > P.rx + 6 && K.x < P.rx + P.rw - 6 && K.y - 20 > P.ry && K.y - 20 < P.ry + P.rh) {
    G.entered = true; P.glowT = 1.2; K.happyT = 1.5; Snd.sparkle();
    addFx({ type: 'ring', x: K.x, y: K.y - 24, life: 0.9, size: 0.5 });
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; addFx({ type: 'spark', x: K.x, y: K.y - 24, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170 - 40, life: 0.9, size: 9 }); }
  }
  // 自分で動く
  if (K.mode === 'normal' && K.on && K.tx === null) {
    G.autoT -= dt;
    if (G.autoT <= 0 && !G.stuck) {
      if (B.state === 'free' && P.state === 'placed') goTo(B.x, 'battery');
      else if (B.state === 'carried') goTo(G.st.pedestal.x, 'ped');
      else if (G.tele.power >= 1) goTo(G.st.tele.x, 'tele');
      else if (K.idleT > 5) { goTo(K.x + (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 90), 'wander'); G.autoT = 6; }
      else G.autoT = 1;
    }
  }
  if (G.st.outdoor) { G.birdT -= dt; if (G.birdT < 0) { Snd.bird(); G.birdT = 5 + Math.random() * 7; } }
}
