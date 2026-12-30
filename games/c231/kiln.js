// kiln.js — 陶磁器を焼く：釉薬アトラス、ろくろ形状、割れ片、高台（残骸）
(function () {
'use strict';
const K = window.KILN = {};
const TAU = Math.PI * 2;

K.rng = function (seed) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// ------------------------------------------------------------ 釉薬アトラス
const AW = 2048, AH = 1024, CW = 512, CH = 256, PAD = 4, IW = CW - PAD * 2, IH = CH - PAD * 2;
K.CLAY = 15;
K.cellUV = function (c, u, v, out) {
  const col = c % 4, row = (c / 4) | 0;
  v = v < 0 ? 0 : v > 1 ? 1 : v;
  out[0] = (col * CW + PAD + u * IW) / AW;
  out[1] = 1 - (row * CH + PAD + (1 - v) * IH) / AH;
  return out;
};
K.clayUV = function (body, u, v, out) {
  u = u - Math.floor(u);
  const uu = body === 't' ? 0.54 + 0.42 * u : 0.04 + 0.42 * u;
  return K.cellUV(K.CLAY, uu, v, out);
};

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function Y(v) { return (1 - v) * IH; }
function wrapped(fn) { fn(-IW); fn(0); fn(IW); }
function orm(o, cc, rough, metal) { o.fillStyle = 'rgb(' + Math.round(cc * 255) + ',' + Math.round(rough * 255) + ',' + Math.round(metal * 255) + ')'; }
const GOLD = '#c99a3e';
function vgrad(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, IH);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, IW, IH);
}
function band(ctx, o, y0, y1, col, oc) {
  ctx.fillStyle = col; ctx.fillRect(0, y0, IW, y1 - y0);
  if (o && oc) { orm(o, oc[0], oc[1], oc[2]); o.fillRect(0, y0, IW, y1 - y0); }
}
function mottle(ctx, rnd, n, cols, rmin, rmax, a) {
  for (let i = 0; i < n; i++) {
    const x = rnd() * IW, y = rnd() * IH, r = rmin + rnd() * (rmax - rmin);
    const col = cols[(rnd() * cols.length) | 0];
    wrapped(function (dx) {
      const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, r);
      g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x + dx - r, y - r, r * 2, r * 2); ctx.globalAlpha = 1;
    });
  }
}
function flower5(ctx, x, y, r, petal, center) {
  ctx.fillStyle = petal;
  for (let k = 0; k < 5; k++) {
    const a = k / 5 * TAU - Math.PI / 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.36, a, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = center; ctx.beginPath(); ctx.arc(x, y, r * 0.22, 0, TAU); ctx.fill();
}

const PAINT = [];
// 0 染付
PAINT[0] = function (c, o, rnd) {
  vgrad(c, [[0, '#f6f4ee'], [1, '#e7e3d8']]); orm(o, 1, 0.2, 0); o.fillRect(0, 0, IW, IH);
  const B = '#203f93';
  band(c, null, 6, 15, B); band(c, null, 21, 23, B); band(c, null, 226, 236, B); band(c, null, 217, 219, B);
  for (let k = 0; k < 4; k++) {
    const x = 63 + k * 126, y = 118;
    c.globalAlpha = 0.22; c.fillStyle = B; c.beginPath(); c.arc(x, y, 44, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = B; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 38, 0, TAU); c.stroke();
    c.fillStyle = B;
    for (let p = 0; p < 8; p++) {
      const a = p / 8 * TAU;
      c.beginPath(); c.ellipse(x + Math.cos(a) * 19, y + Math.sin(a) * 19, 12, 6.5, a, 0, TAU); c.fill();
    }
    c.fillStyle = '#f6f4ee'; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill();
    c.strokeStyle = B; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 7, 0, TAU); c.stroke();
    // 間の三つ葉
    const lx = x + 63, ly = 118;
    for (let q = 0; q < 3; q++) {
      const a = -Math.PI / 2 + q * TAU / 3;
      c.beginPath(); c.ellipse(lx + Math.cos(a) * 8, ly + Math.sin(a) * 8, 7, 4, a, 0, TAU); c.fill();
    }
  }
  // 肩と腰の蓮弁
  for (let k = 0; k < 18; k++) {
    const x = k * 28 + 14;
    c.beginPath(); c.moveTo(x - 11, 205); c.quadraticCurveTo(x, 172, x + 11, 205); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x - 11, 30); c.quadraticCurveTo(x, 60, x + 11, 30); c.closePath(); c.fill();
  }
};
// 1 青磁（貫入）
PAINT[1] = function (c, o, rnd) {
  vgrad(c, [[0, '#c4ddc8'], [0.6, '#acccb4'], [1, '#8db299']]); orm(o, 1, 0.12, 0); o.fillRect(0, 0, IW, IH);
  mottle(c, rnd, 40, ['#d4e8d6', '#97bba3'], 20, 60, 0.18);
  c.strokeStyle = 'rgba(70,92,74,0.33)'; c.lineWidth = 0.9;
  for (let i = 0; i < 140; i++) {
    let x = rnd() * IW, y = rnd() * IH, a = rnd() * TAU;
    c.beginPath(); c.moveTo(x, y);
    const n = 2 + (rnd() * 4) | 0;
    for (let k = 0; k < n; k++) { a += (rnd() - 0.5) * 1.6; x += Math.cos(a) * (8 + rnd() * 18); y += Math.sin(a) * (8 + rnd() * 18); c.lineTo(x, y); }
    c.stroke();
  }
};
// 2 瑠璃に金
PAINT[2] = function (c, o, rnd) {
  vgrad(c, [[0, '#24398f'], [1, '#15245e']]); orm(o, 1, 0.18, 0); o.fillRect(0, 0, IW, IH);
  mottle(c, rnd, 50, ['#3550b5', '#0f1a4a'], 15, 45, 0.25);
  const gold = [0, 0.3, 1];
  band(c, o, 5, 10, GOLD, gold); band(c, o, 15, 17, GOLD, gold); band(c, o, 229, 235, GOLD, gold);
  c.strokeStyle = GOLD; c.lineWidth = 3; o.strokeStyle = 'rgb(0,77,255)'; o.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    const x = 84 + k * 168, y = 120;
    for (const ctx of [c, o]) {
      ctx.beginPath(); ctx.moveTo(x, y - 46); ctx.lineTo(x + 34, y); ctx.lineTo(x, y + 46); ctx.lineTo(x - 34, y); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, y - 28); ctx.lineTo(x + 20, y); ctx.lineTo(x, y + 28); ctx.lineTo(x - 20, y); ctx.closePath(); ctx.stroke();
    }
  }
};
// 3 天目
PAINT[3] = function (c, o, rnd) {
  vgrad(c, [[0, '#6e4a2c'], [0.05, '#3b2518'], [0.5, '#1d130d'], [1, '#2b1b12']]); orm(o, 1, 0.09, 0); o.fillRect(0, 0, IW, IH);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * IW, len = 50 + rnd() * 160, w = 1.5 + rnd() * 4;
    wrapped(function (dx) {
      const g = c.createLinearGradient(0, 6, 0, len);
      g.addColorStop(0, 'rgba(190,104,46,0.75)'); g.addColorStop(1, 'rgba(120,60,25,0)');
      c.fillStyle = g; c.fillRect(x + dx, 6, w, len);
    });
  }
};
// 4 織部
PAINT[4] = function (c, o, rnd) {
  vgrad(c, [[0, '#ece1c6'], [1, '#d9c8a2']]); orm(o, 0.85, 0.28, 0); o.fillRect(0, 0, IW, IH);
  c.fillStyle = '#5a3a22';
  for (let k = 0; k < 12; k++) {
    const x = k * 42;
    if (k % 2) { c.fillRect(x + 6, 160, 14, 14); c.fillRect(x + 22, 176, 14, 14); }
    else { c.strokeStyle = '#5a3a22'; c.lineWidth = 3; c.beginPath(); c.arc(x + 21, 175, 11, 0, TAU); c.stroke(); }
  }
  band(c, null, 200, 203, '#5a3a22'); band(c, null, 150, 152, '#5a3a22');
  const g = c.createLinearGradient(0, 0, 0, 150);
  g.addColorStop(0, '#1f4f36'); g.addColorStop(0.6, '#2f7350'); g.addColorStop(1, '#3f8a60');
  c.fillStyle = g; o.fillStyle = 'rgb(255,46,0)';
  for (const ctx of [c, o]) {
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(IW + 10, 0);
    let x = IW + 10;
    const r2 = K.rng(77);
    while (x > -10) {
      const nx = x - 18 - r2() * 20, drip = r2() < 0.25 ? 50 + r2() * 45 : 0;
      ctx.lineTo(x, 78 + r2() * 14);
      if (drip) { ctx.quadraticCurveTo((x + nx) / 2 + 6, 78 + drip * 1.3, (x + nx) / 2, 82 + drip); ctx.quadraticCurveTo((x + nx) / 2 - 6, 78 + drip * 1.3, nx, 80 + r2() * 12); }
      else ctx.lineTo(nx, 80 + r2() * 12);
      x = nx;
    }
    ctx.lineTo(-10, 0); ctx.closePath(); ctx.fill();
  }
};
// 5 赤絵
PAINT[5] = function (c, o, rnd) {
  vgrad(c, [[0, '#f7f3ea'], [1, '#ebe4d6']]); orm(o, 1, 0.2, 0); o.fillRect(0, 0, IW, IH);
  const R = '#b8352a', gold = [0, 0.3, 1];
  band(c, null, 6, 15, R); band(c, null, 226, 236, R);
  band(c, o, 19, 21, GOLD, gold); band(c, o, 220, 222, GOLD, gold);
  for (let k = 0; k < 4; k++) {
    const x = 63 + k * 126, y = 120;
    c.fillStyle = R; c.beginPath(); c.arc(x, y, 30, 0, TAU); c.fill();
    c.fillStyle = '#f7f3ea'; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.fill();
    flower5(c, x, y, 20, R, GOLD);
    orm(o, 0, 0.3, 1); o.beginPath(); o.arc(x, y, 4.5, 0, TAU); o.fill();
    flower5(c, x + 63, y - 34, 10, R, GOLD); flower5(c, x + 63, y + 34, 10, R, GOLD);
  }
};
// 6 素焼（テラコッタ）
PAINT[6] = function (c, o, rnd) {
  vgrad(c, [[0, '#c06d43'], [1, '#a5532e']]); orm(o, 0, 0.86, 0); o.fillRect(0, 0, IW, IH);
  mottle(c, rnd, 60, ['#cf8053', '#93472a'], 10, 40, 0.25);
  for (const y of [32, 37, 204, 209]) { band(c, null, y, y + 2, 'rgba(110,50,25,0.8)'); band(c, null, y + 2, y + 3, 'rgba(240,190,150,0.35)'); }
  c.strokeStyle = '#ead3ad'; c.lineWidth = 5; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(-4, 125);
  for (let x = 0; x <= IW + 30; x += 28) { c.lineTo(x + 14, 98); c.lineTo(x + 28, 138); }
  c.stroke();
  band(c, null, 82, 85, '#ead3ad'); band(c, null, 150, 153, '#ead3ad');
};
// 7 桜色マット＋白い水玉
PAINT[7] = function (c, o, rnd) {
  vgrad(c, [[0, '#efc0c7'], [1, '#d99ea8']]); orm(o, 0.25, 0.5, 0); o.fillRect(0, 0, IW, IH);
  c.fillStyle = '#fbf6f2';
  for (let r = 0; r < 6; r++) for (let k = 0; k < 12; k++) {
    const x = k * 42 + (r % 2) * 21, y = 22 + r * 41;
    c.beginPath(); c.arc(x, y, 7.5, 0, TAU); c.fill();
    if (x < 8) { c.beginPath(); c.arc(x + IW, y, 7.5, 0, TAU); c.fill(); }
  }
};
// 8 ミント＋細縞
PAINT[8] = function (c, o, rnd) {
  vgrad(c, [[0, '#b6ddcf'], [1, '#96c6b5']]); orm(o, 0.2, 0.55, 0); o.fillRect(0, 0, IW, IH);
  c.fillStyle = 'rgba(250,250,246,0.92)';
  for (let x = 0; x < IW; x += 18) c.fillRect(x, 0, 3, IH);
};
// 9 黄釉＋青海波
PAINT[9] = function (c, o, rnd) {
  vgrad(c, [[0, '#e6b23a'], [1, '#c48a1c']]); orm(o, 1, 0.16, 0); o.fillRect(0, 0, IW, IH);
  c.strokeStyle = '#fbf3df'; c.lineWidth = 2.4;
  for (let r = 0; r < 4; r++) for (let k = -1; k < 15; k++) {
    const x = k * 36 + (r % 2) * 18, y = 140 + r * 18;
    for (let q = 0; q < 3; q++) { c.beginPath(); c.arc(x, y, 17 - q * 5.5, Math.PI, TAU); c.stroke(); }
  }
  band(c, null, 118, 121, '#fbf3df');
};
// 10 藍の縞
PAINT[10] = function (c, o, rnd) {
  vgrad(c, [[0, '#f8f7f3'], [1, '#ecebe5']]); orm(o, 1, 0.2, 0); o.fillRect(0, 0, IW, IH);
  c.fillStyle = '#23386f';
  const pat = [12, 5, 5, 3];
  let x = 0;
  while (x < IW) { c.fillRect(x, 0, pat[0], IH); c.fillRect(x + 18, 0, pat[1], IH); c.fillRect(x + 27, 0, pat[2], IH); x += 63; }
};
// 11 黒釉に桜と金
PAINT[11] = function (c, o, rnd) {
  vgrad(c, [[0, '#1d1c20'], [1, '#0e0e10']]); orm(o, 1, 0.07, 0); o.fillRect(0, 0, IW, IH);
  band(c, o, 0, 8, GOLD, [0, 0.3, 1]); band(c, o, 236, 248, GOLD, [0, 0.35, 1]);
  const spots = [[40, 90], [120, 140], [200, 70], [270, 160], [350, 100], [430, 150], [470, 60], [160, 200]];
  for (const s of spots) {
    flower5(c, s[0], s[1], 17, '#f3abbb', GOLD);
    orm(o, 0, 0.3, 1); o.beginPath(); o.arc(s[0], s[1], 4, 0, TAU); o.fill();
  }
  c.fillStyle = '#f3abbb';
  for (let i = 0; i < 10; i++) { const x = rnd() * IW, y = 30 + rnd() * 190; c.beginPath(); c.ellipse(x, y, 5, 3, rnd() * 3, 0, TAU); c.fill(); }
};
// 12 灰釉
PAINT[12] = function (c, o, rnd) {
  vgrad(c, [[0, '#c3b9a2'], [1, '#a99d84']]); orm(o, 0.9, 0.3, 0); o.fillRect(0, 0, IW, IH);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * IW, len = 40 + rnd() * 120, w = 4 + rnd() * 10;
    wrapped(function (dx) {
      const g = c.createLinearGradient(0, 0, 0, len);
      g.addColorStop(0, 'rgba(120,140,70,0.85)'); g.addColorStop(1, 'rgba(120,140,70,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x + dx, 0); c.lineTo(x + dx + w, 0); c.lineTo(x + dx + w * 0.55, len); c.lineTo(x + dx + w * 0.45, len); c.closePath(); c.fill();
    });
  }
  band(c, null, 0, 26, 'rgba(118,136,66,0.9)');
};
// 13 白磁に金格子
PAINT[13] = function (c, o, rnd) {
  vgrad(c, [[0, '#f8f6f1'], [1, '#ebe8e0']]); orm(o, 1, 0.16, 0); o.fillRect(0, 0, IW, IH);
  const gold = [0, 0.28, 1];
  band(c, o, 4, 12, GOLD, gold); band(c, o, 230, 238, GOLD, gold);
  c.save(); o.save();
  c.beginPath(); c.rect(0, 40, IW, 168); c.clip(); o.beginPath(); o.rect(0, 40, IW, 168); o.clip();
  c.strokeStyle = GOLD; c.lineWidth = 2.2; o.strokeStyle = 'rgb(0,72,255)'; o.lineWidth = 2.2;
  for (const ctx of [c, o]) for (let x = -IH; x < IW + IH; x += 36) {
    ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x + 168, 208); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 168, 40); ctx.lineTo(x, 208); ctx.stroke();
  }
  c.restore(); o.restore();
};
// 14 辰砂
PAINT[14] = function (c, o, rnd) {
  vgrad(c, [[0, '#efe3da'], [0.07, '#d9a39a'], [0.16, '#c32a2c'], [0.7, '#9c1619'], [1, '#6c0d10']]); orm(o, 1, 0.1, 0); o.fillRect(0, 0, IW, IH);
  mottle(c, rnd, 40, ['#d63b38', '#5c0a0c'], 15, 50, 0.22);
};
// 15 素地（左＝磁器、右＝陶器）
PAINT[15] = function (c, o, rnd) {
  let g = c.createLinearGradient(0, 0, 0, IH);
  g.addColorStop(0, '#f1ede4'); g.addColorStop(0.5, '#cfc8bb'); g.addColorStop(1, '#6f6a62');
  c.fillStyle = g; c.fillRect(0, 0, IW / 2, IH);
  g = c.createLinearGradient(0, 0, 0, IH);
  g.addColorStop(0, '#d9a27a'); g.addColorStop(0.5, '#a7643e'); g.addColorStop(1, '#4b2a18');
  c.fillStyle = g; c.fillRect(IW / 2, 0, IW / 2, IH);
  orm(o, 0, 0.93, 0); o.fillRect(0, 0, IW, IH);
};

