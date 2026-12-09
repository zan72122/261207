'use strict';
// ---------- 部屋（壁・床・窓・カーテン・光） ----------
const VW = 1600, VH = 1000, FLOOR_Y = 330;
function depthScale(y) { return 0.78 + 0.42 * (y - FLOOR_Y) / 670; }

const WIN = { x0: 338, x1: 822, y0: 34, y1: 284, gx0: 352, gx1: 808, gy0: 48, gy1: 270, mid: 580 };
const CURT = { top: 28, bot: 322, L: 294, R: 866, openL: 388, openR: 772, closedL: 579, closedR: 583 };
const VPT = { x: 800, y: -1150 };
const CLOCK = { x: 1010, y: 112, r: 50 };

let noisePat = null;
function makeNoisePattern(c) {
  const n = document.createElement('canvas');
  n.width = n.height = 128;
  const x = n.getContext('2d');
  const im = x.createImageData(128, 128);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = 90 + Math.random() * 165;
    im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  return c.createPattern(n, 'repeat');
}

// ---------- 背景（静止部分）を一枚に焼く ----------
function buildBackground(b, L, R, T, B) {
  noisePat = makeNoisePattern(b);
  drawWall(b, L, R, T);
  drawOutsideStatic(b);
  drawFloor(b, L, R, B);
  drawBaseboard(b, L, R);
  drawPlant(b);
  drawShelf(b);
  drawDrawings(b);
  drawBunting(b);
  drawClockFace(b);
}

function drawWall(b, L, R, T) {
  const top = Math.min(T, -60);
  // 天井
  if (T < -40) {
    const cg = b.createLinearGradient(0, T, 0, -40);
    cg.addColorStop(0, '#d8d2c6'); cg.addColorStop(1, '#ece6da');
    b.fillStyle = cg; b.fillRect(L, T, R - L, -40 - T);
  }
  const g = b.createLinearGradient(0, -40, 0, FLOOR_Y);
  g.addColorStop(0, '#d6c8b1'); g.addColorStop(0.18, '#e6dbc7'); g.addColorStop(1, '#efe5d3');
  b.fillStyle = g; b.fillRect(L, -40, R - L, FLOOR_Y + 44);
  // 回り縁
  b.fillStyle = '#cdbb9d'; b.fillRect(L, -44, R - L, 6);
  // 窓からの光が壁を照らす
  const rg = b.createRadialGradient(580, 170, 40, 580, 170, 620);
  rg.addColorStop(0, 'rgba(255,244,222,0.45)'); rg.addColorStop(1, 'rgba(255,244,222,0)');
  b.fillStyle = rg; b.fillRect(L, top, R - L, FLOOR_Y - top);
  // 紙のような質感
  b.save(); b.globalAlpha = 0.035; b.fillStyle = noisePat; b.fillRect(L, top, R - L, FLOOR_Y - top); b.restore();
  // 腰壁（木の板）
  const wy0 = 232, wy1 = 320;
  const segs = [[L, 326], [834, R]];
  for (const [xa, xb] of segs) {
    if (xb <= xa) continue;
    const wg = b.createLinearGradient(0, wy0, 0, wy1);
    wg.addColorStop(0, '#dcc19a'); wg.addColorStop(1, '#cfb088');
    b.fillStyle = wg; b.fillRect(xa, wy0, xb - xa, wy1 - wy0);
    for (let x = Math.floor(xa / 26) * 26; x < xb; x += 26) {
      if (x <= xa) continue;
      b.fillStyle = 'rgba(110,75,40,0.22)'; b.fillRect(x, wy0, 1.2, wy1 - wy0);
      b.fillStyle = 'rgba(255,240,215,0.25)'; b.fillRect(x + 1.2, wy0, 1, wy1 - wy0);
    }
    b.save(); b.globalAlpha = 0.05; b.fillStyle = noisePat; b.fillRect(xa, wy0, xb - xa, wy1 - wy0); b.restore();
    // 笠木
    b.fillStyle = '#c29d6e'; b.fillRect(xa, wy0 - 7, xb - xa, 8);
    b.fillStyle = 'rgba(255,240,210,0.6)'; b.fillRect(xa, wy0 - 7, xb - xa, 1.5);
    b.fillStyle = 'rgba(60,35,15,0.18)'; b.fillRect(xa, wy0 + 1, xb - xa, 3);
  }
}

