// 09 てんびんのくだもの屋: つまんで運び、お皿に落とす。重いほうが下がり、同じ重さでつり合う。
// 約束: くだものも動物も「絵の面積 = 重さ」。半径 = U * sqrt(重さ)。だから見た目で重さが分かる。
(() => {
  const TAU = Math.PI * 2, U = 40;
  const PX = 683, PY = 282, L = 335, RL = 316, HW = 158, BD = 40, G = 2600;   // 支点 / 腕 / ひも / 皿
  const TOPY = 764, WALKY = 806;
  const FRUIT = {
    cherry: { w: 1, f: 880, e: .42 }, apple: { w: 2, f: 659.3, e: .32 }, melon: { w: 3, f: 523.3, e: .26 },
    pumpkin: { w: 4, f: 392, e: .2 }, suika: { w: 8, f: 261.6, e: .12 },
  };
  const HOMES = [
    ['suika', 124, 938], ['pumpkin', 320, 884], ['apple', 452, 962], ['apple', 572, 893], ['cherry', 668, 970],
    ['cherry', 764, 912], ['cherry', 853, 970], ['apple', 951, 897], ['melon', 1083, 960], ['pumpkin', 1247, 920],
  ];
  const ANIMAL = {
    ham: { w: 2, f: 784, a: '#ffd9a0', b: '#f0ae62', c: '#c47a38', belly: '#fff4df', paw: '#f9c98a' },
    usagi: { w: 4, f: 659.3, a: '#fffaf4', b: '#f3ddd0', c: '#cfa48f', belly: '#fffdf8', paw: '#fbeade' },
    neko: { w: 6, f: 587.3, a: '#cdd6e0', b: '#98a5b6', c: '#64718a', belly: '#f5f3ee', paw: '#b4c0cd' },
    kitsune: { w: 8, f: 523.3, a: '#ffb765', b: '#ee8433', c: '#b3521c', belly: '#fff3e0', paw: '#8a4a2a' },
    kuma: { w: 11, f: 392, a: '#d79b62', b: '#a9683a', c: '#6c3b1d', belly: '#ecc896', paw: '#b87646' },
    zou: { w: 14, f: 329.6, a: '#c3d6e6', b: '#8ea9c3', c: '#5b7593', belly: '#d8e4ee', paw: '#a3bad0' },
  };

  /* ---- 描く小道具 ---- */
  const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < s.length; i += 2) q.addColorStop(s[i], s[i + 1]); return q; };
  const rad = (g, x0, y0, r0, x1, y1, r1, ...s) => { const q = g.createRadialGradient(x0, y0, r0, x1, y1, r1); for (let i = 0; i < s.length; i += 2) q.addColorStop(s[i], s[i + 1]); return q; };
  const el = (g, x, y, rx, ry, a) => { g.beginPath(); g.ellipse(x, y, rx, ry, a || 0, 0, TAU); g.fill(); };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const dice = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* ---- 木目 ---- */
  function grain(g, x, y, w, h, n, r, dark, light) {
    for (let i = 0; i < n; i++) {
      const gy = y + r() * h, a = r() * 6, x0 = x + r() * w * .5, x1 = x0 + w * (.2 + r() * .6);
      g.strokeStyle = r() < .55 ? dark : light; g.lineWidth = .8 + r() * 2;
      g.beginPath(); for (let q = 0; q <= 8; q++) { const u = q / 8; g.lineTo(Math.min(x + w, x0 + (x1 - x0) * u), gy + Math.sin(u * 4 + a) * 3); } g.stroke();
    }
  }

  /* ---- くだもの（回る模様）---- */
  function applePath(g, R) {
    g.beginPath(); g.moveTo(0, -.76 * R);
    g.bezierCurveTo(.3 * R, -1.06 * R, 1.02 * R, -.98 * R, 1.0 * R, -.16 * R); g.bezierCurveTo(.98 * R, .5 * R, .56 * R, 1.02 * R, .24 * R, .99 * R); g.quadraticCurveTo(0, .9 * R, -.24 * R, .99 * R);
    g.bezierCurveTo(-.56 * R, 1.02 * R, -.98 * R, .5 * R, -1.0 * R, -.16 * R); g.bezierCurveTo(-1.02 * R, -.98 * R, -.3 * R, -1.06 * R, 0, -.76 * R); g.closePath();
  }
  function leaf(g, x, y, len, wid, a, c1, c2) {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = lin(g, 0, -wid, 0, wid, 0, c1, 1, c2);
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .45, -wid, len, 0); g.quadraticCurveTo(len * .45, wid, 0, 0); g.fill();
    g.strokeStyle = 'rgba(255,255,220,.45)'; g.lineWidth = Math.max(1, wid * .1); g.beginPath(); g.moveTo(len * .08, 0); g.lineTo(len * .85, 0); g.stroke(); g.restore();
  }
  function paintFruit(g, k, R) {
    const r = dice(77 + R | 0); g.lineCap = 'round'; g.lineJoin = 'round';
    if (k === 'cherry') {
      const b = R * .57;
      g.strokeStyle = '#6f9a3c'; g.lineWidth = R * .11;
      g.beginPath(); g.moveTo(-.44 * R, .0 * R); g.quadraticCurveTo(-.34 * R, -.62 * R, .06 * R, -1.02 * R); g.moveTo(.46 * R, -.1 * R); g.quadraticCurveTo(.42 * R, -.66 * R, .06 * R, -1.02 * R); g.stroke();
      leaf(g, .04 * R, -1.0 * R, .95 * R, .36 * R, .12, '#8fc552', '#4f8f36');
      for (const [x, y] of [[.47 * R, .36 * R], [-.45 * R, .43 * R]]) {
        g.fillStyle = rad(g, x - b * .35, y - b * .4, b * .1, x, y, b * 1.05, 0, '#ff7a6e', .35, '#ea2b3a', .8, '#b30f2c', 1, '#8d0a26'); el(g, x, y, b, b);
        g.fillStyle = 'rgba(90,0,20,.4)'; el(g, x + .02 * R, y - b * .74, b * .26, b * .1);
        g.fillStyle = 'rgba(255,255,255,.85)'; el(g, x - b * .38, y - b * .4, b * .2, b * .13, -.6);
        g.fillStyle = 'rgba(255,170,150,.3)'; el(g, x + b * .3, y + b * .62, b * .42, b * .16, -.4);
      }
    } else if (k === 'apple') {
      applePath(g, R); g.fillStyle = rad(g, 0, -.3 * R, R * .1, 0, .1 * R, R * 1.2, 0, '#ff6446', .5, '#ea3329', .8, '#cf1f22', 1, '#9f1019'); g.fill();
      g.save(); g.clip();
      for (let i = 0; i < 60; i++) { const a = r() * TAU, d = R * (.3 + r() * .8); g.strokeStyle = r() < .5 ? 'rgba(255,196,96,.18)' : 'rgba(150,8,20,.14)'; g.lineWidth = 1 + r() * 2.4; g.beginPath(); g.moveTo(Math.cos(a) * d * .5, -.7 * R + Math.abs(Math.sin(a)) * d * .3); g.quadraticCurveTo(Math.cos(a) * d * 1.3, -.3 * R, Math.cos(a) * d, .8 * R * r()); g.stroke(); }
      g.fillStyle = rad(g, 0, -.76 * R, 0, 0, -.7 * R, R * .55, 0, 'rgba(92,20,10,.75)', .3, 'rgba(240,170,70,.5)', 1, 'rgba(240,170,70,0)'); el(g, 0, -.7 * R, R * .6, R * .34);
      for (let i = 0; i < 34; i++) { g.fillStyle = 'rgba(255,232,190,.45)'; const a = r() * TAU, d = Math.sqrt(r()) * R * .92; el(g, Math.cos(a) * d, Math.sin(a) * d * .9 + .1 * R, 1.3, 1.3); }
      g.restore();
      g.strokeStyle = '#7a4a26'; g.lineWidth = R * .12; g.beginPath(); g.moveTo(0, -.72 * R); g.quadraticCurveTo(.02 * R, -1.02 * R, .14 * R, -1.18 * R); g.stroke();
      leaf(g, .07 * R, -.98 * R, .72 * R, .3 * R, -.32, '#9acb55', '#4d8c37');
    } else if (k === 'melon') {
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, R, 0, '#d8e39a', .7, '#bfd07c', 1, '#9db45c'); el(g, 0, 0, R, R);
      g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); g.strokeStyle = 'rgba(255,252,226,.85)'; g.lineWidth = R * .035;
      for (let i = -4; i <= 4; i++) { const u = i / 4.4; g.beginPath(); for (let q = -10; q <= 10; q++) { const v = q / 10 * Math.PI / 2; g.lineTo(R * (u * Math.cos(v) + (r() - .5) * .05), R * Math.sin(v)); } g.stroke(); }
      for (let i = -4; i <= 4; i++) { const v = i / 5; const w = Math.sqrt(1 - v * v); g.beginPath(); for (let q = -9; q <= 9; q++) { const u = q / 9; g.lineTo(R * u * w, R * (v + (1 - u * u) * .08 + (r() - .5) * .06)); } g.stroke(); }
      g.lineWidth = R * .02; g.strokeStyle = 'rgba(255,252,226,.65)';
      for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R, x = Math.cos(a) * d, y = Math.sin(a) * d, b = r() * TAU; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6 * r(), y + 6 * r(), x + Math.cos(b) * R * .2, y + Math.sin(b) * R * .2); g.stroke(); }
      g.restore();
      g.fillStyle = 'rgba(96,120,48,.55)'; el(g, 0, -.93 * R, R * .22, R * .08);
      g.strokeStyle = '#7d9a45'; g.lineWidth = R * .11; g.beginPath(); g.moveTo(0, -.92 * R); g.lineTo(0, -1.18 * R); g.moveTo(-.26 * R, -1.24 * R); g.quadraticCurveTo(0, -1.14 * R, .26 * R, -1.22 * R); g.stroke();
      g.strokeStyle = 'rgba(214,230,150,.7)'; g.lineWidth = R * .035; g.beginPath(); g.moveTo(-.24 * R, -1.26 * R); g.quadraticCurveTo(0, -1.17 * R, .22 * R, -1.24 * R); g.stroke();
    } else if (k === 'pumpkin') {
      for (const [x, w] of [[-.6, .4], [.6, .4], [-.36, .42], [.36, .42], [0, .4]]) {
        g.fillStyle = rad(g, x * R - w * .1 * R, -.15 * R, R * .05, x * R, 0, R * .98, 0, '#ffb247', .3, '#fb962c', .62, '#ea7a18', 1, '#b9500c');
        el(g, x * R, .06 * R, w * R, R * (1 - Math.abs(x) * .2) * .94);
      }
      g.strokeStyle = 'rgba(150,62,8,.4)'; g.lineWidth = R * .03;
      for (const x of [-.72, -.42, -.16, .16, .42, .72]) { g.beginPath(); g.moveTo(x * .3 * R, -.8 * R); g.bezierCurveTo(x * 1.2 * R, -.6 * R, x * 1.25 * R, .5 * R, x * .4 * R, .93 * R); g.stroke(); }
      for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,226,150,.28)'; const a = r() * TAU, d = Math.sqrt(r()) * R * .85; el(g, Math.cos(a) * d, Math.sin(a) * d, 1 + r() * 1.6, 1); }
      g.fillStyle = 'rgba(120,50,8,.4)'; el(g, 0, -.8 * R, R * .32, R * .1);
      g.fillStyle = lin(g, -.14 * R, 0, .2 * R, 0, 0, '#a9b864', .5, '#7f9440', 1, '#566b28'); g.beginPath(); g.moveTo(-.2 * R, -.77 * R); g.quadraticCurveTo(-.08 * R, -.95 * R, -.02 * R, -1.18 * R); g.lineTo(.2 * R, -1.24 * R); g.quadraticCurveTo(.12 * R, -.95 * R, .22 * R, -.77 * R); g.quadraticCurveTo(0, -.7 * R, -.2 * R, -.77 * R); g.fill();
      g.fillStyle = '#c3cf86'; el(g, .09 * R, -1.21 * R, R * .11, R * .045, -.26);
    } else {
      g.fillStyle = rad(g, 0, 0, 0, 0, 0, R, 0, '#74c257', .7, '#55aa49', 1, '#3b8b3d'); el(g, 0, 0, R, R);
      g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
      for (const u of [-.93, -.62, -.24, .16, .55, .9]) {
        const a = [], b = [];
        for (let q = -14; q <= 14; q++) { const v = q / 14 * Math.PI / 2, c = Math.cos(v), w = (.075 + (q % 2 ? .05 : 0) + r() * .02) * c * (1.1 - Math.abs(u) * .4); a.push([R * (u * c - w), R * Math.sin(v)]); b.push([R * (u * c + w), R * Math.sin(v) + R * .03]); }
        g.fillStyle = '#1d6233'; g.beginPath(); g.moveTo(a[0][0], a[0][1]);
        for (let i = 1; i < a.length; i++) g.quadraticCurveTo(a[i - 1][0], (a[i - 1][1] + a[i][1]) / 2, a[i][0], a[i][1]);
        for (let i = b.length - 1; i >= 0; i--) g.lineTo(b[i][0], b[i][1]); g.fill();
      }
      g.restore();
      g.fillStyle = 'rgba(20,70,30,.6)'; el(g, 0, -.95 * R, R * .15, R * .05);
      g.strokeStyle = '#7f9b46'; g.lineWidth = R * .06; g.beginPath(); g.moveTo(0, -.95 * R); g.bezierCurveTo(-.02 * R, -1.15 * R, .2 * R, -1.18 * R, .2 * R, -1.07 * R); g.bezierCurveTo(.2 * R, -.99 * R, .07 * R, -1.03 * R, .13 * R, -1.1 * R); g.stroke();
    }
  }
  // 回らない光と影
  function paintShade(g, k, R) {
    if (k === 'apple' || k === 'pumpkin') { // でこぼこの輪郭からはみ出さないよう、内側だけに光と影を落とす
      g.fillStyle = rad(g, .3 * R, .4 * R, 0, .3 * R, .4 * R, R * .62, 0, 'rgba(84,16,24,.34)', .55, 'rgba(84,16,24,.2)', 1, 'rgba(84,16,24,0)'); el(g, 0, 0, R, R);
      g.fillStyle = rad(g, -.36 * R, -.34 * R, 0, -.36 * R, -.34 * R, R * .56, 0, 'rgba(255,255,236,.62)', .4, 'rgba(255,248,214,.26)', 1, 'rgba(255,248,214,0)'); el(g, 0, 0, R, R);
      g.fillStyle = 'rgba(255,255,255,.78)'; el(g, -.42 * R, -.44 * R, R * .15, R * .085, -.7);
      g.strokeStyle = 'rgba(255,220,160,.3)'; g.lineWidth = R * .05; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R * .84, .5, 1.15); g.stroke(); return;
    }
    const q = 1;
    g.fillStyle = rad(g, -.3 * R, -.36 * R, R * .3, 0, 0, R * q, 0, 'rgba(70,20,20,0)', .5, 'rgba(70,20,20,.05)', .82, 'rgba(66,18,26,.3)', 1, 'rgba(56,14,30,.5)'); el(g, 0, 0, R * q, R * q);
    g.fillStyle = rad(g, -.36 * R, -.42 * R, 0, -.36 * R, -.42 * R, R * .75, 0, 'rgba(255,255,240,.6)', .35, 'rgba(255,250,220,.24)', 1, 'rgba(255,250,220,0)'); el(g, 0, 0, R * q, R * q);
    g.fillStyle = 'rgba(255,255,255,.75)'; el(g, -.44 * R, -.5 * R, R * .15, R * .085, -.7);
    g.strokeStyle = 'rgba(255,214,150,.35)'; g.lineWidth = R * .05; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R * .9 * q, .35, 1.25); g.stroke();
  }

  /* ---- 動物（ぬいぐるみ）---- 原点は足もと中央。高さ約 205。 */
  function fur(g, x, y, rx, ry, n, r, c1, c2, len) {
    g.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const a = r() * TAU, d = i < n * .4 ? .96 + r() * .05 : Math.sqrt(r()) * .95, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, l = len * (.45 + r() * .5);
      g.strokeStyle = i < n * .4 ? c1 : r() < .5 ? c1 : c2; g.lineWidth = 1.6 + r() * 1.6; g.globalAlpha = i < n * .4 ? .5 : .2;
      const ang = Math.atan2(py - y + ry * .35, px - x) + (r() - .5) * .7; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(ang) * l, py + Math.sin(ang) * l); g.stroke();
    }
    g.globalAlpha = 1;
  }
  const puff = (g, C, x, y, rx, ry, a) => { const m = Math.max(rx, ry); g.fillStyle = rad(g, x - rx * .38, y - ry * .45, m * .08, x, y, m * 1.12, 0, C.a, .5, C.b, 1, C.c); el(g, x, y, rx, ry, a); };
  function paintBody(g, k, C) {
    const r = dice(191);
    if (k === 'kitsune') { g.save(); g.translate(58, -36); g.rotate(.75); puff(g, C, 34, -18, 58, 27); g.fillStyle = C.belly; el(g, 78, -18, 21, 17); fur(g, 34, -18, 58, 27, 90, r, C.b, C.a, 7); g.restore(); }
    if (k === 'neko') { g.strokeStyle = C.c; g.lineWidth = 21; g.lineCap = 'round'; g.beginPath(); g.moveTo(52, -26); g.bezierCurveTo(112, -20, 112, -74, 92, -104); g.stroke(); g.strokeStyle = C.b; g.lineWidth = 15; g.stroke(); }
    if (k === 'usagi') { g.fillStyle = C.a; puff(g, C, 70, -30, 22, 21); fur(g, 70, -30, 22, 21, 40, r, C.a, '#ffffff', 6); }
    puff(g, C, 0, -62, 74, 63); fur(g, 0, -62, 74, 63, k === 'zou' ? 90 : 420, r, C.b, C.c, k === 'zou' ? 3 : 7);
    g.fillStyle = rad(g, -14, -76, 6, 0, -54, 56, 0, C.belly, .72, C.belly, 1, 'rgba(255,240,220,0)'); el(g, 0, -52, 50, 47);
    for (const d of [-1, 1]) {
      puff(g, C, d * 37, -15, 29, 18, d * .1); g.fillStyle = k === 'zou' ? '#f3e6dc' : 'rgba(244,150,130,.75)';
      if (k === 'zou') for (let i = -1; i <= 1; i++) el(g, d * 37 + i * 14, -5, 6, 4); else { el(g, d * 38, -11, 11, 7); for (let i = -1; i <= 1; i++) el(g, d * 38 + i * 9, -22 + Math.abs(i) * 2, 3.6, 3.2); }
    }
  }
  function paintHead(g, k, C) { // 原点は顔の中心
    const r = dice(57);
    const pink = 'rgba(246,164,150,.9)';
    if (k === 'usagi') for (const d of [-1, 1]) { g.save(); g.translate(d * 24, -44); g.rotate(d * .16); puff(g, C, 0, -48, 19, 58); g.fillStyle = pink; el(g, 0, -44, 10, 42); fur(g, 0, -48, 19, 58, 60, r, C.a, C.b, 5); g.restore(); }
    if (k === 'neko' || k === 'kitsune') for (const d of [-1, 1]) {
      g.save(); g.scale(d, 1); g.fillStyle = lin(g, 20, -100, 60, -30, 0, k === 'kitsune' ? '#7a3f22' : C.a, .35, C.b, 1, C.c); const h = k === 'kitsune' ? 104 : 92;
      g.beginPath(); g.moveTo(10, -46); g.quadraticCurveTo(34, -h - 8, 54, -h); g.quadraticCurveTo(68, -h + 10, 64, -20); g.closePath(); g.fill();
      g.fillStyle = k === 'kitsune' ? '#fff0dc' : pink; g.beginPath(); g.moveTo(24, -50); g.quadraticCurveTo(40, -h + 6, 50, -h + 18); g.quadraticCurveTo(58, -60, 55, -32); g.closePath(); g.fill(); g.restore();
    }
    if (k === 'ham' || k === 'kuma') for (const d of [-1, 1]) { const e = k === 'ham' ? 19 : 25; puff(g, C, d * 46, -42, e, e); g.fillStyle = k === 'ham' ? pink : C.belly; el(g, d * 46, -40, e * .58, e * .58); }
    if (k === 'zou') for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.fillStyle = rad(g, 74, -26, 6, 84, 0, 66, 0, C.a, .6, C.b, 1, C.c); g.beginPath(); g.moveTo(44, -40); g.bezierCurveTo(80, -76, 138, -52, 130, 2); g.bezierCurveTo(124, 46, 84, 62, 54, 30); g.closePath(); g.fill(); g.fillStyle = 'rgba(248,190,186,.75)'; g.beginPath(); g.moveTo(56, -28); g.bezierCurveTo(84, -54, 120, -36, 115, 2); g.bezierCurveTo(108, 34, 84, 44, 62, 22); g.closePath(); g.fill(); g.restore(); }
    const rx = k === 'zou' ? 68 : 67, ry = k === 'ham' ? 56 : 58;
    puff(g, C, 0, 0, rx, ry); fur(g, 0, 0, rx, ry, k === 'zou' ? 90 : 380, r, C.b, C.c, k === 'zou' ? 3 : 7);
    if (k === 'neko') { g.strokeStyle = 'rgba(88,100,124,.75)'; g.lineCap = 'round'; g.lineWidth = 8; g.beginPath(); for (const x of [-17, 0, 17]) { g.moveTo(x, -52 + Math.abs(x) * .2); g.lineTo(x * .8, -32); } for (const d of [-1, 1]) for (const y of [4, 19]) { g.moveTo(d * 62, y); g.lineTo(d * 48, y + 2); } g.stroke(); }
    if (k === 'kitsune') { g.fillStyle = '#fff3e2'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(d * 24, 4, d * 40, -6, d * 62, 4); g.bezierCurveTo(d * 58, 36, d * 30, 56, 0, 56); g.closePath(); g.fill(); } }
    if (k === 'ham') { g.fillStyle = 'rgba(255,248,232,.95)'; for (const d of [-1, 1]) el(g, d * 31, 22, 30, 26); g.fillStyle = 'rgba(214,132,62,.5)'; g.beginPath(); g.moveTo(-9, -55); g.quadraticCurveTo(0, -12, 9, -55); g.fill(); }
    if (k === 'kuma') { g.fillStyle = rad(g, -6, 12, 2, 0, 20, 30, 0, '#fbe6c4', 1, C.belly); el(g, 0, 21, 30, 23); }
    if (k === 'neko') { g.fillStyle = 'rgba(250,247,240,.95)'; for (const d of [-1, 1]) el(g, d * 13, 20, 17, 13); }
    if (k === 'usagi') { g.fillStyle = 'rgba(255,255,255,.9)'; for (const d of [-1, 1]) el(g, d * 12, 20, 16, 12); }
    g.fillStyle = 'rgba(255,255,245,.28)'; el(g, -26, -32, 22, 12, -.5);
  }

  TOYBOX.room({
    id: '09', slug: 'tenbin', accent: '#f08a2c',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, sfx } = api;
      const BX = BLEED.x, BY = BLEED.y, BW = BLEED.w, BH = BLEED.h, R0 = BX + BW;

      /* ================= 焼いておく絵 ================= */
      // 向かいの市場。小さく焼いて引きのばすと、ピントの外れた遠景になる。
      const far = api.layer(BW, 900, g => {
        g.translate(-BX, -BY); const r = dice(91);
        g.fillStyle = lin(g, 0, 0, 0, 640, 0, '#ffd9a0', .45, '#ffe9c6', 1, '#fbdcae'); g.fillRect(BX, BY, BW, 900);
        g.fillStyle = rad(g, 260, 150, 10, 260, 150, 520, 0, 'rgba(255,252,226,.95)', .3, 'rgba(255,242,200,.55)', 1, 'rgba(255,236,190,0)'); g.fillRect(BX, BY, BW, 900);
        g.fillStyle = '#ecd3a0'; g.beginPath(); g.moveTo(BX, 800); for (let x = BX; x <= R0; x += 40) g.lineTo(x, 372 + Math.sin(x * .0052) * 46 + Math.sin(x * .013) * 14); g.lineTo(R0, 800); g.fill();
        for (let x = BX - 30; x < R0;) {
          const w = 105 + r() * 90, h = 180 + r() * 130, y = 640 - h, c = ['#f4cf9f', '#efbf97', '#f8dfb8', '#eac5a5', '#f3d5b2'][r() * 5 | 0], q = ['#dc9365', '#d3855e', '#e3a672', '#cf8f6c'][r() * 4 | 0];
          g.fillStyle = lin(g, x, 0, x + w, 0, 0, c, 1, '#dfb088'); g.fillRect(x, y, w, h + 40);
          g.fillStyle = q; g.beginPath(); g.moveTo(x - 14, y + 4); g.lineTo(x + w * .5, y - 46 - r() * 34); g.lineTo(x + w + 14, y + 4); g.fill();
          for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = r() < .35 ? '#fff2bd' : '#cf9e7b'; rr(g, x + w * (.2 + i * .38), y + 28 + j * 66, w * .2, 34, 8); g.fill(); g.fillStyle = '#b7bf92'; g.fillRect(x + w * (.17 + i * .38), y + 62 + j * 66, w * .26, 7); }
          x += w + 4 + r() * 26;
        }
        for (const [x, s] of [[-150, 1.2], [470, .8], [905, .95], [1480, 1.3]]) { g.fillStyle = '#b98f68'; g.fillRect(x - 6 * s, 560, 12 * s, 90); for (let i = 0; i < 9; i++) { g.fillStyle = ['#bcc58c', '#a9b67c', '#ccd29b'][i % 3]; el(g, x + (r() - .5) * 110 * s, 530 + (r() - .5) * 90 * s, 38 * s, 32 * s); } }
        const tent = (x, y, w, c) => {
          g.fillStyle = '#d3a478'; g.fillRect(x + 8, y + 40, 8, 130); g.fillRect(x + w - 16, y + 40, 8, 130); g.fillStyle = '#d9ae84'; g.fillRect(x, y + 110, w, 64);
          for (let i = 0; i < 26; i++) { g.fillStyle = ['#e58a6c', '#ecbb5e', '#a7b975', '#e59f58'][r() * 4 | 0]; el(g, x + 14 + r() * (w - 28), y + 108 - r() * 14, 9, 9); }
          for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fff1da' : c; g.beginPath(); g.moveTo(x + w * (.12 + i * .76 / 6), y - 26); g.lineTo(x + w * (.12 + (i + 1) * .76 / 6), y - 26); g.lineTo(x + w * (i + 1) / 6, y + 38); g.arc(x + w * (i + .5) / 6, y + 38, w / 12, 0, Math.PI); g.fill(); }
        };
        tent(-190, 530, 260, '#dfa08a'); tent(150, 545, 230, '#b7c39a'); tent(600, 552, 190, '#eec67c'); tent(985, 540, 250, '#df9f86'); tent(1330, 530, 260, '#b5c39f');
        g.fillStyle = lin(g, 0, 690, 0, 830, 0, '#e9c698', 1, '#c99c6c'); g.fillRect(BX, 694, BW, 160);
        for (let i = 0; i < 190; i++) { const y = 700 + Math.pow(r(), .7) * 110, s = (y - 660) / 90; g.fillStyle = r() < .5 ? 'rgba(255,236,200,.4)' : 'rgba(150,100,64,.18)'; el(g, BX + r() * BW, y, 26 * s, 8 * s); }
        g.fillStyle = 'rgba(255,238,206,.26)'; g.fillRect(BX, BY, BW, 900);
        g.save(); g.globalCompositeOperation = 'lighter'; // 左上からの日ざし
        for (const [x, w, a] of [[-60, 190, .16], [230, 120, .11], [470, 230, .1], [860, 120, .06]]) for (let q = 0; q < 5; q++) { g.fillStyle = lin(g, 0, 60, 0, 800, 0, `rgba(255,226,160,${a / 5})`, 1, 'rgba(255,226,160,0)'); const e = q * 13; g.beginPath(); g.moveTo(x + e, 40); g.lineTo(x + w - e, 40); g.lineTo(x + w + 380 - e, 820); g.lineTo(x + 300 + e, 820); g.fill(); }
        g.restore();
      }, .3);
      const bg = api.layer(BW, 900, g => {
        g.imageSmoothingEnabled = true; g.drawImage(far, 0, 0, BW, 900); g.translate(-BX, -BY);
        const r = dice(5); // 屋台の柱と、わきの木箱
        const crate = (x, y, w, h, cols) => {
          for (let i = 0; i < w / 17; i++) { const c = cols[i % cols.length], fx = x + 14 + i * 17, fy = y - 2 - (i % 3) * 7; g.fillStyle = rad(g, fx - 6, fy - 7, 2, fx, fy, 21, 0, c[0], 1, c[1]); el(g, fx, fy, 19, 19); }
          g.fillStyle = 'rgba(70,34,12,.35)'; g.fillRect(x, y, w, h);
          for (let i = 0; i < 3; i++) { const yy = y + i * h / 3; g.fillStyle = lin(g, 0, yy, 0, yy + h / 3, 0, '#d9a66c', .85, '#b67a43', 1, '#7f4c24'); g.fillRect(x, yy + 2, w, h / 3 - 5); }
          grain(g, x, y, w, h, 14, r, 'rgba(110,60,24,.25)', 'rgba(255,226,170,.25)'); g.fillStyle = '#a56a38'; g.fillRect(x, y, 13, h); g.fillRect(x + w - 13, y, 13, h);
        };
        const ORG = [['#ffcf7a', '#e8892e']], LEM = [['#fff2a0', '#dcae34']], GRN = [['#d9e8a0', '#88a650']];
        crate(-236, 690, 186, 86, ORG); crate(-222, 596, 160, 84, LEM); crate(1412, 690, 190, 86, GRN); crate(1424, 596, 160, 84, ORG);
        for (const x of [-4, 1326]) {
          g.fillStyle = 'rgba(90,50,24,.18)'; g.fillRect(x + 44, 60, 16, 720);
          g.fillStyle = lin(g, x, 0, x + 44, 0, 0, '#b9763d', .25, '#e0a062', .6, '#b06c35', 1, '#7d4620'); g.fillRect(x, 40, 44, 760);
          g.save(); g.beginPath(); g.rect(x, 40, 44, 760); g.clip(); for (let i = 0; i < 26; i++) { const xx = x + r() * 44; g.strokeStyle = r() < .6 ? 'rgba(98,50,18,.28)' : 'rgba(255,226,170,.25)'; g.lineWidth = 1 + r() * 1.6; g.beginPath(); g.moveTo(xx, 40); g.bezierCurveTo(xx + 5, 250, xx - 5, 500, xx + 2, 800); g.stroke(); } g.restore();
        }
      });
      // 手前の台と、くだものの居場所（わらの敷物）
      const TY = TOPY - 10, table = api.layer(BW, BY + BH - TY, g => {
        g.translate(-BX, -TY); const r = dice(23), ys = [TOPY, 806, 862, 934, 1012];
        for (let i = 0; i < 4; i++) {
          g.fillStyle = lin(g, 0, ys[i], 0, ys[i + 1], 0, ['#c5854b', '#c98a4f', '#c28147', '#bb7a42'][i], .9, ['#b67640', '#ba7a43', '#b2713c', '#a96834'][i], 1, '#7a4520'); g.fillRect(BX, ys[i], BW, ys[i + 1] - ys[i]);
          grain(g, BX, ys[i] + 5, BW, ys[i + 1] - ys[i] - 12, 46 + i * 12, r, 'rgba(112,58,22,.22)', 'rgba(255,220,160,.18)');
          g.fillStyle = 'rgba(255,228,176,.4)'; g.fillRect(BX, ys[i], BW, 2.5);
          for (let j = 0; j < 3; j++) { const x = BX + r() * BW, y = lerp(ys[i], ys[i + 1], .3 + r() * .4); g.strokeStyle = 'rgba(112,58,22,.3)'; g.lineWidth = 2; for (let q = 1; q < 4; q++) { g.beginPath(); g.ellipse(x, y, q * 9, q * 3, 0, 0, TAU); g.stroke(); } }
        }
        g.fillStyle = lin(g, 0, TOPY - 10, 0, TOPY + 4, 0, '#e8b57a', 1, '#a7672f'); g.fillRect(BX, TOPY - 10, BW, 13);
        g.fillStyle = lin(g, 0, 1012, 0, 1084, 0, '#e0a566', .12, '#a9652f', 1, '#6b3b1a'); g.fillRect(BX, 1010, BW, 80); g.fillStyle = 'rgba(255,238,196,.6)'; g.fillRect(BX, 1009, BW, 3);
        g.fillStyle = rad(g, 330, 800, 40, 330, 800, 820, 0, 'rgba(255,232,176,.34)', 1, 'rgba(255,232,176,0)'); g.fillRect(BX, TOPY, BW, 330);
        g.fillStyle = lin(g, 900, 0, R0, 0, 0, 'rgba(70,24,20,0)', 1, 'rgba(70,24,20,.26)'); g.fillRect(BX, TOPY, BW, 330);
        for (const [k, x, y] of HOMES) {
          const R = U * Math.sqrt(FRUIT[k].w) * .98 + 12, q = .3;
          g.fillStyle = 'rgba(70,30,10,.3)'; el(g, x + 5, y + 5, R + 3, (R + 3) * q); g.fillStyle = '#c99d5c'; el(g, x, y + 1.5, R, R * q); g.fillStyle = '#efd7a2'; el(g, x, y - 1, R, R * q);
          g.lineWidth = 2; for (let i = 1; i < R / 7; i++) { g.strokeStyle = i % 2 ? 'rgba(186,136,70,.55)' : 'rgba(255,246,214,.7)'; g.beginPath(); g.ellipse(x, y - 1, R - i * 7, (R - i * 7) * q, 0, 0, TAU); g.stroke(); }
          g.strokeStyle = 'rgba(160,110,52,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * R * .3, y - 1 + Math.sin(a) * R * .3 * q); g.lineTo(x + Math.cos(a) * R, y - 1 + Math.sin(a) * R * q); g.stroke(); }
        }
      });
      // 天びんの柱と台座
      const post = api.layer(320, 720, g => {
        g.translate(-(PX - 160), -130); const r = dice(8);
        g.fillStyle = 'rgba(60,24,8,.32)'; el(g, PX + 12, 822, 146, 17);
        const wd = (x0, x1) => lin(g, x0, 0, x1, 0, 0, '#8f4d22', .22, '#d28a4a', .5, '#a55d2b', 1, '#5f2f14');
        g.fillStyle = wd(PX - 128, PX + 128); rr(g, PX - 128, 792, 256, 32, 13); g.fill(); g.fillStyle = 'rgba(255,220,160,.5)'; rr(g, PX - 122, 793, 244, 5, 2.5); g.fill();
        g.fillStyle = wd(PX - 104, PX + 104); rr(g, PX - 104, 768, 208, 28, 11); g.fill(); g.fillStyle = 'rgba(255,220,160,.55)'; rr(g, PX - 98, 769, 196, 5, 2.5); g.fill();
        g.fillStyle = wd(PX - 30, PX + 30); g.beginPath(); g.moveTo(PX - 17, 250); g.lineTo(PX + 17, 250); g.bezierCurveTo(PX + 19, 420, PX + 15, 520, PX + 20, 640); g.bezierCurveTo(PX + 24, 720, PX + 36, 740, PX + 48, 770); g.lineTo(PX - 48, 770); g.bezierCurveTo(PX - 36, 740, PX - 24, 720, PX - 20, 640); g.bezierCurveTo(PX - 15, 520, PX - 19, 420, PX - 17, 250); g.fill();
        g.save(); g.clip(); for (let i = 0; i < 22; i++) { const x = PX - 40 + r() * 80; g.strokeStyle = r() < .5 ? 'rgba(70,30,8,.3)' : 'rgba(255,214,150,.22)'; g.lineWidth = 1 + r(); g.beginPath(); g.moveTo(PX + (x - PX) * .4, 250); g.quadraticCurveTo(PX + (x - PX) * .4, 620, x, 780); g.stroke(); } g.restore();
        for (const [y, w, h] of [[500, 30, 14], [520, 25, 9], [706, 38, 15]]) { g.fillStyle = wd(PX - w, PX + w); rr(g, PX - w, y, w * 2, h, h / 2); g.fill(); g.fillStyle = 'rgba(255,226,170,.5)'; rr(g, PX - w * .8, y + 1.5, w, 3, 1.5); g.fill(); }
        // 鈴をつるす枠
        g.lineCap = 'round'; g.strokeStyle = '#7c4320'; g.lineWidth = 13; g.beginPath(); g.moveTo(PX - 44, 262); g.lineTo(PX - 44, 190); g.arc(PX, 190, 44, Math.PI, 0); g.lineTo(PX + 44, 262); g.stroke(); g.strokeStyle = '#c98245'; g.lineWidth = 6; g.beginPath(); g.moveTo(PX - 46, 258); g.lineTo(PX - 46, 190); g.arc(PX, 190, 46, Math.PI, -.7); g.stroke();
        // 針の皿
        const cy = PY; g.fillStyle = 'rgba(60,24,8,.3)'; g.beginPath(); g.arc(PX + 3, cy + 5, 146, Math.PI * .5 - .5, Math.PI * .5 + .5); g.arc(PX + 3, cy + 5, 92, Math.PI * .5 + .5, Math.PI * .5 - .5, true); g.fill();
        g.fillStyle = lin(g, PX - 70, 380, PX + 70, 430, 0, '#ffedae', .4, '#eab94f', 1, '#a8712a'); g.beginPath(); g.arc(PX, cy, 146, Math.PI * .5 - .5, Math.PI * .5 + .5); g.arc(PX, cy, 92, Math.PI * .5 + .5, Math.PI * .5 - .5, true); g.fill();
        g.fillStyle = '#fff8e4'; g.beginPath(); g.arc(PX, cy, 139, Math.PI * .5 - .46, Math.PI * .5 + .46); g.arc(PX, cy, 99, Math.PI * .5 + .46, Math.PI * .5 - .46, true); g.fill();
        g.fillStyle = 'rgba(240,138,44,.85)'; g.beginPath(); g.arc(PX, cy, 139, Math.PI * .5 - .05, Math.PI * .5 + .05); g.arc(PX, cy, 99, Math.PI * .5 + .05, Math.PI * .5 - .05, true); g.fill();
        g.fillStyle = 'rgba(214,150,84,.55)'; for (const a of [-.36, -.24, -.14, .14, .24, .36]) el(g, PX + Math.sin(a) * 128, cy + Math.cos(a) * 128, 4, 4);
      });
      const beamW = L * 2 + 70, beamS = api.layer(beamW, 120, g => {
        g.translate(beamW / 2, 60); const r = dice(3), e = L + 24;
        const path = () => { g.beginPath(); g.moveTo(-e, -9); g.bezierCurveTo(-L * .7, -20, -120, -16, -62, -27); g.quadraticCurveTo(0, -42, 62, -27); g.bezierCurveTo(120, -16, L * .7, -20, e, -9); g.quadraticCurveTo(e + 9, 1, e, 11); g.bezierCurveTo(L * .7, 10, 120, 18, 62, 25); g.quadraticCurveTo(0, 35, -62, 25); g.bezierCurveTo(-120, 18, -L * .7, 10, -e, 11); g.quadraticCurveTo(-e - 9, 1, -e, -9); g.closePath(); };
        path(); g.fillStyle = lin(g, 0, -34, 0, 32, 0, '#e9ab67', .3, '#c67c3d', .7, '#96521f', 1, '#5c2c10'); g.fill();
        g.save(); path(); g.clip(); grain(g, -e, -34, e * 2, 66, 60, r, 'rgba(84,36,10,.3)', 'rgba(255,224,168,.25)'); g.restore();
        g.strokeStyle = 'rgba(255,236,190,.6)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-e + 12, -7); g.bezierCurveTo(-L * .7, -17, -120, -13, -62, -24); g.quadraticCurveTo(0, -38, 62, -24); g.bezierCurveTo(120, -13, L * .7, -17, e - 12, -7); g.stroke();
        for (const d of [-1, 1]) {
          g.fillStyle = lin(g, 0, -20, 0, 20, 0, '#fff0b4', .45, '#e7b247', 1, '#96621f'); rr(g, d * L - 17, -17, 34, 34, 9); g.fill(); g.fillStyle = 'rgba(120,70,20,.7)'; el(g, d * L, 2, 6, 6);
          g.fillStyle = lin(g, 0, -20, 0, 20, 0, '#fff0b4', .45, '#e7b247', 1, '#96621f'); rr(g, d * 178 - 6, -20, 12, 37, 5); g.fill();
        }
      });
      // 皿。奥（内側）と手前（外側）に分け、あいだに中身をはさむ。原点は皿の底の中央。
      const PW = 370, PH = 130, panBack = api.layer(PW, PH, g => {
        g.translate(PW / 2, 82); g.fillStyle = lin(g, 0, -66, 0, 0, 0, '#7d431d', .5, '#a5622f', 1, '#c98a4e'); el(g, 0, -BD, HW + 6, 25);
        g.strokeStyle = lin(g, 0, -66, 0, -40, 0, '#f3c586', 1, '#b9743a'); g.lineWidth = 7; g.beginPath(); g.ellipse(0, -BD, HW + 4, 25, 0, Math.PI, TAU); g.stroke();
      });
      const panFront = api.layer(PW, PH, g => {
        g.translate(PW / 2, 82); const r = dice(12);
        const path = () => { g.beginPath(); g.moveTo(-HW - 7, -BD); g.bezierCurveTo(-HW * .96, 2, -HW * .5, 27, 0, 28); g.bezierCurveTo(HW * .5, 27, HW * .96, 2, HW + 7, -BD); g.bezierCurveTo(HW * .9, -BD + 25, HW * .45, -BD + 27, 0, -BD + 27); g.bezierCurveTo(-HW * .45, -BD + 27, -HW * .9, -BD + 25, -HW - 7, -BD); g.closePath(); };
        path(); g.fillStyle = lin(g, -HW, -30, HW * .8, 40, 0, '#f0b673', .3, '#d58d48', .7, '#a35d28', 1, '#6b3514'); g.fill();
        g.save(); path(); g.clip(); grain(g, -HW - 6, -BD, HW * 2 + 12, 70, 36, r, 'rgba(90,40,12,.28)', 'rgba(255,226,170,.28)'); g.fillStyle = lin(g, 0, 0, 0, 30, 0, 'rgba(70,24,6,0)', 1, 'rgba(70,24,6,.42)'); g.fillRect(-HW - 10, 0, HW * 2 + 20, 32);
        g.strokeStyle = 'rgba(240,138,44,.9)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-HW, -BD + 26); g.quadraticCurveTo(0, 38, HW, -BD + 26); g.stroke(); g.strokeStyle = 'rgba(255,240,206,.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-HW, -BD + 31); g.quadraticCurveTo(0, 43, HW, -BD + 31); g.stroke(); g.restore();
        g.strokeStyle = lin(g, -HW, 0, HW, 0, 0, '#ffe0a6', .4, '#f1b771', 1, '#a9662f'); g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-HW - 5, -BD + 1); g.bezierCurveTo(-HW * .9, -BD + 25, -HW * .45, -BD + 27, 0, -BD + 27); g.bezierCurveTo(HW * .45, -BD + 27, HW * .9, -BD + 25, HW + 5, -BD + 1); g.stroke();
      });
      const spr = {}; // くだもの
      for (const k in FRUIT) { const R = U * Math.sqrt(FRUIT[k].w), S = R * 2.9; spr[k] = { R, S, tex: api.layer(S, S, g => { g.translate(S / 2, S / 2); paintFruit(g, k, R); }), sh: k === 'cherry' ? null : api.layer(R * 2, R * 2, g => { g.translate(R, R); paintShade(g, k, R); }) }; }
      const ani = {};
      for (const k in ANIMAL) { const C = ANIMAL[k], s = U * Math.sqrt(C.w) / 107; ani[k] = { s, body: api.layer(300 * s, 160 * s, g => { g.scale(s, s); g.translate(130, 145); paintBody(g, k, C); }), head: api.layer(290 * s, 240 * s, g => { g.scale(s, s); g.translate(145, 168); paintHead(g, k, C); }) }; }
      const shadow = api.layer(128, 40, g => { g.scale(1, 40 / 128); g.fillStyle = rad(g, 64, 64, 6, 64, 64, 64, 0, 'rgba(58,20,8,.62)', .55, 'rgba(58,20,8,.34)', 1, 'rgba(58,20,8,0)'); g.fillRect(0, 0, 128, 128); });
      const glowS = api.layer(160, 160, g => { g.fillStyle = rad(g, 80, 80, 2, 80, 80, 80, 0, 'rgba(255,248,206,1)', .25, 'rgba(255,224,130,.6)', 1, 'rgba(255,190,80,0)'); g.fillRect(0, 0, 160, 160); });
      // 日よけ
      const SN = 16, SW = BW / SN, AY = 58, awn = api.layer(BW, AY - BY + 10, g => {
        g.translate(-BX, -BY);
        for (let i = 0; i < SN; i++) {
          const x = BX + i * SW, tx = q => PX + (q - PX) * .9;
          g.fillStyle = lin(g, 0, BY, 0, AY + 8, 0, i % 2 ? '#e9d3ae' : '#c8621a', .5, i % 2 ? '#fff3dc' : '#f08a2c', 1, i % 2 ? '#f6e2bf' : '#e27a20');
          g.beginPath(); g.moveTo(tx(x), BY); g.lineTo(tx(x + SW) + 1, BY); g.lineTo(x + SW + 1, AY + 8); g.lineTo(x, AY + 8); g.fill();
          g.fillStyle = lin(g, x, 0, x + SW, 0, 0, 'rgba(120,50,10,.16)', .2, 'rgba(255,255,255,.12)', .6, 'rgba(255,255,255,0)', 1, 'rgba(120,50,10,.14)'); g.beginPath(); g.moveTo(tx(x), BY); g.lineTo(tx(x + SW), BY); g.lineTo(x + SW, AY + 8); g.lineTo(x, AY + 8); g.fill();
        }
        g.fillStyle = lin(g, 0, AY - 14, 0, AY + 8, 0, 'rgba(110,44,8,0)', 1, 'rgba(110,44,8,.28)'); g.fillRect(BX, AY - 14, BW, 24);
      });
      const scal = [0, 1].map(i => api.layer(SW + 4, 84, g => {
        g.beginPath(); g.moveTo(0, 0); g.lineTo(SW + 4, 0); g.lineTo(SW + 4, 26); g.bezierCurveTo(SW, 82, 4, 82, 0, 26); g.closePath(); g.fillStyle = lin(g, 0, 0, 0, 72, 0, i ? '#ecd6b1' : '#cf6a1c', .3, i ? '#fff5e0' : '#f6953a', 1, i ? '#f4ddb6' : '#e67c22'); g.fill();
        g.save(); g.clip(); g.fillStyle = lin(g, 0, 0, SW, 0, 0, 'rgba(110,44,8,.2)', .25, 'rgba(255,255,255,.16)', .7, 'rgba(255,255,255,0)', 1, 'rgba(110,44,8,.2)'); g.fillRect(0, 0, SW + 4, 84);
        g.strokeStyle = i ? 'rgba(240,138,44,.75)' : 'rgba(255,240,212,.85)'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 17); g.bezierCurveTo(4, 72, SW, 72, SW + 4, 17); g.stroke(); g.restore();
      }));

      /* ================= 遊びの状態 ================= */
      let t = 0, phase = 'play', pt = 0, held = null, joy = 0, budHop = 0, level = 0, still = 0, party = 0, beamFlash = 9, wins = 0, awnK = 0, bellA = 0, bellV = 0, tok = 0, chime = 0, lampK = 0, dragD = 0, needleGlow = 0;
      const beam = { th: 0, w: 0 };
      const pans = [0, 1].map(i => ({ sgn: i ? 1 : -1, i, hx: 0, hy: 0, x: 0, y: 0, vx: 0, vy: 0, ph: 0, pw: 0, tip: 0, over: 0, glow: 0, ang: 0, pour: false, full: false }));
      const fruits = HOMES.map(([k, hx, gy], i) => ({ i, k, w: FRUIT[k].w, r: spr[k].R, hx, gy, x: hx, y: gy - spr[k].R, vx: 0, vy: 0, rot: 0, rv: 0, st: 'table', side: -1, load: 0, con: 9, lx: 0, ly: 0, sq: 0, sv: 0, delay: 0, no: 0, order: 0, aim: -1, spin: 0, nx: 0, ny: 0, hit: 0, ox: 0, oy: 0, u: 0, sx: 0, sy: 0, sc: 1, gx: 0, gyy: 0 }));
      const parts = [], rings = [];
      let cu = null, orderN = 0, bag = [], nextSide = 0;

      const pose = () => { const c = Math.cos(beam.th), s = Math.sin(beam.th); for (const p of pans) { p.hx = PX + p.sgn * L * c; p.hy = PY + p.sgn * L * s; p.x = p.hx - RL * Math.sin(p.ph); p.y = p.hy + RL * Math.cos(p.ph); p.ang = p.ph + p.tip; } };
      const eq = d => .37 * Math.tanh(d / 6.5);
      const slack = () => cu && cu.mode === 'sit' && cu.w >= 8 ? 1 : 0;   // 重いお客のときは、ほんの少しの差では傾かない（ほぼつり合い）
      const loc = (f, p, x, y) => { const c = Math.cos(p.ang), s = Math.sin(p.ang), dx = x - p.x, dy = y - p.y; f.lx = dx * c + dy * s; f.ly = -dx * s + dy * c; };
      const newCustomer = (kind, side) => ({ kind, w: ANIMAL[kind].w, s: ani[kind].s, f: ANIMAL[kind].f, side, mode: 'walk', x: side ? W + 190 : -190, y: WALKY, yw: 0, vy: 0, load: 0, sq: 0, sv: 0, tilt: 0, arm: 0, u: 0, hop: 0, hopN: 0, sx: 0, sy: 0, wow: 0, pk: 0, gifts: [] });
      const doorX = side => side ? W - 74 : 74;
      cu = newCustomer('neko', 1); cu.mode = 'sit'; cu.load = 1; beam.th = eq(6); pose(); cu.yw = pans[1].y; cu.x = pans[1].x;

      function puffAt(x, y, n, kind, sp) { for (let i = 0; i < n && parts.length < 110; i++) { const a = api.range(0, TAU), v = api.range(.35, 1) * (sp || 160); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (kind === 'petal' ? 170 : 40), a: a * 2, va: api.range(-4, 4), t: 0, d: kind === 'petal' ? api.range(1.6, 2.8) : api.range(.35, .7), k: kind, s: api.range(.7, 1.25), c: Math.floor(api.range(0, 3)) }); } }
      const dust = (x, y, r, v) => { for (let i = 0; i < 6 && parts.length < 110; i++) { const d = i % 2 ? 1 : -1; parts.push({ x: x + d * r * api.range(.5, .8), y, vx: d * api.range(90, 220) * clamp(v / 900, .5, 1.3), vy: -api.range(20, 130), a: 0, va: 0, t: 0, d: api.range(.3, .55), k: 'dot', s: api.range(.6, 1.2), c: i % 3 }); } }; // 着地した所の両わきへ、ふわっと
      const ring = (x, y, s, c) => { if (rings.length < 14) rings.push({ x, y, s: s || 1, t: 0, c: c || 0 }); };
      const kick = (f, v) => { f.sv += v; };
      const sideW = i => { let s = cu && cu.mode === 'sit' && cu.side === i ? cu.w : 0; for (const f of fruits) if (f.st === 'air' && f.side === i) s += f.w; return s; };

      /* ---- 音 ---- */
      const sndLand = f => { const q = FRUIT[f.k].f; sfx.tone({ f: q * .5, to: q * .42, dur: .2 + f.w * .02, type: 'triangle', vol: .13 + f.w * .008 }); sfx.noise({ f: 700 - f.w * 55, to: 160, dur: .1 + f.w * .012, kind: 'lowpass', vol: .1 + f.w * .012 }); };
      const sndTok = v => { if (tok > 0) return; tok = .16; sfx.noise({ f: 520, to: 260, dur: .07, kind: 'bandpass', q: 3, vol: clamp(v, .03, .12) }); sfx.tone({ f: 196, to: 164.8, dur: .1, type: 'triangle', vol: clamp(v * .7, .02, .08) }); };
      const voice = (c, up) => { sfx.tone({ f: c.f * .75, to: c.f * (up ? 1.2 : .9), dur: .13, type: 'triangle', vol: .13 }); sfx.tone({ f: c.f, to: c.f * (up ? 1.5 : .8), dur: .16, type: 'sine', vol: .12, delay: .13 }); };

      /* ================= 物理（1コマを2回に割る）================= */
      const surf = x => -BD * (x / HW) * (x / HW);
      function touchPan(f, p, h) {
        if (f.no > 0) return; loc(f, p, f.x, f.y);
        if (Math.abs(f.lx) > HW + f.r || f.ly > surf(clamp(f.lx, -HW, HW)) + 4) return;
        let bx = 0, bd = 1e9; const a = Math.max(-HW, f.lx - f.r), b = Math.min(HW, f.lx + f.r);
        for (let i = 0; i <= 14; i++) { const x = a + (b - a) * i / 14, d = Math.hypot(f.lx - x, f.ly - surf(x)); if (d < bd) { bd = d; bx = x; } }
        for (let q = 0, st = (b - a) / 28; q < 4; q++, st *= .5) for (const x of [bx - st, bx + st]) if (x >= -HW && x <= HW) { const d = Math.hypot(f.lx - x, f.ly - surf(x)); if (d < bd) { bd = d; bx = x; } }
        if (bd >= f.r || bd < 1) return;
        const nx = (f.lx - bx) / bd, ny = (f.ly - surf(bx)) / bd, c = Math.cos(p.ang), s = Math.sin(p.ang), wx = nx * c - ny * s, wy = nx * s + ny * c, q = f.r - bd;
        f.x += wx * q; f.y += wy * q; contact(f, p, wx, wy);
      }
      function contact(f, p, nx, ny) { if (!f.hit) { f.nx = nx; f.ny = ny; f.hit = 1; } f.side = p.i; f.con = 0; f.aim = -1; }
      function touchAnimal(f) {
        if (!cu || cu.mode !== 'sit' || f.no > 0 || (f.side >= 0 && f.side !== cu.side)) return;
        const p = pans[cu.side], c = Math.cos(p.ang), s = Math.sin(p.ang);
        for (const [ly, r] of [[-62, 68], [-146, 60]]) {
          const y0 = ly * cu.s, ax = p.x - y0 * s, ay = cu.yw + y0 * c, dx = f.x - ax, dy = f.y - ay, d = Math.hypot(dx, dy) || 1, R = f.r + r * cu.s;
          if (d < R) { const q = Math.min(R - d, 14); f.x += dx / d * q; f.y += dy / d * q; contact(f, p, dx / d, dy / d); if (ly < -100 && dy < 0) f.head = 1; }
        }
      }
      function sub(h) {
        const ld = [0, 0], off = [0, 0];
        for (const f of fruits) if (f.st === 'air' && f.side >= 0) { const q = f.w * f.load; ld[f.side] += q; off[f.side] += q * f.lx; }
        if (cu && cu.mode === 'sit') ld[cu.side] += cu.w * cu.load;
        const diff = ld[1] - ld[0], I = 1 + .055 * (ld[0] + ld[1]), pw = beam.w;
        if (phase === 'party') { beam.w += (-70 * beam.th - 15 * beam.w) * h; }
        else {
          const even = Math.abs(diff) < slack() + .4 && ld[0] > .5 && ld[1] > .5, te = eq(even ? 0 : diff) + (even ? 0 : .0045 * Math.sin(t * 1.1) + .003 * Math.sin(t * 2.3));
          beam.w += (26 * (te - beam.th) / I - (1.15 + (even ? 2.1 : 0)) * beam.w) * h;
        }
        beam.th += beam.w * h;
        if (Math.abs(beam.th) > .42) { beam.th = .42 * Math.sign(beam.th); if (beam.w * beam.th > 0) { if (Math.abs(beam.w) > .5) sndTok(.12); beam.w *= -.22; } }
        if (pw * beam.w < 0 && Math.abs(beam.th - eq(diff)) > .06) sndTok(Math.abs(beam.th - eq(diff)) * .6);
        for (const p of pans) {
          const e = clamp(off[p.i] / (RL * (ld[p.i] + 3)) * .4, -.1, .1) - p.sgn * beam.w * .02;
          p.pw += (-(G / RL) * (p.ph - e) - 1.5 * p.pw) * h; p.ph += p.pw * h;
          p.vx = p.x; p.vy = p.y;
        }
        pose(); for (const p of pans) { p.vx = (p.x - p.vx) / h; p.vy = (p.y - p.vy) / h; }
        // 動物: 皿の上に立つ1次元の物体。皿が急に上がると、ふわっと飛ぶ。
        if (cu && cu.mode === 'sit') {
          const p = pans[cu.side]; cu.vy += (p.y - cu.yw > 3 ? 1500 : 1250) * h; cu.yw += cu.vy * h;
          if (cu.yw >= p.y) {
            const v = cu.vy - p.vy; if (v > 150) { beam.w += p.sgn * .055 * cu.w * v / L / I * .8; cu.sv += v * .0052; if (cu.load < .5) { sndTok(.1); sfx.noise({ f: 420, to: 140, dur: .14, kind: 'lowpass', vol: .12 }); } }
            cu.yw = p.y; cu.vy = p.vy; cu.load += (1 - cu.load) * Math.min(1, h * 16);
            // どすんと落とされて皿がぐんと上がると、止まりぎわにお客がぴょんと飛ぶ。勢いが強いほど高く
            cu.pk = p.vy > 0 ? 0 : Math.max(cu.pk, -p.vy); if (cu.pk > 330 && -p.vy < cu.pk * .72) { cu.vy = -Math.min(620, cu.pk * 1.12); cu.yw -= 4; cu.pk = 0; cu.arm = 1; if (phase === 'play') voice(cu, true); }
          } else if (cu.yw < p.y - 5) cu.load *= 1 - Math.min(1, h * 16);
          cu.x = p.x; cu.wow = p.y - cu.yw > 26 ? 1 : Math.max(0, cu.wow - h * 1.6);
        }
        const air = fruits.filter(f => f.st === 'air');
        for (const f of air) {
          f.no = Math.max(0, f.no - h); f.hit = 0; f.head = 0; f.vy += G * h;
          if (f.side >= 0) { const own = cu && cu.mode === 'sit' && cu.side === f.side, p = pans[f.side]; if (own && f.ly < -190 * cu.s && Math.abs(f.lx) < 40 + 30 * cu.s) f.vx -= (70 * f.lx + 7 * (f.vx - p.vx)) * h; /* 頭の上にのる */ if (!own && p.over < .3) f.vx -= 7 * clamp(ld[f.side] > .1 ? off[f.side] / ld[f.side] : f.lx, -80, 80) * h; }
          f.ox = f.x; f.oy = f.y; f.x += f.vx * h; f.y += f.vy * h; f.x = clamp(f.x, 20, W - 20);
        }
        for (let it = 0; it < 6; it++) {
          for (let a = 0; a < air.length; a++) for (let b = a + 1; b < air.length; b++) {
            const A = air[a], B = air[b]; if (A.no > 0 || B.no > 0) continue; const dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, R = (A.r + B.r) * .97;
            if (d >= R) continue; const q = Math.min(R - d, 12), m = A.w / (A.w + B.w), nx = dx / d, ny = dy / d;
            A.x -= nx * q * (1 - m); A.y -= ny * q * (1 - m); B.x += nx * q * m; B.y += ny * q * m;
            if (A.side >= 0 && B.side < 0 && B.aim !== 1 - A.side) contact(B, pans[A.side], nx, ny); else if (B.side >= 0 && A.side < 0 && A.aim !== 1 - B.side) contact(A, pans[B.side], -nx, -ny);
            else if (A.side >= 0 && B.side >= 0) { if (A.con < .05) B.con = Math.min(B.con, .02); if (B.con < .05) A.con = Math.min(A.con, .02); }
          }
          for (const f of air) {
            touchAnimal(f); for (const p of pans) if (f.side < 0 || f.side === p.i) touchPan(f, p, h);
            if (f.side >= 0 && !(cu && cu.mode === 'sit' && cu.side === f.side)) { const p = pans[f.side], m = HW - 8 - f.r * .5; loc(f, p, f.x, f.y); const o = Math.abs(f.lx) - m; if (o > 0) { const q = -Math.sign(f.lx) * o * .5; f.x += q * Math.cos(p.ang); f.y += q * Math.sin(p.ang); } }
          }
        }
        for (const f of air) {
          const pvx = f.vx, pvy = f.vy; f.vx = clamp((f.x - f.ox) / h, -1700, 1700); f.vy = clamp((f.y - f.oy) / h, -1700, 1900);
          if (f.hit) {
            const p = pans[f.side], own = cu && cu.mode === 'sit' && cu.side === f.side, vn = (pvx - p.vx) * f.nx + (pvy - p.vy) * f.ny;
            if (vn < -150) { // 着地。重さと速さのぶんだけ天びんを打つ
              const e = FRUIT[f.k].e * -vn * (f.head ? .35 : 1), now = (f.vx - p.vx) * f.nx + (f.vy - p.vy) * f.ny; f.vx += f.nx * (e - now); f.vy += f.ny * (e - now);
              beam.w += p.sgn * .055 * f.w * -vn / L / I * 1.15; p.pw -= clamp(.5 * f.w * (pvx - p.vx) / (RL * (ld[p.i] + f.w + 2)), -.5, .5); kick(f, -vn * .0042);
              if (vn < -260) { sndLand(f); budHop = Math.max(budHop, .35); dust(f.x - f.nx * f.r, f.y - f.ny * f.r - 6, f.r, -vn); if (own) { cu.sv += -vn * .003; if (f.head) { cu.arm = 1; voice(cu, true); } } }
            }
            const tx = -f.ny, ty = f.nx, vt = (f.vx - p.vx) * tx + (f.vy - p.vy) * ty, q = 1 - Math.exp(-2.4 * h); f.vx -= tx * vt * q; f.vy -= ty * vt * q; f.spin = vt / f.r;
          }
          f.con += h; f.load += ((f.con < .09 ? 1 : 0) - f.load) * Math.min(1, h * 15);
          if (f.side >= 0) { const p = pans[f.side]; loc(f, p, f.x, f.y); if (Math.abs(f.lx) > HW + f.r * .55 || f.ly > 26) { f.side = -1; f.load = 0; } }
        }
      }
      const turn = (f, roll, dt) => { // 転がれば回り、止まれば起き上がりこぼしのように起きる
        const k = Math.abs(roll) > .5 ? 1 : Math.abs(roll) * 2; f.rv += (roll - f.rv) * Math.min(1, dt * 16) * k; f.rv += (-Math.sin(f.rot) * 34 - f.rv * 3.2) * dt * (1 - k * .8); f.rot += f.rv * dt;
      };

      /* ================= 進行 ================= */
      function pickNext() {
        if (!bag.length) { bag = Object.keys(ANIMAL); if (wins < 2) bag = ['kuma', 'ham', 'zou', 'usagi', 'kitsune'].reverse(); else { for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(api.rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (cu && bag[bag.length - 1] === cu.kind) bag.unshift(bag.pop()); } }
        return bag.pop();
      }
      function celebrate() {
        phase = 'party'; pt = 0; wins++; joy = 3.6; party = 1; beamFlash = 0; bellV = 9; level = 1; still = 0; cu.arm = 1;
        api.spark(PX, 205); ring(PX, 215, 2.2, 1); ring(PX, 215, 3.4, 1);
        [523.3, 784, 1046.5, 1318.5, 1568].forEach((f, i) => sfx.tone({ f, dur: 1.5 - i * .12, vol: .15 - i * .012, delay: i * .085 })); sfx.tone({ f: 2093, dur: 1.6, vol: .07, delay: .5 });
        for (const f of fruits) if (f.st === 'air' && f.side >= 0) { f.st = 'gift'; f.u = -1; loc(f, pans[f.side], f.x, f.y); f.vy = 0; }
        for (const p of pans) puffAt(p.x, p.y - 60, 12, 'petal', 330);
      }
      function packGifts() { // 抱える並び: 大きいものから、おなかの前に積む
        const gs = fruits.filter(f => f.st === 'gift').sort((a, b) => b.w - a.w), s = cu.s, q = .66, put = [];
        for (const f of gs) {
          const r = f.r * q; let best = null, bc = 1e9;
          const tryAt = (x, y) => { if (y + r > -2) return; for (const o of put) if (Math.hypot(o.x - x, o.y - y) < (o.r + r) * .96) return; const c = Math.abs(x) * .9 + Math.abs(y + 44 * s) + (y - r < -118 * s ? 40 + (-118 * s - y + r) * 2 : 0); if (c < bc) { bc = c; best = { x, y, r }; } };
          if (!put.length) tryAt(0, Math.min(-r - 3, -46 * s)); for (const o of put) for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; tryAt(o.x + Math.cos(a) * (o.r + r) * .97, o.y + Math.sin(a) * (o.r + r) * .97); }
          if (!best) best = { x: 0, y: -60 * s, r }; put.push(best); f.gx = best.x; f.gyy = best.y;
        }
        cu.gifts = gs;
      }
      function hopWalk(c, dir, dt, stop) {
        const T = .3 + c.s * .07; c.hop += dt / T; if (c.hop >= 1) { c.hop -= 1; c.sv += 1.7; c.hopN++; sfx.tone({ f: c.f * .5, to: c.f * .62, dur: .07, type: 'triangle', vol: .06 }); }
        c.x += dir * (300 + 50 * c.s) * dt; c.y = WALKY - Math.sin(c.hop * Math.PI) * (34 + 22 * c.s); c.tilt = Math.sin(c.hopN * Math.PI + c.hop * Math.PI) * .07;
        return dir > 0 ? c.x >= stop : c.x <= stop;
      }
      function flow(dt) {
        pt += dt; const c = cu;
        if (phase === 'play') {
          const a = sideW(0), b = sideW(1), airy = fruits.some(f => f.st === 'air' && (f.side < 0 || f.load < .9));
          const even = c && c.mode === 'sit' && a > 0 && b > 0 && Math.abs(a - b) <= slack() && !airy && c.load > .9;
          level += ((even ? 1 : 0) - level) * Math.min(1, dt * 5);
          if (even && Math.abs(beam.th) < .1 && (chime -= dt) <= 0) { chime = .3; bellV += (Math.sin(t * 40) > 0 ? 1 : -1) * 1.4; sfx.tone({ f: 1568, dur: .18, vol: .035 }); }
          still = even && Math.abs(beam.th) < .014 && Math.abs(beam.w) < .05 ? still + dt : 0;
          if (still > .26) celebrate();
        } else if (phase === 'party') {
          if (pt > 1.75 && !c.gifts.length) { packGifts(); c.gifts.forEach((f, i) => { f.u = -.13 * i - .001; const p = pans[f.side]; f.x0 = p.x + f.lx; f.y0 = p.y + f.ly; }); sfx.tone({ f: 523.3, to: 784, dur: .3, type: 'triangle', vol: .1 }); }
          if (c.gifts.length) {
            let all = true; for (const f of c.gifts) { const b = f.u; if (f.u < 1) { f.u = Math.min(1, f.u + dt / .52); if (b < 0 && f.u >= 0) sfx.tone({ f: FRUIT[f.k].f, to: FRUIT[f.k].f * 1.5, dur: .16, type: 'triangle', vol: .1 }); if (f.u >= 1) { c.sv += .9; puffAt(pans[c.side].x + f.gx, c.yw + f.gyy, 4, 'dot', 140); } } if (f.u < 1) all = false; }
            if (all && pt > 3.05) { phase = 'leave'; pt = 0; c.mode = 'leap'; c.u = 0; c.out = 1; c.sx = c.x; c.sy = c.yw; voice(c, true); beam.w += pans[c.side].sgn * .5; }
          }
        } else if (phase === 'leave') {
          if (c.mode === 'leap') { c.u += dt / .5; const u = Math.min(1, c.u), x = doorX(c.side); c.x = lerp(c.sx, x, u); c.y = lerp(c.sy, WALKY, u) - Math.sin(u * Math.PI) * 120; if (u >= 1) { c.mode = 'walk'; c.sv += 3; c.hop = 0; refill(c); } }
          else if (hopWalk(c, c.side ? 1 : -1, dt, c.side ? W + 210 : -210)) { for (const f of c.gifts) f.gone = 0; const kind = pickNext(); cu = newCustomer(kind, nextSide); nextSide = api.rand() < .5 ? 1 - nextSide : nextSide; phase = 'arrive'; pt = 0; }
        } else if (phase === 'arrive') {
          if (c.mode === 'walk') { if (hopWalk(c, c.side ? -1 : 1, dt, doorX(c.side))) { c.mode = 'leap'; c.u = 0; c.sx = c.x; c.sy = c.y; voice(c, true); spill(c.side); } }
          else if (c.mode === 'leap') { c.u += dt / .62; const u = Math.min(1, c.u), p = pans[c.side]; c.x = lerp(c.sx, p.x, u); c.y = lerp(c.sy, p.y, u * u) - Math.sin(u * Math.PI) * 210; c.tilt = (c.side ? -1 : 1) * Math.sin(u * Math.PI) * .16; if (u >= 1) { c.mode = 'sit'; c.yw = p.y - 1; c.vy = 760; c.tilt = 0; c.load = 0; phase = 'play'; pt = 0; } }
        }
      }
      function refill(c) { // 新しいくだものが、台のはしから転がってくる。持ち帰る分は動物が別に描く。
        c.take = c.gifts.map(f => ({ k: f.k, x: f.gx, y: f.gyy, r: f.r * .66, rot: f.rot }));
        c.gifts.forEach((f, i) => { f.st = 'table'; f.side = -1; f.sc = 1; f.load = 0; f.u = 0; const l = f.hx < W / 2; f.x = l ? -f.r - 40 : W + f.r + 40; f.y = f.gy - f.r; f.vx = f.vy = 0; f.rot = 0; f.rv = 0; f.delay = .5 + i * .22; }); c.gifts = [];
      }
      function spill(side) { for (const f of fruits) if (f.st === 'air' && f.side === side) toss(f, pans[side].sgn); }
      function toss(f, d) { f.side = -1; f.load = 0; f.no = .7; f.aim = -1; f.vx = d * api.range(150, 260) * (f.hx < W / 2 === d < 0 ? 1 : .6); f.vy = -api.range(300, 420); f.con = 9; sfx.tone({ f: FRUIT[f.k].f * .75, to: FRUIT[f.k].f * .5, dur: .22, type: 'triangle', vol: .1 }); }

      /* ================= 部屋の口 ================= */
      function update(dt) {
        t += dt; tok = Math.max(0, tok - dt); joy = Math.max(0, joy - dt); budHop = Math.max(0, budHop - dt); beamFlash += dt; awnK = Math.max(0, awnK - dt * .8);
        party += ((phase === 'party' ? 1 : 0) - party) * Math.min(1, dt * (phase === 'party' ? 6 : 1.6)); lampK += ((phase === 'party' || phase === 'leave' ? 1 : 0) - lampK) * Math.min(1, dt * 1.6);
        needleGlow += ((Math.abs(beam.th) < .02 && phase !== 'arrive' ? 1 : 0) - needleGlow) * Math.min(1, dt * 8);
        bellV += (-bellA * 90 - bellV * 1.7) * dt; bellA = clamp(bellA + bellV * dt, -.8, .8);
        flow(dt); sub(dt / 2); sub(dt / 2);
        // のせすぎ: 皿がかたむいて、最後にのせたものがこぼれる
        for (const p of pans) {
          const own = cu && cu.mode === 'sit' && cu.side === p.i, d = sideW(p.i) - sideW(1 - p.i);
          p.pour = !own && phase !== 'party' && d > 0 && (p.pour || d >= 5 || d >= 3 && p.full); p.over = p.pour ? p.over + dt : Math.max(0, p.over - dt * 2);
          if (d < 3 || own) p.full = false;
          p.tip += (p.sgn * smooth((p.over - .15) / .6) * .3 - p.tip) * Math.min(1, dt * 9);
          if (p.over > .8) { let l = null; for (const f of fruits) if (f.st === 'air' && f.side === p.i && (!l || f.order > l.order)) l = f; if (l) toss(l, p.sgn); p.over = .42; }
          p.glow += ((held && over(held.x, held.y + 20) === p.i ? 1 : 0) - p.glow) * Math.min(1, dt * 12);
        }
        for (const f of fruits) {
          f.sv += (-f.sq * 260 - f.sv * 13) * dt; f.sq = clamp(f.sq + f.sv * dt, -.16, .2);
          if (f.delay > 0) { f.delay -= dt; continue; }
          if (f.st === 'held') {
            const k = 1 - Math.exp(-dt * (34 - f.w * 1.9)), ox = f.x; f.x += (f.tx - f.x) * k; f.y += (f.ty - f.y) * k; const v = (f.x - ox) / dt; f.rot += (clamp(v * .00045, -.35, .35) - f.rot) * Math.min(1, dt * 9); f.rv = 0;
          } else if (f.st === 'air') {
            if (f.aim >= 0 && f.side < 0 && f.vy > 0) { const p = pans[f.aim], T = Math.max(.05, (p.y - f.r - 20 - f.y) / Math.max(300, f.vy)); f.vx = lerp(f.vx, clamp((p.x + f.ax - f.x) / T, -900, 900), .15); if (f.y > p.y) f.aim = -1; }
            turn(f, f.side >= 0 && f.con < .1 ? f.spin : f.vx / f.r * .7, dt);
            if (f.side < 0 && f.y + f.r >= f.gy) { f.st = 'table'; f.y = Math.min(f.y, f.gy - f.r + 6); }
          }
          if (f.st === 'table') {
            const g0 = f.gy - f.r;
            if (f.y < g0 - .5 || f.vy < 0) { f.vy += G * dt; f.y += f.vy * dt; if (f.y >= g0) { f.y = g0; if (f.vy > 170) { sndLand(f); kick(f, f.vy * .004); if (f.vy > 420) dust(f.x, f.gy - 4, f.r, f.vy); f.vy *= -(FRUIT[f.k].e + .1); } else f.vy = 0; } }
            else { f.vy = 0; f.y += (g0 - f.y) * Math.min(1, dt * 14); }
            const want = clamp((f.hx - f.x) * 3.6, -720, 720); f.vx += (want - f.vx) * Math.min(1, dt * (f.y < g0 - 4 ? 1.2 : 5)); f.x += f.vx * dt; turn(f, f.vx / f.r, dt);
          }
        }
        if (cu) { const c = cu; c.sv += (-c.sq * 190 - c.sv * 9) * dt; c.sq = clamp(c.sq + c.sv * dt, -.2, .3); if (phase !== 'party' && phase !== 'leave') c.arm = Math.max(0, c.arm - dt * .8); if (c.mode === 'walk') c.arm = Math.max(c.arm, c.take ? 0 : .4); }
        for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.t += dt; if (q.t > q.d) { parts.splice(i, 1); continue; } const s = Math.exp(-dt * (q.k === 'petal' ? 2 : 4)); q.vx *= s; q.vy = q.vy * s + (q.k === 'petal' ? 190 : 60) * dt; q.x += (q.vx + (q.k === 'petal' ? Math.sin(q.t * 4 + q.a) * 40 : 0)) * dt; q.y += q.vy * dt; q.a += q.va * dt; }
        for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt / (rings[i].c ? 1.1 : .45)) > 1) rings.splice(i, 1);
        if (phase === 'party' && pt < 1.6 && Math.floor(pt * 60) % 14 === 0) { const q = api.range(40, 300); for (const d of [-1, 1]) puffAt(PX + d * q, PY + 10, 1, 'petal', 120); }
      }
      const over = (x, y) => { for (const p of pans) if (Math.abs(x - p.x) < HW + 70 && y < p.y + 105) return p.i; return -1; };

      function down(p) {
        let best = null, bd = 1.0;
        for (const f of fruits) { if (f.st !== 'table' && f.st !== 'air' || f.delay > 0) continue; const d = Math.hypot(p.x - f.x, p.y - f.y) / Math.max(66, f.r * 1.12); if (d < bd) { bd = d; best = f; } }
        dragD = 0;
        if (best) {
          const f = held = best; if (f.side >= 0) { pans[f.side].pw += (f.x - pans[f.side].x) * .0012; beam.w -= pans[f.side].sgn * .1; }
          f.st = 'held'; f.side = -1; f.load = 0; f.aim = -1; f.no = 0; f.con = 9; f.vx = f.vy = 0; f.tx = p.x; f.ty = p.y - 14; f.sq = .13; f.sv = -2.4;
          sfx.tone({ f: FRUIT[f.k].f, to: FRUIT[f.k].f * 1.26, dur: .12, type: 'triangle', vol: .16 }); puffAt(p.x, p.y, 4, 'dot', 130); return;
        }
        ring(p.x, p.y, 1); puffAt(p.x, p.y, 4, 'dot', 120);
        const c = cu;
        if (c && c.mode === 'sit' && Math.abs(p.x - c.x) < 96 * c.s + 14 && p.y < c.yw + 14 && p.y > c.yw - 230 * c.s) { if (phase === 'play') { if (c.vy > -200 && pans[c.side].y - c.yw < 20) { c.vy = -430; c.yw -= 3; } c.arm = 1; } c.sv += 2.6; voice(c, true); return; }
        if (Math.hypot(p.x - PX, p.y - 200) < 75) { bellV += p.x < PX ? 7 : -7; sfx.tone({ f: 1318.5, dur: .9, vol: .12 }); sfx.tone({ f: 1046.5, dur: 1, vol: .06, delay: .04 }); return; }
        if (Math.hypot(p.x - 778, p.y - 715) < 72) { budHop = .5; joy = Math.max(joy, .9); sfx.tone({ f: 880, to: 1174, dur: .12, vol: .12 }); return; }
        if (p.y < 135) { awnK = 1; sfx.noise({ f: 900, to: 380, dur: .3, kind: 'bandpass', vol: .08 }); return; }
        for (const q of pans) if (Math.abs(p.x - q.x) < HW + 30 && p.y > q.hy - 20 && p.y < q.y + 60) { beam.w += q.sgn * .75; q.pw += (q.x - p.x) * .003; sndTok(.1); return; }
        if (Math.abs(p.x - PX) < L && Math.abs(p.y - PY) < 70) { beam.w += (p.x - PX) / L * .9; sndTok(.1); return; }
        if (p.y > TOPY) { sfx.noise({ f: 300, to: 120, dur: .1, kind: 'lowpass', vol: .14 }); for (const f of fruits) if (f.st === 'table' && f.vy === 0 && f.delay <= 0) { const d = Math.abs(f.x - p.x); if (d < 260) { f.vy = -(260 - d) * 1.5 / Math.sqrt(f.w) - 40; f.rv += (f.x > p.x ? 1 : -1) * 1.6; } } return; }
        sfx.tone({ f: 784, to: 1046.5, dur: .1, vol: .07 });
      }
      function move(p) {
        if (held) { held.tx = clamp(p.x, 10, W - 10); held.ty = clamp(p.y - 14, 60, H - 30); return; }
        dragD += Math.hypot(p.x - p.px, p.y - p.py); if (dragD > 46) { dragD = 0; puffAt(p.x, p.y, 2, 'dot', 70); }
      }
      function up(p) {
        const f = held; if (!f) return; held = null; f.order = ++orderN; f.sv += 1.5;
        const vx = p.cancelled ? 0 : clamp(p.vx, -1500, 1500) * .55, vy = p.cancelled ? 0 : clamp(p.vy, -1500, 900) * .55, x = clamp(p.x, 10, W - 10), y = clamp(p.y - 14, 60, H - 30);
        // 指がお皿の上（または投げた先がお皿）なら、すこし手伝って中に落とす
        for (const q of pans) {
          const land = q.y - BD - f.r; let v0 = vy, T;
          if (y > land) { v0 = -Math.sqrt(2 * G * (Math.max(0, f.y - land) + 46)); T = -v0 / G + Math.sqrt(2 * 46 / G); } else { const D = v0 * v0 + 2 * G * Math.max(0, land - f.y); T = (-v0 + Math.sqrt(D)) / G; }
          const lx = x + (y > land ? 0 : vx * T) - q.x;
          if (Math.abs(lx) < HW + 70 && y < q.y + 105) {
            q.full = sideW(q.i) > sideW(1 - q.i); // もう重すぎるのに、さらにのせた
            f.st = 'air'; f.side = -1; f.aim = q.i; f.ax = clamp(lx, -Math.max(12, HW - f.r * 1.05), Math.max(12, HW - f.r * 1.05)); if (cu && cu.mode === 'sit' && cu.side === q.i && Math.abs(lx) < 100 * cu.s) f.ax = lx * .12; f.vy = v0; f.vx = clamp((q.x + f.ax - f.x) / Math.max(.08, T), -1500, 1500); f.no = y > land ? -v0 / G : 0; f.con = 9; f.load = 0;
            sfx.noise({ f: 500, to: 900, dur: .1, kind: 'bandpass', vol: .04 }); return;
          }
        }
        f.aim = -1; f.vx = vx; f.vy = vy; f.con = 9; f.load = 0; f.no = y > 620 ? 1 : 0; f.st = f.y + f.r > f.gy - 4 ? 'table' : 'air';
        if (f.st === 'table') { f.vy = 0; sfx.tone({ f: FRUIT[f.k].f * .5, dur: .1, type: 'triangle', vol: .1 }); }
      }

      /* ---- お手本: 今のお客とつり合う組み合わせを探し、次の一手を返す ---- */
      function hint() {
        if (phase !== 'play' || !cu || cu.mode !== 'sit' || held) return null;
        const fs = 1 - cu.side, p = pans[fs], a = sideW(fs), b = sideW(cu.side); if (a > 0 && Math.abs(a - b) <= slack()) return null;
        const free = fruits.filter(f => !(f.st === 'air' && f.side === cu.side)), on = f => f.st === 'air' && f.side === fs; let best = -1, bc = 1e9;
        for (let m = 1; m < 1 << free.length; m++) { let s = 0, n = 0, c = 0; for (let i = 0; i < free.length; i++) if (m >> i & 1) { s += free[i].w; n++; if (free[i].delay > 0) c += 9; } else if (on(free[i])) c += 6; if (s !== b) continue; c += Math.abs(n - 3); if (c < bc) { bc = c; best = m; } }
        const go = (f, x, y) => ({ path: [[Math.round(f.x), Math.round(f.y)], [Math.round((f.x * 2 + x) / 3), Math.round(Math.min(f.y, y) + Math.abs(f.y - y) * .35)], [Math.round(x), Math.round(y)]], ms: 1000 });
        const ok = f => f.x > 20 && f.x < W - 20 && f.y > 60 && f.y < H - 10;
        const back = fruits.filter(f => f.st === 'air' && (f.side === fs && !(best >= 0 && best >> free.indexOf(f) & 1) || best < 0 && f.side === cu.side)).filter(ok);
        if (back.length) { const f = back.sort((u, v) => u.y - v.y)[0]; return go(f, f.hx, f.gy - f.r); }
        const add = free.filter((f, i) => best >> i & 1 && f.st === 'table' && f.delay <= 0 && ok(f)).sort((u, v) => v.w - u.w); if (!add.length) return null;
        let top = p.y - BD; for (const f of fruits) if (on(f)) top = Math.min(top, f.y - f.r); return go(add[0], p.x, clamp(top - add[0].r - 46, 190, 700));
      }

      /* ================= 絵 ================= */
      const img = (g, c, x, y, w, h) => g.drawImage(c, x, y, w, h);
      function drawFruit(g, k, x, y, rot, sc, sq) {
        const s = spr[k]; g.save(); g.translate(x, y); g.translate(0, s.R * sc); g.scale(sc * (1 + sq * .55), sc * (1 - sq)); g.translate(0, -s.R);
        g.save(); g.rotate(rot); img(g, s.tex, -s.S / 2, -s.S / 2, s.S, s.S); g.restore(); if (s.sh) img(g, s.sh, -s.R, -s.R, s.R * 2, s.R * 2); g.restore();
      }
      function look(x, y) { const f = held || fruits.find(q => q.st === 'air' && q.side < 0); if (f) return [clamp((f.x - x) / 260, -1, 1), clamp((f.y - y) / 260, -1, 1)]; const p = pans[1 - (cu ? cu.side : 0)], w = Math.sin(t * .7); return w > .1 ? [clamp((p.x - x) / 300, -1, 1), clamp((p.y - y) / 400, -1, 1)] : [Math.sin(t * .5) * .5, .55]; }
      function drawAnimal(g, c, x, y, rot) {
        const A = ani[c.kind], C = ANIMAL[c.kind], s = c.s, k = c.kind, happy = phase === 'party' || phase === 'leave' || c.arm > .55, br = Math.sin(t * 2.1) * .012;
        const hug = c.gifts.length && c.gifts.some(f => f.u > .6) || c.take && c.take.length, arm = hug ? 0 : c.arm;
        g.save(); g.translate(x, y); g.rotate(rot + c.tilt); g.scale(1 + c.sq * .5 - br * .5, 1 - c.sq + br);
        img(g, A.body, -130 * s, -145 * s, 300 * s, 160 * s);
        g.save(); g.scale(s, s); const [lx, ly] = look(x, y - 150 * s), bob = Math.sin(t * 2.1 + .5) * 1.4 + c.sq * 16;
        g.translate(lx * 4, -145 + bob); g.rotate(Math.sin(t * 1.3) * .025 + lx * .05 + (phase === 'party' ? Math.sin(t * 9) * .09 : 0));
        img(g, A.head, -145, -168, 290, 240);
        const ex = lx * 5, ey = ly * 4, blink = (t + c.w * .37) % 3.9 < .13; g.lineCap = 'round';
        g.fillStyle = 'rgba(244,112,92,.38)'; for (const d of [-1, 1]) el(g, d * 44 + ex * .4, 16 + ey * .4, 11, 7.5);
        g.fillStyle = g.strokeStyle = '#3d2a22'; g.lineWidth = 4.6;
        for (const d of [-1, 1]) {
          const X = d * 27 + ex, Y = -4 + ey;
          if (c.wow > .1) { g.fillStyle = '#3d2a22'; el(g, X, Y, 8.6, 10); g.fillStyle = '#fff'; el(g, X - 2.6, Y - 3.4, 3.4, 3.6); }
          else if (happy) { g.beginPath(); g.arc(X, Y + 4, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
          else if (blink) { g.beginPath(); g.moveTo(X - 8, Y); g.lineTo(X + 8, Y); g.stroke(); }
          else { g.fillStyle = '#3d2a22'; el(g, X, Y, 7.2, 9); g.fillStyle = '#fff'; el(g, X - 2.2, Y - 3.2, 2.8, 3.1); el(g, X + 2.4, Y + 3, 1.2, 1.2); }
        }
        if (k === 'zou') {
          const u = Math.max(arm, phase === 'party' ? 1 : 0), w = Math.sin(t * 1.7) * 7, x1 = lerp(-6 + w, 46, u), y1 = lerp(66, 28, u), x2 = lerp(20 + w * 1.6, 62, u), y2 = lerp(92, -34 + Math.sin(t * 10) * 5, u);
          for (const [col, lw, o] of [[C.c, 34, 2], [C.b, 29, 0], ['rgba(222,236,247,.55)', 9, -6]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(ex * .6 + o, 12 + ey * .5); g.quadraticCurveTo(x1 + o, y1, x2 + o, y2); g.stroke(); }
          g.fillStyle = '#6f8aa7'; el(g, x2, y2, 8, 6); g.strokeStyle = '#3d2a22'; g.lineWidth = 3.6; g.beginPath(); g.arc(-26 + ex, 24 + ey, 9, .2, 1.7); g.stroke();
        } else {
          const nx = ex * 1.1, ny = 13 + ey; g.fillStyle = k === 'usagi' || k === 'neko' || k === 'ham' ? '#ee8079' : '#4a2c22';
          g.beginPath(); g.moveTo(nx - 7.5, ny - 3); g.quadraticCurveTo(nx, ny - 8, nx + 7.5, ny - 3); g.quadraticCurveTo(nx + 3, ny + 5, nx, ny + 5); g.quadraticCurveTo(nx - 3, ny + 5, nx - 7.5, ny - 3); g.fill();
          if (happy || c.wow > .1) { g.fillStyle = '#8e3a34'; g.beginPath(); if (c.wow > .1) g.ellipse(nx, ny + 17, 7, 9, 0, 0, TAU); else { g.moveTo(nx - 13, ny + 9); g.quadraticCurveTo(nx, ny + 13, nx + 13, ny + 9); g.quadraticCurveTo(nx + 9, ny + 28, nx, ny + 28); g.quadraticCurveTo(nx - 9, ny + 28, nx - 13, ny + 9); } g.fill(); if (!(c.wow > .1)) { g.fillStyle = '#f58f86'; el(g, nx, ny + 23, 6, 4); } }
          else { g.strokeStyle = '#4a2c22'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(nx - 11, ny + 10); g.quadraticCurveTo(nx - 5, ny + 17, nx, ny + 9); g.quadraticCurveTo(nx + 5, ny + 17, nx + 11, ny + 10); g.stroke(); }
        }
        g.restore();
        const gifts = c.take || (c.gifts.length ? c.gifts.filter(f => f.u >= 1).map(f => ({ k: f.k, x: f.gx, y: f.gyy, r: f.r * .66, rot: f.rot })) : null);
        if (gifts) for (const f of gifts) drawFruit(g, f.k, f.x, f.y, f.rot * 0, .66, 0);
        g.scale(s, s);
        for (const d of [-1, 1]) {
          const w = phase === 'party' && !hug ? Math.sin(t * 14 + d) * .18 : Math.sin(t * 2.1) * .03, a = hug ? .95 : lerp(.42, -2.45, smooth(arm)) + w;
          g.save(); g.translate(d * (hug ? 66 : 60), hug ? -92 : -98); g.rotate(d * a); g.fillStyle = rad(g, -5, 14, 2, 0, 26, 40, 0, C.a, .55, C.b, 1, C.c); el(g, 0, 25, 16.5, 34); g.fillStyle = k === 'kitsune' ? C.paw : 'rgba(255,240,225,.35)'; el(g, 0, 47, k === 'kitsune' ? 15 : 9, k === 'kitsune' ? 12 : 7); g.restore();
        }
        g.restore();
      }
      function giftPos(f) { // 皿の上でそろって跳ね、弧を描いて腕の中へ
        const p = pans[f.side], c = Math.cos(p.ang), s = Math.sin(p.ang), up = hopY(); const x = p.x + f.lx * c - f.ly * s, y = p.y + f.lx * s + f.ly * c - up; if (f.u < 0) return [x, y, 1];
        const u = smooth(f.u), q = lerp(1, .66, u), X = cu.x + f.gx, Y = cu.yw + f.gyy; return [lerp(f.x0, X, u), lerp(f.y0, Y, u) - Math.sin(u * Math.PI) * 190, q];
      }
      const hopY = () => phase === 'party' && pt < 1.6 ? Math.abs(Math.sin(clamp((pt - .12) / .48, 0, 3) * Math.PI)) * (pt < .6 ? 74 : pt < 1.08 ? 46 : 22) : 0;
      function rope(g, x0, y0, x1, y1) { g.strokeStyle = '#8d5a2c'; g.lineWidth = 8; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#eac38a'; g.lineWidth = 5; g.stroke(); }
      function drawPan(g, p) {
        const c = Math.cos(p.ang), s = Math.sin(p.ang), at = (x, y) => [p.x + x * c - y * s, p.y + x * s + y * c], A = at(-HW + 1, -BD), B = at(HW - 1, -BD);
        g.save(); g.translate(p.x, p.y); g.rotate(p.ang); img(g, panBack, -PW / 2, -82, PW, PH);
        if (p.glow > .02) { g.globalAlpha = p.glow; g.strokeStyle = '#fff4bd'; g.lineWidth = 9; g.beginPath(); g.ellipse(0, -BD, HW + 4, 25, 0, Math.PI, TAU); g.stroke(); } g.restore();
        g.lineCap = 'round'; rope(g, p.hx, p.hy + 30, A[0], A[1]); rope(g, p.hx, p.hy + 30, B[0], B[1]);
        g.setLineDash([3, 9]); g.strokeStyle = 'rgba(150,96,44,.7)'; g.lineWidth = 5; g.beginPath(); g.moveTo(p.hx, p.hy + 30); g.lineTo(A[0], A[1]); g.moveTo(p.hx, p.hy + 30); g.lineTo(B[0], B[1]); g.stroke(); g.setLineDash([]);
        g.strokeStyle = '#d9a13c'; g.lineWidth = 6; g.beginPath(); g.arc(p.hx, p.hy + 19, 12, 0, TAU); g.stroke(); g.strokeStyle = 'rgba(255,246,200,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(p.hx - 1, p.hy + 18, 13, 2.6, 4.6); g.stroke();
        if (cu && cu.mode === 'sit' && cu.side === p.i) { const up = hopY(); g.globalAlpha = clamp(1 - (p.y - cu.yw + up) / 160, .2, 1) * .8; const sw = 190 * cu.s; img(g, shadow, p.x - sw / 2, p.y - 20, sw, 26); g.globalAlpha = 1; drawAnimal(g, cu, p.x, cu.yw - up - 2, p.ang); }
        for (const f of fruits) if (f.st === 'air' && (f.side === p.i || f.side < 0 && f.aim === p.i)) drawFruit(g, f.k, f.x, f.y, f.rot, 1, f.sq);
          else if (f.st === 'gift' && f.side === p.i && f.u < 0) { const q = giftPos(f); drawFruit(g, f.k, q[0], q[1], f.rot, 1, clamp(-hopY() * .0012, -.08, .08)); }
        g.save(); g.translate(p.x, p.y); g.rotate(p.ang); img(g, panFront, -PW / 2, -82, PW, PH);
        if (p.glow > .02) { g.globalAlpha = p.glow; g.strokeStyle = '#fff4bd'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-HW - 5, -BD + 1); g.bezierCurveTo(-HW * .9, -BD + 25, -HW * .45, -BD + 27, 0, -BD + 27); g.bezierCurveTo(HW * .45, -BD + 27, HW * .9, -BD + 25, HW + 5, -BD + 1); g.stroke(); }
        g.restore();
      }
      function lantern(g, x, y, ph) {
        g.save(); g.translate(x, 100); g.rotate(Math.sin(t * .9 + ph) * .045); g.translate(0, y - 100);
        g.strokeStyle = 'rgba(110,62,28,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 100 - y); g.lineTo(0, -44); g.stroke();
        if (lampK > .02) { g.globalAlpha = lampK * .9; img(g, glowS, -110, -110, 220, 220); g.globalAlpha = 1; }
        g.fillStyle = rad(g, -14, -14, 4, 0, 0, 46, 0, lampK > .5 ? '#fffbe0' : '#ffe2a6', .5, '#f8a64a', 1, '#cf6f26'); el(g, 0, 0, 37, 40);
        g.strokeStyle = 'rgba(150,72,20,.28)'; g.lineWidth = 2; for (const q of [-24, -9, 9, 24]) { g.beginPath(); g.ellipse(0, q, Math.sqrt(1 - q * q / 1600) * 37, 5, 0, 0, Math.PI); g.stroke(); }
        g.fillStyle = '#8a4e24'; rr(g, -15, -47, 30, 10, 4); g.fill(); rr(g, -15, 37, 30, 9, 4); g.fill(); g.strokeStyle = '#f08a2c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 46); g.lineTo(Math.sin(t * 1.6 + ph) * 4, 70); g.stroke(); g.restore();
      }
      function draw(g, view) {
        img(g, bg, BX, BY, BW, 900);
        // 向かいの通りの旗かざり
        g.save(); g.globalAlpha = .75; g.strokeStyle = '#c79a6c'; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 24; i++) { const u = i / 24, x = BX + BW * u, y = 262 + Math.abs(Math.sin(u * Math.PI * 3)) * 48 + Math.sin(t * .8 + u * 9) * 3; g.lineTo(x, y); } g.stroke();
        for (let i = 0; i < 30; i++) { const u = (i + .5) / 30, x = BX + BW * u, y = 262 + Math.abs(Math.sin(u * Math.PI * 3)) * 48 + Math.sin(t * .8 + u * 9) * 3, w = Math.sin(t * 2.2 + i * .9) * 6; g.fillStyle = ['#ee9f74', '#f7dfae', '#bfc792', '#f0c06c'][i % 4]; g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.lineTo(x + w, y + 32); g.fill(); } g.restore();
        if (party > .02) { // つり合った瞬間の光
          g.fillStyle = lin(g, 0, 0, 0, 760, 0, `rgba(122,44,52,${(party * .62).toFixed(3)})`, 1, `rgba(186,84,40,${(party * .5).toFixed(3)})`); g.fillRect(BX, BY, BW, TOPY - BY + 10);
          g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = party * .55; img(g, glowS, PX - 620, PY - 520, 1240, 1240);
          g.translate(PX, PY); g.rotate(t * .12); g.globalAlpha = party * .42; g.fillStyle = rad(g, 0, 0, 40, 0, 0, 760, 0, 'rgba(255,226,140,.75)', 1, 'rgba(255,220,120,0)'); for (let i = 0; i < 12; i++) { g.rotate(TAU / 12); g.beginPath(); g.moveTo(0, 0); g.lineTo(760, -58); g.lineTo(760, 58); g.fill(); } g.restore();
        }
        lantern(g, 102, 262, 0); lantern(g, 1276, 246, 2);
        for (let i = 0; i < 20; i++) { const x = (i * 197 + t * (7 + i % 5 * 3)) % 1500 - 60, y = 190 + (i * 131) % 520 + Math.sin(t * .6 + i) * 26, a = .22 + .22 * Math.sin(t * 1.1 + i * 2.1); g.fillStyle = `rgba(255,250,214,${a.toFixed(3)})`; el(g, x, y, 2 + i % 3, 2 + i % 3); }
        img(g, table, BX, TY, BW, BY + BH - TY);
        for (const p of pans) { const q = clamp((p.y - 470) / 260, 0, 1); g.globalAlpha = .25 + q * .5; const w = 420 - q * 110; img(g, shadow, p.x - w / 2 + 10, 778, w, 46); } g.globalAlpha = 1;
        img(g, post, PX - 160, 130, 320, 720);
        // 針と鈴
        if (needleGlow > .02) { g.globalAlpha = needleGlow * (.55 + party * .45); img(g, glowS, PX - 48, PY + 71, 96, 96); g.globalAlpha = 1; }
        g.save(); g.translate(PX, PY); g.rotate(beam.th); g.fillStyle = 'rgba(60,24,8,.25)'; g.beginPath(); g.moveTo(-4, 20); g.lineTo(10, 20); g.lineTo(5, 128); g.fill(); g.fillStyle = lin(g, -7, 0, 7, 0, 0, '#ff8a5c', .5, '#d8402c', 1, '#9a2418'); g.beginPath(); g.moveTo(-7, 14); g.lineTo(7, 14); g.lineTo(0, 130); g.fill(); g.restore();
        g.save(); g.translate(PX, 158); g.rotate(bellA); g.strokeStyle = '#d6462f'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -4); g.lineTo(0, 12); g.stroke();
        g.fillStyle = '#b8792b'; el(g, bellA * -14, 66, 8, 8); g.fillStyle = lin(g, -30, 0, 30, 20, 0, '#fff3b0', .35, '#f5c64f', .75, '#d2922d', 1, '#a56a1f'); g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(24, 8, 20, 38, 31, 56); g.quadraticCurveTo(33, 64, 24, 64); g.lineTo(-24, 64); g.quadraticCurveTo(-33, 64, -31, 56); g.bezierCurveTo(-20, 38, -24, 8, 0, 8); g.fill(); g.fillStyle = 'rgba(255,255,240,.75)'; el(g, -12, 32, 4, 14, .22); g.fillStyle = 'rgba(150,90,20,.35)'; rr(g, -29, 53, 58, 4, 2); g.fill();
        g.fillStyle = '#e2563a'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(d * 14, -6, d * 22, 4); g.quadraticCurveTo(d * 16, 16, 0, 8); g.fill(); } el(g, 0, 8, 5, 5); g.restore();
        // ころん（店番）
        { const j = clamp(joy, 0, 1), y = 771 - Math.abs(Math.sin(joy * 7)) * 26 * Math.min(1, joy) - Math.sin(clamp(budHop / .5, 0, 1) * Math.PI) * 16, l = look(778, 690); img(g, shadow, 728, 762, 104, 20); api.buddy(g, { x: 778, y, s: 1.05, lookX: l[0], lookY: l[1], joy: j, blink: (t + 1) % 4.1 < .13, tilt: Math.sin(t * 1.4) * .025 - beam.th * .12 }); }
        // うで
        g.save(); g.translate(PX, PY); g.save(); g.rotate(beam.th); g.globalAlpha = .22; g.drawImage(beamS, -beamW / 2 + 5, -50, beamW, 120); g.globalAlpha = 1; img(g, beamS, -beamW / 2, -60, beamW, 120);
        if (beamFlash < 1.5) { g.globalCompositeOperation = 'lighter'; const u = clamp(beamFlash / .55, 0, 1), a = 1 - smooth((beamFlash - .5) / 1); for (const d of [-1, 1]) { g.globalAlpha = a; img(g, glowS, d * L * smooth(u) - 75, -75, 150, 150); } g.globalAlpha = a * .8; g.fillStyle = lin(g, -L * u - 1, 0, L * u + 1, 0, 0, 'rgba(255,240,170,1)', .5, 'rgba(255,220,120,.25)', 1, 'rgba(255,240,170,1)'); rr(g, -L * u - 8, -12, L * u * 2 + 16, 18, 9); g.fill(); }
        g.restore(); g.fillStyle = rad(g, -9, -10, 2, 0, 0, 27, 0, '#fff3bd', .5, '#e9b548', 1, '#99641f'); el(g, 0, 0, 25, 25); g.fillStyle = rad(g, -3, -3, 1, 0, 0, 10, 0, '#ffb98a', 1, '#c5421f'); el(g, 0, 0, 10, 10); g.restore();
        if (party > .02) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = party * .55; for (const p of pans) img(g, glowS, p.x - 230, p.y - 290, 460, 460); g.restore(); }
        for (const p of pans) drawPan(g, p);
        for (const f of fruits) if (f.st === 'gift' && f.u >= 0 && f.u < 1) { const q = giftPos(f); drawFruit(g, f.k, q[0], q[1] , f.rot, q[2], 0); }
        if (cu && cu.mode !== 'sit') { const c = cu, h = clamp((WALKY - c.y) / 300, 0, 1), w = 200 * c.s * (1 - h * .4); g.globalAlpha = 1 - h * .8; img(g, shadow, c.x - w / 2 + 6, WALKY - 14, w, 34); g.globalAlpha = 1; drawAnimal(g, c, c.x, c.y, 0); }
        // 台の上のくだもの（奥から順に）
        const onT = fruits.filter(f => f.st === 'table' && f.delay <= 0).sort((a, b) => a.gy - b.gy);
        for (const f of onT) {
          const h = clamp((f.gy - f.r - f.y) / 400, 0, 1), w = f.r * 2.25 * (1 - h * .35); g.globalAlpha = .95 - h * .7; img(g, shadow, f.x - w / 2 + f.r * .16, f.gy - f.r * .2, w, f.r * .5); g.globalAlpha = 1;
          drawFruit(g, f.k, f.x, f.y + Math.sin(t * 1.7 + f.i) * .0, f.rot + Math.sin(t * 1.2 + f.i * 1.9) * .022, 1, f.sq);
        }
        for (const f of fruits) if (f.st === 'air' && f.side < 0 && f.aim < 0) { const h = clamp((f.gy - f.r - f.y) / 600, 0, 1); g.globalAlpha = .7 - h * .5; img(g, shadow, f.x - f.r, f.gy - f.r * .2, f.r * 2, f.r * .45); g.globalAlpha = 1; drawFruit(g, f.k, f.x, f.y, f.rot, 1, f.sq); }
        // 日よけ
        for (let i = 0; i < SN; i++) { const x = BX + i * SW, w = Math.sin(t * 1.5 + i * .75) * .05 + Math.sin(t * 2.7 + i * 1.3) * .022, k = 1 + awnK * Math.sin(t * 13 + i * 1.1) * .16 + w * .8; g.save(); g.translate(x + SW / 2, AY + 2); g.transform(1, 0, w + awnK * Math.sin(t * 11 + i) * .1, k, 0, 0); img(g, scal[i % 2], -SW / 2 - 2, 0, SW + 4, 84); g.restore(); }
        img(g, awn, BX, BY, BW, AY - BY + 10);
        for (let i = 0; i <= SN; i++) { // 豆電球。つり合うと真ん中から外へ順にともる
          const x = BX + i * SW, d = Math.abs(x - PX) / 900, on = phase === 'party' ? clamp((pt - d * .7) * 6, 0, 1) : lampK * (.6 + .4 * Math.sin(t * 6 + i)), y = AY + 20 + Math.sin(t * 1.5 + i * .75) * 2;
          if (on > .02) { g.globalAlpha = on; img(g, glowS, x - 48, y - 42, 96, 96); g.globalAlpha = 1; } g.fillStyle = '#8a5326'; g.fillRect(x - 4, y - 13, 8, 10); g.fillStyle = on > .4 ? '#fffbd8' : '#ffd98c'; el(g, x, y + 5, 9, 11); g.fillStyle = 'rgba(255,255,255,.8)'; el(g, x - 3, y + 1, 2.6, 3.4);
        }
        if (held) { // 持っているもの
          const f = held; g.globalAlpha = .4; const w = f.r * 1.9; img(g, shadow, f.x - w / 2, Math.max(f.gy - 10, Math.min(1000, f.y + f.r)), w, f.r * .42); g.globalAlpha = .55; img(g, glowS, f.x - f.r * 1.7, f.y - f.r * 1.7, f.r * 3.4, f.r * 3.4); g.globalAlpha = 1; drawFruit(g, f.k, f.x, f.y, f.rot, 1.06, f.sq);
        }
        for (const q of parts) {
          const a = clamp((q.d - q.t) / (q.d * .5), 0, 1); g.globalAlpha = a;
          if (q.k === 'dot') { g.fillStyle = ['#fff6d2', '#ffd98a', '#ffffff'][q.c]; el(g, q.x, q.y, 6 * q.s * (.5 + a * .5), 6 * q.s * (.5 + a * .5)); }
          else { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(q.s, q.s * (.55 + .45 * Math.abs(Math.cos(q.t * 4 + q.a)))); if (q.c === 2) leaf(g, -13, 0, 27, 11, 0, '#a5cf5f', '#6a9c3f'); else { g.fillStyle = q.c ? '#fffdf4' : '#ffe0c0'; g.beginPath(); for (let i = 0; i < 5; i++) { const b = i / 5 * TAU; g.moveTo(0, 0); g.ellipse(Math.cos(b) * 7.5, Math.sin(b) * 7.5, 7, 5, b, 0, TAU); } g.fill(); g.fillStyle = '#ffb63e'; el(g, 0, 0, 4.4, 4.4); } g.restore(); }
        }
        g.globalAlpha = 1;
        for (const q of rings) { g.strokeStyle = q.c ? `rgba(255,236,150,${(.75 * (1 - q.t)).toFixed(3)})` : `rgba(255,252,236,${(.8 * (1 - q.t)).toFixed(3)})`; g.lineWidth = q.c ? 9 * (1 - q.t) + 1 : 5; g.beginPath(); g.arc(q.x, q.y, (16 + 48 * Math.sqrt(q.t)) * q.s * (q.c ? 1.8 : 1), 0, TAU); g.stroke(); }
      }
      return {
        update, draw, down, move, up, hint,
        state() { return { t: +t.toFixed(1), phase, guest: cu ? cu.kind : '', side: cu ? cu.side : 0, tilt: +beam.th.toFixed(3), left: sideW(0), right: sideW(1), held: held ? held.k : '', table: fruits.filter(f => f.st === 'table').length, happy: wins, arm: cu ? +cu.arm.toFixed(2) : 0, x: fruits.map(f => Math.round(f.x)) }; },
      };
    },
    /* ---- 小窓 ---- */
    thumb(g, t) {
      const th = Math.sin(t * 1.5) * .26, X = 150, Y = 74, l = 82, rp = 62;
      g.fillStyle = lin(g, 0, 0, 0, 210, 0, '#ffe6b4', 1, '#f9c98a'); g.fillRect(0, 0, 300, 210);
      g.fillStyle = '#b87440'; g.fillRect(0, 178, 300, 32); g.fillStyle = '#dea25f'; g.fillRect(0, 176, 300, 5);
      g.fillStyle = '#9a5526'; g.fillRect(X - 6, 60, 12, 122); rr(g, X - 34, 172, 68, 13, 6); g.fill();
      for (const d of [-1, 1]) {
        const hx = X + d * l * Math.cos(th), hy = Y + d * l * Math.sin(th), y = hy + rp;
        g.strokeStyle = '#a8713c'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(hx - 38, y - 8); g.lineTo(hx, hy); g.lineTo(hx + 38, y - 8); g.stroke();
        if (d < 0) { // ねこ
          g.fillStyle = '#8f9db0'; g.beginPath(); g.moveTo(hx - 27, y - 34); g.lineTo(hx - 22, y - 62); g.lineTo(hx - 4, y - 46); g.lineTo(hx + 4, y - 46); g.lineTo(hx + 22, y - 62); g.lineTo(hx + 27, y - 34); g.fill();
          g.fillStyle = rad(g, hx - 10, y - 40, 3, hx, y - 28, 34, 0, '#d5dde6', 1, '#8e9cb0'); el(g, hx, y - 27, 29, 26);
          g.fillStyle = '#3d2a22'; el(g, hx - 11, y - 29, 3.6, 4.6); el(g, hx + 11, y - 29, 3.6, 4.6); g.fillStyle = '#ee8079'; el(g, hx, y - 21, 3.6, 2.6);
        } else { // りんご
          g.save(); g.translate(hx, y - 29); g.rotate(Math.sin(t * 1.5 + .8) * .2); applePath(g, 28); g.fillStyle = rad(g, -9, -11, 2, 0, 0, 32, 0, '#ff9a7e', .4, '#ec3a2e', 1, '#b3161d'); g.fill(); g.strokeStyle = '#7a4a26'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -20); g.lineTo(3, -33); g.stroke(); g.fillStyle = '#74b045'; el(g, 12, -31, 10, 5, -.4); g.restore();
        }
        g.fillStyle = '#d58d48'; g.beginPath(); g.moveTo(hx - 44, y - 10); g.quadraticCurveTo(hx, y + 26, hx + 44, y - 10); g.fill(); g.strokeStyle = '#ffd798'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx - 42, y - 10); g.lineTo(hx + 42, y - 10); g.stroke(); g.lineCap = 'butt';
      }
      g.save(); g.translate(X, Y); g.rotate(th); g.fillStyle = '#a55d2b'; rr(g, -l - 8, -6, l * 2 + 16, 12, 6); g.fill(); g.restore(); g.fillStyle = '#f0bd4e'; el(g, X, Y, 11, 11);
      for (const i of [0, 1]) { g.fillStyle = i ? '#fff3dc' : '#f08a2c'; g.beginPath(); for (let q = i; q < 8; q += 2) { g.moveTo(q * 37.5, 0); g.lineTo(q * 37.5 + 37.5, 0); g.lineTo(q * 37.5 + 37.5, 20); g.arc(q * 37.5 + 18.75, 20, 18.75, 0, Math.PI); g.closePath(); } g.fill(); }
    },
  });
})();
