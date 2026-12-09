'use strict';
// ---------- 布団 ----------
const FUTON_DESIGNS = [
  { blanket: '#f2a5b4', pat: 'dots', patC: '#fff3f5', pillow: '#fde4ea', pstripe: '#f6b7c5' },
  { blanket: '#8cb8e6', pat: 'stripes', patC: '#eaf3fd', pillow: '#e4effb', pstripe: '#a9cbef' },
  { blanket: '#f4d26c', pat: 'check', patC: '#fff6cf', pillow: '#fff6d8', pstripe: '#f6dc8c' },
  { blanket: '#94d09a', pat: 'leaves', patC: '#eaf8e6', pillow: '#e8f6e4', pstripe: '#b2dfb3' },
  { blanket: '#f6b07c', pat: 'flowers', patC: '#fff3e4', pillow: '#fde9da', pstripe: '#f8c79f' },
  { blanket: '#b9a6e6', pat: 'clouds', patC: '#f5f1ff', pillow: '#efeafc', pstripe: '#cdbff0' },
  { blanket: '#8edbca', pat: 'waves', patC: '#ecfcf8', pillow: '#e2f6f1', pstripe: '#ace6d9' },
];
const FUTON_LAYOUT = [
  [505, 440, 185], [705, 440, 185], [905, 440, 185], [1105, 440, 185],
  [600, 672, 215], [810, 672, 215], [1020, 672, 215],
];
function makeFutons() {
  return FUTON_LAYOUT.map(([cx, yt, len], i) => ({
    i, cx, yt, yb: yt + len, s: depthScale(yt + len * 0.4), sq: 0, sqv: 0,
    claim: null, design: FUTON_DESIGNS[i], blanketU: 0, blanketTarget: 0, blanketV: 0, blanketDelay: 0,
  }));
}
function futonW(f, y) { return 150 * depthScale(y) * (1 + 0.05 * f.sq); }
function sitPoint(f) { return [f.cx, f.yt + 135 * f.s]; }
function updateFuton(f, dt) {
  // ばね（ぼふっ）
  const k = 140, dmp = 9;
  f.sqv += (-k * f.sq - dmp * f.sqv) * dt;
  f.sq += f.sqv * dt;
  if (f.blanketDelay > 0) { f.blanketDelay -= dt; return; }
  const tgt = f.blanketTarget;
  if (Math.abs(tgt - f.blanketU) > 0.0005) {
    const sp = tgt > f.blanketU ? 1.05 : 1.25;
    f.blanketU = clamp(f.blanketU + Math.sign(tgt - f.blanketU) * sp * dt, 0, 1);
    if (tgt > 0.5 && f.blanketU >= 1) { f.blanketV = 1; Snd.fwump(0.05); }
  }
  f.blanketV = Math.max(0, f.blanketV - dt * 1.3);
}