function drawFloor(b, L, R, B) {
  const rng = mulberry32(20261209);
  const wBack = 56;
  const xAt = (xb, y) => VPT.x + (xb - VPT.x) * (y - VPT.y) / (FLOOR_Y - VPT.y);
  b.fillStyle = '#b9895a';
  b.fillRect(L, FLOOR_Y, R - L, B - FLOOR_Y);
  for (let i = -70; i <= 70; i++) {
    const xb0 = VPT.x + i * wBack, xb1 = xb0 + wBack;
    if (Math.max(xAt(xb1, B), xAt(xb1, FLOOR_Y)) < L - 20) continue;
    if (Math.min(xAt(xb0, B), xAt(xb0, FLOOR_Y)) > R + 20) continue;
    let y = FLOOR_Y - rng() * 400;
    while (y < B) {
      const len = (300 + rng() * 500) * depthScale(Math.max(y, FLOOR_Y));
      const ya = Math.max(y, FLOOR_Y), yb = Math.min(y + len, B + 10);
      if (yb > ya) {
        const tone = rng();
        const r = 180 + tone * 30, gg = 131 + tone * 24, bb = 84 + tone * 18;
        b.fillStyle = 'rgb(' + (r | 0) + ',' + (gg | 0) + ',' + (bb | 0) + ')';
        b.beginPath();
        b.moveTo(xAt(xb0, ya), ya); b.lineTo(xAt(xb1, ya), ya); b.lineTo(xAt(xb1, yb), yb); b.lineTo(xAt(xb0, yb), yb);
        b.closePath(); b.fill();
        b.save(); b.clip();
        // 木目
        const ng = 3 + Math.floor(rng() * 4);
        for (let gI = 0; gI < ng; gI++) {
          const f = 0.1 + rng() * 0.8, ph = rng() * 10, amp = 0.02 + rng() * 0.05;
          b.strokeStyle = 'rgba(95,58,28,' + (0.07 + rng() * 0.1).toFixed(3) + ')';
          b.lineWidth = 0.5 + rng() * 1.4;
          b.beginPath();
          const steps = 14;
          for (let s = 0; s <= steps; s++) {
            const yy = lerp(ya, yb, s / steps);
            const xx = lerp(xAt(xb0, yy), xAt(xb1, yy), f + Math.sin(yy * 0.018 + ph) * amp);
            if (s) b.lineTo(xx, yy); else b.moveTo(xx, yy);
          }
          b.stroke();
        }
        if (rng() < 0.12) {
          const ky = lerp(ya, yb, 0.2 + rng() * 0.6), kf = 0.3 + rng() * 0.4;
          const kx = lerp(xAt(xb0, ky), xAt(xb1, ky), kf);
          softEllipse(b, kx, ky, 5 * depthScale(ky), 9 * depthScale(ky), '90,55,25', 0.35);
        }
        // 光沢の筋
        const sg = b.createLinearGradient(xAt(xb0, ya), 0, xAt(xb1, ya), 0);
        sg.addColorStop(0, 'rgba(255,235,200,0)'); sg.addColorStop(0.5, 'rgba(255,235,200,0.06)'); sg.addColorStop(1, 'rgba(255,235,200,0)');
        b.fillStyle = sg; b.fillRect(L, ya, R - L, yb - ya);
        b.restore();
        b.strokeStyle = 'rgba(70,40,18,0.38)'; b.lineWidth = 1.1;
        b.beginPath(); b.moveTo(xAt(xb0, yb), yb); b.lineTo(xAt(xb1, yb), yb); b.stroke();
      }
      y += len;
    }
    b.strokeStyle = 'rgba(62,36,16,0.45)'; b.lineWidth = 1.2;
    b.beginPath(); b.moveTo(xAt(xb0, FLOOR_Y), FLOOR_Y); b.lineTo(xAt(xb0, B), B); b.stroke();
  }
  // 質感
  b.save(); b.globalAlpha = 0.04; b.fillStyle = noisePat; b.fillRect(L, FLOOR_Y, R - L, B - FLOOR_Y); b.restore();
  // 壁際の陰
  let g = b.createLinearGradient(0, FLOOR_Y, 0, FLOOR_Y + 140);
  g.addColorStop(0, 'rgba(50,28,12,0.38)'); g.addColorStop(1, 'rgba(50,28,12,0)');
  b.fillStyle = g; b.fillRect(L, FLOOR_Y, R - L, 140);
  // 窓の映り込み（ニスの艶）
  b.save();
  b.globalCompositeOperation = 'screen';
  softEllipse(b, 640, 420, 420, 120, '255,236,205', 0.28);
  b.restore();
  // 手前は少し暗く
  g = b.createLinearGradient(0, 760, 0, Math.max(B, 1000));
  g.addColorStop(0, 'rgba(40,22,10,0)'); g.addColorStop(1, 'rgba(40,22,10,0.22)');
  b.fillStyle = g; b.fillRect(L, 760, R - L, Math.max(B, 1000) - 760);
}

function drawBaseboard(b, L, R) {
  b.fillStyle = '#9c7349'; b.fillRect(L, 318, R - L, 13);
  b.fillStyle = 'rgba(255,230,190,0.45)'; b.fillRect(L, 318, R - L, 1.5);
  b.fillStyle = 'rgba(40,20,5,0.25)'; b.fillRect(L, 329, R - L, 2);
}

// 窓の外（静止部分：空・遠景・フェンス）
function drawOutsideStatic(b) {
  b.save();
  b.beginPath(); b.rect(WIN.gx0, WIN.gy0, WIN.gx1 - WIN.gx0, WIN.gy1 - WIN.gy0); b.clip();
  const g = b.createLinearGradient(0, WIN.gy0, 0, WIN.gy1);
  g.addColorStop(0, '#86c0ea'); g.addColorStop(0.7, '#c4e3f4'); g.addColorStop(1, '#e2f1f6');
  b.fillStyle = g; b.fillRect(WIN.gx0, WIN.gy0, WIN.gx1 - WIN.gx0, WIN.gy1 - WIN.gy0);
  const sg = b.createRadialGradient(330, 30, 10, 330, 30, 320);
  sg.addColorStop(0, 'rgba(255,250,230,0.9)'); sg.addColorStop(1, 'rgba(255,250,230,0)');
  b.fillStyle = sg; b.fillRect(WIN.gx0, WIN.gy0, WIN.gx1 - WIN.gx0, WIN.gy1 - WIN.gy0);
  // 遠くの家並み
  const houses = [[352, 218, 70, '#b9c4cf', '#8f9fb0'], [416, 206, 58, '#d2c7bb', '#a2897a'], [470, 222, 80, '#c6cfd3', '#8d9aa5'],
    [548, 210, 64, '#d8cfc4', '#9b8173'], [606, 226, 90, '#c9d1d6', '#97a3ad'], [690, 214, 60, '#d0c6bc', '#9a8a7e']];
  for (const [x, y, w, wall, roof] of houses) {
    b.fillStyle = wall; b.fillRect(x, y, w, 80);
    b.fillStyle = roof;
    b.beginPath(); b.moveTo(x - 6, y + 2); b.lineTo(x + w / 2, y - 18); b.lineTo(x + w + 6, y + 2); b.closePath(); b.fill();
    b.fillStyle = 'rgba(120,150,175,0.5)';
    for (let wx = x + 8; wx < x + w - 12; wx += 20) b.fillRect(wx, y + 14, 10, 10);
  }
  // 霞
  const hz = b.createLinearGradient(0, 190, 0, 270);
  hz.addColorStop(0, 'rgba(220,236,245,0.55)'); hz.addColorStop(1, 'rgba(220,236,245,0.2)');
  b.fillStyle = hz; b.fillRect(WIN.gx0, 190, WIN.gx1 - WIN.gx0, 80);
  // 生け垣
  for (let x = WIN.gx0 - 10; x < WIN.gx1 + 10; x += 16) {
    const r = 14 + (Math.sin(x * 0.7) * 0.5 + 0.5) * 6;
    const hg = b.createRadialGradient(x - 3, 246 - 4, 2, x, 248, r);
    hg.addColorStop(0, '#7fa85a'); hg.addColorStop(1, '#4b733a');
    b.fillStyle = hg; b.beginPath(); b.arc(x, 252, r, 0, TAU); b.fill();
  }
  // フェンス
  b.fillStyle = '#e8e4dc';
  b.fillRect(WIN.gx0, 238, WIN.gx1 - WIN.gx0, 4);
  b.fillRect(WIN.gx0, 256, WIN.gx1 - WIN.gx0, 4);
  for (let x = WIN.gx0 + 6; x < WIN.gx1; x += 22) { b.fillStyle = '#ece8e0'; b.fillRect(x, 232, 5, 40); b.fillStyle = 'rgba(0,0,0,0.08)'; b.fillRect(x + 4, 232, 1, 40); }
  b.restore();
}

