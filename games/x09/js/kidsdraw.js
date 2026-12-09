'use strict';
// ---------- 子どもの見た目 ----------
const KID_DEFS = [
  { hair: 'pigtails', hairC: '#3b2417', tie: '#f06292', skin: '#f6d6bf', shirt: '#f5a8ba', pat: 'dots', patC: '#fff4f6', pants: '#ea8ea4', sock: '#ffffff', leg: 'v', voice: 560 },
  { hair: 'short', hairC: '#1f1915', tie: '#000000', skin: '#f0c9a9', shirt: '#7fb4e4', pat: 'stripes', patC: '#e6f1fd', pants: '#4e6f9b', sock: '#e2ebf6', leg: 'cross', voice: 470 },
  { hair: 'bob', hairC: '#2b1c14', tie: '#000000', skin: '#f8dcc7', shirt: '#f5d36c', pat: 'none', patC: '#ffffff', pants: '#d4a24a', sock: '#ffffff', leg: 'v', voice: 610 },
  { hair: 'spiky', hairC: '#5b3a22', tie: '#000000', skin: '#e9ba97', shirt: '#8dce8b', pat: 'stripes', patC: '#dcf3d9', pants: '#4f8a5b', sock: '#eef2ee', leg: 'cross', voice: 450 },
  { hair: 'ponytail', hairC: '#4b2c1a', tie: '#ffb74d', skin: '#f3cfb2', shirt: '#f6a86b', pat: 'dots', patC: '#fde6d0', pants: '#c86f3b', sock: '#ffffff', leg: 'cross', voice: 585 },
  { hair: 'curly', hairC: '#2a1a11', tie: '#000000', skin: '#c78f68', shirt: '#b8a3e2', pat: 'none', patC: '#efe8ff', pants: '#7b67ae', sock: '#f2eeff', leg: 'cross', voice: 500 },
  { hair: 'long', hairC: '#1d1612', tie: '#ff7d93', skin: '#f5d4b9', shirt: '#86d5c5', pat: 'dots', patC: '#e9fbf7', pants: '#4daf9f', sock: '#ffffff', leg: 'v', voice: 630 },
];
const HS = 0.94; // 頭の縮尺
const KS = 1.15; // 子どもの大きさ

function newPose() {
  return {
    s: 1, lift: 0, stand: 0, hop: 0, bodyRot: 0, stretch: 0, compress: 0,
    headTilt: 0, yaw: 0, pitch: 0, eyeOpen: 1, blink: 0, squeeze: 0, happy: 0,
    mouth: 0, mouthO: 0, smile: 0.4, lookX: 0, lookY: 0, tear: 0, blush: 0, browUp: 0,
    handL: [-14, -14], handR: [14, -14], walk: 0, walkPh: 0, dangle: 0, kick: 0,
    heldDraw: null, lying: false, headRoll: 0, breath: 0, armPose: 'banzai',
  };
}

function hairGrad(c, d) {
  const g = c.createLinearGradient(-30, -44, 26, 30);
  g.addColorStop(0, shade(d.hairC, 0.28)); g.addColorStop(0.45, d.hairC); g.addColorStop(1, shade(d.hairC, -0.35));
  return g;
}
function hairSheen(c, r, a0, a1) {
  c.save(); c.clip();
  c.strokeStyle = 'rgba(255,255,255,0.17)'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.arc(0, -4, r, a0, a1); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 10;
  c.beginPath(); c.arc(0, -4, r - 4, a0, a1); c.stroke();
  c.restore();
}