K.PATTERN_BODY = ['p', 'p', 'p', 't', 't', 'p', 't', 'p', 'p', 't', 'p', 't', 't', 'p', 'p'];

K.buildAtlas = function () {
  const A = cv(AW, AH), O = cv(AW, AH);
  const a = A.getContext('2d'), o = O.getContext('2d');
  for (let i = 0; i < 16; i++) {
    const c = cv(IW, IH), oc = cv(IW, IH);
    PAINT[i](c.getContext('2d'), oc.getContext('2d'), K.rng(1000 + i * 31));
    const col = i % 4, row = (i / 4) | 0, x0 = col * CW, y0 = row * CH;
    for (const pair of [[a, c], [o, oc]]) {
      const ctx = pair[0], src = pair[1];
      ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, CW, CH); ctx.clip();
      for (const dx of [-IW, 0, IW]) {
        ctx.drawImage(src, x0 + PAD + dx, y0 + PAD);
        ctx.drawImage(src, 0, 0, IW, 1, x0 + PAD + dx, y0, IW, PAD);
        ctx.drawImage(src, 0, IH - 1, IW, 1, x0 + PAD + dx, y0 + PAD + IH, IW, PAD);
      }
      ctx.restore();
    }
  }
  return { color: A, orm: O };
};

K.crackCanvas = function () {
  const c = cv(512, 256), x = c.getContext('2d'), rnd = K.rng(4242);
  x.lineCap = 'round'; x.lineJoin = 'round';
  for (let s = 0; s < 7; s++) {
    const sx = rnd() * 512, sy = 30 + rnd() * 196;
    const nb = 3 + (rnd() * 3) | 0;
    for (let b = 0; b < nb; b++) {
      let px = sx, py = sy, a = rnd() * TAU, w = 2.6;
      const pts = [[px, py]];
      const n = 5 + (rnd() * 6) | 0;
      for (let k = 0; k < n; k++) { a += (rnd() - 0.5) * 1.1; const l = 10 + rnd() * 18; px += Math.cos(a) * l; py += Math.sin(a) * l; pts.push([px, py]); }
      for (let k = 1; k < pts.length; k++) {
        const ww = w * (1 - k / pts.length) + 0.7;
        for (const dx of [-512, 0, 512]) {
          x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = ww * 0.6;
          x.beginPath(); x.moveTo(pts[k - 1][0] + dx + 1, pts[k - 1][1] + 1); x.lineTo(pts[k][0] + dx + 1, pts[k][1] + 1); x.stroke();
          x.strokeStyle = 'rgba(38,24,16,0.92)'; x.lineWidth = ww;
          x.beginPath(); x.moveTo(pts[k - 1][0] + dx, pts[k - 1][1]); x.lineTo(pts[k][0] + dx, pts[k][1]); x.stroke();
        }
      }
    }
  }
  return c;
};

