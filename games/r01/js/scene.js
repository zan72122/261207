'use strict';
// 工作室（ガレージの作業台）の背景・部品トレイ・箱絵・荷物・エフェクト

const L = {};
function layout(W, H) {
  const U = Math.min(W / 1366, H / 1024);
  Object.assign(L, { W, H, U });
  L.wallY = H * 0.5;
  L.trayH = 190 * U; L.trayX = 14 * U; L.trayW = W - 28 * U; L.trayY = H - L.trayH - 10 * U;
  L.groundA = L.trayY - 24 * U;
  L.groundR = H * 0.875;
  L.btn = { x: W - 104 * U, y: 112 * U, r: 70 * U };
}
function srand(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// ---------- 背景（1回だけ描いてキャッシュ） ----------
function buildBG(DPR) {
  const { W, H, U } = L, wy = L.wallY;
  const cv = document.createElement('canvas'); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  const c = cv.getContext('2d'); c.scale(DPR, DPR);
  const rnd = srand(7);
  // 壁
  let g = c.createLinearGradient(0, 0, 0, wy); g.addColorStop(0, '#fbf6ec'); g.addColorStop(1, '#efe5d3');
  c.fillStyle = g; c.fillRect(0, 0, W, wy + 2);
  // 窓
  const wx0 = W * 0.03, wy0 = H * 0.045, ww = W * 0.18, wh = H * 0.26;
  g = c.createLinearGradient(0, wy0, 0, wy0 + wh); g.addColorStop(0, '#8fd0ff'); g.addColorStop(0.7, '#d4efff'); g.addColorStop(1, '#eaf7ff');
  fillRR(c, wx0 - 10 * U, wy0 - 10 * U, ww + 20 * U, wh + 20 * U, 6 * U, '#ffffff', '#d9d1c2', 2);
  c.fillStyle = g; c.fillRect(wx0, wy0, ww, wh);
  for (let i = 0; i < 7; i++) {
    const tx = wx0 + rnd() * ww, ty = wy0 + wh * (0.72 + rnd() * 0.25), tr = (30 + rnd() * 40) * U;
    const tg = c.createRadialGradient(tx - tr * 0.3, ty - tr * 0.3, 2, tx, ty, tr);
    tg.addColorStop(0, '#9fdc7a'); tg.addColorStop(1, '#4f9c3c');
    c.save(); c.beginPath(); c.rect(wx0, wy0, ww, wh); c.clip(); circ(c, tx, ty, tr); c.fillStyle = tg; c.fill(); c.restore();
  }
  glow(c, wx0 + ww * 0.75, wy0 + wh * 0.2, 90 * U, 'rgba(255,255,240,A)', 0.9);
  c.fillStyle = '#ffffff';
  c.fillRect(wx0 + ww / 2 - 4 * U, wy0, 8 * U, wh); c.fillRect(wx0, wy0 + wh / 2 - 4 * U, ww, 8 * U);
  fillRR(c, wx0 - 18 * U, wy0 + wh + 8 * U, ww + 36 * U, 12 * U, 3 * U, '#ffffff', '#d9d1c2', 1.5);
  // 有孔ボード
  const px0 = W * 0.255, py0 = H * 0.045, pw = W * 0.715, ph = H * 0.4;
  fillRR(c, px0 - 8 * U, py0 - 8 * U, pw + 16 * U, ph + 16 * U, 4 * U, '#e2c79e');
  g = c.createLinearGradient(0, py0, 0, py0 + ph); g.addColorStop(0, '#d8b285'); g.addColorStop(1, '#c99f70');
  c.fillStyle = g; c.fillRect(px0, py0, pw, ph);
  c.fillStyle = 'rgba(110,75,40,0.55)';
  const sp = 26 * U;
  for (let y = py0 + sp / 2; y < py0 + ph; y += sp) for (let x = px0 + sp / 2; x < px0 + pw; x += sp) { c.beginPath(); c.arc(x, y, 2.6 * U, 0, 6.283); c.fill(); }
  c.save(); c.translate(0, 0);
  drawHammer(c, px0 + pw * 0.20, py0 + ph * 0.18, U);
  drawDriver(c, px0 + pw * 0.33, py0 + ph * 0.14, U, '#e23b2e');
  drawDriver(c, px0 + pw * 0.38, py0 + ph * 0.14, U, '#f2b705');
  drawWrench(c, px0 + pw * 0.50, py0 + ph * 0.12, U);
  drawPliers(c, px0 + pw * 0.62, py0 + ph * 0.14, U);
  drawTape(c, px0 + pw * 0.75, py0 + ph * 0.32, U);
  drawCoil(c, px0 + pw * 0.20, py0 + ph * 0.72, U);
  c.restore();
  // 窓からの光
  // 窓からの光（小さく描いて拡大＝ふちがぼける）
  const bm = document.createElement('canvas'); bm.width = 64; bm.height = 48;
  const bc = bm.getContext('2d'); bc.scale(64 / W, 48 / H);
  g = bc.createLinearGradient(wx0, wy0, W * 0.6, H * 0.95); g.addColorStop(0, 'rgba(255,246,215,0.30)'); g.addColorStop(1, 'rgba(255,246,215,0)');
  bc.fillStyle = g; bc.beginPath(); bc.moveTo(wx0 + ww * 0.1, wy0 + wh); bc.lineTo(wx0 + ww, wy0); bc.lineTo(W * 0.7, H * 0.95); bc.lineTo(W * 0.16, H); bc.closePath(); bc.fill();
  c.save(); c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true; c.drawImage(bm, 0, 0, W, H); c.restore();
  // 作業台の天板（合板）
  g = c.createLinearGradient(0, wy, 0, H); g.addColorStop(0, '#e2bd8a'); g.addColorStop(0.5, '#eac79a'); g.addColorStop(1, '#dcb07a');
  c.fillStyle = g; c.fillRect(0, wy, W, H - wy);
  for (let i = 0; i < 70; i++) {
    const y = wy + rnd() * (H - wy), a = 0.05 + rnd() * 0.08;
    c.beginPath(); c.moveTo(0, y);
    for (let x = 0; x <= W; x += 60 * U) c.lineTo(x, y + Math.sin(x * 0.004 + i) * 3 * U + (rnd() - 0.5) * 2 * U);
    c.strokeStyle = 'rgba(150,95,45,' + a + ')'; c.lineWidth = (0.8 + rnd() * 1.6) * U; c.stroke();
  }
  g = c.createLinearGradient(0, wy, 0, wy + 26 * U); g.addColorStop(0, 'rgba(90,60,30,0.35)'); g.addColorStop(1, 'rgba(90,60,30,0)');
  c.fillStyle = g; c.fillRect(0, wy, W, 26 * U);
  c.fillStyle = '#c99e68'; c.fillRect(0, wy - 3 * U, W, 4 * U);
  // カッティングマット（台形・奥ほど細い）
  const my0 = H * 0.585, my1 = H * 0.9, mx0 = W * 0.14, mx1 = W * 0.86, inset = W * 0.035;
  c.beginPath(); c.moveTo(mx0 + inset, my0); c.lineTo(mx1 - inset, my0); c.lineTo(mx1, my1); c.lineTo(mx0, my1); c.closePath();
  g = c.createLinearGradient(0, my0, 0, my1); g.addColorStop(0, '#3a9a68'); g.addColorStop(1, '#2f8a5a');
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  c.strokeStyle = 'rgba(220,255,230,0.35)'; c.lineWidth = 1 * U;
  for (let i = 1; i < 12; i++) { const t = i / 12, y = my0 + (my1 - my0) * t * t * 0.3 + (my1 - my0) * t * 0.7; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  for (let i = 1; i < 24; i++) { const t = i / 24; c.beginPath(); c.moveTo(mx0 + inset + (mx1 - mx0 - 2 * inset) * t, my0); c.lineTo(mx0 + (mx1 - mx0) * t, my1); c.stroke(); }
  c.restore();
  c.strokeStyle = 'rgba(20,70,45,0.6)'; c.lineWidth = 2 * U; c.beginPath(); c.moveTo(mx0, my1); c.lineTo(mx1, my1); c.stroke();
  // デスクライト（右奥）
  drawLamp(c, W * 0.935, wy + 22 * U, U);
  // 手前のふち
  c.fillStyle = '#c4935c'; c.fillRect(0, H - 8 * U, W, 8 * U);
  return cv;
}
function drawHammer(c, x, y, U) {
  c.save(); c.translate(x, y); c.scale(U, U);
  fillRR(c, -7, 0, 14, 150, 6, '#c8935a', '#8a5a2c', 1.5);
  c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(-4, 4, 3, 140);
  fillRR(c, -40, -12, 80, 24, 4, LG(c, 'steel', 0, -12, 0, 12), '#2f353c', 1.5);
  fillRR(c, 26, -16, 16, 32, 3, LG(c, 'steel', 0, -16, 0, 16), '#2f353c', 1.2);
  c.restore();
}
function drawDriver(c, x, y, U, col) {
  c.save(); c.translate(x, y); c.scale(U, U);
  fillRR(c, -11, 0, 22, 62, 9, col, 'rgba(0,0,0,0.35)', 1.5);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-6, 5, 4, 52);
  c.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 4; i++) c.fillRect(-11, 12 + i * 11, 22, 2);
  fillRR(c, -3, 60, 6, 70, 2, LG(c, 'chrome', -3, 0, 3, 0));
  c.beginPath(); c.moveTo(-3, 130); c.lineTo(3, 130); c.lineTo(1, 138); c.lineTo(-1, 138); c.closePath(); c.fillStyle = '#7a8591'; c.fill();
  c.restore();
}
function drawWrench(c, x, y, U) {
  c.save(); c.translate(x, y); c.scale(U, U);
  fillRR(c, -8, 0, 16, 140, 6, LG(c, 'chrome', -8, 0, 8, 0), '#6b7580', 1.2);
  for (const [yy, r] of [[0, 20], [140, 16]]) {
    circ(c, 0, yy, r); c.fillStyle = LG(c, 'chrome', -20, 0, 20, 0); c.fill(); c.strokeStyle = '#6b7580'; c.stroke();
  }
  fillRR(c, -7, -24, 14, 18, 2, '#d8b285');
  circ(c, 0, 140, 8); c.fillStyle = '#c99f70'; c.fill();
  c.restore();
}
function drawPliers(c, x, y, U) {
  c.save(); c.translate(x, y); c.scale(U, U);
  for (const s of [-1, 1]) {
    c.save(); c.rotate(s * 0.12);
    fillRR(c, -5, 0, 10, 46, 4, LG(c, 'chrome', -5, 0, 5, 0), '#5c6670', 1);
    fillRR(c, -7, 46, 14, 86, 6, '#d8392b', '#8f1f16', 1.5);
    c.restore();
  }
  circ(c, 0, 44, 7); c.fillStyle = '#9aa3ad'; c.fill();
  c.restore();
}
function drawTape(c, x, y, U) {
  c.save(); c.translate(x, y); c.scale(U, U);
  fillRR(c, -40, -40, 80, 80, 16, '#ffcc1f', '#b98d00', 2);
  circ(c, 0, 0, 22); c.fillStyle = '#2b2b2b'; c.fill();
  circ(c, 0, 0, 8); c.fillStyle = '#d0d4da'; c.fill();
  fillRR(c, 36, 22, 18, 12, 2, LG(c, 'chrome', 0, 22, 0, 34));
  c.restore();
}
function drawCoil(c, x, y, U) {
  c.save(); c.translate(x, y); c.scale(U, U);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(i * 3, 0, 34, 26, 0, 0, 6.283); c.strokeStyle = i % 2 ? '#c2281f' : '#e2433a'; c.lineWidth = 4; c.stroke(); }
  c.restore();
}
function drawLamp(c, x, y, U) {
  c.save(); c.translate(x, y); c.scale(U, U);
  c.beginPath(); c.ellipse(0, 0, 50, 12, 0, 0, 6.283); c.fillStyle = '#3d434a'; c.fill();
  c.lineCap = 'round'; c.strokeStyle = '#59616b'; c.lineWidth = 9;
  c.beginPath(); c.moveTo(0, -4); c.lineTo(-30, -190); c.lineTo(-120, -300); c.stroke();
  circ(c, -30, -190, 8); c.fillStyle = '#2f353c'; c.fill();
  c.save(); c.translate(-120, -300); c.rotate(0.55);
  c.beginPath(); c.moveTo(-26, -10); c.lineTo(26, -10); c.lineTo(46, 44); c.lineTo(-46, 44); c.closePath();
  c.fillStyle = LG(c, 'steel', -46, 0, 46, 0); c.fill();
  c.beginPath(); c.ellipse(0, 44, 46, 10, 0, 0, 6.283); c.fillStyle = '#fffbe6'; c.fill();
  c.restore();
  c.restore();
}

