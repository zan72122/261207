// 01 雨上がりの水たまりで足跡スタンプ
// なぞった道を長ぐつの動物が歩き、水たまりの色でぬれた長ぐつの底（動物のしるし入り）が、すき間なく跡を残す。
// 跡がたまると花の道になり、空がかわる: 虹 → 夕立の大しぶき → 夕やけ → 花火の夜 → 大きなはす。花はごほうびのたびに花だんへ移り、広場が花畑に育つ。
(() => {
  const TAU = Math.PI * 2;
  // 水たまりの色（ink=足跡, water=水面, deep=水の奥, petal=花びら, fl=花）
  const INKS = [
    { ink: '#2b97e8', water: '#7fd0f8', deep: '#3f9ce0', petal: '#ffffff', fl: '#5fb4f6' },
    { ink: '#ff5f9e', water: '#ffa9cb', deep: '#f0709f', petal: '#ffe0ec', fl: '#ff84b4' },
    { ink: '#ffac0c', water: '#ffdc6c', deep: '#f3ac2c', petal: '#fff6c0', fl: '#ffc52c' },
    { ink: '#4fb82f', water: '#b2e67c', deep: '#6cbc48', petal: '#f0fbc8', fl: '#a9de55' },
    { ink: '#8a62e8', water: '#c3aef8', deep: '#8a6ede', petal: '#ece2ff', fl: '#a482f2' },
  ];
  const BOOT = { bunny: '#ffc928', elephant: '#ff7a6b', cat: '#ff9c3f', duck: '#3fb6e8', frog: '#ffcf3d', bear: '#59b96c', pig: '#7a8cf0', penguin: '#ff8fb5', fox: '#4cbfb4', panda: '#f2685f', sheep: '#9a7cea', mouse: '#ffb02e' };
  const SIZE = { elephant: 1.14, bear: 1.08, panda: 1.05, mouse: .88, duck: .94, penguin: .96, frog: .95 };
  const VOICE = { bunny: 'marimba', elephant: 'bass', cat: 'pluck', duck: 'wood', frog: 'pluck', bear: 'bass', pig: 'marimba', penguin: 'wood', fox: 'pluck', panda: 'bass', sheep: 'musicbox', mouse: 'musicbox' };
  const FTYPE = { bunny: 0, elephant: 4, cat: 3, duck: 1, frog: 2, bear: 4, pig: 3, penguin: 1, fox: 2, panda: 0, sheep: 2, mouse: 3 };

  /* ---- 足跡の形 ---- つま先が上（-y）。[x, y, rx, ry, 回転, 部分(0=足のうら 1=ゆび)] およそ ±24 */
  const paw = (toes, pad) => pad.map(p => [...p, 0]).concat(toes.map(p => [...p, 1]));
  const PRINT = {
    bunny: { pad: [-11.5, -1, -11.5, -10, 11.5, -10, 11.5, -1, 11.5, 8, 7.6, 10, 7.2, 17, 6.4, 26, -6.4, 26, -7.2, 17, -7.6, 10, -11.5, 8, -11.5, -1], e: paw([[-10.8, -13, 4.5, 5.8, -.45], [-3.8, -17.6, 4.7, 6.6, -.14], [3.8, -17.6, 4.7, 6.6, .14], [10.8, -13, 4.5, 5.8, .45]], []) },
    cat: { pad: [0, -4, 8, -4, 16, 6, 14, 13, 12, 18.5, 5, 16, 0, 15.5, -5, 16, -12, 18.5, -14, 13, -16, 6, -8, -4, 0, -4], e: paw([[-15.5, -6.5, 5, 6.8, -.5], [-5.8, -14, 5.3, 7.4, -.12], [5.8, -14, 5.3, 7.4, .12], [15.5, -6.5, 5, 6.8, .5]], []) },
    fox: { pad: [0, -3, 5, -3, 12, 8, 10.5, 13.5, 9, 18, 4, 14, 0, 13.5, -4, 14, -9, 18, -10.5, 13.5, -12, 8, -5, -3, 0, -3], e: paw([[-12.6, -5, 4.3, 7.4, -.38], [-4.8, -14.5, 4.5, 8.2, -.1], [4.8, -14.5, 4.5, 8.2, .1], [12.6, -5, 4.3, 7.4, .38]], []) },
    bear: { e: paw([[-19, -7, 4.8, 6, -.5], [-10.5, -15, 5.2, 7, -.22], [0, -18, 5.5, 7.4, 0], [10.5, -14.5, 5.2, 7, .22], [19, -7, 4.8, 6, .5]], []), pad: [-17, 3, -17, -9, 17, -9, 17, 3, 17, 11, 11, 12, 10, 17, 8, 24, -8, 24, -10, 17, -11, 12, -17, 11, -17, 3] },
    elephant: { nail: 1, e: paw([[-14.5, -9.5, 6, 6.2, -.6], [-5.4, -15.5, 6.2, 6.4, -.2], [5.4, -15.5, 6.2, 6.4, .2], [14.5, -9.5, 6, 6.2, .6]], [[0, 4, 18.5, 17, 0]]) },
    pig: { e: [[-8.4, -2, 7.6, 18, .14, 0], [8.4, -2, 7.6, 18, -.14, 1], [-10.5, 21.5, 2.9, 3.6, .3, 0], [10.5, 21.5, 2.9, 3.6, -.3, 0]] },
    sheep: { e: [[-8.2, 0, 7.2, 20, .2, 0], [8.2, 0, 7.2, 20, -.2, 1]] },
    mouse: { e: paw([[-16, -2, 3.4, 8, -1.05], [-9.5, -12.5, 3.4, 8.4, -.5], [0, -16, 3.5, 8.8, 0], [9.5, -12.5, 3.4, 8.4, .5], [16, -2, 3.4, 8, 1.05]], [[0, 7, 9.5, 9, 0]]) },
    frog: { e: paw([[-21, -8, 6, 6, 0], [-8.5, -20, 6.2, 6.2, 0], [8.5, -20, 6.2, 6.2, 0], [21, -8, 6, 6, 0]], [[0, 11, 9.5, 9, 0], [-10, 1, 3.4, 13, -.82], [-4.4, -4, 3.4, 14, -.3], [4.4, -4, 3.4, 14, .3], [10, 1, 3.4, 13, .82]]) },
    duck: { web: 1, e: [[-11.5, 0, 3.6, 18, -.62, 1], [0, -4, 3.8, 20, 0, 1], [11.5, 0, 3.6, 18, .62, 1], [0, 19, 4.6, 4.6, 0, 1]] },
    penguin: { web: 1, e: [[-10.5, 2, 4.4, 15, -.55, 1], [0, -2, 4.6, 17, 0, 1], [10.5, 2, 4.4, 15, .55, 1]] },
  };
  PRINT.panda = PRINT.bear;
  function printPart(g, P, part) {
    g.beginPath();
    if (part === 0 && P.pad) { const q = P.pad; g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 6) g.bezierCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3], q[i + 4], q[i + 5]); }
    if (part === 0 && P.web) { g.moveTo(0, 22); g.quadraticCurveTo(-17, 8, -24, -14); g.quadraticCurveTo(-13, -9, -8, -11); g.quadraticCurveTo(-5, -16, 0, -26); g.quadraticCurveTo(5, -16, 8, -11); g.quadraticCurveTo(13, -9, 24, -14); g.quadraticCurveTo(17, 8, 0, 22); }
    for (const e of P.e) if (e[5] === part) { g.moveTo(e[0] + e[2] * Math.cos(e[4]), e[1] + e[2] * Math.sin(e[4])); g.ellipse(e[0], e[1], e[2], e[3], e[4], 0, TAU); }
  }
  // 長ぐつの底（右足。つま先が上、内がわが左）。長さ ±34・幅 ±17
  const SOLE = [-10, 7.5, -13.5, -3, -17.5, -13, -14.5, -23, -11, -35, 6, -38, 13, -26, 19, -16, 14.5, -3, 10, 7.5, 4, 10.5, -5, 10.5, -10, 7.5], HEEL = [-9.6, 14.5, -4, 12, 4, 12, 9.6, 14.5, 13, 24, 9.5, 34, 0, 34, -9.5, 34, -13, 24, -9.6, 14.5];
  function solePath(g) { g.beginPath(); for (const q of [SOLE, HEEL]) { g.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 6) g.bezierCurveTo(q[i], q[i + 1], q[i + 2], q[i + 3], q[i + 4], q[i + 5]); } }
  // 原点に足跡を1つ。底は ca の1色、つま先に動物のしるし（ふつうは白っぽく、色をまたいだ時だけ cb）。side -1=左足。rich は焼くとき用
  function print(k, g, kind, side, ca, cb, rich) {
    const P = PRINT[kind] || PRINT.cat, pale = k.tone(ca, .8); g.save(); g.scale(side < 0 ? -1 : 1, 1);
    if (rich) { g.lineJoin = 'round'; solePath(g); g.strokeStyle = 'rgba(255,255,255,.62)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = k.tone(ca, -.24); g.lineWidth = 2.8; g.stroke(); }
    g.fillStyle = ca; solePath(g); g.fill();
    if (rich) { g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); g.ellipse(-4, -25, 7, 5.4, -.5, 0, TAU); g.ellipse(-3, 19, 4.6, 3, -.2, 0, TAU); g.fill(); }
    g.strokeStyle = pale; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-5, 21); g.lineTo(5, 21); g.moveTo(-4.4, 27.4); g.lineTo(4.4, 27.4); g.stroke();
    g.translate(-.6, -12.5); g.scale(.55, .55); g.lineJoin = 'round'; for (const q of [0, 1]) { printPart(g, P, q); if (cb !== ca) { g.strokeStyle = pale; g.lineWidth = 7; g.stroke(); } }
    g.fillStyle = cb !== ca ? cb : pale; for (const q of [0, 1]) { printPart(g, P, q); if (P.web && !q) { g.save(); g.globalAlpha *= .55; g.fill(); g.restore(); } else g.fill(); }
    g.restore();
  }

  /* ---- 長ぐつ ---- */
  function bootFront(k, g, x, y, s, col, ink, wet) { // 正面。動物の足
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = k.tone(col, -.42); g.beginPath(); g.ellipse(0, -4.4, 14, 6.4, 0, 0, TAU); g.fill();
    const c = g.createLinearGradient(-12, -20, 12, 0); c.addColorStop(0, k.tone(col, .42)); c.addColorStop(.45, col); c.addColorStop(1, k.tone(col, -.24));
    g.fillStyle = c; k.rr(g, -9.8, -26, 19.6, 22, 6); g.fill(); g.beginPath(); g.ellipse(0, -7.6, 13.2, 7.6, 0, 0, TAU); g.fill();
    if (wet > .03) { g.fillStyle = k.alpha(ink, Math.min(.92, wet * 1.1)); g.beginPath(); g.ellipse(0, -4.6, 13.6, 5.2, 0, 0, TAU); g.fill(); }
    g.fillStyle = k.tone(col, .34); k.rr(g, -11, -29, 22, 7, 3.5); g.fill();
    g.fillStyle = 'rgba(255,255,255,.72)'; g.beginPath(); g.ellipse(-5, -10, 3.6, 2, -.4, 0, TAU); g.fill(); g.restore();
  }
  function bootSide(k, g, x, y, s, col, rot) { // 横向き。小窓とおみやげ（高さ約 92）
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s);
    const body = () => { g.beginPath(); g.moveTo(-21, -84); g.lineTo(15, -84); g.bezierCurveTo(16, -62, 13, -50, 19, -42); g.bezierCurveTo(30, -36, 50, -34, 50, -12); g.quadraticCurveTo(50, 0, 40, 0); g.lineTo(-18, 0); g.quadraticCurveTo(-26, 0, -25, -10); g.bezierCurveTo(-24, -40, -19, -50, -21, -84); g.closePath(); };
    const c = g.createLinearGradient(-26, -70, 46, 0); c.addColorStop(0, k.tone(col, .5)); c.addColorStop(.38, col); c.addColorStop(1, k.tone(col, -.2)); g.fillStyle = c; body(); g.fill();
    g.fillStyle = k.tone(col, -.36); k.rr(g, -27, -8, 78, 10, 5); g.fill();
    g.fillStyle = k.tone(col, .3); k.rr(g, -25, -93, 44, 15, 7); g.fill(); g.fillStyle = k.tone(col, -.12); k.rr(g, -22, -81, 38, 4, 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.66)'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(-13, -68); g.quadraticCurveTo(-12, -48, -15, -30); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.72)'; g.beginPath(); g.ellipse(32, -23, 8.5, 4.2, .5, 0, TAU); g.fill(); g.restore();
  }
  function dropShape(k, g, x, y, r, col, rot) { g.save(); g.translate(x, y); g.rotate(rot || 0); g.fillStyle = col; g.beginPath(); g.moveTo(0, -r * 1.6); g.quadraticCurveTo(r * 1.05, -r * .1, 0, r); g.quadraticCurveTo(-r * 1.05, -r * .1, 0, -r * 1.6); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(-r * .22, r * .1, r * .24, 0, TAU); g.fill(); g.restore(); }

  /* ---- 水の王冠 ---- u 0..1, half: 1=手前, -1=奥 */
  function crown(k, g, x, y, r, h, u, col, half) {
    const up = u < .3 ? k.easeOut(u / .3) : 1 - k.smooth((u - .3) / .7), rr = r * (.62 + .62 * k.easeOut(u)), top = rr * (1.12 + .3 * u), hh = h * up, a = Math.min(1, (1 - u) * 2.4), N = 5, ry = .38; if (hh < 2 || a <= 0) return;
    g.save(); g.translate(x, y); g.globalAlpha *= a; g.lineJoin = 'round';
    const c = g.createLinearGradient(0, -hh * 1.1, 0, rr * ry); c.addColorStop(0, 'rgba(255,255,255,.95)'); c.addColorStop(.4, k.alpha(k.mix(col, '#ffffff', .5), .68)); c.addColorStop(1, k.alpha(col, .22)); g.fillStyle = c;
    const base = half > 0 ? 0 : Math.PI, pt = (q, m, H) => [Math.cos(base + q * Math.PI) * m, Math.sin(base + q * Math.PI) * m * ry - H], H = i => hh * (.86 + .24 * Math.sin(i * 2.7 + r));
    const s0 = pt(0, rr, 0); g.beginPath(); g.moveTo(s0[0], s0[1]); let v = pt(0, (rr + top) / 2, hh * .3); g.lineTo(v[0], v[1]); const tips = [];
    for (let i = 0; i < N; i++) { const t = pt((i + .5) / N, top, H(i)), w = pt((i + 1) / N, (rr + top) / 2, hh * .3); g.quadraticCurveTo(k.lerp(v[0], t[0], .74), k.lerp(v[1], t[1], .3), t[0], t[1]); g.quadraticCurveTo(k.lerp(w[0], t[0], .74), k.lerp(w[1], t[1], .3), w[0], w[1]); tips.push(t); v = w; }
    const e0 = pt(1, rr, 0); g.lineTo(e0[0], e0[1]); g.ellipse(0, 0, rr, rr * ry, 0, base + Math.PI, base, true); g.fill();
    g.fillStyle = k.mix(col, '#ffffff', .55); g.beginPath(); for (const t of tips) { const X = t[0] * (1 + u * .14), Y = t[1] - r * (.06 + u * .34), z = Math.max(1.5, r * .085 * (1 - u * .3)); g.moveTo(X + z, Y); g.arc(X, Y, z, 0, TAU); } g.fill(); g.restore();
  }

  // 大しぶきの水柱（先がまるくひらく）。u 0..1
  function fountain(k, g, x, y, r, h, u, col) {
    const up = u < .3 ? k.easeOut(u / .3) : 1 - .62 * k.smooth((u - .3) / .7), a = Math.min(1, (1 - u) * 2.1), H = h * up, w = r * (.62 + .3 * u), n = r * (.3 + .12 * u), t = r * (.56 + .55 * u); if (H < 4 || a <= 0) return;
    g.save(); g.translate(x, y); g.globalAlpha *= a; const c = g.createLinearGradient(0, -H * 1.1, 0, r * .3); c.addColorStop(0, 'rgba(255,255,255,.96)'); c.addColorStop(.45, k.alpha(k.mix(col, '#ffffff', .5), .86)); c.addColorStop(1, k.alpha(col, .4)); g.fillStyle = c;
    g.beginPath(); g.moveTo(-w, 0); g.bezierCurveTo(-n, -H * .16, -n, -H * .5, -n * .9, -H * .74); g.bezierCurveTo(-t * 1.5, -H * .66, -t * 1.55, -H * .98, -t * .62, -H * .96); g.bezierCurveTo(-t * .5, -H * 1.2, t * .5, -H * 1.2, t * .62, -H * .96); g.bezierCurveTo(t * 1.55, -H * .98, t * 1.5, -H * .66, n * .9, -H * .74); g.bezierCurveTo(n, -H * .5, n, -H * .16, w, 0); g.ellipse(0, 0, w, w * .34, 0, 0, Math.PI); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineCap = 'round'; g.lineWidth = r * .07; g.beginPath(); g.moveTo(-n * .45, -H * .2); g.quadraticCurveTo(-n * .55, -H * .5, -n * .4, -H * .8); g.moveTo(n * .4, -H * .34); g.quadraticCurveTo(n * .5, -H * .5, n * .35, -H * .68); g.stroke();
    g.fillStyle = k.mix(col, '#ffffff', .6); g.beginPath(); for (let i = 0; i < 7; i++) { const q = (i - 3) / 3, X = q * t * (1.5 + u * 1.2), Y = -H * (1.12 - Math.abs(q) * .3) + 60 * u * u, z = r * (.09 - .03 * u) * (1 - Math.abs(q) * .3); g.moveTo(X + z, Y); g.arc(X, Y, z, 0, TAU); } g.fill(); g.restore();
  }

  TOYBOX.room({
    id: '01', slug: 'ashiato', accent: '#5fb7e5',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, easeOut, easeBack, mix, alpha, tone, rr, sfx } = api;
      const rnd = api.mulberry(2601), R = (a, b) => a + (b - a) * rnd();   // 絵を焼くとき専用の乱数
      const S = y => 1.3 * (y + 420) / 1100;                                 // 奥ほど小さい
      const AREA = { x0: 70, x1: 1296, y0: 446, y1: 958 }, NEED = 50;

      /* ================= 水たまり ================= */
      const PUD = [
        { x: 664, y: 662, rx: 186, ry: 72, i: 0, a: [.4, 1.2, 2.2] },
        { x: 286, y: 536, rx: 142, ry: 50, i: 1, a: [2.1, .3, 4.0] },
        { x: 1022, y: 540, rx: 144, ry: 51, i: 2, a: [1.2, 3.4, .7] },
        { x: 268, y: 832, rx: 164, ry: 66, i: 3, a: [3.0, 5.1, 1.9] },
        { x: 1062, y: 836, rx: 170, ry: 68, i: 4, a: [5.2, 2.2, 3.3] },
      ];
      const blob = (p, q) => 1 + .1 * Math.sin(2 * q + p.a[0]) + .075 * Math.sin(3 * q + p.a[1]) + .04 * Math.sin(5 * q + p.a[2]);
      const trace = (g, p, k = 1, ox = 0, oy = 0) => { for (let i = 0; i < 56; i++) { const q = i / 56 * TAU, r = blob(p, q) * k; const x = ox + Math.cos(q) * p.rx * r, y = oy + Math.sin(q) * p.ry * r; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
      const depth = (p, x, y) => { const dx = (x - p.x) / p.rx, dy = (y - p.y) / p.ry; return Math.hypot(dx, dy) / blob(p, Math.atan2(dy, dx)); };  // <1 で水の中
      const pudAt = (x, y, k = 1) => { for (const p of PUD) if (depth(p, x, y) < k) return p; return null; };
      for (const p of PUD) {
        p.C = INKS[p.i]; p.e = 0; p.rip = []; p.off = R(0, 900); p.petals = [];
        const n = p.i ? 9 : 4; for (let j = 0; j < n; j++) { const q = j * 2.4 + R(-.3, .3), d = Math.sqrt((j + .8) / n) * .74; p.petals.push({ x: Math.cos(q) * p.rx * d, y: Math.sin(q) * p.ry * d, vx: 0, vy: 0, k: j % 3 ? 0 : 1, r: R(15, 20) * S(p.y), rot: R(0, TAU), s: R(.6, 1.3) }); }
      }

      /* ================= 絵を焼く ================= */
      const drops = (g, x, y, r) => { g.fillStyle = 'rgba(40,90,110,.22)'; g.beginPath(); g.ellipse(x + r * .2, y + r * .35, r, r * .85, 0, 0, TAU); g.fill(); const c = g.createRadialGradient(x + r * .3, y + r * .35, r * .1, x, y, r); c.addColorStop(0, 'rgba(255,255,255,.85)'); c.addColorStop(.6, 'rgba(214,243,255,.5)'); c.addColorStop(1, 'rgba(255,255,255,.32)'); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x - r * .34, y - r * .36, r * .27, 0, TAU); g.fill(); };
      function bigLeaf(g, x, y, len, ang, col, wet = 1) {
        g.save(); g.translate(x, y); g.rotate(ang); const w = len * .36, n = 9;
        const c = g.createLinearGradient(len * .2, -w, len * .6, w); c.addColorStop(0, tone(col, .34)); c.addColorStop(.5, col); c.addColorStop(1, tone(col, -.28)); g.fillStyle = c;
        const E = t => Math.pow(Math.sin(Math.pow(t, .72) * Math.PI), .8) * w; g.beginPath(); g.moveTo(0, 0);
        for (const d of [-1, 1]) for (let i = 1; i <= n; i++) { const t0 = d < 0 ? (i - 1) / n : 1 - (i - 1) / n, t1 = d < 0 ? i / n : 1 - i / n, tm = (t0 + t1) / 2; g.quadraticCurveTo(tm * len, d * E(tm) * 1.12, t1 * len, d * E(t1)); } g.closePath(); g.fill();
        g.strokeStyle = alpha(tone(col, .6), .62); g.lineCap = 'round'; g.lineWidth = Math.max(1.4, len * .02); g.beginPath(); g.moveTo(len * .02, 0); g.lineTo(len * .95, 0); g.stroke(); g.lineWidth *= .6;
        g.beginPath(); for (let i = 1; i < 6; i++) { const t = i / 6.6; for (const d of [-1, 1]) { g.moveTo(t * len, 0); g.quadraticCurveTo((t + .06) * len, d * E(t) * .5, (t + .14) * len, d * E(Math.min(1, t + .1)) * .82); } } g.stroke();
        if (wet) for (let i = 0; i < 3; i++) drops(g, R(.25, .8) * len, R(-.45, .45) * w, R(.025, .055) * len); g.restore();
      }
      function ballFlower(g, x, y, r, col, col2) { // アジサイの玉
        g.fillStyle = tone(col, -.34); g.beginPath(); g.arc(x, y + r * .04, r * .94, 0, TAU); g.fill();
        const L = []; for (let i = 0; i < 74; i++) { const d = Math.sqrt((i + .5) / 74), q = i * 2.39996; L.push([Math.cos(q) * d, Math.sin(q) * d, d]); } L.sort((a, b) => b[2] - a[2]);
        for (const [dx, dy, d] of L) {
          const lit = clamp(.5 - dx * .42 - dy * .52, 0, 1), c0 = mix(col, col2, rnd() * .75), c = lit > .5 ? tone(c0, (lit - .5) * 1.05) : tone(c0, -(.5 - lit) * .62), z = r * (.21 - d * .045), X = x + dx * r * .92, Y = y + dy * r * .9, a = R(0, 1.6);
          g.fillStyle = alpha(tone(col, -.5), .2); g.beginPath(); g.arc(X + z * .1, Y + z * .22, z * .98, 0, TAU); g.fill(); g.fillStyle = c;
          for (let i = 0; i < 4; i++) { const q = a + i * Math.PI / 2; g.beginPath(); g.ellipse(X + Math.cos(q) * z * .52, Y + Math.sin(q) * z * .5, z * .55, z * .46, q, 0, TAU); g.fill(); }
          g.fillStyle = lit > .4 ? '#fffbe2' : '#f3e6c4'; g.beginPath(); g.arc(X, Y, z * .17, 0, TAU); g.fill();
        }
        for (let i = 0; i < 4; i++) drops(g, x + R(-.6, .5) * r, y + R(-.6, .5) * r, r * R(.045, .075));
      }
      // 茂み（アジサイ）。w×h の下辺中央が根もと
      const M = 90, bush = (w, h, balls, greens) => api.layer(w + M * 2, h + M, g => { g.translate(M, M);
        for (let i = 0; i < greens; i++) { const u = i / (greens - 1), a = -Math.PI + u * Math.PI; bigLeaf(g, w * (.5 + (u - .5) * .42), h * R(.62, .8), w * R(.3, .4), a + R(-.16, .16), mix('#4ea45c', '#7cc85e', rnd())); }
        for (let i = 0; i < greens * .7; i++) bigLeaf(g, w * R(.3, .7), h * R(.55, .85), w * R(.2, .28), R(-2.9, -.2), mix('#59b060', '#93d668', rnd()));
        for (const [x, y, r] of balls) { bigLeaf(g, x * w - r * w * .3, y * h + r * w * .55, r * w * 1.35, 2.7 + R(-.3, .3), '#5fb35f'); bigLeaf(g, x * w + r * w * .3, y * h + r * w * .55, r * w * 1.35, .5 + R(-.3, .3), '#55a85c'); }
        for (const [x, y, r, c, d] of balls) ballFlower(g, x * w, y * h, r * w, c, d);
      });
      const puffTree = (g, x, y, r, col) => { for (let i = 0; i < 11; i++) { const q = i * 2.4, d = i ? r * .56 : 0, X = x + Math.cos(q) * d * 1.05, Y = y + Math.sin(q) * d * .8, z = r * R(.42, .6), c = g.createRadialGradient(X - z * .4, Y - z * .5, z * .1, X, Y, z); c.addColorStop(0, tone(col, .42)); c.addColorStop(.55, tone(col, .08)); c.addColorStop(1, tone(col, -.1)); g.fillStyle = c; g.beginPath(); g.arc(X, Y, z, 0, TAU); g.fill(); } };
      const cloudArt = (w, h) => api.layer(w, h, g => {
        const P = [[.2, .66, .2], [.34, .5, .27], [.52, .4, .34], [.7, .52, .27], [.84, .67, .18], [.44, .7, .24], [.62, .7, .24]]; g.fillStyle = '#c4dff2'; for (const [x, y, r] of P) { g.beginPath(); g.arc(x * w, y * h + h * .05, r * h, 0, TAU); g.fill(); }
        for (const [x, y, r] of P) { const X = x * w, Y = y * h, z = r * h, c = g.createRadialGradient(X - z * .35, Y - z * .5, z * .1, X, Y, z * 1.02); c.addColorStop(0, '#ffffff'); c.addColorStop(.62, '#fbfdff'); c.addColorStop(1, '#dcedf8'); g.fillStyle = c; g.beginPath(); g.arc(X, Y, z * .98, 0, TAU); g.fill(); }
      }, 1);
      const sky = api.layer(BLEED.w, 420, g => {
        const c = g.createLinearGradient(0, 0, 0, 400); c.addColorStop(0, '#79c6f3'); c.addColorStop(.45, '#b4e2fa'); c.addColorStop(.8, '#e8f7f8'); c.addColorStop(1, '#fdf6e4'); g.fillStyle = c; g.fillRect(0, 0, BLEED.w, 420);
        api.glow(g, 520, 20, 560, '#fff5cf', .9, false); api.glow(g, 520, 20, 200, '#ffffff', .8, false);
        for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(255,255,255,${R(.12, .3)})`; g.beginPath(); g.ellipse(R(0, BLEED.w), R(90, 250), R(120, 300), R(5, 14), -.03, 0, TAU); g.fill(); }
      });
      const clouds = [{ c: cloudArt(330, 170), x: 330, y: 64, w: 330, h: 170, v: 7 }, { c: cloudArt(250, 130), x: 800, y: 110, w: 250, h: 130, v: 5 }, { c: cloudArt(390, 190), x: 1120, y: 34, w: 390, h: 190, v: 9 }];
      for (const q of clouds) q.sq = api.spring(0, 160, 8);

      // にじ（ふんわりした帯）。中心 (683,640)
      const RB = { x: 40, y: 0, w: 1286, h: 400, cx: 683, cy: 640 }, bandAt = u => { const L = ['#b48cf0', '#6f9df4', '#63cdf0', '#7fdc8a', '#ffe25e', '#ffb057', '#ff7f8a'], q = clamp(u, 0, .999) * 6, i = Math.floor(q); return mix(L[i], L[i + 1], q - i); };
      const bow = api.layer(RB.w, RB.h, g => { g.translate(-RB.x, -RB.y); const R0 = 492, R1 = 604, c = g.createRadialGradient(RB.cx, RB.cy, R0, RB.cx, RB.cy, R1); for (let i = 0; i <= 40; i++) { const u = i / 40; c.addColorStop(u, alpha(bandAt(u), .86 * Math.pow(Math.sin(Math.PI * u), .6))); } g.fillStyle = c; g.beginPath(); g.arc(RB.cx, RB.cy, R1, Math.PI, TAU); g.arc(RB.cx, RB.cy, R0, TAU, Math.PI, true); g.fill(); }, 1);

      // 地面から奥の景色
      const gaps = [];   // 石のすき間（花だんが育つと、草と小花が生える所）
      const scene = api.layer(BLEED.w, BLEED.h, g => {
        g.translate(-BLEED.x, -BLEED.y); const X0 = BLEED.x, X1 = BLEED.x + BLEED.w, Y1 = BLEED.y + BLEED.h;
        const hill = (y, amp, f, p, a, b) => { const c = g.createLinearGradient(0, y - amp, 0, y + 90); c.addColorStop(0, a); c.addColorStop(1, b); g.fillStyle = c; g.beginPath(); g.moveTo(X0, 420); for (let x = X0; x <= X1; x += 20) g.lineTo(x, y + Math.sin(x * f + p) * amp + Math.sin(x * f * 2.3 + p * 2) * amp * .3); g.lineTo(X1, 420); g.fill(); };
        hill(222, 26, .0042, 1.1, '#c9e9ea', '#d9f1e2'); hill(244, 16, .0063, 3.4, '#aedfc9', '#c6ebc4');
        for (let x = X0; x < X1; x += R(52, 92)) puffTree(g, x, R(246, 262), R(24, 40), mix('#a3dcb2', '#8ed2a0', rnd()));
        // 遠くのあずまや
        { const x = 372, y = 262; g.fillStyle = '#c99a72'; for (const d of [-34, 34]) g.fillRect(x + d - 3, y - 30, 6, 40); g.fillStyle = '#f2b79a'; g.beginPath(); g.moveTo(x - 62, y - 26); g.quadraticCurveTo(x - 20, y - 40, x, y - 66); g.quadraticCurveTo(x + 20, y - 40, x + 62, y - 26); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x - 62, y - 26); g.quadraticCurveTo(x - 20, y - 40, x, y - 66); g.quadraticCurveTo(x - 14, y - 38, x - 26, y - 26); g.fill(); api.ball(g, x, y - 68, 5, '#f7c35c'); }
        // 遠くのすべり台
        { const x = 1010, y = 268; g.strokeStyle = '#8fb8e0'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y - 58); g.moveTo(x + 26, y); g.lineTo(x + 26, y - 58); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x + 3, y - 12 - i * 12); g.lineTo(x + 26, y - 12 - i * 12); g.stroke(); } g.strokeStyle = '#ffa6a0'; g.lineWidth = 13; g.beginPath(); g.moveTo(x + 26, y - 56); g.bezierCurveTo(x + 58, y - 50, x + 66, y - 6, x + 110, y - 4); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.stroke(); }
        for (let x = X0 - 20; x < X1; x += R(76, 120)) puffTree(g, x, R(272, 286), R(34, 52), mix('#79c884', '#93d480', rnd()));
        // 生け垣
        const hy = x => 276 + Math.sin(x * .021) * 5 + Math.sin(x * .053 + 1) * 5; g.fillStyle = '#4f9f5c'; g.beginPath(); g.moveTo(X0, 380); for (let x = X0; x <= X1; x += 12) g.lineTo(x, hy(x)); g.lineTo(X1, 380); g.fill();
        for (let i = 0; i < 2100; i++) { const x = R(X0, X1), u = Math.pow(rnd(), .8), y = lerp(hy(x), 352, u), z = R(5, 10); g.fillStyle = alpha(mix(mix('#a5de74', '#69b966', u), '#3d8b56', rnd() * .75), .9); g.beginPath(); g.ellipse(x, y, z, z * .52, R(-1.2, 1.2), 0, TAU); g.fill(); }
        for (let i = 0; i < 90; i++) { const x = R(X0, X1), y = R(286, 340); g.fillStyle = rnd() < .5 ? 'rgba(255,255,255,.85)' : 'rgba(255,246,190,.8)'; g.beginPath(); g.arc(x, y, R(1.4, 3), 0, TAU); g.fill(); }
        // ふち石
        const G0 = 352; g.fillStyle = '#6f8f78'; g.fillRect(X0, G0 - 16, X1 - X0, 40);
        for (let x = X0 - 10; x < X1; ) { const w = R(86, 128), c = mix('#e6e0d8', '#cfd6e2', rnd()); api.block(g, x, G0 - 22, w - 5, 25, 8, c, { lip: 6 }); g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, x + 10, G0 - 18, w * .45, 5, 2.5); g.fill(); x += w; }
        /* 石だたみ: ばらばらの点から石の形（ボロノイ）を作り、遠近をつけて並べる */
        g.save(); g.beginPath(); g.rect(X0, G0 + 8, X1 - X0, Y1 - G0); g.clip();
        const soil = g.createLinearGradient(0, G0, 0, Y1); soil.addColorStop(0, '#84a487'); soil.addColorStop(1, '#6f8a76'); g.fillStyle = soil; g.fillRect(X0, G0, X1 - X0, Y1 - G0);
        const A = 112, pts = [], proj = (X, Z) => { const k = 1833 / Z; return [683 + X * k, -420 + 1100 * k, k]; }; let row = 0;
        for (let z = 1270; z < 2560; z += A * .88, row++) for (let x = -1560 + (row % 2) * A * .5; x < 1560; x += A) pts.push([x + R(-.34, .34) * A, z + R(-.28, .28) * A]);
        const PAL = ['#efe7db', '#e2e4ea', '#ece0d6', '#d9e0ea', '#f3ecdf', '#e4dce6', '#dfe6e4'], nubs = [];
        pts.sort((a, b) => b[1] - a[1]);
        for (const p of pts) {
          let poly = [[-1.5 * A, -1.5 * A], [1.5 * A, -1.5 * A], [1.5 * A, 1.5 * A], [-1.5 * A, 1.5 * A]];
          for (const q of pts) { const dx = q[0] - p[0], dy = q[1] - p[1], d2 = dx * dx + dy * dy; if (q === p || d2 > 6.2 * A * A) continue; const lim = d2 / 2, out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], u = a[0] * dx + a[1] * dy - lim, v = b[0] * dx + b[1] * dy - lim; if (u <= 0) out.push(a); if ((u < 0) !== (v < 0)) { const t = u / (u - v); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } poly = out; if (!poly.length) break; }
          if (poly.length < 3) continue; let cx = 0, cy = 0; for (const v of poly) { cx += v[0]; cy += v[1]; } cx /= poly.length; cy /= poly.length;
          const Q = poly.map(v => { const l = Math.hypot(v[0] - cx, v[1] - cy) || 1, m = 1 - 6.5 / l; return proj(p[0] + cx + (v[0] - cx) * m, p[1] + cy + (v[1] - cy) * m); }), c0 = proj(p[0] + cx, p[1] + cy), k = c0[2]; if (c0[0] < X0 - 90 || c0[0] > X1 + 90) continue;
          const path = oy => { g.beginPath(); for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], e = Q[(i + Q.length - 1) % Q.length], f = .3; if (!i) g.moveTo(lerp(a[0], e[0], f), lerp(a[1], e[1], f) + oy); else g.lineTo(lerp(a[0], e[0], f), lerp(a[1], e[1], f) + oy); g.quadraticCurveTo(a[0], a[1] + oy, lerp(a[0], b[0], f), lerp(a[1], b[1], f) + oy); } g.closePath(); };
          const col = PAL[Math.floor(rnd() * PAL.length)], z = A * k * .62; g.fillStyle = '#56715f'; path(5.5 * k); g.fill(); g.fillStyle = tone(col, -.3); path(3.4 * k); g.fill();
          const c = g.createLinearGradient(c0[0] - z * .8, c0[1] - z * .5, c0[0] + z * .8, c0[1] + z * .5); c.addColorStop(0, tone(col, .5)); c.addColorStop(.5, col); c.addColorStop(1, tone(col, -.13)); g.fillStyle = c; path(0); g.fill();
          g.save(); path(0); g.clip(); // ぬれたつや: 空の色のたまりと白い照り
          if (rnd() < .62) { g.fillStyle = `rgba(142,204,240,${R(.14, .34)})`; g.beginPath(); g.ellipse(c0[0] + R(-.3, .3) * z, c0[1] + R(-.1, .3) * z, z * R(.4, .85), z * R(.16, .34), R(-.2, .2), 0, TAU); g.fill(); }
          g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3 * k; path(1.6 * k); g.stroke(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(c0[0] - z * .3, c0[1] - z * .2, z * R(.12, .3), z * .055, -.12, 0, TAU); g.fill(); g.restore();
          const v = Q[Math.floor(rnd() * Q.length)]; if (rnd() < .4) nubs.push(v); for (const e of Q) if (e[1] > 440 && e[1] < 1070 && !PUD.some(o => depth(o, e[0], e[1]) < 1.14) && gaps.every(o => Math.hypot(o[0] - e[0], (o[1] - e[1]) * 1.4) > 34 * e[2])) gaps.push(e);
        }
        api.texture(g, 'stone', X0, G0, X1 - X0, Y1 - G0, .75);
        for (const [x, y, k] of nubs) { if (PUD.some(p => depth(p, x, y) < 1.12)) continue; const n = 4 + Math.floor(rnd() * 4); for (let i = 0; i < n; i++) { const a = R(-.9, .9), l = R(9, 19) * k; g.strokeStyle = mix('#4f9d4a', '#a4d864', rnd()); g.lineWidth = R(2, 3.4) * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + a * 5 * k, y + 4 * k); g.quadraticCurveTo(x + a * 6 * k, y - l * .5, x + a * 15 * k, y - l); g.stroke(); } if (rnd() < .16) api.flower(g, x + 6 * k, y - 9 * k, 7.5 * k, '#ffffff', { rot: R(0, 1) }); }
        // 光と影
        const li = g.createLinearGradient(X0, G0, X1, Y1); li.addColorStop(0, 'rgba(255,247,208,.42)'); li.addColorStop(.42, 'rgba(255,250,235,.05)'); li.addColorStop(1, 'rgba(96,96,176,.24)'); g.fillStyle = li; g.fillRect(X0, G0, X1 - X0, Y1 - G0);
        const cu = g.createLinearGradient(0, G0, 0, G0 + 40); cu.addColorStop(0, 'rgba(50,60,100,.32)'); cu.addColorStop(1, 'rgba(50,60,100,0)'); g.fillStyle = cu; g.fillRect(X0, G0, X1 - X0, 40);
        // 水たまりのふち（ぬれて色の濃い石）
        for (const p of PUD) { g.save(); g.translate(p.x, p.y); g.lineJoin = 'round'; for (const [w, a] of [[62, .05], [46, .06], [32, .08], [20, .1], [10, .16]]) { g.strokeStyle = `rgba(66,84,140,${a})`; g.lineWidth = w * S(p.y) * .8; g.beginPath(); trace(g, p, 1); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.beginPath(); trace(g, p, 1.015, 0, 3); g.stroke(); g.fillStyle = tone(p.C.deep, -.2); g.beginPath(); trace(g, p, 1.01); g.fill(); g.restore(); }
        g.restore();
        // すのこの台（待つ子の場所）
        { const x0 = 446, x1 = 920, y = 356; api.shadow(g, 683, 424, 270, 26, .4); for (const x of [474, 683, 892]) { g.fillStyle = '#8c5a3a'; rr(g, x - 13, 396, 26, 30, 5); g.fill(); }
          for (let i = 0; i < 4; i++) { const yy = y + i * 11, e = i * 4; const c = g.createLinearGradient(x0, yy, x1, yy + 11); c.addColorStop(0, '#f0c793'); c.addColorStop(.5, '#dfa970'); c.addColorStop(1, '#c98f5c'); g.fillStyle = '#9a653f'; rr(g, x0 - e, yy + 2, x1 - x0 + e * 2, 10, 3); g.fill(); g.fillStyle = c; rr(g, x0 - e, yy, x1 - x0 + e * 2, 9.4, 3); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x0 - e + 5, yy + 1, x1 - x0 + e * 2 - 10, 1.8); }
          const c = g.createLinearGradient(0, 400, 0, 416); c.addColorStop(0, '#e2ab72'); c.addColorStop(1, '#b67a4a'); g.fillStyle = c; rr(g, x0 - 14, 400, x1 - x0 + 28, 16, 5); g.fill(); g.save(); rr(g, x0 - 14, 356, x1 - x0 + 28, 60, 5); g.clip(); api.texture(g, 'wood', x0 - 14, 356, x1 - x0 + 28, 60, .8); g.restore();
          for (let i = 0; i < 9; i++) drops(g, R(x0, x1), R(362, 396), R(2.5, 5)); }
        // 奥のはし: たたんだ赤いかさ と 小さなひらいたかさ
        const um = (x, y, r, col, a) => { g.save(); g.translate(x, y); g.rotate(a); api.shadow(g, 0, r * .52, r * 1.05, r * .2, .35); g.strokeStyle = '#a9744c'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * .4); g.lineTo(r * .3, r * .5); g.stroke(); const c = g.createRadialGradient(-r * .35, -r * .6, r * .1, 0, 0, r * 1.15); c.addColorStop(0, tone(col, .55)); c.addColorStop(.5, col); c.addColorStop(1, tone(col, -.25)); g.fillStyle = c; g.beginPath(); g.moveTo(-r, r * .22); g.bezierCurveTo(-r * .9, -r * .8, r * .9, -r * .8, r, r * .22); for (let i = 0; i < 4; i++) { const a0 = r - i * r * .5; g.quadraticCurveTo(a0 - r * .25, r * .02, a0 - r * .5, r * .22); } g.fill(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 2; g.beginPath(); for (const q of [-.5, 0, .5]) { g.moveTo(0, -r * .54); g.quadraticCurveTo(q * r * 1.1, -r * .4, q * r, r * .18); } g.stroke(); for (let i = 0; i < 7; i++) drops(g, R(-.65, .55) * r, R(-.38, .05) * r, R(2.2, 4.2)); g.restore(); };
        um(408, 386, 46, '#ff8f7d', -.32); um(968, 384, 42, '#7fb6f5', .3);
      });

      // 水面: 映った空と雲（よこに流す。1024 でくり返す）を、水たまりの色ごとに焼く
      const floatArt = (c, k) => api.layer(64, 64, g => {
        g.translate(32, 32); const pt = (n, r, w, col, notch) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n); const q = g.createLinearGradient(0, -r, 0, 0); q.addColorStop(0, tone(col, .55)); q.addColorStop(.6, col); q.addColorStop(1, tone(col, -.2)); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * 1.25, -r * .3, -w, -r * 1.02, -w * .3, -r); g.quadraticCurveTo(0, -r * (notch ? .8 : 1.04), w * .3, -r); g.bezierCurveTo(w, -r * 1.02, w * 1.25, -r * .3, 0, 0); g.fill(); g.restore(); } };
        const dot = (r, col) => api.ball(g, 0, 0, r, col, { shine: .8 });
        if (c === 1) { if (k) { pt(5, 27, 13, '#ff8fb8', 1); dot(5, '#ffe27a'); } else { g.translate(0, 13); pt(1, 27, 15, '#ff85b2', 1); } }
        else if (c === 2) { if (k) { pt(6, 26, 11, '#ffc21c', 0); dot(7, '#ff9a3c'); } else { g.translate(0, 12); pt(1, 25, 13, '#ffbb14', 0); } }
        else if (c === 3) { if (k) for (const a of [-2.1, .1, 2.2]) api.leaf(g, 0, 0, 27, a, '#5fb441', .5); else api.leaf(g, -26, 0, 52, 0, '#4fae3e', .42); }
        else if (c === 4) { if (k) { pt(4, 26, 14, '#a27cf2', 0); dot(5, '#fff3c4'); } else { pt(4, 21, 12, '#c79cf6', 0); dot(4, '#fff3c4'); } }
        else if (k) { pt(5, 26, 12, '#fffaf0', 1); dot(6, '#ffd357'); } else api.leaf(g, -27, 0, 54, 0, '#63bb4c', .42);
      }, 1.25);
      for (const p of PUD) {
        const w = p.w = p.rx * 2.5, h = p.h = p.ry * 2.6, C = p.C; p.path = new Path2D(); trace(p.path, p); p.art = [floatArt(p.i, 0), floatArt(p.i, 1)];
        p.tex = api.layer(1024 + w + 60, 150, g => { // 雲は上下さかさに映る
          const W1 = 1024 + w + 60, c = g.createLinearGradient(0, 0, 0, 150), dp = p.i ? C.deep : '#46aaea', wa = p.i ? C.water : '#93d6fa'; c.addColorStop(0, tone(dp, -.06)); c.addColorStop(.5, mix(dp, wa, .62)); c.addColorStop(1, tone(wa, .28)); g.fillStyle = c; g.fillRect(0, 0, W1, 150);
          for (let i = 0; i < 6; i++) { const X = i * 171 + R(0, 60), Y = [56, 96, 44, 112, 70, 90][i], z = R(24, 36), P = [[-1.7, 0, .55], [-.9, .2, .85], [0, .42, 1.1], [1, .22, .85], [1.8, 0, .55], [.4, 0, .9], [-.5, 0, .9]]; for (const o of [-1024, 0, 1024]) { for (const [t, dy, col] of [[1, 3, alpha(mix(wa, '#ffffff', .5), .6)], [.93, 0, alpha(mix(wa, '#ffffff', p.i ? .74 : .9), .92)]]) { g.fillStyle = col; g.beginPath(); for (const [a, b, r] of P) { g.moveTo(X + o + a * z + r * z * t, Y + b * z * .6 + dy); g.ellipse(X + o + a * z, Y + b * z * .6 + dy, r * z * t, r * z * .56 * t, 0, 0, TAU); } g.fill(); } } }
        }, 1);
        p.tint = api.layer(w, h, g => { // ふちの深さ・奥の木の映りこみ・手前の照り
          g.translate(w / 2, h / 2); g.save(); g.beginPath(); trace(g, p); g.clip();
          g.fillStyle = alpha(mix('#3f8f5c', C.deep, .45), .42); g.beginPath(); g.moveTo(-w / 2, -h / 2); for (let x = -w / 2; x <= w / 2; x += 12) g.lineTo(x, -p.ry * .74 + Math.sin(x * .07 + p.a[0]) * p.ry * .1 + Math.sin(x * .031 + p.a[1]) * p.ry * .12); g.lineTo(w / 2, -h / 2); g.fill();
          const e = g.createLinearGradient(0, -p.ry * 1.1, 0, -p.ry * .2); e.addColorStop(0, alpha(tone(C.deep, -.5), .5)); e.addColorStop(1, alpha(tone(C.deep, -.5), 0)); g.fillStyle = e; g.fillRect(-w / 2, -h / 2, w, h);
          g.lineJoin = 'round'; for (let i = 0; i < 12; i++) { g.strokeStyle = alpha(tone(C.deep, -.5), .035); g.lineWidth = 4 + i * 2.6; g.beginPath(); trace(g, p, 1.01, 0, -1); g.stroke(); }
          g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3.4; g.beginPath(); for (let i = 4; i < 17; i++) { const q = i / 56 * TAU, r = blob(p, q) * .945; g.lineTo(Math.cos(q) * p.rx * r, Math.sin(q) * p.ry * r); } g.stroke(); g.lineWidth = 2.4; g.beginPath(); for (let i = 19; i < 24; i++) { const q = i / 56 * TAU, r = blob(p, q) * .945; g.lineTo(Math.cos(q) * p.rx * r, Math.sin(q) * p.ry * r); } g.stroke(); g.restore();
        });
      }
      // 日のすじ（やわらかいふち）
      const beams = api.layer(1366, 960, g => { g.translate(0, 60); for (const [a, w, k] of [[.5, .055, 1], [.68, .035, .7], [.86, .06, .9], [1.08, .04, .7], [1.26, .05, .8]]) for (let i = -8; i <= 8; i++) { const q = a + i / 8 * w, c = g.createRadialGradient(240, -70, 40, 240, -70, 1150); c.addColorStop(0, `rgba(255,236,170,${.075 * k * (1 + Math.cos(i / 8 * Math.PI)) / 2})`); c.addColorStop(1, 'rgba(255,236,170,0)'); g.strokeStyle = c; g.lineWidth = 0; g.fillStyle = c; g.beginPath(); g.moveTo(240, -70); g.lineTo(240 + Math.cos(q - w * .16) * 1300, -70 + Math.sin(q - w * .16) * 1300); g.lineTo(240 + Math.cos(q + w * .16) * 1300, -70 + Math.sin(q + w * .16) * 1300); g.fill(); } }, .6);

      // 花の絵（種類5 × 色5）。根もとは (55,102)
      const FW = 110, FH = 112;
      const flowerArt = (type, col) => api.layer(FW, FH, g => { api.shadow(g, 60, 101, 36, 9, .3);
        g.strokeStyle = '#5fae4c'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(55, 100); g.quadraticCurveTo(51, 84, 55, 56); g.stroke(); api.leaf(g, 54, 97, 37, -.42, '#6cc255', .42); api.leaf(g, 54, 98, 37, Math.PI + .42, '#58ad4c', .42); api.leaf(g, 54, 99, 24, -1.1, '#7ccd5e', .4);
        const x = 55, y = 44;
        const pet = (n, rx, ry, d, a0 = 0) => { for (const q of [0, 1]) for (let i = 0; i < n; i++) { if (n > 6 && (i % 2) !== q) continue; if (n <= 6 && !q) continue; g.save(); g.translate(x, y); g.rotate(a0 + i * TAU / n); const c = g.createLinearGradient(0, -d - ry, 0, 0); c.addColorStop(0, tone(col, .42)); c.addColorStop(.6, col); c.addColorStop(1, tone(col, -.24)); g.fillStyle = tone(col, -.2); g.beginPath(); g.ellipse(0, -d + 2, rx, ry, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(0, -d, rx * .95, ry, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.32)'; g.beginPath(); g.ellipse(-rx * .3, -d - ry * .25, rx * .22, ry * .42, 0, 0, TAU); g.fill(); g.restore(); } };
        const core = (q, c = '#ffd34d') => { api.ball(g, x, y, q, c, { shine: .7 }); g.fillStyle = 'rgba(200,110,20,.35)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(x + Math.cos(i * 2.4) * q * .55, y + Math.sin(i * 2.4) * q * .55, q * .1, 0, TAU); g.fill(); } };
        if (type === 0) { pet(5, 15.5, 19, 21, .1); core(11.5); }
        else if (type === 1) { const c = g.createLinearGradient(x - 26, y - 34, x + 24, y + 26); c.addColorStop(0, tone(col, .5)); c.addColorStop(.5, col); c.addColorStop(1, tone(col, -.24)); g.fillStyle = tone(col, -.18); g.beginPath(); g.ellipse(x, y - 4, 15, 34, 0, 0, TAU); g.fill(); g.fillStyle = c; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, y + 28); g.bezierCurveTo(x + d * 42, y + 24, x + d * 36, y - 14, x + d * 27, y - 36); g.quadraticCurveTo(x + d * 8, y - 24, x, y + 28); g.fill(); } g.beginPath(); g.moveTo(x - 15, y + 16); g.quadraticCurveTo(x - 14, y - 16, x, y - 28); g.quadraticCurveTo(x + 14, y - 16, x + 15, y + 16); g.quadraticCurveTo(x, y + 36, x - 15, y + 16); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(x - 5, y - 4, 3.6, 12, .1, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x - 24, y - 8, 3, 12, .1, 0, TAU); g.fill(); }
        else if (type === 2) { pet(14, 6.6, 17, 23); core(13, '#ffc93a'); }
        else if (type === 3) { for (let i = 0; i < 4; i++) { g.save(); g.translate(x, y); g.rotate(i * TAU / 4 + .5); const c = g.createRadialGradient(-5, -27, 3, 0, -20, 28); c.addColorStop(0, tone(col, .5)); c.addColorStop(.55, col); c.addColorStop(1, tone(col, -.2)); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-28, -14, -22, -42, -8, -39); g.quadraticCurveTo(-2, -38, 0, -32); g.quadraticCurveTo(2, -38, 8, -39); g.bezierCurveTo(22, -42, 28, -14, 0, 0); g.fill(); g.restore(); } core(9.5); }
        else { pet(8, 11, 18, 21); core(12, '#ffe07a'); }
      }, 1.25);
      const FL = []; for (let t = 0; t < 5; t++) { FL.push([]); for (let c = 0; c < 5; c++) FL[t].push(flowerArt(t, INKS[c].fl)); }

      const DROP = INKS.map(q => api.layer(24, 34, g => { g.translate(12, 20); const c = g.createLinearGradient(-8, -14, 8, 10); c.addColorStop(0, '#ffffff'); c.addColorStop(.35, mix(q.water, '#ffffff', .35)); c.addColorStop(1, mix(q.water, q.deep, .35)); g.fillStyle = c; g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(10.5, -1, 9, 4); g.arc(0, 4, 9, 0, Math.PI); g.quadraticCurveTo(-10.5, -1, 0, -18); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-3, 3, 2.4, 3.4, .3, 0, TAU); g.fill(); }, 1.5));
      const PETAL = INKS.map(q => api.layer(24, 18, g => { g.translate(12, 9); const c = g.createLinearGradient(-11, -6, 11, 6); c.addColorStop(0, tone(q.fl, .5)); c.addColorStop(.6, q.fl); c.addColorStop(1, tone(q.fl, -.16)); g.fillStyle = c; g.beginPath(); g.moveTo(-11, 0); g.bezierCurveTo(-5, -10, 9, -9, 11, -2.5); g.quadraticCurveTo(8, 0, 11, 2.5); g.bezierCurveTo(9, 9, -5, 10, -11, 0); g.fill(); }, 1.5));
      const CORE = INKS.map(q => api.layer(26, 26, g => api.ball(g, 13, 13, 12, q.fl, { shine: .7 }), 1.5));
      PETAL.push(api.layer(24, 18, g => { api.glow(g, 12, 9, 9, '#fff0a8', .9, false); g.fillStyle = '#fffdf0'; api.starPath(g, 12, 9, 8.6, 0, 4, .3); g.fill(); }, 1.5));   // 5 = きらっと光る粒
      PETAL.push(api.layer(24, 18, g => { g.translate(12, 9); const c = g.createLinearGradient(-11, 0, 11, 0); c.addColorStop(0, '#ff9fc6'); c.addColorStop(1, '#fff0f6'); g.fillStyle = c; g.beginPath(); g.moveTo(-10, 0); g.bezierCurveTo(-6, -9, 7, -9, 10, -3); g.lineTo(7.4, 0); g.lineTo(10, 3); g.bezierCurveTo(7, 9, -6, 9, -10, 0); g.fill(); }, 1.5));   // 6 = 桃色の花ふぶき
      // 長ぐつ（正面）と、ぬれた色
      const BT = {}, bootOf = k => BT[k] || (BT[k] = api.layer(36, 36, g => bootFront(api, g, 18, 32, 1, BOOT[k], '#fff', 0), 2));
      for (const k of Object.keys(BOOT)) bootOf(k); const WET = INKS.map(q => api.layer(30, 12, g => { g.fillStyle = q.ink; g.beginPath(); g.ellipse(15, 6, 13.6, 5.2, 0, 0, TAU); g.fill(); }, 2));
      // 夕立の雲・夜の星と月・はすの花びら
      const nimbus = api.layer(560, 260, g => { const P = [[.13, .56, .24], [.28, .5, .32], [.46, .56, .36], [.65, .5, .33], [.82, .58, .27], [.37, .36, .3], [.56, .32, .32]]; g.fillStyle = '#7f8fca'; g.beginPath(); for (const [x, y, r] of P) { g.moveTo(x * 560 + r * 260, y * 260 + 9); g.arc(x * 560, y * 260 + 9, r * 260, 0, TAU); } g.fill(); g.save(); g.beginPath(); for (const [x, y, r] of P) { g.moveTo(x * 560 + r * 256, y * 260); g.arc(x * 560, y * 260, r * 256, 0, TAU); } g.clip(); const c = g.createLinearGradient(0, 0, 0, 250); c.addColorStop(0, '#d6def4'); c.addColorStop(.6, '#b3c0e6'); c.addColorStop(1, '#93a2d6'); g.fillStyle = c; g.fillRect(0, 0, 560, 260); for (const [x, y, r] of P) api.glow(g, x * 560 - r * 70, y * 260 - r * 120, r * 200, '#ffffff', .5, false); g.restore(); }, 1);
      const night = api.layer(BLEED.w, 330, g => { for (let i = 0; i < 150; i++) { const x = R(0, BLEED.w), y = R(4, 320), r = R(1, 3); g.fillStyle = `rgba(255,${Math.floor(R(236, 255))},${Math.floor(R(190, 255))},${R(.5, 1)})`; if (i % 7 === 0) { api.starPath(g, x, y, r * 2.7, R(0, 1), 4, .32); g.fill(); } else { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }
        const mx = 1270, my = 128; api.glow(g, mx, my, 150, '#fff3c4', .8, false); api.ball(g, mx, my, 52, '#ffe9a6', { shine: 0 }); g.strokeStyle = '#c99a5a'; g.lineCap = 'round'; g.lineWidth = 4; for (const d of [-1, 1]) { g.beginPath(); g.arc(mx + d * 17, my + 1, 7, .15 * Math.PI, .85 * Math.PI); g.stroke(); } g.beginPath(); g.arc(mx, my + 13, 9, .15 * Math.PI, .85 * Math.PI); g.stroke(); g.fillStyle = 'rgba(255,140,110,.4)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(mx + d * 30, my + 15, 7, 4.6, 0, 0, TAU); g.fill(); } }, 1);
      const LOT = ['#ffb52e', '#ff7fb8', '#a884f5'].map(col => api.layer(150, 262, g => { const w = 66, path = k => { g.beginPath(); g.moveTo(75, 258); g.bezierCurveTo(75 - w * 1.18 * k, 190, 75 - w * .98 * k, 70, 75, 6); g.bezierCurveTo(75 + w * .98 * k, 70, 75 + w * 1.18 * k, 190, 75, 258); }; g.fillStyle = tone(col, -.2); path(1.06); g.fill(); const c = g.createLinearGradient(0, 0, 0, 262); c.addColorStop(0, col); c.addColorStop(.22, tone(col, .22)); c.addColorStop(.6, tone(col, .72)); c.addColorStop(1, tone(col, .9)); g.fillStyle = c; path(1); g.fill();
        g.strokeStyle = alpha(tone(col, -.12), .34); g.lineWidth = 2; g.beginPath(); for (const d of [-2, -1, 0, 1, 2]) { g.moveTo(75 + d * 3, 246); g.quadraticCurveTo(75 + d * 26, 140, 75 + d * 6, 26); } g.stroke(); g.fillStyle = 'rgba(255,255,255,.34)'; g.beginPath(); g.ellipse(50, 118, 9, 58, .1, 0, TAU); g.fill(); }, 1));
      // 水たまりにうかぶおもちゃ: 0=あひる 1=はすの花
      const TOY = [api.layer(84, 84, g => { g.translate(42, 48); g.fillStyle = '#e09a1c'; g.beginPath(); g.moveTo(-26, -4); g.quadraticCurveTo(-42, -16, -36, -24); g.quadraticCurveTo(-26, -14, -14, -14); g.fill(); { const c = g.createRadialGradient(-10, -12, 4, 0, 4, 34); c.addColorStop(0, '#fff3a0'); c.addColorStop(.5, '#ffd63e'); c.addColorStop(1, '#eea21e'); g.fillStyle = c; g.beginPath(); g.ellipse(0, 6, 31, 21, 0, 0, TAU); g.fill(); } api.ball(g, 14, -20, 18, '#ffd63e', { shine: .7 }); g.fillStyle = '#ff8b3c'; g.beginPath(); g.moveTo(28, -24); g.quadraticCurveTo(44, -20, 40, -15); g.quadraticCurveTo(32, -12, 26, -14); g.fill(); g.fillStyle = '#3f2b2a'; g.beginPath(); g.arc(19, -24, 3.2, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(18, -25.2, 1.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(244,120,90,.5)'; g.beginPath(); g.arc(12, -14, 4, 0, TAU); g.fill(); g.fillStyle = '#f0b024'; g.beginPath(); g.ellipse(-7, 3, 15, 10, -.25, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(-10, 0, 9, 4, -.25, 0, TAU); g.fill(); }, 1.5),
        api.layer(100, 84, g => { g.translate(50, 58); g.fillStyle = '#3f9e58'; g.beginPath(); g.ellipse(0, 8, 46, 17, 0, 0, TAU); g.fill(); g.fillStyle = '#6cc56c'; g.beginPath(); g.ellipse(0, 5, 45, 16, 0, 0, TAU); g.fill(); for (const [as, l, w, c] of [[[-1.45, -.95, -.45, 0, .45, .95, 1.45], 42, 10, '#ff94c2'], [[-1.1, -.6, .6, 1.1, -.2, .25], 30, 9, '#ffc2dc']]) for (const a of as) { g.save(); g.translate(0, 4); g.rotate(a); const q = g.createLinearGradient(0, -l, 0, 0); q.addColorStop(0, c); q.addColorStop(1, '#fff6fa'); g.fillStyle = tone(c, -.2); g.beginPath(); g.ellipse(0, -l * .5, w + 1.4, l * .5 + 1.4, 0, 0, TAU); g.fill(); g.fillStyle = q; g.beginPath(); g.ellipse(0, -l * .5, w, l * .5, 0, 0, TAU); g.fill(); g.restore(); } api.ball(g, 0, -3, 7, '#ffd54a'); }, 1.5)];

      const bushes = [
        { c: bush(400, 300, [[.3, .34, .145, '#6fa4f2', '#a08af2'], [.62, .26, .15, '#a88cf0', '#e59be6'], [.5, .56, .135, '#7cc4f6', '#8e9df6']], 9), x: 156, y: 412, w: 400, h: 300 },
        { c: bush(400, 300, [[.36, .28, .15, '#f58fbd', '#c994f0'], [.66, .36, .145, '#8f9cf4', '#79c0f6'], [.46, .58, .125, '#f7a7c8', '#e9b2ee']], 9), x: 1236, y: 412, w: 400, h: 300 },
        { c: bush(430, 330, [[.36, .32, .15, '#8d9cf5', '#6fbdf4'], [.64, .42, .14, '#b48df0', '#8c94f2']], 9), x: 8, y: 1118, w: 430, h: 330, fg: 1 },
        { c: bush(430, 330, [[.38, .4, .14, '#f294c0', '#d79cf0'], [.62, .3, .15, '#9d90f2', '#7db4f6']], 9), x: 1372, y: 1120, w: 430, h: 330, fg: 1 },
      ];
      bushes.forEach((b, i) => { b.sw = api.spring(0, 70, 3.2); b.ph = i * 1.9; });
      // 上からたれる枝
      const branch = api.layer(640, 300, g => { g.translate(0, 40); g.strokeStyle = '#8a6248'; g.lineCap = 'round'; g.lineWidth = 17; g.beginPath(); g.moveTo(424, 12); g.quadraticCurveTo(520, -8, 650, 6); g.stroke(); g.strokeStyle = '#8a6248'; g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.moveTo(430, 10); g.quadraticCurveTo(280, 40, 150, 96); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(250, 54); g.quadraticCurveTo(180, 50, 96, 72); g.moveTo(170, 88); g.quadraticCurveTo(140, 110, 124, 150); g.stroke(); const L = [[400, 10, 2.6], [360, 26, 1.7], [330, 30, 2.7], [290, 38, 1.4], [262, 50, 2.5], [230, 60, 1.3], [205, 70, 2.8], [176, 86, 1.0], [150, 96, 2.4], [120, 70, 2.9], [100, 72, 2.2], [140, 118, 1.9], [126, 146, 1.45], [310, 34, 1.1], [380, 18, 1.3], [215, 52, -2.7], [280, 34, -2.5], [340, 20, -2.6], [440, 8, 2.2], [470, 2, 1.2], [510, 0, 2.4], [545, 0, 1.0], [585, 2, 2.2], [612, 4, 1.3]]; for (const [x, y, a] of L) bigLeaf(g, x, y, R(68, 92), a, mix('#5fb75c', '#9adb68', rnd())); });

      /* ================= 足跡の紙 ================= */
      const PAD = { x: 0, y: 400, w: W, h: H - 400 }, stamp = api.layer(PAD.w, PAD.h), sg = stamp.getContext('2d');
      const placePrint = (g, q, k, rich, al) => { g.save(); g.translate(q.x, q.y); g.globalAlpha *= al; g.scale(q.s * k, q.s * k * .74); if (q.kind) { g.rotate(q.a); print(api, g, q.kind, q.side, INKS[q.ca].ink, INKS[q.cb].ink, rich); } else { const c = INKS[q.ca].ink, k0 = q.r; for (const z of rich ? [1, 0] : [0]) { g.fillStyle = z ? tone(c, -.2) : c; const e = z * 1.3; g.beginPath(); for (let i = 0; i < 6; i++) { const w = q.a + i * 1.05, d = i ? k0 * (.72 + .5 * Math.sin(q.a * 7 + i * 2.7)) : 0, r = (i ? k0 * (.36 + .16 * Math.sin(q.a * 3 + i * 4)) : k0 * .86) + e; g.moveTo(Math.cos(w) * d * 1.3 + r, Math.sin(w) * d); g.arc(Math.cos(w) * d * 1.3, Math.sin(w) * d, r, 0, TAU); } g.fill(); } g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-k0 * .3, -k0 * .35, k0 * .26, k0 * .17, -.5, 0, TAU); g.fill(); } g.restore(); };
      const bake = q => { sg.save(); sg.translate(-PAD.x, -PAD.y); placePrint(sg, q, 1, true, q.al); sg.restore(); q.baked = true; };

      /* ================= 花だん（ごほうびのたびに育つ） ================= */
      const GA = { x: BLEED.x, y: 150, w: BLEED.w, h: BLEED.y + BLEED.h - 150 }, FR = { x: BLEED.x, y: 900, w: BLEED.w, h: BLEED.y + BLEED.h - 900 };
      const gard = api.layer(GA.w, GA.h, null, 1), gg = gard.getContext('2d'), front = api.layer(FR.w, FR.h, null, 1), fg = front.getContext('2d'); gg.translate(-GA.x, -GA.y); fg.translate(-FR.x, -FR.y);
      const MAXN = 10, PER = 13, TUFT = 24, seeded = n => { const q = api.mulberry(n); return (a, b) => a + (b - a) * q(); };
      { const q = seeded(77); for (let i = gaps.length - 1; i > 0; i--) { const j = Math.floor(q(0, i + 1)), v = gaps[i]; gaps[i] = gaps[j]; gaps[j] = v; } }
      // k 番目に植える花の場所。where 0=奥の花だん 1=手前の花だん 2=水たまりのふち
      function spotOf(k) {
        const n = Math.floor(k / PER), i = k % PER; if (i < 5) { const j = (n * 5 + i) * 19 % 50, u = (j + .5) / 50 * 846; return { x: u < 424 ? 6 + u : 516 + u, y: j % 2 ? 412 : 434, s: .5 + (j * 7 % 5) * .035, where: 0 }; }
        if (i < 9) { const j = (n * 4 + i - 5) * 17 % 40; return { x: 208 + j * 24.4, y: j % 2 ? 1008 : 1030, s: .62 + (j * 3 % 4) * .05, where: 1 }; }
        const j = n * 4 + i - 9, p = PUD[j % 5], a = (Math.floor(j / 5) * 3 % 8) / 8 * TAU + .4 + (j % 5) * .55, r = blob(p, a) * 1.17, x = clamp(p.x + Math.cos(a) * (p.rx * r + 12), 44, W - 44), y = p.y + Math.sin(a) * (p.ry * r + 9); return { x, y, s: (Math.sin(a) > .2 ? .33 : .4) * S(y), where: 2 };
      }
      const offstage = n => { const q = seeded(900 + n), L = []; for (let i = 0; i < 8; i++) { const w = i < 5, l = i % 2; L.push({ x: i < 6 ? l ? q(W + 12, W + 226) : q(-226, -12) : q(210, 1160), y: w ? q(404, 440) : q(1052, 1078), s: w ? .55 : .7, where: w ? 0 : 1, v: Math.floor(q(0, 125)) }); } return L; };
      const stampFlower = (g, x, y, type, ca, cb, sc) => { g.save(); g.translate(x, y); g.scale(sc, sc); g.drawImage(FL[type][ca], -55, -102, FW, FH); if (cb !== ca) g.drawImage(CORE[cb], -13, -71, 26, 26); g.restore(); };
      const plantAt = (o, v) => stampFlower(o.where ? fg : gg, o.x, o.y, Math.floor(v / 25), Math.floor(v / 5) % 5, v % 5, o.s);
      function tuft(g, i) { const [x, y, k] = gaps[i], q = seeded(300 + i); g.save(); g.lineCap = 'round'; for (let j = 0; j < 5; j++) { const a = q(-1, 1), l = q(13, 25) * k; g.strokeStyle = mix('#4f9d4a', '#a4d864', q(0, 1)); g.lineWidth = q(2.2, 3.6) * k; g.beginPath(); g.moveTo(x + a * 6 * k, y + 5 * k); g.quadraticCurveTo(x + a * 8 * k, y - l * .4, x + a * 17 * k, y - l); g.stroke(); }
        const m = i % 3 ? 1 : 2; for (let j = 0; j < m; j++) { const X = x + (j ? -13 : 5) * k, Y = y - (j ? 4 : 10) * k, r = 7 * k, c = INKS[(i * 3 + j) % 5]; g.fillStyle = i % 4 ? tone(c.fl, .45) : '#ffffff'; g.beginPath(); for (let p = 0; p < 5; p++) { const a = p * TAU / 5 + i; g.moveTo(X + Math.cos(a) * r * .9 + r * .7, Y + Math.sin(a) * r * .75); g.ellipse(X + Math.cos(a) * r * .9, Y + Math.sin(a) * r * .75, r * .7, r * .6, 0, 0, TAU); } g.fill(); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(X, Y, r * .55, 0, TAU); g.fill(); } g.restore(); }
      /* かざり。1回のごほうびに1つずつふえる */
      const AR = { x: 683, y: 426, rx: 250, ry: 246 }, LAMP = [[352, 268], [1014, 268]], archAt = (a, e = 0) => [AR.x - Math.cos(a) * (AR.rx + e), AR.y - Math.sin(a) * (AR.ry + e)];
      function arch(g) { // 台をかこむ花のアーチ
        const q = seeded(41); g.lineCap = 'round'; for (const [w, c] of [[9, '#c9a782'], [6, '#fff6e6']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const e of [-11, 11]) { g.moveTo(AR.x - AR.rx - e, AR.y); g.ellipse(AR.x, AR.y, AR.rx + e, AR.ry + e, 0, Math.PI, TAU); } for (let i = 1; i < 18; i++) { const a = i / 18 * Math.PI, p = archAt(a, -11), r = archAt(a + .05, 11); g.moveTo(p[0], p[1]); g.lineTo(r[0], r[1]); } g.stroke(); }
        for (let i = 0; i < 46; i++) { const a = (i + q(0, 1)) / 46 * Math.PI, p = archAt(a, q(-14, 14)); api.leaf(g, p[0], p[1], q(24, 36), q(0, TAU), mix('#4fae52', '#a3dc6c', q(0, 1)), .42); }
      }
      const archSpot = j => archAt(((j * .618 + .5) % 1) * (Math.PI - .16) + .08, (j % 3 - 1) * 12);
      function archFlowers(n, fn) { for (let j = n > 1 ? 9 + n * 3 : 0; j < 12 + n * 3; j++) fn(j); }   // n 回目に咲く花の番号
      function archFlower(g, j) { { const p = archSpot(j), c = INKS[(j * 2) % 5].fl; api.flower(g, p[0], p[1], 17 + (j * 5 % 4) * 2, c, { rot: j, n: 5 + j % 2, core: j % 2 ? '#ffd357' : '#fff3c4' }); } }
      function lamp(g, x, y, d) { g.lineCap = 'round'; for (const [w, c] of [[10, '#7a5a48'], [5, '#a98468']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x - d * 26, 436); g.lineTo(x - d * 26, y - 42); g.quadraticCurveTo(x - d * 24, y - 62, x - d * 4, y - 58); g.quadraticCurveTo(x, y - 56, x, y - 40); g.stroke(); } g.fillStyle = '#7a5a48'; rr(g, x - 15, y - 36, 30, 9, 4); g.fill(); rr(g, x - 13, y + 24, 26, 8, 4); g.fill(); const c = g.createRadialGradient(x - 5, y - 8, 3, x, y, 34); c.addColorStop(0, '#fffbe0'); c.addColorStop(.6, '#ffdc7a'); c.addColorStop(1, '#ffb04a'); g.fillStyle = c; g.beginPath(); g.ellipse(x, y - 2, 23, 28, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(200,120,40,.45)'; g.lineWidth = 2; g.beginPath(); for (const e of [6, 15]) g.ellipse(x, y - 2, e, 28, 0, 0, TAU); g.stroke(); for (const [a, l] of [[-2.6, 34], [-.5, 34], [-1.2, 26]]) api.leaf(g, x - d * 26, 436, l, a, '#6cc255', .42); }
      function bunting(g) { for (const d of [-1, 1]) { const [x0, y0] = d < 0 ? [LAMP[0][0] + 26, 214] : [LAMP[1][0] - 26, 214], [x1, y1] = archAt(d < 0 ? .62 : Math.PI - .62), cx = (x0 + x1) / 2, cy = Math.max(y0, y1) + 34, P = t => [(1 - t) * (1 - t) * x0 + 2 * t * (1 - t) * cx + t * t * x1, (1 - t) * (1 - t) * y0 + 2 * t * (1 - t) * cy + t * t * y1]; g.strokeStyle = '#fff6e6'; g.lineWidth = 4; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); for (let i = 0; i < 5; i++) { const a = P(i / 5 + .03), b = P((i + 1) / 5 - .03), c = INKS[(i * 2 + (d > 0 ? 1 : 0)) % 5].fl; g.fillStyle = c; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 30); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo((a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3); g.lineTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 30); g.fill(); } } }
      function mushroom(g, x, y, s, col) { g.save(); g.translate(x, y); g.scale(s, s); api.shadow(g, 4, 0, 62, 13, .4); { const c = g.createLinearGradient(-30, 0, 32, 0); c.addColorStop(0, '#fffaf0'); c.addColorStop(1, '#e6cfb6'); g.fillStyle = c; } g.beginPath(); g.moveTo(-26, -56); g.quadraticCurveTo(-36, -8, -32, 0); g.quadraticCurveTo(0, 9, 32, 0); g.quadraticCurveTo(36, -8, 26, -56); g.fill(); g.fillStyle = '#a8683e'; g.beginPath(); g.moveTo(-12, 3); g.lineTo(-12, -20); g.arc(0, -20, 12, Math.PI, 0); g.lineTo(12, 3); g.fill(); g.fillStyle = '#ffd357'; g.beginPath(); g.arc(7, -13, 2.4, 0, TAU); g.fill(); const c = g.createRadialGradient(-22, -98, 8, 0, -66, 74); c.addColorStop(0, tone(col, .45)); c.addColorStop(.5, col); c.addColorStop(1, tone(col, -.28)); g.fillStyle = c; g.beginPath(); g.moveTo(-60, -52); g.bezierCurveTo(-62, -128, 62, -128, 60, -52); g.quadraticCurveTo(0, -36, -60, -52); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); for (const [a, b, r] of [[-30, -76, 10], [2, -92, 12], [33, -72, 9], [-6, -62, 7], [-46, -58, 5]]) { g.moveTo(a + r, b); g.ellipse(a, b, r, r * .8, 0, 0, TAU); } g.fill(); g.restore(); }
      function birdHouse(g, x, y) { api.shadow(g, x + 3, y, 26, 8, .4); g.fillStyle = '#9b6d4c'; rr(g, x - 5, y - 92, 10, 94, 4); g.fill(); api.block(g, x - 34, y - 156, 68, 66, 10, '#8fd0ee'); g.fillStyle = '#ff8a7a'; g.beginPath(); g.moveTo(x - 50, y - 146); g.lineTo(x, y - 200); g.lineTo(x + 50, y - 146); g.quadraticCurveTo(x, y - 160, x - 50, y - 146); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x - 50, y - 146); g.lineTo(x, y - 200); g.lineTo(x - 8, y - 164); g.fill(); g.fillStyle = '#4a3a4a'; g.beginPath(); g.arc(x, y - 124, 18, 0, TAU); g.fill(); api.ball(g, x, y - 118, 14, '#ffd34f', { shine: 0 }); g.fillStyle = '#3f2b2a'; g.beginPath(); g.arc(x - 5, y - 122, 2, 0, TAU); g.arc(x + 5, y - 122, 2, 0, TAU); g.fill(); g.fillStyle = '#ff8b3c'; g.beginPath(); g.moveTo(x - 4, y - 117); g.lineTo(x + 4, y - 117); g.lineTo(x, y - 111); g.fill(); }
      function topiary(g, x, y) { const q = seeded(55), puff = (X, Y, a, b) => { const c = g.createRadialGradient(X - a * .4, Y - b * .5, a * .1, X, Y, Math.max(a, b)); c.addColorStop(0, '#f2fbb0'); c.addColorStop(.55, '#c2e86e'); c.addColorStop(1, '#8cc84e'); g.fillStyle = c; g.beginPath(); g.ellipse(X, Y, a, b, 0, 0, TAU); g.fill(); for (let i = 0; i < 9; i++) { const r = q(0, TAU), d = q(.2, .85); api.leaf(g, X + Math.cos(r) * a * d, Y + Math.sin(r) * b * d, 11, q(0, TAU), mix('#9ad658', '#e6f7a0', q(0, 1)), .5); } }; api.shadow(g, x + 3, y, 44, 11, .4); g.fillStyle = '#e98a5e'; g.beginPath(); g.moveTo(x - 30, y - 34); g.lineTo(x + 30, y - 34); g.lineTo(x + 22, y); g.lineTo(x - 22, y); g.fill(); g.fillStyle = '#f7ab80'; rr(g, x - 34, y - 42, 68, 13, 5); g.fill(); puff(x, y - 62, 34, 28); puff(x - 13, y - 140, 10, 28); puff(x + 13, y - 140, 10, 28); puff(x, y - 104, 27, 24); g.fillStyle = '#3f4a30'; g.beginPath(); g.arc(x - 9, y - 106, 3, 0, TAU); g.arc(x + 9, y - 106, 3, 0, TAU); g.fill(); g.fillStyle = '#ff9bb8'; g.beginPath(); g.ellipse(x, y - 98, 4, 3, 0, 0, TAU); g.fill(); api.flower(g, x + 20, y - 122, 11, '#ff84b4'); }
      const toys = [], addToy = (k, i, a) => { const p = PUD[i]; toys.push({ tag: 't', k, p, x: p.x + Math.cos(a) * p.rx * .5, y: p.y + Math.sin(a) * p.ry * .5, vx: 0, vy: 0, ph: a * 3 + i, dir: a > 2 ? -1 : 1, t: 0 }); };
      // [中心x, 根もとy, 描く関数 または おもちゃを足す関数]
      const ORN = [{ x: 683, y: 426, paint: arch }, { toys: () => { addToy(0, 0, .4); addToy(0, 3, 3.6); addToy(0, 4, .9); } }, { x: 683, y: 436, paint: g => { lamp(g, LAMP[0][0], LAMP[0][1], 1); lamp(g, LAMP[1][0], LAMP[1][1], -1); } }, { x: 683, y: 250, paint: bunting }, { toys: () => { addToy(1, 1, .3); addToy(1, 2, 2.9); addToy(1, 3, .2); addToy(1, 4, 3.3); } }, { x: 104, y: 440, paint: g => mushroom(g, 104, 440, 1, '#ff6f6a') }, { x: 1134, y: 440, paint: g => birdHouse(g, 1134, 440) }, { x: 236, y: 442, paint: g => topiary(g, 236, 442) }, { x: 1290, y: 440, paint: g => mushroom(g, 1290, 440, .9, '#ffb03c') }];

      /* ================= 登場人物 ================= */
      // 思い出: n=ごほうびの回数 g=植えた花（2字で1本: 形×色×しん） a=[先頭, 待つ子3]。こわれていたら最初から
      const memo = api.memo, past = Number.isInteger(memo.n) && memo.n > 0 ? Math.min(memo.n, 99999) : 0, codes = [];
      { const t = typeof memo.g === 'string' ? memo.g : ''; for (let i = 0; i < Math.min(past, MAXN) * PER; i++) { const v = parseInt(t.slice(i * 2, i * 2 + 2), 36); codes.push(v >= 0 && v < 125 ? v : i * 37 % 125); } }
      const known = k => typeof k === 'string' && Object.prototype.hasOwnProperty.call(BOOT, k), cast0 = Array.isArray(memo.a) && memo.a.length === 4 && memo.a.every(known) && new Set(memo.a).size === 4 ? memo.a : ['bunny', 'elephant', 'cat', 'duck'];
      // 花火の形: まる・花・ハート・ほし
      const SHAPE = [a => 1, a => .55 + .45 * Math.abs(Math.cos(a * 2.5)), a => { const x = 16 * Math.pow(Math.sin(a), 3), y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); return [x / 16, -y / 16]; }, a => .52 + .48 * Math.pow(Math.abs(((a / TAU * 5) % 1) * 2 - 1), 1.4)];
      const LOTUS = [{ tag: 'l', y: PUD[0].y - 34, front: false }, { tag: 'l', y: PUD[0].y + 40, front: true }];
      // 空のようすごとの色。ground=地面にかける色 edge=画面のはしの色
      const MOOD = [null, { sky: ['#5d78c2', '#86a0da', '#b9c9ee', '#e2e8f6'], ground: '#b4c4ea', edge: '#c3cdee' }, { sky: ['#7a62c0', '#f0809c', '#ffa862', '#ffe08c'], ground: '#ffcfae', edge: '#ffd3bd' }, { sky: ['#16225c', '#273a92', '#4a55b4', '#8e82d0'], ground: '#7c88d6', edge: '#7f88d2' }, { sky: ['#f79fcb', '#ffc3db', '#ffe2ea', '#fff4e4'], ground: '#ffdfee', edge: '#ffe9f2' }];
      let T = 0; const SLOT = [548, 683, 818], DECK = 384;
      const queue = Object.keys(BOOT).filter(k => !cast0.includes(k));
      let serial = 0;
      const animal = (kind, x, y, mode) => ({ tag: 'a', kind, x, y, mode, n: serial, seed: (serial++ * 1.37) % 7, z: 0, ph: 0, walk: 0, sp: 0, dx: .8, dy: .4, sq: api.spring(0, 260, 11), lean: api.spring(0, 120, 12), lx: 0, ly: 0, joy: 0, wet: 0, ca: 0, cb: 0, same: 0, j: null, nj: null, cd: 0, shy: 0, fid: 0, combo: 0, size: SIZE[kind] || 1, slot: -1, tx: x, ty: y, pd: 20, side: 1, lift: 0, ub: 0, sp0: 0 });
      const crew = [animal(cast0[0], 470, 716, 'crew')], waits = cast0.slice(1).map((k, i) => { const a = animal(k, SLOT[i], DECK, 'wait'); a.slot = i; return a; }), others = [];
      const poro = { tag: 'p', x: 1262, y: 676, hop: api.spring(0, 150, 9), joy: 0, lx: 0, ly: 0 };
      const trail = [], path = [];
      const prints = [], damps = [], flowers = [], crowns = [], spray = [], butter = [], flock = [];
      const motes = api.motes(190), finger = [], Z = [], halos = [], halo = (x, y, r, k = .62) => { if (halos.length > 40) halos.shift(); halos.push({ x, y, r, k, t: 0 }); };
      let phase = 'play', pt = 0, score = 0, pays = past, mk = past % 5, ma = 0, cast = false, hopI = 0, soaked = false, lotus = 0, plan = [], fwT = 0, tuneI = 0, rainV = -1, lastTick = -1, tufts = 0, tuftTo = 0, wind = 0, lampA = past > 2 ? 1 : 0;
      const fws = [], guests = [], sprouts = [], faces = [];
      let preA = 0, bowA = 0, bowSweep = 0, ops = 0, lastNote = -1, run = 0, sparked = false, parade = false, glowUp = 0;
      let dripT = 1.2, drip = null, birdT = 7, bird = null, twT = 0, quiet = 0;
      const pr = { on: false, x: 0, y: 0, t: 0, drag: false, mode: '', ox: 0, oy: 0, run: 0, done: false };
      const birdsAir = sfx.ambience('birds', .55), rainAir = sfx.ambience('rain', 0);

      let startNext = false, busy = 0; const pets = [], petal = (c, x, y, vx, vy, gr, life) => { if (pets.length > 120) pets.shift(); pets.push({ c, x, y, vx, vy, g: gr, life, t: 0, r: api.range(.8, 1.25), a: api.range(0, 6), w: api.range(-3.5, 3.5) }); };
      const say = (inst, deg, vol, gap = .06) => { if (T - lastNote < gap) return; lastNote = T; sfx.note(inst, deg, { vol }); };
      const ripple = (p, x, y, pow, delay = 0) => { if (p.rip.length > 7) p.rip.shift(); p.rip.push({ x: x - p.x, y: y - p.y, t: -delay, life: .9 + pow * .9, pow }); };
      const twinkle = (x, y, vx, vy, gr, life) => petal(5, x, y, vx, vy, gr, life);
      const save = () => { memo.v = 1; memo.n = pays; memo.g = codes.map(v => v.toString(36).padStart(2, '0')).join(''); memo.a = [...crew, ...waits, ...others.filter(a => a.mode === 'come')].filter(Boolean).map(a => a.kind).slice(0, 4); };
      const addDrop = (x, y, z, vx, vy, vz, r, c, stain) => { if (spray.length < 140) spray.push({ x, y, z, vx, vy, vz, r, c, stain }); };

      // ばしゃん。pow 0..1.3
      function splash(p, x, y, pow, who, step) {
        const s = S(y); p.e = Math.min(1.6, p.e + pow * .8); ripple(p, x, y, pow); if (pow > .3) ripple(p, x, y, pow * .8, .12); if (pow > .6) ripple(p, x, y, pow * .7, .26);
        if (step) { const o = crowns.filter(c => c.step); if (o.length > 2) crowns.splice(crowns.indexOf(o[0]), 1); }
        crowns.push(step ? { step: 1, x, y, r: (17 + pow * 26) * s, h: (20 + pow * 56) * s, t: 0, life: .3 + pow * .16, i: p.i } : { x, y, r: (40 + pow * 26) * s, h: (26 + pow * 92) * s, t: 0, life: .4 + pow * .28, i: p.i }); if (crowns.length > 9) crowns.shift();
        const n = Math.round(4 + pow * 24); for (let i = 0; i < n; i++) { const q = i / n * TAU + api.range(-.2, .2), v = api.range(.35, 1) * (90 + pow * 250) * s; addDrop(x + Math.cos(q) * 18 * s, y + Math.sin(q) * 8 * s, 6, Math.cos(q) * v, Math.sin(q) * v * .55, api.range(.6, 1) * (190 + pow * 330) * s, api.range(4, 8.5) * s * (.8 + pow * .3), p.i, pow > .5 && i % 3 === 0); }
        for (const f of p.petals) { const dx = f.x + p.x - x, dy = (f.y + p.y - y) * 2, d = Math.hypot(dx, dy) + 20; const k = pow * 5200 / d; f.vx += dx / d * k; f.vy += dy / d * k * .5; } for (const o of toys) if (o.p === p) { const dx = o.x - x, dy = (o.y - y) * 2, d = Math.hypot(dx, dy) + 24, k = pow * 5600 / d; o.vx += dx / d * k; o.vy += dy / d * k * .5; o.hop = Math.max(o.hop || 0, Math.min(1, pow)); }
        sfx.fx('splash', { vol: .3 + pow * .95, deg: 4 - pow * 6 });
        if (pow > .55) { const rad = (150 + pow * 130) * s; for (const L of [crew, waits]) for (const a of L) if (a && a !== who && Math.hypot(a.x - x, (a.y - y) * 1.5) < rad) { a.shy = .8; a.sq.kick(2.4); a.joy = Math.max(a.joy, .9); } if (Math.hypot(poro.x - x, poro.y - y) < rad * 1.2) { poro.hop.kick(3); poro.joy = 1.4; } for (const b of bushes) if (Math.hypot(b.x - x, b.y - 60 - y) < rad * 1.6) shakeBush(b, .6); if (pow > .8) sfx.fx('giggle', { vol: .5, delay: .18 }); }
      }
      function shakeBush(b, k) { b.sw.kick(k * (rand1() < .5 ? -1 : 1) * 1.1); for (let i = 0; i < 6 * k + 2; i++) motes.add({ x: b.x + api.range(-120, 120), y: b.y - api.range(110, 210), vx: api.range(-40, 40), vy: api.range(-60, 20), g: 620, drag: .1, r: api.range(4, 7), kind: 'drop', color: '#c9efff', life: api.range(.5, .8) }); }
      const rand1 = () => api.rand();

      function gain(v) { if (phase !== 'play') return; score += v * (1 + Math.max(0, busy - 15) / 9); if (score >= NEED && !startNext) startNext = true; }
      function wetten(a, p) { if (a.ca !== p.i || a.wet < .05) { a.cb = a.wet > .2 ? a.ca : p.i; a.ca = p.i; a.same = 0; } else if (++a.same > 5) a.cb = a.ca; a.wet = 1; }
      // 足が1歩ついた
      function foot(a, side, big) {
        const s = S(a.y) * a.size, lead = a === crew[0], lat = side * (big ? 25 : 17.5) * s, fx = a.x - a.dy * lat, fy = a.y + a.dx * lat * .74, p = pudAt(a.x, a.y, .97) || pudAt(fx, fy, 1.03);
        for (const f of flowers) if (f.t > .3 && !f.hop && Math.abs(f.x - fx) < 34 && Math.abs(f.y - fy) < 24) { if (f.bump < .3) { petal(f.ca, f.x, f.y - 40 * f.s, api.range(-60, 60), -90, 90, 1.3); say('musicbox', 5 + (f.ca * 2) % 7, .06); } f.bump = 1; }
        if (p) { wetten(a, p); if (!big && T - a.sp0 > .085) { a.sp0 = T; const v = clamp(.16 + a.sp / 1900, .16, .5); splash(p, fx, fy, v, a, true); if (lead) say(VOICE[a.kind], [0, 2, 3, 4, 1][p.i] + (side > 0 ? 5 : 3), .09); } return; }
        if (phase === 'bloom') { if (pt > .9 && flowers.length < 150 && !flowers.some(f => Math.abs(f.x - fx) < 40 && Math.abs(f.y - fy) < 28)) { const c = run++ % 5; grow(fx, fy, (FTYPE[a.kind] + pays) % 5, c, (c + 2) % 5, .7 * s, 0); if (lead) say('musicbox', 3 + run % 8, .08); } return; }
        const ang = Math.atan2(a.dy / .74, a.dx) + Math.PI / 2 + side * .13;
        if (a.wet > .05) {
          if (prints.length < 300) prints.push({ x: fx, y: fy, a: ang, side, kind: a.kind, ca: a.ca, cb: a.cb, s: s * (big ? .98 : .92), al: .36 + .6 * Math.pow(a.wet, .6), t: 0, baked: false }); gain(big ? 1.3 : lead ? .62 : .3);
          a.wet = Math.max(0, a.wet - (big ? .06 : .034)); if (lead || big) say(VOICE[a.kind], 9 - Math.round((fy - AREA.y0) / (AREA.y1 - AREA.y0) * 8) + (side > 0 ? 1 : 0), lead ? .11 : .06);
          if (a.wet > .5 && T - a.sp0 > .1) { a.sp0 = T; for (let i = 0; i < 2; i++) addDrop(fx, fy, 3, api.range(-70, 70), api.range(-20, 20), api.range(110, 190), 3.4, a.ca, false); }
        } else { if (damps.length > 26) damps.shift(); damps.push({ x: fx, y: fy, a: ang, side, kind: a.kind, s: s * .9, t: 0 }); if (lead && T - lastTick > .07) { lastTick = T; sfx.fx('tick', { vol: .35, deg: side }); } }
      }

      function jump(a, x, y, k = 1) {
        if (a.j) { a.nj = { x, y, k }; return; }
        const d = Math.hypot(x - a.x, y - a.y); a.j = { x0: a.x, y0: a.y, x1: x, y1: y, t: -.05, dur: clamp(.36 + d / 1700, .36, .78) * (k > 1 ? 1 + (k - 1) * .35 : 1), h: (54 + d * .2) * k * S((y + a.y) / 2) }; a.walk = 0;
        if (d > 12) { a.dx = (x - a.x) / d; a.dy = (y - a.y) / d; } a.sq.v = Math.max(a.sq.v, .12);
      }
      function land(a) {
        const j = a.j; a.j = null; a.z = 0; const s = S(a.y), p = pudAt(a.x, a.y, .97), pow = clamp((j.h / s - 40) / 135, .3, 1.25); a.sq.v = .1; a.sq.kick(3.2 + pow * 2); a.ph = 0;
        if (a === crew[0]) { const n = Math.max(1, Math.round(Math.hypot(j.x1 - j.x0, j.y1 - j.y0) / 10)); for (let i = 1; i <= n; i++) pushTrail(lerp(j.x0, j.x1, i / n), lerp(j.y0, j.y1, i / n), true); }
        if (p) { wetten(a, p); a.joy = 1.5; if (phase === 'bloom' && mk === 1 && a === crew[0] && pt > .9) geyser(p); splash(p, a.x, a.y, a === crew[0] ? pow : pow * .7, a); if (a === crew[0]) sfx.note('bell', [0, 2, 3, 4, 1][p.i] + 5, { vol: .07, delay: .05 }); }
        else if (a.mode === 'crew') { foot(a, -1, true); foot(a, 1, true); halo(a.x, a.y, 62 * s); sfx.fx('thud', { vol: .22, deg: a.kind === 'elephant' ? -4 : 3 }); }
        else sfx.fx('thud', { vol: .1, deg: 4 });
        if (a.nj) { const q = a.nj; a.nj = null; jump(a, q.x, q.y, q.k); }
      }
      function pushTrail(x, y, force) { const l = trail[trail.length - 1]; if (!force && l && Math.hypot(l.x - x, l.y - y) < 10) return; trail.push({ x, y }); if (trail.length > 130) trail.shift(); }
      function advance(a, tx, ty, dist) { // tx,ty へ dist だけ歩く。足跡は、進んだ道のりだけで置く（速くても間があかない）
        const d = Math.hypot(tx - a.x, ty - a.y); if (d < .01) return 0; const m = Math.min(d, dist), ux = (tx - a.x) / d, uy = (ty - a.y) / d; a.x += ux * m; a.y += uy * m; a.dx = lerp(a.dx, ux, .3); a.dy = lerp(a.dy, uy, .3); const l = Math.hypot(a.dx, a.dy) || 1; a.dx /= l; a.dy /= l;
        const stride = (39 + clamp(a.sp, 0, 1000) * .078) * S(a.y) * (a.size > 1.05 ? 1.12 : 1), k0 = Math.floor(a.ph / Math.PI); a.ph += m / stride * Math.PI; if (Math.floor(a.ph / Math.PI) !== k0) a.sq.kick(.55); const step = 40 * S(a.y) * (a.size > 1.05 ? 1.1 : 1); a.pd += m; if (a.pd >= step) { a.pd -= step; a.side = -a.side; foot(a, a.side, false); } return m;
      }
      const stop = a => { a.sq.kick(.9); const p = pudAt(a.x, a.y, .97); if (p && (a.ca !== p.i || a.wet < .5)) foot(a, 1, false); };
      function lead(a) { // a が先頭になる
        const i = crew.indexOf(a); if (i === 0) return; if (i > 0) crew.splice(i, 1); else { waits[a.slot] = null; a.slot = -1; a.mode = 'crew'; } crew.unshift(a); trail.length = 0; path.length = 0; trail.push({ x: a.x, y: Math.max(a.y, AREA.y0) }); crew.forEach((c, k) => { c.cd = k * .12; }); a.joy = 1; save(); sfx.note(VOICE[a.kind], 4, { vol: .14 }); sfx.note(VOICE[a.kind], 7, { vol: .14, delay: .1 });
        if (a.y < AREA.y0 - 6) jump(a, a.x, AREA.y0 + 22, 1.1); else a.sq.kick(4);
      }
      const newAnimal = (slot, from) => { const k = queue.shift(), a = animal(k, from < 0 ? -90 : W + 90, 432, 'come'); a.slot = slot; a.cd = .3 + slot * .35; others.push(a); return a; };

      function grow(x, y, type, ca, cb, s, delay, q) { flowers.push({ tag: 'f', x, y, type, ca, cb, s, s1: s, t: -delay, q: q || null, bump: 0, ph: x * .013 + y * .021, die: -1, keep: false, rang: false }); }
      function startBloom() {
        phase = 'bloom'; pt = 0; bowSweep = 0; bowA = 0; sparked = false; mk = pays % 5; pays++; parade = false; cast = false; hopI = 0; soaked = false; run = 0; fwT = 0; tuneI = 0; plan = []; startNext = false; busy = 0; for (const q of prints) if (!q.baked) bake(q);
        const L = prints.filter(q => q.kind || q.r > 9), M = Math.min(62, L.length), sh = pays - 1; // 足跡の道にそって、順に花がひらく
        for (let i = 0; i < M; i++) { const q = L[Math.floor(i / M * L.length)], u = i / M * 1.9; grow(q.x, q.y + 4, (q.kind ? FTYPE[q.kind] + sh : q.ca + pays) % 5, q.ca, q.cb, (q.kind ? .76 : .3 + q.r * .018) * q.s, .35 + u, q);
          if (q.kind && i % 2) { const d = i % 4 > 1 ? 1 : -1, x = q.x + (Math.cos(q.a) * 40 * d + api.range(-12, 12)) * q.s, y = q.y + (Math.sin(q.a) * 28 * d + api.range(-8, 8)) * q.s; if (y > 440 && y < 990) grow(x, y, (i * 3 + pays) % 5, q.cb === q.ca ? (q.ca + 1 + i % 4) % 5 : q.cb, q.ca, api.range(.36, .5) * q.s, .6 + u); } }
        prints.length = 0; sfx.fx('whoosh', { vol: .4 }); for (let i = 0; i < 4; i++) sfx.note('pad', [[0, 2, 3, 5], [-2, 0, 2, 4], [1, 3, 4, 6], [-5, 0, 3, 7], [0, 3, 5, 7]][mk][i], { vol: .09, delay: .2 + i * .25, dur: 3.4 });
      }
      // 咲いた花のうち13本を、花だんへ植えかえる約束をする（思い出に書くのもここ）
      function makePlan() {
        const n = pays - 1; plan = []; if (n >= MAXN) { save(); return; } const src = flowers.filter(f => f.q && !f.keep && f.die < 0);
        for (let i = 0; i < PER; i++) { const f = src[Math.floor((i + .5) / PER * src.length)], ok = f && !plan.some(q => q.f === f), v = ok ? f.type * 25 + f.ca * 5 + f.cb : (n * 41 + i * 29) % 125; codes[n * PER + i] = v; plan.push({ f: ok ? f : null, v, o: spotOf(n * PER + i) }); } save();
      }
      function homeward() { // 花がぴょんと花だんへ移る
        plan.forEach((q, i) => { let f = q.f; const o = q.o; if (!f || !flowers.includes(f) || f.t < .3) { grow(o.x, o.y, Math.floor(q.v / 25), Math.floor(q.v / 5) % 5, q.v % 5, o.s, .3 + i * .1); f = flowers[flowers.length - 1]; f.where = o.where; f.set = 1.1 + i * .1; return; } f.where = o.where; f.keep = false; f.hop = { t: -i * .09 / .8, x0: f.x, y0: f.y, s0: f.s, o, h: 110 + Math.hypot(o.x - f.x, o.y - f.y) * .22 }; });
        if (plan.length) offstage(pays - 1).forEach((o, i) => { grow(o.x, o.y, Math.floor(o.v / 25), Math.floor(o.v / 5) % 5, o.v % 5, o.s, i * .12); const f = flowers[flowers.length - 1]; f.where = o.where; f.set = .9 + i * .12; }); plan = [];
      }
      function endBloom() {
        phase = 'play'; pt = 0; score = 0; cast = false; for (const f of flowers) if (!f.keep && !f.hop && f.set === undefined && f.die < 0) f.die = api.range(0, 2.8);
        const gone = crew.splice(1); gone.forEach((a, i) => { a.mode = 'leave'; a.cd = i * .25; a.j = null; a.z = 0; a.tx = i % 2 ? W + 110 : -110; a.joy = 2; others.push(a); queue.push(a.kind); });
        if (!gone.length) { const i = pays % 3, a = waits[i]; if (a) { waits[i] = null; a.mode = 'leave'; a.cd = 0; a.tx = i === 0 ? -110 : W + 110; others.push(a); queue.push(a.kind); } }
        for (let i = 0; i < 3; i++) if (!waits[i] && !others.some(o => o.mode === 'come' && o.slot === i)) newAnimal(i, i === 0 ? -1 : 1); save();
      }
      const inShow = () => phase === 'bloom' && mk > 0 && cast && pt < 8.2;
      // 見せ場の立ち位置。i=0 は先頭
      function placeOf(i) { const off = i ? (i % 2 ? -1 : 1) * Math.ceil(i / 2) : 0; if (mk === 1) { const p = PUD[HOPS[clamp(hopI - 1, 0, 4)]]; return [p.x + off * 74, p.y + (i ? -10 + 16 * (i % 2) : 8)]; } if (mk === 2) return [683 + off * 142, 886 - Math.abs(off) * 9]; if (mk === 3) return [683 + off * 150, 838 - Math.abs(off) * 24]; return [PUD[0].x + off * 92, PUD[0].y + (i ? 2 - 14 * (i > 2) : 16)]; }
      const HOPS = [0, 1, 3, 4, 2];
      function geyser(p) { // どっぱーん。水たまりの色の大きな水柱
        const s = S(p.y), x = p.x, y = p.y; soaked = true; p.e = 1.6; for (let i = 0; i < 4; i++) ripple(p, x, y, 1.2 - i * .15, i * .14); crowns.push({ x, y, r: p.rx * .66, h: 165 * s, t: 0, life: 1.05, i: p.i }, { x, y: y + 6, r: p.rx * .62, h: 300 * s, t: -.06, life: 1.15, i: p.i, f: 1 });
        for (let i = 0; i < 40; i++) { const q = i / 40 * TAU, v = api.range(.2, 1); addDrop(x + Math.cos(q) * 40, y + Math.sin(q) * 14, 10, Math.cos(q) * v * 330, Math.sin(q) * v * 130, api.range(520, 980) * (1.25 - v * .45), api.range(6, 12), i % 4 ? p.i : (p.i + i) % 5, false); }
        sfx.fx('splash', { vol: 1.2, deg: -4 }); sfx.fx('whoosh', { vol: .4, deg: 2 }); for (let i = 0; i < 4; i++) sfx.note('marimba', [0, 2, 3, 5][i] + p.i, { vol: .09, delay: .08 + i * .07 }); for (const L of [crew, waits]) for (const a of L) if (a) { a.joy = 2; if (!a.j && a !== crew[0]) a.sq.kick(3); } poro.hop.kick(4); poro.joy = 2; for (const b of bushes) if (Math.hypot(b.x - x, b.y - y) < 620) b.sw.kick(b.x > x ? .5 : -.5);
      }
      function launch(x, y, r) { if (fws.length > 4) fws.shift(); const k = fws.n = (fws.n || 0) + 1; fws.push({ x, y, r: r || api.range(136, 178), c: k * 2 % 5, d: (k * 2 + 2) % 5, k: (k + pays) % 4, t: 0, x0: x + api.range(-50, 50) }); sfx.tone({ f: 420, to: 1050, dur: .5, vol: .022, attack: .06 }); }

      /* ================= うごき ================= */
      function lookTo(a, x, y, dt) { const s = S(a.y), k = 1 - Math.exp(-dt * 9); a.lx = lerp(a.lx, clamp((x - a.x) / 220, -1, 1), k); a.ly = lerp(a.ly, clamp((y - (a.y - 70 * s)) / 220, -1, 1), k); }
      function stepAnimal(a, dt) {
        if (a.walk < .03 && !a.j) a.ph = Math.round(a.ph / Math.PI) * Math.PI; a.sq.step(dt); a.lean.to = a.j ? clamp(a.dx * .12, -.14, .14) : a.walk > .1 ? clamp(a.dx * a.sp / 5200, -.16, .16) : inShow() && (mk === 2 || mk === 4) ? Math.sin(T * 2.7) * .11 : 0; a.lean.step(dt); a.joy = Math.max(0, a.joy - dt * 1.1); a.shy = Math.max(0, a.shy - dt); a.cd = Math.max(0, a.cd - dt); a.ub = lerp(a.ub, ma > .2 && mk === 1 ? 1 : 0, .08); a.lift = lerp(a.lift, lotus > .3 && !a.j && a.mode === 'crew' && Math.hypot(a.x - PUD[0].x, (a.y - PUD[0].y) * 2) < 170 ? 50 * lotus : 0, .12);
        if (a.j) { const j = a.j; j.t += dt; if (j.t > 0) { const u = Math.min(1, j.t / j.dur); a.x = lerp(j.x0, j.x1, u); a.y = lerp(j.y0, j.y1, u); a.z = 4 * j.h * u * (1 - u); a.sq.v = lerp(a.sq.v, -.11 * (1 - Math.abs(u * 2 - 1)) - .02, .35); a.sq.vel *= .8; if (u >= 1) land(a); } }
      }
      function update(dt) {
        T += dt; pt += dt; quiet += dt; if (phase === 'play' && quiet < 1.5) busy += dt; const L = crew[0];   // busy=さわっている秒。ゆっくりの子は、あとからぐんと進む
        /* 指 */
        if (pr.on) { pr.t += dt; if (!pr.drag && !pr.done && pr.mode === 'ground' && pr.t > .24) { pr.done = true; jump(L, clamp(pr.x, AREA.x0, AREA.x1), clamp(pr.y, AREA.y0, AREA.y1)); } }
        for (let i = halos.length - 1; i >= 0; i--) { halos[i].t += dt / .38; if (halos[i].t >= 1) halos.splice(i, 1); }
        for (let i = finger.length - 1; i >= 0; i--) { finger[i].t += dt; if (finger[i].t > .7) finger.splice(i, 1); }
        /* 先頭 */
        if (!L.j) {
          let back = 0; if (path.length) { back = Math.hypot(path[0].x - L.x, path[0].y - L.y); for (let i = 1; i < path.length; i++) back += Math.hypot(path[i].x - path[i - 1].x, path[i].y - path[i - 1].y); }
          const want = back > 1 ? parade ? 340 : clamp((pr.on ? 50 : 170) + back * 6, 50, 1180) : 0; L.sp = lerp(L.sp, want, 1 - Math.exp(-dt * 12)); let d = L.sp * dt, guard = 60;
          while (d > .05 && path.length && guard--) { const q = path[0], m = advance(L, q.x, q.y, d); d -= m; if (Math.hypot(q.x - L.x, q.y - L.y) < .6) path.shift(); if (L.j) break; }
          L.still = path.length ? 0 : (L.still || 0) + dt; if (!path.length) { if (L.walk > .3 && L.still > .14) stop(L); if (parade && phase === 'bloom') parade = false; } pushTrail(L.x, L.y); L.walk = lerp(L.walk, L.still < .14 ? 1 : 0, 1 - Math.exp(-dt * 14));
        }
        /* うしろの子 */
        for (let i = 1; i < crew.length; i++) {
          const a = crew[i], gap = 100 * S(L.y), k = Math.round(i * gap / 10), q = trail[trail.length - 1 - k]; let tx, ty; if (q) { tx = q.x; ty = q.y; } else { const f = trail[0] || L, rest = i * gap - trail.length * 10, sx = L.x > W / 2 ? -1 : 1; tx = f.x + sx * rest * .95; ty = f.y + (i % 2 ? 26 : -16); }
          tx = clamp(tx + (i % 2 ? 1 : -1) * a.dy * 16, AREA.x0, AREA.x1); ty = clamp(ty + (i % 2 ? 1 : -1) * a.dx * 13, AREA.y0, AREA.y1);
          if (a.j) continue; const show = inShow(); if (show) { const q = placeOf(i); tx = q[0]; ty = q[1]; } const D = Math.hypot(tx - a.x, ty - a.y);
          if ((D > 175 || show && mk !== 3 && D > 40) && a.cd <= 0) { const u = Math.min(1, 330 / D); jump(a, lerp(a.x, tx, u), lerp(a.y, ty, u)); a.cd = .12; a.walk = 0; }
          else if (D > (a.walk > .2 ? 5 : 24)) { a.sp = lerp(a.sp, clamp(D * 5, 90, 900), 1 - Math.exp(-dt * 10)); advance(a, tx, ty, a.sp * dt); a.walk = lerp(a.walk, 1, .2); } else { if (a.walk > .3 && a.sp) stop(a); a.sp = 0; a.walk = lerp(a.walk, 0, .16); }
        }
        /* 待つ子・行き来する子 */
        for (let i = others.length - 1; i >= 0; i--) { const a = others[i]; stepAnimal(a, dt); lookTo(a, a.mode === 'come' ? L.x : a.tx, a.mode === 'come' ? L.y : a.y - 60, dt); if (a.j || a.cd > 0) continue;
          if (a.mode === 'leave') { if (Math.abs(a.x - a.tx) < 6) { others.splice(i, 1); continue; } jump(a, a.x + clamp(a.tx - a.x, -210, 210), clamp(lerp(a.y, 446, .5), 440, AREA.y1)); a.cd = .03; }
          else if (Math.abs(a.x - SLOT[a.slot]) < 4 && Math.abs(a.y - DECK) < 4) { others.splice(i, 1); a.mode = 'wait'; waits[a.slot] = a; a.joy = 1.2; }
          else { const D = SLOT[a.slot] - a.x; if (Math.abs(D) < 200) jump(a, SLOT[a.slot], DECK, 1.1); else jump(a, a.x + clamp(D, -200, 200), 446); a.cd = .04; } }
        for (const a of waits) if (a) { stepAnimal(a, dt); const c = (T + a.seed * 2) % 9; a.fid = c < 2.4 ? Math.sin(c * 7.8) * .9 : 0; a.stretch = c > 5 && c < 6.4 ? Math.sin((c - 5) / 1.4 * Math.PI) : 0; if (quiet > 3 && phase === 'play' && !a.j) { const w = (T + a.slot * 2.3) % 7; if (w < 1.5) a.stretch = .8 + Math.sin(w * 13) * .2; else if (w < 1.5 + dt * 1.5 && a.cd <= 0) { jump(a, a.x, a.y, .55); a.cd = 1; } } if (phase === 'bloom' && pt > 1 && !a.j) { a.joy = 1; if (mk < 2 && a.cd <= 0) { jump(a, a.x, a.y, .7); a.cd = .5 + a.slot * .1; } } if (!a.j && !(mk === 2 && inShow()) && Math.hypot(a.x - SLOT[a.slot], a.y - DECK) > 6 && a.cd <= 0) jump(a, SLOT[a.slot], DECK, 1.1); lookTo(a, pr.on ? pr.x : L.x, pr.on ? pr.y : L.y - 40, dt); }
        for (const a of crew) { const wasJ = a.j; stepAnimal(a, dt); if (pr.on && a === L && !pr.drag) lookTo(a, pr.x, pr.y, dt); else if (a.walk > .2 || wasJ) lookTo(a, a.x + a.dx * 200, a.y - 60 + a.dy * 160, dt); else lookTo(a, a.x + Math.sin(T * .7 + a.seed) * 90, a.y - 40, dt); if (phase === 'bloom' && pt > .8) a.joy = Math.max(a.joy, 1); a.fid = a.walk < .05 && !a.j ? ((T + a.seed) % 7 < 1.2 ? Math.sin((T + a.seed) * 9) * .7 : 0) : 0; }
        poro.hop.step(dt); poro.joy = Math.max(0, poro.joy - dt); poro.lx = lerp(poro.lx, clamp((L.x - poro.x) / 260, -1, 1), .1); poro.ly = lerp(poro.ly, clamp((L.y - poro.y) / 260, -1, 1), .1);
        if (startNext && phase === 'play') startBloom();
        /* 足跡 */
        for (const q of prints) if (!q.baked) { q.t += dt; if (q.t > .34 && phase === 'play') bake(q); } for (let i = damps.length - 1; i >= 0; i--) { damps[i].t += dt; if (damps[i].t > 3.6) damps.splice(i, 1); }
        /* ごほうび */
        if (phase === 'bloom') {
          const free = !L.j && !pr.on; if (pt > 2.4 && pt - dt <= 2.4) sg.clearRect(0, 0, PAD.w, PAD.h);
          if (!cast && pt > 1 && pt < 5 && free && (mk || !path.length || pt > 2)) { cast = true; path.length = 0; if (mk === 0) startParade(); else if (mk === 2 || mk === 3) { const q = placeOf(0); path.push({ x: q[0], y: q[1] }); if (mk === 2) waits.forEach((a, i) => { if (a && !a.j) { const z = placeOf(crew.length + i); jump(a, z[0], z[1]); } }); } else if (mk === 4) { const q = placeOf(0); jump(L, q[0], q[1], 1.4); } }
          if (mk === 4 && pt > .95 && pt - dt <= .95) for (const f of flowers) if (!f.keep && Math.abs(f.x - PUD[0].x) < 330 && f.y > PUD[0].y - 70 && f.y < PUD[0].y + 150) f.die = api.range(.05, .5);
          if (mk === 1 && cast && hopI < 5 && pt > 1 + hopI * 1.2 && free && (hopI < 1 || quiet > .6)) { const p = PUD[HOPS[hopI++]]; path.length = 0; jump(L, p.x, p.y + 8, 1.7); crew.forEach((a, i) => { if (i) a.cd = i * .1; }); }
          if (pt > SPARK[mk][0] && !sparked) { sparked = true; poro.joy = 8.6; poro.hop.kick(4); if (mk === 1 && !soaked) geyser(PUD[0]); api.spark(SPARK[mk][1], SPARK[mk][2]); sfx.fx('cheer', { vol: .8 }); makePlan(); extras(); }
          if (sparked && pt < 7 && (Math.floor(pt * 9) !== Math.floor((pt - dt) * 9))) { const f = flowers.length ? api.pick(flowers) : null; if (f && f.t > .3 && !f.hop) if (api.rand() < .75) petal(f.ca, f.x, f.y - 40, api.range(-30, 60), api.range(-150, -70), 22, api.range(2, 3.4)); else twinkle(f.x, f.y - 40, api.range(-30, 60), api.range(-150, -70), 22, api.range(1.6, 2.6)); }
          if (sparked && mk === 0 && pt < 9.6 && pt > 3 && !parade && !pr.on && !path.length && quiet > 1.2) crew.forEach((a, i) => { if (!a.j && a.cd <= 0 && a.walk < .1) { jump(a, a.x, a.y, .85); a.cd = .62 + i * .03; } });
          if (mk === 2 && cast && pt > 3.2 && pt < 8) { const u = (pt - 3.2) % 1.9, row = [...crew, ...waits].filter(Boolean); row.forEach((a, i) => { const w = (a.x - 200) / 1000 * .8; if (u >= w && u - dt < w && !a.j && !a.walk) jump(a, a.x, a.y, .9); }); }   // 端から端へ、ジャンプのウェーブ
          if (mk === 3 && pt < 8.4) { fwT -= dt; if (pt > 1.15 && fwT <= 0) { fwT = api.range(.5, .74); const n = fws.n || 0; launch(n % 3 ? api.range(230, 1130) : [683, 400, 960][n / 3 % 3], api.range(120, 186)); } }
          if (mk === 4) { if (pt > 1 && pt < 8.6) { if (api.rand() < .55) petal(6, api.range(-60, W + 260), -30, api.range(-190, -60), api.range(90, 170), 14, api.range(3.4, 5)); } }
          if (sparked && pt < 8 && mk > 1 && Math.floor(pt / .36) !== Math.floor((pt - dt) / .36)) { const m = TUNE[mk - 2], d = m[tuneI++ % m.length]; if (d > -9) sfx.note(mk === 2 ? 'flute' : 'musicbox', d, { vol: mk === 2 ? .05 : .08 }); }
          if (pt > 6 && pt - dt <= 6 && pays <= ORN.length) { const o = ORN[pays - 1]; if (o.toys) { const n0 = toys.length; o.toys(); for (let i = n0; i < toys.length; i++) { ripple(toys[i].p, toys[i].x, toys[i].y, .7); sfx.fx('pop', { vol: .4, deg: i, delay: (i - n0) * .1 }); } } else { sprouts.push({ x: o.x, y: o.y, t: 0, paint: o.paint }); sfx.fx('sparkle', { vol: .6 }); } }
          if (pt > 8.3 && pt - dt <= 8.3) { homeward(); tuftTo = Math.min(gaps.length, Math.min(pays, MAXN) * TUFT); if (pays <= MAXN) { let i = 0; archFlowers(pays, j => { const p = archSpot(j); sprouts.push({ x: p[0], y: p[1], t: -(i++) * .12, d: .5, paint: g => archFlower(g, j) }); }); } sfx.fx('whoosh', { vol: .3, deg: 4 }); }
          if (poro.joy > .5 && Math.abs(poro.hop.v) < .05 && api.rand() < .06) poro.hop.kick(3.2);
          if (pt > 10.4) endBloom();
        }
        if (phase === 'play' && ma < .03) mk = pays % 5; { const pre = phase === 'play' ? mk === pays % 5 ? .3 * Math.max(0, score / NEED - .35) / .65 : 0 : pt > .5 && pt < 9 ? 1 : pt < 1 ? ma : 0; ma = lerp(ma, pre, 1 - Math.exp(-dt * (phase === 'bloom' ? pre > ma ? 2.4 : 1.6 : 1.2))); }
        const rv = mk === 1 ? ma : 0; if (Math.abs(rv - rainV) > .06) { rainV = rv; rainAir.set(rv); birdsAir.set(.55 * (1 - ma * (mk === 1 || mk === 3 ? 1 : .3))); }
        lotus = lerp(lotus, mk === 4 && phase === 'bloom' && pt > 1.1 && pt < 8.4 ? 1 : 0, 1 - Math.exp(-dt * (pt < 8.4 ? 3.2 : 4))); if (lotus < .004) lotus = 0; wind = mk === 4 ? ma : 0;
        preA = lerp(preA, mk ? 0 : phase === 'play' ? .26 * Math.max(0, score / NEED - .3) / .7 : pt > 2.4 ? 0 : preA, 1 - Math.exp(-dt * .8));
        if (phase === 'bloom' && mk === 0) { bowSweep = Math.min(1, bowSweep + (pt > .7 ? dt / 1.6 : 0)); bowA = lerp(bowA, 1, 1 - Math.exp(-dt * 3)); } else { bowA *= Math.exp(-dt * .3); if (bowA < .03) bowA = 0; }
        for (let i = fws.length - 1; i >= 0; i--) { const f = fws[i], t0 = f.t; f.t += dt; if (f.t >= .5 && t0 < .5) { sfx.fx('pop', { vol: .5, deg: -5 }); sfx.fx('crumble', { vol: .16, delay: .08 }); sfx.note('bell', [0, 2, 4, 5, 7][f.c], { vol: .07 }); for (const M of [crew, waits]) for (const a of M) if (a && !a.j && a.walk < .1 && a.y - a.lift > 0) { a.joy = 1.6; if (api.rand() < .7) jump(a, a.x, a.y, .7); } poro.hop.kick(3); } if (f.t > 2.2) fws.splice(i, 1); }
        for (let i = guests.length - 1; i >= 0; i--) { const q = guests[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.k === 'balloon') q.vy = lerp(q.vy, -9 + (q.y - q.ty) * -.12, .02); if (q.x > W + 420 || q.t > 30) guests.splice(i, 1); }
        for (let i = sprouts.length - 1; i >= 0; i--) { const q = sprouts[i]; q.t += dt / (q.d || .8); if (q.t >= 1) { q.paint(gg); sprouts.splice(i, 1); } }
        lampA = lerp(lampA, pays > 3 || pays === 3 && (phase === 'play' || pt > 7) ? 1 : 0, 1 - Math.exp(-dt * 2));
        if (tufts < tuftTo && Math.floor(T * 24) !== Math.floor((T - dt) * 24)) { const n = tufts++, q = gaps[n]; sprouts.push({ x: q[0], y: q[1], t: 0, d: .34, paint: g => tuft(g, n) }); if (q[0] > 0 && q[0] < W) twinkle(q[0], q[1] - 8, 0, -30, 0, .5); }
        glowUp = lerp(glowUp, phase === 'bloom' && pt > .8 && (mk === 0 || mk === 4) ? 1 : 0, 1 - Math.exp(-dt * 1.6));
        for (let i = flowers.length - 1; i >= 0; i--) {
          const f = flowers[i]; f.t += dt; f.bump = Math.max(0, f.bump - dt * 1.4);
          if (f.t > 0 && !f.rang) { f.rang = true; if (f.q) { say('musicbox', 2 + (i % 11), .1, .075); if (i % 2 === 0) { petal(f.ca, f.x, f.y - 24, api.range(-90, 90), api.range(-190, -80), 160, api.range(.7, 1.2)); twinkle(f.x, f.y - 24, api.range(-90, 90), api.range(-190, -80), 160, api.range(.7, 1.2)); } } }
          if (f.hop) { const h = f.hop; h.t += dt / .8; if (h.t <= 0) continue; const u = Math.min(1, h.t), e = smooth(u); f.x = lerp(h.x0, h.o.x, e); f.y = lerp(h.y0, h.o.y, e); f.z = 4 * h.h * u * (1 - u); f.s = lerp(h.s0, h.o.s, u); if (u >= 1) { f.hop = null; f.z = 0; f.bump = .9; say('musicbox', 4 + i % 8, .1, .03); for (let k = 0; k < 3; k++) twinkle(f.x, f.y - 20, api.range(-80, 80), api.range(-130, -50), 160, .7); f.q = null; if (f.where === 2) f.keep = true; else f.set = .8; } continue; }
          if (f.set !== undefined) { f.set -= dt; if (f.set <= 0) { if (f.where === 2) { f.set = undefined; f.keep = true; } else { stampFlower(f.where ? fg : gg, f.x, f.y, f.type, f.ca, f.cb, f.s); flowers.splice(i, 1); } } continue; }
          if (f.die >= 0) { f.die -= dt; if (f.die < 0) { for (let k = 0; k < 2; k++) petal(f.ca, f.x, f.y - 44 * f.s, api.range(10, 90), api.range(-90, -30), 16, api.range(1.6, 2.6)); flowers.splice(i, 1); } }
        }
        stepButter(dt);
        for (const o of toys) { const k = Math.exp(-dt * 1.4), p = o.p; o.t += dt; o.hop = (o.hop || 0) * Math.exp(-dt * 2.4); o.vx = o.vx * k + Math.sin(T * .4 + o.ph) * 6 * dt; o.vy = o.vy * k + Math.cos(T * .33 + o.ph) * 3 * dt; for (const a of crew) if (!a.j) { const dx = o.x - a.x, dy = (o.y - a.y) * 1.8, d = Math.hypot(dx, dy); if (d < 78 && d > 1) { o.vx += dx / d * 520 * dt; o.vy += dy / d * 240 * dt; if (o.k === 0 && T - (o.q || 0) > .7 && a.walk > .2) { o.q = T; sfx.tone({ f: 760, to: 980, dur: .07, vol: .03 }); } } } o.x += o.vx * dt; o.y += o.vy * dt; if (Math.abs(o.vx) > 8) o.dir = o.vx > 0 ? 1 : -1; const d = depth(p, o.x, o.y); if (d > .74) { o.x = lerp(o.x, p.x + (o.x - p.x) * .74 / d, .3); o.y = lerp(o.y, p.y + (o.y - p.y) * .74 / d, .3); o.vx *= .7; o.vy *= .7; } }
        for (let i = flock.length - 1; i >= 0; i--) { const b = flock[i]; b.x += b.v * dt; b.y += Math.sin(T * 2 + b.p) * 12 * dt; if (b.x > W + 260) flock.splice(i, 1); }
        /* 水 */
        for (const p of PUD) { p.e *= Math.exp(-dt * 1.5); for (let i = p.rip.length - 1; i >= 0; i--) { p.rip[i].t += dt; if (p.rip[i].t > p.rip[i].life) p.rip.splice(i, 1); } for (const f of p.petals) { const k = Math.exp(-dt * 1.8); f.vx = f.vx * k + Math.sin(T * .5 + f.s * 9) * 5 * dt; f.vy = f.vy * k + Math.cos(T * .43 + f.s * 7) * 2.4 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vx * .012 * dt + Math.sin(T * .6 + f.s * 5) * .1 * dt; const d = depth(p, p.x + f.x, p.y + f.y); if (d > .84) { f.x *= .84 / d; f.y *= .84 / d; f.vx *= -.3; f.vy *= -.3; } } }
        for (let i = crowns.length - 1; i >= 0; i--) { crowns[i].t += dt / crowns[i].life; if (crowns[i].t >= 1) crowns.splice(i, 1); }
        for (let i = spray.length - 1; i >= 0; i--) { const d = spray[i]; d.vz -= 1050 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.z > 0) continue; spray.splice(i, 1); const p = pudAt(d.x, d.y, .98); if (p) { ripple(p, d.x, d.y, .12); continue; }
          if (d.stain && phase === 'play' && prints.length < 300 && d.x > 40 && d.x < W - 40 && d.y > AREA.y0 - 26 && d.y < H - 20) { prints.push({ x: d.x, y: d.y, a: api.range(0, 6), kind: '', ca: d.c, cb: d.c, s: S(d.y), r: api.range(7, 12), al: .85, t: 0, baked: false }); gain(.4); } else halo(d.x, d.y, 11); }
        /* 放置のときの景色 */
        if (quiet > 6 && phase === 'play' && !butter.length) newButter(api.rand() < .5 ? -40 : W + 40, api.range(300, 440), 26, 0);
        for (const q of clouds) { q.x += q.v * dt; if (q.x > W + 260) q.x = -640; q.sq.step(dt); } for (const b of bushes) { b.sw.step(dt); }
        dripT -= dt; if (dripT < 0) { dripT = api.range(1.6, 3.6); drip = { x: 1046 + api.range(-30, 60), y: 178, v: 0, ty: api.range(516, 562) }; } if (drip) { drip.v += 900 * dt; drip.y += drip.v * dt; if (drip.y > drip.ty) { ripple(PUD[2], drip.x, drip.ty, .34); for (let i = 0; i < 4; i++) addDrop(drip.x, drip.ty, 2, api.range(-60, 60), api.range(-24, 24), api.range(120, 210), 3.6, 2, false); sfx.fx('drop', { vol: .22, deg: 3 }); drip = null; } }
        twT -= dt; if (twT < 0) { twT = .32; const p = api.pick(PUD), q = api.range(0, TAU), d = api.range(.3, .8); twinkle(p.x + Math.cos(q) * p.rx * d, p.y + Math.sin(q) * p.ry * d, 0, 0, 0, .8); }
        stepBird(dt); motes.update(dt);
        for (let i = pets.length - 1; i >= 0; i--) { const q = pets[i]; q.t += dt; if (q.t > q.life) { pets.splice(i, 1); continue; } const k = Math.exp(-.35 * dt); q.vx *= k; q.vy = q.vy * k + q.g * dt; q.x += (q.vx + (q.c === 5 ? 0 : Math.sin(q.t * 3 + q.a) * 50)) * dt; q.y += q.vy * dt; q.a += q.w * dt; }
      }
      function startParade() { // まんなかの水たまりのまわりを、花の輪を咲かせながら行進。さいごは手前にならぶ
        parade = true; path.length = 0; const L = crew[0], cx = 668, cy = 690, rx = 282, ry = 168, a0 = Math.atan2((L.y - cy) / ry, (L.x - cx) / rx), dir = pays % 2 ? 1 : -1; let sweep = dir > 0 ? Math.PI / 2 - a0 : a0 - Math.PI / 2; while (sweep < 4.6) sweep += TAU;
        const n = Math.ceil(sweep / .16); for (let i = 0; i <= n; i++) { const q = a0 + dir * sweep * i / n; path.push({ x: clamp(cx + Math.cos(q) * rx, AREA.x0, AREA.x1), y: clamp(cy + Math.sin(q) * ry, AREA.y0, AREA.y1) }); }
      }
      function newButter(x, y, life, delay) { butter.push({ x, y, vx: 0, vy: 0, t: -delay, life, p: api.range(0, 6), c: butter.length % 5, s: api.range(.9, 1.2), to: null, at: 0 }); }
      // チョウ: 花の上か、動物の耳の先にとまる。顔の前は通らない
      const EAR = { bunny: [20, 152], elephant: [58, 98], cat: [27, 122], duck: [2, 120], frog: [17, 114], bear: [26, 114], pig: [27, 116], penguin: [8, 108], fox: [27, 122], panda: [26, 114], sheep: [12, 114], mouse: [33, 118] };
      function stepButter(dt) {
        faces.length = 0; for (const M of [crew, waits, others]) for (const a of M) if (a) { const k = S(a.y) * a.size; faces.push([a.x, a.y - a.z - a.lift - 78 * k, 37 * k + 21, 27 * k + 19]); } faces.push([poro.x, poro.y - Math.max(0, poro.hop.v) * 120 - 74, 62, 52]);
        for (let i = butter.length - 1; i >= 0; i--) {
          const b = butter[i]; b.t += dt; if (b.t < 0) continue; if (b.t > b.life || (b.t > b.life - 2 && b.y < -40)) { butter.splice(i, 1); continue; }
          if (!b.to || b.at > b.stay || b.to.f && !flowers.includes(b.to.f)) { b.at = 0; b.stay = api.range(1.1, 2.4); const fl = flowers.filter(f => !f.hop && f.t > .3 && f.die < 0), an = [...crew, ...waits].filter(a => a && !a.j); if (fl.length && api.rand() < .62) b.to = { f: api.pick(fl) }; else if (an.length && api.rand() < .7) b.to = { a: api.pick(an), d: api.rand() < .5 ? -1 : 1 }; else b.to = { x: api.range(80, W - 80), y: api.range(400, 900) }; }
          let tx = b.to.x, ty = b.to.y; if (b.to.f) { tx = b.to.f.x; ty = b.to.f.y - 62 * b.to.f.s; } else if (b.to.a) { const a = b.to.a, k = S(a.y) * a.size, e = EAR[a.kind]; tx = a.x + e[0] * k * b.to.d; ty = a.y - a.z - a.lift - (e[1] + 10) * k; } if (b.t > b.life - 2) { tx = b.x + 200; ty = -200; }
          const dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy), near = d < 9; if (near) b.at += dt; const v = Math.min(230, d * 3.2), k = 1 - Math.exp(-dt * 5); b.vx = lerp(b.vx, d > 1 ? dx / d * v : 0, k); b.vy = lerp(b.vy, d > 1 ? dy / d * v : 0, k); b.rest = near ? 1 : 0; const fl = near ? 0 : Math.min(1, d / 60);
          b.x += (b.vx + Math.sin(b.t * 5 + b.p) * 46 * fl) * dt; b.y += (b.vy + Math.cos(b.t * 6.3 + b.p) * 60 * fl) * dt;
          for (const q of faces) { const ex = (b.x - q[0]) / q[2], ey = (b.y - q[1]) / q[3], r = Math.hypot(ex, ey); if (r < 1) { const n = r < .01 ? [0, -1] : [ex / r, ey / r]; b.x = q[0] + n[0] * q[2]; b.y = q[1] + n[1] * q[3]; } }
        }
      }
      function extras() { // 空をとぶもの。5回で1めぐりしたあとは、お客さまがふえる
        if (mk === 0 || mk === 4) for (let i = 0; i < 9; i++) { const f = flowers.length ? api.pick(flowers) : { x: 683, y: 700 }; newButter(f.x, f.y - 60, 10 + i * .3, i * .16); }
        if (mk === 2) for (let i = 0; i < 7; i++) flock.push({ x: -120 - Math.abs(i - 3) * 84, y: 150 + (i - 3) * 22, v: 175, p: i * .7, c: (i + pays) % 5 });
        const c = Math.floor((pays - 1) / 5); if (c && (mk % 2 === 0) === (c % 2 === 1)) for (let i = 0; i < 3; i++) guests.push({ k: 'balloon', x: 190 + i * 370, y: 420 + i * 60, ty: [96, 150, 82][i], vx: 13 + i * 3, vy: -70, t: 0, c: (i * 2 + pays) % 5 }); else if (c) guests.push({ k: 'whale', x: -330, y: 116, vx: 92, vy: 0, t: 0 });
      }
      const SPARK = [[1.55, 683, 250], [2.1, 664, 560], [1.9, 683, 236], [1.8, 683, 160], [2.1, 664, 520]], TUNE = [[5, 4, 3, 2, 3, 4, 5, -9, 7, 5, 4, 3, 4, 2, 0, -9], [0, 2, 5, 7, 5, 2, 3, -9, 1, 3, 5, 8, 7, 5, 4, -9], [7, 5, 7, 9, 8, 7, 5, -9, 4, 5, 7, 8, 7, 4, 2, -9]];

      /* 水浴びの小鳥 */
      function stepBird(dt) {
        if (!bird) { birdT -= dt; if (birdT < 0 && phase === 'play') { const free = PUD.filter(p => crew.every(a => Math.hypot(a.x - p.x, a.y - p.y) > p.rx + 90)); if (free.length) { const p = api.pick(free); bird = { tag: 'b', m: 'in', t: 0, p, x: W + 120, y: 60, z: 0, gx: p.x + p.rx * .2, gy: p.y - p.ry * .1, sx: W + 120, sy: 90, c: api.pick(['#58b4f0', '#ffb84d', '#ff9bb8']) }; } else birdT = 2; } return; }
        const b = bird; b.t += dt; if (b.m === 'in') { const u = clamp(b.t / 1.7, 0, 1); b.x = lerp(b.sx, b.gx, smooth(u)); const gy = lerp(b.gy - 420, b.gy, smooth(u)); b.y = b.gy; b.z = b.gy - gy + Math.sin(u * 9) * 8 * (1 - u); if (u >= 1) { b.m = 'bath'; b.t = 0; b.z = 0; splash(b.p, b.x, b.y, .3, null); } }
        else if (b.m === 'bath') { if (Math.floor(b.t * 2.2) !== Math.floor((b.t - dt) * 2.2) && b.t % 2.4 < 1.3) { ripple(b.p, b.x, b.y, .2); for (let i = 0; i < 7; i++) addDrop(b.x, b.y, 16, api.range(-120, 120), api.range(-40, 40), api.range(130, 260), 3.6, b.p.i, false); if (phase === 'play') sfx.fx('drop', { vol: .1, deg: 6 }); } if (b.t > 6 || crew.some(a => Math.hypot(a.x - b.x, a.y - b.y) < 170)) { b.m = 'out'; b.t = 0; b.sx = b.x; for (let i = 0; i < 3; i++) sfx.tone({ f: 1500 + i * 180, to: 1750 + i * 180, dur: .05, vol: .03, delay: i * .08, attack: .01 }); } }
        else { b.x = b.sx - b.t * b.t * 190 - b.t * 120; b.z = b.t * 210 + b.t * b.t * 130; if (b.t > 2.2) { bird = null; birdT = api.range(9, 15); } }
      }

      /* ================= 指 ================= */
      const hitAnimal = (x, y) => { let best = null, bd = 1; const chk = (a, k) => { if (!a) return; const s = S(a.y) * a.size, d = Math.hypot(x - a.x, (y - (a.y - a.z - 58 * s)) * .82) / (74 * s) * k; if (d < bd) { bd = d; best = a; } }; crew.forEach((a, i) => chk(a, i ? 1.05 : .84)); waits.forEach(a => chk(a, .92)); if (best && bd > .56 && pudAt(x, y, 1.02) && !pudAt(best.x, best.y, 1)) return null; return best; };
      const addPath = (x, y) => { x = clamp(x, AREA.x0, AREA.x1); y = clamp(y, AREA.y0, AREA.y1); const l = path[path.length - 1] || crew[0]; if (Math.hypot(l.x - x, l.y - y) < 9 || path.length > 420) return; path.push({ x, y }); };
      function touchFx(x, y) {
        const p = y > 400 ? pudAt(x, y, 1.02) : null; halo(x, y, y > 400 ? 58 : 46, y > 400 ? .62 : 1);
        if (p) { ripple(p, x, y, .4); p.e = Math.min(1.4, p.e + .2); for (let i = 0; i < 6; i++) addDrop(x, y, 3, api.range(-80, 80), api.range(-30, 30), api.range(130, 260), 4.4, p.i, false); sfx.fx('drop', { vol: .55, deg: p.i }); return; }
        for (let i = 0; i < 5; i++) motes.add({ x, y, vx: api.range(-120, 120), vy: api.range(-190, -60), g: 640, r: api.range(4, 6.5), kind: 'drop', color: '#c4ecff', life: .42 });
      }
      for (let k = 0; k < codes.length; k++) { const o = spotOf(k), v = codes[k]; if (o.where < 2) plantAt(o, v); else { grow(o.x, o.y, Math.floor(v / 25), Math.floor(v / 5) % 5, v % 5, o.s, -9); const f = flowers[flowers.length - 1]; f.keep = f.rang = true; f.where = 2; } }
      for (let n = 0; n < Math.min(past, MAXN); n++) for (const o of offstage(n)) plantAt(o, o.v);
      tuftTo = Math.min(gaps.length, Math.min(past, MAXN) * TUFT); while (tufts < tuftTo) tuft(gg, tufts++);
      for (let n = 0; n < Math.min(past, ORN.length); n++) { if (ORN[n].toys) ORN[n].toys(); else ORN[n].paint(gg); } for (let n = 1; n <= Math.min(past, MAXN); n++) archFlowers(n, j => archFlower(gg, j));
      return {
        update,
        down(p) {
          quiet = 0; ops++; pr.on = true; pr.x = p.x; pr.y = p.y; pr.t = 0; pr.drag = false; pr.done = false; pr.run = 0; pr.ox = pr.oy = 0; if (parade) { parade = false; path.length = 0; }
          const L = crew[0], a = hitAnimal(p.x, p.y); touchFx(p.x, p.y); if (phase === 'bloom' && mk === 3 && pt > .8 && pt < 9) launch(clamp(p.x, 120, W - 120), clamp(p.y, 110, 200), 150);
          if (a) { if (a === L) { pr.mode = 'lead'; a.sq.kick(4.2); sfx.fx('pop', { vol: .5 }); } else { lead(a); pr.mode = 'swap'; } pr.ox = crew[0].x - p.x; pr.oy = Math.max(crew[0].y, AREA.y0 + 20) - p.y; a.joy = Math.max(a.joy, 1); return; }
          if (Math.hypot(p.x - poro.x, p.y - poro.y + 70) < 92) { pr.mode = 'poro'; poro.joy = 1.6; poro.hop.kick(4.4); sfx.fx('giggle', { vol: .7 }); return; }
          for (const b of bushes) if (Math.abs(p.x - b.x) < b.w * .4 && p.y > b.y - b.h * .85 && p.y < b.y - (b.fg ? 0 : 20)) { shakeBush(b, 1.5); sfx.fx('rub', { vol: .5 }); sfx.fx('drop', { vol: .4, deg: 2, delay: .12 }); pr.mode = b.fg ? 'ground' : 'bush'; if (!b.fg) return; }
          if (p.y < 352) { pr.mode = 'sky'; for (const q of clouds) if (p.x > q.x && p.x < q.x + q.w && p.y > q.y - 10 && p.y < q.y + q.h) { q.sq.kick(3.4); for (let i = 0; i < 7; i++) motes.add({ x: q.x + q.w * api.range(.2, .8), y: q.y + q.h * .8, vy: 60, g: 420, r: 5.5, kind: 'drop', color: '#a9dcf8', life: .55, drag: 0 }); } sfx.fx('pop', { vol: .35, deg: 4 }); for (const a of waits) if (a) a.sq.kick(1.4); return; }
          pr.mode = 'ground'; if (!L.j) L.sq.kick(3.4); if (!pudAt(p.x, p.y)) sfx.fx('tick', { vol: .5, deg: 2 });
        },
        move(p) {
          if (!pr.on) return; quiet = 0; const L = crew[0];
          if (!pr.drag) { if (Math.hypot(p.x - pr.x, p.y - pr.y) < 20 || p.y < 340) return; pr.drag = true; path.length = 0; if (pr.mode !== 'lead' && pr.mode !== 'swap') { const sx = clamp(pr.x, AREA.x0, AREA.x1), sy = clamp(pr.y, AREA.y0, AREA.y1); if (!pr.done && Math.hypot(sx - L.x, sy - L.y) > 170) jump(L, sx, sy); else if (!pr.done) addPath(sx, sy); } p = { x: p.x, y: p.y, px: pr.x, py: pr.y }; }
          const d = Math.hypot(p.x - p.px, p.y - p.py), n = Math.max(1, Math.ceil(d / 12)); for (let i = 1; i <= n; i++) { pr.run += d / n; const k = Math.max(0, 1 - pr.run / 170); addPath(lerp(p.px, p.x, i / n) + pr.ox * k, lerp(p.py, p.y, i / n) + pr.oy * k); }
          const l = finger[finger.length - 1]; if (p.y > 400 && (!l || Math.hypot(l.x - p.x, l.y - p.y) > 26)) { finger.push({ x: p.x, y: p.y, t: 0 }); if (finger.length > 26) finger.shift(); const q = pudAt(p.x, p.y, .97); if (q) ripple(q, p.x, p.y, .16); }
        },
        up(p) {
          if (!pr.on) return; pr.on = false; const L = crew[0]; if (p.cancelled || pr.drag || pr.done) return;
          if (pr.mode === 'ground') { path.length = 0; jump(L, clamp(pr.x, AREA.x0, AREA.x1), clamp(pr.y, AREA.y0, AREA.y1)); }
          else if (pr.mode === 'lead') { path.length = 0; L.combo = T - (L.comboT || -9) < 1.5 ? Math.min(3, L.combo + 1) : 0; L.comboT = T; jump(L, clamp(L.x, AREA.x0, AREA.x1), clamp(L.y, AREA.y0, AREA.y1), 1.7 + L.combo * .55); sfx.fx('whoosh', { vol: .25, deg: L.combo * 2 }); }
        },
        hint() {
          if (phase === 'bloom' && pt < 4.6) return null; const L = crew[0], px = L.j ? L.j.x1 : L.x, py = L.j ? L.j.y1 : L.y, n = ops % 6, s = S(py);
          if ((n === 2 || n === 5) && phase === 'play') { const a = waits.find(q => q && !q.j); if (a) return { path: [[a.x, a.y - 52]], ms: 120 }; }
          let A = null, ad = 1e9; for (const p of PUD) { const d = Math.hypot(p.x - px, (p.y - py) * 1.3); if (d < ad) { ad = d; A = p; } }
          if (n === 4) { const far = PUD.filter(p => p !== A && Math.hypot(p.x - px, p.y - py) < 620); const q = far[ops % Math.max(1, far.length)]; if (q) return { path: [[q.x, q.y]], ms: 120 }; }
          const ia = PUD.indexOf(A), B = PUD[(ia + 1 + ops % 4) % 5], P = [[px, py - 46 * s]]; if (ad > 70) P.push([A.x, A.y]); else P.push([px + 24, py]);
          const dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy), w = (ops % 2 ? 1 : -1) * 105; for (const [t, k] of [[.3, .8], [.5, 1], [.72, .7]]) P.push([clamp(A.x + dx * t - dy / l * w * k, 90, 1276), clamp(A.y + dy * t + dx / l * w * k, 460, 944)]); P.push([B.x, B.y]);
          let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); return { path: P, ms: clamp(len / 430 * 1000, 800, 3000) };
        },
        state() { const L = crew[0]; return { phase, score: +score.toFixed(1), prints: prints.length, flowers: flowers.length, pays, crew: crew.map(a => a.kind), waits: waits.map(a => a ? a.kind : '-'), x: Math.round(L.x), y: Math.round(L.y), wet: +L.wet.toFixed(2), ink: [L.ca, L.cb], cloud: Math.round(clouds[0].x * 10), bird: bird ? bird.m : '-', sky: mk, a: +ma.toFixed(2), garden: codes.length, toys: toys.length, t: +T.toFixed(1) }; },
        draw(g, view) {
          /* 空 */
          g.drawImage(sky, BLEED.x, BLEED.y, BLEED.w, 420); if (glowUp > .02) api.glow(g, 280, -20, 620, '#fff3b8', glowUp * .8, false);
          for (const q of clouds) { g.save(); g.translate(q.x + q.w / 2, q.y + q.h); g.scale(1 + q.sq.v * .5, 1 - q.sq.v * .5); g.drawImage(q.c, -q.w / 2, -q.h, q.w, q.h); g.restore(); }
          const bowDraw = (al, k, sw) => { g.save(); g.globalAlpha *= al; if (sw < 1) { g.beginPath(); g.moveTo(RB.cx, RB.cy); g.arc(RB.cx, RB.cy, 900, Math.PI, Math.PI + smooth(sw) * Math.PI); g.closePath(); g.clip(); } g.translate(RB.cx, RB.cy); g.scale(k, k); g.drawImage(bow, RB.x - RB.cx, RB.y - RB.cy, RB.w, RB.h); g.restore(); };
          if (preA > .012) bowDraw(preA, 1, 1); if (bowA > .012) { bowDraw(bowA * .95, 1, bowSweep); if (pays > 5) bowDraw(bowA * .5, 1.17, bowSweep); if (bowSweep > 0 && bowSweep < 1) { const q = Math.PI * (1 + smooth(bowSweep)), hx = RB.cx + Math.cos(q) * 549, hy = RB.cy + Math.sin(q) * 549; api.glow(g, hx, hy, 130, '#fffbe6', .95, false); api.glow(g, hx, hy, 210, '#fff0b0', .5); } }
          if (ma > .012) drawMood(g); for (const q of guests) drawGuest(g, q);
          g.drawImage(scene, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
          for (const b of flock) birdArt(g, b.x, b.y, .92, INKS[b.c].fl, Math.sin(T * 13 + b.p), 1);
          for (const b of bushes) if (!b.fg) drawBush(g, b);
          g.drawImage(gard, GA.x, GA.y, GA.w, GA.h); for (const q of sprouts) { if (q.t < 0) continue; const u = clamp(q.t / .8, 0, 1), k = Math.max(.02, easeBack(u)); g.save(); g.translate(q.x, q.y); g.scale(k, k); g.translate(-q.x, -q.y); q.paint(g); g.restore(); }
          const M = MOOD[mk]; if (M && ma > .012) { g.save(); g.globalCompositeOperation = 'multiply'; const c = g.createLinearGradient(0, 178, 0, 222); c.addColorStop(0, alpha(M.ground, 0)); c.addColorStop(1, alpha(M.ground, ma)); g.fillStyle = c; g.fillRect(BLEED.x, 178, BLEED.w, BLEED.y + BLEED.h - 178); g.restore(); }
          if (lampA > .02) for (const [x, y] of LAMP) { const k = mk === 2 || mk === 3 ? ma : 0; api.glow(g, x, y, 56 + k * 74, '#ffcf6a', lampA * (.3 + k * .34 + Math.sin(T * 2 + x) * .04)); }
          for (const f of fws) drawFirework(g, f);
          /* 水たまり */
          for (const p of PUD) drawPuddle(g, p);
          /* 足跡 */
          const sa = phase === 'bloom' ? 1 - smooth(clamp((pt - .4) / 1.9, 0, 1)) : 1; g.save(); if (sa > 0) { g.globalAlpha *= sa; g.drawImage(stamp, PAD.x, PAD.y, PAD.w, PAD.h); g.globalAlpha /= sa; }
          for (const q of damps) { const a = Math.min(1, (3.6 - q.t) / 2.4) * Math.min(1, q.t * 12), c = Math.cos(q.a) * q.s, n = Math.sin(q.a) * q.s; g.save(); g.transform(c, n * .74, -n, c * .74, q.x, q.y); if (q.side < 0) g.scale(-1, 1); g.fillStyle = `rgba(80,116,168,${(a * .34).toFixed(3)})`; solePath(g); g.fill(); g.restore(); }
          for (const q of prints) if (!q.baked) { const u = clamp(q.t / .3, 0, 1); placePrint(g, q, u < 1 ? lerp(.45, 1, easeBack(u)) : 1, true, q.al * Math.min(1, u * 4)); } g.restore();
          for (const f of flowers) if (f.q && !f.hop && f.t < .2 && f.t > -.3) { const u = clamp((f.t + .3) / .5, 0, 1); api.glow(g, f.x, f.y - 4, 50 * f.q.s * u, '#fff6c8', u * .8, false); placePrint(g, f.q, 1 + Math.sin(u * Math.PI * .6) * .42, false, f.q.al * (1 - clamp(f.t / .2, 0, 1))); }
          for (const h of halos) { const q = h.r * (.3 + .7 * easeOut(h.t)); g.strokeStyle = `rgba(255,255,255,${(1 - h.t) * .95})`; g.lineWidth = Math.max(1, h.r * .13 * (1 - h.t)); g.beginPath(); g.ellipse(h.x, h.y, q, q * h.k, 0, 0, TAU); g.stroke(); }
          for (const f of finger) { const u = f.t / .7; g.fillStyle = `rgba(255,255,255,${.55 * (1 - u)})`; g.beginPath(); g.ellipse(f.x, f.y, 9 * (1 - u * .5), 6 * (1 - u * .5), 0, 0, TAU); g.fill(); }
          /* 立っているもの（奥から順に） */
          Z.length = 0; for (const f of flowers) if (f.t > 0) Z.push(f); for (const a of crew) Z.push(a); for (const a of waits) if (a) Z.push(a); for (const a of others) Z.push(a); for (const o of toys) Z.push(o); Z.push(poro); if (bird) Z.push(bird); if (lotus > .01) Z.push(LOTUS[0], LOTUS[1]); Z.sort((a, b) => a.y - b.y);
          for (const c of crowns) if (c.t >= 0 && !c.step && !c.f) crown(api, g, c.x, c.y, c.r, c.h, c.t, INKS[c.i].water, -1);
          const put = chain(); let run1 = false;
          for (const o of Z) { if (o.tag === 'f') { if (!run1) { g.save(); put.reset(); run1 = true; } drawFlower(g, o, put); continue; } if (run1) { g.restore(); run1 = false; } if (o.tag === 'a') drawAnimal(g, o, false); else if (o.tag === 'p') drawPoro(g); else if (o.tag === 't') drawToy(g, o); else if (o.tag === 'l') drawLotus(g, o.front); else drawBird(g, o); } if (run1) g.restore();
          g.drawImage(front, FR.x, FR.y, FR.w, FR.h);
          for (const c of crowns) if (c.t >= 0) { if (c.f) fountain(api, g, c.x, c.y, c.r, c.h, c.t, INKS[c.i].water); else crown(api, g, c.x, c.y, c.r, c.h, c.t, INKS[c.i].water, 1); }
          g.save(); put.reset(); for (const d of spray) { const q = Math.atan2(d.vy - d.vz, d.vx) + Math.PI / 2, c = Math.cos(q) * d.r / 11.5, n = Math.sin(q) * d.r / 11.5; put.to(g, c, n, -n, c, d.x, d.y - d.z); g.drawImage(DROP[d.c], -12, -20, 24, 34); } g.restore();
          g.save(); put.reset(); { const ga = g.globalAlpha; for (const q of pets) { const w = q.c === 5 ? 1.2 * Math.sin(Math.PI * clamp(q.t / q.life, 0, 1)) + .05 : q.r * (q.c === 6 ? 1.35 : 1), c = Math.cos(q.a) * w, n = Math.sin(q.a) * w, f = q.c === 5 ? 1.33 : .5 + .5 * Math.abs(Math.cos(q.t * 4 + q.a)); g.globalAlpha = ga * clamp((q.life - q.t) / .5, 0, 1); put.to(g, c, n, -n * f, c * f, q.x, q.y); g.drawImage(PETAL[q.c], -12, -9, 24, 18); } } g.restore();
          for (const b of butter) if (b.t > 0) { const f = b.rest ? .45 + .4 * Math.abs(Math.sin(b.t * 2.4 + b.p)) : .35 + .65 * Math.abs(Math.sin(b.t * 11 + b.p)), z = b.s * Math.min(1, b.t * 3); g.save(); g.globalAlpha *= clamp((b.life - b.t) / .8, 0, 1); g.translate(b.x, b.y); g.scale(z, z); g.rotate(clamp(b.vx / 500, -.4, .4)); for (const d of [-1, 1]) { g.fillStyle = INKS[b.c].fl; g.beginPath(); g.ellipse(d * 11 * f, -5, 12 * f, 11, d * .5, 0, TAU); g.ellipse(d * 8 * f, 8, 8 * f, 8, -d * .4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(d * 12 * f, -6, 5 * f, 5, 0, 0, TAU); g.fill(); } g.fillStyle = '#7a5a4c'; g.beginPath(); g.ellipse(0, 0, 2.6, 9, 0, 0, TAU); g.fill(); g.restore(); }
          if (drip) dropShape(api, g, drip.x, drip.y, 7, '#a9e0fb', 0); motes.draw(g); if (M && ma > .02) drawWeather(g);
          /* 手前 */
          g.save(); g.translate(1420, -40); g.rotate(Math.sin(T * .7) * .012); g.drawImage(branch, -410, -40, 640, 300); g.restore(); for (const b of bushes) if (b.fg) drawBush(g, b);
          if (M && M.edge && ma > .012) { g.save(); g.globalCompositeOperation = 'multiply'; const c = g.createRadialGradient(683, 640, 420, 683, 640, 1000); c.addColorStop(0, alpha(M.edge, 0)); c.addColorStop(.55, alpha(M.edge, ma)); c.addColorStop(1, alpha(M.edge, ma)); g.fillStyle = c; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.restore(); }
          if (glowUp > .02) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= glowUp * (.85 + Math.sin(T * .9) * .12); g.drawImage(beams, 0, -60, 1366, 960); g.restore(); }
        },
      };

      /* ================= 描く ================= */
      // 変形を続けてかけるための小道具（絵1枚につき transform 1回ですむ）
      function chain() { let a = 1, b = 0, c = 0, d = 1, e = 0, f = 0; return { reset() { a = d = 1; b = c = e = f = 0; }, to(g, A, B, C, D, E, F) { const q = a * d - b * c, ia = d / q, ib = -b / q, ic = -c / q, id = a / q, ie = (c * f - d * e) / q, jf = (b * e - a * f) / q; g.transform(ia * A + ic * B, ib * A + id * B, ia * C + ic * D, ib * C + id * D, ia * E + ic * F + ie, ib * E + id * F + jf); a = A; b = B; c = C; d = D; e = E; f = F; } }; }
      function drawMood(g) { // 空の色がかわる: 1=夕立 2=夕やけ 3=夜 4=桃色
        const M = MOOD[mk]; if (!M) return; g.save(); const c = g.createLinearGradient(0, 0, 0, 330); M.sky.forEach((q, i) => c.addColorStop(i / 3, q)); g.globalAlpha *= ma * .97; g.fillStyle = c; g.fillRect(BLEED.x, BLEED.y, BLEED.w, 420);
        if (mk === 1) for (let i = 0; i < 4; i++) g.drawImage(nimbus, -230 + i * 430 + Math.sin(T * .5 + i * 2) * 20, lerp(-270, -100 + (i % 2) * 36, ma), 560, 260);
        else if (mk === 2) { const y = sunY(); api.glow(g, 683, y, 420, '#fff0a0', .75, false); api.glow(g, 683, y, 760, '#ffb060', .5, false); const q = g.createRadialGradient(683, y - 20, 10, 683, y, 104); q.addColorStop(0, '#fffbe0'); q.addColorStop(.7, '#ffe07a'); q.addColorStop(1, '#ffb84e'); g.fillStyle = q; g.beginPath(); g.arc(683, y, 104, 0, TAU); g.fill(); }
        else if (mk === 3) g.drawImage(night, BLEED.x, -20, BLEED.w, 330);
        else if (mk === 4) for (let i = 0; i < 3; i++) api.glow(g, 260 + i * 430, 90 + (i % 2) * 60, 380, '#ffffff', .5, false);
        g.restore();
      }
      function sunY() { return 130 + 96 * (phase === 'bloom' ? smooth(clamp((pt - .3) / 7, 0, 1)) : pays % 5 === 2 ? 0 : 1); }
      function drawWeather(g) {
        if (mk === 1) { // 色とりどりの雨と、地面の輪
          g.save(); g.lineCap = 'round'; g.globalAlpha *= clamp((ma - .25) / .5, 0, 1); for (let c = 0; c < 5; c++) { g.strokeStyle = alpha(mix(INKS[c].water, '#ffffff', .3), .85); g.lineWidth = 4.2; g.beginPath(); for (let i = c; i < 100; i += 5) { const v = 1300 + i * 53 % 400, y = (T * v + i * 211) % 1260 - 130, x = i * 97.3 % 1720 - 170 - y * .16; g.moveTo(x, y); g.lineTo(x - 8, y + 48); } g.stroke(); }
          for (let b = 0; b < 3; b++) { g.strokeStyle = `rgba(255,255,255,${.75 - b * .24})`; g.lineWidth = 2.6 - b * .6; g.beginPath(); for (let i = 0; i < 27; i++) { const q = T * 1.7 + i * .37, n = Math.floor(q), u = q - n; if (Math.floor(u * 3) !== b) continue; const h = k => { const z = Math.sin(i * 12.9898 + n * 78.233 + k * 37.7) * 43758.5453; return z - Math.floor(z); }, x = h(1) * 1500 - 67, y = 440 + h(2) * 560, r = (6 + u * 26) * S(y); g.moveTo(x + r, y); g.ellipse(x, y, r, r * .4, 0, 0, TAU); } g.stroke(); } g.restore();
        } else if (mk === 2 || mk === 3) for (let i = 0; i < (mk === 2 ? 24 : 12); i++) { const p = PUD[i % 5], u = (T * .15 + i * .137) % 1, x = p.x + Math.sin(i * 5.1) * p.rx * .8 + Math.sin(T * .9 + i) * 20, y = p.y + Math.cos(i * 3.3) * p.ry * .6 - u * 240; api.glow(g, x, y, 30 + i % 4 * 6, i % 3 ? '#ffe08a' : '#fff6cc', ma * Math.sin(u * Math.PI)); }
      }
      function drawGuest(g, q) {
        g.save(); g.translate(q.x, q.y + Math.sin(q.t * 1.3 + q.x * .001) * 5); if (q.k === 'balloon') { g.rotate(Math.sin(q.t * .9 + q.c) * .05); const c = INKS[q.c].fl, r = 50; g.strokeStyle = '#a9744c'; g.lineWidth = 2.4; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(d * 22, 40); g.lineTo(d * 11, 74); } g.stroke(); for (let i = 0; i < 5; i++) { const a = -r + i * r * .4, b = a + r * .4; g.fillStyle = i % 2 ? '#fff8ec' : c; g.beginPath(); g.moveTo(0, -r * 1.05); g.bezierCurveTo(a * 1.35, -r * .95, a * 1.4, r * .2, a * .42, r * .92); g.lineTo(b * .42, r * .92); g.bezierCurveTo(b * 1.4, r * .2, b * 1.35, -r * .95, 0, -r * 1.05); g.fill(); } api.glow(g, -16, -24, 34, '#ffffff', .55, false); g.fillStyle = '#c98f5c'; rr(g, -13, 72, 26, 19, 5); g.fill(); api.ball(g, 0, 66, 9, '#ffe0b8', { shine: 0 }); }
        else { const f = Math.sin(q.t * 2) * 8; g.fillStyle = '#dcebfa'; g.beginPath(); g.moveTo(-150, 4); g.quadraticCurveTo(-190, -20 + f, -226, -52 + f); g.quadraticCurveTo(-196, -58 + f, -184, -36 + f); g.quadraticCurveTo(-176, -66 + f, -148, -60 + f); g.quadraticCurveTo(-150, -30, -120, -14); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(-160, 6); g.bezierCurveTo(-120, -20, -90, -96, 20, -96); g.bezierCurveTo(130, -96, 160, -30, 150, 14); g.bezierCurveTo(136, 62, 40, 70, -20, 60); g.bezierCurveTo(-80, 52, -130, 34, -160, 6); g.fill(); g.fillStyle = '#cfe2f6'; g.beginPath(); g.moveTo(148, 20); g.bezierCurveTo(136, 62, 40, 70, -20, 60); g.bezierCurveTo(-60, 54, -100, 42, -130, 26); g.quadraticCurveTo(20, 40, 148, 20); g.fill(); g.fillStyle = '#e4f0fb'; g.beginPath(); g.ellipse(6, 44, 34, 15, .5, 0, TAU); g.fill(); g.fillStyle = '#4a5a80'; g.beginPath(); g.arc(98, -14, 6, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,140,150,.45)'; g.beginPath(); g.ellipse(82, 6, 13, 8, 0, 0, TAU); g.fill(); g.strokeStyle = '#4a5a80'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.arc(118, -2, 12, .1 * Math.PI, .8 * Math.PI); g.stroke(); for (let i = 0; i < 5; i++) { const u = (q.t * 1.1 + i * .2) % 1, d = i - 2; g.fillStyle = `rgba(214,240,255,${1 - u})`; g.beginPath(); g.arc(20 + d * 22 * u, -100 - 60 * u + 70 * u * u, 8, 0, TAU); g.fill(); } }
        g.restore();
      }
      function drawFirework(g, f) {
        if (f.t < .5) { const u = easeOut(f.t / .5), x = lerp(f.x0, f.x, u), y = lerp(330, f.y, u); g.strokeStyle = 'rgba(255,240,190,.55)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(lerp(f.x0, f.x, Math.max(0, u - .16)), lerp(330, f.y, Math.max(0, u - .16))); g.lineTo(x, y); g.stroke(); api.glow(g, x, y, 24, '#fff3c0', 1); return; }
        const u = (f.t - .5) / 1.7, R0 = f.r * easeOut(Math.min(1, u * 1.7)), al = 1 - smooth(clamp((u - .45) / .55, 0, 1)), fall = 46 * u * u, c = tone(INKS[f.c].fl, .12), d = tone(INKS[f.d].fl, .3); if (al <= .01) return; if (u < .3) api.glow(g, f.x, f.y, f.r * 1.7, '#fff6da', (1 - u / .3) * .8); api.glow(g, f.x, f.y + fall, R0 * 1.5, INKS[f.c].fl, al * .5);
        g.save(); g.globalAlpha *= al; const P = (i, n, k) => { const a = i / n * TAU, s0 = SHAPE[f.k](a); return Array.isArray(s0) ? [f.x + s0[0] * R0 * k, f.y + s0[1] * R0 * k + fall] : [f.x + Math.sin(a) * R0 * s0 * k, f.y - Math.cos(a) * R0 * s0 * k + fall]; }, n = 28;
        if (f.k !== 2) { g.strokeStyle = alpha(c, .75); g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < n; i++) { const p = P(i, n, .62), q = P(i, n, .95); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.stroke(); }
        const r = 8.6 * (1 - u * .45); g.fillStyle = c; g.beginPath(); for (let i = 0; i < n; i++) { const p = P(i, n, 1); g.moveTo(p[0] + r, p[1]); g.arc(p[0], p[1], r, 0, TAU); } g.fill(); g.fillStyle = d; g.beginPath(); for (let i = 0; i < 14; i++) { const p = P(i + .5, 14, .52); g.moveTo(p[0] + r, p[1]); g.arc(p[0], p[1], r * .85, 0, TAU); } g.fill(); g.restore();
      }
      function drawLotus(g, fr) { // まんなかの水たまりから咲く大きなはす。動物が中に乗る
        const x = PUD[0].x, y = PUD[0].y + 26, u = lotus, o = .25 + .75 * smooth(clamp((u - .15) / .85, 0, 1)), art = LOT[Math.floor((pays - 1) / 5) % 3], pet = (a, l, w) => { const c = Math.cos(a), n = Math.sin(a); g.save(); g.transform(c * w * u, n * w * u, -n * l * u, c * l * u, x, y); g.drawImage(art, -75, -258, 150, 262); g.restore(); }, sw = Math.sin(T * 1.6) * .02;
        if (!fr) { g.fillStyle = `rgba(70,160,90,${.9 * u})`; g.beginPath(); g.ellipse(x, y + 6, 300 * u, 60 * u, 0, 0, TAU); g.fill(); api.glow(g, x, y - 130, 420 * u, '#fff3c0', .8 * u, false); for (const a of [1.5, 1.12, .74, .37, 0]) for (const d of a ? [-1, 1] : [1]) pet(d * a * o + sw, a > 1.4 ? 1.24 : 1.42 - a * .14, 1.3); for (const a of [.92, .55, .19]) for (const d of [-1, 1]) pet(d * a * o - sw, 1.1, 1.16); }
        else { for (const [a, l, w] of [[1.46, .95, .98], [1.02, .66, 1.1], [.52, .5, 1.16], [0, .43, 1.2]]) for (const d of a ? [-1, 1] : [1]) pet(d * a * o + sw, l, w); }
      }
      function drawToy(g, o) { const s = S(o.y) * (o.k ? .72 : .74), z = Math.sin(T * 2.2 + o.ph) * 2.4 + Math.abs(Math.sin(T * 9)) * (o.hop || 0) * 9, u = o.t < .6 ? Math.max(.02, easeBack(clamp(o.t / .6, 0, 1))) : 1, w = s * u; g.fillStyle = alpha(tone(o.p.C.deep, -.35), .32); g.beginPath(); g.ellipse(o.x, o.y + 3, 32 * w, 9 * w, 0, 0, TAU); g.fill(); g.save(); g.translate(o.x, o.y - z); g.rotate(Math.sin(T * 1.7 + o.ph) * .06 + clamp(o.vx / 900, -.2, .2)); if (o.k) { g.scale(w, w); g.drawImage(TOY[1], -50, -62, 100, 84); } else { g.scale(w * o.dir, w); g.drawImage(TOY[0], -42, -70, 84, 84); } g.restore(); }
      function drawBush(g, b) { g.save(); g.translate(b.x, b.y); g.rotate(Math.sin(T * .8 + b.ph) * .012 + b.sw.v * .5); g.drawImage(b.c, -b.w / 2 - M, -b.h - M, b.w + M * 2, b.h + M); g.restore(); }
      function drawPuddle(g, p) {
        g.save(); g.translate(p.x, p.y); g.clip(p.path); const n = 14, y0 = -p.ry * 1.24, hh = p.ry * 2.48 / n, amp = Math.min(16, 1.4 + p.e * 9), w = p.rx * 2.5, sx0 = (T * 11 + p.off) % 1024;
        for (let i = 0; i < n; i++) { const o = Math.sin(i * .95 + T * 2.6) * amp * (.4 + i / n); g.drawImage(p.tex, sx0 + 20 - o, i / n * 150, w + 8, 150 / n, -w / 2, y0 + i * hh, w + 8, hh + .8); }
        if (bowA > .1) { g.save(); g.globalAlpha *= bowA * .85; g.scale(1, -1); g.drawImage(bow, 60, 0, 1166, 400, -p.rx * 1.05, -p.ry * 1.1, p.rx * 2.1, p.ry * 2.1); g.restore(); }
        g.drawImage(p.tint, -p.w / 2, -p.h / 2, p.w, p.h);
        if (ma > .03 && mk > 1) { const c = ['#ffb84a', '#9fb4ff', '#ffd9ec'][mk - 2]; g.save(); g.scale(1, p.ry / p.rx); api.glow(g, 0, 0, p.rx * 1.5, c, ma * ([.9, .4, .5][mk - 2] + Math.sin(T * 1.7 + p.i) * .08)); if (mk === 2) api.glow(g, (683 - p.x) * .2, 0, p.rx * .7, '#fff2b0', ma * .8); if (mk === 3) for (const f of fws) { const u = (f.t - .5) / 1.7; if (u > 0) api.glow(g, clamp((f.x - p.x) * .3, -p.rx * .6, p.rx * .6), 0, p.rx * (.3 + .9 * easeOut(u)), INKS[f.c].fl, (1 - u) * .95); } g.restore(); }
        for (const L of [crew, others]) for (const a of L) if (Math.abs(a.x - p.x) < p.rx + 60 && a.y > p.y - p.ry * 1.5 && a.y < p.y + p.ry) { g.save(); g.translate(-p.x, -p.y); g.globalAlpha *= .42; drawAnimal(g, a, true); g.restore(); }
        g.lineCap = 'round'; for (const r of p.rip) { if (r.t < 0) continue; if (r.pow < .24) { const u = r.t / r.life, q = (12 + u * (60 + r.pow * 130)) * S(p.y) * .8; g.strokeStyle = `rgba(255,255,255,${((1 - u) * .6).toFixed(3)})`; g.lineWidth = 2.2 * (1 - u * .6); g.beginPath(); g.ellipse(r.x, r.y, q, q * .4, 0, 0, TAU); g.stroke(); continue; } const u = r.t / r.life, R0 = (12 + u * (60 + r.pow * 130)) * S(p.y) * .8, al = (1 - u) * Math.min(1, .35 + r.pow); for (let k = 0; k < 2; k++) { const q = R0 * (1 - k * .32); if (q < 5) continue; g.strokeStyle = `rgba(255,255,255,${(al * (k ? .55 : .9)).toFixed(3)})`; g.lineWidth = (1.4 + r.pow * 3.4) * (1 - u * .6); g.beginPath(); g.ellipse(r.x, r.y, q, q * .4, 0, 0, TAU); g.stroke(); if (k) continue; g.strokeStyle = alpha(tone(p.C.deep, -.3), al * .3); g.beginPath(); g.ellipse(r.x, r.y + 2.6, q * .95, q * .38, 0, 0, TAU); g.stroke(); } }
        g.fillStyle = alpha(tone(p.C.deep, -.45), .26); g.beginPath(); for (const f of p.petals) { const r = f.r * (f.k ? 1.1 : .92), y = f.y + Math.sin(T * 1.6 + f.s * 8) * 1.1; g.moveTo(f.x + 2 + r * .8, y + r * .3); g.ellipse(f.x + 2, y + r * .3, r * .8, r * .4, 0, 0, TAU); } g.fill();
        g.save(); const put = chain(); for (const f of p.petals) { const r = f.r * (f.k ? 1.1 : .92), y = f.y + Math.sin(T * 1.6 + f.s * 8) * 1.1, c = Math.cos(f.rot), n = Math.sin(f.rot); put.to(g, c, n * .62, -n, c * .62, f.x, y); g.drawImage(p.art[f.k], -r, -r, r * 2, r * 2); } g.restore();
        g.restore();
      }
      function drawFlower(g, f, put) {
        const u = easeBack(clamp(f.t / .5, 0, 1)), s = f.s * u * (f.die >= 0 ? clamp(f.die / .3, 0, 1) : 1); if (s < .02) return;
        const calm = f.hop ? 1 - clamp(f.hop.t, 0, 1) : f.set !== undefined ? 0 : 1, q = Math.sin(T * 1.5 + f.ph * 9) * .06 * calm + Math.sin(T * 24) * f.bump * .16 * (f.set !== undefined ? clamp(f.set * 3, 0, 1) : 1) + (wind ? Math.sin(T * 3 + f.ph * 7) * .05 * wind + .1 * wind * calm : 0), c = Math.cos(q), n = Math.sin(q), sy = s * (1 + (1 - clamp(f.t / .5, 0, 1)) * .25);
        put.to(g, c * s, n * s, -n * sy, c * sy, f.x, f.y - (f.z || 0)); g.drawImage(FL[f.type][f.ca], -55, -102, FW, FH); if (f.cb !== f.ca) g.drawImage(CORE[f.cb], -13, -71, 26, 26);
      }
      function umbrella(g, a, s, k = 1) { // 先頭のしるし。色は足の色（夕立では、みんながさす）
        const own = a === crew[0], col = a.wet > .05 ? INKS[a.ca].fl : own ? '#fff1c9' : tone(BOOT[a.kind], .25), c2 = a.wet > .05 ? INKS[a.cb].fl : own ? '#ffd98a' : '#fff6e6', open = (1 + (a.j ? .1 : 0)) * k; g.save(); g.scale(s, s); g.translate(24, -46); g.rotate(a.j ? .12 : .42 + Math.sin(T * 1.7 + a.seed) * .04 + Math.sin(a.ph) * .06 * a.walk); g.strokeStyle = '#b57e52'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, -92); g.stroke();
        g.translate(0, -70); g.scale(open, open); const r = 46; for (let i = 0; i < 4; i++) { const x0 = -r + i * r / 2, x1 = x0 + r / 2; g.fillStyle = i % 2 ? c2 : col; g.beginPath(); g.moveTo(0, -31); g.bezierCurveTo(x0 * .62, -30, x0 * 1.0, -12, x0, 8); g.quadraticCurveTo((x0 + x1) / 2, 0, x1, 8); g.bezierCurveTo(x1 * 1.0, -12, x1 * .62, -30, 0, -31); g.fill(); }
        const sh = g.createLinearGradient(-r, -30, r, 8); sh.addColorStop(0, 'rgba(255,255,255,.5)'); sh.addColorStop(.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(90,40,110,.24)'); g.fillStyle = sh; g.beginPath(); g.moveTo(-r, 8); g.bezierCurveTo(-r, -14, -r * .6, -31, 0, -31); g.bezierCurveTo(r * .6, -31, r, -14, r, 8); g.quadraticCurveTo(0, -2, -r, 8); g.fill(); g.fillStyle = '#ffd357'; g.beginPath(); g.arc(0, -33, 4, 0, TAU); g.fill(); g.restore();
      }
      function drawAnimal(g, a, mirror) {
        const s = S(a.y) * a.size, st = a.walk > .05 ? Math.sin(a.ph) * Math.min(1, a.walk * 1.2) : a.fid, hop = Math.abs(Math.sin(a.ph)) * 9 * s * a.walk, up = a.z + hop + (mirror ? 0 : a.lift), shake = a.shy > 0 ? Math.sin(a.shy * 46) * .05 * a.shy : 0;
        if (!mirror && ma > .1 && mk === 2) api.shadow(g, a.x + (a.x - 683) * .05, a.y + 34 * s, 27 * s, 56 * s, .34 * ma * (1 - Math.min(.7, a.z / 200)));   // 夕日のながい影
        if (!mirror && a.lift < 8) api.shadow(g, a.x + 4, a.y + 1, (38 - Math.min(16, a.z * .05)) * s, 12 * s, .42 * (1 - Math.min(.55, a.z / 420)));
        g.save(); if (mirror) { g.translate(a.x + Math.sin(T * 5) * 1.6, a.y + up); g.scale(1, -.86); } else g.translate(a.x, a.y - up); g.rotate(a.lean.v + st * .035 + shake); g.scale(1 + a.sq.v * .8, 1 - a.sq.v);
        if (a === crew[0]) umbrella(g, a, s); else if (a.ub > .05 && !mirror) umbrella(g, a, s, a.ub);
        const j = a.j ? clamp(a.z / (60 * s), 0, 1) : 0; api.friend(g, a.kind, { x: 0, y: -9 * s, s, lookX: a.lx, lookY: a.ly, joy: Math.max(Math.min(1, a.joy), j * .9), blink: (T + a.seed) % 4.1 < .13, step: st, t: T + a.seed, arm: a.stretch > .02 ? a.stretch : undefined });
        const b = bootOf(a.kind), z = s * .98; for (const d of [-1, 1]) { const X = d * (12.5 + j * 3) * s, Y = -(Math.max(0, d * st) * 11 + (j ? (d > 0 ? 5 : 0) * j : 0)) * s; g.drawImage(b, X - 18 * z, Y - 32 * z, 36 * z, 36 * z); if (a.wet > .03) { const ga = g.globalAlpha; g.globalAlpha = ga * Math.min(.92, a.wet * 1.1); g.drawImage(WET[d > 0 ? a.ca : a.cb], X - 15 * z, Y - 10.6 * z, 30 * z, 12 * z); g.globalAlpha = ga; } }
        g.restore();
        if (!mirror && !a.j && a.lift < 8) { const p = pudAt(a.x, a.y, .97); if (p) { g.fillStyle = alpha(mix(p.C.water, p.C.deep, .3), .6); g.beginPath(); g.ellipse(a.x, a.y + 1 * s, 30 * s, 6.5 * s, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.ellipse(a.x, a.y - 1 * s, (31 + Math.sin(T * 4) * 2) * s, 8 * s, 0, 0, TAU); g.stroke(); } }
      }
      function drawPoro(g) { const s = 1.24, h = Math.max(0, poro.hop.v) * 120; api.shadow(g, poro.x + 3, poro.y, 50, 14, .4 * (1 - Math.min(.5, h / 160))); api.buddy(g, { x: poro.x, y: poro.y - h, s, lookX: poro.lx, lookY: poro.ly, joy: Math.min(1, poro.joy), blink: T % 3.7 < .13, t: T, step: poro.joy > .5 ? Math.sin(T * 12) * .6 : T % 11 > 8.6 ? Math.sin(T * 8) * .7 : 0, tilt: Math.sin(T * 1.1) * .015 }); }
      function birdArt(g, x, y, s, c, f, dir) { // dir 1=右向き。f は羽の上下
        g.save(); g.translate(x, y); g.scale(dir * s, s); g.fillStyle = tone(c, -.16); g.beginPath(); g.moveTo(-16, -16); g.lineTo(-40, -24); g.lineTo(-37, -11); g.lineTo(-14, -7); g.fill(); api.ball(g, 0, -20, 20, c, { shine: 0 }); api.ball(g, 14, -35, 14, c, { shine: 0 });
        g.fillStyle = '#fff6e6'; g.beginPath(); g.ellipse(7, -14, 12, 11, -.4, 0, TAU); g.fill(); g.fillStyle = '#f59b3c'; g.beginPath(); g.moveTo(26, -39); g.lineTo(38, -34); g.lineTo(26, -30); g.fill(); g.fillStyle = '#3f2b2a'; g.beginPath(); g.arc(18, -38, 2.8, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(17.2, -39, 1, 0, TAU); g.fill(); g.fillStyle = 'rgba(244,120,106,.45)'; g.beginPath(); g.arc(12, -31, 3.4, 0, TAU); g.fill();
        g.fillStyle = tone(c, -.22); g.beginPath(); g.moveTo(8, -25); g.quadraticCurveTo(-4, -28 - f * 40, -24, -20 - f * 42); g.quadraticCurveTo(-18, -8, 0, -13); g.fill(); g.fillStyle = tone(c, .3); g.beginPath(); g.moveTo(4, -23); g.quadraticCurveTo(-5, -26 - f * 32, -19, -20 - f * 34); g.quadraticCurveTo(-13, -12, 0, -16); g.fill(); g.restore();
      }
      function drawBird(g, b) { const s = S(b.y) * 1.08, fly = b.m !== 'bath', wash = !fly && b.t % 2.4 < 1.3, f = fly ? Math.sin(b.t * 24) : wash ? Math.sin(b.t * 34) * .7 : 0; if (b.z < 220) api.shadow(g, b.x, b.y + 2, 26 * s, 8 * s, .28 * (1 - b.z / 260)); birdArt(g, b.x, b.y - b.z - (fly ? 0 : Math.abs(f) * 4), s, b.c, f, wash && b.t % 4.8 > 2.4 ? 1 : -1); }
    },

    /* ---- おうちの窓 ---- */
    thumb(g, t, k) {
      const c = g.createLinearGradient(0, 0, 0, 90); c.addColorStop(0, '#8fd3f7'); c.addColorStop(1, '#e6f7fb'); g.fillStyle = c; g.fillRect(0, 0, 300, 210);
      ['#ff8b93', '#ffc060', '#ffe66e', '#8edc90', '#74c4f2', '#b79af0'].forEach((q, i) => { g.strokeStyle = q; g.globalAlpha = .85; g.lineWidth = 7.5; g.beginPath(); g.arc(150, 150, 142 - i * 7, Math.PI, TAU); g.stroke(); }); g.globalAlpha = 1;
      k.cloud(g, 42 + Math.sin(t * .4) * 8, 46, .42);
      for (const [y, r, c] of [[84, 27, '#8fd79a'], [96, 24, '#63b96c']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { g.moveTo(i * 44 + r - 4, y); g.arc(i * 44 - 4 + (r === 24 ? 20 : 0), y, r, 0, TAU); } g.fill(); }
      const f = g.createLinearGradient(0, 98, 0, 210); f.addColorStop(0, '#8fb092'); f.addColorStop(1, '#769480'); g.fillStyle = f; g.fillRect(0, 98, 300, 112);
      for (const [q, pts] of [['#dfe5ee', [[-10, 101, 66, 25], [128, 101, 62, 25], [262, 101, 60, 25], [214, 164, 62, 46], [-20, 130, 60, 32]]], ['#f3eadc', [[60, 101, 64, 25], [194, 101, 64, 25], [44, 130, 70, 32], [268, 130, 50, 32], [-8, 166, 66, 48], [280, 166, 40, 48]]], ['#e9dfe8', [[62, 166, 74, 48], [140, 166, 70, 48]]]]) { g.fillStyle = k.tone(q, -.22); g.beginPath(); for (const [x, y, w, h] of pts) g.roundRect ? g.roundRect(x, y + 3, w, h, 11) : g.rect(x, y + 3, w, h); g.fill(); g.fillStyle = q; g.beginPath(); for (const [x, y, w, h] of pts) g.roundRect ? g.roundRect(x, y, w, h, 11) : g.rect(x, y, w, h); g.fill(); }
      const T0 = 1.8, q = t % T0, z = q < 1 ? Math.sin(q * Math.PI) * 52 : 0, u = (q - 1) / .62, sq = q > 1 ? Math.exp(-(q - 1) * 7) * .16 : 0;
      g.fillStyle = 'rgba(66,84,140,.28)'; g.beginPath(); g.ellipse(176, 151, 107, 40, 0, 0, TAU); g.fill(); const wg = g.createLinearGradient(0, 118, 0, 186); wg.addColorStop(0, '#3f9ce0'); wg.addColorStop(1, '#a4e0fc'); g.fillStyle = wg; g.beginPath(); g.ellipse(176, 151, 99, 34, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); const cx = Math.sin(t * .4) * 6; for (const [x, y, r] of [[118, 146, 13], [134, 149, 17], [150, 146, 12], [214, 166, 14], [232, 164, 17], [248, 161, 10]]) { g.moveTo(x + cx + r, y); g.ellipse(x + cx, y, r, r * .42, 0, 0, TAU); } g.fill();
      if (u > 0 && u < 1.2) { g.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - u / 1.2)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(176, 152, 34 + u * 48, 12 + u * 16, 0, 0, TAU); g.stroke(); }
      g.save(); g.translate(172, 156 - z); g.scale(1 + sq, 1 - sq); bootSide(k, g, 20, -5, .92, '#ffbe1f', 0); bootSide(k, g, -18, 4, .98, '#ffd02e', 0); g.restore();
      if (u > 0 && u < 1) { crown(k, g, 176, 154, 66, 60, u, '#7fd0f8', 1); for (let i = 0; i < 5; i++) { const a = i / 4 * Math.PI, d = 30 + u * 86; dropShape(k, g, 176 + Math.cos(a) * d, 138 - Math.sin(a) * d * .7 - 40 * u + 96 * u * u, 6, '#c9efff', 0); } }
      ['#ff5f9e', '#ffac0c', '#4fb82f', '#8a62e8'].forEach((q2, i) => { const e = Math.max(0, Math.sin(t * 2.2 - i * .8)) * .16; g.save(); g.translate(30 + i * 40, 186 + (i % 2) * 11 - i * 2); g.scale(.62 + e, .5 + e); g.rotate(1.35); g.fillStyle = q2; solePath(g); g.fill(); g.fillStyle = k.tone(q2, .8); g.beginPath(); for (const [x, y, a, b] of [[0, -8, 8, 6.4], [-8.4, -18, 3, 4], [-2.9, -23, 3, 4.2], [3.3, -23, 3, 4.2], [8.6, -18, 3, 4]]) { g.moveTo(x + a, y); g.ellipse(x, y, a, b, 0, 0, TAU); } g.rect(-5, 19, 10, 3); g.rect(-5, 25.5, 10, 3); g.fill(); g.restore(); });
    },
    /* ---- おみやげ ---- */
    gift(g, t, k) {
      const w = Math.sin(t * 2.4) * .03; bootSide(k, g, 10, -4, .86, '#ffb81c', .05 + w); bootSide(k, g, -14, 0, .92, '#ffd23a', -.04 - w);
      const d = (t * .7) % 1; dropShape(k, g, -40, -70 + d * 6, 6.5, '#7fd0f8', .2); dropShape(k, g, 42, -62 - Math.sin(t * 2) * 3, 5.5, '#8fd8fa', -.2); dropShape(k, g, -30, -18, 4.6, '#dff6ff', 0); dropShape(k, g, 0, -34 + d * 5, 4.2, '#dff6ff', 0);
    },
  });
})();