// ------------------------------------------------------------ 器の形（外側の輪郭：高台→口）
// cls: s=小 m=中 b=大 p=皿
K.WARE = {
  bud:     { cls: 's', ctrl: [[.032, 0], [.050, .025], [.060, .065], [.050, .115], [.020, .165], [.015, .200], [.021, .220]] },
  cup:     { cls: 's', ctrl: [[.030, 0], [.035, .008], [.041, .035], [.045, .075], [.048, .110]] },
  gourd:   { cls: 's', ctrl: [[.034, 0], [.055, .020], [.064, .055], [.055, .095], [.032, .125], [.041, .155], [.042, .180], [.030, .208], [.017, .228], [.019, .240]] },
  tokkuri: { cls: 's', ctrl: [[.036, 0], [.058, .030], [.070, .090], [.064, .150], [.036, .200], [.019, .235], [.024, .260]] },
  bowl:    { cls: 's', ctrl: [[.045, 0], [.052, .012], [.086, .050], [.114, .100], [.124, .130]] },
  amph:    { cls: 'm', ctrl: [[.050, 0], [.076, .040], [.110, .120], [.116, .180], [.086, .250], [.046, .300], [.040, .350], [.056, .380]] },
  vase:    { cls: 'm', ctrl: [[.046, 0], [.062, .030], [.072, .120], [.057, .220], [.052, .280], [.074, .340]] },
  tsubo:   { cls: 'b', ctrl: [[.100, 0], [.150, .040], [.210, .150], [.225, .270], [.200, .380], [.140, .450], [.108, .490], [.114, .520], [.130, .540]] },
  jar:     { cls: 'b', ctrl: [[.090, 0], [.140, .050], [.190, .180], [.200, .320], [.170, .450], [.120, .530], [.090, .580], [.100, .600], [.116, .620]] },
  wide:    { cls: 'b', ctrl: [[.100, 0], [.170, .040], [.220, .130], [.215, .210], [.160, .280], [.120, .310], [.125, .330], [.136, .340]] },
  plate:   { cls: 'p', ctrl: [[.058, 0], [.066, .006], [.120, .013], [.152, .024], [.160, .031]] }
};
K.CLASS = {
  s: { crack: 1.0, shatter: 2.0, shards: 14, mass: 0.3, t: 0.0045, vFoot: 0.14, segs: 40 },
  m: { crack: 1.4, shatter: 2.8, shards: 20, mass: 1.0, t: 0.006, vFoot: 0.12, segs: 44 },
  b: { crack: 2.0, shatter: 4.0, shards: 30, mass: 4.0, t: 0.010, vFoot: 0.10, segs: 56 },
  p: { crack: 0.9, shatter: 1.8, shards: 12, mass: 0.4, t: 0.0055, vFoot: 0.30, segs: 48 }
};

