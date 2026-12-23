/* 部屋16「星のシールを夜空に貼る」
   台紙から星をぺりっとはがし、夜空へ運んで、ぺたっと貼る。貼った星は光の線でつながり、
   数とならび方で決まる動物の星座になって歩き出す。 */
(() => {
  const PI = Math.PI, TAU = PI * 2;
  const COL = ['#ffce3d', '#ff8db6', '#66c4ff', '#62dcae', '#b195ff', '#ff9d5c'];
  const NEXT = { '#ffce3d': '#ff9d5c', '#ff8db6': '#b195ff', '#66c4ff': '#b195ff', '#62dcae': '#66c4ff', '#b195ff': '#ff8db6', '#ff9d5c': '#ff8db6' };
  const SPECIAL = { moon: '#ffe08a', sat: '#ffb37a', met: '#ffd95e', kira: '#a9e4ff' };

  /* ================= シールの絵（部屋・小窓・おみやげで共用） ================= */
  const lin = (g, x0, y0, x1, y1, s) => { const c = g.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < s.length; i += 2) c.addColorStop(s[i], s[i + 1]); return c; };
  const rad = (g, x0, y0, r0, x1, y1, r1, s) => { const c = g.createRadialGradient(x0, y0, r0, x1, y1, r1); for (let i = 0; i < s.length; i += 2) c.addColorStop(s[i], s[i + 1]); return c; };
  const moonPath = (g, R) => { g.beginPath(); g.arc(0, 0, R * .74, -.36 * PI, .98 * PI, false); g.bezierCurveTo(-R * .42, R * .34, R * .32, R * .1, Math.cos(-.36 * PI) * R * .74, Math.sin(-.36 * PI) * R * .74); g.closePath(); };
  // kind ごとの「ふちまで含めた形」。fat は外側へのふくらませ量
  function shape(g, k, kind, R, fat, style) {
    g.lineJoin = 'round'; g.lineCap = 'round'; g.fillStyle = g.strokeStyle = style; g.lineWidth = fat * 2;
    if (kind === 'star') { k.starPath(g, 0, R * .03, R * .72, 0, 5, .56); g.fill(); g.stroke(); }
    else if (kind === 'moon') { moonPath(g, R); g.fill(); g.stroke(); }
    else if (kind === 'sat') { g.beginPath(); g.arc(0, 0, R * .5, 0, TAU); g.fill(); g.stroke(); g.save(); g.rotate(-.32); g.beginPath(); g.ellipse(0, 0, R * .82, R * .26, 0, 0, TAU); g.fill(); g.stroke(); g.restore(); }
    else if (kind === 'met') { g.save(); g.translate(R * .3, R * .3); k.starPath(g, 0, 0, R * .46, .2, 5, .56); g.fill(); g.stroke(); g.restore(); g.beginPath(); g.moveTo(R * .02, R * .5); g.quadraticCurveTo(-R * .4, R * .08, -R * .72, -R * .34); g.quadraticCurveTo(-R * .7, -R * .62, -R * .4, -R * .72); g.quadraticCurveTo(R * .1, -R * .38, R * .46, -R * .02); g.closePath(); g.fill(); g.stroke(); }
    else { for (const [x, y, r] of [[-.12, .1, .62], [.5, -.42, .36], [.44, .54, .28]]) { k.starPath(g, x * R, y * R, r * R, 0, 4, .42); g.fill(); g.stroke(); } }
  }
  function eyes(g, x, y, r, awake, gap = 1) {
    g.strokeStyle = g.fillStyle = '#5a3527'; g.lineWidth = r * .07; g.lineCap = 'round';
    for (const d of [-1, 1]) {
      const ex = x + d * r * .23 * gap; g.beginPath();
      if (awake) { g.ellipse(ex, y, r * .062, r * .082, 0, 0, TAU); g.fill(); g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex - r * .018, y - r * .03, r * .026, 0, TAU); g.fill(); g.restore(); }
      else { g.arc(ex, y - r * .03, r * .075, .12 * PI, .88 * PI); g.stroke(); }
    }
    g.lineWidth = r * .045; g.beginPath(); if (awake) g.arc(x, y + r * .07, r * .085, .12 * PI, .88 * PI); else g.arc(x, y + r * .12, r * .035, .1 * PI, .9 * PI); g.stroke();
    g.fillStyle = 'rgba(255,96,96,.38)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * r * .39 * gap, y + r * .12, r * .085, r * .055, 0, 0, TAU); g.fill(); }
  }
  function paintSticker(g, k, kind, c, R, awake) {
    const t = k.tone;
    shape(g, k, kind, R, R * .235, '#ffffff'); // 白いふち
    const grad = q => rad(g, -R * .3, -R * .38, R * .04, 0, 0, R * 1.0, [0, t(q, .72), .3, t(q, .22), .7, q, 1, k.mix(q, '#c8507a', .3)]);
    if (kind === 'star') { shape(g, k, kind, R, R * .115, grad(c)); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-R * .2, -R * .34, R * .17, R * .075, -.9, 0, TAU); g.fill(); eyes(g, 0, R * .08, R, awake); }
    else if (kind === 'moon') { shape(g, k, kind, R, R * .1, grad(c)); g.fillStyle = 'rgba(232,150,60,.22)'; for (const [x, y, r] of [[.44, .32, .11], [.1, .56, .08], [.56, -.1, .06]]) { g.beginPath(); g.arc(x * R, y * R, r * R, 0, TAU); g.fill(); } eyes(g, R * .28, R * .36, R * .72, awake, .82); }
    else if (kind === 'sat') {
      const ring = (a, b) => { g.save(); g.rotate(-.32); g.lineCap = 'butt'; for (const [w, col] of [[.17, '#fff1c4'], [.09, '#c79bff']]) { g.strokeStyle = col; g.lineWidth = R * w; g.beginPath(); g.ellipse(0, 0, R * .8, R * .24, 0, a, b); g.stroke(); } g.restore(); };
      ring(PI, TAU); g.save(); g.fillStyle = grad(c); g.beginPath(); g.arc(0, 0, R * .56, 0, TAU); g.fill(); g.clip(); g.fillStyle = 'rgba(255,244,214,.42)'; g.rotate(-.32); g.fillRect(-R, -R * .42, R * 2, R * .13); g.fillRect(-R, R * .3, R * 2, R * .1); g.restore(); ring(0, PI); eyes(g, 0, -R * .1, R * .8, awake);
    } else if (kind === 'met') {
      const bands = ['#ff8db6', '#ffc46b', '#fff0a0', '#8fe3c4', '#79c8ff']; g.save(); g.lineCap = 'round'; g.lineWidth = R * .16; for (let i = 0; i < 5; i++) { const o = (i - 2) * .135; g.strokeStyle = bands[i]; g.beginPath(); g.moveTo(R * (.26 - o), R * (.24 + o)); g.quadraticCurveTo(R * (-.16 - o), R * (-.12 + o), R * (-.54 - o * .82), R * (-.52 + o * .82)); g.stroke(); } g.restore();
      g.save(); g.translate(R * .3, R * .3); g.lineJoin = 'round'; g.lineWidth = R * .3; g.strokeStyle = '#fff'; k.starPath(g, 0, 0, R * .4, .2, 5, .56); g.stroke(); g.lineWidth = R * .15; g.fillStyle = g.strokeStyle = rad(g, -R * .16, -R * .2, R * .02, 0, 0, R * .56, [0, t(c, .7), .5, c, 1, t(c, -.12)]); g.fill(); g.stroke(); eyes(g, 0, R * .04, R * .66, awake); g.restore();
    } else { const cs = ['#8fdcff', '#ffd46b', '#ff9ec4']; [[-.12, .1, .62], [.5, -.42, .36], [.44, .54, .28]].forEach(([x, y, r], i) => { g.lineWidth = R * .13; g.strokeStyle = g.fillStyle = rad(g, (x - .1) * R, (y - .15) * R, 1, x * R, y * R, r * R, [0, '#ffffff', .35, t(cs[i], .4), 1, cs[i]]); k.starPath(g, x * R, y * R, r * R, 0, 4, .42); g.fill(); g.stroke(); }); eyes(g, -R * .12, R * .12, R * .6, awake); }
  }
  function paintBack(g, k, kind, R) { shape(g, k, kind, R, R * .235, lin(g, -R, -R, R, R, [0, '#ffffff', .55, '#f1f1ff', 1, '#d9dcfa'])); }

  /* ================= 星座の動物（右向き。点の列をなめらかにつなぐ） ================= */
  // p: 輪郭の点, pv: 回す中心, a: 足や尾のふり(ph=歩みの位相, m=動きの大きさ, j=よろこび), over: 体の上に重ねる部分
  const S = Math.sin, leg = (x, y, w, h, o, k = .42) => ({ p: [x - w, y, x + w, y, x + w * .8, y + h * .6, x + w * 1.15, y + h - 4, x + w * .9, y + h, x - w * .9, y + h, x - w * 1.05, y + h - 5, x - w * .8, y + h * .6], pv: [x, y + 6], a: (ph, m) => S(ph + o) * k * m });
  const SPECIES = {
    bird: { oy: 8, fly: 1, eye: [44, -24], ck: [30, -7], r: 1.15,
      parts: [{ p: [6, -50, 36, -55, 62, -38, 67, -8, 52, 24, 20, 43, -18, 41, -46, 23, -54, -4, -36, -31] }, { p: [-40, 0, -74, -14, -106, -25, -114, -14, -98, -3, -116, 5, -106, 17, -74, 22, -40, 25], pv: [-46, 12], a: (ph, m, j) => S(ph * .5) * .12 + j * .14 }, { p: [59, -30, 64, -32, 94, -16, 94, -12, 64, -1, 58, -4], tint: '#ffb23e' }, { p: [20, -49, 13, -70, -6, -80, 1, -91, 26, -87, 42, -70, 43, -49], pv: [30, -50], a: (ph, m, j) => S(ph) * .08 + j * .16 },
        { p: [36, -14, 20, -34, -14, -50, -54, -58, -70, -50, -58, -38, -66, -26, -48, -18, -30, -6, 20, 0], pv: [20, -14], flap: .82 }],
      over: [{ p: [22, -6, 4, -28, -32, -44, -78, -52, -98, -42, -84, -29, -95, -17, -74, -10, -79, 2, -54, 8, -20, 17, 10, 13], pv: [6, -2], flap: 1 }],
      an: [[90, -14, 0], [-112, -5, 4], [10, -84, 1], [6, 42, 5], [-50, -16, 2], [44, 28, 6], [-80, -30, 3], [-30, 36, 7]] },
    fish: { oy: 0, mo: [74, 9], swim: 26, eye: [54, -10], ck: [40, 8], r: 1.1,
      parts: [{ p: [86, 0, 80, -18, 52, -40, 12, -50, -30, -36, -62, -10, -62, 12, -30, 38, 12, 50, 52, 40, 80, 18] }, { p: [-52, -4, -78, -40, -126, -66, -146, -56, -130, -24, -100, 0, -130, 26, -146, 58, -126, 68, -78, 42, -52, 6], pv: [-56, 0], a: (ph) => S(ph - 1) * .16 }, { p: [36, -40, 18, -76, -30, -84, -52, -66, -36, -30, 0, -40] }, { p: [14, 42, -10, 74, -34, 70, -28, 34], pv: [0, 42], a: ph => S(ph * .7) * .12 }],
      over: [{ p: [18, 8, -4, 10, -30, 28, -26, 38, -4, 34, 14, 22], pv: [16, 14], a: ph => S(ph * 1.2) * .3 }],
      dec: (g, f) => { g.beginPath(); for (const [x, y] of [[4, -18], [-16, -6], [6, -2], [-16, 14], [-36, 2], [-14, -28]]) { const p = f(x, y), q = f(x - 9, y + 8), r = f(x, y + 16); g.moveTo(p[0], p[1]); g.quadraticCurveTo(q[0] - 3, q[1], r[0], r[1]); } g.stroke(); },
      an: [[86, 0, 0], [-138, -58, 3], [-138, 60, 4], [-18, -82, 1], [-22, 72, 6], [-60, 0, 2], [40, 46, 7], [40, -44, 0.5]] },
    turtle: { oy: 6, mo: [108, -8], eye: [94, -24], ck: [80, -6], r: 1.1,
      parts: [{ p: [-68, 12, -40, -30, 0, -40, 40, -30, 60, 12, 40, 34, -46, 34] }, { p: [44, 14, 54, -18, 70, -46, 102, -48, 121, -24, 112, 4, 84, 16, 58, 30], pv: [54, 10], a: (ph, m, j) => S(ph * .5) * .06 - j * .12 }, leg(-44, 18, 17, 40, 0, .5), leg(36, 18, 17, 40, PI, .5), leg(-24, 18, 14, 36, PI, .45), leg(54, 16, 13, 37, 0, .45), { p: [-62, 14, -88, 18, -104, 30, -92, 35, -60, 30], pv: [-62, 20], a: ph => S(ph) * .2 }],
      over: [{ p: [-78, 20, -74, -16, -44, -56, 0, -69, 44, -54, 72, -14, 74, 20, 0, 27] }],
      top: (g, f) => { const L = [[-30, 8, -20, -26], [30, 8, 20, -26], [-20, -26, 20, -26], [-20, -26, -36, -52], [20, -26, 34, -54], [-30, 8, -66, -4], [30, 8, 64, -6], [-30, 8, 30, 8], [-30, 8, -36, 22], [30, 8, 36, 22]]; g.beginPath(); for (const l of L) { const p = f(l[0], l[1]), q = f(l[2], l[3]); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.stroke(); },
      an: [[119, -20, 0], [-102, 32, 4], [0, -69, 1], [38, 56, 6], [-44, 56, 5], [-60, -38, 2], [56, -34, .5], [0, 30, 7]] },
    penguin: { oy: 0, eye: [22, -52], ck: [12, -34], r: 1.05,
      parts: [{ p: [2, -88, 34, -78, 48, -48, 48, -18, 54, 20, 44, 60, 16, 76, -18, 76, -44, 58, -52, 20, -42, -20, -40, -52, -28, -78] }, { p: [44, -56, 78, -42, 78, -38, 44, -28], tint: '#ffb23e' }, { p: [-40, -22, -64, 6, -84, 36, -78, 46, -58, 38, -40, 22], pv: [-44, -14], a: (ph, m, j) => S(ph) * .16 * m + .1 + j * .9 }, { p: [46, -20, 66, 6, 80, 34, 72, 44, 54, 34, 44, 16], pv: [46, -14], a: (ph, m, j) => S(ph) * .16 * m - .1 - j * .9 }, { ...leg(-20, 60, 16, 28, 0, .4), tint: '#ffb23e' }, { ...leg(20, 60, 16, 28, PI, .4), tint: '#ffb23e' }],
      belly: [16, -22, 38, -6, 42, 26, 32, 54, 8, 66, -18, 56, -28, 26, -20, -6],
      an: [[2, -88, 0], [-20, 86, 3], [20, 86, 4], [76, -40, 5], [-82, 42, 2], [78, 40, 4.5], [-42, -20, 1], [48, -50, 5.5]] },
    whale: { oy: 6, mo: [97, 12], swim: 20, eye: [74, -4], ck: [58, 12], r: 1.25,
      parts: [{ p: [118, 4, 108, -34, 72, -62, 18, -70, -36, -56, -84, -34, -120, -34, -124, -20, -92, 8, -54, 38, 0, 58, 58, 54, 100, 36] }, { p: [-108, -22, -130, -48, -164, -70, -176, -62, -164, -40, -146, -28, -172, -16, -176, -2, -160, 2, -128, -8, -106, -18], pv: [-112, -26], a: ph => S(ph - 1.4) * .26 }],
      over: [{ p: [18, 34, 4, 60, -24, 80, -36, 74, -30, 50, -14, 30], pv: [4, 34], a: ph => S(ph * .8) * .26 }],
      dec: (g, f) => { g.beginPath(); for (const l of [[116, 10, 80, 26, 40, 22], [104, 32, 66, 42, 30, 36], [84, 45, 56, 53, 24, 48]]) { const p = f(l[0], l[1]), q = f(l[2], l[3]), r = f(l[4], l[5]); g.moveTo(p[0], p[1]); g.quadraticCurveTo(q[0], q[1], r[0], r[1]); } g.stroke(); }, spout: [30, -70],
      an: [[116, 4, 0], [-168, -66, 4], [18, -70, 1], [0, 58, 7], [-170, 0, 5], [-70, -38, 2], [70, 52, 8], [-60, 34, 6]] },
    giraffe: { oy: 38, mo: [98, -122], eye: [74, -138], ck: [62, -122], r: 1.3,
      parts: [{ p: [-48, 4, -40, -20, -4, -26, 34, -24, 48, 2, 40, 30, 0, 38, -40, 32] }, { p: [6, -12, 20, -60, 34, -116, 48, -138, 70, -132, 68, -96, 58, -40, 48, 12, 20, 14], pv: [28, 0], a: (ph, m, j) => S(ph * .5) * .05 - j * .07, id: 1 }, { p: [40, -146, 58, -164, 84, -158, 114, -136, 116, -120, 98, -112, 66, -114, 44, -124], pv: [28, 0], a: (ph, m, j) => S(ph * .5) * .05 - j * .07 }, { p: [52, -156, 48, -178, 42, -186, 50, -194, 58, -186, 56, -176, 62, -158], pv: [28, 0], a: (ph, m, j) => S(ph * .5) * .05 - j * .07 }, { p: [66, -158, 68, -178, 64, -188, 72, -194, 80, -186, 76, -176, 76, -158], pv: [28, 0], a: (ph, m, j) => S(ph * .5) * .05 - j * .07 }, { p: [48, -146, 26, -158, 18, -150, 30, -138, 48, -136], pv: [28, 0], a: (ph, m, j) => S(ph * .5) * .05 - j * .07 }, leg(-34, 18, 10, 80, 0, .3), leg(34, 18, 10, 80, PI, .3), leg(-18, 18, 9, 76, PI, .3), leg(20, 18, 9, 76, 0, .3), { p: [-44, -6, -64, 14, -70, 34, -62, 46, -54, 36, -56, 18, -38, 6], pv: [-44, 0], a: ph => S(ph * .9) * .24 }],
      dec: (g, f) => { g.beginPath(); for (const [x, y, r] of [[-22, -4, 10], [4, 12, 11], [28, -4, 10], [-28, 20, 7], [34, 18, 7], [36, -36, 8], [40, -64, 7], [46, -90, 6.5], [48, -112, 5]]) { const p = f(x, y); g.moveTo(p[0] + r, p[1]); g.ellipse(p[0], p[1], r, r * .82, x * .3, 0, TAU); } g.globalAlpha *= .75; g.fill(); g.globalAlpha /= .75; },
      an: [[72, -190, 0], [-34, 96, 4], [34, 96, 5], [114, -128, 1], [-44, 0, 3], [40, -40, 2], [48, 10, 6], [-64, 44, 3.5]] },
    bunny: { oy: 26, mo: [79, -20], hop: 1, eye: [60, -40], ck: [48, -22], r: 1.2,
      parts: [{ p: [36, 6, 28, 38, -14, 56, -54, 50, -78, 18, -68, -16, -34, -34, 6, -24] }, { p: [44, -80, 76, -70, 92, -42, 84, -14, 54, 2, 22, -6, 6, -34, 16, -66] }, { p: [22, -64, 2, -98, -8, -138, 4, -150, 22, -136, 38, -104, 42, -72], pv: [32, -66], a: (ph, m, j) => S(ph - .8) * .14 * m - .04 - j * .1 }, { p: [44, -68, 40, -106, 48, -146, 62, -152, 72, -134, 70, -100, 62, -68], pv: [52, -68], a: (ph, m, j) => S(ph - .5) * .12 * m + j * .12 }, { p: [-82, -10, -64, 0, -62, 20, -76, 32, -94, 26, -102, 8, -96, -6], tint: '#fffdf4' }, { p: [10, 22, 14, 48, 28, 64, 46, 64, 46, 54, 36, 44, 36, 20], pv: [22, 24], a: (ph, m) => S(ph) * .4 * m }, { p: [-56, 4, -26, 8, -10, 30, -4, 52, 16, 58, 14, 68, -44, 68, -66, 50, -72, 24], pv: [-40, 30], a: (ph, m) => S(ph + 2.4) * .34 * m }],
      dec: (g, f) => { g.beginPath(); for (const l of [[8, -80, 2, -110, 6, -134], [54, -82, 52, -110, 58, -134]]) { const p = f(l[0] + 14, l[1]), q = f(l[2] + 12, l[3]), r = f(l[4], l[5]); g.moveTo(p[0], p[1]); g.quadraticCurveTo(q[0], q[1], r[0], r[1]); } g.lineWidth *= 2.6; g.stroke(); }, nose: [90, -36],
      an: [[60, -150, 0], [90, -40, 1], [34, 62, 2], [-92, 14, 4], [-32, 66, 3], [0, -146, 6], [-40, -34, 5], [40, 4, 1.5]] },
    cat: { oy: 12, mo: [88, -29], eye: [72, -46], ck: [57, -29], r: 1.2, nose: [97, -39],
      parts: [{ p: [-58, -2, -42, -30, 0, -33, 38, -28, 52, 0, 42, 30, -20, 34, -54, 24] }, { p: [24, -40, 30, -68, 54, -82, 84, -74, 101, -48, 92, -18, 62, -6, 34, -14] }, { p: [30, -58, 31, -96, 38, -104, 48, -98, 66, -76] }, { p: [70, -76, 88, -103, 97, -104, 101, -92, 99, -50] }, { p: [-46, -4, -72, -18, -90, -48, -92, -84, -76, -104, -58, -100, -56, -86, -70, -78, -68, -54, -54, -32, -34, -20], pv: [-48, -8], a: (ph, m, j) => S(ph * .7) * .13 + j * .1 }, leg(-40, 20, 13, 54, 0, .4), leg(36, 20, 13, 54, PI, .4), leg(-24, 22, 11, 50, PI, .38), leg(20, 22, 11, 50, 0, .38)],
      dec: (g, f) => { g.beginPath(); for (const l of [[-34, -28, -30, -6], [-14, -31, -11, -8], [6, -31, 8, -8]]) { const p = f(l[0], l[1]), q = f(l[2], l[3]); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.lineWidth *= 2.4; g.stroke(); }, top: (g, f) => { g.beginPath(); for (const l of [[60, -26, 34, -30], [60, -20, 36, -16]]) { const p = f(l[0], l[1]), q = f(l[2], l[3]); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); } g.lineWidth = 3; g.stroke(); },
      an: [[97, -36, 0], [-66, -102, 4], [40, 74, 7], [-44, 74, 6], [38, -104, 2], [-2, -33, 3], [98, -104, 1], [-60, 0, 5]] },
    elephant: { oy: 4, mo: [80, -14], eye: [72, -36], ck: [60, -16], r: 1.25,
      parts: [{ p: [-78, 0, -66, -42, -28, -62, 20, -58, 50, -40, 56, 4, 44, 36, -10, 44, -62, 38] }, { p: [58, -80, 88, -68, 102, -40, 96, -12, 72, 4, 40, 0, 22, -24, 26, -60] }, { p: [90, -48, 108, -32, 116, 0, 114, 26, 126, 36, 144, 30, 150, 38, 136, 54, 112, 54, 98, 36, 92, 6, 76, -8], pv: [92, -26], a: (ph, m, j) => S(ph * .6) * .1 - j * .9 }, leg(-50, 24, 18, 47, 0, .32), leg(34, 24, 18, 47, PI, .32), leg(-36, 26, 16, 43, PI, .3), leg(18, 26, 16, 43, 0, .3), { p: [-74, -14, -92, 0, -100, 20, -94, 28, -86, 14, -68, 2], pv: [-74, -8], a: ph => S(ph) * .3 }],
      over: [{ p: [44, -62, 18, -78, -14, -66, -26, -32, -12, 0, 14, 10, 36, -6, 46, -34], pv: [44, -34], a: (ph, m, j) => S(ph * .6 + 1) * .1 + j * .16 }],
      an: [[146, 40, 0], [-96, 24, 4.5], [58, -80, 1], [-50, 70, 5], [34, 70, 7], [-28, -62, 4], [-20, -40, 3], [104, -36, .5]] },
    unicorn: { oy: 28, mo: [100, -57], eye: [78, -78], ck: [68, -60], r: 1.3,
      parts: [{ p: [-68, 0, -56, -30, -14, -36, 32, -38, 54, -10, 48, 22, 14, 38, -34, 38, -62, 26] }, { p: [4, -22, 18, -66, 40, -98, 74, -96, 74, -54, 58, 6, 24, 18] }, { p: [40, -112, 66, -118, 88, -100, 116, -74, 116, -54, 96, -44, 66, -50, 42, -72] }, { p: [44, -108, 38, -136, 46, -140, 64, -114] }, leg(-46, 20, 12, 66, 0, .42), leg(40, 20, 12, 66, PI, .42), leg(-26, 22, 11, 62, PI, .4), leg(20, 22, 11, 62, 0, .4)],
      mane: 1, horn: [72, -112, 104, -168, 88, -106],
      an: [[104, -168, 0], [-106, 40, 5], [116, -62, 1], [40, 86, 8], [-46, 86, 6], [4, -44, 3], [36, -124, 2], [-60, -28, 4]] },
  };
  for (const n in SPECIES) { // 輪郭の向きをそろえる（重ね塗りで穴があかないように）
    const s = SPECIES[n]; s.name = n;
    for (const q of [...s.parts, ...(s.over || [])]) { let a = 0; const p = q.p, m = p.length; for (let i = 0; i < m; i += 2) a += p[i] * p[(i + 3) % m] - p[(i + 2) % m] * p[i + 1]; if (a < 0) { const r = []; for (let i = m - 2; i >= 0; i -= 2) r.push(p[i], p[i + 1]); q.p = r; } }
  }
  const BUF = new Float64Array(80), O = [0, 0];
  // なめらかな閉じた線を道に足す（beginPath はしない）
  function loop(g, p, f) {
    const n = p.length; for (let i = 0; i < n; i += 2) { const q = f(p[i], p[i + 1]); BUF[i] = q[0]; BUF[i + 1] = q[1]; }
    g.moveTo(BUF[0], BUF[1]); const k = 1 / 6;
    for (let i = 0; i < n; i += 2) { const a = (i - 2 + n) % n, b = (i + 2) % n, c = (i + 4) % n; g.bezierCurveTo(BUF[i] + (BUF[b] - BUF[a]) * k, BUF[i + 1] + (BUF[b + 1] - BUF[a + 1]) * k, BUF[b] - (BUF[c] - BUF[i]) * k, BUF[b + 1] - (BUF[c + 1] - BUF[i + 1]) * k, BUF[b], BUF[b + 1]); }
    g.closePath();
  }
  let THB = null, THS = null; // 小窓用の型（はじめの1回だけ作る）
  const ident = (x, y) => { O[0] = x; O[1] = y; return O; };
  function turn(q, ph, m, j, f) {
    if (q.flap) { const s = .3 + .85 * S(ph * 1.6) * Math.max(.7, m), px = q.pv[0], py = q.pv[1]; return (x, y) => f(px + (x - px) * (1 - Math.abs(s) * .1), py + ((y - py) * s + (x - px) * .22 * s) * q.flap); }
    if (!q.a) return f; const a = q.a(ph, m, j), c = Math.cos(a), s = Math.sin(a), px = q.pv[0], py = q.pv[1]; return (x, y) => f(px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c);
  }

  TOYBOX.room({
    id: '16', slug: 'hoshi', accent: '#f7d358',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, easeOut, easeBack, mix, alpha, tone, sfx, rand, range, pick, glow, shadow } = api;
      const probe = api.layer(20, 20, null), RES = probe.width / 20, KIT = api;
      const R = 60, LIFT = 56, SKYB = 600, SH = { x: 622, y: 920, w: 926, h: 178 };
      const peak = (x, c, w, h) => Math.max(0, 1 - Math.abs(x - c) / w) * h;
      const m1 = x => 672 - Math.max(peak(x, 80, 260, 120), peak(x, 330, 230, 92), peak(x, 1010, 280, 138), peak(x, 1260, 240, 104), peak(x, 640, 260, 58), peak(x, -160, 200, 90), peak(x, 1500, 220, 120)) + S(x * .05) * 3 + S(x * .017) * 6;
      const LOW = Array.from({ length: 70 }, (_, i) => { let y = 640; for (let d = -48; d <= 48; d += 8) y = Math.min(y, m1(i * 20 + d), Math.abs(i * 20 + d - 196) < 44 ? 586 : 999); return y; }), ridge = x => LOW[clamp(Math.round(x / 20), 0, 69)]; // 山と天文台のてっぺん
      const skyLow = x => Math.min(SKYB - 10, ridge(x) - 66); // シールがまるごと見える、いちばん低い所
      const arch = x => 236 + Math.pow((x - 683) / 683, 2) * 215; // 天の川のアーチ

      /* ================= 焼き込み ================= */
      const seedRnd = s => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
      const sky = api.layer(BLEED.w, BLEED.h, g => {
        const r = seedRnd(1601), gs = () => (r() + r() + r() - 1.5) / 1.5; g.translate(-BLEED.x, -BLEED.y);
        g.fillStyle = lin(g, 0, -60, 0, 800, [0, '#080c33', .3, '#121a5c', .58, '#25318a', .78, '#4a50ab', .9, '#8a74bf', 1, '#c493b8']); g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        for (const [x, y, q, c, a] of [[260, 120, 420, '#3a4bd0', .22], [1120, 90, 460, '#6a3fc0', .2], [700, 520, 620, '#4a6be0', .16], [1180, 520, 380, '#b06ad0', .14], [150, 560, 380, '#3f9bd0', .14]]) glow(g, x, y, q, c, a);
        // 天の川: にじみ → 暗いすじ → 細かい星
        for (let i = 0; i < 620; i++) { const x = -260 + (i + r()) / 620 * 1890, d = gs(), y = arch(x) + d * 126, c = ['#7f9bff', '#c3a0ff', '#ffc4e4', '#8fc4ff', '#fff0d0', '#b48cff'][Math.floor(r() * 6)]; glow(g, x, y, 34 + r() * 96, c, (.024 + r() * .042) * (1 - Math.abs(d) * .6)); }
        for (let i = 0; i < 46; i++) { const x = -200 + r() * 1780, y = arch(x) + gs() * 40 + 8; shadow(g, x, y, 40 + r() * 70, 10 + r() * 20, .1 + r() * .16, '#141a58'); }
        for (let i = 0; i < 1900; i++) { const x = -250 + r() * 1870, d = gs(), y = arch(x) + d * 130, s = .5 + r() * r() * 1.7; g.fillStyle = `rgba(${215 + r() * 40},${220 + r() * 35},255,${.25 + r() * .7})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
        for (let i = 0; i < 760; i++) { const x = -240 + r() * 1846, y = -60 + Math.pow(r(), 1.25) * 760, s = .5 + r() * r() * 1.8, w = r(); g.fillStyle = w < .2 ? `rgba(255,226,170,${.3 + r() * .6})` : w < .35 ? `rgba(255,190,220,${.3 + r() * .5})` : `rgba(220,232,255,${.25 + r() * .65})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
        for (let i = 0; i < 40; i++) { const x = -200 + r() * 1760, y = r() * 520, s = 1.6 + r() * 1.6; glow(g, x, y, s * 5, '#cfe0ff', .5); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, s * .7, 0, TAU); g.fill(); }
        api.texture(g, 'paper', BLEED.x, BLEED.y, BLEED.w, 800, .55);
      });
      const river = api.layer(BLEED.w, 620, g => { // 天の川が目をさましたときの光
        const r = seedRnd(77), gs = () => (r() + r() + r() - 1.5) / 1.5; g.translate(-BLEED.x, 0);
        for (let i = 0; i < 420; i++) { const x = -260 + (i + r()) / 420 * 1890, d = gs(); glow(g, x, arch(x) + d * 74, 30 + r() * 70, ['#5f8cff', '#b06cff', '#ff7fc4', '#54c8ff', '#ffc65a'][i % 5], .08 + r() * .1); }
        for (let i = 0; i < 420; i++) { const x = -250 + r() * 1870, y = arch(x) + gs() * 84, s = .8 + r() * 2; g.fillStyle = `rgba(255,250,${215 + r() * 40},${.5 + r() * .5})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
      }, .75);
      const windows = [], perches = [];
      const ground = api.layer(BLEED.w, 660, g => {
        const r = seedRnd(902); g.translate(-BLEED.x, -424);
        const range_ = (f, top, bot, cap) => { g.beginPath(); g.moveTo(-240, 1084); for (let x = -240; x <= 1610; x += 6) g.lineTo(x, f(x)); g.lineTo(1610, 1084); g.closePath(); g.fillStyle = lin(g, 0, 520, 0, 760, [0, top, 1, bot]); g.fill(); if (cap) { g.save(); g.clip(); for (const [px, w] of cap) { const y = f(px); g.fillStyle = 'rgba(222,226,255,.5)'; g.beginPath(); g.moveTo(px - w, y + w * .62); for (let i = 0; i <= 8; i++) g.lineTo(px - w + i * w / 4, y + w * (i % 2 ? .3 : .58)); g.lineTo(px + 20, y - 30); g.lineTo(px - 20, y - 30); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(px, y - 4); g.lineTo(px - w, y + w * .6); g.lineTo(px - w * .3, y + w * .42); g.closePath(); g.fill(); } g.restore(); } };
        range_(m1, '#5560b8', '#6f74c6', [[1010, 62], [80, 54], [1260, 44], [330, 38], [1500, 50]]);
        g.fillStyle = lin(g, 0, 600, 0, 720, [0, 'rgba(200,170,220,0)', 1, 'rgba(214,170,214,.45)']); g.fillRect(-240, 600, 1846, 130);
        const m2 = x => 676 + S(x * .0062 + 1) * 24 + S(x * .015) * 9; range_(m2, '#3a4596', '#333c8a');
        for (let i = 0; i < 150; i++) { const x = -240 + r() * 1846, y = m2(x) + 4 + r() * 12, h = 13 + r() * 17; g.fillStyle = mix('#2c367f', '#4a57ab', r()); g.beginPath(); g.moveTo(x - h * .34, y); g.lineTo(x, y - h); g.lineTo(x + h * .34, y); g.fill(); }
        // 丘の上の天文台
        g.save(); g.translate(196, 664); shadow(g, 0, 10, 80, 14, .4, '#141a50'); g.fillStyle = lin(g, -40, 0, 44, 0, [0, '#e9ecff', .5, '#b9c0ee', 1, '#7f88cc']); g.fillRect(-36, -34, 72, 44); g.beginPath(); g.arc(0, -34, 42, PI, TAU); g.fillStyle = rad(g, -16, -58, 4, 0, -34, 46, [0, '#ffffff', .5, '#cdd4fa', 1, '#8790d4']); g.fill(); g.save(); g.beginPath(); g.arc(0, -34, 41, PI, TAU); g.clip(); g.fillStyle = '#2a2f78'; g.beginPath(); g.moveTo(4, -34); g.lineTo(20, -80); g.lineTo(38, -70); g.lineTo(20, -34); g.fill(); g.fillStyle = 'rgba(255,214,120,.9)'; g.beginPath(); g.moveTo(8, -34); g.lineTo(18, -58); g.lineTo(28, -52); g.lineTo(18, -34); g.fill(); g.restore(); g.fillStyle = '#8f98da'; g.fillRect(-42, -36, 84, 5); g.restore(); windows.push({ x: 178, y: 646, w: 11, h: 15 }, { x: 203, y: 646, w: 11, h: 15 });
        const m3 = x => 726 + S(x * .008 + 2.6) * 16 + S(x * .021) * 5; range_(m3, '#2b357f', '#262d72');
        // 小さな家なみ
        const house = (x, y, w, h, wall, roof, n) => { g.fillStyle = lin(g, x, y - h, x + w, y, [0, tone(wall, .16), 1, wall]); g.fillRect(x, y - h, w, h + 30); g.fillStyle = 'rgba(10,12,60,.25)'; g.fillRect(x, y - h, w, 4); g.beginPath(); g.moveTo(x - 6, y - h + 2); g.lineTo(x + w * .5, y - h - w * .46); g.lineTo(x + w + 6, y - h + 2); g.closePath(); g.fillStyle = lin(g, x, y - h - w * .4, x + w, y - h, [0, tone(roof, .3), .5, roof, 1, tone(roof, -.3)]); g.fill(); for (let i = 0; i < n; i++) windows.push({ x: x + w * (i + .5) / n - 5.5, y: y - h + 13, w: 11, h: 14 }); };
        const walls = ['#4e58ae', '#5b57ab', '#4668b4', '#6a5cae'], roofs = ['#a7669b', '#4a83bb', '#c07c8d', '#7564c0', '#4f9aa8'];
        for (let i = 0; i < 25; i++) { const x = -232 + i * 74 + r() * 18, w = 42 + r() * 20, h = 26 + r() * 16, y = m3(x + w / 2) + 14 + r() * 10; if (r() < .28) { const tx = x + 14, ty = y + 6; g.fillStyle = '#2f6a7c'; for (let q = 0; q < 3; q++) { g.fillStyle = mix('#24506e', '#4d95a0', q / 3); g.beginPath(); g.arc(tx + q * 9 - 6, ty - 22 - (q % 2) * 9, 17 - q * 2, 0, TAU); g.fill(); } } else house(x, y, w, h, walls[Math.floor(r() * 4)], roofs[Math.floor(r() * 5)], w > 52 ? 2 : 1); }
        // 手前の屋根（町の子たちがすわる）
        const big = (cx, top, half, roof) => {
          const eave = 806, bot = half + 62; g.fillStyle = 'rgba(12,14,60,.35)'; g.beginPath(); g.moveTo(cx - half - 4, top - 5); g.lineTo(cx + half + 4, top - 5); g.lineTo(cx + bot + 12, eave + 14); g.lineTo(cx - bot - 12, eave + 14); g.fill();
          g.fillStyle = lin(g, cx - bot, top, cx + bot * .6, eave, [0, tone(roof, .34), .45, roof, 1, tone(roof, -.34)]); g.beginPath(); g.moveTo(cx - half, top); g.lineTo(cx + half, top); g.lineTo(cx + bot, eave + 10); g.lineTo(cx - bot, eave + 10); g.fill();
          g.save(); g.clip(); for (let y = top + 6, row = 0; y < eave + 12; y += 17, row++) { const u = (y - top) / (eave - top), hw = lerp(half, bot, u); g.strokeStyle = 'rgba(20,16,70,.22)'; g.lineWidth = 2; g.beginPath(); const n = Math.round(hw * 2 / 21); for (let i = 0; i <= n; i++) { const x = cx - hw + (i + (row % 2) * .5) * 21; g.moveTo(x, y); g.arc(x - 10.5, y, 10.5, 0, PI); } g.stroke(); } g.restore();
          g.strokeStyle = tone(roof, .5); g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - half + 2, top); g.lineTo(cx + half - 2, top); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx - half + 4, top - 3); g.lineTo(cx + half - 4, top - 3); g.stroke();
          const dx = cx + half * .1, dy = top + 14; g.fillStyle = tone(roof, -.3); g.beginPath(); g.moveTo(dx - 34, dy + 4); g.lineTo(dx, dy - 20); g.lineTo(dx + 34, dy + 4); g.fill(); g.fillStyle = '#e9d9ee'; g.fillRect(dx - 23, dy, 46, 42); g.fillStyle = '#7d5b8e'; g.fillRect(dx - 17, dy + 5, 34, 32); windows.push({ x: dx - 15, y: dy + 7, w: 30, h: 28, big: 1 });
          if (cx !== 340 && cx !== 640) { const hx = cx + (cx === 930 ? 44 : -36); g.fillStyle = lin(g, hx - 12, 0, hx + 14, 0, [0, '#d9a3a8', .5, '#b5748c', 1, '#7a4a7c']); g.fillRect(hx - 12, top - 28, 26, 32); g.fillStyle = '#ecc7cc'; api.rr(g, hx - 16, top - 34, 34, 9, 3); g.fill(); }
          perches.push([cx - half * .62, top + 3], [cx + half * .72, top + 3]);
        };
        big(1236, 742, 92, '#b0628f'); big(60, 742, 84, '#4b7fbe'); big(930, 750, 86, '#5f66c4'); big(340, 752, 92, '#c07a84'); big(640, 758, 78, '#4b8fa6');
        // 木の机
        g.fillStyle = 'rgba(8,8,46,.5)'; g.fillRect(-240, 806, 1846, 14);
        const dk = lin(g, 0, 812, 0, 1084, [0, '#b77b4d', .06, '#a56c43', .5, '#8d5839', 1, '#6d4131']); g.fillStyle = dk; g.fillRect(-240, 812, 1846, 280); api.texture(g, 'wood', -240, 812, 1846, 280, 1); api.texture(g, 'wood', -240, 812, 1846, 280, .7);
        for (const y of [886, 968]) { g.fillStyle = 'rgba(60,26,30,.4)'; g.fillRect(-240, y, 1846, 3); g.fillStyle = 'rgba(255,214,160,.22)'; g.fillRect(-240, y + 3, 1846, 2); }
        for (let i = 0; i < 12; i++) { const y = [812, 889, 971][i % 3], x = -240 + r() * 1846; g.fillStyle = 'rgba(60,26,30,.32)'; g.fillRect(x, y, 3, 78); }
        g.fillStyle = 'rgba(255,226,180,.55)'; g.fillRect(-240, 812, 1846, 4); g.fillStyle = lin(g, 0, 812, 0, 846, [0, 'rgba(120,130,240,.34)', 1, 'rgba(120,130,240,0)']); g.fillRect(-240, 816, 1846, 30);
        g.fillStyle = rad(g, 80, 960, 20, 80, 960, 620, [0, 'rgba(255,196,96,.42)', .4, 'rgba(255,170,80,.16)', 1, 'rgba(255,160,80,0)']); g.fillRect(-240, 814, 1846, 280);
        g.fillStyle = lin(g, 700, 0, 1606, 0, [0, 'rgba(30,20,90,0)', 1, 'rgba(30,20,90,.34)']); g.fillRect(700, 814, 906, 280);
        // 本の山（ぽろの台）と小物
        const book = (x, y, w, h, c, a) => { g.save(); g.translate(x, y); g.rotate(a); api.block(g, -w / 2, -h, w, h, 6, c, { lip: 3 }); g.fillStyle = '#fff6e2'; g.fillRect(w / 2 - 9, -h + 5, 6, h - 9); g.fillStyle = 'rgba(255,224,140,.75)'; g.fillRect(-w / 2 + 14, -h + 2, 5, h - 4); g.fillRect(-w / 2 + 24, -h + 2, 3, h - 4); g.restore(); };
        shadow(g, 1292, 1012, 112, 20, .5, '#2a1230'); book(1290, 1010, 158, 26, '#4a74c0', 0); book(1284, 984, 140, 24, '#c9566a', -.015); book(1294, 960, 126, 21, '#58a487', .02);
        // カンテラ
        shadow(g, 70, 992, 74, 18, .5, '#2a1230'); g.fillStyle = lin(g, 26, 0, 116, 0, [0, '#ffd98a', .3, '#d29a48', 1, '#7d4f2c']); api.rr(g, 24, 968, 92, 22, 8); g.fill(); api.rr(g, 32, 850, 76, 18, 8); g.fill(); g.beginPath(); g.moveTo(40, 852); g.quadraticCurveTo(70, 812, 100, 852); g.fill(); g.strokeStyle = '#d9a452'; g.lineWidth = 5; g.beginPath(); g.arc(70, 822, 17, PI * .95, PI * 2.05); g.stroke(); g.fillStyle = 'rgba(255,232,170,.5)'; g.fillRect(38, 868, 64, 100); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(44, 872, 8, 92); g.fillStyle = '#b57d3c'; for (const x of [35, 68, 99]) g.fillRect(x, 866, 5, 104);
      });
      // 台紙
      const sheetArt = ['#c3d0ff', '#ffc9dd', '#bfeedb', '#ffe2ae'].map(c => api.layer(SH.w + 30, SH.h + 30, g => {
        g.translate(15, 15); g.fillStyle = lin(g, 0, 0, SH.w, SH.h, [0, tone(c, .7), .5, c, 1, mix(c, '#8f8fd8', .24)]); api.rr(g, 0, 0, SH.w, SH.h, 20); g.fill(); g.save(); g.clip();
        g.fillStyle = 'rgba(255,255,255,.3)'; for (let x = -200; x < SH.w; x += 150) { g.beginPath(); g.moveTo(x, SH.h); g.lineTo(x + 180, 0); g.lineTo(x + 226, 0); g.lineTo(x + 46, SH.h); g.fill(); }
        g.fillStyle = alpha(mix(c, '#5560c0', .5), .16); for (let y = 0; y < 9; y++) for (let x = 0; x < 40; x++) { g.beginPath(); g.arc(x * 25 + (y % 2) * 12, y * 23 + 6, 2, 0, TAU); g.fill(); }
        api.texture(g, 'paper', 0, 0, SH.w, SH.h, .5); g.restore(); g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; api.rr(g, 2, 2, SH.w - 4, SH.h - 4, 18); g.stroke();
      }, Math.min(1.25, RES)));
      // シール。寝ている顔と、起きた顔
      const SZ = R * 2.5, spr = {}, backs = {}, sil = {};
      const bake = f => api.layer(SZ, SZ, g => { g.translate(SZ / 2, SZ / 2); f(g); }, Math.max(1.25, RES));
      COL.forEach((c, i) => { spr['star' + i] = [0, 1].map(a => bake(g => paintSticker(g, KIT, 'star', c, R, a))); });
      for (const k in SPECIAL) spr[k] = [0, 1].map(a => bake(g => paintSticker(g, KIT, k, SPECIAL[k], k === 'kira' ? R : R * 1.06, a)));
      for (const k of ['star', 'moon', 'sat', 'met', 'kira']) { const q = k === 'star' || k === 'kira' ? R : R * 1.06; backs[k] = bake(g => paintBack(g, KIT, k, q)); sil[k] = bake(g => shape(g, KIT, k, q, q * .235, '#2a2360')); }
      const holes = {}; for (const k in sil) holes[k] = bake(g => { const q = k === 'star' || k === 'kira' ? R : R * 1.06; g.save(); g.translate(1.5, 2.5); shape(g, KIT, k, q, q * .235, 'rgba(255,255,255,.95)'); g.restore(); shape(g, KIT, k, q, q * .235, 'rgba(70,74,170,.34)'); g.save(); g.scale(.975, .975); g.translate(1.5, 2.5); shape(g, KIT, k, q, q * .22, lin(g, -R, -R, R, R, [0, '#dfe5ff', 1, '#f7f8ff'])); g.restore(); });
      const face = (st, awake) => (st.k === 'star' ? spr['star' + st.c] : spr[st.k])[awake ? 1 : 0];
      const colOf = st => st.k === 'star' ? COL[st.c] : SPECIAL[st.k];
      const dots = ['#ffffff', '#cfe2ff', '#ffe6ad', '#ffd0e6'].map(c => api.layer(32, 32, g => { glow(g, 16, 16, 15, c, 1, false); g.fillStyle = '#fff'; g.beginPath(); g.arc(16, 16, 3.4, 0, TAU); g.fill(); }, 1.5));
      const cross = api.layer(64, 64, g => { glow(g, 32, 32, 30, '#ffe9b0', .7, false); g.fillStyle = '#fffdf0'; api.starPath(g, 32, 32, 30, 0, 4, .13); g.fill(); }, 1.5);
      const PK = 7.2 * R, peelC = api.canvas(PK * RES, PK * RES), pg = peelC.getContext('2d');
      const AU = 420, AS = Math.min(1.6, 1.25 * RES), anC = api.canvas(AU * AS, AU * AS), ag = anC.getContext('2d');

      /* ================= 状態 ================= */
      sfx.ambience('night', .7); sfx.ambience('wind', .12);
      let t = 0, held = null, fx = 0, fy = 0, p0x = 0, p0y = 0, moved = 0, spd = 0, touching = false, births = 0, stuckN = 0, moonL = 0, look = { x: 683, y: 300, w: 0 }, joy = 0, flash = 0, nextMini = 4, nextWin = 1, nextPeek = 3, lastNote = 0, combo = 0, dirty = false, calm = 0;
      let calling = null, stroke = 0, topX = 0, topY = 0, pet = null, plucks = 0, skyTap = 0, skyTaps = 0, keep = false;
      const micro = [], items = [], animals = [], far = [], links = [], clusters = [], meteors = [], ghosts = [], hops = [], rings = [];
      const smoke = api.motes(24), motes = api.motes(170), dust = api.motes(110);
      const FAR_N = [0, 1, 2, 3, 4, 5]; let farN = 0; const parade = { on: 0, t: 0, amt: 0, n: 0 };
      const lamp = api.spring(0, 90, 5), poro = api.spring(0, 220, 12), scope = api.spring(-2.25, 40, 9), sheetY = api.spring(0, 200, 12);
      const recent = [];
      const r0 = seedRnd(4177);
      for (let i = 0; i < 84; i++) { const a = r0(); const m = { hx: r0() * 1500 - 67, hy: 14 + Math.pow(r0(), 1.2) * 600, s: 8 + r0() * r0() * 22, c: Math.floor(r0() * 4), ph: r0() * TAU, sp: .7 + r0() * 2.1, x: 0, y: 0, vx: 0, vy: 0, b: 0, big: a < .13 }; m.x = m.hx; m.y = m.hy; micro.push(m); }
      windows.forEach((w, i) => { w.on = r0() < .56 ? 1 : 0; w.v = w.on; w.c = ['#ffd674', '#ffc25e', '#ffe6a0'][i % 3]; });
      const town = ['cat', 'bear', 'bunny', 'fox', 'panda', 'pig'].map((k, i) => ({ k, x: [perches[1], perches[6], perches[8], perches[4], perches[3], perches[7]][i][0], y: [perches[1], perches[6], perches[8], perches[4], perches[3], perches[7]][i][1], here: i < 2 ? 1 : 0, joy: 0, hop: api.spring(0, 240, 11), arm: 0, ph: i * 1.7 }));

      /* ---- 台紙 ---- */
      const SETS = [
        [['star', 0], ['star', 1], ['moon'], ['star', 2], ['star', 3], ['met'], ['star', 0]],
        [['star', 4], ['star', 0], ['star', 2], ['kira'], ['star', 1], ['sat'], ['star', 5]],
        [['star', 3], ['star', 0], ['met'], ['star', 3], ['star', 2], ['star', 0], ['star', 2]],
        [['star', 1], ['star', 5], ['star', 1], ['moon'], ['star', 0], ['star', 4], ['kira']],
        [['star', 2], ['met'], ['star', 4], ['star', 0], ['star', 1], ['sat'], ['star', 3]],
      ];
      const sheet = { n: 0, x: 0, mode: 'in', t: 0, art: 0, rot: 0, slots: [], flap: 3 };
      function newSheet() { const set = SETS[sheet.n % SETS.length]; sheet.art = sheet.n % sheetArt.length; sheet.slots = set.map(([k, c], i) => ({ k, c: c || 0, dx: (i - 3) * 128, dy: i % 2 ? 9 : -9, tilt: S(i * 2.3 + sheet.n) * .14, st: null })); for (const s of sheet.slots) { const it = { k: s.k, c: s.c, x: 0, y: 0, rot: s.tilt, sc: 1, mode: 'sheet', slot: s, u: -PI / 2, s: 0, sv: 0, sq: api.spring(0, 260, 11), sw: api.spring(0, 90, 7), ph: rand() * TAU, taps: 0, lit: 0, z: 0 }; s.st = it; items.push(it); it.x = SH.x + s.dx; it.y = SH.y + s.dy; } sheet.n++; sheet.mode = 'in'; sheet.t = 0; }
      const slotXY = s => [SH.x + s.dx, SH.y + sheetY.v + sheet.x + s.dy];
      /* ---- 思い出（部屋を出ても、空の動物・月・土星・屋根の子は残る） ---- */
      const NAMES = Object.keys(SPECIES), int = (v, lo, hi) => Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : lo, arr = v => Array.isArray(v) ? v : [], old = api.memo && api.memo.v === 2 ? api.memo : null; let saveT = 1;
      if (old) { births = int(old.n, 0, 9999); farN = int(old.f, 0, 9999); sheet.n = int(old.s, 0, 9999); }
      function save() {
        const M = api.memo, one = a => [NAMES.indexOf(a.name), Math.round(a.lane), Math.round(a.grow * 100), a.born, a.mode === 'far' || a.mode === 'leave' ? a.slot : -1, a.cols.map(c => COL.indexOf(c)), a.nodes.map(n => n.c)]; saveT = 1; keep = false;
        M.v = 2; M.n = births; M.f = farN; M.s = sheet.n - 1; M.a = far.concat(animals).slice(-12).map(one); M.k = items.filter(o => (o.k === 'moon' || o.k === 'sat') && !o.poro && !o.slot && (o.mode === 'stuck' || o.mode === 'fly' || (o.from === 'stuck' && (o.mode === 'peel' || o.mode === 'unpeel' || o.mode === 'carry')))).filter((o, i, l) => o.k !== 'moon' || !l.slice(i + 1).some(q => q.k === 'moon')).slice(-3).map(o => [o.k === 'moon' ? 0 : 1, ...(o.mode === 'fly' ? [o.tx, o.ty] : o.mode === 'stuck' ? [o.x, o.y] : [o.bx, o.by]).map(Math.round)]); M.t = town.map(f => f.here ? 1 : 0);
      }
      function recall() {
        arr(old.t).forEach((v, i) => { if (v && town[i]) town[i].here = 1; });
        for (const q of arr(old.k).slice(0, 3)) if (Array.isArray(q)) { const k = q[0] ? 'sat' : 'moon', p = inSky(int(q[1], 62, W), int(q[2], 62, H)); items.push({ k, c: 0, x: p[0], y: p[1], rot: 0, sc: 1, mode: 'stuck', slot: null, u: -PI / 2, s: 0, sv: 0, sq: api.spring(0, 260, 11), sw: api.spring(0, 90, 7), ph: rand() * TAU, taps: 0, lit: .6, z: 0, age: 9, flip: 1 }); if (k === 'moon') moonL = 1; }
        for (const q of arr(old.a).slice(-12)) {
          if (!Array.isArray(q) || !NAMES[q[0]]) continue; const name = NAMES[q[0]], sp = SPECIES[name], cs = arr(q[6]).slice(0, 8).map(c => int(c, 0, 5)), cols = arr(q[5]).slice(0, 4).map(c => COL[int(c, 0, 5)]); if (cs.length < 3 || !cols.length) continue;
          const nodes = sp.an.slice(0, cs.length).map(a => ({ x: a[0], y: a[1], o: a[2], sx: a[0], sy: a[1] })).sort((a, b) => a.o - b.o); nodes.forEach((n, i) => { n.c = cs[i]; }); const slot = int(q[4], -1, 5), grow = int(q[2], 100, 145) / 100, home = .5 + nodes.length * .022;
          const a = { sp, name, nodes, cols, x: 683, y: 300, sc: home * grow, f: rand() < .5 ? 1 : -1, mode: 'walk', age: 5, up: 1, rel: 1, ph: rand() * 6, m: 0, warp: api.spring(0, 70, 7), hop: api.spring(0, 170, 10), sq: api.spring(0, 210, 10), joy: 0, grow, lane: int(q[1], -30, 240), n: nodes.length, dir: 1, home, lk: 0, lx: 0, ly: 0, sp0: range(20, 34), rest: range(9, 18), born: int(q[3], 0, 9999), step: 0, loop: 0, lw: 0, slot: Math.max(0, slot) }; a.dir = a.f;
          if (slot >= 0) { a.mode = 'far'; a.x = FAR[slot][0]; a.y = FAR[slot][1]; a.sc = .27; const i = far.findIndex(o => o.slot === slot); if (i >= 0) far.splice(i, 1); bakeFar(a, farC[slot]); far.push(a); } else if (animals.length < 5) { const to = landing(a); a.x = to[0]; a.y = to[1]; a.lane = to[2]; animals.push(a); }
        }
        recent.push(...far.concat(animals).sort((a, b) => a.born - b.born).slice(-2).map(a => a.name));
      }
      newSheet(); sheet.t = 9; sheet.mode = 'idle';

      /* ================= 手ざわり: はがす・運ぶ・貼る ================= */
      const tick = (deg, v) => { sfx.fx('rub', { vol: v, deg }); };
      function grab(st, p) {
        held = st; if (st.mode !== 'unpeel') st.from = st.mode; // もどる途中でまたつまんでも、もとの場所と、つついた回数は忘れない
        st.bx = st.x; st.by = st.y; p0x = p.x; p0y = p.y; fx = p.x; fy = p.y; moved = 0; st.mode = 'peel'; st.auto = null; st.lastTick = 0; st.u = -PI / 2 + clamp((p.x - st.x) / R, -1, 1) * .5; st.sq.kick(-2.2); items.splice(items.indexOf(st), 1); items.push(st); tick(2, .6);
        for (const c of clusters) c.hold = 0;
      }
      function detach(st) {
        st.mode = 'carry'; const d = 2 * R * .98; st.x = st.bx + Math.cos(st.u) * d; st.y = st.by + Math.sin(st.u) * d; st.flip = -1; st.fu = st.u; st.s = 0; st.sq.kick(5); st.vx = st.vy = 0; st.taps = 0;
        if (st.slot) { st.slot.st = null; st.slot.hole = 1; st.slot = null; }
        if (st.from === 'stuck') { dirty = true; st.lit = 0; if (st.k === 'moon') sfx.note('pad', 0, { vol: .12 }); }
        sfx.fx('pop', { vol: .9, deg: 2 }); sfx.note('pluck', 3 + combo % 4, { vol: .12 }); motes.add({ x: st.bx, y: st.by, r: 46, kind: 'ring', color: 'rgba(255,255,255,.9)', life: .35 }); for (let i = 0; i < 5; i++) motes.add({ x: st.bx + range(-30, 30), y: st.by + range(-30, 30), vx: Math.cos(st.u) * range(40, 160), vy: Math.sin(st.u) * range(40, 160), r: range(3, 6), kind: 'dot', color: '#ffffff', life: range(.25, .5) });
      }
      const overSheet = (x, y) => Math.abs(x - SH.x) < SH.w / 2 + 30 && y > SH.y - SH.h / 2 - 6;
      const inSky = (x, y) => { x = clamp(x, 62, W - 62); y = Math.max(y, 62); if (x < 215 && y < 215) { if (x > y) x = 215; else y = 215; } return [x, Math.min(y, skyLow(x))]; };
      function settle(st, x, y) { // 指をはなした所から、落ちつく所を決める。山や屋根の上なら、空へふわっと上がる
        const y0 = y, busy = items.filter(o => o !== st && o.k !== 'x' && (o.mode === 'stuck' || o.mode === 'fly' || (o.auto && !o.call))).map(o => { const q = o.auto ? o.auto : o.mode === 'fly' ? [o.tx, o.ty] : [o.x, o.y]; return [q[0], q[1], st.k !== 'star' && o.k !== 'star' ? 134 : 92]; }), free = (a, b) => !busy.some(q => Math.hypot(q[0] - a, q[1] - b) < q[2]);
        [x, y] = inSky(x, y); if (!free(x, y)) { let n = busy[0], d = 1e9; for (const q of busy) { const e = Math.hypot(q[0] - x, q[1] - y); if (e < d) { d = e; n = q; } } const a0 = d > 3 ? Math.atan2(y - n[1], x - n[0]) : st.ph; find: for (const r of [94, 136, 170, 225, 290]) for (let i = 0; i < 14; i++) { const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 14, u = n[0] + Math.cos(a) * r, v = n[1] + Math.sin(a) * r, q = inSky(u, v); if (Math.hypot(q[0] - u, q[1] - v) < 12 && free(q[0], q[1])) { x = q[0]; y = q[1]; break find; } } }
        return [x, y, y0 - y > 46 ? 1 : 0];
      }
      function place(st, x, y) { return st.from === 'sheet' && y > 800 ? (topY < SKYB - 20 ? settle(st, topX, topY) : (q => [q[0], q[1], 1])(target())) : settle(st, x, y); } // 台紙からはがしたシールは、机の上ではなしても空へ
      function letGo(st, p) {
        held = null; const v = Math.hypot(p.vx, p.vy), far_ = Math.hypot(p.x - p0x, p.y - p0y);
        if (st.mode === 'peel') {
          if (far_ > 62 || (v > 700 && far_ > 24)) { const x = p.x + clamp(p.vx * .2, -260, 260), y = p.y + clamp(p.vy * .3, -420, 200) - 30; st.auto = place(st, x, y); return; }
          st.mode = 'unpeel'; st.sv = 0; { st.taps++; st.sq.kick(3); if (st.taps >= 3 && st.from === 'sheet') { st.mode = 'peel'; const q = target(); st.auto = settle(st, q[0], q[1]); st.taps = 0; } else sfx.note('marimba', st.taps * 2 + (st.c || 0) % 3, { vol: .13 }); } return;
        }
        if (st.mode !== 'carry') return;
        const late = st.pull < 16, px = late ? p.x : st.x + clamp(p.vx * .07, -150, 150), py = late ? p.y - LIFT * .5 : st.y + clamp(p.vy * .07, -150, 150);
        const free = st.from !== 'sheet' && sheet.slots.find(s => !s.st && s.k === st.k);
        if (overSheet(p.x, p.y) && p.y > 852 && free && sheet.mode === 'idle' && v < 900) { st.mode = 'back'; st.slot = free; free.st = st; st.t0 = 0; st.ax = st.x; st.ay = st.y; return; }
        if (Math.abs(px - 1292) < 78 && Math.abs(py - 872) < 96) { st.mode = 'fly'; st.tx = 1292 + range(-6, 6); st.ty = 846; st.poro = 1; st.t0 = 0; st.dur = .16; st.ax = st.x; st.ay = st.y; return; }
        fly(st, place(st, px, Math.max(py, p.y > 820 ? p.y : py)));
      }
      function nearest(x) { let b = null, bd = 1e9; for (const s of sheet.slots) if (s.st && s.st.mode === 'sheet') { const d = Math.abs(SH.x + s.dx - x) + (s.k === 'star' ? 0 : 330); if (d < bd) { bd = d; b = s.st; } } return b; }
      const ready = () => sheet.mode === 'idle' && !clusters.some(c => c.stars.length >= 5) && !animals.some(a => a.mode === 'birth' && !a.up) && !items.some(o => o.auto || o.mode === 'fly');
      function send(st, q) { st.from = 'sheet'; st.bx = st.x; st.by = st.y; st.mode = 'peel'; st.lastTick = 0; st.taps = 0; st.wind = 0; st.auto = q; st.u = clamp(Math.atan2(q[1] - st.y, q[0] - st.x), -PI * .85, -PI * .15); st.sq.kick(-2.4); items.splice(items.indexOf(st), 1); items.push(st); sfx.note('marimba', 4 + st.c % 3, { vol: .12 }); motes.add({ x: st.x, y: st.y, r: 60, kind: 'ring', color: 'rgba(255,255,255,.9)', life: .4 }); }
      function callOne(p) { if (!ready()) return; const st = nearest(p.x); if (!st) return; send(st, [p.x, p.y]); st.call = 1; calling = st; }
      function fly(st, q) { st.mode = 'fly'; st.tx = q[0]; st.ty = q[1]; st.t0 = 0; st.ax = st.x; st.ay = st.y; const d = Math.hypot(st.x - q[0], st.y - q[1]); st.dur = q[2] || d > 170 ? clamp(d / 700, .3, .9) : .1; st.arc = q[2] || d > 170 ? 1 : 0; if (st.arc) sfx.fx('whoosh', { vol: .5 }); if (st.k !== 'star') keep = true; }
      function stick(st) {
        st.x = st.tx; st.y = st.ty; st.sq.v = .34; st.sq.kick(-7); st.sw.v *= .3; st.sw.to = 0; st.rot = clamp(st.rot, -.4, .4); st.flip = 1; st.s = .55 * R; st.mode = 'stuck'; st.lit = 0; st.age = 0; look.x = st.x; look.y = st.y; look.w = 1.4; combo++;
        sfx.fx('thud', { vol: .5, deg: 5 }); sfx.fx('pop', { vol: .5, deg: -2 });
        if (st.poro) { st.mode = 'poro'; for (const o of items) if (o !== st && o.mode === 'poro') { o.mode = 'drop'; o.vy = -200; o.vx = -160; o.t0 = 0; } joy = 2.2; poro.kick(5); sfx.fx('giggle'); burst(st.x, st.y, colOf(st), 8, 190); return; }
        const h = Math.round((SKYB - st.y) / 62); ring(st.x, st.y, colOf(st), 120, .5); burst(st.x, st.y, colOf(st), 7, 210);
        for (const m of micro) { const dx = m.x - st.x, dy = m.y - st.y, d = Math.hypot(dx, dy) + 1; if (d < 210) { const q = (1 - d / 210) * 260; m.vx += dx / d * q; m.vy += dy / d * q; m.b = 1; } }
        for (const a of animals) { a.lk = 1.6; if (Math.hypot(a.x - st.x, a.y - st.y) < 320 && a.mode !== 'birth') a.hop.kick(3); }
        if (st.k === 'star') { sfx.note('bell', h, { vol: .16, delay: .04 }); sfx.note('musicbox', h + 2, { vol: .09, delay: .16 }); const hit = animals.find(a => a.mode === 'walk' && Math.hypot(a.x - st.x, a.y - st.y) < 78 * a.sc / .6); if (hit) { feed(hit, st); return; } dirty = true; }
        else if (st.k === 'moon') { [0, 2, 3].forEach((n, i) => sfx.note('pad', n, { vol: .13, delay: i * .12 })); sfx.note('bell', 5, { vol: .14, delay: .1 }); for (const o of items) if (o !== st && o.k === 'moon' && o.mode === 'stuck') { o.mode = 'set'; o.t0 = 0; } animals.forEach((a, i) => { a.wait = .25 + i * .12; }); town.forEach(f => { f.arm = 1.6; }); ring(st.x, st.y, '#fff0b8', 420, 1.1); }
        else if (st.k === 'sat') { [0, 1, 2, 3, 4].forEach(i => sfx.note('musicbox', i + 3, { vol: .1, delay: i * .07 })); st.spin = 9; animals.forEach((a, i) => { a.loop = .01; a.lw = i * .1; }); const old = items.filter(o => o.k === 'sat' && o.mode === 'stuck'); if (old.length > 2) { const o = old.find(q => q !== st); o.mode = 'set'; o.t0 = 0; } }
        else if (st.k === 'met') { st.fuse = .42; const q = Math.hypot(st.thx || 0, st.thy || 0) > 260, go = q && Math.abs(st.thx) > 90 ? Math.sign(st.thx) : 0, run = go > 0 ? W - st.x : st.x; st.dirx = go && run > 520 ? go : st.x < W / 2 ? 1 : -1; st.diry = clamp((q ? st.thy / 900 : 0) + (st.y < 260 ? .22 : -.12), -.5, .45); }
        else if (st.k === 'kira') { st.fuse = .3; }
      }
      function feed(a, st) { st.mode = 'gone'; a.cols.push(COL[st.c]); if (a.cols.length > 4) a.cols.shift(); a.grow = Math.min(1.45, a.grow + .13); a.joy = 2.4; a.hop.kick(6); a.loop = .01; a.lw = 0; sfx.fx('sparkle'); sfx.fx('yum', { vol: .6 }); burst(a.x, a.y, COL[st.c], 16, 300); ring(a.x, a.y, COL[st.c], 170, .7); }
      const ring = (x, y, c, r, life) => { if (rings.length > 10) rings.shift(); rings.push({ x, y, c, r, life, t: 0 }); };
      function burst(x, y, c, n, v) { for (let i = 0; i < n; i++) { const a = i / n * TAU + rand() * .6, q = v * range(.55, 1.1); motes.add({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, drag: 2.6, r: range(5, 11), kind: i % 3 ? 'spark' : 'star', color: i % 2 ? c : '#fff3c0', life: range(.45, .95), spin: range(-3, 3) }); } }

      /* ================= つながり → 星座 ================= */
      const LINK = 400;
      function relink() {
        dirty = false; const st = items.filter(o => o.k === 'star' && o.mode === 'stuck'); stuckN = items.filter(o => o.mode === 'stuck').length;
        const comp = new Map(); const old = links.splice(0); const groups = [];
        for (const a of st) { if (comp.has(a)) continue; const g = [a]; comp.set(a, g); groups.push(g); // 近い順につなぐ（木の形）
          for (;;) { let best = null, bd = LINK; for (const p of g) for (const q of st) if (!comp.has(q)) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; best = [p, q]; } } if (!best || g.length >= 8) break; comp.set(best[1], g); g.push(best[1]); const o = old.find(l => (l.a === best[0] && l.b === best[1]) || (l.a === best[1] && l.b === best[0])); if (o) links.push(o); else { links.push({ a: best[1].age < .2 ? best[1] : best[0], b: best[1].age < .2 ? best[0] : best[1], u: 0, vib: 1, ph: rand() * 6 }); } } }
        const oc = clusters.splice(0);
        for (const g of groups) if (g.length >= 3) { const key = g.map(o => o.ph.toFixed(4)).sort().join(); const o = oc.find(c => c.key === key); if (o) { clusters.push(o); continue; } const c = fit(g); c.key = key; c.wait = 0; c.need = g.length >= 8 ? .5 : g.length === 3 ? 2.3 : 2; c.show = 0; c.beat = 0; clusters.push(c); }
        for (const o of oc) if (o.show > .1 && !clusters.includes(o)) { ghosts.push(o); o.v = 1; if (ghosts.length > 2) ghosts.shift(); }
      }
      // 数とならび方 → 動物。同じ形が続いたら、近いなかまに変わる
      const POOL = { tall: [['penguin', 'giraffe', 'bunny'], ['giraffe', 'penguin', 'bunny', 'unicorn'], ['giraffe', 'unicorn', 'penguin', 'bunny']], wide: [['turtle', 'fish', 'whale', 'bird'], ['fish', 'whale', 'turtle'], ['whale', 'turtle', 'fish']], round: [['bird', 'penguin', 'turtle'], ['fish', 'cat', 'bird'], ['bunny', 'cat', 'elephant']] };
      function species(g) {
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const s of g) { x0 = Math.min(x0, s.x); x1 = Math.max(x1, s.x); y0 = Math.min(y0, s.y); y1 = Math.max(y1, s.y); } const q = Math.max(60, x1 - x0) / Math.max(60, y1 - y0), n = g.length;
        const p = n >= 7 ? ['unicorn', 'elephant', 'whale'] : q < .64 ? POOL.tall[Math.min(2, n - 3)] : q > (n === 3 ? 2.3 : 1.5) ? POOL.wide[Math.min(2, n - 3)] : n === 6 ? ['elephant', 'unicorn', 'cat'] : POOL.round[n - 3];
        const out = k => !animals.some(a => a.name === k && a.mode !== 'leave'); return p.find(k => !recent.includes(k) && out(k)) || p.find(k => !recent.includes(k)) || p.find(out) || p.find(k => k !== recent[recent.length - 1]);
      }
      function fit(g) { // 型を、貼られた星に合わせて動かす（左右・大きさ・星と点の組み合わせ）
        const name = species(g), sp = SPECIES[name], n = g.length, an = sp.an.slice(0, n); let cx = 0, cy = 0, ax = 0, ay = 0; for (const s of g) { cx += s.x / n; cy += s.y / n; } for (const a of an) { ax += a[0] / n; ay += a[1] / n; }
        let rs = 0, ra = 0; for (const s of g) rs += (s.x - cx) ** 2 + (s.y - cy) ** 2; for (const a of an) ra += (a[0] - ax) ** 2 + (a[1] - ay) ** 2; const sc = clamp(Math.sqrt(rs / ra) * 1.08, 1.22, 1.64); let best = null;
        for (const f of [1, -1]) { const idx = g.map((s, i) => i), cost = (i, j) => (cx + f * sc * (an[j][0] - ax) - g[i].x) ** 2 + (cy + sc * (an[j][1] - ay) - g[i].y) ** 2; for (let k = 0; k < 6; k++) { let ch = false; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (cost(i, idx[j]) + cost(j, idx[i]) < cost(i, idx[i]) + cost(j, idx[j]) - 1) { const q = idx[i]; idx[i] = idx[j]; idx[j] = q; ch = true; } if (!ch) break; } let c = 0; for (let i = 0; i < n; i++) c += cost(i, idx[i]); if (!best || c < best.c) best = { c, f, idx }; }
        const f = best.f, x = clamp(cx - f * sc * ax, 175, W - 175), y = clamp(cy - sc * ay, 180, 480);
        const nodes = g.map((s, i) => { const a = an[best.idx[i]]; return { x: a[0], y: a[1], o: a[2], sx: (s.x - x) * f / sc, sy: (s.y - y) / sc, c: s.c, st: s }; }).sort((a, b) => a.o - b.o);
        return { name, sp, stars: g, x, y, sc, f, nodes };
      }
      function hatch(c) {
        births++; keep = true; recent.push(c.name); if (recent.length > 2) recent.shift(); const cols = []; for (const s of c.stars) { if (!cols.includes(COL[s.c])) cols.push(COL[s.c]); s.mode = 'gone'; }
        const used = animals.map(o => o.lane), lane = [40, 175, -84, 105, -20, 230].find(q => !used.includes(q)) ?? 40;
        const a = { sp: c.sp, name: c.name, nodes: c.nodes, cols: cols.slice(0, 4), x: c.x, y: c.y, sc: c.sc, f: c.f, mode: 'birth', age: 0, ph: rand() * 6, m: 0, warp: api.spring(.46, 70, 7), hop: api.spring(0, 170, 10), sq: api.spring(0, 210, 10), joy: 0, grow: 1, lane, n: c.nodes.length, dir: c.f, home: .5 + c.nodes.length * .022, lk: 0, lx: 0, ly: 0, sp0: range(20, 34), rest: range(9, 18), born: births, step: 0, loop: 0, lw: 0, slot: 0 };
        if (c.stars.length > 5) a.grow = 1.08; animals.push(a); dirty = true; look.x = a.x; look.y = a.y; look.w = 5; [0, 2, 3, 5].forEach((n, i) => sfx.note('flute', n, { vol: .08, delay: .15 + i * .22, dur: .6 }));
      }
      function awaken(a) { // ごほうびの瞬間
        a.joy = 3; a.hop.kick(9); a.sq.kick(4); flash = 1; joy = 3; poro.kick(6); api.spark(a.x, a.y); sfx.fx('cheer'); sfx.fx('sparkle', { delay: .3 });
        ring(a.x, a.y, '#fff6cf', 330, .9); ring(a.x, a.y, a.cols[0], 220, .7); const c = a.cols; for (let i = 0; i < 26; i++) { const q = i / 26 * TAU, v = range(190, 470); motes.add({ x: a.x + Math.cos(q) * 60, y: a.y + Math.sin(q) * 50, vx: Math.cos(q) * v, vy: Math.sin(q) * v - 60, g: 160, drag: 1.7, r: range(7, 15), kind: i % 3 ? 'spark' : 'star', color: i % 2 ? c[i % c.length] : '#ffe487', life: range(.8, 1.7), spin: range(-4, 4) }); }
        for (const m of micro) { const dx = m.x - a.x, dy = m.y - a.y, d = Math.hypot(dx, dy) + 1; if (d < 480) { m.vx += dx / d * (480 - d) * 1.3; m.vy += dy / d * (480 - d) * 1.3; m.b = 1.6; } }
        let add = 0; town.forEach((f, i) => { f.joy = 3 + i * .1; f.arm = 3; if (!f.here && !add && births > 0) { add = 1; f.here = .01; f.hop.kick(6); } }); a.ray = 3; for (const w of windows) if (!w.on && rand() < .6) w.q = .1 + Math.hypot(w.x - a.x, w.y - a.y) / 800;
        for (const o of animals) if (o !== a) { o.joy = 1.6; o.hop.kick(3); o.lk = 2; }
        const roam = animals.filter(o => o.mode !== 'birth' || o === a); if (roam.length > 4) { const o = animals[0]; o.mode = 'leave'; farN++; let bc = 1e9; FAR.forEach((q, i) => { const was = far.find(f => f.slot === i), c = (Math.abs(q[0] - a.x) < 250 ? 1000 : 0) + (items.some(p => p.mode === 'stuck' && p.k !== 'star' && Math.hypot(p.x - q[0], p.y - q[1]) < 125) ? 500 : 0) + (animals.some(p => p !== o && p.mode === 'leave' && p.slot === i) ? 2000 : 0) + (was ? 100 + was.born * .01 : 0) + i * .001; if (c < bc) { bc = c; o.slot = i; } }); }
        if (births % 4 === 0) parade.wait = 4.4;
      }
      const FC = 132, farC = FAR_N.map(() => api.canvas(FC * RES, FC * RES));
      const bakeFar = (a, c) => { const q = c.getContext('2d'); q.setTransform(RES, 0, 0, RES, 0, 0); q.clearRect(0, 0, FC, FC); drawAnimal(q, { ...a, x: FC / 2, y: FC / 2, sc: .285, f: Math.sign(a.f) || 1, m: 0, ph: 0, hop: null, sq: null, loop: 0, tilt: 0, joy: 0, warp: null }, { reveal: 1, fill: 1, eye: 0, a: 1, node: 0, join: 1, halo: 0, thin: 10, warp: 0 }); a.img = c; };
      const FAR = [[300, 70], [520, 96], [690, 62], [870, 98], [1060, 66], [1270, 96]];

      /* ================= お手本 ================= */
      const PLAN = [[690, 330, [66, -160, 106, -40, 40, 78, -50, 84, -110, -4]], [700, 330, [-210, -34, -78, -88, 66, -80, 200, -10, 10, 52]], [470, 340, [54, -190, 100, -76, -8, 4, -50, 124, 70, 124]], [900, 320, [130, 0, 0, -84, -130, -66, -124, 66]], [640, 330, [140, 22, 66, -100, -56, -88, -138, 6, -66, 112, 56, 112]], [430, 340, [104, -10, 4, -92, -112, 14]], [760, 340, [116, -170, 138, -62, 24, -84, -20, 16, -128, 0, -66, 118, 62, 118]]];
      function target() {
        const st = items.filter(o => o.k === 'star' && o.mode === 'stuck'); const pl = PLAN[births % PLAN.length], ok = (x, y, r) => x > 90 && x < W - 90 && y > 80 && y < SKYB - 10 && !(x < 230 && y < 230) && !animals.some(a => a.mode !== 'far' && Math.hypot(a.x - x, a.y - y) < 135) && !items.some(o => (o.mode === 'stuck' || o.mode === 'fly' || o.auto) && Math.hypot((o.auto ? o.auto[0] : o.mode === 'fly' ? o.tx : o.x) - x, (o.auto ? o.auto[1] : o.mode === 'fly' ? o.ty : o.y) - y) < r);
        const pts = []; for (let i = 0; i < pl[2].length; i += 2) pts.push([pl[0] + pl[2][i], pl[1] + pl[2][i + 1]]);
        const near = st.length === 0 || st.some(o => pts.some(q => Math.hypot(q[0] - o.x, q[1] - o.y) < 80)); if (near) for (const q of pts) for (const o of [0, 44, -44]) if (ok(q[0], q[1] + o, 80)) return [q[0], q[1] + o];
        const b = st[st.length - 1] || { x: 683, y: 320 }; for (const d of [170, 230, 300, 380]) for (let i = 0; i < 9; i++) { const a = i * 2.4 + st.length, x = b.x + Math.cos(a) * d, y = b.y + Math.sin(a) * d * .8; if (ok(x, y, 110)) return [x, y]; }
        return [clamp(b.x + 200, 240, 1200), 330];
      }
      const SPOT = { moon: [[1190, 170], [225, 280]], met: [[330, 250], [1100, 260]], sat: [[1225, 370], [140, 400], [1080, 130]], kira: [[560, 180], [960, 130]] };
      function hint() {
        if (held || sheet.mode !== 'idle') return null; const on = sheet.slots.filter(s => s.st && (s.st.mode === 'sheet' || s.st.mode === 'unpeel')); if (!on.length) return null;
        const n = clusters.reduce((m, c) => Math.max(m, c.stars.length), 0), pl = PLAN[births % PLAN.length]; if (n >= pl[2].length / 2) return null;
        const stars = on.filter(s => s.k === 'star'); const s = stars[0] || on[0], a = slotXY(s); let q;
        if (s.k === 'star') { if (animals.some(o => o.mode === 'birth')) return null; q = target(); } else { const L = SPOT[s.k], n0 = (sheet.n >> 1) % L.length, w = L.slice(n0).concat(L.slice(0, n0)); q = settle(s.st, ...(w.find(p => !items.some(o => o.mode === 'stuck' && Math.hypot(o.x - p[0], o.y - p[1]) < 170)) || w[0])); }
        return { path: [[a[0], a[1]], [lerp(a[0], q[0], .35), lerp(a[1], q[1] + LIFT, .3)], [q[0], q[1] + LIFT]], ms: 1150 };
      }

      /* ================= 毎コマの計算 ================= */
      function upItem(st, dt) {
        st.sq.step(dt); st.sw.step(dt); st.age = (st.age || 0) + dt;
        const near = (v, q, k) => v + (q - v) * (1 - Math.exp(-k * dt));
        switch (st.mode) {
          case 'sheet': { const q = slotXY(st.slot); st.x = q[0]; st.y = q[1]; st.rot = st.slot.tilt; const want = (st.wind || 0) + (st.taps ? .24 * R * st.taps : 0); st.s = near(st.s, want, 9); if (st.wind) { st.wind -= dt * 26; if (st.wind < 0) st.wind = 0; } break; }
          case 'peel': {
            st.sc = near(st.sc, 1, 14);
            const dx = fx - p0x, dy = fy - p0y, d = Math.hypot(dx, dy); let want;
            if (st.auto) want = 2.2 * R; else { if (d > 7) { const a = Math.atan2(dy, dx); let q = a - st.u; q = Math.atan2(Math.sin(q), Math.cos(q)); st.u += q * (1 - Math.exp(-(st.s < R ? 16 : 6) * dt)); } want = Math.min(2.05 * R, .5 * R + Math.max(0, d - 8) * .92); }
            const v = clamp((want - st.s) * 17, -900, 820); st.s += v * dt; const k = Math.floor(st.s / (R * .24)); if (k > st.lastTick) { tick(k * .8 - 1, .55); st.lastTick = k; st.sq.kick(-.7); } if (st.s > 1.93 * R) { detach(st); st.pull = 24; if (st.call) { st.call = 0; if (calling === st && touching && !held) { calling = null; st.auto = null; held = st; st.pull = 2; break; } calling = null; } if (st.auto) { st.flip = -1; fly(st, st.auto); st.dur = Math.max(st.dur, .34); st.auto = null; } } break; }
          case 'unpeel': { st.sv += ((-st.s) * 230 - st.sv * 13) * dt; st.s += st.sv * dt; if (st.s <= 0) { st.s = 0; st.sq.kick(2.4); sfx.fx('pop', { vol: .4, deg: -3 }); st.mode = st.slot ? 'sheet' : st.y > 760 ? 'poro' : 'stuck'; if (st.mode === 'poro') st.poro = 1; if (st.mode === 'stuck') { dirty = true; st.age = 1; } } break; }
          case 'carry': {
            const tx = fx, ty = fy - LIFT, ox = st.x, oy = st.y; st.pull = Math.min(24, (st.pull || 24) + dt * 34); st.x = near(st.x, tx, st.pull); st.y = near(st.y, ty, st.pull); st.vx = lerp(st.vx, (st.x - ox) / dt, .3); st.vy = lerp(st.vy, (st.y - oy) / dt, .3); spd = Math.hypot(st.vx, st.vy); st.thx = st.vx; st.thy = st.vy;
            st.flip = Math.min(1, st.flip + dt * 7.5); st.sw.to = clamp(-st.vx * .0007, -.6, .6); st.rot = near(st.rot, 0, 6); const q = Math.min(1, spd / 1300), up = spd > 120 ? Math.atan2(st.vy, st.vx) : -PI / 2 + S(t * 1.7) * .5; let w = up - st.u; w = Math.atan2(Math.sin(w), Math.cos(w)); st.u += w * Math.min(1, dt * 7); st.s = near(st.s, R * (.26 + .34 * q + S(t * (7 + q * 14)) * (.08 + q * .09)), 16); st.sc = near(st.sc, 1.16, 12); look.x = st.x; look.y = st.y; look.w = .6;
            if (spd > 260 && rand() < .35) dust.add({ x: st.x + range(-26, 26), y: st.y + range(-20, 30), vx: st.vx * .08, vy: st.vy * .08 + 20, g: 60, r: range(3, 6), kind: 'spark', color: colOf(st), life: range(.4, .8) }); break; }
          case 'fly': case 'back': {
            st.t0 += dt; if (st.mode === 'back') { const q = slotXY(st.slot); st.tx = q[0]; st.ty = q[1]; st.dur = .42; } const u = clamp(st.t0 / st.dur, 0, 1), e = smooth(u); st.x = lerp(st.ax, st.tx, e); st.y = lerp(st.ay, st.ty, e) - S(e * PI) * (st.arc ? 60 : 0); st.flip = Math.min(1, st.flip + dt * 6); st.sc = near(st.sc, st.arc ? 1.1 : 1.02, 14); st.s = near(st.s, st.arc && u < .8 ? R * (.4 + S(t * 16) * .2) : R * .12, 12); if (st.arc) { st.rot = near(st.rot, S(t * 9) * .3, 9); if (rand() < .4) dust.add({ x: st.x, y: st.y + 20, r: range(3, 6), kind: 'spark', color: colOf(st), life: .6, vy: 30 }); }
            if (u >= 1) { if (st.mode === 'back') { st.mode = 'sheet'; st.taps = 0; st.sc = 1; st.sq.kick(-4); sfx.fx('thud', { vol: .4, deg: 4 }); sheetY.kick(60); } else stick(st); } break; }
          case 'stuck': {
            aside(st, dt); st.sc = near(st.sc, st.k === 'sat' && st.age > 5 ? .8 : 1, st.age > 5 ? 1.5 : 16); st.s = near(st.s, 0, 15); st.lit = Math.min(1, st.lit + dt * 2.6); st.rot += (0 - st.rot) * dt * .5; if (st.spin) st.spin = Math.max(1.2, st.spin - dt * 3); if (st.k === 'sat' && rand() < .03) dust.add({ x: st.x + range(-80, 80), y: st.y + range(-20, 20), r: range(3, 6), kind: 'spark', color: '#ffd9a0', life: 1.1, vy: -14 });
            if (st.fuse !== undefined) { st.fuse -= dt; if (st.fuse < .2) st.sq.v += .02; if (st.fuse <= 0) { if (st.k === 'met') launch(st); else sprinkle(st); st.mode = 'gone'; } } break; }
          case 'set': st.t0 += dt; st.y += (40 + st.t0 * 260) * dt; st.x += 30 * dt; st.lit = Math.max(0, st.lit - dt); if (st.y > 760) st.mode = 'gone'; break; // 古い月は山のむこうへしずむ
          case 'poro': st.x = 1292; st.y = 846 - poro.v * 26; st.sc = near(st.sc, .52, 9); st.s = near(st.s, 0, 10); st.lit = Math.min(1, st.lit + dt * 2); break;
          case 'drop': st.t0 += dt; st.vy += 700 * dt; st.x += st.vx * dt; st.y += st.vy * dt; st.rot += dt * 5; if (st.y > 1120) st.mode = 'gone'; break;
        }
      }
      function launch(st) { let dx = st.dirx, dy = st.diry; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d; meteors.push({ x: st.x, y: st.y, vx: Math.sign(dx) * 300, vy: -lerp(40, 270, clamp((st.y - 60) / 260, 0, 1)) + dy * 150, ax: Math.sign(dx), ay: 0, t: 0, r: 34, trail: [st.x, st.y, st.x, st.y, st.x, st.y], seen: new Set() }); if (meteors.length > 4) meteors.shift(); sfx.fx('whoosh', { vol: .8 }); [0, 1, 2, 3, 4, 5, 7].forEach((n, i) => sfx.note('musicbox', n + 3, { vol: .08, delay: i * .07 })); look.w = 2.5; }
      function sprinkle(st) { sfx.fx('sparkle', { vol: 1.2 }); burst(st.x, st.y, '#bdeaff', 14, 330); for (let i = 0; i < 11; i++) { const a = i * 2.4, d = 26 + Math.sqrt(i) * 44; const m = { hx: clamp(st.x + Math.cos(a) * d, 20, W - 20), hy: clamp(st.y + Math.sin(a) * d * .8, 20, SKYB), s: 15 + rand() * 17, c: i % 4, ph: rand() * TAU, sp: 1.4 + rand() * 2, x: st.x, y: st.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, b: 1.6, big: i % 3 === 0, own: 1 }; micro.push(m); } while (micro.length > 140) { const i = micro.findIndex(m => m.own); micro.splice(i < 0 ? 0 : i, 1); } }
      // 生まれる場所（巣）。まわりの動物・月・土星は外へどく
      const nests = [];
      function setNests() { nests.length = 0; for (const c of clusters) if (c.show > .25) nests.push([c.x, c.y, 118 * c.sc + 105, c.wait / c.need]); for (const a of animals) if (a.mode === 'birth') nests.push([a.x, a.y, 118 * a.sc + 105, 1]); }
      const cleared = c => !animals.some(a => a.mode === 'walk' && Math.hypot(a.x - c.x, (a.y - c.y) * 1.1) < 118 * c.sc + 55) && !items.some(o => o.mode === 'stuck' && o.k !== 'star' && Math.hypot(o.x - c.x, o.y - c.y) < 104 * c.sc + 40);
      const PUSH = [0, 0], push = (x, y, ox, oy, r, w) => { let dx = x - ox, dy = (y - oy) * 1.1; const d = Math.hypot(dx, dy); if (d < r) { const k = (1 - d / r) * w; if (d < 2) { dx = x < 683 ? -1 : 1; dy = .3; PUSH[0] += dx * k; PUSH[1] += dy * k; } else { PUSH[0] += dx / d * k; PUSH[1] += dy / d * k; } } return d; };
      function walk(a, speed, dt) { // さんぽ。月・土星・星・ほかの動物・巣をよけて歩く
        PUSH[0] = PUSH[1] = 0; let block = 0; a.turn = (a.turn || 0) - dt; const see = (ox, oy, r, w) => { const d = push(a.x, a.y, ox, oy, r, w); if (d < r * .92 && (a.x - ox) * a.dir < 0 && Math.abs(a.y - oy) < r * .55) block = 1; };
        for (const o of items) if (o.mode === 'stuck') o.k === 'star' ? see(o.x, o.y, 150, 150) : see(o.x, o.y, 225, 330);
        for (const o of animals) if (o !== a && (o.mode === 'walk' || o.mode === 'leap')) see(o.mode === 'leap' ? o.x1 : o.x, o.mode === 'leap' ? o.y1 : o.y, 225, 230);
        for (const n of nests) see(n[0], n[1], n[2] + 120, 1050); if (block && a.turn <= 0 && !nests.length) { a.dir *= -1; a.turn = 3.5; }
        const lo = a.x < 270 ? 285 : 186, hi = Math.min(530, ridge(a.x) - 62), hy = clamp(arch(a.x) + a.lane, lo, hi), wx = clamp(a.dir * speed + clamp(PUSH[0], -430, 430), (142 - a.x) * 4, (W - 142 - a.x) * 4), wy = clamp((hy - a.y) * .7, -60, 60) + clamp(PUSH[1], -330, 330), e = 1 - Math.exp(-5 * dt);
        a.vx = (a.vx || 0) + (wx - (a.vx || 0)) * e; a.vy = (a.vy || 0) + (wy - (a.vy || 0)) * e; a.x += a.vx * dt; a.y += a.vy * dt; if (a.x < 146) a.dir = 1; if (a.x > W - 146) a.dir = -1; a.y += (clamp(a.y, lo, hi) - a.y) * e;
        if (Math.abs(a.vx) > 90 && a.x > 160 && a.x < W - 160) a.dir = Math.sign(a.vx); return Math.min(190, Math.hypot(a.vx, a.vy * .6));
      }
      function aside(st, dt) { // 月や土星も、生まれる場所からは、すいっとどく
        if (st.k === 'star' || st.fuse !== undefined) return; PUSH[0] = PUSH[1] = 0; for (const n of nests) if (n[3] > .3) push(st.x, st.y, n[0], n[1], n[2] + 34, 900); for (const o of items) if (o !== st && o.fuse === undefined && (o.mode === 'stuck' || (o.mode === 'fly' && !o.poro))) push(st.x, st.y, o.mode === 'fly' ? o.tx : o.x, o.mode === 'fly' ? o.ty : o.y, o.k === 'star' ? 92 : 134, o.k === 'star' ? 900 : 400);
        for (const a of far) push(st.x, st.y, a.x, a.y, 112, 700);
        if (parade.on) { const d = st.y - (arch(st.x) - 26); if (Math.abs(d) < 150) PUSH[1] += (d < -20 ? -1 : 1) * (1 - Math.abs(d) / 150) * 700; }
        const e = 1 - Math.exp(-7 * dt); st.gx = (st.gx || 0) + (clamp(PUSH[0], -420, 420) - (st.gx || 0)) * e; st.gy = (st.gy || 0) + (clamp(PUSH[1], -420, 420) - (st.gy || 0)) * e; const v = Math.hypot(st.gx, st.gy); if (v < 2) { st.gone_ = 0; return; } if (v > 40 && !st.gone_) { st.gone_ = 1; st.sq.kick(4); sfx.note('marimba', 6, { vol: .09 }); keep = true; }
        const q = inSky(st.x + st.gx * dt, st.y + st.gy * dt); st.x = q[0]; st.y = q[1]; st.sw.to = clamp(st.gx * .0011, -.35, .35);
      }
      function landing(a) { // いちばん空いている所へ着地する
        let best = null; for (const l of [40, 175, -30, 105, 240]) for (let x = 170; x <= W - 170; x += 57) { const y = clamp(arch(x) + l, x < 270 ? 285 : 190, Math.min(520, ridge(x) - 66)), far_ = Math.abs(x - a.x); let m = 330; for (const o of animals) if (o !== a && o.mode !== 'leave') m = Math.min(m, Math.hypot((o.mode === 'leap' ? o.x1 : o.x) - x, ((o.mode === 'leap' ? o.y1 : o.y) - y) * 1.15)); for (const o of items) if (o.mode === 'stuck') m = Math.min(m, Math.hypot(o.x - x, o.y - y) * (o.k === 'star' ? 1.2 : 1)); m -= Math.max(0, 230 - far_) * .5 + Math.max(0, far_ - 460) * .25; if (!best || m > best[3]) best = [x, y, l, m]; } return best;
      }
      function upAnimal(a, i, dt) {
        a.age += dt; a.warp.step(dt); a.hop.step(dt); a.sq.step(dt); a.joy = Math.max(0, a.joy - dt); a.lk = Math.max(0, a.lk - dt); a.ray = Math.max(0, (a.ray || 0) - dt); if (a.wait) { a.wait -= dt; if (a.wait <= 0) { a.wait = 0; a.hop.kick(7); a.joy = 1.5; sfx.note('marimba', i * 2, { vol: .1 }); } }
        if (a.loop) { if (a.lw > 0) a.lw -= dt; else { a.loop += dt / .9; if (a.loop >= 1) a.loop = 0; } }
        const tx = clamp((look.x - a.x) / 260, -1, 1), ty = clamp((look.y - a.y) / 260, -1, 1), kk = look.w > 0 || a.lk > 0 ? 1 : 0; a.lx += (tx * kk * a.f - a.lx) * dt * 5; a.ly += (ty * kk - a.ly) * dt * 5;
        const near = (v, q, k) => v + (q - v) * (1 - Math.exp(-k * dt)); let speed = 0, big = a.home * a.grow;
        if (a.mode === 'birth') {
          if (a.age > 1.05 && !a.rel) { a.rel = 1; a.warp.to = 0; } if (a.age > 1.45 && !a.up) { a.up = 1; awaken(a); } a.m = a.up ? .8 : 0; if (a.up) { a.sc = near(a.sc, clamp(a.sc, 1.15, 1.45), 3); if (rand() < .3) shed(a); } if (a.age > 3.2) { a.mode = 'leap'; const to = landing(a); a.lane = to[2]; a.dir = to[0] < a.x ? -1 : 1; a.lt = 0; a.x0 = a.x; a.y0 = a.y; a.s0 = a.sc; a.x1 = to[0]; a.y1 = to[1]; a.sq.kick(-4); sfx.fx('whoosh', { vol: .6 }); [0, 1, 2, 4, 5].forEach((n, i) => sfx.note('musicbox', n + 2, { vol: .08, delay: i * .09 })); }
        } else if (a.mode === 'leap') { // 夜空へ大きくひとっとび → さんぽへ
          a.lt += dt / 1.25; const u = clamp(a.lt, 0, 1), y1 = a.y1; a.x = lerp(a.x0, a.x1, u); a.y = lerp(a.y0, y1, smooth(u)) - S(u * PI) * 130; a.sc = lerp(a.s0, big, smooth(u)); a.tilt = -Math.cos(u * PI) * .26; a.m = 1; shed(a); if (rand() < .6) shed(a); if (u >= 1) { a.mode = 'walk'; a.tilt = 0; a.age = 5; a.sq.kick(5); ring(a.x, a.y + 50 * a.sc, a.cols[0], 90, .5); sfx.note('marimba', 5, { vol: .13 }); }
        } else if (parade.on && a.mode === 'walk') {
          const n = parade.list.length, k = parade.list.indexOf(a); if (k >= 0) { const go = Math.max(0, parade.t - 1.6), span = 1366 + 420, gap = Math.min(236, span / Math.max(n, 1)); let sx = 683 + ((n - 1) / 2 - k) * gap + go * 215 * smooth(go / .8); sx = ((sx + 210) % span + span) % span - 210; if (Math.abs(sx - a.x) > 900) { a.x = sx; a.y = arch(sx) - 26; } else a.x = near(a.x, sx, 3.4); a.y = near(a.y, arch(a.x) - 26 * a.sc / .6, 5); a.dir = 1; a.sc = near(a.sc, big * 1.22, 3); speed = 215; a.joy = Math.max(a.joy, .8); if (rand() < .35) shed(a); }
        } else if (a.mode === 'walk') {
          a.sc = near(a.sc, big, 1.6); a.rest -= dt; const sleep = a.rest < 0; if (a.rest < -7) a.rest = range(11, 20); a.zz = near(a.zz || 0, sleep && calm > 3 ? 1 : 0, 2); speed = a.sp0 * (1 - a.zz) * (a.joy > 0 ? 2.6 : 1) * smooth((a.age - 3.9) / 2);
          speed = walk(a, speed, dt);
          if (a.zz > .7 && Math.floor(a.age * .7) !== Math.floor((a.age - dt) * .7)) dust.add({ x: a.x + a.f * 40 * a.sc, y: a.y - 40 * a.sc, vx: a.f * 10, vy: -22, r: 13, kind: 'ring', color: 'rgba(220,235,255,.8)', life: 1.5, drag: 0 });
        } else if (a.mode === 'leave') { const q = FAR[a.slot % FAR.length]; a.x = near(a.x, q[0], 1.1); a.y = near(a.y, q[1], 1.1); a.sc = near(a.sc, .27, 1.3); a.dir = q[0] > a.x ? 1 : -1; speed = 60; if (a.sc < .285 && Math.hypot(a.x - q[0], a.y - q[1]) < 8) { a.mode = 'far'; a.zz = 0; } }
        a.f = near(a.f, a.dir, 5); if (Math.abs(a.f) < .04) a.f = .04 * a.dir; if (a.mode !== 'birth') a.m = near(a.m, clamp(speed / 60, 0, 1), 4); const w0 = a.ph; a.ph += dt * (a.sp.fly || a.sp.swim ? 4.2 + a.m * 4 : 2 + speed * .052 / a.sc);
        if (a.mode !== 'far' && a.m > .5 && Math.floor(a.ph / PI) !== Math.floor(w0 / PI) && !(a.sp.fly || a.sp.swim)) { const y = a.y + 62 * a.sc; if (rings.length < 9) rings.push({ x: a.x + a.f * 10, y, c: a.cols[0], r: 30, life: .6, t: 0, flat: 1 }); if (parade.on) sfx.note('musicbox', (Math.floor(a.ph / PI) + i * 2) % 9, { vol: .035 }); }
      }
      function shed(a) { dust.add({ x: a.x + range(-70, 70) * a.sc, y: a.y + range(0, 60) * a.sc, vx: -a.f * range(10, 60), vy: range(10, 60), g: 50, r: range(4, 9), kind: rand() < .3 ? 'star' : 'spark', color: a.cols[Math.floor(rand() * a.cols.length)], life: range(.7, 1.5), spin: 2 }); }
      function stir(x0, y0, x1, y1, pow) { const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy; for (const m of micro) { const u = L ? clamp(((m.x - x0) * dx + (m.y - y0) * dy) / L, 0, 1) : 0, ex = m.x - (x0 + dx * u), ey = m.y - (y0 + dy * u), d = Math.hypot(ex, ey) + .1; if (d < 130) { const q = (1 - d / 130) * pow; m.vx += ex / d * q * 90 + clamp(dx, -40, 40) * q * 4; m.vy += ey / d * q * 90 + clamp(dy, -40, 40) * q * 4; m.b = Math.min(1.8, m.b + q * 1.2); } } }
      function endParade() { parade.on = 0; animals.forEach((a, i) => { a.dir = i % 2 ? 1 : -1; a.rest = range(8, 16); a.vx = a.vy = 0; }); }
      function update(dt) {
        t += dt; calm = touching ? 0 : calm + dt; joy = Math.max(0, joy - dt); flash = Math.max(0, flash - dt * .8); look.w = Math.max(0, look.w - dt); motes.update(dt); dust.update(dt); lamp.step(dt); poro.step(dt); sheetY.step(dt);
        for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > rings[i].life) rings.splice(i, 1);
        // 台紙
        sheet.t += dt; if (sheet.mode === 'in') { const u = clamp(sheet.t / .62, 0, 1); sheet.x = lerp(270, 0, easeBack(u)); if (u >= 1) { sheet.mode = 'idle'; sheet.x = 0; sheet.t = 0; sheet.flap = 1.2; } }
        else if (sheet.mode === 'out') { sheet.x = 290 * Math.pow(sheet.t / .4, 2) - 40 * S(Math.min(1, sheet.t / .2) * PI); if (sheet.t > .4) { items.forEach(o => { if (o.slot) o.slot = null; }); newSheet(); sheet.x = 270; sfx.fx('whoosh', { vol: .6 }); } }
        else if (!sheet.slots.some(s => s.st) && !held) { if (sheet.t > 900) sheet.t = 900; if ((sheet.empty = (sheet.empty || 0) + dt) > .55) { sheet.empty = 0; sheet.mode = 'out'; sheet.t = 0; sfx.fx('whoosh', { vol: .5, deg: -2 }); } }
        sheet.flap -= dt; if (sheet.flap <= 0) { sheet.flap = range(1.6, 3); const on = sheet.slots.filter(s => s.st && s.st.mode === 'sheet'); if (on.length && !held) { const o = pick(on).st; o.wind = range(20, 34); o.u = -PI / 2 + range(-.7, .7); } }
        // シール
        for (let i = items.length - 1; i >= 0; i--) { const st = items[i]; upItem(st, dt); if (st.mode === 'gone') { if (st.slot) st.slot.st = null; items.splice(i, 1); } }
        const loose = items.filter(o => o.k === 'star' && o.mode === 'stuck'); if (loose.length > 17) { loose[0].mode = 'gone'; meteors.push({ x: loose[0].x, y: loose[0].y, vx: 120, vy: 60, ax: .9, ay: .4, t: 0, r: 22, trail: [loose[0].x, loose[0].y, loose[0].x, loose[0].y, loose[0].x, loose[0].y], seen: new Set() }); dirty = true; }
        if (dirty) relink();
        for (let i = ghosts.length - 1; i >= 0; i--) if ((ghosts[i].v -= dt * 4) <= 0) ghosts.splice(i, 1);
        for (const l of links) { l.u = Math.min(1, l.u + dt * 3.6); l.vib *= Math.exp(-3 * dt); }
        // 星座ができるまで: 光が線を走り、星が順にはねる
        for (const c of clusters) { c.show = Math.min(1, c.show + dt * 1.6); const more = (held && held.k === 'star') || items.some(o => o.k === 'star' && (o.auto || o.mode === 'fly')); if (more && c.stars.length < 6) { c.wait = Math.max(0, c.wait - dt * .3); continue; } c.wait += more ? dt * .5 : dt; const u = c.wait / c.need, b = Math.floor((u * 1.15 - .1) * c.nodes.length); if (b > c.beat && b <= c.nodes.length) { c.beat = b; const s = c.nodes[b - 1].st; s.sq.kick(5); sfx.note('musicbox', b + 1, { vol: .1 }); ring(s.x, s.y, COL[s.c], 80, .45); } }
        setNests(); const rdy = clusters.findIndex(c => c.wait >= c.need && (c.wait > c.need + 1.6 || cleared(c)) && !(parade.on && parade.t < 6)); if (rdy >= 0 && !animals.some(a => a.mode === 'birth')) { if (parade.on) endParade(); const c = clusters.splice(rdy, 1)[0]; c.v = 1; ghosts.push(c); hatch(c); relink(); }
        // 動物と行進
        if (parade.wait) { parade.wait -= dt; if (parade.wait <= 0) { parade.wait = 0; const L = animals.filter(a => a.mode !== 'leave'); if (L.length >= 3) { parade.on = 1; parade.t = 0; parade.n++; parade.hit = 0; } } }
        if (parade.on) { parade.list = animals.filter(a => a.mode === 'walk'); parade.t += dt; if (parade.t > 1.9 && !parade.hit) { parade.hit = 1; api.spark(683, 236); sfx.fx('cheer', { vol: .8 }); flash = 1; } joy = Math.max(joy, .7); town.forEach(f => { f.joy = Math.max(f.joy, .7); }); if (rand() < .5) { const x = range(-40, 1400); dust.add({ x, y: arch(x) + range(-70, 70), vy: range(-26, 8), vx: 40, r: range(4, 9), kind: 'spark', color: pick(['#ffe9a8', '#ffc6e6', '#a4ecff', '#d9c0ff']), life: range(.8, 1.6) }); } if (parade.t > 10.6) endParade(); }
        parade.amt += ((parade.on ? 1 : 0) - parade.amt) * dt * 1.8;
        animals.forEach((a, i) => upAnimal(a, i, dt)); for (let i = animals.length - 1; i >= 0; i--) if (animals[i].mode === 'far') { const a = animals[i], old = far.findIndex(o => o.slot === a.slot); if (old >= 0) far.splice(old, 1); bakeFar(a, farC[a.slot]); far.push(a); animals.splice(i, 1); } for (const a of far) { a.ph += dt * 1.6; a.age += dt; PUSH[0] = PUSH[1] = 0; for (const o of items) if (o.mode === 'stuck') push(a.x, a.y * .5, o.x, o.y * .5, 118, 900); const q = FAR[a.slot], e = 1 - Math.exp(-2 * dt); a.x += ((q[0] - a.x) * 1.2 + PUSH[0]) * e; a.x = clamp(a.x, 250, W - 50); a.y += (q[1] - a.y) * e; const hid = nests.some(n => Math.abs(n[0] - a.x) < n[2] * .8 && n[1] - n[2] < 130) || animals.some(o => (o.mode === 'leave' && o.slot === a.slot) || (o.mode === 'walk' && !parade.on && Math.abs(o.x - a.x) < 95 && o.y - 170 * o.sc < 125)); a.hide = (a.hide || 0) + ((hid ? 1 : 0) - (a.hide || 0)) * (1 - Math.exp(-4 * dt)); }
        // 流れ星
        for (let i = meteors.length - 1; i >= 0; i--) { const m = meteors[i]; m.t += dt; const k = m.mini ? 0 : 620; m.vx += m.ax * k * dt; m.vy += m.ay * k * dt + (m.mini ? 0 : 330 * dt); if (!m.end) { m.x += m.vx * dt; m.y += m.vy * dt; m.trail.push(m.x, m.y); if (m.trail.length > (m.mini ? 52 : 220)) m.trail.splice(0, 2); }
          if (!m.mini && !m.end) { if (rand() < .8) dust.add({ x: m.x + range(-14, 14), y: m.y + range(-14, 14), vx: m.vx * .06, vy: m.vy * .06, g: 40, r: range(4, 9), kind: rand() < .3 ? 'star' : 'spark', color: pick(COL), life: range(.6, 1.3), spin: 3 }); stir(m.x, m.y, m.x, m.y, .5); look.x = m.x; look.y = m.y; for (const o of items) if (o.mode === 'stuck' && !m.seen.has(o) && Math.hypot(o.x - m.x, o.y - m.y) < 150) { m.seen.add(o); o.sq.kick(7); sfx.note('bell', 3 + m.seen.size, { vol: .1 }); for (const c of clusters) if (c.stars.includes(o)) c.wait += .7; } for (const a of animals) if (!m.seen.has(a) && Math.hypot(a.x - m.x, a.y - m.y) < 210) { m.seen.add(a); a.hop.kick(8); a.joy = 1.8; if (a.cols.length < 4) a.cols.push(pick(COL)); } }
          if (!m.end && (m.x < -330 || m.x > W + 330 || m.y > 760 || m.y < -200 || m.t > 5)) m.end = .001; if (m.end) { m.end += dt; if (m.end > (m.mini ? .1 : 1.5)) meteors.splice(i, 1); } }
        if ((nextMini -= dt) < 0) { nextMini = range(5, 10); const x = range(200, 1200), s = rand() < .5 ? -1 : 1; meteors.push({ x, y: range(30, 220), vx: s * range(420, 620), vy: range(130, 230), ax: 0, ay: 0, t: 0, r: 5, trail: [], mini: 1, seen: null }); }
        // 小さな星・窓・町
        for (const m of micro) { m.vx = (m.vx + (m.hx - m.x) * 22 * dt) * (1 - 3.2 * dt); m.vy = (m.vy + (m.hy - m.y) * 22 * dt) * (1 - 3.2 * dt); m.x += m.vx * dt; m.y += m.vy * dt; m.b *= 1 - 1.5 * dt; }
        if ((nextPeek -= dt) < 0) { nextPeek = .55; const c = [[24, 742], [972, 750], [1202, 742]][Math.floor(t * 1.8) % 3]; smoke.add({ x: c[0], y: c[1] - 34, vx: 7, vy: -20, r: range(9, 14), kind: 'puff', color: 'rgba(190,196,250,.2)', life: 3.2, drag: 0, fade: .8, sway: 6, rot: rand() * 6 }); } smoke.update(dt);
        if ((nextWin -= dt) < 0) { nextWin = range(.5, 1.5); const w = pick(windows); w.on = w.on ? (rand() < .6 ? 0 : 1) : 1; } for (const w of windows) { if (w.q) { w.q -= dt; if (w.q <= 0) { w.q = 0; w.on = 1; w.v = 1.6; } } w.v += (w.on - w.v) * dt * 5; }
        const moon = items.find(o => o.k === 'moon' && o.mode === 'stuck'); moonL += ((moon ? 1 : 0) - moonL) * dt * 1.7;
        for (const f of town) { f.hop.step(dt); f.joy = Math.max(0, f.joy - dt); f.arm = Math.max(0, f.arm - dt); if (f.here > 0 && f.here < 1) f.here = Math.min(1, f.here + dt * 2.4); if (f.joy > 0 && f.hop.v < .02 && f.hop.vel < .1 && rand() < .06) f.hop.kick(3); }
        const l = lookAt(); let sa = Math.atan2(l[1] - 880, l[0] - 1168); scope.to = clamp(sa < -PI * .97 || sa > .5 ? -PI * .97 : sa, -PI * .97, -.9); scope.step(dt);
        for (const o of items) if (o.mode === 'stuck') { if (parade.on) o.back = 1; else if (o.back && !animals.some(a => Math.hypot(a.x - o.x, a.y - o.y) < 150)) o.back = 0; } else o.back = 0;
        stuckN = 0; for (const o of items) if (o.mode === 'stuck') stuckN++; if (keep || (saveT -= dt) < 0) save();
      }
      function lookAt() { if (look.w > 0) return [look.x, look.y]; const a = animals.length ? animals[Math.floor(t / 5) % animals.length] : null; if (a) return [a.x, a.y]; const q = t * .23; return [560 + S(q) * 330, 240 + S(q * 1.7) * 90]; }

      /* ================= 描く ================= */
      function drawPeel(g, st, x, y, sc, rot, sqx, sqy) { // 折り線で折り返して、裏の白を見せる
        const s = clamp(st.s, 0, 2 * R), f = -R + s, a = st.u - rot, q = pg, h = PK / 2; q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, peelC.width, peelC.height); q.setTransform(RES, 0, 0, RES, h * RES, h * RES);
        const im = (c) => q.drawImage(c, -SZ / 2, -SZ / 2, SZ, SZ);
        q.save(); q.rotate(a); q.beginPath(); q.rect(f, -h, PK, PK); q.clip(); q.translate(2 * f, 0); q.scale(-1, 1); q.rotate(-a); im(backs[st.k]); q.restore();
        q.save(); q.globalCompositeOperation = 'source-atop'; q.rotate(a); const L = Math.max(16, s); q.fillStyle = lin(q, f, 0, f + L, 0, [0, 'rgba(96,86,170,.62)', .1, 'rgba(170,165,225,.35)', .24, 'rgba(255,255,255,.95)', .5, 'rgba(255,255,255,.1)', 1, 'rgba(120,115,200,.3)']); q.fillRect(f, -h, L + 4, PK); q.restore();
        q.globalCompositeOperation = 'destination-over'; q.save(); q.rotate(a); q.beginPath(); q.rect(f, -h, PK, PK); q.clip(); q.translate(2 * f + 7, 3); q.scale(-1, 1); q.rotate(-a); q.globalAlpha = .3; im(sil[st.k]); q.restore();
        q.save(); q.rotate(a); q.beginPath(); q.rect(f, -h, PK, PK); q.clip(); q.rotate(-a); im(face(st, st.lit > .3 || st.mode === 'carry')); q.restore(); q.globalCompositeOperation = 'source-over';
        g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc * sqx, sc * sqy); g.drawImage(peelC, -h, -h, PK, PK); g.restore();
      }
      function drawItem(g, st) {
        const sq = st.sq.v, rot = st.rot + st.sw.v, sx = 1 + sq * .5, sy = 1 - sq * .42; let sc = st.sc;
        if (st.mode === 'stuck' || st.mode === 'set') { const p = .85 + .15 * S(t * 2.4 + st.ph), c = colOf(st), k = st.lit; if (st.k === 'moon') glow(g, st.x + 12, st.y + 12, 150 * p, '#ffd98a', .55 * k); else { glow(g, st.x, st.y, 122 * (.6 + .4 * k) * p, c, .62 * k); glow(g, st.x, st.y, 70, '#fff6d8', .5 * k); } sc *= 1 + S(t * 2.4 + st.ph) * .018 * k; }
        else if (st.mode === 'carry' || st.mode === 'fly' || st.mode === 'back') { shadow(g, st.x + 12, st.y + 30, 62, 40, .3, '#0a0c38'); glow(g, st.x, st.y, 96, colOf(st), .3); }
        else if (st.mode === 'peel' || st.mode === 'unpeel') { const k = Math.min(1, st.s / R); shadow(g, st.x + Math.cos(st.u) * st.s * .7 + 8, st.y + Math.sin(st.u) * st.s * .7 + 16, 58 * k + 14, 34 * k + 8, .3 * k, '#2a2360'); }
        if (st.flip < 1 && st.mode !== 'sheet' && st.mode !== 'peel') { const c = Math.cos((1 - st.flip) * PI / 2 * 1), k = Math.abs(c) < .06 ? .06 : c, im = st.flip < 0 ? backs[st.k] : face(st, 1), z = st.flip < 0 ? -Math.max(.06, -st.flip) : Math.max(.06, st.flip); g.save(); g.translate(st.x, st.y); g.rotate(st.fu); g.scale(z * sc * (1 + sq * .4), sc * k / k); g.rotate(-st.fu + rot); g.drawImage(im, -SZ / 2, -SZ / 2, SZ, SZ); g.restore(); return; }
        if (st.s > 1.5) { drawPeel(g, st, st.x, st.y, sc, rot, sx, sy); return; }
        g.save(); g.translate(st.x, st.y); g.rotate(rot); g.scale(sc * sx, sc * sy); const awake = st.mode !== 'sheet' && st.mode !== 'unpeel' && !(st.mode === 'stuck' && (t + st.ph) % 4.1 < .13); g.drawImage(face(st, awake), -SZ / 2, -SZ / 2, SZ, SZ); g.restore();
      }
      // 動物1匹。line=線画の濃さ, reveal=線がのびた割合, fill=光が満ちた割合
      function drawAnimal(g, a, o) {
        const sp = a.sp, ph = a.ph, m = a.m, j = clamp(a.joy, 0, 1), w = a.warp ? a.warp.v : o.warp, N = a.nodes, q = ag, half = AU / 2, k = Math.min(AS, Math.max(.7, a.sc * 1.1) * RES), z = Math.min(k, AS); const px = Math.ceil(AU * z);
        const base = (x, y) => { if (sp.swim) y += sp.swim * S(ph - 1 - x * .02) * clamp((30 - x) / 170, 0, 1) * .55 * Math.max(.5, m); if (Math.abs(w) > .004) { let sx = 0, sy = 0, sw = 0; for (let i = 0; i < N.length; i++) { const n = N[i], dx = x - n.x, dy = y - n.y, f = 1 / (dx * dx + dy * dy + 700); sx += (n.sx - n.x) * f; sy += (n.sy - n.y) * f; sw += f; } x += clamp(sx / sw, -90, 90) * w; y += clamp(sy / sw, -90, 90) * w; } O[0] = x; O[1] = y; return O; };
        const at = (x, y) => { base(x, y); return [O[0], O[1]]; };
        q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, px + 4, px + 4); q.setTransform(z, 0, 0, z, px / 2, px / 2); q.lineJoin = q.lineCap = 'round';
        const c0 = a.cols[0], c1 = a.cols[1] || NEXT[c0], c2 = a.cols[2] || NEXT[c1];
        const body = () => { q.beginPath(); for (const p of sp.parts) loop(q, p.p, turn(p, ph, m, j, base)); };
        body(); const rv = o.reveal; if (rv < 1) q.setLineDash([Math.max(1, 760 * rv), 2000]); q.strokeStyle = alpha(mix(c0, '#ffffff', .62), .3); q.lineWidth = 16; q.stroke(); q.strokeStyle = '#fffbe6'; q.lineWidth = o.thin || 7; q.stroke(); q.setLineDash([]);
        q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.fill();
        if (o.fill > 0) {
          q.globalCompositeOperation = 'destination-over'; const y0 = -200, y1 = 140; let clip = o.fill < 1;
          if (clip) { q.save(); const L = lerp(y1, y0, o.fill); q.beginPath(); q.moveTo(-half, half); q.lineTo(-half, L); for (let x = -half; x <= half; x += 30) q.lineTo(x, L + S(x * .04 + t * 9) * 8); q.lineTo(half, half); q.closePath(); q.clip(); body(); }
          q.globalAlpha = .95; q.fillStyle = lin(q, -90, -120, 70, 110, [0, tone(c0, .42), .2, c0, .36, mix(mix(c0, c1, .5), '#fff3fb', .46), .52, tone(c1, .1), .68, mix(mix(c1, c2, .5), '#fff3fb', .44), .84, c2, 1, mix(c2, '#7a4ad8', .22)]); q.fill(); q.globalAlpha = 1;
          q.globalCompositeOperation = 'source-atop'; q.fillStyle = rad(q, 20, -90, 6, 10, -50, 170, [0, 'rgba(255,255,255,.5)', .4, 'rgba(255,255,255,.14)', 1, 'rgba(255,255,255,0)']); q.fillRect(-half, -half, AU, AU);
          for (const p of sp.parts) if (p.tint) { q.fillStyle = p.tint; q.beginPath(); loop(q, p.p, turn(p, ph, m, j, base)); q.fill(); }
          if (sp.belly) { q.fillStyle = 'rgba(255,255,255,.62)'; q.beginPath(); loop(q, sp.belly, base); q.fill(); }
          q.strokeStyle = 'rgba(255,255,255,.5)'; q.fillStyle = 'rgba(255,255,255,.4)'; q.lineWidth = 3.4; if (sp.dec) sp.dec(q, at);
          for (let i = 0; i < 14; i++) { const x = ((i * 67) % 190) - 95, y = ((i * 41) % 140) - 80, z2 = 9 + i % 4 * 5; q.globalAlpha = .3 + .7 * Math.abs(S(t * 1.6 + i * 1.9)); q.drawImage(dots[0], x - z2 / 2, y - z2 / 2, z2, z2); } q.globalAlpha = 1; if (clip) q.restore(); q.globalCompositeOperation = 'source-over';
          const fa = clamp(o.fill * 2 - 1, 0, 1); q.globalAlpha = fa;
          if (sp.mane) mane(q, at, ph, a); for (const p of sp.over || []) { q.beginPath(); loop(q, p.p, turn(p, ph, Math.max(m, .3), j, base)); q.strokeStyle = 'rgba(255,251,230,.95)'; q.lineWidth = 4; q.fillStyle = lin(q, -60, -60, 20, 40, [0, mix(c1, '#ffffff', .6), 1, mix(c1, '#ffffff', .12)]); q.fill(); q.stroke(); } if (sp.top) { q.strokeStyle = 'rgba(255,255,255,.75)'; q.lineWidth = 3.6; sp.top(q, at); }
          if (sp.nose) { const p = base(...sp.nose); q.fillStyle = '#ff8fa0'; q.beginPath(); q.ellipse(p[0], p[1], 5.5, 4.2, 0, 0, TAU); q.fill(); }
          const e = at(sp.eye[0] + a.lx * 4, sp.eye[1] + a.ly * 4), ex = e[0], ey = e[1], open = o.eye; q.strokeStyle = q.fillStyle = '#2b2358'; q.lineWidth = 4.4; q.beginPath();
          if (open && j > .45) { q.arc(ex, ey + 4, 8, 1.12 * PI, 1.88 * PI); q.stroke(); } else if (!open || (a.zz || 0) > .5) { q.arc(ex, ey - 2, 7.5, .14 * PI, .86 * PI); q.stroke(); } else { const bl = (t + a.born) % 3.9 < .12 ? .15 : 1; q.ellipse(ex, ey, 8, 10.4 * bl, 0, 0, TAU); q.fill(); if (bl === 1) { q.fillStyle = '#fff'; q.beginPath(); q.arc(ex - 2.2, ey - 3.6, 3.3, 0, TAU); q.arc(ex + 3, ey + 4, 1.6, 0, TAU); q.fill(); } }
          if (sp.mo) { const p = at(sp.mo[0] + a.lx * 3, sp.mo[1] + a.ly * 3); q.beginPath(); if (j > .45 && open) { q.fillStyle = '#c2476e'; q.moveTo(p[0] - 8, p[1] - 3); q.quadraticCurveTo(p[0], p[1] - 1, p[0] + 8, p[1] - 3); q.quadraticCurveTo(p[0] + 6, p[1] + 10, p[0], p[1] + 10); q.quadraticCurveTo(p[0] - 6, p[1] + 10, p[0] - 8, p[1] - 3); q.fill(); } else { q.strokeStyle = '#2b2358'; q.lineWidth = 3.2; q.arc(p[0], p[1] - 4, 6.5, .16 * PI, .84 * PI); q.stroke(); } }
          const ck = base(...sp.ck); q.fillStyle = 'rgba(255,92,128,.42)'; q.beginPath(); q.ellipse(ck[0], ck[1], 10, 6.5, 0, 0, TAU); q.fill(); q.globalAlpha = 1;
        }
        const lp = a.loop && a.lw <= 0 ? smooth(a.loop) * TAU : 0, hop = a.hop ? a.hop.v : 0, bob = sp.hop ? -Math.abs(S(ph)) * 22 * m : sp.fly || sp.swim ? S(ph * .5) * 7 : -Math.abs(S(ph)) * 5 * m, sq = a.sq ? a.sq.v : 0, br = 1 + S(t * 1.8 + (a.born || 0)) * .012;
        const Y = a.y + (bob - hop * 60) * a.sc, tilt = (sp.hop ? S(ph * 2) * .07 * m : S(ph) * .025 * m) - lp + (a.tilt || 0); if (o.halo) { glow(g, a.x, Y, 190 * a.sc, c0, o.halo); }
        g.save(); g.translate(a.x, Y); g.rotate(tilt * Math.sign(a.f)); g.scale(a.sc * a.f * (1 + sq * .3), a.sc * (1 - sq * .3) * br); g.globalAlpha *= o.a; g.drawImage(anC, 0, 0, px, px, -half, -half, AU, AU); g.globalAlpha /= o.a;
        // 骨組みの線と星
        const na = o.node; if (na > 0) { const P = N.map(n => { const b = base(n.x, n.y), e = o.join; return [lerp(n.sx, b[0], e), lerp(n.sy, b[1], e), n.c]; }); g.globalAlpha *= na * .75; g.strokeStyle = '#fff8d8'; g.lineWidth = 2.6 / Math.max(.7, a.sc); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.globalAlpha /= .75; const r = lerp(SZ / 2 / a.sc, 20 / Math.pow(a.sc, .35), o.join) * (1 + S(t * 3) * .04); P.forEach((p, i) => { glow(g, p[0], p[1], 30, COL[p[2]], .6); g.drawImage(spr['star' + p[2]][1], p[0] - r, p[1] - r, r * 2, r * 2); }); }
        g.restore();
      }
      function drawRays(g, a) { // 星座が目をさました瞬間の、光のすじ
        const k = clamp(a.ray, 0, 1) * clamp((3 - a.ray) * 4, 0, 1), L = 420 + 90 * S(t * 2); g.save(); g.translate(a.x, a.y); g.globalCompositeOperation = 'lighter';
        for (let q = 0; q < 2; q++) { const c = q ? '#ffd368' : a.cols[0]; g.fillStyle = rad(g, 0, 0, 20, 0, 0, L * (q ? .8 : 1.1), [0, alpha(c, 0), .06, alpha(c, .7 * k), .26, alpha(c, .34 * k), .5, alpha('#ff86c0', .2 * k), .76, alpha('#8d86ff', .13 * k), 1, 'rgba(120,120,255,0)']); g.beginPath(); for (let i = 0; i < 11; i++) { const b = i / 11 * TAU + (q ? -t * .22 : t * .16), w = .07 + .05 * S(i * 2.7 + q); g.moveTo(0, 0); g.lineTo(Math.cos(b - w) * L * 1.2, Math.sin(b - w) * L * 1.2); g.lineTo(Math.cos(b + w) * L * 1.2, Math.sin(b + w) * L * 1.2); } g.fill(); } g.restore();
      }
      function mane(q, f, ph, a) { // ユニコーンのたてがみ・しっぽ・つの
        const cs = ['#ff9fc4', '#ffd36b', '#8fe8c0', '#86ccff', '#c3a4ff']; q.lineCap = 'round'; const w = S(ph * .8) * 7;
        for (let i = 0; i < 5; i++) { q.strokeStyle = cs[i]; q.lineWidth = 11; let p = f(48 - i * 4, -112 + i * 13); q.beginPath(); q.moveTo(p[0], p[1]); let b = f(14 - i * 3 - w, -100 + i * 17), c = f(18 - i * 5, -66 + i * 14), d = f(-4 - i * 4 - w * 1.4, -48 + i * 15); q.bezierCurveTo(b[0], b[1], c[0], c[1], d[0], d[1]); q.stroke(); p = f(-60, -10 + i * 4); q.beginPath(); q.moveTo(p[0], p[1]); b = f(-96, -34 + i * 9); c = f(-104 - i * 2 + w, 14 + i * 5); d = f(-122 + i * 9 + w, 42 + i * 5); q.bezierCurveTo(b[0], b[1], c[0], c[1], d[0], d[1]); q.stroke(); }
        const h = SPECIES.unicorn.horn; q.beginPath(); let p = f(h[0], h[1]); q.moveTo(p[0], p[1]); p = f(h[2], h[3]); q.lineTo(p[0], p[1]); p = f(h[4], h[5]); q.lineTo(p[0], p[1]); q.closePath(); q.fillStyle = '#ffe27a'; q.strokeStyle = '#fffbe6'; q.lineWidth = 4; q.fill(); q.stroke();
      }
      function drawMeteor(g, m) {
        const T = m.trail, n = T.length / 2; if (n < 3) return; const x1 = m.x, y1 = m.y;
        if (m.mini) { const fa = clamp((1.5 - m.t) * 2, 0, 1) * Math.min(1, m.t * 5), x0 = T[0], y0 = T[1], d = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / d * 2.4, ny = (x1 - x0) / d * 2.4; g.fillStyle = lin(g, x0, y0, x1, y1, [0, 'rgba(223,234,255,0)', 1, alpha('#eef4ff', .9 * fa)]); g.beginPath(); g.moveTo(x1 + nx, y1 + ny); g.lineTo(x1 - nx, y1 - ny); g.lineTo(x0, y0); g.closePath(); g.fill(); glow(g, x1, y1, 17, '#fff0b8', .8 * fa); return; }
        const fa = 1 - smooth((m.end || 0) / 1.5), P = [], K = 18; for (let i = 0; i <= K; i++) { const q = Math.min(n - 1, Math.round(i / K * (n - 1))), a = Math.max(0, q - 2), b = Math.min(n - 1, q + 2), dx = T[b * 2] - T[a * 2], dy = T[b * 2 + 1] - T[a * 2 + 1], d = Math.hypot(dx, dy) || 1; P.push(T[q * 2], T[q * 2 + 1], -dy / d, dx / d); }
        g.save(); g.lineCap = 'butt'; g.lineJoin = 'round'; const e = P.length - 4, sg = Math.sign(m.vx || 1); ['#ff7fae', '#ffb85c', '#ffe97a', '#7fe6b8', '#74c6ff', '#b79bff'].forEach((c, i) => { const o = (i - 2.5) * 9.4 * sg; g.strokeStyle = lin(g, P[0], P[1], P[e], P[e + 1], [0, alpha(c, 0), .35, alpha(c, .42 * fa), 1, alpha(c, .95 * fa)]); g.lineWidth = 9.8; g.beginPath(); for (let k = 0; k <= K; k++) { const w = o * (.35 + .65 * k / K); g.lineTo(P[k * 4] + P[k * 4 + 2] * w, P[k * 4 + 1] + P[k * 4 + 3] * w); } g.stroke(); }); g.restore();
        if (!m.end) { glow(g, x1, y1, 130, '#ffe08a', .9); const r = SZ * .46; g.save(); g.translate(x1, y1); g.rotate(m.t * 7 * sg); g.drawImage(spr.star0[1], -r, -r, r * 2, r * 2); g.restore(); }
      }
      function drawLinks(g) {
        g.lineCap = 'round'; for (const l of links) { const a = l.a, b = l.b; if (a.back && b.back && !clusters.some(c => c.stars.includes(a))) continue; const u = easeOut(l.u), x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, v = S(t * 46 + l.ph) * l.vib * 9, mx = (a.x + x) / 2 - (b.y - a.y) / d * v, my = (a.y + y) / 2 + (b.x - a.x) / d * v; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, my, x, y); g.strokeStyle = alpha(mix(COL[a.c], COL[b.c], .5), .3); g.lineWidth = 13; g.stroke(); g.strokeStyle = 'rgba(255,250,220,.92)'; g.lineWidth = 3.4; g.stroke(); const r = (t * .9 + l.ph) % 1; glow(g, lerp(a.x, x, r), lerp(a.y, y, r), 20, '#fff3c0', .8); }
        for (const c of clusters) { const u = c.wait / c.need; for (const l of links) if (c.stars.includes(l.a)) for (let i = 0; i < 2; i++) { const r = (c.wait * (1.2 + u * 1.6) + i * .5) % 1; glow(g, lerp(l.a.x, l.b.x, r), lerp(l.a.y, l.b.y, r), 26 + 22 * u, '#ffffff', .5 + u * .5); } }
        if (held && held.mode === 'carry' && held.k === 'star') { const c = items.filter(o => o.k === 'star' && o.mode === 'stuck').map(o => [Math.hypot(o.x - held.x, o.y - held.y), o]).filter(o => o[0] < LINK).sort((p, q) => p[0] - q[0]).slice(0, 1); g.save(); g.setLineDash([1, 17]); g.lineDashOffset = -t * 60; for (const [d, o] of c) { g.strokeStyle = `rgba(255,246,205,${.35 + .6 * (1 - d / LINK)})`; g.lineWidth = 6; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(held.x, held.y); g.stroke(); } g.restore(); }
      }
      function drawScope(g) { // 望遠鏡（ねらう向きに動く）
        const x = 1160, y = 884; shadow(g, x, 1002, 70, 15, .45, '#2a1230'); g.lineCap = 'round'; for (const [dx, c] of [[0, '#7a4a30'], [-46, '#a5693f'], [46, '#8d5535']]) { g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y + 8); g.lineTo(x + dx, dx ? 1000 : 984); g.stroke(); g.strokeStyle = 'rgba(255,226,180,.4)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 2, y + 10); g.lineTo(x + dx - 2, dx ? 996 : 980); g.stroke(); }
        g.save(); g.translate(x, y); g.rotate(scope.v); const tube = (x0, x1, r0, r1, c) => { g.fillStyle = lin(g, 0, -r1, 0, r1, [0, tone(c, -.36), .28, c, .62, tone(c, .55), .78, c, 1, tone(c, -.2)]); g.beginPath(); g.moveTo(x0, -r0); g.lineTo(x1, -r1); g.lineTo(x1, r1); g.lineTo(x0, r0); g.closePath(); g.fill(); };
        tube(-84, -58, 9, 9, '#8d5a34'); tube(-60, 4, 14, 15, '#e0a94e'); tube(2, 92, 19, 23, '#3f6fb8'); tube(88, 104, 27, 28, '#e8b559'); tube(-2, 8, 21, 21, '#f2c56a'); g.fillStyle = 'rgba(190,226,255,.9)'; g.beginPath(); g.ellipse(104, 0, 5, 23, 0, 0, TAU); g.fill(); g.restore(); api.ball(g, x, y + 6, 10, '#d9a452');
      }
      const SKYR = { x: BLEED.x, w: BLEED.w };
      function draw(g, view) {
        g.drawImage(sky, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        const op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; const ra = .1 + .06 * S(t * .5) + parade.amt * .42 + flash * .16; g.globalAlpha = clamp(ra, 0, 1); g.drawImage(river, SKYR.x, 0, SKYR.w, 620); g.globalAlpha = 1; g.globalCompositeOperation = op;
        // またたく星
        for (const m of micro) { const k = .4 + .42 * S(t * m.sp + m.ph) + m.b * .7; if (k < .06) continue; g.globalAlpha = Math.min(1, k); const s = m.s * (1 + m.b * .5); if (m.big) { const z = s * 1.7; g.drawImage(cross, m.x - z / 2, m.y - z / 2, z, z); } else g.drawImage(dots[m.c], m.x - s / 2, m.y - s / 2, s, s); } g.globalAlpha = 1;
        const moon = items.find(o => o.k === 'moon' && (o.mode === 'stuck' || o.mode === 'set')); if (moonL > .01) { const mx = moon ? moon.x : 1100, my = moon ? moon.y : 200; glow(g, mx, my, 820, '#6f95ff', .44 * moonL); glow(g, mx, my, 400, '#ffe6b0', .2 * moonL); }
        for (const a of far) { const b = 1 + S(t * 1.5 + a.born) * .03, vis = 1 - .94 * (a.hide || 0); g.globalAlpha = vis; glow(g, a.x, a.y, 74 * b, a.cols[0], .38); g.save(); g.translate(a.x, a.y + S(t * .8 + a.born) * 4); g.rotate(S(t * .6 + a.born) * .05); g.scale(1, b); g.globalAlpha = vis; g.drawImage(a.img, -FC / 2, -FC / 2, FC, FC); g.restore(); } g.globalAlpha = 1;
        for (const m of meteors) if (m.mini) drawMeteor(g, m);
        for (const o of items) if (o.mode === 'set' || (o.back && o.mode === 'stuck')) drawItem(g, o);
        for (const r of rings) { if (!r.flat) continue; const u = r.t / r.life; g.strokeStyle = alpha(r.c, .7 * (1 - u)); g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y, r.r * (.4 + u), r.r * .28 * (.4 + u), 0, 0, TAU); g.stroke(); }
        dust.draw(g);
        const born = animals.filter(a => a.mode === 'birth' || a.mode === 'leap'); for (const a of animals) if (!born.includes(a)) { if (parade.amt > .05 && a.mode === 'walk') { const q = a.x - 104, k = smooth(parade.amt * 1.2); drawAnimal(g, { ...a, warp: null, hop: null, sq: null, loop: 0, x: q, y: arch(q) + 4 - Math.abs(S(a.ph * 1.3)) * 12, sc: a.sc * .42 * k + .01, ph: a.ph * 1.3, f: 1, joy: 1, grow: 1 }, { reveal: 1, fill: 1, eye: 1, a: 1, node: 0, join: 1, halo: .3, thin: 9, warp: 0 }); } drawAnimal(g, a, { reveal: 1, fill: 1, eye: 1, a: 1, node: 1, join: 1, halo: .42 }); }
        for (const o of items) if (o.mode === 'stuck' && o.k !== 'star' && !o.back) drawItem(g, o);
        for (const a of born) if (a.ray > 0) drawRays(g, a);
        g.drawImage(ground, BLEED.x, 424, BLEED.w, 660);
        for (const w of windows) if (w.v > .02) { const f = w.v * (.9 + .1 * S(t * 3 + w.x)); g.globalAlpha = f; g.fillStyle = w.c; g.fillRect(w.x, w.y, w.w, w.h); if (w.big) { g.globalAlpha = f * .5; g.fillStyle = '#8a5a50'; g.fillRect(w.x + w.w / 2 - 1.5, w.y, 3, w.h); g.fillRect(w.x, w.y + w.h / 2 - 1.5, w.w, 3); } g.globalAlpha = 1; glow(g, w.x + w.w / 2, w.y + w.h / 2, w.big ? 54 : 26, '#ffcf70', .5 * f); }
        smoke.draw(g); const L = lookAt(); for (const f of town) if (f.here > 0) { const q = easeOut(f.here); shadow(g, f.x, f.y - 1, 26, 6, .35 * q); api.friend(g, f.k, { x: f.x, y: f.y + (1 - q) * 30 - Math.max(0, f.hop.v) * 34, s: .66 * q, lookX: (L[0] - f.x) / 300, lookY: -.85, joy: f.joy > 0 ? 1 : 0, arm: f.joy > 0 ? 1 : f.arm > 0 ? .8 : undefined, blink: (t + f.ph) % 4.4 < .13, t: t + f.ph, tilt: S(t * 1.1 + f.ph) * .03 }); }
        if (moonL > .02 || flash > .02 || parade.amt > .02) { g.globalCompositeOperation = 'lighter'; const la = .16 * moonL + .12 * flash + .1 * parade.amt; g.fillStyle = lin(g, 0, 540, 0, 700, [0, 'rgba(110,140,240,0)', 1, `rgba(110,140,240,${la})`]); g.fillRect(view.x, 540, view.w, 272); g.globalCompositeOperation = op; }
        // ここから山より手前
        // できあがりの下がき（ほのかに見える）
        for (const c of ghosts.concat(clusters)) if (c.show > .02) drawAnimal(g, { sp: c.sp, nodes: c.nodes, cols: [COL[c.stars[0].c]], x: c.x, y: c.y, sc: c.sc, f: c.f, ph: 0, m: 0, joy: 0, lx: 0, ly: 0 }, { reveal: smooth(c.show), fill: 0, warp: .46, a: (.34 + .1 * S(t * 4) + .4 * clamp(c.wait / c.need, 0, 1)) * c.show * (c.v === undefined ? 1 : clamp(c.v, 0, 1)), node: 0, join: 0 });
        drawLinks(g); for (const o of items) if (o.mode === 'stuck' && o.k === 'star' && !o.back) drawItem(g, o);
        for (const a of born) { const q = a.mode === 'leap' ? 9 : a.age; drawAnimal(g, a, { reveal: smooth(q / .8) * .999 + (q > .8 ? .01 : 0), fill: smooth((q - .55) / .8), eye: a.up, a: 1, node: 1, join: smooth(q / .9), halo: .3 + .5 * smooth(q / 1.4) }); }
        for (const m of meteors) if (!m.mini) drawMeteor(g, m);
        for (const r of rings) { if (r.flat) continue; const u = r.t / r.life, e = easeOut(u); g.globalCompositeOperation = 'lighter'; g.beginPath(); g.arc(r.x, r.y, r.r * (.2 + .8 * e), 0, TAU); g.strokeStyle = alpha(r.c, .22 * (1 - u)); g.lineWidth = Math.min(34, 5 + r.r * .13) * (1 - u * .5); g.stroke(); g.strokeStyle = alpha(r.c, .75 * (1 - u)); g.lineWidth = 3.2 * (1 - u) + .6; g.stroke(); g.globalCompositeOperation = op; }
        // 台紙とシール
        const sx = SH.x, sy = SH.y + sheetY.v + sheet.x; { shadow(g, sx + 6, sy + 16, SH.w * .56, SH.h * .66, .5, '#2a1230'); g.save(); g.translate(sx, sy); g.rotate(sheet.x * .0002); g.drawImage(sheetArt[sheet.art], -SH.w / 2 - 15, -SH.h / 2 - 15, SH.w + 30, SH.h + 30); for (const s of sheet.slots) { g.save(); g.translate(s.dx, s.dy); g.rotate(s.tilt); if (!s.st || s.st.mode !== 'sheet' || s.st.s > 1) g.drawImage(holes[s.k], -SZ / 2, -SZ / 2, SZ, SZ); if (s.st && s.st.mode === 'sheet') { g.globalAlpha = .26; g.drawImage(sil[s.k], -SZ / 2 + 2, -SZ / 2 + 5, SZ, SZ); } g.restore(); } g.restore(); }
        for (const o of items) if (o.mode === 'sheet') drawItem(g, o); for (const o of items) if (o.slot && (o.mode === 'unpeel' || o.mode === 'peel') && o !== held) drawItem(g, o);
        // カンテラ・望遠鏡・ぽろ
        const fl = 1 + S(t * 11) * .03 + S(t * 6.3) * .05 + lamp.v * .5; glow(g, 70, 918, 210 * fl, '#ffb957', .5); glow(g, 70, 922, 74 * fl, '#ffe9a8', .95); g.save(); g.translate(70, 948); g.scale(1 - lamp.v * .2, fl); g.fillStyle = '#fff6cf'; g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(17, -14, 0, 0); g.quadraticCurveTo(-17, -14, 0, -46); g.fill(); g.restore();
        drawScope(g); const pj = joy > 0 ? Math.min(1, joy * 2) : 0, peek = !pj && look.w <= 0 && (t % 9) < 5.2 ? smooth(Math.min((t % 9) * 2, (5.2 - t % 9) * 2)) : 0;
        api.buddy(g, { x: 1292 - peek * 26, y: 940 - Math.max(0, poro.v) * 26, s: 1.12, lookX: peek ? -1 : (L[0] - 1292) / 420, lookY: peek ? 0 : clamp((L[1] - 850) / 420, -1, .3), joy: pj, blink: t % 3.9 < .13, tilt: -peek * .13 + poro.v * .06, t });
        for (const o of items) if (o.mode === 'poro' || o.mode === 'drop') drawItem(g, o);
        for (const o of items) if (o !== held && (o.mode === 'fly' || o.mode === 'back' || o.mode === 'carry' || ((o.mode === 'peel' || o.mode === 'unpeel') && !o.slot))) drawItem(g, o); motes.draw(g); if (held) drawItem(g, held);
      }

      /* ================= 指 ================= */
      function down(p) {
        touching = true; fx = p.x; fy = p.y; stroke = moved = plucks = skyTap = 0; pet = null; topX = p.x; topY = p.y; let best = null, bd = 1; for (const o of items) { if (o.mode !== 'sheet' && o.mode !== 'stuck' && o.mode !== 'poro' && o.mode !== 'unpeel') continue; if (o.fuse !== undefined && o.mode === 'stuck') continue; if (sheet.mode !== 'idle' && o.mode === 'sheet') continue; const d = Math.hypot(p.x - o.x, p.y - o.y) / (o.mode === 'sheet' ? 88 : o.mode === 'poro' ? 44 : 82); if (d < bd) { bd = d; best = o; } }
        motes.add({ x: p.x, y: p.y, r: 34, kind: 'ring', color: 'rgba(255,255,255,.85)', life: .4 });
        if (best) { const w = best.mode === 'poro'; if (w) { best.poro = 0; best.mode = 'stuck'; } grab(best, p); return; }
        look.x = p.x; look.y = p.y; look.w = 1.8;
        if (overSheet(p.x, p.y)) { sheetY.kick(50); sfx.fx('rub', { vol: .5 }); return; }
        if (Math.abs(p.x - 1292) < 74 && p.y > 806 && p.y < 962) { poro.kick(7); joy = 1.3; sfx.fx('giggle'); return; }
        if (Math.abs(p.x - 1160) < 88 && p.y > 790) { scope.kick(range(-9, 9)); sfx.fx('snap', { vol: .5 }); motes.add({ x: 1160 + Math.cos(scope.v) * 104, y: 884 + Math.sin(scope.v) * 104, r: 22, kind: 'spark', color: '#cfe8ff', life: .7 }); return; }
        if (p.x < 150 && p.y > 800) { lamp.kick(9); sfx.fx('pop', { vol: .5, deg: -3 }); for (let i = 0; i < 5; i++) motes.add({ x: 70 + range(-14, 14), y: 900, vx: range(-30, 30), vy: range(-120, -50), r: range(4, 8), kind: 'spark', color: '#ffcf70', life: range(.6, 1.1) }); return; }
        for (const f of town) if (f.here > .5 && Math.abs(p.x - f.x) < 56 && p.y > f.y - 104 && p.y < f.y + 22) { f.hop.kick(7); f.joy = 1.4; sfx.fx('giggle', { deg: 2 }); return; }
        if (p.y > 806) { sfx.fx('thud', { vol: .5, deg: 3 }); sheetY.kick(24); for (let i = 0; i < 4; i++) motes.add({ x: p.x, y: p.y, vx: range(-70, 70), vy: range(-90, -20), g: 200, r: range(3, 5), color: '#ffd9a0', life: .5 }); return; }
        let hit = null; for (const a of animals) if (Math.hypot(p.x - a.x, p.y - a.y) < 105 * a.sc / .6 + 16 && a.mode !== 'leave') hit = a; if (hit) { pet = hit; hit.hop.kick(8); hit.sq.kick(4); hit.joy = 1.6; hit.zz = 0; hit.rest = range(8, 14); hit.lk = 2; hit.taps = (hit.taps || 0) + 1; if (hit.taps % 3 === 0) { hit.loop = .01; hit.lw = 0; } sfx.note('flute', hit.born % 5 + hit.taps % 3, { vol: .13 }); sfx.fx('giggle', { vol: .7, deg: hit.name === 'elephant' || hit.name === 'whale' ? -5 : 2 }); for (let i = 0; i < 9; i++) shed(hit); return; }
        if (p.y > 610) { let n = 0; for (const w of windows) if (Math.hypot(w.x - p.x, w.y - p.y) < 110) { w.on = n++ === 0 && w.on ? 0 : 1; w.v = w.on ? 1.3 : w.v; } sfx.note('wood', Math.round(p.x / 150), { vol: .13 }); burst(p.x, p.y, '#ffcf70', 5, 120); return; }
        skyTap = 1; stir(p.x, p.y, p.x, p.y, 1.6); ring(p.x, p.y, '#9fb8ff', 130, .8); ring(p.x, p.y, '#ffffff', 74, .5); sfx.note('musicbox', clamp(Math.round((640 - p.y) / 70), 0, 9), { vol: .1 }); // 空: 水面のようにゆれる（星は出ない）
      }
      function move(p) {
        fx = p.x; fy = p.y; moved += Math.hypot(p.x - p.px, p.y - p.py); if (p.y < topY) { topX = p.x; topY = p.y; } if (held) { if (held.mode === 'carry' && p.y < SKYB + 40) stir(p.px, p.py, p.x, p.y, .28); return; }
        const d = Math.hypot(p.x - p.px, p.y - p.py); if (d < 1) return; look.x = p.x; look.y = p.y; look.w = 1.2;
        if (!(pet && Math.hypot(p.x - pet.x, p.y - pet.y) < 150)) stroke += d; if (stroke > 150 && !calling) callOne(p); // なぞると、いちばん近いシールがはがれて、指についてくる
        if (p.y < 620) { stir(p.px, p.py, p.x, p.y, .42); if (dust.n < 90) for (let i = 0, n = Math.min(4, 1 + Math.floor(d / 46)); i < n; i++) { const u = rand(); dust.add({ x: lerp(p.px, p.x, u) + range(-16, 16), y: lerp(p.py, p.y, u) + range(-16, 16), vy: 10, r: range(6, 13), kind: 'glow', color: pick(['#5f7dff', '#8a6bff', '#5fa8ff']), life: range(.5, 1.1), fade: .8 }); } }
        for (const l of links) { const a = l.a, b = l.b, s = (x, y) => (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x), k = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / ((b.x - a.x) ** 2 + (b.y - a.y) ** 2); if (k > 0 && k < 1 && s(p.px, p.py) * s(p.x, p.y) < 0) { if (plucks++ < 2) stroke -= 120; l.vib = 1.6; sfx.note('pluck', Math.round((620 - (a.y + b.y) / 2) / 60) + 2, { vol: .14 }); a.sq.kick(2.4); b.sq.kick(2.4); } }
        for (const a of animals) if (a.mode === 'walk' && a.joy < .4 && Math.hypot(p.x - a.x, p.y - a.y) < 80) { a.joy = 1.2; a.hop.kick(5); sfx.note('flute', a.born % 5 + 2, { vol: .09 }); }
      }
      function up(p) {
        touching = false; if (calling) { if (calling.mode === 'peel') calling.auto = place(calling, p.x, p.y - LIFT * .5); calling = null; }
        else if (!held && skyTap && moved < 26) { const st = nearest(p.x); if (st && ready()) { skyTaps++; if (skyTaps >= 3) { skyTaps = 0; send(st, settle(st, p.x, p.y)); } else { st.wind = 22 + skyTaps * 12; st.u = -PI / 2 + clamp((p.x - st.x) / 500, -.7, .7); st.sq.kick(3.4); } } } // 空を3回つつくと、よばれたシールが飛んでくる
        if (held) { const st = held; fx = p.x; fy = p.y; letGo(st, p); if (held === st) held = null; } if (p.cancelled) save(); }
      function state() { const c = clusters[0]; return { t: +t.toFixed(1), sheet: sheet.slots.filter(s => s.st).length, sheets: sheet.n, stuck: stuckN, links: links.length, forming: c ? c.name : '', formed: births, animals: animals.map(a => a.name).join(), walk: animals.reduce((s, a) => s + Math.round(a.x), 0), far: far.length, parade: parade.on ? parade.n : 0, held: held ? held.k + ':' + held.mode : '', moon: +moonL.toFixed(2), lights: windows.reduce((s, w) => s + w.on, 0), twinkle: +S(t * .7).toFixed(3) }; }
      if (old) recall();
      return { update, draw, down, move, up, hint, state };
    },
    thumb(g, t, k) { // 星のシールが貼られ、線がつながり、うさぎになる
      const u = t % 6, B = SPECIES.bunny; g.fillStyle = lin(g, 0, 0, 0, 210, [0, '#0f1650', .55, '#2f3f9c', 1, '#8a74c4']); g.fillRect(0, 0, 300, 210); k.glow(g, 60, 60, 150, '#7a6cff', .45);
      g.fillStyle = '#e8eeff'; for (let i = 0; i < 6; i++) { const s = 2.5 + 1.5 * S(t * 2.4 + i * 2); g.fillRect((i * 89 + 24) % 292, (i * 47 + 16) % 150, s, s); }
      g.fillStyle = '#27317c'; g.beginPath(); g.moveTo(0, 210); g.lineTo(0, 178); g.quadraticCurveTo(150, 150, 300, 182); g.lineTo(300, 210); g.fill();
      g.save(); g.translate(150, 130 + S(t * 2.2) * 2); g.scale(.66, .66); const z = 1 - k.smooth((u - 5.5) / .5), f = k.smooth((u - 1.9) / .4) * z; g.lineJoin = 'round';
      if (!THB) { THB = new Path2D(); for (const p of B.parts) if (p !== B.parts[5]) loop(THB, p.p, ident); THS = new Path2D(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, r = i % 2 ? .56 : 1; THS.lineTo(Math.cos(a) * r, Math.sin(a) * r); } THS.closePath(); }
      if (f > 0) { const h = 1 + .06 * S(Math.max(0, u - 2) * 7) * Math.exp(-(u - 2)), q = .3 + .7 * k.easeBack(f); g.save(); g.globalAlpha = Math.min(1, f * 4); g.scale(h * q, (2 - h) * q); k.glow(g, 0, -20, 190, '#ffd76a', .6); g.strokeStyle = '#fffbe0'; g.lineWidth = 10; g.stroke(THB); g.fillStyle = lin(g, -80, -120, 70, 80, [0, '#ffe27a', .4, '#ffc93a', .7, '#ff9fb8', 1, '#c79bff']); g.fill(THB); g.fillStyle = '#3a2a58'; g.beginPath(); g.ellipse(56, -42, 8, 11, 0, 0, TAU); g.fill(); g.restore(); }
      const P = [[54, -148], [92, -38], [34, 62], [-34, 66], [-90, 12]], n = Math.min(5, Math.floor(u / .34) + 1); g.globalAlpha = z; g.strokeStyle = 'rgba(255,250,214,.95)'; g.lineWidth = 4.5; g.beginPath(); for (let i = 0; i < n; i++) g.lineTo(P[i][0], P[i][1]); g.stroke();
      const c = 1 - f * .32; for (let i = 0; i < n; i++) { const r = 27 * c * Math.max(.1, k.easeBack((u - i * .34) / .3)); g.save(); g.translate(P[i][0], P[i][1]); g.scale(r, r); g.strokeStyle = '#fff'; g.lineWidth = 17 * c / r; g.stroke(THS); g.fillStyle = COL[i]; g.fill(THS); g.restore(); } g.restore();
    },
    gift(g, t, k) {
      g.save(); g.translate(0, -47); g.rotate(S(t * 1.6) * .05); const R = 46, a = -2.2, f = -R + 15 + S(t * 2.1) * 3.5, cut = () => { g.beginPath(); g.rect(f, -90, 180, 180); g.clip(); };
      g.save(); g.rotate(a); cut(); g.rotate(-a); paintSticker(g, k, 'star', COL[0], R, true); g.restore();
      g.save(); g.rotate(a); cut(); g.translate(2 * f, 0); g.scale(-1, 1); g.rotate(-a); paintBack(g, k, 'star', R); g.restore(); g.restore();
    },
  });
})();