function drawPlant(b) {
  const px = 236, py = 352;
  softEllipse(b, px + 10, py + 2, 46, 10, '40,20,8', 0.35);
  // 葉
  const leaves = [[-30, -70, -0.9], [-8, -92, -0.3], [18, -88, 0.3], [34, -64, 0.9], [-40, -42, -1.3], [44, -38, 1.3], [0, -110, 0], [-22, -100, -0.6], [26, -106, 0.5]];
  for (const [dx, dy, a] of leaves) {
    b.save(); b.translate(px + dx * 0.5, py - 60); b.rotate(a * 0.5);
    b.strokeStyle = '#4f7a35'; b.lineWidth = 2; b.beginPath(); b.moveTo(0, 0); b.quadraticCurveTo(dx * 0.2, dy * 0.4, dx * 0.5, dy * 0.75 + 30); b.stroke();
    b.restore();
    b.save(); b.translate(px + dx, py - 60 + dy * 0.75 + 30); b.rotate(a);
    const lg = b.createLinearGradient(-12, -18, 12, 18);
    lg.addColorStop(0, '#8cc265'); lg.addColorStop(1, '#3f6e2c');
    b.fillStyle = lg;
    b.beginPath(); b.moveTo(0, 16); b.bezierCurveTo(-16, 4, -14, -16, 0, -20); b.bezierCurveTo(14, -16, 16, 4, 0, 16); b.fill();
    b.strokeStyle = 'rgba(230,255,200,0.35)'; b.lineWidth = 1; b.beginPath(); b.moveTo(0, 14); b.lineTo(0, -16); b.stroke();
    b.restore();
  }
  // 鉢
  const pg = b.createLinearGradient(px - 30, 0, px + 30, 0);
  pg.addColorStop(0, '#d98d5f'); pg.addColorStop(0.4, '#c8754a'); pg.addColorStop(1, '#94512e');
  b.fillStyle = pg;
  b.beginPath(); b.moveTo(px - 30, py - 56); b.lineTo(px + 30, py - 56); b.lineTo(px + 22, py); b.lineTo(px - 22, py); b.closePath(); b.fill();
  b.fillStyle = '#d4875a'; roundRect(b, px - 34, py - 62, 68, 10, 3); b.fill();
  b.fillStyle = 'rgba(255,220,190,0.35)'; b.fillRect(px - 32, py - 61, 64, 2);
}

function drawShelf(b) {
  const x0 = 1176, x1 = 1534, yTop = 190, yFront = 202, yBot = 346;
  softEllipse(b, (x0 + x1) / 2, yBot + 2, 200, 14, '40,20,8', 0.4);
  // 天板
  b.fillStyle = '#e2c49b';
  b.beginPath(); b.moveTo(x0 + 8, yTop); b.lineTo(x1 - 8, yTop); b.lineTo(x1, yFront); b.lineTo(x0, yFront); b.closePath(); b.fill();
  // 前面
  const fg = b.createLinearGradient(0, yFront, 0, yBot);
  fg.addColorStop(0, '#d2ad7e'); fg.addColorStop(1, '#bf9667');
  b.fillStyle = fg; b.fillRect(x0, yFront, x1 - x0, yBot - yFront);
  b.save(); b.globalAlpha = 0.06; b.fillStyle = noisePat; b.fillRect(x0, yFront, x1 - x0, yBot - yFront); b.restore();
  // 棚の区画
  const cols = 3, rows = 2, pad = 9;
  const cw = (x1 - x0 - pad * (cols + 1)) / cols, ch = (yBot - yFront - 14 - pad * (rows + 1)) / rows;
  const rng = mulberry32(77);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cx = x0 + pad + c * (cw + pad), cy = yFront + pad + r * (ch + pad);
    const ig = b.createLinearGradient(0, cy, 0, cy + ch);
    ig.addColorStop(0, '#6f4f33'); ig.addColorStop(1, '#8c6644');
    b.fillStyle = ig; b.fillRect(cx, cy, cw, ch);
    b.fillStyle = 'rgba(0,0,0,0.25)'; b.fillRect(cx, cy, cw, 6);
    const kind = (r * cols + c) % 3;
    if (kind === 0 || (r === 1 && c === 2)) {
      // 絵本
      let bx = cx + 6;
      while (bx < cx + cw - 12) {
        const bw = 8 + rng() * 9, bh = ch * (0.62 + rng() * 0.3);
        const cols2 = ['#e2574c', '#f0b43c', '#4f8fd6', '#5db36a', '#f08aa6', '#8c6bd1', '#f5f0e6', '#3dbab0'];
        const col = cols2[Math.floor(rng() * cols2.length)];
        const tilt = rng() < 0.15 ? 0.12 : 0;
        b.save(); b.translate(bx, cy + ch); b.rotate(tilt);
        b.fillStyle = col; b.fillRect(0, -bh, bw, bh);
        b.fillStyle = 'rgba(255,255,255,0.25)'; b.fillRect(1, -bh, 1.5, bh);
        b.fillStyle = 'rgba(0,0,0,0.18)'; b.fillRect(bw - 1.5, -bh, 1.5, bh);
        b.fillStyle = 'rgba(255,255,255,0.5)'; b.fillRect(2, -bh * 0.75, bw - 4, 2);
        b.restore();
        bx += bw + 1;
      }
    } else if (kind === 1) {
      // かご
      const bx = cx + 6, by = cy + ch * 0.25, bw = cw - 12, bh = ch * 0.75;
      b.fillStyle = '#d8b47c'; roundRect(b, bx, by, bw, bh, 5); b.fill();
      b.strokeStyle = 'rgba(120,80,40,0.35)'; b.lineWidth = 1;
      for (let yy = by + 5; yy < by + bh; yy += 6) { b.beginPath(); b.moveTo(bx + 2, yy); b.lineTo(bx + bw - 2, yy); b.stroke(); }
      for (let xx = bx + 6; xx < bx + bw; xx += 9) { b.beginPath(); b.moveTo(xx, by + 2); b.lineTo(xx, by + bh - 2); b.stroke(); }
      b.fillStyle = 'rgba(255,240,200,0.4)'; b.fillRect(bx + 2, by + 1, bw - 4, 2);
      // かごからのぞくおもちゃ
      b.fillStyle = '#e65d4f'; b.beginPath(); b.arc(bx + bw * 0.3, by + 2, 8, Math.PI, 0); b.fill();
      b.fillStyle = '#4aa3df'; b.fillRect(bx + bw * 0.55, by - 9, 14, 11);
    } else {
      // ぬいぐるみ（うさぎ）とブロック箱
      const bx = cx + cw * 0.5, by = cy + ch;
      b.fillStyle = '#f4efe8';
      b.beginPath(); b.ellipse(bx, by - 16, 15, 16, 0, 0, TAU); b.fill();
      b.beginPath(); b.ellipse(bx, by - 38, 12, 11, 0, 0, TAU); b.fill();
      b.beginPath(); b.ellipse(bx - 6, by - 58, 4, 12, -0.15, 0, TAU); b.fill();
      b.beginPath(); b.ellipse(bx + 6, by - 58, 4, 12, 0.15, 0, TAU); b.fill();
      b.fillStyle = '#f2b9c3';
      b.beginPath(); b.ellipse(bx - 6, by - 58, 2, 8, -0.15, 0, TAU); b.fill();
      b.beginPath(); b.ellipse(bx + 6, by - 58, 2, 8, 0.15, 0, TAU); b.fill();
      b.fillStyle = '#3a2a22'; b.beginPath(); b.arc(bx - 4, by - 40, 1.6, 0, TAU); b.arc(bx + 4, by - 40, 1.6, 0, TAU); b.fill();
      b.fillStyle = 'rgba(0,0,0,0.12)'; b.beginPath(); b.ellipse(bx + 6, by - 14, 9, 14, 0, 0, TAU); b.fill();
    }
  }
  // 天板の上：鉢と車
  b.fillStyle = '#4a9bd8'; roundRect(b, 1220, yTop - 14, 34, 14, 4); b.fill();
  b.fillStyle = '#9fd1f2'; b.fillRect(1226, yTop - 12, 12, 6);
  b.fillStyle = '#333'; b.beginPath(); b.arc(1228, yTop, 4.5, 0, TAU); b.arc(1247, yTop, 4.5, 0, TAU); b.fill();
  b.fillStyle = '#c8754a'; b.beginPath(); b.moveTo(1470, yTop - 26); b.lineTo(1500, yTop - 26); b.lineTo(1496, yTop + 2); b.lineTo(1474, yTop + 2); b.closePath(); b.fill();
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.45;
    b.fillStyle = i % 2 ? '#5f9a3e' : '#7db556';
    b.beginPath(); b.ellipse(1485 + Math.cos(a) * 16, yTop - 34 + Math.sin(a) * 14, 8, 5, a, 0, TAU); b.fill();
  }
  // 側面のハイライト
  b.fillStyle = 'rgba(255,240,215,0.35)'; b.fillRect(x0, yFront, x1 - x0, 2);
  b.fillStyle = 'rgba(60,35,15,0.3)'; b.fillRect(x1 - 3, yFront, 3, yBot - yFront);
}