function catmull(ctrl, n) {
  const out = [];
  const P = ctrl.slice();
  const ext0 = [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]];
  const extN = [2 * P[P.length - 1][0] - P[P.length - 2][0], 2 * P[P.length - 1][1] - P[P.length - 2][1]];
  const Q = [ext0].concat(P, [extN]);
  const segs = P.length - 1;
  for (let i = 0; i <= n; i++) {
    const t = i / n * segs, k = Math.min(segs - 1, Math.floor(t)), f = t - k;
    const p0 = Q[k], p1 = Q[k + 1], p2 = Q[k + 2], p3 = Q[k + 3];
    const f2 = f * f, f3 = f2 * f;
    const h = function (a, b, c, d) { return 0.5 * ((2 * b) + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3); };
    out.push([Math.max(0.004, h(p0[0], p1[0], p2[0], p3[0])), h(p0[1], p1[1], p2[1], p3[1])]);
  }
  return out;
}

// 輪郭を作る：rは半径, yは高さ, vは弧長の割合, (nr,ny)は外向き法線
K.makeProfile = function (type, scale, rnd) {
  const w = K.WARE[type], cls = K.CLASS[w.cls];
  const ctrl = w.ctrl.map(function (p, i) {
    const j = i === 0 ? 1 : 1 + (rnd() - 0.5) * 0.08;
    return [p[0] * scale * j, p[1] * scale * (1 + (i ? (rnd() - 0.5) * 0.03 : 0))];
  });
  const pts = catmull(ctrl, 30);
  const n = pts.length;
  const prof = { r: new Float32Array(n), y: new Float32Array(n), v: new Float32Array(n), nr: new Float32Array(n), ny: new Float32Array(n), n: n };
  let s = 0;
  for (let i = 0; i < n; i++) {
    if (i) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    prof.r[i] = pts[i][0]; prof.y[i] = pts[i][1]; prof.v[i] = s;
  }
  for (let i = 0; i < n; i++) {
    prof.v[i] /= s;
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let tr = b[0] - a[0], ty = b[1] - a[1];
    const l = Math.hypot(tr, ty) || 1; tr /= l; ty /= l;
    prof.nr[i] = ty; prof.ny[i] = -tr;
  }
  prof.H = pts[n - 1][1];
  let R = 0; for (let i = 0; i < n; i++) R = Math.max(R, prof.r[i]);
  prof.R = R; prof.footR = pts[0][0]; prof.len = s;
  prof.t = cls.t * (0.8 + 0.4 * scale);
  return prof;
};
K.evalProfile = function (prof, v, o) {
  v = v < 0 ? 0 : v > 1 ? 1 : v;
  let lo = 0, hi = prof.n - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (prof.v[m] <= v) lo = m; else hi = m; }
  const f = (v - prof.v[lo]) / Math.max(1e-6, prof.v[hi] - prof.v[lo]);
  o.r = prof.r[lo] + (prof.r[hi] - prof.r[lo]) * f;
  o.y = prof.y[lo] + (prof.y[hi] - prof.y[lo]) * f;
  let nr = prof.nr[lo] + (prof.nr[hi] - prof.nr[lo]) * f, ny = prof.ny[lo] + (prof.ny[hi] - prof.ny[lo]) * f;
  const l = Math.hypot(nr, ny) || 1; o.nr = nr / l; o.ny = ny / l;
  return o;
};

