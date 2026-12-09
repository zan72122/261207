'use strict';
// ---------- 画面 ----------
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const bgCanvas = document.createElement('canvas');
const bgCtx = bgCanvas.getContext('2d');
let DPR = 1, W = 0, H = 0, S = 1, OX = 0, OY = 0;
let viewL = 0, viewR = VW, viewT = 0, viewB = VH;

let ROT = false; // 縦持ちのときは横向きの部屋を90°回して全面に表示
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  ROT = H > W * 1.05;
  const LW = ROT ? H : W, LH = ROT ? W : H;
  S = Math.min(LW / 1400, LH / 1000);
  OX = (LW - VW * S) / 2;
  OY = (LH - VH * S) / 2;
  viewL = -OX / S; viewT = -OY / S; viewR = (LW - OX) / S; viewB = (LH - OY) / S;
  bgCanvas.width = canvas.width; bgCanvas.height = canvas.height;
  setWorldTransform(bgCtx);
  buildBackground(bgCtx, viewL - 10, viewR + 10, viewT - 10, viewB + 10);
}
function setWorldTransform(c) {
  if (ROT) c.setTransform(0, S * DPR, -S * DPR, 0, (W - OY) * DPR, OX * DPR);
  else c.setTransform(S * DPR, 0, 0, S * DPR, OX * DPR, OY * DPR);
}

// ---------- 世界 ----------
const RANGE = 340;
const SPOTS = [
  { x: 560, y: 600, act: 'book' },
  { x: 1110, y: 790, act: 'blocks' },
  { x: 830, y: 655, act: 'teddy' },
  { x: 215, y: 690, act: 'ballA' },
  { x: 420, y: 770, act: 'ballB' },
  { x: 1240, y: 560, act: 'clapA' },
  { x: 1375, y: 585, act: 'clapB' },
];
const G = {
  t: 0, phase: 'play', phaseT: 0, anyYawn: false, lastProgress: 0, dark: 0,
  curtOpen: 1, curtTarget: 1, curtImp: 0, readyT: 0, sunI: 1, gap: 0, round: 0,
  flags: {}, relaySeq: 1, stirT: 4, idleTap: 0,
};
const futons = makeFutons();
const blocks = makeBlocks(SPOTS[1].x + 54, SPOTS[1].y - 6);
const ball = makeBall(SPOTS[3].x + 36, SPOTS[3].y + 22, SPOTS[4].x - 36, SPOTS[4].y + 22);
ball.hold = 0; ball.holder = '';
const book = makeBook();
const teddy = makeTeddy();
const orbs = [], threads = [], ripples = [], puffs = [], sparks = [];

function makeKid(d, i) {
  const sp = SPOTS[i];
  return {
    i, d, x: sp.x, y: sp.y, spot: i, state: 'play', st: 0, futon: null, yawned: false, caught: false, depth: 0,
    yawn: null, stand: 0, standTarget: 0, walkPh: 0, walkTo: null, walkNext: null, walkDir: 0, arrived: false,
    lift: 0, liftV: 0, dragVX: 0, look: null, lookUntil: 0, yawSm: 0, pitSm: 0, tiltSm: 0,
    blinkNext: rand(1, 4), blinkT: -1, tearT: -9, hint: 0, reyawnAt: rand(6, 9), pendingFuton: -1, pendingYawn: -1,
    sleepPose: ['banzai', 'out', 'chest', 'banzai', 'cheek', 'out', 'banzai'][i], headRoll: rand(-0.25, 0.25), headRollT: 0,
    stirArm: 0, stirArmT: 0, relayId: 0, flop: -1, wake: null, hopT: -9, newSpot: i, breathPh: rand(0, 6),
    act: { timer: rand(0.6, 2.2), t: 0, push: 0, cheer: 0, lift: -1, liftDur: 2.2, pushed: false },
    P: newPose(), headX: sp.x, headY: sp.y - 100, mouthX: sp.x, mouthY: sp.y - 86,
  };
}
const kids = KID_DEFS.map((d, i) => makeKid(d, i));
book.holder = kids[0];
teddy.holder = kids[2];

function kidDist(a, b) { const dx = a.x - b.x, dy = (a.y - b.y) * 1.25; return Math.hypot(dx, dy); }
function kidAtSpot(act) {
  for (const k of kids) if (k.state === 'play' && SPOTS[k.spot].act === act) return k;
  return null;
}
function isLying(k) {
  return k.state === 'asleep' || (k.state === 'wake' && (k.wake.stage === 'wait' || k.wake.stage === 'unfold'));
}
function busy(k) { return k.state === 'drag' || k.state === 'drop' || k.state === 'walk'; }

// ---------- 小道具の付け外し ----------
function detachProps(k) {
  if (book.holder === k) { book.holder = null; book.x = k.x - 4; book.y = k.y + 16; book.flip = -1; }
  if (teddy.holder === k) { teddy.holder = null; teddy.x = k.x + 2; teddy.y = k.y + 12; }
}
function attachProps(k) {
  const a = SPOTS[k.spot].act;
  if (a === 'book' && !book.holder) book.holder = k;
  if (a === 'teddy' && !teddy.holder) teddy.holder = k;
}

// ---------- あくび ----------
function startYawn(k, kind, depth) {
  if (k.yawn) return false;
  const dur = kind === 'mini' ? 1.8 : kind === 'big' ? 2.0 : 2.3;
  k.yawn = { t: 0, dur, kind, passed: false, depth: depth || 0, reach: 0, side: Math.random() < 0.5 ? -1 : 1 };
  k.hint = 0;
  if (kind === 'normal') {
    if (!k.yawned) { k.yawned = true; k.caught = true; }
    k.depth = depth || 0;
    G.anyYawn = true; G.lastProgress = G.t;
    Snd.yawn(k.d.voice, 0.3, 0, false);
    Snd.relayNote(depth || 0, 0.5);
    ripples.push({ x: k.x, y: k.y, t: 0, life: 1.3, R: RANGE, mini: false });
    for (const o of kids) {
      if (o !== k && !o.yawned && kidDist(k, o) < RANGE * 1.3) { o.look = k; o.lookUntil = G.t + 2.8; }
    }
  } else if (kind === 'big') {
    Snd.yawn(k.d.voice, 0.16, k.i * 0.05, false);
  } else {
    Snd.sleepNote(depth || 0, 0.15);
    if (k.futon) ripples.push({ x: k.futon.cx, y: k.futon.yt + 110 * k.futon.s, t: 0, life: 1.1, R: 200, mini: true });
  }
  return true;
}

function transmit(k) {
  const Y = k.yawn;
  if (Y.kind === 'normal') {
    const R = Math.max(RANGE, Y.reach || 0);
    for (const o of kids) {
      if (o === k || o.yawned || o.caught) continue;
      if (kidDist(k, o) <= R) { o.caught = true; launchOrb(k, o, Y.depth + 1, false, 0); }
    }
  } else if (Y.kind === 'mini') {
    for (const o of kids) {
      if (o === k || o.state !== 'asleep' || o.relayId === k.relayId || !o.futon || !k.futon) continue;
      const d = Math.hypot(o.futon.cx - k.futon.cx, (o.futon.yt - k.futon.yt) * 0.9);
      if (d < 260) { o.relayId = k.relayId; launchOrb(k, o, Y.depth + 1, true, k.relayId); }
    }
  }
}

