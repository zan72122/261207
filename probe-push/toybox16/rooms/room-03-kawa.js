(() => {
  /* すなばの川
     砂の高さ r（平らな面からの差）を 400×250、水 d を 200×125 の格子で持つ。
     砂場は手前へゆるく傾いている（plane）。水は毎コマ2回、隣との水面の差で流す。 */
  const NX = 400, NY = 250, PX = 3.1, CX = 200, CY = 125, CS = 6.2;
  const X0 = 63, Y0 = 188, X1 = X0 + NX * PX, Y1 = Y0 + NY * PX;
  const SL = 0.055, K = 0.55, DMAX = 42, TAU = Math.PI * 2;
  const BX = 50, BY = 43;                                // 指の溝の半径
  const plane = y => (Y1 - y) * SL;
  const NOTE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
  const POOL = { x: 683, y: 292, rx: 112, ry: 68, depth: 27 };
  const LAYOUTS = [
    { ponds: [[268, 690], [700, 812], [1100, 700]], stones: [[440, 505, 54], [930, 500, 62], [478, 874, 42]], bridge: [700, 545] },
    { ponds: [[290, 822], [690, 655], [1096, 800]], stones: [[262, 560, 56], [952, 560, 62], [820, 872, 42]], bridge: [476, 610] },
    { ponds: [[232, 600], [560, 822], [1112, 650]], stones: [[436, 440, 48], [842, 560, 62], [872, 852, 46]], bridge: [636, 610] },
    { ponds: [[250, 812], [780, 800], [1122, 566]], stones: [[488, 590, 60], [930, 384, 46], [1066, 842, 48]], bridge: [742, 560] },
  ];
  const mul = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const ss = (a, b, v) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const mix = (a, b, t) => a + (b - a) * t;

  // くり返しつなぎ目のないノイズ 128×128（0..1）
  const NZ = (() => {
    const n = new Float32Array(16384), R = mul(77);
    for (const [cells, amp] of [[8, .5], [16, .34], [32, .16]]) {
      const v = new Float32Array(cells * cells); for (let i = 0; i < v.length; i++) v[i] = R();
      const s = 128 / cells;
      for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
        const fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy), u = ss(0, 1, fx - ix), w = ss(0, 1, fy - iy), jx = (ix + 1) % cells, jy = (iy + 1) % cells;
        n[y * 128 + x] += amp * mix(mix(v[iy * cells + ix], v[iy * cells + jx], u), mix(v[jy * cells + ix], v[jy * cells + jx], u), w);
      }
    }
    return n;
  })();
  // 深さ→水の色（r,g,b,不透明度）
  const WC = (() => {
    const s = [[0, 140, 226, 244, .6], [3, 112, 220, 242, .8], [9, 82, 204, 240, .84], [18, 50, 174, 236, .92], [34, 34, 138, 220, .96], [60, 26, 112, 200, .97]], o = new Float32Array(241 * 4);
    for (let i = 0; i <= 240; i++) { const d = i / 4; let k = 0; while (k < s.length - 2 && d > s[k + 1][0]) k++; const u = cl((d - s[k][0]) / (s[k + 1][0] - s[k][0]), 0, 1); for (let c = 0; c < 4; c++) o[i * 4 + c] = mix(s[k][c + 1], s[k + 1][c + 1], u); }
    return o;
  })();

  /* ---------- 焼いておく絵 ---------- */
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function blob(g, x, y, r, c0, c1, sy) { g.save(); g.translate(x, y); g.scale(1, sy || 1); const q = g.createRadialGradient(-r * .35, -r * .4, r * .08, 0, 0, r); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
  function soft(g, x, y, r, rgb, a, sy) { g.save(); g.translate(x, y); g.scale(1, sy || 1); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(.55, `rgba(${rgb},${a * .55})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
  function board(g, x, y, w, h, c0, c1, vert, R) {
    const q = vert ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; rr(g, x, y, w, h, 7); g.fill();
    g.save(); g.clip(); g.lineWidth = 1.3;
    const n = Math.max(3, Math.round((vert ? w : h) / 6)), L = vert ? h : w;
    for (let i = 0; i < n; i++) { const o = (i + R()) / n * (vert ? w : h), a = R() * 6; g.strokeStyle = R() < .55 ? 'rgba(120,66,26,.16)' : 'rgba(255,236,190,.22)'; g.beginPath(); for (let s = 0; s <= L; s += 26) { const e = o + Math.sin(s * .013 + a) * 2.4; if (vert) g.lineTo(x + e, y + s); else g.lineTo(x + s, y + e); } g.stroke(); }
    g.restore();
  }
  function paintGarden(g) {
    const R = mul(11), L = -240, W2 = 1846;
    let q = g.createLinearGradient(0, -60, 0, 1084); q.addColorStop(0, '#a9d774'); q.addColorStop(.25, '#93c95f'); q.addColorStop(1, '#79b54e');
    g.fillStyle = q; g.fillRect(L, -60, W2, 1144);
    for (let i = 0; i < 46; i++) soft(g, L + R() * W2, 60 + R() * 1020, 60 + R() * 110, R() < .5 ? '222,240,140' : '70,130,50', .16, .5);
    // いけがき（奥）
    for (let row = 0; row < 2; row++) for (let i = 0; i < 26; i++) {
      const x = L + i * 74 + (row ? 36 : 0) + R() * 18, y = (row ? 22 : -14) + R() * 12, r = 52 + R() * 16;
      blob(g, x, y, r, row ? '#a4d472' : '#7fba5c', row ? '#5c9c49' : '#447f45', .86);
    }
    for (let i = 0; i < 260; i++) { const x = L + R() * W2, y = -50 + R() * 100; g.fillStyle = R() < .5 ? 'rgba(212,240,150,.35)' : 'rgba(44,96,48,.22)'; g.beginPath(); g.ellipse(x, y, 6, 3.4, R() * 3, 0, TAU); g.fill(); }
    for (let i = 0; i < 34; i++) { const x = L + R() * W2, y = -20 + R() * 66; const c = ['#fff4f6', '#ffd1df', '#fff0b8'][Math.floor(R() * 3)]; for (let k = 0; k < 5; k++) { g.fillStyle = c; g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 4.4, y + Math.sin(k * 1.257) * 4, 3.6, 0, TAU); g.fill(); } g.fillStyle = '#f3b63f'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
    soft(g, 683, 86, 1100, '60,110,44', .26, .035);
    // 草
    g.lineCap = 'round';
    for (let i = 0; i < 1900; i++) {
      const x = L + R() * W2, y = 82 + R() * 1000; if (x > 24 && x < 1346 && y > 150 && y < 1012) continue;
      const h = 9 + R() * 13, b = (R() - .5) * 9; g.strokeStyle = ['rgba(196,228,120,.55)', 'rgba(84,146,60,.5)', 'rgba(130,186,80,.6)'][Math.floor(R() * 3)]; g.lineWidth = 1.6 + R() * 1.6;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * .2, y - h * .6, x + b, y - h); g.stroke();
    }
    for (let i = 0; i < 60; i++) { const x = L + R() * W2, y = 92 + R() * 980; if (x > 10 && x < 1356 && y > 128 && y < 1024) continue; const c = ['#ffffff', '#ffe07a', '#ffc3d6'][i % 3]; for (let k = 0; k < 5; k++) { g.fillStyle = c; g.beginPath(); g.ellipse(x + Math.cos(k * 1.257) * 5, y + Math.sin(k * 1.257) * 3.8, 4, 3.2, 0, 0, TAU); g.fill(); } g.fillStyle = '#e79a35'; g.beginPath(); g.arc(x, y, 2.6, 0, TAU); g.fill(); }
    // バケツとスコップ（奥の右）
    soft(g, 1216, 128, 86, '50,90,36', .4, .28);
    q = g.createLinearGradient(1160, 0, 1250, 0); q.addColorStop(0, '#ff9c84'); q.addColorStop(.35, '#f4664f'); q.addColorStop(1, '#c23c33');
    g.fillStyle = q; g.beginPath(); g.moveTo(1160, 52); g.lineTo(1250, 52); g.lineTo(1239, 122); g.quadraticCurveTo(1205, 136, 1171, 122); g.closePath(); g.fill();
    g.fillStyle = '#a8322b'; g.beginPath(); g.ellipse(1205, 52, 45, 13, 0, 0, TAU); g.fill();
    blob(g, 1205, 46, 38, '#ffe3a5', '#d9a552', .42);
    g.strokeStyle = '#fff3e2'; g.lineWidth = 5; g.beginPath(); g.ellipse(1205, 52, 45, 13, 0, 0, Math.PI); g.stroke(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,246,228,.9)'; g.beginPath(); g.moveTo(1161, 55); g.quadraticCurveTo(1204, 132, 1249, 55); g.stroke();
    g.save(); g.translate(1294, 96); g.rotate(.5); g.fillStyle = '#e9b13f'; rr(g, -5, -62, 10, 58, 5); g.fill(); g.fillStyle = '#ffd36b'; rr(g, -16, -72, 32, 13, 6); g.fill();
    q = g.createLinearGradient(-20, 0, 20, 0); q.addColorStop(0, '#8fd0f2'); q.addColorStop(1, '#3f8ec4'); g.fillStyle = q; g.beginPath(); g.moveTo(-19, -8); g.lineTo(19, -8); g.quadraticCurveTo(21, 28, 0, 42); g.quadraticCurveTo(-21, 28, -19, -8); g.fill(); g.restore();
    // 木わく
    g.fillStyle = 'rgba(52,84,30,.34)'; rr(g, 34, 150, 1326, 892, 20); g.fill();
    board(g, 24, 146, 41, 850, '#f2c98a', '#c68c4e', true, R);
    board(g, 1301, 146, 41, 850, '#eabd7c', '#b87c40', true, R);
    q = g.createLinearGradient(X0, Y0, X1, Y1); q.addColorStop(0, '#f8d999'); q.addColorStop(.5, '#efc67c'); q.addColorStop(1, '#e3b160');
    g.fillStyle = q; g.fillRect(X0, Y0 - 2, X1 - X0, Y1 - Y0 + 4);
    g.save(); g.beginPath(); g.rect(X0, Y0 - 2, X1 - X0, Y1 - Y0 + 4); g.clip();
    for (let i = 0; i < 60; i++) soft(g, X0 + R() * 1240, Y0 + R() * 775, 50 + R() * 120, R() < .5 ? '255,240,196' : '196,136,62', .13, .55);
    for (let i = 0; i < 30; i++) { // 風のもよう
      const y = Y0 + 20 + i * 26 + R() * 8, a = R() * 6; let on = true;
      for (let x = X0; x < X1; x += 150 + R() * 120) { on = !on; if (!on) continue; const len = 110 + R() * 130; for (const [o, c] of [[0, 'rgba(176,116,48,.15)'], [3.4, 'rgba(255,246,210,.3)']]) { g.strokeStyle = c; g.lineWidth = 3.2; g.beginPath(); for (let s = 0; s <= len; s += 12) g.lineTo(x + s, y + o + Math.sin((x + s) * .018 + a) * 6); g.stroke(); } }
    }
    const gc = ['rgba(150,92,34,.34)', 'rgba(255,250,224,.55)', 'rgba(196,132,58,.4)', 'rgba(255,236,180,.5)', 'rgba(120,78,40,.28)'];
    for (let i = 0; i < 17000; i++) { g.fillStyle = gc[Math.floor(R() * 5)]; const s = .9 + R() * 1.7; g.fillRect(X0 + R() * 1240, Y0 + R() * 775, s, s); }
    for (let i = 0; i < 130; i++) { const x = X0 + R() * 1240, y = Y0 + R() * 775, s = 1.8 + R() * 2.4; g.fillStyle = 'rgba(120,74,30,.25)'; g.beginPath(); g.ellipse(x + 1.4, y + 1.6, s, s * .7, 0, 0, TAU); g.fill(); g.fillStyle = ['#c9b49a', '#f6ead0', '#b98f66', '#d8c6bc'][i % 4]; g.beginPath(); g.ellipse(x, y, s, s * .75, 0, 0, TAU); g.fill(); }
    q = g.createLinearGradient(0, Y0, 0, Y0 + 42); q.addColorStop(0, 'rgba(116,64,22,.5)'); q.addColorStop(.5, 'rgba(116,64,22,.24)'); q.addColorStop(1, 'rgba(116,64,22,0)'); g.fillStyle = q; g.fillRect(X0, Y0 - 2, 1240, 46);
    q = g.createLinearGradient(X0, 0, X0 + 26, 0); q.addColorStop(0, 'rgba(116,64,22,.42)'); q.addColorStop(1, 'rgba(116,64,22,0)'); g.fillStyle = q; g.fillRect(X0, Y0, 28, 775);
    g.restore();
    board(g, 24, 136, 1318, 22, '#ffe0a6', '#e9bd7b', false, R);
    board(g, 60, 157, 1246, 33, '#cf9354', '#a9703a', false, R);
    board(g, 24, 962, 1318, 26, '#ffdc9e', '#e0ae69', false, R);
    board(g, 24, 987, 1318, 46, '#c98d4f', '#9a6432', false, R);
    for (const x of [44, 1322]) for (const y of [147, 975]) { blob(g, x, y, 25, '#ffe7b8', '#d29c5a', .74); g.fillStyle = 'rgba(140,84,36,.35)'; g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
  }
  function paintStone(g, r, tone, seed) { // 原点 = 足もとの中心
    const R = mul(seed), T = [['#f1ece4', '#b9b3b4', '#7d7a86'], ['#f7e3d6', '#cfa793', '#93705f'], ['#e4ebe4', '#a5b3ac', '#6b7b78']][tone];
    g.save(); g.translate(r * .2, r * .2); soft(g, 0, 0, r * 1.45, '96,54,18', .62, .6); g.restore();
    const shape = () => { g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, k = 1 + Math.sin(a * 2 + seed) * .045 + Math.sin(a * 3 + seed * 2) * .03; g.lineTo(Math.cos(a) * r * 1.04 * k, -r * .24 + Math.sin(a) * r * .84 * k); } g.closePath(); };
    const q = g.createRadialGradient(-r * .42, -r * .74, r * .08, 0, -r * .2, r * 1.15); q.addColorStop(0, T[0]); q.addColorStop(.5, T[1]); q.addColorStop(1, T[2]);
    g.fillStyle = q; shape(); g.fill(); g.save(); shape(); g.clip();
    for (let i = 0; i < 90; i++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.28)' : 'rgba(70,60,70,.16)'; g.beginPath(); g.arc((R() - .5) * r * 2.1, -r * .24 + (R() - .5) * r * 1.8, .8 + R() * 2, 0, TAU); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.32)'; g.lineWidth = r * .1; g.beginPath(); g.moveTo(-r * 1.1, -r * .05); g.quadraticCurveTo(0, r * .2, r * 1.1, -r * .3); g.stroke();
    soft(g, r * .1, r * .62, r * .9, '240,200,120', .4, .3);
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-r * .4, -r * .68, r * .24, r * .11, -.5, 0, TAU); g.fill();
  }
  function paintSpring(g) { // 湧き水の岩。原点 = いずみの奥のふち
    const p = [[-92, 4, 30, 2, 5], [92, 2, 33, 0, 6], [-52, -12, 40, 0, 8], [50, -13, 42, 2, 9], [-2, -22, 54, 0, 12]];
    for (const [x, y, r, t, s] of p) { g.save(); g.translate(x, y); paintStone(g, r, t, s); g.restore(); }
    const R = mul(5); for (let i = 0; i < 70; i++) { const a = -Math.PI * R(), k = i % 3; const cx = [-2, 50, -92][k], cy = [-44, -28, -6][k], rx = [44, 32, 22][k], x = cx + Math.cos(a) * rx * (.4 + R() * .6), y = cy + Math.sin(a) * rx * .75; g.fillStyle = ['#8fca62', '#6fae4c', '#b4de7c'][Math.floor(R() * 3)]; g.beginPath(); g.ellipse(x, y, 5.5, 3.6, R() * 3, 0, TAU); g.fill(); }
    g.fillStyle = '#57606c'; g.beginPath(); g.ellipse(-4, -26, 15, 8, 0, 0, TAU); g.fill();
  }
  const petal = (g, n, r, w, h, c0, c1) => { for (let k = 0; k < n; k++) { g.save(); g.rotate(k / n * TAU); const q = g.createLinearGradient(0, 0, 0, -r - h); q.addColorStop(0, c1); q.addColorStop(1, c0); g.fillStyle = q; g.beginPath(); g.ellipse(0, -r, w, h, 0, 0, TAU); g.fill(); g.restore(); } };
  function paintFlower(g, k) { // 原点 = 花の中心、半径約30
    if (k === 0 || k === 5) { // チューリップ
      const c = k ? ['#ffe07a', '#f7b733', '#e08f1f'] : ['#ff9db0', '#f0567a', '#c93860'];
      g.fillStyle = c[2]; g.beginPath(); g.moveTo(-18, -14); g.quadraticCurveTo(0, -46, 18, -14); g.lineTo(12, 14); g.lineTo(-12, 14); g.fill();
      for (const s of [-1, 1]) { const q = g.createLinearGradient(-20, -24, 14, 16); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.beginPath(); g.moveTo(s * 21, -25); g.bezierCurveTo(s * 27, 6, s * 14, 20, 0, 19); g.bezierCurveTo(-s * 7, 4, s * 4, -12, s * 21, -25); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-11, -4, 3.5, 9, -.25, 0, TAU); g.fill();
    } else if (k === 1) { petal(g, 12, 17, 6.4, 13, '#ffffff', '#dfe6f4'); blob(g, 0, 0, 11, '#ffe27a', '#eda22a'); }
    else if (k === 2) { petal(g, 8, 15, 9.4, 14, '#ffb3e0', '#d65bb0'); blob(g, 0, 0, 8, '#fff1a0', '#efb136'); }
    else if (k === 3) { petal(g, 14, 18, 6, 12, '#ffd84f', '#f39a1c'); blob(g, 0, 0, 12, '#a8683a', '#6d3d1e'); }
    else { petal(g, 5, 13, 11, 13, '#b7ccff', '#6f86e6'); blob(g, 0, 0, 7, '#fff6b8', '#f1c23a'); }
  }
  function paintLotus(g) {
    g.fillStyle = 'rgba(12,60,110,.25)'; g.beginPath(); g.ellipse(4, 8, 42, 20, 0, 0, TAU); g.fill();
    const q = g.createLinearGradient(-40, -16, 40, 18); q.addColorStop(0, '#a6dd78'); q.addColorStop(1, '#4e9d50'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 2); g.ellipse(0, 2, 41, 19, 0, .35, TAU - .05); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(236,255,200,.4)'; g.lineWidth = 1.6; for (let i = 0; i < 7; i++) { const a = .7 + i * .8; g.beginPath(); g.moveTo(0, 2); g.lineTo(Math.cos(a) * 34, 2 + Math.sin(a) * 15); g.stroke(); }
    for (const [n, r, w, h, c0, c1] of [[7, 19, 7, 14, '#ffd3e6', '#f48fbc'], [6, 12, 6.5, 13, '#fff0f7', '#f7aecf']]) for (let k = 0; k < n; k++) { const a = -Math.PI * (k + .5) / n; g.save(); g.translate(Math.cos(a) * r * .5, -7); g.rotate(a + Math.PI / 2); const l = g.createLinearGradient(0, 0, 0, -r - h); l.addColorStop(0, c1); l.addColorStop(1, c0); g.fillStyle = l; g.beginPath(); g.ellipse(0, -h * .9, w, h, 0, 0, TAU); g.fill(); g.restore(); }
    blob(g, 0, -10, 6, '#fff3a0', '#efb63a');
  }
  function paintBoat(g, c, sail) { // 折り紙の舟（横向き、幅104）。原点 = 水面の中心
    if (sail) { g.fillStyle = c[0]; g.beginPath(); g.moveTo(-26, -12); g.lineTo(0, -58); g.lineTo(3, -10); g.closePath(); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.moveTo(0, -58); g.lineTo(27, -12); g.lineTo(3, -10); g.closePath(); g.fill(); }
    let q = g.createLinearGradient(-50, 0, 50, 6); q.addColorStop(0, c[0]); q.addColorStop(.5, c[1]); q.addColorStop(1, c[2]);
    g.fillStyle = q; g.beginPath(); g.moveTo(-54, -24); g.lineTo(0, -10); g.lineTo(54, -24); g.lineTo(33, 12); g.quadraticCurveTo(0, 17, -33, 12); g.closePath(); g.fill();
    g.fillStyle = c[0]; g.beginPath(); g.moveTo(-54, -24); g.lineTo(0, -10); g.lineTo(-33, 12); g.closePath(); g.globalAlpha = .7; g.fill(); g.globalAlpha = 1;
    g.fillStyle = c[3]; g.beginPath(); g.moveTo(-43, -5); g.lineTo(-39.5, 1); g.quadraticCurveTo(0, 8, 39.5, 1); g.lineTo(43, -5); g.quadraticCurveTo(0, 3, -43, -5); g.fill();
  }
  function paintBridge(g) { // 橋の左半分。原点 = 左はしの足もと
    const a = x => -Math.sin(x / 200 * Math.PI) * 34, D = 32;
    const rail = (o, c) => { g.lineCap = 'round'; g.strokeStyle = c; g.lineWidth = 6; for (const x of [8, 44, 80]) { g.beginPath(); g.moveTo(x, a(x) + o); g.lineTo(x, a(x) + o - 27); g.stroke(); } g.lineWidth = 5; g.beginPath(); for (let x = 2; x <= 99; x += 8) g.lineTo(x, a(x) + o - 25); g.stroke(); };
    rail(-D, '#a4683a');
    g.fillStyle = '#7d4b27'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= 100; x += 10) g.lineTo(x, a(x)); for (let x = 100; x >= 0; x -= 10) g.lineTo(x, a(x) + 9); g.fill();
    for (let i = 0; i < 9; i++) { const x = i * 11.2, x2 = x + 10, q = g.createLinearGradient(x, 0, x2, 0); q.addColorStop(0, i % 2 ? '#f0bf80' : '#e8b06c'); q.addColorStop(1, i % 2 ? '#d1965a' : '#c78a4e'); g.fillStyle = q; g.beginPath(); g.moveTo(x, a(x) + 1); g.lineTo(x2, a(x2) + 1); g.lineTo(x2, a(x2) - D); g.lineTo(x, a(x) - D); g.fill(); }
    rail(0, '#c98a4e'); g.strokeStyle = 'rgba(255,232,184,.6)'; g.lineWidth = 1.6; g.beginPath(); for (let x = 2; x <= 99; x += 8) g.lineTo(x, a(x) - 27); g.stroke();
  }
  function paintPebble(g, k) {
    const c = [['#fff8ec', '#cdbfae'], ['#d8e2ea', '#8b9cab'], ['#ffdcc6', '#cf957a'], ['#e9e2f2', '#a497b6']];
    g.fillStyle = 'rgba(104,60,20,.34)'; g.beginPath(); g.ellipse(3.4, 4, 13, 7, 0, 0, TAU); g.fill();
    if (k < 4) { blob(g, 0, -2, 12.5, c[k][0], c[k][1], .76); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-4, -6, 3, 1.6, -.4, 0, TAU); g.fill(); return; }
    // 貝がら
    const q = g.createLinearGradient(0, -22, 0, 6), s = k === 4 ? ['#fff3ee', '#ffb9a8', '#f08f80'] : ['#fffaf0', '#ffe0a8', '#e9b468']; q.addColorStop(0, s[0]); q.addColorStop(.6, s[1]); q.addColorStop(1, s[2]);
    g.fillStyle = q; g.beginPath(); g.moveTo(0, 6); for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI; g.quadraticCurveTo(Math.cos(a - .26) * 21, -3 + Math.sin(a - .26) * 21, Math.cos(a) * 18, -3 + Math.sin(a) * 17); } g.closePath(); g.fill();
    g.strokeStyle = 'rgba(214,110,96,.4)'; g.lineWidth = 1.5; for (let i = 1; i < 6; i++) { const a = Math.PI + i / 6 * Math.PI; g.beginPath(); g.moveTo(0, 4); g.lineTo(Math.cos(a) * 16, -3 + Math.sin(a) * 16); g.stroke(); }
  }
  function drawBoat(g, sprite, x, y, s, tilt) { g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s); g.drawImage(sprite, -60, -64, 120, 88); g.restore(); }

  TOYBOX.room({
    id: '03', slug: 'kawa', accent: '#e0b25c',
    create(api) {
      const { W, H, BLEED, clamp, lerp, sfx } = api;
      const rnd = api.rand, range = api.range;

      /* ---------- 絵 ---------- */
      const bg = api.layer(BLEED.w, BLEED.h, g => { g.translate(-BLEED.x, -BLEED.y); paintGarden(g); });
      const spr = (w, h, ox, oy, f, k) => api.layer(w, h, g => { g.translate(ox, oy); f(g); }, k);
      const STONE = [0, 1, 2].map(i => spr(200, 170, 90, 100, g => paintStone(g, 60, i, 3 + i * 7)));
      const SPRING = spr(300, 170, 150, 110, paintSpring);
      const FLOWER = [0, 1, 2, 3, 4, 5].map(k => spr(76, 76, 38, 40, g => paintFlower(g, k), 1.5));
      const LOTUS = spr(100, 80, 50, 48, paintLotus);
      const PEB = [0, 1, 2, 3, 4, 5].map(k => spr(48, 40, 22, 26, g => paintPebble(g, k)));
      const BRIDGE = spr(116, 130, 8, 108, paintBridge);
      const PAPER = [['#ffffff', '#eef2f8', '#c3cede', '#f4836f'], ['#fff0f4', '#ffc2d3', '#e795ae', '#ffffff'], ['#f1fff6', '#b9ead0', '#84c7a6', '#ffffff'], ['#fffbe6', '#ffe49a', '#e8bd5c', '#ffffff']];
      const BOAT = PAPER.map(c => spr(120, 88, 60, 64, g => paintBoat(g, c, true)));
      const HULL = spr(120, 88, 60, 64, g => paintBoat(g, PAPER[0], false));
      const SHADE = api.layer(760, 520, g => { const R = mul(21); g.fillStyle = '#7a4c1a'; g.strokeStyle = '#7a4c1a'; g.lineCap = 'round';
        for (const [a0, n] of [[3.02, 11], [2.72, 11], [2.42, 9], [2.1, 7]]) { let x = 800, y = 46, a = a0; for (let i = 0; i < n; i++) { const px = x, py = y; a += (R() - .5) * .2; x += Math.cos(a) * 58; y += Math.sin(a) * 50; g.lineWidth = 8 - i * .5; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke(); if (i > 0) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) { const q = a + s * (.7 + k * .5), l = 27 - i * .7; g.beginPath(); g.ellipse(x + Math.cos(q) * l, y + Math.sin(q) * l * .8, l, l * .4, q, 0, TAU); g.fill(); } } } }, .25);
      const LEAF = api.layer(420, 260, g => {
        const R = mul(9); for (let i = 0; i < 26; i++) { const x = 20 + R() * 380, a = (R() - .5) * 1.5, l = 90 + R() * 130, w = 10 + R() * 12; g.save(); g.translate(x, 262); g.rotate(a); const q = g.createLinearGradient(0, 0, 0, -l); q.addColorStop(0, '#3f7c3a'); q.addColorStop(1, R() < .5 ? '#9ed067' : '#78b750'); g.fillStyle = q; g.beginPath(); g.moveTo(-w * .5, 0); g.quadraticCurveTo(-w, -l * .6, 0, -l); g.quadraticCurveTo(w, -l * .5, w * .5, 0); g.fill(); g.strokeStyle = 'rgba(230,255,190,.3)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -l * .85); g.stroke(); g.restore(); }
        for (const [x, y, k] of [[96, 122, 1], [214, 92, 2], [318, 140, 4]]) { g.save(); g.translate(x, y); g.scale(1.15, 1.05); paintFlower(g, k); g.restore(); }
      });
      const fc = api.canvas(NX, NY), fg = fc.getContext('2d'), img = fg.createImageData(NX, NY), out = img.data;

      /* ---------- 格子 ---------- */
      const N = NX * NY, M = CX * CY;
      const r = new Float32Array(N), tgt = new Float32Array(N), old = new Float32Array(N), lim = new Float32Array(N), clay = new Float32Array(N), clayT = new Float32Array(N);
      const b = new Float32Array(M), d = new Float32Array(M), qx = new Float32Array(M), qy = new Float32Array(M), wet = new Float32Array(M), wetS = new Float32Array(M), S = new Float32Array(M), vx = new Float32Array(M), vy = new Float32Array(M);
      const rock = new Uint8Array(M), basin = new Uint8Array(M), wm = new Uint8Array(M), dugT = new Float32Array(M).fill(-99), wmP = new Uint8Array(M), dirty = new Uint8Array(M).fill(1), colLo = new Int16Array(CX).fill(0), colHi = new Int16Array(CX).fill(CY - 1), rx0 = new Int16Array(CY).fill(0), rx1 = new Int16Array(CY).fill(CX - 1), ex0 = new Int16Array(CY), ex1 = new Int16Array(CY);
      const touch = (x, y) => { if (y < colLo[x]) colLo[x] = y; if (y > colHi[x]) colHi[x] = y; };
      const sR = new Float32Array(N), sG = new Float32Array(N), sB = new Float32Array(N), sA = new Float32Array(N), sh = new Float32Array(N);
      const cR = new Float32Array(N), cG = new Float32Array(N), cB = new Float32Array(N), cA = new Float32Array(N), cE = new Float32Array(N);
      const PL = new Float32Array(NY), PC = new Float32Array(CY);
      for (let y = 0; y < NY; y++) PL[y] = plane(Y0 + (y + .5) * PX);
      for (let y = 0; y < CY; y++) PC[y] = plane(Y0 + (y + .5) * CS);
      const cidx = (x, y) => clamp(Math.floor((y - Y0) / CS), 0, CY - 1) * CX + clamp(Math.floor((x - X0) / CS), 0, CX - 1);
      const pidx = (x, y) => clamp(Math.floor((y - Y0) / PX), 0, NY - 1) * NX + clamp(Math.floor((x - X0) / PX), 0, NX - 1);
      const inSand = (x, y) => x > X0 + 4 && x < X1 - 4 && y > Y0 + 2 && y < Y1 - 2;
      const elq = (o, x, y) => Math.hypot((x - o.x) / o.rx, (y - o.y) / o.ry);
      // その場所の見た目の高さ（水があれば水面）
      const lift = (x, y) => { const c = cidx(x, y), v = d[c] > 1 ? b[c] + d[c] - plane(y) : r[pidx(x, y)]; return y - v * K; };

      let t = 0, layoutNo = 0, ponds = [], stones = [], bridge = { x: 0, y: 0, x0: 0, y0: 0, u: 1, open: 0, wob: 0 }, plants = [], pebs = [], boats = [], flies = [];
      const grains = [], drops = [], flecks = [], glints = [];
      let vol = 0, flowOut = 0, dug = 0, touchIdle = 0, disturbed = false, doneCount = 0, sweep = null, rounds = 0, joy = 0, finale = 0, boatT = 0, wetRow = 0, slumpRow = 0, waitT = 0, healRow = 0, dugPart = 0, dugCnt = 0;
      const fin = { on: false, x: 683, y: 600, vx: 0, vy: 0, speed: 0, dig: false, last: null, stone: -1, ang: 0, stroke: 0 };
      const ax = { x0: 0, x1: CX - 1, y0: 0, y1: CY - 1 };
      const bud = { mode: 'home', x: POOL.x + 26, y: POOL.y + 12, t: 0, s: 0, path: null, len: 0, pond: -1, joy: 0, jump: 0, boat: 1, lx: 0, ly: 1, tilt: 0, queue: [] };
      POOL.A = plane(POOL.y) + 2; POOL.head = POOL.A - 5;

      function basinShape(arr, cl2, P, kind) {
        const A = plane(P.y) + 2, R = 1.38;
        const x0 = Math.max(0, Math.floor((P.x - P.rx * R - X0) / PX)), x1 = Math.min(NX - 1, Math.ceil((P.x + P.rx * R - X0) / PX)), y0 = Math.max(0, Math.floor((P.y - P.ry * R - Y0) / PX)), y1 = Math.min(NY - 1, Math.ceil((P.y + P.ry * R - Y0) / PX));
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
          const i = y * NX + x, px = X0 + (x + .5) * PX, py = Y0 + (y + .5) * PX, an = Math.atan2(py - P.y, px - P.x), q = elq(P, px, py) * (1 + Math.sin(an * 3 + P.x) * .035 + Math.sin(an * 5 + P.y) * .02);
          if (q > R) continue;
          const v = q < 1 ? A - P.depth * (1 - ss(.42, 1, q)) - PL[y] : mix(A - PL[y] + Math.sin((q - 1) / (R - 1) * Math.PI) * 3, 0, ss(1.05, R, q));
          arr[i] = Math.abs(v) > Math.abs(arr[i]) || q < 1 ? v : arr[i];
          if (q < 1.02) cl2[i] = kind === 1 ? .55 * (1 - ss(.55, 1.02, q)) + .25 : 1 - ss(.7, 1.02, q);
          const sill = (kind === 1 ? A - 13 : A - 17) - PL[y]; lim[i] = q < 1.04 ? Math.min(v, sill) : mix(sill, -DMAX, ss(1.04, R, q));
        }
      }
      function buildTarget(L) { // 次の砂の形・池・石
        tgt.fill(0); clayT.fill(0); lim.fill(-DMAX);
        for (let i = 0; i < N; i++) { const x = i % NX, y = (i / NX) | 0; tgt[i] = (NZ[((y * 1.3 | 0) & 127) * 128 + (x & 127)] - .5) * 2.4 + (NZ[((y * 5) & 127) * 128 + ((x * 5) & 127)] - .5) * .9; }
        const flavor = [[0, 1], [1, 4], [2, 5], [3, 0], [4, 2]], f0 = Math.floor(rnd() * 5);
        const ps = L.ponds.map((p, k) => ({ x: p[0] + (rounds ? range(-26, 26) : 0), y: p[1] + (rounds ? range(-18, 14) : 0), rx: 116, ry: 84, depth: 34, fill: 0, note: 0, full: false, done: false, bloom: 0, kinds: flavor[(f0 + k * 2) % 5], lot: 0, cells: [], rise: 0 }));
        basinShape(tgt, clayT, POOL, 0); for (const p of ps) basinShape(tgt, clayT, p, 1);
        const list = []; for (const p of ps) { p.A = plane(p.y) + 2; for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) if (elq(p, X0 + (x + .5) * CS, Y0 + (y + .5) * CS) < .6) p.cells.push(y * CX + x); list.push(p); }
        return { ponds: list, stones: L.stones.map((s, i) => ({ x: s[0], y: s[1], r: s[2], tone: i % 3, s: 0, wob: 0, on: false })), bridge: L.bridge };
      }
      function markBasin() { basin.fill(0); for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) { const px = X0 + (x + .5) * CS, py = Y0 + (y + .5) * CS; if (elq(POOL, px, py) < 1.04) basin[y * CX + x] = 2; for (const p of ponds) if (elq(p, px, py) < 1.02) basin[y * CX + x] = 1; } }
      function markRock() { rock.fill(0); for (const s of stones) if (s.s > .5 && s.on) for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) if (Math.hypot((X0 + (x + .5) * CS - s.x) / (s.r * .98), (Y0 + (y + .5) * CS - s.y) / (s.r * .72)) < 1) rock[y * CX + x] = 1; bedRect(0, 0, CX - 1, CY - 1); }
      function bedRect(x0, y0, x1, y1) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = y * CX + x, i = y * 2 * NX + x * 2; b[c] = (r[i] + r[i + 1] + r[i + NX] + r[i + NX + 1]) * .25 + PC[y] + (rock[c] ? 60 : 0); } }
      function dirtyRect(x0, y0, x1, y1) { x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(CX - 1, x1 + 6); y1 = Math.min(CY - 1, y1 + 6); for (let y = y0; y <= y1; y++) dirty.fill(1, y * CX + x0, y * CX + x1 + 1); }

      const onStone = (x, y) => stones.some(s => Math.hypot(x - s.x, (y - s.y + s.r * .1) / .8) < s.r + 16);
      function newPlants() {
        ponds.forEach((p, k) => {
          const n = 15; for (let i = 0; i < n; i++) { const a = i / n * TAU + range(-.12, .12), q = range(1.16, 1.42), x = p.x + Math.cos(a) * p.rx * q, y = p.y + Math.sin(a) * p.ry * q; if (x < X0 + 24 || x > X1 - 24 || y < Y0 + 40 || y > Y1 - 6 || onStone(x, y)) continue; plants.push({ x, y, tx: x, ty: y, hx: x, hy: y, pond: k, kind: p.kinds[i % 3 === 2 ? 1 : 0], g: 0, b: 0, bv: 0, h: range(34, 58) * (Math.sin(a) > .3 ? .8 : 1.1), ord: range(0, 1), ph: rnd() * 6, dead: false, round: rounds, wait: 0 }); }
        });
        for (let i = 0; i < 34; i++) { const x = range(X0 + 50, X1 - 50), y = range(Y0 + 190, Y1 - 24); if (onStone(x, y) || ponds.some(p => elq(p, x, y) < 1.5) || elq(POOL, x, y) < 1.5 || Math.hypot(x - bridge.x, y - bridge.y) < 90) continue; plants.push({ x, y, tx: x, ty: y, hx: x, hy: y, pond: -1, kind: Math.floor(rnd() * 6), g: 0, b: 0, bv: 0, h: range(24, 40), ord: 0, ph: rnd() * 6, dead: false, round: rounds, wait: 0 }); }
      }
      function pebSpots() {
        const o = [];
        for (const p of ponds) for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + range(-.1, .1), q = range(1.0, 1.1); o.push([p.x + Math.cos(a) * p.rx * q, p.y + Math.sin(a) * p.ry * q, Math.floor(rnd() * 4)]); }
        for (let i = 0; i < 16; i++) { let x = 0, y = 0; for (let k = 0; k < 8; k++) { x = range(X0 + 40, X1 - 40); y = range(Y0 + 60, Y1 - 30); if (!ponds.some(p => elq(p, x, y) < 1.4) && elq(POOL, x, y) > 1.6 && !stones.some(s => Math.hypot(x - s.x, y - s.y) < s.r + 30)) break; } o.push([x, y, i < 9 ? 4 + i % 2 : Math.floor(rnd() * 4)]); }
        return o;
      }

      /* ---------- はじまり ---------- */
      {
        const n = buildTarget(LAYOUTS[0]); ponds = n.ponds; stones = n.stones; for (const s of stones) { s.s = 1; s.on = true; }
        r.set(tgt); clay.set(clayT); bridge.x = bridge.x0 = n.bridge[0]; bridge.y = bridge.y0 = n.bridge[1];
        markBasin(); markRock(); newPlants();
        for (const [x, y, k] of pebSpots()) pebs.push({ x, y, tx: x, ty: y, hx: x, hy: y, k, z: 0, vz: 0, nx: 0, ny: 0, mv: false });
        for (let c = 0; c < M; c++) if (basin[c] === 2) { d[c] = Math.max(0, POOL.head - b[c]); wet[c] = 1; }
        for (let k = 0; k < 90; k++) for (let y = 1; y < CY - 1; y++) for (let x = 1; x < CX - 1; x++) { const c = y * CX + x; if (d[c] < .3 && y > 8 && y < 40 && x > 70 && x < 130) wet[c] += ((wet[c - 1] + wet[c + 1] + wet[c - CX] + wet[c + CX]) * .25 - wet[c]) * .5 - wet[c] * .03; }
        for (let i = 0; i < 3; i++) flies.push({ x: range(200, 1200), y: range(300, 800), vx: 0, vy: 0, tx: 683, ty: 500, w: 0, c: i, ph: rnd() * 6 });
      }
      const digSnd = sfx.hold({ type: 'noise', f: 900, vol: 0, kind: 'bandpass', q: .7 });
      const runSnd = sfx.hold({ type: 'noise', f: 620, vol: 0, kind: 'bandpass', q: .9 });

      /* ---------- 砂をほる ---------- */
      function dab(x, y, dep, k) {
        x = clamp(x, X0 + 30, X1 - 30); y = clamp(y, Y0 + 30, Y1 - 26);
        const rx = BX * k, ry = BY * k, Q = 1.62, x0 = Math.max(1, Math.floor((x - rx * Q - X0) / PX)), x1 = Math.min(NX - 2, Math.ceil((x + rx * Q - X0) / PX)), y0 = Math.max(1, Math.floor((y - ry * Q - Y0) / PX)), y1 = Math.min(NY - 2, Math.ceil((y + ry * Q - Y0) / PX));
        for (let j = y0; j <= y1; j++) {
          const dy = (Y0 + (j + .5) * PX - y) / ry;
          for (let i = x0; i <= x1; i++) {
            const dx = (X0 + (i + .5) * PX - x) / rx, n = j * NX + i, nz = NZ[((j * 3) & 127) * 128 + ((i * 3) & 127)], q = Math.sqrt(dx * dx + dy * dy) + (nz - .5) * .16;
            if (q > Q) continue; if (q < 1.3) dugT[(j >> 1) * CX + (i >> 1)] = t;
            if (q < 1) { const p = 1 - ss(.4, 1, q); let v = Math.min(r[n], -dep * p) - .28 * p; if (v < lim[n]) v = Math.min(r[n], lim[n]); if (v < r[n]) r[n] = v; }
            else if (r[n] > -4) { const v = 11 * Math.sin((q - 1) / (Q - 1) * Math.PI) * (.55 + nz * .9); if (v > r[n] && clay[n] < .1) r[n] += (v - r[n]) * .4; }
          }
        }
        slump(x0, y0, x1, y1, false);
        const a = x0 >> 1, c = y0 >> 1, e = Math.min(CX - 1, (x1 >> 1) + 1), f = Math.min(CY - 1, (y1 >> 1) + 1);
        bedRect(a, c, e, f); dirtyRect(a, c, e, f);
        for (const p of pebs) { const u = Math.hypot((p.tx - x) / rx, (p.ty - y) / ry); if (u < 1.12) { const an = Math.atan2(p.ty - y, p.tx - x) , w = 1.2 + (p.k % 3) * .06; p.tx = clamp(x + Math.cos(an) * rx * w, X0 + 16, X1 - 16); p.ty = clamp(y + Math.sin(an) * ry * w, Y0 + 20, Y1 - 12); p.away = true; } }
        for (const p of plants) { const u = Math.hypot((p.tx - x) / rx, (p.ty - y) / ry); if (u < 1.16) { const an = Math.atan2(p.ty - y, p.tx - x); p.tx = clamp(x + Math.cos(an) * rx * 1.26, X0 + 16, X1 - 16); p.ty = clamp(y + Math.sin(an) * ry * 1.26, Y0 + 30, Y1 - 6); p.away = true; for (const o of ponds) { const q = elq(o, p.tx, p.ty); if (q < 1.14) { const m = 1.16 / Math.max(.05, q); p.tx = clamp(o.x + (p.tx - o.x) * m, X0 + 16, X1 - 16); p.ty = clamp(o.y + (p.ty - o.y) * m, Y0 + 30, Y1 - 6); } } } }
      }
      // 急すぎる斜面はさらさらくずれる
      function slump(x0, y0, x1, y1, mark) {
        const mx = 3.9, my = 3.5;
        for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
          const n = y * NX + x; let hit = 0, e = r[n] - r[n + 1], m;
          if (e > mx || e < -mx) { m = (e > 0 ? e - mx : e + mx) * .3; const lo = m > 0 ? n : n + 1; if (r[lo] - Math.abs(m) > lim[lo]) { r[n] -= m; r[n + 1] += m; hit = Math.abs(m); } }
          e = r[n] - r[n + NX]; if (e > my || e < -my) { m = (e > 0 ? e - my : e + my) * .3; const lo = m > 0 ? n : n + NX; if (r[lo] - Math.abs(m) > lim[lo]) { r[n] -= m; r[n + NX] += m; hit += Math.abs(m); } }
          if (mark && hit > .06) { const a = x >> 1, b2 = y >> 1; bedRect(a, b2, Math.min(CX - 1, a + 1), Math.min(CY - 1, b2 + 1)); dirty.fill(1, b2 * CX + a, b2 * CX + Math.min(CX - 1, a + 2) + 1); if (b2 < CY - 2) { dirty.fill(1, (b2 + 1) * CX + a, (b2 + 1) * CX + Math.min(CX - 1, a + 2) + 1); } }
        }
      }
      // 流れのない溝には、砂がゆっくりもどる。流れている川は残る。掘りつくすほど早くもどるので、いつでもまた遊べる
      function settle() {
        const wait = lerp(15, 2.5, Math.min(1, dugPart * 1.5)), rate = lerp(1, 7, Math.min(1, dugPart * 1.5)) * 16 / 60, keep = 70 + 700 * Math.max(0, dugPart - .3);
        for (let k = 0; k < 8; k++) {
          const y = healRow; healRow = (healRow + 1) % CY; if (healRow === 0) { dugPart = dugCnt / M; dugCnt = 0; }
          for (let x = 0; x < CX; x++) {
            const c = y * CX + x, i = y * 2 * NX + x * 2, m = r[i] - tgt[i]; if (m < -9) dugCnt++; if (m > -.6 && m < 1 && (x + y & 7) !== 0 || m > -.4 && m < .7 || t - dugT[c] < wait || Math.abs(qx[c]) + Math.abs(qy[c]) > keep) continue;
            for (let k2 = 0; k2 < 4; k2++) { const n = i + (k2 & 1) + (k2 >> 1) * NX, e = tgt[n] - r[n], av = (r[Math.max(0, n - 1)] + r[Math.min(N - 1, n + 1)] + r[n < NX ? n : n - NX] + r[n >= N - NX ? n : n + NX]) * .25; r[n] += (e > 0 ? Math.min(e, rate) : Math.max(e, -rate * .5)) + (av - r[n]) * .3; }
            b[c] = (r[i] + r[i + 1] + r[i + NX] + r[i + NX + 1]) * .25 + PC[y] + (rock[c] ? 60 : 0); dirty[c] = 1;
          }
        }
      }
      // 石に当たったら、ふちに沿ってまわりこむ
      function around(x, y) {
        for (let i = 0; i < stones.length; i++) { const s = stones[i]; if (!s.on) continue; const R = s.r + 40, q = Math.hypot(x - s.x, (y - s.y) / .78); if (q < R) { const a = Math.atan2((y - s.y) / .78, x - s.x); return { i, a, R, x: s.x + Math.cos(a) * R, y: s.y + Math.sin(a) * R * .78 }; } }
        return { i: -1, a: 0, R: 0, x, y };
      }
      function carve(x, y, dep, k) {
        const p = around(x, y);
        if (p.i >= 0) {
          const s = stones[p.i];
          if (fin.stone === p.i) { let da = p.a - fin.ang; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU; const n = Math.ceil(Math.abs(da) * p.R / 16); for (let u = 1; u < n; u++) { const a = fin.ang + da * u / n; dab(s.x + Math.cos(a) * p.R, s.y + Math.sin(a) * p.R * .78, dep, k); } }
          else { s.wob = 1; sfx.tone({ f: 196, to: 150, dur: .1, type: 'triangle', vol: .12 }); }
        }
        fin.stone = p.i; fin.ang = p.a; dab(p.x, p.y, dep, k);
        // いずみや池のすぐそばまで来たら、あいだの砂がくずれてつながる
        for (const o of [POOL, ...ponds]) {
          const q = elq(o, p.x, p.y), far = o === POOL ? 1.8 : 1.55; if (q <= .95 || q > far) continue;
          const n = Math.ceil((q - .9) * o.ry / 14); for (let u = 1; u <= n; u++) { const m = mix(q, .9, u / n) / q, ex = o.x + (p.x - o.x) * m, ey = o.y + (p.y - o.y) * m; if (r[pidx(ex, ey)] > -8) dab(ex, ey, 24, .74); }
        }
      }
      function carveLine(x0, y0, x1, y1, dep, k) { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(L / 11)); for (let i = 1; i <= n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); if (inSand(x, y)) carve(x, y, dep, k); else fin.stone = -1; } }
      function throwSand(x, y, n, vx0, vy0, leaf) { for (let i = 0; i < n && grains.length < 130; i++) { const a = rnd() * TAU, s = range(30, 130); grains.push({ x: x + Math.cos(a) * 26, y: y + Math.sin(a) * 18, z: 4, vx: Math.cos(a) * s + vx0 * .12, vy: Math.sin(a) * s * .6 + vy0 * .1, vz: range(90, 230), r: range(1.6, 4.2) * (leaf ? 1.5 : 1), c: Math.floor(rnd() * 3) + (leaf || 0), t: 0 }); } }
      function splash(x, y, n, pow) { for (let i = 0; i < n && drops.length < 110; i++) { const a = rnd() * TAU, s = range(20, 120) * pow; drops.push({ x, y, z: 3, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .6, vz: range(100, 260) * Math.sqrt(pow), r: range(2.2, 5.5), t: 0 }); } }
      function ripple(x, y, amp, R) { const c = Math.floor((x - X0) / CS), e = Math.floor((y - Y0) / CS); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const X = c + i, Y = e + j; if (X < 1 || Y < 1 || X > CX - 2 || Y > CY - 2) continue; const n = Y * CX + X, q = Math.hypot(i, j) / R; if (q > 1 || d[n] < 2) continue; d[n] = Math.max(.5, d[n] + amp * Math.cos(q * Math.PI)); } }

      /* ---------- 水 ---------- */
      const G = 135;
      const edge = (q, sc, bc, e, dt) => { // となりとの水面の差で流れを速める（浅いほど重い）
        const s2 = b[e] + d[e], top = sc > s2 ? sc : s2, bed = bc > b[e] ? bc : b[e], he = top - bed; if (he <= .05) return 0;
        q += dt * G * he * (sc - s2); return q / (1 + dt * (1.5 + 2.4 / (he + .4) + .55 * (q < 0 ? -q : q) / (he * he + 6)));
      };
      function flow(dt) {
        const y0 = Math.max(0, ax.y0), y1 = Math.min(CY - 1, ax.y1);
        for (let y = y0; y <= y1; y++) { const down = y < CY - 1, z = rx1[y]; for (let x = rx0[y]; x <= z; x++) {
          const c = y * CX + x, dc = d[c], bc = b[c], sc = bc + dc;
          qx[c] = x < CX - 1 && (dc > 0 || d[c + 1] > 0) ? edge(qx[c], sc, bc, c + 1, dt) : 0;
          qy[c] = down && (dc > 0 || d[c + CX] > 0) ? edge(qy[c], sc, bc, c + CX, dt) : 0;
        } }
        for (let y = y0; y <= y1; y++) { const z = rx1[y]; for (let x = rx0[y]; x <= z; x++) {
          const c = y * CX + x, l = x > 0 ? qx[c - 1] : 0, u = y > 0 ? qy[c - CX] : 0, R = qx[c], D = qy[c];
          const o = ((R > 0 ? R : 0) + (D > 0 ? D : 0) - (l < 0 ? l : 0) - (u < 0 ? u : 0)) * dt;
          if (o > d[c] && o > 0) { const k = d[c] / o; if (R > 0) qx[c] = R * k; if (D > 0) qy[c] = D * k; if (l < 0) qx[c - 1] = l * k; if (u < 0) qy[c - CX] = u * k; }
        } }
        for (let y = y0; y <= y1; y++) { const z = rx1[y]; for (let x = rx0[y]; x <= z; x++) { const c = y * CX + x, v = d[c] + dt * ((x > 0 ? qx[c - 1] : 0) - qx[c] + (y > 0 ? qy[c - CX] : 0) - qy[c]); d[c] = v > 0 ? v : 0; } }
      }
      function water(dt) {
        // 湧き水: いずみの水面をいつも同じ高さに保とうとする
        let need = 0, cnt = 0; for (let y = 10; y < 28; y++) for (let x = 84; x < 118; x++) { const c = y * CX + x; if (basin[c] === 2) { const m = POOL.head - b[c] - d[c]; if (m > 0) need += m; cnt++; } }
        const cap = 4600 * clamp((150000 - vol) / 40000, 0, 1) * dt, give = Math.min(need * .5, cap); flowOut = lerp(flowOut, give / dt, .05);
        if (need > 0) for (let y = 10; y < 28; y++) for (let x = 84; x < 118; x++) { const c = y * CX + x; if (basin[c] === 2) { const m = POOL.head - b[c] - d[c]; if (m > 0) d[c] += m / need * give; } }
        const bc = cidx(POOL.x - 26, POOL.y - 30), bw = Math.sin(t * 9) * 1.3 + Math.sin(t * 5.3) * .8; for (let j = -1; j <= 2; j++) for (let i = -1; i <= 1; i++) if (d[bc + i + j * CX] > 4) d[bc + i + j * CX] += bw * .55;
        flow(dt / 2); flow(dt / 2);
        // しみこみ・ぬれた色・動いている範囲
        let nx0 = CX, nx1 = -1, ny0 = CY, ny1 = -1; vol = 0; // 行ごとに、水のある幅（+3マス）だけを計算する
        ex0.fill(999); ex1.fill(-1);
        for (let y = ax.y0; y <= ax.y1; y++) for (let x = rx0[y], z = rx1[y]; x <= z; x++) {
          const c = y * CX + x; let v = d[c]; if (v <= 0) { vx[c] = vy[c] = qx[c] = qy[c] = 0; continue; }
          if (!basin[c]) { const high = b[c] - PC[y] > -7; v -= (high ? 3.2 + (1 - wet[c]) * 5 : .5 + (1 - wet[c]) * 2.4) * dt; }
          if (y >= CY - 2) v -= 26 * dt;
          if (v < .03) v = qx[c] = qy[c] = 0; d[c] = v; vol += v;
          if (v > 0) {
            if (x < ex0[y]) ex0[y] = x; if (x > ex1[y]) ex1[y] = x;
            const iv = .5 / (v + 1.2), a = ((x > 0 ? qx[c - 1] : 0) + qx[c]) * iv, e = ((y > 0 ? qy[c - CX] : 0) + qy[c]) * iv;
            vx[c] += (clamp(a, -34, 34) - vx[c]) * .3; vy[c] += (clamp(e, -34, 34) - vy[c]) * .3; if (v > .4) wet[c] += (1 - wet[c]) * .12;
          }
        }
        for (let y = 0; y < CY; y++) {
          let l = 999, h = -1; for (let j = -2; j <= 2; j++) { const Y = y + j; if (Y < 0 || Y >= CY) continue; if (ex0[Y] < l) l = ex0[Y]; if (ex1[Y] > h) h = ex1[Y]; }
          if (h < 0) { rx0[y] = 1; rx1[y] = 0; continue; } rx0[y] = Math.max(0, l - 3); rx1[y] = Math.min(CX - 1, h + 3); if (y < ny0) ny0 = y; ny1 = y; if (rx0[y] < nx0) nx0 = rx0[y]; if (rx1[y] > nx1) nx1 = rx1[y];
        }
        if (ny1 < 0) { ax.x0 = ax.y0 = 0; ax.x1 = ax.y1 = 1; } else { ax.x0 = nx0; ax.x1 = nx1; ax.y0 = ny0; ax.y1 = ny1; }
        for (let k = 0; k < 25; k++) { // ぬれは少しずつ広がって、かわく（1コマ25行ずつ）
          const y = wetRow = (wetRow + 1) % CY; if (y < 1 || y > CY - 2) continue;
          for (let x = 1; x < CX - 1; x++) { const c = y * CX + x; if (d[c] > .4) continue; const m = (wet[c - 1] + wet[c + 1] + wet[c - CX] + wet[c + CX]) * .25; if (m < .004 && wet[c] < .004) { wet[c] = 0; continue; } wet[c] += (m - wet[c]) * .8 - wet[c] * .009; if (Math.abs(wet[c] - wetS[c]) > .025) dirty[c] = 1; }
        }
      }

      /* ---------- 道さがし（お手本と、舟の道） ---------- */
      function route(k, sx, sy, ex, ey, cost) { // k = 何マスを1つにまとめるか
        const w = Math.floor(CX / k), h = Math.floor(CY / k), u = CS * k, n = w * h, best = new Float64Array(n).fill(1e9), from = new Int32Array(n).fill(-1), heap = [];
        const id = (x, y) => clamp(Math.floor((y - Y0) / u), 0, h - 1) * w + clamp(Math.floor((x - X0) / u), 0, w - 1), s = id(sx, sy), e = id(ex, ey);
        const push = (v, i) => { let p = heap.length; heap.push([v, i]); while (p > 0) { const q = (p - 1) >> 1; if (heap[q][0] <= heap[p][0]) break; const z = heap[q]; heap[q] = heap[p]; heap[p] = z; p = q; } };
        const pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let p = 0; for (;;) { let q = p * 2 + 1; if (q >= heap.length) break; if (q + 1 < heap.length && heap[q + 1][0] < heap[q][0]) q++; if (heap[p][0] <= heap[q][0]) break; const z = heap[q]; heap[q] = heap[p]; heap[p] = z; p = q; } } return top; };
        best[s] = 0; push(0, s);
        while (heap.length) {
          const [v, i] = pop(); if (i === e) break; if (v > best[i]) continue; const x = i % w, y = (i / w) | 0;
          for (let j = -1; j <= 1; j++) for (let q = -1; q <= 1; q++) { if (!j && !q) continue; const X = x + q, Y = y + j; if (X < 1 || Y < 1 || X > w - 2 || Y > h - 2) continue; const m = Y * w + X, c = v + cost(X0 + (X + .5) * u, Y0 + (Y + .5) * u) * (j && q ? 1.41 : 1); if (c < best[m]) { best[m] = c; from[m] = i; push(c, m); } }
        }
        let p = []; for (let i = e; i >= 0; i = from[i]) { p.push([X0 + (i % w + .5) * u, Y0 + (((i / w) | 0) + .5) * u]); if (i === s) break; }
        p.reverse(); p[0] = [sx, sy]; p[p.length - 1] = [ex, ey]; if (p.length < 2) p = [[sx, sy], [ex, ey]];
        const sm = Math.round(5 / k) + 1; for (let z = 0; z < sm * 2; z++) p = p.map((a, i) => i === 0 || i === p.length - 1 ? a : [(p[i - 1][0] + a[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + a[1] * 2 + p[i + 1][1]) / 4]);
        return p;
      }
      const stoneNear = (x, y) => stones.some(s => s.on && Math.hypot(x - s.x, (y - s.y) / .78) < s.r + 44);
      const low = (x, y) => { const i = pidx(x, y); return r[i] < Math.max(-13, lim[i] + 4); };
      const isDug = (x, y) => low(x, y) || low(x - 22, y) || low(x + 22, y) || low(x, y - 18) || low(x, y + 18);
      function digRoute(p, fresh) { return route(3, POOL.x, POOL.y + 34, p.x, p.y, (x, y) => { if (stoneNear(x, y)) return 14; if (ponds.some(o => o !== p && elq(o, x, y) < 1.4)) return 9; if (fresh) return isDug(x, y) ? 3.2 : 1; return low(x, y) ? .35 : isDug(x, y) ? .7 : 1.7; }); }
      const needDig = (q, p) => elq(POOL, q[0], q[1]) >= .98 && elq(p, q[0], q[1]) >= .85 && !isDug(q[0], q[1]);
      function cut(path, i0, maxL) { const o = [path[i0]]; let L = 0; for (let i = i0 + 1; i < path.length && L < maxL; i++) { L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]); if ((i - i0) % 2 === 0 || i === path.length - 1 || L >= maxL) o.push(path[i]); } if (o.length < 2) o.push(path[Math.min(path.length - 1, i0 + 1)]); return { path: o.map(q => [Math.round(clamp(q[0], X0 + 34, X1 - 34)), Math.round(clamp(q[1], Y0 + 34, Y1 - 28))]), ms: Math.round(clamp(L * 3.6, 500, 3600)) }; }
      function seedHint() { // 池がみんな満ちたら、まだ眠っている種へ水を引く
        let D = 1e9, o = null; for (const p of plants) if (p.pond < 0 && !p.wet && !p.dead && !p.sleep) for (let y = 14; y < CY; y += 3) for (let x = 1; x < CX; x += 3) if (d[y * CX + x] > 5) { const X = X0 + x * CS, Y = Y0 + y * CS, q = Math.hypot(X - p.x, Y - p.y); if (q > 60 && q < D && !stoneNear((X + p.x) / 2, (Y + p.y) / 2)) { D = q; o = [[X, Y], [p.x, p.y]]; } }
        return o && D < 420 ? { path: o.map(q => [Math.round(clamp(q[0], X0 + 34, X1 - 34)), Math.round(clamp(q[1], Y0 + 34, Y1 - 28))]), ms: Math.round(clamp(D * 4, 500, 1800)) } : null;
      }
      function hint() {
        if (sweep) return null;
        const open = ponds.map((p, i) => ({ p, i, q: Math.hypot(p.x - POOL.x, p.y - POOL.y) - p.fill * 300 })).filter(o => !o.p.full).sort((a, c) => a.q - c.q);
        if (!open.length) { const p = ponds[bud.mode === 'party' && bud.pond === 0 ? 1 : 0]; return seedHint() || { path: [[p.x - 64, p.y - 10], [p.x, p.y + 14], [p.x + 64, p.y - 10]].map(q => [Math.round(q[0]), Math.round(q[1])]), ms: 700 }; } // 種もなければ、池の水をぱしゃぱしゃ
        for (const o of open) { const path = digRoute(o.p), k = path.findIndex(q => needDig(q, o.p)); if (k >= 0) return cut(path, Math.max(0, k - 2), 175); }
        if (waitT < 4 || waitT < 7 && open.some(o => o.p.rise > .004)) return null; // 道はできた。水が池へ向かうのを見守る
        const o = open.reduce((a, c) => c.p.rise < a.p.rise ? c : a), path = digRoute(o.p, true), k = path.findIndex(q => needDig(q, o.p)); // 届かない池へは新しい道
        return cut(path, k < 0 ? Math.floor(path.length * .2) : Math.max(0, k - 2), 2000);
      }

      /* ---------- ごほうび ---------- */
      function ride(k) {
        const p = ponds[k]; let path = route(2, bud.x, bud.y, p.x, p.y + 6, (x, y) => { const c = cidx(x, y); return rock[c] ? 60 : d[c] > 3 ? 1 + 8 / d[c] : 9; });
        const L = [0]; for (let i = 1; i < path.length; i++) L.push(L[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
        bud.mode = 'ride'; bud.path = path; bud.cum = L; bud.len = L[L.length - 1]; bud.s = 0; bud.pond = k; bud.t = 0;
        for (let i = 0; i < 4; i++) sfx.tone({ f: NOTE[i], dur: .3, delay: i * .09, type: 'triangle', vol: .13 });
      }
      function onPath(s) { const c = bud.cum; let i = 1; while (i < c.length - 1 && c[i] < s) i++; const u = clamp((s - c[i - 1]) / Math.max(1e-3, c[i] - c[i - 1]), 0, 1); return [lerp(bud.path[i - 1][0], bud.path[i][0], u), lerp(bud.path[i - 1][1], bud.path[i][1], u)]; }
      function arrive() {
        const p = ponds[bud.pond]; p.done = true; p.bloom = .001; doneCount++; bud.mode = 'party'; bud.t = 0; bud.joy = 1; finale = doneCount >= ponds.length ? 9 : 0;
        api.spark(p.x, p.y - 40); ripple(p.x, p.y, 9, 8); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; splash(p.x + Math.cos(a) * 66, p.y + Math.sin(a) * 40, 3, 1.3); }
        for (let i = 0; i < 9; i++) sfx.tone({ f: NOTE[[0, 2, 3, 5, 3, 5, 6, 7, 5][i]], dur: .55, delay: i * .085, type: i % 2 ? 'sine' : 'triangle', vol: .13 });
        sfx.noise({ f: 700, to: 2400, dur: .5, vol: .09, kind: 'bandpass' });
        for (const q of plants) { const u = Math.hypot(q.x - p.x, q.y - p.y); if (q.pond === bud.pond) q.wait = .1 + u / 420 * .8; else if (finale > 0) q.wait = .5 + u / 700; }
      }
      function startSweep() {
        rounds++; let n = layoutNo; while (n === layoutNo) n = Math.floor(rnd() * LAYOUTS.length); layoutNo = n;
        const T = buildTarget(LAYOUTS[n]); sweep = { x: X0 - 40, next: T, col: 0, spots: null }; for (const p of T.ponds) p.x = p.x;
        ponds = T.ponds; const all = stones; stones = all.concat(T.stones); bridge.x0 = bridge.x; bridge.y0 = bridge.y; bridge.nx = T.bridge[0]; bridge.ny = T.bridge[1]; bridge.u = 0;
        for (const p of plants) p.dead = true; const keep = plants; plants = []; const bx = bridge.x, by = bridge.y; bridge.x = bridge.nx; bridge.y = bridge.ny; newPlants(); bridge.x = bx; bridge.y = by; for (const p of plants) p.sleep = true; plants = keep.concat(plants);
        const live = stones; stones = T.stones; const sp = pebSpots(); stones = live; pebs.forEach((p, i) => { const q = sp[i % sp.length]; p.nx = q[0]; p.ny = q[1]; p.mv = true; });
        sfx.noise({ f: 500, to: 1500, dur: 2.6, vol: .1, kind: 'bandpass', attack: .8 }); for (let i = 0; i < 5; i++) sfx.tone({ f: NOTE[4 - i] / 2, dur: .6, delay: i * .3, vol: .07 });
      }
      function stepSweep(dt) {
        const s = sweep, w = 150; s.x += dt * 430; const f = s.x, T = s.next;
        const c0 = Math.max(0, Math.floor((f - w - X0) / PX) - 4), c1 = Math.min(NX - 1, Math.floor((f - X0) / PX));
        for (; s.col <= c1; s.col++) for (let y = 0; y < NY; y++) { const i = y * NX + s.col; old[i] = r[i]; }
        for (let x = c0; x <= c1; x++) { const u = clamp((f - X0 - x * PX) / w, 0, 1), e = ss(0, 1, u), bump = Math.sin(u * Math.PI) * 13; for (let y = 0; y < NY; y++) { const i = y * NX + x, edge = Math.min(1, y / 8, (NY - 1 - y) / 8), pl = lim[i] < -DMAX + .1 ? 1 : .35; r[i] = old[i] + (tgt[i] - old[i]) * e + bump * edge * pl; clay[i] += (clayT[i] - clay[i]) * (u >= 1 ? 1 : .12); } }
        const a = c0 >> 1, e = c1 >> 1;
        if (e >= a) { bedRect(a, 0, e, CY - 1); dirtyRect(a, 0, e, CY - 1); for (let y = 0; y < CY; y++) for (let x = a; x <= e; x++) { const c = y * CX + x; if (elq(POOL, X0 + (x + .5) * CS, Y0 + (y + .5) * CS) < 1.05) { d[c] = Math.min(d[c], Math.max(0, POOL.head + 1 - b[c])); continue; } d[c] *= .7; if (d[c] < .3) d[c] = 0; wet[c] *= .93; } }
        for (const o of stones) { const isNew = T.stones.includes(o); if (isNew && !o.on && f - w * .6 > o.x) { o.on = true; o.s = .01; } if (!isNew && o.on && f - 30 > o.x) { o.on = false; } }
        for (const p of pebs) if (p.mv && f - 40 > p.x) { p.mv = false; p.away = false; p.tx = p.hx = p.nx; p.ty = p.hy = p.ny; p.vz = 260; p.z = 1; }
        for (const p of plants) { if (p.dead && f - 20 > p.x) p.fade = true; if (p.sleep && f - w > p.x) p.sleep = false; }
        for (const o of boats) if (f - 30 > o.x) o.fade = true;
        if (rnd() < .8) { const y = range(Y0 + 30, Y1 - 20); if (f - 50 > X0 && f < X1) throwSand(f - 60, y, 2, 240, 0); }
        if (f - w > X1 + 10) { stones = T.stones; for (const o of stones) o.on = true; plants = plants.filter(p => !p.dead); markBasin(); markRock(); sweep = null; doneCount = 0; disturbed = false; dug = 0; bridge.x = bridge.nx; bridge.y = bridge.ny; bridge.u = 1; }
      }

      /* ---------- 毎コマ ---------- */
      function update(dt) {
        t += dt; touchIdle = fin.on ? 0 : touchIdle + dt; waitT = fin.on ? 0 : waitT + dt; joy = Math.max(0, joy - dt); finale = Math.max(0, finale - dt);
        if (sweep) stepSweep(dt);
        water(dt);
        if (disturbed && !sweep) { slump(0, slumpRow, NX - 1, Math.min(NY - 1, slumpRow + 25), true); slumpRow = (slumpRow + 25) % NY; settle(); }
        // 指の音
        fin.speed *= .86; digSnd.set({ vol: fin.on && fin.dig ? clamp(fin.speed / 9000, 0, .1) : 0, f: 700 + clamp(fin.speed, 0, 2400) * .35 }); runSnd.set({ vol: clamp((flowOut - 60) / 60000, 0, .05), f: 520 + Math.sin(t * 2.3) * 90 + Math.sin(t * 5.1) * 50 });
        // 池
        ponds.forEach((p, k) => {
          if (sweep) return; let s = 0; for (const c of p.cells) s += clamp(d[c] / Math.max(4, p.A - 14.5 - b[c]), 0, 1); { const f = (s / p.cells.length - p.fill) * .1; p.fill += f; p.rise += (f * 60 - p.rise) * .05; }
          const st = Math.floor(p.fill * 6); if (st > p.note) { p.note = st; sfx.tone({ f: NOTE[Math.min(st, 5)] / 2, to: NOTE[Math.min(st, 5)], dur: .16, vol: .14 }); }
          if (!p.full && p.fill > .93) { p.full = true; bud.queue.push(k); joy = 1.4; }
          if (p.bloom > 0) p.bloom = Math.min(1, p.bloom + dt * .8);
          p.lot += ((p.bloom > 0 ? 1 : 0) - p.lot) * .06;
        });
        // 花と芽
        for (const p of plants) {
          p.x += (p.tx - p.x) * .2; p.y += (p.ty - p.y) * .2;
          if (p.fade) { p.g = Math.max(0, p.g - dt * 2.2); p.b = Math.max(0, p.b - dt * 3); continue; } if (p.sleep || p.dead) continue;
          let g = 0, bl = 0; if (p.pond >= 0) { const o = ponds[p.pond], f = o.fill; g = f > .06 + p.ord * .35 ? .35 + .5 * ss(.3, .95, f) : 0; bl = f > .7 ? .22 : 0; if (o.bloom > 0) { if (p.wait > 0) p.wait -= dt; else { g = 1; bl = 1; } } }
          else { const w = wet[cidx(p.x, p.y)]; if (w > .3 || p.wet) { p.wet = true; g = 1; } bl = p.g > .85 ? 1 : 0; if (finale > 0 && doneCount >= ponds.length) { if (p.wait > 0) p.wait -= dt; else { p.wet = true; g = 1; } } }
          if (g > .3 && p.g < .02 && !p.pop) { p.pop = true; sfx.tone({ f: NOTE[Math.floor(p.ph) % 5] * 1, to: NOTE[Math.floor(p.ph) % 5] * 1.5, dur: .08, vol: .06 }); }
          p.g += clamp(g - p.g, -dt * .5, dt * (g === 1 ? 2.4 : .9)); p.bv += (bl - p.b) * 150 * dt - p.bv * 11 * dt; p.b += p.bv * dt;
        }
        if (!sweep) plants = plants.filter(p => !(p.fade && p.g <= 0));
        for (const p of pebs) { const k = p.z > 0 ? .07 : .28; p.x += (p.tx - p.x) * k; p.y += (p.ty - p.y) * k; if (p.z > 0 || p.vz > 0) { p.vz -= 760 * dt; p.z += p.vz * dt; if (p.z <= 0) { p.z = 0; p.vz = 0; } } }
        if (!sweep) for (const L of [plants, pebs]) for (const p of L) if (p.away) { const i = pidx(p.hx, p.hy); if (r[i] > tgt[i] - 4 && t - dugT[cidx(p.hx, p.hy)] > 3) { p.away = false; p.tx = p.hx; p.ty = p.hy; } } // 溝が消えたら元の場所へ
        for (const s of stones) { s.wob = Math.max(0, s.wob - dt * 1.8); const a = s.on ? 1 : 0; if (s.s !== a) { const was = s.s > .5; s.s = clamp(s.s + (a - s.s) * .1 + (a ? .004 : -.004), 0, 1); if ((s.s > .5) !== was) markRock(); } }
        if (bridge.u < 1) { bridge.u = Math.min(1, bridge.u + dt / 2.4); const u = api.smooth(bridge.u); bridge.x = lerp(bridge.x0, bridge.nx, u); bridge.y = lerp(bridge.y0, bridge.ny, u); }
        bridge.wob = Math.max(0, bridge.wob - dt * 1.5);
        { const near = bud.mode === 'ride' && Math.abs(bud.x - bridge.x) < 150 && bud.y > bridge.y - 190 && bud.y < bridge.y + 100; bridge.open += ((near ? 1 : 0) - bridge.open) * (near ? .12 : .06); }
        updateBuddy(dt); updateBoats(dt); updateBits(dt);
        // 遊びのくぎり: 池をぜんぶ満たした後、または花が咲いてしばらく触らなかったとき
        if (!sweep && bud.mode === 'home' && !bud.queue.length && !fin.on) {
          if (doneCount >= ponds.length && finale <= 0) startSweep(); else if (doneCount > 0 && touchIdle > 16) startSweep(); else if (disturbed && touchIdle > 45) startSweep();
        }
      }
      function updateBuddy(dt) {
        const o = bud; o.t += dt; const hx = POOL.x + 26 + Math.sin(t * .7) * 7, hy = POOL.y + 14 + Math.sin(t * .9) * 3;
        let lx, ly; if (fin.on) { lx = (fin.x - o.x) / 260; ly = (fin.y - o.y) / 260; } else if (o.mode === 'ride') { const n = onPath(o.s + 60); lx = (n[0] - o.x) / 60; ly = (n[1] - o.y) / 60; } else { const p = flowOut > 200 ? ponds.reduce((a, q) => !q.done && q.fill > .05 && (!a || q.fill > a.fill) ? q : a, null) : null; if (p) { lx = (p.x - o.x) / 400; ly = .8; } else { lx = Math.sin(t * .5) * .8; ly = .35 + Math.sin(t * .8) * .4; } }
        o.lx += (clamp(lx, -1, 1) - o.lx) * .14; o.ly += (clamp(ly, -1, 1) - o.ly) * .14;
        o.joy += ((o.mode === 'party' || o.mode === 'ride' || o.mode === 'hop' || joy > 0 ? 1 : 0) - o.joy) * .12; o.jump = Math.max(0, o.jump - dt * 1.9);
        if (o.mode === 'home') { o.x += (hx - o.x) * .1; o.y += (hy - o.y) * .1; o.tilt = Math.sin(t * 1.5) * .045; o.boat += (1 - o.boat) * .12; if (o.queue.length && o.t > .7 && !sweep) ride(o.queue.shift()); }
        else if (o.mode === 'ride') {
          const v = 215 * Math.min(1, .25 + o.t * .9) * clamp((o.len - o.s) / 60, .35, 1), px = o.x, py = o.y; o.s = Math.min(o.len, o.s + v * dt); const q = onPath(o.s); o.x = q[0]; o.y = q[1];
          o.tilt += (clamp((o.x - px) / dt / 700, -.3, .3) + Math.sin(t * 7) * .05 - o.tilt) * .12;
          if (rnd() < .5) drops.length < 110 && drops.push({ x: o.x + range(-46, 46), y: o.y + 6, z: 2, vx: range(-60, 60), vy: range(-30, 40), vz: range(50, 150), r: range(2, 4.5), t: 0 });
          ripple(o.x, o.y, .5, 4);
          if (o.s >= o.len - .5) arrive();
        } else if (o.mode === 'party') {
          const p = ponds[o.pond]; o.x += (p.x + Math.sin(o.t * 1.6) * 16 - o.x) * .08; o.tilt = Math.sin(o.t * 5) * .1; const n = Math.floor(o.t / .62); if (n !== o.hopN && o.t < 3.4) { o.hopN = n; o.jump = 1; ripple(o.x, o.y, 2.6, 5); }
          if (o.t > (finale > 0 ? 6.2 : 3.8)) { if (boats.length < 9) boats.push({ x: o.x, y: o.y, vx: 0, vy: 0, k: 0, s: .92, tilt: 0, z: 0, moor: o.pond, t: 0, hop: 0, st: 0 }); o.mode = 'hop'; o.t = 0; o.x0 = o.x; o.y0 = o.y; o.boat = 0; }
        } else { // ぴょんぴょんといずみへもどる
          const u = Math.min(1, o.t / 1.9), n = Math.min(2, Math.floor(u * 3)); if (n !== o.hopN) { o.hopN = n; sfx.tone({ f: NOTE[n], to: NOTE[n + 2], dur: .14, vol: .1 }); }
          o.x = lerp(o.x0, hx, u); o.y = lerp(o.y0, hy, u); o.tilt = 0; if (u > .7) o.boat += (1 - o.boat) * .16; if (u >= 1) { o.mode = 'home'; o.t = 0; ripple(o.x, o.y, 3, 6); splash(o.x, o.y + 6, 9, .7); }
        }
      }
      function updateBoats(dt) {
        boatT += dt; if (flowOut > 420 && boatT > 4.2 && !sweep && boats.filter(o => o.moor < 0).length < 4 && bud.mode !== 'ride') { boatT = 0; boats.push({ x: POOL.x - 44, y: POOL.y + 26, vx: 0, vy: 30, k: 1 + Math.floor(rnd() * 3), s: .05, tilt: 0, z: 0, moor: -1, t: 0, hop: 1, st: 0 }); sfx.tone({ f: 660, to: 990, dur: .12, vol: .09 }); }
        for (const o of boats) {
          o.t += dt; o.hop = Math.max(0, o.hop - dt * 2); if (o.fade) { o.s -= dt * 1.6; continue; } o.s += ((o.moor >= 0 ? .92 : .56) - o.s) * .08;
          const c = cidx(o.x, o.y), w = d[c];
          if (w > 1.5) {
            const e = (dx, dy) => { const q = cidx(o.x + dx, o.y + dy); return Math.min(5, d[q]); };
            const gx = e(26, 0) - e(-26, 0), gy = e(0, 24) - e(0, -24); let ux = vx[c] * CS * 1.15 + gx * 15, uy = vy[c] * CS * 1.15 + gy * 15;
            for (const p of ponds) { const q = elq(p, o.x, o.y); if (q < .95) { ux = ux * .35 - (o.y - p.y) * .35 - (o.x - p.x) * .12 * (q > .5 ? 2 : -1); uy = uy * .35 + (o.x - p.x) * .3 - (o.y - p.y) * .12 * (q > .5 ? 2 : -1); if (o.moor < 0 && o.t > 24) o.fade = true; } }
            if (o.moor < 0 && elq(POOL, o.x, o.y) < .95) uy += 34;
            for (const q of boats) if (q !== o) { const X = o.x - q.x, Y = o.y - q.y, D = Math.hypot(X, Y); if (D < 74 && D > .1) { ux += X / D * (74 - D) * 1.6; uy += Y / D * (74 - D) * 1.3; } }
            if (bud.mode === 'party' || bud.mode === 'ride') { const X = o.x - bud.x, Y = o.y - bud.y, D = Math.hypot(X, Y); if (D < 100 && D > .1) { ux += X / D * (100 - D) * 3; uy += Y / D * (100 - D) * 2.4; } }
            o.vx += (clamp(ux, -230, 230) - o.vx) * .09; o.vy += (clamp(uy, -230, 230) - o.vy) * .09; o.st = Math.hypot(o.vx, o.vy) < 12 && o.moor < 0 ? o.st + dt : 0;
          } else { o.vx *= .86; o.vy *= .86; o.st += dt; }
          if (o.st > 14 && o.moor < 0) o.fade = true;
          const nx = clamp(o.x + o.vx * dt, X0 + 24, X1 - 24), ny = clamp(o.y + o.vy * dt, Y0 + 30, Y1 - 20); if (d[cidx(nx, o.y)] > 1.2 || w < 1.5) o.x = nx; else o.vx *= -.3; if (d[cidx(o.x, ny)] > 1.2 || w < 1.5) o.y = ny; else o.vy *= -.3;
          o.tilt += (clamp(o.vx / 520, -.4, .4) + Math.sin(t * 3 + o.k * 2) * .06 - o.tilt) * .1;
        }
        for (let i = boats.length - 1; i >= 0; i--) if (boats[i].s <= .02 && boats[i].fade) boats.splice(i, 1);
      }
      function updateBits(dt) {
        for (let i = grains.length - 1; i >= 0; i--) { const o = grains[i]; o.t += dt; o.vz -= 620 * dt; o.z += o.vz * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.z < 0) grains.splice(i, 1); }
        for (let i = drops.length - 1; i >= 0; i--) { const o = drops[i]; o.t += dt; o.vz -= 620 * dt; o.z += o.vz * dt; o.x += o.vx * dt; o.y += o.vy * dt; if (o.z < 0) drops.splice(i, 1); }
        // 流れにのる白い筋
        const span = (ax.x1 - ax.x0 + 1), hs = (ax.y1 - ax.y0 + 1); for (let k = 0; k < 6 && flecks.length < 110; k++) { const x = ax.x0 + Math.floor(rnd() * span), y = ax.y0 + Math.floor(rnd() * hs), c = y * CX + x; if (d[c] > 2 && Math.hypot(vx[c], vy[c]) > 4) flecks.push({ x: X0 + (x + rnd()) * CS, y: Y0 + (y + rnd()) * CS, vx: vx[c] * CS, vy: vy[c] * CS, t: 0, life: range(.5, 1.2), w: range(1.4, 3.4) }); }
        for (let i = flecks.length - 1; i >= 0; i--) { const o = flecks[i], c = cidx(o.x, o.y); o.t += dt; if (o.t > o.life || d[c] < .8) { flecks.splice(i, 1); continue; } o.vx += (vx[c] * CS - o.vx) * .25; o.vy += (vy[c] * CS - o.vy) * .25; o.x += o.vx * dt; o.y += o.vy * dt; }
        if (glints.length < 9 && rnd() < .16) { const x = ax.x0 + Math.floor(rnd() * span), y = ax.y0 + Math.floor(rnd() * hs), c = y * CX + x; if (d[c] > 5) glints.push({ x: X0 + x * CS, y: Y0 + y * CS, t: 0, s: range(7, 15) }); }
        for (let i = glints.length - 1; i >= 0; i--) { glints[i].t += dt * 1.7; if (glints[i].t > 1) glints.splice(i, 1); }
        for (const f of flies) { f.w -= dt; if (f.w <= 0) { f.w = range(2, 4.5); const op = plants.filter(p => p.b > .8); if (op.length && rnd() < .85) { const p = op[Math.floor(rnd() * op.length)]; f.tx = p.x; f.ty = p.y - p.h - 14; } else { f.tx = range(160, 1240); f.ty = range(230, 880); } } const X = f.tx - f.x, Y = f.ty - f.y, D = Math.hypot(X, Y) + 1, v = Math.min(130, D * 1.6); f.vx += (X / D * v + Math.sin(t * 3 + f.ph) * 34 - f.vx) * .05; f.vy += (Y / D * v + Math.cos(t * 4 + f.ph) * 30 - f.vy) * .05; f.x += f.vx * dt; f.y += f.vy * dt; }
      }

      /* ---------- 格子を絵にする ---------- */
      function shadeCell(cx, cy) {
        for (let y = cy * 2; y < cy * 2 + 2; y++) for (let x = cx * 2; x < cx * 2 + 2; x++) {
          const i = y * NX + x, v = r[i], l = r[x > 0 ? i - 1 : i], e = r[x < NX - 1 ? i + 1 : i], u = r[y > 0 ? i - NX : i], w = r[y < NY - 1 ? i + NX : i];
          const gx = (e - l) / 6.2, gy = (w - u) / 6.2, lum = (.5 * gx + .58 * gy + .64) / Math.sqrt(1 + gx * gx + gy * gy) / .64 - 1;
          let oc = 0; for (let k = 1; k <= 5; k++) { const a = x - k * 2, z = y - k * 2; if (a < 0 || z < 0) break; const q = r[z * NX + a] - v - k * 7.4; if (q > oc) oc = q; }
          const shd = oc > 7 ? 1 : oc / 7; sh[i] = shd;
          const ox = x & 1 ? 1 : -1, oy = y & 1 ? 1 : -1, c = cy * CX + cx, c1 = cx + ox < 0 || cx + ox >= CX ? c : c + ox, c2 = cy + oy < 0 || cy + oy >= CY ? c : c + oy * CX, c3 = c2 + (c1 - c);
          const we = (wet[c] * 9 + wet[c1] * 3 + wet[c2] * 3 + wet[c3]) / 16;
          // かわいた砂は透明（下の細かい絵が見える）。そこへ 粘土色→ぬれ→明暗 を重ねる
          let A = clay[i] * .5, R = 186 * A, Gc = 190 * A, B = 172 * A;
          let a = .62 * ss(.02, .8, we); R = R * (1 - a) + 142 * a; Gc = Gc * (1 - a) + 92 * a; B = B * (1 - a) + 44 * a; A = A + a - A * a;
          let dk = (lum < 0 ? -lum * .86 : 0); dk = 1 - (1 - dk) * (1 - .44 * shd); dk += v < 0 ? Math.min(.16, -v * .005) : 0; dk = .7 * (1 - Math.exp(-dk * 1.25));
          if (dk > .012) { R = R * (1 - dk) + 118 * dk; Gc = Gc * (1 - dk) + 64 * dk; B = B * (1 - dk) + 26 * dk; A = A + dk - A * dk; }
          a = lum > 0 ? Math.min(.72, lum * 1.5) * (1 - shd) * (1 - .7 * we) : 0; if (a > .01) { R = R * (1 - a) + 255 * a; Gc = Gc * (1 - a) + 244 * a; B = B * (1 - a) + 206 * a; A = A + a - A * a; }
          sR[i] = R; sG[i] = Gc; sB[i] = B; sA[i] = A; cR[i] = R; cG[i] = Gc; cB[i] = B; cA[i] = A; cE[i] = v * K / PX;
        }
      }
      function paintField() {
        // 水のあるマスとその隣（岸の線をなめらかに出すため、隣のマスにも水面の高さを延ばす）
        for (let c = 0; c < M; c++) { wmP[c] = wm[c]; wm[c] = 0; }
        const y0 = ax.y0, y1 = ax.y1;
        for (let y = y0; y <= y1; y++) for (let x = rx0[y]; x <= rx1[y]; x++) { const c = y * CX + x; if (d[c] > .35) { wm[c] = 2; S[c] = b[c] + d[c]; } }
        for (let y = y0; y <= y1; y++) for (let x = rx0[y]; x <= rx1[y]; x++) {
          const c = y * CX + x; if (wm[c]) continue; let s = 0, n = 0, ux = 0, uy = 0;
          for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= CX || Y >= CY) continue; const e = Y * CX + X; if (wm[e] === 2 && d[e] > .7) { s += S[e]; ux += vx[e]; uy += vy[e]; n++; } }
          if (n) { wm[c] = 1; S[c] = s / n; vx[c] = ux / n; vy[c] = uy / n; }
        }
        for (let y = 0; y < CY; y++) for (let x = 0; x < CX; x++) { const c = y * CX + x; if (dirty[c]) { dirty[c] = 0; wetS[c] = wet[c]; shadeCell(x, y); touch(x, y); } else if (wmP[c] && !wm[c]) { for (let k = 0; k < 4; k++) { const i = (y * 2 + (k >> 1)) * NX + x * 2 + (k & 1); cR[i] = sR[i]; cG[i] = sG[i]; cB[i] = sB[i]; cA[i] = sA[i]; cE[i] = r[i] * K / PX; } touch(x, y); } }
        const P1 = (t * 1.25) % 1, P2 = (t * 1.25 + .5) % 1, W1 = 1 - Math.abs(1 - 2 * P1), W2 = 1 - W1, o1 = (P1 - .5) * 4.5, o2 = (P2 - .5) * 4.5, drift = t * 5, kE = K / PX;
        for (let y = y0; y <= y1; y++) for (let x = rx0[y]; x <= rx1[y]; x++) {
          const c = y * CX + x; if (!wm[c]) continue; touch(x, y);
          const dc = d[c], inner = dc > 1.2 && x > 0 && x < CX - 1 && y > 0 && y < CY - 1 && wm[c - 1] === 2 && wm[c + 1] === 2 && wm[c - CX] === 2 && wm[c + CX] === 2, Sc = S[c], ux0 = vx[c] * 9, uy0 = vy[c] * 9, v0 = dc > 1.43 ? 1 : dc * .7;
          for (let k = 0; k < 4; k++) {
            const px = x * 2 + (k & 1), py = y * 2 + (k >> 1), i = py * NX + px, ox = k & 1 ? 1 : -1, oy = k > 1 ? CX : -CX;
            let c1 = c + ox, c2 = c + oy; if (x + ox < 0 || x + ox >= CX || wm[c1] === 0) c1 = c; if (c2 < 0 || c2 >= M || wm[c2] === 0) c2 = c; let c3 = c2 + (c1 - c); if (wm[c3] === 0) c3 = c;
            const S1 = S[c1], S2 = S[c2], s = (Sc * 9 + S1 * 3 + S2 * 3 + S[c3]) * .0625, sd = r[i]; let dep = s - PL[py] - sd; if (inner && dep < dc * .5) dep = dc * .5;
            if (dep < .25) { cR[i] = sR[i]; cG[i] = sG[i]; cB[i] = sB[i]; cA[i] = sA[i]; cE[i] = sd * kE; continue; }
            const ux = (ux0 + vx[c1] * 3 + vx[c2] * 3 + vx[c3]) * .0625, uy = (uy0 + vy[c1] * 3 + vy[c2] * 3 + vy[c3]) * .0625, sp = Math.sqrt(ux * ux + uy * uy), shd = sh[i];
            const n = NZ[(((py * 2 - uy * o1 + drift) & 127) << 7) | ((px * 2 - ux * o1) & 127)] * W1 + NZ[(((py * 2 - uy * o2 + 61) & 127) << 7) | ((px * 2 - ux * o2 + 37 + drift) & 127)] * W2;
            // 水面の傾き → 光
            let li = ((S1 - Sc) * ox + (oy > 0 ? S2 - Sc : Sc - S2)) * .09; li = (li < -.16 ? -.16 : li > .2 ? .2 : li) + 1.02 + (n - .5) * .75 - shd * .24;
            const j = (dep > 60 ? 240 : (dep * 4) | 0) * 4; let R = WC[j] * li, Gc = WC[j + 1] * li, B = WC[j + 2] * li, a = WC[j + 3];
            if (inner && a < .84) a += (.84 - a) * Math.min(1, (dc - 1.2) * .4);
            if (dep < 4) { const m = (v0 * 9 + (d[c1] > 1.43 ? 1 : d[c1] * .7) * 3 + (d[c2] > 1.43 ? 1 : d[c2] * .7) * 3 + (d[c3] > 1.43 ? 1 : d[c3] * .7)) * .0625; if (dep < 1.36) a *= (dep - .25) * .9; a *= m + (1 - m) * dep * .25; }
            // 白い光の筋と、岸や早瀬の泡
            const fall = Math.abs(S1 - Sc) + Math.abs(S2 - Sc); let f = fall > 1.2 ? Math.min(.55, (fall - 1.2) * .16) * (.45 + n) : 0; if (n > .56) { const e = n > .7 ? 1 : (n - .56) * 7.143; f += e * e * (3 - 2 * e) * (.2 + (sp > 14 ? .42 : sp * .03)); }
            if (dep < 3.2) { const e = 1 - Math.abs(dep - 1.5) * .588; if (e > 0) f += e * (.34 + n * .4); } if (sp > 15) f += (sp - 15) * .03 * n;
            if (f > 0) { if (f > .85) f = .85; f *= 1 - shd * .3; R += (255 - R) * f; Gc += (255 - Gc) * f; B += (255 - B) * f; if (f > a) { a += f * .5; if (a > .96) a = .96; } }
            if (R > 255) R = 255; if (Gc > 255) Gc = 255; if (B > 255) B = 255;
            const q = 1 - a; cR[i] = sR[i] * q + R * a; cG[i] = sG[i] * q + Gc * a; cB[i] = sB[i] * q + B * a; cA[i] = sA[i] * q + a; cE[i] = (s - PL[py]) * kE;
          }
        }
        // ななめ上から見た形に直す: 手前から奥へ、高さの分だけ上へずらして埋める
        // （変わった行の前後だけ。斜面は slump でなだらかなので、行の順は入れかわらない）
        let lo = NX, hi = -1;
        for (let x = 0; x < NX; x++) {
          const a0 = colLo[x >> 1], b0 = colHi[x >> 1]; if (b0 < a0) continue; if (x < lo) lo = x; hi = x;
          const top = Math.max(0, a0 * 2 - 3), bot = Math.min(NY - 1, b0 * 2 + 4); let ia = bot * NX + x, ya = bot - cE[ia], row = bot === NY - 1 ? NY - 1 : Math.min(NY - 1, Math.floor(ya));
          while (row > ya && row >= 0) { put(row * NX + x, ia, ia, 0); row--; }
          for (let y = bot - 1; y >= top && row >= 0; y--) { const i = y * NX + x, yb = y - cE[i]; if (row >= yb) { const inv = ya - yb > .001 ? 1 / (ya - yb) : 1; do { const u = (ya - row) * inv; put(row * NX + x, ia, i, u < 0 ? 0 : u > 1 ? 1 : u); row--; } while (row >= yb && row >= 0); } ya = yb; ia = i; }
          if (top === 0) while (row >= 0) { put(row * NX + x, ia, ia, 0); row--; }
        }
        colLo.fill(999); colHi.fill(-1);
        if (hi >= lo) fg.putImageData(img, 0, 0, lo, 0, hi - lo + 1, NY);
      }
      function put(o, a, e, u) { const v = 1 - u, A = cA[a] * v + cA[e] * u; o *= 4; if (A < .004) { out[o + 3] = 0; return; } const k = 1 / A; out[o] = (cR[a] * v + cR[e] * u) * k; out[o + 1] = (cG[a] * v + cG[e] * u) * k; out[o + 2] = (cB[a] * v + cB[e] * u) * k; out[o + 3] = A * 255; }

      /* ---------- 描く ---------- */
      function drawPlant(g, p) {
        if (p.g < .02) return; const y = lift(p.x, p.y), sway = Math.sin(t * 1.7 + p.ph + p.x * .01) * (2 + 3 * p.g), gr = p.g, hh = p.h * (.25 + .75 * gr), sc = Math.min(1, gr * 2.4);
        g.fillStyle = 'rgba(96,54,18,.2)'; g.beginPath(); g.ellipse(p.x + 6, y + 2, 13 * sc, 5 * sc, 0, 0, TAU); g.fill();
        const tx = p.x + sway, ty = y - hh; g.strokeStyle = '#5da447'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, y); g.quadraticCurveTo(p.x, y - hh * .6, tx, ty); g.stroke();
        for (const k of [-1, 1]) { const l = 13 * sc, ly = y - hh * (gr < .5 ? .95 : .3), a = k * (.75 + Math.sin(t * 1.7 + p.ph) * .06); g.fillStyle = k < 0 ? '#8fcf5f' : '#6db44c'; g.beginPath(); g.ellipse(p.x + (gr < .5 ? sway : sway * .3) + Math.sin(a) * l, ly - Math.cos(a) * l * .7, l, 5 * sc, a - Math.PI / 2, 0, TAU); g.fill(); }
        if (p.b > .03) { const s = 62 * p.b * (p.pond < 0 ? .62 : .86); g.drawImage(FLOWER[p.kind], tx - s / 2, ty - s * .52, s, s); }
      }
      function drawStone(g, s) { if (s.s < .02) return; const k = s.r / 60, w = Math.sin(s.wob * 16) * s.wob * .06, y = lift(s.x, s.y) * 0 + s.y; g.save(); g.translate(s.x, y); g.beginPath(); g.rect(-160, -200, 320, 200 + s.r * 1.1); g.clip(); g.translate(0, (1 - s.s) * s.r * 1.2); g.rotate(w); g.scale(k, k * (.4 + .6 * s.s)); g.drawImage(STONE[s.tone], -90, -100, 200, 170); g.restore(); }
      function drawBridge(g) {
        const hop = bridge.u < 1 ? Math.abs(Math.sin(bridge.u * Math.PI * 3)) * 46 : 0, a = bridge.open * 1.02 + Math.sin(bridge.wob * 18) * bridge.wob * .05;
        g.fillStyle = 'rgba(92,52,18,.26)'; g.beginPath(); g.ellipse(bridge.x + 12, bridge.y + 4, 104 - bridge.open * 20, 20, 0, 0, TAU); g.fill();
        for (const s of [-1, 1]) { g.save(); g.translate(bridge.x + s * 100, bridge.y - hop); g.scale(-s, 1); g.rotate(-a); g.drawImage(BRIDGE, -8, -108, 116, 130); g.restore(); }
      }
      function drawBuddy(g) {
        const o = bud, jump = Math.sin(o.jump * Math.PI) * 26; let y = lift(o.x, o.y), z = 0;
        if (o.mode === 'hop') { const u = Math.min(1, o.t / 1.9) * 3; z = Math.sin((u % 1) * Math.PI) * 92; y = lerp(lift(o.x, o.y), y, 1); if (o.t > 1.88) z = 0; }
        if (o.mode === 'hop') { g.fillStyle = 'rgba(92,52,18,.24)'; g.beginPath(); g.ellipse(o.x, y + 2, 26 - z * .1, 9 - z * .03, 0, 0, TAU); g.fill(); const hb = POOL.x + 26, hy = lift(hb, POOL.y + 14); if (o.boat > .05) drawBoat(g, HULL, hb, hy, 1.06 * o.boat, 0); }
        else { g.fillStyle = 'rgba(10,60,110,.26)'; g.beginPath(); g.ellipse(o.x + 5, y + 10, 54, 13, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(214,224,236,1)'; g.beginPath(); g.moveTo(o.x - 40, y - 14); g.lineTo(o.x, y - 27); g.lineTo(o.x + 40, y - 14); g.lineTo(o.x, y - 6); g.fill(); }
        const sq = o.mode === 'ride' ? Math.sin(t * 8) * 1.5 : Math.sin(t * 2) * 1.2;
        api.buddy(g, { x: o.x - o.tilt * 10, y: y - (o.mode === 'hop' ? z : 1) - jump + sq, s: .74, lookX: o.lx, lookY: o.ly, joy: o.joy, blink: t % 3.6 < .13, tilt: o.tilt * .8 });
        if (o.mode !== 'hop') drawBoat(g, HULL, o.x, y, 1.06 * Math.min(1, o.boat), o.tilt);
      }
      function drawSpring(g) {
        g.drawImage(SPRING, POOL.x - 150, POOL.y - POOL.ry - 104, 300, 170); const x = POOL.x - 4, y0 = POOL.y - POOL.ry - 22, y1 = POOL.y - 28; // 岩の口から出る水
        const w = 11 + Math.sin(t * 7) * 1.2; g.fillStyle = '#5cc3ee'; g.beginPath(); g.moveTo(x - w, y0); g.quadraticCurveTo(x - w * 1.5, y0 + 12, x - w * 1.25, y1); g.quadraticCurveTo(x, y1 + 9, x + w * 1.25, y1); g.quadraticCurveTo(x + w * 1.5, y0 + 12, x + w, y0); g.quadraticCurveTo(x, y0 - 8, x - w, y0); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2.6; g.lineCap = 'round'; for (let k = 0; k < 4; k++) { const u = (t * 1.7 + k * .27) % 1, yy = lerp(y0, y1, u), q = x + (k - 1.5) * 6.4; g.beginPath(); g.moveTo(q, yy); g.lineTo(q, Math.min(y1, yy + 13)); g.stroke(); }
        g.fillStyle = 'rgba(255,255,255,.72)'; for (let k = 0; k < 6; k++) { const u = (t * 1.3 + k / 6) % 1; g.beginPath(); g.ellipse(x + Math.sin(k * 2.4) * (9 + u * 26), y1 + 4 + Math.cos(k * 2.4) * (3 + u * 9), 7 * (1 - u) + 1, 4 * (1 - u) + .6, 0, 0, TAU); g.fill(); }
      }
      function drawFly(g, f) { const c = ['#ffffff', '#ffe27a', '#ffb7d2'][f.c], a = .35 + .65 * Math.abs(Math.sin(t * 9 + f.ph)); g.fillStyle = 'rgba(92,52,18,.14)'; g.beginPath(); g.ellipse(f.x + 14, f.y + 52, 9, 4, 0, 0, TAU); g.fill(); g.save(); g.translate(f.x, f.y); g.rotate(clamp(f.vx / 300, -.5, .5)); g.fillStyle = c; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 9 * a, -5, 10 * a, 9, s * .5, 0, TAU); g.fill(); g.beginPath(); g.ellipse(s * 7 * a, 6, 7 * a, 6.5, 0, 0, TAU); g.fill(); } g.fillStyle = '#7b5a3c'; g.beginPath(); g.ellipse(0, 0, 2, 8, 0, 0, TAU); g.fill(); g.restore(); }
      const RB = ['255,128,128', '255,188,104', '255,236,130', '150,226,150', '128,200,255', '190,160,250'], items = [];
      function draw(g, view) {
        paintField();
        g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(fc, X0, Y0, NX * PX, NY * PX);
        g.lineCap = 'round'; for (const o of flecks) { const a = Math.sin(o.t / o.life * Math.PI), y = lift(o.x, o.y); g.strokeStyle = `rgba(255,255,255,${(a * .75).toFixed(2)})`; g.lineWidth = o.w; g.beginPath(); g.moveTo(o.x, y); g.lineTo(o.x - clamp(o.vx * .11, -22, 22), y - clamp(o.vy * .11, -22, 22)); g.stroke(); }
        for (const p of ponds) if (p.lot > .02) for (let k = 0; k < 3; k++) { const a = k * 2.1 + p.x, x = p.x + Math.cos(a) * 74 + Math.sin(t * .6 + k) * 3, y = p.y + Math.sin(a) * 42, s = p.lot * (k === 1 ? .95 : .72); if (d[cidx(x, y)] < 2) continue; g.drawImage(LOTUS, x - 50 * s, lift(x, y) - 48 * s + Math.sin(t * 1.4 + k) * 1.5, 100 * s, 80 * s); }
        for (const p of pebs) { const y = lift(p.x, p.y); if (d[cidx(p.x, p.y)] > 9 && p.z <= 0) continue; const s = p.k > 3 ? 1 : .8 + (p.k % 3) * .1; g.drawImage(PEB[p.k], p.x - 22 * s, y - 24 * s - p.z, 48 * s, 40 * s); }
        if (finale > 0 && doneCount >= ponds.length) { // 虹
          const a = ss(0, 1.6, 9 - finale) * ss(0, 1.8, finale), w = Math.PI * ss(0, 1.8, 9 - finale); g.lineCap = 'butt'; g.lineWidth = 23;
          RB.forEach((c, i) => { const q = g.createLinearGradient(0, 260, 0, 750); q.addColorStop(0, `rgba(${c},${(.6 * a).toFixed(3)})`); q.addColorStop(.6, `rgba(${c},${(.42 * a).toFixed(3)})`); q.addColorStop(1, `rgba(${c},0)`); g.strokeStyle = q; g.beginPath(); g.ellipse(683, 760, 600 - i * 22, 530 - i * 22, 0, Math.PI, Math.PI + w); g.stroke(); });
        }
        drawSpring(g);
        items.length = 0; for (const s of stones) items.push([s.y + s.r * .4, 0, s]); for (const p of plants) if (p.g > .02) items.push([p.y, 1, p]); for (const o of boats) items.push([o.y + 4, 2, o]); items.push([bridge.y, 3, bridge], [bud.y + 8, 4, bud]); items.sort((a, c) => a[0] - c[0]);
        for (const [, k, o] of items) {
          if (k === 0) drawStone(g, o); else if (k === 1) drawPlant(g, o); else if (k === 3) drawBridge(g); else if (k === 4) drawBuddy(g);
          else { const y = lift(o.x, o.y) + Math.sin(t * 2.6 + o.k) * 1.6 - Math.sin(o.hop * Math.PI) * 34; g.fillStyle = 'rgba(10,60,110,.2)'; g.beginPath(); g.ellipse(o.x + 3, y + 7 * o.s, 44 * o.s, 10 * o.s, 0, 0, TAU); g.fill(); drawBoat(g, o.moor >= 0 ? HULL : BOAT[o.k], o.x, y, Math.max(.01, o.s), o.tilt); }
        }
        for (const o of glints) { const a = Math.sin(o.t * Math.PI), s = o.s * a, y = lift(o.x, o.y); g.fillStyle = `rgba(255,255,255,${(a * .95).toFixed(2)})`; g.beginPath(); g.moveTo(o.x, y - s); g.quadraticCurveTo(o.x, y, o.x + s, y); g.quadraticCurveTo(o.x, y, o.x, y + s); g.quadraticCurveTo(o.x, y, o.x - s, y); g.quadraticCurveTo(o.x, y, o.x, y - s); g.fill(); }
        const gc = ['#f7dca0', '#dba65a', '#fff0c8', '#b7e37c', '#ffc3d9', '#6fb04a']; for (const o of grains) { g.fillStyle = gc[o.c]; g.beginPath(); g.arc(o.x, o.y - o.z, o.r, 0, TAU); g.fill(); }
        for (const o of drops) { g.fillStyle = o.r > 3.6 ? '#7fd3f5' : '#e6f8ff'; g.beginPath(); g.arc(o.x, lift(o.x, o.y) - o.z, o.r, 0, TAU); g.fill(); }
        for (const f of flies) drawFly(g, f);
        g.save(); g.globalAlpha = .17; g.drawImage(SHADE, 840 + Math.sin(t * .5) * 9, 92 + Math.sin(t * .37) * 6, 760, 520); g.restore();
        for (const s of [-1, 1]) { g.save(); g.translate(s < 0 ? Math.max(view.x, BLEED.x) - 50 : Math.min(view.x + view.w, BLEED.x + BLEED.w) + 50, 1076); g.rotate(Math.sin(t * .9 + s) * .02 + s * -.05); g.scale(s * -.62, .62); g.drawImage(LEAF, -40, -260, 420, 260); g.restore(); }
      }

      /* ---------- 指 ---------- */
      function begin(x, y) {
        const c = cidx(x, y), water0 = d[c] > 3;
        if (water0) { splash(x, y, 9, .8); ripple(x, y, 3.2, 5); sfx.tone({ f: 420, to: 760, dur: .1, vol: .13 }); } else { throwSand(x, y, 9, 0, 0); sfx.noise({ f: 1100, to: 500, dur: .12, vol: .12, kind: 'bandpass' }); }
      }
      return {
        update, draw, hint,
        down(p) {
          fin.on = true; fin.x = p.x; fin.y = p.y; fin.speed = 0; fin.stone = -1; fin.dig = false; touchIdle = 0; fin.stroke = 0;
          if (!inSand(p.x, p.y)) { const top = p.y < 136 || p.x < 20 || p.x > 1346; sfx.tone({ f: top ? 784 : 262, dur: .16, type: 'triangle', vol: .12 }); if (top) { for (const f of flies) { f.tx = p.x + range(-60, 60); f.ty = Math.max(40, p.y - 30); f.w = 2.4; f.vy -= 60; } } throwSand(p.x, p.y, 8, 0, 0, top ? 3 : 0); return; }
          for (const o of boats) if (Math.hypot(p.x - o.x, p.y - o.y + 14) < 52) { o.hop = 1; splash(o.x, o.y + 6, 6, .6); sfx.tone({ f: 660, to: 880, dur: .14, vol: .12 }); }
          for (const s of stones) if (s.on && Math.hypot(p.x - s.x, (p.y - s.y + s.r * .25) / .86) < s.r) { s.wob = 1; throwSand(p.x, p.y, 6, 0, 0); sfx.tone({ f: 220, to: 165, dur: .12, type: 'triangle', vol: .16 }); return; }
          if (bud.mode === 'home' && Math.hypot(p.x - bud.x, p.y - bud.y + 40) < 62) { bud.jump = 1; joy = 1.2; ripple(bud.x, bud.y, 3, 6); splash(bud.x, bud.y + 8, 8, .7); sfx.tone({ f: 784, to: 1046, dur: .16, vol: .14 }); return; }
          if (Math.abs(p.x - bridge.x) < 90 && Math.abs(p.y - bridge.y + 26) < 34) { bridge.wob = 1; sfx.tone({ f: 330, to: 262, dur: .1, type: 'triangle', vol: .12 }); }
          begin(p.x, p.y); if (!sweep || p.x < sweep.x - 170) { carve(p.x, p.y, 17, .82); disturbed = true; dug += 10; }
        },
        move(p) {
          const L = Math.hypot(p.x - p.px, p.y - p.py); fin.x = p.x; fin.y = p.y; touchIdle = 0; fin.speed = Math.max(fin.speed, Math.min(2600, L * 60)); if (L < .5) return;
          const k = clamp(Math.hypot(p.vx, p.vy) / 2200, 0, 1), dep = lerp(31, 23, k); fin.dig = true;
          if (!fin.stroke) { if (inSand(p.sx, p.sy) && (!sweep || p.sx < sweep.x - 170)) carve(p.sx, p.sy, dep, 1); }
          carveLine(p.px, p.py, p.x, p.y, dep, lerp(1.04, .94, k)); disturbed = true; dug += L; fin.stroke += L;
          if (Math.abs(p.x - bridge.x) < 90 && Math.abs(p.y - bridge.y + 10) < 40) bridge.wob = Math.max(bridge.wob, .5);
          if (inSand(p.x, p.y)) { const c = cidx(p.x, p.y); if (d[c] > 3) { splash(p.x, p.y, 1 + (L > 14 ? 1 : 0), .7); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const n = c + i + j * CX; if (n > 0 && n < M && d[n] > 1) { qx[n] += clamp(p.vx, -1500, 1500) * .035; qy[n] += clamp(p.vy, -1500, 1500) * .035; } } } else throwSand(p.x, p.y, 1 + Math.floor(Math.min(3, L / 12)), p.x - p.px > 0 ? 160 : -160, (p.y - p.py) * 6); }
        },
        up() { fin.on = false; fin.dig = false; fin.stone = -1; },
        state() { return { t: Math.round(t * 10) / 10, vol: Math.round(vol), out: Math.round(flowOut), dug: Math.round(dug), ponds: ponds.map(p => Math.round(p.fill * 100)), done: doneCount, round: rounds, buddy: bud.mode, boats: boats.length, sweep: !!sweep }; },
        dispose() { digSnd.stop(); runSnd.stop(); },
      };
    },
    thumb(g, t) {
      const TA = Math.PI * 2; let q = g.createLinearGradient(0, 0, 300, 210); q.addColorStop(0, '#ffe7ad'); q.addColorStop(1, '#dfaa55'); g.fillStyle = q; g.fillRect(0, 0, 300, 210);
      g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = 'rgba(176,116,48,.2)'; g.beginPath(); for (const [x, y] of [[6, 40], [18, 96], [222, 128], [214, 184]]) { g.moveTo(x, y); g.quadraticCurveTo(x + 34, y - 9, x + 68, y + 2); } g.stroke();
      const X = y => 150 + Math.sin(y * .021 + .5) * 34, river = (w, c, dx, dy) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let y = -30; y <= 240; y += 15) g.lineTo(X(y) + dx, y + dy); g.stroke(); };
      river(112, '#fff3cc', 3, 3); river(102, '#a9672f', 0, 0); river(88, '#c98a48', 5, 5); q = g.createLinearGradient(90, 0, 210, 0); q.addColorStop(0, '#1f86d2'); q.addColorStop(.35, '#45b8f0'); q.addColorStop(1, '#7fe0f2'); river(78, '#d9f7ff', 3, 6); river(72, q, 3, 6);
      g.lineWidth = 6; for (let k = 0; k < 7; k++) { const y = ((t * 70 + k * 41) % 287) - 36, o = ((k * 37) % 48) - 22; g.strokeStyle = k % 2 ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(X(y) + o, y); g.lineTo(X(y + 18) + o, y + 18); g.stroke(); }
      for (const [x, y, r, a, b] of [[36, 164, 27, '#eef1f2', '#7f8894'], [266, 50, 30, '#fbe6da', '#a37a68']]) { g.fillStyle = 'rgba(110,64,24,.35)'; g.beginPath(); g.ellipse(x + 7, y + 9, r * 1.1, r * .75, 0, 0, TA); g.fill(); q = g.createRadialGradient(x - r * .4, y - r * .45, 2, x, y, r * 1.1); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * .82, 0, 0, TA); g.fill(); }
      const fl = (x, y, c, s) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TA + s; g.moveTo(x, y); g.arc(x + Math.cos(a) * 10, y + Math.sin(a) * 10, 7.5, 0, TA); } g.fill(); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(x, y, 6.5, 0, TA); g.fill(); };
      fl(40, 52, '#ff7fa3', Math.sin(t * 1.5) * .3); fl(262, 160, '#ffffff', Math.sin(t * 1.5 + 1) * .3);
      const y = ((t * 40) % 290) - 30; g.save(); g.translate(X(y) + 2, y + 8); g.rotate(Math.sin(t * 3) * .12); g.scale(1.08, 1.08);
      g.fillStyle = 'rgba(8,60,120,.28)'; g.beginPath(); g.ellipse(4, 14, 40, 9, 0, 0, TA); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-25, -12); g.lineTo(0, -56); g.lineTo(3, -8); g.fill(); g.fillStyle = '#cfdae8'; g.beginPath(); g.moveTo(0, -56); g.lineTo(27, -12); g.lineTo(3, -8); g.fill();
      g.fillStyle = '#ff7361'; g.beginPath(); g.moveTo(-50, -24); g.lineTo(0, -8); g.lineTo(50, -24); g.lineTo(31, 14); g.lineTo(-31, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(-50, -24); g.lineTo(0, -8); g.lineTo(-31, 14); g.fill(); g.restore();
    },
  });
})();
