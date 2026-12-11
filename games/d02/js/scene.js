'use strict';
// ---- エレベーター内部の静的な描画とスプライト ----
const LW = 1400, LH = 1000;
const FL = 170, FR = 1230, FT = 80, FB = 830;
const D = { x: 300, y: 180, w: OW, h: OH };
const IND = { x: 450, y: 98, w: 220, h: 64 };
const PNL = { x: 935, y: 222, w: 230, h: 588 };
const BR = 46;
const BTN = [];
for (let f = 0; f < 8; f++) BTN.push({ x: f % 2 ? 1105 : 995, y: 742 - (f >> 1) * 122 });
const KEYHOLE = { x: 1050, y: 284 };
const SLOTS = [110, 245, 380, 515, 650, 785, 915];
const BALLOON = { x: 1318, y: 96 };

function drawInterior(x) {
  // 側壁・天井・床
  x.fillStyle = '#c9ccce'; x.fillRect(-1200, -800, 3800, 2800);
  // 天井
  x.fillStyle = lg(x, 0, -300, 0, FT, [[0, '#f7f5ef'], [1, '#e6e2d8']]);
  x.beginPath(); x.moveTo(-1200, -800); x.lineTo(2600, -800); x.lineTo(FR, FT); x.lineTo(FL, FT); x.closePath(); x.fill();
  x.fillStyle = rg(x, 700, 20, 20, 700, [[0, 'rgba(255,253,240,0.95)'], [0.5, 'rgba(255,252,236,0.35)'], [1, 'rgba(255,252,236,0)']]);
  x.beginPath(); x.moveTo(FL + 110, FT - 10); x.lineTo(FR - 110, FT - 10); x.lineTo(FR + 120, -40); x.lineTo(FL - 120, -40); x.closePath(); x.fill();
  x.fillStyle = 'rgba(255,255,250,0.9)';
  x.beginPath(); x.moveTo(FL + 150, FT - 14); x.lineTo(FR - 150, FT - 14); x.lineTo(FR + 40, -30); x.lineTo(FL - 40, -30); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(160,150,130,0.4)'; x.lineWidth = 2;
  x.beginPath(); x.moveTo(FL + 150, FT - 14); x.lineTo(FR - 150, FT - 14); x.lineTo(FR + 40, -30); x.lineTo(FL - 40, -30); x.closePath(); x.stroke();
  // 左右の壁
  for (const side of [-1, 1]) {
    const ex = side < 0 ? FL : FR, far = side < 0 ? -1200 : 2600;
    x.save();
    x.beginPath(); x.moveTo(far, -800); x.lineTo(ex, FT); x.lineTo(ex, FB); x.lineTo(far, 2000); x.closePath(); x.clip();
    x.fillStyle = lg(x, ex, 0, side < 0 ? -200 : 1600, 0, [[0, '#d8dbdd'], [0.5, '#c2c6c9'], [1, '#a9adb1']]);
    x.fillRect(-1200, -800, 3800, 2800);
    brushed(x, side < 0 ? -300 : FR, -100, side < 0 ? FL + 300 : 500, 1300, side < 0 ? 5 : 6, true);
    // パネル目地
    x.strokeStyle = 'rgba(90,95,100,0.35)'; x.lineWidth = 2;
    for (const t of [0.42, 0.85]) {
      const px = lerp(ex, side < 0 ? -200 : 1600, t);
      x.beginPath(); x.moveTo(px, -800); x.lineTo(px, 2000); x.stroke();
    }
    // 手すり
    const yAt = (px, f) => { const t = (px - ex) / (far - ex); return lerp(lerp(FT, -800, t), lerp(FB, 2000, t), f); };
    const x0 = ex, x1 = side < 0 ? -200 : 1600;
    for (const [w, c] of [[30, 'rgba(0,0,0,0.12)'], [18, '#9aa0a6'], [12, '#e8ecee'], [4, '#ffffff']]) {
      x.strokeStyle = c; x.lineCap = 'round';
      x.beginPath();
      const steps = 6;
      for (let i = 0; i <= steps; i++) { const px = lerp(x0 + side * -20, x1, i / steps); const py = yAt(px, 0.6) + (w === 30 ? 16 : 0); const lwid = w * (1 + Math.abs(px - ex) / 500); x.lineWidth = lwid; i ? x.lineTo(px, py) : x.moveTo(px, py); }
      x.stroke();
    }
    x.fillStyle = lg(x, ex, 0, side < 0 ? -200 : 1600, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.12)']]);
    x.fillRect(-1200, -800, 3800, 2800);
    x.restore();
  }
  // 床（みかげ石）
  x.save();
  x.beginPath(); x.moveTo(FL, FB); x.lineTo(FR, FB); x.lineTo(2600, 2000); x.lineTo(-1200, 2000); x.closePath(); x.clip();
  x.fillStyle = lg(x, 0, FB, 0, 1100, [[0, '#b9b4ac'], [1, '#d8d3ca']]); x.fillRect(-1200, FB, 3800, 1200);
  const R = seeded(99);
  for (let i = 0; i < 4200; i++) {
    const py = FB + Math.pow(R(), 0.8) * 260, px = -100 + R() * 1600, r = 0.6 + R() * 1.6 * (1 + (py - FB) / 200);
    x.fillStyle = R() < 0.5 ? `rgba(70,66,60,${0.25 + R() * 0.3})` : `rgba(255,255,250,${0.3 + R() * 0.4})`;
    x.fillRect(px, py, r, r * 0.6);
  }
  x.strokeStyle = 'rgba(80,75,70,0.25)'; x.lineWidth = 1.5;
  for (let k = -6; k <= 6; k++) { const bx = 700 + k * 260; x.beginPath(); x.moveTo(700 + (bx - 700) * 0.62, FB); x.lineTo(700 + (bx - 700) * 1.4, 1100); x.stroke(); }
  x.beginPath(); x.moveTo(-400, 925); x.lineTo(1800, 925); x.stroke();
  // 天井灯の映り込み
  x.fillStyle = lg(x, 0, FB, 0, 1000, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.18)'], [1, 'rgba(255,255,255,0)']]);
  x.fillRect(-200, FB, 1800, 200);
  x.restore();
  x.fillStyle = lg(x, 0, FB, 0, FB + 30, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]);
  x.beginPath(); x.moveTo(FL, FB); x.lineTo(FR, FB); x.lineTo(FR + 40, FB + 30); x.lineTo(FL - 40, FB + 30); x.closePath(); x.fill();
  // 正面の壁
  x.fillStyle = lg(x, 0, FT, 0, FB, [[0, '#e4e7e9'], [0.5, '#d2d6d9'], [1, '#c0c4c8']]); x.fillRect(FL, FT, FR - FL, FB - FT);
  brushed(x, FL, FT, FR - FL, FB - FT, 12, true);
  x.fillStyle = rg(x, 700, FT, 30, 700, [[0, 'rgba(255,255,245,0.35)'], [1, 'rgba(255,255,245,0)']]); x.fillRect(FL, FT, FR - FL, FB - FT);
  x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(FL, FT, FR - FL, 4);
  x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect(FL - 2, FT, 3, FB - FT); x.fillRect(FR - 1, FT, 3, FB - FT);
  // ドア枠
  const fw = 24;
  x.fillStyle = lg(x, D.x - fw, 0, D.x + D.w + fw, 0, [[0, '#9ea4a9'], [0.5, '#c6cbcf'], [1, '#9ea4a9']]);
  x.fillRect(D.x - fw, D.y - fw, D.w + fw * 2, D.h + fw);
  brushed(x, D.x - fw, D.y - fw, D.w + fw * 2, D.h + fw, 33, true, true);
  x.fillStyle = 'rgba(255,255,255,0.5)'; x.fillRect(D.x - fw, D.y - fw, D.w + fw * 2, 2); x.fillRect(D.x - fw, D.y - fw, 2, D.h + fw);
  x.fillStyle = 'rgba(0,0,0,0.25)'; x.fillRect(D.x - 3, D.y - 3, D.w + 6, 3); x.fillRect(D.x - 3, D.y, 3, D.h); x.fillRect(D.x + D.w, D.y, 3, D.h);
  // 敷居
  x.fillStyle = lg(x, 0, FB, 0, FB + 26, [[0, '#e8eaec'], [1, '#9aa0a4']]);
  x.beginPath(); x.moveTo(D.x - fw, FB); x.lineTo(D.x + D.w + fw, FB); x.lineTo(D.x + D.w + fw + 14, FB + 26); x.lineTo(D.x - fw - 14, FB + 26); x.closePath(); x.fill();
  x.strokeStyle = 'rgba(60,64,68,0.5)'; x.lineWidth = 1.5;
  for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(D.x - fw - i * 2.8, FB + i * 5); x.lineTo(D.x + D.w + fw + i * 2.8, FB + i * 5); x.stroke(); }
  // 表示器
  x.fillStyle = lg(x, 0, IND.y - 10, 0, IND.y + IND.h + 10, [[0, '#eef0f2'], [1, '#9ca2a8']]); rr(x, IND.x - 10, IND.y - 10, IND.w + 20, IND.h + 20, 8); x.fill();
  x.fillStyle = '#141618'; rr(x, IND.x, IND.y, IND.w, IND.h, 4); x.fill();
  x.fillStyle = lg(x, 0, IND.y, 0, IND.y + IND.h, [[0, 'rgba(255,255,255,0.12)'], [0.45, 'rgba(255,255,255,0.03)'], [0.5, 'rgba(255,255,255,0)']]); rr(x, IND.x, IND.y, IND.w, IND.h, 4); x.fill();
  // 操作盤
  x.fillStyle = 'rgba(0,0,0,0.18)'; rr(x, PNL.x + 4, PNL.y + 8, PNL.w, PNL.h, 12); x.fill();
  x.fillStyle = lg(x, PNL.x, PNL.y, PNL.x + PNL.w, PNL.y + PNL.h, [[0, '#f2f4f5'], [0.5, '#d6dadd'], [1, '#b8bdc1']]); rr(x, PNL.x, PNL.y, PNL.w, PNL.h, 12); x.fill();
  x.save(); rr(x, PNL.x, PNL.y, PNL.w, PNL.h, 12); x.clip(); brushed(x, PNL.x, PNL.y, PNL.w, PNL.h, 71, false); x.restore();
  x.strokeStyle = 'rgba(255,255,255,0.8)'; x.lineWidth = 2; rr(x, PNL.x + 1, PNL.y + 1, PNL.w - 2, PNL.h - 2, 11); x.stroke();
  x.strokeStyle = 'rgba(0,0,0,0.25)'; x.lineWidth = 1; rr(x, PNL.x, PNL.y, PNL.w, PNL.h, 12); x.stroke();
  for (const [sx, sy] of [[PNL.x + 16, PNL.y + 16], [PNL.x + PNL.w - 16, PNL.y + 16], [PNL.x + 16, PNL.y + PNL.h - 16], [PNL.x + PNL.w - 16, PNL.y + PNL.h - 16]]) {
    x.fillStyle = rg(x, sx, sy, 0.5, 6, [[0, '#ffffff'], [1, '#8a9096']], sx - 2, sy - 2); x.beginPath(); x.arc(sx, sy, 5.5, 0, TAU); x.fill();
    x.strokeStyle = 'rgba(60,60,60,0.6)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(sx - 3.5, sy + 1); x.lineTo(sx + 3.5, sy - 1); x.stroke();
  }
  // 鍵穴
  x.fillStyle = rg(x, KEYHOLE.x, KEYHOLE.y, 4, 26, [[0, '#f4f6f7'], [0.7, '#b8bec3'], [1, '#7a8086']], KEYHOLE.x - 8, KEYHOLE.y - 8);
  x.beginPath(); x.arc(KEYHOLE.x, KEYHOLE.y, 24, 0, TAU); x.fill();
  x.fillStyle = rg(x, KEYHOLE.x, KEYHOLE.y, 1, 16, [[0, '#d8a83a'], [1, '#8a6218']]); x.beginPath(); x.arc(KEYHOLE.x, KEYHOLE.y, 15, 0, TAU); x.fill();
  // ボタンのくぼみ
  for (const b of BTN) {
    x.fillStyle = rg(x, b.x, b.y, BR, BR + 12, [[0, 'rgba(0,0,0,0.25)'], [1, 'rgba(0,0,0,0)']]); x.beginPath(); x.arc(b.x + 1, b.y + 3, BR + 12, 0, TAU); x.fill();
  }
  // 周辺減光
  x.fillStyle = rg(x, 700, 470, 380, 1000, [[0, 'rgba(30,25,20,0)'], [1, 'rgba(30,25,20,0.28)']]); x.fillRect(-1200, -800, 3800, 2800);
  // ドア開口を抜く
  x.clearRect(D.x, D.y, D.w, D.h);
}

