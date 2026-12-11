'use strict';
// 共通の描画ヘルパーと、どちらのロボットにも使う部品（モーター・電池・ケーブル・車輪・回転灯）
// 座標は「ロボット座標」：地面が y=0、上がマイナス、ロボットの前は +x。

const PAL = {
  alu: [[0, '#fbfcfd'], [0.3, '#d3d9df'], [0.55, '#f1f4f7'], [0.8, '#b9c1c9'], [1, '#8f98a2']],
  steel: [[0, '#a3acb6'], [0.35, '#6c7580'], [0.6, '#858f9a'], [1, '#434a53']],
  chrome: [[0, '#ffffff'], [0.25, '#c7ced6'], [0.5, '#7f8a96'], [0.7, '#e3e8ee'], [1, '#7a8591']],
  blue: [[0, '#74a8f2'], [0.18, '#3f7fe0'], [0.7, '#2a63c4'], [1, '#1b4797']],
  yellow: [[0, '#ffe27a'], [0.2, '#ffc928'], [0.7, '#f0a800'], [1, '#c07f00']],
  ttY: [[0, '#ffe680'], [0.5, '#ffcf2e'], [1, '#d89c00']],
  black: [[0, '#55595f'], [0.5, '#2c2f33'], [1, '#18191c']],
  cell: [[0, '#b8f08f'], [0.35, '#4fb33a'], [0.75, '#2c7d1f'], [1, '#1a4f12']],
  visor: [[0, '#3a4456'], [1, '#0c1017']],
  glass: [[0, '#d8f0ff'], [0.45, '#8cc4ea'], [1, '#4d88bb']],
  shadeX: [[0, 'rgba(0,0,0,0.22)'], [0.15, 'rgba(255,255,255,0.10)'], [0.45, 'rgba(255,255,255,0)'], [0.85, 'rgba(0,0,0,0.06)'], [1, 'rgba(0,0,0,0.25)']],
  domeO: [[0, '#ffd9a0'], [0.4, '#ff9a2e'], [1, '#c95600']],
  domeG: [[0, '#c9ffb8'], [0.4, '#45d64a'], [1, '#17861f']],
  rubber: [[0, '#4b4b4b'], [0.62, '#2b2b2b'], [0.9, '#1a1a1a'], [1, '#0f0f0f']],
  hub: [[0, '#ffffff'], [0.5, '#c9d0d8'], [1, '#8a939d']],
  hubY: [[0, '#fff1b0'], [0.5, '#ffc21a'], [1, '#c98a00']],
  copper: [[0, '#ffd0a0'], [0.5, '#d07a38'], [1, '#8c4a1a']],
  servo: [[0, '#6f9bff'], [0.5, '#2f5fd8'], [1, '#1b3d96']],
};