function launchOrb(a, b, depth, mini, relayId) {
  const d = Math.hypot(a.mouthX - b.headX, a.mouthY - b.headY);
  orbs.push({ a, b, t: 0, dur: (mini ? 0.8 : 0.55) + d / (mini ? 520 : 650), depth, mini, relayId, trail: [] });
  if (!mini) Snd.shimmer(0);
}

function orbPos(o, u) {
  const ax = o.a.mouthX, ay = o.a.mouthY, bx = o.b.headX, by = o.b.headY + 6;
  const d = Math.hypot(bx - ax, by - ay);
  const cx = (ax + bx) / 2, cy = Math.min(ay, by) - (o.mini ? 50 : 80) - d * 0.12;
  const e = easeInOut(u);
  const x = (1 - e) * (1 - e) * ax + 2 * (1 - e) * e * cx + e * e * bx;
  const y = (1 - e) * (1 - e) * ay + 2 * (1 - e) * e * cy + e * e * by;
  return [x, y, cx, cy];
}

function onOrbArrive(o) {
  const b = o.b;
  if (o.mini) {
    if (b.state === 'asleep') { startYawn(b, 'mini', o.depth); b.headRollT = -b.headRollT || rand(-0.4, 0.4); }
  } else if (!b.yawned) {
    startYawn(b, 'normal', o.depth);
  }
  threads.push({ a: o.a, b, t: 0, life: o.mini ? 3 : 7, mini: o.mini });
  for (let i = 0; i < 8; i++) {
    const a = rand(0, TAU), sp = rand(30, 90);
    sparks.push({ x: b.headX, y: b.headY, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 20, t: 0, life: rand(0.5, 0.9), r: rand(1.5, 3) });
  }
}

function onYawnEnd(k) {
  const Y = k.yawn;
  k.yawn = null;
  if (Y.kind === 'normal') {
    k.tearT = G.t;
    if (G.phase === 'play' && (k.state === 'play' || k.state === 'idle')) k.pendingFuton = 0.45;
  }
}

// ---------- 移動 ----------
function freeFutonNear(x, y) {
  let best = null, bd = 1e9;
  for (const f of futons) {
    if (f.claim) continue;
    const [sx, sy] = sitPoint(f);
    const d = Math.hypot(sx - x, (sy - y) * 1.2);
    if (d < bd) { bd = d; best = f; }
  }
  return best;
}
function goToFuton(k) {
  if (!k.futon) { const f = freeFutonNear(k.x, k.y); if (!f) return; f.claim = k; k.futon = f; }
  detachProps(k);
  const [tx, ty] = sitPoint(k.futon);
  startWalk(k, tx, ty, 'seated');
}
function startWalk(k, tx, ty, next) {
  detachProps(k);
  k.state = 'walk'; k.walkTo = [tx, ty]; k.walkNext = next; k.standTarget = 1; k.st = 0; k.arrived = false;
}
function updateWalk(k, dt) {
  const [tx, ty] = k.walkTo;
  if (!k.arrived) {
    if (k.stand < 0.9) return;
    const dx = tx - k.x, dy = ty - k.y;
    const d = Math.hypot(dx, dy);
    const sleepy = k.yawned && G.phase === 'play';
    const hurry = G.phase === 'play' && G.phaseT > 34 ? 1.5 : 1;
    const sp = (sleepy ? 110 : 150) * hurry * depthScale(k.y);
    if (d < 2) { k.x = tx; k.y = ty; k.arrived = true; k.standTarget = 0; }
    else {
      const step = Math.min(d, sp * dt);
      k.x += dx / d * step; k.y += dy / d * step;
      k.walkPh += step * 0.085 / depthScale(k.y);
      k.walkDir = dx / d;
    }
  } else if (k.stand < 0.05) {
    k.state = k.walkNext; k.st = 0;
    if (k.state === 'seated') { if (k.futon) k.futon.sqv += 2.2; k.reyawnAt = rand(5, 9); Snd.thud(0.04); }
    if (k.state === 'play') { attachProps(k); k.act.timer = rand(0.5, 1.5); }
  }
}

// ---------- 子どもの更新 ----------
function updateKid(k, dt) {
  k.st += dt;
  const sp = 1 / 0.3;
  k.stand = clamp(k.stand + clamp(k.standTarget - k.stand, -sp * dt, sp * dt), 0, 1);
  k.blinkNext -= dt;
  if (k.blinkNext < 0) { k.blinkT = 0; k.blinkNext = rand(2, 5.5); }
  if (k.blinkT >= 0) { k.blinkT += dt; if (k.blinkT > 0.16) k.blinkT = -1; }
  if (k.yawn) {
    k.yawn.t += dt;
    if (!k.yawn.passed && k.yawn.t >= k.yawn.dur * 0.33) { k.yawn.passed = true; transmit(k); }
    if (k.yawn.t >= k.yawn.dur) onYawnEnd(k);
  }
  if (k.pendingFuton >= 0) {
    k.pendingFuton -= dt;
    if (k.pendingFuton < 0 && G.phase === 'play' && (k.state === 'play' || k.state === 'idle')) goToFuton(k);
  }
  if (k.pendingYawn >= 0) {
    k.pendingYawn -= dt;
    if (k.pendingYawn < 0 && !k.yawn && G.phase === 'play' && !busy(k)) startYawn(k, 'normal', k.depth);
  }
  if (k.act.push > 0) k.act.push -= dt;
  switch (k.state) {
    case 'play': updateActivity(k, dt); break;
    case 'walk': updateWalk(k, dt); break;
    case 'seated':
      if (G.phase === 'play' && !k.yawn && kids.some((o) => !o.yawned)) {
        k.reyawnAt -= dt;
        if (k.reyawnAt < 0) { startYawn(k, 'normal', k.depth); k.reyawnAt = rand(7, 11); }
      }
      break;
    case 'drop':
      k.liftV += 2000 * dt; k.lift -= k.liftV * dt;
      if (k.lift <= 0) { k.lift = 0; land(k); }
      break;
    case 'flop':
      k.flop = Math.min(1, k.flop + dt / 0.55);
      if (k.flop >= 1) {
        k.state = 'asleep'; k.st = 0;
        const f = k.futon;
        f.sqv += 7;
        for (let i = 0; i < 12; i++) {
          const sd = i % 2 ? 1 : -1;
          puffs.push({ x: f.cx + sd * rand(40, 75) * f.s, y: f.yt + rand(30, 150) * f.s, vx: sd * rand(30, 90), vy: rand(-50, -10), r: rand(12, 24) * f.s, t: 0, life: rand(1.0, 1.7) });
        }
        if (!G.flags.flopSnd) { G.flags.flopSnd = true; Snd.flop(0.5); }
      }
      break;
    case 'asleep':
      k.headRoll += (k.headRollT - k.headRoll) * Math.min(1, dt * 1.8);
      k.stirArm += (k.stirArmT - k.stirArm) * Math.min(1, dt * 2.5);
      if (k.stirArmT > 0 && k.st > 2.5) k.stirArmT = 0;
      break;
    case 'wake': updateWake(k, dt); break;
  }
  // ヒントの光
  const hintTarget = k._hint ? 1 : 0;
  k.hint += (hintTarget - k.hint) * Math.min(1, dt * 2);
  computePose(k, dt);
}

