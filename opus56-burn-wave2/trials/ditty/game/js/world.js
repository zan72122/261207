'use strict';
// 森の絵：空・山・森・草地・大きな木。場面ごとに1枚ずつ先に描いておき、場面が変わる時に重ねて溶かす。
// 座標は、高さ1000、横の中心が0。
globalThis.World = (() => {
  const { TAU, clamp, lerp, rng, cv, hex, rgb, mix, col, shade, blob, ell } = U;
  // 場面ごとの色：0 ゆうやけ／1 ほたるのよる／2 つきよ／3 だいえんそうかい／4 あさ
  const PAL = [
    { sky: ['#4a4a92', '#a8628f', '#f0876a', '#ffd38c'], far: '#c0708a', mid: '#7d4a78', near: '#46325f', mist: '#ffb98a', grass: ['#c8a85a', '#7f8a48', '#4c6a42'], light: '#ffcf86', path: '#ecc27c', leaf: '#8fa04a', bark: '#7a4c44', tint: ['#ff9a5c', .1], stars: .15 },
    { sky: ['#0d1846', '#1c3a78', '#2f689a', '#7fb6b4'], far: '#3f7096', mid: '#1f4872', near: '#10284e', mist: '#7cc4c0', grass: ['#5c9a80', '#2c6660', '#173f48'], light: '#d8f59a', path: '#7fb08e', leaf: '#3f8a6c', bark: '#4a4460', tint: ['#1b3a86', .27], stars: .8 },
    { sky: ['#0c0f38', '#272c74', '#5a56a8', '#b49ccc'], far: '#6c68b0', mid: '#38397e', near: '#1b1d4e', mist: '#b6aee0', grass: ['#7f8ec4', '#46599a', '#262f66'], light: '#f4ecff', path: '#a6acdc', leaf: '#5f74b8', bark: '#443c6c', tint: ['#2c2f96', .28], stars: 1 },
    { sky: ['#150f42', '#3a2782', '#8a3f9c', '#f088a0'], far: '#a4559c', mid: '#592f80', near: '#2c1a56', mist: '#ffa6b8', grass: ['#c484b4', '#6f4c94', '#3a2c66'], light: '#ffe0a0', path: '#e0a0bc', leaf: '#9a5cae', bark: '#54345e', tint: ['#7a3aa0', .16], stars: 1 },
    { sky: ['#69bfe6', '#a5e0ea', '#def3dc', '#fff0bd'], far: '#a4d2c4', mid: '#74b69a', near: '#4a8f74', mist: '#fffbe0', grass: ['#c6e47c', '#83c25e', '#4c9656'], light: '#fff7cf', path: '#e6e2a0', leaf: '#8ecb62', bark: '#8a6650', tint: ['#ffffff', 0], stars: 0 }
  ];
  const SEASON = [['#f58fb2', .78], ['#6cc46a', .5], ['#f58a34', .78], ['#c4defa', .74]]; // はる・なつ・あき・ふゆの葉
  const HORIZON = 505;
  let S = 1, W = 1400, Hh = 1000, bgs = {}, tree = null, front = null, bush = [];

  // 小さな筆あとを重ねて、絵の具の質感を出す
  function dabs(g, r, n, area, colors, size, alpha, flat = .5, rot = 0) { for (let i = 0; i < n; i++) { const p = area(r), c = colors[r() * colors.length | 0], s = size * (.5 + r()); g.fillStyle = col(c, alpha * (.5 + r() * .8)); ell(g, p[0], p[1], s, s * flat, rot + (r() - .5) * .9); g.fill(); } }
  function pine(g, r, x, y, h, c, lit) { const w = h * (.2 + r() * .06), n = 6; for (let k = 0; k < n; k++) { const t = k / n, yy = y - h * .1 - (h * .9) * t, ww = w * (1 - t * .86), hh = h * .3 * (1 - t * .4); g.fillStyle = col(shade(c, lit * t * .5)); g.beginPath(); g.moveTo(x, yy - hh); g.quadraticCurveTo(x + ww * .35, yy - hh * .3, x + ww, yy + (r() - .3) * 9); g.quadraticCurveTo(x + ww * .4, yy + hh * .13, x, yy + hh * .1); g.quadraticCurveTo(x - ww * .4, yy + hh * .13, x - ww, yy + (r() - .3) * 9); g.quadraticCurveTo(x - ww * .35, yy - hh * .3, x, yy - hh); g.fill(); } }
  function round(g, r, x, y, h, c, lit) { g.fillStyle = col(shade(c, -.25)); g.fillRect(x - h * .028, y - h * .5, h * .056, h * .5); const R = h * .27; for (let k = 0; k < 15; k++) { const a = r() * TAU, d = R * Math.sqrt(r()) * .85, bx = x + Math.cos(a) * d * 1.05, by = y - h * .66 + Math.sin(a) * d; g.fillStyle = col(shade(c, lit * clamp((y - h * .55 - by) / h * 1.6 + (bx < x ? .1 : -.05), -.1, .6))); ell(g, bx, by, R * (.35 + r() * .25)); g.fill(); } }

  // 背景1枚を、少しずつ描く（途中で画面を止めない）
  function* paint(i, season) {
    const P = PAL[i], w = Math.ceil(W * S), h = Math.ceil(Hh * S), c = cv(w, h), g = c.getContext('2d'), r = rng(11), X = W / 2;
    g.scale(S, S); g.translate(X, Hh - 1000); const top = -(Hh - 1000);
    let q = g.createLinearGradient(0, top, 0, HORIZON + 20); P.sky.forEach((s, k) => q.addColorStop([0, .38, .74, 1][k], s)); g.fillStyle = q; g.fillRect(-X, top, W, Hh); yield;
    // 雲：横に長い筆あと
    for (let k = 0; k < 9; k++) { const cx = (r() - .5) * W, cy = 60 + r() * 330, n = 26, cw = 130 + r() * 200; for (let j = 0; j < n; j++) { const u = r() - .5; g.fillStyle = col(shade(P.sky[cy > 230 ? 3 : 2], .25), .05 + r() * .05); ell(g, cx + u * cw * 2, cy + (r() - .5) * 26 * (1 - Math.abs(u)), cw * (.12 + r() * .22), 7 + r() * 11); g.fill(); } } yield;
    if (P.stars) { for (let k = 0; k < 190; k++) { const y = top + r() ** 1.5 * (430 - top), a = P.stars * (.35 + r() * .65) * (1 - y / 520); g.fillStyle = `rgba(255,250,232,${clamp(a)})`; ell(g, (r() - .5) * W, y, .8 + r() ** 3 * 2.3); g.fill(); } }
    if (i === 3) for (let b = 0; b < 3; b++) { g.save(); g.globalCompositeOperation = 'lighter'; for (let x = -X; x < X; x += 7) { const u = x / W, y0 = 150 + b * 45 + Math.sin(u * 7 + b * 2) * 60 + Math.sin(u * 17 + b) * 16, hh = 130 + 60 * Math.sin(u * 11 + b * 3), gr = g.createLinearGradient(0, y0 - hh, 0, y0 + 26), cc = ['#5cf0b4', '#7cc8ff', '#ff86cc'][b]; gr.addColorStop(0, col(cc, 0)); gr.addColorStop(.8, col(cc, .17 + .07 * Math.sin(u * 60))); gr.addColorStop(1, col(cc, 0)); g.fillStyle = gr; g.fillRect(x, y0 - hh, 7.6, hh + 26); } g.restore(); }
    if (i === 0 || i === 4) { const sx = i ? 380 : -390, sy = i ? 300 : 432, gr = g.createRadialGradient(sx, sy, 0, sx, sy, 430); gr.addColorStop(0, 'rgba(255,246,206,.95)'); gr.addColorStop(.1, 'rgba(255,232,170,.8)'); gr.addColorStop(.16, 'rgba(255,205,140,.32)'); gr.addColorStop(1, 'rgba(255,190,120,0)'); g.fillStyle = gr; g.fillRect(-X, top, W, 1000); } yield;
    // 遠くの山なみ
    for (let L = 0; L < 2; L++) { const p = [[-X - 60, 620]]; for (let x = -X - 60; x <= X + 80; x += 90) p.push([x, 400 + L * 34 - 62 * Math.abs(Math.sin(x * .0042 + L * 2.1)) - r() * 22]); p.push([X + 90, 620]); blob(g, p); const cc = mix(hex(P.far), hex(P.sky[3]), .5 - L * .28), gr = g.createLinearGradient(0, 320, 0, 500); gr.addColorStop(0, rgb(cc)); gr.addColorStop(1, col(mix(cc, hex(P.mist), .55))); g.fillStyle = gr; g.fill(); } yield;
    // 森：奥から手前へ、だんだん濃く
    for (let L = 0; L < 3; L++) { const cc = [mix(hex(P.far), hex(P.mid), .5), hex(P.mid), mix(hex(P.mid), hex(P.near), .7)][L], base = 478 + L * 20, n = [40, 30, 22][L], hh = [120, 170, 235][L]; for (let k = 0; k < n; k++) { const x = -X - 30 + (k + r()) * (W + 60) / n, mid = Math.abs(x) / X, s = hh * (.62 + r() * .4 + mid * .42); (r() < .58 ? pine : round)(g, r, x, base + r() * 8, s, cc, .4 - L * .06); if (k % 12 === 11) yield; } const gr = g.createLinearGradient(0, base - 80, 0, base + 14); gr.addColorStop(0, col(P.mist, 0)); gr.addColorStop(1, col(P.mist, .42 - L * .1)); g.fillStyle = gr; g.fillRect(-X, base - 80, W, 110); }
    // 草地
    const edge = x => HORIZON - 8 + 14 * Math.sin(x * .006 + 1) + 7 * Math.sin(x * .017); g.beginPath(); g.moveTo(-X, 1001); for (let x = -X; x <= X + 20; x += 20) g.lineTo(x, edge(x)); g.lineTo(X + 20, 1001); g.closePath(); q = g.createLinearGradient(0, HORIZON, 0, 1000); q.addColorStop(0, P.grass[0]); q.addColorStop(.42, P.grass[1]); q.addColorStop(1, P.grass[2]); g.fillStyle = q; g.fill(); g.save(); g.clip(); yield;
    const L0 = g.createRadialGradient(0, 0, 0, 0, 0, 1); L0.addColorStop(0, col(P.light, .5)); L0.addColorStop(.55, col(P.path, .27)); L0.addColorStop(1, col(P.path, 0)); g.save(); g.translate(0, 705); g.scale(610, 205); g.fillStyle = L0; g.fillRect(-1, -1, 2, 2); g.restore();
    // 草の筆あと：手前ほど大きく
    const gc = [P.grass[0], P.grass[1], rgb2(shade(P.grass[0], .25)), rgb2(shade(P.grass[1], -.2)), P.path]; for (let B = 0; B < 7; B++) { dabs(g, r, 520, r => { const t = r() ** .8; return [(r() - .5) * W, HORIZON + t * 500]; }, gc, 13, .13, .32); yield; }
    for (let B = 0; B < 8; B++) { for (let k = 0; k < 300; k++) { const t = (B + r()) / 8, y = HORIZON + 8 + t * 490, x = (r() - .5) * W, s = 5 + t * 21, e = Math.hypot(x / 560, (y - 705) / 180); if (e < .8 && r() < .72) continue; g.strokeStyle = col(gc[r() * 5 | 0], .3 + r() * .35); g.lineWidth = .8 + t * 1.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (r() - .5) * s * .5, y - s * .6, x + (r() - .5) * s, y - s); g.stroke(); } yield; }
    for (let k = 0; k < 26; k++) { const a = r() * TAU, x = Math.cos(a) * 600 * (.95 + r() * .2), y = 712 + Math.sin(a) * 205 * (.95 + r() * .2), s = 5 + (y - 500) / 60 * (1 + r()); if (y > 985) continue; g.fillStyle = col(P.grass[2], .5); ell(g, x + 2, y + s * .4, s * 1.25, s * .5); g.fill(); g.fillStyle = rgb(mix(hex(P.path), hex(P.mist), r() * .5)); ell(g, x, y, s * 1.1, s * .7, r()); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; ell(g, x - s * .3, y - s * .25, s * .5, s * .22); g.fill(); }
    g.restore(); yield;
    // 四すみを少し暗く
    q = g.createRadialGradient(0, 520, 420, 0, 520, 980); q.addColorStop(0, col(P.near, 0)); q.addColorStop(1, col(P.near, i === 4 ? .18 : .5)); g.fillStyle = q; g.fillRect(-X, top, W, Hh);
    return c;
  }
  const rgb2 = c => '#' + c.map(v => clamp(v | 0, 0, 255).toString(16).padStart(2, '0')).join('');

  // ---- 大きな木（別の1枚。左上は x=-520, y=TOP） ----
  const TREE = { x: -520, y: 0, w: 1040, h: 610 };
  function makeTree(i, season) { const c = cv(TREE.w * S, TREE.h * S), g = c.getContext('2d'); g.scale(S, S); g.translate(-TREE.x, -TREE.y); drawTree(g, i, season); return c; }
  // 葉のかたまりの中心。灯りの実は、この葉の中にぶら下がる
  const CLUMPS = (() => { const r = rng(5), o = []; for (let k = 0; k < 17; k++) { const a = Math.PI * (.86 + 1.28 * k / 16), w = k % 2 ? 1 : .9; o.push([Math.cos(a) * 372 * w, 236 + Math.sin(a) * 150 * w, 78 + (k * 7 % 5) * 7]); } for (const [x, y, s] of [[-300, 308, 86], [-205, 342, 84], [300, 304, 88], [210, 340, 82], [-122, 316, 70], [124, 314, 70]]) o.push([x, y, s]); for (let k = 0; k < 500 && o.length < 52; k++) { const x = (r() - .5) * 640, y = 110 + r() * 200, s = 74 + r() * 26; if ((y > 285 && Math.abs(x) < 120) || Math.hypot(x / 340, (y - 215) / 130) > 1 || o.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.25) < 62)) continue; o.push([x, y, s]); } return o.sort((a, b) => a[1] - b[1]); })();
  function drawTree(g, i, season) {
    const P = PAL[i], r = rng(77), bark = hex(P.bark), [sc, sk] = SEASON[season % 4], leaf = mix(mix(hex(P.leaf), hex(sc), i ? .86 : .92), hex([P.sky[2], P.sky[1], P.sky[2], P.sky[2], P.sky[3]][i]), [.1, .34, .36, .22, .1][i]);
    // 根もとの影と、木の灯りが地面に落とす光
    g.save(); g.translate(0, 560); g.scale(1, .2); let q = g.createRadialGradient(0, 0, 20, 0, 0, 300); q.addColorStop(0, col(P.near, .65)); q.addColorStop(1, col(P.near, 0)); g.fillStyle = q; g.fillRect(-300, -300, 600, 600); g.restore();
    const trunk = [[-172, 578], [-120, 556], [-84, 520], [-66, 450], [-62, 380], [-78, 310], [-140, 266], [-228, 244], [-222, 230], [-140, 240], [-74, 262], [-46, 230], [-70, 130], [-54, 126], [-22, 220], [0, 236], [26, 190], [64, 96], [80, 102], [52, 220], [62, 262], [140, 232], [232, 216], [236, 230], [150, 258], [86, 312], [68, 380], [70, 450], [92, 522], [132, 556], [186, 580], [96, 572], [40, 584], [-20, 574], [-90, 586]];
    blob(g, trunk); q = g.createLinearGradient(-90, 0, 90, 0); q.addColorStop(0, col(shade(bark, .2))); q.addColorStop(.42, rgb(bark)); q.addColorStop(1, col(shade(bark, -.5))); g.fillStyle = q; g.fill(); g.save(); g.clip();
    for (let k = 0; k < 130; k++) { const x = (r() - .5) * 170, y = 250 + r() * 330, l = 30 + r() * 60; g.strokeStyle = col(shade(bark, r() < .5 ? .3 : -.45), .32); g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 8, y - l * .3, x - 9, y - l * .7, x + (r() - .5) * 14, y - l); g.stroke(); } g.restore();
    // 木のうろ（ふくろうの家。中が明るい）
    blob(g, [[0, 372], [30, 386], [40, 420], [30, 452], [0, 464], [-30, 452], [-40, 420], [-30, 386]]); g.fillStyle = col(shade(bark, .28)); g.fill(); blob(g, [[0, 381], [23, 393], [31, 421], [23, 446], [0, 455], [-23, 446], [-31, 421], [-23, 393]]); q = g.createRadialGradient(0, 440, 4, 0, 425, 44); q.addColorStop(0, '#ffdf94'); q.addColorStop(.6, '#c8783c'); q.addColorStop(1, '#4e2838'); g.fillStyle = q; g.fill();
    // 葉：奥の暗いかたまり → 手前の明るい筆あと
    for (const [x, y, s] of CLUMPS) { g.fillStyle = col(shade(leaf, -.52), .96); ell(g, x, y + 12, s * 1.02, s * .8); g.fill(); }
    for (const [x, y, s] of CLUMPS) { const up = clamp(1 - y / 400); for (let k = 0; k < 74; k++) { const a = r() * TAU, d = Math.sqrt(r()) * s, dx = Math.cos(a) * d, dy = Math.sin(a) * d * .8, lit = clamp(.42 - dy / s * .55 - dx / s * .2 + up * .15); const cc = shade(leaf, lit * 1.05 - .5 + (r() - .5) * .2); g.fillStyle = col(cc, .85); const z = 6 + r() * 8; ell(g, x + dx, y + dy, z, z * .55, a + 1 + r()); g.fill(); } }
    for (const [x, y, s] of CLUMPS) if (y < 215) for (let k = 0; k < 10; k++) { const a = -Math.PI * r(), z = 4 + r() * 5; g.fillStyle = col(shade(mix(leaf, hex(P.light), .5), .25), .7); ell(g, x + Math.cos(a) * s * .8, y + Math.sin(a) * s * .62, z, z * .5, a); g.fill(); }
  }
  // 灯りの実の場所。下の段から順に灯る
  const TIERS = [14, 24, 32, 42];
  const LAMPS = (() => { const r = rng(9), o = [], need = TIERS.reduce((a, b) => a + b); for (let gap = 62; o.length < need && gap > 20; gap -= 1.5) for (let k = 0; k < 900 && o.length < need; k++) { const c = CLUMPS[r() * CLUMPS.length | 0], x = c[0] + (r() - .5) * c[2] * 1.7, y = c[1] + (r() - .3) * c[2] * 1.2; if (y < 40 || y > 405 || (Math.abs(x) < 95 && y > 320) || o.some(q => Math.hypot(q.x - x, q.y - y) < gap)) continue; o.push({ x, y, l: 16 + r() * 34, ph: r() * 6.28, s: .85 + r() * .4 }); } o.sort((a, b) => (b.y + Math.abs(b.x) * .12) - (a.y + Math.abs(a.x) * .12)); let k = 0; TIERS.forEach((n, t) => { for (let j = 0; j < n; j++) if (o[k]) o[k++].tier = t; }); return o; })();

  // ---- しげみ（動物がかくれる）と、手前のぼけた草 ----
  const HIDE = [{ x: -545, y: 655, s: 1 }, { x: 548, y: 640, s: .95 }, { x: -585, y: 890, s: 1.3 }, { x: 590, y: 880, s: 1.25 }];
  function makeBush(i, k) { const P = PAL[i], c = cv(300 * S * 1.3, 190 * S * 1.3), g = c.getContext('2d'), r = rng(40 + k), base = mix(hex(P.grass[1]), hex(P.leaf), .5); g.scale(S * 1.3, S * 1.3); g.translate(150, 172); const cl = [[-88, -34, 46], [92, -32, 46], [-46, -66, 54], [48, -68, 54], [0, -52, 62], [0, -92, 44]]; g.fillStyle = col(P.near, .4); ell(g, 0, 2, 138, 15); g.fill(); for (const [x, y, s] of cl) { g.fillStyle = col(shade(base, -.5)); ell(g, x, y + 5, s, s * .82); g.fill(); } for (const [x, y, s] of cl) for (let n = 0; n < 62; n++) { const a = r() * TAU, d = Math.sqrt(r()) * s, dx = Math.cos(a) * d, dy = Math.sin(a) * d * .82, z = 5 + r() * 7; g.fillStyle = col(shade(base, clamp(.42 - dy / s * .6 - dx / s * .15) * 1.05 - .42 + (r() - .5) * .2), .9); ell(g, x + dx, y + dy, z, z * .56, a + 1); g.fill(); } for (let n = 0; n < 9; n++) { const x = (r() - .5) * 200, y = -30 - r() * 70; g.fillStyle = ['#ff8f9c', '#ffd76a', '#ffffff', '#c9a0ff'][k % 4]; for (let p = 0; p < 5; p++) { ell(g, x + Math.cos(p * 1.257) * 5, y + Math.sin(p * 1.257) * 5, 3.6); g.fill(); } g.fillStyle = '#fff3b0'; ell(g, x, y, 2.8); g.fill(); } return c; }
  function makeFront(i) { const P = PAL[i], z = .12, a = cv(W * S * z, 1000 * S * z), g = a.getContext('2d'), r = rng(3); g.scale(S * z, S * z); g.translate(W / 2, 0); const dark = mix(hex(P.near), hex(P.grass[2]), .55), c2 = mix(dark, hex(P.grass[1]), .4); g.lineCap = 'round'; for (const s of [-1, 1]) { for (let k = 0; k < 34; k++) { const x = s * (W / 2 - r() ** 1.5 * 420 + 40), l = 26 + r() * 74 * clamp(Math.abs(x) / W * 2.1); g.strokeStyle = rgb(mix(dark, c2, r())); g.lineWidth = 9 + r() * 9; g.beginPath(); g.moveTo(x, 1035); g.quadraticCurveTo(x - s * 6, 1010 - l * .5, x - s * r() * 46, 1008 - l); g.stroke(); } for (let k = 0; k < 13; k++) { g.fillStyle = rgb(mix(mix(hex(P.near), hex(P.leaf), .32), dark, r() * .6)); ell(g, s * (W / 2 - r() * 92 + 26), -26 + r() * 74, 46, 18, s * (.7 + r() * .9)); g.fill(); } } const o = cv(a.width * 2, a.height * 2), h = o.getContext('2d'); h.imageSmoothingQuality = 'high'; for (const [x, y] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) { h.globalAlpha = .5; h.drawImage(a, x, y, o.width, o.height); } return o; }

  const jobs = {}; let season = 0;
  function resize(w, h, scale, s) { S = scale; W = w; Hh = h; season = s || 0; for (const k in bgs) delete bgs[k]; for (const k in jobs) delete jobs[k]; }
  // i 番の場面の絵を用意する。ms だけ進めて、できていれば返す
  function get(i, ms = 1e9) { const key = i + '_' + season; if (bgs[key]) return bgs[key]; const j = jobs[key] || (jobs[key] = paint(i, season)), end = performance.now() + ms; do { const v = j.next(); if (v.done) { delete jobs[key]; return bgs[key] = { bg: v.value, tree: makeTree(i, season), bush: HIDE.map((_, k) => makeBush(i, k)), front: makeFront(i) }; } } while (performance.now() < end); return null; }
  const drop = keep => { for (const k in bgs) if (!keep.includes(+k.split('_')[0]) || +k.split('_')[1] !== season) { for (const c of [bgs[k].bg, bgs[k].tree, bgs[k].front, ...bgs[k].bush]) c.width = c.height = 1; delete bgs[k]; } };
  return { TREE, PAL, SEASON, LAMPS, TIERS, HIDE, HORIZON, get, drop, resize, set season(v) { season = v; }, get season() { return season; }, get W() { return W; }, get S() { return S; } };
})();
