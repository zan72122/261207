/* 11 つるのジャングル — つるを切ると実が落ち、きのこの太鼓で弾み、葉をすべって池へ。
   実が池に集まると、かばの親子が噴水を上げて虹をかける。 */
(() => {
  const TAU = Math.PI * 2, PI = Math.PI;
  // 絵を焼くとき専用の固定乱数（遊びの乱数は api.rand）
  const rng = s => { let a = s >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const stops = (q, s) => { for (let i = 0; i < s.length; i += 2) q.addColorStop(s[i], s[i + 1]); return q; };
  const lin = (g, x0, y0, x1, y1, ...s) => stops(g.createLinearGradient(x0, y0, x1, y1), s);
  const rad = (g, x, y, r0, r1, ...s) => stops(g.createRadialGradient(x, y, r0, x, y, r1), s);
  const ell = (g, x, y, rx, ry, a) => { g.beginPath(); g.ellipse(x, y, rx, ry, a || 0, 0, TAU); g.fill(); };
  const mix = (a, b, t) => a + (b - a) * t;

  /* ---------- 葉っぱの筆 ---------- */
  function leaf(g, x, y, a, len, wid, c0, c1, vein) {
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = lin(g, 0, 0, len, 0, 0, c1, .35, c0, 1, c0);
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(len * .18, -wid * 1.3, len * .7, -wid * 1.15, len, 0);
    g.bezierCurveTo(len * .7, wid * 1.15, len * .18, wid * 1.3, 0, 0); g.fill();
    g.fillStyle = 'rgba(0,34,38,.17)'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .5, wid * .16, len, 0);
    g.bezierCurveTo(len * .7, wid * 1.15, len * .18, wid * 1.3, 0, 0); g.fill();
    if (vein) {
      g.strokeStyle = vein; g.lineCap = 'round'; g.lineWidth = Math.max(1, wid * .075);
      g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .5, wid * .12, len * .95, 0); g.stroke();
      g.lineWidth = Math.max(.7, wid * .035); g.beginPath();
      for (let i = 1; i < 7; i++) { const u = i / 7.6, w = wid * .82 * Math.sin(PI * Math.pow(u, .75)); g.moveTo(len * u, 0); g.quadraticCurveTo(len * (u + .06), -w * .6, len * (u + .13), -w); g.moveTo(len * u, 0); g.quadraticCurveTo(len * (u + .06), w * .6, len * (u + .13), w); }
      g.stroke();
    }
    g.restore();
  }
  // 羽のような葉（やし・しだ）
  function frond(g, x, y, a, len, n, wid, ll, droop, c0, c1) {
    const ex = Math.cos(a) * len, ey = Math.sin(a) * len + droop, cx = Math.cos(a) * len * .55, cy = Math.sin(a) * len * .55 - droop * .12;
    const at = u => [x + 2 * (1 - u) * u * cx + u * u * ex, y + 2 * (1 - u) * u * cy + u * u * ey];
    for (let i = 1; i <= n; i++) {
      const u = i / n, p = at(u), q = at(Math.max(0, u - .03)), d = Math.atan2(p[1] - q[1], p[0] - q[0]);
      const l = ll * (.35 + .9 * Math.sin(PI * (.12 + .8 * u))), sp = mix(1.25, .35, u);
      leaf(g, p[0], p[1], d - sp, l, wid, c0, c1); leaf(g, p[0], p[1], d + sp, l, wid, c1, c1);
    }
    g.strokeStyle = c0; g.lineWidth = Math.max(1.5, wid * .3); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cx, y + cy, x + ex, y + ey); g.stroke();
  }
  // 切れこみのある大きな葉
  function monstera(g, x, y, a, s, c0, c1, vein) {
    g.save(); g.translate(x, y); g.rotate(a);
    const L = [.60, .72, .72, .62, .46], An = [1.75, 1.32, .98, .68, .38];
    for (const d of [1, -1]) for (let i = 0; i < 5; i++) leaf(g, s * (.02 + i * .15), 0, An[i] * d, s * L[i], s * .125, d < 0 ? c0 : c1, c1);
    leaf(g, s * .5, 0, 0, s * .62, s * .16, c0, c1);
    g.fillStyle = c1; ell(g, s * .32, 0, s * .36, s * .17);
    g.fillStyle = c0; ell(g, s * .32, -s * .05, s * .33, s * .10);
    g.strokeStyle = vein; g.lineCap = 'round'; g.lineWidth = s * .018; g.beginPath(); g.moveTo(-s * .1, 0); g.lineTo(s, 0);
    for (const d of [1, -1]) for (let i = 0; i < 5; i++) { const x0 = s * (.02 + i * .15); g.moveTo(x0, 0); g.lineTo(x0 + Math.cos(An[i]) * s * L[i] * .8, Math.sin(An[i]) * d * s * L[i] * .8); }
    g.stroke(); g.restore();
  }

  /* ---------- 実 ---------- r は半径、e は弾み、note は音の高さ */
  const KIND = [
    { r: 47, e: .80, f: 392.0, col: '#ff9a2b' },  // みかん
    { r: 44, e: .84, f: 440.0, col: '#8d4fc0' },  // むらさきの実
    { r: 60, e: .66, f: 293.7, col: '#ff4f93' },  // ドラゴンフルーツ
    { r: 53, e: .52, f: 261.6, col: '#b87a45' },  // やしの実
    { r: 48, e: .76, f: 329.6, col: '#ffd23e' },  // マンゴー
    { r: 40, e: .93, f: 587.3, col: '#f5343f' },  // 赤い実（よく弾む）
    { r: 42, e: .90, f: 523.3, col: '#3f7bf2' },  // 青い実
  ];
  function paintFruit(g, k) { // 中心 (100,100)、半径 60
    g.translate(100, 100); const R = 60, q = rng(90 + k * 7);
    const ball = (c0, c1) => { g.fillStyle = lin(g, 0, -R, 0, R, 0, c0, 1, c1); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); };
    if (k === 0) {
      ball('#ffb52e', '#fb8a1c');
      for (let i = 0; i < 60; i++) { const a = q() * TAU, d = Math.sqrt(q()) * 55; g.fillStyle = q() < .5 ? 'rgba(214,92,8,.28)' : 'rgba(255,232,150,.35)'; ell(g, Math.cos(a) * d, Math.sin(a) * d, 1.8, 1.8); }
      leaf(g, 0, -56, -.5, 46, 13, '#7fd24a', '#3f9b35', 'rgba(230,255,190,.7)'); leaf(g, 0, -56, -2.5, 34, 11, '#8fdc55', '#3f9b35', 'rgba(230,255,190,.7)');
      g.fillStyle = '#5d9c35'; ell(g, 0, -56, 9, 5);
    } else if (k === 1) {
      ball('#9c5bd0', '#6d34a3');
      g.strokeStyle = 'rgba(255,220,255,.16)'; g.lineWidth = 5; for (const d of [-34, -12, 12, 34]) { g.beginPath(); g.ellipse(0, 0, Math.abs(d), 57, 0, d < 0 ? PI / 2 : -PI / 2, d < 0 ? PI * 1.5 : PI / 2); g.stroke(); }
      for (let i = 0; i < 4; i++) { const a = -PI / 2 + (i - 1.5) * .72; g.fillStyle = i % 2 ? '#a8dd5a' : '#8bc945'; ell(g, Math.cos(a) * 40, -14 + Math.sin(a) * 40, 21, 15, a); }
      g.fillStyle = '#d5ef8d'; ell(g, 0, -56, 11, 6);
    } else if (k === 2) {
      for (let i = 0; i < 5; i++) leaf(g, (i - 2) * 9, -50, -PI / 2 + (i - 2) * .34, 38, 8, '#a6e04e', '#ff6fa6');
      ball('#ff66a4', '#ee3a83');
      for (const [x, y, a] of [[-38, -26, -2.2], [0, -32, -1.6], [36, -24, -.9], [-48, 10, -2.6], [-17, 4, -1.9], [18, 4, -1.2], [48, 12, -.5], [-30, 38, -2.2], [4, 38, -1.5], [34, 38, -.9]]) {
        leaf(g, x, y + 8, a, 31, 10, '#b7ea62', '#ff8fb9'); g.fillStyle = '#f04c90'; ell(g, x - Math.cos(a) * 1, y + 10, 10, 7);
      }
    } else if (k === 3) {
      ball('#c98d55', '#96592f');
      for (let i = 0; i < 90; i++) { const a = q() * TAU, d = Math.sqrt(q()) * 52, x = Math.cos(a) * d, y = Math.sin(a) * d; g.strokeStyle = q() < .5 ? 'rgba(92,48,20,.42)' : 'rgba(255,214,150,.45)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 5, y + 4, x + (q() - .5) * 8, y + 13); g.stroke(); }
      g.fillStyle = '#6a3a1c'; for (const [x, y] of [[-15, -14], [15, -14], [0, 8]]) ell(g, x, y, 7.5, 8.5);
      leaf(g, 0, -56, -.35, 30, 9, '#b9d267', '#7d9a3c'); leaf(g, 0, -56, -2.8, 30, 9, '#b9d267', '#7d9a3c');
    } else if (k === 4) {
      ball('#ffe04e', '#ffc02a');
      g.fillStyle = rad(g, 30, -14, 4, 58, 0, 'rgba(255,92,60,.85)', 1, 'rgba(255,120,60,0)'); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      for (let i = 0; i < 26; i++) { const a = q() * TAU, d = Math.sqrt(q()) * 50; g.fillStyle = 'rgba(255,250,210,.6)'; ell(g, Math.cos(a) * d, Math.sin(a) * d, 1.7, 1.7); }
      leaf(g, 0, -57, -.2, 54, 13, '#74c944', '#35902f', 'rgba(230,255,190,.7)');
      g.fillStyle = '#8a6a34'; ell(g, 0, -58, 6, 7);
    } else if (k === 5) {
      ball('#ff4b4f', '#dc1f35');
      for (let i = 0; i < 40; i++) { const a = i * 2.4, d = 8 + Math.sqrt(i) * 7.6; if (d > 52) continue; g.fillStyle = 'rgba(255,226,130,.85)'; ell(g, Math.cos(a) * d, Math.sin(a) * d, 2.4, 3.6, a); }
      for (let i = 0; i < 5; i++) leaf(g, 0, -52, -PI / 2 + (i - 2) * .78, 33, 9, '#8fdc55', '#3d9a37');
    } else {
      ball('#5f9bff', '#2c5fdc');
      g.fillStyle = 'rgba(215,235,255,.28)'; ell(g, -6, 6, 46, 40);
      g.fillStyle = '#2a4fae'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU - .5; g.beginPath(); g.moveTo(Math.cos(a - .5) * 9, -44 + Math.sin(a - .5) * 5); g.lineTo(Math.cos(a) * 24, -44 + Math.sin(a) * 13); g.lineTo(Math.cos(a + .5) * 9, -44 + Math.sin(a + .5) * 5); g.fill(); }
      g.fillStyle = '#17367f'; ell(g, 0, -44, 12, 6.5);
      leaf(g, 0, -56, -.6, 36, 11, '#7fd24a', '#3f9b35', 'rgba(230,255,190,.7)');
    }
  }
  function paintShade(g) { // 回らない光と影（左上から）
    g.translate(100, 100); g.beginPath(); g.arc(0, 0, 60.6, 0, TAU); g.clip();
    g.fillStyle = stops(g.createRadialGradient(-22, -26, 20, -8, -10, 74), [0, 'rgba(30,0,60,0)', .62, 'rgba(30,0,60,.05)', 1, 'rgba(30,0,60,.55)']); g.fillRect(-64, -64, 128, 128);
    g.fillStyle = rad(g, -24, -28, 2, 46, 0, 'rgba(255,255,255,.6)', .5, 'rgba(255,255,255,.2)', 1, 'rgba(255,255,255,0)'); g.fillRect(-64, -64, 128, 128);
    g.fillStyle = 'rgba(255,255,255,.85)'; ell(g, -27, -33, 11, 6.5, -.7); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -39, -17, 3.4, 4.6, .3);
    g.strokeStyle = 'rgba(190,255,190,.36)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 56, .15, 1.45); g.stroke();
  }

  /* ---------- かば ---------- */
  function hippo(g, x, wl, s, h, t, c) {
    if (h.rise < .03) return;
    const m = h.mouth, J = h.joy, br = Math.sin(t * 2.1 + s * 9) * 2;
    g.save(); g.beginPath(); g.rect(x - 200 * s, wl - 460 * s, 400 * s, 460 * s); g.ellipse(x, wl, s * mix(62, 122, Math.min(1, h.rise * 1.5)), 15 * s, 0, 0, TAU); g.clip();
    g.translate(x, wl + (1 - h.rise) * 232 * s); g.rotate(h.tilt); g.scale(s, s);
    // 耳
    for (const d of [-1, 1]) {
      g.save(); g.translate(d * 58, -196 + br * .4); g.rotate(d * (.5 + h.ear * .5));
      g.fillStyle = c[1]; ell(g, 0, -12, 18, 23); g.fillStyle = c[4]; ell(g, 0, -11, 9.5, 14); g.restore();
    }
    // 頭
    g.fillStyle = stops(g.createRadialGradient(-38, -190, 10, 0, -120, 140), [0, c[0], .55, c[1], 1, c[2]]);
    g.beginPath(); g.moveTo(0, -214); g.bezierCurveTo(60, -214, 88, -170, 92, -110); g.bezierCurveTo(104, -40, 110, 0, 118, 30); g.lineTo(-118, 30); g.bezierCurveTo(-110, 0, -104, -40, -92, -110); g.bezierCurveTo(-88, -170, -60, -214, 0, -214); g.fill();
    // 下あご と 口の中
    g.fillStyle = lin(g, 0, -60, 0, 20, 0, c[1], 1, c[2]); ell(g, 0, -34 + m * 16, 98, 34 + m * 8);
    if (m > .03) {
      g.fillStyle = lin(g, 0, -110, 0, 10, 0, '#a83a62', 1, '#e0708f'); ell(g, 0, -60 + m * 6, 84, 10 + 44 * m);
      g.fillStyle = '#ff9db4'; ell(g, 0, -38 + m * 22, 50, 8 + 15 * m);
      g.fillStyle = '#fffaf0'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 56, -38 + m * 18, 10, 13 * m + 2, 0, 0, TAU); g.fill(); }
    }
    // 鼻づら
    const my = -90 - m * 40 + br * .5;
    g.fillStyle = stops(g.createRadialGradient(-46, my - 34, 8, 0, my, 122), [0, c[3], .5, c[0], 1, c[1]]);
    g.beginPath(); g.ellipse(0, my, 118 + J * 3, 57 - m * 8, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.28)'; ell(g, -46, my - 32, 40, 11, -.2);
    g.fillStyle = 'rgba(84,44,96,.75)'; for (const d of [-1, 1]) ell(g, d * 40, my - 22, 12 + h.puff * 3, 8 + h.puff * 3, d * .35);
    g.fillStyle = 'rgba(255,110,130,.36)'; for (const d of [-1, 1]) ell(g, d * 88, my + 8, 19, 12);
    if (m < .25) { g.strokeStyle = 'rgba(84,44,96,.6)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-56, my + 24); g.quadraticCurveTo(0, my + 44 + J * 8, 56, my + 24); g.stroke(); }
    // 目
    for (const d of [-1, 1]) {
      g.fillStyle = stops(g.createRadialGradient(d * 45 - 8, -182, 2, d * 45, -172, 30), [0, c[3], 1, c[1]]); ell(g, d * 45, -172, 27, 26);
      const ex = d * 45 + h.lookX * 6, ey = -172 + h.lookY * 5;
      g.fillStyle = g.strokeStyle = '#41264d';
      if (J > .6) { g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(ex, ey + 6, 11, PI * 1.12, PI * 1.88); g.stroke(); }
      else if (h.blink) { g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 11, ey); g.quadraticCurveTo(ex, ey + 6, ex + 11, ey); g.stroke(); }
      else { ell(g, ex, ey, 10, 13); g.fillStyle = '#fff'; ell(g, ex - 3.5, ey - 5, 4, 4.6); }
    }
    g.restore();
    const rx = s * mix(56, 124, Math.min(1, h.rise * 1.5));
    g.strokeStyle = 'rgba(226,255,248,.8)'; g.lineWidth = 4; g.beginPath(); g.ellipse(x, wl + 3, rx + Math.sin(t * 3) * 3, 13 * s, 0, .15, PI - .15); g.stroke();
    g.strokeStyle = 'rgba(226,255,248,.35)'; g.lineWidth = 3; g.beginPath(); g.ellipse(x, wl + 5, rx + 18 + Math.sin(t * 2.2) * 5, 19 * s, 0, .3, PI - .3); g.stroke();
  }
  const MAMA = ['#b7a3d6', '#9681bd', '#6f5a99', '#d9caee', '#e7a6bf'], BABY = ['#e0b4dc', '#c593c6', '#9a6aa3', '#f7dcf2', '#ffb7c6'];

  TOYBOX.room({
    id: '11', slug: 'tsuru', accent: '#2e8b4a',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, range } = api;
      const G = 1700, SUB = 4, SEG = 24, TOP = 84, NEED = 5;
      const POND = { x: 685, y: 930, rx: 356, ry: 80 }, COL = 692, WL = 902;
      const AX = [245, 440, 612, 848, 1030, 1200]; // つるの根もと
      const hyp = Math.hypot;

      /* ================= 場所 ================= */
      const GL = [[-260, 806], [60, 852], [240, 884], [345, 922], [420, 962]], GR = [[930, 966], [1010, 922], [1090, 897], [1230, 868], [1620, 800]];
      const poly = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
      const groundY = x => x < 420 ? poly(GL, x) : x > 930 ? poly(GR, x) : 1500;
      const LF = { x0: 1352, x1: 920, y0: 652, h: 212, b: 0, bv: 0 };
      const leafS = x => (LF.x0 - x) / (LF.x0 - LF.x1);
      const leafY = s => LF.y0 + LF.h * (1 - (1 - s) * (1 - s)) - 12 * Math.pow(s, 6) + LF.b * s * s;
      const mush = [
        { x: 232, y: 742, hw: 124, hh: 54, tilt0: .14, gy: 884, f: 130.8, c: ['#ff8a5c', '#e8433f', '#a81f3a'], d: ['#ffcf5a', '#e79a2c'], front: true },
        { x: 408, y: 806, hw: 84, hh: 40, tilt0: .16, gy: 938, f: 329.6, c: ['#ffd968', '#f5a52a', '#c46a14'], d: ['#ff9478', '#d9543f'], front: true },
        { x: 588, y: 728, hw: 92, hh: 43, tilt0: .05, gy: 856, f: 261.6, c: ['#c79bff', '#8a5be0', '#5a33a8'], d: ['#ffd98a', '#e2a53a'], front: false },
        { x: 1236, y: 612, hw: 104, hh: 47, tilt0: -.2, gy: 860, f: 196.0, c: ['#6fe3e0', '#23a7bb', '#12688a'], d: ['#ffb36b', '#dd7440'], front: false },
      ];
      for (const m of mush) { m.R = (m.hw * m.hw + m.hh * m.hh) / (2 * m.hh); m.sq = 0; m.sqv = 0; m.tl = 0; m.tv = 0; m.ring = 9; m.str = 0; m.glow = 0; m.sh = m.hw * .56; }

      /* ================= 焼いておく絵 ================= */
      const bg = api.layer(BLEED.w, BLEED.h, g => { g.translate(-BLEED.x, -BLEED.y); paintBack(g); });
      const topL = api.layer(BLEED.w, 250, g => { g.translate(-BLEED.x, -BLEED.y); paintTop(g); });
      const lowL = api.layer(BLEED.w, 190, g => { g.translate(-BLEED.x, -(BLEED.y + BLEED.h - 190)); paintLow(g); });
      const fruitS = KIND.map((_, k) => api.layer(200, 200, g => paintFruit(g, k), 1));
      const shadeS = api.layer(200, 200, paintShade, 1);
      const shadowS = api.layer(120, 40, g => { g.scale(1, 1 / 3); g.fillStyle = rad(g, 60, 60, 4, 60, 0, 'rgba(6,34,34,.55)', .6, 'rgba(6,34,34,.3)', 1, 'rgba(6,34,34,0)'); g.fillRect(0, 0, 120, 120); }, 1);
      const vineLeaf = [['#b4ee58', '#63b52f'], ['#8edc4a', '#439a2c']].map(c => api.layer(64, 40, g => leaf(g, 2, 20, 0, 60, 15, c[0], c[1], 'rgba(245,255,205,.75)'), 1.5));
      for (const m of mush) {
        m.capS = api.layer(m.hw * 2 + 60, m.hh + m.sh + 50, g => { g.translate(m.hw + 30, m.hh + 16); paintCap(g, m); });
        m.stemS = api.layer(m.hw * 1.6, 100, g => { g.translate(m.hw * .8, 0); paintStem(g, m); }, 1);
      }
      const bow = api.layer(1360, 690, paintBow, .6);
      const shaftS = api.layer(220, 1060, g => {
        for (let i = 0; i < 55; i++) { const u = (i + .5) / 27.5 - 1, v = Math.pow(1 - u * u, 2) * (.8 + .2 * Math.sin(i * .9)); g.fillStyle = `rgba(232,255,172,${.42 * v})`; g.fillRect(i * 4, 0, 4, 1060); }
        g.globalCompositeOperation = 'destination-in'; g.fillStyle = lin(g, 0, 0, 0, 1060, 0, 'rgba(0,0,0,1)', .55, 'rgba(0,0,0,.5)', .95, 'rgba(0,0,0,0)'); g.fillRect(0, 0, 220, 1060);
      }, .5);
      const sideL = api.layer(420, 420, g => { monstera(g, 60, 330, -.95, 270, '#1d6f4d', '#0f4b3d', 'rgba(140,220,150,.35)'); monstera(g, 40, 380, -.1, 250, '#17614a', '#0b3f36', 'rgba(140,220,150,.3)'); }, 1);

      function paintBack(g) {
        const q = rng(11), X0 = BLEED.x, X1 = BLEED.x + BLEED.w, Y0 = BLEED.y, Y1 = BLEED.y + BLEED.h;
        g.fillStyle = lin(g, 0, Y0, 0, Y1, 0, '#0c4440', .38, '#1f6f5c', .72, '#2b8465', 1, '#0d3a35'); g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
        g.fillStyle = rad(g, 420, 180, 20, 760, 0, 'rgba(214,242,150,.55)', .45, 'rgba(150,220,140,.25)', 1, 'rgba(120,210,150,0)'); g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
        g.fillStyle = rad(g, 760, 760, 20, 560, 0, 'rgba(178,240,200,.42)', 1, 'rgba(120,220,190,0)'); g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
        // いちばん奥の木
        for (let i = 0; i < 15; i++) {
          const x = X0 + (i + .2 + q() * .6) * 124, w = 20 + q() * 34, k = q();
          g.fillStyle = lin(g, x - w, 0, x + w, 0, 0, 'rgba(110,184,146,0)', .22, `rgba(118,190,150,${.30 + k * .2})`, .7, `rgba(52,128,104,${.35 + k * .2})`, 1, 'rgba(52,128,104,0)');
          g.beginPath(); g.moveTo(x - w * .7, Y0); g.quadraticCurveTo(x - w * .4 + (k - .5) * 40, 420, x - w, 850); g.lineTo(x + w, 850); g.quadraticCurveTo(x + w * .4 + (k - .5) * 40, 420, x + w * .7, Y0); g.fill();
        }
        // 奥の葉むら
        for (let i = 0; i < 190; i++) {
          const x = X0 + q() * (X1 - X0), top = q() < .5, y = top ? Y0 + q() * q() * 420 : 840 - q() * q() * 230, l = 50 + q() * 80;
          g.globalAlpha = .22 + q() * .22; leaf(g, x, y, top ? PI * (.2 + q() * .6) : -PI * (.15 + q() * .7), l, l * .2, '#7cc79a', '#3d9273');
        }
        g.globalAlpha = 1;
        // 奥に垂れるつる（かすんでいる）
        g.lineCap = 'round';
        for (let i = 0; i < 11; i++) { const x = X0 + q() * (X1 - X0), w = 120 + q() * 260, d = 120 + q() * 260; g.strokeStyle = `rgba(86,158,120,${.22 + q() * .2})`; g.lineWidth = 4 + q() * 5; g.beginPath(); g.moveTo(x, Y0); g.bezierCurveTo(x + w * .2, d, x + w * .8, d, x + w, Y0); g.stroke(); }
        // 中くらいの木（左右の額縁）
        for (const [x, w, b] of [[-150, 84, 40], [36, 58, -26], [1352, 62, 30], [1500, 90, -30]]) {
          g.fillStyle = lin(g, x - w, 0, x + w, 0, 0, '#5f9a62', .25, '#3a7452', .75, '#1c4a40', 1, '#143b36');
          g.beginPath(); g.moveTo(x - w * .72, Y0); g.quadraticCurveTo(x - w * .6 + b, 460, x - w * 1.25, 880); g.lineTo(x + w * 1.3, 880); g.quadraticCurveTo(x + w * .55 + b, 460, x + w * .7, Y0); g.fill();
          for (let i = 0; i < 26; i++) { const yy = q() * 860, xx = x + (q() - .5) * w * 1.1 + b * .5 * Math.sin(yy / 880 * PI); g.strokeStyle = q() < .5 ? 'rgba(160,214,130,.25)' : 'rgba(8,40,38,.25)'; g.lineWidth = 2 + q() * 3; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 6, yy + 24, xx - 2, yy + 40 + q() * 40); g.stroke(); }
        }
        // 額縁の大きな葉
        for (const [x, y, a, l] of [[-120, 330, -.35, 330], [-130, 560, .05, 310], [1490, 250, PI + .3, 330], [1500, 480, PI - .15, 330], [-110, 180, .25, 300], [1480, 120, PI - .35, 300]]) frond(g, x, y, a, l, 13, 12, 120, 90, '#2f8a5e', '#17594a');
        for (const [x, y, a, s] of [[-30, 700, -.7, 190], [1410, 640, PI + .75, 170]]) monstera(g, x, y, a, s, '#2c8a5c', '#155446', 'rgba(170,235,165,.4)');
        // 地面のむこうの茂み
        for (let i = 0; i < 120; i++) { const x = X0 + (i + q()) * (X1 - X0) / 120, c = Math.abs(x - 685) / 700, l = 46 + q() * 60 + c * 50; leaf(g, x, 868, -PI / 2 + (q() - .5) * 1.5, l, l * .19, q() < .5 ? '#3c9a66' : '#2a8058', '#165245', q() < .4 ? 'rgba(190,240,170,.3)' : null); }
        // 地面
        g.fillStyle = lin(g, 0, 820, 0, Y1, 0, '#6bb653', .25, '#3f8f49', .7, '#1f6440', 1, '#124536');
        g.beginPath(); g.moveTo(X0, 792); for (let x = X0; x <= X1; x += 24) { const u = x < 420 ? groundY(x) - 26 : x > 930 ? groundY(x) - 26 : 852; g.lineTo(x, clamp(u, 780, 852) + Math.sin(x * .035) * 3); } g.lineTo(X1, Y1); g.lineTo(X0, Y1); g.fill();
        for (let i = 0; i < 520; i++) { const x = X0 + q() * (X1 - X0), y = 850 + q() * 220, l = 8 + q() * 15; if (hyp((x - POND.x) / 372, (y - POND.y) / 92) < 1) continue; g.strokeStyle = q() < .55 ? 'rgba(178,232,110,.45)' : 'rgba(10,62,44,.32)'; g.lineWidth = 2 + q() * 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y - l * .6, x + (q() - .4) * 11, y - l); g.stroke(); }
        // 池
        g.fillStyle = 'rgba(10,52,44,.45)'; ell(g, POND.x + 4, POND.y + 7, POND.rx + 22, POND.ry + 17);
        g.fillStyle = '#8a7a52'; ell(g, POND.x, POND.y + 2, POND.rx + 13, POND.ry + 10);
        g.fillStyle = lin(g, 0, 850, 0, 1012, 0, '#1b6b78', .3, '#2a99a0', .7, '#1d7f93', 1, '#125a74'); ell(g, POND.x, POND.y, POND.rx, POND.ry);
        g.save(); g.beginPath(); g.ellipse(POND.x, POND.y, POND.rx, POND.ry, 0, 0, TAU); g.clip();
        g.fillStyle = rad(g, 600, 905, 10, 240, 0, 'rgba(190,255,225,.5)', 1, 'rgba(120,230,210,0)'); g.fillRect(300, 820, 780, 220);
        g.strokeStyle = 'rgba(6,50,60,.4)'; g.lineWidth = 18; g.beginPath(); g.ellipse(POND.x, POND.y + 5, POND.rx + 4, POND.ry + 4, 0, PI, TAU); g.stroke();
        g.restore();
        // 岸の石
        for (let i = 0; i < 46; i++) {
          const a = i / 46 * TAU + q() * .08, x = POND.x + Math.cos(a) * (POND.rx + 9), y = POND.y + Math.sin(a) * (POND.ry + 8), r = 9 + q() * 13 + Math.max(0, Math.sin(a)) * 6;
          if (q() < .2) continue; g.fillStyle = 'rgba(8,48,42,.35)'; ell(g, x + 3, y + r * .4, r * 1.1, r * .5);
          g.fillStyle = stops(g.createRadialGradient(x - r * .4, y - r * .4, 1, x, y, r * 1.2), [0, '#d7dcc0', .5, '#9caa92', 1, '#5c7468']); ell(g, x, y, r, r * .66, (q() - .5) * .4);
          if (q() < .4) { g.fillStyle = 'rgba(122,190,84,.8)'; ell(g, x - r * .2, y - r * .35, r * .55, r * .22); }
        }
        // 小さな花としだ
        for (const [x, y, a] of [[30, 905, -1.2], [70, 912, -1.9], [1330, 905, -1.9], [1290, 912, -1.2]]) frond(g, x, y, a, 100, 10, 6, 40, 34, '#7ed05c', '#2f8a4a');
        for (let i = 0; i < 26; i++) { const x = X0 + q() * (X1 - X0), y = 880 + q() * 130; if (hyp((x - POND.x) / 400, (y - POND.y) / 110) < 1) continue; const c = ['#fff3b0', '#ffd0dc', '#ffffff'][i % 3]; g.fillStyle = c; for (let k = 0; k < 5; k++) ell(g, x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 4.4, 4.6, 3.6); g.fillStyle = '#ffb53a'; ell(g, x, y, 3.4, 2.8); }
        // 四隅をしずめる
        g.fillStyle = stops(g.createRadialGradient(683, 520, 420, 683, 520, 1080), [0, 'rgba(4,34,36,0)', 1, 'rgba(4,34,36,.62)']); g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      }
      function paintTop(g) { // つるがまきつく太い枝と、頭の上の葉
        const q = rng(5), X0 = BLEED.x, X1 = BLEED.x + BLEED.w, by = x => 44 + Math.sin(x * .0045 + .6) * 9;
        for (let i = 0; i < 54; i++) { const x = X0 + (i + q()) * (X1 - X0) / 54; leaf(g, x, -52 + q() * 30, PI * (.25 + q() * .5), 90 + q() * 60, 22 + q() * 8, '#1f7550', '#0c4238', 'rgba(150,225,150,.25)'); }
        g.fillStyle = 'rgba(4,38,34,.35)'; g.beginPath(); for (let x = X0; x <= X1; x += 40) g.lineTo(x, by(x) + 50); for (let x = X1; x >= X0; x -= 40) g.lineTo(x, by(x) - 10); g.fill();
        g.fillStyle = lin(g, 0, 6, 0, 92, 0, '#b98a58', .35, '#8c5f3a', .8, '#573a2b', 1, '#432d26');
        g.beginPath(); g.moveTo(X0, by(X0) - 34); for (let x = X0; x <= X1; x += 30) g.lineTo(x, by(x) - 35 + Math.sin(x * .05) * 2.5); for (let x = X1; x >= X0; x -= 30) g.lineTo(x, by(x) + 38 + Math.sin(x * .043 + 1) * 3); g.fill();
        for (let i = 0; i < 90; i++) { const x = X0 + q() * (X1 - X0), y = by(x) - 26 + q() * 56, l = 40 + q() * 90; g.strokeStyle = q() < .5 ? 'rgba(60,34,24,.35)' : 'rgba(240,200,140,.28)'; g.lineWidth = 1.5 + q() * 2.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * .5, y + (q() - .5) * 9, x + l, by(x + l) - by(x) + y); g.stroke(); }
        for (let i = 0; i < 230; i++) { const x = X0 + q() * (X1 - X0), y = by(x) - 36 + q() * q() * 30; g.fillStyle = ['rgba(120,190,70,.75)', 'rgba(84,160,64,.75)', 'rgba(168,220,96,.6)'][i % 3]; ell(g, x, y, 7 + q() * 11, 4 + q() * 5); }
        for (const x of AX) for (let k = -1; k <= 1; k++) { // 枝に巻いたつる
          const xx = x + k * 13; for (const [c, w, o] of [['#2f7420', 15, 0], ['#7fc93c', 10.5, -1], ['#d6f584', 3.4, -4]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(xx - 8 + o, by(x) - 36); g.quadraticCurveTo(xx + 9 + o, by(x), xx + 2 + o - k * 8, by(x) + 42); g.stroke(); }
        }
        for (let i = 0; i < 44; i++) { const x = X0 + (i + q()) * (X1 - X0) / 44; if (AX.some(a => Math.abs(a - x) < 46)) continue; const s = q(); leaf(g, x, by(x) - 26 - q() * 26, PI * (.18 + q() * .64), 62 + s * 48, 17 + s * 7, '#4fae55', '#1f7046', 'rgba(205,245,165,.45)'); }
        for (const [x, y, s, a] of [[-60, -20, 210, .9], [1440, -30, 220, PI - .9], [730, -58, 130, 1.55]]) monstera(g, x, y, a, s, '#37995a', '#15573f', 'rgba(190,240,170,.4)');
      }
      function paintLow(g) { // いちばん手前の草
        const q = rng(29), X0 = BLEED.x, X1 = BLEED.x + BLEED.w, Y1 = BLEED.y + BLEED.h;
        for (let i = 0; i < 130; i++) {
          const x = X0 + (i + q()) * (X1 - X0) / 130, c = Math.min(1, Math.abs(x - 685) / 620), l = (26 + q() * 26 + c * c * 92) * (Math.abs(x - 1168) < 110 ? .42 : 1);
          leaf(g, x, 1034 + q() * 20 - c * 6, -PI / 2 + (q() - .5) * 1.1, l, l * .13 + 3, ['#2c8a50', '#1f7448', '#3a9c56'][i % 3], '#0d4536');
        }
        g.fillStyle = lin(g, 0, 1010, 0, Y1, 0, 'rgba(11,62,48,0)', .3, 'rgba(11,62,48,.9)', 1, '#0a3a32'); g.fillRect(X0, 1010, X1 - X0, Y1 - 1010);
        for (const [x, y, a, s] of [[-60, 1060, -.75, 190], [1440, 1060, PI + .75, 190]]) monstera(g, x, y, a, s, '#2a8a56', '#0f4c3d', 'rgba(170,235,165,.35)');
      }
      function paintStem(g, m) { // 高さ 100 に焼き、使うとき伸び縮みさせる
        const w = m.hw * .30;
        g.fillStyle = lin(g, -w, 0, w, 0, 0, '#f4e3bd', .3, '#ffeecb', .72, '#cfae80', 1, '#94784f');
        g.beginPath(); g.moveTo(-w * .85, 0); g.bezierCurveTo(-w * .7, 40, -w * .95, 72, -w * 1.45, 96); g.quadraticCurveTo(0, 104, w * 1.45, 96); g.bezierCurveTo(w * .95, 72, w * .7, 40, w * .85, 0); g.fill();
        g.fillStyle = lin(g, 0, 0, 0, 46, 0, 'rgba(70,30,40,.5)', 1, 'rgba(70,30,40,0)'); g.fillRect(-w, 0, w * 2, 46);
        for (let i = -2; i <= 2; i++) leaf(g, i * w * .55, 99, -PI / 2 + i * .35, 26, 5, '#8bd65a', '#2f8a4a');
      }
      function paintCap(g, m) { // 原点はかさのふちの中央。かさ＋太鼓の胴
        const { hw, hh, R, sh, c, d } = m, a = Math.asin(hw / R);
        // 胴
        const w0 = hw * .74, w1 = hw * .40, body = () => { g.beginPath(); g.moveTo(-w0, 4); g.bezierCurveTo(-w0, sh * .6, -w1 * 1.1, sh * .8, -w1, sh); g.quadraticCurveTo(0, sh + 10, w1, sh); g.bezierCurveTo(w1 * 1.1, sh * .8, w0, sh * .6, w0, 4); g.closePath(); };
        body(); g.fillStyle = lin(g, -w0, 0, w0, 0, 0, d[0], .35, d[0], 1, d[1]); g.fill();
        g.save(); body(); g.clip();
        const n = Math.round(hw / 13), zig = (o, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, e = Math.sin(u * PI / 2), y = i % 2 ? sh * .80 : 10; g.lineTo(e * mix(w0, w1 * 1.15, y / sh) + o, y + o + (1 - e * e) * 7); } g.stroke(); };
        zig(1.5, 'rgba(90,30,30,.35)', 7); zig(0, '#fff3d4', 5);
        g.strokeStyle = 'rgba(255,243,212,.95)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-w1 * 1.3, sh * .86); g.quadraticCurveTo(0, sh * .86 + 11, w1 * 1.3, sh * .86); g.stroke();
        g.fillStyle = lin(g, 0, 0, 0, sh * .62, 0, 'rgba(70,20,40,.55)', 1, 'rgba(70,20,40,0)'); g.fillRect(-hw, 0, hw * 2, sh);
        g.restore();
        // かさ
        const cap = () => { g.beginPath(); g.arc(0, R - hh, R, -PI / 2 - a, -PI / 2 + a); g.quadraticCurveTo(hw + 13, 9, hw - 4, 16); g.quadraticCurveTo(0, 27, -hw + 4, 16); g.quadraticCurveTo(-hw - 13, 9, -hw, 0); g.closePath(); };
        cap(); g.fillStyle = stops(g.createRadialGradient(-hw * .4, -hh * .9, 4, -hw * .1, 0, hw * 1.25), [0, c[0], .5, c[1], 1, c[2]]); g.fill();
        g.save(); cap(); g.clip();
        for (const [u, v, r] of [[-.72, .34, .10], [-.36, .72, .13], [.06, .36, .15], [.44, .74, .11], [.76, .30, .09], [-.2, .04, .07], [.42, .06, .08], [-.55, -.02, .06]]) {
          const y = -v * hh, x = u * hw; g.fillStyle = 'rgba(80,10,40,.22)'; ell(g, x + 2, y + 3, r * hw * (1.1 - Math.abs(u) * .4), r * hw * .52, u * .5);
          g.fillStyle = '#fff6df'; ell(g, x, y, r * hw * (1.1 - Math.abs(u) * .4), r * hw * .5, u * .5);
        }
        g.fillStyle = lin(g, 0, -4, 0, 24, 0, 'rgba(70,10,50,0)', 1, 'rgba(70,10,50,.42)'); g.fillRect(-hw - 20, -4, hw * 2 + 40, 30);
        g.fillStyle = 'rgba(255,255,255,.38)'; ell(g, -hw * .38, -hh * .72, hw * .34, hh * .13, -.2);
        g.restore();
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(0, R - hh, R - 2, -PI / 2 - a * .8, -PI / 2 + a * .1); g.stroke();
      }
      function paintBow(g) {
        const col = ['255,96,96', '255,168,70', '255,226,92', '126,226,122', '96,190,255', '182,140,255'];
        g.lineWidth = 19; for (let i = 0; i < 6; i++) { g.strokeStyle = `rgba(${col[i]},.92)`; g.beginPath(); g.arc(680, 690, 655 - i * 17.5, PI, TAU); g.stroke(); }
        g.lineWidth = 30; g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(680, 690, 540, PI, TAU); g.stroke();
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = lin(g, 0, 470, 0, 690, 0, 'rgba(0,0,0,0)', 1, 'rgba(0,0,0,1)'); g.fillRect(0, 470, 1360, 220);
      }

      /* ================= つると実 ================= */
      const anchors = AX.map(x => ({ x, y: TOP, w: 0, fixed: true, vx: 0, vy: 0 }));
      const socks = [
        { type: 'end', a: 0, len: 290, kinds: [0, 4, 6, 1] },
        { type: 'end', a: 1, len: 180, kinds: [5, 6, 1] },
        { type: 'child', parent: 1, len: 118, kinds: [4, 0, 1, 5] },
        { type: 'pair', a: 2, len: 322, mate: 4, lead: true, kinds: [2, 3, 2] },
        { type: 'pair', a: 3, len: 322, mate: 3, kinds: [] },
        { type: 'end', a: 4, len: 322, kinds: [3, 0, 1, 4] },
        { type: 'end', a: 5, len: 205, kinds: [6, 5, 4, 0] },
      ];
      const MX = (AX[2] + AX[3]) / 2, HALF = (AX[3] - AX[2]) / 2;
      let fruits = [], loose = [], parts = [], rip = [], trail = [], flash = [], rings = [];
      let t = 0, cuts = 0, slow = 0, uid = 0, spark0 = 0, drumN = 0;
      const node = (x, y) => ({ x, y, px: x, py: y, vx: 0, vy: 0, w: 1 });
      const mkFruit = (kind, x, y, grow) => { const f = { id: uid++, kind, x, y, px: x, py: y, vx: 0, vy: 0, w: .07, r: 10, grow, big: 0, held: true, water: false, ang: 0, av: 0, sq: 0, sqv: 0, sn: 0, hits: 0, age: 0, row: 935, wt: 0, still: 0, ph: range(0, TAU), ripeT: t, launch: 0, fly: 0, eat: 0, ex: 0, ey: 0, eater: null, arc: 170, cool: 0, slide: 0, toss: false }; sizeFruit(f); fruits.push(f); return f; };
      const back = u => { const c = 1.9, v = u - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
      const sizeFruit = f => { f.r = KIND[f.kind].r * (.22 + .78 * back(clamp(f.grow, 0, 1))) * (1 + .15 * f.big); };
      const pickKind = s => { const used = fruits.filter(f => f.held).map(f => f.kind), a = s.kinds.filter(k => !used.includes(k)); return api.pick(a.length ? a : s.kinds); };
      const mkRope = (A, seed) => ({ A, B: null, p: [A], L: [], seed, cool: 0, t: 0 });
      const extend = (r, dx, dy, l) => { const e = r.p[r.p.length - 1]; const n = node(e.x + dx, e.y + dy); n.vx = e.vx; n.vy = e.vy; r.p.push(n); r.L.push(l); return n; };
      const attach = (r, f) => { r.B = f; r.p.push(f); r.L.push(8 + f.r * .92); };
      const lenOf = r => { let s = 0; for (const l of r.L) s += l; return s; };

      // 最初から実がなっている
      { const first = [0, 5, 4, 2, 0, 3, 6];
        socks.forEach((s, i) => {
          const pf = s.type === 'child' ? socks[s.parent].rope.B : null, A = pf || anchors[s.a], r = s.rope = mkRope(A, i * 5 + 1), n = Math.round(s.len / SEG);
          const tx = s.type === 'pair' ? (MX - A.x) / s.len * .92 : (i % 2 ? .1 : -.13), ty = Math.sqrt(1 - tx * tx);
          for (let k = 0; k < n; k++) extend(r, tx * SEG, ty * SEG, k === 0 && pf ? SEG * .4 + pf.r * .9 : SEG);
          const e = r.p[r.p.length - 1];
          if (s.type === 'pair' && !s.lead) attach(r, socks[s.mate].rope.B); else { const f = mkFruit(first[i], e.x + tx * 50, e.y + ty * 50, 1); f.grow = 1; sizeFruit(f); attach(r, f); f.ripeT = [-9, -5, -7, -6, 0, -8, -4][i]; }
          s.phase = 'full'; s.t = 0;
        }); }

      const allRopes = () => { const a = []; for (const s of socks) if (s.rope) a.push(s.rope); for (const r of loose) a.push(r); return a; };
      const inPond = () => { let n = 0; for (const f of fruits) if (f.water && f.wt > .5 && !f.eater) n++; return n; };

      /* ================= 池とかば ================= */
      const mama = { x: 806, s: 1, rise: 0, rv: 0, mouth: 0, joy: 0, ear: 0, tilt: 0, puff: 0, lookX: 0, lookY: 0, blink: false, want: 0, chew: 0, open: 0 };
      const baby = { x: 588, s: .62, rise: 0, rv: 0, mouth: 0, joy: 0, ear: 0, tilt: 0, puff: 0, lookX: 0, lookY: 0, blink: false, want: 0, chew: 0, open: 0 };
      const pay = { ph: 0, t: 0, col: 0, cv: 0, bow: 0, n: 0, next: 0, light: 0, quiet: 0 };
      const bud = { x: 1168, y: 974, joy: 0, hop: 0, hv: 0, lx: 0, ly: 0 };
      const focus = { x: 700, y: 500 };
      const flies = [0, 1].map(i => ({ x: 500 + i * 420, y: 640 - i * 260, tx: 500, ty: 600, w: 0, c: i ? ['#ffe27a', '#ff9f4a'] : ['#8fd8ff', '#5a8cf0'], fl: 0 }));
      const finger = { on: false, x: 0, y: 0, rope: null, sx: 0, sy: 0, cut: false, wet: 0, wsh: 0 };
      const slideSnd = api.sfx.hold({ type: 'noise', f: 900, vol: 0, kind: 'bandpass', q: 1.2 }), jetSnd = api.sfx.hold({ type: 'noise', f: 700, vol: 0, kind: 'lowpass', q: .7 });
      let slideV = 0, jetV = 0, chirp = 3, drip = 2;

      /* ---------- つぶ ---------- */
      function part(k, x, y, vx, vy, s, life, c, c2) { if (parts.length > 230) parts.shift(); parts.push({ k, x, y, vx, vy, s, t: 0, life, c, a: range(0, TAU), va: range(-5, 5), ph: range(0, 9), c2 }); }
      const LEAFC = ['#a8e65a', '#77cb45', '#58b34a', '#d8f27a'];
      const leaves = (x, y, n, v) => { for (let i = 0; i < n; i++) part('leaf', x, y, range(-1, 1) * v, range(-1, .4) * v, range(9, 16), range(.9, 1.7), LEAFC[i % 4]); };
      function ripple(x, y, r, a) { if (rip.length > 26) rip.shift(); rip.push({ x, y, r: 8, m: r, a, t: 0 }); }
      function splash(x, y, k, big) { // k: 0〜1.4 強さ
        const n = Math.round(8 + k * 20); for (let i = 0; i < n; i++) { const a = range(-1, 1); part('drop', x + a * 26, y, a * (110 + 190 * k), -range(180, 380 + 420 * k), range(2.5, 5 + 4 * k), range(.6, 1.2), i % 3 ? '#c9f7f2' : '#ffffff'); }
        ripple(x, y, 70 + 110 * k, .9); ripple(x, y, 40 + 70 * k, .7);
        api.sfx.noise({ f: 1500 - 500 * k, to: 380, dur: .22 + .25 * k, kind: 'lowpass', vol: .1 + .1 * k });
        api.sfx.tone({ f: big ? 240 : 420, to: big ? 520 : 900, dur: .16, vol: .13, delay: .06 });
      }

      /* ================= 切る ================= */
      const isHeld = f => socks.some(s => s.rope && s.rope.B === f && (s.rope.A.fixed || (s.rope.A !== f && isHeld(s.rope.A))));
      function cut(r, k, ix, iy, dvx, dvy) {
        if (r.A && k < 1) k = 1;
        if (k > r.L.length - 1) return false;
        const p1 = r.p.slice(0, k + 1), p2 = r.p.slice(k + 1), L1 = r.L.slice(0, k), L2 = r.L.slice(k + 1);
        for (const n of r.p) if (!n.fixed && n.kind === undefined) n.w = 1;
        const lo = { A: null, B: r.B, p: p2, L: L2, seed: r.seed + k + 1, cool: .12, t: 0 }, spd = clamp(hyp(dvx, dvy), 0, 3200), sgn = Math.sign(dvx) || (api.rand() < .5 ? -1 : 1);
        r.B = null; r.p = p1; r.L = L1; r.cool = .12; r.t = 0;
        for (const s of socks) if (s.rope === r) { s.phase = 'wait'; s.t = range(.7, 1.1); }
        if (p2.length > 1) loose.push(lo);
        if (p1.length < 2 && !r.A) loose = loose.filter(q => q !== r);
        // 上のつるは跳ね上がり、下のつるは指の向きに払われる
        const push = clamp(dvx * .34, -620, 620);
        p1.forEach((n, i) => { if (!n.fixed && n.kind === undefined) { const u = i / p1.length; n.vy -= 760 * u * u; n.vx += push * .5 * u + sgn * 160 * u; } });
        p2.forEach((n, i) => { if (n.kind === undefined) { const u = 1 - i / p2.length; n.vx += push * u; n.vy -= 120 * u; } });
        cuts++;
        for (const f of fruits) if (f.held && !isHeld(f)) {
          f.held = false; f.w = 0; f.age = 0; f.hits = 0; f.row = clamp(range(916, 960), 0, 962 - f.r * .1); f.still = 0; f.toss = false;
          f.vx += clamp(dvx * .13, -240, 240); f.vy = Math.min(f.vy, 60); f.av = f.vx / 90; f.sqv += 3; focus.x = f.x; focus.y = f.y;
        }
        for (const s of socks) if (s.type === 'child' && s.rope && !s.rope.A.held) { loose.push(Object.assign(s.rope, { t: 0 })); s.rope = null; s.phase = 'wait'; s.t = .6; }
        slow = .07; flash.push({ x: ix, y: iy, a: Math.atan2(dvy, dvx || sgn), t: 0, k: .7 + spd / 4000 }); if (flash.length > 6) flash.shift();
        leaves(ix, iy, 6, 230);
        for (let i = 0; i < 9; i++) part('sap', ix, iy, clamp(dvx * .12, -300, 300) + range(-170, 170), range(-260, 80), range(3, 6), range(.35, .7), i % 2 ? '#eaffa0' : '#b9f26a');
        api.sfx.noise({ f: 3200, to: 7600, dur: .07, kind: 'bandpass', q: .8, vol: .16 }); api.sfx.tone({ f: 784, to: 1318, dur: .09, type: 'triangle', vol: .15 }); api.sfx.tone({ f: 196, to: 98, dur: .16, type: 'triangle', vol: .1, delay: .02 });
        return true;
      }
      const cross = (ax, ay, bx, by, cx, cy, dx, dy) => { const rx = bx - ax, ry = by - ay, sx = dx - cx, sy = dy - cy, d = rx * sy - ry * sx; if (Math.abs(d) < 1e-6) return -1; const u = ((cx - ax) * sy - (cy - ay) * sx) / d, v = ((cx - ax) * ry - (cy - ay) * rx) / d; return u >= 0 && u <= 1 && v >= 0 && v <= 1 ? u : -1; };
      function nearRope(x, y, lim) { let b = null, bd = lim; for (const r of allRopes()) for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], c = r.p[i + 1], ex = c.x - a.x, ey = c.y - a.y, u = clamp(((x - a.x) * ex + (y - a.y) * ey) / (ex * ex + ey * ey + .01), 0, 1), d = hyp(x - a.x - ex * u, y - a.y - ey * u); if (d < bd) { bd = d; b = { r, i, x: a.x + ex * u, y: a.y + ey * u }; } } return b; }
      function pokeFruit(f, vx, vy, k) {
        f.cool = .16; f.sqv += 7 * k; f.sn = Math.atan2(vy, vx);
        if (f.held) { f.vx += vx; f.vy += vy * .4; } else if (f.water) { f.vy += 240; f.vx += vx * .6; ripple(f.x, f.row, 110, .8); } else { f.vx += vx * .7; f.vy -= 240; }
        api.sfx.tone({ f: KIND[f.kind].f * 1.5, to: KIND[f.kind].f * 1.25, dur: .16, type: 'sine', vol: .13 });
      }
      function drum(m, k, lx) { // かさがへこんで鳴る
        m.sqv += 9 * k + 2; m.tv += clamp(lx / m.hw, -1, 1) * 2.6 * k; m.ring = 0; m.str = k; m.glow = 1; drumN++;
        api.sfx.tone({ f: m.f * 1.35, to: m.f, dur: .34, vol: .12 + .16 * k }); api.sfx.tone({ f: m.f * 2, dur: .3, type: 'triangle', vol: .05 + .08 * k }); api.sfx.noise({ f: 420, to: 160, dur: .06, kind: 'lowpass', vol: .1 + .1 * k });
        const c = Math.cos(m.tilt0), s = Math.sin(m.tilt0), y = -m.hh * .7;
        for (let i = 0; i < 5 + k * 8; i++) { const u = range(-1, 1) * m.hw * .85; part('dust', m.x + u * c - y * s, m.y + u * s + y * c, u * .9 + range(-40, 40), -range(60, 130 + 170 * k), range(4, 9), range(.7, 1.5), i % 3 ? '#ffe9a0' : '#fffbe2'); }
      }

      /* ================= 物理 ================= */
      function solve(r) {
        const p = r.p, L = r.L;
        for (let i = 0; i < L.length; i++) {
          const a = p[i], b = p[i + 1], w = a.w + b.w; if (!w) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || .001; let q = (d - L[i]) / d; if (q < 0) q *= .3; q /= w;
          a.x += dx * q * a.w; a.y += dy * q * a.w; b.x -= dx * q * b.w; b.y -= dy * q * b.w;
        }
        for (let i = 0; i < p.length - 2; i++) { // 折れ曲がりすぎない（草のこし）
          const a = p[i], b = p[i + 2], w = a.w + b.w; if (!w) continue; const m = (L[i] + L[i + 1]) * .86, dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || .001; if (d >= m) continue;
          const q = (d - m) / d * .25 / w; a.x += dx * q * a.w; a.y += dy * q * a.w; b.x -= dx * q * b.w; b.y -= dy * q * b.w;
        }
      }
      function hitBody(f, nx, ny, pen, e, mu) { // 面に当たる。戻り値はぶつかった速さ
        f.x += nx * pen; f.y += ny * pen; const vn = f.vx * nx + f.vy * ny; if (vn >= 0) return 0;
        const tx = -ny, ty = nx, vt = f.vx * tx + f.vy * ty, cm = vt * .667 + f.av * f.r * .333, vt2 = lerp(vt, cm, mu); f.av = lerp(f.av, cm / f.r, mu);
        const out = -vn > 60 ? -vn * e : 0; f.vx = tx * vt2 + nx * out; f.vy = ty * vt2 + ny * out;
        if (-vn > 90) { f.sn = Math.atan2(ny, nx); f.sqv += clamp(-vn / 95, 0, 12); }
        return -vn;
      }
      function dropTails(f) { for (const r of loose) if (r.p.length && (r.A === f || r.B === f)) { if (r.B === f) { r.p.pop(); r.L.pop(); r.B = null; } if (r.A === f) { r.p.shift(); r.L.shift(); r.A = null; } r.t = 0; } }
      function freeFruit(f, h) {
        if (f.eater) return;
        f.age += h;
        if (f.water) {
          f.wt += h; const y0 = f.row - f.r * .30 + Math.sin(t * 1.9 + f.ph) * 2.5;
          f.vy += (-62 * (f.y - y0) - 5.2 * f.vy) * h; f.vx *= 1 - 1.5 * h;
          const lo = 372 + f.r, hi = 985 - f.r; if (f.x < lo) f.vx += (lo - f.x) * 18 * h; if (f.x > hi) f.vx -= (f.x - hi) * 18 * h;
          for (const H2 of [mama, baby]) if (H2.rise > .5 && pay.ph !== 3) { const dx = f.x - H2.x, w = 110 * H2.s + f.r * .5; if (Math.abs(dx) < w && f.row < WL + 20) f.vx += Math.sign(dx || 1) * 240 * h; }
          f.vx += Math.sin(t * .5 + f.ph) * 10 * h; if (pay.ph === 1) f.vx += (COL - f.x) * 3.4 * h;
          f.av += (-Math.sin(f.ang) * 5 - f.av * 1.6 + Math.sin(t * 1.3 + f.ph) * .5) * h;
          f.x += f.vx * h; f.y += f.vy * h; f.ang += f.av * h; return;
        }
        f.vy += G * h; f.vx *= 1 - .06 * h;
        if (pay.ph === 2 && Math.abs(f.x - COL) < 84 && f.y > 930 - 740 * pay.col && f.y < 890 && f.vy > -380) { f.vy -= (G + 2600) * h; f.vx += (f.x - COL) * 5 * h; f.fly = Math.max(f.fly, .2); }
        f.x += f.vx * h; f.y += f.vy * h; f.ang += f.av * h; f.fly = Math.max(0, f.fly - h);
        if (f.x < f.r - 26 && f.vx < 0) { f.x = f.r - 26; wall(f, 1); } if (f.x > W + 26 - f.r && f.vx > 0) { f.x = W + 26 - f.r; wall(f, -1); }
        const rising = f.fly > 0 && f.vy < 0;
        if (!f.toss && !rising) {
          for (const m of mush) {
            const th = m.tilt0 + m.tl, c = Math.cos(th), s = Math.sin(th), dx = f.x - m.x, dy = f.y - (m.y + m.sq * 22), lx = dx * c + dy * s, ly = -dx * s + dy * c;
            if (ly > 8 || Math.abs(lx) > m.hw + f.r + 14) continue;
            const qy = ly - (m.R - m.hh), d = hyp(lx, qy); let nx, ny, pen;
            if (Math.abs(lx / d * m.R) <= m.hw) { pen = m.R + f.r - d; nx = lx / d; ny = qy / d; if (pen > f.r * 1.2) continue; }
            else { const ex = lx - Math.sign(lx) * m.hw, dd = hyp(ex, ly) || 1; pen = f.r + 8 - dd; nx = ex / dd; ny = ly / dd; }
            if (pen <= 0) continue;
            const wx = nx * c - ny * s, wy = nx * s + ny * c, v = hitBody(f, wx, wy, pen, KIND[f.kind].e * (1.12 - .15 * Math.min(f.hits, 6)), .25);
            if (v > 80) { const k = clamp(v / 900, .12, 1.1) * (KIND[f.kind].r / 50); if (f.hits < 2) { const vn = f.vx * wx + f.vy * wy, mn = 330; if (vn < mn) { f.vx += wx * (mn - vn); f.vy += wy * (mn - vn); } } drum(m, Math.min(1.1, k), lx); f.hits++; dropTails(f); focus.x = f.x; focus.y = f.y; }
          }
          // 葉のすべり台
          const s = leafS(f.x); if (s > -.06 && s < 1) {
            const y = leafY(s), sl = -(leafY(s + .02) - leafY(s - .02)) / (.04 * (LF.x0 - LF.x1)), n = hyp(1, sl), nx = sl / n, ny = -1 / n, d = (y - f.y) / n;
            if (d < f.r && d > -8) {
              const v = hitBody(f, nx, ny, f.r - d, .34, .2); f.slide = .08; f.vx -= 260 * h; LF.bv += (v * .02 + 34 * h) * s * (f.r / 48);
              if (v > 130) { LF.bv += v * .16 * s; api.sfx.noise({ f: 1500, to: 600, dur: .16, kind: 'bandpass', vol: .1 }); api.sfx.tone({ f: KIND[f.kind].f, to: KIND[f.kind].f * 1.5, dur: .3, vol: .1 }); leaves(f.x, y - 8, 3, 130); dropTails(f); f.hits++; }
            }
          }
          for (const H2 of [mama, baby]) if (H2.rise > .6) { // かばの頭でもぽよん
            const cy = WL - 150 * H2.s * H2.rise, R = 84 * H2.s, dx = f.x - H2.x, dy = f.y - cy, d = hyp(dx, dy) || 1;
            if (pay.ph === 3 && d < R + f.r + 6 && dy < 0) { f.eater = H2; f.eat = .3; f.arc = 24; f.ex = f.x; f.ey = f.y; dropTails(f); return; }
            if (d < R + f.r && dy < 0) { const v = hitBody(f, dx / d, dy / d, R + f.r - d, .8, .2); if (v > 90) { H2.rv -= 1.1; H2.ear = 1; H2.joy = Math.max(H2.joy, .9); api.sfx.tone({ f: 196, to: 294, dur: .2, type: 'triangle', vol: .16 }); f.vx += Math.sign(dx || 1) * 60; } }
          }
        }
        const gy = groundY(f.x); if (f.y + f.r > gy && !(f.x > 330 && f.x < 1010 && f.y + f.r * .4 > f.row)) {
          const sl = (groundY(f.x + 4) - groundY(f.x - 4)) / 8, n = hyp(1, sl), v = hitBody(f, sl / n, -1 / n, (f.y + f.r - gy) / n, .42, .3);
          if (v > 160) { api.sfx.tone({ f: 165, to: 110, dur: .12, vol: .16 }); for (let i = 0; i < 4; i++) part('leaf', f.x, gy, range(-120, 120), -range(60, 200), range(7, 11), .8, LEAFC[i % 4]); dropTails(f); f.hits++; }
          f.vx += (f.x < 685 ? 1 : -1) * 190 * h; f.toss = false;
        }
        if (f.x > 335 && f.x < 1030 && f.y + f.r * .35 > f.row && f.vy > -60) {
          const k = clamp(hyp(f.vx, f.vy) / 1000, .15, 1) * f.r / 48; splash(f.x, f.row, k, f.r > 51); dropTails(f);
          f.water = true; f.wt = 0; f.vy = Math.min(f.vy * .5, 460); f.vx *= .45; f.av *= .4; f.toss = false; f.launch = 0; f.fly = 0;
          for (const q of fruits) if (q !== f && q.water) q.vy += clamp(150 - Math.abs(q.x - f.x) * .5, 0, 150) * k; mama.ear = baby.ear = 1;
          focus.x = f.x; focus.y = f.row;
        }
        // どこかで休んでしまったら、足もとがぽんと送り出す
        if (hyp(f.vx, f.vy) < 34) f.still += h; else f.still = Math.max(0, f.still - h * .5);
        if ((f.still > .9 || f.age > 9) && !f.toss) {
          f.toss = true; f.still = 0; f.age = 0; const tx = 685 + range(-150, 150), T1 = 1.0; f.vx = (tx - f.x) / T1; f.vy = (930 - f.y) / T1 - G * T1 / 2; f.sqv += 6;
          for (const m of mush) if (Math.abs(f.x - m.x) < m.hw && Math.abs(f.y - m.y) < 150) drum(m, .7, 0);
        }
      }
      function wall(f, d) { f.vx = d * Math.max(90, Math.abs(f.vx) * .6); leaves(f.x - d * f.r, f.y, 4, 150); api.sfx.noise({ f: 1800, to: 900, dur: .14, vol: .08 }); }
      function pairs() {
        for (let i = 0; i < fruits.length; i++) for (let j = i + 1; j < fruits.length; j++) {
          const a = fruits[i], b = fruits[j]; if (a.held && b.held || a.eater || b.eater || a.fly > 0 || b.fly > 0) continue;
          let dx = b.x - a.x, dy = b.y - a.y; const wet = a.water && b.water, R = (a.r + b.r) * (wet ? .92 : 1);
          if (Math.abs(dx) > R || Math.abs(dy) > R) continue;
          if (wet) { const d = hyp(dx, (b.row - a.row) * 1.2) || 1; if (d < R) { const q = (R - d) * .02; a.vx -= dx / d * q * 22 + (dx === 0 ? 1 : 0); b.vx += dx / d * q * 22; } continue; }
          if (a.water !== b.water) continue;
          const d = hyp(dx, dy) || 1; if (d >= R) continue; dx /= d; dy /= d;
          const ma = a.r * a.r, mb = b.r * b.r, M = ma + mb, vn = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy, o = R - d;
          if (!a.held) { a.x -= dx * o * mb / M; a.y -= dy * o * mb / M; } if (!b.held) { b.x += dx * o * ma / M; b.y += dy * o * ma / M; }
          if (vn < 0) {
            const J = -1.75 * vn; a.vx -= dx * J * mb / M; a.vy -= dy * J * mb / M; b.vx += dx * J * ma / M; b.vy += dy * J * ma / M;
            for (const f of [a, b]) if (f.held) { const v = hyp(f.vx, f.vy); if (v > 460) { f.vx *= 460 / v; f.vy *= 460 / v; } } // ぶらさがりは暴れすぎない
            if (vn < -70) { a.sqv += 4; b.sqv += 4; a.sn = b.sn = Math.atan2(dy, dx); api.sfx.tone({ f: 659, to: 523, dur: .09, type: 'triangle', vol: .13 }); }
          }
        }
      }
      function phys(h) {
        const rs = allRopes();
        for (const r of rs) for (const n of r.p) if (!n.fixed && n.kind === undefined && n.w) { n.vy += G * h; const k = 1 - 1.1 * h; n.vx *= k; n.vy *= k; n.px = n.x; n.py = n.y; n.x += n.vx * h; n.y += n.vy * h; }
        for (const f of fruits) if (f.held) { f.vy += G * h; f.vx *= 1 - .1 * h; f.vy *= 1 - .1 * h; f.px = f.x; f.py = f.y; f.x += f.vx * h; f.y += f.vy * h; }
        for (let k = 0; k < 7; k++) for (const r of rs) solve(r);
        for (const s of socks) { const r = s.rope; if (!r || !r.B || !r.A.fixed) continue; const m = lenOf(r) * 1.012, dx = r.B.x - r.A.x, dy = r.B.y - r.A.y, d = hyp(dx, dy); if (d > m) { r.B.x = r.A.x + dx * m / d; r.B.y = r.A.y + dy * m / d; } }
        const I = 1 / h;
        for (const r of rs) for (const n of r.p) if (!n.fixed && n.kind === undefined && n.w) { n.vx = clamp((n.x - n.px) * I, -2400, 2400); n.vy = clamp((n.y - n.py) * I, -2400, 2400); }
        for (const f of fruits) if (f.held) { f.vx = clamp((f.x - f.px) * I, -1800, 1800); f.vy = clamp((f.y - f.py) * I, -1800, 1800); }
        for (const f of fruits) if (!f.held) freeFruit(f, h);
        pairs();
      }

      /* ================= つるが伸びて、また実る ================= */
      function growRope(s, dt) {
        const r = s.rope, m = r.L.length, cap = r.A.kind !== undefined ? SEG * .4 + r.A.r * .9 : SEG, first = m === 1;
        if (!m) { extend(r, 0, 2, 2); return false; }
        const full = first ? cap : SEG; let e = r.L[m - 1] + 430 * dt; if (e >= full) { r.L[m - 1] = full; if (lenOf(r) >= s.len) return true; extend(r, range(-.6, .6), 1, 1); } else r.L[m - 1] = e; return false;
      }
      function ripen(s, f) { f.ripeT = t; api.sfx.tone({ f: 523, to: 784, dur: .2, type: 'triangle', vol: .06 }); }
      function sockets(dt) {
        let fr = 0; for (const f of fruits) if (!f.held) fr++; const crowd = fr > 9; // 下が混んでいるあいだは、つるだけで待つ
        for (const s of socks) {
          s.t -= dt; const r = s.rope;
          if (s.phase === 'wait' && s.t <= 0) {
            if (s.type === 'child') { const P = socks[s.parent].rope.B; if (!P || P.grow < .95) continue; if (!r) s.rope = mkRope(P, s.parent * 5 + 3); s.phase = 'grow'; }
            else if (s.type === 'pair') { const q = socks[s.mate].rope; if (!(q && q.B)) s.phase = 'grow'; }
            else s.phase = 'grow';
          } else if (s.phase === 'grow') {
            if (growRope(s, dt) && !crowd) { if (s.type === 'pair') s.phase = 'ready'; else { const e = r.p[r.p.length - 1], f = mkFruit(pickKind(s), e.x, e.y + 14, 0); f.vx = e.vx; f.vy = e.vy; attach(r, f); s.phase = 'full'; ripen(s, f); } }
          } else if (s.phase === 'ready' && s.lead && socks[s.mate].phase === 'ready') { s.phase = socks[s.mate].phase = 'join'; s.j = 0; for (const q of [s, socks[s.mate]]) { const e = q.rope.p[q.rope.p.length - 1]; e.w = 0; q.jx = e.x; q.jy = e.y; } }
          else if (s.phase === 'join') {
            const M = socks[s.mate]; if (M.phase !== 'join') { s.phase = 'ready'; r.p[r.p.length - 1].w = 1; continue; }
            if (!s.lead) continue; s.j += dt / .8; const u = smooth(s.j), ty = TOP + Math.sqrt(s.len * s.len - HALF * HALF) - 14;
            for (const q of [s, M]) { const e = q.rope.p[q.rope.p.length - 1], tx = MX + (q.lead ? -7 : 7); e.vx = e.vy = 0; e.x = e.px = lerp(q.jx, tx, u); e.y = e.py = lerp(q.jy, ty, u) - Math.sin(u * PI) * 14; }
            if (s.j >= 1) { const f = mkFruit(pickKind(s), MX, ty + 14, 0); for (const q of [s, M]) { q.rope.p[q.rope.p.length - 1].w = 1; attach(q.rope, f); q.phase = 'full'; } ripen(s, f); leaves(MX, ty, 5, 120); }
          }
        }
        for (const f of fruits) if (f.held) {
          const g0 = f.grow; f.grow = Math.min(1, f.grow + dt / 1.15); if (g0 < 1 && f.grow >= 1) { f.sqv += 4; f.sn = -PI / 2; api.sfx.tone({ f: KIND[f.kind].f * 2, dur: .18, type: 'triangle', vol: .07 }); for (let i = 0; i < 5; i++) part('dust', f.x + range(-30, 30), f.y + range(-30, 30), range(-40, 40), range(-60, 10), range(3, 6), .9, '#fffbd6'); }
          if (f.grow >= 1) f.big = Math.min(1, f.big + dt / 22); sizeFruit(f);
        }
        for (const s of socks) { const r = s.rope; if (!r) continue; if (r.B) r.L[r.L.length - 1] = 8 + r.B.r * .92; if (r.A.kind !== undefined && r.L.length > 1) r.L[0] = SEG * .4 + r.A.r * .9; }
      }

      /* ================= ごほうびの流れ ================= */
      const RISE = [0, .21, .40, .47, .58];
      function payoff(dt) {
        pay.t += dt; const n = pay.n = inPond(), P = pay; let mt = 0, bt = 0, col = 0;
        if (P.ph === 0) {
          const c = Math.min(4, n); mt = RISE[c] + (c ? Math.sin(t * 1.1) * .012 : 0); bt = c < 2 ? 0 : RISE[c - 1] + .08 + Math.sin(t * 1.3 + 1) * .015;
          if (n >= NEED) { P.ph = 1; P.t = 0; api.sfx.tone({ f: 130.8, to: 261.6, dur: .8, vol: .16, attack: .2 }); }
        } else if (P.ph === 1) { // もぐって、ためる
          mt = bt = 0; if (api.rand() < .7) { const x = COL + range(-150, 150); part('bub', x, WL + range(0, 50), 0, -range(20, 50), range(5, 13), .6, '#e8fffb'); if (api.rand() < .4) ripple(x, WL + range(4, 40), 60, .6); }
          if (P.t > .85) {
            P.ph = 2; P.t = 0; spark0++; api.spark(COL, 420); let i = 0; const fs = fruits.filter(f => f.water && !f.eater); for (const f of fs) f.launch = .04 + (i++) * .13;
            for (let k = 0; k < 4; k++) splash(COL + (k - 1.5) * 90, WL + 10, 1.2, true); mama.joy = baby.joy = 1; bud.joy = 1; bud.hv = -420;
            [261.6, 329.6, 392, 523.3, 659.3, 784].forEach((f, k) => { api.sfx.tone({ f, dur: .7, type: 'triangle', vol: .13, delay: k * .1 }); api.sfx.tone({ f: f * 2, dur: .5, vol: .05, delay: k * .1 + .05 }); });
          }
        } else if (P.ph === 2) { // 噴水と虹
          mt = bt = 1; col = P.t < 3.5 ? 1 : 0; mama.joy = baby.joy = 1; bud.joy = 1; if (bud.hop === 0) bud.hv = -300;
          for (const f of fruits) if (f.water && !f.eater) {
            if (!f.launch && f.wt > .3 && P.t < 2.3) f.launch = .05;
            if (f.launch) { f.launch -= dt; if (f.launch <= 0) { f.launch = 0; f.water = false; f.x = COL + range(-40, 40); f.y = f.row - 40; f.vy = -range(1430, 1690); f.vx = (P.next++ % 2 ? 1 : -1) * range(70, 430); f.av = range(-9, 9); f.fly = 1.2; f.hits = 0; f.age = 0; f.toss = false; f.sn = -PI / 2; f.sqv -= 6; splash(f.x, f.row, .6); } }
          }
          for (let k = 0; k < 4 && P.t < 3.5; k++) { const a = range(-1, 1); part('drop', COL + a * 30, 900 - 740 * P.col, a * 420, -range(60, 420), range(2.5, 7), 1.6, k % 3 ? '#d6fbf8' : '#ffffff'); }
          if (api.rand() < .5) ripple(COL + range(-280, 280), range(895, 975), 46, .6);
          if (P.t > 4) { P.ph = 3; P.t = 0; P.next = .1; P.quiet = 0; }
        } else if (P.ph === 3) { // もぐもぐ
          mt = bt = 1; mama.joy = Math.max(mama.joy, .3); const fs = fruits.filter(f => f.water && !f.eater && f.wt > .25); P.next -= dt; P.quiet = fruits.some(f => !f.held) ? 0 : P.quiet + dt;
          mama.open = baby.open = P.quiet ? 0 : .6;
          if (P.next <= 0 && fs.length) { const f = fs[0], E = f.r < 50 && Math.abs(f.x - baby.x) < Math.abs(f.x - mama.x) ? baby : mama; f.eater = E; f.eat = 0; f.ex = f.x; f.ey = f.y; f.arc = 170; P.next = Math.max(.15, .44 - fs.length * .035); ripple(f.x, f.row, 70, .8); api.sfx.tone({ f: 392, to: 659, dur: .2, vol: .12 }); }
          if (P.quiet > .5 || P.t > 7) { P.ph = 4; P.t = 0; mama.open = baby.open = 0; }
        } else { mt = bt = P.t < 1.6 ? 1 : 0; if (P.t < 1.6) mama.joy = baby.joy = 1; if (P.t > 2.6) { P.ph = 0; P.t = 0; } }
        P.cv += ((col - P.col) * 60 - P.cv * 8) * dt; P.col = Math.max(0, P.col + P.cv * dt);
        const bw = P.ph === 2 && P.t > .1 || P.ph === 3 || P.ph === 4 && P.t < 1.8 ? 1 : 0; P.bow = clamp(P.bow + (bw ? dt / 1.1 : -dt / 2.6), 0, 1); P.light = lerp(P.light, bw, dt * 2.2);
        for (const f of fruits) if (f.eater) {
          const E = f.eater; f.eat += dt / .5; const u = Math.min(1, f.eat), ty = WL - 58 * E.s * E.rise - 12; E.open = 1; f.x = lerp(f.ex, E.x, smooth(u)); f.y = lerp(f.ey, ty, u) - Math.sin(u * PI) * f.arc; f.ang += 5 * dt;
          if (f.eat >= 1) { f.gone = true; E.open = 0; E.chew = 1.1; E.joy = 1; api.sfx.tone({ f: E === mama ? 261.6 : 392, to: E === mama ? 196 : 330, dur: .14, type: 'triangle', vol: .16 }); api.sfx.noise({ f: 500, to: 250, dur: .08, kind: 'lowpass', vol: .12 }); for (let i = 0; i < 6; i++) part('dust', E.x + range(-40, 40) * E.s, ty, range(-160, 160), -range(60, 220), range(4, 8), .8, f.kind === 3 ? '#fff6da' : KIND[f.kind].col); }
        }
        fruits = fruits.filter(f => !f.gone);
        for (const [E, tg] of [[mama, mt], [baby, bt]]) {
          const k = tg > .9 ? 46 : 16; E.rv += ((tg - E.rise) * k - E.rv * (tg > .9 ? 7 : 6)) * dt; E.rise = clamp(E.rise + E.rv * dt, 0, 1.18); E.joy = Math.max(0, E.joy - dt * .8); E.ear = Math.max(0, E.ear - dt * 1.4); E.puff = Math.max(0, E.puff - dt * 2);
          E.chew = Math.max(0, E.chew - dt); const w = E.chew > 0 ? .18 * Math.abs(Math.sin(E.chew * 14)) : E.open; E.mouth = lerp(E.mouth, w, Math.min(1, dt * 16));
          E.lookX = lerp(E.lookX, clamp((focus.x - E.x) / 220, -1, 1), dt * 6); E.lookY = lerp(E.lookY, clamp((focus.y - (WL - 170)) / 220, -1, 1), dt * 6); E.tilt = Math.sin(t * (P.ph === 2 ? 6 : 1.4) + E.s * 7) * (P.ph === 2 ? .05 : .012); E.blink = (t + E.s * 5) % 3.6 < .14;
        }
      }

      /* ================= 指 ================= */
      function tapAt(x, y) {
        for (const f of fruits) if (!f.eater && hyp(x - f.x, y - f.y) < f.r + 20) { const d = f.x - x; pokeFruit(f, (Math.abs(d) < 8 ? (api.rand() < .5 ? -1 : 1) : Math.sign(d)) * 210, -40, 1); return; }
        const v = nearRope(x, y, 36); if (v) { // つるをはじく（切れるのは横切ったとき）
          finger.rope = v; const d = Math.sign(v.x - x) || 1; v.r.p.forEach((n, i) => { if (!n.fixed && n.kind === undefined) n.vx += d * 420 * Math.exp(-Math.pow((i - v.i) / 3, 2)); }); leaves(v.x, v.y, 3, 120);
          api.sfx.tone({ f: 293.7, to: 261.6, dur: .3, type: 'triangle', vol: .16 }); return;
        }
        for (const E of [mama, baby]) if (E.rise > .12 && Math.abs(x - E.x) < 125 * E.s && y > WL - 240 * E.s * E.rise - 20 && y < WL + 14) { E.joy = 1; E.ear = 1; E.puff = 1; E.rv -= .8; for (let i = 0; i < 8; i++) part('drop', E.x + (i % 2 ? 40 : -40) * E.s, WL - Math.max(20, 110 * E.s * E.rise), (i % 2 ? 1 : -1) * range(20, 120), -range(200, 420), range(3, 7), .9, '#dffcf8'); api.sfx.tone({ f: 131 / E.s, to: 98 / E.s, dur: .22, type: 'triangle', vol: .2 }); return; }
        for (const m of mush) { const c = Math.cos(m.tilt0), s = Math.sin(m.tilt0), dx = x - m.x, dy = y - m.y, lx = dx * c + dy * s, ly = -dx * s + dy * c; if (Math.abs(lx) < m.hw + 16 && ly > -m.hh - 22 && ly < m.sh + 10) { drum(m, .55, lx); for (const f of fruits) if (!f.held && !f.water && !f.eater && Math.abs(f.x - m.x) < m.hw + 10 && Math.abs(f.y + f.r - m.y + m.hh) < 60) f.vy = -480; return; } }
        const s = leafS(x); if (s > 0 && s < 1 && Math.abs(y - leafY(s)) < 44) { LF.bv += 260 * (s + .2); leaves(x, y, 3, 130); api.sfx.noise({ f: 1400, to: 700, dur: .16, vol: .1 }); return; }
        if (hyp(x - bud.x, y - (bud.y - 60)) < 80) { bud.joy = 1; bud.hv = -330; api.sfx.tone({ f: 784, to: 1047, dur: .14, vol: .13 }); return; }
        if (hyp((x - POND.x) / POND.rx, (y - POND.y) / POND.ry) < 1) { ripple(x, y, 90, .9); ripple(x, y, 50, .7); for (let i = 0; i < 5; i++) part('drop', x, y, range(-90, 90), -range(120, 300), range(3, 6), .7, '#dffcf8'); for (const f of fruits) if (f.water && Math.abs(f.x - x) < 150) f.vx += Math.sign(f.x - x) * 60; api.sfx.tone({ f: 523, to: 988, dur: .12, vol: .13 }); return; }
        leaves(x, y, 4, 150); api.sfx.noise({ f: 2200, to: 1100, dur: .13, vol: .07 }); api.sfx.tone({ f: 392, dur: .12, vol: .05 });
      }

      /* ================= 描く ================= */
      const shafts = [[90, .30, 1.0, 1.05], [330, .27, .75, .8], [560, .33, 1.25, 1.1], [900, .29, .7, .75], [1130, .25, 1.1, .6]];
      function drawShafts(g, k) {
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < shafts.length; i++) { const [x, a, w, b] = shafts[i]; g.save(); g.globalAlpha = clamp((.52 + .30 * Math.sin(t * .37 + i * 1.9)) * k * b, 0, 1); g.translate(x + Math.sin(t * .21 + i) * 16, -90); g.rotate(-a - Math.sin(t * .13 + i) * .02); g.drawImage(shaftS, -110 * w, 0, 220 * w, 1060); g.restore(); }
        g.restore();
      }
      function drawMush(g, m) {
        const y = m.y + m.sq * 22, a = m.tilt0 + m.tl, sx = Math.sin(a) * m.sh, by = y + m.sh * .92; g.drawImage(shadowS, m.x - m.hw * .72, m.gy - 16, m.hw * 1.5, 34);
        g.save(); g.translate(m.x - sx * .8, by); g.scale(1 + m.sq * .1, 1); g.drawImage(m.stemS, -m.hw * .8, 0, m.hw * 1.6, m.gy - by + 4); g.restore();
        g.save(); g.translate(m.x, y); g.rotate(a); g.scale(1 + m.sq * .10, 1 - m.sq * .30); g.drawImage(m.capS, -m.hw - 30, -m.hh - 16, m.hw * 2 + 60, m.hh + m.sh + 50);
        if (m.glow > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = m.glow * .5; g.fillStyle = rad(g, 0, -m.hh * .5, 4, m.hw, 0, 'rgba(255,240,170,.9)', 1, 'rgba(255,220,120,0)'); ell(g, 0, -m.hh * .4, m.hw, m.hh * .9); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
        if (m.ring < .7) { const u = m.ring / .7; g.strokeStyle = `rgba(255,250,215,${(1 - u) * .9})`; g.lineWidth = 7 * (1 - u) + 1; for (const o of [0, .22]) if (u > o) { g.beginPath(); g.ellipse(0, -m.hh * .55, m.hw * (.2 + 1.15 * (u - o)) * (.6 + m.str * .6), m.hh * (.18 + .75 * (u - o)) * (.6 + m.str * .6), 0, 0, TAU); g.stroke(); } }
        g.restore();
      }
      // すべり台の葉: 奥半分と手前半分の間に実が入る
      const prof = s => Math.pow(Math.sin(PI * clamp(s * .82 + .18, 0, 1)), .7) * (1 + .05 * Math.sin(s * 40));
      function drawSlide(g, front) {
        const N = 20, X = i => lerp(LF.x0, LF.x1 - 14, i / N), Y = i => leafY(i / N);
        g.beginPath();
        if (!front) {
          for (let i = 0; i <= N; i++) g.lineTo(X(i) + 8, Y(i) - 44 * prof(i / N) + 3); for (let i = N; i >= 0; i--) g.lineTo(X(i), Y(i) + 10);
          g.fillStyle = lin(g, LF.x1, 0, LF.x0, 0, 0, '#a6e65c', .5, '#74c84a', 1, '#4ea544'); g.fill();
          g.strokeStyle = 'rgba(235,255,190,.55)'; g.lineWidth = 2.5; g.beginPath(); for (let i = 1; i < N; i++) { g.moveTo(X(i), Y(i) + 4); g.lineTo(X(i) - 4, Y(i) - 39 * prof(i / N) + 3); } g.stroke();
          return;
        }
        for (let i = 0; i <= N; i++) g.lineTo(X(i), Y(i) - 5 * prof(i / N)); for (let i = N; i >= 0; i--) g.lineTo(X(i) - 6, Y(i) + 50 * prof(i / N) - 2);
        g.fillStyle = lin(g, 0, LF.y0, 60, LF.y0 + 260, 0, '#8fd852', .5, '#5fb846', 1, '#3c9440'); g.fill();
        g.strokeStyle = 'rgba(22,96,56,.32)'; g.lineWidth = 2.5; g.beginPath(); for (let i = 1; i < N; i++) { g.moveTo(X(i), Y(i) + 2); g.lineTo(X(i) - 14, Y(i) + 41 * prof(i / N)); } g.stroke();
        g.strokeStyle = '#e4ffa6'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(1420, 600); for (let i = 0; i <= N; i++) g.lineTo(X(i), Y(i) - 4 * prof(i / N)); g.stroke();
      }
      const smoothPath = (g, p) => { g.beginPath(); g.moveTo(p[0].x, p[0].y); for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2); g.lineTo(p[p.length - 1].x, p[p.length - 1].y); };
      function drawRope(g, r) {
        const o = r.p, n0 = o.length; if (n0 < 2) return; const free = !r.A && !r.B, al = free ? 1 - smooth((r.t - .55) / .6) : 1; if (al <= 0) return;
        const p = o.map((n, i) => { if (!i || i === n0 - 1 || n.kind !== undefined) return n; const a = o[i - 1], b = o[i + 1], d = hyp(b.x - a.x, b.y - a.y) || 1, w = 3.4 * Math.sin(i * 1.15 + r.seed); return { x: n.x - (b.y - a.y) / d * w, y: n.y + (b.x - a.x) / d * w, vx: n.vx }; });
        g.save(); g.globalAlpha = al; g.lineCap = g.lineJoin = 'round';
        smoothPath(g, p); g.strokeStyle = '#25641f'; g.lineWidth = 18; g.stroke(); g.strokeStyle = '#74c433'; g.lineWidth = 13; g.stroke();
        g.save(); g.translate(-2.9, -.8); smoothPath(g, p); g.strokeStyle = '#dcf98a'; g.lineWidth = 3.8; g.stroke(); g.restore();
        for (let i = 1; i < n0; i++) {
          const n = p[i]; if (n.kind !== undefined) continue; const q = p[i - 1], a = Math.atan2(n.y - q.y, n.x - q.x), k = i + r.seed;
          if (k % 3 === 1) { // 節と葉
            const d = k % 2 ? 1 : -1, s = 42 + (k * 7 % 5) * 4; g.save(); g.translate(n.x, n.y); g.rotate(a); g.fillStyle = '#4b9a2a'; ell(g, 0, 0, 4.4, 9.6); g.fillStyle = '#c4ef6c'; ell(g, -1.6, d * -2, 2, 6); g.rotate(d * (.95 + .13 * Math.sin(t * 2.1 + k * 1.7)) - clamp(n.vx || 0, -400, 400) * .0009); g.drawImage(vineLeaf[k % 2], 3, -s * .31, s, s * .62); g.restore();
          } else if (k % 6 === 2) { const d = k % 4 ? 1 : -1, w = Math.sin(t * 1.7 + k) * 2; g.save(); g.translate(n.x, n.y); g.scale(d, 1); g.strokeStyle = '#a4e052'; g.lineWidth = 3; g.beginPath(); g.moveTo(5, 0); g.bezierCurveTo(24, -2, 30 + w, 16, 20 + w, 20); g.bezierCurveTo(11 + w, 22, 12 + w, 10, 19 + w, 12); g.stroke(); g.restore(); }
        }
        const e = p[n0 - 1]; if (e.kind === undefined) { g.fillStyle = '#e6ffb0'; ell(g, e.x, e.y, 7, 7); if (r.A) { const q = p[n0 - 2], a = Math.atan2(e.y - q.y, e.x - q.x); for (const d of [-.5, .5]) { g.save(); g.translate(e.x, e.y); g.rotate(a + d); g.drawImage(vineLeaf[0], 0, -8, 26, 16); g.restore(); } } }
        if (!r.A) { g.fillStyle = '#e6ffb0'; ell(g, p[0].x, p[0].y, 7, 7); }
        g.restore();
      }
      function fruitAt(g, f, k) {
        const s = f.r / 60 * k; g.save(); g.translate(f.x, f.y); if (Math.abs(f.sq) > .004) { const q = clamp(f.sq, -.3, .42); g.rotate(f.sn); g.scale(1 - q, 1 + q * .62); g.rotate(-f.sn); } g.scale(s, s);
        g.save(); g.rotate(f.ang); g.drawImage(fruitS[f.kind], -100, -100, 200, 200); g.restore(); g.drawImage(shadeS, -100, -100, 200, 200); g.restore();
      }
      function drawFloat(g, f) { // 水につかった所は水の色ごしに
        const y = f.row + Math.sin(t * 1.9 + f.ph) * 1.5, w = f.r + 40;
        if (f.y - f.r < y) { g.save(); g.beginPath(); g.rect(f.x - w * 1.5, f.y - w * 2, w * 3, y - f.y + w * 2); g.ellipse(f.x, y, f.r * 1.02, 8, 0, 0, TAU); g.clip(); fruitAt(g, f, 1); g.restore(); }
        g.save(); g.beginPath(); g.rect(f.x - w, y, w * 2, 90); g.clip(); g.globalAlpha = .26; fruitAt(g, f, 1); g.restore();
        const dep = clamp((y - f.y) / f.r, -1, 1), rx = Math.sqrt(Math.max(.12, 1 - dep * dep)) * f.r; g.strokeStyle = 'rgba(232,255,250,.85)'; g.lineWidth = 3; g.beginPath(); g.ellipse(f.x, y, rx + 5, 9, 0, -.15, PI + .15); g.stroke();
        g.strokeStyle = 'rgba(232,255,250,.35)'; g.beginPath(); g.ellipse(f.x, y + 2, rx + 17 + Math.sin(t * 2 + f.ph) * 4, 14, 0, .2, PI - .2); g.stroke();
      }
      function shadowOf(g, f) {
        let y = groundY(f.x); const s = leafS(f.x); if (s > 0 && s < 1 && leafY(s) > f.y) y = Math.min(y, leafY(s));
        for (const m of mush) { const lx = f.x - m.x; if (Math.abs(lx) < m.hw) { const c = m.y + lx * Math.tan(m.tilt0) - (Math.sqrt(m.R * m.R - lx * lx) - m.R + m.hh); if (c > f.y) y = Math.min(y, c + 4); } }
        if (y > 1100) y = 935; const d = clamp((y - f.y) / 420, 0, 1); if (y < f.y) return; g.globalAlpha = (1 - d) * .95; const w = f.r * (1.5 + d); g.drawImage(shadowS, f.x - w * .5 - f.r * .4 + 6, y - 11, w + f.r * .8, 24); g.globalAlpha = 1;
      }
      function drawJet(g) {
        const c = pay.col; if (c < .02) return; const top = 900 - 740 * c, N = 14, mid = lerp(top, 900, .42), w = u => (lerp(70, 42, Math.min(1, u * 1.2)) + Math.sin(t * 17 - u * 10) * 5 + Math.sin(t * 23 - u * 23) * 3) * Math.min(1, c * 2), sw = k => 1 + .05 * Math.sin(t * 5 + k * 1.7);
        g.save(); g.lineCap = 'round';
        g.fillStyle = rad(g, COL, top, 10, 280, 0, 'rgba(240,255,255,.55)', 1, 'rgba(220,255,250,0)'); g.fillRect(COL - 290, top - 280, 580, 560);
        for (const [R, al] of [[290, .30], [190, .34]]) for (const d of [-1, 1]) { // かさのように広がる水のまく
          const x = v => COL + d * v * sw(R + d) * (.55 + .45 * c); g.fillStyle = lin(g, 0, top - 60, 0, 905, 0, `rgba(255,255,255,${al * 2})`, .35, `rgba(208,248,250,${al})`, 1, `rgba(190,244,246,${al * .35})`);
          g.beginPath(); g.moveTo(COL, top + 6); g.bezierCurveTo(x(R * .3), top - 66, x(R * .86), top - 26, x(R * .96), mid); g.quadraticCurveTo(x(R * 1.04), lerp(top, 900, .75), x(R * 1.1), 906); g.lineTo(x(R * .74), 906); g.quadraticCurveTo(x(R * .72), mid, x(R * .5), lerp(top, 900, .2)); g.quadraticCurveTo(x(R * .3), top + 34, COL, top + 70); g.fill();
        }
        for (let k = 1; k <= 6; k++) for (const d of [-1, 1]) { // まくの上を流れる光
          const lx = d * (40 + k * 45) * sw(k + d) * (.55 + .45 * c); g.strokeStyle = `rgba(255,255,255,${.62 - k * .06})`; g.lineWidth = 8 - k * .7; g.setLineDash([90 + k * 17, 70 + k * 22]); g.lineDashOffset = -t * (820 + k * 50) + k * 73 + d * 31;
          g.beginPath(); g.moveTo(COL + d * 12, top + 26); g.bezierCurveTo(COL + lx * .32, top - 60 + k * 5, COL + lx * .9, top - 26 + k * 6, COL + lx, mid); g.quadraticCurveTo(COL + lx * 1.08, lerp(top, 900, .75), COL + lx * 1.14, 900 + k * 3); g.stroke();
        }
        g.setLineDash([]);
        for (const [q, col] of [[1, lin(g, COL - 72, 0, COL + 72, 0, 0, 'rgba(224,254,254,.8)', .4, 'rgba(255,255,255,.96)', 1, 'rgba(112,206,224,.85)')], [.46, 'rgba(255,255,255,.8)']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(COL - w(i / N) * q, lerp(915, top, i / N)); for (let i = N; i >= 0; i--) g.lineTo(COL + w(i / N + .1) * q, lerp(915, top, i / N)); g.fill(); }
        g.strokeStyle = 'rgba(120,212,228,.5)'; g.lineWidth = 6; g.setLineDash([120, 90]); for (const d of [-.62, .12, .58]) { g.lineDashOffset = t * 1600 + d * 200; g.beginPath(); g.moveTo(COL + d * 66, 900); g.bezierCurveTo(COL + d * 40 + Math.sin(t * 9 + d) * 7, 650, COL + d * 50 - Math.sin(t * 7 + d) * 7, 400, COL + d * 42, top + 20); g.stroke(); } g.setLineDash([]);
        for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + t * .7, r = (32 + 11 * Math.sin(t * 11 + i * 2.4)) * Math.min(1, c * 1.5); g.fillStyle = i % 3 ? 'rgba(255,255,255,.88)' : 'rgba(206,248,252,.9)'; ell(g, COL + Math.cos(a) * 58, top + 4 + Math.sin(a) * 25, r, r * .85); }
        for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1; g.fillStyle = i % 2 ? 'rgba(255,255,255,.9)' : 'rgba(214,250,252,.85)'; ell(g, COL + u * 126, 912 + (1 - u * u) * 12, 30 + 8 * Math.sin(t * 13 + i * 2), 16 + 5 * Math.sin(t * 10 + i)); }
        g.restore();
      }
      function drawFly(g, b, i) {
        const f = Math.abs(Math.sin(t * (b.fl ? 11 : 2.2) + i)), d = b.tx < b.x ? -1 : 1; g.save(); g.translate(b.x, b.y); g.rotate(d * .25); g.scale(1.25, 1.25);
        for (const s of [-1, 1]) { g.save(); g.scale(s * (.25 + .75 * f), 1); g.fillStyle = b.c[0]; ell(g, 13, -8, 14, 11, -.5); g.fillStyle = b.c[1]; ell(g, 10, 8, 10, 8, .5); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, 16, -10, 4, 3, 0); g.restore(); }
        g.fillStyle = '#5b3b2e'; ell(g, 0, 0, 2.6, 11); g.restore();
      }

      return {
        update(dt) {
          t += dt; slow = Math.max(0, slow - dt); const h = dt * (slow > 0 ? .3 : 1) / SUB; for (let i = 0; i < SUB; i++) phys(h);
          sockets(dt); payoff(dt);
          // ゆれ: 振れ幅を保つように、そっと押し続ける
          socks.forEach((s, i) => {
            const r = s.rope; if (!r) return; r.cool = Math.max(0, r.cool - dt); if (!r.B) { for (const n of r.p) if (!n.fixed && n.kind === undefined) n.vx += Math.sin(t * 1.7 + i * 1.3 + n.y * .01) * 70 * dt; return; }
            const f = r.B, lone = s.type !== 'pair' || !(socks[s.mate].rope && socks[s.mate].rope.B); if (s.type === 'pair' && !lone) { f.vx += Math.sin(t * 1.35) * 90 * dt; return; }
            const w2 = G / (lenOf(r) + 1), dx = f.x - r.A.x, E = f.vx * f.vx + w2 * dx * dx, A = [66, 34, 24, 90, 90, 58, 50][i], E0 = w2 * A * A; f.vx += f.vx * clamp(1 - E / E0, -.8, 1) * .9 * dt + Math.sin(t * .9 + i * 2.1) * 26 * dt;
          });
          for (const r of loose) { r.cool = Math.max(0, r.cool - dt); if (!r.A && !r.B) r.t += dt; else { r.t += dt * .3; if (r.A && r.B && hyp(r.A.x - r.B.x, r.A.y - r.B.y) > lenOf(r) * 1.25) { r.p.pop(); r.L.pop(); r.B = null; } } }
          loose = loose.filter(r => (r.A || r.B || r.t < 1.15) && r.p.length > 1); if (loose.length > 14) loose.shift();
          for (const f of fruits) {
            f.cool = Math.max(0, f.cool - dt); f.slide = Math.max(0, f.slide - dt); f.sqv += (-820 * f.sq - 15 * f.sqv) * dt; f.sq += f.sqv * dt;
            if (f.held) { let ax = 0, ay = 0; for (const s of socks) if (s.rope && s.rope.B === f) { const n = s.rope.p[s.rope.p.length - 2], d = hyp(n.x - f.x, n.y - f.y) || 1; ax += (n.x - f.x) / d; ay += (n.y - f.y) / d; } const w = Math.atan2(ax, -ay); f.av += (Math.sin(w - f.ang) * 150 - f.av * 13) * dt; f.ang += f.av * dt; }
          }
          for (const m of mush) { m.sqv += (-300 * m.sq - 9 * m.sqv) * dt; m.sq = clamp(m.sq + m.sqv * dt, -.6, .9); m.tv += (-170 * m.tl - 8 * m.tv) * dt; m.tl = clamp(m.tl + m.tv * dt, -.2, .2); m.ring += dt; m.glow = Math.max(0, m.glow - dt * 2.4); }
          LF.bv += (-130 * LF.b - 7 * LF.bv + Math.sin(t * 1.2) * 60) * dt; LF.b = clamp(LF.b + LF.bv * dt, -40, 64);
          for (const q of parts) {
            q.t += dt; q.a += q.va * dt;
            if (q.k === 'leaf') { q.vy += 420 * dt; q.vx *= 1 - 2 * dt; q.vy *= 1 - 3 * dt; q.x += Math.sin(q.t * 6 + q.ph) * 40 * dt; } else if (q.k === 'dust') { q.vx *= 1 - 3 * dt; q.vy = q.vy * (1 - 2.4 * dt) - 12 * dt; } else if (q.k === 'bub') q.vy -= 40 * dt; else q.vy += 1050 * dt;
            q.x += q.vx * dt; q.y += q.vy * dt;
          }
          parts = parts.filter(q => q.t < q.life && q.y < 1090);
          for (const q of rip) { q.t += dt; q.r = lerp(8, q.m, 1 - Math.pow(1 - Math.min(1, q.t / 1.1), 2)); } rip = rip.filter(q => q.t < 1.1);
          for (const q of trail) q.t += dt; trail = trail.filter(q => q.t < .24); for (const q of flash) q.t += dt; flash = flash.filter(q => q.t < .3); for (const q of rings) q.t += dt; rings = rings.filter(q => q.t < .4);
          // 小さな出来事
          if ((drip -= dt) <= 0) { drip = range(1.4, 3.2); const x = range(430, 960), y = range(890, 970); ripple(x, y, range(36, 64), .5); if (api.rand() < .5) part('leaf', range(200, 1200), 60, range(-20, 20), 20, range(10, 14), 4, api.pick(LEAFC)); if (pay.ph === 0 && !pay.n) for (let i = 0; i < 3; i++) part('bub', mama.x + range(-26, 26), WL + 8, 0, -22, range(4, 8), .7, '#e8fffb'); }
          if ((chirp -= dt) <= 0) { chirp = range(5, 10); const f = api.pick([1046.5, 1174.7, 1318.5]); for (let i = 0; i < 3; i++) api.sfx.tone({ f, to: f * 1.19, dur: .09, vol: .022, delay: i * .14 }); }
          flies.forEach((b, i) => { b.w -= dt; const dx = b.tx - b.x, dy = b.ty - b.y, d = hyp(dx, dy); if (d > 6) { b.fl = 1; const v = Math.min(120, d * 1.6 + 20); b.x += dx / d * v * dt + Math.sin(t * 5 + i) * 26 * dt; b.y += dy / d * v * dt + Math.cos(t * 6.3 + i * 2) * 44 * dt; } else b.fl = 0; if (b.w <= 0) { b.w = range(4, 8); const m = api.pick(mush); if (api.rand() < .45) { b.tx = m.x; b.ty = m.y - m.hh - 8; } else { b.tx = range(180, 1180); b.ty = range(230, 760); } } if (finger.on && hyp(b.x - finger.x, b.y - finger.y) < 110) { b.w = 2; b.tx = clamp(b.x + (b.x - finger.x) * 3, 160, 1200); b.ty = clamp(b.y + (b.y - finger.y) * 3 - 80, 200, 760); } });
          // 見ている先
          let fx = focus.x, fy = focus.y; if (finger.on) { fx = finger.x; fy = finger.y; } else { const a = fruits.filter(f => !f.held && !f.water && !f.eater); if (a.length) { fx = a[a.length - 1].x; fy = a[a.length - 1].y; } else { fx = 690 + Math.sin(t * .35) * 420; fy = 560 + Math.sin(t * .22) * 260; } } focus.x = lerp(focus.x, fx, dt * 7); focus.y = lerp(focus.y, fy, dt * 7);
          bud.lx = clamp((focus.x - bud.x) / 320, -1, 1); bud.ly = clamp((focus.y - bud.y + 80) / 320, -1, 1); bud.joy = Math.max(0, bud.joy - dt * .7); bud.hv += 1500 * dt; bud.hop = Math.min(0, bud.hop + bud.hv * dt); if (bud.hop === 0) bud.hv = Math.min(0, bud.hv);
          const sv = fruits.reduce((a, f) => f.slide > 0 ? Math.max(a, clamp(Math.abs(f.vx) / 700, 0, 1)) : a, 0) * .07, jv = pay.ph === 2 ? pay.col * .09 : 0; if (Math.abs(sv - slideV) > .004) { slideV = sv; slideSnd.set({ vol: sv, f: 700 + sv * 9000 }); } if (Math.abs(jv - jetV) > .004) { jetV = jv; jetSnd.set({ vol: jv }); }
        },
        draw(g) {
          g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h); drawShafts(g, 1);
          if (pay.light > .01) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, 690, 420, 30, 760, 0, `rgba(255,248,190,${.42 * pay.light})`, 1, 'rgba(180,240,190,0)'); g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.restore(); }
          if (pay.bow > .01) {
            const out = pay.ph === 0 || pay.ph === 4 && pay.t > 1.8, u = out ? 9 : smooth(pay.bow) * 1.25, A = out ? pay.bow * .95 : .95;
            const seg = (a, b, al) => { if (b <= a || al <= 0) return; g.save(); g.globalAlpha = al; g.beginPath(); g.moveTo(690, 900); g.arc(690, 900, 780, PI + PI * a, PI + PI * b); g.closePath(); g.clip(); g.drawImage(bow, 10, 210, 1360, 690); g.restore(); };
            if (u >= 1.25) seg(0, 1, A); else { seg(0, clamp(u - .24, 0, 1), A); for (let i = 0; i < 8; i++) seg(clamp(u - .24 + i * .03, 0, 1), clamp(u - .21 + i * .03, 0, 1), A * (1 - (i + .5) / 8)); }
          }
          for (let i = 0; i < 2; i++) drawFly(g, flies[i], i);
          for (const m of mush) if (!m.front) drawMush(g, m);
          // 水面
          g.save(); g.beginPath(); g.ellipse(POND.x, POND.y, POND.rx - 4, POND.ry - 3, 0, 0, TAU); g.clip(); g.lineCap = 'round';
          for (let i = 0; i < 20; i++) { const x = 360 + (i * 137.5 + t * (6 + i % 4 * 3)) % 650, y = 866 + (i * 41) % 130, a = .5 + .5 * Math.sin(t * 1.6 + i * 2.2); g.strokeStyle = `rgba(214,255,244,${.10 + .30 * a})`; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x - 16 - 14 * a, y); g.quadraticCurveTo(x, y - 4, x + 16 + 14 * a, y); g.stroke(); }
          for (const q of rip) { const a = (1 - q.t / 1.1) * q.a; g.strokeStyle = `rgba(236,255,250,${a})`; g.lineWidth = 4 * (1 - q.t / 1.4); g.beginPath(); g.ellipse(q.x, q.y, q.r, q.r * .27, 0, 0, TAU); g.stroke(); }
          for (const m of mush) if (!m.front) { g.globalAlpha = .16; g.fillStyle = m.c[1]; ell(g, m.x, 878, m.hw * .8, 15); g.globalAlpha = 1; }
          g.restore();
          // はすの葉
          for (const [x, y, s, fl] of [[960, 948, 1, 1], [512, 984, .8, 0], [896, 984, .7, 0]]) { const b = Math.sin(t * 1.4 + x) * 2.5; g.save(); g.translate(x + Math.sin(t * .5 + y) * 5, y + b); g.scale(s, s); g.fillStyle = 'rgba(4,56,66,.35)'; ell(g, 4, 7, 48, 16); g.fillStyle = lin(g, -44, -10, 44, 12, 0, '#a5e06a', 1, '#3f9f56'); g.beginPath(); g.moveTo(4, 2); g.ellipse(0, 0, 47, 16, 0, .55, TAU + .2); g.closePath(); g.fill(); g.strokeStyle = 'rgba(230,255,190,.5)'; g.lineWidth = 1.8; g.beginPath(); for (const a of [2, 2.8, 3.7, 4.5, 5.4]) { g.moveTo(0, 0); g.lineTo(Math.cos(a) * 38, Math.sin(a) * 12.5); } g.stroke(); if (fl) { for (const a of [-1.1, 1.1, -.55, .55, 0]) { g.save(); g.translate(-6, -4); g.rotate(a); g.fillStyle = Math.abs(a) > 1 ? '#ff9fc0' : Math.abs(a) > .1 ? '#ffc0d6' : '#ffe0ea'; ell(g, 0, -15, 8, 17); g.restore(); } } g.restore(); }
          drawJet(g);
          hippo(g, baby.x, WL, baby.s, baby, t, BABY); hippo(g, mama.x, WL, mama.s, mama, t, MAMA);
          for (const m of mush) if (m.front) drawMush(g, m);
          // 実: 葉の下をころがるもの → 奥の葉 → ころん → つる → のこり
          const under = [], over = [], wet = []; for (const f of fruits) if (!f.held && !f.eater) { if (f.water) wet.push(f); else { const s = leafS(f.x); (s > 0 && s < 1 && f.y > leafY(s) + 4 ? under : over).push(f); } }
          for (const f of under) { shadowOf(g, f); fruitAt(g, f, 1); }
          drawSlide(g, false); for (const f of over) shadowOf(g, f); const onLeaf = over.filter(f => f.slide > 0); for (const f of onLeaf) fruitAt(g, f, 1); drawSlide(g, true);
          g.drawImage(shadowS, bud.x - 62, bud.y - 16, 124, 32); api.buddy(g, { x: bud.x, y: bud.y + bud.hop, s: 1.1, lookX: bud.lx, lookY: bud.ly, joy: bud.joy, blink: (t + 1.3) % 3.9 < .13, tilt: Math.sin(t * 1.3) * .025 });
          for (const r of loose) drawRope(g, r); for (const s of socks) if (s.rope && s.rope.A.fixed) drawRope(g, s.rope); if (socks[2].rope) drawRope(g, socks[2].rope);
          g.drawImage(topL, BLEED.x, BLEED.y, BLEED.w, 250);
          for (const f of fruits) if (f.held) fruitAt(g, f, 1);
          wet.sort((a, b) => a.row - b.row); for (const f of wet) drawFloat(g, f);
          for (const f of over) if (!(f.slide > 0)) fruitAt(g, f, 1);
          for (const f of fruits) if (f.eater) fruitAt(g, f, 1 - .45 * smooth((f.eat - .5) * 2));
          for (const q of parts) {
            const a = clamp((q.life - q.t) / (q.life * .4), 0, 1);
            if (q.k === 'leaf') { g.save(); g.globalAlpha = a; g.translate(q.x, q.y); g.rotate(q.a); g.scale(1, .35 + .65 * Math.abs(Math.sin(q.t * 4 + q.ph))); g.fillStyle = q.c; g.beginPath(); g.moveTo(-q.s, 0); g.quadraticCurveTo(0, -q.s * .8, q.s, 0); g.quadraticCurveTo(0, q.s * .8, -q.s, 0); g.fill(); g.restore(); }
            else if (q.k === 'drop') { g.globalAlpha = a * .92; g.fillStyle = q.c; const v = Math.min(1.9, 1 + Math.abs(q.vy) / 700); g.beginPath(); g.ellipse(q.x, q.y, q.s * .8, q.s * v * .8, clamp(-q.vx / 700, -.8, .8), 0, TAU); g.fill(); }
            else if (q.k === 'bub') { g.globalAlpha = a; g.strokeStyle = q.c; g.lineWidth = 2.6; g.beginPath(); g.arc(q.x, q.y, q.s * (.5 + q.t / q.life * .6), 0, TAU); g.stroke(); }
            else { g.globalAlpha = a * .9; g.fillStyle = q.c; g.beginPath(); g.arc(q.x, q.y, q.s * (q.k === 'dust' ? .5 + .5 * a : a), 0, TAU); g.fill(); }
          }
          g.globalAlpha = 1;
          g.drawImage(lowL, BLEED.x, BLEED.y + BLEED.h - 190, BLEED.w, 190);
          drawShafts(g, .35);
          // 切ったひらめき
          for (const q of flash) { const u = q.t / .3; g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.globalAlpha = 1 - u; g.fillStyle = '#ffffff'; const L = 150 * q.k * (.5 + u), w = 13 * (1 - u); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -w, L, 0); g.quadraticCurveTo(0, w, -L, 0); g.fill(); g.fillStyle = 'rgba(240,255,170,.5)'; ell(g, 0, 0, 40 * (1 - u) + 12, 34 * (1 - u) + 8); g.restore(); }
          if (trail.length > 1) { const n = trail.length; for (const [k, c] of [[1, 'rgba(196,255,130,.55)'], [.5, 'rgba(255,255,255,.95)']]) { g.fillStyle = c; g.beginPath(); const S2 = i => { const a = trail[Math.max(0, i - 1)], b = trail[Math.min(n - 1, i + 1)], d = hyp(b.x - a.x, b.y - a.y) || 1, w = 13 * k * (1 - trail[i].t / .24) * Math.min(1, i / 2 + .1, (n - 1 - i) / 2.5 + .3); return [-(b.y - a.y) / d * w, (b.x - a.x) / d * w]; }; for (let i = 0; i < n; i++) { const o = S2(i); g.lineTo(trail[i].x + o[0], trail[i].y + o[1]); } for (let i = n - 1; i >= 0; i--) { const o = S2(i); g.lineTo(trail[i].x - o[0], trail[i].y - o[1]); } g.fill(); } }
          for (const q of rings) { const u = q.t / .4; g.strokeStyle = `rgba(240,255,190,${.85 * (1 - u)})`; g.lineWidth = 6 * (1 - u) + 1; g.beginPath(); g.arc(q.x, q.y, 16 + 42 * (1 - (1 - u) * (1 - u)), 0, TAU); g.stroke(); }
        },
        down(p) {
          Object.assign(finger, { on: true, x: p.x, y: p.y, sx: p.x, sy: p.y, rope: null, cut: false, wet: 0, wsh: 0 }); trail = [{ x: p.x, y: p.y, t: 0 }]; rings.push({ x: p.x, y: p.y, t: 0 }); if (rings.length > 8) rings.shift(); tapAt(p.x, p.y);
        },
        move(p) {
          const dx = p.x - p.px, dy = p.y - p.py, d = hyp(dx, dy); finger.x = p.x; finger.y = p.y; if (d < .5) return;
          const N = Math.min(6, Math.ceil(d / 40)); for (let i = 1; i <= N; i++) trail.push({ x: p.px + dx * i / N, y: p.py + dy * i / N, t: 0 }); while (trail.length > 26) trail.shift();
          if (!finger.wsh && hyp(p.x - p.sx, p.y - p.sy) > 60) { finger.wsh = 1; api.sfx.noise({ f: 1300, to: 3200, dur: .12, vol: .06 }); }
          const spd = Math.max(d * 30, hyp(p.vx, p.vy)), ux = dx / d, uy = dy / d, vx = ux * spd, vy = uy * spd;
          // つるを横切ったか（少し長めに見る）
          const ax = p.px - ux * 10, ay = p.py - uy * 10, bx = p.x + ux * 10, by = p.y + uy * 10;
          for (const r of allRopes()) {
            if (r.cool > 0) continue;
            for (let i = 0; i < r.L.length; i++) {
              const a = r.p[i], b = r.p[i + 1], u = cross(ax, ay, bx, by, a.x, a.y, b.x, b.y); if (u < 0) continue; const x = lerp(ax, bx, u), y = lerp(ay, by, u);
              if (a.kind !== undefined && hyp(x - a.x, y - a.y) < a.r * .96 || b.kind !== undefined && hyp(x - b.x, y - b.y) < b.r * .96) continue;
              if (cut(r, i, x, y, vx, vy)) { finger.cut = true; if (finger.rope && finger.rope.r === r) finger.rope = null; } break;
            }
          }
          // つるの上から指を置いて、そのまま払ったとき
          if (finger.rope && !finger.cut && hyp(p.x - p.sx, p.y - p.sy) > 44) { const v = nearRope(finger.rope.x, finger.rope.y, 90); if (v && v.r === finger.rope.r && v.r.cool <= 0 && cut(v.r, v.i, v.x, v.y, vx, vy)) finger.cut = true; finger.rope = null; }
          // 実は切れない。押されてゆれる
          for (const f of fruits) if (!f.eater && f.cool <= 0) { const ex = p.x - p.px, ey = p.y - p.py, u = clamp(((f.x - p.px) * ex + (f.y - p.py) * ey) / (d * d), 0, 1); if (hyp(f.x - p.px - ex * u, f.y - p.py - ey * u) < f.r * .9) pokeFruit(f, clamp(vx * .22, -420, 420), clamp(vy * .12, -200, 200), .8); }
          if (hyp((p.x - POND.x) / POND.rx, (p.y - POND.y) / POND.ry) < 1) { finger.wet += d; if (finger.wet > 70) { finger.wet = 0; ripple(p.x, p.y, 60, .8); part('drop', p.x, p.y, vx * .1, -range(100, 220), 5, .6, '#dffcf8'); } }
        },
        up() { finger.on = false; finger.rope = null; },
        hint() {
          let b = null; for (const s of socks) { const r = s.rope; if (!r || !r.B || r.B.grow < .7 || r.L.length < 4) continue; const c = r.B.ripeT + (s.type === 'pair' && !s.lead ? .01 : 0); if (!b || c < b.c) b = { c, r }; }
          if (!b) for (const s of socks) if (s.rope && s.rope.L.length > 3 && s.phase !== 'join') { b = { r: s.rope }; break; }
          if (!b) return null;
          const p = b.r.p, n = p[Math.round((p.length - 1) * .5)], x = n.x + clamp(n.vx * .15, -16, 16), y = Math.max(170, n.y); return { path: [[x - 92, y - 26], [x + 92, y + 26]], ms: 400 };
        },
        state() {
          const R = v => Math.round(v * 10) / 10; return { t: R(t), pond: pay.n, phase: pay.ph, cuts, drums: drumN, party: spark0, rise: R(mama.rise * 10), col: R(pay.col * 10), bow: R(pay.bow * 10), hang: socks.map(s => s.rope && s.rope.B ? [R(s.rope.B.x), R(s.rope.B.y)] : [s.phase, s.rope ? R(lenOf(s.rope)) : 0]), free: fruits.filter(f => !f.held).map(f => [f.kind, R(f.x), R(f.y), f.water ? 1 : 0]), loose: loose.length };
        },
        dispose() { slideSnd.stop(); jetSnd.stop(); },
      };
    },

    thumb(g, t) {
      const T = 3.2, k = t % T, cutT = 1.25;
      g.fillStyle = lin(g, 0, 0, 0, 210, 0, '#0f5247', .6, '#2f8f68', 1, '#17604c'); g.fillRect(0, 0, 300, 210);
      g.fillStyle = rad(g, 90, 50, 5, 190, 0, 'rgba(225,250,150,.6)', 1, 'rgba(160,230,150,0)'); g.fillRect(0, 0, 300, 210);
      g.fillStyle = '#3f9a4d'; ell(g, 60, 214, 200, 32); g.fillStyle = '#2aa0aa'; ell(g, 236, 196, 78, 18); g.fillStyle = 'rgba(220,255,245,.5)'; ell(g, 222 + Math.sin(t * 2) * 6, 192, 26, 3);
      // 実の動き
      const hx = 104, a = Math.sin(t * 2.6) * .16, A0 = Math.sin((t - k + cutT) * 2.6) * .16; let x, y, sq = 0, m = 0, held = k < cutT, hid = false;
      const x0 = hx + Math.sin(A0) * 86, y0 = 16 + Math.cos(A0) * 86, tf = .42, x1 = 112, y1 = 124;
      if (held) { x = hx + Math.sin(a) * 86; y = 16 + Math.cos(a) * 86; }
      else { const q = k - cutT; if (q < tf) { const u = q / tf; x = mix(x0, x1, u); y = mix(y0, y1, u * u); } else { const u = (q - tf) / .95; m = Math.max(0, 1 - (q - tf) * 2.6) * Math.cos((q - tf) * 20); sq = Math.max(0, .3 - (q - tf) * 2.4); if (u < 1) { x = mix(x1, 236, u); y = y1 - Math.sin(u * PI) * 74 + u * u * 66; } else { x = 236; y = 190; hid = u > 1.02; const s = (u - 1) / .8; if (s < 1) { g.fillStyle = '#e4fffb'; for (let i = -3; i <= 3; i++) ell(g, 236 + i * 15 * (.4 + s), 188 - Math.sin(Math.min(1, s) * PI) * (52 - Math.abs(i) * 9), 5 * (1 - s) + 1, 7 * (1 - s) + 1); } } } }
      // きのこの太鼓
      const my = 172 + m * 7; g.fillStyle = '#f6e4bd'; g.fillRect(96, my + 12, 32, 40);
      g.fillStyle = '#f0ad3e'; g.beginPath(); g.moveTo(68, my); g.lineTo(156, my); g.lineTo(134, my + 28); g.lineTo(90, my + 28); g.fill(); g.strokeStyle = '#fff3d4'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(72 + i * 11.4, i % 2 ? my + 24 : my + 6); g.stroke();
      g.fillStyle = lin(g, 60, my - 30, 160, my + 10, 0, '#ff8a5c', .5, '#e8433f', 1, '#a81f3a'); g.beginPath(); g.moveTo(50, my + 4); g.bezierCurveTo(60, my - 34 + m * 6, 164, my - 34 + m * 6, 174, my + 4); g.quadraticCurveTo(112, my + 16, 50, my + 4); g.fill();
      g.fillStyle = '#fff6df'; ell(g, 86, my - 9, 9, 5, -.3); ell(g, 114, my - 14, 11, 6); ell(g, 142, my - 7, 8, 5, .3);
      // つる
      const vine = (x1, x2, y2) => { g.lineCap = 'round'; for (const [c, w] of [['#2a6a22', 11], ['#8bd63f', 7]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x1, 8); g.quadraticCurveTo(x1 + (x2 - x1) * .35, (8 + y2) / 2, x2, y2); g.stroke(); } };
      if (held) { vine(hx, x, y - 18); g.fillStyle = '#b4ee58'; ell(g, mix(hx, x, .5) + 10, 46, 13, 5, .5); } else vine(hx, hx + Math.sin(k * 9) * 6 * Math.max(0, 2 - k), 40 - 12 * Math.max(0, 1 - (k - cutT)));
      const x3 = 236 + Math.sin(t * 1.9) * 7; vine(236, x3, 52); g.fillStyle = lin(g, 0, 46, 0, 90, 0, '#ff7fb2', 1, '#e43a80'); ell(g, x3, 68, 21, 21); g.fillStyle = 'rgba(255,255,255,.65)'; ell(g, x3 - 7, 60, 6, 4, -.6); g.fillStyle = '#a6e04e'; ell(g, x3, 48, 13, 6);
      if (!hid) { g.save(); g.translate(x, y); g.scale(1 + sq * .6, 1 - sq); g.fillStyle = stops(g.createRadialGradient(-9, -11, 2, 0, 0, 29), [0, '#ffe9a8', .35, '#ffb02e', 1, '#e86f12']); ell(g, 0, 0, 27, 27); g.fillStyle = '#6cc043'; ell(g, 9, -26, 12, 5, -.4); g.restore(); }
      if (k > cutT - .06 && k < cutT + .22) { g.save(); g.globalAlpha = 1 - Math.max(0, k - cutT) / .22; g.translate(hx, 50); g.rotate(.25); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-62, 0); g.quadraticCurveTo(0, -9, 62, 0); g.quadraticCurveTo(0, 9, -62, 0); g.fill(); g.restore(); }
      g.fillStyle = '#7a5233'; g.fillRect(0, 0, 300, 13); g.fillStyle = '#4fae55'; for (let i = 0; i < 6; i++) ell(g, 18 + i * 56, 6 + Math.sin(t + i) * 1.5, 26, 9, i % 2 ? .3 : -.3);
    },
  });
})();
