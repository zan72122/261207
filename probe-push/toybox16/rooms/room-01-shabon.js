// 01 しゃぼん玉の屋上 — わっかを振ると石けん膜がのびて、くびれて、ちぎれて玉になる。
(() => {
  const TAU = Math.PI * 2;
  const mix = (a, b, t) => a + (b - a) * t;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  const rng = seed => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

  /* ---- 薄膜の色: 膜の厚さ → 干渉色 ---- */
  const SIN = new Float32Array(1024); for (let i = 0; i < 1024; i++) SIN[i] = Math.sin(i / 1024 * TAU);
  const fsin = x => SIN[Math.floor(x * 162.9746617) & 1023];
  const LUT = new Uint8Array(256 * 3);
  for (let i = 0; i < 256; i++) {
    const d = 210 + i / 255 * 1180;
    [650, 540, 450].forEach((l, c) => { const v = Math.sin(Math.PI * d / l) ** 2; LUT[i * 3 + c] = 255 * (0.10 + 0.90 * Math.pow(v, 0.85)); });
  }
  const thick = (u, v, t) => 0.36 + 0.16 * v + 0.15 * fsin(2.5 * u + 1.9 * fsin(1.8 * v + 0.42 * t) + 0.31 * t) + 0.10 * fsin(4.0 * v - 1.7 * fsin(2.2 * u - 0.36 * t) + 0.53 * t);

  // 玉の虹（円盤）と、平らな膜の虹。毎回 t だけから計算する
  function filmTex(cv, n, disc) {
    const g = cv.getContext('2d'), im = g.createImageData(n, n), D = im.data, U = new Float32Array(n * n), V = new Float32Array(n * n), A = new Float32Array(n * n), K = new Float32Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, X = (x + .5) / n * 2 - 1, Y = (y + .5) / n * 2 - 1, r = Math.hypot(X, Y);
      if (!disc) { U[i] = X * 1.7; V[i] = Y * 1.7; A[i] = 255; continue; }
      if (r >= 1) { A[i] = 0; continue; }
      const z = Math.sqrt(1 - r * r), k = r > .001 ? Math.asin(r) / r : 1;
      U[i] = X * k * 1.25; V[i] = Y * k * 1.25; K[i] = 0.42 * (1 - z);
      A[i] = 255 * Math.min(.94, .13 + .86 * Math.pow(1 - z, 1.25)) * Math.min(1, (1 - r) * n * .42);
    }
    return t => {
      for (let i = 0, j = 0; i < A.length; i++, j += 4) {
        if (!A[i]) continue;
        let q = (thick(U[i], V[i], t) + K[i]) * 255 | 0; q = (q < 0 ? 0 : q > 255 ? 255 : q) * 3;
        D[j] = LUT[q]; D[j + 1] = LUT[q + 1]; D[j + 2] = LUT[q + 2]; D[j + 3] = A[i];
      }
      g.putImageData(im, 0, 0);
    };
  }

  /* ---- 焼き絵 ---- */
  const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const lin = (g, x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((s, i) => Array.isArray(s) ? q.addColorStop(s[0], s[1]) : q.addColorStop(i / (c.length - 1), s)); return q; };
  const rad = (g, x, y, r0, r1, ...c) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); c.forEach((s, i) => Array.isArray(s) ? q.addColorStop(s[0], s[1]) : q.addColorStop(i / (c.length - 1), s)); return q; };
  const oval = (g, x, y, a, b, f, rot) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, rot || 0, 0, TAU); g.fill(); };
  const softShadow = (g, x, y, a, b, al) => { g.save(); g.translate(x, y); g.scale(1, b / a); g.fillStyle = rad(g, 0, 0, 0, a, `rgba(92,42,78,${al})`, [.55, `rgba(92,42,78,${al * .6})`], [1, 'rgba(92,42,78,0)']); g.fillRect(-a, -a, a * 2, a * 2); g.restore(); };

  function paintSky(g, B, H) {
    g.fillStyle = lin(g, 0, -60, 0, 780, '#9a92d4', [.26, '#c3a3da'], [.5, '#eda9c6'], [.74, '#ffc0ae'], [1, '#ffe0b4']);
    g.fillRect(B.x, B.y, B.w, B.h);
    g.fillStyle = rad(g, 150, 330, 20, 900, 'rgba(255,244,208,.95)', [.16, 'rgba(255,232,190,.62)'], [.5, 'rgba(255,214,186,.22)'], [1, 'rgba(255,214,186,0)']);
    g.fillRect(B.x, B.y, B.w, B.h);
    const r = rng(71);
    for (let i = 0; i < 26; i++) { // うすい筋雲
      const x = B.x + r() * B.w, y = 30 + r() * 420, w = 160 + r() * 420;
      g.save(); g.translate(x, y); g.rotate(-.05); g.scale(1, .045 + r() * .03);
      g.fillStyle = rad(g, 0, 0, 0, w, 'rgba(255,238,232,.34)', [1, 'rgba(255,238,232,0)']); g.fillRect(-w, -w, w * 2, w * 2); g.restore();
    }
    oval(g, 178, 372, 45, 45, rad(g, 170, 364, 4, 48, '#fffdf0', [.8, '#fff0c4'], [1, 'rgba(255,238,190,.55)']));
  }

  function paintCloud(g, w, h, seed) {
    const r = rng(seed), P = [], N = 30;
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, env = Math.pow(Math.sin(u * Math.PI), .8), R = h * (.10 + .19 * env * (.45 + r() * .75)); P.push([w * (.09 + u * .82), h * .80 - R * .8 - env * h * .26 * Math.pow(r(), .7), R]); }
    for (const [x, y, R] of P) { g.fillStyle = rad(g, x + R * .1, y + R * .2, 0, R * 1.2, 'rgba(190,150,214,.75)', [.7, 'rgba(190,150,214,.55)'], [1, 'rgba(190,150,214,0)']); g.beginPath(); g.arc(x + R * .1, y + R * .2, R * 1.2, 0, TAU); g.fill(); }
    P.sort((a, b) => a[1] - b[1]);
    for (const [x, y, R] of P) { const q = g.createRadialGradient(x - R * .34, y - R * .42, 0, x, y, R); q.addColorStop(0, '#fffaf0'); q.addColorStop(.42, '#fff1e8'); q.addColorStop(.68, 'rgba(255,224,222,.92)'); q.addColorStop(.86, 'rgba(244,196,216,.55)'); q.addColorStop(1, 'rgba(226,176,218,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); }
    for (const [x, y, R] of P) { g.fillStyle = rad(g, x - R * .2, y - R * .3, 0, R * .8, 'rgba(255,250,242,.55)', [1, 'rgba(255,250,242,0)']); g.beginPath(); g.arc(x - R * .2, y - R * .3, R * .8, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, w * .3, 0, w * .5, h * .9, 'rgba(255,246,232,.25)', [.45, 'rgba(248,190,214,.10)'], [1, 'rgba(184,144,214,.62)']); g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = lin(g, 0, h * .66, 0, h * .92, 'rgba(0,0,0,0)', [.6, 'rgba(0,0,0,.6)'], [1, 'rgba(0,0,0,1)']); g.fillRect(0, h * .62, w, h * .4);
  }

  function paintTown(g, B) { // 原点は (B.x, 300)
    const r = rng(19), base = 470;
    const house = (x, w, h, c0, c1, roof, win) => {
      const y = base - h;
      g.fillStyle = lin(g, x, 0, x + w, 0, c0, c1); g.fillRect(x, y, w, h + 10);
      if (roof === 1) { g.fillStyle = lin(g, x, y - w * .5, x + w, y, win ? '#e8937f' : c0, win ? '#b8648a' : c1); g.beginPath(); g.moveTo(x - 7, y + 2); g.lineTo(x + w / 2, y - w * .48); g.lineTo(x + w + 7, y + 2); g.fill(); }
      if (roof === 2) { g.fillStyle = lin(g, x, y - w * .5, x + w, y, win ? '#8fb6c4' : c0, win ? '#7c7fb4' : c1); g.beginPath(); g.ellipse(x + w / 2, y + 1, w * .5, w * .48, 0, Math.PI, 0); g.fill(); g.fillRect(x + w / 2 - 2, y - w * .48 - 18, 4, 20); }
      if (roof === 3) { g.fillStyle = win ? '#f1b7a2' : c0; g.fillRect(x - 5, y - 6, w + 10, 9); if (win) { g.fillStyle = c1; g.fillRect(x + w * .62, y - 26, 13, 21); } }
      if (win) for (let yy = y + 18; yy < base - 20; yy += 30) for (let xx = x + 13; xx < x + w - 18; xx += 25) { const on = r() < .5; g.fillStyle = on ? '#ffe7a8' : 'rgba(112,70,130,.35)'; rrect(g, xx, yy, 11, 15, 4); g.fill(); }
    };
    g.fillStyle = lin(g, 0, 170, 0, 420, 'rgba(206,150,206,.75)', 'rgba(250,190,190,.6)');
    g.beginPath(); g.moveTo(0, 480); for (let x = 0; x <= B.w; x += 20) g.lineTo(x, 268 - 46 * Math.sin(x * .0042 + .6) - 22 * Math.sin(x * .011)); g.lineTo(B.w, 480); g.fill();
    for (let x = -10; x < B.w;) { const w = 34 + r() * 46, h = 120 + r() * 110; house(x, w, h, '#e3a8c8', '#cf96c6', Math.floor(r() * 4), 0); x += w + r() * 10; }
    g.fillStyle = lin(g, 0, 200, 0, 470, 'rgba(255,206,190,.10)', 'rgba(255,214,190,.62)'); g.fillRect(0, 180, B.w, 300);
    const C = [['#e9a3b4', '#bd7cae'], ['#dba0cc', '#a47bbd'], ['#f3b9ad', '#cb87ab'], ['#c5a3d8', '#8f7cc0']];
    for (let x = -20, i = 0; x < B.w; i++) { const w = 62 + r() * 52, h = 74 + r() * 96, c = C[Math.floor(r() * 4)]; house(x, w, h, c[0], c[1], 1 + i % 3, 1); x += w + 6 + r() * 26; }
    for (let i = 0; i < 44; i++) { const x = r() * B.w, R = 20 + r() * 26, y = base - 26 + r() * 40; oval(g, x, y, R, R * .95, rad(g, x - R * .4, y - R * .5, 0, R * 1.3, '#a9c7b0', [.6, '#8aa7ae'], [1, '#8088ac'])); }
    g.fillStyle = lin(g, 0, 470, 0, 540, '#8d93b4', '#a98bb4'); g.fillRect(0, 486, B.w, 54);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, 250, 0, 540, 'rgba(255,214,196,.16)', 'rgba(255,200,192,.46)'); g.fillRect(0, 150, B.w, 390);
  }

  function pot(g, x, y, w, h, c) {
    softShadow(g, x + w * .22, y - 2, w * .95, 24, .55);
    g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, c[0], [.25, c[1]], [1, c[2]]);
    g.beginPath(); g.moveTo(x - w * .46, y - h); g.lineTo(x + w * .46, y - h); g.lineTo(x + w * .34, y - 6); g.quadraticCurveTo(x, y + 9, x - w * .34, y - 6); g.fill();
    g.fillStyle = 'rgba(90,30,50,.22)'; g.beginPath(); g.moveTo(x - w * .46, y - h + 20); g.quadraticCurveTo(x, y - h + 34, x + w * .46, y - h + 20); g.lineTo(x + w * .45, y - h + 31); g.quadraticCurveTo(x, y - h + 46, x - w * .45, y - h + 31); g.fill();
    g.fillStyle = lin(g, x - w * .54, 0, x + w * .54, 0, c[0], [.22, c[1]], [1, c[2]]); rrect(g, x - w * .53, y - h - 10, w * 1.06, 32, 10); g.fill();
    g.fillStyle = 'rgba(255,240,220,.38)'; rrect(g, x - w * .48, y - h - 6, w * .7, 6, 3); g.fill();
    oval(g, x - w * .24, y - h * .48, w * .05, h * .22, 'rgba(255,240,220,.28)', .12);
  }

  const RAIL = 700, DECK = 826;
  function paintDeck(g, B) { // 原点は (B.x, 600) に移動ずみ。舞台座標で描く
    const r = rng(5), x0 = B.x, x1 = B.x + B.w, bot = 1084, vx = 683, vy = 330;
    // 床板
    g.fillStyle = lin(g, 0, DECK, 0, bot, '#eab39d', '#c98682'); g.fillRect(x0, DECK, B.w, bot - DECK);
    const at = (x, y) => vx + (x - vx) * (y - vy) / (bot - vy);
    for (let x = -900; x < 2300; x += 104) {
      const k = r(); g.fillStyle = k < .5 ? `rgba(255,226,196,${.05 + k * .3})` : `rgba(142,70,92,${(k - .5) * .26})`;
      g.beginPath(); g.moveTo(at(x, DECK), DECK); g.lineTo(at(x + 104, DECK), DECK); g.lineTo(x + 104, bot); g.lineTo(x, bot); g.fill();
      for (let q = 0; q < 5; q++) { const u = x + 10 + r() * 84; g.strokeStyle = r() < .5 ? 'rgba(126,62,82,.13)' : 'rgba(255,235,210,.16)'; g.lineWidth = 1 + r() * 2; g.beginPath(); g.moveTo(at(u, DECK), DECK); g.quadraticCurveTo(at(u + 10 * (r() - .5), 940), 940, u + 14 * (r() - .5), bot); g.stroke(); }
      const j = DECK + 30 + r() * 210; g.strokeStyle = 'rgba(110,50,74,.32)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(at(x, j), j); g.lineTo(at(x + 104, j), j); g.stroke();
      g.strokeStyle = 'rgba(110,50,74,.42)'; g.lineWidth = 3; g.beginPath(); g.moveTo(at(x, DECK), DECK); g.lineTo(x, bot); g.stroke();
      g.strokeStyle = 'rgba(255,236,212,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(at(x, DECK) + 2.5, DECK); g.lineTo(x + 3.5, bot); g.stroke();
    }
    // 手すりが床に落とす影（光は左上・奥から）
    g.fillStyle = 'rgba(112,52,92,.13)';
    for (let x = x0 - 200; x < x1; x += 41) { const w = Math.round((x - x0) / 41) % 5 === 0 ? 24 : 9; g.beginPath(); g.moveTo(x, DECK); g.lineTo(x + w, DECK); g.lineTo(x + w * 1.5 + 128, 986); g.lineTo(x + 126, 986); g.fill(); }
    g.beginPath(); g.moveTo(x0, 978); g.lineTo(x1, 978); g.lineTo(x1, 1008); g.lineTo(x0, 1008); g.fill();
    g.fillStyle = rad(g, 260, 860, 40, 760, 'rgba(255,238,200,.42)', [1, 'rgba(255,238,200,0)']); g.fillRect(x0, DECK, B.w, bot - DECK);
    g.fillStyle = lin(g, 0, 960, 0, bot, 'rgba(96,44,92,0)', 'rgba(96,44,92,.30)'); g.fillRect(x0, 960, B.w, bot - 960);
    // 床のふち
    g.fillStyle = lin(g, 0, DECK - 14, 0, DECK + 6, '#fff0de', '#dba596'); g.fillRect(x0, DECK - 14, B.w, 18);
    g.fillStyle = 'rgba(100,44,80,.20)'; g.fillRect(x0, DECK + 4, B.w, 7);
    // 手すり
    const bar = (x, y, w, h) => { g.fillStyle = lin(g, x, 0, x + w, 0, '#fff7ea', [.35, '#ffe9d8'], [1, '#d59fa6']); g.fillRect(x, y, w, h); };
    for (let x = x0 - 20, i = 0; x < x1; x += 41, i++) if (i % 5) { bar(x + 10, RAIL + 10, 10, DECK - RAIL - 20); oval(g, x + 15, RAIL + 62, 9, 13, rad(g, x + 11, RAIL + 56, 1, 14, '#fffaf0', [1, '#d9a5a8'])); }
    g.fillStyle = lin(g, 0, DECK - 40, 0, DECK - 25, '#fff4e4', '#dba6a4'); g.fillRect(x0, DECK - 40, B.w, 14);
    for (let x = x0 - 20; x < x1; x += 205) {
      bar(x, RAIL - 16, 32, DECK - RAIL + 14);
      oval(g, x + 16, RAIL - 30, 20, 20, rad(g, x + 9, RAIL - 38, 1, 27, '#fffdf4', [.5, '#ffe4d2'], [1, '#cf959f']));
    }
    g.fillStyle = 'rgba(120,56,92,.22)'; g.fillRect(x0, RAIL + 14, B.w, 9);
    g.fillStyle = lin(g, 0, RAIL - 13, 0, RAIL + 17, '#fffaf0', [.35, '#ffecdc'], [1, '#dba4a4']); g.fillRect(x0, RAIL - 13, B.w, 29);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x0, RAIL - 11, B.w, 4);
    // 手すりにかけた花の箱
    const fx = 566, fw = 236;
    g.fillStyle = 'rgba(110,46,84,.22)'; rrect(g, fx + 8, RAIL + 12, fw, 60, 12); g.fill();
    for (let i = 0; i < 120; i++) { const u = r(), x = fx + 6 + u * (fw - 12), y = RAIL + 2 - Math.sin(u * Math.PI) * 26 * r() + r() * 22; oval(g, x, y, 11, 5.5, ['#6f9f86', '#84b58f', '#5d8d84', '#9cc79a'][i % 4], r() * 6); }
    for (let i = 0; i < 24; i++) { const u = r(), x = fx + 12 + u * (fw - 24), y = RAIL - 6 - Math.sin(u * Math.PI) * 20 * r() + r() * 24, c = ['#fff0ea', '#f7b0c4', '#f3937f'][i % 3]; for (let k = 0; k < 5; k++) oval(g, x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 5.5, 5.6, 5, c); oval(g, x, y, 3, 3, '#ffd873'); }
    g.fillStyle = lin(g, 0, RAIL + 18, 0, RAIL + 66, '#f3bfa6', '#cf8379'); rrect(g, fx, RAIL + 18, fw, 48, 11); g.fill();
    g.fillStyle = 'rgba(255,246,230,.55)'; rrect(g, fx + 8, RAIL + 22, fw - 16, 5, 2.5); g.fill();
    // 鉢
    const T = ['#c96f5a', '#f2a07f', '#a94f5e'], L = ['#d9c3cf', '#fff3ea', '#b792ae'];
    pot(g, 1272, 936, 176, 128, T); pot(g, 62, 900, 128, 96, L); pot(g, -96, 960, 190, 140, T); pot(g, 1500, 930, 150, 110, L);
    g.strokeStyle = lin(g, 1262, 0, 1286, 0, '#b98a72', '#7b5164'); g.lineCap = 'round'; g.lineWidth = 17;
    g.beginPath(); g.moveTo(1272, 806); g.bezierCurveTo(1266, 750, 1284, 720, 1274, 640); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(1276, 704); g.quadraticCurveTo(1310, 676, 1318, 630); g.moveTo(1274, 730); g.quadraticCurveTo(1240, 690, 1228, 660); g.stroke();
    for (const [x, y, w] of [[1272, 800, 78], [62, 798, 56], [-96, 814, 84], [1500, 814, 66]]) oval(g, x, y, w, 9, '#7a4a52');
    // ころんの丸いクッション
    softShadow(g, 1042, 928, 142, 36, .5);
    oval(g, 1030, 920, 112, 30, lin(g, 920, 0, 1140, 0, '#e78374', '#ba5670'));
    oval(g, 1030, 908, 112, 29, rad(g, 990, 896, 4, 130, '#ffc7ad', [.6, '#f59a86'], [1, '#d96f7c']));
    g.strokeStyle = 'rgba(255,240,222,.85)'; g.lineWidth = 4; g.setLineDash([9, 9]); g.beginPath(); g.ellipse(1030, 907, 96, 23, 0, 0, TAU); g.stroke(); g.setLineDash([]);
  }

  function paintLeaves(g, w, h, seed, n, len, cols, fruit) {
    const r = rng(seed), L = [];
    for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()); L.push([w / 2 + Math.cos(a) * d * (w / 2 - len * .8), h / 2 + Math.sin(a) * d * (h / 2 - len * .8), a, d]); }
    oval(g, w / 2, h / 2, w * .36, h * .36, cols[0]);
    const leaf = (x, y, a, s, c, c2) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(-len * .5 * s, 0); g.quadraticCurveTo(0, -len * .42 * s, len * .55 * s, 0); g.quadraticCurveTo(0, len * .42 * s, -len * .5 * s, 0); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(-len * .45 * s, 0); g.quadraticCurveTo(0, -len * .36 * s, len * .5 * s, 0); g.quadraticCurveTo(0, -len * .08 * s, -len * .45 * s, 0); g.fill(); g.restore(); };
    L.forEach(([x, y, a], i) => {
      const li = cl(.5 - ((x - w / 2) / w * .9 + (y - h / 2) / h * 1.2) + (i / n - .5) * .55 + (r() - .5) * .25, 0, .999), k = Math.floor(li * (cols.length - 1));
      leaf(x, y, a + (r() - .5) * 1.3, .8 + r() * .45, cols[k], cols[k + 1]);
      if (fruit && i % 19 === 11) oval(g, x, y, 15, 15, rad(g, x - 5, y - 6, 1, 18, '#fff0b8', [.4, '#ffc760'], [1, '#e88a4c']));
    });
  }
  function paintLavender(g, w, h, seed) {
    const r = rng(seed);
    for (let i = 0; i < 34; i++) {
      const u = r() * 2 - 1, x0 = w / 2 + u * w * .13, tx = w / 2 + u * w * .43, ty = h * (.06 + .34 * Math.abs(u) + r() * .22);
      g.strokeStyle = ['#7fa98e', '#94bd9c', '#6c9790'][i % 3]; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x0, h); g.quadraticCurveTo(x0 + (tx - x0) * .3, h * .55, tx, ty); g.stroke();
      const dx = (tx - x0) * .16, L = 52 + r() * 22;
      for (let k = 0; k < 13; k++) { const q = k / 12, x = tx - dx * q + (k % 2 ? 4.5 : -4.5) * (.5 + q), y = ty + q * L; oval(g, x, y, 6.4, 5.2, ['#8c6cc6', '#a988dc', '#c3a4ec'][(k + i) % 3], .5); }
    }
    for (let i = 0; i < 26; i++) { const a = -Math.PI * (.1 + r() * .8), l = h * (.24 + r() * .2); g.strokeStyle = ['#6b9a8a', '#86b494', '#a4cba4'][i % 3]; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2 + (r() - .5) * w * .2, h); g.lineTo(w / 2 + Math.cos(a) * l, h + Math.sin(a) * l); g.stroke(); }
  }
  function paintBlade(g, w, h, c) { // 手前の大きな葉
    g.fillStyle = lin(g, 0, 0, w, h * .5, c[0], c[1]); g.beginPath(); g.moveTo(w * .5, h); g.bezierCurveTo(-w * .12, h * .68, w * .06, h * .22, w * .52, 0); g.bezierCurveTo(w * 1.0, h * .26, w * 1.08, h * .7, w * .5, h); g.fill();
    g.fillStyle = 'rgba(255,214,206,.17)'; g.beginPath(); g.moveTo(w * .5, h); g.bezierCurveTo(-w * .12, h * .68, w * .06, h * .22, w * .52, 0); g.bezierCurveTo(w * .42, h * .4, w * .44, h * .7, w * .5, h); g.fill();
    g.strokeStyle = 'rgba(255,224,214,.2)'; g.lineWidth = 3; for (let i = 1; i < 7; i++) { const y = h * (.12 + i * .12); g.beginPath(); g.moveTo(w * .5, y + 22); g.quadraticCurveTo(w * .3, y + 8, w * .17, y - 8); g.moveTo(w * .5, y + 22); g.quadraticCurveTo(w * .7, y + 8, w * .84, y - 8); g.stroke(); }
  }

  function paintTub(g) { // 260×150、中心 130
    softShadow(g, 156, 122, 128, 24, .6);
    const body = () => { g.beginPath(); g.moveTo(26, 34); g.lineTo(46, 112); g.quadraticCurveTo(130, 142, 214, 112); g.lineTo(234, 34); g.closePath(); };
    g.fillStyle = lin(g, 26, 0, 234, 0, '#e9dff0', [.22, '#ffffff'], [.6, '#e8dcf0'], [1, '#a893c6']); body(); g.fill();
    g.save(); body(); g.clip(); g.fillStyle = lin(g, 26, 0, 234, 0, '#f08a78', [.25, '#ffb39c'], [1, '#c25f78']); g.beginPath(); g.moveTo(0, 66); g.quadraticCurveTo(130, 100, 260, 66); g.lineTo(260, 88); g.quadraticCurveTo(130, 122, 0, 88); g.fill(); g.restore();
    oval(g, 130, 34, 106, 25, lin(g, 26, 0, 234, 0, '#ffffff', '#c3b0d8')); oval(g, 130, 35, 96, 20, '#8d86bf');
    oval(g, 130, 38, 92, 17, lin(g, 40, 20, 220, 54, '#cdefff', [.5, '#f3cdee'], [1, '#b9b0e4']));
    oval(g, 66, 84, 6, 22, 'rgba(255,255,255,.7)', -.22);
  }
  function paintFoam(g) { // 210×90
    const r = rng(44);
    const L = []; for (let i = 0; i < 74; i++) { const u = r() * 2 - 1, R = 7 + r() * 15; L.push([105 + u * 88, 62 - (1 - u * u) * 30 * r() + r() * 8, R * (1 - Math.abs(u) * .35)]); }
    L.sort((a, b) => a[1] - b[1]);
    for (const [x, y, R] of L) {
      oval(g, x, y, R, R, rad(g, x - R * .3, y - R * .35, 0, R * 1.25, '#ffffff', [.55, '#fbf1fb'], [.85, ['#dcd0f2', '#cfe6f6', '#f8d3e2'][Math.floor(r() * 3)]], [1, '#c9bbe6']));
      oval(g, x - R * .35, y - R * .4, R * .22, R * .16, '#fff', -.6);
    }
  }

  function paintGloss(g, s) { // 玉の照り。s×s
    const c = s / 2, R = c - 2; g.lineCap = 'round';
    g.fillStyle = rad(g, c, c, R * .7, R, 'rgba(255,255,255,0)', [.72, 'rgba(255,255,255,.10)'], [1, 'rgba(255,255,255,.42)']); g.beginPath(); g.arc(c, c, R, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.arc(c, c, R, 0, TAU); g.clip();
    g.fillStyle = rad(g, c + R * .42, c + R * .5, 0, R * .62, 'rgba(255,214,150,.30)', [1, 'rgba(255,214,150,0)']); g.fillRect(0, 0, s, s); g.restore();
    for (let i = 0; i < 9; i++) { const k = i / 8; g.strokeStyle = `rgba(255,255,255,${.10 + .10 * k})`; g.lineWidth = R * (.20 - .17 * k); g.beginPath(); g.arc(c, c, R * .76, Math.PI * (1.10 + .02 * i), Math.PI * (1.42 - .02 * i)); g.stroke(); }
    oval(g, c - R * .18, c - R * .80, R * .075, R * .05, 'rgba(255,255,255,.92)', -.2);
    for (let i = 0; i < 6; i++) { const k = i / 5; g.strokeStyle = `rgba(255,246,226,${.08 + .07 * k})`; g.lineWidth = R * (.12 - .10 * k); g.beginPath(); g.arc(c, c, R * .82, Math.PI * (.14 + .02 * i), Math.PI * (.40 - .02 * i)); g.stroke(); }
    g.lineWidth = Math.max(2, s * .008); g.strokeStyle = lin(g, 0, 0, s, s, 'rgba(255,255,255,.95)', [.35, 'rgba(178,246,255,.8)'], [.6, 'rgba(255,170,226,.8)'], [1, 'rgba(255,240,180,.9)']);
    g.beginPath(); g.arc(c, c, R - s * .005, 0, TAU); g.stroke();
  }
  function paintHalo(g, s) {
    const c = s / 2; g.fillStyle = rad(g, c, c, c * .30, c, 'rgba(255,255,240,.0)', [.12, 'rgba(255,250,225,.55)'], [.30, 'rgba(255,196,170,.42)'], [.44, 'rgba(255,238,150,.36)'], [.58, 'rgba(168,240,190,.32)'], [.72, 'rgba(150,212,255,.30)'], [.86, 'rgba(206,170,255,.20)'], [1, 'rgba(206,170,255,0)']); g.fillRect(0, 0, s, s);
  }

  /* ================= 部屋 ================= */
  function create(api) {
    const { W, H, BLEED: B, clamp, sfx } = api;
    const R = 106;                       // わっかの半径
    const REST = { x: 330, y: 782 };     // 置いてあるときの手もと
    const K = { x: 1030, y: 905, s: 1.3 };
    const PN = 40;                       // 玉の輪郭の点の数

    const sky = api.layer(B.w, B.h, g => { g.translate(-B.x, -B.y); paintSky(g, B, H); }, 1);
    const cloudA = api.layer(620, 250, g => paintCloud(g, 620, 250, 11), 1), cloudB = api.layer(430, 180, g => paintCloud(g, 430, 180, 57), 1), cloudC = api.layer(300, 120, g => paintCloud(g, 300, 120, 91), 1);
    const town = api.layer(B.w, 540, g => paintTown(g, B));
    const deck = api.layer(B.w, 484, g => { g.translate(-B.x, -600); paintDeck(g, B); });
    const GR = ['#4d7f7e', '#5f968a', '#77ad93', '#96c69e', '#bfe0ae', '#e2f0c0'];
    const leafA = api.layer(230, 210, g => paintLeaves(g, 230, 210, 7, 130, 40, GR, 1)), leafB = api.layer(200, 180, g => paintLeaves(g, 200, 180, 23, 110, 38, GR, 1));
    const lav = api.layer(270, 260, g => paintLavender(g, 270, 260, 3)), bush = api.layer(330, 300, g => paintLeaves(g, 330, 300, 31, 150, 54, ['#4a7484', '#5c8d92', '#76a89c', '#98c4a8', '#c2deb8']));
    const blade = api.layer(150, 330, g => paintBlade(g, 150, 330, ['#6f9a94', '#4b5f82']));
    const tub = api.layer(260, 150, paintTub), foam = api.layer(210, 90, paintFoam);
    const gloss = api.layer(420, 420, g => paintGloss(g, 420)), halo = api.layer(400, 400, g => paintHalo(g, 400), 1);
    const mini = api.layer(80, 80, g => { oval(g, 40, 40, 38, 38, rad(g, 40, 40, 8, 38, 'rgba(255,255,255,.10)', [.5, 'rgba(255,246,196,.20)'], [.70, 'rgba(255,140,216,.42)'], [.86, 'rgba(110,190,255,.72)'], [.96, 'rgba(170,252,232,.92)'], [1, 'rgba(255,255,255,.9)'])); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 6; g.beginPath(); g.arc(40, 40, 25, Math.PI * 1.12, Math.PI * 1.42); g.stroke(); g.strokeStyle = 'rgba(255,236,170,.6)'; g.lineWidth = 4; g.beginPath(); g.arc(40, 40, 28, Math.PI * .12, Math.PI * .38); g.stroke(); });
    const disc = api.canvas(168, 168), sheet = api.canvas(112, 112);
    const texDisc = filmTex(disc, 168, true), texSheet = filmTex(sheet, 112, false);
    let texT = -1;

    /* ---- 状態 ---- */
    let t = 0, wind = 14, gust = 0, nextGust = 5, nextAmb = 1.2, uid = 0;
    let mode = 'rest', modeT = 0, foamS = 0, foamV = 0;
    const hand = { x: REST.x, y: REST.y, vx: 0, vy: 0 }, fing = { x: 0, y: 0 };
    const ring = { x: REST.x + 14, y: REST.y - 170, vx: 0, vy: 0, na: .25, asp: .9 };
    const film = { on: 1, reg: .15, grow: false, xs: [], ys: [], vol: 0, path: 0, peak: 0, sp: 0, k: 0, kr: 5, m: 1, rad: R, bx: -6, by: 0, bvx: 0, bvy: 0 };
    let bubs = []; const drops = [], rip = [], rings = [];
    let made = 0, giants = 0, turns = 0, dry = 0;
    let ride = null;                     // {b, st:'seek'|'lift', t, ox, oy, ovx, ovy, ext}
    const kor = { y: 0, vy: 0, sq: 0, sv: 0, joy: 0, lx: -.5, ly: -.2, hop: 0, air: false, x: 0 };
    const plants = [ // x,y=根元, 絵, 幅高さ, 当たり(中心と半径), 揺れ
      { im: leafB, x: 1226, y: 664, w: 200, h: 180, hx: 1212, hy: 588, hr: 78, a: 0, v: 0, p: .2 },
      { im: leafA, x: 1326, y: 640, w: 230, h: 210, hx: 1336, hy: 556, hr: 90, a: 0, v: 0, p: 1.7 },
      { im: leafB, x: 1270, y: 596, w: 210, h: 186, hx: 1268, hy: 506, hr: 78, a: 0, v: 0, p: 3.1 },
      { im: lav, x: 62, y: 802, w: 270, h: 260, hx: 62, hy: 640, hr: 84, a: 0, v: 0, p: 4.4 },
      { im: bush, x: -96, y: 822, w: 330, h: 300, hx: -90, hy: 660, hr: 120, a: 0, v: 0, p: 2.2 },
      { im: lav, x: 1500, y: 822, w: 270, h: 260, hx: 1500, hy: 670, hr: 90, a: 0, v: 0, p: 5.2 },
    ];
    const clouds = [[cloudA, 620, 250, 640, 168, 5.2], [cloudB, 430, 180, 60, 96, 3.6], [cloudB, 430, 180, 1240, 262, 4.2], [cloudC, 300, 120, 420, 400, 2.6], [cloudC, 300, 120, 990, 430, 2.2], [cloudA, 620, 250, 1420, 60, 5.6]];
    const whoosh = sfx.hold({ type: 'noise', f: 500, vol: 0, kind: 'bandpass', q: 1.2 }), hum = sfx.hold({ type: 'sine', f: 220, vol: 0 });
    const SC = [0, 2, 4, 7, 9], freq = i => 196 * Math.pow(2, (SC[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);
    const sizeNote = r => clamp(Math.round((205 - r) / 13), 0, 15);
    let lastPop = -1;

    /* ---- 膜の形: わっか(q=0) から しっぽ(q=L) へ ---- */
    const spine = { L: 0, n: 0, c: new Float32Array(400) };
    function measure() {
      const X = film.xs, Y = film.ys, n = X.length; let L = 0; spine.c[n - 1] = 0;
      for (let i = n - 2; i >= 0; i--) { L += Math.hypot(X[i] - X[i + 1], Y[i] - Y[i + 1]); spine.c[i] = L; }
      spine.L = L; spine.n = n; return L;
    }
    function halfWidth(dx, dy) { // わっかの楕円の、(dx,dy) 方向の半幅
      const cn = Math.cos(ring.na), sn = Math.sin(ring.na), a = dx * cn + dy * sn, b = -dx * sn + dy * cn; return Math.sqrt((R * ring.asp * a) ** 2 + (R * b) ** 2);
    }
    const neckQ = L => clamp(L * .2, 20, 64);
    function radius(q, L, Rw) {
      const rd = film.rad, capL = Math.min(L, rd * 1.08), x = (q - (L - capL)) / capL;
      let r = mix(Rw, rd, sm(q / Math.min(L + 1, R * 1.5))) * (x > 0 ? Math.sqrt(Math.max(0, 1 - x * x)) : 1);
      if (film.k > 0) {
        const m = film.m, q0 = neckQ(L), lam = (L - q0) / m, w = Math.min(q0 * .95, lam * .32);
        for (let j = 0; j < m; j++) { const d = (q - q0 - j * lam) / w; r *= 1 - film.k * Math.exp(-d * d); }
        r *= 1 + .1 * film.k;
      }
      return r;
    }
    const S = { x: 0, y: 0, nx: 0, ny: 0 };
    function at(q) { // 背骨の上の点と法線
      const X = film.xs, Y = film.ys, c = spine.c; let i = spine.n - 2; while (i > 0 && c[i] < q) i--;
      const d = c[i] - c[i + 1] || 1, u = (q - c[i + 1]) / d; S.x = mix(X[i + 1], X[i], u); S.y = mix(Y[i + 1], Y[i], u);
      const a = Math.max(0, i - 5), b = Math.min(spine.n - 1, i + 6), tx = X[a] - X[b], ty = Y[a] - Y[b], l = Math.hypot(tx, ty) || 1; S.nx = -ty / l; S.ny = tx / l; return S;
    }
    // 片側の線を、同じ間かくの M+1 点に打ち直して、なめらかにする
    function comb(P, M, out, rev) {
      const n = P.length / 2, acc = [0]; for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(P[i * 2] - P[i * 2 - 2], P[i * 2 + 1] - P[i * 2 - 1]));
      const T = acc[n - 1], Q = []; for (let j = 0, k = 0; j <= M; j++) { const s = j / M * T; while (k < n - 2 && acc[k + 1] < s) k++; const u = n > 1 ? clamp((s - acc[k]) / (acc[k + 1] - acc[k] || 1), 0, 1) : 0, e = Math.min(n - 1, k + 1); Q.push(mix(P[k * 2], P[e * 2], u), mix(P[k * 2 + 1], P[e * 2 + 1], u)); }
      for (let w = 0; w < 5; w++) { let px = Q[0], py = Q[1]; for (let i = 1; i < M; i++) { const x = Q[i * 2], y = Q[i * 2 + 1]; Q[i * 2] = x + ((px + Q[i * 2 + 2]) / 2 - x) * .55; Q[i * 2 + 1] = y + ((py + Q[i * 2 + 3]) / 2 - y) * .55; px = x; py = y; } }
      if (rev) for (let i = M - 1; i >= 0; i--) out.push(Q[i * 2], Q[i * 2 + 1]); else for (let i = 0; i <= M; i++) out.push(Q[i * 2], Q[i * 2 + 1]);
    }
    function outline(q0, q1, M, out) { // q0→q1 を左側、もどりを右側に並べた閉じた輪郭
      const L = spine.L; at(0); const Rw = halfWidth(S.nx, S.ny), A = [], C = [], N = M + 8;
      const add = (P, x, y, tx, ty) => { const n = P.length; if (!n || (x - P[n - 2]) * tx + (y - P[n - 1]) * ty > 0) P.push(x, y); }; // 急なカーブの内側で、よじれる点は捨てる
      for (let j = 0; j <= N; j++) { const u = j / N, q = q0 + (q1 - q0) * (1 - Math.pow(1 - u, 1.7)), p = at(q), r = Math.max(0, radius(q, L, Rw)); add(A, p.x + p.nx * r, p.y + p.ny * r, p.ny, -p.nx); add(C, p.x - p.nx * r, p.y - p.ny * r, p.ny, -p.nx); }
      const e = at(q1); A.push(e.x, e.y); C.push(e.x, e.y); out.length = 0; comb(A, M, out, false); comb(C, M, out, true); return out;
    }

    /* ---- 玉 ---- */
    function addBubble(o) {
      if (bubs.length >= 44) { const i = bubs.findIndex(b => b.kind < 2); if (i >= 0) bubs.splice(i, 1); }
      const b = Object.assign({ id: ++uid, x: 0, y: 0, vx: 0, vy: 0, rb: 40, z: 0, dz: api.range(.09, .15), age: 0, life: api.range(9, 14), e: 0, ev: 0, ea: 0, ph: api.rand() * TAU, poly: null, kind: 0, host: 0 }, o);
      bubs.push(b); return b;
    }
    const persp = z => 1 / (1 + .5 * z);
    const om = rb => TAU / (.17 + rb * .0042);
    function drop(x, y, vx, vy, r) { if (drops.length < 130) drops.push({ x, y, vx, vy, r, t: 0, c: Math.floor(api.rand() * 5) }); }
    function pop(b, quiet) {
      const r = b.rb * persp(b.z), n = Math.round(clamp(5 + r * .11, 6, 24)); b.dead = true;
      for (let i = 0; i < n; i++) { const a = i / n * TAU + api.rand() * .4, s = api.range(30, 110) + r * .4; drop(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r, Math.cos(a) * s + b.vx * .4, Math.sin(a) * s * .8 - 50, api.range(1.8, 3.4) + r * .014); }
      if (rings.length < 16) rings.push({ x: b.x, y: b.y, r, t: 0 });
      for (const q of bubs) if (q.host === b.id) q.host = 0;
      if (t - lastPop > .05) { lastPop = t; sfx.tone({ f: freq(sizeNote(b.rb) + 7), to: freq(sizeNote(b.rb) + 7) * 1.5, dur: .07, vol: quiet ? .035 : .1 }); }
    }

    function release() { // くびれが切れた: 膜の管が m 個の玉になる
      const L = measure(), m = film.m, q0 = neckQ(L), lam = (L - q0) / m, sp = Math.hypot(ring.vx, ring.vy), pts = []; let big = null;
      let wsum = 0; const ws = []; for (let j = 0; j < m; j++) { const w = m > 1 ? api.range(.55, 1.45) : 1; ws.push(w); wsum += w; }
      for (let j = 0; j < m; j++) {
        outline(q0 + j * lam, q0 + (j + 1) * lam, 18, pts);
        let rb = Math.cbrt(.75 * film.vol * ws[j] / wsum / Math.PI); rb = clamp(rb, film.luck && film.path > 180 ? 126 : 15, 212); // ずっと速く振っている子にも、ときどき特大がくる
        const n = pts.length / 2; let A = 0, cx = 0, cy = 0, P = 0; const acc = [0];
        for (let i = 0; i < n; i++) { const k = (i + 1) % n, x0 = pts[i * 2], y0 = pts[i * 2 + 1], x1 = pts[k * 2], y1 = pts[k * 2 + 1], c = x0 * y1 - x1 * y0; A += c; cx += (x0 + x1) * c; cy += (y0 + y1) * c; P += Math.hypot(x1 - x0, y1 - y0); acc.push(P); }
        if (Math.abs(A) > 60) { cx /= 3 * A; cy /= 3 * A; } else { cx = pts[n]; cy = pts[n + 1]; }
        const sg = A >= 0 ? 1 : -1, th0 = Math.atan2(pts[1] - cy, pts[0] - cx), d = new Float32Array(PN * 2);
        for (let i = 0, k = 0; i < PN; i++) {
          const s = i / PN * P; while (k < n - 1 && acc[k + 1] < s) k++;
          const u = (s - acc[k]) / (acc[k + 1] - acc[k] || 1), e = (k + 1) % n, a = th0 + sg * i / PN * TAU;
          d[i * 2] = mix(pts[k * 2], pts[e * 2], u) - cx - rb * Math.cos(a); d[i * 2 + 1] = mix(pts[k * 2 + 1], pts[e * 2 + 1], u) - cy - rb * Math.sin(a);
        }
        const e = d.slice(), o = new Float32Array(PN * 2); // 大きなゆがみ e と、すぐ消える細かなゆがみ d に分ける
        for (let k = 0; k < 9; k++) { for (let i = 0; i < PN * 2; i++) o[i] = (e[(i + PN * 2 - 2) % (PN * 2)] + e[i] * 2 + e[(i + 2) % (PN * 2)]) / 4; e.set(o); }
        for (let i = 0; i < PN * 2; i++) d[i] -= e[i];
        const kick = m > 1 ? api.range(.10, .30) : .16;
        const b = addBubble({ x: cx, y: cy, rb, vx: clamp(ring.vx * kick, -230, 230) + (m > 1 ? api.range(-26, 26) : 0), vy: clamp(ring.vy * kick, -190, 190) + (m > 1 ? api.range(-46, 20) : 0), life: rb > 90 ? api.range(13, 18) : api.range(8, 13), poly: { d, e, th0, sg, t: 0, om: om(rb) * .92, la: om(rb) * .44 } });
        if (!big || rb > big.rb) big = b;
        made++;
        sfx.tone({ f: freq(sizeNote(rb)) * .8, to: freq(sizeNote(rb)), dur: .16 + rb * .002, vol: .15, delay: j * .07 });
      }
      dry++;
      // 小さな玉が大玉の中に入る
      if (big.rb > 105) { let c = 0; for (const q of bubs) if (q !== big && q.kind < 2 && !q.host && q.z < .6 && q.rb < big.rb * .42 && c < 5 && Math.hypot(q.x - big.x, q.y - big.y) < big.rb * 1.1) { q.host = big.id; c++; } }
      const need = 160 - clamp(dry - 7, 0, 8) * 5;
      if (big.rb >= need) {
        dry = 0; turns = 0; giants++; big.kind = 2; big.rb = Math.max(big.rb, 168);
        if (!ride) ride = { b: big, st: 'seek', t: 0, ox: 0, oy: 0, ovx: 0, ovy: 0, ext: 0 }; else big.kind = 3;
        [0, 2, 4].forEach((n, i) => sfx.tone({ f: freq(n), dur: .7, attack: .04, vol: .1, delay: i * .1 }));
      }
      // わっかに残った膜は、ぷるんと戻る
      const dx = film.xs[0] - ring.x, dy = film.ys[0] - ring.y, l = Math.hypot(dx, dy) || 1; film.bx = dx / l * 30; film.by = dy / l * 30; film.bvx = -film.bx * 9; film.bvy = -film.by * 9;
      film.grow = false; film.k = 0; film.on = 0; film.reg = mix(.16, .06, clamp(sp / 2200, 0, 1));
      for (let i = 0; i < 3; i++) drop(ring.x + api.range(-R, R) * .6, ring.y + R * .8, ring.vx * .15 + api.range(-30, 30), api.range(0, 60), api.range(2, 3.4));
    }

    function stepWand(dt) {
      modeT += dt;
      if (mode === 'held') { const k = 1 - Math.exp(-dt * 32); hand.x += (fing.x - hand.x) * k; hand.y += (fing.y - hand.y) * k; }
      else if (mode === 'glide') {
        hand.x += hand.vx * dt; hand.y += hand.vy * dt; const f = Math.exp(-6.5 * dt); hand.vx *= f; hand.vy *= f;
        if (modeT > .55 && !film.grow) { mode = 'back'; modeT = 0; }
      } else if (mode === 'back') {
        const w = 7.5; hand.vx += ((REST.x - hand.x) * w * w - 2 * w * hand.vx) * dt; hand.vy += ((REST.y - 40 * clamp(Math.abs(REST.x - hand.x) / 200, 0, 1) - hand.y) * w * w - 2 * w * hand.vy) * dt;
        hand.x += hand.vx * dt; hand.y += hand.vy * dt;
        if (Math.hypot(hand.x - REST.x, hand.y - REST.y) < 7) { mode = 'rest'; modeT = 0; foamV -= 5; sfx.noise({ f: 900, to: 400, dur: .16, vol: .07 }); sfx.tone({ f: 330, to: 262, dur: .12, vol: .06 }); for (let i = 0; i < 7; i++) drop(REST.x + api.range(-50, 50), REST.y + 46, api.range(-90, 90), api.range(-230, -90), api.range(2, 4)); }
      } else { hand.x += (REST.x - hand.x) * .2; hand.y += (REST.y - hand.y) * .2; hand.vx = hand.vy = 0; }
      hand.x = clamp(hand.x, 10, W - 10); hand.y = clamp(hand.y, 110, H - 6);
      const len = clamp(hand.y - 118, 70, 170), rest = mode === 'rest' || mode === 'back';
      const tx = hand.x + (rest ? 14 : 0), ty = hand.y - len, w = rest ? 24 : 30;
      ring.vx += ((tx - ring.x) * w * w - 1.7 * w * ring.vx) * dt; ring.vy += ((ty - ring.y) * w * w - 1.7 * w * ring.vy) * dt;
      let s = Math.hypot(ring.vx, ring.vy); if (s > 4200) { ring.vx *= 4200 / s; ring.vy *= 4200 / s; s = 4200; }
      ring.x += ring.vx * dt; ring.y += ring.vy * dt;
      if (s > 36) { let d = Math.atan2(ring.vy, ring.vx) - ring.na; d -= Math.PI * Math.round(d / Math.PI); ring.na += d * (1 - Math.exp(-dt * 13 * clamp(s / 300, 0, 1))); }
      else if (rest) { let d = .25 - ring.na; d -= Math.PI * Math.round(d / Math.PI); ring.na += d * dt * 2; }
      ring.asp += (mix(.9, .38, Math.max(sm(s / 520), film.grow ? sm(film.path / 170) * .88 : 0)) - ring.asp) * (1 - Math.exp(-dt * 10));
      stepFilm(dt, s, mode === 'held' || mode === 'glide');
      const v = clamp(s / 2600, 0, 1); whoosh.set({ f: 320 + v * 900, vol: rest ? 0 : v * .10 });
      hum.set({ f: film.grow ? 300 - clamp(film.path, 0, 900) * .13 + film.k * 160 : 300, vol: film.grow ? .03 + .03 * clamp(film.path / 500, 0, 1) : 0 });
    }

    function stepFilm(dt, s, active) { // のびる → くびれる → 切れる
      const f = film;
      if (!f.grow) {
        f.on = Math.min(1, f.on + dt / f.reg);
        const cap = 58 / Math.max(58, s * .085), gx = -ring.vx * .085 * cap + wind * .35 + 5 * Math.sin(t * 2.1), gy = -ring.vy * .085 * cap + 4 * Math.sin(t * 1.63 + 1), w = 15;
        f.bvx += ((gx - f.bx) * w * w - .42 * w * f.bvx) * dt; f.bvy += ((gy - f.by) * w * w - .42 * w * f.bvy) * dt; f.bx += f.bvx * dt; f.by += f.bvy * dt;
        const l = Math.hypot(f.bx, f.by); if (l > 90) { f.bx *= 90 / l; f.by *= 90 / l; }
        if (active && f.on >= 1 && s > 42) { // のび始め
          f.grow = true; f.k = 0; f.m = 1; f.vol = 0; f.path = 0; f.peak = s; f.sp = s; f.luck = dry >= 12; f.rad = R * .9; const q = 1 / s;
          f.xs = [ring.x - ring.vx * q * 14, ring.x]; f.ys = [ring.y - ring.vy * q * 14, ring.y];
        }
        return;
      }
      const X = f.xs, Y = f.ys, n = X.length;
      if (!f.k) { f.path += s * dt; f.vol += Math.PI * Math.pow(R * mix(1, f.luck ? .8 : .36, sm((s - 450) / 1350)), 2) * s * dt; }
      f.sp += (s - f.sp) * Math.min(1, dt * 8); f.peak = Math.max(f.peak * (1 - dt * .5), f.sp);
      const dr = .40 * dt, wk = dt * .5 * clamp(s / 500, 0, 1); for (let i = 0; i < n - 1; i++) { X[i] += ring.vx * dr + wind * wk; Y[i] += ring.vy * dr - 5 * wk; }
      for (let q = 0; q < 2; q++) for (let i = 1; i < n - 1; i++) { X[i] += ((X[i - 1] + X[i + 1]) / 2 - X[i]) * .3; Y[i] += ((Y[i - 1] + Y[i + 1]) / 2 - Y[i]) * .3; }
      X[n - 1] = ring.x; Y[n - 1] = ring.y;
      if (Math.hypot(X[n - 1] - X[n - 2], Y[n - 1] - Y[n - 2]) > 15 && n < 180) { X.push(ring.x); Y.push(ring.y); }
      const L = measure(), want = clamp(Math.sqrt(f.vol / (Math.PI * .78 * Math.max(L, R * .8))), R * .34, R * 1.5); f.rad += (want - f.rad) * Math.min(1, dt * 9);
      if (!f.k) {
        const i = Math.max(0, X.length - 5), dx = ring.x - X[i], dy = ring.y - Y[i], back = s > 140 && ring.vx * dx + ring.vy * dy < .1 * s * Math.hypot(dx, dy);
        const maxL = mix(1050, 330, clamp((f.sp - 750) / 1500, 0, 1)), slow = f.sp < Math.max(30, f.peak * .32) || (s < 60 && f.sp < f.peak * .55), end = !active || slow || back;
        if (f.path > maxL || end) {
          if (f.path < 62) { f.grow = false; f.bx = X[0] - ring.x; f.by = Y[0] - ring.y; f.bvx = -f.bx * 6; f.bvy = -f.by * 6; return; } // 短いと切れずに戻る
          const lam = f.sp < 860 || f.luck ? 5000 : mix(330, 74, clamp((f.sp - 860) / 900, 0, 1)); f.m = clamp(Math.round(f.path / lam), 1, 6); f.k = .001; f.kr = 1 / mix(.26, .075, clamp((Math.max(f.sp, back ? 1600 : 0) - 400) / 1600, 0, 1));
        }
      } else { f.k += dt * f.kr; if (f.k >= .97) release(); }
    }

    function stepBubbles(dt) {
      const s = Math.hypot(ring.vx, ring.vy);
      for (const b of bubs) {
        b.age += dt; const sc = persp(b.z), w = om(b.rb);
        b.ev += (-w * w * b.e - .16 * w * b.ev) * dt; b.e = clamp(b.e + b.ev * dt, -.26, .26);
        if (b.poly) { b.poly.t += dt; if (Math.exp(-b.poly.la * b.poly.t) < .02) b.poly = null; }
        if (b.kind >= 2) continue;
        if (b.host) {
          const h = bubs.find(q => q.id === b.host); if (!h || h.dead) { b.host = 0; continue; }
          b.z = h.z; const lim = Math.max(6, (h.rb - b.rb) * persp(h.z) * .86);
          b.vx += ((h.vx + 22 * Math.sin(t * .9 + b.ph)) - b.vx) * 3 * dt; b.vy += ((h.vy + 22 * Math.cos(t * .8 + b.ph * 2)) - b.vy) * 3 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
          const dx = b.x - h.x, dy = b.y - h.y, d = Math.hypot(dx, dy); if (d > lim) { const k = lim / d; b.x += (h.x + dx * k - b.x) * .25; b.y += (h.y + dy * k - b.y) * .25; }
          continue;
        }
        let ax = wind * 1.5 + 12 * Math.sin(b.y * .011 + t * .7 + b.ph), ay = (b.rb < 60 ? -25 : -15) + 12 * Math.sin(b.x * .009 + t * .9 + b.ph);
        if (s > 120 && b.z < .95 && b.age > .25) { const dx = b.x - ring.x, dy = b.y - ring.y, q = Math.exp(-(dx * dx + dy * dy) / ((R * 1.5 + b.rb) ** 2)); ax += clamp(ring.vx, -1500, 1500) * .5 * q; ay += clamp(ring.vy, -1500, 1500) * .5 * q; if (q > .2) { b.ev += (api.rand() - .3) * s * q * .0009; b.ea = Math.atan2(ring.vy, ring.vx); } }
        if (b.esc !== undefined) { // ごほうびの大玉のまわりを、小玉がめぐる
          if (ride && ride.st === 'lift' && ride.t < (8 + ride.ext) * .66) { const a = b.esc + ride.t * .85, o = ride.b.rb + 44 + 22 * Math.sin(b.ph + t), g = sm(ride.t / 1.6) * 3.2; ax = ride.b.vx + (ride.b.x + Math.cos(a) * o - b.x) * g; ay = ride.b.vy + (ride.b.y + Math.sin(a) * o * .92 - b.y) * g; b.vx += (ax - b.vx) * 3 * dt; b.vy += (ay - b.vy) * 3 * dt; } else if (ride === null) b.esc = undefined;
        }
        const k = (b.rb < 60 ? 2.4 : 1.5) * dt; b.vx += (ax - b.vx) * k; b.vy += (ay - b.vy) * k; b.x += b.vx * dt; b.y += b.vy * dt;
        const z0 = b.z; b.z += b.dz * dt; const r = b.rb * sc;
        if (z0 < 1 && b.z >= 1 && b.y + r * .8 > RAIL && b.y - r < DECK) { // 手すりに触れた
          const cy = RAIL - 6; for (let i = 0; i < 6; i++) drop(b.x + api.range(-r, r) * .7, cy, api.range(-40, 40), api.range(-120, -30), api.range(2, 4)); pop(b); continue;
        }
        if (b.z < .95 && b.age > .4) for (const p of plants) { const dx = b.x - p.hx, dy = b.y - p.hy; if (dx * dx + dy * dy < (p.hr * .8 + r * .85) ** 2) { p.v += (dx < 0 ? 1 : -1) * (.5 + r * .012); pop(b); break; } }
        if (b.dead) continue;
        const fl = mix(985, DECK, clamp(b.z, 0, 1)) - r; if (b.z < 1 && b.y > fl) { b.y += (fl - b.y) * .12; if (b.vy > 40) { b.ev += 1.2; b.ea = Math.PI / 2; b.vy *= -.4; } }
        if (b.age > b.life) { pop(b, true); continue; }
        if (b.x < -320 || b.x > 1690 || b.y < -260) b.dead = true;
      }
      for (let i = 0; i < bubs.length; i++) for (let j = i + 1; j < bubs.length; j++) { // やわらかい押し合い
        const a = bubs[i], b = bubs[j]; if (a.host || b.host || a.kind >= 2 || b.kind >= 2 || Math.abs(a.z - b.z) > .3) continue;
        const dx = b.x - a.x, dy = b.y - a.y, m = (a.rb + b.rb) * persp((a.z + b.z) / 2) * .97, d2 = dx * dx + dy * dy; if (d2 >= m * m || d2 < 1) continue;
        const d = Math.sqrt(d2), o = (m - d) * .05, ma = a.rb * a.rb, mb = b.rb * b.rb, u = mb / (ma + mb), nx = dx / d, ny = dy / d;
        a.x -= nx * o * u; a.y -= ny * o * u; b.x += nx * o * (1 - u); b.y += ny * o * (1 - u); a.vx -= nx * o * u * 9; a.vy -= ny * o * u * 9; b.vx += nx * o * (1 - u) * 9; b.vy += ny * o * (1 - u) * 9;
        a.ev -= o * .03 * u; b.ev -= o * .03 * (1 - u); a.ea = b.ea = Math.atan2(ny, nx);
      }
      bubs = bubs.filter(b => !b.dead);
    }

    function stepRide(dt) {
      for (const b of bubs) if (b.kind === 3) { // ごほうび中にできた2つめの大玉は、くっついてひとつになる
        if (!ride) { ride = { b, st: 'seek', t: 0, ox: 0, oy: 0, ovx: 0, ovy: 0, ext: 0 }; b.kind = 2; continue; }
        const q = ride.b, dx = q.x - b.x, dy = q.y - b.y, d = Math.hypot(dx, dy) || 1;
        b.vx += (dx / d * 330 - b.vx) * 2.2 * dt; b.vy += (dy / d * 330 - b.vy) * 2.2 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (d < (b.rb + q.rb) * .72 && ride.st === 'lift') {
          b.dead = true; for (const c of bubs) if (c.host === b.id) c.host = q.id;
          q.rb = ride.big = Math.min(240, Math.cbrt(q.rb ** 3 + b.rb ** 3)); q.ea = Math.atan2(dy, dx); q.e = .2; q.ev = 0; ride.ext = Math.min(5, ride.ext + 2); ride.ovx += b.vx * .5; ride.ovy += b.vy * .5; kor.joy = 1;
          [0, 2, 4, 5].forEach((n, i) => sfx.tone({ f: freq(n + 3), dur: .5, attack: .02, vol: .1, delay: i * .08 })); api.spark(q.x, q.y);
        }
      }
      if (!ride) return;
      const b = ride.b; ride.t += dt;
      if (ride.st === 'seek') { // ころんのほうへ、ふわりと
        const tx = K.x, ty = K.y - 84, dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy), w = 2.1 + ride.t * .5, hold = sm(ride.t / .7);
        const gy = ty - 130 * clamp(Math.abs(dx) / 260 - .15, 0, 1);
        b.vx += (dx * w * w * hold - 2 * w * b.vx) * dt; b.vy += ((gy - b.y) * w * w * hold - 2 * w * b.vy) * dt; const v = Math.hypot(b.vx, b.vy); if (v > 560) { b.vx *= 560 / v; b.vy *= 560 / v; }
        b.x += b.vx * dt; b.y += b.vy * dt; kor.joy = Math.max(kor.joy, clamp(1 - d / 500, 0, .55));
        if ((d < 26 && ride.t > .8) || ride.t > 7) {
          ride.st = 'lift'; ride.t = 0; ride.big = Math.min(226, b.rb * 1.12); ride.x0 = b.x; ride.y0 = b.y; b.ea = Math.PI / 2; b.e = -.14; b.ev = 0; b.poly = null; api.spark(b.x, b.y);
          [0, 2, 3, 5, 7, 9].forEach((n, i) => sfx.tone({ f: freq(n + 2), dur: .9, attack: .02, type: 'sine', vol: .11, delay: i * .11 }));
          for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; addBubble({ x: K.x + Math.cos(a) * 150, y: K.y - 6 + Math.sin(a) * 34, rb: api.range(13, 30), vx: Math.cos(a) * 90, vy: api.range(-170, -60), life: api.range(8, 12), kind: 0, dz: .03, esc: a }); }
        }
      } else {
        b.rb += (ride.big - b.rb) * Math.min(1, dt * 2.5); const T = 8 + ride.ext, u = ride.t / T, up = sm(u / .42) * (1 - sm((u - .60) / .40)), top = 470;
        ride.ovx += (-ride.ox * 2.2 - ride.ovx * 1.5) * dt; ride.ovy += (-ride.oy * 2.2 - ride.ovy * 1.5) * dt;
        const s = Math.hypot(ring.vx, ring.vy); if (s > 150) { const dx = b.x - ring.x, dy = b.y - ring.y, q = Math.exp(-(dx * dx + dy * dy) / (260 * 260)); ride.ovx += clamp(ring.vx, -1500, 1500) * q * 1.3 * dt; ride.ovy += clamp(ring.vy, -1500, 1500) * q * .8 * dt; b.ev += s * q * .0011 * (api.rand() - .3); }
        ride.ox = clamp(ride.ox + ride.ovx * dt, -240, 150); ride.oy = clamp(ride.oy + ride.ovy * dt, -90, 90);
        const nx = ride.x0 + (Math.sin(ride.t * .95) * 74 - 70 + ride.ox) * up, ny = ride.y0 - top * up + (Math.sin(ride.t * 1.7) * 13 + ride.oy) * up;
        b.vx = (nx - b.x) / dt; b.vy = (ny - b.y) / dt; b.x = nx; b.y = ny; kor.joy = 1; kor.air = true;
        const lag = b.rb * .02 * Math.sin(ride.t * 2.1); kor.x = b.x - K.x + lag; kor.y = b.y + 84 - K.y; kor.vy = b.vy;
        if (u > .82 && b.y + b.rb * .86 > 940) { // 床に触れて、しずくになる
          pop(b); for (let i = 0; i < 26; i++) { const a = -Math.PI * api.rand(); drop(b.x + Math.cos(a) * b.rb, b.y + Math.sin(a) * b.rb, Math.cos(a) * 160, Math.sin(a) * 190 - 60, api.range(3, 6)); }
          [9, 7, 5].forEach((n, i) => sfx.tone({ f: freq(n + 2), dur: .3, vol: .08, delay: i * .06 })); ride = null; kor.vy = 40;
        }
      }
    }

    function stepKoron(dt) {
      const riding = ride && ride.st === 'lift';
      if (!riding) {
        kor.joy = Math.max(0, kor.joy - dt * (kor.air ? 0 : .55));
        if (kor.y < 0 || kor.vy < 0) { kor.air = true; kor.vy += 620 * dt; kor.vy = Math.min(kor.vy, 210); kor.y += kor.vy * dt; if (kor.y >= 0) { kor.y = 0; kor.sv = -4.2 * clamp(kor.vy / 200, .3, 1); kor.vy = kor.vy > 90 ? -kor.vy * .55 : 0; kor.air = kor.vy < 0; sfx.tone({ f: 262, to: 196, dur: .12, vol: .08 }); } }
        kor.x += -kor.x * Math.min(1, dt * 6);
        if (!kor.air && (kor.hop -= dt) < 0) { kor.hop = api.range(3.5, 7); if (kor.joy < .2) kor.vy = -110; }
      }
      kor.sv += (-kor.sq * 260 - kor.sv * 13) * dt; kor.sq = clamp(kor.sq + kor.sv * dt, -.2, .2);
      let gx = REST.x, gy = REST.y - 160; // 目は、いちばん気になるものへ
      if (mode === 'held' || mode === 'glide') { gx = ring.x; gy = ring.y; } else { let best = 26; for (const b of bubs) if (b.rb * persp(b.z) > best && b.z < 1.6) { best = b.rb * persp(b.z); gx = b.x; gy = b.y; } }
      if (ride) { gx = riding ? K.x + kor.x - 200 * Math.cos(t * .7) : ride.b.x; gy = riding ? K.y + kor.y - 140 : ride.b.y; }
      const q = Math.min(1, dt * 7); kor.lx += (clamp((gx - K.x - kor.x) / 260, -1, 1) - kor.lx) * q; kor.ly += (clamp((gy - (K.y + kor.y - 90)) / 260, -1, 1) - kor.ly) * q;
    }

    function update(dt) {
      t += dt;
      if ((nextGust -= dt) < 0) { nextGust = api.range(5, 9); gust = 1; } gust = Math.max(0, gust - dt * .45);
      wind = 13 + 6 * Math.sin(t * .37) + 34 * Math.sin(Math.min(1, gust) * Math.PI);
      if ((nextAmb -= dt) < 0) { nextAmb = api.range(1.6, 3.4); if (bubs.length < 26) { addBubble({ x: REST.x + api.range(-60, 60), y: REST.y + 40, rb: api.range(8, 19), vx: api.range(-10, 26), vy: -60, life: api.range(6, 10), kind: 1 }); foamV -= .8; } }
      foamV += (-foamS * 190 - foamV * 9) * dt; foamS = clamp(foamS + foamV * dt, -.3, .3);
      for (const p of plants) { p.v += (-p.a * 34 - p.v * 3.2 + (wind - 13) * .012) * dt; p.a = clamp(p.a + p.v * dt, -.3, .3); }
      stepWand(dt); stepBubbles(dt); stepRide(dt); stepKoron(dt);
      for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.t += dt; d.vy += 640 * dt; d.vx *= 1 - dt; d.x += d.vx * dt; d.y += d.vy * dt; if (d.t > 1.5 || d.y > 1000) drops.splice(i, 1); }
      for (let i = rip.length - 1; i >= 0; i--) if ((rip[i].t += dt) > .6) rip.splice(i, 1);
      for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > .35) rings.splice(i, 1);
    }

    /* ---- 描く ---- */
    function traceOpen(g, p) { const n = p.length / 2; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(p[i * 2], p[i * 2 + 1], (p[i * 2] + p[i * 2 + 2]) / 2, (p[i * 2 + 1] + p[i * 2 + 3]) / 2); g.lineTo(p[n * 2 - 2], p[n * 2 - 1]); }
    function trace(g, p) { const n = p.length / 2; g.beginPath(); g.moveTo((p[n * 2 - 2] + p[0]) / 2, (p[n * 2 - 1] + p[1]) / 2); for (let i = 0; i < n; i++) { const k = (i + 1) % n; g.quadraticCurveTo(p[i * 2], p[i * 2 + 1], (p[i * 2] + p[k * 2]) / 2, (p[i * 2 + 1] + p[k * 2 + 1]) / 2); } g.closePath(); }
    const RB = ['rgba(120,232,255,', 'rgba(150,150,255,', 'rgba(255,130,214,', 'rgba(255,208,110,', 'rgba(150,246,180,'];
    function skin(g, pts, rd, al, open) { // のびた膜: 虹のしま + ふちの濃い色 + 照り
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const n = pts.length / 2; for (let i = 0; i < n; i++) { const x = pts[i * 2], y = pts[i * 2 + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (open) { x0 = Math.min(x0, ring.x - R); x1 = Math.max(x1, ring.x + R); y0 = Math.min(y0, ring.y - R); y1 = Math.max(y1, ring.y + R); }
      const w = x1 - x0, h = y1 - y0; g.save(); trace(g, pts);
      if (open) { let A = 0; for (let i = 0; i < n; i++) { const k = (i + 1) % n; A += pts[i * 2] * pts[k * 2 + 1] - pts[k * 2] * pts[i * 2 + 1]; } const c = Math.cos(ring.na), q = Math.sin(ring.na), e = R * ring.asp; g.moveTo(ring.x + e * c, ring.y + e * q); g.ellipse(ring.x, ring.y, e, R, ring.na, 0, TAU, A < 0); g.closePath(); } // わっかの口まで、ひと続きの膜にする
      g.save(); g.clip();
      g.globalAlpha = .36 * al; const m = Math.max(w, h, 260); g.drawImage(sheet, (x0 + x1 - m) / 2, (y0 + y1 - m) / 2, m, m);
      g.globalAlpha = al;
      const ph = t * .11, line = open ? traceOpen : trace, st = []; for (let i = 0; i < 9; i++) st.push([((i / 9 + ph) % 1), RB[i % 5]]);
      g.lineJoin = 'round';
      [[.62, .11], [.36, .17], [.17, .32], [.07, .55]].forEach(([lw, a]) => { const e = g.createLinearGradient(x0, y0, x0 + Math.max(w, 120), y0 + Math.max(h, 120)); for (const [o, c] of st) e.addColorStop(o, c + a + ')'); g.strokeStyle = e; g.lineWidth = rd * lw * 2; line(g, pts); g.stroke(); });
      g.restore(); g.globalAlpha = al; line(g, pts); g.strokeStyle = 'rgba(255,255,255,.80)'; g.lineWidth = 2.6; g.stroke(); g.restore();
    }
    const tmp = [];
    function polyPts(b) {
      const q = b.poly, c0 = Math.exp(-q.la * q.t) * Math.cos(q.om * q.t), c = c0 < 0 ? c0 * .7 : c0, c2 = Math.exp(-q.la * 3.2 * q.t), sc = persp(b.z), ce = Math.cos(b.ea), se = Math.sin(b.ea); tmp.length = 0;
      for (let i = 0; i < PN; i++) { const a = q.th0 + q.sg * i / PN * TAU; let x = b.rb * Math.cos(a) + q.e[i * 2] * c + q.d[i * 2] * c2, y = b.rb * Math.sin(a) + q.e[i * 2 + 1] * c + q.d[i * 2 + 1] * c2; const u = (x * ce + y * se) * (1 + b.e), v = (-x * se + y * ce) * (1 - b.e); tmp.push(b.x + (u * ce - v * se) * sc, b.y + (u * se + v * ce) * sc); }
      return tmp;
    }
    function ball(g, b, back) {
      const r = b.rb * persp(b.z), tw = Math.sin(t * .5 + b.ph) * .5 + b.ph;
      const fade = b.kind === 1 ? clamp(b.age * 3, 0, 1) : 1;
      if (r < 25) { g.save(); g.globalAlpha = fade; g.translate(b.x, b.y); g.rotate(b.ea); g.scale(1 + b.e, 1 - b.e); g.rotate(-b.ea); g.drawImage(mini, -r, -r, r * 2, r * 2); g.restore(); return; }
      if (b.poly) {
        const w = clamp(Math.exp(-b.poly.la * b.poly.t) * 1.25, 0, 1), p = polyPts(b);
        skin(g, p, Math.min(r, 96), w, false); g.save(); g.globalAlpha = 1 - w; trace(g, p); g.clip();
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < p.length; i += 2) { x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]); y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]); }
        g.translate((x0 + x1) / 2, (y0 + y1) / 2); g.scale((x1 - x0) / 2 / r, (y1 - y0) / 2 / r); g.save(); g.rotate(tw); g.drawImage(disc, -r, -r, r * 2, r * 2); g.restore(); g.drawImage(gloss, -r, -r, r * 2, r * 2); g.restore(); return;
      }
      g.save(); g.translate(b.x, b.y); g.rotate(b.ea); g.scale(1 + b.e, 1 - b.e); g.rotate(-b.ea); if (back === 1) { g.scale(-.97, .97); g.globalAlpha = .5; } else g.globalAlpha = back === 2 ? .80 : fade;
      g.save(); g.rotate(tw); g.drawImage(disc, -r, -r, r * 2, r * 2); g.restore(); g.globalAlpha = fade; if (back !== 1) g.drawImage(gloss, -r, -r, r * 2, r * 2); g.restore();
    }

    const FG = [[-150, 1130, 1.1, -.1, 5], [-40, 1140, 1.02, -.42, 0], [-6, 1150, .92, .30, 1.4], [-70, 1160, .86, .72, 2.2], [1520, 1130, 1.1, .1, 1], [1408, 1140, 1.02, .42, 2.6], [1372, 1150, .92, -.30, 4], [1436, 1160, .86, -.72, 3.2]];
    const DC = ['#bff3ff', '#ffd0ee', '#fff0b4', '#cdbcff', '#ffffff'], sl = [];
    function drawWand(g) {
      const hx = hand.x - ring.x, hy = hand.y - ring.y, hl = Math.hypot(hx, hy) || 1, dx = hx / hl, dy = hy / hl, hl2 = Math.min(hl, 200), HX = ring.x + dx * hl2, HY = ring.y + dy * hl2;
      const cn = Math.cos(ring.na), sn = Math.sin(ring.na), a = R * ring.asp, u = dx * cn + dy * sn, v = -dx * sn + dy * cn, q = Math.sqrt((a * u) ** 2 + (R * v) ** 2) || 1;
      const px = a * a * u / q, py = R * R * v / q, ax = ring.x + px * cn - py * sn, ay = ring.y + px * sn + py * cn;
      // 柄
      let ex = HX - ax, ey = HY - ay; const el = Math.hypot(ex, ey) || 1; ex /= el; ey /= el; const bx = HX + ex * 52, by = HY + ey * 52, nx = -ey, ny = ex;
      g.lineCap = 'round'; const line = (x0, y0, x1, y1, w, c, o) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0 + nx * o, y0 + ny * o); g.lineTo(x1 + nx * o, y1 + ny * o); g.stroke(); };
      line(ax, ay, bx, by, 19, '#a8605c', 0); line(ax, ay, bx, by, 14, '#f0b483', ny > 0 ? -1.5 : 1.5); line(ax, ay, bx, by, 4, 'rgba(255,244,220,.85)', nx * .7 + ny * .7 > 0 ? -4 : 4);
      const Lh = Math.hypot(bx - ax, by - ay); g.lineCap = 'butt'; for (const d of [Lh - 74, Lh - 50, Lh - 26]) if (d > 16) { line(ax + ex * d, ay + ey * d, ax + ex * (d + 12), ay + ey * (d + 12), 20, '#ef6f6c', 0); line(ax + ex * d, ay + ey * d, ax + ex * (d + 12), ay + ey * (d + 12), 5, 'rgba(255,220,206,.8)', nx * .7 + ny * .7 > 0 ? -5 : 5); }
      oval(g, bx, by, 15, 15, rad(g, bx - 5, by - 6, 1, 18, '#fff3cf', [.45, '#ffc75f'], [1, '#d9825a']));
      // 膜
      const el2 = () => { g.beginPath(); g.ellipse(ring.x, ring.y, a, R, ring.na, 0, TAU); };
      if (film.grow) {
        measure(); outline(0, spine.L, 32, sl); skin(g, sl, Math.min(film.rad, 90), clamp(spine.L / 50, 0, 1), true); streak(g, sl);
      }
      g.save(); el2(); g.clip(); g.globalAlpha = (film.grow ? mix(.52, .26, clamp(spine.L / 50, 0, 1)) : .52) * film.on; const wob = 1 + .05 * Math.sin(t * 3.1); g.translate(ring.x + film.bx * .5, ring.y + film.by * .5); g.rotate(ring.na * .5); g.drawImage(sheet, -R * 1.25 * wob, -R * 1.25, R * 2.5 * wob, R * 2.5); g.restore();
      if (!film.grow && film.on > .15) { // ぷるんとふくらんだ膜の照り
        g.save(); el2(); g.clip(); g.globalAlpha = film.on; const gx = ring.x + film.bx * 1.1, gy = ring.y + film.by * 1.1;
        g.fillStyle = rad(g, gx - R * .2, gy - R * .25, 4, R * 1.1, 'rgba(255,255,255,.36)', [.5, 'rgba(255,255,255,.06)'], [1, 'rgba(255,255,255,.30)']); g.fillRect(ring.x - R, ring.y - R, R * 2, R * 2);
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 9; g.lineCap = 'round'; g.translate(ring.x + film.bx * .45, ring.y + film.by * .45); g.rotate(ring.na); g.scale(ring.asp, 1); g.rotate(-ring.na); g.beginPath(); g.arc(0, 0, R * .70, Math.PI * 1.12, Math.PI * 1.40); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, R * .74, Math.PI * .16, Math.PI * .32); g.stroke(); g.restore();
      }
      // わっか
      el2(); g.strokeStyle = '#17757f'; g.lineWidth = 21; g.stroke(); g.strokeStyle = lin(g, ring.x - R, ring.y - R, ring.x + R, ring.y + R, '#5fe6d6', [.5, '#27b9b6'], [1, '#1a93a4']); g.lineWidth = 16; g.stroke();
      g.setLineDash([4, 11]); g.strokeStyle = 'rgba(8,92,108,.26)'; g.lineWidth = 16; g.stroke(); g.setLineDash([]);
      g.save(); g.translate(-2.5, -3.5); el2(); g.strokeStyle = 'rgba(214,255,246,.85)'; g.lineWidth = 3.6; g.stroke(); g.restore();
      // 柄の付け根
      oval(g, ax, ay, 14, 14, rad(g, ax - 4, ay - 5, 1, 16, '#fff0c8', [.5, '#ffc45c'], [1, '#d57f55']));
    }
    function streak(g, p) { // 管の上側に、やわらかい光の帯
      const n = p.length / 2, M = (n - 1) / 2; let up = 0, l0 = 0, l1 = 0; for (let j = 3; j < M; j += 4) up += p[(n - 1 - j) * 2 + 1] - p[j * 2 + 1];
      for (let j = 1; j <= M; j++) { l0 += Math.hypot(p[j * 2] - p[j * 2 - 2], p[j * 2 + 1] - p[j * 2 - 1]); const a = ((n - j) % n) * 2, b = (n - 1 - j) * 2; if (j > 1) l1 += Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1]); }
      if (Math.abs(l0 - l1) > (l0 + l1) * .10) up = l0 - l1; // 曲がった膜では、外側が光る
      const L = spine.L; if (L < 60) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
      const pt = j => { const a = j * 2, b = ((n - 1 - j + n) % n) * 2, k = up > 0 ? .20 : .80; return [mix(p[a], p[b], k), mix(p[a + 1], p[b + 1], k)]; };
      for (const [w, a, j0, j1] of [[17, .20, .16, .78], [8, .62, .22, .72]]) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w; g.beginPath(); for (let j = Math.round(M * j0), f = 1; j <= M * j1; j++, f = 0) { const q = pt(j); f ? g.moveTo(q[0], q[1]) : g.lineTo(q[0], q[1]); } g.stroke(); }
      g.restore();
    }

    function koron(g) {
      const riding = ride && ride.st === 'lift', x = K.x + kor.x, y = K.y + kor.y;
      if (!riding) { const k = clamp(1 + kor.y / 300, .3, 1); oval(g, K.x + kor.x * .6 + 6, K.y + 1, 60 * k, 13 * k, 'rgba(120,40,70,.28)'); }
      g.save(); g.translate(x, y); if (riding) g.rotate(Math.sin(ride.t * 1.3) * .13); g.scale(1 - kor.sq * .8, 1 + kor.sq);
      const flap = kor.air ? .5 + .5 * Math.sin(t * 15) : 1; api.buddy(g, { x: 0, y: 0, s: K.s * (1 + .012 * Math.sin(t * 2.4)), lookX: kor.lx, lookY: kor.ly, joy: riding ? .72 + .28 * Math.sin(t * 6) : kor.air && kor.y < -8 ? .65 * flap + .35 : kor.joy, blink: !riding && t % 3.9 < .13 }); g.restore();
    }

    function draw(g, view) {
      const tq = Math.floor(t * 30) / 30; if (tq !== texT) { texT = tq; texDisc(tq * 1.6); texSheet(tq * 1.9 + 40); }
      g.drawImage(sky, B.x, B.y, B.w, B.h);
      for (const [im, w, h, x, y, v] of clouds) { const s = B.w + 700; g.drawImage(im, ((x + 700 + t * v) % s) - 700 + 60, y + Math.sin(t * .2 + x) * 4, w, h); }
      g.strokeStyle = 'rgba(122,82,140,.6)'; g.lineWidth = 3.4; g.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const x = ((t * 21 + i * 44 + 300) % 2300) - 300, y = 300 + i * 17 * (i % 2 ? 1 : -1) + Math.sin(t * .6 + i) * 9, f = Math.sin(t * 6.5 + i * 1.3) * 6; g.beginPath(); g.moveTo(x - 13, y - 4 - f); g.quadraticCurveTo(x - 5, y - 5, x, y); g.quadraticCurveTo(x + 5, y - 5, x + 13, y - 4 - f); g.stroke(); }
      g.drawImage(town, B.x, 300, B.w, 540);
      for (const b of bubs) if (b.z >= 1) ball(g, b);
      g.drawImage(deck, B.x, 600, B.w, 484);
      for (const p of plants) { g.save(); g.translate(p.x, p.y); g.rotate(p.a + Math.sin(t * 1.25 + p.p) * .022); g.drawImage(p.im, -p.w / 2, -p.h, p.w, p.h); g.restore(); }
      // 玉を通った光が床に落ちる
      for (const b of bubs) if (b.rb > 48 && b.z < 1 && !b.host) { const y = mix(972, 858, b.z), a = clamp(1 - (y - b.y) / 760, 0, 1) * .5, w = b.rb * persp(b.z); g.save(); g.globalAlpha = a; g.translate(b.x + 46, y); g.scale(1, .2); g.rotate(b.ph); g.drawImage(halo, -w * 1.15, -w * 1.15, w * 2.3, w * 2.3); g.restore(); }
      const lift = ride && ride.st === 'lift';
      if (!lift) koron(g);
      g.drawImage(tub, REST.x - 130, 818, 260, 150);
      const atRest = mode === 'rest' || (mode === 'back' && Math.hypot(hand.x - REST.x, hand.y - REST.y) < 90);
      if (atRest) drawWand(g);
      g.save(); g.translate(REST.x, 878); g.scale(1 - foamS * .5, 1 + foamS); g.drawImage(foam, -105, -76, 210, 90); g.restore();
      for (const b of bubs) if (b.z < 1 && b.kind < 2 && !b.host) ball(g, b);
      for (const b of bubs) if (b.kind >= 2) {
        const mine = lift && ride.b === b;
        if (mine) { const s = b.rb * (2.0 + .08 * Math.sin(t * 2)), k = sm(ride.t / .8); g.save(); g.globalAlpha = k; g.translate(b.x, b.y); g.drawImage(halo, -s, -s, s * 2, s * 2); g.restore(); ball(g, b, 1); }
        for (const q of bubs) if (q.host === b.id) ball(g, q);
        if (mine) koron(g);
        ball(g, b, mine ? 2 : 0);
      }
      for (const b of bubs) if (b.host && !bubs.some(q => q.id === b.host && q.kind >= 2)) ball(g, b);
      if (!atRest) drawWand(g);
      for (const r of rings) { const u = r.t / .35; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - u)})`; g.lineWidth = 5 * (1 - u) + .5; g.beginPath(); g.arc(r.x, r.y, r.r * (1 + u * .16), 0, TAU); g.stroke(); }
      for (const d of drops) { const a = clamp((1.5 - d.t) * 2.2, 0, 1), s = clamp(Math.hypot(d.vx, d.vy) / 900, 0, .5); g.globalAlpha = a; oval(g, d.x, d.y, d.r * (1 + s), d.r * (1 - s * .5), DC[d.c], Math.atan2(d.vy, d.vx)); oval(g, d.x - d.r * .3, d.y - d.r * .3, d.r * .36, d.r * .36, '#fff'); } g.globalAlpha = 1;
      for (const r of rip) { const u = r.t / .6, e = 1 - (1 - u) * (1 - u); g.strokeStyle = `rgba(255,255,255,${.85 * (1 - u)})`; g.lineWidth = 7 * (1 - u) + 1; g.beginPath(); g.arc(r.x, r.y, 16 + e * 58, 0, TAU); g.stroke(); g.strokeStyle = `rgba(140,236,255,${.6 * (1 - u)})`; g.lineWidth = 4 * (1 - u) + 1; g.beginPath(); g.arc(r.x, r.y, 8 + e * 38, 0, TAU); g.stroke(); }
      // 手前の葉
      for (const [x, y, s, a, p] of FG) { g.save(); g.translate(x, y); g.rotate(a + Math.sin(t * .9 + p) * .035 + (wind - 13) * .0016); g.scale(s, s); g.drawImage(blade, -75, -330, 150, 330); g.restore(); }
    }

    return {
      update, draw,
      down(p) {
        fing.x = p.x; fing.y = p.y; mode = 'held'; modeT = 0; 
        rip.push({ x: p.x, y: p.y, t: 0 }); if (rip.length > 8) rip.shift();
        for (let i = 0; i < 5; i++) { const a = api.rand() * TAU; drop(p.x, p.y, Math.cos(a) * 120, Math.sin(a) * 120 - 90, api.range(2, 4)); }
        sfx.tone({ f: 523, to: 659, dur: .08, vol: .08 });
        for (let i = bubs.length - 1; i >= 0; i--) { const b = bubs[i], r = b.rb * persp(b.z); if (b.kind >= 2) { if (Math.hypot(p.x - b.x, p.y - b.y) < r) { b.ea = Math.atan2(p.y - b.y, p.x - b.x); b.ev -= 1.6; } continue; } if (Math.hypot(p.x - b.x, p.y - b.y) < Math.max(r * 1.02, 46)) { if (b.rb > 58 && bubs.length < 34) for (let k = 0; k < 4; k++) addBubble({ x: b.x + api.range(-r, r) * .5, y: b.y + api.range(-r, r) * .5, rb: b.rb * api.range(.22, .36), vx: api.range(-120, 120), vy: api.range(-130, 10), z: b.z, ev: 2 }); pop(b); break; } }
      },
      move(p) { fing.x = p.x; fing.y = p.y; },
      up(p) {
        if (mode !== 'held') return; fing.x = p.x; fing.y = p.y; mode = 'glide'; modeT = 0; hand.vx = clamp(p.vx, -900, 900) * .55; hand.vy = clamp(p.vy, -900, 900) * .55;
        turns++;
      },
      hint() {
        const q = Math.min(3, turns), x = REST.x, y = REST.y;
        if (q === 0) return { path: [[x, y], [x + 150, y - 100], [x + 340, y - 130], [x + 560, y - 90]], ms: 430 };
        if (q === 1) return { path: [[x, y], [x + 90, y - 130], [x + 260, y - 210], [x + 420, y - 200]], ms: 900 };
        if (q === 2) return { path: [[x, y], [x + 200, y - 170], [x + 470, y - 220], [x + 760, y - 120]], ms: 620 };
        return { path: [[x, y], [x + 130, y - 130], [x + 360, y - 200], [x + 600, y - 190], [x + 820, y - 110]], ms: 1900 };
      },
      state() {
        const r1 = v => Math.round(v * 10) / 10;
        return { t: r1(t), wind: r1(wind), wand: [mode, r1(ring.x), r1(ring.y)], film: [film.grow ? 1 : 0, r1(film.path), r1(film.bx)], bubbles: bubs.length, biggest: r1(bubs.reduce((m, b) => Math.max(m, b.rb), 0)), made, giants, turns, dry, ride: ride ? ride.st : 'none', koron: r1(kor.y), drops: drops.length };
      },
    };
  }

  /* ---- 小窓 ---- */
  function thumb(g, t) {
    g.fillStyle = lin(g, 0, 0, 0, 210, '#a294d8', [.42, '#e9a6c8'], [.8, '#ffc6b0'], [1, '#ffdcb4']); g.fillRect(0, 0, 300, 210);
    oval(g, 262, 40, 70, 70, rad(g, 262, 40, 6, 70, 'rgba(255,248,214,.95)', [.24, 'rgba(255,240,196,.55)'], [1, 'rgba(255,240,196,0)']));
    const d = Math.sin(t * .4) * 6; for (const [x, y, r] of [[196, 190, 30], [232, 178, 38], [272, 188, 34]]) oval(g, x + d, y, r, r * .82, rad(g, x + d - r * .3, y - r * .4, 2, r * 1.3, '#fff8f0', [.55, '#ffe0dc'], [1, '#dcaed6']));
    const T = 2.8, u = (t % T) / T, sw = Math.sin(t * TAU / T) * .09, cx = 82, cy = 88;
    const bub = (x, y, a, b) => { // 虹のふち + しま + 照り
      g.save(); g.translate(x, y); g.scale(a / 50, b / 50); g.fillStyle = rad(g, 0, 0, 10, 50, 'rgba(255,255,255,.14)', [.48, 'rgba(255,240,170,.26)'], [.68, 'rgba(255,120,210,.55)'], [.86, 'rgba(96,176,255,.85)'], [.96, 'rgba(140,250,220,.95)'], [1, '#fff']);
      g.beginPath(); g.arc(0, 0, 50, 0, TAU); g.fill(); g.lineCap = 'round'; g.lineWidth = 8; const w = Math.sin(t * 2.1 + r1(a)) * 6;
      g.strokeStyle = 'rgba(120,255,214,.42)'; g.beginPath(); g.moveTo(-30, 14 + w); g.quadraticCurveTo(0, -8 - w, 32, 16); g.stroke(); g.strokeStyle = 'rgba(255,214,110,.48)'; g.beginPath(); g.moveTo(-24, 27 + w); g.quadraticCurveTo(4, 8 - w, 27, 28); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 35, Math.PI * 1.1, Math.PI * 1.42); g.stroke(); g.restore();
    }, r1 = v => Math.floor(v / 20);
    g.save(); g.translate(cx, 210); g.rotate(sw); g.translate(-cx, -210);
    g.lineCap = 'round'; g.strokeStyle = '#b9654f'; g.lineWidth = 16; g.beginPath(); g.moveTo(cx, 148); g.lineTo(cx, 218); g.stroke(); g.strokeStyle = '#f6bd88'; g.lineWidth = 9; g.beginPath(); g.moveTo(cx - 1.5, 148); g.lineTo(cx - 1.5, 218); g.stroke();
    const gr = sm(u / .42); if (u < .42) bub(cx + 6 + gr * 46, cy, 22 + gr * 38, 52);
    oval(g, cx, cy, 33, 56, lin(g, cx - 30, cy - 50, cx + 30, cy + 50, 'rgba(150,220,255,.55)', 'rgba(255,170,226,.50)', 'rgba(255,232,150,.55)'));
    g.strokeStyle = '#17757f'; g.lineWidth = 16; g.beginPath(); g.ellipse(cx, cy, 34, 58, 0, 0, TAU); g.stroke(); g.strokeStyle = '#35c9c0'; g.lineWidth = 11; g.stroke(); g.strokeStyle = 'rgba(224,255,248,.9)'; g.lineWidth = 3; g.beginPath(); g.ellipse(cx - 2, cy - 2, 34, 58, 0, Math.PI * .8, Math.PI * 1.7); g.stroke();
    g.restore();
    const fly = (k, r0, dy) => { if (k <= 0 || k >= 1) return; const w = Math.sin(k * 26) * .14 * (1 - k), e = 1 - Math.pow(1 - k, 1.5); bub(cx + 56 + e * 215, cy + dy - e * 24 + Math.sin(k * 7) * 7, r0 * (1 + w), r0 * (1 - w)); };
    fly((u - .42) / .9, 50, 0); fly((u + .58) / .9, 50, 0); fly((t * .31 + .3) % 1, 17, 62);
  }

  TOYBOX.room({ id: '01', slug: 'shabon', accent: '#f7b7a3', create, thumb });
})();