function doorSprite(k) {
  const w = D.w / 2 + 4, h = D.h;
  return sprite(w, h, k, (x) => {
    x.fillStyle = lg(x, 0, 0, w, 0, [[0, '#c4c9cd'], [0.35, '#e4e8ea'], [0.7, '#cfd3d6'], [1, '#b4babf']]); x.fillRect(0, 0, w, h);
    brushed(x, 0, 0, w, h, 55, true);
    x.fillStyle = lg(x, 0, 0, 0, h, [[0, 'rgba(255,255,255,0.18)'], [0.4, 'rgba(255,255,255,0)'], [0.75, 'rgba(0,0,0,0.04)'], [1, 'rgba(0,0,0,0.12)']]); x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,255,255,0.22)'; x.beginPath(); x.moveTo(w * 0.15, 0); x.lineTo(w * 0.32, 0); x.lineTo(w * 0.12, h); x.lineTo(w * -0.05, h); x.fill();
    x.fillStyle = '#2a2c2e'; x.fillRect(w - 4, 0, 4, h);
    x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect(w - 10, 0, 6, h);
  });
}

function buttonBase(k) {
  const S = (BR + 8) * 2;
  return sprite(S, S, k, (x) => {
    const c = S / 2;
    x.fillStyle = rg(x, c, c, BR - 4, BR + 7, [[0, '#8a9096'], [0.5, '#eef0f2'], [1, '#9aa0a6']], c - 10, c - 14);
    x.beginPath(); x.arc(c, c, BR + 6, 0, TAU); x.fill();
    x.fillStyle = '#6a7076'; x.beginPath(); x.arc(c, c, BR, 0, TAU); x.fill();
    x.fillStyle = '#dcdfe1'; x.beginPath(); x.arc(c, c, BR - 2, 0, TAU); x.fill();
    x.fillStyle = rg(x, c, c, 2, BR - 7, [[0, '#ffffff'], [0.6, '#e2e5e7'], [1, '#b2b8bd']], c - 12, c - 16);
    x.beginPath(); x.arc(c, c, BR - 7, 0, TAU); x.fill();
    x.save(); x.beginPath(); x.arc(c, c, BR - 7, 0, TAU); x.clip(); brushed(x, c - BR, c - BR, BR * 2, BR * 2, 88, false); x.restore();
  });
}
function ringSprite(k, col) {
  const S = (BR + 8) * 2;
  return sprite(S, S, k, (x) => {
    const c = S / 2;
    x.strokeStyle = col; x.lineWidth = 4.5; x.beginPath(); x.arc(c, c, BR - 4.5, 0, TAU); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 1.2; x.beginPath(); x.arc(c, c, BR - 4.5, 0, TAU); x.stroke();
  });
}
function glowSprite(k, rgb) {
  return sprite(240, 240, k, (x) => {
    x.fillStyle = rg(x, 120, 120, 20, 120, [[0, `rgba(${rgb},0.55)`], [0.4, `rgba(${rgb},0.2)`], [1, `rgba(${rgb},0)`]]);
    x.fillRect(0, 0, 240, 240);
  });
}
function engraved(i, k) {
  const s = 50;
  return sprite(s + 4, s + 4, k, (x) => {
    x.translate(2, 2);
    x.save(); x.translate(s / 2, s / 2 + 1.2); x.scale(s / 2, s / 2); x.fillStyle = 'rgba(255,255,255,0.85)'; PICTO[i](x); x.restore();
    x.save(); x.translate(s / 2, s / 2); x.scale(s / 2, s / 2); x.fillStyle = '#3e4348'; PICTO[i](x); x.restore();
  });
}
function litPicto(i, k, col) {
  const s = 50;
  return sprite(s + 20, s + 20, k, (x) => {
    x.shadowColor = col; x.shadowBlur = 10 * k;
    x.translate(10 + s / 2, 10 + s / 2); x.scale(s / 2, s / 2); x.fillStyle = col; PICTO[i](x);
  });
}

