/* 部屋13「ゆらゆらクレーンで家を積む」
   つり荷（部屋がひとつ入った家の積み木）を左右に動かし、はなすとゆれが静まりながら下りて、ぽすんと乗る。
   座標: 世界は舞台と同じ大きさから始まり、塔が高くなると視点が上へのぼる（cam）。奥の層は f 倍だけ動く。 */
(() => {
  const BW = 256, BH = 172, PAD = 856, HOME = 985, MAST = 1186, TY = 176, L0 = 226, HK = 122, XMIN = 240, XMAX = 780, FULL = 5;
  const ROOMS = [
    { c: '#f08a5d', who: ['bear', 'pig'], x: 24, y: -34 },      // 0 台所
    { c: '#4fbccb', who: ['elephant', 'frog'], x: 0, y: -43 },   // 1 お風呂
    { c: '#a77bd0', who: ['fox', 'mouse'], x: -16, y: -34 },     // 2 図書室
    { c: '#74c05a', who: ['bunny', 'duck'], x: 0, y: -36 },      // 3 温室
    { c: '#3e8edb', who: ['whale'], x: 0, y: -84 },              // 4 水そう
    { c: '#f08fb0', who: ['panda', 'sheep'], x: 14, y: -52 },    // 5 ねどこ
    { c: '#e5605f', who: ['cat', 'mouse'], x: 14, y: -34 },      // 6 おんがく
    { c: '#86cbf3', who: ['penguin'], x: 0, y: -36 },            // 7 こおり
  ];
  // ごほうびの出し物（すべり台・空とぶ家・観覧車・町まつり）と空（0 夕焼け 1 星空 2 にじ）。10回でひとまわり
  const PROG = [['slide', 0], ['fly', 1], ['wheel', 2], ['slide', 0, 'both'], ['fest', 1], ['fly', 2], ['wheel', 0], ['slide', 2], ['fly', 0], ['fest', 1, 'big']], SHOWS = ['', 'slide', 'fly', 'wheel', 'fest'];
  const ROOFC = ['#e8604c', '#2fa99b', '#f2b632', '#e2575f'];

  /* ================= 絵 ================= */
  const art = K => {
    const { TAU, tone, mix, alpha, rr, ball, block, texture, flower, leaf, starPath, heartPath, clamp, lerp } = K;
    const G = (g, x0, y0, x1, y1, s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach((c, i) => q.addColorStop(i / (s.length - 1), c)); return q; };
    const R = (g, x, y, w, h, r, c) => { g.fillStyle = c; rr(g, x, y, w, h, r); g.fill(); };
    const E = (g, x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
    const P = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); };
    const S = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    const ring = (g, x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

    /* ---- 部屋の箱（原点は積み木の下の中央。上へ BH） ---- */
    const box = (g, wall, floor, sh) => {
      g.fillStyle = G(g, 0, -146, 0, -48, [tone(wall, .2), wall]); g.fillRect(-94, -146, 188, 100);
      P(g, sh || tone(wall, -.3), -114, -158, 114, -158, 92, -144, -92, -144);
      P(g, sh ? mix(sh, wall, .45) : tone(wall, -.2), -114, -158, -92, -144, -92, -48, -114, -24);
      P(g, tone(wall, .12), 114, -158, 92, -144, 92, -48, 114, -24);
      g.fillStyle = G(g, 0, -50, 0, -26, [tone(floor, -.2), tone(floor, .12)]); g.beginPath(); g.moveTo(-92, -48); g.lineTo(92, -48); g.lineTo(114, -24); g.lineTo(-114, -24); g.fill();
      g.fillStyle = alpha(tone(wall, -.5), .28); g.fillRect(-92, -51, 184, 3.5);
    };
    const pot = (g, x, y, s, c) => { P(g, tone(c, -.12), x - 11 * s, y - 16 * s, x + 11 * s, y - 16 * s, x + 8 * s, y, x - 8 * s, y); R(g, x - 12.5 * s, y - 20 * s, 25 * s, 7 * s, 2.5 * s, tone(c, .15)); };
    const cushion = (g, x, y, w, h, c) => { R(g, x, y, w, h, h * .45, tone(c, -.12)); R(g, x + 2, y, w - 4, h * .7, h * .35, tone(c, .2)); };

    const INSIDE = [
      g => { // 台所
        box(g, '#ffe3ae', '#c67a50');
        for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) { g.fillStyle = (i + j) % 2 ? '#fff8e6' : '#f6bd8d'; g.fillRect(-92 + i * 15.4, -78 + j * 14, 14.6, 13.2); }
        R(g, -20, -138, 52, 44, 7, '#fffaf0'); R(g, -16, -134, 44, 36, 4, '#8fd3f4'); E(g, 6, -108, 20, 7, '#a9dd86'); E(g, -4, -122, 8, 4, '#fff'); S(g, '#fffaf0', 3, 6, -134, 6, -98);
        g.fillStyle = '#ef6a5b'; g.beginPath(); g.moveTo(-22, -140); g.lineTo(34, -140); g.quadraticCurveTo(32, -122, 22, -126); g.quadraticCurveTo(14, -132, 6, -127); g.quadraticCurveTo(-3, -132, -10, -126); g.quadraticCurveTo(-20, -122, -22, -140); g.fill();
        P(g, tone('#e07a52', -.05), -84, -146, -46, -146, -36, -122, -94, -122); R(g, -96, -124, 62, 7, 3, '#f7c25a');
        block(g, -92, -86, 54, 56, 6, '#f7f1e6'); R(g, -84, -68, 38, 26, 5, '#8a4a33'); R(g, -81, -65, 32, 20, 4, '#ffb14a'); E(g, -65, -52, 12, 5, '#ffe08a'); for (const x of [-82, -72, -58, -48]) E(g, x, -77, 2.8, 2.8, '#ef7a5b');
        R(g, -80, -104, 32, 19, 5, G(g, -80, 0, -48, 0, ['#f0a05f', '#d9733f', '#a94f2c'])); R(g, -84, -99, 40, 4, 2, '#b9582f'); // なべ
        R(g, 44, -112, 50, 6, 2, '#a5633b'); [['#ff8d7a', 50], ['#ffd35c', 65], ['#8fd07a', 80]].forEach(([c, x]) => { R(g, x, -128, 12, 16, 4, c); R(g, x + 1, -132, 10, 5, 2, '#fff3dc'); });
        S(g, '#7c4a35', 2.4, 50, -106, 50, -92); E(g, 50, -86, 8, 8, '#5c6f8f'); S(g, '#7c4a35', 2.4, 68, -106, 68, -90); E(g, 68, -87, 5, 4, '#c6cfdd'); S(g, '#7c4a35', 2.4, 84, -106, 84, -88); R(g, 80, -92, 8, 12, 3, '#d9a05e');
      },
      g => { // お風呂
        box(g, '#c9f1f2', '#7fc7d6', '#6cc0cf'); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.6; g.beginPath(); for (let y = -132; y < -50; y += 14) { g.moveTo(-92, y); g.lineTo(92, y); } for (let j = 0; j < 7; j++) for (let x = -92 + (j % 2) * 9; x < 92; x += 18) { g.moveTo(x, -146 + j * 14); g.lineTo(x, -132 + j * 14); } g.stroke();
        for (const [x, y] of [[-65, -118], [43, -90], [7, -132], [-29, -76], [61, -132]]) R(g, x, y, 17, 13, 1, '#8fdcdd');
        E(g, 58, -112, 21, 21, '#f6d27a'); E(g, 58, -112, 17, 17, '#e4fbff'); g.fillStyle = 'rgba(255,255,255,.8)'; P(g, 'rgba(255,255,255,.75)', 48, -106, 60, -124, 65, -121, 53, -102);
        S(g, '#d9a441', 4, -86, -56, -86, -134, -66, -134); P(g, '#f3c65c', -76, -130, -56, -130, -60, -138, -72, -138);
        S(g, '#d9a441', 3, 66, -82, 92, -82); R(g, 69, -83, 20, 30, 3, '#fff'); R(g, 69, -76, 20, 5, 0, '#ff9aa8'); R(g, 69, -66, 20, 5, 0, '#ff9aa8');
      },
      g => { // 図書室
        box(g, '#8f6cc0', '#9a5a3c'); const r = K.mulberry(71), C = ['#ff8d7a', '#ffd35c', '#7fd3c0', '#f7a8c4', '#8fc7f4', '#fff0d2', '#b6e07a', '#ffb066'];
        R(g, -92, -146, 184, 98, 2, '#7a4730'); for (let j = 0; j < 3; j++) { R(g, -88, -143 + j * 32, 176, 27, 2, '#4d2c3a'); let x = -86; while (x < 82) { const w = 7 + r() * 6, h = 17 + r() * 8, c = C[Math.floor(r() * C.length)]; if (r() < .08) { x += 9; continue; } R(g, x, -116 + j * 32 - h, w, h, 1.5, c); g.fillStyle = alpha(tone(c, .7), .8); g.fillRect(x + 1.6, -116 + j * 32 - h + 4, w - 3.2, 2.2); g.fillStyle = 'rgba(60,20,50,.2)'; g.fillRect(x + w - 1.8, -116 + j * 32 - h, 1.8, h); x += w + .8; } R(g, -92, -117 + j * 32, 184, 5, 1, '#a8683f'); }
        S(g, '#e6b173', 5, 44, -28, 58, -146); S(g, '#e6b173', 5, 72, -28, 80, -146); for (let i = 0; i < 6; i++) S(g, '#f3c88f', 4, 47 + i * 2.2, -46 - i * 18, 73 + i * 1.3, -46 - i * 18);
        E(g, 0, -28, 74, 9, '#e98a86'); E(g, 0, -29, 62, 6, '#ffc3a8');
      },
      g => { // 温室
        box(g, '#d8f6e4', '#b98658'); g.fillStyle = G(g, 0, -146, 0, -50, ['#a5e2f7', '#e8fbdc']); g.fillRect(-92, -146, 184, 98); E(g, -40, -56, 60, 18, '#a7da86'); E(g, 50, -54, 66, 22, '#8fcd72');
        g.strokeStyle = '#fbfff4'; g.lineWidth = 4; g.beginPath(); for (let x = -92; x <= 92; x += 36.8) { g.moveTo(x, -146); g.lineTo(x, -48); } g.moveTo(-92, -112); g.lineTo(92, -112); g.stroke();
        R(g, -96, -74, 54, 6, 2, '#b4763f'); R(g, 44, -82, 52, 6, 2, '#b4763f');
        [[-82, -74, '#e8805c'], [-58, -74, '#f2b04a'], [58, -82, '#6fb7dc'], [82, -82, '#ee8fa6']].forEach(([x, y, c], i) => { for (let k = -2; k <= 2; k++) leaf(g, x, y - 16, 22 + (i % 2) * 5, -Math.PI / 2 + k * .5, k % 2 ? '#5fb457' : '#86cf66'); pot(g, x, y, .85, c); });
        for (const x of [-66, 0, 66]) { for (let k = 0; k < 7; k++) leaf(g, x, -150, 26 + (k % 3) * 8, .35 + k * .4, k % 2 ? '#58ae55' : '#7ecb62', .3); }
        E(g, 0, -28, 90, 6, '#8b5a3a');
      },
      g => { // 水そう
        g.fillStyle = G(g, 0, -158, 0, -26, ['#a5f0f2', '#4cc3e6', '#2b86cf']); g.fillRect(-114, -158, 228, 134); g.fillStyle = 'rgba(255,255,255,.16)'; for (const x of [-80, -20, 44]) { g.beginPath(); g.moveTo(x, -158); g.lineTo(x + 22, -158); g.lineTo(x - 8, -26); g.lineTo(x - 52, -26); g.fill(); }
        g.fillStyle = '#ffe7b0'; g.beginPath(); g.moveTo(-114, -24); g.lineTo(-114, -40); g.quadraticCurveTo(-60, -54, 0, -40); g.quadraticCurveTo(60, -30, 114, -46); g.lineTo(114, -24); g.fill();
        const coral = (x, y, c, s) => { S(g, c, 8 * s, x, y, x, y - 30 * s); S(g, c, 6 * s, x, y - 12 * s, x - 13 * s, y - 24 * s, x - 14 * s, y - 34 * s); S(g, c, 6 * s, x, y - 16 * s, x + 12 * s, y - 26 * s, x + 12 * s, y - 38 * s); }; coral(-86, -38, '#ff8fa3', 1.1); coral(-62, -36, '#ffb35c', .7); coral(88, -40, '#c48be8', 1);
        E(g, 58, -36, 14, 10, '#7f8fc4'); E(g, 54, -40, 7, 4, '#a7b6e2'); g.save(); g.fillStyle = '#ffd35c'; starPath(g, 24, -32, 8, .3); g.fill(); g.restore();
      },
      g => { // ねどこ
        box(g, '#5a63b8', '#8a6bb0'); const r = K.mulberry(9); for (let i = 0; i < 16; i++) { g.fillStyle = alpha('#fff3b8', .5 + r() * .5); starPath(g, -86 + r() * 172, -140 + r() * 60, 1.8 + r() * 3.2, r() * 2); g.fill(); }
        g.fillStyle = '#ffe58a'; g.beginPath(); g.arc(-58, -116, 18, .55, 5.1); g.quadraticCurveTo(-64, -118, -43, -106); g.fill();
        R(g, 34, -140, 52, 44, 8, '#ffd9e6'); R(g, 39, -135, 42, 34, 5, '#2f3a86'); E(g, 68, -124, 6, 6, '#fff6c9'); S(g, '#ffd9e6', 3, 60, -134, 60, -101);
        g.fillStyle = '#c98452'; g.beginPath(); g.moveTo(-54, -30); g.lineTo(-54, -84); g.quadraticCurveTo(14, -124, 82, -84); g.lineTo(82, -30); g.fill(); g.fillStyle = '#e6aa72'; g.beginPath(); g.moveTo(-46, -30); g.lineTo(-46, -80); g.quadraticCurveTo(14, -114, 74, -80); g.lineTo(74, -30); g.fill();
        cushion(g, -30, -76, 88, 26, '#fff4ea');
      },
      g => { // おんがく
        box(g, '#ffc9b0', '#a85a48'); for (let x = -92; x < 92; x += 23) { g.fillStyle = 'rgba(255,255,255,.26)'; g.fillRect(x, -146, 11, 98); }
        block(g, -96, -110, 62, 80, 5, '#8a4a5f'); R(g, -92, -104, 54, 22, 3, '#a8627a'); g.fillStyle = '#ffe9c0'; g.fillRect(-84, -101, 16, 16); g.fillRect(-64, -101, 16, 16); R(g, -98, -78, 68, 13, 2, '#fffdf4'); for (let i = 0; i < 9; i++) R(g, -94 + i * 7, -78, 3.4, 8, 1, '#4b3348');
        S(g, '#d9a441', 3, 74, -52, 74, -80); g.fillStyle = G(g, 50, -130, 92, -80, ['#ffe08a', '#e9a83a', '#b9762a']); g.beginPath(); g.moveTo(70, -76); g.quadraticCurveTo(66, -96, 46, -122); g.quadraticCurveTo(72, -140, 94, -116); g.quadraticCurveTo(84, -96, 78, -76); g.fill(); E(g, 70, -120, 25, 11, '#a8602a', -.05); E(g, 70, -119, 19, 7, '#7a3f28', -.05); R(g, 54, -62, 40, 16, 4, '#8a5134'); E(g, 74, -64, 17, 4, '#4b3348');
        S(g, '#fff', 1.6, -92, -140, -46, -130, 0, -127, 46, -130, 92, -140); ['#ffd35c', '#7fd3c0', '#ff8fa3', '#8fc7f4', '#ffd35c', '#b6e07a'].forEach((c, i) => { const x = -75 + i * 30, y = -136 + Math.sin((i + .5) / 6 * Math.PI) * 9; P(g, c, x - 9, y, x + 9, y, x, y + 14); });
      },
      g => { // こおり
        box(g, '#d2effc', '#e9f8ff', '#86c2ea'); g.strokeStyle = 'rgba(120,180,225,.5)'; g.lineWidth = 2; g.beginPath(); for (let j = 0; j < 5; j++) { g.moveTo(-92, -128 + j * 20); g.lineTo(92, -128 + j * 20); for (let x = -92 + (j % 2) * 18; x < 92; x += 36) { g.moveTo(x, -148 + j * 20); g.lineTo(x, -128 + j * 20); } } g.stroke();
        E(g, -50, -48, 36, 38, '#b5dff6'); E(g, -50, -48, 31, 33, '#f5fcff'); E(g, -50, -47, 17, 21, '#6ba7dc'); g.fillStyle = '#e9f8ff'; g.fillRect(-94, -48, 188, 4);
        for (const [x, s] of [[-80, 1], [-52, .7], [-28, 1.1], [0, .6], [26, 1], [52, .75], [80, 1.1]]) { g.fillStyle = G(g, 0, -150, 0, -150 + 34 * s, ['#ffffff', '#8fd0f5']); g.beginPath(); g.moveTo(x - 9 * s, -150); g.lineTo(x + 9 * s, -150); g.quadraticCurveTo(x + 2, -130, x, -150 + 36 * s); g.quadraticCurveTo(x - 2, -130, x - 9 * s, -150); g.fill(); }
        P(g, '#3f8a72', 62, -112, 42, -74, 82, -74); P(g, '#4b9d82', 62, -94, 36, -52, 88, -52); g.fillStyle = '#fff'; P(g, '#fff', 62, -114, 54, -98, 70, -98); P(g, '#fff', 62, -92, 50, -73, 74, -73); R(g, 58, -54, 8, 10, 1, '#8a5134'); g.fillStyle = '#ffd35c'; starPath(g, 62, -116, 8); g.fill();
      },
    ];
    const FRONT = [
      g => { P(g, '#f4e2c8', 52, -38, 104, -38, 96, -22, 60, -22); ball(g, 68, -42, 9, '#ff6b5e'); ball(g, 86, -43, 9.5, '#ffb03a'); ball(g, 77, -50, 8.5, '#a6d85a'); P(g, '#ffffff', 50, -38, 106, -38, 98, -23, 58, -23); g.fillStyle = '#7fc7e6'; g.fillRect(54, -35, 48, 3.5); },
      g => { const w = G(g, -78, 0, 78, 0, ['#ffffff', '#f2fafc', '#bfdce8']); E(g, -56, -27, 8, 6, '#e8b545'); E(g, 56, -27, 8, 6, '#e8b545'); g.fillStyle = w; g.beginPath(); g.moveTo(-78, -76); g.bezierCurveTo(-78, -34, -60, -26, 0, -26); g.bezierCurveTo(60, -26, 78, -34, 78, -76); g.fill(); R(g, -86, -83, 172, 11, 5.5, '#ffffff'); R(g, -84, -75, 168, 3.5, 1.7, '#a9cfe0'); R(g, -40, -58, 80, 5, 2.5, '#ff9aa8');
        for (const [x, y, r] of [[-66, -86, 11], [-50, -92, 14], [-32, -87, 11], [34, -87, 12], [52, -93, 15], [70, -86, 10]]) { E(g, x, y, r, r, '#cfeaf5'); E(g, x - 1, y - 2, r * .88, r * .88, '#ffffff'); } },
      g => { [['#ff8d7a', 46], ['#7fd3c0', 40], ['#ffd35c', 44], ['#8fc7f4', 36]].forEach(([c, w], i) => { R(g, 74 - w / 2 + (i % 2) * 5, -36 - i * 9, w, 9, 2, c); R(g, 76 - w / 2 + (i % 2) * 5, -34 - i * 9, w - 8, 3.2, 1, '#fffaf0'); }); E(g, -84, -30, 17, 5, '#5a3550'); S(g, '#d9a441', 4, -84, -32, -84, -68); g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(-94, -88); g.lineTo(-74, -88); g.lineTo(-64, -66); g.lineTo(-104, -66); g.fill(); },
      g => { R(g, -106, -44, 212, 20, 4, '#b4703f'); R(g, -106, -45, 212, 5, 2, '#dca06a'); const C = ['#ff7d8f', '#ffcf4d', '#ff9d5c', '#c58bea', '#ff7d8f', '#ffffff']; for (let i = 0; i < 12; i++) { const x = -96 + i * 17.4; if (i > 3 && i < 8) { leaf(g, x, -42, 14, -1.9, '#67b954'); leaf(g, x, -42, 14, -1.2, '#83cc62'); continue; } S(g, '#5aa94f', 2.6, x, -42, x, -58 - (i % 2) * 7); leaf(g, x, -43, 15, -1.1, '#6cbb5a'); const y = -62 - (i % 2) * 7, c = C[i % 6]; g.fillStyle = c; g.beginPath(); g.moveTo(x - 7, y - 6); g.lineTo(x - 3, y - 1); g.lineTo(x, y - 8); g.lineTo(x + 3, y - 1); g.lineTo(x + 7, y - 6); g.quadraticCurveTo(x + 8, y + 7, x, y + 7); g.quadraticCurveTo(x - 8, y + 7, x - 7, y - 6); g.fill(); } },
      g => { g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.moveTo(-110, -152); for (let x = -110; x <= 110; x += 10) g.lineTo(x, -146 + Math.sin(x * .09) * 2.4); g.lineTo(110, -152); g.fill(); P(g, 'rgba(255,255,255,.26)', -100, -60, -52, -146, -34, -146, -100, -28); P(g, 'rgba(255,255,255,.2)', 66, -28, 104, -96, 104, -76, 78, -28); },
      g => { const C = ['#ff9db6', '#ffd97a', '#8fd6e8', '#c7a6f0', '#ffb58a']; g.save(); g.beginPath(); g.moveTo(-58, -24); g.lineTo(-60, -56); g.quadraticCurveTo(-50, -70, 14, -68); g.quadraticCurveTo(80, -70, 90, -56); g.lineTo(88, -24); g.clip(); for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) { g.fillStyle = C[(i * 2 + j * 3) % 5]; g.fillRect(-62 + i * 19.5, -72 + j * 17, 19, 16.5); } g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.6; g.setLineDash([4, 3]); g.beginPath(); for (let i = 1; i < 8; i++) { g.moveTo(-62 + i * 19.5, -72); g.lineTo(-62 + i * 19.5, -22); } g.stroke(); g.setLineDash([]); g.fillStyle = G(g, 0, -70, 0, -24, ['rgba(255,255,255,.35)', 'rgba(255,255,255,0)', 'rgba(80,40,110,.28)']); g.fillRect(-62, -72, 156, 50); g.restore(); R(g, -60, -70, 150, 9, 4.5, '#fffaf4'); },
      g => { const C = ['#ff6b6b', '#ff9f45', '#ffd447', '#7ed06b', '#53c3d8', '#7b8cf0', '#c480e8']; P(g, '#a5633b', -34, -36, 102, -44, 102, -26, -34, -26); C.forEach((c, i) => { R(g, -28 + i * 18, -48 - i * .9 + i * 1.6, 14.5, 25 - i * 1.6, 3, c); R(g, -25 + i * 18, -46 - i * .9 + i * 1.6, 4, 12, 2, 'rgba(255,255,255,.45)'); }); },
      g => { g.fillStyle = G(g, 0, -48, 0, -24, ['#ffffff', '#cfeafa']); g.beginPath(); g.moveTo(-112, -22); g.lineTo(-112, -44); g.quadraticCurveTo(-78, -58, -46, -36); g.quadraticCurveTo(0, -28, 44, -36); g.quadraticCurveTo(84, -56, 112, -40); g.lineTo(112, -22); g.fill(); E(g, 84, -48, 16, 16, '#d5edf9'); E(g, 83, -49, 14, 14, '#fff'); E(g, 84, -70, 11, 11, '#d5edf9'); E(g, 83, -71, 9.5, 9.5, '#fff'); E(g, 80, -72, 1.6, 1.6, '#46303a'); E(g, 87, -72, 1.6, 1.6, '#46303a'); P(g, '#ff9a3c', 83, -69, 92, -67, 83, -65.5); S(g, '#ef5f63', 5, 76, -61, 92, -61); },
    ];
    const ICON = [ // 台座の木ぼりのしるし
      (g, c) => E(g, 0, 0, 7, 7, c), (g, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(8, 2, 0, 7); g.quadraticCurveTo(-8, 2, 0, -9); g.fill(); }, (g, c) => { P(g, c, 0, -3, -11, -6, -11, 5, 0, 7, 11, 5, 11, -6); }, (g, c) => { leaf(g, 0, 6, 16, -2, c); leaf(g, 0, 6, 16, -1.1, c); },
      (g, c) => { E(g, -2, 0, 8, 5, c); P(g, c, 4, 0, 12, -5, 12, 5); }, (g, c) => { g.fillStyle = c; starPath(g, 0, 0, 9); g.fill(); }, (g, c) => { E(g, -4, 5, 4.5, 3.5, c); S(g, c, 2.4, 0, 5, 0, -8, 7, -5); }, (g, c) => { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; S(g, c, 2.4, Math.cos(a) * 8, Math.sin(a) * 8, -Math.cos(a) * 8, -Math.sin(a) * 8); } },
    ];
    const frame = (g, c, icon, tex) => {
      g.save(); g.beginPath(); ring(g, -HW(), -BH, BW, BH, 15); ring(g, -110, -154, 220, 126, 11);
      g.fillStyle = G(g, -100, -BH, 60, 0, [tone(c, .3), c, tone(c, -.16)]); g.fill('evenodd'); g.clip('evenodd');
      if (tex) texture(g, 'wood', -140, -180, 280, 190, .9);
      g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-128, -172, 5, 172); g.fillStyle = alpha(tone(c, -.7), .22); g.fillRect(122, -172, 6, 172); g.restore();
      R(g, -132, -173, 264, 15, 6, tone(c, -.22)); R(g, -132, -174, 264, 11, 5, tone(c, .42)); R(g, -126, -173, 252, 3, 1.5, 'rgba(255,255,255,.55)');
      R(g, -132, -25, 264, 25, 7, tone(c, -.3)); R(g, -132, -27, 264, 22, 6, G(g, 0, -27, 0, -4, [tone(c, .5), tone(c, .14)])); R(g, -127, -26, 254, 3, 1.5, 'rgba(255,255,255,.6)');
      g.strokeStyle = alpha(tone(c, -.6), .35); g.lineWidth = 2.5; rr(g, -110, -154, 220, 127, 11); g.stroke();
      if (icon) { E(g, 0, -14.5, 15, 10, alpha(tone(c, -.35), .3)); g.save(); g.translate(0, -15); g.scale(.82, .82); icon(g, tone(c, -.32)); g.restore(); } for (const x of [-116, 116]) { E(g, x, -15, 4.5, 4.5, tone(c, -.28)); E(g, x - 1, -16, 3, 3, tone(c, .55)); }
    };
    const HW = () => BW / 2;

    /* ---- くじら ---- */
    const whale = (g, x, y, s, t, joy) => {
      g.save(); g.translate(x, y); g.scale(s, s); g.rotate(Math.sin(t * 1.7) * .06 - joy * .12); const w = Math.sin(t * (3 + joy * 5)) * .22;
      g.save(); g.translate(46, 2); g.rotate(-.35 + w); g.fillStyle = '#3f8fe0'; g.beginPath(); g.moveTo(-8, 8); g.quadraticCurveTo(12, 2, 16, -14); g.quadraticCurveTo(2, -30, 10, -34); g.quadraticCurveTo(22, -34, 21, -18); g.quadraticCurveTo(30, -34, 40, -26); g.quadraticCurveTo(42, -14, 24, -10); g.quadraticCurveTo(20, 14, -6, 24); g.fill(); g.restore();
      const b = g.createRadialGradient(-20, -24, 4, -4, 0, 58); b.addColorStop(0, '#c4ecff'); b.addColorStop(.45, '#68b8f5'); b.addColorStop(1, '#3a7fd2'); g.fillStyle = b; g.beginPath(); g.moveTo(-54, 4); g.bezierCurveTo(-54, -34, -14, -42, 14, -30); g.bezierCurveTo(38, -20, 50, -6, 56, 6); g.bezierCurveTo(40, 32, -48, 40, -54, 4); g.fill();
      g.fillStyle = '#f4fbff'; g.beginPath(); g.moveTo(-52, 8); g.bezierCurveTo(-30, 18, 8, 18, 30, 16); g.bezierCurveTo(4, 36, -46, 34, -52, 8); g.fill(); S(g, 'rgba(90,150,210,.45)', 1.8, -34, 16, -30, 26); S(g, 'rgba(90,150,210,.45)', 1.8, -20, 18, -17, 28); S(g, 'rgba(90,150,210,.45)', 1.8, -6, 18, -4, 27);
      g.save(); g.translate(4, 14); g.rotate(.5 + w * 1.4); E(g, 9, 4, 14, 7, '#3f8fe0', .3); g.restore();
      E(g, -40, 7, 7, 4.6, 'rgba(255,120,120,.5)'); g.strokeStyle = g.fillStyle = '#2a3560'; g.lineWidth = 3; g.lineCap = 'round'; if (joy > .55) { g.beginPath(); g.arc(-30, -3, 5.5, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); } else { E(g, -30, -4, 4.4, 5.6, '#2a3560'); E(g, -31.4, -6, 1.7, 1.7, '#fff'); }
      g.strokeStyle = '#2a3560'; g.lineWidth = 2.4; g.beginPath(); g.arc(-44, 5, 8, .1 * Math.PI, .62 * Math.PI); g.stroke(); g.restore();
    };
    const fish = (g, x, y, s, c, d) => { g.save(); g.translate(x, y); g.scale(s * d, s); P(g, tone(c, -.15), -7, 0, -17, -8, -14, 0, -17, 8); E(g, 0, 0, 10, 7, c); E(g, 1, -3, 5, 2, 'rgba(255,255,255,.5)'); E(g, 5, -1, 1.7, 1.7, '#2a3560'); g.restore(); };

    /* ---- 屋根（原点は下の中央） ---- */
    const attic = (g, x, y, r, c) => { E(g, x, y, r + 7, r + 7, tone(c, .45)); E(g, x, y + 1, r + 1, r + 1, tone(c, -.35)); E(g, x, y, r, r, '#ffe59a'); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(x, y, r, 3.4, 4.6); g.lineTo(x, y); g.fill(); S(g, tone(c, .45), 3.5, x - r, y, x + r, y); S(g, tone(c, .45), 3.5, x, y - r, x, y + r); };
    const eave = (g, c) => { R(g, -152, -16, 304, 18, 8, tone(c, -.3)); R(g, -152, -19, 304, 16, 7, G(g, 0, -19, 0, -3, [tone(c, .6), tone(c, .25)])); };
    const ROOFS = [
      g => { const c = ROOFC[0]; block(g, 56, -142, 34, 60, 5, '#c9805e'); R(g, 50, -148, 46, 12, 4, '#f3d2b0'); // 赤い瓦
        g.save(); g.beginPath(); g.moveTo(-148, -14); g.quadraticCurveTo(-96, -40, -14, -136); g.quadraticCurveTo(0, -148, 14, -136); g.quadraticCurveTo(96, -40, 148, -14); g.closePath(); g.fillStyle = G(g, -120, -140, 90, 0, [tone(c, .25), c, tone(c, -.25)]); g.fill(); g.clip();
        for (let j = 0; j < 7; j++) for (let i = -9; i < 9; i++) { const x = i * 20 + (j % 2) * 10, y = -140 + j * 20; g.fillStyle = (i + j) % 3 ? alpha(tone(c, -.3), .32) : alpha(tone(c, .5), .28); g.beginPath(); g.arc(x + 10, y + 4, 10, 0, Math.PI); g.fill(); } g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(-148, -14); g.quadraticCurveTo(-96, -40, 0, -146); g.lineTo(-24, -14); g.fill(); g.restore(); eave(g, '#f0b27a'); attic(g, 0, -58, 24, '#f3c48a'); },
      g => { const c = ROOFC[1]; R(g, -112, -44, 224, 34, 6, G(g, -112, 0, 112, 0, ['#fff6e2', '#f7dfb8', '#d8a878'])); for (const x of [-78, 0, 78]) attic(g, x, -30, 10, '#e9b45c'); // 玉ねぎ屋根
        g.fillStyle = G(g, -100, -140, 90, -40, [tone(c, .5), c, tone(c, -.3)]); g.beginPath(); g.moveTo(-96, -44); g.bezierCurveTo(-140, -96, -60, -112, -24, -128); g.quadraticCurveTo(-4, -138, 0, -156); g.quadraticCurveTo(4, -138, 24, -128); g.bezierCurveTo(60, -112, 140, -96, 96, -44); g.closePath(); g.fill(); g.save(); g.clip(); for (const k of [-.62, -.22, .22, .62]) { g.strokeStyle = alpha('#fff', .32); g.lineWidth = 5; g.beginPath(); g.moveTo(k * 130, -44); g.quadraticCurveTo(k * 190, -96, 0, -150); g.stroke(); } g.restore(); E(g, -44, -96, 16, 8, 'rgba(255,255,255,.45)', -.6); R(g, -100, -50, 200, 9, 4.5, '#ffd35c'); eave(g, '#e9b45c'); },
      g => { const C = ['#ffd24a', '#fffaf0'], top = -140; g.save(); g.beginPath(); g.moveTo(-146, -18); g.quadraticCurveTo(-40, -56, 0, top); g.quadraticCurveTo(40, -56, 146, -18); g.closePath(); g.fillStyle = C[1]; g.fill(); g.clip(); for (let i = 0; i < 9; i++) { if (i % 2) continue; const a = -146 + i * 32.4, b = a + 32.4; g.fillStyle = C[0]; g.beginPath(); g.moveTo(0, top); g.quadraticCurveTo(a * .27, -56, a, -14); g.lineTo(b, -14); g.quadraticCurveTo(b * .27, -56, 0, top); g.fill(); } g.fillStyle = G(g, -100, 0, 130, 0, ['rgba(255,255,255,.4)', 'rgba(255,255,255,0)', 'rgba(150,70,60,.35)']); g.fillRect(-150, -150, 300, 150); g.restore(); // サーカス屋根
        R(g, -152, -22, 304, 10, 5, '#e8604c'); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#fffaf0' : '#e8604c'; g.beginPath(); g.arc(-135 + i * 33.75, -14, 16.8, 0, Math.PI); g.fill(); } ball(g, 0, top - 4, 11, '#e8604c'); },
      g => { const c = ROOFC[3]; P(g, '#f7e3c4', -92, -12, -80, -46, 80, -46, 92, -12); g.fillStyle = 'rgba(160,100,90,.25)'; for (let i = -8; i <= 8; i++) g.fillRect(i * 10, -46, 2, 34); // きのこ屋根
        const b = g.createRadialGradient(-50, -120, 10, 0, -70, 170); b.addColorStop(0, tone(c, .5)); b.addColorStop(.4, c); b.addColorStop(1, tone(c, -.4)); g.fillStyle = b; g.beginPath(); g.moveTo(-150, -34); g.bezierCurveTo(-150, -110, -70, -150, 0, -150); g.bezierCurveTo(70, -150, 150, -110, 150, -34); g.quadraticCurveTo(0, -58, -150, -34); g.fill(); for (const [x, y, rx, ry, a] of [[-92, -84, 17, 14, -.5], [-34, -120, 19, 13, -.2], [34, -86, 21, 17, .1], [96, -88, 15, 14, .6], [-34, -72, 11, 8, 0], [68, -124, 10, 7, .5], [120, -54, 9, 8, .4], [-126, -54, 9, 8, -.4]]) { E(g, x, y + 2, rx, ry, 'rgba(120,20,50,.2)', a); E(g, x, y, rx, ry, '#fff8ee', a); } eave(g, '#f0c79a'); },
    ];

    /* ---- 小さな家・木・ヘルメット ---- */
    const mini = (g, x, y, s, wall, roof, win) => { g.save(); g.translate(x, y); g.scale(s, s); K.shadow(g, 4, 0, 40, 7, .3); block(g, -28, -42, 56, 42, 3, wall, { lip: 1 }); P(g, tone(roof, -.2), -36, -40, 36, -40, 0, -74); P(g, roof, -36, -42, 30, -42, -3, -74); R(g, -18, -32, 13, 13, 2, '#ffe59a'); R(g, 6, -32, 13, 13, 2, '#ffe59a'); R(g, -5, -17, 11, 17, 3, tone(roof, -.3)); g.restore(); if (win && x > -180 && x < 1500) win.push([x - 11 * s, y - 25 * s, s], [x + 12 * s, y - 25 * s, s]); };
    const tree = (g, x, y, s, c = '#6cbf58') => { K.shadow(g, x + 5 * s, y, 42 * s, 9 * s, .3); R(g, x - 5 * s, y - 34 * s, 10 * s, 34 * s, 3 * s, '#9a6340'); for (const [dx, dy, r] of [[-20, -48, 23], [20, -46, 24], [0, -66, 30]]) { const b = g.createRadialGradient(x + (dx - r * .4) * s, y + (dy - r * .5) * s, 1, x + dx * s, y + dy * s, r * s); b.addColorStop(0, tone(c, .5)); b.addColorStop(.5, c); b.addColorStop(1, tone(c, -.22)); g.fillStyle = b; g.beginPath(); g.arc(x + dx * s, y + dy * s, r * s, 0, TAU); g.fill(); } };
    const helmet = (g, x, y, s, c, a = 0) => { g.save(); g.translate(x, y - 88 * s); g.rotate(a); g.scale(s, s); g.fillStyle = G(g, -24, -24, 22, 6, [tone(c, .6), c, tone(c, -.22)]); g.beginPath(); g.moveTo(-28, 4); g.bezierCurveTo(-30, -32, 30, -32, 28, 4); g.fill(); R(g, -5, -25, 10, 27, 4, tone(c, .45)); R(g, -34, 0, 68, 8, 4, tone(c, -.08)); R(g, -32, 0, 60, 3, 1.5, tone(c, .55)); g.restore(); };
    // とびだす旗
    const flag = (g, x, y, len, c, t, u = 1) => { if (u <= .01) return; g.save(); g.translate(x, y); g.scale(u, u); S(g, '#a8683f', 7, 0, 0, 0, -len); S(g, '#f0c48c', 2.6, -1.5, -2, -1.5, -len); ball(g, 0, -len - 4, 7, '#ffd35c'); const w = len * .95, h = len * .55; g.fillStyle = G(g, 0, 0, w, 0, [tone(c, .25), c, tone(c, -.1), tone(c, .12)]); g.beginPath(); g.moveTo(3, -len + 4); for (let i = 1; i <= 6; i++) g.lineTo(3 + w * i / 6, -len + 4 + Math.sin(t * 5 - i * .9) * i * 1.5); for (let i = 6; i >= 0; i--) g.lineTo(3 + w * i / 6, -len + 4 + h + Math.sin(t * 5 - i * .9 - .3) * i * 1.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; starPath(g, 3 + w * .45, -len + 4 + h * .5 + Math.sin(t * 5 - 2.6) * 4, h * .3, .1); g.fill(); g.restore(); };
    const rod = (g, x0, y0, x1, y1, w, c = '#f6b92f') => { S(g, tone(c, -.34), w, x0, y0, x1, y1); S(g, c, w * .68, x0, y0 - w * .06, x1, y1 - w * .06); S(g, tone(c, .55), w * .2, x0, y0 - w * .2, x1, y1 - w * .2); };
    return { G, R, E, P, S, INSIDE, FRONT, ICON, ROOFS, frame, whale, fish, attic, mini, tree, helmet, flag, rod, pot };
  };

  /* ================= 部屋 ================= */
  TOYBOX.room({
    id: '13', slug: 'crane', accent: '#f2b632',
    create(api) {
      const { W, H, BLEED, TAU, clamp, lerp, smooth, easeOut, easeBack, tone, mix, alpha, sfx, spring } = api, A = art(api), { G, R, E, P, S } = A;
      const motes = api.motes(150);

      /* ---- 焼いておく絵 ---- */
      const MX = 18, MT = 30, SW = BW + MX * 2, SH = BH + MT + 14;
      const spr = paint => api.layer(SW, SH, g => { g.translate(SW / 2, BH + MT); paint(g); });
      const backs = ROOMS.map((r, i) => spr(g => { g.save(); g.beginPath(); g.rect(-112, -156, 224, 132); g.clip(); A.INSIDE[i](g); g.fillStyle = G(g, 0, -156, 0, -128, ['rgba(50,25,70,.4)', 'rgba(50,25,70,0)']); g.fillRect(-112, -156, 224, 28); g.restore(); }));
      const fronts = ROOMS.map((r, i) => spr(g => { A.FRONT[i](g); A.frame(g, r.c, A.ICON[i], true); }));
      const RW = 330, RH = 190, roofs = A.ROOFS.map(f => api.layer(RW, RH, g => { g.translate(RW / 2, RH - 12); f(g); }));
      const stripe = (cs, h = 700) => api.layer(6, h, g => { g.fillStyle = G(g, 0, 0, 0, h, cs); g.fillRect(0, 0, 6, h); }, 1);
      const skyDay = stripe(['#2f8fe0', '#4aa8ec', '#7cc8f6', '#b5e3fb', '#e3f6fb', '#fff4d6']);
      const skyMood = [stripe(['#7460c0', '#c476c0', '#ff9a9c', '#ffc188', '#ffe6a6', '#fff4cc']), stripe(['#232c86', '#3646ad', '#5a6ad0', '#9088e6', '#d6a9ea', '#ffd9d0']), stripe(['#1f86de', '#46a9f0', '#8fd4fb', '#d3f2fb', '#fff6cf', '#ffe3c0'])];
      const clouds3 = [0, 1, 2].map(i => api.layer(260, 150, g => { api.cloud(g, 122, 96, 1.15, '#ffffff'); if (i === 1) api.cloud(g, 170, 108, .7, '#fff8ee'); if (i === 2) api.cloud(g, 70, 112, .62, '#f4fbff'); }));

      const winGlow = []; // 町の窓（夕ぐれに光る）
      const FX = -330, FY = 380, FW = 2030, FH = 420, [far, farEve] = [0, 1].map(eve => api.layer(FW, FH, g => { // 遠くの山（昼と夕ぐれ）
        g.translate(-FX, -FY); const ridge = (pts, y0, c, cap) => { g.fillStyle = G(g, 0, 420, 0, 780, c); g.beginPath(); g.moveTo(FX, 820); for (const [x, y] of pts) g.lineTo(x, y); g.lineTo(FX + FW, 820); g.fill(); if (cap) for (const [x, y, h] of pts) if (h) { g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + h * 1.1, y + h); g.lineTo(x + h * .55, y + h * .78); g.lineTo(x + h * .2, y + h * 1.12); g.lineTo(x - h * .25, y + h * .8); g.lineTo(x - h * .6, y + h * 1.05); g.lineTo(x - h * 1.02, y + h * .92); g.fill(); g.fillStyle = 'rgba(90,120,200,.16)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + h * 1.1, y + h); g.lineTo(x + h * .2, y + h * 1.12); g.fill(); } };
        ridge([[-330, 600], [-180, 520], [-60, 610], [110, 455, 50], [230, 560], [360, 500, 34], [520, 610], [720, 480, 44], [860, 580], [1010, 440, 56], [1170, 570], [1330, 500, 36], [1480, 600], [1620, 520], [1700, 600]], 0, eve ? ['#b98ad8', '#e8a4cc', '#ffd0c0'] : ['#8fc0ee', '#bfe0f5', '#dff2f2'], true);
        ridge([[-330, 660], [-120, 610], [90, 650], [300, 600], [560, 655], [800, 610], [1080, 650], [1290, 600], [1500, 650], [1700, 620]], 0, eve ? ['#d9a0b8', '#e6b8a4', '#e8cf9c'] : ['#8fd0cf', '#a9ddc4', '#c5e8bd']);
      }, eve ? .6 : 1));
      const HX = -520, HY = 590, HW2 = 2420, HH = 450, mid = api.layer(HW2, HH, g => { // 町のある丘
        g.translate(-HX, -HY); const hill = (x, y, rx, ry, c) => { g.fillStyle = G(g, 0, y - ry, 0, y - ry + 330, [tone(c, .32), c, tone(c, -.14)]); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
        hill(150, 1010, 760, 380, '#a5d97a'); hill(1330, 1020, 780, 385, '#9bd473'); hill(700, 1090, 900, 400, '#8ccb68'); g.fillStyle = '#84c662'; g.fillRect(HX, 980, HW2, 70);
        g.globalCompositeOperation = 'source-atop'; api.texture(g, 'grass', HX, HY, HW2, HH, .3); g.globalCompositeOperation = 'source-over';
        const path = w => { g.beginPath(); g.moveTo(-460, 830); g.bezierCurveTo(-120, 700, 160, 830, 420, 770); g.bezierCurveTo(700, 700, 860, 800, 1120, 780); g.bezierCurveTo(1380, 755, 1500, 700, 1830, 790); g.lineWidth = w; g.stroke(); }; g.lineCap = 'round'; g.strokeStyle = '#d9b87c'; path(24); g.strokeStyle = '#f7e2b0'; path(17);
        const r = api.mulberry(5); for (const [x, y, w, h, c] of [[-120, 880, 210, 60, '#f3dc7c'], [1500, 880, 240, 66, '#f5c9d5'], [560, 850, 260, 56, '#f3dc7c'], [1130, 880, 230, 60, '#d7e98a']]) { g.save(); g.beginPath(); g.ellipse(x, y, w / 2, h / 2, -.05, 0, TAU); g.fillStyle = c; g.fill(); g.clip(); g.strokeStyle = 'rgba(110,130,50,.28)'; g.lineWidth = 4; for (let i = -9; i < 10; i++) { g.beginPath(); g.moveTo(x + i * 20, y - 50); g.lineTo(x + i * 27, y + 50); g.stroke(); } g.restore(); }
        g.fillStyle = '#d9b87c'; g.beginPath(); g.ellipse(1190, 822, 118, 25, -.04, 0, TAU); g.fill(); g.fillStyle = G(g, 0, 800, 0, 846, ['#d6f3fb', '#7fcdee', '#4fa9dd']); g.beginPath(); g.ellipse(1190, 821, 110, 21, -.04, 0, TAU); g.fill(); S(g, 'rgba(255,255,255,.75)', 2.4, 1130, 814, 1172, 813); S(g, 'rgba(255,255,255,.75)', 2.4, 1196, 827, 1246, 825); S(g, 'rgba(255,255,255,.6)', 2, 1150, 832, 1178, 831);
        { const x = 560, y = 720; api.shadow(g, x + 4, y, 60, 9, .3); api.block(g, x - 44, y - 46, 88, 46, 4, '#fff1d8', { lip: 1 }); P(g, '#e2707f', x - 54, y - 44, x + 54, y - 44, x + 34, y - 72, x - 34, y - 72); api.block(g, x - 15, y - 104, 30, 104, 4, '#fffaf0', { lip: 1 }); P(g, '#5aa7d8', x - 22, y - 102, x + 22, y - 102, x, y - 140); E(g, x, y - 84, 9, 9, '#ffd35c'); E(g, x, y - 84, 6.5, 6.5, '#fff'); R(g, x - 7, y - 22, 14, 22, 5, '#a8683f'); for (const d of [-34, 22]) { R(g, x + d, y - 30, 12, 14, 2, '#ffe59a'); winGlow.push([x + d + 6, y - 23, .8]); } }
        const H0 = [[-300, 772, .8, '#fffaf0', '#8d7bd0'], [120, 716, .6, '#ffe0e0', '#5aa7d8'], [310, 712, .56, '#e6f4ff', '#f0a24a'], [668, 742, .62, '#ffe0e0', '#f0a24a'], [840, 712, .5, '#fffaf0', '#8d7bd0'], [1010, 716, .56, '#ffe0e0', '#ef7a5b'], [1250, 700, .6, '#fffaf0', '#f0a24a'], [-360, 760, 1, '#fff1d8', '#ef7a5b'], [-250, 716, .8, '#ffe0e0', '#5aa7d8'], [-60, 700, .72, '#fffaf0', '#f0a24a'], [40, 690, .62, '#e6f4ff', '#ef7a5b'], [236, 700, .66, '#fff1d8', '#6fb86a'], [440, 716, .6, '#ffe0e0', '#ef7a5b'], [620, 728, .56, '#fffaf0', '#5aa7d8'], [780, 724, .6, '#fff1d8', '#e2707f'], [950, 700, .64, '#e6f4ff', '#f0a24a'], [1075, 688, .7, '#fffaf0', '#6fb86a'], [1320, 676, .78, '#fff1d8', '#ef7a5b'], [1420, 690, .7, '#ffe0e0', '#8d7bd0'], [1580, 712, .9, '#fffaf0', '#5aa7d8'], [1700, 740, 1, '#e6f4ff', '#ef7a5b']];
        for (let i = 0; i < 46; i++) { const x = HX + 40 + r() * (HW2 - 80), y = 706 + r() * 46 + Math.pow(Math.abs(x - 690) / 900, 2) * -20; A.tree(g, x, y, .26 + r() * .2, ['#6cbf58', '#58b06a', '#93cc55', '#f2b85a'][Math.floor(r() * 3.3)]); }
        for (const h of H0) A.mini(g, ...h, winGlow); for (let i = 0; i < 30; i++) { const x = HX + 40 + r() * (HW2 - 80), y = 800 + r() * 190; A.tree(g, x, y, .45 + r() * .35, ['#6cbf58', '#58b06a', '#8ac850'][Math.floor(r() * 3)]); }
      });
      const GX = -880, GY = 780, GW = 3130, GH = 390, land0 = api.layer(GW, GH, g => { // 手前の工事げんば
        g.translate(-GX, -GY); g.fillStyle = G(g, 0, 800, 0, 1080, ['#b7e27c', '#8fd067', '#63b355']); g.beginPath(); g.moveTo(GX, 1180); g.lineTo(GX, 852); g.bezierCurveTo(-500, 800, -200, 836, 60, 826); g.bezierCurveTo(500, 812, 900, 812, 1300, 824); g.bezierCurveTo(1700, 836, 1900, 800, GX + GW, 840); g.lineTo(GX + GW, 1180); g.fill();
        g.globalCompositeOperation = 'source-atop'; api.texture(g, 'grass', GX, GY, GW, GH, 1);
        const lot = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = 1 + Math.sin(a * 7) * .012 + Math.sin(a * 11 + 1) * .01; g.lineTo(x + Math.cos(a) * rx * q, y + Math.sin(a) * ry * q); } g.fill(); }; lot(620, 916, 740, 88, '#c99a5c'); g.save(); lot(620, 910, 726, 82, G(g, 0, 830, 0, 990, ['#f6d79c', '#ebc07c', '#dcaa66'])); g.clip(); api.texture(g, 'sand', -200, 800, 1700, 220, .95); g.strokeStyle = 'rgba(150,95,50,.2)'; g.lineWidth = 9; g.setLineDash([12, 9]); for (const y of [962, 986]) { g.beginPath(); g.moveTo(560, y); g.bezierCurveTo(800, y + 14, 1000, y - 8, 1330, y - 18); g.stroke(); } g.setLineDash([]); g.restore(); g.globalCompositeOperation = 'source-over';
        // 工事のさく
        for (const [x0, n] of [[-420, 5], [1010, 6]]) for (let i = 0; i < n; i++) { const x = x0 + i * 92, y = 838; api.shadow(g, x + 44, y + 3, 50, 7, .3); for (const q of [10, 76]) R(g, x + q, y - 44, 7, 46, 3, '#e9eef2'); R(g, x, y - 42, 88, 20, 5, '#d99a1f'); R(g, x, y - 44, 88, 20, 5, '#ffcf3f'); g.save(); api.rr(g, x, y - 44, 88, 20, 5); g.clip(); for (let k = -1; k < 5; k++) P(g, '#fffaf0', x + k * 26, y - 24, x + k * 26 + 13, y - 24, x + k * 26 + 25, y - 44, x + k * 26 + 12, y - 44); g.restore(); if (i % 2) { E(g, x + 80, y - 49, 6, 7, '#ff8f5a'); E(g, x + 78, y - 51, 2, 2.4, '#fff'); } }
        // しき台（石の土台）
        api.shadow(g, 520, 900, 560, 26, .34); g.fillStyle = G(g, 0, 876, 0, 908, ['#e0b98c', '#b9855c']); api.rr(g, 34, 860, 950, 46, 12); g.fill(); g.fillStyle = G(g, 0, 842, 0, 882, ['#fff5dc', '#f6dcae']); api.rr(g, 34, 842, 950, 38, 12); g.fill(); g.save(); api.rr(g, 34, 842, 950, 64, 12); g.clip(); api.texture(g, 'stone', 34, 842, 950, 64, .9); g.fillStyle = 'rgba(150,90,60,.22)'; for (let i = 1; i < 10; i++) g.fillRect(34 + i * 95 + 10, 880, 3, 28); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(44, 843, 930, 3); g.restore();
        // 材木・砂山・コーン
        for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { const x = 1236 + i * 25 + j * 12, y = 886 - j * 21; E(g, x, y, 13, 11, '#a8683f'); E(g, x, y, 10.5, 9, '#f0c48c'); g.strokeStyle = '#cf9a62'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, y, 6, 5, 0, 0, TAU); g.stroke(); }
        g.save(); g.translate(-238, 40); g.fillStyle = G(g, 1380, 890, 1480, 970, ['#ffe9b8', '#eec07a', '#c98f52']); g.beginPath(); g.moveTo(1352, 968); g.quadraticCurveTo(1400, 902, 1434, 904); g.quadraticCurveTo(1470, 908, 1530, 968); g.quadraticCurveTo(1450, 984, 1352, 968); g.fill(); g.restore();
        const cone = (x, y, s) => { api.shadow(g, x + 3, y, 26 * s, 7 * s, .35); R(g, x - 20 * s, y - 7 * s, 40 * s, 8 * s, 3 * s, '#e2652f'); P(g, G(g, x - 14 * s, 0, x + 14 * s, 0, ['#ffa66a', '#ff7f3f', '#d9561f']), x - 13 * s, y - 6 * s, x - 4 * s, y - 48 * s, x + 4 * s, y - 48 * s, x + 13 * s, y - 6 * s); P(g, '#fffaf0', x - 9.6 * s, y - 20 * s, x - 7 * s, y - 32 * s, x + 7 * s, y - 32 * s, x + 9.6 * s, y - 20 * s); }; cone(1020, 926, 1); cone(18, 930, 1.05); cone(-70, 906, .8); cone(1500, 1000, 1);
        // れんが・手おし車・道具箱
        const brick = (x, y, n, m, C) => { api.shadow(g, x + n * 15, y + 2, n * 19, 9, .35); for (let j = 0; j < m; j++) for (let i = 0; i < n - (j % 2); i++) api.block(g, x + i * 31 + (j % 2) * 15, y - 17 - j * 17, 29, 15, 3, C[(i + j * 2) % C.length], { lip: 2 }); }; brick(860, 958, 4, 3, ['#ef7a5b', '#f7a07a', '#e2654c']);
        api.shadow(g, 640, 992, 78, 11, .35); A.rod(g, 676, 962, 736, 934, 8, '#a8683f'); A.rod(g, 676, 966, 700, 990, 7, '#a8683f'); g.fillStyle = G(g, 0, 936, 0, 978, ['#5fc2d6', '#2f93ad']); g.beginPath(); g.moveTo(560, 936); g.lineTo(696, 940); g.lineTo(668, 978); g.lineTo(596, 978); g.fill(); g.fillStyle = '#f6d79c'; g.beginPath(); g.moveTo(566, 937); g.quadraticCurveTo(630, 898, 690, 940); g.fill(); R(g, 556, 933, 144, 7, 3.5, '#8fdcea'); E(g, 582, 980, 15, 15, '#4d5470'); E(g, 582, 980, 6, 6, '#ffd35c');
        api.shadow(g, 466, 990, 44, 8, .35); api.block(g, 430, 958, 70, 32, 5, '#ef5f63'); R(g, 430, 966, 70, 4, 0, '#ffd35c'); g.strokeStyle = '#b9433f'; g.lineWidth = 5; g.beginPath(); g.arc(465, 958, 14, Math.PI, 0); g.stroke();
        const r = api.mulberry(33); for (let i = 0; i < 170; i++) { const x = GX + r() * GW, y = 850 + r() * 300; if (Math.pow((x - 620) / 770, 2) + Math.pow((y - 912) / 100, 2) < 1) continue; const s = 5 + r() * 6; if (r() < .6) api.flower(g, x, y, s, ['#ffffff', '#ffd35c', '#ff9db6', '#b99af0'][Math.floor(r() * 4)], { rot: r() * 6 }); else for (let k = -1; k < 2; k++) api.leaf(g, x, y, 13 + r() * 9, -Math.PI / 2 + k * .4, '#5fae4c', .22); }
      });
      const bigTrees = [0, 1].map(i => api.layer(190, 210, g => { A.tree(g, 95, 196, 1.75, ['#6cbf58', '#8ac850'][i]); if (!i) for (const [x, y] of [[62, 104], [104, 62], [128, 112], [88, 126]]) api.ball(g, x, y, 8, '#ff6b5e'); }));
      const scaffold = api.layer(280, 330, g => { g.translate(20, 320); for (const x of [0, 112, 224]) A.rod(g, x, 0, x, -290, 11, '#b7c4d6'); for (const y of [-12, -104, -196]) { A.rod(g, 0, y - 40, 224, y - 40, 7, '#b7c4d6'); if (y > -190) A.rod(g, y < -50 ? 112 : 0, y, y < -50 ? 224 : 112, y - 88, 6, '#b7c4d6'); } for (const y of [-92, -184, -276]) { R(g, -14, y, 252, 13, 4, '#a8683f'); R(g, -14, y - 2, 252, 10, 4, G(g, 0, y - 2, 0, y + 8, ['#ffdca6', '#dda667'])); } R(g, 20, -112, 34, 21, 3, '#ef7a5b'); R(g, 24, -131, 30, 19, 3, '#ffd35c'); A.pot(g, 180, -186, 1.2, '#5aa7d8'); for (let k = -1; k < 2; k++) api.leaf(g, 180, -206, 24, -1.57 + k * .6, '#6cbb5a'); });
      // クレーン（たての柱はタイル、うでは1枚）
      const mastT = api.layer(110, 112, g => { g.translate(55, 0); A.rod(g, -34, 108, 34, 4, 9); A.rod(g, 34, 108, -34, 4, 9); A.rod(g, -38, 4, 38, 4, 10); A.rod(g, -40, -8, -40, 122, 15); A.rod(g, 40, -8, 40, 122, 15); });
      const JX = -1090, jib = api.layer(1440, 190, g => { g.translate(-JX, 150);
        g.lineCap = 'round'; for (const x of [-760, -380]) { S(g, '#6d7892', 4.5, 0, -124, x, -46); S(g, '#c9d2e4', 1.6, 0, -125, x, -47); } S(g, '#6d7892', 4.5, 0, -124, 250, -20);
        A.rod(g, -30, -40, 0, -126, 13); A.rod(g, 30, -40, 0, -126, 13); A.rod(g, -16, -84, 16, -84, 8); api.ball(g, 0, -130, 13, '#ef5f4c');
        for (let x = -1040, i = 0; x < 0; x += 52, i++) A.rod(g, x, i % 2 ? -44 : 0, x + 52, i % 2 ? 0 : -44, 7.5); A.rod(g, -1040, -44, 0, -44, 11); A.rod(g, -1068, 0, 60, 0, 15); A.rod(g, -1040, -44, -1068, 0, 11);
        A.rod(g, 0, -20, 320, -20, 14); A.rod(g, 0, 0, 320, 0, 14); for (let x = 60; x < 300; x += 40) A.rod(g, x, 0, x + 20, -20, 6);
        for (let i = 0; i < 3; i++) api.block(g, 196 + i * 40, -30, 36, 66, 6, '#8fa3c4'); });
      const cabB = api.layer(150, 150, g => { g.translate(75, 8); api.block(g, -62, 0, 124, 128, 18, '#ffc53d'); R(g, -50, 12, 100, 74, 12, '#7a4a3a'); R(g, -47, 15, 94, 68, 10, G(g, 0, 15, 0, 83, ['#bfeafc', '#fff2cf'])); });
      const cabF = api.layer(150, 150, g => { g.translate(75, 8); g.save(); g.beginPath(); api.rr(g, -62, 78, 124, 50, 16); g.fillStyle = G(g, 0, 78, 0, 128, ['#ffd45e', '#f2ac22']); g.fill(); g.restore(); R(g, -56, 76, 112, 9, 4.5, '#fff0c4'); P(g, 'rgba(255,255,255,.3)', -40, 70, -14, 16, -2, 16, -30, 78); for (const x of [-34, 34]) { E(g, x, 106, 10, 10, '#e08d1c'); E(g, x, 105, 7.5, 7.5, '#fffbe6'); } A.S(g, '#e08d1c', 4, -12, 106, 12, 106); });
      const fore = [0, 1].map(i => api.layer(420, 190, g => { const r = api.mulberry(7 + i); for (let k = 0; k < 46; k++) { const x = r() * 400 * (r() < .5 ? .6 : 1), q = i ? 420 - x : x, h = (150 - x * .28) * (.4 + r() * .6); api.leaf(g, q, 196, h, -Math.PI / 2 + (r() - .5) * .9, ['#3f9a55', '#57ae4e', '#7cc456'][Math.floor(r() * 3)], .11); } for (let k = 0; k < 9; k++) { const x = 14 + r() * 260, q = i ? 420 - x : x, y = 80 + r() * 70 + x * .12; S(g, '#4fa34e', 4, q, 196, q + 3, y); api.flower(g, q + 3, y, 17 + r() * 9, ['#ff8fa3', '#ffd35c', '#ffffff', '#b99af0', '#ff9d5c'][k % 5], { rot: r() * 6 }); } }));

      // よろこぶ友だち（うでのふり3コマ）・ヘルメット・つる・出し物の絵
      const PW = 150, PH = 176, pals = {}, palOf = k => pals[k] || (pals[k] = [-1, 0, 1].map(a => api.layer(PW, PH, g => api.friend(g, k, { x: PW / 2, y: PH - 16, joy: 1, t: a * .1745 }), 1.2)));
      const pal = (g, k, x, y, z, q, tilt = 0) => { const c = palOf(k)[1 + Math.round(Math.sin(q * 9))]; if (tilt) { g.save(); g.translate(x, y); g.rotate(tilt); g.drawImage(c, -PW / 2 * z, (16 - PH) * z, PW * z, PH * z); g.restore(); } else g.drawImage(c, x - PW / 2 * z, y + (16 - PH) * z, PW * z, PH * z); };
      ['bunny', 'pig', 'bear', 'mouse', 'cat', 'duck', 'sheep', 'panda', 'fox', 'frog', 'elephant', 'penguin'].forEach(palOf);
      const hats = {}, hat = c => hats[c] || (hats[c] = api.layer(80, 52, g => { g.translate(40, 34); A.helmet(g, 0, 88, 1, c); })); ['#ffd24a', '#7cc7f0', '#ff8f5a', '#ffffff'].forEach(hat);
      const naps = {}; for (const k of ['sheep', 'duck']) naps[k] = api.layer(PW, PH, g => api.friend(g, k, { x: PW / 2, y: PH - 16, sleep: true }), 1.2);
      const FLO = ['#ff8fa3', '#ffd35c', '#ffffff', '#c79bf0'], flo = FLO.map(c => api.layer(40, 40, g => api.flower(g, 20, 20, 14, c, { rot: 0, open: 1 }))), vine = api.layer(70, 200, g => { g.translate(35, 190); g.strokeStyle = '#4fa34e'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(Math.sin(i * 1.1) * 7, -i * 14.4); g.stroke(); for (let i = 1; i <= 12; i++) api.leaf(g, Math.sin(i * 1.1) * 7, -i * 14.4, 17, i % 2 ? -.5 : -2.6, i % 3 ? '#6cbb5a' : '#8fd066'); });
      const PC = ['#ff6f7f', '#ffc83d', '#4fc3d9', '#8ad15c', '#b78af0', '#ff9d5c'];
      const bals = PC.map(c => api.layer(90, 112, g => { const q = g.createRadialGradient(32, 30, 4, 45, 46, 48); q.addColorStop(0, tone(c, .75)); q.addColorStop(.4, c); q.addColorStop(1, tone(c, -.3)); g.fillStyle = q; g.beginPath(); g.moveTo(45, 98); g.bezierCurveTo(20, 84, 6, 62, 6, 44); g.bezierCurveTo(6, 18, 24, 4, 45, 4); g.bezierCurveTo(66, 4, 84, 18, 84, 44); g.bezierCurveTo(84, 62, 70, 84, 45, 98); g.fill(); P(g, tone(c, -.2), 38, 106, 52, 106, 45, 95); E(g, 29, 28, 7, 13, 'rgba(255,255,255,.6)', .5); }, 1.2));
      const ships = [['#ff6f7f', '#fff1d0', 'fox'], ['#4fc3d9', '#ffffff', 'elephant'], ['#ffc83d', '#ff8f5a', 'sheep'], ['#b78af0', '#ffd9ec', 'frog']].map(([c, d, k]) => api.layer(260, 380, g => { // 熱気球（かごに友だち）
        g.translate(130, 372); const body = () => { g.beginPath(); g.moveTo(-34, -128); g.bezierCurveTo(-60, -178, -122, -200, -122, -256); g.bezierCurveTo(-122, -326, -64, -366, 0, -366); g.bezierCurveTo(64, -366, 122, -326, 122, -256); g.bezierCurveTo(122, -200, 60, -178, 34, -128); g.closePath(); };
        for (const x of [-30, -12, 12, 30]) S(g, '#a8683f', 2.6, x, -132, x * 1.15, -58); g.save(); body(); g.fillStyle = c; g.fill(); g.clip(); for (let i = -2; i <= 2; i++) { if (i % 2) continue; const a = i * 52 - 26, b = a + 52; g.fillStyle = d; g.beginPath(); g.moveTo(0, -370); g.bezierCurveTo(a * 1.2, -340, a * 1.15, -200, a * .3, -124); g.lineTo(b * .3, -124); g.bezierCurveTo(b * 1.15, -200, b * 1.2, -340, 0, -370); g.fill(); }
        const q = g.createRadialGradient(-46, -308, 10, 0, -256, 150); q.addColorStop(0, 'rgba(255,255,255,.6)'); q.addColorStop(.35, 'rgba(255,255,255,.08)'); q.addColorStop(1, 'rgba(90,20,90,.4)'); g.fillStyle = q; g.fillRect(-130, -370, 260, 250); g.restore(); R(g, -38, -134, 76, 11, 5, '#ffd97a'); for (let i = -2; i <= 2; i++) { g.fillStyle = '#ffd35c'; api.starPath(g, i * 44, -232 + Math.abs(i) * -5, 11); g.fill(); }
        api.friend(g, k, { x: 0, y: -10, s: .74, joy: 1, t: 0 }); R(g, -42, -40, 84, 40, 11, '#b4743f'); R(g, -40, -40, 80, 36, 10, G(g, 0, -40, 0, 0, ['#f0c48c', '#cf9458'])); g.strokeStyle = 'rgba(130,75,35,.4)'; g.lineWidth = 2.4; g.beginPath(); for (let i = 0; i < 3; i++) { g.moveTo(-39, -29 + i * 10); g.lineTo(39, -29 + i * 10); } for (let i = -3; i <= 3; i++) { g.moveTo(i * 12, -38); g.lineTo(i * 11, -3); } g.stroke(); R(g, -46, -45, 92, 11, 5.5, '#ffdca6'); }, 1.1));
      const WR = 400, rim = api.layer(860, 860, g => { g.translate(430, 430); g.lineCap = 'round'; const ringS = (r, w, c) => { g.strokeStyle = tone(c, -.3); g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = c; g.lineWidth = w * .66; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = tone(c, .55); g.lineWidth = w * .2; g.beginPath(); g.arc(0, 0, r - w * .16, 0, TAU); g.stroke(); };
        for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = a + TAU / 16; A.rod(g, Math.cos(a) * WR, Math.sin(a) * WR, Math.cos(b) * (WR - 62), Math.sin(b) * (WR - 62), 7, '#ffe3a0'); A.rod(g, Math.cos(b) * WR, Math.sin(b) * WR, Math.cos(a) * (WR - 62), Math.sin(a) * (WR - 62), 7, '#ffe3a0'); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; A.rod(g, 0, 0, Math.cos(a) * WR, Math.sin(a) * WR, 13, ['#ff8fa3', '#fffaf0'][i % 2]); } ringS(WR - 62, 11, '#fffaf0'); ringS(WR, 18, '#ff8fa3'); }, .62);
      const gond = ['duck', 'sheep', 'panda', 'fox', 'frog', 'elephant', 'penguin', 'cat'].map((k, i) => api.layer(130, 150, g => { const c = PC[i % 6]; g.translate(65, 12); A.rod(g, 0, 0, 0, 26, 8, '#8fa3c4'); R(g, -48, 34, 96, 74, 12, tone(c, -.35)); R(g, -44, 34, 88, 72, 10, G(g, 0, 34, 0, 104, ['#fff6d8', '#ffe0a0'])); g.save(); g.beginPath(); g.rect(-50, 20, 100, 100); g.clip(); api.friend(g, k, { x: 0, y: 128, s: .74, joy: 1, t: 0 }); g.restore(); R(g, -52, 92, 104, 36, 13, tone(c, -.22)); R(g, -52, 90, 104, 33, 13, G(g, 0, 90, 0, 123, [tone(c, .4), c])); g.fillStyle = 'rgba(255,255,255,.85)'; api.starPath(g, 0, 107, 9); g.fill(); for (const x of [-46, 46]) R(g, x - 3.5, 34, 7, 62, 3, tone(c, .3)); g.fillStyle = G(g, -50, 10, 50, 40, [tone(c, .5), c, tone(c, -.2)]); g.beginPath(); g.moveTo(-58, 40); g.quadraticCurveTo(-40, 12, 0, 10); g.quadraticCurveTo(40, 12, 58, 40); g.closePath(); g.fill(); }, 1.1));
      const booms = [['#ffd35c', '#fff6cf'], ['#ff8fb0', '#ffe3ec'], ['#7fd8ff', '#eafaff'], ['#b6f07a', '#f6ffd9'], ['#d9a6ff', '#f8ecff']].map(([c, d]) => api.layer(400, 400, g => { g.translate(200, 200); api.glow(g, 0, 0, 190, c, .5, false); g.lineCap = 'round'; for (const [n, r0, r1, w, o] of [[24, 60, 178, 5.4, 0], [20, 70, 142, 4.6, .13], [14, 34, 92, 4.4, .2], [9, 12, 46, 4, .1]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + o, x = Math.cos(a), y = Math.sin(a), q = g.createLinearGradient(x * r0, y * r0, x * r1, y * r1); q.addColorStop(0, alpha(c, 0)); q.addColorStop(1, c); g.strokeStyle = q; g.lineWidth = w; g.beginPath(); g.moveTo(x * r0, y * r0); g.lineTo(x * r1, y * r1); g.stroke(); E(g, x * r1, y * r1, w * .8, w * .8, d); } }, .8));
      const lamp = api.layer(70, 86, g => { g.translate(35, 0); g.fillStyle = G(g, 0, 6, 0, 78, ['#fff0b8', '#ffcf6b', '#ff9a4a']); g.beginPath(); g.moveTo(-20, 10); g.quadraticCurveTo(0, -2, 20, 10); g.quadraticCurveTo(34, 40, 21, 72); g.quadraticCurveTo(0, 80, -21, 72); g.quadraticCurveTo(-34, 40, -20, 10); g.fill(); E(g, 0, 58, 13, 12, 'rgba(255,255,230,.8)'); g.fillStyle = 'rgba(255,120,90,.55)'; api.heartPath(g, 0, 30, 10); g.fill(); E(g, 0, 73, 21, 4.5, '#c9682f'); }, 1);

      /* ---- 状態 ---- */
      const memo = api.memo, num = (v, d, a, b) => Number.isFinite(v) ? clamp(Math.round(v), a, b) : d;
      let t = 0, down = null, notch = 0, towers = num(memo.towers, 0, 0, 9999), placed = num(memo.placed, 0, 0, 99999), landed = 0, rainbowA = 0;
      const cam = { lift: 0, lv: 0, x: W / 2, z: 1, cy: H / 2, craneLift: 0, clv: 0, zu: 0 };
      const cr = { ph: 'hang', x: HOME, v: 0, L: L0, Lv: 0, th: .12, om: 0, pa: 0, pv: 0, goal: HOME, amp: 0, plan: null, wild: 0, lt: 0, carry: false, rest: HOME, step: 0, eager: false, wish: null, soft: false, off: 0, offY: 0, squeeze: spring(0, 260, 12), hum: 0 };
      const el = { u: 0, on: null };            // 昇降台（次の積み木を運んでくる）
      let cols = [], fly = [], town = [], fire = [], air0 = [], lan = [], recs = [], fin = null, mood = 0, moodA = 0, bag = [], lastRoom = -1, queue = [], wind = 0;
      const later = (s, f) => queue.push({ s, f });
      const crowd = [['bunny', 96, 1002, 1.02, '#ffd24a'], ['pig', 214, 984, .92, '#7cc7f0'], ['bear', 334, 1004, 1, '#ff8f5a'], ['mouse', 1068, 996, .88, '#ffffff'], ['cat', 62, 592, .84, '#ffd24a']].map(([k, x, y, s, c], i) => ({ k, x, y, s, c, joy: 0, j: 0, hop: 0, hv: 0, i }));
      const poro = { joy: 0, hop: spring(0, 220, 11) }, digger = { k: 0, puff: 0 }, laundry = spring(0, 60, 3);
      const cloudL = [[-300, 120, .3, .95, 7, 0], [240, 250, .35, .7, 9, 1], [760, 90, .3, .9, 6, 2], [1300, 300, .4, .62, 10, 0], [1000, -60, .55, 1.15, 11, 1], [60, -110, .6, 1.25, 12, 2], [560, -190, .62, 1, 9, 0], [1360, -210, .6, 1.2, 10, 2], [330, -330, .66, 1.3, 12, 1], [1080, -360, .66, 1.1, 9, 0]].map(([x, y, f, s, v, k]) => ({ x, y, f, s, v, k, b: spring(0, 160, 9), nap: 0, nj: 0 })); cloudL[4].who = 'sheep'; cloudL[7].who = 'duck'; // 雲の上で昼寝
      const birds = [0, 1, 2, 3].map(i => ({ x: -290 - i * 46 + (i % 2) * 14, y: 250 + i * 22, i })); let flock = 0, flockY = 0;
      const humH = sfx.hold({ type: 'triangle', f: 180, vol: 0 }), air = sfx.ambience('birds', .55); sfx.ambience('wind', .28);

      const nextRoom = () => { if (!bag.length) { bag = [0, 1, 2, 3, 4, 5, 6, 7]; for (let i = 7; i > 0; i--) { const j = Math.floor(api.rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag[bag.length - 1] === lastRoom) bag.unshift(bag.pop()); } return lastRoom = bag.pop(); };
      const open = () => cols.filter(c => !c.done);
      const blank = (roof, k, seed) => ({ roof, k, light: 0, lt: 0, pop: 0, popT: 0, joy: 0, j: 0, sq: spring(0, 300, 10), rot: spring(0, 170, 8), dx: spring(0, 130, 12), hop: 0, hv: 0, bounces: 0, x: 0, gift: -1, gu: 0, ledge: 0, lu: 0, perfect: false, seed, flash: 0, flag: spring(0, 130, 8), scarf: null });
      const mk = () => { const o = open(), total = o.reduce((s, c) => s + c.list.length, 0), roof = o.some(c => c.list.length >= (towers ? FULL : FULL - 1)) || total >= 7;
        const b = blank(roof, roof ? towers % 4 : nextRoom(), api.rand() * 9); if (!roof) b.who = api.pick(ROOMS[b.k].who); return b; };
      let load = mk();
      // 最初の1個は、開いた瞬間に部屋の中身が分かる台所か温室か水そうにする
      if (![0, 3, 4].includes(load.k)) { const i = bag.findIndex(k => k === 0 || k === 3 || k === 4); const k = bag[i]; bag[i] = load.k; load.k = lastRoom = k; load.who = api.pick(ROOMS[k].who); }

      /* ---- どこに乗るか ---- */
      const topOf = c => c.list.length ? c.list[c.list.length - 1] : null, topY = c => PAD - c.list.length * BH;
      const highest = () => { let y = PAD; for (const c of open()) y = Math.min(y, topY(c)); return y; };
      const plan = x => {
        const o = open(); let best = null, bd = 1e9; for (const c of o) { const d = Math.abs(x - topOf(c).x); if (d < bd) { bd = d; best = c; } }
        if (best && bd <= BW * .7) return { c: best, x: clamp(x, topOf(best).x - 100, topOf(best).x + 100), y: topY(best) };
        const free = q => q >= XMIN && q <= XMAX && o.every(c => c.list.every(b => Math.abs(b.x - q) >= BW + 11)); let gx = clamp(x, XMIN, XMAX);
        if (!free(gx)) { const near = []; for (const c of o) for (const b of c.list) near.push(b.x - BW - 12, b.x + BW + 12); near.sort((a, b) => Math.abs(a - gx) - Math.abs(b - gx)); gx = near.find(free); }
        if (gx === undefined) return { c: best, x: clamp(x, topOf(best).x - 90, topOf(best).x + 90), y: topY(best) };
        return { c: null, x: gx, y: PAD };
      };
      // 指の場所から行き先を決める。クレーンの柱ぎわ（台の外）で離しても、いちばん近い塔か台の端まで運ぶ
      const aim = x => {
        let o = open(), best = null, bd = 1e9; if (load && load.roof && o.some(c => c.list.length > 1)) o = o.filter(c => c.list.length > 1);
        if (o.length && (x > 872 || (load && load.roof))) { for (const c of o) { const d = Math.abs(x - topOf(c).x); if (d < bd) { bd = d; best = c; } } const q = topOf(best).x; return { c: best, x: bd < BW * .7 ? clamp(x, q - 100, q + 100) : q, y: topY(best) }; }
        return plan(x);
      };
      const target = () => { let b = null; for (const c of open()) if (!b || c.list.length > b.list.length) b = c; return b ? topOf(b).x : 540; };
      const hookAt = () => { const l = cr.L - HK, y = TY - cam.craneLift; return [cr.x + Math.sin(cr.th) * l, y + Math.cos(cr.th) * l]; };
      const loadAt = () => { const [x, y] = hookAt(); return [x + Math.sin(cr.pa) * HK, y + Math.cos(cr.pa) * HK]; };
      const toWorld = (x, y) => [(x - W / 2) / cam.z + cam.x, (y - H / 2) / cam.z + cam.cy];
      const toScreen = (x, y) => [(x - cam.x) * cam.z + W / 2, (y - cam.cy) * cam.z + H / 2];

      /* ---- 粒 ---- */
      const burst = (x, y, n, colors, kind, v = 260, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + api.range(-.2, .2), q = v * api.range(.55, 1.1); motes.add({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 40, g: 300, drag: 1.4, r: api.range(7, 13), color: api.pick(colors), kind, life: api.range(.6, 1.1), spin: api.range(-5, 5), rot: a, ...o }); } };
      const dust = (x, y, w, n) => { for (let i = 0; i < n; i++) { const d = i % 2 ? 1 : -1; motes.add({ x: x + d * w * api.range(.7, 1), y: y - 4, vx: d * api.range(40, 190), vy: api.range(-60, -10), drag: 3.2, r: api.range(9, 22), color: 'rgba(255,248,226,.85)', kind: 'puff', life: api.range(.4, .8), fade: .8 }); } };
      const rise = (kind, x, y) => { // 下の部屋から上の部屋へのおすそわけ
        const C = [['#fff6e6', 'puff'], ['rgba(225,250,255,.9)', 'ring'], ['#fffaf0', 'paper'], ['#ff9db6', 'petal'], ['#8fdcff', 'drop'], ['#ffe58a', 'star'], ['#ff8f5a', 'dot'], ['#ffffff', 'star']][kind];
        for (let i = 0; i < 12; i++) motes.add({ x: x + api.range(-56, 56), y: y + api.range(-6, 14), vx: api.range(-24, 24), vy: api.range(-300, -130), g: kind === 4 ? 420 : 60, drag: 1.2, r: api.range(6, 12), color: kind === 3 || kind === 6 ? api.pick(['#ff9db6', '#ffd35c', '#8fd07a', '#b99af0']) : C[0], kind: C[1], life: api.range(.6, 1.1), spin: api.range(-4, 4), sway: 40, rot: i });
      };

      /* ---- 着地 ---- */
      const land = () => {
        const pl = cr.plan, b = load, [lx] = loadAt(), amp = cr.amp; let c = pl.c; load = null; landed++;
        if (!c) { c = { x: pl.x, list: [], sw: spring(0, 46, 2.6), done: false, id: landed }; cols.push(c); }
        const under = topOf(c), base = under ? under.x : pl.x; let d = lx - base; const side = Math.sign(d) || 1; if (Math.abs(d) < 30) d = 0;
        const fx = under ? clamp(base + clamp(d * .66, -84, 84), Math.max(XMIN - 70, c.list[0].x - 150), Math.min(XMAX + 70, c.list[0].x + 150)) : pl.x; b.x = fx; b.dx.set(lx - fx); b.dx.to = 0; b.rot.set(-cr.pa); b.rot.to = 0; b.rot.kick(-side * clamp(Math.abs(d) / 60, 0, 1.4) * -1.1);
        const n = c.list.length, off = fx - base; c.list.push(b); if (!n) c.x = fx;
        const wild = clamp((amp - .3) / .4, 0, 1); b.sq.kick(3.1 + wild * 2.4); if (wild > .15) { b.hv = 210 + wild * 260; b.bounces = 2; }
        c.sw.kick(clamp(off / 84, -1, 1) * .85 + cr.om * .35 + (wild ? side * wild * .8 : 0)); for (let i = n - 1; i >= 0; i--) { const q = c.list[i], k = n - i; later(k * .045, () => { q.sq.kick(2.2 / k + .5); q.joy = Math.max(q.joy, .8); }); }
        const y = PAD - n * BH; dust(fx, y, BW / 2, n ? 10 : 16); motes.add({ x: fx, y, r: 130, kind: 'ring', color: '#fffbe0', life: .45 });
        sfx.fx('thud', { vol: .9, deg: Math.min(6, n) }); sfx.note('marimba', [0, 2, 3, 5, 7, 8, 10][Math.min(6, n)], { vol: .2 }); sfx.note('marimba', [2, 4, 5, 7, 9, 10, 12][Math.min(6, n)], { vol: .12, delay: .07 });
        for (const f of crowd) { f.joy = Math.max(f.joy, .9); f.hv = f.hv || 170 + f.i * 20; } poro.joy = 1.1;
        if (b.roof) { b.lt = 1; c.done = true; if (n >= 2) startFin(c); else small(c); return; }
        later(.13, () => { b.lt = 1; b.flash = 1; sfx.fx('tick', { vol: .8 }); sfx.note('bell', [5, 7, 8, 10, 12, 13][Math.min(5, n)], { vol: .1 }); });
        later(.26, () => { b.popT = 1; b.joy = 1.6; sfx.fx('pop', { vol: .7, deg: ROOMS[b.k].who.indexOf(b.who) * 3 - 2 }); });
        if (under && !under.roof) {
          if (Math.abs(off) < 15) { b.perfect = true; later(.2, () => { sfx.note('bell', 7, { vol: .12 }); sfx.note('bell', 9, { vol: .1, delay: .09 }); sfx.note('bell', 12, { vol: .08, delay: .18 }); for (let i = 0; i < 9; i++) motes.add({ x: fx - 120 + i * 30, y, vy: -60, r: 9, kind: 'spark', color: '#ffe58a', life: .7, spin: 3 }); }); }
          else if (Math.abs(off) > 34) { b.ledge = off; sfx.fx('giggle', { vol: .5, delay: .3 }); later(.55, () => { b.luT = 1; sfx.fx('pop', { vol: .6, deg: 4 }); }); }
          const kind = under.k; b.gift = kind; later(.62, () => { rise(kind, fx, y); b.giftOn = true; under.joy = 1.4; under.sq.kick(1.2); if (kind === 7) b.scarf = api.pick(['#ef5f63', '#f2b632', '#5aa7d8']); if (kind === 4) sfx.fx('splash', { vol: .8 }); else if (kind === 1) { for (let i = 0; i < 4; i++) sfx.fx('drop', { vol: .5, deg: i * 2, delay: i * .07 }); } else if (kind === 0) sfx.fx('yum', { vol: .8 }); else [0, 2, 4].forEach((q, i) => sfx.note(kind === 6 ? 'pluck' : 'musicbox', q + 5, { vol: .1, delay: i * .08 })); });
          later(1.05, () => { b.joy = 1.5; });
        }
      };
      const small = c => { // 低いまま屋根が乗った家: 小さなお祝いをして町へ
        later(.3, () => { for (const b of c.list) { b.joy = 2; b.sq.kick(2); } topOf(c).flag.to = .7; sfx.fx('sparkle'); burst(c.x, topY(c) - 40, 12, ['#ffd35c', '#ff9db6', '#8fd6e8'], 'star', 260); }); later(1.5, () => { alloc(c, 0, 1); toTown(c, 0); });
      };
      const SLOT = [[330, 764, .3], [790, 762, .29], [232, 740, .25], [900, 742, .25], [414, 740, .24], [1030, 764, .28], [706, 738, .23], [1310, 744, .27], [168, 744, .24], [1112, 738, .25]];
// 塔の記録（数だけ）。町の絵はいつもこの記録から焼くので、部屋に入りなおしても同じ町になる
      const save = () => { memo.v = 1; memo.towers = towers; memo.placed = placed; memo.town = recs; };
      const alloc = (c, show, dir) => { c.slot = placed++ % SLOT.length; c.show = show; recs = recs.filter(r => r[0] !== c.slot); recs.push([c.slot, show, dir, ...c.list.map(b => [b.roof ? 1 : 0, b.k, b.roof ? 0 : Math.max(0, ROOMS[b.k].who.indexOf(b.who)), Math.round(b.x - c.list[0].x), b.giftOn ? b.gift : -1, Math.round(b.ledge), b.perfect ? 1 : 0, b.scarf ? 1 : 0, Math.floor(b.seed)])]); save(); };
      const toTown = (c, delay, up = 0) => { const xs = c.list.map(b => b.x - c.x); fly.push({ c, u: 0, delay, up, s: SLOT[c.slot], k: c.slot, ox: (Math.min(...xs) + Math.max(...xs)) / 2 }); };
      const BUN = [[0, -276], [-70, -262], [72, -266], [-140, -218], [140, -224], [-34, -204], [40, -200], [-104, -164], [108, -168], [-172, -156], [176, -160], [2, -140], [-58, -114]];
      const build = r => {
        if (!Array.isArray(r) || r.length < 5 || r.length > 11 || !SLOT[r[0]]) return null; const [k, show, dir, ...bs] = r; if (!bs.every(q => Array.isArray(q) && q.length === 9 && q.every(Number.isFinite))) return null;
        const c = { x: 0, sw: spring(0, 46, 2.6), id: 0, list: bs.map(q => { const roof = !!q[0], b = blank(roof, clamp(Math.floor(q[1]), 0, roof ? 3 : 7), clamp(q[8], 0, 9)); b.light = b.lt = b.pop = b.joy = b.j = 1; b.x = clamp(q[3], -300, 300); b.gift = clamp(Math.floor(q[4]), -1, 7); b.gu = b.gift < 0 ? 0 : 1; b.ledge = clamp(q[5], -90, 90); b.lu = b.ledge ? 1 : 0; b.perfect = !!q[6]; if (q[7]) b.scarf = '#ef5f63'; if (roof) b.flag.set(1); else b.who = ROOMS[b.k].who[q[2]] || ROOMS[b.k].who[0]; return b; }) };
        const n = c.list.length, d = dir < 0 ? -1 : 1, h = n * BH + (show === 2 ? 420 : 160), w = show === 1 ? 800 : 640, q = .5, xs = c.list.map(b => b.x), ox = (Math.min(...xs) + Math.max(...xs)) / 2, top = c.list[n - 1];
        const img = api.layer(w * q, h * q, g => { g.scale(q, q); g.translate(w / 2 - ox, h - 6); const Q = [['#fff1d8', '#ef7a5b'], ['#ffe0e0', '#5aa7d8'], ['#fffaf0', '#f0a24a'], ['#e6f4ff', '#8d7bd0'], ['#fff1d8', '#6fb86a']]; if (show !== 1 || d > 0) A.mini(g, ox - 236, -2, 1.7, ...Q[k % 5]); if (show !== 1 || d < 0) A.mini(g, ox + 226, 0, 2, ...Q[(k + 2) % 5]); if (k % 2) A.tree(g, ox - 170 * d, 2, 1.3); else A.tree(g, ox - 178 * d, 2, 1.4, '#8ac850');
          drawCol(g, c); if (show === 1) slideShape(g, slidePts(c, n - 1, d, 130), 40, SLC[k % 3]);
          if (show === 2) { const ay = -(n - 1) * BH - 134; g.strokeStyle = '#fffaf0'; g.lineWidth = 4; g.beginPath(); for (const [x, y] of BUN) { g.moveTo(top.x, ay); g.lineTo(top.x + x, ay + y + 50); } g.stroke(); BUN.forEach(([x, y], i) => g.drawImage(bals[i % 6], top.x + x - 52, ay + y - 58, 104, 130)); }
          if (show === 4) for (const e of [-1, 1]) { const y0 = -(n - 1) * BH - 120; g.strokeStyle = '#fffaf0'; g.lineWidth = 5; g.beginPath(); g.moveTo(top.x, y0); g.quadraticCurveTo(top.x + e * 140, y0 * .45, top.x + e * 270, -20); g.stroke(); for (let i = 1; i < 9; i++) { const u = i / 9, x = top.x + 2 * u * (1 - u) * e * 140 + u * u * e * 270, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * y0 * .45 - u * u * 20; E(g, x, y + 8, 15, 17, PC[i % 6]); E(g, x - 4, y + 3, 5, 5, '#fff'); } }
        }, 1); const [x, y, z] = SLOT[k]; return { k, x, y, s: z, w, h, img, b: spring(0, 200, 9), sx: -ox, n, show, top: top.x - ox, fl: 0, on: 1 };
      };
      const settle = f => { // 着いた塔を町の絵にかえる
        const c = f.c, e = build(recs.find(r => r[0] === f.k)); cols = cols.filter(q => q !== c); if (!e) return; for (const q of town) if (q.k === f.k) q.gone = true; e.a = 0; e.c = c; town.push(e);
        town.sort((a, b) => a.y - b.y); e.b.kick(4); const [sx, sy] = midScreen(e.x, e.y), [wx, wy] = toWorld(sx, sy); dust(wx, wy, 34, 10); burst(wx, wy - 60, 10, ['#ffd35c', '#ffffff', '#ff9db6'], 'star', 150, { r: 6 }); sfx.fx('thud', { vol: .5, deg: 4 }); sfx.note('bell', 5 + (town.length % 5), { vol: .1 });
      };
      const midCam = f => ({ x: W / 2 + (cam.x - W / 2) * f, y: H / 2 + (cam.cy - H / 2) * f, z: 1 + (cam.z - 1) * f });
      const halo = { x: W / 2, n: 4 }; // 後光と虹のまん中（ごほうびが終わっても、消えきるまで動かさない）
      const amb = { u: towers > 1 ? 75 : 15 }; // 空とぶ家のあとは、町の空に気球が1つ残る
      const midScreen = (x, y) => { const m = midCam(.45); return [(x - m.x) * m.z + W / 2, (y - m.y) * m.z + H / 2]; };

      /* ---- ごほうび ---- */
const startFin = c => {
        const R = cols.some(q => q !== c && !q.done && q.x > c.x), Lf = cols.some(q => q !== c && !q.done && q.x < c.x), [show, md, ex] = PROG[towers % PROG.length], n = c.list.length - 1, T1 = .58 + n * .17, dir = R === Lf ? (c.x > 640 ? -1 : 1) : R ? -1 : 1;
        fin = { c, show, up0: cam.craneLift + 330, both: ex === 'both', big: ex === 'big', dir, t: 0, T1, end: T1 + 4.3, step: 0, n, sparked: false, slide: 0, garland: 0, k: 1, riders: [], out: false, x: topOf(c).x, taps: 0, rise: 0, wh: 0, wa: 0, next: 0, lit: 0, hue: Math.floor(towers / 3) % 3, order: [...town].sort((a, b) => a.x - b.x), guests: ['duck', 'sheep', 'panda', 'fox', 'frog', 'elephant', 'penguin', 'cat'].filter(k => !c.list.some(b => b.who === k)) };
        halo.x = fin.x; halo.n = n; mood = md; towers++; alloc(c, SHOWS.indexOf(show), dir); cr.ph = 'rest';
      };
      const slidePts = (c, n, d, wide) => { // すべり台の道（塔の足もとが原点の y、x は世界座標）
        const i = Math.max(0, n - 1), b = c.list[i], x0 = b.x + d * 116, y0 = -i * BH - 40, x1 = c.x + d * (250 + wide), pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40; pts.push([lerp(x0, x1, u + Math.sin(u * TAU * 2) * .055 * (1 - u * .3)), lerp(y0, -6, 1 - Math.pow(1 - u, 1.35) + Math.sin(u * TAU * 2 + .4) * .03 * (1 - u))]); } return pts; };
      const launch = (x0, y0, x, y, r) => fire.push({ x0, y0, x, y, r, t: 0, k: Math.floor(api.range(0, 5)), rot: api.range(0, 3) });
      const SHOW = {
        slide(f, q, dt) { // すべり台: 友だちが上からすべってくる
          const s0 = f.slide; if (q > .25) f.slide = Math.min(1, f.slide + dt / .7); if (!s0 && f.slide) sfx.fx('whoosh', { vol: .8 });
          const i = f.riders.length; if (i < (f.both ? 5 : 4) && q > 1 + i * (f.both ? .42 : .6)) { const d = f.both && i % 2 ? -f.dir : f.dir; f.riders.push({ who: f.guests[i], d, at: f.riders.filter(r => r.d === d).length, u: 0, hop: 0, hv: 0 }); sfx.fx('whoosh', { vol: .45, deg: i * 2 }); }
          for (const r of f.riders) if (r.u < 1) { r.u += dt * (.35 + r.u * 1.05); if (r.u >= 1) { r.u = 1; r.hv = 420; sfx.note('marimba', 5 + f.riders.indexOf(r) * 2, { vol: .16 }); dust(slidePts(f.c, f.n, r.d, f.n * 62)[40][0], PAD + 2, 40, 8); } } else { r.hop += r.hv * dt; r.hv -= 1300 * dt; if (r.hop <= 0) { r.hop = 0; r.hv = 300; } }
        },
        fly(f, q, dt) { // 空とぶ家: 屋根に風船がふえて、塔ごとふわっと浮く
          if (f.next < BUN.length && q > f.next * .07) sfx.fx('pop', { vol: .4, deg: f.next++ - 2 });
          const r0 = f.rise; f.rise = 84 * smooth(clamp((q - .95) / 1.4, 0, 1)) + Math.sin(q * 2.3) * 9 * smooth(clamp((q - 1.6) / .8, 0, 1)); f.c.up = f.rise; if (!r0 && f.rise > 0) { dust(f.c.x, PAD, BW / 2, 16); sfx.fx('whoosh', { vol: .9 }); f.c.sw.kick(.7 * f.dir); [0, 2, 4, 5].forEach((d, i) => sfx.note('flute', d + 3, { vol: .09, delay: i * .14, dur: .3 })); }
          if (f.lit < 4 && q > .5 + f.lit * .42) { const i = f.lit++, d = i % 2 ? f.dir : -f.dir; air0.push({ k: (i + f.hue) % 4, x: f.x + d * (i < 2 ? 400 : 640), y: PAD - 6, vy: 0, s: i < 2 ? 1.15 : .85, t: 0, ph: i * 1.7, far: i > 1 }); sfx.fx('pop', { vol: .5, deg: i * 2 }); }
        },
        wheel(f, q, dt) { // 観覧車: 塔のうしろに大きな輪がひらいて回る
          const w0 = f.wh; if (q > .1) f.wh = Math.min(1, f.wh + dt / .85); if (!w0 && f.wh) sfx.fx('whoosh', { vol: .9 }); const a0 = f.wa; f.wa += dt * (.42 + (1 - f.wh) * 4.5); if (f.wh && Math.floor(a0 / .3) !== Math.floor(f.wa / .3) && !f.big) sfx.note('musicbox', [0, 2, 4, 5, 7, 5, 4, 2][Math.floor(f.wa / .3) % 8] + 2, { vol: .09 });
        },
        fest(f, q) { // 町まつり: 町の塔が左から順にともって花火をあげ、ランタンがのぼる
          if (f.lit < f.order.length && q > .3 + f.lit * (f.big ? .24 : .34)) { const i = f.lit++, e = f.order[i], [x, y] = midScreen(e.x, e.y - e.h * e.s); e.fl = 1; e.b.kick(6); launch(x, y, x + api.range(-50, 50), clamp(y - api.range(190, 330), 90, 420), api.range(100, 140)); sfx.note('bell', [0, 2, 4, 5, 7, 9, 10, 12, 14, 15][i % 10], { vol: .12 }); sfx.note('marimba', [0, 2, 4, 5, 7, 9, 10, 12, 14, 15][i % 10], { vol: .14 }); }
          if (f.next < (f.big ? 13 : 9) && q > .15 + f.next * (f.big ? .28 : .4)) { const i = f.next++, x = 130 + ((i * 397) % 1000) + api.range(-40, 40); launch(x, 700, x + api.range(-70, 70), api.range(110, 330), api.range(150, 230)); }
          if (lan.length < 20 && q < 2.8 && Math.floor(q * 7) !== Math.floor((q - api.DT) * 7)) lan.push({ x: f.x + (lan.length % 2 ? 1 : -1) * api.range(190, 980), y: PAD - api.range(-30, 60), v: api.range(110, 210), s: api.range(.6, 1.15), t: 0, ph: api.range(0, 6) });
        },
      };
      const stepFin = dt => {
        const f = fin; f.t += dt; const c = f.c, top = topOf(c);
        while (f.step < f.n && f.t > .42 + f.step * .17) { const i = f.step++, b = c.list[i], y = PAD - i * BH - BH / 2; b.flash = 1; b.sq.kick(4.2); b.joy = 9; sfx.note('marimba', [0, 2, 4, 5, 7, 9][i % 6], { vol: .2 }); sfx.note('bell', [5, 7, 9, 10, 12, 14][i % 6], { vol: .07, delay: .03 }); motes.add({ x: b.x, y, r: 210, kind: 'ring', color: '#fff3b0', life: .55 }); for (const d of [-1, 1]) for (let k = 0; k < 3; k++) motes.add({ x: b.x + d * 130, y: y + k * 24 - 24, vx: d * api.range(120, 260), vy: api.range(-90, 20), g: 120, drag: 1.5, r: 9, kind: 'star', color: api.pick(['#ffd35c', '#ff9db6', '#8fd6e8', '#b6e07a']), life: .9, spin: 4 }); }
        if (!f.sparked && f.t > f.T1) {
          f.sparked = true; top.flag.to = 1; top.sq.kick(5.5); top.flash = 1; c.sw.kick(.5); const [sx, sy] = toScreen(top.x, PAD - f.n * BH - 120); api.spark(sx, sy); sfx.fx('cheer'); for (const q of crowd) q.joy = 6; poro.joy = 6; poro.hop.kick(8);
          const C = ['#ffd35c', '#ff8fa3', '#8fd6e8', '#b6e07a', '#c7a6f0', '#ffffff']; for (let i = 0; i < 30; i++) { const a = -Math.PI / 2 + api.range(-1.25, 1.25), v = api.range(420, 1150); motes.add({ x: top.x + api.range(-40, 40), y: PAD - f.n * BH - 130, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 330, drag: 1.15, r: api.range(9, 17), color: api.pick(C), kind: i % 3 ? 'paper' : i % 2 ? 'star' : 'petal', life: api.range(2.2, 4), spin: api.range(-4, 4), sway: 70, rot: api.range(0, 6) }); }
          for (const q of cols) if (q !== c && !q.done) { q.done = true; q.auto = true; const b = mk(); b.roof = true; b.k = (towers + q.id) % 4; b.x = topOf(q).x; b.light = b.lt = 1; b.grow = 0; b.sq.kick(4); b.flag.to = .7; q.list.push(b); for (const e of q.list) { e.joy = 6; } alloc(q, 0, 1); sfx.fx('pop', { deg: 3, delay: .2 }); }
        }
        if (f.sparked && !f.out) { const q = f.t - f.T1; f.k = smooth(clamp((f.end - f.t) / .4, 0, 1)); if (f.show === 'slide' || (f.show === 'fest' && !f.big)) f.garland = Math.min(1, f.garland + dt / .8);
          SHOW[f.show](f, q, dt); if (f.big) SHOW.wheel(f, q, dt);
          if (Math.floor(f.t * 7) !== Math.floor((f.t - dt) * 7)) { const [x, y] = toWorld(api.range(0, W), -20); motes.add({ x, y, vx: api.range(-30, 30), vy: api.range(90, 170), g: 20, drag: .2, r: api.range(9, 15), kind: mood === 1 ? 'spark' : mood === 0 ? 'petal' : 'paper', color: api.pick(mood === 1 ? ['#ffe58a', '#bfe6ff'] : ['#ffd35c', '#ff9db6', '#8fd6e8', '#b6e07a', '#ffb27a']), life: 4, sway: 80, spin: api.range(-2, 2), rot: api.range(0, 6) }); }
          for (const e of town) if (Math.floor(f.t * 3 + e.x) % 5 === 0 && Math.abs(e.b.vel) < .2) e.b.kick(1.6);
          if (f.t > f.end) { f.out = true; let d = 0; for (const q2 of cols) if (q2.done) { toTown(q2, d, q2.up || 0); d += .16; } sfx.fx('whoosh'); cr.ph = 'back'; cr.x = Math.max(cr.x, HOME); later(.4, () => { fin = null; }); }
        }
      };
const bunAt = (c, i, q) => { // 塔の足もとから見た、風船の場所
        const top = topOf(c), h = (c.list.length - 1) * BH, p = easeBack(clamp((q - i * .07) / .4, 0, 1)), x = top.x - c.x + c.sw.v * h / 2 + c.sw.v * 134; return [x + (BUN[i][0] + Math.sin(t * 1.7 + i) * 7) * p, -h - 134 + (BUN[i][1] + Math.sin(t * 2.1 + i * 2) * 5) * p, p, x]; };
      const stepAir = dt => { // 花火・風船・気球・ランタン
        for (let i = 0; i < fire.length; i++) { const f = fire[i], a = f.t; f.t += dt; if (a < .45 && f.t >= .45) { sfx.fx('pop', { vol: .5, deg: f.k * 2 - 4 }); sfx.fx('sparkle', { vol: .35 }); } if (f.t > 2) fire.splice(i--, 1); }
        for (let i = 0; i < air0.length; i++) { const b = air0[i]; b.t += dt; if (b.t > .5) b.vy += (-(fin && !fin.out ? 215 : 330) - b.vy) * dt * 1.5; b.x += Math.sin(t * .9 + b.ph) * 16 * dt; b.y += b.vy * dt; if (b.y < -900 || b.t > 11) air0.splice(i--, 1); }
        for (let i = 0; i < lan.length; i++) { const b = lan[i]; b.t += dt; b.x += Math.sin(t * .8 + b.ph) * 18 * dt; b.y -= b.v * dt * smooth(Math.min(1, b.t)); if (b.t > 7) lan.splice(i--, 1); }
        if (towers > 1) amb.u += dt; const dark = fin && fin.show === 'fest' && !fin.out; for (const e of town) { e.fl = Math.max(0, e.fl - dt * .8); e.on = dark && !fin.order.slice(0, fin.lit).includes(e) ? Math.max(0, e.on - dt * 2.5) : Math.min(1, e.on + dt * 5); }
      };

      /* ---- クレーン ---- */
      const drop = p => { cr.soft = false; cr.plan = p; cr.goal = p.x; cr.ph = 'lower'; cr.carry = Math.abs(cr.x - p.x) > 70; cr.Lv = cr.carry ? 0 : 30; cr.lt = 0; cr.wild = clamp((cr.amp - .5) / .4, 0, 1); sfx.fx(cr.carry ? 'whoosh' : 'drop', { vol: .6 }); };
      const release = () => { const [lx] = loadAt(); drop(aim(clamp(cr.goal * .8 + lx * .2, 160, 1090))); };
      // 荷をつつくと、クレーンが塔のほうへ一歩ずつ運ぶ。3回目で、ひとりでに下ろす
      const nudge = () => { const g = target(), d = g - cr.rest; cr.step++; sfx.note('wood', 3 + cr.step * 2, { vol: .14 }); if (cr.step > 2 || Math.abs(d) < 90) { cr.amp = Math.min(cr.amp, .3); drop(plan(g)); return; } cr.rest += d / (4 - cr.step); cr.goal = cr.rest; poro.joy = Math.max(poro.joy, .7); };
      const grab = (x, y) => { const [lx, ly] = loadAt(), [wx, wy] = toWorld(x, y); cr.ph = 'drag'; cr.off = clamp(cr.x - wx, -260, 260); cr.offY = clamp(ly - wy, -160, 160); cr.squeeze.kick(2.4); sfx.fx('pop'); sfx.note('pluck', 3, { vol: .1 }); };
      const stepCrane = dt => {
        const gust = Math.sin(t * .43) * .5 + .75; wind = Math.sin(t * 3.7) * gust; let goal = cr.goal, damp = .55, Lg = L0;
        if (cr.ph === 'drag' && down) { const [wx, wy] = toWorld(down.x, down.y); cr.off *= Math.exp(-2.4 * dt); cr.offY *= Math.exp(-2 * dt); goal = cr.goal = clamp(wx + cr.off, 172, 1086); const p = aim(goal); cr.plan = p; const ty = TY - cam.craneLift; Lg = clamp(wy + cr.offY - ty, 176, Math.max(180, p.y - 34 - BH / 2 - ty)); damp = .5; }
        else if (cr.ph === 'hang') goal = cr.goal = cr.rest; else if (cr.ph === 'lower') { goal = cr.goal; damp = cr.carry ? (cr.soft ? 6 : 2.2) : lerp(3, 9 - cr.wild * 5.6, smooth(cr.lt / .3)); } else if (cr.ph === 'back' || cr.ph === 'rest') { goal = HOME; Lg = L0 - 46; damp = 5; }
        const fast = cr.ph === 'back' ? (down && down.want ? 150 : 74) : 84, lim = cr.ph === 'hang' ? 2600 : cr.ph === 'lower' && cr.carry ? (cr.soft ? 2900 : 4600) : 7000, a = clamp((goal - cr.x) * fast - cr.v * 2 * Math.sqrt(fast) * .92, -lim, lim); cr.v += a * dt; cr.x += cr.v * dt;
        if (cr.ph === 'lower' && cr.carry) { // 塔より高い所を通って、真上まで運ぶ
          let hi = PAD; for (const c of open()) hi = Math.min(hi, topY(c)); const ty = TY - cam.craneLift, safe = Math.max(176, hi - 34 - BH / 2 - ty); cr.Lv += ((Math.min(cr.L, hi < PAD ? safe : cr.L) - cr.L) * 14 - cr.Lv) * Math.min(1, dt * 14); if (Math.abs(cr.x - cr.goal) < 46) { cr.carry = false; cr.lt = 0; cr.Lv = 30; sfx.fx('drop', { vol: .6 }); } }
        else if (cr.ph === 'lower') { cr.lt += dt; const ty = TY - cam.craneLift, gap = cr.plan.y - (ty + Math.cos(cr.th) * (cr.L - HK) + Math.cos(cr.pa) * HK + (load.roof ? 86 : BH / 2)); const want = gap < 70 ? 250 : 760; cr.Lv += (Math.min(want, 40 + cr.lt * cr.lt * 1900) - cr.Lv) * Math.min(1, dt * 12); if (gap <= 2) { land(); cr.ph = fin ? 'rest' : 'back'; cr.Lv = -260; cr.om *= .4; el.on = null; } }
        else cr.Lv += ((Lg - cr.L) * (cr.ph === 'back' || cr.ph === 'rest' ? 7 : 11) - cr.Lv) * Math.min(1, dt * 14);
        cr.L = clamp(cr.L + cr.Lv * dt, 150, 1500);
        cr.om += (-(cr.ph === 'lower' ? lerp(30, 15, cr.wild) : 3700 / cr.L) * Math.sin(cr.th) - (a / cr.L) * Math.cos(cr.th) * .86 - damp * cr.om - 1.2 * (cr.Lv / cr.L) * cr.om + (cr.ph === 'hang' ? wind * .3 : 0)) * dt; cr.th += cr.om * dt; if (Math.abs(cr.th) > .92) { cr.th = Math.sign(cr.th) * .92; cr.om *= -.25; }
        cr.pv += ((cr.th * 1.12 - cr.pa) * 95 - cr.pv * 5.2) * dt; cr.pa += cr.pv * dt; cr.squeeze.step(dt);
        if (!(cr.ph === 'lower' && cr.carry)) cr.amp = Math.max(cr.amp * Math.exp(-dt * (cr.ph === 'lower' ? .5 : 1.5)), cr.ph === 'lower' && cr.lt < .5 ? 0 : Math.abs(cr.th));
        const nq = Math.floor(cr.x / 58); if (nq !== notch) { notch = nq; if (Math.abs(cr.v) > 60 && cr.ph === 'drag') sfx.note('wood', 5 + ((nq % 5) + 5) % 5, { vol: clamp(Math.abs(cr.v) / 5000, .03, .11) }); }
        const hv = cr.ph === 'lower' ? .035 : cr.ph === 'back' ? .012 : 0; cr.hum = lerp(cr.hum, hv, dt * 9); humH.set({ f: 150 + clamp(400 - cr.L * .3, 0, 300), vol: cr.hum });
        // 昇降台が次の積み木を持って上がってくる → フックがつかむ
        if (cr.ph === 'back' && !el.on) { if (el.u > 0) el.u = Math.max(0, el.u - dt / .25); else if (!fin && cam.zu < .3) el.on = mk(); } // 次の荷は、ごほうびが終わって視点が戻ってから
        else if (cr.ph === 'back') { el.u = Math.min(1, el.u + dt / ((down && down.want) || cr.eager ? .36 : .66)); if (el.u >= 1 && Math.abs(cr.x - HOME) < 22 && Math.abs(cr.th) < .3 && cr.L < L0 + 20) { load = el.on; el.on = null; cr.ph = 'hang'; cr.goal = cr.rest = HOME; cr.step = 0; cr.eager = false; cr.amp = 0; cr.om *= .25; cr.th *= .5; cr.pa = cr.th; cr.pv = 0; load.sq.kick(1.5); cr.Lv = -60; sfx.fx('snap', { vol: .6 }); sfx.note('wood', 7, { vol: .12 }); if (down && down.want) grab(down.x, down.y); else if (cr.wish !== null) call(cr.wish); cr.wish = null; } }
        else el.u = Math.max(0, el.u - dt / .7);
        if (load) { load.sq.step(dt); }
      };

      const stepBlock = (b, dt) => { if (b.grow < 1) b.grow = Math.min(1, b.grow + dt / .35); b.sq.step(dt); b.rot.step(dt); b.dx.step(dt); b.flag.step(dt); b.light = b.lt ? Math.min(1, b.light + dt * 5) : 0; b.pop = b.popT ? Math.min(1, b.pop + dt * 2.6) : 0; b.joy = Math.max(0, b.joy - dt); b.j += (clamp(b.joy, 0, 1) - b.j) * Math.min(1, dt * 13); b.flash = Math.max(0, b.flash - dt * 1.5); if (b.luT) b.lu = Math.min(1, b.lu + dt * 2.4); if (b.giftOn) b.gu = Math.min(1, b.gu + dt * .8); if (b.hv || b.hop > 0) { b.hop += b.hv * dt; b.hv -= 1500 * dt; if (b.hop <= 0) { b.hop = 0; if (b.bounces-- > 0 && b.hv < -80) { b.sq.kick(clamp(-b.hv / 130, .5, 3)); b.hv *= -.48; sfx.fx('pop', { vol: .5, deg: 2 + b.bounces * 2 }); dust(b.x, PAD, 0, 0); } else b.hv = 0; } } };

      /* ---- 描く: 積み木ひとつ ---- */
      const live = (g, b, now, lit) => { // 部屋の中で動いているもの
        const q = now + b.seed; switch (b.k) {
          case 0: { const l = Math.abs(Math.sin(q * 9)) * 2 * lit; R(g, -82, -109 - l, 36, 6, 3, '#e98f55'); E(g, -64, -111 - l, 4, 3, '#ffd9a8'); if (lit) for (let i = 0; i < 3; i++) { const u = (q * .55 + i / 3) % 1; g.globalAlpha *= (1 - u) * .7; E(g, -64 + Math.sin(u * 7 + i) * 7, -114 - u * 32, 5 + u * 8, 5 + u * 7, '#fff'); g.globalAlpha /= (1 - u) * .7; } break; }
          case 3: { const u = q * .5, x = Math.sin(u) * 70, y = -108 + Math.sin(u * 2.3) * 16, w = Math.abs(Math.sin(q * 11)); for (const d of [-1, 1]) E(g, x + d * 5 * w, y, 6.5 * w + 1, 8, '#ffb03a', d * .4); break; }
          case 4: { for (let i = 0; i < 3; i++) { const d = i % 2 ? -1 : 1, x = ((q * (15 + i * 6) + i * 90) % 250) - 125; A.fish(g, x * d, -132 + i * 34 + Math.sin(q * 2 + i) * 4, .72, ['#ff9d5c', '#ffd35c', '#ff8fa3'][i], d); } for (let i = 0; i < 4; i++) { const u = (q * .32 + i * .27) % 1; g.strokeStyle = `rgba(255,255,255,${.75 * (1 - u)})`; g.lineWidth = 1.8; g.beginPath(); g.arc(-76 + i * 48 + Math.sin(u * 9) * 4, -40 - u * 108, 3 + u * 4, 0, TAU); g.stroke(); } break; }
          case 7: { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 12; i++) { const u = (q * .16 + i * .083) % 1, x = -100 + (i * 53) % 200 + Math.sin(q + i) * 6, y = -148 + u * 116; g.moveTo(x + 2.6, y); g.arc(x, y, 2.6, 0, TAU); } g.fill(); break; }
        }
      };
      const who = (g, b, now, look) => { // 住人
        const r = ROOMS[b.k], p = easeBack(b.pop), joy = b.j, dn = b.gift === 6 && b.gu > .3 ? 1 : 0, q = now + b.seed, jump = joy > 0 ? Math.abs(Math.sin(q * 7)) * 7 * joy : 0, x = r.x + (dn ? Math.sin(q * 3.2) * 9 : 0), y = r.y - jump - (b.gift === 4 && b.gu > .4 ? (b.k === 1 ? 15 : 9) + Math.sin(q * 5) * 5 : 0) + (1 - p) * 104; if (p <= .02) return;
        const lx = look ? clamp((look[0] - b.x) / 260, -1, 1) : 0, ly = look ? clamp(look[1] / 260, -1, 1) : 0;
        if (b.who === 'whale') { A.whale(g, x, y + Math.sin(q * 1.4) * 5, 1.18, q, joy); return; }
        const tl = dn ? Math.sin(q * 6.4) * .1 : 0; if (joy > .97 && !b.scarf) { pal(g, b.who, x, y, .93, q, tl); return; } const i = 1 - joy;
        api.friend(g, b.who, { x, y, s: .93, joy, lookX: lx * i, lookY: ly * i, blink: (q * .9) % 3.4 < .12, t: q, tilt: tl, step: dn ? Math.sin(q * 6.4) : 0, scarf: b.scarf || undefined, arm: lerp(b.k === 6 ? .3 + Math.abs(Math.sin(q * 5)) * .3 : b.k === 0 ? .25 + Math.sin(q * 4) * .15 : 0, 1, joy) });
      };
      const gifts = (g, b, now) => { // 下の部屋からもらったもの（残る）
        const u = b.gu, q = now + b.seed; if (u <= .01) return; const p = easeBack(Math.min(1, u * 2));
        switch (b.gift) {
          case 0: { g.save(); g.translate(-78, -26); g.scale(p, p); P(g, '#e88f6a', -15, -20, 15, -20, 11, 0, -11, 0); for (let i = -1; i < 2; i++) S(g, '#ffc7a0', 2, i * 7, -18, i * 5.4, -2); E(g, 0, -23, 18, 9, '#ff9db6'); E(g, -2, -31, 13, 8, '#ffb9ca'); E(g, 0, -38, 8, 6, '#ffd3de'); api.ball(g, 1, -45, 5.5, '#ef4f56'); g.restore(); break; }
          case 1: { for (let i = 0; i < 6; i++) { const a = q * .5 + i * 1.9, x = -92 + i * 37 + Math.sin(a) * 12, y = -70 - ((q * 9 + i * 31) % 84), r = (8 + (i * 5) % 9) * p; g.fillStyle = 'rgba(214,246,255,.34)'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.stroke(); E(g, x - r * .35, y - r * .4, r * .24, r * .18, '#fff'); } break; }
          case 2: { for (let i = 0; i < 2; i++) { const a = q * .8 + i * 3.1, x = Math.cos(a) * 82, y = -118 + Math.sin(a * 1.7) * 18, w = Math.sin(q * 8 + i) * .5; g.save(); g.translate(x, y); g.scale(p * .95, p * .95); for (const d of [-1, 1]) { g.save(); g.scale(d, 1); g.rotate(-.35 + w); R(g, 0, -7, 20, 14, 2, i ? '#7fd3c0' : '#ff8d7a'); R(g, 0, -6, 18, 11, 1.5, '#fffaf0'); S(g, '#d8b9a0', 1.4, 4, -2, 14, -2); g.restore(); } g.restore(); } break; }
          case 3: { const X = -121; if (u >= 1) { g.drawImage(vine, X - 35, -188, 70, 200); for (let i = 0; i < 4; i++) { const w = Math.sin(q + i) * .3; g.save(); g.translate(X + (i % 2 ? 9 : -6), -22 - i * 44); g.rotate(w); g.drawImage(flo[i], -20, -20, 40, 40); g.restore(); } break; }
            const n = Math.floor(u * 12); g.strokeStyle = '#4fa34e'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= n; i++) g.lineTo(X + Math.sin(i * 1.1) * 7, 2 - i * 14.4); g.stroke(); for (let i = 1; i <= n; i++) api.leaf(g, X + Math.sin(i * 1.1) * 7, 2 - i * 14.4, 17, i % 2 ? -.5 : -2.6, i % 3 ? '#6cbb5a' : '#8fd066'); for (let i = 0; i < 4; i++) if (u > .25 + i * .2) { const p2 = 20 * clamp((u - .25 - i * .2) * 6, 0, 1); g.drawImage(flo[i], X + (i % 2 ? 9 : -6) - p2, -22 - i * 44 - p2, p2 * 2, p2 * 2); } break; }
          case 4: { for (const x of b.k === 1 ? [-96, 96] : [78]) { const h = ((b.k === 1 ? 74 : 58) + Math.sin(q * 4 + x) * 10) * p; g.strokeStyle = 'rgba(150,228,255,.9)'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, -28); g.lineTo(x, -28 - h); g.stroke(); g.lineWidth = 6; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, -28 - h); g.quadraticCurveTo(x + d * 14, -46 - h, x + d * 24, -22 - h * .6); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 3, -30); g.lineTo(x - 3, -28 - h); g.stroke(); for (let i = 0; i < 4; i++) { const k = (q * 1.3 + i * .25) % 1; E(g, x + (i % 2 ? 1 : -1) * (6 + k * 24), -34 - h * (1 - k * k) - 8 * (1 - k), 3.4, 4.4, '#c4f0ff'); } } break; }
          case 5: { S(g, 'rgba(255,255,255,.8)', 1.6, -106, -150, -55, -141, 0, -138, 55, -141, 106, -150); for (let i = 0; i < 5; i++) { const x = -84 + i * 42, y = -143 + Math.sin((i + .5) / 5 * Math.PI) * 6; g.save(); g.translate(x, y); g.rotate(Math.sin(q * 2 + i) * .2); api.glow(g, 0, 13, 20, '#ffe58a', .5 + .4 * Math.sin(q * 3 + i * 2)); g.fillStyle = i % 2 ? '#fff6cf' : '#ffd35c'; api.starPath(g, 0, 13, 10 * p, 0); g.fill(); g.restore(); } break; }
          case 6: { const C = ['#ff8f5a', '#53c3d8', '#c480e8', '#ffd447']; for (let i = 0; i < 4; i++) { const k = (q * .34 + i / 4) % 1, x = -86 + i * 56 + Math.sin(k * 6 + i) * 12, y = -40 - k * 104; g.globalAlpha *= Math.sin(k * Math.PI); E(g, x, y, 6.5, 5, C[i], -.3); S(g, C[i], 2.8, x + 5.5, y - 1, x + 5.5, y - 20, x + 13, y - 16); g.globalAlpha /= Math.max(.001, Math.sin(k * Math.PI)); } break; }
          case 7: { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-134, -22); g.lineTo(-134, -30 * p); g.quadraticCurveTo(-100, -42 * p, -66, -30 * p); g.quadraticCurveTo(-20, -38 * p, 24, -30 * p); g.quadraticCurveTo(80, -42 * p, 134, -29 * p); g.lineTo(134, -20); for (let i = 0; i < 8; i++) { const x = 134 - i * 33.5; g.quadraticCurveTo(x - 8, -8 - (i % 3) * 5, x - 16, -19); g.quadraticCurveTo(x - 25, -14, x - 33.5, -20); } g.fill(); g.fillStyle = 'rgba(150,205,240,.45)'; g.fillRect(-130, -24, 260, 2.5); break; }
        }
      };
      const drawBlock = (g, b, now, look) => {
        if (b.roof) { g.drawImage(roofs[b.k], -RW / 2, -RH + 12, RW, RH); if (b.k === 0 && b.light) for (let i = 0; i < 3; i++) { const u = (now * .4 + i / 3) % 1; g.globalAlpha *= (1 - u) * .8; E(g, 73 + Math.sin(u * 6) * 8, -152 - u * 46, 8 + u * 12, 7 + u * 11, '#fff'); g.globalAlpha /= (1 - u) * .8; }
          if (b.flag.v > .02) A.flag(g, 0, b.k === 0 ? -142 : -150, 74, ['#ffd24a', '#ff8fa3', '#4fbccb', '#ffd24a'][b.k], now, Math.max(0, b.flag.v)); if (b.flash > 0) api.glow(g, 0, -70, 210, '#fff0b0', b.flash * .9); return; }
        const x0 = -SW / 2, y0 = -BH - MT, lit = b.light; g.drawImage(backs[b.k], x0, y0, SW, SH); live(g, b, now, lit);
        if (b.pop > 0 ) { const c = b.pop < .99; if (c) { g.save(); g.beginPath(); g.rect(-111, -190, 222, 164); g.clip(); } who(g, b, now, look); if (c) g.restore(); }
        if (lit < 1) { g.fillStyle = `rgba(36,76,150,${.17 * (1 - lit)})`; g.fillRect(-111, -155, 222, 128); } else if (moodA < .5) api.glow(g, 0, -118, 120, '#ffe9a0', .16);
        g.drawImage(fronts[b.k], x0, y0, SW, SH); gifts(g, b, now);
        if (b.perfect && b.light) { R(g, -134, -7, 268, 10, 5, '#d9962a'); R(g, -134, -8, 268, 7, 3.5, '#ffdf7a'); for (let i = 0; i < 9; i++) { const k = .5 + .5 * Math.sin(now * 4 + i * 1.3); E(g, -120 + i * 30, -4, 4.4, 4.4, mix('#fff3c0', '#ff9d5c', k)); } }
        if (b.lu > 0) { const d = b.ledge, s = Math.sign(d), u = easeBack(b.lu), w = Math.abs(d); // ずれた所: 支えの板と、できた小さなテラス
          g.fillStyle = '#a8683f'; g.beginPath(); g.moveTo(s * (128 - w), 0); g.lineTo(s * 124, 0); g.lineTo(s * (128 - w), 44 * u); g.fill(); g.fillStyle = '#e8b67c'; g.beginPath(); g.moveTo(s * (128 - w), 0); g.lineTo(s * 116, 0); g.lineTo(s * (128 - w), 34 * u); g.fill();
          g.save(); g.translate(-s * (128 + w / 2 + 4), 0); g.scale(u, u); const k = Math.floor(b.seed) % 3; if (k === 0) { A.pot(g, 0, 0, 1.1, '#ef8a62'); for (let i = -1; i < 2; i++) { S(g, '#5aa94f', 3, i * 3, -20, i * 12, -40 - (i ? 0 : 9)); api.flower(g, i * 12, -42 - (i ? 0 : 9), 10, ['#ff8fa3', '#ffd35c', '#c79bf0'][i + 1], { rot: now * .1 }); } } else if (k === 1) { A.pot(g, 0, 0, 1.2, '#5aa7d8'); api.ball(g, 0, -42, 21, '#6cbf58'); for (const [x, y] of [[-8, -46], [7, -36], [5, -52]]) api.ball(g, x, y, 4.5, '#ff6b5e'); } else { const h = Math.abs(Math.sin(now * 3)) * 3; E(g, 0, -15 - h, 15, 13, '#ffd35c'); E(g, -8 * s, -27 - h, 10, 10, '#ffdf7a'); E(g, -11 * s, -29 - h, 1.8, 1.8, '#46303a'); P(g, '#ff9a3c', -17 * s, -28 - h, -26 * s, -25 - h, -17 * s, -23 - h); E(g, 5 * s, -16 - h, 8, 5.5, '#f0b63a', .4 * s); S(g, '#ff9a3c', 2.6, -3, -3 - h, -3, 0); S(g, '#ff9a3c', 2.6, 4, -3 - h, 4, 0); } g.restore(); }
        if (b.flash > 0) { api.glow(g, 0, -88, 190, '#ffdf8a', b.flash * .32); }
      };
      const drawCol = (g, c, now = 4, look) => { // 原点: 塔の足もと
        let y = 0; const n = c.list.length, Ht = Math.max(BH * 2.4, n * BH), s = c.sw.v; let prev = null;
        for (let i = 0; i < n; i++) { const b = c.list[i], h = i * BH, sx = s * h * h / (2 * Ht), rot = s * h / Ht, bx = b.x - c.x + b.dx.v + sx; if (!i) { const u = c.up || 0; api.shadow(g, bx + 10, 3 + u, 158 - u * .25, 15, .4 - u * .0014); } else if (prev && Math.abs(b.x - prev.x) > 8) api.shadow(g, bx, y + 2, 140, 9, .3); g.save(); g.translate(bx, y - b.hop); g.rotate(rot + b.rot.v); const z = b.grow < 1 ? Math.max(.01, easeBack(b.grow)) : 1; g.scale((1 + b.sq.v * .55) * z, (1 - b.sq.v) * z); drawBlock(g, b, now, look && [look[0], look[1] - (PAD + y - 100)]); g.restore(); y -= (b.roof ? 0 : BH) * (1 - b.sq.v); prev = b; }
      };

      /* ---- 描く: まわり ---- */
      const near = g => { g.translate(W / 2, H / 2); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.cy); };
      const layerAt = (g, f) => { const m = midCam(f); g.translate(W / 2, H / 2); g.scale(m.z, m.z); g.translate(-m.x, -m.y); };
      const sky = (g, c, a) => { if (a <= .003) return; const h = 700, sh = 470, sy = clamp((h - sh) - cam.lift * .2 - (1 - cam.z) * 60, 0, h - sh); g.globalAlpha = a; g.drawImage(c, 0, sy, 6, sh, BLEED.x, BLEED.y, BLEED.w, BLEED.h - 160); g.globalAlpha = 1; };
      const tint = (g, c, a) => { g.globalCompositeOperation = 'multiply'; g.fillStyle = mix('#ffffff', c, a); g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.globalCompositeOperation = 'source-over'; };
      const drawSky = g => {
        sky(g, skyDay, 1); sky(g, skyMood[mood], moodA); const m = midCam(.12), ox = (W / 2 - m.x) * m.z, oy = (H / 2 - m.y) * m.z;
        const sunA = mood < 2 ? 1 - moodA : 1, sy = mood === 0 ? lerp(210, 330, smooth(moodA)) : 210; if (sunA > .02) { api.glow(g, 330 + ox, sy + oy, 250 + moodA * 160, '#fff6d2', .8 * sunA, false); g.globalAlpha = sunA * .95; api.glow(g, 330 + ox, sy + oy, 92, '#fffdf0', 1, false); E(g, 330 + ox, sy + oy, 40, 40, '#fffceb'); g.globalAlpha = 1; }
        if (moodA > .02) { // 後光
          const [x, y] = toScreen(halo.x, PAD - halo.n * BH * .62); g.save(); g.translate(x, y); g.rotate(t * .07); const q = g.createRadialGradient(0, 0, 60, 0, 0, 980); const cc = mood === 1 ? '#c9b8ff' : '#fff6cf'; q.addColorStop(0, alpha(cc, .62 * moodA)); q.addColorStop(.5, alpha(cc, .2 * moodA)); q.addColorStop(1, alpha(cc, 0)); g.fillStyle = q; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 1300, Math.sin(a) * 1300); g.lineTo(Math.cos(a + .2) * 1300, Math.sin(a + .2) * 1300); } g.fill(); g.restore(); }
        if (rainbowA > .01) { g.save(); g.translate(toScreen(halo.x, 0)[0], 900); g.globalAlpha = .8; g.lineWidth = 27; const n = 7, C = ['#ff7d7d', '#ffab5e', '#ffe066', '#8fdd78', '#6fcdf0', '#8a94f5', '#c890f0']; for (let i = 0; i < n; i++) { g.strokeStyle = alpha(C[i], .62); g.beginPath(); g.arc(0, 0, 700 - i * 26, Math.PI, Math.PI + Math.PI * rainbowA); g.stroke(); } g.restore(); }
      };
      const drawMoon = g => { if (moodA <= .01) return; const m = midCam(.12), ox = (W / 2 - m.x) * m.z, oy = (H / 2 - m.y) * m.z; if (!mood) { const y = lerp(210, 330, smooth(moodA)) + oy, x = 330 + ox; api.glow(g, x, y, 430, '#ffc56a', .42 * moodA); g.globalAlpha = moodA; E(g, x, y, 60, 60, '#fff0b0'); E(g, x, y, 51, 51, '#fffdf2'); g.globalAlpha = 1; return; } g.fillStyle = '#fff'; const r = api.mulberry(3); for (let i = 0; i < 70; i++) { const x = BLEED.x + r() * BLEED.w, y = -50 + r() * 560, k = r(); g.globalAlpha = moodA * (.45 + .5 * Math.sin(t * (1.5 + k * 2) + i)) * (1 - y / 760); if (g.globalAlpha > .02) { g.fillRect(x + ox, y + oy, 2 + k * 3, 2 + k * 3); } } g.globalAlpha = 1; api.glow(g, 262 + ox, 212 + oy, 190, '#ffe9a8', .55 * moodA); g.globalAlpha = moodA; E(g, 262 + ox, 212 + oy, 54, 54, '#ffeeb0'); E(g, 256 + ox, 206 + oy, 45, 45, '#fff6d0'); for (const [x, y, q] of [[276, 228, 9], [242, 232, 6], [284, 200, 5]]) E(g, x + ox, y + oy, q, q, 'rgba(236,205,130,.5)'); g.globalAlpha = 1; };
      const drawClouds = (g, f0, f1) => { for (const c of cloudL) { if (c.f < f0 || c.f >= f1) continue; const m = midCam(c.f), span = 3000, x0 = ((c.x + t * c.v + 950) % span + span) % span - 810, x = (x0 - m.x) * m.z + W / 2, y = (c.y - m.y) * m.z + H / 2, s = c.s * m.z * (1 + c.b.v * .3); if (y < -160 || y > H + 160) continue; g.globalAlpha = lerp(.96, mood === 1 ? .5 : .82, moodA); g.drawImage(clouds3[c.k], x - 130 * s, y - 80 * s, 260 * s, 150 * s); g.globalAlpha = 1; if (c.who) { const j = c.nj, z = .74 * s, al = lerp(.96, 1, moodA); g.save(); g.translate(x - 4 * s, y - 14 * s); if (j < .98) { g.save(); g.globalAlpha = al * (1 - j); g.rotate(-.12 + Math.sin(t * .8) * .03); const h = 1 + Math.sin(t * 1.5) * .02; g.drawImage(naps[c.who], -PW / 2 * z, (16 - PH) * z * h, PW * z, PH * z * h); g.restore(); } if (j > .02) { g.globalAlpha = al * j; pal(g, c.who, 0, -Math.abs(Math.sin(t * 7)) * 12 * j, z, t); } g.restore(); g.drawImage(clouds3[0], x - 86 * s, y - 26 * s, 172 * s, 62 * s); } } };
