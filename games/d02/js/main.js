'use strict';
// ---- 本体：状態・入力・描画 ----
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const V = { s: 1, dpr: 1, ox: 0, oy: 0, k: 1 };
const SP = {};
const bgCache = [];
const WST = [];

const S = {
  phase: 'intro', pt: 0, floor: 1, shown: 1, pos: 1, dir: 1, door: 0,
  lit: Array(8).fill(false), litT: Array(8).fill(0), press: Array(8).fill(0), pulse: Array(8).fill(0),
  insp: Array(8).fill(false), rimT: Array(8).fill(0), gold: 0,
  move: null, openT: 0, sigDone: false, gave: false, given: new Set(), souv: [], auto: -1,
  idle: 0, sigCool: 0, fin: { pending: false, go: false, active: false }, stars: 0, starT: 9,
  keyAuto: 9, fx: [], shake: 0, hint: -1, hintA: 0, warm: 0, time: 0,
};

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  V.dpr = Math.min(window.devicePixelRatio || 1, 2);
  V.s = Math.min(w / LW, h / LH);
  V.ox = (w - LW * V.s) / 2; V.oy = (h - LH * V.s) / 2;
  V.k = V.s * V.dpr; WK = V.k;
  cv.width = Math.round(w * V.dpr); cv.height = Math.round(h * V.dpr);
  cv.style.width = w + 'px'; cv.style.height = h + 'px';
  // 静的レイヤー
  const it = makeCanvas(cv.width, cv.height);
  const ix = it.getContext('2d');
  ix.setTransform(V.k, 0, 0, V.k, V.ox * V.dpr, V.oy * V.dpr);
  drawInterior(ix);
  SP.interior = it;
  SP.door = doorSprite(V.k);
  SP.btn = buttonBase(V.k);
  SP.ringO = ringSprite(V.k, '#ff9a2a');
  SP.ringG = ringSprite(V.k, '#ffd24a');
  SP.glowO = glowSprite(V.k, '255,150,40');
  SP.glowG = glowSprite(V.k, '255,215,90');
  SP.eng = PICTO.map((_, i) => engraved(i, V.k));
  SP.lit = PICTO.map((_, i) => litPicto(i, V.k, '#ff9a2a'));
  SP.ind = PICTO.map((_, i) => litPicto(i, V.k, '#ff8c1a'));
  SP.souv = PICTO.map((_, i) => sprite(120, 120, V.k * 1.2, (x) => drawSouvenir(i, x)));
  SP.key = keySprite(V.k); SP.keyHead = keyHead(V.k); SP.hand = handSprite(V.k);
  bgCache.length = 0;
  for (let i = 0; i < 8; i++) { if (WST[i]) { const t = WST[i].t; WST[i] = null; world(i).t = t; } }
  S.warm = 0;
}

function worldBg(i) {
  if (!bgCache[i]) bgCache[i] = sprite(OW, OH, V.k, (x) => WORLD[i].bg(x));
  return bgCache[i];
}
function world(i) {
  if (!WST[i]) { WST[i] = { t: 0, finale: false }; WORLD[i].init(WST[i]); }
  return WST[i];
}

// ---- 入力 ----
const ptr = new Map();
function toL(e) { return { x: (e.clientX - V.ox) / V.s, y: (e.clientY - V.oy) / V.s }; }
function hitBtn(p) {
  for (let f = 0; f < 8; f++) { const b = BTN[f]; if (Math.hypot(p.x - b.x, p.y - b.y) < BR * 1.28) return f; }
  return -1;
}
let unlocked = false;
function unlock() { Snd.init(); unlocked = true; }
['touchend', 'click'].forEach(ev => window.addEventListener(ev, unlock, { passive: true }));
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); unlock();
  const p = toL(e); const b = hitBtn(p);
  ptr.set(e.pointerId, b);
  onDown(p, b);
});
cv.addEventListener('pointermove', (e) => {
  if (!ptr.has(e.pointerId)) return;
  const b = hitBtn(toL(e));
  if (b >= 0 && b !== ptr.get(e.pointerId)) pressBtn(b);
  ptr.set(e.pointerId, b);
});
const up = (e) => ptr.delete(e.pointerId);
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