function drawDrawings(b) {
  const pics = [
    { x: 46, y: 60, w: 118, h: 90, r: -0.035, kind: 'sun' },
    { x: 180, y: 96, w: 106, h: 84, r: 0.04, kind: 'house' },
    { x: 1090, y: 62, w: 96, h: 74, r: 0.03, kind: 'fish' },
    { x: 1270, y: 48, w: 110, h: 84, r: -0.03, kind: 'rainbow' },
    { x: 1412, y: 92, w: 96, h: 76, r: 0.05, kind: 'flower' },
  ];
  for (const p of pics) {
    b.save();
    b.translate(p.x + p.w / 2, p.y + p.h / 2); b.rotate(p.r);
    b.fillStyle = 'rgba(60,40,20,0.18)'; b.fillRect(-p.w / 2 + 3, -p.h / 2 + 4, p.w, p.h);
    b.fillStyle = '#fbf8f1'; b.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    b.save(); b.globalAlpha = 0.05; b.fillStyle = noisePat; b.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); b.restore();
    b.lineCap = 'round'; b.lineJoin = 'round';
    const cray = (col, w) => { b.strokeStyle = col; b.lineWidth = w || 3; };
    const W2 = p.w / 2, H2 = p.h / 2;
    if (p.kind === 'sun') {
      b.fillStyle = 'rgba(245,170,40,0.85)'; b.beginPath(); b.arc(-W2 + 30, -H2 + 26, 14, 0, TAU); b.fill();
      cray('rgba(240,150,30,0.9)', 2.5);
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; b.beginPath(); b.moveTo(-W2 + 30 + Math.cos(a) * 18, -H2 + 26 + Math.sin(a) * 18); b.lineTo(-W2 + 30 + Math.cos(a) * 25, -H2 + 26 + Math.sin(a) * 25); b.stroke(); }
      cray('rgba(70,160,70,0.9)', 3); b.beginPath(); b.moveTo(20, H2 - 8); b.lineTo(22, -2); b.stroke();
      b.fillStyle = 'rgba(235,80,110,0.85)';
      for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.beginPath(); b.arc(22 + Math.cos(a) * 9, -8 + Math.sin(a) * 9, 6, 0, TAU); b.fill(); }
      b.fillStyle = 'rgba(250,210,60,0.95)'; b.beginPath(); b.arc(22, -8, 5, 0, TAU); b.fill();
      cray('rgba(80,170,80,0.7)', 4); b.beginPath(); b.moveTo(-W2 + 6, H2 - 6); b.lineTo(W2 - 6, H2 - 6); b.stroke();
    } else if (p.kind === 'house') {
      b.fillStyle = 'rgba(240,200,120,0.85)'; b.fillRect(-26, -6, 46, 34);
      b.fillStyle = 'rgba(220,70,60,0.85)'; b.beginPath(); b.moveTo(-32, -4); b.lineTo(-3, -30); b.lineTo(26, -4); b.closePath(); b.fill();
      b.fillStyle = 'rgba(120,80,50,0.85)'; b.fillRect(-6, 10, 12, 18);
      b.fillStyle = 'rgba(90,160,220,0.85)'; b.fillRect(-20, 2, 10, 9);
      cray('rgba(70,140,230,0.7)', 3); b.beginPath(); b.arc(W2 - 22, -H2 + 20, 9, 0, TAU); b.stroke();
    } else if (p.kind === 'fish') {
      b.fillStyle = 'rgba(90,170,230,0.35)'; b.fillRect(-W2 + 4, -H2 + 4, p.w - 8, p.h - 8);
      b.fillStyle = 'rgba(245,130,60,0.9)'; b.beginPath(); b.ellipse(-4, 2, 22, 13, 0, 0, TAU); b.fill();
      b.beginPath(); b.moveTo(16, 2); b.lineTo(32, -10); b.lineTo(32, 14); b.closePath(); b.fill();
      b.fillStyle = '#333'; b.beginPath(); b.arc(-16, -1, 2.5, 0, TAU); b.fill();
      cray('rgba(255,255,255,0.8)', 2); b.beginPath(); b.arc(-30, -22, 4, 0, TAU); b.stroke(); b.beginPath(); b.arc(-24, -30, 3, 0, TAU); b.stroke();
    } else if (p.kind === 'rainbow') {
      const cs = ['rgba(230,70,70,0.85)', 'rgba(245,160,50,0.85)', 'rgba(245,220,70,0.85)', 'rgba(90,190,90,0.85)', 'rgba(70,140,230,0.85)', 'rgba(140,90,200,0.85)'];
      cs.forEach((c, i) => { cray(c, 5); b.beginPath(); b.arc(0, H2 - 6, 42 - i * 5.5, Math.PI, 0); b.stroke(); });
      b.fillStyle = 'rgba(255,255,255,0.95)';
      b.beginPath(); b.arc(-38, H2 - 10, 9, 0, TAU); b.arc(-28, H2 - 12, 8, 0, TAU); b.arc(30, H2 - 10, 9, 0, TAU); b.arc(40, H2 - 12, 7, 0, TAU); b.fill();
    } else if (p.kind === 'flower') {
      for (let k = 0; k < 3; k++) {
        const fx = -26 + k * 26, fy = -6 + (k % 2) * 10;
        cray('rgba(70,150,70,0.85)', 2.5); b.beginPath(); b.moveTo(fx, fy); b.lineTo(fx, H2 - 6); b.stroke();
        const col = ['rgba(240,110,150,0.9)', 'rgba(250,200,60,0.9)', 'rgba(150,110,220,0.9)'][k];
        b.fillStyle = col;
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.beginPath(); b.arc(fx + Math.cos(a) * 7, fy + Math.sin(a) * 7, 5, 0, TAU); b.fill(); }
        b.fillStyle = 'rgba(255,240,160,1)'; b.beginPath(); b.arc(fx, fy, 4, 0, TAU); b.fill();
      }
    }
    // マスキングテープ
    b.fillStyle = 'rgba(250,220,150,0.75)';
    b.save(); b.translate(-W2 + 6, -H2 + 2); b.rotate(-0.6); b.fillRect(-10, -4, 22, 8); b.restore();
    b.save(); b.translate(W2 - 6, -H2 + 2); b.rotate(0.6); b.fillRect(-12, -4, 22, 8); b.restore();
    b.restore();
  }
}