const drawTown = (g, k = 0) => { for (const e of town) { g.save(); const a = e.a ?? 1; g.globalAlpha = (k ? k * (.2 + e.on * .75) : 1) * a; g.translate(e.x, e.y); g.scale(e.s * (1 + e.b.v * .4), e.s * (1 - e.b.v * .7)); if (g.globalAlpha > .9 * a) api.shadow(g, 10 + e.sx, 4, 180, 22, .35); if (e.show === 3) drawWheel(g, e.top * .5, -Math.min(440, e.n * BH * .5), .66, t * .35 + e.k, 0); g.drawImage(e.img, -e.w / 2, -e.h + 6, e.w, e.h); if (e.c && !k) { g.globalAlpha = 1; g.translate(e.sx, 0); drawCol(g, e.c, t + e.c.id); if (e.show === 2) drawBunch(g, e.c, 9); } g.restore(); } };
      const drawWheel = (g, x, y, k, a, leg) => { if (k <= .02) return; const big = leg > 0; leg = leg || 440; g.save(); g.translate(x, y); g.scale(k, k); if (big) { for (const d of [-1, 1]) A.rod(g, d * 16, 0, d * 210, leg / k, 22, '#8fa3c4'); } else { S(g, '#8fa3c4', 22, -210, leg / k, 0, 0, 210, leg / k); }
        g.save(); g.rotate(a); g.drawImage(rim, -430, -430, 860, 860); if (big) for (let j = 0; j < 2; j++) { g.fillStyle = Math.floor(t * 3) % 2 === j ? '#fffbe0' : '#ffd35c'; g.beginPath(); for (let i = j; i < 32; i += 2) { const b = i / 32 * TAU, X = Math.cos(b) * WR, Y = Math.sin(b) * WR; g.moveTo(X + 7, Y); g.arc(X, Y, 7, 0, TAU); } g.fill(); } g.restore();
        if (big) { api.ball(g, 0, 0, 34, '#ffd35c'); g.fillStyle = '#ff8fa3'; api.starPath(g, 0, 0, 18, a); g.fill(); } for (let i = 0; i < 8; i++) { const b = a + i / 8 * TAU, w = Math.sin(t * 2.2 + i) * .09, z = big ? 1.12 : 1.3; g.save(); g.translate(Math.cos(b) * WR, Math.sin(b) * WR); g.rotate(w); g.drawImage(gond[i], -65 * z, -12 * z, 130 * z, 150 * z); g.restore(); } g.restore(); };
      const drawAir = g => { // 塔のうしろ: 観覧車・気球・ランタン
        if (fin && fin.wh && !fin.out) drawWheel(g, lerp(fin.c.x, fin.x, .5), PAD - 575, easeBack(fin.wh) * fin.k, fin.wa, 575);
        for (const b of air0) { const z = b.s * easeBack(Math.min(1, b.t / .55)), w = Math.sin(t * 1.3 + b.ph) * .05; g.save(); g.translate(b.x, b.y); g.rotate(w); g.drawImage(ships[b.k], -130 * z, -372 * z, 260 * z, 380 * z); if (mood === 1 && moodA > .1) api.glow(g, 0, -230 * z, 170 * z, '#ffb84a', moodA * (.35 + .15 * Math.sin(t * 5 + b.ph))); g.restore(); }
        for (const b of lan) { const a = Math.min(1, b.t * 2, (7 - b.t) / 1.5); api.glow(g, b.x, b.y - 34 * b.s, 105 * b.s, '#ffb84a', .5 * a); g.globalAlpha = a; g.drawImage(lamp, b.x - 35 * b.s, b.y - 78 * b.s, 70 * b.s, 86 * b.s); g.globalAlpha = 1; } };
      const drawFire = g => { for (const f of fire) { if (f.t < .45) { const u = easeOut(f.t / .45), x = lerp(f.x0, f.x, u), y = lerp(f.y0, f.y, u); S(g, 'rgba(255,240,190,.55)', 4, x, y, lerp(f.x0, f.x, Math.max(0, u - .18)), lerp(f.y0, f.y, Math.max(0, u - .18))); api.glow(g, x, y, 26, '#ffe9a0', 1); continue; } const q = (f.t - .45) / 1.55, r = f.r * (.25 + .75 * easeOut(Math.min(1, q * 1.7))), y = f.y + q * q * 34; g.save(); g.globalAlpha = q < .45 ? 1 : 1 - smooth((q - .45) / .55); g.translate(f.x, y); g.rotate(f.rot); g.drawImage(booms[f.k], -r, -r, r * 2, r * 2); g.restore(); } };