function drawPattern(c, kind, col, x0, y0, x1, y1, s) {
  c.fillStyle = col; c.strokeStyle = col;
  if (kind === 'dots') {
    let row = 0;
    for (let y = y0 + 6 * s; y < y1; y += 15 * s, row++) for (let x = x0 + (row % 2) * 7.5 * s; x < x1; x += 15 * s) { c.beginPath(); c.arc(x, y, 2.8 * s, 0, TAU); c.fill(); }
  } else if (kind === 'stripes') {
    for (let y = y0 + 4 * s; y < y1; y += 15 * s) c.fillRect(x0, y, x1 - x0, 5.5 * s);
  } else if (kind === 'check') {
    c.globalAlpha = 0.55;
    for (let y = y0; y < y1; y += 22 * s) c.fillRect(x0, y, x1 - x0, 10 * s);
    for (let x = x0; x < x1; x += 22 * s) c.fillRect(x, y0, 10 * s, y1 - y0);
    c.globalAlpha = 1;
  } else if (kind === 'flowers') {
    let row = 0;
    for (let y = y0 + 12 * s; y < y1; y += 30 * s, row++) for (let x = x0 + (row % 2) * 15 * s + 8 * s; x < x1; x += 30 * s) {
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(x + Math.cos(a) * 4.5 * s, y + Math.sin(a) * 4.5 * s, 3.2 * s, 0, TAU); c.fill(); }
      c.save(); c.fillStyle = 'rgba(255,214,120,0.95)'; c.beginPath(); c.arc(x, y, 2.4 * s, 0, TAU); c.fill(); c.restore();
    }
  } else if (kind === 'leaves') {
    let row = 0;
    for (let y = y0 + 10 * s; y < y1; y += 24 * s, row++) for (let x = x0 + (row % 2) * 12 * s + 6 * s; x < x1; x += 24 * s) {
      c.beginPath(); c.ellipse(x, y, 7 * s, 3.4 * s, -0.6 + (row % 2) * 1.2, 0, TAU); c.fill();
    }
  } else if (kind === 'clouds') {
    let row = 0;
    for (let y = y0 + 12 * s; y < y1; y += 28 * s, row++) for (let x = x0 + (row % 2) * 18 * s + 8 * s; x < x1; x += 36 * s) {
      c.beginPath(); c.arc(x - 5 * s, y, 4.5 * s, 0, TAU); c.arc(x + 1 * s, y - 2.5 * s, 5.5 * s, 0, TAU); c.arc(x + 7 * s, y, 4.5 * s, 0, TAU); c.fill();
      c.fillRect(x - 5 * s, y, 12 * s, 4 * s);
    }
  } else if (kind === 'waves') {
    c.lineWidth = 3 * s; c.lineCap = 'round';
    for (let y = y0 + 8 * s; y < y1; y += 16 * s) {
      c.beginPath();
      for (let x = x0; x <= x1; x += 4 * s) { const yy = y + Math.sin((x - x0) / (10 * s)) * 3 * s; if (x === x0) c.moveTo(x, yy); else c.lineTo(x, yy); }
      c.stroke();
    }
  }
}

