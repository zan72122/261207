'use strict';
/* ---------- 動かない背景（部屋・テーブル・テーブルの上の小物）と白い覆い ---------- */

const GING = [204, 46, 62];        // ギンガムチェックの赤
const CLOTH = [251, 249, 244];

/* テーブルの上の小物（平らなもの） */
const LEAVES = [
  { x: -22, z: 63, r: 0.7, L: 13.0, W: 5.8, col: [62, 128, 58] },
  { x: 26, z: 73, r: -1.3, L: 11.6, W: 5.4, col: [86, 150, 62] },
  { x: -15, z: 112, r: 2.5, L: 14.5, W: 6.4, col: [52, 116, 56] },
  { x: 29, z: 114, r: 0.4, L: 10.9, W: 5.1, col: [104, 160, 64] },
  { x: -45, z: 141, r: 1.1, L: 13.0, W: 6.1, col: [60, 124, 54] },
  { x: 41, z: 44, r: -0.5, L: 11.6, W: 5.3, col: [78, 142, 60] },
  { x: -43, z: 33, r: 2.0, L: 13.0, W: 5.8, col: [58, 122, 58] },
  { x: 38, z: 156, r: 1.5, L: 12.3, W: 5.6, col: [70, 136, 58] },
  { x: -24, z: 161, r: -0.8, L: 11.6, W: 5.3, col: [92, 152, 66] },
  { x: 14, z: 92, r: 1.9, L: 9.4, W: 4.5, col: [74, 140, 60] }
];
const DAISIES = [
  { x: 18, z: 55, r: 0.3, R: 4.3 }, { x: -25, z: 88, r: 1.2, R: 4.1 },
  { x: 23, z: 134, r: -0.6, R: 4.6 }, { x: -49, z: 68, r: 2.2, R: 3.8 },
  { x: 49, z: 110, r: 0.9, R: 3.5 }
];
const CRAYONS = [
  { x: -31, z: 47, r: 0.35, col: [214, 40, 48] }, { x: 39, z: 95, r: 1.95, col: [40, 92, 200] },
  { x: -47, z: 114, r: -0.6, col: [246, 196, 30] }, { x: 47, z: 133, r: 0.9, col: [40, 160, 80] },
  { x: 33, z: 28, r: -1.1, col: [240, 120, 30] }
];