const drawBunch = (g, c, q) => { const Q = BUN.map((p, i) => bunAt(c, i, q)), y0 = -(c.list.length - 1) * BH - 134; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); for (const [x, y, p, ax] of Q) if (p > 0) { g.moveTo(ax, y0); g.lineTo(x, y + 50 * p); } g.stroke(); Q.forEach(([x, y, p], i) => { if (p > 0) balloon(g, i % 6, x, y, p * 1.16, i); }); };
      const balloon = (g, k, x, y, z, i) => { g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.9 + i) * .1); g.drawImage(bals[k], -45 * z, -50 * z, 90 * z, 112 * z); g.restore(); };
      const drawCrane = g => {
        const y = TY - cam.craneLift, top = y - 26, n = Math.ceil((PAD + 40 - top) / 108); api.shadow(g, MAST, 902, 110, 18, .4); R(g, MAST - 84, 868, 168, 32, 8, '#8f9cb8'); R(g, MAST - 84, 864, 168, 24, 8, G(g, 0, 864, 0, 888, ['#dfe6f2', '#b3bfd6']));
        const yb = cam.cy + H / 2 / cam.z + 80; for (let i = 0; i < n; i++) { const q = top + i * 108; if (q > yb) break; const h = Math.min(112, 872 - q); if (h > 4) g.drawImage(mastT, 0, 0, mastT.width, mastT.height * h / 112, MAST - 55, q, 110, h); }
      };
      const drawElevator = g => { const u = smooth(el.u); if (u <= .01 && !el.on) return; const y = lerp(cam.cy + (H / 2 + 60) / cam.z + (el.on ? (el.on.roof ? RH : BH) + 40 : 60), TY - cam.craneLift + L0 - 46 + BH / 2 + 16, u); /* 出はじめは、いつも画面の下の外 */ A.rod(g, HOME - 40, y + 20, MAST - 34, y + 104, 11, '#8f9cb8'); R(g, HOME - 148, y + 4, 300, 18, 7, '#a8683f'); R(g, HOME - 148, y, 300, 15, 6, G(g, 0, y, 0, y + 15, ['#ffdca6', '#dda667'])); A.rod(g, HOME + 150, y + 10, MAST - 30, y + 10, 12); for (const x of [-140, 144]) A.rod(g, HOME + x, y + 2, HOME + x, y - 26, 8); if (el.on) { g.save(); g.translate(HOME, y); drawBlock(g, el.on, t); g.restore(); } };
      const drawJib = g => {
        const y = TY - cam.craneLift - 22; g.drawImage(jib, MAST + JX, y - 150, 1440, 190);
        if (moodA > .02) for (let i = 0; i < 14; i++) { const x = 150 + i * 74; api.glow(g, x, y + 12, 26, ['#ffe58a', '#ff9db6', '#8fd6e8'][i % 3], moodA * (.6 + .4 * Math.sin(t * 3 + i))); }
        for (let i = 0; i < 14; i++) E(g, 150 + i * 74, y + 12, 5, 6, ['#ffe58a', '#ffa9bd', '#a6e4f2'][i % 3]);
        // トロリー・ロープ・フック
        const [hx, hy] = hookAt(), wx = cr.x; A.rod(g, wx - 34, y + 6, wx + 34, y + 6, 18, '#ef6a4c'); for (const d of [-22, 22]) { E(g, wx + d, y - 4, 9, 9, '#5a5f7c'); E(g, wx + d, y - 4, 4, 4, '#dfe6f2'); }
        g.strokeStyle = '#5a5268'; g.lineWidth = 3.4; g.beginPath(); for (const d of [-9, 9]) { g.moveTo(wx + d, y + 12); g.lineTo(hx + d * .9, hy - 26); } g.stroke();
        const p = load ? loadAt() : null; if (load) { const b = load, c = Math.cos(cr.pa), s = Math.sin(cr.pa), at = (x, q) => [hx + x * c + q * s, hy - x * s + q * c]; g.strokeStyle = '#8a5a3c'; g.lineWidth = 4.5; g.lineCap = 'round'; const w = b.roof ? 132 : 104, q = b.roof ? 194 : HK - BH / 2; g.beginPath(); for (const d of [-w, w]) { g.moveTo(hx, hy + 6); g.lineTo(...at(d, q)); } g.stroke(); }
        g.save(); g.translate(hx, hy); g.rotate(-cr.th); api.block(g, -21, -34, 42, 32, 9, '#ffc53d'); E(g, 0, -18, 8, 8, '#5a5f7c'); E(g, 0, -18, 3.5, 3.5, '#dfe6f2'); g.strokeStyle = '#5a5f7c'; g.lineWidth = 6; g.beginPath(); g.arc(0, 8, 9, -Math.PI * .5, Math.PI * .75); g.stroke(); g.restore();
        if (load) { const b = load; g.save(); g.translate(p[0], p[1]); g.rotate(-cr.pa); const k = cr.squeeze.v; g.scale(1 + k * .4, 1 - k * .5); g.translate(0, b.roof ? 86 : BH / 2); drawBlock(g, b, t); g.restore(); }
      };
      const drawCab = g => { const y = TY - cam.craneLift + 2, [lx, ly] = load ? loadAt() : [cr.x, y + 200], j = clamp(poro.joy, 0, 1); g.drawImage(cabB, MAST - 75, y, 150, 150); g.save(); g.beginPath(); g.rect(MAST - 47, y - 12, 94, 110); g.clip(); api.buddy(g, { x: MAST, y: y + 101 - poro.hop.v * 4, s: .86, lookX: (lx - MAST) / 260, lookY: (ly - y - 60) / 220, joy: j, blink: t % 3.9 < .12, t }); g.restore(); g.drawImage(cabF, MAST - 75, y, 150, 150); };
      const drawSite = g => {
        for (const [x, y, s, i] of [[-560, 884, 1.2, 0], [-380, 862, .95, 1], [-760, 900, 1.35, 1], [1660, 870, 1.05, 1], [1800, 896, 1.3, 0], [1980, 880, 1.1, 1], [1440, 850, .85, 0], [-210, 850, .8, 0]]) g.drawImage(bigTrees[i], x - 95 * s, y - 196 * s, 190 * s, 210 * s);
        if (cam.z < .999) { g.fillStyle = '#63b355'; g.fillRect(GX - 300, GY + GH - 12, GW + 600, 464); } g.drawImage(land0, GX, GY, GW, GH); g.drawImage(scaffold, -132, 546, 280, 330);
        // 洗たく物
        const y0 = 700; S(g, '#a8683f', 7, 1330, 838, 1330, y0 - 14); S(g, '#a8683f', 7, 1560, 838, 1560, y0 - 14); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(1330, y0 - 8); g.quadraticCurveTo(1445, y0 + 16, 1560, y0 - 8); g.stroke(); ['#ff9db6', '#fffaf0', '#8fd6e8', '#ffd35c'].forEach((c, i) => { const x = 1352 + i * 50, w = Math.sin(t * 2.1 + i * .8) * 7 + laundry.v * 60, yy = y0 + 1 + Math.sin((i + .7) / 4 * 3.1) * 5; g.fillStyle = G(g, x, 0, x + 40, 0, [tone(c, .3), c, tone(c, -.12)]); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 40, yy); g.quadraticCurveTo(x + 42 + w * .4, yy + 28, x + 38 + w, yy + 56); g.quadraticCurveTo(x + 20 + w, yy + 50, x + 1 + w, yy + 56); g.quadraticCurveTo(x - 1 + w * .4, yy + 28, x, yy); g.fill(); });
      };
      const drawDigger = g => { const x = 1312, y = 1006, a = Math.sin(t * .9 + digger.k), b = Math.cos(t * .9 + digger.k), c = '#ff9a3c'; g.save(); g.translate(x, y); api.shadow(g, 0, 0, 76, 12, .4); R(g, -52, -26, 104, 26, 13, '#4d5470'); for (let i = 0; i < 4; i++) { E(g, -36 + i * 24, -13, 8.5, 8.5, '#8a93b4'); E(g, -36 + i * 24, -13, 3.5, 3.5, '#dfe6f2'); } g.translate(0, -28 - Math.abs(b) * 1.5); api.block(g, -46, -34, 92, 34, 9, c); api.block(g, 2, -78, 44, 48, 8, tone(c, .15)); R(g, 9, -71, 30, 28, 5, '#c9f0fb'); E(g, 24, -53, 10, 9, '#ffdc68'); E(g, 20, -55, 1.6, 1.8, '#46303a'); E(g, 27, -55, 1.6, 1.8, '#46303a'); E(g, 23, -51, 4.5, 2.4, '#f39a4a'); const ex = -66 + a * 14, ey = -70 + b * 8, bx = -104 + a * 16, by = -10 + b * 20; A.rod(g, -34, -22, ex, ey, 14, c); A.rod(g, ex, ey, bx, by, 12, c); g.translate(bx, by); g.rotate(a * .5); g.fillStyle = '#6a7396'; g.beginPath(); g.moveTo(-18, -4); g.lineTo(16, -8); g.quadraticCurveTo(18, 22, -6, 22); g.closePath(); g.fill(); if (a > -.3) E(g, 0, -6, 15, 7, '#eec07a'); g.restore(); };
      const drawCrowd = g => { const [lx, ly] = load ? loadAt() : fin ? [fin.x, 300] : [cr.x, 400]; for (const f of crowd) { api.shadow(g, f.x, f.y, 40 * f.s, 9 * f.s, .35); const j = f.j, i = 1 - j, vx = clamp((lx - f.x) / 330, -1, 1) * i, vy = clamp((ly - f.y) / 420, -1, 1) * i; if (j > .97) pal(g, f.k, f.x, f.y - f.hop, f.s, t + f.i); else api.friend(g, f.k, { x: f.x, y: f.y - f.hop, s: f.s, joy: j, lookX: vx, lookY: vy, blink: (t + f.i * 1.3) % 3.8 < .12, t: t + f.i }); g.save(); g.translate(f.x + 1, f.y - f.hop - 2 * j - 88 * f.s); g.rotate(vx * .06); g.scale(f.s, f.s); g.drawImage(hat(f.c), -40, -34, 80, 52); g.restore(); } };
      const drawBeam = g => { if (cr.ph !== 'drag' && cr.ph !== 'lower') return; const p = cr.plan; if (!p || !load) return; const [lx, ly] = loadAt(), y0 = ly + 60, y1 = p.y, a = cr.ph === 'drag' ? .5 : .32; if (y1 - y0 > 10) { const q = G(g, 0, y0, 0, y1, ['rgba(255,250,200,0)', `rgba(255,246,180,${a})`]); g.fillStyle = q; g.beginPath(); g.moveTo(lx - 104, y0); g.lineTo(lx + 104, y0); g.lineTo(p.x + 124, y1); g.lineTo(p.x - 124, y1); g.fill(); } g.save(); g.translate(p.x, y1 - 4); g.scale(1, .16); api.glow(g, 0, 0, 165, '#fff2a0', .75 + .2 * Math.sin(t * 6)); g.restore(); };
