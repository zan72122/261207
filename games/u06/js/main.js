'use strict';
// ---- 進行・入力・描画ループ ----
const SLOTS = [{ x: 330, y: 552 }, { x: 735, y: 482 }, { x: 965, y: 652 }, { x: 560, y: 716 }];
const SETS = [
  { bucket: 'snail', crate: 'cat', mat: 'chalk', umbrella: 'sparrow' },
  { bucket: 'frog', crate: 'snail', mat: 'chalk', umbrella: 'cat' }
];
let T = 0, CYCLE = 0;
const OBJS = [], RES = [], SPARK = [];
let REP = null, QUEUE = [], repGap = 0, lastRepEnd = -99;
const S = { sun: 0, cloud: 1, rain: 0.7, rainbow: 0, marks: 1, dry: 1, quiet: 0, focus: 0, fx: 600, fy: 500, fr: 300 };
let phase = 'intro', phaseT = 0, lastInput = 0, hintT = 0, rainbowT = -99, showerFired = {};
let cv, ctx, vw, vh, scl = 1, ox = 0, oy = 0, dpr = 1;
let drag = null;

['bucket', 'crate', 'mat', 'umbrella'].forEach(k => OBJS.push({ kind: k, hx: 0, hy: 0, x: 0, y: 0, lift: 0, state: 'home', anim: null, revealed: false, played: false, patch: null, trace: null, snail: null, bounce: 0, hint: -1 }));