// ---------- 部品トレイ（ロボットごとにキャッシュ） ----------
function trayCells(parts) {
  // 横長の部品には広い仕切りを
  const n = parts.length, pad = 12 * L.U, ch = L.trayH - pad * 2, cells = [];
  const wt = parts.map(p => Math.max(0.8, Math.min(2.1, (p.bb[2] - p.bb[0]) / 150)));
  const unit = (L.trayW - pad * (n + 1)) / wt.reduce((a, b) => a + b, 0);
  let x = L.trayX + pad;
  for (let i = 0; i < n; i++) { cells.push({ x, y: pad, w: wt[i] * unit, h: ch }); x += wt[i] * unit + pad; }
  return cells;
}
function buildTray(parts, DPR) {
  const U = L.U, cv = document.createElement('canvas');
  cv.width = Math.round((L.trayW + 20 * U) * DPR); cv.height = Math.round((L.trayH + 20 * U) * DPR);
  const c = cv.getContext('2d'); c.scale(DPR, DPR); c.translate(10 * U - L.trayX, 4 * U);
  rrect(c, L.trayX, 8 * U, L.trayW, L.trayH, 18 * U); c.fillStyle = 'rgba(60,40,20,0.25)'; c.fill();
  const g = c.createLinearGradient(0, 0, 0, L.trayH);
  g.addColorStop(0, '#a3aab3'); g.addColorStop(1, '#727a84');
  fillRR(c, L.trayX, 0, L.trayW, L.trayH, 18 * U, g, '#596069', 2);
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(L.trayX + 18 * U, 2 * U, L.trayW - 36 * U, 2 * U);
  for (const cell of trayCells(parts)) {
    const cg = c.createLinearGradient(0, cell.y, 0, cell.y + cell.h);
    cg.addColorStop(0, '#c5cad1'); cg.addColorStop(0.12, '#dde1e6'); cg.addColorStop(1, '#eef0f3');
    fillRR(c, cell.x, cell.y, cell.w, cell.h, 12 * U, cg, '#80878f', 1.5);
    const sg = c.createLinearGradient(0, cell.y, 0, cell.y + 18 * U);
    sg.addColorStop(0, 'rgba(40,45,55,0.35)'); sg.addColorStop(1, 'rgba(40,45,55,0)');
    rrect(c, cell.x, cell.y, cell.w, cell.h, 12 * U); c.fillStyle = sg; c.fill();
  }
  return cv;
}