const SLC = [['#c23f5c', '#ff6f86', '#ffb3bf', '#ffd9de'], ['#c9861a', '#ffc83d', '#ffe392', '#fff3c9'], ['#2a8f9c', '#45bfd2', '#a5e8f0', '#dcf8fb']];
      const slideShape = (g, p, n, C) => { const line = (c, w, dy) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < n; i += 2) g.lineTo(p[i][0], p[i][1] + dy); g.lineTo(p[n][0], p[n][1] + dy); g.stroke(); }; line(C[0], 56, 5); line(C[1], 52, 0); line(C[2], 34, 2); line(C[3], 9, -11); line('rgba(255,255,255,.75)', 4, -23); };
      const drawSlide = (g, f) => { if (f.slide <= 0) return; const nf = easeOut(f.slide) * f.k * 40, n = Math.floor(nf); g.save(); g.translate(0, PAD); for (const d of f.both ? [-f.dir, f.dir] : [f.dir]) { const p = slidePts(f.c, f.n, d, f.n * 62); if (n > 1) { for (let i = 6; i <= n; i += 11) if (i < 40 && f.c.list.every(b => Math.abs(b.x - p[i][0]) > 150)) A.rod(g, p[i][0], p[i][1], p[i][0], lerp(p[i][1], 6, clamp((nf - i) / 7, 0, 1)), 11, '#8fa3c4'); slideShape(g, p, n, SLC[(f.hue + (d === f.dir ? 0 : 1)) % 3]); }
          for (let i = f.riders.length - 1; i >= 0; i--) { const r = f.riders[i]; if (r.d !== d) continue; const q = r.u * 40, k = Math.min(39, Math.floor(q)), z = q - k, x = lerp(p[k][0], p[k + 1][0], z), y = lerp(p[k][1], p[k + 1][1], z), a = Math.atan2(p[k + 1][1] - p[k][1], p[k + 1][0] - p[k][0]); pal(g, r.who, x + (r.u >= 1 ? d * (30 + r.at * 84) : 0), y + 10 - r.hop * .4, .95 * Math.max(.01, f.k), t + i, r.u < 1 ? (d > 0 ? a * .4 : (a - Math.PI * Math.sign(a)) * .4) : 0); } } g.restore(); };
      const drawGarland = (g, f) => { const u = easeOut(f.garland) * f.k; if (u <= .01) return; const b = topOf(f.c), x0 = b.x, y0 = PAD - f.n * BH - 150, C = ['#ff6b6b', '#ffd447', '#53c3d8', '#7ed06b', '#c480e8', '#ff9f45']; for (const d of [-1, 1]) { const x1 = x0 + d * (560 + f.n * 34), y1 = PAD - 120, N = 14, pt = k => { const s = k * u; return [lerp(x0, x1, s), lerp(y0, y1, s) + Math.sin(s * Math.PI) * (190 + Math.sin(t * 1.3 + d) * 12)]; }; g.strokeStyle = '#fffaf0'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= N; i++) g.lineTo(...pt(i / N)); g.stroke(); for (let i = 1; i < N; i++) { const q = pt(i / N), w = Math.sin(t * 4 + i) * 5; P(g, C[(i + (d > 0 ? 3 : 0)) % 6], q[0] - 19, q[1], q[0] + 19, q[1], q[0] + w, q[1] + 40); } } };
      const townLights = g => { // 夕ぐれ・夜の窓明かり
        if (moodA <= .02 || mood === 2) return; g.save(); layerAt(g, .45); const k = moodA * (mood === 1 ? 1 : .75); for (const [x, y, s] of winGlow) { api.glow(g, x, y, 24 * s + 5, '#ffb84a', k * .55); g.globalAlpha = k; g.fillStyle = '#ffe48f'; g.fillRect(x - 6 * s, y - 6 * s, 12 * s, 12 * s); g.globalAlpha = 1; } drawTown(g, k); for (const e of town) if (e.on > .02) for (let i = 0; i < e.n; i++) api.glow(g, e.x, e.y - (i * BH + 90) * e.s, (170 + e.fl * 190) * e.s, '#ffb84a', k * e.on * (.32 + e.fl * .28)); g.restore();
      };
      const flyAt = (g, f, d) => { const u = smooth(f.u), [x0, y0] = toScreen(f.c.x, PAD - f.up), [x1, y1] = midScreen(f.s[0], f.s[1]), m = midCam(.45), s = lerp(cam.z, f.s[2] * m.z, u); g.save(); g.translate(lerp(x0, x1 - f.ox * f.s[2] * m.z, u), lerp(y0, y1, u) - Math.sin(f.u * Math.PI) * 190); g.scale(s, s); g.rotate(Math.sin(f.u * Math.PI * 2) * .1); d(); g.restore(); };
      const towerLights = g => { if (moodA <= .02 || mood === 2) return; const k = moodA * (mood === 1 ? 1 : .75);
        for (const c of cols) { const f = fly.find(f => f.c === c && f.delay <= 0), d = () => { for (let i = 0; i < c.list.length; i++) { const b = c.list[i]; if (b.light) api.glow(g, b.x - c.x, -i * BH - (b.roof ? 60 : 92), b.roof ? 150 : 250, '#ffb84a', k * .2); } }; if (f) flyAt(g, f, d); else { g.save(); near(g); g.translate(c.x, PAD - (c.up || 0)); d(); g.restore(); } }
      };

      /* ---- さわった所の小さな反応 ---- */