function drawPillow(c, f, dent) {
  const s = f.s, D = f.design;
  const cx = f.cx, cy = f.yt + 38 * s + f.sq * 2 * s;
  const w = 92 * s * (1 + dent * 0.04), h = 40 * s * (1 - dent * 0.12);
  softEllipse(c, cx + 4 * s, cy + 10 * s, w * 0.55, h * 0.45, '80,60,40', 0.25);
  roundRect(c, cx - w / 2, cy - h / 2, w, h, 17 * s);
  const g = c.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  g.addColorStop(0, shade(D.pillow, 0.4)); g.addColorStop(0.55, D.pillow); g.addColorStop(1, shade(D.pillow, -0.14));
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  c.fillStyle = D.pstripe; c.globalAlpha = 0.55;
  for (let x = cx - w / 2 + 6 * s; x < cx + w / 2; x += 12 * s) c.fillRect(x, cy - h / 2, 4 * s, h);
  c.globalAlpha = 1;
  const sg = c.createRadialGradient(cx - w * 0.2, cy - h * 0.25, 2, cx, cy, w * 0.6);
  sg.addColorStop(0, 'rgba(255,255,255,0.35)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = sg; c.fillRect(cx - w / 2, cy - h / 2, w, h);
  c.strokeStyle = 'rgba(80,60,40,0.12)'; c.lineWidth = 3 * s; roundRect(c, cx - w / 2, cy - h / 2, w, h, 17 * s); c.stroke();
  c.restore();
}

function drawFutonBase(c, f, occupied) {
  const s = f.s;
  const yt = f.yt + f.sq * 3 * s, yb = f.yb;
  const wt = futonW(f, yt), wb = futonW(f, yb);
  const th = 12 * s * (1 - 0.35 * f.sq);
  softEllipse(c, f.cx + 8, (yt + yb) / 2 + 10, wb * 0.64, (yb - yt) * 0.62, '45,25,10', 0.3);
  // 厚み
  roundPoly(c, [[f.cx - wb / 2, yb - 10], [f.cx + wb / 2, yb - 10], [f.cx + wb / 2 - 2, yb + th], [f.cx - wb / 2 + 2, yb + th]], 8 * s);
  const tg = c.createLinearGradient(0, yb - 4, 0, yb + th);
  tg.addColorStop(0, '#ece6db'); tg.addColorStop(1, '#c9c0b2');
  c.fillStyle = tg; c.fill();
  // 敷布団の上面
  roundPoly(c, [[f.cx - wt / 2, yt], [f.cx + wt / 2, yt], [f.cx + wb / 2, yb], [f.cx - wb / 2, yb]], 13 * s);
  const g = c.createLinearGradient(f.cx - wb / 2, 0, f.cx + wb / 2, 0);
  g.addColorStop(0, '#fdfbf6'); g.addColorStop(0.55, '#f4f0e8'); g.addColorStop(1, '#ddd5c8');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  const vg = c.createLinearGradient(0, yt, 0, yb);
  vg.addColorStop(0, 'rgba(120,100,80,0.10)'); vg.addColorStop(0.2, 'rgba(120,100,80,0)'); vg.addColorStop(0.85, 'rgba(120,100,80,0)'); vg.addColorStop(1, 'rgba(120,100,80,0.12)');
  c.fillStyle = vg; c.fillRect(f.cx - wb, yt, wb * 2, yb - yt);
  // シーツのしわ
  c.strokeStyle = 'rgba(140,120,100,0.13)'; c.lineWidth = 1.6 * s; c.lineCap = 'round';
  const rr = mulberry32(f.i * 31 + 7);
  for (let i = 0; i < 4; i++) {
    const y = lerp(yt + 60 * s, yb - 20 * s, rr()), x = f.cx + (rr() - 0.5) * wb * 0.6;
    c.beginPath(); c.moveTo(x - 18 * s, y); c.quadraticCurveTo(x, y - 6 * s * (rr() - 0.3), x + 20 * s, y + 3 * s); c.stroke();
  }
  if (occupied) {
    c.fillStyle = 'rgba(120,100,80,0.10)';
    c.beginPath(); c.ellipse(f.cx, yt + 100 * s, 36 * s, 18 * s, 0, 0, TAU); c.fill();
  }
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5 * s;
  roundPoly(c, [[f.cx - wt / 2 + 2, yt + 2], [f.cx + wt / 2 - 2, yt + 2], [f.cx + wb / 2 - 2, yb - 1], [f.cx - wb / 2 + 2, yb - 1]], 12 * s);
  c.stroke();
  drawPillow(c, f, occupied ? 1 : 0);
  if (f.blanketU <= 0.001) drawFoldedBlanket(c, f);
}

function drawFoldedBlanket(c, f) {
  const s = f.s, D = f.design;
  const y1 = f.yb + 5 * s, y0 = f.yb - 52 * s;
  const w = futonW(f, f.yb) + 10 * s;
  const x0 = f.cx - w / 2;
  softEllipse(c, f.cx + 4, y1 + 2, w * 0.55, 10 * s, '45,25,10', 0.25);
  // 下の層
  roundRect(c, x0 + 2 * s, y0 + 14 * s, w - 4 * s, y1 - y0 - 10 * s, 10 * s);
  c.fillStyle = shade(D.blanket, -0.2); c.fill();
  roundRect(c, x0 + 1 * s, y0 + 7 * s, w - 2 * s, y1 - y0 - 12 * s, 11 * s);
  c.fillStyle = shade(D.blanket, -0.08); c.fill();
  // 上の層
  roundRect(c, x0, y0, w, y1 - y0 - 16 * s, 12 * s);
  const g = c.createLinearGradient(0, y0, 0, y1 - 16 * s);
  g.addColorStop(0, shade(D.blanket, 0.18)); g.addColorStop(1, D.blanket);
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  drawPattern(c, D.pat, D.patC, x0, y0, x0 + w, y1, s);
  const sg = c.createLinearGradient(x0, 0, x0 + w, 0);
  sg.addColorStop(0, 'rgba(255,255,255,0.15)'); sg.addColorStop(0.6, 'rgba(255,255,255,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.12)');
  c.fillStyle = sg; c.fillRect(x0, y0, w, y1 - y0);
  c.restore();
  // 折り目のふくらみ
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 2.5 * s;
  c.beginPath(); c.moveTo(x0 + 10 * s, y0 + 2.5 * s); c.lineTo(x0 + w - 10 * s, y0 + 2.5 * s); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1.2 * s;
  c.beginPath(); c.moveTo(x0 + 8 * s, y1 - 16 * s); c.lineTo(x0 + w - 8 * s, y1 - 16 * s); c.stroke();
}

// 掛け布団（広げた状態／広げる途中）
function drawBlanketSpread(c, f, u, breath, t) {
  const s = f.s, D = f.design;
  const e = easeOut(u);
  const yTopFinal = f.yt + 88 * s, yFold = f.yb - 52 * s;
  const yTop = lerp(yFold, yTopFinal, e) + breath * 1.4 * s;
  const yBot = f.yb + 9 * s;
  const lift = Math.sin(u * Math.PI) * 26 * s;
  const wave = (1 - u) * 7 * s + f.blanketV * 2.5 * s;
  const wT = futonW(f, yTop) / 2 + 11 * s, wB = futonW(f, yBot) / 2 + 13 * s;
  if (lift > 1) softEllipse(c, f.cx + 6, (yTop + yBot) / 2 + 8, wB * 0.9, (yBot - yTop) * 0.55, '40,25,15', 0.18 + 0.1 * (lift / (26 * s)));
  const N = 12;
  const topPts = [];
  for (let i = 0; i <= N; i++) {
    const fx = i / N;
    const x = f.cx + lerp(-wT, wT, fx);
    const y = yTop - lift - Math.sin(fx * Math.PI) * 4 * s + Math.sin(fx * 8 + t * 7) * wave;
    topPts.push([x, y]);
  }
  const path = () => {
    c.beginPath();
    c.moveTo(topPts[0][0], topPts[0][1]);
    for (let i = 1; i <= N; i++) c.lineTo(topPts[i][0], topPts[i][1]);
    c.quadraticCurveTo(f.cx + wB + 4 * s, (yTop + yBot) / 2 - lift * 0.5, f.cx + wB, yBot - lift * 0.2);
    c.quadraticCurveTo(f.cx, yBot + 8 * s - lift * 0.2, f.cx - wB, yBot - lift * 0.2);
    c.quadraticCurveTo(f.cx - wB - 4 * s, (yTop + yBot) / 2 - lift * 0.5, topPts[0][0], topPts[0][1]);
    c.closePath();
  };
  path();
  const g = c.createLinearGradient(f.cx - wB, 0, f.cx + wB, 0);
  g.addColorStop(0, shade(D.blanket, 0.12)); g.addColorStop(0.5, D.blanket); g.addColorStop(1, shade(D.blanket, -0.18));
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  drawPattern(c, D.pat, D.patC, f.cx - wB - 10, yTop - lift - 20, f.cx + wB + 10, yBot + 20, s);
  // 体のふくらみ
  const ridge = c.createLinearGradient(f.cx - 40 * s, 0, f.cx + 40 * s, 0);
  const ra = 0.2 + breath * 0.04;
  ridge.addColorStop(0, 'rgba(255,255,255,0)'); ridge.addColorStop(0.35, 'rgba(255,255,255,' + ra.toFixed(3) + ')'); ridge.addColorStop(0.6, 'rgba(255,255,255,0.05)'); ridge.addColorStop(1, 'rgba(0,0,0,0.12)');
  c.fillStyle = ridge; c.fillRect(f.cx - 40 * s, yTop - lift, 80 * s, (yBot - yTop) * 0.9 * e);
  const vg = c.createLinearGradient(0, yTop, 0, yBot);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.8, 'rgba(0,0,0,0.04)'); vg.addColorStop(1, 'rgba(0,0,0,0.2)');
  c.fillStyle = vg; c.fillRect(f.cx - wB - 10, yTop - lift - 10, wB * 2 + 20, yBot - yTop + 30);
  // しわ
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 2 * s; c.lineCap = 'round';
  c.beginPath(); c.moveTo(f.cx - wB * 0.7, yBot - 30 * s); c.quadraticCurveTo(f.cx - wB * 0.3, yBot - 40 * s, f.cx - 10 * s, yBot - 26 * s); c.stroke();
  c.beginPath(); c.moveTo(f.cx + wB * 0.2, yTop + 40 * s); c.quadraticCurveTo(f.cx + wB * 0.5, yTop + 52 * s, f.cx + wB * 0.75, yTop + 44 * s); c.stroke();
  c.restore();
  // 縁（カバーの折り返し）
  c.strokeStyle = shade(D.blanket, 0.55); c.lineWidth = 9 * s; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(topPts[0][0] + 4 * s, topPts[0][1] + 4 * s);
  for (let i = 1; i <= N; i++) c.lineTo(topPts[i][0] + (i === N ? -4 * s : 0), topPts[i][1] + 4 * s);
  c.stroke();
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1.2 * s;
  c.beginPath(); c.moveTo(topPts[0][0] + 4 * s, topPts[0][1] + 9 * s);
  for (let i = 1; i <= N; i++) c.lineTo(topPts[i][0], topPts[i][1] + 9 * s);
  c.stroke();
}