function updateActivity(k, dt) {
  const A = k.act; A.t += dt;
  if (k.yawn) return;
  const act = SPOTS[k.spot].act;
  if (act === 'book') {
    A.timer -= dt;
    if (A.timer < 0 && book.flip < 0 && book.holder === k) { book.flip = 0; A.timer = rand(2.8, 4.5); Snd.page(); }
  } else if (act === 'blocks') {
    A.timer -= dt;
    if (A.cheer > 0) A.cheer -= dt;
    if (A.pushT > 0) {
      A.pushT -= dt;
      if (A.pushT < 0.25 && !A.pushed) { A.pushed = true; toppleBlocks(blocks, 1); }
      if (A.pushT <= 0) A.cheer = 1.4;
    }
    if (A.timer < 0 && !blocks.carry && !(A.pushT > 0)) {
      if (towerCount(blocks) >= 5) { A.pushT = 0.6; A.pushed = false; A.timer = 3; }
      else A.timer = startCarry(blocks) ? rand(1.7, 2.5) : 1;
    }
  } else if (act === 'teddy') {
    A.timer -= dt;
    if (A.lift < 0 && A.timer < 0) { A.lift = 0; A.liftDur = 2.4; A.timer = rand(5, 8); }
    if (A.lift >= 0) { A.lift += dt; if (A.lift > A.liftDur) A.lift = -1; }
  }
}

function land(k) {
  Snd.thud(0.07);
  k.standTarget = 0;
  for (let i = 0; i < 4; i++) puffs.push({ x: k.x + rand(-30, 30), y: k.y + rand(-4, 6), vx: rand(-30, 30), vy: rand(-12, -2), r: rand(6, 10), t: 0, life: 0.7, dust: true });
  if (!k.yawned) {
    const sp = SPOTS[k.spot];
    if (Math.hypot(sp.x - k.x, sp.y - k.y) < 80) { k.state = 'walk'; k.walkTo = [sp.x, sp.y]; k.walkNext = 'play'; k.arrived = false; k.standTarget = 1; }
    else { k.state = 'idle'; k.st = 0; }
    // 近くの眠い子があくびをして、あくびが移る
    let best = null, bd = 1e9;
    for (const o of kids) {
      if (o === k || !o.yawned || o.yawn || busy(o)) continue;
      const d = kidDist(o, k);
      if (d < RANGE && d < bd) { bd = d; best = o; }
    }
    if (best) best.pendingYawn = 0.5;
  } else {
    let tf = null;
    for (const f of futons) {
      const w = futonW(f, k.y) / 2 + 20;
      if (Math.abs(k.x - f.cx) < w && k.y > f.yt - 10 && k.y < f.yb + 30 && (!f.claim || f.claim === k)) tf = f;
    }
    if (tf && tf !== k.futon) { if (k.futon) k.futon.claim = null; tf.claim = k; k.futon = tf; }
    k.state = 'idle';
    goToFuton(k);
  }
}