// ---------- 完成ロボットの小さな絵（箱絵・つぎボタン用） ----------
function robotPic(R, w, h, DPR) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * DPR); cv.height = Math.round(h * DPR);
  const c = cv.getContext('2d'), bb = R.bb, st = newState(R);
  st.eyes = 1; st.power = true; st.beaconOn = true; st.beacon = 0.2; st.lockR = Math.PI / 3; st.lockF = Math.PI / 4;
  const s = Math.min(w * 0.86 / (bb[2] - bb[0]), h * 0.86 / (bb[3] - bb[1]));
  c.setTransform(DPR * s, 0, 0, DPR * s, DPR * (w / 2 - (bb[0] + bb[2]) / 2 * s), DPR * (h / 2 - (bb[1] + bb[3]) / 2 * s));
  R.parts.slice().sort((a, b) => a.z - b.z).forEach(p => p.draw(c, st));
  return cv;
}
function buildKitBox(R, DPR) {
  const U = L.U, w = 236 * U, h = 160 * U, cv = document.createElement('canvas');
  cv.width = Math.round((w + 30 * U) * DPR); cv.height = Math.round((h + 24 * U) * DPR);
  const c = cv.getContext('2d'); c.scale(DPR, DPR);
  c.fillStyle = 'rgba(70,45,20,0.25)'; c.fillRect(10 * U, h + 6 * U, w + 10 * U, 10 * U);
  c.beginPath(); c.moveTo(w, 6 * U); c.lineTo(w + 18 * U, 18 * U); c.lineTo(w + 18 * U, h + 12 * U); c.lineTo(w, h); c.closePath();
  c.fillStyle = '#c9cfd8'; c.fill();
  let g = c.createLinearGradient(0, 6 * U, 0, h);
  if (R.kind === 'arm') { g.addColorStop(0, '#6cc3ff'); g.addColorStop(1, '#e9f6ff'); } else { g.addColorStop(0, '#ffb347'); g.addColorStop(1, '#fff4dc'); }
  c.fillStyle = g; c.fillRect(0, 6 * U, w, h - 6 * U);
  c.fillStyle = R.kind === 'arm' ? '#1d4fa6' : '#d36b00'; c.fillRect(0, 6 * U, w, 16 * U); c.fillRect(0, h - 22 * U, w, 16 * U);
  // 箱絵の放射状の光
  c.save(); c.beginPath(); c.rect(0, 22 * U, w, h - 44 * U); c.clip(); c.fillStyle = 'rgba(255,255,255,0.16)';
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(w * 0.5, h * 0.55); c.arc(w * 0.5, h * 0.55, w, i * 1.26, i * 1.26 + 0.4); c.closePath(); c.fill(); }
  c.restore();
  c.drawImage(robotPic(R, w * 0.9, h * 0.8, DPR), w * 0.05, h * 0.12, w * 0.9, h * 0.8);
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.5; c.strokeRect(0, 6 * U, w, h - 6 * U);
  return cv;
}