function onDown(p, b) {
  S.idle = 0;
  if (S.phase === 'intro') { startKey(); Snd.ting(); return; }
  if (b >= 0) { pressBtn(b); return; }
  for (const s of S.souv) {
    if (s.state !== 'rest') continue;
    const sx = s.f === 7 ? BALLOON.x : SLOTS[s.slot], sy = s.f === 7 ? BALLOON.y + 55 : 935;
    if (Math.hypot(p.x - sx, p.y - sy) < 70) { s.hop = 0.001; Snd.soft(s.f); return; }
  }
  if (p.x > D.x && p.x < D.x + D.w && p.y > D.y && p.y < D.y + D.h && S.door > 0.85 && S.sigCool <= 0) {
    S.sigCool = 2.5; WORLD[S.floor].sig(world(S.floor));
  }
}

function pressBtn(f) {
  S.idle = 0;
  if (S.phase === 'intro' || S.phase === 'key') return;
  S.press[f] = 1;
  const here = f === S.floor && !S.move;
  if (here && (S.phase === 'open' || S.phase === 'opening')) {
    Snd.again(f); S.pulse[f] = 1; S.openT = Math.min(S.openT, 3); return;
  }
  if (here && S.phase === 'closing') { Snd.press(f); S.pulse[f] = 1; S.phase = 'opening'; Snd.door(); return; }
  if (S.lit[f]) { Snd.again(f); S.pulse[f] = 1; return; }
  S.lit[f] = true; S.litT[f] = 0; S.pulse[f] = 1; Snd.press(f);
}

function startKey() { if (S.phase !== 'intro') return; S.phase = 'key'; S.pt = 0; }

function nextTarget() {
  if (S.fin.go) return 7;
  const req = (f) => S.lit[f] || S.auto === f;
  for (const d of [S.dir, -S.dir]) {
    let best = -1;
    for (let f = 0; f < 8; f++) if (req(f) && (f - S.floor) * d > 0 && (best < 0 || Math.abs(f - S.floor) < Math.abs(best - S.floor))) best = f;
    if (best >= 0) { S.dir = d; return best; }
  }
  return req(S.floor) ? S.floor : -1;
}

function arrive(f) {
  S.floor = f; S.shown = f; S.pos = f; S.move = null;
  S.lit[f] = false; if (S.auto === f) S.auto = -1;
  if (S.fin.go && f === 7) { S.fin.go = false; S.fin.active = true; world(7).finale = true; }
  S.phase = 'arrived'; S.pt = 0; S.shake = 0.25;
}

function giveSouvenir(f) {
  S.given.add(f); S.gave = true;
  const slot = f === 7 ? -1 : S.souv.filter(s => s.f !== 7).length;
  S.souv.push({ f, slot, t: 0, state: 'fly', hop: 0 });
}

function fx(x, y, n, col) { for (let i = 0; i < n; i++) S.fx.push({ x: x + rnd(-30, 30), y: y + rnd(-30, 30), t: -i * 0.07, c: col || '255,255,255', r: rnd(8, 14) }); }