const poke = (x, y) => { // 世界座標
        for (const c of cols) for (let i = c.list.length - 1; i >= 0; i--) { const b = c.list[i], y0 = PAD - i * BH; if (Math.abs(x - b.x) < 146 && y < y0 + 6 && y > y0 - (b.roof ? 150 : BH)) { if (!c.done && down) down.at = topOf(c).x; b.joy = 1.5; b.sq.kick(2.4); c.sw.kick(clamp((b.x - x) / 128, -1, 1) * .3); sfx.note('marimba', [0, 2, 3, 5, 7, 8][i % 6], { vol: .18 }); sfx.fx('pop', { vol: .5, deg: i }); if (!b.roof) rise(b.k, b.x, y0 - BH + 30); else burst(b.x, y0 - 90, 8, ['#ffd35c', '#ffffff'], 'star', 200); return true; } }
        for (const f of crowd) if (Math.abs(x - f.x) < 62 && y < f.y + 24 && y > f.y - 140) { f.joy = 1.6; f.hv = 330; sfx.fx('giggle', { vol: .8, deg: f.i * 2 }); burst(f.x, f.y - 120, 6, ['#ff9db6', '#ffd35c'], 'heart', 130, { r: 9 }); return true; }
        const cy = TY - cam.craneLift; if (Math.abs(x - MAST) < 84 && y > cy - 30 && y < cy + 170) { poro.joy = 1.8; poro.hop.kick(9); sfx.note('flute', 5, { vol: .12, dur: .22 }); sfx.note('flute', 7, { vol: .12, dur: .3, delay: .16 }); burst(MAST, cy + 30, 7, ['#ffd35c', '#ffffff', '#ff9db6'], 'star', 190, { r: 8 }); return true; }
        if (Math.abs(x - 1310) < 110 && y > 880) { digger.k += 1.4; sfx.fx('crumble', { vol: .7 }); for (let i = 0; i < 10; i++) motes.add({ x: 1230 + api.range(-20, 20), y: 970, vx: api.range(-150, 90), vy: api.range(-330, -140), g: 800, r: api.range(4, 9), color: api.pick(['#f6d79c', '#dcaa66']), life: .8 }); return true; }
        return false;
      };
      // 置き場所の台や、作りかけの塔をつつくと、荷がそこへ動いて下りる（次の荷を待つ間なら、来てすぐ下りる）
      const call = x => { cr.amp = Math.min(cr.amp, .3); drop(aim(clamp(x, 160, 1090))); cr.soft = true; };
      const touch = (sx, sy) => {
        const [x, y] = toWorld(sx, sy); motes.add({ x, y, r: 62 / cam.z, kind: 'ring', color: '#ffffff', life: .45 }); if (down && y > 800 && y < 872 && x > 34 && x < 984) down.at = x; if (poke(x, y)) return;
        for (const e of town) { const [ex, ey] = midScreen(e.x, e.y); if (Math.abs(sx - ex) < 62 && sy < ey + 20 && sy > ey - e.h * e.s - 10) { e.b.kick(6); [0, 2, 4].forEach((q, i) => sfx.note('musicbox', q + 3, { vol: .1, delay: i * .07 })); burst(x, y, 7, ['#ffd35c', '#ffffff', '#ff9db6'], 'star', 150, { r: 7 }); return; } }
        for (const c of cloudL) { const m = midCam(c.f), x0 = ((c.x + t * c.v + 950) % 3000 + 3000) % 3000 - 810, cx = (x0 - m.x) * m.z + W / 2, cy = (c.y - m.y) * m.z + H / 2; if (Math.abs(sx - cx) < 130 * c.s && Math.abs(sy - cy) < 70 * c.s) { c.b.kick(7); c.nap = 2; sfx.fx(c.who ? 'giggle' : 'drop', { vol: .7, deg: c.who ? 0 : -3 }); for (let i = 0; i < 8; i++) motes.add({ x: x + api.range(-50, 50), y: y + 20, vy: api.range(20, 90), g: 420, r: api.range(5, 8), kind: 'drop', color: '#8fd6ff', life: .8 }); return; } }
        const pad = y > 800 && x > 34 && x < 984; if (y > 838 || pad) { const d = pad || Math.pow((x - 620) / 740, 2) + Math.pow((y - 912) / 88, 2) < 1; if (d) { if (down) down.at = x; dust(x, y, 16, 9); sfx.fx('rub', { vol: .8 }); } else { sfx.fx('pop', { vol: .6, deg: 5 }); } burst(x, y, d ? 5 : 9, d ? ['#f6d79c', '#dcaa66'] : ['#ff9db6', '#ffd35c', '#ffffff', '#8fd066'], d ? 'dot' : 'petal', 190, { r: 8, g: 520 }); return; }
        const up = open().find(c => Math.abs(x - topOf(c).x) < 150 && y < topY(c)); if (up && down) down.at = topOf(up).x; // 塔のすぐ上の空も、塔のうち
        // 空や丘: 風がふいて、つり荷がゆれる
        const d = Math.sign(cr.x - x) || 1; cr.om += d * .9; laundry.kick(d * 2); sfx.fx('whoosh', { vol: .55 }); for (let i = 0; i < 9; i++) motes.add({ x: x + api.range(-30, 30), y: y + api.range(-26, 26), vx: d * api.range(140, 380), vy: api.range(-60, 20), drag: 1.3, r: api.range(7, 12), kind: i % 3 ? 'leaf' : 'petal', color: api.pick(['#8fd066', '#6cbb5a', '#ff9db6', '#ffd35c']), life: api.range(.7, 1.3), spin: api.range(-5, 5), sway: 50, rot: i });
      };

      for (const r of Array.isArray(memo.town) ? memo.town.slice(-SLOT.length) : []) { const e = build(r); if (e && !town.some(q => q.k === e.k)) { recs.push(r); town.push(e); } } town.sort((a, b) => a.y - b.y); if (town.length && !(placed > 0)) placed = town.length;
      return {
        update(dt) {
          t += dt; for (let i = 0; i < queue.length; i++) { const q = queue[i]; q.s -= dt; if (q.s <= 0) { queue.splice(i--, 1); q.f(); } }
          stepCrane(dt); if (fin) stepFin(dt); stepAir(dt); for (const c of cols) { c.sw.step(dt); for (const b of c.list) stepBlock(b, dt); }
          for (let i = 0; i < fly.length; i++) { const f = fly[i]; if (f.delay > 0) { f.delay -= dt; continue; } f.u += dt / .95; if (f.u >= 1) { fly.splice(i--, 1); settle(f); } }
          for (const f of crowd) { f.joy = Math.max(0, f.joy - dt); f.j += (clamp(f.joy, 0, 1) - f.j) * Math.min(1, dt * 13); if (f.joy > 1 && !f.hv && !f.hop) f.hv = 210; if (f.hv || f.hop > 0) { f.hop += f.hv * dt; f.hv -= 1100 * dt; if (f.hop <= 0) { f.hop = 0; f.hv = 0; } } }
          poro.joy = Math.max(0, poro.joy - dt); poro.hop.step(dt); laundry.step(dt); for (let i = town.length - 1; i >= 0; i--) { const e = town[i]; e.b.step(dt); if (e.gone) { e.a = Math.max(0, (e.a ?? 1) - dt / .4); if (e.a <= 0) { e.img.width = e.img.height = 1; town.splice(i, 1); } } else if (e.c && (e.a += dt / .4) >= 1) { e.a = 1; e.c = null; } } for (const c of cloudL) { c.b.step(dt); c.nap = Math.max(0, c.nap - dt); c.nj += ((c.nap > 0 ? 1 : 0) - c.nj) * Math.min(1, dt * 14); } motes.update(dt);
          // 視点
          const inFin = fin && !fin.out, hi = Math.max(0, 596 - highest()); let lg = inFin ? cam.craneLift : hi; if (cr.ph === 'lower' && cr.plan) lg = Math.min(hi, Math.max(0, 850 - cr.plan.y)); const want = inFin || (fin && fin.out) ? cam.craneLift : hi;
          const pull = (v, vel, to, w) => { vel += ((to - v) * w * w - vel * 2 * w) * dt; return [v + vel * dt, vel]; };[cam.craneLift, cam.clv] = pull(cam.craneLift, cam.clv, fin ? (fin.out ? 0 : fin.show === 'fly' && fin.sparked ? fin.up0 : cam.craneLift) : want, fin && !fin.out ? 2.6 : 4.2);[cam.lift, cam.lv] = pull(cam.lift, cam.lv, fin && fin.out ? 0 : lg, 4.4);
          cam.zu = clamp(cam.zu + (inFin && fin.t > .5 ? dt / 1.55 : -dt / 1.05), 0, 1); const zu = smooth(cam.zu); if (fin) { const q = fin.show; cam.fz = clamp(802 / (fin.n * BH + (q === 'fly' ? 640 : 425)), .6, q === 'fest' ? .6 : q === 'wheel' ? .72 : .84); cam.fx = q === 'fest' ? lerp(W / 2, fin.x, .3) : lerp(W / 2, fin.x, .55) + (q === 'slide' && !fin.both ? fin.dir * 50 : 0); cam.fx = clamp(cam.fx, GX + 926 / cam.fz, GX + GW - 926 / cam.fz); cam.fy = PAD - 350 / cam.fz; }
          cam.z = lerp(1, cam.fz || 1, zu); cam.x = lerp(W / 2, cam.fx || W / 2, zu); cam.cy = lerp(H / 2 - cam.lift, cam.fy || H / 2, zu);
          moodA = clamp(moodA + (inFin && fin.t > .8 ? dt / 1.3 : -dt / 1.0), 0, 1); rainbowA = clamp(rainbowA + (inFin && mood === 2 && fin.t > 1.6 ? dt / 1.2 : -dt / .7), 0, 1);
          flock += dt; if (flock > 19) { flock = 0; flockY = api.range(-60, 160); }
        },
        draw(g) {
          drawSky(g); drawClouds(g, 0, .5);
          g.save(); layerAt(g, .2); g.drawImage(far, FX, FY, FW, FH); if (mood === 0 && moodA > .01) { g.globalAlpha = moodA; g.drawImage(farEve, FX, FY, FW, FH); g.globalAlpha = 1; } if (cam.craneLift > 200) { g.fillStyle = mix('#bfe5bb', '#e8cf9c', mood ? 0 : moodA); g.fillRect(FX, FY + FH - 3, FW, 150); } g.restore();
          { const m = midCam(.3), a = flock * 118; g.strokeStyle = moodA > .5 && mood === 1 ? '#dfe6ff' : '#ffffff'; g.lineWidth = 4.5; g.lineCap = 'round'; for (const b of birds) { const x = b.x + a + (W / 2 - m.x), y = b.y + flockY + Math.sin(t * 1.3 + b.i) * 8 + (H / 2 - m.y), w = Math.sin(t * 8 + b.i * 1.1) * 9; g.beginPath(); g.moveTo(x - 18, y - w); g.quadraticCurveTo(x - 7, y - 7, x, y); g.quadraticCurveTo(x + 7, y - 7, x + 18, y - w); g.stroke(); } }
          g.save(); layerAt(g, .45); g.drawImage(mid, HX, HY, HW2, HH); drawTown(g); g.restore();
          if (towers > 1) { const m = midCam(.4), x = ((amb.u * 17) % 2560) - 595, y = 372 + Math.sin(amb.u * .5) * 26; g.drawImage(ships[1], (x - m.x) * m.z + W / 2 - 58, (y - m.y) * m.z + H / 2 - 150, 116, 170); }
          drawClouds(g, .5, .9);
          const [lx, ly] = down ? toWorld(down.x, down.y) : load ? loadAt() : fin ? [fin.x, 200] : [cr.x, 400], look = [lx, ly];
          g.save(); near(g); const low = cam.cy + H / 2 / cam.z + 70; if (low > 540) drawSite(g); if (moodA > .01 && mood < 2) { g.restore(); tint(g, mood ? '#7f86e4' : '#ffc6b2', moodA * (mood ? .85 : .62)); drawMoon(g); townLights(g); g.save(); near(g); } if (fire.length) { g.restore(); drawFire(g); g.save(); near(g); } drawAir(g); drawCrane(g); drawElevator(g); if (fin && fin.garland && !fin.out) drawGarland(g, fin); drawBeam(g);
          for (const c of cols) { if (fly.some(f => f.c === c && f.delay <= 0)) continue; g.save(); g.translate(c.x, PAD - (c.up || 0)); drawCol(g, c, t + c.id, look); if (c.show === 2 && fin && fin.sparked) drawBunch(g, c, fin.t - fin.T1); g.restore(); }
          if (fin && !fin.out) drawSlide(g, fin); if (low > 560) { if (low > 860) drawDigger(g); drawCrowd(g); } drawJib(g); drawCab(g); g.restore();
          for (const f of fly) if (f.delay <= 0) flyAt(g, f, () => { drawCol(g, f.c, t + f.c.id, look); if (f.c.show === 2) drawBunch(g, f.c, 9); });
          if (moodA > .01 && mood < 2) { tint(g, mood ? '#b9b6ff' : '#ffe6d6', moodA * (mood ? .5 : .4)); towerLights(g); }
          g.save(); near(g); motes.draw(g); g.restore();
          const fa = clamp(1 - cam.zu * 3, 0, 1); if (fa > 0 && cam.lift < 190) { const d = cam.lift * 1.25; g.globalAlpha = fa; const w = Math.sin(t * 1.1) * .02; for (let i = 0; i < 2; i++) { g.save(); g.translate(i ? W + 120 : -120, H + 70 + d); g.transform(1, 0, w * (i ? -1 : 1), 1, 0, 0); g.drawImage(fore[i], i ? -420 : 0, -190, 420, 190); g.restore(); } g.globalAlpha = 1; }
        },
        down(p) {
          down = { x: p.x, y: p.y, want: false, far: 0 }; if (fin) { fin.taps++; const [x, y] = toWorld(p.x, p.y); touch(p.x, p.y); if (fire.length < 12) fire.push({ x0: p.x, y0: p.y, x: p.x, y: p.y, r: 130, t: .45, k: fin.taps % 5, rot: fin.taps }); burst(x, y, 12, ['#ffd35c', '#ff9db6', '#8fd6e8', '#b6e07a', '#ffffff'], 'star', 380, { r: 13 }); sfx.note('musicbox', 3 + fin.taps % 8, { vol: .13 }); return; }
          const [x, y] = toWorld(p.x, p.y); if (load && (cr.ph === 'hang')) { const [lx, ly] = loadAt(); if (Math.abs(x - lx) < 190 && y > ly - 190 && y < ly + 160) { grab(p.x, p.y); motes.add({ x, y, r: 84, kind: 'ring', color: '#fff3b0', life: .4 }); return; } }
          if (cr.ph === 'back' && Math.abs(x - HOME) < 200 && y > TY - cam.craneLift && y < TY - cam.craneLift + 480) { down.want = true; motes.add({ x, y, r: 84, kind: 'ring', color: '#fff3b0', life: .4 }); if (el.on) el.on.sq.kick(2); sfx.fx('pop', { vol: .7 }); return; }
          touch(p.x, p.y);
        },
        move(p) {
          if (!down) return; down.x = p.x; down.y = p.y; const far2 = down.far = Math.max(down.far, Math.hypot(p.x - p.sx, p.y - p.sy)); if (fin && far2 > 60 && fin.t > fin.T1 + 2.4) fin.end = Math.min(fin.end, fin.t + .4); if (cr.ph === 'drag' || fin) return; if (far2 > 34) { if (cr.ph === 'hang' && load) grab(p.x, p.y); else if (cr.ph === 'back') down.want = true; }
        },
        up(p) { if (!down) return; const tap = Math.max(down.far, Math.hypot(p.x - p.sx, p.y - p.sy)) < 26, at = down.at; down = null; if (!fin && tap && !p.cancelled) { if (at !== undefined && load && cr.ph === 'hang') { call(at); return; } if (at !== undefined && cr.ph === 'back') cr.wish = at; } if (!fin && !tap && (cr.ph === 'back' || cr.ph === 'lower')) cr.eager = true; if (cr.ph !== 'drag') return; if (tap) { cr.ph = 'hang'; cr.goal = cr.rest; const [lx] = loadAt(); cr.om += (Math.sign(lx - p.x) || -1) * 1.6; sfx.fx('whoosh', { vol: .6 }); if (!p.cancelled) nudge(); return; } release(); },
        hint() { if (fin && !fin.out && fin.t > fin.T1 + 1.2 && fin.end - fin.t > .6) { const [x, y] = toScreen(fin.x, PAD - fin.rise - BH * 1.5); return { path: [[x, y]], ms: 120 }; } if (cr.ph !== 'hang' || !load || fin || Math.abs(cr.x - cr.rest) > 60) return null; const [lx, ly] = loadAt(), a = toScreen(lx, ly), b = toScreen(target(), ly); return { path: [[a[0], a[1]], [lerp(a[0], b[0], .5), a[1] - 8], [b[0], b[1]]], ms: 920 }; },
        state() { return { ph: fin ? 'fin' : cr.ph, x: Math.round(cr.x), L: Math.round(cr.L), th: +cr.th.toFixed(3), load: load ? (load.roof ? 'roof' : load.k) : -1, cols: cols.map(c => c.list.map(b => [b.roof ? 9 : b.k, Math.round(b.x)])), town: town.length, towers, lift: Math.round(cam.lift), t: +t.toFixed(2) }; },
      };
    },
    thumb(g, t, k) {
      const A = art(k), { G, R, E, P, S } = A; g.fillStyle = G(g, 0, 0, 0, 210, ['#5fb8f0', '#bfe8fb', '#fff3cf']); g.fillRect(0, 0, 300, 210); E(g, 60, 214, 150, 50, '#9bd873'); E(g, 250, 218, 150, 46, '#7fc95f');
      k.cloud(g, 60 + Math.sin(t * .4) * 8, 74, .42); A.rod(g, 258, 212, 258, 20, 15); A.rod(g, 18, 34, 296, 34, 12); A.rod(g, 60, 34, 258, 12, 5); k.block(g, 234, 38, 48, 46, 9, '#ffc53d'); R(g, 241, 44, 34, 26, 6, '#d5f3ff'); E(g, 258, 62, 12, 11, '#f5b872'); E(g, 258, 54, 14, 8, '#8d5a37'); E(g, 253, 63, 1.8, 2.3, '#43291c'); E(g, 261, 63, 1.8, 2.3, '#43291c');
      k.shadow(g, 142, 206, 74, 9, .3); R(g, 82, 166, 114, 48, 6, G(g, 0, 166, 0, 210, ['#6db5f5', '#3e8edb'])); R(g, 92, 175, 94, 34, 5, G(g, 0, 175, 0, 209, ['#a5f0f2', '#3fa9e0'])); E(g, 132, 200, 24, 13, '#68b8f5'); E(g, 122, 198, 2.4, 3, '#2a3560'); E(g, 158, 191, 7, 4, '#3f8fe0', -.7); R(g, 76, 160, 126, 9, 4, '#a9d3f7');
      const a = Math.sin(t * 2.2) * .24, x = 138 + Math.sin(t * .7) * 14; E(g, x, 40, 9, 7, '#ef6a4c'); g.save(); g.translate(x, 42); g.rotate(-a); S(g, '#5a5268', 3, 0, 0, 0, 23); S(g, '#8a5a3c', 3, -38, 41, 0, 24, 38, 41); g.translate(0, 112); g.rotate(-a * .3); g.scale(.42, .42);
      P(g, '#ffe3ae', -112, -156, 112, -156, 112, -20, -112, -20); k.glow(g, 0, -90, 130, '#ffd97a', .8, false); P(g, '#d98f5e', -112, -44, 112, -44, 112, -20, -112, -20); k.friend(g, 'bear', { x: 0, y: -26, s: 1.12, joy: Math.sin(t * 1.1) > .2 ? 1 : 0, t, lookX: -a * 2 }); A.frame(g, '#f08a5d', null, false); g.restore();
    },
    gift(g, t, k) {
      const A = art(k), { R, E, P } = A; g.save(); g.scale(.345, .345); P(g, '#ffe9a0', -112, -156, 112, -156, 112, -20, -112, -20); k.glow(g, 0, -90, 150, '#ffb84a', .55 + .2 * Math.sin(t * 2), false); R(g, -8, -156, 16, 132, 2, '#f0a46a'); R(g, -112, -98, 224, 14, 2, '#f0a46a'); A.frame(g, '#f08a5d', null, false);
      g.translate(0, -BH); g.scale(.96, .72); A.ROOFS[0](g); g.restore();
    },
  });
})();
