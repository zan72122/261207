// 場面2 よぞらと オーロラ — 天の川の夜空、雪の山なみ、見下ろす小さな村、星の塔ともみの木。座標は背景座標 1600×1200（y 下向き）
import { ok, oklin, okrgb } from '../color.js';

const W = 1600, H = 1200, TAU = Math.PI * 2;
const { sin, cos, min, max, abs, floor, exp, sqrt, pow, PI } = Math;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const lerp3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// ───────── 村（窓の位置は毎フレームの灯りと共有するので定数で持つ） x, y=地面の中央, 大きさ, 壁の色相, 向き(1=右奥へ伸びる)
const HOUSES = [
  [596, 498, .88, 28, 1], [700, 490, .82, 200, -1], [906, 488, .80, 85, 1], [1006, 496, .88, 350, -1],
  [532, 533, 1.10, 350, 1], [648, 529, 1.12, 80, -1], [850, 521, 1.04, 15, 1], [958, 532, 1.16, 215, 1], [1078, 530, 1.08, 30, -1],
  [578, 582, 1.36, 75, 1], [708, 577, 1.30, 5, -1], [908, 576, 1.34, 205, -1], [1044, 584, 1.4, 40, 1],
  [500, 648, 1.6, 345, 1], [800, 650, 1.62, 40, -1], [1110, 650, 1.62, 200, -1],
];
const CHURCH = [778, 540, 1.16], WIN = [];            // WIN: x, y, 窓の大きさ
for (const [x, y, s, , f] of HOUSES) { WIN.push([x - f * 15 * s, y - 11 * s, 7.6 * s]); WIN.push([x + f * 14 * s, y - 12.5 * s, 6.6 * s]); }
WIN.push([CHURCH[0], CHURCH[1] - 17 * CHURCH[2], 10.5], [CHURCH[0], CHURCH[1] - 58 * CHURCH[2], 8.5]);
const NWIN = WIN.length, ORDER = WIN.map((_, i) => (i * 13 + 5) % NWIN);   // 34個と互いに素な歩幅で散らす
ORDER.sort((a, b) => (WIN[a][1] > 600) - (WIN[b][1] > 600));               // 玉の山に隠れる下の家は後半

// ───────── 塗りの道具
const stamps = new Map(); let grain = null;
function stamp(L, C, h) {                              // 柔らかい丸の判（中心→縁へ滑らかに消える）
  const k = L + '|' + C + '|' + h; let c = stamps.get(k);
  if (!c) { c = mk(96, 96); const g = c.getContext('2d'), G = g.createRadialGradient(48, 48, 0, 48, 48, 48);
    for (let i = 0; i <= 8; i++) { const t = i / 8; G.addColorStop(t, ok(L, C, h, pow(1 - t * t, 2))); } g.fillStyle = G; g.fillRect(0, 0, 96, 96); stamps.set(k, c); }
  return c;
}
function blob(g, x, y, rx, ry, col, a = 1, rot = 0) {
  g.globalAlpha = a; const s = stamp(col[0], col[1], col[2]);
  if (rot) { g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(s, -rx, -ry, rx * 2, ry * 2); g.restore(); } else g.drawImage(s, x - rx, y - ry, rx * 2, ry * 2);
  g.globalAlpha = 1;
}
const lg = (g, x0, y0, x1, y1, ...st) => { const G = g.createLinearGradient(x0, y0, x1, y1); st.forEach(s => G.addColorStop(s[0], ok(s[1], s[2], s[3], s[4] ?? 1))); return G; };
const poly = (g, P, close = true) => { g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); if (close) g.closePath(); };
function jag(a, b, n, amp, R) {                        // 中点ずらしの折れ線
  let P = [a, b];
  for (let k = 0; k < n; k++) { const Q = [P[0]]; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], m = (R() - .5) * amp, dx = q[0] - p[0], dy = q[1] - p[1], l = sqrt(dx * dx + dy * dy) || 1;
    Q.push([(p[0] + q[0]) / 2 - dy / l * m, (p[1] + q[1]) / 2 + dx / l * m], q); } P = Q; amp *= .55; }
  return P;
}
function grainTile(R) {
  const c = mk(256, 256), g = c.getContext('2d'), I = g.createImageData(256, 256), d = I.data, A = okrgb(.92, .05, 200), B = okrgb(.22, .1, 285);
  for (let i = 0; i < d.length; i += 4) { const v = R() + R() - 1, q = v > 0 ? A : B; d[i] = q[0] * 255; d[i + 1] = q[1] * 255; d[i + 2] = q[2] * 255; d[i + 3] = abs(v) * 30; }
  g.putImageData(I, 0, 0); return c;
}
function paper(g, w, h, a = 1) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = g.createPattern(grain, 'repeat'); g.fillRect(0, 0, w, h); g.restore(); }
function sparkle(g, x, y, r, col, a = 1, thin = .1) {   // 四方へ伸びる星
  blob(g, x, y, r * .9, r * .9, col, a * .5); g.globalAlpha = a; g.fillStyle = ok(.97, .035, col[2]); g.beginPath();
  for (let i = 0; i < 8; i++) { const q = i * PI / 4, k = i & 1 ? r * thin : r * (i % 4 ? .72 : 1); g[i ? 'lineTo' : 'moveTo'](x + sin(q) * k, y - cos(q) * k); } g.closePath(); g.fill();
  g.beginPath(); g.arc(x, y, r * .2, 0, TAU); g.fill(); g.globalAlpha = 1;
}
function star5(g, x, y, r, rot = 0, inner = .56) {      // ふっくらした五つ星の輪郭
  const P = []; for (let i = 0; i < 10; i++) { const q = rot + i * PI / 5, k = i & 1 ? r * inner : r; P.push([x + sin(q) * k, y - cos(q) * k]); }
  g.beginPath(); for (let i = 0; i < 10; i++) { const p = P[i], n = P[(i + 1) % 10]; if (!i) { const l = P[9]; g.moveTo((l[0] + p[0]) / 2, (l[1] + p[1]) / 2); } g.quadraticCurveTo(p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); } g.closePath();
}