// ---- 更新 ----
function update(dt) {
  S.time += dt; S.pt += dt; S.idle += dt; S.sigCool -= dt;
  for (let f = 0; f < 8; f++) {
    S.press[f] = Math.max(0, S.press[f] - dt * 5); S.pulse[f] = Math.max(0, S.pulse[f] - dt * 2.2);
    if (S.lit[f]) S.litT[f] += dt; S.rimT[f] += dt;
  }
  S.shake = Math.max(0, S.shake - dt);
  // 背景の先読み（1フレームに1枚）
  if (S.warm < 8 && S.time > 0.5) { worldBg((S.warm + 1) % 8); S.warm++; }

  switch (S.phase) {
    case 'intro':
      S.keyAuto -= dt; if (S.keyAuto < 0) startKey();
      break;
    case 'key':
      if (S.pt > 0.85 && !S.keyClick) { S.keyClick = true; Snd.key(); }
      if (S.pt > 1.5) { S.phase = 'sweep'; S.pt = 0; Snd.sweep(); }
      break;
    case 'sweep':
      if (S.pt > 2.0) { S.phase = 'arrived'; S.pt = 0.2; }
      break;
    case 'arrived':
      S.lit[S.floor] = false;
      if (S.pt > 0.35 && !S.chimed) { S.chimed = true; Snd.chime(); }
      if (S.pt > 1.0) { S.chimed = false; S.phase = 'opening'; S.pt = 0; Snd.door(); S.openT = 0; S.sigDone = false; S.gave = false; }
      break;
    case 'opening':
      S.door = Math.min(1, S.door + dt / 1.2);
      if (S.door >= 1) { S.phase = 'open'; S.pt = 0; }
      break;
    case 'open': {
      S.openT += dt;
      const f = S.floor;
      if (!S.sigDone && S.openT > 2.0) { S.sigDone = true; WORLD[f].sig(world(f)); S.sigCool = 2.5; }
      if (!S.given.has(f) && S.openT > 4.0) giveSouvenir(f);
      const minOpen = S.fin.active ? 15 : S.gave ? 7.6 : 5.5;
      if (S.openT < minOpen) break;
      if (S.fin.active) {
        S.fin.active = false; world(7).finale = false;
        for (let i = 0; i < 8; i++) { S.insp[i] = false; }
        S.stars++; S.starT = 0; Snd.sparkle();
        S.openT = 3; break;
      }
      if (!S.insp[f]) { S.insp[f] = true; S.rimT[f] = 0; Snd.ting(); }
      if (S.insp.every(v => v) && !S.fin.pending) { S.fin.pending = true; close(); break; }
      const nt = nextTarget();
      if (nt >= 0 && nt !== S.floor) { close(); break; }
      if (S.idle > 12 && S.openT > 8) {
        let c; do { c = Math.floor(Math.random() * 8); } while (c === S.floor);
        S.auto = c; close();
      }
      break;
    }
    case 'closing':
      S.door = Math.max(0, S.door - dt / 1.3);
      if (S.door <= 0) {
        if (S.fin.pending) { S.fin.pending = false; S.phase = 'fsweep'; S.pt = 0; Snd.fanfare(); }
        else { S.phase = 'closed'; S.pt = 0; }
      }
      break;
    case 'fsweep':
      S.gold = S.pt;
      if (S.pt > 2.6) { S.gold = 0; S.fin.go = true; S.phase = 'closed'; S.pt = 0; }
      break;
    case 'closed': {
      const nt = nextTarget();
      if (nt >= 0 && nt !== S.floor && S.pt > 0.3) {
        S.move = { from: S.floor, to: nt, t: 0, dur: 1.0 + 0.55 * Math.abs(nt - S.floor) };
        S.phase = 'moving'; S.pt = 0; Snd.humStart(); S.shake = 0.25;
      } else if (nt === S.floor && S.pt > 0.3) { arrive(S.floor); }
      else if (S.pt > 2.5) { S.phase = 'arrived'; S.pt = 0.4; S.chimed = true; }
      break;
    }
    case 'moving': {
      const m = S.move; m.t += dt;
      S.pos = lerp(m.from, m.to, ease(m.t / m.dur));
      const sh = Math.round(S.pos);
      if (sh !== S.shown) { S.shown = sh; Snd.tick(); }
      if (m.t >= m.dur) { Snd.humStop(); arrive(m.to); }
      break;
    }
  }
  function close() { S.phase = 'closing'; S.pt = 0; Snd.door(); }

  // おみやげ
  for (const s of S.souv) {
    s.t += dt;
    if (s.state === 'fly' && s.t > 1.4) { s.state = 'rest'; s.hop = 0.001; Snd.pop(); }
    if (s.hop > 0) { s.hop += dt; if (s.hop > 0.6) s.hop = 0; }
  }
  // ヒント
  let target = -1;
  const busy = S.fin.active || S.fin.pending || S.souv.some(s => s.state === 'fly') || (S.phase === 'open' && S.openT < 6);
  if ((S.phase === 'open' || S.phase === 'closed') && !busy && S.idle > 6 && !S.lit.some(v => v)) {
    let cands = []; for (let f = 0; f < 8; f++) if (!S.insp[f] && f !== S.floor) cands.push(f);
    if (!cands.length) for (let f = 0; f < 8; f++) if (f !== S.floor) cands.push(f);
    if (S.hint < 0 || !cands.includes(S.hint)) S.hint = cands[(Math.random() * cands.length) | 0];
    target = S.hint;
  } else if (S.phase === 'intro' && S.pt > 2) target = 99;
  S.hintA = clamp(S.hintA + (target >= 0 ? dt * 2 : -dt * 4), 0, 1);
  if (target < 0 && S.hintA === 0) S.hint = -1;
  if (target === 99) S.hint = 99;
  if (S.starT < 9) S.starT += dt;
}