// ------------------------------------------------------------ ジオメトリの組み立て
function Builder() { this.p = []; this.n = []; this.uv = []; this.idx = []; this.vc = 0; }
Builder.prototype.v = function (x, y, z, nx, ny, nz, u, w) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.uv.push(u, w); return this.vc++; };
Builder.prototype.tri = function (a, b, c) { this.idx.push(a, b, c); };
// 面の向きを頂点法線に合わせて三角形を追加
Builder.prototype.triAuto = function (a, b, c) {
  const P = this.p, N = this.n;
  const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2];
  const ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az;
  const vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az;
  const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
  const nx = N[a * 3] + N[b * 3] + N[c * 3], ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], nz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2];
  if (cx * nx + cy * ny + cz * nz < 0) this.idx.push(a, c, b); else this.idx.push(a, b, c);
};
Builder.prototype.geometry = function () {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
  g.setIndex(this.vc > 65535 ? new THREE.Uint32BufferAttribute(this.idx, 1) : new THREE.Uint16BufferAttribute(this.idx, 1));
  g.computeBoundingSphere();
  return g;
};

// rows: [{r,y,nr,ny,uvv}]  ─ 回転体の帯
function strip(B, rows, segs, uvFn) {
  const base = B.vc, uv = [0, 0];
  for (let k = 0; k < rows.length; k++) {
    const row = rows[k];
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, th = u * TAU, c = Math.cos(th), s = Math.sin(th);
      uvFn(u, row, uv);
      B.v(row.r * c, row.y, row.r * s, row.nr * c, row.ny, row.nr * s, uv[0], uv[1]);
    }
  }
  const W = segs + 1;
  for (let k = 0; k < rows.length - 1; k++) for (let i = 0; i < segs; i++) {
    const a = base + k * W + i, b = a + 1, c = a + W, d = c + 1;
    B.triAuto(a, c, b); B.triAuto(b, c, d);
  }
}