// ---------- 荷物 ----------
const BLOCK = 54;
const BLOCK_COLS = [['#ff7a6b', '#e0402f', '#a92a1d'], ['#ffe16b', '#f5c016', '#c48f00'], ['#7cc0ff', '#2f7fe0', '#1c55a8']];
function drawBlock(c, it) {
  const h = BLOCK / 2, col = BLOCK_COLS[it.col];
  c.save(); c.translate(it.x, it.y); c.rotate(it.rot || 0);
  const g = c.createLinearGradient(-h, -h, h, h); g.addColorStop(0, col[0]); g.addColorStop(0.45, col[1]); g.addColorStop(1, col[2]);
  fillRR(c, -h, -h, BLOCK, BLOCK, 6, g, 'rgba(0,0,0,0.25)', 1.2);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-h + 4, -h + 3, BLOCK - 8, 3);
  c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 1;
  for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-h + 4, -h + 14 + i * 10); c.quadraticCurveTo(0, -h + 10 + i * 10, h - 4, -h + 15 + i * 10); c.stroke(); }
  c.restore();
}
function drawPallet(c, it) {
  c.save(); c.translate(it.x, it.y);
  const wood = '#d9b27c', dark = '#a77a45';
  fillRR(c, -75, -30, 150, 9, 2, wood, dark, 1.2);
  for (const bx of [-75, -11, 53]) fillRR(c, bx, -21, 22, 21, 2, '#cfa56d', dark, 1.2);
  for (const [x, y, w, h] of [[-66, -112, 106, 82], [-46, -172, 76, 60]]) {
    const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, '#d8a868'); g.addColorStop(1, '#b98745');
    fillRR(c, x, y, w, h, 3, g, '#8c6431', 1.5);
    c.fillStyle = 'rgba(190,150,95,0.85)'; c.fillRect(x + w / 2 - 7, y, 14, h);
    c.strokeStyle = 'rgba(120,80,35,0.4)'; c.beginPath(); c.moveTo(x, y + 6); c.lineTo(x + w, y + 6); c.stroke();
  }
  c.restore();
}

