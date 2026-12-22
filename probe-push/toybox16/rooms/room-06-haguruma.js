// はぐるまの塔 — ハンドルをぐるぐる回すと、歯車から歯車へ回転が伝わって塔じゅうが動く。
(() => {
  const TAU = Math.PI * 2, PI = Math.PI;
  const M = 13; // 歯の大きさ（全部の歯車で共通。だから必ずかみ合う）
  const BRASS = { hi: '#ffeeb4', mid: '#eab94c', lo: '#a96f28', side: '#7b4b1e', side2: '#935c24' };
  const COPPER = { hi: '#ffd9b8', mid: '#dd8a56', lo: '#9c5334', side: '#6e3522', side2: '#86432b' };
  const IVORY = { hi: '#fffdf0', mid: '#f3e4bc', lo: '#c4a670', side: '#8f7044', side2: '#a98a57' };
  const MINT = { hi: '#dcfff2', mid: '#86d6c0', lo: '#43968a', side: '#286862', side2: '#347c73' };

  // 歯車の輪郭（歯＋抜き穴）。evenodd で塗る
  function gearPath(N, m, holes) {
    const P = new Path2D(), r = N * m / 2, ra = r + m * 0.86, rf = r - m * 1.08, p = TAU / N;
    const at = (a, q) => [Math.cos(a) * q, Math.sin(a) * q];
    for (let i = 0; i < N; i++) {
      const a = i * p, pts = [at(a - 0.345 * p, rf), at(a - 0.31 * p, rf + m * 0.16), at(a - 0.238 * p, r), at(a - 0.165 * p, ra - m * 0.2), at(a - 0.145 * p, ra), at(a - 0.08 * p, ra)];
      if (i === 0) P.moveTo(pts[0][0], pts[0][1]); else P.lineTo(pts[0][0], pts[0][1]);
      P.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
      P.lineTo(pts[3][0], pts[3][1]); P.quadraticCurveTo(pts[4][0], pts[4][1], pts[5][0], pts[5][1]);
      const q = [at(a + 0.08 * p, ra), at(a + 0.145 * p, ra), at(a + 0.165 * p, ra - m * 0.2), at(a + 0.238 * p, r), at(a + 0.31 * p, rf + m * 0.16), at(a + 0.345 * p, rf)];
      P.lineTo(q[0][0], q[0][1]); P.quadraticCurveTo(q[1][0], q[1][1], q[2][0], q[2][1]);
      P.lineTo(q[3][0], q[3][1]); P.quadraticCurveTo(q[4][0], q[4][1], q[5][0], q[5][1]);
    }
    P.closePath();
    if (holes && holes.k) {
      const { k, r0, r1, w } = holes, c = Math.min(13, (r1 - r0) * .34);
      for (let i = 0; i < k; i++) { // 角の丸い窓
        const a0 = i * TAU / k + PI / k, h0 = w / 2 / r0, h1 = w / 2 / r1, s0 = a0 + h0, e0 = a0 + TAU / k - h0, s1 = a0 + h1, e1 = a0 + TAU / k - h1;
        const j0 = c / r0, j1 = c / r1;
        P.moveTo(...at(s1 + j1, r1)); P.arc(0, 0, r1, s1 + j1, e1 - j1);
        P.quadraticCurveTo(...at(e1, r1), ...at(e1 * .85 + e0 * .15, r1 - c)); P.lineTo(...at(e0 * .8 + e1 * .2, r0 + c));
        P.quadraticCurveTo(...at(e0, r0), ...at(e0 - j0, r0)); P.arc(0, 0, r0, e0 - j0, s0 + j0, true);
        P.quadraticCurveTo(...at(s0, r0), ...at(s0 * .8 + s1 * .2, r0 + c)); P.lineTo(...at(s1 * .85 + s0 * .15, r1 - c));
        P.quadraticCurveTo(...at(s1, r1), ...at(s1 + j1, r1)); P.closePath();
      }
    }
    if (holes && holes.dots) for (let i = 0; i < holes.dots; i++) { const [x, y] = at(i * TAU / holes.dots + .3, holes.at); P.moveTo(x + holes.d, y); P.arc(x, y, holes.d, 0, TAU); P.closePath(); }
    return P;
  }
  // a が角 ta のとき、方向 phi にある相手 b の角（歯と谷が向き合う）
  const mesh = (ta, Na, Nb, phi) => phi + PI + (Na * (phi - ta) - PI) / Nb;

  // 光が左上に固定された歯車の面を描く（原点に移動・回転ずみの g に）
  function gearFace(g, P, r, th, C, glow) {
    const lx = -0.62, ly = -0.78, c = Math.cos(-th), s = Math.sin(-th), x = (lx * c - ly * s) * r, y = (lx * s + ly * c) * r;
    let q = g.createLinearGradient(x, y, -x, -y);
    q.addColorStop(0, C.hi); q.addColorStop(0.42, C.mid); q.addColorStop(1, C.lo);
    g.fillStyle = q; g.fill(P, 'evenodd');
    if (glow > 0.01) { g.globalAlpha = Math.min(1, glow) * 0.55; g.fillStyle = '#fff3ae'; g.fill(P, 'evenodd'); g.globalAlpha = 1; }
    q = g.createLinearGradient(x, y, -x, -y);
    q.addColorStop(0, 'rgba(255,255,245,.95)'); q.addColorStop(0.45, 'rgba(255,246,214,.28)'); q.addColorStop(0.6, 'rgba(96,52,20,.10)'); q.addColorStop(1, 'rgba(84,42,16,.45)');
    g.strokeStyle = q; g.lineWidth = r > 100 ? 2.6 : 2.2; g.lineJoin = 'round'; g.stroke(P);
  }

  let TP = null; // 小窓用の輪郭（使い回すだけで、絵は t だけで決まる）

  TOYBOX.room({
    id: '06', slug: 'haguruma', accent: '#2f9c95',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, sfx } = api;
      const E = (a, b, v) => smooth((v - a) / (b - a));
      const back = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; };

      /* ---------- からくりの設計 ---------- */
      const TURNS = 7, AMAX = TURNS * TAU;           // ハンドル7回転でてっぺん
      const FLOOR0 = 956, FLOOR1 = 436, TRAVEL = FLOOR0 - FLOOR1, CX = 255; // かご
      const V = (o, d, ax, ay) => { const l = Math.hypot(ax, ay); return [o[0] + ax / l * d, o[1] + ay / l * d]; };
      const c0 = [1000, 738], c1 = V(c0, 195, -170, -96), cB = V(c1, 273, -265, 64), c6 = V(c1, 156, 12, -155), c4 = V(c0, 208, 166, -126);
      const mk = (c, N, C, holes, par, o) => Object.assign({ x: c[0], y: c[1], N, r: N * M / 2, C, P: gearPath(N, M, holes), par, k: par ? -par.k * par.N / N : 1, phi: par ? Math.atan2(c[1] - par.y, c[0] - par.x) : 0, glow: 0, pop: 0, th: 0 }, o);
      const G0 = mk(c0, 20, BRASS, { k: 5, r0: 46, r1: 84, w: 22 }, null, { band: [100, 9, '#f7d98a'], hub: 40, order: 0 });
      const G1 = mk(c1, 10, COPPER, null, G0, { hub: 17, order: 1, flower: 1 });
      const GB = mk(cB, 32, IVORY, { k: 6, r0: 66, r1: 150, w: 30 }, G1, { band: [172, 17, '#4fb3a5'], hub: 0, order: 2, dots: 12 });
      const G6 = mk(c6, 14, BRASS, { dots: 6, at: 52, d: 13 }, G1, { hub: 20, order: 2, clip: 1 });
      const G4 = mk(c4, 12, MINT, { dots: 6, at: 50, d: 8.5 }, G0, { hub: 0, order: 1 });
      const gears = [GB, G6, G1, G4, G0];
      const setAngles = a => { G0.th = a; for (const G of [G1, GB, G6, G4]) G.th = mesh(G.par.th, G.par.N, G.N, G.phi); };
      const RD = TRAVEL / (TURNS * GB.k * TAU);      // 巻きどうの半径（糸の速さが本当に合う）
      const PU = { x: CX + 48, y: 168, r: 48 }, PG = { x: 373, y: 668, r: 23 };
      const CAR = { x: G4.x, cy: 474 + (G4.y - 612), rx: 117, ry: 24, N: 18, top: 262 };
      const FAN = { x: 1268, y: 806, r: 86, k: G4.k * 1.8 };
      const CLK = { x: 700, y: 238, r: 98 }, DL = 512, DR = 888, LEDGE = 440;
      const KA0 = -1.45, KR = 126;                    // にぎりの位置
      const BUD = { x: 792, y: 984, s: 1.3 };
      const MEL = [0, 2, 3, 2, 4, 3, 2, -1, 1, 2, 3, 1, 2, 1, 0, -1, 0, 2, 3, 4, 5, 4, 3, -1, 4, 3, 2, 1, 2, 3, 4, 5], STEP = AMAX / 32;
      const PEN = [0, 2, 4, 7, 9], nf = (i, base = 523.25) => base * Math.pow(2, (PEN[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);

      /* ---------- 絵の道具 ---------- */
      const lg = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < s.length; i += 2) q.addColorStop(s[i], s[i + 1]); return q; };
      const rg = (g, x0, y0, r0, x1, y1, r1, ...s) => { const q = g.createRadialGradient(x0, y0, r0, x1, y1, r1); for (let i = 0; i < s.length; i += 2) q.addColorStop(s[i], s[i + 1]); return q; };
      const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
      const disc = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
      const oval = (g, x, y, a, b, t = 0) => { g.beginPath(); g.ellipse(x, y, a, b, t, 0, TAU); g.fill(); };
      const arch = (g, x, y, w, h) => { g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w / 2); g.arc(x, y - h + w / 2, w / 2, PI, 0); g.lineTo(x + w / 2, y); g.closePath(); };
      const glowSprite = (c0_, c1_) => api.layer(128, 128, g => { g.fillStyle = rg(g, 64, 64, 2, 64, 64, 64, 0, c0_, 0.35, c1_, 1, c1_.replace(/[\d.]+\)$/, '0)')); g.fillRect(0, 0, 128, 128); }, 1);
      const gold = glowSprite('rgba(255,244,190,.95)', 'rgba(255,206,96,.36)');
      const moon = glowSprite('rgba(226,240,255,.95)', 'rgba(140,186,255,.34)');
      const shadow = glowSprite('rgba(6,38,42,.95)', 'rgba(6,38,42,.62)');
      const dome = api.layer(100, 100, g => {
        g.fillStyle = 'rgba(80,44,16,.35)'; disc(g, 53, 56, 42);
        g.fillStyle = lg(g, 20, 16, 80, 86, 0, '#fff0b8', .45, '#dfa93f', 1, '#8f5a20'); disc(g, 50, 50, 42);
        g.fillStyle = lg(g, 24, 20, 78, 82, 0, '#a86f28', .6, '#f0c25c', 1, '#fff0b8'); disc(g, 50, 50, 31);
        g.fillStyle = rg(g, 40, 36, 2, 50, 50, 28, 0, '#fffbe2', .35, '#f5cf6c', 1, '#b67a2c'); disc(g, 50, 50, 27);
      }, 1.5);

      /* ---------- 動物の人形 ---------- */
      const KIND = [ // 顔, 耳の内, 服, 服の影
        ['#fbf3ea', '#f6b7b4', '#5aa7d6', '#33759f'], ['#b97f4e', '#e8b889', '#e8913f', '#ad5f22'], ['#f0b45f', '#ffe2ae', '#6b9f62', '#3f6f3e'], ['#a9bfd6', '#f1c4cf', '#f0cf5a', '#b88d2a'],
        ['#f8bcb8', '#ee918f', '#5fb8a9', '#317d73'], ['#ee9350', '#fff0dc', '#5b7fc0', '#34528b'], ['#fbfaf4', '#4b4a55', '#e37f86', '#a84d57'], ['#b79bd0', '#f3e3ff', '#4e8f9d', '#2a5f6d'],
      ];
      const paintAnimal = (g, k) => {
        const [fc, inn, co, cs] = KIND[k]; g.translate(60, 146);
        g.fillStyle = cs; for (const d of [-1, 1]) oval(g, d * 15, -4, 14, 7);
        g.fillStyle = lg(g, -30, -60, 34, 0, 0, co, .5, co, 1, cs);
        g.beginPath(); g.moveTo(-18, -62); g.bezierCurveTo(-28, -40, -36, -20, -33, -9); g.quadraticCurveTo(0, 2, 33, -9); g.bezierCurveTo(36, -20, 28, -40, 18, -62); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,.28)'; oval(g, -17, -34, 5, 17, .22);
        g.fillStyle = '#ffe7a0'; disc(g, 0, -38, 4); disc(g, 0, -22, 4);
        const base = (x, y, a, b, t = 0) => { g.fillStyle = fc; oval(g, x, y, a, b, t); };
        if (k === 0) for (const d of [-1, 1]) { base(d * 13, -122, 9, 24, d * .16); g.fillStyle = inn; oval(g, d * 13, -120, 4.5, 16, d * .16); }
        if (k === 1 || k === 6) for (const d of [-1, 1]) { g.fillStyle = k === 6 ? inn : fc; disc(g, d * 24, -106, 12); if (k === 1) { g.fillStyle = inn; disc(g, d * 24, -105, 6.5); } }
        if (k === 2 || k === 5) for (const d of [-1, 1]) { g.fillStyle = fc; g.beginPath(); g.moveTo(d * 31, -90); g.quadraticCurveTo(d * 33, -124, d * 28, -126); g.quadraticCurveTo(d * 14, -120, d * 6, -106); g.fill(); g.fillStyle = inn; g.beginPath(); g.moveTo(d * 27, -98); g.lineTo(d * 27, -118); g.lineTo(d * 14, -107); g.fill(); }
        if (k === 3) for (const d of [-1, 1]) { base(d * 36, -86, 19, 23, d * -.15); g.fillStyle = inn; oval(g, d * 37, -85, 12, 16, d * -.15); }
        if (k === 4) for (const d of [-1, 1]) { g.fillStyle = inn; g.beginPath(); g.moveTo(d * 28, -96); g.quadraticCurveTo(d * 34, -118, d * 24, -118); g.quadraticCurveTo(d * 12, -114, d * 8, -106); g.fill(); }
        if (k === 7) for (const d of [-1, 1]) { g.fillStyle = fc; g.beginPath(); g.moveTo(d * 30, -92); g.lineTo(d * 27, -124); g.lineTo(d * 6, -106); g.fill(); }
        g.fillStyle = fc; oval(g, 0, -82, 34, 30);
        g.fillStyle = lg(g, -20, -110, 24, -52, 0, 'rgba(255,255,255,.55)', .4, 'rgba(255,255,255,0)', .65, 'rgba(90,40,40,0)', 1, 'rgba(90,40,40,.22)'); oval(g, 0, -82, 34, 30);
        if (k === 5) { g.fillStyle = inn; for (const d of [-1, 1]) oval(g, d * 16, -70, 14, 11, d * -.4); }
        if (k === 6) { g.fillStyle = inn; for (const d of [-1, 1]) oval(g, d * 14, -84, 9, 11, d * .5); }
        if (k === 7) { g.fillStyle = inn; for (const d of [-1, 1]) disc(g, d * 13, -85, 12.5); }
        if (k === 1 || k === 2) { g.fillStyle = inn; oval(g, 0, -71, 13, 10); }
        g.fillStyle = 'rgba(240,110,100,.38)'; for (const d of [-1, 1]) oval(g, d * 23, -72, 6.5, 4.5);
        for (const d of [-1, 1]) { g.fillStyle = '#43302c'; oval(g, d * 13, -84, 4.2, 5.2); g.fillStyle = '#fff'; disc(g, d * 13 - 1.4, -86, 1.6); }
        if (k === 3) { g.strokeStyle = fc; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -74); g.quadraticCurveTo(0, -54, 11, -53); g.stroke(); g.strokeStyle = 'rgba(80,80,120,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-5, -65); g.lineTo(6, -66); g.moveTo(-3, -59); g.lineTo(6, -62); g.stroke(); }
        else if (k === 4) { g.fillStyle = inn; oval(g, 0, -73, 11, 8); g.fillStyle = '#c4696c'; oval(g, -4, -73, 2, 3); oval(g, 4, -73, 2, 3); }
        else if (k === 7) { g.fillStyle = '#f2a83c'; g.beginPath(); g.moveTo(-5, -77); g.lineTo(5, -77); g.lineTo(0, -67); g.fill(); }
        else { g.fillStyle = '#6a4038'; oval(g, 0, -75, 4.6, 3.4); g.strokeStyle = '#6a4038'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(-4, -71, 4, .1, PI * .8); g.moveTo(8, -71); g.arc(4, -71, 4, .3, PI * .95); g.stroke(); }
      };
      const animals = KIND.map((_, k) => api.layer(120, 156, g => paintAnimal(g, k)));
      const HORSE = [['#fff6e4', '#e0906e', '#d8c4a0'], ['#bfe6da', '#f2d06a', '#83b7ab'], ['#ffd2bd', '#6fb7ae', '#d19a86'], ['#dccdf0', '#f2a9b8', '#a997c6'], ['#ffe9a6', '#8cb6dc', '#cfae5e']];
      const horses = HORSE.map(([b, mane, sh]) => api.layer(110, 100, g => { // 右を向いた木馬
        g.translate(55, 55); g.fillStyle = sh;
        for (const [x, a] of [[-20, .5], [16, -.6]]) { g.save(); g.translate(x + 4, 12); g.rotate(a); rr(g, -4, 0, 9, 25, 4); g.fill(); g.restore(); }
        g.strokeStyle = mane; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-28, -6); g.quadraticCurveTo(-44, -4, -42, 16); g.stroke();
        g.fillStyle = b; for (const [x, a] of [[-24, .15], [20, -.95]]) { g.save(); g.translate(x, 10); g.rotate(a); rr(g, -5, 0, 10, 27, 5); g.fill(); g.restore(); }
        g.fillStyle = lg(g, -20, -20, 20, 22, 0, '#ffffff', .35, b, 1, sh); oval(g, 0, 3, 31, 18);
        g.fillStyle = b; g.beginPath(); g.moveTo(10, 4); g.quadraticCurveTo(16, -26, 27, -36); g.lineTo(41, -26); g.quadraticCurveTo(34, -10, 29, 12); g.fill();
        oval(g, 37, -27, 15, 9, .55); g.beginPath(); g.moveTo(24, -34); g.lineTo(26, -47); g.lineTo(34, -36); g.fill();
        g.fillStyle = mane; for (let i = 0; i < 5; i++) disc(g, 25 - i * 3.6, -36 + i * 7.5, 6.2);
        rr(g, -13, -17, 22, 13, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, -10, -15, 14, 4, 2); g.fill();
        g.fillStyle = '#4a3530'; disc(g, 35, -31, 2.7);
      }));

      /* ---------- 動かない背景 ---------- */
      const brass = (g, x0, y0, x1, y1) => lg(g, x0, y0, x1, y1, 0, '#ffe9a6', .4, '#e0ab42', 1, '#94601f');
      const wood = (g, x0, y0, x1, y1) => lg(g, x0, y0, x1, y1, 0, '#d99c62', .5, '#b77543', 1, '#7f4a2b');
      const paintHouse = g => {
        // 影
        g.drawImage(shadow, 380, 20, 720, 560);
        g.fillStyle = lg(g, 440, 0, 965, 0, 0, '#fbeecb', .55, '#f1dcab', 1, '#cfae76'); rr(g, 446, 128, 508, 312, 10); g.fill();
        g.fillStyle = lg(g, 0, 128, 0, 190, 0, 'rgba(70,40,20,.42)', 1, 'rgba(70,40,20,0)'); g.fillRect(446, 128, 508, 62);
        g.strokeStyle = 'rgba(170,125,70,.20)'; g.lineWidth = 2; for (let y = 168; y < 430; y += 34) { g.beginPath(); g.moveTo(450, y); g.lineTo(950, y); g.stroke(); }
        // 柱
        for (const x of [446, 574, 804, 934]) { g.fillStyle = lg(g, x, 0, x + 20, 0, 0, '#58b7aa', .4, '#348f86', 1, '#1f6664'); rr(g, x, 128, 20, 312, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 4, 134, 3, 300); }
        // 屋根
        g.save(); g.beginPath(); g.moveTo(700, 16); g.quadraticCurveTo(570, 100, 412, 122); g.quadraticCurveTo(404, 142, 424, 146); g.lineTo(976, 146); g.quadraticCurveTo(996, 142, 988, 122); g.quadraticCurveTo(830, 100, 700, 16); g.closePath();
        g.fillStyle = lg(g, 480, 0, 900, 160, 0, '#e79a72', .45, '#c9704e', 1, '#8c4334'); g.fill(); g.clip();
        for (let j = 0; j < 9; j++) for (let i = -1; i < 24; i++) { const x = 400 + i * 27 + (j % 2) * 13.5, y = 2 + j * 18; g.fillStyle = lg(g, x, y - 6, x + 8, y + 18, 0, 'rgba(255,220,190,.34)', .5, 'rgba(255,200,160,.05)', 1, 'rgba(90,30,24,.32)'); g.beginPath(); g.arc(x, y, 13.5, 0, PI); g.fill(); }
        g.fillStyle = 'rgba(80,30,20,.28)'; g.fillRect(400, 136, 600, 12); g.restore();
        g.strokeStyle = brass(g, 420, 0, 980, 150); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(414, 134); g.quadraticCurveTo(570, 108, 700, 17); g.quadraticCurveTo(830, 108, 986, 134); g.stroke(); g.fillStyle = brass(g, 686, 4, 714, 32); disc(g, 700, 17, 12);
        // 時計の台
        g.fillStyle = 'rgba(80,46,20,.30)'; disc(g, CLK.x + 7, CLK.y + 12, CLK.r + 15);
        g.fillStyle = lg(g, 620, 150, 790, 330, 0, '#fff0b6', .45, '#e2ac42', 1, '#8f5a20'); disc(g, CLK.x, CLK.y, CLK.r + 15);
        g.fillStyle = lg(g, 620, 150, 790, 330, 0, '#a96f28', .7, '#f6cf72', 1, '#fff2bc'); disc(g, CLK.x, CLK.y, CLK.r + 4);
        g.fillStyle = rg(g, CLK.x - 30, CLK.y - 40, 10, CLK.x, CLK.y, CLK.r, 0, '#fffdf2', .7, '#fbf0d2', 1, '#e5cf9e'); disc(g, CLK.x, CLK.y, CLK.r);
        // 文字盤は点と、てっぺんの太陽／月だけ
        for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - PI / 2, q = i % 3 === 0; if (!i) continue; g.fillStyle = q ? '#2f8f88' : '#c9a35c'; disc(g, CLK.x + Math.cos(a) * 80, CLK.y + Math.sin(a) * 80, q ? 7.5 : 4.5); }
        // 戸口
        for (const x of [DL, DR]) {
          g.fillStyle = brass(g, x - 50, 290, x + 50, 440); arch(g, x, 440, 108, 146); g.fill();
          g.fillStyle = lg(g, 0, 300, 0, 440, 0, '#7b3f22', .5, '#c67832', 1, '#f0b150'); arch(g, x, 440, 90, 137); g.fill();
        }
        // ふりこの窓
        g.fillStyle = brass(g, 650, 356, 750, 440); arch(g, 700, 440, 92, 84); g.fill(); g.fillStyle = lg(g, 0, 356, 0, 440, 0, '#1d5a5c', 1, '#2f7f7c'); arch(g, 700, 440, 78, 76); g.fill();
        // ベルの腕
        for (const x of [DL, DR]) { g.strokeStyle = brass(g, x - 30, 150, x + 30, 176); g.lineWidth = 8; g.beginPath(); g.moveTo(x - 32, 166); g.quadraticCurveTo(x, 154, x + 32, 166); g.stroke(); }
      };
      const bg = api.layer(BLEED.w, BLEED.h, g => {
        g.translate(-BLEED.x, -BLEED.y);
        g.fillStyle = lg(g, 0, -60, 300, 1000, 0, '#3aa198', .5, '#2a827e', 1, '#1c6265'); g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        // 積み石
        for (let j = 0; j < 17; j++) for (let i = -1; i < 17; i++) {
          const w = 118, h = 58, x = BLEED.x + i * w + (j % 2) * 59 + 3, y = BLEED.y + j * h + 3, v = api.rand();
          g.fillStyle = v < .5 ? `rgba(190,255,236,${.03 + v * .09})` : `rgba(4,44,52,${(v - .5) * .20})`; rr(g, x, y, w - 6, h - 6, 12); g.fill();
          g.strokeStyle = 'rgba(200,255,240,.07)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 10, y + 1); g.lineTo(x + w - 18, y + 1); g.stroke();
        }
        // 塔の丸み：左右の端は影、まん中奥はほんのり明るく
        g.fillStyle = lg(g, BLEED.x, 0, BLEED.x + BLEED.w, 0, 0, 'rgba(6,44,52,.55)', .17, 'rgba(6,44,52,.06)', .5, 'rgba(6,44,52,0)', .84, 'rgba(6,44,52,.12)', 1, 'rgba(6,44,52,.66)'); g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        g.fillStyle = rg(g, 620, 560, 60, 620, 560, 620, 0, 'rgba(176,244,222,.26)', 1, 'rgba(150,230,210,0)'); g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        // 奥の大きな歯車のレリーフ（静かに沈める）
        g.save(); g.globalAlpha = .13; g.fillStyle = '#083f47'; g.translate(1160, 700); g.scale(1.5, 1.5); g.fill(gearPath(26, 17, { k: 7, r0: 70, r1: 168, w: 34 }), 'evenodd'); g.restore();
        // 天井の梁
        g.fillStyle = lg(g, 0, -60, 0, 34, 0, '#7f4a2b', .7, '#a5673b', 1, '#6b3b22'); g.fillRect(BLEED.x, -60, BLEED.w, 88);
        g.fillStyle = lg(g, 0, 28, 0, 78, 0, 'rgba(4,36,42,.5)', 1, 'rgba(4,36,42,0)'); g.fillRect(BLEED.x, 28, BLEED.w, 50);
        // 左右の柱
        for (const [x, w] of [[-120, 92], [1398, 92]]) { g.fillStyle = lg(g, x, 0, x + w, 0, 0, '#c98d57', .35, '#a9683b', 1, '#6a3a22'); g.fillRect(x, -60, w, 960); }
        // 真ちゅうの管
        g.lineCap = 'round'; g.lineJoin = 'round';
        const pipe = (pts, w) => { for (const [dx, dy, c, ww] of [[7, 10, 'rgba(4,40,46,.35)', w], [0, 0, '#9a6424', w], [-w * .1, -w * .1, '#d9a441', w * .66], [-w * .2, -w * .2, '#ffe7a2', w * .2]]) { g.strokeStyle = c; g.lineWidth = ww; g.beginPath(); pts.forEach((p, i) => i ? (i < pts.length - 1 ? g.arcTo(p[0] + dx, p[1] + dy, pts[i + 1][0] + dx, pts[i + 1][1] + dy, 34) : g.lineTo(p[0] + dx, p[1] + dy)) : g.moveTo(p[0] + dx, p[1] + dy)); g.stroke(); } };
        pipe([[1340, 20], [1340, 560], [1420, 560], [1620, 560]], 20); pipe([[-240, 640], [24, 640], [24, 900]], 18); pipe([[-240, 210], [-60, 210], [-60, 20]], 16);
        for (const [x, y] of [[1340, 200], [1340, 420], [24, 760]]) { g.fillStyle = brass(g, x - 16, y, x + 16, y); rr(g, x - 16, y - 9, 32, 18, 6); g.fill(); }
        // 床
        g.fillStyle = lg(g, 0, 884, 0, 1084, 0, '#a8683c', .25, '#c98a52', 1, '#8a5330'); g.fillRect(BLEED.x, 884, BLEED.w, 200);
        g.lineWidth = 3; for (let i = -14; i <= 24; i++) { g.strokeStyle = 'rgba(92,48,22,.35)'; g.beginPath(); g.moveTo(683 + (i * 74 - 370), 884); g.lineTo(683 + (i * 74 - 370) * 1.7, 1084); g.stroke(); g.strokeStyle = 'rgba(255,220,166,.20)'; g.beginPath(); g.moveTo(686 + (i * 74 - 370), 884); g.lineTo(687 + (i * 74 - 370) * 1.7, 1084); g.stroke(); }
        g.fillStyle = lg(g, 0, 884, 0, 930, 0, 'rgba(60,26,10,.45)', 1, 'rgba(60,26,10,0)'); g.fillRect(BLEED.x, 884, BLEED.w, 46);
        g.fillStyle = lg(g, 0, 862, 0, 890, 0, '#e0a56a', .5, '#b5713f', 1, '#7a4526'); g.fillRect(BLEED.x, 862, BLEED.w, 26);
        // 窓（枠。中の空は毎コマ下に描く）
        g.fillStyle = 'rgba(4,40,46,.32)'; arch(g, 92, 470, 148, 236); g.fill();
        g.fillStyle = wood(g, 20, 230, 160, 470); arch(g, 86, 460, 142, 230); g.fill(); g.fillStyle = 'rgba(70,34,14,.45)'; arch(g, 86, 454, 118, 212); g.fill();
        // かごの通り道
        g.fillStyle = 'rgba(4,42,48,.24)'; rr(g, 180, 150, 152, 816, 20); g.fill();
        for (const x of [184, 326]) { g.fillStyle = 'rgba(4,40,46,.30)'; g.fillRect(x + 5, 150, 11, 810); g.fillStyle = lg(g, x - 6, 0, x + 6, 0, 0, '#ffe7a2', .45, '#d9a441', 1, '#8f5a20'); rr(g, x - 6, 138, 12, 822, 5); g.fill(); }
        for (let i = 0; i < 7; i++) { const y = lampY(i); g.fillStyle = '#8f5a20'; disc(g, 184, y + 2, 17); g.fillStyle = brass(g, 170, y - 14, 198, y + 14); disc(g, 184, y, 15.5); g.fillStyle = '#3c5f58'; disc(g, 184, y, 10.5); }
        // 滑車の腕
        g.fillStyle = brass(g, 170, 90, 360, 120); rr(g, 168, 92, 200, 18, 9); g.fill(); rr(g, PU.x - 10, 96, 20, 76, 8); g.fill();
        // 着地台
        g.fillStyle = 'rgba(60,26,10,.35)'; oval(g, 260, 984, 108, 18); g.fillStyle = wood(g, 170, 956, 340, 990); rr(g, 170, 960, 170, 24, 9); g.fill(); g.fillStyle = 'rgba(255,232,190,.45)'; rr(g, 178, 962, 150, 5, 2.5); g.fill();
        paintHouse(g);
        // 回転木馬の腕と、歯車の台
        g.fillStyle = 'rgba(4,40,46,.30)'; rr(g, CAR.x + 6, CAR.cy + 18, 420, 26, 12); g.fill(); g.fillStyle = wood(g, 0, CAR.cy + 4, 0, CAR.cy + 34); rr(g, CAR.x, CAR.cy + 6, 420, 26, 12); g.fill();
        const post = (x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(a); g.fillStyle = 'rgba(4,36,40,.28)'; rr(g, 6, -w / 2 - 10, l, w, 12); g.fill(); g.fillStyle = lg(g, 0, w / 2, 0, -w / 2, 0, '#d99c62', .5, '#b77543', 1, '#7f4a2b'); rr(g, 0, -w / 2, l, w, 12); g.fill(); g.restore(); };
        const foot = (x, w) => { g.fillStyle = 'rgba(60,26,10,.35)'; oval(g, x + 6, 986, w * .62, 15); g.fillStyle = wood(g, x - w / 2, 958, x + w / 2, 990); rr(g, x - w / 2, 958, w, 26, 10); g.fill(); g.fillStyle = 'rgba(255,232,190,.4)'; rr(g, x - w / 2 + 8, 960, w - 16, 5, 2.5); g.fill(); };
        post(GB.x, GB.y, GB.x, 966, 54); foot(GB.x, 190);
        post(G0.x, G0.y, G0.x - 92, 970, 36); post(G0.x, G0.y, G0.x + 92, 970, 36); foot(G0.x, 270);
        post(FAN.x, FAN.y, FAN.x, 968, 30); foot(FAN.x, 130);
        for (const G of [G1, G4]) { g.fillStyle = 'rgba(4,40,46,.3)'; disc(g, G.x + 8, G.y + 14, G.r * .8); g.fillStyle = brass(g, G.x - 50, G.y - 50, G.x + 50, G.y + 50); disc(g, G.x, G.y, G.r * .7); }
        // 舞台の外（広い画面だけで見える所）の木箱
        for (const [x, y, q] of [[-130, 984, 1.1], [1460, 984, 1.2], [1440, 872, .9]]) { g.save(); g.translate(x, y); g.scale(q, q); g.fillStyle = 'rgba(60,26,10,.35)'; oval(g, 6, 2, 72, 12); g.fillStyle = wood(g, -60, -100, 60, 0); rr(g, -58, -98, 116, 98, 10); g.fill(); g.fillStyle = 'rgba(90,46,20,.30)'; rr(g, -44, -84, 88, 70, 6); g.fill(); g.translate(0, -48); g.fillStyle = '#e7b548'; g.fill(gearPath(9, 6.4)); g.fillStyle = '#8a5230'; disc(g, 0, 0, 9); g.restore(); }
        // 窓の穴をあける
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; arch(g, 86, 452, 108, 204); g.fill(); g.globalCompositeOperation = 'source-over';
        g.strokeStyle = '#b77543'; g.lineWidth = 7; g.beginPath(); g.moveTo(86, 250); g.lineTo(86, 452); g.moveTo(32, 356); g.lineTo(140, 356); g.stroke(); g.strokeStyle = 'rgba(255,226,176,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(84, 250); g.lineTo(84, 452); g.moveTo(32, 354); g.lineTo(140, 354); g.stroke();
        g.fillStyle = wood(g, 0, 448, 0, 470); rr(g, 6, 448, 160, 20, 8); g.fill();
      });
      function lampY(i) { return FLOOR0 - 60 - (i + 1) * (TRAVEL / 7) + 4; }
      // 通路の棚（前に出っぱる）
      const ledge = api.layer(720, 80, g => {
        g.fillStyle = 'rgba(4,36,40,.32)'; rr(g, 14, 30, 694, 34, 12); g.fill();
        g.fillStyle = lg(g, 0, 4, 0, 26, 0, '#f0bd80', 1, '#d2945a'); rr(g, 6, 4, 696, 30, 8); g.fill();
        g.fillStyle = lg(g, 0, 24, 0, 50, 0, '#c98650', 1, '#8a5230'); rr(g, 4, 22, 700, 28, 8); g.fill();
        g.strokeStyle = lg(g, 0, 32, 0, 42, 0, '#ffe9a6', 1, '#b67a2c'); g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(16, 36); g.lineTo(692, 36); g.stroke();
        for (let i = 0; i < 12; i++) { const x = 38 + i * 57; g.fillStyle = 'rgba(80,40,14,.4)'; disc(g, x + 1, 39, 8); g.fillStyle = rg(g, x - 3, 33, 1, x, 36, 8, 0, '#fff7d6', .5, '#f0c25c', 1, '#a66d26'); disc(g, x, 36, 7.5); }
      });
      const cageBack = api.layer(170, 190, g => {
        g.translate(85, 176); g.fillStyle = lg(g, -60, -130, 60, 0, 0, 'rgba(255,240,196,.62)', 1, 'rgba(210,150,80,.55)'); rr(g, -60, -128, 120, 124, 14); g.fill();
        g.strokeStyle = 'rgba(150,96,36,.5)'; g.lineWidth = 4; for (const x of [-34, 0, 34]) { g.beginPath(); g.moveTo(x, -126); g.lineTo(x, -6); g.stroke(); }
      });
      const cageFront = api.layer(170, 190, g => {
        g.translate(85, 176); g.lineCap = 'round';
        g.fillStyle = lg(g, 0, -20, 0, 4, 0, '#ffe39a', .4, '#d9a441', 1, '#8a561e'); rr(g, -68, -14, 136, 18, 8); g.fill();
        for (const x of [-60, 60]) { g.strokeStyle = lg(g, x - 5, 0, x + 5, 0, 0, '#ffefb8', .5, '#dca63f', 1, '#8f5a20'); g.lineWidth = 9; g.beginPath(); g.moveTo(x, -122); g.lineTo(x, -10); g.stroke(); }
        g.strokeStyle = '#dca63f'; g.lineWidth = 6; g.beginPath(); g.moveTo(-60, -40); g.quadraticCurveTo(0, -30, 60, -40); g.stroke(); g.strokeStyle = '#fff0ba'; g.lineWidth = 2; g.beginPath(); g.moveTo(-60, -42); g.quadraticCurveTo(0, -32, 60, -42); g.stroke();
        g.fillStyle = lg(g, -60, -160, 60, -116, 0, '#8fe0cd', .45, '#3fa598', 1, '#1f6a68'); g.beginPath(); g.moveTo(-72, -120); g.quadraticCurveTo(-46, -158, 0, -160); g.quadraticCurveTo(46, -158, 72, -120); g.quadraticCurveTo(0, -108, -72, -120); g.fill();
        g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-28, -141, 18, 5, -.5, 0, TAU); g.fill();
        g.fillStyle = brass(g, -70, -124, 70, -112); for (let i = 0; i < 7; i++) disc(g, -60 + i * 20, -117 + Math.sin(i / 6 * PI) * 5, 6);
        g.fillStyle = brass(g, -9, -172, 9, -156); disc(g, 0, -163, 8);
      });
      const bellSp = api.layer(100, 110, g => { // 上の中央が支点
        g.translate(50, 8); g.fillStyle = '#9a6424'; disc(g, 0, 88, 10); g.fillStyle = lg(g, -34, 0, 36, 60, 0, '#fff3c0', .4, '#eebb4a', 1, '#9a6424');
        g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(24, 8, 24, 34, 27, 54); g.quadraticCurveTo(30, 70, 42, 78); g.quadraticCurveTo(0, 92, -42, 78); g.quadraticCurveTo(-30, 70, -27, 54); g.bezierCurveTo(-24, 34, -24, 8, 0, 6); g.fill();
        g.fillStyle = 'rgba(255,255,255,.6)'; oval(g, -14, 38, 4.5, 19, .12); g.strokeStyle = 'rgba(140,86,28,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-33, 67); g.quadraticCurveTo(0, 78, 33, 67); g.stroke(); g.fillStyle = '#d9a441'; disc(g, 0, 5, 8);
      });
      const rays = api.layer(1000, 1000, g => { g.translate(500, 500); for (let i = 0; i < 14; i++) { g.save(); g.rotate(i * TAU / 14); g.fillStyle = rg(g, 0, 0, 90, 0, 0, 500, 0, 'rgba(255,240,170,0)', .1, 'rgba(255,240,170,.55)', .5, 'rgba(255,226,130,.22)', 1, 'rgba(255,220,120,0)'); g.beginPath(); g.moveTo(0, 0); g.lineTo(500, -52); g.lineTo(500, 52); g.fill(); g.restore(); } }, .5);

      /* ---------- 状態 ---------- */
      let t = 0, A = 0, w = 0, x = 0, mode = 'wind', dir = 1, pt = 0, idleT = 0, wig = 0;
      let held = null, w0 = 0, rest = 0, TA = 0, fx = 700, fy = 500, look = 0, joy = 0, hop = 0, hopV = 0, knob = 0, sparks = 0;
      let sw = 0, swV = 0, prevCage = FLOOR0, land = 0, landV = 0, lastNote = 0, noteT = 0, tickI = 0, tickT = 0, lampN = 0, clockGlow = 0, night = 0, fanS = 0, strike = 0, sounded = 0, door = 0, wind = 0, face = 1, faceTo = 1;
      const ORDER = [0, 1, 2, 3, 4, 5, 6, 7]; let rideN = 0;
      const rider = { k: 0, st: 'in', t: 1 }; // in: かごの中 / out: 通路 / board: 乗りこむところ / none
      const bells = [{ x: DL, y: 160, a: 0, v: 0 }, { x: DR, y: 160, a: 0, v: 0 }];
      const lamps = [0, 0, 0, 0, 0, 0, 0], pulses = [], rings = [], petals = [], bits = [];
      const dust = Array.from({ length: 16 }, () => ({ x: api.range(120, 620), y: api.range(300, 900), s: api.range(1.6, 3.8), p: api.range(0, 6) }));
      const stars = []; while (stars.length < 54) { const X = api.range(-200, 1560), Y = api.range(44, 840); if ((X > 400 && X < 1000 && Y < 480) || (X > 160 && X < 350) || (X < 170 && Y > 220 && Y < 480)) continue; stars.push([X, Y, api.range(3, 8), api.range(.9, 2.4)]); }
      const clouds = [{ x: 20, y: 300, s: .8 }, { x: 110, y: 340, s: 1 }];
      const hs = HORSE.map((_, i) => ({ i, a: i * TAU / HORSE.length }));
      const parade = d => { const a = [1, 4, 7, 2, 5, 3, 6, 0].filter(k => k !== rider.k && k !== ORDER[(rideN + 1) % 8] && k !== ORDER[(rideN + 2) % 8]); return d > 0 ? a : a.reverse(); };
      let march = parade(1);
      const DV = 160, D0 = .6, DG = .56, SPAN = (DR - DL) / DV, SHOW = 6.7;
      setAngles(0);
      const whir = sfx.hold({ type: 'noise', kind: 'lowpass', f: 240, vol: 0 }); let whirT = 0;

      const cageY = () => FLOOR0 - Math.abs(x) * TRAVEL;
      const pulse = d => pulses.push({ t: 0, d }); // 光が歯車を順に走る
      const ring = (x_, y_, r, c) => { if (rings.length < 14) rings.push({ x: x_, y: y_, r, c, t: 0 }); };
      const bit = (x_, y_, n, sp, kind) => { for (let i = 0; i < n && bits.length < 110; i++) { const a = api.range(0, TAU), v = api.range(.35, 1) * sp; bits.push({ x: x_, y: y_, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * .3, t: 0, d: api.range(.5, 1), s: api.range(4, 9), k: kind }); } };
      const ding = (i, v, vol) => { const b = bells[i]; b.v += v * (b.v >= 0 ? 1 : -1); sfx.tone({ f: i ? 783.99 : 659.25, dur: 1.6, vol, type: 'sine' }); sfx.tone({ f: (i ? 783.99 : 659.25) * 2.01, dur: .7, vol: vol * .35 }); sfx.tone({ f: (i ? 783.99 : 659.25) / 2, dur: 1.9, vol: vol * .5 }); ring(b.x, b.y + 60, 50, 'rgba(255,236,160,'); };

      function startShow() {
        mode = 'show'; pt = 0; strike = 0; sounded = 0; dir = x > 0 ? 1 : -1; x = dir; march = parade(dir);
        landV -= 130; sfx.tone({ f: 392, to: 784, dur: .35, type: 'triangle', vol: .14 }); sfx.noise({ f: 900, to: 300, dur: .18, vol: .1 });
        rider.st = 'out'; rider.t = 0; pulse(1); bit(CX, FLOOR1 - 60, 12, 210, 0);
      }

      /* ---------- 進める ---------- */
      function update(dt) {
        t += dt; joy = Math.max(0, joy - dt); knob = Math.max(0, knob - dt * 3.2); idleT = held ? 0 : idleT + dt; noteT -= dt; tickT -= dt; rest = Math.max(0, rest - dt);
        const A0 = A;
        if (held) { const n = A + clamp((TA - A) * (1 - Math.exp(-dt * 30)), -.5, .5); w = lerp(w, (n - A) / dt, .4); A = n; }
        else {
          if (mode === 'show') w = lerp(w, dir * 5.6, 1 - Math.exp(-dt * 1.6));
          else if (mode === 'down') w = lerp(w, -dir * 3.6, 1 - Math.exp(-dt * 1.8));
          else if (idleT > 6 && x !== 0 && rest <= 0) w = lerp(w, -Math.sign(x) * 1.7, 1 - Math.exp(-dt * 1.2)); // 重さでそっともどる
          else { w *= Math.exp(-dt * .95); w -= Math.sign(w) * Math.min(Math.abs(w), .28 * dt); }
          A += w * dt;
        }
        if (mode === 'wind') {
          const nx = x + (A - A0) / AMAX;
          if (!held && idleT > 6 && rest <= 0 && x !== 0 && nx * x <= 0) { A = A0 - x * AMAX; x = 0; w = 0; landV += 60; } else x = nx;
          if (Math.abs(x) >= 1) startShow();
        } else if (mode === 'show') {
          pt += dt * (1 + clamp(Math.abs(w) - 6, 0, 10) * .13);
          const n = Math.floor((pt - .5) / .78) + 1;
          if (pt > .5 && n > strike && strike < 7) { ding(strike % 2, 5.2, .15); strike++; if (!sounded) { sounded = 1; sparks++; joy = 5.6; hopV = -330; api.spark(CLK.x, CLK.y); bit(CLK.x, CLK.y, 26, 420, dir > 0 ? 0 : 1); ring(CLK.x, CLK.y, 120, 'rgba(255,240,170,'); } }
          if (pt >= SHOW) { mode = 'down'; rider.st = 'none'; pt = 0; }
        } else {
          pt += dt; const v = (.9 + Math.min(1.6, Math.abs(w) * .1)) * E(0, .7, pt) / 4.0;
          const s = Math.abs(x) - v * dt * (Math.abs(x) < .12 ? .35 + Math.abs(x) * 5.4 : 1);
          if (s <= .002) { x = 0; mode = 'wind'; w *= .25; TA = A; landV += 120; rideN++; rider.k = ORDER[rideN % 8]; rider.st = 'board'; rider.t = 0; sfx.tone({ f: 196, to: 165, dur: .2, type: 'triangle', vol: .13 }); } else x = s * dir;
        }
        if (rider.st === 'board') { rider.t += dt / .62; if (rider.t >= 1) { rider.st = 'in'; rider.t = 1; landV += 70; sfx.tone({ f: 523, to: 659, dur: .14, type: 'triangle', vol: .12 }); } }
        if (rider.st === 'out') rider.t += dt;

        // 誘い：しばらく触られないとハンドルがこくっと揺れる
        const q = idleT > 2 && rest <= 0 && mode === 'wind' ? (t % 4.2) : 9; wig = q < 1.1 ? Math.sin(q * 11.4) * .075 * (1 - q / 1.1) * smooth(q * 6) : 0;
        setAngles(A + wig);

        // 音：回した分だけオルゴールが進む。逆に回せば逆に鳴る
        const ni = Math.floor(A / STEP);
        if (ni !== lastNote) { const m = MEL[((ni % 32) + 32) % 32]; if (m >= 0 && noteT <= 0) { const v = clamp(.03 + Math.abs(w) * .012, .03, .1); sfx.tone({ f: nf(m), dur: .7, vol: v, type: 'sine' }); sfx.tone({ f: nf(m) * 3, dur: .18, vol: v * .22 }); noteT = .09; } lastNote = ni; }
        const ti = Math.floor(A * 20 / TAU / 2); if (ti !== tickI) { tickI = ti; if (tickT <= 0) { sfx.noise({ f: 1500 + Math.abs(w) * 40, dur: .03, q: 3, vol: clamp(.02 + Math.abs(w) * .005, .02, .06) }); tickT = .055; } }

        if ((whirT += dt) > .06) { whirT = 0; const v = Math.abs(w); whir.set({ f: 220 + v * 46, vol: v < .3 ? 0 : clamp(v * .0042, 0, .05) }); }

        // かごの揺れと着地のはずみ
        const cy = cageY(), cv = (cy - prevCage) / dt; prevCage = cy;
        swV += (-sw * 26 - swV * 1.7 + clamp(cv, -500, 500) * .0022 * Math.sin(t * 5.1)) * dt; sw += swV * dt;
        landV += (-land * 210 - landV * 9) * dt; land += landV * dt;
        // 通りすぎた灯り
        const ln = mode === 'show' ? 7 : Math.floor(Math.abs(x) * 7 + .02);
        if (ln !== lampN) { if (mode === 'wind') { const i = Math.max(ln, lampN) - 1; sfx.tone({ f: nf(i, 1046.5), dur: .5, vol: .06 }); if (ln > lampN) { bit(184, lampY(i), 4, 110, 0); lamps[i] = 1.6; } } lampN = ln; }
        for (let i = 0; i < 7; i++) lamps[i] = lerp(lamps[i], i < ln ? 1 : 0, 1 - Math.exp(-dt * 7));

        // 光の波（ハンドル → 小さい歯車 → 大きい歯車と時計・木馬）
        for (let i = pulses.length - 1; i >= 0; i--) { const p = pulses[i]; p.t += dt; for (const G of gears) if (p.t > G.order * .13 && p.t < G.order * .13 + .1) G.pop = Math.max(G.pop, p.d ? 1 : .55); if (p.t > .6) pulses.splice(i, 1); }
        for (const G of gears) { G.pop *= Math.exp(-dt * 4); const on = mode === 'show' ? E(G.order * .16, G.order * .16 + .25, pt) * (1 - E(SHOW - .7, SHOW, pt)) : 0; G.glow = Math.max(G.pop, on * (.62 + .2 * Math.sin(t * 6 - G.order * 1.4))); }
        const hh = Math.abs(x); clockGlow = lerp(clockGlow, mode === 'show' ? 1 : mode === 'wind' ? E(.72, 1, hh) * .6 : 0, 1 - Math.exp(-dt * 5));
        night = lerp(night, x < 0 ? E(.04, .9, hh) : 0, 1 - Math.exp(-dt * 3));
        door = lerp(door, mode === 'show' && pt > .22 && pt < SHOW - .35 ? 1 : mode === 'wind' ? E(.86, 1, hh) * .12 * (1 + Math.sin(t * 30) * .4) : 0, 1 - Math.exp(-dt * 9));
        for (const b of bells) { b.v += (-b.a * 60 - b.v * 1.5) * dt; b.a += b.v * dt; }

        // 羽根車の風と花びら
        fanS = lerp(fanS, Math.abs(w), 1 - Math.exp(-dt * 4)); wind = lerp(wind, w, 1 - Math.exp(-dt * 3)); if (Math.abs(w) > .8) faceTo = w > 0 ? 1 : -1; face = clamp(face + faceTo * dt * 7, -1, 1); // 木馬は進む方を向く
        const rate = clamp((fanS - 2.4) * .06, 0, .5);
        if (rate > 0 && petals.length < 80 && api.rand() < rate) { const s = w >= 0 ? -1 : 1; petals.push({ x: FAN.x + api.range(-60, 60), y: FAN.y + api.range(-50, 40), vx: s < 0 ? api.range(-250, -60) : api.range(-330, 20), vy: api.range(-330, -160) - fanS * 14, a: api.range(0, 6), r: api.range(-5, 5), s: api.range(7, 13), c: api.pick([0, 1, 2]), n: s > 0 ? 1 : 0, t: 0, d: api.range(2.6, 4.6), p: api.range(0, 6) }); }
        for (let i = petals.length - 1; i >= 0; i--) { const p = petals[i]; p.t += dt; p.vx += (-46 - p.vx) * .5 * dt + Math.sin(p.t * 2.4 + p.p) * 90 * dt; p.vy += (46 - p.vy) * .75 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.r * dt; if (p.t > p.d || p.x < -260) petals.splice(i, 1); }
        for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; b.vx *= .965; b.vy = b.vy * .965 + 4; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > b.d) bits.splice(i, 1); }
        for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t > .55) rings.splice(i, 1); }
        if (Math.abs(w) > 3 && api.rand() < .10) { const G = api.pick([G1, G4, GB, G6]); const px = G.par.x + Math.cos(G.phi) * G.par.r, py = G.par.y + Math.sin(G.phi) * G.par.r; bit(px, py, 1, 90, 0); }

        for (const d of dust) { d.x += (7 + Math.sin(t * .4 + d.p) * 9) * dt; d.y += (5 + Math.sin(t * .7 + d.p * 2) * 8) * dt; if (d.x > 640 || d.y > 930) { d.x = api.range(110, 330); d.y = api.range(290, 460); } }
        for (const c of clouds) { c.x += (5 + w * 2.2) * dt; if (c.x > 200) c.x = -30; if (c.x < -30) c.x = 200; }
        hopV += 1500 * dt; hop = Math.min(0, hop + hopV * dt); if (hop === 0 && hopV > 0) hopV = joy > .6 ? -280 : 0;
        look = lerp(look, held ? 1 : 0, 1 - Math.exp(-dt * 6));
      }

      /* ---------- さわる ---------- */
      // どの歯車も同じ「ぐるぐる」で回せる。いちばん大きく回しやすいのがハンドル
      const wheels = [{ x: G0.x, y: G0.y, R: 186, k: 1, G: G0 }, { x: G1.x, y: G1.y, R: 76, k: G1.k, G: G1 }, { x: GB.x, y: GB.y, R: 222, k: GB.k, G: GB }, { x: G4.x, y: G4.y, R: 92, k: G4.k, G: G4 }, { x: FAN.x, y: FAN.y, R: 96, k: FAN.k, G: null }];
      const pickWheel = (x_, y_, m) => { let b = null, bs = m; for (const u of wheels) { const s = Math.hypot(x_ - u.x, y_ - u.y) - u.R; if (s < bs) { bs = s; b = u; } } if (y_ < 470 && x_ < 1040) b = null; return b; };
      const inCar = (x_, y_) => Math.abs(x_ - CAR.x) < 150 && y_ > 150 && y_ < CAR.cy + 48;
      function grab(u) { held = u; TA = A; w0 = w; idleT = 0; pulse(0); if (u.G) u.G.pop = 1; }
      function down(p) {
        fx = p.x; fy = p.y; idleT = 0;
        const u = pickWheel(p.x, p.y, 26);
        if (u) {
          grab(u); if (u === wheels[0]) knob = 1; ring(p.x, p.y, 34, 'rgba(255,250,220,'); bit(p.x, p.y, 3, 120, 0);
          sfx.tone({ f: u === wheels[0] ? 330 : 440, to: u === wheels[0] ? 392 : 523, dur: .1, type: 'triangle', vol: .13 }); sfx.noise({ f: 1200, dur: .04, q: 2, vol: .08 }); return;
        }
        if (inCar(p.x, p.y)) { grab({ car: 1 }); ring(p.x, p.y, 34, 'rgba(255,250,220,'); bit(p.x, p.y, 4, 130, 0); sfx.tone({ f: 659, to: 784, dur: .14, type: 'triangle', vol: .12 }); return; }
        for (let i = 0; i < 2; i++) if (Math.abs(p.x - bells[i].x) < 62 && p.y > 130 && p.y < 292) { ding(i, 5, .13); bit(p.x, p.y, 5, 140, 0); return; }
        if (Math.abs(p.x - BUD.x) < 75 && p.y > 820) { hopV = -420; joy = Math.max(joy, .9); sfx.tone({ f: 880, to: 1175, dur: .12, vol: .12 }); bit(p.x, p.y, 4, 130, 0); return; }
        const cy = cageY();
        if (Math.abs(p.x - CX) < 85 && p.y > cy - 180 && p.y < cy + 25) { swV += p.x < CX ? 1.5 : -1.5; landV -= 90; sfx.tone({ f: 587, to: 784, dur: .16, type: 'triangle', vol: .12 }); ring(p.x, p.y, 34, 'rgba(255,250,220,'); bit(p.x, p.y, 4, 130, 0); return; }
        if (Math.hypot(p.x - CLK.x, p.y - CLK.y) < 118) { clockGlow = 1; sfx.tone({ f: 1046, dur: .4, vol: .1 }); ring(CLK.x, CLK.y, 96, 'rgba(255,240,180,'); return; }
        // 何もない所：こつんと小さな光
        ring(p.x, p.y, 26, 'rgba(230,255,240,'); bit(p.x, p.y, 5, 120, p.y < 600 ? 0 : 1); sfx.tone({ f: nf(Math.floor(clamp((1000 - p.y) / 170, 0, 5)), 392), dur: .22, vol: .08, type: 'triangle' });
      }
      function move(p) {
        fx = p.x; fy = p.y;
        if (!held) { const u = pickWheel(p.x, p.y, 0); if (u) { grab(u); ring(p.x, p.y, 30, 'rgba(255,250,220,'); } return; }
        if (held.car) { TA = clamp(TA + -(p.x - p.px) / CAR.rx / crownK, A - 3, A + 3); return; }
        const ax = p.px - held.x, ay = p.py - held.y, bx = p.x - held.x, by = p.y - held.y, r = Math.min(Math.hypot(ax, ay), Math.hypot(bx, by));
        const d = Math.atan2(ax * by - ay * bx, ax * bx + ay * by) * clamp(r / 44, 0, 1) / held.k; // まん中を横切っても暴れない
        TA = clamp(TA + clamp(d, -1.7, 1.7), A - 3, A + 3);
      }
      function up(p) {
        if (held) {
          const tap = Math.hypot(p.x - p.sx, p.y - p.sy) < 16 && Math.abs(TA - A) < .1 && Math.abs(w) < .6;
          if (tap) { const d = Math.abs(w0) > .8 && idleT < 6 ? Math.sign(w0) : x < 0 ? -1 : 1; w = clamp((w0 * d > 0 ? w0 * .85 : 0) + d * 2.8, -9, 9); } // ちょんと押すだけでも回る。重ねるほど速い
          else w = clamp(w + (TA - A) * 4, -15, 15);
        }
        held = null;
      }
      function hint() {
        rest = 4; // お手本の間は、もどる動きを止めて待つ
        const d = mode === 'wind' && x < -.01 ? -1 : 1, a = A + KA0, path = [];
        for (let i = 0; i <= 30; i++) { const q = a + d * i / 30 * TAU * 1.25; path.push([Math.round(G0.x + Math.cos(q) * KR), Math.round(G0.y + Math.sin(q) * KR)]); }
        return { path, ms: 1500 };
      }
      const crownK = -G4.k * G4.N / CAR.N; // ハンドル1に対する台の回り

      /* ---------- 描く ---------- */
      function animal(g, k, x_, y_, s, tilt, sq = 0, flip = 1) { g.save(); g.translate(x_, y_); g.rotate(tilt); g.scale(s * flip * (1 + sq), s * (1 - sq)); g.drawImage(animals[k], -60, -146, 120, 156); g.restore(); }
      const spr = (g, c, x_, y_, r, a) => { if (a > .004) { g.globalAlpha = Math.min(1, a); g.drawImage(c, x_ - r, y_ - r, r * 2, r * 2); g.globalAlpha = 1; } };

      function drawSky(g) {
        const d = clamp(x < 0 ? 0 : Math.abs(x) * 1.3, 0, 1), n = night, dawn = 1 - Math.max(d, n);
        g.save(); g.beginPath(); g.rect(28, 240, 116, 216); g.clip();
        g.fillStyle = '#ffd9ad'; g.fillRect(28, 240, 116, 216);
        g.globalAlpha = dawn; g.fillStyle = lg(g, 0, 244, 0, 456, 0, '#8fc7e8', .55, '#ffe0b4', 1, '#ffb98f'); g.fillRect(28, 240, 116, 216);
        g.globalAlpha = d; g.fillStyle = lg(g, 0, 244, 0, 456, 0, '#5bb6ee', 1, '#d4f1fb'); g.fillRect(28, 240, 116, 216);
        g.globalAlpha = n; g.fillStyle = lg(g, 0, 244, 0, 456, 0, '#1b2a62', 1, '#5a68ae'); g.fillRect(28, 240, 116, 216); g.globalAlpha = 1;
        const h = Math.abs(x), sy = lerp(440, 296, smooth(h));
        const su = x >= 0 ? 1 : 1 - E(0, .14, h), mo = x < 0 ? E(.08, .3, h) : 0;
        if (su > .01) { spr(g, gold, 96, sy, 74, .95 * su); g.globalAlpha = su; g.fillStyle = '#fff3b0'; disc(g, 96, sy, 21); g.globalAlpha = 1; }
        if (mo > .01) { spr(g, moon, 92, sy, 60, mo); g.globalAlpha = mo; g.fillStyle = '#fff8dc'; g.beginPath(); g.ellipse(88, sy, 22, 22, .35, -PI / 2, PI / 2); g.ellipse(88, sy, 9, 22, .35, PI / 2, -PI / 2, true); g.fill(); g.globalAlpha = 1; }
        if (n > .05) for (let i = 0; i < 9; i++) { g.globalAlpha = n * (.5 + .5 * Math.sin(t * 2.4 + i * 2)); g.fillStyle = '#fff8d8'; disc(g, 38 + (i * 37) % 100, 256 + (i * 53) % 150, 1.8 + i % 3 * .7); } g.globalAlpha = 1;
        g.fillStyle = `rgba(255,255,255,${.85 - n * .6})`; for (const c of clouds) { disc(g, c.x, c.y + 60, 13 * c.s); disc(g, c.x + 15 * c.s, c.y + 55, 17 * c.s); disc(g, c.x + 33 * c.s, c.y + 61, 12 * c.s); }
        g.restore();
      }
      function star5(g, x_, y_, r, a) { g.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * PI / 5, d = i % 2 ? r * .46 : r; g.lineTo(x_ + Math.sin(q) * d, y_ - Math.cos(q) * d); } g.closePath(); g.fill(); }

      function drawClock(g) {
        const T = x * 6, ha = PI + T * TAU / 12, ma = T * TAU; // 6時から。右へ回せば昼の12時、左へ回せば夜の12時
        const ty = CLK.y - 76;
        if (x >= 0) { g.fillStyle = '#f2a53a'; for (let i = 0; i < 8; i++) { const q = i * TAU / 8 + t * .3; disc(g, CLK.x + Math.cos(q) * 13.5, ty + Math.sin(q) * 13.5, 3); } g.fillStyle = '#ffc64a'; disc(g, CLK.x, ty, 10); }
        else { g.fillStyle = '#5f78c4'; g.beginPath(); g.ellipse(CLK.x - 4, ty, 14, 14, .35, -PI / 2, PI / 2); g.ellipse(CLK.x - 4, ty, 5, 14, .35, PI / 2, -PI / 2, true); g.fill(); g.fillStyle = '#ffc64a'; star5(g, CLK.x - 7, ty - 1, 5, 0); }
        if (clockGlow > .01) { g.globalCompositeOperation = 'lighter'; spr(g, gold, CLK.x, CLK.y, 200, clockGlow * (.30 + .07 * Math.sin(t * 8))); g.globalCompositeOperation = 'source-over'; }
        g.lineCap = 'round';
        for (const [a, l, wd] of [[ha, 46, 11], [ma, 70, 7.5]]) { const s = Math.sin(a), c = -Math.cos(a); g.strokeStyle = 'rgba(90,60,30,.28)'; g.lineWidth = wd; g.beginPath(); g.moveTo(CLK.x + 3 - s * 12, CLK.y + 5 - c * 12); g.lineTo(CLK.x + 3 + s * l, CLK.y + 5 + c * l); g.stroke(); g.strokeStyle = '#1f6b6c'; g.beginPath(); g.moveTo(CLK.x - s * 12, CLK.y - c * 12); g.lineTo(CLK.x + s * l, CLK.y + c * l); g.stroke(); }
        g.drawImage(dome, CLK.x - 14, CLK.y - 14, 28, 28);
        // ふりこ
        const pa = Math.sin(t * 3) * .34; g.save(); g.beginPath(); g.rect(661, 356, 78, 84); g.clip(); g.strokeStyle = '#e8bb54'; g.lineWidth = 5; const bx = 700 + Math.sin(pa) * 100, by = 316 + Math.cos(pa) * 88; g.beginPath(); g.moveTo(700, 316); g.lineTo(bx, by); g.stroke(); g.drawImage(dome, bx - 17, by - 17, 34, 34); g.restore();
        // とびら
        for (const x_ of [DL, DR]) {
          if (door > .02) { spr(g, gold, x_, 386, 60, door); }
          const k = 1 - door * .86; for (const s of [-1, 1]) { g.save(); g.beginPath(); arch(g, x_, 440, 90, 137); g.clip(); g.translate(x_ + s * 45, 0); g.scale(k * -s, 1); g.fillStyle = lg(g, 0, 300, 45, 440, 0, '#6cc7b8', .5, '#37978c', 1, '#216b69'); g.fillRect(0, 296, 45, 146); g.fillStyle = 'rgba(8,60,62,.35)'; g.fillRect(42, 296, 3, 146); g.fillStyle = 'rgba(210,255,240,.28)'; rr(g, 9, 346, 26, 36, 6); g.fill(); rr(g, 9, 392, 26, 36, 6); g.fill(); g.fillStyle = '#ffd873'; disc(g, 36, 388, 4); g.restore(); }
        }
        for (const b of bells) { g.save(); g.translate(b.x, b.y); g.rotate(b.a * .55); g.drawImage(bellSp, -50 * .88, -8 * .88, 88, 97); g.restore(); }
      }

      const ITEMS = [
        g => { g.fillStyle = '#e8694f'; rr(g, -19, -34, 38, 25, 6); g.fill(); g.fillStyle = '#fff4d6'; oval(g, 0, -34, 19, 6.5); g.strokeStyle = '#ffd873'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 4; i++) { g.lineTo(-16 + i * 11, i % 2 ? -12 : -26); } g.stroke(); },
        g => { g.fillStyle = lg(g, 0, -56, 0, -30, 0, '#fff0b0', 1, '#d29a35'); g.beginPath(); g.moveTo(6, -46); g.lineTo(30, -50); g.quadraticCurveTo(42, -54, 47, -64); g.lineTo(47, -28); g.quadraticCurveTo(42, -38, 30, -40); g.lineTo(6, -42); g.fill(); },
        g => { for (const s of [-1, 1]) { g.fillStyle = s < 0 ? '#ffe389' : '#dfa83f'; oval(g, s * 9, -38, 9, 18, s * .25); } },
        g => { g.strokeStyle = '#b77543'; g.lineWidth = 5; g.beginPath(); g.moveTo(26, -16); g.lineTo(30, -96); g.stroke(); const f = Math.sin(t * 9) * 5; g.fillStyle = '#ffcf57'; g.beginPath(); g.moveTo(30, -98); g.quadraticCurveTo(46, -104 + f, 62, -92 + f); g.quadraticCurveTo(48, -84 + f, 30, -74); g.fill(); },
        g => { g.strokeStyle = '#b77543'; g.lineWidth = 5; g.beginPath(); g.moveTo(26, -16); g.lineTo(32, -84); g.stroke(); g.fillStyle = '#ffd54f'; star5(g, 32, -92, 15, t * 2); },
      ];
      function lantern(g) { g.strokeStyle = '#b77543'; g.lineWidth = 5; g.beginPath(); g.moveTo(24, -14); g.lineTo(30, -92); g.lineTo(44, -94); g.stroke(); g.fillStyle = rg(g, 44, -78, 2, 44, -78, 16, 0, '#fffbe0', .5, '#ffe28a', 1, '#f3a94a'); disc(g, 44, -78, 13); }
      // 通路の行進。出口・入口では奥に小さく消える
      function marcher(g, k, u, d, i, item) {
        if (u <= 0 || u >= 1) return null; const e = Math.min(u, 1 - u) * SPAN, a = smooth(e / .22), x_ = d > 0 ? lerp(DL, DR, u) : lerp(DR, DL, u);
        const st = pt * 11 + i * 1.7, y_ = LEDGE + 2 - Math.abs(Math.sin(st)) * 9 - (1 - a) * 8, s = lerp(.62, .82, a);
        g.globalAlpha = a; g.fillStyle = 'rgba(80,40,16,.3)'; oval(g, x_ + 4, LEDGE + 1, 28 * s / .8, 6);
        g.save(); g.translate(x_, y_); g.rotate(Math.sin(st) * .09); g.scale(s * d, s); g.drawImage(animals[k], -60, -146, 120, 156); item(g); g.restore(); g.globalAlpha = 1; return [x_ + d * 44 * s, y_ - 78 * s];
      }
      const lights = [];
      function drawParade(g) {
        lights.length = 0;
        if (mode === 'show') march.forEach((k, i) => { const u = (pt - D0 - i * DG) / SPAN, q = marcher(g, k, u, dir, i, dir > 0 ? ITEMS[i % 5] : lantern); if (q && dir < 0) lights.push(q); });
        if (rider.st === 'out' && mode === 'show') {
          const j = clamp((pt - .1) / .5, 0, 1), k = rider.k; let x_ = lerp(CX, 392, smooth(j)), y_ = LEDGE + 2 - Math.sin(j * PI) * 60, s = lerp(.78, .84, j), a = 1;
          const go = dir > 0 ? D0 + 4 * DG + SPAN * 0 - .15 : D0 + 4 * DG + SPAN - .1; // さいごに列のうしろへ
          if (pt > go) { const goal = dir > 0 ? DR : DL; x_ = Math.min(goal, 392 + (pt - go) * DV); a = 1 - E(goal - 30, goal, x_); y_ -= Math.abs(Math.sin(pt * 11)) * 9; }
          else if (j >= 1) y_ -= Math.abs(Math.sin(pt * 7.5)) * 26;
          if (a > .01) { g.globalAlpha = a; g.fillStyle = 'rgba(80,40,16,.3)'; if (j > .7) oval(g, x_ + 4, LEDGE + 1, 26, 6); animal(g, k, x_, y_, s, Math.sin(pt * 9) * .1); g.globalAlpha = 1; }
        }
      }

      function drawRope(g, cy) {
        const top = cy - 170, yo = RW() * clamp(x * 14, -1, 1), dx = GB.x, dy = GB.y;
        const path = () => { g.beginPath(); g.moveTo(CX, top); g.lineTo(CX, PU.y); g.arc(PU.x, PU.y, PU.r, PI, 0); g.lineTo(PU.x + PU.r, PG.y); g.arc(PU.x + PU.r + PG.r, PG.y, PG.r, PI, PI * .52, true); g.lineTo(dx, dy - yo); };
        g.lineJoin = 'round'; g.lineCap = 'butt';
        g.save(); g.translate(6, 9); g.strokeStyle = 'rgba(6,44,48,.26)'; g.lineWidth = 7; path(); g.stroke(); g.restore();
        g.strokeStyle = '#a9713c'; g.lineWidth = 8; path(); g.stroke(); g.strokeStyle = '#f2d199'; g.lineWidth = 5; g.setLineDash([9, 5]); path(); g.stroke(); g.setLineDash([]);
      }
      function pulley(g, x_, y_, r, a, C) {
        g.fillStyle = 'rgba(6,44,48,.28)'; disc(g, x_ + 6, y_ + 10, r); g.fillStyle = C.side; disc(g, x_ + 2, y_ + 3, r); g.fillStyle = lg(g, x_ - r * .7, y_ - r * .8, x_ + r * .7, y_ + r * .8, 0, C.hi, .45, C.mid, 1, C.lo); disc(g, x_, y_, r - 1);
        g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = 3; g.beginPath(); g.arc(x_, y_, r - 7, 0, TAU); g.stroke();
        g.save(); g.translate(x_, y_); g.rotate(a); g.fillStyle = 'rgba(60,36,18,.42)'; for (let i = 0; i < 4; i++) { g.rotate(PI / 2); oval(g, r * .48, 0, r * .19, r * .13); } g.restore();
        g.drawImage(dome, x_ - r * .26, y_ - r * .26, r * .52, r * .52);
      }
      function drawCage(g, cy) {
        g.save(); g.translate(CX, cy - 170); g.rotate(clamp(sw, -.16, .16)); g.translate(0, 170 + land);
        g.drawImage(cageBack, -85, -176, 170, 190);
        if (rider.st === 'in') { const b = Math.abs(Math.sin(t * (2.2 + Math.min(6, Math.abs(w)) * .8))) * (2 + Math.min(9, Math.abs(w) * 1.3)); animal(g, rider.k, 0, -12 - b, .78, Math.sin(t * 2.6) * .05, Math.max(0, 1 - b / 3) * .03); }
        g.drawImage(cageFront, -85, -176, 170, 190); g.restore();
      }
      function drawQueue(g) {
        const nx = i => 126 - i * 84, n = 1, sh = rider.st === 'board' ? smooth(rider.t) : 1;
        for (let i = 1; i >= 0; i--) {
          const k = ORDER[(rideN + i + n) % 8], x_ = nx(i) - (1 - sh) * 84, b = Math.max(0, Math.sin(t * 2 + i * 2.1)) * 4 + (mode === 'show' ? Math.abs(Math.sin(t * 7 + i)) * 16 : 0);
          g.fillStyle = 'rgba(70,32,12,.32)'; oval(g, x_ + 5, 984, 33, 8); animal(g, k, x_, 984 - b, .88, Math.sin(t * 1.6 + i) * .04);
        }
        if (rider.st === 'board') { const u = rider.t, y1 = cageY() - 12; animal(g, rider.k, lerp(126, CX, smooth(u)), lerp(984, y1, u) - Math.sin(u * PI) * 74, lerp(.88, .78, u), Math.sin(u * PI) * .18); }
      }

      function gearShadow(g, G) { g.globalAlpha = .5; g.drawImage(shadow, G.x - G.r * 1.32 + 14, G.y - G.r * 1.32 + 24, G.r * 2.64, G.r * 2.64); g.globalAlpha = 1; }
      function gearSide(g, G) { for (const [d, c] of [[9, G.C.side], [6, G.C.side], [3, G.C.side2]]) { g.save(); g.translate(G.x + d * .55, G.y + d); g.rotate(G.th); g.fillStyle = c; g.fill(G.P, 'evenodd'); g.restore(); } }
      function gearFront(g, G) {
        g.save(); g.translate(G.x, G.y); const pk = 1 + G.pop * .012; g.scale(pk, pk);
        const f = Math.abs(w * G.k) / 60 / (TAU / G.N); // 1コマに歯いくつ分動くか
        if (f > .3) { g.globalAlpha = clamp((f - .3) * 2.2, 0, .75); g.strokeStyle = G.C.mid; g.lineWidth = M * 1.9; g.beginPath(); g.arc(0, 0, G.r, 0, TAU); g.stroke(); g.globalAlpha = 1; }
        g.rotate(G.th); gearFace(g, G.P, G.r, G.th, G.C, G.glow);
        if (G.band) { const [br, bw, bc] = G.band; g.strokeStyle = 'rgba(90,54,22,.32)'; g.lineWidth = bw + 4; g.beginPath(); g.arc(0, 0, br, 0, TAU); g.stroke(); g.strokeStyle = bc; g.lineWidth = bw; g.beginPath(); g.arc(0, 0, br, 0, TAU); g.stroke(); }
        if (G.dots) for (let i = 0; i < G.dots; i++) { const q = i * TAU / G.dots; g.fillStyle = i ? '#fff6da' : '#ff8a63'; disc(g, Math.cos(q) * 172, Math.sin(q) * 172, i ? 5 : 11); }
        if (G.flower) { g.fillStyle = '#ffe9c4'; for (let i = 0; i < 5; i++) { const q = i * TAU / 5; oval(g, Math.cos(q) * 27, Math.sin(q) * 27, 13, 9.5, q); } g.fillStyle = '#7ed0bf'; oval(g, 27, 0, 13, 9.5); }
        g.restore();
        g.strokeStyle = 'rgba(255,255,250,.5)'; g.lineWidth = G.r > 100 ? 5 : 3.5; g.lineCap = 'round'; g.beginPath(); g.arc(G.x, G.y, G.r - M * 1.75, PI * 1.12, PI * 1.42); g.stroke();
        if (G.hub) g.drawImage(dome, G.x - G.hub * 1.2, G.y - G.hub * 1.2, G.hub * 2.4, G.hub * 2.4);
      }
      const RW = () => RD + 3 + Math.abs(x) * 9;
      function drawDrum(g) {
        const { x: x_, y: y_ } = GB, a = x * TURNS * TAU * GB.k;
        g.fillStyle = 'rgba(80,46,20,.35)'; disc(g, x_ + 5, y_ + 9, 58); g.fillStyle = lg(g, x_ - 44, y_ - 50, x_ + 44, y_ + 50, 0, '#ffeeb4', .45, '#e2ac42', 1, '#94601f'); disc(g, x_, y_, 57);
        g.fillStyle = 'rgba(90,50,18,.55)'; disc(g, x_, y_, RD + 17); // 糸だまり
        g.save(); g.translate(x_, y_); g.rotate(a); g.fillStyle = 'rgba(120,72,24,.7)'; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); disc(g, 47, 0, 4.4); } g.restore();
      }
      function drawSpool(g) { // 巻きとった糸。回した分だけ太る
        const { x: x_, y: y_ } = GB, a = x * TURNS * TAU * GB.k, r = RW();
        g.fillStyle = '#a9713c'; disc(g, x_, y_, r + 4); g.strokeStyle = '#f2d199'; g.lineWidth = 5; g.lineCap = 'butt'; g.setLineDash([9, 5]);
        g.save(); g.translate(x_, y_); g.rotate(a); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.setLineDash([]); g.fillStyle = '#c98d57'; disc(g, 0, 0, r - 4); g.fillStyle = '#ffe39a'; disc(g, 0, 0, 8); g.fillStyle = '#8f5a20'; g.fillRect(-6.5, -1.6, 13, 3.2); g.restore(); g.setLineDash([]);
      }

      function crownPsi() { const u4 = G4.N * (-PI / 2 - G4.th) / TAU; return PI / 2 - (TAU / CAR.N) * (.5 - u4); }
      function drawCarousel(g, part) {
        const { x: X, cy, rx, ry, N, top } = CAR, ps = crownPsi(), out = clamp(fanS / 13, 0, 1);
        if (part === 0) {
          g.globalAlpha = .42; g.drawImage(shadow, X - 170, top - 110, 380, 420); g.globalAlpha = 1;
          // 台の側面と天面（回る色分け）
          g.fillStyle = lg(g, X - rx, 0, X + rx, 0, 0, '#f3c766', .4, '#d9a441', 1, '#8f5a20'); g.beginPath(); g.ellipse(X, cy, rx, ry, 0, PI, 0, true); g.lineTo(X + rx, cy + 16); g.ellipse(X, cy + 16, rx, ry, 0, 0, PI); g.closePath(); g.fill();
          g.fillStyle = '#fbeac0'; oval(g, X, cy, rx - 3, ry - 1);
          g.fillStyle = 'rgba(79,179,165,.55)'; for (let i = 0; i < 9; i++) { const a = ps + i * TAU / 9; g.beginPath(); g.moveTo(X, cy); g.ellipse(X, cy, rx - 3, ry - 1, 0, a, a + TAU / 18); g.closePath(); g.fill(); }
          g.fillStyle = 'rgba(80,46,20,.18)'; oval(g, X + 6, cy + 3, rx * .62, ry * .55);
          const list = hs.map(h => ({ h, a: h.a + ps })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a)); let pole = false;
          const post = () => { g.fillStyle = lg(g, X - 13, 0, X + 13, 0, 0, '#fff0b8', .45, '#dfa93f', 1, '#8f5a20'); g.fillRect(X - 12, top - 4, 24, cy - top + 6); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 5; const o = ((ps * 14) % 34 + 34) % 34; g.save(); g.beginPath(); g.rect(X - 12, top, 24, cy - top); g.clip(); g.strokeStyle = 'rgba(79,179,165,.75)'; g.lineWidth = 8; g.beginPath(); for (let y = top - 40 + o; y < cy + 30; y += 34) { g.moveTo(X - 14, y + 12); g.lineTo(X + 14, y - 8); } g.stroke(); g.restore(); };
          for (const { h, a } of list) {
            const sn = Math.sin(a), cs = Math.cos(a); if (!pole && sn > 0) { post(); pole = true; }
            const R = rx * (.74 + out * .34), hx = X + cs * R, hy = cy - 72 + sn * ry * .9 - out * 26 + Math.sin(a * 2 + h.i * 1.3) * 9, tx = X + cs * rx * .72, tyy = top + 6 + sn * ry * .6, s = .92 + sn * .16;
            g.strokeStyle = '#e0ab42'; g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(tx, tyy); g.lineTo(hx, hy + 30 * s); g.stroke();
            const fl = (sn > 0 ? -1 : 1) * face * lerp(.42, 1, Math.abs(sn));
            g.save(); g.translate(hx, hy); g.rotate(-cs * out * .32); g.scale(s * fl, s); g.drawImage(horses[h.i], -55, -55, 110, 100); if (sn < 0) { g.globalAlpha = 1; } g.restore();
          }
          if (!pole) post();
          // 屋根
          const ax = X, ay = top - 96, ca = ps, n = 12;
          g.fillStyle = 'rgba(80,46,20,.28)'; oval(g, X, top + 4, rx + 2, ry + 1);
          for (let i = 0; i < n; i++) { const a0 = ca + i * TAU / n, a1 = a0 + TAU / n + .012, mid = (a0 + a1) / 2; if (Math.sin(mid) < -.42) continue; const l = -Math.cos(mid) * .5 + .5; g.fillStyle = i % 2 ? (l > .5 ? '#fffaf0' : '#efdfbd') : (l > .5 ? '#62c4b4' : '#3d9c90'); g.beginPath(); g.moveTo(ax, ay); g.ellipse(X, top, rx + 12, ry + 2, 0, a0, a1); g.closePath(); g.fill(); }
          for (let i = 0; i < n * 2; i++) { const a = ca + (i + .5) * TAU / n / 2, s = Math.sin(a); if (s < -.05) continue; g.fillStyle = i % 4 < 2 ? '#3d9c90' : '#fbeed0'; oval(g, X + Math.cos(a) * (rx + 11), top + s * (ry + 2) + 5, 3 + 11 * Math.abs(s), 11); }
          g.fillStyle = lg(g, X - 90, top - 90, X + 110, top + 20, 0, 'rgba(255,255,255,.34)', .4, 'rgba(255,255,255,0)', .6, 'rgba(60,40,20,0)', 1, 'rgba(60,40,20,.34)'); g.beginPath(); g.moveTo(ax, ay); g.lineTo(X + rx + 12, top); g.ellipse(X, top, rx + 12, ry + 2, 0, 0, PI); g.closePath(); g.fill();
          g.drawImage(dome, ax - 15, ay - 21, 30, 30);
        } else { // 台の下の歯（木のくし）。G4 の歯のあいだに入る
          for (let i = 0; i < N; i++) { const a = ps + i * TAU / N, sn = Math.sin(a); if (sn < .06) continue; const px = X + Math.cos(a) * (rx - 5), py = cy + 14 + sn * ry; const wd = 4 + 7 * sn; g.fillStyle = sn > .7 ? '#f0c25c' : '#c98f38'; rr(g, px - wd / 2, py - 4, wd, 26, wd * .45); g.fill(); g.fillStyle = 'rgba(255,255,235,.55)'; g.fillRect(px - wd * .3, py + 2, 2, 14); }
          g.strokeStyle = '#ffe6a0'; g.lineWidth = 4; g.beginPath(); g.ellipse(X, cy + 10, rx - 1, ry, 0, .12, PI - .12); g.stroke();
        }
      }

      function drawBelt(g) {
        const a = { x: G4.x, y: G4.y, r: 36 }, b = { x: FAN.x, y: FAN.y, r: 20 }, dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), f = Math.atan2(dy, dx), q = Math.acos((a.r - b.r) / d);
        const path = () => { g.beginPath(); g.arc(a.x, a.y, a.r, f + q, f - q); g.arc(b.x, b.y, b.r, f - q, f + q); g.closePath(); };
        g.lineJoin = 'round'; g.save(); g.translate(6, 10); g.strokeStyle = 'rgba(6,40,44,.28)'; g.lineWidth = 12; path(); g.stroke(); g.restore();
        g.strokeStyle = '#7f4530'; g.lineWidth = 13; path(); g.stroke(); g.strokeStyle = '#b8694a'; g.lineWidth = 8; path(); g.stroke();
        g.strokeStyle = '#f3c9a0'; g.lineWidth = 3.4; g.setLineDash([10, 16]); g.lineDashOffset = -G4.th * a.r % 26; path(); g.stroke(); g.setLineDash([]); g.lineDashOffset = 0;
      }
      function drawFan(g) {
        const a = G4.th * 1.8, v = Math.abs(w * FAN.k) / 60, bl = clamp((v - .16) * 4, 0, .85);
        g.globalAlpha = .4; g.drawImage(shadow, FAN.x - 100, FAN.y - 86, 224, 224); g.globalAlpha = 1;
        g.save(); g.translate(FAN.x, FAN.y); g.rotate(a); const col = [['#ffb59a', '#e07a5c'], ['#ffe9a4', '#d9ab45'], ['#c4f2e3', '#5fb8a7']];
        for (let i = 0; i < 6; i++) { const [c, d] = col[i % 3]; g.fillStyle = d; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(46, -46, FAN.r, -26); g.quadraticCurveTo(FAN.r + 2, -4, FAN.r - 14, 6); g.quadraticCurveTo(44, 6, 0, 0); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(44, -44, FAN.r - 2, -27); g.quadraticCurveTo(56, -14, 0, 0); g.fill(); g.rotate(TAU / 6); }
        g.restore();
        if (bl > .01) { g.globalAlpha = bl; g.fillStyle = rg(g, FAN.x - 16, FAN.y - 20, 6, FAN.x, FAN.y, FAN.r, 0, '#ffe6bd', .5, '#f6cda2', .8, '#cfe0bd', 1, 'rgba(190,226,206,.55)'); disc(g, FAN.x, FAN.y, FAN.r); g.globalAlpha = 1; }
        g.drawImage(dome, FAN.x - 21, FAN.y - 21, 42, 42);
      }
      function drawCrank(g) {
        const a = G0.th + KA0, kx = G0.x + Math.cos(a) * KR, ky = G0.y + Math.sin(a) * KR, r = 47 * (1 + Math.sin(knob * PI) * .14), up_ = held && held.G === G0 ? 5 : 0;
        g.lineCap = 'round'; const line = (c, wd, dx, dy) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(G0.x + dx, G0.y + dy); g.lineTo(kx + dx, ky + dy); g.stroke(); };
        line('rgba(80,40,14,.34)', 40, 10, 17); line('#a83324', 40, 3, 6); line('#f0573c', 38, 0, 0); line('#ff8a6c', 20, -5, -7); line('rgba(255,236,220,.6)', 5, -9, -12);
        g.drawImage(dome, G0.x - 36, G0.y - 36, 72, 72);
        g.globalAlpha = .55; g.drawImage(shadow, kx - r * 1.3 + 12, ky - r * 1.3 + 20, r * 2.6, r * 2.6); g.globalAlpha = 1;
        const y_ = ky - 5 + up_; g.fillStyle = '#a83324'; disc(g, kx + 2, y_ + 6, r); g.fillStyle = rg(g, kx - r * .36, y_ - r * .42, r * .06, kx, y_, r * 1.04, 0, '#ffd9c6', .22, '#ff8a68', .62, '#f6553a', 1, '#c93a28'); disc(g, kx, y_, r);
        g.fillStyle = 'rgba(255,255,255,.85)'; oval(g, kx - r * .36, y_ - r * .46, r * .24, r * .14, -.6); g.fillStyle = 'rgba(255,214,186,.35)'; g.beginPath(); g.arc(kx, y_, r * .82, .3, 1.5); g.arc(kx, y_ - 5, r * .8, 1.5, .3, true); g.fill();
        // さそう光（触られていないときだけ、ふわっと）
        if (idleT > 1.2 && mode === 'wind') { const q = (t % 2.1) / 2.1; g.strokeStyle = `rgba(255,240,200,${.6 * (1 - q)})`; g.lineWidth = 6 * (1 - q) + 1; g.beginPath(); g.arc(kx, y_, r + 6 + q * 34, 0, TAU); g.stroke(); }
      }

      function draw(g) {
        const cy = cageY();
        drawSky(g);
        g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        if (night > .02) { // 夜は石かべに星がまたたく
          g.globalCompositeOperation = 'lighter';
          for (const q of stars) { const a = night * (.45 + .55 * Math.sin(t * q[3] + q[0])); if (a > .04) { g.globalAlpha = a; g.fillStyle = q[2] > 5.5 ? '#ffeeb0' : '#dcebff'; star5(g, q[0], q[1], q[2], q[0]); } }
          g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        }
        // 窓からの光
        g.globalCompositeOperation = 'lighter'; const lm = 1 - night * .6;
        g.fillStyle = lg(g, 86, 330, 620, 900, 0, 'rgba(255,232,170,0)', .10, `rgba(255,232,170,${.03 * lm})`, .2, `rgba(255,232,170,${.085 * lm})`, .6, `rgba(255,226,160,${.04 * lm})`, 1, 'rgba(255,220,150,0)');
        for (let i = 0; i < 3; i++) { const o = i * 16; g.beginPath(); g.moveTo(70 + o, 236 + o * .9); g.lineTo(760 - o * 2.2, 800 - o); g.lineTo(480 + o * 2.2, 985 - o); g.lineTo(30 + o * .4, 462 - o * 1.4); g.fill(); }
        for (const d of dust) { const a = (.35 + .35 * Math.sin(t * 1.3 + d.p)) * lm; if (a > 0) { g.fillStyle = `rgba(255,244,206,${a})`; disc(g, d.x, d.y, d.s); } } g.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 7; i++) if (lamps[i] > .02) { const y = lampY(i), a = lamps[i]; g.globalAlpha = Math.min(1, a); g.fillStyle = '#fff0a8'; disc(g, 184, y, 10.5); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; spr(g, gold, 184, y, 40 + a * 8, a * .8); g.globalCompositeOperation = 'source-over'; }
        drawClock(g);
        if (mode === 'show') { const a = E(.3, .9, pt) * (1 - E(SHOW - 1, SHOW - .2, pt)); if (a > .01) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (dir > 0 ? .5 : .34); g.translate(CLK.x, CLK.y); g.rotate(G0.th * .06 + t * .1); g.drawImage(rays, -640, -640, 1280, 1280); g.restore(); } }
        // 時計へ登る歯車は棚の下から見える
        g.save(); g.beginPath(); g.rect(700, 452, 300, 260); g.clip(); gearShadow(g, G6); gearSide(g, G6); gearFront(g, G6); g.restore();
        g.fillStyle = lg(g, 0, 470, 0, 512, 0, 'rgba(6,40,44,.42)', 1, 'rgba(6,40,44,0)'); g.fillRect(338, 466, 680, 46);
        // つり下げランプ
        { const la = Math.sin(t * 1.1) * .06 + clamp(wind, -8, 8) * .012; g.save(); g.translate(1022, 470); g.rotate(la); g.strokeStyle = '#c98f38'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -10); g.lineTo(0, 24); g.stroke(); g.fillStyle = lg(g, -20, 20, 22, 46, 0, '#ffe9a6', .5, '#d9a441', 1, '#8f5a20'); g.beginPath(); g.moveTo(-9, 22); g.lineTo(9, 22); g.lineTo(25, 46); g.lineTo(-25, 46); g.fill(); g.fillStyle = '#fff6cf'; oval(g, 0, 50, 13, 11); g.restore(); }
        g.drawImage(ledge, 332, LEDGE - 14, 696, 78);
        // かご
        pulley(g, PU.x, PU.y, PU.r, Math.abs(x) * TRAVEL / PU.r, BRASS);
        drawCarousel(g, 0);
        for (const G of [GB, G1, G4, G0]) gearShadow(g, G);
        for (const G of [GB, G1, G4, G0]) gearSide(g, G);
        gearFront(g, GB); gearFront(g, G1); gearFront(g, G4); drawCarousel(g, 1);
        drawDrum(g); drawRope(g, cy); drawSpool(g); pulley(g, PG.x, PG.y, PG.r - 1, -Math.abs(x) * TRAVEL / PG.r, COPPER);
        drawCage(g, cy); drawParade(g);
        pulley(g, G4.x, G4.y, 36, G4.th, BRASS); drawBelt(g); drawFan(g);
        gearFront(g, G0);
        drawQueue(g);
        { // ころん
          const tx = held ? fx : mode === 'show' ? CLK.x : G0.x + Math.cos(G0.th + KA0) * KR, ty = held ? fy : mode === 'show' ? 380 : G0.y + Math.sin(G0.th + KA0) * KR;
          g.fillStyle = 'rgba(60,26,10,.36)'; oval(g, BUD.x + 6, BUD.y + 1, 58 + hop * .12, 11);
          api.buddy(g, { x: BUD.x, y: BUD.y + hop, s: BUD.s, lookX: (tx - BUD.x) / 220, lookY: (ty - BUD.y + 90) / 260, joy: clamp(Math.max(joy > .2 ? 1 : joy * 5, held ? clamp(Math.abs(w) / 9, 0, .8) : 0), 0, 1), blink: t % 3.7 < .13, tilt: Math.sin(t * 1.3) * .02 + clamp(w, -8, 8) * .008 });
        }
        drawCrank(g);
        for (const p of petals) { const a = Math.min(1, p.t * 5) * clamp((p.d - p.t) * 1.6, 0, 1); g.globalAlpha = a; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, .45 + .5 * Math.abs(Math.sin(p.t * 3 + p.p))); if (p.n) { g.fillStyle = ['#fff1a6', '#cfe4ff', '#ffe0f0'][p.c]; star5(g, 0, 0, p.s, 0); } else { g.fillStyle = ['#ffc9bd', '#fff0b8', '#c9f3e4'][p.c]; oval(g, 0, 0, p.s, p.s * .68); g.fillStyle = 'rgba(255,255,255,.55)'; oval(g, -p.s * .3, -p.s * .15, p.s * .4, p.s * .25); } g.restore(); } g.globalAlpha = 1;
        // 夜の青と、あかり
        if (night > .01) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${Math.round(lerp(255, 150, night))},${Math.round(lerp(255, 162, night))},${Math.round(lerp(255, 226, night))})`; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); }
        g.globalCompositeOperation = 'lighter';
        spr(g, gold, 1022, 520, 104, .5 + .04 * Math.sin(t * 7) + night * .3);
        if (night > .01) { spr(g, gold, CLK.x, CLK.y, 230, night * (mode === 'show' ? .5 : .34)); for (const X of [DL, DR]) spr(g, gold, X, 380, 90, night * (.10 + door * .55)); for (let i = 0; i < 7; i++) spr(g, gold, 184, lampY(i), 38, night * lamps[i] * .7); }
        for (const l of lights) { spr(g, gold, l[0], l[1], 62, .5 + .06 * Math.sin(t * 9 + l[0])); spr(g, gold, l[0], l[1], 24, .7); }
        if (mode === 'show') { const a = E(.3, .8, pt) * (1 - E(SHOW - .8, SHOW, pt)); for (const G of gears) spr(g, gold, G.x, G.y, G.r * 1.75, a * G.glow * .34); }
        for (const r of rings) { const u = r.t / .55; g.strokeStyle = r.c + (.8 * (1 - u)) + ')'; g.lineWidth = 7 * (1 - u) + 1; g.beginPath(); g.arc(r.x, r.y, r.r * (.6 + u * 1.5), 0, TAU); g.stroke(); }
        for (const b of bits) { const u = b.t / b.d; g.globalAlpha = (1 - u) * .95; g.fillStyle = b.k ? '#cfe6ff' : '#ffe79a'; star5(g, b.x, b.y, b.s * (1 - u * .4), b.t * 4); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      }
      return {
        update, draw, down, move, up, hint,
        state: () => ({ mode, turn: +(A / TAU).toFixed(3), speed: +w.toFixed(2), lift: +Math.abs(x).toFixed(4), side: x > 0 ? 1 : x < 0 ? -1 : 0, rider: rider.k, shows: sparks, held: !!held, t: +t.toFixed(2) }),
      };
    },

    thumb(g, t) {
      if (!TP) TP = { a: gearPath(16, 9.5, { k: 5, r0: 26, r1: 50, w: 14 }), b: gearPath(8, 9.5), c: gearPath(12, 9.5, { dots: 6, at: 32, d: 7 }) };
      const lin = (x0, y0, x1, y1, a, b) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
      g.fillStyle = lin(0, 0, 200, 210, '#46b0a5', '#1d6a6c'); g.fillRect(0, 0, 300, 210);
      g.fillStyle = 'rgba(190,255,236,.10)'; for (const [x, y] of [[20, 14], [150, 14], [210, 158], [84, 158], [-46, 86], [246, 86]]) g.fillRect(x, y, 116, 58);
      const A = { x: 106, y: 116, N: 16, P: TP.a, C: BRASS, th: t * 1.5 }, f1 = -.42;
      const B = { x: A.x + Math.cos(f1) * 114, y: A.y + Math.sin(f1) * 114, N: 8, P: TP.b, C: COPPER }; B.th = mesh(A.th, 16, 8, f1);
      const f3 = 1.12, D = { x: B.x + Math.cos(f3) * 95, y: B.y + Math.sin(f3) * 95, N: 12, P: TP.c, C: IVORY }; D.th = mesh(B.th, 8, 12, f3);
      for (const G of [A, B, D]) { g.save(); g.translate(G.x + 6, G.y + 10); g.rotate(G.th); g.fillStyle = 'rgba(6,50,54,.35)'; g.fill(G.P, 'evenodd'); g.restore(); }
      for (const G of [A, B, D]) { g.save(); g.translate(G.x + 2, G.y + 5); g.rotate(G.th); g.fillStyle = G.C.side; g.fill(G.P, 'evenodd'); g.restore(); g.save(); g.translate(G.x, G.y); g.rotate(G.th); gearFace(g, G.P, G.N * 4.75, G.th, G.C, 0); g.restore(); }
      for (const G of [B, D]) { g.fillStyle = '#a96f28'; g.beginPath(); g.arc(G.x + 1, G.y + 2, 11, 0, TAU); g.fill(); g.fillStyle = lin(G.x - 8, G.y - 8, G.x + 8, G.y + 9, '#fffbe2', '#e0a63c'); g.beginPath(); g.arc(G.x, G.y, 10, 0, TAU); g.fill(); }
      const a = A.th - .6, kx = A.x + Math.cos(a) * 55, ky = A.y + Math.sin(a) * 55; g.lineCap = 'round';
      for (const [c, w, d] of [['rgba(80,40,14,.35)', 20, 6], ['#f0573c', 19, 0], ['#ff9a7e', 7, -4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(A.x + d * .5, A.y + d); g.lineTo(kx + d * .5, ky + d); g.stroke(); }
      g.fillStyle = '#a96f28'; g.beginPath(); g.arc(A.x + 1, A.y + 2, 15, 0, TAU); g.fill(); g.fillStyle = lin(A.x - 10, A.y - 10, A.x + 10, A.y + 12, '#fffbe2', '#e0a63c'); g.beginPath(); g.arc(A.x, A.y, 14, 0, TAU); g.fill();
      const q = g.createRadialGradient(kx - 9, ky - 10, 2, kx, ky, 26); q.addColorStop(0, '#ffe0d0'); q.addColorStop(.35, '#ff8060'); q.addColorStop(1, '#cf3d2a'); g.fillStyle = q; g.beginPath(); g.arc(kx, ky, 25, 0, TAU); g.fill();
    },
  });
})();