const _gc = new WeakMap();
function _cache(c) { let m = _gc.get(c); if (!m) { m = new Map(); _gc.set(c, m); } return m; }
function LG(c, pal, x0, y0, x1, y1) {
  const k = 'L' + pal + x0 + ',' + y0 + ',' + x1 + ',' + y1, m = _cache(c);
  let g = m.get(k);
  if (!g) { g = c.createLinearGradient(x0, y0, x1, y1); PAL[pal].forEach(s => g.addColorStop(s[0], s[1])); m.set(k, g); }
  return g;
}
function RG(c, pal, x, y, r0, r1, fx, fy) {
  const k = 'R' + pal + x + ',' + y + ',' + r0 + ',' + r1 + ',' + fx + ',' + fy, m = _cache(c);
  let g = m.get(k);
  if (!g) { g = c.createRadialGradient(fx == null ? x : fx, fy == null ? y : fy, r0, x, y, r1); PAL[pal].forEach(s => g.addColorStop(s[0], s[1])); m.set(k, g); }
  return g;
}
function rrect(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arcTo(x + w, y, x + w, y + r, r);
  c.lineTo(x + w, y + h - r); c.arcTo(x + w, y + h, x + w - r, y + h, r);
  c.lineTo(x + r, y + h); c.arcTo(x, y + h, x, y + h - r, r);
  c.lineTo(x, y + r); c.arcTo(x, y, x + r, y, r); c.closePath();
}
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); }
function fillRR(c, x, y, w, h, r, fill, stroke, lw) {
  rrect(c, x, y, w, h, r); c.fillStyle = fill; c.fill();
  if (stroke) { c.lineWidth = lw || 1.5; c.strokeStyle = stroke; c.stroke(); }
}
// ネジ（十字穴）
function screw(c, x, y, r = 4) {
  circ(c, x, y, r); c.fillStyle = '#c3cad2'; c.fill();
  c.lineWidth = 1; c.strokeStyle = '#69717b'; c.stroke();
  c.beginPath(); c.moveTo(x - r * 0.6, y); c.lineTo(x + r * 0.6, y); c.moveTo(x, y - r * 0.6); c.lineTo(x, y + r * 0.6);
  c.strokeStyle = '#555c64'; c.lineWidth = 1.2; c.stroke();
  circ(c, x - r * 0.35, y - r * 0.4, r * 0.28); c.fillStyle = 'rgba(255,255,255,0.8)'; c.fill();
}
// 金属板の丸穴の列
function holes(c, x0, x1, y, step, r) {
  for (let x = x0; x <= x1 + 0.1; x += step) {
    circ(c, x, y, r); c.fillStyle = '#3a414a'; c.fill();
    c.beginPath(); c.arc(x, y, r, 0.2, Math.PI - 0.2); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1.2; c.stroke();
  }
}
function rivet(c, x, y, r, col) {
  circ(c, x, y, r); c.fillStyle = col; c.fill();
  circ(c, x - r * 0.3, y - r * 0.3, r * 0.4); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fill();
}
// 光の玉（加算っぽい柔らかい光）
function glow(c, x, y, r, col, a) {
  if (a <= 0.01) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col.replace('A', a.toFixed(3)));
  g.addColorStop(1, col.replace('A', '0'));
  c.fillStyle = g; circ(c, x, y, r); c.fill();
}

// ---------- 共通部品 ----------
// 黄色いギアボックス付き DC モーター（ロボット工作キットでおなじみの形）
function drawMotor(c, st, dx, dy) {
  c.save(); c.translate(dx, dy);
  if (st.shake > 0) c.translate(Math.sin(st.t * 90) * 1.6 * st.shake, Math.cos(st.t * 77) * 1.2 * st.shake);
  // 取付ブラケット
  fillRR(c, -176, -134, 96, 6, 2, LG(c, 'alu', 0, -134, 0, -128), '#7d8690', 1);
  // モーター缶（銀色の円筒を横から）
  fillRR(c, -168, -181, 52, 42, 7, LG(c, 'chrome', 0, -181, 0, -139), '#6b7580', 1.5);
  for (const x of [-156, -146]) { c.beginPath(); c.moveTo(x, -179); c.lineTo(x, -141); c.strokeStyle = 'rgba(80,90,100,0.45)'; c.lineWidth = 1.5; c.stroke(); }
  // 黒いエンドキャップと銅の端子
  fillRR(c, -177, -176, 12, 32, 3, LG(c, 'black', 0, -176, 0, -144), '#111', 1);
  fillRR(c, -183, -172, 7, 5, 1, LG(c, 'copper', 0, -172, 0, -167));
  fillRR(c, -183, -153, 7, 5, 1, LG(c, 'copper', 0, -153, 0, -148));
  // 黄色いギアボックス
  fillRR(c, -122, -190, 40, 60, 5, LG(c, 'ttY', -122, 0, -82, 0), '#b78200', 1.6);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-119, -187, 5, 54);
  screw(c, -115, -183, 3); screw(c, -89, -183, 3); screw(c, -115, -137, 3); screw(c, -89, -137, 3);
  // 出力軸（白い樹脂ハブ）
  circ(c, -102, -160, 9); c.fillStyle = '#f5f3ea'; c.fill(); c.strokeStyle = '#b9b39d'; c.lineWidth = 1.2; c.stroke();
  c.save(); c.translate(-102, -160); c.rotate(st.wheel || 0);
  c.fillStyle = '#6a6555'; c.fillRect(-4, -1.6, 8, 3.2); c.restore();
  // 電源ランプ
  circ(c, -92, -196, 4.5); c.fillStyle = st.power ? '#7dff8e' : '#2f5a37'; c.fill();
  c.strokeStyle = '#1b2b1e'; c.lineWidth = 1; c.stroke();
  if (st.power) glow(c, -92, -196, 16, 'rgba(120,255,140,A)', 0.55 + 0.2 * Math.sin(st.t * 5));
  fillRR(c, -96, -192, 8, 3, 1, '#333');
  c.restore();
}
const MOTOR_BB = [-185, -202, -80, -126];