// ───────── 空
const mwY = x => 455 - (x - 200) * .40 + sin(x * .0042 + .6) * 34;   // 天の川の中心線（左下→右上）
function sky(R) {
  const c = mk(W, H), g = c.getContext('2d');
  g.fillStyle = lg(g, 0, 0, 0, 620, [0, .285, .125, 277], [.28, .345, .13, 268], [.52, .43, .115, 248], [.74, .55, .10, 218], [.92, .68, .085, 195], [1, .74, .075, 190]); g.fillRect(0, 0, W, H);
  blob(g, 1420, 120, 620, 420, [.42, .165, 305], .62); blob(g, 120, 60, 520, 330, [.36, .14, 292], .55); blob(g, 260, 420, 620, 300, [.55, .105, 205], .5);
  blob(g, 1330, 430, 560, 210, [.64, .125, 330], .42); blob(g, 800, 470, 760, 170, [.74, .10, 180], .45); blob(g, 760, 60, 520, 260, [.33, .13, 268], .5);
  // 筆あと：天の川に沿う長い塗り
  const br = [[.42, .13, 285], [.50, .11, 230], [.32, .13, 275], [.46, .15, 310], [.55, .10, 205]];
  for (let i = 0; i < 260; i++) { const x = R() * W, y = pow(R(), .8) * 560; blob(g, x, y, 70 + R() * 170, 7 + R() * 20, br[floor(R() * 5)], .10 + R() * .12, -.36 + (R() - .5) * .22); }
  // 天の川：広いもや → 明るい芯 → 暗い筋 → 星の砂
  for (let i = 0; i < 90; i++) { const x = -60 + R() * 1720, o = (R() + R() + R() - 1.5) * 150; blob(g, x, mwY(x) + o, 90 + R() * 120, 40 + R() * 50, [[.58, .11, 285], [.60, .12, 320], [.58, .10, 240]][i % 3], .13, -.38); }
  for (let i = 0; i < 120; i++) { const x = 60 + R() * 1560, o = (R() + R() + R() - 1.5) * 62, k = .55 + .45 * sin(x * .009 + 1); blob(g, x, mwY(x) + o, 36 + R() * 70, 14 + R() * 26, [[.84, .065, 75], [.82, .08, 345], [.84, .06, 215], [.80, .09, 310]][i % 4], .16 * k + .05, -.38 + (R() - .5) * .3); }
  let off = 6; for (let x = 120; x < 1600; x += 13) { off += (R() - .5) * 15; off *= .95; const w = .35 + .65 * abs(sin(x * .0075 + .4)); blob(g, x, mwY(x) + off + 6, 30 + R() * 22, (7 + R() * 9) * w + 2, [.36, .13, 285], .46 * w, -.38 + (R() - .5) * .5);
    if (R() < .3) { const s = R() < .5 ? -1 : 1, q = -.38 + s * (.5 + R() * .4), l = 26 + R() * 34; blob(g, x + cos(q) * l * .7, mwY(x) + off + sin(q) * l * .7, l, 5 + R() * 5, [.37, .13, 288], .34 * w, q); } }
  const cols = [ok(.96, .03, 215), ok(.94, .06, 85), ok(.90, .07, 345), ok(.92, .05, 180), ok(.88, .08, 300)];
  for (let k = 0; k < 5; k++) { g.fillStyle = cols[k]; for (let q = 0; q < 3; q++) { g.globalAlpha = [.42, .66, .9][q]; g.beginPath();
    for (let i = 0; i < 150; i++) { const x = R() * W, y = i < 105 ? mwY(x) + (R() + R() + R() - 1.5) * 105 : R() * 520, r = (.55 + R() * .55) * (1 + q * .22); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); } }
  g.globalAlpha = 1;
  // 中くらいの星（にじみつき）と、大きな星
  const sc = [[.93, .06, 215], [.93, .08, 88], [.86, .11, 350], [.90, .08, 175], [.84, .11, 300]];
  for (let i = 0; i < 130; i++) { const x = R() * W, y = pow(R(), 1.1) * 470, r = 1.3 + pow(R(), 3) * 2.6, q = sc[floor(R() * 5)]; blob(g, x, y, r * 5, r * 5, q, .55); g.fillStyle = ok(.97, .03, q[2]); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
  for (const [x, y, r, k] of [[352, 62, 21, 1], [468, 196, 14, 0], [612, 40, 15, 2], [1012, 178, 13, 3], [1148, 70, 18, 1], [1500, 60, 16, 0], [90, 40, 15, 4], [1560, 300, 14, 1], [735, 128, 11, 4], [905, 52, 12, 0]]) sparkle(g, x, y, r, sc[k], .95);
  paper(g, W, H, .8); return c;
}

// ───────── 雪の山ひとつ。左上から月あかり。l*=光る面 / s*=影の面（奥ほど空の色へ溶ける）
function peak(g, x, y, w, h, R, P) {
  const top = [x, y - h], lx = x - w * (.46 + R() * .1), rx = x + w * (.46 + R() * .1);
  const mL = [lerp(lx, x, .56), y - h * .43], mR = [lerp(rx, x, .56), y - h * .45];
  const LE = jag([lx, y], mL, 3, h * .10, R).concat(jag(mL, top, 3, h * .09, R).slice(1)), RE = jag(top, mR, 3, h * .10, R).concat(jag(mR, [rx, y], 3, h * .10, R).slice(1));
  const k1 = [x + w * (.03 + R() * .05), y - h * .68], k2 = [x - w * (.01 + R() * .05), y - h * .40], k3 = [x + w * (.05 + R() * .07), y];
  const RG = jag(top, k1, 2, h * .07, R).concat(jag(k1, k2, 2, h * .09, R).slice(1), jag(k2, k3, 2, h * .1, R).slice(1));
  g.save(); poly(g, LE.concat(RE.slice(1))); g.fillStyle = lg(g, 0, y - h, 0, y, [0, ...P.s0], [1, ...P.s1]); g.fill(); g.clip();
  poly(g, LE.concat(RG.slice(1))); g.fillStyle = lg(g, x - w * .3, y - h, x, y, [0, ...P.l0], [.55, ...P.l1], [1, ...P.l2]); g.fill();
  // 光る面を割る谷の影・影の面を割る照り返し
  const wedge = (sx, sy, dx, dy, th, col, a) => { const e = [sx + dx, sy + dy], A = jag([sx, sy], e, 3, h * .07, R), B = jag(e, [sx + dx * .30 + th, sy + dy * .55], 2, h * .06, R); poly(g, A.concat(B.slice(1))); g.fillStyle = ok(...col, a); g.fill(); };
  for (let i = 0; i < 6; i++) { const t = .10 + i * .145 + R() * .05, p = RG[floor(t * (RG.length - 1))]; wedge(p[0], p[1], -w * (.10 + .15 * t + R() * .07), h * (.24 + R() * .20), w * .035, P.v, .62); }
  for (let i = 0; i < 6; i++) { const t = .06 + i * .15 + R() * .05, p = RG[floor(t * (RG.length - 1))]; wedge(p[0] + 1, p[1], w * (.10 + .17 * t + R() * .07), h * (.22 + R() * .22), -w * .03, P.r, .55); }
  // 岩はだ
  g.fillStyle = ok(...P.k, .5); for (let i = 0; i < 22; i++) { const s = R() < .55 ? -1 : 1, t = .3 + R() * .65, px = x + s * w * .46 * t * R(), py = y - h + h * t, l = h * (.03 + R() * .06); g.beginPath(); g.moveTo(px, py); g.lineTo(px + s * l * .7, py + l * 1.5); g.lineTo(px + s * l * .15, py + l); g.closePath(); g.fill(); }
  // ふもとのもや
  g.fillStyle = lg(g, 0, y - h * .55, 0, y, [0, ...P.m, 0], [1, ...P.m, P.ma]); g.fillRect(lx - 9, y - h, rx - lx + 18, h + 2); g.restore();
  // 縁の光（左=月あかり、右=オーロラの緑）
  g.lineJoin = 'round'; poly(g, LE, false); g.strokeStyle = ok(.97, .03, 200, P.rim); g.lineWidth = 1.7; g.stroke(); poly(g, RE.slice(0, RE.length >> 1), false); g.strokeStyle = ok(.86, .11, 168, P.rim * .75); g.lineWidth = 1.3; g.stroke();
}
const PAL_FAR = { s0: [.55, .085, 262], s1: [.63, .08, 225], l0: [.84, .05, 215], l1: [.76, .06, 220], l2: [.70, .07, 212], v: [.62, .08, 250], r: [.63, .08, 238], k: [.5, .08, 268], m: [.70, .08, 200], ma: .85, rim: .5 };
const PAL_MAIN = { s0: [.45, .13, 280], s1: [.56, .115, 262], l0: [.97, .025, 200], l1: [.87, .055, 215], l2: [.73, .09, 235], v: [.55, .115, 272], r: [.57, .105, 250], k: [.38, .09, 290], m: [.64, .085, 222], ma: .75, rim: .9 };

function firTiny(g, x, y, h) {                           // 遠景の小さなもみの木（段ごとに雪、右は影）
  const w = h * .56, S = (a, b, k0, k1, col) => { g.fillStyle = col; for (let k = 2; k >= 0; k--) { const yt = y - h + h * k * .235, yb = y - h + h * (.42 + k * .27), hw = w * (.27 + k * .115); g.beginPath(); g.moveTo(x, yt); g.quadraticCurveTo(x + hw * a * .35, lerp(yt, yb, .6), x + hw * a, lerp(yt, yb, k0)); g.quadraticCurveTo(x + hw * (a + b) * .5, lerp(yt, yb, k1), x + hw * b, lerp(yt, yb, k0)); g.quadraticCurveTo(x + hw * b * .35, lerp(yt, yb, .6), x, yt); g.fill(); if (!k) break; } };
  S(-1, 1, .97, 1.12, ok(.36, .075, 205)); S(0, 1, .97, 1.1, ok(.28, .08, 255, .75)); S(-.94, .22, .80, .72, ok(.91, .035, 208)); S(0, .82, .78, .70, ok(.68, .085, 250));
}
function house(g, x, y, s, hue, f) {                      // 見下ろす小さな家。正面(妻)+横の壁+雪の屋根
  g.save(); g.translate(x, y); g.scale(s * f, s);
  blob(g, 6, 2, 46, 12, [.42, .12, 280], .65);
  g.fillStyle = lg(g, 0, -22, 0, 0, [0, .40, .085, hue - 40], [1, .33, .09, 300]); g.fillRect(1, -21, 30, 20);
  g.fillStyle = lg(g, -32, 0, 2, 0, [0, .62, .095, hue], [1, .47, .10, hue - 12]); g.beginPath(); g.moveTo(-32, 1); g.lineTo(-32, -20); g.lineTo(-15, -38); g.lineTo(2, -20); g.lineTo(2, 1); g.closePath(); g.fill();
  g.strokeStyle = ok(.36, .09, hue - 20, .55); g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(-32, -k * 5.2); g.lineTo(2, -k * 5.2); g.stroke(); }
  // 戸と窓（暗い時の色）
  g.fillStyle = ok(.35, .10, 20); g.beginPath(); g.roundRect(-28.5, -11, 7, 12, 3); g.fill();
  g.fillStyle = ok(.34, .07, 268); g.strokeStyle = ok(.80, .05, 70); g.lineWidth = 1.4; g.beginPath(); g.roundRect(-18.8, -15.5, 7.6, 9, 1.6); g.fill(); g.stroke(); g.beginPath(); g.roundRect(10.7, -16.4, 6.6, 7.8, 1.4); g.fill(); g.stroke();
  // 煙突
  g.fillStyle = ok(.44, .10, 15); g.fillRect(14, -46, 7, 14); g.fillStyle = ok(.93, .03, 215); g.beginPath(); g.roundRect(12.6, -49, 9.8, 5, 2.4); g.fill();
  // 屋根：厚い雪。手前の面は月あかり、軒の下に紫の影
  g.fillStyle = ok(.50, .12, 282); g.beginPath(); g.moveTo(-15, -39); g.lineTo(18, -39); g.lineTo(36, -17); g.lineTo(3, -16); g.closePath(); g.fill();
  g.fillStyle = lg(g, 0, -44, 18, -16, [0, .95, .025, 205], [.6, .85, .055, 225], [1, .74, .08, 250]); g.beginPath(); g.moveTo(-15, -44); g.quadraticCurveTo(2, -46, 18, -43); g.quadraticCurveTo(28, -34, 36, -22); g.quadraticCurveTo(34, -17, 29, -19.5); g.quadraticCurveTo(24, -16, 18, -19.5); g.quadraticCurveTo(11, -16, 4, -19); g.quadraticCurveTo(-4, -30, -15, -44); g.fill();
  g.strokeStyle = ok(.93, .035, 200); g.lineWidth = 6.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-34, -18); g.lineTo(-15, -40); g.lineTo(4, -19); g.stroke();
  g.strokeStyle = ok(.70, .09, 262, .8); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-32.5, -15.4); g.lineTo(-15, -36.4); g.lineTo(2.2, -16.6); g.stroke();
  g.fillStyle = ok(.90, .04, 212); g.beginPath(); g.ellipse(-24, 2, 13, 3.4, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(18, 1, 17, 3, 0, 0, TAU); g.fill(); g.restore();
}
function church(g, [x, y, s]) {
  g.save(); g.translate(x, y); g.scale(s, s); blob(g, 4, 2, 54, 13, [.42, .12, 280], .65);
  g.fillStyle = lg(g, -16, 0, 16, 0, [0, .74, .055, 60], [.5, .58, .07, 30], [1, .42, .09, 320]); g.fillRect(-15, -74, 30, 75);
  g.fillStyle = ok(.36, .08, 270); g.strokeStyle = ok(.84, .05, 75); g.lineWidth = 1.5; for (const [yy, h] of [[-10, 16], [-52, 12]]) { g.beginPath(); g.moveTo(-5, yy); g.lineTo(-5, yy - h + 5); g.arc(0, yy - h + 5, 5, PI, 0); g.lineTo(5, yy); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = ok(.92, .035, 212); g.beginPath(); g.roundRect(-18, -42, 36, 5.5, 2.7); g.fill();
  g.fillStyle = lg(g, -22, 0, 22, 0, [0, .95, .025, 205], [.48, .84, .06, 230], [.52, .60, .11, 275], [1, .50, .12, 285]); g.beginPath(); g.moveTo(0, -126); g.quadraticCurveTo(7, -96, 21, -74); g.quadraticCurveTo(14, -68, 7, -72); g.quadraticCurveTo(0, -67, -7, -72); g.quadraticCurveTo(-14, -68, -21, -74); g.quadraticCurveTo(-7, -96, 0, -126); g.fill();
  for (const [ex, w] of [[-11, 13], [13, 12]]) { g.fillStyle = ok(.90, .04, 212); g.beginPath(); g.ellipse(ex, 2, w, 3.6, 0, 0, TAU); g.fill(); }
  blob(g, 0, -130, 20, 20, [.88, .14, 85], .8); g.fillStyle = ok(.93, .13, 92); star5(g, 0, -130, 9); g.fill(); g.restore();
}

// ───────── 山なみ・谷・村
const LK = 1.5;
function land(R) {
  const c = mk(W * LK, H * LK), g = c.getContext('2d'); g.scale(LK, LK);
  for (const [x, w, h] of [[60, 260, 118], [235, 230, 92], [380, 250, 128], [520, 200, 76], [655, 240, 98], [800, 200, 66], [930, 240, 92], [1080, 230, 112], [1230, 240, 90], [1375, 250, 124], [1540, 240, 100]]) peak(g, x, 482, w, h, R, PAL_FAR);
  g.fillStyle = lg(g, 0, 425, 0, 490, [0, .74, .085, 190, 0], [1, .74, .085, 190, .55]); g.globalCompositeOperation = 'source-atop'; g.fillRect(0, 425, W, 65); g.globalCompositeOperation = 'source-over';
  for (const [x, w, h] of [[640, 300, 118], [905, 300, 108], [470, 370, 168], [1100, 380, 182], [1420, 500, 250], [300, 400, 190], [1236, 330, 150]]) peak(g, x, 540, w, h, R, PAL_MAIN);
  // 雪の丘。f=稜線の高さ、奥から順に重ねる
  const hill = (f, c0, c1, dep, forest) => {
    const P = []; for (let x = -10; x <= 1610; x += 10) P.push([x, f(x)]); const y0 = min(...P.map(p => p[1]));
    g.save(); poly(g, P.concat([[1610, H], [-10, H]])); g.fillStyle = lg(g, 0, y0, 0, y0 + dep, [0, ...c0], [.35, ...lerp3(c0, c1, .55)], [1, ...c1]); g.fill(); g.clip();
    for (let i = 0; i < 26; i++) { const x = R() * W, y = f(x) + 8 + R() * dep * .8, s = f(x + 20) - f(x - 20); blob(g, x, y, 50 + R() * 110, 5 + R() * 11, s > 0 ? [.56, .11, 272] : [.92, .04, 205], s > 0 ? .30 : .34, clamp(s / 40, -.6, .6)); }
    g.restore(); poly(g, P, false); g.strokeStyle = ok(.96, .03, 195, .75); g.lineWidth = 2.2; g.stroke();
    for (const [a, b, n, hh, d] of forest) { const T = []; for (let i = 0; i < n; i++) { const x = lerp(a, b, R()); T.push([x, f(x) + R() * d + 3, hh * (.65 + R() * .6)]); } T.sort((p, q) => p[1] - q[1]); for (const q of T) { blob(g, q[0] + q[2] * .25, q[1], q[2] * .5, q[2] * .13, [.45, .12, 278], .5); firTiny(g, q[0], q[1], q[2]); } }
  };
  hill(x => 484 + 26 * sin(x * .006 + 1.9) + 8 * sin(x * .017), [.86, .055, 205], [.66, .09, 240], 120, [[300, 545, 34, 30, 16], [1090, 1300, 34, 30, 16], [0, 260, 26, 34, 20], [1310, 1600, 26, 34, 20]]);
  hill(x => 522 + 13 * sin(x * .0085 + .3) + 5 * sin(x * .021 + 1), [.89, .05, 205], [.68, .09, 245], 110, [[340, 500, 26, 36, 24], [1100, 1260, 26, 36, 24]]);
  for (let i = 0; i < 4; i++) house(g, ...HOUSES[i]);
  g.strokeStyle = ok(.70, .08, 262, .55); g.lineCap = 'round'; for (const [w, a] of [[15, .35], [8, .5]]) { g.lineWidth = w; g.globalAlpha = a; g.beginPath(); g.moveTo(805, 520); g.bezierCurveTo(780, 548, 860, 560, 815, 590); g.bezierCurveTo(770, 622, 900, 640, 850, 720); g.stroke(); } g.globalAlpha = 1;
  for (let i = 4; i < 9; i++) house(g, ...HOUSES[i]); church(g, CHURCH);
  for (const [x, y, s, , f] of HOUSES.slice(0, 13)) if ((x | 0) % 3 !== 1) { let px = x + f * 17.5 * s, py = y - 50 * s; for (let i = 0; i < 9; i++) { blob(g, px, py, (4 + i * 1.5) * s, (3.4 + i * 1.1) * s, [.86, .045, 250], .34 - i * .03); px += (1.5 + i * .9) * s; py -= 5.2 * s; } }
  hill(x => 583 + 15 * sin(x * .0062 + 2.6) + 5 * sin(x * .02) - 30 * smooth(400, 0, x) - 34 * smooth(1200, 1600, x), [.88, .055, 215], [.64, .10, 255], 150, [[330, 470, 18, 46, 24], [1160, 1280, 16, 46, 24], [660, 700, 3, 38, 5], [935, 965, 3, 36, 5]]);
  for (let i = 9; i < 13; i++) house(g, ...HOUSES[i]);
  blob(g, 812, 604, 70, 20, [.84, .14, 72], .7); firTiny(g, 812, 606, 84); for (let i = 0; i < 13; i++) { const t = .25 + .7 * i / 13; bulb(g, 812 + sin(i * 2.4) * 21 * t, 606 - 84 * (1 - t) - 3, 1.7, [66, 20, 85][i % 3]); } blob(g, 812, 520, 16, 16, [.90, .14, 88], .9); g.fillStyle = ok(.95, .12, 95); star5(g, 812, 520, 7); g.fill();
  for (const [x, y] of [[828, 553], [768, 556], [846, 618], [776, 625], [655, 590], [980, 592]]) { g.strokeStyle = ok(.32, .08, 290); g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 17); g.stroke(); blob(g, x + 1, y + 1, 22, 6, [.86, .14, 72], .6); bulb(g, x, y - 19, 2.4, 66); }
  hill(x => 652 + 20 * sin(x * .0052 + .7) + 6 * sin(x * .018), [.85, .06, 225], [.60, .11, 265], 190, [[300, 440, 14, 60, 30], [1180, 1300, 14, 60, 30], [600, 700, 7, 52, 20], [900, 1000, 7, 52, 20]]);
  for (let i = 13; i < 16; i++) house(g, ...HOUSES[i]);
  hill(x => 770 + 30 * sin(x * .0045 + 2.4) + 9 * sin(x * .014), [.78, .075, 235], [.52, .12, 272], 260, [[200, 620, 26, 90, 60], [980, 1400, 26, 90, 60], [640, 960, 10, 80, 60]]);
  // 下は通り抜けてきた雲：月あかりの綿雲を3列
  const PF = [[[.93, .035, 215], [.76, .08, 255], [.60, .12, 285]], [[.90, .045, 230], [.70, .10, 275], [.54, .14, 295]], [[.86, .06, 245], [.64, .12, 285], [.48, .14, 300]]];
  for (let q = 0; q < 3; q++) { const [a, b, e] = PF[q];
    for (let i = 0; i < 15; i++) { const bx = i * 118 - 30 + R() * 50, by = 905 + q * 105 + 26 * sin(i * 1.3 + q * 2) + R() * 20; blob(g, bx, by + 6, 150, 74, [.40, .13, 285], .5);
      for (const [dx, dy, r0] of [[-62, 14, 40], [58, 16, 42], [-26, -12, 50], [28, -20, 56], [2, 22, 58]]) { const x = bx + dx, y = by + dy, r = r0 * (.85 + R() * .35), G = g.createRadialGradient(x - r * .35, y - r * .5, r * .08, x, y, r); G.addColorStop(0, ok(...a)); G.addColorStop(.55, ok(...b)); G.addColorStop(1, ok(...e)); g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
      blob(g, bx, by + 74, 150, 52, e, .9); } }
  // 谷にたまる光：村のぬくもりと、オーロラの緑
  g.globalCompositeOperation = 'source-atop'; blob(g, 800, 545, 330, 70, [.80, .13, 65], .20); blob(g, 360, 470, 260, 120, [.82, .13, 172], .22); blob(g, 1240, 460, 260, 120, [.76, .13, 320], .20); g.globalCompositeOperation = 'source-over';
  paper(g, c.width, c.height, .75); return c;
}

// ───────── 手前：雪をのせたもみの木
const FB = (top, h, n, i) => top + h * pow((i + 1) / n, 1.25), FW = (w, n, i) => w * .5 * pow((i + 1) / n, .80);   // 段の裾の高さ・半幅
function tier(g, x, yb, hw, dr, R) {                      // 裾の広がった葉の1段＋上から流れる雪の冠
  const y0 = yb - dr, sag = hw * .17, m = 4 + floor(hw / 24), arc = u => yb + sag * (1 - u * u), side = (u, v) => { const t = 1 - v; return [x + 2 * t * v * hw * .34 * u + v * v * hw * u, t * t * y0 + 2 * t * v * (y0 + dr * .66) + v * v * yb]; };
  // 葉
  const edge = []; for (let i = 0; i < m; i++) { const u0 = -1 + 2 * i / m, u1 = -1 + 2 * (i + 1) / m, um = (u0 + u1) / 2; edge.push([x + hw * (um + um * .10), arc(um) + dr * (.10 + R() * .05), x + hw * u1 * (i === m - 1 ? 1.05 : .985), i === m - 1 ? yb - dr * .02 : arc(u1) - dr * .045]); }
  g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x - hw * .34, y0 + dr * .66, x - hw * 1.05, yb - dr * .02); for (const e of edge) g.quadraticCurveTo(e[0], e[1] + dr * .07, e[2], e[3]); g.quadraticCurveTo(x + hw * .34, y0 + dr * .66, x, y0); g.closePath();
  g.fillStyle = lg(g, x - hw, 0, x + hw, 0, [0, .53, .105, 180], [.35, .42, .10, 195], [.7, .31, .10, 225], [1, .25, .10, 268]); g.fill(); g.save(); g.clip();
  blob(g, x, y0 + dr * .30, hw * .9, dr * .52, [.20, .10, 275], .8);
  g.lineCap = 'round'; for (let q = 0; q < 2; q++) { g.strokeStyle = q ? ok(.66, .12, 170, .55) : ok(.22, .09, 250, .55); g.lineWidth = max(1.2, hw * .013); g.beginPath(); for (let i = 0; i < m * 4; i++) { const u = -1 + 2 * (i + R()) / (m * 4); if (q && u > .35) continue; const yy = arc(u) - dr * (.02 + R() * .16), l = dr * (.10 + R() * .06); g.moveTo(x + hw * u * .97, yy); g.quadraticCurveTo(x + hw * u * 1.0, yy + l * .6, x + hw * u * 1.05 + (R() - .5) * 3, yy + l); } g.stroke(); }
  g.restore();
  // 雪の冠：ふち上がりのなめらかな垂れ
  const T = []; for (let i = 0; i <= m; i++) T.push(.52 + (i & 1 ? .22 : .02) + (R() - .5) * .14); T[0] = T[m] = .74;
  const cap = (dy, k) => { g.beginPath(); g.moveTo(x, y0 - dr * .03 + dy * .4); const a = side(-1, .84), z = side(1, .84); g.quadraticCurveTo(x - hw * .27, y0 + dr * .54, a[0] - 1, a[1] + dy * .6); let px = a[0], py = a[1] + dy * .6;
    for (let i = 1; i <= m; i++) { const u = -1 + 2 * i / m, um = u - 1 / m, v = i === 1 || i === m - 1 ? .72 : min(T[i], T[i - 1]), yy = lerp(y0, arc(um), (T[i] + T[i - 1]) / 2 + .10) + dy, nx = i === m ? z[0] + 1 : x + clamp(hw * u * (.30 + .66 * T[i]), (x - side(1, max(0, v - .06))[0]) * .88, (side(1, max(0, v - .06))[0] - x) * .88), ny = i === m ? z[1] + dy * .6 : lerp(y0, arc(u), v - .06) + dy; g.bezierCurveTo(lerp(px, nx, .08), yy + dr * .10 * k, lerp(px, nx, .92), yy + dr * .10 * k, nx, ny); px = nx; py = ny; }
    g.quadraticCurveTo(x + hw * .27, y0 + dr * .54, x, y0 - dr * .03 + dy * .4); g.closePath(); };
  cap(dr * .055, 1.1); g.fillStyle = lg(g, x - hw, 0, x + hw, 0, [0, .56, .11, 262], [1, .32, .12, 288]); g.fill();
  cap(0, 1); g.fillStyle = lg(g, x - hw * .95, y0 + dr * .2, x + hw, yb, [0, .975, .022, 200], [.38, .93, .035, 212], [.62, .80, .07, 235], [1, .62, .11, 272]); g.fill(); g.save(); g.clip();
  blob(g, x, y0 + dr * .22, hw * .60, dr * .34, [.46, .12, 280], .66); // 上の段が落とす影
  for (let i = 0; i <= m; i++) { const u = -1 + 2 * i / m; blob(g, x + hw * u * .72, lerp(y0, arc(u), .60), hw * .10, dr * .26, [.60, .10, 262], .42, -u * .55); blob(g, x + hw * (u + .8 / m) * .74, lerp(y0, arc(u), .66), hw * .085, dr * .20, u < .2 ? [.99, .015, 195] : [.82, .07, 240], .6, -u * .55); }
  g.restore();
}
function bulb(g, x, y, r, h) { blob(g, x, y, r * 6, r * 6, [.80, .16, h], .55); blob(g, x, y, r * 2.6, r * 2.6, [.88, .15, h + 8], .8); g.fillStyle = ok(.93, .11, h + 15); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = ok(.98, .04, 95); g.beginPath(); g.arc(x - r * .25, y - r * .3, r * .5, 0, TAU); g.fill(); }
function fir(g, x, top, h, w, n, R, lights) {
  g.fillStyle = lg(g, x - w * .05, 0, x + w * .05, 0, [0, .46, .09, 40], [1, .26, .09, 330]); g.fillRect(x - w * .05, top + h * .5, w * .1, h * .55); const str = [];
  for (let i = n - 1; i >= 0; i--) { const yb = FB(top, h, n, i), hw = FW(w, n, i); tier(g, x + (R() - .5) * hw * .06, yb, hw, (yb - (i ? FB(top, h, n, i - 1) : top)) * 1.6, R);
    if (lights && i > 0 && i % 2 === lights % 2) { // 灯りのひも
      const hh = hw * .84, yy = yb - hw * .30, m = 5 + floor(hh / 24), q = t => { const u = t * 2 - 1; return [x + hh * u, yy + hw * (.36 - .36 * u * u) - u * hw * .10]; };
      g.strokeStyle = ok(.40, .09, 60, .8); g.lineWidth = 1.6; g.beginPath(); for (let k = 0; k <= 20; k++) { const p = q(k / 20); g[k ? 'lineTo' : 'moveTo'](p[0], p[1]); } g.stroke();
      for (let k = 0; k <= m; k++) { const p = q(k / m); bulb(g, p[0], p[1] + 2, 3.6 + w * .003, [66, 40, 82, 12, 55][k % 5]); } } }
  // てっぺんの雪
  const y0 = lerp(FB(top, h, n, 0), top, 1.6); g.fillStyle = lg(g, x - 8, 0, x + 8, 0, [0, .97, .02, 200], [1, .74, .08, 250]); g.beginPath(); g.ellipse(x, y0 + 3, w * .013, w * .024, 0, 0, TAU); g.fill();
}
const FIR1 = [226, 205, 1040, 480, 8], FIR2 = [26, 92, 1180, 580, 8], tipX = (f, i, s) => f[0] + s * FW(f[3], f[4], i) * .97, tipY = (f, i) => FB(f[1], f[2], f[4], i) - 2;
const LAMPS = [[1322 - 110, 462, 66, 0], [tipX(FIR1, 3, 1), tipY(FIR1, 3), 60, 2.1], [tipX(FIR2, 1, 1), tipY(FIR2, 1), 56, 4]];
// ───────── 手前：星の塔
const TX = 1322;
function tower(g, R) {
  const x = TX, cyl = a => [[0, .66 - a, .085, 225], [.18, .60 - a, .10, 245], [.55, .45 - a, .12, 280], [.86, .34 - a, .12, 292], [1, .42 - a, .12, 315]];
  const body = (cx, y0, r) => { g.fillStyle = lg(g, cx - r, 0, cx + r, 0, ...cyl(0)); g.beginPath(); g.moveTo(cx - r, y0); g.lineTo(cx + r, y0); g.lineTo(cx + r * 1.12, H); g.lineTo(cx - r * 1.12, H); g.closePath(); g.fill(); g.save(); g.clip();
    for (let y = y0, k = 0; y < H; y += 21, k++) for (let i = 0; i < 6; i++) { const q0 = -1.45 + (i + (k & 1) * .5) * .52, a = cx + sin(q0) * r * 1.05, b = cx + sin(min(1.5, q0 + .48)) * r * 1.05; if (q0 > 1.45 || R() < .22) continue; g.fillStyle = R() < .5 ? ok(.80, .07, 225, .10 + R() * .16) : ok(.28, .12, 290, .10 + R() * .16); g.beginPath(); g.roundRect(a, y + 1.5 + abs(sin(q0)) * 1.5, b - a, 18, 5); g.fill(); g.strokeStyle = ok(.86, .06, 215, .16); g.lineWidth = 1.2; g.beginPath(); g.moveTo(a + 4, y + 3); g.lineTo(b - 4, y + 3); g.stroke(); } g.restore(); };
  const roof = (cx, ya, yb, r) => {                      // とんがり屋根。瓦のうろこ＋厚い雪
    g.beginPath(); g.moveTo(cx, ya); g.quadraticCurveTo(cx + r * .30, lerp(ya, yb, .55), cx + r, yb); g.quadraticCurveTo(cx, yb + r * .34, cx - r, yb); g.quadraticCurveTo(cx - r * .30, lerp(ya, yb, .55), cx, ya); g.closePath();
    g.fillStyle = lg(g, cx - r, 0, cx + r, 0, [0, .62, .16, 8], [.35, .52, .17, 0], [.7, .38, .15, 340], [1, .32, .13, 320]); g.fill(); g.save(); g.clip();
    const n = floor((yb - ya) / 15); for (let k = 1; k <= n + 1; k++) { const t = k / n, yy = ya + (yb - ya) * t, rr = r * pow(t, 1.35) + 5, m = max(3, floor(rr / 8)); for (let i = 0; i <= m; i++) { const xx = cx + (i / m * 2 - 1 + (k & 1) / m) * rr, u = (xx - cx) / r; g.strokeStyle = ok(.28, .12, 335, .55); g.lineWidth = 1.7; g.beginPath(); g.arc(xx, yy - 5 + (1 - u * u) * r * .12, rr / m + .5, 0, PI); g.stroke(); g.strokeStyle = ok(.80, .11, 10, u < 0 ? .30 : .08); g.lineWidth = 1.1; g.beginPath(); g.arc(xx, yy - 7 + (1 - u * u) * r * .12, rr / m - 1, .4, PI - .4); g.stroke(); } }
    g.restore();
    // 雪：先から左へ流れる厚み、軒の雪
    const snow = (dx, dy, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx + dx, ya - 6 + dy); g.quadraticCurveTo(cx + r * .20 + dx, lerp(ya, yb, .36) + dy, cx + r * .30 + dx, lerp(ya, yb, .47) + dy); g.quadraticCurveTo(cx + r * .16 + dx, lerp(ya, yb, .60) + dy, cx + r * .08 + dx, lerp(ya, yb, .46) + dy); g.quadraticCurveTo(cx - r * .04 + dx, lerp(ya, yb, .82) + dy, cx - r * .20 + dx, lerp(ya, yb, .62) + dy); g.quadraticCurveTo(cx - r * .32 + dx, lerp(ya, yb, .92) + dy, cx - r * .46 + dx, lerp(ya, yb, .70) + dy); g.quadraticCurveTo(cx - r * .24 + dx, lerp(ya, yb, .42) + dy, cx + dx, ya - 6 + dy); g.fill(); };
    snow(3, 5, ok(.42, .13, 300, .75)); snow(0, 0, lg(g, cx - r * .5, 0, cx + r * .4, 0, [0, .97, .02, 205], [.55, .88, .05, 225], [1, .72, .09, 262]));
    const rim = (dy, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - r + 2, yb + dy); g.quadraticCurveTo(cx, yb + r * .34 + dy, cx + r - 2, yb + dy); g.stroke(); };
    rim(5, ok(.40, .13, 292), 15); rim(0, lg(g, cx - r, 0, cx + r, 0, [0, .97, .02, 205], [.5, .85, .06, 230], [1, .66, .10, 270]), 14); for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; g.fillStyle = ok(lerp(.95, .68, i / 8), .05, lerp(210, 268, i / 8)); g.beginPath(); g.ellipse(cx + u * r * .95, yb + (1 - u * u) * r * .17 + 5, 9 + R() * 4, 7 + R() * 7, 0, 0, TAU); g.fill(); }
  };
  const pane = (cx, cy, w, h) => { blob(g, cx, cy - h * .4, w * 3.4, h * 1.9, [.80, .15, 60], .55); const sh = o => { g.beginPath(); g.moveTo(cx - w / 2 - o, cy + o); g.lineTo(cx - w / 2 - o, cy - h + w / 2); g.arc(cx, cy - h + w / 2, w / 2 + o, PI, 0); g.lineTo(cx + w / 2 + o, cy + o); g.closePath(); };
    sh(6); g.fillStyle = lg(g, cx - w, 0, cx + w, 0, [0, .78, .07, 235], [1, .42, .11, 300]); g.fill(); sh(0); const G = g.createRadialGradient(cx, cy - h * .35, 1, cx, cy - h * .35, h * .85); G.addColorStop(0, ok(.98, .07, 98)); G.addColorStop(.45, ok(.90, .15, 82)); G.addColorStop(1, ok(.72, .18, 48)); g.fillStyle = G; g.fill();
    g.strokeStyle = ok(.50, .12, 35); g.lineWidth = 3; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - h); g.moveTo(cx - w / 2, cy - h * .45); g.lineTo(cx + w / 2, cy - h * .45); g.stroke(); g.fillStyle = ok(.50, .12, 285); g.beginPath(); g.roundRect(cx - w / 2 - 10, cy + 6, w + 20, 6, 3); g.fill(); g.fillStyle = ok(.94, .03, 210); g.beginPath(); g.roundRect(cx - w / 2 - 11, cy - 1, w + 22, 9, 4.5); g.fill(); };
  body(1500, 470, 58); roof(1500, 318, 462, 84); pane(1486, 600, 30, 52); pane(1500, 790, 30, 52);
  body(x, 350, 66);
  // はり出した見晴らし台
  g.fillStyle = lg(g, x - 92, 0, x + 92, 0, ...cyl(-.03)); g.beginPath(); g.moveTo(x - 82, 300); g.lineTo(x + 82, 300); g.lineTo(x + 86, 392); g.quadraticCurveTo(x + 80, 412, x + 64, 424); g.quadraticCurveTo(x, 444, x - 64, 424); g.quadraticCurveTo(x - 80, 412, x - 86, 392); g.closePath(); g.fill();
  for (const u of [-.62, 0, .62]) pane(x + u * 78, 384, u ? 25 : 32, u ? 50 : 58);
  g.strokeStyle = ok(.46, .13, 288); g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 88, 403); g.quadraticCurveTo(x, 430, x + 88, 403); g.stroke(); g.strokeStyle = lg(g, x - 88, 0, x + 88, 0, [0, .97, .02, 205], [.6, .84, .06, 230], [1, .66, .1, 270]); g.lineWidth = 10; g.beginPath(); g.moveTo(x - 88, 396); g.quadraticCurveTo(x, 423, x + 88, 396); g.stroke();
  roof(x, 118, 296, 116);
  // 金の星
  g.strokeStyle = ok(.72, .13, 75); g.lineWidth = 6; g.beginPath(); g.moveTo(x, 122); g.lineTo(x, 96); g.stroke(); blob(g, x, 74, 110, 110, [.80, .15, 78], .55); blob(g, x, 74, 60, 60, [.90, .13, 90], .6);
  star5(g, x + 1.5, 77, 35, .06); g.fillStyle = ok(.60, .15, 55); g.fill(); star5(g, x, 74, 35, .06); const G = g.createRadialGradient(x - 9, 62, 2, x, 74, 38); G.addColorStop(0, ok(.985, .06, 100)); G.addColorStop(.5, ok(.92, .15, 92)); G.addColorStop(1, ok(.78, .17, 68)); g.fillStyle = G; g.fill(); g.fillStyle = ok(.99, .03, 100, .8); g.beginPath(); g.ellipse(x - 10, 60, 7, 4, -.6, 0, TAU); g.fill();
  pane(x - 12, 560, 34, 62); pane(x + 16, 740, 34, 62); pane(x - 8, 940, 34, 62);
  // 左に差し出した腕木（ランタンを吊る）
  g.strokeStyle = ok(.40, .10, 40); g.lineWidth = 7; g.beginPath(); g.moveTo(x - 62, 470); g.lineTo(x - 112, 462); g.moveTo(x - 64, 500); g.quadraticCurveTo(x - 92, 492, x - 100, 466); g.stroke(); g.strokeStyle = ok(.94, .03, 208); g.lineWidth = 6; g.beginPath(); g.moveTo(x - 66, 464); g.lineTo(x - 112, 457); g.stroke();
}
function sides(R) {
  const c = mk(W * LK, H * LK), g = c.getContext('2d'); g.scale(LK, LK);
  tower(g, R); fir(g, 1612, 640, 660, 380, 6, R, 1);
  fir(g, 408, 540, 760, 260, 7, R, 0); fir(g, ...FIR2, R, 1); fir(g, ...FIR1, R, 2);
  paper(g, c.width, c.height, .6); return c;
}
function layers(R) {
  grain = grainTile(R); const L = [{ canvas: sky(R), par: .1 }, { canvas: land(R), par: .4 }, { canvas: sides(R), par: .9 }];
  grain = null; stamps.clear(); return L;
}

