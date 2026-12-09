'use strict';
// ---- 動物たち（横向き・右を向いて描く。原点は足もとの中心） ----

const ORDER = ['dog', 'cat', 'mouse', 'rabbit', 'pig', 'cow'];
// なかよし（隣り合うと力が倍）
const FRIENDS = [['cat', 'mouse'], ['dog', 'cat'], ['cow', 'pig'], ['rabbit', 'pig']];
function isFriend(a, b) { return FRIENDS.some(([x, y]) => (x === a && y === b) || (x === b && y === a)); }

// ---- 共通の描きかた ----
function legAt(ctx, hx, hy, th, len, w0, w1, col, pawCol, pawW, bend) {
  const fx = hx + Math.sin(th) * len, fy = hy + Math.cos(th) * len;
  if (bend) {
    // ひと関節ぶん曲げる（後ろ足はかかとが後ろへ）
    const mx = hx + Math.sin(th) * len * 0.58 - Math.cos(th) * bend * len;
    const my = hy + Math.cos(th) * len * 0.58 + Math.sin(th) * bend * len;
    const wm = lerp(w0, w1, 0.62);
    limb(ctx, hx, hy, mx, my, w0, wm, col);
    limb(ctx, mx, my, fx, fy, wm, w1, col);
  } else limb(ctx, hx, hy, fx, fy, w0, w1, col);
  if (pawCol) {
    ctx.fillStyle = pawCol;
    ellipsePath(ctx, fx + pawW * 0.18, fy - pawW * 0.12, pawW * 0.62, pawW * 0.4, th * 0.6);
    ctx.fill();
  }
  return [fx, fy];
}
// 足の下側だけ別の色（柴犬の白い足先など）
function legSock(ctx, hx, hy, th, len, from, w0, w1, col) {
  const s = Math.sin(th), c = Math.cos(th);
  const x0 = hx + s * len * from, y0 = hy + c * len * from;
  const x1 = hx + s * len, y1 = hy + c * len;
  limb(ctx, x0, y0, x1, y1, lerp(w0, w1, from), w1, col);
}