// ---------- 積み木 ----------
const BLOCK_COLS = ['#e2574c', '#f2b33d', '#4c8fd6', '#5db36a', '#f08aa6', '#f1e6cf'];
function makeBlocks(bx, by) {
  const B = { bx, by, items: [], carry: null };
  for (let i = 0; i < 6; i++) {
    const it = { col: BLOCK_COLS[i], x: bx, y: by, h: 0, vx: 0, vy: 0, vh: 0, rot: 0, vr: 0, state: 'floor', idx: -1, wob: 0 };
    if (i < 3) { it.state = 'tower'; it.idx = i; }
    else { it.x = bx + 40 + i * 18 - 54; it.y = by + 22 + (i % 2) * 12; it.rot = (i % 2) * 0.3; }
    B.items.push(it);
  }
  return B;
}
function blockSize(y) { return 22 * depthScale(y); }
function towerCount(B) { return B.items.filter((b) => b.state === 'tower').length; }
function towerTop(B) {
  const n = towerCount(B);
  return [B.bx, B.by, n * blockSize(B.by)];
}
function toppleBlocks(B, dir) {
  let any = false;
  for (const b of B.items) {
    if (b.state !== 'tower') continue;
    any = true;
    const k = b.idx + 1;
    b.state = 'fall';
    b.vx = dir * rand(30, 80) * (0.6 + k * 0.4);
    b.vy = rand(-15, 35);
    b.vh = rand(10, 70);
    b.vr = dir * rand(2, 5) * (0.5 + k * 0.3);
  }
  return any;
}
function updateBlocks(B, dt) {
  const size = blockSize(B.by);
  for (const b of B.items) {
    if (b.state === 'tower') {
      b.x = B.bx; b.y = B.by; b.h = b.idx * size; b.rot = Math.sin(b.wob) * 0.04 * Math.min(1, b.wob); b.wob = Math.max(0, b.wob - dt * 3);
    } else if (b.state === 'fall') {
      b.vh -= 980 * dt; b.h += b.vh * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += b.vr * dt;
      if (b.h <= 0) {
        b.h = 0;
        if (Math.abs(b.vh) > 110) { Snd.clack(Math.min(0.12, Math.abs(b.vh) / 3000)); b.vh = -b.vh * 0.3; b.vx *= 0.55; b.vy *= 0.55; b.vr *= 0.5; }
        else { b.state = 'floor'; b.vh = 0; }
      }
    } else if (b.state === 'floor') {
      b.vx *= Math.pow(0.02, dt); b.vy *= Math.pow(0.02, dt);
      b.x += b.vx * dt; b.y += b.vy * dt;
      const tr = Math.round(b.rot / (Math.PI / 2)) * (Math.PI / 2);
      b.rot += (tr - b.rot) * Math.min(1, dt * 8);
      b.x = clamp(b.x, B.bx - 120, B.bx + 140); b.y = clamp(b.y, B.by - 30, B.by + 70);
    } else if (b.state === 'carry') {
      const C = b.carry;
      C.t += dt;
      const u = clamp(C.t / C.dur, 0, 1), e = easeInOut(u);
      const [tx, ty, th] = towerTop(B);
      b.x = lerp(C.sx, tx, e); b.y = lerp(C.sy, ty, e);
      b.h = lerp(0, th, e) + Math.sin(u * Math.PI) * 50;
      b.rot = lerp(C.r0, 0, e);
      if (u >= 1) { b.idx = towerCount(B); b.state = 'tower'; b.wob = 1; b.carry = null; B.carry = null; Snd.clack(0.06); }
    }
  }
}
function startCarry(B) {
  if (B.carry) return null;
  let best = null, bd = 1e9;
  for (const b of B.items) if (b.state === 'floor') { const d = Math.hypot(b.x - B.bx, b.y - B.by); if (d < bd) { bd = d; best = b; } }
  if (!best) return null;
  best.state = 'carry'; best.carry = { t: 0, dur: 0.9, sx: best.x, sy: best.y, r0: best.rot };
  B.carry = best;
  return best;
}
function drawBlock(c, b) {
  const s = depthScale(b.y), z = 22 * s;
  const x = b.x, y = b.y - b.h;
  c.save();
  c.translate(x, y - z / 2); c.rotate(b.rot);
  const top = 7 * s, side = 6 * s;
  // 上面
  c.fillStyle = shade(b.col, 0.25);
  c.beginPath(); c.moveTo(-z / 2, -z / 2); c.lineTo(-z / 2 + side, -z / 2 - top); c.lineTo(z / 2 + side, -z / 2 - top); c.lineTo(z / 2, -z / 2); c.closePath(); c.fill();
  // 側面
  c.fillStyle = shade(b.col, -0.25);
  c.beginPath(); c.moveTo(z / 2, -z / 2); c.lineTo(z / 2 + side, -z / 2 - top); c.lineTo(z / 2 + side, z / 2 - top); c.lineTo(z / 2, z / 2); c.closePath(); c.fill();
  // 正面
  const g = c.createLinearGradient(-z / 2, -z / 2, z / 2, z / 2);
  g.addColorStop(0, shade(b.col, 0.08)); g.addColorStop(1, shade(b.col, -0.08));
  c.fillStyle = g; c.fillRect(-z / 2, -z / 2, z, z);
  c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1; c.strokeRect(-z / 2, -z / 2, z, z);
  c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(-z / 2 + 2, -z / 2 + 2, z - 4, 2);
  c.restore();
}
function drawBlockShadow(c, b) {
  const s = depthScale(b.y), z = 22 * s;
  softEllipse(c, b.x + 4 * s, b.y + 2 * s, z * 0.8 * (1 - Math.min(0.5, b.h / 300)), 5 * s, '40,22,10', 0.3);
}