function drawBunting(b) {
  const spans = [[-20, 10, 300, 18], [300, 18, 330, 16]];
  const cols = ['#f28b82', '#fbcf6b', '#8fd18f', '#86c1f0', '#c3a5ec', '#f7a8c8'];
  let ci = 0;
  for (const [x0, y0, x1, y1] of spans) {
    const n = 7;
    b.strokeStyle = 'rgba(120,100,80,0.7)'; b.lineWidth = 1.2;
    b.beginPath();
    for (let i = 0; i <= 20; i++) { const t = i / 20; const x = lerp(x0, x1, t), y = lerp(y0, y1, t) + Math.sin(t * Math.PI) * 18; if (i) b.lineTo(x, y); else b.moveTo(x, y); }
    b.stroke();
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n; const x = lerp(x0, x1, t), y = lerp(y0, y1, t) + Math.sin(t * Math.PI) * 18;
      b.fillStyle = cols[ci++ % cols.length];
      b.beginPath(); b.moveTo(x - 12, y); b.lineTo(x + 12, y); b.lineTo(x, y + 22); b.closePath(); b.fill();
      b.fillStyle = 'rgba(255,255,255,0.25)'; b.beginPath(); b.moveTo(x - 12, y); b.lineTo(x - 2, y); b.lineTo(x - 1, y + 16); b.closePath(); b.fill();
    }
  }
}

function drawClockFace(b) {
  const { x, y, r } = CLOCK;
  softEllipse(b, x + 4, y + 6, r + 10, r + 10, '60,40,20', 0.25);
  const rg = b.createLinearGradient(x - r, y - r, x + r, y + r);
  rg.addColorStop(0, '#e9c995'); rg.addColorStop(1, '#a87b4b');
  b.fillStyle = rg; b.beginPath(); b.arc(x, y, r + 6, 0, TAU); b.fill();
  const fg = b.createRadialGradient(x - 12, y - 14, 4, x, y, r);
  fg.addColorStop(0, '#ffffff'); fg.addColorStop(1, '#ece7dc');
  b.fillStyle = fg; b.beginPath(); b.arc(x, y, r, 0, TAU); b.fill();
  b.strokeStyle = 'rgba(0,0,0,0.12)'; b.lineWidth = 2; b.beginPath(); b.arc(x, y, r - 1, 0, TAU); b.stroke();
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * TAU; const big = i % 5 === 0;
    const r0 = r - (big ? 11 : 5), r1 = r - 3;
    b.strokeStyle = big ? '#3a3330' : 'rgba(60,50,45,0.5)'; b.lineWidth = big ? 3 : 1;
    b.beginPath(); b.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); b.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); b.stroke();
  }
}

function drawClockHands(c) {
  const { x, y, r } = CLOCK;
  const d = new Date();
  const ms = d.getMilliseconds();
  const sec = d.getSeconds() + Math.min(1, ms / 120) + (ms < 240 ? Math.sin(ms / 240 * Math.PI) * 0.06 : 0) - 1 + (ms >= 120 ? 1 : 0) * 0;
  const s2 = d.getSeconds() + (ms < 140 ? easeOutBack(ms / 140) - 1 : 0);
  const min = d.getMinutes() + d.getSeconds() / 60;
  const hr = (d.getHours() % 12) + min / 60;
  const hand = (ang, len, w, col, back) => {
    const a = ang - Math.PI / 2;
    c.strokeStyle = 'rgba(0,0,0,0.15)'; c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - Math.cos(a) * back + 2, y - Math.sin(a) * back + 3); c.lineTo(x + Math.cos(a) * len + 2, y + Math.sin(a) * len + 3); c.stroke();
    c.strokeStyle = col;
    c.beginPath(); c.moveTo(x - Math.cos(a) * back, y - Math.sin(a) * back); c.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); c.stroke();
  };
  void sec;
  hand(hr / 12 * TAU, r * 0.5, 5, '#2f2a28', 6);
  hand(min / 60 * TAU, r * 0.75, 3.5, '#2f2a28', 7);
  hand(s2 / 60 * TAU, r * 0.82, 1.4, '#d9433a', 12);
  c.fillStyle = '#d9433a'; c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill();
  // ガラスの反射
  const gg = c.createLinearGradient(x - r, y - r, x + r * 0.2, y + r * 0.2);
  gg.addColorStop(0, 'rgba(255,255,255,0.35)'); gg.addColorStop(0.5, 'rgba(255,255,255,0)');
  c.fillStyle = gg; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

// ---------- 窓の外（動く部分） ----------
const TREE = [];
(function initTree() {
  const rng = mulberry32(5);
  for (let i = 0; i < 26; i++) {
    const a = rng() * TAU;
    const rr = Math.sqrt(rng());
    TREE.push({ x: 735 + Math.cos(a) * 95 * rr, y: 98 + Math.sin(a) * 70 * rr, r: 22 + rng() * 18, ph: rng() * 6, dark: rng() });
  }
  TREE.sort((a, b) => a.y - b.y);
})();
const CLOUDS = [{ x: 380, y: 92, s: 1.0 }, { x: 560, y: 70, s: 0.7 }, { x: 820, y: 120, s: 0.85 }];