function drawHair(c, d, P, layer) {
  c.save();
  if (layer === 'front') c.translate(P.yaw * 2.8, P.pitch * 1.2);
  const hg = hairGrad(c, d);
  c.fillStyle = hg;
  const H = d.hair;
  if (layer === 'back') {
    if (H === 'long') {
      c.beginPath();
      if (P.lying) {
        c.moveTo(-34, 16);
        c.bezierCurveTo(-58, 0, -54, -46, -20, -54);
        c.quadraticCurveTo(0, -60, 20, -54);
        c.bezierCurveTo(54, -46, 58, 0, 34, 16);
        c.quadraticCurveTo(0, 30, -34, 16);
      } else {
        c.moveTo(-34, 0);
        c.bezierCurveTo(-40, -38, -22, -45, 0, -45);
        c.bezierCurveTo(22, -45, 40, -38, 34, 0);
        c.bezierCurveTo(40, 30, 45, 70, 41, 94);
        c.quadraticCurveTo(20, 100, 0, 96);
        c.quadraticCurveTo(-20, 100, -41, 94);
        c.bezierCurveTo(-45, 70, -40, 30, -34, 0);
      }
      c.closePath(); c.fill();
      c.save(); c.clip();
      c.strokeStyle = 'rgba(0,0,0,0.12)'; c.lineWidth = 1.2;
      for (let x = -36; x <= 36; x += 7) { c.beginPath(); c.moveTo(x * 0.6, -30); c.quadraticCurveTo(x, 20, x * 1.05, 96); c.stroke(); }
      c.restore();
    } else if (H === 'bob') {
      c.beginPath();
      c.moveTo(-39, 27);
      c.bezierCurveTo(-47, -8, -38, -45, 0, -45);
      c.bezierCurveTo(38, -45, 47, -8, 39, 27);
      c.closePath(); c.fill();
    } else if (H === 'pigtails') {
      c.beginPath(); c.ellipse(0, -6, 35.5, 34, 0, 0, TAU); c.fill();
      for (const sd of [-1, 1]) {
        const sw = P.lying ? 1.25 : 1;
        c.beginPath();
        c.moveTo(sd * 28, -4);
        c.bezierCurveTo(sd * 52 * sw, -12, sd * 60 * sw, 16, sd * 50 * sw, 36);
        c.bezierCurveTo(sd * 46 * sw, 26, sd * 40, 12, sd * 30, 10);
        c.closePath(); c.fill();
        c.save(); c.clip();
        c.strokeStyle = 'rgba(255,255,255,0.12)'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(sd * 34, -4); c.quadraticCurveTo(sd * 52, 2, sd * 50, 28); c.stroke();
        c.restore();
      }
    } else if (H === 'ponytail') {
      c.beginPath(); c.ellipse(0, -6, 35.5, 34, 0, 0, TAU); c.fill();
      c.beginPath();
      if (P.lying) { c.moveTo(14, -36); c.bezierCurveTo(30, -62, 60, -52, 58, -26); c.bezierCurveTo(50, -34, 36, -36, 24, -26); }
      else { c.moveTo(18, -34); c.bezierCurveTo(46, -42, 58, -12, 50, 18); c.bezierCurveTo(46, 6, 38, -12, 24, -22); }
      c.closePath(); c.fill();
    } else if (H === 'curly') {
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI * 0.85 + i / 14 * Math.PI * 1.3;
        const x = Math.cos(a) * 34, y = Math.sin(a) * 33 - 4;
        const g = c.createRadialGradient(x - 3, y - 3, 1, x, y, 12);
        g.addColorStop(0, shade(d.hairC, 0.25)); g.addColorStop(1, shade(d.hairC, -0.2));
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill();
      }
    } else {
      c.beginPath(); c.ellipse(0, -5, 35, 33.5, 0, Math.PI * 0.95, Math.PI * 2.05); c.fill();
    }
    c.restore();
    return;
  }
  // ---- 前髪・頭頂 ----
  if (H === 'short') {
    c.beginPath();
    c.moveTo(-33.5, 6);
    c.bezierCurveTo(-37, -25, -20, -41, 0, -41);
    c.bezierCurveTo(20, -41, 37, -25, 33.5, 6);
    c.lineTo(31, 6);
    c.quadraticCurveTo(30, -8, 24, -13);
    c.quadraticCurveTo(19, -9, 14, -15);
    c.quadraticCurveTo(8, -9, 2, -16);
    c.quadraticCurveTo(-4, -9, -10, -15);
    c.quadraticCurveTo(-16, -9, -22, -14);
    c.quadraticCurveTo(-29, -9, -31, 6);
    c.closePath(); c.fill(); hairSheen(c, 31, Math.PI * 1.15, Math.PI * 1.5);
  } else if (H === 'spiky') {
    c.beginPath();
    c.moveTo(-33.5, 6);
    const pts = [[-37, -8], [-35, -18], [-41, -26], [-30, -31], [-31, -43], [-18, -40], [-13, -52], [-2, -43], [8, -53], [14, -42], [27, -47], [27, -35], [39, -32], [34, -21], [39, -11], [33.5, 6]];
    for (const p of pts) c.lineTo(p[0], p[1]);
    c.lineTo(31, 6);
    c.quadraticCurveTo(30, -6, 25, -12);
    c.lineTo(20, -9); c.lineTo(16, -16); c.lineTo(10, -10); c.lineTo(4, -17); c.lineTo(-3, -10); c.lineTo(-9, -16); c.lineTo(-15, -10); c.lineTo(-22, -15);
    c.quadraticCurveTo(-29, -8, -31, 6);
    c.closePath(); c.lineJoin = 'round'; c.fill(); hairSheen(c, 31, Math.PI * 1.15, Math.PI * 1.5);
  } else if (H === 'bob') {
    c.beginPath();
    c.moveTo(-39, 26);
    c.bezierCurveTo(-45, -8, -37, -43, 0, -43);
    c.bezierCurveTo(37, -43, 45, -8, 39, 26);
    c.quadraticCurveTo(35, 29, 30, 26);
    c.quadraticCurveTo(30, 0, 27, -10);
    const bx = [20, 18, 10, 8, 0, -2, -10, -12, -20], byy = [-11, -13, -10, -12, -10, -12, -10, -12, -10];
    for (let i = 0; i < bx.length; i++) c.lineTo(bx[i], byy[i]);
    c.lineTo(-27, -10);
    c.quadraticCurveTo(-30, 0, -30, 26);
    c.quadraticCurveTo(-35, 29, -39, 26);
    c.closePath(); c.fill(); hairSheen(c, 33, Math.PI * 1.12, Math.PI * 1.55);
  } else if (H === 'pigtails') {
    c.beginPath();
    c.moveTo(-34, 8);
    c.bezierCurveTo(-37.5, -25, -20, -42, 0, -42);
    c.bezierCurveTo(20, -42, 37.5, -25, 34, 8);
    c.lineTo(31, 6);
    c.quadraticCurveTo(28, -8, 16, -13);
    c.quadraticCurveTo(6, -15, 2, -25);
    c.quadraticCurveTo(-2, -14, -14, -13);
    c.quadraticCurveTo(-27, -10, -31, 6);
    c.closePath(); c.fill(); hairSheen(c, 32, Math.PI * 1.12, Math.PI * 1.45);
    for (const sd of [-1, 1]) {
      const g = c.createRadialGradient(sd * 31 - 1.5, 0, 0.5, sd * 31, 2, 5);
      g.addColorStop(0, shade(d.tie, 0.4)); g.addColorStop(1, d.tie);
      c.fillStyle = g; c.beginPath(); c.arc(sd * 31, 2, 4.8, 0, TAU); c.fill();
    }
  } else if (H === 'ponytail') {
    c.beginPath();
    c.moveTo(-33.5, 4);
    c.bezierCurveTo(-37, -25, -20, -42, 0, -42);
    c.bezierCurveTo(20, -42, 37, -25, 33.5, 4);
    c.lineTo(31, 2);
    c.quadraticCurveTo(26, -15, 6, -17);
    c.quadraticCurveTo(-12, -17, -20, -8);
    c.quadraticCurveTo(-26, -16, -31, 4);
    c.closePath(); c.fill(); hairSheen(c, 32, Math.PI * 1.12, Math.PI * 1.45);
    c.fillStyle = d.tie; c.beginPath(); c.arc(21, -32, 4.2, 0, TAU); c.fill();
  } else if (H === 'curly') {
    c.beginPath(); c.ellipse(0, -20, 31, 20, 0, 0, TAU); c.fill();
    for (let i = 0; i <= 11; i++) {
      const a = Math.PI * 1.03 + i / 11 * Math.PI * 0.94;
      const x = Math.cos(a) * 30, y = Math.sin(a) * 28 - 6;
      const g = c.createRadialGradient(x - 2.5, y - 3, 1, x, y, 10.5);
      g.addColorStop(0, shade(d.hairC, 0.3)); g.addColorStop(1, shade(d.hairC, -0.15));
      c.fillStyle = g; c.beginPath(); c.arc(x, y, 10.5, 0, TAU); c.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = -16 + i * 8, y = -34 + Math.sin(i) * 2;
      const g = c.createRadialGradient(x - 2, y - 3, 1, x, y, 9);
      g.addColorStop(0, shade(d.hairC, 0.32)); g.addColorStop(1, shade(d.hairC, -0.1));
      c.fillStyle = g; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill();
    }
  } else if (H === 'long') {
    c.beginPath();
    c.moveTo(-37, 30);
    c.bezierCurveTo(-42, -10, -35, -43, 0, -43);
    c.bezierCurveTo(35, -43, 42, -10, 37, 30);
    c.lineTo(31, 30);
    c.quadraticCurveTo(30, -2, 20, -12);
    c.quadraticCurveTo(8, -14, 1, -25);
    c.quadraticCurveTo(-6, -14, -20, -12);
    c.quadraticCurveTo(-30, -2, -31, 30);
    c.closePath(); c.fill(); hairSheen(c, 33, Math.PI * 1.12, Math.PI * 1.45);
    c.strokeStyle = d.tie; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath(); c.ellipse(0, -9, 35, 30, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5;
    c.beginPath(); c.ellipse(0, -10, 35, 30, 0, Math.PI * 1.2, Math.PI * 1.5); c.stroke();
  }
  c.restore();
}