// ---------- ボール ----------
function makeBall(ax, ay, bx, by) { return { ax, ay, bx, by, u: 0.55, v: -0.32, rot: 0, r: 15, hop: 0, hv: 0 }; }
function ballPos(b) { return [lerp(b.ax, b.bx, b.u), lerp(b.ay, b.by, b.u)]; }
function drawBall(c, b) {
  const [x, y] = ballPos(b);
  const s = depthScale(y), r = b.r * s;
  softEllipse(c, x + 5 * s, y + 2 * s, r * 1.2, r * 0.38, '40,22,10', 0.35);
  const cy = y - r - b.hop;
  c.save();
  c.beginPath(); c.arc(x, cy, r, 0, TAU); c.clip();
  c.fillStyle = '#e5473d'; c.fillRect(x - r, cy - r, r * 2, r * 2);
  const ph = b.rot;
  for (let k = 0; k < 2; k++) {
    const a = ph + k * Math.PI;
    const cx = x + Math.sin(a) * r * 0.9;
    const wv = Math.abs(Math.cos(a)) * 5 * s + 1.5 * s;
    if (Math.cos(a) > -0.2) { c.fillStyle = '#f5d03b'; c.beginPath(); c.ellipse(cx, cy, wv, r * 1.05, 0, 0, TAU); c.fill(); }
  }
  const g = c.createRadialGradient(x - r * 0.4, cy - r * 0.45, r * 0.1, x, cy, r * 1.05);
  g.addColorStop(0, 'rgba(255,255,255,0.55)'); g.addColorStop(0.3, 'rgba(255,255,255,0.05)'); g.addColorStop(0.8, 'rgba(0,0,0,0.05)'); g.addColorStop(1, 'rgba(60,0,0,0.35)');
  c.fillStyle = g; c.fillRect(x - r, cy - r, r * 2, r * 2);
  c.restore();
}