const Scene = {
  W: 0, H: 0,
  color: null, cover: null, cctx: null,
  brushes: [], coverGone: false, finaleR: -1,
  fluff: null,

  build(W, H) {
    this.W = W; this.H = H;
    this.color = document.createElement('canvas');
    this.color.width = W; this.color.height = H;
    const g = this.color.getContext('2d');
    drawRoom(g, W, H);
    drawTable(g, W, H);
    drawTableThings(g);
    addGrain(g, W, H);
    if (!this.fluff) this.fluff = makeFluff();
    this.rebuildCover();
  },

  rebuildCover() {
    const W = this.W, H = this.H;
    this.cover = document.createElement('canvas');
    this.cover.width = W; this.cover.height = H;
    const c = this.cctx = this.cover.getContext('2d');
    c.drawImage(this.color, 0, 0);
    const id = c.getImageData(0, 0, W, H), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2];
      const p = 182 + l * 0.27;
      d[i] = p - 3; d[i + 1] = p - 1; d[i + 2] = p + 2;
    }
    c.putImageData(id, 0, 0);
    drawFluff(c, this.fluff);
    for (const b of this.brushes) this.erase(b, true);
    if (this.finaleR > 0) this.eraseCircle(this.finaleR);
  },

  // 風が通ったところの白を吹き払う
  addBrush(x, z, r, a) {
    if (this.coverGone) return;
    const b = { x, z, r, a };
    this.brushes.push(b);
    this.erase(b);
    this.revDirty = true;
  },
  erase(b) {
    if (this.coverGone) return;
    const c = this.cctx;
    const e = groundEllipse(b.x, b.z, b.r);
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.translate(e.x, e.y);
    c.scale(1, e.ry / e.rx);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, e.rx);
    g.addColorStop(0, `rgba(0,0,0,${b.a})`);
    g.addColorStop(0.45, `rgba(0,0,0,${b.a * 0.85})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(0, 0, e.rx, 0, TAU); c.fill();
    c.restore();
  },
  // どれくらい色が戻ったか（その場所で）
  revealAt(x, z) {
    let keep = 1;
    for (const b of this.brushes) {
      const dx = x - b.x, dz = z - b.z;
      const d2 = dx * dx + dz * dz;
      if (d2 >= b.r * b.r) continue;
      const d = Math.sqrt(d2) / b.r;
      const f = d < 0.45 ? 1 - 0.15 * d / 0.45 : 0.85 * (1 - (d - 0.45) / 0.55);
      keep *= 1 - b.a * f;
    }
    return 1 - keep;
  },
  // 最後のひと吹き：花から円く広がって白が全部飛ぶ
  eraseCircle(Rpx) {
    this.finaleR = Rpx;
    if (this.coverGone) return;
    const c = this.cctx;
    const fp = Pot.headScreen();
    c.save();
    c.globalCompositeOperation = 'destination-out';
    const g = c.createRadialGradient(fp.x, fp.y, Rpx * 0.55, fp.x, fp.y, Rpx);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    const x0 = Math.max(0, fp.x - Rpx), y0 = Math.max(0, fp.y - Rpx);
    c.fillRect(x0, y0, Math.min(this.W, fp.x + Rpx) - x0, Math.min(this.H, fp.y + Rpx) - y0);
    c.restore();
    if (Rpx * 0.55 > Math.hypot(this.W, this.H) * 1.05) this.coverGone = true;
  }
};

/* ---------- 部屋 ---------- */
function wallQuad(x0, y0, x1, y1, z) {
  return [proj(x0, y0, z), proj(x1, y0, z), proj(x1, y1, z), proj(x0, y1, z)];
}

function drawRoom(g, W, H) {
  // 壁
  const wc = proj(0, 90, WALL_Z);
  const wg = g.createRadialGradient(wc.x, wc.y, 0, wc.x, wc.y, Math.max(W, H) * 0.9);
  wg.addColorStop(0, '#f6efe2'); wg.addColorStop(0.5, '#ece1cf'); wg.addColorStop(1, '#d9ccb6');
  g.fillStyle = wg; g.fillRect(0, 0, W, H);
  // 壁紙のうすい縦じま
  g.save();
  for (let x = -600; x < 600; x += 9) {
    const q = wallQuad(x, FLOOR_Y, x + 4.5, 400, WALL_Z);
    polyPath(g, q); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fill();
  }
  g.restore();

  drawWindow(g);
  drawPicture(g, -170, 55);
  drawHat(g, 150, 62);

  // 床（フローリング）
  const fl = [proj(-900, FLOOR_Y, -20), proj(900, FLOOR_Y, -20), proj(900, FLOOR_Y, WALL_Z), proj(-900, FLOOR_Y, WALL_Z)];
  polyPath(g, fl); g.fillStyle = '#b98a5c'; g.fill();
  const rnd = mulberry32(77);
  for (let x = -900; x < 900; x += 13) {
    const k = 0.86 + rnd() * 0.22;
    const q = [proj(x, FLOOR_Y, -20), proj(x + 13, FLOOR_Y, -20), proj(x + 13, FLOOR_Y, WALL_Z), proj(x, FLOOR_Y, WALL_Z)];
    polyPath(g, q);
    g.fillStyle = css(mul([186, 136, 90], k)); g.fill();
    g.strokeStyle = 'rgba(90,55,30,0.35)'; g.lineWidth = Math.max(1, proj(x, FLOOR_Y, 200).s * 0.25); g.stroke();
  }
  // 窓からの光が床に
  const lp = groundEllipse(0, 330, 120, FLOOR_Y);
  fillSoftEllipse(g, lp, [255, 244, 214], 0.35);
  // 幅木
  const bb = wallQuad(-900, FLOOR_Y, 900, FLOOR_Y + 8, WALL_Z);
  polyPath(g, bb); g.fillStyle = '#efe8dc'; g.fill();
  g.strokeStyle = 'rgba(120,100,80,0.3)'; g.lineWidth = 1; g.stroke();
}

function drawWindow(g) {
  const z0 = WALL_Z, z1 = WALL_Z + 12;
  const { x0, x1, y0, y1 } = WIN;
  // 外の景色（ガラス面）
  const glass = wallQuad(x0, y0, x1, y1, z1);
  g.save();
  polyPath(g, glass); g.clip();
  const top = glass[3].y, bot = glass[0].y;
  const sky = g.createLinearGradient(0, top, 0, bot);
  sky.addColorStop(0, '#79b5ea'); sky.addColorStop(0.55, '#b4d8f4'); sky.addColorStop(1, '#e6f2f8');
  g.fillStyle = sky; g.fillRect(glass[0].x - 10, top - 10, glass[1].x - glass[0].x + 20, bot - top + 20);
  const rnd = mulberry32(5);
  const ws = proj(0, 100, z1).s;
  // 雲
  for (let i = 0; i < 6; i++) {
    const cx = lerp(x0, x1, rnd()), cy = lerp(y1 - 50, y1 - 10, rnd());
    const p = proj(cx, cy, z1 + 300);
    for (let j = 0; j < 5; j++) {
      const r = (6 + rnd() * 7) * ws;
      const gg = g.createRadialGradient(p.x + (j - 2) * r * 0.7, p.y + rnd() * r * 0.3, 0, p.x + (j - 2) * r * 0.7, p.y, r);
      gg.addColorStop(0, 'rgba(255,255,255,0.85)'); gg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gg; g.beginPath(); g.arc(p.x + (j - 2) * r * 0.7, p.y, r, 0, TAU); g.fill();
    }
  }
  // 庭の木
  const trees = [[-60, 95, 34, [92, 150, 80]], [-20, 80, 26, [70, 132, 66]], [35, 100, 38, [84, 146, 72]], [75, 85, 28, [104, 160, 82]], [5, 70, 22, [64, 124, 62]]];
  for (const [tx, ty, tr, col] of trees) {
    const tb = proj(tx, y0 + 4, z1);
    const tt = proj(tx, ty, z1);
    g.strokeStyle = '#7a5a3e'; g.lineWidth = 2.2 * ws; g.beginPath(); g.moveTo(tb.x, tb.y); g.lineTo(tt.x, tt.y); g.stroke();
    for (let j = 0; j < 9; j++) {
      const a = rnd() * TAU, rr = tr * 0.45 * rnd();
      const p = proj(tx + Math.cos(a) * rr, ty + Math.sin(a) * rr * 0.8, z1);
      const r = tr * (0.35 + rnd() * 0.25) * ws;
      const gg = g.createRadialGradient(p.x - r * 0.3, p.y - r * 0.3, 0, p.x, p.y, r);
      gg.addColorStop(0, css(mul(col, 1.18))); gg.addColorStop(0.7, css(col)); gg.addColorStop(1, css(mul(col, 0.8), 0));
      g.fillStyle = gg; g.beginPath(); g.arc(p.x, p.y, r, 0, TAU); g.fill();
    }
  }
  // 生け垣
  const hedge = wallQuad(x0, y0, x1, y0 + 16, z1);
  polyPath(g, hedge); g.fillStyle = '#5f9a52'; g.fill();
  for (let i = 0; i < 40; i++) {
    const p = proj(lerp(x0, x1, rnd()), y0 + 14 + rnd() * 4, z1);
    g.fillStyle = css(mul([100, 160, 84], 0.85 + rnd() * 0.3));
    g.beginPath(); g.arc(p.x, p.y, (3 + rnd() * 3) * ws, 0, TAU); g.fill();
  }
  // 花壇の花
  const fcols = [[240, 90, 120], [250, 210, 60], [255, 255, 255], [240, 140, 60]];
  for (let i = 0; i < 26; i++) {
    const p = proj(lerp(x0 + 4, x1 - 4, rnd()), y0 + 4 + rnd() * 9, z1);
    g.fillStyle = css(fcols[i % 4]);
    g.beginPath(); g.arc(p.x, p.y, 1.3 * ws, 0, TAU); g.fill();
  }
  // 窓の光
  const lg = g.createLinearGradient(0, top, 0, bot);
  lg.addColorStop(0, 'rgba(255,255,255,0.0)'); lg.addColorStop(1, 'rgba(255,252,240,0.35)');
  g.fillStyle = lg; g.fillRect(glass[0].x - 10, top - 10, glass[1].x - glass[0].x + 20, bot - top + 20);
  g.restore();

  // 窓枠の奥行き（壁の厚み）
  const L = [proj(x0, y0, z0), proj(x0, y0, z1), proj(x0, y1, z1), proj(x0, y1, z0)];
  const Rr = [proj(x1, y0, z0), proj(x1, y0, z1), proj(x1, y1, z1), proj(x1, y1, z0)];
  const T = [proj(x0, y1, z0), proj(x1, y1, z0), proj(x1, y1, z1), proj(x0, y1, z1)];
  polyPath(g, L); g.fillStyle = '#f3efe8'; g.fill();
  polyPath(g, Rr); g.fillStyle = '#e4ddd2'; g.fill();
  polyPath(g, T); g.fillStyle = '#ddd5c8'; g.fill();
  // 窓のさん
  const fw = 3.2;
  const bars = [
    [x0, y0, x0 + fw, y1], [x1 - fw, y0, x1, y1], [x0, y1 - fw, x1, y1], [x0, y0, x1, y0 + fw],
    [-fw / 2, y0, fw / 2, y1], [x0, (y0 + y1) / 2 + 10 - fw / 2, x1, (y0 + y1) / 2 + 10 + fw / 2]
  ];
  for (const b of bars) {
    const q = wallQuad(b[0], b[1], b[2], b[3], z1 - 1);
    polyPath(g, q); g.fillStyle = '#fbfaf6'; g.fill();
    g.strokeStyle = 'rgba(150,140,125,0.35)'; g.lineWidth = 1; g.stroke();
  }
  // 窓台
  const sy = y0;
  const sillTop = [proj(x0 - 8, sy, z0 - 7), proj(x1 + 8, sy, z0 - 7), proj(x1 + 8, sy, z1), proj(x0 - 8, sy, z1)];
  polyPath(g, sillTop); g.fillStyle = '#f7f4ee'; g.fill();
  const sillFront = [proj(x0 - 8, sy, z0 - 7), proj(x1 + 8, sy, z0 - 7), proj(x1 + 8, sy - 4, z0 - 7), proj(x0 - 8, sy - 4, z0 - 7)];
  polyPath(g, sillFront); g.fillStyle = '#e2dbcf'; g.fill();
  // 窓台の上の小さな鉢（サボテン）
  const kp = proj(48, sy, z0 - 1);
  const ks = kp.s;
  g.fillStyle = '#c87a4e';
  g.beginPath();
  g.moveTo(kp.x - 5 * ks, kp.y - 7 * ks); g.lineTo(kp.x + 5 * ks, kp.y - 7 * ks);
  g.lineTo(kp.x + 3.8 * ks, kp.y); g.lineTo(kp.x - 3.8 * ks, kp.y); g.closePath(); g.fill();
  const cg = g.createRadialGradient(kp.x - 1.5 * ks, kp.y - 13 * ks, 0, kp.x, kp.y - 11 * ks, 6 * ks);
  cg.addColorStop(0, '#8cc070'); cg.addColorStop(1, '#4f8a48');
  g.fillStyle = cg;
  g.beginPath(); g.ellipse(kp.x, kp.y - 11.5 * ks, 3.6 * ks, 5 * ks, 0, 0, TAU); g.fill();
  g.fillStyle = '#f07090';
  g.beginPath(); g.arc(kp.x + 0.5 * ks, kp.y - 16.6 * ks, 1.3 * ks, 0, TAU); g.fill();

  // カーテンレール
  const rail = wallQuad(-140, y1 + 12, 140, y1 + 15, WALL_Z - 9);
  polyPath(g, rail); g.fillStyle = '#c9b8a0'; g.fill();
}

function drawPicture(g, cx, cy) {
  const z = WALL_Z - 0.5;
  const fr = wallQuad(cx - 26, cy - 20, cx + 26, cy + 20, z);
  // 影
  const sh = wallQuad(cx - 25, cy - 22, cx + 27, cy + 18, z + 0.2);
  polyPath(g, sh); g.fillStyle = 'rgba(80,60,40,0.18)'; g.fill();
  polyPath(g, fr); g.fillStyle = '#b07c4c'; g.fill();
  const pa = wallQuad(cx - 22, cy - 16, cx + 22, cy + 16, z - 0.3);
  polyPath(g, pa); g.fillStyle = '#fffdf7'; g.fill();
  // クレヨンで描いた絵（おひさまと花）
  const s = proj(cx, cy, z).s;
  const sun = proj(cx + 12, cy + 8, z);
  g.fillStyle = '#ffc21f'; g.beginPath(); g.arc(sun.x, sun.y, 5 * s, 0, TAU); g.fill();
  g.strokeStyle = '#ffb000'; g.lineWidth = 1.2 * s;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU;
    g.beginPath(); g.moveTo(sun.x + Math.cos(a) * 6.5 * s, sun.y + Math.sin(a) * 6.5 * s);
    g.lineTo(sun.x + Math.cos(a) * 9 * s, sun.y + Math.sin(a) * 9 * s); g.stroke();
  }
  const gr = wallQuad(cx - 22, cy - 16, cx + 22, cy - 10, z - 0.4);
  polyPath(g, gr); g.fillStyle = '#7cc46a'; g.fill();
  const st = proj(cx - 8, cy - 11, z), fh = proj(cx - 8, cy + 2, z);
  g.strokeStyle = '#3f9a44'; g.lineWidth = 1.4 * s;
  g.beginPath(); g.moveTo(st.x, st.y); g.lineTo(fh.x, fh.y); g.stroke();
  g.fillStyle = '#ff6f9a';
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU;
    g.beginPath(); g.arc(fh.x + Math.cos(a) * 3.2 * s, fh.y + Math.sin(a) * 3.2 * s, 2.4 * s, 0, TAU); g.fill();
  }
  g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(fh.x, fh.y, 1.8 * s, 0, TAU); g.fill();
}

function drawHat(g, cx, cy) {
  // 壁のフックにかけた黄色い通園帽
  const z = WALL_Z - 1;
  const hk = proj(cx, cy + 16, z);
  const s = hk.s;
  g.fillStyle = '#9c8a76'; g.beginPath(); g.arc(hk.x, hk.y, 1.6 * s, 0, TAU); g.fill();
  const c = proj(cx, cy, z - 6);
  g.fillStyle = 'rgba(80,60,40,0.14)';
  g.beginPath(); g.ellipse(c.x + 2 * s, c.y + 2 * s, 14 * s, 13 * s, 0, 0, TAU); g.fill();
  // つば（少し下に垂れている）
  const bg = g.createLinearGradient(c.x, c.y, c.x, c.y + 10 * s);
  bg.addColorStop(0, '#f7cf2a'); bg.addColorStop(1, '#e6a900');
  g.fillStyle = bg;
  g.beginPath();
  g.moveTo(c.x - 9 * s, c.y + 2 * s);
  g.bezierCurveTo(c.x - 13 * s, c.y + 4 * s, c.x - 14 * s, c.y + 9 * s, c.x - 11 * s, c.y + 10 * s);
  g.bezierCurveTo(c.x - 5 * s, c.y + 12.5 * s, c.x + 5 * s, c.y + 12.5 * s, c.x + 11 * s, c.y + 10 * s);
  g.bezierCurveTo(c.x + 14 * s, c.y + 9 * s, c.x + 13 * s, c.y + 4 * s, c.x + 9 * s, c.y + 2 * s);
  g.closePath(); g.fill();
  // 頭の部分
  const dg = g.createRadialGradient(c.x - 3 * s, c.y - 8 * s, 0, c.x, c.y - 3 * s, 13 * s);
  dg.addColorStop(0, '#fff3a0'); dg.addColorStop(0.6, '#ffd21f'); dg.addColorStop(1, '#efb400');
  g.fillStyle = dg;
  g.beginPath();
  g.moveTo(c.x - 9 * s, c.y + 4 * s);
  g.bezierCurveTo(c.x - 10 * s, c.y - 6 * s, c.x - 6 * s, c.y - 12 * s, c.x, c.y - 12 * s);
  g.bezierCurveTo(c.x + 6 * s, c.y - 12 * s, c.x + 10 * s, c.y - 6 * s, c.x + 9 * s, c.y + 4 * s);
  g.quadraticCurveTo(c.x, c.y + 6 * s, c.x - 9 * s, c.y + 4 * s);
  g.closePath(); g.fill();
  // ぬい目
  g.strokeStyle = 'rgba(200,140,0,0.5)'; g.lineWidth = 0.5 * s;
  g.beginPath(); g.moveTo(c.x, c.y - 12 * s); g.quadraticCurveTo(c.x - 1 * s, c.y - 4 * s, c.x, c.y + 4.8 * s); g.stroke();
  g.beginPath(); g.moveTo(c.x - 9.3 * s, c.y + 1.5 * s); g.quadraticCurveTo(c.x, c.y + 4 * s, c.x + 9.3 * s, c.y + 1.5 * s); g.stroke();
  // あごひも
  g.strokeStyle = '#f2ede2'; g.lineWidth = 0.8 * s;
  g.beginPath(); g.moveTo(c.x - 8.5 * s, c.y + 5 * s); g.quadraticCurveTo(c.x - 1 * s, c.y + 22 * s, c.x + 8.5 * s, c.y + 5 * s); g.stroke();
}

/* ---------- テーブル ---------- */
function drawTable(g, W, H) {
  const { x0, x1, z0, z1 } = TABLE;
  // 脚
  for (const [lx, lz] of [[x0 + 5, z1 - 5], [x1 - 5, z1 - 5], [x0 + 5, z0 + 5], [x1 - 5, z0 + 5]]) {
    const q = [proj(lx - 3, FLOOR_Y, lz), proj(lx + 3, FLOOR_Y, lz), proj(lx + 3, -20, lz), proj(lx - 3, -20, lz)];
    polyPath(g, q); g.fillStyle = '#8a5a36'; g.fill();
    const sh = groundEllipse(lx, lz - 4, 9, FLOOR_Y);
    fillSoftEllipse(g, sh, [60, 40, 20], 0.25);
  }
  // テーブルの下の影（床）
  const ts = groundEllipse(0, 78, 95, FLOOR_Y);
  fillSoftEllipse(g, ts, [60, 40, 25], 0.35);
  // 手前に垂れたクロス
  const drape = [];
  const N = 40;
  for (let i = 0; i <= N; i++) { const x = lerp(x0, x1, i / N); drape.push(proj(x, 0, z0)); }
  for (let i = N; i >= 0; i--) {
    const x = lerp(x0, x1, i / N);
    drape.push(proj(x, -24 - 1.8 * Math.sin(i * 1.3), z0 - 1.5 - 1.5 * Math.sin(i * 1.3)));
  }
  polyPath(g, drape); g.fillStyle = css(CLOTH); g.fill();
  g.save(); polyPath(g, drape); g.clip();
  for (let x = x0; x < x1; x += 13) {
    const q = [proj(x, 2, z0 - 3), proj(x + 6.5, 2, z0 - 3), proj(x + 6.5, -30, z0 - 3), proj(x, -30, z0 - 3)];
    polyPath(g, q); g.fillStyle = css(GING, 0.5); g.fill();
  }
  for (let y = -6.5; y > -30; y -= 13) {
    const q = [proj(x0, y, z0 - 3), proj(x1, y, z0 - 3), proj(x1, y - 6.5, z0 - 3), proj(x0, y - 6.5, z0 - 3)];
    polyPath(g, q); g.fillStyle = css(GING, 0.5); g.fill();
  }
  const dg = g.createLinearGradient(0, proj(0, 0, z0).y, 0, proj(0, -26, z0).y);
  dg.addColorStop(0, 'rgba(0,0,0,0.05)'); dg.addColorStop(1, 'rgba(0,0,0,0.22)');
  g.fillStyle = dg; g.fillRect(0, 0, W, H);
  g.restore();

  // 天板（クロス）
  const top = [proj(x0, 0, z0), proj(x1, 0, z0), proj(x1, 0, z1), proj(x0, 0, z1)];
  // 奥の縁の厚み
  const edge = [proj(x0, 0, z1), proj(x1, 0, z1), proj(x1, -1.2, z1 + 0.5), proj(x0, -1.2, z1 + 0.5)];
  polyPath(g, edge); g.fillStyle = '#e8e2d8'; g.fill();
  polyPath(g, top); g.fillStyle = css(CLOTH); g.fill();
  g.save(); polyPath(g, top); g.clip();
  const G = 6.5;
  for (let x = x0; x < x1; x += 2 * G) {
    const q = [proj(x, 0, z0), proj(x + G, 0, z0), proj(x + G, 0, z1), proj(x, 0, z1)];
    polyPath(g, q); g.fillStyle = css(GING, 0.5); g.fill();
  }
  for (let z = z0; z < z1; z += 2 * G) {
    const q = [proj(x0, 0, z), proj(x1, 0, z), proj(x1, 0, z + G), proj(x0, 0, z + G)];
    polyPath(g, q); g.fillStyle = css(GING, 0.5); g.fill();
  }
  // 縫い目
  g.setLineDash([4, 4]);
  g.strokeStyle = 'rgba(140,30,40,0.35)'; g.lineWidth = 1.2;
  const hem = [proj(x0 + 2.5, 0, z0 + 2.5), proj(x1 - 2.5, 0, z0 + 2.5), proj(x1 - 2.5, 0, z1 - 2.5), proj(x0 + 2.5, 0, z1 - 2.5)];
  polyPath(g, hem); g.stroke();
  g.setLineDash([]);
  // 布のしわ（ゆるい光と影）
  const folds = [[-30, 20, -10, 150, 0.06], [18, 10, 40, 150, -0.05], [-55, 60, 10, 90, 0.05], [0, 0, 6, 60, -0.04]];
  for (const [ax, az, bx, bz, k] of folds) {
    const a = proj(ax, 0, az), b = proj(bx, 0, bz);
    const nx = -(b.y - a.y), ny = b.x - a.x, nl = Math.hypot(nx, ny);
    const w = 7 * proj((ax + bx) / 2, 0, (az + bz) / 2).s;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const lg = g.createLinearGradient(mx - nx / nl * w, my - ny / nl * w, mx + nx / nl * w, my + ny / nl * w);
    const col = k > 0 ? '255,255,255' : '60,30,30';
    lg.addColorStop(0, `rgba(${col},0)`); lg.addColorStop(0.5, `rgba(${col},${Math.abs(k)})`); lg.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(a.x - nx / nl * w, a.y - ny / nl * w); g.lineTo(b.x - nx / nl * w, b.y - ny / nl * w);
    g.lineTo(b.x + nx / nl * w, b.y + ny / nl * w); g.lineTo(a.x + nx / nl * w, a.y + ny / nl * w);
    g.closePath(); g.fill();
  }
  // 奥（窓側）が明るく、手前と左右が少し暗い
  const far = proj(0, 0, z1), near = proj(0, 0, z0);
  const lg = g.createLinearGradient(0, far.y, 0, near.y);
  lg.addColorStop(0, 'rgba(255,248,230,0.18)'); lg.addColorStop(0.6, 'rgba(0,0,0,0)'); lg.addColorStop(1, 'rgba(40,20,10,0.10)');
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  for (const sx of [x0, x1]) {
    const a = proj(sx, 0, 70), b = proj(sx * 0.6, 0, 70);
    const sg = g.createLinearGradient(a.x, 0, b.x, 0);
    sg.addColorStop(0, 'rgba(40,20,10,0.10)'); sg.addColorStop(1, 'rgba(40,20,10,0)');
    g.fillStyle = sg; g.fillRect(0, 0, W, H);
  }
  g.restore();
}

/* ---------- テーブルの上の小物 ---------- */
function leafPath(g, L, Wd) {
  g.beginPath();
  const N = 16;
  g.moveTo(0, 0);
  for (let i = 1; i <= N; i++) {
    const s = i / N;
    const w = Wd * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.75)), 0.85) * (i % 2 ? 1.04 : 0.97);
    g.lineTo(s * L, w * 0.5);
  }
  for (let i = N - 1; i >= 1; i--) {
    const s = i / N;
    const w = Wd * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.75)), 0.85) * (i % 2 ? 1.04 : 0.97);
    g.lineTo(s * L, -w * 0.5);
  }
  g.closePath();
}
function drawLeafFlat(g, lf) {
  g.save();
  flatAt(g, lf.x + 0.3, lf.z - 0.7, lf.r);
  leafPath(g, lf.L, lf.W); g.fillStyle = 'rgba(40,30,20,0.22)'; g.fill();
  flatAt(g, lf.x, lf.z, lf.r);
  leafPath(g, lf.L, lf.W);
  const gr = g.createLinearGradient(0, -lf.W / 2, 0, lf.W / 2);
  gr.addColorStop(0, css(mul(lf.col, 0.82))); gr.addColorStop(0.5, css(mul(lf.col, 1.12))); gr.addColorStop(1, css(mul(lf.col, 0.9)));
  g.fillStyle = gr; g.fill();
  g.strokeStyle = css(mul(lf.col, 1.45), 0.8); g.lineWidth = 0.14;
  g.beginPath(); g.moveTo(-1.2, 0); g.lineTo(lf.L * 0.95, 0); g.stroke();
  g.lineWidth = 0.08;
  for (let i = 1; i < 6; i++) {
    const s = i / 6.5 * lf.L;
    g.beginPath(); g.moveTo(s, 0); g.lineTo(s + lf.L * 0.12, lf.W * 0.36); g.moveTo(s, 0); g.lineTo(s + lf.L * 0.12, -lf.W * 0.36); g.stroke();
  }
  // つや
  g.fillStyle = 'rgba(255,255,255,0.13)';
  g.beginPath(); g.ellipse(lf.L * 0.45, -lf.W * 0.15, lf.L * 0.28, lf.W * 0.12, 0, 0, TAU); g.fill();
  g.restore();
}
function drawDaisyFlat(g, d) {
  g.save();
  flatAt(g, d.x + 0.2, d.z - 0.6, d.r);
  g.fillStyle = 'rgba(40,30,20,0.18)';
  g.beginPath(); g.arc(0, 0, d.R * 1.05, 0, TAU); g.fill();
  flatAt(g, d.x, d.z, d.r);
  // 茎
  g.strokeStyle = '#4f9a48'; g.lineWidth = 0.35; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-d.R * 1.2, -d.R * 0.4, -d.R * 2.6, -d.R * 0.2); g.stroke();
  const n = 18;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + (i % 2) * 0.08;
    g.save(); g.rotate(a);
    g.fillStyle = i % 2 ? '#ffffff' : '#f4f1ee';
    g.beginPath(); g.ellipse(d.R * 0.58, 0, d.R * 0.46, d.R * 0.13, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(160,150,150,0.4)'; g.lineWidth = 0.04; g.stroke();
    g.restore();
  }
  const cg = g.createRadialGradient(-0.2, -0.2, 0, 0, 0, d.R * 0.3);
  cg.addColorStop(0, '#ffe36a'); cg.addColorStop(1, '#f2a516');
  g.fillStyle = cg; g.beginPath(); g.arc(0, 0, d.R * 0.3, 0, TAU); g.fill();
  g.restore();
}
function drawCrayonFlat(g, c) {
  const L = 11, Wd = 1.4;
  g.save();
  flatAt(g, c.x + 0.3, c.z - 0.8, c.r);
  g.fillStyle = 'rgba(40,30,20,0.25)';
  g.beginPath(); g.ellipse(L / 2 - 1, 0, L / 2 + 0.6, Wd * 0.8, 0, 0, TAU); g.fill();
  flatAt(g, c.x, c.z, c.r);
  const gr = g.createLinearGradient(0, -Wd / 2, 0, Wd / 2);
  gr.addColorStop(0, css(mul(c.col, 1.25))); gr.addColorStop(0.35, css(c.col)); gr.addColorStop(1, css(mul(c.col, 0.62)));
  g.fillStyle = gr;
  g.fillRect(0, -Wd / 2, L - 1.6, Wd);
  // 紙の巻き
  g.fillStyle = 'rgba(255,255,255,0.28)';
  g.fillRect(1.2, -Wd / 2, L - 4.4, Wd);
  g.fillStyle = css(mul(c.col, 0.55));
  g.fillRect(1.6, -Wd / 2, 0.25, Wd); g.fillRect(L - 3.6, -Wd / 2, 0.25, Wd);
  // 先
  g.fillStyle = gr;
  g.beginPath(); g.moveTo(L - 1.6, -Wd / 2); g.lineTo(L, -0.12); g.lineTo(L, 0.12); g.lineTo(L - 1.6, Wd / 2); g.closePath(); g.fill();
  g.restore();
}
function drawTableThings(g) {
  for (const lf of LEAVES) drawLeafFlat(g, lf);
  for (const c of CRAYONS) drawCrayonFlat(g, c);
  for (const d of DAISIES) drawDaisyFlat(g, d);
}

/* ---------- ざらっとした質感 ---------- */
function addGrain(g, W, H) {
  const id = g.getImageData(0, 0, W, H), d = id.data;
  const rnd = mulberry32(99);
  for (let i = 0; i < d.length; i += 4) {
    const n = (rnd() - 0.5) * 9;
    d[i] += n; d[i + 1] += n; d[i + 2] += n;
  }
  g.putImageData(id, 0, 0);
}

/* ---------- 白い覆い（綿のけば・紙吹雪） ---------- */
function makeFluff() {
  const rnd = mulberry32(2024);
  const F = { blobs: [], wisps: [], conf: [] };
  const inTable = () => ({ x: lerp(TABLE.x0 + 1, TABLE.x1 - 1, rnd()), z: lerp(TABLE.z0 + 1, TABLE.z1 - 1, rnd()) });
  for (let i = 0; i < 170; i++) { const p = inTable(); F.blobs.push({ x: p.x, z: p.z, r: 4 + rnd() * 10, a: 0.25 + rnd() * 0.3 }); }
  for (let i = 0; i < 520; i++) {
    const p = inTable();
    F.wisps.push({ x: p.x, z: p.z, L: 2 + rnd() * 7, a: rnd() * TAU, k: (rnd() - 0.5) * 1.6, w: 0.08 + rnd() * 0.16 });
  }
  for (let i = 0; i < 620; i++) {
    const p = inTable();
    F.conf.push({ x: p.x, z: p.z, r: rnd() * TAU, s: 0.55 + rnd() * 0.6, round: rnd() < 0.55, sh: 0.9 + rnd() * 0.1 });
  }
  return F;
}
function drawFluff(c, F) {
  // ふんわりした綿のかたまり
  for (const b of F.blobs) {
    const e = groundEllipse(b.x, b.z, b.r, 0.3);
    fillSoftEllipse(c, e, [255, 255, 255], b.a, [[0.5, 0.6]]);
  }
  // 綿の繊維
  c.lineCap = 'round';
  for (const w of F.wisps) {
    c.save();
    flatAt(c, w.x, w.z, w.a, 0.2);
    c.strokeStyle = 'rgba(150,150,165,0.09)'; c.lineWidth = w.w * 2.2;
    c.beginPath(); c.moveTo(0, -0.3); c.bezierCurveTo(w.L * 0.3, w.k - 0.3, w.L * 0.6, -w.k - 0.3, w.L, -0.3); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = w.w * 0.8;
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(w.L * 0.3, w.k, w.L * 0.6, -w.k, w.L, 0); c.stroke();
    c.restore();
  }
  // 白い紙吹雪
  for (const p of F.conf) {
    c.save();
    flatAt(c, p.x + 0.15, p.z - 0.35, p.r, 0);
    c.fillStyle = 'rgba(110,110,120,0.22)';
    if (p.round) { c.beginPath(); c.arc(0, 0, p.s * 0.55, 0, TAU); c.fill(); } else c.fillRect(-p.s * 0.6, -p.s * 0.35, p.s * 1.2, p.s * 0.7);
    flatAt(c, p.x, p.z, p.r, 0.2);
    const v = (250 * p.sh) | 0;
    c.fillStyle = `rgb(${v},${v},${v + 3})`;
    if (p.round) { c.beginPath(); c.arc(0, 0, p.s * 0.55, 0, TAU); c.fill(); } else c.fillRect(-p.s * 0.6, -p.s * 0.35, p.s * 1.2, p.s * 0.7);
    c.restore();
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
}