function profRows(prof, v0, v1, n, inset) {
  const rows = [], o = {};
  for (let k = 0; k <= n; k++) {
    const v = v0 + (v1 - v0) * k / n;
    K.evalProfile(prof, v, o);
    if (inset) rows.push({ r: Math.max(0.001, o.r - o.nr * inset), y: o.y - o.ny * inset, nr: -o.nr, ny: -o.ny, v: v });
    else rows.push({ r: o.r, y: o.y, nr: o.nr, ny: o.ny, v: v });
  }
  return rows;
}

// 器の見た目（内外の模様割り当て）
K.uvFns = function (pattern, body, isPlate) {
  if (isPlate) return { body: body,
    outer: function (u, row, out) { return K.clayUV(body, u * 0.5, 0.93, out); },
    inner: function (u, row, out) { return K.cellUV(pattern, u, row.v, out); },
    edge: function (out) { return K.clayUV(body, 0.5, 0.97, out); }
  };
  return { body: body,
    outer: function (u, row, out) { return K.cellUV(pattern, u, row.v, out); },
    inner: function (u, row, out) { return K.clayUV(body, u * 0.5, 0.18 + 0.7 * row.v, out); },
    edge: function (out) { return K.clayUV(body, 0.5, 0.97, out); }
  };
};

// 割れる前の器
K.wareGeometry = function (prof, segs, fns) {
  const B = new Builder(), t = prof.t, fr = prof.footR;
  const foot = function (u, row, out) { return K.clayUV(fns.body || 'p', u * 0.5, 0.62, out); };
  // 底（高台の内側）
  strip(B, [{ r: 0.001, y: 0.006, nr: 0, ny: -1, v: 0 }, { r: fr * 0.8, y: 0.006, nr: 0, ny: -1, v: 0 }], segs, foot);
  strip(B, [{ r: fr * 0.8, y: 0.006, nr: -0.7, ny: -0.7, v: 0 }, { r: fr * 0.86, y: 0, nr: -0.7, ny: -0.7, v: 0 }], segs, foot);
  strip(B, [{ r: fr * 0.86, y: 0, nr: 0, ny: -1, v: 0 }, { r: fr, y: 0, nr: 0, ny: -1, v: 0 }], segs, foot);
  // 外側
  strip(B, profRows(prof, 0, 1, prof.n * 2), segs, fns.outer);
  // 口縁
  const top = profRows(prof, 1, 1, 1)[0];
  const inTop = profRows(prof, 1, 1, 1, t)[0];
  strip(B, [{ r: top.r, y: top.y, nr: 0, ny: 1, v: 1 }, { r: inTop.r, y: inTop.y, nr: 0, ny: 1, v: 1 }], segs, function (u, row, out) { return fns.inner(u, { v: 1 }, out); });
  // 内側（口から内底へ）
  const inner = profRows(prof, 1, 0.04, prof.n * 2, t);
  const last = inner[inner.length - 1];
  inner.push({ r: 0.001, y: last.y, nr: 0, ny: 1, v: 0 });
  strip(B, inner, segs, fns.inner);
  return B.geometry();
};

// ひびの重ね膜
K.crackGeometry = function (prof, segs, vFoot, off, inner) {
  const B = new Builder();
  const d = inner ? -(prof.t + 0.0016) : 0.0016, sg = inner ? -1 : 1;
  const rows = profRows(prof, vFoot, 1, prof.n * 2).map(function (r) { return { r: Math.max(0.001, r.r + r.nr * d), y: r.y + r.ny * d, nr: r.nr * sg, ny: r.ny * sg, v: r.v }; });
  strip(B, rows, segs, function (u, row, out) { out[0] = u * 2 + off; out[1] = row.v * (prof.len / 0.25) + off; return out; });
  return B.geometry();
};

// 高台（残骸）：底から vFoot まで
K.remnantGeometry = function (prof, segs, vFoot, fns) {
  const B = new Builder(), t = prof.t, fr = prof.footR;
  const foot = function (u, row, out) { return K.clayUV(fns.body || 'p', u * 0.5, 0.62, out); };
  strip(B, [{ r: 0.001, y: 0.006, nr: 0, ny: -1, v: 0 }, { r: fr * 0.8, y: 0.006, nr: 0, ny: -1, v: 0 }], segs, foot);
  strip(B, [{ r: fr * 0.8, y: 0.006, nr: -0.7, ny: -0.7, v: 0 }, { r: fr * 0.86, y: 0, nr: -0.7, ny: -0.7, v: 0 }], segs, foot);
  strip(B, [{ r: fr * 0.86, y: 0, nr: 0, ny: -1, v: 0 }, { r: fr, y: 0, nr: 0, ny: -1, v: 0 }], segs, foot);
  strip(B, profRows(prof, 0, vFoot, 6), segs, fns.outer);
  const top = profRows(prof, vFoot, vFoot, 1)[0], inTop = profRows(prof, vFoot, vFoot, 1, t)[0];
  strip(B, [{ r: top.r, y: top.y, nr: 0, ny: 1, v: vFoot }, { r: inTop.r, y: inTop.y, nr: 0, ny: 1, v: vFoot }], segs, function (u, row, out) { return fns.edge(out); });
  const inner = profRows(prof, vFoot, 0.04, 5, t);
  const last = inner[inner.length - 1];
  inner.push({ r: 0.001, y: last.y, nr: 0, ny: 1, v: 0 });
  strip(B, inner, segs, fns.inner);
  return B.geometry();
};