function drawEye(c, x, y, P, side) {
  const lash = '#2a1a12';
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (P.squeeze > 0.5) {
    c.strokeStyle = lash; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x + side * 5.5, y - 4); c.quadraticCurveTo(x - side * 1, y - 1.5, x - side * 4.5, y + 0.5); c.quadraticCurveTo(x - side * 0.5, y + 1.5, x + side * 5, y + 3.5); c.stroke();
    c.strokeStyle = 'rgba(120,60,40,0.3)'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(x + side * 8, y - 2); c.lineTo(x + side * 10.5, y - 3.5); c.moveTo(x + side * 8, y + 2); c.lineTo(x + side * 10.5, y + 3); c.stroke();
    return;
  }
  if (P.happy > 0.5) {
    c.strokeStyle = lash; c.lineWidth = 2.3;
    c.beginPath(); c.arc(x, y + 2.5, 5.5, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    return;
  }
  const o = clamp(P.eyeOpen * (1 - P.blink), 0, 1);
  if (o < 0.12) {
    c.strokeStyle = lash; c.lineWidth = 2.1;
    c.beginPath(); c.arc(x, y - 3.5, 6, Math.PI * 0.18, Math.PI * 0.82); c.stroke();
    c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(x + side * 5, y + 0.2); c.lineTo(x + side * 7.5, y + 1.6); c.stroke();
    return;
  }
  const rx = 5.4, ry = 6.6;
  const lidY = y - ry + (1 - o) * ry * 1.85;
  c.save();
  c.beginPath(); c.ellipse(x, y, rx + 0.6, ry + 0.6, 0, 0, TAU); c.clip();
  const ix = x + P.lookX * 1.6, iy = y + P.lookY * 1.4;
  const ig = c.createLinearGradient(0, iy - ry, 0, iy + ry);
  ig.addColorStop(0, '#1e120c'); ig.addColorStop(0.6, '#3a2216'); ig.addColorStop(1, '#6a4128');
  c.fillStyle = ig; c.beginPath(); c.ellipse(ix, iy, rx, ry, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.95)';
  c.beginPath(); c.arc(ix - 1.8, iy - 2.6, 1.9, 0, TAU); c.fill();
  c.beginPath(); c.arc(ix + 2, iy + 2.6, 0.9, 0, TAU); c.fill();
  if (o < 0.99) {
    c.fillStyle = P._lidColor || '#f2c8a8';
    c.fillRect(x - rx - 2, y - ry - 3, rx * 2 + 4, lidY - (y - ry - 3));
  }
  c.restore();
  c.strokeStyle = lash; c.lineWidth = 2;
  c.beginPath();
  if (o > 0.92) {
    c.ellipse(x, y, rx + 0.5, ry + 0.5, 0, Math.PI * 1.1, Math.PI * 1.9);
  } else {
    const dy = (lidY - y) / ry;
    const hw = rx * Math.sqrt(Math.max(0.05, 1 - dy * dy)) + 0.8;
    c.moveTo(x - hw, lidY + 0.4); c.quadraticCurveTo(x, lidY + 1.8, x + hw, lidY + 0.4);
  }
  c.stroke();
  c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x + side * (rx - 0.5), Math.max(lidY, y - ry * 0.7)); c.lineTo(x + side * (rx + 2.2), Math.max(lidY, y - ry * 0.7) - 1.5); c.stroke();
}

