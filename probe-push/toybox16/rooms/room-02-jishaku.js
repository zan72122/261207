// じしゃくの工作台: 磁石をつまんで動かすと、砂鉄が磁力の線にそってふさふさ立ち、動物の毛になる。
(() => {
  const TAU = Math.PI * 2, PI = Math.PI;
  const wrap = a => { a = (a + PI) % TAU; return (a < 0 ? a + TAU : a) - PI; };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const sm = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); };
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',')})`; };
  const ell = (g, x, y, rx, ry, r, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, rx, ry, r || 0, 0, TAU); g.fill(); };
  const rad = (g, x, y, r0, x1, y1, r1, st) => { const q = g.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (st.length - 1), c)); return q; };
  const lin = (g, x, y, x1, y1, st) => { const q = g.createLinearGradient(x, y, x1, y1); st.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (st.length - 1), c)); return q; };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };

  /* ---------- U字磁石（焼き込み用。原点が中心、磁極は上） ---------- */
  const AX = 58, TIP = -106, UW = 62;
  const uPath = (g, dy) => { g.beginPath(); g.moveTo(-AX, TIP + dy); g.lineTo(-AX, 20 + dy); g.arc(0, 20 + dy, AX, PI, 0, true); g.lineTo(AX, TIP + dy); };
  function paintMagnet(g) {
    g.lineCap = 'butt'; g.lineJoin = 'round';
    const half = (d, side, base, lite, hi) => {
      g.save(); g.beginPath(); g.rect(d < 0 ? -140 : 0, TIP, 140, 300); g.clip();
      for (let k = 14; k >= 1; k -= 1) { g.strokeStyle = side; g.lineWidth = UW; uPath(g, k); g.stroke(); }
      g.strokeStyle = base; g.lineWidth = UW; uPath(g, 0); g.stroke();
      for (let i = 0; i < 9; i++) { g.strokeStyle = lite; g.globalAlpha = 0.13; g.lineWidth = UW - 8 - i * 6; g.save(); g.translate(-2 - i * .5, -1.5 - i * .5); uPath(g, 0); g.stroke(); g.restore(); }
      g.globalAlpha = .8; g.strokeStyle = hi; g.lineWidth = 5; g.lineCap = 'round'; g.save(); g.translate(0, 0);
      if (d < 0) { g.beginPath(); g.moveTo(-AX - 19, -48); g.lineTo(-AX - 19, 20); g.arc(0, 20, AX + 19, PI, PI * .72, true); g.stroke(); }
      else { g.beginPath(); g.moveTo(AX - 19, -48); g.lineTo(AX - 19, 18); g.stroke(); g.globalAlpha = .3; g.beginPath(); g.arc(0, 20, AX + 18, PI * .06, PI * .28); g.stroke(); }
      g.restore(); g.restore();
    };
    half(-1, '#9b2219', '#dd3a2b', '#ff8a6b', '#ffd8c8');
    half(1, '#1f3f94', '#2f68d8', '#7db4ff', '#d4e8ff');
    // 銀の先
    for (const d of [-1, 1]) {
      const x = d * AX - UW / 2;
      g.fillStyle = '#8d8f9e'; g.fillRect(x, TIP + 30, UW, 26);
      g.fillStyle = lin(g, x, 0, x + UW, 0, ['#dfe3ea', '#ffffff', '#c9ced9', '#9ea4b5']); g.fillRect(x, TIP, UW, 42);
      g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x + 4, TIP + 3, UW - 10, 4);
      g.fillStyle = 'rgba(60,50,80,.22)'; g.fillRect(x, TIP + 41, UW, 4);
    }
  }

  /* ---------- 動物の顔。s = {joy, blink, lx, ly, scr, fill, t} ---------- */
  const INK = '#53372c';
  function eye(g, x, y, r, s) {
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = r * .36;
    if (s.scr > .5) { g.beginPath(); g.moveTo(x - r, y - r * .1); g.quadraticCurveTo(x, y + r * .7, x + r, y - r * .1); g.stroke(); return; }
    if (s.joy > .5) { g.beginPath(); g.arc(x, y + r * .5, r * 1.02, PI * 1.12, PI * 1.88); g.stroke(); return; }
    if (s.blink) { g.beginPath(); g.moveTo(x - r, y + 2); g.quadraticCurveTo(x, y + r * .45, x + r, y + 2); g.stroke(); return; }
    const ex = x + s.lx * r * .36, ey = y + s.ly * r * .34;
    ell(g, ex, ey, r * .88, r * 1.1, 0, rad(g, ex, ey + r * .5, 1, ex, ey, r * 1.2, ['#7d4f35', '#3d251d']));
    ell(g, ex - r * .3, ey - r * .42, r * .34, r * .38, 0, '#fff'); ell(g, ex + r * .34, ey + r * .4, r * .16, r * .16, 0, 'rgba(255,255,255,.8)');
  }
  function mouth(g, x, y, w, s) {
    g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    if (s.joy > .35) {
      const h = w * (.5 + s.joy * .55);
      g.fillStyle = '#a8433c'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + 9, x + w, y); g.bezierCurveTo(x + w * .9, y + h * 1.2, x - w * .9, y + h * 1.2, x - w, y); g.fill();
      ell(g, x, y + h * .68, w * .45, h * .22, 0, '#ff9d92');
      g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .5, y + 10, x, y + 3); g.quadraticCurveTo(x + w * .5, y + 10, x + w, y); g.stroke(); return;
    }
    const k = 10 + s.fill * 9 - s.scr * 6;
    g.beginPath(); g.moveTo(x - w * .85, y + 3); g.quadraticCurveTo(x - w * .4, y + k + 3, x, y); g.quadraticCurveTo(x + w * .4, y + k + 3, x + w * .85, y + 3); g.stroke();
  }
  const cheek = (g, x, y, r) => { g.fillStyle = rad(g, x, y, 0, x, y, r, ['rgba(244,110,90,.5)', 'rgba(244,120,96,0)']); g.fillRect(x - r, y - r, r * 2, r * 2); };

  // ライオン ------------------------------------------------
  function lionFace(g, s) {
    for (const d of [-1, 1]) {
      g.save(); g.translate(d * 106, -108); g.rotate(d * (.12 + (s.tw === d ? .18 : 0) + s.joy * .1));
      ell(g, 0, 0, 47, 47, 0, rad(g, -12, -16, 4, 0, 0, 50, ['#ffd98c', '#f3ae48', '#dd8d30'])); ell(g, d * -3, 6, 27, 27, 0, rad(g, 0, 4, 2, 0, 0, 28, ['#f39c86', '#f8c39c'])); g.restore();
    }
    g.fillStyle = rad(g, -50, -70, 14, 0, 0, 175, ['#ffe3a0', '#fbc05a', '#ee9f3a']);
    g.beginPath(); g.moveTo(0, -146); g.bezierCurveTo(98, -146, 156, -78, 154, 4); g.bezierCurveTo(152, 92, 84, 142, 0, 142); g.bezierCurveTo(-84, 142, -152, 92, -154, 4); g.bezierCurveTo(-156, -78, -98, -146, 0, -146); g.fill();
    g.strokeStyle = 'rgba(205,120,40,.55)'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -122); g.lineTo(0, -92); g.moveTo(-30, -116); g.lineTo(-24, -94); g.moveTo(30, -116); g.lineTo(24, -94); g.stroke();
    cheek(g, -104, 42, 40); cheek(g, 104, 42, 40);
    ell(g, 0, 92, 40, 30, 0, '#fff0d2');
    for (const d of [-1, 1]) ell(g, d * 32, 62, 46, 38, 0, rad(g, d * 32 - 12, 46, 4, d * 32, 62, 50, ['#fffaf0', '#fdeccb']));
    mouth(g, 0, 70, 42, s);
    g.fillStyle = 'rgba(190,120,70,.6)'; for (const d of [-1, 1]) for (const q of [[44, 56], [58, 66], [44, 74]]) { g.beginPath(); g.arc(d * q[0], q[1], 3, 0, TAU); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 52); g.lineTo(0, 70); g.stroke();
    g.fillStyle = rad(g, -8, 20, 2, 0, 32, 34, ['#e98774', '#a94a42']); g.beginPath(); g.moveTo(-28, 20); g.quadraticCurveTo(0, 8, 28, 20); g.quadraticCurveTo(24, 44, 0, 54); g.quadraticCurveTo(-24, 44, -28, 20); g.fill();
    ell(g, -9, 22, 8, 4, -.2, 'rgba(255,240,230,.7)');
    eye(g, -58, -22, 19, s); eye(g, 58, -22, 19, s);
    g.strokeStyle = 'rgba(170,95,40,.75)'; g.lineWidth = 7; const b = -s.joy * 8 - s.fill * 3 + s.scr * 8;
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 42, -62 + b); g.quadraticCurveTo(d * 60, -72 + b, d * 76, -60 + b); g.stroke(); }
  }
  // ハリネズミ ----------------------------------------------
  function hogBack(g) {
    for (const x of [-96, 128]) ell(g, x, 212, 42, 22, 0, rad(g, x - 10, 204, 3, x, 212, 42, ['#f0b98a', '#cf8c5c']));
    ell(g, 40, 44, 228, 170, 0, rad(g, -20, -40, 20, 40, 44, 240, ['#f3dcc8', '#dcb9a0']));
  }
  function hogFace(g, s) {
    g.fillStyle = rad(g, -160, 10, 20, -90, 90, 260, ['#fff3d8', '#fbdcae', '#edbd84']);
    g.beginPath(); g.moveTo(-78, -92); g.bezierCurveTo(-150, -90, -196, -28, -226, 32); g.bezierCurveTo(-246, 66, -290, 66, -300, 94); g.bezierCurveTo(-306, 124, -262, 146, -222, 158);
    g.bezierCurveTo(-180, 214, -90, 222, 20, 220); g.bezierCurveTo(130, 220, 210, 200, 232, 160); g.bezierCurveTo(170, 176, 90, 168, 40, 128); g.bezierCurveTo(-14, 84, -2, -40, -78, -92); g.fill();
    ell(g, -52, 200, 34, 20, 0, '#eab07e'); ell(g, 70, 204, 34, 18, 0, '#e4a877');
    g.save(); g.translate(-62, -22); g.rotate(.35 + (s.tw ? .2 : 0)); ell(g, 0, 0, 36, 40, 0, rad(g, -8, -10, 3, 0, 0, 40, ['#f7c89a', '#d99866'])); ell(g, -3, 5, 20, 24, 0, '#f3a58c'); g.restore();
    cheek(g, -128, 104, 42);
    eye(g, -168, 44, 19, s);
    g.strokeStyle = 'rgba(150,90,50,.7)'; g.lineWidth = 6; g.lineCap = 'round'; const b = -s.joy * 7; g.beginPath(); g.moveTo(-188, 8 + b); g.quadraticCurveTo(-170, -4 + b, -150, 6 + b); g.stroke();
    g.save(); g.translate(-222, 122); g.rotate(.24); mouth(g, 0, 0, 32, s); g.restore();
    ell(g, -296, 88, 24, 21, 0, rad(g, -303, 80, 2, -296, 88, 24, ['#a07068', '#4c302c'])); ell(g, -304, 80, 7, 4.5, -.4, 'rgba(255,255,255,.8)');
  }
  // ひつじ --------------------------------------------------
  function sheepBack(g) {
    for (const x of [-150, -78, 78, 150]) { g.fillStyle = lin(g, x - 20, 0, x + 20, 0, ['#a98473', '#8a6558', '#6f4f46']); rr(g, x - 20, 120, 40, 132, 16); g.fill(); ell(g, x, 246, 23, 11, 0, '#5c4038'); }
    ell(g, 0, -10, 256, 194, 0, rad(g, -80, -90, 20, 0, -10, 270, ['#fffdf8', '#f2e8e4', '#d9ccd0']));
  }
  function sheepFace(g, s) {
    for (const d of [-1, 1]) { g.save(); g.translate(d * 92, -4); g.rotate(d * (.32 - s.joy * .5 + (s.tw === d ? -.25 : 0))); ell(g, d * 34, 0, 46, 23, 0, rad(g, d * 24, -8, 3, d * 34, 0, 46, ['#f8d9c2', '#dfa98c'])); ell(g, d * 36, 3, 30, 12, 0, '#f4a895'); g.restore(); }
    g.fillStyle = rad(g, -30, -16, 10, 0, 40, 150, ['#fff4e6', '#fbe0ca', '#eebd9f']);
    g.beginPath(); g.moveTo(0, -84); g.bezierCurveTo(70, -84, 104, -44, 98, 16); g.bezierCurveTo(94, 92, 62, 146, 0, 146); g.bezierCurveTo(-62, 146, -94, 92, -98, 16); g.bezierCurveTo(-104, -44, -70, -84, 0, -84); g.fill();
    for (const q of [[-42, -80, 34], [2, -92, 40], [46, -78, 34], [-12, -66, 27], [24, -64, 26]]) ell(g, q[0], q[1], q[2], q[2] * .82, 0, rad(g, q[0] - 10, q[1] - 12, 3, q[0], q[1], q[2], ['#ffffff', '#f2ecf0', '#d8d0dc']));
    cheek(g, -66, 58, 34); cheek(g, 66, 58, 34);
    eye(g, -44, 14, 17, s); eye(g, 44, 14, 17, s);
    g.fillStyle = '#e07f74'; g.beginPath(); g.moveTo(-17, 68); g.quadraticCurveTo(0, 60, 17, 68); g.quadraticCurveTo(12, 84, 0, 88); g.quadraticCurveTo(-12, 84, -17, 68); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 88); g.lineTo(0, 97); g.stroke();
    mouth(g, 0, 97, 27, s);
  }
  // りす ----------------------------------------------------
  function risuBack(g) { ell(g, 40, 236, 150, 16, 0, 'rgba(150,100,50,.14)'); }
  function risuFace(g, s) {
    const fur = (x, y, r) => rad(g, x - r * .35, y - r * .4, r * .1, x, y, r * 1.15, ['#f7bd84', '#e08e4e', '#c4703a']);
    ell(g, 20, 218, 62, 24, 0, '#c97a43'); ell(g, -92, 222, 52, 20, 0, '#d68a50');
    ell(g, -36, 134, 104, 98, 0, fur(-36, 134, 110)); ell(g, -66, 146, 58, 74, .1, rad(g, -76, 120, 6, -66, 146, 80, ['#fffaf0', '#fde4c4']));
    ell(g, 26, 182, 56, 46, -.2, fur(26, 182, 56));
    for (const d of [-1, 1]) { g.save(); g.translate(-66 + d * 66, -128); g.rotate(d * (.22 + (s.tw === d ? .2 : 0))); g.fillStyle = fur(0, 0, 44); g.beginPath(); g.moveTo(-30, 32); g.quadraticCurveTo(-28, -28, d * 6, -58); g.quadraticCurveTo(30, -24, 30, 32); g.fill(); ell(g, 0, 8, 14, 24, 0, '#f6b59a'); g.restore(); }
    g.fillStyle = rad(g, -106, -90, 12, -66, -30, 150, ['#fbcb96', '#ea9b5a', '#cd7a40']);
    g.beginPath(); g.moveTo(-66, -124); g.bezierCurveTo(18, -124, 58, -70, 54, -22); g.bezierCurveTo(50, 38, -4, 66, -66, 66); g.bezierCurveTo(-128, 66, -182, 38, -186, -22); g.bezierCurveTo(-190, -70, -150, -124, -66, -124); g.fill();
    for (const d of [-1, 1]) ell(g, -66 + d * 44, 24, 52, 38, d * -.15, '#fff1da');
    cheek(g, -146, 22, 34); cheek(g, 14, 22, 34);
    eye(g, -118, -26, 19, s); eye(g, -14, -26, 19, s);
    ell(g, -66, 4, 13, 9, 0, '#8a4a3a'); ell(g, -70, 1, 4, 2.4, 0, 'rgba(255,255,255,.7)');
    mouth(g, -66, 18, 25, s);
    // どんぐり
    g.save(); g.translate(-84, 122); g.rotate(-.12 + s.joy * .1 * Math.sin(s.t * 14));
    ell(g, 0, 12, 30, 38, 0, rad(g, -10, -4, 3, 0, 12, 40, ['#f6cd86', '#d79a48', '#b0722f'])); g.fillStyle = lin(g, -34, 0, 34, 0, ['#a9713f', '#7b4b29']); g.beginPath(); g.moveTo(-35, -4); g.quadraticCurveTo(-30, -36, 0, -38); g.quadraticCurveTo(30, -36, 35, -4); g.quadraticCurveTo(0, 6, -35, -4); g.fill(); rr(g, -4, -50, 8, 14, 3); g.fill(); g.restore();
    for (const d of [-1, 1]) ell(g, -84 + d * 36, 128, 22, 15, d * -.5, rad(g, -90 + d * 36, 122, 2, -84 + d * 36, 128, 24, ['#f6b87c', '#d98848']));
  }

  /* 毛の生える場所。jitter は決まった擬似乱数 */
  const seeded = n => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
  const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
  const hexGrid = (x0, y0, x1, y1, d, f) => { let r = 0; for (let y = y0; y <= y1; y += d * .87, r++) for (let x = x0 + (r % 2) * d / 2; x <= x1; x += d) f(x, y); };
  const TAIL = [[40, 214], [132, 214], [222, 168], [262, 80], [262, -30], [236, -132], [168, -196], [92, -190]];
  const tailAt = u => { const f = cl(u, 0, .9999) * (TAIL.length - 1), i = Math.floor(f), t = f - i, p = k => TAIL[cl(k, 0, TAIL.length - 1)], q = a => { const A = p(i - 1)[a], B = p(i)[a], C = p(i + 1)[a], D = p(i + 2)[a]; return .5 * (2 * B + (C - A) * t + (2 * A - 5 * B + 4 * C - D) * t * t + (3 * B - A - 3 * C + D) * t * t * t); }; return [q(0), q(1)]; };
  const tailW = u => 26 + 66 * Math.sin(PI * cl(.12 + u * .78, 0, 1));
  const ANIMALS = [
    { name: 'lion', face: lionFace, back() {}, ramp: ['#4d322b', '#69422f', '#885636', '#d98f2f', '#ffc94a', '#fff0b4'], wash: 'rgba(247,186,92,', style: 'shake', wid: 4.7,
      slots(r) { const o = []; [[146, 46], [166, 50], [186, 54], [206, 58], [226, 62], [246, 66]].forEach(([R, L], k) => { const n = Math.round(TAU * R / 24.5); for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * TAU + (r() - .5) * .04; o.push({ x: Math.cos(a) * (R + (r() - .5) * 8), y: Math.sin(a) * (R + (r() - .5) * 8), a: a + (r() - .5) * .3 + .1, L: L * (.88 + r() * .34), c: .3 + (r() - .5) * .5, k: -R }); } }); return o; },
      blob(g, p) { g.beginPath(); const n = 26; for (let i = 0; i <= n * 6; i++) { const a = i / (n * 6) * TAU, R = 268 + p + Math.abs(Math.sin(a * n / 2)) * 16; g.lineTo(Math.cos(a) * R, Math.sin(a) * R); } g.closePath(); }, hit: [0, 0, 150, 142] },
    { name: 'hog', face: hogFace, back: hogBack, ramp: ['#443a48', '#5d4c57', '#7b6266', '#c98d4d', '#ffd166', '#fff2bd'], wash: 'rgba(196,164,150,', style: 'bristle', wid: 3.9,
      slots(r) { const P = [[-300, 20], [-66, -112], [-20, -40], [20, 80], [60, 128], [150, 160], [320, 172], [320, 300], [-320, 300]], o = []; hexGrid(-190, -190, 300, 170, 21, (x, y) => { x += (r() - .5) * 8; y += (r() - .5) * 8; if (((x - 44) / 236) ** 2 + ((y - 26) / 186) ** 2 > 1 || inPoly(P, x, y)) return; const a = Math.atan2(y - 130, x + 60); o.push({ x, y, a: a + .16 + (r() - .5) * .2, L: 56 + r() * 16, c: .06 + (r() - .5) * .12, k: -Math.hypot(x + 60, y - 130) }); }); return o; },
      blob(g, p) { g.beginPath(); g.ellipse(48, 14, 262 + p, 210 + p, 0, PI * 1.1, PI * 2.22); g.closePath(); }, hit: [-120, 80, 150, 130] },
    { name: 'sheep', face: sheepFace, back: sheepBack, ramp: ['#a9a4b6', '#c0bccb', '#d8d5e0', '#efcd86', '#ffe39a', '#fff8d8'], wash: 'rgba(190,190,226,', style: 'hop', wid: 7, curl: 1,
      slots(r) { const o = []; hexGrid(-268, -214, 268, 200, 24.5, (x, y) => { x += (r() - .5) * 9; y += (r() - .5) * 9; if ((x / 254) ** 2 + ((y + 10) / 196) ** 2 > 1 || (x / 86) ** 2 + ((y - 36) / 104) ** 2 < 1) return; const a = Math.atan2(y + 10, x), s = r() < .5 ? -1 : 1; o.push({ x, y, a: a + s * .5 + (r() - .5) * .5, L: 34 + r() * 9, c: -s * 2, k: -Math.hypot(x / 254, (y + 10) / 196) }); }); return o; },
      blob(g, p) { g.beginPath(); const n = 15; for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * TAU, b = 1 + Math.abs(Math.sin(a * n / 2)) * .07; g.lineTo(Math.cos(a) * (262 + p) * b, -10 + Math.sin(a) * (202 + p) * b); } g.closePath(); }, hit: [0, 34, 100, 116] },
    { name: 'risu', face: risuFace, back: risuBack, ramp: ['#6b3f2a', '#8c5232', '#ab683c', '#e39a3c', '#ffd05a', '#fff1ba'], wash: 'rgba(240,170,110,', style: 'swish', wid: 4.7, piv: [50, 200],
      slots(r) { const o = []; for (let i = 0; i < 31; i++) { const u = (i + .5) / 31, p = tailAt(u), q = tailAt(u + .02), t = Math.atan2(q[1] - p[1], q[0] - p[0]), w = tailW(u), n = Math.max(3, Math.round(w * 2 / 18)); for (let j = 0; j < n; j++) { const v = (j + .5 + (r() - .5) * .4) / n * 2 - 1, x = p[0] - Math.sin(t) * v * w + (r() - .5) * 7, y = p[1] + Math.cos(t) * v * w + (r() - .5) * 7; o.push({ x, y, a: t + v * .95 + (r() - .5) * .2, L: 46 + r() * 12, c: -v * .35 + .15, k: -u }); } } return o; },
      blob(g, p) { g.beginPath(); const L = [], R = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = tailAt(u), b = tailAt(u + .01), c = tailAt(u - .01), t = Math.atan2(b[1] - c[1], b[0] - c[0]), w = tailW(u) + 16 + p; L.push([a[0] - Math.sin(t) * w, a[1] + Math.cos(t) * w]); R.unshift([a[0] + Math.sin(t) * w, a[1] - Math.cos(t) * w]); } const cap = (u, s) => { const a = tailAt(u), b = tailAt(u - s * .02), t = Math.atan2(a[1] - b[1], a[0] - b[0]), w = tailW(u) + 16 + p, o = []; for (let k = 1; k < 12; k++) { const q = t + PI / 2 - k / 12 * PI; o.push([a[0] + Math.cos(q) * w, a[1] + Math.sin(q) * w]); } return o; }; for (const q of L.concat(cap(1, 1), R, cap(0, -1))) g.lineTo(q[0], q[1]); g.closePath(); }, hit: [-60, 20, 125, 190] },
  ];

  /* ---------- クリップやボルト（60度の光は左上から。原点が中心、左端が磁石側） ---------- */
  const ITEMS = [
    { k: 'clip', col: ['#ffe38a', '#f2b62c', '#b97a12'], len: 84, x: 262, y: 520, a: -.5, f: 784 },
    { k: 'clip', col: ['#b9efb0', '#4fb765', '#2b7a45'], len: 84, x: 1100, y: 512, a: 1.1, f: 880 },
    { k: 'bolt', len: 92, x: 1262, y: 452, a: -1.2, f: 523 },
    { k: 'nut', len: 60, x: 1230, y: 570, a: .3, f: 659 },
    { k: 'clip', col: ['#ffc4dc', '#ee6f9f', '#a63b69'], len: 84, x: 1284, y: 648, a: .5, f: 1047 },
    { k: 'bell', len: 60, x: 500, y: 108, a: .4, f: 1319 },
  ];
  function paintItem(g, it) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (it.k === 'clip') {
      const P = () => { g.beginPath(); g.moveTo(-14, -8); g.lineTo(22, -8); g.arc(22, 1, 9, -PI / 2, PI / 2); g.lineTo(-26, 10); g.arc(-26, -3, 13, PI / 2, PI * 1.5); g.lineTo(26, -16); g.arc(26, 0, 16, -PI / 2, PI / 2); g.lineTo(-12, 16); };
      g.strokeStyle = it.col[2]; g.lineWidth = 8.5; g.save(); g.translate(.8, 1.4); P(); g.stroke(); g.restore();
      g.strokeStyle = it.col[1]; g.lineWidth = 7; P(); g.stroke(); g.strokeStyle = it.col[0]; g.lineWidth = 2.4; g.save(); g.translate(-.8, -1.4); P(); g.stroke(); g.restore();
    } else if (it.k === 'bolt') {
      g.fillStyle = lin(g, 0, -12, 0, 13, ['#eef1f6', '#b4bac8', '#747a8c']); rr(g, -20, -12, 66, 24, 5); g.fill();
      g.strokeStyle = 'rgba(70,74,95,.5)'; g.lineWidth = 2.4; g.beginPath(); for (let x = -2; x < 44; x += 6.5) { g.moveTo(x, -11); g.lineTo(x - 3.5, 11); } g.stroke();
      g.fillStyle = lin(g, 0, -25, 0, 25, ['#ffffff', '#cdd3de', '#9197a9', '#6b7083']); rr(g, -46, -25, 28, 50, 7); g.fill();
      g.fillStyle = 'rgba(90,95,115,.35)'; g.fillRect(-46, -8, 28, 2.5); g.fillRect(-46, 9, 28, 2.5); g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(-42, -21, 19, 3.5);
    } else if (it.k === 'nut') {
      g.fillStyle = lin(g, -20, -28, 18, 28, ['#fbf1d2', '#e2b95c', '#a87626']); g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.cos(i * PI / 3) * 31, Math.sin(i * PI / 3) * 31); g.closePath(); g.lineWidth = 5; g.strokeStyle = g.fillStyle; g.stroke(); g.fill();
      g.strokeStyle = 'rgba(255,250,220,.8)'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 22, PI * .9, PI * 1.7); g.stroke();
      ell(g, 0, 0, 14.5, 14.5, 0, '#8a5f22'); ell(g, 1.6, 2, 12, 12, 0, '#e9d3a4');
    } else {
      ell(g, -25, 0, 9, 9, 0, '#c98d1f'); ell(g, -25, 0, 4.5, 4.5, 0, '#f3dcae');
      ell(g, 3, 0, 27, 27, 0, rad(g, -7, -10, 3, 3, 0, 28, ['#fffbd8', '#ffd84f', '#e0a01e', '#b67a14']));
      g.strokeStyle = '#a56c12'; g.lineWidth = 5; g.beginPath(); g.moveTo(9, -17); g.lineTo(9, 17); g.stroke(); ell(g, 9, -17, 5, 5, 0, '#8a5810'); ell(g, 9, 17, 5, 5, 0, '#8a5810'); ell(g, -8, -11, 6, 4, -.7, 'rgba(255,255,255,.85)');
    }
  }

  function create(api) {
    const { W, H, BLEED, clamp, lerp, smooth, range, rand } = api;
    const CX = 683, CY = 506, PX = 196, PY = 36, PW = 974, PH = 952, N = 950;
    const soft = (w, h, paint, s) => api.layer(w, h, paint, s || .16);
    const COMP = { x: 1268, y: 206, r: 66, a: 2.2, w: 0 }, BUD = { x: 1266, y: 946, s: 1.28 };

    /* ===== 焼いておく絵 ===== */
    const blobSh = soft(200, 200, g => { g.fillStyle = rad(g, 100, 100, 0, 100, 100, 100, ['rgba(84,48,20,1)', 'rgba(84,48,20,.55)', 'rgba(84,48,20,0)']); g.fillRect(0, 0, 200, 200); }, .4);
    const magnetImg = api.layer(230, 290, g => { g.translate(115, 140); paintMagnet(g); });
    const magnetSh = soft(300, 340, g => { g.translate(150, 165); g.strokeStyle = 'rgba(74,40,20,.9)'; g.lineWidth = UW - 2; uPath(g, 0); g.stroke(); }, .1);
    const itemImg = ITEMS.map(it => api.layer(120, 76, g => { g.translate(60, 38); paintItem(g, it); }));
    const starImg = api.layer(64, 64, g => { g.translate(32, 32); g.fillStyle = rad(g, 0, 0, 0, 0, 0, 30, ['rgba(255,236,150,.85)', 'rgba(255,214,90,.25)', 'rgba(255,214,90,0)']); g.fillRect(-32, -32, 64, 64); g.fillStyle = '#fffdf0'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 4.5 : 27; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
    const leafImg = soft(900, 700, g => {
      const r = seeded(77); g.lineCap = 'round';
      for (let b = 0; b < 6; b++) { let x = 880, y = 20 + b * 60, a = PI * (.98 - b * .09); g.strokeStyle = 'rgba(120,82,36,.8)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 9; i++) { a += (r() - .5) * .34; x += Math.cos(a) * 78; y += Math.sin(a) * 78; g.lineTo(x, y); for (const d of [-1, 1]) { const q = a + d * (.7 + r() * .5), l = 34 + r() * 22; g.fillStyle = 'rgba(120,82,36,.85)'; g.save(); g.translate(x + Math.cos(q) * l, y + Math.sin(q) * l); g.rotate(q); g.beginPath(); g.ellipse(0, 0, l, l * .42, 0, 0, TAU); g.fill(); g.restore(); } } g.stroke(); }
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = rad(g, 900, 0, 120, 900, 0, 700, ['rgba(0,0,0,1)', 'rgba(0,0,0,.75)', 'rgba(0,0,0,0)']); g.fillRect(0, 0, 900, 700);
    }, .1);
    const bench = api.layer(BLEED.w, BLEED.h, g => {
      g.translate(-BLEED.x, -BLEED.y); const r = seeded(5);
      g.fillStyle = lin(g, -100, 0, 1500, 1024, ['#f8e7c4', '#eed4a4', '#dfbd87']); g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
      const pw = 232;
      for (let i = 0; i < 9; i++) {
        const x = BLEED.x + i * pw; g.fillStyle = `rgba(${i % 2 ? '255,240,206' : '190,140,80'},${.1 + r() * .08})`; g.fillRect(x, BLEED.y, pw, BLEED.h);
        g.save(); g.beginPath(); g.rect(x, BLEED.y, pw, BLEED.h); g.clip(); g.lineCap = 'round';
        const kx = x + 50 + r() * 130, ky = 60 + r() * 850;
        for (let k = 0; k < 26; k++) { const ox = x + k * 9.4 + r() * 5, s = Math.sign(ox - kx) || 1, d = Math.abs(ox - kx); g.strokeStyle = r() < .55 ? `rgba(166,112,54,${.06 + r() * .1})` : `rgba(255,246,220,${.12 + r() * .16})`; g.lineWidth = 1 + r() * 2.6; g.beginPath(); for (let y = BLEED.y - 10; y <= BLEED.y + BLEED.h + 20; y += 34) g.lineTo(ox + s * 26 * Math.exp(-(((y - ky) / 60) ** 2) - d / 60) + Math.sin(y * .005 + i * 2) * 5, y); g.stroke(); }
        if (i % 2 === 0) { for (let q = 4; q > 0; q--) ell(g, kx, ky, q * 4.4, q * 8, 0, q % 2 ? 'rgba(160,102,48,.3)' : 'rgba(214,160,96,.5)'); }
        g.restore();
        g.fillStyle = 'rgba(120,74,30,.3)'; g.fillRect(x - 1.5, BLEED.y, 3, BLEED.h); g.fillStyle = 'rgba(255,248,222,.55)'; g.fillRect(x + 1.5, BLEED.y, 2, BLEED.h);
      }
      g.fillStyle = rad(g, 420, 240, 200, 683, 512, 1150, ['rgba(255,252,232,.4)', 'rgba(255,246,214,0)', 'rgba(150,90,40,.26)']); g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
      const sh = (x, y, w, h, a, al) => { g.save(); g.translate(x, y); g.rotate(a || 0); g.globalAlpha = al || .35; g.drawImage(blobSh, -w / 2, -h / 2, w, h); g.restore(); };
      // 木の定規
      g.save(); g.translate(64, 610); g.rotate(.03); g.globalAlpha = .3; g.drawImage(blobSh, -62, -440, 150, 910); g.globalAlpha = 1;
      g.fillStyle = lin(g, -44, 0, 44, 0, ['#f6cf8c', '#e9b566', '#cf9244']); rr(g, -44, -410, 88, 820, 7); g.fill(); g.fillStyle = 'rgba(255,246,214,.75)'; g.fillRect(-42, -404, 5, 808); g.fillStyle = 'rgba(140,84,30,.28)'; g.fillRect(28, -408, 14, 816);
      g.strokeStyle = 'rgba(96,56,24,.75)'; g.lineWidth = 2.6; g.beginPath(); for (let i = 0; i <= 78; i++) { const y = -390 + i * 10; g.moveTo(44, y); g.lineTo(44 - (i % 10 === 0 ? 36 : i % 5 === 0 ? 25 : 15), y); } g.stroke();
      ell(g, -8, -378, 9, 9, 0, 'rgba(110,64,24,.65)'); ell(g, -6, -375, 7, 7, 0, '#e8c48c'); g.restore();
      // 色えんぴつ
      const pencil = (x, y, a, L, c) => { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = .34; g.drawImage(blobSh, -L / 2 - 6, -10, L + 24, 46); g.globalAlpha = 1; g.fillStyle = lin(g, 0, -13, 0, 13, [c[0], c[1], c[2]]); rr(g, -L / 2, -13, L - 40, 26, 5); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-L / 2 + 4, -9, L - 50, 4); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(-L / 2, 4, L - 40, 9);
        g.fillStyle = lin(g, 0, -13, 0, 13, ['#ffe9c0', '#f0c88c', '#cf9c5c']); g.beginPath(); g.moveTo(L / 2 - 41, -13); g.quadraticCurveTo(L / 2 - 34, -6, L / 2 - 41, -4); g.quadraticCurveTo(L / 2 - 33, 0, L / 2 - 41, 5); g.quadraticCurveTo(L / 2 - 34, 9, L / 2 - 41, 13); g.lineTo(L / 2, 0); g.closePath(); g.fill(); g.fillStyle = c[1]; g.beginPath(); g.moveTo(L / 2 - 14, -4.5); g.lineTo(L / 2 + 2, 0); g.lineTo(L / 2 - 14, 4.5); g.closePath(); g.fill(); g.restore(); };
      pencil(150, 560, -1.52, 330, ['#ffcf8a', '#f39a35', '#c76f16']); pencil(158, 890, -1.7, 250, ['#b9e6a0', '#6db55a', '#3f8440']);
      pencil(-110, 420, -1.2, 340, ['#ffb3a8', '#e06a5c', '#a83f38']); pencil(1490, 760, 1.8, 330, ['#c9b5f2', '#8f70cf', '#5e459a']);
      // ふた（ボルトのお皿）
      sh(1272, 566, 200, 330, 0, .5); g.fillStyle = lin(g, 1180, 400, 1360, 720, ['#f4f1ea', '#c7cdd4', '#99a2b0']); rr(g, 1190, 398, 156, 312, 34); g.fill(); g.fillStyle = lin(g, 1200, 410, 1340, 700, ['#a7b4bf', '#c6d0d8', '#dfe5ea']); rr(g, 1201, 409, 134, 290, 26); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; rr(g, 1194, 402, 148, 304, 31); g.stroke();
      // 方位じしゃくの台
      sh(COMP.x + 9, COMP.y + 13, 196, 196, 0, .6);
      ell(g, COMP.x, COMP.y, 78, 78, 0, rad(g, COMP.x - 30, COMP.y - 36, 8, COMP.x, COMP.y, 80, ['#fff0b8', '#e9b94e', '#b07a24'])); ell(g, COMP.x, COMP.y, 66, 66, 0, '#8e5f1c'); ell(g, COMP.x + 1, COMP.y + 2, 63, 63, 0, rad(g, COMP.x + 16, COMP.y + 20, 6, COMP.x, COMP.y, 66, ['#fffdf4', '#f6ecd2', '#dccba2']));
      g.save(); g.translate(COMP.x, COMP.y); g.fillStyle = 'rgba(180,140,80,.6)'; for (let i = 0; i < 24; i++) { g.save(); g.rotate(i * TAU / 24); g.fillRect(-1.4, -58, 2.8, i % 6 ? 6 : 13); g.restore(); } g.restore();
      // けしゴム、けずりかす
      sh(1270, 324, 104, 60, .3, .45); g.save(); g.translate(1262, 320); g.rotate(-.2); g.fillStyle = lin(g, 0, -20, 0, 20, ['#ffffff', '#e6e4ee']); rr(g, -44, -18, 88, 36, 8); g.fill(); g.fillStyle = lin(g, 0, -20, 0, 20, ['#7fd0c8', '#3f9d97']); rr(g, -14, -20, 60, 40, 6); g.fill(); g.restore();
      for (let i = 0; i < 9; i++) { const x = 140 + r() * 44, y = 742 + r() * 34; g.fillStyle = r() < .5 ? '#f0c07c' : '#e88b45'; g.save(); g.translate(x, y); g.rotate(r() * 6); g.beginPath(); g.arc(0, 0, 7 + r() * 6, 0, PI * .9); g.quadraticCurveTo(0, 2, 6, 0); g.fill(); g.restore(); }
      // 紙の影
      g.save(); g.globalAlpha = .5; const e = 26; g.drawImage(blobSh, 60, 60, 80, 80, PX + 16, PY + 22, PW, PH); g.restore();
      for (let i = 0; i < 12; i++) { g.fillStyle = 'rgba(110,68,28,.028)'; rr(g, PX - 6 + 8 - i, PY + 10 - i, PW + 6 + i * 2, PH + 2 + i * 2, 12 + i); g.fill(); }
    });
    const papers = [];
    const paper = i => papers[i] || (papers[i] = api.layer(PW, PH, g => {
      const A = ANIMALS[i], r = seeded(31 + i * 7);
      rr(g, 0, 0, PW, PH, 10); g.save(); g.clip();
      g.fillStyle = lin(g, 0, 0, PW, PH, ['#fffefa', '#fffaee', '#f8edd6']); g.fillRect(0, 0, PW, PH);
      for (let k = 0; k < 520; k++) { g.fillStyle = r() < .5 ? 'rgba(180,140,90,.05)' : 'rgba(255,255,255,.6)'; g.fillRect(r() * PW, r() * PH, 1 + r() * 13, 1.2); }
      g.translate(CX - PX, CY - PY);
      // 毛が生えるところ: 水彩のにじみ
      for (let k = 0; k < 5; k++) { A.blob(g, 14 - k * 7); g.fillStyle = A.wash + (.075 + k * .012) + ')'; g.fill(); }
      A.blob(g, 6); g.strokeStyle = A.wash + '.75)'; g.lineWidth = 4; g.setLineDash([15, 13]); g.lineCap = 'round'; g.stroke(); g.setLineDash([]);
      g.restore();
      // マスキングテープ
      const tape = (x, y, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(120,80,40,.14)'; g.fillRect(-58, -15, 120, 38); g.fillStyle = c; g.fillRect(-60, -19, 120, 38); g.fillStyle = 'rgba(255,255,255,.3)'; for (let k = -54; k < 58; k += 22) g.fillRect(k, -19, 9, 38); g.restore(); };
      tape(PW - 46, 44, .75, 'rgba(142,206,196,.85)'); tape(46, PH - 46, .75, 'rgba(248,190,120,.85)'); tape(PW - 46, PH - 46, -.75, 'rgba(240,160,170,.85)');
    }));
    const slotSets = ANIMALS.map((A, i) => { const o = A.slots(seeded(101 + i * 13)); o.sort((a, b) => a.k - b.k); const n = o.length; o.forEach((s, j) => { s.row = Math.min(5, Math.floor(j / n * 6)); }); return o; });

    /* ===== 状態 ===== */
    let t = 0, ani = 0, next = 0, phase = 'play', pt = 0, page = 1, boomed = false, scattered = false, planted = 0, touchAge = 9, joyT = 0, booT = 0, budT = 0, faceT = 0, tick = 0, lastTick = 0, slideV = 0, sloshN = 0, wins = 0, clump = 0, par = 0, bodyRot = 0, tailRot = 0, hop = 0, sq = 0, puff = 1, sneeze = 0;
    const M = { x: 1078, y: 752, vx: 0, vy: 0, rot: .12, rv: 0, lift: 0, lv: 0, held: false, ox: 0, oy: -62, jolt: 0, sp: 0 };
    const F = { on: false, x: 0, y: 0, far: 0 };
    const P = [{ x: 0, y: 0, vx: 0, vy: 0, q: 1 }, { x: 0, y: 0, vx: 0, vy: 0, q: -1 }], Q = [0, 0, 0, 0, 0, 0, 0, 0]; // 磁極と、その面の点磁荷4つ
    const X = new Float64Array(N), Y = new Float64Array(N), VX = new Float64Array(N), VY = new Float64Array(N), A = new Float64Array(N), AV = new Float64Array(N), ST = new Float64Array(N), SV = new Float64Array(N), Z = new Float64Array(N), VZ = new Float64Array(N), BD = new Float64Array(N), GL = new Float64Array(N), LEN = new Float64Array(N), RP = new Float64Array(N), ED = new Float64Array(N);
    const FX0 = new Float64Array(N), FY0 = new Float64Array(N), FX1 = new Float64Array(N), FY1 = new Float64Array(N), FU = new Float64Array(N), FD = new Float64Array(N), FH = new Float64Array(N);
    const S = new Uint8Array(N), SL = new Int16Array(N), TN = new Uint8Array(N);   // S: 0ゆか 1毛 2毛へ飛ぶ 3ちらばる
    let slots = slotSets[0], own = new Int16Array(slots.length).fill(-1), SX = new Float64Array(500), SY = new Float64Array(500);
    const CELL = 12, GW = Math.ceil(W / CELL) + 2, GH = Math.ceil(H / CELL) + 2, head = new Int16Array(GW * GH), nxt = new Int16Array(N);
    const items = ITEMS.map((d, i) => ({ d, i, x: d.x, y: d.y, a: d.a, vx: 0, vy: 0, w: 0, z: 0, vz: 0, st: 0, u: 0, pole: 0, cool: 0, bx: 0, by: 0, ex: 0, ey: 0, trem: 0, x0: 0, y0: 0, a0: 0 }));
    const chain = [[], []], sparks = [], rings = [];
    const gauss = () => (rand() + rand() + rand() - 1.5) * .82;
    const HEAPS = [[[318, 246], [1046, 236], [322, 800], [1078, 640]], [[330, 300], [1050, 180], [400, 900], [1050, 820]], [[300, 190], [1060, 220], [300, 850], [1070, 760]], [[290, 560], [500, 150], [300, 880], [1040, 880]]];
    function homeSpot(i, an) {
      const h = HEAPS[an][i % 4];
      if (i % 9 < 7) { const a = rand() * TAU, r = Math.abs(gauss()) * 92; return [h[0] + Math.cos(a) * r * 1.15, h[1] + Math.sin(a) * r * .9]; }
      for (let k = 0; k < 12; k++) { const x = range(PX + 30, PX + PW - 30), y = range(PY + 30, PY + PH - 30); if (Math.hypot(x - CX, y - CY) > 345) return [x, y]; }
      return [h[0], h[1]];
    }
    for (let i = 0; i < N; i++) { const p = homeSpot(i, 0); X[i] = p[0]; Y[i] = p[1]; A[i] = rand() * TAU; LEN[i] = range(8, 14); TN[i] = Math.floor(rand() * 3); RP[i] = rand() * TAU; ED[i] = rand() * 44; SL[i] = -1; }
    const slide = api.sfx.hold({ type: 'noise', f: 3200, vol: 0, kind: 'bandpass', q: .8 });
    const hum = api.sfx.hold({ type: 'sine', f: 131, vol: 0 });

    let bx = 0, by = 0;
    function field(x, y) { bx = by = 0; for (let k = 0; k < 4; k++) { const dx = x - Q[k * 2], dy = y - Q[k * 2 + 1], r2 = dx * dx + dy * dy + 160, m = (k < 2 ? 1 : -1) / (r2 * Math.sqrt(r2)); bx += dx * m; by += dy * m; } }
    function poles() {
      const k = 1 + M.lift * .05, c = Math.cos(M.rot) * k, s = Math.sin(M.rot) * k, w = (x, y) => [M.x + x * c - y * s, M.y + x * s + y * c];
      for (let i = 0; i < 2; i++) { const d = i ? 1 : -1, p = w(d * AX, TIP + 14); P[i].vx = (p[0] - P[i].x) * 60; P[i].vy = (p[1] - P[i].y) * 60; P[i].x = p[0]; P[i].y = p[1]; for (let j = 0; j < 2; j++) { const q = w(d * AX + (j ? 17 : -17), TIP + 6); Q[(i * 2 + j) * 2] = q[0]; Q[(i * 2 + j) * 2 + 1] = q[1]; } }
    }
    poles(); P.forEach(p => { p.vx = p.vy = 0; });
    const grabbable = (x, y) => { const dx = x - M.x, dy = y - M.y, c = Math.cos(M.rot), s = Math.sin(M.rot), lx = dx * c + dy * s, ly = -dx * s + dy * c; return Math.abs(lx) < 128 && ly > -150 && ly < 150; };
    function grab(x, y) {
      M.held = true; M.ox = M.x - x; M.oy = M.y - y; M.lv += 7; M.jolt = 1;
      for (let i = 0; i < N; i++) if (S[i] === 0 && ST[i] > .2) { SV[i] += 5; AV[i] += (rand() - .5) * 9; }
      api.sfx.tone({ f: 262, to: 392, dur: .12, type: 'triangle', vol: .16 }); api.sfx.noise({ f: 2600, to: 4200, dur: .09, vol: .07 });
    }
    function thump(x, y, pw) {
      if (rings.length < 10) rings.push({ x, y, t: 0, p: pw });
      const R = 120 + 90 * pw;
      for (let i = 0; i < N; i++) if (S[i] === 0 && Z[i] < 6) { const dx = X[i] - x, dy = Y[i] - y, d = Math.hypot(dx, dy); if (d < R) { const f = (1 - d / R) * pw; VZ[i] = 90 + f * 330 + rand() * 60; VX[i] += dx / (d + 8) * f * 90; VY[i] += dy / (d + 8) * f * 90; AV[i] += (rand() - .5) * 26 * f; } }
      for (const it of items) if (it.st === 0) { const dx = it.x - x, dy = it.y - y, d = Math.hypot(dx, dy); if (d < R) { const f = (1 - d / R) * pw; it.vz = 120 + 200 * f; it.w += (rand() - .5) * 9 * f; it.vx += dx / (d + 9) * 120 * f; it.vy += dy / (d + 9) * 120 * f; } }
    }
    function glint(x, y, sp, big) { if (sparks.length < 90) { const a = rand() * TAU; sparks.push({ x, y, vx: Math.cos(a) * sp * (.4 + rand()), vy: Math.sin(a) * sp * (.4 + rand()) - 40, t: 0, d: range(.5, 1.2), s: range(.45, 1) * (big || 1), r: rand() * TAU }); } }
    function flyTo(i, x, y, d, h, st) { S[i] = st; FX0[i] = X[i]; FY0[i] = Y[i]; FX1[i] = x; FY1[i] = y; FU[i] = 0; FD[i] = d; FH[i] = h; VX[i] = VY[i] = 0; }
    function plant(i, j, d) { own[j] = i; SL[i] = j; planted++; flyTo(i, SX[j], SY[j], d, 26 + d * 90, 2); }

    function body() { // 動物の体の動き。毛の根もとも一緒に動く
      const an = ANIMALS[ani], e = phase === 'pay' ? pt - .85 : -1; bodyRot = tailRot = hop = sq = 0; puff = 1;
      if (phase === 'pay' && !scattered) {
        if (e < 0) { const u = smooth(pt / .75); sq = -.05 * u; puff = 1 - .34 * u; }
        else {
          const dec = Math.exp(-Math.max(0, e - 1.7) * 1.7), pop = 1 + Math.exp(-e * 3.2) * Math.sin(e * 11 + .5) * .55; puff = lerp(1, 1.36, smooth(e / .25) * (1 - smooth((e - 3.6) / 1.2))) * pop;
          const on = smooth(e / .15) * dec, w = Math.sin(e * 11.5);
          if (an.style === 'shake') { bodyRot = w * .2 * on; sq = Math.abs(w) * .03 * on; }
          else if (an.style === 'hop') { const h = Math.abs(Math.sin(e * 6.4)); hop = h * 62 * on; sq = (h - .45) * .11 * on; bodyRot = Math.sin(e * 6.4) * .05 * on; }
          else if (an.style === 'bristle') { bodyRot = w * .045 * on; hop = Math.abs(Math.sin(e * 9)) * 22 * on; sq = Math.sin(e * 18) * .025 * on; }
          else { tailRot = Math.sin(e * 7.2) * .3 * on; hop = Math.abs(Math.sin(e * 7.2)) * 20 * on; bodyRot = Math.sin(e * 7.2) * -.03 * on; }
        }
      }
      if (booT > 0) { const u = booT / .7; bodyRot += Math.sin(u * 17) * .05 * u; sq += Math.sin(u * 14) * .035 * u; }
      const b = Math.sin(t * 1.7) * .006; sq += b;
      const c = Math.cos(bodyRot), s = Math.sin(bodyRot), pv = an.piv || [0, 0], tc = Math.cos(tailRot), ts = Math.sin(tailRot), kx = 1 - sq * .7, ky = 1 + sq;
      for (let j = 0; j < slots.length; j++) { let x = slots[j].x, y = slots[j].y; if (tailRot) { const u = x - pv[0], v = y - pv[1]; x = pv[0] + u * tc - v * ts; y = pv[1] + u * ts + v * tc; } x *= kx; y = 200 + (y - 200) * ky; SX[j] = CX + x * c - y * s; SY[j] = CY - hop + x * s + y * c; }
    }
    function nextAnimal() { ani = next; slots = slotSets[ani]; own = new Int16Array(slots.length).fill(-1); planted = 0; phase = 'play'; pt = 0; boomed = scattered = false; page = 1; faceT = 0; body(); }

    function updateMagnet(dt) {
      if (M.held) {
        const e = 1 - Math.exp(-3.2 * dt); M.ox += (0 - M.ox) * e; M.oy += (-62 - M.oy) * e;
        const tx = clamp(F.x + M.ox, 104, 1262), ty = clamp(F.y + M.oy, 152, 962), w = 24;
        M.vx += ((tx - M.x) * w * w - 1.85 * w * M.vx) * dt; M.vy += ((ty - M.y) * w * w - 1.85 * w * M.vy) * dt;
      } else { const f = Math.exp(-6.5 * dt); M.vx *= f; M.vy *= f; if (Math.abs(M.vx) + Math.abs(M.vy) < 2) M.vx = M.vy = 0; if (boomed && !scattered && Math.abs(M.x - CX) < 480) M.vx += ((M.x < CX ? 210 : 1156) - M.x) * 26 * dt; if (M.x > 1105 && M.y > 735) { M.vx -= 300 * dt; M.vy -= (M.y - 640) * 14 * dt; } } // ごほうびの間は、よろこぶ顔の前からそっとどく
      M.x += M.vx * dt; M.y += M.vy * dt;
      if (!M.held) { if (M.x < 104 || M.x > 1262) M.vx *= -.35; if (M.y < 152 || M.y > 962) M.vy *= -.35; }
      M.x = clamp(M.x, 90, 1276); M.y = clamp(M.y, 140, 975);
      M.sp = lerp(M.sp, Math.hypot(M.vx, M.vy), .3);
      M.rv += ((clamp(M.vx * -.00036, -.42, .42) + (M.held ? 0 : .1) - M.rot) * 130 - M.rv * 12) * dt; M.rot += M.rv * dt;
      M.lv += (((M.held ? 1 : 0) - M.lift) * 260 - M.lv * 17) * dt; M.lift += M.lv * dt; M.jolt *= .88;
      poles();
    }

    function updateGrains(dt) {
      const crowd = clamp((clump - 170) / 240, 0, 1); par ^= 1; // もう持ちきれないほど付いたら、外がわから落ちる
      head.fill(-1); clump = 0; sloshN = 0;
      const wv = phase === 'pay' && boomed ? pt - .85 : -1, carryR = lerp(90, 48, clamp((M.sp - 250) / 1500, 0, 1)) * (1 - crowd * .42), ex9 = Math.exp(-8 * dt), rot = bodyRot + tailRot;
      const wave = d => { let m = 0; for (let k = 0; k < 4; k++) { const R = (wv - k * .72) * 560; if (R > 0) { const q = (d - R) / 58; m = Math.max(m, Math.exp(-q * q) * (k ? .92 : 1)); } } return m; };
      for (let i = 0; i < N; i++) {
        const st = S[i]; let x = X[i], y = Y[i];
        if (st >= 2) {
          FU[i] += dt / FD[i]; const u = Math.min(1, FU[i]), j = SL[i], x1 = st === 2 ? SX[j] : FX1[i], y1 = st === 2 ? SY[j] : FY1[i], e = st === 3 ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u);
          X[i] = lerp(FX0[i], x1, e); Y[i] = lerp(FY0[i], y1, e); Z[i] = 4 * FH[i] * u * (1 - u); A[i] += (st === 3 ? 9 * (1 - u) * (i % 2 ? 1 : -1) : wrap(slots[j].a - A[i]) * 9) * dt; ST[i] += ((st === 2 ? .3 : 0) - ST[i]) * .1; GL[i] *= .97;
          if (u >= 1) { Z[i] = 0; if (st === 2) { S[i] = 1; SV[i] = 9; AV[i] = (rand() - .5) * 12; GL[i] = .7; if (t - lastTick > .055 && phase === 'play') { lastTick = t; const sc = [262, 294, 330, 392, 440], f = Math.floor(planted / slots.length * 14); api.sfx.tone({ f: sc[f % 5] * (1 << (1 + Math.floor(f / 5))), dur: .13, type: 'sine', vol: .075 }); } } else { S[i] = 0; SV[i] = 0; VZ[i] = 60 + rand() * 70; } }
          continue;
        }
        const d0 = P[0].x - x, e0 = P[0].y - y, d1 = P[1].x - x, e1 = P[1].y - y, r0 = Math.sqrt(d0 * d0 + e0 * e0), r1 = Math.sqrt(d1 * d1 + e1 * e1), near = r0 < r1 ? 0 : 1, r = near ? r1 : r0, dx = near ? d1 : d0, dy = near ? e1 : e0;
        if (st === 1) {
          const j = SL[i], s = slots[j]; X[i] = x = SX[j]; Y[i] = y = SY[j];
          let a = s.a + rot + Math.sin(t * 1.9 + s.x * .013 + s.y * .008) * .055;
          if (r < 240) { const w = Math.pow(1 - r / 240, 1.2) * .9; a += clamp(wrap(Math.atan2(dy, dx) - a), -1.7, 1.7) * w; }
          AV[i] += (wrap(a - A[i]) * 170 - AV[i] * 9) * dt; A[i] += AV[i] * dt; BD[i] = clamp(-AV[i] * .035, -.8, .8);
          let g = 0; if (wv >= 0) { g = wave(Math.hypot(x - CX, y - CY)); }
          GL[i] = Math.max(GL[i] * .94, g, wv > .1 && wv < 5.2 ? .42 + .3 * Math.sin(t * 6 - Math.hypot(x - CX, y - CY) * .035) : 0);
          const tg = puff * (1 + g * .38); SV[i] += ((tg - ST[i]) * 230 - SV[i] * 13) * dt; ST[i] += SV[i] * dt; continue;
        }
        // ゆかの砂鉄
        if (Z[i] > 0 || VZ[i] !== 0) { VZ[i] -= 1700 * dt; Z[i] += VZ[i] * dt; if (Z[i] <= 0) { Z[i] = 0; VZ[i] = VZ[i] < -130 ? -VZ[i] * .3 : 0; } }
        let tg = 0;
        if (r < 420) {
          field(x, y); let a = Math.atan2(by, bx); if (near) a += PI; tg = sm((158 - r) / 92);
          const al = clamp(1.22 - r / 345, 0, 1);
          if (ST[i] < .14 && Math.abs(wrap(a - A[i])) > PI / 2) a += PI;
          a += Math.sin(t * 2.6 + RP[i] + x * .02) * (.05 + .06 * tg);
          AV[i] += (wrap(a - A[i]) * 210 * al * al - AV[i] * (tg > .2 ? 10 : 15)) * dt; A[i] += AV[i] * dt;
          if (tg > .05 && (i & 1) !== par) {} else if (tg > .05) { const L = 9 + ST[i] * 15, c = Math.cos(A[i]), s = Math.sin(A[i]); field(x + c * L, y + s * L); let b = Math.atan2(by, bx); if (near) b += PI; BD[i] += (clamp(wrap(b - A[i]) * 1.5 - AV[i] * .03, -1.1, 1.1) - BD[i]) * .5; } else BD[i] *= .9;
          if (r < 178) {
            const f = 1 - r / 178, ux = dx / (r + .01), uy = dy / (r + .01), p = P[near]; let ap = 1250 * f * f * (r > 62 ? 1 - crowd * .85 : 1); if (ap < 24) ap = 0;
            const car = sm((carryR * 1.25 - r) / (carryR * .5)); let gx = p.vx * car + ux * Math.min(ap, 330) * clamp((r - 33) / 16, -1, 1), gy = p.vy * car + uy * Math.min(ap, 330) * clamp((r - 33) / 16, -1, 1);
            if (r < 33) { gx -= ux * (33 - r) * 16; gy -= uy * (33 - r) * 16; }
            const c = Math.cos(M.rot), s = Math.sin(M.rot), lx = (x - M.x) * c + (y - M.y) * s, ly = -(x - M.x) * s + (y - M.y) * c, off = Math.abs(lx) - AX; // 腕の下にもぐったら横か前へ
            if (ly > TIP + 26 && ly < 120 && Math.abs(off) < 37) { const o = (off < 0 ? -1 : 1) * (lx < 0 ? -1 : 1) * 300; gx += c * o + s * 160; gy += s * o - c * 160; }
            const kf = Math.min(1, dt * (15 + 14 * f)); VX[i] += (gx - VX[i]) * kf; VY[i] += (gy - VY[i]) * kf; if (r < 100) clump++;
          } else { VX[i] *= ex9; VY[i] *= ex9; }
        } else { AV[i] *= .86; A[i] += AV[i] * dt; VX[i] *= ex9; VY[i] *= ex9; }
        const sp = Math.abs(VX[i]) + Math.abs(VY[i]); if (sp < 3) VX[i] = VY[i] = 0; else sloshN += Math.min(1, sp / 400);
        const kS = tg < ST[i] ? 70 : 280; SV[i] += ((tg - ST[i]) * kS - SV[i] * (tg < ST[i] ? 11 : 15)) * dt; ST[i] = Math.max(0, ST[i] + SV[i] * dt); if (ST[i] === 0) SV[i] = 0;
        if (wv >= 0) { const g = wave(Math.hypot(x - CX, y - CY)); if (g > .3) { GL[i] = Math.max(GL[i], g * .95); if (r > 170) ST[i] = Math.max(ST[i], g * .5); } } GL[i] *= .95;
        x += VX[i] * dt; y += VY[i] * dt; const m = ED[i]; x = clamp(x, PX - 18 + m, PX + PW + 14 - m); y = clamp(y, PY + 10 + m, PY + PH - 8 - m);
        X[i] = x; Y[i] = y; const c = (Math.floor(y / CELL) + 1) * GW + Math.floor(x / CELL) + 1; nxt[i] = head[c]; head[c] = i;
      }
      // 砂鉄どうしの間隔: 近くで立っているものほど場所をとる
      for (let i = 0; i < N; i++) {
        if (S[i] !== 0 || (ST[i] < .1 && VX[i] === 0 && VY[i] === 0)) continue;
        const x = X[i], y = Y[i], c0 = Math.floor(x / CELL) + 1, r0 = Math.floor(y / CELL) + 1;
        for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) for (let j = head[r * GW + c]; j >= 0; j = nxt[j]) {
          if (j === i || (j < i && ST[j] >= .1)) continue; let ax = X[i] - X[j], ay = Y[i] - Y[j], d = ax * ax + ay * ay; if (d > 90) continue; if (d < .01) { ax = .1 * ((i % 7) - 3); ay = .1; d = .1; } d = Math.sqrt(d);
          const p = (9.5 - d) * .3 / d, q = ST[j] >= .1 ? 1 : .35; X[i] += ax * p; Y[i] += ay * p; X[j] -= ax * p * q; Y[j] -= ay * p * q;
        }
      }
    }

    function capture() {
      let n = 0; const L = slots.length; tick = (tick + 37) % L;
      for (let k = 0; k < L && n < 1; k++) {
        const j = (k * 7 + tick) % L; if (own[j] >= 0) continue; const x = SX[j], y = SY[j], c0 = Math.floor(x / CELL) + 1, r0 = Math.floor(y / CELL) + 1; let best = -1, bd = 17 * 17;
        for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) for (let i = head[r * GW + c]; i >= 0; i = nxt[i]) { if (S[i] !== 0 || Z[i] > 8) continue; const d = (X[i] - x) ** 2 + (Y[i] - y) ** 2; if (d < bd) { bd = d; best = i; } }
        if (best >= 0) { plant(best, j, .16 + rand() * .08); n++; }
      }
      if (planted >= slots.length * .86 && touchAge < 5) { // あと少しは砂鉄が自分から飛びこむ
        phase = 'pay'; pt = 0; boomed = scattered = false;
        for (let j = 0; j < slots.length; j++) if (own[j] < 0) { let b = -1, bd = 1e9; for (let i = 0; i < N; i++) if (S[i] === 0) { const d = (X[i] - SX[j]) ** 2 + (Y[i] - SY[j]) ** 2; if (d < bd) { bd = d; b = i; } } if (b >= 0) plant(b, j, .3 + rand() * .35); }
        [392, 440, 523, 587].forEach((f, k) => api.sfx.tone({ f, dur: .2, delay: k * .16, type: 'sine', vol: .1 }));
      }
    }
    function tickle() { // 顔の上に砂鉄をのせると、くすぐったくて ぷるっとふるう
      const h = ANIMALS[ani].hit; let n = 0; const inF = i => S[i] === 0 && ((X[i] - CX - h[0]) / h[2]) ** 2 + ((Y[i] - CY - h[1]) / h[3]) ** 2 < 1;
      for (let i = 0; i < N; i += 2) if (inF(i) && ST[i] < .3) n++;
      faceT = n > 9 ? faceT + 1 / 60 : 0;
      if (faceT > 1.1) { faceT = 0; booT = .7; joyT = Math.max(joyT, .7); for (let i = 0; i < N; i++) if (inF(i)) { const dx = X[i] - CX - h[0], dy = Y[i] - CY - h[1], d = Math.hypot(dx, dy) + 6, k = range(1.12, 1.95) * h[2]; flyTo(i, CX + h[0] + dx / d * k, CY + h[1] + dy / d * k * h[3] / h[2], range(.35, .6), range(40, 90), 3); } api.sfx.tone({ f: 523, to: 784, dur: .16, type: 'triangle', vol: .12 }); api.sfx.noise({ f: 3000, to: 1500, dur: .3, vol: .07 }); }
    }

    function updateItems(dt) {
      const c = Math.cos(M.rot), s = Math.sin(M.rot);
      for (const it of items) {
        it.cool = Math.max(0, it.cool - dt); it.trem *= .9;
        if (it.z > 0 || it.vz) { it.vz -= 1500 * dt; it.z += it.vz * dt; if (it.z <= 0) { it.z = 0; if (it.vz < -150) { it.vz *= -.35; api.sfx.tone({ f: it.d.f * 1.5, dur: .05, type: 'triangle', vol: .05 }); } else it.vz = 0; } }
        if (it.st === 0) {
          const f = Math.exp(-5 * dt); it.vx *= f; it.vy *= f; it.w *= f; it.x += it.vx * dt; it.y += it.vy * dt; it.a += it.w * dt;
          const x0 = clamp(it.x, 215, 1310), y0 = clamp(it.y, 66, it.x > 1180 ? 740 : 960); if (x0 !== it.x) { it.vx *= -.4; it.x = lerp(it.x, x0, .3); } if (y0 !== it.y) { it.vy *= -.4; it.y = lerp(it.y, y0, .3); }
          let b = -1, bd = 1e9; for (let k = 0; k < 2; k++) { const L = chain[k]; if (L.length >= 3 || (L.length && L[L.length - 1].st !== 2)) continue; const e = L[L.length - 1], d = Math.min(Math.hypot(P[k].x - it.x, P[k].y - it.y), e ? Math.hypot(e.ex - it.x, e.ey - it.y) + 30 : 1e9); if (d < bd) { bd = d; b = k; } }
          if (b >= 0 && !it.cool && bd < 205 && phase !== 'fly') {
            it.trem = Math.max(it.trem, 1 - (bd - 128) / 77); const e = Math.atan2(it.y - P[b].y, it.x - P[b].x); it.w += wrap(e - it.a) * 26 * dt; // ため: ふるえて向きを変える
            if (bd < 128) { it.st = 1; it.u = 0; it.pole = b; it.x0 = it.x; it.y0 = it.y; it.a0 = it.a; chain[b].push(it); }
          }
        }
        if (it.st === 3) { it.u = Math.min(1, it.u + dt / 1.1); const e = smooth(it.u); it.x = lerp(it.x0, it.d.x, e); it.y = lerp(it.y0, it.d.y, e); it.a = lerp(it.a0, it.d.a, e); it.z = Math.sin(e * PI) * 130; if (it.u >= 1) { it.st = 0; it.z = 0; it.vz = 0; } }
      }
      for (let k = 0; k < 2; k++) {
        const L = chain[k], sd = k ? 1 : -1; let qx = P[k].x + s * 20 + 0, qy = P[k].y - c * 20;
        for (let n = 0; n < L.length; n++) {
          const it = L[n], ln = it.d.len * .84;
          if (it.st === 1) {
            it.u = Math.min(1, it.u + dt / .13); const e = it.u * it.u * it.u, a = Math.atan2(it.y0 - qy, it.x0 - qx), tx = qx + Math.cos(a) * ln * .5, ty = qy + Math.sin(a) * ln * .5; it.x = lerp(it.x0, tx, e); it.y = lerp(it.y0, ty, e); it.a = it.a0 + wrap(a - it.a0) * e;
            if (it.u >= 1) { // ぱちん
              it.st = 2; it.ex = qx + Math.cos(a) * ln; it.ey = qy + Math.sin(a) * ln; M.rv += (sd * -2.4) * (qy < M.y ? 1 : -1); M.vx -= Math.cos(a) * 130; M.vy -= Math.sin(a) * 130; budT = Math.max(budT, .8); it.trem = 1.6;
              if (rings.length < 10) rings.push({ x: qx, y: qy, t: 0, p: .45, w: 1 }); for (let q = 0; q < 4; q++) glint(qx, qy, 150, .7);
              for (let i = 0; i < N; i++) if (S[i] === 0 && ST[i] > .2 && Math.hypot(X[i] - qx, Y[i] - qy) < 120) { SV[i] += 8; AV[i] += (rand() - .5) * 30; }
              api.sfx.tone({ f: 1568, to: 1047, dur: .05, type: 'triangle', vol: .2 }); api.sfx.noise({ f: 4200, dur: .035, kind: 'highpass', vol: .1 }); api.sfx.tone({ f: it.d.f, dur: it.d.k === 'bell' ? .9 : .22, delay: .03, type: it.d.k === 'bell' ? 'sine' : 'triangle', vol: .13 });
            }
          }
          if (it.st === 2) {
            let dx = it.ex - qx, dy = it.ey - qy; it.ex -= dx * 0; let lx = dx * c + dy * s, ly = -dx * s + dy * c, a = Math.atan2(lx * sd, -ly); // 0=前, + = 外側
            const want = n ? a : .25; if (a < -.95 || a > 2.2) a = clamp(a, -.95, 2.2); a += (want - a) * .012; lx = Math.sin(a) * sd; ly = -Math.cos(a);
            it.ex = qx + (lx * c - ly * s) * ln; it.ey = qy + (lx * s + ly * c) * ln; it.x = (it.ex + qx) / 2; it.y = (it.ey + qy) / 2; it.a += wrap(Math.atan2(it.ey - qy, it.ex - qx) - it.a) * .5; qx = it.ex; qy = it.ey;
          }
        }
        if (L.length && M.sp > 1900) { const it = L.pop(); if (it.st === 1) it.st = 0; it.st = 0; it.cool = 1.1; it.vx = M.vx * .55 + range(-160, 160); it.vy = M.vy * .55 + range(-160, 160); it.w = range(-14, 14); it.vz = 260; api.sfx.tone({ f: it.d.f, to: it.d.f * .75, dur: .16, type: 'triangle', vol: .1 }); }
      }
    }

    function scatter() {
      scattered = true; next = (ani + 1) % ANIMALS.length; booT = 0;
      for (let i = 0; i < N; i++) { const p = homeSpot(i, next); if (S[i] === 1) VX[i] = 0; flyTo(i, p[0], p[1], range(1.15, 1.8), range(120, 330), 3); }
      own.fill(-1); chain[0].length = chain[1].length = 0; for (const it of items) { it.st = 3; it.u = -range(0, .12); it.x0 = it.x; it.y0 = it.y; it.a0 = it.a; }
      api.sfx.noise({ f: 1400, to: 4600, dur: .7, vol: .12 }); api.sfx.tone({ f: 784, to: 1175, dur: .3, type: 'triangle', vol: .12 }); api.sfx.noise({ f: 5000, to: 3000, dur: .8, delay: 1.2, vol: .07 });
      paper(next); page = 0;
    }
    function payoff(dt) {
      pt += dt;
      if (!boomed && pt >= .85) {
        boomed = true; wins++; api.spark(CX, CY - 60); for (let k = 0; k < 34; k++) { const a = rand() * TAU, s = slots[Math.floor(rand() * slots.length)]; glint(CX + s.x, CY + s.y, 260 + 60 * Math.cos(a), 1.25); }
        for (let i = 0; i < N; i++) if (S[i] === 1) SV[i] += 7;
        [262, 330, 392, 440, 523, 659, 784].forEach((f, k) => { api.sfx.tone({ f, dur: 1.5 - k * .1, delay: k * .075, type: 'triangle', vol: .12 }); api.sfx.tone({ f: f * 2, dur: .7, delay: .3 + k * .11, vol: .05 }); });
        api.sfx.noise({ f: 700, to: 4200, dur: .6, vol: .09 }); // 体の上にのった砂鉄をはらう
        const h = ANIMALS[ani].hit; for (let i = 0; i < N; i++) if (S[i] === 0) { const dx = X[i] - CX - h[0], dy = Y[i] - CY - h[1], d = Math.hypot(dx, dy) + 4, q = Math.min(Math.hypot(X[i] - P[0].x, Y[i] - P[0].y), Math.hypot(X[i] - P[1].x, Y[i] - P[1].y)); if (d < h[2] * 1.05 || (q > 105 && Math.hypot(X[i] - CX, Y[i] - CY) < 285)) flyTo(i, CX + dx / d * range(330, 440), CY + dy / d * range(330, 420), range(.6, .9), range(90, 200), 3); }
      }
      if (boomed && !scattered) { if (rand() < .55 && pt < 5) { const s = slots[Math.floor(rand() * slots.length)], j = Math.floor(rand() * slots.length); if (s) glint(SX[j], SY[j], 90, 1); } if (pt < 4.6 && Math.floor(pt * 5) !== Math.floor((pt - dt) * 5)) { const sc = [523, 587, 659, 784, 880, 1047]; api.sfx.tone({ f: sc[Math.floor(rand() * 6)] * 2, dur: .3, vol: .035 }); } }
      if (!scattered && pt >= 6) scatter();
      if (scattered) { page = clamp((pt - 6.25) / 1.0, 0, 1); if (pt >= 7.95) nextAnimal(); }
    }

    function update(dt) {
      t += dt; touchAge += dt; joyT = Math.max(0, joyT - dt); booT = Math.max(0, booT - dt); budT = Math.max(0, budT - dt);
      if (F.on) touchAge = 0;
      updateMagnet(dt); body(); updateGrains(dt);
      if (phase === 'play') { capture(); tickle(); } if (phase === 'pay') payoff(dt);
      updateItems(dt);
      field(COMP.x, COMP.y); const md = Math.min(Math.hypot(P[0].x - COMP.x, P[0].y - COMP.y), Math.hypot(P[1].x - COMP.x, P[1].y - COMP.y)), m = clamp(1.25 - md / 900, .12, 1), ca = Math.atan2(by, bx) + Math.sin(t * 1.3) * .05;
      COMP.w += (Math.sin(ca - COMP.a) * 62 * m - COMP.w * 1.7) * dt; COMP.a += COMP.w * dt;
      for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt / s.d; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .965; s.vy = s.vy * .965 + 1.4; s.r += dt * 2; if (s.t >= 1) sparks.splice(i, 1); }
      for (let i = rings.length - 1; i >= 0; i--) { rings[i].t += dt / .5; if (rings[i].t >= 1) rings.splice(i, 1); }
      slideV += ((clamp(sloshN / 130, 0, 1) * .075) - slideV) * .15; slide.set({ vol: slideV, f: 2400 + Math.min(1600, M.sp) }); hum.set({ vol: M.held ? .012 + clamp(clump / 260, 0, 1) * .025 : 0, f: 131 + clamp(M.sp / 60, 0, 16) });
    }

    /* ===== 描く ===== */
    const IRON = ['#33323d', '#474652', '#605f6d'];
    function drawAnimal(g, i, live, oy) {
      const an = ANIMALS[i], fx = CX - 0, l = [clamp((P[0].x + P[1].x - 2 * CX) / 500, -1, 1), clamp((P[0].y + P[1].y - 2 * CY) / 500, -1, 1)];
      const idle = M.held || M.sp > 20 ? 1 : .75, ph = t % 4.3, tw = t % 6.1 < .22 ? 1 : t % 7.7 < .2 ? -1 : 0, happy = live && phase === 'pay' && boomed;
      const s = { t, joy: happy ? 1 : clamp(joyT * 2.2, 0, 1), scr: live && phase === 'pay' && !boomed && pt > .12 ? 1 : 0, blink: ph < .13 || (ph > .3 && ph < .4 && Math.floor(t / 4.3) % 3 === 1), lx: l[0] * idle + Math.sin(t * .7) * (1 - idle), ly: l[1] * idle + Math.cos(t * .53) * (1 - idle) * .6, fill: live ? planted / slots.length : 0, tw };
      const tr = () => { g.translate(fx, CY + oy - (live ? hop : 0)); if (live) { g.rotate(bodyRot); g.translate(0, 200); g.scale(1 - sq * .7, 1 + sq); g.translate(0, -200); } };
      if (live && (hop > 1)) { g.globalAlpha = .28; g.drawImage(blobSh, fx - 260, CY + 190, 520, 90); g.globalAlpha = 1; }
      g.save(); tr(); an.back(g, s); g.restore();
      const L = slotSets[i]; g.fillStyle = 'rgba(140,90,60,.3)'; g.beginPath(); // 毛穴: まだ生えていないところ
      for (let j = 0; j < L.length; j++) { if (live && own[j] >= 0) continue; const x = live ? SX[j] : CX + L[j].x, y = live ? SY[j] : CY + oy + L[j].y; g.moveTo(x + 3.4, y); g.arc(x, y, 3.4, 0, TAU); } g.fill();
      if (live) (an.curl ? drawWool : drawHair)(g, an);
      g.save(); tr(); if (live && planted) { g.globalAlpha = .2 * Math.min(1, planted / slots.length * 1.5); const h = an.hit; g.drawImage(blobSh, h[0] - h[2] * 1.32, h[1] - h[3] * 1.22, h[2] * 2.72, h[3] * 2.72); g.globalAlpha = 1; } an.face(g, s); g.restore();
    }
    function blade(g, x, y, a, b, L, w) { const c = Math.cos(a), s = Math.sin(a), mx = x + c * L * .5, my = y + s * L * .5, nx = -s * w, ny = c * w; g.moveTo(x + nx, y + ny); g.quadraticCurveTo(mx + nx * .9, my + ny * .9, mx + Math.cos(a + b) * L * .56, my + Math.sin(a + b) * L * .56); g.quadraticCurveTo(mx - nx * .9, my - ny * .9, x - nx, y - ny); }
    function drawHair(g, an) {
      const n = slots.length; let any = false; for (let j = 0; j < n; j++) if (own[j] >= 0 && S[own[j]] === 1) { any = true; break; } if (!any) return;
      g.fillStyle = 'rgba(96,60,30,.2)'; g.beginPath(); for (let j = 0; j < n; j++) { const i = own[j]; if (i < 0 || S[i] !== 1 || slots[j].row > 1) continue; blade(g, X[i] + 8, Y[i] + 12, A[i], slots[j].c + BD[i], slots[j].L * (.3 + .7 * ST[i]), an.wid * 1.3); } g.fill();
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          let o = false;
          for (let j = 0; j < n; j++) { const s = slots[j]; if (s.row !== r) continue; const i = own[j]; if (i < 0 || S[i] !== 1) continue; const q = clamp(Math.floor(r * .3 + ((j * 7) % 5) * .28 + GL[i] * 3.6), 0, 5); if (q !== c) continue; if (!o) { o = true; g.fillStyle = an.ramp[c]; g.beginPath(); }
            const L = s.L * (.3 + .7 * ST[i]), b = s.c + BD[i]; blade(g, X[i], Y[i], A[i], b, L, an.wid); blade(g, X[i], Y[i], A[i] + (j % 2 ? .42 : -.42), b * .8, L * .78, an.wid * .72); }
          if (o) g.fill();
        }
        g.strokeStyle = boomed ? 'rgba(255,250,214,.75)' : 'rgba(255,238,222,.38)'; g.lineWidth = 1.7; g.lineCap = 'butt'; g.beginPath();
        for (let j = 0; j < n; j++) { const s = slots[j]; if (s.row !== r || j % 2) continue; const i = own[j]; if (i < 0 || S[i] !== 1) continue; const L = s.L * (.3 + .7 * ST[i]), a = A[i], x = X[i] + Math.cos(a) * L * .22 - 1.5, y = Y[i] + Math.sin(a) * L * .22 - 1.5; g.moveTo(x, y); g.quadraticCurveTo(X[i] + Math.cos(a) * L * .5 - 1.5, Y[i] + Math.sin(a) * L * .5 - 1.5, X[i] + Math.cos(a) * L * .5 + Math.cos(a + s.c + BD[i]) * L * .34, Y[i] + Math.sin(a) * L * .5 + Math.sin(a + s.c + BD[i]) * L * .34); }
        g.stroke();
      }
    }
    function drawWool(g, an) { // ひつじ: 砂鉄がくるんと丸まった毛玉
      const n = slots.length, on = j => own[j] >= 0 && S[own[j]] === 1, R = (j, i) => 15.5 * (.35 + .65 * ST[i]) * (1 + (j % 3) * .07), px = (j, i) => X[i] + Math.cos(A[i]) * 7, py = (j, i) => Y[i] + Math.sin(A[i]) * 7;
      g.fillStyle = 'rgba(96,70,60,.2)'; g.beginPath(); for (let j = 0; j < n; j++) if (slots[j].row < 2 && on(j)) { const i = own[j], x = px(j, i) + 7, y = py(j, i) + 11, r = R(j, i); g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) { let o = false; for (let j = 0; j < n; j++) { if (slots[j].row !== r || !on(j)) continue; const i = own[j], q = clamp(Math.floor(r * .26 + ((j * 7) % 5) * .3 + GL[i] * 3.4), 0, 5); if (q !== c) continue; if (!o) { o = true; g.fillStyle = an.ramp[c]; g.beginPath(); } const x = px(j, i), y = py(j, i), k = R(j, i); g.moveTo(x + k, y); g.arc(x, y, k, 0, TAU); } if (o) g.fill(); }
        g.lineCap = 'round';
        for (let v = 0; v < 2; v++) { g.strokeStyle = v ? 'rgba(255,255,255,.8)' : 'rgba(74,70,92,.72)'; g.lineWidth = v ? 2.4 : 2.7; g.beginPath(); for (let j = 0; j < n; j++) { if (slots[j].row !== r || !on(j) || (v && j % 2)) continue; const i = own[j], x = px(j, i), y = py(j, i), k = R(j, i); if (v) { g.moveTo(x + Math.cos(3.4) * k * .82, y + Math.sin(3.4) * k * .82); g.arc(x, y, k * .82, 3.4, 4.7); } else { const a = A[i] * 1.4 + j; g.moveTo(x + Math.cos(a) * k * .56, y + Math.sin(a) * k * .56); g.arc(x, y, k * .56, a, a + 4.3); } } g.stroke(); }
      }
    }
    const flatIt = (g, i, ox, oy) => { const L = LEN[i] * (.5 + ST[i] * .5), c = Math.cos(A[i]) * L, s = Math.sin(A[i]) * L, x = X[i] + ox, y = Y[i] + oy - Z[i]; g.moveTo(x - c, y - s); g.lineTo(x + c, y + s); };
    const col = i => GL[i] > .55 ? 4 : GL[i] > .22 ? 3 : TN[i], LC = [IRON[0], IRON[1], IRON[2], '#d28f2e', '#ffd35c'];
    function drawFlat(g, air) {
      const is = i => S[i] === 1 ? false : air ? Z[i] > 4 : Z[i] <= 4 && ST[i] <= .22;
      g.lineCap = 'butt';
      if (air) { g.strokeStyle = 'rgba(96,60,30,.17)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < N; i++) if (is(i)) { const L = LEN[i] * .5, c = Math.cos(A[i]) * L, s = Math.sin(A[i]) * L, k = Z[i] * .22; g.moveTo(X[i] - c + k, Y[i] - s + k); g.lineTo(X[i] + c + k, Y[i] + s + k); } g.stroke(); }
      for (let q = 0; q < 5; q++) { let o = false; for (let i = 0; i < N; i++) { if (!is(i) || col(i) !== q) continue; if (!o) { o = true; g.strokeStyle = LC[q]; g.lineWidth = air ? 4 : 3.3; g.beginPath(); } flatIt(g, i, 0, 0); } if (o) g.stroke(); }
      if (!air) { g.strokeStyle = 'rgba(226,228,242,.6)'; g.lineWidth = 1.1; g.beginPath(); for (let i = 0; i < N; i += 4) if (is(i)) flatIt(g, i, -.8, -1); g.stroke(); }
    }
    function drawStand(g) {
      const is = i => S[i] === 0 && Z[i] <= 4 && ST[i] > .22, len = i => LEN[i] + ST[i] * (19 + (i % 5) * 3.4), back = (i, L) => (1 - Math.min(1, ST[i])) * L * .4;
      for (let q = 0; q < 5; q++) { let o = false; for (let i = 0; i < N; i++) { if (!is(i) || col(i) !== q) continue; if (!o) { o = true; g.fillStyle = LC[q]; g.beginPath(); } const L = len(i), b = back(i, L); blade(g, X[i] - Math.cos(A[i]) * b, Y[i] - Math.sin(A[i]) * b, A[i], BD[i], L, 2.9); } if (o) g.fill(); }
      g.strokeStyle = 'rgba(236,238,250,.62)'; g.lineWidth = 1.25; g.lineCap = 'butt'; g.beginPath();
      for (let i = 0; i < N; i += 3) if (is(i)) { const L = len(i), b = back(i, L), c = Math.cos(A[i]), s = Math.sin(A[i]), x = X[i] - c * b - 1, y = Y[i] - s * b - 1; g.moveTo(x + c * L * .3, y + s * L * .3); g.lineTo(x + c * L * .5 + Math.cos(A[i] + BD[i]) * L * .32, y + s * L * .5 + Math.sin(A[i] + BD[i]) * L * .32); }
      g.stroke();
    }
    function drawStandShadow(g) { g.strokeStyle = 'rgba(84,52,28,.2)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < N; i += 3) if (S[i] === 0 && Z[i] <= 4 && ST[i] > .22) { const L = LEN[i] + ST[i] * 24, k = 7 + M.lift * 4; g.moveTo(X[i] + k, Y[i] + k * 1.4); g.lineTo(X[i] + k + Math.cos(A[i]) * L * .8, Y[i] + k * 1.4 + Math.sin(A[i]) * L * .8); } g.stroke(); }
    function drawItem(g, it) {
      const j = it.trem > .05 ? Math.sin(t * 95 + it.i) * it.trem * 2.6 : 0, z = it.z;
      g.save(); g.globalAlpha = .34; g.translate(it.x + 6 + z * .25, it.y + 9 + z * .3); g.rotate(it.a); g.drawImage(blobSh, -it.d.len * .62, -24, it.d.len * 1.24, 50); g.restore();
      g.save(); g.translate(it.x + j, it.y - z); g.rotate(it.a + j * .02); const k = 1 + z * .0012; g.scale(k, k); g.drawImage(itemImg[it.i], -60, -38, 120, 76); g.restore();
    }
    function draw(g) {
      g.drawImage(bench, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
      // 方位じしゃくの針
      g.save(); g.translate(COMP.x, COMP.y); g.save(); g.translate(3, 5); g.rotate(COMP.a); g.fillStyle = 'rgba(90,60,30,.25)'; g.beginPath(); g.moveTo(50, 0); g.lineTo(0, 11); g.lineTo(-50, 0); g.lineTo(0, -11); g.closePath(); g.fill(); g.restore(); g.rotate(COMP.a);
      g.fillStyle = '#e2463a'; g.beginPath(); g.moveTo(52, 0); g.lineTo(0, 11); g.lineTo(0, -11); g.closePath(); g.fill(); g.fillStyle = '#8fa3c4'; g.beginPath(); g.moveTo(-52, 0); g.lineTo(0, 11); g.lineTo(0, -11); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(52, 0); g.lineTo(0, -11); g.lineTo(-52, 0); g.closePath(); g.fill(); g.restore();
      ell(g, COMP.x, COMP.y, 7, 7, 0, '#d9a63e'); ell(g, COMP.x - 20, COMP.y - 30, 22, 9, -.7, 'rgba(255,255,255,.45)');
      g.drawImage(paper(ani), PX, PY, PW, PH);
      if (boomed && !scattered) { const e = pt - .85, a = smooth(e / .3) * (1 - smooth((e - 3.6) / 1.4)), R = 430 + Math.sin(t * 5) * 14; g.fillStyle = rad(g, CX, CY, 120, CX, CY, R, [`rgba(255,214,96,${.75 * a})`, `rgba(255,226,130,${.42 * a})`, 'rgba(255,236,170,0)']); g.fillRect(CX - R, CY - R, R * 2, R * 2);
        g.save(); g.translate(CX, CY); g.rotate(t * .25); g.fillStyle = rad(g, 0, 0, 150, 0, 0, 455, [`rgba(255,226,120,${.62 * a})`, 'rgba(255,236,160,0)']); g.beginPath(); for (let k = 0; k < 14; k++) { const q = k / 14 * TAU, l = 420 + 36 * Math.sin(t * 4 + k * 2); g.moveTo(0, 0); g.lineTo(Math.cos(q - .09) * l, Math.sin(q - .09) * l); g.lineTo(Math.cos(q + .09) * l, Math.sin(q + .09) * l); } g.fill(); g.restore(); }
      drawAnimal(g, ani, true, 0);
      if (scattered) { const oy = -(1 - smooth(page)) * 1090; if (page > 0) { g.globalAlpha = .3; g.drawImage(blobSh, 60, 60, 80, 80, PX + 6, PY + oy + 20, PW + 8, PH + 14); g.globalAlpha = 1; g.drawImage(paper(next), PX, PY + oy, PW, PH); drawAnimal(g, next, false, oy); } }
      // 木もれ日
      g.save(); g.translate(1500, -90); g.rotate(Math.sin(t * .55) * .035 + Math.sin(t * 1.3) * .012); g.globalAlpha = .2; g.drawImage(leafImg, -930, -30 + Math.sin(t * .8) * 8, 960, 740); g.restore();
      g.save(); g.translate(-160, 1100); g.rotate(PI + Math.sin(t * .48 + 2) * .04 + Math.sin(t * 1.15) * .014); g.globalAlpha = .2; g.drawImage(leafImg, -900, -20, 900, 660); g.restore();
      drawFlat(g, false);
      for (const r of rings) { const u = 1 - (1 - r.t) * (1 - r.t); g.strokeStyle = r.w ? `rgba(255,255,255,${.9 * (1 - r.t)})` : `rgba(214,150,80,${.42 * (1 - r.t)})`; g.lineWidth = 3 + 9 * (1 - r.t); g.beginPath(); g.arc(r.x, r.y, 16 + u * 130 * r.p + 20, 0, TAU); g.stroke(); }
      const joy = boomed && !scattered ? 1 : clamp(budT * 2, 0, 1), jy = joy * Math.abs(Math.sin(t * 8)) * 16;
      g.globalAlpha = .42; g.drawImage(blobSh, BUD.x - 66, BUD.y - 24, 150, 52); g.globalAlpha = 1;
      const lx = boomed ? CX : F.on ? F.x : M.x, ly = boomed ? CY : F.on ? F.y : M.y; api.buddy(g, { x: BUD.x, y: BUD.y - jy, s: BUD.s, lookX: clamp((lx - BUD.x) / 320, -1, 1), lookY: clamp((ly - BUD.y + 90) / 320, -1, 1), joy, blink: t % 3.6 < .13, tilt: Math.sin(t * 1.2) * .02 });
      for (const it of items) if (it.st === 0 || it.st === 1) drawItem(g, it);
      g.save(); g.translate(M.x + 12 + M.lift * 14, M.y + 20 + M.lift * 20); g.rotate(M.rot); g.globalAlpha = .46 - M.lift * .1; const sk = 1.02 + M.lift * .07; g.drawImage(magnetSh, -150 * sk, -165 * sk, 300 * sk, 340 * sk); g.restore();
      drawStandShadow(g);
      for (const it of items) if (it.st === 2) drawItem(g, it);
      g.save(); g.translate(M.x, M.y); g.rotate(M.rot); const k = 1 + M.lift * .05 + M.jolt * .03; g.scale(k, k * (1 - M.jolt * .03)); g.drawImage(magnetImg, -115, -140, 230, 290); g.restore();
      drawStand(g); drawFlat(g, true);
      for (const it of items) if (it.st === 3) drawItem(g, it);
      for (const s of sparks) { const a = Math.sin(Math.min(1, s.t * 1.02) * PI), z = 52 * s.s * (.4 + a * .8); g.save(); g.globalAlpha = Math.min(1, a * 1.4); g.translate(s.x, s.y); g.rotate(s.r * .4); g.drawImage(starImg, -z / 2, -z / 2, z, z); g.restore(); }
    }

    /* ===== さわる ===== */
    function down(p) {
      F.on = true; F.x = p.x; F.y = p.y; F.far = 0; touchAge = 0;
      if (grabbable(p.x, p.y)) { grab(p.x, p.y); return; }
      const h = ANIMALS[ani].hit;
      if (Math.hypot(p.x - BUD.x, p.y - BUD.y + 66) < 90) { budT = 1.1; api.sfx.tone({ f: 659, to: 880, dur: .16, type: 'triangle', vol: .14 }); thump(p.x, p.y, .3); }
      else if (Math.hypot(p.x - COMP.x, p.y - COMP.y) < 92) { COMP.w += 22; api.sfx.tone({ f: 1047, dur: .25, vol: .08 }); if (rings.length < 10) rings.push({ x: COMP.x, y: COMP.y, t: 0, p: .5 }); }
      else if (phase === 'play' && ((p.x - CX - h[0]) / h[2]) ** 2 + ((p.y - CY - h[1]) / h[3]) ** 2 < 1) { booT = .7; joyT = .8; thump(p.x, p.y, .5); api.sfx.tone({ f: 392, to: 523, dur: .14, type: 'triangle', vol: .15 }); api.sfx.tone({ f: 523, to: 659, dur: .14, delay: .13, type: 'triangle', vol: .12 }); }
      else { thump(p.x, p.y, 1); api.sfx.tone({ f: 196, to: 98, dur: .12, vol: .22 }); api.sfx.noise({ f: 2800, to: 1600, dur: .16, vol: .06 }); }
    }
    function move(p) {
      if (!F.on) return; F.x = p.x; F.y = p.y;
      if (!M.held) { if (grabbable(p.x, p.y)) { grab(p.x, p.y); return; } F.far += Math.hypot(p.x - p.px, p.y - p.py); if (F.far > 95) { F.far = 0; thump(p.x, p.y, .55); api.sfx.noise({ f: 2600, to: 1700, dur: .1, vol: .04 }); } }
    }
    function up(p) { F.on = false; touchAge = 0; if (M.held) { M.held = false; const k = Math.min(1, 900 / (Math.hypot(M.vx, M.vy) + 1)); M.vx *= k; M.vy *= k; api.sfx.tone({ f: 196, to: 131, dur: .1, delay: .05, vol: .16 }); } }

    /* お手本: 砂鉄を集めて、毛の足りないところをなでる */
    function hint() {
      if (phase !== 'play') return null;
      const path = [[M.x - M.rot * 60, M.y + 62]], to = (x, y) => path.push([clamp(x, 110, 1256), clamp(y + 160, 215, 1012)]);
      let px = (P[0].x + P[1].x) / 2, py = (P[0].y + P[1].y) / 2;
      if (clump < 95) {
        const B = new Map(); for (let i = 0; i < N; i++) if (S[i] === 0) { const k = Math.floor(X[i] / 90) * 100 + Math.floor(Y[i] / 90); let b = B.get(k); if (!b) B.set(k, b = [0, 0, 0]); b[0]++; b[1] += X[i]; b[2] += Y[i]; }
        let best = null, bs = -1e9; for (const b of B.values()) { const x = b[1] / b[0], y = b[2] / b[0], s = Math.min(b[0], 110) - Math.hypot(x - px, y - py) * .06 - Math.max(0, y - 855) * .5; if (s > bs) { bs = s; best = [x, y]; } }
        if (best) { to(best[0] - 40, best[1] + 6); to(best[0] + 40, best[1] - 6); px = best[0]; py = best[1]; }
      }
      const free = []; for (let j = 0; j < slots.length; j++) if (own[j] < 0) free.push(j);
      const used = [];
      for (let n = 0; n < 3 && free.length; n++) {
        let b = -1, bs = -1e9; for (const j of free) { if (used.some(u => Math.hypot(SX[j] - u[0], SY[j] - u[1]) < 105)) continue; let c = 0; for (const k of free) if (Math.hypot(SX[k] - SX[j], SY[k] - SY[j]) < 62) c++; const s = c - Math.hypot(SX[j] - px, SY[j] - py) * .035; if (s > bs) { bs = s; b = j; } }
        if (b < 0) break; used.push([SX[b], SY[b]]); px = SX[b]; py = SY[b]; to(px, py);
      }
      let L = 0; for (let i = 1; i < path.length; i++) L += Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      return { path, ms: clamp(L / .42, 900, 3900) };
    }
    const r1 = v => Math.round(v * 10) / 10;
    return {
      update, draw, down, move, up, hint,
      state() { let sx = 0, sa = 0, st = 0; for (let i = 0; i < N; i++) { sx += X[i] + Y[i] * 1.3; sa += A[i]; st += ST[i]; } return { animal: ANIMALS[ani].name, phase, pt: r1(pt), planted, need: slots.length, wins, clump, stuck: chain[0].length + chain[1].length, mx: r1(M.x), my: r1(M.y), held: M.held, needle: r1(COMP.a), grains: r1(sx), angles: r1(sa), standing: r1(st), t: r1(t) }; },
      dispose() { slide.stop(); hum.stop(); },
    };
  }

  /* ---------- 小窓 ---------- */
  function thumb(g, t) {
    g.fillStyle = lin(g, 0, 0, 300, 210, ['#fffcf4', '#f6e2ba']); g.fillRect(0, 0, 300, 210);
    const mx = 150 + Math.sin(t * 1.5) * 50, my = 144 + Math.cos(t * 1.1) * 6, k = .6, rot = -Math.cos(t * 1.5) * .2;
    const c = Math.cos(rot) * k, s = Math.sin(rot) * k, w = (x, y) => [mx + x * c - y * s, my + x * s + y * c], n = w(-AX, TIP + 6), p = w(AX, TIP + 6);
    const f = (x, y) => { const a = x - n[0], b = y - n[1], d = x - p[0], e = y - p[1], q = 1 / Math.pow(a * a + b * b + 40, 1.5), r = 1 / Math.pow(d * d + e * e + 40, 1.5); return Math.atan2(b * q - e * r, a * q - d * r); };
    // まわりの砂鉄は線にそって向きを変える
    g.lineCap = 'round'; g.strokeStyle = '#77737f'; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i < 22; i++) { const x = i < 9 ? 18 + i * 33 : i < 15 ? 14 + (i % 3) * 26 : 234 + (i % 3) * 26, y = i < 9 ? 16 + (i % 2) * 14 : 84 + Math.floor((i - 9) % 6 / 3) * 52 + (i % 3) * 9, a = f(x, y); g.moveTo(x - Math.cos(a) * 8, y - Math.sin(a) * 8); g.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8); } g.stroke();
    g.lineCap = 'butt';
    const U = d => { g.beginPath(); g.moveTo(d * AX, TIP); g.lineTo(d * AX, 20); g.arc(0, 20, AX, d < 0 ? PI : 0, PI / 2, d < 0); g.stroke(); };
    g.save(); g.translate(mx + 6, my + 9); g.rotate(rot); g.scale(k, k); g.strokeStyle = 'rgba(90,50,20,.2)'; g.lineWidth = UW; uPath(g, 0); g.stroke(); g.restore();
    g.save(); g.translate(mx, my); g.rotate(rot); g.scale(k, k);
    for (const d of [-1, 1]) { g.lineWidth = UW; g.strokeStyle = d < 0 ? '#de3d2e' : '#2f68d8'; U(d); g.lineWidth = 13; g.strokeStyle = d < 0 ? '#ff8c70' : '#7fb4ff'; g.save(); g.scale(d < 0 ? 1.22 : .74, d < 0 ? 1.12 : 1); U(d); g.restore(); g.fillStyle = '#f2f4f8'; g.fillRect(d * AX - UW / 2, TIP - 12, UW, 48); }
    g.restore();
    // 先っぽの ふさふさ
    [['#6a6876', 14, 36, 4.2], ['#33323d', 12, 27, 4.6]].forEach(([col, m, L0, wd], v) => { g.fillStyle = col; g.beginPath();
      for (const d of [-1, 1]) for (let i = 0; i < m; i++) { const u = (i + .5) / m * 2 - 1, q = w(d * AX + u * 34, TIP - 12 + Math.pow(Math.abs(u), 5) * 44 + v * 6), b = rot - PI / 2 + u * 1.55, a0 = f(q[0] + Math.cos(b) * 6, q[1] + Math.sin(b) * 6) + (d > 0 ? PI : 0), a = b + wrap(a0 - b) * .6 + Math.sin(t * 6 + i * 1.7 + v) * .13, L = L0 + (i * 3 % 4) * 4, nx = -Math.sin(a) * wd, ny = Math.cos(a) * wd; g.moveTo(q[0] + nx, q[1] + ny); g.lineTo(q[0] + Math.cos(a) * L, q[1] + Math.sin(a) * L); g.lineTo(q[0] - nx, q[1] - ny); }
      g.fill(); });
  }

  TOYBOX.room({ id: '02', slug: 'jishaku', accent: '#d9483b', create, thumb });
})();