const bird = { state: 'away', t: 0, next: 6, x: 0, y: 0, hop: 0, peck: 0, face: 1 };
const BRANCH = { x0: 700, y0: 198, x1: 790, y1: 184 };

function updateBird(dt, allowed) {
  bird.t += dt;
  if (bird.state === 'away') {
    if (allowed && bird.t > bird.next) { bird.state = 'in'; bird.t = 0; bird.face = -1; }
  } else if (bird.state === 'in') {
    if (bird.t > 1.0) { bird.state = 'perch'; bird.t = 0; bird.stay = rand(5, 9); bird.nextChirp = 0.6; }
  } else if (bird.state === 'perch') {
    bird.nextChirp -= dt;
    if (bird.nextChirp < 0) { if (allowed) Snd.chirp(); bird.nextChirp = rand(1.4, 3); bird.peck = 0.4; }
    bird.peck = Math.max(0, bird.peck - dt);
    if (Math.random() < dt * 0.6) bird.face *= -1;
    if (bird.t > bird.stay || !allowed) { bird.state = 'out'; bird.t = 0; }
  } else if (bird.state === 'out') {
    if (bird.t > 1.0) { bird.state = 'away'; bird.t = 0; bird.next = rand(10, 18); }
  }
}
function birdScare() { if (bird.state === 'perch' || bird.state === 'in') { bird.state = 'out'; bird.t = 0; Snd.chirp(); } }

function drawBird(c, t) {
  if (bird.state === 'away') return;
  const px = 728, py = BRANCH.y0 - 4 + (728 - BRANCH.x0) / (BRANCH.x1 - BRANCH.x0) * (BRANCH.y1 - BRANCH.y0);
  let x = px, y = py, flap = 0;
  if (bird.state === 'in') { const u = easeOut(bird.t / 1.0); x = lerp(px - 220, px, u); y = lerp(py - 90, py, u) - Math.sin(u * Math.PI) * 20; flap = 1; }
  if (bird.state === 'out') { const u = easeIn(bird.t / 1.0); x = lerp(px, px - 260, u); y = lerp(py, py - 120, u); flap = 1; }
  if (bird.state === 'perch') { y -= Math.abs(Math.sin(bird.t * 3)) < 0.05 ? 2 : 0; }
  c.save(); c.translate(x, y); c.scale(bird.state === 'perch' ? bird.face : -1, 1);
  const pk = bird.peck > 0 ? Math.sin(bird.peck * 20) * 0.3 : 0;
  c.fillStyle = '#8a6142'; c.beginPath(); c.ellipse(0, 0, 9, 6.5, -0.2, 0, TAU); c.fill();
  c.fillStyle = '#e9dcc8'; c.beginPath(); c.ellipse(1, 2.5, 6, 3.5, -0.2, 0, TAU); c.fill();
  c.fillStyle = '#6e4a30'; c.beginPath(); c.moveTo(-7, -1); c.lineTo(-15, -4 + Math.sin(t * 8) * 1); c.lineTo(-14, 1); c.closePath(); c.fill();
  c.save(); c.translate(7, -4); c.rotate(pk);
  c.fillStyle = '#7a4f30'; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill();
  c.fillStyle = '#f3ece0'; c.beginPath(); c.arc(1.5, 1.8, 2.6, 0, TAU); c.fill();
  c.fillStyle = '#222'; c.beginPath(); c.arc(1.8, 1.8, 1.2, 0, TAU); c.fill();
  c.fillStyle = '#111'; c.beginPath(); c.arc(2, -1, 1, 0, TAU); c.fill();
  c.fillStyle = '#3a2a1e'; c.beginPath(); c.moveTo(4.5, -1); c.lineTo(8, 0); c.lineTo(4.5, 1); c.closePath(); c.fill();
  c.restore();
  if (flap) {
    const w = Math.sin(t * 40) * 10;
    c.fillStyle = '#6b4a31'; c.beginPath(); c.moveTo(-3, -2); c.quadraticCurveTo(-2, -10 - w, 6, -12 - w); c.quadraticCurveTo(4, -4, -3, -2); c.fill();
  } else {
    c.fillStyle = '#6b4a31'; c.beginPath(); c.ellipse(-2, -1, 6, 3.5, -0.3, 0, TAU); c.fill();
    c.strokeStyle = '#4a3020'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 6); c.lineTo(0, 9); c.moveTo(3, 6); c.lineTo(3, 9); c.stroke();
  }
  c.restore();
}

function drawOutsideDynamic(c, t, sunI) {
  c.save();
  c.beginPath(); c.rect(WIN.gx0, WIN.gy0, WIN.gx1 - WIN.gx0, WIN.gy1 - WIN.gy0); c.clip();
  // 雲
  for (const cl of CLOUDS) {
    const span = 640;
    const x = WIN.gx0 - 120 + ((cl.x + t * 5 * cl.s) % span);
    const y = cl.y;
    for (let i = 0; i < 6; i++) {
      const ox = (i - 2.5) * 20 * cl.s, oy = -Math.sin((i + 0.5) / 6 * Math.PI) * 14 * cl.s, r = (18 + Math.sin(i * 2.1) * 6) * cl.s;
      const g = c.createRadialGradient(x + ox - 4, y + oy - 6, 2, x + ox, y + oy, r);
      g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.7, 'rgba(250,252,255,0.8)'); g.addColorStop(1, 'rgba(225,235,245,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x + ox, y + oy, r, 0, TAU); c.fill();
    }
  }
  // 木
  c.strokeStyle = '#6d5039'; c.lineCap = 'round';
  c.lineWidth = 16; c.beginPath(); c.moveTo(796, 275); c.quadraticCurveTo(786, 210, 770, 150); c.stroke();
  c.lineWidth = 6; c.beginPath(); c.moveTo(BRANCH.x1, BRANCH.y1 + 2); c.lineTo(BRANCH.x0, BRANCH.y0); c.stroke();
  c.lineWidth = 5; c.beginPath(); c.moveTo(780, 170); c.quadraticCurveTo(740, 150, 700, 132); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 4; c.beginPath(); c.moveTo(790, 270); c.quadraticCurveTo(781, 210, 765, 152); c.stroke();
  for (const L of TREE) {
    const k = clamp((220 - L.y) / 160, 0.2, 1.2);
    const sx = Math.sin(t * 1.2 + L.ph) * 1.8 * k + Math.sin(t * 0.5 + L.ph * 0.3) * 1.2 * k;
    const x = L.x + sx, y = L.y + Math.cos(t * 1.1 + L.ph) * 0.8;
    const g = c.createRadialGradient(x - L.r * 0.35, y - L.r * 0.4, 2, x, y, L.r);
    const lt = L.dark > 0.5 ? '#8fbe5e' : '#a2cb6c';
    const dk = L.dark > 0.5 ? '#3e6b2c' : '#4f7d35';
    g.addColorStop(0, lt); g.addColorStop(1, dk);
    c.fillStyle = g; c.beginPath(); c.arc(x, y, L.r, 0, TAU); c.fill();
  }
  drawBird(c, t);
  c.restore();
  void sunI;
}

