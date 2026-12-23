// 部屋02「虫めがねで小さな町をのぞく」
// 切り株の上の指先ほどの町を、大きな虫めがねでのぞく。同じ町を中心をそろえて約4.3倍に描き直している。
// 座標: 町も庭も舞台座標（1366×1024）。家や住人の細かい絵は「小単位」で描く（1小単位 = 0.22 舞台px）。
(() => {
  const TAU = Math.PI * 2, U = .22;
  const dice = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const stops = (q, c) => { c.forEach((v, i) => q.addColorStop(c.length < 2 ? 0 : i / (c.length - 1), v)); return q; };
  const lin = (g, x0, y0, x1, y1, ...c) => stops(g.createLinearGradient(x0, y0, x1, y1), c);
  const rad = (g, x, y, r, ...c) => stops(g.createRadialGradient(x, y, r * .04, x, y, r), c);
  const el = (g, x, y, rx, ry, f, rot = 0) => { if (f) g.fillStyle = f; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  const bow = (g, c, w, x0, y0, cx, cy, x1, y1) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
  // 点をなめらかにつなぐ道
  const curve = (g, p, close) => {
    const n = p.length; g.beginPath();
    if (close) { g.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); for (let i = 0; i < n; i++) { const q = p[(i + 1) % n]; g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); } g.closePath(); }
    else { g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); g.lineTo(p[n - 1][0], p[n - 1][1]); }
  };
  const tex = (g, K, kind, x, y, w, h, a, s = .22) => { g.save(); g.scale(s, s); K.texture(g, kind, x / s, y / s, w / s, h / s, a); g.restore(); };

  /* ================= 小さな家（小単位。原点は地面の中央） ================= */
  function windowAt(g, K, x, y, r, frame) { // 丸窓（中で住人が顔を出す）
    el(g, x, y + 3, r + 7, r + 7, K.tone(frame, -.42)); el(g, x, y, r + 6, r + 6, lin(g, x - r, y - r, x + r, y + r, K.tone(frame, .42), frame, K.tone(frame, -.22)));
    el(g, x, y, r, r, rad(g, x - r * .2, y + r * .3, r * 1.3, '#fff3bf', '#ffd98a', '#e9a45c'));
    g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); // カーテン
    for (const d of [-1, 1]) { g.fillStyle = 'rgba(255,255,255,.82)'; g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + d * r * .5, y - r * .3, x + d * r * .74, y + r * .5); g.lineTo(x + d * r * 1.2, y + r * .4); g.lineTo(x + d * r, y - r * 1.2); g.fill(); }
    g.fillStyle = 'rgba(90,45,40,.22)'; g.beginPath(); g.ellipse(x, y - r * 1.05, r * 1.1, r * .5, 0, 0, TAU); g.fill(); g.restore();
  }
  function flowerBox(g, K, x, y, w, seed) {
    const r = dice(seed), C = ['#ff8fa8', '#ffd45e', '#fff4f0', '#c9a2f4', '#ff9d5c']; K.block(g, x - w / 2, y, w, 12, 5, '#b57a49');
    for (let i = 0; i < 9; i++) el(g, x - w / 2 + 5 + i * (w - 10) / 8, y - 1 - r() * 5, 6, 5, i % 2 ? '#6fb24b' : '#8ecb5c');
    for (let i = 0; i < 6; i++) { const px = x - w / 2 + 6 + i * (w - 12) / 5, py = y - 6 - r() * 6; el(g, px, py, 5, 5, C[Math.floor(r() * 5)]); el(g, px, py, 1.8, 1.8, '#fff3b0'); }
  }
  function doorAt(g, K, x, y, w, h, c) {
    const p = (k) => { g.beginPath(); g.moveTo(x - w / 2 - k, y); g.lineTo(x - w / 2 - k, y - h * .55); g.quadraticCurveTo(x - w / 2 - k, y - h - k, x, y - h - k); g.quadraticCurveTo(x + w / 2 + k, y - h - k, x + w / 2 + k, y - h * .55); g.lineTo(x + w / 2 + k, y); g.closePath(); };
    g.fillStyle = K.tone(c, -.4); p(5); g.fill(); g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, K.tone(c, .28), c, K.tone(c, -.2)); p(0); g.fill();
    g.strokeStyle = 'rgba(70,30,20,.3)'; g.lineWidth = 1.8; for (const d of [-.2, .18]) { g.beginPath(); g.moveTo(x + w * d, y - 1); g.lineTo(x + w * d, y - h * .92); g.stroke(); }
    el(g, x + w * .3, y - h * .42, 3.2, 3.2, '#ffd66b'); el(g, x, y + 3, w * .72, 5, '#cdb394');
  }
  const capShade = (g, x, y, w) => { g.fillStyle = lin(g, 0, y, 0, y + 34, 'rgba(110,55,60,.42)', 'rgba(110,55,60,0)'); g.fillRect(x - w / 2, y, w, 34); };
  // きのこの家
  function mushHouse(g, K, o = {}) {
    const cap = o.cap || '#ee5449', { tone } = K;
    const stem = () => { g.beginPath(); g.moveTo(-84, 0); g.bezierCurveTo(-94, -46, -72, -92, -64, -132); g.lineTo(64, -132); g.bezierCurveTo(72, -92, 94, -46, 84, 0); g.quadraticCurveTo(0, 16, -84, 0); g.closePath(); };
    g.fillStyle = lin(g, -86, 0, 88, 0, '#fffdf4', '#fdf1da', '#ecd0a6', '#c89f7c'); stem(); g.fill();
    g.save(); stem(); g.clip(); g.strokeStyle = 'rgba(170,115,70,.2)'; g.lineWidth = 2.4; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 9, -132); g.quadraticCurveTo(i * 9 + i, -70, i * 13.4, 8); g.stroke(); } capShade(g, 0, -122, 190); g.restore();
    doorAt(g, K, -44, 4, 40, 66, o.door || '#a8653a'); windowAt(g, K, 30, -58, o.win || 33, o.frame || '#b87845'); if (o.box !== 0) flowerBox(g, K, 30, -22, 66, 3);
    const top = () => { g.beginPath(); g.moveTo(-146, -126); g.bezierCurveTo(-150, -206, -78, -254, 0, -254); g.bezierCurveTo(78, -254, 150, -206, 146, -126); g.bezierCurveTo(120, -108, 60, -98, 0, -98); g.bezierCurveTo(-60, -98, -120, -108, -146, -126); g.closePath(); };
    g.save(); g.translate(0, 5); g.fillStyle = tone(cap, -.42); top(); g.fill(); g.restore(); g.fillStyle = rad(g, -46, -216, 230, tone(cap, .5), tone(cap, .12), cap, tone(cap, -.3)); top(); g.fill();
    g.save(); top(); g.clip(); for (const [x, y, a, b, q] of [[-20, -206, 30, 22, 0], [62, -192, 21, 17, .3], [-86, -168, 21, 18, -.4], [14, -142, 27, 17, 0], [108, -140, 18, 20, .4], [-126, -122, 16, 13, -.2], [-46, -118, 13, 8, 0], [70, -112, 15, 9, .1], [22, -248, 18, 7, 0]]) { el(g, x + 1.5, y + 3, a, b, tone(cap, -.3), q); el(g, x, y, a, b, lin(g, x - a, y - b, x + a, y + b, '#ffffff', '#fff3e4', '#eccfc0'), q); }
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 7; g.beginPath(); g.moveTo(-126, -158); g.bezierCurveTo(-116, -206, -70, -238, -20, -243); g.stroke(); g.fillStyle = lin(g, 0, -150, 0, -98, 'rgba(90,20,60,0)', 'rgba(90,20,60,.3)'); g.fillRect(-150, -150, 300, 56); g.restore();
  }
  // どんぐりの家
  function acornHouse(g, K, o = {}) {
    const c = o.c || '#dc9a56', { tone } = K;
    const body = () => { g.beginPath(); g.moveTo(-88, -132); g.bezierCurveTo(-104, -70, -84, -6, -40, 4); g.quadraticCurveTo(0, 12, 40, 4); g.bezierCurveTo(84, -6, 104, -70, 88, -132); g.closePath(); };
    g.fillStyle = rad(g, -38, -96, 170, tone(c, .55), tone(c, .12), c, tone(c, -.32)); body(); g.fill(); g.save(); body(); g.clip(); g.strokeStyle = 'rgba(110,55,20,.16)'; g.lineWidth = 3; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 17, -136); g.quadraticCurveTo(i * 20, -60, i * 9, 12); g.stroke(); } capShade(g, 0, -122, 210); g.restore();
    doorAt(g, K, -36, 4, 40, 66, o.door || '#8a5136'); windowAt(g, K, 36, -60, 33, o.frame || '#8d5a3a'); flowerBox(g, K, 36, -24, 62, 8);
    line(g, '#7a4d30', 13, 4, -206, 8, -238, 22, -252); line(g, 'rgba(255,220,170,.35)', 4, 1, -208, 5, -238, 18, -250); K.leaf(g, 16, -246, 58, -.35, '#7dc152'); K.leaf(g, 12, -238, 40, -2.7, '#93d060');
    const top = () => { g.beginPath(); g.moveTo(-116, -120); g.bezierCurveTo(-122, -180, -66, -214, 0, -214); g.bezierCurveTo(66, -214, 122, -180, 116, -120); g.bezierCurveTo(70, -98, -70, -98, -116, -120); g.closePath(); };
    g.fillStyle = rad(g, -40, -180, 190, '#c58e5e', '#9a6640', '#77492f', '#573023'); top(); g.fill(); g.save(); top(); g.clip();
    for (let r = 0; r < 6; r++) for (let i = -7; i <= 7; i++) { const y = -206 + r * 19, x = (i + (r % 2) * .5) * 21; g.strokeStyle = 'rgba(60,28,18,.42)'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 11.5, .1, Math.PI - .1); g.stroke(); g.strokeStyle = 'rgba(255,220,170,.28)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 2.5, 11, .3, Math.PI - .5); g.stroke(); } g.restore();
  }
  // つりがね花の屋根の石の家
  function bellHouse(g, K, o = {}) {
    const c = o.c || '#6fb0ee', { tone } = K, r = dice(o.seed || 5);
    const wall = () => { g.beginPath(); g.moveTo(-86, 2); g.quadraticCurveTo(-92, -70, -78, -130); g.lineTo(78, -130); g.quadraticCurveTo(92, -70, 86, 2); g.quadraticCurveTo(0, 14, -86, 2); g.closePath(); };
    g.fillStyle = lin(g, -86, 0, 88, 0, '#f3ebe6', '#dccfd2', '#b3a3b5'); wall(); g.fill(); g.save(); wall(); g.clip();
    for (let y = 0; y < 6; y++) for (let i = -4; i <= 4; i++) { const x = (i + (y % 2) * .5) * 25 + r() * 4, q = ['#efe3dc', '#dccdd2', '#cdbecb', '#f6eee6', '#d9d3dd'][Math.floor(r() * 5)]; g.fillStyle = 'rgba(80,55,85,.3)'; K.rr(g, x - 12, -8 - y * 21, 24, 19, 8); g.fill(); g.fillStyle = q; K.rr(g, x - 12, -10 - y * 21, 23, 18, 8); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; K.rr(g, x - 9, -9 - y * 21, 13, 4, 2); g.fill(); }
    g.fillStyle = lin(g, -86, 0, 88, 0, 'rgba(255,255,255,.2)', 'rgba(90,50,100,0)', 'rgba(90,50,100,.26)'); g.fillRect(-100, -140, 200, 160); capShade(g, 0, -120, 200); g.restore();
    doorAt(g, K, -42, 4, 40, 66, o.door || '#d98a4e'); windowAt(g, K, 32, -58, 33, o.frame || '#e8d9c4'); flowerBox(g, K, 32, -22, 64, 12);
    line(g, '#6aa648', 9, 0, -262, 3, -286, 22, -300); el(g, 0, -262, 22, 9, '#79b552');
    const top = () => { g.beginPath(); g.moveTo(0, -270); g.bezierCurveTo(52, -266, 74, -196, 132, -132); g.quadraticCurveTo(118, -104, 88, -118); g.quadraticCurveTo(66, -92, 34, -112); g.quadraticCurveTo(0, -84, -34, -112); g.quadraticCurveTo(-66, -92, -88, -118); g.quadraticCurveTo(-118, -104, -132, -132); g.bezierCurveTo(-74, -196, -52, -266, 0, -270); g.closePath(); };
    g.save(); g.translate(0, 5); g.fillStyle = tone(c, -.42); top(); g.fill(); g.restore(); g.fillStyle = rad(g, -36, -210, 210, tone(c, .62), tone(c, .18), c, tone(c, -.3)); top(); g.fill(); g.save(); top(); g.clip();
    for (const [x, w] of [[-88, 5], [-34, 5], [34, 5], [88, 5]]) { g.strokeStyle = K.alpha(tone(c, -.35), .5); g.lineWidth = w; g.beginPath(); g.moveTo(x * .1, -266); g.quadraticCurveTo(x * .55, -190, x, -112); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x * .1 - 4, -266); g.quadraticCurveTo(x * .55 - 5, -190, x - 5, -112); g.stroke(); }
    g.restore();
  }
  // いちごの家
  function berryHouse(g, K, o = {}) {
    const c = o.c || '#f25668', { tone } = K;
    const body = () => { g.beginPath(); g.moveTo(-104, -128); g.bezierCurveTo(-126, -60, -70, 6, 0, 8); g.bezierCurveTo(70, 6, 126, -60, 104, -128); g.bezierCurveTo(92, -190, -92, -190, -104, -128); g.closePath(); };
    g.fillStyle = rad(g, -42, -112, 180, tone(c, .55), tone(c, .1), c, tone(c, -.3)); body(); g.fill(); g.save(); body(); g.clip();
    for (let r = 0; r < 7; r++) for (let i = -4; i <= 4; i++) { const x = (i + (r % 2) * .5) * 29, y = -156 + r * 25; el(g, x, y + 1.6, 3.6, 5.4, tone(c, -.35)); el(g, x, y, 3.2, 4.8, '#ffe9a0'); } g.restore();
    doorAt(g, K, -36, 5, 40, 64, o.door || '#f7e2b8'); windowAt(g, K, 34, -62, 33, o.frame || '#f7e2b8');
    line(g, '#5d9a3c', 11, 0, -180, -4, -208, 10, -224); for (const [a, l] of [[-2.9, 104], [-.24, 104], [2.62, 96], [.52, 96], [2.05, 74], [1.1, 74], [-2.2, 52], [-.9, 52]]) K.leaf(g, 0, -178, l, a, '#6fb648', .26); el(g, 0, -180, 17, 8, '#8bcb5b');
  }
  const HOUSE = { mush: mushHouse, acorn: acornHouse, bell: bellHouse, berry: berryHouse };

  /* ================= 虫めがね（原点はガラスの中心、柄は真下へ） ================= */
  function lensFrame(g, K, R, L) {
    const { rr } = K, y0 = R + 13;
    // 柄
    g.fillStyle = lin(g, -17, 0, 17, 0, '#fff0bd', '#e5b552', '#b97c2c', '#8a5424'); rr(g, -15, y0 - 4, 30, 34, 7); g.fill();
    const h = () => { g.beginPath(); g.moveTo(-17, y0 + 26); g.bezierCurveTo(-26, y0 + 60, -25, y0 + L * .55, -31, y0 + L - 40); g.bezierCurveTo(-34, y0 + L + 4, 34, y0 + L + 4, 31, y0 + L - 40); g.bezierCurveTo(25, y0 + L * .55, 26, y0 + 60, 17, y0 + 26); g.closePath(); };
    g.fillStyle = lin(g, -32, 0, 32, 0, '#e7a765', '#d08544', '#a85c2e', '#74381f'); h(); g.fill();
    g.save(); h(); g.clip(); g.strokeStyle = 'rgba(90,40,15,.28)'; g.lineWidth = 2; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 5, y0 + 20); g.bezierCurveTo(i * 9, y0 + 70, i * 6 + 3, y0 + L * .6, i * 9, y0 + L); g.stroke(); } g.fillStyle = 'rgba(255,240,205,.5)'; g.beginPath(); g.ellipse(-13, y0 + L * .55, 4.5, L * .32, .03, 0, TAU); g.fill(); g.restore();
    g.fillStyle = lin(g, -20, 0, 20, 0, '#fff3c4', '#edbf5c', '#b97c2c', '#8a5424'); rr(g, -20, y0 + 22, 40, 12, 6); g.fill();
    // わく
    const ring = (r, w, f) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); };
    ring(R + 8, 25, '#7b4a22'); ring(R + 8, 21, lin(g, -R * .8, -R * .8, R * .75, R * .85, '#fff2bd', '#f3cb68', '#cf9237', '#f5d27a', '#a4662a', '#e7b454'));
    ring(R + 14, 2.6, 'rgba(255,252,226,.75)'); ring(R - 1, 3.4, 'rgba(96,54,20,.62)');
    g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, R + 8, -2.62, -1.95); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(0, 0, R + 8, -1.86, -1.78); g.stroke();
  }

  TOYBOX.room({
    id: '02', slug: 'mushimegane', accent: '#e7a33c',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, easeOut, easeBack, tone, mix, alpha, rr, sfx } = api, K = api;
      const CX = 690, CY = 492, RX = 548, RY = 272, SIDE = 128;            // 切り株の上面
      const onDisc = (x, y, k = 1) => ((x - CX) / (RX * k)) ** 2 + ((y - CY) / (RY * k)) ** 2 < 1;

      /* ================= 動かない世界（描く物の一覧。肉眼用にも、レンズ用の細かい焼き込みにも同じ物を使う） ================= */
      const D = [];
      const add = (x0, y0, x1, y1, f, fine) => D.push({ x0, y0, x1, y1, f, fine: !!fine });
      const paint = (g, x0, y0, x1, y1, fine) => { for (const d of D) if ((fine || !d.fine) && d.x1 > x0 && d.x0 < x1 && d.y1 > y0 && d.y0 < y1) { g.save(); d.f(g, fine); g.restore(); } };
      const at = (x, y, s, w, h, f, fine) => add(x - w * s * U, y - h * s * U, x + w * s * U, y + h * s * U * .4, g => { g.translate(x, y); g.scale(U * s, U * s); f(g); }, fine);
      const all = f => add(-9999, -9999, 9999, 9999, f);

      /* ---- 遠くの庭（小さく描いて引きのばし、ぼけに見せる） ---- */
      const far0 = api.layer(1846, 460, g => {
        g.translate(240, 60); g.fillStyle = lin(g, 0, -60, 0, 400, '#f3f3b4', '#cfe58f', '#9ed06b', '#7fbb52'); g.fillRect(-240, -60, 1846, 460); const r = dice(71);
        for (let i = 0; i < 90; i++) { const x = -240 + r() * 1846, y = -60 + r() * 300, q = 30 + r() * 80; el(g, x, y, q, q * .8, ['rgba(74,146,70,.35)', 'rgba(214,240,140,.5)', 'rgba(120,186,84,.45)', 'rgba(247,250,190,.45)'][Math.floor(r() * 4)]); }
        for (const [x, w, c] of [[205, 74, '#8d6a4c'], [1010, 56, '#9a7856'], [560, 40, '#a58a64']]) { g.fillStyle = lin(g, x, 0, x + w, 0, tone(c, .4), c, tone(c, -.3)); g.fillRect(x, -60, w, 250); }
        // じょうろと植木ばち（庭の大きさが分かるように）
        g.fillStyle = lin(g, 1160, 0, 1390, 0, '#f0a27a', '#d97450', '#a34e3f'); g.beginPath(); g.moveTo(1170, 20); g.lineTo(1385, 20); g.lineTo(1352, 230); g.lineTo(1206, 230); g.fill(); g.fillStyle = '#e88b66'; g.fillRect(1156, -4, 244, 44); for (let i = 0; i < 26; i++) el(g, 1180 + r() * 200, -50 + r() * 54, 20 + r() * 16, 18, r() < .5 ? '#4f9c47' : '#8fcb58'); for (let i = 0; i < 12; i++) el(g, 1180 + r() * 200, -56 + r() * 50, 15, 14, ['#ff7d92', '#ffb3c4', '#fff0ee'][i % 3]);
        g.fillStyle = lin(g, 360, 0, 520, 0, '#bfe9ea', '#6fc0cf', '#3f8ea6'); g.fillRect(372, 40, 130, 160); g.strokeStyle = '#59acbe'; g.lineWidth = 17; g.beginPath(); g.moveTo(376, 150); g.lineTo(296, 66); g.stroke(); g.beginPath(); g.arc(508, 116, 46, -1.3, 1.4); g.stroke(); el(g, 292, 62, 26, 16, '#8fd2dc', .8);
        for (let i = 0; i < 60; i++) { const x = -240 + r() * 1846, y = 60 + r() * 150; el(g, x, y, 13 + r() * 13, 12 + r() * 10, ['#ff9fb4', '#fff6ea', '#ffd75e', '#d3adf5', '#ff8d75'][Math.floor(r() * 5)]); }
        g.fillStyle = rad(g, 40, -70, 620, 'rgba(255,252,214,.95)', 'rgba(255,246,180,.5)', 'rgba(255,246,180,0)'); g.fillRect(-240, -60, 1846, 460);
      }, .075);
      const far = api.layer(1846, 460, g => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(far0, 0, 0, 1846, 460); }, .3);
      all(g => { g.imageSmoothingQuality = 'high'; g.drawImage(far, -240, -60, 1846, 460); });
      { const r = dice(9), B = []; for (let i = 0; i < 46; i++) B.push([-200 + r() * 1760, -40 + r() * 230, 10 + r() * 34, r(), Math.floor(r() * 3)]);
        add(-240, -60, 1606, 260, g => { for (const [x, y, q, a, c] of B) { const C = ['255,252,205', '255,232,170', '226,255,190'][c]; g.fillStyle = `rgba(${C},${.10 + a * .16})`; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); g.strokeStyle = `rgba(${C},${.2 + a * .2})`; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, q - 1, 0, TAU); g.stroke(); } }); }

      /* ---- 庭のコケ ---- */
      all(g => {
        const r = dice(3), p = [[-260, 1100], [-260, 262]]; for (let x = -240; x <= 1640; x += 40) p.push([x, 250 + Math.sin(x * .011) * 16 + r() * 16]); p.push([1660, 1100]);
        g.fillStyle = lin(g, 0, 236, 0, 1084, '#c6de78', '#98c95c', '#6cad4b', '#4b9043', '#35753c'); curve(g, p, true); g.fill();
      });
      { const r = dice(17), M = []; for (let i = 0; i < 260; i++) { const y = 262 + Math.pow(r(), .8) * 820; M.push([-240 + r() * 1846, y, (14 + r() * 40) * (.5 + (y - 200) / 700), r()]); } M.sort((a, b) => a[1] - b[1]);
        for (const [x, y, q, a] of M) add(x - q * 1.2, y - q, x + q * 1.2, y + q, g => { K.shadow(g, x + q * .1, y + q * .34, q * 1.15, q * .62, .34, '#1d5230'); K.glow(g, x - q * .12, y - q * .12, q * 1.2, a < .5 ? '#c9e873' : '#9ed65c', .5, false); }); }
      all(g => K.texture(g, 'grass', -240, 250, 1846, 840, .8));
      add(-240, 240, 1606, 1084, g => { K.texture(g, 'grass', 0, 0, 1, 1, 0); tex(g, K, 'grass', -240, 262, 1846, 822, .6); }, true);
      { const r = dice(23); // 遠くの草むら（町のうしろ）
        for (let i = 0; i < 150; i++) { const x = -230 + i * 12.4 + r() * 10, y = 268 + r() * 34, l = 16 + r() * 30, a = (r() - .5) * .9, c = ['#7fbf4e', '#a4d663', '#5da548', '#c3e279'][Math.floor(r() * 4)]; if (Math.abs(x - CX) > RX * .82) add(x - 30, y - 50, x + 30, y + 4, g => bow(g, c, 3.4, x, y, x + a * l * .3, y - l * .6, x + a * l, y - l)); }
      }

      /* ---- 切り株 ---- */
      const rimPt = (a, k = 0, dy = 0) => [CX + Math.cos(a) * (RX + 9 + k), CY + dy + Math.sin(a) * (RY + 8 + k * .4)];
      add(-60, 420, 1450, 1010, g => { K.shadow(g, CX + 46, CY + SIDE + 150, RX * 1.32, 230, .62, '#123c26'); K.shadow(g, CX + 30, CY + SIDE + 110, RX * 1.16, RY * .98, .55, '#0f3020'); });
      const root = a => { const q = Math.pow(Math.abs(Math.sin(a * 3.5 + .6)), 3); return 6 + q * 44; };
      const barkPath = g => { g.beginPath(); let q = rimPt(Math.PI); g.moveTo(q[0], q[1]); for (let i = 0; i <= 60; i++) { const a = Math.PI - i / 60 * Math.PI, k = root(a); q = rimPt(a, k, SIDE + k * .34); g.lineTo(q[0], q[1]); } q = rimPt(0); g.lineTo(q[0], q[1]); g.closePath(); };
      add(CX - RX - 90, CY - 30, CX + RX + 90, CY + RY + SIDE + 60, (g, fine) => {
        g.fillStyle = lin(g, CX - RX - 20, 0, CX + RX + 20, 0, '#d9ad77', '#bd8755', '#9a663f', '#744834', '#533239'); barkPath(g); g.fill(); g.save(); barkPath(g); g.clip(); const r = dice(31);
        for (let i = 0; i < (fine ? 420 : 170); i++) { const N = fine ? 420 : 170, a = Math.PI - (i + r()) / N * Math.PI, k = root(a), t0 = rimPt(a, 0, -4), t1 = rimPt(a, k, SIDE + 12 + k * .3), w = (fine ? .6 + r() * r() * 5 : 2 + r() * 6) * (.35 + Math.sin(a) * .75), m = (r() - .5) * 16, dark = r() < .55; g.strokeStyle = dark ? `rgba(52,24,26,${.18 + r() * .28})` : `rgba(255,220,165,${.12 + r() * .24})`; g.lineWidth = w; g.lineCap = 'round'; const s0 = r() * .3, s1 = .6 + r() * .45; g.beginPath(); g.moveTo(lerp(t0[0], t1[0], s0), lerp(t0[1], t1[1], s0)); g.bezierCurveTo(lerp(t0[0], t1[0], .4) + m, lerp(t0[1], t1[1], .4), lerp(t0[0], t1[0], .6) - m, lerp(t0[1], t1[1], .6), lerp(t0[0], t1[0], s1), lerp(t0[1], t1[1], s1)); g.stroke(); }
        g.translate(CX, CY); g.rotate(Math.PI / 2); K.texture(g, 'wood', -700, -700, 1400, 1400, .55); if (fine) tex(g, K, 'wood', -700, -700, 1400, 1400, .7); g.restore();
        g.save(); barkPath(g); g.clip(); for (let i = 0; i < 7; i++) { g.strokeStyle = 'rgba(48,22,30,.11)'; g.lineWidth = 12 + i * 11; g.beginPath(); g.ellipse(CX, CY + 6, RX + 9, RY + 8, 0, -.4, Math.PI + .4); g.stroke(); g.strokeStyle = 'rgba(24,58,34,.12)'; g.lineWidth = 10 + i * 15; g.beginPath(); g.ellipse(CX, CY + SIDE + 40, RX + 52, RY + 20, 0, -.3, Math.PI + .3); g.stroke(); }
        const q = dice(37); for (const [a, w, h] of [[2.86, 70, 66], [2.3, 90, 40], [1.95, 40, 58], [1.28, 110, 34], [.62, 80, 62], [.22, 60, 50]]) { const c = rimPt(a, 0, -4); for (let i = 0; i < 46; i++) { const u = (q() - .5) * 2, x = c[0] + u * w, e = ((x - CX) / (RX + 9)), y0 = Math.abs(e) < 1 ? CY + Math.sqrt(1 - e * e) * (RY + 8) : c[1], y = y0 + q() * h * (1 - u * u), z = 4 + q() * 6; el(g, x + 1, y + 2.4, z, z * .8, 'rgba(38,70,34,.7)'); el(g, x, y, z, z * .76, ['#7dbb4c', '#a2d25e', '#64a745'][i % 3]); el(g, x - z * .25, y - z * .25, z * .5, z * .34, 'rgba(232,250,170,.55)'); } }
        for (const [x, y, z] of [[214, 736, 20], [236, 756, 15], [1096, 772, 19], [1074, 790, 13], [640, 838, 16], [664, 850, 11]]) { K.shadow(g, x, y + z * .5, z * 1.3, z * .6, .5); g.fillStyle = lin(g, x, y - z * .6, x, y + z * .3, '#fff0c6', '#ffb765', '#d9763c'); g.beginPath(); g.moveTo(x - z, y + z * .16); g.bezierCurveTo(x - z, y - z * .8, x + z, y - z * .8, x + z, y + z * .16); g.quadraticCurveTo(x, y + z * .5, x - z, y + z * .16); g.fill(); bow(g, '#fff6dc', 1.6, x - z * .9, y + z * .2, x, y + z * .5, x + z * .9, y + z * .2); } g.restore();
      });
      const wobble = a => 1 + .010 * Math.sin(a * 3 + 1) + .008 * Math.sin(a * 5 + 2.2) + .005 * Math.sin(a * 9);
      const ringPath = (g, f, ox = 0, oy = 0) => { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, k = f * (1 + (wobble(a) - 1) * (2.2 - f)); g.lineTo(CX + ox * (1 - f) + Math.cos(a) * RX * k, CY + oy * (1 - f) + Math.sin(a) * RY * k); } g.closePath(); };
      add(CX - RX - 20, CY - RY - 20, CX + RX + 20, CY + RY + 20, (g, fine) => {
        g.fillStyle = lin(g, CX - RX, CY - RY, CX + RX, CY + RY, '#c99a68', '#8f5d3c', '#6b4031'); g.beginPath(); g.ellipse(CX, CY, RX + 11, RY + 9, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,226,175,.5)'; g.lineWidth = 3; g.beginPath(); g.ellipse(CX, CY, RX + 9, RY + 7, 0, 0, TAU); g.stroke();
        g.fillStyle = rad(g, CX - 170, CY - 110, 760, '#fff3d0', '#fbe3b0', '#f0cb8b', '#dca866', '#c18a50'); ringPath(g, 1); g.fill(); g.save(); ringPath(g, 1); g.clip(); const r = dice(5);
        for (let i = 1; i < (fine ? 58 : 27); i++) { const f = fine ? i / 58 : i / 27; g.strokeStyle = i % 3 ? `rgba(176,112,52,${.16 + r() * .16})` : `rgba(150,86,38,${.26 + r() * .14})`; g.lineWidth = fine ? .5 + r() * 1.1 : 1 + r() * 2.2; ringPath(g, f, -50, -24); g.stroke(); }
        for (const a of [.5, 1.25, 2.3, 3.5, 4.4, 5.5]) { const x = CX + Math.cos(a) * RX, y = CY + Math.sin(a) * RY, u = .68 + (a % .2); g.fillStyle = 'rgba(105,56,28,.5)'; g.beginPath(); g.moveTo(x + 5, y); g.quadraticCurveTo(lerp(CX, x, .85) + 4, lerp(CY, y, .85) + 5, lerp(CX, x, u), lerp(CY, y, u)); g.quadraticCurveTo(lerp(CX, x, .85) - 4, lerp(CY, y, .85) - 3, x - 8, y - 5); g.fill(); }
        K.texture(g, 'wood', CX - RX, CY - RY, RX * 2, RY * 2, .5); if (fine) tex(g, K, 'paper', CX - RX, CY - RY, RX * 2, RY * 2, .8); g.strokeStyle = 'rgba(110,58,30,.38)'; g.lineWidth = 12; ringPath(g, 1); g.stroke(); g.restore();
      });

      /* ---- 町のコケの庭 ---- */
      const LAWN = [[318, 352, 150, 74], [1020, 340, 128, 70], [1080, 578, 118, 82], [285, 588, 128, 78], [630, 280, 210, 52], [925, 646, 118, 66], [690, 470, 142, 80], [470, 470, 74, 48], [800, 700, 96, 42], [1140, 450, 70, 58], [220, 460, 66, 60], [470, 690, 90, 40], [566, 394, 62, 36], [562, 622, 62, 32], [1036, 470, 52, 34]];
      LAWN.forEach(([x, y, a, b], n) => add(x - a * 1.3, y - b * 1.3, x + a * 1.3, y + b * 1.4, (g, fine) => {
        const r = dice(100 + n), P = [], N = 15; for (let i = 0; i < N; i++) { const q = i / N * TAU, k = .86 + r() * .26; P.push([x + Math.cos(q) * a * k, y + Math.sin(q) * b * k]); }
        g.save(); ringPath(g, .995); g.clip(); g.save(); g.translate(5, 9); g.fillStyle = 'rgba(90,48,30,.36)'; curve(g, P, true); g.fill(); g.restore(); g.save(); g.translate(0, 5); g.fillStyle = '#4a8a3b'; curve(g, P, true); g.fill(); g.restore();
        g.fillStyle = lin(g, x - a, y - b, x + a * .6, y + b, '#d3ec86', '#a5d763', '#7ec04f'); curve(g, P, true); g.fill(); g.save(); curve(g, P, true); g.clip(); K.texture(g, 'grass', x - a * 1.3, y - b * 1.3, a * 2.6, b * 2.6, .55); if (fine) tex(g, K, 'grass', x - a * 1.3, y - b * 1.3, a * 2.6, b * 2.6, .85, .3); g.restore();
        const E = 54; for (let i = 0; i < E; i++) { const q = i / E * TAU, m = P[Math.floor(i / E * N) % N], m2 = P[(Math.floor(i / E * N) + 1) % N], u = (i / E * N) % 1, px = lerp(m[0], m2[0], u), py = lerp(m[1], m2[1], u), s = 3 + r() * 4; el(g, lerp(x, px, .955), lerp(y, py, .955) + 1.8, s, s * .74, '#5c9f43', 0); el(g, lerp(x, px, .955) - .6, lerp(y, py, .955), s * .92, s * .66, r() < .5 ? '#b4df6c' : '#94cd57'); }
        g.restore();
      }));

      /* ---- 道・広場 ---- */
      const ROAD = [ // それぞれの家 → 広場
        [[322, 372], [372, 398], [440, 402], [530, 438], [620, 470]],
        [[1010, 362], [950, 392], [905, 420], [850, 428], [790, 436], [752, 456]],
        [[1062, 600], [1010, 560], [955, 486], [905, 440], [850, 428], [790, 436], [752, 456]],
        [[300, 606], [372, 590], [446, 560], [540, 520], [622, 492]],
        [[628, 648], [640, 610], [668, 560], [686, 512]],
      ];
      const roadLen = ROAD.map(p => { let s = 0; const L = [0]; for (let i = 1; i < p.length; i++) L.push(s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return L; });
      const along = (n, u, out) => { const p = ROAD[n], L = roadLen[n], d = clamp(u, 0, 1) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const q = (d - L[i - 1]) / (L[i] - L[i - 1]); out[0] = lerp(p[i - 1][0], p[i][0], q); out[1] = lerp(p[i - 1][1], p[i][1], q); return out; };
      ROAD.forEach((p, n) => { const X = p.map(q => q[0]), Y = p.map(q => q[1]); add(Math.min(...X) - 22, Math.min(...Y) - 20, Math.max(...X) + 22, Math.max(...Y) + 20, g => { g.lineCap = g.lineJoin = 'round'; for (const [w, c, dy] of [[25, 'rgba(110,70,40,.35)', 2.5], [22, '#e6cd9c', 0], [18, '#f6e4ba', -.6]]) { g.strokeStyle = c; g.lineWidth = w; g.save(); g.translate(0, dy); curve(g, p); g.stroke(); g.restore(); } }); });
      const stone = (g, x, y, a, b, c, q) => { el(g, x + .3, y + .9, a, b, 'rgba(95,65,60,.5)', q); el(g, x, y, a, b, c, q); el(g, x - a * .22, y - b * .28, a * .55, b * .4, 'rgba(255,255,255,.42)', q); };
      { const r = dice(44), C = ['#e9d8bd', '#d9c4b4', '#f3e7cf', '#cfc0c4', '#e6c9a8'], o = [0, 0];
        ROAD.forEach((p, n) => { const L = roadLen[n][p.length - 1]; for (let d = 6; d < L; d += 5.4) for (const k of [-1, 0, 1]) { along(n, d / L, o); const x = o[0] + (r() - .5) * 2.4 + k * 1.4, y = o[1] + k * 5.6 + (r() - .5) * 1.6, a = 2 + r() * 1.1, q = (r() - .5) * .5, c = C[Math.floor(r() * 5)]; add(x - 5, y - 5, x + 5, y + 5, g => stone(g, x, y, a, a * .72, c, q)); } });
        add(560, 390, 830, 570, g => { K.shadow(g, 692, 482, 104, 64, .4, '#4b3a24'); el(g, 690, 479, 92, 55, '#b99a74'); el(g, 690, 477, 91, 54, lin(g, 610, 430, 760, 530, '#fbefcf', '#ecd5a8', '#d8b888')); });
        for (let k = 1; k <= 7; k++) { const N = 6 + k * 7; for (let i = 0; i < N; i++) { const a = (i + (k % 2) * .5) / N * TAU, x = 690 + Math.cos(a) * k * 11.7, y = 477 + Math.sin(a) * k * 6.95, c = k === 7 ? '#f0b79c' : k === 4 ? '#f7d59a' : C[Math.floor(r() * 5)]; add(x - 6, y - 5, x + 6, y + 5, g => stone(g, x, y, 4.6, 2.7, c, 0)); } } }

      /* ---- 小川・池・滝 ---- */
      const RIVER = [[902, 226], [884, 296], [866, 368], [848, 436], [824, 520], [776, 592], [708, 652], [622, 700], [548, 722], [500, 746]];
      const river = (g, w, c, dx = 0, dy = 0) => { g.save(); g.translate(dx, dy); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.lineWidth = w; curve(g, RIVER); g.stroke(); g.restore(); };
      const pond = (g, k, c, dy = 0) => el(g, 616, 700 + dy, 96 + k, 38 + k * .7, c);
      add(470, 200, 940, 790, (g, fine) => {
        g.save(); ringPath(g, 1.012); g.clip(); const bank = '#8a6a45'; river(g, 45, 'rgba(85,50,32,.4)', 4, 6); pond(g, 10, 'rgba(85,50,32,.4)', 6); river(g, 43, bank); pond(g, 9, bank); river(g, 38, '#cfae78', 0, 1); pond(g, 6, '#cfae78', 1);
        const w = lin(g, 880, 230, 520, 760, '#a9ecf2', '#66c9ec', '#3fa6df', '#5cc3ea'); river(g, 32, '#2f86bb', 0, -1); pond(g, 2, '#2f86bb', -1); river(g, 30, w, 0, 1.5); pond(g, 1, w, 1.5); river(g, 14, 'rgba(210,250,255,.32)', -4, -1); el(g, 596, 690, 62, 18, 'rgba(210,250,255,.35)');
        if (fine) { g.save(); g.beginPath(); g.ellipse(616, 700, 96, 38, 0, 0, TAU); g.clip(); const r = dice(8); for (let i = 0; i < 60; i++) el(g, 520 + r() * 190, 676 + r() * 58, 2 + r() * 3, 1.2 + r() * 1.6, ['rgba(255,240,200,.35)', 'rgba(40,110,150,.3)', 'rgba(170,225,190,.4)'][i % 3]); g.restore(); }
        g.restore();
      });
      { const r = dice(61), C = ['#c9c1d2', '#e7dccd', '#b7afc4', '#f1e7da', '#d8b9a5']; // 岸の小石
        for (let i = 0; i < 88; i++) { const u = i / 88 * (RIVER.length - 1.4), k = Math.floor(u), q = u - k, a = RIVER[k], b = RIVER[k + 1], x = lerp(a[0], b[0], q), y = lerp(a[1], b[1], q), d = Math.hypot(b[0] - a[0], b[1] - a[1]), s = i % 2 ? 1 : -1, w = 21 + r() * 5, nx = -(b[1] - a[1]) / d * s * w, ny = (b[0] - a[0]) / d * s * w, z = 2.2 + r() * 3.4, c = C[Math.floor(r() * 5)]; if (((x + nx - 616) / 106) ** 2 + ((y + ny - 700) / 46) ** 2 < 1 || Math.abs(x + nx - 850) < 44 && Math.abs(y + ny - 428) < 16) continue; add(x + nx - 8, y + ny - 8, x + nx + 8, y + ny + 8, g => { K.shadow(g, x + nx + 1, y + ny + z * .6, z * 1.6, z * .8, .4); el(g, x + nx, y + ny, z, z * .78, rad(g, x + nx - z * .3, y + ny - z * .3, z * 1.3, tone(c, .6), c, tone(c, -.3)), r2(i)); }); }
        for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = 616 + Math.cos(a) * (103 + r() * 5), y = 701 + Math.sin(a) * (44 + r() * 3), z = 2.6 + r() * 3.6, c = C[Math.floor(r() * 5)]; if (i > 14 && i < 19 || i > 33 && i < 38) continue; add(x - 8, y - 8, x + 8, y + 8, g => { K.shadow(g, x + 1, y + z * .6, z * 1.6, z * .8, .4); el(g, x, y, z, z * .78, rad(g, x - z * .3, y - z * .3, z * 1.3, tone(c, .6), c, tone(c, -.3)), r2(i)); }); } }
      function r2(i) { return Math.sin(i * 7.3) * .5; }
      add(440, 730, 560, 960, g => { // 滝の水受け
        K.shadow(g, 494, 912, 76, 24, .5, '#123c26'); el(g, 492, 908, 58, 17, '#6d5a3e'); el(g, 492, 906, 54, 15, lin(g, 440, 0, 545, 0, '#8fe0f2', '#4fb4e4', '#3a93cc')); });
      // 葉っぱの橋
      add(790, 392, 912, 452, g => { K.shadow(g, 852, 440, 58, 12, .5); g.save(); g.translate(850, 428); g.fillStyle = '#3f7d33'; g.beginPath(); g.moveTo(-56, 3); g.bezierCurveTo(-34, -30, 34, -30, 58, 0); g.bezierCurveTo(36, 0, -30, 2, -56, 3); g.fill(); g.fillStyle = lin(g, 0, -24, 0, 14, '#c5ec7c', '#8cce56', '#5fa945'); g.beginPath(); g.moveTo(-58, 2); g.bezierCurveTo(-36, -30, 34, -32, 60, -3); g.bezierCurveTo(40, 12, 24, -6, 0, -6); g.bezierCurveTo(-26, -6, -38, 16, -58, 2); g.fill(); bow(g, '#e4f8ae', 1.8, -52, 0, 0, -28, 54, -4); for (let i = -4; i <= 4; i++) bow(g, 'rgba(240,255,190,.7)', .9, i * 10, -14 + i * i * .7, i * 11 + 3, -9 + i * i * .7, i * 12, -4 + i * i * .55);
        for (let i = -4; i <= 4; i++) { const x = i * 11.5, y = -20 + i * i * 1.05; line(g, '#8d6137', 1.7, x, y + 2, x, y - 10); el(g, x, y - 11, 1.6, 1.6, '#f3cf8c'); } g.strokeStyle = '#c0894f'; g.lineWidth = 1.5; g.beginPath(); for (let i = -4; i <= 4; i++) g.lineTo(i * 11.5, -28.5 + i * i * 1.05); g.stroke(); g.restore(); });

      { const r = dice(56);
        const FC = ['#ffffff', '#ffd45e', '#ff9fb6', '#c9a4f5', '#ff9b6b']; // 肉眼では見えない小ささの草花と小石
        for (let i = 0; i < 900; i++) { let x, y; const out = i > 700; if (out) { x = -200 + r() * 1760; y = 300 + r() * 720; if (onDisc(x, y, 1.05) || onDisc(x, y - SIDE, 1.05)) continue; } else { const L = LAWN[i % LAWN.length], a = r() * TAU, q = Math.sqrt(r()) * .9; x = L[0] + Math.cos(a) * L[2] * q; y = L[1] + Math.sin(a) * L[3] * q; if (!onDisc(x, y, .97)) continue; } const k = r(), s = .6 + r() * .75, c = FC[Math.floor(r() * 5)], b = r();
          add(x - 9, y - 12, x + 9, y + 4, g => { g.translate(x, y); g.scale(U * s, U * s); if (k < .42) { bow(g, '#5f9f42', 3.4, 0, 0, 3, -14, b * 8 - 4, -26); K.flower(g, b * 8 - 4, -28, 13, c, { rot: b * 6 }); } else if (k < .72) { for (const a of [-2.3, -1.57, -.85]) K.leaf(g, 0, 0, 22 + b * 12, a, k < .6 ? '#8fd05a' : '#6bb449', .34); } else if (k < .86) { el(g, 2, 2, 12, 5, 'rgba(40,60,30,.35)'); el(g, 0, -3, 11, 8, rad(g, -4, -7, 15, '#fff', '#e3d8e4', '#ab9dba')); } else { el(g, 1, 1, 9, 4, 'rgba(40,60,30,.3)'); g.fillStyle = '#fff3dc'; g.fillRect(-3.5, -14, 7, 15); el(g, 0, -15, 12, 9, rad(g, -4, -19, 16, '#ffd0c0', '#f47a5e', '#cf4d49')); el(g, -3, -17, 2.4, 1.8, '#fff'); el(g, 4, -14, 2, 1.5, '#fff'); } }, true); }
      }

      /* ---- 5軒の家（主役） ---- */
      const SPOT = [ // x,y: 地面の原点 / 見る中心は少し上 / bud: つぼみの場所（小単位）
        { key: 'bakery', x: 318, y: 366, bud: [72, 66], kid: 'mouse', col: '#ff7d9c' },
        { key: 'laundry', x: 1020, y: 352, bud: [-6, 70], kid: 'duck', col: '#ffc53d' },
        { key: 'bath', x: 1076, y: 592, bud: [-96, 62], kid: 'pig', col: '#ff9a4d' },
        { key: 'band', x: 286, y: 606, bud: [6, 74], kid: 'fox', col: '#b58bf2' },
        { key: 'fishing', x: 606, y: 704, bud: [-118, 34], kid: 'penguin', col: '#63b8f5' },
      ].map(s => ({ ...s, fx: s.x, fy: s.y - 20 }));
      const cast = (x, y, w, h = .24) => add(x - w * U * 1.3, y - w * U * .4, x + w * U * 1.4, y + w * U * .4, g => K.shadow(g, x + w * U * .16, y + 1, w * U * 1.15, w * U * h, .5, '#24401f'));
      { const s = SPOT[0]; cast(s.x - 7, s.y, 120); // パン屋
        at(s.x, s.y, 1, 240, 300, g => { g.save(); g.translate(18, -206); g.rotate(.05); K.block(g, -17, -58, 34, 70, 4, '#d9785c'); g.strokeStyle = 'rgba(255,225,200,.5)'; g.lineWidth = 2.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-17, -46 + i * 13); g.lineTo(17, -46 + i * 13); g.stroke(); } K.block(g, -23, -68, 46, 15, 5, '#f0cf9c'); g.restore(); g.save(); g.translate(-32, 0); mushHouse(g, K, { cap: '#f0564a' }); g.restore();
          // かんばんのパン
          line(g, '#7a4d2c', 7, -178, 4, -180, -118, -150, -126); line(g, '#c89a5c', 2.5, -160, -124, -160, -104); line(g, '#c89a5c', 2.5, -142, -124, -142, -104); el(g, -151, -88, 27, 18, '#9c5c28'); el(g, -151, -91, 26, 17, lin(g, 0, -108, 0, -74, '#ffd792', '#eda251', '#c8742f')); for (const d of [-11, 0, 11]) bow(g, '#fff0c8', 3.4, -151 + d - 4, -101, -151 + d + 3, -92, -151 + d, -82);
          // かま
          K.shadow(g, 142, 8, 70, 15, .5); g.fillStyle = rad(g, 122, -66, 100, '#ffd2ac', '#ea9c70', '#cf7650', '#9b4d40'); g.beginPath(); g.moveTo(84, 8); g.bezierCurveTo(74, -66, 104, -96, 142, -96); g.bezierCurveTo(180, -96, 210, -66, 200, 8); g.closePath(); g.fill(); for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; g.save(); g.translate(142 + Math.cos(a) * 36, -20 + Math.sin(a) * 36); g.rotate(a + Math.PI / 2); K.block(g, -9, -7, 18, 13, 3, '#f1c49a'); g.restore(); } g.fillStyle = '#4c2226'; g.beginPath(); g.arc(142, -20, 28, Math.PI, 0); g.lineTo(170, 4); g.lineTo(114, 4); g.fill(); K.block(g, 100, 2, 84, 12, 4, '#dba37a');
          // 台
          for (const x of [-196, -112]) K.block(g, x, -10, 9, 44, 3, '#a8713f'); K.block(g, -206, -20, 114, 14, 5, '#d9a262'); g.fillStyle = '#fff8ea'; g.beginPath(); g.moveTo(-200, -20); g.lineTo(-98, -20); for (let i = 0; i <= 8; i++) g.quadraticCurveTo(-98 - i * 12.75 + 6, 0, -98 - i * 12.75, -8); g.lineTo(-200, -20); g.fill(); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(240,110,110,.6)'; g.fillRect(-198 + i * 13, -20, 6, 12); }
        }); }
      { const s = SPOT[1]; cast(s.x - 12, s.y, 110); // せんたく屋
        at(s.x, s.y, 1, 240, 300, g => { g.save(); g.translate(-78, 0); acornHouse(g, K); g.restore(); K.shadow(g, 178, 6, 24, 7, .5); line(g, '#8b5f3a', 11, 176, 6, 172, -150); line(g, 'rgba(255,225,175,.5)', 3, 173, 0, 169, -146); line(g, '#8b5f3a', 6, 173, -112, 196, -140); K.leaf(g, 196, -140, 34, -.9, '#8dcf59'); K.leaf(g, 172, -150, 38, -2, '#76bd4c');
          K.shadow(g, 122, 26, 46, 11, .5); g.fillStyle = lin(g, 84, 0, 164, 0, '#e6bd84', '#c48b52', '#8f5a37'); g.beginPath(); g.moveTo(84, -10); g.bezierCurveTo(86, 34, 160, 34, 162, -10); g.closePath(); g.fill(); g.strokeStyle = 'rgba(100,50,25,.35)'; g.lineWidth = 2.4; for (let i = 0; i < 4; i++) bow(g, 'rgba(100,50,25,.35)', 2.4, 90 + i * 3, i * 8 - 4, 123, i * 9 + 6, 156 - i * 3, i * 8 - 4); el(g, 123, -10, 39, 10, '#a5703f'); el(g, 108, -16, 18, 11, '#ffffff'); el(g, 130, -18, 20, 12, '#ffb7c4'); el(g, 146, -13, 13, 9, '#a9dcf5'); }); }
      { const s = SPOT[2]; cast(s.x + 6, s.y - 4, 130); // おふろ屋
        at(s.x, s.y, 1, 240, 300, g => { g.save(); g.translate(70, -14); g.scale(.94, .94); bellHouse(g, K); g.restore(); for (const [x, l, a] of [[-150, 150, -1.72], [-122, 172, -1.5], [-176, 118, -1.95]]) K.leaf(g, x, 6, l, a, '#69b04a', .3);
          // すずらんのシャワー
          bow(g, '#5d9a40', 7, -168, 8, -196, -190, -96, -206); for (const [x, y, q] of [[-128, -204, .86], [-94, -200, 1.1]]) { g.save(); g.translate(x, y); g.scale(q, q); g.fillStyle = lin(g, -16, 0, 18, 26, '#ffffff', '#fdf6ec', '#d7dbe8'); g.beginPath(); g.moveTo(-5, 0); g.bezierCurveTo(-22, 8, -17, 24, -22, 32); g.quadraticCurveTo(-14, 27, -8, 33); g.quadraticCurveTo(0, 27, 8, 33); g.quadraticCurveTo(14, 27, 22, 32); g.bezierCurveTo(17, 24, 22, 8, 5, 0); g.fill(); g.restore(); }
          K.shadow(g, 160, 24, 34, 9, .45); K.block(g, 134, -8, 52, 12, 5, '#c98d53'); for (const x of [140, 170]) K.block(g, x, 2, 9, 24, 3, '#a9713f'); K.block(g, 138, -22, 44, 12, 5, '#8fd0f2'); K.block(g, 141, -33, 38, 11, 5, '#ffd0d8'); }); }
      { const s = SPOT[3]; cast(s.x, s.y + 2, 170, .2); // 楽隊のステージ
        at(s.x, s.y, 1, 250, 330, g => { g.fillStyle = lin(g, -60, 0, 64, 0, '#fffaf0', '#fbecd0', '#dcbb90'); g.beginPath(); g.moveTo(-26, 0); g.bezierCurveTo(-40, -90, -30, -150, -44, -214); g.lineTo(44, -214); g.bezierCurveTo(30, -150, 42, -90, 30, 0); g.fill(); g.strokeStyle = 'rgba(180,130,80,.3)'; g.lineWidth = 2.4; for (const q of [-14, -2, 11]) { g.beginPath(); g.moveTo(q, -8); g.lineTo(q * 1.4, -206); g.stroke(); }
          const top = () => { g.beginPath(); g.moveTo(-204, -196); g.bezierCurveTo(-186, -262, -90, -304, 0, -304); g.bezierCurveTo(90, -304, 186, -262, 204, -196); g.bezierCurveTo(150, -164, -150, -164, -204, -196); g.closePath(); }; g.save(); g.translate(0, 6); g.fillStyle = '#a8692c'; top(); g.fill(); g.restore(); g.fillStyle = rad(g, -60, -282, 300, '#fff4b8', '#ffd964', '#f7b23e', '#d98232'); top(); g.fill(); g.save(); top(); g.clip(); for (const [x, y, a, b] of [[-10, -278, 34, 13], [96, -256, 25, 14], [-104, -246, 27, 15], [30, -224, 30, 13], [-50, -204, 20, 8], [150, -212, 22, 10], [-160, -206, 18, 9]]) { el(g, x, y + 3, a, b, 'rgba(180,90,30,.4)'); el(g, x, y, a, b, '#fffbe6'); } g.restore();
          // 旗かざり
          g.strokeStyle = '#a9713f'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-186, -178); for (let i = 0; i < 4; i++) g.quadraticCurveTo(-186 + i * 93 + 46, -150, -186 + (i + 1) * 93, -172 - (i === 3 ? 4 : 0)); g.stroke(); const C = ['#ff8a9c', '#fff', '#7fc9f5', '#8fd36b', '#ff9d5c', '#c39af2']; for (let i = 0; i < 12; i++) { const x = -176 + i * 32, y = -169 + Math.sin(i * 1.05 + .5) * 5; g.fillStyle = C[i % 6]; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y); g.lineTo(x, y + 20); g.fill(); }
          // 台
          el(g, 0, 26, 206, 40, '#8f5b36'); g.fillStyle = lin(g, -200, 0, 200, 0, '#d9a269', '#b77b47', '#8a5536'); g.beginPath(); g.moveTo(-200, 0); g.lineTo(-200, 18); g.bezierCurveTo(-190, 66, 190, 66, 200, 18); g.lineTo(200, 0); g.fill(); el(g, 0, 0, 200, 38, lin(g, -180, -20, 180, 30, '#fff0c8', '#f7d9a0', '#e2b374')); for (const q of [.82, .6, .38]) { g.strokeStyle = 'rgba(180,115,55,.35)'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(-8, -2, 200 * q, 38 * q, 0, 0, TAU); g.stroke(); } }); }
      { const s = SPOT[4]; // 釣りの池: 小屋と、はすの葉
        at(s.x - 16, s.y - 42, .8, 130, 300, g => { K.shadow(g, 14, 4, 116, 26, .5); g.translate(-28, 0); K.block(g, -64, -96, 128, 98, 8, '#e7bd84'); g.strokeStyle = 'rgba(120,70,35,.3)'; g.lineWidth = 2.6; for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(-62, -96 + i * 20); g.lineTo(62, -96 + i * 20); g.stroke(); } windowAt(g, K, 26, -50, 28, '#8b5a38'); doorAt(g, K, -30, 3, 38, 62, '#5f9fc4'); for (const [a, l, c] of [[-.02, 128, '#f28a4b'], [3.16, 128, '#ee7a45'], [-.5, 120, '#ffa95a'], [3.64, 120, '#f79350'], [-1.05, 112, '#ffbd68'], [-2.1, 112, '#ffb05c'], [-1.57, 108, '#ffd07c']]) K.leaf(g, 0, -86, l, a, c, .36); el(g, 0, -88, 12, 9, '#c9703c'); }); }
      for (const [x, y, q, a] of [[538, 712, 15, .4], [680, 690, 12, 2], [700, 706, 9, 1], [560, 726, 10, 3]]) add(x - 18, y - 10, x + 18, y + 10, g => { el(g, x + 1, y + 1.6, q, q * .45, 'rgba(20,80,110,.4)'); g.fillStyle = lin(g, x - q, y - 6, x + q, y + 6, '#c5ec84', '#86c955', '#569f45'); g.beginPath(); g.ellipse(x, y, q, q * .45, 0, a, a + 5.8); g.lineTo(x, y); g.fill(); for (let i = 0; i < 6; i++) line(g, 'rgba(240,255,200,.5)', .5, x, y, x + Math.cos(a + i) * q * .85, y + Math.sin(a + i) * q * .38); });

      /* ---- のぞき窓の小さな家（住人が顔を出す） ---- */
      const HUT = [ { t: 'bell', x: 462, y: 318, s: .98, opt: { c: '#a98bf0', seed: 3 }, who: 'cat' }, { t: 'berry', x: 474, y: 498, s: .96, opt: {}, who: 'bunny' }, { t: 'mush', x: 806, y: 716, s: .94, opt: { cap: '#3fb5b0', door: '#e0814f' }, who: 'frog' }, { t: 'acorn', x: 1150, y: 482, s: .92, opt: { c: '#f0b26a' }, who: 'panda' }, { t: 'mush', x: 214, y: 482, s: .92, opt: { cap: '#ffb03b', door: '#8d5a9c' }, who: 'elephant' }, { t: 'bell', x: 942, y: 304, s: .84, opt: { c: '#ff8fae', seed: 9 }, who: 'bear' }, { t: 'berry', x: 1012, y: 706, s: .8, opt: { c: '#ff8a4c' }, who: 'sheep' }, { t: 'mush', x: 566, y: 398, s: .84, opt: { cap: '#e07fd0', door: '#5f9fc4' }, who: 'mouse' }, { t: 'acorn', x: 566, y: 622, s: .8, opt: { c: '#e9a860', door: '#c96a4a' }, who: 'fox' }, { t: 'bell', x: 1036, y: 474, s: .78, opt: { c: '#6fc7b0', seed: 21 }, who: 'duck' } ];
      HUT.sort((a, b) => a.y - b.y); for (const h of HUT) { h.wx = { mush: 30, acorn: 36, bell: 32, berry: 34 }[h.t]; h.wy = { mush: -58, acorn: -60, bell: -58, berry: -62 }[h.t]; cast(h.x, h.y, 108 * h.s); at(h.x, h.y, h.s, 170, 320, g => HOUSE[h.t](g, K, h.opt)); }

      /* ---- おまけの物語の場所 ---- */
      const EXTRA = [ { key: 'berry', x: 606, y: 312, fy: -22 }, { key: 'nest', x: 764, y: 304, fy: -20, z: 1.3 }, { key: 'paint', x: 922, y: 662, fy: -20 }, { key: 'dinner', x: 330, y: 796, fy: -16, z: 1.35 }, { key: 'reader', x: 860, y: 840, fy: -16, z: 1.35 }, { key: 'parasol', x: 1236, y: 800, fy: -14 } ].map(s => ({ ...s, fx: s.x, fy: s.y + s.fy }));
      const giantBerry = (g, r, c = '#f04a55') => { K.shadow(g, r * .2, 4, r * 1.2, r * .26, .5); g.fillStyle = rad(g, -r * .4, -r * 1.2, r * 2, tone(c, .55), c, tone(c, -.12), tone(c, -.36)); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .7, -r * .1, -r * 1.25, -r * .9, -r * .95, -r * 1.45); g.bezierCurveTo(-r * .7, -r * 1.85, r * .7, -r * 1.85, r * .95, -r * 1.45); g.bezierCurveTo(r * 1.25, -r * .9, r * .7, -r * .1, 0, 0); g.fill(); for (let y = 0; y < 5; y++) for (let i = -2; i <= 2; i++) { const x = (i + (y % 2) * .5) * r * .4, yy = -r * (.35 + y * .27); if (Math.abs(x) > r * (.45 + y * .12)) continue; el(g, x, yy + 1.4, r * .045, r * .07, tone(c, -.35)); el(g, x, yy, r * .04, r * .062, '#ffe79a'); } for (const a of [-2.9, -.25, 2.7, .45, -1.9, -1.2]) K.leaf(g, 0, -r * 1.68, r * .8, a, '#6db548', .3); };
      at(606, 312, 1, 240, 260, g => { g.save(); g.translate(56, 0); giantBerry(g, 92); g.restore(); g.save(); g.translate(-150, 6); g.rotate(-.2); giantBerry(g, 48, '#f5667a'); g.restore(); g.save(); g.translate(170, 14); g.rotate(.3); giantBerry(g, 36, '#ff7a6c'); g.restore(); bow(g, '#5d9a3c', 8, 56, -152, 60, -220, 150, -226); K.leaf(g, 146, -226, 66, .3, '#79c14e', .5); for (const [x, y] of [[-150, -96], [-186, -84]]) { bow(g, '#6aa648', 4, x + 10, 0, x + 6, y * .5, x, y); K.flower(g, x, y, 18, '#ffffff'); }
        g.strokeStyle = '#b57c46'; g.lineWidth = 6; g.lineCap = 'round'; for (const d of [-14, 14]) { g.beginPath(); g.moveTo(-52 + d, 22); g.lineTo(-18 + d, -112); g.stroke(); } for (let i = 0; i < 6; i++) line(g, '#d9a262', 5, -62 + i * 5.7, 6 - i * 22, -34 + i * 5.7, 6 - i * 22); });
      at(764, 304, 1.3, 200, 200, g => { K.shadow(g, 6, 8, 130, 26, .5); g.fillStyle = lin(g, -60, 0, 60, 0, '#c79762', '#9c6b43', '#6f4633'); g.beginPath(); g.moveTo(-62, 10); g.bezierCurveTo(-40, -10, -44, -34, -52, -54); g.lineTo(52, -54); g.bezierCurveTo(44, -34, 42, -10, 66, 10); g.fill(); for (let i = -3; i <= 3; i++) line(g, 'rgba(60,30,20,.3)', 3, i * 13, -48, i * 14, 4); el(g, 0, -56, 58, 14, '#f0cf98'); const r = dice(4); for (let i = 0; i < 70; i++) { const a = r() * TAU, x = Math.cos(a) * (76 - r() * 12), y = -78 + Math.sin(a) * (24 - r() * 6); g.strokeStyle = ['#b98a55', '#d9b07a', '#8f6340', '#e8c893'][i % 4]; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 24 + r() * 10, y + (r() - .5) * 14); g.quadraticCurveTo(x, y + 9, x + 24 - r() * 10, y + (r() - .5) * 14); g.stroke(); } el(g, 0, -82, 60, 14, '#6d4a34'); });
      at(922, 662, 1, 220, 220, g => { K.shadow(g, 12, 6, 156, 28, .5); g.fillStyle = rad(g, 2, -130, 240, '#ffffff', '#f3ecee', '#d9cfe0', '#a99bbb'); g.beginPath(); g.moveTo(-84, 8); g.bezierCurveTo(-116, -70, -70, -168, 20, -172); g.bezierCurveTo(112, -170, 152, -72, 128, 8); g.quadraticCurveTo(20, 22, -84, 8); g.fill(); const r = dice(77); for (let i = 0; i < 40; i++) el(g, -60 + r() * 170, -140 + r() * 140, 1.5 + r() * 2.4, 1.4 + r() * 1.6, r() < .5 ? 'rgba(120,100,140,.25)' : 'rgba(255,255,255,.7)'); for (const [x, c] of [[-150, '#ff7d86'], [-178, '#ffd14d'], [150, '#5db7f0']]) { el(g, x, 26, 17, 6, '#8d6a50'); K.block(g, x - 15, 2, 30, 24, 6, '#efe4d2'); el(g, x, 3, 14, 5, c); } });
      const barkWin = (x, y, c) => at(x, y, 1.35, 170, 170, g => { el(g, 0, -50, 96, 78, '#5a3428'); el(g, 0, -53, 92, 74, lin(g, -80, -120, 80, 20, '#e9bd85', '#b67d4b', '#7d4d35')); g.save(); g.beginPath(); g.ellipse(0, -53, 78, 61, 0, 0, TAU); g.clip(); g.fillStyle = lin(g, 0, -114, 0, 8, c[0], c[1]); g.fillRect(-90, -120, 180, 140); g.fillStyle = 'rgba(120,60,50,.18)'; for (let i = -5; i < 6; i++) g.fillRect(i * 18, -120, 7, 100); g.fillStyle = lin(g, 0, -16, 0, 10, '#c98d57', '#9a6240'); g.fillRect(-90, -16, 180, 30); g.fillStyle = lin(g, 0, -114, 0, -70, 'rgba(70,25,30,.5)', 'rgba(70,25,30,0)'); g.fillRect(-90, -120, 180, 60); g.restore(); K.block(g, -98, 8, 196, 15, 6, '#c48a52'); flowerBox(g, K, 0, 24, 150, Math.floor(x)); });
      barkWin(330, 796, ['#ffe4b0', '#ffc98a']); barkWin(860, 840, ['#cfe9d8', '#9fd2c0']);

      /* ---- 木・花・街灯・石（にぎやかし） ---- */
      const sprout = (x, y, s, k) => { cast(x, y, 46 * s); at(x, y, s, 90, 200, g => { if (k === 0) { bow(g, '#5b9a3d', 8, 0, 2, -5, -60, 0, -108); K.leaf(g, 0, -106, 78, -.55, '#8bd158', .5); K.leaf(g, 0, -106, 78, -2.6, '#74c04c', .5); } else if (k === 1) { line(g, '#8b5e3c', 12, 0, 4, 0, -56); for (const [a, b, r, c] of [[-30, -80, 34, '#5fa844'], [30, -78, 34, '#569c41'], [0, -112, 40, '#74bd4d'], [-14, -84, 30, '#86cc58']]) el(g, a, b, r, r * .9, rad(g, a - r * .4, b - r * .5, r * 1.5, tone(c, .5), c, tone(c, -.25))); } else { bow(g, '#5b9a3d', 6, 0, 2, 4, -50, 0, -88); for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .78, hx = Math.cos(a) * 24, hy = -92 + Math.sin(a) * 18; g.fillStyle = rad(g, hx - 6, hy - 6, 30, '#c4ec86', '#7fc653', '#559f45'); g.save(); g.translate(hx, hy); g.rotate(a - Math.PI / 2); K.heartPath(g, 0, 0, 20); g.fill(); g.restore(); } } }); };
      const PLANT = [[252, 330, .8, 1], [398, 336, .7, 0], [556, 296, .5, 2], [700, 270, .7, 1], [676, 262, .5, 0], [1100, 380, .8, 1], [1126, 540, .6, 0], [1172, 584, .8, 1], [1010, 610, .55, 2], [180, 536, .7, 1], [204, 622, .8, 1], [366, 640, .55, 2], [420, 660, .8, 0], [450, 700, .7, 1], [742, 742, .7, 1], [878, 728, .6, 0], [1050, 690, .8, 1], [516, 612, .6, 0], [510, 392, .6, 2], [806, 330, .6, 0], [830, 280, .8, 1], [560, 478, .8, 1], [800, 500, .62, 2], [1082, 470, .8, 0], [900, 540, .8, 1], [390, 460, .5, 2], [600, 604, .5, 1], [716, 604, .6, 2]];
      const LAMP = [[392, 418], [520, 452], [612, 516], [792, 456], [936, 418], [986, 552], [420, 588], [500, 552], [652, 584], [770, 428]];
      const things = []; for (const p of PLANT) things.push([p[1], () => sprout(...p)]);
      for (const [x, y] of LAMP) things.push([y, () => { cast(x, y, 26); at(x, y, 1, 40, 150, g => { line(g, '#5e4a5a', 7, 0, 2, 0, -86); line(g, 'rgba(255,255,255,.35)', 2, -1.5, 0, -1.5, -84); bow(g, '#5e4a5a', 5, 0, -86, 4, -108, 20, -108); el(g, 0, 2, 11, 5, '#4a3848'); g.save(); g.translate(22, -92); g.rotate(.2); el(g, 0, 0, 12, 17, rad(g, -4, -6, 22, '#fffbe0', '#ffe48c', '#f2b04c')); el(g, 0, -15, 9, 5, '#74b84c'); g.restore(); }); }]);
      things.sort((a, b) => a[0] - b[0]).forEach(t => t[1]());
      { const r = dice(55); // 花びらと小石: 町から見れば巨大
        for (const [x, y, q, a, c] of [[528, 634, 24, .4, '#ffc4d2'], [742, 392, 20, 2.2, '#ffd3dd'], [1110, 640, 22, -.5, '#ffc4d2'], [384, 512, 20, 1.2, '#ffe0e6']]) add(x - 30, y - 24, x + 30, y + 24, g => { g.translate(x, y); g.rotate(a); K.shadow(g, 2, 4, q * 1.1, q * .7, .4); g.fillStyle = lin(g, -q, -q * .5, q, q * .6, '#fff6f7', c, tone(c, -.12)); g.beginPath(); g.moveTo(-q, 0); g.bezierCurveTo(-q * .6, -q * .8, q * .6, -q * .7, q, -q * .12); g.lineTo(q * .82, 0); g.lineTo(q, q * .14); g.bezierCurveTo(q * .5, q * .7, -q * .6, q * .7, -q, 0); g.fill(); bow(g, 'rgba(240,140,165,.5)', 1, -q * .8, 0, 0, -q * .1, q * .7, 0); });
        for (const [x, y, z, c] of [[164, 560, 12, '#cfc5da'], [1205, 520, 14, '#e2d6cc'], [742, 336, 10, '#cfc5da'], [1010, 736, 9, '#e8ddd2'], [404, 722, 10, '#d9cfe0'], [96, 760, 34, '#c9bfd6'], [40, 800, 22, '#ded2ca'], [1296, 660, 30, '#cfc5da'], [1120, 930, 40, '#d6cbd9'], [1180, 956, 26, '#e6dacd'], [660, 960, 30, '#cdc2d8'], [715, 975, 18, '#e4d8cd']]) add(x - z * 1.6, y - z * 1.3, x + z * 1.6, y + z * 1.3, g => { K.shadow(g, x + z * .2, y + z * .5, z * 1.5, z * .6, .55, '#143a22'); el(g, x, y, z, z * .76, rad(g, x - z * .35, y - z * .36, z * 1.5, '#ffffff', c, tone(c, -.3))); g.save(); g.beginPath(); g.ellipse(x, y, z, z * .76, 0, 0, TAU); g.clip(); K.texture(g, 'stone', x - z, y - z, z * 2, z * 2, .8); g.restore(); });
      }
      // 木もれ日
      add(-240, -60, 1606, 1084, g => { const r = dice(12); for (let i = 0; i < 34; i++) { const x = -120 + r() * 1500, y = 250 + r() * 640, q = 34 + r() * 70; g.save(); g.translate(x, y); g.scale(1, .55); g.rotate(r() * 3); K.glow(g, 0, 0, q, '#fff7b8', .34, false); g.restore(); } g.fillStyle = lin(g, -100, -60, 900, 900, 'rgba(255,248,196,.42)', 'rgba(255,240,170,.08)', 'rgba(60,40,90,0)', 'rgba(50,30,90,.16)'); g.fillRect(-240, -60, 1846, 1144); });
      // 手前の草
      { const r = dice(90), G = []; for (let i = 0; i < 120; i++) { const x = -240 + r() * 1846, e = Math.abs(x - 683) / 683; G.push([x, 1050 + r() * 30, (50 + r() * 60) * (.6 + e * .9), (r() - .5) * .9, Math.floor(r() * 4), 6 + r() * 7]); } for (const [x, y, l, a, c, w] of G) add(x - 90, y - l - 10, x + 90, y + 4, g => { g.fillStyle = lin(g, x, y - l, x, y, ['#a9db62', '#8bcd55', '#c4e676', '#6fb84b'][c], ['#3d8a3f', '#2f7a3a', '#4e9a43', '#2c6f38'][c]); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .4 + a * l * .2, y - l * .6, x + a * l, y - l); g.quadraticCurveTo(x + w * .8 + a * l * .2, y - l * .5, x + w, y); g.fill(); }); }

      const bg = api.layer(BLEED.w, BLEED.h, g => { g.translate(-BLEED.x, -BLEED.y); paint(g, BLEED.x, BLEED.y, BLEED.x + BLEED.w, BLEED.y + BLEED.h, false); });

      /* ================= 状態 ================= */
      const PAL = ['#ff7d9c', '#ffc53d', '#ff9a4d', '#b58bf2', '#63b8f5'], HUB = [690, 480];
      let T = 0, round = 0, nt = 0, dw = 0, show = -1, done = 0, touched = false, linger = 0, planted = 0, ambient = 0, gust = 0, gustX = 0, warmV = 0, rayT = 0, joyT = 0, poroT = 0, beat = -1, passN = 0, lastSpot = -1, cheerT = 0, opened = 0;
      const L = { x: 922, y: 640, vx: 0, vy: 0, tx: 922, ty: 640, held: false, ox: 0, oy: 0, glass: false, moved: 0, t: 0, far: false, Z: 4.3, R: 200, lift: api.spring(0, 170, 15), tilt: api.spring(0, 90, 9), ring: api.spring(0, 260, 12) };
      const F = { x: 922, y: 640 }, R0 = 200, GRIP = [211, 262];
      const mk = (s, i) => Object.assign(s, { i, heat: 0, open: 0, op: api.spring(0, 130, 9), bloomT: 0, see: 0, out: 0, joy: 0, hop: api.spring(0, 210, 10), c: i * 1.7, o: i * 1.37, lx: 0, ly: 0, times: 0, warm: 0, near: 0, last: 0 });
      SPOT.forEach(mk); EXTRA.forEach((s, i) => mk(s, i + 5)); HUT.forEach((s, i) => { mk(s, i + 11); s.fx = s.x + s.wx * s.s * U * .5; s.fy = s.y - 74 * s.s * U; s.pop = api.spring(0, 150, 13); });
      const LIVE = [...SPOT, ...EXTRA, ...HUT], byKey = {}; LIVE.forEach(s => { if (s.key) byKey[s.key] = s; });
      const KID = SPOT.map((s, i) => ({ kind: s.kid, i, x: s.x, y: s.y, on: 0, k: api.spring(0, 170, 11), step: 0, hop: api.spring(0, 220, 10), home: false, sx: 0, sy: 0, face: 1, joy: 0 }));
      const order = [], trails = [], plants = [];
      const WALK = [{ kind: 'bunny', n: 0, u: .2, scarf: '#ff8a5c' }, { kind: 'sheep', n: 2, u: .5, scarf: '#6fb8ee' }, { kind: 'bear', n: 3, u: .7, scarf: '#8fd06b' }].map((w, i) => ({ ...w, i, dir: 1, rest: 0, x: 0, y: 0, joy: 0, see: 0, hop: api.spring(0, 210, 10), face: 1, sp: 13 + i * 2 }));
      const bigOpen = api.spring(0, 46, 6.2), bigKick = api.spring(0, 190, 9), bigSwell = api.spring(0, 60, 8);
      const wm = api.motes(150), sm = api.motes(130);
      const PORO = { x: 158, y: 968, s: 1.32 };
      const DAISY = [{ x: 1236, y: 806, r: 80, h: 200, c: '#ffffff', p: 0 }, { x: 1338, y: 940, r: 62, h: 130, c: '#ffd9e2', p: 2 }, { x: 1080, y: 1012, r: 44, h: 60, c: '#ffffff', p: 4 }, { x: 24, y: 690, r: 66, h: 330, c: '#ffffff', p: 1 }, { x: -70, y: 860, r: 74, h: 200, c: '#ffd9e2', p: 3 }, { x: 330, y: 1010, r: 40, h: 60, c: '#fff2b8', p: 5 }].map(d => ({ ...d, b: api.spring(0, 120, 7) }));
      const birds = sfx.ambience('birds', .55), nightAir = sfx.ambience('night', 0);
      const colOf = i => PAL[(i + round) % 5], DEEP = { '#ff7d9c': '#ea3f78', '#ffc53d': '#f5901a', '#ff9a4d': '#f0602f', '#b58bf2': '#8458dc', '#63b8f5': '#2f86e0' }, deep = (c, k) => mix(c, DEEP[c] || tone(c, -.3), k);
      const near = (x, y) => Math.hypot(F.x - x, F.y - y);

      /* ---- 花の小さな絵を焼いておく ---- */
      const PET = PAL.concat(['#ffffff']).map(c => api.layer(150, 150, g => K.flower(g, 75, 75, 66, c, { n: 6 }), 1));

      /* ================= レンズ用の細かい絵（見ている所だけ、必要になったら焼く） ================= */
      const CELL = 600, pool = []; for (let i = 0; i < 12; i++) pool.push({ c: api.canvas(CELL, CELL), key: '', used: -1, x: 0, y: 0, s: 0 });
      const viewR = () => L.R * 1.18 / L.Z;
      function bakeOne() {
        const S = L.Z > 3.4 ? 100 : 200, v = viewR(), i0 = Math.floor((F.x - v) / S), i1 = Math.floor((F.x + v) / S), j0 = Math.floor((F.y - v) / S), j1 = Math.floor((F.y + v) / S); let miss = null, bd = 1e9;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const key = S + ':' + i + ':' + j, p = pool.find(q => q.key === key); if (p) { p.used = T; continue; } const d = Math.hypot((i + .5) * S - F.x, (j + .5) * S - F.y); if (d < bd) { bd = d; miss = [i, j, key]; } }
        if (!miss) return; let o = pool[0]; for (const p of pool) if (p.used < o.used) o = p; if (o.used >= T) return;
        const [i, j, key] = miss, m = S / 100, k = CELL / (S + m * 2), g = o.c.getContext('2d'); o.key = key; o.used = T; o.s = S + m * 2; o.x = i * S - m; o.y = j * S - m;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CELL, CELL); g.setTransform(k, 0, 0, k, -o.x * k, -o.y * k); paint(g, o.x, o.y, o.x + o.s, o.y + o.s, true);
      }

      /* ================= 住人 ================= */
      const MINI = { bunny: ['#fff4ee', '#f7b3bb'], bear: ['#b87b48', '#8f5a34'], cat: ['#7e9cc4', '#5f7da8'], fox: ['#f08a3e', '#6d4238'], pig: ['#f7a6b2', '#ee8598'], frog: ['#74c04e', '#5aa63c'], elephant: ['#93a9d2', '#7d93c0'], mouse: ['#b9a9cc', '#f0a6b8'], panda: ['#ffffff', '#4d4a63'], sheep: ['#fffaf0', '#e8b9a0'], penguin: ['#3f588c', '#ffffff'], duck: ['#ffd23f', '#f39a4a'] };
      const HAT = {
        baker(g) { el(g, 0, -38, 25, 17, '#fffdf8'); el(g, -14, -44, 13, 12, '#ffffff'); el(g, 13, -45, 14, 12, '#fffaf2'); el(g, 0, -51, 13, 11, '#ffffff'); rr(g, -19, -36, 38, 15, 5); g.fillStyle = '#f3e6dc'; g.fill(); g.fillStyle = '#ff8f7a'; g.fillRect(-19, -25, 38, 4); },
        straw(g) { el(g, 0, -25, 42, 9, '#c9964f'); el(g, 0, -27, 41, 8.5, '#ffdf94'); g.fillStyle = lin(g, -20, 0, 20, 0, '#ffeeb8', '#f0c165'); g.beginPath(); g.moveTo(-21, -28); g.bezierCurveTo(-20, -52, 20, -52, 21, -28); g.fill(); g.fillStyle = '#e4685d'; g.fillRect(-21, -34, 42, 6); },
        cap(g) { g.fillStyle = lin(g, -26, -40, 26, -20, '#8fd4ff', '#4a9fe0'); g.beginPath(); g.moveTo(-28, -20); g.bezierCurveTo(-26, -52, 26, -52, 28, -20); g.fill(); el(g, 14, -20, 28, 6, '#3b86c8'); el(g, 0, -44, 5, 4, '#fff'); },
        night(g) { g.fillStyle = lin(g, -26, -40, 30, -20, '#b9a3ff', '#7d6be0'); g.beginPath(); g.moveTo(-29, -19); g.bezierCurveTo(-24, -50, 10, -62, 34, -30); g.quadraticCurveTo(22, -34, 27, -19); g.fill(); rr(g, -31, -24, 60, 10, 5); g.fillStyle = '#fff6ec'; g.fill(); el(g, 36, -27, 7, 7, '#fff2a8'); },
        towel(g) { el(g, 0, -30, 30, 12, '#ff9db0'); el(g, -4, -37, 24, 11, '#ffc3cf'); el(g, 6, -43, 14, 8, '#ff9db0'); },
        beret(g) { el(g, -4, -29, 31, 11, '#c9484f'); el(g, -6, -33, 27, 9, '#ef6b66'); el(g, -6, -42, 3.5, 5, '#c9484f'); },
        leaf(g) { K.leaf(g, 0, -26, 30, -1.1, '#8fd05a', .5); K.leaf(g, 0, -26, 24, -2.2, '#6fb94b', .5); },
      };
      function fr(g, big, kind, x, y, s, o, hat, lift = 0) {
        if (!big) { // 肉眼では、丸い点の住人
          const c = MINI[kind], b = 1 + (o.joy || 0) * .06; el(g, x, y - 24 * s, 24 * s, 25 * s * b, tone(c[0], -.1)); const hy = y - 70 * s * b;
          if (kind === 'bunny') { el(g, x - 13 * s, hy - 42 * s, 9 * s, 26 * s, c[0], -.15); el(g, x + 13 * s, hy - 42 * s, 9 * s, 26 * s, c[0], .15); } else if (kind === 'penguin') { el(g, x, y - 20 * s, 15 * s, 18 * s, '#fff'); } else { el(g, x - 26 * s, hy - 22 * s, 13 * s, 13 * s, c[1]); el(g, x + 26 * s, hy - 22 * s, 13 * s, 13 * s, c[1]); }
          el(g, x, hy, 35 * s, 31 * s, c[0]); if (hat) el(g, x, hy - 30 * s, 28 * s, 13 * s, hat === 'baker' ? '#fff' : hat === 'straw' ? '#ffdf94' : hat === 'night' ? '#9a86f0' : '#ef8a7a'); return;
        }
        o.x = x; o.y = y; o.s = s; api.friend(g, kind, o);
        if (hat) { g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale((o.flip ? -1 : 1) * s, s * (1 + (o.joy || 0) * .03)); g.translate(0, -70 - lift * 16 + (kind === 'frog' ? -6 : 0)); g.rotate((o.lookX || 0) * .06 + lift * .2); HAT[hat](g); g.restore(); }
      }
      // その場所の住人の気分（気づく → びっくり → わらって手をふる。はやく動かすと帽子をおさえる）
      const feel = (s, k = 0, o = {}) => { const g = s.brace || 0, r = { joy: s.joy, lookX: s.see > 0 ? s.lx : 0, lookY: s.see > .15 ? -.9 : 0, blink: g > .3 || (T + s.o + k * .9) % 3.7 < .13, t: T + s.o + k, ...o }; if (g > .3) { r.tilt = (r.tilt || 0) + gustX * .16 * g; r.arm = .95; r.joy = Math.min(r.joy, .4); } return r; };
      const hopY = (s, k = 0) => -Math.abs(s.hop.v) * (1 - k * .25) * 16;

      /* ================= 場所ごとの小さな物語 ================= */
      const loaf = (g, x, y, k = 1, moon) => { if (moon) { g.save(); g.translate(x, y); g.fillStyle = '#b9702f'; g.beginPath(); g.arc(0, 1, 13 * k, .5, 5.2); g.quadraticCurveTo(-6 * k, 0, 11 * k, 7 * k); g.fill(); g.fillStyle = '#f3b45c'; g.beginPath(); g.arc(0, -1, 12.5 * k, .5, 5.2); g.quadraticCurveTo(-6 * k, -1, 11 * k, 6 * k); g.fill(); g.restore(); return; } el(g, x, y + 2, 15 * k, 10 * k, '#a9632b'); el(g, x, y, 15 * k, 9.6 * k, lin(g, x, y - 10, x, y + 10, '#ffd68f', '#efa24e', '#c97330')); for (const d of [-6, 1, 8]) bow(g, '#fff1cc', 2.2, x + d * k - 2, y - 6 * k, x + d * k + 2, y - 2 * k, x + d * k, y + 3 * k); };
      const steam = (g, x, y, t, a = .5, k = 1) => { for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; bow(g, `rgba(255,255,255,${a * Math.sin(u * Math.PI)})`, 4 * k, x + (i - 1) * 8 * k, y - u * 34 * k, x + (i - 1) * 8 * k + Math.sin(t * 3 + i) * 7, y - 10 - u * 34 * k, x + (i - 1) * 8 * k, y - 20 * k - u * 34 * k); } };
      const snore = (g, x, y, t) => { const u = (t * .32) % 1, r = 4 + 12 * smooth(u < .85 ? u / .85 : 1 - (u - .85) / .15); g.fillStyle = 'rgba(200,232,255,.55)'; el(g, x, y - r, r, r); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y - r, r, 0, TAU); g.stroke(); el(g, x - r * .35, y - r * 1.35, r * .22, r * .16, '#fff'); };
      const lantern = (g, x, y, r, c, a) => { K.glow(g, x, y, r * 4.4, c, .55 * a); el(g, x, y, r, r * 1.16, rad(g, x - r * .2, y - r * .1, r * 1.3, '#fffbe2', tone(c, .35), c)); rr(g, x - r * .5, y - r * 1.4, r, r * .34, 2); g.fillStyle = '#7a5140'; g.fill(); rr(g, x - r * .4, y + r * 1.06, r * .8, r * .28, 2); g.fill(); };
      const dark = () => nt > .5;
      const wakeful = s => s.see > .3; // 夜は眠っていて、レンズが来ると起きる

      const STORY = {
        bakery(g, b, s) {
          const c = s.c, ph = c % 7.2, f = .8 + .2 * Math.sin(T * 9) * Math.sin(T * 5.3); el(g, 142, -8, 24, 14, '#ffb13d'); el(g, 142, -4, 16, 9, '#fff0a0'); K.glow(g, 142, -12, 62 * f, '#ffa23a', .75);
          peek(g, b, -2, -58, 33, KID[0], s);
          const n = Math.floor(c / 7.2) % 4; for (let i = 0; i <= n; i++) if (i < n || ph > 3.2) { const u = i < n ? 1 : clamp((ph - 3.2) * 5, 0, 1); loaf(g, -186 + i * 25, -32 - (1 - u) * 14, 1, dark() && i % 2); if (b && i === n) steam(g, -186 + i * 25, -44, T, .6 * clamp((7.2 - ph) / 2, 0, 1), .7); }
          if (dark() && !wakeful(s)) { K.leaf(g, -34, 44, 128, -.06, '#6fb14b', .42); el(g, 60, 36, 24, 11, '#fff6e6'); fr(g, b, 'bear', 58, 60, .8, { sleep: true, tilt: 0, t: T }, 'night'); g.fillStyle = lin(g, 20, 20, 100, 60, '#ff9db0', '#e06a86'); g.beginPath(); g.moveTo(26, 62); g.quadraticCurveTo(28, 24, 58, 24); g.quadraticCurveTo(90, 24, 92, 62); g.quadraticCurveTo(58, 72, 26, 62); g.fill(); for (const [x, y] of [[44, 44], [62, 54], [76, 42]]) el(g, x, y, 4, 4, '#ffe0e6'); if (b) snore(g, 84, 2, T); return; }
          let x = 92, carry = 0, w = 0, fl = false; if (ph > 1 && ph < 3) { x = lerp(92, -112, smooth((ph - 1) / 2)); carry = 1; w = 1; fl = true; } else if (ph >= 3 && ph < 3.7) { x = -112; } else if (ph >= 3.7 && ph < 5.6) { x = lerp(-112, 92, smooth((ph - 3.7) / 1.9)); w = 1; }
          const bob = w ? Math.abs(Math.sin(c * 9)) * -4 : 0, y = 30 + hopY(s) + bob; if (b) K.shadow(g, x, 32, 30, 8, .4); fr(g, b, 'bear', x, y, .86, feel(s, 0, { step: w ? Math.sin(c * 9) : 0, ...(carry && s.joy < .5 ? { arm: .55 } : ph < 1 && s.joy < .5 ? { arm: .4 } : {}) }), 'baker', s.brace * Math.max(0, Math.sin(T * 14)));
          if (carry) { K.block(g, x - 40, y - 42, 46, 6, 3, '#c98d53'); loaf(g, x - 20, y - 51, 1.1, dark()); if (b) steam(g, x - 20, y - 62, T, .5, .7); }
        },
        laundry(g, b, s) {
          peek(g, b, -42, -60, 33, KID[1], s); const X0 = 26, X1 = 172, yy = u => -116 - u * 6 + Math.sin(u * Math.PI) * 13; g.strokeStyle = '#fff6df'; g.lineWidth = 3; g.beginPath(); g.moveTo(X0, yy(0)); for (let i = 1; i <= 8; i++) g.lineTo(lerp(X0, X1, i / 8), yy(i / 8)); g.stroke();
          const k = Math.floor(s.c / 2.1) % 4, C = ['#ff8f9f', '#7cc6f5', '#ffd35c', '#a5dc7a'];
          for (let i = 0; i < 4; i++) { const u = .1 + i * .265, x = lerp(X0, X1, u), y = yy(u), a = Math.sin(T * 2 + i * 1.1) * .1 + gustX * gust * .9 + (i === k ? Math.sin(T * 7) * .1 : 0); g.save(); g.translate(x, y); g.rotate(-a);
            if (dark()) lantern(g, 0, 20, 12, ['#ffd35c', '#ff9d7a', '#ffc4e0', '#ffe9a0'][i], .8 + .2 * Math.sin(T * 3 + i)); else { g.fillStyle = lin(g, -14, 0, 14, 40, tone(C[i], .35), C[i], tone(C[i], -.12)); const h = 34 + Math.sin(T * 2.6 + i) * 2;
              if (i === 0) { g.beginPath(); g.moveTo(-9, 0); g.lineTo(9, 0); g.lineTo(20, 10); g.lineTo(14, 18); g.lineTo(10, 14); g.lineTo(11, h); g.quadraticCurveTo(0, h + 5, -11, h); g.lineTo(-10, 14); g.lineTo(-14, 18); g.lineTo(-20, 10); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; for (const y0 of [12, 20, 28]) g.fillRect(-10, y0, 20, 3); }
              else if (i === 1) for (const d of [-9, 8]) { g.beginPath(); g.moveTo(d - 5, 0); g.lineTo(d + 5, 0); g.lineTo(d + 5, 18); g.quadraticCurveTo(d + 14, 22, d + 13, 28); g.lineTo(d - 2, 28); g.quadraticCurveTo(d - 6, 24, d - 5, 0); g.fill(); g.save(); g.fillStyle = '#fff'; g.fillRect(d - 5, 2, 10, 4); g.restore(); }
              else if (i === 2) { g.beginPath(); g.moveTo(-13, 0); g.lineTo(13, 0); g.lineTo(17, h); g.lineTo(4, h); g.lineTo(0, 14); g.lineTo(-4, h); g.lineTo(-17, h); g.closePath(); g.fill(); el(g, 9, 22, 4, 4, '#ff8f7a'); }
              else { g.beginPath(); g.moveTo(-15, 0); g.lineTo(15, 0); g.quadraticCurveTo(18, h * .6, 14, h + 6); g.lineTo(-15, h + 6); g.quadraticCurveTo(-12, h * .5, -15, 0); g.fill(); for (const [px, py] of [[-6, 10], [6, 18], [-5, 28], [7, 34]]) el(g, px, py, 3.2, 3.2, '#fff'); } } el(g, -8, 0, 2.6, 5, '#d99a5c'); el(g, 8, 0, 2.6, 5, '#d99a5c'); g.restore(); }
          const x = lerp(X0, X1, .1 + (k + (s.c / 2.1 % 1 > .8 ? smooth((s.c / 2.1 % 1 - .8) * 5) * (k === 3 ? -3 : 1) : 0)) * .265), mv = s.c / 2.1 % 1 > .8; if (b) K.shadow(g, x, 44, 30, 8, .4); fr(g, b, 'sheep', x, 42 + hopY(s) + (mv ? -Math.abs(Math.sin(s.c * 10)) * 4 : 0), .9, feel(s, 1, { step: mv ? Math.sin(s.c * 10) : 0, ...(!mv && s.joy < .5 ? { arm: .85 + Math.sin(T * 6) * .1, lookY: s.see > .15 ? -.9 : -.6 } : {}) }), dark() ? 'night' : 'straw', s.brace * (1 + Math.sin(T * 15) * .4));
        },
        bath(g, b, s) {
          peek(g, b, 100, -68, 31, KID[2], s); const c = s.c, ph = c % 6.4, sp = ph > 2.2 && ph < 3.8, x = -14;
          for (let i = 0; i < 6; i++) { const u = (T * .9 + i / 6) % 1, dx = i % 2 ? -128 : -94; el(g, dx + (i % 3 - 1) * 7, -168 + u * 128, 2.4, 4.6, `rgba(120,200,245,${.9 - u * .4})`); }
          K.shadow(g, x + 6, 26, 122, 20, .5); el(g, x, -34, 104, 24, '#7a4a30'); el(g, x, -36, 98, 20, lin(g, -100, 0, 90, 0, '#9ee6f7', '#58bfe8')); if (dark()) { el(g, x + 52, -38, 14, 5, '#fff7c8'); K.glow(g, x + 52, -38, 40, '#fff1b0', .6); }
          fr(g, b, 'elephant', x - 6, 8 + Math.sin(c * 1.4) * 3 + hopY(s) * .8, 1.08, feel(s, 2, sp && s.joy < .5 ? { joy: .5, lookY: -.6 } : dark() && !wakeful(s) ? { sleep: true } : {}), 'towel', s.brace * .6);
          if (sp && b) for (let i = 0; i < 12; i++) { const u = ((ph - 2.2) * 1.3 + i / 12) % 1; el(g, x + 14 + u * (22 + i % 4 * 13), -78 - Math.sin(u * Math.PI) * (60 + i % 3 * 14) + u * 26, 4, 4.6, 'rgba(120,205,248,.9)'); }
          for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, q = 7 + (i % 3) * 3; el(g, x + Math.cos(a) * 80, -35 + Math.sin(a) * 13 + Math.sin(T * 2 + i) * 1.4, q, q * .86, i % 2 ? '#ffffff' : '#f1f8ff'); }
          g.save(); g.translate(x + 74, -40 + Math.sin(T * 2.2) * 2.4); g.rotate(Math.sin(T * 1.7) * .1); el(g, 0, 0, 14, 9, '#ffd23f'); el(g, -9, -11, 8, 8, '#ffdc5c'); g.fillStyle = '#f39a4a'; g.beginPath(); g.moveTo(-16, -12); g.lineTo(-24, -9); g.lineTo(-15, -7); g.fill(); el(g, -11, -13, 1.5, 1.8, '#46303a'); g.restore();
          const shell = () => { g.beginPath(); g.moveTo(x - 106, -36); g.bezierCurveTo(x - 70, -8, x + 70, -8, x + 106, -36); g.bezierCurveTo(x + 104, 14, x + 56, 34, x, 34); g.bezierCurveTo(x - 56, 34, x - 104, 14, x - 106, -36); g.closePath(); }; g.fillStyle = rad(g, x - 46, -14, 150, '#f0c48c', '#cf9458', '#a3683d', '#754430'); shell(); g.fill();
          if (b) { g.save(); shell(); g.clip(); for (let i = -4; i <= 4; i++) bow(g, 'rgba(90,45,25,.32)', 4, x + i * 24, -30 + (16 - i * i) * .9, x + i * 23, 4, x + i * 13, 34); bow(g, 'rgba(255,240,205,.6)', 5, x - 100, -28, x, 8, x + 100, -28); g.restore(); for (let i = 0; i < 4; i++) { const u = (T * .22 + i / 4) % 1; g.strokeStyle = `rgba(255,255,255,${.9 * (1 - u)})`; g.lineWidth = 1.8; g.fillStyle = `rgba(210,240,255,${.35 * (1 - u)})`; g.beginPath(); g.arc(x - 40 + i * 30 + Math.sin(T + i * 2) * 10, -54 - u * 120, 6 + i * 2, 0, TAU); g.fill(); g.stroke(); } } steam(g, x + 44, -70, T * .7, .45, 1.4);
        },
        band(g, b, s) {
          const bt = s.c * 2.6, q = Math.abs(Math.sin(bt * Math.PI / 2)), sl = dark(), B = sl ? .4 : 1; if (sl) for (const x of [-150, -64, 64, 150]) lantern(g, x, -132 + Math.abs(x) * -.1, 12, x % 4 ? '#ffd35c' : '#ff9d7a', .8 + .2 * Math.sin(T * 3 + x));
          if (b) for (const x of [-112, 0, 112]) K.shadow(g, x, 18, 34, 9, .4);
          fr(g, b, 'cat', -4, 24 + hopY(s) - q * 5 * B, .92, feel(s, 0, { ...(s.joy < .5 ? { joy: sl ? .2 : .56, arm: .35 + q * .3 } : {}), tilt: Math.sin(bt * Math.PI / 2) * .07 }), 'cap', s.brace);
          const fs = sl && !wakeful(s); fr(g, b, 'frog', -112, 16 + hopY(s, 1) - (fs ? 0 : (1 - q) * 4), .95, feel(s, 1, fs ? { sleep: true } : { ...(s.joy < .5 ? { arm: .3 + q * .5 } : {}) }), sl ? 'night' : 'leaf', s.brace);
          K.shadow(g, -100, 38, 44, 10, .4); g.fillStyle = lin(g, -140, 0, -62, 0, '#ffd08a', '#e39a4b', '#a9632f'); g.beginPath(); g.moveTo(-140, -8); g.bezierCurveTo(-138, 34, -66, 34, -62, -8); g.fill(); el(g, -101, -8, 39, 12, '#8a5735'); el(g, -101, -10 + (q > .9 && !fs ? 1.5 : 0), 35, 9.5, '#fff1d6'); if (!fs) for (const d of [-1, 1]) { const u = d > 0 ? q : 1 - q; line(g, '#b57c46', 5, -101 + d * 26, -46 + u * 14, -101 + d * 11, -14 - (1 - u) * 20); el(g, -101 + d * 11, -14 - (1 - u) * 20, 5.5, 5.5, '#ff8a7a'); }
          fr(g, b, 'bunny', 112, 16 + hopY(s, 2) - (1 - q) * 5 * B, .92, feel(s, 2, { flip: true, ...(s.joy < .5 ? { arm: .62 } : {}), tilt: -Math.sin(bt * Math.PI / 2 + 1) * .05 }), 'leaf', s.brace);
          g.save(); g.translate(98, -44 + hopY(s, 2)); g.rotate(-.5 + Math.sin(bt * Math.PI / 2 + 1) * .1); line(g, '#6aa648', 7, 0, 0, -30, 0); g.fillStyle = lin(g, -70, -20, -30, 20, '#ffb0c0', '#ff7a94', '#d24f77'); g.beginPath(); g.moveTo(-28, -5); g.bezierCurveTo(-44, -7, -54, -13, -66, -24); g.quadraticCurveTo(-60, 0, -66, 24); g.bezierCurveTo(-54, 13, -44, 7, -28, 5); g.fill(); el(g, -65, 0, 6, 23, '#ffdbe3'); g.restore();
          for (let i = 0; i < 4; i++) { const u = (s.c * .55 + i / 4) % 1; g.save(); g.globalAlpha *= Math.sin(u * Math.PI) * .9; g.fillStyle = PAL[(i + Math.floor(s.c * .55 + i / 4)) % 5]; K.heartPath(g, 34 - u * 60 + i * 5, -84 - u * 74 + Math.sin(u * 7 + i) * 9, 8 + u * 4); g.fill(); g.restore(); }
        },
        fishing(g, b, s) {
          const c = s.c, ph = c % 8, sw = Math.sin(T * 1.3) * .03, dip = ph > 5 && ph < 5.8 ? smooth((ph - 5) * 4) : 0, ju = ph >= 5.8 && ph < 7 ? (ph - 5.8) / 1.2 : -1;
          { const h = byKey.fishing; g.save(); g.translate(-16 / U, -42 / U); g.scale(.8, .8); peek(g, b, -2, -50, 28, KID[4], h); g.restore(); }
          for (let i = 0; i < 2; i++) { const a = T * (.5 + i * .13) + i * 3, fx = 60 + Math.cos(a) * (150 - i * 40), fy = 10 + Math.sin(a) * 54; g.save(); g.translate(fx, fy); g.rotate(Math.atan2(Math.cos(a) * 54, -Math.sin(a) * 150)); g.fillStyle = 'rgba(20,90,140,.32)'; el(g, 0, 0, 20, 7); g.beginPath(); g.moveTo(-16, 0); g.lineTo(-30, -8); g.lineTo(-30, 8); g.fill(); g.restore(); }
          if (dark()) for (let i = 0; i < 5; i++) { const x = -150 + i * 88, y = 30 - (i % 2) * 40, a = .4 + .5 * Math.sin(T * 2 + i * 2); g.fillStyle = `rgba(255,246,190,${clamp(a, 0, 1)})`; K.starPath(g, x, y, 8, T * .2 + i, 4, .3); g.fill(); }
          g.save(); g.translate(8, Math.sin(T * 1.6) * 2.4); g.rotate(sw); K.shadow(g, 4, 18, 118, 24, .35, '#0d4a6e'); g.fillStyle = '#4f9440'; g.beginPath(); g.moveTo(-122, -14); g.bezierCurveTo(-70, -26, 60, -26, 116, -26); g.bezierCurveTo(70, 0, -60, 4, -122, -14); g.fill();
          const cy = 8 + hopY(s) * .7; fr(g, b, 'cat', -12, cy, .92, feel(s, 0, { ...(ju >= 0 ? { joy: 1 } : dip && s.joy < .5 ? { arm: .5, lookX: 1, lookY: .3 } : s.joy < .5 ? { arm: .28, lookX: s.see > 0 ? s.lx : .7 } : {}), tilt: -dip * .08 }), 'straw', s.brace);
          const tx = 118 - dip * 10, ty = -104 + dip * 34 - (ju >= 0 ? 16 * Math.sin(ju * Math.PI) : 0) + cy; bow(g, '#a9713f', 5, 12, -38 + cy, 60, -92 + cy - dip * 10, tx, ty);
          g.fillStyle = lin(g, 0, -20, 0, 26, '#c9ee82', '#8fce57', '#5a9f43'); g.beginPath(); g.moveTo(-126, -20); g.bezierCurveTo(-84, 2, 70, 0, 122, -34); g.bezierCurveTo(108, 22, 60, 28, 0, 28); g.bezierCurveTo(-60, 28, -108, 14, -126, -20); g.fill(); if (b) { bow(g, 'rgba(245,255,205,.85)', 3.4, -118, -14, 0, 12, 114, -26); for (let i = -3; i <= 4; i++) bow(g, 'rgba(240,255,190,.55)', 2.4, i * 24, 2, i * 26 + 4, 10, i * 22, 24); } bow(g, '#5a9f43', 6, 118, -32, 136, -40, 138, -56);
          const bx = 136, by = 8 + dip * 9 + Math.sin(T * 3) * 1.5; if (ju < 0) { bow(g, 'rgba(255,255,255,.9)', 1.6, tx, ty, tx + 14, lerp(ty, by, .5), bx, by - 8); el(g, bx, by, 7, 7, '#fff'); g.fillStyle = '#f0564a'; g.beginPath(); g.arc(bx, by, 7, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; const u = (T * (dip ? 2 : .6)) % 1; g.globalAlpha *= 1 - u; g.beginPath(); g.ellipse(bx, by + 4, 8 + u * 26, 3 + u * 9, 0, 0, TAU); g.stroke(); g.globalAlpha /= Math.max(.01, 1 - u); }
          else { const u = ju, X = bx - 20 * u, Y = by - Math.sin(u * Math.PI) * 118; bow(g, 'rgba(255,255,255,.9)', 1.6, tx, ty, tx + 6, (ty + Y) / 2, X, Y - 8); g.save(); g.translate(X, Y); g.rotate(-1.2 + u * 3.2); if (dark()) { K.glow(g, 0, 0, 60, '#fff0a0', .9); g.fillStyle = '#ffe37a'; K.starPath(g, 0, 0, 22, T); g.fill(); } else { g.fillStyle = lin(g, 0, -12, 0, 12, '#ff9d6b', '#ff7a5c', '#ffd9b8'); g.beginPath(); g.ellipse(0, 0, 22, 12, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-18, 0); g.lineTo(-36, -13); g.lineTo(-33, 0); g.lineTo(-36, 13); g.fill(); el(g, 12, -3, 3.4, 3.8, '#46303a'); el(g, 11, -4.4, 1.2, 1.2, '#fff'); } g.restore(); if (b) for (let i = 0; i < 8; i++) { const v = clamp(u * 1.4, 0, 1), a = -2.7 + i * .3; el(g, bx + Math.cos(a) * v * 50, by + Math.sin(a) * v * 60 + v * v * 50, 3.4 * (1 - v) + .5, 4.4 * (1 - v) + .5, 'rgba(190,235,255,.95)'); } } g.restore();
        },
        berry(g, b, s) {
          const c = s.c, bite = Math.max(0, Math.sin(c * 5)) * (c % 4 < 2.4 ? 1 : 0), sl = dark() && !wakeful(s);
          fr(g, b, 'mouse', -96, 34 + hopY(s, 1), .8, feel(s, 1, s.joy < .5 ? { arm: .55, lookX: .8, lookY: -.7 } : {}), 'leaf', s.brace); if (b) K.shadow(g, -96, 34, 26, 7, .35);
          fr(g, b, 'pig', -34 + bite * 3, -40 + hopY(s), .84, feel(s, 0, sl ? { sleep: true, tilt: .16 } : s.joy < .5 ? { tilt: .1 + bite * .06, arm: .55, lookX: 1, joy: c % 4 > 2.6 ? .7 : 0 } : {}), sl ? 'night' : 'cap', s.brace); if (sl && b) snore(g, -8, -108, T);
          if (!sl) for (const [x, y] of [[2, -78], [10, -66]]) el(g, x, y, 9, 8, '#ffc9c4'); if (b && bite) for (let i = 0; i < 4; i++) { const u = (c * 1.6 + i / 4) % 1; el(g, 4 + i * 5 - u * 10, -74 + u * 70, 3, 3, '#ff6b72'); }
        },
        nest(g, b, s) {
          const w = s.warm, sh = (1 - w) * Math.sin(T * 34) * 1.6; for (let i = 0; i < 3; i++) { const x = (i - 1) * 36 + sh * (i % 2 ? 1 : -1), up = Math.max(0, Math.sin(T * 5 + i * 1.6)) * w, y = -92 - (i === 1 ? 9 : 0) - up * 8 + hopY(s, i * .5), r = 23 + w * 4; el(g, x, y, r, r * .96, rad(g, x - r * .35, y - r * .4, r * 1.4, tone(w > .5 ? '#ffd94f' : '#d9dcf2', .55), mix('#c3cbea', '#ffd23f', w), mix('#98a4d2', '#eea832', w))); for (const d of [-1, 0, 1]) bow(g, mix('#c3cbea', '#ffd23f', w), 3.4, x, y - r * .9, x + d * 4, y - r - 6, x + d * 8, y - r - 9 - w * 3); const e = '#46303a'; g.strokeStyle = e; g.lineWidth = 2.6; if (w > .5) for (const d of [-1, 1]) { g.beginPath(); g.arc(x + d * 9, y - 1, 4, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } else for (const d of [-1, 1]) el(g, x + d * 9, y - 3, 2.6, 3.4, e); el(g, x - 14, y + 5, 4.4, 3, 'rgba(244,120,106,.45)'); el(g, x + 14, y + 5, 4.4, 3, 'rgba(244,120,106,.45)'); g.fillStyle = '#f08a34'; g.beginPath(); g.moveTo(x - 6, y + 4); g.lineTo(x + 6, y + 4); g.lineTo(x, y + 9 + up * 7); g.fill(); g.beginPath(); g.moveTo(x - 6, y + 3); g.lineTo(x + 6, y + 3); g.lineTo(x, y - 2 - up * 5); g.fill(); if (w < .9) { g.globalAlpha *= 1 - w; g.fillStyle = ['#ff8a7a', '#7cc6f5', '#a5dc7a'][i]; rr(g, x - r * .86, y + r * .42, r * 1.72, 10, 5); g.fill(); g.globalAlpha /= Math.max(.01, 1 - w); } }
          g.strokeStyle = '#a3733f'; g.lineWidth = 5; for (let i = 0; i < 9; i++) { const x = -66 + i * 14.5; bow(g, ['#b98a55', '#dcb47e', '#8f6340'][i % 3], 5, x - 14, -68 + Math.abs(i - 4) * -2.4, x + 4, -58 + (i % 2) * 4, x + 22, -66 + Math.abs(i - 3.4) * -2.6); }
          if (b && w < .9) for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(255,255,255,${(1 - w) * (.5 + .4 * Math.sin(T * 3 + i * 2))})`; K.starPath(g, -80 + i * 32, -62 - (i % 2) * 60, 6, 0, 4, .25); g.fill(); }
        },
        paint(g, b, s) {
          const c = s.c, m = Math.floor(c / 9) % 3, u = clamp((c % 9) / 6.5, 0, 1), X = 26, Y = -86; g.lineCap = 'round'; let px = X, py = Y;
          const arc = (r, a0, col, w, k, sq = 1) => { if (k <= 0) return; k = Math.min(1, k); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(X, Y, r, r * sq, 0, a0, a0 + TAU * k); g.stroke(); px = X + Math.cos(a0 + TAU * k) * r; py = Y + Math.sin(a0 + TAU * k) * r * sq; };
          if (m === 0) { if (u > .5) for (let i = 0; i < Math.floor((u - .5) * 17); i++) { const a = i / 8 * TAU; line(g, '#ff9d4d', 8, X + Math.cos(a) * 46, Y + Math.sin(a) * 46, X + Math.cos(a) * 60, Y + Math.sin(a) * 60); px = X + Math.cos(a) * 60; py = Y + Math.sin(a) * 60; } if (u > .3) el(g, X, Y, 34, 34, '#ffd84f'); arc(34, -1.57, '#ffb53d', 9, u / .3); }
          else if (m === 1) { for (let i = 0; i < 6; i++) { const k = clamp(u * 7 - i, 0, 1); if (k <= 0) continue; const a = i / 6 * TAU - 1.57; el(g, X + Math.cos(a) * 32, Y + Math.sin(a) * 32, 20 * k, 20 * k, ['#ff8aa0', '#ffb0bf'][i % 2]); px = X + Math.cos(a) * 40; py = Y + Math.sin(a) * 40; } if (u > .86) el(g, X, Y, 17, 17, '#ffd84f'); }
          else { g.save(); g.beginPath(); g.rect(X - 70, Y + 62 - 130 * u, 140, 140); g.clip(); g.fillStyle = '#ff6f86'; K.heartPath(g, X, Y, 50); g.fill(); g.fillStyle = '#ffb3c0'; K.heartPath(g, X - 5, Y - 6, 26); g.fill(); g.restore(); px = X + Math.sin(c * 5) * 34; py = Y + 60 - 124 * u; }
          const hx = -92, y = 42 + hopY(s); if (b) K.shadow(g, hx, 42, 32, 8, .4); fr(g, b, 'panda', hx, y, .96, feel(s, 0, u < 1 && s.joy < .5 ? { arm: .5 + Math.sin(c * 6) * .08, lookX: s.see > .15 ? s.lx : .9, lookY: s.see > .15 ? -.9 : -.5 } : { joy: 1 }), 'beret', s.brace); if (u < 1) { const w = Math.sin(c * 6) * 2; line(g, '#b57c46', 5, hx + 28, y - 48, lerp(hx + 28, px, .93), lerp(y - 48, py, .93) + w); el(g, lerp(hx + 28, px, .96), lerp(y - 48, py, .96) + w, 6, 6, ['#ffb53d', '#ff8aa0', '#ff6f86'][m]); }
        },
        dinner(g, b, s) {
          g.save(); g.beginPath(); g.ellipse(0, -53, 78, 61, 0, 0, TAU); g.clip(); const q = Math.max(0, Math.sin(s.c * 3)), sl = dark() && !wakeful(s); K.glow(g, Math.sin(T * 1.4) * 8, -88, 90, '#ffd88a', .5 + nt * .4); line(g, '#8a5a3a', 3, 0, -120, Math.sin(T * 1.4) * 8, -98); el(g, Math.sin(T * 1.4) * 8, -92, 8, 9, '#fff0a8');
          fr(g, b, 'mouse', -36, 16 + hopY(s), .72, feel(s, 0, sl ? { sleep: true, tilt: .1 } : s.joy < .5 ? { arm: .3 + q * .25, tilt: q * .05 } : {})); fr(g, b, 'mouse', 38, 18 + hopY(s, 1), .6, feel(s, 1, { color: '#ffd9c4', ...(sl ? { sleep: true, tilt: -.12 } : s.joy < .5 ? { arm: .3 + (1 - q) * .25 } : {}) })); K.block(g, -90, -14, 180, 16, 4, '#d99a5e'); for (const x of [-34, 36]) { el(g, x, -15, 15, 5, '#e8f2fa'); el(g, x, -16, 11, 3.4, '#ff9d5c'); if (b && !sl) steam(g, x, -20, T, .5, .5); } el(g, 2, -20, 9, 8, '#f0564a'); g.restore();
        },
        reader(g, b, s) {
          g.save(); g.beginPath(); g.ellipse(0, -53, 78, 61, 0, 0, TAU); g.clip(); const ph = s.c % 5, sl = dark() && !wakeful(s); rr(g, -46, -96, 92, 110, 30); g.fillStyle = lin(g, -40, -90, 40, 10, '#ff9d8a', '#e2675f', '#a9434f'); g.fill(); el(g, 58, -26, 7, 14, '#fff6e6'); K.glow(g, 58, -48, 46 + Math.sin(T * 11) * 4, '#ffd06a', .8); el(g, 58, -46, 4, 8, '#fff0a0');
          fr(g, b, 'fox', 0, 24 + hopY(s), .9, feel(s, 0, sl ? { sleep: true, tilt: .1 } : { lookY: s.see > .15 ? -.9 : .8, lookX: s.see > .15 ? s.lx : Math.sin(s.c * 1.3) * .5, ...(s.joy < .5 ? { arm: .3 } : {}) }), sl ? 'night' : undefined); const by = -8 + hopY(s), f = ph > 4.3 ? Math.sin((ph - 4.3) / .7 * Math.PI) : 0; for (const d of [-1, 1]) { g.fillStyle = d > 0 ? '#fffaf0' : '#f3e8da'; g.beginPath(); g.moveTo(0, by); g.quadraticCurveTo(d * 16, by - 8, d * 32, by - 3); g.lineTo(d * 32, by - 27); g.quadraticCurveTo(d * 16, by - 32, 0, by - 23); g.fill(); el(g, d * 16, by - 17, 7, 5, d > 0 ? '#ffb0bf' : '#a9dcf5'); } if (f) { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, by); g.lineTo(lerp(30, -30, (ph - 4.3) / .7), by - 4 - f * 12); g.lineTo(lerp(30, -30, (ph - 4.3) / .7), by - 28 - f * 12); g.lineTo(0, by - 23); g.fill(); } g.restore();
        },
      };
      // まだ家の中にいる子が、窓からそっとのぞく
      function peek(g, b, x, y, r, k, s) { const p = clamp((s.see - .1) * 3, 0, 1); if (k.on || p <= 0 && !dark()) return; if (dark()) K.glow(g, x, y, r * 2.4, '#ffc85a', .5 * nt); if (p > 0) face(g, b, x, y, r, k.kind, p, s); }
      function face(g, b, x, y, r, kind, p, s) { const q = r / 33 * .82; if (!b) { el(g, x, y + 6, r * .7, r * .66, MINI[kind][0]); return; } g.save(); g.beginPath(); g.arc(x, y, r, 0, TAU); g.clip(); el(g, x, y, r, r, 'rgba(120,60,50,.35)'); api.friend(g, kind, { x, y: y + 70 * q + 4 + (1 - easeBack(p)) * 62 + hopY(s) * .5, s: q, joy: s.see > .8 ? 1 : 0, lookY: -.7, lookX: s.lx, blink: (T + s.o) % 3.3 < .13, t: T + s.o }); g.restore(); }

      /* ================= つぼみと花 ================= */
      function budArt(g, h, c, t = 0) { // 閉じたつぼみ（原点は下、高さ h）
        const w = h * .36; g.fillStyle = tone(c, -.26); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * 1.5, -h * .2, -w * 1.1, -h * .8, 0, -h); g.bezierCurveTo(w * 1.1, -h * .8, w * 1.5, -h * .2, 0, 0); g.fill();
        g.fillStyle = lin(g, -w, -h, w, 0, tone(c, .6), c, tone(c, -.18)); g.beginPath(); g.moveTo(-w * .1, 0); g.bezierCurveTo(-w * 1.55, -h * .2, -w * 1.1, -h * .78, w * .08, -h); g.bezierCurveTo(-w * .1, -h * .6, w * .4, -h * .3, -w * .1, 0); g.fill(); g.fillStyle = lin(g, -w * .5, -h * .9, w, 0, tone(c, .42), c, tone(c, -.12)); g.beginPath(); g.moveTo(w * .1, 0); g.bezierCurveTo(w * 1.5, -h * .2, w * 1.05, -h * .7, w * .1, -h * .96); g.bezierCurveTo(w * .5, -h * .6, -w * .4, -h * .35, w * .1, 0); g.fill();
        bow(g, 'rgba(255,255,255,.55)', Math.max(.6, h * .03), -w * .72, -h * .3, -w * .86, -h * .58, -w * .3, -h * .86); for (const [a, l] of [[-2.36, .5], [-.78, .5], [-1.57, .4]]) K.leaf(g, 0, h * .02, h * l, a + Math.sin(t) * .02, a === -1.57 ? '#8fd05a' : '#6fb648', .4);
      }
      function smallBud(g, b, s) {
        const [x, y] = s.bud, o = Math.max(0, s.op.v), c = colOf(s.i), h = s.heat, sh = h > .05 && !s.open ? Math.sin(T * 40) * h * 1.6 : 0; g.save(); g.translate(x, y); if (b) K.shadow(g, 2, 2, 30, 8, .4, '#24401f'); const sw = Math.sin(T * 1.5 + s.i) * 3 + gustX * gust * 16;
        bow(g, '#5b9a3d', 7, 0, 2, -2, -20, sw, -42 - o * 14); K.leaf(g, 0, -4, 38, -.5, '#8bd158', .4); K.leaf(g, 0, -4, 34, -2.7, '#74c04c', .4); g.translate(sw + sh, -40 - o * 14);
        if (o < .4) { const k = (1 + h * .55) * (1 - o * 1.6); g.save(); g.scale(k * (1 + Math.sin(T * 9) * .04 * h), k); budArt(g, 46, c, T); g.restore(); }
        if (o > .03) { if (b || o < .98) K.glow(g, 0, -8, 90 * o, tone(c, .3), .3); K.flower(g, 0, -8, 45 * o, c, { open: Math.min(1.1, o), n: 7, rot: Math.sin(T * .8 + s.i) * .12 + (1 - o) * 2 }); el(g, 0, -8, 8 * o, 8 * o, '#ffb53d'); } g.restore();
      }
      const petal = (g, a, l, w, c, k, sq = 1, dk = 0) => { // k: ふちの光。ひとまわり暗い下敷きで重なりを見せる
        g.save(); g.scale(1, sq); g.rotate(a); const p = () => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * .5, -l * .2, -w * 1.08, -l * .72, -w * .34, -l * .96); g.quadraticCurveTo(-w * .1, -l * 1.03, 0, -l * .985); g.quadraticCurveTo(w * .1, -l * 1.03, w * .34, -l * .96); g.bezierCurveTo(w * 1.08, -l * .72, w * .5, -l * .2, 0, 0); g.closePath(); };
        g.save(); g.translate(w * .05, l * .012); g.scale(1.035, 1.012); g.fillStyle = alpha(tone(DEEP[c] || c, -.45), .4); p(); g.fill(); g.restore(); const q = g.createLinearGradient(0, 0, 0, -l); q.addColorStop(0, deep(c, 1)); q.addColorStop(.4, deep(c, .62 + dk * .38)); q.addColorStop(.76, deep(c, dk)); q.addColorStop(1, mix(deep(c, dk), '#ffffff', .5)); g.fillStyle = q; p(); g.fill();
        g.lineCap = 'round'; g.lineWidth = l * .009; for (const d of [-.42, -.2, 0, .2, .42]) { g.strokeStyle = d ? 'rgba(255,255,255,.26)' : 'rgba(255,255,255,.36)'; g.beginPath(); g.moveTo(d * w * .3, -l * .2); g.quadraticCurveTo(d * w * 1.7, -l * .56, d * w * 1.06, -l * .86); g.stroke(); } if (k) { g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = l * .013; g.beginPath(); g.moveTo(-w * .66, -l * .5); g.bezierCurveTo(-w * .88, -l * .74, -w * .52, -l * .93, -w * .24, -l * .955); g.stroke(); } g.restore(); };
      const colA = () => colOf(order.length ? order[0] : 0), colB = () => colOf(order.length > 1 ? order[1] : 1);
      function bigFlower(g, b) {
        const o = Math.max(0, bigOpen.v), n = bigSwell.v, c1 = colA(), c2 = colB(); g.save(); g.translate(HUB[0], HUB[1]); K.shadow(g, 6, 2, 50 + 110 * o, 14 + 26 * o, .5, '#3c3018');
        if (o < .5) { const k = (.62 + n * .5) * (1 - o * 1.4) * (1 + bigKick.v * .5), h = 92; g.save(); g.scale(k * (1 - bigKick.v * .3), k); if (n > .1) K.glow(g, 0, -h * .5, 70 + n * 60, '#fff0a8', .28 * n + (show >= 0 ? .5 : 0)); for (const [a, l] of [[-2.8, 46], [-.34, 46], [2.9, 38], [.2, 38]]) K.leaf(g, 0, -4, l, a, '#74bb4b', .34); budArt(g, h, c1, T); if (n > .1) K.glow(g, 0, -h * .7, 36, '#fffbd8', .5 * n * (.8 + .2 * Math.sin(T * 5))); g.restore(); }
        if (o > .02) {
          const sway = Math.sin(T * 1.3) * .02; for (let i = 0; i < 6; i++) K.leaf(g, 0, -4, 128 * o, [-2.95, -.2, 2.75, .4, -2.6, -.55][i], i % 2 ? '#7cc552' : '#5fa945', .3);
          for (let i = 0; i < 9; i++) { const u = clamp(o * 1.5 - Math.abs(i - 4) * .09, 0, 1.12), a = (i - 4) * .36 * Math.min(1, o + .1) + sway * (i - 4); petal(g, a, (166 - Math.abs(i - 4) * 5) * u, 44 * u, c1, true, 1, .6); }
          for (let i = 0; i < 8; i++) { const u = clamp(o * 1.5 - .12 - Math.abs(i - 3.5) * .08, 0, 1.1), a = (i - 3.5) * .4 * Math.min(1, o + .1) - sway * (i - 3.5); petal(g, a, 128 * u, 39 * u, c1, true); }
          for (let i = 0; i < 7; i++) { const u = clamp(o * 1.5 - .25, 0, 1.08); petal(g, (i - 3) * .42, 90 * u, 32 * u, c2, false); }
          for (let i = 0; i < 9; i++) { const u = clamp(o * 1.4 - .05, 0, 1.05), a = Math.PI + (i - 4) * .37; petal(g, a, 132 * u, 48 * u, c1, true, .42, i % 2 ? 0 : .35); }
          const q = clamp(o, 0, 1); el(g, 0, 1, 112 * q, 31 * q, '#c9802e'); el(g, 0, -3, 110 * q, 29 * q, rad(g, -20, -10, 110, '#fff6b8', '#ffdf6b', '#f7b53f')); if (b) for (let i = 0; i < 64; i++) { const a = i * 2.4, d = Math.sqrt(i / 64) * .95; el(g, Math.cos(a) * 106 * d * q, -3 + Math.sin(a) * 27 * d * q, 1.8, 1.3, i % 2 ? '#ffb83f' : '#fff3a8'); }
          for (let i = 0; i < 15; i++) { const a = Math.PI * (i / 14), x = Math.cos(a) * 109 * q, y = -2 + Math.sin(a) * 29 * q; line(g, '#f3b13f', 1.4, x, y, x * 1.03, y - 7 * q); K.glow(g, x * 1.03, y - 8 * q, 11, '#fff0a0', .7 + .3 * Math.sin(T * 6 + i)); el(g, x * 1.03, y - 8 * q, 2.4, 2.4, '#fff9d8'); }
        } g.restore();
      }

      /* ================= 世界の動くもの ================= */
      const E = [...SPOT.map(s => ({ y: s.y + 4, t: 0, o: s })), ...EXTRA.slice(0, 5).map(s => ({ y: s.y + 4, t: 0, o: s })), ...HUT.map(s => ({ y: s.y + 1, t: 1, o: s })), ...WALK.map(o => ({ y: 0, t: 2, o })), ...KID.map(o => ({ y: 0, t: 3, o })), { y: HUB[1] + 6, t: 4, o: null }];
      const riverL = (() => { let s = 0; const a = [0]; for (let i = 1; i < RIVER.length; i++) a.push(s += Math.hypot(RIVER[i][0] - RIVER[i - 1][0], RIVER[i][1] - RIVER[i - 1][1])); return a; })();
      const riverAt = (d, out) => { let i = 1; while (i < riverL.length - 1 && riverL[i] < d) i++; const q = clamp((d - riverL[i - 1]) / (riverL[i] - riverL[i - 1]), 0, 1), a = RIVER[i - 1], b = RIVER[i]; out[0] = lerp(a[0], b[0], q); out[1] = lerp(a[1], b[1], q); out[2] = Math.atan2(b[1] - a[1], b[0] - a[0]); return out; };
      const RL = riverL[riverL.length - 1], SMOKE = [[SPOT[0].x + 21 * U, SPOT[0].y - 272 * U, 1], [212, 474 - 236 * .7 * U, .7], [812, 712 - 236 * .72 * U, .7]], WIN = [], tmp = [0, 0, 0];
      for (const h of HUT) WIN.push([h.x + h.wx * h.s * U, h.y + h.wy * h.s * U, h.s]); WIN.push([SPOT[0].x - 2 * U, SPOT[0].y - 58 * U, 1], [SPOT[1].x - 42 * U, SPOT[1].y - 60 * U, 1], [SPOT[2].x + 100 * U, SPOT[2].y - 68 * U, 1], [SPOT[4].x - 16.5, SPOT[4].y - 42 - 9, .8], [330, 780, 2], [860, 824, 2]);

      function water(g, b, vis) {
        g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const d = ((i / 26 * RL + T * 26) % RL); riverAt(d, tmp); const x = tmp[0] + Math.sin(i * 5.1) * 9, y = tmp[1] + Math.cos(i * 3.7) * 3; if (!vis(x, y, 12) || ((x - 616) / 100) ** 2 + ((y - 700) / 42) ** 2 < .8 || Math.abs(x - 850) < 46 && Math.abs(y - 424) < 16) continue; const l = 5 + (i % 4) * 2; bow(g, `rgba(255,255,255,${.38 + .3 * Math.sin(T * 2 + i)})`, 1.5, x - Math.cos(tmp[2]) * l, y - Math.sin(tmp[2]) * l, x + 1.6, y, x + Math.cos(tmp[2]) * l, y + Math.sin(tmp[2]) * l); }
        if (vis(616, 700, 100)) for (let i = 0; i < 7; i++) { const a = i * 1.7, x = 616 + Math.cos(a) * (40 + i * 6), y = 700 + Math.sin(a) * (16 + i * 2) + Math.sin(T + i) * .8, l = 8 + (i % 3) * 5; bow(g, `rgba(255,255,255,${.3 + .25 * Math.sin(T * 1.6 + i * 2)})`, 1.2, x - l, y, x, y - 1.6, x + l, y); }
        if (vis(494, 830, 100)) { // 小さな滝
          const gr = lin(g, 0, 742, 0, 906, '#a4ebf8', '#6fcdf0', '#8edcf4'); g.fillStyle = gr; g.beginPath(); g.moveTo(478, 746); g.quadraticCurveTo(494, 736, 516, 742); g.bezierCurveTo(516, 800, 512, 850, 517, 904); g.quadraticCurveTo(494, 912, 470, 904); g.bezierCurveTo(476, 850, 474, 790, 478, 746); g.fill();
          for (let i = 0; i < 12; i++) { const x = 480 + (i * 7.3 % 33), u = (T * (.7 + (i % 3) * .12) + i * .37) % 1, y = 748 + u * 142; bow(g, `rgba(255,255,255,${.75 * Math.sin(u * Math.PI)})`, 1.6 + (i % 3) * .7, x, y, x + 1, y + 8, x, y + 16); }
          for (let i = 0; i < 9; i++) { const u = (T * .9 + i / 9) % 1, q = 5 + (i % 3) * 3; el(g, 474 + i * 5.2 + Math.sin(i * 9) * 4, 904 - Math.sin(u * Math.PI) * 9, q * (1 - u * .4), q * .7 * (1 - u * .4), `rgba(255,255,255,${.75 * (1 - u)})`); } for (let i = 0; i < 3; i++) { const u = (T * .5 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - u)})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(494, 907, 20 + u * 34, 5 + u * 10, 0, 0, TAU); g.stroke(); }
        }
      }
      const headSprite = {}; const daisyHead = (g, r, c) => { for (const k of [0, 1]) for (let i = 0; i < 17; i++) { const a = (i + k * .5) / 17 * TAU; g.save(); g.rotate(a); g.fillStyle = k ? lin(g, 0, 0, 0, -r, tone(c, -.2), c, tone(c, .3)) : tone(c, -.16); g.beginPath(); g.moveTo(-r * .07, -r * .1); g.bezierCurveTo(-r * .2, -r * .6, -r * .13, -r * (k ? .97 : 1.02), 0, -r * (k ? .97 : 1.02)); g.bezierCurveTo(r * .13, -r * (k ? .97 : 1.02), r * .2, -r * .6, r * .07, -r * .1); g.fill(); g.restore(); } el(g, r * .02, r * .04, r * .34, r * .34, '#c9862e'); el(g, 0, 0, r * .33, r * .33, rad(g, -r * .1, -r * .12, r * .42, '#fff0a2', '#ffd045', '#efa02c')); for (let i = 0; i < 50; i++) { const a = i * 2.4, d = Math.sqrt(i / 50) * r * .3; el(g, Math.cos(a) * d, Math.sin(a) * d, r * .018, r * .018, i % 2 ? '#f0982a' : '#fff2ac'); } };
      for (const c of ['#ffffff', '#ffd9e2', '#fff2b8']) headSprite[c] = api.layer(200, 200, g => { g.translate(100, 100); daisyHead(g, 96, c); }, 1);
      function daisy(g, b, d, i) {
        const sw = Math.sin(T * .9 + d.p) * 5 + gustX * gust * 14, x = d.x + sw, y = d.y + Math.abs(d.b.v) * -14, k = 1 + d.b.v * .12; g.strokeStyle = lin(g, d.x - 6, 0, d.x + 8, 0, '#86c755', '#4e9440'); g.lineWidth = d.r * .13; g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x + 10, d.y + d.h + 60); g.quadraticCurveTo(d.x - 14, d.y + d.h * .5, x, y); g.stroke(); K.leaf(g, d.x + 2, d.y + d.h * .62, d.r * 1.1, -.55 + sw * .01, '#7cc250', .34); K.leaf(g, d.x + 4, d.y + d.h * .78, d.r, -2.6 - sw * .01, '#66ae48', .34);
        g.save(); g.translate(x, y); g.scale(k, k * .68); g.rotate(d.p + sw * .01); if (b) daisyHead(g, d.r, d.c); else g.drawImage(headSprite[d.c], -d.r * 1.04, -d.r * 1.04, d.r * 2.08, d.r * 2.08); g.restore();
        if (i === 0) { const s = byKey.parasol, sl = dark() && !wakeful(s); g.save(); g.translate(x, y); g.scale(U, U); // 日光浴のアヒル
          K.shadow(g, 6, 8, 70, 18, .4, '#a0621c'); g.save(); g.translate(44, 6); g.rotate(.16); line(g, '#fff6e6', 5, 0, 0, 0, -132); for (let q = 0; q < 6; q++) { g.fillStyle = q % 2 ? '#fff8ee' : '#ff8290'; g.beginPath(); g.moveTo(0, -162); g.quadraticCurveTo(-74 + q * 24.6, -156, -84 + q * 28, -112); g.quadraticCurveTo(-70 + q * 28, -122, -56 + q * 28, -112); g.quadraticCurveTo(-50 + q * 24.6, -156, 0, -162); g.fill(); } el(g, 0, -163, 5, 5, '#ffd35c'); g.restore();
          g.fillStyle = lin(g, -60, 0, 30, 0, '#a9dcf5', '#6db8ea'); rr(g, -58, -6, 84, 15, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; for (let q = 0; q < 4; q++) g.fillRect(-48 + q * 20, -6, 7, 15); fr(g, b, 'duck', -16, 4 + hopY(s), .86, feel(s, 0, sl ? { sleep: true, tilt: -.1 } : s.joy < .5 ? { tilt: Math.sin(T * 1.2) * .06, arm: .2 } : {}), sl ? 'night' : undefined); if (!sl && s.see < .2) { const Y = 4 - 71 * .86; line(g, '#46303a', 4, -34, Y - 1, 6, Y - 1); el(g, -26, Y + 2, 9, 8, '#46303a'); el(g, -4, Y + 2, 9, 8, '#46303a'); el(g, -29, Y, 3, 2, '#9fb9d8'); el(g, -7, Y, 3, 2, '#9fb9d8'); } else if (sl && b) snore(g, 16, -60, T); g.restore(); }
      }
      function kidDraw(g, b, k) {
        if (k.k.v < .02) return; const big = show >= 0 ? k.sz : 0, s = lerp(.76 * U, .42, big) * k.k.v, o = { joy: k.joy, step: k.step, lookX: clamp((F.x - k.x) / 24, -1, 1), lookY: -.6, blink: (T + k.i * .7) % 3.4 < .13, t: T + k.i, tilt: k.tilt || 0, flip: k.face < 0 };
        if (k.brace > .3) { o.tilt += gustX * .16; o.arm = .95; o.blink = true; } const y = k.y - Math.abs(k.hop.v) * 6 * (1 + big) - Math.abs(k.step) * 1; if (b || big) K.shadow(g, k.x + 1, k.y, 34 * s, 9 * s, .4); fr(g, b || big > .3, k.kind, k.x, y, s, o);
        const f = PET[(k.i + k.r) % 5], q = 17 * s; g.save(); g.translate(k.x, y); g.rotate(o.tilt); g.drawImage(f, 9 * s - q, -101 * s * (1 + o.joy * .03) - q - (k.brace || 0) * 3, q * 2, q * 2); g.restore();
      }
      function lensFlower(g, X, Y, R) { // ごほうび: 虫めがねの光が、画面いっぱいの花になる
        const e = show > 8.7 ? 1 - smooth((show - 8.7) * 1.5) : 1, c1 = colA(), c2 = colB(), sw = Math.sin(T * .9) * .03; g.save(); g.translate(X, Y); K.shadow(g, 14, 26, R * 2.1, R * 2, .3 * e, '#3a2440');
        for (const [n, l, w, c, d, o, dir, dk] of [[12, 2.02, .52, c1, 0, 0, 1, .7], [12, 1.78, .46, c1, .1, .5, -1, .1], [12, 1.42, .32, c2, .2, 0, 1, 0]]) for (let i = 0; i < n; i++) { const u = easeBack(clamp((show - 1 - d - (i % 3) * .07) * 1.5, 0, 1)) * e; if (u < .05) continue; const b = 1 + .018 * Math.sin(T * 6.5 + i * 2.1); petal(g, (i + o) / n * TAU + sw * dir + (1 - u) * .5 * dir, R * l * lerp(.5, 1, u) * b, R * w * u, c, true, 1, dk); }
        g.restore();
      }
      const BACK = ['bear', 'sheep', 'elephant', 'frog'], stageX = i => HUB[0] + (i - 2) * 41, beatOf = () => Math.max(0, show - 1) / .48;
      function stageBack(g, b) { if (show < 1.1) return; for (let i = 0; i < 4; i++) { const u = clamp((show - 1.1 - i * .12) * 2.4, 0, 1) * (1 - clamp((show - 8.7) * 1.6, 0, 1)); if (u <= 0) continue; const bt = beatOf() + i * .5, y = HUB[1] - 15 - Math.abs(Math.sin(bt * Math.PI)) * 5 + (1 - easeBack(u)) * 34; fr(g, true, BACK[i], HUB[0] + (i - 1.5) * 44, y, .43 * u, { joy: 1, t: T + i, tilt: Math.sin(bt * Math.PI / 2) * .1, lookY: -.4 }, nt > .5 ? 'night' : ['baker', 'straw', 'towel', 'leaf'][i]); } }
      function live(g, b, vis) {
        water(g, b, vis);
        for (const p of plants) if (vis(p.x, p.y, 16)) { const k = easeBack(Math.min(1, p.t * 2.2)) * (p.t > p.life ? Math.max(0, 1 - (p.t - p.life)) : 1); if (k <= 0) continue; const r = p.r * k; if (p.w) { const y = p.y + Math.sin(T * 1.5 + p.x) * .7; el(g, p.x + 1, y + 1.6, r * 1.3, r * .56, 'rgba(20,80,110,.35)'); el(g, p.x, y, r * 1.3, r * .56, '#6fb648'); g.save(); g.translate(p.x, y - 1.4 * k); g.scale(1, .72); g.drawImage(PET[p.c], -r, -r, r * 2, r * 2); g.restore(); continue; } const sw = Math.sin(T * 1.4 + p.x) * .7 + gustX * gust * 3; line(g, '#5b9a3d', 1.3, p.x, p.y, p.x + sw * k, p.y - 9 * k); g.save(); g.translate(p.x + sw * k, p.y - 9 * k); g.rotate(p.a + sw * .05); g.drawImage(PET[p.c], -r, -r, r * 2, r * 2); g.restore(); }
        for (const [x, y, k] of SMOKE) if (vis(x, y - 24, 50)) for (let i = 0; i < 5; i++) { const u = (T * .16 + i / 5) % 1; el(g, x + Math.sin(T * .8 + u * 5) * 3 * u + u * (7 + gustX * gust * 30), y - u * 44 * k, (2.4 + u * 7) * k, (2.2 + u * 6) * k, `rgba(255,255,255,${.62 * Math.sin(Math.min(1, u * 1.15) * Math.PI)})`); }
        for (const e of E) { const o = e.o;
          if (e.t === 0) { if (!vis(o.x, o.y - 20, 66)) continue; g.save(); g.translate(o.x, o.y); g.scale(U * (o.z || 1), U * (o.z || 1)); STORY[o.key](g, b, o); if (o.bud) smallBud(g, b, o); g.restore(); }
          else if (e.t === 1) { if (o.pop.v < .02 && nt < .02 || !vis(o.x, o.y - 14, 40)) continue; g.save(); g.translate(o.x, o.y); g.scale(U * o.s, U * o.s); if (o.pop.v > .02) face(g, b, o.wx, o.wy, 33, o.who, clamp(o.pop.v, 0, 1), o); g.restore(); }
          else if (e.t === 2) { if (!vis(o.x, o.y - 8, 18)) continue; const s = .74 * U; if (b) K.shadow(g, o.x + 1, o.y, 34 * s, 9 * s, .4); const st = o.rest > 0 ? 0 : Math.sin(T * 9 + o.i); fr(g, b, o.kind, o.x, o.y - Math.abs(st) * .9 - Math.abs(o.hop.v) * 5, s, { joy: o.joy, step: st, flip: o.face < 0, scarf: o.scarf, lookY: o.see > .1 ? -.9 : 0, lookX: o.see > .1 ? 0 : .6, t: T + o.i * 3, blink: (T + o.i) % 3.1 < .13, tilt: st * .04, ...(o.brace > .3 ? { arm: .95 } : {}) }, o.i === 1 ? 'straw' : o.i === 2 ? 'cap' : undefined, o.brace || 0); if (nt > .3) { K.glow(g, o.x + o.face * 5, o.y - 7, 20, '#ffd46a', .8 * nt); el(g, o.x + o.face * 5, o.y - 7, 1.7, 2.1, '#fff3b8'); } }
          else if (e.t === 3) { if (o.k.v > .02 && (show >= 0 || vis(o.x, o.y - 8, 18))) kidDraw(g, b, o); }
          else if (vis(HUB[0], HUB[1] - 50, 170)) { bigFlower(g, b); stageBack(g, b); } }
        DAISY.forEach((d, i) => { if (vis(d.x, d.y + d.h * .5, d.r + d.h * .6 + 30)) daisy(g, b, d, i); });
        if (vis(PORO.x, PORO.y - 70, 100)) { const dx = L.x - PORO.x, dy = L.y - PORO.y + 60, q = poroT > 0 || joyT > 0 || show > 1; K.shadow(g, PORO.x + 6, PORO.y, 62, 15, .5, '#143a22'); api.buddy(g, { ...PORO, y: PORO.y - Math.abs(Math.sin(T * 6)) * (q ? 9 : 0), lookX: dx / 420, lookY: dy / 380, joy: q ? 1 : 0, blink: T % 3.7 < .13, t: T, tilt: q ? Math.sin(T * 6) * .06 : 0 }); }
        wm.draw(g);
      }
      function light(g, b, vis) { // 時間のうつりかわり
        if (nt > .01 || dw > .01) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = mix(mix('#ffffff', '#ffd2c4', dw * (b ? .4 : .75)), b ? '#5a6cd0' : '#3c4cb4', nt * (b ? .62 : .88)); g.fillRect(-240, -60, 1846, 1144); g.restore(); }
        if (nt > .01) { const f = i => .86 + .14 * Math.sin(T * 3 + i * 1.9); LAMP.forEach(([x, y], i) => { if (vis(x, y - 18, 40)) { K.glow(g, x + 5, y - 12, 74, '#ffb545', .6 * nt * f(i)); K.glow(g, x + 5, y - 20, 34, '#ffc659', .8 * nt * f(i)); K.glow(g, x + 5, y - 20, 11, '#fff3b8', nt); K.glow(g, x + 4, y - 1, 26, '#ffc659', .4 * nt); } }); WIN.forEach(([x, y, s], i) => { if (vis(x, y, 40)) { K.glow(g, x, y + 6, 46 * s, '#ff9f45', .5 * nt * f(i + 4)); K.glow(g, x, y, 20 * s, '#ffb84d', .8 * nt * f(i + 4)); if (!b) K.glow(g, x, y, 8 * s, '#fff0b0', nt); } }); if (vis(HUB[0], HUB[1] - 60, 120)) K.glow(g, HUB[0], HUB[1] - 50, 120, tone(colA(), .2), .5 * nt * (.3 + bigSwell.v)); for (const s of SPOT) if (s.op.v > .1 && vis(s.x, s.y, 60)) K.glow(g, s.x + s.bud[0] * U, s.y + (s.bud[1] - 60) * U, 32, tone(colOf(s.i), .3), .7 * nt); if (vis(1330, 0, 9999) && !b) { for (let i = 0; i < 26; i++) { const x = (i * 197) % 1366, y = (i * 53) % 190; g.fillStyle = `rgba(255,250,220,${nt * (.45 + .4 * Math.sin(T * 1.7 + i * 2.1))})`; K.starPath(g, x, y, 4 + i % 3 * 1.6, 0, 4, .3); g.fill(); } K.glow(g, 1016, 66, 190, '#fff3c4', .55 * nt); el(g, 1016, 66, 40, 40, K.alpha('#fff7d6', nt)); el(g, 1004, 56, 9, 8, K.alpha('#f3dfa8', nt * .6)); el(g, 1030, 76, 7, 6, K.alpha('#f3dfa8', nt * .6)); } }
        if (dw > .01 && !b) K.glow(g, 1240, 20, 620, '#ffb27a', .5 * dw);
      }

      /* ================= レンズ ================= */
      const LC = api.canvas(720, 720), lg = LC.getContext('2d'), RINGS = [1, .978, .955, .928, .897, .86, .815, .76, .69, .6].map((f, i, a) => { const m = i < a.length - 1 ? (f + a[i + 1]) / 2 : 0; return [f, 1 / (1 + .18 * Math.pow(m, 7))]; });
      const frameL = api.layer(460, 700, g => { g.translate(230, 230); lensFrame(g, K, R0, 226); });
      const glassL = api.layer(400, 400, g => { g.translate(200, 200); g.beginPath(); g.arc(0, 0, 200, 0, TAU); g.clip(); const q = g.createRadialGradient(0, 0, 130, 0, 0, 200); q.addColorStop(0, 'rgba(70,50,60,0)'); q.addColorStop(.72, 'rgba(70,45,60,.07)'); q.addColorStop(.92, 'rgba(60,35,50,.28)'); q.addColorStop(1, 'rgba(50,25,40,.55)'); g.fillStyle = q; g.fillRect(-200, -200, 400, 400); g.lineCap = 'round'; // うつりこみ
        g.save(); g.rotate(-.12); g.fillStyle = lin(g, -150, -170, -40, -60, 'rgba(255,255,255,.62)', 'rgba(255,255,255,.05)'); g.beginPath(); g.arc(0, 0, 184, -2.75, -1.72); g.quadraticCurveTo(-78, -122, -170, -70); g.closePath(); g.fill(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 184, .42, 1.12); g.stroke(); g.strokeStyle = 'rgba(255,244,205,.42)'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 191, .2, 1.35); g.stroke(); el(g, -104, -92, 11, 7, 'rgba(255,255,255,.6)', -.8); }, 1.25);
      const beamL = api.layer(200, 400, g => { for (let i = 0; i < 12; i++) { g.fillStyle = lin(g, 0, 0, 0, 400, 'rgba(255,246,196,0)', 'rgba(255,246,196,.075)'); g.fillRect(i * 6, 0, 200 - i * 12, 400); } }, 1);
      const rayL = api.layer(640, 640, g => { g.translate(320, 320); const q = g.createRadialGradient(0, 0, 60, 0, 0, 320); q.addColorStop(0, 'rgba(255,240,180,.17)'); q.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = q; for (let i = 0; i < 16; i++) for (let j = 0; j < 6; j++) { const a = i / 16 * TAU, w = (i % 2 ? .085 : .14) * (1 - j * .15); g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * 340, Math.sin(a - w) * 340); g.lineTo(Math.cos(a + w) * 340, Math.sin(a + w) * 340); g.fill(); } }, 1);
      const warmSpot = () => { let q = null; for (const s of SPOT) if (!s.open && s.heat > .02 && (!q || s.heat > q.heat)) q = s; return q; };
      function lensView() {
        const h = L.R * 1.18, k = 360 / h, v = viewR(), vis = (x, y, r) => x + r > F.x - v && x - r < F.x + v && y + r > F.y - v && y - r < F.y + v; lg.setTransform(1, 0, 0, 1, 0, 0); lg.globalAlpha = 1; lg.globalCompositeOperation = 'source-over'; lg.save(); lg.setTransform(k * L.Z, 0, 0, k * L.Z, 360 - F.x * k * L.Z, 360 - F.y * k * L.Z); lg.imageSmoothingQuality = 'high';
        lg.fillStyle = '#4b9043'; lg.fillRect(F.x - v, F.y - v, v * 2, v * 2); lg.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h); for (const S of [204, 102]) for (const p of pool) if (p.s === S && p.x < F.x + v && p.x + S > F.x - v && p.y < F.y + v && p.y + S > F.y - v) lg.drawImage(p.c, p.x, p.y, S, S);
        live(lg, true, vis); light(lg, true, vis);
        const s = warmSpot(); if (s) { const x = s.x + s.bud[0] * U, y = s.y + (s.bud[1] - 58) * U, q = smooth(s.heat); K.glow(lg, x, y, lerp(70, 30, q), '#ffc94f', .16 + .2 * q); lg.strokeStyle = `rgba(255,248,196,${.75 * q})`; lg.lineWidth = .9; lg.beginPath(); lg.arc(x, y, lerp(34, 9.5, q), 0, TAU); lg.stroke(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + T * .7, u = (T * .9 + i * .29) % 1, d = lerp(38, 9, u); K.glow(lg, x + Math.cos(a) * d, y + Math.sin(a) * d, 3.4, '#fff3b0', q * Math.sin(u * Math.PI)); } } else if (warmV > .02 && show < 0) K.glow(lg, F.x, F.y, lerp(60, 34, warmV), '#ffe08a', .24 * warmV);
        for (let i = 0; i < 9; i++) { const x = F.x + ((i * 23.7 + T * (2 + i % 3) - F.x * 1.25) % 92 + 92) % 92 - 46, y = F.y + ((i * 31.3 - T * 1.6 - F.y * 1.25) % 92 + 92) % 92 - 46; K.glow(lg, x, y, 1.1 + (i % 3) * .5, '#fffbe0', .5 + .3 * Math.sin(T * 2 + i)); } // 光の中のほこり
        lg.restore();
      }

      /* ================= 進行 ================= */
      const MEL = [[2, 3, 5, 3, 4, 3, 2, -9, 1, 2, 3, 2, 1, 0, 1, -9, 2, 3, 5, 6, 5, 4, 3, 4, 5, -9, 3, -9, 5, -9, -9, -9], [5, -9, 4, 3, 2, -9, 3, -9, 4, -9, 3, 2, 1, -9, -9, -9, 2, -9, 3, 4, 5, -9, 4, 3, 2, -9, 1, -9, 0, -9, -9, -9], [0, 2, 3, 5, 4, -9, 3, -9, 1, 3, 4, 6, 5, -9, 4, -9, 5, 4, 3, 2, 3, 4, 5, 7, 5, -9, 3, 5, 5, -9, -9, -9]];
      const wet = (x, y) => { if (((x - 616) / 92) ** 2 + ((y - 700) / 36) ** 2 < 1) return true; for (let i = 1; i < RIVER.length; i++) { const a = RIVER[i - 1], b = RIVER[i], dx = b[0] - a[0], dy = b[1] - a[1], q = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); if (Math.hypot(x - a[0] - dx * q, y - a[1] - dy * q) < 16) return Math.hypot(x - 850, y - 428) > 40; } return false; };
      function plant(x, y, c, r) { if (!onDisc(x, y, 1.02) && y < 300) return; if (plants.length >= 84) plants.shift(); plants.push({ x, y, c, w: wet(x, y), r: r || api.range(5, 7.5), a: api.range(0, 6), t: -api.range(0, .5), life: api.range(150, 210) }); plants.sort((a, b) => a.y - b.y); }
      function burst(x, y, n, C, sp, r, kinds = ['petal', 'spark', 'dot']) { for (let i = 0; i < n; i++) { const a = i / n * TAU + api.range(-.2, .2), v = sp * api.range(.5, 1.1); wm.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .8 - sp * .3, g: sp * .7, drag: 1.4, life: api.range(.8, 1.7), r: r * api.range(.7, 1.2), kind: api.pick(kinds), color: api.pick(C), rot: api.range(0, 6), spin: api.range(-4, 4), sway: 4 }); } }
      function openSpot(s) {
        s.open = 1; s.op.to = 1; s.op.kick(3); s.times++; opened++; order.push(s.i); const x = s.x + s.bud[0] * U, y = s.y + (s.bud[1] - 58) * U, c = colOf(s.i), k = KID[s.i]; burst(x, y, 22, [c, tone(c, .5), '#fff3b0', '#ffffff'], 62, 3.4); wm.add({ x, y, r: 26, kind: 'ring', color: '#fff6cf', life: .7 }); wm.add({ x, y, r: 12, kind: 'glow', color: '#ffe08a', life: .5 });
        Object.assign(k, { on: 1, home: false, r: round, x: s.x + (s.i === 3 ? -20 : s.i === 4 ? -24 : s.i === 2 ? 14 : -14), y: s.y + 4 }); k.k.set(0); k.k.to = 1; k.hop.kick(14); s.see = Math.max(s.see, .5); s.hop.kick(9); joyT = 1.7; L.ring.kick(2.6); trails.push({ n: s.i, u: -.25, last: 0 });
        for (const [i, [a, b]] of (s.i === 4 ? [[-44, 6], [-36, 19], [-14, 25], [14, 26], [38, 18], [52, -12], [-62, -6], [66, 8]] : [[-46, 4], [-41, 13], [-30, 21], [-14, 27], [4, 28], [22, 26], [36, 19], [45, 10], [49, 0]]).entries()) plant(s.x + a + api.range(-3, 3), s.y + b + api.range(-1.5, 1.5), i % 3 === 1 ? 5 : (s.i + round) % 5, api.range(4.6, 6.4));
        const d = [0, 2, 3, 5, 7][Math.min(4, order.length - 1)]; sfx.fx('pop'); sfx.note('musicbox', d, { vol: .17 }); sfx.note('musicbox', d + 2, { vol: .13, delay: .09 }); sfx.note('bell', d + 5, { vol: .1, delay: .2 }); sfx.note('pad', d, { vol: .08 }); sfx.fx('sparkle', { vol: .6, delay: .12 });
      }
      function startShow() { show = 0; beat = -1; KID.forEach(k => { k.sx = k.x; k.sy = k.y; k.sz = 0; }); sfx.fx('whoosh', { vol: .6 }); sfx.note('pad', 0, { vol: .12, dur: 2 }); }
      function runShow(dt) {
        const t0 = show; show += dt; const at = t => t0 < t && show >= t, bt = beatOf(), night = nt > .5;
        KID.forEach(k => { const j = Math.max(0, order.indexOf(k.i)), u = smooth((show - .15 - j * .1) / .95); if (show < 8.8) { k.x = lerp(k.sx, stageX(j), u); k.y = lerp(k.sy, HUB[1] + 9 - Math.abs(j - 2) * 2, u) - Math.sin(u * Math.PI) * 40; k.sz = u; k.joy = u > .9 ? 1 : .5; k.step = u < 1 ? Math.sin(T * 14) : 0; k.tilt = u > .95 ? Math.sin(bt * Math.PI / 2 + j * .4) * .1 : 0; k.face = 1; } });
        if (show < 1 && api.rand() < .5) { const a = api.range(0, TAU), d = api.range(60, 110); wm.add({ x: HUB[0] + Math.cos(a) * d, y: HUB[1] - 50 + Math.sin(a) * d * .7, vx: -Math.cos(a) * d * 1.5, vy: -Math.sin(a) * d * 1.05, drag: 0, life: .6, r: 3.4, kind: 'glow', color: '#fff0a8' }); }
        if (at(.5)) bigKick.kick(5); if (at(.8)) bigKick.kick(-7);
        if (at(1)) { bigOpen.to = 1; bigOpen.kick(4); api.spark(HUB[0], HUB[1] - 70); sfx.fx('cheer'); sfx.fx('sparkle', { delay: .3 }); const c = colA(), C = [c, tone(c, .5), colB(), '#fff3b0', '#ffffff']; burst(HUB[0], HUB[1] - 50, 40, C, 190, 7, ['petal', 'petal', 'dot', 'heart']); for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, v = api.range(300, 760); sm.add({ x: HUB[0] + Math.cos(a) * 200, y: HUB[1] - 60 + Math.sin(a) * 200, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, g: 150, drag: 1.5, life: api.range(2, 4), r: api.range(11, 21), kind: i % 5 ? 'petal' : 'spark', color: C[i % 5], rot: api.range(0, 6), spin: api.range(-4, 4), sway: 40 }); } DAISY.forEach(d => d.b.kick(8)); L.ring.kick(3); }
        const n = Math.floor((show - 1) / .24); if (show > 1.2 && n !== beat && n < 32) { beat = n; const m = MEL[round % 3], d = m[n], inst = ['marimba', 'musicbox', 'flute'][round % 3]; if (d > -9) { sfx.note(inst, d, { vol: .15 }); sfx.note('musicbox', d + 5, { vol: .05 }); if (n % 2 === 0) KID[order[(n / 2) % 5] || 0].hop.kick(6); } if (n % 4 === 0) { sfx.note('bass', [0, 4, 1, 3, 0, 4, 3, 0][(n / 4) % 8], { vol: .14 }); sfx.note('pad', [0, 1, 1, 3, 0, 2, 3, 0][(n / 4) % 8], { vol: .06 }); DAISY.forEach((d, i) => { if ((i + n / 4) % 2 === 0) d.b.kick(2.6); }); } }
        if (show > 1.2 && show < 8.6 && api.rand() < .3) { const c = colA(); sm.add({ x: api.range(-60, W + 60), y: -30, vx: api.range(-20, 30), vy: api.range(60, 120), drag: 0, life: 7, r: api.range(9, 17), kind: api.rand() < .75 ? 'petal' : night ? 'star' : 'heart', color: api.pick([c, tone(c, .45), colB(), '#ffffff']), rot: api.range(0, 6), spin: api.range(-2, 2), sway: 46, fade: .1 }); }
        if (show > 1.3 && show < 8.6 && api.rand() < .22) wm.add({ x: HUB[0] + api.range(-90, 90), y: HUB[1] - api.range(20, 90), vy: -26, vx: api.range(-8, 8), drag: .2, life: 1.8, r: api.range(4, 7), kind: 'heart', color: api.pick([colA(), colB(), '#ffd357', '#ffffff']), sway: 12 });
        if (at(8.8)) { bigOpen.to = 0; sfx.note('flute', 5, { vol: .1 }); sfx.note('flute', 2, { vol: .1, delay: .25 }); sfx.note('pad', 0, { vol: .1, delay: .3 }); round++; SPOT.forEach(s => { s.open = 0; s.heat = 0; s.op.to = 0; }); byKey.nest.warm = 0; KID.forEach(k => { k.home = true; k.sx = k.x; k.sy = k.y; }); done = 0; bigSwell.to = 0; }
        if (show > 8.8) KID.forEach(k => { k.sz = 1 - smooth((show - 8.8) / .8); });
        if (show >= 9.9) { show = -1; order.length = 0; }
      }
      function goHome(x, y) { let q = null, d = 88; for (const s of LIVE) { const e = Math.hypot(s.fx - x, s.fy - y) + (s.i < 5 ? 0 : 26); if (e < d) { d = e; q = s; } } return q; } // はなした所の近くの家へ、すっと吸いつく
      const setT = (x, y) => { L.tx = clamp(x, 60, W - 60); L.ty = clamp(y, 76, H - 70); };
      const segD = p => { const a = .68 - L.tilt.v, dx = Math.sin(a), dy = Math.cos(a), q = clamp((p.x - L.x) * dx + (p.y - L.y) * dy, 0, L.R + 250); return Math.hypot(p.x - L.x - dx * q, p.y - L.y - dy * q); };
      function poke(x, y) { L.ring.kick(4); sfx.note('bell', 3 + passN % 5, { vol: .08 }); passN++; for (const s of LIVE) if (near(s.fx, s.fy) < 50) { s.hop.kick(9); s.see = Math.max(s.see, .5); if (s.see > 2.8) s.see = .5; sfx.fx('giggle', { vol: .5, deg: s.i % 5 }); break; } KID.forEach(k => { if (k.on && near(k.x, k.y) < 60) k.hop.kick(9); }); WALK.forEach(k => { if (near(k.x, k.y) < 50) k.hop.kick(9); }); const X = F.x + (x - L.x) / L.Z, Y = F.y + (y - L.y) / L.Z; for (let i = 0; i < 6; i++) wm.add({ x: X, y: Y, vx: api.range(-22, 22), vy: api.range(-40, -10), g: 30, life: .9, r: 2.6, kind: i % 2 ? 'spark' : 'heart', color: api.pick(PAL) }); if (show > 1) { cheerT = .6; KID.forEach(k => k.hop.kick(9)); sfx.note('marimba', 5 + passN % 4, { vol: .12 }); burst(X, Y, 12, [colA(), colB(), '#fff'], 90, 6, ['petal', 'heart']); } }

      return {
        update(dt) {
          T += dt; joyT = Math.max(0, joyT - dt); poroT = Math.max(0, poroT - dt); cheerT = Math.max(0, cheerT - dt); rayT += dt; L.t += dt;
          for (const s of [L.lift, L.tilt, L.ring, bigOpen, bigKick, bigSwell]) s.step(dt); for (const d of DAISY) d.b.step(dt);
          const m = round % 3, nT = m === 1 ? 1 : 0, dT = m === 2 ? 1 : 0; nt += clamp(nT - nt, -dt * .5, dt * .5); dw += clamp(dT - dw, -dt * .5, dt * .5); birds.set(1 - nt); nightAir.set(nt * .8);
          // 虫めがね
          const own = show >= 0 && show < 9 && !(L.held && show > 1.8) && !(L.free && show > 1.8); if (own) setT(HUB[0] + Math.sin(T * .8) * 6, HUB[1] - 62); const k = L.held ? 430 : own ? 60 : 120, c = 2 * Math.sqrt(k) * (L.held ? .95 : .9); L.vx += ((L.tx - L.x) * k - L.vx * c) * dt; L.vy += ((L.ty - L.y) * k - L.vy * c) * dt; const cap = 3000, v = Math.hypot(L.vx, L.vy); if (v > cap) { L.vx *= cap / v; L.vy *= cap / v; } L.x += L.vx * dt; L.y += L.vy * dt; const sp = Math.min(v, cap);
          L.lift.to = L.held ? 1 : 0; L.tilt.to = clamp(-L.vx * .00016, -.2, .2); const st = show >= .15 && show < 8.9 && Math.hypot(L.x - HUB[0], L.y - HUB[1] + 62) < 250; if (sp < 90) linger += dt; else linger = 0;
          L.R += ((st ? 296 : R0) - L.R) * (1 - Math.exp(-dt * 4.2)); L.Z += ((st ? 2.42 : 4.3 - .55 * smooth(sp / 1000) + .4 * smooth((linger - .2) / 1.3)) - L.Z) * (1 - Math.exp(-dt * (st ? 4.2 : 3.4)));
          let bx = L.x, by = L.y; if (show < 0) { let q = null, bd = 90; for (const s of LIVE) { const d = Math.hypot(L.x - s.fx, L.y - s.fy); if (d < bd) { bd = d; q = s; } } if (q) { const w = .75 * smooth(1 - bd / 90); bx = lerp(L.x, q.fx, w); by = lerp(L.y, q.fy, w); } } F.x = bx; F.y = by;
          gust += (clamp((sp - 620) / 900, 0, 1) - gust) * (1 - Math.exp(-dt * (sp > 620 ? 14 : 3.2))); if (sp > 200) gustX += (clamp(L.vx / 900, -1, 1) - gustX) * .2;
          if (gust > .3 && api.rand() < .35) { const a = api.range(0, TAU), q = api.range(10, 50); wm.add({ x: F.x + Math.cos(a) * q, y: F.y + Math.sin(a) * q, vx: L.vx * .12, vy: L.vy * .1 - 8, drag: 1.2, life: 1, r: api.range(2, 4), kind: api.rand() < .6 ? 'leaf' : 'petal', color: api.pick(['#9ad45c', '#c9ea84', '#ffb9c9', '#ffffff']), rot: api.range(0, 6), spin: api.range(-6, 6), sway: 10 }); }
          // 住人が気づく
          for (const s of LIVE) {
            s.hop.step(dt); if (s.op) s.op.step(dt); const d = near(s.fx, s.fy), inn = d < 42 && show < 0; s.near = smooth(1 - d / 70); if (inn) { s.out = 0; if (sp < 900) s.see += dt; } else if ((s.out += dt) > .3) s.see = 0;
            if (inn && s.see > .16 && s.see - dt <= .16) { s.hop.kick(8); if (touched) { sfx.note('pluck', s.i % 6 + 2, { vol: .11 }); sfx.fx('pop', { vol: .35, deg: s.i % 5 }); } } const j = s.see > .5 && (s.see < 2.8 || s.see % 6 < 1.5) ? 1 : 0; s.joy += (j - s.joy) * (1 - Math.exp(-dt * 12)); s.lx += (clamp((L.x - s.fx) / 30, -1, 1) - s.lx) * .1; s.c += dt * (s.see > .16 && s.see < 2 ? .12 : 1); const w = gust > .25 && d < 80 ? 1 : 0; s.brace = (s.brace || 0) + (w - (s.brace || 0)) * (1 - Math.exp(-dt * (w ? 18 : 3)));
            if (s.pop) { s.pop.to = s.see > .12 ? 1 : 0; s.pop.step(dt); } }
          { const s = byKey.nest; if (s.see > .7 && s.warm < 1) { s.warm = Math.min(1, s.warm + dt / 1.1); if (s.warm === 1) { sfx.fx('giggle', { vol: .5, deg: 4 }); [4, 5, 7].forEach((n, i) => sfx.note('flute', n, { vol: .08, delay: i * .14 })); burst(s.x, s.y - 20, 12, ['#ffd94f', '#fff3b0', '#ff9db0'], 46, 3, ['heart', 'spark']); joyT = 1; } } }
          if (touched) sounds(sp);
          // あたためる
          let hot = false; for (const s of SPOT) { if (s.open || show >= 0) continue; const h0 = s.heat; if (touched && sp < 240 && Math.hypot(L.x - s.fx, L.y - s.fy) < 80) { s.heat = Math.min(1, s.heat + dt / 1.45); hot = true; for (const q of [.12, .36, .6, .84]) if (h0 < q && s.heat >= q) sfx.note('bell', Math.floor(q * 9), { vol: .06 }); if (s.heat >= 1) openSpot(s); } else s.heat = Math.max(0, s.heat - dt * .3); }
          const calm = touched && show < 0 && linger > .35; warmV += ((hot ? 1 : calm ? .7 * smooth((linger - .35) / 1.1) : 0) - warmV) * (1 - Math.exp(-dt * 5)); if (linger === 0) planted = 0;
          if (calm && !hot && linger > 1.2 + planted * 1.1 && planted < 4) { planted++; const a = api.range(0, TAU), q = api.range(6, 24); const c = Math.floor(api.range(0, 6)); plant(F.x + Math.cos(a) * q, F.y + 8 + Math.sin(a) * q * .7, c); burst(F.x + Math.cos(a) * q, F.y + 2 + Math.sin(a) * q * .7, 6, [(PAL[c] || '#ffffff'), '#fff3b0'], 26, 2, ['spark', 'dot']); sfx.note('musicbox', planted + 2, { vol: .07 }); sfx.fx('pop', { vol: .3 }); }
          // 光の列が、まん中のつぼみへ走る
          for (let i = trails.length - 1; i >= 0; i--) { const t = trails[i], len = roadLen[t.n][ROAD[t.n].length - 1]; t.u += dt * (t.u < 0 ? .5 : 290 / len); if (t.u < 0) continue; along(t.n, t.u, tmp); wm.add({ x: tmp[0], y: tmp[1] - 4, vy: -8, vx: api.range(-8, 8), life: .7, r: 5.5, kind: 'glow', color: tone(colOf(t.n), .3) }); if (t.u * len > t.last + 24) { t.last += 24; const e = (Math.round(t.last / 24) % 2 ? 1 : -1) * 11; plant(tmp[0] + api.range(-3, 3), tmp[1] + e + 3, (t.n + round) % 5, 6.6); sfx.note('marimba', Math.round(t.last / 24) % 8, { vol: .06 }); } if (t.u >= 1) { trails.splice(i, 1); done++; bigSwell.to = done / 5; bigKick.kick(6); burst(HUB[0], HUB[1] - 44, 10, [colA(), '#fff3b0'], 60, 4, ['spark', 'dot']); sfx.note('bass', done, { vol: .16 }); sfx.note('musicbox', done + 3, { vol: .12 }); if (done >= 5) startShow(); } }
          if (show >= 0) runShow(dt);
          // 見つけた子は、虫めがねを追いかけて歩く
          const FA = [2.72, .42, 2.2, .94, 1.57]; for (const k of KID) { k.k.step(dt); k.hop.step(dt); if (!k.on || show >= 0 && show < 9.9) continue; const j = Math.max(0, order.indexOf(k.i)); let tx, ty; if (k.home) { const s = SPOT[k.i]; tx = s.x - 10; ty = s.y + 6; if (Math.hypot(tx - k.x, ty - k.y) < 8 || (k.gone = (k.gone || 0) + dt) > 7) { k.k.to = 0; if (k.k.v < .05) { k.on = 0; k.home = false; k.gone = 0; k.k.set(0); } } } else { tx = F.x + Math.cos(FA[j]) * 33; ty = F.y + 14 + Math.sin(FA[j]) * 24; } if (!onDisc(tx, ty, .94)) { const a = Math.atan2((ty - CY) / RY, (tx - CX) / RX); tx = CX + Math.cos(a) * RX * .93; ty = CY + Math.sin(a) * RY * .93; }
            const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy), s = Math.min(k.home ? 130 : 112, d * 3.4); if (d > 1.4) { k.x += dx / d * s * dt; k.y += dy / d * s * dt; } const run = s > 14; k.step = run ? Math.sin(T * 15 + k.i) : k.step * .8; if (run && Math.abs(dx) > 4) k.face = dx > 0 ? 1 : -1; k.tilt = run ? k.face * .07 : 0; k.joy += ((!run && (T * 1.0 + k.i * 1.3) % 5 < 2.4 || k.hop.v > .2 || k.k.v < .9 ? 1 : 0) - k.joy) * .15; k.brace = gust > .3 && near(k.x, k.y) < 70 ? 1 : 0; if (!run && api.rand() < .004) k.hop.kick(7); }
          for (const w of WALK) { w.hop.step(dt); const d = near(w.x, w.y - 8), s = d < 34 && sp < 500 && show < 0; w.see = s ? w.see + dt : 0; if (s && w.see > .15 && w.see - dt <= .15) { w.hop.kick(7); if (touched) sfx.note('pluck', w.i + 5, { vol: .08 }); } w.joy += ((w.see > .3 && w.see < 2.6 ? 1 : 0) - w.joy) * .15; w.brace = gust > .3 && d < 70 ? 1 : 0; if (w.see > 0 && w.see < 3) { w.rest = .3; } if (w.rest > 0) w.rest -= dt; else { w.u += w.dir * w.sp * dt / roadLen[w.n][ROAD[w.n].length - 1]; if (w.u >= .96 && w.dir > 0) { w.n = Math.floor(api.range(0, 5)) % 5; w.dir = -1; w.u = .96; w.rest = .8; } else if (w.u <= 0) { w.u = 0; w.dir = 1; w.rest = api.range(1, 3); } } const X = w.x; along(w.n, w.u, tmp); const q = w.x ? .12 : 1; w.x = lerp(w.x, tmp[0], q); w.y = lerp(w.y, tmp[1] + 2, q); if (Math.abs(w.x - X) > .04) w.face = w.x > X ? 1 : -1; }
          for (const e of E) if (e.t === 2 || e.t === 3) e.y = e.o.y + (e.t === 3 && show >= 0 ? 30 : 0); E.sort((a, b) => a.y - b.y);
          for (let i = plants.length - 1; i >= 0; i--) if ((plants[i].t += dt) > plants[i].life + 1) plants.splice(i, 1);
          if (near(PORO.x, PORO.y - 60) < 60 && sp < 500) { if (poroT <= 0 && touched && L.poro !== 1) { L.poro = 1; poroT = 1.6; sfx.fx('giggle', { vol: .7 }); } } else L.poro = 0;
          if ((ambient -= dt) < 0) { ambient = api.range(.5, 1.1); const n = nt > .5; sm.add({ x: api.range(-80, W), y: n ? api.range(300, 900) : -20, vx: n ? api.range(-10, 10) : api.range(14, 40), vy: n ? -16 : api.range(34, 62), drag: 0, life: n ? 5 : 17, r: n ? 5 : api.range(7, 12), kind: n ? 'glow' : 'petal', color: n ? '#ffe9a0' : api.pick(['#ffc9d6', '#ffffff', '#ffdfe6']), rot: api.range(0, 6), spin: api.range(-1.4, 1.4), sway: 22, fade: n ? .5 : .06 }); }
          wm.update(dt); sm.update(dt); if (sp < 1300) bakeOne();
        },
        draw(g, view) {
          const vis = () => true; g.imageSmoothingQuality = 'high'; g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h); live(g, false, vis);
          if (nt < .9) { g.save(); g.globalAlpha = (1 - nt) * .8; for (let i = 0; i < 7; i++) { const x = 130 + i * 190 + Math.sin(T * .31 + i * 2) * 34, y = 330 + (i % 3) * 170 + Math.cos(T * .27 + i) * 20; K.glow(g, x, y, 86 + 16 * Math.sin(T * .5 + i), '#fff3a8', .2 + .12 * Math.sin(T * .7 + i * 1.7)); } g.restore(); }
          light(g, false, vis);
          for (const s of SPOT) if (!s.open && show < 0 && s.op.v < .2) { const u = (T + s.i * .62) % 3.1, a = Math.sin(clamp(u / .9, 0, 1) * Math.PI); if (a > .01) { const x = s.x + s.bud[0] * U, y = s.y + (s.bud[1] - 66) * U; K.glow(g, x, y, 30 * a, '#fff2a8', .8 * a); g.fillStyle = `rgba(255,253,235,${a})`; K.starPath(g, x, y, 13 * a, u, 4, .26); g.fill(); } }
          const X = L.x, Y = L.y, R = L.R * (1 + L.lift.v * .022 + L.ring.v * .035), q = R / R0, up = L.lift.v, wv = warmV, sh = show >= 0 ? smooth((show - .9) * 2) * (1 - smooth((show - 8.7) * 1.4)) : 0;
          if (sh > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8 * sh; g.translate(X, Y); g.rotate(rayT * .12); g.drawImage(rayL, -1000, -1000, 2000, 2000); g.restore(); }
          if (nt > .5 && sh > 0) for (let i = 0; i < 16; i++) { const u = ((show - 1) * .11 + (i * .37) % 1) % 1, x = 60 + (i * 211) % 1260 + Math.sin(T * .8 + i) * 16, y = 1000 - u * 1060; g.save(); g.globalAlpha *= Math.min(1, u * 6) * sh; lantern(g, x, y, 13 + i % 3 * 5, ['#ffb84d', '#ff9d7a', '#ffd76a', '#ff9fc4'][i % 4], 1); g.restore(); }
          sm.draw(g);
          K.shadow(g, X + 22 + up * 12, Y + 34 + up * 18, R * 1.24, R * 1.2, .42 - up * .08, '#1f2a24'); g.save(); g.translate(X + 26 + up * 12, Y + 36 + up * 18); g.rotate(-.68 + L.tilt.v); K.shadow(g, 0, R + 132 * q, 44 * q, 170 * q, .4, '#1f2a24'); g.restore();
          if (wv > .02 && show < 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = wv * .8; g.translate(X, Y); g.rotate(-.66); g.drawImage(beamL, -R * 1.02, -1060, R * 2.04, 1060); g.restore(); }
          if (sh > 0) lensFlower(g, X, Y, R);
          lensView(); const h = R * 1.18; g.save(); g.beginPath(); g.arc(X, Y, R + 1, 0, TAU); g.fillStyle = '#54823c'; g.fill(); for (const [f, k] of RINGS) { g.save(); g.beginPath(); g.arc(X, Y, R * f + .6, 0, TAU); g.clip(); g.drawImage(LC, X - h * k, Y - h * k, h * k * 2, h * k * 2); g.restore(); } g.restore();
          g.drawImage(glassL, X - R, Y - R, R * 2, R * 2); g.save(); g.translate(X, Y); g.rotate(-.68 + L.tilt.v); g.scale(q, q); g.drawImage(frameL, -230, -230, 460, 700); g.restore();
          if (wv > .02 || sh > 0) { const a = Math.max(wv * .7, sh); K.glow(g, X - R * .7, Y - R * .74, 74 * a, '#fffbe0', .85 * a); g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = `rgba(255,226,130,${.4 * a})`; g.lineWidth = 9; g.beginPath(); g.arc(X, Y, R + 9 * q, 0, TAU); g.stroke(); g.restore(); }
        },
        down(p) {
          touched = true; L.t = 0; L.moved = 0; L.held = true; L.free = false; const d = Math.hypot(p.x - L.x, p.y - L.y); L.glass = d < L.R + 26; L.far = !L.glass && segD(p) > 74; if (show >= 0) L.far = false; L.ox = L.ox0 = L.far ? 0 : L.x - p.x; L.oy = L.oy0 = L.far ? 0 : L.y - p.y; if (show < 0 || show > 1.8) setT(p.x + L.ox, p.y + L.oy);
          sm.add({ x: p.x, y: p.y, r: 46, kind: 'ring', color: '#fffbe0', life: .5 }); if (L.far) { sfx.fx('whoosh', { vol: .35 }); for (let i = 0; i < 6; i++) sm.add({ x: p.x, y: p.y, vx: api.range(-120, 120), vy: api.range(-190, -50), g: 340, drag: 1, life: .8, r: api.range(5, 9), kind: 'leaf', color: api.pick(['#9ad45c', '#c9ea84', '#6fb94b']), rot: api.range(0, 6), spin: api.range(-6, 6) }); } else { sfx.fx('tick', { vol: .7 }); sfx.note('marimba', 0, { vol: .07 }); L.ring.kick(1.4); }
          if (Math.hypot(p.x - PORO.x, p.y - PORO.y + 70) < 90) { poroT = 1.4; sfx.fx('giggle', { vol: .7 }); } for (const f of DAISY) if (Math.hypot(p.x - f.x, p.y - f.y) < f.r * 1.2) f.b.kick(6);
        },
        move(p) {
          if (!L.held) return; L.moved += Math.hypot(p.x - p.px, p.y - p.py); if (L.moved > 26) L.free = true; if (L.glass || L.far) { const e = smooth((L.moved - 26) / 260); L.ox = lerp(L.ox0, clamp(L.ox0, -60, 60), e); L.oy = lerp(L.oy0, Math.min(L.oy0, -96), e); } if (show < 0 || show > 1.8) setT(p.x + L.ox, p.y + L.oy);
        },
        up(p) {
          if (!L.held) return; L.held = false; const tap = L.moved < 24 && L.t < .5; if (tap && !L.far && !p.cancelled) { poke(p.x, p.y); if (show >= 0) { L.free = false; return; } } if (show >= 0) return;
          if (!tap && !p.cancelled) setT(L.tx + clamp(p.vx * .05, -60, 60), L.ty + clamp(p.vy * .05, -60, 60)); const s = goHome(L.tx, L.ty); if (s) setT(s.fx, s.fy);
        },
        hint() {
          if (show >= 0) return show > 1.6 && show < 8.2 ? { path: [[clamp(L.x + 40, 60, W - 60), clamp(L.y + 90, 170, H - 60)]], ms: 130 } : null; if (trails.length && done + trails.length >= 5 || L.held) return null;
          let q = null, bd = 1e9; for (const s of SPOT) { if (s.open) continue; const d = Math.hypot(s.fx - L.tx, s.fy - L.ty); if (d < 80 && touched) return null; if (d < bd) { bd = d; q = s; } } if (!q) return null;
          const dx = q.fx - L.x, dy = q.fy - L.y; let hx = L.x + GRIP[0], hy = L.y + GRIP[1]; const ok = (x, y) => x > 24 && x < W - 24 && y > 24 && y < H - 16 && !(x < 160 && y < 160); if (!ok(hx, hy) || !ok(hx + dx, hy + dy)) { hx = L.x; hy = L.y + 128; if (!ok(hx, hy) || !ok(hx + dx, hy + dy)) return { path: [[q.fx, q.fy]], ms: 120 }; } return { path: [[hx, hy], [hx + dx * .5 + dy * .08, hy + dy * .5 - dx * .08], [hx + dx, hy + dy]], ms: clamp(620 + bd * 1.1, 700, 1500) };
        },
        state() { return { t: +T.toFixed(1), lens: [Math.round(L.x), Math.round(L.y)], held: L.held, open: SPOT.map(s => s.open), heat: SPOT.map(s => +s.heat.toFixed(2)), done, opened, show: +show.toFixed(1), round, plants: plants.length, kids: KID.map(k => k.on ? [Math.round(k.x), Math.round(k.y)] : 0), walk: Math.round(WALK[0].x), seen: LIVE.filter(s => s.see > .2).length, gust: +gust.toFixed(2) }; },
      };
      // のぞいている場所の小さな音
      function sounds(sp) { let q = null; for (const s of LIVE) if (s.near > .3 && s.i < 11 && (!q || s.near > q.near)) q = s; if (!q || show >= 0 || sp > 500) return; const c = q.c, p = q.last; q.last = c; if (c - p > .2 || c <= p) return; const x = (per, at) => Math.floor((c - at) / per) !== Math.floor((p - at) / per), v = q.near; if (q.key === 'bakery') { if (x(7.2, 3.2)) { sfx.fx('pop', { vol: .4 * v }); sfx.note('marimba', 4, { vol: .06 * v }); } } else if (q.key === 'laundry') { if (x(2.1, 1.7)) sfx.fx('whoosh', { vol: .22 * v }); } else if (q.key === 'bath') { if (x(6.4, 2.3)) sfx.fx('splash', { vol: .3 * v }); if (x(1.6, .5)) sfx.fx('drop', { vol: .2 * v }); } else if (q.key === 'band') { if (x(.385, 0)) { const n = Math.floor(c / .385), d = MEL[0][n % 32]; if (d > -9) sfx.note(nt > .5 ? 'musicbox' : 'flute', d, { vol: .06 * v }); if (n % 2 === 0) sfx.note('wood', n % 4 ? 2 : 0, { vol: .06 * v }); } } else if (q.key === 'fishing') { if (x(8, 5)) sfx.fx('drop', { vol: .4 * v }); if (x(8, 5.8)) sfx.fx('splash', { vol: .32 * v }); if (x(8, 7)) sfx.fx('drop', { vol: .3 * v }); } else if (q.key === 'berry') { if (x(4, .4) || x(4, 1.6)) sfx.fx('crumble', { vol: .25 * v }); } else if (q.key === 'nest') { if (q.warm > .9 && x(1.26, .3)) sfx.note('flute', 5 + Math.floor(c) % 3, { vol: .04 * v }); } else if (q.key === 'paint') { if (x(1.05, .2) && c % 9 < 6.5) sfx.fx('rub', { vol: .22 * v }); } else if (q.key === 'dinner') { if (x(2.1, .3)) sfx.fx('yum', { vol: .25 * v }); } else if (q.key === 'reader' && x(5, 4.4)) sfx.fx('rub', { vol: .25 * v }); }
    },

    thumb(g, t, k) {
      const lx = 150 + Math.sin(t * 1.1) * 62, ly = 96 + Math.sin(t * 2.2) * 5, Z = 2.5;
      const town = () => { g.fillStyle = lin(g, 0, 0, 0, 210, '#dff09a', '#8cc85a', '#4f9845'); g.fillRect(0, 0, 300, 210); el(g, 150, 158, 158, 56, '#8a5a3a'); el(g, 150, 146, 158, 56, lin(g, 20, 100, 280, 200, '#ffeec4', '#eec488')); el(g, 150, 146, 104, 35, 'rgba(180,115,55,.18)'); el(g, 150, 146, 60, 20, 'rgba(180,115,55,.18)'); el(g, 78, 128, 44, 13, '#93cd58'); el(g, 222, 128, 44, 13, '#93cd58');
        for (const [x, c, w] of [[80, '#f0564a', 1], [220, '#8f5d3a', 0]]) { g.fillStyle = w ? '#fff4dc' : '#e2a463'; k.rr(g, x - 14, 100, 28, 28, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(x - 25, 104); g.bezierCurveTo(x - 24, 76, x + 24, 76, x + 25, 104); g.quadraticCurveTo(x, 111, x - 25, 104); g.fill(); if (w) for (const [a, b] of [[-10, 95], [5, 89], [15, 99]]) el(g, x + a, b, 4, 3, '#fff'); el(g, x + 5, 117, 5, 5, '#ffe08a'); } };
      town(); g.save(); g.beginPath(); g.arc(lx, ly, 66, 0, TAU); g.clip(); g.save(); g.translate(lx, ly); g.scale(Z, Z); g.translate(-lx, -ly - 14); town(); g.restore(); const s = Math.sin(t * 1.1), a = Math.abs(s) > .35 ? 1 : 0; k.friend(g, 'bunny', { x: lx - s * 34, y: ly + 62, s: .92, joy: a, t, lookY: -.5 }); g.restore();
      g.save(); g.translate(lx, ly); g.rotate(-.7); g.fillStyle = lin(g, -10, 0, 10, 0, '#e7a765', '#a85c2e', '#74381f'); k.rr(g, -9, 72, 18, 66, 9); g.fill(); g.strokeStyle = '#8a5424'; g.lineWidth = 13; g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.stroke(); g.strokeStyle = '#f3cb68'; g.lineWidth = 9; g.stroke(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.arc(lx, ly, 54, -2.6, -1.8); g.stroke();
    },
    gift(g, t, k) {
      g.save(); g.translate(-7, -60); g.save(); g.beginPath(); g.arc(0, 0, 32, 0, TAU); g.clip(); g.fillStyle = lin(g, 0, -32, 0, 32, '#dff5ff', '#bfe88a', '#6fb54b'); g.fillRect(-34, -34, 68, 68); g.translate(0, 23 + Math.sin(t * 2) * .8); g.fillStyle = '#fff2d8'; k.rr(g, -12, -24, 24, 25, 6); g.fill(); g.fillStyle = '#f0564a'; g.beginPath(); g.moveTo(-24, -20); g.bezierCurveTo(-23, -50, 23, -50, 24, -20); g.quadraticCurveTo(0, -12, -24, -20); g.fill(); for (const [x, y, r] of [[-10, -28, 4], [4, -36, 4.6], [14, -25, 3.6]]) el(g, x, y, r, r * .8, '#fff'); el(g, 0, -7, 5, 6, '#a9683c'); g.restore();
      g.rotate(-.62); g.fillStyle = lin(g, -7, 0, 7, 0, '#efb271', '#b06431', '#74381f'); k.rr(g, -6.5, 36, 13, 34, 6); g.fill(); g.strokeStyle = '#8a5424'; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.stroke(); g.strokeStyle = '#f3cb68'; g.lineWidth = 6; g.stroke(); g.rotate(.62); g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 25, -2.6, -1.75); g.stroke(); g.restore();
    },
  });
})();