// 単三電池4本の電池ボックス
function drawBattery(c, st, dx, dy) {
  c.save(); c.translate(dx, dy);
  fillRR(c, -72, -174, 92, 46, 6, LG(c, 'black', 0, -174, 0, -128), '#0e0f11', 1.5);
  for (const [y0, y1] of [[-168, -152], [-149, -133]]) {
    fillRR(c, -62, y0, 70, y1 - y0, 7, LG(c, 'cell', 0, y0, 0, y1));
    fillRR(c, -62, y0, 18, y1 - y0, 7, LG(c, 'chrome', 0, y0, 0, y1));
    fillRR(c, 7, y0 + 4, 5, y1 - y0 - 8, 2, '#c8ced5');
  }
  // バネ
  c.beginPath(); c.moveTo(-67, -168);
  for (let i = 0; i < 8; i++) c.lineTo(i % 2 ? -64 : -69, -168 + i * 4.5);
  c.strokeStyle = '#c9d0d8'; c.lineWidth = 1.6; c.stroke();
  // スライドスイッチ
  fillRR(c, -6, -181, 22, 8, 2, '#202226');
  fillRR(c, st.power ? 5 : -3, -180, 8, 6, 1.5, '#f1f1ee');
  // 光沢の帯
  if (st.shine > 0 && st.shine < 1) {
    const x = -70 + st.shine * 100;
    c.save(); rrect(c, -72, -174, 92, 46, 6); c.clip();
    const g = c.createLinearGradient(x - 20, 0, x + 20, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(x - 20, -174, 40, 46); c.restore();
  }
  c.restore();
}
const BATT_BB = [-74, -184, 22, -126];

// 赤黒のケーブル（電池→モーター）
function bez(p, t) {
  const u = 1 - t;
  return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6],
    u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]];
}
function drawCable(c, st, p) {
  c.lineCap = 'round';
  for (const [ox, col, w] of [[3, '#1d1e21', 6], [-3, '#d6342b', 6]]) {
    c.beginPath(); c.moveTo(p[0] + ox, p[1]); c.bezierCurveTo(p[2] + ox, p[3], p[4] + ox, p[5], p[6] + ox, p[7]);
    c.strokeStyle = col; c.lineWidth = w; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(p[0] + ox - 1.5, p[1]); c.bezierCurveTo(p[2] + ox - 1.5, p[3] - 1.5, p[4] + ox - 1.5, p[5] - 1.5, p[6] + ox - 1.5, p[7]); c.stroke();
  }
  // 電気のひかり
  if (st.flow > 0 && st.flow < 1) {
    for (let k = 0; k < 3; k++) {
      const tt = Math.min(1, Math.max(0, st.flow * 1.3 - k * 0.12));
      const q = bez(p, tt);
      glow(c, q[0], q[1], 16 - k * 3, 'rgba(255,240,140,A)', 0.9 - k * 0.25);
    }
  }
  // コネクタ（白い樹脂）
  fillRR(c, p[0] - 8, p[1] - 6, 16, 11, 2, '#f3f1e8', '#a9a593', 1.2);
  fillRR(c, p[6] - 8, p[7] - 6, 16, 11, 2, '#f3f1e8', '#a9a593', 1.2);
}