// ---- 描画 ----
function draw(dt) {
  const k = V.k;
  const sh = S.shake > 0 ? Math.sin(S.time * 60) * 1.6 * (S.shake / 0.25) : 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#c9ccce'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(k, 0, 0, k, V.ox * V.dpr, V.oy * V.dpr + sh * k);
  // ドアの向こう
  if (S.door > 0.001) {
    const W = world(S.floor); W.t += dt;
    ctx.save(); ctx.translate(D.x, D.y); ctx.beginPath(); ctx.rect(0, 0, OW, OH); ctx.clip();
    ctx.drawImage(worldBg(S.floor), 0, 0, OW, OH);
    WORLD[S.floor].dyn(ctx, W, dt);
    ctx.restore();
  }
  // ドア
  const o = ease(S.door) * (D.w / 2 + 6);
  ctx.save(); ctx.beginPath(); ctx.rect(D.x, D.y, D.w, D.h); ctx.clip();
  ctx.drawImage(SP.door, D.x - o, D.y, D.w / 2 + 4, D.h);
  ctx.save(); ctx.translate(D.x + D.w + o, D.y); ctx.scale(-1, 1); ctx.drawImage(SP.door, 0, 0, D.w / 2 + 4, D.h); ctx.restore();
  ctx.restore();
  if (S.phase === 'moving') {
    const m = S.move, dir = Math.sign(m.to - m.from), fr = S.pos - Math.floor(S.pos);
    const yy = D.y + (dir > 0 ? fr : 1 - fr) * (D.h + 400) - 200;
    const ramp = Math.min(1, m.t / 0.6, (m.dur - m.t) / 0.6);
    ctx.save(); ctx.beginPath(); ctx.rect(D.x, D.y, D.w, D.h); ctx.clip();
    ctx.fillStyle = lg(ctx, 0, yy - 180, 0, yy + 180, [[0, 'rgba(40,45,50,0)'], [0.5, `rgba(40,45,50,${0.16 * ramp})`], [1, 'rgba(40,45,50,0)']]);
    ctx.fillRect(D.x, yy - 180, D.w, 360);
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = lg(ctx, 0, yy - 140, 0, yy + 140, [[0, 'rgba(255,200,120,0)'], [0.5, `rgba(255,200,120,${0.7 * ramp})`], [1, 'rgba(255,200,120,0)']]);
    ctx.fillRect(D.x + D.w / 2 - 3, yy - 140, 6, 280);
    ctx.restore();
  }
  // 内装
  ctx.setTransform(1, 0, 0, 1, 0, sh * k);
  ctx.drawImage(SP.interior, 0, 0);
  ctx.setTransform(k, 0, 0, k, V.ox * V.dpr, V.oy * V.dpr + sh * k);
  // 床への光
  if (S.door > 0.01) {
    const tc = WORLD[S.floor].tint, a = 0.32 * ease(S.door);
    ctx.fillStyle = lg(ctx, 0, FB, 0, 1000, [[0, `rgba(${tc},${a})`], [1, `rgba(${tc},0)`]]);
    const hw = (D.w / 2) * ease(S.door);
    ctx.beginPath(); ctx.moveTo(D.x + D.w / 2 - hw, FB); ctx.lineTo(D.x + D.w / 2 + hw, FB); ctx.lineTo(D.x + D.w / 2 + hw * 1.6, 1000); ctx.lineTo(D.x + D.w / 2 - hw * 1.6, 1000); ctx.fill();
  }
  drawIndicator();
  drawButtons();
  drawKey();
  drawStars();
  drawSouvenirs();
  // キラキラ
  for (let i = S.fx.length - 1; i >= 0; i--) {
    const p = S.fx[i]; p.t += dt; if (p.t < 0) continue; if (p.t > 0.8) { S.fx.splice(i, 1); continue; }
    const a = Math.sin(Math.PI * p.t / 0.8); ctx.fillStyle = `rgba(${p.c},${a})`; sparkleShape(ctx, p.x, p.y - p.t * 20, p.r * a); ctx.fill();
  }
  drawHint();
}