// ---------- ポーズ ----------
const lp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
function computePose(k, dt) {
  const P = k.P;
  const t = G.t;
  P.s = depthScale(k.y) * KS;
  P.lift = k.lift; P.stand = k.stand; P.hop = 0; P.bodyRot = 0; P.stretch = 0; P.compress = 0;
  P.eyeOpen = 1; P.squeeze = 0; P.happy = 0; P.mouth = 0; P.mouthO = 0; P.smile = 0.45;
  P.tear = 0; P.blush = 0; P.browUp = 0; P.walk = 0; P.dangle = 0; P.kick = 0; P.heldDraw = null;
  P.breath = 0; P.armPose = k.sleepPose; P.stirArm = 0; P.lookX = 0; P.lookY = 0;
  let yawT = 0, pitT = 0, tiltT = 0;
  const hipY = lerp(-8, -56, k.stand);
  const eyeY = hipY - 94;
  if (k.stand > 0.5) { P.handL = [-27, hipY + 6]; P.handR = [27, hipY + 6]; }
  else { P.handL = [-16, hipY - 4]; P.handR = [16, hipY - 4]; }
  const rubEye = (w, side) => {
    const h = [side * (11 + Math.sin(t * 9) * 2), eyeY + Math.cos(t * 9) * 2];
    if (side > 0) P.handR = lp2(P.handR, h, w); else P.handL = lp2(P.handL, h, w);
    P.eyeOpen = lerp(P.eyeOpen, 0.3, w);
  };
  const st = k.state;
  if (st === 'play') {
    const act = SPOTS[k.spot].act;
    const A = k.act;
    if (act === 'book') {
      pitT = 0.8; P.smile = 0.55;
      P.handL = [-31, hipY - 6]; P.handR = [31, hipY - 6];
      if (book.flip >= 0) P.handR = [lerp(31, -8, bump(book.flip) * 0.8 + book.flip * 0.2), hipY - 12 - bump(book.flip) * 8];
      if (book.holder === k) P.heldDraw = (c, hy) => drawBookOpen(c, book, 0, hy - 4);
      P.eyeOpen = 0.8;
    } else if (act === 'blocks') {
      yawT = 0.55; pitT = 0.25;
      P.handR = [30, hipY - 10];
      if (blocks.carry) {
        const b = blocks.carry, sz = depthScale(b.y) * 22;
        const hx = (b.x - k.x) / P.s, hy = (b.y - b.h - sz * 0.5 - k.y) / P.s;
        P.handR = [hx - 6, hy]; P.handL = lp2(P.handL, [hx - 20, hy + 2], 0.4);
      }
      if (A.pushT > 0) { const u = 1 - A.pushT / 0.6; P.handR = [lerp(30, 52, bump(u)), lerp(hipY - 10, -48, bump(u))]; }
      if (A.cheer > 0) {
        const c2 = Math.abs(Math.sin(t * 11));
        P.handL = [-4 - c2 * 12, -70]; P.handR = [4 + c2 * 12, -70];
        P.happy = 1; P.mouthO = 0.6; yawT = 0.2;
        if (c2 < 0.12 && !A.patFlag) { A.patFlag = true; Snd.pat(0.03); } else if (c2 > 0.5) A.patFlag = false;
      }
    } else if (act === 'teddy') {
      P.smile = 0.85; P.eyeOpen = 0.85;
      P.bodyRot = Math.sin(t * 1.5) * 0.07;
      let ty = hipY - 22, tx = 0, up = 0;
      if (A.lift >= 0) { up = bump(A.lift / A.liftDur); ty = lerp(hipY - 22, -150, up); tx = Math.sin(A.lift * 3) * 10 * up; pitT = -0.6 * up; P.mouthO = 0.5 * up; P.happy = up > 0.5 ? 1 : 0; }
      P.handL = [tx - 13, ty - 22 + up * 4]; P.handR = [tx + 13, ty - 22 + up * 4];
      if (teddy.holder === k) P.heldDraw = (c) => drawTeddyShape(c, tx, ty, 0.95, teddy.sq, Math.sin(t * 1.5) * 0.1);
    } else if (act === 'ballA' || act === 'ballB') {
      const [bx, by] = ballPos(ball);
      yawT = clamp((bx - k.x) / 130, -1, 1); pitT = 0.45; P.smile = 0.85;
      P.handL = [-22, hipY + 2]; P.handR = [22, hipY + 2];
      if (A.push > 0) {
        const lx = (bx - k.x) / P.s, ly = (by - 16 * depthScale(by) - k.y) / P.s;
        const w = bump(1 - A.push / 0.5);
        P.handL = lp2(P.handL, [lx - 8, ly], w); P.handR = lp2(P.handR, [lx + 8, ly], w);
        P.mouthO = 0.4 * w;
      }
    } else if (act === 'clapA' || act === 'clapB') {
      const dir = act === 'clapA' ? 1 : -1;
      const partner = kidAtSpot(act === 'clapA' ? 'clapB' : 'clapA');
      if (partner && !partner.yawn) {
        const beat = (t * 2.2) % 2;
        yawT = dir * 0.55; P.smile = 1; P.mouthO = 0.45; P.bodyRot = dir * 0.05;
        if (beat < 1) {
          const c2 = bump(beat);
          P.handL = [-6 - (1 - c2) * 16, -70]; P.handR = [6 + (1 - c2) * 16, -70];
        } else {
          const w = bump(beat - 1);
          P.handL = [lerp(-14, dir * 46 - 6, w), -72]; P.handR = [lerp(14, dir * 46 + 6, w), -72];
          if (dir > 0 && w > 0.95 && !k.act.patFlag) { k.act.patFlag = true; Snd.pat(0.025); }
          if (w < 0.5) k.act.patFlag = false;
        }
      } else {
        yawT = Math.sin(t * 0.5 + k.i) * 0.6; P.kick = Math.sin(t * 3 + k.i);
      }
    }
  } else if (st === 'idle') {
    yawT = Math.sin(t * 0.45 + k.i * 2) * 0.6; P.kick = Math.sin(t * 3.2 + k.i);
    P.bodyRot = Math.sin(t * 0.7 + k.i) * 0.03;
    if (k.yawned) { P.eyeOpen = 0.45; P.smile = 0.2; }
  } else if (st === 'walk') {
    P.walk = sstep((k.stand - 0.5) * 2); P.walkPh = k.walkPh;
    const ph = k.walkPh;
    P.hop = Math.abs(Math.sin(ph)) * 2.5 * P.walk;
    P.bodyRot = Math.sin(ph) * 0.035 * P.walk;
    if (k.stand > 0.5) {
      P.handL = [-27 - Math.sin(ph) * 3, hipY + 4 - Math.max(0, Math.sin(ph)) * 7];
      P.handR = [27 - Math.sin(ph) * 3, hipY + 4 - Math.max(0, -Math.sin(ph)) * 7];
    }
    yawT = clamp(k.walkDir * 0.5, -0.5, 0.5);
    if (k.yawned && G.phase === 'play') { P.eyeOpen = 0.42; P.smile = 0.15; rubEye(sstep(Math.sin(k.st * 1.3) * 2), 1); pitT = 0.25; }
    else { P.smile = 0.9; P.eyeOpen = 1; }
  } else if (st === 'seated') {
    const u = ((t + k.i * 1.37) % 4.6) / 4.6;
    pitT = 0.15 + 0.75 * sstep(seg(u, 0.05, 0.8)) * (1 - sstep(seg(u, 0.86, 0.92)));
    tiltT = Math.sin(t * 0.5 + k.i) * 0.09;
    P.bodyRot = Math.sin(t * 0.6 + k.i) * 0.03;
    P.eyeOpen = 0.36 + 0.08 * Math.sin(t * 0.8 + k.i) - pitT * 0.15; P.smile = 0.15;
    const r = (t + k.i * 2.7) % 9;
    if (r < 1.4) rubEye(bump(r / 1.4), k.i % 2 ? 1 : -1);
  } else if (st === 'climax') {
    P.eyeOpen = 0.35; P.smile = 0.3; tiltT = Math.sin(t * 0.5 + k.i) * 0.08;
    yawT = clamp((805 - k.x) / 300, -0.8, 0.8);
  } else if (st === 'drag' || st === 'drop') {
    P.dangle = t * 6;
    P.handL = [-38, -126]; P.handR = [38, -128];
    P.bodyRot = clamp(-k.dragVX * 0.0008, -0.25, 0.25) + Math.sin(t * 5) * 0.03;
    P.mouthO = 0.55; P.eyeOpen = 1.0; P.browUp = 0.7;
    if (k.yawned) { P.eyeOpen = 0.5; P.mouthO = 0.3; }
  } else if (st === 'flop') {
    const e = easeIn(seg(k.flop, 0.25, 1));
    P.compress = e * 0.3;
    P.hop += bump(seg(k.flop, 0, 0.4)) * 9;
    P.handL = lp2([-16, hipY - 4], [-46, -118], easeOut(k.flop * 1.5));
    P.handR = lp2([16, hipY - 4], [46, -120], easeOut(k.flop * 1.5));
    P.eyeOpen = 0.3 * (1 - e); P.mouthO = 0.5;
    pitT = -0.5 * e;
  } else if (st === 'asleep' || (st === 'wake' && isLying(k))) {
    P.eyeOpen = 0; P.breath = Math.sin(t * TAU * 0.23 + k.breathPh);
    P.headRoll = k.headRoll; P.stirArm = k.stirArm;
    P.mouthO = (k.i % 3 === 0) ? 0.2 + 0.12 * P.breath : 0;
    P.smile = 0.3;
  } else if (st === 'wake') {
    const W2 = k.wake;
    if (W2.stage === 'sit') {
      const e = easeOut(W2.t / 0.5);
      P.compress = (1 - e) * 0.3; P.eyeOpen = 0.3 * e; P.mouthO = 0.2;
      P.handL = lp2([-46, -118], [-16, hipY - 4], e); P.handR = lp2([46, -120], [16, hipY - 4], e);
    } else if (W2.stage === 'stretch') {
      const u = W2.t / 1.4, w = bump(u);
      P.handL = lp2(P.handL, [-44, -150], w); P.handR = lp2(P.handR, [44, -150], w);
      P.stretch = w; P.happy = 1; P.mouthO = 0.6 * w; P.smile = 1; pitT = -0.4 * w;
      tiltT = Math.sin(u * TAU) * 0.12;
    }
  }
  // 見る
  if (k.look && t < k.lookUntil && !k.yawn && (st === 'play' || st === 'idle' || st === 'seated')) {
    yawT = clamp((k.look.headX - k.x) / 150, -1, 1);
    pitT = clamp((k.look.headY - k.headY) / 300, -0.5, 0.5) * 0.5;
    P.lookX = yawT; P.lookY = pitT * 1.5;
    P.eyeOpen = Math.min(P.eyeOpen, 0.85); P.smile = 0.3;
  }
  // ヒント（眠そうに目をこする）
  if (k.hint > 0.05 && st === 'play' && !k.yawn) {
    const r = (t * 0.8) % 2.4;
    if (r < 1.2) rubEye(bump(r / 1.2) * k.hint, 1);
    P.eyeOpen = Math.min(P.eyeOpen, lerp(1, 0.5, k.hint));
  }
  if (st === 'climax' || st === 'seated' || st === 'idle') P.lookX = yawT * 0.8;
  // なめらかに
  const kk = Math.min(1, dt * 5);
  k.yawSm += (yawT - k.yawSm) * kk; k.pitSm += (pitT - k.pitSm) * kk; k.tiltSm += (tiltT - k.tiltSm) * kk;
  P.yaw = k.yawSm; P.pitch = k.pitSm; P.headTilt = k.tiltSm;
  if (!P.lookX) P.lookX = P.yaw * 0.6;
  // あくびを重ねる
  if (k.yawn) applyYawn(k, P, hipY, eyeY);
  if (k.tearT > 0) P.tear = Math.max(P.tear, 1 - (t - k.tearT) / 2.6);
  if (k.tearT > 0 && t - k.tearT > 2.6) k.tearT = -9;
  P.blink = k.blinkT >= 0 ? bump(k.blinkT / 0.16) : 0;
  if (k.hopT > 0) { const u = (t - k.hopT) / 0.35; if (u < 1) P.hop += bump(u) * 10; }
}

