// へや09 毛糸でマフラーを編む: 編み棒を左右になぞると、一本の糸が編み目になって布が育つ。
(() => {
  /* ---- 色 ---- 0-5 かごの毛糸 / 6-13 にじ毛糸の色 / 14 ゆきあかりの毛糸 */
  const YARN = ['#f2527f', '#fff0d2', '#ffc02e', '#38c2a0', '#4a9af2', '#a878ec', '#ff6677', '#ff9445', '#ffd034', '#7ad158', '#35c6c4', '#519ff6', '#8c79f0', '#e57ce2', '#c4e4ff'];
  const RAINBOW = 100, N = 8, SW = 44, CX = 545, L = CX - N * SW / 2, R = CX + N * SW / 2, NY = 318, Y0 = NY + 15;
  const VOICE = ['marimba', 'flute', 'musicbox', 'pluck', 'marimba', 'musicbox'];
  const WIN = { x: 834, y: 88, w: 492, h: 520 };

  /* ---- 編み目1つ（V字の2枚の葉） 中心が原点、ます目 44×40 ---- */
  function legPath(g, side, grow) {
    const n = 9, A = [], B = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = side * (14.6 - 9.6 * u + Math.sin(u * Math.PI) * 2.4), y = -25 + 50 * u, w = (10.4 + grow) * Math.pow(Math.sin(Math.PI * (.09 + .84 * u)), .58);
      const nx = 1, ny = side * .2; A.push([x - nx * w, y - ny * w]); B.push([x + nx * w, y + ny * w]);
    }
    g.beginPath(); g.moveTo((A[0][0] + B[0][0]) / 2, -29.5); for (const p of A) g.lineTo(p[0], p[1]); g.quadraticCurveTo(side * 4.6, 31, B[n][0], B[n][1]); for (let i = n; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath();
  }
  function paintStitch(g, k, c, seed) {
    const r = k.mulberry(seed), { tone, alpha } = k;
    g.fillStyle = tone(c, -.42); k.rr(g, -23, -21, 46, 43, 8); g.fill();
    for (const side of [-1, 1]) {
      g.strokeStyle = alpha(tone(c, .35), .5); g.lineWidth = .8; g.lineCap = 'round';
      for (let i = 0; i < 20; i++) { const u = r(), d = r() < .5 ? -1 : 1, x = side * (14.6 - 9.6 * u) + d * 9, y = -25 + 50 * u, a = (d > 0 ? 0 : Math.PI) + (r() - .5) * 2.2, l = 3.5 + r() * 4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .6, y + Math.sin(a) * l * .6 + 1, x + Math.cos(a + .6) * l, y + Math.sin(a + .6) * l); g.stroke(); }
      g.fillStyle = tone(c, -.34); g.save(); g.translate(1, 1.6); legPath(g, side, .8); g.fill(); g.restore();
      const x0 = side * 9.5, gr = g.createLinearGradient(x0 - 12, -8, x0 + 12, 6); gr.addColorStop(0, tone(c, side < 0 ? .34 : .2)); gr.addColorStop(.36, tone(c, .1)); gr.addColorStop(.74, c); gr.addColorStop(1, tone(c, side < 0 ? -.2 : -.27));
      g.save(); legPath(g, side, 0); g.fillStyle = gr; g.fill(); g.clip();
      for (let j = -1; j < 8; j++) { const y = -28 + j * 7.4; g.strokeStyle = alpha(tone(c, -.5), .24); g.lineWidth = 1.7; g.beginPath(); g.moveTo(x0 - 13, y + side * -2 + 7); g.quadraticCurveTo(x0, y + 5, x0 + 13, y + side * 2 - 2); g.stroke(); g.strokeStyle = alpha(tone(c, .72), .42); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0 - 13, y + side * -2 + 9.6); g.quadraticCurveTo(x0, y + 7.6, x0 + 13, y + side * 2 + .6); g.stroke(); }
      g.restore();
      g.strokeStyle = alpha('#ffffff', .3); g.lineWidth = 2.6; g.beginPath(); g.moveTo(side * 15 - 4.5, -17); g.quadraticCurveTo(side * 14.5 - 4.5, -4, side * 10 - 4, 6); g.stroke();
    }
  }
  // 編み棒にかかった輪
  function paintLoop(g, k, c) {
    const { tone, alpha } = k; g.lineCap = 'round';
    const p = () => { g.beginPath(); g.moveTo(-10, 21); g.bezierCurveTo(-15, 2, -10, -17, 1, -17); g.bezierCurveTo(12, -17, 14, -2, 9, 21); };
    g.strokeStyle = tone(c, -.36); g.lineWidth = 10.5; p(); g.stroke(); g.strokeStyle = c; g.lineWidth = 8; p(); g.stroke();
    g.save(); g.setLineDash([2.6, 3.4]); g.strokeStyle = alpha(tone(c, .7), .38); g.lineWidth = 6.8; p(); g.stroke(); g.lineDashOffset = 3; g.strokeStyle = alpha(tone(c, -.5), .2); p(); g.stroke(); g.restore(); g.strokeStyle = alpha('#ffffff', .4); g.lineWidth = 2; g.beginPath(); g.arc(-1, -5, 12.5, -2.7, -1.6); g.stroke();
  }
  // まだ編んでいない所の、ゆるい糸のわたし
  function paintLoose(g, k, c) {
    const { tone, alpha } = k; g.lineCap = 'round';
    for (const d of [-1, 1]) { const p = () => { g.beginPath(); g.moveTo(d * 9, -22); g.bezierCurveTo(d * 4, -8, d * 12, 6, d * 5, 24); }; g.strokeStyle = tone(c, -.4); g.lineWidth = 7.4; p(); g.stroke(); g.strokeStyle = tone(c, -.08); g.lineWidth = 5.4; p(); g.stroke(); g.save(); g.setLineDash([2.4, 3.8]); g.strokeStyle = alpha(tone(c, .6), .5); g.lineWidth = 4; p(); g.stroke(); g.restore(); }
  }
  // 毛糸玉。巻いた糸（回る絵）と光（回らない絵）を分ける
  function paintWraps(g, k, cols, r, seed) {
    const rnd = k.mulberry(seed), { tone, alpha } = k; g.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const a = rnd() * 6.283, l = 3 + rnd() * 6; g.strokeStyle = alpha(tone(cols[i % cols.length], .3), .5); g.lineWidth = .9; g.beginPath(); g.moveTo(Math.cos(a) * (r - 2), Math.sin(a) * (r - 2)); g.quadraticCurveTo(Math.cos(a) * (r + l * .7), Math.sin(a) * (r + l * .7), Math.cos(a + .12) * (r + l * .8), Math.sin(a + .12) * (r + l * .8)); g.stroke(); }
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.fillStyle = tone(cols[0], -.4); g.fillRect(-r - 2, -r - 2, r * 2 + 4, r * 2 + 4);
    const G = [[.3, 6, 0], [1.45, 5, .1], [2.5, 5, -.12], [.75, 3, .26], [1.95, 2, -.3]]; let q = 0;
    for (const [a, n, off] of G) { g.save(); g.rotate(a); for (let i = -n; i <= n; i++) { const y = off * r + i * r * .165, c = cols[(q++) % cols.length], b = r * (.24 + Math.abs(i) * .015) * (i < 0 ? -1 : 1) * Math.min(1, Math.abs(i) * .6 + .2), P = () => { g.beginPath(); g.moveTo(-r * 1.05, y); g.quadraticCurveTo(0, y + b, r * 1.05, y); }; g.strokeStyle = tone(c, -.38); g.lineWidth = r * .185; P(); g.stroke(); g.strokeStyle = tone(c, .02); g.lineWidth = r * .14; P(); g.stroke(); g.save(); g.setLineDash([r * .055, r * .085]); g.strokeStyle = alpha(tone(c, .65), .5); g.lineWidth = r * .1; P(); g.stroke(); g.restore(); } g.restore(); }
    g.restore();
  }
  function paintBallShade(g, r) {
    const a = g.createRadialGradient(-r * .4, -r * .45, r * .05, 0, 0, r * 1.04); a.addColorStop(0, 'rgba(255,250,225,.5)'); a.addColorStop(.35, 'rgba(255,245,215,.12)'); a.addColorStop(.62, 'rgba(80,30,80,.06)'); a.addColorStop(1, 'rgba(70,20,75,.5)');
    g.fillStyle = a; g.beginPath(); g.arc(0, 0, r + 1, 0, 7); g.fill();
  }

  /* ---- きりん（この部屋だけの主役）。足もと原点、背は約 190×s ---- */
  const bendX = (y, b) => y > -44 ? 0 : b * Math.pow((-y - 44) / 90, 2) * 26;
  function giraffe(g, k, o) {
    const { tone, alpha, mix, clamp } = k, s = o.s, C = mix('#ffcf6d', '#b9c9ea', (o.cold || 0) * .5), P = mix('#dd8a45', '#93a0cf', (o.cold || 0) * .5), joy = clamp(o.joy || 0, 0, 1), t = o.t || 0, st = o.step || 0, b = o.bend || 0, lx = clamp(o.lookX || 0, -1, 1), ly = clamp(o.lookY || 0, -1, 1);
    g.save(); g.scale(s, s); g.lineCap = 'round';
    const sh = (x, y, r, c) => { const q = g.createRadialGradient(x - r * .4, y - r * .5, r * .1, x, y, r * 1.15); q.addColorStop(0, tone(c, .5)); q.addColorStop(.5, c); q.addColorStop(1, tone(c, -.22)); return q; };
    g.strokeStyle = tone(C, -.14); g.lineWidth = 5; g.beginPath(); g.moveTo(24, -34); g.quadraticCurveTo(38, -30 + Math.sin(t * 3) * 3, 37 + Math.sin(t * 2.4) * 5, -14); g.stroke(); g.fillStyle = P; g.beginPath(); g.ellipse(37 + Math.sin(t * 2.4) * 5, -11, 5, 7, 0, 0, 7); g.fill();
    for (const [x, d, f] of [[-15, -1, .16], [15, 1, .16], [-9, 1, 0], [9, -1, 0]]) { const up = Math.max(0, d * st) * 9; g.fillStyle = tone(C, -f); k.rr(g, x - 6.5, -26 - up, 13, 24, 6); g.fill(); g.fillStyle = tone(P, -.2 - f * .5); g.beginPath(); g.ellipse(x, -3.5 - up, 8.5, 5.2, 0, 0, 7); g.fill(); }
    g.fillStyle = sh(-4, -38, 27, C); g.beginPath(); g.ellipse(0, -36, 27, 21, 0, 0, 7); g.fill();
    // 首
    const X = y => bendX(y, b); g.beginPath(); g.moveTo(-15, -40); for (let y = -50; y >= -146; y -= 8) g.lineTo(X(y) - 9 - Math.max(0, (y + 74) / 5), y); for (let y = -146; y <= -50; y += 8) g.lineTo(X(y) + 9 + Math.max(0, (y + 74) / 5), y); g.lineTo(15, -40); g.closePath();
    const ng = g.createLinearGradient(-13, 0, 15, 0); ng.addColorStop(0, tone(C, .34)); ng.addColorStop(.5, C); ng.addColorStop(1, tone(C, -.24)); g.fillStyle = ng; g.fill();
    g.fillStyle = P; for (const [x, y, a, c] of [[-13, -42, 7, 5], [3, -31, 8, 6], [16, -42, 6, 6], [-15, -28, 5, 5], [-3, -62, 5, 6], [5, -78, 4.5, 6], [-4, -95, 4, 6], [4, -112, 4, 5.5], [-3, -126, 3.5, 4.5]]) { g.beginPath(); g.ellipse(x + X(y), y, a, c, .4, 0, 7); g.fill(); }
    g.save(); g.translate(X(-150), -156); g.rotate(b * .3 + lx * .06 + Math.sin(t * 1.6) * .02);
    for (const d of [-1, 1]) { g.strokeStyle = tone(C, -.1); g.lineWidth = 5; g.beginPath(); g.moveTo(d * 9, -18); g.lineTo(d * 11, -31); g.stroke(); g.fillStyle = tone(P, -.25); g.beginPath(); g.arc(d * 11, -33, 5, 0, 7); g.fill(); g.save(); g.scale(d, 1); g.translate(23, -10); g.rotate(-.15 + Math.sin(t * 2.1) * .08 - joy * .15); g.fillStyle = sh(10, 0, 14, C); g.beginPath(); g.ellipse(9, 0, 14, 7.5, 0, 0, 7); g.fill(); g.fillStyle = '#f7b3a0'; g.beginPath(); g.ellipse(9, 1, 8, 4, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = sh(-3, -3, 28, C); g.beginPath(); g.ellipse(0, 0, 27, 24, 0, 0, 7); g.fill(); g.fillStyle = P; g.beginPath(); g.ellipse(-7, -17, 6, 4, -.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(9, -18, 4, 3, .4, 0, 7); g.fill();
    const ex = lx * 4, ey = -2 + ly * 3; g.fillStyle = sh(ex - 2, 10, 18, mix('#fff0cf', '#dfe8f7', (o.cold || 0) * .5)); g.beginPath(); g.ellipse(ex, 13 + ly * 2, 17.5, 11.5, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(244,120,106,.42)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 21 + ex * .4, 7, 5.5, 4, 0, 0, 7); g.fill(); }
    g.fillStyle = '#a9684a'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(ex + d * 5.5, 9 + ly * 2, 1.7, 1.3, 0, 0, 7); g.fill(); }
    g.fillStyle = g.strokeStyle = '#46303a'; g.lineWidth = 2.8;
    for (const d of [-1, 1]) { const x = d * 12.5 + ex; if (joy > .55) { g.beginPath(); g.arc(x, ey + 2, 5, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); } else if (o.blink) { g.beginPath(); g.moveTo(x - 4, ey); g.lineTo(x + 4, ey); g.stroke(); } else { g.fillStyle = '#46303a'; g.beginPath(); g.ellipse(x, ey, 4, 5.2, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.2, ey - 1.8, 1.6, 0, 7); g.fill(); } if (o.worry) { g.save(); g.globalAlpha *= o.worry; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x - d * 5, ey - 10.5); g.lineTo(x + d * 4, ey - 8); g.stroke(); g.restore(); } }
    if (joy > .55) { g.fillStyle = '#a8483f'; g.beginPath(); g.moveTo(ex - 7, 14); g.quadraticCurveTo(ex, 17, ex + 7, 14); g.quadraticCurveTo(ex + 4, 23, ex, 23); g.quadraticCurveTo(ex - 4, 23, ex - 7, 14); g.fill(); } else { g.strokeStyle = '#8a5344'; g.lineWidth = 2; g.beginPath(); if (o.worry > .5) g.arc(ex, 21, 3.4, 1.2 * Math.PI, 1.8 * Math.PI); else g.arc(ex, 13, 5, .25 * Math.PI, .75 * Math.PI); g.stroke(); }
    g.restore(); g.restore();
  }

  /* ---- 動物ごとの首と巻き方（s=1 の寸法） ---- */
  const BASE = { bunny: '#fbf0ea', bear: '#cf9460', cat: '#93aed0', fox: '#f2954e', pig: '#f9bcc3', frog: '#8fd16c', elephant: '#a8bbdd', mouse: '#cbbfd8', panda: '#fdfaf4', sheep: '#fff7ea', penguin: '#4b659a', duck: '#ffdc68' };
  // n=首を回る数 band=首での幅 tb=端の幅 t1,t2=端の長さ a1,a2=端の向き（真下から左へ） sag=3羽のあいだのたるみ
  const NK = { cy: -50, rx: 26, ry: 9, pitch: 5.8, n: 2, band: 12.5, tb: 13, t1: 24, t2: 31, a1: .1, a2: .72 };
  const GUEST = {
    bunny: { s: 2.9, need: 450, out: .92, neck: NK },
    trio: { s: 2.05, need: 500, out: .62, neck: { ...NK, cy: -50, rx: 86, ry: 11, pitch: 5, n: 1, band: 15, tb: 14.5, t1: 27, t2: 34, sag: 6 } },
    giraffe: { s: 2.35, need: 540, out: .82, neck: { ...NK, cy: -58, rx: 14.5, ry: 4.6, pitch: -12.4, n: 5, band: 15.5, tb: 13, t1: 25, t2: 36, a1: .5, a2: .95 } },
    elephant: { s: 3.7, need: 500, out: 1.18, neck: { ...NK, cy: -48, rx: 27.5, pitch: 5.2, band: 11.5, tb: 12, t1: 21, t2: 28 } },
  };
  for (const k of ['fox', 'bear', 'sheep', 'mouse', 'frog', 'panda', 'pig', 'duck']) GUEST[k] = { s: k === 'bear' ? 3.1 : k === 'mouse' ? 2.5 : 2.8, need: k === 'bear' ? 510 : k === 'mouse' ? 420 : 470, out: k === 'mouse' ? .74 : k === 'bear' ? 1 : .88, neck: k === 'mouse' ? { ...NK, cy: -51, n: 3, pitch: 5.4, band: 10, tb: 11.5, t2: 36 } : k === 'fox' ? { ...NK, cy: -47 } : NK };
  // 巻いたマフラーの道。z>0 が手前。mode 1=首 2=はじめの端 3=おわりの端
  const neckAt = (nk, f) => { const x = nk.rx * Math.sin(f), c = Math.cos(f); return [x, nk.cy + nk.ry * c + nk.pitch * (f + .5 * Math.PI) / 6.2832 + (nk.sag && c > 0 ? nk.sag * Math.min(1, c * 3) * (1 - Math.cos(x * .1102)) / 2 : 0)]; };
  const tailA = (nk, m, d, sw, wv) => (m === 2 ? nk.a1 : nk.a2) * (1 - d * .012) + sw * (.3 + d / 34) + wv; // 根もとから d の所の向き（0=真下、＋=左）
  function wornPath(nk, ds) {
    const P = [], f0 = -.5 * Math.PI, f1 = (nk.n * 2 - .2) * Math.PI, r1 = neckAt(nk, -.2 * Math.PI), r2 = neckAt(nk, f1);
    const tail = m => { const Q = [], rt = m === 2 ? r1 : r2, len = m === 2 ? nk.t1 : nk.t2, n = Math.max(2, Math.round(len / ds)), h = len / n, e = m === 2 ? -1 : 1; let [x, y] = rt; for (let i = 0; i < n; i++) { const a = tailA(nk, m, (i + .5) * h, 0, 0), sx = -Math.sin(a), sy = Math.cos(a); Q.push({ x: x + sx * h / 2, y: y + sy * h / 2, tx: e * sx, ty: e * sy, bx: -e * sy * nk.tb, by: e * sx * nk.tb, z: 1, m, d: (i + .5) * h }); x += sx * h; y += sy * h; } return Q; };
    const A = tail(2), B = tail(3); P.push(...A.slice().reverse());
    const df = ds / nk.rx; for (let f = f0; f <= f1; f += df) { const p = neckAt(nk, f), c = Math.cos(f); P.push({ x: p[0], y: p[1], tx: c, ty: (-nk.ry * Math.sin(f) + nk.pitch / 6.283) / nk.rx, bx: 0, by: nk.band, z: c, m: 1, d: 0 }); }
    P.push(...B); P.ds = ds; P.nk = nk; P.r = [r1, r2]; P.n = [A.length, B.length]; return P;
  }

  TOYBOX.room({
    id: '09', slug: 'amimono', accent: '#d96a8b',
    create(api) {
      const { W, H, BLEED, TAU, clamp, lerp, smooth, easeOut, easeBack, mix, alpha, tone, rr, glow, shadow, ball, block, texture, sfx } = api;
      const VX0 = BLEED.x, VW = BLEED.w;

      /* ================= 焼いておく絵 ================= */
      const stitch = YARN.map((c, i) => api.layer(64, 68, g => { g.translate(32, 34); paintStitch(g, api, c, 31 + i * 7); }, 1.5));
      const loop = YARN.map(c => api.layer(44, 50, g => { g.translate(22, 23); paintLoop(g, api, c); }, 1.5));
      const loose = YARN.map(c => api.layer(40, 56, g => { g.translate(20, 28); paintLoose(g, api, c); }, 1.2));
      const roll = api.layer(100, 20, g => { const q = g.createLinearGradient(0, 0, 100, 0); q.addColorStop(0, 'rgba(90,24,80,.3)'); q.addColorStop(.12, 'rgba(90,24,80,.04)'); q.addColorStop(.34, 'rgba(255,250,232,.3)'); q.addColorStop(.6, 'rgba(255,248,226,0)'); q.addColorStop(.86, 'rgba(90,24,80,.12)'); q.addColorStop(1, 'rgba(90,24,80,.42)'); g.fillStyle = q; g.fillRect(0, 0, 100, 20); }, 1), strip = YARN.map((c, i) => api.layer(108, 30, g => { g.fillStyle = tone(c, -.2); rr(g, 3, 4, 102, 22, 3); g.fill(); for (let k = 0; k < 5; k++) g.drawImage(stitch[i], 54 + (k - 2) * 20.4 - 15.2, 15 - 16.5, 30.4, 33); g.fillStyle = alpha(tone(c, .2), .22); g.fillRect(3, 3, 102, 24); }, 1.5));
      const pom = YARN.map((c, i) => api.layer(48, 48, g => { g.translate(24, 24); const q = api.mulberry(60 + i); g.lineCap = 'round'; for (let k = 0; k < 150; k++) { const a = q() * TAU, d = Math.sqrt(q()) * 17, z = (Math.cos(a) * -.5 + Math.sin(a) * -.7) * d / 17; g.strokeStyle = tone(c, clamp(z * .5 + (q() - .5) * .22, -.4, .6)); g.lineWidth = 2.4; g.beginPath(); g.moveTo(Math.cos(a) * d * .7, Math.sin(a) * d * .7); g.lineTo(Math.cos(a + (q() - .5) * .5) * (d + 4), Math.sin(a + (q() - .5) * .5) * (d + 4)); g.stroke(); } }, 1));
      const BALLS = [0, 1, 2, 3, 4, 5, RAINBOW, 14], RB = [6, 7, 8, 9, 10, 11, 12, 13];
      const wraps = BALLS.map((id, i) => api.layer(120, 120, g => { g.translate(60, 60); paintWraps(g, api, id === RAINBOW ? RB.map(q => YARN[q]) : id === 14 ? ['#c4e4ff', '#ffffff', '#a9cdf8'] : [YARN[id]], 50, 5 + i * 3); }, 1.4));
      const ballShade = api.layer(120, 120, g => { g.translate(60, 60); paintBallShade(g, 50); }, 1);
      const mkNeedle = (w, knob) => api.layer(w + 40, 60, g => { // 先が左 (16,31)、玉が右
        const c = g.createLinearGradient(0, 20, 0, 42); c.addColorStop(0, '#ffe3b0'); c.addColorStop(.35, '#efb26a'); c.addColorStop(.75, '#c97f3f'); c.addColorStop(1, '#8f5328');
        g.beginPath(); g.moveTo(16, 31); g.quadraticCurveTo(34, 20.5, 60, 20); g.lineTo(w, 19); g.lineTo(w, 42); g.lineTo(60, 41); g.quadraticCurveTo(34, 41, 16, 31); g.fillStyle = c; g.fill();
        g.save(); g.clip(); texture(g, 'wood', 0, 10, w + 40, 40, .9); g.restore(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(46, 25); g.lineTo(w - 14, 24); g.stroke();
        ball(g, w + 12, 30, 24, knob); g.fillStyle = '#ffd98f'; rr(g, w - 16, 16, 9, 29, 4); g.fill();
      }, 1.5), needle = mkNeedle(300, '#38b8a0'), rodImg = mkNeedle(500, '#ffb938');

      const flk = api.layer(12, 12, g => { const q = g.createRadialGradient(6, 6, 0, 6, 6, 6); q.addColorStop(0, '#ffffff'); q.addColorStop(.6, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 12, 12); }, 1.5);
      const houses = ['#c4705a', '#5f86b8', '#c79a4c'].map((c, i) => api.layer(100, 96, g => { // 町の家（足もと 50,90）
        g.translate(50, 90); shadow(g, 6, 0, 40, 6, .3, '#26407f'); block(g, 12, -72, 11, 26, 2, tone(c, -.2), { lip: 2 }); block(g, -28, -40, 56, 41, 4, c, { lip: 2 }); g.fillStyle = tone(c, -.3); g.beginPath(); g.moveTo(-28, -38); g.lineTo(0, -66); g.lineTo(28, -38); g.fill();
        g.fillStyle = '#f2f7ff'; g.beginPath(); g.moveTo(-38, -34); g.quadraticCurveTo(-20, -52, 0, -74); g.quadraticCurveTo(20, -52, 38, -34); g.quadraticCurveTo(20, -42, 0, -56); g.quadraticCurveTo(-20, -42, -38, -34); g.fill(); g.fillStyle = 'rgba(120,150,220,.3)'; g.beginPath(); g.moveTo(2, -73); g.quadraticCurveTo(20, -52, 38, -34); g.quadraticCurveTo(22, -44, 6, -56); g.fill();
        g.fillStyle = '#ffdf86'; rr(g, -20, -30, 14, 13, 3); g.fill(); rr(g, i === 1 ? -4 : 5, -30, 14, 30, 5); g.fill(); g.beginPath(); g.arc(0, -46, 5, 0, 7); g.fill(); g.strokeStyle = tone(c, -.35); g.lineWidth = 1.6; g.beginPath(); g.moveTo(-13, -30); g.lineTo(-13, -17); g.moveTo(-20, -23.5); g.lineTo(-6, -23.5); g.stroke();
      }, 1.3));
      const lace = api.layer(180, 180, g => { // レース編みの雪の結晶
        g.translate(90, 90); g.lineCap = 'round'; g.lineJoin = 'round'; const arm = () => { g.beginPath(); for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * TAU / 6); g.moveTo(0, 0); g.lineTo(0, -66); for (const [y, l] of [[-30, 15], [-48, 19]]) { g.moveTo(-l, y - l * .7); g.lineTo(0, y); g.lineTo(l, y - l * .7); } g.moveTo(7, -74); g.arc(0, -74, 7, 0, TAU); for (const d of [-1, 1]) { g.moveTo(d * 23 + 5, -65); g.arc(d * 23, -65, 5, 0, TAU); } g.restore(); g.save(); g.rotate((i + .5) * TAU / 6); g.moveTo(15, -30); g.quadraticCurveTo(0, -56, -15, -30); g.moveTo(5, -48); g.arc(0, -48, 5, 0, TAU); g.restore(); } g.moveTo(26, 0); g.arc(0, 0, 26, 0, TAU); g.moveTo(11, 0); g.arc(0, 0, 11, 0, TAU); };
        g.strokeStyle = 'rgba(70,90,170,.35)'; g.lineWidth = 9; g.save(); g.translate(2, 3); arm(); g.stroke(); g.restore(); g.strokeStyle = '#e3edff'; g.lineWidth = 6.4; arm(); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 3.4; arm(); g.stroke(); g.save(); g.setLineDash([2, 4]); g.strokeStyle = 'rgba(120,150,225,.5)'; g.lineWidth = 4.6; arm(); g.stroke(); g.restore();
      }, 1.3);
      const FLOOR = 716;
      const wall = api.layer(VW, BLEED.h, g => {
        g.translate(-BLEED.x, -BLEED.y); const r = api.mulberry(77);
        // 丸太の板かべ
        const w = g.createLinearGradient(-60, 0, 1400, 0); w.addColorStop(0, '#c67c45'); w.addColorStop(.32, '#a9633f'); w.addColorStop(.62, '#8b4f40'); w.addColorStop(1, '#6d3f44'); g.fillStyle = w; g.fillRect(BLEED.x, BLEED.y, VW, FLOOR + 80);
        for (let y = -40, i = 0; y < FLOOR; y += 63, i++) {
          g.fillStyle = `rgba(${i % 2 ? '255,205,150' : '60,20,40'},${.05 + r() * .05})`; g.fillRect(VX0, y, VW, 63);
          const s = g.createLinearGradient(0, y, 0, y + 63); s.addColorStop(0, 'rgba(255,226,180,.26)'); s.addColorStop(.16, 'rgba(255,226,180,.07)'); s.addColorStop(.75, 'rgba(60,20,50,.03)'); s.addColorStop(1, 'rgba(50,16,45,.34)'); g.fillStyle = s; g.fillRect(VX0, y, VW, 63);
          for (let x = VX0 + r() * 300; x < VX0 + VW; x += 330 + r() * 260) { g.fillStyle = 'rgba(50,16,40,.35)'; g.fillRect(x, y + 2, 3, 60); g.fillStyle = 'rgba(255,220,170,.2)'; g.fillRect(x + 3, y + 2, 2, 60); for (const q of [-12, 16]) { g.fillStyle = 'rgba(50,16,40,.4)'; g.beginPath(); g.arc(x + q, y + 32, 3, 0, 7); g.fill(); } }
          for (let q = 0; q < 3; q++) { const x = VX0 + r() * VW, yy = y + 18 + r() * 28; g.strokeStyle = 'rgba(60,20,35,.22)'; for (let k = 1; k < 4; k++) { g.lineWidth = 1.6; g.beginPath(); g.ellipse(x, yy, 6 * k, 2.6 * k, 0, 0, 7); g.stroke(); } }
        }
        texture(g, 'wood', VX0, BLEED.y, VW, FLOOR + 80, .75);
        // 編み物のうしろの、あかりのたまり
        const h = g.createRadialGradient(CX, 480, 40, CX, 500, 430); h.addColorStop(0, 'rgba(255,196,120,.34)'); h.addColorStop(.5, 'rgba(255,170,100,.14)'); h.addColorStop(1, 'rgba(255,160,90,0)'); g.fillStyle = h; g.fillRect(60, 40, 960, 900);
        // 床
        const f = g.createLinearGradient(0, FLOOR, 0, 1090); f.addColorStop(0, '#8e5138'); f.addColorStop(.3, '#b26b42'); f.addColorStop(1, '#8a4a38'); g.fillStyle = f; g.fillRect(VX0, FLOOR, VW, 400);
        g.save(); g.beginPath(); g.rect(VX0, FLOOR, VW, 400); g.clip();
        for (let i = -26; i <= 26; i++) { const xt = 640 + i * 78, xb = 640 + i * 128; g.fillStyle = i % 2 ? 'rgba(255,205,150,.09)' : 'rgba(70,24,40,.07)'; g.beginPath(); g.moveTo(xt, FLOOR); g.lineTo(xt + 78, FLOOR); g.lineTo(xb + 128, 1090); g.lineTo(xb, 1090); g.fill(); g.strokeStyle = 'rgba(60,20,36,.4)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(xt, FLOOR); g.lineTo(xb, 1090); g.stroke(); g.strokeStyle = 'rgba(255,215,165,.2)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(xt + 3, FLOOR); g.lineTo(xb + 4, 1090); g.stroke(); const yj = FLOOR + 40 + ((i * 97) % 9 + 9) % 9 * 34, u = (yj - FLOOR) / 374; g.strokeStyle = 'rgba(60,20,36,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(lerp(xt, xb, u), yj); g.lineTo(lerp(xt + 78, xb + 128, u), yj); g.stroke(); }
        texture(g, 'wood', VX0, FLOOR, VW, 400, .8); g.restore();
        const d = g.createLinearGradient(0, FLOOR, 0, FLOOR + 60); d.addColorStop(0, 'rgba(50,14,40,.45)'); d.addColorStop(1, 'rgba(50,14,40,0)'); g.fillStyle = d; g.fillRect(VX0, FLOOR, VW, 60);
        block(g, VX0 - 10, FLOOR - 24, VW + 20, 28, 5, '#a8643f', { lip: 4 });
        // 窓からの月あかり（床）
        g.save(); g.globalCompositeOperation = 'lighter'; const m = g.createLinearGradient(1080, FLOOR, 1000, 1040); m.addColorStop(0, 'rgba(90,130,230,.20)'); m.addColorStop(1, 'rgba(90,130,230,0)'); g.fillStyle = m; for (const [a, b] of [[870, 1060], [1090, 1290]]) { g.beginPath(); g.moveTo(a, FLOOR + 6); g.lineTo(b, FLOOR + 6); g.lineTo(b - 40, 1060); g.lineTo(a - 110, 1060); g.fill(); } g.restore();
        // 丸いじゅうたん（あみこみの輪）
        shadow(g, 700, 934, 620, 128, .5);
        const RC = ['#b94a63', '#f2dcb6', '#3e5a8c', '#f2dcb6', '#cf6a6a', '#f0b765', '#3e5a8c', '#f2dcb6', '#b94a63']; let q = 0;
        for (let k = 0; k < 9; k++) { const rx = 570 - k * 60, ry = 116 - k * 12.2; g.fillStyle = tone(RC[k], -.3); g.beginPath(); g.ellipse(700, 929, rx, ry, 0, 0, 7); g.fill(); const c = g.createLinearGradient(140, 830, 1260, 1040); c.addColorStop(0, tone(RC[k], .2)); c.addColorStop(.5, RC[k]); c.addColorStop(1, tone(RC[k], -.3)); g.fillStyle = c; g.beginPath(); g.ellipse(700, 926, rx, ry, 0, 0, 7); g.fill();
          for (let j = 0; j < 2; j++) { const ox = rx - 14 - j * 28, oy = ry - 3 - j * 5.8; if (ox < 10 || oy < 3) continue; g.save(); g.setLineDash([11, 8]); g.lineDashOffset = q++ * 7; g.lineCap = 'round'; g.strokeStyle = alpha(tone(RC[k], -.45), .5); g.lineWidth = 6.5; g.beginPath(); g.ellipse(700, 927.5, ox, oy, 0, 0, 7); g.stroke(); g.strokeStyle = alpha(tone(RC[k], .5), .6); g.lineWidth = 3.6; g.beginPath(); g.ellipse(700, 925.6, ox, oy, 0, 0, 7); g.stroke(); g.restore(); } }
        // だんろ
        g.save(); const S = ['#cfae94', '#bd9684', '#dcc0a2', '#b08a80', '#c9a58c'];
        shadow(g, 90, 812, 300, 44, .5);
        const stones = (x0, x1, y0, y1, hh) => { g.fillStyle = '#7d5650'; g.fillRect(x0, y0, x1 - x0, y1 - y0); for (let y = y0, i = 0; y < y1 - 4; y += hh, i++) for (let x = x0 - (i % 2) * 34; x < x1;) { const ww = 58 + r() * 40, a = Math.max(x, x0) + 2, b = Math.min(x + ww, x1) - 2; if (b - a > 14) block(g, a, y + 2, b - a, hh - 5, 13, tone(S[Math.floor(r() * 5)], (r() - .5) * .16), { lip: 3 }); x += ww; } };
        stones(-96, 236, -60, 350, 46); stones(-122, 262, 384, 790, 45);
        const cs = g.createLinearGradient(-120, 0, 262, 0); cs.addColorStop(0, 'rgba(60,20,50,.4)'); cs.addColorStop(.4, 'rgba(60,20,50,0)'); cs.addColorStop(.8, 'rgba(60,20,50,.05)'); cs.addColorStop(1, 'rgba(60,20,50,.38)'); g.fillStyle = cs; g.fillRect(-122, -60, 384, 850); texture(g, 'stone', -122, -60, 384, 850, .9);
        // たき口
        const arch = o => { g.beginPath(); g.moveTo(-48 - o, 776); g.lineTo(-48 - o, 560); g.bezierCurveTo(-48 - o, 452 - o, 188 + o, 452 - o, 188 + o, 560); g.lineTo(188 + o, 776); g.closePath(); };
        arch(24); g.fillStyle = '#8c5148'; g.fill(); for (let i = 0; i < 13; i++) { const a = Math.PI * (1 + i / 12), x = 70 + Math.cos(a) * 131, y = 560 + Math.sin(a) * 92; g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2); block(g, -14, -14, 28, 27, 6, i % 2 ? '#d9836a' : '#c96d5b', { lip: 2 }); g.restore(); } for (const x of [-73, 188]) for (let y = 572; y < 770; y += 29) block(g, x, y, 24, 26, 6, (y / 29 | 0) % 2 ? '#d9836a' : '#c96d5b', { lip: 2 });
        arch(0); const fb = g.createRadialGradient(70, 740, 20, 70, 700, 210); fb.addColorStop(0, '#c4501f'); fb.addColorStop(.4, '#7a2b1c'); fb.addColorStop(1, '#2f1420'); g.fillStyle = fb; g.fill(); g.save(); g.clip(); for (let y = 480, i = 0; y < 780; y += 26, i++) for (let x = -60 - (i % 2) * 24; x < 200; x += 48) { g.strokeStyle = 'rgba(20,6,16,.4)'; g.lineWidth = 3; rr(g, x, y, 47, 25, 3); g.stroke(); } g.restore();
        block(g, -136, 768, 412, 40, 10, '#c9a48e', { lip: 9 }); texture(g, 'stone', -136, 768, 412, 40, .8);
        // だんろの棚と小物
        shadow(g, 80, 402, 200, 22, .55); block(g, -140, 348, 418, 38, 9, '#9a5a35', { lip: 9 }); g.save(); rr(g, -140, 348, 418, 38, 9); g.clip(); texture(g, 'wood', -140, 348, 418, 40, 1.4); g.restore();
        { // もみの枝かざり
          for (let i = 0; i < 74; i++) { const u = r(), x = -130 + u * 396, y = 386 + Math.abs(Math.sin(u * Math.PI * 3)) * 26 + (r() - .5) * 8; g.strokeStyle = ['#2f7a58', '#3f9a68', '#25624c', '#69b67a'][Math.floor(r() * 4)]; g.lineWidth = 3.4; g.lineCap = 'round'; const a = Math.PI / 2 + (r() - .5) * 2.4; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + Math.cos(a) * 19, y - 6 + Math.sin(a) * 19); g.stroke(); }
          for (const [x, y] of [[-64, 416], [2, 392], [68, 416], [134, 392], [200, 416], [262, 392]]) ball(g, x, y, 9, y > 400 ? '#e8556f' : '#ffcf5e');
          // くつした3つ
          for (const [x, c, c2, a] of [[-20, '#e8607a', '#fff3dc', -.05], [95, '#4d86cc', '#fff3dc', .04], [205, '#45a88a', '#ffe08a', -.03]]) { g.save(); g.translate(x, 424); g.rotate(a); shadow(g, 6, 50, 34, 44, .3); const sg = g.createLinearGradient(-18, 0, 24, 0); sg.addColorStop(0, tone(c, .25)); sg.addColorStop(1, tone(c, -.25)); g.fillStyle = sg; g.beginPath(); g.moveTo(-15, 6); g.lineTo(15, 6); g.lineTo(16, 46); g.quadraticCurveTo(38, 50, 36, 64); g.quadraticCurveTo(34, 76, 8, 74); g.quadraticCurveTo(-16, 74, -15, 50); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = c2; for (const y of [22, 36]) g.fillRect(-20, y, 40, 6); g.beginPath(); g.arc(38, 66, 13, 0, 7); g.arc(-12, 68, 12, 0, 7); g.fill(); texture(g, 'cloth', -20, 0, 70, 80, 1.5); g.restore(); g.fillStyle = tone(c2, .1); rr(g, -19, -5, 38, 16, 7); g.fill(); texture(g, 'felt', -19, -5, 38, 16, .8); g.restore(); }
        }
        { // 棚の上: スノードーム・ろうそく・木のおうち
          shadow(g, 188, 349, 34, 8, .5); ball(g, 188, 310, 32, '#7fb2ea'); g.fillStyle = '#eef6ff'; g.beginPath(); g.ellipse(188, 328, 25, 11, 0, 0, 7); g.fill(); g.fillStyle = '#3c8a68'; g.beginPath(); g.moveTo(188, 288); g.lineTo(201, 326); g.lineTo(175, 326); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(168 + r() * 40, 290 + r() * 34, 1.7, 0, 7); g.fill(); } g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.beginPath(); g.arc(188, 310, 26, 3.4, 4.3); g.stroke(); block(g, 160, 334, 56, 16, 6, '#c4506a', { lip: 3 });
          for (const [x, h2, c] of [[108, 44, '#fff1d8'], [64, 30, '#f7c7b6']]) { shadow(g, x, 349, 24, 6, .5); block(g, x - 20, 341, 40, 9, 4, '#d9a441', { lip: 2 }); const cg = g.createLinearGradient(x - 12, 0, x + 12, 0); cg.addColorStop(0, tone(c, .4)); cg.addColorStop(1, tone(c, -.2)); g.fillStyle = cg; rr(g, x - 12, 342 - h2, 24, h2, 6); g.fill(); g.fillStyle = tone(c, .3); g.beginPath(); g.ellipse(x, 342 - h2 + 3, 11, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#5a3630'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, 342 - h2 + 2); g.lineTo(x + 1, 342 - h2 - 7); g.stroke(); }
          shadow(g, -6, 349, 50, 8, .5); block(g, -40, 296, 66, 54, 5, '#e2b070'); g.fillStyle = '#c4506a'; g.beginPath(); g.moveTo(-52, 300); g.lineTo(-7, 262); g.lineTo(38, 300); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-52, 300); g.lineTo(-7, 262); g.lineTo(38, 300); g.lineTo(28, 300); g.quadraticCurveTo(-7, 268, -42, 300); g.fill(); g.fillStyle = '#ffe08a'; rr(g, -30, 310, 18, 18, 4); g.fill(); rr(g, 0, 310, 16, 40, 6); g.fill();
        }
        g.restore();
        // 左のそと側: まきの山
        shadow(g, -190, 830, 110, 22, .5); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { const x = -236 + i * 44 + (j % 2) * 22, y = 806 - j * 38; ball(g, x, y, 21, '#8a5236', { shine: 0 }); g.fillStyle = '#e3b67c'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill(); g.strokeStyle = 'rgba(140,80,40,.5)'; g.lineWidth = 1.6; for (const q2 of [5, 10]) { g.beginPath(); g.arc(x, y, q2, 0, 7); g.stroke(); } }
        // 右のそと側: ドア
        block(g, 1404, 250, 200, 470, 16, '#a3603c', { lip: 6 }); block(g, 1424, 272, 160, 450, 10, '#c47c48'); g.save(); rr(g, 1424, 272, 160, 450, 10); g.clip(); texture(g, 'wood', 1424, 272, 160, 450, 1.2); g.fillStyle = 'rgba(80,30,30,.3)'; for (const x of [1476, 1530]) g.fillRect(x, 272, 3, 450); g.restore(); ball(g, 1504, 390, 46, '#ffd58a', { shine: 0 }); g.fillStyle = '#3a5296'; g.beginPath(); g.arc(1504, 390, 34, 0, 7); g.fill(); ball(g, 1444, 520, 11, '#ffcf5e');
        // すみの暗がり（だんろの側は明るいまま）
        { const v = g.createRadialGradient(480, 560, 420, 600, 560, 1120); v.addColorStop(0, 'rgba(46,18,70,0)'); v.addColorStop(.55, 'rgba(46,18,70,.2)'); v.addColorStop(1, 'rgba(30,14,66,.62)'); g.fillStyle = v; g.fillRect(BLEED.x, BLEED.y, VW, BLEED.h); }
        // 窓のあかりのふち + くりぬき
        g.save(); g.globalCompositeOperation = 'lighter'; const wg = g.createRadialGradient(WIN.x + WIN.w / 2, 340, 220, WIN.x + WIN.w / 2, 340, 420); wg.addColorStop(0, 'rgba(90,120,220,.26)'); wg.addColorStop(1, 'rgba(90,120,220,0)'); g.fillStyle = wg; g.fillRect(620, -40, 960, 760); g.restore();
        const o = WIN; g.save(); g.translate(8, 12); g.fillStyle = 'rgba(50,14,40,.35)'; rr(g, o.x - 30, o.y - 30, o.w + 60, o.h + 56, 30); g.fill(); g.restore();
        block(g, o.x - 28, o.y - 28, o.w + 56, o.h + 52, 28, '#d8955a', { lip: 8 }); g.save(); rr(g, o.x - 28, o.y - 28, o.w + 56, o.h + 52, 28); g.clip(); texture(g, 'wood', o.x - 30, o.y - 30, o.w + 60, o.h + 60, 1.2); g.restore();
        g.fillStyle = '#7f4a37'; rr(g, o.x - 7, o.y - 7, o.w + 14, o.h + 14, 18); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; rr(g, o.x, o.y, o.w, o.h, 14); g.fill(); g.restore();
      });
      // 窓の手前側（さん・霜・カーテン・窓台）
      const front = api.layer(660, 640, g => {
        g.translate(-750, -30); const r = api.mulberry(9), o = WIN;
        g.save(); rr(g, o.x, o.y, o.w, o.h, 14); g.clip();
        const fr = (x, y, rad) => { const q = g.createRadialGradient(x, y, 0, x, y, rad); q.addColorStop(0, 'rgba(238,247,255,.85)'); q.addColorStop(.55, 'rgba(225,240,255,.32)'); q.addColorStop(1, 'rgba(225,240,255,0)'); g.fillStyle = q; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
        fr(o.x, o.y + o.h, 130); fr(o.x + o.w, o.y + o.h, 150); fr(o.x + o.w, o.y, 90); fr(o.x, o.y, 90);
        g.lineCap = 'round'; for (const [x, y, a0] of [[o.x + 6, o.y + o.h - 6, -.8], [o.x + o.w - 6, o.y + o.h - 6, -2.35]]) for (let i = 0; i < 9; i++) { const a = a0 + (i - 4) * .17, l = 60 + r() * 60; g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); g.lineWidth = 1.4; for (let k = 2; k < 7; k++) { const u = k / 7 * l; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x + Math.cos(a) * u, y + Math.sin(a) * u); g.lineTo(x + Math.cos(a) * u + Math.cos(a + d * .9) * 12, y + Math.sin(a) * u + Math.sin(a + d * .9) * 12); g.stroke(); } } }
        g.fillStyle = 'rgba(255,255,255,.07)'; g.beginPath(); g.moveTo(o.x + 60, o.y); g.lineTo(o.x + 180, o.y); g.lineTo(o.x + 20, o.y + 420); g.lineTo(o.x - 100, o.y + 420); g.fill(); g.beginPath(); g.moveTo(o.x + 210, o.y); g.lineTo(o.x + 240, o.y); g.lineTo(o.x + 60, o.y + 480); g.lineTo(o.x + 30, o.y + 480); g.fill();
        // 外の窓台の雪
        const sn = g.createLinearGradient(0, 578, 0, 612); sn.addColorStop(0, '#ffffff'); sn.addColorStop(1, '#b9d0f2'); g.fillStyle = sn; g.beginPath(); g.moveTo(o.x, 612); g.lineTo(o.x, 590); for (let x = o.x; x <= o.x + o.w; x += 41) g.quadraticCurveTo(x + 20, 578 + Math.sin(x) * 6, x + 41, 592 + Math.cos(x * 1.7) * 4); g.lineTo(o.x + o.w, 612); g.fill(); g.restore();
        const bar = (x, y, w, h) => { g.fillStyle = 'rgba(40,14,50,.3)'; g.fillRect(x + 3, y + 4, w, h); block(g, x, y, w, h, 4, '#d8955a', { lip: 2 }); }; bar(o.x - 2, 212, o.w + 4, 14); bar(o.x + o.w / 2 - 7, o.y - 2, 14, 126);
        g.fillStyle = '#f5faff'; g.beginPath(); g.moveTo(o.x, 212); for (let x = o.x; x < o.x + o.w - 5; x += 48) g.quadraticCurveTo(x + 24, 197, x + 48, 212); g.lineTo(o.x + o.w, 214); g.lineTo(o.x, 214); g.fill();
        // 内がわの窓台
        g.fillStyle = 'rgba(40,12,40,.35)'; rr(g, o.x - 40, 634, o.w + 90, 26, 10); g.fill(); block(g, o.x - 46, 606, o.w + 92, 34, 9, '#e0a064', { lip: 8 }); g.save(); rr(g, o.x - 46, 606, o.w + 92, 34, 9); g.clip(); texture(g, 'wood', o.x - 46, 606, o.w + 92, 34, 1.3); g.restore();
        // カーテン
        const cur = (x, dir) => { // x=外がわの端
          const wd = 82; g.save(); g.translate(x, 0); g.scale(dir, 1);
          const sh = () => { g.beginPath(); g.moveTo(-26, 66); g.lineTo(wd + 26, 66); g.bezierCurveTo(wd + 20, 250, wd - 6, 380, 22, 446); g.bezierCurveTo(38, 520, 34, 580, 30, 640); g.lineTo(-30, 640); g.bezierCurveTo(-30, 560, -30, 500, -20, 446); g.bezierCurveTo(-34, 300, -30, 180, -26, 66); g.closePath(); };
          g.save(); g.translate(10, 10); g.fillStyle = 'rgba(40,10,40,.3)'; sh(); g.fill(); g.restore(); sh(); g.save(); g.clip(); g.fillStyle = '#2f8f8a'; g.fillRect(-60, 50, 260, 620);
          for (let i = 0; i < 6; i++) { const xt = -26 + i * 24, q = g.createLinearGradient(xt, 0, xt + 24, 0); q.addColorStop(0, 'rgba(14,34,84,.45)'); q.addColorStop(.4, 'rgba(200,255,232,.3)'); q.addColorStop(1, 'rgba(14,34,84,.22)'); g.fillStyle = q; g.beginPath(); g.moveTo(xt, 60); g.lineTo(xt + 24, 60); g.quadraticCurveTo(xt * .9 + 14, 300, i * 7 - 20 + 8, 446); g.lineTo(i * 7 - 20, 446); g.quadraticCurveTo(xt * .9 - 6, 300, xt, 60); g.fill(); g.beginPath(); g.moveTo(i * 7 - 20, 446); g.lineTo(i * 7 - 12, 446); g.lineTo(-30 + i * 11 + 11, 640); g.lineTo(-30 + i * 11, 640); g.fill(); }
          g.fillStyle = 'rgba(255,238,214,.75)'; for (let y = 96; y < 640; y += 34) for (let q = -20; q < 130; q += 30) { const xx = q + ((y / 34 | 0) % 2) * 15; api.heartPath(g, xx, y, 4.2); g.fill(); }
          texture(g, 'cloth', -60, 50, 260, 620, .9); g.restore(); block(g, -27, 432, 56, 24, 11, '#ffcf6a', { lip: 4 }); ball(g, 26, 446, 12, '#ffd98a'); g.restore();
        };
        cur(o.x - 32, 1); cur(o.x + o.w + 32, -1);
        block(g, o.x - 72, 54, o.w + 144, 17, 8, '#9a5a35', { lip: 4 }); ball(g, o.x - 74, 62, 14, '#ffcf6a'); ball(g, o.x + o.w + 74, 62, 14, '#ffcf6a'); for (let i = 0; i < 12; i++) { const x = i < 6 ? o.x - 54 + i * 22 : o.x + o.w - 56 + (i - 6) * 22; g.strokeStyle = '#ffd98a'; g.lineWidth = 4; g.beginPath(); g.arc(x, 63, 12, 0, 7); g.stroke(); }
        // 窓台のマグカップ
        shadow(g, 1262, 612, 36, 8, .5); g.strokeStyle = '#f0e2cc'; g.lineWidth = 8; g.beginPath(); g.arc(1284, 588, 12, -1.3, 1.5); g.stroke(); const mg = g.createLinearGradient(1236, 0, 1286, 0); mg.addColorStop(0, '#fffaf0'); mg.addColorStop(.6, '#f7e8d2'); mg.addColorStop(1, '#cdb3a8'); g.fillStyle = mg; rr(g, 1236, 566, 50, 46, 10); g.fill(); g.fillStyle = '#e8607a'; api.heartPath(g, 1260, 590, 10); g.fill(); g.fillStyle = '#8a5138'; g.beginPath(); g.ellipse(1261, 569, 21, 5.5, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; rr(g, 1248, 562, 13, 9, 4); g.fill(); rr(g, 1262, 565, 11, 7, 3); g.fill();
      });
      const outside = api.layer(WIN.w + 20, WIN.h + 20, g => {
        g.translate(-WIN.x + 10, -WIN.y + 10); const r = api.mulberry(21), s = g.createLinearGradient(0, 80, 0, 480); s.addColorStop(0, '#141f58'); s.addColorStop(.5, '#2f4b9c'); s.addColorStop(1, '#8aaee8'); g.fillStyle = s; g.fillRect(800, 60, 600, 600);
        for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,250,225,${.25 + r() * .7})`; g.beginPath(); g.arc(824 + r() * 520, 80 + r() * 230, .8 + r() * 1.6, 0, 7); g.fill(); }
        glow(g, 930, 152, 150, '#bcd2ff', .7); ball(g, 930, 152, 40, '#fff2c4', { shine: 0 }); g.fillStyle = 'rgba(214,180,120,.28)'; for (const [x, y, q] of [[918, 142, 8], [942, 162, 6], [936, 136, 4]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
        const hill = (y, a, f, p, c, c2) => { const q = g.createLinearGradient(0, y - a, 0, y + 130); q.addColorStop(0, c); q.addColorStop(1, c2); g.fillStyle = q; g.beginPath(); g.moveTo(800, 660); for (let x = 800; x <= 1370; x += 10) g.lineTo(x, y + Math.sin(x * f + p) * a + Math.sin(x * f * 2.7 + p) * a * .3); g.lineTo(1370, 660); g.fill(); };
        hill(330, 34, .011, 1, '#9fbdf0', '#6f8fd4'); hill(372, 18, .016, 3, '#86a5e2', '#6685cc');
        const fir = (x, y, h, c, snow) => { g.fillStyle = tone(c, -.4); g.fillRect(x - h * .035, y - h * .1, h * .07, h * .12); for (let k = 0; k < 4; k++) { const yy = y - h * (.08 + k * .2), ww = h * (.3 - k * .058), hh = h * .34; const q = g.createLinearGradient(x - ww, 0, x + ww, 0); q.addColorStop(0, tone(c, .18)); q.addColorStop(.5, c); q.addColorStop(1, tone(c, -.3)); g.fillStyle = q; g.beginPath(); g.moveTo(x, yy - hh); g.quadraticCurveTo(x + ww * .45, yy - hh * .4, x + ww, yy); g.quadraticCurveTo(x + ww * .5, yy + h * .03, x, yy + h * .035); g.quadraticCurveTo(x - ww * .5, yy + h * .03, x - ww, yy); g.quadraticCurveTo(x - ww * .45, yy - hh * .4, x, yy - hh); g.fill(); if (snow) { g.fillStyle = `rgba(240,248,255,${snow})`; g.beginPath(); g.moveTo(x, yy - hh); g.quadraticCurveTo(x - ww * .45, yy - hh * .42, x - ww, yy); g.quadraticCurveTo(x - ww * .72, yy - hh * .02, x - ww * .56, yy - hh * .14); g.quadraticCurveTo(x - ww * .4, yy - hh * .04, x - ww * .22, yy - hh * .22); g.quadraticCurveTo(x - ww * .02, yy - hh * .16, x + ww * .1, yy - hh * .4); g.quadraticCurveTo(x + ww * .2, yy - hh * .45, x, yy - hh); g.fill(); } } };
        for (let i = 0; i < 22; i++) fir(820 + i * 25 + r() * 14, 398 + r() * 14, 60 + r() * 50, mix('#3a62a8', '#2d4f94', r()), .35);
        hill(414, 9, .013, .4, '#a5bfee', '#86a4de'); for (const [x, y, h] of [[846, 452, 176], [908, 432, 120], [1140, 424, 100], [1322, 446, 190]]) { shadow(g, x + 14, y + 3, h * .34, h * .05, .3, '#26407f'); fir(x, y, h, '#25648a', .85); }
        // 小さなおうち
        shadow(g, 1050, 432, 62, 9, .3, '#26407f'); block(g, 1016, 392, 66, 42, 4, '#a8684a'); g.fillStyle = '#eef5ff'; g.beginPath(); g.moveTo(1004, 398); g.lineTo(1049, 358); g.lineTo(1094, 398); g.quadraticCurveTo(1049, 384, 1004, 398); g.fill(); g.fillStyle = '#ffd978'; rr(g, 1026, 404, 16, 14, 3); g.fill(); rr(g, 1054, 404, 16, 30, 4); g.fill(); g.save(); g.globalCompositeOperation = 'lighter'; glow(g, 1048, 414, 70, '#ffb85a', .5); g.restore();
        const gr = g.createLinearGradient(0, 430, 0, 620); gr.addColorStop(0, '#93afe6'); gr.addColorStop(.45, '#b4caf4'); gr.addColorStop(1, '#8fabe4'); g.fillStyle = gr; g.beginPath(); g.moveTo(800, 660); for (let x = 800; x <= 1370; x += 10) g.lineTo(x, 447 + Math.sin(x * .012 + 2) * 7); g.lineTo(1370, 660); g.fill(); texture(g, 'snow', 800, 450, 570, 200, .55); g.save(); g.globalCompositeOperation = 'lighter'; const lp = g.createRadialGradient(1050, 446, 10, 1050, 470, 170); lp.addColorStop(0, 'rgba(255,170,90,.3)'); lp.addColorStop(1, 'rgba(255,150,80,0)'); g.fillStyle = lp; g.save(); g.translate(0, 290); g.scale(1, .36); g.beginPath(); g.arc(1050, 470, 170, 0, 7); g.fill(); g.restore(); g.restore();
        for (const [x, y, w] of [[900, 500, 90], [1180, 486, 110], [1040, 556, 130], [1290, 560, 90]]) { g.fillStyle = 'rgba(120,150,220,.18)'; g.beginPath(); g.ellipse(x, y, w, 9, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(232,241,255,.5)'; g.beginPath(); g.ellipse(x - 5, y - 5, w * .9, 6, 0, 0, 7); g.fill(); }
      });
      // かごの前とうしろ
      const BK = { x: 176, y: 1002 };
      const basketB = api.layer(340, 90, g => { g.translate(170, 60); g.fillStyle = '#6b3d2a'; g.beginPath(); g.ellipse(0, 0, 146, 26, 0, 0, 7); g.fill(); g.strokeStyle = '#b87a42'; g.lineWidth = 13; g.beginPath(); g.ellipse(0, 0, 146, 26, 0, Math.PI, 0); g.stroke(); g.save(); g.setLineDash([12, 9]); g.strokeStyle = '#e8b673'; g.lineWidth = 8; g.beginPath(); g.ellipse(0, -1, 146, 26, 0, Math.PI, 0); g.stroke(); g.restore(); });
      const basketF = api.layer(340, 180, g => {
        g.translate(170, 40); const sh = () => { g.beginPath(); g.moveTo(-150, 0); g.bezierCurveTo(-150, 60, -132, 112, -112, 120); g.quadraticCurveTo(0, 138, 112, 120); g.bezierCurveTo(132, 112, 150, 60, 150, 0); g.quadraticCurveTo(0, 36, -150, 0); g.closePath(); };
        shadow(g, 0, 122, 165, 20, .5); sh(); g.save(); g.clip(); g.fillStyle = '#7d4a2c'; g.fillRect(-160, -10, 320, 160);
        for (let j = 0; j < 8; j++) for (let i = -8; i <= 8; i++) { const u = i / 8, y = j * 17.5 + 24 - u * u * 26 + 4, x = i * (18.6 - j * .55); if ((i + j) % 2 === 0) block(g, x - 13, y - 2, 26, 15, 6, mix('#e6b06a', '#b9773f', clamp((u + 1) / 2 * .8 + j * .02, 0, 1)), { lip: 2 }); else { g.fillStyle = mix('#c48a4d', '#95592f', (u + 1) / 2); rr(g, x - 7, y - 4, 14, 20, 5); g.fill(); } }
        const v = g.createLinearGradient(-150, 0, 150, 0); v.addColorStop(0, 'rgba(255,220,160,.24)'); v.addColorStop(.4, 'rgba(255,220,160,0)'); v.addColorStop(1, 'rgba(70,20,50,.42)'); g.fillStyle = v; g.fillRect(-160, -10, 320, 160); g.restore();
        g.lineCap = 'round'; g.strokeStyle = '#94592f'; g.lineWidth = 19; g.beginPath(); g.moveTo(-150, 1); g.quadraticCurveTo(0, 38, 150, 1); g.stroke(); g.strokeStyle = '#c98c4e'; g.lineWidth = 15; g.beginPath(); g.moveTo(-150, -1); g.quadraticCurveTo(0, 36, 150, -1); g.stroke(); g.save(); g.setLineDash([15, 13]); g.strokeStyle = '#f3c987'; g.lineWidth = 10; g.beginPath(); g.moveTo(-148, -2); g.quadraticCurveTo(0, 34, 148, -2); g.stroke(); g.restore();
        // リボン
        g.fillStyle = '#e8607a'; for (const d of [-1, 1]) { g.save(); g.translate(0, 26); g.scale(d, 1); g.beginPath(); g.moveTo(2, 0); g.bezierCurveTo(14, -26, 46, -24, 44, -2); g.bezierCurveTo(46, 18, 16, 16, 2, 0); g.fill(); g.beginPath(); g.moveTo(3, 2); g.lineTo(30, 38); g.lineTo(16, 42); g.lineTo(-2, 6); g.fill(); g.fillStyle = 'rgba(110,20,60,.28)'; g.beginPath(); g.ellipse(24, -3, 9, 5, .1, 0, 7); g.fill(); g.fillStyle = '#e8607a'; g.restore(); } ball(g, 0, 26, 11, '#ff7d92');
      });
      // ゆりいす（ゆれるので1枚に焼いて回す）。接地点が (170, 380)
      const chair = api.layer(360, 400, g => {
        g.translate(170, 380); g.lineCap = 'round';
        const C = '#b9743f', bar = (x0, y0, x1, y1, w, c) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(a); block(g, -w / 2, -w / 2, l + w, w, w / 2, c, { lip: 2 }); g.restore(); };
        const rocker = (dx, dy, c) => { g.save(); g.translate(dx, dy); g.strokeStyle = tone(c, -.35); g.lineWidth = 16; g.beginPath(); g.moveTo(-134, -30); g.quadraticCurveTo(0, 18, 132, -34); g.stroke(); g.strokeStyle = c; g.lineWidth = 12; g.beginPath(); g.moveTo(-134, -32); g.quadraticCurveTo(0, 15, 132, -36); g.stroke(); g.strokeStyle = 'rgba(255,230,190,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-130, -34); g.quadraticCurveTo(0, 11, 128, -38); g.stroke(); g.restore(); };
        const D = tone(C, -.28); rocker(30, -20, D); bar(-52, -28, -46, -150, 13, D); bar(98, -30, 92, -150, 13, D); bar(92, -150, 128, -346, 13, D); 
        for (let i = 0; i < 5; i++) { const u = i / 4, x = 64 + u * 32, y = -166 - u * 160; bar(x, y, x + 29, y - 17, 25, mix('#d3935a', '#a86738', u * .5)); }
        // せもたれの毛布
        g.save(); g.beginPath(); g.moveTo(84, -336); g.lineTo(136, -366); g.quadraticCurveTo(150, -300, 126, -214); g.lineTo(74, -186); g.quadraticCurveTo(92, -260, 84, -336); g.closePath(); g.fillStyle = '#4f7fc4'; g.fill(); g.clip(); for (let i = 0; i < 7; i++) { g.fillStyle = ['#fff1d8', '#e8607a', '#ffcf6a'][i % 3]; g.beginPath(); g.moveTo(60, -330 + i * 24); g.lineTo(150, -372 + i * 24); g.lineTo(150, -364 + i * 24); g.lineTo(60, -322 + i * 24); g.fill(); } texture(g, 'cloth', 50, -380, 110, 220, 2); texture(g, 'felt', 50, -380, 110, 220, 1.2); g.restore();
        g.fillStyle = tone('#c98549', -.3); g.beginPath(); g.moveTo(-94, -134); g.lineTo(-58, -160); g.lineTo(104, -160); g.lineTo(76, -134); g.closePath(); g.fill(); block(g, -96, -140, 172, 20, 7, '#c98549', { lip: 4 });
        // クッション
        shadow(g, -4, -140, 86, 10, .4); g.fillStyle = tone('#e8607a', -.25); rr(g, -84, -166, 164, 32, 16); g.fill(); const q = g.createLinearGradient(0, -172, 0, -136); q.addColorStop(0, '#ff90a2'); q.addColorStop(1, '#d9506c'); g.fillStyle = q; rr(g, -84, -170, 164, 32, 16); g.fill(); g.save(); rr(g, -84, -170, 164, 32, 16); g.clip(); texture(g, 'felt', -84, -170, 164, 32, 1.2); g.restore();
        rocker(0, 0, C); bar(-84, -20, -78, -126, 15, C); bar(66, -24, 60, -126, 15, C);
      });
      const chairF = api.layer(360, 400, g => { g.translate(170, 380); const C = '#b9743f', bar = (x0, y0, x1, y1, w, c) => { const a = Math.atan2(y1 - y0, x1 - x0), l = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(a); block(g, -w / 2, -w / 2, l + w, w, w / 2, c, { lip: 2 }); g.restore(); }; bar(62, -132, 98, -326, 15, C); ball(g, 99, -338, 12, '#d9955a'); });

      /* ================= 状態 ================= */
      let t = 0, held = false, fingerX = 0, fingerY = 0, lastTouch = -9, onKnit = false;
      let tipX = L - 24, tipY = NY + 8, aimX = tipX, aimY = NY + 10, dir = 1, speed = 0, tight = .4, sndNext = 0;
      const lean = api.spring(0, 120, 12), poke = api.spring(0, 420, 18), rod = api.spring(0, 260, 13), slot = api.spring(40, 300, 19), stretch = api.spring(0, 190, 9), sagS = api.spring(1, 60, 7), partyS = api.spring(0, 40, 9);
      let rows = [], cur = newCur(), color = 0, done = 0, castOn = 1, blockCol = -1, trav = 0, travV = 0, downT = 0, moved = 0, holdT = 0, aimP = 0, aimT = -1, knitDelay = 0, stitches = 0, hopT = 3, hopI = 0;
      function newCur() { return { c: new Array(N).fill(0), f: new Array(N).fill(false), b: new Array(N).fill(-9), n: 0, h: 40, w: 1 }; }
      const fluff = api.motes(120), stars = api.motes(90), embers = api.motes(40);
      const bl = { x: 800, y: 950, vx: 0, hop: 0, vh: 0, rot: 0, home: 800 }, pulled = { v: 0, vel: 0 };
      const FLY = []; // かごと床のあいだを飛ぶ毛糸玉 {i, x0,y0,x1,y1,t,dur,rot}
      const SLOTS = [[86, 852], [176, 858], [266, 852], [131, 774], [221, 774], [176, 700], [41, 772], [311, 772]], slotSp = SLOTS.map(() => api.spring(0, 210, 10));
      let owned = 6; // かごの毛糸の数（ごほうびで にじ・ゆきあかり が増える）
      const ORDER = ['bunny', 'trio', 'giraffe', 'elephant']; let served = 0; const rest = ['fox', 'bear', 'sheep', 'mouse', 'frog', 'panda', 'pig', 'duck'];
      const nextKind = () => { if (served < ORDER.length) return ORDER[served++]; served++; let k = ''; for (let j = 0; j < 9; j++) { k = served % 4 === 0 && j < 4 ? ORDER[Math.floor(api.rand() * 4)] : rest[(served * 3 + j + Math.floor(api.rand() * 2)) % 8]; if (!out.some(q => q.kind === k) && !line.some(q => q.kind === k) && !(guest && guest.kind === k)) break; } return k; }; // 外にいない相手をえらぶ
      const mk = (kind, slotN) => ({ kind, x: slotN ? 1262 : 908, y: slotN ? 492 : 624, sc: slotN ? .5 : 1, mode: 'wait', slot: slotN, t: 0, cold: 1, worry: 1, joy: 0, hop: 0, step: 0, ph: api.rand() * 6, W: null, pat: null, sq: api.spring(0, 240, 9), look: [0, 0], blinkT: api.rand() * 4 });
      const out = [], line = []; line.push(mk(nextKind(), 0), mk(nextKind(), 1)); // 外で待つ列。先頭が窓ぎわ
      let guest = null, wrap = null; const garland = [], flagC = Array.from({ length: 8 }, () => api.canvas(120, 220)), outC = Array.from({ length: 9 }, () => api.canvas(420, 390)); let outTurn = 0; /* 外で遊ぶ動物は小さな絵に順番に描きなおし、位置だけ毎コマ動かす */ let gar = 0, lampK = 0;
      const snow = []; for (let i = 0; i < 70; i++) snow.push({ x: WIN.x + api.rand() * WIN.w, y: WIN.y + api.rand() * WIN.h, r: 1.4 + api.rand() * 2.8, v: 22 + api.rand() * 34, p: api.rand() * 6 });
      const chr = { a: 0, v: 0, purr: 0 }, por = { hop: 0, v: 0, joy: 0, look: [0, 0] }, fire = api.spring(0, 30, 5), lights = api.spring(0, 50, 5), GY = 912; let GX = 992; let emberT = 0, breathT = 1, ballT = 3, rays = 0, knock = 0;
      const colAt = (c, i) => c === RAINBOW ? 6 + ((i % 8) + 8) % 8 : c;
      const colHex = c => c === RAINBOW ? YARN[6 + Math.floor(t * 6) % 8] : YARN[c];
      let ev = null, pend = null, blaze = 0, town = 0, townT = -9, ask = null, asked = -1, choseT = -9, wrapT = -9; const men = [], gpat = [], cast = new Array(N).fill(0), castB = new Array(N).fill(-9); let castN = 0, slow = 0, lastSt = 0; // ev: ごほうびの出来事  men: 雪だるま  ask: ほしい色のふきだし
      let fin = 0, dim = 0, fallT = 0, lastPat = null, aur = 0;
      sfx.ambience('fire', .8); sfx.ambience('wind', .22);
      const hex16 = p => p.map(c => c.toString(16)).join(''), thin = (p, n) => Array.from({ length: n }, (_, i) => p[Math.floor((i + .5) / n * p.length)]);
      function save() { // 部屋を出ても残すもの
        const m = api.memo; if (!m) return; m.v = 2; m.n = done; m.s = served - line.length - (guest && !guest.W ? 1 : 0); m.c = ballOf(color); m.g0 = gar; m.g = gpat.map(p => hex16(p)); m.a = out.filter(q => q.mode !== 'bye').map(q => [q.kind, hex16(thin(q.pat, 12))]); if (guest && guest.W) m.a.push([guest.kind, hex16(thin(guest.pat, 12))]); m.a = m.a.slice(-5); m.m = men.map(q => hex16(q.pat));
      }

      const lenOf = () => { let s = 0; for (const q of rows) s += q.h; return s; };
      const needOf = k => GUEST[k].need * (1 - clamp((slow - 14) / 30, 0, 1) * .38); // ゆっくり編む子ほど、短い長さでできあがる
      const need = () => needOf(guest && !guest.W ? guest.kind : line[0].kind);

      function puffWool(x, y, c, n, pow = 1) { for (let i = 0; i < n; i++) { const a = api.rand() * TAU, v = api.range(30, 120) * pow; fluff.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50 * pow, g: 50, drag: 2.4, r: api.range(4, 9), ci: YARN.indexOf(c), color: tone(c, .4), life: api.range(.7, 1.5), sway: 26, rot: a, fade: .6 }); } }

      /* ---- 1目編む ---- */
      function makeStitch(col, delay) {
        const id = color === RAINBOW ? 6 + (stitches % 8) : BALLS[ballOf(color)]; cur.f[col] = true; cur.c[col] = id; cur.b[col] = t + delay; cur.n++; stitches++; slow += clamp(t - lastSt, 0, 1.2); lastSt = t;
        poke.kick(9); sagS.v = Math.max(-.5, sagS.v - .16); pulled.vel += 70; bl.vx += (api.rand() - .42) * 60; bl.rot += 0;
        const x = L + (col + .5) * SW, hex = YARN[id]; if (fluff.n < 90) puffWool(x, Y0 + 18, hex, 2, .7);
        if (id === 14) stars.add({ x: x + api.range(-16, 16), y: Y0 + api.range(0, 36), r: 9, kind: 'spark', color: '#dff1ff', life: .7, spin: 2 });
        if (t + delay >= sndNext) { const v = VOICE[ballOf(color) % 6]; sfx.note(v, col + (rows.length % 2 ? 0 : 1), { vol: v === 'flute' ? .07 : .1, delay }); if (tight > .72) sfx.fx('tick', { vol: .35, delay }); sndNext = t + delay + .045; }
        if (cur.n >= N) finishRow(col);
      }
      const ballOf = c => BALLS.indexOf(c);
      function finishRow(col) {
        const cnt = {}; let best = cur.c[0]; for (const c of cur.c) { cnt[c] = (cnt[c] || 0) + 1; if (cnt[c] > cnt[best]) best = c; }
        const h = lerp(51, 29, tight), top = rows[rows.length - 1];
        rows.push({ c: cur.c, b: cur.b, h, w: 1, w1: lerp(1.07, .9, tight), at: t, ox: top ? top.ox * .3 : 0, vx: (top ? top.vx * .5 : 0) + speed * dir * .05, y: 0, col: color === RAINBOW ? RAINBOW : best });
        cur = newCur(); slot.v = Math.max(-16, slot.v - h * (1 + clamp(stretch.v * .7, -.06, .07))); slot.vel = 0; /* 下の段の位置をつなげたまま */ blockCol = col; rod.kick(130); stretch.kick(.9); sfx.fx('thud', { vol: .32, deg: 3 }); sfx.note('wood', rows.length % 5, { vol: .1 }); por.v = Math.max(por.v, 120);
        checkGoal();
      }
      function checkGoal() {
        if (wrap || fin || !guest || guest.mode !== 'ready') return; if (lenOf() < needOf(guest.kind)) return; fin = 1e-4; slot.to = 5; stretch.vel *= .35; guest.sq.kick(3); sfx.note('bell', 4, { vol: .07 }); sfx.note('bell', 7, { vol: .07, delay: .12 }); for (let i = 0; i < N; i++) stars.add({ x: L + (i + .5) * SW, y: NY - 6, vy: -40, r: 10, kind: 'spark', color: '#fff3cf', life: .6, spin: 2 });
      }
      const full = () => lenOf() >= need();

      /* ---- できあがり: 編み棒から外れ、飛んで、くるくる巻きつく ---- */
      function startWrap() {
        const G = GUEST[guest.kind], s = G.s, nk = G.neck, ds = 5.5, P = wornPath(nk, ds), K = P.length, st = 1 + clamp(stretch.v * .7, -.06, .07), total = lenOf() * st;
        const pat = new Array(K); { let acc = 0, ri = 0, sum = 0, at = 0; const wt = P.map(p => p.m === 1 ? (p.z < .1 ? .1 : 1) : 1.3); for (const v of wt) sum += v; for (let k = 0; k < K; k++) { const u = (at + wt[k] / 2) / sum * total; at += wt[k]; while (ri < rows.length - 1 && acc + rows[ri].h * st < u) acc += rows[ri++].h * st; const c = rows[ri].col; pat[k] = c === RAINBOW ? 6 + k % 8 : c; } }
        // 道: まっすぐ上 → 弧をえがいて相手の下から → 首をまわる
        const T = [], yb = Y0 + slot.v + total, a = P[0], ex = GX + a.x * s, ey = GY + a.y * s; for (let y = yb; y > NY; y -= 8) T.push({ x: CX, y, tx: 0, ty: -1, bx: 1, by: 0, z: 1, m: 0 });
        const seg = [[[CX, NY], [CX, NY - 200], [GX - 330, 40], [GX - 225, 330]], [[GX - 225, 330], [GX - 150, 545], [GX - 290, 930], [GX - 130, 968]], [[GX - 130, 968], [ex - 6, 996], [ex, ey + 70], [ex, ey]]];
        for (const [p, q, r2, v] of seg) { let lx = p[0], ly = p[1], acc = 0; for (let i = 1; i <= 160; i++) { const u = i / 160, w = 1 - u, x = w * w * w * p[0] + 3 * w * w * u * q[0] + 3 * w * u * u * r2[0] + u * u * u * v[0], y = w * w * w * p[1] + 3 * w * w * u * q[1] + 3 * w * u * u * r2[1] + u * u * u * v[1], d = Math.hypot(x - lx, y - ly); acc += d; if (acc >= 8 && d > 0) { acc -= 8; const tx = (x - lx) / d, ty = (y - ly) / d; T.push({ x, y, tx, ty, bx: -ty, by: tx, z: 1, m: 0 }); } lx = x; ly = y; } }
        const free = T.length * 8, sub = Math.max(1, Math.round(ds * s / 8)), step = ds * s / sub; // 首の部分は細かく
        const WP = []; for (let k = 0; k < K; k++) { const p = P[k], q = P[Math.min(K - 1, k + 1)]; for (let j = 0; j < sub; j++) { const u = j / sub, same = p.m === q.m; WP.push({ x: GX + (same ? lerp(p.x, q.x, u) : p.x) * s, y: GY + (same ? lerp(p.y, q.y, u) : p.y) * s, tx: p.tx, ty: p.ty, bx: p.bx / nk.band, by: p.by / nk.band, z: p.z, m: p.m }); } }
        const rr2 = rows.map(q => ({ c: q.c, h: q.h * st, w: q.w, ox: q.ox })), tilt = 0;
        wrap = { t: 0, dur: 1.85, P, T, WP, free, step, end: free + (WP.length - sub) * step, start: total, K, pat, rows: rr2, total, gap0: total / K, gap1: ds * s, band: nk.band * s, s, tilt, note: 0, tied: false, x0: rows.length ? rows[rows.length - 1].ox : 0, frames: Array.from({ length: K }, () => ({ x: 0, y: 0, tx: 0, ty: 1, bx: 1, by: 0, z: 1, m: 0, w: 0, wd: 0, len: 0 })), rf: rr2.map(() => ({ x: 0, y: 0, tx: 0, ty: 1, bx: 1, by: 0, w: 0, len: 0 })) };
        wrapT = t; slow = 0; layoutWrap(0); guest.mode = 'wrap'; guest.t = 0; rows = []; cur = newCur(); slot.set(6); castOn = 0; for (let c = 0; c < N; c++) cast[c] = colAt(color, c); knitDelay = .5; blockCol = -1;
        for (let i = 0; i < N; i++) puffWool(L + (i + .5) * SW, NY, YARN[rr2[rr2.length - 1].c[i]], 2, 1.4); rod.kick(-260); sfx.fx('whoosh', { vol: .7 }); sfx.fx('sparkle', { vol: .6 });
      }
      function trackAt(S, o) { const w = wrap; if (S <= w.free) { const f = clamp(S / 8, 0, w.T.length - 1.001), i = Math.floor(f), u = f - i, a = w.T[i], b = w.T[i + 1] || a; o.x = lerp(a.x, b.x, u); o.y = lerp(a.y, b.y, u); o.tx = a.tx; o.ty = a.ty; o.bx = a.bx; o.by = a.by; o.z = 1; o.m = 0; if (S < 0) o.y -= S; } else { const f = clamp((S - w.free) / w.step, 0, w.WP.length - 1), i = Math.floor(f), u = f - i, a = w.WP[i], b = w.WP[Math.min(i + 1, w.WP.length - 1)], j = a.m === b.m; o.x = j ? lerp(a.x, b.x, u) : a.x; o.y = j ? lerp(a.y, b.y, u) : a.y; o.tx = a.tx; o.ty = a.ty; o.bx = a.bx; o.by = a.by; o.z = a.z; o.m = a.m; } return o; }
      function layoutWrap(q) { // q 0..1
        const w = wrap, e = q < .5 ? 2.3 * Math.pow(q, 2.1) / (2.3 * Math.pow(.5, 2.1)) * .5 : 1 - .5 * Math.pow((1 - q) * 2, 1.7), S = lerp(w.start, w.end, e), gk = smooth((q - .04) / .6), gap = lerp(w.gap0, w.gap1, gk);
        for (let k = 0; k < w.K; k++) { const o = trackAt(S - (w.K - 1 - k) * gap, w.frames[k]), d = (w.K - 1 - k) / w.K; o.w = smooth((q * 3.1 - d * .8) / .62); const c = Math.cos(o.w * Math.PI); o.wd = Math.max(5, (o.w < .5 ? N * SW : w.band) * Math.abs(c)); o.len = gap; o.x += Math.sin(q * 14 - d * 7) * 16 * (o.m === 0 ? smooth(q * 5) : 0); }
        let acc = 0; for (let i = 0; i < w.rows.length; i++) { const h = w.rows[i].h, m = (acc + h / 2) / w.total, o = trackAt(S - (1 - m) * w.K * gap, w.rf[i]); o.w = smooth((q * 3.1 - (1 - m) * .8) / .62); o.wd = Math.abs(Math.cos(o.w * Math.PI)); o.len = h * gap / w.gap0; o.x += w.rows[i].ox * (1 - smooth(q * 6)); acc += h; }
      }
      function tie() {
        const w = wrap; w.tied = true; lastPat = w.pat; const g0 = guest; g0.W = w.P; g0.pat = w.pat; g0.mode = 'dance'; g0.t = g0.worn = 0; g0.sq.to = 0; g0.sq.kick(-1.6); done++;
        const y = GY + GUEST[g0.kind].neck.cy * w.s; api.spark(GX, y); sfx.fx('cheer'); sfx.fx('pop', { deg: 3, vol: .8 }); rays = 1; partyS.kick(6); lights.kick(9); fire.kick(5); por.joy = 3; lampK = Math.min(8, done);
        for (let i = 0; i < 46; i++) { const c = YARN[w.pat[Math.floor(i / 46 * w.K)]], a = api.rand() * TAU, v = api.range(160, 560); fluff.add({ x: GX + Math.cos(a) * 170, y: y + Math.sin(a) * 120, vx: Math.cos(a) * v * 1.25, vy: Math.sin(a) * v - 130 * Math.abs(Math.cos(a)), g: 130, drag: 1.7, r: api.range(9, 19), bk: 1, ci: YARN.indexOf(c), color: c, life: api.range(1.6, 3.2), sway: 46, rot: a, fade: .4 }); }
        for (let i = 0; i < 9; i++) stars.add({ x: GX + (i % 2 ? 1 : -1) * (api.range(130, 230) + (g0.kind === 'trio' || g0.kind === 'elephant' ? 90 : 0)), y: y - api.range(-40, 130), vx: api.range(-30, 30), vy: -api.range(60, 150), r: api.range(13, 22), kind: 'heart', color: api.pick(['#ff7d95', '#ffb0bd', '#ff9a6a']), life: api.range(1.3, 2.4), rot: api.rand() * 6, spin: 2, sway: 30, drag: .6 });
        { const i = gar % 8; gpat[i] = thin(w.pat, 7); gar++; pend = { i, at: t + (done % 4 === 1 ? 3.3 : .5) }; } blaze = 1; town = Math.min(8, done); townT = t; startEvent(thin(w.pat, 11)); save();
        for (const q of out) { q.mode = 'cheer'; q.mt = 0; }
        chr.v += .5;
      }

      function paintFlag(i, pat, at) { const q = flagC[i].getContext('2d'); q.setTransform(2, 0, 0, 2, 0, 0); q.clearRect(0, 0, 60, 110); q.translate(30, 16); for (let j = 0; j < 7; j++) q.drawImage(strip[pat[Math.floor((j + .5) / 7 * pat.length)]], -19, j * 11 - 2, 38, 15); fringe(q, 0, 78, 0, 33, 12, pat[pat.length - 1], 0); block(q, -4, -8, 9, 18, 3, '#e6b06a', { lip: 1 }); garland[i] = { born: at }; }

      /* ---- ごほうびの出来事（回ごとに変わる） ---- */
      function startEvent(pat) {
        const k = ['quilt', 'snow', 'ribbon', 'lamp'][(done - 1) % 4], cyc = Math.floor((done - 1) / 4); ev = { k, t: 0, end: 3.1, cyc, pat, L: [] };
        if (k === 'snow') { if (men.length < 3) men.push({ t: 0, pat: thin(pat, 5) }); else { const m = men[cyc % 3]; m.pat = thin(pat, 5); m.t = 1.5; } for (let i = 0; i < 13; i++) ev.L.push({ x: -60 + i * 118 + api.range(-30, 30), y: api.range(-620, -60), r: api.range(34, 74), a: api.rand() * 6, va: api.range(-.9, .9), v: api.range(250, 380), p: api.rand() * 6 }); sfx.fx('sparkle', { vol: .7, delay: .3 }); }
        if (k === 'lamp') for (let i = 0; i < 15; i++) ev.L.push({ x: 30 + (i * 397 % 1300), d: api.range(0, .7) + (i % 3) * .25, v: api.range(330, 480), r: api.range(28, 52), i: i % 3 ? BALLS[(i * 5) % 8] : pat[(i * 3) % pat.length], p: api.rand() * 6 });
        if (k === 'ribbon') { // 今まで編んだ全部がつながった、長い長いマフラー
          const all = []; for (let i = 0; i < 8; i++) if (gpat[i]) all.push(...gpat[i]); ev.all = all; const m = cyc % 2, P = (m ? [[180, -120], [420, 60], [700, 130], [640, 420], [300, 520], [150, 300], [420, 180], [820, 560], [1030, 610], [1190, 500], [1240, 360], [1110, 262], [960, 300], [1000, 350], [1070, 336]] : [[760, -120], [420, 60], [180, 330], [330, 640], [700, 660], [770, 380], [560, 230], [620, 560], [980, 610], [1180, 500], [1240, 360], [1110, 262], [960, 300], [1000, 350], [1070, 336]]), T = ev.T = []; let acc = 0, lx = P[0][0], ly = P[0][1];
          for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; if (i === 9) ev.in = T.length; for (let j = 1; j <= 60; j++) { const u = j / 60, h = q => .5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u), x = h(0), y = h(1), e = Math.hypot(x - lx, y - ly); acc += e; if (acc >= 8 && e > 0) { acc -= 8; T.push([x, y, (x - lx) / e, (y - ly) / e]); } lx = x; ly = y; } }
          sfx.fx('whoosh', { vol: .6, delay: .2 });
        }
        if (k === 'quilt') { sfx.fx('whoosh', { vol: .5, delay: .1 }); sfx.fx('rub', { vol: .5, delay: .3 }); }
        for (let i = 0; i < 8; i++) sfx.note(k === 'lamp' ? 'bell' : 'musicbox', [0, 2, 4, 5, 7, 5, 7, 9][i] + cyc % 2, { vol: .07, delay: .35 + i * .16 });
      }
      function stepEvent(dt) {
        blaze = Math.max(0, blaze - dt / 3.6); if (blaze > .3 && Math.floor(t * 26) !== Math.floor((t - dt) * 26)) ember(2.1); for (const m of men) m.t += dt; if (pend && t > pend.at) { paintFlag(pend.i, gpat[pend.i], t - .3); pend = null; }
        if (!ev) return; ev.t += dt; const e = ev;
        if (e.k === 'quilt' && e.t > 1.7 && e.t < e.end && rows.length) { e.end = e.t; if (pend) pend.at = t + .45; } // 次を編みはじめたら、じゃまにならないよう巻きあげる
        if (e.k === 'ribbon' && !e.row && e.t > 2.3) { e.row = 1; const A = out.filter(q => q.mode !== 'bye').sort((a, b) => a.x - b.x); A.forEach((q, i) => { q.mode = 'go'; q.tx = A.length > 1 ? 1000 + i * 230 / (A.length - 1) : 1090; }); } // みんなで横にならぶ
        if (e.k === 'snow') for (const q of e.L) { q.y += q.v * dt; q.x += Math.sin(t * 1.3 + q.p) * 40 * dt; q.a += q.va * dt; }
        if (e.t > (e.k === 'ribbon' ? 8 : 5.6)) ev = null;
      }

      /* ---- ほしい色のふきだし: 2人めから、待っている子が毛糸玉を1つ思いうかべる ---- */
      const FAV = { bunny: [2, 0], trio: [4, 0], giraffe: [3, 5], elephant: [0, 2], fox: [3, 4], bear: [2, 3], sheep: [5, 4], mouse: [0, 3], frog: [2, 0], panda: [0, 2], pig: [4, 3], duck: [4, 5] };
      function stepAsk(dt, k) {
        const q = line[0]; if (ask) { ask.t += dt; ask.k = lerp(ask.k, ask.off ? 0 : 1, 1 - Math.exp(-(ask.off ? 9 : 7) * dt)); if (!ask.off && (color !== ask.c0 || ask.t > 9 || q !== ask.q || q.mode !== 'wait' || fin || wrap)) { ask.off = 1; if (color !== ask.c0 && q === ask.q) { q.hopV = 300; q.joyT = 2.2; sfx.fx('giggle', { vol: .5, deg: 1 }); for (let i = 0; i < 5; i++) stars.add({ x: ask.x + api.range(-30, 30), y: ask.y, vx: api.range(-50, 50), vy: -api.range(30, 90), r: 13, kind: 'heart', color: '#ff8aa0', life: 1.1 }); } } if (ask.off && ask.k < .02) ask = null; return; }
        if (done > 0 && asked !== done && q.mode === 'wait' && k > .2 && k < .46 && !wrap && !FLY.length && t - choseT > 3) { asked = done; const has = rows.map(o => ballOf(o.col)), i = [...FAV[q.kind], 1, 3, 4, 5].find(i => BALLS[i] !== color && !has.includes(i)); if (i === undefined) return; const tall = (q.kind === 'giraffe' ? 190 : q.kind === 'trio' || q.kind === 'elephant' ? 100 : 112) * waitS(q); ask = { i, q, c0: color, t: 0, k: 0, off: 0, x: q.x + (q.kind === 'trio' ? 60 : 96), y: clamp(q.y - tall - 60, 290, 316) }; sfx.fx('pop', { vol: .5, deg: 4 }); }
      }

      /* ---- 毛糸玉をえらぶ ---- */
      function flyBall(i, x0, y0, x1, y1, dur, land, glowing) { FLY.push({ i, x0, y0, x1, y1, t: 0, dur, land, glowing }); }
      function swapTo(i, x, y, dur, glowing) { const old = ballOf(color); flyBall(old, bl.x, bl.y - 48 - bl.hop, SLOTS[old][0], SLOTS[old][1], .5, 'slot'); flyBall(i, x, y, bl.home, bl.y - 48, dur, 'floor', glowing); color = BALLS[i]; bl.x = bl.home; bl.vx = 0; bl.hop = 0; bl.vh = 0; sagS.v = -.4; }
      const AUTO = [2, 6, 3, 5, 0, 7, 4, 1];
      function nextYarn(G) { // 踊りのとちゅうで、次の毛糸がひとりでに来る（子どもが自分でえらんだ時は、そのまま）
        const own = choseT > wrapT;
        if (owned < 8) { const i = owned++, hx = G.x - (G.kind === 'trio' ? 98 : G.kind === 'elephant' ? 64 : 50) * GUEST[G.kind].s; sfx.fx('pop', { deg: 5 }); if (own) flyBall(i, hx, GY - 160, SLOTS[i][0], SLOTS[i][1], .95, 'gift', 2); else swapTo(i, hx, GY - 170, .95, 2); } // 顔の前を通らないよう、左手の先から
        else if (!own && !FLY.length) { const old = ballOf(color); let i = AUTO[done % 8]; if (i === old) i = AUTO[(done + 3) % 8]; swapTo(i, SLOTS[i][0], SLOTS[i][1], .7, 1); sfx.fx('pop', { deg: i }); }
      }
      function choose(i) {
        const c = BALLS[i], old = ballOf(color); if (i === old) { hopBall(); return; } if (FLY.length > 3) return;
        swapTo(i, SLOTS[i][0], SLOTS[i][1], .46); choseT = t; save();
        sfx.fx('pop', { deg: i }); sfx.note(VOICE[i % 6], 2 + i, { vol: .13, delay: .05 }); puffWool(SLOTS[i][0], SLOTS[i][1], c === RAINBOW ? '#ff9ac0' : YARN[c], 9, 1.5); for (let k = 0; k < SLOTS.length; k++) if (k !== i) slotSp[k].kick(api.range(.4, 1.6));
      }
      function hopBall() { bl.vh = 420; bl.vx += api.range(-150, 150); sfx.fx('pop', { vol: .7, deg: 1 }); puffWool(bl.x, bl.y - 60, colHex(color), 7); }

      /* ---- 指 ---- */
      function strokeTo(x0, x1, vx) {
        const d = x1 - x0, n = Math.max(1, Math.ceil(Math.abs(d) / 9)); let q = 0;
        if (Math.abs(d) > .4) { const nd = d > 0 ? 1 : -1; if (nd !== dir) { dir = nd; blockCol = -1; } }
        for (let i = 1; i <= n; i++) {
          const x = x0 + d * i / n; if (x < L - 34 || x > R + 34) { blockCol = -1; continue; }
          if (blocked()) { waitPose(); continue; }
          const c = clamp(Math.floor((x - L) / SW), 0, N - 1); if (c === blockCol) continue; blockCol = -1;
          if (!cur.f[c]) { trav = 0; makeStitch(c, q++ * .022); }
          else { let ahead = false; for (let k = c + dir; dir && k >= 0 && k < N; k += dir) if (!cur.f[k]) ahead = true; trav += Math.abs(d) / n; if (trav >= SW * (ahead ? 2.1 : .92)) { trav = 0; let b = -1, bd = 99; for (let k = 0; k < N; k++) if (!cur.f[k]) { const e = Math.abs(k - c) + ((k - c) * dir < 0 ? .5 : 0); if (e < bd) { bd = e; b = k; } } if (b >= 0) makeStitch(b, q++ * .022); } }
        }
      }
      const blocked = () => knitDelay > 0 || fin > 0 || (full() && (wrap || !guest || guest.mode !== 'ready'));
      function knitNext(x, delay = 0) { // いちばん近い空きを1目。つついた時は、針のほうがそこへ行く
        if (blocked()) { waitPose(); return; } let b = -1, bd = 99; const c = clamp(Math.floor((x - L) / SW), 0, N - 1); for (let k = 0; k < N; k++) if (!cur.f[k]) { const e = Math.abs(k - c) + (k < c ? .1 : 0); if (e < bd) { bd = e; b = k; } } if (b < 0) return;
        aimP = L + (b + .5) * SW; aimT = t + .26; makeStitch(b, delay);
      }
      function waitPose() { if (t > sndNext) { sndNext = t + .16; sfx.fx('tick', { vol: .3, deg: 2 }); } }

      function down(p) {
        held = true; fingerX = p.x; fingerY = p.y; lastTouch = downT = t; moved = travV = 0; holdT = t + .5; onKnit = false; const x = p.x, y = p.y;
        stars.add({ x, y, r: 40, kind: 'ring', color: 'rgba(255,240,214,.8)', life: .45 }); puffWool(x, y, y < WIN.y + WIN.h && x > WIN.x && x < WIN.x + WIN.w ? '#ffffff' : colHex(color), 5);
        let b = -1, bd = 66; for (let i = 0; i < 8; i++) if ((i < owned) && BALLS[i] !== color && !FLY.some(f => f.i === i)) { const d = Math.hypot(x - SLOTS[i][0], y - SLOTS[i][1]); if (d < bd) { bd = d; b = i; } }
        if (b >= 0) return choose(b);
        if (Math.hypot(x - bl.x, y - (bl.y - 44)) < 74) return hopBall();
        if (Math.hypot(x - 636, y - 925) < 74) { por.v = 330; por.joy = Math.max(por.joy, 1.1); sfx.fx('giggle', { vol: .8 }); return; }
        if (guest && guest.mode !== 'wrap' && Math.abs(x - guest.x) < 110 && y > 560) { guest.sq.kick(4); sfx.fx('giggle', { vol: .8, deg: 1 }); if (guest.W) stars.add({ x: guest.x, y: y - 40, vy: -90, r: 17, kind: 'heart', color: '#ff8aa0', life: 1.1 }); return; }
        if (x > 1110 && y > 540) { chr.v += x < 1220 ? -.55 : .55; chr.purr = 1.6; sfx.tone({ f: 92, to: 80, dur: .5, vol: .09, attack: .08 }); sfx.tone({ f: 97, to: 84, dur: .5, vol: .08, delay: .35, attack: .08 }); return; }
        if (x > WIN.x - 10 && x < WIN.x + WIN.w + 10 && y > WIN.y - 10 && y < WIN.y + WIN.h + 10) { knock = 1; sfx.note('wood', 6, { vol: .12 }); sfx.note('wood', 7, { vol: .1, delay: .1 }); for (const q of line) { q.hopV = 260; q.joyT = .8; } for (const q of out) if (Math.abs(q.x - x) < 130) { q.mode = 'cheer'; q.mt = .2; } for (let i = 0; i < 9; i++) stars.add({ x: x + api.range(-26, 26), y: y + api.range(-20, 20), vx: api.range(-70, 70), vy: api.range(-90, 10), g: 60, r: api.range(4, 8), color: '#f4faff', life: 1.1, sway: 20 }); return; }
        if (x < 250 && y > 440) { fire.kick(9); sfx.fx('crumble', { vol: .5 }); sfx.fx('whoosh', { vol: .3 }); for (let i = 0; i < 12; i++) ember(1.6); return; }
        if (y < 130) { lights.kick(10); sfx.fx('sparkle', { vol: .7 }); return; }
        sfx.fx('pop', { vol: .5, deg: -2 }); if (Math.abs(x - CX) < N * SW / 2 + 70 && y > NY - 130) { onKnit = true; dir = 0; knitNext(x); pokeCloth(x, y, 60); }
      }
      function pokeCloth(x, y, v) { for (const q of rows) { const d = Math.abs(q.y - y); if (d < 90) q.vx += v * (1 - d / 90); } }
      function move(p) {
        fingerX = p.x; fingerY = p.y; lastTouch = t; const v = Math.abs(p.vx); if (v > 40) speed = lerp(speed, v, .12);
        tight = lerp(tight, clamp((speed - 260) / 1050, 0, 1), .14); strokeTo(p.px, p.x, p.vx);
        { const dx = Math.abs(p.x - p.px), dy = Math.abs(p.y - p.py); moved += dx + dy; if (moved > 24) holdT = t + .5; if (onKnit || (p.x > L - 40 && p.x < R + 40)) { travV += Math.max(0, dy - dx * .6); let q = 0; while (travV > 62) { travV -= 62; knitNext(p.x, q++ * .03); } } } // 上下にはらっても進む
        if (p.x > L - 40 && p.x < R + 40) { onKnit = true; if (p.y > Y0 + 60) pokeCloth(p.x, p.y, (p.x - p.px) * 2.2); for (let i = rows.length - 1; i >= Math.max(0, rows.length - 3); i--) rows[i].vx += (p.x - p.px) * .9; }
        lean.to = clamp(-p.vx / 2600, -.34, .34);
        if (p.x > WIN.x && p.x < WIN.x + WIN.w && p.y > WIN.y && p.y < WIN.y + WIN.h && stars.n < 60) stars.add({ x: p.x, y: p.y, vx: p.vx * .05, vy: api.range(-20, 30), g: 40, r: api.range(3, 6), color: '#f4faff', life: .9, sway: 20 });
      }
      function up() { if (onKnit && moved < 40 && t - downT < .6) knitNext(fingerX); held = false; lean.to = 0; blockCol = -1; lastTouch = t; }

      function ember(k = 1) { embers.add({ x: 70 + api.range(-70, 70), y: 700 + api.range(-20, 30), vx: api.range(-24, 24) * k, vy: -api.range(70, 170) * k, drag: .5, r: api.range(2, 4.6), color: api.pick(['#ffd36a', '#ff9a3d', '#ffe9a8']), life: api.range(.8, 1.7), sway: 40, rot: api.rand() * 6 }); }

      /* ================= 毎コマの計算 ================= */
      function stepCloth(dt) {
        const n = rows.length; let y = Y0 + slot.v; const st = 1 + clamp(stretch.v * .7, -.06, .07);
        for (let i = n - 1; i >= 0; i--) { const q = rows[i]; q.y = y + q.h * st / 2; y += q.h * st; if (q.w1) q.w += (q.w1 - q.w) * Math.min(1, dt * 14); }
        for (let s = 0; s < 2; s++) for (let i = n - 1; i >= 0; i--) { const q = rows[i], u = i === n - 1 ? 0 : rows[i + 1].ox, lo = i ? rows[i - 1].ox : q.ox, dep = n - 1 - i, wind = fin ? 0 : Math.sin(t * 1.15 + dep * .34) * 11 + Math.sin(t * .53 + dep * .2) * 7; q.vx += ((u - q.ox) * 210 + (lo - q.ox) * 120 - q.ox * 5 + wind - q.vx * 2.6) * dt / 2; if (fin) { const z = Math.min(1, fin / .1) * dt / 2; q.ox *= Math.exp(-17 * z); q.vx *= Math.exp(-22 * z); } const lim = q.h * .42, ox = q.ox + q.vx * dt / 2; q.ox = clamp(ox, u - lim, u + lim); if (ox !== q.ox) q.vx *= .5; }
      }
      function stepBall(dt) {
        pulled.vel *= Math.exp(-5 * dt); pulled.v += pulled.vel * dt * 1.6; bl.vx *= Math.exp(-1.9 * dt); bl.home = lerp(bl.home, guest ? 762 : 800, 2 * dt); bl.vx += (bl.home - bl.x) * 2.2 * dt; bl.x = clamp(bl.x + bl.vx * dt, 722, 872); bl.rot += (bl.vx * dt) / 48 + pulled.vel * dt * .02;
        bl.vh -= 1500 * dt; bl.hop += bl.vh * dt; if (bl.hop < 0) { bl.hop = 0; bl.vh = bl.vh < -90 ? -bl.vh * .42 : 0; }
        ballT -= dt; if (ballT < 0) { ballT = api.range(3, 6); bl.vx += api.pick([-1, 1]) * api.range(50, 110); }
        for (let i = FLY.length - 1; i >= 0; i--) { const f = FLY[i]; f.t += dt; if (f.t >= f.dur) { FLY.splice(i, 1); if (f.land === 'slot') { slotSp[f.i].kick(3); sfx.fx('drop', { vol: .5 }); } else if (f.land === 'floor') { bl.vh = f.glowing ? 330 : 190; sfx.fx('thud', { vol: .3, deg: 5 }); if (f.glowing) { sfx.fx('sparkle', { vol: .7 }); for (let k = 0; k < 9; k++) stars.add({ x: f.x1 + api.range(-60, 60), y: f.y1 + api.range(-50, 40), r: 13, kind: 'spark', color: f.i === 6 ? YARN[6 + k % 8] : '#fff0c4', life: .9, spin: 2 }); } } else { owned = Math.max(owned, f.i + 1); slotSp[f.i].kick(4); sfx.fx('sparkle'); for (let k = 0; k < 8; k++) stars.add({ x: f.x1 + api.range(-40, 40), y: f.y1 + api.range(-40, 40), r: 12, kind: 'spark', color: YARN[6 + k], life: .9, spin: 2 }); } } }
        hopT -= dt; if (hopT < 0) { hopT = 2.2; hopI = (hopI + 1) % owned; slotSp[hopI].kick(3.4); }
        for (const s of slotSp) s.step(dt);
      }
      function stepGuest(dt) {
        const len = lenOf(), k = clamp(len / needOf(line[0].kind), 0, 1);
        // 窓ぎわの動物が中へ
        if (!guest && line[0].mode === 'wait' && k > .5) { line[0].mode = 'leave'; line[0].t = 0; }
        for (const q of line) {
          q.t += dt; q.ph += dt; q.joyT = Math.max(0, (q.joyT || 0) - dt); q.hop = Math.max(0, q.hop + (q.hopV || 0) * dt); q.hopV = q.hop > 0 ? (q.hopV || 0) - 900 * dt : 0;
          if (q.mode === 'leave') { const v = (520 + Math.min(500, q.t * 500)) * (full() ? 1.6 : 1); q.x += v * dt; q.step = Math.sin(q.t * 22); if (q.x > WIN.x + WIN.w + 190) q.gone = true; }
          else { const far = q.slot, tx = far ? 1262 : q.kind === 'trio' ? 958 : 908, ty = far ? 492 : 604 + GUEST[q.kind].s * 7, ts = far ? .5 : 1, e = 1 - Math.exp(-2.4 * dt), mv = Math.abs(tx - q.x) > 6; q.x += (tx - q.x) * e; q.y += (ty - q.y) * e; q.sc += (ts - q.sc) * e; q.step = mv ? Math.sin(q.ph * 14) : Math.sin(q.ph * 7) * .7; }
        }
        if (line[0].gone) { const q = line.shift(); guest = { ...mk(q.kind, 0), x: 1520, y: GY, mode: 'enter', t: 0, sq: api.spring(0, 240, 9) }; line[0].slot = 0; line.push({ ...mk(nextKind(), 1), x: 1390 }); GX = guest.kind === 'trio' ? 1066 : guest.kind === 'elephant' ? 1030 : 1000; sfx.note('bell', 2, { vol: .07 }); sfx.note('bell', 5, { vol: .07, delay: .16 }); }
        if (guest) {
          const G = guest, d = GUEST[G.kind]; G.t += dt; G.ph += dt; G.sq.step(dt);
          if (G.mode === 'enter') { const fast = full() ? 1.7 : 1, v = clamp((G.x - GX) * 3.4, 60, 560) * fast; G.x -= v * dt; G.step = Math.sin(G.t * 15); G.hop = Math.abs(Math.sin(G.t * 7.5)) * 14; if (Math.floor(G.t * 4.7) !== Math.floor((G.t - dt) * 4.7)) sfx.fx('thud', { vol: .1, deg: 4 }); if (G.x < GX + 3) { G.x = GX; G.mode = 'ready'; G.step = 0; G.hop = 0; G.sq.kick(2.5); G.t = 0; checkGoal(); } }
          else if (G.mode === 'ready') { G.cold = lerp(G.cold, 1 - .35 * k, 2 * dt); G.step = Math.sin(G.ph * 9) * .6; G.worry = lerp(G.worry, k > .78 ? 0 : .85, 3 * dt); G.hop = k > .78 ? Math.abs(Math.sin(G.ph * 6)) * 18 : lerp(G.hop, 0, 8 * dt); checkGoal(); }
          else if (G.mode === 'wrap') { G.worry = Math.max(0, G.worry - dt * 2); G.cold = Math.max(.1, G.cold - dt * .3); G.step = 0; G.hop = lerp(G.hop, 0, 12 * dt); }
          else if (G.mode === 'dance') {
            G.cold = Math.max(0, G.cold - dt * 1.6); G.joy = 1; G.worn = Math.min(1, (G.worn || 0) + dt * 3.4); const quick = lenOf() > need() * .8 ? 1.4 : 2.7; const u = G.t;
            G.puff = .05 * Math.sin(clamp(u / .26, 0, 1) * Math.PI); if (G.kind === 'trio') { G.tilt = Math.sin(u * 5.2) * .07; G.hop = Math.abs(Math.sin(u * 5.2)) * 26; } else if (G.kind === 'giraffe') { G.bend = Math.sin(u * 4.2) * .8; G.hop = Math.abs(Math.sin(u * 4.2)) * 16; } else if (G.kind === 'elephant') { G.tilt = Math.sin(u * 4) * .045; G.hop = Math.max(0, Math.sin(u * 8)) * 14; if (u > .4 && u < 1.7 && Math.floor(u * 16) !== Math.floor((u - dt) * 16)) stars.add({ x: G.x + 60, y: GY - 215, vx: api.range(30, 260), vy: -api.range(260, 460), g: 520, r: api.range(9, 16), kind: api.pick(['heart', 'star']), color: api.pick(['#ff9db0', '#ffd35e', '#9fd4ff']), life: 1.5, spin: 3, drag: .2 }); } else { const j = Math.abs(Math.sin(u * 5.6)); G.hop = j * j * 90; G.tilt = Math.sin(u * 5.6) * .08; }
            if (Math.floor(u * 1.78) !== Math.floor((u - dt) * 1.78)) { G.sq.kick(-2.4); sfx.fx('thud', { vol: .16, deg: 3 }); }
            if (u > 1.15 && !G.gave) { G.gave = 1; nextYarn(G); }
            if (u > quick && G.hop < 22) { G.mode = 'exit'; G.t = 0; }
          } else if (G.mode === 'exit') { G.x += (240 + G.t * 620) * dt; G.step = Math.sin(G.t * 18); G.hop = Math.abs(Math.sin(G.t * 8)) * 30; G.tilt = .05; G.bend = -.2; if (G.x > 1560) { guest = null; goOut(G); } }
          G.blinkT -= dt; if (G.blinkT < -.13) G.blinkT = api.range(2, 4.5);
          const sd = clamp((tipX - G.x) / 420, -1, 1); G.look[0] = lerp(G.look[0], G.mode === 'wrap' && wrap ? clamp((wrap.frames[wrap.K - 1].x - G.x) / 120, -1, 1) : sd, 6 * dt); G.look[1] = lerp(G.look[1], G.mode === 'wrap' ? .4 : -.35, 6 * dt);
        }
        if (wrap) {
          wrap.t += dt; const q = Math.min(1, wrap.t / wrap.dur); if (!wrap.tied) { layoutWrap(q); const hd = wrap.frames[wrap.K - 1]; if (Math.floor(wrap.t * 30) !== Math.floor((wrap.t - dt) * 30) && fluff.n < 110) { const k2 = Math.floor(api.rand() * wrap.K), f = wrap.frames[k2]; fluff.add({ bk: f.m || q > .6 ? 1 : 0, x: f.x, y: f.y, vx: api.range(-30, 30), vy: api.range(-40, 20), g: 60, drag: 1.5, r: api.range(6, 11), ci: wrap.pat[k2], color: YARN[wrap.pat[k2]], life: api.range(.8, 1.4), sway: 30, rot: api.rand() * 6 }); }
            const nn = Math.floor(q * 15); if (nn !== wrap.note) { wrap.note = nn; const c = wrap.pat[clamp(Math.floor((1 - nn / 15) * wrap.K), 0, wrap.K - 1)]; sfx.note('musicbox', 2 + (c + nn) % 8, { vol: .08 }); if (q > .55) guest.sq.kick(.8); } guest.sq.to = .1 * smooth((q - .9) / .1); if (hd.z < 0) por.look[0] = .8; if (q >= 1) tie(); }
          if (wrap.tied && wrap.t > wrap.dur + .1) wrap = null;
        }
      }
      function goOut(G) { dress(G.kind, G.pat); save(); }
      function dress(kind, src) { // 巻いてもらった子は、窓の外で遊ぶ
        if (out.length >= 5) { const o = out.find(q => q.mode !== 'bye'); if (o) { o.mode = 'bye'; o.mt = 0; } }
        if (out.length >= 9) out.shift(); let cv = 0; while (out.some(q => q.cv === cv)) cv++;
        const d = GUEST[kind], P = wornPath(d.neck, kind === 'trio' ? 15 : 9), pat = P.map((_, i) => src[Math.min(src.length - 1, Math.floor((i + .5) / P.length * src.length))]); const n = out.length;
        out.push({ cv, s: d.out, kind, W: P, pat, x: WIN.x + WIN.w + 90, y: 512 + (n * 41 + 34) % 66, tx: 1000 + (n * 131 + 70) % 225, mode: 'go', mt: 0, hop: 0, tilt: 0, step: 0, face: -1, ph: api.rand() * 6, joy: 1, bend: 0, sq: 0, lookX: 0 }); paintOut(out[out.length - 1]);
      }
      function paintOut(q) { const g = outC[q.cv].getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 420, 390); g.setTransform(1.5, 0, 0, 1.5, 210, 348); const x = q.x, y = q.y, h = q.hop, a = q.tilt; q.x = q.y = q.hop = 0; q.tilt = 0; q.tw = a; drawAnimal(g, q, q.s, { joy: q.joy, worry: 0, cold: 0, step: q.step, lookX: q.lookX, lookY: 0, blink: (q.ph % 3.7) < .16, warm: 0 }); q.x = x; q.y = y; q.hop = h; q.tilt = a; }
      function stepOut(dt) {
        for (let k = 0; k < Math.min(2, out.length); k++) paintOut(out[outTurn++ % out.length]);
        for (let i = out.length - 1; i >= 0; i--) {
          const q = out[i], s = GUEST[q.kind].out * (.86 + (q.y - 512) / 66 * .3); q.s = s; q.mt += dt; q.ph += dt; q.tilt *= Math.exp(-6 * dt); q.bend *= Math.exp(-4 * dt); q.lookX = lerp(q.lookX, 0, 3 * dt);
          if (q.mode === 'go' || q.mode === 'bye') { const tx = q.mode === 'bye' ? 1500 : q.tx, d = tx - q.x; q.face = d > 0 ? 1 : -1; const v = clamp(Math.abs(d) * 2.4, 40, 170); q.x += Math.sign(d) * Math.min(Math.abs(d), v * dt); q.hop = Math.abs(Math.sin(q.ph * 7)) * 17 * s; q.step = Math.sin(q.ph * 14); q.joy = .8; q.lookX = q.face * .7; if (q.mode === 'bye' && q.x > 1440) { out.splice(i, 1); continue; } if (q.mode === 'go' && Math.abs(d) < 4) { q.mode = 'rest'; q.mt = 0; q.dur = api.range(.8, 2.4); } }
          else if (q.mode === 'cheer') { q.hop = Math.abs(Math.sin(q.mt * 6)) * 34 * s; q.joy = 1; q.tilt = Math.sin(q.mt * 6) * .08; if (q.mt > 2.09) { q.mode = 'rest'; q.mt = 0; q.dur = 1; } }
          else if (q.mode === 'slide') { q.x += q.face * (230 - q.mt * 130) * dt; q.tilt = q.face * .26 * Math.min(1, q.mt * 6); q.hop = 0; q.joy = 1; q.step = 0; if (Math.floor(q.mt * 20) !== Math.floor((q.mt - dt) * 20)) stars.add({ x: q.x - q.face * 20, y: q.y - 4, vx: -q.face * api.range(20, 90), vy: -api.range(20, 90), g: 160, r: api.range(3, 6), color: '#ffffff', life: .6, in: 1 }); if (q.mt > 1.3 || q.x < WIN.x + 70 || q.x > WIN.x + WIN.w - 90) { q.x = clamp(q.x, WIN.x + 70, WIN.x + WIN.w - 90); q.mode = 'rest'; q.mt = 0; q.dur = .8; } }
          else if (q.mode === 'dance') { q.hop = Math.abs(Math.sin(q.mt * 5)) * 12 * s; q.tilt = Math.sin(q.mt * 5) * .12; q.bend = Math.sin(q.mt * 5) * .7; q.joy = 1; if (q.mt > 2.5) { q.mode = 'rest'; q.mt = 0; q.dur = 1.2; } }
          else { q.hop = Math.max(0, q.hop - 90 * dt); q.step = 0; q.joy = .3 + .3 * Math.sin(q.ph); if (q.mt > q.dur) { q.mt = 0; const r = api.rand(); if (r < .4) { q.mode = 'go'; q.tx = api.range(WIN.x + 130, WIN.x + WIN.w - 98); } else if (r < .62) { q.mode = 'slide'; q.face = q.x > WIN.x + WIN.w / 2 ? -1 : 1; } else if (r < .85) q.mode = 'dance'; else { q.mode = 'cheer'; } } }
        }
      }
      function update(dt) {
        t += dt; knitDelay = Math.max(0, knitDelay - dt); if (knitDelay <= 0) castOn = Math.min(1, castOn + dt * 2.6); speed *= Math.exp(-(held ? .8 : 2.4) * dt); if (!held) tight = lerp(tight, .3, .4 * dt);
        if (!rows.length && !cur.n && t > castN && !FLY.some(f => f.land === 'floor')) { const c = cast.findIndex((v, i) => v !== colAt(color, i)); if (c >= 0) { cast[c] = colAt(color, c); castB[c] = t; castN = t + .045; sfx.note('musicbox', c, { vol: .05 }); } }
        // 編み棒
        if (held && onKnit && t > holdT) { holdT = t + .4; knitNext(fingerX); } // 押しつづけても、ゆっくり編める
        if (t < aimT) { aimX = aimP; aimY = NY + 10; } else if (held && fingerX > L - 170 && fingerX < R + 150) { aimX = fingerX; aimY = clamp(lerp(NY + 8, fingerY, .16), NY - 16, NY + 52); } else if (!held) { aimX = tipX < CX ? Math.min(tipX, L - 22) : Math.max(tipX, R + 18); if (t - lastTouch < .5) aimX = tipX; aimY = NY + 10 + Math.sin(t * 1.7) * 5; }
        const e = 1 - Math.exp(-(t < aimT ? 34 : held ? 46 : 5) * dt); tipX += (aimX - tipX) * e; tipY += (aimY - tipY) * e;
        for (const s of [lean, poke, rod, slot, stretch, sagS, partyS, fire, lights]) s.step(dt);
        if (held && t - lastTouch > .12) lean.to = 0; sagS.to = 1;
        if (fin) { fin += dt; if (fin > .38) { startWrap(); fin = 0; } } slot.to = fin ? 5 : wrap && !rows.length ? 6 : lerp(48, 32, tight);
        stepCloth(dt); stepBall(dt); stepGuest(dt); stepOut(dt); stepEvent(dt); stepAsk(dt, clamp(lenOf() / need(), 0, 1));
        fluff.update(dt); stars.update(dt); embers.update(dt); rays = Math.max(0, rays - dt * (guest && guest.mode === 'dance' ? .34 : 1.5)); aur = lerp(aur, lastPat ? (rays > 0 ? 1 : .42) : 0, (rays > 0 ? 1.6 : .16) * dt); dim = lerp(dim, wrap && !wrap.tied ? 1 : 0, (wrap ? 3 : 7) * dt); fallT -= dt; if (rays > .12 && fallT < 0 && lastPat) { fallT = .045; const c = lastPat[Math.floor(api.rand() * lastPat.length)]; fluff.add({ x: api.range(20, W - 20), y: -20, vx: api.range(-20, 20), vy: api.range(120, 210), g: 26, drag: .25, r: api.range(8, 17), ci: c, color: YARN[c], life: api.range(3, 4.4), sway: 60, rot: api.rand() * 6, fade: .25 }); } knock = Math.max(0, knock - dt * 3);
        emberT -= dt; if (emberT < 0) { emberT = api.range(.18, .6); ember(); }
        breathT -= dt; if (breathT < 0) { breathT = 1.7; const q = line[0]; if (q.mode === 'wait') stars.add({ x: q.x + 26, y: q.y - (q.kind === 'giraffe' ? 215 : q.kind === 'trio' ? 95 : 118), vx: 16, vy: -14, r: 26, kind: 'puff', color: 'rgba(235,244,255,.5)', life: 1.5, fade: .8, drag: 1 }); }
        for (const s of snow) { s.y += s.v * dt; s.x += Math.sin(t * .9 + s.p) * 14 * dt; if (s.y > WIN.y + WIN.h) { s.y = WIN.y - 6; s.x = WIN.x + api.rand() * WIN.w; } }
        // ゆりいすとねこ
        chr.v += (-chr.a * 9 - chr.v * .5) * dt; chr.v += Math.sin(t * 2.95) * .018 * dt * 9; chr.a = clamp(chr.a + chr.v * dt, -.2, .2); chr.purr = Math.max(0, chr.purr - dt);
        // ぽろ
        por.v -= 1500 * dt; por.hop += por.v * dt; if (por.hop < 0) { por.hop = 0; por.v = por.joy > .2 ? 340 : 0; } por.joy = Math.max(0, por.joy - dt); const lx = held ? fingerX : guest && (guest.mode === 'enter' || guest.mode === 'dance') ? guest.x : tipX, ly = held ? fingerY : NY; por.look[0] = lerp(por.look[0], clamp((lx - 636) / 260, -1, 1), 7 * dt); por.look[1] = lerp(por.look[1], clamp((ly - 900) / 400, -1, 1), 7 * dt);
      }

      /* ================= 絵 ================= */
      const seg2 = (g, img, x, y, tx, ty, len, bx, by, shade, lite) => { if (lite) { g.save(); g.transform(bx / 100, by / 100, -tx * len / 20, -ty * len / 20, x, y); g.drawImage(img, -54, -15, 108, 30); g.restore(); return; } g.save(); g.transform(bx / 100, by / 100, -tx * len / 20, -ty * len / 20, x, y); g.drawImage(img, -54, -15, 108, 30); if (shade < .44) g.drawImage(roll, -51, -10.5, 102, 21); if (shade > .03) { g.fillStyle = `rgba(64,22,70,${shade})`; g.fillRect(-51, -10.5, 102, 21); } g.restore(); };
      function fringe(g, x, y, ang, w, len, id, sw, cnt) { // 端のふさ
        g.save(); g.translate(x, y); g.rotate(ang); g.lineCap = 'round'; const n = cnt || Math.max(4, Math.round(w / (len * .32))), lw = w / n * .92;
        for (let p = 0; p < (len < 12 ? 2 : 3); p++) { g.strokeStyle = p > 1 ? alpha(tone(YARN[id], .7), .5) : p ? YARN[id] : tone(YARN[id], -.34); g.lineWidth = p > 1 ? lw * .22 : p ? lw * .78 : lw; g.beginPath(); for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5, a = u * w * .96, q = Math.sin(t * 2.6 + i * 1.3) * len * .06 + sw * len * .5 + u * len * .16; g.moveTo(a, -len * .12); g.quadraticCurveTo(a, len * .5, a + q, len * (.92 + .1 * Math.sin(i * 2.7))); } g.stroke(); } g.restore();
      }
      // 巻いたマフラー。pass 0=うしろ 1=手前
      function drawWorn(g, P, pat, s, pass, sw, bend, k1 = 1, ph = 0) { // k1: 巻きおわってからの なじみ具合 0..1
        const K = P.length, nk = P.nk, len = P.ds * s * 1.14, lite = s < 1.3; if (!pass && lite) return;
        if (pass) for (const m of [2, 3]) { // 端: 根もとから先へ、風になびく
          const rt = P.r[m - 2], n = P.n[m - 2], h = (m === 2 ? nk.t1 : nk.t2) / n; let x = rt[0] + (bend ? bendX(rt[1], bend) : 0), y = rt[1], a = 0;
          for (let i = 0; i < n; i++) { const d = (i + .5) * h, k = m === 2 ? n - 1 - i : K - n + i; a = tailA(nk, m, d, sw * k1, k1 * Math.sin(t * 3.4 + ph + m - d * .13) * .012 * d); const sx = -Math.sin(a), sy = Math.cos(a); seg2(g, strip[pat[k]], (x + sx * h / 2) * s, (y + sy * h / 2) * s, sx, sy, h * s * 1.14, -sy * nk.tb * s, sx * nk.tb * s, (m === 2 ? .1 : .02) + (i ? 0 : .12), lite); x += sx * h; y += sy * h; }
          fringe(g, x * s, y * s, a, nk.tb * s * .96, (lite ? 10 : 12.5) * s, pat[m === 2 ? 0 : K - 1], sw * k1 * -.4, lite ? 4 : 5);
        }
        for (let k = 0; k < K; k++) { const p = P[k]; if (p.m !== 1 || (p.z >= -.02) !== !!pass) continue; const bx = bend ? bendX(p.y, bend) : 0, e = 1 - Math.abs(p.z); seg2(g, strip[pat[k]], (p.x + bx) * s, p.y * s, Math.abs(p.tx) < .2 ? .2 * (p.tx < 0 ? -1 : 1) : p.tx, p.ty, len, 0, p.by * s * (.8 + .24 * Math.sqrt(Math.abs(p.z))), pass ? e * e * .34 + (p.x > 0 ? .04 : 0) : .45, lite); }
        if (pass && k1 > .02) { // むすび目
          const [a, b] = P.r, one = nk.n > 3 || nk.n < 2, x = (b[0] - 1) + (bend ? bendX(b[1], bend) : 0), y = one ? b[1] + (nk.n > 3 ? 5 : 0) : (a[1] + b[1]) / 2 + 1, hh = nk.band * (one ? .5 : .56) * k1, id = one ? K - P.n[1] - 1 : P.n[0] + 1; g.fillStyle = 'rgba(64,22,70,.28)'; g.beginPath(); g.ellipse((x + 1.4) * s, (y + 2) * s, nk.band * .62 * s * k1, hh * 1.7 * s, 0, 0, 7); g.fill();
          for (let j = -1; j < 2; j++) seg2(g, strip[pat[id]], x * s, (y + j * hh) * s, 0, 1, hh * s * 1.2, -nk.band * (j ? .8 : 1) * s * k1, 0, j > 0 ? .16 : .02, lite);
        }
      }
      const kitOpt = { x: 0, y: 0 };
      function drawAnimal(g, q, s, o) { // 足もと原点。o: joy worry cold step lookX lookY t blink
        const wob = o.cold > .5 && !q.W ? Math.sin(t * 46 + q.ph) * 1.1 * s * .5 : 0; g.save(); g.translate(q.x + wob, q.y - (q.hop || 0) * 1); if (q.tilt) g.rotate(q.tilt); const sq = q.sq && q.sq.v !== undefined ? clamp(q.sq.v, -.25, .25) : 0; const pf = 1 + (q.puff || 0); g.scale((1 + sq * .8) * pf, (1 - sq) * pf);
        const sw = Math.sin(t * 2.3 + q.ph) * .12 + (q.tw || q.tilt || 0) * 1.6 + (q.mode === 'exit' || q.mode === 'go' || q.mode === 'slide' ? (q.face || 1) * .42 : 0);
        const k1 = q.worn === undefined ? 1 : easeBack(clamp(q.worn, 0, 1)); if (q.W) drawWorn(g, q.W, q.pat, s, 0, sw, q.bend, k1, q.ph);
        else if (q.mode === 'wrap' && wrap) { g.save(); g.translate(-q.x, -q.y); drawFlight(g, 0); g.restore(); }
        const f = (kind, x, y, ph) => api.friend(g, kind, { ...kitOpt, x, y, s, joy: o.joy, worry: o.worry, step: o.step * (ph % 2 ? -1 : 1), lookX: o.lookX, lookY: o.lookY, blink: o.blink, t: t + ph, arm: o.arm, color: mix(BASE[kind], '#a9c2ec', o.cold * .5) });
        if (q.kind === 'giraffe') giraffe(g, api, { s, joy: o.joy, worry: o.worry, step: o.step, lookX: o.lookX, lookY: o.lookY, blink: o.blink, t, cold: o.cold, bend: q.bend || 0 });
        else if (q.kind === 'trio') { const h = clamp(o.joy * 10 - 6, 0, 1) * Math.sin(t * 9) * 3 * s; f('penguin', -57 * s, -3 * s - Math.max(0, h), 1); f('penguin', 57 * s, -3 * s - Math.max(0, -h), 3); f('penguin', 0, 2 * s, 0); }
        else f(q.kind, 0, 0, 0);
        if (q.W && o.warm) { const y = q.kind === 'giraffe' ? -90 : -46; glow(g, 0, y * s, 82 * s, '#ff8a5a', o.warm); }
        if (q.W) drawWorn(g, q.W, q.pat, s, 1, sw, q.bend, k1, q.ph);
        g.restore();
      }
      function drawFlight(g, pass) {
        const w = wrap; if (!w || w.tied) return;
        for (let k = 0; k < w.K; k++) { const f = w.frames[k]; if (f.w < .5 || (f.z < 0) !== !pass) continue; const e = f.m === 1 ? 1 - Math.abs(f.z) : 0, tx = f.m === 1 && Math.abs(f.tx) < .2 ? .2 * (f.tx < 0 ? -1 : 1) : f.tx; if (pass && (k === 0 || k === w.K - 1)) fringe(g, f.x, f.y, Math.atan2(f.ty, f.tx) + (k ? -Math.PI / 2 : Math.PI / 2), f.wd * .94, 12.5 * w.s, w.pat[k], 0, 5); seg2(g, strip[w.pat[k]], f.x, f.y, tx, f.ty, f.len * 1.16, f.bx * f.wd * (1 - .2 * e * e), f.by * f.wd * (1 - .2 * e * e), f.z < 0 ? .45 : e * e * .34 + (1 - Math.abs(Math.cos(f.w * Math.PI))) * .3); }
        if (pass && w.rf[0].w < .5) { const f = w.rf[0], q = w.rows[0]; fringe(g, f.x - f.tx * (f.len / 2 + 2), f.y - f.ty * (f.len / 2 + 2), Math.atan2(f.ty, f.tx) + Math.PI / 2, N * SW * q.w * .97 * f.wd, 42, q.c[3], 0, 25); }
        if (pass) for (let i = 0; i < w.rows.length; i++) { const f = w.rf[i], q = w.rows[i]; if (f.w >= .5) continue; g.save(); g.transform(f.bx * f.wd, f.by * f.wd, -f.tx, -f.ty, f.x, f.y); for (let c = 0; c < N; c++) g.drawImage(stitch[q.c[c]], (c - 3.5) * SW * q.w - 32 * q.w, -34 * f.len / 40, 64 * q.w, 68 * f.len / 40); if (f.wd < .98) { g.fillStyle = `rgba(64,22,70,${(1 - f.wd) * .4})`; g.fillRect(-N * SW / 2 * q.w, -f.len / 2, N * SW * q.w, f.len); } g.restore(); }
      }
      function drawOutside(g) {
        g.save(); rr(g, WIN.x, WIN.y, WIN.w, WIN.h, 14); g.clip(); g.drawImage(outside, WIN.x - 10, WIN.y - 10, WIN.w + 20, WIN.h + 20);
        if (aur > .02) for (let i = 0; i < 24; i++) { const u = i / 23, x = WIN.x + 50 + u * (WIN.w - 100), y = 318 - Math.sin(u * 5.2 + t * .35) * 24 - u * 16, c = YARN[lastPat[Math.floor((i + .5) / 24 * lastPat.length)]], h = 104 + Math.sin(i * 1.9 + t * .8) * 26; g.save(); g.translate(x, y); g.transform(.2, 0, -.06, 1, 0, 0); glow(g, 0, -h * .3, h * 1.15, tone(c, .12), aur * (.62 + .2 * Math.sin(t * 1.1 + i * .8)), false); glow(g, 0, 0, h * .8, c, aur * .3); g.restore(); }
        // ごほうびのたびに灯る木のあかり
        const tr = [[846, 452, 176], [1322, 446, 190]]; for (let i = 0; i < lampK * 5; i++) { const [x, y, h] = tr[i % 2], k = Math.floor(i / 2), lv = (k * 7 % 20) / 20, yy = y - h * (.1 + lv * .72), xx = x + Math.sin(k * 2.4) * h * .25 * (1 - lv), c = YARN[6 + (i * 3) % 8], a = .6 + .4 * Math.sin(t * 2.2 + i * 1.7); glow(g, xx, yy, 15, c, a); g.fillStyle = tone(c, .4); g.beginPath(); g.arc(xx, yy, 3.4, 0, 7); g.fill(); }
        glow(g, 1048, 414, 60 + Math.sin(t * 3) * 3, '#ffb85a', .35); drawTown(g); if (ev && ev.k === 'lamp') for (let i = 0; i < 9; i++) { const T = ev.t - i * .28; if (T < 0) continue; const y = 420 - T * 78; if (y > 80) glow(g, 880 + (i * 151) % 420 + Math.sin(T * 2 + i) * 9, y, 22, YARN[ev.pat[i]], 1); }
        for (let i = 0; i < 35; i++) { const s = snow[i], z = s.r * .9; g.drawImage(flk, s.x - z, s.y - z, z * 2, z * 2); }
        const A = out.map(q => [q.y, q, 1]).concat(line.filter(q => q.slot).map(q => [q.y, q, 0])).sort((a, b) => a[0] - b[0]);
        for (let i = 0; i < men.length; i++) drawMan(g, i); if (ev && ev.k === 'ribbon') drawRibbon(g, true);
        for (const [, q, dressed] of A) dressed ? drawOut(g, q) : drawWait(g, q);
        if (ev && ev.k === 'ribbon') drawLink(g);
        for (const q of line) if (!q.slot) drawWait(g, q);
        for (let i = 35; i < 70; i++) { const s = snow[i], z = s.r * 1.2; g.drawImage(flk, s.x - z, s.y - z, z * 2, z * 2); }
        if (knock > 0) { g.fillStyle = `rgba(255,255,255,${knock * .12})`; g.fillRect(WIN.x, WIN.y, WIN.w, WIN.h); }
        g.restore();
      }
      function drawOut(g, q) { const s = q.s, wd = q.kind === 'trio' ? 90 : 30; shadow(g, q.x, q.y, wd * s, 8 * s, .35, '#26407f'); g.save(); g.translate(q.x, q.y - q.hop); if (q.tilt) g.rotate(q.tilt); g.drawImage(outC[q.cv], -140, -232, 280, 260); g.restore(); }
      const MOTIF = [['..##..##..', '.########.', '.########.', '.########.', '..######..', '...####...', '....##....'], ['....##....', '...####...', '##########', '.########.', '..######..', '.########.', '.###..###.'], ['....##....', '...####...', '..######..', '...####...', '..######..', '.########.', '....##....']];
      function drawQuilt(g) { // 1: かべいっぱいの編み物が、はりからほどけて下がる
        const e = ev, u = e.t < e.end ? easeOut(clamp(e.t / .7, 0, 1)) : 1 - smooth((e.t - e.end) / .5); if (u < .01) return; const cw = 51.2, ch = 52, x0 = 262, y0 = 12, nr = 11, h = nr * ch * u, M = MOTIF[e.cyc % 3], X = r => x0 + Math.sin(t * 2.6 - r * .45) * r * 1.1; g.save(); g.beginPath(); g.rect(200, y0, 640, h); g.clip(); g.fillStyle = 'rgba(40,12,40,.28)'; g.fillRect(x0 + 14, y0, cw * 10 + 4, h);
        for (let r = 0; r < nr; r++) { const y = y0 + (r + .5) * ch; if (y - ch > y0 + h) break; const bg = e.pat[r], fg = bg === 1 || bg === 14 || bg === 2 || bg === 8 ? 0 : 1, m = M[r - 2]; for (let c = 0; c < 10; c++) g.drawImage(stitch[m && m[c] === '#' ? fg : bg], X(r) + (c + .5) * cw - 37.2, y - 44.2, 74.5, 88.4); }
        const s = g.createLinearGradient(x0, 0, x0 + 512, 0); for (let i = 0; i <= 8; i++) s.addColorStop(i / 8, i % 2 ? 'rgba(60,16,60,.32)' : 'rgba(60,16,60,.12)'); g.fillStyle = s; g.fillRect(x0 - 14, y0, 540, h); g.restore();
        const yy = y0 + h, X1 = X(h / ch), R0 = 34 * Math.sqrt(1 - u) * Math.min(1, u * 4); if (u > .93) fringe(g, X1 + 256, yy, 0, 506, 40 * smooth((u - .93) / .07), e.pat[10], Math.sin(t * 2.6 - 5) * .3, 26); if (R0 > 2) { const id = e.pat[clamp(Math.floor(h / ch), 0, 10)]; for (let c = 0; c < 10; c++) g.drawImage(stitch[id], X1 + (c + .5) * cw - 37.2, yy - R0 * 1.1, 74.5, R0 * 2.3); const q = g.createLinearGradient(0, yy - R0, 0, yy + R0); q.addColorStop(0, 'rgba(60,16,60,.12)'); q.addColorStop(.3, 'rgba(255,240,214,.3)'); q.addColorStop(1, 'rgba(50,10,56,.5)'); g.fillStyle = q; g.fillRect(X1 - 4, yy - R0, 520, R0 * 2); g.strokeStyle = tone(YARN[id], -.3); g.lineWidth = 4; for (const x of [X1 - 4, X1 + 516]) { g.fillStyle = YARN[id]; g.beginPath(); g.ellipse(x, yy, R0 * .36, R0, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, yy, R0 * .2, R0 * .55, 0, 0, 7); g.stroke(); } }
      }
      function drawLace(g) { for (const q of ev.L) if (q.y > -90 && q.y < 1140) { g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(.55 + .45 * Math.abs(Math.cos(t * 1.1 + q.p)), 1); g.globalAlpha = .94; g.drawImage(lace, -q.r, -q.r, q.r * 2, q.r * 2); g.restore(); } } // 2: レースの雪
      function drawRibbon(g, inside) { // 3: 全部つながった長いマフラー。窓からは外の絵として描く
        const e = ev, T = e.T, n = 74, gap = 3.3, hd = clamp((e.t - .1) / 3.6, 0, 1.2) * (T.length + n * gap); for (let j = n - 1; j >= 0; j--) { const S = hd - j * gap, i = Math.floor(S); if (i < 0 || i >= T.length || (i >= e.in) !== inside) continue; const p = T[i], far = smooth((i / T.length - .58) / .34), w = lerp(88, 13, far), c = Math.cos(i * .035 + t * 1.5), wd = w * (.45 + .55 * Math.abs(c)), fl = Math.sin(i * .09 - t * 7) * 10 * (1 - far), len = gap * 8 * 1.2; if (j === 0 || j === n - 1) fringe(g, p[0] - p[3] * fl, p[1] + p[2] * fl, Math.atan2(p[3], p[2]) + (j ? Math.PI / 2 : -Math.PI / 2), wd * .9, lerp(38, 8, far), e.all[j ? 0 : e.all.length - 1], 0, 6); seg2(g, strip[e.all[Math.floor((1 - (j + .5) / n) * e.all.length)]], p[0] - p[3] * fl, p[1] + p[2] * fl, p[2], p[3], len, -p[3] * wd, p[2] * wd, (1 - Math.abs(c)) * .34, far > .6); }
      }
      function drawLink(g) { // 外のみんなの首を、1本でつなぐ
        const grow = clamp((ev.t - 2.7) * 420, 0, 9999), shr = clamp((ev.t - 7) * 900, 0, 9999), A = out.filter(q => q.mode !== 'bye').sort((a, b) => a.x - b.x); let S = 0, n = 0; for (let i = 0; i < A.length - 1; i++) { const a = A[i], b = A[i + 1], ay = a.y - a.hop + GUEST[a.kind].neck.cy * a.s * .84, by = b.y - b.hop + GUEST[b.kind].neck.cy * b.s * .84, d = Math.hypot(b.x - a.x, by - ay), m = Math.max(2, Math.ceil(d / 10)), sag = Math.min(34, d * .24); for (let k = 0; k < m; k++, n++) { S += d / m; if (S > grow || S < shr) continue; const u = (k + .5) / m, x = lerp(a.x, b.x, u), y = lerp(ay, by, u) + 4 * u * (1 - u) * sag, dx = b.x - a.x, dy = by - ay + 4 * (1 - 2 * u) * sag, l = Math.hypot(dx, dy) || 1; seg2(g, strip[ev.all[Math.floor(n / 2) % ev.all.length]], x, y, dx / l, dy / l, d / m * 1.25 * Math.max(1, l / Math.max(1, d)), -dy / l * 15, dx / l * 15, 0, true); } }
      }
      function drawLamps(g) { for (const q of ev.L) { const T = ev.t - q.d; if (T < 0) continue; const y = 1110 - T * q.v, x = q.x + Math.sin(T * 1.7 + q.p) * 26; if (y < -90) continue; const c = q.i === RAINBOW ? YARN[6 + Math.floor(T * 5 + q.p) % 8] : YARN[q.i], b = ballOf(q.i); glow(g, x, y, q.r * 3.1, mix(c, '#ffd48a', .45), .75 + .2 * Math.sin(t * 5 + q.p)); drawBall(g, b < 0 ? 6 : b, x, y, q.r, T * .8 + q.p); g.globalAlpha = .4; glow(g, x, y, q.r * 1.2, '#fff2c8', 1); g.globalAlpha = 1; } } // 4: あかりの毛糸玉
      const MANX = [[1178, 480, 1], [1098, 470, .82], [964, 480, .9]];
      function drawMan(g, i) { // 雪だるま。玉がころがってきて、つみ重なる
        const m = men[i], [X, Y, S] = MANX[i], T = m.t; g.save(); g.translate(X, Y); g.scale(S, S); const a = smooth(T / .9), b = smooth((T - .5) / .9), up = smooth((T - 1.15) / .35), bx = (1 - a) * 210, r1 = 14 + 24 * a, hx = (1 - b) * -190, r2 = 8 + 18 * b, hop = up > 0 && up < 1 ? Math.sin(up * Math.PI) * 26 : 0, dn = T > 1.5 && T < 2.1 ? Math.sin((T - 1.5) / .6 * Math.PI * 2) * (2.1 - T) * 5 : 0;
        shadow(g, bx + 4, 1, r1 * 1.05, 7, .34, '#26407f'); const sn = (x, y, r, rot) => { ball(g, x, y, r, '#e9f2ff', { shine: 0 }); g.strokeStyle = 'rgba(130,160,225,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r * .6, rot, rot + 1.5); g.stroke(); }; sn(bx, -r1 + dn, r1, -bx / r1); const hy = lerp(-r2, -r1 * 2 - r2 * .72, up) - hop + dn * 1.6; if (T > .5) sn(hx, hy, r2, hx / r2);
        const f = clamp((T - 1.5) * 4, 0, 1); if (f > 0) { const z = easeBack(f); g.save(); g.translate(hx, hy); g.scale(z, z); g.fillStyle = '#46303a'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 9, -3, 2.8, 0, 7); g.fill(); } g.fillStyle = '#ff9a45'; g.beginPath(); g.moveTo(-2, 1); g.lineTo(15, 6); g.lineTo(-1, 8); g.fill(); g.strokeStyle = '#46303a'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.arc(0, 5, 9, .5, 1.5); g.stroke(); g.fillStyle = 'rgba(244,120,106,.4)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 16, 5, 4.5, 3, 0, 0, 7); g.fill(); } const hc = YARN[m.pat[0]]; g.fillStyle = hc; g.beginPath(); g.moveTo(-22, -14); g.quadraticCurveTo(-18, -46, 0, -46); g.quadraticCurveTo(18, -46, 22, -14); g.quadraticCurveTo(0, -24, -22, -14); g.fill(); g.strokeStyle = tone(hc, .45); g.lineWidth = 6; g.beginPath(); g.moveTo(-22, -15); g.quadraticCurveTo(0, -25, 22, -15); g.stroke(); g.drawImage(pom[m.pat[2]], -10, -57, 20, 20); g.restore();
          g.save(); g.translate(0, hy + r2 * .92); g.scale(z, z); for (let k = 0; k < 8; k++) { const q = (k + .5) / 8 * 2 - 1; seg2(g, strip[m.pat[k % 5]], q * 25, 6 * (1 - q * q) - 1, 1, -q * .3, 8, 0, 11, Math.abs(q) * .2, true); } for (let k = 0; k < 4; k++) seg2(g, strip[m.pat[(k + 2) % 5]], -15 - k * 4 + Math.sin(t * 2.4) * k * .8, 9 + k * 6, -.5, .85, 8, -10, -5, 0, true); g.restore(); }
        g.restore();
      }
      const TOWN = [[1186, 432, .8], [966, 430, .74], [1246, 428, .66], [1118, 424, .56], [880, 440, .82], [1290, 440, .74], [928, 424, .54], [1218, 446, .7]];
      function drawTown(g) { for (let i = 0; i < town; i++) { const [x, y, z] = TOWN[i], k = i === town - 1 ? easeBack(clamp((t - townT - .5) / .6, 0, 1)) : 1; if (k <= 0) continue; const w = i === town - 1 ? 1 + 1.6 * Math.max(0, 1 - (t - townT - .5) / 2.6) : 1; g.drawImage(houses[i % 3], x - 50 * z * k, y - 90 * z * k, 100 * z * k, 96 * z * k); glow(g, x, y - 20 * z, 34 * z * w * (ev && ev.k === 'lamp' ? 1.7 : 1), '#ffb85a', .5 + .08 * Math.sin(t * 2.7 + i * 2)); } }
      function drawAsk(g) { // ふきだし
        const a = ask, z = easeBack(clamp(a.k, 0, 1)), q = a.q; if (z < .03) return; const y = a.y + Math.sin(t * 2.6) * 4, R = 58 * z; g.fillStyle = 'rgba(30,24,90,.24)'; g.beginPath(); g.ellipse(a.x + 5, y + 8, R, R * .92, 0, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(a.x, y, R, R * .92, 0, 0, 7); const hx = q.x + 26, hy = q.y - (q.kind === 'giraffe' ? 196 : q.kind === 'trio' ? 108 : 130) * waitS(q); for (const [u, r] of [[.3, 9], [.62, 7], [.88, 5]]) { const x = lerp(a.x - 20, hx, u), yy = lerp(y + 52, hy, u); g.moveTo(x + r * z, yy); g.arc(x, yy, r * z, 0, 7); } g.fill(); drawBall(g, a.i, a.x, y, 37 * z * (1 + .06 * Math.sin(t * 5.2)), Math.sin(t * 2.6) * .5);
      }
      const waitS = q => GUEST[q.kind].s * .56 * q.sc * (q.kind === 'giraffe' ? .86 : q.kind === 'elephant' ? .82 : q.kind === 'trio' ? .92 : 1);
      function drawWait(g, q) { const s = waitS(q); shadow(g, q.x, q.y, (q.kind === 'trio' ? 90 : 30) * s, 8 * s, .35, '#26407f'); drawAnimal(g, q, s, { joy: q.joyT > 0 ? .7 : 0, worry: q.joyT > 0 ? 0 : 1, cold: 1, step: q.step, lookX: q.mode === 'leave' ? 1 : -.7, lookY: .1, blink: (q.ph % 3.3) < .13, arm: .25 + Math.sin(q.ph * 7) * .06 }); }

      function drawPoms(g, back) { for (const p of fluff.list) { if (!!p.bk !== !!back) continue; const u = p.t / p.life, z = p.r * 1.25; g.globalAlpha = Math.min(1, (1 - u) / p.fade) * Math.min(1, p.t * 14 + .3); if (p.ci >= 0) g.drawImage(pom[p.ci], p.x - z, p.y - z, z * 2, z * 2); else { g.fillStyle = p.color; g.beginPath(); g.arc(p.x, p.y, p.r * .7, 0, 7); g.fill(); } } g.globalAlpha = 1; }
      function flame(g, x, y, h, w, c, ph) { const s = Math.sin(t * 6.1 + ph) * w * .28, s2 = Math.sin(t * 9.3 + ph * 2) * w * .2; g.fillStyle = c; g.beginPath(); g.moveTo(x - w * .5, y); g.bezierCurveTo(x - w * .78, y - h * .34, x - w * .16 + s2, y - h * .55, x + s, y - h); g.bezierCurveTo(x + w * .2 + s, y - h * .62, x + w * .8 + s2, y - h * .36, x + w * .5, y); g.quadraticCurveTo(x, y + w * .22, x - w * .5, y); g.fill(); }
      function drawFire(g) {
        const f = 1 + clamp(fire.v, -.4, 1.4) * .3 + smooth(blaze * 1.6) * .42, fl = Math.sin(t * 7.3) * .06 + Math.sin(t * 11.9) * .04; g.save(); g.beginPath(); g.moveTo(-48, 768); g.lineTo(-48, 560); g.bezierCurveTo(-48, 452, 188, 452, 188, 560); g.lineTo(188, 768); g.closePath(); g.clip();
        glow(g, 70, 720, 190 * f, '#ff7a2a', .75 + fl);
        for (const [x, y, a] of [[24, 750, .1], [112, 752, -.12]]) { g.save(); g.translate(x, y); g.rotate(a); block(g, -58, -14, 116, 28, 13, '#7a4430', { lip: 4 }); g.restore(); }
        for (const [x, h, w, p] of [[-2, 96, 56, 0], [34, 150, 74, 1.3], [78, 186, 86, 2.6], [122, 140, 72, 3.9], [156, 88, 50, 5.1]]) flame(g, x, 752, h * f * (1 + Math.sin(t * 5 + p * 3) * .1), w, '#ff6a2c', p);
        for (const [x, h, w, p] of [[26, 104, 48, .7], [74, 140, 62, 2.2], [120, 96, 46, 4.1]]) flame(g, x, 753, h * f * (1 + Math.sin(t * 6 + p * 2) * .11), w, '#ffa93a', p); for (const [x, h, w, p] of [[36, 58, 28, 1.6], [76, 92, 40, 3.1], [114, 54, 26, .3]]) flame(g, x, 754, h * f, w, '#ffe684', p);
        block(g, -6, 742, 150, 26, 12, '#8c5136', { lip: 4 }); g.fillStyle = 'rgba(255,150,60,.55)'; g.beginPath(); g.ellipse(70, 747, 58, 5, 0, 0, 7); g.fill(); g.restore(); embers.draw(g);
      }
      function drawCat(g) { // クッションの上でまるくなって眠る
        const b = Math.sin(t * 1.5), C = '#93aed0', D = '#7892bd'; g.save(); g.translate(-10, -164); g.scale(1.18, 1.18); const p = chr.purr > 0;
        shadow(g, 0, 2, 74, 9, .4); const q = g.createRadialGradient(-22, -52, 6, 0, -26, 76); q.addColorStop(0, tone(C, .5)); q.addColorStop(.5, C); q.addColorStop(1, tone(C, -.28)); g.fillStyle = q; g.beginPath(); g.ellipse(6, -26 - b * .8, 66, 31 + b * 1.6, 0, 0, 7); g.fill();
        g.strokeStyle = alpha(D, .75); g.lineWidth = 6; g.lineCap = 'round'; for (const x of [14, 32, 50]) { g.beginPath(); g.arc(x - 30, -20, 46, -.95, -.5); g.stroke(); g.translate(1, 0); }
        g.strokeStyle = tone(C, -.12); g.lineWidth = 16; g.beginPath(); g.moveTo(64, -14); g.quadraticCurveTo(40, 6 + Math.sin(t * 2) * 1.5, -14 + Math.sin(t * 1.3) * 5, -4); g.stroke(); g.strokeStyle = tone(C, .25); g.lineWidth = 5; g.beginPath(); g.moveTo(58, -15); g.quadraticCurveTo(38, 1, -10, -8); g.stroke();
        g.save(); g.translate(-42, -26 - b); g.rotate(-.12 + (p ? Math.sin(t * 9) * .03 : 0)); for (const d of [-1, 1]) { g.save(); g.translate(d * 20, -20); g.rotate(d * .2 + (p && d > 0 ? Math.sin(t * 20) * .12 : 0)); g.fillStyle = tone(C, -.06); g.beginPath(); g.moveTo(-12, 6); g.quadraticCurveTo(d * 3, -26, d * 6, -24); g.quadraticCurveTo(14, -10, 12, 8); g.fill(); g.fillStyle = '#f3b3bd'; g.beginPath(); g.moveTo(-6, 4); g.quadraticCurveTo(d * 3, -15, d * 4, -15); g.quadraticCurveTo(8, -6, 7, 5); g.fill(); g.restore(); }
        const h = g.createRadialGradient(-12, -16, 3, 0, 0, 38); h.addColorStop(0, tone(C, .55)); h.addColorStop(.5, C); h.addColorStop(1, tone(C, -.24)); g.fillStyle = h; g.beginPath(); g.ellipse(0, 0, 33, 28, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(244,120,106,.42)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 21, 8, 6, 4, 0, 0, 7); g.fill(); }
        g.strokeStyle = '#46303a'; g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); if (p) g.arc(d * 13, 3, 5.5, 1.12 * Math.PI, 1.88 * Math.PI); else g.arc(d * 13, -3, 5.5, .15 * Math.PI, .85 * Math.PI); g.stroke(); } g.fillStyle = '#ee8593'; g.beginPath(); g.ellipse(0, 7, 4, 3, 0, 0, 7); g.fill(); g.lineWidth = 2; g.beginPath(); g.arc(-3, 10, 3, .1, 2.6); g.stroke(); g.beginPath(); g.arc(3, 10, 3, .5, 3); g.stroke();
        if (!p) { const br = 6 + (b + 1) * 5; g.fillStyle = 'rgba(214,234,255,.5)'; g.beginPath(); g.arc(-10 - br * .6, 12 + br * .3, br, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(-13 - br * .7, 9 + br * .1, br * .22, 0, 7); g.fill(); }
        g.restore(); g.restore();
      }
      function drawBall(g, i, x, y, r, rot, sq = 0) { g.save(); g.translate(x, y); g.scale(1 + sq, 1 - sq); g.save(); g.rotate(rot); g.drawImage(wraps[i], -r * 1.2, -r * 1.2, r * 2.4, r * 2.4); g.restore(); g.drawImage(ballShade, -r * 1.2, -r * 1.2, r * 2.4, r * 2.4); g.restore(); if (BALLS[i] === 14) for (let k = 0; k < 4; k++) { const a = Math.max(0, Math.sin(t * 2.6 + k * 1.7)); if (a > .1) { g.fillStyle = `rgba(255,255,255,${a})`; api.starPath(g, x + Math.cos(k * 2.1 + rot) * r * .6, y + Math.sin(k * 2.7 + rot) * r * .6, 9 * a, 0, 4, .25); g.fill(); } } }
      function yarnStroke(g, P, c, off) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = tone(c, -.36); g.lineWidth = 9.5; P(); g.stroke(); g.strokeStyle = c; g.lineWidth = 7; P(); g.stroke(); g.save(); g.setLineDash([3.4, 4.6]); g.lineDashOffset = off; g.strokeStyle = alpha(tone(c, .75), .5); g.lineWidth = 5.8; P(); g.stroke(); g.lineDashOffset = off + 4; g.strokeStyle = alpha(tone(c, -.5), .22); P(); g.stroke(); g.restore(); }
      function drawYarn(g, c = colHex(color), bx = bl.x, by = bl.y - 82 - bl.hop, frac = 1) { // 毛糸玉 → 編み棒の右はし → 針先。frac<1 は玉のほうから途中まで
        const sg = clamp(sagS.v, -.6, 1.6), ex = R + 62, ey = NY - 4 + clamp(rod.v, -14, 14), sw = Math.sin(t * 1.3) * 12 * clamp(sg, 0, 1), tx = tipX + 4, ty = tipY - 6;
        const lift = 26 + Math.abs(ex - tx) * .1, A = [bx, by + 8, bx + 46 * sg + sw, by - 150, ex + 40 * sg - sw, ey + 260 + sg * 70, ex, ey], B = [ex, ey, ex - 14, ey - lift * 1.5, tx + Math.min(110, Math.abs(ex - tx) * .5), ty - lift - 16 + sg * 22, tx, ty];
        yarnStroke(g, () => { g.beginPath(); g.moveTo(A[0], A[1]); if (frac >= 1) { g.bezierCurveTo(...A.slice(2)); g.bezierCurveTo(...B.slice(2)); return; } const n = Math.floor(frac * 40); for (let i = 1; i <= n; i++) { const q = i <= 22 ? A : B, u = i <= 22 ? i / 22 : (i - 22) / 18, w = 1 - u, h = k => w * w * w * q[k] + 3 * w * w * u * q[k + 2] + 3 * w * u * u * q[k + 4] + u * u * u * q[k + 6]; g.lineTo(h(0), h(1)); } }, c, pulled.v);
      }
      const born = age => { if (age >= .36) return [1, 1]; if (age < 0) return [.5, .3]; const u = age / .36, e = easeBack(Math.min(1, u * 1.25)); return [.5 + .5 * e + .16 * Math.sin(u * Math.PI), .34 + .66 * e]; };
      function clothPath(g, dx, dy) { const n = rows.length; if (!n) return false; g.beginPath(); const hi = rows[n - 1], z = smooth((t - (hi.at || -9)) / .14), hy = hi.y + hi.h * (.5 - z) + dy, my = i => rows[i].y + dy + (i === n - 1 ? hi.h * Math.max(0, .5 - z) : 0); g.moveTo(CX + hi.ox - N * SW / 2 * hi.w + dx, hy); for (let i = n - 1; i >= 0; i--) { const q = rows[i]; g.lineTo(CX + q.ox - N * SW / 2 * q.w - 1 + dx, my(i)); } const lo = rows[0]; g.lineTo(CX + lo.ox - N * SW / 2 * lo.w + dx, lo.y + lo.h / 2 + 3 + dy); g.lineTo(CX + lo.ox + N * SW / 2 * lo.w + dx, lo.y + lo.h / 2 + 3 + dy); for (let i = 0; i < n; i++) { const q = rows[i]; g.lineTo(CX + q.ox + N * SW / 2 * q.w + 1 + dx, my(i)); } g.lineTo(CX + hi.ox + N * SW / 2 * hi.w + dx, hy); g.closePath(); return true; }
      function drawCloth(g) {
        const n = rows.length, sl = slot.v, ry = NY + clamp(rod.v, -14, 14), lk = fin ? 1 - smooth(fin / .27) : 1, shK = fin ? 1 - smooth(fin / .36) : 1; // lk: 輪が編み棒からはずれる
        // かべに落ちる影
        g.fillStyle = `rgba(50,14,44,${.1 * shK})`; for (const [a, b] of [[16, 20], [24, 30], [32, 38]]) if (clothPath(g, a, b)) g.fill();
        if (n) { const lo = rows[0], a = clamp(n > 1 ? (lo.ox - rows[1].ox) / lo.h : 0, -.4, .4); fringe(g, CX + lo.ox, lo.y + lo.h / 2 + 2, -a * .4, N * SW * lo.w * .97, 42, lo.c[3], clamp(a + lo.vx * .0012, -.7, .7)); }
        for (let i = 0; i < n; i++) { const q = rows[i], a = i ? (rows[i - 1].ox - q.ox) / q.h * smooth((t - (q.at || -9)) / .16) : 0, h = q.h / 40 * (1 + clamp(stretch.v * .7, -.06, .07)); g.save(); g.translate(CX + q.ox, q.y); if (Math.abs(a) > .002) g.transform(1, 0, a, 1, 0, 0); for (let c = 0; c < N; c++) { let sx = q.w, sy = h; if (q.b) { const age = t - q.b[c]; if (age < .12 && i) g.drawImage(loose[rows[i - 1].c[c]], (c - 3.5) * SW * q.w - 20, -28 * h, 40, 56 * h); if (age < -.01) continue; if (age < .34) { const [a1, a2] = born(age); sx *= a1; sy *= a2; } } g.drawImage(stitch[q.c[c]], (c - 3.5) * SW * q.w - 32 * sx, -26 * h - 8 * sy, 64 * sx, 68 * sy); } g.restore(); }
        // 布のまるみとひだ
        if (clothPath(g, 0, 0)) { g.globalAlpha = shK; const w = N * SW / 2, k = Math.sin(t * .9) * .05 + (n > 3 ? clamp(rows[Math.floor(n / 2)].ox / 300, -.12, .12) : 0), s = g.createLinearGradient(CX - w, 0, CX + w, 0); s.addColorStop(0, 'rgba(255,236,200,.16)'); s.addColorStop(.1, 'rgba(255,236,200,0)'); s.addColorStop(.32 + k, 'rgba(70,20,70,.16)'); s.addColorStop(.46 + k, 'rgba(255,240,214,.12)'); s.addColorStop(.7 + k, 'rgba(70,20,70,.13)'); s.addColorStop(.84, 'rgba(70,20,70,.05)'); s.addColorStop(1, 'rgba(70,20,70,.36)'); g.fillStyle = s; g.fill(); g.globalAlpha = 1; }
        // 編んでいる段
        const top = n ? rows[n - 1] : null; g.save(); if (castOn < 1) g.globalAlpha = 1;
        for (let c = 0; c < N; c++) { const x = CX + (c - 3.5) * SW + (top ? top.ox * .3 : 0), on = cur.f[c], id = on ? cur.c[c] : top ? top.c[c] : cast[c]; const co = castOn >= 1 ? 1 : easeBack(clamp(castOn * 2.4 - (N - 1 - c) * .18, 0, 1)); if (co <= 0) continue;
          if (on) { const age = t - cur.b[c], [sx, ky] = born(age), h = Math.max(.42, sl / 40), sy = h * ky; if (age < .12 && n) g.drawImage(loose[top.c[c]], x - 20, Y0 + sl / 2 - 28 * h, 40, 56 * h); if (age > -.01) g.drawImage(stitch[id], x - 32 * sx, Y0 + sl / 2 - 26 * h - 8 * sy, 64 * sx, 68 * sy); }
          else if (n) { const h = Math.max(.35, sl / 40) * lk; if (h > .02) g.drawImage(loose[id], x - 20, Y0 + sl - 28 * h - sl / 2 * lk, 40, 56 * h); }
          else g.drawImage(loose[id], x - 20 * co, Y0 - 10, 40 * co, 40 * co); }
        g.restore();
        // 横の編み棒と、かかった輪
        shadow(g, CX + 14, ry + 26, 270, 12, .3); g.save(); g.translate(R + 78, ry); g.rotate(Math.PI + clamp(rod.v, -14, 14) * .0012); g.drawImage(rodImg, -20, -30, 540, 60); g.restore();
        for (let c = 0; c < N; c++) { const x = CX + (c - 3.5) * SW, on = cur.f[c], id = on ? cur.c[c] : top ? top.c[c] : cast[c], age = on ? t - cur.b[c] : top ? (top.b ? t - top.b[c] : 9) : t - castB[c], co = castOn >= 1 ? 1 : easeBack(clamp(castOn * 2.4 - (N - 1 - c) * .18, 0, 1)); if (co <= 0) continue; const pop = age < 0 ? .8 : age < .3 ? 1 + .18 * Math.sin(age / .3 * Math.PI) : 1, y = ry - (age > 0 && age < .3 ? Math.sin(age / .3 * Math.PI) * 11 : 0), z = pop * co * lk; if (z > .02) g.drawImage(loop[id], x - 22 * z, y - 23 * z + (1 - lk) * 22, 44 * z, 50 * z); }
      }
      function drawNeedle(g) { // 指についてくる編み棒
        const a = -.98 + lean.v * 1.1 + clamp(poke.v, -.6, .6) * .22 + Math.sin(t * 1.3) * .012, dy = clamp(poke.v, -1, 1) * 12; g.save(); g.translate(tipX, tipY + dy); g.save(); g.translate(16, 22); g.rotate(a); g.globalAlpha = .16; g.fillStyle = '#3a1030'; rr(g, 6, -10, 290, 20, 10); g.fill(); g.restore(); g.rotate(a); g.drawImage(needle, -18, -30, 340, 60); g.restore();
      }
      function drawBeam(g) {
        const l = clamp(lights.v, -.5, 2.4); // つるしたコード・ひかり・できたマフラーの旗
        g.strokeStyle = '#5a3334'; g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i < 7; i++) { const x = VX0 - 20 + i * 270; if (!i) g.moveTo(x, 34); g.quadraticCurveTo(x + 135, 92 + Math.sin(t * .8 + i) * 2 + l * 4, x + 270, 34); } g.stroke();
        for (let i = 0; i < 35; i++) { const s = Math.floor(i / 5), u = ((i % 5) + .5) / 5, x = VX0 - 20 + (s + u) * 270, y = 34 + 4 * u * (1 - u) * (58 + l * 4) * .5 + 9; if (x < -230 || x > 1600) continue; const c = ['#ffd36a', '#ff9d7a', '#ffe9a8', '#8fd6ff', '#ffb0c8'][i % 5], a = .5 + .2 * Math.sin(t * 1.9 + i * 1.1) + Math.max(0, l) * .4 * (.6 + .4 * Math.sin(t * 9 + i * 2)); glow(g, x, y + 3, 26, c, a); g.fillStyle = tone(c, .45); g.beginPath(); g.ellipse(x, y + 3, 5.5, 7.5, 0, 0, 7); g.fill(); }
        for (let i = 0; i < 8; i++) { const q = garland[i]; if (!q) continue; const x = 282 + i * 64, k = easeBack(clamp((t - q.born - .3) / .5, 0, 1)) * (pend && pend.i === i ? 1 - smooth((t - pend.at + .35) / .3) : 1); if (k <= 0) continue; g.save(); g.translate(x, 26); g.rotate(Math.sin(t * 1.4 + i) * .05 + l * .06 * (i % 2 ? 1 : -1)); g.scale(k * 1.2, k * 1.2); g.drawImage(flagC[i], -30, -16, 60, 110); g.restore(); }
      }
      const beam = api.layer(VW, 60, g => { g.translate(-VX0, 60); g.fillStyle = 'rgba(40,12,36,.45)'; g.fillRect(VX0, -14, VW, 14); const q = g.createLinearGradient(0, -60, 0, -12); q.addColorStop(0, '#6d3e30'); q.addColorStop(.6, '#8a5137'); q.addColorStop(1, '#4e2a2c'); g.fillStyle = q; g.fillRect(VX0, -60, VW, 48); g.fillStyle = 'rgba(255,214,160,.25)'; g.fillRect(VX0, -18, VW, 3); }, 1);

      function draw(g) {
        drawOutside(g); g.drawImage(wall, BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.drawImage(front, 750, 30, 660, 640);
        drawFire(g); for (const [x, y] of [[109, 292], [65, 306]]) { const s = Math.sin(t * 5 + x) * 1.5; glow(g, x, y - 6, 44, '#ffb24a', .5 + Math.sin(t * 6 + x) * .06); g.fillStyle = '#ffd86a'; g.beginPath(); g.moveTo(x - 5, y); g.quadraticCurveTo(x - 6, y - 9, x + s, y - 20); g.quadraticCurveTo(x + 7, y - 8, x + 5, y); g.quadraticCurveTo(x, y + 4, x - 5, y); g.fill(); }
        g.drawImage(beam, VX0, -44, VW, 60); drawBeam(g); if (ev && ev.k === 'quilt') drawQuilt(g); if (ask) drawAsk(g);
        // ごほうびの光
        if (rays > 0) { const a = Math.min(1, rays * 1.6) * Math.min(1, (1 - rays) * 9), y = GY - 160; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(GX, y); const w = g.createRadialGradient(0, 0, 30, 0, 0, 760); w.addColorStop(0, `rgba(255,190,104,${.36 * a})`); w.addColorStop(.4, `rgba(255,150,84,${.15 * a})`); w.addColorStop(1, 'rgba(255,140,80,0)'); g.fillStyle = w; g.rotate(t * .22); g.beginPath(); for (let i = 0; i < 12; i++) { const b = i * TAU / 12; g.moveTo(0, 0); g.lineTo(Math.cos(b) * 800, Math.sin(b) * 800); g.lineTo(Math.cos(b + .24) * 800, Math.sin(b + .24) * 800); } g.fill(); g.restore(); glow(g, GX, y + 20, 420, '#ff8a3c', .42 * a); }
        // ゆりいす
        shadow(g, 1236, 862, 160, 20, .5); g.save(); g.translate(1218 + chr.a * 30, 858); g.rotate(chr.a); g.drawImage(chair, -170, -380, 360, 400); drawCat(g); g.drawImage(chairF, -170, -380, 360, 400); g.restore();
        if (dim > .01) { g.fillStyle = `rgba(28,14,66,${dim * .42})`; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); if (guest) glow(g, GX, GY - 150, 330, '#ffb060', dim * .5); }
        for (let i = 0; i < 3; i++) { const u = (t * .32 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${.34 * Math.sin(u * Math.PI)})`; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); const x = 1254 + i * 7, y = 560 - u * 46; g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(t * 2 + i) * 8, y - 9, x + Math.sin(t * 2 + i + 1) * 5, y - 19); g.stroke(); }
        if (ev && ev.k === 'lamp') { const a = smooth(ev.t / .5) * (1 - smooth((ev.t - 3.4) / 1)); if (a > .01) { g.fillStyle = `rgba(24,14,70,${a * .46})`; g.beginPath(); g.rect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.moveTo(909, 90); g.bezierCurveTo(904, 250, 878, 380, 826, 446); g.bezierCurveTo(840, 520, 836, 570, 833, 606); g.lineTo(1327, 606); g.bezierCurveTo(1324, 570, 1320, 520, 1334, 446); g.bezierCurveTo(1282, 380, 1256, 250, 1251, 90); g.closePath(); g.fill('evenodd'); } drawLamps(g); }
        if (ev && ev.k === 'ribbon') drawRibbon(g, false); if (ev && ev.k === 'snow') drawLace(g);
        drawPoms(g, 1);
        // 中に入ってきた動物
        if (guest) { const G = guest, u = G.mode === 'dance' ? G.t : 9, s = GUEST[G.kind].s, wd = G.kind === 'trio' ? 98 : 34; shadow(g, G.x, G.y + 2, wd * s * (1 - G.hop * .002), 9 * s, .42); drawAnimal(g, G, s, { joy: G.mode === 'dance' || G.mode === 'exit' ? lerp(.4, 1, smooth((u - .08) / .11)) : G.mode === 'wrap' ? .4 : 0, worry: G.worry, cold: G.cold, step: G.step, lookX: G.mode === 'exit' ? .5 : G.look[0], lookY: G.look[1], blink: G.blinkT < 0 || u > .065 && u < .15, arm: G.mode === 'ready' || G.mode === 'enter' ? .3 : G.mode === 'wrap' ? .55 : u < .2 ? lerp(.55, 1, smooth((u + .004) / .1)) : undefined, warm: G.mode === 'dance' ? (.3 + .12 * Math.sin(G.t * 6)) * smooth(u / .16) : .16 }); /* 結んだ時: 腕が6コマで上がる → ふくらむ → 目を細めて笑顔 */ }
        // 毛糸玉・ぽろ
        const cb = ballOf(color), fl = FLY.some(f => f.land === 'floor');
        drawCloth(g); if (!fl) drawYarn(g);
        shadow(g, bl.x, bl.y, 52, 11, .5 - bl.hop * .001); if (!fl) drawBall(g, cb, bl.x, bl.y - 46 - bl.hop, 48, bl.rot, clamp(bl.vh / -5000, -.06, .06));
        shadow(g, 636, 986, 46, 10, .45); api.buddy(g, { x: 636, y: 986 - por.hop, s: 1.1, lookX: por.look[0], lookY: por.look[1], joy: Math.min(1, por.joy * 1.6), blink: t % 4.1 < .13, t });
        // かご
        g.drawImage(basketB, BK.x - 170, 806, 340, 90); const inB = i => i < owned && i !== cb && !FLY.some(f => f.i === i); for (const i of [6, 7, 5, 3, 4, 0, 1, 2]) if (inB(i)) { const s = clamp(slotSp[i].v, -.3, .3); drawBall(g, i, SLOTS[i][0], SLOTS[i][1] - Math.max(0, s) * 46, 49, i * 1.3 + s * .6, s * .2); }
        g.drawImage(basketF, BK.x - 170, BK.y - 40 - 124 + 20, 340, 180);
        for (const f of FLY) { const u = f.t / f.dur, x = lerp(f.x0, f.x1, u), y = lerp(f.y0, f.y1, u) - Math.sin(u * Math.PI) * (f.glowing ? 330 : 190), sw = FLY.some(q => q.land === 'floor'); if (f.land === 'floor' && u > .12) drawYarn(g, colHex(BALLS[f.i]), x, y - 34, clamp((u - .12) / .7, 0, 1)); if (f.land === 'slot' && sw && u < .5) drawYarn(g, colHex(BALLS[f.i]), x, y - 34, 1 - u * 2 - .001); const z = f.glowing === 2 ? easeOut(clamp(u * 6, .05, 1)) : 1; if (f.glowing) glow(g, x, y, 90 * z, '#ffd27a', .7); drawBall(g, f.i, x, y, 48 * z, u * 7 * (f.x1 > f.x0 ? 1 : -1)); }
        drawNeedle(g); if (wrap) drawFlight(g, 1);
        // だんろのあかり
        const fk = .30 + Math.sin(t * 7.3) * .025 + Math.sin(t * 4.1) * .02 + clamp(fire.v, 0, 1.4) * .12 + smooth(blaze * 1.6) * .2; glow(g, 70, 700, 560 + smooth(blaze * 1.6) * 260, '#ff8a35', fk);
        drawPoms(g, 0); stars.draw(g);
      }

      { // 前に来た時の思い出: 回数・旗・外で遊ぶ動物・雪だるま・町
        const m = api.memo || {}, num = (v, hi) => typeof v === 'number' && isFinite(v) ? clamp(Math.floor(v), 0, hi) : 0, pat = v => typeof v === 'string' && /^[0-9a-e]{3,24}$/.test(v) ? [...v].map(c => parseInt(c, 16)) : null, arr = v => Array.isArray(v) ? v : [];
        done = num(m.n, 9999); if (done) {
          served = Math.max(done, num(m.s, 9999)); owned = Math.min(8, 6 + done); lampK = town = Math.min(8, done); gar = num(m.g0, 9999); arr(m.g).slice(0, 8).forEach((v, i) => { const p = pat(v); if (p) { gpat[i] = p; paintFlag(i, p, -9); lastPat = p; } }); if (lastPat) aur = .42;
          for (const q of arr(m.a).slice(-5)) if (Array.isArray(q) && GUEST[q[0]] && pat(q[1])) { dress(q[0], pat(q[1])); const o = out[out.length - 1]; o.x = o.tx; o.mode = 'rest'; o.dur = api.range(.5, 3); }
          for (const v of arr(m.m).slice(0, 3)) { const p = pat(v); if (p) men.push({ t: 9, pat: p }); }
          color = BALLS[num(m.c, owned - 1)]; line.length = 0; line.push(mk(nextKind(), 0), mk(nextKind(), 1));
        }
      }
      // 編みかけを2段だけ用意しておく（何をする所か見て分かるように。色がちがうので、はじめからしまになる）
      { const b = ballOf(color), c2 = b === 3 ? 4 : 3, c3 = b === 1 ? 2 : 1; for (const c of [c2, c3]) rows.push({ c: new Array(N).fill(c), h: 41, w: 1, b: null, ox: 0, vx: 0, y: 0, col: c }); }

      return {
        update, draw, down, move, up,
        hint() {
          if (ask && !ask.off && ask.t > .6 && !FLY.length) return { path: [[SLOTS[ask.i][0], SLOTS[ask.i][1]]], ms: 120 };
          if (wrap || fin || knitDelay > 0 || (guest && guest.mode === 'dance' && guest.t < .6)) return null; if (full() && (!guest || guest.mode !== 'ready')) return null;
          const a = L - 22, b = R + 22, y = NY + 24, l = tipX < CX; return { path: l ? [[a, y], [b, y], [a, y]] : [[b, y], [a, y], [b, y]], ms: 1700 };
        },
        state() { return { t: +t.toFixed(2), rows: rows.length, inRow: cur.n, len: Math.round(lenOf()), need: Math.round(need()), color, tight: +tight.toFixed(2), done, guest: guest ? guest.kind + ':' + guest.mode : line[0].kind + ':' + line[0].mode, out: out.length, owned, ball: Math.round(bl.x), chair: +chr.a.toFixed(3), fin: +fin.toFixed(2), ev: ev ? ev.k : '', men: men.length, town, ask: ask ? ask.i : -1, sway: rows.length ? +rows[0].ox.toFixed(1) : 0 }; },
      };
    },
    thumb(g, t, k) {
      const w = g.createLinearGradient(0, 0, 300, 210); w.addColorStop(0, '#c47443'); w.addColorStop(1, '#74434c'); g.fillStyle = w; g.fillRect(0, 0, 300, 210);
      // 夜の窓
      g.fillStyle = '#e0a064'; k.rr(g, 204, 14, 86, 96, 14); g.fill(); g.fillStyle = '#33509f'; k.rr(g, 212, 22, 70, 80, 9); g.fill(); g.fillStyle = '#fff2c4'; g.beginPath(); g.arc(262, 44, 11, 0, 7); g.fill(); g.fillStyle = '#e6f0ff'; k.rr(g, 212, 84, 70, 18, 8); for (let i = 0; i < 4; i++) { const x = 220 + i * 17, y = 26 + ((t * 16 + i * 23) % 62); g.moveTo(x + 3, y); g.arc(x, y, 3, 0, 7); } g.fill();
      // しましまの編み物
      const cs = ['#f2527f', '#fff0d2', '#4a9af2', '#ffc02e'], u = (t * .55) % 1, sw = Math.floor(t * .55), n = 5, d = 37, X = (i, r) => 38 + i * 33 + Math.sin(t * 1.6 + r * .5) * r * 2;
      for (let r = 4; r >= 0; r--) { const y = 82 + r * d - (r ? (1 - Math.min(1, u * 5)) * d : 0), c = cs[((sw - r) % 4 + 4) % 4], a = r ? 0 : sw % 2 ? Math.ceil((1 - u) * n) : 0, b = r ? n : sw % 2 ? n : Math.floor(u * n + .001); if (b <= a) continue; g.fillStyle = c === '#fff0d2' ? '#d2a878' : k.tone(c, -.34); g.fillRect(X(a, r) - 17, y - 16, (b - a) * 33 + 1, 37); g.fillStyle = c; g.beginPath(); for (let i = a; i < b; i++) for (const e of [-1, 1]) g.ellipse(X(i, r) + e * 8.6, y + 2, 7.6, 21.5, e * .3, 1.5708, 7.8539); g.fill(); }
      const st = (x0, y0, x1, y1, c) => { g.lineCap = 'round'; g.strokeStyle = '#8f5630'; g.lineWidth = 15; g.beginPath(); g.moveTo(x0, y0 + 2); g.lineTo(x1, y1 + 2); g.stroke(); g.strokeStyle = '#f3bd7c'; g.lineWidth = 11; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); k.ball(g, x1, y1, 14, c); };
      const nx = 24 + (sw % 2 ? 1 - u : u) * 162, dip = Math.abs(Math.sin(t * 8.6)) * 7; st(212, 60, 14, 60, '#ffb938'); st(nx, 66 + dip, nx + 64, -24 + dip, '#38b8a0');
      const c = cs[((sw % 4) + 4) % 4], a = t * 1.6; g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.moveTo(nx + 2, 62 + dip); g.quadraticCurveTo(216, 20, 222, 90); g.quadraticCurveTo(226, 130, 246, 150); g.stroke(); k.ball(g, 252, 168, 33, c); g.strokeStyle = c === '#fff0d2' ? 'rgba(190,130,80,.5)' : 'rgba(90,20,70,.28)'; g.lineWidth = 3; g.beginPath(); for (let i = -2; i < 3; i++) { const z = i * 11, l = Math.sqrt(961 - z * z), ca = Math.cos(a), sa = Math.sin(a); g.moveTo(252 - l * ca - z * sa, 168 - l * sa + z * ca); g.quadraticCurveTo(252 - z * 1.6 * sa, 168 + z * 1.6 * ca, 252 + l * ca - z * sa, 168 + l * sa + z * ca); } g.stroke();
    },
    gift(g, t, k) {
      k.shadow(g, 0, -2, 46, 7, .3); const sw = Math.sin(t * 1.8) * 1.5;
      for (let r = 3; r >= 0; r--) { const c = r % 2 ? '#fff0d2' : '#ee4a5c', y = -73 + r * 18, x0 = -34 + sw * r * .5; g.fillStyle = r % 2 ? '#d6ad80' : '#a92f4c'; g.fillRect(x0 - 8, y - 9, 53, 19); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 4; i++) for (const d of [-1, 1]) g.ellipse(x0 - 1.5 + i * 13.2 + d * 3.5, y + 1, 3.6, 10.4, d * .3, 1.5708, 7.8539); g.fill(); }
      g.lineCap = 'round'; g.strokeStyle = '#8f5630'; g.lineWidth = 9; g.beginPath(); g.moveTo(-40, -85); g.lineTo(26, -88); g.stroke(); g.strokeStyle = '#f3bd7c'; g.lineWidth = 6.4; g.beginPath(); g.moveTo(-40, -86); g.lineTo(26, -89); g.stroke(); k.ball(g, -40, -86, 8.5, '#38b8a0');
      k.ball(g, 20, -27, 26.5, '#ee4a5c'); g.save(); g.beginPath(); g.arc(20, -27, 26, 0, 7); g.clip(); g.translate(20, -27); g.strokeStyle = 'rgba(120,14,50,.42)'; g.lineWidth = 2.2; g.beginPath(); for (let i = -3; i < 4; i++) { g.moveTo(-28, i * 8 - 8); g.quadraticCurveTo(0, i * 10, 28, i * 8 + 10); } g.stroke(); g.rotate(1.35); g.strokeStyle = '#f2606c'; g.lineWidth = 21; g.beginPath(); g.moveTo(-28, 4); g.quadraticCurveTo(0, -5, 28, 4); g.stroke(); g.strokeStyle = 'rgba(120,14,50,.42)'; g.lineWidth = 2.2; g.beginPath(); for (let i = -1.5; i < 2; i++) { g.moveTo(-28, 4 + i * 7); g.quadraticCurveTo(0, -5 + i * 7, 28, 4 + i * 7); } g.stroke(); g.restore(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(10, -39, 6, 3.6, -.7, 0, 7); g.fill();
    },
  });
})();