// ---------- エフェクト ----------
const FX = [];
function fxRing(x, y, r) { FX.push({ k: 'ring', x, y, r, t: 0, d: 0.45 }); }
function fxSpark(x, y, r) { FX.push({ k: 'spark', x, y, r, t: 0, d: 0.35, a: Math.random() * 6 }); }
// はまった瞬間に輪郭から飛ぶ欠片と光の筋
function fxShard(x, y, vx, vy, sz, col) { FX.push({ k: 'shard', x, y, vx, vy, sz, col, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 20, t: 0, d: 0.65 + Math.random() * 0.4 }); }
function fxStreak(x, y, a, len) { FX.push({ k: 'streak', x, y, a, len, t: 0, d: 0.28 }); }
function fxNote(x, y) { FX.push({ k: 'note', x, y, t: 0, d: 1.8, s: Math.random() < 0.5 ? -1 : 1, col: ['#ff6b8a', '#3f8cff', '#ffb31a', '#2cbf6a'][Math.floor(Math.random() * 4)] }); }
function drawFX(c, dt) {
  const U = L.U;
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i]; f.t += dt; const p = f.t / f.d;
    if (p >= 1) { FX.splice(i, 1); continue; }
    if (f.k === 'ring') {
      circ(c, f.x, f.y, f.r * (0.4 + p)); c.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - p)) + ')'; c.lineWidth = 6 * U * (1 - p) + 1; c.stroke();
    } else if (f.k === 'spark') {
      c.strokeStyle = 'rgba(255,236,150,' + (1 - p) + ')'; c.lineWidth = 3 * U; c.lineCap = 'round';
      for (let k = 0; k < 8; k++) {
        const a = f.a + k * Math.PI / 4, r0 = f.r * (0.3 + p * 0.7), r1 = r0 + f.r * 0.3 * (1 - p);
        c.beginPath(); c.moveTo(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0); c.lineTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1); c.stroke();
      }
    } else if (f.k === 'shard') {
      f.vy += 1500 * U * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
      c.save(); c.globalAlpha = 1 - p * p; c.translate(f.x, f.y); c.rotate(f.rot);
      c.fillStyle = f.col; c.beginPath(); c.moveTo(-f.sz, -f.sz * 0.5); c.lineTo(f.sz * 0.8, -f.sz * 0.7); c.lineTo(f.sz * 0.4, f.sz * 0.7); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(60,50,30,0.35)'; c.lineWidth = Math.max(1, f.sz * 0.18); c.stroke();
      c.restore();
    } else if (f.k === 'streak') {
      const r0 = f.len * (0.15 + p * 0.9), r1 = r0 + f.len * 0.55 * (1 - p);
      c.strokeStyle = 'rgba(255,240,170,' + (1 - p) + ')'; c.lineWidth = 6 * U * (1 - p) + 1.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(f.x + Math.cos(f.a) * r0, f.y + Math.sin(f.a) * r0); c.lineTo(f.x + Math.cos(f.a) * r1, f.y + Math.sin(f.a) * r1); c.stroke();
    } else if (f.k === 'note') {
      const x = f.x + Math.sin(p * 6) * 14 * U * f.s, y = f.y - p * 140 * U, a = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
      c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(U, U);
      c.fillStyle = f.col; c.beginPath(); c.ellipse(0, 0, 11, 8, -0.4, 0, 6.283); c.fill();
      c.fillRect(8, -38, 4, 38); c.beginPath(); c.moveTo(12, -38); c.quadraticCurveTo(26, -30, 22, -14); c.quadraticCurveTo(22, -26, 12, -26); c.fill();
      c.restore();
    }
  }
}