function applyYawn(k, P, hipY, eyeY) {
  const Y = k.yawn, u = Y.t / Y.dur;
  if (Y.kind === 'mini') {
    const m = bump(seg(u, 0.05, 0.85));
    P.mouth = 0.5 * m; P.mouthO = 0;
    return;
  }
  const inh = sstep(seg(u, 0, 0.28)), rel = sstep(seg(u, 0.6, 0.9));
  const env = inh * (1 - rel);
  P.mouth = sstep(seg(u, 0.04, 0.28)) * (1 - sstep(seg(u, 0.6, 0.84))) * (1 + 0.05 * Math.sin(u * 40));
  P.mouthO = 0;
  P.squeeze = (u > 0.2 && u < 0.68) ? 1 : 0;
  P.happy = 0;
  P.eyeOpen = u < 0.2 ? lerp(P.eyeOpen, 0.3, inh) : lerp(0.25, 0.45, seg(u, 0.68, 0.9));
  P.browUp = env;
  P.pitch = lerp(P.pitch, -0.75, env);
  P.headTilt += 0.15 * env * Y.side;
  P.smile = 0;
  const arm = sstep(seg(u, 0.06, 0.3)) * (1 - sstep(seg(u, 0.58, 0.84)));
  if (arm > 0) {
    P.handL = lp2(P.handL, [-46, hipY - 148], arm);
    P.handR = lp2(P.handR, [46, hipY - 150], arm);
  }
  P.stretch = Math.max(P.stretch, arm);
  P.hop += arm * 2;
  P.bodyRot *= (1 - arm);
  P.lift += 0;
  if (u > 0.8) {
    const r = bump(seg(u, 0.8, 1));
    const sd = Y.side;
    const h = [sd * (11 + Math.sin(G.t * 10) * 2), eyeY + Math.cos(G.t * 10) * 2];
    if (sd > 0) P.handR = lp2(P.handR, h, r); else P.handL = lp2(P.handL, h, r);
  }
  if (u > 0.66) P.tear = sstep(seg(u, 0.66, 0.8));
  P.heldDraw = P.heldDraw && Y.kind === 'normal' ? P.heldDraw : P.heldDraw;
}

// ---------- 全体の流れ ----------
function updatePhase(dt) {
  const T = G.phaseT;
  if (G.phase === 'play') {
    G.dark = Math.max(0, G.dark - dt * 0.6);
    const un = kids.filter((k) => !k.yawned);
    const active = kids.some((k) => k.yawn && k.yawn.kind === 'normal') || orbs.length > 0;
    for (const k of kids) k._hint = false;
    if (un.length) {
      const quiet = G.t - G.lastProgress;
      let cand = null;
      if (!G.anyYawn) cand = kids.find((k) => k.spot === 0 && k.state === 'play') || un[0];
      else {
        let bd = 1e9;
        for (const u of un) for (const y of kids) { if (!y.yawned) continue; const d = kidDist(u, y); if (d < bd) { bd = d; cand = u; } }
        if (!cand) cand = un[0];
      }
      const late = G.phaseT > 34;
      const hintAt = late ? 1 : (G.round === 0 && !G.anyYawn ? 2.5 : 4.5);
      const autoAt = late ? 2.5 : (G.round === 0 && !G.anyYawn ? 7.5 : 9);
      if (!active && quiet > hintAt && cand && cand.state === 'play') cand._hint = true;
      if (!active && quiet > autoAt && cand && !busy(cand)) {
        G.lastProgress = G.t;
        let src = null, bd = 1e9;
        for (const y of kids) { if (!y.yawned || y.yawn || busy(y)) continue; const d = kidDist(y, cand); if (d < bd) { bd = d; src = y; } }
        if (src) { if (startYawn(src, 'normal', src.depth)) src.yawn.reach = bd + 30; }
        else startYawn(cand, 'normal', 0);
      }
    } else {
      const ready = kids.every((k) => k.state === 'seated' && !k.yawn) && orbs.length === 0;
      G.readyT = ready ? G.readyT + dt : 0;
      if (G.readyT > 0.9) startClimax();
    }
  } else if (G.phase === 'climax') {
    G.dark = sstep(T / 3.8);
    const F = G.flags;
    if (T > 1.0 && !F.yawn) { F.yawn = true; for (const k of kids) startYawn(k, 'big', 0); Snd.chord(0.4); }
    if (T > 3.05 && !F.flop) { F.flop = true; for (const k of kids) { k.state = 'flop'; k.flop = 0; k.st = 0; } }
    if (T > 3.55 && !F.blanket) {
      F.blanket = true;
      let i = 0;
      for (const k of kids) { const f = k.futon; f.blanketTarget = 1; f.blanketDelay = i * 0.1; i++; }
      Snd.swish(0.07, 0, 1.2);
    }
    if (T > 4.3 && !F.music) { F.music = true; Snd.lullabyStart(); }
    if (T > 5.4) { G.phase = 'sleep'; G.phaseT = 0; G.stirT = 4; G.breezeT = 0; }
  } else if (G.phase === 'sleep') {
    G.dark = 1;
    G.stirT -= dt;
    if (G.stirT < 0) {
      G.stirT = rand(4, 8);
      const k = kids[Math.floor(Math.random() * kids.length)];
      if (k.state === 'asleep') stir(k, false);
    }
    // しばらく眠ったら、カーテンがそよ風でふわっと揺れて「ここを触ると起きる」を知らせる
    if (T > 14) {
      G.breezeT = (G.breezeT || 0) - dt;
      if (G.breezeT < 0) { G.breezeT = rand(7, 10); G.curtImp = Math.max(G.curtImp, 2.4); }
    }
  } else if (G.phase === 'wake') {
    G.dark = 1 - sstep(T / 2.4);
    if (kids.every((k) => k.state === 'play')) { G.phase = 'play'; G.phaseT = 0; G.lastProgress = G.t; G.anyYawn = false; }
  }
  G.gap = G.dark * (1 - G.curtOpen) * 0 + clamp(1 - G.curtOpen * 3, 0, 1) * G.dark;
}

function startClimax() {
  G.phase = 'climax'; G.phaseT = 0; G.flags = {};
  G.curtTarget = 0;
  Snd.swish(0.09, 0, 2.0);
  for (const k of kids) { k.state = 'climax'; k.st = 0; k._hint = false; }
}

function stir(k, byTap) {
  k.st = 0;
  const r = Math.random();
  if (r < 0.5 || byTap) k.headRollT = k.headRoll > 0 ? rand(-0.45, -0.15) : rand(0.15, 0.45);
  if (r > 0.4) k.stirArmT = k.sleepPose === 'banzai' ? 0 : 1;
  if (r > 0.8 && !byTap) k.sleepPose = k.sleepPose === 'banzai' ? 'out' : 'banzai';
  if (k.futon) { k.futon.blanketV = 1; k.futon.sqv += 1.2; }
}

