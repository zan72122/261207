/* 部屋08 ホットケーキを焼いてひっくり返す
   柄（またはフライパン）をつかんで上へぽんとはね上げる → 宙返り → ぽふっ。もう一度でお皿へ飛び、塔になる。
   ホットケーキは「厚みのある円盤」を回転角 a で縦につぶして描く: 面の縦の縮み = sin(a)、厚みの向き = -cos(a)。 */
(() => {
  const TAU = Math.PI * 2, PI = Math.PI;
  let K = null;                                   // 絵の道具（create では api、thumb/gift では kit）
  const NP = 72, PAN_A = Math.asin(.42), PLATE_A = Math.asin(.37);

  /* ================= 形 ================= */
  const inC = (x, y, a, b, r) => (x - a) * (x - a) + (y - b) * (y - b) < r * r;
  const inE = (x, y, a, b, p, q) => ((x - a) / p) ** 2 + ((y - b) / q) ** 2 < 1;
  const inT = (x, y, A, B, C) => { const s = (P, Q) => (x - Q[0]) * (P[1] - Q[1]) - (P[0] - Q[0]) * (y - Q[1]), a = s(A, B), b = s(B, C), c = s(C, A); return !((a < 0 || b < 0 || c < 0) && (a > 0 || b > 0 || c > 0)); };
  const INSIDE = {
    round: (x, y) => inC(x, y, 0, 0, .99),
    bear: (x, y) => { const q = Math.abs(x); return inE(x, y, 0, .2, .87, .77) || inC(q, y, .69, -.62, .38); },
    cat: (x, y) => { const q = Math.abs(x); return inE(x, y, 0, .22, .99, .76) || inT(q, y, [.92, -.02], [.74, -1.2], [.12, -.48]); },
    bunny: (x, y) => { const q = Math.abs(x); return inE(x, y, 0, .34, .88, .64) || inE(q, y, .42, -.6, .27, .58); },
    heart: (x, y) => { const X = x * 1.12, Y = -(y - .12) * 1.12 + .1; return (X * X + Y * Y - 1) ** 3 - X * X * Y * Y * Y < 0; },
    star: (x, y) => { const a = Math.atan2(y, x) + PI / 2, k = Math.cos(a * 5); return Math.hypot(x, y) < .85 + .2 * (k > 0 ? Math.pow(k, .9) : k * .82); },
    flower: (x, y) => { if (inC(x, y, 0, 0, .7)) return true; for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - PI / 2; if (inC(x, y, Math.cos(a) * .62, Math.sin(a) * .62, .4)) return true; } return false; },
  };
  const outlines = {};
  function outline(name) {
    if (outlines[name]) return outlines[name]; const f = INSIDE[name] || INSIDE.round; let a = new Array(NP);
    for (let i = 0; i < NP; i++) { const q = i / NP * TAU, c = Math.cos(q), s = Math.sin(q); let r = 1.3; while (r > .3 && !f(c * r, s * r)) r -= .008; a[i] = r; }
    for (let p = 0; p < (name === 'round' ? 0 : name === 'cat' ? 1 : 2); p++) a = a.map((v, i) => (a[(i + NP - 1) % NP] + v * 2 + a[(i + 1) % NP]) / 4);
    return outlines[name] = a;
  }
  // 半径の並び → なめらかな閉じた道（単位の大きさ）
  function blob(rs) {
    const p = new Path2D(), n = rs.length, X = i => Math.cos((i % n) / n * TAU) * rs[i % n], Y = i => Math.sin((i % n) / n * TAU) * rs[i % n];
    p.moveTo((X(n - 1) + X(0)) / 2, (Y(n - 1) + Y(0)) / 2); for (let i = 0; i < n; i++) p.quadraticCurveTo(X(i), Y(i), (X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2); p.closePath(); return p;
  }
  // かじったあと: 縁に近い円を引き算する
  function bitten(rs, bites) {
    return rs.map((r, i) => { const q = i / NP * TAU, c = Math.cos(q), s = Math.sin(q); for (const b of bites) { const t = c * b.x + s * b.y, d = b.r * b.r - (b.x * b.x + b.y * b.y - t * t); if (d > 0 && t > 0) r = Math.min(r, Math.max(.08, t - Math.sqrt(d))); } return r; });
  }

  /* ================= 焼き色 ================= */
  const RAMP = [[0, '#fff0c2'], [.22, '#fbdf9c'], [.42, '#f2bd68'], [.6, '#e39a45'], [.78, '#c97830'], [1, '#95522b']];
  function cookColor(c) { c = K.clamp(c, 0, 1); for (let i = 1; i < RAMP.length; i++) if (c <= RAMP[i][0]) return K.mix(RAMP[i - 1][1], RAMP[i][1], (c - RAMP[i - 1][0]) / (RAMP[i][0] - RAMP[i - 1][0])); return RAMP[5][1]; }

  function newCake(shape, rnd) {
    const holes = []; for (let i = 0; i < 30; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * .84; holes.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: .018 + rnd() * .034, at: .12 + rnd() * .8, k: .75 + rnd() * .5 }); }
    const rs = outline(shape).map((r, i) => r * (1 + .012 * Math.sin(i / NP * TAU * 3 + rnd() * .2)));
    return { shape, full: rs, rs, path: blob(rs), c: [0, 0], up: 1, mir: 1, holes, bub: 0, show: 1, flips: 0, bites: [], tr: rnd() * 6, ox: 0 };
  }
  // 焼き色で浮かぶ顔（単位の大きさ。斜めから見てつぶれる分、たてに長く描く）
  function toast(g, shape, col, a) {
    g.save(); g.globalAlpha *= a; g.strokeStyle = g.fillStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = .075;
    const el = (x, y, p, q, r) => { g.beginPath(); g.ellipse(x, y, p, q, r || 0, 0, TAU); g.fill(); }, arc = (x, y, p, q, s, e) => { g.beginPath(); g.ellipse(x, y, p, q, 0, s, e); g.stroke(); };
    const y0 = shape === 'bunny' ? .26 : shape === 'bear' || shape === 'cat' ? .12 : shape === 'heart' ? -.12 : -.06;
    if (shape === 'heart' || shape === 'flower') { for (const d of [-1, 1]) arc(d * .34, y0 + .04, .13, .2, 1.1 * PI, 1.9 * PI); arc(0, y0 + .12, .24, .3, .12 * PI, .88 * PI); }
    else if (shape === 'star') { el(-.27, y0, .075, .15); arc(.27, y0 + .06, .12, .17, 1.1 * PI, 1.9 * PI); arc(0, y0 + .1, .22, .28, .1 * PI, .9 * PI); }
    else if (shape === 'round') { for (const d of [-1, 1]) el(d * .32, y0 - .06, .085, .17); arc(0, y0 + .06, .4, .46, .1 * PI, .9 * PI); }
    else { for (const d of [-1, 1]) el(d * .4, y0, .08, .15); el(0, y0 + .2, shape === 'bear' ? .14 : .085, shape === 'bear' ? .13 : .09);
      g.lineWidth = .06; for (const d of [-1, 1]) arc(d * .125, y0 + .32, .125, .2, .05 * PI, .95 * PI);
      if (shape === 'bear') { g.lineWidth = .05; for (const d of [-1, 1]) arc(d * .69, -.62, .16, .19, 0, TAU); }
      if (shape === 'cat') { g.lineWidth = .045; for (const d of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.moveTo(d * .54, y0 + .26 + k * .16); g.lineTo(d * .8, y0 + .18 + k * .26); g.stroke(); } }
      if (shape === 'bunny') { g.globalAlpha *= .7; for (const d of [-1, 1]) el(d * .4, -.58, .1, .3); } }
    g.globalAlpha *= .5; for (const d of [-1, 1]) el(d * (shape === 'round' ? .6 : .56), y0 + .2, .1, .12); g.restore();
  }
  // 真横に近いとき: 輪かくを上の線・下の線に直し、厚みの向きへなめらかに押し出す（薄い絵の重ねだと、はしがくしの歯のように割れる）
  const WM = 30;
  function sideBands(g, ck, R, S, psi, m, co, T, n, colorAt) {
    const rs = ck.rs, cs = Math.cos(psi), sn = Math.sin(psi), X = [], Y = []; let x0 = 9, x1 = -9;
    for (let i = 0; i < NP; i++) { const a = i / NP * TAU, p = Math.cos(a) * rs[i] * m, q = Math.sin(a) * rs[i], u = p * cs - q * sn; X.push(u); Y.push((p * sn + q * cs) * S); if (u < x0) x0 = u; if (u > x1) x1 = u; }
    const mid = (x0 + x1) / 2, hw = (x1 - x0) / 2, xs = [], up = [], lo = []; for (let j = 0; j <= WM; j++) { xs.push(mid - hw * Math.cos(PI * j / WM)); up.push(9); lo.push(-9); }
    for (let i = 0; i < NP; i++) { const k = (i + 1) % NP; let a = i, b = k; if (X[a] > X[b]) { a = k; b = i; } for (let j = 0; j <= WM; j++) { if (xs[j] < X[a] - 1e-4) continue; if (xs[j] > X[b] + 1e-4) break; const w = X[b] - X[a], y = w > 1e-6 ? Y[a] + (Y[b] - Y[a]) * (xs[j] - X[a]) / w : Y[a]; if (y < up[j]) up[j] = y; if (y > lo[j]) lo[j] = y; } }
    for (let i = 0; i < n; i++) {
      const ka = i / n, kb = (i + 1.15) / n, A = colorAt.k(ka), B = colorAt.k(Math.min(1, kb)), ya = -co * T * (A - .5), yb = -co * T * (B - .5), hi = Math.min(ya, yb), ho = Math.max(ya, yb), wa = hi === ya ? A : B, wb = hi === ya ? B : A, ba = R * (.95 + .065 * Math.sin(PI * wa)), bb = R * (.95 + .065 * Math.sin(PI * wb)), c = colorAt.c((A + B) / 2), p = new Path2D();
      for (let j = 0; j <= WM; j++) p.lineTo(xs[j] * ba, up[j] * ba + hi); for (let j = WM; j >= 0; j--) p.lineTo(xs[j] * bb, lo[j] * bb + ho); p.closePath();
      const q = g.createLinearGradient(-R, 0, R, 0); q.addColorStop(0, K.tone(c, .2)); q.addColorStop(.4, c); q.addColorStop(1, K.tone(c, -.2)); g.fillStyle = q; g.fill(p);
    }
  }
  /* o: {x, y(厚みのまん中), R, a(かたむき), psi(平面での回転), T(厚み), roll, sx, sy, lod(0 くわしい 1 ふつう 2 かんたん), tex} */
  function drawCake(g, ck, o) {
    const sn = Math.sin(o.a), co = Math.cos(o.a), top = sn >= 0, vis = top ? ck.up : 1 - ck.up, R = o.R, psi = o.psi || 0, m = ck.mir, T = o.T, S = (top ? 1 : -1) * Math.max(.02, Math.abs(sn)), lod = o.lod || 0;
    const cu = ck.c[ck.up], cd = ck.c[1 - ck.up], lx = -Math.cos(psi) * m, ly = Math.sin(psi), n = o.n || (lod === 2 ? 5 : lod ? 7 : 10), any = Math.max(cu, cd);
    g.save(); g.translate(o.x, o.y); if (o.roll) g.rotate(o.roll); if (o.sx) g.scale(o.sx, o.sy);
    const crumb = K.mix('#fff2c9', '#fbe2a2', any), cb = cookColor(cd), ct = cookColor(cu);
    const layerC = (k, u) => { const wb = K.smooth((.46 - k) / .27) * .96, wt = K.smooth((k - .62) / .22) * .96; let c = crumb; if (cd > .02) c = K.mix(c, cb, wb); if (cu > .02) c = K.mix(c, ct, wt); return K.mix(c, '#a5602c', .17 * (1 - u)); };
    if (Math.abs(sn) < .3 || o.side) sideBands(g, ck, R, S, psi, m, co, T, 9, { k: u => top ? u : 1 - u, c: k => layerC(k, top ? k : 1 - k) });
    else for (let i = 0; i <= n; i++) {
      const k = top ? i / n : 1 - i / n, b = .95 + .065 * Math.sin(PI * k), c = layerC(k, i / n);
      const q = g.createLinearGradient(lx, ly, -lx, -ly); q.addColorStop(0, K.tone(c, .22)); q.addColorStop(.4, c); q.addColorStop(1, K.tone(c, -.2));
      g.save(); g.translate(0, -co * T * (k - .5)); g.scale(R * b, R * b * S); if (psi) g.rotate(psi); if (m < 0) g.scale(-1, 1); g.fillStyle = q; g.fill(ck.path); g.restore();
    }
    // 見えている面
    const c = ck.c[vis], cc = cookColor(c), px = lx * .3 + ly * .3, py = ly * .3 * (top ? 1 : -1) - .34 * Math.cos(psi) * (top ? 1 : -1);
    g.translate(0, -co * T * (top ? .5 : -.5)); g.scale(R * .95, R * .95 * S); if (psi) g.rotate(psi); if (m < 0) g.scale(-1, 1);
    if (lod < 2) { g.fillStyle = cookColor(c * .5); g.fill(ck.path); g.scale(.965, .965); g.fillStyle = cookColor(c * .78); g.fill(ck.path); g.scale(.96, .96); }
    const q = g.createRadialGradient(px, py, .05, px * .3, py * .3, 1.06); q.addColorStop(0, K.tone(cc, .3)); q.addColorStop(.45, K.tone(cc, .06)); q.addColorStop(.82, cc); q.addColorStop(1, cookColor(c * 1.1)); g.fillStyle = q; g.fill(ck.path);
    const dry = vis === 1 && !ck.flips ? K.smooth(ck.c[0] / .52) : 0;
    if (dry > .03 && lod < 2) for (let i = 0; i < 6; i++) { // ふちから中へ、きつね色がすすむ
      const w = dry * 1.25 - i * .17; g.save(); g.scale(1 - i * .1 * (.35 + dry * .65), 1 - i * .1 * (.35 + dry * .65)); g.fillStyle = K.mix('#fdeec0', i ? '#f0bd6c' : '#dd9643', K.clamp(w, 0, 1) * (1 - i * .06)); g.fill(ck.path); g.restore(); }
    if (lod < 2) {
      if (o.tex && c > .1) { g.save(); g.clip(ck.path); g.rotate(ck.tr); g.globalAlpha *= Math.min(.95, c * 1.25); g.drawImage(o.tex, -1.1, -1.1, 2.2, 2.2); g.restore(); }
      if (vis === 1 && ck.bub > 0) for (const h of ck.holes) { const u = K.clamp((ck.bub - h.at) * 7, 0, 1); if (u <= 0) continue; const r = h.r * (1.15 + dry * .5) * (ck.bub < 1 ? 1 + .35 * Math.sin(ck.bub * 60 * h.k + h.at * 40) * (1 - ck.bub) : 1) * u; g.fillStyle = K.alpha(cookColor(.34 + c * .5 + dry * .26), .9); g.beginPath(); g.ellipse(h.x, h.y, r, r * 1.5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,248,220,.6)'; g.beginPath(); g.ellipse(h.x + r * .2, h.y + r * .8, r * .7, r * .5, 0, 0, TAU); g.fill(); }
      if (vis === 0) toast(g, ck.shape, c > .84 ? '#5d2c17' : '#8a4519', (.2 + .8 * K.smooth((c - .1) / .35)) * ck.show);
      // つや（生地のうちは強く）
      const wet = K.clamp(1 - c * 4, 0, 1); g.fillStyle = `rgba(255,255,255,${.13 + wet * .42 * (vis === 1 ? 1 - Math.max(dry, ck.bub * .7) : 1)})`; g.beginPath(); g.ellipse(px * 1.7, py * 1.75, .3, .15, Math.atan2(ly, -lx) * .2, 0, TAU); g.fill();
    }
    g.restore();
  }

  /* ================= のせるもの（足もとが原点、およそ 40px） ================= */
  const TOP = {
    strawberry(g) { const c = g.createRadialGradient(-7, -28, 2, 0, -20, 27); c.addColorStop(0, '#ff9a86'); c.addColorStop(.4, '#f2483f'); c.addColorStop(1, '#b81f33'); g.fillStyle = c; g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(-13, -3, -24, -24, -17, -34); g.bezierCurveTo(-11, -42, 11, -42, 17, -34); g.bezierCurveTo(24, -24, 13, -3, 0, 1); g.fill();
      g.fillStyle = '#ffe49a'; for (const [x, y] of [[-10, -26], [0, -29], [10, -25], [-6, -16], [6, -15], [0, -7]]) { g.beginPath(); g.ellipse(x, y, 1.3, 2.1, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-10, -32, 4.6, 2.6, -.5, 0, TAU); g.fill(); for (let i = 0; i < 5; i++) K.leaf(g, 0, -37, 15, -PI + .2 + i * (PI - .4) / 4, '#63b84f', .3); },
    blueberry(g) { K.ball(g, 0, -13, 14, '#5b6fd0'); g.fillStyle = '#3a4596'; K.starPath(g, 2, -19, 6, .3, 5, .55); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(4, -9, 8, 0, TAU); g.fill(); },
    raspberry(g) { for (const [x, y] of [[-9, -6], [0, -4], [9, -6], [-11, -14], [-3, -13], [6, -13], [12, -15], [-7, -21], [2, -21], [9, -22], [-1, -27]]) K.ball(g, x, y, 6, '#e8457c', { shine: .45 }); },
    cream(g) { for (const [y, w, h] of [[-8, 24, 11], [-18, 18, 9], [-27, 11.5, 7]]) { const c = g.createLinearGradient(-w, y - h, w, y + h); c.addColorStop(0, '#ffffff'); c.addColorStop(.55, '#fff6e6'); c.addColorStop(1, '#e8cdb8'); g.fillStyle = c; g.beginPath(); g.ellipse(0, y, w, h, -.12, 0, TAU); g.fill(); } g.fillStyle = '#fffdf6'; g.beginPath(); g.moveTo(-7, -30); g.quadraticCurveTo(-4, -44, 5, -47); g.quadraticCurveTo(4, -36, 8, -29); g.fill(); },
    banana(g) { g.fillStyle = '#e3b64c'; g.beginPath(); g.ellipse(0, -6, 23, 12, 0, 0, TAU); g.fill(); const c = g.createRadialGradient(-5, -14, 2, 0, -11, 23); c.addColorStop(0, '#fffbe0'); c.addColorStop(1, '#fbe08a'); g.fillStyle = c; g.beginPath(); g.ellipse(0, -11, 22, 11, 0, 0, TAU); g.fill(); g.fillStyle = '#c79a4c'; for (const d of [0, 1, 2]) { g.beginPath(); g.ellipse(Math.cos(d * 2.1 + .5) * 5, -11 + Math.sin(d * 2.1 + .5) * 2.6, 1.8, 1.1, 0, 0, TAU); g.fill(); } },
    kiwi(g) { g.fillStyle = '#9a7a45'; g.beginPath(); g.ellipse(0, -6, 22, 11.5, 0, 0, TAU); g.fill(); const c = g.createRadialGradient(0, -11, 2, 0, -11, 22); c.addColorStop(0, '#f6f8cf'); c.addColorStop(.28, '#e4f0a2'); c.addColorStop(.5, '#a4d44c'); c.addColorStop(1, '#6fb335'); g.fillStyle = c; g.beginPath(); g.ellipse(0, -11, 21, 10.5, 0, 0, TAU); g.fill(); g.fillStyle = '#3c3a24'; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.beginPath(); g.ellipse(Math.cos(a) * 10, -11 + Math.sin(a) * 5, 1.5, 1.1, 0, 0, TAU); g.fill(); } },
    orange(g) { g.fillStyle = '#f0902c'; g.beginPath(); g.ellipse(0, -5, 24, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#fff1cf'; g.beginPath(); g.ellipse(0, -10, 23, 11.5, 0, 0, TAU); g.fill(); g.fillStyle = '#ffab3d'; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, b = a + TAU / 7 * .84; g.beginPath(); g.moveTo(Math.cos((a + b) / 2) * 3, -10 + Math.sin((a + b) / 2) * 1.5); g.lineTo(Math.cos(a) * 20, -10 + Math.sin(a) * 9.6); g.lineTo(Math.cos((a + b) / 2) * 21, -10 + Math.sin((a + b) / 2) * 10.2); g.lineTo(Math.cos(b) * 20, -10 + Math.sin(b) * 9.6); g.fill(); } },
    cherry(g) { g.strokeStyle = '#6f8f3c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(3, -44, 18, -52); g.stroke(); K.leaf(g, 16, -51, 17, .3, '#74bf55'); K.ball(g, 0, -15, 16, '#e0263f'); },
    mint(g) { for (const a of [-2.5, -.6, -1.55]) K.leaf(g, 0, -2, 21, a, '#5fc27a', .4); },
    star(g) { g.fillStyle = '#c9803a'; K.starPath(g, 0, -13, 21, 0, 5, .62); g.fill(); g.fillStyle = '#f0b35c'; K.starPath(g, 0, -16, 20, 0, 5, .62); g.fill(); g.fillStyle = 'rgba(255,240,200,.75)'; K.starPath(g, -1, -17, 12, 0, 5, .62); g.fill(); },
    butter(g) { g.fillStyle = 'rgba(255,222,96,.75)'; g.beginPath(); g.ellipse(3, 1, 42, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#eab93a'; g.beginPath(); g.moveTo(-29, -14); g.lineTo(4, -4); g.lineTo(4, 9); g.lineTo(-27, -1); g.fill(); g.fillStyle = '#f5cd4e'; g.beginPath(); g.moveTo(4, -4); g.lineTo(32, -15); g.lineTo(31, -3); g.lineTo(4, 9); g.fill(); const c = g.createLinearGradient(-20, -26, 20, -6); c.addColorStop(0, '#fffbd2'); c.addColorStop(1, '#ffe27a'); g.fillStyle = c; g.beginPath(); g.moveTo(-29, -14); g.quadraticCurveTo(-2, -27, 2, -26); g.lineTo(32, -15); g.lineTo(4, -4); g.closePath(); g.fill(); },
    flag(g) { g.strokeStyle = '#e8c79a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 4); g.lineTo(0, -66); g.stroke(); const c = g.createLinearGradient(0, -66, 40, -40); c.addColorStop(0, '#ff9d8c'); c.addColorStop(1, '#ee5a62'); g.fillStyle = c; g.beginPath(); g.moveTo(1, -66); g.quadraticCurveTo(24, -62, 44, -50); g.quadraticCurveTo(22, -46, 1, -36); g.fill(); g.fillStyle = '#fff6d8'; K.heartPath(g, 14, -51, 7); g.fill(); },
  };
  TOP.candle = g => { const c = g.createLinearGradient(-6, 0, 6, 0); c.addColorStop(0, '#fff6fb'); c.addColorStop(.5, '#ffd1e2'); c.addColorStop(1, '#e88fb0'); g.fillStyle = c; K.rr(g, -6, -62, 12, 64, 5); g.fill(); g.strokeStyle = '#7fd0e8'; g.lineWidth = 3.4; g.lineCap = 'butt'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-6, -8 - i * 14); g.lineTo(6, -15 - i * 14); g.stroke(); } g.strokeStyle = '#5a4048'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -62); g.lineTo(0, -69); g.stroke(); };
  TOP.piece = g => { g.fillStyle = '#c97830'; g.beginPath(); g.moveTo(-24, -4); g.quadraticCurveTo(0, 12, 24, -4); g.lineTo(20, -10); g.lineTo(-20, -10); g.fill(); g.fillStyle = '#fbe2a2'; g.beginPath(); g.moveTo(-24, -14); g.quadraticCurveTo(0, 4, 24, -14); g.lineTo(23, -5); g.quadraticCurveTo(0, 12, -23, -5); g.fill(); g.fillStyle = '#e09a48'; g.beginPath(); g.moveTo(-25, -15); g.quadraticCurveTo(-6, -32, 4, -30); g.quadraticCurveTo(16, -28, 25, -15); g.quadraticCurveTo(0, 2, -25, -15); g.fill(); g.fillStyle = 'rgba(255,240,200,.5)'; g.beginPath(); g.ellipse(-3, -20, 10, 3.4, -.1, 0, TAU); g.fill(); };
  // 塔の飾りつけ: [種類, 横, 奥行き, 高さ, 大きさ]。最後の1つが仕上げ
  const THEMES = [
    { syrup: '#ef9d1d', deep: '#b9610c', lite: '#ffd86b', band: '#f3b23c', tops: [['butter', .02, .16, 0, 1.15], ['blueberry', -.62, -.1, 0, 1.1], ['blueberry', .66, -.02, 0, 1.1], ['strawberry', -.44, .42, 0, 1.08], ['strawberry', .5, .46, 0, 1.08], ['mint', -.2, -.5, 0, 1.2], ['blueberry', .26, -.5, 0, 1.05], ['strawberry', 0, -.12, 13, 1.6]] },
    { syrup: '#ee3f66', deep: '#a31443', lite: '#ff9db0', band: '#f27a9a', tops: [['cream', -.58, .02, 0, 1.05], ['cream', .6, .04, 0, 1.05], ['raspberry', -.34, .56, 0, 1.05], ['cream', 0, -.44, 0, 1.15], ['raspberry', .4, .54, 0, 1.05], ['blueberry', .03, .62, 0, 1.15], ['mint', .34, -.36, 6, 1.2], ['cream', 0, .1, 0, 1.6], ['strawberry', 0, .11, 56, 1.35]] },
    { syrup: '#7d4327', deep: '#4a2114', lite: '#c98a5c', band: '#a8673f', tops: [['banana', -.6, .08, 0, 1.15], ['banana', .6, .1, 0, 1.15], ['banana', -.3, .56, 0, 1.15], ['star', .36, .6, 0, 1], ['banana', -.24, -.46, 0, 1.1], ['star', .4, -.42, 0, 1.05], ['cream', 0, .06, 0, 1.75], ['cherry', 0, .07, 62, 1.25]] },
    { syrup: '#ffd04a', deep: '#d18a12', lite: '#fff0a8', band: '#7cc98a', tops: [['orange', -.58, .1, 0, 1.15], ['kiwi', .58, .1, 0, 1.2], ['cherry', -.2, .6, 0, 1], ['orange', .3, .58, 0, 1.05], ['kiwi', -.28, -.44, 0, 1.1], ['blueberry', .32, -.5, 0, 1.1], ['cream', 0, .08, 0, 1.7], ['strawberry', -.12, .1, 54, 1.1], ['flag', .16, .0, 50, 1.1]] },
  ];
  /* シロップ: 上の面にひろがり、ふちから長さのちがうしずくが垂れる
     o: {x, yTop, R, sy, foot(いちばん下の段の中心 y), q(0..2), rs, th, drips, t} */
  function drawSyrup(g, o) {
    const { x, yTop, R, sy, q, rs, th } = o, spread = K.easeOut(K.clamp(q * 1.25, 0, 1)); if (spread <= .01) return;
    const tongue = a => { let m = 0; for (const d of o.drips) { const u = K.smooth((q - .5 - d.w8) / .3); if (u > 0) m = Math.max(m, u * .15 * Math.exp(-(((a - d.a) / .13) ** 2))); } return m; };
    const pool = (k, dy) => { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = rs[Math.round(i / 48 * NP) % NP] * (.86 + .06 * Math.sin(a * 5 + 1) + .035 * Math.sin(a * 9) + tongue(a)) * spread * k; const px = x + Math.cos(a) * r * R, py = yTop + dy + Math.sin(a) * r * R * sy; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); };
    const D = [];
    for (const d of o.drips) {
      const u = K.easeOut(K.clamp((q - .62 - d.w8) / d.dur, 0, 1)); if (u <= 0) continue; const r = rs[((Math.round(d.a / TAU * NP) % NP) + NP) % NP]; if (r < .7) continue;
      const px = x + Math.cos(d.a) * r * R * .985, y0 = yTop + Math.sin(d.a) * r * R * sy * .93, yb = o.foot + Math.sin(d.a) * R * sy + 6; D.push({ px, y0, L: Math.max(d.w * .8, (yb - y0) * d.len * u), w: d.w * (R / 138), f: .5 + .85 * Math.abs(Math.sin(d.a)) });
    }
    const lin = g.createLinearGradient(0, yTop - R * sy, 0, o.foot + R * sy); lin.addColorStop(0, th.syrup); lin.addColorStop(.35, th.syrup); lin.addColorStop(1, th.deep);
    const drip = (d, dx, dy, ex) => { const w = d.w + ex, y1 = d.y0 + d.L; g.beginPath(); g.moveTo(d.px - w * d.f * .8 + dx, d.y0 - 5 + dy); g.quadraticCurveTo(d.px - w * .52 + dx, d.y0 + dy, d.px - w * .46 + dx, d.y0 + Math.min(d.L * .5, w) + dy); g.lineTo(d.px - w * .4 + dx, y1 - w * .6 + dy); g.bezierCurveTo(d.px - w * .82 + dx, y1 + w * .5 + dy, d.px + w * .82 + dx, y1 + w * .5 + dy, d.px + w * .4 + dx, y1 - w * .6 + dy); g.lineTo(d.px + w * .46 + dx, d.y0 + Math.min(d.L * .5, w) + dy); g.quadraticCurveTo(d.px + w * .52 + dx, d.y0 + dy, d.px + w * d.f * .8 + dx, d.y0 - 5 + dy); g.quadraticCurveTo(d.px + dx, d.y0 - 5 - w * .5 + dy, d.px - w * d.f * .8 + dx, d.y0 - 5 + dy); g.closePath(); };
    if (o.shade !== 0) { g.fillStyle = 'rgba(120,50,10,.24)'; for (const d of D) { drip(d, 3, 4, 0); g.fill(); } }
    pool(1.035, 2); g.fillStyle = K.alpha(th.deep, .8); g.fill();
    g.fillStyle = lin; for (const d of D) { drip(d, 0, 0, 0); g.fill(); } pool(1, 0);
    const top = g.createRadialGradient(x - R * .35, yTop - R * sy * .5, R * .05, x, yTop, R); top.addColorStop(0, th.lite); top.addColorStop(.4, th.syrup); top.addColorStop(1, K.mix(th.syrup, th.deep, .3)); g.fillStyle = top; g.fill();
    // つや
    g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.62)';
    for (const d of D) { g.lineWidth = d.w * .2; g.beginPath(); g.moveTo(d.px - d.w * .2, d.y0 + 5); g.lineTo(d.px - d.w * .18, d.y0 + d.L - d.w * .8); g.stroke(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(d.px - d.w * .2, d.y0 + d.L - d.w * .34, d.w * .13, d.w * .2, .3, 0, TAU); g.fill(); g.fillStyle = K.alpha(th.lite, .7); g.beginPath(); g.ellipse(d.px + d.w * .1, d.y0 + d.L + d.w * .02, d.w * .3, d.w * .1, 0, 0, TAU); g.fill(); }
    g.strokeStyle = `rgba(255,255,255,${.5 * spread})`; g.lineWidth = R * .035; g.beginPath(); g.ellipse(x, yTop, R * .74 * spread, R * .74 * sy * spread, 0, 1.08 * PI, 1.42 * PI); g.stroke();
    { const s = g.createRadialGradient(x + R * .1, yTop + R * sy * .62, 1, x + R * .1, yTop + R * sy * .62, R * .7); s.addColorStop(0, K.alpha(th.lite, .55)); s.addColorStop(1, K.alpha(th.lite, 0)); g.fillStyle = s; pool(.97, 0); g.fill(); g.fillStyle = `rgba(255,255,255,${.34 * spread})`; g.beginPath(); g.ellipse(x - R * .42, yTop - R * sy * .4, R * .2, R * .2 * sy * .8, -.25, 0, TAU); g.fill(); }
    const w = (o.t * .35) % 1.6; g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = R * .05; g.beginPath(); g.ellipse(x, yTop, R * .6 * spread, R * .6 * sy * spread, 0, w * PI, (w + .14) * PI); g.stroke();
  }
  function drips(rnd, n) { const a = []; for (let i = 0; i < n; i++) a.push({ a: PI * (.04 + .92 * (i + .5 + (rnd() - .5) * .5) / n), w: 15 + rnd() * 9, len: [.5, .95, .66, 1.02, .4, .84, .58][i % 7] * (.88 + rnd() * .2), w8: rnd() * .35, dur: .8 + rnd() * .5 }); return a; }

  function fork(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.strokeStyle = '#c3cbe0'; g.lineCap = 'round'; g.lineWidth = 4.4; g.beginPath(); g.moveTo(0, 15); g.lineTo(0, -16); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-6, -32); g.lineTo(-6, -22); g.quadraticCurveTo(-6, -16, 0, -16); g.quadraticCurveTo(6, -16, 6, -22); g.lineTo(6, -32); g.moveTo(0, -16); g.lineTo(0, -32); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-1.2, 12); g.lineTo(-1.2, -14); g.stroke(); g.restore();
  }
  TOYBOX.room({
    id: '08', slug: 'hotcake', accent: '#e8a24a',
    create(api) {
      K = api;
      const { clamp, lerp, smooth, easeOut, easeBack, mix, tone, alpha, sfx, rr } = api;
      const BX = -240, BY = -60, BW = 2040, BH = 1144;                       // 右は寄りの画面のぶん広く焼く
      const PX = 455, PY = 690, PR = 175, PLX = 1072, PLY = 856, TR = 138, TT = 35, PSY = Math.sin(PLATE_A), G = 2550;
      const GRIP = { x: 300, y: 178 };                                       // 柄のにぎる所（フライパンの中心から）
      const seeded = api.mulberry(808);

      /* ---------- 焼いておく絵 ---------- */
      const tex = api.layer(256, 256, g => { // こげ目のむら
        for (let i = 0; i < 150; i++) { const x = seeded() * 256, y = seeded() * 256, r = 6 + seeded() * 26, dark = seeded() < .62, q = g.createRadialGradient(x, y, 0, x, y, r), a = .06 + seeded() * .15; q.addColorStop(0, dark ? `rgba(120,55,15,${a})` : `rgba(255,226,150,${a})`); q.addColorStop(1, dark ? 'rgba(120,55,15,0)' : 'rgba(255,226,150,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
        for (let i = 0; i < 240; i++) { g.fillStyle = seeded() < .6 ? `rgba(120,55,15,${.05 + seeded() * .16})` : `rgba(255,235,180,${.06 + seeded() * .16})`; g.beginPath(); g.ellipse(seeded() * 256, seeded() * 256, .8 + seeded() * 2.2, .8 + seeded() * 1.6, seeded() * 3, 0, TAU); g.fill(); }
      }, 1);
      const WIN = { x: 278, y: 98, w: 354, h: 338 };
      const bg = api.layer(BW, BH, g => {
        g.translate(-BX, -BY); const X1 = BX + BW, r = seeded;
        // 白いタイルの壁
        g.fillStyle = '#d9cbb9'; g.fillRect(BX, BY, BW, 680);
        const S = 64; for (let j = 0; j < 11; j++) for (let i = -1; i < 33; i++) {
          const x = BX + i * S + 6, y = BY + j * S, deco = j === 8, c = mix('#fffdf8', '#f1e8da', r() * .55), q = g.createLinearGradient(x, y, x + S, y + S); q.addColorStop(0, '#ffffff'); q.addColorStop(.35, c); q.addColorStop(1, mix(c, '#e2d3c4', .55)); g.fillStyle = q; rr(g, x + 1.6, y + 1.6, S - 3.2, S - 3.2, 6); g.fill();
          g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 6, y + S - 8); g.lineTo(x + 5, y + 6); g.lineTo(x + S - 8, y + 5); g.stroke();
          if (deco) { const cx = x + S / 2, cy = y + S / 2; g.fillStyle = '#7fb8dd'; for (let k = 0; k < 4; k++) { g.save(); g.translate(cx, cy); g.rotate(k * PI / 2 + PI / 4); g.beginPath(); g.ellipse(0, -15, 7, 12, 0, 0, TAU); g.fill(); g.fillStyle = '#4f8fc4'; g.beginPath(); g.ellipse(0, -13, 3, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#7fb8dd'; g.restore(); g.beginPath(); g.arc(x + (k % 2 ? 8 : S - 8), y + (k > 1 ? 8 : S - 8), 4, 0, TAU); g.fill(); } g.fillStyle = '#f7c14f'; g.beginPath(); g.arc(cx, cy, 6, 0, TAU); g.fill(); }
        }
        let q = g.createLinearGradient(200, 0, X1, 300); q.addColorStop(0, 'rgba(255,238,196,.0)'); q.addColorStop(.35, 'rgba(255,214,160,.16)'); q.addColorStop(1, 'rgba(214,150,120,.34)'); g.fillStyle = q; g.fillRect(BX, BY, BW, 680);
        q = g.createLinearGradient(BX, 0, 260, 0); q.addColorStop(0, 'rgba(214,150,120,.34)'); q.addColorStop(1, 'rgba(255,214,160,0)'); g.fillStyle = q; g.fillRect(BX, BY, 500, 680);
        q = g.createLinearGradient(0, BY, 0, 300); q.addColorStop(0, 'rgba(190,130,120,.3)'); q.addColorStop(1, 'rgba(190,130,120,0)'); g.fillStyle = q; g.fillRect(BX, BY, BW, 360);
        g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const x = 700 + r() * 620, y = 110 + r() * 270; api.glow(g, x, y, 40 + r() * 60, '#ffd98a', .06); } g.restore();
        // 窓の外の庭
        g.save(); g.beginPath(); g.rect(WIN.x - 6, WIN.y - 6, WIN.w + 12, WIN.h + 12); g.clip();
        q = g.createLinearGradient(0, WIN.y, 0, WIN.y + WIN.h); q.addColorStop(0, '#79c9f5'); q.addColorStop(.5, '#bfe9fb'); q.addColorStop(.75, '#fdf3d3'); g.fillStyle = q; g.fillRect(WIN.x - 6, WIN.y - 6, WIN.w + 12, WIN.h + 12);
        api.glow(g, 330, 150, 150, '#fff2b8', .42); api.ball(g, 330, 150, 25, '#ffe27a', { shine: 0 });
        const hill = (y, h, c, f, a) => { const z = g.createLinearGradient(0, y - h, 0, y + 90); z.addColorStop(0, tone(c, .25)); z.addColorStop(1, tone(c, -.1)); g.fillStyle = z; g.beginPath(); g.moveTo(260, 460); for (let x = 260; x <= 650; x += 10) g.lineTo(x, y + Math.sin(x * f + a) * h); g.lineTo(650, 460); g.fill(); };
        hill(330, 16, '#a9d9b4', .016, 0); hill(362, 14, '#8fcf86', .021, 2);
        g.fillStyle = '#fff4e2'; rr(g, 520, 312, 46, 38, 3); g.fill(); g.fillStyle = '#ec7a62'; g.beginPath(); g.moveTo(510, 316); g.lineTo(543, 288); g.lineTo(576, 316); g.fill(); g.fillStyle = '#8a5a44'; rr(g, 537, 330, 12, 20, 4); g.fill();
        for (const [x, y, z] of [[300, 350, 1], [606, 356, 1.15], [476, 346, .62]]) { g.fillStyle = '#8a5f42'; g.fillRect(x - 4 * z, y - 10, 8 * z, 34 * z); for (const [a, b, s] of [[-15, -28, 20], [15, -28, 20], [0, -48, 23], [0, -24, 20]]) api.ball(g, x + a * z, y + b * z, s * z, '#62b765', { shine: 0 }); }
        hill(404, 8, '#74bf62', .02, 1); for (let i = 0; i < 46; i++) api.flower(g, 268 + r() * 372, 402 + r() * 34, 5 + r() * 4, ['#ff9db6', '#fff6d0', '#ffb45e', '#ffffff', '#c3a2f2'][i % 5], { rot: r() * 6 });
        g.restore();
        // 棚とレール
        api.shadow(g, 1045, 470, 330, 26, .22); g.fillStyle = '#a4683a'; for (const x of [800, 1290]) { rr(g, x - 9, 440, 18, 36, 8); g.fill(); }
        api.block(g, 742, 420, 610, 22, 8, '#d9985a'); api.texture(g, 'wood', 744, 421, 606, 20, .8);
        g.fillStyle = 'rgba(80,40,40,.16)'; rr(g, 706, 72, 660, 7, 3); g.fill(); q = g.createLinearGradient(0, 56, 0, 70); q.addColorStop(0, '#ffeeb8'); q.addColorStop(.5, '#e4b45a'); q.addColorStop(1, '#a8742c'); g.fillStyle = q; rr(g, 700, 56, 660, 12, 6); g.fill(); for (const x of [704, 1356]) api.ball(g, x, 62, 13, '#e4b45a');
        // 木の台
        q = g.createLinearGradient(0, 586, 0, 1000); q.addColorStop(0, '#e2a868'); q.addColorStop(.12, '#edbb7d'); q.addColorStop(1, '#e0a261'); g.fillStyle = q; g.fillRect(BX, 588, BW, 412);
        for (let y = 588, i = 0; y < 1000; i++) { const h = 40 + i * 13; g.fillStyle = `rgba(120,64,24,${.05 + r() * .05})`; if (i % 2) g.fillRect(BX, y, BW, h); g.fillStyle = 'rgba(110,56,20,.32)'; g.fillRect(BX, y, BW, 2); g.fillStyle = 'rgba(255,240,205,.4)'; g.fillRect(BX, y + 2, BW, 1.6); y += h; }
        api.texture(g, 'wood', BX, 588, BW, 412, 1);
        q = g.createLinearGradient(0, 580, 0, 640); q.addColorStop(0, 'rgba(100,45,40,.42)'); q.addColorStop(1, 'rgba(100,45,40,0)'); g.fillStyle = q; g.fillRect(BX, 588, BW, 52);
        q = g.createLinearGradient(0, 998, 0, 1086); q.addColorStop(0, '#c98647'); q.addColorStop(1, '#9d5f33'); g.fillStyle = q; g.fillRect(BX, 998, BW, 90); api.texture(g, 'wood', BX, 998, BW, 90, 1); g.fillStyle = 'rgba(255,236,196,.6)'; g.fillRect(BX, 996, BW, 4);
        // 朝日のさしこみ
        g.save(); g.globalCompositeOperation = 'lighter'; for (const [a, b, c, d] of [[290, 446, 470, 840], [470, 625, 800, 1190]]) { q = g.createLinearGradient(400, 440, 760, 1000); q.addColorStop(0, 'rgba(255,214,130,.0)'); q.addColorStop(.3, 'rgba(255,214,130,.2)'); q.addColorStop(1, 'rgba(255,200,110,.05)'); g.fillStyle = q; g.beginPath(); g.moveTo(a + 60, 588); g.lineTo(b + 60, 588); g.lineTo(d, 998); g.lineTo(c, 998); g.fill(); } g.restore();
        // コンロ（ミント色のほうろう）
        api.shadow(g, 458, 900, 350, 70, .42);
        const trap = (x0, x1, y0, X0, X1b, y1, R) => { g.beginPath(); g.moveTo(x0 + R, y0); g.arcTo(x1, y0, X1b, y1, R); g.arcTo(X1b, y1, X0, y1, R); g.arcTo(X0, y1, x0, y0, R); g.arcTo(x0, y0, x1, y0, R); g.closePath(); };
        q = g.createLinearGradient(0, 880, 0, 948); q.addColorStop(0, '#7fc4b2'); q.addColorStop(1, '#4f9a8c'); g.fillStyle = q; rr(g, 172, 872, 566, 74, 24); g.fill();
        trap(216, 694, 640, 170, 740, 912, 30); q = g.createLinearGradient(180, 640, 720, 912); q.addColorStop(0, '#d9f6ec'); q.addColorStop(.4, '#a9e0d0'); q.addColorStop(1, '#84c9b8'); g.fillStyle = q; g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; trap(222, 688, 645, 178, 732, 905, 27); g.stroke();
        for (const x of [330, 455, 580]) { g.fillStyle = 'rgba(30,80,80,.3)'; g.beginPath(); g.arc(x + 2, 933, 13, 0, TAU); g.fill(); api.ball(g, x, 929, 13, '#fff3dc'); g.fillStyle = '#e8785f'; rr(g, x - 2.4, 918, 4.8, 11, 2); g.fill(); }
        // 五徳
        g.fillStyle = 'rgba(40,70,80,.28)'; g.beginPath(); g.ellipse(455, 782, 214, 92, 0, 0, TAU); g.fill(); g.fillStyle = '#3f4a63'; g.beginPath(); g.ellipse(455, 776, 205, 88, 0, 0, TAU); g.fill(); g.fillStyle = '#57647f'; g.beginPath(); g.ellipse(455, 773, 192, 80, 0, 0, TAU); g.fill(); g.fillStyle = '#2f364d'; g.beginPath(); g.ellipse(455, 776, 172, 70, 0, 0, TAU); g.fill();
        q = g.createRadialGradient(420, 755, 6, 455, 774, 90); q.addColorStop(0, '#8b97b3'); q.addColorStop(1, '#444f6c'); g.fillStyle = q; g.beginPath(); g.ellipse(455, 772, 84, 34, 0, 0, TAU); g.fill(); g.strokeStyle = '#232a3e'; g.lineWidth = 9; g.lineCap = 'round'; for (const a of [.5, 1.35, 1.8, 2.64, 3.64, 4.5, 4.93, 5.78]) { g.beginPath(); g.moveTo(455 + Math.cos(a) * 96, 768 + Math.sin(a) * 39); g.lineTo(455 + Math.cos(a) * 198, 768 + Math.sin(a) * 83); g.stroke(); }
        // ギンガムのしきもの
        api.shadow(g, 1078, 880, 330, 90, .26); g.save(); trap(868, 1304, 772, 818, 1366, 962, 16); g.fillStyle = '#fff8ee'; g.fill(); g.clip(); g.fillStyle = 'rgba(242,120,104,.42)'; for (let i = 0; i < 9; i++) { const a = 868 + i * 48.4, b = 818 + i * 60.9; g.beginPath(); g.moveTo(a, 772); g.lineTo(a + 24.2, 772); g.lineTo(b + 30.4, 962); g.lineTo(b, 962); g.fill(); } for (let i = 0, y = 772; i < 6; i++) { const h = 14 + i * 2; g.fillRect(800, y, 590, h); y += h * 2; } api.texture(g, 'cloth', 800, 770, 590, 200, 1); q = g.createLinearGradient(820, 772, 1366, 962); q.addColorStop(0, 'rgba(255,250,220,.3)'); q.addColorStop(1, 'rgba(150,60,80,.16)'); g.fillStyle = q; g.fillRect(800, 770, 590, 200); g.restore();
        // なべしき
        api.shadow(g, 120, 712, 96, 24, .32); g.fillStyle = '#b98450'; g.beginPath(); g.ellipse(120, 702, 84, 25, 0, 0, TAU); g.fill(); g.fillStyle = '#d9aa72'; g.beginPath(); g.ellipse(120, 698, 84, 24, 0, 0, TAU); g.fill();
        // 生地のボウルの影
        api.shadow(g, 276, 990, 100, 20, .36); api.shadow(g, 118, 970, 70, 15, .3);
      });
      // 窓わくとカーテン（外の景色の手前）
      const frameL = api.layer(420, 420, g => { g.translate(-245, -66); const q = g.createLinearGradient(245, 66, 665, 470); q.addColorStop(0, '#fffaf0'); q.addColorStop(1, '#e8d5bf'); g.fillStyle = q; g.beginPath(); rrect(g, 256, 78, 398, 378, 12); for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) rrect(g, 280 + x * 181, 100 + y * 172, 169, 160, 6, true); g.fill('evenodd');
        g.strokeStyle = 'rgba(150,100,80,.35)'; g.lineWidth = 2.5; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { rr(g, 279 + x * 181, 99 + y * 172, 171, 162, 7); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 2.5; rr(g, 259, 81, 392, 372, 10); g.stroke();
        api.block(g, 248, 444, 414, 24, 7, '#f7e6cf'); g.fillStyle = 'rgba(255,255,255,.14)'; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { g.beginPath(); g.moveTo(300 + x * 181, 256 + y * 172); g.lineTo(380 + x * 181, 104 + y * 172); g.lineTo(412 + x * 181, 104 + y * 172); g.lineTo(332 + x * 181, 256 + y * 172); g.fill(); } });
      function rrect(g, x, y, w, h, r, add) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); return add; }
      const curtain = api.layer(120, 400, g => { g.beginPath(); g.moveTo(4, 0); g.lineTo(116, 0); g.bezierCurveTo(112, 130, 70, 210, 34, 262); g.bezierCurveTo(44, 300, 60, 350, 62, 392); g.quadraticCurveTo(34, 400, 4, 392); g.closePath(); const q = g.createLinearGradient(0, 0, 116, 0); for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, i % 2 ? '#f6bd4e' : '#ffe39a'); g.fillStyle = q; g.fill(); g.clip(); g.fillStyle = 'rgba(255,255,255,.85)'; for (let j = 0; j < 16; j++) for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(12 + i * 24 + (j % 2) * 12, 12 + j * 26, 4.2, 0, TAU); g.fill(); } api.texture(g, 'cloth', 0, 0, 120, 400, 1); g.fillStyle = '#ef7d62'; g.save(); g.translate(20, 264); g.rotate(-.12); rr(g, -26, -9, 66, 18, 8); g.fill(); g.restore(); });
      const valance = api.layer(460, 74, g => { const q = g.createLinearGradient(0, 0, 0, 70); q.addColorStop(0, '#ffeab0'); q.addColorStop(1, '#f5b944'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 8); g.lineTo(460, 8); for (let i = 7; i >= 0; i--) g.quadraticCurveTo((i + .5) * 57.5, 92, i * 57.5, 46); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(255,255,255,.85)'; for (let j = 0; j < 3; j++) for (let i = 0; i < 20; i++) { g.beginPath(); g.arc(10 + i * 24 + (j % 2) * 12, 22 + j * 19, 4, 0, TAU); g.fill(); } api.texture(g, 'cloth', 0, 0, 460, 74, 1); g.restore(); const c = g.createLinearGradient(0, 0, 0, 14); c.addColorStop(0, '#f0c08a'); c.addColorStop(1, '#a86a3c'); g.fillStyle = c; rr(g, 0, 0, 460, 13, 6); g.fill(); });
      // フライパン（中心 = 260,170）
      const panL = api.layer(660, 420, g => {
        g.translate(260, 170); const ax = 176, ay = 92, ex = 352, ey = 214, an = Math.atan2(ey - ay, ex - ax), L = Math.hypot(ex - ax, ey - ay);
        g.save(); g.translate(ax, ay); g.rotate(an); let q = g.createLinearGradient(0, -16, 0, 18); q.addColorStop(0, '#a9a4c4'); q.addColorStop(.4, '#5d5878'); q.addColorStop(1, '#2c2940'); g.fillStyle = q; g.beginPath(); g.moveTo(-14, -22); g.quadraticCurveTo(30, -11, 70, -13); g.lineTo(70, 13); g.quadraticCurveTo(30, 13, -14, 24); g.closePath(); g.fill();
        q = g.createLinearGradient(0, -24, 0, 26); q.addColorStop(0, '#ffd79a'); q.addColorStop(.3, '#f0a355'); q.addColorStop(.75, '#cf7436'); q.addColorStop(1, '#96492a'); g.fillStyle = q; g.beginPath(); g.moveTo(60, -17); g.bezierCurveTo(100, -26, 150, -28, L - 14, -25); g.quadraticCurveTo(L + 14, -22, L + 14, 2); g.quadraticCurveTo(L + 14, 26, L - 14, 27); g.bezierCurveTo(150, 28, 100, 26, 60, 18); g.closePath(); g.fill(); g.save(); g.clip(); api.texture(g, 'wood', 50, -30, L, 60, 1); g.restore();
        g.fillStyle = '#d9dcec'; rr(g, 58, -19, 11, 39, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; rr(g, 60, -17, 3, 34, 2); g.fill(); g.strokeStyle = 'rgba(255,246,220,.75)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(86, -14); g.quadraticCurveTo(130, -18, L - 22, -15); g.stroke(); g.fillStyle = '#7c3c26'; g.beginPath(); g.ellipse(L - 6, 1, 8, 8, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,220,170,.8)'; g.beginPath(); g.arc(L - 6, 3, 8, .2 * PI, .8 * PI); g.lineWidth = 2; g.strokeStyle = 'rgba(255,220,170,.8)'; g.stroke(); g.restore();
        q = g.createLinearGradient(-245, 0, 245, 0); q.addColorStop(0, '#7a7698'); q.addColorStop(.18, '#4b4766'); q.addColorStop(.6, '#322f48'); q.addColorStop(1, '#201d32'); g.fillStyle = q; g.beginPath(); g.moveTo(-245, 0); g.bezierCurveTo(-240, 30, -222, 46, -206, 52); g.ellipse(0, 46, 206, 86, 0, PI * .97, PI * .03, true); g.bezierCurveTo(222, 46, 240, 30, 245, 0); g.closePath(); g.fill();
        q = g.createLinearGradient(0, 70, 0, 134); q.addColorStop(0, 'rgba(90,170,255,0)'); q.addColorStop(1, 'rgba(90,170,255,.5)'); g.fillStyle = q; g.fill();
        q = g.createLinearGradient(-200, -100, 200, 100); q.addColorStop(0, '#c9c4e2'); q.addColorStop(.4, '#7b7698'); q.addColorStop(1, '#4a4664'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 246, 104, 0, 0, TAU); g.fill();
        q = g.createLinearGradient(0, -98, 0, 98); q.addColorStop(0, '#25223a'); q.addColorStop(.6, '#403c58'); q.addColorStop(1, '#5a5576'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 2, 235, 96, 0, 0, TAU); g.fill();
        q = g.createRadialGradient(-70, -18, 10, 0, 14, 220); q.addColorStop(0, '#6c6788'); q.addColorStop(.5, '#4a4663'); q.addColorStop(1, '#353149'); g.save(); g.translate(0, 14); g.scale(1, .39); g.beginPath(); g.arc(0, 0, 211, 0, TAU); g.restore(); g.fillStyle = q; g.fill();
        g.strokeStyle = 'rgba(214,220,255,.3)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.ellipse(0, 14, 196, 74, 0, 1.08 * PI, 1.4 * PI); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 240, 100, 0, 1.05 * PI, 1.45 * PI); g.stroke();
      });
      const plateL = api.layer(460, 200, g => { g.translate(230, 90); let q = g.createLinearGradient(-200, 0, 200, 40); q.addColorStop(0, '#b9d4ea'); q.addColorStop(1, '#7f9cc4'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 14, 190, 66, 0, 0, TAU); g.fill(); q = g.createLinearGradient(-190, -70, 190, 70); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, '#f2f6fc'); q.addColorStop(1, '#cfdcee'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, 208, 75, 0, 0, TAU); g.fill(); g.strokeStyle = '#6fa9dc'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, 193, 68, 0, 0, TAU); g.stroke(); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; g.fillStyle = i % 2 ? '#f39a7a' : '#6fa9dc'; g.beginPath(); g.ellipse(Math.cos(a) * 178, Math.sin(a) * 62, 5, 3.4, 0, 0, TAU); g.fill(); } q = g.createRadialGradient(20, 14, 10, 0, 4, 160); q.addColorStop(0, '#ffffff'); q.addColorStop(.8, '#eef3fb'); q.addColorStop(1, '#c6d5ea'); g.save(); g.translate(0, 3); g.scale(1, .35); g.beginPath(); g.arc(0, 0, 158, 0, TAU); g.restore(); g.fillStyle = q; g.fill(); });
      const kettleL = api.layer(260, 230, g => { g.translate(120, 200); let q; g.strokeStyle = '#6a4334'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-50, -92); g.bezierCurveTo(-56, -188, 56, -188, 50, -92); g.stroke(); g.strokeStyle = 'rgba(255,226,190,.5)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-50, -106); g.bezierCurveTo(-50, -174, 8, -172, 26, -160); g.stroke();
        q = g.createLinearGradient(50, -90, 118, -40); q.addColorStop(0, '#ff9a80'); q.addColorStop(1, '#b52f36'); g.fillStyle = q; g.beginPath(); g.moveTo(52, -34); g.quadraticCurveTo(84, -40, 96, -92); g.lineTo(118, -98); g.quadraticCurveTo(112, -26, 58, -8); g.closePath(); g.fill(); q = g.createRadialGradient(-30, -74, 8, 0, -44, 92); q.addColorStop(0, '#ffb39a'); q.addColorStop(.35, '#f0574b'); q.addColorStop(1, '#a92737'); g.fillStyle = q; g.beginPath(); g.moveTo(-46, -92); g.bezierCurveTo(-84, -76, -88, -14, -62, 0); g.quadraticCurveTo(0, 14, 62, 0); g.bezierCurveTo(88, -14, 84, -76, 46, -92); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-42, -60, 9, 20, .35, 0, TAU); g.fill(); g.fillStyle = '#fff1d8'; api.heartPath(g, 6, -38, 15); g.fill(); g.fillStyle = '#8f1f30'; g.beginPath(); g.ellipse(0, -92, 46, 11, 0, 0, TAU); g.fill(); });
      const lidL = api.layer(110, 60, g => { g.translate(55, 50); const q = g.createLinearGradient(-40, -20, 40, 6); q.addColorStop(0, '#ff9f88'); q.addColorStop(.5, '#e84c46'); q.addColorStop(1, '#a92737'); g.fillStyle = q; g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(-38, -24, 0, -25); g.quadraticCurveTo(38, -24, 46, 0); g.quadraticCurveTo(0, 15, -46, 0); g.fill(); api.ball(g, 0, -31, 10, '#ffd06a'); });
      const bowlL = api.layer(200, 130, g => { g.translate(100, 30); let q = g.createLinearGradient(-86, 0, 86, 60); q.addColorStop(0, '#fff6e2'); q.addColorStop(.5, '#ffd3a0'); q.addColorStop(1, '#e39a62'); g.fillStyle = q; g.beginPath(); g.moveTo(-84, 0); g.bezierCurveTo(-80, 60, -46, 88, -30, 90); g.lineTo(30, 90); g.bezierCurveTo(46, 88, 80, 60, 84, 0); g.closePath(); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(0, 0, 86, 27, 0, 0, TAU); g.fill(); g.fillStyle = '#e9c592'; g.beginPath(); g.ellipse(0, 1, 77, 22, 0, 0, TAU); g.fill(); q = g.createRadialGradient(-24, 2, 4, 0, 6, 76); q.addColorStop(0, '#fffbe2'); q.addColorStop(1, '#f9dd9a'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 6, 71, 17.5, 0, 0, TAU); g.fill(); g.fillStyle = '#ef7d62'; for (let i = 0; i < 7; i++) { api.heartPath(g, -58 + i * 19.4, 38 + Math.sin(i / 6 * PI) * 12, 6); g.fill(); } g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.ellipse(-56, 34, 5, 16, .5, 0, TAU); g.fill(); });
      const ladleL = api.layer(120, 330, g => { g.translate(60, 270); let q = g.createLinearGradient(-6, 0, 8, 0); q.addColorStop(0, '#eef2fb'); q.addColorStop(1, '#8f9bbb'); g.strokeStyle = q; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, -6); g.lineTo(34, -196); g.stroke(); g.strokeStyle = '#e8785f'; g.lineWidth = 17; g.beginPath(); g.moveTo(34, -168); g.lineTo(34, -244); g.stroke(); g.strokeStyle = 'rgba(255,220,200,.7)'; g.lineWidth = 4; g.beginPath(); g.moveTo(30, -168); g.lineTo(30, -242); g.stroke(); q = g.createLinearGradient(-40, -10, 40, 40); q.addColorStop(0, '#f4f7ff'); q.addColorStop(.5, '#b4bfd9'); q.addColorStop(1, '#7682a6'); g.fillStyle = q; g.beginPath(); g.moveTo(-42, 0); g.bezierCurveTo(-42, 50, 42, 50, 42, 0); g.closePath(); g.fill(); g.fillStyle = '#dfe6f5'; g.beginPath(); g.ellipse(0, 0, 42, 13, 0, 0, TAU); g.fill(); g.fillStyle = '#fbe6b0'; g.beginPath(); g.ellipse(0, 1, 37, 10.5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-22, 16, 5, 11, .5, 0, TAU); g.fill(); });

      const berryL = api.layer(190, 130, g => { g.translate(-784, -888);
        api.shadow(g, 880, 985, 92, 20, .34); for (const [x, y, s, a] of [[846, 945, .95, -.5], [912, 946, .95, .5], [879, 936, 1.05, .1], [862, 956, .9, -.2], [898, 957, .92, .3]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); TOP.strawberry(g); g.restore(); }
        q = g.createLinearGradient(812, 940, 950, 990); q.addColorStop(0, '#d6eefb'); q.addColorStop(.5, '#86c1ea'); q.addColorStop(1, '#4f8dc6'); g.fillStyle = q; g.beginPath(); g.moveTo(808, 940); g.quadraticCurveTo(879, 962, 950, 940); g.quadraticCurveTo(944, 992, 902, 992); g.lineTo(856, 992); g.quadraticCurveTo(814, 992, 808, 940); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(828 + i * 20, 965 + Math.sin(i / 5 * PI) * 8, 3.4, 0, TAU); g.fill(); } });
      const vaseL = api.layer(150, 180, g => { const vase = (x, y) => { for (const [a, b, c, s] of [[-26, -112, '#ffffff', 21], [24, -120, '#ffd05a', 20], [0, -142, '#ff9db6', 22], [40, -88, '#ffffff', 17], [-40, -84, '#c3a2f2', 17]]) { g.strokeStyle = '#6fae52'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 50); g.quadraticCurveTo(x + a * .3, y - 90, x + a, y + b); g.stroke(); api.leaf(g, x + a * .4, y - 74, 22, a > 0 ? -.4 : PI + .4, '#7fc35f'); api.flower(g, x + a, y + b, s, c, { n: 7, rot: a, core: c === '#ffd05a' ? '#e8893a' : '#ffd357' }); } q = g.createLinearGradient(x - 36, 0, x + 36, 0); q.addColorStop(0, '#fff3dc'); q.addColorStop(.45, '#ffc98a'); q.addColorStop(1, '#e08a4a'); g.fillStyle = q; g.beginPath(); g.moveTo(x - 22, y - 66); g.lineTo(x + 22, y - 66); g.quadraticCurveTo(x + 18, y - 50, x + 34, y - 32); g.quadraticCurveTo(x + 44, y, x + 22, y); g.lineTo(x - 22, y); g.quadraticCurveTo(x - 44, y, x - 34, y - 32); g.quadraticCurveTo(x - 18, y - 50, x - 22, y - 66); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; rr(g, x - 27, y - 32, 7, 22, 4); g.fill(); g.fillStyle = '#ee7a5e'; api.heartPath(g, x + 5, y - 22, 10); g.fill(); }; vase(75, 172); });
      // 棚の小物: 触るとはねる
      const jar = (g, c, lid) => { let q = g.createLinearGradient(-34, 0, 34, 0); q.addColorStop(0, tone(c, .45)); q.addColorStop(.35, c); q.addColorStop(1, tone(c, -.3)); g.fillStyle = q; rr(g, -33, -72, 66, 72, 15); g.fill(); g.fillStyle = lid; rr(g, -30, -88, 60, 20, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, -28, -86, 54, 5, 2); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; rr(g, -26, -62, 7, 40, 4); g.fill(); g.fillStyle = '#fff6e2'; rr(g, -14, -50, 34, 30, 7); g.fill(); };
      const TRINK = [
        [800, g => { jar(g, '#ef5a5a', '#f8f1e4'); g.save(); g.translate(3, -23); g.scale(.55, .55); TOP.strawberry(g); g.restore(); }],
        [884, g => { for (let i = 0; i < 5; i++) { const y = -8 - i * 9; g.fillStyle = ['#8fbfe6', '#fff6e6', '#f6b98c'][i % 3]; g.beginPath(); g.ellipse(0, y + 5, 46 - i, 9, 0, 0, TAU); g.fill(); g.fillStyle = tone(['#8fbfe6', '#fff6e6', '#f6b98c'][i % 3], .5); g.beginPath(); g.ellipse(0, y, 46 - i, 9, 0, 0, TAU); g.fill(); } }],
        [972, g => { const q = g.createLinearGradient(-34, 0, 34, 0); q.addColorStop(0, '#fff'); q.addColorStop(1, '#a9cdee'); g.strokeStyle = '#a9cdee'; g.lineWidth = 9; g.beginPath(); g.arc(34, -34, 14, -1.4, 1.5); g.stroke(); g.fillStyle = q; g.beginPath(); g.moveTo(-34, -62); g.lineTo(34, -62); g.quadraticCurveTo(34, 0, 14, 0); g.lineTo(-14, 0); g.quadraticCurveTo(-34, 0, -34, -62); g.fill(); g.fillStyle = '#8fb9e0'; g.beginPath(); g.ellipse(0, -62, 34, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#ff9db6'; api.heartPath(g, -2, -32, 12); g.fill(); }],
        [1060, g => { jar(g, '#f5b13a', '#e07a4a'); g.fillStyle = '#e8961f'; g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(3 + Math.cos(i / 6 * TAU) * 10, -35 + Math.sin(i / 6 * TAU) * 10); g.fill(); }],
        [1152, g => { const q = g.createLinearGradient(-30, 0, 30, 0); q.addColorStop(0, '#ffb08c'); q.addColorStop(1, '#c4633f'); for (const [a, l] of [[-2.3, 46], [-1.9, 60], [-1.5, 66], [-1.1, 58], [-.75, 46]]) api.leaf(g, 0, -40, l, a, '#74bf5e', .3); g.fillStyle = q; g.beginPath(); g.moveTo(-32, -44); g.lineTo(32, -44); g.lineTo(23, 0); g.lineTo(-23, 0); g.closePath(); g.fill(); g.fillStyle = '#e88a63'; rr(g, -36, -52, 72, 14, 6); g.fill(); }],
        [1240, g => { jar(g, '#a8d8c4', '#f0b85a'); g.save(); g.translate(3, -26); g.scale(.62, .62); TOP.star(g); g.restore(); }],
      ].map(([x, p], i) => ({ x, y: 421, i, c: api.layer(120, 124, g => { g.translate(60, 116); api.shadow(g, 0, 0, 44, 7, .3); p(g); }), sp: api.spring(0, 260, 9) }));
      // ぶら下がる道具: ホットケーキが近くを飛ぶとゆれて鳴る
      const metal = (g, x0, x1, c = '#c9d2e8') => { const q = g.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, tone(c, .6)); q.addColorStop(.5, c); q.addColorStop(1, tone(c, -.32)); return q; };
      const HANG = [
        [744, 172, g => { g.fillStyle = metal(g, -5, 5); rr(g, -5, 6, 10, 96, 5); g.fill(); g.fillStyle = metal(g, -30, 30); g.beginPath(); g.moveTo(-24, 98); g.lineTo(24, 98); g.lineTo(31, 164); g.quadraticCurveTo(0, 174, -31, 164); g.closePath(); g.fill(); g.fillStyle = 'rgba(70,80,120,.4)'; for (const x of [-13, 0, 13]) { rr(g, x - 3, 112, 6, 40, 3); g.fill(); } g.fillStyle = '#e8785f'; rr(g, -8, 4, 16, 52, 7); g.fill(); }],
        [862, 176, g => { g.fillStyle = '#6fb3a4'; rr(g, -8, 4, 16, 62, 7); g.fill(); g.strokeStyle = metal(g, -26, 26); g.lineWidth = 3.6; for (const w of [26, 16, 6]) { g.beginPath(); g.moveTo(0, 62); g.bezierCurveTo(-w * 1.5, 110, -w * 1.2, 168, 0, 170); g.bezierCurveTo(w * 1.2, 168, w * 1.5, 110, 0, 62); g.stroke(); } }],
        [986, 178, g => { g.fillStyle = metal(g, -6, 6, '#d98a52'); rr(g, -6, 4, 12, 84, 5); g.fill(); const q = g.createRadialGradient(-16, 116, 4, 0, 128, 52); q.addColorStop(0, '#ffe0b8'); q.addColorStop(.4, '#e89a5e'); q.addColorStop(1, '#a85a30'); g.fillStyle = q; g.beginPath(); g.arc(0, 128, 47, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,236,210,.7)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 128, 38, 2.6, 4.6); g.stroke(); }],
        [1112, 164, g => { g.fillStyle = '#b8703e'; g.fillStyle = metal(g, -6, 6, '#c98a52'); rr(g, -6, 4, 12, 108, 5); g.fill(); g.fillStyle = metal(g, -24, 24, '#d9a063'); g.beginPath(); g.ellipse(0, 134, 23, 31, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,64,30,.35)'; g.beginPath(); g.ellipse(3, 137, 14, 21, 0, 0, TAU); g.fill(); }],
        [1240, 168, g => { g.fillStyle = '#ffdf9c'; rr(g, -4, 2, 8, 30, 4); g.fill(); const q = g.createLinearGradient(-40, 30, 40, 160); q.addColorStop(0, '#ffb3a0'); q.addColorStop(1, '#e8604f'); g.fillStyle = q; g.beginPath(); g.moveTo(-30, 40); g.lineTo(30, 40); g.lineTo(32, 110); g.quadraticCurveTo(34, 164, 0, 164); g.quadraticCurveTo(-34, 164, -32, 110); g.closePath(); g.fill(); g.beginPath(); g.ellipse(36, 92, 13, 27, .5, 0, TAU); g.fill(); g.fillStyle = '#fff1dc'; rr(g, -33, 30, 66, 24, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; api.heartPath(g, -2, 108, 15); g.fill(); api.texture(g, 'felt', -34, 30, 84, 136, 0); }],
      ].map(([x, h, p], i) => ({ x, h, i, c: api.layer(120, 190, g => { g.translate(60, 4); g.strokeStyle = '#c08a3c'; g.lineWidth = 4; g.beginPath(); g.arc(0, 2, 7, .1, 3.4); g.stroke(); p(g); }), sp: api.spring(0, 34, 1.5), hit: 0 }));

      /* ---------- 状態 ---------- */
      // 思い出: ごちそうの回数だけ残す。壁の写真・旗・窓の外の時間は、回数から決まる
      const seen = api.memo || {}, past = typeof seen.n === 'number' && isFinite(seen.n) ? clamp(Math.floor(seen.n), 0, 9999) : 0;
      const motes = api.motes(150), steam = [], bits = [];
      let t = 0, held = false, fx = 0, fy = 0, gx = 0, gy = 0, slow = 0, armed = true, peak = 0, shake = 0, want = null, again = 0, pokes = 0, cueT = 0, flare = 0, strongN = 0, flings = 0, dust = 0, cued = false, lastKind = '';
      const pan = { x: 0, y: 0, vx: 0, vy: 0 }, grip = api.spring(0, 300, 14);
      const SEQ = ['bear', 'heart', 'flower', 'cat', 'star', 'bunny', 'round', 'heart', 'bear', 'cat', 'star', 'flower', 'bunny', 'heart', 'cat', 'bear', 'round']; let seqI = past * 3 % SEQ.length, made = 0;
      let cake = null, air = null, ladle = -1, ladleWait = 0;
      const sq = api.spring(0, 330, 13), thick = api.spring(15, 90, 9), slide = api.spring(0, 120, 9); let hz = 0, hv = 0;
      const tw = { cakes: [], sq: api.spring(0, 210, 8), lean: api.spring(0, 60, 4), swell: api.spring(0, 80, 9), y: 0, vy: 0, plate: api.spring(0, 260, 10) };
      const show = { t: -1, n: past, kind: 0, spin: 0, sv: 0, lit: 0, th: THEMES[0], syr: 0, tops: [], drips: [], fired: 0, done: false, tap: 0 }, eat = { on: false, t: 0, i: 0, step: 0, fast: false, wait: 0 };
      const GOAL = 4; let cam = 0, camTo = 0, rays = 0, sweep = 9, smear = 0, smearC = THEMES[0];
      // 立つ所: ふだん（4人目は画面の右の外で待つ）／塔を囲むとき／みんなで見上げるとき
      const HOME = [[815, 714], [917, 692], [1288, 700], [1446, 714]], PARTY = [[752, 726], [884, 702], [1262, 702], [1394, 726]], RING = [[790, 716], [932, 696], [1130, 696], [1278, 716]], CX = 770, CY = 318, TROUPE = [['bunny', 'bear', 'cat', 'pig'], ['frog', 'panda', 'mouse', 'elephant'], ['fox', 'sheep', 'penguin', 'duck']], BIB = ['#f58a7a', '#74bfe6', '#ffd05a', '#8fd19a'];
      let helpT = 0, helpF = 0, guests = [], leaving = [], troupe = past, bring = null, dark = 0;
      const poro = { hop: 0, vy: 0, joy: 0, sq: api.spring(0, 240, 10), hat: 0 };
      const berry = api.spring(0, 240, 9); const kettle = { lid: 0, v: 0, wait: 2, puff: 0, sp: api.spring(0, 260, 9) }, bowl = api.spring(0, 240, 9), bird = { x: 566, y: 440, fly: -1, hop: 0, wait: 3, peck: 0 }, wind = api.spring(0, 20, 1.6);
      // 台所にのこる跡: 食べるたびに、壁に写真が1まい・旗が3つ。窓の外は 昼→夕方→日ぐれ→夜→朝 と進む
      const SPOT = [[62, 176], [160, 164], [62, 280], [160, 268], [62, 384], [160, 372], [58, 486], [164, 476]], FLAGC = ['#ff8f7a', '#ffd05a', '#7fc8e8', '#9bd68f', '#f7a8c8', '#c3a2f2'];
      const photo = i => { const kind = i % 3, th = THEMES[i % 4], who = TROUPE[i % 3][(i + (i / 3 | 0)) % 4], bgc = ['#ffe2a0', '#ffc6d6', '#4a4a88'][kind]; return api.layer(112, 118, g => {
        g.translate(56, 56); api.shadow(g, 2, 56, 44, 7, .25); g.fillStyle = '#d9c3ad'; rr(g, -43, -45, 88, 100, 6); g.fill(); g.fillStyle = '#fffdf6'; rr(g, -45, -48, 90, 100, 6); g.fill(); g.save(); rr(g, -38, -41, 76, 74, 3); g.clip(); const q = g.createLinearGradient(0, -41, 0, 33); q.addColorStop(0, tone(bgc, .25)); q.addColorStop(1, bgc); g.fillStyle = q; g.fillRect(-38, -41, 76, 74);
        if (kind === 2) for (const [x, y, z] of [[-28, -30, 4], [4, -34, 3], [26, -24, 4.5], [-8, -20, 2.6]]) { g.fillStyle = '#ffe9a0'; api.starPath(g, x, y, z, 0, 5, .5); g.fill(); } else if (kind === 0) { g.fillStyle = 'rgba(255,255,255,.55)'; for (let k = 0; k < 9; k++) { const a = -PI + k / 8 * PI; g.beginPath(); g.moveTo(14, 20); g.lineTo(14 + Math.cos(a - .07) * 90, 20 + Math.sin(a - .07) * 90); g.lineTo(14 + Math.cos(a + .07) * 90, 20 + Math.sin(a + .07) * 90); g.fill(); } }
        g.fillStyle = mix(bgc, '#b8743c', .5); g.fillRect(-38, 24, 76, 12); api.friend(g, who, { x: -17, y: 38, s: .46, lookX: .5, lookY: 0, joy: 1, blink: 0, step: 0, t: 0, arm: .9, scarf: BIB[i % 4] });
        const cake = (x, y, w) => { g.fillStyle = '#c97830'; g.beginPath(); g.ellipse(x, y + 3, w, w * .34, 0, 0, TAU); g.fill(); g.fillStyle = '#fbe2a2'; g.beginPath(); g.ellipse(x, y + 1, w, w * .34, 0, 0, TAU); g.fill(); g.fillStyle = '#e09a48'; g.beginPath(); g.ellipse(x, y - 2, w, w * .34, 0, 0, TAU); g.fill(); };
        if (kind === 1) { for (const [x, y] of [[2, -26], [26, -20], [24, 4], [10, -6]]) { cake(x, y, 11); g.fillStyle = '#fffdf6'; g.beginPath(); g.arc(x, y - 5, 4, 0, TAU); g.fill(); g.fillStyle = th.syrup; g.beginPath(); g.arc(x, y - 9, 2.8, 0, TAU); g.fill(); } }
        else { for (let k = 0; k < 4; k++) cake(17, 24 - k * 7, 17); g.fillStyle = th.syrup; g.beginPath(); g.ellipse(17, 0, 15, 5, 0, 0, TAU); g.fill(); for (const [x, l] of [[6, 13], [14, 19], [23, 15], [29, 9]]) { rr(g, x - 2, 0, 4.4, l, 2); g.fill(); } g.save(); g.translate(17, 1); g.scale(.46, .46); (kind === 2 ? TOP.candle : TOP.strawberry)(g); g.restore(); if (kind === 2) api.glow(g, 17, -32, 15, '#ffd76a', .95); }
        g.restore(); g.fillStyle = FLAGC[i % 6]; api.heartPath(g, 0, 43, 6); g.fill(); api.ball(g, 0, -46, 6, FLAGC[(i + 2) % 6]); }); };
      const pics = [], flagL = FLAGC.map(c => api.layer(56, 62, g => { g.translate(28, 2); const q = g.createLinearGradient(-24, 0, 24, 50); q.addColorStop(0, tone(c, .35)); q.addColorStop(.5, c); q.addColorStop(1, tone(c, -.18)); g.fillStyle = q; g.beginPath(); g.moveTo(-24, 0); g.lineTo(24, 0); g.quadraticCurveTo(12, 30, 0, 54); g.quadraticCurveTo(-12, 30, -24, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(0, 18, 7, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,60,40,.2)'; g.fillRect(-24, 0, 48, 4); }));
      for (let i = Math.max(0, past - 8); i < past; i++) pics[i % 8] = { i, c: photo(i), sp: api.spring(0, 90, 3.2) };
      let snap = null, flash = 0, flagTo = Math.min(18, past * 3), flagK = flagTo, sky = past, skyTo = past;
      const callGuests = first => { guests = TROUPE[troupe++ % 3].map((kind, i) => ({ kind, i, x: HOME[i][0], y: HOME[i][1], walk: 0, enter: first ? 1 : -.18 * i, out: 0, hop: 0, vy: 0, joy: 0, sq: api.spring(0, 240, 10), bite: -1, hit: false, sweet: 0, chew: 0, ph: i * 1.7 + troupe })); if (!first) hand('round', 0); };
      const hand = (shape, hold) => { const c = newCake(shape, api.rand); c.c = [.6, .45]; c.bub = 1; c.flips = 1; c.up = 0; c.T = TT; bring = { c, t: -1, x: 0, y: 0, a: PLATE_A, hold }; helpT = 0; helpF = flings; };   // つぎの友だちは1まい持ってくる
      callGuests(true);
      { const b = newCake('round', api.rand); b.c = [.6, .45]; b.bub = 1; b.flips = 1; b.up = 0; b.T = TT; tw.cakes.push(b); }
      const setCake = shape => { cake = newCake(shape, api.rand); cake.grow = 0; cake.base = cake.rs; cake.mode = 'pan'; cake.T = 15; thick.set(15); sq.set(0); hz = hv = 0; cued = false; cueT = 0; pokes = 0; want = null; made++; morph(); };
      function morph() { const k = smooth((cake.grow - .45) / .55); cake.rs = cake.full.map((r, i) => lerp(1, r, k) * (.2 + .8 * easeOut(cake.grow))); cake.path = blob(cake.rs); }
      const nextShape = () => SEQ[seqI++ % SEQ.length];
      setCake(nextShape()); cake.grow = 1; cake.c[0] = .2; morph();
      sfx.ambience('birds', .5); const siz = sfx.hold({ type: 'noise', kind: 'bandpass', f: 4300, q: .7, vol: 0 });

      /* ---------- 小さな道具 ---------- */
      const panC = () => [PX + pan.x, PY + pan.y];
      const puff = (x, y, r, a, vx = 0, vy = -60, life = 1.6) => { if (steam.length > 54) steam.shift(); steam.push({ x, y, r, a, vx, vy, life, t: 0, ph: api.rand() * 6 }); };
      const burst = (x, y, n, kinds, cols, v, up = 0) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + api.rand() * .5, s = v * api.range(.5, 1); motes.add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s * .7 - up, g: 420, r: api.range(6, 12), kind: api.pick(kinds), color: api.pick(cols), life: api.range(.5, 1), spin: api.range(-4, 4), rot: api.rand() * 6, drag: 1.4 }); } };
      const hopG = (q, v) => { if (q.hop < 2) q.vy = v; q.sq.kick(-2.2); };
      const crumbs = (x, y, c) => { for (let i = 0; i < 9; i++) motes.add({ x, y, vx: api.range(-150, 150), vy: api.range(-230, -40), g: 900, r: api.range(3, 7), color: mix(cookColor(c), '#ffe9b0', api.rand() * .7), life: api.range(.4, .8), drag: .6 }); };
      const layerT = c => (c.T || TT) * (1 + tw.swell.v);
      const footY = () => PLY - 7 + tw.y;
      // 塔の i 段目のまん中（お皿からの積み上げ）
      function layerPos(i) { let y = footY(), T = 0; for (let k = 0; k <= i && k < tw.cakes.length; k++) { T = layerT(tw.cakes[k]) * .9 * (1 - tw.sq.v * .5); y -= k === i ? T / 2 : T; } const c = tw.cakes[i], h = i + 1; return { x: PLX + (c ? c.ox : 0) + tw.lean.v * h * h * .9, y, T }; }
      function topPos() { const n = tw.cakes.length; if (!n) return { x: PLX, y: footY(), T: 0 }; const p = layerPos(n - 1); return { x: p.x, y: p.y - p.T / 2, T: p.T }; }

      /* ---------- はね上げる ---------- */
      const cakeR = () => PR * (.95 + .1 * smooth(Math.max(cake.c[0], cake.flips ? .5 : 0) * 1.9));   // 焼けるほど、ふっくら大きく
      const canToss = () => cake && cake.mode === 'pan' && cake.grow >= .72 && hz < 26;
      let hold = { n: 0, hi: 0, lo: 0, sx: 0, sd: 0, rev: 0, far: 0 };          // つかんでいる間のうごき
      // v = 勢い。ゆっくりでも必ず返り、低い「ぺたん」から高い「くるくる」まで変わる
      const ask = (v, dir) => { if (canToss()) toss(v, dir); else if (cake && cake.mode === 'pan') want = { v, dir, t: 1.3 }; };
      function toss(v, dir) {
        const s = clamp((v - 360) / 1050, 0, 1), ready = cake.flips > 0; flings++; peak = 0; armed = false; slow = 0; again = 0; pokes = 0; want = null; hold.n++; hold.rev = 0; if (v < 560) pan.vy -= 420;
        if (s > .82) { strongN++; if (bird.fly < 0) bird.fly = 0; } const toPoro = dir < -.75 || (s > .82 && strongN % 4 === 2);
        const to = toPoro ? 'poro' : ready ? 'plate' : 'pan', n = to === 'pan' ? (s < .36 ? 1 : s < .78 ? 3 : 5) : (s < .5 ? 2 : 4);
        fling(to, n, s, dir);
        sfx.fx('whoosh', { vol: .55 + s * .5, deg: s * 5 }); sfx.note('marimba', 2 + Math.round(s * 5), { vol: .13 }); flare = 1; grip.kick(-4);
        const [x, y] = panC(); for (let i = 0; i < 5 + s * 7; i++) motes.add({ x: x + api.range(-120, 120), y: y - 10, vx: api.range(-120, 120), vy: api.range(-420, -140) * (1 + s * .4), g: 1100, r: api.range(3, 6), color: cake.c[1 - cake.up] < .25 ? '#fff0c2' : '#ffd98a', kind: 'dot', life: .7 });
        for (let i = 0; i < 3; i++) puff(x + api.range(-90, 90), y - 20, 40, .5, api.range(-40, 40), -160, .9);
        lastKind = to + n;
      }
      function fling(to, n, s, dir) {
        const [x0, y0] = air ? [air.x, air.y] : [PX + pan.x + slide.v, PY + pan.y + 14 - cake.T * .45], e = to === 'pan' ? [PX, PY + 14 - cake.T * .45] : to === 'plate' ? (() => { const q = topPos(); return [PLX + clamp((dir || 0) * 24, -26, 26), q.y - TT * .45]; })() : [118, 968 - 158];
        const rise = to === 'pan' ? lerp(150, 475, Math.pow(s, .8)) : to === 'plate' ? lerp(280, 470, s) : 330, ya = Math.max(188, Math.min(y0, e[1]) - rise), v = Math.sqrt(2 * G * Math.max(30, y0 - ya)), T = v / G + Math.sqrt(2 * Math.max(10, e[1] - ya) / G);
        cake.mode = 'air'; air = { to, n, s, t: 0, T, x0, y0, x1: e[0], y1: e[1], v, x: x0, y: y0, a: PAN_A, psi: 0, R0: air ? air.R : cakeR(), R: cakeR(), R1: to === 'pan' ? PR * 1.03 : to === 'plate' ? TR : 104, a1: to === 'plate' ? PLATE_A : PAN_A, trail: 0, a0: air ? PAN_A : PAN_A };
        cake.show = 1;
      }
      function land() {
        const a = air; air = null; for (const i of [0, 1]) cake.c[i] = Math.max(cake.c[i], i === cake.up ? 0 : .2);
        if (a.to === 'pan' || a.to === 'plate') { if (a.n % 2) { cake.up = 1 - cake.up; cake.mir *= -1; } }
        else if (a.n % 2) { cake.up = 1 - cake.up; cake.mir *= -1; }
        if (a.to === 'pan') {
          if (a.n % 2) cake.flips++; cake.mode = 'pan'; hz = hv = 0; slide.set(0); sq.kick(6 + a.s * 7); pan.vy += 260 + a.s * 420; flare = 1; cued = false; cueT = 0;
          const [x, y] = panC(); for (let i = 0; i < 9; i++) { const q = i / 9 * TAU; puff(x + Math.cos(q) * 165, y + 14 + Math.sin(q) * 62, 40 + a.s * 16, .62, Math.cos(q) * 130, Math.sin(q) * 40 - 30, .8); }
          burst(x, y - 10, 6 + Math.round(a.s * 10), a.n > 1 ? ['star', 'spark'] : ['dot'], ['#ffe27a', '#fff3c4', '#ffc25e'], 260 + a.s * 160, 120);
          sfx.fx('thud', { vol: .5 + a.s * .35, deg: 2 }); sfx.fx('rub', { vol: .5, deg: 5 }); sfx.note('marimba', a.n > 3 ? 7 : a.n > 1 ? 5 : 3, { vol: .15, delay: .05 }); if (a.n > 1) sfx.fx('sparkle', { vol: .5, delay: .1 });
          cheer(.7 + a.s * .8); shake = 3 + a.s * 5;
        } else if (a.to === 'poro') { cake.mode = 'head'; poro.hat = .001; poro.sq.kick(7); sfx.fx('pop', { vol: .8, deg: 4 }); sfx.fx('giggle', { delay: .12 }); cheer(1.2); air = a; burst(118, 800, 8, ['star', 'heart'], ['#ffe27a', '#ff9db6'], 230, 120); }
        else {
          if (eat.on || show.t >= 0) finishMeal(); const q = topPos(); cake.ox = clamp(a.x1 - PLX, -26, 26) + api.range(-7, 7); cake.mode = 'stack'; cake.T = clamp(thick.v, 33, 42); for (const i of [0, 1]) cake.c[i] = Math.max(cake.c[i], .3); tw.cakes.push(cake); cake = null;
          tw.sq.kick(4.4 + a.s * 3); tw.lean.kick(api.range(-1, 1) * 12 + a.s * 12); tw.plate.kick(3); const n = tw.cakes.length; sfx.fx('thud', { vol: .6 }); sfx.note('marimba', n * 2 - 1, { vol: .17 }); sfx.note('bell', n * 2 - 1, { vol: .08, delay: .06 });
          for (let i = 0; i < 8; i++) { const w = i / 8 * TAU; puff(q.x + Math.cos(w) * 130, q.y + Math.sin(w) * 40, 34, .55, Math.cos(w) * 110, Math.sin(w) * 30 - 30, .7); } burst(q.x, q.y - 20, 10, ['star', 'spark'], ['#ffe27a', '#ffb45e', '#fff3c4'], 280, 150);
          for (const g of guests) { hopG(g, 260 + n * 30); g.joy = 1.2; } cheer(1); shake = 3; ladleWait = .05;
          checkTower();                                                         // 塔が完成するのは、子どものケーキが乗ったときだけ
        }
      }
      const checkTower = () => { if (tw.cakes.length >= GOAL && show.t < 0 && show.t > -2) { if (show.t > -1) return; show.t = -.35; show.n++; ladleWait = show.n % 3 === 2 ? 4 : 3.1; } };
      const cheer = v => { poro.joy = Math.max(poro.joy, v); for (const g of guests) g.joy = Math.max(g.joy, v * .8); };

      /* ---------- 塔ができたとき ---------- */
      function addTop(d, fast) { const o = { k: d[0], u: d[1], v: d[2], h: d[3], s: d[4], z: 560, vz: fast ? 500 : 60, down: false, sq: api.spring(0, 320, 11), note: show.tops.length }; let i = 0; while (i < show.tops.length && show.tops[i].v * 100 + show.tops[i].h < o.v * 100 + o.h) i++; show.tops.splice(i, 0, o); }
      function extraTop(x) { if (show.tops.length > 19) return false; const q = topPos(), u = clamp((x - q.x) / TR, -.8, .8), v = api.range(-.55, .72) * Math.sqrt(1 - u * u), k = api.pick(show.n % 2 ? ['blueberry', 'strawberry', 'star', 'raspberry'] : ['blueberry', 'cherry', 'cream', 'mint']); addTop([k, u, v, 0, api.range(.7, .95)], true); return true; }
      // 3つの出しもの: 0 はちみつの塔に寄る / 1 ホットケーキが空でくるくる回る / 2 明かりを消して、ろうそくの夜
      function stepShow(dt) {
        const w = show.t, S = show; S.t += dt; const at = q => w < q && S.t >= q;
        if (at(0)) { S.kind = (S.n - 1) % 3; S.th = THEMES[(S.n - 1) % 4]; S.syr = 0; S.tops.length = 0; S.drips = drips(api.rand, 9); S.fired = 0; S.lit = 0; S.done = false; S.spin = 0; S.sv = 0; camTo = S.kind === 1 ? 0 : 1; tw.vy = -760; tw.swell.to = .3; sfx.fx('whoosh', { vol: .8 }); sfx.note('bass', 0, { vol: .16 }); for (const g of guests) g.joy = 1; }
        if (S.kind === 1) { stepRing(dt, at); return; } const night = S.kind === 2;
        if (night) { // 空からチョコがぽとん → とろり
          if (at(.98)) { S.syr = .22; tw.sq.kick(7); sfx.fx('drop', { deg: -4 }); sfx.fx('thud', { vol: .5 }); const q = topPos(); burst(q.x, q.y - 6, 10, ['dot'], [S.th.syrup, S.th.lite], 240, 160); }
          if (S.t > .98) S.syr = Math.min(2.3, S.syr + dt * 1.15);
        } else {
          if (at(1.0)) pourSnd.set({ vol: .02 }); if (S.t > 1.28) S.syr = Math.min(2.3, S.syr + dt * 1.05);
          if (S.t > 1.0 && S.t < 2.3 && Math.floor(S.t * 9) !== Math.floor(w * 9)) sfx.tone({ f: 330 + 60 * Math.sin(S.t * 9), to: 520, dur: .09, vol: .035 });
          if (at(2.3)) pourSnd.set({ vol: 0 });
        }
        const L = night ? [...S.th.tops, ['candle', -.62, -.3, 0, 1.15], ['candle', .62, -.3, 0, 1.15], ['candle', -.34, .28, 0, 1.25], ['candle', .36, .28, 0, 1.25]] : S.th.tops, gap = night ? .085 : .125;
        for (let i = S.fired; i < L.length; i++) { const last = i === L.length - 1, when = last ? 2.3 : 1.35 + i * gap; if (S.t >= when) { addTop(L[i], last); S.fired = i + 1; } }
        if (at(2.72)) { // いちばんきれいな瞬間
          const q = topPos(); joyNow(q.x, q.y - 60); sweep = 0; rays = night ? 0 : 1.15; shake = night ? 3 : 6; tw.sq.kick(3);
          burst(q.x, q.y - 50, night ? 14 : 22, ['star', 'heart', 'spark'], ['#ffe27a', '#ff9db6', '#fff3c4', S.th.lite], 460, 200); if (night) { S.lit = 1; sfx.fx('sparkle', { vol: .7 }); }
          for (let i = 0; i < (night ? 11 : 18); i++) motes.add({ x: api.range(640, 1500), y: api.range(330, 420), vx: api.range(-20, 20), vy: api.range(40, 110), drag: 0, r: api.range(7, 12), kind: api.pick(['petal', 'petal', 'star', 'heart']), color: api.pick(['#ffb3c4', '#ffe27a', '#fff4dc', S.th.lite]), life: api.range(2, 3.4), sway: 50, rot: api.rand() * 6, spin: 1.6 });
        }
        if (night && S.lit) { S.lit = Math.min(3, S.lit + dt); if (Math.floor(S.t * 15) !== Math.floor(w * 15)) for (const o of S.tops) if (o.k === 'candle' && api.rand() < .7) { const [x, y] = wick(o), a = -PI / 2 + api.range(-1.1, 1.1), v = api.range(120, 330); motes.add({ x, y: y - 8, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 460, r: api.range(4, 8), kind: 'spark', color: api.pick(['#ffe27a', '#fff3c4', '#ffb45e', '#ff9db6']), life: api.range(.35, .7) }); } }
        if (night && at(4.0)) { S.lit = 0; sfx.fx('whoosh', { vol: .6, deg: 4 }); sfx.fx('cheer', { vol: .5, delay: .15 }); for (const g of guests) { g.sq.kick(-5); g.joy = 1.6; g.puff = .5; } for (const o of S.tops) if (o.k === 'candle') { const [x, y] = wick(o); puff(x, y - 8, 20, .8, 0, -60, 1.3); } }
        if (at(night ? 4.5 : 3.85)) { eat.on = true; eat.t = 0; eat.i = 0; eat.step = 0; eat.fast = false; S.t = -1; S.done = true; for (let i = S.tops.length - 1; i >= 0; i--) if (S.tops[i].k === 'candle') { const o = S.tops[i], [x, y] = wick(o); S.tops.splice(i, 1); bits.push({ k: 'candle', s: o.s, x0: x, y0: y + 70 * o.s, x1: x + (x - PLX) * 2.2, y1: -260, t: -api.rand() * .12, T: .62 }); motes.add({ x, y: y + 30, vy: -120, r: 12, kind: 'star', color: '#ffd1e2', life: .7 }); } }
      }
      // ごほうびの合図は1回だけ。ここで思い出も書く
      function joyNow(x, y) { api.spark(x, y); if (api.memo) api.memo.n = show.n; sfx.fx('cheer'); sfx.fx('sparkle', { delay: .3 }); for (const g of guests) { hopG(g, 420); g.joy = 2.6; } poro.joy = 2.6; poro.vy = 380; }
      const wick = o => { const q = topPos(), R = TR * (1 + tw.swell.v * .16) * .97; return [q.x + o.u * R * .94, q.y + o.v * R * PSY * .94 - o.h - o.z + 5 - 70 * o.s]; };
      // 空のメリーゴーラウンド
      function ringPos(i, n) { const S = show, a = i / n * TAU + S.spin, l = smooth(clamp((S.t - .3 - (n - 1 - i) * .13) / .7, 0, 1)), p = layerPos(i), d = Math.sin(a), X = CX + Math.cos(a) * 330, Y = CY + d * 96 + Math.sin(t * 3 + i * 1.7) * 9; return { x: lerp(p.x, X, l), y: lerp(p.y, Y, l) - Math.sin(l * PI) * 60, R: TR * lerp(1 + tw.swell.v * .16, .84 + .2 * d, l), a: lerp(PLATE_A, .62 + .16 * Math.sin(t * 2.2 + i), l), psi: l * Math.sin(S.spin * 1.5 + i) * .5, l, d }; }
      function stepRing(dt, at) {
        const S = show, C = tw.cakes, n = C.length; S.sv += (1.9 - S.sv) * dt * 1.4; S.spin += S.sv * dt;
        for (let i = 0; i < n; i++) { if (at(.3 + (n - 1 - i) * .13)) { sfx.fx('whoosh', { vol: .5, deg: i * 2 }); sfx.note('marimba', 3 + (n - i) * 2, { vol: .15 }); } if (at(1.15 + i * .2)) { C[i].hat = .001; const p = ringPos(i, n); sfx.fx('pop', { vol: .6, deg: 2 + i }); burst(p.x, p.y - 30, 6, ['heart', 'dot'], ['#fff3f6', S.th.lite], 150, 90); } if (C[i].hat) C[i].hat = Math.min(1, C[i].hat + dt * 3.6); }
        if (S.t < 3.5 && Math.floor(S.t * 14) !== Math.floor((S.t - dt) * 14) && S.t > .9) { const i = Math.floor(S.t * 14) % Math.max(1, n), p = ringPos(i, n); motes.add({ x: p.x, y: p.y + 14, vx: api.range(-20, 20), vy: 30, r: api.range(7, 11), kind: api.pick(['spark', 'heart', 'petal']), color: api.pick(['#ffe27a', '#ff9db6', '#fff3c4', S.th.lite]), life: .9, spin: 2 }); if (S.t < 2.3) sfx.note('musicbox', Math.floor(S.t * 14) % 8, { vol: .06 }); }
        for (const h of HANG) if (!h.hit && S.t > 1 && C.some((c, i) => { const p = ringPos(i, n); return !c.fly && Math.abs(p.x - h.x) < 90; })) { h.hit = 1; h.sp.kick(api.range(-2, 2)); }
        if (at(2.35)) { joyNow(CX, CY); sweep = 0; rays = 1.2; shake = 5; burst(CX, CY, 26, ['star', 'heart', 'spark'], ['#ffe27a', '#ff9db6', '#fff3c4', S.th.lite], 560, 160); S.sv = 6; for (let i = 0; i < 16; i++) motes.add({ x: api.range(200, 1300), y: api.range(60, 200), vx: api.range(-20, 20), vy: api.range(50, 120), drag: 0, r: api.range(7, 12), kind: api.pick(['petal', 'star', 'heart']), color: api.pick(['#ffb3c4', '#ffe27a', '#fff4dc', S.th.lite]), life: api.range(2, 3.2), sway: 50, rot: api.rand() * 6, spin: 1.6 }); }
        // 1まいずつ、友だちの口へ
        let left = 0; for (let i = 0; i < n; i++) { const c = C[i], g = guests[i % 4]; if (at(3.7 + i * .26)) { const p = ringPos(i, n); c.fly = .0001; c.fx = p.x; c.fy = p.y; c.fR = p.R; c.fa = p.a; c.fp = p.psi; sfx.fx('whoosh', { vol: .5, deg: i }); } if (c.fly && !c.gone) { c.fly += dt / .52; g.open = .2; if (c.fly >= 1) { c.gone = true; g.sweet = 1; g.chew = 1.1; g.joy = 1.6; g.sq.kick(5); sfx.fx('yum', { vol: .7, deg: (g.i - 1.5) * 2 }); sfx.fx('crumble', { vol: .5 }); crumbs(g.x, g.y - 80, .5); } } if (!c.gone) left++; }
        if (!left && S.t > 3.8) { S.t = -1; tw.cakes.length = 0; mealDone(); }
      }
      const pourSnd = sfx.hold({ type: 'noise', kind: 'lowpass', f: 700, q: .8, vol: 0 });

      /* ---------- あーん ---------- */
      const outer = g => g.i === 0 || g.i === 3;                                       // 外がわの2人へは、ひときれが飛んでいく（となりと重ならない）
      function startBite(g) { if (g.bite >= 0) return false; g.bite = 0; g.hit = false; return true; }
      function chomp(g) {
        const n = tw.cakes.length; if (!n) return; const q = topPos(), side = g.x < PLX ? -1 : 1, far = outer(g), mx = g.x + (far ? 0 : side * -46), my = g.y - (far ? 104 : 84), T = far ? .28 : .24;
        if (show.tops.length && eat.step < 4) { let i = show.tops.findIndex(o => o.h === 0 && (o.u < 0) === (side < 0)); if (i < 0) i = 0; const o = show.tops.splice(i, 1)[0]; bits.push({ k: o.k, s: o.s, x0: q.x + o.u * TR, y0: q.y + o.v * TR * PSY - o.h, x1: mx, y1: my, t: 0, T }); sfx.fx('pop', { vol: .6, deg: eat.step * 2 }); }
        else {
          const c = tw.cakes[n - 1]; if (far) bits.push({ k: 'piece', s: 1.5, x0: q.x + side * TR * .7, y0: q.y - 6, x1: mx, y1: my, t: 0, T });
          if (c.bites.length < 6) { const a = (side < 0 ? PI : 0) + api.range(-.3, .3) * side * -1; for (const [da, d, r] of [[0, 1.02, .4], [-.3, .92, .2], [.3, .92, .2]]) c.bites.push({ x: Math.cos(a + da) * d, y: Math.sin(a + da) * d, r }); c.rs = bitten(c.full, c.bites); c.path = blob(c.rs); }
          else { tw.cakes.pop(); if (tw.cakes.length) tw.swell.to = .16; if (tw.cakes.length <= 2) camTo = 0; for (const o of show.tops) { const h = api.pick(guests); bits.push({ k: o.k, s: o.s, x0: q.x + o.u * TR, y0: q.y + o.v * TR * PSY - o.h, x1: h.x, y1: h.y - 84, t: -api.rand() * .15, T: .3 }); } show.tops.length = 0; }
          crumbs(q.x + side * TR * .8, q.y, c.c[c.up]); sfx.fx('crumble', { vol: .5 }); sfx.fx('yum', { vol: .7, deg: (g.i - 1.5) * 2 });
        }
        eat.step++; g.sweet = 1; g.chew = .9; g.joy = 1.4; tw.sq.kick(2.4); tw.lean.kick(side * -7);
        if (!tw.cakes.length) mealDone();
      }
      function mealDone() {
        eat.on = false; camTo = 0; tw.swell.set(0); if (show.syr > 1.3) { smear = 1; smearC = show.th; } show.syr = 0; show.done = false; show.lit = 0; show.tops.length = 0; sfx.fx('giggle'); sfx.note('bell', 5, { vol: .1 }); eat.wait = 1.15; tw.plate.kick(5);
        for (const g of guests) { g.joy = 2; hopG(g, 380); motes.add({ x: g.x, y: g.y - 150, vy: -70, r: 15, kind: 'heart', color: '#ff8fa6', life: 1.4 }); }
        // 記念の写真が1まい、壁へ飛んでいく。旗も3つふえる
        const i = show.n - 1; snap = { i, c: photo(i), t: 0 }; sfx.fx('tick', { vol: .9, deg: 5 }); sfx.fx('sparkle', { vol: .5 }); flash = 1; flagTo = Math.min(18, show.n * 3);
      }
      function finishMeal() { if (!eat.on && show.t < 0) return; show.t = -1; crumbs(PLX, PLY - 60, .6); tw.cakes.length = 0; mealDone(); }

      /* ---------- 触る ---------- */
      const toWorld = (x, y) => { if (cam < .001) return [x, y]; const e = smooth(cam), z = 1 + .4 * e, X = lerp(PLX, 690, e), Y = lerp(700, 610, e); return [(x - X) / z + PLX, (y - Y) / z + 700]; };
      const onPan = (x, y) => { const X = x - PX - pan.x, Y = y - PY - pan.y; if ((X / 285) ** 2 + ((Y - 14) / 165) ** 2 < 1) return true; const ax = 170, ay = 84, dx = GRIP.x + 66 - ax, dy = GRIP.y + 44 - ay, u = clamp(((X - ax) * dx + (Y - ay) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(X - ax - dx * u, Y - ay - dy * u) < 82; };
      function grab(x, y) { held = true; fx = gx = x; fy = gy = y; gx -= pan.x * 2; gy -= pan.y; slow = 0; armed = true; peak = 0; again = 0; hold = { n: 0, hi: 0, lo: 0, sx: x, sd: 0, rev: 0, far: 0 }; grip.kick(5); sq.kick(-2.4); pan.vy += 70; sfx.fx('tick', { vol: .8, deg: -3 }); sfx.fx('rub', { vol: .25, deg: 6 }); flare = Math.max(flare, .6); const [X, Y] = panC(); motes.add({ x, y, r: 46, kind: 'ring', color: '#fff3c4', life: .4 }); for (let i = 0; i < 3; i++) motes.add({ x: X + api.range(-190, 190), y: Y + api.range(-20, 60), vx: api.range(-60, 60), vy: api.range(-260, -120), g: 1000, r: api.range(2.5, 4.5), color: '#ffe9ae', life: .5 }); }
      function touch(x, y) {
        const near = (a, b, r) => Math.hypot(x - a, y - b) < r;
        if (show.t >= 0 && show.kind === 1) { show.sv = Math.min(8, show.sv + 1.8); sfx.note('musicbox', Math.floor(api.rand() * 8), { vol: .12 }); motes.add({ x, y, r: 44, kind: 'ring', color: '#ffb3c4', life: .4 }); for (let i = 0; i < 5; i++) motes.add({ x, y, vx: api.range(-150, 150), vy: api.range(-230, -40), g: 300, r: 10, kind: i % 2 ? 'heart' : 'spark', color: i % 2 ? '#ff9db6' : '#ffe27a', life: .7 }); return; }
        if ((cam > .5 && !eat.on) || show.t >= 0) { if (Math.abs(x - PLX) < 430 && show.t > .9 && extraTop(x)) { sfx.fx('drop', { deg: api.range(0, 5) }); tw.lean.kick((PLX - x) * .02); } motes.add({ x, y, r: 40, kind: 'ring', color: '#fff3c4', life: .4 }); for (let i = 0; i < 4; i++) motes.add({ x, y, vx: api.range(-130, 130), vy: api.range(-200, -40), g: 300, r: 9, kind: 'spark', color: '#ffe27a', life: .6 }); return; }
        for (const g of guests) if (near(g.x, g.y - 70, 66)) { hopG(g, 330); g.joy = 1.2; sfx.fx('giggle', { deg: g.i * 1.5 - 2 }); if (eat.on && tw.cakes.length) startBite(g); motes.add({ x: g.x, y: g.y - 150, vy: -60, r: 11, kind: 'heart', color: '#ff9db6', life: .9 }); return; }
        if (tw.cakes.length && Math.abs(x - PLX) < 215 && y > topPos().y - 70 && y < PLY + 80) { tw.sq.kick(3.4); tw.lean.kick((PLX - x) * .09); sfx.note('marimba', clamp(Math.round((PLY - y) / 30), 0, 9), { vol: .14 }); puff(x, y, 34, .5); if (eat.on) { const g = guests[(eat.i++) % guests.length]; startBite(g); } motes.add({ x, y, r: 34, kind: 'ring', color: '#fff3c4', life: .4 }); return; }
        if (near(118, 890, 92)) { poro.vy = 360; poro.joy = 1.4; poro.sq.kick(-3); sfx.fx('giggle', { deg: 3 }); motes.add({ x: 118, y: 790, vy: -60, r: 11, kind: 'star', color: '#ffe27a', life: .9 }); return; }
        if (near(120, 620, 92)) { kettle.sp.kick(4); kettle.v = 300; kettle.puff = .7; sfx.tone({ f: 620, to: 780, dur: .3, attack: .08, vol: .05 }); sfx.fx('tick'); puff(226, 598, 34, .8, 60, -70, 1); return; }
        if (near(276, 930, 92)) { bowl.kick(5); sfx.fx('drop', { deg: -3 }); for (let i = 0; i < 6; i++) motes.add({ x: 276 + api.range(-30, 30), y: 914, vx: api.range(-120, 120), vy: api.range(-330, -160), g: 1000, r: api.range(4, 8), color: '#fdeab4', life: .6 }); return; }
        if (near(1290, 940, 84)) { berry.kick(5); sfx.fx('pop', { deg: 4 }); motes.add({ x: 1290, y: 880, vy: -60, r: 11, kind: 'heart', color: '#ff8f86', life: .9 }); motes.add({ x, y, r: 36, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        for (const h of HANG) if (Math.abs(x - h.x) < 58 && y < 80 + h.h && y > 40) { h.sp.kick((x < h.x ? 1 : -1) * 3.4); sfx.note('musicbox', h.i * 2, { vol: .13 }); motes.add({ x, y, r: 36, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        for (const s of TRINK) if (Math.abs(x - s.x) < 46 && y > 300 && y < 450) { s.sp.kick(7); sfx.note('musicbox', 5 + s.i, { vol: .13 }); motes.add({ x: s.x, y: s.y - 96, vy: -40, r: 12, kind: 'spark', color: '#ffe27a', life: .6 }); motes.add({ x, y, r: 34, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        if (x > 236 && x < 676 && y > 70 && y < 470) { wind.kick((x < 455 ? 1 : -1) * 2.4); if (bird.fly < 0) bird.fly = 0; sfx.tone({ f: 1700, to: 2050, dur: .07, vol: .03, attack: .012 }); sfx.tone({ f: 1850, to: 2200, dur: .07, vol: .03, delay: .12, attack: .012 }); for (let i = 0; i < 4; i++) motes.add({ x, y, vx: api.range(-90, 90), vy: api.range(-90, 40), g: 60, r: 8, kind: 'petal', color: api.pick(['#ffb3c4', '#fff4dc', '#ffd98a']), life: 1.1, spin: 2, sway: 30 }); motes.add({ x, y, r: 34, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        // 台や壁: 粉がふわっと舞う
        for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; puff(x + Math.cos(a) * 12, y + Math.sin(a) * 7, 32, .75, Math.cos(a) * 90, Math.sin(a) * 40 - 20, .7); } motes.add({ x, y, r: 38, kind: 'ring', color: '#ffffff', life: .4 }); sfx.fx(y > 588 ? 'thud' : 'tick', { vol: .35, deg: 4 });
      }
      let dirX = 0, lowFy = 0, rayL = 0, steamT = 0, sizV = 0;
      const lift = (q, dt, gr = 1700) => { if (q.vy || q.hop > 0) { q.hop += q.vy * dt; q.vy -= gr * dt; if (q.hop <= 0) { q.hop = 0; if (q.vy < -120) q.sq.kick(2.4); q.vy = 0; } } q.sq.step(dt); };
      const focus = () => show.t >= 0 && show.kind === 1 ? [CX, CY] : air ? [air.x, air.y] : bring && bring.t >= 0 ? [bring.x, bring.y] : show.t >= 0 || eat.on ? [PLX, topPos().y - 30] : ladle > .1 ? [PX, 560] : [PX + pan.x, PY + pan.y - 20];

      function update(dt) {
        t += dt; motes.update(dt); grip.step(dt); sq.step(dt); thick.step(dt); tw.sq.step(dt); tw.lean.step(dt); tw.swell.step(dt); tw.plate.step(dt); bowl.step(dt); berry.step(dt); wind.step(dt); kettle.sp.step(dt);
        flare = Math.max(0, flare - dt * 1.8); shake = Math.max(0, shake - dt * 16); sweep += dt; smear = Math.max(0, smear - dt * .75);
        for (const h of HANG) { h.sp.step(dt); h.hit = Math.max(0, h.hit - dt); } for (const s of TRINK) s.sp.step(dt);
        if (Math.floor(t * .5) !== Math.floor((t - dt) * .5)) wind.kick(api.range(-.25, .25));
        // フライパン: 指を追うばね
        let tx = 0, ty = 0, k = 260, d = 17; slide.to = 0; if (held) { const up = gy - fy; ty = up > 0 ? -(up < 150 ? up : Math.min(215, 150 + (up - 150) * .22)) : Math.min(46, -up * .6); tx = clamp((fx - gx) * .5, -85, 118); k = 1500; hold.hi = Math.max(hold.hi, up); hold.lo = Math.max(hold.lo, -up); d = 60; dirX = (fx - gx) / Math.max(70, up); slide.to = clamp((fx - gx) * .09, -20, 24); lowFy = Math.min(lowFy, fy); if (!armed && (fy > lowFy + 42 || pan.y > -45) && cake && cake.mode === 'pan') { armed = true; peak = 0; slow = 0; } }
        const vx0 = pan.vx; for (let i = 0; i < 2; i++) { const h = dt / 2; pan.vx += ((tx - pan.x) * k - pan.vx * d) * h; pan.vy += ((ty - pan.y) * k - pan.vy * d) * h; pan.x += pan.vx * h; pan.y += pan.vy * h; }
        slide.vel -= (pan.vx - vx0) * .5; slide.step(dt); slide.v = clamp(slide.v, -30, 30);
        const vu = -pan.vy; if (vu > peak) peak = vu;
        if (canToss()) {
          if (want) toss(want.v, want.dir);
          else if (armed && peak > 330 && vu < peak * .62) { toss(peak, dirX); lowFy = fy; }
          else if (held && armed && pan.y < -78 && (slow += dt) > .2) { toss(350 + clamp(-pan.y - 78, 0, 90), dirX); lowFy = fy; }   // ゆっくり持ち上げても、とちゅうで返る
          else if (held && !armed && hz <= 0 && (again += dt) > 1.2) { armed = true; again = 0; slow = 0; lowFy = fy; }
        } else if (cake && cake.mode === 'pan' && Math.abs(pan.vy) > 200) sq.vel += pan.vy * dt * .03;
        if (want && (want.t -= dt) <= 0) want = null; if (vu <= 0) peak = 0;
        if (hz > 0) { hz += hv * dt; hv -= 1500 * dt; if (hz <= 0) { hz = 0; if (hv < -40) { sq.kick(2.2); sfx.fx('thud', { vol: .22, deg: 5 }); } hv = 0; } }
        // 焼ける・ふくらむ
        let sizTo = .0025;
        if (cake) {
          const down = 1 - cake.up;
          if (cake.mode === 'pan') {
            if (cake.grow < 1) { cake.grow = Math.min(1, cake.grow + dt / .72); morph(); }
            if (cake.grow > .85 && hz < 8) { const c = cake.c[down]; cake.c[down] = Math.min(1, c + dt * (c < .62 ? (cake.flips ? .44 : .42) : .045)); sizTo = .010 + .006 * (1 - c); }
            if (!cake.flips) cake.bub = Math.max(cake.bub, clamp(cake.c[0] * 1.6, 0, 1)); 
            if (cake.c[down] > (cake.flips ? .3 : .44) && !held && hz <= 0 && (cueT -= dt) <= 0) { // 返しどき: 生地がぽこっとはね、ふちが光る。待っている間もくり返す
              const [x, y] = panC(), first = !cued; cued = true; cueT = 1.9; hz = .5; hv = first ? 250 : 215; sq.kick(first ? -5 : -3); if (first) { sfx.note('bell', 7, { vol: .08 }); sfx.note('bell', 9, { vol: .06, delay: .1 }); flare = Math.max(flare, .6); poro.joy = Math.max(poro.joy, .9); }
              for (let i = 0; i < 7; i++) { const q = i / 7 * TAU + t; if (first) motes.add({ x: x + Math.cos(q) * 185, y: y + 8 + Math.sin(q) * 72, vy: -80, r: api.range(9, 14), kind: 'spark', color: '#ffe27a', life: api.range(.6, 1.1), spin: 1 }); puff(x + Math.cos(q) * 150, y + 6 + Math.sin(q) * 56, 36, .6, Math.cos(q) * 46, -96, 1.2); }
            }
          }
          thick.to = 12 + 24 * smooth(cake.c[0] * 1.9) + (cake.flips ? 4 : 0); cake.T = thick.v;
        }
        sizV += (sizTo - sizV) * .08; siz.set({ vol: sizV, f: 4000 + 500 * Math.sin(t * 3.1) });
        // 空中
        if (air && cake && cake.mode === 'air') {
          const a = air; a.t += dt; const u = clamp(a.t / a.T, 0, 1), cx = a.to === 'pan' ? PX + pan.x : a.x1, cy = a.to === 'pan' ? PY + pan.y + 14 - cake.T * .45 : a.to === 'plate' ? Math.min(a.y1, topPos().y - TT * .45) : a.y1, w = smooth(u / .82), show1 = 1.02 * Math.sin(PI * clamp((u - .4) / .6, 0, 1));
          a.x = lerp(a.x0, cx, u); a.y = a.y0 - a.v * a.t + .5 * G * a.t * a.t + (cy - a.y1) * u; a.psi = a.n * PI * w; a.a = lerp(a.a0, a.a1, u) + a.psi + show1; a.a += .3 * Math.min(1, u * 6, (1 - u) * 6) * Math.sin(2 * a.a); a.R = lerp(a.R0, a.R1, u) * (1 + .12 * Math.sin(PI * u));
          a.trail += dt; if (a.trail > .05) { a.trail = 0; puff(a.x, a.y + 10, 30 + a.s * 12, .5, api.range(-15, 15), 10, .7); if (a.s > .5) motes.add({ x: a.x + api.range(-70, 70), y: a.y + api.range(-40, 40), vy: 40, r: api.range(6, 11), kind: 'spark', color: '#ffe27a', life: .6 }); }
          for (const h of HANG) if (!h.hit && a.y < 440 && Math.abs(a.x - h.x) < 150) { h.hit = 1.2; h.sp.kick((a.x < h.x ? 1 : -1) * api.range(1.6, 2.8)); sfx.note('musicbox', h.i * 2, { vol: .07 }); }
          if (a.s > .7 && a.y < 260 && wind.vel < 3) wind.kick(.5);
          if (a.to === 'plate' && eat.on) eat.fast = true;
          if (u >= 1) land();
        }
        if (poro.hat > 0) { poro.hat += dt; if (air) { air.x = 118 + Math.sin(poro.hat * 9) * 5; air.y = 968 - 154 - poro.hop + poro.sq.v * 40; air.a = PAN_A; air.psi = 0; } if (poro.hat > .62) { poro.hat = 0; poro.vy = 430; poro.sq.kick(-4); const r = cake.flips > 0, s = .45; fling(r ? 'plate' : 'pan', r ? 2 : 3, s, 0); sfx.fx('whoosh', { vol: .8, deg: 3 }); sfx.fx('giggle', { vol: .8, deg: 2 }); } }
        // おたまで生地をつぐ
        if (!cake && ladle < 0 && (ladleWait -= dt) <= 0) { ladle = 0; bowl.kick(4); sfx.fx('drop', { vol: .6, deg: -4 }); }
        if (ladle >= 0) { const w = ladle; ladle += dt * 1.25; if (w < .5 && ladle >= .5) { setCake(nextShape()); sfx.fx('rub', { vol: .7, deg: 5 }); poro.joy = Math.max(poro.joy, .5); } if (w > .5 && ladle < 1.4 && Math.floor(w * 7) !== Math.floor(ladle * 7)) sfx.tone({ f: 230 + ladle * 160, to: 330 + ladle * 190, dur: .08, vol: .05 }); if (ladle > 1.95) ladle = -1; }
        // 湯気
        steamT += dt; if (steamT > .17) { steamT = 0; if (cake && cake.mode === 'pan' && cake.grow > .8) { const [x, y] = panC(), c = cake.c[1 - cake.up]; for (let i = 0; i < (c > .3 ? 2 : 1); i++) puff(x + api.range(-130, 130), y - 25, 28 + c * 36, .16 + c * .62, api.range(-12, 12), -75 - c * 60, 1.8); } if (tw.cakes.length > 1 && api.rand() < .5 && show.t < 0) { const q = topPos(); puff(q.x + api.range(-70, 70), q.y - 10, 26, .26, 0, -55, 1.5); } if (api.rand() < .55) puff(230, 598, 17, .4, 26, -46, 1.5); }
        for (let i = steam.length - 1; i >= 0; i--) { const p = steam[i]; p.t += dt; if (p.t > p.life) { steam.splice(i, 1); continue; } p.x += (p.vx + Math.sin(p.t * 3 + p.ph) * 14) * dt; p.y += p.vy * dt; p.vx *= .97; p.vy = p.vy * .985 - .3; }
        // 塔・かざり・ごほうび
        if (tw.vy || tw.y < 0) { tw.y += tw.vy * dt; tw.vy += 2600 * dt; if (tw.y >= 0 && tw.vy > 0) { tw.y = 0; tw.vy = 0; tw.sq.kick(7); tw.plate.kick(5); shake = 9; sfx.fx('thud', { vol: 1, deg: -3 }); sfx.note('bass', 0, { vol: .18 }); for (const g of guests) hopG(g, 330); for (let i = 0; i < 14; i++) { const w = i / 14 * TAU; puff(PLX + Math.cos(w) * 190, PLY + 12 + Math.sin(w) * 64, 46, .75, Math.cos(w) * 190, Math.sin(w) * 50 - 30, .9); } } }
        if (show.t > -1) { if (show.t < 0) { show.t = Math.min(0, show.t + dt); if (show.t === 0) { show.t = -.0001; stepShow(dt); } } else stepShow(dt); }
        for (const o of show.tops) { o.sq.step(dt); if (!o.down) { o.vz += 2400 * dt; o.z -= o.vz * dt; if (o.z <= 0) { o.z = 0; o.down = true; o.sq.kick(6); tw.sq.kick(1.3); sfx.note('marimba', Math.min(12, o.note + 2), { vol: .13 }); const q = topPos(); motes.add({ x: q.x + o.u * TR, y: q.y + o.v * TR * PSY - o.h, r: 30, kind: 'ring', color: '#fff3c4', life: .35 }); } } }
        for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t > b.T) bits.splice(i, 1); }
        if (eat.on) { eat.t += dt; if (eat.t > (eat.fast ? .07 : camTo ? .24 : .17)) { eat.t = 0; for (let j = 0; j < 4; j++) { const g = guests[[0, 3, 1, 2][eat.i++ % 4]]; if (g && g.enter >= 1 && startBite(g)) break; } } }
        if (eat.wait > 0 && (eat.wait -= dt) <= 0) { leaving = guests; for (const g of leaving) g.out = .001 + g.i * .09; callGuests(false); }
        const night = show.kind === 2 && show.t > .15 && show.t < 4.05; dark = clamp(dark + (night ? dt * 1.5 : -dt * 1.1), 0, 1); sky += clamp(skyTo - sky, 0, dt * .4);
        flash = Math.max(0, flash - dt * 2.6); if (flagK < flagTo) { const f = Math.floor(flagK); flagK = Math.min(flagTo, flagK + dt * 4); if (Math.floor(flagK) !== f) sfx.note('marimba', 4 + f % 6, { vol: .08 }); }
        for (const p of pics) if (p) p.sp.step(dt); if (snap) { snap.t += dt / 1.15; if (snap.t >= 1) { const p = pics[snap.i % 8] = { i: snap.i, c: snap.c, sp: api.spring(0, 90, 3.2) }, [x, y] = SPOT[snap.i % 8]; p.sp.kick(4); sfx.fx('pop', { vol: .7, deg: 3 }); sfx.note('bell', 4, { vol: .08 }); burst(x, y, 8, ['star', 'heart'], ['#ffe27a', '#ff9db6'], 170, 60); skyTo = snap.i + 1; snap = null; } }
        // ゆっくり遊ぶ子には、友だちがもう1まい手つだう（遊んでいない間は出さない。最後の1まいは必ず子どもが返す）
        if (!bring && show.t < 0 && !eat.on && eat.wait <= 0 && helpT >= 0 && (helpT += dt) > 9.5 && flings - helpF >= 2) { const near = cake && (cake.flips > 0 || cake.mode !== 'pan') ? 1 : 0; if (tw.cakes.length + near < GOAL - 1 && guests[2] && guests[2].enter >= 1) { hand(api.pick(['heart', 'star', 'flower']), .6); helpT = -1; sfx.fx('pop', { vol: .7, deg: 3 }); guests[2].joy = 1.6; } else if (tw.cakes.length >= GOAL - 1) helpT = -1; }
        if (bring) { const g = guests[2]; bring.hold = Math.max(0, bring.hold - dt); if (bring.t < 0) { const e = clamp(g.enter, 0, 1); bring.x = e < 1 ? lerp(1660, g.x, easeOut(e)) : g.x; bring.y = g.y - 196 - g.hop - Math.abs(Math.sin(e * PI * 6)) * 30 * (1 - e * .5); if (g.enter < 0) bring.x = 1700; if (g.enter >= 1 && bring.hold <= 0 && show.t < 0 && !eat.on) { bring.t = 0; bring.x0 = bring.x; bring.y0 = bring.y; g.sq.kick(-4); hopG(g, 260); sfx.fx('whoosh', { vol: .6, deg: 3 }); } } else { bring.t += dt / .62; const u = Math.min(1, bring.t), q = topPos(); bring.x = lerp(bring.x0, PLX, u); bring.y = lerp(bring.y0, q.y - TT * .45, u) - Math.sin(u * PI) * 130; bring.a = PLATE_A + u * TAU; if (u >= 1) { const c = bring.c; bring = null; c.ox = api.range(-5, 5); tw.cakes.push(c); tw.sq.kick(5); tw.plate.kick(3); sfx.fx('thud', { vol: .5 }); sfx.note('marimba', tw.cakes.length * 2 - 1, { vol: .14 }); burst(PLX, q.y - 14, 8, ['star', 'spark'], ['#ffe27a', '#fff3c4'], 230, 120); } } }
        cam = cam < camTo ? Math.min(camTo, cam + dt / .7) : Math.max(camTo, cam - dt / .75); rays = Math.max(0, rays - dt * .7); rayL += ((show.t > .5 && show.kind !== 2 ? 1 : 0) - rayL) * .06;
        // みんな
        for (const g of guests) { lift(g, dt); g.joy = Math.max(0, g.joy - dt); g.chew = Math.max(0, g.chew - dt); g.open = Math.max(0, (g.open || 0) - dt); g.puff = Math.max(0, (g.puff || 0) - dt);
          { const on = show.t >= 0 || eat.on || eat.wait > 0, to = (!on ? HOME : show.kind === 1 ? RING : PARTY)[g.i], d = to[0] - g.x; g.walk = 0; if (Math.abs(d) > 1 && g.enter >= 1) { const m = Math.min(Math.abs(d), 250 * dt); g.y += (to[1] - g.y) * m / Math.abs(d); g.x += Math.sign(d) * m; g.walk = 1; } }
          if (g.enter < 1) { const w = g.enter; g.enter = Math.min(1, g.enter + dt / 1.15); if (w < 1 && g.enter >= 1) { g.sq.kick(3); g.joy = .8; } } if (g.bite >= 0) { g.bite += dt / (eat.fast ? .2 : outer(g) ? .72 : .42); if (!g.hit && g.bite >= (outer(g) ? .3 : .5)) { g.hit = true; if (tw.cakes.length && eat.on) chomp(g); } if (g.bite >= 1) g.bite = -1; } else if (api.rand() < dt * .12 && g.hop <= 0 && !g.joy) g.vy = 120; }
        for (let i = leaving.length - 1; i >= 0; i--) { const g = leaving[i]; g.out += dt; g.sq.step(dt); if (g.out > .4) g.x += 460 * dt; if (g.x > 1720) leaving.splice(i, 1); }
        lift(poro, dt); poro.joy = Math.max(0, poro.joy - dt);
        // やかんと小鳥
        kettle.wait -= dt; if (kettle.wait < 0) { kettle.wait = api.range(3.5, 7); kettle.puff = api.range(.7, 1.3); } if (kettle.puff > 0) { kettle.puff -= dt; if (kettle.lid <= 0) { kettle.v = api.range(60, 130); if (api.rand() < .5) sfx.fx('tick', { vol: .18, deg: -2 }); } if (api.rand() < .2) puff(230, 598, 20, .6, 60, -60, 1.3); } if (kettle.lid > 0 || kettle.v > 0) { kettle.lid += kettle.v * dt; kettle.v -= 1400 * dt; if (kettle.lid <= 0) { kettle.lid = 0; kettle.v = 0; } }
        if (bird.fly >= 0) { bird.fly += dt / 2.6; if (bird.fly >= 1) { bird.fly = -1; bird.wait = api.range(5, 10); } } else { bird.wait -= dt; bird.hop = Math.max(0, bird.hop - dt * 3); if (bird.hop <= 0 && api.rand() < dt * .7) bird.hop = 1; if (bird.wait < 0) bird.fly = 0; }
      }

      function down(p) { const [x, y] = toWorld(p.x, p.y); if (cam < .5 && onPan(x, y)) grab(x, y); else { dust = 0; touch(x, y); } }
      function move(p) {
        const [x, y] = toWorld(p.x, p.y); if (held) {
          fx = x; fy = y; const H = hold; H.far = Math.max(H.far, Math.abs(x - gx));
          if (!H.sd) { if (Math.abs(x - H.sx) > 46) { H.sd = x > H.sx ? 1 : -1; H.sx = x; } } else if ((x - H.sx) * H.sd > 0) H.sx = x;
          else if ((H.sx - x) * H.sd > 56) { // 横にしゃかしゃか: 2回ゆすると、ぽんと返る
            H.sd *= -1; H.sx = x; H.rev++; sfx.fx('rub', { vol: .5, deg: 4 + H.rev }); slide.kick(H.sd * 9); sq.kick(2); flare = Math.max(flare, .7); const [X, Y] = panC(); for (let i = 0; i < 3; i++) puff(X + api.range(-120, 120), Y - 14, 34, .5, H.sd * 60, -70, .8);
            if (cake && cake.mode === 'pan') cake.c[1 - cake.up] = Math.min(.6, Math.max(cake.c[1 - cake.up], cake.c[1 - cake.up] + .07)); if (H.rev >= 2 && canToss()) toss(400, 0);
          }
          return;
        }
        if (cam < .3 && onPan(x, y) && show.t < 0) { grab(x, y); return; }          // 外から指が入ってきても、つかめる
        dust += Math.hypot(p.x - p.px, p.y - p.py); if (dust > 46) { dust = 0; if (show.t >= 0) { motes.add({ x, y, vy: 30, r: 9, kind: 'spark', color: '#ffe27a', life: .6 }); if (show.t > 1.3 && Math.abs(x - PLX) < 300 && api.rand() < .3) extraTop(x); } else puff(x, y, 26, .6, 0, -20, .7); }
      }
      function up(p) {
        if (!held) return; held = false; grip.kick(-3); if (p.cancelled) { peak = 0; return; } const H = hold, h = -pan.y, dx = fx - gx; if (H.n) return;
        if (H.hi > 26 || h > 22) ask(Math.max(peak, 345 + Math.min(150, H.hi * .6)), dirX);                     // 上げて離した
        else if (Math.abs(dx) > 60 || H.far > 70 || H.lo > 24) { if (H.lo > 24) pan.vy -= 260; ask(430 + Math.min(120, Math.abs(dx) * .3), clamp(dx / 150, -1, .5)); }   // 横や下へ引いて離した（お皿のほうなら、お皿へ）
        else { // つつく: ぽこっ → もう一度で ぺたん
          peak = 0; armed = false; flare = 1; pan.vy -= 190; const [x, y] = panC(); puff(x, y - 10, 44, .6, 0, -80, .8); for (let i = 0; i < 5; i++) motes.add({ x: x + api.range(-150, 150), y: y + api.range(-20, 40), vx: api.range(-70, 70), vy: api.range(-300, -140), g: 1000, r: api.range(3, 5), color: '#ffe9ae', life: .6 });
          if (cake && cake.mode === 'pan') { const c = cake.c, d = 1 - cake.up; c[d] = Math.min(.62, Math.max(c[d], c[d] + .1)); if (++pokes >= 2 || cued) ask(365, 0); else if (hz <= 0) { hv = 300; hz = .5; sfx.note('marimba', 1 + pokes, { vol: .12 }); } }
        }
      }
      // お手本: 生なら上へはねる、焼けた面が上ならお皿へ運ぶ
      function hint() { if (cam > .02 || show.t > -1 || held || !cake || cake.mode !== 'pan' || cake.grow < 1 || hz > 4 || cake.c[1 - cake.up] < (cake.flips ? .16 : .26)) return null; if (cake.flips) return { path: [[590, 712], [800, 736], [1000, 772]], ms: 480 }; const x = PX + pan.x + GRIP.x + 8, y = PY + pan.y + GRIP.y + 4; return { path: [[x, y], [x - 4, y + 10], [x - 115, y - 226]], ms: 370 }; }
      function state() { return { mode: cake ? cake.mode : 'none', shape: cake ? cake.shape : '', cook: cake ? cake.c.map(v => +v.toFixed(2)) : [], flips: cake ? cake.flips : 0, grow: cake ? +cake.grow.toFixed(2) : 0, tower: tw.cakes.length, shows: show.n, kind: show.kind, show: +show.t.toFixed(2), cam: +cam.toFixed(2), sky: +sky.toFixed(2), eating: eat.on, last: lastKind, flings, made, panY: Math.round(pan.y), held, guests: guests.map(g => g.kind).join(' '), t: +t.toFixed(1) }; }
      /* ---------- 描く ---------- */
      const DAY = [{ w: [255, 255, 255], r: [255, 255, 255], g: 0, s: 0, l: 0 }, { w: [255, 218, 158], r: [255, 240, 214], g: .7, s: 0, l: 0 }, { w: [240, 150, 150], r: [255, 218, 204], g: 1, s: .25, l: .5 }, { w: [66, 78, 150], r: [204, 194, 232], g: 0, s: 1, l: 1 }];
      const v3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), dayNow = () => { const f = Math.floor(sky), u = smooth(sky - f), a = DAY[f % 4], b = DAY[(f + 1) % 4]; return { w: v3(a.w, b.w, u), r: v3(a.r, b.r, u), g: lerp(a.g, b.g, u), s: lerp(a.s, b.s, u), l: lerp(a.l, b.l, u) }; };
      const ropeY = x => 9 + 24 * Math.sin(PI * (((x + 240) / 264) % 1));
      function drawMarks(g) {
        g.strokeStyle = '#c9925a'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 7; i++) { const x = -240 + i * 264; if (!i) g.moveTo(x, 9); g.quadraticCurveTo(x + 132, 57, x + 264, 9); } g.stroke(); const L = Math.max(dayNow().l, dark);
        for (let i = 0; i < 7; i++) { const x = -240 + i * 264; api.ball(g, x, 9, 6, '#ffd06a'); }
        for (let j = 0; j < 18; j++) { const k = clamp(flagK - j, 0, 1); if (k <= 0) break; const x = 44 + ((j * 7) % 18) * 76, e = easeBack(k); g.save(); g.translate(x, ropeY(x) - 1); g.rotate(Math.sin(t * 1.3 + j) * .05 + (1 - k) * .8); g.scale(e, e); g.drawImage(flagL[j % 6], -28, -2, 56, 62); g.restore(); }
        if (L > .02) for (let i = 0; i < 18; i++) { const x = 82 + i * 76, y = ropeY(x) + 12, c = FLAGC[(i * 5 + 1) % 6]; api.glow(g, x, y, 32, c, L * (.62 + .2 * Math.sin(t * 2.6 + i * 2))); g.fillStyle = mix(c, '#fffbe0', .6); g.globalAlpha = L; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); g.globalAlpha = 1; }
        for (let i = 0; i < 8; i++) { const p = pics[i]; if (!p) continue; const [x, y] = SPOT[i]; g.save(); g.translate(x, y - 46); g.rotate((i % 3 - 1) * .045 + p.sp.v * .12); g.drawImage(p.c, -56, -10, 112, 118); g.restore(); }
      }
      function drawSnap(g) { if (!snap) return; const u = smooth(snap.t), [x, y] = SPOT[snap.i % 8], z = lerp(2.1, 1, u) * Math.min(1, snap.t * 7); g.save(); g.translate(lerp(PLX, x, u), lerp(620, y, u) - Math.sin(u * PI) * 120); g.rotate(Math.sin(u * PI) * -.35 + (snap.i % 8 % 3 - 1) * .045); g.scale(z, z); api.glow(g, 0, 0, 90, '#fff0b8', .5 * (1 - u)); g.drawImage(snap.c, -56, -56, 112, 118); g.restore(); }
      function drawWindow(g) {
        g.save(); g.beginPath(); g.rect(WIN.x, WIN.y, WIN.w, WIN.h); g.clip();
        for (const [s, y, v, o] of [[.62, 172, 9, 0], [.46, 236, 6, 260], [.5, 140, 7, 420]]) api.cloud(g, 220 + (t * v + o) % 500, y, s, '#ffffff', .92);
        let bx = bird.x, by = 436 - Math.sin(bird.hop * PI) * 12, fl = 0, dir = -1; if (bird.fly >= 0) { const u = bird.fly, a = u * TAU; bx = 566 - 130 * (1 - Math.cos(a)); by = 436 - 170 * Math.sin(u * PI) - 22 * Math.sin(a * 2); fl = 1; dir = u < .5 ? -1 : 1; }
        g.save(); g.translate(bx, by); g.scale(dir, 1); g.fillStyle = '#3f86c9'; g.beginPath(); g.moveTo(-14, -14); g.lineTo(-34, -20 - fl * 4); g.lineTo(-30, -8); g.fill(); api.ball(g, 0, -17, 17, '#6cb4ee', { shine: 0 }); g.fillStyle = '#fff1d6'; g.beginPath(); g.ellipse(4, -11, 11, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#f7a23c'; g.beginPath(); g.moveTo(15, -21); g.lineTo(26, -17); g.lineTo(15, -14); g.fill(); g.fillStyle = '#33304a'; g.beginPath(); g.arc(8, -21, 2.8, 0, TAU); g.fill(); g.save(); g.translate(-3, -18); g.rotate(fl ? Math.sin(t * 34) * 1.1 - .4 : .25); g.fillStyle = '#4b96dc'; g.beginPath(); g.ellipse(-8, 0, 14, 7, 0, 0, TAU); g.fill(); g.restore(); g.restore(); g.restore();
        g.save(); g.beginPath(); g.rect(WIN.x, WIN.y, WIN.w, WIN.h); g.clip(); { const d = dayNow(), W = d.w; if (W[2] < 250) { g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${W[0] | 0},${W[1] | 0},${W[2] | 0})`; g.fillRect(WIN.x, WIN.y, WIN.w, WIN.h); g.globalCompositeOperation = 'source-over'; }
          if (d.g > .02) api.glow(g, 455, 330, 220, '#ff9d5c', d.g * .5); if (d.s > .02) { g.globalAlpha = d.s; g.fillStyle = '#1f3d90'; g.beginPath(); g.arc(330, 150, 34, 0, TAU); g.fill(); g.globalAlpha = 1; api.glow(g, 412, 168, 88, '#fff0bd', d.s * .6); g.globalAlpha = d.s; api.ball(g, 412, 168, 23, '#fff0bd', { shine: 0 }); g.fillStyle = '#ffd98a'; rr(g, 537, 326, 14, 14, 3); g.fill(); g.fillStyle = '#fff6cf'; for (let i = 0; i < 11; i++) { api.starPath(g, i % 3 ? 480 + (i * 71) % 116 : 350 + i * 9, i % 3 ? 122 + (i * 47) % 140 : 215 + i * 5, (3 + i % 3) * (.75 + .25 * Math.sin(t * 2.4 + i * 1.9)), i, 4, .35); g.fill(); } g.globalAlpha = 1; } } g.restore();
        g.drawImage(frameL, 245, 66, 420, 420); g.save(); g.translate(352, 446); g.rotate(wind.v * .05); g.drawImage(vaseL, -48, -110, 96, 115); g.restore();
        const sw = wind.v + Math.sin(t * .9) * .035;
        for (const d of [0, 1]) { g.save(); if (d) { g.translate(686, 82); g.scale(-1, 1); } else g.translate(222, 82); g.transform(1, 0, clamp(d ? -sw : sw, -.3, .3) * .55, 1, 0, 0); g.drawImage(curtain, 0, 0, 120, 400); g.restore(); }
        g.save(); g.translate(224, 72); g.transform(1, 0, sw * .12, 1, 0, 0); g.drawImage(valance, 0, 0, 460, 74); g.restore(); api.glow(g, 400, 230, 330, '#ffe9b0', .1 + .02 * Math.sin(t * .7));
      }
      function flames(g, front) {
        const L = 1 + flare * .75, N = 24; for (let i = 0; i < N; i++) { const a = i / N * TAU + .13, s = Math.sin(a); if ((s > 0) !== front) continue; const x = 455 + Math.cos(a) * 178, y = 774 + s * 74, h = (37 + 7 * Math.sin(t * 11 + i * 2.1) + 5 * Math.sin(t * 17.3 + i * 4.4)) * L * (front ? 1.05 : .8), w = 12, b = Math.sin(t * 7 + i) * 3; for (const [q, c] of [[1, 'rgba(70,150,255,.78)'], [.68, 'rgba(120,205,255,.9)'], [.36, '#eafcff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x - w * q, y); g.quadraticCurveTo(x - w * q, y - h * q * .5, x + b * q, y - h * q); g.quadraticCurveTo(x + w * q, y - h * q * .5, x + w * q, y); g.quadraticCurveTo(x, y + 7 * q, x - w * q, y); g.fill(); } }
      }
      function drawPan(g) {
        api.glow(g, 455, 790, 270, '#4a9dff', .34 + flare * .3 + .03 * Math.sin(t * 9)); if (pan.y < -14 || flare > .5) flames(g, false); flames(g, true);
        const hgt = clamp(-pan.y / 200, 0, 1); api.shadow(g, 455 + pan.x, 800, 230 - hgt * 40, 76 - hgt * 20, .34 - hgt * .2);
        g.save(); g.translate(PX + pan.x, PY + pan.y); g.rotate(clamp(pan.y * .0005 + pan.vx * .00005 + pan.x * .0005, -.13, .08)); g.scale(1, 1 + clamp(pan.vy * .00009, -.1, .1));
        const ready = cake && cake.mode === 'pan' && cued && !held; if (ready) api.glow(g, 292, 176, 116, '#ffdf8a', .3 + .2 * Math.sin(t * 5));
        g.drawImage(panL, -260, -170, 660, 420); if (held || Math.abs(grip.v) > .01) api.glow(g, 300, 180, 90, '#fff0c0', clamp(.25 + grip.v * 1.5, 0, .6));
        if (cake && cake.mode === 'pan') inPan(g); else for (let i = 0; i < 7; i++) { const u = (t * .7 + i * .37) % 1; g.fillStyle = `rgba(255,232,170,${.34 * Math.sin(u * PI)})`; g.beginPath(); g.ellipse(Math.cos(i * 2.4) * 120, 16 + Math.sin(i * 2.4) * 40, 5 + u * 11, 2 + u * 4.4, 0, 0, TAU); g.fill(); }
        g.restore();
      }
      function inPan(g) {
        const T = cake.T, R = cakeR() * (cake.grow < 1 ? 1 : 1 + .012 * Math.sin(t * 2.2)); api.shadow(g, slide.v, 20 + hz * .1, R * 1.1, R * .47, .5 - clamp(hz / 160, 0, .3), '#120e22');
        if (cake.grow > .7 && hz < 6) for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + .1 * Math.sin(i * 9), u = (t * (1.3 + (i % 5) * .22) + i * .37) % 1, r = cake.rs[Math.round(((a / TAU) % 1 + 1) % 1 * NP) % NP] * R * (1.02 + u * .035), q = Math.sin(u * PI); g.fillStyle = `rgba(255,226,150,${.95 * q})`; g.beginPath(); g.ellipse(slide.v + Math.cos(a) * r, 16 + Math.sin(a) * r * .42 - u * 5, 2 + q * 3, 1.6 + q * 2.4, 0, 0, TAU); g.fill(); }
        if (cued) { // 返しどき: ふちが金色に光る
          const p = .5 + .5 * Math.sin(t * 5.4), y = 16 - hz * .6; for (const [w, a, k] of [[.2, .28, 1.05], [.09, .75, 1.03]]) { g.save(); g.translate(slide.v, y); g.scale(R * k, R * k * .42); g.strokeStyle = `rgba(255,222,110,${a * (.45 + .55 * p)})`; g.lineWidth = w; g.stroke(cake.path); g.restore(); } }
        drawCake(g, cake, { x: slide.v, y: 16 - T * .45 - hz, R, a: PAN_A + clamp(slide.vel * .0004, -.1, .1), T, sx: 1 + sq.v * .22, sy: 1 - sq.v * .6, tex });
      }
      function drawGuest(g, q) {
        const e = clamp(q.enter, 0, 1), side = q.x < PLX ? -1 : 1, b = q.bite >= 0 ? Math.sin(PI * clamp(q.bite, 0, 1)) : 0, going = q.out > .4, walk = e < 1 || going || q.walk; let x = q.x, y = q.y - q.hop; if (e < 1) { x = lerp(1660, q.x, easeOut(e)); y -= Math.abs(Math.sin(e * PI * 6)) * 30 * (1 - e * .5); } if (going) y -= Math.abs(Math.sin(q.out * 9)) * 28;
        const far = outer(q); if (far) y -= b * 30; else { x -= side * b * Math.max(30, (Math.abs(q.x - PLX) - 118) * .62); y -= b * 26 - (b > .7 ? 4 : 0); } if (q.enter < 0) return;
        const s = 1.3, [ax, ay] = focus(), lx = clamp((ax - x) / 260, -1, 1), ly = clamp((ay - (y - 85)) / 260, -1, 1), joy = clamp(q.joy, 0, 1), eatM = q.open > 0 || q.puff > 0 || q.bite >= 0 && q.bite < (far ? .72 : .56), mb = q.open > 0 ? 1 : q.puff > 0 ? .3 : b, arm = clamp(.42 + joy * .5, 0, 1);
        if (q.walk && !going && e >= 1) y -= Math.abs(Math.sin(t * 13 + q.i)) * 14;
        api.shadow(g, x, q.y + 2, 50 - q.hop * .1, 13, .32); g.save(); g.translate(x, y); g.scale(1 + q.sq.v * .18, 1 - q.sq.v * .18); g.rotate(-side * b * .2 + Math.sin(t * 1.9 + q.ph) * .018);
        const J = q.chew > 0 && !eatM ? Math.max(joy, .6 + .4 * Math.sin(t * 16)) : joy; api.friend(g, q.kind, { s, lookX: lx, lookY: ly, joy: eatM ? 1 : J, blink: (t + q.ph) % 3.9 < .13, step: walk ? Math.sin(t * 16 + q.i) : Math.sin(t * 5 + q.ph) * (joy > .3 ? .8 : .22), t: t + q.ph, arm, scarf: BIB[q.i] });
        if (q.sweet && !/duck|penguin|elephant/.test(q.kind)) { g.fillStyle = show.th.syrup; for (const [a, c, r] of [[-11, -56, 3.8], [10, -54, 4.4], [13, -61, 2.4]]) { g.beginPath(); g.arc((a + lx * 4) * s, c * s, r * s, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc((9 + lx * 4) * s, -55.4 * s, 1.4 * s, 0, TAU); g.fill(); }
        if (eatM && !/duck|penguin|elephant/.test(q.kind)) { g.fillStyle = '#a8403c'; g.beginPath(); g.ellipse(lx * 5 * s, -55 * s, 9.5 * s, (4 + 8 * mb) * s, 0, 0, TAU); g.fill(); g.fillStyle = '#ff9a8c'; g.beginPath(); g.ellipse(lx * 5 * s, (-55 + 5 * mb) * s, 5.6 * s, 3 * s, 0, 0, TAU); g.fill(); }
        const aa = 1.15 - arm * 2 + Math.sin((t + q.ph) * 9) * joy * .16; fork(g, side * (19 + Math.cos(aa) * 21) * s, (-37 + Math.sin(aa) * 21) * s, s * .92, side * (.18 + joy * .2) + Math.sin(t * 4.4 + q.ph) * .12); g.restore();
      }
      const S2 = () => show.lit ? 1 + .12 * Math.sin(t * 13) + .08 * Math.sin(t * 23) : 0;
      function drawRays(g) {
        const a = clamp(rayL, 0, 1), f = clamp(rays, 0, 1); if (a < .01 && f < .01) return; const ring = show.kind === 1; if (!ring) { const d = g.createLinearGradient(560, 0, 800, 0); d.addColorStop(0, `rgba(255,214,196,${.35 * a})`); d.addColorStop(1, `rgba(255,200,170,${.72 * a})`); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = d; g.fillRect(BX, BY, BW, BH); g.restore(); }
        const cx = ring ? CX : PLX, cy = ring ? CY : topPos().y + 10; if (ring) { const d = g.createRadialGradient(CX, CY, 120, CX, CY, 900); d.addColorStop(0, `rgba(255,190,190,${.75 * a})`); d.addColorStop(1, `rgba(255,214,206,${.3 * a})`); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = d; g.fillRect(BX, BY, BW, 588 - BY); g.restore(); } g.save(); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(cx, cy, 40, cx, cy, 760), k = (a * .3 + f * .15) * (ring ? .62 : 1); q.addColorStop(0, `rgba(255,226,140,${k})`); q.addColorStop(.45, `rgba(255,196,96,${k * .42})`); q.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = q; g.beginPath(); g.rect(BX, BY, BW, 588 - BY); g.clip(); for (let i = 0; i < 16; i++) for (const m of [1, .55]) { const w = i / 16 * TAU + t * .13, h = (.105 + .035 * Math.sin(i * 2.3 + t * .8)) * m; if (Math.sin(w) > .2) continue; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(w - h) * 860, cy + Math.sin(w - h) * 860); g.lineTo(cx + Math.cos(w + h) * 860, cy + Math.sin(w + h) * 860); g.fill(); } g.restore(); api.glow(g, cx, cy, ring ? 380 : 470, '#ffd07a', ring ? a * .22 : a * .62 + f * .16);
      }
      function drawTower(g) {
        const n = tw.cakes.length, S = show, up = -tw.y, ring = S.kind === 1 && S.t > .3; api.shadow(g, PLX, PLY + 32, 232 - up * .3, 74 - up * .15, .4 - up * .0012);
        g.save(); g.translate(PLX, PLY + tw.y); g.scale(1 + tw.plate.v * .05, 1 - tw.plate.v * .12); g.drawImage(plateL, -230, -90, 460, 200); g.restore();
        if (S.syr > 1.35 && n) { const k = clamp((S.syr - 1.35) / .8, 0, 1); g.fillStyle = K.alpha(S.th.deep, .9); g.beginPath(); g.ellipse(PLX, footY() + 6, TR * (1 + .16 * k), TR * PSY * (1 + .24 * k), 0, 0, TAU); g.fill(); g.fillStyle = S.th.syrup; g.beginPath(); g.ellipse(PLX, footY() + 3, TR * (.99 + .16 * k), TR * PSY * (.98 + .24 * k), 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.ellipse(PLX, footY() + 3, TR * (.95 + .15 * k), TR * PSY * (.92 + .23 * k), 0, .62 * PI, .82 * PI); g.stroke(); }
        if (smear > 0 && S.syr <= 0) { const k = smooth(smear); g.fillStyle = K.alpha(smearC.syrup, .85 * Math.min(1, k * 2)); g.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU, r = TR * k * (.95 + .16 * Math.sin(a * 5 + 1) + .07 * Math.sin(a * 8)); g.lineTo(PLX + Math.cos(a) * r, footY() + 3 + Math.sin(a) * r * PSY); } g.fill(); g.strokeStyle = `rgba(255,255,255,${.6 * k})`; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.ellipse(PLX, footY() + 3, TR * .7 * k, TR * .7 * PSY * k, 0, 1.1 * PI, 1.4 * PI); g.stroke(); }
        if (n && !ring) api.shadow(g, PLX + 6, footY() + 4, TR * 1.16, TR * .46, .34, '#7a4a3a');
        if (ring) { drawRing(g); return; } const R = TR * (1 + tw.swell.v * .16);
        for (let i = 0; i < n; i++) { const c = tw.cakes[i], p = layerPos(i); if (i) api.shadow(g, p.x + 3, p.y + p.T * .5 + 2, R * 1.03, R * PSY * 1.08, .42, '#5a2410'); drawCake(g, c, { x: p.x, y: p.y, R, a: PLATE_A, T: p.T / .93, sx: 1 + tw.sq.v * .16, sy: 1, lod: i === n - 1 ? 0 : 2, side: true, tex }); }
        if (!n) return; const q = topPos();
        if (S.syr > 0) drawSyrup(g, { x: q.x, yTop: q.y, R: R * .97, sy: PSY, foot: footY() - 8, q: S.syr, rs: tw.cakes[n - 1].rs, th: S.th, drips: S.drips, t });
        if (S.kind === 0 && S.t > 1 && S.t < 2.7) syrupStream(g, q);
        if (S.kind === 2 && S.t > .5 && S.t < 1) { const u = (S.t - .5) / .48, y = lerp(-60, q.y - 6, u * u), w = 24 + 8 * u; const c = g.createLinearGradient(q.x - w, 0, q.x + w, 0); c.addColorStop(0, S.th.lite); c.addColorStop(.35, S.th.syrup); c.addColorStop(1, S.th.deep); g.fillStyle = c; g.beginPath(); g.moveTo(q.x, y - w * 3.4); g.bezierCurveTo(q.x + w * .3, y - w * 1.6, q.x + w, y - w * 1.1, q.x + w, y - w * .2); g.bezierCurveTo(q.x + w, y + w * .9, q.x - w, y + w * .9, q.x - w, y - w * .2); g.bezierCurveTo(q.x - w, y - w * 1.1, q.x - w * .3, y - w * 1.6, q.x, y - w * 3.4); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(q.x - w * .4, y - w * .4, w * .16, w * .36, .3, 0, TAU); g.fill(); }
        for (const o of S.tops) { const x = q.x + o.u * R * .94, y = q.y + o.v * R * PSY * .94 - o.h - o.z + 5; if (o.z < 260) api.shadow(g, x + 3, q.y + o.v * R * PSY * .94 - o.h * .94 + 4, 24 * o.s, 9 * o.s, .32 * (1 - o.z / 260), '#5a1f10'); g.save(); g.translate(x, y); g.scale(o.s * (1 + o.sq.v * .5), o.s * (1 - o.sq.v)); TOP[o.k](g); g.restore(); if (o.k === 'candle' && S.lit) { const [cx, cy] = wick(o), z = Math.min(1, (S.lit - 1) * 4 + .2), f = 1 + .14 * Math.sin(t * 21 + o.u * 9), b = Math.sin(t * 9 + o.u * 5) * 2.4; api.glow(g, cx, cy - 12, 74 * z, '#ffc861', .75); for (const [k, c] of [[1, '#ffb13d'], [.62, '#ffe27a'], [.3, '#fffbe6']]) { g.fillStyle = c; g.beginPath(); g.moveTo(cx, cy + 3); g.bezierCurveTo(cx - 13 * k * z, cy - 4 * k, cx - 7 * k * z, cy - 18 * k * z, cx + b, cy - 34 * k * z * f); g.bezierCurveTo(cx + 7 * k * z, cy - 18 * k * z, cx + 13 * k * z, cy - 4 * k, cx, cy + 3); g.fill(); } } }
        if (sweep < 1.1) { const u = sweep / 1.1; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + u * 2, r = 60 + u * 190; const X = q.x + Math.cos(a) * r, Y = q.y - 60 + Math.sin(a) * r * .7, k = Math.sin(u * PI); api.glow(g, X, Y, 24 * k, '#ffe9a8', .7); g.fillStyle = '#fffdf0'; api.starPath(g, X, Y, 15 * k, a + u * 2, 4, .26); g.fill(); } api.glow(g, q.x, q.y - 40, 90 + u * 260, '#ffe2a0', (1 - u) * .36); }
        if (S.syr > 1.6) for (let i = 0; i < 5; i++) { const u = (t * .55 + i * .43) % 1, s = Math.sin(u * PI); if (s < .1) continue; const a = i * 1.27 + Math.floor(t * .55 + i * .43) * 2.1, x = q.x + Math.cos(a) * R * .8, y = q.y + (.3 + .5 * Math.abs(Math.sin(a * 1.7))) * (footY() - q.y) * (i % 2) - 10; api.glow(g, x, y, 26 * s, '#fff6d0', .8 * s); g.fillStyle = `rgba(255,255,255,${s})`; api.starPath(g, x, y, 13 * s, u, 4, .22); g.fill(); }
      }
      // 空のメリーゴーラウンド: 4まいがクリームをのせて回り、ソースのリボンが尾を引く
      function drawRing(g) {
        const S = show, C = tw.cakes, n = C.length, on = clamp((S.t - .9) / .6, 0, 1) * clamp((4.1 - S.t) / .4, 0, 1); if (on > 0) { api.glow(g, CX, CY, 330, '#ffe6a8', on * (.14 + .05 * Math.sin(t * 5))); g.lineCap = 'round'; for (const [dy, c, w] of [[10, S.th.syrup, 15], [2, S.th.lite, 6]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + S.spin; for (let k = 0; k < 6; k++) { g.strokeStyle = K.alpha(c, on * .8 * (1 - k / 6.5)); g.lineWidth = w * (1 - k * .11); g.beginPath(); g.ellipse(CX, CY + dy, 330, 96, 0, a - .22 - k * .16 - .17, a - .22 - k * .16); g.stroke(); } } }
        const L = C.map((c, i) => [c, i, ringPos(i, n)]).filter(q => !q[0].gone).sort((a, b) => a[2].d - b[2].d);
        for (const [c, i, p] of L) {
          let { x, y, R, a, psi } = p, z = 1; if (c.fly) { const G2 = guests[i % 4], u = Math.min(1, c.fly), e = smooth(u); x = lerp(c.fx, G2.x, e); y = lerp(c.fy, G2.y - G2.hop - 78, e) - Math.sin(u * PI) * 70; R = lerp(c.fR, 26, u * u); a = c.fa + u * TAU; psi = c.fp; z = 1 - u * .5; }
          if (R > 60) api.glow(g, x, y, R * 1.35, '#fff0b8', .3); drawCake(g, c, { x, y, R, a, psi, T: TT * R / TR, lod: 1, tex, roll: Math.sin(t * 2.4 + i) * .06 }); const f = c.fly ? clamp(1 - c.fly * 3, 0, 1) : 1;
          if (c.hat && f > 0) { const h = easeBack(c.hat) * (R / TR) * f, sy = Math.sin(a), Y = y - Math.cos(a) * TT * R / TR * .5; g.save(); g.translate(x, Y + 6 * sy); g.scale(h * 1.5, h * 1.5); TOP.cream(g); g.restore(); g.save(); g.translate(x, Y - 50 * h); g.scale(h * 1.15, h * 1.15); (i % 2 ? TOP.strawberry : TOP.cherry)(g); g.restore(); }
        }
        if (sweep < 1.1) { const u = sweep / 1.1; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + u * 1.6, d = 60 + u * 420, k = Math.sin(u * PI), X = CX + Math.cos(a) * d, Y = CY + Math.sin(a) * d * .55; g.fillStyle = '#fffdf0'; api.starPath(g, X, Y, 17 * k, a + u * 2, 4, .26); g.fill(); } api.glow(g, CX, CY, 140 + u * 420, '#ffe2a0', (1 - u) * .5); }
      }
      // びんの向きと、注ぎ口の先
      function jugPose(q) { const S = show, sx = q.x + 4, sy = Math.min(q.y - 150, 470), i = easeBack((S.t - .45) / .5), o = smooth((S.t - 2.5) / .5), tilt = lerp(.05, 1.12, smooth((S.t - .7) / .35) * (1 - smooth((S.t - 2.36) / .3))), c = Math.cos(tilt), n = Math.sin(tilt); return { tilt, x: sx - lerp(330, 0, i) - o * 300 - c * 64 - n * 78, y: sy - lerp(260, 0, i) - o * 300 - n * 64 + c * 78 + Math.sin(t * 5) * 2 }; }
      function syrupStream(g, q) { // 注ぎ口から細く出て、下で少し太り、とろりと積もる。終わりは上から細くなって消える
        const S = show, th = S.th, J = jugPose(q), c = Math.cos(J.tilt), s = Math.sin(J.tilt), b = clamp((S.t - 2.26) / .42, 0, 1); if (!S.lipAt || b <= 0) S.lipAt = [J.x + c * 58 + s * 73, J.y + s * 58 - c * 73]; const [sx, sy] = S.lipAt, a = clamp((S.t - 1) / .3, 0, 1), y0 = lerp(sy, q.y, b * b), y1 = lerp(sy, q.y + 4, a * a), len = y1 - y0; if (len < 3) return;
        const N = 18, X = u => lerp(sx, q.x, smooth(((y0 - sy + len * u) / Math.max(1, q.y - sy)) / .42)) + Math.sin(u * 6 - t * 8) * 2 * u, W = u => { let w = lerp(6, 13, Math.pow(u, .7)) * (1 + .09 * Math.sin(u * 11 - t * 15)); if (b > 0) w *= smooth(u / .7) * (1 - b * .45); if (a < 1) w *= u > .8 ? 1.35 * Math.sqrt(Math.max(0, 1 - ((u - .8) / .2) ** 2)) : lerp(.8, 1.35, smooth((u - .4) / .4)); else if (u > .86) w *= 1 + (u - .86) * 5; return Math.min(w, len * .34 + 1); };
        const side = d => { const P = []; for (let i = 0; i <= N; i++) P.push([X(i / N) + d * W(i / N), y0 + len * i / N]); return P; }, A = side(-1), B = side(1).reverse(); g.beginPath(); g.moveTo(A[0][0], A[0][1]); for (const P of [A, B]) for (let i = 0; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.closePath();
        const m = (sx + q.x) / 2, l = g.createLinearGradient(m - 15, 0, m + 15, 0); l.addColorStop(0, th.deep); l.addColorStop(.25, th.syrup); l.addColorStop(.42, th.lite); l.addColorStop(.6, th.syrup); l.addColorStop(1, th.deep); g.fillStyle = l; g.fill();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const u = (t * 1.7 + k / 3) % 1; if (u < .12 || u > .8) continue; g.lineWidth = 3 * (1 - b); if (g.lineWidth < .4) continue; g.beginPath(); g.moveTo(X(u) - W(u) * .35, y0 + len * u); g.lineTo(X(u + .1) - W(u + .1) * .35, y0 + len * (u + .1)); g.stroke(); }
        if (a >= 1 && b < 1) { for (let i = 0; i < 2; i++) { const u = (t * 1.5 + i / 2) % 1; g.strokeStyle = K.alpha(th.lite, .75 * (1 - u)); g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.ellipse(q.x, q.y + 3, 24 + u * 66, (24 + u * 66) * PSY, 0, 0, TAU); g.stroke(); }
          for (let i = 0; i < 3; i++) { const z = (1 - b) * (1 - i * .22), w = t * 9 + i * 1.3; g.fillStyle = i === 2 ? th.lite : mix(th.syrup, th.lite, .25 + i * .2); g.beginPath(); g.ellipse(q.x + Math.cos(w) * 5, q.y + 2 - i * 6 * (1 - b), 26 * z, 10 * z, 0, 0, TAU); g.fill(); } }
      }
      function drawJug(g) {
        const S = show; if (S.kind !== 0 || S.t < .45 || S.t > 3.05) return; const { x, y, tilt } = jugPose(topPos()), th = S.th;
        g.save(); g.translate(x, y); g.rotate(tilt); g.lineCap = 'round'; g.strokeStyle = '#e6cdb4'; g.lineWidth = 17; g.beginPath(); g.moveTo(-54, -42); g.bezierCurveTo(-122, -50, -118, 46, -52, 36); g.stroke(); g.strokeStyle = '#fffaf0'; g.lineWidth = 8; g.beginPath(); g.moveTo(-56, -45); g.bezierCurveTo(-114, -50, -112, 34, -56, 33); g.stroke();
        const c = g.createLinearGradient(-64, -40, 66, 50); c.addColorStop(0, '#ffffff'); c.addColorStop(.5, '#fff3e0'); c.addColorStop(1, '#dfc0a6'); g.fillStyle = c; g.beginPath(); g.moveTo(-46, -72); g.lineTo(40, -72); g.lineTo(66, -80); g.quadraticCurveTo(54, -56, 50, -40); g.bezierCurveTo(80, 10, 66, 70, 36, 74); g.lineTo(-36, 74); g.bezierCurveTo(-68, 70, -78, 6, -48, -40); g.closePath(); g.fill(); g.fillStyle = th.band; g.beginPath(); g.moveTo(-64, -4); g.quadraticCurveTo(0, 14, 66, -4); g.lineTo(65, 28); g.quadraticCurveTo(0, 46, -65, 28); g.closePath(); g.fill(); g.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { api.heartPath(g, -44 + k * 22, 19 + Math.sin(k / 4 * PI) * 7, 7); g.fill(); } g.fillStyle = th.syrup; g.beginPath(); g.moveTo(-40, -70); g.lineTo(60, -77); g.quadraticCurveTo(46, -58, 10, -58); g.quadraticCurveTo(-30, -58, -40, -70); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-44, -20, 6, 18, .2, 0, TAU); g.fill(); g.restore();
      }
      function drawLadle(g) {
        const w = ladle, px = PX + pan.x, py = PY + pan.y; if (w < 0) return; const u = smooth(w / .45), o = smooth((w - 1.5) / .42), k = u * (1 - o), x = lerp(276, px + 30, k), y = lerp(906, 474, k) - Math.sin(k * PI) * 40, tilt = -1.12 * smooth((w - .34) / .2) * (1 - smooth((w - 1.4) / .2));
        if (w > .46 && w < 1.56 && cake) { const lx = x - Math.cos(tilt) * 40, ly = y - Math.sin(tilt) * 40, a = clamp((w - .46) / .12, 0, 1), b = clamp((w - 1.42) / .13, 0, 1), y0 = lerp(ly, py, b * b), y1 = lerp(ly, py + 8, a * a); if (y1 - y0 > 2) { const W = 15 * (1 - b * .5) * Math.min(1, a + .3); g.beginPath(); for (let i = 0; i <= 8; i++) g.lineTo(lerp(lx, px, smooth(i / 5)) - W * lerp(1, .62, i / 8) + Math.sin(i - t * 12) * 1.6, lerp(y0, y1, i / 8)); for (let i = 8; i >= 0; i--) g.lineTo(lerp(lx, px, smooth(i / 5)) + W * lerp(1, .62, i / 8) + Math.sin(i - t * 12) * 1.6, lerp(y0, y1, i / 8)); g.closePath(); const c = g.createLinearGradient(px - 16, 0, px + 16, 0); c.addColorStop(0, '#fffbe4'); c.addColorStop(.5, '#fdebb2'); c.addColorStop(1, '#e9c67e'); g.fillStyle = c; g.fill(); if (a >= 1 && b < 1) for (let i = 0; i < 2; i++) { const q = (t * 2 + i / 2) % 1; g.strokeStyle = `rgba(255,252,232,${.9 * (1 - q)})`; g.lineWidth = 4; g.beginPath(); g.ellipse(px, py + 6, 14 + q * 60, (14 + q * 60) * .4, 0, 0, TAU); g.stroke(); } } }
        g.save(); g.translate(x, y); g.rotate(tilt); g.drawImage(ladleL, -60, -270, 120, 330); g.restore();
      }
      function draw(g) {
        const e = smooth(cam), z = 1 + .4 * e; g.save(); g.translate(lerp(PLX, 690, e), lerp(700, 610, e) + Math.sin(t * 71) * shake * .55); g.scale(z, z); g.translate(-PLX, -700); g.lineJoin = 'round';
        g.drawImage(bg, BX, BY, BW, BH); drawWindow(g); drawMarks(g);
        for (const s of TRINK) { g.save(); g.translate(s.x, s.y - Math.abs(s.sp.v) * 46); g.scale(1 - s.sp.v * .1, 1 + s.sp.v * .14); g.drawImage(s.c, -60, -116, 120, 124); g.restore(); }
        for (const h of HANG) { const a = h.sp.v * .26 + Math.sin(t * 1.1 + h.i * 1.9) * .022; g.save(); g.translate(h.x, 66); g.rotate(a); g.drawImage(h.c, -60, -4, 120, 190); g.restore(); }
        for (let i = 0; i < 12; i++) { const u = (t * .035 + i * .083) % 1; api.glow(g, 330 + i * 46 + Math.sin(t * .4 + i) * 40 + u * 90, 480 + u * 460, 5 + (i % 3) * 2, '#fff2c8', .5 * Math.sin(u * PI)); }
        { const d = dayNow(), W = v3(d.r, [92, 74, 138], dark * .85); if (W[2] < 252 || W[1] < 252) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${W[0] | 0},${W[1] | 0},${W[2] | 0})`; g.fillRect(BX, 588, BW, BH + BY - 588 + 60); const q = g.createLinearGradient(0, BY, 0, 588); q.addColorStop(0, `rgba(${W[0] | 0},${W[1] | 0},${W[2] | 0},.55)`); q.addColorStop(1, `rgb(${W[0] | 0},${W[1] | 0},${W[2] | 0})`); g.fillStyle = q; g.fillRect(BX, BY, BW, 588 - BY); g.restore(); }
          if (d.l * (1 - dark) > .02) { api.glow(g, 460, 700, 420, '#ffd08a', .2 * d.l * (1 - dark)); api.glow(g, 1060, 720, 430, '#ffd08a', .24 * d.l * (1 - dark)); } if (dark > .02) api.glow(g, PLX, topPos().y + 20, 520, '#ffb85c', dark * (S2() * .16 + .16)); }
        drawRays(g);
        g.save(); g.translate(120, 702); g.scale(1 + kettle.sp.v * .04, 1 - kettle.sp.v * .06); g.drawImage(kettleL, -120, -200, 260, 230); g.save(); g.translate(0, -94 - kettle.lid); g.rotate(Math.sin(t * 40) * Math.min(.1, kettle.lid * .02)); g.drawImage(lidL, -55, -50, 110, 60); g.restore(); g.restore();
        for (const q of leaving) drawGuest(g, q); for (const q of [...guests].sort((a, b) => a.y - b.y)) drawGuest(g, q);
        drawPan(g); if (dark > .02) { const q = g.createLinearGradient(640, 0, 900, 0); q.addColorStop(0, `rgba(44,34,84,${dark * .6})`); q.addColorStop(1, 'rgba(44,34,84,0)'); g.fillStyle = q; g.fillRect(BX, BY, 900 - BX, BH); }
        drawTower(g); if (bring && guests[2] && guests[2].enter > -.05) drawCake(g, bring.c, { x: bring.x, y: bring.y, R: TR * .96 * (bring.hold > 0 ? Math.max(.05, easeBack(1 - bring.hold / .6)) : 1), a: bring.a, T: TT, tex });
        for (const b of bits) { const u = smooth(b.t / b.T); g.save(); g.translate(lerp(b.x0, b.x1, u), lerp(b.y0, b.y1, u) - Math.sin(u * PI) * 40); g.scale(b.s * (1 - u * .4), b.s * (1 - u * .4)); g.rotate(u * 3); TOP[b.k](g); g.restore(); }
        g.save(); g.translate(276, 985); g.scale(1 + bowl.v * .08, 1 - bowl.v * .1); g.drawImage(bowlL, -100, -120, 200, 130); g.restore(); g.save(); g.translate(1290, 992); g.scale(1 + berry.v * .08, 1 - berry.v * .1); g.drawImage(berryL, -95, -104, 190, 130); g.restore();
        const [ax, ay] = focus(); g.save(); g.translate(118, 968 - poro.hop); g.scale(1 + poro.sq.v * .2, 1 - poro.sq.v * .2); api.buddy(g, { s: 1.3, lookX: clamp((ax - 118) / 330, -1, 1), lookY: clamp((ay - 890) / 330, -1, 1), joy: clamp(poro.joy, 0, 1), blink: t % 4.1 < .13, t, tilt: Math.sin(t * 1.7) * .02, step: Math.sin(t * 7) * clamp(poro.joy, 0, 1) }); g.restore();
        drawLadle(g);
        if (air && cake && cake.mode !== 'pan') { if (cake.mode === 'air') api.glow(g, air.x, air.y, air.R * 1.5, '#fff0b8', .28 * Math.sin(PI * clamp(air.t / air.T, 0, 1))); drawCake(g, cake, { x: air.x, y: air.y, R: air.R, a: air.a, psi: air.psi, T: cake.T * air.R / PR, tex, roll: cake.mode === 'head' ? Math.sin(poro.hat * 9) * .08 : Math.sin(air.psi * .5) * .07 }); }
        for (const p of steam) { const u = p.t / p.life; api.glow(g, p.x, p.y, p.r * (.8 + u * 1.1), '#ffffff', p.a * Math.sin(Math.min(1, u * 1.15 + .12) * PI) * .9, false); }
        drawJug(g); drawSnap(g); motes.draw(g); if (flash > .02) api.glow(g, PLX, 620, 230, '#fff6dc', flash * .34); g.restore();
      }
      return { update, draw, down, move, up, hint, state };
    },
    thumb(g, t, k) {
      K = k; const W = 300, H = 210, bob = (t % 2.4) / 2.4, fly = Math.min(1, bob / .72), y = 126 - Math.sin(fly * PI) * 60;
      const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#8fd6f7'); s.addColorStop(.62, '#d6f2fb'); s.addColorStop(.63, '#f2c283'); s.addColorStop(1, '#dd9a55'); g.fillStyle = s; g.fillRect(0, 0, W, H);
      k.glow(g, 50, 36, 80, '#fff1b0', .9, false); g.fillStyle = '#ffe07a'; g.beginPath(); g.arc(50, 36, 17, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(146, 0, 8, 132); g.fillRect(0, 124, W, 9); k.cloud(g, 238 + Math.sin(t * .4) * 8, 46, .42, '#ffffff', .95);
      const dip = fly < .1 ? -8 * Math.sin(fly * 10 * PI) : bob > .72 ? 7 * Math.exp(-(bob - .72) * 26) : 0; g.save(); g.translate(138, 138 + dip);
      g.strokeStyle = '#e0853f'; g.lineWidth = 19; g.lineCap = 'round'; g.beginPath(); g.moveTo(100, 12); g.lineTo(144, 26); g.stroke(); g.strokeStyle = '#ffcf90'; g.lineWidth = 4; g.beginPath(); g.moveTo(98, 7); g.lineTo(142, 21); g.stroke();
      g.fillStyle = '#35314b'; g.beginPath(); g.ellipse(0, 12, 92, 30, 0, 0, TAU); g.fill(); g.fillStyle = '#8b86aa'; g.beginPath(); g.ellipse(0, 0, 104, 34, 0, 0, TAU); g.fill(); g.fillStyle = '#403c58'; g.beginPath(); g.ellipse(0, 1.5, 98, 30.5, 0, 0, TAU); g.fill(); g.restore();
      k.glow(g, 138, 196, 96, '#6cc0ff', .35); for (const [q, c] of [[1, '#3f92f7'], [.58, '#9fe0ff'], [.26, '#f2fdff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(58, 186); for (let i = 0; i < 9; i++) { const u0 = i / 9, u1 = (i + 1) / 9, um = (u0 + u1) / 2, X = u => 138 - Math.cos(u * PI) * 80, Y = u => 186 + Math.sin(u * PI) * 13, h = (24 + 6 * Math.sin(t * 9 + i * 2)) * q; g.quadraticCurveTo(X(u0) + 2, Y(u0) - h * .5, X(um), Y(um) - h); g.quadraticCurveTo(X(u1) - 2, Y(u1) - h * .5, X(u1), Y(u1)); } g.quadraticCurveTo(138, 212, 58, 186); g.fill(); }
      const ck = thumbCake || (thumbCake = Object.assign(newCake('bear', k.mulberry(5)), { c: [.62, .5], up: 0, holes: [] })); let a = Math.asin(.36) + (fly < 1 ? k.smooth(fly / .7) * TAU + .95 * Math.sin(PI * k.clamp((fly - .35) / .65, 0, 1)) : 0); a += .34 * Math.min(1, fly * 6, (1 - fly) * 6) * Math.sin(2 * a);
      drawCake(g, ck, { x: 138, y: (fly < 1 ? y : 126 + dip), R: 62, a, T: 20, lod: 2, sx: 1, sy: 1 });
      if (Math.sin(a) > 0) { g.save(); g.translate(138, (fly < 1 ? y : 126 + dip) - Math.cos(a) * 9.5); g.scale(59, 59 * Math.sin(a)); toast(g, 'bear', '#8a4519', 1); g.restore(); }
      for (let i = 0; i < 3; i++) { const u = (t * .5 + i / 3) % 1; k.glow(g, 100 + i * 38 + Math.sin(t * 2 + i) * 5, 118 - u * 70, 14 + u * 12, '#ffffff', .5 * Math.sin(u * PI), false); }
    },
    gift(g, t, k) {
      K = k; k.shadow(g, 0, -4, 50, 9, .3); let q = g.createLinearGradient(-48, 0, 48, 0); q.addColorStop(0, '#ffffff'); q.addColorStop(1, '#a9c8e8'); g.fillStyle = '#7fa6d2'; g.beginPath(); g.ellipse(0, -6, 45, 10, 0, 0, TAU); g.fill(); g.fillStyle = q; g.beginPath(); g.ellipse(0, -9, 49, 12, 0, 0, TAU); g.fill();
      const ck = giftCake || (giftCake = Object.assign(newCake('round', k.mulberry(3)), { c: [.62, .5], up: 0, holes: [] })), w = Math.sin(t * 2.2) * .8; for (let i = 0; i < 3; i++) drawCake(g, ck, { x: w * i * .6, y: -18 - i * 14, R: 39 - i * .8, a: Math.asin(.34), T: 15.5, lod: 2 });
      drawSyrup(g, { x: w * 1.4, yTop: -53, R: 38, sy: .34, foot: -14, q: 2.2, rs: ck.rs, th: THEMES[0], drips: GD, t, shade: 0 });
      g.save(); g.translate(w * 1.4 - 8, -51); g.scale(.5, .55); TOP.butter(g); g.restore(); g.save(); g.translate(w * 1.4 + 9, -53); g.scale(.82, .82); g.rotate(.08); TOP.strawberry(g); g.restore();
    },
  });
  let thumbCake = null, giftCake = null; const GD = [[.12, 15, .55], [.3, 19, .95], [.5, 17, .5], [.68, 20, 1], [.88, 15, .6]].map(([a, w, len]) => ({ a: a * PI, w, len, w8: 0, dur: .5 }));
})();