function drawMouth(c, x, y, P) {
  const m = P.mouth;
  if (m > 0.04) {
    const w = 4.5 + 7.5 * m, h = 2 + 15 * m;
    const cy = y + h * 0.3;
    c.beginPath(); c.ellipse(x, cy, w, h, 0, 0, TAU);
    const g = c.createLinearGradient(0, cy - h, 0, cy + h);
    g.addColorStop(0, '#45121a'); g.addColorStop(1, '#7a2a30');
    c.fillStyle = g; c.fill();
    c.save(); c.clip();
    c.fillStyle = '#e07c86'; c.beginPath(); c.ellipse(x, cy + h * 0.78, w * 0.85, h * 0.5, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,250,245,0.95)'; c.fillRect(x - w * 0.55, cy - h - 0.5, w * 1.1, 1.5 + 1.8 * m);
    c.restore();
    c.strokeStyle = 'rgba(160,80,70,0.55)'; c.lineWidth = 1.2;
    c.beginPath(); c.ellipse(x, cy, w, h, 0, 0, TAU); c.stroke();
  } else if (P.mouthO > 0.05) {
    const r = 1.8 + 3.2 * P.mouthO;
    c.fillStyle = '#7a2a30'; c.beginPath(); c.ellipse(x, y + 1, r * 1.1, r, 0, 0, TAU); c.fill();
    c.fillStyle = '#d9707a'; c.beginPath(); c.ellipse(x, y + 1 + r * 0.45, r * 0.7, r * 0.45, 0, 0, TAU); c.fill();
  } else {
    const sm = P.smile;
    c.strokeStyle = '#9a4a40'; c.lineWidth = 1.8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 4.5 - sm, y - sm * 0.6); c.quadraticCurveTo(x, y + 1 + 4.5 * sm, x + 4.5 + sm, y - sm * 0.6); c.stroke();
  }
}