function startWake() {
  G.phase = 'wake'; G.phaseT = 0; G.curtTarget = 1;
  Snd.swish(0.09, 0, 1.6); Snd.lullabyStop();
  const order = kids.slice().sort(() => Math.random() - 0.5);
  let perm;
  for (let tries = 0; tries < 30; tries++) {
    perm = [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
    if (perm.filter((p, i) => p === kids[i].spot).length <= 1) break;
  }
  order.forEach((k, i) => { k.state = 'wake'; k.wake = { stage: 'wait', t: 0, at: 0.8 + i * 0.28 }; k.newSpot = perm[k.i]; });
  G.round++;
}
function updateWake(k, dt) {
  const W2 = k.wake;
  W2.t += dt;
  if (W2.stage === 'wait') {
    k.headRoll += (0 - k.headRoll) * Math.min(1, dt * 2);
    if (G.phaseT >= W2.at) { W2.stage = 'unfold'; W2.t = 0; k.futon.blanketTarget = 0; Snd.fwump(0.05); }
  } else if (W2.stage === 'unfold') {
    if (W2.t > 0.9) { W2.stage = 'sit'; W2.t = 0; k.futon.sqv -= 2; }
  } else if (W2.stage === 'sit') {
    if (W2.t > 0.5) { W2.stage = 'stretch'; W2.t = 0; Snd.relayNote(4 + (k.i % 3), 0); }
  } else if (W2.stage === 'stretch') {
    if (W2.t > 1.4) {
      if (k.futon) k.futon.claim = null;
      k.futon = null; k.yawned = false; k.caught = false; k.depth = 0;
      k.spot = k.newSpot; k.flop = -1;
      const sp = SPOTS[k.spot];
      startWalk(k, sp.x, sp.y, 'play');
    }
  }
}

// ---------- 小道具の更新 ----------
function updateBall(dt) {
  const b = ball;
  b.u += b.v * dt;
  b.v *= Math.pow(0.78, dt);
  const len = Math.hypot(b.bx - b.ax, b.by - b.ay);
  b.rot += b.v * len * dt / (b.r * depthScale(b.ay));
  const kA = kidAtSpot('ballA'), kB = kidAtSpot('ballB');
  const okA = kA && !kA.yawn, okB = kB && !kB.yawn;
  if (b.hold > 0) {
    b.hold -= dt;
    if (b.hold <= 0) {
      const holderOK = b.holder === 'A' ? okA : okB;
      if (holderOK) { b.v = (b.holder === 'A' ? 1 : -1) * rand(0.42, 0.55); Snd.thud(0.035); b.hop = 0; }
      else b.hold = 0.3;
    }
  } else {
    if (b.u < 0.1 && b.v < 0 && okA) { b.v = 0; b.u = 0.1; b.hold = 0.55; b.holder = 'A'; kA.act.push = 0.5; }
    if (b.u > 0.9 && b.v > 0 && okB) { b.v = 0; b.u = 0.9; b.hold = 0.55; b.holder = 'B'; kB.act.push = 0.5; }
    if (b.u < -0.05) { b.u = -0.05; b.v = -b.v * 0.3; }
    if (b.u > 1.05) { b.u = 1.05; b.v = b.v * -0.3; }
    if (Math.abs(b.v) < 0.06) {
      if (okA && (!okB || b.u < 0.5)) b.v -= 0.12 * dt;
      else if (okB) b.v += 0.12 * dt;
    }
  }
}
function updateProps(dt) {
  updateBlocks(blocks, dt);
  updateBall(dt);
  if (book.flip >= 0) { book.flip += dt / 0.65; if (book.flip >= 1) { book.flip = -1; book.page += 2; } }
  teddy.sqv += (-200 * teddy.sq - 10 * teddy.sqv) * dt; teddy.sq += teddy.sqv * dt;
}

// ---------- エフェクト ----------
function updateEffects(dt) {
  for (let i = orbs.length - 1; i >= 0; i--) {
    const o = orbs[i];
    o.t += dt;
    const u = Math.min(1, o.t / o.dur);
    const [x, y] = orbPos(o, u);
    o.trail.push([x, y]);
    if (o.trail.length > 18) o.trail.shift();
    o.x = x; o.y = y;
    if (u >= 1) { orbs.splice(i, 1); onOrbArrive(o); }
  }
  for (let i = threads.length - 1; i >= 0; i--) { threads[i].t += dt; if (threads[i].t > threads[i].life) threads.splice(i, 1); }
  for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt; if (ripples[i].t > ripples[i].life) ripples.splice(i, 1); }
  for (let i = puffs.length - 1; i >= 0; i--) {
    const p = puffs[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.2, dt); p.vy *= Math.pow(0.3, dt);
    if (p.t > p.life) puffs.splice(i, 1);
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= Math.pow(0.1, dt); p.vy *= Math.pow(0.1, dt); p.vy += 10 * dt;
    if (p.t > p.life) sparks.splice(i, 1);
  }
}

function drawGlow(c, x, y, r, rgb, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + rgb + ',' + a.toFixed(3) + ')');
  g.addColorStop(0.4, 'rgba(' + rgb + ',' + (a * 0.35).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(' + rgb + ',0)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

function drawRipples(c) {
  for (const r of ripples) {
    const u = r.t / r.life;
    const rad = r.R * easeOut(u);
    const a = (r.mini ? 0.25 : 0.4) * (1 - u);
    c.save();
    c.translate(r.x, r.y); c.scale(1, 0.8);
    c.globalCompositeOperation = 'screen';
    const g = c.createRadialGradient(0, 0, Math.max(0, rad - 26), 0, 0, rad);
    g.addColorStop(0, 'rgba(255,225,160,0)'); g.addColorStop(0.75, 'rgba(255,225,160,' + (a * 0.7).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,225,160,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, rad, 0, TAU); c.fill();
    c.restore();
  }
}

function drawThreads(c) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  for (const th of threads) {
    const u = th.t / th.life;
    const a = (th.mini ? 0.25 : 0.35) * (1 - u) * Math.min(1, th.t * 3);
    if (a < 0.01) continue;
    const ax = th.a.mouthX, ay = th.a.mouthY, bx = th.b.headX, by = th.b.headY + 6;
    const d = Math.hypot(bx - ax, by - ay);
    const cx = (ax + bx) / 2, cy = Math.min(ay, by) - (th.mini ? 50 : 80) - d * 0.12;
    c.strokeStyle = 'rgba(255,214,140,' + (a * 0.5).toFixed(3) + ')'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(cx, cy, bx, by); c.stroke();
    c.strokeStyle = 'rgba(255,240,200,' + a.toFixed(3) + ')'; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(cx, cy, bx, by); c.stroke();
    // 糸の上を流れる小さな光
    const n = 4;
    for (let i = 0; i < n; i++) {
      const e = ((G.t * 0.35 + i / n) % 1);
      const x = (1 - e) * (1 - e) * ax + 2 * (1 - e) * e * cx + e * e * bx;
      const y = (1 - e) * (1 - e) * ay + 2 * (1 - e) * e * cy + e * e * by;
      drawGlow(c, x, y, 9, '255,236,190', a * 1.2);
    }
  }
  c.restore();
}