// ------------------------------------------------------------ 割れ片
// 戻り値: [{geom, c:[x,y,z] (器ローカルの重心), n:[x,y,z] (外向き法線), area}]
K.makeShards = function (prof, count, vFoot, fns, rnd) {
  const H = prof.H, circ = TAU * prof.R;
  const arcH = prof.len * (1 - vFoot);
  // 縦横の割り数
  let nU = Math.max(3, Math.round(Math.sqrt(count / 1.4 * circ / Math.max(0.02, arcH))));
  let nV = Math.max(2, Math.round(count / 1.4 / nU));
  const nodes = [];
  for (let i = 0; i <= nV; i++) {
    const row = [], shift = rnd() * 0.5 / nU;
    for (let j = 0; j <= nU; j++) {
      let u = j / nU, v = vFoot + (1 - vFoot) * i / nV;
      if (j > 0 && j < nU) u += ((rnd() - 0.5) * 0.55 + (i % 2 ? shift : 0)) / nU;
      if (i > 0 && i < nV) v += (rnd() - 0.5) * 0.6 * (1 - vFoot) / nV;
      row.push([u, v]);
    }
    nodes.push(row);
  }
  const polys = [];
  for (let i = 0; i < nV; i++) for (let j = 0; j < nU; j++) {
    const A = nodes[i][j], Bn = nodes[i][j + 1], C = nodes[i + 1][j + 1], D = nodes[i + 1][j];
    const r = rnd();
    if (r < 0.32) polys.push([A, Bn, C, D]);
    else if (r < 0.66) { polys.push([A, Bn, C]); polys.push([A, C, D]); }
    else { polys.push([A, Bn, D]); polys.push([Bn, C, D]); }
  }
  const out = [], o = {}, uvt = [0, 0], t = prof.t;
  for (const poly of polys) {
    // 辺を割ってギザギザに
    const bnd = [];
    for (let k = 0; k < poly.length; k++) {
      const p = poly[k], q = poly[(k + 1) % poly.length];
      const seamEdge = (p[0] === 0 && q[0] === 0) || (p[0] === 1 && q[0] === 1);
      const sub = 3;
      for (let s = 0; s < sub; s++) {
        const f = s / sub;
        let u = p[0] + (q[0] - p[0]) * f, v = p[1] + (q[1] - p[1]) * f;
        if (s > 0 && !seamEdge) {
          const du = q[0] - p[0], dv = q[1] - p[1];
          const j = (rnd() - 0.5) * 0.18;
          u += -dv * j; v += du * j;
        }
        u = Math.min(1, Math.max(0, u)); v = Math.min(1, Math.max(vFoot, v));
        bnd.push([u, v]);
      }
    }
    let cu = 0, cvv = 0;
    for (const b of bnd) { cu += b[0]; cvv += b[1]; }
    cu /= bnd.length; cvv /= bnd.length;
    const pts = [[cu, cvv]].concat(bnd);
    // 3D化
    const P = [], N = [];
    for (const pp of pts) {
      K.evalProfile(prof, pp[1], o);
      const th = pp[0] * TAU, c = Math.cos(th), s = Math.sin(th);
      P.push([o.r * c, o.y, o.r * s]); N.push([o.nr * c, o.ny, o.nr * s]);
    }
    const cx = P[0][0] - N[0][0] * t * 0.5, cy = P[0][1] - N[0][1] * t * 0.5, cz = P[0][2] - N[0][2] * t * 0.5;
    const B = new Builder(), m = bnd.length;
    const outer = [], inner = [];
    for (let k = 0; k <= m; k++) {
      const row = { v: pts[k][1] };
      fns.outer(pts[k][0], row, uvt);
      outer.push(B.v(P[k][0] - cx, P[k][1] - cy, P[k][2] - cz, N[k][0], N[k][1], N[k][2], uvt[0], uvt[1]));
    }
    for (let k = 0; k <= m; k++) {
      const row = { v: pts[k][1] };
      fns.inner(pts[k][0], row, uvt);
      inner.push(B.v(P[k][0] - N[k][0] * t - cx, P[k][1] - N[k][1] * t - cy, P[k][2] - N[k][2] * t - cz, -N[k][0], -N[k][1], -N[k][2], uvt[0], uvt[1]));
    }
    for (let k = 1; k <= m; k++) {
      const k2 = k === m ? 1 : k + 1;
      B.triAuto(outer[0], outer[k], outer[k2]);
      B.triAuto(inner[0], inner[k2], inner[k]);
    }
    fns.edge(uvt);
    for (let k = 1; k <= m; k++) {
      const k2 = k === m ? 1 : k + 1;
      const a = P[k], b = P[k2];
      // 側面の法線＝辺の外向き
      const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2];
      const nx0 = (N[k][0] + N[k2][0]) * 0.5, ny0 = (N[k][1] + N[k2][1]) * 0.5, nz0 = (N[k][2] + N[k2][2]) * 0.5;
      let sx = ey * nz0 - ez * ny0, sy = ez * nx0 - ex * nz0, sz = ex * ny0 - ey * nx0;
      const mx = (a[0] + b[0]) * 0.5 - P[0][0], my = (a[1] + b[1]) * 0.5 - P[0][1], mz = (a[2] + b[2]) * 0.5 - P[0][2];
      if (sx * mx + sy * my + sz * mz < 0) { sx = -sx; sy = -sy; sz = -sz; }
      const sl = Math.hypot(sx, sy, sz) || 1; sx /= sl; sy /= sl; sz /= sl;
      const i0 = B.v(a[0] - cx, a[1] - cy, a[2] - cz, sx, sy, sz, uvt[0], uvt[1]);
      const i1 = B.v(b[0] - cx, b[1] - cy, b[2] - cz, sx, sy, sz, uvt[0], uvt[1]);
      const i2 = B.v(b[0] - N[k2][0] * t - cx, b[1] - N[k2][1] * t - cy, b[2] - N[k2][2] * t - cz, sx, sy, sz, uvt[0], uvt[1] - 0.004);
      const i3 = B.v(a[0] - N[k][0] * t - cx, a[1] - N[k][1] * t - cy, a[2] - N[k][2] * t - cz, sx, sy, sz, uvt[0], uvt[1] - 0.004);
      B.triAuto(i0, i1, i2); B.triAuto(i0, i2, i3);
    }
    // 面積の目安
    let area = 0;
    for (let k = 1; k <= m; k++) {
      const a = P[k], b = P[k === m ? 1 : k + 1], c0 = P[0];
      const ux = a[0] - c0[0], uy = a[1] - c0[1], uz = a[2] - c0[2], vx = b[0] - c0[0], vy = b[1] - c0[1], vz = b[2] - c0[2];
      area += 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
    }
    out.push({ geom: B.geometry(), c: [cx, cy, cz], n: N[0].slice(), area: area, size: Math.sqrt(area) });
  }
  return out;
};

