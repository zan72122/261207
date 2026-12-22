// でんきの町: 端子から端子へ線をひくと、電気が流れて町が動き出す。
(() => {
  const TAU = Math.PI * 2, W = 1366, H = 1024;
  /* ---------- 色と形の小道具 ---------- */
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const h2 = v => ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2);
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + h2(p[0] + (q[0] - p[0]) * t) + h2(p[1] + (q[1] - p[1]) * t) + h2(p[2] + (q[2] - p[2]) * t); };
  const rgba = (h, a) => { const p = rgb(h); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
  const hi = (c, t = .35) => mix(c, '#fffaf0', t), lo = (c, t = .3) => mix(c, '#2c3a52', t);
  function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function lin(g, x0, y0, x1, y1, ...s) { const q = g.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < s.length; i += 2) q.addColorStop(s[i], s[i + 1]); return q; }
  function rad(g, x, y, r0, r1, ...s) { const q = g.createRadialGradient(x, y, r0, x, y, r1); for (let i = 0; i < s.length; i += 2) q.addColorStop(s[i], s[i + 1]); return q; }
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const oval = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); };
  // 角の丸い積み木。左上から光
  function box(g, x, y, w, h, r, c) {
    g.fillStyle = lin(g, x, 0, x + w, 0, 0, hi(c, .18), .22, hi(c, .3), .6, c, 1, lo(c, .24)); rr(g, x, y, w, h, r); g.fill();
    g.save(); g.clip(); g.fillStyle = lin(g, 0, y, 0, y + h, 0, 'rgba(255,255,240,.34)', .12, 'rgba(255,255,240,0)', .8, 'rgba(30,40,70,0)', 1, 'rgba(30,40,70,.22)'); g.fillRect(x, y, w, h); g.restore();
  }
  function ball(g, x, y, r, c) { g.fillStyle = rad(g, x - r * .3, y - r * .35, r * .1, r * 1.35, 0, hi(c, .65), .35, hi(c, .12), 1, lo(c, .38)); dot(g, x, y, r); }
  function pane(g, x, y, w, h, r, c, lit) {
    box(g, x - 7, y - 7, w + 14, h + 15, r + 5, c('#fff0c9'));
    g.fillStyle = lit ? rad(g, x + w * .5, y + h * .6, 2, Math.max(w, h) * .85, 0, '#fffbe0', .5, '#ffe27a', 1, '#ffb63c') : lin(g, x, y, x + w, y + h, 0, '#8399ab', .5, '#5b7186', 1, '#4a5f74');
    rr(g, x, y, w, h, r); g.fill();
    g.save(); g.clip(); g.fillStyle = lit ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.2)'; g.beginPath(); g.moveTo(x + w * .1, y + h); g.lineTo(x + w * .55, y); g.lineTo(x + w * .82, y); g.lineTo(x + w * .37, y + h); g.fill(); g.restore();
    g.fillStyle = c('#fff0c9'); g.fillRect(x + w / 2 - 2, y, 4, h); g.fillRect(x, y + h / 2 - 2, w, 4);
  }

  /* ---------- 建物（原点は足もと中央。lit=灯った姿 / 灯る前は青灰色にくすむ） ---------- */
  function plinth(g, c, y = 0) {
    const a = c('#5f788d'), b = c('#f6c927');
    g.fillStyle = lin(g, -120, 0, 120, 0, 0, hi(a, .25), .4, a, 1, lo(a, .4));
    g.beginPath(); g.ellipse(0, y - 2, 120, 34, 0, 0, Math.PI); g.lineTo(-120, y - 14); g.lineTo(120, y - 14); g.fill();
    g.beginPath(); g.ellipse(0, y - 2, 120, 34, 0, 0, Math.PI); g.lineTo(-120, y - 6); g.ellipse(0, y - 8, 120, 34, 0, Math.PI, 0, true); g.closePath();
    g.fillStyle = lin(g, -120, 0, 120, 0, 0, hi(b, .3), .5, b, 1, lo(b, .3)); g.fill();
    g.fillStyle = lin(g, -110, -40, 90, 20, 0, hi(a, .5), .6, hi(a, .16), 1, a); oval(g, 0, y - 14, 120, 34);
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = 2; g.beginPath(); g.ellipse(0, y - 14, 117, 32, 0, Math.PI * .9, Math.PI * 1.6); g.stroke();
  }
  const foot = (g, x, y, w) => { g.save(); g.translate(x, y); g.scale(1, .16); g.fillStyle = rad(g, 0, 0, w * .2, w, 0, 'rgba(30,42,66,.5)', 1, 'rgba(30,42,66,0)'); dot(g, 0, 0, w); g.restore(); };

  function pHouse(g, c, lit) {
    plinth(g, c); foot(g, 12, -10, 118);
    box(g, 42, -232, 32, 70, 5, c('#e58a62')); box(g, 36, -240, 44, 15, 6, c('#c96f4d'));
    box(g, -88, -136, 176, 128, 9, c('#f8cd3d'));
    g.fillStyle = 'rgba(120,80,20,.13)'; for (const y of [-112, -88, -64, -40]) g.fillRect(-86, y, 172, 2.5);
    g.fillStyle = lin(g, 0, -136, 0, -106, 0, 'rgba(60,50,60,.42)', 1, 'rgba(60,50,60,0)'); g.fillRect(-87, -136, 174, 30);
    // 屋根
    const R = c('#5c7c97');
    g.beginPath(); g.moveTo(-112, -122); g.quadraticCurveTo(-122, -124, -114, -136); g.lineTo(-10, -232); g.quadraticCurveTo(0, -240, 10, -232); g.lineTo(114, -136); g.quadraticCurveTo(122, -124, 112, -122); g.closePath();
    g.fillStyle = lin(g, -90, -220, 100, -110, 0, hi(R, .42), .45, R, 1, lo(R, .35)); g.fill();
    g.save(); g.clip(); for (let r = 0; r < 6; r++) for (let i = -7; i < 8; i++) { const x = i * 24 + (r % 2) * 12, y = -124 - r * 20; g.strokeStyle = 'rgba(28,42,70,.24)'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y - 10, 12, 0, Math.PI); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.arc(x, y - 7, 12, .2, Math.PI - .2); g.stroke(); } g.restore();
    g.fillStyle = c('#fff0c9'); dot(g, 0, -168, 23); g.fillStyle = lit ? rad(g, 0, -166, 1, 18, 0, '#fffbe0', 1, '#ffc247') : '#5b7186'; dot(g, 0, -168, 16); g.fillStyle = c('#fff0c9'); g.fillRect(-2, -184, 4, 32); g.fillRect(-16, -170, 32, 4);
    pane(g, -72, -106, 44, 46, 6, c, lit); pane(g, 28, -106, 44, 46, 6, c, lit);
    box(g, -76, -48, 52, 13, 5, c('#e58a62')); box(g, 24, -48, 52, 13, 5, c('#e58a62'));
    for (const s of [-50, 50]) for (let i = -2; i < 3; i++) { ball(g, s + i * 10, -52 - (i & 1) * 4, 6, c(i & 1 ? '#fff3c4' : '#f59b8a')); }
    box(g, -19, -88, 38, 80, 18, c('#4f6f8b')); g.fillStyle = c('#ffe28a'); dot(g, 11, -44, 3.5);
  }
  function pWheelStand(g, c) {
    plinth(g, c); foot(g, 8, -10, 110);
    const leg = (x0, y0, x1, y1, w, k) => { g.lineCap = 'round'; g.strokeStyle = lo(k, .3); g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = k; g.lineWidth = w * .72; g.beginPath(); g.moveTo(x0 - 1.5, y0); g.lineTo(x1 - 1.5, y1); g.stroke(); g.strokeStyle = hi(k, .55); g.lineWidth = w * .2; g.beginPath(); g.moveTo(x0 - 4, y0); g.lineTo(x1 - 4, y1); g.stroke(); };
    leg(-42, -52, 42, -52, 10, c('#f6c927')); leg(0, -158, -66, -16, 17, c('#5f7f9b')); leg(0, -158, 66, -16, 17, c('#5f7f9b'));
  }
  function pRim(g, c) { // 原点は車輪の中心
    const y = c('#f6c927'), s = c('#fff0c9'); g.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.strokeStyle = lo(s, .25); g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * 94, Math.sin(a) * 94); g.stroke(); g.strokeStyle = s; g.lineWidth = 3.5; g.stroke(); }
    for (const [r, w, k] of [[94, 13, y], [58, 6, s]]) { g.strokeStyle = lo(k, .32); g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); g.strokeStyle = k; g.lineWidth = w * .66; g.stroke(); g.strokeStyle = hi(k, .5); g.lineWidth = w * .2; g.beginPath(); g.arc(0, 0, r + w * .16, 0, TAU); g.stroke(); }
    ball(g, 0, 0, 17, c('#ef7d5c'));
  }
  function pGondola(g, c, col, lit) { // 原点はつり手
    g.strokeStyle = c('#4f6f8b'); g.lineWidth = 3; g.beginPath(); g.moveTo(-13, 24); g.lineTo(0, 0); g.lineTo(13, 24); g.stroke();
    g.fillStyle = lit ? '#fff2b0' : '#5b7186'; g.fillRect(-14, 14, 28, 14);
    const k = c(col); g.fillStyle = lin(g, -18, 0, 18, 0, 0, hi(k, .35), .5, k, 1, lo(k, .3)); g.beginPath(); g.moveTo(-18, 25); g.lineTo(18, 25); g.quadraticCurveTo(18, 45, 0, 45); g.quadraticCurveTo(-18, 45, -18, 25); g.fill();
    g.beginPath(); g.moveTo(-20, 15); g.quadraticCurveTo(0, -3, 20, 15); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-16, 27, 30, 3);
  }
  function pSignal(g, c, lit) {
    plinth(g, c); foot(g, 6, -10, 70); const p = c('#5f7f9b');
    box(g, -30, -30, 60, 20, 8, p); box(g, -11, -86, 22, 62, 6, p);
    g.lineCap = 'round'; for (const s of [-1, 1]) { g.strokeStyle = lo(p, .3); g.lineWidth = 11; g.beginPath(); g.moveTo(0, -256); g.quadraticCurveTo(s * 40, -282, s * 78, -250); g.stroke(); g.strokeStyle = hi(p, .25); g.lineWidth = 4; g.beginPath(); g.moveTo(-1, -259); g.quadraticCurveTo(s * 40 - 1, -284, s * 78 - 2, -253); g.stroke(); }
    for (const s of [-1, 1]) { g.fillStyle = c('#f6c927'); g.beginPath(); g.moveTo(s * 78 - 20, -232); g.quadraticCurveTo(s * 78, -262, s * 78 + 20, -232); g.fill(); g.fillStyle = lit ? rad(g, s * 78, -218, 2, 24, 0, '#fffef0', .5, '#fff0a6', 1, '#ffc94a') : rad(g, s * 78 - 6, -226, 2, 26, 0, '#c6d2da', 1, '#73899b'); dot(g, s * 78, -218, 20); }
    box(g, -46, -262, 92, 186, 24, c('#f6c927')); box(g, -36, -252, 72, 166, 20, c('#4a6078'));
    for (const y of [-224, -169, -114]) { g.fillStyle = 'rgba(20,28,48,.5)'; dot(g, 0, y, 26); g.fillStyle = rad(g, -7, y - 8, 2, 30, 0, '#7c8fa0', 1, '#3b4d63'); dot(g, 0, y, 22); }
  }
  const pHoods = (g, c) => { for (const y of [-224, -169, -114]) { g.strokeStyle = c('#38506a'); g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.arc(0, y + 3, 27, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.arc(0, y + 1, 28, Math.PI * 1.15, Math.PI * 1.6); g.stroke(); } };
  function pFanStand(g, c) {
    plinth(g, c); foot(g, 6, -10, 84); const p = c('#5f7f9b');
    box(g, -13, -86, 26, 72, 8, p); g.fillStyle = lin(g, -52, 0, 52, 0, 0, hi(p, .4), .5, p, 1, lo(p, .3)); g.beginPath(); g.ellipse(0, -18, 54, 17, 0, 0, TAU); g.fill();
    for (let i = -1; i < 2; i++) ball(g, i * 22, -20, 7, c(['#ef7d5c', '#f6c927', '#74c2a8'][i + 1]));
    g.fillStyle = rad(g, -20, -178, 10, 104, 0, c('#e9eef0'), .7, c('#b9c7d0'), 1, c('#8fa3b2')); dot(g, 0, -160, 92);
    g.fillStyle = 'rgba(40,56,80,.14)'; dot(g, 5, -154, 84);
  }
  function pBlades(g, c) { for (let i = 0; i < 4; i++) { const k = c(i & 1 ? '#f6c927' : '#ffdf74'); g.save(); g.rotate(i * TAU / 4); g.fillStyle = lin(g, 0, -34, 40, 30, 0, hi(k, .4), .5, k, 1, lo(k, .3)); g.beginPath(); g.moveTo(6, -6); g.bezierCurveTo(24, -52, 78, -46, 77, -8); g.bezierCurveTo(74, 14, 34, 12, 6, 8); g.fill(); g.restore(); } ball(g, 0, 0, 15, c('#ef7d5c')); }
  function pCage(g, c) {
    g.strokeStyle = rgba(c('#4f6f8b'), .5); g.lineWidth = 2.5; for (let i = 0; i < 20; i++) { const a = i * TAU / 20; g.beginPath(); g.moveTo(Math.cos(a) * 18, Math.sin(a) * 18); g.quadraticCurveTo(Math.cos(a + .16) * 58, Math.sin(a + .16) * 58, Math.cos(a + .2) * 88, Math.sin(a + .2) * 88); g.stroke(); }
    g.beginPath(); g.arc(0, 0, 54, 0, TAU); g.stroke();
    const p = c('#5f7f9b'); g.strokeStyle = lo(p, .28); g.lineWidth = 13; g.beginPath(); g.arc(0, 0, 90, 0, TAU); g.stroke(); g.strokeStyle = p; g.lineWidth = 8; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 92, Math.PI * .95, Math.PI * 1.6); g.stroke();
    ball(g, 0, 0, 19, c('#fff0c9'));
  }
  function pStation(g, c, lit) {
    plinth(g, c); foot(g, 10, -10, 124);
    box(g, -92, -128, 184, 118, 8, c('#fff0c9'));
    pane(g, -78, -84, 36, 48, 16, c, lit); pane(g, 42, -84, 36, 48, 16, c, lit);
    box(g, -28, -92, 56, 82, 26, c('#5f7f9b')); g.fillStyle = lit ? lin(g, 0, -86, 0, -14, 0, '#fff6c8', 1, '#ffb63c') : '#4a5f74'; rr(g, -21, -85, 42, 75, 20); g.fill();
    // しま模様の日よけ
    for (let i = 0; i < 9; i++) { const x = -112 + i * 25, k = c(i & 1 ? '#fff6dc' : '#ef7d5c'); g.fillStyle = lin(g, 0, -146, 0, -96, 0, hi(k, .2), 1, lo(k, .16)); g.beginPath(); g.moveTo(x * .86 + 0, -146); g.lineTo((x + 25) * .86, -146); g.lineTo(x + 25, -108); g.arc(x + 12.5, -108, 12.5, 0, Math.PI); g.closePath(); g.fill(); }
    const R = c('#5c7c97'); g.fillStyle = lin(g, -90, -200, 90, -140, 0, hi(R, .42), .5, R, 1, lo(R, .35)); g.beginPath(); g.moveTo(-104, -146); g.quadraticCurveTo(-60, -186, 0, -186); g.quadraticCurveTo(60, -186, 104, -146); g.quadraticCurveTo(104, -140, 98, -140); g.lineTo(-98, -140); g.quadraticCurveTo(-104, -140, -104, -146); g.fill();
    box(g, -26, -222, 52, 46, 8, c('#f8cd3d')); g.fillStyle = c('#fff0c9'); dot(g, 0, -200, 17); g.fillStyle = lit ? rad(g, 0, -200, 1, 14, 0, '#fffef0', 1, '#ffd45a') : '#6b8194'; dot(g, 0, -200, 12);
    g.fillStyle = lin(g, -34, 0, 34, 0, 0, hi(R, .4), 1, lo(R, .3)); g.beginPath(); g.moveTo(-36, -218); g.lineTo(0, -248); g.lineTo(36, -218); g.closePath(); g.fill();
  }
  function pBellTower(g, c) {
    plinth(g, c); foot(g, 8, -10, 116); const p = c('#5f7f9b');
    box(g, -92, -34, 184, 24, 7, c('#f8cd3d'));
    for (const s of [-78, 78]) { box(g, s - 13, -206, 26, 178, 6, p); box(g, s - 17, -44, 34, 14, 5, hi(p, .1)); }
    box(g, -96, -216, 192, 20, 8, p);
    const y = c('#f8cd3d'); g.fillStyle = lin(g, -80, -262, 90, -206, 0, hi(y, .5), .5, y, 1, lo(y, .32)); g.beginPath(); g.moveTo(-108, -214); g.quadraticCurveTo(-40, -226, 0, -268); g.quadraticCurveTo(40, -226, 108, -214); g.quadraticCurveTo(108, -206, 100, -206); g.lineTo(-100, -206); g.quadraticCurveTo(-108, -206, -108, -214); g.fill();
    g.fillStyle = 'rgba(120,80,20,.14)'; for (const x of [-52, -26, 0, 26, 52]) { g.beginPath(); g.moveTo(x * .3, -256 + Math.abs(x) * .3); g.lineTo(x * 1.4 - 1.5, -208); g.lineTo(x * 1.4 + 1.5, -208); g.fill(); }
  }
  function pBell(g, c) { // 原点は つり軸
    const y = c('#ffc832'); box(g, -10, -8, 20, 18, 6, lo(y, .25));
    g.fillStyle = lin(g, -52, 0, 52, 0, 0, lo(y, .12), .2, hi(y, .75), .42, y, .8, lo(y, .25), 1, lo(y, .45));
    g.beginPath(); g.moveTo(0, 4); g.bezierCurveTo(38, 4, 34, 48, 40, 76); g.quadraticCurveTo(44, 92, 56, 100); g.quadraticCurveTo(56, 110, 0, 110); g.quadraticCurveTo(-56, 110, -56, 100); g.quadraticCurveTo(-44, 92, -40, 76); g.bezierCurveTo(-34, 48, -38, 4, 0, 4); g.fill();
    g.strokeStyle = lo(y, .3); g.lineWidth = 3; g.beginPath(); g.moveTo(-40, 78); g.quadraticCurveTo(0, 88, 40, 78); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.moveTo(-40, 81); g.quadraticCurveTo(0, 91, 40, 81); g.stroke();
    g.fillStyle = 'rgba(70,40,10,.4)'; g.beginPath(); g.ellipse(0, 102, 52, 7, 0, 0, TAU); g.fill();
  }
  function pBattery(g) {
    plinth(g, c => c); foot(g, 8, -10, 124);
    // 胴
    const body = (y0, y1, c) => { g.fillStyle = lin(g, -92, 0, 92, 0, 0, lo(c, .1), .16, hi(c, .5), .3, hi(c, .1), .65, c, 1, lo(c, .42)); g.beginPath(); g.moveTo(-92, y0); g.lineTo(-92, y1); g.ellipse(0, y1, 92, 20, 0, Math.PI, 0, true); g.lineTo(92, y0); g.ellipse(0, y0, 92, 20, 0, 0, Math.PI, false); g.fill(); };
    body(-120, -18, '#4e6a85'); body(-196, -128, '#f8c61f');
    g.strokeStyle = 'rgba(255,240,190,.75)'; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -124, 92, 20, 0, 0, Math.PI); g.stroke();
    g.fillStyle = lin(g, -92, -216, 92, -180, 0, '#fff0b4', .5, '#f9d555', 1, '#d49a1c'); oval(g, 0, -196, 92, 20);
    g.fillStyle = lin(g, -34, 0, 34, 0, 0, '#b98246', .25, '#ffe3b2', .55, '#d99a55', 1, '#8a5a32'); g.beginPath(); g.moveTo(-32, -214); g.lineTo(-32, -199); g.ellipse(0, -199, 32, 8, 0, Math.PI, 0, true); g.lineTo(32, -214); g.fill(); g.fillStyle = lin(g, -32, -220, 32, -208, 0, '#fff0d0', 1, '#d99a55'); oval(g, 0, -214, 32, 8);
    // のぞき窓の枠
    box(g, -58, -152, 116, 106, 34, '#fff0c9'); g.fillStyle = '#33485f'; rr(g, -49, -143, 98, 88, 27); g.fill();
  }
  function pCar(g, c, lit, kind, col) { // 原点は左下（レールの上）。150×86
    const k = c(col), s = c('#4f6f8b'); g.fillStyle = lo(s, .4); rr(g, 12, -20, 126, 12, 5); g.fill();
    const nose = kind === 0; g.beginPath(); g.moveTo(12, -86); if (nose) { g.lineTo(104, -86); g.quadraticCurveTo(146, -84, 150, -40); g.lineTo(150, -22); g.quadraticCurveTo(150, -14, 142, -14); } else { g.lineTo(138, -86); g.quadraticCurveTo(148, -86, 148, -76); g.lineTo(148, -22); g.quadraticCurveTo(148, -14, 140, -14); }
    g.lineTo(10, -14); g.quadraticCurveTo(2, -14, 2, -22); g.lineTo(2, -76); g.quadraticCurveTo(2, -86, 12, -86); g.closePath();
    g.fillStyle = lin(g, 0, -86, 0, -14, 0, hi(k, .55), .2, hi(k, .15), .6, k, 1, lo(k, .32)); g.fill(); g.save(); g.clip(); g.fillStyle = s; g.fillRect(0, -36, 150, 8); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(0, -28, 150, 2.5); g.restore();
    const win = lit ? ['#fffbe0', '#ffd35c'] : ['#8399ab', '#4f647a'], faces = [['#f7f0e4', 1], ['#c98f5e', 0], ['#b8c4cc', 2]];
    for (let i = 0; i < 3; i++) { const x = 14 + i * 42, w = nose && i === 2 ? 40 : 34; g.fillStyle = c('#fff6dc'); rr(g, x - 3, -76, w + 6, 38, 9); g.fill(); g.fillStyle = lin(g, 0, -73, 0, -41, 0, win[0], 1, win[1]); rr(g, x, -73, w, 32, 7); g.fill();
      if ((i + kind) % 3 !== 1 || nose) { const f = faces[(i + kind * 2) % 3], q = lit ? f[0] : mix(f[0], '#5b7186', .55), X = x + w / 2; g.save(); rr(g, x, -73, w, 32, 7); g.clip(); g.fillStyle = q;
        if (f[1] === 1) { for (const e of [-5, 5]) { g.beginPath(); g.ellipse(X + e, -65, 3.4, 10, e * .03, 0, TAU); g.fill(); } } else if (f[1] === 0) { dot(g, X - 8, -60, 4); dot(g, X + 8, -60, 4); } else { g.beginPath(); g.moveTo(X - 11, -50); g.lineTo(X - 9, -65); g.lineTo(X, -58); g.lineTo(X + 9, -65); g.lineTo(X + 11, -50); g.fill(); }
        dot(g, X, -48, 11.5); g.fillStyle = '#4a3226'; dot(g, X - 4, -50, 1.8); dot(g, X + 4, -50, 1.8); g.fillStyle = '#e58a7a'; dot(g, X, -46, 1.8); g.restore(); } }
    g.fillStyle = lo(s, .1); rr(g, 22, -94, 100 - (nose ? 14 : 0), 9, 4); g.fill();
    if (nose) { g.fillStyle = lit ? '#fffbd8' : '#aebdc8'; g.beginPath(); g.ellipse(143, -32, 6, 8, .1, 0, TAU); g.fill(); }
  }
  function pWheelSmall(g) { ball(g, 0, 0, 13, '#4a5f74'); g.fillStyle = '#c4d0d8'; dot(g, 0, 0, 7.5); g.fillStyle = '#5b7186'; for (let i = 0; i < 4; i++) dot(g, Math.cos(i * TAU / 4) * 4.6, Math.sin(i * TAU / 4) * 4.6, 1.7); }
  function pTree(g, col, night) {
    const k = col; foot(g, 10, -2, 58);
    box(g, -8, -46, 16, 46, 5, '#b08658'); ball(g, 0, -86, 50, k); g.fillStyle = rgba(hi(k, .3), .5); for (const [x, y, r] of [[-22, -104, 13], [6, -114, 9], [-30, -80, 7], [12, -88, 8], [-6, -92, 6]]) dot(g, x, y, r);
    if (night) { g.translate(-60, -142); dusk(g, 130, 150); }
  }
  // 夜の色を、描いた所だけにかぶせる
  const dusk = (g, w, h) => { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(24,38,82,.62)'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'source-over'; };
  function pTerm(g, on) { // 端子: 原点中心、半径55
    g.fillStyle = 'rgba(30,42,66,.34)'; dot(g, 5, 9, 55);
    g.fillStyle = lin(g, -40, -45, 40, 45, 0, on ? '#fff7d6' : '#e6ecef', .5, on ? '#f9d24a' : '#a9b9c4', 1, on ? '#c98d17' : '#6b8194'); dot(g, 0, 0, 55);
    g.fillStyle = lin(g, -34, -36, 34, 38, 0, on ? '#d99a1e' : '#6d8294', 1, on ? '#fff2b8' : '#dde6ea'); dot(g, 0, 0, 44);
    g.fillStyle = on ? rad(g, 0, 0, 4, 42, 0, '#fffef2', .45, '#fff0a0', 1, '#ffc22e') : rad(g, -10, -12, 4, 52, 0, '#73899c', 1, '#3f546b'); dot(g, 0, 0, 38);
    g.strokeStyle = on ? 'rgba(255,255,255,.85)' : 'rgba(246,201,39,.95)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 50, Math.PI * 1.02, Math.PI * 1.52); g.stroke();
  }
  function pPlug(g) { g.fillStyle = 'rgba(30,42,66,.3)'; dot(g, 3, 6, 22); g.fillStyle = lin(g, -16, -18, 16, 20, 0, '#fff3cd', .4, '#f0b94a', 1, '#a86f22'); dot(g, 0, 0, 22); ball(g, 0, 0, 14, '#ffd968'); }

  /* ---------- 背景 ---------- */
  function lcg(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  function pBack(g, night, wins) {
    const r = lcg(77), X0 = -240, X1 = 1606, HZ = 268;
    g.fillStyle = night ? lin(g, 0, -60, 0, HZ, 0, '#0f1a3c', .6, '#24366a', 1, '#4a5a92') : lin(g, 0, -60, 0, HZ, 0, '#8a9fb6', .34, '#b9bfc0', .68, '#ecd2a0', 1, '#ffda84'); g.fillRect(X0, -60, 1846, 340);
    if (night) { g.fillStyle = '#fffbe2'; for (let i = 0; i < 130; i++) { const a = r(); g.globalAlpha = .25 + a * .6; dot(g, X0 + r() * 1846, -50 + r() * 250, .8 + a * 1.4); } g.globalAlpha = 1; }
    else for (let i = 0; i < 26; i++) { const x = X0 + r() * 1846, y = -30 + r() * 190, w = 130 + r() * 260; g.save(); g.translate(x, y); g.scale(1, .13); g.fillStyle = rad(g, 0, 0, 5, w, 0, i % 3 ? 'rgba(255,246,222,.34)' : 'rgba(112,132,156,.26)', 1, 'rgba(255,246,222,0)'); dot(g, 0, 0, w); g.restore(); }
    // 遠い丘
    const hill = (y, a, k, c0, c1) => { g.fillStyle = lin(g, 0, y - a, 0, y + 90, 0, c0, 1, c1); g.beginPath(); g.moveTo(X0, HZ + 30); for (let x = X0; x <= X1; x += 20) g.lineTo(x, y - Math.sin(x * k + a) * a * .6 - Math.sin(x * k * 2.3 + 1) * a * .35); g.lineTo(X1, HZ + 30); g.fill(); };
    hill(208, 34, .0052, night ? '#2b3c6c' : '#a9b7bf', night ? '#223058' : '#c5c8bb'); hill(236, 22, .0083, night ? '#23325e' : '#93a6b2', night ? '#1c294d' : '#b0b9b6');
    // 遠くの積み木の町
    for (let row = 0; row < 2; row++) for (let x = X0 - 20; x < X1;) {
      const w = 34 + r() * 44, h = (row ? 34 : 56) + r() * (row ? 42 : 62), y = HZ + 6 + row * 12, ty = r(), base = row ? ['#7d94a6', '#8c9fae', '#d9b95c', '#93a8b5'][Math.floor(r() * 4)] : ['#9aabb7', '#a6b4bd', '#8fa3b1'][Math.floor(r() * 3)], c = night ? mix(base, '#141f42', row ? .7 : .62) : base;
      g.fillStyle = lin(g, x, 0, x + w, 0, 0, hi(c, night ? .06 : .2), .5, c, 1, lo(c, .2)); rr(g, x, y - h, w, h + 6, 4); g.fill();
      if (ty < .5) { g.fillStyle = lo(c, .22); g.beginPath(); g.moveTo(x - 4, y - h + 2); g.lineTo(x + w / 2, y - h - w * .42); g.lineTo(x + w + 4, y - h + 2); g.fill(); } else if (ty < .7) { g.fillStyle = lo(c, .15); g.beginPath(); g.arc(x + w / 2, y - h + 2, w * .4, Math.PI, 0); g.fill(); }
      const nx = Math.max(1, Math.floor(w / 17)); for (let i = 0; i < nx; i++) for (let j = 0; j < Math.floor(h / 22); j++) { const wx = x + (w - nx * 15) / 2 + i * 15 + 3, wy = y - h + 9 + j * 20; g.fillStyle = night ? '#1a2750' : 'rgba(72,92,114,.45)'; g.fillRect(wx, wy, 8, 11); if (wins && r() < .62) wins.push([wx, wy, r()]); else if (!wins) r(); }
      x += w + 2 + r() * 12;
    }
    // 地面: 青灰色のフェルト
    g.fillStyle = night ? lin(g, 0, HZ, 0, 1084, 0, '#33456f', .5, '#26365e', 1, '#1a2748') : lin(g, 0, HZ, 0, 1084, 0, '#cfcfb8', .3, '#a8b8bf', 1, '#8198a9'); g.fillRect(X0, HZ + 12, 1846, 1084 - HZ);
    g.save(); g.beginPath(); g.rect(X0, HZ + 12, 1846, 830); g.clip();
    const patch = (x, y, rx, ry, c) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = rad(g, 0, 0, rx * .1, rx, 0, c, .75, c, 1, c.replace(/[\d.]+\)$/, '0)')); dot(g, 0, 0, rx); g.restore(); };
    patch(300, 470, 420, 120, night ? 'rgba(60,84,130,.3)' : 'rgba(236,226,186,.30)'); patch(1120, 700, 460, 130, night ? 'rgba(60,84,130,.25)' : 'rgba(236,226,186,.24)'); patch(160, 860, 420, 120, night ? 'rgba(20,32,70,.3)' : 'rgba(96,120,140,.24)'); patch(1240, 430, 340, 80, night ? 'rgba(20,32,70,.3)' : 'rgba(110,134,150,.22)');
    if (!night) { g.fillStyle = rad(g, 360, 300, 20, 900, 0, 'rgba(255,224,140,.42)', .5, 'rgba(255,224,150,.16)', 1, 'rgba(255,224,150,0)'); g.fillRect(X0, HZ + 12, 1846, 830); }
    for (let x = X0 - 10; x < X1;) { const q = 13 + r() * 17, c = night ? mix('#7da093', '#18254c', .68) : mix(['#8dab9b', '#7f9f97', '#a3b48c'][Math.floor(r() * 3)], '#a9b7bf', .12); g.fillStyle = 'rgba(40,56,84,.2)'; oval(g, x + 5, HZ + 19, q * 1.1, 5); g.fillStyle = rad(g, x - q * .3, HZ + 14 - q * .7, 1, q * 1.3, 0, hi(c, night ? .1 : .4), .5, c, 1, lo(c, .25)); g.beginPath(); g.arc(x, HZ + 18, q, Math.PI, 0); g.fill(); x += q * 1.25; }
    // 輪の道
    g.save(); g.translate(683, 612); g.scale(1, .47);
    g.strokeStyle = night ? 'rgba(14,22,50,.35)' : 'rgba(64,84,108,.26)'; g.lineWidth = 128; g.beginPath(); g.arc(4, 14, 540, 0, TAU); g.stroke();
    g.strokeStyle = night ? '#3a4b78' : '#8498a8'; g.lineWidth = 116; g.beginPath(); g.arc(0, 0, 540, 0, TAU); g.stroke();
    g.strokeStyle = night ? '#47598a' : '#94a7b4'; g.lineWidth = 96; g.stroke();
    g.setLineDash([46, 40]); g.strokeStyle = night ? 'rgba(255,226,140,.28)' : 'rgba(255,240,196,.75)'; g.lineWidth = 9; g.stroke(); g.setLineDash([]); g.restore();
    // まん中の広場: 石だたみ
    g.save(); g.translate(683, 640); g.scale(1, .44);
    g.fillStyle = night ? 'rgba(12,20,46,.4)' : 'rgba(64,84,108,.3)'; dot(g, 5, 18, 262); g.fillStyle = night ? '#3e4f7c' : '#b9c5c6'; dot(g, 0, 0, 258);
    for (let q = 0; q < 5; q++) { const R = 236 - q * 42, n = 34 - q * 5; for (let i = 0; i < n; i++) { const a = (i + (q % 2) * .5) * TAU / n, c = mix(['#d5d8cc', '#c6cfcf', '#e4dcbc'][Math.floor(r() * 3)], '#31426f', night ? .7 : 0); g.save(); g.rotate(a); g.fillStyle = c; rr(g, R - 17, -R * Math.PI / n + 3, 35, R * TAU / n - 6, 9); g.fill(); g.fillStyle = 'rgba(255,255,255,.16)'; rr(g, R - 15, -R * Math.PI / n + 4, 14, R * TAU / n - 10, 7); g.fill(); g.restore(); } } g.restore();
    // ぬい目と毛羽
    g.lineCap = 'round'; for (let i = 0; i < 2400; i++) { const y = HZ + 14 + Math.pow(r(), .8) * 810, k = .5 + (y - HZ) / 900; g.strokeStyle = r() < .5 ? (night ? 'rgba(150,170,220,.05)' : 'rgba(255,255,250,.13)') : (night ? 'rgba(6,12,34,.12)' : 'rgba(52,72,98,.08)'); g.lineWidth = 1 + r() * 1.6; const x = X0 + r() * 1846, a = r() * 6.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 9 * k, y + Math.sin(a) * 5 * k); g.stroke(); }
    // 草と花
    for (let i = 0; i < 64; i++) { const x = X0 + r() * 1846, y = 320 + r() * 620, d = Math.hypot((x - 683) / 540, (y - 612) / 254), k = .55 + y / 1500; if (d < 1.17) { r(); continue; } const c = night ? '#2f4a66' : '#7fa394'; g.strokeStyle = c; g.lineWidth = 3.4 * k; for (const s of [-7, 0, 7]) { g.beginPath(); g.moveTo(x + s * .4 * k, y); g.quadraticCurveTo(x + s * .5 * k, y - 8 * k, x + s * k, y - 15 * k); g.stroke(); } if (r() < .55) { g.fillStyle = night ? '#8d86a0' : ['#f6d25a', '#fff4d0', '#f2a48c'][i % 3]; dot(g, x, y - 17 * k, 5 * k); } }
    // 手前の線路
    g.fillStyle = night ? 'rgba(12,20,46,.45)' : 'rgba(56,76,100,.32)'; g.fillRect(X0, 966, 1846, 62);
    g.fillStyle = lin(g, 0, 966, 0, 1026, 0, night ? '#3a4568' : '#c9bb98', 1, night ? '#2b355a' : '#a8997c'); g.fillRect(X0, 970, 1846, 50);
    for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? (night ? 'rgba(120,136,180,.2)' : 'rgba(255,246,216,.4)') : (night ? 'rgba(10,16,40,.3)' : 'rgba(96,84,70,.3)'); oval(g, X0 + r() * 1846, 971 + r() * 47, 2 + r() * 3, 1.4 + r() * 1.6); }
    for (let x = X0; x < X1; x += 46) { g.fillStyle = night ? '#232c4c' : '#8a6b4a'; rr(g, x, 976, 24, 38, 4); g.fill(); g.fillStyle = night ? 'rgba(140,150,200,.14)' : 'rgba(255,230,180,.4)'; g.fillRect(x + 2, 977, 20, 3); }
    for (const y of [982, 1002]) { g.fillStyle = night ? '#1a2342' : '#53677b'; g.fillRect(X0, y, 1846, 9); g.fillStyle = night ? '#8795c4' : '#e3eaee'; g.fillRect(X0, y, 1846, 3.5); }
    g.fillStyle = lin(g, 0, 1020, 0, 1084, 0, night ? '#22305a' : '#8fa59f', 1, night ? '#18234a' : '#75908c'); g.fillRect(X0, 1020, 1846, 70);
    g.restore();
    const v = g.createRadialGradient(683, 540, 420, 683, 540, 1150); v.addColorStop(0, 'rgba(24,34,66,0)'); v.addColorStop(1, night ? 'rgba(6,10,30,.55)' : 'rgba(44,60,92,.26)'); g.fillStyle = v; g.fillRect(X0, -60, 1846, 1144);
  }

  /* ---------- 町の並び ---------- */
  const LAY = [
    { bat: [683, 626], s: [[428, 352, .92], [938, 352, .92], [176, 606, 1], [1190, 606, 1], [424, 818, 1.06], [942, 818, 1.06]], front: [4, 5], bud: [1246, 892], tree: [[686, 330, .8], [64, 398, .92], [1304, 402, .92]], pin: [[262, 800], [1106, 806]] },
    { bat: [683, 662], s: [[290, 356, .92], [683, 322, .86], [1076, 356, .92], [186, 652, 1], [1180, 652, 1], [932, 820, 1.06]], front: [5], bud: [112, 900], tree: [[486, 322, .74], [888, 322, .74], [1316, 420, .92]], pin: [[388, 868], [1214, 868]] },
    { bat: [683, 662], s: [[290, 356, .92], [683, 322, .86], [1076, 356, .92], [186, 652, 1], [1180, 652, 1], [434, 820, 1.06]], front: [5], bud: [1254, 900], tree: [[486, 322, .74], [888, 322, .74], [50, 420, .92]], pin: [[152, 868], [978, 868]] },
  ];
  const BAT = 0, HOUSE = 1, WHEEL = 2, SIGNAL = 3, FAN = 4, STATION = 5, BELL = 6;
  const NOTE = [130.81, 523.25, 329.63, 392, 440, 293.66, 659.25];
  const COL = ['gold', 'gold', 'coral', 'mint', 'sky', 'pink', 'gold'], COLS = ['gold', 'coral', 'mint', 'sky', 'pink'];
  const HEX = { gold: '#ffcf3a', coral: '#ff8a66', mint: '#6fe0ae', sky: '#74c8ff', pink: '#ff9fc4', white: '#ffffff' };
  const N = 18, TY = 44, MAXW = 11;

  TOYBOX.room({
    id: '12', slug: 'denki', accent: '#f6c927',
    create(api) {
      const { BLEED, clamp, lerp, smooth, sfx } = api;
      const wins = [];
      const full = night => api.layer(BLEED.w, BLEED.h, g => { g.translate(-BLEED.x, -BLEED.y); pBack(g, night, night ? null : wins); });
      const bgDay = full(false), bgNight = full(true);
      const cDim = c => mix(c, '#74899c', .4), cLit = c => c;
      const LX = 150, LY = 296, LW = 300, LH = 334;
      const dev = f => [cDim, cLit].map((c, i) => api.layer(LW, LH, g => { g.translate(LX, LY); f(g, c, !!i); }));
      const spr = (w, h, ox, oy, f) => [cDim, cLit].map((c, i) => api.layer(w, h, g => { g.translate(ox, oy); f(g, c, !!i); }));
      const L = { [HOUSE]: dev(pHouse), [WHEEL]: dev(pWheelStand), [SIGNAL]: dev(pSignal), [FAN]: dev(pFanStand), [STATION]: dev(pStation), [BELL]: dev(pBellTower) };
      const batL = api.layer(LW, LH, g => { g.translate(LX, LY); pBattery(g); });
      const rim = spr(220, 220, 110, 110, pRim), blades = spr(180, 180, 90, 90, pBlades), cage = spr(210, 210, 105, 105, pCage), bellL = spr(130, 130, 65, 14, pBell), hoods = spr(80, 160, 40, 260, pHoods);
      const GC = ['#ef7d5c', '#74c2a8', '#6fb1dc', '#f6c927'], gond = GC.map(k => spr(48, 52, 24, 4, (g, c, l) => pGondola(g, c, k, l)));
      const cars = [spr(156, 104, 2, 98, (g, c, l) => pCar(g, c, l, 0, '#f8c61f')), spr(156, 104, 2, 98, (g, c, l) => pCar(g, c, l, 1, '#ef8462')), spr(156, 104, 2, 98, (g, c, l) => pCar(g, c, l, 2, '#74b9a6'))];
      const tyre = api.layer(28, 28, g => { g.translate(14, 14); pWheelSmall(g); });
      const trees = ['#84a897', '#d8b455', '#7c9fa6'].map(k => [0, 1].map(n => api.layer(130, 150, g => { g.translate(60, 142); pTree(g, k, n); })));
      const termL = [0, 1].map(o => api.layer(128, 128, g => { g.translate(62, 60); pTerm(g, o); })), plugL = api.layer(56, 56, g => { g.translate(27, 26); pPlug(g); });
      const glow = {}; for (const k in HEX) glow[k] = api.layer(96, 96, g => { const q = rgb(HEX[k]); g.fillStyle = rad(g, 48, 48, 0, 48, 0, `rgba(${q.map(v => Math.round(lerp(v, 255, .7)))},1)`, .16, rgba(HEX[k], .85), .45, rgba(HEX[k], .26), 1, rgba(HEX[k], 0)); g.fillRect(0, 0, 96, 96); });
      const shadow = api.layer(140, 50, g => { g.translate(70, 25); g.scale(1, .34); g.fillStyle = rad(g, 0, 0, 20, 70, 0, 'rgba(28,40,66,.55)', 1, 'rgba(28,40,66,0)'); dot(g, 0, 0, 70); });
      const cloudL = [0, 1].map(k => api.layer(360, 130, g => { const r = lcg(31 + k * 9); for (let i = 0; i < 22; i++) { const u = i / 21, x = 50 + u * 260, y = 84 - Math.sin(u * Math.PI) * 34 + (r() - .5) * 22, R = 24 + Math.sin(u * Math.PI) * 24; g.fillStyle = rad(g, x - 8, y - 12, 2, R, 0, 'rgba(255,248,226,.5)', .6, 'rgba(226,222,212,.28)', 1, 'rgba(180,192,204,0)'); dot(g, x, y, R); } }));
      const bushL = [0, 1].map(nt => api.layer(300, 150, g => { for (const [x, y, r, c] of [[60, 96, 58, '#6f968c'], [150, 84, 64, '#7fa796'], [236, 104, 52, '#6b9189'], [108, 120, 50, '#8fb39c'], [196, 124, 48, '#83a995']]) { ball(g, x, y, r, c); } for (const [x, y] of [[70, 74], [128, 58], [168, 86], [224, 84], [108, 104], [186, 112]]) { for (let i = 0; i < 5; i++) { g.fillStyle = '#fff1c4'; dot(g, x + Math.cos(i * TAU / 5) * 6, y + Math.sin(i * TAU / 5) * 6, 5); } g.fillStyle = '#f2b632'; dot(g, x, y, 4.5); } if (nt) dusk(g, 300, 150); }));
      const smokeL = api.layer(80, 80, g => { g.fillStyle = rad(g, 36, 34, 4, 40, 0, 'rgba(255,252,242,.95)', .45, 'rgba(250,246,234,.7)', 1, 'rgba(236,236,232,0)'); g.fillRect(0, 0, 80, 80); });
      const beam = api.layer(240, 120, g => { g.fillStyle = lin(g, 0, 0, 240, 0, 0, 'rgba(255,244,190,.7)', 1, 'rgba(255,240,170,0)'); g.beginPath(); g.moveTo(0, 54); g.lineTo(240, 0); g.lineTo(240, 120); g.lineTo(0, 66); g.fill(); });

      /* ---- 状態 ---- */
      let t = 0, phase = 'play', pt = 0, lay = 0, night = 0, nightT = 0, wave = 0, bulbs = 0, nightLen = 7.4;
      let beatT = 1.2, beatId = 0, wind = 0, windSide = 1, wphase = 0, joy = 0, cloudX = 0, tuneI = 0, tuneT = 0, hum = null, humV = 0, flash = 0, parades = 0, look = [683, 500], pinA = 0;
      const nodes = [], wires = [], rews = [], pulses = [], ps = [], rings = [], blooms = [], smoke = [], petals = [];
      const mk = i => ({ i, x: 0, y: 0, s: 1, on: i === BAT, lv: i === BAT ? 1 : 0, sq: 0, sv: 0, boost: 0, beat: 0, z: 0, fx: 0, fy: 0, fs: 1, gx: 0, gy: 0, gs: 1, tp: 0, wink: 0, near: 0, seed: api.rand() * 9, land: true });
      for (let i = 0; i < 7; i++) nodes.push(mk(i));
      const START = [HOUSE, WHEEL, SIGNAL, FAN, STATION, BELL];
      let slotOf = START.slice();
      const bud = { x: 0, y: 0, z: 0, fx: 0, fy: 0, gx: 0, gy: 0 }, trees3 = [0, 1, 2].map(() => ({ x: 0, y: 0, s: 1, z: 0, fx: 0, fy: 0, fs: 1, gx: 0, gy: 0, gs: 1 })), pins = [0, 1].map(() => ({ x: 0, y: 0, z: 0, fx: 0, fy: 0, gx: 0, gy: 0 }));
      const goal = (o, q) => { o.fx = o.x; o.fy = o.y; o.gx = q[0]; o.gy = q[1]; if (q.length > 2) { o.fs = o.s; o.gs = q[2]; } };
      function aim() { const A = LAY[lay]; goal(nodes[BAT], A.bat.concat(1)); slotOf.forEach((k, i) => goal(nodes[k], A.s[i])); goal(bud, A.bud); trees3.forEach((o, i) => goal(o, A.tree[i])); pins.forEach((o, i) => goal(o, A.pin[i])); }
      const put = () => { for (const o of [...nodes, bud, ...trees3, ...pins]) { o.x = o.gx; o.y = o.gy; if (o.gs) o.s = o.gs; } };
      aim(); put();
      const wheel = { a: .2, v: 0, sw: 0, sv: 0 }, fan = { a: .3, v: 0 }, bell = { a: 0, v: 0, side: 1 }, sig = { i: 0, g: [0, 0, 0] }, trn = { x: 0, v: 0, r: 0, n: 3 };
      const stopX = () => nodes[STATION].gx + 236;
      trn.x = stopX();
      const tm = i => [nodes[i].x, nodes[i].y - nodes[i].z + TY * nodes[i].s];

      /* ---- 線（たるむロープ） ---- */
      const rope = (x, y) => ({ x: new Array(N).fill(x), y: new Array(N).fill(y), ox: new Array(N).fill(x), oy: new Array(N).fill(y) });
      function ropeStep(r, ax, ay, bx, by, len, gust) {
        const g = 1700 * api.DT * api.DT, seg = len / (N - 1);
        for (let i = 1; i < N - 1; i++) { const vx = (r.x[i] - r.ox[i]) * .972, vy = (r.y[i] - r.oy[i]) * .972; r.ox[i] = r.x[i]; r.oy[i] = r.y[i]; r.x[i] += clamp(vx, -34, 34) + gust; r.y[i] += clamp(vy, -34, 34) + g; }
        for (let k = 0; k < 14; k++) {
          r.x[0] = ax; r.y[0] = ay; r.x[N - 1] = bx; r.y[N - 1] = by;
          for (let i = 0; i < N - 1; i++) { const dx = r.x[i + 1] - r.x[i], dy = r.y[i + 1] - r.y[i], d = Math.hypot(dx, dy) || .001, q = (d - seg) / d * .5; if (i > 0) { r.x[i] += dx * q; r.y[i] += dy * q; } if (i < N - 2) { r.x[i + 1] -= dx * q; r.y[i + 1] -= dy * q; } }
        }
        r.x[0] = r.ox[0] = ax; r.y[0] = r.oy[0] = ay; r.x[N - 1] = r.ox[N - 1] = bx; r.y[N - 1] = r.oy[N - 1] = by;
      }
      const at = (r, s) => { const f = clamp(s, 0, 1) * (N - 1), i = Math.min(N - 2, f | 0), u = f - i; return [lerp(r.x[i], r.x[i + 1], u), lerp(r.y[i], r.y[i + 1], u)]; };
      const dupe = (a, b) => wires.find(w => (w.a === a && w.b === b) || (w.a === b && w.b === a));
      function groups(skip) { const p = nodes.map((_, i) => i), f = i => p[i] === i ? i : (p[i] = f(p[i])); for (const w of wires) if (w !== skip) p[f(w.a)] = f(w.b); return nodes.map((_, i) => f(i)); }
      const deg = i => wires.reduce((s, w) => s + (w.a === i || w.b === i ? 1 : 0), 0);
      const lenOf = w => { const a = tm(w.a), b = tm(w.b); return Math.hypot(a[0] - b[0], a[1] - b[1]); };

      /* ---- きらめき ---- */
      function puff(x, y, n, col, v, r = 9, g = 260) { for (let i = 0; i < n && ps.length < 150; i++) { const a = api.rand() * TAU, q = v * (.35 + api.rand() * .8); ps.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .3, t: 0, life: .45 + api.rand() * .45, r: r * (.6 + api.rand() * .8), col, g }); } }
      const ring = (x, y, r0, r1, d, col, w = 7) => { if (rings.length < 40) rings.push({ x, y, r0, r1, d, t: 0, col, w }); };
      const kick = (n, v) => { n.sv += v; };
      const tone = (f, dur, vol, type = 'triangle', delay = 0, to) => sfx.tone({ f, dur, vol, type, delay, to });

      function pulseFrom(i, id, src) { for (const w of wires) if (w !== src && w.fill >= 1 && (w.a === i || w.b === i) && pulses.length < 60) { const o = w.a === i ? w.b : w.a; if (nodes[o].on && nodes[o].beat < id) pulses.push({ w, d: w.a === i ? 1 : -1, s: 0, id, to: o }); } }
      function hit(n, big) { // 電気の粒が届いたとき、それぞれの物らしく答える
        const v = big ? 1 : .55, p = tm(n.i); kick(n, 1.5 * v); n.boost = Math.min(1.6, n.boost + v); n.tp = Math.max(n.tp, .6);
        if (n.i !== BAT) tone(NOTE[n.i], n.i === BELL ? 1.3 : .5, big ? .13 : phase === 'night' ? .05 : .06, n.i === BELL ? 'sine' : 'triangle');
        if (n.i === BELL) { bell.v += (Math.abs(bell.v) > .3 ? Math.sign(bell.v) : bell.side) * (big ? 4.2 : 3); bell.side *= -1; ring(n.x, n.y - 130 * n.s, 40, 170, .8, 'gold', 6); if (big) tone(NOTE[n.i] * 2, 1.1, .05, 'sine', .02); }
        else if (n.i === SIGNAL) sig.i = (sig.i + 2) % 3;
        else if (n.i === HOUSE) { if (smoke.length < 14) smoke.push({ x: n.x + 58 * n.s, y: n.y - 244 * n.s, t: 0, r: 9 + api.rand() * 5, h: 1 }); }
        else if (n.i === WHEEL) { wheel.v += .5 * v; wheel.sv += .8 * v; }
        else if (n.i === FAN) { fan.v += 5 * v; for (let i = 0; i < 4; i++) petal(n); }
        if (big) ring(p[0], p[1], 50, 120, .5, COL[n.i]);
      }
      function petal(n) { if (petals.length < 30) petals.push({ x: n.x + windSide * 60 * n.s, y: n.y - (110 + api.rand() * 110) * n.s, vx: windSide * (170 + api.rand() * 190), vy: -40 + api.rand() * 60, t: 0, life: 3.4 + api.rand() * 2, a: api.rand() * 6, c: api.rand() < .6 ? '#ffe27a' : '#fff6e0', r: 6 + api.rand() * 5 }); }
      function arrive(n) { // はじめて電気が届いた
        n.on = true; n.beat = beatId; hit(n, true); kick(n, 3.4); joy = Math.max(joy, 1.1); look = [n.x, n.y - 100];
        const p = tm(n.i); puff(p[0], p[1], 14, 'gold', 260, 10);
        tone(NOTE[n.i] * 1.5, .5, .07, 'sine', .11); tone(NOTE[n.i] * 2, .7, .06, 'sine', .22);
        if (n.i === FAN) { windSide = n.x < W / 2 ? 1 : -1; sfx.noise({ f: 300, to: 900, dur: .8, kind: 'lowpass', vol: .07, attack: .2 }); }
        if (n.i === STATION) { tone(392, .22, .07, 'triangle', .25); tone(523.25, .35, .07, 'triangle', .45); }
        if (nodes.every(q => q.on) && phase === 'play') { phase = 'wait'; pt = 0; }
      }

      /* ---- つなぐ・ほどく ---- */
      let drag = null, trail = null, lastPluck = 0;
      function unwind(r, from, dur, live) { const pts = []; for (let i = 0; i < N; i++) pts.push([r.x[i], r.y[i]]); if (from) pts.reverse(); if (rews.length < 24) rews.push({ pts, t: 0, dur, live, sg: pts[N - 1][0] > pts[0][0] ? -1 : 1 }); }
      function connect(a, b, r, slack) {
        const q = tm(b), old = dupe(a, b); nodes[b].tp = 1; kick(nodes[b], 1.8);
        if (old) { unwind(r, false, .3, nodes[a].on); pluck(old, .5, 0, -12); pluckSound(old, .12); if (nodes[a].on) pulseFrom(a, ++beatId); return; }
        const w = { a, b, r, len: 0, L: 0, fill: 0, dir: 0, pl: 1, flow: 0, slack, k: lenOf({ a, b }), age: t }; const d = w.k; w.len = d * 1.01; w.L = d * 1.03 + 24 + slack; wires.push(w);
        if (phase === 'night') nightLen = Math.min(12, nightLen + 1);
        const live = nodes[a].on || nodes[b].on;
        for (let i = 1; i < N - 1; i++) r.oy[i] += 7 * Math.sin(i / (N - 1) * Math.PI);
        puff(q[0], q[1], live ? 9 : 6, live ? 'gold' : 'white', live ? 230 : 150, live ? 9 : 6); ring(q[0], q[1], 44, live ? 104 : 84, .42, live ? 'gold' : 'white');
        sfx.noise({ f: 1500, dur: .05, vol: .1, q: 2 }); tone(live ? 523.25 : 261.63, .22, .13); tone(live ? 784 : 329.63, .3, .09, 'sine', .07);
        if (wires.length > MAXW) for (const o of wires) { if (o === w) continue; const g1 = groups(), g2 = groups(o); if (g1.every((v, i) => (v === g1[0]) === (g2[i] === g2[0])) && g2[o.a] === g2[o.b]) { unwind(o.r, false, .6, true); wires.splice(wires.indexOf(o), 1); for (let i = pulses.length - 1; i >= 0; i--) if (pulses[i].w === o) pulses.splice(i, 1); break; } }
      }
      function pluck(w, s, vx, vy) { const k = clamp(s, 0, 1) * (N - 1); for (let i = 1; i < N - 1; i++) { const q = Math.exp(-Math.pow((i - k) / 3, 2)); w.r.ox[i] -= vx * q; w.r.oy[i] -= vy * q; } w.pl = 1; }
      const SC = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25, 784, 880];
      function pluckSound(w, vol) { const d = lenOf(w), i = clamp(Math.round(9 - (d - 260) / 85), 0, 9); tone(SC[i], .7, vol); tone(SC[i] * 2, .35, vol * .35, 'sine'); }
      function nearWire(x, y, R) { let best = null, bd = R; for (const w of wires) for (let i = 0; i < N - 1; i++) { const [d, u] = segD(x, y, w.r.x[i], w.r.y[i], w.r.x[i + 1], w.r.y[i + 1]); if (d < bd) { bd = d; best = { w, s: (i + u) / (N - 1) }; } } return best; }
      const segD = (x, y, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, u = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return [Math.hypot(ax + dx * u - x, ay + dy * u - y), u]; };
      const termNear = (x, y, R, skip) => { let b = -1, bd = R; for (const n of nodes) { if (n.i === skip) continue; const p = tm(n.i), d = Math.hypot(x - p[0], y - p[1]); if (d < bd) { bd = d; b = n.i; } } return b; };
      const bodyAt = (x, y, skip) => { let b = -1, by = -1; for (const n of nodes) if (n.i !== skip && Math.abs(x - n.x) < 104 * n.s && y > n.y - 262 * n.s && y < n.y + 30 && n.y > by) { b = n.i; by = n.y; } return b; };
      const pick = (x, y, skip) => { const i = termNear(x, y, 92, skip); if (i >= 0) return i; const b = bodyAt(x, y, skip); return b >= 0 ? b : termNear(x, y, 125, skip); };
      function grab(i, x, y) { const p = tm(i); drag = { i, x, y, sx: x, sy: y, far: 0, go: 0, r: rope(p[0], p[1]), px: p[0], py: p[1], snap: -1, t: 0 }; }
      function tapNode(i, x, y) {
        const n = nodes[i], p = tm(i); n.tp = 1; joy = Math.max(joy, n.on ? .7 : .25); ring(p[0], p[1], 50, 110, .5, n.on ? 'gold' : 'white');
        if (n.on) { const id = ++beatId; n.beat = id; hit(n, true); puff(x, y, 6, COL[i], 170, 7); pulseFrom(i, id); if (i === BAT) { tone(261.63, .3, .14); tone(392, .4, .08, 'sine', .06); } }
        else { kick(n, 2.6); tone(196, .16, .14, 'sine', 0, 164); sfx.noise({ f: 500, dur: .06, kind: 'lowpass', vol: .1 }); puff(x, y, 5, 'white', 130, 6); nodes[BAT].wink = 1; n.wink = 1; }
      }

      function shuffle() {
        const old = lay; while (lay === old) lay = Math.floor(api.rand() * LAY.length);
        const prev = slotOf.join(), A = LAY[lay]; let k = 0;
        do { const rest = START.filter(q => q !== STATION); for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(api.rand() * (i + 1)), q = rest[i]; rest[i] = rest[j]; rest[j] = q; } const f = api.pick(A.front); rest.splice(f, 0, STATION); slotOf = rest; } while (slotOf.join() === prev && ++k < 9);
        aim(); [...nodes, ...trees3, ...pins, bud].forEach((o, i) => { o.hd = .05 + (i * 5 % 13) * .045; o.land = false; });
      }
      const hop = o => { // 並びかえ: ぴょんと飛んで次の場所へ
        const u = clamp((pt - o.hd) / .62, 0, 1), e = smooth(u); o.x = lerp(o.fx, o.gx, e); o.y = lerp(o.fy, o.gy, e); if (o.gs) o.s = lerp(o.fs, o.gs, e); o.z = Math.sin(u * Math.PI) * (90 + Math.abs(o.gx - o.fx) * .13);
        if (u >= 1 && !o.land) { o.land = true; if (o.i !== undefined) { kick(o, -4.2); tone(SC[(o.i * 3) % 6], .2, .09); for (let i = 0; i < 4; i++) if (smoke.length < 26) smoke.push({ x: o.x + (i - 1.5) * 60, y: o.y + 12, t: .4, r: 12, h: 0 }); } }
      };
      const go = p => { phase = p; pt = 0; };

      /* ================= 毎コマ ================= */
      function update(dt) {
        t += dt; pt += dt; joy = Math.max(0, joy - dt); flash = Math.max(0, flash - dt * 1.4);
        const party = phase === 'night';
        // 局面
        if (phase === 'wait' && pt > .55) { go('swell'); kick(nodes[BAT], 3); if (!drag) nodes[BAT].tp = 1; tone(130.81, .9, .14, 'sine', 0, 261.63); tone(196, .8, .07, 'triangle', .1, 392); }
        else if (phase === 'swell') { if (api.rand() < .5) { const w = api.pick(wires), q = at(w.r, api.rand()); puff(q[0], q[1], 1, 'gold', 60, 6, -60); } if (pt > .85) { go('night'); nightT = 0; wave = 0; flash = 1; joy = 9; nightLen = 7.4; tuneI = 0; tuneT = 0; parades++; beatT = 0; if (trn.x - trn.n * 158 > BLEED.x + BLEED.w || trn.x < -200) { trn.x = -200; trn.n = 6; } const p = tm(BAT);  puff(p[0], p[1] - 140, 26, 'gold', 620, 13); [261.63, 392, 523.25, 659.25, 784].forEach((f, i) => tone(f, 1.3, .1, 'triangle', i * .07)); api.spark(p[0], p[1] - 130); } }
        else if (party) {
          nightT += dt; joy = Math.max(joy, .95); const w0 = wave; wave += dt * 860;
          for (const n of nodes) { const d = Math.hypot(n.x - nodes[BAT].x, n.y - nodes[BAT].y); if (d >= w0 && d < wave) { kick(n, 3); n.boost = 1.6; bloom(n, .1); } }
          if (Math.floor(nightT / .8) !== Math.floor((nightT - dt) / .8) && nightT > 1.8 && nightT < nightLen - 1.2) bloom(nodes[1 + Math.floor(api.rand() * 6)], 0);
          tuneT -= dt; if (tuneT <= 0 && nightT < nightLen - .4) { tuneT += .23; const M = [5, 7, 8, 7, 5, 4, 5, 7, 3, 5, 7, 5, 4, 3, 4, 5], k = tuneI++; if (k % 2 === 0 || k % 8 > 4) tone(SC[M[k % 16]], .34, .07); if (k % 4 === 0) tone([130.81, 196, 220, 196][(k >> 2) % 4], .4, .08, 'sine'); }
          if (nightT > nightLen) { go('unwind'); joy = .8; endDrag(); wires.forEach((w, i) => unwind(w.r, w.dir < 0, .62 + (i % 5) * .05, true)); wires.length = 0; pulses.length = 0; [784, 659.25, 523.25, 392].forEach((f, i) => tone(f, .4, .07, 'triangle', i * .09)); nodes.forEach(n => { n.on = n.i === BAT; }); }
        } else if (phase === 'unwind') { if (pt > .8) { go('hop'); shuffle(); } }
        else if (phase === 'hop') { for (const n of nodes) hop(n); trees3.forEach(hop); pins.forEach(hop); hop(bud); if (pt > 1.3) { put(); for (const o of [...nodes, bud, ...trees3, ...pins]) o.z = 0; go('play'); nodes[BAT].wink = 1; beatT = .4; } }
        const dark = phase === 'swell' || party; night += ((dark ? 1 : 0) - night) * (1 - Math.exp(-dt * (dark ? 4.2 : 2.6))); if (night < .002) night = 0;
        bulbs = clamp(bulbs + (dark ? dt * 1.5 : -dt * 3), 0, 1);

        // 建物のばね
        for (const n of nodes) {
          n.lv += ((n.on ? 1 : 0) - n.lv) * (1 - Math.exp(-dt * (n.on ? 9 : 5))); n.sv += (-n.sq * 210 - n.sv * 9) * dt; n.sq = clamp(n.sq + n.sv * dt, -.24, .24);
          n.boost = Math.max(0, n.boost - dt * .9); n.tp = Math.max(0, n.tp - dt * 2.6); n.wink = Math.max(0, n.wink - dt * .8);
          const want = drag && drag.i !== n.i ? (drag.snap === n.i ? 1 : dupe(drag.i, n.i) ? 0 : .4) : 0; n.near += (want - n.near) * .2;
        }
        const pw = i => nodes[i].lv * (.75 + .25 * deg(i)), P = party ? 1.7 : 1;
        // 観覧車
        const tw = pw(WHEEL) * .85 * P + nodes[WHEEL].boost * .5 * nodes[WHEEL].lv; wheel.v += (tw - wheel.v) * dt * (nodes[WHEEL].on ? 1.7 : .8); wheel.a += wheel.v * dt;
        wheel.sv += (-wheel.sw * 22 - wheel.sv * 1.3 - (tw - wheel.v) * .8 + wind * 1.2 * Math.sin(t * 2.1)) * dt; wheel.sw = clamp(wheel.sw + wheel.sv * dt, -.6, .6);
        // 扇風機と風
        const tf = pw(FAN) * 13 * (party ? 1.3 : 1) + nodes[FAN].boost * 5 * nodes[FAN].lv; fan.v += (tf - fan.v) * dt * (nodes[FAN].on ? 2 : .7); fan.a += fan.v * dt;
        const gust = .55 + .45 * Math.sin(t * 1.3) * Math.sin(t * .47 + 1); wind += (clamp(fan.v / 13, 0, 1.4) * windSide + .1 * gust - wind) * dt * 1.5; wphase += dt * (2.2 + Math.abs(wind) * 9); pinA += (wind * 9 + .5) * dt;
        if (nodes[FAN].on && api.rand() < dt * 4) petal(nodes[FAN]);
        // ベル
        bell.v += (-Math.sin(bell.a) * 34 - bell.v * .75) * dt; bell.a = clamp(bell.a + bell.v * dt, -.7, .7);
        // 信号
        for (let i = 0; i < 3; i++) sig.g[i] += ((nodes[SIGNAL].on && sig.i === i ? 1 : 0) - sig.g[i]) * dt * 11;
        // 電車
        { const S = nodes[STATION], stop = stopX(), end = BLEED.x + BLEED.w + trn.n * 158 + 20, start = BLEED.x - 20; let v = 0;
          if (S.on) { const d = Math.abs(trn.x - stop); v = (250 + 60 * deg(STATION) + S.boost * 90) * (party ? 1.5 : 1) * (d < 200 && !party ? .55 + .45 * d / 200 : 1); }
          if (S.on && phase === 'swell') v = 1300;
          if (!S.on) { let d = stop - trn.x; if (d < -3) d = end - trn.x + stop - start; if (d > 2) v = Math.min(760, d * 3 + 24); }
          trn.v += (v - trn.v) * Math.min(1, dt * (phase === 'swell' ? 5 : S.on ? 1.8 : 6)); let m = trn.v * dt; if (!S.on) { const d = stop - trn.x; if (d >= 0 && m > d) { m = d; trn.v = 0; } } trn.x += m; trn.r += m / 13; if (trn.x > end) { trn.x = start; trn.n = phase === 'swell' || party && nightT < 5 ? 6 : 3; } }
        // 雲・けむり・花びら
        cloudX += (7 + wind * 46) * dt;
        if (nodes[HOUSE].on && smoke.length < 14 && api.rand() < dt * 1.6) smoke.push({ x: nodes[HOUSE].x + 58 * nodes[HOUSE].s, y: nodes[HOUSE].y - 242 * nodes[HOUSE].s, t: 0, r: 7 + api.rand() * 5, h: 1 });
        for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; if (s.h) { s.y -= 42 * dt; s.x += (wind * 120 * Math.min(1, s.t) + Math.sin(s.t * 3 + s.r) * 9) * dt; } if (s.t > (s.h ? 2.6 : .95)) smoke.splice(i, 1); }
        for (let i = petals.length - 1; i >= 0; i--) { const q = petals[i]; q.t += dt; q.x += q.vx * dt; q.y += (q.vy + Math.sin(q.t * 3 + q.a) * 60) * dt; q.vy += 9 * dt; q.vx *= .997; if (q.t > q.life) petals.splice(i, 1); }
        for (let i = ps.length - 1; i >= 0; i--) { const q = ps[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .95; q.vy = q.vy * .95 + q.g * dt; if (q.t > q.life) ps.splice(i, 1); }
        for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > rings[i].d) rings.splice(i, 1);
        for (let i = blooms.length - 1; i >= 0; i--) if ((blooms[i].t += dt) > 2.5) blooms.splice(i, 1);
        for (let i = rews.length - 1; i >= 0; i--) if ((rews[i].t += dt) > rews[i].dur) { const q = rews[i].pts[0]; rews.splice(i, 1); const k = termNear(q[0], q[1], 40, -1); if (k >= 0) { nodes[k].tp = Math.max(nodes[k].tp, .6); } }

        // 線と電気
        for (const w of wires) {
          const a = tm(w.a), b = tm(w.b); w.len += (w.L - w.len) * Math.min(1, dt * 7); w.pl = Math.max(0, w.pl - dt * 1.8);
          ropeStep(w.r, a[0], a[1], b[0], b[1], w.len, wind * .1 * Math.sin(t * 2.6 + w.k));
          if (!w.dir) w.dir = nodes[w.a].on ? 1 : nodes[w.b].on ? -1 : 0;
          if (w.dir && w.fill < 1) { w.fill = Math.min(1, w.fill + 820 / w.k * dt); if (w.fill >= 1) { const o = nodes[w.dir > 0 ? w.b : w.a]; if (!o.on) arrive(o); else kick(o, 1.2); } }
          if (w.dir) w.flow += dt * (phase === 'swell' ? 3 : party ? 1.7 : 1) * 2.9;
        }
        beatT -= dt; if (beatT <= 0) { beatT += party ? 1.15 : 2.7; const id = ++beatId; nodes[BAT].beat = id; kick(nodes[BAT], .8); nodes[BAT].boost = 1; pulseFrom(BAT, id); }
        for (let i = pulses.length - 1; i >= 0; i--) { const q = pulses[i]; q.s += 640 / q.w.k * dt; if (q.s >= 1) { pulses.splice(i, 1); const n = nodes[q.to]; if (n.beat < q.id && n.on) { n.beat = q.id; hit(n, false); pulseFrom(n.i, q.id, q.w); } } }

        // ひいている線
        if (drag) {
          drag.t += dt; const p = tm(drag.i), s = drag.snap >= 0 ? tm(drag.snap) : null, tx = s ? lerp(drag.x, s[0], .72) : drag.x, ty = s ? lerp(drag.y, s[1], .72) : drag.y;
          drag.px += (tx - drag.px) * .55; drag.py += (ty - drag.py) * .55; const d = Math.hypot(drag.px - p[0], drag.py - p[1]);
          ropeStep(drag.r, p[0], p[1], drag.px, drag.py, d * 1.035 + 6 + drag.lag(), 0);
          if (nodes[drag.i].on && drag.far > 60 && api.rand() < .3) puff(drag.px, drag.py, 1, 'gold', 70, 5, 120);
          humV += ((drag.far > 40 ? .035 : 0) - humV) * .2; if (!hum) hum = sfx.hold({ type: 'triangle', f: 130, vol: 0 }); hum.set({ f: 120 + d * .22 + (s ? 60 : 0), vol: humV });
        } else if (hum) { hum.stop(); hum = null; humV = 0; }
        if (trail) { trail.t += dt; }
      }
      function bloom(n, d) { if (blooms.length < 12) blooms.push({ x: clamp(n.x + (api.rand() - .5) * 180, 170, W - 80), y0: n.y - 200 * n.s, y: 70 + api.rand() * 130, t: -d, c: api.pick(COLS), c2: api.pick(COLS), R: 80 + api.rand() * 50, a: api.rand() * 6 }); tone(api.pick(SC) * 1, .5, .05, 'sine', .5 + d); }
      function endDrag() { if (!drag) return; if (drag.far > 30) unwind(drag.r, false, .5, nodes[drag.i].on); drag = null; }

      /* ================= ゆび ================= */
      const busy = () => phase === 'unwind' || phase === 'hop';
      function down(p) {
        endDrag(); trail = null; look = [p.x, p.y];
        const i = busy() ? -1 : pick(p.x, p.y, -1);
        if (i >= 0) { grab(i, p.x, p.y); drag.lag = lagOf(drag); const n = nodes[i], q = tm(i); n.tp = 1; kick(n, -1.4); ring(q[0], q[1], 46, 92, .35, n.on ? 'gold' : 'white'); tone(n.on ? 392 : 261.63, .14, .13, 'triangle', 0, n.on ? 523.25 : 293.66); return; }
        trail = { t: 0 }; const w = nearWire(p.x, p.y, 46);
        if (w) { pluck(w.w, w.s, 0, 15); pluckSound(w.w, .13); puff(p.x, p.y, 7, w.w.dir ? 'gold' : 'white', 170, 7); ring(p.x, p.y, 16, 70, .4, 'gold', 5); }
        else { ring(p.x, p.y, 12, 74, .5, 'white', 6); ring(p.x, p.y, 6, 44, .4, 'gold', 5); puff(p.x, p.y, 5, 'gold', 130, 6); tone(329.63, .16, .07, 'sine'); const k = termNear(p.x, p.y, 2000, -1); if (k >= 0 && !busy()) { nodes[k].wink = 1; nodes[BAT].wink = 1; } }
      }
      const lagOf = d => () => clamp((d.go - d.far) * .12, 0, 90); // ぐねぐねひくほど、線は長くたるむ
      function move(p) {
        look = [p.x, p.y];
        if (drag) {
          const o = drag; o.x = p.x; o.y = p.y; o.go += Math.hypot(p.x - p.px, p.y - p.py); o.far = Math.max(o.far, Math.hypot(p.x - o.sx, p.y - o.sy));
          // 端子の真上を通ったら、その場でかちっとつながり、そこからまた線がのびる（ひと筆がき）
          for (const n of nodes) { if (n.i === drag.i || dupe(drag.i, n.i)) continue; const q = tm(n.i); if (segD(q[0], q[1], p.px, p.py, p.x, p.y)[0] < 40) { const d0 = drag; connect(d0.i, n.i, d0.r, d0.lag()); grab(n.i, p.x, p.y); drag.far = 0; drag.sx = q[0]; drag.sy = q[1]; drag.lag = lagOf(drag); drag.cont = true; break; } }
          drag.snap = drag.far > 40 ? termNear(p.x, p.y, 122, drag.i) : -1;
        } else {
          const d = Math.hypot(p.x - p.px, p.y - p.py); if (trail && d > 5 && api.rand() < .6) puff(p.x, p.y, 1, COLS[Math.floor(t * 4) % 5], 60, 6, 90);
          for (const w of wires) { if (t - (w.lp || 0) < .16) continue; for (let i = 0; i < N - 1; i++) if (cross(p.px, p.py, p.x, p.y, w.r.x[i], w.r.y[i], w.r.x[i + 1], w.r.y[i + 1])) { w.lp = t; pluck(w, (i + .5) / (N - 1), clamp((p.x - p.px) * .5, -16, 16), clamp((p.y - p.py) * .5, -16, 16)); if (t - lastPluck > .05) { lastPluck = t; pluckSound(w, .12); } puff(p.x, p.y, 3, w.dir ? 'gold' : 'white', 150, 6); break; } }
        }
      }
      const cross = (ax, ay, bx, by, cx, cy, dx, dy) => { const s = (x1, y1, x2, y2, x3, y3) => (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1); return s(ax, ay, bx, by, cx, cy) * s(ax, ay, bx, by, dx, dy) < 0 && s(cx, cy, dx, dy, ax, ay) * s(cx, cy, dx, dy, bx, by) < 0; };
      function up(p) {
        trail = null; if (!drag) return; const o = drag, n = nodes[o.i]; drag = null;
        if (p.cancelled) { if (o.far > 30) unwind(o.r, false, .5, n.on); return; }
        if (o.cont && o.far < 40) { n.tp = 1; return; }
        if (o.far < 26) { if (o.go < 60 && Math.hypot(p.x - tm(o.i)[0], p.y - tm(o.i)[1]) < 300 && o.t < 2) tapNode(o.i, p.x, p.y); return; }
        const home = tm(o.i); let k = termNear(p.x, p.y, 128, o.i);
        if (k < 0 && Math.hypot(p.x - home[0], p.y - home[1]) < 80) { n.tp = 1; return; }
        if (k < 0) k = bodyAt(p.x, p.y, o.i);
        if (k < 0 && Math.hypot(p.vx, p.vy) > 500) k = termNear(p.x + clamp(p.vx * .13, -260, 260), p.y + clamp(p.vy * .13, -260, 260), 120, o.i); // ぽいっと投げても届く
        if (k >= 0) { connect(o.i, k, o.r, o.lag()); return; }
        // とどかなかった線は、くるんと巻き戻る
        unwind(o.r, false, .62, n.on); puff(o.px, o.py, 13, n.on ? 'gold' : 'white', 250, 10); ring(o.px, o.py, 10, 66, .4, n.on ? 'gold' : 'white', 6);
        sfx.noise({ f: 2400, dur: .07, vol: .08, q: 1.5 }); tone(587.33, .4, .1, 'triangle', .04, 261.63);
      }

      function hint() {
        const left = nightLen - nightT; if (phase !== 'play' && !(phase === 'night' && nightT > 1.6 && left > 2)) return null;
        const g = groups(), root = g[BAT]; let best = null, bd = 1e9; const all = g.every(q => q === root); if (all && phase === 'play') return null;
        for (const a of nodes) { if (g[a.i] !== root || !a.on) continue; for (const b of nodes) { if (a === b || (all ? dupe(a.i, b.i) || wires.length >= MAXW : g[b.i] === root)) continue; const p = tm(a.i), q = tm(b.i); let d = Math.hypot(p[0] - q[0], p[1] - q[1]) - (a.i === BAT ? 0 : 60); for (const c of nodes) if (c !== a && c !== b) { const r = tm(c.i); if (segD(r[0], r[1], p[0], p[1], q[0], q[1])[0] < 70) d += 900; } if (d < bd) { bd = d; best = [p, q]; } } }
        if (!best) { const p = tm(BAT); return { path: [[p[0], p[1]]], ms: 140 }; }
        const [p, q] = best, d = Math.hypot(p[0] - q[0], p[1] - q[1]); return { path: [[p[0], p[1]], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + d * .06], [q[0], q[1]]], ms: Math.round(clamp(d * 2.1, 700, 1500)) };
      }

      /* ================= 絵 ================= */
      const spot = (g, k, x, y, r, a) => { if (a <= .01) return; g.globalAlpha = Math.min(1, a); g.drawImage(glow[k], x - r, y - r, r * 2, r * 2); };
      const two = (g, s, lv, x, y, w, h) => { if (lv < .99) g.drawImage(s[0], x, y, w, h); if (lv > .01) { g.globalAlpha = lv; g.drawImage(s[1], x, y, w, h); g.globalAlpha = 1; } };
      function trace(g, r, s0, s1) { const p = at(r, s0), q = at(r, s1), i0 = Math.floor(clamp(s0, 0, 1) * (N - 1)) + 1, i1 = Math.ceil(clamp(s1, 0, 1) * (N - 1)) - 1; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = i0; i <= i1; i++) { const nx = i < i1 ? r.x[i + 1] : q[0], ny = i < i1 ? r.y[i + 1] : q[1]; g.quadraticCurveTo(r.x[i], r.y[i], (r.x[i] + nx) / 2, (r.y[i] + ny) / 2); } g.lineTo(q[0], q[1]); }
      const cable = (g, live, pl) => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = live ? '#b9750e' : '#35495f'; g.lineWidth = 14; g.stroke(); g.strokeStyle = live ? '#ffc61c' : '#7e96aa'; g.lineWidth = 10; g.stroke(); g.strokeStyle = live ? '#fff3a8' : '#c3d0d9'; g.lineWidth = 3 + pl * 2; g.stroke(); };
      function drawWire(g, w) {
        const live = w.dir !== 0, s0 = w.dir < 0 ? 1 - w.fill : 0, s1 = w.dir < 0 ? 1 : w.fill;
        if (w.fill < 1) { trace(g, w.r, 0, 1); cable(g, false, w.pl); }
        if (live && w.fill > .01) { trace(g, w.r, s0, s1); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,214,70,.26)'; g.lineWidth = 30 + w.pl * 10; g.stroke(); cable(g, true, w.pl); }
      }
      function drawFlow(g, w) {
        if (!w.dir) return; const k = Math.max(3, Math.round(w.k / 62)), f = w.flow % 1;
        for (let i = 0; i < k; i++) { const u = (i + f) / k; if (u > w.fill) continue; const q = at(w.r, w.dir > 0 ? u : 1 - u); spot(g, 'gold', q[0], q[1], 19, .95); }
        if (w.fill < 1) { const q = at(w.r, w.dir > 0 ? w.fill : 1 - w.fill); spot(g, 'gold', q[0], q[1], 58, 1); spot(g, 'white', q[0], q[1], 24, 1); }
      }
      function drawBulbs(g, w, wi) {
        const n = Math.max(3, Math.round(w.k / 50)), b = nodes[BAT];
        for (let i = 0; i < n; i++) { const s = (i + .5) / n, q = at(w.r, s), d = Math.hypot(q[0] - b.x, q[1] - b.y), lit = phase === 'night' ? clamp((wave - d) / 90, 0, 1) : phase === 'swell' ? 0 : bulbs, c = COLS[(i + wi * 2) % 5], y = q[1] + 14, z = clamp(bulbs * 1.8 - s * .8, 0, 1), k = z * (1 + .5 * Math.sin(clamp((wave - d) / 260, 0, 1) * Math.PI)); if (k < .02) continue;
          if (lit > .01) spot(g, c, q[0], y, (42 + 10 * Math.sin(t * 5 + i * 2.1)) * k, lit * (.72 + .28 * Math.sin(t * 6 + i * 1.7)));
          g.globalAlpha = 1; g.fillStyle = '#4a5f74'; g.fillRect(q[0] - 4 * k, y - 11 * k, 8 * k, 7 * k); g.fillStyle = lit > .5 ? HEX[c] : '#a8b6c2'; g.beginPath(); g.ellipse(q[0], y, 8.6 * k, 10.8 * k, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.85)'; dot(g, q[0] - 2.4 * k, y - 3 * k, 2.6 * k); }
      }
      function flag(g, x, y, l, h, col) { const a = Math.min(1, Math.abs(wind) * 1.3 + .22), sd = wind < -.02 ? -1 : 1, dr = (1 - a) * h * 1.5; g.fillStyle = lin(g, x, 0, x + sd * l, 0, 0, hi(col, .3), 1, lo(col, .15)); g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 6; i++) { const u = i / 6; g.lineTo(x + sd * l * u * (.55 + .45 * a), y + dr * u * u + Math.sin(wphase * 1.1 - u * 4.5) * 5 * u + u * h * .38); } for (let i = 6; i >= 0; i--) { const u = i / 6; g.lineTo(x + sd * l * u * (.55 + .45 * a), y + h + dr * u * u + Math.sin(wphase * 1.1 - u * 4.5) * 5 * u - u * h * .38); } g.fill(); }

      const part = {
        [BAT](g, n) {
          // のぞき窓の中で、光の水がゆれて粒がのぼる
          const e = .5 + .5 * Math.sin(t * 2.2), hot = phase === 'swell' ? 1 : n.boost * .6; g.save(); rr(g, -49, -143, 98, 88, 27); g.clip();
          g.fillStyle = lin(g, 0, -140, 0, -55, 0, '#5a4a2a', .4, '#d08a1c', 1, '#ffd23c'); g.fillRect(-50, -144, 100, 90);
          g.fillStyle = lin(g, 0, -130, 0, -55, 0, '#fff3a4', .4, '#ffd034', 1, '#f59a1a'); g.beginPath(); g.moveTo(-50, -50); const ly = -116 - hot * 12; for (let x = -50; x <= 50; x += 10) g.lineTo(x, ly + Math.sin(x * .07 + t * 3) * (4 + hot * 4) + Math.sin(x * .13 - t * 4.1) * 2); g.lineTo(50, -50); g.fill();
          g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const u = (t * (.28 + hot * .3 + (i % 3) * .08) + i * .37) % 1; spot(g, 'gold', -38 + (i * 29 % 78) + Math.sin(t * 2 + i) * 6, -58 - u * 74, 7 + (i % 3) * 5, Math.sin(u * Math.PI) * .9); }
          spot(g, 'gold', 0, -98, 60, .34 + .2 * e + hot * .3); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.restore();
          g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(-24, -118, 17, Math.PI, Math.PI * 1.5); g.stroke();
        },
        [HOUSE](g, n) {
          // 灯ると、窓からねこがのぞく
          const u = smooth(n.lv * 1.5 - .4), y = -58 + (1 - u) * 46 - Math.max(0, n.sq) * 40; g.save(); rr(g, 28, -106, 44, 46, 6); g.clip(); g.fillStyle = '#6a5a5e'; g.beginPath(); g.ellipse(50, y - 4, 18, 17, 0, 0, TAU); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(50 + s * 5, y - 18); g.lineTo(50 + s * 15, y - 31); g.lineTo(50 + s * 18, y - 10); g.fill(); }
          const lx = clamp((look[0] - n.x) / 200, -1, 1) * 2; g.fillStyle = '#fff3b8'; if (t % 4.3 < .14) { g.fillRect(41, y - 9, 6, 2); g.fillRect(53, y - 9, 6, 2); } else { dot(g, 44, y - 8, 4); dot(g, 56, y - 8, 4); g.fillStyle = '#33262a'; dot(g, 44 + lx, y - 8, 2.2); dot(g, 56 + lx, y - 8, 2.2); } g.fillStyle = '#f2a0a0'; dot(g, 50, y - 2, 1.8); g.restore();
        },
        [WHEEL](g, n) {
          g.save(); g.translate(0, -158); if (night > .02) { spot(g, 'coral', 0, 0, 210, night * n.lv * .55); spot(g, 'gold', 0, 0, 120, night * n.lv * .5); g.globalAlpha = 1; } g.save(); g.rotate(wheel.a); two(g, rim, n.lv, -110, -110, 220, 220); g.restore();
          if (n.lv > .02) for (let i = 0; i < 16; i++) { const a = wheel.a + (i + .5) * TAU / 16, on = .45 + .55 * Math.max(0, Math.sin(t * 7 - i * 1.18)); const x = Math.cos(a) * 94, y = Math.sin(a) * 94; spot(g, COLS[i % 5], x, y, 15 + night * 13, n.lv * on); g.globalAlpha = n.lv * (.55 + .45 * on); g.fillStyle = mix(HEX[COLS[i % 5]], '#ffffff', .25 + .6 * on); dot(g, x, y, 4.6); }
          g.globalAlpha = 1; for (let i = 0; i < 8; i++) { const a = wheel.a + i * TAU / 8, x = Math.cos(a) * 94, y = Math.sin(a) * 94; g.save(); g.translate(x, y); g.rotate(clamp(wheel.sw + Math.sin(t * 1.7 + i) * .035, -.6, .6)); two(g, gond[i % 4], n.lv, -24, -4, 48, 52); if (night > .05) { spot(g, COLS[(i + 1) % 5], 0, 22, 36, night * n.lv * .55); g.globalAlpha = 1; } g.restore(); }
          g.restore();
        },
        [SIGNAL](g, n) {
          const c = ['coral', 'gold', 'mint'], y = [-224, -169, -114]; for (let i = 0; i < 3; i++) if (sig.g[i] > .01) { g.globalAlpha = sig.g[i]; g.fillStyle = rad(g, -4, y[i] - 5, 2, 24, 0, '#ffffff', .4, HEX[c[i]], 1, lo(HEX[c[i]], .08)); dot(g, 0, y[i], 22); spot(g, c[i], 0, y[i], 62, sig.g[i] * .75); }
          g.globalAlpha = 1; two(g, hoods, n.lv, -40, -260, 80, 160); for (const s of [-78, 78]) spot(g, 'gold', s, -216, 56 + night * 26, n.lv * (.62 + .1 * Math.sin(t * 5 + s))); g.globalAlpha = 1;
        },
        [FAN](g, n) {
          g.save(); g.translate(0, -160); g.save(); g.rotate(fan.a); two(g, blades, n.lv, -90, -90, 180, 180); g.restore(); const bl = clamp((fan.v - 5) / 10, 0, .6); if (bl > 0) { g.fillStyle = rgba('#ffe07a', bl * .8); dot(g, 0, 0, 78); g.save(); g.rotate(-fan.a * .33); g.strokeStyle = `rgba(255,255,255,${bl * .8})`; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, 36 + i * 17, i * 2, i * 2 + 1.5); g.stroke(); } g.restore(); }
          two(g, cage, n.lv, -105, -105, 210, 210);
          const w = clamp(fan.v / 13, 0, 1.3), rib = ['#ff9a78', '#fff3c4', '#79cdb0']; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const x0 = windSide * 26, y0 = -4 + (k - 1) * 9, l = 84; g.strokeStyle = n.lv > .5 ? rib[k] : mix(rib[k], '#74899c', .5); g.lineWidth = 8; g.beginPath(); g.moveTo(x0 * .3, y0 * .4); for (let i = 1; i <= 7; i++) { const u = i / 7, sp = Math.min(1, w); g.lineTo(x0 * .3 + windSide * l * u * (.1 + 1.25 * sp) + (k - 1) * 26 * Math.sin(u * 1.9) * (1 - sp) + Math.sin(t * 1.5 + k) * 3 * u, y0 * .4 + l * u * (1 - sp) * (.92 - Math.abs(k - 1) * .14) + (k - 1) * 24 * u * sp + Math.sin(t * 16 - u * 6 + k * 1.4) * 8 * u * sp); } g.stroke(); } ball(g, 0, 0, 14, n.lv > .5 ? '#ef7d5c' : '#a8847f'); g.restore();
        },
        [STATION](g, n) { spot(g, 'gold', 0, -200, 46, n.lv * (.6 + .3 * Math.sin(t * 4))); g.globalAlpha = 1; },
        [BELL](g, n) {
          g.save(); g.translate(0, -196); g.save(); g.rotate(bell.a * .55); g.fillStyle = n.lv > .5 ? '#b77a1a' : '#6f6a66'; g.translate(0, 96); g.rotate(-bell.v * .06); g.fillRect(-4, 0, 8, 16); ball(g, 0, 20, 12, n.lv > .5 ? '#ef7d5c' : '#a8847f'); g.restore(); g.rotate(bell.a); two(g, bellL, n.lv, -65, -14, 130, 130); if (n.lv > .02) { g.globalCompositeOperation = 'lighter'; spot(g, 'gold', -18, 48, 50, n.lv * (.2 + n.boost * .3)); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } g.restore();
        },
      };
      function drawNode(g, n) {
        const sh = 1 - Math.min(.5, n.z / 400); g.globalAlpha = .85 * sh; g.drawImage(shadow, n.x - 165 * n.s * sh + 16, n.y - 38 * n.s, 330 * n.s * sh, 92 * n.s * sh); g.globalAlpha = 1;
        if (n.i === BAT && night > .02) { spot(g, 'gold', n.x, n.y - n.z - 110, 300, night * (.55 + n.boost * .25)); g.globalAlpha = 1; }
        const gl = n.lv * (.34 + night * .66 + n.boost * .14); if (gl > .01 && n.z < 1) { g.globalAlpha = Math.min(1, gl); g.drawImage(glow[n.i === BAT ? 'gold' : COL[n.i]], n.x - 210 * n.s, n.y - 66 * n.s, 420 * n.s, 150 * n.s); g.globalAlpha = 1; }
        g.save(); g.translate(n.x, n.y - n.z); g.scale(n.s * (1 - n.sq * .7), n.s * (1 + n.sq));
        if (n.i === BAT) g.drawImage(batL, -LX, -LY, LW, LH); else two(g, L[n.i], n.lv, -LX, -LY, LW, LH);
        part[n.i](g, n); g.restore();
        if (n.i === STATION) flag(g, n.x, n.y - n.z - 292 * n.s, 40 * n.s, 24 * n.s, n.on ? '#ef7d5c' : '#a08a90'), g.fillStyle = '#5f7f9b', g.fillRect(n.x - 2.5, n.y - n.z - 294 * n.s, 5, 50 * n.s);
      }
      function drawPin(g, o, i) { // かざぐるま: 風が目に見える
        const x = o.x, y = o.y - o.z; g.globalAlpha = .5; g.drawImage(shadow, x - 30, o.y - 9, 74, 22); g.globalAlpha = 1; g.fillStyle = lin(g, x - 5, 0, x + 5, 0, 0, '#fff6dc', 1, '#b9a886'); rr(g, x - 4.5, y - 88, 9, 90, 4); g.fill(); g.save(); g.translate(x, y - 90); g.rotate(pinA + i); for (let k = 0; k < 4; k++) { g.rotate(TAU / 4); g.fillStyle = mix(['#ef8a68', '#f6c927'][(k + i) % 2], '#26365e', night * .35); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(6, -40, 38, -34); g.quadraticCurveTo(28, -8, 0, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(6, -40, 38, -34); g.quadraticCurveTo(14, -26, 0, 0); g.fill(); } g.restore(); ball(g, x, y - 90, 7, '#fff3c4');
      }
      function drawTerm(g, n) {
        const p = tm(n.i), w = n.wink > 0 ? Math.abs(Math.sin(n.wink * 9)) * n.wink : 0, idle = n.i === BAT && phase === 'play' ? .5 + .5 * Math.sin(t * 2.6) : 0, k = (n.s * .5 + .5) * (1 + n.near * .2 + n.tp * .1 + w * .16 + idle * .05), r = 64 * k;
        if (n.lv > .02) spot(g, 'gold', p[0], p[1], 104 * k, n.lv * (.5 + .16 * Math.sin(t * 3 + n.i) + n.tp * .4 + night * .2));
        if (n.near > .02) spot(g, 'white', p[0], p[1], 110 * k, n.near * .75); g.globalAlpha = 1;
        g.drawImage(termL[0], p[0] - 62 * k, p[1] - 60 * k, 128 * k, 128 * k); const lv = Math.max(n.lv, w * .7); if (lv > .01) { g.globalAlpha = lv; g.drawImage(termL[1], p[0] - 62 * k, p[1] - 60 * k, 128 * k, 128 * k); g.globalAlpha = 1; }
        const hot = Math.max(idle * .8, n.near, w); if (hot > .03) { const e = n.i === BAT ? (t * .8) % 1 : (t * 1.6) % 1; g.strokeStyle = `rgba(255,240,160,${hot * (1 - e)})`; g.lineWidth = 7 * (1 - e) + 1; g.beginPath(); g.arc(p[0], p[1], r * .86 + e * 34, 0, TAU); g.stroke(); }
      }
      function drawTrain(g) {
        const lv = nodes[STATION].lv, y = 1000; g.fillStyle = 'rgba(28,40,66,.3)'; oval(g, trn.x - trn.n * 79 + 11, y + 5, trn.n * 83, 12);
        for (let c = trn.n - 1; c >= 0; c--) { const x = trn.x - 150 - c * 158, b = Math.sin(trn.r * .5 + c * 1.7) * Math.min(1.6, trn.v * .008), jl = trn.v * .00004; if (x > 1610 || x < -400) continue;
          if (c < trn.n - 1) { g.fillStyle = '#3f546b'; g.fillRect(x - 12, y - 28, 18, 7); }
          g.save(); g.translate(x, y + b); g.transform(1, 0, -jl, 1, 0, 0); two(g, cars[c && 1 + (c - 1) % 2], lv, -2, -98, 156, 104); g.restore();
          for (const q of [32, 60, 96, 122]) { g.save(); g.translate(x + q, y - 9); g.rotate(trn.r); g.drawImage(tyre, -14, -14, 28, 28); g.restore(); }
          if (lv > .02) { spot(g, 'gold', x + 76, y - 56, 104, lv * (.16 + night * .3)); g.globalAlpha = 1; } }
        if (lv > .02) { g.globalAlpha = lv * (.4 + night * .6); g.drawImage(beam, trn.x - 4, y - 92, 240, 120); spot(g, 'white', trn.x - 5, y - 32, 26, lv); g.globalAlpha = 1; }
      }
      function drawRew(g, r) {
        const u = smooth(r.t / r.dur), k = (1 - u) * (N - 1), P = r.pts, i0 = Math.min(N - 2, k | 0), f = k - i0, ex = lerp(P[i0][0], P[i0 + 1][0], f), ey = lerp(P[i0][1], P[i0 + 1][1], f);
        g.beginPath(); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i <= i0; i++) g.lineTo(P[i][0], P[i][1]); g.lineTo(ex, ey);
        let a = Math.atan2(ey - P[i0][1], ex - P[i0][0]), x = ex, y = ey, st = 13 * Math.min(1, u * 5) * (.35 + .65 * (1 - u)); if (f < .01 && i0 > 0) a = Math.atan2(ey - P[i0 - 1][1], ex - P[i0 - 1][0]);
        for (let i = 0; i < 26; i++) { a += r.sg * (.3 + i * .014); x += Math.cos(a) * st; y += Math.sin(a) * st; st *= .955; g.lineTo(x, y); }
        cable(g, r.live, 0); g.drawImage(plugL, x - 16, y - 16, 34, 34); if (r.live) { spot(g, 'gold', x, y, 40, .8); g.globalAlpha = 1; }
      }

      function draw(g, view) {
        g.drawImage(bgDay, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        if (night > 0) { g.globalAlpha = night; g.drawImage(bgNight, BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.globalAlpha = 1; }
        // 空
        const ca = 1 - night * .82; for (let i = 0; i < 6; i++) { const w = 330 + (i * 97 % 190), x = ((i * 347 + cloudX * (.6 + (i % 3) * .3)) % 2300 + 2300) % 2300 - 440, y = [18, 96, -14, 124, 58, 6][i]; g.globalAlpha = ca * (.7 + (i % 2) * .25); g.drawImage(cloudL[i % 2], x, y, w, w * .33); } g.globalAlpha = 1;
        if (night > .05) { spot(g, 'white', 1262, 96, 100, night * .5); g.globalAlpha = night; g.fillStyle = rad(g, 1250, 82, 6, 48, 0, '#fffdf0', 1, '#ffe9a8'); dot(g, 1262, 96, 36); g.fillStyle = 'rgba(230,196,120,.35)'; dot(g, 1272, 104, 7); dot(g, 1250, 108, 5); dot(g, 1266, 84, 4);
          for (let i = 0; i < 22; i++) spot(g, 'white', (i * 317 % 1800) - 200, (i * 71 % 190) - 20, 7 + 4 * Math.sin(t * 3 + i * 2), night * (.4 + .6 * Math.abs(Math.sin(t * 1.4 + i))));
          const b = nodes[BAT]; g.globalAlpha = 1; for (let i = 0; i < wins.length; i++) { const q = wins[i], d = Math.hypot(q[0] - b.x, q[1] - b.y), l = phase === 'night' ? clamp((wave - d) / 120, 0, 1) : phase === 'swell' ? 0 : night; if (l < .05) continue; g.globalAlpha = l * night * (.75 + .25 * Math.sin(t * 2 + q[2] * 40)); g.fillStyle = q[2] < .2 ? '#ffb38a' : q[2] < .32 ? '#a8e6ff' : '#ffe37e'; g.fillRect(q[0] - 1, q[1] - 1, 10, 13); } g.globalAlpha = 1; }
        // 光の花
        g.globalCompositeOperation = 'lighter';
        for (const b of blooms) { if (b.t < 0) continue; if (b.t < .55) { const u = 1 - Math.pow(1 - b.t / .55, 2); spot(g, b.c, b.x, lerp(b.y0, b.y, u), 22, .9); spot(g, 'white', b.x, lerp(b.y0, b.y, Math.max(0, u - .08)), 9, .8); } else { const u = (b.t - .55) / 1.95, e = 1 - Math.pow(1 - Math.min(1, u * 1.6), 3), fa = clamp((1 - u) * 1.8, 0, 1); for (let q = 0; q < 3; q++) for (let i = 0; i < 6 + q * 5; i++) { const a = b.a + i * TAU / (6 + q * 5), R = b.R * e * (.34 + q * .33); spot(g, q === 1 ? b.c2 : b.c, b.x + Math.cos(a) * R, b.y + Math.sin(a) * R + u * u * 26, (23 - q * 2) * (1 - u * .4), fa * (.75 + .25 * Math.sin(t * 14 + i))); } spot(g, b.c, b.x, b.y, 120 * (1 - u), fa * .4); } }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;

        if (night > .02) { const k = night * (phase === 'night' ? clamp(wave / 500, 0, 1) : .2); g.globalAlpha = k * .42; g.drawImage(glow.gold, 683 - 900, 610 - 400, 1800, 800); g.globalAlpha = 1; }
        // 町（奥から手前へ）
        const list = []; for (const n of nodes) list.push([n.y, 0, n]); trees3.forEach((o, i) => list.push([o.y, 1, o, i])); pins.forEach((o, i) => list.push([o.y, 2, o, i])); list.push([bud.y, 3, bud]); list.sort((a, b) => a[0] - b[0]);
        for (const [, k, o, i] of list) {
          if (k === 0) drawNode(g, o);
          else if (k === 1) { g.save(); g.translate(o.x, o.y - o.z); g.transform(1, 0, Math.sin(t * 1.4 + i) * .02 - wind * .1 + Math.sin(wphase + i) * .03 * Math.abs(wind), 1, 0, 0); g.scale(o.s, o.s); g.drawImage(trees[i][0], -60, -142, 130, 150); if (night > .01) { g.globalAlpha = night; g.drawImage(trees[i][1], -60, -142, 130, 150); if (bulbs > .1) for (let q = 0; q < 7; q++) spot(g, COLS[(q + i) % 5], [-28, -6, 22, 34, 8, -20, -38][q], [-108, -122, -112, -84, -62, -66, -86][q], 17, night * bulbs * clamp((wave - 300) / 200, 0, 1) * (.6 + .4 * Math.sin(t * 5 + q * 2))); g.globalAlpha = 1; } g.restore(); }
          else if (k === 2) drawPin(g, o, i);
          else { const p = phase === 'night', lk = p ? [trn.x - 230, 900] : drag ? [drag.x, drag.y] : look, j = clamp(joy, 0, 1), hopY = j > 0 ? Math.abs(Math.sin(t * 8)) * (p ? 26 : 13) * j : 0; g.globalAlpha = .7; g.drawImage(shadow, o.x - 56, o.y - 17, 124, 38); g.globalAlpha = 1; api.buddy(g, { x: o.x, y: o.y - o.z - hopY + Math.sin(t * 2) * 1.2, s: 1.12, lookX: (lk[0] - o.x) / 320, lookY: (lk[1] - o.y + 80) / 300, joy: j, blink: t % 3.9 < .13, tilt: Math.sin(t * (j ? 8 : 1.3)) * (.02 + j * .06) }); }
        }
        // けむり
        for (const s of smoke) { const u = s.t / (s.h ? 2.6 : .95), a = s.h ? Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u) * .7 : (1 - u) * .8; const r = s.r * (1.5 + u * 3); g.globalAlpha = a * (1 - night * .55); g.drawImage(smokeL, s.x - r, s.y - r, r * 2, r * 2); } g.globalAlpha = 1;

        // 駅から線路へのびる電線、電車、手前の茂み
        { const S = nodes[STATION], p = tm(STATION); if (S.z < 2) { g.strokeStyle = '#35495f'; g.lineCap = 'round'; g.lineWidth = 14; g.beginPath(); g.moveTo(p[0], p[1] + 30); g.lineTo(p[0], 984); g.stroke(); g.strokeStyle = mix('#7e96aa', '#ffc61c', S.lv); g.lineWidth = 9; g.stroke(); if (S.lv > .1) { for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; spot(g, 'gold', p[0], p[1] + 40 + u * 64, 15, S.lv); } g.globalAlpha = 1; } } }
        drawTrain(g);
        for (let k = 0; k < 2; k++) { const a = k ? night : 1; if (a < .01) continue; g.globalAlpha = a; g.drawImage(bushL[k], -186, 918, 300, 150); g.save(); g.translate(1552, 918); g.scale(-1, 1); g.drawImage(bushL[k], 0, 0, 300, 150); g.restore(); } g.globalAlpha = 1;

        // 花びら
        for (const q of petals) { g.save(); g.translate(q.x, q.y); g.rotate(q.a + q.t * 4); g.globalAlpha = clamp((q.life - q.t) * 2, 0, 1) * Math.min(1, q.t * 5); g.fillStyle = q.c; g.beginPath(); g.ellipse(0, 0, q.r, q.r * .55 * (.5 + .5 * Math.abs(Math.cos(q.t * 5))), 0, 0, TAU); g.fill(); g.restore(); }

        // 線の影 → 端子 → 線 → 差しこみ
        g.lineCap = g.lineJoin = 'round'; g.strokeStyle = 'rgba(28,40,66,.2)'; g.lineWidth = 13; g.save(); g.translate(12, 24); for (const w of wires) { trace(g, w.r, .03, .97); g.stroke(); } if (drag && drag.far > 14) { trace(g, drag.r, 0, 1); g.stroke(); } g.restore();
        for (const n of nodes) drawTerm(g, n);
        for (const w of wires) drawWire(g, w); for (const r of rews) drawRew(g, r);
        if (drag && drag.far > 14) { const on = nodes[drag.i].on; trace(g, drag.r, 0, 1); if (on) { g.strokeStyle = 'rgba(255,214,70,.3)'; g.lineWidth = 32; g.stroke(); } cable(g, on, .4); }
        for (const w of wires) for (const e of [w.a, w.b]) { const p = tm(e); g.drawImage(plugL, p[0] - 27, p[1] - 26, 56, 56); }
        g.globalCompositeOperation = 'lighter'; for (const w of wires) drawFlow(g, w);
        for (const q of pulses) { const p = at(q.w.r, q.d > 0 ? q.s : 1 - q.s); spot(g, 'gold', p[0], p[1], 46, 1); spot(g, 'white', p[0], p[1], 20, 1); }
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        if (bulbs > .01) wires.forEach((w, i) => drawBulbs(g, w, i));
        if (drag && drag.far > 14) { const on = nodes[drag.i].on, p = tm(drag.i), z = 1 + (drag.snap >= 0 ? .25 : 0) + .05 * Math.sin(t * 12); g.globalAlpha = 1; g.drawImage(plugL, p[0] - 27, p[1] - 26, 56, 56); if (on) { g.globalCompositeOperation = 'lighter'; const k = Math.max(2, Math.round(Math.hypot(drag.px - p[0], drag.py - p[1]) / 62)); for (let i = 0; i < k; i++) { const q = at(drag.r, (i + (t * 2.9) % 1) / k); spot(g, 'gold', q[0], q[1], 19, .95); } spot(g, 'gold', drag.px, drag.py, 74, .9); g.globalCompositeOperation = 'source-over'; } g.globalAlpha = 1; g.drawImage(plugL, drag.px - 40 * z, drag.py - 39 * z, 84 * z, 84 * z); }
        // 輪と粒
        for (const r of rings) { const u = r.t / r.d, e = 1 - (1 - u) * (1 - u); g.strokeStyle = rgba(HEX[r.col], (1 - u) * .9); g.lineWidth = Math.max(.5, r.w * (1 - u * .7)); g.beginPath(); g.arc(r.x, r.y, lerp(r.r0, r.r1, e), 0, TAU); g.stroke(); }
        for (const q of ps) { const u = q.t / q.life; spot(g, q.col, q.x, q.y, q.r * 2.3 * (1 - u * .5), 1 - u * u); g.globalAlpha = 1 - u * u; g.fillStyle = '#fffbe6'; dot(g, q.x, q.y, q.r * .42 * (1 - u * .6)); }
        if (phase === 'night' && wave < 1500) { const b = nodes[BAT], a = clamp(1.25 - wave / 1200, 0, 1) * .26, r1 = wave + 60, r0 = Math.max(0, wave - 240); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(b.x, b.y - 60, r0, b.x, b.y - 60, r1); q.addColorStop(0, 'rgba(255,196,60,0)'); q.addColorStop(.7, `rgba(255,206,84,${a})`); q.addColorStop(.86, `rgba(255,240,190,${a * 1.35})`); q.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = q; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.globalCompositeOperation = 'source-over'; }
        if (flash > 0) { g.globalCompositeOperation = 'lighter'; spot(g, 'gold', nodes[BAT].x, nodes[BAT].y - 100, 760, flash * .34); g.globalCompositeOperation = 'source-over'; }
        g.globalAlpha = 1;
      }

      const r2 = v => Math.round(v * 100) / 100;
      return {
        update, draw, down, move, up, hint,
        state: () => ({ t: r2(t), phase, layout: lay, on: nodes.map(n => n.on ? 1 : 0), wires: wires.map(w => [w.a, w.b, r2(w.fill)]), drag: drag ? drag.i : -1, parades, night: r2(night), wheel: r2(wheel.a), fan: r2(fan.a), train: r2(trn.x), bell: r2(bell.a), signal: sig.i, beat: beatId, cloud: r2(cloudX) }),
        dispose() { if (hum) { hum.stop(); hum = null; } },
      };
    },

    /* ================= おもちゃ箱の小窓 ================= */
    thumb(g, t) {
      const T = 3.4, u = t % T, on = u < .95 ? 0 : u < 2.95 ? Math.min(1, (u - .95) * 5) : Math.max(0, 1 - (u - 2.95) * 2.6), sp = Math.min(1, u / .95), sm = v => v * v * (3 - 2 * v), pop = u > .95 ? Math.exp(-(u - .95) * 4) * Math.sin((u - .95) * 17) * .12 : 0;
      g.fillStyle = lin(g, 0, 0, 0, 210, 0, mix('#93a8bb', '#1b2a58', on), .55, mix('#f3dca4', '#4a5a92', on), .56, mix('#a9bac2', '#33456f', on), 1, mix('#8398a7', '#1f2d54', on)); g.fillRect(0, 0, 300, 210);
      // 電池
      g.fillStyle = 'rgba(28,40,66,.3)'; oval(g, 80, 178, 54, 12);
      g.fillStyle = lin(g, 36, 0, 116, 0, 0, '#3e566e', .22, '#8fa9bd', .6, '#4e6a85', 1, '#2f4258'); rr(g, 36, 84, 80, 94, 12); g.fill();
      g.fillStyle = lin(g, 36, 0, 116, 0, 0, '#e0a818', .22, '#fff0a4', .6, '#f8c61f', 1, '#bd8412'); rr(g, 36, 58, 80, 50, 12); g.fill();
      g.fillStyle = lin(g, 60, 0, 92, 0, 0, '#c08a4c', .3, '#ffe3b2', 1, '#a06a38'); rr(g, 60, 44, 32, 18, 5); g.fill();
      g.fillStyle = '#fff0c9'; rr(g, 50, 88, 52, 66, 18); g.fill(); g.fillStyle = lin(g, 0, 96, 0, 150, 0, '#fff6b0', 1, '#ffb21e'); rr(g, 57, 95, 38, 52, 13); g.fill();
      g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 3; i++) dot(g, 66 + i * 10, 142 - ((t * .6 + i * .37) % 1) * 40, 3.5);
      // 家
      g.save(); g.translate(222, 178); g.scale(1 - pop, 1 + pop); const wall = mix('#b9b37e', '#ffd23c', on), roof = mix('#6d8397', '#4f78a0', on);
      g.fillStyle = 'rgba(28,40,66,.3)'; oval(g, 6, 0, 66, 12);
      if (on > 0) { g.fillStyle = rad(g, 0, -50, 10, 120, 0, `rgba(255,226,120,${on * .75})`, 1, 'rgba(255,214,90,0)'); g.fillRect(-122, -172, 200, 204); }
      g.fillStyle = lin(g, -48, 0, 48, 0, 0, hi(wall, .3), 1, lo(wall, .18)); rr(g, -48, -78, 96, 78, 7); g.fill();
      g.fillStyle = lin(g, -50, -130, 60, -70, 0, hi(roof, .35), 1, lo(roof, .25)); g.beginPath(); g.moveTo(-66, -70); g.lineTo(0, -132); g.lineTo(66, -70); g.closePath(); g.fill();
      g.fillStyle = mix('#54697e', '#fff3a0', on); for (const x of [-36, 8]) { rr(g, x, -58, 28, 30, 5); g.fill(); } g.fillStyle = mix('#54697e', '#ffe27a', on); dot(g, 0, -92, 10); g.restore();
      // 線と光の粒
      const X = s => 92 + s * 118, Y = s => 172 + Math.sin(s * Math.PI) * 17 + Math.sin(t * 3 + s * 4) * 1.5, line = (a, b) => { g.beginPath(); g.moveTo(X(a), Y(a)); for (let i = 1; i <= 8; i++) { const s = a + (b - a) * i / 8; g.lineTo(X(s), Y(s)); } };
      g.lineCap = 'round'; line(0, 1); g.strokeStyle = '#3a4f66'; g.lineWidth = 11; g.stroke(); g.strokeStyle = '#8299ab'; g.lineWidth = 7; g.stroke();
      line(0, sm(sp)); g.strokeStyle = '#ffc61c'; g.lineWidth = 8; g.stroke();
      for (const [x, y, o] of [[80, 172, 1], [222, 172, on]]) { g.fillStyle = '#fff6d8'; dot(g, x, y, 17); g.fillStyle = mix('#5b7186', '#ffc22e', o); dot(g, x, y, 12); }
      for (let i = 0; i < 4; i++) { const s = ((t * 1.05 + i / 4) % 1); if (s > sm(sp)) continue; g.fillStyle = 'rgba(255,238,130,.5)'; dot(g, X(s), Y(s), 11); g.fillStyle = '#fffdf0'; dot(g, X(s), Y(s), 5.5); }
      if (sp < 1) { g.fillStyle = 'rgba(255,244,170,.7)'; dot(g, X(sm(sp)), Y(sm(sp)), 15); g.fillStyle = '#fff'; dot(g, X(sm(sp)), Y(sm(sp)), 8); }
    },
  });
})();