function drawOrbs(c) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const o of orbs) {
    const n = o.trail.length;
    for (let i = 0; i < n; i++) {
      const [x, y] = o.trail[i];
      const a = (i / n) * (o.mini ? 0.25 : 0.35);
      drawGlow(c, x, y, (o.mini ? 7 : 10) * (0.5 + i / n), '255,220,150', a);
    }
    const r = o.mini ? 16 : 26;
    drawGlow(c, o.x, o.y, r * 1.8, '255,200,120', o.mini ? 0.35 : 0.5);
    drawGlow(c, o.x, o.y, r * 0.6, '255,250,230', 0.95);
  }
  c.restore();
}

function drawPuffs(c) {
  for (const p of puffs) {
    const u = p.t / p.life;
    const r = p.r * (1 + u * 1.6);
    const a = (p.dust ? 0.25 : 0.55) * (1 - u) * Math.min(1, p.t * 8);
    softEllipse(c, p.x, p.y, r, r * 0.8, p.dust ? '220,200,170' : '255,252,245', a);
  }
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const p of sparks) {
    const u = p.t / p.life;
    const a = (1 - u) * 0.9;
    drawGlow(c, p.x, p.y, p.r * 4, '255,230,170', a * 0.6);
    c.fillStyle = 'rgba(255,250,230,' + a.toFixed(3) + ')'; c.beginPath(); c.arc(p.x, p.y, p.r * 0.7, 0, TAU); c.fill();
  }
  c.restore();
}

function drawHints(c) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const k of kids) {
    if (k.hint < 0.02) continue;
    const s = k.P.s;
    const pulse = 0.65 + 0.35 * Math.sin(G.t * 4);
    drawGlow(c, k.x, k.y - 70 * s, 125 * s, '255,214,140', 0.3 * k.hint * pulse);
  }
  c.restore();
}

// ---------- 描画 ----------
function render() {
  const t = G.t;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bgCanvas, 0, 0);
  setWorldTransform(ctx);
  drawOutsideDynamic(ctx, t, G.sunI);
  drawWindowFrame(ctx);
  drawClockHands(ctx);
  const open = easeInOut(G.curtOpen);
  const geom = beamGeom(open);
  drawCurtains(ctx, t, open, G.curtImp, (1 - open) * 0.9);
  drawFloorLight(ctx, geom, G.sunI * open, S, DPR);
  for (const f of futons) {
    const occ = f.claim && (f.claim.state === 'seated' || f.claim.state === 'climax' || f.claim.state === 'flop' || f.claim.state === 'asleep' || f.claim.state === 'wake');
    drawFutonBase(ctx, f, !!occ && isLying(f.claim));
  }
  drawRipples(ctx);
  // 影
  for (const k of kids) if (!isLying(k) && k.state !== 'drag' && k.state !== 'drop') drawKidShadow(ctx, k, k.P);
  for (const b of blocks.items) drawBlockShadow(ctx, b);
  if (!teddy.holder) softEllipse(ctx, teddy.x + 4, teddy.y + 2, 22 * depthScale(teddy.y), 7, '40,22,10', 0.3);
  // 奥から順に
  const list = [];
  for (const k of kids) {
    if (k.state === 'drag' || k.state === 'drop') continue;
    if (isLying(k)) list.push({ y: k.futon.yt + 2, fn: () => drawKidLying(ctx, k, k.futon, k.P, t) });
    else list.push({ y: k.y, fn: () => drawKidUpright(ctx, k, k.P) });
  }
  for (const b of blocks.items) list.push({ y: b.y + (b.state === 'tower' ? b.idx * 0.01 : 0) + (b.state === 'carry' ? 30 : 0), fn: () => drawBlock(ctx, b) });
  { const [, by] = ballPos(ball); list.push({ y: by, fn: () => drawBall(ctx, ball) }); }
  if (!book.holder) list.push({ y: book.y, fn: () => drawBookClosed(ctx, book) });
  if (!teddy.holder) list.push({ y: teddy.y, fn: () => drawTeddyShape(ctx, teddy.x, teddy.y, depthScale(teddy.y) * 0.95, teddy.sq, 0) });
  list.sort((a, b) => a.y - b.y);
  for (const o of list) o.fn();
  drawShaft(ctx, geom, G.sunI * open);
  drawDust(ctx, geom, G.sunI * open, G.gap);
  // 抱っこ中の子
  for (const k of kids) {
    if (k.state !== 'drag' && k.state !== 'drop') continue;
    drawKidShadow(ctx, k, k.P);
    drawKidUpright(ctx, k, k.P);
  }
  // 暗くなる部屋
  if (G.dark > 0.005) {
    const dk = G.dark;
    ctx.save();
    ctx.fillStyle = 'rgba(26,20,46,' + (0.5 * dk).toFixed(3) + ')';
    ctx.fillRect(viewL - 5, viewT - 5, viewR - viewL + 10, viewB - viewT + 10);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(580, 170, 30, 580, 200, 520);
    g.addColorStop(0, 'rgba(255,150,70,' + (0.22 * dk).toFixed(3) + ')'); g.addColorStop(0.5, 'rgba(255,140,60,' + (0.08 * dk).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,140,60,0)');
    ctx.fillStyle = g; ctx.fillRect(viewL, viewT, viewR - viewL, viewB - viewT);
    if (G.gap > 0.01) {
      const wh = G.phase === 'sleep' ? sstep((G.phaseT - 12) / 5) : 0;
      const ga = G.gap * (0.85 + 0.15 * Math.sin(t * 0.7)) * (1 + wh * 0.7 * (0.5 + 0.5 * Math.sin(t * 2.1)));
      const lg = ctx.createLinearGradient(570, 0, 592, 0);
      lg.addColorStop(0, 'rgba(255,210,140,0)'); lg.addColorStop(0.5, 'rgba(255,225,160,' + (0.55 * ga).toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,210,140,0)');
      ctx.fillStyle = lg; ctx.fillRect(570, CURT.top + 4, 22, CURT.bot - CURT.top - 2);
      ctx.beginPath(); ctx.moveTo(576, 330); ctx.lineTo(586, 330); ctx.lineTo(700, 760); ctx.lineTo(660, 760); ctx.closePath();
      const fg = ctx.createLinearGradient(0, 330, 0, 760);
      fg.addColorStop(0, 'rgba(255,200,130,' + (0.16 * ga).toFixed(3) + ')'); fg.addColorStop(1, 'rgba(255,200,130,0)');
      ctx.fillStyle = fg; ctx.fill();
    }
    ctx.restore();
  }
  drawRipplesTop();
  drawThreads(ctx);
  drawOrbs(ctx);
  drawPuffs(ctx);
  drawHints(ctx);
  // 周辺減光
  ctx.save();
  const cx = 800, cy = 520;
  const vg = ctx.createRadialGradient(cx, cy, 380, cx, cy, 1050);
  vg.addColorStop(0, 'rgba(30,15,5,0)'); vg.addColorStop(1, 'rgba(30,15,5,' + (0.28 + 0.2 * G.dark).toFixed(3) + ')');
  ctx.fillStyle = vg; ctx.fillRect(viewL - 5, viewT - 5, viewR - viewL + 10, viewB - viewT + 10);
  ctx.restore();
}
function drawRipplesTop() { /* 波紋は床に描画済み */ }