// ---------- 絵本 ----------
function makeBook() { return { x: 0, y: 0, holder: null, flip: -1, page: 0 }; }
const BOOK_PICS = ['apple', 'fish', 'sun', 'car', 'flower', 'moon'];
function drawBookPic(c, kind, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(Math.PI);
  if (kind === 'apple') { c.fillStyle = '#e04a3f'; c.beginPath(); c.arc(0, 1, 6, 0, TAU); c.fill(); c.fillStyle = '#5a9a3c'; c.beginPath(); c.ellipse(2, -6, 3, 1.5, -0.5, 0, TAU); c.fill(); }
  else if (kind === 'fish') { c.fillStyle = '#4a8fd8'; c.beginPath(); c.ellipse(-1, 0, 6, 3.6, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(4, 0); c.lineTo(8, -3); c.lineTo(8, 3); c.fill(); }
  else if (kind === 'sun') { c.fillStyle = '#f4b23a'; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill(); c.strokeStyle = '#f4b23a'; c.lineWidth = 1.2; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 6, Math.sin(a) * 6); c.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); c.stroke(); } }
  else if (kind === 'car') { c.fillStyle = '#e88a3a'; c.fillRect(-7, -3, 14, 5); c.fillRect(-4, -6, 7, 3); c.fillStyle = '#333'; c.beginPath(); c.arc(-4, 2.5, 1.8, 0, TAU); c.arc(4, 2.5, 1.8, 0, TAU); c.fill(); }
  else if (kind === 'flower') { c.fillStyle = '#ef7aa2'; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.beginPath(); c.arc(Math.cos(a) * 3, Math.sin(a) * 3 - 2, 2.4, 0, TAU); c.fill(); } c.fillStyle = '#f7d050'; c.beginPath(); c.arc(0, -2, 1.6, 0, TAU); c.fill(); c.strokeStyle = '#5a9a3c'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, 1); c.lineTo(0, 7); c.stroke(); }
  else if (kind === 'moon') { c.fillStyle = '#f1d36b'; c.beginPath(); c.arc(0, 0, 5.5, 0, TAU); c.fill(); c.fillStyle = '#fbf7ee'; c.beginPath(); c.arc(2.5, -1.5, 4.8, 0, TAU); c.fill(); }
  c.restore();
}
// 膝の上で開いた絵本（子どもの座標系で描く）
function drawBookOpen(c, book, cx, cy) {
  const w = 34, h = 26;
  softEllipse(c, cx, cy + h / 2 + 2, w + 6, 6, '40,22,10', 0.18);
  c.fillStyle = '#3f7fc4';
  roundRect(c, cx - w - 3, cy - h / 2 - 2, w * 2 + 6, h + 5, 3); c.fill();
  const pg = (x0, sgn) => {
    c.beginPath(); c.moveTo(cx, cy - h / 2 + 1); c.quadraticCurveTo(cx + sgn * w * 0.5, cy - h / 2 - 3, cx + sgn * w, cy - h / 2); c.lineTo(cx + sgn * w, cy + h / 2); c.quadraticCurveTo(cx + sgn * w * 0.5, cy + h / 2 - 3, cx, cy + h / 2 + 1); c.closePath();
    const g = c.createLinearGradient(cx, 0, cx + sgn * w, 0);
    g.addColorStop(0, '#d9d2c4'); g.addColorStop(0.25, '#fbf8f1'); g.addColorStop(1, '#f3eee4');
    c.fillStyle = g; c.fill();
  };
  pg(cx, -1); pg(cx, 1);
  const p = book.page;
  drawBookPic(c, BOOK_PICS[p % BOOK_PICS.length], cx - w * 0.5, cy, 1.2);
  drawBookPic(c, BOOK_PICS[(p + 1) % BOOK_PICS.length], cx + w * 0.5, cy, 1.2);
  if (book.flip >= 0) {
    const u = book.flip;
    const px = Math.cos(u * Math.PI) * w;
    c.beginPath(); c.moveTo(cx, cy - h / 2); c.lineTo(cx + px, cy - h / 2 - Math.sin(u * Math.PI) * 8); c.lineTo(cx + px, cy + h / 2 - Math.sin(u * Math.PI) * 8); c.lineTo(cx, cy + h / 2); c.closePath();
    c.fillStyle = u < 0.5 ? '#f6f2ea' : '#fffdf8'; c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 0.8; c.stroke();
  }
  c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = 1; c.beginPath(); c.moveTo(cx, cy - h / 2); c.lineTo(cx, cy + h / 2); c.stroke();
}
function drawBookClosed(c, book) {
  const s = depthScale(book.y);
  const x = book.x, y = book.y;
  softEllipse(c, x + 3 * s, y + 3 * s, 30 * s, 8 * s, '40,22,10', 0.3);
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.12);
  c.fillStyle = '#f4efe4'; roundRect(c, -26, -14, 52, 22, 2); c.fill();
  c.fillStyle = '#3f7fc4'; roundRect(c, -27, -17, 54, 22, 3); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(4, -6, 6, 0, TAU); c.fill();
  drawBookPic(c, 'sun', 4, -6, 0.8);
  c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(-27, -17, 54, 3);
  c.restore();
}