function drawWindowFrame(c) {
  // 窓枠（壁の額縁）
  c.fillStyle = '#efebe4';
  c.fillRect(WIN.x0 - 8, WIN.y0 - 8, WIN.x1 - WIN.x0 + 16, 10);
  c.fillRect(WIN.x0 - 8, WIN.y0 - 8, 10, WIN.y1 - WIN.y0 + 8);
  c.fillRect(WIN.x1 - 2, WIN.y0 - 8, 10, WIN.y1 - WIN.y0 + 8);
  c.fillStyle = 'rgba(60,40,20,0.12)'; c.fillRect(WIN.x0 - 8, WIN.y0 + 2, WIN.x1 - WIN.x0 + 16, 3);
  // アルミサッシ
  const al = (x, y, w, h, vertical) => {
    const g = vertical ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#f2f3f4'); g.addColorStop(0.5, '#c9ccd0'); g.addColorStop(1, '#a9adb2');
    c.fillStyle = g; c.fillRect(x, y, w, h);
  };
  al(WIN.x0, WIN.y0, WIN.x1 - WIN.x0, 14, false);
  al(WIN.x0, WIN.gy1, WIN.x1 - WIN.x0, 14, false);
  al(WIN.x0, WIN.y0, 14, WIN.y1 - WIN.y0, true);
  al(WIN.x1 - 14, WIN.y0, 14, WIN.y1 - WIN.y0, true);
  // 召し合わせ
  al(WIN.mid - 10, WIN.gy0, 10, WIN.gy1 - WIN.gy0, true);
  al(WIN.mid, WIN.gy0, 9, WIN.gy1 - WIN.gy0, true);
  c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(WIN.mid + 9, WIN.gy0, 3, WIN.gy1 - WIN.gy0);
  // クレセント錠
  c.fillStyle = '#d8d9db'; roundRect(c, WIN.mid - 12, 150, 22, 9, 3); c.fill();
  // ガラスの反射
  c.save();
  c.beginPath(); c.rect(WIN.gx0, WIN.gy0, WIN.gx1 - WIN.gx0, WIN.gy1 - WIN.gy0); c.clip();
  c.fillStyle = 'rgba(255,255,255,0.10)';
  c.beginPath(); c.moveTo(380, 270); c.lineTo(470, 48); c.lineTo(520, 48); c.lineTo(430, 270); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.06)';
  c.beginPath(); c.moveTo(640, 270); c.lineTo(720, 48); c.lineTo(740, 48); c.lineTo(660, 270); c.closePath(); c.fill();
  c.restore();
  // 窓台
  c.fillStyle = 'rgba(60,40,20,0.2)'; c.fillRect(WIN.x0 - 14, WIN.y1 + 8, WIN.x1 - WIN.x0 + 28, 7);
  const sg = c.createLinearGradient(0, WIN.y1 - 2, 0, WIN.y1 + 10);
  sg.addColorStop(0, '#f4efe6'); sg.addColorStop(1, '#d9d0c2');
  c.fillStyle = sg; c.fillRect(WIN.x0 - 14, WIN.y1 - 2, WIN.x1 - WIN.x0 + 28, 11);
}

// ---------- カーテン ----------
const CURT_LIGHT = '#f7e7cc', CURT_MID = '#e9cfa6', CURT_DARK = '#c9a277';
function curtainInner(open) {
  return [lerp(CURT.closedL, CURT.openL, open), lerp(CURT.closedR, CURT.openR, open)];
}
function drawCurtains(c, t, open, imp, backlight) {
  const [lIn, rIn] = curtainInner(open);
  // 壁に落ちるカーテンの影
  c.save();
  c.fillStyle = 'rgba(70,45,25,0.10)';
  c.fillRect(CURT.L - 10, CURT.top + 6, 12, CURT.bot - CURT.top);
  c.fillRect(CURT.R - 2, CURT.top + 6, 12, CURT.bot - CURT.top);
  c.restore();
  drawCurtainPanel(c, CURT.L, lIn, t, imp, backlight, 0);
  drawCurtainPanel(c, rIn, CURT.R, t, imp, backlight, 2.1);
  // レール
  const rg = c.createLinearGradient(0, CURT.top - 6, 0, CURT.top + 2);
  rg.addColorStop(0, '#f6f2ec'); rg.addColorStop(1, '#bdb4a8');
  c.fillStyle = rg; roundRect(c, CURT.L - 12, CURT.top - 7, CURT.R - CURT.L + 24, 8, 3); c.fill();
  c.fillStyle = 'rgba(60,40,20,0.15)'; c.fillRect(CURT.L - 12, CURT.top + 1, CURT.R - CURT.L + 24, 3);
}
function drawCurtainPanel(c, x0, x1, t, imp, backlight, ph) {
  const top = CURT.top, bot = CURT.bot, H = bot - top;
  const nf = 9;
  const sway = (y, p) => {
    const k = Math.pow((y - top) / H, 1.7);
    return (Math.sin(t * 0.8 + ph + p) * 2.4 + Math.sin(t * 0.33 + ph * 2 + p) * 1.6 + imp * Math.sin(t * 3 + p)) * k;
  };
  c.beginPath();
  c.moveTo(x0, top);
  // 上部：ひだの山
  const n = nf * 2;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); c.lineTo(x, top + (i % 2 ? 2.5 : 0)); }
  for (let i = 1; i <= 12; i++) { const y = top + H * i / 12; c.lineTo(x1 + sway(y, 1.3), y); }
  const hn = nf * 6;
  for (let i = hn; i >= 0; i--) {
    const f = i / hn;
    const x = lerp(x0, x1, f) + sway(bot, f * 1.3);
    const y = bot + 2.6 * Math.cos(f * nf * TAU) + 1.5;
    c.lineTo(x, y);
  }
  for (let i = 12; i >= 1; i--) { const y = top + H * i / 12; c.lineTo(x0 + sway(y, 0), y); }
  c.closePath();
  const g = c.createLinearGradient(x0, 0, x1, 0);
  for (let i = 0; i < nf; i++) {
    const f0 = i / nf, f1 = (i + 0.33) / nf, f2 = (i + 0.7) / nf;
    g.addColorStop(f0, CURT_MID); g.addColorStop(f1, CURT_LIGHT); g.addColorStop(f2, CURT_DARK);
  }
  g.addColorStop(1, CURT_MID);
  c.save();
  c.fillStyle = g; c.fill();
  c.clip();
  // 縦方向の陰影
  const vg = c.createLinearGradient(0, top, 0, bot);
  vg.addColorStop(0, 'rgba(80,50,25,0.18)'); vg.addColorStop(0.12, 'rgba(80,50,25,0)'); vg.addColorStop(0.85, 'rgba(80,50,25,0)'); vg.addColorStop(1, 'rgba(80,50,25,0.15)');
  c.fillStyle = vg; c.fillRect(x0 - 20, top, x1 - x0 + 40, H + 10);
  // 生地の質感
  c.globalAlpha = 0.05; c.fillStyle = noisePat; c.fillRect(x0 - 20, top, x1 - x0 + 40, H + 10); c.globalAlpha = 1;
  // 逆光（布越しの日差し）
  if (backlight > 0.01) {
    c.globalCompositeOperation = 'screen';
    const bg = c.createRadialGradient(580, 150, 20, 580, 160, 330);
    bg.addColorStop(0, 'rgba(255,190,110,' + (0.75 * backlight).toFixed(3) + ')');
    bg.addColorStop(0.6, 'rgba(255,170,90,' + (0.4 * backlight).toFixed(3) + ')');
    bg.addColorStop(1, 'rgba(255,160,80,' + (0.1 * backlight).toFixed(3) + ')');
    c.fillStyle = bg; c.fillRect(x0 - 20, top, x1 - x0 + 40, H + 10);
  }
  c.restore();
  // 裾の縫い目
  c.strokeStyle = 'rgba(120,85,50,0.25)'; c.lineWidth = 1;
  c.beginPath();
  for (let i = 0; i <= 30; i++) { const f = i / 30; const x = lerp(x0, x1, f) + sway(bot - 10, f * 1.3); const y = bot - 9 + 2.6 * Math.cos(f * nf * TAU); if (i) c.lineTo(x, y); else c.moveTo(x, y); }
  c.stroke();
  // ランナー
  c.fillStyle = '#e8e2d8';
  for (let i = 0; i <= nf; i++) { const x = lerp(x0 + 3, x1 - 3, i / nf); c.beginPath(); c.arc(x, top - 2, 2.6, 0, TAU); c.fill(); }
}