// ------------------------------------------------------------ 木目・床・壁・砕片の山
K.woodCanvas = function (w, h, base, dark, seed) {
  const c = cv(w, h), x = c.getContext('2d'), rnd = K.rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) {
    const y0 = rnd() * h, amp = 2 + rnd() * 6, fr = 0.002 + rnd() * 0.01, ph = rnd() * 6;
    x.strokeStyle = dark; x.globalAlpha = 0.05 + rnd() * 0.18; x.lineWidth = 0.6 + rnd() * 2.2;
    x.beginPath();
    for (let px = 0; px <= w; px += 8) { const py = y0 + Math.sin(px * fr + ph) * amp + Math.sin(px * fr * 3.1 + ph * 2) * amp * 0.3; px ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
  }
  x.globalAlpha = 1;
  return c;
};
K.floorCanvas = function () {
  const S = 1024, c = cv(S, S), x = c.getContext('2d'), rnd = K.rng(9);
  const tones = ['#8a5a36', '#956240', '#7d4f2f', '#9b6a45', '#83552f', '#8f5d39'];
  const ph = S / 8;
  for (let r = 0; r < 8; r++) {
    let px = -rnd() * 400;
    while (px < S) {
      const len = 300 + rnd() * 500;
      const wc = K.woodCanvas(256, 32, tones[(rnd() * tones.length) | 0], '#3e2414', (rnd() * 1e6) | 0);
      x.drawImage(wc, px, r * ph, len, ph);
      x.fillStyle = 'rgba(30,16,8,0.55)'; x.fillRect(px, r * ph, 2, ph);
      px += len;
    }
    x.fillStyle = 'rgba(30,16,8,0.6)'; x.fillRect(0, r * ph, S, 2);
  }
  return c;
};
K.plasterCanvas = function (col) {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), rnd = K.rng(5);
  x.fillStyle = col; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 900; i++) {
    const px = rnd() * S, py = rnd() * S, r = 6 + rnd() * 30;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    const l = rnd() < 0.5 ? '255,255,255' : '120,100,80';
    g.addColorStop(0, 'rgba(' + l + ',0.035)'); g.addColorStop(1, 'rgba(' + l + ',0)');
    x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
  }
  return c;
};
K.rubbleCanvas = function () {
  const S = 512, c = cv(S, S), x = c.getContext('2d'), rnd = K.rng(31);
  x.fillStyle = '#7d6e5d'; x.fillRect(0, 0, S, S);
  const cols = ['#f3f0e8', '#e9e4d8', '#e2dccf', '#223f8f', '#a9c9b1', '#1c2f7c', '#2b1b12', '#2f6e4b', '#e6d9bb', '#b8352a', '#b5623a', '#e8b4bd', '#a6d3c4', '#d8a128', '#141416', '#c32a2c', '#f6f4ef', '#cdbfa9', '#d9a27a'];
  const shard = function (px, py, r, a0, col, nv, jit) {
    for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
      if (px + dx < -20 || px + dx > S + 20 || py + dy < -20 || py + dy > S + 20) continue;
      const pts = [];
      for (let k = 0; k < nv; k++) { const a = a0 + k / nv * TAU + jit[k]; pts.push([px + dx + Math.cos(a) * r * jit[k + 5], py + dy + Math.sin(a) * r * 0.75 * jit[k + 5]]); }
      x.fillStyle = 'rgba(40,28,18,0.45)'; x.beginPath();
      pts.forEach(function (p, k) { k ? x.lineTo(p[0] + 1.6, p[1] + 2.2) : x.moveTo(p[0] + 1.6, p[1] + 2.2); }); x.closePath(); x.fill();
      x.fillStyle = col; x.globalAlpha = 0.82; x.beginPath();
      pts.forEach(function (p, k) { k ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); }); x.closePath(); x.fill(); x.globalAlpha = 1;
      x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 0.9; x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); x.lineTo(pts[1][0], pts[1][1]); x.stroke();
    }
  };
  for (let i = 0; i < 2600; i++) {
    const px = rnd() * S, py = rnd() * S, r = 2.5 + rnd() * rnd() * 14, a0 = rnd() * TAU;
    const nv = 3 + (rnd() * 2) | 0, jit = [];
    for (let k = 0; k < 10; k++) jit.push(k < 5 ? (rnd() - 0.5) * 0.7 : 0.6 + rnd() * 0.5);
    shard(px, py, r, a0, cols[(rnd() * cols.length) | 0], nv, jit);
  }
  return c;
};
})();
