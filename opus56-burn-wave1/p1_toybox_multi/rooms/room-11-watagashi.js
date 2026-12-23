(() => {
  // ざらめの色（もと・深い所・明るい所）
  const PAL = [
    { c: '#ff9cc6', d: '#ee5c9e', l: '#ffe6f0' }, { c: '#c3a0ff', d: '#8c62ea', l: '#f1e8ff' }, { c: '#86cdff', d: '#4796ee', l: '#e4f5ff' },
    { c: '#8be8c0', d: '#35bf94', l: '#e6fcf2' }, { c: '#ffdf74', d: '#f4a93c', l: '#fff9dc' },
    { c: '#fff3f0', d: '#dfaed4', l: '#ffffff' }, // 白（ごほうびの形の、おなか・帆・口もとだけに使う）
  ];
  const BX = 683, BY = 650, RX = 385, RY = 140, SY = 676;             // 機械の口（だ円）と、糸がふき出すまん中
  const NP = 9, NS = 104, NB = 31, DH = 13, FULL = 100, VFULL = 3.5e6, GN = 12;  // 糸の点・糸の本数・棒にそった太さの目盛り・満杯
  const HOME = { x: 683, y: 792 };
  const FACE = { bunny: '#fbf0ea', bear: '#cf9460', cat: '#93aed0', fox: '#f2954e', pig: '#f9bcc3', frog: '#8fd16c', elephant: '#a8bbdd', mouse: '#cbbfd8', panda: '#fdfaf4', sheep: '#f0c3ac', penguin: '#ffffff', duck: '#ffdc68' };

  /* ふくらむ形: 玉の集まり [x, y, 半径, ふくらむ順]。後ろから順に描く。y は下がプラス */
  const SHAPES = {
    sheep: { cls: 1, h: 330, L: [[-42, 166, 25, 3, 5], [42, 166, 25, 3, 5], [-104, 58, 48, 1], [104, 58, 48, 1], [-66, 104, 48, 1], [66, 104, 48, 1], [0, 120, 52, 1], [-104, -8, 50, 1], [104, -8, 50, 1], [0, 40, 108, 0], [-72, -66, 48, 2], [72, -66, 48, 2], [0, -92, 56, 2], [-38, -104, 40, 4], [40, -102, 38, 4], [0, -118, 34, 4]], face: [0, -14, 1.75], skin: 1 },
    bear: { cls: 1, h: 350, L: [[-86, 84, 32, 2], [86, 84, 32, 2], [0, 92, 78, 0], [-50, 156, 37, 3], [50, 156, 37, 3], [0, 100, 44, 3, 5], [-92, -122, 44, 4], [92, -122, 44, 4], [0, -46, 112, 1], [0, -14, 34, 1.4, 5]], face: [0, -52, 2], muzzle: 1, earIn: [[-94, -122], [94, -122]] },
    elephant: { cls: 1, h: 330, L: [[-52, 150, 38, 3], [52, 150, 38, 3], [0, 84, 80, 0], [-142, -44, 72, 2], [142, -44, 72, 2], [-126, 6, 48, 2], [126, 6, 48, 2], [0, -48, 100, 1], [0, 8, 33, 4, 5], [6, 44, 29, 4, 5], [24, 76, 26, 5, 5], [54, 92, 24, 5, 5], [82, 82, 20, 5, 5]], face: [0, -66, 1.8], ears: 1 },
    bunny: { cls: 2, h: 440, L: [[-44, -126, 34, 3], [44, -126, 34, 3], [-52, -170, 33, 4], [52, -170, 33, 4], [-58, -212, 27, 5], [58, -212, 27, 5], [-76, 96, 29, 2], [76, 96, 29, 2], [0, 112, 74, 0], [-44, 176, 36, 2], [44, 176, 36, 2], [0, 120, 42, 3, 5], [0, -24, 102, 1], [0, 6, 28, 1.4, 5]], face: [0, -32, 1.9], inner: 1, muzzle: 1 },
    swan: { cls: 2, h: 420, L: [[154, 48, 30, 4], [130, 82, 44, 3], [30, 128, 86, 0], [-46, 118, 70, 0], [92, 116, 62, 1], [-92, 60, 42, 1], [-108, 6, 38, 2], [-108, -50, 36, 2], [-94, -104, 37, 3], [-64, -152, 60, 4], [22, 94, 58, 2, 5], [70, 74, 48, 3, 5], [108, 50, 36, 4, 5]], face: [-70, -150, 1.3], beak: 1 },
    ship: { cls: 0, h: 350, L: [[-26, 14, 36, 2, 5], [-60, 18, 28, 2, 5], [-26, -32, 28, 3, 5], [-52, -14, 22, 3, 5], [-26, -72, 21, 4, 5], [34, 8, 44, 2, 5], [82, 14, 38, 2, 5], [122, 22, 28, 2, 5], [32, -48, 38, 3, 5], [74, -34, 32, 3, 5], [30, -100, 30, 4, 5], [58, -78, 25, 4, 5], [28, -140, 21, 5, 5], [-178, 62, 36, 1], [178, 62, 36, 1], [-130, 96, 54, 0], [130, 96, 54, 0], [-56, 116, 64, 0], [56, 116, 64, 0], [0, 112, 74, 0]], face: [0, 104, 1.8], flag: 1, tint: 1 }, // tint: 帆も巻いた色のまま、白くうすめる
    fish: { cls: 0, h: 270, L: [[202, -80, 28, 4], [170, -48, 40, 3], [202, 80, 28, 4], [170, 48, 40, 3], [128, 0, 38, 2], [-10, -112, 36, 4, 5], [28, -106, 32, 4, 5], [62, -86, 24, 4, 5], [70, 0, 70, 1], [-92, 4, 76, 1], [-10, 0, 104, 0], [24, 62, 30, 5, 5], [50, 74, 24, 5, 5]], face: [-74, -2, 1.9] },
  };
  const ORDER = [['ship', 'fish'], ['sheep', 'bear', 'elephant'], ['bunny', 'swan']];

  TOYBOX.room({
    id: '11', slug: 'watagashi', accent: '#f59ac0',
    create(api) {
      const { W, H, BLEED, TAU, clamp, lerp, smooth, easeOut, easeBack, mix, alpha, tone, sfx } = api;
      const sin = Math.sin, cos = Math.cos, abs = Math.abs, hyp = Math.hypot, floor = Math.floor;
      const seeded = api.mulberry(1107);

      /* ================= 焼いておく絵 ================= */
      // けば: 小さなわたのかたまり。左上が明るく、右下が深い。細い繊維がまるく流れる
      const TS = 160, tufts = PAL.map((P, pi) => [0, 1, 2, 3].map(v => api.layer(TS, TS, g => {
        const r = api.mulberry(pi * 31 + v * 7 + 3); g.translate(80, 80);
        const blob = (x, y, q, c, a) => { const m = g.createRadialGradient(x, y, 0, x, y, q); m.addColorStop(0, alpha(c, a)); m.addColorStop(.55, alpha(c, a * .55)); m.addColorStop(1, alpha(c, 0)); g.fillStyle = m; g.fillRect(x - q, y - q, q * 2, q * 2); };
        for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + r() * .5, d = 24 + r() * 19; blob(cos(a) * d, sin(a) * d, 17 + r() * 13, P.c, .7); }
        blob(0, 0, 56, P.c, 1); blob(0, 0, 44, P.c, 1); blob(20, 25, 34, P.d, .62); blob(26, 6, 26, P.d, .3); blob(-6, -8, 40, P.c, .8); blob(-12, -15, 38, P.l, .5);
        for (let i = 0; i < 7; i++) { const a = i * 2.4 + r(), d = 9 + i * 3.6 + r() * 5, x = cos(a) * d, y = sin(a) * d, q = 15 + r() * 7, up = (-x - y) / 60; blob(x + 6, y + 8, q, P.d, .34); blob(x, y, q * 1.05, P.c, .8); blob(x - 4, y - 5, q * .8, up > -.3 ? '#ffffff' : P.l, .34 + up * .3); }
        g.lineCap = 'round';
        for (let i = 0; i < 120; i++) { // まるく流れる繊維
          const d = 8 + Math.sqrt(r()) * 44, a = r() * TAU, sw = .3 + r() * .8, up = -(cos(a + sw / 2) + sin(a + sw / 2)) * .7, k = up + (r() - .5) * .8;
          g.strokeStyle = k > 0 ? alpha(k > .8 ? '#ffffff' : P.l, .08 + r() * .22) : alpha(P.d, .08 + r() * .2); g.lineWidth = .7 + r() * .9; g.beginPath(); g.ellipse((r() - .5) * 14, (r() - .5) * 14, d, d * (.7 + r() * .3), r() * .8 - .4, a, a + sw); g.stroke();
        }
        for (let i = 0; i < 64; i++) { const a = r() * TAU, d = 32 + r() * 14, e = d + 8 + r() * 15, b = a + (r() < .5 ? -1 : 1) * (.2 + r() * .3); g.strokeStyle = alpha(r() < .6 ? P.l : P.c, .25 + r() * .3); g.lineWidth = .7 + r() * .6; g.beginPath(); g.moveTo(cos(a) * d, sin(a) * d); g.quadraticCurveTo(cos(a) * e, sin(a) * e, cos(b) * (e + 2), sin(b) * (e + 2)); g.stroke(); }
      }, 1)));
      const tuft = (g, x, y, r, c, v, rot = 0, sx = 1) => { const im = tufts[c][v & 3], q = r * 1.5; if (rot || sx !== 1) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(sx, 1); g.drawImage(im, -q, -q, q * 2, q * 2); g.restore(); } else g.drawImage(im, x - q, y - q, q * 2, q * 2); };

      // ちぎれて飛ぶ、小さな雲のかけら
      const wisps = PAL.map((P, pi) => [0, 1].map(v => api.layer(120, 120, g => {
        const r = api.mulberry(pi * 13 + v * 5 + 400); g.translate(60, 60); const B = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r(), d = 12 + r() * 12; B.push([cos(a) * d * 1.25, sin(a) * d * .85, 13 + r() * 9]); } B.push([0, 0, 20]);
        const lay = (ox, oy, k, c, a) => { for (const [x, y, q] of B) { const m = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, q * k); m.addColorStop(0, alpha(c, a)); m.addColorStop(.6, alpha(c, a * .7)); m.addColorStop(1, alpha(c, 0)); g.fillStyle = m; g.fillRect(-60, -60, 120, 120); } };
        lay(0, 0, 1.2, P.c, .9); lay(4, 6, .8, P.d, .3); lay(-3, -4, .9, P.l, .7); g.lineCap = 'round'; for (let i = 0; i < 44; i++) { const a = r() * TAU, d = 8 + r() * 30, b = a + .3 + r() * .8; g.strokeStyle = alpha(r() < .7 ? P.l : P.c, .2 + r() * .3); g.lineWidth = .7 + r() * .6; g.beginPath(); g.ellipse(0, 0, d * 1.2, d * .85, 0, a, b); g.stroke(); }
      }, 1)));

      // 口の中でうずまく、うすい糸の膜（色ごと）
      const WS = 420, webs = PAL.map((P, pi) => api.layer(WS, WS, g => {
        const r = api.mulberry(91 + pi); g.translate(WS / 2, WS / 2); g.lineCap = 'round';
        const m = g.createRadialGradient(0, 0, 20, 0, 0, WS / 2); m.addColorStop(0, alpha(P.c, .5)); m.addColorStop(.4, alpha(P.c, .22)); m.addColorStop(.85, alpha(P.c, .16)); m.addColorStop(1, alpha(P.c, 0)); g.fillStyle = m; g.fillRect(-WS / 2, -WS / 2, WS, WS);
        for (let i = 0; i < 230; i++) { const d0 = 26 + r() * 160, a = r() * TAU, sw = .5 + r() * 1.6, d1 = Math.min(204, d0 + 14 + r() * 40); g.strokeStyle = alpha(r() < .4 ? '#ffffff' : P.l, .06 + r() * .2); g.lineWidth = .6 + r() * .9; g.beginPath(); for (let j = 0; j <= 8; j++) { const q = j / 8, d = lerp(d0, d1, q), b = a - q * sw; g.lineTo(cos(b) * d, sin(b) * d); } g.stroke(); }
      }, 1));

      // ごほうびのやわらかい光のすじ
const RS = 480, rays = api.layer(RS, RS, g => { g.translate(240, 240); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, w = i % 2 ? .09 : .17; for (let k = 1; k <= 6; k++) { const m = g.createRadialGradient(0, 0, 20, 0, 0, 236); m.addColorStop(0, 'rgba(255,232,190,0)'); m.addColorStop(.16, 'rgba(255,232,190,.15)'); m.addColorStop(.45, 'rgba(255,205,215,.075)'); m.addColorStop(1, 'rgba(255,190,230,0)'); g.fillStyle = m; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 238, a - w * k / 6, a + w * k / 6); g.fill(); } } }, 1);
      const halo = api.layer(256, 256, g => { const m = g.createRadialGradient(128, 128, 60, 128, 128, 126); m.addColorStop(0, 'rgba(255,236,240,0)'); m.addColorStop(.55, 'rgba(255,226,238,.28)'); m.addColorStop(.8, 'rgba(255,240,226,.75)'); m.addColorStop(.92, 'rgba(255,214,232,.3)'); m.addColorStop(1, 'rgba(255,214,232,0)'); g.fillStyle = m; g.fillRect(0, 0, 256, 256); }, 1), waves = [];

      // 遠くの雲の峰（夕方の色と、綿菓子色の夕焼けの色）
      const bank = [['rgba(255,206,212,.7)', 'rgba(238,162,202,.55)', 'rgba(210,130,196,.24)', 'rgba(200,120,196,0)'], ['rgba(255,250,236,.8)', 'rgba(255,220,214,.6)', 'rgba(255,186,206,.28)', 'rgba(255,170,200,0)']].map(C => api.layer(BLEED.w, 230, g => {
        g.translate(-BLEED.x, -310); const r = api.mulberry(771);
        for (const [cx, cy, n, z] of [[-120, 470, 20, 1], [120, 462, 16, .9], [410, 466, 20, 1], [600, 456, 28, 1.3], [850, 462, 20, 1.05], [1030, 468, 14, .8], [1220, 458, 26, 1.25], [1460, 466, 22, 1.1]]) for (let i = 0; i < n; i++) { const k0 = i / n, u = (r() + r() - 1) * (1 - k0 * .2), q = (22 + r() * 26) * z * (1 - abs(u) * .4), x = cx + u * 150 * z, y = cy - (1 - u * u) * 46 * z * (1 - k0) + 8; const m = g.createRadialGradient(x - q * .2, y - q * .45, 1, x, y, q * 1.15); m.addColorStop(0, C[0]); m.addColorStop(.5, C[1]); m.addColorStop(.8, C[2]); m.addColorStop(1, C[3]); g.fillStyle = m; g.beginPath(); g.arc(x, y, q * 1.15, 0, TAU); g.fill(); }
      }, 1));
      // 遠景: 山なみ・森・屋台の明かり・広場
      const MY = 330, MH = 560, mid = api.layer(BLEED.w, MH, g => {
        g.translate(-BLEED.x, -MY); const r = api.mulberry(77), x0 = BLEED.x, x1 = BLEED.x + BLEED.w;
        const ridge = (base, amp, f, ph, c0, c1) => { const m = g.createLinearGradient(0, base - amp, 0, base + 130); m.addColorStop(0, c0); m.addColorStop(1, c1); g.fillStyle = m; g.beginPath(); g.moveTo(x0, 1000); for (let x = x0; x <= x1 + 12; x += 12) g.lineTo(x, base + sin(x * f + ph) * amp * .6 + sin(x * f * 2.7 + ph * 2) * amp * .35 + sin(x * f * 6.1) * amp * .08); g.lineTo(x1 + 12, 1000); g.fill(); };
        ridge(488, 34, .0052, .6, '#7d62b4', '#c07cb4'); ridge(520, 26, .0083, 2.4, '#5f4a9f', '#9a62a8');
        // 森のもこもこ
        for (const [by, c, s] of [[566, '#4b3d90', 1], [596, '#3e3480', 1.25]]) for (let x = x0; x < x1; x += 26 * s) { const q = (20 + r() * 20) * s, y = by + r() * 12; const m = g.createRadialGradient(x - q * .3, y - q * .5, 2, x, y, q); m.addColorStop(0, tone(c, .2)); m.addColorStop(1, c); g.fillStyle = m; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }
        // 広場
        const m = g.createLinearGradient(0, 600, 0, 860); m.addColorStop(0, '#6b4a94'); m.addColorStop(.35, '#a8688f'); m.addColorStop(1, '#7a4a86'); g.fillStyle = m; g.fillRect(x0, 606, BLEED.w, 300); api.texture(g, 'sand', x0, 606, BLEED.w, 290, .5);
        for (const [x, y, q] of [[205, 668, 260], [1190, 690, 250], [-120, 690, 200], [1500, 690, 200]]) { const k = g.createRadialGradient(x, y, 4, x, y, q); k.addColorStop(0, 'rgba(255,214,140,.55)'); k.addColorStop(1, 'rgba(255,180,140,0)'); g.fillStyle = k; g.save(); g.translate(0, y * .68); g.scale(1, .32); g.fillRect(x - q, y - q, q * 2, q * 2); g.restore(); }
        // 屋台
        const stall = (x, y, s, a, b, thing) => {
          g.save(); g.translate(x, y); g.scale(s, s); api.shadow(g, 0, 4, 92, 13, .45, '#2a1c50');
          const lit = g.createLinearGradient(0, -92, 0, -20); lit.addColorStop(0, '#ffdf9a'); lit.addColorStop(1, '#f7a869'); g.fillStyle = lit; g.fillRect(-68, -96, 136, 78);
          for (let i = 0; i < 5; i++) thing(-48 + i * 24, -44, i);
          api.block(g, -76, -34, 152, 36, 5, '#b5714f', { lip: 3 }); g.fillStyle = 'rgba(255,240,214,.5)'; for (let i = 0; i < 6; i++) g.fillRect(-70 + i * 25, -30, 12, 28);
          for (const d of [-72, 66]) { g.fillStyle = '#7d4b50'; g.fillRect(d, -112, 7, 112); }
          for (let i = 0; i < 8; i++) { const u = -88 + i * 22; g.fillStyle = i % 2 ? a : b; g.beginPath(); g.moveTo(u * .86, -132); g.lineTo((u + 22) * .86, -132); g.lineTo(u + 22, -98); g.arc(u + 11, -98, 11, 0, Math.PI); g.fill(); }
          const sh = g.createLinearGradient(0, -132, 0, -86); sh.addColorStop(0, 'rgba(255,240,220,.4)'); sh.addColorStop(.6, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(90,40,110,.35)'); g.fillStyle = sh; g.fillRect(-88, -132, 176, 46); g.restore();
        };
        const apple = (x, y, i) => { g.strokeStyle = '#fff0d0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 20); g.stroke(); api.ball(g, x, y - 24, 9, i % 2 ? '#ff6f7d' : '#ff9d5c'); }, toy = (x, y, i) => { g.fillStyle = ['#7cc6ff', '#ffd35e', '#ff94b8', '#8fe0b8', '#c5a4ff'][i]; g.beginPath(); g.arc(x, y - 20, 10, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 3, y - 23, 3, 0, TAU); g.fill(); };
        stall(-150, 676, 1, '#5b8fe0', '#fdf1dc', toy); stall(52, 650, .82, '#ef6f86', '#fff2dd', apple); stall(1108, 652, .8, '#5b8fe0', '#fff2dd', toy); stall(1296, 672, 1, '#ef6f86', '#fff2dd', apple); stall(1500, 676, 1.05, '#f2b548', '#fff2dd', toy);
        // 奥行きのかすみ
        const z = g.createLinearGradient(0, 470, 0, 700); z.addColorStop(0, 'rgba(240,150,190,0)'); z.addColorStop(.6, 'rgba(236,140,180,.2)'); z.addColorStop(1, 'rgba(236,140,180,0)'); g.fillStyle = z; g.fillRect(x0, 470, BLEED.w, 230);
      });

      // やぐら（足もとまん中が 150,360）
      const yagura = api.layer(300, 380, g => {
        g.translate(150, 360); const post = (x0, y0, x1, y1, w, c) => { const m = g.createLinearGradient(x0 - w, 0, x0 + w, 0); m.addColorStop(0, tone(c, .3)); m.addColorStop(1, tone(c, -.28)); g.strokeStyle = m; g.lineWidth = w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
        for (const d of [-1, 1]) post(d * 50, 0, d * 44, -170, 9, '#8d4a52');
        for (const d of [-1, 1]) post(d * 84, 4, d * 70, -170, 12, '#c4605a');
        post(-80, -40, 72, -128, 7, '#a24f56'); post(80, -40, -72, -128, 7, '#b0565a'); post(-84, -28, 84, -28, 9, '#c4605a');
        // 紅白の幕
        for (let i = 0; i < 12; i++) { const u = -84 + i * 14; g.fillStyle = i % 2 ? '#f0657a' : '#fff4e6'; g.beginPath(); g.moveTo(u, -176); g.lineTo(u + 14, -176); g.lineTo(u + 14, -124 + (i % 3) * 2); g.quadraticCurveTo(u + 7, -116, u, -124 + ((i + 2) % 3) * 2); g.fill(); }
        const sh = g.createLinearGradient(-84, 0, 84, 0); sh.addColorStop(0, 'rgba(255,240,210,.35)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(70,30,100,.35)'); g.fillStyle = sh; g.fillRect(-84, -176, 168, 60);
        api.block(g, -96, -190, 192, 18, 5, '#cf7a55', { lip: 5 });
        for (const d of [-1, 1]) post(d * 78, -188, d * 78, -318, 9, '#c4605a');
        for (let i = 0; i < 9; i++) post(-76 + i * 19, -190, -76 + i * 19, -214, 4, '#e39a6a'); post(-84, -214, 84, -214, 7, '#d98058');
        // 屋根
        const rf = g.createLinearGradient(-110, -372, 60, -300); rf.addColorStop(0, '#7f8ff0'); rf.addColorStop(.5, '#4f58c0'); rf.addColorStop(1, '#343588'); g.fillStyle = rf; g.beginPath(); g.moveTo(-118, -306); g.quadraticCurveTo(-60, -322, -26, -356); g.lineTo(26, -356); g.quadraticCurveTo(60, -322, 118, -306); g.quadraticCurveTo(0, -296, -118, -306); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 2; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 5, -355); g.quadraticCurveTo(i * 11, -324, i * 21, -304); g.stroke(); }
        api.block(g, -32, -364, 64, 11, 5, '#f2c25a', { lip: 3 });
      });

      // カウンター（木の台）と、すその布
      const CY = 780, counter = api.layer(BLEED.w, BLEED.y + BLEED.h - CY, g => {
        g.translate(-BLEED.x, -CY); const x0 = BLEED.x, w = BLEED.w, b = BLEED.y + BLEED.h; const m = g.createLinearGradient(0, CY, 0, b); m.addColorStop(0, '#f0b98a'); m.addColorStop(.12, '#e2a074'); m.addColorStop(1, '#b36a5c'); g.fillStyle = m; g.fillRect(x0, CY + 10, w, b);
        for (const y of [852, 936, 1030]) { g.fillStyle = 'rgba(110,50,60,.3)'; g.fillRect(x0, y, w, 3); g.fillStyle = 'rgba(255,232,196,.35)'; g.fillRect(x0, y + 3, w, 2); }
        api.texture(g, 'wood', x0, CY + 10, w, b - CY, .95);
        const e = g.createLinearGradient(0, CY, 0, CY + 20); e.addColorStop(0, '#ffe0b4'); e.addColorStop(1, '#cf8a66'); g.fillStyle = e; api.rr(g, x0 - 20, CY, w + 40, 18, 8); g.fill();
        const lg = g.createRadialGradient(300, 780, 20, 420, 860, 620); lg.addColorStop(0, 'rgba(255,226,160,.42)'); lg.addColorStop(1, 'rgba(255,200,150,0)'); g.fillStyle = lg; g.fillRect(x0, CY, w, b); const dk = g.createLinearGradient(900, 0, x0 + w, 0); dk.addColorStop(0, 'rgba(84,36,96,0)'); dk.addColorStop(1, 'rgba(84,36,96,.34)'); g.fillStyle = dk; g.fillRect(900, CY, w, b);
        // しきもの
        g.save(); g.beginPath(); g.moveTo(262, 890); g.lineTo(1104, 890); g.lineTo(1170, 1090); g.lineTo(196, 1090); g.closePath(); g.save(); g.translate(5, 7); g.fillStyle = 'rgba(80,30,70,.3)'; g.fill(); g.restore(); g.clip(); g.fillStyle = '#5663c4'; g.fillRect(150, 880, 1080, 220);
        for (let i = -9; i <= 9; i++) { g.fillStyle = i % 2 ? '#f7a9c8' : '#fdeedd'; g.beginPath(); g.moveTo(683 + i * 50 - 13, 890); g.lineTo(683 + i * 50 + 13, 890); g.lineTo(683 + i * 58 + 15, 1090); g.lineTo(683 + i * 58 - 15, 1090); g.fill(); }
        api.texture(g, 'cloth', 150, 880, 1080, 220); const k = g.createLinearGradient(200, 890, 1100, 1090); k.addColorStop(0, 'rgba(255,240,210,.24)'); k.addColorStop(1, 'rgba(60,20,90,.3)'); g.fillStyle = k; g.fillRect(150, 880, 1080, 220); g.restore();
        api.shadow(g, BX + 22, 905, 380, 62, .55);
      });

      // 機械。奥と中（A）、手前のかべ（B）
      const MX = BX - 430, MW = 860, MT = 480, MHH = 470, el = (g, rx, ry, a0 = 0, a1 = TAU, cc = false, y = BY) => g.ellipse(BX, y, rx, ry, 0, a0, a1, cc);
      const rimGrad = g => { const m = g.createLinearGradient(BX - RX, BY - RY, BX + RX * .7, BY + RY); m.addColorStop(0, '#fff8ee'); m.addColorStop(.28, '#ffd9e4'); m.addColorStop(.5, '#f7a6c4'); m.addColorStop(.75, '#fff0ec'); m.addColorStop(1, '#c878ae'); return m; };
      const machA = api.layer(MW, MHH, g => {
        g.translate(-MX, -MT); g.fillStyle = '#a8588e'; g.beginPath(); el(g, RX + 22, RY + 12, 0, TAU, false, BY + 5); g.fill(); g.fillStyle = rimGrad(g); g.beginPath(); el(g, RX + 20, RY + 10); g.fill();
        g.save(); g.beginPath(); el(g, RX, RY); g.clip(); let m = g.createLinearGradient(0, BY - RY, 0, BY + RY); m.addColorStop(0, '#54428f'); m.addColorStop(.4, '#7a5aa8'); m.addColorStop(1, '#8c6ab4'); g.fillStyle = m; g.fillRect(BX - RX, BY - RY, RX * 2, RY * 2);
        for (let i = 0; i < 40; i++) { const a = Math.PI + (i + .5) / 40 * Math.PI, x = BX + cos(a) * RX, y = BY + sin(a) * RY; g.strokeStyle = i % 2 ? 'rgba(255,240,255,.1)' : 'rgba(40,20,90,.12)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); g.lineTo(BX + cos(a) * RX * .82, y + 74); g.stroke(); }
        m = g.createRadialGradient(BX, SY + 26, 20, BX, SY + 26, RX * .92); m.addColorStop(0, '#8a62b8'); m.addColorStop(.45, '#573d92'); m.addColorStop(1, '#3a2a72'); g.fillStyle = m; g.beginPath(); g.ellipse(BX, SY + 26, RX * .9, RY * .82, 0, 0, TAU); g.fill();
        g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.strokeStyle = `rgba(230,205,255,${.16 - i * .018})`; g.beginPath(); g.ellipse(BX, SY + 26, RX * .16 * i, RY * .146 * i, 0, 0, TAU); g.stroke(); }
        m = g.createLinearGradient(0, BY - RY, 0, BY - RY + 60); m.addColorStop(0, 'rgba(30,14,70,.55)'); m.addColorStop(1, 'rgba(30,14,70,0)'); g.fillStyle = m; g.fillRect(BX - RX, BY - RY, RX * 2, 60); g.restore();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); el(g, RX + 13, RY + 6, Math.PI * 1.06, Math.PI * 1.62); g.stroke();
      });
      const machB = api.layer(MW, MHH, g => {
        g.translate(-MX, -MT); const bw = 262, by = 880, L = BX - RX - 18, R = BX + RX + 18; const body = () => { g.beginPath(); g.moveTo(L, BY + 4); g.bezierCurveTo(L + 14, 770, BX - bw - 34, 800, BX - bw, by); g.ellipse(BX, by, bw, 46, 0, Math.PI, 0, true); g.bezierCurveTo(BX + bw + 34, 800, R - 14, 770, R, BY + 4); g.ellipse(BX, BY + 4, RX + 18, RY + 8, 0, 0, Math.PI, false); g.closePath(); };
        g.fillStyle = '#c3719f'; body(); g.fill(); g.save(); body(); g.clip(); let m = g.createLinearGradient(L, 0, R, 0); m.addColorStop(0, '#ff9cc2'); m.addColorStop(.3, '#ff8db9'); m.addColorStop(1, '#e06aa6'); g.fillStyle = m; g.fillRect(L, BY, R - L, 400);
        for (let i = -9; i <= 9; i += 2) { const a = i / 9.5 * Math.PI / 2, b = (i + 1) / 9.5 * Math.PI / 2; g.fillStyle = '#fff1e2'; g.beginPath(); g.moveTo(BX + sin(a) * (RX + 18), BY + cos(a) * RY); g.quadraticCurveTo(BX + sin(a) * (bw + 50), 840, BX + sin(a) * bw, by + 50); g.lineTo(BX + sin(b) * bw, by + 50); g.quadraticCurveTo(BX + sin(b) * (bw + 50), 840, BX + sin(b) * (RX + 18), BY + cos(b) * RY); g.fill(); }
        api.texture(g, 'paper', L, BY, R - L, 320, .5);
        m = g.createLinearGradient(L, 0, R, 0); m.addColorStop(0, 'rgba(120,40,110,.32)'); m.addColorStop(.14, 'rgba(255,255,255,.12)'); m.addColorStop(.28, 'rgba(255,255,255,.36)'); m.addColorStop(.45, 'rgba(255,255,255,0)'); m.addColorStop(1, 'rgba(104,34,120,.55)'); g.fillStyle = m; g.fillRect(L, BY, R - L, 320);
        m = g.createLinearGradient(0, 780, 0, 930); m.addColorStop(0, 'rgba(110,30,100,.32)'); m.addColorStop(.25, 'rgba(110,30,100,0)'); m.addColorStop(1, 'rgba(100,30,110,.34)'); g.fillStyle = m; g.fillRect(L, BY, R - L, 320); g.restore();
        // ふちの飾り布と、まん中の星
        for (const q of [1, 0]) for (let i = 0; i < 17; i++) { const a = Math.PI * (.045 + i / 17 * .91), b = a + Math.PI * .91 / 17, x0 = BX + cos(a) * (RX + 12), y0 = BY + 6 + sin(a) * (RY + 9), x1 = BX + cos(b) * (RX + 12), y1 = BY + 6 + sin(b) * (RY + 9), dn = 26 + 26 * sin((a + b) / 2); g.fillStyle = q ? 'rgba(110,30,100,.28)' : i % 2 ? '#fffaf0' : '#7f8ce8'; g.beginPath(); g.moveTo(x0, y0 + q * 7); g.bezierCurveTo(x0, y0 + dn + q * 7, x1, y1 + dn + q * 7, x1, y1 + q * 7); g.fill(); if (!q) { const l = g.createLinearGradient(0, (y0 + y1) / 2, 0, (y0 + y1) / 2 + dn); l.addColorStop(0, 'rgba(90,30,110,.35)'); l.addColorStop(.5, 'rgba(255,255,255,.12)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fill(); } }
        api.shadow(g, BX + 3, 862, 46, 40, .35, '#7a2a6a'); g.fillStyle = '#d98a3a'; api.starPath(g, BX, 860, 36, 0, 5, .56); g.fill(); const sg0 = g.createLinearGradient(BX - 30, 826, BX + 26, 890); sg0.addColorStop(0, '#fff6c8'); sg0.addColorStop(.5, '#ffd25e'); sg0.addColorStop(1, '#f3a63e'); g.fillStyle = sg0; api.starPath(g, BX, 857, 34, 0, 5, .56); g.fill();
        // 金の帯
        g.lineCap = 'butt'; for (const [o, w, c] of [[4, 17, '#b86f3c'], [0, 15, '#ffd071'], [-4, 4, '#fff3c4']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.ellipse(BX, by - 8 + o, bw + 4, 46, 0, .16, Math.PI - .16); g.stroke(); }
        // 口のふち（手前半分）
        g.save(); g.beginPath(); g.rect(MX, BY, MW, 400); g.clip(); g.fillStyle = '#b8649a'; g.beginPath(); el(g, RX + 22, RY + 17, 0, TAU); el(g, RX + 1, RY + 1, 0, TAU, true); g.fill('evenodd'); g.fillStyle = rimGrad(g); g.beginPath(); el(g, RX + 20, RY + 10); g.moveTo(BX + RX, BY); el(g, RX, RY, 0, TAU, true); g.fill('evenodd'); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.5; g.beginPath(); el(g, RX + 3, RY + 2, .15, 2.9); g.stroke(); g.restore();
      });

      // のれん1枚（2種）・ちょうちん
      const NW = 132, NH = 128, noren = [0, 1].map(k => api.layer(NW, NH, g => {
        g.beginPath(); g.moveTo(2, 0); g.lineTo(NW - 2, 0); g.lineTo(NW - 3, NH - 14); g.quadraticCurveTo(NW * .75, NH - 3, NW / 2, NH - 8); g.quadraticCurveTo(NW * .25, NH - 13, 3, NH - 6); g.closePath(); g.clip();
        g.fillStyle = k ? '#ff9fc4' : '#4a56b8'; g.fillRect(0, 0, NW, NH); g.fillStyle = k ? '#fff1e4' : '#ffe9ee'; for (let i = 0; i < 3; i++) g.fillRect(14 + i * 42, 0, 20, NH); g.fillStyle = k ? '#ef6fa2' : '#8b97ec'; for (let i = 0; i < 3; i++) { g.fillRect(9 + i * 42, 0, 2.5, NH); g.fillRect(36.5 + i * 42, 0, 2.5, NH); }
        api.texture(g, 'cloth', 0, 0, NW, NH, 1); let m = g.createLinearGradient(0, 0, NW, 0); m.addColorStop(0, 'rgba(50,20,90,.3)'); m.addColorStop(.25, 'rgba(255,255,255,.18)'); m.addColorStop(.6, 'rgba(50,20,90,.12)'); m.addColorStop(.8, 'rgba(255,255,255,.12)'); m.addColorStop(1, 'rgba(50,20,90,.32)'); g.fillStyle = m; g.fillRect(0, 0, NW, NH);
        m = g.createLinearGradient(0, 0, 0, NH); m.addColorStop(0, 'rgba(40,14,80,.5)'); m.addColorStop(.35, 'rgba(40,14,80,0)'); m.addColorStop(1, 'rgba(255,190,150,.22)'); g.fillStyle = m; g.fillRect(0, 0, NW, NH);
      }));
      const LC = ['#ff7f86', '#ffb35c', '#ff94bd'], lantern = LC.map((c, k) => api.layer(130, 170, g => { // つるす点が 65,8
        g.translate(65, 86); let m = g.createRadialGradient(-10, -6, 6, 0, 0, 62); m.addColorStop(0, '#fff6d2'); m.addColorStop(.4, mix(c, '#fff0b8', .5)); m.addColorStop(1, c); g.fillStyle = m; g.beginPath(); g.ellipse(0, 0, 56, 58, 0, 0, TAU); g.fill();
        g.save(); g.clip(); for (let i = -4; i <= 4; i++) { g.strokeStyle = alpha(tone(c, -.4), .3); g.lineWidth = 2; g.beginPath(); g.ellipse(0, i * 13, 58, 7, 0, 0, Math.PI); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, i * 13 + 2.5, 58, 7, 0, 0, Math.PI); g.stroke(); }
        g.fillStyle = alpha('#fffaf0', .92); if (k === 0) api.flower(g, 0, 3, 25, '#fff8ee', { core: '#ffb0c4' }); else { if (k === 1) api.starPath(g, 0, 2, 24, 0, 5, .55); else api.heartPath(g, 0, 2, 20); g.fill(); }
        m = g.createLinearGradient(-50, -30, 56, 40); m.addColorStop(0, 'rgba(255,255,255,.25)'); m.addColorStop(.5, 'rgba(255,255,255,0)'); m.addColorStop(1, 'rgba(120,20,90,.3)'); g.fillStyle = m; g.fillRect(-60, -60, 120, 120); g.restore();
        for (const y of [-62, 52]) api.block(g, -27, y, 54, 11, 4, '#6a4170', { lip: 2 }); g.strokeStyle = '#6a4170'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -62); g.lineTo(0, -80); g.stroke(); g.strokeStyle = '#ffd071'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 66); g.lineTo(0, 80); g.stroke();
      }));

      /* ================= 状態 ================= */
      const CS = 560, scratch = api.layer(CS, CS, null, 1), sg = scratch.getContext('2d');
      const TW = 620, treatCv = [0, 1].map(() => api.layer(TW, TW, null, 1)), CW = 260, cloudCv = Array.from({ length: 8 }, () => api.layer(CW, CW, null, 1));
      const motes = api.motes(150), behind = api.motes(40), fluffs = []; // 飛ぶけば
      const A = new Float32Array(NB), rad = new Float32Array(NB), tf = [], idx = [];
      const strands = Array.from({ length: NS }, () => ({ on: false, caught: false, a: 0, len: 1, r: 40, z: 50, w: 0, c: 0, age: 0, life: 5, k: 0, th: 0, h: 0, front: false, fl: 0, big: false, p: new Float32Array(NP * 2), q: new Float32Array(NP * 2) }));
      let t = 0, color = 0, potC = 0, baseC = 0, baseP = 0, baseK = 1, chosen = 0, prevColor = 0, webMix = 1, emit = 0, whirl = 1, nextAuto = 0, autoWait = 7, deposits = 0, made = 0, sunset = 0, sunsetTo = 0, flash = 0, cheerT = 0, beat = 0, drum = 0, dir = 1, noteN = 0, snowT = 0, headKick = api.spring(0, 260, 12);
      const wraps = []; const st = { mode: 'idle', t: 0, gx: HOME.x, gy: HOME.y, vx: 0, vy: 0, tx: HOME.x, ty: HOME.y, x: HOME.x, y: HOME.y - 120, cvx: 0, cvy: 0, spin: 0, om: 1.2, sp: 0, wind: 0, n: 0, fv: .5, yr: 600, Rm: 0, ext: 0, mid: 0, ox: 0, oy: 0, nib: null, fed: 0, cd: 0, shr: 0, shk: 1, s0: 0, s1: 0 }, sq = api.spring(0, 190, 9), glowS = api.spring(0, 60, 9), hist = [];
      const balls = [0, 1, 2, 3, 4].map(i => ({ c: [0, 4, 3, 2, 1][i], x: 683 + (i - 2) * 142, y: 958, s: api.spring(0, 260, 11), hop: -1, dur: .55, self: false, grow: 1 })), wave = { on: false, c: 0, x: 0, y: 0, r: 0 };
      const lamps = [{ x: 262, y: 96, k: 0 }, { x: 1108, y: 96, k: 1 }, { x: 1262, y: 92, k: 2 }].map(o => ({ ...o, a: api.spring(0, 26, 1.3), lit: 0 })), chime = { x: 410, y: 118, a: api.spring(0, 40, 1.4), next: 2.5 };
      // 糸電話のように下がる小さなちょうちん。綿菓子が大きくなるほど灯る
      const mini = []; for (const [x0, y0, x1, y1, n, sag] of [[205, 296, 640, 96, 6, 74], [760, 96, 1420, 320, 8, 96]]) for (let i = 1; i <= n; i++) { const u = i / (n + 1); mini.push({ x: lerp(x0, x1, u), y: lerp(y0, y1, u) + sin(u * Math.PI) * sag, c: PAL[(i * 2 + n) % 5].c, lit: 0, ph: i * 1.3 }); }
      const strings = [[205, 296, 640, 96, 74], [760, 96, 1420, 320, 96], [205, 296, -260, 210, 70], [1420, 320, 1900, 150, 60]];
      const stars = Array.from({ length: 46 }, () => ({ x: lerp(BLEED.x, BLEED.x + BLEED.w, seeded()), y: 60 + seeded() * 300, r: 1 + seeded() * 1.8, p: seeded() * 6 }));
      // 客の列・おどりの輪
      const QP = [[1202, 846, 2], [1304, 800, 1.5], [1122, 752, 1.12]], roster = ['bunny', 'bear', 'cat', 'fox', 'panda', 'elephant', 'penguin', 'sheep', 'frog', 'pig', 'duck', 'mouse']; let rosterI = 3;
      const mkCust = (kind, i) => ({ kind, x: QP[i][0] + (i ? 40 : 0), y: QP[i][1], s: QP[i][2], i, hop: api.spring(0, 180, 10), joy: 0, puff: 0, lean: 0, yum: 0, bit: -1, state: 'wait', t: 0, ph: i * 2.1 });
      const queue = [0, 1, 2].map(i => mkCust(roster[i], i)), dancers = ['mouse', 'duck', 'pig'].map((kind, i) => ({ kind, a: i / 3 * TAU, sc: null, in: 1, out: 0, hop: api.spring(0, 180, 10) }));
      const treats = [], clouds = [], sky = [], SLOT = [[496, 256], [902, 258], [1190, 340], [384, 410], [1012, 416], [578, 392]]; let cloudI = 0, gems = 0, gemV = 0;
      const poro = { joy: 0, throw: 0, hop: api.spring(0, 200, 10) }; let poke = 0; const log = []; // log: いままでに作った形の名前
      const hum = sfx.hold({ type: 'noise', kind: 'bandpass', f: 520, q: 1.2, vol: 0 }), wh = sfx.hold({ type: 'sine', f: 110, vol: 0 });
      sfx.ambience('fair', .55); sfx.ambience('night', .5);

      /* ================= 道具 ================= */
      let bag = null; const puffAt = (x, y, n, c, v = 160, s = 26, up = 0, r0 = 0) => { for (let i = 0; i < n; i++) { if (fluffs.length > 64) fluffs.shift(); const a = api.rand() * TAU, q = v * (.4 + api.rand() * .8); fluffs.push({ x: x + cos(a) * r0, y: y + sin(a) * r0, vx: cos(a) * q, vy: sin(a) * q - up, s: s * (.6 + api.rand() * .8), c: c < 0 ? (c < -1 && bag ? bag : hist.length ? hist : [color])[floor(api.rand() * (c < -1 && bag ? bag.length : hist.length || 1))] : c, v: floor(api.rand() * 4), rot: api.rand() * 6, t: 0, life: 1 + api.rand() * 1.1 }); } };
      const burst = (x, y, n, v, s, r0) => { puffAt(x, y, n, -2, v, s, 0, r0); for (let i = Math.max(0, fluffs.length - n); i < fluffs.length; i++) fluffs[i].bk = true; };
      const sparkle = (x, y, n, v, c, r0 = 0) => { for (let i = 0; i < n; i++) { const a = api.rand() * TAU, q = v * (.3 + api.rand()); motes.add({ x: x + cos(a) * r0, y: y + sin(a) * r0, vx: cos(a) * q, vy: sin(a) * q, r: 5 + api.rand() * 7, kind: 'spark', color: c || api.pick(['#ffe9a0', '#ffd0e4', '#cfeaff']), life: .5 + api.rand() * .7, drag: 2.4, spin: 2 }); } };
      const emitStrand = (c, r = 40) => { for (const s of strands) if (!s.on) { s.on = true; s.caught = false; s.a = api.rand() * TAU; s.len = .8 + api.rand() * 1.5; s.r = r; s.z = 34 + api.rand() * api.rand() * 150; s.w = api.rand() * 6; s.c = c; s.age = 0; s.life = 4.4 + api.rand() * 2.4; s.front = api.rand() < .22; s.fl = 0; s.big = false; s.k = 0; return s; } return null; };
      // 糸1本の形: まん中から外へひらく、ゆるい渦。棒が近いと吸いよせられて曲がる
      const shape = s => {
        const pull = st.mode === 'held' ? 1 : .35, P = s.p; for (let j = 0; j < NP; j++) {
          const q = j / (NP - 1), an = s.a - q * s.len, d = Math.max(34, s.r * (1 - .46 * q)), lift = Math.pow(d / 370, 1.7) * s.z + sin(an * 2 + s.w + t * 1.7) * 5; let x = BX + cos(an) * d, y = SY + sin(an) * d * .385 - lift;
          const dx = st.x - x, dy = st.y - y, D = hyp(dx, dy), R = st.Rm + 130; if (D < R && st.mode !== 'bloom') { const f = (1 - D / R); x += dx * f * f * .5 * pull; y += dy * f * f * .5 * pull; } P[j * 2] = x; P[j * 2 + 1] = y;
        }
      };
      const tuftR = (f, R) => (14 + R * .185 + st.Rm * .205) * f.s * (.6 + .4 * f.g);
      const radAt = h => { const u = clamp(h / DH + (NB - 1) / 2, 0, NB - 1.001), i = floor(u); return lerp(rad[i], rad[i + 1], u - i); };
      function measure() { let m = 0, lo = NB, hi = -1; for (let i = 0; i < NB; i++) { rad[i] = Math.sqrt(A[i]); if (rad[i] > m) m = rad[i]; } for (let i = 0; i < NB; i++) if (rad[i] > 14 + m * .12) { lo = Math.min(lo, i); hi = Math.max(hi, i); } st.Rm = m; st.ext = hi >= lo ? (hi - lo + 1) * DH : 0; st.mid = hi >= lo ? ((hi + lo) / 2 - (NB - 1) / 2) * DH : 0; }
      // 巻きついた1本ぶんを、棒の h の高さに太らせる
      function deposit(s) {
        if (st.n === 0) { baseC = baseP = s.c; baseK = 1; } else if (s.c !== baseC && baseK >= 1 && hist[hist.length - 1] === s.c && hist[hist.length - 2] === s.c) { baseP = baseC; baseC = s.c; baseK = 0; }
        const R0 = radAt(s.h), wf = lerp(.52, 1.34, smooth(st.fv / .84)), w = clamp((20 + R0) * wf, 16, 150), v0 = VFULL * Math.pow(st.n / FULL, 1.62), v1 = VFULL * Math.pow((st.n + 1) / FULL, 1.62), dv = v1 - v0;
        for (let i = 0; i < NB; i++) { const x = ((i - (NB - 1) / 2) * DH - s.h) / w; if (abs(x) < 1) A[i] += dv * (1 - x * x) * .75 / w; } for (let i = 1; i < NB - 1; i++) A[i] += (A[i - 1] + A[i + 1] - 2 * A[i]) * .03; measure();
        const hh = s.big ? clamp((api.rand() - .5) * 1.5, -.75, .75) : clamp((s.h + (api.rand() - .5) * w * 1.5 - st.mid) / Math.max(20, st.ext / 2), -.96, .96);
        tf.push({ u: hh, h: 0, th: (s.big && st.mode !== 'held' ? (api.rand() - .5) * 2.1 : -dir * (s.big ? .1 + api.rand() * 1.1 : .55 + api.rand() * .9)) - st.spin, f: .66 + api.rand() * .34, s: (.86 + api.rand() * .48) * (s.big ? 1.16 : 1), c: s.c, v: floor(api.rand() * 4), rot: (api.rand() - .5) * 1.1, g: 0, r: api.rand() + st.n * .003 + (s.big ? .3 : 0), top: true, n: deposits }); // 新しい綿は いちばん手前の面に出て、うらへ回った後は決まった重なりの順（r）に入る if (tf.length > 170) tf.shift();
        wraps.push({ u: clamp((s.h - st.mid) / Math.max(20, st.ext / 2), -.9, .9), c: s.c, t: 0, a: api.rand() * 1.2, l: 1.1 + api.rand() * 1.1 }); if (wraps.length > 7) wraps.shift(); st.n++; deposits++; hist.push(s.c); sq.kick(.35 * (1 - st.n / FULL * .5)); if (hist.length > 400) hist.shift();
        if (st.n % 4 === 1) { sfx.note('musicbox', [0, 2, 4, 5, 7, 5, 4, 2][noteN++ % 8] + floor(st.n / FULL * 4), { vol: .055 }); } if (st.n % 9 === 0) sparkle(st.x, st.y, 2, 180);
        for (const m of [.34, .68]) if (floor(FULL * m) === st.n) { sq.kick(4.5); sfx.fx('pop', { deg: m * 6 }); sfx.note('bell', m * 8, { vol: .09 }); puffAt(st.x, st.y, 7, -1, 230, 24); cheerT = 1.1; for (const c of queue) c.hop.kick(6); poro.hop.kick(6); }
        if (st.n >= FULL && st.mode !== 'bloom') startBloom();
      }
      function resetCandy() { st.shr = 0; st.fed = 0; A.fill(0); tf.length = 0; hist.length = 0; wraps.length = 0; st.n = 0; st.wind = 0; measure(); }
      const nearMachine = (x, y) => { const dx = (x - BX) / (RX + 75), dy = (y - 690) / 235; return dx * dx + dy * dy < 1 || hyp(x - st.x, y - st.y) < st.Rm + 90; };
      function capture(s, instant) { s.caught = true; if (chosen > 0 && st.mode !== 'bloom') { s.c = color; s.big = true; } s.k = instant ? .15 : 0; s.q.set(s.p); const x = s.p[0] + s.p[8], side = Math.atan2(x / 2 - st.x, 60); const R = Math.max(24, st.Rm * .8), up = smooth((st.fv - .42) / .3); s.th = side; s.h = clamp((st.yr - st.y) * .95 * up, -128, 128) + sin(st.n * .066 + 1) * R * lerp(.42, .62, up); }
      function wind(n, reach) { // 近い糸から n 本からめ取る
        while (n > 0) { let best = null, bd = 1e9; for (const s of strands) if (s.on && !s.caught && s.age > .3) { for (let j = 0; j < NP; j += 2) { const d = hyp(s.p[j * 2] - st.x, s.p[j * 2 + 1] - st.y); if (d < bd) { bd = d; best = s; } } } if (!best || bd > reach) return n; capture(best); n--; } return 0;
      }
      function grab(p) { if (st.mode === 'held') return true; if (st.mode !== 'idle') return false; st.mode = 'held'; st.tx = p.x; st.ty = p.y; sq.kick(3.2); sfx.fx('pop', { vol: .6, deg: 1 }); sfx.fx('rub', { vol: .5 }); wind(3, 420); headKick.kick(3); return true; }
      // つついた玉は、すばやく つぼへ飛ぶ。糸の色は、つついた所から波のように その場で変わる
      function dropBall(b, self) { if (b.hop >= 0) { b.s.kick(3); return; } b.hop = 0; b.self = self; b.dur = self ? .55 : .3; b.s.kick(5); if (!self) { sfx.fx('pop', { deg: b.c }); motes.add({ x: b.x, y: b.y, r: 70, kind: 'ring', color: PAL[b.c].l, life: .5 }); setColor(b.c, b); } }
      function setColor(c, b) {
        if (color !== c) { prevColor = color; webMix = 0; } color = c; nextAuto = 0; autoWait = b ? 16 : 7; wave.on = true; wave.c = c; wave.r = 40; wave.x = b ? b.x : BX; wave.y = b ? SY + 150 : SY;
        if (b) { chosen = 1.6; sfx.fx('whoosh', { vol: .4, deg: 3 }); if (st.mode === 'idle' || st.mode === 'held') wind(6, st.Rm + 520); }
      }
      function splash(c) { potC = c; headKick.kick(8); flash = Math.max(flash, .25); for (let i = 0; i < 10; i++) { const s = emitStrand(c, 38 + i * 3); if (s) s.a = i / 10 * TAU; } sfx.note('bell', [2, 5, 7, 4, 3][c], { vol: .1 }); sfx.fx('whoosh', { vol: .35, deg: 2 }); for (let i = 0; i < 12; i++) { const a = api.rand() * TAU, q = 120 + api.rand() * 260; behind.add({ x: BX, y: SY - 16, vx: cos(a) * q, vy: sin(a) * q * .5 - 90, r: 5 + api.rand() * 7, kind: 'spark', color: PAL[c].c, life: .6 + api.rand() * .6, drag: 2.2, spin: 2 }); } const n0 = fluffs.length; puffAt(BX, SY - 14, 6, c, 260, 20, 130); for (let i = Math.max(0, fluffs.length - 6); i < fluffs.length; i++) fluffs[i].bk = n0 >= 0; }

      /* ---- ごほうび ---- */
      let bloom = null;
      // 巻いた形に近いなかまから、まだ見ていない形を先に選ぶ。ぜんぶ見たら、いちばん前に見た形
      function pickShape(cls, asp) { const near = cls === 0 ? [0, 1, 2] : cls === 2 ? [2, 1, 0] : asp > 1 ? [1, 2, 0] : [1, 0, 2]; for (const c of near) for (const n of ORDER[c]) if (!log.includes(n)) return n; return ORDER[cls].reduce((a, b) => log.indexOf(b) < log.indexOf(a) ? b : a); }
      // 巻いた色の割合が、いちばんそのまま見える向き
      function bestFace() { const N = [0, 0, 0, 0, 0, 0]; for (const c of hist) N[c] += 1 / hist.length; let best = 0, bd = 1e9; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, V = [0, 0, 0, 0, 0, 0]; let e = 0; for (const c of seen(a, 7)) V[c] += 1 / 49; for (let c = 0; c < 6; c++) e += abs(V[c] - N[c]); if (e < bd) { bd = e; best = a; } } return best; }
      // いま見えている綿の表面の色を、12×12 のます目に写しとる。動物はこの色のまま ふくらむ
      function seen(S, N) {
        const F = []; for (const f of tf) { const z = cos(f.th + S); if (z < -.35) continue; const h = st.mid + f.u * st.ext * .5, R = radAt(h); F.push([sin(f.th + S) * R * f.f * .84, h * .94 + z * R * .1, tuftR(f, R) * .85, z > .3 ? f.r : z - 2, f.c]); } F.sort((a, b) => b[3] - a[3]);
        let out = ''; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = ((i + .5) / N * 2 - 1) * st.Rm * .92, y = st.mid * .94 + ((j + .5) / N * 2 - 1) * st.ext * .5; let c = -1, bd = 1e9, nc = color; for (const f of F) { const d = hyp(x - f[0], y - f[1]) - f[2]; if (d < 0) { c = f[4]; break; } if (d < bd) { bd = d; nc = f[4]; } } out += c < 0 ? nc : c; } return out;
      }
      function surface() {
        const out = seen(st.spin, GN); return [...out].map((c, k) => { const x = k % GN, y = floor(k / GN), n = [0, 0, 0, 0, 0, 0]; let q = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if ((i || j) && x + i >= 0 && x + i < GN && y + j >= 0 && y + j < GN) n[out[k + j * GN + i]]++; if (n[c] > 2) return c; for (let i = 1; i < 6; i++) if (n[i] > n[q]) q = i; return '' + q; }).join(''); // ぽつんと1ますだけの色は、まわりになじませる
      }
      function startBloom() {
        const asp = st.ext / Math.max(1, st.Rm * 2), cls = asp > 1.2 ? 2 : asp < .84 ? 0 : 1, name = pickShape(cls, asp);
        const n = hist.length, bands = Array.from({ length: 24 }, (_, i) => hist[Math.min(n - 1, floor((i + .5) / 24 * n))]);
        st.mode = 'bloom'; st.t = 0; st.nib = null; st.s0 = st.spin; { let d = (((bestFace() - st.s0) * dir) % TAU + TAU) % TAU; while (d < 9) d += TAU; st.s1 = st.s0 + d * dir; } bloom = { name, bands, asp }; glowS.to = 1; for (const s of strands) if (s.on && !s.caught) { capture(s); s.k = -api.rand() * .55; } sfx.note('pad', 0, { vol: .14 }); sfx.note('pad', 3, { vol: .12 }); sfx.fx('whoosh', { vol: .8 }); for (let i = 0; i < 6; i++) sfx.note('pluck', i + 2, { vol: .08, delay: i * .1 });
      }
      const pts = {}; for (const k in SHAPES) pts[k] = SHAPES[k].L.map(l => { const n = l[2] > 60 ? 13 : 9, a = [[0, 0, l[2] * .8, floor(seeded() * 4), 0, 0]]; for (let i = 0; i < n; i++) { const q = i / n * TAU + seeded() * .4, d = l[2] * (.5 + (i % 2) * .13 + seeded() * .06); a.push([cos(q) * d, sin(q) * d, l[2] * (.5 + seeded() * .12), floor(seeded() * 4), (seeded() - .5) * .9, (seeded() - .5) * 1.8]); } if (l[2] > 60) for (let i = 0; i < 5; i++) { const q = i / 5 * TAU + seeded(), d = l[2] * .28; a.push([cos(q) * d, sin(q) * d, l[2] * .46, floor(seeded() * 4), (seeded() - .5) * .8, (seeded() - .5) * 1.8]); } return a; });
      // けば1つずつが、巻いた綿（まるい所）のどこから来るか [-1..1]。色もその場所の色になる
      const uv = {}; for (const k in SHAPES) { const L = SHAPES[k].L, B = [1e9, -1e9, 1e9, -1e9]; L.forEach((l, i) => { if (l[4] === undefined || SHAPES[k].tint) for (const p of pts[k][i]) { B[0] = Math.min(B[0], l[0] + p[0]); B[1] = Math.max(B[1], l[0] + p[0]); B[2] = Math.min(B[2], l[1] + p[1]); B[3] = Math.max(B[3], l[1] + p[1]); } }); uv[k] = L.map((l, i) => pts[k][i].map(p => { let u = (l[0] + p[0] - (B[0] + B[1]) / 2) / (B[1] - B[0]) * 2, v = (l[1] + p[1] - (B[2] + B[3]) / 2) / (B[3] - B[2]) * 2; const d = hyp(u, v); if (d > .97) { u *= .97 / d; v *= .97 / d; } const cu = clamp(floor((u + p[5] * .07 + 1) / 2 * GN), 0, GN - 1), cv = clamp(floor((v + 1) / 2 * GN), 0, GN - 1); return [u, v, cv * GN + cu]; })); }
      // わたの動物を描く。gr(順番) はその玉のふくらみ 0..1。mo があれば、巻いた綿の場所から出発する
      function paintShape(g, name, grid, gr, plain, mo) {
        const S = SHAPES[name];
        if (S.flag && gr(2) > .1) { g.strokeStyle = '#ffe9d2'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(2, 90); g.lineTo(2, 90 - 250 * clamp(gr(2), 0, 1)); g.stroke(); }
        S.L.forEach((l, i) => {
          const pale = l[4] !== undefined && S.tint, w = l[4] !== undefined && !pale, m = mo && !w, k = gr(l[3]), U = uv[name][i]; if (k <= .02 && !m) return; const r = l[2] * Math.max(0, k), X = m ? lerp(U[0][0] * mo.hx, l[0], k) : l[0], Y = m ? lerp(mo.y + U[0][1] * mo.hy, l[1], k) : l[1], a = Math.min(1, k);
          if (r > 3) { g.globalCompositeOperation = 'source-atop'; api.shadow(g, X + r * .12, Y + r * .16, r * 1.5, r * 1.5, .56 * a, '#8a3a94'); g.globalCompositeOperation = 'source-over'; g.fillStyle = PAL[w ? l[4] : +grid[U[0][2]]].c; g.beginPath(); g.arc(X, Y, r * .84, 0, TAU); g.fill(); }
          pts[name][i].forEach((p, j) => { const u = U[j], c = w ? l[4] : +grid[u[2]]; if (m) tuft(g, lerp(u[0] * mo.hx, l[0] + p[0], k), lerp(mo.y + u[1] * mo.hy, l[1] + p[1], k), lerp(mo.q, p[2], k), c, p[3], p[4]); else tuft(g, l[0] + p[0] * k, l[1] + p[1] * k, p[2] * k, c, p[3], p[4]); });
          if (pale) { g.globalAlpha = .55 * a; pts[name][i].forEach((p, j) => tuft(g, X + p[0] * k, Y + p[1] * k, p[2] * k, 5, p[3], p[4])); g.globalAlpha = 1; }
          if (r > 3) { g.globalCompositeOperation = 'source-atop'; api.glow(g, X - r * .34, Y - r * .42, r * .95, '#fffaf2', .42 * a, false); g.globalCompositeOperation = 'source-over'; }
        });
        g.globalCompositeOperation = 'source-atop'; const m = g.createLinearGradient(-150, -190, 150, 200); m.addColorStop(0, 'rgba(255,252,240,.3)'); m.addColorStop(.45, 'rgba(255,255,255,0)'); m.addColorStop(1, 'rgba(110,40,150,.3)'); g.fillStyle = m; g.fillRect(-TW / 2, -TW / 2, TW, TW); g.globalCompositeOperation = 'source-over';
        const f = plain ? 0 : gr(1.5); if (f > .05) decorate(g, S, clamp(f, 0, 1.2), k => clamp(gr(k), 0, 1.15));
      }
      function decorate(g, S, k, gr) {
        const F = S.face; g.save(); g.translate(F[0], F[1]); g.scale(F[2] * k, F[2] * k);
        if (S.skin) { const m = g.createRadialGradient(-12, -14, 4, 0, 0, 44); m.addColorStop(0, '#fff2e6'); m.addColorStop(1, '#ffcdb8'); for (const d of [-1, 1]) { g.fillStyle = '#ffc4b2'; g.beginPath(); g.ellipse(d * 45, -4, 15, 8, d * .5, 0, TAU); g.fill(); g.fillStyle = '#ff9fae'; g.beginPath(); g.ellipse(d * 45, -3, 9, 4, d * .5, 0, TAU); g.fill(); } g.fillStyle = m; g.beginPath(); g.ellipse(0, 4, 38, 33, 0, 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(255,96,130,.42)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 26, 10, 8.5, 6, 0, 0, TAU); g.fill(); }
        g.strokeStyle = '#5a3148'; g.lineCap = 'round'; g.lineWidth = 3.6; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 15.5, 2, 6, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); }
        if (S.beak) { g.fillStyle = '#ff9d4d'; g.beginPath(); g.moveTo(-14, 6); g.quadraticCurveTo(-34, 10, -46, 20); g.quadraticCurveTo(-26, 26, -8, 18); g.fill(); g.fillStyle = 'rgba(255,240,200,.6)'; g.beginPath(); g.ellipse(-24, 13, 9, 2, -.35, 0, TAU); g.fill(); }
        else if (!S.ears) { if (!S.flag) { g.fillStyle = S.muzzle ? '#8a4a55' : '#ff7f95'; g.beginPath(); g.ellipse(0, 9, 5.4, 4, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-1.5, 7.6, 1.8, 1, 0, 0, TAU); g.fill(); } g.fillStyle = '#c04a62'; const y = S.flag ? 8 : 15; g.beginPath(); g.moveTo(-7, y); g.quadraticCurveTo(0, y + 2, 7, y); g.quadraticCurveTo(5, y + 10, 0, y + 10); g.quadraticCurveTo(-5, y + 10, -7, y); g.fill(); g.fillStyle = '#ff9fae'; g.beginPath(); g.ellipse(0, y + 7, 3.4, 2, 0, 0, TAU); g.fill(); }
        g.restore();
        if (S.earIn) for (const [x, y] of S.earIn) api.glow(g, x, y + 4, 36 * gr(4), '#fff0ea', .8, false);
        if (S.inner) for (const d of [-1, 1]) { const e = gr(4.4); g.save(); g.translate(d * 51, lerp(-130, -168, e)); g.rotate(d * .12); g.globalAlpha = .55 * Math.min(1, e); g.fillStyle = '#ff7fae'; g.beginPath(); g.ellipse(0, 0, 12 * e, 44 * e, 0, 0, TAU); g.fill(); g.restore(); }
        if (S.ears) for (const d of [-1, 1]) api.glow(g, d * 146, -30, 62 * gr(2.2), '#ff86b4', .7, false);
        if (S.flag) { g.save(); g.translate(2, -156); g.scale(gr(4), gr(4)); g.strokeStyle = '#fff0dc'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 6); g.lineTo(0, -44); g.stroke(); g.fillStyle = '#ff6f8c'; g.beginPath(); g.moveTo(2, -46); g.quadraticCurveTo(26, -50, 50, -34); g.quadraticCurveTo(26, -28, 2, -18); g.fill(); g.restore(); }
      }
      const bakeTreat = (tr, gr, plain, mo) => { const c = treatCv[tr.cv], g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, TW, TW); g.translate(TW / 2, TW / 2 + 24); paintShape(g, tr.name, tr.grid, gr, plain, mo); g.setTransform(1, 0, 0, 1, 0, 0); };
      function popTreat() {
        while (treats.length > 1) finishTreat(treats[0]); const cv = treats.length ? 1 - treats[0].cv : 0, kc = .84 / 1.06, sp = api.spring(0, 170, 8); sp.v = clamp(sq.v, -.19, .19); paintCandy(); // 巻いた綿の絵は scratch に残し、同じ色の けばが動物の形へ動いていく
        treats.push({ ...bloom, cv, grid: surface(), mo: { hx: st.Rm * .8 * kc, hy: st.ext * .44 * kc, y: st.mid * .94 * kc, q: (13 + st.Rm * .36) * .84 }, kc, sp0: st.spin, l0: (152 + st.Rm * .78) / 1.06, sd: dir, age: 0, t: 0, phase: 'pop', x: st.x, y: st.y, s: 1, sq: sp, rot: 0, bite: 0, home: 386 + (SHAPES[bloom.name].h - 330) * .42, groups: Math.max(...SHAPES[bloom.name].L.map(l => l[3])) + 1, popped: 0 }); bloom = null; glowS.to = 0; bag = treats[treats.length - 1].bands; burst(st.x, st.y, 10, 640, 24, 110); st.mode = 'gone'; st.t = 0; resetCandy();
      }
      const popGr = tr => k => easeBack((tr.t - .05 - k * .12) / .44);
      function finishTreat(tr) { launch(tr); const i = treats.indexOf(tr); if (i >= 0) treats.splice(i, 1); if (queue[0].state === 'take') { queue[0].state = 'go'; queue[0].t = 0; queue[0].sc = PAL[tr.bands[12]].c; } }
      // 顔のある雲の子は食べられず、ふわりと夜空へのぼる。客がかじるのは残ったわた
      function launch(tr) { const c = tr.cloud; if (!c) return; tr.cloud = null; for (const o of clouds) if (o.sl === c.sl && !o.bye) o.bye = .001; /* 前にいた子は、星になって場所をゆずる */ c.t = 0; c.x0 = c.x = tr.x; c.y0 = c.y = tr.y; c.s = 1.03; c.sq.kick(4); clouds.push(c); sunsetTo = clamp(made / 5, 0, 1); sfx.fx('whoosh', { vol: .5, deg: 1 }); [0, 2, 4].forEach((q, i) => sfx.note('flute', q + made % 4, { vol: .07, delay: i * .14 })); sparkle(tr.x, tr.y - 30, 8, 260, '#fff0d0'); }
      // 空にうかぶ子の絵。むらさきの細い影と白いふちで、雲の中でも形がわかる
      function bakeCloud(i, src) {
        const g = cloudCv[i].getContext('2d'), ring = (q, r, col) => { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, CW, CW); for (let a = 0; a < 10; a++) q.drawImage(src, cos(a / 10 * TAU) * r + 3, sin(a / 10 * TAU) * r + 3, CW - 6, CW - 6); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, CW, CW); q.globalCompositeOperation = 'source-over'; };
        ring(g, 6.5, 'rgba(118,72,178,.62)'); ring(sg, 2.8, 'rgba(255,250,242,.9)'); g.drawImage(scratch, 0, 0, CW, CW, 0, 0, CW, CW); g.drawImage(src, 3, 3, CW - 6, CW - 6); g.globalCompositeOperation = 'source-atop'; const m = g.createLinearGradient(0, 40, 0, 230); m.addColorStop(0, 'rgba(255,255,255,.2)'); m.addColorStop(1, 'rgba(255,170,190,.16)'); g.fillStyle = m; g.fillRect(0, 0, CW, CW); g.globalCompositeOperation = 'source-over';
      }
      const mkCloud = (i, sl, c) => ({ i, sl, x: SLOT[sl][0], y: SLOT[sl][1], x0: SLOT[sl][0], y0: SLOT[sl][1], t: -1, bye: 0, s: .78, slot: SLOT[sl], sq: api.spring(0, 120, 6), c, ph: sl * 1.7 });
      function addCloud(tr) { const i = cloudI % cloudCv.length, sl = cloudI % SLOT.length; cloudI++; bakeCloud(i, treatCv[tr.cv]); for (let q = clouds.length - 1; q >= 0; q--) if (clouds[q].i === i) clouds.splice(q, 1); tr.cloud = mkCloud(i, sl, tr.bands[12]); const q = sky.findIndex(o => o.s === sl); if (q >= 0) sky.splice(q, 1); sky.push({ n: tr.name, g: tr.grid, s: sl }); }
      // 思い出: 空の子・おどりの輪・作った形の順番は、部屋を出ても残る
      function keep() { const M = api.memo; if (!M) return; M.v = 1; M.made = made; M.next = cloudI; M.who = rosterI; M.log = [...log]; M.sky = sky.map(o => ({ ...o })); M.fans = dancers.map(d => [d.kind, d.sc || '']); }

      /* ---- 小さな綿でも、お客さんのそばへ運べば ひとくち ---- */
      function feed() {
        if (st.n < 4 || st.tx < 1040 || st.cd > t) return; for (const c of queue) { if (c.state !== 'wait' || c.mv || c.yum > 0) continue; const hy = c.y - 58 * c.s, R = c.i ? 90 + 40 * c.s : 200; if (hyp(st.tx - c.x, st.ty - hy) < R) { st.nib = { c, t: 0, bit: false }; st.cd = t + 2.2; c.joy = 1; c.yum = 3.4; c.hop.kick(4); sfx.fx('whoosh', { vol: .3, deg: 3 }); return; } }
      }
      function bite(c) { // 口がわの綿が へって、ほっぺがふくらむ。残りは手に残る
        const n = tf.length, cut = Math.max(1, Math.round(n * (st.fed++ ? .05 : .15))), L = tf.slice().sort((a, b) => sin(b.th + st.spin) - sin(a.th + st.spin)).slice(0, cut); for (const f of L) tf.splice(tf.indexOf(f), 1); const n1 = Math.max(3, st.n - cut); st.shk = Math.pow(n1 / st.n, 1.62); st.shr = .16; hist.splice(0, Math.max(0, hist.length - n1)); st.n = n1;
        c.lean = 1; c.puff = 1; c.bit = L[0].c; c.hop.kick(4); sq.kick(-3.4); const x = c.x - 20 * c.s, y = c.y - 50 * c.s; L.slice(0, 7).forEach((f, i) => puffAt(x, y, 1, f.c, 190, 11 + c.s * 4, 20)); sparkle(x, y, 6, 240); motes.add({ x: c.x, y: c.y - 124 * c.s, vy: -70, r: 9 + c.s * 5, kind: 'heart', color: '#ff8fb4', life: 1.1 }); sfx.fx('yum', { deg: 2 }); sfx.fx('crumble', { vol: .25, deg: 5 }); sfx.fx('giggle', { vol: .5, delay: .5 });
      }

      /* ================= 1コマ ================= */
      function update(dt) {
        t += dt; st.t += dt; sq.step(dt); headKick.step(dt); glowS.step(dt); motes.update(dt); behind.update(dt); flash = Math.max(0, flash - dt * .9); cheerT = Math.max(0, cheerT - dt); poke = Math.max(0, poke - dt); webMix = Math.min(1, webMix + dt * 2.6); sunset += (sunsetTo - sunset) * dt * .5;
        for (let i = fluffs.length - 1; i >= 0; i--) { const f = fluffs[i]; f.t += dt; if (f.t > f.life) { fluffs.splice(i, 1); continue; } const k = Math.exp(-2.6 * dt); f.vx *= k; f.vy = f.vy * k - 14 * dt; f.x += (f.vx + sin(f.t * 3 + f.rot) * 14) * dt; f.y += f.vy * dt; f.rot += dt * .6; }
        for (let i = waves.length - 1; i >= 0; i--) if ((waves[i].t += dt) > .9) waves.splice(i, 1);
        /* 糸 */
        const busy = st.mode === 'held' ? 1 : .55; whirl += ((st.mode === 'bloom' ? 2.6 : busy + .45) - whirl) * dt * 3; chosen = Math.max(0, chosen - dt); baseK = Math.min(1, baseK + dt * 3); if (wave.on && (wave.r += dt * 2700) > 1400) wave.on = false; emit += dt * (st.mode === 'bloom' ? 0 : 13 + (st.mode === 'held' ? 7 : 0));
        while (emit >= 1) { emit--; emitStrand(color); }
        for (const s of strands) {
          if (!s.on) continue; s.age += dt; if (s.fl > 0) s.fl -= dt * 2.6; if (wave.on && s.c !== wave.c && hyp(s.p[8] - wave.x, (s.p[9] - wave.y) * 1.5) < wave.r) { s.c = wave.c; s.fl = 1; }
          if (!s.caught) { s.r += (165 * (1 - s.r / 385) + 7) * dt; s.a += (2.5 - s.r / 385 * 1.25) * whirl * dt; if (s.r > 300) s.z += 14 * dt; if (s.age > s.life) { s.on = false; continue; } shape(s); }
          else {
            const k0 = s.k; s.k += dt * 2.3; if (s.k <= 0) { s.a += 3 * dt; continue; } const R = Math.max(12, radAt(s.h) * .78), qx = st.x + sin(s.th) * R, qy = st.y + s.h * .92, P = s.p, Q = s.q; s.th += st.om * dt * .5 * dir;
            for (let j = 0; j < NP; j++) { const w = smooth(s.k * 1.75 - j / (NP - 1) * .75), sw = sin(w * Math.PI) * 34, dx = qx - Q[j * 2], dy = qy - Q[j * 2 + 1], D = hyp(dx, dy) + 1; P[j * 2] = Q[j * 2] + dx * w - dy / D * sw * dir; P[j * 2 + 1] = Q[j * 2 + 1] + dy * w + dx / D * sw * dir; }
            if (k0 < .55 && s.k >= .55) { if (st.mode === 'held' || st.mode === 'idle') deposit(s); else if (st.mode === 'bloom') sq.kick(.5); } if (s.k >= 1) s.on = false;
          }
        }
        /* 棒と綿菓子 */
        const m = clamp(st.Rm / 140, 0, 1), px = st.gx, py = st.gy;
        if (st.mode === 'held') { const f = 1 - Math.exp(-dt * 26); st.gx += (clamp(st.tx, 262, 1190) - st.gx) * f; st.gy += (clamp(st.ty, 520, 940) - st.gy) * f; }
        else if (st.mode === 'idle') { const f = 1 - Math.exp(-dt * 3.2); st.gx += (HOME.x + sin(t * .7) * 16 - st.gx) * f; st.gy += (HOME.y + sin(t * 1.1) * 7 - st.gy) * f; }
        else if (st.mode === 'gone') { if (st.t > 1.25) { st.mode = 'enter'; st.t = 0; st.ox = 176; st.oy = 800; poro.throw = 1; poro.hop.kick(8); sfx.fx('whoosh', { vol: .45, deg: 2 }); } }
        else if (st.mode === 'enter') { const u = clamp(st.t / .62, 0, 1), e = smooth(u); st.gx = lerp(st.ox, HOME.x, e); st.gy = lerp(st.oy, HOME.y, e) - sin(u * Math.PI) * 190; if (u >= 1) { st.mode = 'idle'; sq.kick(4); headKick.kick(4); sfx.fx('pop', { deg: 2 }); puffAt(HOME.x, HOME.y - 60, 4, color, 130, 18); if (finger.on && nearMachine(finger.x, finger.y)) grab(finger); } }
        st.vx = lerp(st.vx, (st.gx - px) / dt, .3); st.vy = lerp(st.vy, (st.gy - py) / dt, .3); const sp = hyp(st.vx, st.vy); st.sp += (sp - st.sp) * dt * 7;
        const L = 112 + st.Rm * .78;
        if (st.mode === 'bloom') { // まん中の上へ持ち上がり、ふるえて、ぷるっとふくらむ
          const e = smooth(st.t / .7); st.x += (BX - st.x) * dt * 6 * e; st.y += (400 - st.y) * dt * 6 * e; st.gx = st.x; st.gy = st.y + L; st.cvx = st.cvy = 0; st.om = lerp(st.om, 15, dt * 2.5); const u = clamp(st.t / 1.1, 0, 1); st.spin = lerp(st.s0, st.s1, lerp(u, smooth(u), Math.min(1, u * 2))); /* くるくる回って、色のよく見える向きで止まる */ if (st.t > 1.15) popTreat();
        } else if (st.nib) { // お客さんの口もとへ、わたを差し出す
          const q = st.nib, c = q.c, f = 1 - Math.exp(-dt * 15), mx = c.x - 20 * c.s - st.Rm * .72, my = c.y - 52 * c.s - st.mid; st.cvx = (mx - st.x) * 6; st.cvy = 0; st.x += (mx - st.x) * f; st.y += (my - st.y) * f; st.gx += (st.x - 16 - st.gx) * f; st.gy += (st.y + L - st.gy) * f; q.t += dt; if (!q.bit && q.t > .24) { q.bit = true; bite(c); } if (q.t > .78) { st.nib = null; st.cvx = -160; }
        } else {
          const kk = lerp(480, 130, m), dd = lerp(36, 11.5, m), lean = st.mode === 'idle' ? sin(t * .9) * 12 : 0; st.cvx += ((st.gx + lean - st.x) * kk - st.cvx * dd) * dt; st.cvy += ((st.gy - L - st.y) * kk * 1.15 - st.cvy * dd * 1.1) * dt; st.x += st.cvx * dt; st.y += st.cvy * dt;
        }
        // 円をかく向きに合わせて棒も回る
        if (sp > 120) { const cr = st.lvx * st.vy - st.lvy * st.vx; if (cr) st.cross = lerp(st.cross || 0, cr > 0 ? 1 : -1, .06); if (abs(st.cross) > .4) dir = st.cross > 0 ? 1 : -1; } st.lvx = st.vx; st.lvy = st.vy;
        if (st.mode !== 'bloom') st.om += ((st.mode === 'held' ? 2 + 6 * (1 - Math.exp(-st.sp / 450)) : .8) - st.om) * dt * (st.mode === 'held' ? 4 : 1.1); if (st.mode !== 'bloom') st.spin += st.om * dir * dt; if (st.spin > 1e4 || st.spin < -1e4) st.spin %= TAU;
        for (const f of tf) f.g += (1 - f.g) * dt * 9; if (st.shr > 0) { const d = Math.min(dt, st.shr); st.shr -= d; const k = Math.pow(st.shk, d / .16); for (let i = 0; i < NB; i++) A[i] *= k; measure(); } for (let i = wraps.length - 1; i >= 0; i--) if ((wraps[i].t += dt) > .75) wraps.splice(i, 1);
        if (st.mode === 'held' && st.n > 14 && st.sp > 950 && api.rand() < dt * 9 && fluffs.length < 50) { const f = tf[floor(api.rand() * tf.length)]; fluffs.push({ x: st.x + sin(f.th + st.spin) * st.Rm * .9, y: st.y + f.h, vx: -st.vx * .12, vy: -st.vy * .12 - 30, s: 9 + api.rand() * 9, c: f.c, v: f.v, rot: api.rand() * 6, t: 0, life: .9 + api.rand() * .7 }); }
        if (st.mode === 'held') {
          if (st.sp > 60) { const v = abs(st.vy) / (abs(st.vx) + abs(st.vy) + 1); st.fv += (v - st.fv) * dt * Math.min(1.4, st.sp / 340); } st.yr += (st.y - st.yr) * dt * .9;
          if (!st.nib) feed(); st.wind += st.nib ? 0 : dt * (3.6 + Math.pow(Math.min(1500, st.sp) / 1500, .85) * 10.6); if (st.wind >= 1) { const n = floor(st.wind); st.wind -= n; const left = wind(n, st.Rm + 170 + st.wind * 40); st.wind = Math.min(4, st.wind + left); }
        }
        hum.set({ vol: st.mode === 'held' ? .012 + Math.min(.03, st.sp * .00003) : st.mode === 'bloom' ? .03 : .006, f: 420 + st.sp * .5 + m * 200 }); wh.set({ vol: st.mode === 'held' ? .012 : .005, f: 98 + m * 30 });
        /* 色 */
        nextAuto += dt * (st.mode === 'held' ? 1.5 : .8); if (nextAuto > autoWait && st.mode !== 'bloom') { nextAuto = 0; autoWait = 7; const c = (color + 1) % 5; dropBall(balls.find(b => b.c === c), true); }
        for (const b of balls) { b.s.step(dt); b.grow += (1 - b.grow) * dt * 7; if (b.hop >= 0) { b.hop += dt / b.dur; if (b.hop >= 1) { b.hop = -1; b.grow = 0; if (b.self) setColor(b.c, null); splash(b.c); } } }
        /* まわり */
        beat += dt; if (beat > 1.9) beat -= 1.9; const db = beat < dt || (beat >= .32 && beat < .32 + dt); if (db) { drum = 1; sfx.fx('thud', { vol: .14, deg: 2 }); } drum = Math.max(0, drum - dt * 3.4);
        for (const l of lamps) { l.a.vel += sin(t * .8 + l.x) * dt * .5; l.a.step(dt); l.lit = Math.max(0, l.lit - dt * .8); }
        chime.a.vel += sin(t * 1.1) * dt * .7; chime.a.step(dt); chime.next -= dt; if (chime.next < 0) { chime.next = 4 + api.rand() * 5; chime.a.kick(1); sfx.note('bell', 9 + floor(api.rand() * 3), { vol: .035 }); }
        const lit = st.mode === 'bloom' || flash > .4 ? mini.length : Math.ceil(st.n / FULL * mini.length - .001); mini.forEach((o, i) => { const on = i < lit; if (on && o.lit < .05 && st.mode === 'held') { sfx.note('bell', i % 8, { vol: .03 }); } o.lit += ((on ? 1 : 0) - o.lit) * dt * (on ? 7 : 1.6); });
        poro.hop.step(dt); poro.throw = Math.max(0, poro.throw - dt * 1.3); poro.joy = Math.max(poro.joy - dt * 1.2, cheerT > 0 ? 1 : 0, treats.some(q => q.phase === 'pop' || q.phase === 'show') ? 1 : 0);
        updateTreats(dt); updateFolk(dt);
        for (const c of clouds) { c.t += dt; c.sq.step(dt); if (c.wait > 0 && (c.wait -= dt) <= 0) { c.sq.kick(6); sfx.note('musicbox', [0, 2, 4, 5, 7, 9, 10, 7, 5][c.i], { vol: .1 }); sparkle(c.x, c.y, 4, 170); } const u = clamp(c.t / 3.4, 0, 1), e = smooth(u); c.x = lerp(c.x0, c.slot[0] + sin(t * .13 + c.ph) * 22, e) + sin(u * 7) * (1 - u) * 26; c.y = lerp(c.y0, c.slot[1] + sin(t * .5 + c.ph) * 6, Math.pow(e, .7)); c.s = lerp(1.03, .78, e); if (c.bye) { c.bye += dt / 2.6; const q = smooth(c.bye); c.y -= 130 * q; c.s *= 1 - .85 * q; if (c.bye >= 1) { gems = Math.max(gems, 0) + 1; sparkle(c.x, c.y, 7, 190, '#fff0c0'); sfx.note('bell', 7 + gems % 4, { vol: .07 }); } } }
        for (let i = clouds.length - 1; i >= 0; i--) if (clouds[i].bye >= 1) clouds.splice(i, 1); gemV += (Math.min(gems, 12) - gemV) * dt * 1.4;
        if (snowT > 0) { snowT -= dt; if (api.rand() < dt * 13) { if (fluffs.length < 60) fluffs.push({ x: 240 + api.rand() * 900, y: 170 + api.rand() * 120, vx: api.range(-20, 20), vy: 70, s: 12 + api.rand() * 14, c: floor(api.rand() * 5), v: floor(api.rand() * 4), rot: api.rand() * 6, t: 0, life: 3.4, fall: 1 }); } }
        for (const f of fluffs) if (f.fall) f.vy = 86;
      }
      function updateTreats(dt) {
        for (let i = treats.length - 1; i >= 0; i--) {
          const tr = treats[i]; tr.t += dt; tr.age += dt; tr.sq.step(dt); const cust = queue[0];
          if (tr.phase === 'pop') {
            tr.x += (BX - tr.x) * dt * 6; tr.y += (tr.home - tr.y) * dt * 6; while (tr.popped < tr.groups && tr.t > tr.popped * .13 + .05) { const g = tr.popped++; tr.sq.kick(g % 2 ? -2.6 : 3); sfx.fx('pop', { deg: g * 1.4, vol: .8 }); sfx.note('marimba', g + 2, { vol: .13 }); for (const l of SHAPES[tr.name].L) if (l[3] === g && abs(l[0]) > 40) burst(tr.x + l[0] * 1.2, tr.y + l[1] * 1.05, 1, 260, 20, 10); }
            if (tr.t > tr.groups * .13 + .3) { tr.phase = 'show'; tr.t = 0; bakeTreat(tr, () => 1); addCloud(tr); made++; { const q = log.indexOf(tr.name); if (q >= 0) log.splice(q, 1); log.push(tr.name); } keep(); tr.no = made; tr.sq.kick(4.5); api.spark(tr.x, tr.y); sfx.fx('cheer'); sfx.fx('sparkle', { delay: .25 }); flash = 1; cheerT = 2.2; waves.push({ x: tr.x, y: tr.y, t: 0 }, { x: tr.x, y: tr.y, t: -.16 }); sparkle(tr.x, tr.y, 26, 620, null, 170); clouds.forEach((c, i) => { c.wait = .35 + i * .13; }); bag = tr.bands; burst(tr.x, tr.y, 20, 900, 28, 140); for (const c of queue) c.hop.kick(9); for (const d of dancers) d.hop.kick(8); poro.hop.kick(10); for (const l of lamps) { l.a.kick(api.range(-1.4, 1.4)); l.lit = 1; } if (made % 3 === 0) snowT = 7; }
          } else if (tr.phase === 'show') {
            tr.rot = sin(tr.t * 3.4) * .06; tr.y = tr.home - abs(sin(tr.t * 4.2)) * 16; if (tr.t > 1.55 && cust.state === 'wait') { tr.phase = 'fly'; tr.t = 0; tr.fx = tr.x; tr.fy = tr.y; tr.ph = 0; cust.state = 'take'; cust.t = 0; sfx.fx('whoosh', { vol: .7 }); }
          } else if (tr.phase === 'fly') {
            const u = clamp(tr.t / .8, 0, 1), e = smooth(u); tr.x = lerp(tr.fx, 1098, e); tr.y = lerp(tr.fy, 654, e) - sin(u * Math.PI) * 60; tr.s = lerp(1, .5, e); tr.rot = sin(u * Math.PI) * .22; if (u >= 1) { tr.phase = 'eat'; tr.t = -.35; tr.rot = 0; tr.sq.kick(4); cust.hop.kick(6); sfx.fx('giggle', { vol: .8 }); launch(tr); bakeTreat(tr, () => 1, true); }
          } else if (tr.phase === 'eat') {
            if (tr.bite < 4 && tr.t > .5) { // ぱくっ
              tr.bite++; tr.t = 0; const g = treatCv[tr.cv].getContext('2d'); g.globalCompositeOperation = 'destination-out'; const ex = TW / 2 + 190 - tr.bite * 92, r = 96; for (let q = 0; q < 6; q++) { const yy = 60 + q * 100 + (tr.bite % 2) * 30; g.beginPath(); g.arc(ex + 80 + sin(q * 2.1 + tr.bite) * 14, yy, r, 0, TAU); g.fill(); } g.fillRect(ex + 90, 0, TW, TW); g.globalCompositeOperation = 'source-over';
              cust.lean = 1; cust.bit = tr.bands[tr.bite * 5]; cust.puff = Math.min(1, cust.puff + .3); cust.hop.kick(3); tr.sq.kick(3); sfx.fx('yum', { deg: tr.bite }); sfx.fx('crumble', { vol: .25, deg: 5 }); const bx = tr.x + (190 - tr.bite * 92) * .5; puffAt(bx + 26, tr.y + 6, 6, tr.bands[8 + tr.bite * 3], 170, 15); sparkle(bx + 26, tr.y, 5, 200); if (tr.bite === 4) { tr.phase = 'done'; tr.t = 0; }
            }
          } else if (tr.phase === 'done' && tr.t > .5) finishTreat(tr);
        }
      }
      function updateFolk(dt) {
        for (const c of queue) { c.t += dt; c.hop.step(dt); c.lean = Math.max(0, c.lean - dt * 3.2); if (c.state !== 'take') c.puff = Math.max(0, c.puff - dt * .42); c.yum = Math.max(0, c.yum - dt); const near = c.state === 'wait' && st.mode === 'held' && st.n > 3 && st.x > 940 && !c.yum; c.joy = lerp(c.joy, (c.state === 'take' && !(c.puff > .1 && c.lean < .1)) || cheerT > 0 || c.state === 'go' || near || (c.yum > 0 && !(c.puff > .35 && c.lean < .1)) ? 1 : 0, dt * 9); if (c.state === 'wait') { const q = QP[c.i], f = 1 - Math.exp(-dt * 3); c.x += (q[0] - c.x) * f; c.y += (q[1] - c.y) * f; c.s += (q[2] - c.s) * f; c.mv = abs(q[0] - c.x) > 6 ? 1 : 0; } }
        const g = queue[0]; if (g.state === 'go' && g.t > .5) { // 食べ終わった子は広場へ走り、おどりの輪に入る
          const u = clamp((g.t - .5) / 1.7, 0, 1), e = smooth(u); g.x = lerp(QP[0][0], 300, e); g.y = lerp(QP[0][1], 690, Math.min(1, e * 1.7)); g.s = lerp(2, .74, Math.min(1, e * 1.5)); g.mv = 1; g.behind = true;
          if (u >= 1) { if (dancers.length > 5) dancers.shift(); dancers.push({ kind: g.kind, a: .35, sc: g.sc, in: 1, hop: api.spring(0, 180, 10) }); queue.shift(); queue.forEach((c, i) => { c.i = i; }); let k = roster[rosterI++ % roster.length], guard = 0; while (guard++ < 12 && (queue.some(c => c.kind === k) || dancers.some(d => d.kind === k))) k = roster[rosterI++ % roster.length]; const n = mkCust(k, 2); n.x = 1230; n.y = 720; n.s = .8; queue.push(n); keep(); }
        }
        const n = dancers.length; dancers.forEach((d, i) => { d.hop.step(dt); d.a += dt * .22; const want = dancers[0].a + i / n * TAU; let e = (want - d.a) % TAU; if (e > Math.PI) e -= TAU; if (e < -Math.PI) e += TAU; if (i) d.a += e * dt * .8; });
        if (dancers[0].a > TAU * 50) for (const d of dancers) d.a -= TAU * 50;
      }

      /* ================= 絵 ================= */
      const SK0 = ['#26286e', '#4a3f98', '#8659ac', '#d878a8', '#ffb394'], SK1 = ['#5a55b8', '#a06fcc', '#ea8fc2', '#ffaeb4', '#ffdcb4'];
      const line = (g, P, a, b) => { g.moveTo(P[a * 2], P[a * 2 + 1]); for (let j = a + 1; j < b; j += 2) { const e = Math.min(b, j + 1); g.quadraticCurveTo(P[j * 2], P[j * 2 + 1], P[e * 2], P[e * 2 + 1]); } };
      const SOFT = PAL.map((p, i) => mix(p.c, p.l, i === 4 ? .7 : .55)); // 糸のしんの色
      function drawStrands(g, which) { // 0=機械の中でまわる糸 1=綿のうしろへ吸いこまれる糸 2=手前をかすめる、ごくうすい糸
        g.lineCap = 'round'; const P = [[], [], [], [], []];
        for (const s of strands) {
          if (!s.on || (s.caught && s.k > 0) !== which > 0) continue;
          if (!which) { const a = Math.min(1, s.age * 3) * (s.caught ? 1 : Math.min(1, (s.life - s.age) * 1.2)); if (s.fl > 0) { g.globalAlpha = a * (.45 + .25 * s.fl); g.strokeStyle = SOFT[s.c]; g.lineWidth = 1.5 + s.fl * 1.7; g.beginPath(); line(g, s.p, 0, NP - 1); g.stroke(); } else if (a > .96) P[s.c].push(s.p); else if (a > .03) { g.globalAlpha = a * .5; g.strokeStyle = SOFT[s.c]; g.lineWidth = 1.5; g.beginPath(); line(g, s.p, 0, NP - 1); g.stroke(); } continue; }
          if (s.front !== (which === 2) || (which === 2 && st.mode === 'bloom')) continue; const e = 1 - smooth(s.k * 1.25 - .15); if (e < .02) continue; g.globalAlpha = e * (which === 2 ? .3 : .55); g.strokeStyle = which === 2 ? PAL[s.c].l : SOFT[s.c]; g.lineWidth = which === 2 ? 1.3 : 1 + 1.5 * e; g.beginPath(); line(g, s.p, 0, NP - 1); g.stroke();
        }
        // 同じ色はまとめて1筆で: 細いしん＋まん中だけ太い ごくうすい ぼかし
        P.forEach((L, c) => { if (!L.length) return; g.strokeStyle = SOFT[c]; g.globalAlpha = c === 4 ? .68 : .54; g.lineWidth = 1.35; g.beginPath(); for (const p of L) line(g, p, 0, NP - 1); g.stroke(); g.strokeStyle = PAL[c].c; g.globalAlpha = .26; g.lineWidth = 4.2; g.beginPath(); for (const p of L) line(g, p, 1, NP - 3); g.stroke(); }); g.globalAlpha = 1;
      }
      function drawStick(g, y0, y1, spin) { // くるくる回る しま模様の棒（y0 が上）
        const w = 8; g.save(); api.rr(g, -w, y0, w * 2, y1 - y0, w); const m = g.createLinearGradient(-w, 0, w, 0); m.addColorStop(0, '#fffdf6'); m.addColorStop(.5, '#fff0e2'); m.addColorStop(1, '#d9b3bd'); g.fillStyle = m; g.fill(); g.clip(); g.fillStyle = '#ff86b0'; const o = (((spin * 9) % 34) + 34) % 34; g.beginPath(); for (let y = y0 - 34 + o; y < y1 + 20; y += 34) { g.moveTo(-w, y); g.lineTo(w, y - 14); g.lineTo(w, y); g.lineTo(-w, y + 14); } g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-w * .55, y0, 3, y1 - y0); g.fillStyle = 'rgba(110,40,100,.2)'; g.fillRect(w * .45, y0, w, y1 - y0); g.restore();
      }
      function paintCandy() { // 棒のまわりの けば を、回りこむ順に重ねて1つの雲にする
        const g = sg; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, CS, CS); g.translate(CS / 2, CS / 2); const cs = tf.length; idx.length = 0; const S = st.spin;
        for (let i = 0; i < cs; i++) { const f = tf[i]; f.z = cos(f.th + S); f.h = st.mid + f.u * st.ext * .5; if (f.z < -.3) f.top = false; f.k = f.r + (f.top ? 10 + f.n * .001 : 0); if (f.z > -.62) idx.push(f); }
        if (st.Rm > 16 && cs) { g.fillStyle = mix(mix(PAL[baseP].c, PAL[baseP].d, .3), mix(PAL[baseC].c, PAL[baseC].d, .3), baseK); g.beginPath(); let first = true; for (let i = 0; i < NB; i++) if (rad[i] > st.Rm * .42) { const y = (i - (NB - 1) / 2) * DH, x = rad[i] * .72; if (first) { g.moveTo(-x, y); first = false; } else g.lineTo(-x, y); } for (let i = NB - 1; i >= 0; i--) if (rad[i] > st.Rm * .42) g.lineTo(rad[i] * .72, (i - (NB - 1) / 2) * DH); g.fill(); }
        // 下の層は奥から順。上の層（正面）は けばごとに決まった順で重ね、はしで少しずつあらわれる。正面で色がぱっと入れかわらず、横へ流れて うらへ回る
        const put = (f, a) => { if (a < .01) return; const R = radAt(f.h), si = sin(f.th + S), q = tuftR(f, R); g.globalAlpha = a * Math.min(1, f.g * 1.15); tuft(g, si * R * f.f * .84, f.h * .94 + f.z * R * .1, q, f.c, f.v, f.rot + si * .25, .72 + .28 * abs(f.z)); };
        idx.sort((a, b) => a.z - b.z); for (const f of idx) if (f.z < .9) put(f, 1 - smooth((f.z - .62) / .26)); idx.sort((a, b) => a.k - b.k); for (const f of idx) if (f.z > .12) put(f, smooth((f.z - .12) / .4)); g.globalAlpha = 1;
        // ひとかたまりに見せる光と影
        const Rm = st.Rm + 26, eh = st.ext / 2 + 26; g.globalCompositeOperation = 'source-atop'; g.save(); g.scale(Rm / 100, eh / 100); let m = g.createRadialGradient(-34, -42, 6, 0, 0, 122); m.addColorStop(0, 'rgba(255,253,244,.4)'); m.addColorStop(.36, 'rgba(255,248,244,.12)'); m.addColorStop(.62, 'rgba(170,70,160,.06)'); m.addColorStop(1, 'rgba(98,36,140,.55)'); g.fillStyle = m; g.fillRect(-300, -300, 600, 600); g.restore(); g.globalCompositeOperation = 'source-over';
      }
      function drawCandy(g) {
        if (st.mode === 'gone') return; const L = hyp(st.gx - st.x, st.gy - st.y), an = Math.atan2(st.x - st.gx, st.gy - st.y), sh = st.mode === 'bloom' ? sin(st.t * 62) * smooth((st.t - .35) / .5) * 7 : 0, k = st.mode === 'bloom' ? 1 - smooth((st.t - .55) / .5) * .16 : 1;
        if (glowS.v > .02) { api.glow(g, st.x, st.y, 420 * glowS.v, '#ffd9b8', .8 * glowS.v); }
        api.shadow(g, st.x, SY + 40, st.Rm * .9 + 26, st.Rm * .24 + 10, st.mode === 'bloom' ? .12 : .3, '#24123f');
        g.save(); g.translate(st.x + sh, st.y); g.rotate(an); drawStick(g, -76 - Math.max(0, 20 - st.Rm), L + (st.mode === 'bloom' ? 40 : 86), st.spin);
        if (tf.length) { paintCandy(); const sv = st.mode === 'bloom' ? .19 : .3, v = clamp(sq.v, -sv, sv), sk = clamp(-st.cvx * .00016, -.22, .22); g.transform(k * (1 + v), 0, sk, k * (1 - v), 0, 0); g.drawImage(scratch, -CS / 2, -CS / 2, CS, CS); winding(g); hairs(g); }
        g.restore();
      }
      function winding(g) { // いま巻きついた糸が、表面をくるりと回って わたになじむ
        g.lineCap = 'round'; for (const w of wraps) { const q = w.t / .75, h = st.mid + w.u * st.ext * .5, R = Math.max(12, radAt(h)) * .94, e = .15 + (Math.PI - .3) * clamp(q * 1.5 + w.a * .3 - .2, 0, 1), a0 = Math.max(.1, e - w.l); if (e <= a0) continue; const al = Math.min(1, (1 - q) * 1.8) * Math.min(1, w.t * 9); const A0 = dir > 0 ? Math.PI - e : a0, A1 = dir > 0 ? Math.PI - a0 : e; g.beginPath(); g.ellipse(0, h * .94, R, R * .26, -.06, A0, A1); g.globalAlpha = al * .22; g.strokeStyle = PAL[w.c].l; g.lineWidth = 6; g.stroke(); g.globalAlpha = al * .4; g.lineWidth = 1.2; g.stroke(); } g.globalAlpha = 1;
      }
      function hairs(g) { // ふちからのびる、ほつれ毛
        g.lineCap = 'round'; g.lineWidth = 1.2; const n = Math.min(20, tf.length); for (let i = 0; i < n; i++) { const f = tf[tf.length - 1 - i], R = radAt(f.h), si = sin(f.th + st.spin), x = si * R * .98, y = f.h * .96, e = 16 + (i % 5) * 7, o = si > 0 ? 1 : -1, wv = sin(t * 3 + i) * 6; g.globalAlpha = .5 * abs(si) * f.g; g.strokeStyle = PAL[f.c].l; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + o * e, y + wv * .5 - 4, x + o * (e + 8) - st.cvx * .02, y - 14 + wv - st.cvy * .02); g.stroke(); } g.globalAlpha = 1;
      }
      function drawFolk(g, c) {
        const look = lookAt(c.x, c.y - 70 * c.s), blink = (t + c.ph) % 3.9 < .13, ny = -Math.max(0, c.hop.v) * 26 * c.s * .5, near = c.state === 'wait' && st.n > FULL * .7, st2 = c.mv ? sin(t * 13) : sin(t * 2.2 + c.ph) * .35, lx = c.lean * -26;
        api.friend(g, c.kind, { x: c.x + lx, y: c.y + ny - (c.mv ? abs(sin(t * 13)) * 7 * c.s * .5 : 0), s: c.s, ...look, joy: c.joy, arm: c.state === 'take' ? .75 : near ? .62 + sin(t * 8) * .12 : c.joy, blink, tilt: c.lean * -.12 + sin(t * 1.7 + c.ph) * .025, step: st2, t: t + c.ph, scarf: c.sc });
        if (c.puff > .02) { const s = c.s, hy = c.y + ny - 59 * s, q = smooth(c.puff * 1.6), ch = sin(t * 15); for (const d of [-1, 1]) { const x = c.x + lx + d * 25.5 * s, y = hy + ch * d * 1.2 * s, r = 14 * s * q * (1 + ch * .05 * d); const m = g.createRadialGradient(x - r * .3, y - r * .4, 1, x, y, r * 1.1); m.addColorStop(0, tone(FACE[c.kind], .4)); m.addColorStop(.7, FACE[c.kind]); m.addColorStop(1, tone(FACE[c.kind], -.12)); g.fillStyle = m; g.beginPath(); g.ellipse(x, y, r * 1.05, r * .95, 0, 0, TAU); g.fill(); api.glow(g, x + d * r * .1, y + r * .12, r * .8, '#ff7f96', .75, false); } if (c.bit >= 0) { g.globalAlpha = Math.min(1, q * 1.4); for (const [dx, dy, e] of [[-13, 8, 8], [12, 10, 6]]) tuft(g, c.x + lx + dx * s, hy + dy * s, e * s, c.bit, dx & 3); g.globalAlpha = 1; } }
      }
      const lookAt = (x, y) => { const tr = treats[treats.length - 1], fx = tr ? tr.x : finger.on ? finger.x : st.x, fy = tr ? tr.y : finger.on ? finger.y : st.y; return { lookX: clamp((fx - x) / 260, -1, 1), lookY: clamp((fy - y) / 260, -1, 1) }; };

      function draw(g, view) {
        /* 空 */
        const u = clamp(sunset + flash * .18, 0, 1), m = g.createLinearGradient(0, -20, 0, 640); [0, .3, .58, .84, 1].forEach((q, i) => m.addColorStop(q, mix(SK0[i], SK1[i], u))); g.fillStyle = m; g.fillRect(view.x, view.y, view.w, Math.max(0, 700 - view.y));
        g.fillStyle = '#fff6e0'; for (let k = 0; k < 6; k++) { g.globalAlpha = (.35 + .5 * abs(sin(t * .9 + k * .52))) * (1 - sunset * .55); g.beginPath(); for (let i = k; i < stars.length; i += 6) { const s = stars[i]; g.moveTo(s.x + s.r, s.y); g.arc(s.x, s.y, s.r, 0, TAU); } g.fill(); }
        for (let i = 0; i < 12 && gemV > i + .02; i++) { const k = clamp(gemV - i, 0, 1), x = 250 + ((i * .618 + .13) % 1) * 960, y = 132 + ((i * .414 + .3) % 1) * 150, r = (7 + (i % 3) * 2) * k * (1 + .18 * sin(t * 1.7 + i * 2)); api.glow(g, x, y, r * 3.4, PAL[i % 5].l, .7 * k); g.globalAlpha = 1; g.fillStyle = PAL[i % 5].l; api.starPath(g, x, y, r, 0, 4, .36); g.fill(); } g.globalAlpha = 1;
        api.glow(g, 1010, 204, 130, '#fff0c0', .5); api.ball(g, 1010, 204, 40, '#ffedb8', { shine: 0 });
        for (let i = 0; i < 4; i++) { const x = ((i * 470 + t * (5 + i)) % 1900) - 260, y = 330 + i * 38; g.globalAlpha = .3; g.fillStyle = mix('#b67cc4', '#ffd3dc', u); g.beginPath(); g.ellipse(x, y, 190, 9, 0, 0, TAU); g.ellipse(x + 60, y - 11, 110, 7, 0, 0, TAU); g.fill(); } g.globalAlpha = 1;
        g.globalAlpha = 1 - u * .85; g.drawImage(bank[0], BLEED.x, 310, BLEED.w, 230); g.globalAlpha = u; g.drawImage(bank[1], BLEED.x, 310, BLEED.w, 230); g.globalAlpha = 1;
        for (const tr of treats) drawRays(g, tr);
        g.drawImage(mid, BLEED.x, MY, BLEED.w, MH);
        /* 糸につるした小さなちょうちん */
        g.strokeStyle = 'rgba(66,40,96,.75)'; g.lineWidth = 2.5; for (const [x0, y0, x1, y1, sag] of strings) { g.beginPath(); for (let i = 0; i <= 10; i++) { const q = i / 10; g.lineTo(lerp(x0, x1, q), lerp(y0, y1, q) + sin(q * Math.PI) * sag); } g.stroke(); }
        for (const o of mini) { const a = sin(t * 1.3 + o.ph) * .12; g.save(); g.translate(o.x, o.y); g.rotate(a); if (o.lit > .02) api.glow(g, 0, 17, 46, o.c, .85 * o.lit); g.fillStyle = mix(mix(o.c, '#5a4a92', .5), mix(o.c, '#fff6c8', .5), o.lit); g.beginPath(); g.ellipse(0, 17, 12.5, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#5b3a6c'; g.fillRect(-6, 1, 12, 4); g.fillRect(-5, 30, 10, 3.5); g.restore(); }
        for (const c of clouds) if (c.t > 1.7) drawCloud(g, c); // 空の子は電球のひもより手前（顔に電球が重ならない）
        /* やぐらとおどりの輪 */
        const ring = (front) => { for (const d of dancers) { const s = sin(d.a); if ((s > 0) !== front) continue; const q = .6 + s * .09, b = sin(beat / 1.9 * TAU), hop = Math.max(0, d.hop.v) * 16 + abs(sin(beat / 1.9 * Math.PI * 2)) * 5, x = 205 + cos(d.a) * 172, y = 664 + s * 30; api.shadow(g, x, y, 25 * q * 1.4, 7, .35); api.friend(g, d.kind, { x, y: y - hop, s: q * 1.12, arm: .5 + b * .5, joy: cheerT > 0 ? 1 : .2, lookX: clamp(-cos(d.a), -1, 1) * .5, step: sin(beat / 1.9 * TAU * 2), t: t + d.a, tilt: b * .07, scarf: d.sc }); } };
        api.shadow(g, 205, 662, 130, 22, .5, '#2a1c50'); ring(false); g.drawImage(yagura, 55, 300, 300, 380); drawDrum(g); ring(true);
        /* 客 */
        for (let i = queue.length - 1; i >= 0; i--) { const c = queue[i]; if (!c.behind) drawFolk(g, c); } if (queue[0].behind) drawFolk(g, queue[0]);
        g.drawImage(counter, BLEED.x, CY, BLEED.w, BLEED.y + BLEED.h - CY);
        /* ぽろ */
        const pl = lookAt(148, 850), ph = Math.max(0, poro.hop.v) * 18; api.shadow(g, 150, 912, 66, 14, .4); api.buddy(g, { x: 148, y: 910 - ph, s: 1.5, ...pl, joy: Math.max(poro.joy, poro.throw), blink: t % 3.7 < .13, tilt: sin(t * 1.4) * .02 + poro.throw * .1, step: poro.joy > .3 ? sin(t * 11) : 0, t });
        /* 機械 */
        g.drawImage(machA, MX, MT, MW, MHH); const P = PAL[potC], sw = st.mode === 'bloom' ? .3 : .85;
        g.save(); g.translate(BX, SY + 6); g.scale(1, .385); g.save(); g.rotate(t * 1.15); if (webMix < 1) { g.globalAlpha = (1 - webMix) * sw; g.drawImage(webs[prevColor], -RX * .95, -RX * .95, RX * 1.9, RX * 1.9); } const wr = RX * .95 * (webMix < 1 ? .3 + .7 * easeOut(webMix) : 1); g.globalAlpha = Math.min(1, .3 + webMix) * sw; g.drawImage(webs[color], -wr, -wr, wr * 2, wr * 2); g.restore(); g.globalAlpha = .4 * sw; g.rotate(t * 1.9 + 2); g.drawImage(webs[color], -RX * .7, -RX * .7, RX * 1.4, RX * 1.4); g.restore(); g.globalAlpha = 1;
        drawHead(g, P); drawStrands(g, 0); g.drawImage(machB, MX, MT, MW, MHH);
        for (let i = 0; i < 15; i++) { const a = (.06 + i / 14 * .88) * Math.PI, x = BX + cos(a) * (RX + 11), y = BY + 6 + sin(a) * (RY + 6), on = .5 + .5 * sin(t * (st.mode === 'held' ? 7 : 3) - i * .8), full = st.mode === 'bloom' || flash > .3 ? 1 : on; g.fillStyle = mix('#ffc46a', '#fffbe0', full); g.beginPath(); g.arc(x, y, 6.5, 0, TAU); g.fill(); api.glow(g, x, y, 24, '#ffd98a', .2 + .55 * full); }
        drawHops(g, false); behind.draw(g); drawFluffs(g, true); drawStrands(g, 1); drawCandy(g); drawStrands(g, 2); drawBalls(g); drawHops(g, true);
        /* 上の布と明かり */
        for (let i = -2; i < 14; i++) { const x = i * NW - 40, a = sin(t * .9 + i * .55) * .035 + chime.a.v * .02; g.save(); g.transform(1, 0, a, 1, x, -14); g.drawImage(noren[i & 1], 0, 0, NW + 1, NH); g.restore(); }
        const bm = g.createLinearGradient(0, -40, 0, 16); bm.addColorStop(0, '#d98f68'); bm.addColorStop(1, '#8e4c58'); g.fillStyle = bm; g.fillRect(view.x, Math.min(view.y, -60), view.w, 74 + Math.max(0, -60 - view.y)); g.fillStyle = 'rgba(60,20,80,.25)'; g.fillRect(view.x, 14, view.w, 8);
        for (const l of lamps) { const f = .5 + .12 * sin(t * 2.3 + l.x) + l.lit * .5; g.save(); g.translate(l.x, l.y - 84); g.rotate(l.a.v * .5); api.glow(g, 0, 164, 150, LC[l.k], f * .8); g.strokeStyle = '#6a4170'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 86); g.stroke(); g.drawImage(lantern[l.k], -62, 78, 124, 162); if (l.lit > .02) api.glow(g, 0, 162, 74, '#fff3c0', l.lit * .7); g.restore(); }
        drawChime(g);
        for (const v of waves) if (v.t > 0) { const q = easeOut(v.t / .9), r = 130 + q * 470; g.globalAlpha = Math.pow(1 - v.t / .9, 1.4); g.drawImage(halo, v.x - r, v.y - r, r * 2, r * 2); } g.globalAlpha = 1;
        for (const tr of treats) drawTreat(g, tr); for (const c of clouds) if (c.t <= 1.7) drawCloud(g, c);
        drawFluffs(g, false); motes.draw(g);
      }
      function drawFluffs(g, back) {
        for (const f of fluffs) { if (!f.bk === back) continue; const q = f.t / f.life; g.globalAlpha = Math.min(1, (1 - q) * 5); const r = f.s * 2 * (.12 + .88 * easeOut(f.t * 4.5)) * (1 - q * q * .75); g.save(); g.translate(f.x, f.y); g.rotate(f.rot); g.drawImage(wisps[f.c][f.v & 1], -r, -r, r * 2, r * 2); g.restore(); } g.globalAlpha = 1;
      }
      function drawCloud(g, c) { if (c.bye >= 1) return; const w = 300 * c.s, u = clamp(c.t / 3.4, 0, 1), v = clamp(c.sq.v, -.3, .3); api.glow(g, c.x, c.y, w * .62, '#6a3fa8', .3 * u); api.glow(g, c.x, c.y, w * .8, '#ffd0e0', .3 * (1 - u)); g.save(); g.translate(c.x, c.y); g.rotate(sin(t * .4 + c.ph) * .05); g.scale(1 + v, 1 - v); g.globalAlpha = c.bye ? 1 - c.bye * c.bye : 1; g.drawImage(cloudCv[c.i], -w / 2, -w / 2, w, w); g.restore(); }
      function drawDrum(g) { const x = 205, y = 476, k = 1 + drum * .07; api.friend(g, 'frog', { x: x + 44, y: 492, s: .72, arm: .35 + drum * .6, joy: cheerT > 0 ? 1 : 0, lookX: -.7, t }); g.save(); g.translate(x - 18, y - 30); g.scale(k, k); api.ball(g, 0, 0, 32, '#c9513f', { shine: 0 }); const m = g.createRadialGradient(-8, -9, 2, 0, 0, 26); m.addColorStop(0, '#fffaf0'); m.addColorStop(1, '#f1d6b4'); g.fillStyle = m; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.fill(); g.strokeStyle = '#7b3a3c'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 9, 0, 2.2); g.stroke(); g.beginPath(); g.arc(0, 0, 9, 3.1, 5.4); g.stroke(); g.restore(); if (drum > .05) { g.globalAlpha = drum * .7; g.strokeStyle = '#fff2c8'; g.lineWidth = 3; g.beginPath(); g.arc(x - 18, y - 30, 34 + (1 - drum) * 34, 0, TAU); g.stroke(); g.globalAlpha = 1; } }
      function drawHead(g, P) { // ざらめが溶けて糸になる、まん中の回るつぼ
        const k = headKick.v, y = SY; api.glow(g, BX, y - 8, 120 + k * 60, P.c, .8); g.save(); g.translate(BX, y); g.scale(1 + k * .1, 1 - k * .1); let m = g.createLinearGradient(-46, 0, 46, 0); m.addColorStop(0, '#fff6ee'); m.addColorStop(.35, '#e8d2ea'); m.addColorStop(.7, '#a98ac8'); m.addColorStop(1, '#7a5cab'); g.fillStyle = m; g.beginPath(); g.ellipse(0, 12, 50, 20, 0, 0, Math.PI); g.lineTo(-50, -10); g.lineTo(50, -10); g.closePath(); g.fill(); g.beginPath(); g.ellipse(0, -10, 50, 20, 0, 0, TAU); g.fill();
        for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 5, s = sin(a); if (s < -.1) continue; g.fillStyle = alpha(P.l, .5 + .5 * s); api.rr(g, cos(a) * 49 - 3.5 * (.4 + s * .6), -6 + s * 17, 7 * (.4 + s * .6), 15, 3); g.fill(); }
        m = g.createRadialGradient(-10, -16, 3, 0, -11, 42); m.addColorStop(0, '#ffffff'); m.addColorStop(.35, P.l); m.addColorStop(1, P.d); g.fillStyle = m; g.beginPath(); g.ellipse(0, -11, 38, 14, 0, 0, TAU); g.fill(); g.restore(); api.glow(g, BX, y - 12, 44, '#ffffff', .5);
      }
      const sugarCv = [0, 1, 2, 3, 4].map(c => api.layer(100, 100, g => { const P = PAL[c]; api.ball(g, 50, 50, 41, P.c); g.fillStyle = P.l; for (let i = 0; i < 14; i++) { const a = i * 2.4 + c, d = 41 * (.2 + (i % 5) * .15), s = 1.8 + (i % 3) * 1.4; g.globalAlpha = .4 + (i % 4) * .13; g.save(); g.translate(50 + cos(a) * d, 50 + sin(a) * d); g.rotate(a); g.fillRect(-s, -s, s * 2, s * 2); g.restore(); } }));
      function sugar(g, x, y, r, c, ph) { const k = r / 41 * 50; g.drawImage(sugarCv[c], x - k, y - k, k * 2, k * 2); g.fillStyle = '#ffffff'; const i = floor(t * 1.3 + ph) % 7, u = (t * 1.3 + ph) % 1, a = i * 2.4 + ph, s = 5 * sin(u * Math.PI); g.beginPath(); api.starPath(g, x + cos(a) * r * .5, y - 4 + sin(a) * r * .45, s * 1.7, 0, 4, .34); g.fill(); }
      function drawBalls(g) {
        for (const b of balls) { const r = 41; api.shadow(g, b.x + 5, b.y + 36, 62, 17, .42); const m = g.createLinearGradient(b.x - 50, 0, b.x + 50, 0); m.addColorStop(0, '#fffaf0'); m.addColorStop(.6, '#ffe3d2'); m.addColorStop(1, '#dca9a8'); g.fillStyle = '#c98d92'; g.beginPath(); g.ellipse(b.x, b.y + 10, 50, 15, 0, 0, TAU); g.fill();
          if (b.hop < 0) { const v = clamp(b.s.v, -.3, .3); g.save(); g.translate(b.x, b.y + 14); g.scale(b.grow * (1 + v), b.grow * (1 - v)); sugar(g, 0, -20, r, b.c, b.c); g.restore(); }
          g.fillStyle = m; g.beginPath(); g.moveTo(b.x - 50, b.y + 10); g.ellipse(b.x, b.y + 10, 50, 15, 0, Math.PI, 0, true); g.quadraticCurveTo(b.x + 40, b.y + 38, b.x + 34, b.y + 44); g.ellipse(b.x, b.y + 44, 34, 9, 0, 0, Math.PI); g.quadraticCurveTo(b.x - 40, b.y + 38, b.x - 50, b.y + 10); g.fill(); g.strokeStyle = alpha(PAL[b.c].d, .55); g.lineWidth = 4; g.beginPath(); g.ellipse(b.x, b.y + 24, 44, 13, 0, .25, Math.PI - .25); g.stroke(); }
      }
      function drawHops(g, front) {
        for (const b of balls) if (b.hop >= 0 && (b.hop < .55) === front) { const u = b.hop, x = lerp(b.x, BX, u), y = lerp(b.y - 6, SY - 20, u) - sin(u * Math.PI) * 230, s = lerp(1, .62, u); api.glow(g, x, y, 80, PAL[b.c].c, .7); g.save(); g.translate(x, y); g.rotate(u * 5); g.scale(s, s); sugar(g, 0, 0, 41, b.c, b.c); g.restore(); }
      }
      function drawChime(g) { const a = chime.a.v; g.save(); g.translate(chime.x, 0); g.rotate(a * .3); g.strokeStyle = 'rgba(255,240,250,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 90); g.lineTo(0, 138); g.stroke(); const m = g.createRadialGradient(-10, 150, 3, 0, 160, 34); m.addColorStop(0, 'rgba(255,255,255,.95)'); m.addColorStop(.5, 'rgba(190,232,255,.55)'); m.addColorStop(1, 'rgba(120,190,255,.75)'); g.fillStyle = m; g.beginPath(); g.moveTo(-24, 176); g.bezierCurveTo(-40, 126, 40, 126, 24, 176); g.ellipse(0, 176, 24, 6, 0, 0, Math.PI); g.fill(); api.flower(g, 6, 160, 9, '#ff8fb4'); g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(-12, 152, 4, 8, .4, 0, TAU); g.fill(); g.translate(0, 180); g.rotate(a * .7); g.strokeStyle = 'rgba(255,240,250,.8)'; g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 18); g.stroke(); g.fillStyle = '#ffeef4'; g.fillRect(-9, 18, 18, 42); g.fillStyle = '#ff9cc2'; g.fillRect(-9, 26, 18, 5); g.fillStyle = '#8fb4ff'; g.fillRect(-9, 38, 18, 5); g.restore(); }
      const lightOf = tr => tr.phase === 'pop' ? smooth(tr.t * 2) : tr.phase === 'show' ? 1 - smooth((tr.t - 1.1) / .5) : 0;
      function drawRays(g, tr) { const a = lightOf(tr); if (a < .01) return; api.glow(g, tr.x, tr.y, 560, '#ffdcb0', .5 * a); g.save(); g.translate(tr.x, tr.y); g.rotate(t * .22); g.globalAlpha = .7 * a; g.globalCompositeOperation = 'lighter'; const q = 620 * (tr.phase === 'pop' ? .4 + .6 * easeOut(tr.t) : 1); g.drawImage(rays, -q, -q, q * 2, q * 2); g.restore(); }
      function drawTreat(g, tr) {
        if (tr.phase === 'done') return; const big = tr.phase === 'pop' || tr.phase === 'show', a = lightOf(tr);
        if (a > .01) api.glow(g, tr.x, tr.y, 380, '#ffdcb0', .3 * a);
        if (tr.phase === 'pop' && glowS.v > .02) api.glow(g, tr.x, tr.y, 420 * glowS.v, '#ffd9b8', .8 * glowS.v); if (tr.phase === 'pop') bakeTreat(tr, popGr(tr), false, tr.mo); const q0 = 1 - smooth(tr.age / .3); if (q0 > 0) api.shadow(g, tr.x, SY + 40, 150, 44, .12 * q0, '#24123f'); const v = clamp(tr.sq.v, -.35, .35), s = tr.s * 1.06; g.save(); g.translate(tr.x, tr.y + (big ? 0 : 0)); g.rotate(tr.rot); g.scale(s * (1 + v), s * (1 - v)); drawStick(g, 60, lerp(262, tr.l0, q0), tr.sp0 + tr.sd * (tr.age * 2 + 2.2 * (1 - Math.exp(-6 * tr.age))));
        // 巻いた綿の絵の上に、同じ色の けばでできた絵がとけこみ、そこから動物の形へ ふくらむ
        if (tr.phase === 'pop' && tr.t < .42) { const k = CS * tr.kc * (1 + .12 * smooth(tr.t / .4)); g.globalAlpha = 1 - smooth((tr.t - .2) / .2); g.drawImage(scratch, -k / 2, -k / 2, k, k); g.globalAlpha = smooth(tr.t / .24); } g.drawImage(treatCv[tr.cv], -TW / 2, -TW / 2 - 24, TW, TW); g.globalAlpha = 1; g.restore();
      }

      /* ================= 指 ================= */
      const finger = { on: false, x: 0, y: 0 };
      function down(p) {
        finger.on = true; finger.x = p.x; finger.y = p.y; motes.add({ x: p.x, y: p.y, r: 38, kind: 'ring', color: '#fff0f6', life: .4 });
        for (const tr of treats) if ((tr.phase === 'show' || tr.phase === 'pop') && hyp(p.x - tr.x, p.y - tr.y) < 210) { tr.sq.kick(5); sfx.fx('giggle'); puffAt(p.x, p.y, 7, tr.bands[floor(api.rand() * 24)], 240, 22); sparkle(p.x, p.y, 4, 240); return; }
        for (const b of balls) if (hyp(p.x - b.x, p.y - b.y) < 74) { dropBall(b, false); return; }
        if (nearMachine(p.x, p.y)) { if (grab(p)) return; puffAt(p.x, p.y, 4, color, 150, 18); headKick.kick(3); sfx.fx('rub', { vol: .6 }); return; }
        for (const l of lamps) if (hyp(p.x - l.x, p.y - l.y - 78) < 88) { l.a.kick(p.x < l.x ? 3 : -3); l.lit = 1; sfx.note('marimba', 2 + l.k * 2, { vol: .16 }); sparkle(l.x, l.y + 76, 6, 220, '#ffe9a0'); return; }
        if (abs(p.x - chime.x) < 60 && p.y < 260) { chime.a.kick(4); sfx.note('bell', 9, { vol: .1 }); sfx.note('bell', 11, { vol: .07, delay: .16 }); sparkle(chime.x, 180, 5, 180); return; }
        for (const c of clouds) if (hyp(p.x - c.x, p.y - c.y) < 105 * c.s / .7) { c.sq.kick(5); sfx.note('flute', 3 + c.i, { vol: .12 }); puffAt(c.x, c.y, 6, c.c, 170, 18); return; }
        for (const c of queue) if (!c.behind && hyp(p.x - c.x, p.y - (c.y - 60 * c.s)) < 62 * c.s) { c.hop.kick(8); c.joy = 1; sfx.fx('giggle', { deg: c.i }); motes.add({ x: c.x, y: c.y - 120 * c.s, vy: -70, r: 15, kind: 'heart', color: '#ff8fb4', life: .9 }); return; }
        if (hyp(p.x - 148, p.y - 840) < 110) { poro.hop.kick(9); poro.joy = 1; sfx.fx('giggle', { deg: 2 }); motes.add({ x: 148, y: 730, vy: -70, r: 15, kind: 'heart', color: '#ff8fb4', life: .9 }); return; }
        if (abs(p.x - 205) < 130 && p.y > 290 && p.y < 530) { drum = 1; sfx.fx('thud', { vol: .7, deg: 3 }); for (const d of dancers) d.hop.kick(7); sparkle(187, 446, 5, 200); return; }
        if (p.x < 420 && p.y > 530 && p.y < 730) { for (const d of dancers) d.hop.kick(6); sfx.note('marimba', 4, { vol: .14 }); puffAt(p.x, p.y, 3, color, 120, 14); return; }
        if (p.y < 150) { chime.a.kick(1.4); sfx.fx('rub', { vol: .6 }); puffAt(p.x, p.y, 3, 0, 110, 14); return; }
        puffAt(p.x, p.y, 5, floor(api.rand() * 5), 130, 18); if (p.y < 560) { sparkle(p.x, p.y, 4, 160, '#fff3c4'); sfx.note('musicbox', 4 + floor((560 - p.y) / 90), { vol: .1 }); } else sfx.fx('pop', { vol: .5, deg: 1 });
      }
      function move(p) { finger.x = p.x; finger.y = p.y; if (st.mode === 'held') { st.tx = p.x; st.ty = p.y; } else if (st.mode === 'idle' && nearMachine(p.x, p.y)) grab(p); else if (st.mode !== 'idle' && nearMachine(p.x, p.y) && hyp(p.x - p.px, p.y - p.py) > 14 && poke <= 0) { poke = .09; puffAt(p.x, p.y, 1, color, 80, 15); } }
      function up() { finger.on = false; if (st.mode === 'held') { st.mode = 'idle'; sq.kick(1.6); } }

      // 前にこの部屋で作った空の子・おどりの輪をもどす（知らない中身なら、はじめての状態）
      { const M = api.memo || {}, num = (v, a) => Number.isFinite(v) && v >= 0 ? Math.min(1e6, floor(v)) : a, sk = Array.isArray(M.sky) ? M.sky.filter(o => o && SHAPES[o.n] && num(o.s, 99) < SLOT.length && typeof o.g === 'string' && o.g.length === GN * GN && /^[0-5]+$/.test(o.g)).slice(0, SLOT.length) : [];
        if (M.v === 1 && num(M.made, 0) > 0) {
          made = num(M.made, 0); cloudI = num(M.next, sk.length); gems = gemV = clamp(made - SLOT.length, 0, 12); sunset = sunsetTo = clamp(made / 5, 0, 1); if (Array.isArray(M.log)) for (const n of M.log) if (SHAPES[n] && !log.includes(n)) log.push(n);
          sk.forEach((o, j) => { const i = (cloudI + 2 + j) % cloudCv.length; bakeTreat({ cv: 0, name: o.n, grid: o.g }, () => 1); bakeCloud(i, treatCv[0]); const c = mkCloud(i, o.s, +o.g[78]); c.t = 99; clouds.push(c); sky.push({ n: o.n, g: o.g, s: o.s }); });
          if (Array.isArray(M.fans)) { const F = M.fans.filter(f => Array.isArray(f) && roster.includes(f[0])).slice(-6); if (F.length > 2) { dancers.length = 0; F.forEach(([kind, sc], i) => dancers.push({ kind, a: i / F.length * TAU, sc: PAL.some(p => p.c === sc) ? sc : null, in: 1, hop: api.spring(0, 180, 10) })); } }
          rosterI = num(M.who, 3); queue.length = 0; let k = rosterI + roster.length - 3; for (let j = 0; queue.length < 3 && j < 24; j++) { const n = roster[k++ % roster.length]; if (!dancers.some(d => d.kind === n) && !queue.some(c => c.kind === n)) queue.push(mkCust(n, queue.length)); } rosterI = k % roster.length;
        } }
      // きれいな絵で始まるよう、渦を先に回しておく
      for (let i = 0; i < 200; i++) { emit += 13 / 60; while (emit >= 1) { emit--; emitStrand(color); } for (const s of strands) if (s.on) { s.age += 1 / 60; s.r += (165 * (1 - s.r / 385) + 7) / 60; s.a += (2.5 - s.r / 385 * 1.25) / 60; if (s.age > s.life) s.on = false; else shape(s); } }
      return {
        update, draw, down, move, up,
        hint() {
          if (st.mode !== 'idle' && st.mode !== 'held') return null; const [rx, ry, cy] = [[165, 96, 772], [54, 178, 728], [300, 24, 786]][made % 3], P = [[st.gx, st.gy]], a0 = Math.atan2((st.gy - cy) / ry, (st.gx - BX) / rx); for (let i = 1; i <= 28; i++) { const a = a0 + i / 28 * TAU * 1.75, k = Math.min(1, i / 5); P.push([lerp(st.gx, BX + cos(a) * rx, k), lerp(st.gy, cy + sin(a) * ry, k)]); } return { path: P, ms: 2700 };
        },
        state() { let f = 0; for (const s of strands) if (s.on && !s.caught) f++; return { t: +t.toFixed(2), mode: st.mode, n: st.n, r: Math.round(st.Rm), h: Math.round(st.ext), fv: +st.fv.toFixed(2), x: Math.round(st.x), y: Math.round(st.y), color, threads: f, made, log: log.join(), pal: hist.reduce((q, c) => { q[c]++; return q; }, [0, 0, 0, 0, 0]).join(), nib: st.nib ? st.nib.c.kind : '', gems, treat: treats.map(q => q.name + ':' + q.phase), clouds: clouds.length, dancers: dancers.length, sky: +sunset.toFixed(2), who: queue[0].kind }; },
      };
    },

    thumb(g, t, k) {
      const { TAU } = k, s = g.createLinearGradient(0, 0, 0, 210); s.addColorStop(0, '#3a358c'); s.addColorStop(.6, '#a866b4'); s.addColorStop(1, '#ffb0a8'); g.fillStyle = s; g.fillRect(0, 0, 300, 210);
      for (const [x, c] of [[42, '#ff7f86'], [258, '#ffb35c']]) { const y = 48 + Math.sin(t * 1.6 + x) * 3; k.glow(g, x, y, 66, c, .9); k.ball(g, x, y, 24, c, { shine: .3 }); g.fillStyle = '#5b3a6c'; g.fillRect(x - 11, y - 27, 22, 6); g.fillRect(x - 11, y + 21, 22, 6); g.strokeStyle = 'rgba(255,246,214,.6)'; g.lineWidth = 1.6; g.beginPath(); for (const o of [-9, 0, 9]) { g.moveTo(x - 21, y + o); g.quadraticCurveTo(x, y + o + 6, x + 21, y + o); } g.stroke(); }
      const u = (t * .16) % 1, gr = .35 + .65 * k.smooth(u / .8), pop = u > .92 ? 1 - (u - .92) / .08 : 1, R = 72 * gr * pop, cols = ['#ff9cc6', '#ffb8d6', '#c3a0ff', '#ff9cc6', '#86cdff', '#ffb8d6'];
      g.fillStyle = '#ff8db9'; g.beginPath(); g.ellipse(150, 196, 118, 34, 0, 0, TAU); g.fill(); g.fillStyle = '#4a3688'; g.beginPath(); g.ellipse(150, 190, 104, 25, 0, 0, TAU); g.fill();
      g.lineCap = 'round'; g.lineWidth = 2.6; for (let i = 0; i < 9; i++) { const a = t * 2.6 + i * .7; g.strokeStyle = i % 3 ? 'rgba(255,190,220,.85)' : '#ffffff'; g.beginPath(); g.ellipse(150, 186 - (i % 4) * 9, 40 + (i % 4) * 19, 10 + (i % 4) * 5, 0, a, a + 1.5); g.stroke(); }
      const x = 150 + Math.cos(t * 2.6) * 9, y = 104 + Math.sin(t * 2.6) * 4; g.strokeStyle = '#fff4ea'; g.lineWidth = 8; g.beginPath(); g.moveTo(x, y - 20); g.lineTo(150, 196); g.stroke();
      for (let i = 0; i < 17; i++) { const a = i * 2.4 + t * 1.6, d = i < 11 ? R * .7 : R * .34, r = R * (i < 11 ? .5 : .52), px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * .92, c = cols[i % 6]; k.shadow(g, px, py, r, r, 1, c); k.shadow(g, px, py, r * .84, r * .84, 1, c); if (i % 2) k.shadow(g, px + r * .2, py + r * .3, r * .55, r * .5, .3, '#d8509a'); k.shadow(g, px - r * .2, py - r * .26, r * .46, r * .42, .72, '#fff4f9'); }
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(255,248,252,.6)'; g.beginPath(); for (let i = 0; i < 7; i++) { const a = i * 1.9 + t * 2.4, q = R * (.35 + i * .09); g.moveTo(x + Math.cos(a) * q, y + Math.sin(a) * q * .9); g.ellipse(x, y, q, q * .9, 0, a, a + 1.1); } g.stroke();
    },
    gift(g, t, k) {
      const { TAU } = k; g.save(); g.rotate(Math.sin(t * 1.8) * .05); g.strokeStyle = '#fff4ea'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, -3); g.lineTo(0, -46); g.stroke(); g.strokeStyle = '#ff86b0'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-3, -8 - i * 11); g.lineTo(3, -13 - i * 11); g.stroke(); }
      for (const [y, w, c, d] of [[-37, 27, '#7cc8ff', '#3f8ee8'], [-58, 33, '#ff93c0', '#e8508f'], [-80, 21, '#ffdf6e', '#f2a030']]) for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * .8 + y, x = Math.cos(a) * w * .5, r = w * .66, yy = y + Math.sin(a) * 6; k.shadow(g, x, yy, r, r, 1, c); k.shadow(g, x, yy, r * .8, r * .8, 1, c); k.shadow(g, x + r * .2, yy + r * .26, r * .55, r * .5, .36, d); k.shadow(g, x - r * .2, yy - r * .24, r * .5, r * .46, .75, '#fffafc'); }
      g.restore();
    },
  });
})();