function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function assign(keepPos) {
  const set = SETS[CYCLE % 2], free = [0, 1, 2, 3], place = {};
  const take = i => { free.splice(free.indexOf(i), 1); return SLOTS[i]; };
  const keys = Object.keys(set);
  const catK = keys.find(k => set[k] === 'cat'), frogK = keys.find(k => set[k] === 'frog');
  place[catK] = take(pick([0, 2]));
  if (frogK) place[frogK] = take(pick([1, 3].filter(i => free.includes(i))));
  const rest = shuffle(keys.filter(k => !place[k])), fr = shuffle(free.slice());
  rest.forEach((k, i) => place[k] = SLOTS[fr[i]]);
  OBJS.forEach(o => { o.hx = place[o.kind].x; o.hy = place[o.kind].y; o.snail = null; if (!keepPos) { o.x = o.hx; o.y = o.hy; } });
  OBJS.forEach(o => TR[set[o.kind]].build(o));
  OBJS.forEach(o => buildPatch(o));
  Scene.rebuildMarks(OBJS);
}
// ---- 置き場所さがし ----
function vrect(kind, x, y) { const f = FP[kind]; return [x - f.hw, y - f.hd * K - f.h, x + f.hw, y + f.hd * K]; }
function prect(kind, x, y) { const f = FP[kind]; return [x - f.hw, y - f.hd * K, x + f.hw, y + f.hd * K]; }
function rOver(a, b, g) { const ox = Math.min(a[2], b[2]) - Math.max(a[0], b[0]) + g, oy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]) + g; return ox > 0 && oy > 0 ? Math.min(ox, oy) : 0; }
function penalty(o, x, y) {
  const f = FP[o.kind]; let p = 0;
  if (x - f.hw < 10 || x + f.hw > W - 10) p += 2000;
  if (y - f.hd * K - f.h < HZ + 8 || y + f.hd * K > H - 6) p += 2000;
  const me = vrect(o.kind, x, y);
  OBJS.forEach(q => {
    p += rOver(me, prect(q.kind, q.hx, q.hy), 12) * 8;
    if (q !== o) {
      p += rOver(me, vrect(q.kind, q.hx, q.hy), 8) * 6;
      if (q.state !== 'home') p += rOver(me, vrect(q.kind, q.x, q.y), 8) * 6;
    }
  });
  PUDDLES.forEach(pd => { p += rOver([x - f.hw, y - f.hd * K * 0.6, x + f.hw, y + f.hd * K], [pd.x - pd.rx, pd.y - pd.ry, pd.x + pd.rx, pd.y + pd.ry], 4) * 12 + rOver(me, [pd.x - pd.rx, pd.y - pd.ry, pd.x + pd.rx, pd.y + pd.ry], 0) * 2; });
  BUSHES.forEach(b => { p += rOver(me, [b.x - b.rx, b.y - b.ry * 0.8, b.x + b.rx, b.y + b.ry * 0.9], 10) * 6; });
  OBJS.forEach(q => {
    const t = q.trace; if (!t) return;
    const pts = t.type === 'cat' ? t.prints : t.type === 'frog' ? t.lands : null;
    if (pts) pts.forEach(pt => { if (!pt.inside && pt.x > me[0] - 6 && pt.x < me[2] + 6 && pt.y > me[1] - 6 && pt.y < me[3] + 6) p += 10; });
    if (t.D) p += rOver(me, [t.D.x - 45, t.D.y - 80, t.D.x + 45, t.D.y + 10], 10) * 6;
  });
  CAT_SPOTS.forEach(s => { p += rOver(me, [s.x - 45, s.y - 80, s.x + 45, s.y + 10], 6) * 3; });
  return p;
}
function findSpot(o, px, py, wNear) {
  let best = null, bs = 1e9;
  for (let x = 70; x <= W - 70; x += 18) for (let y = HZ + 60; y <= H - 10; y += 10) {
    const sc = penalty(o, x, y) + gdist(x, y, px, py) * wNear;
    if (sc < bs) { bs = sc; best = { x, y }; }
  }
  return best;
}
// ---- 物の動き ----
function moveObj(o, tx, ty, next, dur, peak) {
  o.anim = { sx: o.x, sy: o.y, sl: o.lift, tx, ty, t: 0, dur: dur || 1.05, next, peak: peak == null ? 64 : peak };
  o.state = 'moving';
}
function updateObj(o, dt) {
  if (o.hint >= 0) { o.hint += dt; const u = o.hint / 0.9; o.bounce = u < 1 ? Math.abs(Math.sin(u * TAU)) * 7 * (1 - u * 0.4) : 0; if (u >= 1) { o.hint = -1; o.bounce = 0; } }
  if (o.state === 'drag' && drag && drag.o === o) {
    const k = Math.min(1, dt * 14);
    o.x += (drag.tx - o.x) * k; o.y += (drag.ty - o.y) * k; o.lift += (46 - o.lift) * k;
  }
  const a = o.anim; if (!a) return;
  a.t += dt; const u = clamp(a.t / a.dur, 0, 1);
  const pk = Math.max(a.peak, a.sl);
  if (u < 0.28) o.lift = lerp(a.sl, pk, ease(u / 0.28));
  else if (u < 0.72) o.lift = pk + Math.sin((u - 0.28) / 0.44 * Math.PI) * 5;
  else { const v = (u - 0.72) / 0.28; o.lift = pk * (1 - v * v); }
  const v = ease((u - 0.18) / 0.6);
  o.x = lerp(a.sx, a.tx, v); o.y = lerp(a.sy, a.ty, v);
  if (u >= 1) {
    o.x = a.tx; o.y = a.ty; o.lift = 0; o.anim = null; o.state = a.next;
    Snd.thud(o.kind);
    for (let i = 0; i < 4; i++) Scene.splash(o.x + rnd(-1, 1) * FP[o.kind].hw, o.y + FP[o.kind].hd * K * rnd(0.3, 1), 1);
    if (o.state === 'aside' && !o.played && phase !== 'shower') enqueue(o);
    if (o.state === 'home') { o.played = false; if (o.snail && o.trace.type === 'snail') { } }
  }
}
function liftObj(o) {
  if (phase === 'shower') return;
  o.revealed = true;
  const s = findSpot(o, o.hx, o.hy, 0.35);
  Snd.pop();
  moveObj(o, s.x, s.y, 'aside');
}
function returnObj(o, dur) {
  Snd.pop();
  if (REP && REP.o === o) endRep(true);
  QUEUE = QUEUE.filter(q => q !== o);
  moveObj(o, o.hx, o.hy, 'home', dur);
}
// ---- 再生のじゅんばん（いちどにひとつ）----
function enqueue(o) { if (!QUEUE.includes(o) && !(REP && REP.o === o)) QUEUE.push(o); }
function startRep(o) {
  const tr = TR[o.trace.type];
  REP = { o, t: -1.7, fired: {}, ev(tm, key) { key = key || ('t' + tm); if (!this.fired[key] && this.t >= tm) { this.fired[key] = true; return true; } return false; } };
  tr.start(REP);
  o.played = true;
  const f = tr.focus(o); S.fx = f.x; S.fy = f.y; S.fr = f.r;
}
function endRep(cancel) { REP = null; repGap = cancel ? 0.3 : 1.2; lastRepEnd = T; }
function updateRep(dt) {
  if (!REP) {
    repGap -= dt;
    if (repGap <= 0 && QUEUE.length && phase !== 'shower') { const o = QUEUE.shift(); if (o.state === 'aside') startRep(o); }
    return;
  }
  REP.t += dt;
  if (REP.ev(-1.55, 'chime')) Snd.chime();
  if (REP.t >= 0) TR[REP.o.trace.type].update(REP, dt);
  if (REP.t >= REP.dur) endRep(false);
}
// ---- 生きもの（再生のあとに本物がいる）----
function spawnResident(type, D, dir) {
  if (type === 'sparrow') {
    const ex = RES.filter(r => r.type === 'sparrow' && r.st !== 'out');
    if (ex.length) { ex.forEach(r => r.hop = 0.01); return; }
    BENCH_SPOTS.forEach((b, i) => RES.push({ type, x: b.x, y: b.y, dir: i ? -1 : 1, t: rnd(0, 3), a: 0, st: 'in', hop: -1, peck: 0, nextAct: rnd(2, 5), nextChirp: rnd(12, 22) }));
    return;
  }
  const ex = RES.find(r => r.type === type && r.st !== 'out' && gdist(r.x, r.y, D.x, D.y) < 20);
  if (ex) { ex.react = 0.8; return; }
  if (type === 'cat') RES.push({ type, x: D.x, y: D.y, dir: D.dir, t: 0, a: 0, st: 'in', blinkT: 2, react: 0 });
  if (type === 'frog') RES.push({ type, x: D.x, y: D.y, dir: dir || 1, t: 0, a: 0, st: 'in', puffT: 3, puff: 0 });
}
function updateRes(dt) {
  RES.forEach(r => {
    r.t += dt;
    if (r.st === 'in') { r.a = Math.min(1, r.a + dt / 0.8); if (r.a >= 1) r.st = 'idle'; }
    if (r.type === 'cat') {
      r.blinkT -= dt; if (r.blinkT < -0.18) r.blinkT = rnd(2.5, 5);
      if (r.react > 0) r.react -= dt;
      if (r.st === 'out') { r.x -= r.dir * 55 * dt; r.a -= dt / 1.6; }
    } else if (r.type === 'sparrow') {
      if (r.st === 'out') { r.x += 220 * dt; r.y -= 140 * dt; r.a -= dt / 1.5; return; }
      r.nextAct -= dt;
      if (r.nextAct < 0) { r.nextAct = rnd(1.5, 4); if (Math.random() < 0.5) r.dir *= -1; else r.hop = 0.01; }
      if (r.hop >= 0) { r.hop += dt / 0.3; if (r.hop >= 1) r.hop = -1; }
      r.nextChirp -= dt;
      if (r.nextChirp < 0) { r.nextChirp = rnd(14, 26); if (!REP && S.quiet < 0.5) Snd.chirp(1); }
    } else if (r.type === 'frog') {
      r.puffT -= dt;
      if (r.puffT < 0) { r.puffT = rnd(4, 8); r.puffA = 0; }
      if (r.puffA != null) { r.puffA += dt; r.puff = Math.abs(Math.sin(r.puffA * Math.PI / 0.25)); if (r.puffA > 0.75) { r.puffA = null; r.puff = 0; } }
      if (r.st === 'out') {
        r.ot = (r.ot || 0) + dt;
        const p = Scene.inPuddle(r.x, r.y) || PUDDLES.reduce((b, q) => gdist(r.x, r.y, q.x, q.y) < gdist(r.x, r.y, b.x, b.y) ? q : b);
        r.x += (p.x - r.x) * dt * 1.2; r.y += (p.y - r.y) * dt * 1.2;
        if (r.ot > 0.5 && !r.plopped) { r.plopped = true; Scene.addRipple(p.x + (r.x - p.x) * 0.6, p.y + (r.y - p.y) * 0.6, 1); }
        r.a -= dt / 0.7;
      }
    }
  });
  for (let i = RES.length - 1; i >= 0; i--) if (RES[i].st === 'out' && RES[i].a <= 0) RES.splice(i, 1);
}
function drawRes(c, r) {
  const a = clamp(r.a, 0, 1); if (a <= 0) return;
  c.save(); c.globalAlpha = a;
  if (r.type === 'cat') {
    const off = r.st === 'in' ? -r.dir * (1 - a) * 34 : 0;
    c.fillStyle = 'rgba(40,30,20,0.22)'; ell(c, r.x + off, r.y, 26, 6); c.fill();
    const blink = r.react > 0 ? 0 : (r.blinkT < 0 ? 0.1 : 1);
    if (r.st === 'out') drawCat(c, r.x, r.y, -r.dir, 'walk', r.t * 7, 1, 1.15);
    else drawCat(c, r.x + off, r.y, r.dir, 'sit', r.t * 1.6, blink, 1.15);
  } else if (r.type === 'sparrow') {
    const h = r.hop >= 0 ? Math.sin(r.hop * Math.PI) * 6 : 0;
    drawSparrow(c, r.x, r.y - h, r.dir, Math.max(0, Math.sin(r.t * 0.9) - 0.85) * 4, r.st === 'out', r.t * 26, 1.3);
  } else if (r.type === 'frog') {
    c.fillStyle = 'rgba(40,40,20,0.2)'; ell(c, r.x, r.y, 26, 5); c.fill();
    drawFrog(c, r.x, r.y, r.dir, r.puff || 0, 0, 1.75);
  }
  c.restore();
}
function tapRes(r) {
  if (r.type === 'cat') { Snd.meow(true); r.react = 0.9; }
  else if (r.type === 'sparrow') { Snd.chirp(2); RES.forEach(q => { if (q.type === 'sparrow') q.hop = 0.01; }); }
  else if (r.type === 'frog') { Snd.kero(2); r.puffA = 0; }
}
// ---- 入力 ----
function toLogical(e) { return { x: (e.clientX - ox) / scl, y: (e.clientY - oy) / scl }; }
function hitObj(x, y) {
  let best = null;
  OBJS.forEach(o => {
    const f = FP[o.kind], L = o.lift;
    if (x > o.x - f.hw - 22 && x < o.x + f.hw + 22 && y > o.y - f.hd * K - f.h - L - 26 && y < o.y + f.hd * K + 26) {
      if (!best || o.y > best.y) best = o;
    }
  });
  return best;
}
function hitRes(x, y) {
  return RES.find(r => r.st !== 'out' && Math.abs(x - r.x) < 42 && y > r.y - 80 && y < r.y + 20);
}
function onDown(e) {
  Snd.init();
  e.preventDefault();
  lastInput = T;
  if (drag) return;
  const p = toLogical(e);
  const o = hitObj(p.x, p.y);
  if (o && (o.state === 'home' || o.state === 'aside') && phase !== 'shower') {
    drag = { o, id: e.pointerId, sx: p.x, sy: p.y, gx: o.x - p.x, gy: o.y - p.y, moved: false, tx: o.x, ty: o.y, from: o.state };
    try { cv.setPointerCapture(e.pointerId); } catch (er) { }
    return;
  }
  const r = hitRes(p.x, p.y);
  if (r) { tapRes(r); return; }
  if (p.y > HZ) {
    if (Scene.addRipple(p.x, p.y, 1)) Snd.plip(0.05);
    else if (!o) { Scene.splash(p.x, p.y, 4); }
  }
}
function onMove(e) {
  if (!drag || e.pointerId !== drag.id) return;
  e.preventDefault();
  lastInput = T;
  const p = toLogical(e), o = drag.o;
  if (!drag.moved && Math.hypot(p.x - drag.sx, p.y - drag.sy) > 14) {
    drag.moved = true;
    if (drag.from === 'home') o.revealed = true;
    o.state = 'drag'; Snd.pop();
  }
  if (drag.moved) {
    const f = FP[o.kind];
    drag.tx = clamp(p.x + drag.gx, f.hw + 4, W - f.hw - 4);
    drag.ty = clamp(p.y + drag.gy, HZ + f.hd * K + f.h + 10, H - f.hd * K - 4);
  }
}
function onUp(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const o = drag.o, d = drag; drag = null;
  lastInput = T;
  if (!d.moved) {
    if (o.state === 'home') liftObj(o);
    else if (o.state === 'aside') {
      if ((REP && REP.o === o) || QUEUE.includes(o)) { o.hint = 0; Snd.step(); }
      else returnObj(o);
    }
    return;
  }
  if (gdist(o.x, o.y, o.hx, o.hy) < 60) { returnObj(o, 0.5); return; }
  let s = { x: o.x, y: o.y };
  if (penalty(o, o.x, o.y) > 2) s = findSpot(o, o.x, o.y, 0.6);
  moveObj(o, s.x, s.y, 'aside', 0.55, o.lift);
}
// ---- 天気の進行 ----
function goShower() {
  phase = 'shower'; phaseT = 0; showerFired = {};
  if (REP) endRep(true);
  QUEUE = [];
  RES.forEach(r => { if (r.st !== 'out') { r.st = 'out'; if (r.type === 'frog') Snd.plop(); } });
}
function fireOnce(k, tm) { if (!showerFired[k] && phaseT >= tm) { showerFired[k] = true; return true; } return false; }
function updatePhase(dt) {
  phaseT += dt;
  const app = (k, v, rate) => { S[k] += (v - S[k]) * Math.min(1, dt * rate); };
  if (phase === 'intro') {
    S.rain = Math.max(0, 0.7 * (1 - phaseT / 3.5));
    app('cloud', phaseT > 1.5 ? 0.12 : 1, 0.6);
    app('sun', phaseT > 2.5 ? 1 : 0, 0.6);
    if (phaseT > 8) { phase = 'play'; phaseT = 0; }
  } else if (phase === 'play') {
    app('cloud', 0.12, 0.5); app('sun', 1, 0.5); S.rain = Math.max(0, S.rain - dt * 0.4);
    S.quiet = Math.max(0, S.quiet - dt);
    const all = OBJS.every(o => o.revealed);
    const busy = REP || QUEUE.length || drag || OBJS.some(o => o.anim);
    if (!busy && ((all && T - lastRepEnd > 10 && T - lastInput > 4) || (T - lastInput > 80 && phaseT > 60))) goShower();
  } else if (phase === 'shower') {
    S.quiet = 1;
    app('cloud', phaseT < 10.5 ? 0.72 : 0.12, 0.7); app('sun', phaseT < 10.5 ? 0.35 : 1, 0.7);
    if (fireOnce('rs', 2.4)) Snd.rainStart();
    if (phaseT > 2.4 && phaseT < 10.5) S.rain = Math.min(1, S.rain + dt / 1.2);
    if (phaseT > 10.5) S.rain = Math.max(0, S.rain - dt / 1.5);
    if (phaseT > 3.2 && phaseT < 6) { S.dry = Math.max(0, S.dry - dt / 2.4); S.marks = Math.max(0, S.marks - dt / 2.4); }
    if (fireOnce('as', 6.0)) {
      S.dry = 0; S.marks = 0; CYCLE++;
      OBJS.forEach(o => { if (o.state === 'drag') o.state = 'aside'; o.revealed = false; o.played = false; });
      assign(true);
    }
    OBJS.forEach((o, i) => { if (fireOnce('mv' + i, 6.3 + i * 0.9)) { Snd.whoosh(); moveObj(o, o.hx, o.hy, 'home', 1.2, 70); } });
    if (fireOnce('re', 10.5)) Snd.rainStop();
    if (phaseT > 11.5) { S.dry = 1; S.marks = Math.min(1, S.marks + dt / 2.5); }
    if (fireOnce('rb', 13)) { rainbowT = T; Snd.rainbow(); }
    if (phaseT > 15.5) { phase = 'play'; phaseT = 0; S.quiet = 0.5; lastInput = T; }
  }
  const rb = T - rainbowT;
  S.rainbow = rb < 0 ? 0 : rb < 3 ? rb / 3 : rb < 30 ? 1 : Math.max(0, 1 - (rb - 30) / 5);
  S.focus += ((REP ? 1 : 0) - S.focus) * Math.min(1, dt * 2.5);
}
function updateHint() {
  if (phase === 'shower' || REP || QUEUE.length || drag) return;
  if (T - lastInput < 6 || T - hintT < 5.5 || T < 6) return;
  const cand = OBJS.filter(o => o.state === 'home' && !o.revealed);
  const list = cand.length ? cand : OBJS.filter(o => o.state === 'home');
  if (!list.length) return;
  const o = pick(list); o.hint = 0; hintT = T;
  for (let i = 0; i < 5; i++) SPARK.push({ x: o.x + rnd(-0.6, 0.6) * FP[o.kind].hw, y: o.y - FP[o.kind].h - rnd(0, 30), vx: rnd(-10, 10), vy: rnd(-30, -10), t: -i * 0.12, life: 1.0 });
}
// ---- 描画 ----
function isDryAt(x, y) { return OBJS.some(o => (o.state !== 'home' && insideHome(o, x, y, -8)) || (Math.abs(x - o.x) < FP[o.kind].hw + 10 && Math.abs(y - o.y) < FP[o.kind].hd * K + 20)); }
function draw() {
  const c = ctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#9c8670'; c.fillRect(0, 0, vw, vh);
  c.setTransform(scl * dpr, 0, 0, scl * dpr, ox * dpr, oy * dpr);
  Scene.drawSky(c, S);
  Scene.drawGround(c, S);
  Scene.drawPuddles(c, S, T);
  OBJS.forEach(o => {
    if (o.state === 'home' || !o.patch || S.dry <= 0.01) return;
    c.globalAlpha = S.dry;
    c.drawImage(o.patch.cv, o.patch.x, o.patch.y, o.patch.w, o.patch.h);
    const tr = TR[o.trace.type]; if (tr.extra) tr.extra(c, o);
    c.globalAlpha = 1;
  });
  if (REP && REP.t < 0.3) {
    const o = REP.o, f = FP[o.kind], u = clamp((REP.t + 1.6) / 1.3, 0, 1), pulse = Math.sin(Math.PI * clamp((REP.t + 1.7) / 2, 0, 1));
    c.save(); fpPath(c, o.kind, o.hx, o.hy); c.clip();
    const bx = lerp(o.hx - f.hw - 80, o.hx + f.hw + 80, u);
    const g = c.createLinearGradient(bx - 60, 0, bx + 60, 0);
    g.addColorStop(0, 'rgba(255,252,230,0)'); g.addColorStop(0.5, 'rgba(255,252,230,0.45)'); g.addColorStop(1, 'rgba(255,252,230,0)');
    c.fillStyle = g; c.fillRect(bx - 60, o.hy - f.hd, 120, f.hd * 2);
    c.restore();
    c.strokeStyle = 'rgba(255,250,215,' + (0.75 * pulse) + ')'; c.lineWidth = 3; fpPath(c, o.kind, o.hx, o.hy, 2); c.stroke();
  }
  Scene.drawFxLow(c);
  OBJS.forEach(o => drawShadow(c, o));
  const list = OBJS.map(o => ({ y: o.y, o })).concat(RES.map(r => ({ y: r.y, r })));
  list.sort((a, b) => a.y - b.y);
  list.forEach(it => { if (it.o) drawObject(c, it.o); else drawRes(c, it.r); });
  if (REP && REP.t >= 0) TR[REP.o.trace.type].draw(c, REP);
  SPARK.forEach(s => {
    if (s.t < 0) return;
    const a = Math.sin(Math.PI * clamp(s.t / s.life, 0, 1)), r = 5 * a;
    c.fillStyle = 'rgba(255,250,200,' + a + ')';
    c.beginPath(); c.moveTo(s.x - r, s.y); c.lineTo(s.x - r * 0.2, s.y - r * 0.2); c.lineTo(s.x, s.y - r); c.lineTo(s.x + r * 0.2, s.y - r * 0.2); c.lineTo(s.x + r, s.y); c.lineTo(s.x + r * 0.2, s.y + r * 0.2); c.lineTo(s.x, s.y + r); c.lineTo(s.x - r * 0.2, s.y + r * 0.2); c.closePath(); c.fill();
  });
  Scene.drawFxHigh(c, S, T);
  if (S.focus > 0.01) {
    const g = c.createRadialGradient(S.fx, S.fy, S.fr, S.fx, S.fy, S.fr + 520);
    g.addColorStop(0, 'rgba(30,40,55,0)'); g.addColorStop(1, 'rgba(30,40,55,' + (0.2 * S.focus) + ')');
    c.fillStyle = g; c.fillRect(-100, -100, W + 200, H + 200);
  }
  if (S.cloud > 0.2) { c.fillStyle = 'rgba(200,208,220,' + (0.1 * (S.cloud - 0.2)) + ')'; c.fillRect(0, 0, W, H); }
}
// ---- ループ ----
let lastNow = 0;
function frame(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - (lastNow || now)) / 1000));
  lastNow = now; T += dt;
  updatePhase(dt);
  Scene.updateClouds(dt, S);
  Scene.updateFx(dt, S, T, isDryAt);
  OBJS.forEach(o => updateObj(o, dt));
  updateRep(dt);
  updateRes(dt);
  updateHint();
  SPARK.forEach(s => { s.t += dt; if (s.t > 0) { s.x += s.vx * dt; s.y += s.vy * dt; } });
  for (let i = SPARK.length - 1; i >= 0; i--) if (SPARK[i].t > SPARK[i].life) SPARK.splice(i, 1);
  draw();
  requestAnimationFrame(frame);
}
function resize() {
  vw = window.innerWidth; vh = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr);
  cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
  scl = Math.max(vw / W, vh / H); ox = (vw - W * scl) / 2; oy = (vh - H * scl) / 2;
  const np = clamp(scl * dpr, 0.5, 2.2);
  if (!Scene.cvWet || Math.abs(np - PR) > 0.08) {
    PR = np; Scene.build();
    if (OBJS[0].trace) { OBJS.forEach(o => buildPatch(o)); Scene.rebuildMarks(OBJS); }
  }
}
function init() {
  cv = document.getElementById('c'); ctx = cv.getContext('2d');
  resize();
  assign(false);
  window.addEventListener('resize', () => setTimeout(resize, 120));
  cv.addEventListener('pointerdown', onDown, { passive: false });
  cv.addEventListener('pointermove', onMove, { passive: false });
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
  const unlock = () => Snd.init();
  ['touchstart', 'touchend', 'mousedown', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, unlock, { passive: true, capture: true }));
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('contextmenu', e => e.preventDefault());
  requestAnimationFrame(frame);
}
window.addEventListener('load', init);
