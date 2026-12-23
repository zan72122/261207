// 部屋10 ドミノを並べて倒す
// なぞった道にドミノがとんとん立ち、端をつつくと波のように倒れる。倒れが仕かけへ届き、最後は扇のドミノの原が絵になる。
(() => {
  /* ---- 机の上の見え方: 地面 (X 右, Y 手前) と高さ Z を画面へ。右下がりに少しかしいだ見下ろし ---- */
  const KY = .7, SK = .24, KZ = .82, DW = 48, DH = 88, DD = 15, HALF = Math.PI / 2;
  const COL = ['#f4566c', '#ff8445', '#ffbe35', '#a3d63e', '#3dbf78', '#27bfb6', '#35a8f0', '#5a7bf4', '#8b66f0', '#c75fe2', '#f763ad', '#e6daff', '#ffcf4a'];
  const IVORY = 11, GOLD = 12;
  const scaleAt = y => .97 + .36 * Math.max(0, Math.min(1, (y - 400) / 580));

  // 直方体1つの辺を画面の矢印にする（w=はば h=高さ t=厚み）。k=1 は机の見え方、k=0 はかしぎなし
  const G = { ox: 0, oy: 0, wx: 0, wy: 0, hx: 0, hy: 0, tx: 0, ty: 0, dX: 0, dY: 0, st: 0, ct: 1 };
  function solve(x, y, s, a, th, sg, z, w, h, d, skew) {
    const dX = Math.cos(a) * sg, dY = Math.sin(a) * sg, st = Math.sin(th), ct = Math.cos(th), dx = dX + dY * skew, dy = dY * KY;
    G.dX = dX; G.dY = dY; G.st = st; G.ct = ct;
    G.wx = (-dY + dX * skew) * w * s; G.wy = dX * KY * w * s; G.hx = dx * st * h * s; G.hy = (dy * st - KZ * ct) * h * s; G.tx = dx * ct * d * s; G.ty = (dy * ct + KZ * st) * d * s;
    G.ox = x + dx * d * .5 * s - G.wx / 2; G.oy = y + dy * d * .5 * s - z - G.wy / 2; return G;
  }
  // 影になる6角形（外形）の道
  const E = [[0, 0], [0, 0], [0, 0]];
  function hull(g, q) {
    const v = [[q.wx, q.wy], [q.hx, q.hy], [q.tx, q.ty]]; let cx = q.ox + (q.wx + q.hx - q.tx) / 2, cy = q.oy + (q.wy + q.hy - q.ty) / 2;
    for (let i = 0; i < 3; i++) { const f = v[i][1] < 0 || (v[i][1] === 0 && v[i][0] < 0) ? -1 : 1; E[i][0] = v[i][0] * f; E[i][1] = v[i][1] * f; }
    E.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    cx -= (E[0][0] + E[1][0] + E[2][0]) / 2; cy -= (E[0][1] + E[1][1] + E[2][1]) / 2;
    g.beginPath(); g.moveTo(cx, cy); for (let k = 0; k < 5; k++) { const e = E[k % 3], m = k < 3 ? 1 : -1; cx += e[0] * m; cy += e[1] * m; g.lineTo(cx, cy); } g.closePath();
  }
  const quad = (g, x, y, ax, ay, bx, by) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + ax, y + ay); g.lineTo(x + ax + bx, y + ay + by); g.lineTo(x + bx, y + by); g.closePath(); };
  const cross = (ax, ay, bx, by) => ax * by - ay * bx;
  // 小窓・おみやげ用の、焼き込みを使わないドミノ
  function plainDomino(g, k, x, y, s, a, th, sg, color, mark) {
    const q = solve(x, y, s, a, th, sg, 0, DW, DH, DD, SK); g.lineJoin = 'round'; g.lineWidth = 5 * s; g.fillStyle = g.strokeStyle = k.tone(color, -.3); hull(g, q); g.fill(); g.stroke();
    const lead = cross(q.wx, q.wy, q.hx, q.hy) > 0, top = cross(q.tx, q.ty, q.wx, q.wy) > 0, side = cross(q.hx, q.hy, q.tx, q.ty) > 0;
    const bx = lead ? q.ox : q.ox - q.tx, by = lead ? q.oy : q.oy - q.ty;
    g.fillStyle = side ? k.tone(color, -.16) : k.tone(color, .1); quad(g, (side ? q.ox + q.wx : q.ox) - q.tx, (side ? q.oy + q.wy : q.oy) - q.ty, q.hx, q.hy, q.tx, q.ty); g.fill();
    g.fillStyle = color; quad(g, bx, by, q.wx, q.wy, q.hx, q.hy); g.fill();
    g.fillStyle = k.tone(color, .55); quad(g, (top ? q.ox + q.hx : q.ox) - q.tx, (top ? q.oy + q.hy : q.oy) - q.ty, q.wx, q.wy, q.tx, q.ty); g.fill();
    if (mark) { g.save(); g.transform(q.wx / DW, q.wy / DW, -q.hx / DH, -q.hy / DH, bx + q.hx, by + q.hy); g.fillStyle = k.tone(color, .8); emblem(g, k, mark - 1, 24, 42, 15); g.fill(); g.restore(); }
  }
  // 面にはめこんだ模様（道だけ）
  function emblem(g, k, i, x, y, r) {
    switch (i % 6) {
      case 0: k.starPath(g, x, y, r * 1.12); break;
      case 1: k.heartPath(g, x, y + r * .06, r * .92); break;
      case 2: g.beginPath(); for (let n = 0; n < 5; n++) { const q = n / 5 * k.TAU - HALF, fx = x + Math.cos(q) * r * .56, fy = y + Math.sin(q) * r * .56; g.moveTo(fx + r * .44, fy); g.arc(fx, fy, r * .44, 0, k.TAU); } break;
      case 3: g.beginPath(); g.arc(x, y, r * .86, .2, k.TAU * .8 + .2); g.quadraticCurveTo(x - r * .2, y - r * .1, x + r * .84, y + r * .16); break;
      case 4: g.beginPath(); g.arc(x, y, r * .8, 0, k.TAU); break;
      default: g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x + r * 1.1, y, x, y + r); g.quadraticCurveTo(x - r * 1.1, y, x, y - r);
    }
  }

  TOYBOX.room({
    id: '10', slug: 'domino', accent: '#7a6ff0',
    create(api) {
      const { W, H, BLEED, TAU, clamp, lerp, smooth, easeOut, easeBack, tone, alpha, mix, rr, glow, shadow, ball, block, sfx } = api;
      const kit = api, hyp = Math.hypot;
      // 画面の差 → 地面の差
      const gX = (dx, dy) => dx - SK * dy / KY, gY = dy => dy / KY, gd = (x1, y1, x2, y2) => hyp(gX(x2 - x1, y2 - y1), gY(y2 - y1));

      /* ================= 焼いておく絵 ================= */
      // ドミノの面: 色13 × 明るさ5（大きい面）／3（上・横の面）
      const FW = 52, FH = 92, faces = api.layer(FW * COL.length, FH * 5, g => {
        COL.forEach((c, i) => { for (let v = 0; v < 5; v++) {
          const b = tone(c, [-.36, -.22, -.09, .03, .16][v]); g.save(); g.translate(i * FW + 2, v * FH + 2);
          const q = g.createLinearGradient(0, 0, DW * .5, DH); q.addColorStop(0, tone(b, .3)); q.addColorStop(.45, b); q.addColorStop(1, tone(b, -.14)); g.fillStyle = q; rr(g, 0, 0, DW, DH, 8); g.fill();
          g.save(); g.clip(); g.rotate(HALF); api.texture(g, 'wood', 0, -DW, DH, DW, .75); g.restore();
          g.strokeStyle = 'rgba(255,255,255,.42)'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, DH - 9); g.lineTo(2, 9); g.quadraticCurveTo(2, 2, 9, 2); g.lineTo(DW - 9, 2); g.stroke();
          g.strokeStyle = alpha(tone(c, -.55), .3); g.beginPath(); g.moveTo(DW - 2, 9); g.lineTo(DW - 2, DH - 9); g.quadraticCurveTo(DW - 2, DH - 2, DW - 9, DH - 2); g.lineTo(9, DH - 2); g.stroke();
          if (i !== IVORY) { const m = i === GOLD ? 0 : i; g.fillStyle = alpha(tone(c, -.5), .35); emblem(g, kit, m, 24, 41.5, 15.5); g.fill(); g.fillStyle = i === GOLD ? '#fffbe6' : tone(tone(c, .8), [-.2, -.1, 0, .1, .3][v]); emblem(g, kit, m, 24, 40, 15); g.fill(); }
          g.restore();
        } });
      }, 2);
      const edges = api.layer(92 * COL.length, 18 * 6, g => {
        COL.forEach((c, i) => { for (let v = 0; v < 3; v++) for (const e of [0, 1]) {
          const b = tone(c, e ? [.1, .34, .52][v] : [-.32, -.14, .1][v]), w = e ? DW : DH; g.save(); g.translate(i * 92 + 2, (e * 3 + v) * 18 + 1.5);
          g.fillStyle = b; rr(g, 0, 0, w, DD, 4); g.fill(); g.save(); g.clip(); api.texture(g, 'wood', 0, 0, w, DD, .6); g.restore(); g.fillStyle = `rgba(255,255,255,${e ? .4 : .22})`; rr(g, 3, 1.5, w - 6, 3, 1.5); g.fill(); g.restore();
        } });
      }, 2);
      const DARK = COL.map(c => tone(c, -.44));
      let M = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; // draw() のはじめの行列。save/restore のかわりに、ここからの行列を直に置く
      const tf = (g, a, b, c, d, e, f) => g.setTransform(M.a * a + M.c * b, M.b * a + M.d * b, M.a * c + M.c * d, M.b * c + M.d * d, M.a * e + M.c * f + M.e, M.b * e + M.d * f + M.f), base = g => g.setTransform(M.a, M.b, M.c, M.d, M.e, M.f);
      const face = (g, img, sx, sy, sw, sh, x, y, ux, uy, vx, vy) => { tf(g, ux / sw, uy / sw, vx / sh, vy / sh, x, y); g.drawImage(img, sx * 2, sy * 2, sw * 2, sh * 2, 0, 0, sw, sh); };
      const slab = (g, x, y, ax, ay, bx, by) => { tf(g, ax, ay, bx, by, x, y); g.fillRect(0, 0, 1, 1); };
      const lum = (x, y, z) => -x * .52 + y * .3 + z * .8;
      // ドミノ1枚（影は別）
      function domino(g, x, y, s, a, th, sg, z, c, qw, qh) {
        const q = solve(x, y, s, a, th, sg, z, DW * qw, DH * qh, DD, SK);
        g.fillStyle = g.strokeStyle = DARK[c]; g.lineWidth = 3.4 * s; hull(g, q); g.fill(); g.stroke();
        const { ox, oy, wx, wy, hx, hy, tx, ty, dX, dY, st, ct } = q;
        const lead = cross(wx, wy, hx, hy), top = cross(tx, ty, wx, wy), side = cross(hx, hy, tx, ty);
        if (Math.abs(side) > 8) { const p = side > 0 ? 1 : -1, l = lum(-dY * p, dX * p, 0), v = clamp(Math.round(1 + l * 1.7), 0, 2); face(g, edges, c * 92 + 2, v * 18 + 1.5, DH, DD, (p > 0 ? ox + wx : ox) - tx + hx, (p > 0 ? oy + wy : oy) - ty + hy, -hx, -hy, tx, ty); }
        if (Math.abs(lead) > 8) { const p = lead > 0 ? 1 : -1, l = lum(dX * ct * p, dY * ct * p, -st * p), v = clamp(Math.round(2 + l * 2.3), 0, 4); face(g, faces, c * FW + 2, v * FH + 2, DW, DH, (p > 0 ? ox : ox - tx) + hx, (p > 0 ? oy : oy - ty) + hy, wx, wy, -hx, -hy); }
        if (Math.abs(top) > 8) { const p = top > 0 ? 1 : -1, l = lum(dX * st * p, dY * st * p, ct * p), v = clamp(Math.round(1 + l * 1.4), 0, 2); face(g, edges, c * 92 + 2, (3 + v) * 18 + 1.5, DW, DD, (p > 0 ? ox + hx : ox) - tx, (p > 0 ? oy + hy : oy) - ty, wx, wy, tx, ty); }
        base(g);
      }

      /* ---- 仕かけの場所 ---- pad は「ここまで道をのばす」フェルトのまる */
      const GAD = [
        { k: 'bell', x: 226, y: 496, px: 352, py: 552, r: 62, c: '#ffcf5a', m: 1.02 }, { k: 'rocket', x: 1134, y: 498, px: 1008, py: 552, r: 60, c: '#ff8a7a', m: 1.06 },
        { k: 'box', x: 112, y: 742, px: 276, py: 762, r: 76, c: '#f79ac6', m: .98 }, { k: 'books', x: 1236, y: 744, px: 1034, py: 766, r: 88, c: '#7cc6ff', m: .98 },
        { k: 'pot', x: 190, y: 964, px: 338, py: 932, r: 58, c: '#9edb7c', m: 1 }, { k: 'cat', x: 1186, y: 962, px: 984, py: 932, r: 88, c: '#c3a4f6', m: .92 },
      ];
      GAD.forEach((q, i) => { q.i = i; q.s = scaleAt(q.y) * q.m; q.t = 99; q.n = 0; q.sq = api.spring(0, 210, 9); q.sw = api.spring(0, 60, 2.2); q.pulse = 0; q.run = null; });
      const HUB = { x: 690, y: 404 }, BOX = { x: 962, y: 410 }, PORO = { x: 812, y: 410 }, PADR = 60;

      /* ---- 部屋と机 ---- */
      const matPath = (g, o) => { g.beginPath(); const P = [[392 - o, 462 - o], [974 + o, 462 - o], [1066 + o, 976 + o * .6], [300 - o, 976 + o * .6]]; for (let i = 0; i < 4; i++) { const a = P[(i + 3) % 4], b = P[i], c = P[(i + 1) % 4], f = 46, la = hyp(a[0] - b[0], a[1] - b[1]), lc = hyp(c[0] - b[0], c[1] - b[1]); g.lineTo(b[0] + (a[0] - b[0]) / la * f, b[1] + (a[1] - b[1]) / la * f); g.quadraticCurveTo(b[0], b[1], b[0] + (c[0] - b[0]) / lc * f, b[1] + (c[1] - b[1]) / lc * f); } g.closePath(); };
      const FR = [{ x: 262, y: 176, r: -.03 }, { x: 925, y: 104, r: .02 }, { x: 1078, y: 98, r: -.02 }, { x: 1230, y: 106, r: .025 }], FRW = 118, FRH = 92;
      const book = (g, x, y, w, h, c) => { g.fillStyle = tone(c, -.3); rr(g, x + 1, y + 2, w, h, 4); g.fill(); const q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, tone(c, .3)); q.addColorStop(.35, c); q.addColorStop(1, tone(c, -.22)); g.fillStyle = q; rr(g, x, y, w, h, 4); g.fill(); g.fillStyle = 'rgba(255,240,200,.7)'; g.fillRect(x + 2, y + h * .16, w - 4, 3); g.fillRect(x + 2, y + h * .8, w - 4, 3); };
      const bg = api.layer(BLEED.w, BLEED.h, g => {
        g.translate(-BLEED.x, -BLEED.y); const X0 = BLEED.x, X1 = BLEED.x + BLEED.w, r = api.mulberry(10);
        // かべ紙
        let q = g.createLinearGradient(0, -60, 0, 320); q.addColorStop(0, '#dccdf8'); q.addColorStop(1, '#bfa8ec'); g.fillStyle = q; g.fillRect(X0, -60, BLEED.w, 390);
        for (let x = X0; x < X1; x += 76) { g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x, -60, 38, 390); }
        for (let j = 0; j < 6; j++) for (let x = X0 + (j % 2) * 38 + 19; x < X1; x += 76) { g.fillStyle = 'rgba(255,255,255,.34)'; for (let n = 0; n < 5; n++) { const a = n / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * 4.4, -34 + j * 62 + Math.sin(a) * 4.4, 3.3, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,214,120,.7)'; g.beginPath(); g.arc(x, -34 + j * 62, 2.4, 0, TAU); g.fill(); }
        api.texture(g, 'paper', X0, -60, BLEED.w, 390, .8); glow(g, 560, 120, 620, '#fff2cf', .5, false);
        // まどの外
        const wx = 418, wy = -40, ww = 350, wh = 262; shadow(g, wx + ww / 2 + 14, wy + wh / 2 + 22, ww * .74, wh * .74, .32, '#5b3f90');
        g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); q = g.createLinearGradient(0, wy, 0, wy + wh); q.addColorStop(0, '#8fd0ff'); q.addColorStop(.7, '#d8f1ff'); q.addColorStop(1, '#fff3d6'); g.fillStyle = q; g.fillRect(wx, wy, ww, wh);
        for (const [hx, hy, hr, c] of [[470, 330, 190, '#a9dca0'], [700, 350, 220, '#8ed08e'], [590, 380, 210, '#77c47c']]) { q = g.createRadialGradient(hx - 40, hy - hr, 10, hx, hy, hr * 1.1); q.addColorStop(0, tone(c, .45)); q.addColorStop(1, c); g.fillStyle = q; g.beginPath(); g.arc(hx, hy, hr, 0, TAU); g.fill(); }
        for (const [tx, ty, ts] of [[482, 196, 1], [726, 186, 1.2]]) { g.fillStyle = '#a8764c'; g.fillRect(tx - 4 * ts, ty, 8 * ts, 26 * ts); ball(g, tx, ty - 14 * ts, 27 * ts, '#6dbf72', { shine: 0 }); ball(g, tx - 15 * ts, ty - 2 * ts, 17 * ts, '#7bcb7c', { shine: 0 }); ball(g, tx + 15 * ts, ty - 3 * ts, 18 * ts, '#62b56c', { shine: 0 }); }
        g.restore();
        // まどわく
        g.lineJoin = 'round'; for (const [o, c] of [[0, '#b08cd8'], [-3, '#fffaf0']]) { g.strokeStyle = c; g.lineWidth = 20; g.strokeRect(wx - 4 + o, wy - 4 + o, ww + 8, wh + 8); g.lineWidth = 11; g.beginPath(); g.moveTo(wx + ww / 2 + o, wy); g.lineTo(wx + ww / 2 + o, wy + wh); g.moveTo(wx, 92 + o); g.lineTo(wx + ww, 92 + o); g.stroke(); }
        block(g, wx - 34, wy + wh + 2, ww + 68, 22, 8, '#fff3e0');
        // たな
        for (const x of [900, 1290]) { g.fillStyle = '#9a6238'; rr(g, x, 226, 14, 40, 5); g.fill(); }
        shadow(g, 1100, 250, 270, 26, .35, '#5b3f90'); block(g, 862, 212, 482, 20, 7, '#d59a5e'); api.texture(g, 'wood', 864, 213, 478, 17, .9);
        const bc = ['#f2708a', '#ffb547', '#6cc3f2', '#8f78ee', '#66c58c', '#f39ac6']; let x = 878; bc.forEach((c, i) => { const w = 17 + (i * 7) % 9, h = 46 + (i * 13) % 17; book(g, x, 212 - h, w, h, c); x += w + 1; });
        g.save(); g.translate(1022, 212); g.rotate(-.24); book(g, -10, -50, 18, 50, '#ffcf5a'); g.restore();
        // 地球儀
        g.strokeStyle = '#d9a04e'; g.lineWidth = 5; g.beginPath(); g.arc(1082, 176, 30, -.6, 2.3); g.stroke(); ball(g, 1082, 176, 25, '#66b9ee'); g.fillStyle = 'rgba(130,206,120,.95)'; g.beginPath(); g.ellipse(1074, 168, 11, 8, .5, 0, TAU); g.ellipse(1091, 184, 7, 9, -.4, 0, TAU); g.fill(); g.fillStyle = '#c98b48'; rr(g, 1066, 204, 34, 8, 4); g.fill();
        // きしゃ
        for (const [bx, c] of [[1138, '#f2708a'], [1176, '#ffc24a'], [1214, '#5fc3a4']]) { block(g, bx, 184, 33, 20, 5, c); for (const o of [8, 25]) ball(g, bx + o, 206, 6.5, '#7a5fd0', { shine: 0 }); } block(g, 1140, 168, 15, 18, 4, '#8f78ee'); g.fillStyle = '#ffcf5a'; rr(g, 1160, 172, 6, 14, 2); g.fill();
        // 葉のたれる鉢
        block(g, 1282, 176, 42, 36, 8, '#f7a98c'); for (let i = 0; i < 9; i++) { const a = -2.7 + i * .29; api.leaf(g, 1303 + (i - 4) * 3, 178, 26 + (i % 3) * 7, a, i % 2 ? '#77c479' : '#5cb16a'); } for (let i = 0; i < 6; i++) { api.leaf(g, 1326 + Math.sin(i) * 4, 188 + i * 13, 15, i % 2 ? .6 : 2.4, '#6cbf72'); }
        // がくぶち（ごほうびの絵が入る）
        for (const f of FR) { g.save(); g.translate(f.x, f.y); g.rotate(f.r); shadow(g, 6, 10, 76, 60, .4, '#5b3f90'); block(g, -FRW / 2 - 9, -FRH / 2 - 9, FRW + 18, FRH + 18, 10, '#e2a868'); g.save(); rr(g, -FRW / 2 - 9, -FRH / 2 - 9, FRW + 18, FRH + 18, 10); g.clip(); api.texture(g, 'wood', -70, -60, 140, 120); g.restore(); q = g.createLinearGradient(0, -46, 0, 46); q.addColorStop(0, '#efe6ff'); q.addColorStop(1, '#fdf8ff'); g.fillStyle = q; rr(g, -FRW / 2, -FRH / 2, FRW, FRH, 4); g.fill(); g.fillStyle = 'rgba(122,111,240,.13)'; api.starPath(g, 0, 2, 26); g.fill(); g.restore(); }
        // はたの飾り
        g.strokeStyle = 'rgba(255,250,240,.9)'; g.lineWidth = 3; const fl = (u, a, b, d) => [lerp(a, b, u), -22 + Math.sin(u * Math.PI) * d];
        for (const [a, b, d] of [[800, 1230, 48], [1230, 1620, 44], [-240, 380, 56]]) { g.beginPath(); for (let i = 0; i <= 20; i++) g.lineTo(...fl(i / 20, a, b, d)); g.stroke(); const n = Math.round((b - a) / 48); for (let i = 0; i < n; i++) { const [fx, fy] = fl((i + .5) / n, a, b, d), c = COL[(i * 3 + 1) % 11]; if (fx > -10 && fx < 160) continue; g.fillStyle = tone(c, -.25); g.beginPath(); g.moveTo(fx - 15, fy + 2); g.lineTo(fx + 17, fy + 2); g.lineTo(fx + 2, fy + 34); g.fill(); g.fillStyle = tone(c, .22); g.beginPath(); g.moveTo(fx - 16, fy); g.lineTo(fx + 16, fy); g.lineTo(fx, fy + 31); g.fill(); } }
        // 机
        q = g.createLinearGradient(0, 320, 0, 1000); q.addColorStop(0, '#f6dcb0'); q.addColorStop(.45, '#eec48c'); q.addColorStop(1, '#dea468'); g.fillStyle = q; g.fillRect(X0, 320, BLEED.w, 760);
        const PL = [320, 378, 450, 540, 650, 785, 995]; for (let i = 0; i < 6; i++) { const y = PL[i], h = PL[i + 1] - y; g.fillStyle = i % 2 ? 'rgba(255,240,206,.2)' : 'rgba(196,120,64,.09)'; g.fillRect(X0, y, BLEED.w, h); g.save(); g.translate(X0 + i * 71, y); g.beginPath(); g.rect(-900, 0, 3200, h); g.clip(); g.scale(1.6 + i * .28, .5 + i * .16); api.texture(g, 'wood', -300, 0, 1600, 700, .85); g.restore(); if (i) { g.fillStyle = 'rgba(140,78,38,.34)'; g.fillRect(X0, y - 1.5, BLEED.w, 2.6); g.fillStyle = 'rgba(255,244,216,.55)'; g.fillRect(X0, y + 1.4, BLEED.w, 2.2); } for (let n = 0; n < 3; n++) { const sx = X0 + ((n * 640 + i * 283) % BLEED.w); g.fillStyle = 'rgba(140,78,38,.28)'; g.fillRect(sx, y, 2.4, h); g.fillStyle = 'rgba(255,244,216,.45)'; g.fillRect(sx + 2.6, y, 1.8, h); } }
        for (const [kx, ky, ks] of [[560, 500, 1], [1180, 620, 1.2], [60, 590, 1], [860, 880, 1.6], [430, 850, 1.3]]) for (let n = 3; n > 0; n--) { g.strokeStyle = `rgba(150,88,44,${.1 + (3 - n) * .05})`; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, n * 11 * ks, n * 4.4 * ks, .06, 0, TAU); g.stroke(); }
        // まどの光が机に落ちる
        for (const [a, b] of [[0, 1], [1, 2]]) for (const [c, d] of [[0, 1], [1, 2]]) { const P = (u, v) => [452 + u * 172 + v * 78 + u * v * 16, 336 + v * 176]; g.fillStyle = 'rgba(255,248,214,.32)'; g.beginPath(); const m = .035; g.moveTo(...P(a + m, c + m)); g.lineTo(...P(b - m, c + m)); g.lineTo(...P(b - m, d - m)); g.lineTo(...P(a + m, d - m)); g.fill(); }
        glow(g, 640, 470, 520, '#fff3cc', .34, false);
        q = g.createLinearGradient(0, 312, 0, 352); q.addColorStop(0, 'rgba(90,58,130,.42)'); q.addColorStop(1, 'rgba(90,58,130,0)'); g.fillStyle = q; g.fillRect(X0, 320, BLEED.w, 32); g.fillStyle = '#fff0cf'; g.fillRect(X0, 317, BLEED.w, 4);
        // 手前のふち
        q = g.createLinearGradient(0, 992, 0, 1084); q.addColorStop(0, '#c98a50'); q.addColorStop(.3, '#b27444'); q.addColorStop(1, '#8e5638'); g.fillStyle = q; g.fillRect(X0, 995, BLEED.w, 92); api.texture(g, 'wood', X0, 996, BLEED.w, 88, .8); g.fillStyle = 'rgba(255,240,206,.85)'; g.fillRect(X0, 992, BLEED.w, 5); g.fillStyle = 'rgba(90,46,30,.25)'; g.fillRect(X0, 997, BLEED.w, 5);
        // あそびのマット（ふじ色のフェルト）
        g.save(); g.translate(5, 9); g.fillStyle = 'rgba(90,50,90,.22)'; matPath(g, 3); g.fill(); g.restore(); g.fillStyle = '#a78fe0'; g.save(); g.translate(0, 5); matPath(g, 0); g.fill(); g.restore(); q = g.createLinearGradient(380, 462, 760, 990); q.addColorStop(0, '#f3ecff'); q.addColorStop(.5, '#e2d6fb'); q.addColorStop(1, '#cdbdf3'); g.fillStyle = q; matPath(g, 0); g.fill();
        g.save(); matPath(g, 0); g.clip(); api.texture(g, 'felt', 290, 450, 790, 540, .5); for (let j = 0; j < 8; j++) for (let i = 0; i < 13; i++) { const v = j / 7.4, y = 494 + v * 470, x = 683 + (i - 6 + (j % 2) * .5) * lerp(52, 68, v); if ((i + j * 2) % 3) { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x, y, 4.6, 3.3, 0, 0, TAU); g.fill(); } else { g.save(); g.translate(x, y); g.scale(1, KY); g.fillStyle = ['rgba(255,255,255,.75)', 'rgba(255,214,130,.6)', 'rgba(255,170,205,.5)'][(i + j) % 3]; api.starPath(g, 0, 0, 10, i); g.fill(); g.restore(); } } glow(g, 700, 540, 330, '#fff7d8', .5, false); g.restore();
        g.setLineDash([13, 9]); g.lineCap = 'round'; g.lineWidth = 3.4; g.strokeStyle = 'rgba(255,255,255,.92)'; matPath(g, -14); g.stroke(); g.setLineDash([]);
        // フェルトのまる
        for (const d of GAD) { const s = d.s; g.save(); g.translate(d.px, d.py); g.scale(s, s); shadow(g, 3, 6, 74, 52, .4); g.scale(1, KY); g.fillStyle = tone(d.c, -.24); g.beginPath(); g.arc(0, 5, PADR, 0, TAU); g.fill(); q = g.createRadialGradient(-20, -26, 5, 0, 0, PADR); q.addColorStop(0, tone(d.c, .42)); q.addColorStop(1, d.c); g.fillStyle = q; g.beginPath(); g.arc(0, 0, PADR, 0, TAU); g.fill(); g.save(); g.clip(); api.texture(g, 'felt', -62, -62, 124, 124, 1); g.restore(); g.setLineDash([9, 7]); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, PADR - 9, 0, TAU); g.stroke(); g.setLineDash([]); g.restore(); }
        // ドミノの箱
        g.save(); g.translate(BOX.x, BOX.y); shadow(g, 6, -4, 84, 24, .42); g.restore();
      });
      // カーテン（ゆれる）
      const curtain = api.layer(110, 330, g => { for (let i = 0; i < 6; i++) { const q = g.createLinearGradient(i * 18, 0, i * 18 + 20, 0); q.addColorStop(0, '#b596ee'); q.addColorStop(.4, '#e3d2ff'); q.addColorStop(1, '#9b7be0'); g.fillStyle = q; g.beginPath(); g.moveTo(i * 18, 0); g.lineTo(i * 18 + 19, 0); g.quadraticCurveTo(i * 16 + 26, 180, i * 13 + 18, 316 + (i % 2) * 6); g.lineTo(i * 13, 318); g.quadraticCurveTo(i * 16, 170, i * 18, 0); g.fill(); } g.save(); g.globalCompositeOperation = 'source-atop'; api.texture(g, 'cloth', 0, 0, 110, 330); g.fillStyle = '#ffd98a'; g.fillRect(0, 298, 110, 7); g.restore(); });
      const cloudS = api.layer(180, 100, g => api.cloud(g, 80, 66, .92));
      const boxS = api.layer(150, 130, g => {
        g.translate(75, 118); g.fillStyle = '#8c5a34'; rr(g, -62, -64, 124, 40, 6); g.fill();
        [[-44, 0, 7], [-22, .12, 0], [2, -.08, 3], [25, .1, 10], [44, -.05, 5]].forEach(([x, a, c], i) => { g.save(); g.translate(x, -30); g.rotate(a); block(g, -13, -54 - (i % 2) * 10, 26, 62, 6, COL[c]); g.fillStyle = tone(COL[c], .78); emblem(g, kit, c, 0, -32 - (i % 2) * 10, 8); g.fill(); g.restore(); });
        block(g, -68, -46, 136, 46, 9, '#cf9358'); g.save(); rr(g, -68, -46, 136, 46, 9); g.clip(); api.texture(g, 'wood', -70, -48, 140, 50); g.restore(); g.fillStyle = '#fff3d8'; api.starPath(g, 0, -22, 13); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, -60, -42, 120, 4, 2); g.fill();
      });

      /* ---- 仕かけの部品 ---- */
      const bellPost = api.layer(180, 200, g => { g.translate(90, 184); block(g, -72, -14, 144, 20, 10, '#a98be6'); for (const x of [-62, 46]) { block(g, x, -150, 16, 142, 7, '#dba163'); ball(g, x + 8, -154, 11, '#ffcf5a'); } block(g, -72, -146, 144, 17, 8, '#cf9152'); g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, -64, -143, 126, 4, 2); g.fill(); });
      const bellS = api.layer(100, 108, g => {
        g.translate(50, 10); ball(g, 0, 88, 9.5, '#e0963a'); let q = g.createLinearGradient(-36, 0, 38, 20); q.addColorStop(0, '#fff3b8'); q.addColorStop(.35, '#ffd257'); q.addColorStop(.75, '#f0a52e'); q.addColorStop(1, '#c97b22'); g.fillStyle = q;
        g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(26, 4, 25, 34, 28, 54); g.quadraticCurveTo(31, 70, 42, 77); g.quadraticCurveTo(0, 92, -42, 77); g.quadraticCurveTo(-31, 70, -28, 54); g.bezierCurveTo(-25, 34, -26, 4, 0, 4); g.fill();
        g.strokeStyle = 'rgba(190,110,30,.55)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-29, 60); g.quadraticCurveTo(0, 70, 29, 60); g.stroke(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-14, 32, 5, 17, .14, 0, TAU); g.fill();
        for (const d of [-1, 1]) { g.fillStyle = d < 0 ? '#9a7cf0' : '#7f61dc'; g.beginPath(); g.moveTo(0, 4); g.quadraticCurveTo(d * 26, -14, d * 25, 6); g.quadraticCurveTo(d * 24, 20, 0, 6); g.fill(); } ball(g, 0, 5, 6, '#b79cff');
      });
      const rocketS = api.layer(130, 200, g => {
        g.translate(65, 186); for (const d of [-1, 1]) { const q = g.createLinearGradient(0, -60, d * 46, 0); q.addColorStop(0, '#b79cff'); q.addColorStop(1, '#6f55d8'); g.fillStyle = q; g.beginPath(); g.moveTo(d * 24, -72); g.quadraticCurveTo(d * 54, -48, d * 50, -2); g.quadraticCurveTo(d * 38, -18, d * 20, -20); g.fill(); }
        g.fillStyle = '#8a6a52'; rr(g, -17, -16, 34, 12, 4); g.fill(); let q = g.createLinearGradient(-32, 0, 34, 0); q.addColorStop(0, '#fffdf6'); q.addColorStop(.5, '#fff0dc'); q.addColorStop(1, '#dcbfd6'); g.fillStyle = q; g.beginPath(); g.moveTo(0, -172); g.bezierCurveTo(34, -140, 40, -70, 24, -14); g.lineTo(-24, -14); g.bezierCurveTo(-40, -70, -34, -140, 0, -172); g.fill();
        g.save(); g.clip(); q = g.createLinearGradient(-32, 0, 34, 0); q.addColorStop(0, '#ff9b8f'); q.addColorStop(.5, '#f4566c'); q.addColorStop(1, '#c73d66'); g.fillStyle = q; g.fillRect(-40, -180, 80, 50); g.fillRect(-40, -42, 80, 14); api.texture(g, 'wood', -40, -180, 80, 180, .5); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-19, -92, 4, 34, .06, 0, TAU); g.fill(); g.restore();
        g.fillStyle = '#ffcf5a'; g.beginPath(); g.arc(0, -90, 24, 0, TAU); g.fill(); g.fillStyle = '#a7dcff'; g.beginPath(); g.arc(0, -90, 19, 0, TAU); g.fill(); g.save(); g.clip(); api.friend(g, 'mouse', { x: 0, y: -50, s: .5, joy: .3 }); g.restore(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-8, -100, 6, 3.4, -.6, 0, TAU); g.fill();
        g.fillStyle = q = '#8b6cf0'; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(8, -30, 0, 0); g.quadraticCurveTo(-8, -30, 0, -46); g.fill(); ball(g, 0, -174, 7, '#ffcf5a');
      });
      const rocketPad = api.layer(150, 60, g => { g.translate(75, 40); g.fillStyle = '#6f55b8'; g.beginPath(); g.ellipse(0, 6, 64, 22, 0, 0, TAU); g.fill(); const q = g.createLinearGradient(-60, 0, 60, 0); q.addColorStop(0, '#cdbbff'); q.addColorStop(1, '#8d72e2'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 64, 22, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.beginPath(); g.ellipse(Math.cos(a) * 50, Math.sin(a) * 16, 5, 2.6, 0, 0, TAU); g.fill(); } });
      const musicS = api.layer(190, 130, g => { g.translate(95, 62); let q = g.createLinearGradient(-80, 0, 80, 0); q.addColorStop(0, '#ffc6df'); q.addColorStop(.4, '#f58abb'); q.addColorStop(1, '#c65c9c'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 36, 80, 25, 0, 0, Math.PI); g.lineTo(-80, 0); g.lineTo(80, 0); g.lineTo(80, 36); g.fill(); g.fillStyle = '#ffe08a'; g.beginPath(); g.ellipse(0, 36, 80, 25, 0, 0, Math.PI); g.lineTo(-80, 28); g.ellipse(0, 28, 80, 25, 0, Math.PI, 0, true); g.fill();
        for (let i = 0; i < 6; i++) { const a = .3 + i * .51; g.fillStyle = '#fff6fb'; api.heartPath(g, Math.cos(a) * 72, 14 + Math.sin(a) * 23, 7); g.fill(); }
        g.fillStyle = '#ffe9a8'; g.beginPath(); g.ellipse(0, 0, 80, 25, 0, 0, TAU); g.fill(); q = g.createRadialGradient(-20, -8, 4, 0, 0, 74); q.addColorStop(0, '#fff'); q.addColorStop(1, '#f7cfe6'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 71, 21, 0, 0, TAU); g.fill(); });
      const dollS = ['bunny', 'duck', 'mouse'].map((k, i) => api.layer(80, 110, g => { g.translate(40, 104); api.friend(g, k, { s: .74, joy: .2, arm: .75, scarf: ['#8b6cf0', '#f4566c', '#35a8f0'][i] }); }, 1.6));
      const potS = api.layer(140, 110, g => { g.translate(70, 96); const q = g.createLinearGradient(-50, 0, 50, 0); q.addColorStop(0, '#d5c2ff'); q.addColorStop(.45, '#a487ec'); q.addColorStop(1, '#7657c4'); g.fillStyle = q; g.beginPath(); g.moveTo(-46, -58); g.lineTo(46, -58); g.lineTo(34, 0); g.quadraticCurveTo(0, 10, -34, 0); g.fill(); g.save(); g.clip(); api.texture(g, 'paper', -50, -60, 100, 70); g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-34 + i * 17, -26 + Math.sin(i * 2) * 3, 5, 0, TAU); g.fill(); } g.restore(); block(g, -54, -74, 108, 22, 9, '#b79cf4'); g.fillStyle = '#80573c'; g.beginPath(); g.ellipse(0, -72, 45, 9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,220,170,.25)'; g.beginPath(); g.ellipse(-12, -74, 24, 4, 0, 0, TAU); g.fill(); });
      const FLC = ['#ff7fae', '#ffb33f', '#8f78f2', '#ff6a6a', '#4fb4f0', '#f38de0'], flowS = FLC.map((c, i) => api.layer(96, 96, g => { g.translate(48, 48); api.flower(g, 0, 0, 43, c, { n: 6 + i % 3 }); g.fillStyle = 'rgba(120,70,20,.4)'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 4, -1, 1.7, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(120,70,20,.45)'; g.lineWidth = 1.5; g.beginPath(); g.arc(0, 1, 4, .3, Math.PI - .3); g.stroke(); }, 1.5));
      const booksS = api.layer(290, 210, g => {
        g.translate(150, 190); const bs = ['#6cc3f2', '#f2708a', '#ffb547', '#8f78ee', '#66c58c', '#f39ac6', '#5a7bf4', '#ff8f5c', '#45bfae', '#b06be0'];
        // 右ほど高い、本の階段
        let n = 0; for (let c = 0; c < 4; c++) for (let k = 0; k <= c; k++) { const x = -132 + c * 66, y = -k * 31, cc = bs[n++], w = 66; g.fillStyle = tone(cc, -.3); rr(g, x - 2, y - 28, w + 4, 31, 5); g.fill(); g.fillStyle = '#fff6e2'; rr(g, x + 5, y - 24, w - 4, 22, 2); g.fill(); g.strokeStyle = 'rgba(170,130,90,.35)'; g.lineWidth = 1.2; for (let l = 0; l < 4; l++) { g.beginPath(); g.moveTo(x + 7, y - 20 + l * 5); g.lineTo(x + w, y - 20 + l * 5); g.stroke(); } g.fillStyle = cc; rr(g, x - 2, y - 30, w + 4, 7, 3); g.fill(); rr(g, x - 2, y - 4, w + 4, 7, 3); g.fill(); rr(g, x - 2, y - 30, 11, 33, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, x, y - 29, w, 2.6, 1.3); g.fill();
          if (k === c) { const q = g.createLinearGradient(x, y - 56, x + w, y - 28); q.addColorStop(0, tone(cc, .42)); q.addColorStop(1, cc); g.fillStyle = q; g.beginPath(); g.moveTo(x - 2, y - 28); g.lineTo(x + 10, y - 54); g.lineTo(x + w + 14, y - 54); g.lineTo(x + w + 2, y - 28); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,246,220,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 8, y - 34); g.lineTo(x + 15, y - 48); g.lineTo(x + w + 4, y - 48); g.lineTo(x + w - 3, y - 34); g.closePath(); g.stroke(); } if (c < 3 && k === c) { g.fillStyle = 'rgba(70,40,90,.16)'; g.beginPath(); g.moveTo(x + w + 2, y - 28); g.lineTo(x + w - 14, y - 28); g.lineTo(x + w + 2, y - 54); g.fill(); } }
      });
      const STEP = [[96, -140], [30, -110], [-36, -79], [-102, -48]]; // 本の段の上（玉の足もと）
      const marbleS = api.layer(64, 64, g => { g.translate(32, 32); ball(g, 0, 0, 27, '#4bb8f4'); g.save(); g.beginPath(); g.arc(0, 0, 26, 0, TAU); g.clip(); g.lineWidth = 7; g.strokeStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.moveTo(-26, 8); g.bezierCurveTo(-8, -18, 8, 22, 26, -8); g.stroke(); g.strokeStyle = 'rgba(255,120,170,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-26, 16); g.bezierCurveTo(-8, -8, 8, 30, 26, 2); g.stroke(); g.restore(); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-10, -12, 7, 4.4, -.7, 0, TAU); g.fill(); }, 1.5);
      const cushS = api.layer(260, 120, g => { g.translate(130, 72); for (const [x, y] of [[-112, 6], [112, 6]]) for (let i = -2; i < 3; i++) { g.strokeStyle = '#ffd98a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x * .92, y); g.lineTo(x + Math.sign(x) * 8, y + i * 6 + 8); g.stroke(); } const q = g.createRadialGradient(-40, -26, 8, 0, 0, 116); q.addColorStop(0, '#ffe0ee'); q.addColorStop(.6, '#f7a8cb'); q.addColorStop(1, '#d97bab'); g.fillStyle = '#c56a9c'; g.beginPath(); g.ellipse(0, 8, 108, 38, 0, 0, TAU); g.fill(); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 108, 38, 0, 0, TAU); g.fill(); g.save(); g.clip(); api.texture(g, 'cloth', -110, -40, 220, 80); g.restore(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.setLineDash([8, 7]); g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, -1, 94, 30, 0, 0, TAU); g.stroke(); g.setLineDash([]); shadow(g, 0, -4, 74, 24, .35, '#7a2f60'); });
      const catS = api.layer(200, 130, g => { // まるくなって眠るねこ
        g.translate(100, 112); const c = '#93aed0', sh = (x, y, r) => { const q = g.createRadialGradient(x - r * .4, y - r * .5, r * .1, x, y, r * 1.15); q.addColorStop(0, tone(c, .5)); q.addColorStop(.5, c); q.addColorStop(1, tone(c, -.24)); return q; };
        g.fillStyle = sh(14, -36, 66); g.beginPath(); g.ellipse(14, -34, 68, 35, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(92,116,160,.42)'; g.lineWidth = 7; g.lineCap = 'round'; for (const x of [12, 32, 52]) { g.beginPath(); g.moveTo(x, -66); g.quadraticCurveTo(x + 8, -54, x + 6, -44); g.stroke(); }
        g.strokeStyle = tone(c, -.1); g.lineWidth = 19; g.beginPath(); g.moveTo(74, -26); g.bezierCurveTo(68, 0, 20, 0, -18, -6); g.stroke(); g.strokeStyle = tone(c, .3); g.lineWidth = 7; g.beginPath(); g.moveTo(70, -26); g.bezierCurveTo(60, -7, 20, -5, -14, -9); g.stroke(); g.fillStyle = '#eef4fb'; g.beginPath(); g.ellipse(-20, -7, 10, 9, 0, 0, TAU); g.fill();
        g.save(); g.translate(-44, -34); g.rotate(-.12); for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.translate(21, -20); g.rotate(.18); g.fillStyle = sh(0, -14, 18); g.beginPath(); g.moveTo(-14, 4); g.quadraticCurveTo(-3, -26, 5, -27); g.quadraticCurveTo(14, -18, 14, 8); g.fill(); g.fillStyle = '#f3b3bd'; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, -18, 5, -19); g.quadraticCurveTo(9, -10, 9, 3); g.fill(); g.restore(); }
        g.fillStyle = sh(-3, -2, 34); g.beginPath(); g.ellipse(0, 0, 34, 29, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(244,120,106,.42)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 23, 8, 6.6, 4.6, 0, 0, TAU); g.fill(); } g.strokeStyle = '#46303a'; g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 14, -4, 5.4, .15 * Math.PI, .85 * Math.PI); g.stroke(); } g.fillStyle = '#ee8593'; g.beginPath(); g.ellipse(0, 7, 4.3, 3.2, 0, 0, TAU); g.fill(); g.lineWidth = 2.2; g.beginPath(); g.moveTo(-4.6, 12); g.quadraticCurveTo(-2.3, 15, 0, 12.4); g.quadraticCurveTo(2.3, 15, 4.6, 12); g.stroke(); g.strokeStyle = 'rgba(80,60,90,.4)'; g.lineWidth = 1.5; for (const d of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.moveTo(d * 21, 9 + k * 4.5); g.lineTo(d * 33, 7 + k * 7); g.stroke(); } g.restore();
      }, 1.5);
      const starS = api.layer(120, 120, g => { g.translate(60, 62); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#d98a24'; g.lineWidth = 14; api.starPath(g, 0, 4, 38, 0, 5, .56); g.fill(); g.stroke(); const q = g.createRadialGradient(-14, -18, 4, 0, 0, 52); q.addColorStop(0, '#fff6c4'); q.addColorStop(.5, '#ffd24e'); q.addColorStop(1, '#f3a52f'); g.fillStyle = g.strokeStyle = q; g.lineWidth = 12; api.starPath(g, 0, 0, 37, 0, 5, .56); g.fill(); g.stroke(); g.fillStyle = '#7a4a1c'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 10, -2, 3.2, 4.4, 0, 0, TAU); g.fill(); } g.strokeStyle = '#7a4a1c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(0, 4, 7, .3, Math.PI - .3); g.stroke(); g.fillStyle = 'rgba(244,120,90,.5)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 19, 7, 5, 3.4, 0, 0, TAU); g.fill(); } }, 1.5);
      /* ================= ごほうび: 扇のドミノの原 ================= */
      const FD = { x: 140, y: 384, w: 1086, h: 500 }, AX = 683, AY = 262, NR = 24, NC = 26, HA = .628, R0 = 205, RQ = Math.pow(760 / R0, 1 / (NR - 1));
      const rad = j => R0 * Math.pow(RQ, j), ang = c => -HA + (c + .5) / NC * HA * 2, TILTF = 1.33;
      // 原の1枚を画面の矢印に（かしぎなし・外へ倒れる）
      const cell = (j, c, th) => { const r = rad(j), a = ang(c), D = r * (RQ - 1); return solve(AX + Math.sin(a) * r, AY + Math.cos(a) * r * KY, 1, HALF - a, th, 1, 0, r * (HA * 2 / NC) * 1.045, D * 2.05, D * .22, 0); };
      const endT = j => j === NR - 1 ? 1.5 : TILTF;
      const topPath = (g, q, e) => { const n = hyp(q.wx, q.wy), ex = q.wx / n * e, ey = q.wy / n * e, bx = q.ox - q.tx, by = q.oy - q.ty; g.beginPath(); g.moveTo(bx - ex, by - ey); g.lineTo(bx + q.wx + ex, by + q.wy + ey); g.lineTo(q.ox + q.wx + q.hx + ex, q.oy + q.wy + q.hy + ey + e); g.lineTo(q.ox + q.hx - ex, q.oy + q.hy - ey + e); g.closePath(); };
      const RIB = Array.from({ length: NC }, (_, c) => { const u = c / (NC - 1) * 10; return mix(mix(COL[Math.floor(u)], COL[Math.min(10, Math.floor(u) + 1)], u % 1), '#fff4e6', .3); });
      // 倒れた面のでこぼこ（絵の上に重ねる光と影）
      const relief = api.layer(FD.w, FD.h, g => {
        g.translate(-FD.x, -FD.y);
        for (let j = NR - 1; j >= 0; j--) for (let c = 0; c < NC; c++) {
          const q = cell(j, c, endT(j)), K = .42 + .58 * j / NR, dk = v => `rgba(66,34,84,${(v * K).toFixed(3)})`, wh = v => `rgba(255,248,232,${(v * K).toFixed(3)})`; g.save(); g.translate(1.5, 5); g.fillStyle = dk(.22); topPath(g, q, 1); g.fill(); g.restore();
          g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; topPath(g, q, .3); g.fill(); g.globalCompositeOperation = 'source-over';
          const bx = q.ox - q.tx, by = q.oy - q.ty, l = g.createLinearGradient(bx, by, bx + q.hx, by + q.hy); l.addColorStop(.4, dk(.16)); l.addColorStop(.7, dk(0)); l.addColorStop(.84, wh(0)); l.addColorStop(1, wh(.17));
          g.fillStyle = l; quad(g, bx, by, q.wx, q.wy, q.hx, q.hy); g.fill();
          g.lineWidth = 1.1; g.strokeStyle = wh(.34); g.beginPath(); g.moveTo(bx + 1, by); g.lineTo(bx + q.hx + 1, by + q.hy); g.lineTo(bx + q.hx + q.wx, by + q.hy + q.wy); g.stroke(); g.strokeStyle = dk(.26); g.beginPath(); g.moveTo(bx + q.wx, by + q.wy); g.lineTo(bx + q.wx + q.hx, by + q.wy + q.hy); g.stroke();
          if (j === NR - 1) { g.fillStyle = RIB[c]; quad(g, bx + q.hx, by + q.hy, q.wx, q.wy, q.tx, q.ty); g.fill(); } g.fillStyle = wh(.12); quad(g, bx + q.hx, by + q.hy, q.wx, q.wy, q.tx, q.ty); g.fill(); g.fillStyle = dk(.2); quad(g, bx + q.hx + q.tx * .55, by + q.hy + q.ty * .55, q.wx, q.wy, q.tx * .45, q.ty * .45); g.fill();
        }
        g.globalCompositeOperation = 'destination-out'; g.translate(683, 648); g.scale(1, .92); const q = g.createRadialGradient(0, 0, 0, 0, 0, 250); q.addColorStop(0, 'rgba(0,0,0,.72)'); q.addColorStop(.6, 'rgba(0,0,0,.62)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 250, 0, TAU); g.fill(); // 顔のあたりは段の影をうすく
      }, 1.2);
      // はばの矢印は左むきなので、右のふちは根もと側・左のふちは +w 側をたどる
      const outline = []; { const base = (q, l) => [q.ox - q.tx + (l ? q.wx : 0), q.oy - q.ty + (l ? q.wy : 0)], tip = (q, l) => [q.ox + q.hx + (l ? q.wx : 0), q.oy + q.hy + (l ? q.wy : 0)];
        for (let c = 0; c < NC; c++) { const q = cell(NR - 1, c, endT(NR - 1)); outline.push(tip(q, 1), tip(q, 0)); }
        for (let j = NR - 1; j >= 0; j--) { const q = cell(j, NC - 1, endT(j)); if (j < NR - 1) outline.push(tip(q, 0)); outline.push(base(q, 0)); }
        for (let c = NC - 1; c >= 0; c--) { const q = cell(0, c, endT(0)); outline.push(base(q, 0), base(q, 1)); }
        for (let j = 0; j < NR; j++) { const q = cell(j, 0, endT(j)); outline.push(base(q, 1)); if (j < NR - 1) outline.push(tip(q, 1)); } }
      const fanClip = g => { g.beginPath(); for (const v of outline) g.lineTo(v[0], v[1]); g.closePath(); };
      const wedge = (g, h) => { g.beginPath(); g.moveTo(AX, AY); for (let i = 0; i <= 12; i++) { const a = h * (i / 6 - 1); g.lineTo(AX + Math.sin(a) * 1300, AY + Math.cos(a) * 1300 * KY); } g.closePath(); g.clip(); }; // 扇をとじる時の、残っている角度
      // 立っている姿（列ごとの向き。大きさは行で伸び縮み）
      const RR = 430, JR = Math.log(RR / R0) / Math.log(RQ), SW = 64, SH = 92, stand = api.layer(SW * NC, SH, g => { for (let c = 0; c < NC; c++) { const q = cell(JR, c, 0), a = ang(c), dx = c * SW + SW / 2 - (AX + Math.sin(a) * RR), dy = SH - 14 - (AY + Math.cos(a) * RR * KY); q.ox += dx; q.oy += dy; const col = RIB[c];
        g.lineJoin = 'round'; g.lineWidth = 2; g.fillStyle = g.strokeStyle = tone(col, -.34); hull(g, q); g.fill(); g.stroke(); const s = cross(q.hx, q.hy, q.tx, q.ty) > 0; g.fillStyle = tone(col, -.2); quad(g, (s ? q.ox + q.wx : q.ox) - q.tx, (s ? q.oy + q.wy : q.oy) - q.ty, q.hx, q.hy, q.tx, q.ty); g.fill();
        const l = g.createLinearGradient(0, q.oy + q.hy, 0, q.oy); l.addColorStop(0, tone(col, .34)); l.addColorStop(1, tone(col, -.08)); g.fillStyle = l; quad(g, q.ox, q.oy, q.wx, q.wy, q.hx, q.hy); g.fill(); g.fillStyle = tone(col, .7); quad(g, q.ox + q.hx - q.tx, q.oy + q.hy - q.ty, q.wx, q.wy, q.tx, q.ty); g.fill(); } }, 1.6);

      /* 絵: bg は背景、fig は動く主役（どちらも舞台座標） */
      const vgrad = (g, a, b, c) => { const q = g.createLinearGradient(0, 400, 0, 870); q.addColorStop(0, a); q.addColorStop(c ? .55 : 1, b); if (c) q.addColorStop(1, c); g.fillStyle = q; g.fillRect(FD.x, FD.y, FD.w, FD.h); };
      const rays = (g, x, y, c, n = 14) => { g.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * TAU; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 800, y + Math.sin(a) * 800); g.lineTo(x + Math.cos(a + Math.PI / n) * 800, y + Math.sin(a + Math.PI / n) * 800); g.fill(); } };
      const ring = (g, list, fn) => { const r = api.mulberry(list.length * 7 + 3); for (let i = 0; i < 52; i++) { const a = ((i * .7549 + .17) % 1 - .5) * HA * 1.92, d = 320 + ((i * .5698 + .5) % 1) * 530, x = AX + Math.sin(a) * d, y = AY + Math.cos(a) * d * KY; if (hyp((x - 683) / 205, (y - 660) / 200) < 1) continue; fn(x, y, 15 + r() * 21, list[i % list.length], r); } };
      const blooms = (g, list) => ring(g, list, (x, y, r, c, q) => api.flower(g, x, y, r, c, { n: 5 + Math.floor(q() * 3), rot: q() * 2 }));
      const meadow = (g, a, b) => { g.fillStyle = a; g.beginPath(); g.ellipse(520, 930, 620, 210, 0, 0, TAU); g.fill(); g.fillStyle = b; g.beginPath(); g.ellipse(900, 960, 640, 200, 0, 0, TAU); g.fill(); };
      const smile = (g, x, y, s, joy, blink) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(244,110,96,.45)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 27, 10, 9, 6, 0, 0, TAU); g.fill(); } g.fillStyle = g.strokeStyle = '#5a3428'; g.lineCap = 'round'; g.lineWidth = 4; for (const d of [-1, 1]) { g.beginPath(); if (joy) { g.arc(d * 15, 2, 7, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); } else if (blink) { g.moveTo(d * 15 - 6, 0); g.lineTo(d * 15 + 6, 0); g.stroke(); } else { g.ellipse(d * 15, 0, 5.4, 7, 0, 0, TAU); g.fill(); } } if (!joy && !blink) { g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 15 - 1.6, -2.6, 2.1, 0, TAU); g.fill(); } } g.fillStyle = '#a8483f'; g.beginPath(); g.moveTo(-10, 12); g.quadraticCurveTo(0, 15, 10, 12); g.quadraticCurveTo(8, 25, 0, 25); g.quadraticCurveTo(-8, 25, -10, 12); g.fill(); g.restore(); };
      const pal = (g, k, t, joy, o) => api.friend(g, k, { x: 683, y: 878 + (joy ? -Math.abs(Math.sin(t * 7)) * 16 : 0), s: 3.7, t, joy: joy ? 1 : .2, arm: joy ? 1 : .55 + Math.sin(t * 3) * .25, blink: t > .5 && t % 2.6 < .16, lookX: Math.sin(t * .9) * .5, ...o });
      const PICS = [
        { bg(g) { vgrad(g, '#ff9fcb', '#ffc6d8', '#ffe2b0'); rays(g, 683, 620, 'rgba(255,255,255,.24)'); meadow(g, '#94d96c', '#6fc865'); blooms(g, ['#ff6fa3', '#ffb12e', '#8b6cf0', '#ffffff', '#ff7a5c']); }, fig: (g, t, j) => pal(g, 'bunny', t, j, { scarf: '#8b66f0' }) },
        { bg(g) { vgrad(g, '#4fb0ff', '#94d8ff', '#c9f0f0'); rays(g, 683, 640, 'rgba(255,255,255,.2)'); for (const [x, y, s] of [[430, 590, .9], [930, 560, 1], [330, 720, .8], [1060, 700, .9]]) api.cloud(g, x, y, s); meadow(g, '#9bdc74', '#7fce6d'); g.strokeStyle = '#4fae5c'; g.lineWidth = 20; g.beginPath(); g.moveTo(683, 640); g.lineTo(683, 900); g.stroke(); api.leaf(g, 683, 850, 120, -.5, '#5cc068'); api.leaf(g, 683, 850, 120, -2.64, '#6acb70'); }, fig: (g, t, j) => { const s = 1 + Math.sin(t * 2.4) * .025 + (j ? .05 : 0); g.save(); g.translate(683, 640); g.rotate(Math.sin(t * .8) * .2 + (j ? t * 1.2 : 0)); g.scale(s, s); for (const k of [0, 1]) for (let i = 0; i < 11; i++) { g.save(); g.rotate((i + k * .5) / 11 * TAU); const c = k ? '#ffc93c' : '#ff8d3a'; g.fillStyle = c; g.beginPath(); g.ellipse(0, -138 + k * 12, 38, 72, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-8, -156 + k * 12, 10, 34, 0, 0, TAU); g.fill(); g.restore(); } g.restore(); ball(g, 683, 640, 96 * s, '#c98046', { shine: .22 }); smile(g, 683 + Math.sin(t) * 6, 636, 2.3, j, t > .5 && t % 2.6 < .16); } },
        { bg(g) { vgrad(g, '#3b3a92', '#6a5bd0', '#b48df0'); const r = api.mulberry(5); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(255,248,210,${.4 + r() * .6})`; api.starPath(g, 230 + r() * 910, 400 + r() * 460, 4 + r() * 11, r() * 2, i % 3 ? 4 : 5, i % 3 ? .3 : .5); g.fill(); } g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(1010, 660, 62, .5, TAU - .9); g.quadraticCurveTo(1010, 640, 1064, 690); g.fill(); api.cloud(g, 350, 760, 1.5, '#cdbcff'); api.cloud(g, 930, 830, 1.7, '#dccfff'); }, fig: (g, t, j) => { g.save(); g.translate(683, 650); g.rotate(Math.sin(t * 1.4) * .12); const s = 1 + Math.sin(t * 2.8) * .03 + (j ? .06 : 0); g.scale(s, s); glow(g, 0, 0, 330, '#ffe27a', .75, false); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#f0972c'; g.lineWidth = 52; api.starPath(g, 0, 10, 160, 0, 5, .56); g.fill(); g.stroke(); g.fillStyle = g.strokeStyle = '#ffd43f'; g.lineWidth = 44; api.starPath(g, 0, 0, 158, 0, 5, .56); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-46, -78, 16, 42, .5, 0, TAU); g.fill(); smile(g, 0, 2, 2.6, j, t > .5 && t % 2.6 < .16); g.restore(); } },
        { bg(g) { vgrad(g, '#4fd3bd', '#96e8c8', '#e6f2a6'); rays(g, 683, 620, 'rgba(255,255,255,.22)'); ring(g, ['#ff7fae', '#ff9d5c', '#ffd34e', '#a88af5', '#ff6b7c'], (x, y, r, c, q) => { g.save(); g.translate(x, y); g.rotate((q() - .5) * .8); g.fillStyle = tone(c, -.2); api.heartPath(g, 2, 3, r * .92); g.fill(); g.fillStyle = c; api.heartPath(g, 0, 0, r * .92); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-r * .5, -r * .35, r * .24, r * .14, -.6, 0, TAU); g.fill(); g.restore(); }); }, fig: (g, t, j) => pal(g, 'elephant', t, j, { scarf: '#ff7a8a' }) },
        { bg(g) { vgrad(g, '#ffd95c', '#ffbf8e', '#ff9fba'); rays(g, 683, 640, 'rgba(255,255,255,.26)'); meadow(g, '#a0dc68', '#7ccb62'); blooms(g, ['#8b6cf0', '#4fb4f0', '#ff6fa3', '#ffffff', '#ff8d3a']); }, fig: (g, t, j) => { const f = .8 + Math.sin(t * (j ? 11 : 3.6)) * .2; g.save(); g.translate(683, 650 + Math.sin(t * 1.8) * 9); for (const d of [-1, 1]) { g.save(); g.scale(d * f, 1); for (const [c1, c2, x, y, rx, ry, a] of [['#6a4fe0', '#b18cff', 118, -78, 118, 92, -.5], ['#e0489a', '#ff9ac8', 96, 78, 88, 74, .55]]) { const q = g.createRadialGradient(20, 0, 10, x, y, rx * 1.2); q.addColorStop(0, c2); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,240,170,.92)'; g.beginPath(); g.ellipse(x + 26, y - 6, rx * .36, ry * .36, a, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - rx * .42, y + ry * .1, 11, 0, TAU); g.arc(x - rx * .1, y - ry * .62, 9, 0, TAU); g.fill(); } g.restore(); } g.strokeStyle = '#7a4a3a'; g.lineWidth = 8; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 12, -104); g.quadraticCurveTo(d * 24, -156, d * 54, -168); g.stroke(); ball(g, d * 56, -170, 11, '#ffc93c'); } g.fillStyle = '#c98046'; g.beginPath(); g.ellipse(0, 44, 26, 108, 0, 0, TAU); g.fill(); g.fillStyle = '#f2b66a'; for (const y of [30, 70, 108]) { g.beginPath(); g.ellipse(0, y, 24 - y * .06, 9, 0, 0, TAU); g.fill(); } ball(g, 0, -66, 54, '#ffd890', { shine: .4 }); smile(g, 0, -68, 1.35, j, t > .5 && t % 2.6 < .16); g.restore(); } },
        { bg(g) { vgrad(g, '#9b7ef2', '#d8a8ec', '#ffc07a'); rays(g, 683, 620, 'rgba(255,255,255,.2)'); ring(g, ['#ff8445', '#ffbe35', '#f4566c', '#e8a13a', '#a3c63e'], (x, y, r, c, q) => api.leaf(g, x - r, y, r * 2.4, (q() - .5) * 3, c, .5)); }, fig: (g, t, j) => pal(g, 'fox', t, j, { scarf: '#35a8f0' }) },
        { bg(g) { vgrad(g, '#55b4ff', '#a5e2ff', '#6fcdf2'); ['#f4566c', '#ff8d3a', '#ffcf4a', '#7fd070', '#4fb4f0', '#9a7cf0'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 32; g.beginPath(); g.arc(683, 850, 430 - i * 31, Math.PI, TAU); g.stroke(); }); api.cloud(g, 330, 760, 1.3); api.cloud(g, 1010, 780, 1.3); g.fillStyle = '#5cc6ee'; g.beginPath(); g.ellipse(683, 910, 640, 110, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 6; for (const [x, y, w] of [[420, 838, 70], [930, 846, 80], [683, 868, 120]]) { g.beginPath(); g.ellipse(x, y, w, 12, 0, .2, 2.6); g.stroke(); } }, fig: (g, t, j) => pal(g, 'duck', t, j, { scarf: '#f4566c' }) },
        { bg(g) { vgrad(g, '#ff9dcd', '#c9b0ff', '#a4e6b0'); rays(g, 683, 620, 'rgba(255,255,255,.22)'); for (const [x, h] of [[330, 420], [395, 460], [960, 470], [1035, 420]]) { for (let k = 0; k < 9; k++) { const y = 880 - k * 52; if (880 - y > h) break; const q = g.createLinearGradient(x - 14, 0, x + 14, 0); q.addColorStop(0, '#b9e88a'); q.addColorStop(1, '#5fb65f'); g.fillStyle = q; rr(g, x - 13, y - 50, 26, 48, 8); g.fill(); api.leaf(g, x, y - 48, 62, k % 2 ? -.5 : -2.6, k % 2 ? '#6fcb6f' : '#58b965'); } } blooms(g, ['#ff7fae', '#ffffff', '#ffc93c']); }, fig: (g, t, j) => pal(g, 'panda', t, j, { scarf: '#ff8445' }) },
      ];
      const picBg = api.layer(FD.w, FD.h, null, 1), comp = api.layer(FD.w, FD.h, null, 1), fallen = api.layer(FD.w, FD.h, null, 1), print = api.layer(FD.w, FD.h, null, .7), tiny = api.canvas(110, 50), mini = api.layer(FRW * 4, FRH, null, 2);
      const order = []; { const a = PICS.map((_, i) => i); while (a.length) order.push(a.splice(Math.floor(api.rand() * a.length), 1)[0]); }
      const show = { on: false, t: 0, pic: -1, n: 0, done: false, live: 0, ink: 0, inkTo: 0, base: 0, left: 0, rowS: -1, poke: 9, joy: 0, cl: 0, dim: 0 }, NT = NR * NC, CLOSE = .8;
      const tStart = new Float32Array(NT), tState = new Uint8Array(NT), tHop = new Float32Array(NT), tCol = new Array(NT).fill('#fff'), tTip = new Array(NT).fill('#fff');
      const later2 = (g, i) => { const r = api.mulberry(i + 31); g.fillStyle = i === 2 ? 'rgba(255,176,130,.45)' : 'rgba(40,36,128,.74)'; g.fillRect(FD.x, FD.y, FD.w, FD.h); if (i === 2) return; for (let k = 0; k < 46; k++) { g.fillStyle = `rgba(255,248,205,${.5 + r() * .5})`; api.starPath(g, 170 + r() * 1030, 396 + r() * 430, 4 + r() * 9, r() * 2, 4, .34); g.fill(); } glow(g, 960, 560, 150, '#fff0b0', .8, false); g.fillStyle = '#ffeeb0'; g.beginPath(); g.arc(960, 560, 44, 0, TAU); g.fill(); };
      // 壁の額に小さな写しを入れる
      const hang = n => { const g = mini.getContext('2d'), i = n % 4, k = comp.width / FD.w; g.clearRect(i * FRW, 0, FRW, FRH); g.drawImage(comp, (FD.w - 640) / 2 * k, 0, 640 * k, comp.height, i * FRW, 0, FRW, FRH); };
      // まどべに並ぶ小さな人形（絵を1枚仕上げるごとに1つ）
      const figS = PICS.map((p, i) => api.layer(64, 64, g => { g.translate(32, 61); g.scale(.128, .128); g.translate(-683, -882); if (i === 2 || i === 4) g.translate(0, 60); p.fig(g, 0, 0); }, 2)), figT = new Array(8).fill(-9); let figHop = 9;
      // わっかの中に咲く花。しぼむと、小さなフェルトの花になってマットに残る
      const wreS = ['#ff8fbe', '#ffbe4a', '#7fb8ff'].map(c => api.layer(240, 240, g => { g.translate(120, 120); api.flower(g, 0, 0, 112, c, { n: 9 }); ball(g, 0, 0, 44, '#fff0b8', { shine: .4 }); smile(g, 0, 0, .95, 0, 0); })), pat = [];
      function paintPicture(i, n) {
        let g = picBg.getContext('2d'); g.save(); g.translate(-FD.x, -FD.y); PICS[i].bg(g); if (Math.floor(n / 8) % 2) later2(g, i); api.texture(g, 'paper', FD.x, FD.y, FD.w, FD.h, .7); g.restore();
        g = comp.getContext('2d'); g.clearRect(0, 0, FD.w, FD.h); g.save(); g.translate(-FD.x, -FD.y); fanClip(g); g.clip(); g.drawImage(picBg, FD.x, FD.y, FD.w, FD.h); PICS[i].fig(g, 0, 0); g.restore();
        const q = tiny.getContext('2d', { willReadFrequently: true }); q.clearRect(0, 0, 110, 50); q.drawImage(comp, 0, 0, 110, 50); const px = q.getImageData(0, 0, 110, 50).data;
        for (let j = 0; j < NR; j++) for (let c = 0; c < NC; c++) { const r = rad(j) * (1 + (RQ - 1) * 1.5), a = ang(c), x = clamp(Math.round((AX + Math.sin(a) * r - FD.x) / FD.w * 110), 0, 109), y = clamp(Math.round((AY + Math.cos(a) * r * KY - FD.y) / FD.h * 50), 0, 49), o = (y * 110 + x) * 4, col = px[o + 3] < 40 ? '#ffe9c8' : `rgb(${px[o]},${px[o + 1]},${px[o + 2]})`; tCol[j * NC + c] = col; tTip[j * NC + c] = tone(col, .45); }
        const pr = print.getContext('2d'); pr.clearRect(0, 0, FD.w, FD.h); pr.save(); pr.translate(-FD.x, -FD.y); matPath(pr, -17); pr.clip(); pr.drawImage(comp, FD.x, FD.y, FD.w, FD.h); pr.globalCompositeOperation = 'destination-out'; pr.fillStyle = '#000'; for (const d of GAD) { pr.beginPath(); pr.ellipse(d.px, d.py + 3 * d.s, (PADR + 2) * d.s, (PADR * KY + 6) * d.s, 0, 0, TAU); pr.fill(); } pr.restore();
        g.drawImage(relief, 0, 0, FD.w, FD.h); fallen.getContext('2d').clearRect(0, 0, FD.w, FD.h);
      }
      function layTile(j, c) { // 倒れきった1枚を焼く（先に倒れた列の先が上に乗る）
        const g = fallen.getContext('2d'), q = cell(j, c, endT(j)); g.save(); g.translate(-FD.x, -FD.y); topPath(g, q, 1); g.clip(); g.globalCompositeOperation = 'destination-over'; const x = Math.max(FD.x, Math.floor(Math.min(q.ox - q.tx, q.ox + q.hx) - 40)), y = Math.max(FD.y, Math.floor(q.oy - 40)), w = Math.min(130, FD.x + FD.w - x), h = Math.min(150, FD.y + FD.h - y); if (w > 0 && h > 0) g.drawImage(comp, x - FD.x, y - FD.y, w, h, x, y, w, h); g.restore();
      }
      /* ================= 状態 ================= */
      let T = 0, rings = 0, falls = 0, wreath = null, uid = 0, landT = 0, press = null, pen = null, joy = 0, ready = 0, prog = 0, taps = 0, bestRun = 0, runNo = 0, hop = 0, theme = -1, boxK = 0;
      const ds = [], runs = [], later = [], comets = [], m = api.motes(190), dust = api.motes(50), look = { x: 683, y: 700 }, curt = api.spring(0, 30, 2.4), hub = { spin: 0, glow: 0 }, poroHop = api.spring(0, 160, 7);
      const fuse = Array.from({ length: 10 }, (_, i) => ({ x: 352 + i * 31, th: 0, om: 0, down: false, up: 0, fl: 0, sq: 0, sv: 0 }));
      const after = (t, fn) => later.push({ t, fn });
      const THEMES = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], [10, 0, 1, 2, 1, 0], [5, 6, 7, 8, 7, 6], [2, 10, 6, 3, 8, 1], [3, 4, 5, 4], [8, 9, 10, 9]];
      const alive = d => d.st >= 1 && d.st <= 5, onTab = d => d.st !== 6, stands = d => d.st === 1 || d.st === 2;
      sfx.ambience('birds', .45);

      /* ---- ならべる ---- */
      const inTable = y => y > 326;
      const clampXY = (x, y) => { x = clamp(x, 34, W - 34); y = clamp(y, 446, 976); for (const q of GAD) { const dx = x - q.x, dy = (y - q.y) / .62, r = q.r * q.s, d = hyp(dx, dy); if (d < r) { const k = d < 1 ? 0 : r / d; x = q.x + (d < 1 ? r : dx * k); y = q.y + dy * k * .62; } } return [clamp(x, 34, W - 34), clamp(y, 446, 976)]; };
      const nearest = (x, y, lim, ok) => { let b = null, bd = lim; for (const d of ds) { if (!ok(d)) continue; const q = gd(d.x, d.y, x, y) / d.s; if (q < bd) { bd = q; b = d; } } return b; };
      const link = (a, b) => { if (a && b && a !== b && !a.lk.includes(b)) { a.lk.push(b); b.lk.push(a); } };
      function dropOut(d, tx, ty, wait) { d.st = 6; d.f = -wait; d.fx = d.x; d.fy = d.y; d.tx = tx; d.ty = ty; d.run = null; for (const e of d.lk) { const i = e.lk.indexOf(d); if (i >= 0) e.lk.splice(i, 1); } d.lk.length = 0; }
      function add(x, y, a, gap) {
        if (ds.length > 124) { const o = ds.find(d => d.st === 2 && (!pen || d.pen !== pen.id)); if (o) dropOut(o, BOX.x, BOX.y - 40, 0); }
        const th = THEMES[pen ? pen.theme : 0], s = scaleAt(y), wait = Math.max(0, landT - T); landT = T + wait + .021;
        const d = { id: ++uid, x, y, s, a, inA: a, c: th[(pen ? pen.ci++ : uid) % th.length], pen: pen ? pen.id : 0, gap: gap || 32, st: 0, wait, z: 0, th: 0, om: 0, sg: 1, on: null, lim: 0, hits: [], lk: [], run: null, seq: 0, fell: 0, still: 0, src: null, vz: 0, rt: -9, sq: 0, sv: 0, ln: 0, lt: 0, split: false, pad: -1, up: 0, th0: 0, key: 0, flat: false, no: pen ? pen.n : 0 };
        for (const q of GAD) if (gd(x, y, q.px, q.py) < PADR * q.s * .98) d.pad = q.i;
        if (pen) made++; ds.push(d); return d;
      }
      // 札のある所をなぞった・さわった返事: ぴょこんと跳ねて、かたっと鳴る
      let rat = 0;
      function rattle(d, up = 170) {
        if (d.st === 6 || T - d.rt < .2) return; d.rt = T; rat++; if (d.st === 2) d.vz = up; d.sv += 4; const k = rat % 14, n = k < 8 ? k : 14 - k;
        sfx.note('wood', n, { vol: .1 }); sfx.note('marimba', n + 2, { vol: .05, dur: .2 }); if (rat % 2) m.add({ x: d.x, y: d.y - topZ(d) - 6, vx: api.range(-40, 40), vy: -110, g: 260, r: 9, kind: rat % 4 === 1 ? 'star' : 'petal', color: COL[d.c], life: .6, spin: 4 });
      }
      let made = 0, made0 = 0, acts = 0, shown = ''; const used = new Map(); // 同じお手本を、札が増えないまま何回まねたか（2回で別の手にかえる）
      let dry = 0; // 札が増えなかった線の数。お手本を「つつく」に切りかえる目じるし
      function startPen(x, y, from) {
        [x, y] = clampXY(x, y); if (!from) from = nearest(x, y, 118, d => alive(d) && d.lk.length < 2);
        pen = { id: ++uid, theme: theme = (theme + 1) % THEMES.length, ci: Math.floor(api.rand() * 11), last: from || null, first: from || null, from, lx: from ? from.x : x, ly: from ? from.y : y, x0: x, y0: y, gap: 31, n: 0, tr: 0, spd: 300, shut: false };
        if (!from) { stepPen(x, y, -.95); pen.first = pen.last; } else walkPen(x, y);
      }
      // 前の札→自分→次の札 の、あいだの向き
      const face2 = (l, a) => { if (l.st >= 3) return; if (l.lk.length === 1) { l.a_ = a; l.inA = a; } else if (l.lk.length === 2) { const p = l.lk[0], b = Math.atan2(gY(l.y - p.y), gX(l.x - p.x, l.y - p.y)); let q = Math.atan2(Math.sin(b) + Math.sin(a), Math.cos(b) + Math.cos(a)); if (Math.cos(q - l.a) < 0) q += Math.PI; l.a_ = l.a + Math.atan2(Math.sin(q - l.a), Math.cos(q - l.a)); } };
      function stepPen(x, y, a, deep = 0) {
        const l = pen.last, s = scaleAt(y), f = pen.first; if (l && gd(l.x, l.y, x, y) < 21 * s) return rattle(l);
        // 自分のはじまりに戻った → わっかを閉じる。ほかの札の上 → 足さずに鳴らして、その札からつづける
        let o = null; if (f && f !== l && onTab(f) && !pen.shut && pen.n >= 8 && gd(f.x, f.y, x, y) < 46 * f.s) { o = f; pen.shut = true; } else o = nearest(x, y, pen.shut ? 52 : 28, d => onTab(d) && d !== l);
        const far = l ? gd(l.x, l.y, (o || { x }).x, o ? o.y : y) / s : 0;
        if (far > 60 && far < 240 && deep < 3 && !(o && o.pen !== pen.id && l.pen !== pen.id && l !== f)) { const e = o || { x, y }, k = 1 / Math.ceil(far / 48); stepPen(lerp(l.x, e.x, k), lerp(l.y, e.y, k), a, deep + 1); if (pen.last !== l) return stepPen(x, y, a, deep + 1); }
        if (o) { if (l && (o.pen === pen.id || l.pen === pen.id || l.lk.length < 2 || o.lk.length < 2) && gd(l.x, l.y, o.x, o.y) / s < 78 && !l.lk.includes(o)) { link(l, o); face2(l, Math.atan2(gY(o.y - l.y), gX(o.x - l.x, o.y - l.y))); } pen.last = o; pen.tr++; rattle(o); return; }
        if (deep && l) a = Math.atan2(gY(y - l.y), gX(x - l.x, y - l.y));
        const d = add(x, y, a, pen.gap); pen.n++; if (l && onTab(l)) { link(l, d); face2(l, a); } pen.last = d;
      }
      function walkPen(x, y) {
        [x, y] = clampXY(x, y); let n = 0;
        while (n++ < 70) { const s = scaleAt(pen.ly), D = gd(pen.lx, pen.ly, x, y), g = pen.gap * s; if (D < g) break; const u = g / D, nx = lerp(pen.lx, x, u), ny = lerp(pen.ly, y, u), a = Math.atan2(gY(y - pen.ly), gX(x - pen.lx, y - pen.ly)); pen.lx = nx; pen.ly = ny; const [cx, cy] = clampXY(nx, ny); stepPen(cx, cy, a); }
      }
      const near3 = (a, b) => a.lk.includes(b) || a.lk.some(e => e.lk.includes(b) || e.lk.some(h => h.lk.includes(b)));
      function endPen(tap) {
        const l = pen.last, f = pen.first; if (l && l.st < 3 && pen.n > 0) {
          const to = o => { pen.gap = clamp(pen.gap, 28, 38); walkPen(o.x, o.y); const e = pen.last; if (e !== o && !e.lk.includes(o)) { link(e, o); face2(e, Math.atan2(gY(o.y - e.y), gX(o.x - e.x, o.y - e.y))); } };
          let q = null, b = 165; for (const z of GAD) { const D = gd(l.x, l.y, z.px, z.py) / z.s; if (D < b && D > PADR * .5) { b = D; q = z; } }
          if (tap && !pen.from) { const e = nearest(l.x, l.y, 480, d => d.st === 2 && d.pen !== pen.id && d.lk.length < 2); if (e) { pen.last = e; pen.lx = e.x; pen.ly = e.y; pen.gap = 34; to(l); } } // ちょんと置いた1枚まで、近くの列がのびてくる
          else if (!pen.shut && f && f !== l && pen.n >= 9 && onTab(f) && gd(l.x, l.y, f.x, f.y) < 150 * l.s) { to(f); pen.shut = true; }
          else if (!pen.shut && q && pen.n > 1) { pen.gap = clamp(pen.gap, 28, 40); walkPen(q.px, q.py); }
          else if (l.pad < 0 && pen.n > 1) { const o = nearest(l.x, l.y, 105, d => d !== l && d.st < 3 && (d.pen !== pen.id || l.no - d.no >= 9) && !near3(l, d)); if (o) to(o); }
        }
        dry = pen.n < 3 && !tap ? dry + 1 : 0; bump(Math.min(.25 + Math.min(1.1, pen.n * .04), 9.4 - prog), l ? l.x : pen.x0, l ? l.y - 60 : pen.y0); pen = null; full();
      }
      // 机がいっぱいなのに誰もつつかない時は、てんとう虫がはしを押しに来る（引くだけの子にも大きな波を見せる）
      function full() { let n = 0; for (const d of ds) if (d.st <= 2 && !d.fell) n++; if ((n >= 58 || prog >= 9.3 || dry > 3) && ds.length && !lb.push) after(dry > 3 ? .3 : .9, () => { dry = Math.min(dry, 1); if (pen || runs.length || show.on || ready || lb.push) return; tapEnd(true); if (best) { lb.push = best; lb.to = null; lb.fly = 0; lb.on = null; lb.wait = 0; } }); }

      /* ---- たおれる ---- */
      const aim = [];
      // d が sg の向きへ倒れたときに当たる相手
      function targets(d, sg, split, from, out) {
        out.length = 0; const ux = Math.cos(d.a) * sg, uy = Math.sin(d.a) * sg, on = split || from; // よそから来た倒れは、急な角でも必ず道の次へわたる
        for (const e of ds) { if (e === d || e === from || !alive(e)) continue; const vx = gX(e.x - d.x, e.y - d.y) / d.s, vy = gY(e.y - d.y) / d.s, D = hyp(vx, vy); if (D > 125) continue; const f = vx * ux + vy * uy, lat = Math.abs(vx * uy - vy * ux), lk = d.lk.includes(e); if ((lk && (on || f > -.3 * D)) || (f > 5 && f < DH * .84 && lat < 35)) out.push({ e, f, D, lk, hit: false, ang: Math.asin(clamp((Math.max(f, D * .6) - DD) / DH, .05, .86)) }); }
        return out;
      }
      const seen = new Set(), stack = [], way = new Map(), par = new Map(); let fresh = 0;
      // d を sg の向きへ倒したら何枚とどくか（本番と同じ当たり方でたどる）。fresh はまだ一度も倒れていない枚数
      function reach(d, sg) { seen.clear(); seen.add(d); stack.length = 0; way.clear(); par.clear(); way.set(d, sg); stack.push(d); let n = 0; fresh = 0; while (stack.length) { const o = stack.pop(), w = way.get(o); n++; if (!o.fell) fresh++; targets(o, w || 1, !w, par.get(o) || null, aim); for (const h of aim) { const e = h.e; if (!stands(e) || seen.has(e)) continue; const vx = gX(e.x - o.x, e.y - o.y), vy = gY(e.y - o.y), dot = (vx * Math.cos(e.a) + vy * Math.sin(e.a)) / Math.max(1, hyp(vx, vy)); seen.add(e); par.set(e, o); way.set(e, Math.abs(dot) < .4 ? 0 : dot > 0 ? 1 : -1); stack.push(e); } } return n; }
      const goodWay = d => { const p = reach(d, 1), q = reach(d, -1); return p === q ? (Math.cos(d.a) >= 0 ? 1 : -1) : p > q ? 1 : -1; };
      function newRun() { const r = { list: [], gads: new Set(), hold: 0, q: 0, no: ++runNo, met: 0, back: false, n: 0, u: 0, last: T, head: null, ring: null }; runs.push(r); return r; }
      function startFall(d, sg, om, run, from) {
        const again = d.lap === run.no; d.lap = run.no; d.st = 3; d.sg = sg; d.th = Math.max(.03, d.ln); d.ln = d.lt = 0; d.vz = 0; d.om = om; d.run = run; d.on = null; d.lim = 0; d.still = 0; d.src = from; if (!run.head) run.head = d; if (!run.list.includes(d)) run.list.push(d); d.seq = ++run.n; if (!again) run.u++; run.last = T; run.q = 0; targets(d, sg, d.split, from, d.hits);
        const n = d.seq, k = (n - 1) % 34, deg = (k < 17 ? k : 34 - k) - 3 - (d.gap > 42 ? 2 : 0) + (run.ring ? run.ring.lap * 2 : 0); sfx.note(d.gap < 33 ? 'musicbox' : d.gap < 43 ? 'marimba' : 'pluck', d.gap < 33 ? deg - 3 : deg, { vol: d.gap < 33 ? .075 : .12, dur: .3 }); sfx.note('wood', deg - 4, { vol: .05 });
        const ty = d.y - DH * KZ * d.s * .8; look.x = d.x; look.y = d.y;
        if (n > 8 && n % 3 === 0) m.add({ x: d.x, y: ty, vy: -46, vx: api.range(-20, 20), r: 7 + Math.min(6, n * .1), kind: 'spark', color: n > 26 ? '#fff0a8' : '#fff7d8', life: .55 });
        if (n > 22 && n % 4 === 0) m.add({ x: d.x, y: ty, vx: api.range(-70, 70), vy: api.range(-190, -110), g: 260, r: 9, kind: n > 38 ? 'star' : 'petal', color: COL[n % 11], life: 1.1, spin: 4, rot: n });
        falls++; d.fell++; bump(again ? 1 / 60 : 1 / 12, d.x, ty); bestRun = Math.max(bestRun, run.u); if (run.u === 45 && !again) bump(10, d.x, ty);
      }
      /* ---- わっか: 波が一周して自分の始まりにとどいたら、先に倒れた札から起き上がり、波がもう一周・二周まわる。最後は輪の中に花が咲く ---- */
      function around(run, d) {
        const L = []; let q = d, n = 0; while (q && n++ < 130) { L.push(q); if (q === run.head) break; q = q.src; } if (q !== run.head || L.length < 9) return; L.reverse();
        let x = 0, y = 0; for (const e of L) { x += e.x / L.length; y += e.y / L.length; } const R = run.ring || (run.ring = { lap: 0, max: L.length > 34 ? 2 : 3, sg: run.head.sg }); if (R.up || R.go || R.lap >= R.max) return;
        R.L = L; R.x = x; R.y = y; R.lap++; R.t = 0; R.k = 0; R.up = R.lap < R.max; R.go = R.up; R.r = 0; for (const e of L) R.r += gd(e.x, e.y, x, y) / L.length; joy = Math.max(joy, 1.2 + R.lap * .4); hub.glow = Math.max(hub.glow, .4);
        m.add({ x: run.head.x, y: run.head.y - 50, r: 110, kind: 'ring', color: '#fff3b0', life: .6 }); for (let i = 0; i < 6 + R.lap * 3; i++) { const a = i / (6 + R.lap * 3) * TAU; m.add({ x, y, vx: Math.cos(a) * R.r * 2, vy: Math.sin(a) * R.r * 1.5 - 60, g: 140, drag: 1.6, r: 10, kind: i % 2 ? 'heart' : 'star', color: COL[(i * 2 + R.lap * 3) % 11], life: 1, spin: 3 }); }
        [0, 2, 4].forEach((v, i) => sfx.note('bell', v + R.lap * 2, { vol: .1, delay: i * .06 })); bump(R.lap === R.max ? 1 : .5, x, y - 30);
        if (R.lap === R.max) { rings++; run.hold = Math.max(run.hold, T + 1.1); wreath = { x, y, r: clamp(R.r * .82, 46, 150), t: 0, c: rings % 3 }; sfx.fx('sparkle', { delay: .1 }); [0, 2, 3, 5, 7].forEach((v, i) => sfx.note('flute', v + 2, { vol: .07, delay: .1 + i * .07, dur: .4 })); } else run.hold = Math.max(run.hold, T + .8);
      }
      function ringStep(r, dt) {
        const R = r.ring; if (!R || !(R.up || R.go) || r.back) return; R.t += dt; r.hold = Math.max(r.hold, T + .3); const N = R.L.length;
        while (R.up && R.t >= .04 + R.k * .017) { const d = R.L[R.k < 2 ? N - 1 - R.k : R.k - 2]; if (d.st === 3 && d.th < 1 && R.t < 1.5) break; if (d.run === r && (d.st === 3 || d.st === 4)) { d.st = 5; d.th0 = d.th; d.f = 0; const i = r.list.indexOf(d); if (i >= 0) r.list.splice(i, 1); if (R.k % 3 === 0) sfx.note('wood', 4 + R.k % 9, { vol: .05 }); } if (++R.k >= N) R.up = false; }
        if (R.go && R.t > .6) { if (r.head.st === 2) { R.go = false; startFall(r.head, R.sg, 3.8, r, null); } else if (R.t > 2) R.go = R.up = false; }
      }
      function poke(d, sg) {
        if (d.run && d.run.ring && (d.run.ring.up || d.run.ring.go)) { rattle(d); return; } if (d.st === 4 && d.run) { d.run.q = 9; d.sv = 5; sfx.fx('pop', { vol: .7 }); return; }
        if (d.st !== 2) { d.sv = 4; return; }
        taps++; dry = 0; const run = newRun(); startFall(d, sg || goodWay(d), 3.6, run, null); m.add({ x: d.x, y: d.y - 40 * d.s, r: 46, kind: 'ring', color: '#fffbe6', life: .4 }); if (d.pad >= 0) fire(GAD[d.pad], run);
      }
      function meet(a, b) { const D = gd(a.x, a.y, b.x, b.y) / a.s; a.lim = b.lim = Math.asin(clamp(D / 2 / DH, .1, .8)); if (a.run.met < 6) { a.run.met++; const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2 - 74 * a.s; m.add({ x, y, r: 74, kind: 'ring', color: '#fff3b0', life: .6 }); for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; m.add({ x, y, vx: Math.cos(q) * 170, vy: Math.sin(q) * 150 - 40, g: 160, r: 11, kind: i % 2 ? 'heart' : 'star', color: COL[(i * 3) % 11], life: .9, spin: 3 }); } [0, 2, 3, 5].forEach((n, i) => sfx.note('bell', n + 3, { vol: .09, delay: i * .03 })); joy = Math.max(joy, 1.2); bump(1, x, y); } }
      function fallStep(d, dt) {
        d.om += (4 + 30 * Math.sin(d.th)) * dt; const was = d.th; let th = d.th + d.om * dt; if (d.z > 0) d.z = Math.max(0, d.z - 300 * dt);
        for (const h of d.hits) if (!h.hit && (th >= h.ang || (h.lk && d.on && th > .32))) {
          const e = h.e, ring = d.run.ring; if (ring && e === d.run.head && d !== e && stands(e)) { h.hit = true; continue; } // 次の周は、いちど立ってから自分で始める
          if (stands(e)) { h.hit = true; const vx = gX(e.x - d.x, e.y - d.y), vy = gY(e.y - d.y), dot = (vx * Math.cos(e.a) + vy * Math.sin(e.a)) / Math.max(1, hyp(vx, vy)); e.split = Math.abs(dot) < .4; const sg = e.split ? goodWay(e) : dot > 0 ? 1 : -1; startFall(e, sg, clamp(d.om * .72 + 1, 2.3, 5.2), d.run, d); if (!d.on && h.f > 0) d.on = e; }
          else if (e.st === 3 || e.st === 4) { h.hit = true; if (e === d.run.head && e.run === d.run && d.seq - e.seq >= 8) around(d.run, d); if (e.on !== d && !d.on) { const c = Math.cos(e.a - d.a) * e.sg * d.sg; if (c > .3) d.on = e; else if (c < -.35 && !e.on && e.st === 3 && h.f > 0) meet(d, e); } }
          else if (e.st !== 5) h.hit = true; // 起き上がりかけの札は、立つのを待って倒す
        }
        let lim = HALF; if (d.lim) lim = d.lim; else if (d.on && d.on.st !== 3 && d.on.st !== 4) lim = was; else if (d.on) { const e = d.on, D = gd(d.x, d.y, e.x, e.y) / d.s, c = Math.cos(e.a - d.a) * e.sg * d.sg; lim = c > .45 ? Math.min(HALF, e.th + Math.asin(clamp((D * Math.cos(e.th) - DD) / DH, -.95, .95))) : 1.22; }
        if (th >= lim) { if (lim === HALF && d.om > 2.4) { sfx.note('wood', -4, { vol: .09 }); for (const v of [-1, 0, 1]) dust.add({ x: d.x + Math.cos(d.a) * d.sg * 78 * d.s - Math.sin(d.a) * v * 24, y: d.y + Math.sin(d.a) * d.sg * 56 * d.s + Math.cos(d.a) * v * 18, vx: Math.cos(d.a) * d.sg * 70, vy: Math.sin(d.a) * d.sg * 50, r: 17 * d.s, kind: 'puff', color: 'rgba(255,253,244,.8)', life: .42, drag: 3 }); d.om *= -.2; } else d.om = d.on && !d.lim ? Math.min(d.om, Math.max(.5, d.on.om)) : 0; th = lim; }
        d.th = Math.max(d.th * .2, th);
        if (d.pad >= 0 && d.th > .3) fire(GAD[d.pad], d.run);
        if (th >= lim - .001) for (const h of d.hits) if (!h.hit && h.lk && stands(h.e)) h.ang = 0;
        for (const h of d.hits) if (!h.hit && h.lk && h.e.st === 5 && h.e !== d.run.head) { d.still = 0; return; }
        if (Math.abs(d.om) < 1.2 && th >= lim - .001 && (!d.on || d.on.st === 4 || d.lim)) d.st = 4; else if (d.on && d.on.st === 4 && th >= lim - .002) d.st = 4;
        // もたれ合いが輪になると、おたがいの「寝た」を待ちつづけてしまう。動きが止まったら、相手に関係なくその角度で寝たことにする
        d.still = Math.abs(d.th - was) < .002 ? d.still + dt : 0; if (d.st === 3 && (d.still > .28 || T - d.run.last > 2.2)) d.st = 4;
      }

      /* ---- 進み具合: うしろの小さな札が1枚ずつ倒れて星になる ---- */
      function bump(v, x, y) { if (show.on || ready || v <= 0) return; const o = Math.floor(prog + 1e-6); prog = Math.min(10, prog + v); const n = Math.floor(prog + 1e-6); for (let k = o; k < n; k++) comets.push({ x0: x, y0: y, k, t: -(k - o) * .07 }); }
      const HOLD = { bell: .5, rocket: .6, box: .6, books: 1.7, pot: .6, cat: .7 };
      function fire(q, run) {
        if (run && run.gads.has(q.i)) return; if (run) { run.gads.add(q.i); run.hold = Math.max(run.hold, T + HOLD[q.k]); q.run = run; bump(1.5, q.x, q.y - 60); if (run.gads.size === 3) bump(10, q.x, q.y - 90); after(.2, () => { for (const d of ds) if (d.pad === q.i && d.st === 2 && d.run !== run) { startFall(d, goodWay(d), 3, run, null); } }); }
        const busy = (q.k === 'rocket' && q.n && q.t < 3.5) || (q.k === 'cat' && cat.up) || (q.k === 'books' && mb.m > 0); if (!busy) { q.t = 0; q.n++; } else if (q.k === 'cat') cat.t = Math.min(cat.t, .5); q.pulse = 1; q.sq.kick(4); joy = Math.max(joy, 1); const v = run ? 1 : .6, x = q.x, y = q.y;
        switch (q.k) {
          case 'bell': q.sw.kick(10); for (let i = 0; i < 3; i++) sfx.note('bell', [5, 7, 8][q.n % 3] + (i % 2) * 2, { vol: .17 * v * (1 - i * .22), delay: i * .3 }); for (let i = 0; i < 3; i++) after(i * .3, () => m.add({ x, y: y - 74, r: 120, kind: 'ring', color: '#ffe79a', life: .8 })); break;
          case 'rocket': sfx.fx('whoosh', { vol: .9 * v, delay: .3 }); sfx.tone({ f: 180, to: 520, dur: .9, vol: .07 * v, delay: .3, attack: .2 }); for (let i = 0; i < 6; i++) sfx.note('flute', i + 2, { vol: .06 * v, delay: .4 + i * .13, dur: .3 }); break;
          case 'box': [0, 2, 3, 5, 4, 3, 5, 7].forEach((n, i) => sfx.note('musicbox', n + (q.n % 3), { vol: .12 * v, delay: i * .17 })); break;
          case 'books': sfx.fx('tick'); break;
          case 'pot': [0, 2, 4, 5, 7].forEach((n, i) => sfx.note('flute', n, { vol: .08 * v, delay: i * .08, dur: .35 })); sfx.fx('sparkle', { vol: .7 * v, delay: .35 }); keep(); break;
          default: sfx.fx('giggle', { deg: -4, vol: .8 * v, delay: .35 }); sfx.note('marimba', 2, { vol: .1 }); sfx.note('marimba', 5, { vol: .1, delay: .12 });
        }
      }
      // ロケットの通り道
      const RP = [[1134, 486], [1128, 300], [1040, 130], [820, 110], [600, 190], [470, 370], [560, 560], [800, 560], [980, 400], [1090, 210], [1132, 250], [1134, 330], [1134, 486]];
      const spline = (P, u, o) => { const n = P.length - 1, v = clamp(u, 0, .9999) * n, i = Math.floor(v), t = v - i, A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(n, i + 2)]; for (const k of [0, 1]) o[k] = .5 * (2 * B[k] + (C[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * C[k] - D[k]) * t * t + (3 * B[k] - A[k] - 3 * C[k] + D[k]) * t * t * t); return o; };
      const rk = { x: 0, y: 0, a: 0, on: false }, pA = [0, 0], pB = [0, 0];
      const mb = { x: 0, y: 0, z: 0, rot: 0, m: 0, t: 0, step: -1, on: false, back: 0 }, BKS = .8; // ビー玉: m 0=台の上 1=階段 2=机の上 3=もどる
      const stepXY = (i, o) => { const q = GAD[3], k = BKS * q.s; o[0] = q.x + STEP[i][0] * k; o[1] = q.y + STEP[i][1] * k; return o; };
      const MP = [[1112, 734], [1066, 776], [970, 812], [860, 812], [750, 780]];
      const bloom = [0, 1, 2, 3, 4].map(() => ({ v: api.spring(0, 70, 7), c: 0 })), dollA = { v: .5, a: 0 }, cat = { up: 0, t: 0 };
      function gadStep(q, dt) {
        const t0 = q.t; q.t += dt; q.sq.step(dt); q.sw.step(dt); q.pulse = Math.max(0, q.pulse - dt * 1.3); const at = z => t0 < z && q.t >= z;
        switch (q.k) {
          case 'rocket': { const u = (q.t - .45) / 3; rk.on = u > 0 && u < 1; if (q.t < .45 && q.n) { if (Math.floor(q.t * 30) !== Math.floor(t0 * 30)) m.add({ x: q.x + api.range(-30, 30), y: q.y - 6, vx: api.range(-120, 120), vy: api.range(-20, 10), r: api.range(12, 24), kind: 'puff', color: ['#fff3e0', '#e9dcff', '#ffe0ea'][Math.floor(q.t * 30) % 3], life: .6 }); }
            if (rk.on) { const e = u < .12 ? u * u / .12 * .5 + u * .5 : u; spline(RP, e, pA); spline(RP, Math.min(1, e + .012), pB); const up = smooth((u - .78) / .1); let a = Math.atan2(pB[1] - pA[1], pB[0] - pA[0]) + HALF; if (a > Math.PI) a -= TAU; rk.x = pA[0]; rk.y = pA[1]; rk.a = a * (1 - up); if (Math.floor(q.t * 26) !== Math.floor(t0 * 26)) { const bx = rk.x - Math.sin(rk.a) * 14, by = rk.y + Math.cos(rk.a) * 14, i = Math.floor(q.t * 26); m.add({ x: bx, y: by, vx: api.range(-24, 24), vy: api.range(10, 50), r: api.range(10, 17), kind: i % 2 ? 'star' : 'puff', color: i % 2 ? COL[(i * 3) % 11] : '#fff6e4', life: api.range(.7, 1.1), spin: 3 }); } } else { rk.x = q.x; rk.y = q.y - 10; rk.a = q.t < .45 && q.n ? Math.sin(q.t * 90) * .025 : 0; }
            if (at(3.45) && q.n) { q.sq.kick(5); sfx.fx('thud', { vol: .5 }); for (let i = 0; i < 6; i++) m.add({ x: q.x, y: q.y - 4, vx: (i - 2.5) * 60, vy: -10, r: 18, kind: 'puff', color: '#fff3e0', life: .5 }); } break; }
          case 'box': { const b = q.n && q.t < 2.6 ? 5.2 : .5; dollA.v += (b - dollA.v) * dt * 2.4; dollA.a += dollA.v * dt; if (q.n && q.t < 1.7 && Math.floor(q.t * 6) !== Math.floor(t0 * 6)) m.add({ x: q.x + api.range(-50, 50), y: q.y - 90, vx: api.range(-30, 30), vy: -80, r: 13, kind: 'heart', color: COL[[10, 0, 8, 2][Math.floor(q.t * 6) % 4]], life: 1.3, sway: 30 }); break; }
          case 'pot': { bloom.forEach((b, i) => b.v.step(dt)); if (at(0.0001) || (t0 === 0 && q.t > 0)) { if (q.n) { const i = (q.n - 1) % 5, b = bloom[i]; b.c = (q.n - 1 + Math.floor((q.n - 1) / 5) * 2) % 6; if (b.v.to > 0) b.v.v = .2; b.v.to = 1; } } if (at(.4) && q.n) { const i = (q.n - 1) % 5, [fx, fy] = flowerXY(i); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; m.add({ x: fx, y: fy, vx: Math.cos(a) * 120, vy: Math.sin(a) * 110 - 30, g: 90, r: 9, kind: 'petal', color: FLC[bloom[i].c], life: 1.1, spin: 3, rot: a, sway: 20 }); } } break; }
          case 'cat': { if (t0 === 0 && q.n) { cat.up = 1; cat.t = 0; } cat.t += dt; if (cat.up && cat.t > 4.6) { cat.up = 0; cat.t = 0; q.sq.kick(3); } break; }
          case 'books': marble(q, dt); break;
        }
      }
      const FLP = [[-4, -136, .9], [-58, -112, .78], [52, -116, .8], [-32, -86, .68], [30, -82, .68]];
      function flowerXY(i) { const q = GAD[4], b = Math.max(0, bloom[i].v.v), k = .35 + .65 * b, sway = Math.sin(T * 1.3 + i) * 5 + q.sq.v * 40; return [q.x + (FLP[i][0] * k + sway * k) * q.s, q.y + (-66 + (FLP[i][1] + 66) * k) * q.s]; }
      function marble(q, dt) {
        mb.t += dt; mb.on = mb.m > 0; if (q.t < dt * 1.5 && q.n && mb.m === 0) { mb.m = 1; mb.t = 0; mb.step = -1; }
        if (mb.m === 0) { stepXY(0, pA); mb.x = pA[0]; mb.y = pA[1]; mb.z = 0; mb.rot = Math.sin(T * .8) * .12; return; }
        if (mb.m === 1) { // 段を1つずつ
          const u = mb.t / .27, i = Math.floor(u), f = u - i; if (i !== mb.step) { mb.step = i; if (i > 0) { sfx.note('marimba', 9 - i * 2, { vol: .14 }); sfx.fx('tick', { vol: .7 }); m.add({ x: mb.x, y: mb.y + 14, r: 24, kind: 'ring', color: '#ffffff', life: .3 }); } }
          if (i >= 4) { mb.m = 2; mb.t = 0; sfx.fx('thud', { vol: .35 }); return; }
          stepXY(i, pA); if (i < 3) stepXY(i + 1, pB); else { pB[0] = MP[0][0]; pB[1] = MP[0][1]; } mb.x = lerp(pA[0], pB[0], f); mb.y = lerp(pA[1], pB[1], f * f); mb.z = Math.sin(f * Math.PI) * (i ? 24 : 34); mb.rot -= dt * 9;
        } else if (mb.m === 2) { // 机をころがり、さわったドミノを倒す
          const u = easeOut(mb.t / 1.5); spline(MP, u, pA); const v = hyp(pA[0] - mb.x, pA[1] - mb.y); mb.x = pA[0]; mb.y = pA[1]; let over = 0; for (const d of ds) if ((d.st === 4 || d.st === 3) && d.th > .8 && gd(d.x, d.y, mb.x, mb.y) < 50 * d.s) { over = 24 + (d.id % 2) * 5; break; } mb.z += ((mb.t < .2 ? Math.sin(mb.t / .2 * Math.PI) * 14 : over) - mb.z) * Math.min(1, dt * 20); mb.rot -= v / 20;
          if (v > .6) for (const d of ds) if (d.st === 2 && gd(d.x, d.y, mb.x, mb.y) < 46 * d.s) { const run = q.run && runs.includes(q.run) && !q.run.back ? q.run : q.run = newRun(); const sg = -Math.cos(d.a) >= 0 ? 1 : -1; startFall(d, sg, 3.4, run, null); run.hold = Math.max(run.hold, T + .4); }
          if (mb.t > 1.5) { mb.m = 3; mb.z0 = mb.z; mb.t = 0; mb.bx = mb.x; mb.by = mb.y; sfx.fx('drop', { vol: .7 }); }
        } else { const u = smooth(mb.t / .7); stepXY(0, pA); mb.x = lerp(mb.bx, pA[0], u); mb.y = lerp(mb.by, pA[1], u); mb.z = Math.sin(u * Math.PI) * 190 + mb.z0 * (1 - u); mb.rot += dt * 12; if (mb.t >= .7) { mb.m = 0; mb.t = 0; q.sq.kick(3); sfx.note('marimba', 9, { vol: .1 }); } }
      }

      /* ---- ごほうびの流れ ---- */
      function startShow() {
        ready = 0; show.on = true; show.done = false; show.cl = 0; show.t = 0; show.live = 0; show.left = NT; show.rowS = -1; show.joy = 0; show.inkTo = 0; show.ink = 0; show.pic = order[show.n % order.length]; const mode = show.n % 4; paintPicture(show.pic, show.n);
        tState.fill(0); tHop.fill(0); for (let j = 0; j < NR; j++) for (let c = 0; c < NC; c++) { const u = c / (NC - 1), e = Math.abs(u - .5) * 2, k = mode === 0 ? e * .42 : mode === 1 ? u * .75 : mode === 2 ? (1 - e) * .42 : (1 - u) * .75; tStart[j * NC + c] = 1.02 + k + j * (mode % 2 ? .04 : .053); }
        for (const d of ds) if (d.st !== 6) dropOut(d, HUB.x, HUB.y - 20, gd(d.x, d.y, HUB.x, HUB.y) / 2600); runs.length = 0; comets.length = 0; pen = null;
        hub.spin = 14; sfx.fx('sparkle'); for (let i = 0; i < 12; i++) sfx.note('marimba', i - 3, { vol: .06, delay: .2 + i * .05 });
      }
      function finishShow() {
        show.done = true; show.live = 0; show.n++; joy = 4; api.spark(683, 600); sfx.fx('cheer'); hub.glow = 1; [0, 2, 3, 5].forEach(n => sfx.note('pad', n, { vol: .12 }));
        hang(show.n - 1); after(1.1, () => { const k = (show.n - 1) % 8; figT[k] = 0; figHop = 0; sfx.fx('pop', { vol: .6 }); m.add({ x: figX(k), y: 214, r: 44, kind: 'ring', color: '#fff3b0', life: .5 }); }); keep();
        for (let k = 0; k < 34; k++) { const a = ang(Math.floor(api.rand() * NC)), r = api.range(480, 800), x = AX + Math.sin(a) * r, y = AY + Math.cos(a) * r * KY; m.add({ x, y, vx: api.range(-60, 60), vy: api.range(-420, -200), g: 420, r: api.range(9, 15), kind: ['star', 'petal', 'heart', 'spark'][k % 4], color: COL[k % 11], life: api.range(1.2, 2), spin: 4, rot: k, sway: 16 }); }
        GAD.forEach((q, i) => after(.15 + i * .16, () => { if (mb.m === 0 || q.k !== 'books') fire(q, null); })); fuse.forEach((f, i) => { f.up = .9 + (9 - i) * .07; }); prog = 0;
      }
      const figX = k => 466 + k * 37;
      function settle() { if (!show.on) return; show.on = false; show.cl = .001; show.ink = show.inkTo = 1; seedT = .5; used.clear(); }
      function showStep(dt) {
        show.t += dt; show.poke += dt; show.joy = Math.max(0, show.joy - dt);
        if (show.done) { show.live += dt; if (show.live > 6.5 && !press) settle(); if (Math.floor(show.live * 3) !== Math.floor((show.live - dt) * 3)) { const a = ang(Math.floor(api.rand() * NC)), r = api.range(380, 850); m.add({ x: AX + Math.sin(a) * r, y: AY + Math.cos(a) * r * KY, r: 9, vy: -20, kind: 'spark', color: '#fff6c8', life: .8 }); } return; }
        for (let i = 0; i < NT; i++) { if (tHop[i] > 0) tHop[i] = Math.max(0, tHop[i] - dt * 3); if (tState[i] === 2) continue; const u = (show.t - tStart[i]) / .3; if (u >= 1) { tState[i] = 2; show.left--; layTile(Math.floor(i / NC), i % NC); } else if (u > 0 && tState[i] === 0) { tState[i] = 1; const j = Math.floor(i / NC); if (j > show.rowS) { show.rowS = j; sfx.note('marimba', Math.round(j * .72) - 3, { vol: .11, dur: .4 }); sfx.note('musicbox', Math.round(j * .72) - 5, { vol: .05 }); sfx.fx('tick', { vol: .5 }); } } }
        if (show.left <= 0) finishShow();
      }
      function showTouch(x, y) {
        const vx = x - AX, vy = (y - AY) / KY, r = hyp(vx, vy), a = Math.atan2(vx, vy), c0 = clamp(Math.floor((a / HA + 1) / 2 * NC), 0, NC - 1), j0 = clamp(Math.floor(Math.log(Math.max(R0, r) / R0) / Math.log(RQ)), 0, NR - 1); show.poke = 0; show.px = x; show.py = y;
        m.add({ x, y, r: 70, kind: 'ring', color: '#ffffff', life: .5 }); for (let i = 0; i < 6; i++) m.add({ x, y, vx: Math.cos(i * 1.05) * 150, vy: Math.sin(i * 1.05) * 120 - 70, g: 200, r: 10, kind: i % 2 ? 'star' : 'heart', color: COL[(i * 2 + taps) % 11], life: .8, spin: 3 }); sfx.note('marimba', 4 + (c0 % 6), { vol: .13 }); taps++;
        if (show.done) { show.joy = 1.3; return; }
        for (let j = 0; j < NR; j++) for (let c = 0; c < NC; c++) { const i = j * NC + c, D = hyp((c - c0) * 1.2, j - j0); if (tState[i] === 0) { if (D < 4) tHop[i] = 1; if (j >= j0 && show.t > .8) tStart[i] = Math.min(tStart[i], show.t + .04 + Math.abs(c - c0) * .035 + (j - j0) * .05); } }
      }

      /* ---- てんとう虫の人形 ---- */
      const lb = { x: HUB.x, y: HUB.y, z: 86, on: null, prev: null, to: null, u: 0, dir: 1, fly: 0, wait: 2, push: null, x0: 0, y0: 0, z0: 0, wing: 0 };
      const topZ = d => DH * KZ * d.s;
      function bug(dt) {
        lb.wing = Math.max(0, lb.wing - dt * 3);
        const go = (d, fly) => { lb.x0 = lb.x; lb.y0 = lb.y; lb.z0 = lb.z; lb.to = d; lb.u = 0; lb.fly = fly ? 1 : 0; const tx = d ? d.x : HUB.x; if (Math.abs(tx - lb.x) > 2) lb.dir = tx > lb.x ? 1 : -1; };
        if (lb.push) { const d = lb.push; if (!stands(d) || show.on || ready) lb.push = null; else if (lb.on === d && !lb.to) { if (!pen) { lb.push = null; const r = newRun(); lb.wait = 1; d.sv += 3; startFall(d, goodWay(d), 3.6, r, null); if (d.pad >= 0) fire(GAD[d.pad], r); } return; } else if (!lb.to && !lb.fly) go(d, true); }
        if (lb.u >= 0 && (lb.to || lb.fly)) { const d = lb.to; if (d && !stands(d)) { go(null, true); return; } lb.u += dt / (lb.fly ? 1.1 : .5); const u = lb.fly ? smooth(lb.u) : Math.min(1, lb.u), tx = d ? d.x : HUB.x, ty = d ? d.y : HUB.y, tz = d ? topZ(d) : 86; lb.x = lerp(lb.x0, tx, u); lb.y = lerp(lb.y0, ty, u); lb.z = lerp(lb.z0, tz, u) + (lb.fly ? Math.sin(u * Math.PI) * 90 : Math.abs(Math.sin(u * TAU)) * 3); if (lb.fly) lb.wing = 1; if (lb.u >= 1) { lb.prev = lb.on; lb.on = d; lb.to = null; lb.fly = 0; lb.wait = d ? .12 : 2.5; } return; }
        if (lb.on && !stands(lb.on)) { go(null, true); return; }
        lb.wait -= dt; if (lb.wait > 0) return;
        if (lb.on) { let n = null; for (const e of lb.on.lk) if (e.st === 2 && e !== lb.prev) n = e; if (!n) { lb.prev = null; for (const e of lb.on.lk) if (e.st === 2) n = e; lb.wait = 1.4; } if (n) go(n, false); else lb.wait = 1; }
        else { let n = null; for (const d of ds) if (d.st === 2 && d.lk.length) { n = d; break; } if (n && !show.on) go(n, true); else lb.wait = 1.5; }
      }
      // はじめから少しだけ並んでいる（ひと目でドミノの部屋と分かり、すぐつつける。てんとう虫が上を歩く）。絵のあとは、わっか・波・山・うずまきと形が変わる
      const SEED = [[7, u => [585 + u * 196, 604 - (u * 2 - 1) ** 2 * 28]], [16, u => [683 + Math.sin(u * TAU * .9375) * 124, 700 - Math.cos(u * TAU * .9375) * 88]], [13, u => [470 + u * 430, 690 - Math.sin(u * TAU) * 62]], [13, u => [480 + u * 406, 770 - Math.abs(Math.sin(u * TAU)) * 120]], [21, u => { const a = u * 9.4, r = 176 - u * 122; return [683 + Math.cos(a) * r, 700 + Math.sin(a) * r * KY]; }]];
      let seedT = 0;
      function sprout(k, now) {
        const [N, f] = SEED[k]; for (const [ox, oy] of now ? [[0, 0]] : [[0, 0], [0, 110], [-130, 60], [130, 60], [0, -70]]) {
          const P = []; for (let i = 0; i < N; i++) { const [x, y] = f(i / (N - 1)); P.push([x + ox, y + oy]); } if (P.some(([x, y]) => ds.some(d => gd(d.x, d.y, x, y) < 56) || clampXY(x, y)[1] !== y)) continue;
          let l = null; P.forEach(([x, y], i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], d = add(x, y, Math.atan2(gY(b[1] - a[1]), gX(b[0] - a[0], b[1] - a[1])), 32); d.c = [0, 1, 2, 4, 6, 8, 10][Math.floor(i * (N > 13 ? 7 / N : 1)) % 7]; d.no = i; if (now) { d.st = 2; d.wait = 0; } link(l, d); l = d; }); if (k === 1) link(l, ds[ds.length - N]); if (now) landT = 0; return l;
        } return null;
      }
      { const l = sprout(0, true); lb.on = l; lb.x = l.x; lb.y = l.y; lb.z = topZ(l); lb.wait = 1.2; }

      /* ---- 思い出: 部屋を出ても残るもの（絵の回数と順番・鉢の花・わっかの花） ---- */
      const mem = api.memo || {}, keep = () => { mem.v = 1; mem.n = show.n; mem.ord = order.slice(); mem.fl = Math.min(10, GAD[4].n); mem.pat = pat.filter(p => !p.out).map(p => [Math.round(p.x), Math.round(p.y), p.c]); };
      { const num = (v, a, b) => Number.isInteger(v) && v >= a && v <= b; if (num(mem.n, 1, 9999) && Array.isArray(mem.ord) && mem.ord.length === order.length && order.every(i => mem.ord.includes(i))) {
          order.splice(0, order.length, ...mem.ord); show.n = mem.n; for (let k = Math.max(0, mem.n - 4); k < mem.n; k++) { paintPicture(order[k % 8], k); hang(k); } show.pic = order[(mem.n - 1) % 8]; show.ink = show.inkTo = .42; for (let k = 0; k < 8; k++) figT[k] = k < mem.n ? 9 : -9;
        }
        if (num(mem.fl, 1, 10)) { GAD[4].n = mem.fl; for (let i = 0; i < Math.min(5, mem.fl); i++) { bloom[i].v.v = bloom[i].v.to = 1; const n = mem.fl > i + 5 ? i + 5 : i; bloom[i].c = (n + Math.floor(n / 5) * 2) % 6; } }
        if (Array.isArray(mem.pat)) for (const p of mem.pat.slice(0, 8)) if (Array.isArray(p) && num(p[0], 200, 1160) && num(p[1], 440, 980) && num(p[2], 0, 2)) pat.push({ x: p[0], y: p[1], c: p[2], a: 1, out: false }); }

      /* ================= 毎コマ ================= */
      function update(dt) {
        T += dt; joy = Math.max(0, joy - dt); m.update(dt); dust.update(dt); curt.step(dt); poroHop.step(dt); hub.spin = Math.max(0, hub.spin - dt * 9); hub.glow = Math.max(0, hub.glow - dt * .5); hop += hub.spin * dt;
        for (let i = later.length - 1; i >= 0; i--) { const l = later[i]; l.t -= dt; if (l.t <= 0) { later.splice(i, 1); l.fn(); } }
        if (seedT > 0) { seedT -= dt; if (seedT <= 0) { if (press || runs.length) seedT = .3; else if (ds.length < 40) sprout(show.n % SEED.length); } }
        figHop += dt; for (let k = 0; k < 8; k++) if (figT[k] >= 0) figT[k] += dt;
        if (wreath) { wreath.t += dt; if (wreath.t > 2.6) { const w = wreath; wreath = null; for (const p of pat) if (hyp(p.x - w.x, p.y - w.y) < 70) p.out = true; pat.push({ x: w.x, y: w.y, c: w.c, a: 1, out: false }); let n = 0; for (let i = pat.length - 1; i >= 0; i--) if (!pat[i].out && ++n > 8) pat[i].out = true; keep(); } }
        for (let i = pat.length - 1; i >= 0; i--) if (pat[i].out) { pat[i].a -= dt * 2; if (pat[i].a <= 0) pat.splice(i, 1); }
        show.ink += ((ready ? 0 : show.inkTo) - show.ink) * Math.min(1, dt * (ready ? 7 : 2.6)); show.dim += ((show.on ? 1 : 0) - show.dim) * Math.min(1, dt * 6);
        if (show.cl > 0) { show.cl += dt; show.live += dt; show.poke += dt; show.joy = Math.max(0, show.joy - dt); if (show.cl >= CLOSE) { show.cl = 0; show.inkTo = .42; } } // 扇がまん中へとじて、敷物の絵が残る
        if (press && press.d) { press.t += dt; if (!press.moved && press.t > ((press.far || 0) < 7 ? .5 : 1.6)) { const d = press.d; press.moved = press.held = true; press.d = null; poke(d); } }
        if (press && !press.d) press.t += dt;
        for (let i = ds.length - 1; i >= 0; i--) {
          const d = ds[i]; if (d.a_ !== undefined && d.st < 3) { let q = (d.a_ - d.a + HALF) % Math.PI; if (q < 0) q += Math.PI; q -= HALF; d.a += q * Math.min(1, dt * 16); }
          d.sv += (-d.sq * 460 - d.sv * 17) * dt; d.sq += d.sv * dt;
          switch (d.st) {
            case 0: d.wait -= dt; if (d.wait <= 0) { d.st = 1; d.up = 0; d.z = 56 * d.s; } break;
            case 1: { d.up += dt / .12; d.z = (1 - d.up * d.up) * 56 * d.s; if (d.up >= 1) { d.z = 0; d.st = 2; d.sv = 7; const k = d.no % 14; sfx.note('wood', (k < 8 ? k : 14 - k) - 1, { vol: .11 }); sfx.note('marimba', (k < 8 ? k : 14 - k) + 1, { vol: .035, dur: .2 }); if (d.no % 2 === 0) for (const v of [-1, 1]) dust.add({ x: d.x + v * 12, y: d.y + 4, vx: v * 70, r: 15 * d.s, kind: 'puff', color: 'rgba(255,253,244,.75)', life: .34, drag: 3 }); if (d.pad >= 0 && GAD[d.pad].pulse < .3) { const q = GAD[d.pad]; q.pulse = 1; q.sq.kick(1.4); sfx.note('bell', 5 + q.i, { vol: .06 }); } } break; }
            case 2: d.ln += (d.lt - d.ln) * Math.min(1, dt * 20); if (d.vz || d.z > 0) { d.z += d.vz * dt; d.vz -= 1500 * dt; if (d.z <= 0) { d.z = d.vz = 0; d.sv += 4; } } break;
            case 3: fallStep(d, dt); break;
            case 5: { if (d.z > 0) d.z = Math.max(0, d.z - 300 * dt); d.f += dt / .36; const u = clamp(d.f, 0, 1); d.th = d.th0 * (1 - easeBack(u)); if (d.f >= 1) { d.st = 2; d.th = 0; d.sv = 3.4; d.run = null; d.on = null; } break; }
            case 6: d.f += dt / .5; if (d.f >= 1) { ds.splice(i, 1); if (m.n < 120 && d.id % 2) m.add({ x: d.tx, y: d.ty, vx: api.range(-120, 120), vy: api.range(-160, 20), r: 9, kind: 'star', color: COL[d.c], life: .6, spin: 4 }); boxK = 1; } break;
          }
        }
        boxK = Math.max(0, boxK - dt * 3);
        for (let i = runs.length - 1; i >= 0; i--) {
          const r = runs[i]; if (r.back) { let up = false; for (const d of r.list) if (d.st === 5 && d.run === r) { up = true; break; } if (!up) runs.splice(i, 1); continue; }
          ringStep(r, dt); let f = false; for (const d of r.list) if (d.st === 3 && d.run === r) { f = true; break; } if (r.q < 5) r.q = f || T < r.hold ? 0 : r.q + dt;
          if (!r.list.length && !(r.ring && (r.ring.up || r.ring.go))) { runs.splice(i, 1); continue; }
          if (!r.done && !f && r.q > .1 && r.list.length) { r.done = true; const n = r.u; if (n > 2) bump(.5, r.list[r.list.length - 1].x, r.list[r.list.length - 1].y - 50); if (n >= 8) { joy = Math.max(joy, .7 + Math.min(1.6, n * .04)); const e = r.list[r.list.length - 1], c = n > 40 ? 5 : n > 22 ? 4 : 3; for (let k = 0; k < c; k++) sfx.note('bell', [0, 2, 3, 5, 7][k] + 2, { vol: .07, delay: k * .05 }); for (let k = 0; k < Math.min(16, n >> 1); k++) { const a = k * 2.4; m.add({ x: e.x, y: e.y - 20, vx: Math.cos(a) * (90 + k * 9), vy: -150 - (k % 5) * 40, g: 380, r: 8 + k % 4, kind: k % 3 ? 'star' : 'heart', color: COL[(k * 3) % 11], life: 1, spin: 4 }); } if (n > 22) sfx.fx('sparkle', { vol: .6, delay: .2 }); } }
          if (r.q > .6 && !f && r.list.length) { r.back = true; let n = 0; const st = Math.min(.034, 1 / r.list.length); for (let k = r.list.length - 1; k >= 0; k--) { const d = r.list[k]; if (d.st !== 4 || d.run !== r) continue; d.st = 5; d.th0 = d.th; d.f = -n * st / .36; if (n % 2 === 0) sfx.note('wood', 7 - Math.floor(n / 2) % 12, { vol: .055, delay: n * st + .12 }); n++; } }
        }
        for (let i = comets.length - 1; i >= 0; i--) { const c = comets[i]; c.t += dt / .55; if (c.t > 0 && Math.floor(c.t * 14) !== Math.floor((c.t - dt / .55) * 14)) { cometXY(c); m.add({ x: pA[0], y: pA[1], r: 6, kind: 'star', color: '#ffe27a', life: .45, spin: 3, vy: 20 }); } if (c.t >= 1) { comets.splice(i, 1); const f = fuse[c.k]; f.up = 0; f.down = true; f.om = 5; sfx.note('bell', c.k % 10 + 1, { vol: .07 }); if (prog > 9.99 && !show.on && !ready && fuse.every(z => z.down && !(z.up > 0))) { ready = .01; // 戻る途中の札は数えない
          hub.spin = 16; hub.glow = 1; sfx.note('bell', 10, { vol: .13 }); joy = 2; } } }
        if (!show.on && !ready && !comets.length && prog >= 1) { const n = Math.floor(prog + 1e-6); for (let k = 0; k < n; k++) if (!fuse[k].down) comets.push({ x0: HUB.x, y0: HUB.y - 60, k, t: -k * .05 }); } // 進んだ分と倒れた札の数は、いつもそろえる
        for (const f of fuse) { if (f.up > 0) { f.up -= dt; if (f.up <= 0) { f.down = false; f.om = 0; } } if (f.down) { f.om += (3 + 26 * Math.sin(f.th)) * dt; f.th += f.om * dt; if (f.th > 1.5) { f.th = 1.5; if (f.om > 1) { sfx.note('wood', 1, { vol: .08 }); f.fl = 1; } f.om *= -.25; } } else f.th += (0 - f.th) * Math.min(1, dt * 9); f.fl = Math.max(0, f.fl - dt * 1.6); f.sv += (-f.sq * 420 - f.sv * 13) * dt; f.sq += f.sv * dt; }
        if (ready > 0) { ready += dt; let busy = false; for (const r of runs) if (!r.back) { for (const d of r.list) if (d.st === 3) { busy = true; break; } if (T < r.hold && (mb.m === 1 || r.ring)) busy = true; } if (ready > .75 && (!busy || ready > 4.5) && !pen && (!press || ready > 6)) startShow(); }
        for (const q of GAD) gadStep(q, dt); bug(dt); if (show.on) showStep(dt);
        if (Math.floor(T * 1.6) !== Math.floor((T - dt) * 1.6)) m.add({ x: api.range(430, 880), y: api.range(340, 700), vx: api.range(4, 16), vy: api.range(-10, 6), r: api.range(1.6, 3.4), color: 'rgba(255,252,226,.75)', life: 4, sway: 8, drag: 0, fade: .5 });
      }
      const MC = [...COL, '#ff7fae', '#ffb33f', '#8f78f2', '#ff6a6a', '#4fb4f0', '#f38de0', '#ffe27a', '#ffffff'], MI = new Map(MC.map((c, i) => [c, i]));
      const moteS = api.layer(48 * MC.length, 144, g => MC.forEach((c, i) => {
        g.save(); g.translate(i * 48 + 24, 24); g.fillStyle = c; api.starPath(g, 0, 0, 20, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; api.starPath(g, -2, -2.8, 10, 0); g.fill();
        g.translate(0, 48); g.fillStyle = c; api.heartPath(g, 0, 0, 16); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-7, -6, 4, 2.6, -.6, 0, TAU); g.fill();
        g.translate(0, 48); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 20, 12, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-4, -2.4, 10, 4, 0, 0, TAU); g.fill(); g.restore();
      }), 1.5), glint = api.layer(48, 48, g => { g.translate(24, 24); g.fillStyle = '#fffdf0'; api.starPath(g, 0, 0, 22, 0, 4, .28); g.fill(); }, 1.5);
      const mz = moteS.width / (48 * MC.length);
      function drawMotes(g, list) {
        const ga = g.globalAlpha; for (const p of list) {
          const u = p.t / p.life, al = Math.min(1, (1 - u) / p.fade) * Math.min(1, p.t * 14 + .25); if (al <= .01) continue; g.globalAlpha = ga * al; const row = p.kind === 'star' ? 0 : p.kind === 'heart' ? 1 : p.kind === 'petal' ? 2 : -1;
          if (row >= 0) { const r = row === 1 ? Math.sin(p.rot) * .3 : p.rot, k = p.r / 20, c = Math.cos(r) * k, q = Math.sin(r) * k, f = row === 2 ? .55 + .45 * Math.abs(Math.cos(p.t * 4 + p.rot)) : 1, z = mz; tf(g, c, q, -q * f, c * f, p.x, p.y); g.drawImage(moteS, (MI.get(p.color) || 0) * 48 * z, row * 48 * z, 48 * z, 48 * z, -24, -24, 48, 48); base(g); }
          else if (p.kind === 'spark') { glow(g, p.x, p.y, p.r * 1.9, p.color, .8); const r = p.r * (1 - u * .4) / 22 * 24; put(g, glint, p.x - r, p.y - r, r * 2, r * 2); }
          else if (p.kind === 'ring') { g.strokeStyle = p.color; g.lineWidth = Math.max(1, p.r * .16 * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.3 + .7 * easeOut(u)), 0, TAU); g.stroke(); }
          else { g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.kind === 'puff' ? p.r * (.5 + .6 * easeOut(u)) : p.r * (1 - u * .35), 0, TAU); g.fill(); }
        } g.globalAlpha = ga;
      }
      const cometXY = c => { const u = clamp(c.t, 0, 1), e = u * u * (3 - 2 * u), f = fuse[c.k]; pA[0] = lerp(c.x0, f.x, e); pA[1] = lerp(c.y0, 352, e) - Math.sin(u * Math.PI) * 90; return pA; };

      /* ================= 描く ================= */
      const put = (g, img, x, y, w, h) => g.drawImage(img, x, y, w, h);
      const backSeen = e => .24 * Math.cos(e.a) * e.sg * Math.cos(e.th) - Math.sin(e.a) * e.sg * Math.cos(e.th) + .854 * Math.sin(e.th) > 0;
      const flat = [], upr = [], bySeq = (a, b) => b.seq - a.seq, byKey = (a, b) => a.key - b.key;
      function drawDomino(g, d) {
        const k = clamp(d.sq, -.3, .3);
        if (d.st === 6) { const u = Math.max(0, d.f), e = u * u, z = Math.sin(Math.min(1, u) * Math.PI) * 130; if (u >= 1) return; const sc = d.s * (1 - e * .7); domino(g, lerp(d.fx, d.tx, e), lerp(d.fy, d.ty, e), sc, d.a + u * 5, d.f < 0 ? d.th : d.th * (1 - u), d.sg, z, d.c, 1, 1); return; }
        const th = d.st === 2 ? d.ln : d.th; domino(g, d.x, d.y, d.s, d.a, th, d.sg, d.z, d.c, 1 + k * .55, 1 - k);
      }
      function drawShadow(g, d) { if (d.st < 1 || d.st > 5) return; const s = d.s, st = Math.sin(Math.max(0, d.th)), dY = Math.sin(d.a) * d.sg, dx = Math.cos(d.a) * d.sg + dY * SK, dy = dY * KY, z = d.z / 60; shadow(g, d.x + (dx * 46 * st + 9 + z * 12) * s, d.y + (dy * 46 * st + 2 + z * 6) * s, (31 + Math.abs(dx) * 34 * st) * s, (18 + Math.abs(dy) * 34 * st) * s, .36 * (1 - z * .5)); }
      function drawGad(g, q) {
        const { x, y, s } = q, k = q.sq.v * .5, sx = s * (1 + k), sy = s * (1 - k);
        g.save(); g.translate(x, y);
        switch (q.k) {
          case 'bell': shadow(g, 10, 0, 92 * s, 22 * s, .4); g.scale(sx, sy); put(g, bellPost, -90, -184, 180, 200); g.translate(0, -136); g.rotate(q.sw.v * .5 + Math.sin(T * 1.1) * .03); put(g, bellS, -48, -12, 96, 104); break;
          case 'rocket': shadow(g, 8, 2, 76 * s, 24 * s, .4); g.save(); g.scale(sx, sy); put(g, rocketPad, -75, -42, 150, 60); g.restore(); if (!rk.on) { g.translate(rk.x - x, rk.y - y); g.rotate(rk.a); g.scale(sx * .92, sy * .92); put(g, rocketS, -65, -186, 130, 200); } break;
          case 'box': { shadow(g, 8, 4, 100 * s, 30 * s, .42); g.scale(sx, sy); put(g, musicS, -95, -112, 190, 130); g.fillStyle = '#b79cf4'; g.fillRect(-3.5, -142, 7, 92); const one = i => { const a = dollA.a + i / 3 * TAU, z = Math.sin(a); g.save(); g.translate(Math.cos(a) * 45, -50 + z * 12 - Math.abs(Math.sin(T * dollA.v * 1.6 + i)) * 3 * dollA.v); const f = .86 + z * .08; g.scale(f, f); put(g, dollS[i], -40, -104, 80, 110); g.restore(); }; for (const back of [true, false]) { for (let i = 0; i < 3; i++) if ((Math.sin(dollA.a + i / 3 * TAU) < 0) === back) one(i); if (back) { g.fillStyle = '#ff8fb8'; api.heartPath(g, 0, -148, 13); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-6, -153, 3.4, 2.2, -.6, 0, TAU); g.fill(); } } break; }
          case 'books': { const b = BKS * s, j = q.n ? Math.exp(-q.t * 5) * Math.cos(q.t * 22) * .09 : 0; shadow(g, 0, 0, 150 * b, 26 * b, .42); g.scale(b * (1 + k), b * (1 - k));
            g.save(); g.translate(-18, -128); g.fillStyle = '#b87a45'; for (const px of [-92, 88]) { rr(g, px, px * -.44 - 4, 10, 60, 4); g.fill(); } g.rotate(-.43 + j); block(g, -140, -8, 270, 14, 7, '#e3ad6c'); ball(g, -142, 0, 14, '#5fb8f6'); g.restore();
            put(g, booksS, -150, -190, 290, 210); break; }
          case 'pot': { shadow(g, 6, 0, 66 * s, 20 * s, .42); g.scale(sx, sy); g.lineCap = 'round'; g.lineWidth = 6; for (let i = 0; i < 5; i++) { const b = Math.max(0, bloom[i].v.v), f = .35 + .65 * b, w = Math.sin(T * 1.3 + i) * 5 + q.sq.v * 40, fx = FLP[i][0] * f + w * f, fy = -66 + (FLP[i][1] + 66) * f; g.strokeStyle = i % 2 ? '#5cb866' : '#6cc872'; g.beginPath(); g.moveTo(FLP[i][0] * .3, -70); g.quadraticCurveTo(FLP[i][0] * .3, fy * .8, fx, fy); g.stroke(); }
            api.leaf(g, 0, -72, 40, -.5 + Math.sin(T) * .06, '#6cc872'); api.leaf(g, 0, -72, 40, -2.6 - Math.sin(T) * .06, '#5cb866'); for (let i = 4; i >= 0; i--) { const b = Math.max(0, bloom[i].v.v), f = .35 + .65 * b, w = Math.sin(T * 1.3 + i) * 5 + q.sq.v * 40, fx = FLP[i][0] * f + w * f, fy = -66 + (FLP[i][1] + 66) * f; if (b < .1) { g.fillStyle = tone(FLC[(i * 2 + 1) % 6], .1); g.beginPath(); g.ellipse(fx, fy - 5, 9, 13, w * .02, 0, TAU); g.fill(); g.fillStyle = '#6cc872'; g.beginPath(); g.arc(fx, fy + 3, 8.4, 0, Math.PI); g.fill(); } else { const r = 74 * b * FLP[i][2]; g.save(); g.translate(fx, fy); g.rotate(Math.sin(T * .9 + i * 2) * .14); put(g, flowS[bloom[i].c], -r / 2, -r / 2, r, r); g.restore(); } }
            put(g, potS, -70, -96, 140, 110); break; }
          default: { shadow(g, 8, 2, 126 * s, 38 * s, .42); g.scale(sx, sy); put(g, cushS, -130, -86, 260, 120); const u = cat.up ? cat.t : 9; if (!cat.up) { const br = Math.sin(T * 1.9) * .022, w = cat.t < .4 && q.n ? 1 + (1 - easeBack(cat.t / .4)) * .25 : 1; g.translate(0, -14); g.scale((1 - br * .5) * w, (1 + br) / w); put(g, catS, -100, -112, 200, 130); } else { const e = u < .16 ? 1 - u / .16 * .45 : .55 + .45 * easeBack((u - .16) / .3); g.translate(0, -16); if (u < .16) { g.scale(1 + (1 - e) * .5, e); put(g, catS, -100, -112, 200, 130); } else { const st = u > .5 && u < 1.6 ? Math.sin((u - .5) / 1.1 * Math.PI) : 0; g.scale((1 - st * .1) / Math.sqrt(e), e * (1 + st * .16)); api.friend(g, 'cat', { s: 1.22, t: T, joy: u < 3.2 ? 1 : 0, arm: st > 0 ? 1 : undefined, sleep: u > 3.9, lookX: (look.x - x) / 400, lookY: (look.y - y) / 400 }); } } }
        }
        g.restore();
      }
      function drawTiles(g) {
        const k0 = stand.width / (SW * NC), t = show.t; let moved = false;
        for (let j = 0; j < NR; j++) { const r = rad(j), k = r / RR; for (let c = 0; c < NC; c++) {
          const i = j * NC + c, st = tState[i]; if (st === 2) continue;
          if (st === 0) { const u = (t - .1 - j * .015 - Math.abs(c - NC / 2 + .5) * .007) / .3; if (u <= 0) continue; if (moved) { base(g); moved = false; } const a = ang(c), e = u >= 1 ? 1 : easeBack(u), x = AX + Math.sin(a) * r, y = AY + Math.cos(a) * r * KY - Math.sin(tHop[i] * Math.PI) * 26; g.drawImage(stand, c * SW * k0, 0, SW * k0, SH * k0, x - SW * k / 2, y - (SH - 14) * k * e, SW * k, SH * k * e); }
          else { const u = clamp((t - tStart[i]) / .3, 0, 1), q = cell(j, c, endT(j) * (u * u * .8 + u * .2)), bx = q.ox - q.tx, by = q.oy - q.ty;
            if (cross(q.wx, q.wy, q.hx, q.hy) > 0) { g.fillStyle = RIB[c]; slab(g, q.ox, q.oy, q.wx, q.wy, q.hx, q.hy); } else { g.fillStyle = tCol[i]; slab(g, bx, by, q.wx, q.wy, q.hx, q.hy); }
            g.fillStyle = tTip[i]; slab(g, bx + q.hx, by + q.hy, q.wx, q.wy, q.tx, q.ty); moved = true; }
        } }
        if (moved) base(g);
      }
      function drawBug(g) { const { x, wing } = lb, y = lb.y - lb.z, f = lb.dir; g.save(); g.translate(x, y); g.scale(f * 1.15, 1.15); g.fillStyle = '#4b3550'; g.beginPath(); g.arc(12, -7, 6.4, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(14, -9, 2.4, 0, TAU); g.fill(); g.fillStyle = '#2b1f30'; g.beginPath(); g.arc(14.8, -9, 1.2, 0, TAU); g.fill();
        if (wing > .05) { g.fillStyle = 'rgba(255,255,255,.75)'; const w = Math.sin(T * 60) * .3; g.save(); g.translate(-2, -12); g.rotate(-.9 + w); g.beginPath(); g.ellipse(-9, 0, 14, 6, 0, 0, TAU); g.fill(); g.restore(); }
        g.fillStyle = '#f4566c'; g.beginPath(); g.arc(0, -3, 13, Math.PI, 0); g.quadraticCurveTo(0, 5, -13, -3); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-4, -12, 4, 2, -.4, 0, TAU); g.fill(); g.fillStyle = '#4b3550'; for (const [a, b, r] of [[-7, -5, 2.5], [0, -10, 2.4], [5, -4, 2.4]]) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); }
        g.strokeStyle = '#ffcf4a'; g.lineWidth = 3; g.beginPath(); g.moveTo(-12, -8); g.lineTo(-18, -11); g.stroke(); const kx = Math.cos(T * 5) * 4.5; g.beginPath(); g.ellipse(-20, -12, 2, Math.abs(kx) + 1, .4, 0, TAU); g.stroke(); g.restore(); }

      function draw(g) {
        M = g.getTransform(); put(g, bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        // まどの外の雲と小鳥
        g.save(); g.beginPath(); g.rect(421, -40, 162, 121); g.rect(603, -40, 162, 121); g.rect(421, 102, 162, 117); g.rect(603, 102, 162, 117); g.clip(); const cw = u => ((u % 1) + 1) % 1; g.globalAlpha = .95; put(g, cloudS, 380 + cw(T * .011 + .3) * 520 - 90, 2, 130, 72); put(g, cloudS, 380 + cw(T * .017 + .75) * 520 - 90, 66, 96, 54); g.globalAlpha = 1;
        const bu = cw(T / 9 + .35) * 1.7, bx = 800 - bu * 420, by = 66 + Math.sin(T * 1.7) * 16, fl = Math.sin(T * 11) * .8; if (bu < 1) { g.fillStyle = '#6f8df0'; g.beginPath(); g.ellipse(bx, by, 13, 8, .1, 0, TAU); g.fill(); g.beginPath(); g.arc(bx - 11, by - 5, 6.4, 0, TAU); g.fill(); g.fillStyle = '#ffb547'; g.beginPath(); g.moveTo(bx - 17, by - 6); g.lineTo(bx - 24, by - 3); g.lineTo(bx - 16, by - 2); g.fill(); g.fillStyle = '#93adff'; g.save(); g.translate(bx + 1, by - 3); g.rotate(fl); g.beginPath(); g.ellipse(2, -9, 6, 12, .3, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#33304a'; g.beginPath(); g.arc(bx - 12, by - 6, 1.5, 0, TAU); g.fill(); } g.restore();
        for (let k = 0; k < 8; k++) if (figT[k] >= 0) { const e = easeBack(figT[k] / .5), h = Math.abs(Math.sin(clamp((figHop - k * .07) / .5, 0, 1) * Math.PI)) * 13, w = 1 + Math.sin(T * 1.7 + k * 1.3) * .02; put(g, figS[order[k]], figX(k) - 26 * e, 233 - 50 * e * w - h, 52 * e, 52 * e * w); if (show.n > 8 + k) g.drawImage(moteS, 2 * 48 * mz, 0, 48 * mz, 48 * mz, figX(k) - 10, 174 - h, 20, 20); }
        for (const d of [-1, 1]) { g.save(); g.translate(593 + d * 214, -58); g.transform(d, 0, d * (curt.v * .12 + Math.sin(T * .8 + d) * .012), 1, 0, 0); put(g, curtain, -58, 0, 110, 330); g.restore(); } g.fillStyle = '#d59a5e'; rr(g, 350, -56, 486, 12, 6); g.fill();
        FR.forEach((f, i) => { const n = show.n; if (n <= i) return; g.save(); g.translate(f.x, f.y); g.rotate(f.r); const k = mini.width / (FRW * 4); g.drawImage(mini, i * FRW * k, 0, FRW * k, FRH * k, -FRW / 2, -FRH / 2, FRW, FRH); g.restore(); });
        // 机にしみこんだ前の絵
        if (!show.on && show.ink > .02 && show.pic >= 0) { g.globalAlpha = show.ink; put(g, print, FD.x, FD.y, FD.w, FD.h); g.globalAlpha = 1; }
        const petal = (x, y, r, c, a, al) => { g.globalAlpha = al; const q = Math.cos(a) * r / 120, w = Math.sin(a) * r / 120; tf(g, q, w * .8, -w, q * .8, x, y); g.drawImage(wreS[c], -120, -120, 240, 240); base(g); g.globalAlpha = 1; };
        for (const p of pat) petal(p.x, p.y, 34, p.c, .15, p.a * (.92 - .42 * show.dim)); if (wreath) { const w = wreath, k = w.t < .5 ? easeBack(w.t / .5) : 1 - smooth((w.t - 1.9) / .7) * (1 - 34 / w.r); glow(g, w.x, w.y, w.r * 1.7, '#fff2b0', .6 * (1 - smooth((w.t - 1.6) / 1)), false); petal(w.x, w.y, w.r * k, w.c, .15 + 2.4 * (1 - smooth(w.t / .8)), w.t < 1.9 ? 1 : 1 - .08 * smooth((w.t - 1.9) / .7)); }
        for (const q of GAD) if (q.pulse > .02) { const e = 1 - q.pulse; glow(g, q.px, q.py, (90 + e * 50) * q.s, '#fff2b0', q.pulse * .8, false); g.strokeStyle = `rgba(255,255,255,${q.pulse * .9})`; g.lineWidth = 5; g.beginPath(); g.ellipse(q.px, q.py, PADR * q.s * (.9 + e * .4), PADR * q.s * KY * (.9 + e * .4), 0, 0, TAU); g.stroke(); }
        // うしろの列: 札・星の柱・箱・ぽろ
        const bk = boxK * .1; put(g, boxS, BOX.x - 75 - 75 * bk, BOX.y - 118 + 118 * bk, 150 * (1 + bk), 130 * (1 - bk));
        for (const f of fuse) shadow(g, f.x + 6, 388 + 14 * Math.sin(f.th), 20, 9 + 12 * Math.sin(f.th), .34);
        for (const f of fuse) { domino(g, f.x, 386, .54, HALF, Math.max(0, f.th), 1, 0, f.th > .79 ? GOLD : fuse.indexOf(f), 1 + f.sq * .4, 1 - f.sq); if (f.down && f.th > 1.2) glow(g, f.x + 6, 404, 30 + f.fl * 40, '#ffe9a0', .22 + .14 * Math.sin(T * 3 + f.x) + f.fl * .5); }
        shadow(g, HUB.x + 6, HUB.y, 34, 11, .4); block(g, HUB.x - 22, HUB.y - 10, 44, 13, 6, '#a98be6'); block(g, HUB.x - 5, HUB.y - 46, 10, 40, 4, '#dba163'); const hg = hub.glow * .7 + (ready ? .6 : 0); if (hg > .02) glow(g, HUB.x, HUB.y - 68, 130, '#ffe58a', hg); g.save(); g.translate(HUB.x, HUB.y - 68); g.rotate(Math.sin(T * 1.2) * .08); g.scale(hub.spin > .05 ? Math.cos(hop * 1.6) : 1, 1); put(g, starS, -39, -39, 78, 78); g.restore();
        const jy = clamp(joy, 0, 1); shadow(g, PORO.x + 5, PORO.y - 2, 42, 11, .4); api.buddy(g, { x: PORO.x, y: PORO.y - Math.max(0, poroHop.v) * 30 - (jy > .3 ? Math.abs(Math.sin(T * 7)) * 10 * jy : 0), s: .98, joy: jy, blink: T % 3.9 < .13, lookX: (look.x - PORO.x) / 380, lookY: (look.y - PORO.y) / 330, step: jy > .3 ? Math.sin(T * 14) : 0, t: T });
        if (!lb.on && !lb.to && !lb.fly) drawBug(g);
        if (show.on || show.cl > 0) {
          const e = smooth(show.cl / CLOSE); shadow(g, 688, 672, 545 * (1 - e * .5), 262, .26 * clamp(show.t, 0, 1) * (1 - e));
          if (!show.done) { put(g, fallen, FD.x, FD.y, FD.w, FD.h); drawTiles(g); }
          else { const t = show.live; g.save(); if (e > 0) wedge(g, HA * 1.06 * (1 - e)); g.save(); fanClip(g); g.clip(); put(g, picBg, FD.x, FD.y, FD.w, FD.h); PICS[show.pic].fig(g, t, show.joy > 0); const sx = ((t * .55) % 1.6 - .3) * 1100 + 130; glow(g, sx, 640, 260, '#fffbe8', .34, false); if (show.poke < .9) { const u = show.poke / .9; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - u)})`; g.lineWidth = 26; g.beginPath(); g.ellipse(show.px, show.py, 40 + u * 420, (40 + u * 420) * KY, 0, 0, TAU); g.stroke(); } g.restore(); put(g, relief, FD.x, FD.y, FD.w, FD.h); g.restore(); if (t < .3) { g.globalAlpha = Math.min(t / .1, (.3 - t) / .2) * .3; g.save(); fanClip(g); g.fillStyle = '#fffbe2'; g.fill(); g.restore(); g.globalAlpha = 1; } }
        }
        // ドミノと仕かけ
        drawMotes(g, dust.list); for (const d of ds) drawShadow(g, d);
        flat.length = 0; upr.length = 0; for (const d of ds) { d.flat = false; d.key = d.y; }
        for (const r of runs) for (let i = r.list.length - 1; i >= 0; i--) { const d = r.list[i], e = d.on; if (d.run !== r || d.st < 3 || d.st > 5) continue; d.flat = d.th > .8 && (!e || e.flat || !backSeen(e)); if (!d.flat && e && !e.flat && backSeen(e)) d.key = Math.max(d.key, e.key + .01); }
        for (const d of ds) if (d.st > 0) (d.flat ? flat : upr).push(d); flat.sort(bySeq); for (const d of flat) drawDomino(g, d);
        for (const q of GAD) { q.key = q.y; upr.push(q); } upr.sort(byKey);
        const mk = marbleS, dm = () => { const r = 21; shadow(g, mb.x + 6, mb.y + 4, 21 - mb.z * .04, 8, .4); g.save(); g.translate(mb.x, mb.y - r + 5 - mb.z); g.rotate(mb.rot); put(g, mk, -r * 1.18, -r * 1.18, r * 2.36, r * 2.36); g.restore(); }; let mDone = false;
        for (const o of upr) { if (!mDone && mb.m === 2 && o.key > mb.y) { dm(); mDone = true; } if (o.k) { drawGad(g, o); if (o.k === 'books' && mb.m !== 2) { dm(); mDone = true; } } else drawDomino(g, o); } if (!mDone) dm();
        if (rk.on) { g.save(); g.translate(rk.x, rk.y); g.rotate(rk.a); g.scale(1.02, 1.02); glow(g, 0, 6, 46, '#ffd98a', .8); g.fillStyle = '#ffb547'; g.beginPath(); g.moveTo(-13, -8); g.quadraticCurveTo(-10, 18, 0, 34 + Math.sin(T * 40) * 7); g.quadraticCurveTo(10, 18, 13, -8); g.fill(); g.fillStyle = '#fff3c0'; g.beginPath(); g.moveTo(-6, -8); g.quadraticCurveTo(-5, 8, 0, 17); g.quadraticCurveTo(5, 8, 6, -8); g.fill(); put(g, rocketS, -65, -186, 130, 200); g.restore(); }
        if (lb.on || lb.to || lb.fly) drawBug(g);
        for (const c of comets) if (c.t > 0) { cometXY(c); glow(g, pA[0], pA[1], 34, '#ffe27a', .9); g.fillStyle = '#fff6cf'; api.starPath(g, pA[0], pA[1], 11, c.t * 5); g.fill(); }
        drawMotes(g, m.list);
      }

      /* ================= 指 ================= */
      // 指がひろう札／その札から (sx, sy) へ引いた時に押し倒される、となりの札。お手本も同じ物差しで確かめる
      const pick = (x, y) => { const n = nearest(x, y + 26, 78, d => d.st === 2 || d.st === 4 || d.st === 1); return n && hyp(x - n.x, y - n.y + 34 * n.s) < 86 ? n : null; };
      const ahead = (d, sx, sy) => { const vx = gX(sx, sy), vy = gY(sy), L = hyp(vx, vy) || 1; let e = null; if (d.st === 2) for (const o of d.lk) { const ox = gX(o.x - d.x, o.y - d.y), oy = gY(o.y - d.y); if (o.st === 2 && (ox * vx + oy * vy) / (hyp(ox, oy) || 1) / L > .75) e = o; } return e; };
      function down(p) {
        const x = p.x, y = p.y; look.x = x; look.y = y; press = { t: 0, moved: false, d: null }; pen = null;
        if (show.on) { showTouch(x, y); press.show = true; return; }
        const hit = pick(x, y);
        if (hit) { press.d = hit; if (hit.st === 2) { hit.sg = goodWay(hit); hit.lt = .1; hit.sv += 2.5; } else hit.sv += 4; press.last = hit; m.add({ x: hit.x, y: hit.y - 40 * hit.s, r: 40, kind: 'ring', color: '#ffffff', life: .3 }); sfx.fx('tick', { vol: .8 }); return; }
        for (const q of GAD) if (hyp(x - q.x, (y - q.y + 62 * q.s) * .9) < q.r * q.s * 1.12) { q.sq.kick(3.4); press.g = q; m.add({ x, y, r: 46, kind: 'ring', color: '#fff6cf', life: .4 }); touchGad(q); return; }
        if (hyp(x - PORO.x, y - PORO.y + 50) < 62) { poroHop.kick(7); joy = Math.max(joy, 1.1); sfx.fx('giggle', { vol: .8 }); return; }
        if (y > 326 && hyp(x - BOX.x, y - BOX.y + 40) > 66 && !(y < 424 && x > 330 && x < 740)) { startPen(x, y); press.t = 0; return; }
        // かべ・たな・まど
        const a = Math.floor(x / 97); m.add({ x, y, r: 48, kind: 'ring', color: '#ffffff', life: .45 }); for (let i = 0; i < 4; i++) m.add({ x, y, vx: (i - 1.5) * 70, vy: -110 - i * 13, g: 240, r: 10, kind: i % 2 ? 'star' : 'petal', color: COL[(a + i * 3) % 11], life: .8, spin: 3 }); sfx.note('musicbox', a % 10, { vol: .1 }); if (x > 350 && x < 840) { curt.kick(5); figHop = 0; } if (y > 326) { if (x > 740) boxK = 1; else if (x > 652) hub.spin = Math.max(hub.spin, 5); for (const f of fuse) { const u = Math.abs(f.x - x); if (u < 90) after(u / 700, () => { f.sv = 5.5 * (1 - u / 110); if (f.down && f.om < 1) f.om = -4 * (1 - u / 110); }); } }
      }
      function touchGad(q) { switch (q.k) { case 'bell': q.sw.kick(3.6); sfx.note('bell', 7, { vol: .09 }); break; case 'rocket': sfx.fx('pop', { vol: .7 }); break; case 'box': dollA.v = 3.4; [0, 2, 4].forEach((n, i) => sfx.note('musicbox', n + 3, { vol: .08, delay: i * .12 })); break; case 'books': if (mb.m === 0) sfx.fx('tick'); sfx.fx('thud', { vol: .4 }); break; case 'pot': sfx.note('flute', 5, { vol: .08, dur: .3 }); break; default: sfx.fx('giggle', { deg: -5, vol: .5 }); } }
      function move(p) {
        look.x = p.x; look.y = p.y; if (!press) return; const far = hyp(p.x - p.sx, p.y - p.sy); press.far = far; // ゆっくり動く指は、長押しではなく線の始まり
        if (pen) { const v = hyp(p.vx, p.vy); pen.spd += (v - pen.spd) * .3; pen.gap = lerp(29, 52, clamp((pen.spd - 280) / 1300, 0, 1)); walkPen(p.x, p.y); return; }
        if (press.show) { if (show.done && show.live > 2.2 && far > 34) { settle(); press.show = false; startPen(press.kx || p.sx, Math.max(446, press.ky || p.sy)); walkPen(p.x, p.y); } else { if (far > 60 && show.poke > .16) showTouch(p.x, p.y); if (far > 34) { press.kx = p.x; press.ky = p.y; } } return; } // できた絵は、なぞっても2秒あまり残る
        if (press.d) { if (far > 34) { const d = press.d; press.d = null; press.moved = true; d.lt = 0; let from = d, e = ahead(d, p.x - p.sx, p.y - p.sy); if (e && d.lk.length > 1 && e.lk.length < 2) { from = e; e = null; } // はしの手前から外へ引いたら、2枚だけ倒すのではなく、はしからのばす
          if (e) { const vx2 = gX(e.x - d.x, e.y - d.y), vy2 = gY(e.y - d.y); poke(d, Math.cos(d.a) * vx2 + Math.sin(d.a) * vy2 >= 0 ? 1 : -1); press.g = 1; } else startPen(p.x, p.y, from); } return; }
        if (press.g === 1) { const o = nearest(p.x, p.y + 26, 46, d => d.st === 2); if (o) rattle(o); return; } // 押し倒したあとも、なぞった札は鳴る
        if (far > 40 && inTable(p.y) && (!press.moved || press.held)) { press.held = false; const [cx, cy] = clampXY(p.x, p.y); if (hyp(cx - p.x, cy - p.y) < 60) startPen(p.x, p.y); }
      }
      function up(p) {
        if (!press) return; if (pen) endPen(hyp(p.x - p.sx, p.y - p.sy) < 26 && press.t < .6); const d = press.d; if (d) { d.lt = 0; poke(d); } press = null;
        acts++; if (shown) used.set(shown, (used.get(shown) || 0) + 1); shown = ''; if (made - made0 > 2) { used.clear(); made0 = made; }
      }

      /* ================= お手本 ================= */
      const CURVE = { bell: [[672, 780], [560, 792], [474, 730], [530, 640], [452, 584], [356, 554]], rocket: [[672, 780], [786, 792], [884, 724], [830, 640], [910, 584], [1004, 554]], cat: [[672, 780], [730, 868], [830, 914], [980, 930]], pot: [[672, 780], [600, 868], [500, 914], [342, 930]], box: [[474, 730], [430, 820], [360, 750], [280, 760]], books: [[884, 724], [910, 820], [980, 750], [1030, 764]] };
      const PLAN = ['bell', 'rocket', 'cat', 'pot', 'box', 'books'];
      // つつくと、まだ倒れていない札がいちばん多くとどくはし
      let endFresh = 0, best = null, hk = '', hv = null;
      const keyOf = P => [P.length < 2, P[0][0], P[0][1], P[P.length - 1][0], P[P.length - 1][1]].map(v => Math.round(v / 12)).join(), spent = P => (used.get(keyOf(P)) || 0) > 1, tapAt = d => [[d.x, d.y - 36 * d.s]];
      function tapEnd(any) { let bv = -1, bn = 0; best = null; endFresh = 0; for (const mid of [false, true]) { let c = 0; if (bn > 4) break; for (const d of ds) { if (d.st !== 2 || d.lk.length > 1 !== mid || (!any && spent(tapAt(d))) || c++ > 40) continue; let n = 0, f = 0; for (const w of [1, -1]) { const q = reach(d, w); if (q > n) { n = q; f = fresh; } } const v = f * 3 + n + (d.fell ? 6 : 0) - (d.pad >= 0 && !d.fell ? 8 : 0); if (v > bv) { bv = v; bn = n; best = d; endFresh = f; } } } return best ? { path: tapAt(best), ms: 90 } : null; }
      // 線のお手本: いちばん近い列のはしから、まだ道のない丸いフェルトまで。いまある札をよけて曲がる
      function lineTo(q) {
        const C = []; for (const d of ds) if (d.st === 2) { const D = gd(d.x, d.y, q.px, q.py); if (D > 100) C.push([D + (d.lk.length > 1 ? 900 : 0), d]); } C.sort((a, b) => a[0] - b[0]);
        if (!C.length) { const P = []; for (let i = 0; i <= 16; i++) { spline(CURVE[q.k], i / 16, pA); P.push([pA[0], pA[1]]); } return { path: P, ms: 1500 }; }
        for (const [, o] of C.slice(0, 5)) {
          const x0 = o.x, y0 = o.y - 26, x1 = q.px, y1 = q.py, L = hyp(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; let bp = null, bv = 26; if (pick(x0, y0) !== o) continue; // 指が別の札をひろう所からは始めない
          for (const b of [0, 50, -50, 110, -110, 190, -190, 270, -270]) {
            const P = [], cx = (x0 + x1) / 2 + nx * b, cy = (y0 + y1) / 2 + ny * b, ux = gX(cx - x0, cy - o.y), uy = gY(cy - o.y), U = hyp(ux, uy) || 1; if (o.lk.some(e => { const ex = gX(e.x - o.x, e.y - o.y), ey = gY(e.y - o.y); return (ex * ux + ey * uy) / U / (hyp(ex, ey) || 1) > .6; })) continue; // となりの札のほうへ引くと、のばすのではなく押し倒してしまう
            let free = 60; for (let i = 0; i <= 16; i++) { const u = i / 16, x = lerp(lerp(x0, cx, u), lerp(cx, x1, u), u), y = lerp(lerp(y0, cy, u), lerp(cy, y1, u), u); P.push([x, y]); const [ax, ay] = clampXY(x, y); if (hyp(ax - x, ay - y) > 12) free = 0; const w = hyp(x - x0, y - y0); if (w > 30 && w < 90 && ahead(o, x - x0, y - y0)) free = 0; if (gd(x, y, o.x, o.y) > 44) for (const d of ds) if (d !== o && d.st !== 6) free = Math.min(free, gd(d.x, d.y, x, y)); }
            const v = free - Math.abs(b) * .03; if (free > 32 && v > bv && !spent(P)) { bv = v; bp = P; }
          }
          if (bp) return { path: bp, ms: clamp(L * 2.4, 700, 1200) };
        } return null;
      }
      function hint() {
        if ((show.on && (!show.done || show.live < 3)) || ready || runs.length || press || lb.push || seedT > 0) return null; for (const d of ds) if (d.st === 0 || d.st === 1 || d.st === 3) return null;
        const key = [uid, runNo, ds.length, dry, acts, show.on, show.n].join(); if (key !== hk) { hk = key; hv = think(); } shown = hv ? keyOf(hv.path) : ''; return hv;
      }
      function think() {
        if (show.on) return lineTo(GAD[0]); const e = tapEnd(); if (e && (runNo === 0 || dry > 0 || endFresh > 3)) return e; // 最初は、立っている端の1枚をちょんとつつく
        const pad = i => ds.some(d => d.pad === i && d.st === 2); for (const k of PLAN) { const z = GAD.find(v => v.k === k); if (!pad(z.i)) { const h = lineTo(z); if (h) return h; } }
        if (!e) used.clear(); return e || tapEnd() || lineTo(GAD[0]); // ぜんぶ試したら、数えなおす
      }
      function state() { let a = 0, f = 0, r = 0; for (const d of ds) if (d.st === 2) a++; else if (d.st === 3) f++; else if (d.st === 4) r++; return { stand: a, fall: f, lie: r, all: ds.length, runs: runs.length, prog: +prog.toFixed(2), fuse: fuse.filter(q => q.down).length, show: show.on ? show.done ? 2 : 1 : 0, shows: show.n, pic: show.pic, best: bestRun, rings, falls, taps, gads: GAD.map(q => q.n).join(''), bug: [Math.round(lb.x), Math.round(lb.y)], doll: +(dollA.a % TAU).toFixed(2), t: +T.toFixed(1) }; }
      return { update, draw, down, move, up, hint, state };
    },

    /* ================= おうちの小窓とおみやげ ================= */
    thumb(g, t, k) {
      let q = g.createLinearGradient(0, 0, 0, 90); q.addColorStop(0, '#dccdf8'); q.addColorStop(1, '#b79dea'); g.fillStyle = q; g.fillRect(0, 0, 300, 90); g.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 6; i++) g.fillRect(i * 54 + 6, 0, 27, 90);
      q = g.createLinearGradient(0, 80, 0, 210); q.addColorStop(0, '#f8dfb4'); q.addColorStop(1, '#e0a566'); g.fillStyle = q; g.fillRect(0, 80, 300, 130); g.fillStyle = 'rgba(140,78,38,.25)'; g.fillRect(0, 118, 300, 2); g.fillRect(0, 164, 300, 2); g.fillStyle = '#fff0cf'; g.fillRect(0, 78, 300, 3);
      const N = 8, u = t % 4.6, P = [], C = ['#f4566c', '#ff8445', '#ffbe35', '#8fd04a', '#27bfb6', '#35a8f0', '#8b66f0', '#f763ad'];
      for (let i = 0; i < N; i++) { const a = 2.98 - i / (N - 1) * 2.7; P.push([143 + Math.cos(a) * 112, 118 + Math.sin(a) * 68, Math.atan2(-Math.cos(a) * 68 / KY, Math.sin(a) * 112)]); }
      const th = i => { const f = k.clamp((u - .5 - i * .2) / .34, 0, 1), b = k.smooth((u - 3.4 - (N - 1 - i) * .07) / .34); return f * f * (i === N - 1 ? 1.35 : .98) * (1 - b); };
      const hop = Math.abs(Math.sin(k.clamp(u - 2, 0, 1.2) / 1.2 * Math.PI * 2)) * 22, w = Math.sin(t * 2) * .06; k.glow(g, 146, 86, 92, '#fff3b0', .55 + hop * .02, false); k.shadow(g, 148, 124, 34 - hop * .5, 9, .3); g.save(); g.translate(146, 88 - hop); g.rotate(w); g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = '#f0a02c'; g.lineWidth = 14; k.starPath(g, 0, 3, 30, 0, 5, .56); g.fill(); g.stroke(); g.fillStyle = g.strokeStyle = '#ffd84e'; g.lineWidth = 11; k.starPath(g, 0, 0, 29, 0, 5, .56); g.fill(); g.stroke();
      g.fillStyle = '#7a4a1c'; g.beginPath(); g.ellipse(-8, -2, 2.8, 3.8, 0, 0, k.TAU); g.ellipse(8, -2, 2.8, 3.8, 0, 0, k.TAU); g.fill(); g.strokeStyle = '#7a4a1c'; g.lineWidth = 2.6; g.beginPath(); g.arc(0, 4, 5.5, .3, Math.PI - .3); g.stroke(); g.restore();
      for (let i = 0; i < N; i++) k.shadow(g, P[i][0] + 6, P[i][1] + 2, 30, 14, .3); const O = [0, 7, 6, 5, 4, 3, 2, 1]; for (const i of O) if (i) { const p = P[i]; plainDomino(g, k, p[0], p[1], .82, p[2], th(i), 1, C[i], i % 6 + 1); } plainDomino(g, k, P[0][0], P[0][1], .82, P[0][2], th(0), 1, C[0], 1);
    },
    gift(g, t, k) {
      k.shadow(g, 2, -6, 50, 15, .34); const w = Math.sin(t * 1.6) * .05;
      plainDomino(g, k, 22, -26, .92, 1.12, 0, 1, '#35a8f0', 3); plainDomino(g, k, -1, -17, .92, 1.12, 0, 1, '#ffbe35', 1); plainDomino(g, k, -14, 0, .92, 1.12, .3 + w, -1, '#f4566c', 2);
    },
  });
})();