// ---------- 動く背景：時計とほこり ----------
const DUST = [];
for (let i = 0; i < 16; i++) DUST.push({ x: Math.random(), y: Math.random(), v: 0.004 + Math.random() * 0.008, ph: Math.random() * 6 });
function drawLive(c, t) {
  const { W, H, U } = L;
  // 壁時計
  const cx = W * 0.325, cy = H * 0.15, r = 62 * U;
  circ(c, cx + 3 * U, cy + 5 * U, r + 6 * U); c.fillStyle = 'rgba(80,55,30,0.18)'; c.fill();
  circ(c, cx, cy, r + 6 * U); c.fillStyle = '#3b6fb8'; c.fill();
  circ(c, cx, cy, r); c.fillStyle = '#fffdf6'; c.fill();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    c.beginPath(); c.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); c.lineTo(cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9);
    c.strokeStyle = '#333'; c.lineWidth = (i % 3 ? 2 : 4) * U; c.stroke();
  }
  const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
  const hand = (a, len, w, col) => { c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.sin(a) * len, cy - Math.cos(a) * len); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  hand(h * Math.PI / 6, r * 0.5, 6 * U, '#222'); hand(m * Math.PI / 30, r * 0.72, 4 * U, '#222');
  hand(Math.floor(s) * Math.PI / 30, r * 0.8, 1.6 * U, '#e0392b');
  circ(c, cx, cy, 4 * U); c.fillStyle = '#e0392b'; c.fill();
  // 光の中のほこり
  for (const p of DUST) {
    p.y -= p.v * 0.016; if (p.y < 0) { p.y = 1; p.x = Math.random(); }
    const x = W * (0.08 + p.x * 0.45) + Math.sin(t * 0.5 + p.ph) * 12 * U, y = H * (0.15 + p.y * 0.7);
    circ(c, x, y, 2 * U); c.fillStyle = 'rgba(255,255,240,' + (0.35 + 0.25 * Math.sin(t + p.ph)) + ')'; c.fill();
  }
}