function drawHead(c, d, P) {
  const fx = P.yaw * 7, fy = P.pitch * 6;
  P._lidColor = d.skin;
  for (const sd of [-1, 1]) {
    const ex = sd * 31.5 - fx * 0.45, ey = 4 + fy * 0.3;
    c.fillStyle = shade(d.skin, -0.05); c.beginPath(); c.ellipse(ex, ey, 6.5, 8.5, sd * 0.1, 0, TAU); c.fill();
    c.fillStyle = shade(d.skin, -0.18); c.beginPath(); c.ellipse(ex + sd * 0.8, ey + 0.5, 3.2, 5, 0, 0, TAU); c.fill();
  }
  c.beginPath(); c.ellipse(0, 2, 33, 31.5, 0, 0, TAU);
  const g = c.createRadialGradient(-10 + fx * 0.6, -8 + fy * 0.5, 4, 0, 4, 42);
  g.addColorStop(0, shade(d.skin, 0.15)); g.addColorStop(0.6, d.skin); g.addColorStop(1, shade(d.skin, -0.16));
  c.fillStyle = g; c.fill();
  // 顎下の影
  c.save(); c.clip();
  c.fillStyle = 'rgba(120,60,40,0.08)'; c.beginPath(); c.ellipse(0, 36, 26, 8, 0, 0, TAU); c.fill();
  c.restore();
  // ほっぺ
  for (const sd of [-1, 1]) {
    const cx = sd * 19 + fx * 0.8, cy = 11 + fy;
    const cg = c.createRadialGradient(cx, cy, 0, cx, cy, 10);
    const a = 0.3 + P.blush * 0.25;
    cg.addColorStop(0, 'rgba(255,115,115,' + a.toFixed(3) + ')'); cg.addColorStop(1, 'rgba(255,115,115,0)');
    c.fillStyle = cg; c.beginPath(); c.arc(cx, cy, 10, 0, TAU); c.fill();
  }
  drawEye(c, -12 + fx, -1 + fy, P, -1);
  drawEye(c, 12 + fx, -1 + fy, P, 1);
  // 眉
  const by = -13 + fy - P.browUp * 3.5;
  c.strokeStyle = rgba(d.hairC, 0.75); c.lineWidth = 2; c.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const droop = (1 - clamp(P.eyeOpen, 0, 1)) * 1.5;
    c.beginPath(); c.moveTo(sd * 6.5 + fx, by + 0.5 - droop * 0.5); c.quadraticCurveTo(sd * 12 + fx, by - 2.5, sd * 17 + fx, by + 1 + droop); c.stroke();
  }
  // 鼻
  c.fillStyle = shade(d.skin, -0.13); c.beginPath(); c.ellipse(fx * 1.15, 7.5 + fy, 2.5, 1.7, 0, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.arc(fx * 1.15 - 0.8, 6.4 + fy, 0.9, 0, TAU); c.fill();
  drawMouth(c, fx * 1.1, 15.5 + fy, P);
  // 涙
  if (P.tear > 0.02) {
    for (const sd of [-1, 1]) {
      const tx = sd * 18.5 + fx, ty = 2 + fy + P.tear * 2;
      c.fillStyle = 'rgba(200,230,255,' + (0.75 * P.tear).toFixed(3) + ')';
      c.beginPath(); c.moveTo(tx, ty - 3.5); c.quadraticCurveTo(tx + 2.8, ty + 0.5, tx, ty + 2.4); c.quadraticCurveTo(tx - 2.8, ty + 0.5, tx, ty - 3.5); c.fill();
      c.fillStyle = 'rgba(255,255,255,' + (0.95 * P.tear).toFixed(3) + ')';
      c.beginPath(); c.arc(tx - 0.7, ty - 0.3, 0.9, 0, TAU); c.fill();
    }
  }
  drawHair(c, d, P, 'front');
}

function torsoPath(c, hipY, shY) {
  const bw = 28, sw = 21;
  c.beginPath();
  c.moveTo(-sw, shY + 1);
  c.bezierCurveTo(-sw - 7, shY + 2, -sw - 8, shY + 12, -bw + 1, shY + 22);
  c.bezierCurveTo(-bw - 1, hipY - 16, -bw - 1, hipY - 2, -bw + 2, hipY + 5);
  c.quadraticCurveTo(0, hipY + 11, bw - 2, hipY + 5);
  c.bezierCurveTo(bw + 1, hipY - 2, bw + 1, hipY - 16, bw - 1, shY + 22);
  c.bezierCurveTo(sw + 8, shY + 12, sw + 7, shY + 2, sw, shY + 1);
  c.quadraticCurveTo(0, shY - 3, -sw, shY + 1);
  c.closePath();
}