// ---------- 入力 ----------
function toVirtual(e) {
  const r = canvas.getBoundingClientRect();
  const sx = e.clientX - r.left, sy = e.clientY - r.top;
  if (ROT) return [(sy - OX) / S, (W - sx - OY) / S];
  return [(sx - OX) / S, (sy - OY) / S];
}
function hitKid(x, y) {
  let best = null, bd = 1e9;
  for (const k of kids) {
    let d;
    if (isLying(k) || k.state === 'flop') {
      const f = k.futon;
      const cx = f.cx, cy = (f.yt + f.yb) / 2;
      d = Math.hypot((x - cx) / (futonW(f, cy) * 0.6), (y - cy) / ((f.yb - f.yt) * 0.62));
    } else {
      const s = k.P.s;
      const cy = k.y - k.lift - (62 + 30 * k.stand) * s;
      d = Math.hypot((x - k.x) / (58 * s), (y - cy) / ((78 + 18 * k.stand) * s));
    }
    if (d < 1 && d < bd) { bd = d; best = k; }
  }
  return best;
}
let ptr = null;
canvas.addEventListener('pointerdown', (e) => {
  Snd.init();
  e.preventDefault();
  if (ptr) return;
  const [x, y] = toVirtual(e);
  ptr = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x, y, kid: hitKid(x, y), moved: false, drag: null, lx: x, lt: performance.now() };
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
});
canvas.addEventListener('pointermove', (e) => {
  if (!ptr || e.pointerId !== ptr.id) return;
  e.preventDefault();
  const [x, y] = toVirtual(e);
  if (!ptr.moved && Math.hypot(e.clientX - ptr.sx, e.clientY - ptr.sy) > 14) {
    ptr.moved = true;
    if (ptr.kid && canDrag(ptr.kid)) { ptr.drag = ptr.kid; startDrag(ptr.kid); }
  }
  if (ptr.drag) {
    const now = performance.now();
    const dtm = Math.max(1, now - ptr.lt);
    ptr.drag.dragVX = lerp(ptr.drag.dragVX, (x - ptr.lx) / dtm * 1000, 0.3);
    ptr.lx = x; ptr.lt = now;
    moveDrag(ptr.drag, x, y);
  }
  ptr.x = x; ptr.y = y;
});
function endPointer(e) {
  if (!ptr || e.pointerId !== ptr.id) return;
  const [x, y] = toVirtual(e);
  if (ptr.drag) endDrag(ptr.drag);
  else if (!ptr.moved) tap(x, y, ptr.kid);
  else if (!ptr.kid) tap(x, y, null);
  ptr = null;
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
document.addEventListener('contextmenu', (e) => e.preventDefault());

function canDrag(k) { return G.phase === 'play' && (k.state === 'play' || k.state === 'idle' || k.state === 'seated' || k.state === 'walk'); }
function startDrag(k) {
  detachProps(k);
  k.state = 'drag'; k.st = 0; k.standTarget = 1; k.dragVX = 0; k.pendingFuton = -1;
  Snd.lift();
  G.lastProgress = G.t;
}
function moveDrag(k, x, y) {
  const s = depthScale(clamp(y + 120, 400, 975)) * KS;
  const fy = clamp(y + 87 * s + 40, 400, 975);
  k.x = clamp(x, 110, 1490);
  k.y = fy;
  k.lift = Math.max(0, fy - y - 87 * depthScale(fy) * KS);
}
function endDrag(k) { k.state = 'drop'; k.liftV = 0; }

function tap(x, y, k) {
  G.lastProgress = G.t;
  if (G.phase === 'play') {
    if (k) {
      if (!k.yawned && !k.yawn) { startYawn(k, 'normal', 0); return; }
      if (k.yawned && !k.yawn && (k.state === 'seated' || k.state === 'idle' || k.state === 'play')) { startYawn(k, 'normal', k.depth); return; }
      k.hopT = G.t; Snd.squeak();
      return;
    }
  } else if (G.phase === 'sleep') {
    if (k && k.state === 'asleep') {
      if (!k.yawn) { k.relayId = G.relaySeq++; startYawn(k, 'mini', 0); stir(k, true); }
      return;
    }
  }
  // 窓・カーテン
  if (x > CURT.L - 10 && x < CURT.R + 10 && y > 10 && y < CURT.bot + 6) {
    G.curtImp = 6; birdScare();
    Snd.swish(0.035, 0, 0.6);
    if (G.phase === 'sleep' && G.phaseT > 3) startWake();
    return;
  }
  if (G.phase !== 'play') return;
  // 小道具
  const sz = blockSize(blocks.by);
  if (Math.abs(x - blocks.bx) < 70 && y > blocks.by - sz * 6 - 20 && y < blocks.by + 70) {
    if (!toppleBlocks(blocks, x < blocks.bx ? 1 : -1)) {
      for (const b of blocks.items) if (b.state === 'floor') { b.state = 'fall'; b.vh = rand(120, 220); b.vx = rand(-40, 40); b.vy = rand(-10, 10); b.vr = rand(-4, 4); }
    }
    return;
  }
  const [bx, by] = ballPos(ball);
  if (Math.hypot(x - bx, y - (by - 16)) < 45) { ball.hold = 0; ball.v = (bx < (ball.ax + ball.bx) / 2 ? 1 : -1) * 0.75; Snd.thud(0.05); return; }
  if (!teddy.holder && Math.hypot(x - teddy.x, y - (teddy.y - 25)) < 45) { teddy.sqv += 6; Snd.squeak(); return; }
  if (teddy.holder && teddy.holder.state === 'play' && Math.hypot(x - teddy.holder.x, y - (teddy.holder.y - 40)) < 40) { teddy.sqv += 6; Snd.squeak(); return; }
  if (!book.holder && Math.hypot(x - book.x, y - book.y) < 40) { Snd.page(); return; }
  // 床をタップ：小さな光
  ripples.push({ x, y, t: 0, life: 0.7, R: 50, mini: true });
}

// ---------- ループ ----------
function update(dt) {
  G.t += dt; G.phaseT += dt;
  const csp = dt / 2.2;
  G.curtOpen = clamp(G.curtOpen + clamp(G.curtTarget - G.curtOpen, -csp, csp), 0, 1);
  G.curtImp *= Math.pow(0.25, dt);
  G.sunI = 0.8 + 0.2 * vnoise(G.t * 0.1);
  updateDust(dt, G.t);
  updateBird(dt, G.phase === 'play' && G.curtOpen > 0.9);
  for (const f of futons) updateFuton(f, dt);
  updateProps(dt);
  for (const k of kids) updateKid(k, dt);
  updateEffects(dt);
  updatePhase(dt);
  Snd.tick();
}

let last = performance.now();
let running = true;
function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (running) update(dt);
  render();
  requestAnimationFrame(frame);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 200));
document.addEventListener('visibilitychange', () => { last = performance.now(); });
resize();
requestAnimationFrame(frame);

// テスト用フック
window.__x09 = {
  G, kids, futons,
  step(sec) { const n = Math.round(sec / (1 / 60)); for (let i = 0; i < n; i++) update(1 / 60); },
  pause(v) { running = !v; },
  tap(x, y) { tap(x, y, hitKid(x, y)); },
};