// ───────── オーロラの光の帯（下端がくっきり、上へ長く消える。色：緑→青緑→すみれ→桃）
function ray(R, seed, kind) {
  const w = 96, h = 384, c = mk(w, h), g = c.getContext('2d'), I = g.createImageData(w, h), d = I.data;
  const CS = kind ? [[0, .70, .18, 262], [.16, .66, .22, 292], [.42, .68, .24, 322], [.70, .72, .23, 350], [1, .76, .18, 15]] : [[0, .84, .24, 142], [.10, .88, .25, 148], [.27, .84, .18, 166], [.44, .74, .15, 205], [.62, .64, .20, 285], [.82, .68, .23, 330], [1, .74, .20, 355]];
  const LUT = []; for (let i = 0; i <= 128; i++) { const t = i / 128; let k = 0; while (k < CS.length - 2 && t > CS[k + 1][0]) k++; const a = CS[k], b = CS[k + 1], u = clamp((t - a[0]) / (b[0] - a[0])), A = okrgb(a[1], a[2], a[3]), B = okrgb(b[1], b[2], b[3]); LUT.push([0, 1, 2].map(j => lerp(A[j], B[j], u) * 255)); }
  const N = []; for (let i = 0; i < 40; i++) N.push(R()); const n1 = v => { const i = floor(v), f = v - i, s = f * f * (3 - 2 * f); return lerp(N[(i + 40) % 40], N[(i + 1) % 40], s); };
  for (let x = 0; x < w; x++) { const u = x / (w - 1), e = pow(sin(PI * u), 2.2), str = .30 + .42 * n1(u * 8 + seed) + .46 * pow(n1(u * 21 + seed * 3), 1.6), vb = (kind ? .80 : .93) - .035 * n1(u * 4 + seed * 7), len = .42 + .34 * n1(u * 9 + seed * 5);
    for (let y = 0; y < h; y++) { const v = y / (h - 1), q = vb - v; let a = q < 0 ? exp(-q * q * (kind ? 110 : 1300)) : .52 * exp(-q / (len * .30)) + .48 * exp(-q * q / (len * len * 1.5)); a *= smooth(0, .16, v) * e * str; const L = LUT[clamp(floor((q + .01) * 128 / .93), 0, 128)], i = (y * w + x) * 4; d[i] = L[0]; d[i + 1] = L[1]; d[i + 2] = L[2]; d[i + 3] = a * 255; } }
  g.putImageData(I, 0, 0); return c;
}
function sprites(R) {
  const S = { ray: ray(R, 1.3, 0), ray2: ray(R, 7.7, 0), rayv: ray(R, 4.1, 1) }, cv = (n, w, h) => (S[n] = mk(w, h)).getContext('2d'); let g;
  { g = cv('glow', 128, 128); const G = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 10; i++) { const t = i / 10; G.addColorStop(t, ok(.985, .012, 100, pow(1 - t, 2.2))); } g.fillStyle = G; g.fillRect(0, 0, 128, 128); }
  { g = cv('spark', 128, 128); g.translate(64, 64); const f = (r, t, a) => { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * PI / 2); g.fillStyle = lg(g, 0, 0, 0, -r, [0, .99, .012, 100, a], [1, .99, .012, 100, 0]); g.beginPath(); g.moveTo(-t, 0); g.quadraticCurveTo(-t * .2, -t * 1.4, 0, -r); g.quadraticCurveTo(t * .2, -t * 1.4, t, 0); g.closePath(); g.fill(); g.restore(); } };
    blob(g, 0, 0, 40, 40, [.98, .015, 100], .5); f(62, 7, 1); g.rotate(PI / 4); f(26, 6, .7); blob(g, 0, 0, 13, 13, [.99, .012, 100], 1); blob(g, 0, 0, 9, 9, [.99, .012, 100], 1); }
  { g = cv('meteor', 384, 48); g.fillStyle = lg(g, 0, 0, 360, 0, [0, .80, .13, 200, 0], [.6, .88, .09, 200, .35], [1, .98, .03, 95, 1]); g.beginPath(); g.moveTo(0, 24); g.quadraticCurveTo(260, 20, 356, 18.5); g.arc(360, 24, 5.5, -PI / 2, PI / 2); g.quadraticCurveTo(260, 28, 0, 24); g.fill(); blob(g, 358, 24, 24, 22, [.96, .06, 95], .9); blob(g, 300, 24, 80, 12, [.86, .10, 200], .4); }
  { g = cv('win', 128, 128); blob(g, 64, 64, 64, 64, [.80, .16, 62], .42); blob(g, 64, 64, 34, 34, [.86, .16, 72], .6); g.fillStyle = lg(g, 0, 48, 0, 80, [0, .94, .13, 92], [1, .86, .17, 72]); g.beginPath(); g.roundRect(51, 48, 26, 31, 5); g.fill(); blob(g, 64, 62, 15, 16, [.985, .06, 100], .9); g.strokeStyle = ok(.60, .14, 45); g.lineWidth = 2.6; g.beginPath(); g.moveTo(64, 48); g.lineTo(64, 79); g.moveTo(51, 62); g.lineTo(77, 62); g.stroke(); }
  { // ランタン（上端が支点）
    g = cv('lantern', 192, 288); const x = 96, y = 150; g.strokeStyle = ok(.62, .10, 70); g.lineWidth = 4; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 84); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(x, 84, 13, PI, 0); g.stroke();
    const G = g.createRadialGradient(x, y + 12, 4, x, y + 4, 62); G.addColorStop(0, ok(.985, .07, 98)); G.addColorStop(.35, ok(.93, .13, 88)); G.addColorStop(.75, ok(.80, .17, 58)); G.addColorStop(1, ok(.62, .18, 32)); g.fillStyle = G; g.beginPath(); g.ellipse(x, y, 54, 56, 0, 0, TAU); g.fill();
    g.save(); g.clip(); g.strokeStyle = ok(.60, .17, 35, .5); g.lineWidth = 2.6; for (const k of [.25, .62, .92]) { g.beginPath(); g.ellipse(x, y, 54 * k, 57, 0, 0, TAU); g.stroke(); } g.fillStyle = ok(.98, .06, 95, .9); star5(g, x, y + 4, 21, 0); g.fill(); blob(g, x - 22, y - 26, 20, 16, [.99, .03, 100], .75, -.6); g.restore();
    for (const [yy, w] of [[y - 56, 30], [y + 56, 26]]) { g.fillStyle = lg(g, x - w, 0, x + w, 0, [0, .90, .11, 90], [.4, .78, .14, 78], [1, .50, .13, 45]); g.beginPath(); g.roundRect(x - w, yy - 7, w * 2, 14, 6); g.fill(); }
    g.fillStyle = lg(g, 0, y - 78, 0, y - 60, [0, .97, .02, 208], [1, .80, .07, 240]); g.beginPath(); g.ellipse(x, y - 64, 31, 10, 0, PI, 0); g.fill(); g.strokeStyle = ok(.78, .15, 55); g.lineWidth = 3.4; g.lineCap = 'round'; for (const k of [-9, -3, 3, 9]) { g.beginPath(); g.moveTo(x + k * .5, y + 64); g.lineTo(x + k, y + 92); g.stroke(); } }
  stamps.clear(); return S;
}