function keySprite(k) {
  return sprite(220, 90, k, (x) => {
    x.fillStyle = lg(x, 0, 20, 0, 70, [[0, '#fff0a8'], [0.4, '#e8b83a'], [1, '#9a6a10']]);
    x.beginPath(); x.arc(45, 45, 36, 0, TAU); x.fill();
    x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(38, 45, 13, 0, TAU); x.fill(); x.restore();
    rr(x, 72, 36, 130, 18, 6); x.fill();
    x.fillRect(150, 52, 14, 20); x.fillRect(176, 52, 12, 14); x.fillRect(192, 52, 12, 22);
    x.strokeStyle = 'rgba(120,80,10,0.5)'; x.lineWidth = 2; x.beginPath(); x.arc(45, 45, 35, 0, TAU); x.stroke();
    x.fillStyle = 'rgba(255,255,255,0.6)'; x.beginPath(); x.ellipse(36, 22, 14, 5, -0.3, 0, TAU); x.fill(); x.fillRect(80, 39, 110, 3);
  });
}
function keyHead(k) {
  return sprite(40, 64, k, (x) => {
    x.fillStyle = lg(x, 0, 0, 40, 0, [[0, '#9a6a10'], [0.4, '#ffe08a'], [1, '#a87818']]);
    rr(x, 6, 2, 28, 52, 12); x.fill();
    x.fillStyle = '#c89a2a'; x.fillRect(14, 50, 12, 12);
    x.fillStyle = 'rgba(0,0,0,0.3)'; x.beginPath(); x.arc(20, 16, 5, 0, TAU); x.fill();
  });
}
function handSprite(k) {
  return sprite(110, 150, k, (x) => {
    x.fillStyle = '#ffdcc0'; x.strokeStyle = '#c88e6a'; x.lineWidth = 3; x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(30, 10); x.quadraticCurveTo(30, 0, 40, 0); x.quadraticCurveTo(50, 0, 50, 10);
    x.lineTo(50, 58); x.quadraticCurveTo(56, 50, 64, 54); x.quadraticCurveTo(70, 50, 78, 56); x.quadraticCurveTo(86, 54, 90, 62);
    x.lineTo(92, 100); x.quadraticCurveTo(92, 140, 60, 144); x.lineTo(48, 144); x.quadraticCurveTo(26, 140, 18, 116);
    x.lineTo(6, 86); x.quadraticCurveTo(4, 74, 14, 74); x.quadraticCurveTo(22, 76, 30, 92);
    x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.moveTo(64, 56); x.lineTo(64, 76); x.moveTo(78, 58); x.lineTo(78, 78); x.stroke();
  });
}