function drawIndicator() {
  const cx = IND.x + 58, cy = IND.y + IND.h / 2;
  const moving = S.phase === 'moving';
  const dir = moving ? Math.sign(S.move.to - S.move.from) : 0;
  ctx.save(); rr(ctx, IND.x + 4, IND.y + 4, 100, IND.h - 8, 3); ctx.clip();
  if (dir) {
    ctx.fillStyle = '#ff8c1a'; ctx.shadowColor = '#ff8c1a'; ctx.shadowBlur = 8 * V.k;
    const off = ((S.time * 40) % 40) * -dir;
    for (let j = -1; j <= 1; j++) {
      const yy = cy + off + j * 40 * dir;
      ctx.beginPath(); ctx.moveTo(cx, yy - 14 * dir); ctx.lineTo(cx + 20, yy + 8 * dir); ctx.lineTo(cx - 20, yy + 8 * dir); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  if (S.phase !== 'intro' && S.phase !== 'key') {
    const blink = S.phase === 'arrived' ? (Math.sin(S.pt * 14) > -0.3 ? 1 : 0.35) : 1;
    ctx.globalAlpha = blink;
    ctx.drawImage(SP.ind[S.shown], IND.x + 124, IND.y - 3, 70, 70);
    ctx.globalAlpha = 1;
  }
}

function drawButtons() {
  const powered = !(S.phase === 'intro' || S.phase === 'key');
  const SZ = (BR + 8) * 2;
  for (let f = 0; f < 8; f++) {
    const b = BTN[f];
    const sc = 1 - S.press[f] * 0.06;
    let sweep = 0;
    if (S.phase === 'sweep') { const d = S.pt * 5 - f * 0.55; sweep = d > 0 && d < 3 ? Math.sin(d / 3 * Math.PI) : 0; }
    let gold = 0;
    if (S.phase === 'fsweep') { const d = S.pt * 4 - f * 0.4; gold = clamp(d, 0, 1) * (S.pt > 2.2 ? 1 - (S.pt - 2.2) / 0.4 : 1); }
    const litA = S.lit[f] ? Math.min(1, S.litT[f] * 8) : 0;
    const on = Math.max(litA, sweep);
    ctx.save(); ctx.translate(b.x, b.y); ctx.scale(sc, sc);
    if (on > 0 || gold > 0) {
      const g = gold > on ? SP.glowG : SP.glowO, a = Math.max(on, gold) * (0.75 + S.pulse[f] * 0.5);
      ctx.globalAlpha = clamp(a, 0, 1); ctx.drawImage(g, -120, -120, 240, 240); ctx.globalAlpha = 1;
    }
    ctx.drawImage(SP.btn, -SZ / 2, -SZ / 2, SZ, SZ);
    if (on > 0) { ctx.globalAlpha = on; ctx.drawImage(SP.ringO, -SZ / 2, -SZ / 2, SZ, SZ); ctx.globalAlpha = 1; }
    if (gold > 0) { ctx.globalAlpha = gold; ctx.drawImage(SP.ringG, -SZ / 2, -SZ / 2, SZ, SZ); ctx.globalAlpha = 1; }
    ctx.drawImage(SP.eng[f], -27, -27, 54, 54);
    if (on > 0) { ctx.globalAlpha = on; ctx.drawImage(SP.lit[f], -35, -35, 70, 70); ctx.globalAlpha = 1; }
    if (!powered) { ctx.fillStyle = 'rgba(60,64,70,0.18)'; ctx.beginPath(); ctx.arc(0, 0, BR + 6, 0, TAU); ctx.fill(); }
    // 点検済みの金のふち
    if (S.insp[f]) {
      const t = S.rimT[f], ap = easeOutBack(Math.min(1, t / 0.6));
      ctx.strokeStyle = lg(ctx, -BR, -BR, BR, BR, [[0, '#fff2a0'], [0.5, '#e8b020'], [1, '#fff2a0']]);
      ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, (BR + 11) * ap, 0, TAU); ctx.stroke();
      const sa = S.time * 0.8 + f;
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; sparkleShape(ctx, Math.cos(sa) * (BR + 11), Math.sin(sa) * (BR + 11), 6); ctx.fill();
      if (t < 0.05) fx(b.x, b.y, 4, '255,230,120');
    }
    ctx.restore();
  }
}

function drawKey() {
  if (S.phase === 'intro') {
    const bob = Math.sin(S.time * 2) * 10;
    const x0 = 640, y0 = 560 + bob;
    ctx.globalAlpha = 0.7; ctx.drawImage(SP.glowG, x0 - 170, y0 - 170, 340, 340); ctx.globalAlpha = 1;
    ctx.save(); ctx.translate(x0, y0); ctx.rotate(Math.sin(S.time * 1.3) * 0.08); ctx.drawImage(SP.key, -110, -45, 220, 90); ctx.restore();
    return;
  }
  if (S.phase === 'key' && S.pt < 0.7) {
    const p = ease(S.pt / 0.7);
    const x0 = lerp(640, KEYHOLE.x, p), y0 = lerp(560, KEYHOLE.y, p), sc = lerp(1, 0.35, p);
    ctx.save(); ctx.translate(x0, y0); ctx.scale(sc, sc); ctx.rotate(p * -0.4); ctx.globalAlpha = 1 - p * 0.6;
    ctx.drawImage(SP.key, -110, -45, 220, 90); ctx.restore(); ctx.globalAlpha = 1;
    return;
  }
  const rot = S.phase === 'key' ? ease((S.pt - 0.7) / 0.35) * Math.PI / 2 : Math.PI / 2;
  ctx.save(); ctx.translate(KEYHOLE.x, KEYHOLE.y); ctx.rotate(rot);
  ctx.drawImage(SP.keyHead, -20, -50, 40, 64); ctx.restore();
}

function drawStars() {
  for (let i = 0; i < S.stars; i++) {
    const x = 975 + (i % 5) * 38, y = 190 - Math.floor(i / 5) * 0;
    const isNew = i === S.stars - 1 && S.starT < 1.2;
    const sc = isNew ? easeOutBack(S.starT / 0.6) : 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.fillStyle = rg(ctx, 0, 0, 1, 16, [[0, '#fff6b0'], [0.6, '#ffc820'], [1, '#c88a00']], -4, -5);
    star5(ctx, 0, 0, 16, 7); ctx.fill();
    ctx.restore();
    if (isNew && S.starT < 0.05) fx(x, y, 6, '255,230,120');
  }
}

function drawSouvenirs() {
  const doorX = D.x + D.w / 2, doorY = 720;
  for (const s of S.souv) {
    let x, y, sc = 1;
    const tx = s.f === 7 ? BALLOON.x : SLOTS[s.slot], ty = s.f === 7 ? BALLOON.y : 990;
    if (s.state === 'fly') {
      const p = ease(s.t / 1.4);
      x = lerp(doorX, tx, p); y = lerp(doorY, ty, p) - Math.sin(p * Math.PI) * (s.f === 7 ? 60 : 160);
      sc = lerp(0.45, 1, p);
    } else {
      x = tx; y = ty;
      if (s.f === 7) { x += Math.sin(S.time * 0.9) * 6; y += Math.sin(S.time * 1.3) * 4; }
    }
    const hop = s.hop > 0 ? Math.sin(s.hop / 0.6 * Math.PI) * 26 : 0;
    if (s.f === 7) {
      // 糸
      ctx.strokeStyle = 'rgba(90,90,90,0.55)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x, y + 104 * sc - hop); ctx.quadraticCurveTo(x - 20, y + 300, x - 6, y + 560); ctx.stroke();
      ctx.drawImage(SP.souv[7], x - 60 * sc, y - hop, 120 * sc, 120 * sc);
    } else {
      ctx.drawImage(SP.souv[s.f], x - 60 * sc, y - 116 * sc - hop, 120 * sc, 120 * sc);
    }
  }
}

function drawHint() {
  if (S.hintA <= 0 || S.hint < 0) return;
  let x, y;
  if (S.hint === 99) { x = 640; y = 560; } else { x = BTN[S.hint].x; y = BTN[S.hint].y; }
  const tap = Math.max(0, Math.sin(S.time * 4));
  ctx.globalAlpha = S.hintA * 0.95;
  ctx.drawImage(SP.hand, x - 40 + tap * 4, y + 6 + tap * 10, 110 * 0.8, 150 * 0.8);
  if (S.hint !== 99) {
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - tap)})`; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, BR + 14 + tap * 12, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// ---- ループ ----
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); draw(dt);
  requestAnimationFrame(loop);
}
window.addEventListener('resize', resize);
resize();
requestAnimationFrame(loop);
window.__S = S;
