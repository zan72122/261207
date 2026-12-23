// 01 雨上がりの水たまりで足跡スタンプ
// なぞった道を長ぐつの動物が歩き、水たまりの色でぬれた足が、動物ごとの形の跡を残す。跡がたまると花の道と虹になる。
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
  // 原点に足跡を1つ。かかと=ca からゆび=cb へ色がうつる。rich ならぬれた縁とつやまで描く（焼くとき用）
  function print(k, g, kind, ca, cb, rich) {
    const P = PRINT[kind] || PRINT.cat; let c = ca, e = k.tone(ca, -.2);
    if (cb !== ca) { c = g.createLinearGradient(0, 14, 0, -16); c.addColorStop(0, ca); c.addColorStop(.42, ca); c.addColorStop(.86, cb); c.addColorStop(1, cb); e = g.createLinearGradient(0, 14, 0, -16); e.addColorStop(.42, k.tone(ca, -.2)); e.addColorStop(.86, k.tone(cb, -.2)); }
    if (rich) { g.lineJoin = 'round'; g.strokeStyle = e; g.lineWidth = 2.6; for (const q of [0, 1]) { printPart(g, P, q); g.stroke(); } }
    g.fillStyle = c; for (const q of [0, 1]) { printPart(g, P, q); if (P.web && !q) { g.save(); g.globalAlpha *= .6; g.fill(); g.restore(); } else g.fill(); }
    if (rich) { // ぬれたつや: ゆび先と足のうらに小さな照り
      g.fillStyle = 'rgba(255,255,255,.2)'; g.beginPath(); if (P.pad) { g.moveTo(8, 5); g.ellipse(0, 5, 8, 6.5, 0, 0, TAU); } for (const q of P.e) if (q[2] > 9 || P.nail && q[5]) { g.moveTo(q[0] + q[2] * .7, q[1]); g.ellipse(q[0], q[1] + (P.nail && q[5] ? -q[3] * .12 : q[3] * .1), q[2] * .66, q[3] * .62, q[4], 0, TAU); } g.fill();
      g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); for (const q of P.e) { const w = Math.min(q[2], q[3]); if (w < 4.4) continue; g.moveTo(q[0], q[1] - q[3] * .3); g.ellipse(q[0] - q[2] * .4, q[1] - q[3] * .52, w * .17, w * .1, -.5, 0, TAU); } g.fill();
    }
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

  TOYBOX.room({
    id: '01', slug: 'ashiato', accent: '#5fb7e5',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, easeOut, easeBack, mix, alpha, tone, rr, sfx } = api;
      const rnd = api.mulberry(2601), R = (a, b) => a + (b - a) * rnd();   // 絵を焼くとき専用の乱数
      const S = y => 1.3 * (y + 420) / 1100;                                 // 奥ほど小さい
      const AREA = { x0: 70, x1: 1296, y0: 446, y1: 958 }, NEED = 42;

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
          const v = Q[Math.floor(rnd() * Q.length)]; if (rnd() < .4) nubs.push(v);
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
      const placePrint = (g, q, k, rich, al) => { g.save(); g.translate(q.x, q.y); g.globalAlpha *= al; g.scale(q.s * k, q.s * k * .74); if (q.kind) { g.rotate(q.a); print(api, g, q.kind, INKS[q.ca].ink, INKS[q.cb].ink, rich); } else { const c = INKS[q.ca].ink, k0 = q.r; for (const z of rich ? [1, 0] : [0]) { g.fillStyle = z ? tone(c, -.2) : c; const e = z * 1.3; g.beginPath(); for (let i = 0; i < 6; i++) { const w = q.a + i * 1.05, d = i ? k0 * (.72 + .5 * Math.sin(q.a * 7 + i * 2.7)) : 0, r = (i ? k0 * (.36 + .16 * Math.sin(q.a * 3 + i * 4)) : k0 * .86) + e; g.moveTo(Math.cos(w) * d * 1.3 + r, Math.sin(w) * d); g.arc(Math.cos(w) * d * 1.3, Math.sin(w) * d, r, 0, TAU); } g.fill(); } g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-k0 * .3, -k0 * .35, k0 * .26, k0 * .17, -.5, 0, TAU); g.fill(); } g.restore(); };
      const bake = q => { sg.save(); sg.translate(-PAD.x, -PAD.y); placePrint(sg, q, 1, true, q.al); sg.restore(); q.baked = true; };

      /* ================= 登場人物 ================= */
      let T = 0; const SLOT = [548, 683, 818], DECK = 384;
      const queue = ['frog', 'bear', 'pig', 'penguin', 'fox', 'panda', 'sheep', 'mouse'];
      let serial = 0;
      const animal = (kind, x, y, mode) => ({ tag: 'a', kind, x, y, mode, n: serial, seed: (serial++ * 1.37) % 7, z: 0, ph: 0, walk: 0, sp: 0, dx: .8, dy: .4, sq: api.spring(0, 260, 11), lean: api.spring(0, 120, 12), lx: 0, ly: 0, joy: 0, wet: 0, ca: 0, cb: 0, same: 0, j: null, nj: null, cd: 0, shy: 0, fid: 0, combo: 0, size: SIZE[kind] || 1, slot: -1, tx: x, ty: y });
      const crew = [animal('bunny', 470, 716, 'crew')], waits = ['elephant', 'cat', 'duck'].map((k, i) => { const a = animal(k, SLOT[i], DECK, 'wait'); a.slot = i; return a; }), others = [];
      const poro = { tag: 'p', x: 1262, y: 676, hop: api.spring(0, 150, 9), joy: 0, lx: 0, ly: 0 };
      const trail = [], path = [];
      const prints = [], damps = [], flowers = [], crowns = [], spray = [], butter = [], flock = [];
      const motes = api.motes(190), finger = [], Z = [], halos = [], halo = (x, y, r, k = .62) => { if (halos.length > 40) halos.shift(); halos.push({ x, y, r, k, t: 0 }); };
      let phase = 'play', pt = 0, score = 0, pays = 0, preA = 0, bowA = 0, bowSweep = 0, ops = 0, lastNote = -1, run = 0, sparked = false, parade = false, glowUp = 0;
      let dripT = 1.2, drip = null, birdT = 7, bird = null, twT = 0, quiet = 0;
      const pr = { on: false, x: 0, y: 0, t: 0, drag: false, mode: '', ox: 0, oy: 0, run: 0, done: false };
      sfx.ambience('birds', .55);

      const pets = [], petal = (c, x, y, vx, vy, gr, life) => { if (pets.length > 110) pets.shift(); pets.push({ c, x, y, vx, vy, g: gr, life, t: 0, r: api.range(.8, 1.25), a: api.range(0, 6), w: api.range(-3.5, 3.5) }); };
      const say = (inst, deg, vol, gap = .06) => { if (T - lastNote < gap) return; lastNote = T; sfx.note(inst, deg, { vol }); };
      const ripple = (p, x, y, pow, delay = 0) => { if (p.rip.length > 9) p.rip.shift(); p.rip.push({ x: x - p.x, y: y - p.y, t: -delay, life: .9 + pow * .9, pow }); };
      const addDrop = (x, y, z, vx, vy, vz, r, c, stain) => { if (spray.length < 150) spray.push({ x, y, z, vx, vy, vz, r, c, stain }); };

      // ばしゃん。pow 0..1.3
      function splash(p, x, y, pow, who, step) {
        const s = S(y); p.e = Math.min(1.6, p.e + pow * .8); ripple(p, x, y, pow); if (pow > .3) ripple(p, x, y, pow * .8, .12); if (pow > .6) ripple(p, x, y, pow * .7, .26);
        crowns.push(step ? { x, y, r: (17 + pow * 26) * s, h: (20 + pow * 56) * s, t: 0, life: .3 + pow * .16, i: p.i } : { x, y, r: (40 + pow * 26) * s, h: (26 + pow * 92) * s, t: 0, life: .4 + pow * .28, i: p.i }); if (crowns.length > 9) crowns.shift();
        const n = Math.round(4 + pow * 24); for (let i = 0; i < n; i++) { const q = i / n * TAU + api.range(-.2, .2), v = api.range(.35, 1) * (90 + pow * 250) * s; addDrop(x + Math.cos(q) * 18 * s, y + Math.sin(q) * 8 * s, 6, Math.cos(q) * v, Math.sin(q) * v * .55, api.range(.6, 1) * (190 + pow * 330) * s, api.range(4, 8.5) * s * (.8 + pow * .3), p.i, pow > .5 && i % 3 === 0); }
        for (const f of p.petals) { const dx = f.x + p.x - x, dy = (f.y + p.y - y) * 2, d = Math.hypot(dx, dy) + 20; const k = pow * 5200 / d; f.vx += dx / d * k; f.vy += dy / d * k * .5; }
        sfx.fx('splash', { vol: .3 + pow * .95, deg: 4 - pow * 6 });
        if (pow > .55) { const rad = (150 + pow * 130) * s; for (const L of [crew, waits]) for (const a of L) if (a && a !== who && Math.hypot(a.x - x, (a.y - y) * 1.5) < rad) { a.shy = .8; a.sq.kick(2.4); a.joy = Math.max(a.joy, .9); } if (Math.hypot(poro.x - x, poro.y - y) < rad * 1.2) { poro.hop.kick(3); poro.joy = 1.4; } for (const b of bushes) if (Math.hypot(b.x - x, b.y - 60 - y) < rad * 1.6) shakeBush(b, .6); if (pow > .8) sfx.fx('giggle', { vol: .5, delay: .18 }); }
      }
      function shakeBush(b, k) { b.sw.kick(k * (rand1() < .5 ? -1 : 1) * 1.1); for (let i = 0; i < 6 * k + 2; i++) motes.add({ x: b.x + api.range(-120, 120), y: b.y - api.range(110, 210), vx: api.range(-40, 40), vy: api.range(-60, 20), g: 620, drag: .1, r: api.range(4, 7), kind: 'drop', color: '#c9efff', life: api.range(.5, .8) }); }
      const rand1 = () => api.rand();

      function gain(v) { if (phase !== 'play') return; score += v; if (score >= NEED) startBloom(); }
      function wetten(a, p) { if (a.ca !== p.i || a.wet < .05) { a.cb = a.wet > .2 ? a.ca : p.i; a.ca = p.i; a.same = 0; } else if (++a.same > 5) a.cb = a.ca; a.wet = 1; }
      // 足が1歩ついた
      function foot(a, side, big) {
        const s = S(a.y) * a.size, lead = a === crew[0], lat = side * (big ? 25 : 15) * s, fx = a.x - a.dy * lat, fy = a.y + a.dx * lat * .7, p = pudAt(a.x, a.y, .97);
        for (const f of flowers) if (f.t > .3 && Math.abs(f.x - fx) < 34 && Math.abs(f.y - fy) < 24) { if (f.bump < .3) { petal(f.ca, f.x, f.y - 40 * f.s, api.range(-60, 60), -90, 90, 1.3); say('musicbox', 5 + (f.ca * 2) % 7, .06); } f.bump = 1; }
        if (p) { wetten(a, p); if (!big) { const v = clamp(.16 + a.sp / 1900, .16, .5); splash(p, fx, fy, v, a, true); if (lead) say(VOICE[a.kind], [0, 2, 3, 4, 1][p.i] + (side > 0 ? 5 : 3), .09); } return; }
        if (phase === 'bloom' && pt > .9) { if (flowers.length < 170 && !flowers.some(f => Math.abs(f.x - fx) < 30 && Math.abs(f.y - fy) < 22)) { const c = run++ % 5; grow(fx, fy, FTYPE[a.kind], c, (c + 2) % 5, .7 * s, 0); } if (lead) say('musicbox', 3 + run % 8, .08); return; }
        const ang = Math.atan2(a.dy / .66, a.dx) + Math.PI / 2 + side * .1;
        if (a.wet > .05) {
          const q = { x: fx, y: fy, a: ang, kind: a.kind, ca: a.ca, cb: a.cb, s: s * (big ? 1.02 : .9), al: .26 + .6 * Math.pow(a.wet, .7), t: 0, baked: false }; if (prints.length < 150) { prints.push(q); gain(big ? 1.6 : lead ? 1 : .55); }
          a.wet = Math.max(0, a.wet - (big ? .1 : .07)); if (lead || big) say(VOICE[a.kind], 9 - Math.round((fy - AREA.y0) / (AREA.y1 - AREA.y0) * 8) + (side > 0 ? 1 : 0), lead ? .11 : .06);
          if (a.wet > .5) for (let i = 0; i < 2; i++) motes.add({ x: fx, y: fy, vx: api.range(-70, 70), vy: api.range(-110, -50), g: 520, r: 3.6, kind: 'drop', color: INKS[a.ca].water, life: .3 });
        } else { if (damps.length > 22) damps.shift(); damps.push({ x: fx, y: fy, a: ang, kind: a.kind, s: s * .96, t: 0 }); if (lead) sfx.fx('tick', { vol: .35, deg: side }); }
      }

      function jump(a, x, y, k = 1) {
        if (a.j) { a.nj = { x, y, k }; return; }
        const d = Math.hypot(x - a.x, y - a.y); a.j = { x0: a.x, y0: a.y, x1: x, y1: y, t: -.05, dur: clamp(.36 + d / 1700, .36, .78) * (k > 1 ? 1 + (k - 1) * .35 : 1), h: (54 + d * .2) * k * S((y + a.y) / 2) }; a.walk = 0;
        if (d > 12) { a.dx = (x - a.x) / d; a.dy = (y - a.y) / d; } a.sq.v = Math.max(a.sq.v, .12);
      }
      function land(a) {
        const j = a.j; a.j = null; a.z = 0; const s = S(a.y), p = pudAt(a.x, a.y, .97), pow = clamp((j.h / s - 40) / 135, .3, 1.25); a.sq.v = .1; a.sq.kick(3.2 + pow * 2); a.ph = 0;
        if (a === crew[0]) { const n = Math.max(1, Math.round(Math.hypot(j.x1 - j.x0, j.y1 - j.y0) / 10)); for (let i = 1; i <= n; i++) pushTrail(lerp(j.x0, j.x1, i / n), lerp(j.y0, j.y1, i / n), true); }
        if (p) { wetten(a, p); a.joy = 1.5; splash(p, a.x, a.y, a === crew[0] ? pow : pow * .7, a); if (a === crew[0]) sfx.note('bell', [0, 2, 3, 4, 1][p.i] + 5, { vol: .07, delay: .05 }); }
        else if (a.mode === 'crew') { foot(a, -1, true); foot(a, 1, true); halo(a.x, a.y, 62 * s); sfx.fx('thud', { vol: .22, deg: a.kind === 'elephant' ? -4 : 3 }); }
        else sfx.fx('thud', { vol: .1, deg: 4 });
        if (a.nj) { const q = a.nj; a.nj = null; jump(a, q.x, q.y, q.k); }
      }
      function pushTrail(x, y, force) { const l = trail[trail.length - 1]; if (!force && l && Math.hypot(l.x - x, l.y - y) < 10) return; trail.push({ x, y }); if (trail.length > 130) trail.shift(); }
      function advance(a, tx, ty, dist) { // tx,ty へ dist だけ歩く。足が半周するごとに1歩
        const d = Math.hypot(tx - a.x, ty - a.y); if (d < .01) return 0; const m = Math.min(d, dist), ux = (tx - a.x) / d, uy = (ty - a.y) / d; a.x += ux * m; a.y += uy * m; a.dx = lerp(a.dx, ux, .3); a.dy = lerp(a.dy, uy, .3); const l = Math.hypot(a.dx, a.dy) || 1; a.dx /= l; a.dy /= l;
        const stride = (39 + clamp(a.sp, 0, 1000) * .078) * S(a.y) * (a.size > 1.05 ? 1.12 : 1), k0 = Math.floor(a.ph / Math.PI); a.ph += m / stride * Math.PI; const k1 = Math.floor(a.ph / Math.PI); if (k1 !== k0) { foot(a, k1 % 2 ? 1 : -1, false); a.sq.kick(.55); } return m;
      }
      const stop = a => { a.sq.kick(.9); const p = pudAt(a.x, a.y, .97); if (p && (a.ca !== p.i || a.wet < .5)) foot(a, 1, false); };
      function lead(a) { // a が先頭になる
        const i = crew.indexOf(a); if (i === 0) return; if (i > 0) crew.splice(i, 1); else { waits[a.slot] = null; a.slot = -1; a.mode = 'crew'; } crew.unshift(a); trail.length = 0; path.length = 0; trail.push({ x: a.x, y: Math.max(a.y, AREA.y0) }); crew.forEach((c, k) => { c.cd = k * .12; }); a.joy = 1; sfx.note(VOICE[a.kind], 4, { vol: .14 }); sfx.note(VOICE[a.kind], 7, { vol: .14, delay: .1 });
        if (a.y < AREA.y0 - 6) jump(a, a.x, AREA.y0 + 22, 1.1); else a.sq.kick(4);
      }
      const newAnimal = (slot, from) => { const k = queue.shift(), a = animal(k, from < 0 ? -90 : W + 90, 432, 'come'); a.slot = slot; a.cd = .3 + slot * .35; others.push(a); return a; };

      function grow(x, y, type, ca, cb, s, delay, q) { flowers.push({ tag: 'f', x, y, type, ca, cb, s, s1: s, t: -delay, q: q || null, bump: 0, ph: x * .013 + y * .021, die: -1, keep: false, rang: false }); }
      function startBloom() {
        phase = 'bloom'; pt = 0; bowSweep = 0; bowA = 0; sparked = false; pays++; parade = false; run = 0; sg.clearRect(0, 0, PAD.w, PAD.h); const n = prints.length;
        prints.forEach((q, i) => grow(q.x, q.y + 4, q.kind ? FTYPE[q.kind] : (q.ca + pays) % 5, q.ca, q.cb, (q.kind ? .78 : .3 + q.r * .018) * q.s, .35 + i / n * 1.9, q));
        prints.forEach((q, i) => { if (!q.kind || flowers.length > 118) return; const d = i % 2 ? 1 : -1, x = q.x + (Math.cos(q.a) * 38 * d + api.range(-12, 12)) * q.s, y = q.y + (Math.sin(q.a) * 26 * d + api.range(-8, 8)) * q.s; if (y > 440 && y < 990) grow(x, y, (i * 3 + pays) % 5, q.cb === q.ca ? (q.ca + 1 + i % 4) % 5 : q.cb, q.ca, api.range(.36, .5) * q.s, .6 + i / n * 1.9); }); prints.length = 0;
        sfx.fx('whoosh', { vol: .4 }); for (let i = 0; i < 4; i++) sfx.note('pad', [0, 2, 3, 5][i], { vol: .09, delay: .2 + i * .25, dur: 3.4 });
      }
      function endBloom() {
        phase = 'play'; pt = 0; score = 0; let kept = flowers.filter(f => f.keep), left = 14; const order = flowers.slice().sort((a, b) => Math.hypot(b.x - 672, (b.y - 690) * 1.4) - Math.hypot(a.x - 672, (a.y - 690) * 1.4));
        for (const f of order) { if (f.keep || f.die >= 0) continue; if (left > 0 && !pudAt(f.x, f.y, 1.12) && f.x > 60 && f.x < W - 60 && !(f.y < 480 && f.x > 420 && f.x < 950) && kept.every(o => Math.hypot(o.x - f.x, (o.y - f.y) * 1.5) > 104)) { f.keep = true; f.s1 = Math.min(f.s, .62 * S(f.y)); kept.push(f); left--; } else f.die = api.range(0, 2.8); }
        for (let i = 0; i < kept.length - 40; i++) { kept[i].keep = false; kept[i].die = api.range(0, 2.8); }
        const gone = crew.splice(1); gone.forEach((a, i) => { a.mode = 'leave'; a.cd = i * .25; a.j = null; a.z = 0; a.tx = i % 2 ? W + 110 : -110; a.joy = 2; others.push(a); queue.push(a.kind); });
        if (!gone.length) { const i = pays % 3, a = waits[i]; if (a) { waits[i] = null; a.mode = 'leave'; a.cd = 0; a.tx = i === 0 ? -110 : W + 110; others.push(a); queue.push(a.kind); } }
        for (let i = 0; i < 3; i++) if (!waits[i] && !others.some(o => o.mode === 'come' && o.slot === i)) newAnimal(i, i === 0 ? -1 : 1);
      }

      /* ================= うごき ================= */
      function lookTo(a, x, y, dt) { const s = S(a.y), k = 1 - Math.exp(-dt * 9); a.lx = lerp(a.lx, clamp((x - a.x) / 220, -1, 1), k); a.ly = lerp(a.ly, clamp((y - (a.y - 70 * s)) / 220, -1, 1), k); }
      function stepAnimal(a, dt) {
        if (a.walk < .03 && !a.j) a.ph = Math.round(a.ph / Math.PI) * Math.PI; a.sq.step(dt); a.lean.to = a.j ? clamp(a.dx * .12, -.14, .14) : a.walk > .1 ? clamp(a.dx * a.sp / 5200, -.16, .16) : 0; a.lean.step(dt); a.joy = Math.max(0, a.joy - dt * 1.1); a.shy = Math.max(0, a.shy - dt); a.cd = Math.max(0, a.cd - dt);
        if (a.j) { const j = a.j; j.t += dt; if (j.t > 0) { const u = Math.min(1, j.t / j.dur); a.x = lerp(j.x0, j.x1, u); a.y = lerp(j.y0, j.y1, u); a.z = 4 * j.h * u * (1 - u); a.sq.v = lerp(a.sq.v, -.11 * (1 - Math.abs(u * 2 - 1)) - .02, .35); a.sq.vel *= .8; if (u >= 1) land(a); } }
      }
      function update(dt) {
        T += dt; pt += dt; quiet += dt; const L = crew[0];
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
          if (a.j) continue; const D = Math.hypot(tx - a.x, ty - a.y);
          if (D > 175 && a.cd <= 0) { const u = Math.min(1, 330 / D); jump(a, lerp(a.x, tx, u), lerp(a.y, ty, u)); a.cd = .12; a.walk = 0; }
          else if (D > (a.walk > .2 ? 5 : 24)) { a.sp = lerp(a.sp, clamp(D * 5, 90, 900), 1 - Math.exp(-dt * 10)); advance(a, tx, ty, a.sp * dt); a.walk = lerp(a.walk, 1, .2); } else { if (a.walk > .3 && a.sp) stop(a); a.sp = 0; a.walk = lerp(a.walk, 0, .16); }
        }
        /* 待つ子・行き来する子 */
        for (let i = others.length - 1; i >= 0; i--) { const a = others[i]; stepAnimal(a, dt); lookTo(a, a.mode === 'come' ? L.x : a.tx, a.mode === 'come' ? L.y : a.y - 60, dt); if (a.j || a.cd > 0) continue;
          if (a.mode === 'leave') { if (Math.abs(a.x - a.tx) < 6) { others.splice(i, 1); continue; } jump(a, a.x + clamp(a.tx - a.x, -210, 210), clamp(lerp(a.y, 446, .5), 440, AREA.y1)); a.cd = .03; }
          else if (Math.abs(a.x - SLOT[a.slot]) < 4 && Math.abs(a.y - DECK) < 4) { others.splice(i, 1); a.mode = 'wait'; waits[a.slot] = a; a.joy = 1.2; }
          else { const D = SLOT[a.slot] - a.x; if (Math.abs(D) < 200) jump(a, SLOT[a.slot], DECK, 1.1); else jump(a, a.x + clamp(D, -200, 200), 446); a.cd = .04; } }
        for (const a of waits) if (a) { stepAnimal(a, dt); const c = (T + a.seed * 2) % 9; a.fid = c < 2.4 ? Math.sin(c * 7.8) * .9 : 0; a.stretch = c > 5 && c < 6.4 ? Math.sin((c - 5) / 1.4 * Math.PI) : 0; if (quiet > 3 && phase === 'play' && !a.j) { const w = (T + a.slot * 2.3) % 7; if (w < 1.5) a.stretch = .8 + Math.sin(w * 13) * .2; else if (w < 1.5 + dt * 1.5 && a.cd <= 0) { jump(a, a.x, a.y, .55); a.cd = 1; } } if (phase === 'bloom' && pt > 1 && !a.j) { a.joy = 1; if (a.cd <= 0) { jump(a, a.x, a.y, .7); a.cd = .5 + a.slot * .1; } } lookTo(a, pr.on ? pr.x : L.x, pr.on ? pr.y : L.y - 40, dt); }
        for (const a of crew) { const wasJ = a.j; stepAnimal(a, dt); if (pr.on && a === L && !pr.drag) lookTo(a, pr.x, pr.y, dt); else if (a.walk > .2 || wasJ) lookTo(a, a.x + a.dx * 200, a.y - 60 + a.dy * 160, dt); else lookTo(a, a.x + Math.sin(T * .7 + a.seed) * 90, a.y - 40, dt); if (phase === 'bloom' && pt > .8) a.joy = Math.max(a.joy, 1); a.fid = a.walk < .05 && !a.j ? ((T + a.seed) % 7 < 1.2 ? Math.sin((T + a.seed) * 9) * .7 : 0) : 0; }
        poro.hop.step(dt); poro.joy = Math.max(0, poro.joy - dt); poro.lx = lerp(poro.lx, clamp((L.x - poro.x) / 260, -1, 1), .1); poro.ly = lerp(poro.ly, clamp((L.y - poro.y) / 260, -1, 1), .1);
        /* 足跡 */
        for (const q of prints) if (!q.baked) { q.t += dt; if (q.t > .34 && phase === 'play') bake(q); } for (let i = damps.length - 1; i >= 0; i--) { damps[i].t += dt; if (damps[i].t > 3.6) damps.splice(i, 1); }
        /* ごほうび */
        if (phase === 'bloom') {
          if (pt > 1.1 && !parade && !sparked && !pr.on && !path.length && !L.j) startParade();
          if (pt > 1.55 && !sparked) { sparked = true; poro.joy = 8.6; poro.hop.kick(4); api.spark(683, 250); sfx.fx('cheer', { vol: .8 }); extras(); }
          if (sparked && pt < 7 && (Math.floor(pt * 9) !== Math.floor((pt - dt) * 9))) { const f = flowers.length ? api.pick(flowers) : null; if (f && f.t > .3) if (api.rand() < .8) petal(f.ca, f.x, f.y - 40, api.range(-30, 60), api.range(-150, -70), 22, api.range(2, 3.4)); else motes.add({ x: f.x, y: f.y - 40, vx: api.range(-30, 60), vy: api.range(-150, -70), g: 22, drag: .3, r: 9, kind: 'spark', color: INKS[f.ca].fl, life: api.range(1.6, 2.6) }); }
          if (sparked && pt < 9.6 && pt > 3 && !parade && !pr.on && !path.length && quiet > 1.2) crew.forEach((a, i) => { if (!a.j && a.cd <= 0 && a.walk < .1) { jump(a, a.x, a.y, .85); a.cd = .62 + i * .03; } });
          if (poro.joy > .5 && Math.abs(poro.hop.v) < .05 && api.rand() < .06) poro.hop.kick(3.2);
          if (pt > 10.4) endBloom();
        }
        preA = lerp(preA, phase === 'play' ? .26 * Math.max(0, score / NEED - .3) / .7 : pt > 2.4 ? 0 : preA, 1 - Math.exp(-dt * .8));
        if (phase === 'bloom') { bowSweep = Math.min(1, bowSweep + (pt > .7 ? dt / 1.6 : 0)); bowA = lerp(bowA, 1, 1 - Math.exp(-dt * 3)); } else { bowA *= Math.exp(-dt * .22); if (bowA < .03) bowA = 0; }
        glowUp = lerp(glowUp, phase === 'bloom' && pt > .8 ? 1 : 0, 1 - Math.exp(-dt * 1.6));
        for (let i = flowers.length - 1; i >= 0; i--) { const f = flowers[i]; f.t += dt; f.bump = Math.max(0, f.bump - dt * 1.4); if (f.keep) f.s = lerp(f.s, f.s1, .03); if (f.t > 0 && !f.rang) { f.rang = true; if (f.q) { say('musicbox', 2 + (i % 11), .1, .075); if (i % 2 === 0) { petal(f.ca, f.x, f.y - 24, api.range(-90, 90), api.range(-190, -80), 160, api.range(.7, 1.2)); motes.add({ x: f.x, y: f.y - 24, vx: api.range(-90, 90), vy: api.range(-190, -80), g: 160, r: api.range(6, 9), kind: 'spark', color: '#fff2b0', life: api.range(.7, 1.2), spin: 4 }); } } } if (f.die >= 0) { f.die -= dt; if (f.die < 0) { for (let k = 0; k < 2; k++) petal(f.ca, f.x, f.y - 44 * f.s, api.range(10, 90), api.range(-90, -30), 16, api.range(1.6, 2.6)); flowers.splice(i, 1); } } }
        for (let i = butter.length - 1; i >= 0; i--) { const b = butter[i]; b.t += dt; if (b.tour !== undefined) { const u = b.tour + b.t * .32, tx = 683 + Math.cos(u) * 520, ty = 560 + Math.sin(u * 1.7) * 190; b.x += (tx - b.x) * dt * .9 + Math.sin(b.t * 5) * 40 * dt; b.y += (ty - b.y) * dt * .9 + Math.cos(b.t * 6) * 70 * dt; if (b.t > 26) butter.splice(i, 1); continue; } b.x += (Math.sin(b.t * 1.3 + b.p) * 90 + b.v) * dt; b.y += (Math.cos(b.t * 1.9 + b.p) * 70 - 26) * dt; if (b.t > 9 || b.x > W + 200 || b.x < -200) butter.splice(i, 1); }
        for (let i = flock.length - 1; i >= 0; i--) { const b = flock[i]; b.x += b.v * dt; b.y += Math.sin(T * 2 + b.p) * 12 * dt; if (b.x > W + 260) flock.splice(i, 1); }
        /* 水 */
        for (const p of PUD) { p.e *= Math.exp(-dt * 1.5); for (let i = p.rip.length - 1; i >= 0; i--) { p.rip[i].t += dt; if (p.rip[i].t > p.rip[i].life) p.rip.splice(i, 1); } for (const f of p.petals) { const k = Math.exp(-dt * 1.8); f.vx = f.vx * k + Math.sin(T * .5 + f.s * 9) * 5 * dt; f.vy = f.vy * k + Math.cos(T * .43 + f.s * 7) * 2.4 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vx * .012 * dt + Math.sin(T * .6 + f.s * 5) * .1 * dt; const d = depth(p, p.x + f.x, p.y + f.y); if (d > .84) { f.x *= .84 / d; f.y *= .84 / d; f.vx *= -.3; f.vy *= -.3; } } }
        for (let i = crowns.length - 1; i >= 0; i--) { crowns[i].t += dt / crowns[i].life; if (crowns[i].t >= 1) crowns.splice(i, 1); }
        for (let i = spray.length - 1; i >= 0; i--) { const d = spray[i]; d.vz -= 1050 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.z > 0) continue; spray.splice(i, 1); const p = pudAt(d.x, d.y, .98); if (p) { ripple(p, d.x, d.y, .12); continue; }
          if (d.stain && phase === 'play' && prints.length < 150 && d.x > 40 && d.x < W - 40 && d.y > AREA.y0 - 26 && d.y < H - 20) { prints.push({ x: d.x, y: d.y, a: api.range(0, 6), kind: '', ca: d.c, cb: d.c, s: S(d.y), r: api.range(7, 12), al: .85, t: 0, baked: false }); gain(.4); } else halo(d.x, d.y, 11); }
        /* 放置のときの景色 */
        if (quiet > 6 && phase === 'play' && !butter.length) butter.push({ x: api.rand() < .5 ? -40 : W + 40, y: api.range(420, 640), t: 0, p: api.range(0, 6), v: 0, c: Math.floor(api.range(0, 5)), s: 1.1, tour: api.range(0, TAU) });
        for (const q of clouds) { q.x += q.v * dt; if (q.x > W + 260) q.x = -640; q.sq.step(dt); } for (const b of bushes) { b.sw.step(dt); }
        dripT -= dt; if (dripT < 0) { dripT = api.range(1.6, 3.6); drip = { x: 1046 + api.range(-30, 60), y: 178, v: 0, ty: api.range(516, 562) }; } if (drip) { drip.v += 900 * dt; drip.y += drip.v * dt; if (drip.y > drip.ty) { ripple(PUD[2], drip.x, drip.ty, .34); for (let i = 0; i < 4; i++) addDrop(drip.x, drip.ty, 2, api.range(-60, 60), api.range(-24, 24), api.range(120, 210), 3.6, 2, false); sfx.fx('drop', { vol: .22, deg: 3 }); drip = null; } }
        twT -= dt; if (twT < 0) { twT = .32; const p = api.pick(PUD), q = api.range(0, TAU), d = api.range(.3, .8); motes.add({ x: p.x + Math.cos(q) * p.rx * d, y: p.y + Math.sin(q) * p.ry * d, r: api.range(7, 12), kind: 'spark', color: '#ffffff', life: .8 }); }
        stepBird(dt); motes.update(dt);
        for (let i = pets.length - 1; i >= 0; i--) { const q = pets[i]; q.t += dt; if (q.t > q.life) { pets.splice(i, 1); continue; } const k = Math.exp(-.35 * dt); q.vx *= k; q.vy = q.vy * k + q.g * dt; q.x += (q.vx + Math.sin(q.t * 3 + q.a) * 50) * dt; q.y += q.vy * dt; q.a += q.w * dt; }
      }
      function startParade() { // まんなかの水たまりのまわりを、花の輪を咲かせながら行進。さいごは手前にならぶ
        parade = true; path.length = 0; const L = crew[0], cx = 668, cy = 690, rx = 282, ry = 168, a0 = Math.atan2((L.y - cy) / ry, (L.x - cx) / rx), dir = pays % 2 ? 1 : -1; let sweep = dir > 0 ? Math.PI / 2 - a0 : a0 - Math.PI / 2; while (sweep < 4.6) sweep += TAU;
        const n = Math.ceil(sweep / .16); for (let i = 0; i <= n; i++) { const q = a0 + dir * sweep * i / n; path.push({ x: clamp(cx + Math.cos(q) * rx, AREA.x0, AREA.x1), y: clamp(cy + Math.sin(q) * ry, AREA.y0, AREA.y1) }); }
      }
      function extras() { const k = (pays - 1) % 3; if (k !== 1) for (let i = 0; i < 9; i++) { const f = flowers.length ? api.pick(flowers) : { x: 683, y: 700 }; butter.push({ x: f.x, y: f.y - 50, t: -i * .16, p: api.range(0, 6), v: api.range(-50, 50), c: i % 5, s: api.range(.8, 1.25) }); } if (k !== 0) for (let i = 0; i < 7; i++) flock.push({ x: -120 - Math.abs(i - 3) * 84, y: 168 + (i - 3) * 25, v: 175, p: i * .7, c: i % 5 }); }

      /* 水浴びの小鳥 */
      function stepBird(dt) {
        if (!bird) { birdT -= dt; if (birdT < 0 && phase === 'play') { const free = PUD.filter(p => crew.every(a => Math.hypot(a.x - p.x, a.y - p.y) > p.rx + 90)); if (free.length) { const p = api.pick(free); bird = { tag: 'b', m: 'in', t: 0, p, x: W + 120, y: 60, z: 0, gx: p.x + p.rx * .2, gy: p.y - p.ry * .1, sx: W + 120, sy: 90, c: api.pick(['#58b4f0', '#ffb84d', '#ff9bb8']) }; } else birdT = 2; } return; }
        const b = bird; b.t += dt; if (b.m === 'in') { const u = clamp(b.t / 1.7, 0, 1); b.x = lerp(b.sx, b.gx, smooth(u)); const gy = lerp(b.gy - 420, b.gy, smooth(u)); b.y = b.gy; b.z = b.gy - gy + Math.sin(u * 9) * 8 * (1 - u); if (u >= 1) { b.m = 'bath'; b.t = 0; b.z = 0; splash(b.p, b.x, b.y, .3, null); } }
        else if (b.m === 'bath') { if (Math.floor(b.t * 2.2) !== Math.floor((b.t - dt) * 2.2) && b.t % 2.4 < 1.3) { ripple(b.p, b.x, b.y, .2); for (let i = 0; i < 7; i++) addDrop(b.x, b.y, 16, api.range(-120, 120), api.range(-40, 40), api.range(130, 260), 3.6, b.p.i, false); if (phase === 'play') sfx.fx('drop', { vol: .1, deg: 6 }); } if (b.t > 6 || crew.some(a => Math.hypot(a.x - b.x, a.y - b.y) < 170)) { b.m = 'out'; b.t = 0; b.sx = b.x; for (let i = 0; i < 3; i++) sfx.tone({ f: 1500 + i * 180, to: 1750 + i * 180, dur: .05, vol: .03, delay: i * .08, attack: .01 }); } }
        else { b.x = b.sx - b.t * b.t * 190 - b.t * 120; b.z = b.t * 210 + b.t * b.t * 130; if (b.t > 2.2) { bird = null; birdT = api.range(9, 15); } }
      }

      /* ================= 指 ================= */
      const hitAnimal = (x, y) => { let best = null, bd = 1; const chk = (a, k) => { if (!a) return; const s = S(a.y) * a.size, d = Math.hypot(x - a.x, (y - (a.y - a.z - 58 * s)) * .82) / (74 * s) * k; if (d < bd) { bd = d; best = a; } }; crew.forEach((a, i) => chk(a, i ? 1.05 : .84)); waits.forEach(a => chk(a, .92)); return best; };
      const addPath = (x, y) => { x = clamp(x, AREA.x0, AREA.x1); y = clamp(y, AREA.y0, AREA.y1); const l = path[path.length - 1] || crew[0]; if (Math.hypot(l.x - x, l.y - y) < 9 || path.length > 420) return; path.push({ x, y }); };
      function touchFx(x, y) {
        const p = y > 400 ? pudAt(x, y, 1.02) : null; halo(x, y, y > 400 ? 58 : 46, y > 400 ? .62 : 1);
        if (p) { ripple(p, x, y, .4); p.e = Math.min(1.4, p.e + .2); for (let i = 0; i < 6; i++) addDrop(x, y, 3, api.range(-80, 80), api.range(-30, 30), api.range(130, 260), 4.4, p.i, false); sfx.fx('drop', { vol: .55, deg: p.i }); return; }
        for (let i = 0; i < 5; i++) motes.add({ x, y, vx: api.range(-120, 120), vy: api.range(-190, -60), g: 640, r: api.range(4, 6.5), kind: 'drop', color: '#c4ecff', life: .42 });
      }
      return {
        update,
        down(p) {
          quiet = 0; ops++; pr.on = true; pr.x = p.x; pr.y = p.y; pr.t = 0; pr.drag = false; pr.done = false; pr.run = 0; pr.ox = pr.oy = 0; if (parade) { parade = false; path.length = 0; }
          const L = crew[0], a = hitAnimal(p.x, p.y); touchFx(p.x, p.y);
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
        state() { const L = crew[0]; return { phase, score: +score.toFixed(1), prints: prints.length, flowers: flowers.length, pays, crew: crew.map(a => a.kind), waits: waits.map(a => a ? a.kind : '-'), x: Math.round(L.x), y: Math.round(L.y), wet: +L.wet.toFixed(2), ink: [L.ca, L.cb], cloud: Math.round(clouds[0].x * 10), bird: bird ? bird.m : '-', t: +T.toFixed(1) }; },
        draw(g, view) {
          /* 空 */
          g.drawImage(sky, BLEED.x, BLEED.y, BLEED.w, 420); if (glowUp > .02) api.glow(g, 280, -20, 620, '#fff3b8', glowUp * .8, false);
          for (const q of clouds) { g.save(); g.translate(q.x + q.w / 2, q.y + q.h); g.scale(1 + q.sq.v * .5, 1 - q.sq.v * .5); g.drawImage(q.c, -q.w / 2, -q.h, q.w, q.h); g.restore(); }
          const bowDraw = (al, k, sw) => { g.save(); g.globalAlpha *= al; if (sw < 1) { g.beginPath(); g.moveTo(RB.cx, RB.cy); g.arc(RB.cx, RB.cy, 900, Math.PI, Math.PI + smooth(sw) * Math.PI); g.closePath(); g.clip(); } g.translate(RB.cx, RB.cy); g.scale(k, k); g.drawImage(bow, RB.x - RB.cx, RB.y - RB.cy, RB.w, RB.h); g.restore(); };
          if (preA > .012) bowDraw(preA, 1, 1); if (bowA > .012) { bowDraw(bowA * .95, 1, bowSweep); if (pays % 3 === 2) bowDraw(bowA * .5, 1.17, bowSweep); if (bowSweep > 0 && bowSweep < 1) { const q = Math.PI * (1 + smooth(bowSweep)), hx = RB.cx + Math.cos(q) * 549, hy = RB.cy + Math.sin(q) * 549; api.glow(g, hx, hy, 130, '#fffbe6', .95, false); api.glow(g, hx, hy, 210, '#fff0b0', .5); } }
          g.drawImage(scene, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
          for (const b of flock) birdArt(g, b.x, b.y, .92, INKS[b.c].fl, Math.sin(T * 13 + b.p), 1);
          for (const b of bushes) if (!b.fg) drawBush(g, b);
          /* 水たまり */
          for (const p of PUD) drawPuddle(g, p);
          /* 足跡 */
          g.save(); g.drawImage(stamp, PAD.x, PAD.y, PAD.w, PAD.h);
          for (const q of damps) { const a = Math.min(1, (3.6 - q.t) / 2.4) * Math.min(1, q.t * 12); g.save(); g.translate(q.x, q.y); g.globalAlpha *= a * .3; g.scale(q.s, q.s * .74); g.rotate(q.a); print(api, g, q.kind, '#5b7fae', '#5b7fae', false); g.restore(); }
          for (const q of prints) if (!q.baked) { const u = clamp(q.t / .3, 0, 1); placePrint(g, q, u < 1 ? lerp(.45, 1, easeBack(u)) : 1, true, q.al * Math.min(1, u * 4)); } g.restore();
          for (const f of flowers) if (f.q && f.t < .2) { const u = clamp((f.t + .3) / .5, 0, 1); if (u > .3) api.glow(g, f.x, f.y - 4, 46 * f.q.s * u, '#fff6c8', u * .8, false); placePrint(g, f.q, 1 + Math.sin(u * Math.PI * .6) * .42, false, f.q.al * (1 - clamp(f.t / .2, 0, 1))); }
          for (const h of halos) { const q = h.r * (.3 + .7 * easeOut(h.t)); g.strokeStyle = `rgba(255,255,255,${(1 - h.t) * .95})`; g.lineWidth = Math.max(1, h.r * .13 * (1 - h.t)); g.beginPath(); g.ellipse(h.x, h.y, q, q * h.k, 0, 0, TAU); g.stroke(); }
          for (const f of finger) { const u = f.t / .7; g.fillStyle = `rgba(255,255,255,${.55 * (1 - u)})`; g.beginPath(); g.ellipse(f.x, f.y, 9 * (1 - u * .5), 6 * (1 - u * .5), 0, 0, TAU); g.fill(); }
          /* 立っているもの（奥から順に） */
          Z.length = 0; for (const f of flowers) if (f.t > 0) Z.push(f); for (const a of crew) Z.push(a); for (const a of waits) if (a) Z.push(a); for (const a of others) Z.push(a); Z.push(poro); if (bird) Z.push(bird); Z.sort((a, b) => a.y - b.y);
          for (const c of crowns) crown(api, g, c.x, c.y, c.r, c.h, c.t, INKS[c.i].water, -1);
          for (const o of Z) { if (o.tag === 'f') drawFlower(g, o); else if (o.tag === 'a') drawAnimal(g, o, false); else if (o.tag === 'p') drawPoro(g); else drawBird(g, o); }
          for (const c of crowns) crown(api, g, c.x, c.y, c.r, c.h, c.t, INKS[c.i].water, 1);
          for (const d of spray) { const q = Math.atan2(d.vy - d.vz, d.vx) + Math.PI / 2, c = Math.cos(q) * d.r / 11.5, n = Math.sin(q) * d.r / 11.5; g.save(); g.transform(c, n, -n, c, d.x, d.y - d.z); g.drawImage(DROP[d.c], -12, -20, 24, 34); g.restore(); }
          for (const q of pets) { const c = Math.cos(q.a) * q.r, n = Math.sin(q.a) * q.r, f = .5 + .5 * Math.abs(Math.cos(q.t * 4 + q.a)); g.save(); g.globalAlpha *= clamp((q.life - q.t) / .5, 0, 1); g.transform(c, n, -n * f, c * f, q.x, q.y); g.drawImage(PETAL[q.c], -12, -9, 24, 18); g.restore(); }
          for (const b of butter) if (b.t > 0) { const f = .35 + .65 * Math.abs(Math.sin(b.t * 11 + b.p)); g.save(); g.translate(b.x, b.y); g.scale(b.s * Math.min(1, b.t * 3), b.s * Math.min(1, b.t * 3)); g.rotate(Math.sin(b.t + b.p) * .3); g.globalAlpha *= clamp((b.tour !== undefined ? 26 : 9) - b.t, 0, 1); for (const d of [-1, 1]) { g.fillStyle = INKS[b.c].fl; g.beginPath(); g.ellipse(d * 11 * f, -5, 12 * f, 11, d * .5, 0, TAU); g.ellipse(d * 8 * f, 8, 8 * f, 8, -d * .4, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(d * 12 * f, -6, 5 * f, 5, 0, 0, TAU); g.fill(); } g.fillStyle = '#7a5a4c'; g.beginPath(); g.ellipse(0, 0, 2.6, 9, 0, 0, TAU); g.fill(); g.restore(); }
          if (drip) dropShape(api, g, drip.x, drip.y, 7, '#a9e0fb', 0); motes.draw(g);
          /* 手前 */
          g.save(); g.translate(1420, -40); g.rotate(Math.sin(T * .7) * .012); g.drawImage(branch, -410, -40, 640, 300); g.restore(); for (const b of bushes) if (b.fg) drawBush(g, b);
          if (glowUp > .02) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= glowUp * (.85 + Math.sin(T * .9) * .12); g.drawImage(beams, 0, -60, 1366, 960); g.restore(); }
        },
      };

      /* ================= 描く ================= */
      function drawBush(g, b) { g.save(); g.translate(b.x, b.y); g.rotate(Math.sin(T * .8 + b.ph) * .012 + b.sw.v * .5); g.drawImage(b.c, -b.w / 2 - M, -b.h - M, b.w + M * 2, b.h + M); g.restore(); }
      function drawPuddle(g, p) {
        g.save(); g.translate(p.x, p.y); g.clip(p.path); const n = 14, y0 = -p.ry * 1.24, hh = p.ry * 2.48 / n, amp = Math.min(16, 1.4 + p.e * 9), w = p.rx * 2.5, sx0 = (T * 11 + p.off) % 1024;
        for (let i = 0; i < n; i++) { const o = Math.sin(i * .95 + T * 2.6) * amp * (.4 + i / n); g.drawImage(p.tex, sx0 + 20 - o, i / n * 150, w + 8, 150 / n, -w / 2, y0 + i * hh, w + 8, hh + .8); }
        if (bowA > .1) { g.save(); g.globalAlpha *= bowA * .85; g.scale(1, -1); g.drawImage(bow, 60, 0, 1166, 400, -p.rx * 1.05, -p.ry * 1.1, p.rx * 2.1, p.ry * 2.1); g.restore(); }
        g.drawImage(p.tint, -p.w / 2, -p.h / 2, p.w, p.h);
        for (const L of [crew, others]) for (const a of L) if (Math.abs(a.x - p.x) < p.rx + 60 && a.y > p.y - p.ry * 1.5 && a.y < p.y + p.ry) { g.save(); g.translate(-p.x, -p.y); g.globalAlpha *= .42; drawAnimal(g, a, true); g.restore(); }
        g.lineCap = 'round'; for (const r of p.rip) { if (r.t < 0) continue; const u = r.t / r.life, R0 = (12 + u * (60 + r.pow * 130)) * S(p.y) * .8, al = (1 - u) * Math.min(1, .35 + r.pow); for (let k = 0; k < 2; k++) { const q = R0 * (1 - k * .32); if (q < 5) continue; g.strokeStyle = `rgba(255,255,255,${(al * (k ? .55 : .9)).toFixed(3)})`; g.lineWidth = (1.4 + r.pow * 3.4) * (1 - u * .6); g.beginPath(); g.ellipse(r.x, r.y, q, q * .4, 0, 0, TAU); g.stroke(); g.strokeStyle = alpha(tone(p.C.deep, -.3), al * .3); g.beginPath(); g.ellipse(r.x, r.y + 2.6, q * .95, q * .38, 0, 0, TAU); g.stroke(); } }
        for (const f of p.petals) { const r = f.r * (f.k ? 1.1 : .92), y = f.y + Math.sin(T * 1.6 + f.s * 8) * 1.1; g.fillStyle = alpha(tone(p.C.deep, -.45), .26); g.beginPath(); g.ellipse(f.x + 2, y + r * .3, r * .8, r * .4, 0, 0, TAU); g.fill(); g.save(); g.translate(f.x, y); g.scale(1, .62); g.rotate(f.rot); g.drawImage(p.art[f.k], -r, -r, r * 2, r * 2); g.restore(); }
        g.restore();
      }
      function drawFlower(g, f) {
        const u = easeBack(clamp(f.t / .5, 0, 1)), s = f.s * u * (f.die >= 0 ? clamp(f.die / .3, 0, 1) : 1); if (s < .02) return;
        const q = Math.sin(T * 1.5 + f.ph * 9) * .06 + Math.sin(T * 24) * f.bump * .16, c = Math.cos(q), n = Math.sin(q), sy = s * (1 + (1 - clamp(f.t / .5, 0, 1)) * .25);
        g.save(); g.transform(c * s, n * s, -n * sy, c * sy, f.x, f.y); g.drawImage(FL[f.type][f.ca], -55, -102, FW, FH); if (f.cb !== f.ca) g.drawImage(CORE[f.cb], -13, -71, 26, 26); g.restore();
      }
      function umbrella(g, a, s) { // 先頭のしるし。色は足の色
        const col = a.wet > .05 ? INKS[a.ca].fl : '#fff1c9', c2 = a.wet > .05 ? INKS[a.cb].fl : '#ffd98a', open = 1 + (a.j ? .1 : 0); g.save(); g.scale(s, s); g.translate(24, -46); g.rotate(a.j ? .12 : .42 + Math.sin(T * 1.7 + a.seed) * .04 + Math.sin(a.ph) * .06 * a.walk); g.strokeStyle = '#b57e52'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, -92); g.stroke();
        g.translate(0, -70); g.scale(open, open); const r = 46; for (let i = 0; i < 4; i++) { const x0 = -r + i * r / 2, x1 = x0 + r / 2; g.fillStyle = i % 2 ? c2 : col; g.beginPath(); g.moveTo(0, -31); g.bezierCurveTo(x0 * .62, -30, x0 * 1.0, -12, x0, 8); g.quadraticCurveTo((x0 + x1) / 2, 0, x1, 8); g.bezierCurveTo(x1 * 1.0, -12, x1 * .62, -30, 0, -31); g.fill(); }
        const sh = g.createLinearGradient(-r, -30, r, 8); sh.addColorStop(0, 'rgba(255,255,255,.5)'); sh.addColorStop(.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(90,40,110,.24)'); g.fillStyle = sh; g.beginPath(); g.moveTo(-r, 8); g.bezierCurveTo(-r, -14, -r * .6, -31, 0, -31); g.bezierCurveTo(r * .6, -31, r, -14, r, 8); g.quadraticCurveTo(0, -2, -r, 8); g.fill(); g.fillStyle = '#ffd357'; g.beginPath(); g.arc(0, -33, 4, 0, TAU); g.fill(); g.restore();
      }
      function drawAnimal(g, a, mirror) {
        const s = S(a.y) * a.size, st = a.walk > .05 ? Math.sin(a.ph) * Math.min(1, a.walk * 1.2) : a.fid, hop = Math.abs(Math.sin(a.ph)) * 9 * s * a.walk, up = a.z + hop, col = BOOT[a.kind], shake = a.shy > 0 ? Math.sin(a.shy * 46) * .05 * a.shy : 0;
        if (!mirror) api.shadow(g, a.x + 4, a.y + 1, (38 - Math.min(16, a.z * .05)) * s, 12 * s, .42 * (1 - Math.min(.55, a.z / 420)));
        g.save(); if (mirror) { g.translate(a.x + Math.sin(T * 5) * 1.6, a.y + up); g.scale(1, -.86); } else g.translate(a.x, a.y - up); g.rotate(a.lean.v + st * .035 + shake); g.scale(1 + a.sq.v * .8, 1 - a.sq.v);
        if (a === crew[0]) umbrella(g, a, s);
        const j = a.j ? clamp(a.z / (60 * s), 0, 1) : 0; api.friend(g, a.kind, { x: 0, y: -9 * s, s, lookX: a.lx, lookY: a.ly, joy: Math.max(Math.min(1, a.joy), j * .9), blink: (T + a.seed) % 4.1 < .13, step: st, t: T + a.seed, arm: a.stretch > .02 ? a.stretch : undefined });
        for (const d of [-1, 1]) bootFront(api, g, d * (12.5 + j * 3) * s, -(Math.max(0, d * st) * 11 + (j ? (d > 0 ? 5 : 0) * j : 0)) * s, s * .98, col, INKS[d > 0 ? a.ca : a.cb].ink, a.wet);
        g.restore();
        if (!mirror && !a.j) { const p = pudAt(a.x, a.y, .97); if (p) { g.fillStyle = alpha(mix(p.C.water, p.C.deep, .3), .6); g.beginPath(); g.ellipse(a.x, a.y + 1 * s, 30 * s, 6.5 * s, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); g.ellipse(a.x, a.y - 1 * s, (31 + Math.sin(T * 4) * 2) * s, 8 * s, 0, 0, TAU); g.stroke(); } }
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
      if (u > 0 && u < 1.2) { g.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - u / 1.2)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(176, 152, 34 + u * 48, 12 + u * 16, 0, 0, TAU); g.stroke(); crown(k, g, 176, 152, 62, 66, Math.min(1, u / 1.0), '#7fd0f8', -1); }
      g.save(); g.translate(172, 156 - z); g.scale(1 + sq, 1 - sq); bootSide(k, g, 20, -5, .92, '#ffbe1f', 0); bootSide(k, g, -18, 4, .98, '#ffd02e', 0); g.restore();
      if (u > 0 && u < 1) { crown(k, g, 176, 154, 66, 60, u, '#7fd0f8', 1); for (let i = 0; i < 6; i++) { const a = i / 5 * Math.PI, d = 30 + u * 86; dropShape(k, g, 176 + Math.cos(a) * d, 138 - Math.sin(a) * d * .7 - 40 * u + 96 * u * u, 6, '#c9efff', 0); } }
      ['#ff5f9e', '#ffac0c', '#4fb82f', '#8a62e8'].forEach((q2, i) => { const e = Math.max(0, Math.sin(t * 2.2 - i * .8)) * .16; g.save(); g.translate(30 + i * 40, 186 + (i % 2) * 11 - i * 2); g.scale(.78 + e, .62 + e); g.rotate(1.35); print(k, g, 'cat', q2, q2, false); g.restore(); });
    },
    /* ---- おみやげ ---- */
    gift(g, t, k) {
      const w = Math.sin(t * 2.4) * .03; bootSide(k, g, 10, -4, .86, '#ffb81c', .05 + w); bootSide(k, g, -14, 0, .92, '#ffd23a', -.04 - w);
      const d = (t * .7) % 1; dropShape(k, g, -40, -70 + d * 6, 6.5, '#7fd0f8', .2); dropShape(k, g, 42, -62 - Math.sin(t * 2) * 3, 5.5, '#8fd8fa', -.2); dropShape(k, g, -30, -18, 4.6, '#dff6ff', 0); dropShape(k, g, 0, -34 + d * 5, 4.2, '#dff6ff', 0);
    },
  });
})();