function eyeAt(ctx, x, y, r, P, iris) {
  if (P.happy > 0.5) {
    ctx.strokeStyle = '#2a1d17'; ctx.lineWidth = Math.max(1.1, r * 0.42); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y + r * 0.5, r * 0.95, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
    return;
  }
  const open = clamp(1 - P.blink, 0.1, 1);
  ctx.save(); ctx.translate(x, y); ctx.scale(1, open);
  if (iris) {
    ctx.fillStyle = iris; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.92, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#16110e'; ctx.beginPath(); ctx.ellipse(r * 0.08, 0, r * (0.28 + P.surprise * 0.4), r * 0.85, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(40,30,20,0.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.92, 0, 0, TAU); ctx.stroke();
  } else {
    const g = ctx.createRadialGradient(-r * 0.2, -r * 0.3, 0, 0, 0, r);
    g.addColorStop(0, '#3a2a22'); g.addColorStop(1, '#0f0a08');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.92, r, 0, 0, TAU); ctx.fill();
  }
  if (open > 0.4) {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.38, r * 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(r * 0.28, r * 0.3, r * 0.13, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function blushAt(ctx, x, y, r, P) {
  const a = 0.12 + P.happy * 0.3;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,120,130,${a})`); g.addColorStop(1, 'rgba(255,120,130,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}
function whiskers(ctx, x, y, len, col) {
  ctx.strokeStyle = col || 'rgba(70,60,55,0.55)'; ctx.lineWidth = 0.7; ctx.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath(); ctx.moveTo(x, y + i * 1.5);
    ctx.quadraticCurveTo(x + len * 0.5, y + i * 2.5 - 1, x + len, y + i * len * 0.22); ctx.stroke();
  }
}
function furStrokes(ctx, a) {
  ctx.lineCap = 'round'; ctx.lineWidth = a.sp.furW || 1;
  for (const f of a.fur) {
    ctx.strokeStyle = f.light ? a.sp.furLight : a.sp.furDark;
    ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x + Math.cos(f.a) * f.l, f.y + Math.sin(f.a) * f.l); ctx.stroke();
  }
}
function tri(ctx, ax, ay, bx, by, cx, cy, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill();
}
function mouthAt(ctx, x, y, w, P, tongue) {
  if (P.mouth > 0.25) {
    const h = w * 0.55 * P.mouth;
    ctx.fillStyle = '#5a2626';
    ctx.beginPath(); ctx.ellipse(x, y + h * 0.4, w * 0.5, h, 0, 0, TAU); ctx.fill();
    if (tongue) { ctx.fillStyle = '#ef7f86'; ctx.beginPath(); ctx.ellipse(x + w * 0.05, y + h * 0.95, w * 0.32, h * 0.5, 0, 0, TAU); ctx.fill(); }
  } else {
    ctx.strokeStyle = 'rgba(70,40,35,0.75)'; ctx.lineWidth = Math.max(0.9, w * 0.12); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - w * 0.45, y - w * 0.05); ctx.quadraticCurveTo(x, y + w * 0.3, x + w * 0.35, y - w * 0.1); ctx.stroke();
  }
}

// ---- 種ごとの姿 ----
const SPECIES = {
  mouse: {
    id: 'mouse', size: 1, power: 1, front: 40, back: 30, top: 44, reach: 0.9, pivotX: -14, speed: 260, gait: 'scurry',
    body: { x: -4, y: -15, rx: 24, ry: 14 }, furN: 26, furLight: 'rgba(255,255,255,0.22)', furDark: 'rgba(60,45,35,0.2)', furW: 0.8,
    draw(ctx, a, P, t) {
      const L = P.la;
      const wag = Math.sin(t * 2.6 + a.seed) * 0.5 + P.wag * Math.sin(t * 14) * 0.6;
      ctx.strokeStyle = '#d6a59c'; ctx.lineCap = 'round'; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.moveTo(-25, -11); ctx.bezierCurveTo(-44, -3, -60, -6 + wag * 8, -72, -20 + wag * 10); ctx.stroke();
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-72, -20 + wag * 10); ctx.quadraticCurveTo(-78, -28 + wag * 12, -75, -37 + wag * 12); ctx.stroke();
      legAt(ctx, -15, -9, L[0], 9, 6, 3, '#9a8478', '#d9988f', 6);
      legAt(ctx, 12, -8, L[1], 8, 4, 2.6, '#9a8478', '#d9988f', 5);
      shadedEllipse(ctx, 13, -31, 8.5, 9, 0, ['#c9a49c', '#a6807a', '#7e605a']);
      shadedEllipse(ctx, -4, -15, 24, 14, 0, ['#d6c8ba', '#a3907e', '#6a5949']);
      ctx.save(); ellipsePath(ctx, -4, -15, 24, 14); ctx.clip();
      shadedEllipse(ctx, 0, -2, 21, 7, 0, ['#f4ece2', '#e4d8cb', '#cbbcac']);
      furStrokes(ctx, a);
      ctx.restore();
      shadedEllipse(ctx, -14, -13, 10, 9.5, 0, ['#cdbcac', '#9a8675', '#6a5949']);
      legAt(ctx, -14, -7, L[2], 7, 6, 3.2, '#a58e80', '#efb2aa', 7);
      shadedEllipse(ctx, 19, -20, 14, 11.5, 0.2, ['#dccec1', '#a8947f', '#72604e']);
      shadedEllipse(ctx, 30, -16, 8.5, 6, 0.3, ['#e3d6ca', '#b29f8c', '#86725f']);
      shadedEllipse(ctx, 16, -32, 10, 10.5, -0.2, ['#e3b9b1', '#b58b84', '#8a6862']);
      ctx.fillStyle = '#f2aeb0'; ellipsePath(ctx, 17, -32, 6.5, 7, -0.2); ctx.fill();
      legAt(ctx, 13, -8, L[3], 8, 4.6, 2.8, '#b09b8c', '#efb2aa', 5.5);
      eyeAt(ctx, 25, -23, 3, P);
      blushAt(ctx, 27, -15, 5, P);
      ctx.fillStyle = '#e48f93'; ctx.beginPath(); ctx.arc(38, -17, 2.7, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(37.2, -18, 0.9, 0, TAU); ctx.fill();
      whiskers(ctx, 34, -15, 14);
      if (P.mouth > 0.25) mouthAt(ctx, 33, -12, 5, P, false);
    },
  },

  cat: {
    id: 'cat', size: 2, power: 2, front: 74, back: 56, top: 104, reach: 0.95, pivotX: -32, speed: 230, gait: 'walk',
    body: { x: -4, y: -44, rx: 46, ry: 22 }, furN: 40, furLight: 'rgba(255,255,255,0.35)', furDark: 'rgba(120,90,60,0.13)', furW: 1,
    draw(ctx, a, P, t) {
      const L = P.la;
      const wag = Math.sin(t * 1.6 + a.seed) * 0.35 + P.wag * Math.sin(t * 9) * 0.5;
      ctx.lineCap = 'round';
      const p1 = [-74, -62 + wag * 10], p2 = [-88 + wag * 6, -98 + wag * 8], p3 = [-70 + wag * 12, -116];
      ctx.strokeStyle = '#c9762f'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-44, -52); ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]); ctx.stroke();
      ctx.strokeStyle = '#e39350'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-46, -54); ctx.bezierCurveTo(p1[0] + 1, p1[1] - 2, p2[0] + 2, p2[1], p3[0] + 1, p3[1] + 1); ctx.stroke();
      ctx.fillStyle = '#2b2420'; ctx.beginPath(); ctx.arc(p3[0], p3[1], 5.5, 0, TAU); ctx.fill();
      legAt(ctx, -34, -38, L[0], 38, 13, 7, '#c4baad', '#d6cec3', 9, 0.13);
      legAt(ctx, 30, -36, L[1], 36, 10, 7, '#c4baad', '#d6cec3', 8, -0.03);
      shadedEllipse(ctx, -4, -44, 46, 22, 0, ['#ffffff', '#f4f0ea', '#c6bcaf']);
      ctx.save(); ellipsePath(ctx, -4, -44, 46, 22); ctx.clip();
      shadedEllipse(ctx, -24, -61, 29, 17, 0.15, ['#f5ae68', '#dc7e34', '#a2531f']);
      shadedEllipse(ctx, 12, -63, 17, 10, -0.1, ['#4d433d', '#2b2420', '#15110f']);
      shadedEllipse(ctx, -46, -36, 11, 10, 0, ['#f5ae68', '#dc7e34', '#a2531f']);
      furStrokes(ctx, a);
      const ug = ctx.createLinearGradient(0, -40, 0, -22);
      ug.addColorStop(0, 'rgba(120,100,80,0)'); ug.addColorStop(1, 'rgba(120,100,80,0.22)');
      ctx.fillStyle = ug; ctx.fillRect(-60, -44, 120, 24);
      ctx.restore();
      shadedEllipse(ctx, -30, -40, 17, 19, 0, ['#ffffff', '#efe9e0', '#c6bcaf']);
      ctx.save(); ellipsePath(ctx, -30, -40, 17, 19); ctx.clip();
      shadedEllipse(ctx, -36, -56, 15, 10, 0, ['#f5ae68', '#dc7e34', '#a2531f']);
      ctx.restore();
      legAt(ctx, -30, -30, L[2], 30, 12, 8, '#f3eee6', '#ffffff', 10, 0.14);
      legAt(ctx, 32, -36, L[3], 36, 11, 8, '#f6f2ec', '#ffffff', 9, -0.03);
      shadedEllipse(ctx, 34, -53, 14, 16, 0.3, ['#ffffff', '#f3efe8', '#d0c6b9']);
      // 頭
      tri(ctx, 50, -82, 62, -79, 59, -101, '#2b2420');
      shadedEllipse(ctx, 46, -68, 23, 21, 0, ['#ffffff', '#f5f1eb', '#cbc1b4']);
      ctx.save(); ellipsePath(ctx, 46, -68, 23, 21); ctx.clip();
      shadedEllipse(ctx, 34, -80, 16, 14, 0.2, ['#f5ae68', '#dc7e34', '#a2531f']);
      shadedEllipse(ctx, 60, -88, 9, 8, 0, ['#4d433d', '#2b2420', '#15110f']);
      ctx.restore();
      tri(ctx, 30, -78, 45, -86, 35, -104, '#dc7e34');
      tri(ctx, 34, -82, 43, -86, 36, -98, '#f2b4a8');
      shadedEllipse(ctx, 62, -61, 10.5, 7.5, 0, ['#ffffff', '#f6f2ee', '#d4ccc1']);
      eyeAt(ctx, 56, -71, 4.8, P, '#bccc3c');
      blushAt(ctx, 54, -60, 7, P);
      tri(ctx, 68, -66, 73, -66, 71, -62.5, '#e8959a');
      if (P.mouth > 0.25) mouthAt(ctx, 67, -56, 7, P, true);
      else {
        ctx.strokeStyle = 'rgba(90,60,55,0.7)'; ctx.lineWidth = 1; ctx.beginPath();
        ctx.moveTo(71, -62); ctx.lineTo(71, -58.5); ctx.quadraticCurveTo(69, -56, 66, -57.5); ctx.stroke();
      }
      whiskers(ctx, 68, -60, 20, 'rgba(255,255,255,0.85)');
    },
  },

  rabbit: {
    id: 'rabbit', size: 2, power: 2, front: 50, back: 52, top: 114, reach: 0.75, pivotX: -20, speed: 210, gait: 'hop',
    body: { x: -8, y: -30, rx: 36, ry: 25 }, furN: 46, furLight: 'rgba(255,240,220,0.3)', furDark: 'rgba(50,30,15,0.22)', furW: 1,
    draw(ctx, a, P, t) {
      const L = P.la;
      const ew = Math.sin(t * 1.3 + a.seed) * 0.05 + (a.earFlick > 0 ? Math.sin(a.earFlick * 30) * 0.15 : 0);
      legAt(ctx, 16, -18, L[1], 18, 6, 5, '#8c6a4c', '#c9b49c', 7);
      ctx.fillStyle = '#9a7a5c'; ellipsePath(ctx, -14, -3.5, 15, 4.5, 0); ctx.fill();
      shadedEllipse(ctx, -44, -34, 9.5, 9.5, 0, ['#ffffff', '#f2efe9', '#cfc8bd']);
      shadedEllipse(ctx, -8, -30, 36, 25, 0, ['#d6b38e', '#a98260', '#6a4d35']);
      ctx.save(); ellipsePath(ctx, -8, -30, 36, 25); ctx.clip();
      shadedEllipse(ctx, -2, -9, 30, 10, 0, ['#f6ede2', '#e9dccb', '#cdbca6']);
      furStrokes(ctx, a);
      ctx.restore();
      shadedEllipse(ctx, -20, -29, 22, 21, 0, ['rgba(214,180,144,0.9)', 'rgba(170,130,96,0.55)', 'rgba(110,80,55,0)'], -0.5, -0.7);
      // 後ろ足（地面にぺたり）
      const kick = P.kick > 0 ? Math.sin(t * 12) * 0.5 * P.kick : 0;
      ctx.save(); ctx.translate(-22, -6); ctx.rotate(kick + (P.dangle > 0 ? -P.lean * P.dangle * 0.5 + 0.5 * P.dangle : 0));
      shadedEllipse(ctx, 10, 2, 17, 5.2, 0, ['#d9c3a8', '#b89876', '#8a6a4c']);
      ctx.fillStyle = '#efe4d6'; ellipsePath(ctx, 12, 5, 13, 2.2, 0); ctx.fill();
      ctx.restore();
      legAt(ctx, 20, -18, L[3], 18, 7, 5.5, '#b08865', '#ece0d0', 7.5);
      // 耳（奥）
      ctx.save(); ctx.translate(24, -62); ctx.rotate(-0.12 + ew * 0.7);
      shadedEllipse(ctx, 0, -22, 6.5, 24, 0, ['#b08865', '#8c6a4c', '#5d4430']);
      ctx.restore();
      shadedEllipse(ctx, 26, -50, 19, 16, 0.15, ['#ddbc99', '#ae8764', '#72533a']);
      ctx.save(); ellipsePath(ctx, 26, -50, 19, 16, 0.15); ctx.clip(); furStrokes(ctx, a); ctx.restore();
      shadedEllipse(ctx, 38, -45, 9, 7.5, 0.1, ['#fbf4ea', '#eadfce', '#c9b8a1']);
      // 耳（手前）
      ctx.save(); ctx.translate(15, -62); ctx.rotate(-0.34 + ew);
      shadedEllipse(ctx, 0, -23, 7.5, 25, 0, ['#d9b590', '#a98260', '#6d5038']);
      ctx.fillStyle = '#e8b0a4'; ellipsePath(ctx, 1.2, -22, 3.6, 18.5, 0); ctx.fill();
      ctx.fillStyle = 'rgba(60,40,25,0.5)'; ellipsePath(ctx, 0, -45, 5, 3.5, 0); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#efe2d0'; ellipsePath(ctx, 32, -54, 6.3, 6, 0); ctx.fill();
      eyeAt(ctx, 32, -54, 4.4, P);
      blushAt(ctx, 34, -45, 6, P);
      ctx.fillStyle = '#d98c8f'; ctx.beginPath(); ctx.ellipse(45.5, -48, 2.4, 1.8, 0.3, 0, TAU); ctx.fill();
      if (P.mouth > 0.25) mouthAt(ctx, 43, -42, 5, P, false);
      else {
        ctx.strokeStyle = 'rgba(80,55,45,0.7)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(45, -46.5); ctx.lineTo(45, -43.5); ctx.quadraticCurveTo(43, -42, 41, -43); ctx.stroke();
      }
      whiskers(ctx, 42, -46, 13, 'rgba(250,245,235,0.8)');
    },
  },

  dog: {
    id: 'dog', size: 3, power: 3, front: 100, back: 64, top: 126, reach: 0.85, pivotX: -40, speed: 250, gait: 'walk',
    body: { x: -4, y: -62, rx: 56, ry: 25 }, furN: 50, furLight: 'rgba(255,225,180,0.35)', furDark: 'rgba(110,50,10,0.18)', furW: 1.1,
    draw(ctx, a, P, t) {
      const L = P.la;
      legAt(ctx, -40, -56, L[0], 56, 15, 9, '#9a5522', '#d9c4a6', 11, 0.12);
      legSock(ctx, -40, -56, L[0], 56, 0.7, 15, 9, '#dcc6a8');
      legAt(ctx, 36, -52, L[1], 52, 12, 8.5, '#9a5522', '#d9c4a6', 10, -0.03);
      legSock(ctx, 36, -52, L[1], 52, 0.64, 12, 8.5, '#dcc6a8');
      shadedEllipse(ctx, -4, -62, 56, 25, 0, ['#f2b475', '#d4843a', '#97521e']);
      ctx.save(); ellipsePath(ctx, -4, -62, 56, 25); ctx.clip();
      shadedEllipse(ctx, 2, -40, 56, 11, 0, ['#fffaf2', '#f6e8d4', '#d9c3a4']);
      shadedEllipse(ctx, 44, -55, 16, 18, 0, ['#fffaf2', '#f6e8d4', '#d9c3a4']);
      furStrokes(ctx, a);
      ctx.restore();
      shadedEllipse(ctx, -38, -58, 22, 23, 0, ['#efae6e', '#cf7f36', '#94501d']);
      legAt(ctx, -38, -46, L[2], 46, 14, 9, '#cf833c', '#f8ecda', 12, 0.13);
      legSock(ctx, -38, -46, L[2], 46, 0.68, 14, 9, '#f6e8d4');
      legAt(ctx, 38, -50, L[3], 50, 13, 9, '#d88a42', '#f8ecda', 11, -0.03);
      legSock(ctx, 38, -50, L[3], 50, 0.62, 13, 9, '#f6e8d4');
      // 巻き尾
      const wag = Math.sin(t * (2 + P.wag * 10) + a.seed) * (0.08 + P.wag * 0.2);
      ctx.save(); ctx.translate(-48, -80); ctx.rotate(wag);
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#c4732f'; ctx.lineWidth = 13;
      ctx.beginPath(); ctx.moveTo(0, 4); ctx.bezierCurveTo(-12, -16, 8, -36, 20, -22); ctx.quadraticCurveTo(26, -12, 12, -10); ctx.stroke();
      ctx.strokeStyle = '#f1dcc0'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-1, 2); ctx.bezierCurveTo(-8, -14, 8, -30, 17, -21); ctx.stroke();
      ctx.restore();
      // 首と頭
      shadedEllipse(ctx, 44, -74, 18, 22, 0.4, ['#f2b475', '#d4843a', '#a35a22']);
      shadedEllipse(ctx, 52, -62, 12, 15, 0.2, ['#fffaf2', '#f6e8d4', '#dcc6a8']);
      tri(ctx, 60, -104, 73, -101, 68, -124, '#b9692a');
      shadedEllipse(ctx, 60, -88, 24, 22, 0, ['#f4b87a', '#d68a40', '#a05a22']);
      ctx.save(); ellipsePath(ctx, 60, -88, 24, 22); ctx.clip(); furStrokes(ctx, a); ctx.restore();
      tri(ctx, 45, -101, 59, -107, 49, -127, '#d0843e');
      tri(ctx, 49, -104, 57, -107, 51, -120, '#f4dcc0');
      shadedEllipse(ctx, 68, -78, 14, 10, 0, ['#fffaf2', '#f6e8d4', '#dbc5a6']);
      shadedEllipse(ctx, 80, -82, 15, 10, 0.1, ['#fffaf2', '#f4e4cc', '#d6bf9f']);
      ctx.fillStyle = '#d68a40'; ellipsePath(ctx, 77, -89.5, 14, 4.5, 0.18); ctx.fill();
      ctx.fillStyle = '#1f1a18'; ellipsePath(ctx, 94, -86, 5, 4, 0); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)'; ellipsePath(ctx, 93, -87.5, 1.6, 1, 0); ctx.fill();
      ctx.fillStyle = '#f6e6cf'; ellipsePath(ctx, 64, -101, 3.4, 2.2, -0.2); ctx.fill();
      eyeAt(ctx, 67, -94, 3.8, P);
      blushAt(ctx, 70, -80, 7, P);
      if (P.mouth > 0.25) mouthAt(ctx, 84, -74, 12, P, true);
      else {
        ctx.strokeStyle = 'rgba(60,35,25,0.8)'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(93, -81); ctx.quadraticCurveTo(86, -73, 76, -76); ctx.stroke();
      }
    },
  },

  pig: {
    id: 'pig', size: 4, power: 4, leanK: 0.6, front: 102, back: 86, top: 104, reach: 0.45, pivotX: -50, speed: 160, gait: 'walk',
    body: { x: -8, y: -56, rx: 74, ry: 40 }, furN: 18, furLight: 'rgba(255,255,255,0.35)', furDark: 'rgba(160,80,70,0.12)', furW: 0.7,
    draw(ctx, a, P, t) {
      const L = P.la;
      // くるりんしっぽ
      const tw = Math.sin(t * (2 + P.wag * 8) + a.seed) * 0.3;
      ctx.save(); ctx.translate(-80, -66); ctx.rotate(tw);
      ctx.strokeStyle = '#e39a8f'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i <= 30; i++) { const th = i / 30 * TAU * 1.4, r = 2 + i * 0.25; const x = -i * 0.35 - Math.cos(th) * r, y = -Math.sin(th) * r; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.restore();
      legAt(ctx, -50, -28, L[0], 28, 17, 13, '#c97f76', '#7a4f47', 13);
      legAt(ctx, 42, -26, L[1], 26, 16, 12, '#c97f76', '#7a4f47', 12);
      shadedEllipse(ctx, -8, -56, 74, 40, 0, ['#ffe4dc', '#f4b0a3', '#c57870']);
      ctx.save(); ellipsePath(ctx, -8, -56, 74, 40); ctx.clip();
      const ug = ctx.createLinearGradient(0, -40, 0, -16);
      ug.addColorStop(0, 'rgba(190,100,90,0)'); ug.addColorStop(1, 'rgba(190,100,90,0.25)');
      ctx.fillStyle = ug; ctx.fillRect(-90, -40, 180, 26);
      furStrokes(ctx, a);
      ctx.restore();
      legAt(ctx, -46, -26, L[2], 26, 18, 14, '#eea79b', '#83564d', 14);
      legAt(ctx, 46, -24, L[3], 24, 17, 13, '#f2ada1', '#83564d', 13);
      tri(ctx, 60, -84, 78, -88, 80, -68, '#d98579');
      shadedEllipse(ctx, 62, -62, 32, 28, 0, ['#ffe6de', '#f5b1a5', '#c97c72']);
      // 鼻
      shadedEllipse(ctx, 88, -56, 10, 14, 0, ['#ffc9c2', '#f59c94', '#c46d66']);
      ctx.fillStyle = '#f9b1ab'; ellipsePath(ctx, 95, -56, 5.5, 12.5, 0); ctx.fill();
      ctx.fillStyle = '#8f4c4a'; ellipsePath(ctx, 96, -61, 1.7, 3, 0); ctx.fill(); ellipsePath(ctx, 96, -51, 1.7, 3, 0); ctx.fill();
      eyeAt(ctx, 74, -72, 3.3, P);
      ctx.strokeStyle = 'rgba(70,40,35,0.7)'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(71, -75); ctx.lineTo(69, -78); ctx.moveTo(74, -76); ctx.lineTo(73.5, -79.5); ctx.stroke();
      blushAt(ctx, 74, -56, 9, P);
      // 耳（手前、前にたれる）
      ctx.save(); ctx.translate(52, -84); ctx.rotate(Math.sin(t * 1.7 + a.seed) * 0.05 + (a.earFlick > 0 ? Math.sin(a.earFlick * 25) * 0.15 : 0));
      const eg = ctx.createLinearGradient(0, 0, 20, 18);
      eg.addColorStop(0, '#f8b9ae'); eg.addColorStop(1, '#d9877c');
      ctx.fillStyle = eg; ctx.beginPath(); ctx.moveTo(-4, 2); ctx.quadraticCurveTo(10, -10, 22, -4); ctx.quadraticCurveTo(26, 8, 20, 18); ctx.quadraticCurveTo(8, 10, -4, 2); ctx.fill();
      ctx.restore();
      if (P.mouth > 0.25) mouthAt(ctx, 82, -40, 9, P, true);
      else {
        ctx.strokeStyle = 'rgba(120,60,55,0.75)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(88, -42); ctx.quadraticCurveTo(80, -37, 73, -42); ctx.stroke();
      }
    },
  },

  cow: {
    id: 'cow', size: 5, power: 5, leanK: 0.4, front: 168, back: 128, top: 208, reach: 0.3, pivotX: -82, speed: 130, gait: 'walk',
    body: { x: -10, y: -128, rx: 112, ry: 50 }, furN: 30, furLight: 'rgba(255,255,255,0.3)', furDark: 'rgba(90,80,70,0.1)', furW: 1,
    draw(ctx, a, P, t) {
      const L = P.la;
      const sw = Math.sin(t * 1.4 + a.seed) * 6 + P.wag * Math.sin(t * 8) * 10;
      ctx.strokeStyle = '#e8e3dc'; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-118, -160); ctx.bezierCurveTo(-130, -140, -128 + sw * 0.5, -110, -126 + sw, -84); ctx.stroke();
      ctx.fillStyle = '#211d1b'; ellipsePath(ctx, -126 + sw, -78, 5.5, 10, sw * 0.02); ctx.fill();
      legAt(ctx, -82, -100, L[0], 100, 26, 16, '#b9b2a8', '#2e2621', 18, 0.1);
      legAt(ctx, 72, -96, L[1], 96, 24, 15, '#b9b2a8', '#2e2621', 17, -0.02);
      shadedEllipse(ctx, -10, -128, 112, 50, 0, ['#ffffff', '#f3f1ec', '#c3bcb3']);
      ctx.save(); ellipsePath(ctx, -10, -128, 112, 50); ctx.clip();
      shadedEllipse(ctx, -50, -152, 44, 30, 0.2, ['#45403d', '#211e1d', '#0e0d0c']);
      shadedEllipse(ctx, 26, -118, 30, 24, -0.2, ['#45403d', '#211e1d', '#0e0d0c']);
      shadedEllipse(ctx, -104, -116, 24, 32, 0.1, ['#45403d', '#211e1d', '#0e0d0c']);
      shadedEllipse(ctx, 70, -162, 26, 16, 0.1, ['#45403d', '#211e1d', '#0e0d0c']);
      furStrokes(ctx, a);
      const ug = ctx.createLinearGradient(0, -110, 0, -78);
      ug.addColorStop(0, 'rgba(110,100,90,0)'); ug.addColorStop(1, 'rgba(110,100,90,0.28)');
      ctx.fillStyle = ug; ctx.fillRect(-130, -110, 240, 34);
      ctx.restore();
      shadedEllipse(ctx, -50, -80, 16, 10, 0, ['#ffd8d0', '#f2aea4', '#c58077']);
      ctx.fillStyle = '#e99c92'; ellipsePath(ctx, -56, -70, 2.4, 4, 0); ctx.fill(); ellipsePath(ctx, -44, -70, 2.4, 4, 0); ctx.fill();
      shadedEllipse(ctx, -80, -118, 34, 40, 0, ['#ffffff', '#f2efea', '#c8c1b8']);
      ctx.save(); ellipsePath(ctx, -80, -118, 34, 40); ctx.clip();
      shadedEllipse(ctx, -98, -118, 20, 32, 0.1, ['#45403d', '#211e1d', '#0e0d0c']);
      ctx.restore();
      legAt(ctx, -80, -96, L[2], 96, 26, 16, '#f6f4f0', '#3a302a', 19, 0.11);
      legAt(ctx, 74, -94, L[3], 94, 24, 15, '#f6f4f0', '#3a302a', 18, -0.02);
      // 首
      shadedEllipse(ctx, 92, -144, 36, 38, 0.5, ['#ffffff', '#f1eee9', '#cbc4bb']);
      ctx.save(); ellipsePath(ctx, 92, -144, 36, 38, 0.5); ctx.clip();
      shadedEllipse(ctx, 104, -168, 22, 16, 0.3, ['#45403d', '#211e1d', '#0e0d0c']);
      ctx.restore();
      // 頭
      const chew = P.chew ? Math.sin(t * 5) * 1.5 : 0;
      ctx.save(); ctx.translate(130, -150); ctx.rotate(-0.55 + Math.sin(t * 0.9 + a.seed) * 0.03);
      shadedEllipse(ctx, -16, -26, 15, 7, -0.6, ['#3a3532', '#211e1d', '#0e0d0c']);
      ctx.strokeStyle = '#e4d6b8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-8, -36); ctx.quadraticCurveTo(-14, -46, -10, -52); ctx.stroke();
      shadedEllipse(ctx, 0, 0, 23, 40, 0, ['#ffffff', '#f2efea', '#c9c2b9']);
      ctx.save(); ellipsePath(ctx, 0, 0, 23, 40); ctx.clip();
      shadedEllipse(ctx, -10, -20, 19, 22, 0, ['#45403d', '#211e1d', '#0e0d0c']);
      ctx.restore();
      shadedEllipse(ctx, 3, 32 + chew * 0.3, 19, 14, 0, ['#ffdcd3', '#f0aea2', '#c17d72']);
      ctx.fillStyle = '#9a5a55'; ellipsePath(ctx, 13, 30, 2.4, 4, 0.5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)'; ellipsePath(ctx, -4, -6, 8, 14, 0); ctx.fill();
      eyeAt(ctx, 9, -6, 5.2, P);
      ctx.strokeStyle = 'rgba(20,15,10,0.8)'; ctx.lineWidth = 1;
      if (P.happy < 0.5) { ctx.beginPath(); ctx.moveTo(5, -11); ctx.lineTo(3, -14); ctx.moveTo(8, -12); ctx.lineTo(7.5, -15.5); ctx.stroke(); }
      blushAt(ctx, 10, 12, 9, P);
      // 耳（頭のうしろから横へ）
      ctx.save(); ctx.translate(-13, -27); ctx.rotate(0.62 + Math.sin(t * 2.1 + a.seed) * 0.08 + (a.earFlick > 0 ? Math.sin(a.earFlick * 25) * 0.2 : 0));
      ctx.fillStyle = '#1e1b1a';
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.quadraticCurveTo(-14, -9, -26, -2); ctx.quadraticCurveTo(-14, 7, 0, 5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e9a79e';
      ctx.beginPath(); ctx.moveTo(-3, -2); ctx.quadraticCurveTo(-13, -5, -21, -1); ctx.quadraticCurveTo(-13, 3, -3, 2); ctx.closePath(); ctx.fill();
      ctx.restore();
      if (P.mouth > 0.25) mouthAt(ctx, 2, 44, 12, P, true);
      ctx.restore();
    },
  },
};

// ---- 力の連鎖 ----
function linkMult(a, b) {
  let m = 1;
  if (isFriend(a, b)) m *= 2;
  if (Math.abs(SPECIES[a].size - SPECIES[b].size) >= 3) m *= 2;
  return m;
}
function chainScores(ids) {
  const out = []; let T = 0;
  for (let i = 0; i < ids.length; i++) {
    T += SPECIES[ids[i]].power;
    if (i > 0) T *= linkMult(ids[i - 1], ids[i]);
    out.push(T);
  }
  return out;
}
function bestScore(ids) {
  let best = 0;
  const perm = (arr, l) => {
    if (l === arr.length) { const s = chainScores(arr); best = Math.max(best, s[s.length - 1]); return; }
    for (let i = l; i < arr.length; i++) { [arr[l], arr[i]] = [arr[i], arr[l]]; perm(arr, l + 1); [arr[l], arr[i]] = [arr[i], arr[l]]; }
  };
  perm(ids.slice(), 0);
  return best;
}

// ---- 一匹ぶんの状態 ----
function createAnimal(id) {
  const sp = SPECIES[id];
  const a = {
    id, sp, x: 0, y: 0, tx: 0, ty: 0, face: 1, mode: 'wait', home: { x: 0, y: 0 },
    lean: 0, leanV: 0, leanT: 0, squash: 0, squashV: 0, squashT: 0, reach: 0, reachT: 0,
    jump: 0, jumpV: 0, rot: 0, rotV: 0, swing: 0, swingV: 0, vx: 0, vy: 0,
    legPhase: Math.random() * TAU, legAmp: 0, blink: 0, blinkT: rand(1, 4), happy: 0, happyT: 0,
    mouth: 0, mouthT: 0, glow: 0, wag: 0, seed: Math.random() * 100, kick: 0, dangle: 0, surprise: 0,
    earFlick: 0, chew: id === 'cow', idleT: rand(2, 5), fur: [], speedNow: 0, hopPh: 0, arrived: true,
  };
  const R = mulberry32(id.length * 977 + id.charCodeAt(0));
  const b = sp.body;
  for (let i = 0; i < (sp.furN || 30); i++) {
    const ang = R() * TAU, rr = Math.sqrt(R());
    const x = b.x + Math.cos(ang) * b.rx * rr * 0.95, y = b.y + Math.sin(ang) * b.ry * rr * 0.95;
    a.fur.push({ x, y, a: Math.PI + 0.25 + (R() - 0.5) * 0.5, l: (2 + R() * 4) * (b.rx / 50 + 0.4), light: R() < 0.55 });
  }
  return a;
}

function legAngles(a, P, t) {
  const out = [];
  const offs = [Math.PI, 0, 0, Math.PI];
  for (let i = 0; i < 4; i++) {
    const front = i % 2 === 1;
    let th = Math.sin(P.legPhase + offs[i]) * P.legAmp;
    if (front) th += P.reach * a.sp.reach;
    if (P.kick > 0) th = lerp(th, Math.sin(t * 13 + i * 1.9) * 0.7, P.kick);
    if (P.dangle > 0) th = lerp(th, -P.lean + Math.sin(t * 4 + i) * 0.12 + (front ? 0.1 : -0.1), P.dangle);
    out.push(th);
  }
  return out;
}

function drawAnimal(ctx, a, t) {
  const sp = a.sp;
  const P = {
    lean: a.lean * (a.mode === 'drag' ? 1 : (sp.leanK || 1)) + a.swing, squash: a.squash, reach: a.reach, legPhase: a.legPhase, legAmp: a.legAmp,
    blink: a.blink, happy: a.happy, mouth: a.mouth, wag: a.wag, kick: a.kick, dangle: a.dangle, surprise: a.surprise, chew: a.chew,
  };
  P.la = legAngles(a, P, t);
  ctx.save();
  ctx.translate(a.x, a.y - a.jump);
  ctx.scale(a.face, 1);
  if (a.rot) {
    const b = sp.body;
    const lift = lerp(-b.y, b.ry * 0.95, (1 - Math.cos(a.rot)) / 2);
    ctx.translate(b.x, -lift); ctx.rotate(a.rot); ctx.translate(-b.x, -b.y);
  }
  if (a.glow > 0.01) {
    const b = sp.body; const r = Math.max(b.rx, b.ry) * 1.7 + 20;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r);
    g.addColorStop(0, `rgba(255,214,120,${0.55 * a.glow})`); g.addColorStop(0.5, `rgba(255,190,90,${0.22 * a.glow})`); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // 体をそらす：後ろ足を支点に
  ctx.translate(sp.pivotX, 0); ctx.rotate(P.lean); ctx.translate(-sp.pivotX, 0);
  ctx.scale(1 + P.squash * 0.5, 1 - P.squash);
  sp.draw(ctx, a, P, t);
  ctx.restore();
}

function drawAnimalShadow(ctx, a, groundY) {
  const sp = a.sp;
  const h = Math.max(0, groundY - (a.y - a.jump));
  const k = clamp(1 - h / 260, 0.25, 1);
  const w = (sp.front + sp.back) * 0.5;
  const cx = a.x + a.face * (sp.front - sp.back) * 0.35 + 8;
  const g = ctx.createRadialGradient(cx, groundY, 0, cx, groundY, w * k);
  g.addColorStop(0, `rgba(35,22,12,${0.42 * k})`); g.addColorStop(0.6, `rgba(35,22,12,${0.2 * k})`); g.addColorStop(1, 'rgba(35,22,12,0)');
  ctx.save(); ctx.translate(0, groundY); ctx.scale(1, 0.16); ctx.translate(0, -groundY);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, groundY, w * k, 0, TAU); ctx.fill();
  ctx.restore();
}

function hitAnimal(a, x, y) {
  const sp = a.sp;
  const lx = (x - a.x) * a.face, ly = y - (a.y - a.jump);
  const w = sp.front + sp.back, h = sp.top;
  const padX = Math.max(16, (90 - w) / 2), padY = Math.max(14, (80 - h) / 2);
  return lx > -sp.back - padX && lx < sp.front + padX && ly > -h - padY && ly < padY;
}
