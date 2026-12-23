/* 部屋12 貝殻で音を鳴らす楽隊 — 夕日の入り江。貝をたたくと鳴り、その拍を海の楽隊がくり返す。 */
(() => {
  const TAU = Math.PI * 2, PI = Math.PI;
  // 貝・真珠・仲間の楽器・くらげ・潮の色は、7つの貝の色でつながっている（低い音=赤 → 高い音=桃）
  const COL = ['#f2624c', '#ff963a', '#ffc632', '#2fc09b', '#3f9ff0', '#9576f2', '#ff74b0'];
  const stops = (c, st) => { for (const [p, q] of st) c.addColorStop(p, q); return c; };
  const lg = (g, x0, y0, x1, y1, ...st) => stops(g.createLinearGradient(x0, y0, x1, y1), st);
  const rg = (g, x0, y0, r0, x1, y1, r1, ...st) => stops(g.createRadialGradient(x0, y0, r0, x1, y1, r1), st);
  const el = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); };
  const elf = (g, x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; el(g, x, y, rx, ry, rot); g.fill(); };
  const line = (g, c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 4) g.lineTo(p[2], p[3]); else if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); g.stroke(); };

  /* ================= 貝（原点は地面に置いた底のまん中。上がマイナス） ================= */
  // 巻き貝の1段。y0→y1、半径 r0→r1、sl はらせんのかたむき
  function whorl(g, k, y0, y1, r0, r1, sl, c, o = {}) {
    const m = (y0 + y1) / 2, b = o.b || 1.12, t = k.tone, h = y1 - y0;
    const path = () => { g.beginPath(); g.moveTo(-r0, y0 + sl * r0); g.quadraticCurveTo(-r1 * b, m + sl * r1 * .9, -r1 * .97, y1 + sl * r1); g.quadraticCurveTo(0, y1 + r1 * .36, r1 * .97, y1 - sl * r1); g.quadraticCurveTo(r1 * b, m - sl * r1 * .9, r0, y0 - sl * r0); g.quadraticCurveTo(0, y0 + r0 * .36, -r0, y0 + sl * r0); g.closePath(); };
    g.fillStyle = lg(g, -r1 * 1.05, 0, r1 * 1.05, 0, [0, t(c, .05)], [.24, t(c, .5)], [.52, c], [.84, t(c, -.3)], [1, t(c, -.12)]); path(); g.fill();
    if (o.plain) return;
    g.save(); path(); g.clip();
    const seam = (u, col, w) => { const y = y0 + h * u, r = r0 + (r1 - r0) * u + 3; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(-r * b, y + sl * r); g.quadraticCurveTo(0, y + r * .37, r * b, y - sl * r); g.stroke(); };
    if (o.band) { seam(.52, k.alpha(o.band, .78), h * .26); seam(.8, k.alpha(o.band, .4), h * .07); }
    if (o.ribs) { for (let i = 0; i < o.ribs; i++) { const a = -1.25 + 2.5 * (i + .5) / o.ribs, x = Math.sin(a), q = Math.cos(a); g.strokeStyle = k.alpha(i % 2 ? t(c, -.4) : t(c, .7), .2 + q * .16); g.lineWidth = Math.max(1, r1 * .05 * q + 1); g.beginPath(); g.moveTo(x * r0 * .98, y0 + r0 * .18 * q - sl * r0 * x); g.quadraticCurveTo(x * r1 * b + 3, m + r1 * .18 * q - sl * r1 * x, x * r1, y1 + r1 * .19 * q - sl * r1 * x); g.stroke(); } }
    seam(.02, 'rgba(80,28,70,.34)', h * .3); seam(.0, 'rgba(80,28,70,.3)', h * .12); seam(.96, k.alpha(t(c, .75), .5), h * .07);
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.55)'; g.save(); g.translate(-r1 * .46, m + sl * r1 * .4 + r1 * .08); g.rotate(-.25); el(g, 0, 0, r1 * .1, h * .22, .3); g.fill(); g.restore();
  }
  // 1 ほら貝: 大きく横たわり、口は右上へ
  function pConch(g, k) {
    const c = COL[0], t = k.tone; g.save(); g.translate(50, -8); g.scale(1.04, 1.04); g.rotate(-.84);
    // 体の大きな段
    const body = () => { g.beginPath(); g.moveTo(-50, -140); g.bezierCurveTo(-104, -128, -98, -78, -62, -44); g.bezierCurveTo(-44, -26, -30, -8, -14, 4); g.quadraticCurveTo(4, 12, 20, 2); g.lineTo(78, -60); g.bezierCurveTo(100, -100, 78, -134, 44, -142); g.closePath(); };
    g.fillStyle = rg(g, -46, -112, 6, -14, -84, 118, [0, t(c, .66)], [.3, t(c, .26)], [.62, c], [1, t(c, -.34)]); body(); g.fill();
    g.save(); body(); g.clip(); g.lineCap = 'round';
    for (let i = 0; i < 7; i++) { const u = i / 6; g.strokeStyle = i % 2 ? k.alpha('#fff0d2', .5) : k.alpha(t(c, -.5), .2); g.lineWidth = i % 2 ? 7 : 4; g.beginPath(); g.moveTo(-104 + u * 40, -118 + u * 88); g.bezierCurveTo(-50, -96 + u * 80, -10, -100 + u * 86, 50, -122 + u * 78); g.stroke(); }
    g.strokeStyle = 'rgba(90,24,60,.28)'; g.lineWidth = 16; g.beginPath(); g.moveTo(-58, -140); g.quadraticCurveTo(-4, -112, 52, -146); g.stroke(); g.restore();
    // 肩のこぶ
    for (const [x, y, r] of [[-78, -116, 11], [-58, -128, 12], [-32, -127, 13], [-4, -122, 13], [24, -126, 12]]) { g.fillStyle = rg(g, x - r * .4, y - r * .5, 1, x, y, r * 1.1, [0, '#fff3da'], [.5, t(c, .3)], [1, t(c, -.14)]); g.beginPath(); g.moveTo(x - r, y + r * .5); g.quadraticCurveTo(x - r * .7, y - r * 1.2, x, y - r * 1.25); g.quadraticCurveTo(x + r * .7, y - r * 1.1, x + r, y + r * .5); g.quadraticCurveTo(x, y + r * 1.1, x - r, y + r * .5); g.fill(); }
    // とがった巻き（根もとから先へ）
    whorl(g, k, -170, -138, 34, 52, -.12, t(c, .06), { band: '#fff0d2', ribs: 9 }); whorl(g, k, -195, -167, 20, 34, -.12, t(c, .12), { band: '#fff0d2', ribs: 7 }); whorl(g, k, -213, -192, 9, 20, -.12, t(c, .18), { band: '#fff0d2' }); whorl(g, k, -226, -210, 2, 9.5, -.12, t(c, .26), { plain: 1 });
    // 口: ひらいたくちびると奥の暗がり
    const lip = () => { g.beginPath(); g.moveTo(34, -146); g.bezierCurveTo(92, -164, 134, -128, 118, -78); g.bezierCurveTo(108, -44, 66, -8, 24, 8); g.bezierCurveTo(8, 12, 2, -4, 8, -20); g.bezierCurveTo(20, -60, 8, -110, 34, -146); g.closePath(); };
    g.save(); g.translate(5, 5); g.fillStyle = 'rgba(100,30,60,.16)'; lip(); g.fill(); g.restore();
    g.fillStyle = lg(g, 20, -150, 116, -40, [0, '#fff6e6'], [.5, '#ffd9c4'], [1, '#ff9f92']); lip(); g.fill();
    g.save(); lip(); g.clip(); for (let i = 0; i < 9; i++) line(g, 'rgba(240,120,110,.35)', 3, 58, -80, 88 + i * 4, -140 + i * 17, 128 - i * 5, -152 + i * 22); g.restore();
    g.fillStyle = rg(g, 40, -76, 4, 58, -84, 66, [0, '#7a1f3c'], [.45, '#b5364a'], [.8, '#ee6f66'], [1, '#ff9f8c']); g.beginPath(); g.moveTo(44, -124); g.bezierCurveTo(78, -142, 104, -112, 92, -76); g.bezierCurveTo(82, -48, 52, -18, 28, -8); g.bezierCurveTo(16, -10, 32, -52, 28, -76); g.bezierCurveTo(26, -100, 30, -116, 44, -124); g.fill();
    line(g, 'rgba(255,255,255,.75)', 5, 60, -148, 104, -146, 116, -104); line(g, 'rgba(255,255,255,.5)', 6, -72, -98, -76, -78, -56, -56); g.restore();
  }
  // 2 しゃこ貝: 波うつ口の大きな二枚貝。下と上を別に焼く
  const clamWave = (u, amp) => Math.cos(u * PI * 5) * amp;
  function clamHalf(g, k, w, h, c, down) { // 口のふちが y=0、体は下へ h
    const N = 5, t = k.tone, rim = u => [(-1 + 2 * u) * w, clamWave(u, 15) * (1 - Math.pow(Math.abs(u - .5) * 2, 4) * .5) + Math.pow(Math.abs(u - .5) * 2, 2) * 10 * down];
    const out = () => { g.beginPath(); for (let i = 0; i <= 60; i++) { const p = rim(i / 60); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.bezierCurveTo(w * .98, h * .5, w * .62, h * .96, w * .3, h); g.lineTo(-w * .3, h); g.bezierCurveTo(-w * .62, h * .96, -w * .98, h * .5, -w, rim(0)[1]); g.closePath(); };
    g.fillStyle = rg(g, -w * .4, h * .1, 4, 0, h * .3, w * 1.1, [0, t(c, .55)], [.5, c], [1, t(c, -.34)]); out(); g.fill(); g.save(); out(); g.clip();
    for (let i = 0; i < N; i++) { const uc = (i + .5) / N * 1, a = (i) / N, b = (i + 1) / N, bx = u => (-1 + 2 * u) * w * .34; const A = rim(a), M = rim(uc), B = rim(b), side = (a + b) / 2 - .5;
      g.fillStyle = lg(g, A[0], 0, B[0], 0, [0, k.alpha(t(c, -.42), .55)], [.3, k.alpha(t(c, .6), .72)], [.62, k.alpha(c, .1)], [1, k.alpha(t(c, -.45), .6)]); g.beginPath(); g.moveTo(A[0], A[1] - 20); g.lineTo(M[0], M[1] - 26); g.lineTo(B[0], B[1] - 20); g.quadraticCurveTo(B[0] * .9 + side * 14, h * .6, bx(b), h); g.lineTo(bx(a), h); g.quadraticCurveTo(A[0] * .9 + side * 14, h * .6, A[0], A[1] - 20); g.fill(); }
    for (let j = 1; j < 5; j++) { const v = j / 5; g.strokeStyle = k.alpha(j % 2 ? '#fff2d8' : t(c, -.3), j % 2 ? .62 : .3); g.lineWidth = j % 2 ? 4.5 : 3; g.beginPath(); for (let i = 0; i <= 40; i++) { const p = rim(i / 40), x = p[0] * (1 - v * v * .5), y = p[1] * (1 - v * .4) + h * v * .86; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.restore(); g.lineJoin = 'round'; g.strokeStyle = '#fff1d6'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 60; i++) { const p = rim(i / 60); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); for (let i = 4; i <= 34; i++) { const p = rim(i / 60); i > 4 ? g.lineTo(p[0], p[1] - 1.5) : g.moveTo(p[0], p[1] - 1.5); } g.stroke();
  }
  // 3 ほたて: おうぎ形。立っていて、シンバルのようにゆれる
  function pScallop(g, k) {
    const c = COL[2], t = k.tone, n = 11, R = 150, cy = -22, a0 = -PI / 2 - 1.13, a1 = -PI / 2 + 1.13, P = (a, r) => [Math.cos(a) * r, cy + Math.sin(a) * r];
    const rr = i => R * (1 - Math.pow(Math.abs(i / n - .5) * 2, 3) * .2);
    // 耳
    for (const d of [-1, 1]) { g.fillStyle = lg(g, d * 10, -50, d * 48, -10, [0, t(c, .3)], [1, t(c, -.24)]); g.beginPath(); g.moveTo(d * 6, -44); g.lineTo(d * 47, -39); g.quadraticCurveTo(d * 40, -22, d * 44, -9); g.quadraticCurveTo(d * 20, 0, 0, -2); g.closePath(); g.fill(); line(g, k.alpha('#fff6df', .6), 2, d * 12, -34, d * 40, -31); line(g, k.alpha('#fff6df', .5), 2, d * 12, -24, d * 37, -19); }
    const out = () => { g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(-30, -26, ...P(a0, rr(0) * .82)); for (let i = 0; i < n; i++) { const m = (i + .5) / n, q0 = P(a0 + (a1 - a0) * i / n, rr(i) * .955), q1 = P(a0 + (a1 - a0) * m, rr(i + .5) * 1.06), q2 = P(a0 + (a1 - a0) * (i + 1) / n, rr(i + 1) * .955); if (i === 0) g.lineTo(q0[0], q0[1]); g.quadraticCurveTo(q1[0], q1[1], q2[0], q2[1]); } g.lineTo(...P(a1, rr(n) * .82)); g.quadraticCurveTo(30, -26, 0, -4); g.closePath(); };
    g.fillStyle = 'rgba(120,56,40,.55)'; g.save(); g.translate(4, 4); out(); g.fill(); g.restore();
    g.fillStyle = rg(g, -30, -120, 8, 0, -70, 128, [0, '#fff0b8'], [.45, c], [1, '#f08a2c']); out(); g.fill();
    g.save(); out(); g.clip();
    for (let j = 0; j < 5; j++) { g.strokeStyle = [k.alpha('#ff8f3a', .34), k.alpha('#fff7dc', .5), k.alpha('#ff7f4a', .3), k.alpha('#fff7dc', .42), k.alpha('#ff7f4a', .4)][j]; g.lineWidth = [15, 8, 12, 6, 12][j]; g.beginPath(); g.arc(0, cy, [58, 80, 101, 122, 143][j], a0 - .1, a1 + .1); g.stroke(); }
    for (let i = 0; i < n; i++) { const A = a0 + (a1 - a0) * i / n, B = a0 + (a1 - a0) * (i + 1) / n, p = P(A, R * 1.1), q = P(B, R * 1.1), m = P((A + B) / 2, R * .6); const nx = Math.cos((A + B) / 2 + PI / 2), ny = Math.sin((A + B) / 2 + PI / 2), w = R * .13; g.fillStyle = lg(g, m[0] - nx * w, m[1] - ny * w, m[0] + nx * w, m[1] + ny * w, [0, 'rgba(150,56,30,.5)'], [.22, 'rgba(255,255,255,.12)'], [.42, 'rgba(255,255,255,.62)'], [.66, 'rgba(255,255,255,0)'], [1, 'rgba(150,56,30,.46)']); g.beginPath(); g.moveTo(0, cy + 10); g.lineTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.closePath(); g.fill(); }
    g.fillStyle = rg(g, 0, -10, 2, 0, -14, 60, [0, 'rgba(196,84,40,.55)'], [1, 'rgba(196,84,40,0)']); g.fillRect(-90, -80, 180, 90); g.restore();
    g.fillStyle = rg(g, -8, -20, 2, 0, -14, 22, [0, '#fff2c0'], [.6, c], [1, '#e58a34']); el(g, 0, -13, 21, 12); g.fill();
    elf(g, -44, -138, 8, 15, 'rgba(255,255,255,.6)', -.42);
  }
  // 4 はまぐり: 横むきの二枚貝。ちょうつがいは左、口は右
  function clamSide(g, k, up) { // 原点=ちょうつがい。up なら上の殻
    const c = COL[3], t = k.tone, s = up ? -1 : 1, W = 148, H = up ? 78 : 56;
    const out = () => { g.beginPath(); g.moveTo(-6, 0); g.bezierCurveTo(-4, s * H * .72, 26, s * H * 1.06, 74, s * H); g.bezierCurveTo(124, s * H * .92, 146, s * H * .4, W, 0); g.quadraticCurveTo(74, up ? 20 : 22, -6, 0); g.closePath(); };
    g.fillStyle = up ? rg(g, 48, -54, 4, 62, -22, 100, [0, t(c, .68)], [.42, c], [1, t(c, -.4)]) : lg(g, 0, 0, 0, H, [0, t(c, .12)], [.5, t(c, -.12)], [1, t(c, -.46)]); out(); g.fill();
    g.save(); out(); g.clip(); for (let j = 1; j < 7; j++) { const r = j * 25; g.strokeStyle = j % 2 ? k.alpha('#f6fff0', up ? .55 : .3) : k.alpha(t(c, -.5), .3); g.lineWidth = j % 2 ? 5 : 3; g.beginPath(); g.ellipse(2, 0, r * 1.02, r * .62 * (up ? 1 : .8), 0, 0, TAU); g.stroke(); }
    for (let i = 0; i < 7; i++) { const x = 46 + i * 15, y = s * (H * .72 - Math.abs(i - 2.5) * 5); g.fillStyle = k.alpha('#eafff2', up ? .5 : .22); g.beginPath(); g.moveTo(x - 7, y + s * 7); g.lineTo(x, y - s * 8); g.lineTo(x + 7, y + s * 7); g.lineTo(x, y + s * 2); g.closePath(); g.fill(); }
    g.restore(); if (up) { elf(g, 46, -58, 17, 7, 'rgba(255,255,255,.62)', -.34); elf(g, 72, -64, 4, 3, 'rgba(255,255,255,.6)'); }
    line(g, '#f2fff2', 4.5, -4, 0, 74, up ? 20 : 22, W - 1, 0);
  }
  // 5 おうむ貝: うず巻きの円盤。青いしま
  function pNautilus(g, k) {
    g.save(); g.scale(1.14, 1.14); const c = COL[4], t = k.tone, cx = -8, cy = -63, R = 90, b = .112, a0 = .6, P = (q, m = 1) => { const r = R * Math.exp(-b * q) * m; return [cx + Math.cos(a0 - q) * r, cy + Math.sin(a0 - q) * r]; };
    const out = () => { g.beginPath(); for (let i = 0; i <= 64; i++) { const p = P(i / 64 * TAU); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); };
    g.fillStyle = rg(g, cx - 26, cy - 34, 6, cx, cy, 88, [0, '#ffffff'], [.5, '#fbf3e6'], [.85, '#e3cfe0'], [1, '#b9a6d6']); out(); g.fill(); g.save(); out(); g.clip();
    for (let j = 0; j < 12; j++) { const q = 1.0 + j * .42, w = .15 - j * .003; g.fillStyle = lg(g, ...P(q, 1), ...P(q, .5), [0, c], [.6, k.alpha(t(c, .1), .9)], [1, k.alpha(c, .25)]); g.beginPath(); g.moveTo(...P(q - w, 1.05)); g.quadraticCurveTo(...P(q - w - .26, .76), ...P(q + .06, .5)); g.quadraticCurveTo(...P(q + w - .16, .78), ...P(q + w, 1.05)); g.closePath(); g.fill(); }
    g.restore();
    // 内がわのうず
    const inner = () => { g.beginPath(); for (let i = 0; i <= 48; i++) { const p = P(TAU + i / 48 * TAU, 1.02); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); };
    g.save(); g.translate(2, 3); g.fillStyle = 'rgba(50,30,90,.26)'; inner(); g.fill(); g.restore(); g.fillStyle = rg(g, cx - 10, cy - 14, 2, cx, cy, 34, [0, '#ffffff'], [.6, '#f3e6ea'], [1, '#bda9d8']); inner(); g.fill();
    g.strokeStyle = k.alpha(t(c, -.3), .7); g.lineCap = 'round'; g.lineWidth = 3.4; g.beginPath(); for (let i = 0; i <= 70; i++) { const p = P(TAU + i / 70 * TAU * 2, 1.0); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
    // 口
    const m = P(-.02, .74); g.save(); g.translate(m[0] + 3, m[1] + 2); g.rotate(a0 + .12); g.fillStyle = 'rgba(60,30,90,.2)'; el(g, -5, -6, 39, 27); g.fill(); g.fillStyle = lg(g, -30, -24, 30, 26, [0, '#ffffff'], [1, '#f0c9d8']); el(g, 0, 0, 38, 26); g.fill(); g.fillStyle = rg(g, -6, -4, 2, 0, 0, 34, [0, '#1b3578'], [.6, '#3b6cc4'], [1, '#9cc6f4']); el(g, 0, 1.5, 30, 18.5); g.fill(); g.restore();
    line(g, 'rgba(255,255,255,.85)', 6, ...P(2.5, .88), ...P(2.8, .95), ...P(3.15, .88)); g.restore();
  }
  // 6 きりがい: 背の高いらせん
  function pTurret(g, k) {
    const c = COL[5], n = 7; g.save(); g.translate(0, -4); g.rotate(.09); let y = 0; const Y = [0]; for (let i = 0; i < n; i++) Y.push(Y[i] + 13.5 * Math.pow(1.225, i)); const L = Y[n], R = u => 6 + 52 * Math.pow(u, .92);
    for (let i = n - 1; i >= 0; i--) whorl(g, k, Y[i] - L, Y[i + 1] - L - 2, R(Y[i] / L), R(Y[i + 1] / L), .15, i % 2 ? k.tone(c, .2) : c, { band: '#fff2fb', b: 1.09, ribs: i > 2 ? 9 : 0 });
    g.save(); g.translate(26, -15); g.rotate(-.42); g.fillStyle = lg(g, -24, -18, 24, 18, [0, '#ffffff'], [1, '#e3d0f6']); el(g, 0, 0, 29, 20); g.fill(); g.fillStyle = rg(g, -4, -2, 2, 0, 0, 25, [0, '#38237c'], [.6, '#6a4dc8'], [1, '#b9a4f6']); el(g, 0, 1, 21, 13); g.fill(); g.restore();
    g.restore();
  }
  // 7 ちいさな巻き貝: ころんとした丸いうず
  function pSnail(g, k) {
    const c = COL[6]; g.save(); g.translate(0, -8); g.rotate(-.14);
    whorl(g, k, -66, 0, 44, 66, .1, c, { band: '#fff4f8', b: 1.14, ribs: 11 });
    const lip = () => { g.beginPath(); g.moveTo(18, -44); g.bezierCurveTo(52, -58, 80, -34, 66, -8); g.bezierCurveTo(56, 10, 24, 12, 10, 0); g.bezierCurveTo(2, -14, 4, -36, 18, -44); g.closePath(); };
    g.fillStyle = lg(g, 10, -50, 66, 8, [0, '#ffffff'], [1, '#ffc6dc']); lip(); g.fill(); g.fillStyle = rg(g, 30, -20, 3, 36, -22, 30, [0, '#8a2a66'], [.6, '#d95a98'], [1, '#ff9fc8']); el(g, 37, -21, 22, 17, -.35); g.fill(); line(g, 'rgba(255,255,255,.9)', 3.5, 24, -44, 48, -52, 62, -34);
    whorl(g, k, -96, -60, 24, 47, .1, k.tone(c, .12), { band: '#fff4f8', b: 1.12, ribs: 9 }); whorl(g, k, -114, -91, 9, 25, .1, k.tone(c, .2), { band: '#fff4f8' }); whorl(g, k, -124, -110, 2, 10, .1, k.tone(c, .34), { plain: 1 });
    g.restore();
  }

  /* ================= 楽隊（原点は足もと、背は約 130）。o: t hit(1→0) side joy lx ly blink sleep ins(楽器 0..1) ================= */
  const sing = h => h > .35 ? Math.min(1, (h - .35) * 2.6) : 0;
  const lift = h => h <= 0 ? 0 : Math.sin(PI * Math.min(1, 1 - h)); // たたいた瞬間0 → はね上がる → もどる
  const shade = (g, k, x, y, r, c) => rg(g, x - r * .4, y - r * .5, r * .1, x, y, r * 1.12, [0, k.tone(c, .55)], [.5, c], [1, k.tone(c, -.26)]);
  function mug(g, k, o) { // 顔。大きさは s、中心が原点
    g.save(); g.translate(o.x || 0, o.y || 0); g.scale(o.s || 1, o.s || 1); const gap = o.gap || 14, ex = (o.lx || 0) * 4, ey = (o.ly || 0) * 3, joy = o.joy || 0, op = o.sing || 0, eye = o.eye || '#43303a';
    if (o.cheek !== 0) for (const d of [-1, 1]) elf(g, d * (gap + 9) + ex * .5, ey + 9, 6.6, 4.6, k.alpha(o.cheek || '#f4705e', .46));
    g.strokeStyle = eye; g.lineCap = 'round'; g.lineWidth = 3;
    if (!o.noeye) for (const d of [-1, 1]) { const x = d * gap + ex, y = ey;
      if (o.sleep) { g.beginPath(); g.arc(x, y - 2, 5, .15 * PI, .85 * PI); g.stroke(); } else if (joy > .55) { g.beginPath(); g.arc(x, y + 3, 5.6, 1.12 * PI, 1.88 * PI); g.stroke(); } else if (o.blink) { g.beginPath(); g.moveTo(x - 4.8, y); g.lineTo(x + 4.8, y); g.stroke(); }
      else { elf(g, x, y, 4.7, 6, eye); elf(g, x - 1.4, y - 2.1, 1.9, 1.9, '#fff'); elf(g, x + 1.5, y + 2.2, 1, 1, 'rgba(255,255,255,.7)'); } }
    const my = ey + (o.m || 9);
    if (op > .05 || joy > .55) { const q = Math.max(op, joy > .55 ? .6 : 0); g.fillStyle = o.mouth || '#a5413f'; g.beginPath(); g.moveTo(ex - 6.6, my - .5); g.quadraticCurveTo(ex, my + 1.4, ex + 6.6, my - .5); g.quadraticCurveTo(ex + 5.4, my + 13 * q, ex, my + 13 * q); g.quadraticCurveTo(ex - 5.4, my + 13 * q, ex - 6.6, my - .5); g.fill(); elf(g, ex, my + 9 * q, 3.2, 2.2 * q, '#ff9a8c'); }
    else { g.lineWidth = 2.3; g.beginPath(); g.moveTo(ex - 4.8, my); g.quadraticCurveTo(ex - 2.4, my + 3.4, ex, my + .4); g.quadraticCurveTo(ex + 2.4, my + 3.4, ex + 4.8, my); g.stroke(); }
    g.restore();
  }
  function limb(g, k, x0, y0, cx, cy, x1, y1, w, c) { g.lineCap = 'round'; g.lineJoin = 'round'; line(g, k.tone(c, -.16), w, x0, y0, cx, cy, x1, y1); line(g, c, w * .78, x0 - w * .06, y0 - w * .07, cx - w * .06, cy - w * .07, x1 - w * .06, y1 - w * .07); line(g, k.tone(c, .45), w * .22, x0 - w * .2, y0 - w * .16, cx - w * .2, cy - w * .2, x1 - w * .18, y1 - w * .2); }
  /* --- 楽器 --- */
  function drum(g, k, h, s) { // 赤い大だいこ
    if (s <= 0) return; g.save(); g.translate(0, -2); g.scale(s * (1 + h * .07), s * (1 - h * .1)); const c = COL[0];
    g.fillStyle = lg(g, -46, 0, 46, 0, [0, k.tone(c, .05)], [.28, k.tone(c, .4)], [.55, c], [1, k.tone(c, -.34)]); g.beginPath(); g.moveTo(-44, -52); g.quadraticCurveTo(-52, -26, -40, -4); g.quadraticCurveTo(0, 10, 40, -4); g.quadraticCurveTo(52, -26, 44, -52); g.fill();
    g.strokeStyle = '#ffe9bd'; g.lineWidth = 3.4; g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 4 - 1, x = Math.sin(u * 1.35) * 46, y = i % 2 ? -8 + (1 - u * u) * 7 : -46 + (1 - u * u) * 8; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    elf(g, 0, -50, 48, 15, '#c98b4e'); g.fillStyle = rg(g, -14, -58, 3, 0, -52, 46, [0, '#fffdf4'], [.7, '#fbe6c4'], [1, '#e9c397']); el(g, 0, -53, 45, 13); g.fill(); if (h > .02) { g.strokeStyle = k.alpha(c, h * .7); g.lineWidth = 3; el(g, 0, -53, 40 * (1.05 - h * .75), 11 * (1.05 - h * .75)); g.stroke(); } g.restore();
  }
  function xylo(g, k, h, s, hot) { // 木琴
    if (s <= 0) return; g.save(); g.scale(s, s); for (const d of [-1, 1]) line(g, '#8d5a3a', 7, d * 42, -26, d * 48, -2);
    for (let i = 0; i < 5; i++) { const x = -44 + i * 22, hh = 32 - i * 2.4, y = -42 + i * 1.2 + (i === hot ? h * 4 : 0), c = [COL[1], '#ffbe4a', '#ffdf73', '#ffb06a', '#ff8a5a'][i]; g.fillStyle = k.tone(c, -.3); k.rr(g, x - 10, y + 4, 20, hh, 6); g.fill(); g.fillStyle = lg(g, x - 10, y, x + 10, y + hh, [0, k.tone(c, .5)], [.5, c], [1, k.tone(c, -.12)]); k.rr(g, x - 10, y, 20, hh, 6); g.fill(); elf(g, x, y + 6, 2.2, 2.2, 'rgba(120,60,30,.5)'); elf(g, x, y + hh - 6, 2.2, 2.2, 'rgba(120,60,30,.5)'); if (i === hot && h > .05) { g.fillStyle = `rgba(255,255,255,${h * .6})`; k.rr(g, x - 10, y, 20, hh, 6); g.fill(); } }
    g.restore();
  }
  function mallet(g, k, x, y, x1, y1, c) { line(g, '#a8734a', 4.6, x, y, x1, y1); g.fillStyle = shade(g, k, x1, y1, 8.5, c); el(g, x1, y1, 8.5, 8.5); g.fill(); }
  function cymbal(g, k, x, y, a, h) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = lg(g, -24, -10, 24, 10, [0, '#fff6c9'], [.5, '#ffca42'], [1, '#e0912c']); el(g, 0, 0, 10, 26); g.fill(); g.strokeStyle = 'rgba(190,104,28,.5)'; g.lineWidth = 1.6; el(g, 0, 0, 6, 17); g.stroke(); elf(g, 0, 0, 5, 7, '#e59a35'); if (h > .05) elf(g, 0, 0, 10, 26, `rgba(255,255,255,${h * .7})`); g.restore(); }
  /* --- いきもの --- */
  function turtle(g, k, o) {
    const G = '#6cc690', l = lift(o.hit), S = '#cf8d49';
    for (const d of [-1, 1]) elf(g, d * 27, -7, 17, 9, k.tone(G, -.2), d * .2);
    g.fillStyle = rg(g, -22, -108, 6, 0, -72, 64, [0, '#f3cf86'], [.55, S], [1, '#8a5340']); el(g, 0, -72, 57, 54); g.fill();
    g.strokeStyle = 'rgba(110,60,50,.42)'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 9; i++) { const a = PI * .9 + i / 8 * PI * 1.2; g.moveTo(Math.cos(a) * 40, -72 + Math.sin(a) * 38); g.lineTo(Math.cos(a) * 56, -72 + Math.sin(a) * 53); } g.stroke(); g.strokeStyle = 'rgba(255,240,190,.5)'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(0, -72, 53, 50, 0, PI * 1.05, PI * 1.6); g.stroke();
    g.fillStyle = rg(g, -12, -92, 5, 0, -66, 48, [0, '#fffbe0'], [.7, '#f5e3ab'], [1, '#d9b87c']); el(g, 0, -64, 39, 43); g.fill(); line(g, 'rgba(170,120,70,.35)', 2.4, -32, -72, 0, -66, 32, -72); line(g, 'rgba(170,120,70,.35)', 2.4, 0, -100, 0, -36);
    g.save(); g.translate(0, -120 - o.joy * 2); g.rotate((o.lx || 0) * .07); g.fillStyle = shade(g, k, 0, 0, 31, G); el(g, 0, 0, 33, 28); g.fill(); for (const [x, y, r] of [[-15, -19, 4.5], [0, -23, 5.5], [15, -19, 4]]) elf(g, x, y, r, r * .7, k.alpha('#3f9a70', .5)); mug(g, k, { ...o, y: 1, gap: 15, m: 9, sing: sing(o.hit) }); g.restore();
    drum(g, k, Math.max(0, o.hit), o.ins);
    for (const d of [-1, 1]) { const a = d === o.side ? l : l * .25, hx = d * (24 + a * 26), hy = -58 - a * 52; limb(g, k, d * 40, -90, d * (60 + a * 6), -80 - a * 22, hx, hy, 17, G); }
  }
  function octopus(g, k, o) {
    const C = o.color || '#ff7a5c', w = Math.sin(o.t * 2.3), l = lift(o.hit);
    for (const [d, x, y, e] of [[-1, 58, -14, -28], [1, 58, -14, -28], [-1, 40, -5, -16], [1, 40, -5, -16]]) { const q = w * 3 * d; limb(g, k, d * 14, -52, d * (x * .66), -2, d * x + q, y, 17, C); limb(g, k, d * x + q, y, d * (x + 11) + q, y - 5, d * (x + 5) + q, y + e * .55, 11, C); }
    g.fillStyle = rg(g, -18, -122, 5, 0, -88, 60, [0, k.tone(C, .62)], [.5, C], [1, k.tone(C, -.3)]); g.beginPath(); g.moveTo(-27, -44); g.bezierCurveTo(-32, -58, -46, -70, -45, -96); g.bezierCurveTo(-44, -128, -20, -139, 0, -139); g.bezierCurveTo(20, -139, 44, -128, 45, -96); g.bezierCurveTo(46, -70, 32, -58, 27, -44); g.quadraticCurveTo(0, -30, -27, -44); g.fill();
    for (const [x, y, r] of [[22, -122, 6], [32, -108, 4.4], [12, -130, 3.6]]) elf(g, x, y, r, r * .8, k.alpha(k.tone(C, .5), .7)); elf(g, -21, -120, 11, 6.5, 'rgba(255,255,255,.55)', -.6);
    mug(g, k, { ...o, y: -84, gap: 15.5, m: 10, s: 1.06, sing: sing(o.hit) });
    xylo(g, k, Math.max(0, o.hit), o.ins, o.hot || 0);
    if (o.ins > 0) for (const d of [-1, 1]) { const on = d === o.side, a = on ? l : .35 + l * .3, tx = on ? -44 + (o.hot || 0) * 22 : d * 30, hx = d * 48 + (tx - d * 48) * .2, hy = -66 - a * 30; limb(g, k, d * 26, -62, d * 56, -58 - a * 10, hx, hy, 13, C); mallet(g, k, hx, hy, tx, -44 - a * 34, '#fff3df'); }
  }
  function starfish(g, k, o) {
    const c = o.color || '#ffb938', l = lift(o.hit), cl = o.hit > .8 ? 1 : o.hit > 0 ? Math.max(0, 1 - l * 1.5) * o.hit : 0, sw = .34 - cl * .26 + l * .2 + Math.sin(o.t * 2) * .04, R = 60, r = 27, cy = -58, A = [-PI / 2, -PI / 2 + 1.257 + sw - .3, PI * .3, PI * .7, -PI / 2 - 1.257 - sw + .3], tip = A.map((a, i) => [Math.cos(a) * R * (i === 0 ? .98 : i === 1 || i === 4 ? 1.02 : .96), cy + Math.sin(a) * R * (i === 0 ? 1 : .98)]);
    const f = rg(g, -18, cy - 30, 5, 0, cy, 76, [0, k.tone(c, .66)], [.5, c], [1, k.tone(c, -.24)]); g.fillStyle = f; g.strokeStyle = f; g.lineJoin = 'round'; g.lineWidth = 21; g.beginPath();
    for (let i = 0; i < 5; i++) { const n = (i + 1) % 5; let b = (A[i] + A[n]) / 2; if (i === 3) b += PI; const q = [Math.cos(b) * r, cy + Math.sin(b) * r]; i ? g.lineTo(tip[i][0] * .84, cy + (tip[i][1] - cy) * .84) : g.moveTo(tip[0][0] * .84, cy + (tip[0][1] - cy) * .84); g.lineTo(q[0], q[1]); } g.closePath(); g.fill(); g.stroke();
    for (let i = 0; i < 5; i++) for (const u of [.5, .72, .92]) if (i || u > .8) elf(g, tip[i][0] * u, cy + (tip[i][1] - cy) * u, 3.6 - u, 3.2 - u, 'rgba(255,248,214,.8)');
    mug(g, k, { ...o, y: cy - 7, gap: 13, m: 9.5, sing: sing(o.hit) });
    if (o.ins > 0) for (const i of [1, 4]) { const d = i === 1 ? 1 : -1; g.save(); g.globalAlpha *= Math.min(1, o.ins); cymbal(g, k, (tip[i][0] + d * 4 * o.ins) * (1 - cl) + d * 9 * cl, (tip[i][1] - 8) * (1 - cl) + (cy - 74) * cl, d * (.1 - sw * .3), Math.max(0, o.hit - .6)); g.restore(); }
    if (o.hit > .55 && o.ins > 0) { const q = (1 - o.hit) / .45; g.strokeStyle = `rgba(255,244,190,${1 - q})`; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .42; g.moveTo(Math.cos(a) * (30 + q * 16), cy - 74 + Math.sin(a) * (30 + q * 16)); g.lineTo(Math.cos(a) * (40 + q * 26), cy - 74 + Math.sin(a) * (40 + q * 26)); } g.stroke(); }
  }
  function claw(g, k, x, y, a, open, c, s = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); for (const d of [-1, 1]) { g.save(); g.rotate(d * open); g.fillStyle = rg(g, d * 6 - 5, -22, 2, d * 8, -14, 32, [0, k.tone(c, .55)], [.5, c], [1, k.tone(c, -.28)]); g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(d * 24, 6, d * 28, -22, d * 5, -42); g.quadraticCurveTo(d * 9, -20, 0, -8); g.closePath(); g.fill(); g.restore(); } elf(g, 0, 5, 8, 7, k.tone(c, -.1)); g.restore(); }
  function crab(g, k, o) {
    const c = o.color || '#f4574a', l = lift(o.hit), st = o.step || 0, snap = o.hit > .75 ? 0 : o.hit > .5 ? .5 : o.hit > .25 ? .05 : .34 + Math.sin(o.t * 2.6) * .1;
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const q = Math.sin(st * PI * 2 + i * 2.1 + d) * (st ? 5 : 0); line(g, k.tone(c, -.26 + i * .06), 7.5, d * 30, -30 + i * 5, d * (58 - i * 5), -38 + i * 10 - Math.max(0, q), d * (57 - i * 11) + q, -3); }
    const up = o.arm === undefined ? .45 : o.arm, hx = 62 + l * 5, hy = -76 - up * 16 - l * 16 - (o.joy || 0) * 8; for (const d of [-1, 1]) { limb(g, k, d * 36, -44, d * 66, -44, d * hx, hy + 8, 12, c); claw(g, k, d * hx, hy, d * (.12 + Math.sin(o.t * 3 + d) * .05), snap, c, 1.12); if (o.band && o.ins > 0) { g.strokeStyle = o.band; g.lineWidth = 8 * o.ins; g.lineCap = 'butt'; g.beginPath(); g.moveTo(d * (hx - 9), hy + 12); g.lineTo(d * (hx + 9), hy + 14); g.stroke(); } }
    for (const d of [-1, 1]) { line(g, k.tone(c, -.12), 7, d * 14, -62, d * 15, -78); }
    g.fillStyle = rg(g, -18, -60, 5, 0, -38, 56, [0, k.tone(c, .6)], [.45, c], [1, k.tone(c, -.32)]); g.beginPath(); g.moveTo(-48, -44); g.bezierCurveTo(-46, -76, 46, -76, 48, -44); g.bezierCurveTo(46, -6, -46, -6, -48, -44); g.fill(); g.fillStyle = 'rgba(255,226,200,.5)'; el(g, 0, -22, 27, 9); g.fill(); elf(g, -22, -60, 9, 4.4, 'rgba(255,255,255,.55)', -.4);
    const ex = (o.lx || 0) * 3.6, ey = (o.ly || 0) * 3; for (const d of [-1, 1]) { const x = d * 15, y = -82; elf(g, x, y, 11, 11.5, '#fff'); if (o.joy > .55 || o.blink || o.sleep) { elf(g, x, y, 11, 11.5, k.tone(c, .12)); g.strokeStyle = '#5b2430'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); if (o.joy > .55) g.arc(x, y + 3, 5.4, 1.12 * PI, 1.88 * PI); else g.arc(x, y - 1, 5, .15 * PI, .85 * PI); g.stroke(); } else { elf(g, x + ex, y + ey, 5.6, 6.8, '#43262f'); elf(g, x + ex - 1.8, y + ey - 2.4, 2.1, 2.1, '#fff'); } }
    mug(g, k, { ...o, y: -46, gap: 20, m: 6, noeye: 1, sing: sing(o.hit), mouth: '#8f2438' });
  }
  function otter(g, k, o) {
    const C = o.color || '#a9714b', B = '#f3dcb9', l = lift(o.hit);
    g.fillStyle = k.tone(C, -.2); g.beginPath(); g.moveTo(16, -10); g.quadraticCurveTo(52, 2, 58 + Math.sin(o.t * 2) * 3, -26); g.quadraticCurveTo(44, -20, 18, -30); g.fill();
    for (const d of [-1, 1]) { elf(g, d * 21, -6, 15, 8, k.tone(C, -.14), d * .16); elf(g, d * 23, -7, 7, 3.6, 'rgba(255,220,180,.4)', d * .16); }
    g.fillStyle = shade(g, k, 0, -44, 44, C); g.beginPath(); g.moveTo(-26, -88); g.bezierCurveTo(-44, -52, -42, -4, 0, -4); g.bezierCurveTo(42, -4, 44, -52, 26, -88); g.fill(); g.fillStyle = B; el(g, 0, -40, 25, 32); g.fill();
    // おなかの青い貝
    if (o.ins > 0) { g.save(); g.translate(-3, -44); g.scale(o.ins * (1 + o.hit * .1), o.ins * (1 - o.hit * .08)); g.fillStyle = 'rgba(110,60,40,.25)'; el(g, 3, 5, 24, 19); g.fill(); const c = COL[4]; g.fillStyle = rg(g, -8, -9, 2, 0, 0, 27, [0, '#e6f6ff'], [.5, c], [1, k.tone(c, -.3)]); g.beginPath(); g.moveTo(0, 18); g.bezierCurveTo(-32, 14, -28, -20, 0, -20); g.bezierCurveTo(28, -20, 32, 14, 0, 18); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); for (const a of [-1, -.5, 0, .5, 1]) { g.moveTo(0, 16); g.quadraticCurveTo(a * 16, 4, a * 20, -13 + Math.abs(a) * 6); } g.stroke(); g.restore(); }
    g.save(); g.translate(0, -106); g.rotate((o.lx || 0) * .06 + Math.sin(o.t * 1.7) * .02); for (const d of [-1, 1]) { elf(g, d * 26, -17, 8, 8, k.tone(C, -.1)); elf(g, d * 26, -16, 4.4, 4.4, '#e9a68c'); } g.fillStyle = shade(g, k, 0, 0, 33, C); el(g, 0, 0, 35, 29); g.fill(); g.fillStyle = B; g.beginPath(); g.ellipse(-8, 9, 14, 11, 0, 0, TAU); g.ellipse(8, 9, 14, 11, 0, 0, TAU); g.fill();
    const nx = (o.lx || 0) * 4, ny = 3 + (o.ly || 0) * 3; mug(g, k, { ...o, y: -3, gap: 15, m: 12.5, sing: sing(o.hit) }); elf(g, nx, ny, 6.4, 4.6, '#4a2c2a'); elf(g, nx - 1.8, ny - 1.6, 2, 1.1, 'rgba(255,255,255,.7)'); g.strokeStyle = 'rgba(90,55,40,.45)'; g.lineWidth = 1.5; g.beginPath(); for (const d of [-1, 1]) for (const q of [0, 1]) { g.moveTo(d * 14 + nx, 9 + q * 4); g.lineTo(d * 32 + nx, 6 + q * 8); } g.stroke(); g.restore();
    limb(g, k, -28, -72, -44, -48, -22, -36, 13, C); const a = o.ins > 0 ? l : 0, hx = 12 + a * 26, hy = -60 - a * 36; limb(g, k, 28, -74, 46, -58 - a * 20, hx, hy, 13, C); if (o.ins > 0) { g.fillStyle = shade(g, k, hx - 4, hy - 1, 9, '#b9a9c9'); el(g, hx - 4, hy - 1, 10, 8, .3); g.fill(); }
  }
  function seahorse(g, k, o) { // 左むき
    const C = o.color || COL[5], l = lift(o.hit), puff = Math.max(0, o.hit);
    g.save(); g.translate(0, -2); g.rotate(Math.sin(o.t * 1.6) * .03 - l * .1);
    // しっぽ → 胴 → 首（太さの変わる1本を円でつなぐ）
    const P = [[-12, -14, 5], [-17, -10, 5.4], [-13, -4, 6], [-4, -3, 7], [5, -8, 8.6], [11, -18, 10.4], [13, -30, 13], [11, -43, 17], [6, -57, 20.5], [4, -70, 20], [6, -83, 17], [7, -95, 16]]; const f = lg(g, -24, -90, 34, -30, [0, k.tone(C, .5)], [.45, C], [1, k.tone(C, -.3)]);
    g.fillStyle = k.alpha('#ffd76a', .95); g.beginPath(); const fl = Math.sin(o.t * 13) * 4; g.moveTo(20, -84); g.quadraticCurveTo(50, -84 + fl, 46, -62 + fl); g.quadraticCurveTo(44, -46 + fl, 22, -48); g.fill(); g.strokeStyle = 'rgba(214,120,40,.5)'; g.lineWidth = 2; g.beginPath(); for (const y of [-74, -65, -56]) { g.moveTo(22, y); g.lineTo(42, y + fl * .8); } g.stroke();
    g.fillStyle = f; g.beginPath(); for (let i = 0; i < P.length - 1; i++) for (let u = 0; u < 1; u += .34) { const a = P[i], b = P[i + 1], x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, r = a[2] + (b[2] - a[2]) * u; g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill();
    g.fillStyle = 'rgba(255,240,250,.72)'; g.beginPath(); g.moveTo(-8, -88); g.bezierCurveTo(-20, -72, -18, -44, 2, -32); g.bezierCurveTo(6, -48, 0, -70, 2, -88); g.fill(); g.strokeStyle = k.alpha(k.tone(C, -.2), .5); g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(-13 + (i === 3 ? 5 : 0), -78 + i * 12); g.lineTo(1, -76 + i * 12); } g.stroke();
    // かんむり
    g.fillStyle = '#ffd76a'; for (const [x, y, a] of [[-6, -128, -.4], [5, -133, 0], [16, -128, .5]]) { g.save(); g.translate(x, y + 6); g.rotate(a); el(g, 0, -4, 5.5, 11); g.fill(); g.restore(); }
    // 口さき・ほら笛
    const cy = -106; g.lineCap = 'round'; line(g, k.tone(C, -.12), 14, -8, cy + 5, -34, cy + 9); line(g, k.tone(C, .2), 7, -10, cy + 2, -33, cy + 6);
    g.fillStyle = rg(g, -8, cy - 14, 4, 2, cy, 32, [0, k.tone(C, .6)], [.5, C], [1, k.tone(C, -.24)]); el(g, 2, cy, 26 + puff * 2, 23 + puff * 2); g.fill(); elf(g, -4 + puff, cy + 9, 7 + puff * 4, 5 + puff * 4, 'rgba(255,120,150,.5)');
    const ex = -6 + (o.lx || 0) * 3, ey = cy - 5 + (o.ly || 0) * 2.4; g.strokeStyle = '#3d2a55'; g.lineWidth = 3; if (o.sleep || o.blink || o.joy > .55 || o.hit > .4) { g.beginPath(); if (o.sleep || o.blink) g.arc(ex, ey - 2, 5, .15 * PI, .85 * PI); else g.arc(ex, ey + 3, 5.6, 1.12 * PI, 1.88 * PI); g.stroke(); } else { elf(g, ex, ey, 5.2, 6.6, '#3d2a55'); elf(g, ex - 1.6, ey - 2.3, 2, 2, '#fff'); }
    if (o.ins > 0) { g.save(); g.translate(-34, cy + 9); g.rotate(.1 + l * .5); g.scale(o.ins * (1 + puff * .14), o.ins * (1 + puff * .14)); g.fillStyle = lg(g, -30, -20, -10, 24, [0, '#fff4bd'], [.5, '#ffc94c'], [1, '#e08e3a']); g.beginPath(); g.moveTo(4, -4); g.quadraticCurveTo(-18, -5, -31, -21); g.quadraticCurveTo(-39, 0, -31, 21); g.quadraticCurveTo(-18, 6, 4, 4); g.fill(); g.fillStyle = rg(g, -33, 0, 2, -33, 0, 20, [0, '#a8552c'], [1, '#ffe08a']); el(g, -32, 0, 6, 20); g.fill(); g.restore(); }
    g.restore();
  }
  // お客さん（共通の動物の友だち）が楽器を持つ。kind で顔ぶれが変わる
  function guest(g, k, o, kind, ins) {
    const l = lift(o.hit), s = 1.1, y = ins === 0 ? -34 : ins === 1 ? -20 : 0, arm = [.42, .4, .55, .5, .45][ins] + l * .5, aa = 1.15 - arm * 2, hand = d => [d * (19 + Math.cos(aa) * 23) * s, y + (-37 + Math.sin(aa) * 23) * s * 1.02]; k.friend(g, kind, { ...o, x: 0, y, s, lookX: o.lx, lookY: o.ly, arm, joy: Math.max(o.joy, sing(o.hit)) });
    if (ins === 0) { drum(g, k, Math.max(0, o.hit), o.ins); if (o.ins > 0) for (const d of [-1, 1]) { const [x, q] = hand(d), a = d === o.side ? l : l * .3 + .15; mallet(g, k, x, q, d * (15 + a * 14), -60 - a * 46, '#fff3df'); } }
    if (ins === 1) { xylo(g, k, Math.max(0, o.hit), o.ins, o.hot || 0); if (o.ins > 0) for (const d of [-1, 1]) { const [x, q] = hand(d), on = d === o.side, a = on ? l : .4; mallet(g, k, x, q, on ? -44 + (o.hot || 0) * 22 : d * 32, -46 - a * 34, '#fff3df'); } }
    if (ins === 3 && o.ins > 0) for (const d of [-1, 1]) { const [x, q] = hand(d), op = o.hit > .8 ? 0 : o.hit > .5 ? .5 : o.hit > .3 ? .05 : .42, c = COL[3]; g.save(); g.translate(x + d * 3, q - 4); g.scale(o.ins, o.ins); g.rotate(d * .5); for (const e of [-1, 1]) { g.save(); g.rotate(e * op); g.fillStyle = rg(g, e * 5 - 4, -16, 1, e * 6, -11, 22, [0, k.tone(c, .6)], [.5, c], [1, k.tone(c, -.3)]); g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(e * 22, 0, e * 20, -26, e * 1, -27); g.closePath(); g.fill(); g.restore(); } g.restore(); }
    if (ins === 4 && o.ins > 0) { const c = COL[4], [x, q] = hand(1); g.save(); g.translate(-2, y - 30); g.scale(o.ins * (1 + o.hit * .1), o.ins); g.fillStyle = rg(g, -8, -9, 2, 0, 0, 27, [0, '#e6f6ff'], [.5, c], [1, k.tone(c, -.3)]); g.beginPath(); g.moveTo(0, 19); g.bezierCurveTo(-34, 15, -30, -20, 0, -20); g.bezierCurveTo(30, -20, 34, 15, 0, 19); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); for (const a of [-1, -.5, 0, .5, 1]) { g.moveTo(0, 16); g.quadraticCurveTo(a * 16, 4, a * 20, -13 + Math.abs(a) * 6); } g.stroke(); g.restore(); mallet(g, k, x, q, 10 + l * 22, -42 - l * 34, '#fff3df'); }
  }
  function puffer(g, k, o) {
    const C = o.color || COL[6], p = Math.max(0, o.hit), z = 1 + p * .3 + (o.joy || 0) * .08 + Math.sin(o.t * 2.2) * .015, r = 42; g.save(); g.translate(0, -46 - p * 10); g.scale(z, z * (1 - p * .02));
    const fl = Math.sin(o.t * (p > .1 ? 24 : 7)) * .35;
    g.fillStyle = '#ffd1e4'; g.save(); g.translate(38, 4); g.rotate(fl * .5); g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(20, -20, 26, -14); g.quadraticCurveTo(21, 0, 26, 14); g.quadraticCurveTo(18, 18, 0, 6); g.fill(); g.restore(); g.save(); g.translate(2, -38); g.beginPath(); g.moveTo(-13, 3); g.quadraticCurveTo(2, -20, 16, -11); g.quadraticCurveTo(12, 0, 15, 4); g.fill(); g.restore();
    g.fillStyle = k.tone(C, .2); g.beginPath(); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + .2, q = r + 3 + p * 9; g.moveTo(Math.cos(a - .1) * (r - 3), Math.sin(a - .1) * (r - 5)); g.quadraticCurveTo(Math.cos(a) * q, Math.sin(a) * (q - 2), Math.cos(a + .1) * (r - 3), Math.sin(a + .1) * (r - 5)); } g.fill();
    g.fillStyle = rg(g, -16, -20, 4, 0, 0, 50, [0, k.tone(C, .62)], [.5, C], [1, k.tone(C, -.24)]); el(g, 0, 0, r, r - 2); g.fill(); g.save(); el(g, 0, 0, r, r - 2); g.clip(); g.fillStyle = '#fff6ee'; g.beginPath(); g.moveTo(-50, 8); g.quadraticCurveTo(0, -4, 50, 8); g.lineTo(50, 60); g.lineTo(-50, 60); g.fill(); g.restore(); for (const [x, y, q] of [[14, -28, 5], [26, -17, 4], [2, -32, 3.6]]) elf(g, x, y, q, q * .8, k.alpha(k.tone(C, -.3), .4)); elf(g, -17, -26, 10, 5.5, 'rgba(255,255,255,.6)', -.5);
    mug(g, k, { ...o, y: -6, gap: 18, m: 13, s: 1.05, sing: Math.max(.22, sing(o.hit)), cheek: '#ff5d8a' });
    for (const d of [-1, 1]) { g.save(); g.translate(d * 36, 9); g.scale(d, 1); g.rotate(.4 + fl); g.fillStyle = '#ffb4d2'; el(g, 11, 0, 14, 8); g.fill(); g.restore(); } g.restore();
  }

  /* ================= 情景 ================= */
  const HZ = 312, rimY = x => 652 + 40 * (1 - Math.pow((x - 683) / 760, 2)), pearlX = i => 98 + i * 78, pearlY = i => rimY(pearlX(i)) + 15;
  // 夕焼け・星空・朝
  const TOD = [
    { sky: [[0, '#5fb4d0'], [.34, '#bfe0d6'], [.56, '#ffe0b4'], [.8, '#ffb594'], [1, '#ff8f80']], sea: [[0, '#ffc09c'], [.1, '#c9d2b4'], [.32, '#4fbdb0'], [1, '#128a8a']], hill: ['#e79a92', '#a87b9c', '#5c9a86'], cloud: ['#fff0dc', '#ffa79a'], lum: [1034, 266, 52, '#fff6cf', '#ffc774'], crest: '#fff0d4', glit: '#fff3bf' },
    { sky: [[0, '#3a3596'], [.34, '#8a4fb6'], [.6, '#ec6fa6'], [.82, '#ff9d86'], [1, '#ffd08a']], sea: [[0, '#ffb79a'], [.12, '#d880b8'], [.36, '#6a68c6'], [1, '#26569e']], hill: ['#b065ac', '#7a4c9e', '#46508e'], cloud: ['#ffd0c4', '#d070b0'], lum: [1034, 296, 54, '#fff4c6', '#ffb274'], crest: '#ffd9e6', glit: '#ffe9a6' },
    { sky: [[0, '#1b2259'], [.4, '#34429a'], [.75, '#6a6cc6'], [1, '#a795dc']], sea: [[0, '#9a93dc'], [.12, '#5a74c8'], [.45, '#2c57a8'], [1, '#1c4d8c']], hill: ['#6a66b4', '#46509a', '#2f4f8a'], cloud: ['#aab0ee', '#5a5fb0'], lum: [1052, 128, 42, '#fffbe2', '#d9dcff'], crest: '#bfe2ff', glit: '#fff6d0' },
    { sky: [[0, '#5a72d6'], [.36, '#a99ae8'], [.64, '#ffb7c6'], [.86, '#ffd6a0'], [1, '#fff0b4']], sea: [[0, '#ffe6bc'], [.12, '#e2b6d8'], [.38, '#74a8e2'], [1, '#2a86b4']], hill: ['#c79bd0', '#8f86c8', '#5a86a8'], cloud: ['#fff0dc', '#f2a6cc'], lum: [1034, 282, 56, '#fffdf0', '#ffe08c'], crest: '#fff0f0', glit: '#fffbe0' },
    { sky: [[0, '#4db4f0'], [.42, '#a4dff8'], [.75, '#e4f7f0'], [1, '#fff0cc']], sea: [[0, '#d8f6e6'], [.12, '#8fe4d6'], [.42, '#3fcac0'], [1, '#17a3a8']], hill: ['#9fd3c4', '#6fbf9d', '#58b06f'], cloud: ['#ffffff', '#bfe0f2'], lum: [1040, 150, 48, '#fffdf0', '#fff0a8'], crest: '#ffffff', glit: '#ffffff' },
  ];
  function puffs(g, k, x, y, s, hi, lo, seed) { // もくもく雲
    const r = k.mulberry(seed), L = []; for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1; L.push([u * 98 + (r() - .5) * 18, -Math.pow(1 - u * u, .8) * (22 + r() * 40) * (i % 2 ? 1 : .45), 16 + (1 - u * u) * 24 + r() * 16]); }
    g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = lg(g, 0, -70, 0, 24, [0, hi], [1, lo]); g.beginPath(); for (const [a, b, q] of L) { g.moveTo(a + q, b); g.arc(a, b, q, 0, TAU); } g.fill();
    for (const [a, b, q] of L.sort((m, n) => m[1] - n[1])) { g.fillStyle = rg(g, a - q * .35, b - q * .45, 1, a, b, q, [0, k.alpha(k.mix(hi, '#ffffff', .55), .8)], [.6, k.alpha(hi, .34)], [1, k.alpha(lo, 0)]); g.beginPath(); g.arc(a, b, q, 0, TAU); g.fill(); }
    g.fillStyle = lg(g, 0, 4, 0, 44, [0, k.alpha(lo, 0)], [1, k.alpha(k.tone(lo, -.06), .8)]); g.beginPath(); for (const [a, b, q] of L) if (b + q > 14) { g.moveTo(a + q, b); g.arc(a, b, q, 0, TAU); } g.fill(); g.restore();
  }
  function palm(g, k, x, y, s, trunk, leaf, lean = .2) {
    g.save(); g.translate(x, y); g.scale(s, s); line(g, k.tone(trunk, -.15), 9, 0, 4, lean * 40, -34, lean * 90, -72); line(g, trunk, 5, -1, 4, lean * 40 - 1.5, -34, lean * 90 - 1, -72); g.translate(lean * 90, -72);
    for (const [a, l] of [[-2.9, 44], [-2.35, 42], [-1.75, 38], [-1.15, 40], [-.5, 44], [.05, 42], [2.8, 36]]) { const ex = Math.cos(a) * l, ey = Math.sin(a) * l * .8 + 13; g.fillStyle = k.tone(leaf, Math.sin(a) < -.6 ? .22 : -.12); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ex * .5, ey * .5 - 21, ex, ey); g.quadraticCurveTo(ex * .5, ey * .5 - 5, 0, 5); g.fill(); }
    elf(g, -4, 4, 4.4, 4.4, k.tone(trunk, -.3)); elf(g, 4, 5, 4.4, 4.4, k.tone(trunk, -.2)); g.restore();
  }
  function headland(g, k, H, flip) { // 入り江の岬（左が基準。flip で右）
    g.save(); if (flip) { g.translate(1366, 0); g.scale(-1, 1); }
    const hill = (p, c, top) => { g.fillStyle = lg(g, 0, top, 0, HZ + 10, [0, k.tone(c, .28)], [.5, c], [1, k.tone(c, -.12)]); g.beginPath(); g.moveTo(-240, HZ + 6); g.lineTo(-240, p[0][1]); g.lineTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i += 2) g.quadraticCurveTo(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]); g.lineTo(p[p.length - 1][0], HZ + 6); g.closePath(); g.fill(); };
    hill([[-240, 210], [-120, 160], [0, 222], [90, 262], [230, 268], [330, 278], [372, HZ + 4]], H[0], 170);
    hill([[-240, 196], [-160, 176], [-60, 232], [30, 262], [110, 270], [190, 276], [226, HZ + 4]], H[1], 180);
    hill([[-240, 250], [-150, 226], [-70, 262], [0, 292], [60, 290], [104, 296], [120, HZ + 4]], H[2], 230);
    g.fillStyle = k.tone(H[2], .1); const r = k.mulberry(flip ? 5 : 3); for (let i = 0; i < 20; i++) { const x = -230 + i * 15, y = 246 + Math.max(0, i - 8) * 4 + r() * 6; const q = 12 + r() * 9; g.fillStyle = rg(g, x - 4, y - 6, 1, x, y, q, [0, k.tone(H[2], .26)], [1, k.tone(H[2], .02)]); g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }
    palm(g, k, 62, 292, .62, k.mix(H[1], '#a8734a', .5), k.tone(H[2], .1), .3); palm(g, k, 92, 298, .46, k.mix(H[1], '#a8734a', .5), H[2], -.25); g.restore();
  }
  function paintSky(g, k, n) { // 空と海。g は舞台座標（y -60..720）
    const S = TOD[n], r = k.mulberry(11 + n), [lx, ly, lr, lc, lh] = S.lum;
    g.fillStyle = lg(g, 0, -60, 0, HZ, ...S.sky); g.fillRect(-240, -60, 1846, HZ + 62);
    g.fillStyle = rg(g, lx, ly, 10, lx, ly, n === 2 ? 380 : 620, [0, k.alpha(lh, n === 2 ? .5 : .85)], [.25, k.alpha(lh, .38)], [1, k.alpha(lh, 0)]); g.fillRect(-240, -60, 1846, HZ + 62);
    if (n === 1) for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,246,226,${.3 + r() * .5})`; g.beginPath(); g.arc(-240 + r() * 1846, -60 + r() * r() * 260, .7 + r() * 1.3, 0, TAU); g.fill(); }
    if (n === 2) { g.save(); g.translate(500, 70); g.rotate(-.3); g.fillStyle = rg(g, 0, 0, 10, 0, 0, 560, [0, 'rgba(190,190,255,.34)'], [1, 'rgba(190,190,255,0)']); g.scale(1, .2); el(g, 0, 0, 700, 560); g.fill(); g.restore(); for (let i = 0; i < 260; i++) { const x = -240 + r() * 1846, y = -60 + Math.pow(r(), 1.4) * 330, q = .7 + Math.pow(r(), 4) * 2.4; g.fillStyle = `rgba(255,${240 + r() * 15 | 0},${215 + r() * 40 | 0},${.35 + r() * .6})`; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); } }
    // 月・太陽
    g.fillStyle = rg(g, lx - lr * .3, ly - lr * .3, 4, lx, ly, lr, [0, '#ffffff'], [.7, lc], [1, k.mix(lc, lh, .7)]); g.beginPath(); g.arc(lx, ly, lr, 0, TAU); g.fill(); if (n === 2) for (const [x, y, q] of [[-12, -8, 8], [12, 10, 10], [10, -16, 5]]) elf(g, lx + x, ly + y, q, q * .9, 'rgba(222,214,190,.6)');
    // 雲
    const [ch, cl] = S.cloud; const C = n < 2 || n === 3 ? [[262, 128, 1.25], [560, 78, .7], [1250, 96, 1.15], [900, 172, .58], [-90, 60, 1.1], [1480, 210, .9]] : n === 2 ? [[330, 210, .8], [1290, 236, .8], [780, 60, .5], [-120, 130, 1]] : [[300, 118, 1.3], [640, 66, .72], [1270, 92, 1.0], [860, 196, .5], [-80, 70, 1.1], [1480, 190, .9]];
    g.save(); if (n === 2) g.globalAlpha = .6; C.forEach(([x, y, s], i) => puffs(g, k, x, y, s, ch, cl, 20 + i * 7 + (n === 1 || n === 3 ? 0 : n))); g.restore();
    // 水平線ぞいの細い雲
    for (let i = 0; i < 7; i++) elf(g, -100 + i * 260 + r() * 90, 252 + r() * 34, 110 + r() * 90, 4 + r() * 4, k.alpha(ch, .5));
    headland(g, k, S.hill, false); headland(g, k, S.hill, true);
    // 遠い小島
    for (const [x, w, h] of [[438, 58, 22], [946, 46, 17]]) { g.fillStyle = lg(g, 0, HZ - h, 0, HZ + 3, [0, k.tone(S.hill[0], .3)], [1, S.hill[1]]); g.beginPath(); g.moveTo(x - w, HZ + 3); g.quadraticCurveTo(x - w * .5, HZ - h * 1.3, x, HZ - h); g.quadraticCurveTo(x + w * .6, HZ - h * .9, x + w, HZ + 3); g.fill(); }
    // 海
    g.fillStyle = lg(g, 0, HZ, 0, 690, ...S.sea); g.fillRect(-240, HZ, 1846, 420);
    g.fillStyle = rg(g, lx, HZ, 6, lx, HZ + 40, 420, [0, k.alpha(lh, .7)], [1, k.alpha(lh, 0)]); g.fillRect(-240, HZ, 1846, 420);
    for (let i = 0; i < 230; i++) { const u = Math.pow(r(), 1.6), y = HZ + 3 + u * 330, w = 10 + u * 110 * r() + u * 26; g.globalAlpha = .1 + r() * .22; g.fillStyle = r() < .55 ? S.crest : k.tone(S.sea[3][1], -.12); el(g, -240 + r() * 1846, y, w, .9 + u * 2.6); g.fill(); } g.globalAlpha = 1;
    for (const f of [0, 1]) for (let i = 0; i < 16; i++) elf(g, (f ? 1366 - 372 + i * 40 : -240 + i * 40), HZ + 5 + r() * 3, 24 + r() * 14, 2.4, k.alpha(S.crest, .75));
  }
  // 楽隊の岩だなと、貝がならぶ潮だまりの浜。g は舞台座標（y 540..1084）
  function paintStage(g, k, shells) {
    const r = k.mulberry(77), X0 = -240, X1 = 1606, back = x => 590 + Math.sin(x * .012) * 6 + Math.sin(x * .045 + 1) * 4;
    // 浜（下の段）
    const beach = () => { g.beginPath(); g.moveTo(X0, 660); g.lineTo(X1, 660); g.lineTo(X1, 1084); g.lineTo(X0, 1084); g.closePath(); };
    g.fillStyle = lg(g, 0, 690, 0, 1040, [0, '#e8a98d'], [.2, '#ffdcb2'], [.62, '#ffd2a2'], [.86, '#eeb08e'], [1, '#c98d86']); beach(); g.fill(); g.save(); beach(); g.clip(); k.texture(g, 'sand', X0, 660, 1846, 424, .9);
    for (let i = 0; i < 26; i++) { const y = 742 + i * 11.5, a = 3 + r() * 5, f = r() * 9; g.strokeStyle = i % 2 ? 'rgba(255,248,222,.42)' : 'rgba(196,112,92,.16)'; g.lineWidth = 2 + r() * 3; g.beginPath(); for (let x = X0; x <= X1; x += 40) { const q = y + Math.sin(x * .011 + f) * a + Math.sin(x * .031 + f * 2) * 2.5 + 22 * (1 - Math.pow((x - 683) / 760, 2)); x === X0 ? g.moveTo(x, q) : g.lineTo(x, q); } g.stroke(); }
    // 岩だなの落とす影
    g.fillStyle = lg(g, 0, 700, 0, 790, [0, 'rgba(120,52,84,.5)'], [1, 'rgba(120,52,84,0)']); g.beginPath(); g.moveTo(X0, 660); for (let x = X0; x <= X1; x += 40) g.lineTo(x, rimY(x) + 96); g.lineTo(X1, 660); g.fill();
    // 小さな潮だまり
    for (const [x, y, w, h] of [[262, 806, 52, 13], [656, 838, 46, 10], [1140, 800, 50, 11], [826, 1010, 80, 15], [470, 1012, 66, 13]]) { elf(g, x, y - 2, w + 7, h + 5, 'rgba(176,96,84,.38)'); g.fillStyle = lg(g, 0, y - h, 0, y + h, [0, '#2f9fa0'], [.6, '#66cfc4'], [1, '#b8f0df']); el(g, x, y, w, h); g.fill(); elf(g, x - w * .3, y - h * .25, w * .34, h * .2, 'rgba(255,255,255,.65)'); line(g, 'rgba(255,250,232,.7)', 2.4, x - w * .8, y + h * .75, x, y + h * 1.3, x + w * .8, y + h * .75); }
    // 小石と小さな貝がら
    for (let i = 0; i < 90; i++) { const x = X0 + r() * 1846, y = 770 + r() * 290, q = 2.5 + r() * 6, c = ['#e58f7c', '#fff0d8', '#c79ab0', '#8fd0c0', '#f7b98a'][Math.floor(r() * 5)]; elf(g, x + 2, y + q * .55, q * 1.2, q * .5, 'rgba(130,64,74,.28)'); g.fillStyle = rg(g, x - q * .3, y - q * .4, .5, x, y, q * 1.2, [0, k.tone(c, .6)], [1, k.tone(c, -.14)]); el(g, x, y, q * 1.15, q * .8, r() * 3); g.fill(); }
    // 貝をのせる砂のくぼみ
    for (const s of shells) { const w = s.w * .56; g.fillStyle = rg(g, s.x, s.y + 2, 4, s.x, s.y + 2, w * 1.35, [0, 'rgba(150,72,72,.5)'], [.55, 'rgba(170,90,80,.28)'], [1, 'rgba(170,90,80,0)']); g.save(); g.translate(0, s.y + 2); g.scale(1, .26); g.translate(0, -s.y - 2); g.fillRect(s.x - w * 1.4, s.y - w * 1.4, w * 2.8, w * 2.8); g.restore(); g.strokeStyle = 'rgba(255,248,224,.6)'; g.lineWidth = 5; g.beginPath(); g.ellipse(s.x + 2, s.y - 1, w * 1.0, w * .17, 0, .1 * PI, .9 * PI); g.stroke(); }
    g.restore();
    // 岩だな: 上の面
    const top = () => { g.beginPath(); g.moveTo(X0, back(X0)); for (let x = X0; x <= X1; x += 24) g.lineTo(x, back(x) - (Math.abs(Math.sin(x * .021)) * 7)); g.lineTo(X1, rimY(X1)); for (let x = X1; x >= X0; x -= 24) g.lineTo(x, rimY(x)); g.closePath(); };
    // 前の面（岩を1つずつ）
    const xs = [X0 - 10]; while (xs[xs.length - 1] < X1 + 10) xs.push(xs[xs.length - 1] + 104 + r() * 86); const HUE = ['#cf7d78', '#d98a7c', '#c0708a', '#dc9480', '#b8708c'];
    for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1], c = HUE[Math.floor(r() * 5)], h = 60 + r() * 16, ya = rimY(a), yb = rimY(b); const path = () => { g.beginPath(); g.moveTo(a + 1, ya - 6); g.lineTo(b - 1, yb - 6); g.quadraticCurveTo(b + 3, yb + h * .6, b - 13, yb + h); g.quadraticCurveTo((a + b) / 2, (ya + yb) / 2 + h + 9, a + 13, ya + h); g.quadraticCurveTo(a - 3, ya + h * .6, a + 1, ya - 6); g.closePath(); }; g.fillStyle = lg(g, 0, ya - 6, 0, ya + h + 6, [0, k.tone(c, .26)], [.4, c], [1, k.tone(c, -.46)]); path(); g.fill(); g.save(); path(); g.clip(); k.texture(g, 'stone', a, ya - 10, b - a, 100, 1); g.fillStyle = lg(g, a, 0, b, 0, [0, 'rgba(255,230,205,.34)'], [.2, 'rgba(255,230,205,0)'], [.8, 'rgba(84,34,80,0)'], [1, 'rgba(84,34,80,.42)']); g.fillRect(a, ya - 10, b - a, 100); g.restore(); }
    g.fillStyle = lg(g, 0, 584, 0, 696, [0, '#f2a48c'], [.35, '#ffc6a2'], [1, '#ffdcb6']); top(); g.fill(); g.save(); top(); g.clip(); k.texture(g, 'stone', X0, 560, 1846, 150, 1); k.texture(g, 'sand', X0, 560, 1846, 150, .45);
    for (let i = 1; i < xs.length - 1; i++) { const x = xs[i]; g.strokeStyle = 'rgba(150,72,84,.4)'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(x, rimY(x) + 2); g.quadraticCurveTo(x + (683 - x) * .02, 630, x + (683 - x) * .07, 584); g.stroke(); g.strokeStyle = 'rgba(255,244,220,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 4, rimY(x) + 2); g.quadraticCurveTo(x + 4 + (683 - x) * .02, 630, x + 4 + (683 - x) * .07, 584); g.stroke(); }
    // ぬれた奥のふちと海藻
    g.fillStyle = lg(g, 0, 578, 0, 622, [0, 'rgba(60,150,140,.55)'], [1, 'rgba(60,150,140,0)']); g.fillRect(X0, 560, 1846, 64); g.restore();
    g.lineJoin = 'round'; g.strokeStyle = 'rgba(255,248,226,.85)'; g.lineWidth = 5; g.beginPath(); for (let x = X0; x <= X1; x += 24) x === X0 ? g.moveTo(x, rimY(x)) : g.lineTo(x, rimY(x)); g.stroke();
    // 前の面のふじつぼ・海藻・いそぎんちゃく風の花
    for (let i = 0; i < 26; i++) { const x = X0 + 20 + i * 71 + r() * 30, y = rimY(x) + 42 + r() * 22; for (let j = 0; j < 3; j++) { const q = 4 + r() * 4, a = x + j * 9 - 9, b = y + r() * 8; g.fillStyle = rg(g, a - q * .4, b - q * .5, .5, a, b, q * 1.1, [0, '#fff8ea'], [1, '#d8a8a6']); g.beginPath(); g.arc(a, b, q, 0, TAU); g.fill(); elf(g, a, b - q * .2, q * .4, q * .32, 'rgba(120,56,80,.6)'); } }
    for (let i = 0; i < 17; i++) { const x = X0 + 60 + i * 109 + r() * 34, y = rimY(x) - 1; for (let j = 0; j < 5; j++) { const a = x + (j - 2) * 8, L = 16 + r() * 26; g.fillStyle = k.tone(['#3fae8a', '#58c08c', '#2f9684'][j % 3], r() * .24); g.beginPath(); g.moveTo(a - 5, y); g.quadraticCurveTo(a - 5 + r() * 4, y + L * .6, a + (r() - .5) * 8, y + L); g.quadraticCurveTo(a + 6, y + L * .5, a + 5, y); g.fill(); } }
    // 足もとの真珠の台
    for (let i = 0; i < 16; i++) { const x = pearlX(i), y = pearlY(i); k.shadow(g, x + 2, y + 13, 30, 13, .5); g.fillStyle = rg(g, x - 8, y + 2, 1, x, y + 8, 25, [0, '#fffaf0'], [.6, '#ffd9c0'], [1, '#d68f86']); g.beginPath(); g.moveTo(x - 23, y - 3); g.quadraticCurveTo(x - 20, y + 20, x, y + 21); g.quadraticCurveTo(x + 20, y + 20, x + 23, y - 3); for (let j = 5; j >= 0; j--) g.quadraticCurveTo(x - 23 + (j + .5) * 7.7, y - 11 + Math.abs(j - 2.5) * 1.4, x - 23 + j * 7.7, y - 4); g.fill(); g.strokeStyle = 'rgba(190,104,100,.5)'; g.lineWidth = 1.6; g.beginPath(); for (let j = 1; j < 6; j++) { g.moveTo(x, y + 20); g.quadraticCurveTo(x + (j - 3) * 6, y + 8, x + (j - 3) * 7.4, y - 3); } g.stroke(); }
    // ぽろの指揮台
    { const x = 683, y = rimY(683) - 20; k.shadow(g, x + 4, y + 8, 84, 17, .4); g.fillStyle = lg(g, 0, y - 24, 0, y + 10, [0, '#ff9f8e'], [1, '#c95f74']); g.beginPath(); g.moveTo(x - 62, y - 18); g.quadraticCurveTo(x - 72, y + 4, x - 52, y + 8); g.quadraticCurveTo(x, y + 18, x + 52, y + 8); g.quadraticCurveTo(x + 72, y + 4, x + 62, y - 18); g.closePath(); g.fill(); k.texture(g, 'stone', x - 60, y - 14, 120, 22, .7); g.fillStyle = rg(g, x - 18, y - 24, 3, x, y - 18, 66, [0, '#fff3dc'], [1, '#ffbfa0']); el(g, x, y - 18, 62, 13); g.fill(); }
  }
  function coral(g, k, x, y, s, c, seed) { // 枝さんご
    const r = k.mulberry(seed); const br = (x0, y0, a, l, w, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l, mx = (x0 + x1) / 2 + (r() - .5) * l * .3, my = (y0 + y1) / 2; line(g, k.tone(c, -.3), w, x0 + 2, y0 + 2, mx + 2, my + 2, x1 + 2, y1 + 2); line(g, k.mix(k.tone(c, -.1), k.tone(c, .3), (3 - d) / 3), w * .86, x0, y0, mx, my, x1, y1); line(g, k.alpha(k.tone(c, .7), .6), w * .2, x0 - w * .2, y0, mx - w * .2, my, x1 - w * .18, y1); if (d > 0) { const n = 2 + (r() < .5 ? 1 : 0); for (let i = 0; i < n; i++) br(x1, y1, a + (i - (n - 1) / 2) * (.62 + r() * .3), l * (.66 + r() * .16), w * .74, d - 1); } else elf(g, x1, y1, w * .56, w * .56, k.tone(c, .5)); }; g.save(); g.translate(x, y); g.scale(s, s); br(0, 0, -PI / 2 - .5, 40, 20, 3); br(8, 0, -PI / 2 + .35, 46, 21, 3); g.restore();
  }
  /* ================= くじら（原点=水面のまん中。背まで約 250） ================= */
  function whale(g, k, o) { // o: t eye(0..1) open(口) blow joy palm sway tail
    const t = o.t, op = o.open || 0;
    if (o.tail > 0) { g.save(); g.translate(292, 40 - o.tail * 66); g.rotate(.16 + Math.sin(t * 1.9) * .12); const f = lg(g, 0, -130, 0, 60, [0, '#7fc6ec'], [.5, '#3f86cc'], [1, '#2d5fae']); g.fillStyle = f; g.beginPath(); g.moveTo(-96, 130); g.bezierCurveTo(-30, 80, -14, 10, -6, -46); g.bezierCurveTo(-30, -70, -78, -66, -92, -116); g.bezierCurveTo(-50, -126, -14, -112, 2, -84); g.bezierCurveTo(16, -114, 56, -130, 94, -118); g.bezierCurveTo(84, -66, 34, -66, 12, -46); g.bezierCurveTo(16, 10, 12, 80, -10, 150); g.closePath(); g.fill(); line(g, 'rgba(255,255,255,.5)', 5, -78, -110, -44, -112, -16, -92); line(g, 'rgba(255,255,255,.35)', 5, 24, -96, 50, -114, 78, -112); g.restore(); }
    if (o.fin > 0) for (const d of [-1, 1]) { g.save(); g.translate(d * 222, 4); g.scale(d, 1); g.rotate(-.5 * o.fin + Math.sin(t * 6.28) * .22 * o.fin); g.fillStyle = lg(g, 0, -30, 0, 30, [0, '#6db7e6'], [1, '#2d62b0']); g.beginPath(); g.moveTo(-20, -22); g.quadraticCurveTo(60, -50, 104, -18); g.quadraticCurveTo(70, 26, -20, 26); g.fill(); g.restore(); }
    const body = () => { g.beginPath(); g.moveTo(-246, 90); g.bezierCurveTo(-262, -92, -186, -250, 0, -250); g.bezierCurveTo(186, -250, 262, -92, 246, 90); g.closePath(); };
    g.fillStyle = rg(g, -92, -186, 16, 0, -90, 300, [0, '#b5e8fb'], [.28, '#74c0ea'], [.62, '#3f8ad0'], [1, '#28549f']); body(); g.fill(); g.save(); body(); g.clip();
    // おなか
    const my = -44, drop = op * 46; const mouthTop = () => { g.moveTo(-232, my - 40); g.bezierCurveTo(-150, my + 22, 150, my + 22, 232, my - 40); };
    g.fillStyle = lg(g, 0, my - 30, 0, 90, [0, '#fffdf2'], [.55, '#e3f4f2'], [1, '#a9d3e4']); g.beginPath(); mouthTop(); g.lineTo(260, 120); g.lineTo(-260, 120); g.closePath(); g.fill(); g.strokeStyle = 'rgba(70,130,180,.34)'; g.lineWidth = 4; g.lineCap = 'round'; for (let i = -5; i <= 5; i++) { g.beginPath(); g.moveTo(i * 32, my + 26 + drop - Math.abs(i) * 3); g.quadraticCurveTo(i * 36, 40, i * 34, 110); g.stroke(); }
    if (op > .03) { g.fillStyle = rg(g, 0, my + 10, 8, 0, my + 10, 170, [0, '#8a2b46'], [1, '#c9566a']); g.beginPath(); g.moveTo(-150, my - 4); g.bezierCurveTo(-90, my + 15, 90, my + 15, 150, my - 4); g.bezierCurveTo(100, my + 14 + drop * 1.5, -100, my + 14 + drop * 1.5, -150, my - 4); g.fill(); g.fillStyle = '#ff9a94'; g.beginPath(); g.ellipse(0, my + 12 + drop, 64, drop * .38, 0, 0, TAU); g.fill(); }
    g.strokeStyle = '#2a5a9c'; g.lineWidth = 6; g.beginPath(); mouthTop(); g.stroke();
    for (const [x, y, q] of [[60, -210, 9], [86, -196, 6], [40, -224, 5], [-150, -150, 7], [-164, -134, 5]]) elf(g, x, y, q, q * .8, 'rgba(230,248,255,.5)'); elf(g, -96, -196, 56, 20, 'rgba(255,255,255,.4)', -.5); g.restore();
    // 目とほお
    for (const d of [-1, 1]) { const x = d * 148, y = -112; elf(g, x + d * 30, y + 42, 26, 15, 'rgba(255,122,122,.5)'); g.strokeStyle = g.fillStyle = '#1f3560'; g.lineWidth = 7; g.lineCap = 'round'; if (o.joy > .5) { g.beginPath(); g.arc(x, y + 6, 15, 1.12 * PI, 1.88 * PI); g.stroke(); } else if (o.eye < .3) { g.beginPath(); g.arc(x, y - 6, 14, .15 * PI, .85 * PI); g.stroke(); } else { elf(g, x, y, 14, 18 * Math.min(1, o.eye), '#1f3560'); elf(g, x - 4, y - 7, 5.5, 5.5, '#fff'); elf(g, x + 4, y + 6, 2.6, 2.6, 'rgba(255,255,255,.7)'); } }
    // あたまの小島: 草とやし
    if (o.palm) { g.save(); g.translate(0, -240); g.rotate(o.sway || 0); g.drawImage(o.palm, -150, -160, 300, 190); g.restore(); }
  }
  function islet(g, k) { // くじらの頭の小島。300×190、原点 (150,160)
    g.translate(150, 160); g.fillStyle = lg(g, 0, -26, 0, 14, [0, '#b8ea82'], [1, '#4fae6c']); g.beginPath(); g.moveTo(-104, 14); g.bezierCurveTo(-96, -22, -30, -28, 0, -26); g.bezierCurveTo(44, -28, 92, -16, 100, 12); g.bezierCurveTo(78, 2, 62, 18, 44, 6); g.bezierCurveTo(20, -4, 4, 14, -18, 4); g.bezierCurveTo(-44, -6, -66, 20, -104, 14); g.fill();
    for (const [x, y, c] of [[-66, -6, '#ffd357'], [-34, -14, '#ff9db6'], [58, -6, '#ffffff']]) k.flower(g, x, y, 10, c); palm(g, k, -10, -16, 1.15, '#b98458', '#4db86a', -.3);
  }
  function dolphin(g, k, c = '#58b7e6') { // 右むき。中心が原点、長さ約 170
    g.fillStyle = lg(g, 0, -40, 0, 34, [0, k.tone(c, .35)], [.5, c], [1, k.tone(c, -.25)]); g.beginPath(); g.moveTo(92, 8); g.quadraticCurveTo(76, -4, 62, -8); g.bezierCurveTo(40, -40, -20, -36, -62, 4); g.quadraticCurveTo(-84, -10, -100, -6); g.quadraticCurveTo(-88, 8, -82, 14); g.quadraticCurveTo(-92, 26, -92, 38); g.quadraticCurveTo(-72, 34, -60, 18); g.bezierCurveTo(-20, 26, 40, 30, 66, 16); g.quadraticCurveTo(84, 16, 92, 8); g.fill(); g.beginPath(); g.moveTo(-4, -28); g.quadraticCurveTo(-14, -52, -34, -56); g.quadraticCurveTo(-30, -38, -30, -22); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(86, 10); g.bezierCurveTo(50, 8, 10, 14, -50, 16); g.bezierCurveTo(0, 32, 50, 30, 66, 17); g.quadraticCurveTo(80, 16, 86, 10); g.fill(); g.fillStyle = k.tone(c, -.18); g.beginPath(); g.moveTo(24, 14); g.quadraticCurveTo(10, 40, -8, 42); g.quadraticCurveTo(-4, 26, 2, 14); g.fill(); g.strokeStyle = '#25406e'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.arc(54, -3, 5, 1.1 * PI, 1.9 * PI); g.stroke(); elf(g, 46, 7, 6, 4, 'rgba(255,120,120,.5)');
  }
  function jellyDome(g, k, c) { // 160×120。くらげのちょうちん
    g.translate(80, 84); const path = () => { g.beginPath(); g.moveTo(-62, 8); g.bezierCurveTo(-66, -82, 66, -82, 62, 8); for (let i = 5; i >= 0; i--) g.quadraticCurveTo(-62 + (i + .5) * 20.7, 26, -62 + i * 20.7, 8); g.closePath(); };
    g.fillStyle = rg(g, 0, 0, 4, 0, -14, 76, [0, '#fffef0'], [.3, k.alpha(k.tone(c, .62), .96)], [.72, k.alpha(c, .86)], [1, k.alpha(k.tone(c, .3), .92)]); path(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; path(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)'; for (const [x, y, q] of [[22, -38, 6], [36, -24, 4.5], [6, -46, 4]]) elf(g, x, y, q, q * .8, 'rgba(255,255,255,.6)'); elf(g, -26, -36, 13, 7, 'rgba(255,255,255,.8)', -.6);
    g.strokeStyle = k.tone(c, -.55); g.lineWidth = 3.2; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 17, -6, 6, 1.12 * PI, 1.88 * PI); g.stroke(); elf(g, d * 28, 1, 6, 3.6, 'rgba(255,90,110,.45)'); } g.beginPath(); g.arc(0, -4, 5, .15 * PI, .85 * PI); g.stroke();
  }

  /* ================= 部屋 ================= */
  // x,y=底のまん中 w,h=見た目の大きさ mx,my=口（底から見て） gap/n/lw=音の輪（空洞が大きいほど波長が長い）
  const SHELLS = [
    { x: 144, y: 892, w: 216, h: 168, mx: 52, my: -128, gap: 84, n: 2, lw: 15, box: [-165, -215, 330, 250] },
    { x: 354, y: 916, w: 204, h: 176, mx: 0, my: -104, gap: 64, n: 3, lw: 12 },
    { x: 557, y: 934, w: 190, h: 176, mx: 0, my: -92, gap: 50, n: 3, lw: 9, box: [-110, -200, 220, 215] },
    { x: 745, y: 938, w: 164, h: 132, mx: 40, my: -58, gap: 38, n: 3, lw: 7.5 },
    { x: 913, y: 934, w: 172, h: 156, mx: 62, my: -40, gap: 32, n: 4, lw: 6.5, box: [-110, -190, 220, 205] },
    { x: 1066, y: 912, w: 128, h: 206, mx: 8, my: -190, gap: 25, n: 4, lw: 5.5, box: [-90, -230, 180, 250] },
    { x: 1222, y: 886, w: 150, h: 132, mx: 34, my: -30, gap: 18, n: 5, lw: 4.5, box: [-100, -160, 200, 180] },
  ];
  const DEG = [-5, -3, 0, 2, 3, 5, 7], MX = [118, 304, 486, 868, 1014, 1138, 1262], BAR = 16, STEP = .25, BACK = 590;
  const SLOTS = [[250, 176, .95], [1112, 168, .98], [112, 330, .84], [1262, 300, .86], [398, 92, .74], [968, 88, .74], [330, 372, .72], [1040, 372, .7], [118, 118, .66], [1278, 96, .7], [214, 470, .6], [1176, 452, .6]];
  const footY = i => rimY(MX[i]) - 20;

  // 小窓とおみやげの巻き貝（命令の少ない版。底のまん中が原点、背は約 125）
  function miniShell(g, k) {
    const c = '#ff6f94', W = '#ffeedd', t = k.tone; g.fillStyle = lg(g, -62, 0, 62, 0, [0, t(c, .1)], [.28, t(c, .5)], [.6, c], [1, t(c, -.28)]);
    g.beginPath(); g.moveTo(-2, -122); g.bezierCurveTo(-20, -112, -22, -96, -30, -88); g.bezierCurveTo(-50, -74, -48, -58, -56, -46); g.bezierCurveTo(-78, -14, -60, 14, -22, 14); g.lineTo(26, 14); g.bezierCurveTo(66, 12, 74, -20, 54, -50); g.bezierCurveTo(46, -62, 46, -76, 28, -92); g.bezierCurveTo(20, -100, 16, -116, -2, -122); g.fill(); g.save(); g.clip();
    line(g, k.alpha(t(c, -.5), .4), 6, -40, -92, 0, -70, 38, -96); line(g, k.alpha(t(c, -.5), .4), 7, -66, -50, 0, -18, 64, -60); line(g, W, 9, -54, -72, 0, -44, 52, -76); line(g, W, 12, -78, -24, -20, 6, 24, -8); line(g, W, 6, -22, -101, 0, -93, 22, -104); g.restore();
    g.fillStyle = lg(g, 10, -40, 70, 14, [0, '#ffffff'], [1, '#ffc9c4']); el(g, 36, -14, 33, 26, -.35); g.fill(); g.fillStyle = rg(g, 32, -16, 3, 38, -13, 24, [0, '#7f1f4c'], [1, '#d2557e']); el(g, 38, -13, 23, 17, -.35); g.fill(); elf(g, -34, -34, 6, 15, 'rgba(255,255,255,.7)', .35); elf(g, -16, -80, 4, 8, 'rgba(255,255,255,.7)', .4);
  }

  TOYBOX.room({
    id: '12', slug: 'kaigara', accent: '#3fbfb0',
    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, easeOut, easeBack, sfx } = api, k = api;
      /* ---- 焼いておく絵 ---- */
      const sky = [0, 1, 2, 3, 4].map(n => api.layer(1846, 760, g => { g.translate(240, 60); paintSky(g, k, n); }, 1));
      const stage = api.layer(1846, 544, g => { g.translate(240, -540); paintStage(g, k, SHELLS); });
      const painters = [pConch, null, pScallop, null, pNautilus, pTurret, pSnail];
      const img = SHELLS.map((s, i) => s.box ? api.layer(s.box[2], s.box[3], g => { g.translate(-s.box[0], -s.box[1]); painters[i](g, k); }) : null);
      const clamLo = api.layer(240, 130, g => { g.translate(120, 26); clamHalf(g, k, 104, 92, COL[1], 1); });
      const clamUp = api.layer(240, 120, g => { g.translate(120, 94); g.scale(1, -1); clamHalf(g, k, 98, 74, COL[1], -1); g.scale(1, -1); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lg(g, 0, -80, 0, 6, [0, 'rgba(255,248,220,.5)'], [.4, 'rgba(255,248,220,0)'], [1, 'rgba(120,40,40,.28)']); g.fillRect(-120, -94, 240, 120); g.globalCompositeOperation = 'source-over'; elf(g, -38, -58, 20, 8, 'rgba(255,255,255,.6)', -.3); });
      const hama = [0, 1].map(u => api.layer(176, 110, g => { g.translate(14, u ? 92 : 14); clamSide(g, k, u); }));
      const jellyImg = COL.map(c => api.layer(160, 120, g => jellyDome(g, k, c)));
      const cornerL = api.layer(300, 260, g => { g.translate(120, 250); coral(g, k, 0, 0, 1.05, '#ff7f74', 4); coral(g, k, 74, 6, .6, '#ffb45e', 9); }), cornerR = api.layer(300, 260, g => { g.translate(170, 250); coral(g, k, 0, 0, .98, '#f77fb0', 15); coral(g, k, -78, 8, .55, '#8f86e8', 21); });
      const rays = api.layer(1100, 1100, g => { g.translate(550, 550); g.fillStyle = rg(g, 0, 0, 20, 0, 0, 550, [0, 'rgba(255,246,208,.02)'], [.22, 'rgba(255,246,208,.085)'], [.6, 'rgba(255,246,208,.04)'], [1, 'rgba(255,246,208,0)']); for (let i = 0; i < 14; i++) { g.rotate(TAU / 14); for (let j = 1; j < 9; j++) { const q = j * (i % 2 ? 11 : 17); g.beginPath(); g.moveTo(0, 0); g.lineTo(560, -q); g.lineTo(560, q); g.closePath(); g.fill(); } } }, .5);

      const isletImg = api.layer(300, 190, g => islet(g, k));
      const foam = api.layer(80, 80, g => { g.fillStyle = rg(g, 32, 28, 4, 40, 40, 40, [0, 'rgba(255,255,255,1)'], [.55, 'rgba(236,250,255,.96)'], [.8, 'rgba(176,226,246,.8)'], [1, 'rgba(176,226,246,0)']); g.fillRect(0, 0, 80, 80); });

      const waves = sfx.ambience('waves', .8), night = sfx.ambience('night', 0);
      /* ---- 状態 ---- */
      let t = 0, phase = 0, groove = 0, full = 0, cyc = 0, taps = 0, quiet = 0, lastShell = -1, slideAbs = null, held = false, opEnergy = 0, sinceHit = 99, visited = 0, needed = 12;
      const look = { x: 683, y: 800 }, notes = [], rings = [], orbs = [], bubbles = [], fish = [], echo = [], jam = [], jelly = [];
      const S = SHELLS.map((s, i) => ({ ...s, i, sq: api.spring(0, [150, 190, 240, 300, 220, 230, 300][i], [9, 10, 10, 12, 10, 9, 12][i]), rot: api.spring(0, [90, 120, 210, 160, 80, 170, 150][i], [6, 8, 5, 9, 6, 7, 9][i]), open: api.spring(0, i === 1 ? 74 : 130, i === 1 ? 6.5 : 9), z: 0, vz: 0, glow: 0, trem: 0, clap: 0, spin: 0, shim: 0 }));
      const M = SHELLS.map((s, i) => ({ i, u: i === 0 || i === 3 ? 1 : 0, stay: i === 0 || i === 3, ins: i === 0 || i === 3 ? 1 : 0, hit: 0, side: 1, z: 0, vz: 0, sq: api.spring(0, 260, 12), joy: 0, heat: 0, hold: 0, hot: 2, big: api.spring(1, 120, 10), kind: '', next: null }));
      // 顔ぶれ: 夕方 / 夜 / 朝 で入れかわる席
      const kindOf = i => ({ 0: ['', 'bear', 'penguin'], 1: ['', 'violet', 'duck'], 3: ['', 'frog', ''], 4: ['', '', 'bunny'], 5: ['', 'sky', ''] }[i] || ['', '', ''])[cyc % 3];
      const pearl = Array.from({ length: BAR }, () => ({ pop: 0, y: 0 })), poro = { joy: 0, z: 0, vz: 0, beat: 0 }, party = { on: false, t: 0, cols: COL, jets: [], sparked: false, k: 0 };
      const wh = { up: api.spring(.2, 40, 7), s: .36, y: HZ + 24, eye: 0, open: api.spring(0, 160, 12), joy: 0, tail: 0, blow: 0 }, gulls = [0, 1, 2].map(i => ({ ph: i * 2.1, dx: api.spring(0, 14, 5), dy: api.spring(0, 14, 5), flap: 0 }));
      const motes = api.motes(72);
      // 海の時間: 0 夕焼け → 1 夕やみ → 2 星空 → 3 夜明け → 4 朝 → 0（1と3はごほうびの間だけの空）
      const todv = () => { const n = cyc % 3, b = [0, 2, 4][n]; if (!party.on) return b; const p = party.t; return b + (n === 0 ? smooth((p - .2) / 1.5) + smooth((p - 5.4) / 4.4) : n === 1 ? smooth((p - 2.8) / 1.9) + smooth((p - 6.6) / 3.2) : smooth((p - 4) / 5.5)); };
      const nightW = v => { const a = Math.floor(v) % 5, f = v - Math.floor(v), W4 = [0, .62, 1, .3, 0]; return lerp(W4[a], W4[(a + 1) % 5], f); };
      const TINT = [['#ffffff', '#ffffff'], ['#d9a4ec', '#a183dc'], ['#a09af4', '#747ada'], ['#ecbfe6', '#c0a2e2'], ['#ffffff', '#ffffff']], tint = (v, j) => k.mix(TINT[Math.floor(v) % 5][j], TINT[(Math.floor(v) + 1) % 5][j], v - Math.floor(v));

      /* ---- 音 ---- */
      function voice(i, v, d = 0, hot = 0) { // 空洞が大きいほど低く長い
        const n = sfx.note;
        switch (i) {
          case 0: n('bass', 0, { vol: v * 1.05, delay: d, dur: 1 }); sfx.tone({ f: 130.8, to: 129, dur: 1.1, attack: .05, vol: v * .6, delay: d }); sfx.tone({ f: 261.6, dur: .7, attack: .07, vol: v * .2, delay: d }); sfx.noise({ f: 340, kind: 'lowpass', dur: .22, attack: .03, vol: v * .22, delay: d }); break;
          case 1: n('marimba', -3, { vol: v * 1.05, delay: d, dur: .8 }); n('bass', -3 + 5, { vol: v * .3, delay: d }); sfx.tone({ f: 200, to: 420, dur: .1, vol: v * .3, delay: d }); break;
          case 2: [0, 2, 3, 5].forEach((q, j) => n('bell', q, { vol: v * (.5 - j * .07), delay: d + j * .038, dur: .9 })); sfx.noise({ f: 4200, q: .8, dur: .3, attack: .02, vol: v * .09, delay: d }); break;
          case 3: n('wood', 7, { vol: v * .8, delay: d }); n('wood', 7, { vol: v * .9, delay: d + .095 }); n('marimba', 2, { vol: v * .5, delay: d }); break;
          case 4: n('marimba', 3, { vol: v, delay: d }); sfx.tone({ f: 300, to: 392, dur: .12, vol: v * .5, delay: d }); break;
          case 5: n('flute', 5, { vol: v * .95, delay: d, dur: .34 }); n('musicbox', 5, { vol: v * .22, delay: d }); break;
          case 6: n('musicbox', 3, { vol: v * .6, delay: d }); n('musicbox', 5, { vol: v * .75, delay: d + .075 }); break;
        }
        if (hot > .6) n(i < 3 ? 'marimba' : 'bell', DEG[i] + 5, { vol: v * .4, delay: d + .125 });
      }
      /* ---- 小さな出来事 ---- */
      const mouth = s => [s.x + s.mx, s.y + s.my - s.z];
      const addRing = (x, y, s, a = 1) => { if (rings.length > 11) rings.shift(); rings.push({ x, y, t: 0, c: COL[s.i], gap: s.gap, n: s.n, lw: s.lw, a, i: s.i, r0: 0 }); };
      const bubble = (x, y, r, c, vx = 0, vy = -60) => { if (bubbles.length > 28) bubbles.shift(); bubbles.push({ x, y, r, c, vx, vy, t: 0, life: api.range(1.5, 2.8), ph: api.range(0, TAU) }); };
      const splash = (x, y, n, p, c = '#d8fbf4') => { for (let i = 0; i < n; i++) motes.add({ x: x + api.range(-20, 20) * p, y, vx: api.range(-170, 170) * p, vy: api.range(-420, -160) * p, g: 900, drag: .2, r: api.range(4, 8) * (.6 + p * .4), kind: 'drop', color: c, life: api.range(.5, .9) }); };
      function callUp(i, sec) { const m = M[i]; m.hold = Math.max(m.hold, sec); if (m.u <= 0) { splash(MX[i], BACK, 8, .8); sfx.fx('drop', { vol: .5, deg: DEG[i] / 2 }); } }
      function strike(i, p, hot) { const m = M[i]; if (m.u < .98) return; m.hit = 1; m.side = -m.side; m.hot = Math.floor(api.range(0, 5)); m.sq.kick(-3.4 * p); m.vz = Math.max(m.vz, (150 + hot * 210) * p); m.joy = Math.max(m.joy, .5 + p * .5); addRing(MX[i], footY(i) - 74, { ...S[i], lw: S[i].lw * .5, n: Math.min(2, S[i].n), gap: S[i].gap * .6 }, .5); }
      function kickShell(i, p, dx) { const s = S[i]; s.glow = Math.max(s.glow, p); s.sq.v = Math.min(s.sq.v, -.17 * p); s.sq.kick(-[1.2, 1.4, 1.6, 1.8, 1.6, 2.6, 2.2][i] * p); s.open.kick((i === 1 ? 15 : 9) * p); s.rot.kick(dx * [1.1, .8, 3.2, 1.1, 3.4, 1.5, .8][i] * p); s.vz = [210, 150, 120, 190, 170, 330, 430][i] * p; if (s.z < 1) s.z = 1; if (i === 3) s.clap = .4; if (i === 6 && p > .7) s.spin = 1; if (i === 2) s.shim = 1; }
      /* ---- 貝をたたく（この部屋の主役） ---- */
      function hit(i, x, slide, speed) {
        const s = S[i], p = clamp(.85 + speed / 5000, .85, 1.15), m = M[i], [mx, my] = mouth(s), gapT = sinceHit; taps++; quiet = 0; sinceHit = 0; visited |= 1 << i;
        const dx = clamp((s.x - x) / (s.w * .5), -1, 1) || .3; kickShell(i, p, Math.abs(dx) < .15 ? .3 : dx); s.trem = 0;
        const same = m.heat; for (const o of M) if (o !== m) o.heat = Math.max(0, o.heat - .16); m.heat = Math.min(1, m.heat + .27); m.big.to = 1 + (m.heat > .55 ? (m.heat - .55) * .62 : 0); m.big.kick(1.2);
        voice(i, .21 * p, 0, same); addRing(mx, my, s);
        const nb = [2, 2, 3, 3, 3, 4, 5][i], br = [30, 24, 17, 14, 13, 11, 8][i]; for (let j = 0; j < nb; j++) bubble(mx + api.range(-14, 14), my, br * api.range(.55, 1.1), COL[i], api.range(-70, 70), api.range(-190, -90)); splash(mx, my, 5, .8, api.pick(['#ffffff', k.tone(COL[i], .5)]));
        if (i === 2) for (let j = 0; j < 7; j++) { const a = -PI / 2 + (j - 3) * .33; motes.add({ x: s.x + Math.cos(a) * 150, y: s.y - 20 + Math.sin(a) * 150, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, r: 9, kind: 'spark', color: '#ffe27a', life: .5 + j * .05, spin: 2 }); }
        callUp(i, 5); m.joy = 1; m.sq.kick(2); poro.joy = Math.max(poro.joy, .8); poro.beat = 1;
        // 拍にそろえて覚える。すべらせたときは1つずつ後ろへ並べる（音の階段になる）
        let a = Math.round(phase); if (slide && slideAbs !== null && a <= slideAbs) a = slideAbs + 1; slideAbs = a; const st = ((a % BAR) + BAR) % BAR, ex = notes.find(n => n.i === i && n.step === st);
        if (ex) { ex.loops = 0; ex.max = 7; ex.lvl = Math.min(2, ex.lvl + 1); ex.abs = a; } else { const col = notes.filter(n => n.step === st); if (col.length >= 3) notes.splice(notes.indexOf(col[0]), 1); if (notes.length >= 22) notes.shift(); notes.push({ i, step: st, abs: a, loops: 0, max: 7, lvl: 0, k: 0 }); }
        orbs.push({ x: mx, y: my, st, c: COL[i], t: 0 }); if (echo.length < 5) echo.push({ i, at: Math.floor(phase) + 2, hot: m.heat });
        if (party.on) { burst(i); return; }
        const e = (opEnergy === 0 ? clamp(gapT / .7, .15, 1) : opEnergy < 3 ? .4 : 0) * (ex ? .5 : 1); opEnergy += e; full = Math.min(1, full + e / needed); wh.up.kick(.5); if (full >= .999) startParty();
      }
      /* ---- ごほうび ---- */
      function startParty() {
        party.on = true; party.t = 0; party.sparked = false; party.k++; party.jets.length = 0; const c = notes.map(n => n.i).sort((a, b) => a - b); party.cols = c.length ? c.map(i => COL[i]) : COL; party.ids = c.length ? c : [0, 1, 2, 3, 4, 5, 6];
        for (let i = 0; i < 7; i++) sfx.fx('thud', { vol: .3 + i * .06, deg: i * .7, delay: i * .11 }); for (const j of jelly) j.leave = true;
      }
      function burst(i) { if (party.t < 1.2) return; if (party.jets.length > 3) party.jets.shift(); party.jets.push({ c: COL[i], t: 0, d: api.range(-1, 1), h: api.range(200, 270) }); wh.open.kick(8); addJelly(i); for (const j of jelly) j.pulse = Math.max(j.pulse, j.i === i ? 1 : .4); }
      function addJelly(i) { const used = new Set(jelly.filter(j => !j.leave).map(j => j.slot)), slot = SLOTS.findIndex((q, n) => !used.has(n)); if (slot < 0) return; const [sx, sy, sz] = SLOTS[slot], x = sx + api.range(-14, 14); jelly.push({ i, slot, x, y: 640, ty: sy + api.range(-12, 12), s: sz, ph: api.range(0, TAU), pulse: 0, t: 0, leave: false, stay: false }); splash(x, 585, 5, .7); }
      function breach() {
        party.sparked = true; wh.s = 1; wh.y = 520; wh.up.v = -.15; wh.up.vel = 5; wh.up.to = 1; const x = 683; splash(x - 160, 520, 18, 1.5); splash(x + 160, 520, 18, 1.5); splash(x, 520, 14, 1.8);
        sfx.fx('splash', { vol: 1.1 }); sfx.fx('whoosh', { vol: .8 }); sfx.fx('cheer', { vol: .9, delay: .25 }); sfx.tone({ f: 150, to: 260, dur: 1.1, attack: .2, vol: .12, delay: .3 }); sfx.tone({ f: 225, to: 392, dur: 1.2, attack: .25, vol: .07, delay: .35 });
        for (const m of M) { m.joy = 1; callUp(m.i, 11); } api.spark(x + 30, 250); poro.vz = 420;
      }
      function endParty() { party.on = false; cyc++; full = 0; needed = 14; for (const m of M) if (kindOf(m.i) !== m.kind) { m.next = kindOf(m.i); m.hold = 0; } wh.s = .36; wh.y = HZ + 24; wh.up.set(-.2); wh.eye = 0; wh.joy = 0; let q = 0; for (const j of jelly) { if (q++ < 4 && !j.leave) j.stay = true; else j.leave = true; } notes.forEach((n, i) => { n.max = n.loops + 1 + (i % 4); }); }
      /* ---- 拍 ---- */
      function onStep(a) {
        const st = a % BAR; pearl[st].tick = 1;
        for (let i = notes.length - 1; i >= 0; i--) { const n = notes[i]; if (n.step !== st || a - n.abs < 8) continue; n.loops++; const v = (party.on ? .1 : .085) * (1 - Math.max(0, n.loops - n.max + 2) * .3); voice(n.i, v, 0, M[n.i].heat); strike(n.i, .8, M[n.i].heat); callUp(n.i, 4.6); kickShell(n.i, .34, .2); pearl[st].pop = 1; motes.add({ x: pearlX(st), y: pearlY(st) - 10, vy: -110, vx: 0, r: 8, kind: 'spark', color: COL[n.i], life: .5, spin: 3 }); for (const j of jelly) if (j.i === n.i) j.pulse = 1; if (party.on && party.t > 1.2) wh.open.kick(4); if (n.loops > n.max && !party.on) { notes.splice(i, 1); bubble(pearlX(st), pearlY(st) - 8, 13, COL[n.i], 0, -90); } }
        for (let i = echo.length - 1; i >= 0; i--) if (a >= echo[i].at) { const e = echo[i]; if (M[e.i].u >= .98) { strike(e.i, 1, e.hot); voice(e.i, .075, 0, 0); } echo.splice(i, 1); }
        for (let i = jam.length - 1; i >= 0; i--) if (jam[i].at <= a) { strike(jam[i].i, .7, 0); voice(jam[i].i, .045); jam.splice(i, 1); }
        // 曲がにぎやかになると、ひかえめな伴奏がつく
        const nn = notes.length; if (nn >= 4 && st % 8 === 0) sfx.note('bass', st ? 3 : 0, { vol: .06 }); if (nn >= 7 && st % 4 === 2) sfx.note('wood', 5, { vol: .025 }); if (nn >= 9 && st === 0) [0, 2, 3].forEach(d => sfx.note('pad', d, { vol: .045, dur: 3 }));
        if (party.on && st % 2 === 0) { poro.vz = Math.max(poro.vz, 190); for (const m of M) m.vz = Math.max(m.vz, 170); for (const s of S) if (s.z < 1) { s.vz = 130; s.z = 1; s.open.kick(6); } }
        if (st === 0 && !nn && !party.on && quiet > 5 && api.rand() < .6) { const u = M.filter(m => m.u >= 1); [0, 3, 6, 8, 10].forEach((d, j) => { if (u.length) jam.push({ at: a + 1 + d, i: u[j % u.length].i }); }); }
      }
      const beatHop = () => Math.abs(Math.sin(PI * phase / 2));

      /* ---- 毎コマ ---- */
      function update(dt) {
        t += dt; quiet += dt; sinceHit += dt; const s0 = Math.floor(phase); phase += dt / STEP; const s1 = Math.floor(phase); if (s1 !== s0) onStep(s1);
        groove += (clamp(notes.length / 9, 0, 1) - groove) * dt * 2; if (quiet > 9 && !party.on) full = Math.max(0, full - dt * .025); motes.update(dt); poro.joy = Math.max(party.on && party.t > .9 ? 1 : 0, poro.joy - dt * 1.1); poro.beat = Math.max(0, poro.beat - dt * 3); poro.vz -= 1500 * dt; poro.z += poro.vz * dt; if (poro.z < 0) { poro.z = 0; poro.vz = 0; }
        const tv = todv(), nw = nightW(tv); waves.set(.8 - nw * .25); night.set(nw * .7);
        for (const s of S) { s.sq.step(dt); s.rot.step(dt); s.open.to = party.on && party.t > 1 ? .35 : 0; s.open.step(dt); if (s.open.v < 0) { s.open.v = 0; s.open.vel *= -.3; } if (s.z > 0) { s.vz -= 1700 * dt; s.z += s.vz * dt; if (s.z <= 0) { s.z = 0; s.sq.kick(s.vz * .0052); s.vz = 0; } } s.glow = Math.max(party.on && party.t > 1 ? .45 : 0, s.glow - dt * 1.7); s.trem = Math.max(0, s.trem - dt * 1.6); s.clap = Math.max(0, s.clap - dt); s.spin = Math.max(0, s.spin - dt / .5); s.shim = Math.max(0, s.shim - dt * 1.7); }
        for (const m of M) {
          m.hold = Math.max(0, m.hold - dt); if (m.next !== null && m.u <= 0) { m.kind = m.next; m.next = null; m.hold = m.stay ? 0 : 3; } const want = m.next === null && (m.stay || m.hold > 0 || (party.on && party.t > .8)), was = m.u; m.u = clamp(m.u + (want ? dt / .5 : -dt / .7), 0, 1); if (want && was < 1 && m.u >= 1) { m.sq.kick(-4); sfx.fx('thud', { vol: .16, deg: 3 }); } if (!want && was > 0 && m.u <= 0) splash(MX[m.i], BACK, 6, .6);
          m.ins = clamp(m.ins + (m.u >= 1 ? dt * 5 : -dt * 6), 0, 1); m.hit = Math.max(0, m.hit - dt * 2.6); m.sq.step(dt); m.big.step(dt); m.joy = Math.max(party.on && party.t > 1 ? 1 : 0, m.joy - dt * .9); m.vz -= 1400 * dt; m.z += m.vz * dt; if (m.z < 0) { if (m.vz < -160) m.sq.kick(m.vz * .006); m.z = 0; m.vz = 0; } if (sinceHit > 2) { m.heat = Math.max(0, m.heat - dt * .16); m.big.to = 1 + (m.heat > .55 ? (m.heat - .55) * .62 : 0); }
        }
        for (const n of notes) n.k = Math.min(1, n.k + dt / .36); for (const p of pearl) { p.pop = Math.max(0, p.pop - dt * 3); p.tick = Math.max(0, (p.tick || 0) - dt * 4); }
        for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i], a = r.t * 520; r.t += dt; const b = r.t * 520; if (r.a > .8) for (const s of S) if (s.i !== r.i) { const d = Math.hypot(s.x - r.x, s.y - s.h / 2 - r.y); if (d >= a && d < b) { const q = Math.max(0, 1 - d / 700); s.trem = Math.max(s.trem, q); s.glow = Math.max(s.glow, q * .3); s.sq.kick(-.7 * q); } } if (r.t > 1.15) rings.splice(i, 1); }
        for (let i = orbs.length - 1; i >= 0; i--) { const o = orbs[i]; o.t += dt / .36; if (o.t >= 1) { pearl[o.st].pop = 1.2; for (let j = 0; j < 5; j++) motes.add({ x: pearlX(o.st), y: pearlY(o.st) - 6, vx: api.range(-120, 120), vy: api.range(-150, -30), g: 200, r: 6, kind: 'spark', color: o.c, life: .5 }); orbs.splice(i, 1); } }
        for (let i = bubbles.length - 1; i >= 0; i--) { const b = bubbles[i]; b.t += dt; b.vx *= Math.exp(-1.6 * dt); b.vy += (-64 - b.vy) * 1.8 * dt; b.x += (b.vx + Math.sin(b.t * 3 + b.ph) * 22) * dt; b.y += b.vy * dt; if (b.t > b.life) { motes.add({ x: b.x, y: b.y, r: b.r * 1.7, kind: 'ring', color: k.tone(b.c, .4), life: .28 }); bubbles.splice(i, 1); } }
        for (let i = fish.length - 1; i >= 0; i--) { const f = fish[i]; f.t += dt; if (f.t > f.T) { splash(f.x + f.d * f.w, f.y, 5, .7); fish.splice(i, 1); } }
        for (let i = jelly.length - 1; i >= 0; i--) { const j = jelly[i]; j.t += dt; j.pulse = Math.max(0, j.pulse - dt * 2.4); if (j.leave) { j.y -= (40 + j.t * 6) * dt; if (j.y < -190) { jelly.splice(i, 1); continue; } } else j.y += (j.ty + Math.sin(t * .7 + j.ph) * 14 - j.y) * dt * 1.15; }
        for (const g of gulls) { g.dx.step(dt); g.dy.step(dt); g.dx.to *= Math.exp(-.5 * dt); g.dy.to *= Math.exp(-.5 * dt); g.flap = Math.max(0, g.flap - dt * .6); }
        // 放置のときの小さな動き
        if (api.rand() < dt * .7) { const x = [262, 466, 656, 828, 988, 1146][Math.floor(api.rand() * 6)]; bubble(x, 830, api.range(6, 13), '#9fe6e0', 0, -50); } if (api.rand() < dt * .07) jumpFish(api.range(120, 1240), api.range(430, 540));
        // くじら島
        wh.up.step(dt); wh.open.step(dt); wh.joy = party.on ? 1 : Math.max(0, wh.joy - dt); wh.blow = Math.max(0, wh.blow - dt); if (!party.on) { wh.up.k = 40; wh.up.to = .19 + full * .5 + Math.sin(t * 1.1) * .012 + groove * beatHop() * .035 * full; wh.eye += ((full > .42 || wh.joy > 0 ? 1 : 0) - wh.eye) * dt * 4; wh.s = .36 + full * .1; wh.y = HZ + 24 + full * 16; wh.tail = 0; }
        else {
          party.t += dt; const p = party.t; if (p < .85) { wh.up.to = -.25; if (api.rand() < dt * 26) bubble(683 + api.range(-90, 90), HZ + 60 + p * 150, api.range(6, 18), '#bff3ee', 0, -70); }
          if (p >= .85 && !party.sparked) breach();
          if (p > 1.1) { wh.eye = 1; const by = p > 9.6; wh.up.to = by ? -.35 : 1 - .06 + Math.sin(p * 2) * .012 + beatHop() * .025; wh.up.k = by ? 14 : 55; wh.tail += ((by ? 1.25 : 1) * (p < 10.2 ? 1 : 0) - wh.tail) * dt * 3; wh.open.to = .25; const want = Math.min(11, Math.floor((p - 1.3) * 3.4)); if (p < 5.4 && jelly.filter(j => !j.leave).length < want) { const l = party.ids; addJelly(l[Math.floor(api.rand() * l.length)]); } if (p < 9.4 && api.rand() < dt * 20) { const a = api.range(-1, 1); motes.add({ x: 713 + a * 30, y: 210, vx: a * 330, vy: api.range(-330, -120), g: 520, drag: .1, r: api.range(4, 9), kind: api.rand() < .4 ? 'dot' : 'spark', color: k.tone(api.pick(party.cols), .25), life: api.range(.9, 1.6), spin: 2 }); } }
          for (let i = party.jets.length - 1; i >= 0; i--) { party.jets[i].t += dt; if (party.jets[i].t > 1.8) party.jets.splice(i, 1); }
          if (p > 11) endParty();
        }
      }
      const jumpFish = (x, y) => { if (fish.length > 5) return; const d = x > 683 ? -1 : 1; if (wh.s > .6 && Math.abs(x - 683) < 420) x = 683 - d * 420; fish.push({ x, y, d, t: 0, T: .95, w: 120, h: api.range(80, 130), c: api.pick(['#ff8f6a', '#ffcf4a', '#59b8f0', '#ff8fbe']) }); splash(x, y, 5, .7); };

      /* ================= 描く ================= */
      function drawSea(g, tv, nw) {
        const a = Math.floor(tv) % 5, f = tv - Math.floor(tv), w = [0, 0, 0, 0, 0]; w[a] = 1 - f; w[(a + 1) % 5] = f; const crest = k.mix(TOD[a].crest, TOD[(a + 1) % 5].crest, f);
        // 光の道
        for (let n = 0; n < 5; n++) if (w[n] > .02) { const lx = TOD[n].lum[0]; g.fillStyle = TOD[n].glit; for (let b = 0; b < 3; b++) { g.globalAlpha = w[n] * [1, .8, .55][b]; g.beginPath(); for (let i = b; i < 78; i += 3) { const u = (i + .5) / 78, y = HZ + 4 + Math.pow(u, 1.5) * 270, sp = 16 + u * 130, x = lx + Math.sin(i * 12.99) * sp + Math.sin(t * .9 + i) * 5, ww = (5 + u * 34) * (.45 + .55 * Math.sin(t * (1.6 + (i % 5) * .4) + i * 2.4)); if (ww > 1) { g.moveTo(x + ww, y); g.ellipse(x, y, ww, 1 + u * 2.6, 0, 0, TAU); } } g.fill(); } } g.globalAlpha = 1;
        g.lineCap = 'round'; for (let i = 0; i < 6; i++) { const u = i / 5, y = HZ + 22 + Math.pow(u, 1.3) * 226, amp = 1.6 + u * 6.5, L = .034 - u * .021; g.strokeStyle = k.alpha(crest, .2 + u * .2); g.lineWidth = 1.4 + u * 3; g.beginPath(); for (let x = -240, dn = false; x <= 1606; x += 38) { const m = Math.sin(x * .006 * (2.4 - u) + i * 2.3 + t * (.25 + u * .16)); if (m > .1) { const yy = y + Math.sin(x * L + t * (1 + u * .5) + i * 1.7) * amp * m; dn ? g.lineTo(x, yy) : g.moveTo(x, yy); dn = true; } else dn = false; } g.stroke(); }
        if (nw > .3) { for (let i = 0; i < 24; i++) { const x = (i * 137.5) % 1366, y = HZ + 40 + (i * 53) % 220, q = .5 + .5 * Math.sin(t * 1.7 + i * 2.2); k.glow(g, x, y, 14 + (i % 4) * 5, '#6ff0e6', nw * q * .5); } }
      }
      function drawGull(g, x, y, s, a, d) { g.save(); g.translate(x, y); g.scale(s * d, s); for (const q of [-1, 1]) { g.fillStyle = q < 0 ? '#dfe6f2' : '#ffffff'; g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(q * 16 - 4, -18 - a * 16, q * 44 - 6, -8 - a * 26); g.quadraticCurveTo(q * 22, -4 - a * 6, 10, 2); g.fill(); } elf(g, 0, 0, 17, 7.5, '#ffffff', .05); elf(g, 15, -4, 7.5, 6.5, '#fff'); g.fillStyle = '#ffb03c'; g.beginPath(); g.moveTo(21, -5); g.lineTo(31, -2); g.lineTo(21, 0); g.fill(); elf(g, 17, -6, 1.6, 1.8, '#3a3040'); g.restore(); }
      function drawYacht(g) { const x = 250 + Math.sin(t * .05) * 90, y = HZ + 20 + Math.sin(t * 1.3) * 1.6; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.1) * .03); g.fillStyle = 'rgba(255,255,255,.3)'; el(g, 0, 12, 34, 4); g.fill(); g.fillStyle = '#fffdf4'; g.beginPath(); g.moveTo(3, -62); g.quadraticCurveTo(32, -28, 30, -6); g.lineTo(3, -4); g.fill(); g.fillStyle = '#ff8f74'; g.beginPath(); g.moveTo(-2, -54); g.quadraticCurveTo(-24, -24, -25, -6); g.lineTo(-2, -4); g.fill(); g.fillStyle = '#a5603f'; g.beginPath(); g.moveTo(-34, -1); g.lineTo(36, -1); g.quadraticCurveTo(28, 13, 18, 13); g.lineTo(-20, 13); g.quadraticCurveTo(-30, 11, -34, -1); g.fill(); g.fillStyle = '#ffd9a8'; g.fillRect(-32, -1, 66, 3); g.restore(); }
      function drawWhale(g) {
        const u = wh.up.v, big = wh.s > .9; if (u < -.1) return; const wy = wh.y; g.save(); g.beginPath(); g.moveTo(683 - 460, -100); g.lineTo(683 + 460, -100); const e = big ? 7 : 2; for (let x = 460; x >= -460; x -= 46) g.lineTo(683 + x, wy + Math.sin(x * .03 + t * 2.4) * e); g.closePath(); g.clip();
        const sway = big ? Math.sin(phase * PI / 4) : 0; g.translate(683 + sway * 9, wy + (1 - u) * 262 * wh.s); g.rotate(sway * .035); g.scale(wh.s, wh.s); whale(g, k, { t, eye: big ? 1 : wh.eye, open: clamp(wh.open.v, 0, 1), joy: big ? (Math.sin(t * .9) > -.6 ? 1 : 0) : wh.joy, palm: isletImg, sway: Math.sin(t * 1.4) * .025 + clamp(wh.up.vel * -.03, -.08, .08), tail: big ? wh.tail : 0, fin: big ? 1 : 0 }); g.restore();
        const w = 246 * wh.s * clamp(u * 1.6 + .25, 0, 1); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = big ? 6 : 2.4; g.lineCap = 'round'; g.beginPath(); for (let x = -1; x <= 1.001; x += .1) { const X = 683 + x * w * 1.06, Y = wy + Math.sin(x * 9 + t * 2.4) * e + (1 - x * x) * (big ? 9 : 2.4); x === -1 ? g.moveTo(X, Y) : g.lineTo(X, Y); } g.stroke();
        for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${(1 - q) * .5})`; g.lineWidth = big ? 4 : 1.6; el(g, 683, wy + 4, w * (1.02 + q * .35), (big ? 22 : 7) * (1 + q)); g.stroke(); }
      }
      const jetPt = (d, h, L, u) => [713 + d * L * u, 262 - 4 * h * u * (1 - u) * (1.18 - u * .18) + u * u * 262];
      function drawJet(g, d, h, L, c, grow, fade, w) { if (grow <= 0) return; const A = [], B = []; for (let i = 0; i <= 8; i++) { const u = i / 8 * grow, p = jetPt(d, h, L, u), q = jetPt(d, h, L, u + .02), a = Math.atan2(q[1] - p[1], q[0] - p[0]) + PI / 2, r = w * (.35 + u * 1.1); A.push(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r); B.push(p[0] - Math.cos(a) * r, p[1] - Math.sin(a) * r); }
        g.globalAlpha = fade; g.fillStyle = lg(g, 0, 262 - h, 0, 540, [0, k.alpha(k.tone(c, .5), .95)], [.45, k.alpha(c, .8)], [1, k.alpha(c, .06)]); const n = A.length; g.beginPath(); g.moveTo(A[0], A[1]); for (let i = 2; i < n - 2; i += 2) g.quadraticCurveTo(A[i], A[i + 1], (A[i] + A[i + 2]) / 2, (A[i + 1] + A[i + 3]) / 2); g.lineTo(A[n - 2], A[n - 1]); g.lineTo(B[n - 2], B[n - 1]); for (let i = n - 4; i > 0; i -= 2) g.quadraticCurveTo(B[i], B[i + 1], (B[i] + B[i - 2]) / 2, (B[i + 1] + B[i - 1]) / 2); g.lineTo(B[0], B[1]); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = w * .3; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 6; i++) { const p = jetPt(d, h, L, i / 6 * grow * .62), q = jetPt(d, h, L, Math.min(6, i + .5) / 6 * grow * .62); i ? g.quadraticCurveTo(p[0], p[1], q[0], q[1]) : g.moveTo(p[0], p[1]); } g.stroke();
        g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 7; i++) { const u = ((t * .8 + i / 7 + d + (i % 3) * .03) % 1 + 1) % 1; if (u < grow && u > .12) { const p = jetPt(d, h, L, u), r = 1.6 + u * (2 + (i * 7 % 4)), x = p[0] + Math.sin(i * 7.3) * w * (.4 + u * 1.7); g.moveTo(x + r, p[1]); g.arc(x, p[1], r, 0, TAU); } } g.fill(); if (grow >= 1) { const p = jetPt(d, h, L, 1), q = (t * 1.6 + d * 3 + 9) % 1; g.strokeStyle = `rgba(255,255,255,${.7 * (1 - q)})`; g.lineWidth = 3; el(g, p[0], p[1] + 4, 14 + q * 34, 4 + q * 8); g.stroke(); } g.globalAlpha = 1; }
      function drawJets(g, nw, front) { const p = party.t - 1.05; if (p < 0 || wh.up.v < .2) return; const fade = clamp((9.6 - party.t) / .8, 0, 1); if (fade <= 0) return; const gr = clamp(p / .9, 0, 1), c = party.cols, b = beatHop(); for (let i = 0; i < 10; i++) { const o = i % 2 ? (i + 1) / 2 : -(i / 2 + 1), d = o / 5; if ((Math.abs(d) > .5) !== front) continue; const q = Math.min(c.length - 1, Math.floor((o + 5) / 10.01 * c.length)); drawJet(g, d, (216 - Math.abs(d) * 74 + b * 16) * easeOut(gr * 1.4), 540, c[q], clamp(gr * 1.5 - .1, 0, 1), fade, 8.5); } }
      function drawFountain(g, nw) {
        const p = party.t - 1.05; if (p < 0 || wh.up.v < .2) return; const fade = clamp((9.6 - party.t) / .8, 0, 1); if (fade <= 0) return; const gr = clamp(p / .9, 0, 1), b = beatHop(); drawJets(g, nw, true);
        for (const j of party.jets) drawJet(g, (j.d < 0 ? -.55 : .55) + j.d * .4, j.h, 540, j.c, clamp(j.t * 1.8, 0, 1), fade * clamp((1.8 - j.t) * 2, 0, 1), 13);
        g.globalAlpha = fade; const top = 262 - 150 * easeOut(gr * 1.3) - b * 14; g.fillStyle = lg(g, 690, 0, 738, 0, [0, '#c8f3ff'], [.4, '#ffffff'], [1, '#9fdcf4']); g.beginPath(); g.moveTo(694, 268); g.quadraticCurveTo(706, 210, 697 + Math.sin(t * 9) * 3, top + 14); g.quadraticCurveTo(713, top - 14, 729 + Math.sin(t * 8 + 1) * 3, top + 14); g.quadraticCurveTo(720, 210, 734, 268); g.fill(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 30 + Math.sin(t * 6 + i * 2) * 5; const q = 21 + Math.sin(t * 7 + i) * 3; g.drawImage(foam, 713 + Math.cos(a) * r * 1.5 - q, top + 6 + Math.sin(a) * r * .5 - q, q * 2, q * 2); } g.globalAlpha = 1;
      }
      function drawJelly(g, j, nw) { const c = COL[j.i], s = j.s * (1 + j.pulse * .14), x = j.x + Math.sin(t * .5 + j.ph) * 18, jy = j.y - (party.on ? beatHop() * 12 : 0), sx = 1 + j.pulse * .1 + Math.sin(t * 2 + j.ph) * .03, sy = 1 - j.pulse * .08 - Math.sin(t * 2 + j.ph) * .04; k.glow(g, x, jy - 6, 130 * s * (1 + j.pulse * .3), k.tone(c, .3), .28 + nw * .45 + j.pulse * .3); if (nw > .1 && j.y < 520) { const ry = HZ + 40 + (520 - j.y) * .28; g.save(); g.translate(x, ry); g.scale(.42, 1.5); k.glow(g, 0, 0, 76 * s, k.tone(c, .2), nw * (.3 + j.pulse * .4)); g.restore(); } g.save(); g.translate(x, jy); g.scale(s, s); g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const X = -40 + i * 20, w = Math.sin(t * 2.2 + i * .9 + j.ph) * 8, L = i % 2 ? 62 : 46; g.strokeStyle = k.alpha(k.tone(c, i % 2 ? .5 : .15), .75); g.lineWidth = i % 2 ? 6 : 9; g.beginPath(); g.moveTo(X * sx, 8); g.bezierCurveTo(X + w, 8 + L * .35, X - w, 8 + L * .7, X + w * .8, 8 + L); g.stroke(); } g.scale(sx, sy); g.drawImage(jellyImg[j.i], -80, -84, 160, 120); g.restore(); }
      function drawFish(g, f) { const u = f.t / f.T, x = f.x + f.d * f.w * u, y = f.y - 4 * f.h * u * (1 - u), a = Math.atan2(-4 * f.h * (1 - 2 * u), f.w); g.save(); g.translate(x, y); g.scale(f.d, 1); g.rotate(a); g.fillStyle = lg(g, 0, -14, 0, 14, [0, k.tone(f.c, .5)], [.5, f.c], [1, k.tone(f.c, -.2)]); g.beginPath(); g.moveTo(26, 0); g.quadraticCurveTo(6, -20, -18, -2); g.lineTo(-34, -13); g.quadraticCurveTo(-29, 0, -34, 13); g.lineTo(-18, 3); g.quadraticCurveTo(6, 19, 26, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(2, -3); g.quadraticCurveTo(-6, -20, -18, -16); g.quadraticCurveTo(-10, -8, -8, -2); g.fill(); elf(g, 14, -3, 3, 3.4, '#3a2a3a'); elf(g, 13, -4.4, 1.2, 1.2, '#fff'); g.restore(); }
      const DRAW = [turtle, octopus, starfish, crab, otter, seahorse, puffer], GUEST = { penguin: 1, bear: 1, duck: 1, frog: 1, bunny: 1 };
      function drawMember(g, m, behind) {
        const u = m.u, b = u < .5; if (b !== behind) return; const i = m.i, x = MX[i], fy = footY(i), py = BACK + 76 + Math.sin(t * 1.3 + i) * 4, y = (u <= 0 ? py : u >= 1 ? fy : lerp(py, fy, u) - Math.sin(PI * u) * 150) - m.z - (u >= 1 ? groove * beatHop() * 7 : 0);
        if (u >= 1) k.shadow(g, x + 6, fy + 2, 64 * (1 - m.z * .002), 13, .4); const lx = clamp((look.x - x) / 420, -1, 1), ly = clamp((look.y - y + 90) / 420, -.6, 1), sleepy = !party.on && quiet > 26 && u <= 0 && i % 2 === 0;
        g.save(); g.translate(x, y); const sq = clamp(m.sq.v, -.3, .3), z = m.big.v * 1.06; g.scale(z * (1 - sq * .6), z * (1 + sq)); g.rotate(u > 0 && u < 1 ? Math.sin(u * PI) * (x < 683 ? .22 : -.22) : Math.sin(phase * PI / 2 + i) * .03 * groove);
        const o = { t: t + i * 1.7, hit: m.hit, side: m.side, hot: m.hot, joy: m.joy, lx, ly, blink: (t + i * .9) % 3.9 < .13, sleep: sleepy, ins: easeBack(m.ins) * (m.ins > 0 ? 1 : 0), band: i === 3 ? COL[3] : null }; if (m.kind === 'violet') o.color = '#b48bf6'; if (m.kind === 'sky') o.color = '#58bdf0'; if (GUEST[m.kind]) guest(g, k, o, m.kind, i); else DRAW[i](g, k, o); g.restore();
      }
      function drawPoro(g) { const x = 683, y = rimY(683) - 40 - poro.z, live = groove > .05 || party.on, sw = Math.sin(phase * PI / 2), joy = clamp(poro.joy, 0, 1), pose = Math.max(joy, live ? .32 + sw * .2 : 0); k.shadow(g, x + 2, rimY(683) - 36, 42, 9, .35); const lx = clamp((look.x - x) / 420, -1, 1); g.save(); k.buddy(g, { x, y, s: 1.12, joy: pose, lookX: lx, lookY: party.on && party.t > .9 ? -1 : .5, blink: (t + .7) % 4.1 < .13, step: live ? sw : 0, tilt: live ? sw * .05 : 0, t }); const arm = 1.05 - pose * 1.9 + Math.sin(t * 9) * pose * .18; g.translate(x, y); g.scale(1.12, 1.12); g.rotate(live ? sw * .05 : 0); g.translate(33, -40); g.rotate(arm); line(g, '#fff6e2', 4.4, 18, 0, 46, -20 - sw * 8); elf(g, 18, 0, 5.4, 5.4, '#f2624c'); k.starPath(g, 47, -21 - sw * 8, 8, t); g.fillStyle = '#ffe27a'; g.fill(); g.restore(); }
      function drawPearls(g, nw) {
        for (let i = 0; i < BAR; i++) { const p = pearl[i], x = pearlX(i), y = pearlY(i) - 5, L = notes.filter(n => n.step === i && n.k >= 1), r = 15.5 + p.pop * 5; if (!L.length) { g.fillStyle = rg(g, x - 5, y - 6, 1, x, y, 15, [0, '#ffffff'], [.6, '#f6e8ee'], [1, '#cdb4d2']); g.beginPath(); g.arc(x, y - p.tick * 3, 13 + p.tick * 2, 0, TAU); g.fill(); continue; }
          L.forEach((n, j) => { const c = COL[n.i], Y = y - j * 23 - p.pop * (9 + j * 5), a = 1 - Math.max(0, n.loops - n.max + 2) * .28, q = r * (j ? .78 : 1) * (1 + n.lvl * .1); k.glow(g, x, Y, q * (2.6 + p.pop * 1.6), k.tone(c, .25), (.4 + nw * .4 + p.pop * .4) * a, nw > .4 || p.pop > .1); g.globalAlpha = .35 + a * .65; k.ball(g, x, Y, q, c, { shine: .8 }); g.globalAlpha = 1; }); }
      }
      function drawKid(g) { const f = phase % BAR; for (const o of [0, -BAR]) { const q = f + o, x = pearlX(0) + q * 78; if (x < -70 || x > 1436) continue; const h = (f / 2) % 1, y = rimY(x) - 5 - Math.sin(PI * h) * 42; k.shadow(g, x, rimY(x) - 2, 20 * (1 - Math.sin(PI * h) * .3), 5, .32); g.save(); g.translate(x, y); g.scale(.4 * (1 + Math.max(0, .12 - h) * 1.6), .4 * (1 - Math.max(0, .12 - h) * 2)); crab(g, k, { t, hit: 0, joy: groove > .3 ? 1 : 0, lx: 1, ly: 0, arm: Math.sin(PI * h), step: h, ins: 0, color: '#ff7a56' }); g.restore(); } }
      function drawShell(g, s, nw) {
        const i = s.i, c = COL[i], day = nw < .45, tr = Math.sin(t * 46) * s.trem * 2.6; k.shadow(g, s.x + 10, s.y + 1, s.w * (.6 - s.z * .0012), s.w * .13, .46 - Math.min(.2, s.z * .002)); if (s.glow > .02) k.glow(g, s.x, s.y - s.h * .5 - s.z, s.w * (.86 + s.glow * .2), day ? k.tone(c, .55) : k.tone(c, .2), s.glow * (day ? .85 : .75), !day); if (nw > .1) k.glow(g, s.x, s.y - s.h * .45, s.w * .85, c, nw * .3);
        g.save(); g.translate(s.x + tr + (i === 4 ? s.rot.v * 60 : 0), s.y - s.z); const q = clamp(s.sq.v, -.3, .3); if (i === 6 && s.spin > 0) { g.translate(0, -58); g.rotate(-smooth(1 - s.spin) * TAU); g.translate(0, 58); } g.rotate(clamp(s.rot.v, -.5, .5) * (i === 1 ? .4 : 1)); g.scale((1 - q * .62) * (1 + s.glow * .05), (1 + q) * (1 + s.glow * .05));
        if (s.box) g.drawImage(img[i], s.box[0], s.box[1], s.box[2], s.box[3]);
        const gl = Math.max(s.glow, s.open.v * .6);
        if (i === 1) { // しゃこ貝: 口がひらいて真珠が見える
          const o = clamp(s.open.v, 0, 1.15) + .1, y = -92, uy = y - o * 48; g.save(); g.translate(0, uy); g.scale(1, 1 - o * .14); g.drawImage(clamUp, -120, -94, 240, 120); g.restore();
          g.fillStyle = lg(g, 0, uy, 0, y + 16, [0, '#5b1f4c'], [1, '#a23a5e']); g.beginPath(); g.moveTo(-98, y + 6); g.quadraticCurveTo(-90, uy + 6, -60, uy + 4); g.lineTo(60, uy + 4); g.quadraticCurveTo(90, uy + 6, 98, y + 6); g.quadraticCurveTo(0, y + 34, -98, y + 6); g.fill();
          g.fillStyle = lg(g, 0, y - 18, 0, y + 20, [0, '#7df0e0'], [.5, '#27b9c4'], [1, '#2a78c4']); g.beginPath(); g.moveTo(-94, y + 14); for (let j = 0; j <= 30; j++) { const u = j / 30; g.lineTo(-90 + u * 180, y - 4 - o * 12 * Math.sin(PI * u) + Math.cos(u * PI * 10 + t * 2) * (4 + o * 3)); } g.lineTo(94, y + 14); g.quadraticCurveTo(0, y + 40, -94, y + 14); g.fill(); g.fillStyle = 'rgba(214,255,246,.85)'; g.beginPath(); for (let j = 0; j < 9; j++) { const u = (j + .5) / 9, x = -84 + u * 168, yy = y + 5 - o * 10 * Math.sin(PI * u); g.moveTo(x + 3.4, yy); g.arc(x, yy, 3.4, 0, TAU); } g.fill();
          const py = y - 8 - o * 13; k.glow(g, 0, py, 40 + gl * 26, '#fff3d6', .35 + gl * .5, false); g.fillStyle = rg(g, -6, py - 7, 1, 0, py, 18, [0, '#ffffff'], [.5, '#ffeef0'], [1, '#d6a9c8']); g.beginPath(); g.arc(0, py, 15.5, 0, TAU); g.fill(); g.drawImage(clamLo, -120, y - 26, 240, 130);
        } else if (i === 3) { // はまぐり: かちかち
          const o = s.clap > 0 ? Math.abs(Math.sin((.4 - s.clap) / .4 * TAU)) * .62 : clamp(s.open.v, 0, 1) * .34, hx = -78, hy = -58; g.save(); g.translate(hx, hy); g.rotate(.06); g.drawImage(hama[0], -14, -14, 176, 110); g.fillStyle = lg(g, 0, -10, 0, 18, [0, '#fff8f0'], [1, '#ffc9c0']); g.beginPath(); g.ellipse(74, 3, 74, 17 * (.3 + o), 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(214,96,120,.55)'; el(g, 78, 4, 46, 9 * (.3 + o)); g.fill(); g.restore(); g.save(); g.translate(hx, hy); g.rotate(-.04 - o); g.drawImage(hama[1], -14, -92, 176, 110); g.restore(); elf(g, hx + 2, hy + 2, 9, 11, '#1f8f78'); elf(g, hx, hy - 1, 4, 5, 'rgba(255,255,255,.5)');
        } else if (gl > .03) { const G = { 0: [64, -118, 46], 4: [58, -52, 30], 5: [22, -20, 24], 6: [40, -30, 24] }[i]; if (G) k.glow(g, G[0], G[1], G[2] * (1.2 + gl), '#fff0c0', gl * .95); }
        if (i === 2 && s.shim > 0) { const u = 1 - s.shim; g.lineCap = 'round'; for (let j = 0; j < 11; j++) { const q = clamp(1 - Math.abs(j - u * 13 + 1) / 2.4, 0, 1), a = -PI / 2 - 1.13 + 2.26 * (j + .5) / 11, R = 134 - Math.pow(Math.abs(j - 5) / 5, 3) * 22; if (q <= 0) continue; for (const [w, o] of [[13, .32], [6, .7]]) { g.strokeStyle = `rgba(255,252,226,${q * o})`; g.lineWidth = w; g.beginPath(); g.moveTo(Math.cos(a) * 58, -22 + Math.sin(a) * 58); g.lineTo(Math.cos(a) * R, -22 + Math.sin(a) * R); g.stroke(); } } }
        g.restore();
      }
      function drawRings(g, nw) { for (const r of rings) { const a = clamp(1 - r.t / 1.15, 0, 1); for (let j = 0; j < r.n; j++) { const q = r.t * 520 - j * r.gap + 14; if (q < 6) continue; const f = a * a * r.a * (1 - j / (r.n + 1) * .5) * clamp(1.3 - q / 620, 0, 1); if (f < .02) continue; g.strokeStyle = k.alpha(k.tone(r.c, .2), f * .3); g.lineWidth = r.lw * 2.8 + 4; g.beginPath(); g.arc(r.x, r.y, q, 0, TAU); g.stroke(); g.strokeStyle = k.alpha(k.tone(r.c, .2), f); g.lineWidth = r.lw * (.55 + a * .55); g.beginPath(); g.arc(r.x, r.y, q, 0, TAU); g.stroke(); g.strokeStyle = `rgba(255,255,255,${f * .75})`; g.lineWidth = r.lw * .3; g.beginPath(); g.arc(r.x, r.y, q - r.lw * .18, 0, TAU); g.stroke(); } } }
      function drawBubbles(g) { for (const b of bubbles) { const a = clamp((b.life - b.t) * 5, 0, 1) * clamp(b.t * 12, 0, 1), r = b.r * (1 + Math.sin(b.t * 6 + b.ph) * .04); g.globalAlpha = a; g.fillStyle = rg(g, b.x - r * .2, b.y - r * .2, r * .2, b.x, b.y, r, [0, 'rgba(255,255,255,.06)'], [.7, k.alpha(k.tone(b.c, .4), .3)], [1, k.alpha(k.tone(b.c, .2), .85)]); g.beginPath(); g.arc(b.x, b.y, r, 0, TAU); g.fill(); elf(g, b.x - r * .38, b.y - r * .42, r * .24, r * .15, 'rgba(255,255,255,.95)', -.7); } g.globalAlpha = 1; }
      function drawFrontWater(g, tv, nw) {
        const lap = Math.sin(t * .72) * 11 + Math.sin(t * .31 + 1) * 6, Y = x => 988 + lap + Math.sin(x * .009 + t * .5) * 9 + Math.sin(x * .027 - t * .9) * 4 + 12 * (1 - Math.pow((x - 683) / 760, 2)); const path = d => { g.beginPath(); g.moveTo(-240, Y(-240) + d); for (let x = -170; x <= 1580; x += 70) g.quadraticCurveTo(x, Y(x) + d, x + 35, (Y(x) + Y(x + 70)) / 2 + d); g.lineTo(1610, Y(1610) + d); };
        path(-9); g.lineTo(1606, 1084); g.lineTo(-240, 1084); g.fillStyle = 'rgba(150,84,92,.22)'; g.fill(); path(0); g.lineTo(1606, 1084); g.lineTo(-240, 1084); g.fillStyle = lg(g, 0, 968, 0, 1070, [0, 'rgba(150,236,220,.55)'], [.4, 'rgba(48,178,172,.78)'], [1, 'rgba(14,116,128,.94)']); g.fill();
        g.lineJoin = g.lineCap = 'round'; path(1); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 6; g.stroke(); path(15 + Math.sin(t) * 3); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); for (let i = 0; i < 26; i++) { const x = (i * 71.3) % 1500 - 60, q = 2 + (i % 4) * 1.3; g.moveTo(x + q, Y(x) + 8); g.arc(x, Y(x) + 6 + (i % 3) * 5, q, 0, TAU); } g.fill();
      }
      function drawGrass(g) { for (const [x0, n, d] of [[-26, 6, 1], [1392, 6, -1]]) for (let i = 0; i < n; i++) { const x = x0 + d * i * 15, L = 150 - i * 15 + (i % 2) * 26, w = Math.sin(t * 1.1 + i * .7) * 16 + S[d > 0 ? 0 : 6].trem * 10; g.fillStyle = ['#2f9c80', '#48b98a', '#247f78'][i % 3]; g.beginPath(); g.moveTo(x - 8, 1090); g.quadraticCurveTo(x - 10, 1090 - L * .6, x + w + d * 14, 1090 - L); g.quadraticCurveTo(x + 14, 1090 - L * .5, x + 9, 1090); g.fill(); } }

      function draw(g, view) {
        const tv = todv(), a = Math.floor(tv) % 5, f = tv - Math.floor(tv), nw = nightW(tv), pOn = party.on && party.t > .9 ? smooth((party.t - .9) / .7) * clamp((10.4 - party.t) / .9, 0, 1) : 0, pn = cyc % 3;
        g.drawImage(sky[a], -240, -60, 1846, 760); if (f > .004) { g.globalAlpha = f; g.drawImage(sky[(a + 1) % 5], -240, -60, 1846, 760); g.globalAlpha = 1; }
        if (nw > .2) for (let i = 0; i < 16; i++) { const x = (i * 211) % 1366, y = 20 + (i * 67) % 210, q = Math.pow(.5 + .5 * Math.sin(t * (1 + i % 3 * .5) + i * 1.9), 3); if (q > .1) { g.fillStyle = `rgba(255,252,228,${nw * q})`; k.starPath(g, x, y, 5 + (i % 3) * 2.4, 0, 4, .24); g.fill(); } }
        if (pOn > 0) { g.save(); g.translate(713, 300); g.rotate(t * .07); g.globalAlpha = pOn * (.5 + beatHop() * .14); if (nw > .3) g.globalCompositeOperation = 'lighter'; g.drawImage(rays, -760, -760, 1520, 1520); g.restore(); }
        if (pOn > 0 && pn === 2) { g.lineWidth = 15; ['#ff7f7a', '#ffb05e', '#ffe272', '#8fe08a', '#74c4f7', '#a596f4', '#f59ad0'].forEach((c, i) => { g.strokeStyle = k.alpha(c, .62 * pOn); g.beginPath(); const e = PI * smooth((party.t - 1.4) / 1.6); g.arc(683, 560, 560 - i * 14, PI, PI + e); g.stroke(); }); }
        gulls.forEach((q, i) => { const x = (((t * (26 + i * 7) + i * 520) % 1700) - 160) + q.dx.v, y = 110 + i * 52 + Math.sin(t * .6 + q.ph) * 16 + q.dy.v; if (nw < .95) { g.globalAlpha = 1 - nw * .8; drawGull(g, x, y, .62 + i * .12, Math.sin(t * (2.2 + q.flap * 9) + q.ph) * (.3 + q.flap * .6), 1); g.globalAlpha = 1; } });
        drawYacht(g); drawSea(g, tv, nw);
        for (const j of jelly) if (j.y < 640) drawJelly(g, j, nw);
        if (party.on) drawJets(g, nw, false); drawWhale(g); if (party.on) { if (pn === 1) drawBaby(g); drawFountain(g, nw); if (pn === 2) drawDolphins(g); } else if (wh.blow > 0) { const q = 1 - wh.blow / .7, y = wh.y - 262 * wh.s * wh.up.v; g.fillStyle = `rgba(255,255,255,${1 - q})`; for (const d of [-1, 0, 1]) { g.beginPath(); g.arc(690 + d * q * 26, y - 40 * Math.sin(q * PI * .8) + Math.abs(d) * 8, 9 - q * 3, 0, TAU); g.fill(); } }
        for (const q of fish) drawFish(g, q);
        for (const m of M) drawMember(g, m, true);
        // 岩のふちに寄せる白波
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); for (let x = -240; x <= 1606; x += 42) { const y = 588 + Math.sin(x * .02 + t * 1.2) * 3.4 - 5 * Math.max(0, Math.sin(x * .006 - t * .8)); x === -240 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
        g.drawImage(stage, -240, 540, 1846, 544);
        if (nw > .02) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lg(g, 0, 540, 0, 1060, [0, '#ffffff'], [.09, tint(tv, 0)], [1, tint(tv, 1)]); g.fillRect(view.x, 540, view.w, view.y + view.h - 540); g.restore(); }
        if (nw > .08) for (const m of M) if (m.u >= 1 && m.hit > .02) k.glow(g, MX[m.i], footY(m.i) - 62, 124, COL[m.i], m.hit * nw * .85); for (const m of M) if (m.u >= .5) drawMember(g, m, false); drawPoro(g);
        if (nw > .02) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lg(g, 0, 470, 0, 700, [0, '#ffffff'], [.6, k.mix('#ffffff', tint(tv, 0), .36)], [1, '#ffffff']); g.fillRect(view.x, 470, view.w, 230); g.restore(); }
        drawPearls(g, nw); drawKid(g); for (const s of S) drawShell(g, s, nw);
        for (const o of orbs) { const u = smooth(o.t), x = lerp(o.x, pearlX(o.st), u), y = lerp(o.y, pearlY(o.st) - 5, u) - Math.sin(PI * u) * 90; k.glow(g, x, y, 44, k.tone(o.c, .3), .9, nw > .4); k.ball(g, x, y, 13, o.c, { shine: .9 }); }
        drawGrass(g); g.drawImage(cornerL, -140, 774, 300, 260); g.drawImage(cornerR, 1214, 782, 300, 260); drawFrontWater(g, tv, nw);
        if (nw > .02) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lg(g, 0, 890, 0, 1000, [0, '#ffffff'], [1, k.mix('#ffffff', tint(tv, 1), .6)]); g.fillRect(view.x, 890, view.w, view.y + view.h - 890); g.restore(); }
        drawRings(g, nw); drawBubbles(g); motes.draw(g);
      }
      function drawBaby(g) { const u = clamp((party.t - 2.2) / .9, 0, 1) * clamp((9.4 - party.t) / .8, 0, 1); if (u <= 0) return; const s = .36, x = 1070, y = 508; g.save(); g.beginPath(); g.rect(x - 200, 200, 400, y - 200 + Math.sin(t * 2.6) * 3); g.clip(); g.translate(x, y + (1 - easeBack(u)) * 100 - beatHop() * 10); g.scale(s, s); whale(g, k, { t: t + 1, eye: 1, open: .3 * beatHop(), joy: 1, palm: null, tail: 1, fin: 1 }); g.restore(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 4; el(g, x, y, 96, 9); g.stroke(); if (u >= 1) for (const d of [-1, 1]) { g.strokeStyle = 'rgba(206,244,255,.95)'; g.lineWidth = 7; g.lineCap = 'round'; const h = 46 + beatHop() * 18; g.beginPath(); g.moveTo(x, y - 92); g.quadraticCurveTo(x + d * 6, y - 92 - h, x + d * 34, y - 100 - h * .3); g.stroke(); } }
      function drawDolphins(g) { const p = party.t - 1.6; if (p < 0 || party.t > 10) return; for (const [x0, d, o, c] of [[60, 1, 0, '#58b7e6'], [1300, -1, .5, '#7aa6f0'], [230, 1, 1.05, '#69c9d6'], [1130, -1, 1.55, '#58b7e6']]) { const q = (p - o) % 2.1, T = 1.15; if (p < o || q > T) continue; const u = q / T, x = x0 + d * 250 * u, y = 560 - 4 * 190 * u * (1 - u), a = Math.atan2(-4 * 190 * (1 - 2 * u), 250); g.save(); g.translate(x, y); g.scale(d * .82, .82); g.rotate(a); dolphin(g, k, c); g.restore(); if (u < .16 || u > .84) { g.fillStyle = 'rgba(255,255,255,.8)'; const X = u < .5 ? x0 : x0 + d * 250; for (let j = 0; j < 6; j++) { const v = u < .5 ? u / .16 : (u - .84) / .16; g.beginPath(); g.arc(X + (j - 2.5) * 13 * (1 + v), 566 - Math.sin(PI * v) * (22 + (j % 3) * 12), 6 - v * 3, 0, TAU); g.fill(); } } } }

      /* ================= さわる ================= */
      const shellAt = (x, y) => { let best = -1, bd = 1; for (const s of S) { const d = Math.hypot((x - s.x) / (s.w * .72), (y - (s.y - s.h * .5)) / (s.h * .5 + 62)); if (d < bd) { bd = d; best = s.i; } } return best; };
      function touchElse(x, y) {
        for (const m of M) if (Math.abs(x - MX[m.i]) < 66 && y > 480 && y < rimY(x) + 6) { callUp(m.i, 6); if (m.u >= 1) { strike(m.i, 1, m.heat); voice(m.i, .1); } m.joy = 1; m.sq.kick(4); motes.add({ x, y, r: 46, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        if (Math.abs(x - 683) < 60 && y > 470 && y < rimY(x) + 6) { poro.vz = 420; poro.joy = 1; sfx.fx('giggle', { vol: .7 }); motes.add({ x, y, r: 46, kind: 'ring', color: '#ffffff', life: .4 }); return; }
        if (y > rimY(x) - 6) { const i = clamp(Math.round((x - 98) / 78), 0, 15); pearl[i].pop = 1; pearl[i].tick = 1; const L = notes.filter(n => n.step === i); if (L.length) for (const n of L) voice(n.i, .1); else sfx.fx('tick', { deg: i / 3 }); motes.add({ x, y, r: 40, kind: 'ring', color: '#fff3d0', life: .4 }); bubble(x, y, 11, '#9fe6e0', 0, -90); return; }
        if (Math.abs(x - 683) < (wh.s > .9 ? 250 : 120) && y > wh.y - 262 * wh.s * Math.max(.3, wh.up.v) - 60 && y < wh.y + 30) { wh.blow = .7; wh.joy = 1; wh.eye = 1; wh.up.kick(1.6); wh.open.kick(6); sfx.tone({ f: 170, to: 260, dur: .5, attack: .06, vol: .12 }); sfx.fx('drop', { vol: .6 }); motes.add({ x, y, r: 60, kind: 'ring', color: '#ffffff', life: .5 }); splash(690, wh.y - 200 * wh.s, 8, .7); return; }
        if (y > HZ + 6) { motes.add({ x, y, r: 60, kind: 'ring', color: '#eafffb', life: .6 }); splash(x, y, 9, .8); jumpFish(clamp(x, 60, W - 60), clamp(y + 10, 400, 575)); sfx.fx('splash', { vol: .45 }); return; }
        let g = gulls[0], bd = 1e9; gulls.forEach((q, i) => { const gx = (((t * (26 + i * 7) + i * 520) % 1700) - 160) + q.dx.v, d = Math.abs(gx - x); if (d < bd) { bd = d; g = q; q.gx = gx; q.gy = 110 + i * 52 + q.dy.v; } }); g.dx.to += clamp(x - g.gx, -260, 260); g.dy.to += clamp(y - g.gy, -90, 90); g.flap = 1; motes.add({ x, y, r: 54, kind: 'ring', color: '#ffffff', life: .5 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .4; motes.add({ x, y, vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, r: 9, kind: 'spark', color: '#fff0b4', life: .6 }); } sfx.note('bell', 5 + Math.floor(clamp(1 - y / HZ, 0, 1) * 5), { vol: .05 });
      }
      let trail = 0;
      return {
        update, draw,
        down(p) { held = true; opEnergy = 0; slideAbs = null; look.x = p.x; look.y = p.y; lastShell = shellAt(p.x, p.y); if (lastShell >= 0) hit(lastShell, p.x, false, 0); else touchElse(p.x, p.y); },
        move(p) {
          look.x = p.x; look.y = p.y; const d = Math.hypot(p.x - p.px, p.y - p.py), n = Math.max(1, Math.ceil(d / 24)); trail += d; if (trail > 26) { trail = 0; motes.add({ x: p.x, y: p.y, r: 10, kind: 'spark', color: lastShell >= 0 ? COL[lastShell] : '#fff3c0', life: .5, vy: -20 }); }
          for (let i = 1; i <= n; i++) { const x = lerp(p.px, p.x, i / n), y = lerp(p.py, p.y, i / n), s = shellAt(x, y); if (s !== lastShell) { lastShell = s; if (s >= 0) hit(s, lerp(p.px, S[s].x, .4), true, Math.hypot(p.vx, p.vy)); } }
        },
        up() { held = false; lastShell = -1; slideAbs = null; },
        hint() {
          const c = i => [S[i].x, S[i].y - S[i].h * .48]; if (taps % 9 === 5 && !party.on) return { path: [c(0), c(2), c(4), c(6)], ms: 1700 };
          const order = [3, 0, 6, 1, 4, 2, 5], used = new Set(notes.map(n => n.i)), i = order.find(q => !used.has(q)); return { path: [c(i === undefined ? order[taps % 7] : i)], ms: 130 };
        },
        state() { return { t: +t.toFixed(2), step: Math.floor(phase) % BAR, notes: notes.map(n => n.i * 100 + n.step), full: +full.toFixed(3), cyc, party: party.on ? +party.t.toFixed(1) : 0, up: M.map(m => m.u >= 1 ? 1 : 0).join(''), heat: +Math.max(...M.map(m => m.heat)).toFixed(2), jelly: jelly.length, taps, held }; },
      };
    },
    /* ---- おうちの小窓 ---- */
    thumb(g, t, k) {
      g.fillStyle = lg(g, 0, 0, 0, 104, [0, '#69b9d2'], [.5, '#ffe0b4'], [1, '#ff9a84']); g.fillRect(0, 0, 300, 104); k.glow(g, 226, 84, 90, '#ffd98a', .9, false); elf(g, 226, 84, 24, 24, '#fff4c8'); g.fillStyle = lg(g, 0, 100, 0, 160, [0, '#8fd6c4'], [1, '#1f9a98']); g.fillRect(0, 100, 300, 70); for (let i = 0; i < 5; i++) line(g, 'rgba(255,248,214,.8)', 3, 210 + Math.sin(t * 2 + i) * 6 - i * 5, 108 + i * 8, 238 + Math.sin(t * 2 + i) * 6 + i * 3, 108 + i * 8);
      g.fillStyle = lg(g, 0, 150, 0, 210, [0, '#ffd7ac'], [1, '#e59c84']); g.beginPath(); g.moveTo(0, 160); g.quadraticCurveTo(150, 136, 300, 160); g.lineTo(300, 210); g.lineTo(0, 210); g.fill();
      const b = (t * 1.25) % 1, hop = Math.sin(PI * Math.min(1, b * 2)) * (b < .5 ? 13 : 0), sq = b > .5 && b < .66 ? .1 : 0; for (let i = 0; i < 3; i++) { const u = (t * .62 + i / 3) % 1; g.strokeStyle = `rgba(255,255,255,${(1 - u) * .95})`; g.lineWidth = 7 * (1 - u) + 1.5; g.beginPath(); g.arc(134, 128 - hop, 22 + u * 96, 0, TAU); g.stroke(); }
      k.shadow(g, 98, 188, 78, 13, .42); g.save(); g.translate(86, 172 - hop); g.scale(1.06 * (1 + sq), 1.06 * (1 - sq)); miniShell(g, k); g.restore();
      const l = Math.sin(t * 5), C = '#ff5a48'; k.shadow(g, 232, 198, 46, 8, .36); g.save(); g.translate(230, 198); g.scale(.72, .72); for (const d of [-1, 1]) { line(g, '#c93f44', 8, d * 30, -24, d * 56, -26, d * 50, -2); line(g, C, 12, d * 34, -40, d * 62, -44, d * 60, -76 - d * l * 9); claw(g, k, d * 60, -82 - d * l * 9, d * .15, .3 + l * .2 * d, C, 1.12); } g.fillStyle = rg(g, -14, -56, 4, 0, -36, 54, [0, '#ffb09a'], [.5, C], [1, '#c23a4e']); el(g, 0, -36, 46, 30); g.fill(); for (const d of [-1, 1]) { elf(g, d * 15, -70, 12.5, 13, '#fff'); elf(g, d * 15 - 2, -69, 6.4, 7.6, '#43262f'); } g.fillStyle = '#8f2438'; g.beginPath(); g.arc(0, -36, 10, 0, PI); g.fill(); g.restore();
    },
    /* ---- おみやげ: 大きな巻き貝と音の輪 ---- */
    gift(g, t, k) {
      for (let i = 0; i < 2; i++) { const u = (t * .5 + i / 2) % 1; g.strokeStyle = `rgba(255,250,226,${(1 - u) * .95})`; g.lineWidth = 6 * (1 - u) + 1; g.beginPath(); g.arc(20, -50, 14 + u * 20, -1.7, .7); g.stroke(); }
      g.save(); g.translate(-4, -17); g.rotate(Math.sin(t * 2) * .04); g.scale(.62, .66); miniShell(g, k); g.restore();
    },
  });
})();