// ---------- くまのぬいぐるみ ----------
function makeTeddy() { return { x: 0, y: 0, holder: null, sq: 0, sqv: 0 }; }
function drawTeddyShape(c, x, y, sc, sq, tilt) {
  c.save(); c.translate(x, y); c.rotate(tilt || 0); c.scale(sc * (1 + sq * 0.12), sc * (1 - sq * 0.12));
  const fur = '#b07a4c', furL = '#d4a273', furD = '#7c5230';
  const fg = (cx, cy, r) => { const g = c.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r); g.addColorStop(0, furL); g.addColorStop(1, furD); return g; };
  // 足
  for (const sd of [-1, 1]) { c.fillStyle = fg(sd * 11, -4, 9); c.beginPath(); c.ellipse(sd * 11, -4, 8, 7, 0, 0, TAU); c.fill(); c.fillStyle = '#e8c9a0'; c.beginPath(); c.ellipse(sd * 11, -3, 4.5, 4, 0, 0, TAU); c.fill(); }
  // 体
  c.fillStyle = fg(0, -18, 15); c.beginPath(); c.ellipse(0, -18, 14, 15, 0, 0, TAU); c.fill();
  c.fillStyle = '#d9b088'; c.beginPath(); c.ellipse(0, -15, 8, 9, 0, 0, TAU); c.fill();
  // 腕
  for (const sd of [-1, 1]) { c.fillStyle = fg(sd * 14, -22, 6); c.beginPath(); c.ellipse(sd * 14, -20, 5.5, 8, sd * -0.5, 0, TAU); c.fill(); }
  // 頭
  for (const sd of [-1, 1]) { c.fillStyle = fg(sd * 11, -49, 6); c.beginPath(); c.arc(sd * 11, -49, 6, 0, TAU); c.fill(); c.fillStyle = '#e1b892'; c.beginPath(); c.arc(sd * 11, -49, 3, 0, TAU); c.fill(); }
  c.fillStyle = fg(0, -38, 14); c.beginPath(); c.ellipse(0, -38, 14, 13, 0, 0, TAU); c.fill();
  c.fillStyle = '#e8c9a0'; c.beginPath(); c.ellipse(0, -33.5, 6.5, 5, 0, 0, TAU); c.fill();
  c.fillStyle = '#2a1a12'; c.beginPath(); c.ellipse(0, -35.5, 2.4, 1.7, 0, 0, TAU); c.fill();
  c.strokeStyle = '#2a1a12'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, -34); c.lineTo(0, -32); c.moveTo(-2, -31); c.quadraticCurveTo(0, -30, 2, -31); c.stroke();
  c.fillStyle = '#1a1010'; c.beginPath(); c.arc(-5, -40, 1.8, 0, TAU); c.arc(5, -40, 1.8, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(-5.5, -40.6, 0.6, 0, TAU); c.arc(4.5, -40.6, 0.6, 0, TAU); c.fill();
  // リボン
  c.fillStyle = '#d9434f';
  c.beginPath(); c.moveTo(0, -26); c.lineTo(-7, -29); c.lineTo(-7, -23); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(0, -26); c.lineTo(7, -29); c.lineTo(7, -23); c.closePath(); c.fill();
  c.beginPath(); c.arc(0, -26, 2, 0, TAU); c.fill();
  c.restore();
}