// ───────── 毎フレーム（確保なし。最多で 2+14+2+22+36+2+34+7 = 119）
const T_W = [1, 1, 1], T_GR = okrgb(.86, .16, 165), T_VI = okrgb(.68, .19, 310), T_WARM = okrgb(.86, .15, 70), T_STAR = [okrgb(.95, .05, 215), okrgb(.94, .09, 90), okrgb(.88, .11, 350), okrgb(.92, .08, 175), okrgb(.87, .10, 300)];
const o = { rot: 0, alpha: 1, add: 0, flip: false, tint: T_W, ax: .5, ay: .5 };
const put = (d, tex, x, y, w, h, a, add, rot = 0, tint = T_W, ax = .5, ay = .5) => { o.alpha = a; o.add = add; o.rot = rot; o.tint = tint; o.ax = ax; o.ay = ay; d.sprite(tex, x, y, w, h, o); };
const TW = [[540, 96, 40], [826, 74, 46], [1072, 118, 38], [420, 268, 34], [662, 210, 30], [968, 262, 28], [1190, 232, 34], [300, 150, 36], [748, 300, 22], [1244, 40, 34], [505, 330, 22], [1108, 318, 24], [900, 170, 26], [610, 140, 22], [1480, 180, 34], [170, 60, 32]];
function curtain(d, A, B, n, t, x0, x1, yb, amp, hgt, wid, al, ph, bow, add) {
  for (let i = 0; i < n; i++) {                        // 帯は曲線の上をゆっくり寄ったり離れたり。寄った所が幕のひだになる
    const u = i / (n - 1), a1 = u * 11 + t * .33 + ph, a2 = u * 25 - t * .47 + ph * 2, x = x0 + (x1 - x0) * (u + .034 * sin(a1) + .012 * sin(a2)), den = 1 + .374 * cos(a1) + .30 * cos(a2);
    const y = yb + amp * sin(u * 5.4 + t * .24 + ph) + amp * .32 * sin(u * 14 - t * .36 + ph) - bow * (2 * u - 1) * (2 * u - 1);
    const k = .80 + .20 * sin(u * 8.5 + t * .5 + ph * 3) + .12 * sin(u * 21 - t * .8), sh = .70 + .30 * sin(u * 7 - t * .85 + ph), e = smooth(0, .18, u) * smooth(1, .82, u);
    put(d, i & 1 ? B : A, x, y, wid * (.8 + .3 * den), hgt * k, al * sh * e * (.5 + .5 * clamp(den, .3, 1.4)), add, (800 - x) * .00030, T_W, .5, .93);
  }
}
function lamp(d, S, x, y, w, t, ph) { const r = .11 * sin(t * 1.15 + ph) + .03 * sin(t * 2.7 + ph), h = w * 1.5, f = .42 + .05 * sin(t * 6.1 + ph) + .05 * sin(t * 9.7 + ph * 2); put(d, S.glow, x + sin(r) * h * .52, y + cos(r) * h * .52, w * 3.6, w * 3.6, f, .9, 0, T_WARM); put(d, S.lantern, x, y, w, h, 1, 0, r, T_W, .5, 0); }