// タイヤ＋ホイール。中心はバヨネット穴：軸の爪と同じ形の穴に差し込み、少し回してロックする。
// st[lockKey] が undefined＝まだ付いていない（穴だけ）。数値＝ロックの回転量（軸の爪が見える）。
function drawWheel(c, st, cx, cy, R, hubPal, bay, lockKey) {
  const lk = st[lockKey], rot = (st.wheel || 0) + (lk || 0);
  c.save(); c.translate(cx, cy);
  circ(c, 0, 0, R); c.fillStyle = RG(c, 'rubber', 0, 0, R * 0.3, R); c.fill();
  c.save(); c.rotate(rot);
  c.fillStyle = '#3d3d3d';
  const n = 18;
  for (let i = 0; i < n; i++) { c.rotate(Math.PI * 2 / n); c.fillRect(-R * 0.07, -R, R * 0.14, R * 0.17); }
  c.restore();
  circ(c, 0, 0, R * 0.79); c.strokeStyle = '#121212'; c.lineWidth = 2.5; c.stroke();
  const hr = R * 0.64;
  circ(c, 0, 0, hr); c.fillStyle = RG(c, hubPal, 0, 0, 2, hr, -hr * 0.3, -hr * 0.3); c.fill();
  c.strokeStyle = 'rgba(70,75,85,0.8)'; c.lineWidth = 1.5; c.stroke();
  c.save(); c.rotate(rot);
  for (let i = 0; i < 5; i++) {
    c.rotate(Math.PI * 2 / 5);
    c.beginPath(); c.moveTo(-hr * 0.24, -hr * 0.5); c.lineTo(hr * 0.24, -hr * 0.5); c.lineTo(hr * 0.36, -hr * 0.86); c.lineTo(-hr * 0.36, -hr * 0.86); c.closePath();
    c.fillStyle = '#2a2e34'; c.fill();
  }
  // ハブ中央の台座とバヨネット穴
  circ(c, 0, 0, 21); c.fillStyle = '#d8dde3'; c.fill(); c.strokeStyle = 'rgba(60,65,75,0.7)'; c.lineWidth = 1.2; c.stroke();
  polyPath(c, [bay.poly]); c.fillStyle = '#15181c'; c.fill(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.2; c.stroke();
  c.restore();
  if (lk !== undefined) drawBayKey(c, 0, 0, bay.poly, st.wheel || 0);
  // 固定のつや
  c.beginPath(); c.arc(0, 0, R * 0.9, Math.PI * 1.1, Math.PI * 1.45); c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3; c.stroke();
  c.restore();
}

// 回転灯
function drawBeacon(c, st, x, y, pal, glowCol) {
  fillRR(c, x - 21, y - 13, 42, 14, 3, LG(c, 'black', 0, y - 13, 0, y + 1), '#0d0d0f', 1);
  c.save();
  c.beginPath(); c.moveTo(x - 16, y - 12); c.lineTo(x - 16, y - 34); c.arc(x, y - 34, 16, Math.PI, 0); c.lineTo(x + 16, y - 12); c.closePath();
  c.fillStyle = LG(c, pal, x - 16, 0, x + 16, 0); c.fill();
  c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 1.2; c.stroke();
  c.clip();
  if (st.beaconOn) {
    const s = Math.sin(st.beacon), w = 9 + 7 * Math.abs(Math.cos(st.beacon));
    const g = c.createLinearGradient(x + s * 14 - w, 0, x + s * 14 + w, 0);
    g.addColorStop(0, 'rgba(255,255,230,0)'); g.addColorStop(0.5, 'rgba(255,255,230,0.95)'); g.addColorStop(1, 'rgba(255,255,230,0)');
    c.fillStyle = g; c.fillRect(x - 16, y - 52, 32, 42);
  }
  for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 6, y - 12); c.lineTo(x + i * 6, y - 50); c.strokeStyle = 'rgba(255,255,255,0.16)'; c.lineWidth = 1; c.stroke(); }
  c.restore();
  c.beginPath(); c.moveTo(x - 10, y - 18); c.lineTo(x - 10, y - 38); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke();
  if (st.beaconOn) glow(c, x, y - 30, 50, glowCol, 0.35 + 0.25 * Math.max(0, Math.cos(st.beacon)));
}