// ---------- 日差し ----------
function beamGeom(open) {
  const [lIn, rIn] = curtainInner(open);
  const xl = Math.max(WIN.gx0, lIn - 4), xr = Math.min(WIN.gx1, rIn + 4);
  if (xr - xl < 4) return null;
  const yN = 352, yF = 650, base = 336;
  const sh = (y) => (y - base) * 0.58;
  const wk = (y) => depthScale(y) / depthScale(base) * 1.04;
  const cx = 580;
  const map = (wx, wy) => {
    const fy = lerp(yF, yN, (wy - WIN.gy0) / (WIN.gy1 - WIN.gy0));
    return [cx + sh(fy) + (wx - cx) * wk(fy), fy];
  };
  const panes = [];
  if (xl < WIN.mid - 10) panes.push([xl, Math.min(xr, WIN.mid - 10)]);
  if (xr > WIN.mid + 9) panes.push([Math.max(xl, WIN.mid + 9), xr]);
  const quads = panes.map(([a, b]) => [map(a, WIN.gy0), map(b, WIN.gy0), map(b, WIN.gy1), map(a, WIN.gy1)]);
  const pts = [[xl, WIN.gy0], [xr, WIN.gy0], [xr, WIN.gy1], [xl, WIN.gy1]];
  for (const q of quads) for (const p of q) pts.push(p);
  const hull = convexHull(pts);
  return { quads, hull, xl, xr };
}

function softFill(c, pathFn, color, blurPx, S, DPR) {
  c.save();
  const off = 6000;
  c.shadowColor = color;
  c.shadowBlur = blurPx * S * DPR;
  c.shadowOffsetX = off * S * DPR;
  c.translate(-off, 0);
  pathFn(c);
  c.fillStyle = '#000';
  c.fill();
  c.restore();
}

function drawFloorLight(c, geom, sunI, S, DPR) {
  if (!geom || sunI < 0.01) return;
  c.save();
  c.globalCompositeOperation = 'screen';
  for (const q of geom.quads) {
    softFill(c, (cc) => { cc.beginPath(); cc.moveTo(q[0][0], q[0][1]); for (let i = 1; i < 4; i++) cc.lineTo(q[i][0], q[i][1]); cc.closePath(); },
      'rgba(255,222,160,' + (0.72 * sunI).toFixed(3) + ')', 16, S, DPR);
  }
  c.restore();
}
function drawShaft(c, geom, sunI) {
  if (!geom || sunI < 0.01) return;
  const h = geom.hull;
  c.save();
  c.globalCompositeOperation = 'screen';
  const g = c.createLinearGradient(500, 60, 780, 640);
  g.addColorStop(0, 'rgba(255,236,190,' + (0.2 * sunI).toFixed(3) + ')');
  g.addColorStop(0.6, 'rgba(255,230,180,' + (0.07 * sunI).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(255,230,180,0)');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(h[0][0], h[0][1]); for (let i = 1; i < h.length; i++) c.lineTo(h[i][0], h[i][1]); c.closePath();
  c.fill();
  c.restore();
}

// ---------- ほこり（光の中できらめく） ----------
const DUST = [];
for (let i = 0; i < 80; i++) DUST.push({ x: rand(340, 1150), y: rand(40, 720), z: rand(0.6, 2.0), ph: rand(0, 10) });
function updateDust(dt, t) {
  for (const d of DUST) {
    d.x += (Math.sin(t * 0.3 + d.ph) * 5 + 2.5) * dt;
    d.y += (Math.cos(t * 0.21 + d.ph * 1.3) * 4 + 2) * dt;
    if (d.x > 1180) d.x = 330; if (d.y > 740) d.y = 40;
  }
}
function drawDust(c, geom, sunI, gapLight) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const d of DUST) {
    let a = 0.04;
    if (geom && sunI > 0.01 && pointInPoly(d.x, d.y, geom.hull)) a = 0.55 * sunI;
    if (gapLight > 0.01 && Math.abs(d.x - (581 + (d.y - 40) * 0.25)) < 14) a = Math.max(a, 0.35 * gapLight);
    if (a < 0.02) continue;
    c.fillStyle = 'rgba(255,240,210,' + (a * (0.6 + 0.4 * Math.sin(d.ph * 7 + d.x * 0.05))).toFixed(3) + ')';
    c.beginPath(); c.arc(d.x, d.y, d.z, 0, TAU); c.fill();
  }
  c.restore();
}