function after(k, d, S, t, st) {
  const p = clamp(st.p), ex = clamp(st.excite), ch = clamp(st.chain || 0), g = smooth(0, 1, p), br = (1 + .42 * ex) * (.94 + .06 * sin(t * .7));
  if (k === 0) {                                       // 空と山の間：明かり・またたく星・流れ星・オーロラ
    put(d, S.glow, 800, 330, 1500, 520, (.08 + .12 * g) * br, 1, 0, T_GR); put(d, S.glow, 1040, 130, 1200, 460, (.05 + .15 * g) * br, 1, 0, T_VI);
    for (let i = 0; i < 14; i++) { const q = TW[i], a = .5 + .5 * sin(t * (.8 + st.rnd[i] * 1.6) + st.rnd[i + 16] * TAU), s = q[2] * (.62 + .5 * a) * (1 + .25 * ex); put(d, S.spark, q[0], q[1], s, s, .35 + .65 * a, .8, 0, T_STAR[i % 5]); }
    // 流れ星（約7秒に1つ。連鎖・にぎやかな時は2つ目も）
    for (let j = 0; j < 2; j++) { const per = j ? 3.1 : 7, tt = t + 2.6 + j * 1.3, n = floor(tt / per), f = (tt - n * per) / 1.15; if (f < 1 && (!j || max(ex, ch) > .05)) { const r = st.rnd[(n * 7 + j * 11) & 63], r2 = st.rnd[(n * 13 + 5) & 63]; put(d, S.meteor, 520 + r * 640 - f * 330, 34 + r2 * 120 + f * 170, 230 * smooth(0, .35, f) + 20, 26, sin(PI * f) * (j ? max(ex, ch) : 1), .8, PI + .476, T_W, .93, .5); } }
    // オーロラ：奥のすみれの幕 → 手前の緑の幕。p で幅・高さ・明るさが育つ
    curtain(d, S.rayv, S.rayv, 22, t * .8 + 20, lerp(620, 300, g), lerp(1240, 1360, g), lerp(345, 285, g), 34, lerp(240, 400, g), lerp(110, 160, g), lerp(.16, .46, g) * br, 2.1, 30, .72);
    curtain(d, S.ray, S.ray2, 36, t, lerp(400, 230, g), lerp(1110, 1310, g), lerp(384, 372, g), lerp(22, 44, g), lerp(270, 520, g), lerp(82, 112, g), lerp(.44, .62, g) * br, 0, lerp(14, 40, g), .5);
  } else if (k === 1) {                                // 村の窓が1つずつ灯る
    put(d, S.glow, 560, 520, 900, 230, (.05 + .15 * g) * br, 1, 0, T_GR); put(d, S.glow, 1130, 500, 800, 220, (.04 + .11 * g) * br, 1, 0, T_VI);
    const nl = 4 + p * (NWIN - 4); for (let i = 0; i < NWIN; i++) { const a = clamp(nl - i); if (a <= 0) break; const q = WIN[ORDER[i]], s = q[2] * 4.9 * (1 + .5 * sin(PI * a)) * (1 + .03 * sin(t * 2.2 + i * 2)); put(d, S.win, q[0], q[1], s, s, a, .12); }
  } else if (k === 2) {                                // 揺れるランタンと、塔の星のにじみ
    for (let i = 0; i < 3; i++) { const q = LAMPS[i]; lamp(d, S, q[0], q[1], q[2], t, q[3]); }
    put(d, S.glow, TX, 74, 210, 210, .34 + .10 * sin(t * 1.7) + .25 * ex, 1, 0, T_WARM);
  }
}

const mul = (a, k) => a.map(v => v * k);
export default {
  env: { key: mul(oklin(.93, .045, 225), 1.05), keyDir: [-.42, .78, .46], sky: mul(oklin(.70, .10, 195), .95), ground: oklin(.52, .13, 305), shadow: oklin(.33, .11, 285), glow: .8 },
  layers, sprites, after, draw() {},
};