function drawTorso(c, d, hipY, shY) {
  torsoPath(c, hipY, shY);
  const g = c.createLinearGradient(-30, 0, 30, 0);
  g.addColorStop(0, shade(d.shirt, 0.12)); g.addColorStop(0.45, d.shirt); g.addColorStop(1, shade(d.shirt, -0.18));
  c.fillStyle = g; c.fill();
  c.save(); c.clip();
  if (d.pat === 'dots') {
    c.fillStyle = d.patC;
    let row = 0;
    for (let y = shY + 6; y < hipY + 12; y += 10, row++) for (let x = -32 + (row % 2) * 5; x < 34; x += 10) { c.beginPath(); c.arc(x, y, 2, 0, TAU); c.fill(); }
  } else if (d.pat === 'stripes') {
    c.fillStyle = d.patC;
    for (let y = shY + 7; y < hipY + 12; y += 10) c.fillRect(-34, y, 68, 3.6);
  }
  const vg = c.createLinearGradient(0, shY, 0, hipY + 10);
  vg.addColorStop(0, 'rgba(255,255,255,0.1)'); vg.addColorStop(0.65, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(40,20,20,0.16)');
  c.fillStyle = vg; c.fillRect(-36, shY - 6, 72, hipY - shY + 22);
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(-16, hipY - 5); c.quadraticCurveTo(-7, hipY - 9, 2, hipY - 3); c.stroke();
  c.beginPath(); c.moveTo(8, hipY - 2); c.quadraticCurveTo(14, hipY - 7, 20, hipY - 3); c.stroke();
  c.restore();
  // 襟
  c.fillStyle = shade(d.shirt, 0.38);
  c.beginPath(); c.moveTo(-12, shY - 1); c.quadraticCurveTo(-13, shY + 9, -3, shY + 11); c.lineTo(0, shY + 3); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(12, shY - 1); c.quadraticCurveTo(13, shY + 9, 3, shY + 11); c.lineTo(0, shY + 3); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 0.8;
  c.beginPath(); c.moveTo(-3, shY + 11); c.lineTo(0, shY + 3); c.lineTo(3, shY + 11); c.stroke();
  // ボタン
  const n = 3;
  for (let i = 0; i < n; i++) {
    const by = shY + 19 + i * ((hipY - shY - 24) / n);
    c.fillStyle = shade(d.shirt, 0.6); c.beginPath(); c.arc(0.5, by, 2.3, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 0.8; c.stroke();
  }
}

function drawLegs(c, d, P, hipY, style) {
  const st = P.stand;
  c.lineCap = 'round'; c.lineJoin = 'round';
  const cross = style === 'cross';
  const L = {};
  for (const sd of [-1, 1]) {
    // 座り（あぐら / 足を前に投げ出す）と立ちの関節位置を補間
    const sitH = [sd * 13, hipY + 2];
    const sitK = cross ? [sd * 37, hipY + 10] : [sd * 27, hipY + 11];
    const sitF = cross ? [-sd * 9, hipY + 18] : [sd * 36, hipY + 21];
    const stdH = [sd * 11, hipY + 2];
    const stdF = [sd * 11, -3];
    const stdK = [sd * 12, (hipY + 2 - 3) / 2];
    const e = st;
    let H = [lerp(sitH[0], stdH[0], e), lerp(sitH[1], stdH[1], e)];
    let K = [lerp(sitK[0], stdK[0], e), lerp(sitK[1], stdK[1], e) - Math.sin(e * Math.PI) * 10];
    let F = [lerp(sitF[0], stdF[0], e), lerp(sitF[1], stdF[1], e)];
    if (P.walk > 0) {
      const ph = P.walkPh + (sd > 0 ? Math.PI : 0);
      const lift = Math.max(0, Math.sin(ph)) * 10 * st * P.walk;
      F[1] -= lift; K[1] -= lift * 0.6; K[0] += sd * lift * 0.15;
    }
    if (P.dangle) { const sw = Math.sin(P.dangle * 1.3 + sd) * 4; F[0] += sw; K[0] += sw * 0.5; F[1] += 4 + Math.sin(P.dangle + sd * 2) * 3; }
    if (P.kick && st < 0.5) { F[1] += P.kick * sd * 2.2; F[0] += P.kick * sd * 1.2 * (cross ? 0 : 1); }
    L[sd] = { H, K, F };
  }
  const seg2 = (a, b, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
  const leg = (sd, part) => {
    const { H, K, F } = L[sd];
    const fEnd = [F[0] + (K[0] - F[0]) * 0.18, F[1] + (K[1] - F[1]) * 0.18];
    if (part !== 'shin') { seg2(H, K, 20, shade(d.pants, -0.24)); seg2(H, K, 17.5, d.pants); }
    if (part !== 'thigh') { seg2(K, fEnd, 18, shade(d.pants, -0.24)); seg2(K, fEnd, 15.5, d.pants); seg2(K, fEnd, 15.5, d.pants); }
    if (part !== 'shin') { c.strokeStyle = 'rgba(255,255,255,0.13)'; c.lineWidth = 5; c.beginPath(); c.moveTo(H[0] - 3, H[1] - 3); c.lineTo(K[0] - 3, K[1] - 4); c.stroke(); }
  };
  const foot = (sd) => {
    const { K, F } = L[sd];
    if (st < 0.5) {
      const ang = Math.atan2(F[1] - K[1], F[0] - K[0]) - Math.PI / 2;
      c.save(); c.translate(F[0], F[1]); c.rotate(ang);
      const g = c.createRadialGradient(-2, -2, 1, 0, 0, 11);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, shade(d.sock, -0.14));
      c.fillStyle = g;
      c.beginPath(); c.ellipse(0, 2, cross ? 7.5 : 8.5, cross ? 9 : 10.5, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.09)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = 'rgba(0,0,0,0.05)'; c.beginPath(); c.ellipse(0, 6, 5, 3.5, 0, 0, TAU); c.fill();
      c.restore();
    } else {
      const g = c.createLinearGradient(0, F[1] - 4, 0, F[1] + 6);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, shade(d.sock, -0.14));
      c.fillStyle = g; c.beginPath(); c.ellipse(F[0] + sd * 1.5, F[1] + 1, 10, 6, 0, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(0,0,0,0.08)'; c.lineWidth = 1; c.stroke();
    }
  };
  // おしり（床に座っている感じ）
  if (st < 0.6) {
    const a = 1 - st / 0.6;
    c.globalAlpha = a;
    c.fillStyle = shade(d.pants, -0.1);
    c.beginPath(); c.ellipse(0, hipY + 6, 27, 11, 0, 0, TAU); c.fill();
    c.globalAlpha = 1;
  }
  if (cross && st < 0.5) {
    leg(-1, 'thigh'); leg(1, 'thigh');
    leg(-1, 'shin'); foot(-1);
    leg(1, 'shin'); foot(1);
  } else {
    leg(-1, 'all'); foot(-1);
    leg(1, 'all'); foot(1);
  }
}

function drawArms(c, d, P, shY) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (const sd of [-1, 1]) {
    const sx = sd * 21, sy = shY + 8;
    const tgt = sd < 0 ? P.handL : P.handR;
    const r = ik2(sx, sy, tgt[0], tgt[1], 26, 24, sd);
    const ex = r[0], ey = r[1], hx = r[2], hy = r[3];
    const dx = hx - ex, dy = hy - ey, dl = Math.hypot(dx, dy) || 1;
    const wx = hx - dx / dl * 5.5, wy = hy - dy / dl * 5.5;
    c.strokeStyle = shade(d.shirt, -0.22); c.lineWidth = 14.5;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(wx, wy); c.stroke();
    c.strokeStyle = d.shirt; c.lineWidth = 12;
    c.beginPath(); c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(wx, wy); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(sx - 2.5, sy - 1); c.lineTo(ex - 2.5, ey - 1); c.stroke();
    c.strokeStyle = shade(d.shirt, 0.3); c.lineWidth = 12.6; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(wx - dx / dl * 3.5, wy - dy / dl * 3.5); c.lineTo(wx, wy); c.stroke();
    c.lineCap = 'round';
    const hg = c.createRadialGradient(hx - 2, hy - 2, 1, hx, hy, 8);
    hg.addColorStop(0, shade(d.skin, 0.12)); hg.addColorStop(1, shade(d.skin, -0.1));
    c.fillStyle = hg; c.beginPath(); c.arc(hx, hy, 6.8, 0, TAU); c.fill();
    c.fillStyle = shade(d.skin, -0.05);
    const px = -dy / dl * sd, py = dx / dl * sd;
    c.beginPath(); c.arc(hx + px * 5 - dx / dl * 1.5, hy + py * 5 - dy / dl * 1.5, 2.8, 0, TAU); c.fill();
  }
}

// 座る・立つ・抱っこされる子ども
function drawKidUpright(c, k, P) {
  const d = k.d;
  c.save();
  c.translate(k.x, k.y - P.lift);
  c.scale(P.s, P.s);
  const st = P.stand;
  const hipY = lerp(-8, -56, st) - P.hop;
  const torso = (62 + 7 * P.stretch) * (1 - P.compress);
  const shY = hipY - torso;
  const neckY = shY - 2;
  const upper = () => { if (P.bodyRot) { c.translate(0, hipY); c.rotate(P.bodyRot); c.translate(0, -hipY); } };
  const headT = () => { c.translate(0, neckY); c.rotate(P.headTilt); c.translate(0, -29); c.scale(HS, HS); };
  c.save(); upper(); headT(); drawHair(c, d, P, 'back'); c.restore();
  if (st < 0.5) {
    c.save(); upper(); drawTorso(c, d, hipY, shY); c.restore();
    drawLegs(c, d, P, hipY, d.leg);
  } else {
    drawLegs(c, d, P, hipY, d.leg);
    c.save(); upper(); drawTorso(c, d, hipY, shY); c.restore();
  }
  c.save(); upper();
  c.fillStyle = shade(d.skin, -0.14); c.fillRect(-7, neckY - 8, 14, 12);
  headT(); drawHead(c, d, P);
  c.restore();
  if (P.heldDraw) { c.save(); upper(); P.heldDraw(c, hipY, shY); c.restore(); }
  c.save(); upper(); drawArms(c, d, P, shY); c.restore();
  c.restore();
  // 口と顔の位置（エフェクト用）
  const headCY = neckY - 29 * 1;
  k.headX = k.x + (Math.sin(P.bodyRot) * (hipY - headCY)) * P.s;
  k.headY = k.y - P.lift + headCY * P.s;
  k.mouthX = k.headX + P.yaw * 7 * HS * P.s;
  k.mouthY = k.headY + (15 + P.pitch * 6) * HS * P.s;
}

// 布団で寝ている子ども（掛け布団も含む）
function drawKidLying(c, k, f, P, t) {
  const d = k.d;
  const s = f.s;
  const hx = f.cx, hy = f.yt + 40 * s + f.sq * 2 * s;
  const ap = P.armPose;
  c.save();
  c.translate(hx, hy); c.scale(s * KS, s * KS);
  softEllipse(c, 0, 8, 44, 24, '70,45,30', 0.2);
  const footY = (f.yb - hy) / (s * KS) - 16;
  // 体（掛け布団の下）
  if (f.blanketU < 0.98) {
    drawTorso(c, d, 92, 32);
    c.lineCap = 'round';
    for (const sd of [-1, 1]) {
      c.strokeStyle = shade(d.pants, -0.24); c.lineWidth = 19;
      c.beginPath(); c.moveTo(sd * 12, 94); c.lineTo(sd * 14, footY); c.stroke();
      c.strokeStyle = d.pants; c.lineWidth = 16.5;
      c.beginPath(); c.moveTo(sd * 12, 94); c.lineTo(sd * 14, footY); c.stroke();
      c.fillStyle = d.sock; c.beginPath(); c.ellipse(sd * 15, footY + 6, 8, 10, 0, 0, TAU); c.fill();
    }
  }
  // バンザイの腕（枕の上）
  const armsUnder = ap === 'banzai';
  const lyingArms = (front) => {
    const Pa = { handL: [-14, 60], handR: [14, 60] };
    if (ap === 'banzai') { Pa.handL = [-45, -18 + P.breath * 0.8]; Pa.handR = [45, -20 - P.breath * 0.8]; }
    else if (ap === 'out') { Pa.handL = [-40, 90]; Pa.handR = [40, 92]; }
    else if (ap === 'chest') { Pa.handL = [-9, 58]; Pa.handR = [10, 56]; }
    else if (ap === 'cheek') { Pa.handL = [-34, 74]; Pa.handR = [30, 8]; }
    if (P.stirArm) { Pa.handR = [lerp(Pa.handR[0], 46, P.stirArm), lerp(Pa.handR[1], -22, P.stirArm)]; }
    if (front === 'under') drawArms(c, d, Pa, 34);
    else drawArms(c, d, Pa, 34);
  };
  // 頭（後ろ髪 → バンザイの腕 → 顔）
  const headT = () => { c.translate(P.headRoll * 5, 0); c.rotate(P.headRoll * 0.35); c.scale(HS, HS); };
  P.lying = true;
  c.save(); headT(); drawHair(c, d, P, 'back'); c.restore();
  if (armsUnder) lyingArms('under');
  c.save(); headT(); drawHead(c, d, P); c.restore();
  P.lying = false;
  c.restore();
  // 掛け布団
  if (f.blanketU > 0.001) drawBlanketSpread(c, f, f.blanketU, P.breath, t);
  if (!armsUnder) {
    c.save(); c.translate(hx, hy); c.scale(s * KS, s * KS);
    lyingArms('over');
    c.restore();
  }
  k.headX = hx; k.headY = hy;
  k.mouthX = hx; k.mouthY = hy + 15 * HS * s * KS;
}

// 影
function drawKidShadow(c, k, P) {
  const s = P.s;
  const hgt = P.lift;
  const a = 0.32 * (1 - clamp(hgt / 160, 0, 0.6));
  softEllipse(c, k.x + 10 * s, k.y + 6 * s, (58 + hgt * 0.1) * s, 17 * s, '45,25,10', a);
}
