// room-10 くもりガラスの窓: こすると曇りが取れ、しずくが垂れ、また曇る
(() => {
  const TAU = Math.PI * 2;
  // ガラスの位置（舞台座標）と、くもりの格子
  const GX = 170, GY = 72, GW = 1026, GH = 726, C = 3, NX = 342, NY = 242, NC = NX * NY;
  const BRUSH = 57;
  const NOTE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const hash = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const vnoise = x => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i) * (1 - u) + hash(i + 1) * u; };
  const vnoise2 = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h), q = (a, b) => hash(a * 1.31 + b * 57.7);
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v;
  };
  const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  const shade = (c, k) => { const a = hex(c), m = k > 0 ? 255 : 0, u = Math.abs(k); return `rgb(${a.map(v => Math.round(v + (m - v) * u)).join(',')})`; };
  const mixc = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`; };
  const smo = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  const oval = (g, x, y, a, b, r) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, a), Math.max(0.01, b), r || 0, 0, TAU); g.fill(); };
  const rrect = (g, x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const lg = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (s.length - 1), c)); return q; };
  const rg = (g, x, y, r, ...s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (s.length - 1), c)); return q; };

  /* ---------- 動物たち ---------- */
  const KIND = {
    bear: { c: '#b87848', l: '#f0d2aa', e: 'round' }, rabbit: { c: '#f8f0ea', l: '#ffffff', e: 'long', i: '#f7b4bf' },
    fox: { c: '#ee8637', l: '#fff3e2', e: 'point', i: '#7c4630' }, cat: { c: '#8d9bb4', l: '#eef1f7', e: 'point', i: '#f3b7c0' },
    panda: { c: '#fbf8f2', l: '#ffffff', e: 'round', d: '#4a4a58' }, pig: { c: '#f7aeb4', l: '#ffd0d0', e: 'flop', i: '#ee8f9b' },
    pen: { c: '#435a86', l: '#ffffff', e: '' }, deer: { c: '#c58a52', l: '#f6e0bd', e: 'deer', i: '#f0c3a0' },
    koala: { c: '#a9b3c4', l: '#e4e9f1', e: 'big', i: '#f0c6cf' }, chick: { c: '#ffdc6b', l: '#fff0b0', e: '' },
  };
  // 頭の中心が x,y。r は頭の半径。o: coat 服 / wave 手の振り -1..1 / up 手の上がり 0..1 / both 両手 / tilt / blink
  function critter(g, kind, x, y, r, o) {
    const K = KIND[kind], coat = o.coat || '#e2574c';
    g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(r / 10, r / 10);
    if (coat !== 'none') {
      g.fillStyle = coat; g.beginPath(); g.moveTo(-6, 6); g.bezierCurveTo(-11, 11, -11, 20, -10, 27); g.lineTo(10, 27); g.bezierCurveTo(11, 20, 11, 11, 6, 6); g.fill();
    }
    for (const d of o.both ? [-1, 1] : [1]) {
      const a = d * (2.35 - (o.up === undefined ? 1 : o.up) * 1.85 + (o.wave || 0) * 0.32 * d);
      g.save(); g.translate(d * 7.6, 12.5); g.rotate(a); g.fillStyle = coat === 'none' ? K.c : shade(coat.length === 7 ? coat : '#e2574c', -0.1);
      oval(g, 0, -5.4, 2.7, 6.4); g.fillStyle = K.d || K.c; oval(g, 0, -12, 3.1, 3.2); g.restore();
    }
    g.fillStyle = K.d || K.c;
    if (K.e === 'round') for (const d of [-1, 1]) { oval(g, d * 7.2, -7.4, 3.7, 3.7); if (!K.d) { g.fillStyle = K.l; oval(g, d * 7.2, -7, 1.9, 1.9); g.fillStyle = K.c; } }
    if (K.e === 'big') for (const d of [-1, 1]) { g.fillStyle = K.c; oval(g, d * 10, -4.6, 5.2, 5.2); g.fillStyle = K.i; oval(g, d * 10, -4.2, 3, 3); }
    if (K.e === 'long') for (const d of [-1, 1]) { g.fillStyle = K.c; oval(g, d * 4.2, -15, 2.9, 8.6, d * 0.16 + (o.wave || 0) * 0.08); g.fillStyle = K.i; oval(g, d * 4.3, -14.6, 1.4, 6.2, d * 0.16 + (o.wave || 0) * 0.08); }
    if (K.e === 'point' || K.e === 'flop') for (const d of [-1, 1]) {
      g.fillStyle = K.c; g.beginPath(); g.moveTo(d * 1.8, -8.6); g.quadraticCurveTo(d * 7, -17, d * (K.e === 'flop' ? 10 : 8.8), K.e === 'flop' ? -10.5 : -15); g.quadraticCurveTo(d * 10.5, -9, d * 9.2, -3.6); g.fill();
      g.fillStyle = K.i; g.beginPath(); g.moveTo(d * 4.4, -8.8); g.quadraticCurveTo(d * 7, -13.4, d * 8, -12.4); g.quadraticCurveTo(d * 8.8, -8, d * 8.2, -5.6); g.fill();
    }
    if (K.e === 'deer') for (const d of [-1, 1]) {
      g.strokeStyle = '#8d5b36'; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(d * 3.5, -9); g.quadraticCurveTo(d * 4, -14, d * 7, -16.5); g.moveTo(d * 4.3, -12.6); g.lineTo(d * 2.4, -16.4); g.stroke();
      g.fillStyle = K.c; oval(g, d * 10.6, -5.6, 4.2, 2.1, -d * 0.4);
    }
    const hd = g.createRadialGradient(-3.6, -4.4, 1, 0, 0, 12.6); hd.addColorStop(0, shade(K.c, 0.32)); hd.addColorStop(0.5, K.c); hd.addColorStop(1, shade(K.c, -0.16));
    g.fillStyle = hd; oval(g, 0, 0, 10.6, 9.7);
    if (kind === 'pen') { g.fillStyle = K.l; oval(g, -3.4, 1.6, 4.8, 5.9); oval(g, 3.4, 1.6, 4.8, 5.9); }
    else if (kind === 'fox') { g.fillStyle = K.l; oval(g, -5, 4, 4.6, 4.2, -0.4); oval(g, 5, 4, 4.6, 4.2, 0.4); }
    else if (kind !== 'chick') { g.fillStyle = K.l; oval(g, 0, 3.7, 4.7, 3.6); }
    if (kind === 'panda') { g.fillStyle = K.d; oval(g, -4.4, -0.6, 2.7, 3.2, 0.5); oval(g, 4.4, -0.6, 2.7, 3.2, -0.5); }
    g.fillStyle = 'rgba(246,120,110,.38)'; oval(g, -7, 3.2, 1.9, 1.3); oval(g, 7, 3.2, 1.9, 1.3);
    const ey = kind === 'panda' ? '#ffffff' : '#3e2c2a';
    if (o.blink || o.happy) { g.strokeStyle = ey; g.lineWidth = 1.05; g.lineCap = 'round'; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(d * 4.2 - 1.6, 0); g.quadraticCurveTo(d * 4.2, o.happy ? -2.4 : 0.5, d * 4.2 + 1.6, 0); } g.stroke(); }
    else { g.fillStyle = ey; oval(g, -4.2, -0.5, 1.25, 1.65); oval(g, 4.2, -0.5, 1.25, 1.65); }
    if (kind === 'chick' || kind === 'pen') { g.fillStyle = '#f0913b'; g.beginPath(); g.moveTo(-2.2, 1.9); g.quadraticCurveTo(0, 0.6, 2.2, 1.9); g.quadraticCurveTo(0, 5, -2.2, 1.9); g.fill(); }
    else if (kind === 'pig') { g.fillStyle = K.i; oval(g, 0, 2.6, 3.1, 2.3); g.fillStyle = '#b85a68'; oval(g, -1, 2.6, 0.55, 0.85); oval(g, 1, 2.6, 0.55, 0.85); }
    else {
      g.fillStyle = '#4a3230'; oval(g, 0, kind === 'koala' ? 1.8 : 2.2, kind === 'koala' ? 1.9 : 1.5, kind === 'koala' ? 2.4 : 1.1);
      if (o.happy) { g.fillStyle = '#d9605c'; g.beginPath(); g.moveTo(-2, 4.2); g.quadraticCurveTo(0, 7.6, 2, 4.2); g.fill(); }
    }
    g.restore();
  }

  /* ---------- 外の町（動かない絵） ---------- */
  // 家: x 中央, y 足もと。win は [dx, dy, w, h]（dy は足もとから上）。0番が大きな窓で、住人が顔を出す
  const HOUSES = [
    { x: 112, y: 494, w: 150, h: 92, r: 78, wall: '#d9614a', roof: '#8d4038', chim: 42, who: 'bear', coat: '#5a9a6a', win: [[-34, 62, 52, 46], [36, 56, 34, 36], [0, 122, 26, 26]] },
    { x: 284, y: 490, w: 126, h: 84, r: 88, wall: '#efb547', roof: '#9a5a36', chim: -30, who: 'rabbit', coat: '#e07a8e', win: [[24, 58, 50, 44], [-34, 54, 28, 34], [0, 120, 26, 28]] },
    { x: 424, y: 492, w: 88, h: 158, r: 104, wall: '#5fae9f', roof: '#3d6f7d', chim: 0, who: 'cat', coat: '#e8b34a', win: [[0, 118, 46, 46], [0, 186, 24, 30], [-20, 56, 24, 32]] },
    { x: 612, y: 494, w: 162, h: 88, r: 72, wall: '#e07f9e', roof: '#8a4a70', chim: 48, who: 'fox', coat: '#4f86c6', win: [[34, 60, 54, 46], [-44, 56, 34, 36], [0, 118, 26, 24]] },
    { x: 778, y: 490, w: 122, h: 116, r: 84, wall: '#6d9fd8', roof: '#44608f', chim: -28, who: 'pig', coat: '#f0c04c', win: [[-22, 96, 48, 44], [32, 90, 28, 34], [32, 42, 26, 30]] },
    { x: 936, y: 495, w: 150, h: 90, r: 80, wall: '#ee8d52', roof: '#93503c', chim: 40, who: 'panda', coat: '#d9584c', win: [[-32, 60, 52, 46], [38, 56, 32, 36], [0, 120, 26, 26]] },
  ];
  const LAMPS = [[200, 520], [356, 518], [698, 520], [858, 518]];
  const pine = (g, x, y, h, c) => {
    const w = h * 0.36;
    g.fillStyle = '#7d5a48'; g.fillRect(x - h * 0.035, y - h * 0.12, h * 0.07, h * 0.13);
    for (let i = 0; i < 3; i++) {
      const b = y - h * (0.08 + i * 0.25), t = b - h * (0.46 - i * 0.04), q = w * (1 - i * 0.24);
      g.fillStyle = lg(g, x - q, 0, x + q, 0, shade(c, 0.16), c, shade(c, -0.24));
      g.beginPath(); g.moveTo(x, t); g.quadraticCurveTo(x + q * 0.42, b - h * 0.14, x + q, b); g.quadraticCurveTo(x, b + h * 0.07, x - q, b); g.quadraticCurveTo(x - q * 0.42, b - h * 0.14, x, t); g.fill();
      g.fillStyle = 'rgba(255,255,255,.93)'; g.beginPath(); g.moveTo(x, t); g.quadraticCurveTo(x + q * 0.36, b - h * 0.17, x + q * 0.7, b - h * 0.055); g.quadraticCurveTo(x + q * 0.42, b - h * 0.075, x + q * 0.24, b - h * 0.02);
      g.quadraticCurveTo(x, b - h * 0.115, x - q * 0.3, b - h * 0.015); g.quadraticCurveTo(x - q * 0.5, b - h * 0.075, x - q * 0.86, b - h * 0.03); g.quadraticCurveTo(x - q * 0.4, b - h * 0.16, x, t); g.fill();
    }
  };
  function paintBack(g) {
    const ridge = (pts, top, bot, cap) => {
      g.fillStyle = lg(g, 0, 170, 0, 400, top, bot); g.beginPath(); g.moveTo(-10, 480); for (const p of pts) g.lineTo(p[0], p[1]); g.lineTo(GW + 10, 480); g.fill();
      for (let i = 1; i < pts.length - 1; i++) {
        const [x, y] = pts[i]; if (!(y < pts[i - 1][1] && y < pts[i + 1][1])) continue;
        const [rx, ry] = pts[i + 1], [lx, ly] = pts[i - 1];
        g.fillStyle = 'rgba(92,120,186,.36)'; g.beginPath(); g.moveTo(x, y); g.lineTo(rx, ry); g.lineTo(lerp(x, rx, 0.5), ry + 50); g.lineTo(x + 6, y + (ry - y) * 0.75); g.lineTo(x - 9, y + (ry - y) * 0.42); g.fill();
        if (cap) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(x, y); g.lineTo(lerp(x, lx, 0.52), lerp(y, ly, 0.52)); g.lineTo(lerp(x, lx, 0.3), lerp(y, ly, 0.62)); g.lineTo(x - 14, y + (ly - y) * 0.42); g.lineTo(x - 2, y + (ly - y) * 0.6); g.lineTo(x - 9, y + 20); g.fill(); }
      }
    };
    const lerp = (a, b, t) => a + (b - a) * t;
    ridge([[-10, 300], [84, 214], [170, 284], [318, 178], [450, 290], [548, 226], [640, 292], [776, 182], [902, 288], [985, 222], [1040, 268]], '#c3d6ef', '#e2ebf8', true);
    ridge([[-10, 318], [60, 286], [190, 330], [260, 292], [400, 330], [500, 296], [660, 334], [860, 296], [930, 326], [1040, 292]], '#a9c1e4', '#d5e2f4', false);
    for (let i = 0; i < 46; i++) { const x = i * 23 + hash(i) * 14 - 8, y = 352 + Math.sin(i * 0.7) * 6; pine(g, x, y, 34 + hash(i + 90) * 26, '#5f93a0'); }
    // 石の橋（遠くの汽車が渡る）
    const st = lg(g, 0, 328, 0, 460, '#c8b7bf', '#a596ab'); g.fillStyle = st; g.beginPath(); g.rect(-5, 334, GW + 10, 130);
    for (let i = -1; i < 14; i++) { const x = 38 + i * 80; g.moveTo(x - 29, 470); g.lineTo(x - 29, 386); g.arc(x, 386, 29, Math.PI, 0); g.lineTo(x + 29, 470); g.closePath(); }
    g.fill('evenodd');
    g.strokeStyle = 'rgba(90,70,110,.3)'; g.lineWidth = 4; for (let i = -1; i < 14; i++) { g.beginPath(); g.arc(38 + i * 80 + 2, 387, 31, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); }
    g.fillStyle = '#8b7d95'; g.fillRect(-5, 330, GW + 10, 6); g.fillStyle = '#ffffff'; g.fillRect(-5, 336, GW + 10, 5);
    for (let i = 0; i < 60; i++) { oval(g, i * 18 + 4, 341, 8 + hash(i) * 5, 2 + hash(i + 7) * 2); }
    g.fillStyle = lg(g, 0, 400, 0, 470, '#eef4fc', '#dfe9f7'); g.beginPath(); g.moveTo(-10, 480); g.lineTo(-10, 428); for (let x = 0; x <= GW + 20; x += 30) g.lineTo(x, 424 + Math.sin(x * 0.013) * 9); g.lineTo(GW + 20, 480); g.fill();
  }
  function paintHouse(g, h) {
    const L = h.x - h.w / 2, R = h.x + h.w / 2, T = h.y - h.h, top = T - h.r;
    g.fillStyle = 'rgba(86,112,190,.26)'; g.beginPath(); g.moveTo(L + 6, h.y - 2); g.lineTo(R + 46, h.y + 15); g.lineTo(R + 34, h.y + 26); g.lineTo(L + 14, h.y + 9); g.fill();
    if (h.chim) { const cx = h.x + h.chim, cy = top + Math.abs(h.chim) / (h.w / 2) * h.r - 34; g.fillStyle = lg(g, cx - 11, 0, cx + 11, 0, '#c9836a', '#96543f'); g.fillRect(cx - 10, cy, 20, 50); g.fillStyle = '#fff'; rrect(g, cx - 14, cy - 8, 28, 11, 5.5); g.fill(); }
    g.fillStyle = lg(g, L, 0, R, 0, shade(h.wall, 0.24), h.wall, shade(h.wall, -0.2)); g.beginPath(); g.moveTo(L, h.y); g.lineTo(L, T); g.lineTo(h.x, top); g.lineTo(R, T); g.lineTo(R, h.y); g.fill();
    g.strokeStyle = 'rgba(70,30,40,.10)'; g.lineWidth = 2; for (let y = T + 12; y < h.y; y += 13) { g.beginPath(); g.moveTo(L, y); g.lineTo(R, y); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.55)'; for (const x of [L + 1, R - 6]) g.fillRect(x, T, 5, h.h);
    g.fillStyle = lg(g, 0, T - h.r * 0.5, 0, T + 26, 'rgba(60,24,50,.30)', 'rgba(60,24,50,0)'); g.beginPath(); g.moveTo(L, T + 26); g.lineTo(L, T); g.lineTo(h.x, top); g.lineTo(R, T); g.lineTo(R, T + 26); g.fill();
    // とびら
    const dx = h.win.length && Math.abs(h.win[0][0]) < 5 ? h.x + 18 : h.x + (h.win[0][0] < 0 ? 2 : -10);
    g.fillStyle = shade(h.roof, 0.05); rrect(g, dx - 12, h.y - 42, 24, 44, 11); g.fill(); g.fillStyle = 'rgba(255,255,255,.2)'; rrect(g, dx - 8, h.y - 37, 7, 30, 3.5); g.fill(); g.fillStyle = '#ffd36b'; oval(g, dx + 6, h.y - 20, 2, 2);
    // やねと雪
    g.lineJoin = 'round'; g.lineCap = 'round';
    const roof = (dy, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(L - 12, T + 9 + dy); g.lineTo(h.x, top + dy); g.lineTo(R + 12, T + 9 + dy); g.stroke(); };
    roof(2, 17, h.roof); roof(-10, 23, '#d3e1f5'); roof(-13, 20, '#ffffff');
    g.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { const u = (i + 0.5) / 7, d = Math.abs(u - 0.5) * 2; oval(g, L - 10 + u * (h.w + 20), top - 3 + d * (h.r + 9) + 3, 9 + hash(i + h.x) * 6, 7 + hash(i * 3 + h.x) * 5); }
    for (const w of h.win) {
      const wx = h.x + w[0] - w[2] / 2, wy = h.y - w[1] - w[3] / 2;
      g.fillStyle = '#fff7ea'; rrect(g, wx - 5, wy - 5, w[2] + 10, w[3] + 10, 6); g.fill(); g.fillStyle = lg(g, 0, wy, 0, wy + w[3], '#4e6296', '#6f86b8'); rrect(g, wx, wy, w[2], w[3], 3); g.fill();
      g.strokeStyle = '#fff7ea'; g.lineWidth = 3; g.beginPath(); g.moveTo(wx + w[2] / 2, wy); g.lineTo(wx + w[2] / 2, wy + w[3]); g.moveTo(wx, wy + w[3] / 2); g.lineTo(wx + w[2], wy + w[3] / 2); g.stroke();
      g.fillStyle = '#fff'; rrect(g, wx - 8, wy + w[3] + 1, w[2] + 16, 8, 4); g.fill();
    }
  }
  function paintTown(g) {
    // 家の後ろの木 → 雪の地面 → 家 → 道 → 線路
    for (const [x, y, h] of [[22, 480, 130], [198, 478, 118], [352, 478, 104], [494, 480, 120], [532, 478, 92], [704, 480, 132], [856, 480, 126], [1012, 482, 138]]) pine(g, x, y, h, '#3f8a84');
    g.fillStyle = lg(g, 0, 462, 0, GH, '#ffffff', '#eaf2fc', '#cfdff4'); g.beginPath(); g.moveTo(-10, GH + 5); g.lineTo(-10, 474); for (let x = 0; x <= GW + 20; x += 20) g.lineTo(x, 472 + Math.sin(x * 0.017 + 1) * 6); g.lineTo(GW + 20, GH + 5); g.fill();
    for (const h of HOUSES) paintHouse(g, h);
    g.fillStyle = lg(g, 0, 512, 0, 560, '#dfe8f6', '#c8d7ee'); g.beginPath(); g.moveTo(-10, 520); for (let x = 0; x <= GW + 20; x += 20) g.lineTo(x, 516 + Math.sin(x * 0.012) * 4); for (let x = GW + 20; x >= -10; x -= 20) g.lineTo(x, 556 + Math.sin(x * 0.011 + 1) * 5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 70; i++) oval(g, hash(i) * GW, 516 + hash(i + 300) * 40, 5 + hash(i + 40) * 12, 1.4 + hash(i + 60) * 2);
    g.fillStyle = 'rgba(112,140,206,.16)'; for (let i = 0; i < 16; i++) oval(g, hash(i + 11) * GW, 575 + hash(i + 21) * 50, 50 + hash(i + 31) * 70, 5 + hash(i) * 7);
    g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 14; i++) oval(g, hash(i + 71) * GW, 568 + hash(i + 81) * 50, 40 + hash(i + 91) * 60, 4 + hash(i) * 5);
    for (const [x, y] of LAMPS) {
      g.fillStyle = 'rgba(86,112,190,.25)'; oval(g, x + 14, y + 3, 20, 4);
      g.fillStyle = lg(g, x - 4, 0, x + 4, 0, '#7f8db0', '#4d5a80'); g.fillRect(x - 3, y - 92, 6, 94); rrect(g, x - 8, y - 8, 16, 10, 4); g.fill();
      rrect(g, x - 12, y - 122, 24, 31, 6); g.fillStyle = '#5b688f'; g.fill(); g.fillStyle = '#ffe9b0'; rrect(g, x - 8, y - 117, 16, 22, 4); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y - 121, 17, 9, 0, Math.PI, 0); g.fill(); oval(g, x, y - 121, 17, 3);
    }
    // 線路
    g.fillStyle = 'rgba(112,130,190,.28)'; g.fillRect(-5, 650, GW + 10, 24);
    g.fillStyle = '#8a6a5c'; for (let x = 6; x < GW + 20; x += 34) { rrect(g, x, 657, 20, 9, 3); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.9)'; for (let x = 10; x < GW + 20; x += 34) oval(g, x + hash(x) * 8, 658, 8, 2.6);
    g.fillStyle = '#6d7694'; g.fillRect(-5, 653, GW + 10, 5); g.fillStyle = '#cfd8ee'; g.fillRect(-5, 652, GW + 10, 2);
  }
  function paintFront(g) {
    g.fillStyle = lg(g, 0, 664, 0, GH, '#ffffff', '#dbe7f8', '#bfd2ee'); g.beginPath(); g.moveTo(-10, GH + 5); g.lineTo(-10, 676);
    for (let x = 0; x <= GW + 20; x += 18) g.lineTo(x, 683 + Math.sin(x * 0.0082 + 1.2) * 9 + Math.sin(x * 0.031) * 3); g.lineTo(GW + 20, GH + 5); g.fill();
    for (let i = 0; i < 9; i++) {
      const x = 392 + i * 30, y = 712 - Math.sin(i * 0.5) * 4; if (i > 7) continue;
      g.fillStyle = lg(g, x - 6, 0, x + 6, 0, '#c99a72', '#8c6048'); rrect(g, x - 5.5, y - 34, 11, 48, 4); g.fill(); g.fillStyle = '#fff'; oval(g, x, y - 34, 8, 5);
      if (i < 7) { g.fillStyle = '#b07f5c'; g.fillRect(x + 4, y - 20, 24, 6); g.fillStyle = '#fff'; rrect(g, x + 4, y - 24, 24, 5, 2.5); g.fill(); }
    }
    for (const [x, y, s] of [[36, 706, 1], [992, 700, 1.1], [742, 716, 0.7]]) {
      g.save(); g.translate(x, y); g.scale(s, s); for (const [bx, by, br] of [[-30, 2, 24], [30, 2, 24], [0, -4, 32], [-16, -14, 22], [18, -13, 22]]) { g.fillStyle = rg(g, bx - br * 0.35, by - br * 0.45, br * 1.5, '#6cc49a', '#3f9f7e', '#2b7768'); oval(g, bx, by, br, br * 0.9); }
      g.fillStyle = 'rgba(20,80,70,.28)'; for (let i = 0; i < 16; i++) oval(g, -44 + hash(i + x) * 88, -20 + hash(i * 5 + x) * 34, 6, 3, hash(i) * 3);
      for (let i = 0; i < 8; i++) { const bx = -38 + i * 11, by = -8 + hash(i * 3 + x) * 20; g.fillStyle = '#f0463c'; oval(g, bx, by, 5.4, 5.4); g.fillStyle = 'rgba(255,255,255,.8)'; oval(g, bx - 1.7, by - 1.9, 1.5, 1.5); }
      g.fillStyle = '#fff'; oval(g, -6, -28, 26, 8); oval(g, 14, -22, 16, 6); g.restore();
    }
  }

  /* ---------- 部屋の中（動かない絵） ---------- */
  function paintRoom(g) {
    const B = { x: -240, y: -60, w: 1846, h: 1144 };
    const wood = (x, y, w, h, a, b, c, vert) => { g.fillStyle = vert ? lg(g, x, 0, x + w, 0, a, b, c) : lg(g, 0, y, 0, y + h, a, b, c); g.fillRect(x, y, w, h); };
    const grain = (x, y, w, h, n, vert, seed) => {
      g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      for (let i = 0; i < n; i++) { const u = hash(seed + i), a = hash(seed + i + 50) * 6; g.strokeStyle = i % 3 ? 'rgba(120,62,26,.16)' : 'rgba(255,232,190,.22)'; g.lineWidth = 1 + hash(seed + i * 2) * 2; g.beginPath(); const L = vert ? h : w; for (let s = 0; s <= L + 40; s += 40) { const o = u * (vert ? w : h) + Math.sin(s * 0.007 + a) * 4; vert ? g.lineTo(x + o, y + s) : g.lineTo(x + s, y + o); } g.stroke(); }
      g.restore();
    };
    g.fillStyle = '#e6b088'; g.fillRect(B.x, B.y, B.w, B.h);
    for (let x = B.x; x < B.x + B.w; x += 64) { g.fillStyle = 'rgba(255,238,210,.22)'; g.fillRect(x, B.y, 32, B.h); }
    g.fillStyle = 'rgba(196,96,70,.26)'; for (let j = 0; j < 20; j++) for (let i = 0; i < 30; i++) { const x = B.x + i * 64 + 16 + (j % 2) * 32, y = B.y + j * 58 + 20; for (let k = 0; k < 4; k++) oval(g, x + Math.cos(k * TAU / 4) * 5, y + Math.sin(k * TAU / 4) * 5, 3.4, 3.4); }
    // 腰板
    wood(B.x, 900, B.w, 190, '#c98f61', '#b87b50', '#95593a'); for (let x = B.x + 20; x < B.x + B.w; x += 92) { g.fillStyle = 'rgba(80,36,18,.28)'; g.fillRect(x, 940, 4, 150); g.fillStyle = 'rgba(255,226,180,.24)'; g.fillRect(x + 4, 940, 3, 150); }
    grain(B.x, 940, B.w, 150, 30, false, 700);
    g.fillStyle = rg(g, -80, -40, 1500, 'rgba(255,232,178,.75)', 'rgba(255,214,150,.28)', 'rgba(120,48,44,.20)', 'rgba(84,30,44,.42)'); g.fillRect(B.x, B.y, B.w, B.h);
    // 窓枠
    const fx = GX - 48, fy = GY - 46, fw = GW + 96, fh = GH + 84;
    for (let i = 5; i > 0; i--) { g.fillStyle = 'rgba(80,32,24,.07)'; rrect(g, fx - i * 3 + 9, fy - i * 3 + 12, fw + i * 6, fh + i * 6, 24); g.fill(); }
    g.fillStyle = lg(g, fx, fy, fx + fw, fy + fh, '#f0c08a', '#d99a5f', '#b87444'); rrect(g, fx, fy, fw, fh, 18); g.fill();
    grain(fx, fy, fw, 46, 12, false, 1); grain(fx, GY + GH, fw, 40, 10, false, 20); grain(fx, fy + 40, 48, fh - 70, 11, true, 40); grain(GX + GW, fy + 40, 48, fh - 70, 11, true, 60);
    g.lineWidth = 3; g.strokeStyle = 'rgba(255,240,210,.55)'; rrect(g, fx + 3, fy + 3, fw - 6, fh - 6, 16); g.stroke();
    // ガラスの穴のふち（左と上は影、右と下は光）
    const e = 12; g.fillStyle = '#8f5733'; g.beginPath(); g.moveTo(GX - e, GY - e); g.lineTo(GX + GW + e, GY - e); g.lineTo(GX + GW, GY); g.lineTo(GX, GY); g.fill(); g.fillStyle = '#a4683f'; g.beginPath(); g.moveTo(GX - e, GY - e); g.lineTo(GX, GY); g.lineTo(GX, GY + GH); g.lineTo(GX - e, GY + GH + e); g.fill();
    g.fillStyle = '#ffd9a3'; g.beginPath(); g.moveTo(GX - e, GY + GH + e); g.lineTo(GX, GY + GH); g.lineTo(GX + GW, GY + GH); g.lineTo(GX + GW + e, GY + GH + e); g.fill(); g.fillStyle = '#f3c389'; g.beginPath(); g.moveTo(GX + GW + e, GY - e); g.lineTo(GX + GW, GY); g.lineTo(GX + GW, GY + GH); g.lineTo(GX + GW + e, GY + GH + e); g.fill();
    g.clearRect(GX, GY, GW, GH);
    // ガラスの内側: ふちの影と、部屋の灯りのうつりこみ
    g.save(); g.beginPath(); g.rect(GX, GY, GW, GH); g.clip();
    g.fillStyle = lg(g, 0, GY, 0, GY + 34, 'rgba(50,36,70,.34)', 'rgba(50,36,70,0)'); g.fillRect(GX, GY, GW, 34); g.fillStyle = lg(g, GX, 0, GX + 28, 0, 'rgba(50,36,70,.28)', 'rgba(50,36,70,0)'); g.fillRect(GX, GY, 28, GH);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (const [x, w] of [[150, 90], [262, 26], [700, 120], [846, 34]]) { g.beginPath(); g.moveTo(GX + x + 260, GY); g.lineTo(GX + x + 260 + w, GY); g.lineTo(GX + x + w - 160, GY + GH); g.lineTo(GX + x - 160, GY + GH); g.fill(); }
    // 桟（十字）
    const vx = GX + GW / 2 - 9, hy = GY + 214;
    g.fillStyle = 'rgba(40,30,66,.20)'; g.fillRect(vx + 6, GY, 21, GH); g.fillRect(GX, hy + 6, GW, 21);
    wood(GX, hy, GW, 18, '#f2c793', '#d1925a', '#a5683c'); wood(vx, GY, 18, GH, '#f2c793', '#d6985f', '#a5683c', true); grain(vx, GY, 18, GH, 5, true, 80); grain(GX, hy, GW, 18, 5, false, 90);
    g.fillStyle = '#dfa468'; rrect(g, vx - 7, hy - 7, 32, 32, 8); g.fill(); g.fillStyle = 'rgba(255,240,205,.6)'; rrect(g, vx - 4, hy - 4, 14, 12, 5); g.fill();
    g.restore();
    // 窓台
    g.fillStyle = 'rgba(60,24,20,.30)'; g.beginPath(); g.moveTo(40, 950); g.lineTo(1326, 950); g.lineTo(1290, 1000); g.lineTo(84, 1000); g.fill();
    g.fillStyle = lg(g, 0, 836, 0, 930, '#c98a55', '#e6ae75', '#f6cf9b'); g.beginPath(); g.moveTo(84, 836); g.lineTo(1282, 836); g.lineTo(1322, 930); g.lineTo(44, 930); g.fill(); grain(60, 836, 1250, 94, 20, false, 130);
    g.fillStyle = lg(g, 0, 836, 0, 862, 'rgba(84,38,22,.38)', 'rgba(84,38,22,0)'); g.fillRect(74, 836, 1220, 26);
    g.fillStyle = lg(g, 0, 928, 0, 960, '#dba069', '#a5673c'); rrect(g, 38, 926, 1290, 32, 9); g.fill(); g.fillStyle = 'rgba(255,240,206,.7)'; rrect(g, 46, 927, 1274, 4, 2); g.fill(); grain(40, 932, 1286, 24, 8, false, 160);
    // 窓からの青い光が台に落ちる
    g.save(); g.beginPath(); g.moveTo(84, 836); g.lineTo(1282, 836); g.lineTo(1322, 930); g.lineTo(44, 930); g.clip(); g.fillStyle = lg(g, 0, 836, 0, 930, 'rgba(206,222,255,.26)', 'rgba(206,222,255,.05)'); for (const [a, b] of [[176, 672], [696, 1190]]) { g.beginPath(); g.moveTo(a, 836); g.lineTo(b, 836); g.lineTo(b + 26, 930); g.lineTo(a + 26, 930); g.fill(); } g.restore();
    // 置いた物の影
    for (const [x, y, a, b] of [[282, 912, 92, 13], [452, 910, 78, 10], [1130, 918, 158, 14]]) { g.fillStyle = 'rgba(92,40,24,.13)'; for (let i = 0; i < 4; i++) oval(g, x + 8, y, a * (1 - i * 0.14), b * (1 - i * 0.14)); }
  }
  function paintCurtain(g) { // 幅410, 高さ1144。右端が窓側
    const edge = y => { const t = y / 1144; return t < 0.58 ? 398 - 86 * Math.pow(t / 0.58, 2.2) : 312 + 46 * Math.sin(Math.min(1, (t - 0.58) / 0.42) * Math.PI / 2); };
    const N = 9;
    g.save(); g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= 1144; y += 26) g.lineTo(edge(y) - 6, y); g.lineTo(0, 1144); g.clip();
    for (let y = 0; y < 1144; y += 6) {
      const e = edge(y + 3), hd = 0.4 * Math.exp(-Math.pow((y - 655) / 130, 2)); // 結び目に近いほど、ひだが深い
      g.fillStyle = lg(g, 0, 0, e, 0, ...Array.from({ length: N * 4 + 1 }, (_, i) => [i / (N * 4), [shade('#bf5342', -hd * 0.5), shade('#ea9072', -hd * 0.2), shade('#d96d54', -hd * 0.5), shade('#aa463c', -hd)][i % 4]])); g.fillRect(0, y, e, 6.6);
    }
    g.strokeStyle = 'rgba(255,240,214,.17)'; g.lineWidth = 9; for (let y = 60; y < 1144; y += 78) { g.beginPath(); for (let u = 0; u <= 1.0005; u += 1 / (N * 10)) g.lineTo(u * edge(y), y - Math.cos(u * N * TAU + 0.6) * 5); g.stroke(); }
    g.restore();
    g.strokeStyle = '#fff0d6'; g.lineWidth = 10; g.beginPath(); for (let y = 0; y <= 1144; y += 26) g.lineTo(edge(y) - 7, y); g.stroke();
    g.strokeStyle = 'rgba(180,110,80,.35)'; g.lineWidth = 2; g.beginPath(); for (let y = 0; y <= 1144; y += 26) g.lineTo(edge(y) - 11, y); g.stroke();
    g.fillStyle = 'rgba(80,20,30,.28)'; g.beginPath(); g.moveTo(0, 646); g.quadraticCurveTo(200, 690, 322, 652); g.lineTo(320, 700); g.quadraticCurveTo(200, 732, 0, 690); g.fill();
    const tie = () => { g.beginPath(); g.moveTo(0, 634); g.quadraticCurveTo(200, 672, 316, 638); g.quadraticCurveTo(330, 658, 318, 680); g.quadraticCurveTo(200, 716, 0, 676); g.closePath(); };
    g.fillStyle = lg(g, 0, 636, 0, 700, '#8fc0ec', '#5b93cc', '#3c6ba4'); tie(); g.fill(); g.save(); tie(); g.clip(); g.strokeStyle = 'rgba(255,246,222,.85)'; g.lineWidth = 5; for (const o of [9, 33]) { g.beginPath(); g.moveTo(0, 634 + o); g.quadraticCurveTo(200, 673 + o, 326, 636 + o); g.stroke(); } g.restore();
    g.fillStyle = '#fff4da'; for (let i = 0; i < 9; i++) oval(g, 300 + Math.cos(i * TAU / 9) * 11, 690 + Math.sin(i * TAU / 9) * 11, 8, 8); g.fillStyle = rg(g, 295, 684, 22, '#fffdf2', '#fbe6bd', '#e3bd8a'); oval(g, 300, 690, 15, 15);
  }
  function paintMug(g) { // 180×170, 底の中央 (100,150)
    g.strokeStyle = lg(g, 0, 60, 0, 130, '#fff8ec', '#d9c7b8'); g.lineWidth = 14; g.beginPath(); g.ellipse(44, 94, 22, 26, 0, 0, TAU); g.stroke();
    g.fillStyle = lg(g, 46, 0, 154, 0, '#fffdf6', '#fff3e2', '#e2cbb8', '#c5a996'); g.beginPath(); g.moveTo(46, 40); g.lineTo(52, 132); g.quadraticCurveTo(56, 152, 100, 152); g.quadraticCurveTo(144, 152, 148, 132); g.lineTo(154, 40); g.fill();
    g.save(); g.beginPath(); g.moveTo(46, 40); g.lineTo(52, 132); g.quadraticCurveTo(56, 152, 100, 152); g.quadraticCurveTo(144, 152, 148, 132); g.lineTo(154, 40); g.clip();
    g.strokeStyle = '#6fa8df'; g.lineWidth = 16; g.beginPath(); g.moveTo(40, 72); g.quadraticCurveTo(100, 90, 160, 72); g.stroke(); g.strokeStyle = '#e2664f'; g.lineWidth = 7; g.beginPath(); g.moveTo(40, 92); g.quadraticCurveTo(100, 110, 160, 92); g.stroke();
    g.fillStyle = '#ffd36b'; for (let i = 0; i < 4; i++) { const x = 62 + i * 26, y = 122 + Math.sin(i / 3 * Math.PI) * 5; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4.4 : 9; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); }
    g.fillStyle = lg(g, 46, 0, 154, 0, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)', 'rgba(110,50,60,.24)'); g.fillRect(40, 36, 120, 120); g.restore();
    g.fillStyle = '#fffaf0'; oval(g, 100, 40, 54, 15); g.fillStyle = '#6d3f2b'; oval(g, 100, 42, 47, 11); g.fillStyle = '#8c573b'; oval(g, 92, 40, 30, 6);
    for (const [x, y] of [[84, 40], [106, 44], [122, 38]]) { g.fillStyle = '#e9d7cc'; rrect(g, x - 9, y - 6, 19, 13, 5); g.fill(); g.fillStyle = '#fffaf4'; rrect(g, x - 9, y - 8, 18, 11, 5); g.fill(); }
  }
  function paintBlanket(g) { // 330×90, 底 (165,82)
    const lay = (y, h, x, w, c1, c2) => {
      g.save(); rrect(g, x, y, w, h, h * 0.48); g.clip(); g.fillStyle = lg(g, 0, y, 0, y + h, shade(c1, 0.2), c1, shade(c1, -0.22)); g.fillRect(x, y, w, h);
      g.globalAlpha = 0.5; g.fillStyle = c2; for (let i = 0; i < 9; i++) g.fillRect(x + 12 + i * 38, y, 15, h); g.fillRect(x, y + h * 0.42, w, h * 0.2); g.globalAlpha = 1;
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, y + 3, w, 4); g.restore();
    };
    lay(50, 34, 12, 306, '#4f86c0', '#f6e7c8'); lay(24, 32, 20, 288, '#e9ddc6', '#e2664f'); lay(0, 30, 28, 276, '#5b93cc', '#fff0cf');
    g.strokeStyle = '#fff0cf'; g.lineWidth = 3.4; g.lineCap = 'round'; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(26, 5 + i * 4); g.quadraticCurveTo(14, 8 + i * 5, 12 + (i % 2) * 4, 20 + i * 4.4); g.stroke(); }
  }
  function paintMikan(g) { // 180×110, 底 (90,100)
    for (const [x, y, r] of [[52, 72, 28], [122, 73, 27], [88, 64, 31]]) {
      const q = g.createRadialGradient(x - r * 0.36, y - r * 0.42, 2, x, y, r * 1.1); q.addColorStop(0, '#ffd98a'); q.addColorStop(0.4, '#fba83c'); q.addColorStop(1, '#d9701f'); g.fillStyle = q; oval(g, x, y, r, r * 0.88);
      g.fillStyle = '#5c9a4c'; oval(g, x + 1, y - r * 0.8, 6, 3); oval(g, x + 6, y - r * 0.86, 5, 2.4, -0.5);
    }
    g.fillStyle = lg(g, 10, 0, 170, 0, '#e0a566', '#c17f45', '#8f5831'); g.beginPath(); g.moveTo(10, 70); g.quadraticCurveTo(90, 88, 170, 70); g.quadraticCurveTo(160, 104, 132, 104); g.lineTo(48, 104); g.quadraticCurveTo(20, 104, 10, 70); g.fill();
    g.strokeStyle = 'rgba(255,234,190,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, 71); g.quadraticCurveTo(90, 89, 168, 71); g.stroke();
    g.strokeStyle = 'rgba(100,54,24,.28)'; g.lineWidth = 2; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(24 + i * 16, 78); g.lineTo(44 + i * 12, 103); g.stroke(); }
  }

  /* ---------- 時間帯: 0 夕 / 1 夜 / 2 朝 ---------- */
  const TIME = [
    { sky: [[0, '#4a5cab'], [0.34, '#8f86cf'], [0.62, '#f0a3ad'], [1, '#ffd79a']], tint: ['#d6c4ee', '#dcd6f8'], warm: 'rgba(255,160,120,.22)', mul: '#fff4f4', milk: [243, 241, 250], flake: 0.95 },
    { sky: [[0, '#101f58'], [0.5, '#2b4a9c'], [1, '#6a8fd2']], tint: ['#8297de', '#a9bdf0'], warm: 'rgba(150,200,255,.10)', mul: '#e2e8fd', milk: [214, 226, 248], flake: 0.9 },
    { sky: [[0, '#62ade9'], [0.5, '#a6d8f6'], [1, '#fff0cf']], tint: ['#f2f6ff', '#f4f8ff'], warm: 'rgba(255,226,160,.22)', mul: '#ffffff', milk: [248, 251, 254], flake: 1 },
  ];
  const CARS = ['#f2b632', '#3fa57a', '#4a8fdc', '#ec6f8f', '#8e6fd0'];
  const RIDERS = [['rabbit', '#ee6f5c', 'bear', '#4f97d0'], ['fox', '#f6d15a', 'koala', '#e8798f'], ['panda', '#ee7a3c', 'pig', '#5aa86f'], ['deer', '#4f8fd6', 'chick', '#d9584c'], ['cat', '#f2b632', 'rabbit', '#7a68c8']];
  const BULB = ['#ff8d7a', '#ffe07a', '#8df0b2', '#8cd0ff', '#ffa9dc'];
  const TRAIN_LEN = 236 + 5 * 206, RAIL = 653;

  TOYBOX.room({
    id: '10', slug: 'mado', accent: '#7fb2e5',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, sfx } = api;
      /* ---- 焼いた絵 ---- */
      const room = api.layer(BLEED.w, BLEED.h, g => { g.translate(-BLEED.x, -BLEED.y); paintRoom(g); });
      const curtain = api.layer(410, BLEED.h, paintCurtain);
      const mug = api.layer(180, 170, paintMug), blanket = api.layer(330, 90, paintBlanket), mikan = api.layer(180, 110, paintMikan);
      // 昼の絵を1度だけ描き、時間帯の光をかけて3枚にする
      const bake3 = (y0, y1, paint) => {
        const w = GW, h = y1 - y0, base = api.layer(w, h, g => { g.translate(0, -y0); paint(g); });
        const out = TIME.map(T => api.layer(w, h, g => {
          g.drawImage(base, 0, 0, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = lg(g, 0, 0, 0, h, T.tint[0], T.tint[1]); g.fillRect(0, 0, w, h);
          g.globalCompositeOperation = 'source-over'; g.fillStyle = lg(g, 0, 0, w, h * 0.6, T.warm, 'rgba(255,255,255,0)'); g.fillRect(0, 0, w, h);
          g.globalCompositeOperation = 'destination-in'; g.drawImage(base, 0, 0, w, h);
        }));
        base.width = base.height = 1; return out;
      };
      const BY = 160, TY = 210, FY = 640;
      const backL = bake3(BY, 480, paintBack), townL = bake3(TY, GH, paintTown), frontL = bake3(FY, GH, paintFront);
      const spr = (r, ...s) => api.layer(128, 128, g => { g.fillStyle = rg(g, 64, 64, 64, ...s); g.fillRect(0, 0, 128, 128); }, 1);
      const glow = spr(64, 'rgba(255,206,120,.85)', [0.25, 'rgba(255,180,90,.42)'], [0.6, 'rgba(255,150,80,.12)'], [1, 'rgba(255,140,80,0)']);
      const bokeh = spr(64, 'rgba(255,214,132,.95)', [0.34, 'rgba(255,204,124,.62)'], [0.7, 'rgba(255,190,120,.2)'], [1, 'rgba(255,186,120,0)']);
      const cool = spr(64, 'rgba(255,255,255,.95)', [0.3, 'rgba(220,236,255,.45)'], [1, 'rgba(200,225,255,0)']);
      const puff = spr(64, 'rgba(255,255,255,.62)', [0.45, 'rgba(255,255,255,.34)'], [1, 'rgba(255,255,255,0)']);
      const flake = api.layer(24, 24, g => { g.fillStyle = rg(g, 12, 12, 12, 'rgba(255,255,255,1)', [0.45, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']); g.fillRect(0, 0, 24, 24); }, 1);
      const litW = api.layer(64, 64, g => {
        g.fillStyle = lg(g, 0, 0, 0, 64, '#ffcf6e', '#fff0b4', '#ffd27a'); rrect(g, 0, 0, 64, 64, 4); g.fill();
      }, 1);
      const dropS = api.layer(96, 96, g => {
        g.save(); g.beginPath(); g.arc(48, 48, 46, 0, TAU); g.clip();
        const q = g.createRadialGradient(48, 60, 14, 48, 48, 48); q.addColorStop(0, 'rgba(255,255,255,.10)'); q.addColorStop(0.55, 'rgba(120,160,220,.10)'); q.addColorStop(0.86, 'rgba(38,62,120,.42)'); q.addColorStop(1, 'rgba(26,44,96,.66)'); g.fillStyle = q; g.fillRect(0, 0, 96, 96);
        g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(50, 74, 30, 14, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(50, 66, 34, 18, 0, 0, TAU); g.fill(); g.restore();
        g.fillStyle = '#ffffff'; oval(g, 33, 28, 11, 7, -0.6); oval(g, 48, 20, 3.4, 2.6);
      }, 1);
      const cloud = api.layer(240, 90, g => { for (const [x, y, r] of [[60, 58, 30], [100, 44, 38], [146, 50, 34], [184, 62, 24]]) { g.fillStyle = rg(g, x, y, r * 1.25, 'rgba(255,255,255,.95)', [0.6, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']); g.fillRect(x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5); } }, 1);
      const strip = [['150,60,230', '30,235,110'], ['90,70,220', '30,190,150'], ['220,60,170', '120,220,70']].map(([a, b]) => api.layer(32, 256, g => { g.fillStyle = lg(g, 0, 0, 0, 256, [0, `rgba(${a},0)`], [0.35, `rgba(${a},.30)`], [0.72, `rgba(${b},.62)`], [0.9, `rgba(${b},.95)`], [0.96, `rgba(${b},.35)`], [1, `rgba(${b},0)`]); g.fillRect(0, 0, 32, 256); g.globalCompositeOperation = 'destination-in'; g.fillStyle = lg(g, 0, 0, 32, 0, 'rgba(0,0,0,0)', 'rgba(0,0,0,1)', 'rgba(0,0,0,0)'); g.fillRect(0, 0, 32, 256); }, 1));
      // くもりの細かい水の粒
      const texture = api.layer(GW, GH, g => {
        let n = 0; const r = () => hash(++n * 0.731);
        for (let i = 0; i < 5200; i++) { const x = r() * GW, y = r() * GH, s = 0.7 + r() * 1.5; g.fillStyle = `rgba(255,255,255,${0.16 + r() * 0.26})`; g.fillRect(x, y, s * 1.6, s * 1.6); g.fillStyle = 'rgba(86,116,176,.13)'; g.fillRect(x, y + s * 1.4, s * 1.8, s * 0.8); }
        for (let i = 0; i < 620; i++) { const x = r() * GW, y = r() * GH, s = 1.8 + r() * 2.6; g.fillStyle = 'rgba(80,112,176,.22)'; oval(g, x, y, s, s * 1.08); g.fillStyle = 'rgba(255,255,255,.5)'; oval(g, x + s * 0.1, y + s * 0.42, s * 0.66, s * 0.44); g.fillStyle = 'rgba(255,255,255,.85)'; oval(g, x - s * 0.34, y - s * 0.38, s * 0.26, s * 0.22); }
      }, 1);

      /* ---- 計算用キャンバス ---- */
      const sceneC = api.layer(GW, GH), sk = sceneC.width / GW, q = sceneC.getContext('2d');
      const b1 = api.canvas(256, 182), g1 = b1.getContext('2d'), b2 = api.canvas(64, 46), g2 = b2.getContext('2d'), b3 = api.canvas(128, 91), g3 = b3.getContext('2d');
      const fogC = api.canvas(GW, GH), fq = fogC.getContext('2d'), maskC = api.canvas(NX, NY), mq = maskC.getContext('2d'), img = mq.createImageData(NX, NY), px = img.data;
      const skyG = TIME.map(T => lg(q, 0, 0, 0, 380, ...T.sky));

      /* ---- くもりの場 ---- */
      const fog = new Float32Array(NC), grain = new Float32Array(NC), thick = new Float32Array(NC), streak = new Float32Array(256);
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const k = j * NX + i, ed = Math.min(i, NX - 1 - i, (NY - 1 - j) * 0.8, j) / 40, big = vnoise2(i * 0.028, j * 0.028) * 0.65 + vnoise2(i * 0.09 + 40, j * 0.09) * 0.35;
        grain[k] = (0.45 + big * 0.9 + (hash(k * 0.37) - 0.5) * 0.5) * (1 + 0.8 * Math.max(0, 1 - ed));
        thick[k] = 0.94 + 0.06 * Math.min(1, 0.35 + big + Math.max(0, 1 - ed) * 0.5); fog[k] = 1;
      }
      for (let i = 0; i < 256; i++) streak[i] = clamp(vnoise(i / 16) * 0.7 + vnoise((i % 128) / 6.4 + 90) * 0.4 - 0.05, 0, 1);
      const rowSum = [0, 0, 0, 0]; let clear = 0;

      /* ---- 状態 ---- */
      let t = 0, steps = 0, phase = 'play', pt = 0, effort = 0, shows = 0, since = 9, sparked = false;
      let cur = 0, to = 0, mix = 0, night = 0, aur = 0, train = null, joy = 0, hop = 0, hopV = 0, breathT = -1;
      const drops = [], splash = [], breaths = [], puffs = [], rings = [], glints = [], pool = new Float32Array(58);
      const finger = { on: false, x: 0, y: 0, wet: 0, side: 0, dx: 1, dy: 0, sx: 0, sy: 0, run: 0, bead: 60, speed: 0, press: 0, rub: 0, R: 46, sp: 0 };
      const house = HOUSES.map(() => ({ seen: false, lit: 0, pop: 0 })), snowman = { seen: false, pop: 0 }, moon = { seen: false, open: 0 };
      const walker = { x: 716, dir: -1, wait: 0, stop: 0, step: 0, seen: false, hop: 0 }, sled = { t: -5.5, seen: false, hop: 0 }, tram = { t: -1.2, seen: false };
      const bump = { mug: 0, mikan: 0, rug: 0 }, sway = [{ y: 0, a: 0, t: 9 }, { y: 0, a: 0, t: 9 }];
      const flakes = []; for (let i = 0; i < 74; i++) flakes.push({ x: api.rand() * GW, y: api.rand() * GH, z: 0.35 + api.rand() * 0.9, a: api.rand() * TAU });
      let nextDrop = 1.1, nextSmoke = 0, steamT = 0, lastPlink = -1, noteI = 0, poke = { x: 0, a: 0 };
      const KX = 1138, KY = 846;
      const rubS = sfx.hold({ type: 'noise', f: 900, vol: 0, kind: 'bandpass', q: 1.4 });

      const fogAt = (x, y) => { const i = clamp(Math.floor(x / C), 0, NX - 1), j = clamp(Math.floor(y / C), 0, NY - 1); return clamp(fog[j * NX + i], 0, 1); };
      const fogMean = (x, y, r) => { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += fogAt(x + i * r, y + j * r); return s / 9; };

      /* ---- こする ---- */
      // 線分 a→b を太さ R でふく。取れた曇りの量（面積）を返す。floor はどこまできれいになるか
      function wipe(ax, ay, bx, by, R, ox, oy, floor) {
        const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy; let rem = 0;
        const x0 = Math.max(0, Math.floor((Math.min(ax, bx) - R) / C)), x1 = Math.min(NX - 1, Math.ceil((Math.max(ax, bx) + R) / C)), y0 = Math.max(0, Math.floor((Math.min(ay, by) - R) / C)), y1 = Math.min(NY - 1, Math.ceil((Math.max(ay, by) + R) / C));
        for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
          const X = (i + 0.5) * C - ax, Y = (j + 0.5) * C - ay, u = L2 > 0 ? clamp((X * dx + Y * dy) / L2, 0, 1) : 0, ex = X - dx * u, ey = Y - dy * u, d2 = ex * ex + ey * ey; if (d2 > R * R) continue;
          const d = Math.sqrt(d2), o = X * oy - Y * ox, s = streak[(Math.floor(o * 0.9 + 1024)) & 255];
          let a = (R * (0.9 + 0.1 * s) - d) / (R * 0.3); if (a <= 0) continue; a = a >= 1 ? 1 : a * a * (3 - 2 * a);
          const k = j * NX + i, v = fog[k], g = 1 - a * (1 - floor) + (s > 0.74 ? a * (s - 0.74) * 0.8 : 0);
          if (g < v) { rem += Math.max(0, v) - Math.max(0, g); fog[k] = g; }
        }
        return rem * C * C;
      }
      function addDrop(x, y, vol, o) {
        if (vol < 6) return null; x = clamp(x, 6, GW - 6); if (y > GH - 6) y = GH - 6; if (y < 6) y = 6;
        const r = Math.cbrt(vol);
        for (const d of drops) if (d.on && Math.hypot(d.x - x, d.y - y) < (d.r + r) * 0.9) { d.vol = Math.min(9000, d.vol + vol); d.wob = 1; return d; }
        if (drops.length >= 120) return null;
        const d = { on: true, x, y, vol, r, v: 0, slide: false, wait: 0.12 + api.rand() * 0.5, hold: 8 + api.rand() * 2.6, wob: 1, ph: api.rand() * 100, born: 0, trail: 30, grow: 0, look: 0, ...(o || {}) };
        drops.push(d); return d;
      }
      // 指が押していた水のふちを、そこに置く
      function shed(x, y, dx, dy) {
        const v = finger.wet; finger.wet = 0; if (v < 90) return;
        const n = v > 2600 ? 3 : v > 1100 ? 2 : 1;
        for (let i = 0; i < n; i++) { const a = (n === 1 ? 0 : (i / (n - 1) - 0.5) * 1.5) + (api.rand() - 0.5) * 0.3, c = Math.cos(a), s = Math.sin(a); addDrop(x + (dx * c - dy * s) * finger.R * 0.96, y + (dx * s + dy * c) * finger.R * 0.96 + 5, v / n * 0.9); }
      }
      function kyu(up) {
        const i = clamp(Math.floor(clear * 8) + (noteI++ % 2) * 2, 0, 9), f = NOTE[i] * (up ? 1 : 1);
        sfx.tone({ f: f * 0.94, to: f, dur: 0.11, type: 'triangle', vol: 0.085, attack: 0.012 });
      }
      function rub(ax, ay, bx, by) {
        const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy); if (L < 0.5) return;
        const f = finger, w = Math.min(1, L / 26); f.dx = lerp(f.dx, dx / L, w); f.dy = lerp(f.dy, dy / L, w); const m = Math.hypot(f.dx, f.dy) || 1; f.dx /= m; f.dy /= m;
        if (f.run === 0) { f.sx = dx / L; f.sy = dy / L; }
        if (f.sx * dx / L + f.sy * dy / L < -0.15 && f.run > 50) { shed(ax, ay, f.sx, f.sy); f.run = 0.01; f.sx = dx / L; f.sy = dy / L; kyu(); }
        else { f.sx = lerp(f.sx, dx / L, w * 0.5); f.sy = lerp(f.sy, dy / L, w * 0.5); }
        f.run += L; f.rub = Math.min(400, f.rub + L);
        const rem = wipe(ax, ay, bx, by, f.R, f.dx, f.dy, -0.16);
        effort += rem / (GW * GH); f.wet = Math.min(5200, f.wet + rem * 0.085); f.side += rem * 0.072;
        // 通り道のしずくは指がさらっていく
        for (const d of drops) if (d.on && d.born > 0.12) { const u = clamp(((d.x - ax) * dx + (d.y - ay) * dy) / (L * L), 0, 1); if (Math.hypot(d.x - ax - dx * u, d.y - ay - dy * u) < f.R * 0.84) { d.on = false; f.wet = Math.min(5200, f.wet + d.vol * 0.7); } }
        // ふいた下のふちに水の玉がならぶ
        f.bead -= L;
        if (f.bead <= 0) {
          f.bead = 44 + api.rand() * 46; let nx = -f.dy, ny = f.dx; if (ny < 0 || (Math.abs(ny) < 0.25 && api.rand() < 0.5)) { nx = -nx; ny = -ny; }
          const u = api.rand(); if (f.side > 60) { addDrop(ax + dx * u + nx * f.R * 0.95, ay + dy * u + ny * f.R * 0.95, Math.min(f.side, 1300)); f.side = 0; }
        }
      }

      /* ---- 外にいるみんなの反応 ---- */
      const chime = (i, v) => { sfx.tone({ f: NOTE[5 + i % 5], dur: 0.5, type: 'sine', vol: v || 0.12 }); sfx.tone({ f: NOTE[5 + i % 5] * 2, dur: 0.3, type: 'sine', vol: (v || 0.12) * 0.35, delay: 0.03 }); };
      function hello(x, y) { // きれいなガラスごしに、近くのだれかをつつく
        let hit = false;
        HOUSES.forEach((h, i) => { if (Math.abs(x - h.x) < h.w * 0.55 && y > h.y - h.h - h.r && y < h.y + 6) { house[i].pop = 1; hit = true; chime(i); } });
        if (Math.abs(x - 352) < 60 && Math.abs(y - 590) < 70) { snowman.pop = 1; hit = true; chime(2); }
        if (Math.abs(x - walker.x) < 100 && Math.abs(y - 520) < 80) { walker.stop = 1.8; walker.hop = 1; hit = true; chime(4); }
        return hit;
      }

      function startShow() {
        phase = 'show'; pt = 0; sparked = false; to = 1; mix = cur === 1 ? 1 : 0; since = 0; train = { t: 0, x: GW + 140, roll: 0, puff: 0, who: -1, hop: 0 }; shows++;
        if (finger.wet > 90) shed(finger.x, finger.y, finger.dx, finger.dy);
        for (let i = 0; i < 16; i++) { const x = (i + 0.2 + api.rand() * 0.6) * GW / 16, y = 20 + api.rand() * 330; if (fogAt(x, y) > 0.3) addDrop(x, y, 1500 + api.rand() * 1700, { wait: api.rand() * 0.4 }); }
        [0, 2, 4, 5, 7].forEach((n, i) => sfx.tone({ f: NOTE[n], dur: 1.1, type: 'sine', vol: 0.1, delay: i * 0.13, attack: 0.03 }));
        sfx.noise({ f: 500, to: 2400, dur: 1.2, kind: 'bandpass', vol: 0.05, attack: 0.4 });
      }
      // 汽車の先頭の位置
      const trainX = s => { if (s < 0.25) return GW + 140; const u = clamp((s - 0.25) / 2.75, 0, 1), a = GW + 140 + (78 - GW - 140) * (1 - Math.pow(1 - u, 2.3)); if (s < 3) return a; const v = Math.min(s, 6.4) - 3, w = Math.max(0, s - 6.4); return 78 - v * 30 - w * 30 - 124 * w * w; };

      /* ---- くもりの1コマ（4行おきに進める） ---- */
      function stepFog(dt) {
        const all = breaths.length > 0 || (phase === 'show' && pt < 5); // 速く変わる時は全部の行を毎コマ
        if (all) for (let i = 0; i < 4; i++) fogRows(i, dt); else fogRows(steps & 3, dt * 4);
        clear = 1 - (rowSum[0] + rowSum[1] + rowSum[2] + rowSum[3]) / NC;
      }
      function fogRows(ph, d4) {
        const base = (finger.on ? 0.012 : 0.062) * (phase === 'show' ? 0 : 1), D = (finger.on ? 0.1 : 0.5) * d4, melt = phase === 'show' && pt > 0.1 && pt < 5; let sum = 0;
        for (let j = ph; j < NY; j += 4) {
          const up = j > 0 ? -NX : 0, dn = j < NY - 1 ? NX : 0, Y = (j + 0.5) * C;
          for (let i = 0, k = j * NX; i < NX; i++, k++) {
            let v = fog[k];
            if (melt) { if (v > -0.16) { v -= d4 * (0.45 + 1.1 * grain[k]) * (0.5 + pt); if (v < -0.16) v = -0.16; } }
            else if (v < 1) {
              const n = (fog[i > 0 ? k - 1 : k] + fog[i < NX - 1 ? k + 1 : k] + fog[k + up] + fog[k + dn]) * 0.25;
              v += d4 * base * grain[k] * (0.3 + (n > 0 ? n : 0)) * (1.05 - v) + D * (n - v) * (v < 0.92 ? 0.5 : 0.1);
              for (let b = 0; b < breaths.length; b++) { const B = breaths[b], X = (i + 0.5) * C - B.x, Z = (Y - B.y) * B.sq, dd = B.r - Math.sqrt(X * X + Z * Z); if (dd > 0) v += d4 * B.rate * (dd > 70 ? 1 : dd / 70) * (0.5 + 0.5 * grain[k]) * (1.05 - v); }
              if (v > 1) v = 1;
            }
            fog[k] = v; if (v > 0) sum += v;
          }
        }
        rowSum[ph] = sum;
      }

      function stepDrops(dt) {
        for (const d of drops) {
          if (!d.on) continue; d.born += dt; d.wob *= 0.9;
          if (d.grow > 0) { const a = Math.min(d.grow, dt * (180 + d.vol * 0.55)); d.grow -= a; d.vol += a; }
          const tr = Math.cbrt(d.vol); d.r = lerp(d.r, tr, 0.25);
          if (!d.slide) {
            d.vol -= dt * (0.9 + d.vol * (phase === 'show' && pt > 1.2 ? 0.9 : 0.016)); if (d.vol < 9) { d.on = false; continue; }
            if (tr > d.hold) { d.wait -= dt; if (d.wait <= 0) { d.slide = true; d.v = 4; d.wob = 0.7; } }
            continue;
          }
          // 垂れる: 重いほど速く、つっかえながら
          const gr = vnoise(d.ph + d.y * 0.021), want = clamp((d.r - 5) * 21, 0, 330) * (gr < 0.27 ? 0.1 : 0.35 + gr * 0.95);
          d.v = lerp(d.v, want, want > d.v ? 0.05 : 0.13);
          const oy = d.y, ox = d.x, dy = d.v * dt; d.y += dy; d.x = clamp(d.x + (vnoise(d.ph * 3 + d.y * 0.03) - 0.5) * dy * 0.7, 6, GW - 6);
          const got = wipe(ox, oy - d.r * 0.3, d.x, d.y, Math.max(4.5, d.r * 0.92), 0, 1, -0.04); d.vol += got * 0.34 - dy * (0.9 + d.vol * 0.0021);
          d.trail -= dy; if (d.trail <= 0) { d.trail = 20 + api.rand() * 46; if (drops.length < 108 && d.vol > 320) { const v = 16 + api.rand() * 50; drops.push({ on: true, x: ox + (api.rand() - 0.5) * 4, y: oy - d.r * 1.5, vol: v, r: Math.cbrt(v) * 0.6, v: 0, slide: false, wait: 1, hold: 9, wob: 0.6, ph: api.rand() * 100, born: 0, trail: 30, grow: 0 }); d.vol -= v; } }
          for (const e of drops) if (e !== d && e.on && Math.abs(e.x - d.x) < d.r + e.r && e.y > d.y - 2 && Math.hypot(e.x - d.x, e.y - d.y) < (d.r + e.r) * 0.95) { d.vol = Math.min(9000, d.vol + e.vol); d.x = lerp(d.x, e.x, clamp(e.vol / d.vol, 0, 0.5)); e.on = false; d.wob = 1; d.v *= 1.15; }
          if (d.vol < 130) { d.slide = false; d.hold = 8 + api.rand() * 2; d.v = 0; }
          if (d.y > GH - d.r * 0.5) {
            d.on = false; const i = clamp(Math.round(d.x / 18), 0, 57); pool[i] = Math.min(17, pool[i] + d.vol / 260);
            for (let n = 0; n < 4 && splash.length < 60; n++) splash.push({ x: d.x, y: GH - 4, vx: (api.rand() - 0.5) * 130, vy: -60 - api.rand() * 110, t: 0, r: 2 + api.rand() * 2.4, land: false });
            if (t - lastPlink > 0.11) { lastPlink = t; const f = NOTE[clamp(10 - Math.floor(d.r / 2.4), 4, 10)]; sfx.tone({ f, to: f * 1.02, dur: 0.16, type: 'sine', vol: since < 4 ? 0.075 : 0.03 }); }
          }
        }
        for (let i = drops.length - 1; i >= 0; i--) if (!drops[i].on) drops.splice(i, 1);
        for (let i = splash.length - 1; i >= 0; i--) {
          const s = splash[i]; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += (s.land ? 260 : 620) * dt;
          if (s.land && s.t > s.life) { addDrop(s.x, s.y, s.r * s.r * s.r); splash.splice(i, 1); } else if (!s.land && (s.t > 0.6 || (s.vy > 0 && s.y > GH - 2))) splash.splice(i, 1);
        }
        for (let i = 0; i < 58; i++) { const a = pool[i], b = pool[Math.max(0, i - 1)], c = pool[Math.min(57, i + 1)]; pool[i] = Math.max(0, a + ((b + c) / 2 - a) * 0.05 - dt * (0.05 + a * 0.02)); }
      }

      function look(o, x, y, r, on) { // 見えたら一度だけ on
        const m = fogMean(x, y, r); if (!o.seen && m < 0.36) { o.seen = true; on(); } else if (o.seen && m > 0.72) o.seen = false;
      }
      function stepOutside(dt) {
        const lively = since < 2.5;
        HOUSES.forEach((h, i) => {
          const s = house[i]; if ((steps + i) % 8 === 0) look(s, h.x + h.win[0][0], h.y - h.win[0][1], 17, () => { s.pop = 1; if (lively && phase === 'play') chime(i); });
          s.lit = lerp(s.lit, s.seen || phase === 'show' ? 1 : 0, 0.07); s.pop = Math.max(0, s.pop - dt * 0.55);
        });
        if (steps % 8 === 6) look(snowman, 352, 590, 20, () => { snowman.pop = 1; if (lively && phase === 'play') chime(3); }); snowman.pop = Math.max(0, snowman.pop - dt * 0.6);
        if (steps % 8 === 7) look(moon, cur === 0 ? 150 : 800, cur === 0 ? 236 : 108, 18, () => {}); moon.open = lerp(moon.open, moon.seen ? 1 : 0, 0.08);
        // 犬の散歩
        const w = walker; w.hop = Math.max(0, w.hop - dt * 0.8); w.stop = Math.max(0, w.stop - dt); if (phase === 'show' && pt > 1.4 && pt < 7) w.stop = Math.max(w.stop, 0.2);
        if (w.wait > 0) { w.wait -= dt; if (w.wait <= 0) w.dir = -w.dir; } else if (w.stop <= 0) { w.x += w.dir * 48 * dt; w.step += dt * 7; if (w.x < -150 || w.x > GW + 150) { w.wait = 2.5; w.x = clamp(w.x, -150, GW + 150); } }
        if (steps % 8 === 5) look(w, w.x, 520, 18, () => { if (lively && w.x > 20 && w.x < GW - 20) { w.stop = 1.7; w.hop = 1; sfx.tone({ f: 587, to: 784, dur: 0.09, type: 'triangle', vol: 0.08 }); sfx.tone({ f: 587, to: 880, dur: 0.1, type: 'triangle', vol: 0.08, delay: 0.15 }); } });
        // そり
        sled.t += dt; if (sled.t > 3.4) { sled.t = -7 - api.rand() * 5; sled.seen = false; }
        if (sled.t > 0 && steps % 4 === 0) { const x = sledX(); if (!sled.seen && x > 60 && x < GW - 60 && fogMean(x, 596, 18) < 0.4) { sled.seen = true; if (lively) sfx.tone({ f: 523, to: 1046, dur: 0.35, type: 'sine', vol: 0.07 }); } }
        // 遠くの汽車
        tram.t += dt; if (tram.t > 13) { tram.t = -9; tram.seen = false; }
        const tx = GW + 60 - tram.t * 105; if (tram.t > 0 && !tram.seen && tx > 40 && tx < GW - 100 && steps % 4 === 1 && fogMean(tx + 60, 318, 16) < 0.36) { tram.seen = true; if (lively && phase === 'play') { sfx.tone({ f: 784, dur: 0.22, type: 'triangle', vol: 0.05 }); sfx.tone({ f: 784, dur: 0.4, type: 'triangle', vol: 0.05, delay: 0.3 }); } }
        nextSmoke -= dt; if (nextSmoke <= 0 && puffs.length < 70) {
          nextSmoke = 0.34; const i = Math.floor(api.rand() * 6), h = HOUSES[i]; if (h.chim) puffs.push({ k: 0, x: h.x + h.chim, y: h.y - h.h - h.r + Math.abs(h.chim) / (h.w / 2) * h.r - 44, vx: 7, vy: -17, r: 6, t: 0, d: 3.6 });
          if (tram.t > 0 && tram.t < 11) puffs.push({ k: 0, x: tx + 12, y: 300, vx: 16, vy: -14, r: 5, t: 0, d: 2.2 });
        }
        for (const f of flakes) { f.y += (26 + f.z * 40) * dt; f.x += (Math.sin(t * 0.7 + f.a) * 13 - 9) * f.z * dt; if (f.y > GH + 8) { f.y = -8; f.x = api.rand() * GW; } if (f.x < -8) f.x += GW + 16; }
      }
      const sledX = () => -110 + sled.t * 370, sledY = x => 610 + Math.sin(x * 0.0075 + 0.4) * 9, sledJ = x => { const u = (x - 560) / 190; return u > 0 && u < 1 ? Math.sin(u * Math.PI) * 54 : 0; };

      function stepShow(dt) {
        if (train) {
          const T = train, ox = T.x; T.t += dt; T.x = trainX(T.t); T.hop = Math.max(0, T.hop - dt * 1.5); T.roll += (ox - T.x) / 20; T.puff -= Math.abs(ox - T.x) + dt * 40;
          if (T.puff < 0 && T.x > -40 && T.x < GW + 80 && puffs.length < 90) { T.puff = 52; puffs.push({ k: 0, x: T.x + 50, y: 486, vx: 34, vy: -46, r: 13, t: 0, d: 2.6 }); if (T.t < 8) sfx.noise({ f: 700, to: 350, dur: 0.12, kind: 'bandpass', vol: 0.035 }); }
          if (T.x < -TRAIN_LEN - 60) train = null;
        }
        if (phase === 'show') {
          pt += dt; aur = lerp(aur, pt > 0.7 ? 1 : 0, 0.03); mix = Math.min(1, mix + dt / 1.5);
          if (pt > 1.1 && pt - dt <= 1.1) { sfx.tone({ f: 659, dur: 0.3, type: 'triangle', vol: 0.08, attack: 0.03 }); sfx.tone({ f: 784, dur: 0.3, type: 'triangle', vol: 0.06, attack: 0.03 }); sfx.tone({ f: 659, dur: 0.7, type: 'triangle', vol: 0.08, attack: 0.03, delay: 0.42 }); sfx.tone({ f: 784, dur: 0.7, type: 'triangle', vol: 0.06, attack: 0.03, delay: 0.42 }); }
          if (!sparked && pt > 2.7) { sparked = true; api.spark(GX + GW / 2, GY + 190); [5, 7, 8, 10, 9, 8, 7, 5, 6, 7, 9, 10].forEach((n, i) => sfx.tone({ f: NOTE[n], dur: 0.8, type: 'sine', vol: 0.075, delay: 0.1 + i * 0.28, attack: 0.02 })); [0, 3, 1, 3].forEach((n, i) => sfx.tone({ f: NOTE[n], dur: 1.2, type: 'triangle', vol: 0.05, delay: 0.1 + i * 0.84, attack: 0.06 })); }
          joy = lerp(joy, pt > 0.9 ? 1 : 0.4, 0.12); if (pt > 1.2 && hop <= 0 && Math.floor(pt * 1.7) !== Math.floor((pt - dt) * 1.7)) hopV = 210;
          if (pt > 8.1) { phase = 'breath'; pt = 0; effort = 0; cur = 1; to = 1; mix = 0; }
        } else if (phase === 'breath') {
          pt += dt; aur = lerp(aur, 0, 0.02); joy = lerp(joy, 0, 0.08);
          if (pt > 0.45 && pt - dt <= 0.45) { breaths.push({ x: KX - GX - 84, y: KY - GY - 104, r: 10, vr: 760, rate: 2.2, sq: 1, life: 2.6 }); sfx.noise({ f: 700, to: 300, dur: 1.2, kind: 'lowpass', vol: 0.09, attack: 0.25 }); }
          if (pt > 0.45 && pt < 1.5 && steps % 4 === 0) puffs.push({ k: 1, x: KX - 62, y: KY - 92, vx: -170 - api.rand() * 150, vy: -70 - api.rand() * 120, r: 18, t: 0, d: 1.5 });
          if (pt > 1.3 && to === cur && mix === 0) { to = (shows) % 3; }
          if (to !== cur) { mix = Math.min(1, mix + dt / 2); if (mix >= 1) { cur = to; mix = 0; } }
          if (pt > 1.4 && cur === shows % 3 && mix === 0 && (clear < 0.1 || pt > 5.5)) { phase = 'play'; pt = 0; cur = to; }
        } else { joy = lerp(joy, 0, 0.05); aur = lerp(aur, 0, 0.02); }
        night = (cur === 1 ? 1 - (to === cur ? 0 : mix) : 0) + (to === 1 && cur !== 1 ? mix : 0);
      }

      /* ================= 描く ================= */
      const wT = i => (cur === i ? (to === cur ? 1 : 1 - mix) : 0) + (to === i && to !== cur ? mix : 0);
      const two = (set, y, h) => { q.drawImage(set[cur], 0, y, GW, h); if (to !== cur && mix > 0) { q.globalAlpha = mix; q.drawImage(set[to], 0, y, GW, h); q.globalAlpha = 1; } };
      const gl = (c, s, x, y, r, a) => { if (a <= 0.01) return; c.globalAlpha = Math.min(1, a); c.drawImage(s, x - r, y - r, r * 2, r * 2); };

      function drawSky() {
        q.fillStyle = skyG[cur]; q.fillRect(0, 0, GW, 480); if (to !== cur && mix > 0) { q.globalAlpha = mix; q.fillStyle = skyG[to]; q.fillRect(0, 0, GW, 480); q.globalAlpha = 1; }
        if (night > 0.02) for (let k = 0; k < 4; k++) { q.globalAlpha = night * (0.55 + 0.45 * Math.sin(t * (1.3 + k * 0.5) + k * 2)); q.fillStyle = k === 2 ? '#ffe9b8' : '#f4f8ff'; q.beginPath(); for (let i = 0; i < 15; i++) { const x = hash(i + k * 40) * GW, y = 14 + hash(i + k * 40 + 500) * 250, r = 1.2 + hash(i + k * 9) * 1.7; q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU); } q.fill(); }
        q.globalAlpha = 1;
        // オーロラ: 光のカーテンを細い帯で並べる
        if (aur > 0.01) {
          q.globalCompositeOperation = 'lighter';
          for (let b = 0; b < 3; b++) for (let i = 0; i < 129; i++) {
            const x = i * 8, u = x * 0.0042, w = Math.sin(u * 2.1 + t * (0.32 + b * 0.09) + b * 2.1) * 30 + Math.sin(u * 5.3 - t * 0.5 + b) * 13, dx = (x - poke.x) / 90, pk = poke.a * Math.exp(-dx * dx);
            const br = 0.34 + 0.4 * vnoise(x * 0.021 + b * 31 + t * (0.7 - b * 0.35)) + 0.26 * Math.sin(u * 7 + t * 1.1 + b * 1.7) + pk * 0.6, h = 170 + b * 14 + vnoise(x * 0.03 + b * 9 - t * 0.6) * 90 + pk * 70;
            if (br <= 0.03) continue; q.globalAlpha = Math.min(1, br) * aur * (b === 0 ? 0.95 : 0.6); const y = 238 - b * 58 + w; q.drawImage(strip[b], x - 8, y - h, 16, h);
          }
          q.globalCompositeOperation = 'source-over';
        }
        q.globalAlpha = 1; const a = [wT(0), wT(1), wT(2)];
        const face = (x, y, s) => { q.strokeStyle = 'rgba(176,104,60,.85)'; q.fillStyle = 'rgba(176,104,60,.9)'; q.lineWidth = 3; q.lineCap = 'round'; for (const d of [-1, 1]) { if (moon.open > 0.5) oval(q, x + d * 13 * s, y - 2, 3.4 * s, 4.6 * s); else { q.beginPath(); q.arc(x + d * 13 * s, y - 4, 5 * s, 0.25 * Math.PI, 0.75 * Math.PI); q.stroke(); } } q.beginPath(); q.arc(x, y + 5 * s, 6 * s, 0.2 * Math.PI, 0.8 * Math.PI); q.stroke(); };
        if (a[0] > 0) { gl(q, glow, 150, 236, 190, a[0]); q.globalAlpha = a[0]; q.fillStyle = rg(q, 142, 226, 58, '#fff3c0', '#ffcf7e', '#ff9f63'); oval(q, 150, 236, 46, 46); face(150, 236, 1); }
        if (a[2] > 0) { gl(q, glow, 800, 108, 210, a[2]); gl(q, cool, 800, 108, 110, a[2] * 0.7); q.globalAlpha = a[2]; q.fillStyle = rg(q, 790, 96, 60, '#fffbe2', '#ffe48c', '#ffc85a'); oval(q, 800, 108, 48, 48); face(800, 108, 1); }
        if (a[1] > 0) { gl(q, cool, 800, 108, 130, a[1] * 0.42); q.globalAlpha = a[1]; q.fillStyle = rg(q, 788, 94, 60, '#fffdf0', '#fff0b8', '#f0d48a'); oval(q, 800, 108, 42, 42); q.fillStyle = 'rgba(214,180,110,.35)'; oval(q, 822, 88, 8, 6); oval(q, 778, 132, 7, 5); face(800, 110, 0.9); }
        for (let i = 0; i < 4; i++) { const s = 0.8 + i * 0.22, x = ((i * 331 + t * (5 + i * 2)) % (GW + 320)) - 300; q.globalAlpha = (0.62 - night * 0.45) * (1 - aur * 0.6); q.drawImage(cloud, x, 36 + (i * 67) % 150, 240 * s, 74 * s); }
        q.globalAlpha = 1;
      }
      function drawTram() {
        if (tram.t < 0 || tram.t > 13) return; const x = GW + 60 - tram.t * 105; q.save(); q.translate(x, 332);
        q.fillStyle = '#d8544a'; rrect(q, 0, -20, 34, 18, 6); q.fill(); q.fillRect(22, -29, 14, 26); q.fillStyle = '#4b4f6c'; q.fillRect(6, -30, 7, 12); oval(q, 9, -30, 6, 3);
        for (let i = 0; i < 4; i++) { q.fillStyle = CARS[(i + 1) % 5]; rrect(q, 42 + i * 44, -25, 40, 23, 5); q.fill(); q.fillStyle = 'rgba(255,255,255,.9)'; rrect(q, 40 + i * 44, -28, 44, 5, 2.5); q.fill(); q.fillStyle = '#ffe89a'; q.fillRect(47 + i * 44, -19, 8, 8); q.fillRect(58 + i * 44, -19, 8, 8); q.fillRect(69 + i * 44, -19, 8, 8); }
        q.fillStyle = '#444964'; q.beginPath(); for (let i = 0; i < 11; i++) { q.moveTo(8 + i * 20 + 4, -2); q.arc(8 + i * 20, -2, 4, 0, TAU); } q.fill(); q.restore();
      }
      function drawWindows() {
        HOUSES.forEach((h, i) => {
          const s = house[i], k = 1 + Math.sin(s.pop * 9) * 0.12 * s.pop;
          h.win.forEach((w, n) => {
            const a = n === 1 ? Math.max(0.85, s.lit) : s.lit, x = h.x + w[0], y = h.y - w[1]; if (a < 0.02) return;
            q.globalAlpha = a; q.drawImage(litW, x - w[2] / 2, y - w[3] / 2, w[2], w[3]); q.globalAlpha = 1;
            if (n === 0 && s.lit > 0.25) { q.save(); q.beginPath(); q.rect(x - w[2] / 2, y - w[3] / 2 - 2, w[2], w[3] + 2); q.clip(); const u = smooth((s.lit - 0.25) / 0.6), party = phase === 'show' ? 1 : 0; critter(q, h.who, x - 3, y + 7 + (1 - u) * 40 - Math.abs(Math.sin(t * 5 + i)) * 3 * Math.max(party, s.pop), 13.5 * k, { coat: h.coat, up: Math.max(party, Math.min(1, s.pop * 2)), wave: Math.sin(t * 9 + i), blink: (t + i * 0.7) % 3.9 < 0.14, happy: s.pop > 0.1 || party }); q.restore(); }
            else { q.strokeStyle = '#fff7ea'; q.lineWidth = 3; q.beginPath(); q.moveTo(x, y - w[3] / 2); q.lineTo(x, y + w[3] / 2); q.moveTo(x - w[2] / 2, y); q.lineTo(x + w[2] / 2, y); q.stroke(); }
          });
        });
      }
      function drawSnowman() {
        const s = snowman, party = phase === 'show' ? 1 : 0, j = Math.max(s.pop, party), x = 352, y = 624 - Math.abs(Math.sin(t * 6)) * 15 * Math.min(1, j * 1.6), wv = Math.sin(t * 9) * 0.4 * j;
        q.fillStyle = 'rgba(86,112,190,.25)'; oval(q, x + 12, 625, 44, 8); q.save(); q.translate(x, y);
        q.strokeStyle = '#8a5d42'; q.lineWidth = 5; q.lineCap = 'round'; for (const d of [-1, 1]) { q.save(); q.translate(d * 24, -54); q.rotate(d * (-0.2 - j * 0.9) + wv * d); q.beginPath(); q.moveTo(0, 0); q.lineTo(d * 34, 0); q.moveTo(d * 24, 0); q.lineTo(d * 31, -8); q.stroke(); q.restore(); }
        q.fillStyle = rg(q, -12, -36, 50, '#ffffff', '#f1f6fe', '#bfd0ee'); oval(q, 0, -30, 35, 32); q.fillStyle = rg(q, -9, -88, 38, '#ffffff', '#f3f8ff', '#c4d4f0'); oval(q, 0, -78, 26, 25);
        q.fillStyle = '#e2574c'; rrect(q, -24, -64, 48, 12, 6); q.fill(); rrect(q, 6, -58, 12, 28, 5); q.fill();
        q.fillStyle = '#3d4465'; oval(q, -9, -83, 3, 3.6); oval(q, 9, -83, 3, 3.6); oval(q, 0, -38, 3, 3); oval(q, 0, -24, 3, 3); q.fillStyle = '#f39138'; q.beginPath(); q.moveTo(-3, -79); q.lineTo(-22, -73); q.lineTo(-2, -72); q.fill();
        q.strokeStyle = '#3d4465'; q.lineWidth = 2.4; q.beginPath(); q.arc(2, -72, 9, 0.15 * Math.PI, 0.7 * Math.PI); q.stroke();
        q.save(); q.translate(2, -100 - Math.sin(Math.min(1, j) * Math.PI * (party ? 0.4 : 1)) * 16); q.rotate(0.12 + wv * 0.5); q.fillStyle = '#4a7fc0'; rrect(q, -17, -24, 34, 27, 5); q.fill(); rrect(q, -27, -2, 54, 8, 4); q.fill(); q.fillStyle = '#ffd36b'; q.fillRect(-17, -9, 34, 6); q.restore(); q.restore();
      }
      function drawWalker() {
        const w = walker; if (w.x < -140 || w.x > GW + 140) return; const stop = w.stop > 0, d = stop ? 1 : w.dir, sw = stop ? 0 : Math.sin(w.step), jump = Math.abs(Math.sin(w.hop * 9)) * 12 * w.hop, y = 552;
        const face = w.dir, dogx = w.x + face * 78;
        q.fillStyle = 'rgba(86,112,190,.28)'; oval(q, w.x + 8, y + 1, 26, 5); oval(q, dogx + 6, y + 1, 30, 5);
        q.strokeStyle = '#d9584c'; q.lineWidth = 2.6; q.beginPath(); q.moveTo(w.x + face * 20, y - 40); q.quadraticCurveTo(w.x + face * 42, y - 18 + sw * 3, dogx - face * 4 + face * 12, y - 35 - jump * 1.4); q.stroke();
        // いぬ
        q.save(); q.translate(dogx, y - jump * 1.4); q.scale(face, 1); q.fillStyle = '#c98f54'; for (const [lx, p] of [[-15, 0], [-8, 2], [12, 1], [18, 3]]) { q.save(); q.translate(lx, -15); q.rotate(Math.sin(w.step * 1.6 + p * 1.6) * (stop ? 0 : 0.5)); rrect(q, -3.4, -2, 7, 18, 3.4); q.fill(); q.restore(); }
        q.save(); q.translate(-23, -27); q.rotate(-0.8 + Math.sin(t * 13) * 0.35); rrect(q, -3, -17, 7, 20, 3.5); q.fill(); q.restore(); q.fillStyle = lg(q, 0, -36, 0, -10, '#eebb7c', '#c98a4e'); oval(q, 0, -23, 25, 12.5); q.fillStyle = '#4f9a78'; q.beginPath(); q.ellipse(-1, -23.5, 14, 13.4, 0, 0, TAU); q.fill(); q.fillStyle = 'rgba(255,255,255,.35)'; oval(q, -4, -31, 9, 3);
        q.fillStyle = '#eebb7c'; oval(q, 25, -38, 14, 12.5); oval(q, 35, -34, 9, 7); q.fillStyle = '#a56b3c'; oval(q, 17, -38, 5, 10, 0.25); q.fillStyle = '#3e2c2a'; oval(q, 42, -36, 3.2, 2.7); oval(q, 28, -41, 2, 2.5); q.restore();
        // 子ども
        q.save(); q.translate(w.x, y - jump); q.scale(d, 1); q.fillStyle = '#5a4a72'; for (const s of [-1, 1]) { q.save(); q.translate(s * 6, -20); q.rotate(sw * s * 0.5); rrect(q, -5, -2, 11, 22, 5); q.fill(); q.restore(); }
        q.fillStyle = lg(q, -20, 0, 20, 0, '#f0705c', '#dd4f45', '#b63d40'); q.beginPath(); q.moveTo(-9, -58); q.quadraticCurveTo(-22, -34, -21, -14); q.quadraticCurveTo(0, -7, 21, -14); q.quadraticCurveTo(22, -34, 9, -58); q.fill();
        q.save(); q.translate(-9, -48); q.rotate(stop ? 2.7 + Math.sin(t * 10) * 0.35 : 0.3 - sw * 0.4); q.fillStyle = '#c9463f'; rrect(q, -5, -2, 10, 25, 5); q.fill(); q.fillStyle = '#ffd36b'; oval(q, 0, 25, 6, 6); q.restore();
        q.save(); q.translate(10, -48); q.rotate(-0.75); q.fillStyle = '#dd564b'; rrect(q, -5, -2, 10, 20, 5); q.fill(); q.fillStyle = '#ffd36b'; oval(q, 0, 19, 5.4, 5.4); q.restore();
        q.fillStyle = '#ffdcbd'; oval(q, stop ? 0 : 2, -70, 16, 15); q.fillStyle = '#ffd36b'; rrect(q, -14, -61, 28, 9, 4.5); q.fill(); q.fillStyle = '#5b93d4'; q.beginPath(); q.arc(0, -74, 17.5, Math.PI * 1.02, Math.PI * 1.98); q.fill(); q.fillStyle = '#fff'; rrect(q, -18, -79, 36, 8, 4); q.fill(); oval(q, 0, -94, 6.5, 6.5);
        q.fillStyle = '#4a3226'; const ex = stop ? 0 : 5; if (stop) { q.strokeStyle = '#4a3226'; q.lineWidth = 2; q.beginPath(); q.arc(-5.5, -67, 2.6, Math.PI, 0); q.moveTo(8.1, -67); q.arc(5.5, -67, 2.6, Math.PI, 0); q.stroke(); } else { oval(q, ex - 4, -68, 1.7, 2.3); oval(q, ex + 5, -68, 1.7, 2.3); } q.fillStyle = 'rgba(244,110,96,.45)'; oval(q, ex - 9, -63, 3, 2); oval(q, ex + 9, -63, 3, 2); q.restore();
      }
      function drawSled() {
        if (sled.t <= 0) return; const x = sledX(), j = sledJ(x), y = sledY(x) - j, a = Math.atan2(sledY(x + 8) - sledJ(x + 8) - y, 8);
        if (x > GW + 130) return; q.fillStyle = 'rgba(86,112,190,.26)'; oval(q, x, sledY(x) + 3, 44 - j * 0.3, 6);
        if (j === 0) { q.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 7; i++) { const u = (t * 5 + i / 7) % 1; oval(q, x - 40 - u * 60, sledY(x) - 4 - Math.sin(u * 3) * (12 + (i % 3) * 7), 7 * (1 - u) + 2, 6 * (1 - u) + 1.5); } }
        q.save(); q.translate(x, y); q.rotate(a); critter(q, 'rabbit', -4, -50 - j * 0.08, 16, { coat: '#f0a63a', both: j > 0 || sled.seen, up: j > 0 || sled.seen ? 1 : 0.35, wave: Math.sin(t * 12), happy: j > 0 || sled.seen, tilt: -0.08 });
        q.fillStyle = lg(q, 0, -20, 0, -6, '#ee6b56', '#c2443f'); rrect(q, -40, -20, 78, 13, 6); q.fill(); q.strokeStyle = '#a06a3e'; q.lineWidth = 5; q.lineCap = 'round'; q.beginPath(); q.moveTo(-40, 0); q.lineTo(34, 0); q.quadraticCurveTo(54, -2, 50, -24); q.moveTo(-24, -8); q.lineTo(-24, 0); q.moveTo(20, -8); q.lineTo(20, 0); q.stroke(); q.restore();
      }
      const wheel = (x, y, r, a, c) => { q.fillStyle = '#4a3f58'; oval(q, x, y, r, r); q.fillStyle = c; oval(q, x, y, r * 0.76, r * 0.76); q.strokeStyle = '#fff1cc'; q.lineWidth = r * 0.15; q.beginPath(); for (let i = 0; i < 3; i++) { const b = a + i * Math.PI / 3; q.moveTo(x - Math.cos(b) * r * 0.7, y - Math.sin(b) * r * 0.7); q.lineTo(x + Math.cos(b) * r * 0.7, y + Math.sin(b) * r * 0.7); } q.stroke(); q.fillStyle = '#ffe08a'; oval(q, x, y, r * 0.24, r * 0.24); };
      
      function drawTrain() {
        if (!train) return; const X = train.x, bob = Math.sin(train.roll * 1.1) * 1.6, body = (x, y, w, h, r, c) => { q.fillStyle = lg(q, 0, y, 0, y + h, shade(c, 0.42), [0.22, shade(c, 0.12)], [0.6, c], [1, shade(c, -0.26)]); rrect(q, x, y, w, h, r); q.fill(); };
        q.save(); const near = clamp((GW - X) / 500, 0, 1) * clamp((X + TRAIN_LEN) / 400, 0, 1); q.fillStyle = lg(q, 0, 400, 0, 640, 'rgba(26,38,104,0)', 'rgba(26,38,104,.50)', 'rgba(26,38,104,.36)'); q.globalAlpha = near; q.fillRect(0, 400, GW, 250); q.globalAlpha = 1;
        // 雪に落ちる灯り
        q.globalAlpha = 0.6; for (let i = 0; i < 6; i++) q.drawImage(glow, X - 40 + i * 206, 636, 290, 70); q.globalAlpha = 1;
        for (let i = 4; i >= 0; i--) {
          const x = X + 242 + i * 206, c = CARS[(i + (shows - 1) * 2) % 5]; if (x > GW + 40 || x < -240) continue; const y = 568 + (i % 2 ? bob : -bob);
          q.fillStyle = '#5a4a5e'; q.fillRect(x - 16, 622, 24, 7);
          q.fillStyle = lg(q, 0, 470, 0, 580, '#fff0c8', '#d9a25a'); q.fillRect(x + 8, y - 102, 8, 108); q.fillRect(x + 174, y - 102, 8, 108); oval(q, x + 12, y - 104, 8, 8); oval(q, x + 178, y - 104, 8, 8);
          const R = RIDERS[(i + shows - 1) % 5]; for (let k = 0; k < 2; k++) { const ph = i * 1.3 + k * 2.1, jp = train.who === i * 2 + k ? train.hop : 0, j = Math.abs(Math.sin(t * 4.6 + ph)) * (1 - jp) + Math.sin(jp * Math.PI) * 4.2; critter(q, R[k * 2], x + 56 + k * 80, y - 32 - j * 9, 25, { coat: R[k * 2 + 1], both: (i + k) % 2 === 0, up: 1, wave: Math.sin(t * 9 + ph), happy: (t * 0.7 + ph) % 2.4 < 1.5, tilt: Math.sin(t * 3 + ph) * 0.09 }); }
          body(x, y, 190, 62, 14, c); q.fillStyle = 'rgba(255,255,255,.9)'; rrect(q, x - 4, y - 5, 198, 12, 6); q.fill(); q.fillStyle = 'rgba(255,240,200,.85)'; rrect(q, x + 14, y + 38, 162, 5, 2.5); q.fill();
          q.fillStyle = '#ffe9a8'; for (let k = 0; k < 3; k++) { const sx = x + 48 + k * 47, sy = y + 23; q.beginPath(); for (let n = 0; n < 10; n++) { const a = -Math.PI / 2 + n * Math.PI / 5, r = n % 2 ? 4.6 : 10; q.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } q.fill(); }
          wheel(x + 42, RAIL - 16, 17, -train.roll * 1.3, '#d9584c'); wheel(x + 148, RAIL - 16, 17, -train.roll * 1.3, '#d9584c');
        }
        if (X > -260 && X < GW + 60) {
          const y = 520 + bob; q.fillStyle = '#5a4a5e'; q.fillRect(X + 26, 622, 210, 10);
          q.fillStyle = '#b98a3a'; q.beginPath(); q.moveTo(X + 30, 620); q.lineTo(X - 6, RAIL - 3); q.lineTo(X + 40, RAIL - 3); q.fill();
          body(X + 40, y - 48, 26, 54, 5, '#4a5486'); body(X + 32, y - 60, 42, 18, 7, '#ffcf5c'); body(X + 92, y - 24, 34, 34, 15, '#ffcf5c');
          body(X + 18, y, 140, 88, 34, '#e2443f'); q.fillStyle = '#ffd97a'; for (const bx of [52, 92, 128]) q.fillRect(X + bx, y + 1, 7, 86); q.fillStyle = 'rgba(255,255,255,.35)'; rrect(q, X + 38, y + 10, 112, 9, 4.5); q.fill();
          body(X + 142, y - 52, 88, 144, 12, '#2f8f7a'); q.fillStyle = '#ffe9a8'; rrect(q, X + 156, y - 34, 58, 54, 10); q.fill(); q.save(); rrect(q, X + 156, y - 34, 58, 54, 10); q.clip(); critter(q, 'pen', X + 186, y - 4, 17, { coat: '#4a5fa8', up: 1, wave: Math.sin(t * 9), happy: true }); q.restore();
          q.fillStyle = '#ffffff'; rrect(q, X + 130, y - 68, 112, 20, 10); q.fill(); q.fillStyle = '#d9584c'; rrect(q, X + 134, y - 54, 104, 9, 4); q.fill(); q.fillStyle = '#fff'; oval(q, X + 53, y - 60, 20, 7); oval(q, X + 109, y - 24, 16, 6);
          q.fillStyle = '#ffd97a'; oval(q, X + 20, y + 40, 21, 24); q.fillStyle = '#fffbe0'; oval(q, X + 16, y + 40, 14, 17);
          wheel(X + 58, RAIL - 24, 25, -train.roll, '#d9584c'); wheel(X + 116, RAIL - 24, 25, -train.roll, '#d9584c'); wheel(X + 196, RAIL - 22, 23, -train.roll, '#d9584c');
          const rx = Math.cos(-train.roll) * 13, ry = Math.sin(-train.roll) * 13; q.strokeStyle = '#ffe08a'; q.lineWidth = 8; q.lineCap = 'round'; q.beginPath(); q.moveTo(X + 58 + rx, RAIL - 24 + ry); q.lineTo(X + 196 + rx, RAIL - 24 + ry); q.stroke();
        }
        q.restore();
      }
      const bulbs = f => { // 車両の上の豆電球（f に位置と色番号を渡す）
        if (!train) return; for (let i = 0; i < 5; i++) { const x = train.x + 242 + i * 206; if (x > GW + 40 || x < -240) continue; for (let k = 0; k < 7; k++) { const u = (k + 0.5) / 7; f(x + 12 + u * 166, 466 + Math.sin(u * Math.PI) * 17 + Math.sin(t * 3 + k + i) * 1.4, (k + i) % 5, 0.75 + 0.25 * Math.sin(t * 6 + k * 2 + i)); } }
      };

      function drawScene() {
        q.setTransform(sk, 0, 0, sk, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
        drawSky(); two(backL, BY, 480 - BY); drawTram(); two(townL, TY, GH - TY); drawWindows();
        for (const p of puffs) if (p.k === 0 && p.d > 2.7) gl(q, puff, p.x, p.y, p.r + p.t * 9, 0.75 * (1 - p.t / p.d)); q.globalAlpha = 1;
        for (const p of puffs) if (p.k === 0 && p.d < 2.3) gl(q, puff, p.x, p.y, p.r + p.t * 9, 0.7 * (1 - p.t / p.d)); q.globalAlpha = 1;
        drawWalker(); drawSnowman(); drawSled();
        const m = to !== cur ? mixc(TIME[cur].mul, TIME[to].mul, mix) : TIME[cur].mul; if (m !== '#ffffff') { q.globalCompositeOperation = 'multiply'; q.fillStyle = m; q.fillRect(0, TY + 40, GW, GH); q.globalCompositeOperation = 'source-over'; }
        // 灯りのにじみ
        q.globalCompositeOperation = 'lighter'; const dim = 1 - wT(2) * 0.55;
        HOUSES.forEach((h, i) => h.win.forEach((w, n) => gl(q, glow, h.x + w[0], h.y - w[1], w[2] * (1.25 + house[i].pop * 0.5), (n === 1 ? Math.max(0.6, house[i].lit) : house[i].lit) * 0.55 * dim)));
        for (const [x, y] of LAMPS) { gl(q, glow, x, y - 106, 66 + Math.sin(t * 2 + x) * 3, 0.95 * dim); gl(q, glow, x, y, 60, 0.3 * dim); }
        if (tram.t > 0 && tram.t < 13) { const x = GW + 60 - tram.t * 105; for (let i = 0; i < 4; i++) gl(q, glow, x + 62 + i * 44, 318, 30, 0.4 * dim); gl(q, glow, x, 322, 34, 0.7); }
        q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
        if (aur > 0.01) { q.globalCompositeOperation = 'lighter'; q.globalAlpha = aur * (0.8 + 0.2 * Math.sin(t * 0.9)); q.fillStyle = lg(q, 0, 300, 0, 700, 'rgba(50,190,150,.20)', 'rgba(60,120,190,.14)', 'rgba(110,70,190,.10)'); q.fillRect(0, 300, GW, GH - 300); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; }
        drawTrain();
        if (train) {
          for (const p of puffs) if (p.k === 0 && p.d === 2.6) gl(q, puff, p.x, p.y, p.r + p.t * 24, 0.85 * (1 - p.t / p.d)); q.globalAlpha = 1;
          q.strokeStyle = 'rgba(255,240,200,.7)'; q.lineWidth = 2.4; for (let i = 0; i < 5; i++) { const x = train.x + 242 + i * 206; if (x > GW + 40 || x < -240) continue; q.beginPath(); q.moveTo(x + 12, 464); q.quadraticCurveTo(x + 95, 500, x + 178, 464); q.stroke(); }
          bulbs((x, y, c) => { q.fillStyle = BULB[c]; oval(q, x, y, 6.4, 7.4); q.fillStyle = 'rgba(255,255,255,.85)'; oval(q, x - 1.8, y - 2, 2, 2.4); });
          q.globalCompositeOperation = 'lighter'; bulbs((x, y, c, a) => gl(q, glow, x, y, 24, a * 0.6)); gl(q, glow, train.x + 14, 560, 74, 0.7);
          q.globalAlpha = 0.5; q.fillStyle = lg(q, train.x, 0, train.x - 300, 0, 'rgba(255,226,150,.75)', 'rgba(255,220,140,0)'); q.beginPath(); q.moveTo(train.x + 10, 550); q.lineTo(train.x - 300, 510); q.lineTo(train.x - 300, 680); q.lineTo(train.x + 10, 574); q.fill(); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
        }
        two(frontL, FY, GH - FY);
        for (const f of flakes) { const r = 2 + f.z * 3.6; q.drawImage(flake, f.x - r, f.y - r, r * 2, r * 2); }
        for (const s of glints) { const u = s.t / s.d; gl(q, cool, s.x, s.y, 26 * Math.sin(u * Math.PI), 0.9); } q.globalAlpha = 1;
      }

      function drawFog() {
        // 1) 外の絵を小さく縮めて、にじませる
        g1.globalCompositeOperation = 'copy'; g1.drawImage(sceneC, 0, 0, 256, 182); g2.globalCompositeOperation = 'copy'; g2.globalAlpha = 1; g2.drawImage(b1, 0, 0, 64, 46);
        const L = (x, y, r, a) => gl(fq, bokeh, x, y, r, a), bokehs = () => {
        HOUSES.forEach((h, i) => { const w = h.win[1]; L(h.x + w[0], h.y - w[1], 74, 0.62); if (house[i].lit > 0.05) L(h.x + h.win[0][0], h.y - h.win[0][1], 90, house[i].lit * 0.6); }); for (const p of LAMPS) L(p[0], p[1] - 106, 84, 0.72 + 0.1 * Math.sin(t * 2 + p[0]));
        if (tram.t > 0 && tram.t < 13) for (let i = 0; i < 4; i++) L(GW + 80 - tram.t * 105 + i * 50, 316, 62, 0.75); if (sled.t > 0) L(sledX(), 590, 60, 0.4); if (train) for (let i = 0; i < 6; i++) L(train.x + 20 + i * 206, 540, 120, 0.6); fq.globalAlpha = 1; };
        g3.globalCompositeOperation = 'copy'; g3.globalAlpha = 1; g3.drawImage(b2, 0, 0, 128, 91); g3.globalCompositeOperation = 'source-over'; [[-1.6, -1], [1.6, 1], [1, -1.6], [-1, 1.6]].forEach((o, i) => { g3.globalAlpha = 1 / (i + 2); g3.drawImage(b2, o[0], o[1], 128, 91); });
        // 2) くもりの濃さと、ふちの厚み（左上からの光）
        for (let j = 0, k = 0, p = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++, p += 4) {
          const v = fog[k]; if (v <= 0.005) { px[p + 3] = 0; continue; }
          const a = i > 0 ? fog[k - 1] : v, b = i < NX - 1 ? fog[k + 1] : v, c = j > 0 ? fog[k - NX] : v, d = j < NY - 1 ? fog[k + NX] : v; let l = 242 + (b - a + d - c) * 80; l = l < 186 ? 186 : l > 255 ? 255 : l;
          px[p] = l; px[p + 1] = l + 2 > 255 ? 255 : l + 2; px[p + 2] = l + 7 > 255 ? 255 : l + 7; const e = v * v * (3 - 2 * v); px[p + 3] = 255 * thick[k] * e * (0.94 + 0.06 * e);
        }
        mq.putImageData(img, 0, 0);
        // 3) にじみ + 乳白色 + 粒 を、くもりの形に抜く
        fq.globalCompositeOperation = 'copy'; fq.globalAlpha = 1; fq.drawImage(b3, 0, 0, GW, GH); fq.globalCompositeOperation = 'source-over';
        const M = TIME[cur].milk, N = TIME[to].milk, u = to !== cur ? mix : 0, c = M.map((v, i) => Math.round(lerp(v, N[i], u))).join(','); fq.fillStyle = lg(fq, 0, 0, GW * 0.3, GH, `rgba(${c},.74)`, `rgba(${c},.58)`, `rgba(${c},.70)`); fq.fillRect(0, 0, GW, GH); bokehs();
        fq.drawImage(texture, 0, 0, GW, GH); fq.globalCompositeOperation = 'multiply'; fq.drawImage(maskC, 0, 0, GW, GH); fq.globalCompositeOperation = 'destination-in'; fq.drawImage(maskC, 0, 0, GW, GH);
      }

      const tear = (g, r, s) => { g.beginPath(); g.moveTo(0, -r * (1 + s * 1.5)); g.bezierCurveTo(r * (0.7 - s * 0.25), -r * (0.95 + s * 0.6), r, -r * 0.4, r, r * 0.12); g.bezierCurveTo(r, r * 0.72, r * 0.56, r, 0, r); g.bezierCurveTo(-r * 0.56, r, -r, r * 0.72, -r, r * 0.12); g.bezierCurveTo(-r, -r * 0.4, -r * (0.7 - s * 0.25), -r * (0.95 + s * 0.6), 0, -r * (1 + s * 1.5)); };
      function drawDrops(g) {
        for (const d of drops) {
          const s = d.slide ? clamp(d.v / 210, 0, 0.8) : 0, w = Math.sin(d.born * 26) * d.wob * 0.16, r = d.r * 1.12; if (r < 1.2) continue;
          g.save(); g.translate(d.x, d.y); g.scale(1 + w, 1 - w);
          if (r > 6.5) { // 大きなしずくの中には、外の景色がさかさまに映る
            g.save(); tear(g, r, s); g.clip(); const R = r * 5, sx = clamp(d.x - R, 0, GW - R * 2), sy = clamp(d.y - R, 0, GH - R * 2); g.scale(1, -1); g.drawImage(sceneC, sx * sk, sy * sk, R * 2 * sk, R * 2 * sk, -r, -r * 1.1, r * 2, r * (2.3 + s * 1.5)); g.restore();
          }
          g.drawImage(dropS, -r, -r * (1 + s * 1.5), r * 2, r * (2 + s * 1.5)); g.restore();
        }
        for (const s of splash) { const r = s.r * 1.2; g.drawImage(dropS, s.x - r, s.y - r, r * 2, r * 2); }
        // 指が押している水のふち
        const f = finger; if (f.on && f.wet > 40 && f.y < GH + 20) { const n = 9, k = Math.cbrt(f.wet) * 0.72; for (let i = 0; i < n; i++) { const a = Math.atan2(f.dy, f.dx) + (i / (n - 1) - 0.5) * 2.3, r = k * (0.42 + 0.62 * Math.cos((i / (n - 1) - 0.5) * 2.5)) * (0.86 + 0.14 * Math.sin(t * 17 + i * 2)); const x = f.x + Math.cos(a) * f.R * 0.92, y = f.y + Math.sin(a) * f.R * 0.92; if (r > 1) g.drawImage(dropS, x - r, y - r, r * 2, r * 2); } }
      }
      function drawPool(g) {
        let any = false; for (let i = 0; i < 58; i++) if (pool[i] > 0.4) any = true; if (!any) return;
        g.fillStyle = lg(g, 0, GH - 16, 0, GH + 3, 'rgba(236,246,255,.85)', 'rgba(150,190,236,.7)', 'rgba(110,150,214,.75)'); g.beginPath(); g.moveTo(0, GH + 3); for (let i = 0; i < 58; i++) g.lineTo(i * 18, GH + 2 - pool[i]); g.lineTo(GW, GH + 3); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.beginPath(); let pen = false; for (let i = 0; i < 58; i++) { if (pool[i] > 1.2) { pen ? g.lineTo(i * 18, GH + 2 - pool[i]) : g.moveTo(i * 18, GH + 2 - pool[i]); pen = true; } else pen = false; } g.stroke();
      }
      function drawCurtain(g, side) {
        const S = sway[side], k = curtain.height / BLEED.h; g.save(); if (side) { g.translate(W, 0); g.scale(-1, 1); }
        const st = S.t < 2.2 ? 4 : 13; // 揺れている間だけ細かく切る
        for (let y = 0; y < BLEED.h; y += st) { const h = Math.min(st, BLEED.h - y), dd = Math.abs(y + BLEED.y - S.y), o = Math.sin(t * 0.8 + y * 0.004 + side * 2) * 4 * (y / 1000) + S.a * Math.sin(dd * 0.02 - S.t * 11) * Math.exp(-dd / 230 - S.t * 1.9) * 15; g.drawImage(curtain, 0, y * k, curtain.width, h * k, BLEED.x + o - 2, BLEED.y + y, 412, h + 0.7); }
        g.restore();
      }
      const item = (g, c, x, y, w, h, ox, oy, b) => { const s = Math.sin(b * 11) * b * 0.14; g.save(); g.translate(x, y - Math.max(0, Math.sin(b * Math.PI)) * 14 * b); g.scale(1 + s, 1 - s); g.drawImage(c, -ox, -oy, w, h); g.restore(); };

      // 初めの一歩: ころんがのぞいていた小さな丸
      wipe(884, 446, 908, 440, 68, 1, 0, -0.3); wipe(916, 470, 930, 462, 54, 1, 0, -0.3);
      for (let i = 0; i < 4; i++) stepFogInit(i); function stepFogInit(i) { let s = 0; for (let j = i; j < NY; j += 4) for (let k = j * NX; k < (j + 1) * NX; k++) if (fog[k] > 0) s += fog[k]; rowSum[i] = s; }
      addDrop(892, 520, 460); addDrop(842, 498, 190); addDrop(944, 524, 120); addDrop(330, 120, 260, { grow: 700 });

      return {
        update(dt) {
          t += dt; steps++; since = finger.on ? 0 : since + dt;
          stepShow(dt); stepFog(dt); stepDrops(dt); stepOutside(dt);
          for (let i = breaths.length - 1; i >= 0; i--) { const b = breaths[i]; b.r += b.vr * dt; b.life -= dt; if (b.life <= 0) breaths.splice(i, 1); }
          for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.992; if (p.t >= p.d) puffs.splice(i, 1); }
          for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 0.6) rings.splice(i, 1);
          for (let i = glints.length - 1; i >= 0; i--) if ((glints[i].t += dt) > glints[i].d) glints.splice(i, 1);
          // くもった所には、ひとりでに水の玉が育つ
          nextDrop -= dt; if (nextDrop <= 0) { nextDrop = 2.4 + api.rand() * 2.6; const x = 40 + api.rand() * (GW - 80), y = 20 + api.rand() * 280; if (phase === 'play' && !finger.on && fogAt(x, y) > 0.7 && drops.length < 70) addDrop(x, y, 40, { grow: 700 + api.rand() * 900 }); }
          steamT -= dt; if (steamT <= 0 && puffs.length < 90) { steamT = bump.mug > 0.1 ? 0.08 : 0.3; puffs.push({ k: 2, x: 296 + (api.rand() - 0.5) * 46, y: 800, vx: (api.rand() - 0.5) * 14, vy: -46 - api.rand() * 26 - bump.mug * 60, r: 14, t: 0, d: 3 }); }
          for (const k in bump) bump[k] = Math.max(0, bump[k] - dt * 1.3); for (const s of sway) s.t += dt;
          poke.a = Math.max(0, poke.a - dt * 0.5); finger.press = lerp(finger.press, finger.on ? 1 : 0, 0.3); finger.rub *= 0.86;
          // ゆっくりなら細い線（絵がかける）、ごしごし速いと手のひらで広くふける
          finger.R = lerp(finger.R, lerp(36, 66, smooth(finger.sp / 1100)), 0.14); finger.sp *= 0.93;
          rubS.set({ f: 700 + Math.min(900, finger.rub * 5), vol: finger.on ? Math.min(0.055, finger.rub * 0.0006) : 0 });
          hop += hopV * dt; hopV -= 900 * dt; if (hop < 0) { hop = 0; hopV = 0; }
          if (steps % 6 === 0 && phase === 'show' && pt > 2 && glints.length < 14) glints.push({ x: api.rand() * GW, y: 20 + api.rand() * 250, t: 0, d: 0.7 + api.rand() * 0.6 });
          if (phase === 'play' && effort > (clear > 0.8 ? 0.05 : 0.3) && since < 1.2 && clear > lerp(0.6, 0.44, clamp((effort - 0.8) / 1.0, 0, 1))) startShow();
        },
        draw(g) {
          drawScene(); drawFog();
          g.save(); g.translate(GX, GY); g.beginPath(); g.rect(-2, -2, GW + 4, GH + 4); g.clip(); g.drawImage(sceneC, 0, 0, GW, GH); g.drawImage(fogC, 0, 0, GW, GH); drawDrops(g);
          if (finger.press > 0.02) gl(g, cool, finger.x, finger.y, 60 + finger.press * 26, finger.press * 0.2); g.globalAlpha = 1; g.restore();
          g.drawImage(room, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
          g.save(); g.translate(GX, GY); drawPool(g); g.restore();
          if (aur > 0.02) { g.globalAlpha = aur * (0.8 + 0.2 * Math.sin(t)); g.fillStyle = lg(g, 0, 836, 0, 930, 'rgba(110,255,205,.36)', 'rgba(170,150,255,.10)'); g.beginPath(); g.moveTo(84, 836); g.lineTo(1282, 836); g.lineTo(1322, 930); g.lineTo(44, 930); g.fill(); g.globalAlpha = 1; }
          drawCurtain(g, 0); drawCurtain(g, 1);
          item(g, mikan, 456, 918, 180, 110, 90, 104, bump.mikan); item(g, mug, 290, 922, 180, 170, 100, 152, bump.mug);
          item(g, blanket, 1134, 922, 330, 90, 165, 84, bump.rug);
          // ころん
          let lx, ly; if (finger.on) { lx = (finger.x + GX - KX) / 330; ly = (finger.y + GY - KY + 90) / 260; } else if (train && phase === 'show') { lx = -0.9; ly = -0.5; } else { const w = clamp((walker.x + GX - KX) / 400, -1, 1); lx = lerp(w, -0.75, 0.4) + Math.sin(t * 0.5) * 0.2; ly = -0.45 + Math.sin(t * 0.37) * 0.3; }
          const inh = phase === 'breath' && pt < 1.6 ? (pt < 0.45 ? pt / 0.45 : -Math.max(0, 1 - (pt - 0.45) / 1.1)) : 0;
          api.buddy(g, { x: KX - inh * -10, y: KY - hop * 0.22 - (bump.rug > 0 ? Math.sin(bump.rug * Math.PI) * 9 : 0), s: 1.36 * (1 + Math.max(0, inh) * 0.05), lookX: inh ? -1 : lx, lookY: inh ? -0.5 : ly, joy: joy, blink: t % 3.9 < 0.13 || (inh < 0 && pt < 1.3), tilt: inh * 0.14 - 0.03 + Math.sin(t * 1.1) * 0.015 });
          for (const p of puffs) if (p.k) gl(g, puff, p.x + (p.k === 2 ? Math.sin(p.t * 2.2 + p.y * 0.02) * 9 : 0), p.y, p.r + p.t * (p.k === 1 ? 70 : 17), (p.k === 1 ? 0.8 : 0.42) * Math.sin(Math.min(1, p.t / p.d) * Math.PI)); g.globalAlpha = 1;
          for (const r of rings) { const u = r.t / 0.6, e = 1 - (1 - u) * (1 - u); g.globalAlpha = 1 - u; if (r.k) { g.strokeStyle = r.k === 1 ? 'rgba(255,255,255,.95)' : 'rgba(255,240,200,.95)'; g.lineWidth = 7 * (1 - u) + 1; g.beginPath(); g.arc(r.x, r.y, 22 + e * 48, 0, TAU); g.stroke(); } for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r.x, d = 26 + e * 54, s = (r.k === 2 ? 7 : 6) * (1 - u); g.drawImage(r.k === 2 ? glow : cool, r.x + Math.cos(a) * d - s * 2, r.y + Math.sin(a) * d - s * 2, s * 4, s * 4); } } g.globalAlpha = 1;
        },
        down(p) {
          const x = p.x - GX, y = p.y - GY, f = finger; f.on = true; f.x = x; f.y = y; f.run = 0; f.wet = 0; f.side = 0; f.bead = 40; f.rub = 0; f.R = 44; f.sp = 0; f.dx = 1; f.dy = 0; since = 0;
          const inside = x > -8 && x < GW + 8 && y > -8 && y < GH + 8, onK = Math.abs(p.x - KX) < 72 && p.y > KY - 160 && p.y < KY + 10;
          if (inside) {
            const was = fogAt(x, y), rem = wipe(x, y, x, y, 54, 0.3, 0.95, -0.16); effort += rem / (GW * GH); rings.push({ x: p.x, y: p.y, t: 0, k: 1 });
            sfx.tone({ f: NOTE[clamp(3 + Math.floor((1 - y / GH) * 6), 0, 10)], dur: 0.14, type: 'sine', vol: 0.12 });
            // 押された水が、まるのまわりに玉になる
            if (was > 0.4) for (let i = 0; i < 3; i++) { const a = 0.5 + i * 1.05 + (api.rand() - 0.5) * 0.5; addDrop(x + Math.cos(a) * 50, y + Math.sin(a) * 50, rem * 0.012 * (1 + api.rand())); } else if (phase === 'play') hello(x, y);
            for (const d of drops) if (d.on && !d.slide && Math.hypot(d.x - x, d.y - y) < 80) { d.wob = 1; d.wait = 0; if (d.born > 0.3) d.hold = Math.min(d.hold, 6.5); }
            if (phase !== 'play') { poke.x = x; poke.a = 1; }
            if (train && y > 470 && y < 660) { const u = x - train.x - 242, n = Math.floor(u / 206) * 2 + (((u % 206) + 206) % 206 > 95 ? 1 : 0); if (n >= 0 && n < 10) { train.who = n; train.hop = 1; chime(n, 0.1); } }
          }
          if (onK) { hopV = 330; bump.rug = 1; sfx.tone({ f: 659, to: 988, dur: 0.12, type: 'triangle', vol: 0.1 }); }
          if (!inside && !onK) {
            rings.push({ x: p.x, y: p.y, t: 0, k: 2 });
            if (Math.abs(p.x - 290) < 100 && p.y > 760 && p.y < 940) { bump.mug = 1; breaths.push({ x: 296 - GX, y: 640 - GY, r: 30, vr: 120, rate: 1.1, sq: 0.7, life: 1.4 }); sfx.tone({ f: 880, dur: 0.25, type: 'sine', vol: 0.09 }); sfx.noise({ f: 500, dur: 0.5, kind: 'lowpass', vol: 0.05, attack: 0.1 }); }
            else if (Math.abs(p.x - 456) < 100 && p.y > 800 && p.y < 940) { bump.mikan = 1; sfx.tone({ f: 330, to: 440, dur: 0.12, type: 'sine', vol: 0.13 }); }
            else if (p.x > 960 && p.x < 1310 && p.y > 830 && p.y < 940) { bump.rug = 1; sfx.noise({ f: 400, dur: 0.18, kind: 'lowpass', vol: 0.09 }); }
            else if (p.x < 128 || p.x > W - 128) { const s = sway[p.x < W / 2 ? 0 : 1]; s.y = p.y; s.a = 1; s.t = 0; sfx.noise({ f: 900, to: 400, dur: 0.35, kind: 'lowpass', vol: 0.07, attack: 0.05 }); }
            else { // 窓枠や台をとん、とすると、近くのしずくが落ちる
              sfx.tone({ f: 196, to: 165, dur: 0.12, type: 'sine', vol: 0.14 }); let n = 0; for (const d of drops) if (d.on && !d.slide && Math.abs(d.x - x) < 170 && n < 5) { d.wob = 1; d.wait = 0; d.hold = 4; n++; }
            }
          }
        },
        move(p) {
          const f = finger; if (!f.on) return; f.sp = Math.hypot(p.vx, p.vy); f.x = p.x - GX; f.y = p.y - GY; const ax = p.px - GX, ay = p.py - GY;
          if (Math.max(ax, f.x) < -BRUSH || Math.min(ax, f.x) > GW + BRUSH || Math.max(ay, f.y) < -BRUSH || Math.min(ay, f.y) > GH + BRUSH) return;
          rub(ax, ay, f.x, f.y); if (phase !== 'play') { poke.x = f.x; poke.a = Math.min(1, poke.a + 0.15); if (glints.length < 26 && f.x > 0 && f.x < GW) glints.push({ x: f.x + (api.rand() - 0.5) * 70, y: f.y + (api.rand() - 0.5) * 70, t: 0, d: 0.5 + api.rand() * 0.4 }); }
          if (p.y > KY - 130 && Math.abs(p.x - KX) < 60 && hop === 0 && hopV === 0) hopV = 160;
        },
        up(p) {
          const f = finger; if (!f.on) return; f.on = false; const sp = Math.hypot(p.vx, p.vy);
          if (sp > 700 && f.wet > 200 && f.run > 40) { // 勢いよくはなすと、しぶきが飛んで先のガラスにつく
            const n = 3 + Math.floor(Math.min(4, sp / 700)), ux = p.vx / sp, uy = p.vy / sp, v = Math.min(f.wet * 0.6, 1500) / n; f.wet *= 0.4;
            for (let i = 0; i < n && splash.length < 60; i++) { const a = (api.rand() - 0.5) * 0.9, s = 260 + api.rand() * Math.min(sp, 1800) * 0.3; splash.push({ x: f.x + ux * 50, y: f.y + uy * 50, vx: (ux * Math.cos(a) - uy * Math.sin(a)) * s, vy: (ux * Math.sin(a) + uy * Math.cos(a)) * s, t: 0, r: Math.cbrt(v * (0.5 + api.rand())), land: true, life: 0.16 + api.rand() * 0.2 }); }
            sfx.noise({ f: 2200, to: 900, dur: 0.12, kind: 'bandpass', vol: 0.04 });
          }
          shed(f.x, f.y, f.dx, f.dy); f.wet = 0;
        },
        hint() {
          if (phase === 'show' || (phase === 'breath' && clear > 0.5)) return null;
          // いちばん曇っている所を、ごしごしと往復する
          let best = -1, bx = 0, by = 0;
          for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { const x = 236 + i * 111, y = 158 + j * 100; let s = 0; for (let a = -2; a <= 2; a++) for (let b = -1.5; b <= 1.5; b++) s += fogAt(x + a * 84, y + b * 72); s = s / 20 - Math.abs(i - 2.6) * 0.012 - Math.abs(j - 2.4) * 0.02; if (s > best) { best = s; bx = x; by = y; } }
          const X = bx + GX, Y = by + GY; return { path: [[X - 118, Y - 92], [X + 132, Y - 88], [X - 176, Y - 38], [X + 180, Y - 14], [X - 168, Y + 34], [X + 150, Y + 62], [X - 96, Y + 100]].map(v => [Math.round(v[0]), Math.round(v[1])]), ms: 2400 };
        },
        state() { return { phase, clear: +clear.toFixed(3), drops: drops.length, sliding: drops.filter(d => d.slide).length, time: cur, shows, lit: house.filter(h => h.seen).length, walker: Math.round(walker.x), wiped: +effort.toFixed(3), t: +t.toFixed(1) }; },
        dispose() { rubS.stop(); },
      };
    },

    thumb(g, t) {
      const c = (x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }, u = t % 7, w = Math.min(1, u / 2.4), back = u > 5.4 ? smo((u - 5.4) / 1.6) : 0;
      // 白く曇ったガラスと、にじんだ灯り
      g.fillStyle = lg(g, 0, 0, 0, 210, '#dfe4f6', '#f3e9f1', '#e6edf9'); g.fillRect(0, 0, 300, 210);
      for (const [x, y, r] of [[62, 132, 36], [244, 124, 40], [226, 52, 26]]) { g.fillStyle = rg(g, x, y, r, 'rgba(255,198,104,.85)', 'rgba(255,198,120,0)'); g.fillRect(x - r, y - r, r * 2, r * 2); }
      // ふいた形の中に町
      g.save(); g.beginPath(); c(150, 106, 56 + Math.sin(t * 2) * 2); const N = 15, n = w * N; if (back < 1) for (let i = 0; i < N; i++) { const k = Math.min(1, Math.max(0, n - i)) * (1 - back); if (k > 0.02) c(150 + (i % 10 < 5 ? 1 : -1) * ((i % 5) * 22 - 44) * (i > 4 && i < 10 ? 1.25 : 1), 72 + i * 4.6, 32 * k); } g.clip();
      g.fillStyle = lg(g, 0, 30, 0, 140, '#22397f', '#5d6fc0', '#f3a7a4'); g.fillRect(0, 0, 300, 210); g.fillStyle = '#fff2bd'; oval(g, 172, 70, 12, 12);
      g.fillStyle = '#b9c9ee'; g.beginPath(); g.moveTo(30, 150); g.lineTo(100, 78); g.lineTo(136, 118); g.lineTo(186, 84); g.lineTo(270, 150); g.fill(); g.fillStyle = '#f2f6ff'; g.fillRect(30, 136, 240, 60);
      for (const [x, y, k, col] of [[102, 146, 36, '#d9614a'], [150, 150, 46, '#efb547'], [200, 146, 36, '#4f9f92']]) {
        g.fillStyle = col; g.fillRect(x - k / 2, y - k * 0.72, k, k * 0.72); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - k * 0.72, y - k * 0.6); g.lineTo(x, y - k * 1.36); g.lineTo(x + k * 0.72, y - k * 0.6); g.fill(); g.fillStyle = '#ffe07a'; g.fillRect(x - k * 0.22, y - k * 0.54, k * 0.44, k * 0.38);
      }
      g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 9; i++) c(70 + (i * 37) % 170, 50 + (i * 53 + t * 26) % 116, 2.8); g.fill(); g.restore();
      // 垂れるしずく
      for (let i = 0; i < 2; i++) { const v = (t * 0.36 + i * 0.5) % 1, x = 104 + i * 92, y = 164 + v * v * 30; g.fillStyle = i ? '#6c9fe0' : '#79aae6'; g.beginPath(); g.moveTo(x, y - 18); g.bezierCurveTo(x + 5, y - 8, x + 9, y - 3, x + 9, y + 3); g.arc(x, y + 3, 9, 0, Math.PI); g.bezierCurveTo(x - 9, y - 3, x - 5, y - 8, x, y - 18); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; oval(g, x - 3, y, 2.4, 3.6); }
      // 木の枠とカーテン
      g.strokeStyle = '#d2945c'; g.lineWidth = 22; g.strokeRect(8, 8, 284, 194); g.strokeStyle = 'rgba(110,60,30,.45)'; g.lineWidth = 3; g.strokeRect(19, 19, 262, 172);
      for (const d of [0, 1]) { g.save(); if (d) { g.translate(300, 0); g.scale(-1, 1); } const s = Math.sin(t * 1.3 + d) * 2; g.fillStyle = lg(g, 0, 0, 52, 0, '#b94d40', '#ea8f71', '#c9604b'); g.beginPath(); g.moveTo(0, 0); g.lineTo(58, 0); g.quadraticCurveTo(50 + s, 90, 18, 138); g.quadraticCurveTo(26, 176, 30 + s, 210); g.lineTo(0, 210); g.fill(); g.strokeStyle = '#fff0d6'; g.lineWidth = 4; g.beginPath(); g.moveTo(58, 0); g.quadraticCurveTo(50 + s, 90, 18, 138); g.quadraticCurveTo(26, 176, 30 + s, 210); g.stroke(); g.restore(); }
    },
  });
})();
