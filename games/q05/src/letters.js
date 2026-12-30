// 手紙の絵。クレヨンで描いたような線を、その場でキャンバスに描く（文字は使わない）
import * as THREE from 'three';
let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647, J = a => (R() - .5) * 2 * a;
const W = 640, H = 468; let U = 1;   // U：小さく描くとき線と塗り目を太らせる倍率
function crayon(c, pts, col, w = 9, close = false) {   // かすれた太い線
  w *= U; if (close) pts = [...pts, pts[0], pts[1]]; c.lineCap = c.lineJoin = 'round';
  for (let k = 0; k < 5; k++) { c.globalAlpha = .42; c.strokeStyle = col; c.lineWidth = w * (.42 + R() * .3); c.beginPath(); const ox = J(w * .28), oy = J(w * .28); pts.forEach(([x, y], i) => { const a = x + ox + J(1.3), b = y + oy + J(1.3); if (!i) c.moveTo(a, b); else { const [px, py] = pts[i - 1]; c.quadraticCurveTo(px + ox, py + oy, (a + px + ox) / 2, (b + py + oy) / 2); } }); c.stroke(); }
  c.globalAlpha = 1;
}
function fill(c, pts, col, step = 7, ang = -.7) {      // ぐりぐり塗り
  step *= U; c.save(); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.clip(); c.globalAlpha = .55; c.fillStyle = col; c.fill(); c.strokeStyle = col; c.lineCap = 'round'; const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2, r = Math.hypot(Math.max(...X) - cx, Math.max(...Y) - cy) + 8;
  c.translate(cx, cy); c.rotate(ang); for (let y = -r; y < r; y += step) { c.globalAlpha = .28 + R() * .30; c.lineWidth = step * (.7 + R() * .7); c.beginPath(); c.moveTo(-r, y + J(3)); c.lineTo(r, y + J(3)); c.stroke(); } c.restore(); c.globalAlpha = 1;
}
const ell = (x, y, a, b, n = 30, r = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.2832, u = Math.cos(t) * a, v = Math.sin(t) * b; return [x + u * Math.cos(r) - v * Math.sin(r), y + u * Math.sin(r) + v * Math.cos(r)]; });
const heart = (x, y, s) => Array.from({ length: 30 }, (_, i) => { const t = i / 30 * 6.2832; return [x + s * 16 * Math.sin(t) ** 3 / 16, y - s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16]; });
const shape = (c, p, f, l = '#4b3a55', w = 8) => { fill(c, p, f); crayon(c, p, l, w, true); };
const poly = p => p.flatMap(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return Array.from({ length: 9 }, (_, k) => [x + (a - x) * k / 9, y + (b - y) * k / 9]); });
const eye = (c, x, y, r = 7) => { c.fillStyle = '#2d2233'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(x - r * .3, y - r * .35, r * .34, 0, 7); c.fill(); };
const smile = (c, x, y, w) => crayon(c, [[x - w, y], [x - w * .4, y + w * .5], [x + w * .4, y + w * .5], [x + w, y]], '#4b3a55', 6);
const sea = (c, y, col = '#58b9d6') => { fill(c, [[24, y], ...Array.from({ length: 13 }, (_, i) => [24 + i * 49, y + Math.sin(i * 1.7) * 9]), [W - 24, H - 24], [24, H - 24]], col, 11, .05); for (let k = 0; k < 4; k++) crayon(c, Array.from({ length: 10 }, (_, i) => [60 + k * 130 + i * 9, y + 34 + (k % 2) * 34 + Math.sin(i * .9) * 6]), '#f4fbff', 5); };
const sun = (c, x, y, r) => { shape(c, ell(x, y, r, r), '#ffc93b', '#f08a24'); for (let i = 0; i < 10; i++) { const a = i * .628 + .2; crayon(c, [[x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75]], '#f7a02c', 8); } };
const flower = (c, x, y, r, col) => { for (let i = 0; i < 5; i++) { const a = i * 1.2566; fill(c, ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * .72, r * .72, 14), col, 5); } fill(c, ell(x, y, r * .6, r * .6, 14), '#ffc93b', 4); };
const at = (c, x, y, s, f, flip = 1) => { const u = U; U *= s ** -.6; c.save(); c.translate(x, y); c.scale(s * flip, s); f(c); c.restore(); U = u; };   // 同じ絵を小さく置く
const line = (c, p, col, w) => crayon(c, [...p, p[p.length - 1]], col, w);   // 終点までしっかり引く線
const soft = p => p.flatMap(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return [[x * .75 + a * .25, y * .75 + b * .25], [x * .25 + a * .75, y * .25 + b * .75]]; });   // 線の丸みに合わせて角を落とす
const paper = (c, p) => { c.fillStyle = '#fff6e3'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.fill(); };
const solid = (c, p, f, l, w = 8) => { const q = p.length > 24 ? p : soft(soft(p)); paper(c, q); fill(c, q, f); crayon(c, p, l, w, true); };   // 下の色が透けない塗り
const cheek = (c, x, y, r = 14) => fill(c, ell(x, y, r, r * .68, 14), '#ff9aa8', 5);
const sky = (c, y, col) => fill(c, [[24, 24], [W - 24, 24], [W - 24, y], [24, y]], col, 12);
const ground = (c, p, col, step = 9, ang = -.5) => { p = [...p, [616, 444], [24, 444]]; paper(c, p); fill(c, p, col, step, ang); };   // 紙の下まで続く地面・海
const star = (c, x, y, r, col = '#ffe14d') => fill(c, Array.from({ length: 10 }, (_, i) => { const a = i * .6283 - 1.57, q = i % 2 ? r * .45 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), col, 4);
const bird = (c, x, y, s, col = '#fffaf0') => line(c, [[x - 26 * s, y - 6 * s], [x - 14 * s, y - 14 * s], [x - 2 * s, y], [x, y + 2 * s], [x + 2 * s, y], [x + 14 * s, y - 14 * s], [x + 26 * s, y - 6 * s]], col, 7 * s ** .5);
const cloud = (c, x, y, s) => solid(c, Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.2832, r = 1 + .13 * Math.abs(Math.sin(a * 2.5 + .4)); return [x + Math.cos(a) * 62 * s * r, y + Math.sin(a) * (Math.sin(a) > 0 ? 20 : 34) * s * r]; }), '#fffdf6', '#a9cfe6', 6);
// ---- 登場するもの（どれも原点まわりに描き、at で置く）
const whale = c => { const b = [[120, 300], [128, 226], [190, 178], [290, 170], [380, 206], [430, 262], [486, 236], [512, 186], [470, 160], [522, 168], [556, 140], [552, 192], [540, 262], [486, 326], [380, 356], [240, 362], [150, 346]]; shape(c, b, '#5d97d9'); fill(c, [[126, 306], [240, 318], [380, 326], [360, 352], [240, 360], [150, 344]], '#f8efe0', 6); eye(c, 196, 258, 10); smile(c, 172, 296, 24); fill(c, ell(228, 288, 16, 11, 14), '#ff9aa8', 5); crayon(c, [[262, 168], [256, 128], [232, 104]], '#58b9d6', 9); crayon(c, [[264, 168], [272, 124], [300, 104]], '#58b9d6', 9); };
const crab = c => {
  const C = '#ff8a55', L = '#b84a2a'; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) crayon(c, [[s * (84 - i * 20), 30 + i * 12], [s * (122 - i * 22), 42 + i * 16], [s * (134 - i * 24), 72 + i * 10]], L, 15); crayon(c, [[s * 88, -14], [s * 128, -30], [s * 140, -66]], L, 19);
    const t0 = -1.57 + s * .15 + .42; solid(c, [[s * 146, -92], ...Array.from({ length: 22 }, (_, i) => { const t = t0 + i / 21 * 5.44; return [s * 146 + Math.cos(t) * 40, -98 + Math.sin(t) * 44]; })], C, L); }
  for (const s of [-1, 1]) crayon(c, [[s * 32, -52], [s * 35, -74], [s * 36, -92]], L, 13);
  solid(c, ell(0, 0, 106, 68), C, L); for (const s of [-1, 1]) { solid(c, ell(s * 37, -94, 23, 23, 20), '#fffaf0', L, 7); eye(c, s * 34, -92, 12); cheek(c, s * 60, 8, 17); } smile(c, 0, 6, 26);
};
const arm = (c, p) => { line(c, p, '#a8488f', 34); line(c, p, '#e08acb', 21); };
const octoHead = c => { solid(c, ell(0, 0, 94, 100), '#e08acb', '#a8488f'); for (const s of [-1, 1]) { eye(c, s * 33, 18, 13); cheek(c, s * 60, 44, 16); } smile(c, 0, 44, 20); };
const octo = c => { for (const p of [[[18, 60], [28, 112], [40, 146], [62, 160], [86, 152]], [[34, 56], [62, 106], [96, 130], [128, 130], [146, 112]], [[48, 44], [104, 80], [160, 80], [188, 48], [194, 6]]]) for (const s of [-1, 1]) arm(c, p.map(([x, y]) => [x * s, y])); octoHead(c); };
const turtle = c => {
  const G1 = '#8fce62', G2 = '#4e8a34', B = '#8a5a2a'; solid(c, [[-116, 30], [-164, 42], [-172, 58], [-112, 62]], G1, G2, 7);
  solid(c, ell(-84, 82, 50, 21, 20, -.5), G1, G2, 7); solid(c, ell(78, 92, 66, 23, 20, .62), G1, G2, 7); solid(c, [[96, 10], [140, -26], [172, 24], [150, 56], [96, 60]], G1, G2, 7); solid(c, ell(172, -26, 52, 48), G1, G2);
  solid(c, ell(0, 0, 138, 96).map(([x, y]) => [x, y > 0 ? 34 + y * .36 : 34 + y * 1.18]), '#e8a24a', B); line(c, [[-132, 30], [-70, 47], [0, 52], [70, 47], [132, 30]], B, 7);
  star(c, 0, -20, 36, '#ffe680'); for (const [x, y, a, b] of [[-74, 2, 25, 21], [74, 2, 25, 21], [-46, -48, 19, 15], [46, -48, 19, 15]]) { fill(c, ell(x, y, a, b, 18), '#f7cf86', 5); crayon(c, ell(x, y, a, b, 18), B, 5, true); }
  eye(c, 186, -36, 11); smile(c, 190, -8, 16); cheek(c, 156, -10);
};
// 跳ねるイルカ：弓なりの中心線に太さを付けて体にし、ひれと短いくちばしを足す
const dolphin = (c, x, y, s) => {
  const mid = t => { const u = 1 - t, a = [-150, 74], b = [-30, -150], d = [142, 48]; const px = u * u * a[0] + 2 * u * t * b[0] + t * t * d[0], py = u * u * a[1] + 2 * u * t * b[1] + t * t * d[1], dx = 2 * u * (b[0] - a[0]) + 2 * t * (d[0] - b[0]), dy = 2 * u * (b[1] - a[1]) + 2 * t * (d[1] - b[1]), l = Math.hypot(dx, dy); return [px, py, dx / l, dy / l]; };
  const wd = t => t > .74 ? 50 * Math.sqrt(Math.max(0, 1 - ((t - .74) / .235) ** 2)) : 7 + 43 * Math.sin(t / .74 * 1.5708) ** 1.25, P = (t, o) => { const [px, py, dx, dy] = mid(t); return [x + (px + dy * o) * s, y + (py - dx * o) * s]; }, q = (a, b, n, f) => Array.from({ length: n }, (_, i) => { const t = a + (b - a) * i / (n - 1); return P(t, f(t)); });
  const C = '#6f9fe0', L = '#3d5a94', w = 4 + 3.4 * s, T = (l) => l.map(([a, b]) => [x + a * s, y + b * s]);
  solid(c, T([[-146, 62], [-196, 58], [-222, 84], [-186, 88], [-160, 86]]), C, L, w); solid(c, T([[-156, 74], [-176, 112], [-160, 136], [-142, 108], [-138, 78]]), C, L, w); solid(c, [P(.44, 34), P(.34, 92), P(.42, 88), P(.62, 44)], C, L, w); solid(c, [P(.90, 22), P(1.0, 13), P(1.09, 5), P(1.10, -8), P(1.02, -17), P(.90, -30)], C, L, w);
  solid(c, [...q(0, .975, 30, wd), ...q(.975, 0, 30, t => -wd(t))], C, L, w); fill(c, [...q(.30, .93, 16, t => -wd(t) * .34), ...q(.93, .30, 16, t => -wd(t) * .86)], '#f8fbff', 5); solid(c, [P(.60, -28), P(.48, -76), P(.55, -80), P(.71, -32)], C, L, w); eye(c, ...P(.83, 12), 10 * s + 1); fill(c, ell(...P(.77, -12), 13 * s, 9 * s, 14), '#ff9aa8', 4); line(c, [P(.88, -15), P(.95, -11), P(1.04, -5)], L, w * .7);
};
const scallop = (c, r, col, ln) => { solid(c, [[0, r * .78], ...Array.from({ length: 43 }, (_, i) => { const a = -1.5708 + (i / 42 - .5) * 2.5, q = r * (1.46 + .10 * Math.abs(Math.sin(i / 42 * 3.1416 * 6))); return [Math.cos(a) * q * .98, r * .78 + Math.sin(a) * q]; })], col, ln); for (let i = 1; i < 6; i++) { const a = -1.5708 + (i / 6 - .5) * 2.4; crayon(c, [[Math.cos(a) * r * .34, r * .78 + Math.sin(a) * r * .34], [Math.cos(a) * r * .8, r * .78 + Math.sin(a) * r * .8], [Math.cos(a) * r * 1.42, r * .78 + Math.sin(a) * r * 1.42]], ln, 6); } solid(c, poly([[-r * .30, r * .60], [-r * .40, r * .94], [r * .40, r * .94], [r * .30, r * .60]]), col, ln, 7); };
const snail = (c, r, col, ln) => { solid(c, [[-r * .2, r * .72], [r * .7, r * .5], [r * 1.36, r * .62], [r * 1.42, r * .96], [r * .4, r * 1.04], [-r * .4, r * .94]], '#ffe3c0', ln, 7); solid(c, ell(0, 0, r, r * .96), col, ln); crayon(c, Array.from({ length: 34 }, (_, i) => { const a = .9 + i * .36, q = r * (.94 - i * .0265); return [Math.cos(a) * q, Math.sin(a) * q]; }), ln, 8); };
const starfish = (c, r) => { solid(c, Array.from({ length: 60 }, (_, i) => { const a = i / 60 * 6.2832 - 1.5708, q = r * (.70 + .34 * Math.cos(5 * (a + 1.5708))); return [Math.cos(a) * q, Math.sin(a) * q]; }), '#ffd04a', '#d98a24'); for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.5708; for (const q of [.58, .80]) fill(c, ell(Math.cos(a) * r * q, Math.sin(a) * r * q, r * .07, r * .07, 10), '#ff9a4a', 3); } eye(c, -r * .17, -r * .06, r * .09); eye(c, r * .17, -r * .06, r * .09); smile(c, 0, r * .10, r * .15); };
const boat = (c, rider) => { line(c, [[-2, 6], [-2, -130]], '#8a5a3a', 11); solid(c, poly([[10, -124], [96, -24], [10, -18]]), '#ff8fa3', '#a8502a', 7); if (rider) { at(c, -56, -34, .46, c => { arm(c, [[-70, 40], [-112, 26], [-140, -10], [-136, -52]]); octoHead(c); }); } else solid(c, poly([[-14, -104], [-80, -22], [-14, -18]]), '#ffd45e', '#a8502a', 7); solid(c, poly([[-108, 0], [108, 0], [72, 62], [-72, 62]]), '#ff8a4c', '#a8502a'); line(c, [[-88, 24], [0, 26], [88, 24]], '#ffe07a', 9); };
const gull = c => {
  const L = '#5d7391', K = '#fffdf8', T = '#9db4cf'; const wing = (p, tip) => { solid(c, p, K, L); fill(c, tip, T, 5); };
  wing([[26, -18], [40, -74], [84, -112], [132, -132], [166, -130], [152, -96], [118, -52], [84, -8]], [[122, -128], [166, -132], [150, -94], [130, -66]]);
  solid(c, [[-84, -2], [-130, -16], [-172, -20], [-180, 4], [-170, 30], [-130, 36], [-88, 34]], K, L); for (const y of [-6, 14]) line(c, [[-168, y], [-150, y + 2], [-134, y + 4]], L, 5); solid(c, poly([[92, -8], [154, 8], [94, 22]]), '#ffa33a', '#c96f1d', 6);
  solid(c, Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.2832, x = Math.cos(a), y = Math.sin(a); return [x * 112, 10 + y * (46 + 8 * x) - Math.max(0, x) ** 2 * 14]; }), K, L);
  wing([[44, 4], [30, -56], [-14, -104], [-76, -136], [-142, -146], [-150, -118], [-118, -64], [-78, -14], [-34, 24], [14, 30]], [[-84, -140], [-144, -148], [-150, -116], [-122, -68], [-104, -86]]);
  eye(c, 72, -8, 10); cheek(c, 58, 14);
};
const envelope = (c, w, h) => { solid(c, poly([[-w, -h], [w, -h], [w, h], [-w, h]]), '#fff3d2', '#b98a4e', 7); line(c, [[-w, -h], [-w * .5, -h * .4], [0, h * .16], [w * .5, -h * .4], [w, -h]], '#b98a4e', 6); solid(c, heart(0, h * .14, h * .42), '#ff5a6e', '#d9334d', 5); };
const lighthouse = c => {
  solid(c, ell(0, 96, 128, 60).map(([x, y]) => [x, Math.min(y, 112)]), '#7cc46a', '#4e8a34'); const X = y => 30 + (y + 150) * .085, band = (a, b) => [[-X(a), a], [X(a), a], [X(b), b], [-X(b), b]];
  solid(c, poly(band(-150, 58)), '#fffdf6', '#6d5563'); for (const [a, b] of [[-120, -78], [-34, 10]]) fill(c, band(a, b), '#ff5f5f', 6); solid(c, [[-15, 56], [-15, 32], [-8, 20], [8, 20], [15, 32], [15, 56]], '#8a5a3a', '#5d3b28', 5);
  solid(c, poly([[-24, -200], [24, -200], [24, -154], [-24, -154]]), '#ffe35a', '#6d5563', 7); solid(c, poly([[-42, -160], [42, -160], [42, -146], [-42, -146]]), '#ff5f5f', '#6d5563', 6); solid(c, [[-36, -198], [-26, -222], [0, -238], [26, -222], [36, -198]], '#ff5f5f', '#6d5563', 7);
};
const bucket = c => { crayon(c, Array.from({ length: 15 }, (_, i) => { const a = Math.PI * (1 + i / 14); return [Math.cos(a) * 74, -58 + Math.sin(a) * 92]; }), '#e8a03a', 10); at(c, -34, -74, .42, c => snail(c, 74, '#ffc27a', '#b5702e')); at(c, 34, -78, .46, c => scallop(c, 74, '#ff9fb4', '#c2546e')); solid(c, poly([[-80, -58], [80, -58], [58, 74], [-58, 74]]), '#ee4f40', '#a32c25'); line(c, [[-72, -32], [0, -28], [72, -32]], '#fff6e3', 10); solid(c, heart(0, 22, 26), '#fff0a8', '#e8b83a', 6); };
// ---- 10枚。どの絵も、ひとつ前の絵に出てきたものを受け取って描いた「お返事」になっている
const DRAW = [
  c => { sun(c, 545, 92, 36); sea(c, 330); whale(c); shape(c, heart(372, 96, 34), '#ff5a6e', '#d9334d', 7); shape(c, heart(108, 116, 20), '#ff8fa0', '#e0566c', 6); },   // クジラ
  c => { sea(c, 158, '#6cc4dc'); const e = [[24, 262], [120, 246], [250, 258], [380, 244], [500, 258], [616, 246]]; ground(c, e, '#f6cd7c'); line(c, e, '#fffdf6', 13); at(c, 186, 30, .36, whale); shape(c, heart(96, 92, 27), '#ff5a6e', '#d9334d', 7); sun(c, 536, 84, 27); at(c, 234, 312, 1, crab); at(c, 498, 330, 1, bucket); },   // カニとバケツの浜（沖に、さっきのクジラ）
  c => { fill(c, [[24, 24], [616, 24], [616, 444], [24, 444]], '#5fd0ca', 12); at(c, 326, 158, 1, c => scallop(c, 106, '#ff9fb4', '#c2546e')); at(c, 150, 306, 1, c => snail(c, 80, '#ffb566', '#a8602a')); at(c, 484, 304, 1, c => starfish(c, 104)); at(c, 330, 372, .46, c => scallop(c, 80, '#c3b2f5', '#6f5bb0')); shape(c, heart(112, 104, 26), '#ff5a6e', '#d9334d', 7); star(c, 536, 96, 22, '#fff6c8'); star(c, 566, 168, 13, '#fff6c8'); star(c, 200, 74, 14, '#fff6c8'); },   // バケツの中身：貝のたからもの
  c => { sea(c, 352, '#7ccfd8'); at(c, 312, 178, 1.12, octo); flower(c, 556, 72, 22, '#ffb13b'); flower(c, 162, 72, 19, '#8bd06a'); at(c, 88, 146, .5, c => scallop(c, 80, '#ff9fb4', '#c2546e')); shape(c, heart(534, 158, 28), '#ff5a6e', '#d9334d', 7); },   // 貝をもらったタコ
  c => { ['#ff6b6b', '#ffae42', '#ffe14d', '#6fd27a', '#5fb0f0', '#b58be8'].forEach((k, i) => crayon(c, Array.from({ length: 22 }, (_, j) => { const a = Math.PI * (1 - j / 21), r = 262 - i * 20; return [320 + Math.cos(a) * r, 336 - Math.sin(a) * r]; }), k, 22)); sea(c, 334); at(c, 320, 316, 1.16, c => boat(c, 1)); },   // タコが舟に乗る
  c => { sky(c, 372, '#66bdf2'); cloud(c, 548, 84, .8); cloud(c, 566, 326, .62); sea(c, 366, '#4fb0d4'); at(c, 148, 366, .66, c => boat(c)); at(c, 494, 262, 1, c => { c.rotate(.12); envelope(c, 56, 38); }); at(c, 304, 206, 1.14, gull); },   // 舟の上をカモメが手紙を運ぶ
  c => { sky(c, 340, '#ffb07c'); fill(c, [[24, 24], [616, 24], [616, 130], [24, 120]], '#f79ab0', 12); const S = [214, 308]; for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + (i + .5) / 9); crayon(c, [[S[0] + Math.cos(a) * 116, S[1] + Math.sin(a) * 116], [S[0] + Math.cos(a) * 152, S[1] + Math.sin(a) * 152]], '#ffe07a', 11); } solid(c, ell(...S, 88, 88), '#ff8a3c', '#f2622e'); ground(c, Array.from({ length: 13 }, (_, i) => [24 + i * 49.3, 312 + Math.sin(i * 1.7) * 6]), '#7f8fd6', 8, .05); for (let k = 0; k < 4; k++) line(c, [[130 + k * 16, 340 + k * 25], [214, 336 + k * 25], [298 - k * 16, 340 + k * 25]], '#ffc46a', 9); for (const s of [-1, 1]) fill(c, [[478 + s * 30, 116], [478 + s * 128, 84], [478 + s * 128, 160], [478 + s * 30, 134]], '#fff0a0', 6); at(c, 478, 310, 1.05, lighthouse); bird(c, 312, 92, 1.5); bird(c, 238, 136, 1); },   // カモメの着いた灯台と夕日
  c => { sky(c, 356, '#a994e6'); shape(c, ell(536, 104, 44, 44), '#fff0a8', '#e8b83a'); for (const [x, y, r] of [[84, 76, 18], [196, 62, 14], [330, 82, 20], [430, 62, 14], [92, 190, 15]]) star(c, x, y, r); sea(c, 350, '#3f7fc8'); dolphin(c, 254, 236, 1); dolphin(c, 522, 262, .5); shape(c, heart(436, 164, 25), '#ff5a6e', '#d9334d', 6); },   // 日が沈んで、月とイルカ
  c => { sun(c, 104, 100, 34); sea(c, 366, '#69c7c0'); at(c, 282, 262, 1.14, turtle); flower(c, 548, 116, 25, '#ff8fb0'); flower(c, 238, 88, 20, '#b58be8'); shape(c, heart(396, 98, 28), '#ff5a6e', '#d9334d', 7); },   // 朝。星をもらったカメ
  c => { sea(c, 226, '#6cc4dc'); at(c, 6, 36, .58, whale); dolphin(c, 490, 156, .60); at(c, 312, 320, .60, octo); at(c, 134, 356, .54, crab); at(c, 486, 356, .54, turtle); shape(c, heart(366, 78, 29), '#ff5a6e', '#d9334d', 7); shape(c, heart(588, 74, 17), '#ff8fa0', '#e0566c', 6); },   // みんな
];
export function letterTexture(k) {
  sd = 101 + k * 977; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#fff6e3'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 2600; i++) { c.fillStyle = R() < .5 ? 'rgba(180,140,90,.07)' : 'rgba(255,255,255,.16)'; c.fillRect(R() * W, R() * H, 1 + R() * 3, 1 + R() * 2); }
  const g = c.createLinearGradient(0, 0, 0, H); [.33, .66].forEach(p => { g.addColorStop(p - .012, 'rgba(150,110,70,0)'); g.addColorStop(p, 'rgba(150,110,70,.14)'); g.addColorStop(p + .012, 'rgba(255,255,255,.12)'); g.addColorStop(p + .03, 'rgba(255,255,255,0)'); }); DRAW[k % DRAW.length](c); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** 瓶の色。DRAW と同じ並びで、中の絵のいちばん目立つ色に寄せる（ガラスで白く薄まるぶん、濃いめ） */
export const TINTS = ['#8fe0d0', '#ff7f9c', '#ffc23d', '#cf7bea', '#72d860', '#58b0ff', '#ff9448', '#8a8cff', '#b2e23c', '#ff5c78'];
const LW = 1.36, LH = 1.0;
/** 巻いた紙がほどける便せん。k=0 で巻物、1 で開ききる */
export function makeLetter(tex) {
  const nx = 10, ny = 30, g = new THREE.PlaneGeometry(LW, LH, nx, ny), m = new THREE.MeshStandardMaterial({ map: tex, roughness: .82, side: THREE.DoubleSide, envMapIntensity: .8 }); m.emissive.set('#fff'); m.emissiveMap = tex; m.emissiveIntensity = .30; const mesh = new THREE.Mesh(g, m); mesh.castShadow = true;
  mesh.userData.open = (k, sway = 0) => { const p = g.attributes.position; for (let j = 0; j <= ny; j++) { const v = j / ny * LH, half = k * LH * .5, c = v - LH / 2; let y, z; const over = Math.abs(c) - half; if (over <= 0) { y = c; z = Math.sin(c * 3 + sway) * .025 * k; } else { const r = .075, a = over / r; y = Math.sign(c) * (half + Math.sin(a) * r * (1 - a * .012)); z = (1 - Math.cos(a)) * r * (1 - a * .012); } for (let i = 0; i <= nx; i++) p.setXYZ((ny - j) * (nx + 1) + i, (i / nx - .5) * LW, y, z + .02 * Math.sin(i * .5 + sway) * k); } p.needsUpdate = true; g.computeVertexNormals(); }; mesh.userData.open(0); return mesh;
}
