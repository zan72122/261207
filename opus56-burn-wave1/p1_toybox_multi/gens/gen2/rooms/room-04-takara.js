(() => {
'use strict';
const TAU = Math.PI * 2;

/* ================= 小さな絵の道具 ================= */
const stops = (q, cs) => { cs.forEach((c, i) => (Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (cs.length - 1), c))); return q; };
const lin = (g, x0, y0, x1, y1, ...cs) => stops(g.createLinearGradient(x0, y0, x1, y1), cs);
const rad = (g, x, y, r, ...cs) => stops(g.createRadialGradient(x - r * .35, y - r * .4, r * .04, x, y, r), cs);
const disc = (g, x, y, r) => stops(g.createRadialGradient(x, y, 0, x, y, r), []);
const el = (g, x, y, rx, ry, fill, rot = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
const poly = (g, pts, fill) => { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
const line = (g, pts, color, w, cap = 'round') => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = cap; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
const goldFill = (g, x0, y0, x1, y1) => lin(g, x0, y0, x1, y1, '#fff8cf', '#ffdc62', '#f0ab34', '#ffe384', '#d18424');
// カットのある宝石
function gem(g, K, x, y, r, c) {
  g.fillStyle = K.tone(c, -.42); g.beginPath(); g.arc(x, y + r * .1, r * 1.12, 0, TAU); g.fill();
  const P = []; for (let i = 0; i < 8; i++) P.push([x + Math.cos(i * TAU / 8 + .39) * r, y + Math.sin(i * TAU / 8 + .39) * r]);
  for (let i = 0; i < 8; i++) { const a = P[i], b = P[(i + 1) % 8], m = (a[0] + b[0]) / 2 - x, n = (a[1] + b[1]) / 2 - y, l = (-m - n) / r; poly(g, [[x, y], a, b], K.tone(c, l > 0 ? l * .42 : l * .26)); }
  const Q = P.map(p => [x + (p[0] - x) * .55, y + (p[1] - y) * .55]); poly(g, Q, K.tone(c, .22)); poly(g, [Q[3], Q[4], Q[5], [x, y]], K.tone(c, .6));
  el(g, x - r * .34, y - r * .42, r * .17, r * .11, 'rgba(255,255,255,.95)', -.7);
}

/* ================= 宝もの（±50 の箱の中、中心が原点） ================= */
const TREASURE = {
  crown(g, K) {
    g.save(); g.scale(.92, .92); g.translate(0, 5);
    el(g, 0, 6, 39, 20, lin(g, 0, -14, 0, 26, '#ef6a72', '#a32a4c'));
    const up = [[-49, -16], [-26, -31], [0, -43], [26, -31], [49, -16]], dn = [[-34, 3], [-12, -1], [12, -1], [34, 3]];
    const path = () => { g.beginPath(); g.moveTo(-40, 33); g.quadraticCurveTo(-44, 10, up[0][0], up[0][1]); for (let i = 0; i < 4; i++) { const a = up[i], d = dn[i], b = up[i + 1]; g.quadraticCurveTo(a[0] * .86, a[1] * .4 + 4, d[0], d[1]); g.quadraticCurveTo(b[0] * .98 - 5 + i * 2.4, b[1] * .45 + 4, b[0], b[1]); } g.quadraticCurveTo(44, 10, 40, 33); g.quadraticCurveTo(0, 48, -40, 33); g.closePath(); };
    path(); g.fillStyle = goldFill(g, -44, -36, 44, 40); g.fill(); g.save(); path(); g.clip();
    g.fillStyle = 'rgba(178,96,20,.32)'; g.beginPath(); g.moveTo(16, -50); g.quadraticCurveTo(30, 10, 22, 52); g.lineTo(60, 52); g.lineTo(60, -50); g.fill();
    g.strokeStyle = 'rgba(255,255,235,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-36, 30); g.quadraticCurveTo(-41, 10, -46, -10); g.stroke();
    g.strokeStyle = 'rgba(176,98,24,.7)'; g.lineWidth = 2.4; for (const y of [13, 31]) { g.beginPath(); g.moveTo(-46, y); g.quadraticCurveTo(0, y + 15, 46, y); g.stroke(); }
    g.strokeStyle = 'rgba(255,250,214,.9)'; g.lineWidth = 2; for (const y of [15.5, 33.5]) { g.beginPath(); g.moveTo(-46, y); g.quadraticCurveTo(0, y + 15, 46, y); g.stroke(); } g.restore();
    gem(g, K, 0, 28.5, 8.6, '#ee3d5d'); gem(g, K, -23, 25.5, 6.6, '#2f9ee8'); gem(g, K, 23, 25.5, 6.6, '#35b878');
    for (const [i, p] of up.entries()) K.ball(g, p[0], p[1] - 3, i === 2 ? 7.5 : 6, i === 2 ? '#ff6d86' : '#ffd24d'); g.restore();
  },
  musicbox(g, K) {
    K.shadow(g, 0, 45, 46, 7, .3);
    line(g, [[40, 20], [49, 20], [49, 6]], '#d9952f', 5); K.ball(g, 49, 4, 5.5, '#ffd24d');
    K.block(g, -40, -8, 80, 50, 8, '#f58ba9', { lip: 4 });
    g.fillStyle = lin(g, 0, -34, 0, -6, '#ffd3dd', '#ef7698'); K.rr(g, -43, -32, 86, 28, 13); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; K.rr(g, -34, -28, 50, 6, 3); g.fill();
    g.fillStyle = goldFill(g, -44, -8, 44, 0); K.rr(g, -44, -9, 88, 7, 3.5); g.fill(); g.fillStyle = goldFill(g, -40, 34, 40, 42); K.rr(g, -42, 36, 84, 7, 3.5); g.fill();
    g.fillStyle = '#fff4e2'; g.beginPath(); g.arc(0, 16, 15, 0, TAU); g.fill(); g.fillStyle = '#ee4f74'; K.heartPath(g, 0, 16, 9.5); g.fill(); el(g, -4, 12, 2.6, 1.8, 'rgba(255,255,255,.8)', -.6);
    for (const x of [-29, 29]) for (const y of [6, 27]) K.ball(g, x, y, 3.4, '#ffd968'); for (const x of [-34, 34]) K.ball(g, x, 44, 4.5, '#e8a02c');
    K.ball(g, 0, -37, 6.5, '#ffd24d');
  },
  egg(g, K) {
    const path = () => { g.beginPath(); g.moveTo(0, -48); g.bezierCurveTo(25, -48, 39, -10, 39, 11); g.bezierCurveTo(39, 34, 22, 48, 0, 48); g.bezierCurveTo(-22, 48, -39, 34, -39, 11); g.bezierCurveTo(-39, -10, -25, -48, 0, -48); g.closePath(); };
    path(); g.fillStyle = rad(g, 0, 0, 56, '#ffffff', [.35, '#fff3d6'], [.75, '#f3d3a0'], '#d59a68'); g.fill(); g.save(); path(); g.clip();
    for (const [x, y, r, c] of [[-20, -8, 11, '#59c3b6'], [13, -24, 9, '#59c3b6'], [16, 10, 13, '#59c3b6'], [-8, 26, 10, '#59c3b6'], [-33, 22, 8, '#59c3b6'], [-4, 4, 5, '#ff9d7d'], [32, -8, 6, '#ff9d7d'], [-14, -33, 5, '#ff9d7d'], [20, 36, 6, '#ff9d7d']]) { el(g, x, y, r, r * .92, K.tone(c, -.08), .3); el(g, x - r * .15, y - r * .2, r * .74, r * .62, K.tone(c, .2), .3); }
    g.fillStyle = 'rgba(140,70,60,.16)'; g.beginPath(); g.moveTo(24, -50); g.quadraticCurveTo(30, 26, -20, 50); g.lineTo(60, 60); g.lineTo(60, -50); g.fill(); g.restore();
    el(g, -14, -25, 7, 11, 'rgba(255,255,255,.85)', .5);
  },
  key(g, K) {
    g.save(); g.rotate(-.62); g.scale(1.22, 1.22); g.translate(-3, 0); const c = goldFill(g, -30, -16, 34, 18);
    g.fillStyle = '#b56a1c'; K.rr(g, -6, -3.5, 54, 11, 5); g.fill(); g.fillStyle = c; K.rr(g, -6, -6, 54, 11, 5); g.fill(); for (const x of [28, 40]) { g.fillStyle = '#c67a22'; K.rr(g, x, 2, 8, 19, 3); g.fill(); g.fillStyle = c; K.rr(g, x - 1, 1, 8, 18, 3); g.fill(); }
    g.fillStyle = 'rgba(255,255,240,.8)'; K.rr(g, 2, -4, 40, 2.6, 1.3); g.fill();
    g.fillStyle = '#b56a1c'; g.beginPath(); for (const [x, y] of [[-35, 1], [-20, -13], [-20, 17]]) { g.moveTo(x + 14, y + 1); g.arc(x, y + 1, 14, 0, TAU); } g.fill();
    g.fillStyle = c; g.beginPath(); for (const [x, y] of [[-35, -1], [-20, -15], [-20, 14]]) { g.moveTo(x + 14, y); g.arc(x, y, 14, 0, TAU); } g.fill(); gem(g, K, -23, 0, 10, '#38b6e8');
    for (const [x, y] of [[-37, -4], [-23, -18], [-22, 11]]) el(g, x - 3, y - 4, 4, 2.4, 'rgba(255,255,255,.85)', -.7); K.rr(g, 5, -9, 6, 17, 3); g.fillStyle = c; g.fill(); g.restore();
  },
  star(g, K) {
    const O = [], I = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; O.push([Math.cos(a) * 48, Math.sin(a) * 48 + 3]); I.push([Math.cos(a + TAU / 10) * 25, Math.sin(a + TAU / 10) * 25 + 3]); }
    g.lineJoin = 'round'; g.strokeStyle = '#5b46b4'; g.lineWidth = 7; g.beginPath(); for (let i = 0; i < 5; i++) { g.lineTo(...O[i]); g.lineTo(...I[i]); } g.closePath(); g.stroke();
    const C = ['#ffd0f4', '#a98bff', '#7fd8ff', '#6f7df2', '#8f79f0', '#b58cff', '#ff9ee0', '#8a6ff0', '#fff0ff', '#c79bff']; for (let i = 0; i < 5; i++) { poly(g, [[0, 3], I[(i + 4) % 5], O[i]], C[i * 2]); poly(g, [[0, 3], O[i], I[i]], C[i * 2 + 1]); }
    g.globalAlpha = .55; K.starPath(g, 0, 3, 24, Math.PI, 5, .5); g.fillStyle = lin(g, -20, -20, 20, 26, '#ffffff', '#ffc9f2', '#9fc8ff'); g.fill(); g.globalAlpha = 1;
    line(g, [[-4, -30], [0, -40]], 'rgba(255,255,255,.95)', 4); el(g, -30, -8, 6, 2.6, 'rgba(255,255,255,.9)', .3);
  },
  shell(g, K) {
    g.save(); g.scale(.86, .9); g.translate(0, 4);
    const fan = (cy, R, a0, a1, c0, c1, n) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n, w = (a1 - a0) / n * .62; g.fillStyle = lin(g, 0, cy, Math.cos(a) * R, cy + Math.sin(a) * R, c1, i % 2 ? c0 : K.tone(c0, .35)); g.beginPath(); g.moveTo(0, cy); g.lineTo(Math.cos(a - w) * R * .9, cy + Math.sin(a - w) * R * .9); g.arc(Math.cos(a) * R * .88, cy + Math.sin(a) * R * .88, R * w * 1.02, a - 1.7, a + 1.7); g.closePath(); g.fill(); } };
    el(g, 0, 40, 40, 6, 'rgba(90,40,70,.2)'); fan(26, 72, -Math.PI + .5, -.5, '#ff9fb4', '#d94f7b', 9);
    el(g, 0, 22, 40, 14, lin(g, 0, 8, 0, 36, '#a63e6b', '#ffd6dd')); K.glow(g, 0, 12, 36, '#fff4d8', .8, false);
    K.ball(g, 0, 11, 15.5, '#fbeef6', { shine: .95 }); el(g, 5, 17, 6, 4, 'rgba(255,190,220,.5)', .6);
    g.fillStyle = lin(g, 0, 20, 0, 46, '#ffd9df', '#f07f9e'); g.beginPath(); g.moveTo(-46, 20); for (let i = 0; i < 7; i++) { const x = -46 + i * 92 / 7; g.quadraticCurveTo(x + 6.5, 13 + Math.abs(i - 3) * 1.2, x + 92 / 7, 21 + (i === 6 ? -1 : 2)); } g.quadraticCurveTo(38, 46, 0, 47); g.quadraticCurveTo(-38, 46, -46, 20); g.fill();
    g.strokeStyle = 'rgba(190,60,105,.42)'; g.lineWidth = 2; for (let i = 1; i < 7; i++) { const x = -46 + i * 92 / 7; g.beginPath(); g.moveTo(x, 23); g.quadraticCurveTo(x * .8, 36, x * .3, 45); g.stroke(); } g.restore();
  },
  cup(g, K) {
    const c = goldFill(g, -34, -40, 34, 40); g.strokeStyle = '#d18b2a'; g.lineWidth = 7; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 28, -26); g.bezierCurveTo(d * 54, -30, d * 50, 6, d * 21, 4); g.stroke(); } g.strokeStyle = '#ffe48a'; g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 28, -28); g.bezierCurveTo(d * 53, -32, d * 49, 4, d * 21, 2); g.stroke(); }
    el(g, 0, 41, 28, 7, '#b9721f'); el(g, 0, 38, 28, 7, c); g.fillStyle = c; g.beginPath(); g.moveTo(-6, 12); g.quadraticCurveTo(-5, 30, -17, 38); g.lineTo(17, 38); g.quadraticCurveTo(5, 30, 6, 12); g.fill(); K.ball(g, 0, 21, 8, '#ffcf45');
    g.fillStyle = c; g.beginPath(); g.moveTo(-34, -36); g.bezierCurveTo(-34, 2, -20, 16, 0, 16); g.bezierCurveTo(20, 16, 34, 2, 34, -36); g.closePath(); g.fill();
    g.fillStyle = 'rgba(170,88,16,.28)'; g.beginPath(); g.moveTo(12, -36); g.bezierCurveTo(16, 0, 10, 12, 0, 16); g.bezierCurveTo(20, 16, 34, 2, 34, -36); g.fill();
    el(g, 0, -36, 34, 9, '#fff0a8'); el(g, 0, -35, 29, 6.5, lin(g, 0, -42, 0, -28, '#a35d1a', '#e89a35')); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-22, -14, 3.6, 13, .18, 0, TAU); g.fill();
    gem(g, K, 0, -9, 9, '#e8486f'); gem(g, K, -18, -11, 5.4, '#46c3e8'); gem(g, K, 18, -11, 5.4, '#7bd069');
  },
  bottle(g, K) {
    g.save(); g.rotate(-.1); K.ball(g, 0, 0, 0.01, '#ffffff'); g.fillStyle = '#b3783f'; K.rr(g, 36, -9, 14, 18, 4); g.fill(); g.fillStyle = '#dca667'; K.rr(g, 36, -9, 12, 9, 3); g.fill();
    const path = () => { g.beginPath(); g.moveTo(-34, -27); g.lineTo(10, -27); g.bezierCurveTo(24, -27, 24, -10, 34, -10); g.lineTo(41, -10); g.lineTo(41, 10); g.lineTo(34, 10); g.bezierCurveTo(24, 10, 24, 28, 10, 28); g.lineTo(-34, 28); g.quadraticCurveTo(-48, 28, -48, 14); g.lineTo(-48, -13); g.quadraticCurveTo(-48, -27, -34, -27); g.closePath(); };
    path(); g.fillStyle = lin(g, 0, -27, 0, 28, 'rgba(226,250,248,.95)', 'rgba(150,222,226,.9)', 'rgba(82,176,196,.95)'); g.fill(); g.save(); path(); g.clip();
    g.fillStyle = '#2f9fc0'; g.beginPath(); g.moveTo(-60, 13); g.quadraticCurveTo(-40, 7, -24, 13); g.quadraticCurveTo(-8, 18, 10, 12); g.quadraticCurveTo(24, 8, 40, 14); g.lineTo(40, 40); g.lineTo(-60, 40); g.fill();
    poly(g, [[-36, 6], [12, 6], [5, 17], [-28, 17]], lin(g, 0, 6, 0, 18, '#e8685a', '#a83c4c')); line(g, [[-13, 6], [-13, -22]], '#8c5a34', 3);
    g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(-10, -21); g.quadraticCurveTo(14, -12, 9, 2); g.lineTo(-10, 2); g.fill(); g.fillStyle = '#ffe3b8'; g.beginPath(); g.moveTo(-16, -17); g.quadraticCurveTo(-34, -8, -33, 2); g.lineTo(-16, 2); g.fill(); poly(g, [[-13, -25], [-13, -18], [-2, -21.5]], '#ff7d5e');
    g.restore(); g.fillStyle = 'rgba(255,255,255,.8)'; K.rr(g, -38, -22, 40, 5.5, 2.7); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; K.rr(g, -42, -10, 5, 26, 2.5); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; path(); g.stroke(); g.strokeStyle = '#d9a86a'; g.lineWidth = 5; g.beginPath(); g.moveTo(31, -11); g.lineTo(31, 11); g.stroke(); g.restore();
  },
  bell(g, K) {
    K.ball(g, 0, 8, 38, '#ffc53d'); el(g, 14, 22, 22, 18, 'rgba(188,96,20,.18)', -.6);
    g.strokeStyle = '#c67f20'; g.lineWidth = 9; g.beginPath(); g.moveTo(-37.5, 5); g.quadraticCurveTo(0, 20, 37.5, 5); g.stroke(); g.strokeStyle = '#ffe79a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-37.5, 4); g.quadraticCurveTo(0, 19, 37.5, 4); g.stroke();
    g.strokeStyle = '#7e4617'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 26); g.lineTo(0, 39); g.stroke(); el(g, 0, 26, 6.5, 6.5, '#7e4617'); el(g, -15, -12, 9, 5.5, 'rgba(255,255,255,.9)', -.6);
    g.strokeStyle = '#d88f28'; g.lineWidth = 5; g.beginPath(); g.arc(0, -32, 7, 0, TAU); g.stroke();
    for (const d of [-1, 1]) { g.fillStyle = lin(g, 0, -46, d * 32, -20, '#ff8d8d', '#d8344f'); g.beginPath(); g.moveTo(0, -31); g.bezierCurveTo(d * 12, -54, d * 40, -52, d * 34, -30); g.bezierCurveTo(d * 32, -16, d * 12, -20, 0, -31); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(d * 21, -39, 8, 3.4, d * .3, 0, TAU); g.fill(); g.fillStyle = '#c22c48'; g.beginPath(); g.moveTo(0, -31); g.lineTo(d * 22, -8); g.lineTo(d * 11, -5); g.closePath(); g.fill(); }
    K.ball(g, 0, -31, 7.5, '#f2506a');
  },
  conch(g, K) {
    g.save(); g.rotate(-.42); const c = lin(g, -20, -32, 10, 34, '#fff6e2', '#ffd6a2', '#ef9a62');
    for (const [x, rx, ry] of [[36, 9, 8], [27, 13, 13], [15, 17, 19], [0, 22, 25]]) { el(g, x + 1.5, 3, rx, ry, '#c86f4c', .12); el(g, x, 0, rx, ry, c, .12); g.strokeStyle = 'rgba(222,112,72,.65)'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(x + 1, 0, rx * .72, ry * .92, .12, -1.35, 1.35); g.stroke(); } el(g, 45, -1, 6, 4.6, '#ffd6a2', .1);
    g.fillStyle = c; g.beginPath(); g.moveTo(2, -28); g.bezierCurveTo(-30, -36, -50, -16, -47, 8); g.bezierCurveTo(-44, 32, -20, 36, 2, 26); g.closePath(); g.fill();
    el(g, -24, 4, 17, 23, lin(g, -36, -10, -10, 26, '#ff9fb0', '#d65a80'), .32); el(g, -21, 5, 11, 17, lin(g, -30, -8, -12, 20, '#a83f68', '#f48aa6'), .32);
    for (const [x, y] of [[-6, -26], [8, -23], [20, -17]]) K.ball(g, x, y, 4.2, '#ffe3bb'); el(g, -30, -21, 9, 3.6, 'rgba(255,255,255,.85)', -.45); g.restore();
  },
  globe(g, K) {
    el(g, 0, 43, 38, 6, 'rgba(60,30,70,.25)'); g.fillStyle = lin(g, -34, 20, 34, 44, '#8fb8f2', '#4d79cc', '#36549f'); g.beginPath(); g.moveTo(-27, 22); g.lineTo(27, 22); g.quadraticCurveTo(38, 34, 37, 43); g.quadraticCurveTo(0, 50, -37, 43); g.quadraticCurveTo(-38, 34, -27, 22); g.fill(); g.fillStyle = goldFill(g, -30, 28, 30, 38); K.rr(g, -33, 32, 66, 5, 2.5); g.fill(); gem(g, K, 0, 34.5, 5, '#ff6d8d');
    g.save(); g.beginPath(); g.arc(0, -9, 37, 0, TAU); g.fillStyle = rad(g, 0, -9, 38, '#f4fdff', [.5, '#bfe6f7'], '#6fb1de'); g.fill(); g.clip();
    el(g, 0, 26, 44, 20, '#ffffff'); el(g, 10, 27, 40, 17, '#dcecfb'); for (const [x, y, s] of [[-19, 9, 1], [22, 12, .8]]) { g.fillStyle = '#3d9a78'; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x, y - (26 - i * 2) * s + i * 7 * s); g.lineTo(x + (6 + i * 3) * s, y - 11 * s + i * 7 * s); g.lineTo(x - (6 + i * 3) * s, y - 11 * s + i * 7 * s); g.fill(); } el(g, x, y - 22 * s, 3.4 * s, 2.4 * s, '#fff'); }
    K.block(g, -8, -5, 21, 17, 2, '#ff9b6b', { lip: 1 }); poly(g, [[-13, -4], [2.5, -18], [18, -4]], '#d9506a'); poly(g, [[-12, -6], [2.5, -19], [17, -6], [2.5, -13]], '#ffffff'); g.fillStyle = '#ffe88a'; g.fillRect(-3, 0, 6, 6); g.fillStyle = '#9a4f3a'; g.fillRect(6, 1, 5, 10);
    for (const [x, y, r] of [[-20, -26, 2.4], [-5, -33, 2], [13, -28, 2.6], [25, -14, 2], [-28, -10, 2], [-13, -15, 1.7], [22, -2, 1.7]]) el(g, x, y, r, r, '#fff'); g.restore();
    el(g, -17, -27, 11, 6, 'rgba(255,255,255,.85)', -.7); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, -9, 33, .2, 1.1); g.stroke();
  },
  lantern(g, K) {
    g.strokeStyle = '#2f7f86'; g.lineWidth = 4.5; g.beginPath(); g.arc(0, -32, 14, Math.PI * .95, TAU * 1.02); g.stroke(); el(g, 0, 44, 32, 6, '#1f5a66'); g.fillStyle = lin(g, -30, 30, 30, 44, '#79d4cf', '#2f8f95', '#1f6672'); K.rr(g, -29, 30, 58, 14, 6); g.fill();
    g.fillStyle = rad(g, 0, 4, 34, '#fffde6', [.4, '#ffe88f'], '#ff9d3c'); g.beginPath(); g.moveTo(-22, -20); g.quadraticCurveTo(-31, 8, -23, 31); g.lineTo(23, 31); g.quadraticCurveTo(31, 8, 22, -20); g.closePath(); g.fill();
    g.fillStyle = '#ff7a3a'; g.beginPath(); g.moveTo(0, -10); g.quadraticCurveTo(13, 8, 8, 18); g.quadraticCurveTo(0, 28, -8, 18); g.quadraticCurveTo(-13, 8, 0, -10); g.fill(); g.fillStyle = '#fff3a8'; g.beginPath(); g.moveTo(0, 3); g.quadraticCurveTo(7, 14, 4, 20); g.quadraticCurveTo(0, 25, -4, 20); g.quadraticCurveTo(-7, 14, 0, 3); g.fill();
    g.strokeStyle = '#2f8f95'; g.lineWidth = 4; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 21, -20); g.quadraticCurveTo(d * 30, 8, d * 22, 31); g.stroke(); } g.lineWidth = 2.4; g.beginPath(); g.moveTo(-26, 5); g.quadraticCurveTo(0, 12, 26, 5); g.stroke();
    g.fillStyle = lin(g, -26, -36, 26, -16, '#8fe0da', '#2f8f95', '#1f6672'); g.beginPath(); g.moveTo(-9, -36); g.lineTo(9, -36); g.quadraticCurveTo(14, -24, 28, -18); g.lineTo(-28, -18); g.quadraticCurveTo(-14, -24, -9, -36); g.fill(); el(g, -14, -4, 3.4, 10, 'rgba(255,255,255,.75)', .15);
  },
};
const NAMES = Object.keys(TREASURE);
const GLOWC = { crown: '#ffd24d', musicbox: '#ff9fc2', egg: '#8fe6c8', key: '#ffd24d', star: '#b59cff', shell: '#ffb0cc', cup: '#ffc04d', bottle: '#7fe0ec', bell: '#ffcf4d', conch: '#ffb98a', globe: '#a9d8ff', lantern: '#ffb44d' };
// 小さなおまけ（半径 24 くらい）
const BIT = {
  ruby: (g, K) => gem(g, K, 0, 0, 21, '#f0476a'), sapphire: (g, K) => gem(g, K, 0, 0, 21, '#3a9cf0'), emerald: (g, K) => gem(g, K, 0, 0, 21, '#36bd7e'), amethyst: (g, K) => gem(g, K, 0, 0, 21, '#a274ec'),
  coin(g, K) { el(g, 1, 2.5, 22, 22, '#b8701c'); el(g, 0, 0, 22, 22, goldFill(g, -18, -18, 18, 18)); g.strokeStyle = 'rgba(176,98,24,.6)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.stroke(); g.fillStyle = '#e39a2a'; K.starPath(g, 0, 1, 12); g.fill(); g.fillStyle = '#fff2b0'; K.starPath(g, -.8, -.6, 10.5); g.fill(); },
  starfish(g, K) { g.lineJoin = 'round'; for (const [c, w, r] of [['#d65a4c', 13, 14], ['#ff8f74', 11, 13], ['#ffb79a', 4, 12]]) { g.strokeStyle = g.fillStyle = c; g.lineWidth = w; K.starPath(g, 0, 1, r, .2, 5, .42); g.stroke(); if (w > 5) g.fill(); } for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + .2 + i * TAU / 5; el(g, Math.cos(a) * 10, 1 + Math.sin(a) * 10, 1.7, 1.7, '#fff0dc'); } },
  marble(g, K) { K.ball(g, 0, 0, 20, '#7fd6dc', { shine: .9 }); g.save(); g.beginPath(); g.arc(0, 0, 18, 0, TAU); g.clip(); g.globalAlpha = .75; for (const [c, w] of [['#ff7f9f', 8], ['#ffe27a', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-20, 10); g.bezierCurveTo(-6, -16, 6, 20, 20, -8); g.stroke(); } g.restore(); el(g, -7, -9, 4.5, 3, 'rgba(255,255,255,.95)', -.7); },
};
const BITS = Object.keys(BIT);

/* ================= いきもの ================= */
// 顔（共通の動物と同じ目・ほっぺ）
function smile(g, K, x, y, gap, o, mouth = 1) {
  const joy = o.joy || 0, lx = K.clamp(o.lookX || 0, -1, 1) * 4, ly = K.clamp(o.lookY || 0, -1, 1) * 3; g.fillStyle = 'rgba(244,120,106,.42)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * (gap + 9) + lx * .5, y + 9 + ly, 6.4, 4.4, 0, 0, TAU); g.fill(); }
  g.fillStyle = g.strokeStyle = '#46303a'; g.lineCap = 'round'; g.lineWidth = 3;
  for (const d of [-1, 1]) { const ex = x + d * gap + lx, ey = y + ly; if (o.sleep) { g.beginPath(); g.arc(ex, ey - 2, 5, .15 * Math.PI, .85 * Math.PI); g.stroke(); } else if (joy > .55) { g.beginPath(); g.arc(ex, ey + 3, 5.4, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); } else if (o.blink) { g.beginPath(); g.moveTo(ex - 4.6, ey); g.lineTo(ex + 4.6, ey); g.stroke(); } else { el(g, ex, ey, 4.4, 5.6, '#46303a'); el(g, ex - 1.3, ey - 2, 1.75, 1.75, '#fff'); } }
  if (!mouth) return; const my = y + ly + 10; if (joy > .55) { g.fillStyle = '#a8483f'; g.beginPath(); g.moveTo(x + lx - 7, my); g.quadraticCurveTo(x + lx, my + 2, x + lx + 7, my); g.quadraticCurveTo(x + lx + 4, my + 10, x + lx, my + 10); g.quadraticCurveTo(x + lx - 4, my + 10, x + lx - 7, my); g.fill(); el(g, x + lx, my + 7, 3.2, 1.9, '#ff9a8c'); } else { g.lineWidth = 2.2; g.beginPath(); g.moveTo(x + lx - 4.6, my); g.quadraticCurveTo(x + lx - 2.3, my + 3.2, x + lx, my + .4); g.quadraticCurveTo(x + lx + 2.3, my + 3.2, x + lx + 4.6, my); g.stroke(); }
}
// もぐら: 足もと（穴のふち）が原点
function mole(g, K, o) {
  const s = o.s || 1, joy = o.joy || 0, t = o.t || 0; g.save(); g.translate(o.x, o.y); g.scale(s, s * (1 + joy * .03)); g.rotate(o.tilt || 0);
  const arm = (d, a) => { g.save(); g.translate(d * 27, -32); g.scale(d, 1); g.rotate(a); el(g, 9, 0, 12, 8, '#8a6a86'); for (let i = -1; i < 2; i++) el(g, 21, i * 5, 6.5, 3.6, '#f7b1b4', i * .3); el(g, 17, 0, 9, 8.5, '#fbc3c2'); g.restore(); };
  g.fillStyle = rad(g, -6, -46, 62, '#cdb2c6', [.45, '#9d7d9c'], '#6d4f76'); g.beginPath(); g.moveTo(-31, 14); g.bezierCurveTo(-36, -40, -34, -88, 0, -88); g.bezierCurveTo(34, -88, 36, -40, 31, 14); g.closePath(); g.fill(); el(g, 0, -14, 18, 22, 'rgba(240,222,232,.55)');
  smile(g, K, 0, -54, 15, o, 0); const lx = K.clamp(o.lookX || 0, -1, 1) * 5, ly = K.clamp(o.lookY || 0, -1, 1) * 3; if (joy > .55) { el(g, lx, -31 + ly, 7, 6.5, '#a8483f'); el(g, lx, -28 + ly, 4, 2.6, '#ff9a8c'); }
  el(g, lx, -42 + ly, 12.5, 9, '#f9c5c3'); el(g, lx, -45 + ly, 8.5, 6.5, rad(g, lx, -45 + ly, 9, '#ffd2d6', '#ee7d92')); el(g, lx - 3, -47.5 + ly, 2.6, 1.6, 'rgba(255,255,255,.85)');
  g.fillStyle = lin(g, -30, -100, 30, -66, '#ffe88a', '#ffc53d', '#e8952c'); g.beginPath(); g.moveTo(-32, -70); g.bezierCurveTo(-32, -106, 32, -106, 32, -70); g.closePath(); g.fill(); g.fillStyle = '#e8952c'; K.rr(g, -38, -74, 76, 8, 4); g.fill(); g.fillStyle = '#ffdf74'; K.rr(g, -38, -76, 76, 7, 3.5); g.fill(); el(g, -14, -90, 8, 4, 'rgba(255,255,255,.7)', -.4);
  K.ball(g, lx * .6, -85, 9, '#fff3c0'); g.strokeStyle = '#b9702a'; g.lineWidth = 2.5; g.beginPath(); g.arc(lx * .6, -85, 9.5, 0, TAU); g.stroke();
  const dig = o.dig || 0, up = joy * 1.7 + Math.sin(t * 9) * joy * .2; arm(-1, .7 - up);
  if (o.shovel) { g.save(); g.translate(34, -30); g.rotate(.3 - dig * 1.3 + joy * .1); line(g, [[0, 26], [0, -40]], '#b9793f', 7); line(g, [[-1.5, 24], [-1.5, -38]], '#e3b27a', 2); g.fillStyle = lin(g, -14, -40, 14, -72, '#c9ddea', '#7fa3bd'); g.beginPath(); g.moveTo(-14, -40); g.lineTo(14, -40); g.quadraticCurveTo(16, -62, 0, -74); g.quadraticCurveTo(-16, -62, -14, -40); g.fill(); g.restore(); }
  arm(1, .55 - dig * 1.4 - up); g.restore();
}
// きょうりゅうの赤ちゃん
function dino(g, K, o) {
  const s = o.s || 1, joy = o.joy || 0, t = o.t || 0, st = o.step || 0, C = '#7fd6a8'; g.save(); g.translate(o.x, o.y); g.scale((o.flip ? -1 : 1) * s, s); g.rotate(o.tilt || 0);
  const body = (x, y, r) => rad(g, x, y, r, K.tone(C, .6), [.5, C], K.tone(C, -.26));
  if (!o.headOnly) { g.fillStyle = body(-16, -20, 34); g.beginPath(); g.moveTo(-8, -34); g.quadraticCurveTo(-30, -26, -50, -20 + Math.sin(t * 3) * 5); g.quadraticCurveTo(-34, -4, -6, -8); g.fill(); for (const d of [-1, 1]) { const u = Math.max(0, d * st) * 8; el(g, d * 11, -5 - u, 11, 7, K.tone(C, -.12)); } g.fillStyle = body(0, -26, 28); g.beginPath(); g.ellipse(0, -25, 23, 24, 0, 0, TAU); g.fill(); el(g, 2, -21, 14, 17, '#fff6d8'); for (const d of [-1, 1]) { g.save(); g.translate(d * 18, -34); g.scale(d, 1); g.rotate(.9 - joy * 1.6 + Math.sin(t * 9) * joy * .2); el(g, 7, 0, 9.5, 5.5, K.tone(C, -.06)); g.restore(); } }
  g.save(); g.translate(0, -66); g.rotate((o.lookX || 0) * .07 + Math.sin(t * 2) * .03); for (const [x, y, r] of [[-20, -24, .7], [-4, -33, 1], [13, -30, .8]]) { g.save(); g.translate(x, y); g.rotate(x * .02); g.fillStyle = '#ff9d7d'; g.beginPath(); g.moveTo(-9 * r, 8 * r); g.quadraticCurveTo(-6 * r, -12 * r, 0, -13 * r); g.quadraticCurveTo(6 * r, -12 * r, 9 * r, 8 * r); g.fill(); g.restore(); }
  g.fillStyle = body(0, 0, 38); g.beginPath(); g.ellipse(0, 0, 34, 30, 0, 0, TAU); g.fill(); const lx = K.clamp(o.lookX || 0, -1, 1) * 5; el(g, lx, 12, 20, 13, K.tone(C, .45)); for (const d of [-1, 1]) el(g, lx + d * 5, 6, 1.6, 2, '#3f8f6c'); smile(g, K, 0, -2, 16, o); g.restore(); g.restore();
}

/* ================= 情景 ================= */
const HZ = 432, BASE = 886, SX = 700, SY = 385;            // 水平線・山のふもと・ふるいの定位置
const shoreY = x => 716 + 9 * Math.sin(x * .0075 + .6) + 5 * Math.sin(x * .019 + 2);
// まるた
function log(g, K, x0, y0, x1, y1, w, c = '#bd7d45', caps = 1) {
  const L = Math.hypot(x1 - x0, y1 - y0); g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); const vert = Math.abs(y1 - y0) > Math.abs(x1 - x0), k = vert ? -1 : 1;
  g.fillStyle = lin(g, 0, -w / 2 * k, 0, w / 2 * k, [0, K.tone(c, .12)], [.22, K.tone(c, .42)], [.55, c], [1, K.tone(c, -.42)]); K.rr(g, 0, -w / 2, L, w, w * .3); g.fill(); g.save(); K.rr(g, 0, -w / 2, L, w, w * .3); g.clip(); K.texture(g, 'wood', 0, -w / 2, L, w, .9);
  const r = K.mulberry(Math.round(L + w)); for (let i = 0; i < L / 90; i++) { const x = r() * L, y = (r() - .5) * w * .5; el(g, x, y, 8, 3.4, 'rgba(96,48,22,.45)'); el(g, x - .5, y - .6, 5, 1.8, 'rgba(60,28,16,.45)'); } g.restore();
  if (caps) { for (const e of [0, L]) { el(g, e, 0, w * .22, w * .5, K.tone(c, .34)); g.strokeStyle = 'rgba(130,74,36,.5)'; g.lineWidth = 1.6; for (const q of [.3, .62]) { g.beginPath(); g.ellipse(e, 0, w * .22 * q, w * .5 * q, 0, 0, TAU); g.stroke(); } } } g.restore();
}
function lash(g, K, x, y, w, h, a = 0) { g.save(); g.translate(x, y); g.rotate(a); el(g, 0, h * .56, w * .62, 6, 'rgba(70,34,30,.25)'); const n = Math.round(h / 8); for (let i = 0; i < n; i++) { const yy = -h / 2 + (i + .5) * h / n; g.strokeStyle = '#a9793f'; g.lineWidth = h / n + .6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w / 2, yy + 1.5); g.lineTo(w / 2, yy - 1.5); g.stroke(); g.strokeStyle = '#ecd09a'; g.lineWidth = h / n * .55; g.beginPath(); g.moveTo(-w / 2, yy + .6); g.lineTo(w / 2, yy - 2.4); g.stroke(); } g.restore(); }
function palmTrunk(g, K, x, y, x1, y1, w) { const N = 15; for (let i = 0; i < N; i++) { const u = i / N, v = (i + 1.3) / N, q = t => [K.lerp(x, x1, t) + Math.sin(t * Math.PI) * (x1 - x) * -.22, K.lerp(y, y1, t)], a = q(u), b = q(v), ww = w * (1 - u * .45); poly(g, [[a[0] - ww * .5, a[1]], [a[0] + ww * .5, a[1]], [b[0] + ww * .6, b[1]], [b[0] - ww * .6, b[1]]], lin(g, a[0] - ww * .6, 0, a[0] + ww * .6, 0, '#e2b27c', '#b98250', '#7c4e3c')); g.fillStyle = 'rgba(84,46,40,.28)'; g.fillRect(a[0] - ww * .5, a[1] - 3, ww, 3); } }
function frond(g, K, L, c) { // 根もとが原点、右へのびて先が垂れるヤシの葉
  const q = t => [L * t * (1 - .12 * t), -L * .3 * Math.sin(t * 2.2) + L * .36 * t * t]; for (const s of [-1, 1]) for (let i = 1; i < 19; i++) { const t = i / 19, p = q(t), l = L * .34 * Math.sin(Math.min(1, t * 1.25 + .12) * Math.PI * .86) + 5, a = (s < 0 ? -.95 : 1.15) + t * .55; g.save(); g.translate(p[0], p[1]); g.rotate(a); g.fillStyle = lin(g, 0, 0, l, 0, K.tone(c, s < 0 ? .1 : -.24), K.tone(c, s < 0 ? .5 : .06)); g.beginPath(); g.moveTo(0, -3.4); g.quadraticCurveTo(l * .5, -7, l, 3); g.quadraticCurveTo(l * .5, 5, 0, 3.4); g.fill(); g.restore(); }
  g.strokeStyle = K.tone(c, .5); g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 12; i++) g.lineTo(...q(i / 12)); g.stroke();
}
function tuft(g, K, x, y, s, c, r) { for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .19 + (r() - .5) * .12, l = (34 + r() * 26) * s; g.strokeStyle = K.tone(c, (r() - .35) * .5); g.lineWidth = 3.4 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + (i - 4) * 2.4 * s, y); g.quadraticCurveTo(x + (i - 4) * 3 * s, y - l * .6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }

const SHELF = { x: 1088, y: 322, w: 262, row: 124, sx: 1101, cw: 78.7 };
const cellPos = i => [SHELF.sx + (i % 3 + .5) * SHELF.cw, SHELF.y + 12 + (Math.floor(i / 3) + 1) * SHELF.row - 52];

function paintBg(g, K, B) {
  const r = K.mulberry(41), L = B.x, W2 = B.x + B.w, BT = B.y + B.h;
  // 空と太陽
  g.fillStyle = lin(g, 0, B.y, 0, HZ, [0, '#3d9be0'], [.38, '#6fc0ef'], [.7, '#aee0f6'], [.9, '#dbf3f6'], [1, '#f3fbee']); g.fillRect(L, B.y, B.w, HZ - B.y + 4);
  g.fillStyle = stops(g.createRadialGradient(300, 206, 0, 300, 206, 660), [[0, 'rgba(255,255,236,1)'], [.08, 'rgba(255,253,222,.92)'], [.2, 'rgba(240,250,240,.5)'], [.5, 'rgba(214,242,250,.2)'], [1, 'rgba(200,236,250,0)']]); g.fillRect(L, B.y, B.w, HZ - B.y + 4);
  el(g, 300, 206, 47, 47, rad(g, 300, 206, 52, '#ffffff', '#fff7c4', '#ffe27e'));
  for (const [x, y, w, h, a] of [[520, 250, 300, 9, .5], [880, 300, 260, 8, .45], [760, 336, 420, 10, .5], [1180, 210, 260, 8, .4], [420, 372, 260, 7, .55], [-60, 320, 220, 8, .4], [1440, 330, 240, 9, .5], [1000, 380, 300, 7, .5]]) { g.globalAlpha = a; el(g, x, y, w * .5, h, '#ffffff'); el(g, x + w * .16, y + 6, w * .36, h * .6, '#d5ecf8'); } g.globalAlpha = 1;
  // 島
  const isle = (x, w, h, c, hz) => { g.fillStyle = lin(g, 0, HZ - h, 0, HZ, K.mix(K.tone(c, .3), '#cfeaf6', hz), K.mix(K.tone(c, -.12), '#c6e8f2', hz)); g.beginPath(); g.moveTo(x - w * .5, HZ + 2); g.bezierCurveTo(x - w * .36, HZ - h * .5, x - w * .24, HZ - h * .62, x - w * .14, HZ - h * .66); g.bezierCurveTo(x - w * .05, HZ - h * 1.05, x + w * .06, HZ - h * 1.05, x + w * .13, HZ - h * .6); g.bezierCurveTo(x + w * .3, HZ - h * .56, x + w * .4, HZ - h * .2, x + w * .5, HZ + 2); g.fill(); };
  isle(470, 210, 42, '#86b6b4', .55); isle(-90, 260, 60, '#86b6b4', .5); isle(1010, 290, 118, '#5aa58c', .16); isle(1430, 330, 80, '#6fae9e', .4);
  g.save(); g.globalAlpha = .4; for (let i = 0; i < 26; i++) { const x = 910 + r() * 200, y = HZ - 8 - r() * 52 * (1 - Math.abs(x - 1008) / 130); el(g, x, y, 10 + r() * 9, 6 + r() * 5, r() < .5 ? '#8fd09a' : '#37806c'); } g.restore();
  el(g, 1010, HZ + 1, 150, 7, '#fff1cf'); for (const [x, s, k] of [[930, .3, 1], [952, .24, -1], [1092, .28, 1]]) { g.save(); g.translate(x, HZ - 2); g.scale(s, s); palmTrunk(g, K, 0, 0, 26 * k, -150, 20); g.translate(26 * k, -150); for (const a of [-2.7, -2.1, -1, -.4, .3, 2.9]) { g.save(); g.rotate(a > 1.5 || a < -1.57 ? 0 : a * .6); if (a > 1.5 || a < -1.57) g.scale(-1, 1); g.rotate((a > 1.5 || a < -1.57) ? (a + 3.1) * .3 : 0); frond(g, K, 96, '#4fae72'); g.restore(); } g.restore(); }
  // 海
  g.fillStyle = lin(g, 0, HZ, 0, 730, [0, '#e4f8f2'], [.05, '#8fdcec'], [.2, '#3fb2e6'], [.52, '#2493d6'], [.8, '#3dbbdd'], [1, '#a4eee6']); g.fillRect(L, HZ, B.w, 330);
  g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(L, HZ, B.w, 2);
  for (let i = 0; i < 210; i++) { const u = Math.pow(r(), 1.5), y = HZ + 5 + u * 262, x = L + r() * B.w, w = 14 + u * 90 * (.4 + r()), up = r() < .5; g.strokeStyle = up ? `rgba(240,255,240,${.1 + r() * .22})` : `rgba(14,110,140,${.05 + r() * .13})`; g.lineWidth = 1 + u * 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w * .25, y - 3 - u * 4, x + w * .5, y); g.quadraticCurveTo(x + w * .75, y + 2 + u * 3, x + w, y); g.stroke(); }
  for (let i = 0; i < 70; i++) { const u = r(), y = HZ + 4 + u * 230, w = (10 + u * 46) * (.5 + r()); g.globalAlpha = .2 + r() * .5; el(g, 300 + (r() - .5) * (46 + u * 190), y, w * .5, 1 + u * 2, '#ffffff'); } g.globalAlpha = 1;
  // 砂浜
  const beach = (dy, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(L, BT); for (let x = L; x <= W2 + 12; x += 12) g.lineTo(x, shoreY(x) + dy); g.lineTo(W2 + 12, BT); g.closePath(); g.fill(); };
  beach(-14, 'rgba(238,226,190,.55)'); beach(0, lin(g, 0, 706, 0, BT, [0, '#dcba8c'], [.07, '#e8cda0'], [.13, '#fbeccb'], [.42, '#fdf2d8'], [.72, '#f8e5be'], [1, '#ecd0a0']));
  g.save(); g.beginPath(); g.moveTo(L, BT); for (let x = L; x <= W2 + 12; x += 12) g.lineTo(x, shoreY(x)); g.lineTo(W2 + 12, BT); g.closePath(); g.clip();
  g.fillStyle = 'rgba(255,240,206,.75)'; for (const [x, y, rx, ry] of [[640, 800, 460, 26], [120, 905, 420, 34], [1180, 930, 460, 36], [700, 985, 560, 30]]) el(g, x, y, rx, ry, stops(g.createRadialGradient(x, y, 0, x, y, rx), [[0, 'rgba(255,241,205,.7)'], [1, 'rgba(255,241,205,0)']]));
  for (let k = 0; k < 9; k++) { const y0 = 770 + k * k * 3.2 + k * 14; for (let j = 0; j < 7; j++) { const x0 = L + r() * B.w, w = 120 + r() * 240; g.strokeStyle = 'rgba(176,118,62,.2)'; g.lineWidth = 2 + k * .4; g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + w * .3, y0 - 9, x0 + w * .6, y0 + 9, x0 + w, y0); g.stroke(); g.strokeStyle = 'rgba(255,249,224,.55)'; g.beginPath(); g.moveTo(x0, y0 + 3 + k * .4); g.bezierCurveTo(x0 + w * .3, y0 - 6 + k * .4, x0 + w * .6, y0 + 12 + k * .4, x0 + w, y0 + 3 + k * .4); g.stroke(); } }
  K.texture(g, 'sand', L, 690, B.w, BT - 690, .85); g.restore();
}
function paintNear(g, K, B) {
  const r = K.mulberry(77), L = B.x;
  // 右の砂丘と草、ヤシ
  g.fillStyle = lin(g, 0, 610, 0, 800, '#fff6de', '#f8e6bf', '#f0d6a6'); g.beginPath(); g.moveTo(1040, 800); g.bezierCurveTo(1150, 740, 1260, 640, 1420, 622); g.bezierCurveTo(1500, 612, 1560, 630, 1620, 640); g.lineTo(1620, 830); g.lineTo(1040, 830); g.fill(); K.texture(g, 'sand', 1040, 610, 580, 200, .5);
  for (const [x, y, s] of [[1386, 640, 1], [1450, 632, 1.2], [1540, 640, 1.1], [1590, 650, 1], [1366, 700, .8]]) tuft(g, K, x, y, s, '#7cc063', r);
  palmTrunk(g, K, 1428, 700, 1392, 118, 46);
  // 左の砂丘
  g.fillStyle = lin(g, 0, 650, 0, 800, '#fff5da', '#f5dfb2'); g.beginPath(); g.moveTo(L, 668); g.bezierCurveTo(-140, 640, -20, 690, 90, 742); g.bezierCurveTo(150, 764, 200, 790, 230, 810); g.lineTo(L, 830); g.fill(); K.texture(g, 'sand', L, 640, 480, 170, .5); for (const [x, y, s] of [[-200, 668, 1.2], [-150, 662, 1], [-96, 672, 1.1]]) tuft(g, K, x, y, s, '#7cc063', r);
  // テント
  K.shadow(g, 62, 812, 190, 26, .34); g.save(); const A = [46, 420], TL = -112, TR = 196, TB = 808;
  g.fillStyle = lin(g, 0, 560, 0, TB, '#7a4038', '#b0644a'); g.beginPath(); g.moveTo(A[0], A[1] + 20); g.lineTo(130, TB - 8); g.lineTo(-30, TB - 8); g.fill(); K.glow(g, 48, 756, 100, '#ffc36a', .85, true); // 中のあかり
  K.block(g, 8, 762, 84, 34, 14, '#7ec6c1'); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(18 + i * 18, 763, 6, 32); } K.block(g, 14, 740, 42, 26, 12, '#fff1dc');
  const n = 5, col = ['#f0705f', '#fff3dc']; for (const s of [-1, 1]) { const x0 = s < 0 ? TL : TR, x1 = s < 0 ? -14 : 108; for (let i = 0; i < n; i++) { const p = i / n, q = (i + 1) / n, X = u => K.lerp(x0, x1, u), sag = u => TB - 4 + Math.sin(u * Math.PI) * 6; const c = col[i % 2]; g.fillStyle = lin(g, A[0], A[1], X((p + q) / 2), TB, K.tone(c, s < 0 ? .22 : .06), K.tone(c, s < 0 ? -.03 : -.2)); g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(K.lerp(A[0], X(p), .55) + (s < 0 ? 9 : -9) * (1 - p), K.lerp(A[1], TB, .55), X(p), sag(p)); g.lineTo(X(q), sag(q)); g.quadraticCurveTo(K.lerp(A[0], X(q), .55) + (s < 0 ? 9 : -9) * (1 - q), K.lerp(A[1], TB, .55), A[0], A[1]); g.fill(); } }
  g.save(); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(TR + 6, TB + 8); g.lineTo(TL - 6, TB + 8); g.clip(); K.texture(g, 'cloth', TL, A[1], TR - TL, TB - A[1], .7); g.restore();
  for (const s of [-1, 1]) { const x1 = s < 0 ? -14 : 108; g.fillStyle = lin(g, x1 - 10, 0, x1 + 30, 0, '#ffd7a4', '#e79b77'); g.beginPath(); g.moveTo(A[0], A[1] + 6); g.quadraticCurveTo(K.lerp(A[0], x1, .7), 640, x1 + s * 4, TB - 4); g.quadraticCurveTo(x1 - s * 26, 742, x1 - s * 16, 690); g.quadraticCurveTo(A[0] + s * 14, 560, A[0], A[1] + 6); g.fill(); }
  g.strokeStyle = '#ffe9bd'; g.lineWidth = 5; for (const x of [TL, TR]) { g.beginPath(); g.moveTo(A[0], A[1]); g.quadraticCurveTo(K.lerp(A[0], x, .55) + (x < 0 ? 9 : -9), K.lerp(A[1], TB, .55), x, TB - 4); g.stroke(); }
  log(g, K, 46, 430, 46, 352, 9, '#c98e55', 0); K.ball(g, 46, 350, 8, '#ffd24d'); g.restore();
  // やぐら: 右の柱 → 台 → 左の柱 → 横木
  for (const [x, w] of [[1068, 62], [424, 70], [205, 70]]) K.shadow(g, x + 26, 858, w, 13, .3);
  log(g, K, 1036, 80, 1062, 856, 30); log(g, K, 196, 86, 196, 850, 26, '#a96b3c'); // うしろの柱
  log(g, K, 214, 640, 398, 470, 15, '#a96b3c', 0); log(g, K, 214, 480, 398, 650, 15, '#a96b3c', 0);
  g.fillStyle = 'rgba(74,34,44,.28)'; g.fillRect(180, 458, 236, 12); for (let i = 0; i < 6; i++) { const x = 172 + i * 41.5; K.block(g, x, 432, 40, 26, 5, i % 2 ? '#d29a5e' : '#c78c50', { lip: 6 }); el(g, x + 8, 439, 1.8, 1.8, 'rgba(90,46,22,.6)'); el(g, x + 32, 439, 1.8, 1.8, 'rgba(90,46,22,.6)'); } g.save(); K.rr(g, 172, 432, 249, 28, 5); g.clip(); K.texture(g, 'wood', 172, 432, 249, 28, .8); g.restore();
  log(g, K, 404, 80, 418, 856, 28); lash(g, K, 411, 448, 34, 40, .02);
  for (let i = 0; i < 7; i++) { const y = 492 + i * 50; log(g, K, 176, y, 246, y - 2, 13, '#d09a60'); } log(g, K, 178, 440, 172, 852, 12, '#c98e55', 0); log(g, K, 246, 440, 250, 852, 12, '#c98e55', 0); // はしご
  log(g, K, 966, 100, 1040, 196, 16, '#a96b3c', 0); log(g, K, 478, 100, 412, 190, 16, '#a96b3c', 0);
  log(g, K, 160, 94, 1090, 94, 36, '#c98a4d'); lash(g, K, 404, 94, 40, 46, .1); lash(g, K, 1036, 94, 40, 46, -.1); lash(g, K, 196, 94, 34, 44);
  // 宝だな
  { const S = SHELF, H = S.row * 4 + 26; K.shadow(g, S.x + S.w / 2 + 16, S.y + H + 16, 176, 22, .4); for (const x of [S.x + 14, S.x + S.w - 34]) K.block(g, x, S.y + H - 8, 20, 26, 4, '#a96b3c');
    K.block(g, S.x, S.y, S.w, H, 14, '#cc8f52', { lip: 8 }); g.save(); K.rr(g, S.x, S.y, S.w, H, 14); g.clip(); K.texture(g, 'wood', S.x, S.y, S.w, H, .8); g.restore();
    for (let i = 0; i < 12; i++) { const x = S.sx + (i % 3) * S.cw + 3, y = S.y + 13 + Math.floor(i / 3) * S.row, w = S.cw - 6, h = S.row - 13; g.fillStyle = lin(g, x, y, x + w * .4, y + h, '#1f6d78', '#3a9a9a', '#4fb0a8'); K.rr(g, x, y, w, h, 9); g.fill(); g.save(); K.rr(g, x, y, w, h, 9); g.clip(); K.texture(g, 'wood', x, y, w, h, .5); g.fillStyle = lin(g, 0, y, 0, y + 26, 'rgba(10,40,60,.5)', 'rgba(10,40,60,0)'); g.fillRect(x, y, w, 26); g.fillStyle = lin(g, x, 0, x + 16, 0, 'rgba(10,40,60,.35)', 'rgba(10,40,60,0)'); g.fillRect(x, y, 16, h); g.fillStyle = 'rgba(255,225,170,.28)'; g.beginPath(); g.ellipse(x + w / 2, y + h, w * .55, 13, 0, 0, TAU); g.fill(); g.restore(); K.shadow(g, x + w / 2, y + h - 3, 30, 6, .4, '#0d3440'); }
    g.fillStyle = '#e8b273'; K.rr(g, S.x - 12, S.y - 16, S.w + 24, 22, 8); g.fill(); g.fillStyle = 'rgba(255,240,205,.65)'; K.rr(g, S.x - 8, S.y - 14, S.w + 16, 5, 2.5); g.fill(); g.fillStyle = 'rgba(110,56,30,.35)'; g.fillRect(S.x, S.y + 6, S.w, 5); g.save(); K.rr(g, S.x - 12, S.y - 16, S.w + 24, 22, 8); g.clip(); K.texture(g, 'wood', S.x - 12, S.y - 16, S.w + 24, 22, .8); g.restore();
    for (const x of [S.x + 6, S.x + S.w - 6]) for (let i = 0; i < 5; i++) K.ball(g, x, S.y + 13 + i * S.row, 4, '#ffd24d'); }
  // もぐらの穴
  K.shadow(g, 186, 934, 168, 34, .22); el(g, 178, 922, 146, 32, lin(g, 0, 890, 0, 956, '#fbe3ae', '#d29a58')); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; K.ball(g, 178 + Math.cos(a) * 124, 918 + Math.sin(a) * 24, 13 + r() * 9, r() < .5 ? '#efc988' : '#e2b26c', { shine: 0 }); } el(g, 178, 912, 98, 25, lin(g, 0, 888, 0, 938, '#7a4a3c', '#b97c4c')); el(g, 178, 908, 88, 19, '#6b3f3a');
  // 木ばこの影・足もとの小物
  const bits = [[92, 1004, 'shell'], [420, 1010, 'star'], [610, 962, 'peb'], [884, 1004, 'shell2'], [1080, 1000, 'peb'], [1330, 900, 'star2'], [560, 1012, 'peb'], [778, 940, 'peb'], [-60, 930, 'star'], [-140, 980, 'shell2'], [1470, 960, 'shell'], [1540, 890, 'star'], [330, 988, 'peb'], [980, 958, 'shell'], [1420, 850, 'peb'], [470, 800, 'peb'], [900, 800, 'star2'], [620, 770, 'peb']];
  for (const [x, y, k] of bits) { const s = (y - 560) / 420; K.shadow(g, x + 4, y + 7 * s, 22 * s, 7 * s, .3); g.save(); g.translate(x, y); g.rotate((r() - .5) * .8); g.scale(s * .82, s * .6); if (k === 'shell') { g.scale(.5, .62); TREASURE.shell(g, K); } else if (k === 'shell2') { g.scale(.42, .56); TREASURE.conch(g, K); } else if (k === 'star' || k === 'star2') BIT.starfish(g, K); else { K.ball(g, -10, 0, 9, '#d9a9a0', { shine: .3 }); K.ball(g, 8, 3, 12, '#b9cfc8', { shine: .4 }); K.ball(g, 20, 6, 6, '#e9d9c0', { shine: .3 }); } g.restore(); }
}

/* ふるい: 左右 R、深さ 206。原点は枠の口のまんなか */
const R = 238, RIM = 33, BAND = 32;
const floorAt = x => 20 + 186 * Math.pow(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / R), 2.5)), .6);
const bowlPath = (g, top = 12) => { g.beginPath(); g.moveTo(-R, top); for (let i = 0; i <= 48; i++) { const u = -Math.cos(i / 48 * Math.PI); g.lineTo(u * R, floorAt(u * R)); } g.lineTo(R, top); g.closePath(); };
function sieveBack(g, K) {
  g.fillStyle = 'rgba(122,74,34,.2)'; bowlPath(g); g.fill(); g.save(); bowlPath(g); g.clip(); meshLines(g, 'rgba(120,74,30,.55)', 1.8, 9, -1); g.restore();
  // 枠の内がわ
  g.save(); g.beginPath(); g.ellipse(0, 0, R + 6, RIM, 0, 0, TAU); g.fillStyle = lin(g, -R, 0, R, 0, '#8a4f2c', '#a8673a', '#c98a50'); g.fill(); g.clip(); K.texture(g, 'wood', -R - 6, -RIM, R * 2 + 12, RIM * 2, .9); el(g, 0, BAND * .9, R + 2, RIM, 'rgba(74,38,30,.55)'); el(g, 0, BAND + 5, R, RIM, 'rgba(150,104,56,.9)'); g.restore();
}
function meshLines(g, c, w, n, dir) {
  g.strokeStyle = c; g.lineWidth = w; for (let i = 0; i < n; i++) { const u = -1 + (i + .5) * 2 / n; g.beginPath(); for (let k = 0; k <= 10; k++) { const q = k / 10, x = Math.sin(u * 1.45) * R * Math.sqrt(1 - Math.pow(q, 2.4)) * 1.0, y = 14 + q * 192; g.lineTo(x, y + dir * (1 - q) * 8 * Math.cos(u * 1.45)); } g.stroke(); }
  for (let k = 1; k < 8; k++) { const y = 26 + k * 23, hw = halfWidthAt(y); if (hw < 4) continue; g.beginPath(); g.ellipse(0, y, hw, Math.max(3, hw * .13), 0, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : TAU); g.stroke(); }
}
const halfWidthAt = y => { let a = 0, b = R; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if (floorAt(m) > y) a = m; else b = m; } return a; };
function sieveFront(g, K) {
  g.save(); bowlPath(g); g.clip(); meshLines(g, 'rgba(112,64,26,.38)', 3.6, 15, 1); g.translate(-.8, -1); meshLines(g, 'rgba(255,226,150,.85)', 1.9, 15, 1); g.restore();
  g.save(); g.strokeStyle = 'rgba(126,74,30,.55)'; g.lineWidth = 8; bowlPath(g); g.stroke(); g.strokeStyle = '#e9b45c'; g.lineWidth = 5; bowlPath(g); g.stroke(); g.strokeStyle = 'rgba(255,248,214,.8)'; g.lineWidth = 1.8; g.beginPath(); for (let i = 3; i <= 24; i++) { const u = -Math.cos(i / 48 * Math.PI); g.lineTo(u * R + 1.5, floorAt(u * R) - 2.4); } g.stroke(); g.restore();
  // 手前の木の輪
  const band = (y0, y1, rx) => { g.beginPath(); g.ellipse(0, y0, rx, RIM, 0, 0, Math.PI); g.lineTo(-rx, y1); g.ellipse(0, y1, rx, RIM, 0, Math.PI, 0, true); g.closePath(); };
  g.save(); g.translate(0, 5); band(0, BAND + 2, R + 7); g.fillStyle = 'rgba(80,38,30,.4)'; g.fill(); g.restore();
  band(0, BAND, R + 8); g.fillStyle = lin(g, -R, 0, R, 0, [0, '#c47a3f'], [.2, '#f2bd7c'], [.42, '#dc9853'], [.75, '#c07a41'], [1, '#8c5231']); g.fill();
  g.save(); band(0, BAND, R + 8); g.clip(); K.texture(g, 'wood', -R - 10, -4, R * 2 + 20, RIM + BAND + 8, .9);
  for (let i = 0; i < 19; i++) { const a = Math.PI * (i + .5) / 19, x = -Math.cos(a) * (R + 8), y = Math.sin(a) * RIM + BAND / 2, w = Math.sin(a) * 13 + 2.5; poly(g, [[x - w, y - 8], [x + w, y - 8], [x, y + 9]], i % 2 ? 'rgba(255,240,206,.95)' : 'rgba(232,82,74,.95)'); }
  g.fillStyle = lin(g, -R, 0, R, 0, 'rgba(255,240,200,.1)', 'rgba(255,255,240,.18)', 'rgba(80,30,40,0)', 'rgba(80,30,40,.34)'); g.fillRect(-R - 10, -10, R * 2 + 20, 90); g.restore();
  g.lineWidth = 3.4; g.strokeStyle = 'rgba(255,240,205,.9)'; g.beginPath(); g.ellipse(0, 1.2, R + 7, RIM, 0, .06, Math.PI - .06); g.stroke(); g.lineWidth = 2.2; g.strokeStyle = 'rgba(96,46,28,.5)'; g.beginPath(); g.ellipse(0, BAND - 1, R + 7, RIM, 0, 0, Math.PI); g.stroke();
  // 持ち手
  for (const d of [-1, 1]) { const x = d * (R + 16); el(g, x + 2, 22, 15, 21, 'rgba(80,38,40,.35)'); g.fillStyle = rad(g, x, 16, 23, '#ffb2a0', [.5, '#ee6a58'], '#a8364a'); K.rr(g, x - 13, -5, 26, 42, 13); g.fill(); el(g, x - 4, 4, 4, 7, 'rgba(255,255,255,.6)', .2); K.ball(g, x, 0, 7.5, '#ffd24d'); }
}
/* 砂のお城: 幅 300 高さ 260、足もと中央が原点。colors は下から積もった砂の色 */
const SANDC = { gold: '#f1b84c', pink: '#f7a3b6', aqua: '#7ed0d6', star: '#b3d98a', grape: '#bba0e8' };
function castle(g, K, colors, flag) {
  const at = v => SANDC[colors[Math.min(colors.length - 1, Math.floor(v * colors.length))]]; const wall = (x, y, w, h, crown, k = 0) => {
    const y1 = y + h, n = Math.max(2, Math.round(h / 24)); for (let i = 0; i < n; i++) { const v = 1 - (y + (i + .5) * h / n + 240) / 240, c = at(K.clamp(v, 0, .999)); g.fillStyle = lin(g, x, 0, x + w, 0, K.tone(c, .3 + k), K.tone(c, k), K.tone(c, -.26 + k)); g.fillRect(x, y + i * h / n - .5, w, h / n + 1); }
    if (crown) { const c = at(K.clamp(1 - (y + 240) / 240, 0, .999)), m = Math.max(3, Math.round(w / 20)); g.fillStyle = lin(g, x - 5, 0, x + w + 5, 0, K.tone(c, .42), K.tone(c, .1), K.tone(c, -.2)); g.fillRect(x - 5, y - 8, w + 10, 13); for (let i = 0; i < m; i++) g.fillRect(x - 5 + i * (w + 10) / (m - .45), y - 20, (w + 10) / (m - .45) * .55, 13); g.fillStyle = 'rgba(90,40,40,.18)'; g.fillRect(x, y + 5, w, 5); } };
  const cone = (x, y, w, h, c) => { g.fillStyle = lin(g, x - w, 0, x + w, 0, K.tone(c, .4), c, K.tone(c, -.3)); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .3, y - h * .5, x, y - h); g.quadraticCurveTo(x + w * .3, y - h * .5, x + w, y); g.quadraticCurveTo(x, y + w * .3, x - w, y); g.fill(); };
  el(g, 0, -4, 168, 24, lin(g, 0, -26, 0, 20, K.tone(at(0), .25), K.tone(at(0), -.16)));
  wall(-46, -190, 92, 186, 1, .02); wall(-122, -112, 72, 108, 1); wall(50, -112, 72, 108, 1); cone(0, -206, 40, 0.01, at(.9)); wall(-24, -232, 48, 34, 1); wall(-86, -72, 172, 70, 1, .05);
  cone(-86, -132, 34, 52, at(.99)); cone(86, -132, 34, 52, at(.99)); for (const x of [-86, 86]) K.ball(g, x, -186, 6, '#ffb0bf');
  g.fillStyle = '#8d5648'; g.beginPath(); g.moveTo(-24, -2); g.lineTo(-24, -28); g.arc(0, -28, 24, Math.PI, 0); g.lineTo(24, -2); g.fill(); g.strokeStyle = 'rgba(255,240,210,.8)'; g.lineWidth = 5; g.beginPath(); g.moveTo(-27, -2); g.lineTo(-27, -28); g.arc(0, -28, 27, Math.PI, 0); g.lineTo(27, -2); g.stroke(); el(g, 0, -20, 14, 16, 'rgba(255,196,110,.5)');
  for (const [x, y] of [[-86, -86], [86, -86], [-18, -150], [18, -150], [0, -120]]) { g.fillStyle = '#8d5648'; g.beginPath(); g.moveTo(x - 7, y + 10); g.lineTo(x - 7, y - 3); g.arc(x, y - 3, 7, Math.PI, 0); g.lineTo(x + 7, y + 10); g.fill(); el(g, x, y + 3, 4.6, 6, 'rgba(255,214,130,.75)'); }
  for (const [x, y, k, s] of [[-58, -52, 'starfish', .5], [58, -52, 'starfish', .5]]) { g.save(); g.translate(x, y); g.scale(s, s); BIT[k](g, K); g.restore(); } for (const x of [-104, -68, 68, 104]) { g.save(); g.translate(x, -26); g.scale(.22, .24); TREASURE.shell(g, K); g.restore(); }
  g.save(); g.globalCompositeOperation = 'source-atop'; K.texture(g, 'sand', -180, -300, 360, 330, .8); g.restore();
  line(g, [[0, -250], [0, -296]], '#c98e55', 4); poly(g, [[1, -296], [38, -284], [1, -271]], flag || '#ff6f7d'); K.ball(g, 0, -298, 5, '#ffd24d');
}
// 宝ばこ: 足もと中央が原点。open 0..1
function chest(g, K, open, t) {
  const box = (y, h, r) => { g.fillStyle = lin(g, -72, 0, 72, 0, '#e2a15f', '#c17a42', '#8e5236'); K.rr(g, -72, y, 144, h, r); g.fill(); };
  if (open > .02) { const h = K.lerp(10, 44, open); g.fillStyle = lin(g, 0, -58 - h, 0, -54, '#6b3a30', '#8a5038'); K.rr(g, -70, -60 - h, 140, h + 8, 20); g.fill(); g.strokeStyle = '#c67a22'; g.lineWidth = 8; K.rr(g, -70, -60 - h, 140, h + 12, 20); g.stroke(); g.strokeStyle = '#ffe07a'; g.lineWidth = 4.5; K.rr(g, -70.5, -61 - h, 140, h + 12, 20); g.stroke();
    el(g, 0, -58, 64, 17, '#4a2630'); K.glow(g, 0, -64, 120 * open, '#ffdf7a', .8 * open, true); for (let i = 0; i < 9; i++) { const x = -50 + i * 12.5, y = -60 - Math.sin(i / 8 * Math.PI) * 13 * open; if (i % 3 === 1) gem(g, K, x, y, 9, ['#f0476a', '#3a9cf0', '#36bd7e'][(i / 3 | 0) % 3]); else { el(g, x, y, 11, 9, goldFill(g, x - 9, y - 8, x + 9, y + 8)); el(g, x - 2, y - 2, 5, 3.4, 'rgba(255,250,210,.8)'); } } }
  box(-58, 56, 8); g.save(); K.rr(g, -72, -58, 144, 56, 8); g.clip(); g.fillStyle = 'rgba(94,46,28,.35)'; for (const y of [-40, -22]) g.fillRect(-72, y, 144, 3); g.restore();
  if (open <= .02) { g.fillStyle = lin(g, -72, -104, 72, -56, '#f0b472', '#cd8448', '#925436'); g.beginPath(); g.moveTo(-74, -58); g.quadraticCurveTo(-74, -104, -40, -104); g.lineTo(40, -104); g.quadraticCurveTo(74, -104, 74, -58); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,245,215,.4)'; K.rr(g, -50, -99, 78, 7, 3.5); g.fill(); g.fillStyle = 'rgba(94,46,28,.3)'; g.fillRect(-68, -84, 136, 3); }
  const top = open > .02 ? -58 : -104; g.fillStyle = goldFill(g, -70, -100, 70, 0); for (const x of [-60, 46]) { K.rr(g, x, top, 14, -top - 2, 4); g.fill(); } K.rr(g, -74, -63, 148, 9, 4); g.fill(); K.rr(g, -73, -8, 146, 8, 4); g.fill();
  g.fillStyle = goldFill(g, -16, -66, 16, -30); K.rr(g, -17, -68, 34, 38, 9); g.fill(); g.fillStyle = '#7a3f22'; g.beginPath(); g.arc(0, -52, 5.5, 0, TAU); g.fill(); poly(g, [[-3.4, -50], [3.4, -50], [5, -37], [-5, -37]], '#7a3f22');
}
// 帆船（海をゆく。喫水線が原点）
function ship(g, K, t) {
  g.strokeStyle = '#8c5a34'; g.lineWidth = 5; g.beginPath(); g.moveTo(-4, -14); g.lineTo(-4, -104); g.stroke(); const b = Math.sin(t * 1.3) * 4;
  g.fillStyle = lin(g, 0, -96, 60, -20, '#ffffff', '#ffe8c4'); g.beginPath(); g.moveTo(1, -96); g.quadraticCurveTo(56 + b, -60, 48, -22); g.lineTo(1, -22); g.fill(); g.fillStyle = lin(g, -50, -80, 0, -20, '#ff9d86', '#ee6a5c'); g.beginPath(); g.moveTo(-9, -84); g.quadraticCurveTo(-46 + b, -54, -44, -22); g.lineTo(-9, -22); g.fill(); poly(g, [[-4, -106], [-4, -92], [22, -98 + b * .5]], '#ffd24d');
  g.fillStyle = lin(g, 0, -18, 0, 12, '#f08a5c', '#a84a48'); g.beginPath(); g.moveTo(-58, -20); g.quadraticCurveTo(0, -8, 62, -22); g.quadraticCurveTo(50, 8, 34, 10); g.lineTo(-34, 10); g.quadraticCurveTo(-52, 6, -58, -20); g.fill(); g.strokeStyle = '#ffe3a8'; g.lineWidth = 4; g.beginPath(); g.moveTo(-54, -13); g.quadraticCurveTo(0, -1, 58, -15); g.stroke(); for (const x of [-28, 0, 28]) el(g, x, 2, 4.4, 4.4, '#ffe9a8');
}
// くじら（水面が原点）
function whale(g, K, joy, t) {
  g.fillStyle = lin(g, 0, -84, 0, 12, '#8fc4ee', '#4b86cf', '#3a68b0'); g.beginPath(); g.moveTo(-104, 8); g.bezierCurveTo(-108, -62, -48, -92, 6, -84); g.bezierCurveTo(56, -76, 82, -40, 98, -18); g.quadraticCurveTo(108, -4, 112, 8); g.closePath(); g.fill();
  g.fillStyle = '#eaf6ff'; g.beginPath(); g.moveTo(-102, 8); g.quadraticCurveTo(-96, -18, -58, -16); g.quadraticCurveTo(-14, -12, 10, 8); g.fill(); g.strokeStyle = 'rgba(80,130,190,.35)'; g.lineWidth = 2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-82 + i * 18, -12); g.lineTo(-86 + i * 22, 8); g.stroke(); }
  g.save(); g.translate(128, -8); g.rotate(Math.sin(t * 3) * .14); g.fillStyle = '#5b95d8'; g.beginPath(); g.moveTo(-10, 14); g.quadraticCurveTo(0, -20, -22, -44); g.quadraticCurveTo(4, -48, 14, -24); g.quadraticCurveTo(28, -46, 50, -38); g.quadraticCurveTo(30, -14, 14, 14); g.fill(); g.restore();
  g.strokeStyle = g.fillStyle = '#2c3f6b'; g.lineWidth = 3.6; g.lineCap = 'round'; if (joy) { g.beginPath(); g.arc(-52, -28, 7, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); } else { el(g, -52, -32, 5.5, 6.6, '#2c3f6b'); el(g, -54, -34, 2, 2, '#fff'); } el(g, -38, -20, 8, 5, 'rgba(255,140,140,.5)'); el(g, -20, -66, 26, 9, 'rgba(255,255,255,.35)', -.1);
}
function gull(g, x, y, s, f, dir) { g.save(); g.translate(x, y); g.scale(s * dir, s); const w = Math.sin(f) * 16; el(g, 0, 0, 17, 7, '#fffdf6', .08); el(g, 15, -5, 7, 6, '#fffdf6'); poly(g, [[20, -6], [30, -3], [20, -1]], '#f6a13d'); el(g, 17, -6, 1.6, 1.8, '#46303a'); poly(g, [[-15, -2], [-28, -4], [-26, 5]], '#e9e4e2'); g.fillStyle = '#d5dbe8'; g.beginPath(); g.moveTo(8, -3); g.quadraticCurveTo(4, -14 - w, -16, -20 - w * 1.5); g.quadraticCurveTo(-10, -4 - w * .3, -8, 0); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(9, -1); g.quadraticCurveTo(12, -12 - w, 2, -24 - w * 1.5); g.quadraticCurveTo(-6, -6 - w * .3, -7, 1); g.fill(); g.restore(); }

/* ================= 部屋 ================= */
const TYPES = ['gold', 'pink', 'aqua', 'star', 'grape'];
const G = 1500, GX = 240, GY = 462, GS = 2, GW = 460, GH = 230, HM = 140, MAXG = 15000, NC = 60, LOADG = 150000;
const BEAR = { x: 288, y: 434, s: 1.25 }, MOLE = { x: 178, y: 914, s: 1.12 }, PORO = { x: 1016, y: 924, s: 1.2 }, CHEST = { x: 1214, y: 986 }, JAR = { x: 1146, y: 307 };
const SPOTS = [[420, 990, 'dino', .92], [548, 1002, 'bunny', .98], [866, 1004, 'cat', 1], [312, 1000, 'frog', .92]];
const SLOT = [[512, 782, .56], [902, 784, .56]];

function create(api) {
  const { W, H, BLEED, clamp, lerp, smooth, easeOut, easeBack, sfx } = api, K = api, rnd = api.rand;
  let seed = (rnd() * 2147483647) | 0; const fr = () => { seed = (Math.imul(seed, 1664525) + 1013904223) | 0; return (seed >>> 0) / 4294967296; };

  /* ---- 焼いておく絵 ---- */
  const stars = []; for (let i = 0; i < 110; i++) stars.push([rnd() * 1846 - 240, -40 + rnd() * rnd() * 440, 1.3 + rnd() * rnd() * 3.4, rnd() * 6]);
  const bg = api.layer(BLEED.w, BLEED.h, g => { g.translate(-BLEED.x, -BLEED.y); paintBg(g, K, BLEED); }), near = api.layer(BLEED.w, BLEED.h, g => { g.translate(-BLEED.x, -BLEED.y); paintNear(g, K, BLEED); });
  const nearN = api.layer(BLEED.w, BLEED.h, g => { g.drawImage(near, 0, 0, BLEED.w, BLEED.h); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(46,38,120,.62)'; g.fillRect(0, 0, BLEED.w, BLEED.h); g.fillStyle = stops(g.createRadialGradient(860, 200, 40, 860, 200, 900), [[0, 'rgba(255,226,170,.34)'], [1, 'rgba(255,226,170,0)']]); g.fillRect(0, 0, BLEED.w, BLEED.h); }, .8);
  const sBack = api.layer(560, 270, g => { g.translate(280, 45); sieveBack(g, K); }), sFront = api.layer(560, 270, g => { g.translate(280, 45); sieveFront(g, K); });
  const SP = {}, SIL = {}; for (const n of NAMES) { SP[n] = api.layer(116, 116, g => { g.translate(58, 58); TREASURE[n](g, K); }, 2.3); SIL[n] = api.layer(116, 116, g => { g.drawImage(SP[n], 0, 0, 116, 116); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#134653'; g.fillRect(0, 0, 116, 116); }, 1); }
  const zig = (g, up) => { g.beginPath(); g.moveTo(-60, up ? -70 : 70); g.lineTo(-60, 0); for (let i = 0; i <= 8; i++) g.lineTo(-44 + i * 11, i % 2 ? -8 : 5); g.lineTo(60, 0); g.lineTo(60, up ? -70 : 70); g.closePath(); };
  const eggTop = api.layer(116, 116, g => { g.translate(58, 58); zig(g, true); g.clip(); TREASURE.egg(g, K); }, 2.3), eggLow = api.layer(116, 116, g => { g.translate(58, 58); el(g, 0, 0, 37, 9, '#b98a62'); zig(g, false); g.clip(); TREASURE.egg(g, K); }, 2.3);
  const BS = {}; for (const n of BITS) BS[n] = api.layer(56, 56, g => { g.translate(28, 28); BIT[n](g, K); }, 2);
  const lip = api.layer(320, 70, g => { g.translate(160 - 178, -906); const r = K.mulberry(9); g.save(); g.beginPath(); g.moveTo(60, 912); g.ellipse(178, 912, 96, 23, 0, Math.PI, 0, true); g.lineTo(300, 912); g.lineTo(300, 980); g.lineTo(60, 980); g.closePath(); g.clip(); el(g, 178, 924, 140, 30, lin(g, 0, 906, 0, 956, '#fbe3ae', '#cf9455')); for (let i = 0; i < 13; i++) { const a = Math.PI * (i + .5) / 13; K.ball(g, 178 + Math.cos(a) * 116, 916 + Math.sin(a) * 25, 13 + r() * 8, r() < .5 ? '#f3cf90' : '#e6b772', { shine: 0 }); } g.restore(); g.globalCompositeOperation = 'source-atop'; K.texture(g, 'sand', 0, 890, 340, 90, .8); });
  const lipN = api.layer(320, 70, g => { g.drawImage(lip, 0, 0, 320, 70); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(46,38,120,.62)'; g.fillRect(0, 0, 320, 70); });
  const fr1 = api.layer(280, 190, g => { g.translate(12, 84); frond(g, K, 240, '#58b46b'); }), cl = api.layer(210, 120, g => { K.cloud(g, 95, 74, 1, '#ffffff'); });
  const rays = api.layer(900, 900, g => { g.translate(450, 450); for (let i = 0; i < 18; i++) for (let k = 1; k <= 5; k++) { const a = i / 18 * TAU, w = (i % 2 ? .1 : .16) * k / 5; g.fillStyle = stops(g.createRadialGradient(0, 0, 20, 0, 0, 450), [[0, 'rgba(255,250,220,.34)'], [.3, 'rgba(255,238,180,.13)'], [.7, 'rgba(255,230,165,.04)'], [1, 'rgba(255,225,150,0)']]); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 450, a - w, a + w); g.closePath(); g.fill(); } }, .6);
  const dim = api.layer(180, 130, g => { g.fillStyle = stops(g.createRadialGradient(90, 32, 8, 90, 42, 130), [[0, '#ffffff'], [.3, '#efe2fa'], [.65, '#d0c2f2'], [1, '#b7a8ea']]); g.fillRect(0, 0, 180, 130); }, 1);
  const night = api.layer(32, 160, g => { g.fillStyle = lin(g, 0, 0, 0, 160, [0, '#141a5e'], [.2, '#33349a'], [.34, '#8a55ae'], [.425, '#f2a08e'], [.432, '#7f7cc4'], [.5, '#2f66ae'], [.6, '#1f7fae'], [.67, '#5aa6c4'], [.7, '#8d7fb8'], [1, '#6a5fa8']); g.fillRect(0, 0, 32, 160); }, 1);
  const tile = TYPES.map((t, i) => { const c = api.canvas(256, 256), g = c.getContext('2d'), r = K.mulberry(60 + i); g.fillStyle = SANDC[t]; g.fillRect(0, 0, 256, 256); K.texture(g, 'sand', 0, 0, 256, 256, 1); for (let k = 0; k < 900; k++) { g.fillStyle = K.tone(SANDC[t], r() < .5 ? .35 + r() * .4 : -.1 - r() * .16); g.fillRect(r() * 256, r() * 256, 1.6 + r() * 1.6, 1.6 + r() * 1.4); } if (t === 'star') for (let k = 0; k < 46; k++) { g.fillStyle = r() < .5 ? '#ffffff' : '#ffd98a'; K.starPath(g, r() * 256, r() * 256, 4 + r() * 3, r()); g.fill(); } return c; });
  const FLC = ['#ff8fb0', '#ffd257', '#ffffff', '#b59cff', '#ff9a6b', '#7fc8f5'], flw = FLC.map(c => api.layer(60, 72, g => { g.translate(30, 68); g.strokeStyle = '#5fae58'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-1, -20, 0, -36); g.stroke(); K.leaf(g, 0, -10, 17, -.5, '#7cc96a'); K.flower(g, 0, -40, 15.5, c, { rot: .3 }); }, 2));
  const chestL = [0, 1].map(o => api.layer(260, 220, g => { g.translate(130, 190); chest(g, K, o, 0); }));
  const starL = [0, 1].map(q => api.layer(1846, 460, g => { g.translate(240, 50); g.fillStyle = q ? '#fff6d0' : '#e6eeff'; g.beginPath(); for (let i = q; i < 110; i += 2) { const s = stars[i]; g.moveTo(s[0] + s[2], s[1]); g.arc(s[0], s[1], s[2], 0, TAU); } g.fill(); }, .8));
  const fwL = ['#ffd257', '#ff8fb0', '#8fe0ff', '#c9a6ff', '#a6f0b4'].map(c => api.layer(200, 200, g => { g.translate(100, 100); g.lineCap = 'round'; for (let k = 0; k < 2; k++) for (let i = 0; i < 16; i++) { const a = (i + k * .5) / 16 * TAU, r0 = k ? 22 : 50, r1 = k ? 48 : 88; g.strokeStyle = k ? '#ffffff' : c; g.lineWidth = k ? 3.4 : 5; g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke(); el(g, Math.cos(a) * r1, Math.sin(a) * r1, k ? 3 : 5, k ? 3 : 5, k ? c : '#fffbe6'); } }, 1.5));
  // 粒の絵: 64px のます目に1回だけ描き、あとは貼るだけにする
  const atlas = api.canvas(640, 640), ag = atlas.getContext('2d'), slots = new Map(); let nSlot = 0; const EXT = { spark: 1.9, glow: 2.4, drop: 1.6, star: 1.08, heart: 1.05, petal: 1, leaf: 1.1, puff: 1, dot: 1 };
  function slotOf(kind, c) {
    const key = kind + c; let i = slots.get(key); if (i !== undefined) return i; i = nSlot++ % 100; for (const [k, v] of slots) if (v === i) { slots.delete(k); break; } slots.set(key, i);
    const g = ag, r = 30 / EXT[kind]; g.save(); g.beginPath(); g.rect(i % 10 * 64, (i / 10 | 0) * 64, 64, 64); g.clip(); g.clearRect(i % 10 * 64, (i / 10 | 0) * 64, 64, 64); g.translate(i % 10 * 64 + 32, (i / 10 | 0) * 64 + 32);
    if (kind === 'glow') K.glow(g, 0, 0, 31, c, 1, false); else if (kind === 'spark') { K.glow(g, 0, 0, 31, c, 1, false); K.glow(g, 0, 0, 17, '#fffbe0', .7, false); g.fillStyle = '#fffef4'; K.starPath(g, 0, 0, r * 1.3, 0, 4, .3); g.fill(); }
    else if (kind === 'star') { g.fillStyle = c; K.starPath(g, 0, 0, r, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; K.starPath(g, -r * .1, -r * .14, r * .5, 0); g.fill(); } else if (kind === 'heart') { g.fillStyle = c; K.heartPath(g, 0, 0, r * .8); g.fill(); }
    else if (kind === 'petal') { el(g, 0, 0, r, r * .6, c); el(g, -r * .2, -r * .12, r * .5, r * .2, 'rgba(255,255,255,.3)'); } else if (kind === 'leaf') K.leaf(g, -r, 0, r * 2, 0, c);
    else if (kind === 'drop') { g.fillStyle = c; g.beginPath(); g.moveTo(0, -r * 1.5); g.quadraticCurveTo(r, 0, 0, r); g.quadraticCurveTo(-r, 0, 0, -r * 1.5); g.fill(); el(g, -r * .25, r * .1, r * .22, r * .22, 'rgba(255,255,255,.6)'); } else if (kind === 'puff') { g.globalAlpha = .34; for (let k = 0; k < 7; k++) el(g, 0, 0, r * (1.04 - k * .085), r * (1.04 - k * .085), c); g.globalAlpha = 1; } else el(g, 0, 0, r, r, c);
    g.restore(); return i;
  }
  function drawMotes(g, M) {
    for (const p of M.list) {
      const u = p.t / p.life, al = Math.min(1, (1 - u) / p.fade) * Math.min(1, p.t * 14 + .25), k = p.kind; if (al <= .01) continue; g.globalAlpha = al;
      if (k === 'ring') { g.strokeStyle = p.color; g.lineWidth = Math.max(1, p.r * .16 * (1 - u)); g.beginPath(); g.arc(p.x, p.y, p.r * (.3 + .7 * easeOut(u)), 0, TAU); g.stroke(); continue; }
      const i = slotOf(k, p.color), z = p.r * EXT[k] * (k === 'puff' ? .5 + .6 * easeOut(u) : k === 'spark' ? 1.25 - u * .35 : k === 'dot' ? 1 - u * .3 : 1) * 32 / 30, sx = i % 10 * 64, sy = (i / 10 | 0) * 64;
      if (k === 'glow') { g.globalCompositeOperation = 'lighter'; g.drawImage(atlas, sx, sy, 64, 64, p.x - z, p.y - z, z * 2, z * 2); g.globalCompositeOperation = 'source-over'; } else if (k === 'puff' || k === 'spark' || k === 'dot') g.drawImage(atlas, sx, sy, 64, 64, p.x - z, p.y - z, z * 2, z * 2);
      else { const a = k === 'drop' ? Math.atan2(p.vy, p.vx) + Math.PI / 2 : k === 'heart' ? Math.sin(p.rot) * .3 : p.rot, w = k === 'petal' ? .55 + .45 * Math.abs(Math.cos(p.t * 4 + p.rot)) : 1; g.save(); g.translate(p.x, p.y); g.rotate(a); g.drawImage(atlas, sx, sy, 64, 64, -z, -z * w, z * 2, z * 2 * w); g.restore(); }
    }
    g.globalAlpha = 1;
  }
  const castleC = [0, 1, 2].map(() => api.canvas(460, 440));

  /* ---- 砂つぶの画素 ---- */
  const cv = api.canvas(GW, GH), cg = cv.getContext('2d'), img = cg.createImageData(GW, GH), buf = new Uint32Array(img.data.buffer);
  const pack = (c, a = 255) => { const m = c.match(/[\d.]+/g); return ((a << 24) | (+m[2] << 16) | (+m[1] << 8) | +m[0]) >>> 0; };
  const PAL = new Uint32Array(TYPES.length * 10), VEIL = new Uint32Array(TYPES.length * 4); TYPES.forEach((t, i) => { for (let k = 0; k < 10; k++) PAL[i * 10 + k] = pack(K.tone(SANDC[t], k < 5 ? -.44 + k * .11 : (k - 4) * .13)); for (let k = 0; k < 4; k++) VEIL[i * 4 + k] = pack(K.tone(SANDC[t], [-.16, 0, .16, .4][k]), 0); });
  const px = new Float32Array(MAXG), py = new Float32Array(MAXG), pvx = new Float32Array(MAXG), pvy = new Float32Array(MAXG), pc = new Uint8Array(MAXG), pm = new Uint8Array(MAXG); let ng = 0;
  const hgt = new Int16Array(GW), stack = new Uint8Array(GW * HM), noise = new Int8Array(4096); { const r = K.mulberry(3); for (let i = 0; i < 4096; i++) noise[i] = Math.floor(r() * 3.4) - 1; } const dens = new Uint16Array(GW * GH), dty = new Uint8Array(GW * GH), shp = new Float32Array(GW), shn = new Float32Array(GW), dig = new Float32Array(GW); let pileN = 0, aim = 0, mold = null, stroke = 0;
  const pushPile = (c, t) => { if (c < 2 || c >= GW - 2 || hgt[c] >= HM - 1) return; stack[c * HM + hgt[c]++] = t; pileN++; };
  const slip = (c, d) => { const a = --hgt[c]; stack[(c + d) * HM + hgt[c + d]++] = stack[c * HM + a]; };
  function relax(passes) { for (let p = 0; p < passes; p++) { const f = p & 1; for (let q = 4; q < GW - 4; q++) { const c = f ? GW - q : q, a = hgt[c]; if (!a) continue; const l = a - hgt[c - 1], r = a - hgt[c + 1]; if (p && dig[c] > .5 && l < 3 && r < 3) continue; if (l > 1 || r > 1) slip(c, l > r || (l === r && f) ? -1 : 1); else { const l3 = a - hgt[c - 3], r3 = a - hgt[c + 3]; const m = a < 14 ? 1 : 2; if (l3 > m && l > 0 && l3 >= r3) slip(c, -1); else if (r3 > m && r > 0) slip(c, 1); } } } }
  for (let c = 0; c < GW; c++) { const u = Math.abs(c - 230) / 46; const n = u < 1 ? Math.round(22 * (1 - u)) : 0; for (let k = 0; k < n; k++) pushPile(c, 0); } relax(8);
  function grain(x, y, vx, vy, t, m) { if (ng >= MAXG) return; px[ng] = x; py[ng] = y; pvx[ng] = vx; pvy[ng] = vy; pc[ng] = t * 10 + 3 + Math.floor(fr() * 6); pm[ng] = m; ng++; }

  // つついた所がへこみ、けずれた砂は左右へとんで積もりなおす（砂の量はへらない）
  function dent(x, pw, dir) {
    const c0 = (x - GX) / GS | 0, w = 34; for (let c = Math.max(4, c0 - w); c <= Math.min(GW - 5, c0 + w); c++) {
      const u = (c - c0) / w, q = 1 - u * u, n = Math.min(hgt[c] - 2, Math.round((8 + hgt[c] * .46) * pw * q)); dig[c] = Math.max(dig[c], Math.min(1, q * 2.4)) + q * .5; if (n <= 0) continue;
      for (let k = 0; k < n; k++) { const ty = stack[c * HM + --hgt[c]]; pileN--; if (ng >= MAXG) continue; const sd = dir ? dir * (.5 + fr()) : (u + (fr() - .5) * .5 > 0 ? 1 : -1) * (.5 + fr() * .9); grain(GX + c * GS + fr() * 2, BASE - hgt[c] * GS - fr() * 6, sd * (70 + 150 * pw), -(70 + fr() * 250) * (.5 + pw * .6), ty, 3); }
    }
  }
  const onMold = p => mold && Math.abs(p.x - mold.x) < 190 && p.y > BASE - 330 * mold.up - 20 && p.y < BASE + 40;
  const onPile = (x, y, m) => { const c = (x - GX) / GS | 0; return c > 4 && c < GW - 4 && hgt[c] > 4 && y > BASE - hgt[c] * GS - m && y < BASE + 34; };

  /* ---- ようす ---- */
  const S = { x: SX, y: SY, vx: 0, vy: 0, a: 0, va: 0, ax: 0, ay: 0, held: false, ox: 0, oy: 0, gx: 0, tx: SX, ty: SY }, P = { on: false, x: 0, y: 0 };
  const dx = R * 2 / NC, colX = i => -R + (i + .5) * dx, fl = new Float32Array(NC), sand = new Float32Array(NC), full = new Float32Array(NC); let V0 = 0; for (let i = 0; i < NC; i++) { const x = colX(i), u = x / R; fl[i] = floorAt(x); full[i] = Math.max(0, fl[i] + 40 * (1 - u * u) - 12); V0 += full[i]; }
  let amt = 0, t = 0, J = 0, jolt = 0, flow = 0, touched = 0, joy = 0, phase = 'fill', load = null, loads = 0, note = 0, idleT = 0, bodies = [], show = null, castleA = null, castles = [], nCastle = 0, pour = null, shelfWob = 0, beam = 0, runout = 0;
  const found = {}, cellS = {}, order = []; for (const n of NAMES) { found[n] = 0; cellS[n] = api.spring(0, 210, 9); } let nFound = 0, jar = [];
  const motes = api.motes(230), front = api.motes(120), sq = api.spring(0, 260, 12), jarS = api.spring(0, 200, 9), palmS = api.spring(0, 40, 3), flagS = api.spring(0, 60, 3), chestS = api.spring(0, 240, 10);
  const who = {}; for (const k of ['bear', 'mole', 'poro', 'gull', 'dino', 'bunny', 'cat', 'frog']) who[k] = { hop: api.spring(0, 190, 9), joy: 0, here: k === 'bear' || k === 'mole' || k === 'poro' || k === 'gull', t: 0 };
  const E = { dusk: 0, duskT: 0, cap: 0, dance: 0, snow: 0, whale: null, boat: null, bulbs: 0, bulbT: 0, bulbTo: 0, crown: 0, chest: 0, chestTo: 0, bubbles: [], drops: [], comets: [], rings: [], flowers: [], flowerQ: 0, cd: {} };
  const FLP = [[36, 962], [300, 958], [372, 1012], [486, 1010], [640, 1014], [716, 988], [790, 1012], [946, 1010], [1040, 962], [1106, 1012], [1322, 1008], [20, 1014], [468, 958], [226, 1010], [1096, 938], [1342, 946], [604, 986], [930, 962], [-40, 990], [1400, 990], [-110, 1000], [1470, 1000], [130, 984], [1000, 1012]];
  const flakes = []; for (let i = 0; i < 150; i++) flakes.push([rnd() * 1900, rnd() * 1100, 3.5 + rnd() * rnd() * 9, 70 + rnd() * 90, rnd() * 6]);
  sfx.ambience('waves', .9); sfx.ambience('birds', .5); const hiss = sfx.hold({ type: 'noise', kind: 'bandpass', f: 1900, q: .5, vol: 0 });

  /* ---- ふるいの中の砂 ---- */
  const colOf = x => clamp(Math.floor((x + R) / dx), 0, NC - 1);
  const surf = x => { const i = clamp((x + R) / dx - .5, 0, NC - 1.001), a = Math.floor(i), f = i - a; return lerp(fl[a] - sand[a], fl[a + 1] - sand[a + 1], f); };
  const rest = (x, r) => { let m = 999; for (let k = -4; k <= 4; k++) { const o = r * k * .24, y = floorAt(x + o) - Math.sqrt(r * r - o * o); if (y < m) m = y; } return m; };
  let visit = 0; function newLoad() {
    loads++; if (!order.length) { const q = NAMES.filter(n => n !== 'crown' || nFound); while (q.length) order.push(q.splice(Math.floor(rnd() * q.length), 1)[0]); if (!nFound) order.unshift('crown'); }
    visit++; const main = order.shift(), n = loads === 1 ? 0 : loads % 3 === 0 ? 2 : loads % 2 === 0 ? 1 : Math.floor(rnd() * 2);
    const pairs = [[0, 0], [1, 0], [0, 2], [3, 4], [2, 1], [4, 0], [1, 3], [0, 4], [2, 3]], c = loads <= 4 ? pairs[loads - 1] : pairs[1 + Math.floor(rnd() * 8)];
    load = { low: c[0], top: c[1], lowV: c[0] === c[1] ? 0 : .46, size: visit === 1 ? .82 : 1, put: 0, main };
    bodies = [{ k: main, r: 60, x: rnd() < .5 ? -40 : 40, y: 60, vx: 0, vy: 0, rot: (rnd() - .5) * .8, vr: 0, main: true, clk: 0 }]; for (let i = 0; i < n; i++) bodies.push({ k: api.pick(BITS), r: 22, x: i ? -110 : 110, y: 60, vx: 0, vy: 0, rot: 0, vr: 0, main: false, clk: 0 });
    note = 0; runout = 0;
  }
  function addSand(v, at) { // v: 満タン=1 の割合
    let w = 0; for (let i = 0; i < NC; i++) { const d = (colX(i) - at) / 105; w += Math.exp(-d * d); } for (let i = 0; i < NC; i++) { const d = (colX(i) - at) / 105; sand[i] += v * V0 * Math.exp(-d * d) / w; }
  }
  function slosh(gx, gy) {
    const sl = clamp(gx / Math.max(700, gy), -.85, .85), rep = lerp(lerp(.5, .2, clamp(Math.abs(S.a) / .32, 0, 1)), .08, clamp(Math.max(J * 1.3, pour && load.put < load.size ? .6 : 0), 0, 1)) * dx;
    for (let p = 0; p < 3; p++) for (let q = 0; q < NC - 1; q++) { const i = p & 1 ? NC - 2 - q : q, d = (sand[i] - fl[i]) - (sand[i + 1] - fl[i + 1]) + sl * dx; if (d > rep) { const m = Math.min(sand[i], (d - rep) * .32); sand[i] -= m; sand[i + 1] += m; } else if (d < -rep) { const m = Math.min(sand[i + 1], (-d - rep) * .32); sand[i + 1] -= m; sand[i] += m; } }
  }
  const world = (x, y) => { const c = Math.cos(S.a), s = Math.sin(S.a); return [S.x + x * c - y * s, S.y + x * s + y * c]; };
  function sift(n) {
    if (amt <= 0 || !load) return; const q = V0 * 1 / LOADG;
    for (let k = 0; k < n; k++) {
      let i = 0, ok = false; for (let j = 0; j < 4 && !ok; j++) { i = Math.floor(fr() * NC); ok = sand[i] > .4 && fr() * 70 < sand[i] + 14; } if (!ok) continue;
      sand[i] = Math.max(0, sand[i] - q); const low = load.lowV > 0 && fr() < .9; if (load.lowV > 0) load.lowV -= 1 / LOADG;
      let lx = (Math.floor(colX(i) / 15) + .5) * 15 + (fr() + fr() - 1) * 6; lx = clamp(lx, -R + 6, R - 6); const p = world(lx, floorAt(lx) + 3); grain(p[0], p[1] + fr() * 8, S.vx * .55 + (fr() - .5) * 22, Math.max(0, S.vy * .4) + 40 + fr() * 90, low ? load.low : load.top, 0);
    }
  }
  const soft = (d, a, b) => { const m = Math.abs(d); return m < a ? d : Math.sign(d) * (a + b * (1 - Math.exp(-(m - a) / b))); };

  /* ---- ごほうび ---- */
  const burst = (x, y, n, c, v, kind = 'spark') => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd() * .4, q = v * (.5 + rnd() * .7); front.add({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .2, g: v * .7, drag: 1.4, r: 7 + rnd() * 8, kind, color: Array.isArray(c) ? c[i % c.length] : c, life: .7 + rnd() * .8, spin: 3 }); } };
  const cheer = s => { joy = Math.max(joy, s); };
  const invite = k => { const w = who[k]; if (w.here) return false; w.here = true; w.t = 0; return true; };
  function event(k, x, y, big) { // 宝ごとのできごと。big=false はたなの宝をさわったとき
    const v = big ? 1 : .7;
    switch (k) {
      case 'crown': E.crown = E.crown || .001; who.bear.joy = 3; who.bear.hop.kick(3.4); sfx.note('bell', 5, { vol: .14 * v }); sfx.note('bell', 7, { vol: .13 * v, delay: .16 }); sfx.note('bell', 10, { vol: .13 * v, delay: .32 }); for (let i = 0; i < 16; i++) motes.add({ x: BEAR.x + (rnd() - .5) * 150, y: BEAR.y - 230 - rnd() * 60, vy: 30, g: 40, r: 7 + rnd() * 6, kind: 'star', color: api.pick(['#ffd357', '#fff0b0', '#ffb84d']), life: 1.4 + rnd(), spin: 2, sway: 40 }); break;
      case 'musicbox': E.dance = 5.4; [7, 9, 10, 9, 7, 5, 4, 5, 7, 5, 4, 2, 3, 4, 5, 7, 9, 10, 12, 10].forEach((d, i) => sfx.note('musicbox', d, { vol: .11 * v, delay: .1 + i * .25 })); [0, 3, 2, 3, 0, 4, 3, 0].forEach((d, i) => sfx.note('bass', d - 5, { vol: .08 * v, delay: .1 + i * .62 })); break;
      case 'egg': who.dino.joy = 3; if (!invite('dino')) who.dino.hop.kick(4); sfx.fx('giggle', { delay: .1 }); break;
      case 'key': E.chestTo = 1; E.chest = Math.min(E.chest, .3); chestS.kick(5); sfx.fx('snap'); sfx.fx('sparkle', { delay: .15 }); for (let i = 0; i < (big ? 26 : 12); i++) E.drops.push({ k: api.pick(['ruby', 'sapphire', 'emerald', 'amethyst', 'coin', 'coin']), x: CHEST.x + (rnd() - .5) * 70, y: CHEST.y - 74, vx: (rnd() - .72) * 520, vy: -520 - rnd() * 520, rot: rnd() * 6, t: -i * .05, fl: 905 + rnd() * 100, n: 0 }); break;
      case 'star': E.duskT = big ? 7.5 : 5; sfx.note('pad', 0, { vol: .14 * v, dur: 4 }); sfx.note('pad', 4, { vol: .12 * v, dur: 4, delay: .3 }); [5, 7, 9, 12, 14, 12, 10, 14].forEach((d, i) => sfx.note('musicbox', d, { vol: .07 * v, delay: .4 + i * .42 })); for (let i = 0; i < (big ? 11 : 6); i++) E.comets.push({ t: -.7 - i * .46 - rnd() * .3, x: 150 + rnd() * 1200, y: -20 + rnd() * 170, s: .8 + rnd() * .5 }); break;
      case 'shell': [2, 4, 5, 7, 9].forEach((d, i) => sfx.note('flute', d, { vol: .07 * v, delay: i * .14 })); for (let i = 0; i < (big ? 15 : 8) && E.bubbles.length < 22; i++) E.bubbles.push({ x: x + (rnd() - .5) * 60, y: y + (rnd() - .5) * 30, vx: (rnd() - .5) * 900, vy: -120 + rnd() * 560, r: 24 + rnd() * 38, t: -i * .07, life: 6 + rnd() * 5, h: rnd() * 360 }); break;
      case 'cup': E.flowerQ = Math.min(FLP.length, E.flowerQ + (big ? 10 : 3)); [0, 2, 3, 5, 7, 8, 10].forEach((d, i) => sfx.note('marimba', d, { vol: .1 * v, delay: i * .1 })); for (let i = 0; i < 26; i++) front.add({ x, y: y - 40, vx: (rnd() - .5) * 560, vy: -260 - rnd() * 300, g: 420, drag: .8, r: 9 + rnd() * 8, kind: 'petal', color: api.pick(['#ff9fc2', '#ffd76a', '#ffffff', '#a9d8ff', '#ffb48a']), life: 1.6 + rnd() * 1.4, spin: 2, sway: 50 }); break;
      case 'bottle': sfx.fx('pop'); sfx.fx('splash', { delay: 1, vol: .5 }); if (!E.boat || !big) E.boat = E.boat && !big ? Object.assign(E.boat, { hop: 1 }) : { t: 0, x0: x, y0: y, hop: 0 }; break;
      case 'bell': [7, 7, 9].forEach((d, i) => { for (const e of [0, 5]) sfx.note('bell', d + e, { vol: (e ? .04 : .11) * v, delay: i * .32 }); }); if (!invite('bunny') && !(big && invite('cat')) && !(big && invite('frog'))) { who.bunny.hop.kick(4); who.bunny.joy = 2; } for (let i = 0; i < 3; i++) E.rings.push({ x, y, t: -i * .32 }); break;
      case 'conch': sfx.note('flute', -3, { vol: .13 * v, dur: 1.1 }); sfx.note('flute', 0, { vol: .1 * v, dur: 1.1, delay: .1 }); sfx.fx('splash', { delay: 1.4, vol: .8 }); if (!E.whale) E.whale = { t: 0, x: rnd() < .5 ? 545 : 850, d: rnd() < .5 ? 1 : -1 }; break;
      case 'globe': E.snow = big ? 9 : 6; [12, 10, 9, 7, 9, 5].forEach((d, i) => sfx.note('musicbox', d, { vol: .08 * v, delay: i * .22 })); break;
      case 'lantern': E.bulbTo = 13; if (!big) E.bulbs = 0; E.duskT = Math.max(E.duskT, big ? 4.6 : 3); E.bulbT = 0; break;
    }
  }
  function reveal(b) {
    const p = world(b.x, b.y); show = { k: b.k, t: 0, x: p[0], y: p[1], fx: p[0], fy: p[1], s: 1.28, rot: b.rot, ev: 0, c: GLOWC[b.k], n: nFound }; b.gone = true; joy = 3; cheer(3); idleT = 0;
    api.spark(p[0], p[1]); sfx.fx('cheer', { vol: .9 }); sfx.fx('sparkle', { delay: .2 }); sq.kick(-3.5); for (const k in who) if (who[k].here) who[k].hop.kick(2.4 + rnd() * 1.4);
    burst(p[0], p[1], 26, ['#fff3b8', '#ffd357', GLOWC[b.k]], 560);
    phase = 'show'; pour = null;
  }
  const evAt = { crown: 1.05, musicbox: .5, egg: 1.05, key: 1.35, star: .75, shell: .75, cup: .7, bottle: .85, bell: .6, conch: .65, globe: .7, lantern: .7 };
  const leave = { musicbox: 3.3, egg: 2.7, key: 1.9 };
  function stepShow(dt) {
    const s = show; s.t += dt; const i = NAMES.indexOf(s.k), cell = cellPos(i), T1 = leave[s.k] || 2.35, HY = s.k === 'egg' || s.k === 'musicbox' ? 262 : 226;
    if (s.t < .6) { const u = easeBack(s.t / .6); s.x = lerp(s.fx, SX, u); s.y = lerp(s.fy, HY, u); s.s = lerp(1.28, 1.95, u); s.rot = lerp(s.rot, 0, .14); }
    else if (s.t < T1) { const u = s.t - .6; s.x = SX; s.y = HY + Math.sin(u * 3) * 7; s.s = 1.95 + Math.sin(u * 5) * .03; s.rot = s.k === 'bell' ? Math.sin(u * 11) * .3 * Math.exp(-u * .8) : s.k === 'globe' ? Math.sin(u * 22) * .16 * Math.exp(-u * 1.4) : s.k === 'cup' ? Math.sin(u * 6) * .1 : Math.sin(u * 2.4) * .06; if (s.k === 'key' && s.t > 1.05) { const w = smooth((s.t - 1.05) / .35); s.x = lerp(SX, CHEST.x - 6, w); s.y = lerp(226, CHEST.y - 70, w) - Math.sin(w * Math.PI) * 120; s.s = lerp(1.95, .8, w); s.rot = w * 2.2; } }
    else { const w = clamp((s.t - T1) / .72, 0, 1), u = smooth(w), x0 = s.k === 'key' ? CHEST.x - 6 : SX, y0 = s.k === 'key' ? CHEST.y - 70 : HY, a = s.k === 'key' ? .8 : 1.95; s.x = lerp(x0, cell[0], u); s.y = lerp(y0, cell[1], u) - Math.sin(u * Math.PI) * 130; s.s = lerp(a, .72, u); s.rot = Math.sin(w * Math.PI) * .5; if (fr() < .7) front.add({ x: s.x + (fr() - .5) * 40, y: s.y + (fr() - .5) * 40, r: 5 + fr() * 6, kind: 'spark', color: s.c, life: .6, vy: 30 });
      if (w >= 1) { if (!found[s.k]) nFound++; found[s.k]++; cellS[s.k].set(-.4).to = 0; cellS[s.k].kick(5); shelfWob = 1; burst(cell[0], cell[1], 9, [s.c, '#fff6cf'], 190); sfx.note('bell', 2 + nFound % 6, { vol: .13 }); sfx.fx('thud', { vol: .3 }); show = null; if (pileN > 19000 && !castleA) startCastle(); if (nFound === 12 && !fin && NAMES.every(n => found[n] > finN)) startFin(); save(); return; } }
    if (!s.ev && s.t > evAt[s.k]) { s.ev = 1; event(s.k, s.x, s.y, true); }
    if (s.t > 1.55 && !pour) { newLoad(); pour = { t: 0 }; phase = 'fill'; }
    if (s.t < 2.2 && fr() < .5) { const a = fr() * TAU; front.add({ x: s.x + Math.cos(a) * 90, y: s.y + Math.sin(a) * 80, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 - 20, r: 5 + fr() * 7, kind: 'spark', color: fr() < .5 ? '#fff3c0' : s.c, life: .8, spin: 2 }); }
  }
  const FLAGC = ['#ff6f7d', '#6fc3f0', '#ffcf4d', '#b28cf0'];
  function bake(n, h) { const im = castleC[n % 3], g = im.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 460, 440); g.setTransform(1.25, 0, 0, 1.25, 230, 400); castle(g, K, h.map(i => TYPES[i]), FLAGC[n % 4]); return im; }
  function makeCastle() { // 山のてっぺんの砂の層が、そのままお城の色になる
    let m = 230; for (let k = 40; k < GW - 40; k++) if (hgt[k] > hgt[m]) m = k; const h = []; for (let i = 0; i < 7; i++) h.push(hgt[m] ? stack[m * HM + Math.floor(hgt[m] * (i + .5) / 7)] : 0); return { im: bake(nCastle, h), h, x: clamp(GX + m * GS, 570, 850) };
  }
  function startCastle() {
    const q = mold || { ...makeCastle(), up: 0 }; castleA = { t: 0, im: q.im, h: q.h, x: q.x, up0: q.up, n: nCastle, slot: SLOT[nCastle % 2], id: nCastle % 2 }; mold = null; nCastle++; sfx.fx('rub'); sfx.fx('rub', { delay: .15 }); sfx.fx('rub', { delay: .3, deg: 1 });
  }
  function stepCastle(dt) {
    const c = castleA; c.t += dt; if (c.t < .9) { for (let i = 0; i < GW; i++) if (hgt[i]) { const d = Math.min(hgt[i], Math.ceil(hgt[i] * .1)); hgt[i] -= d; pileN -= d; } if (fr() < .8) motes.add({ x: c.x + (fr() - .5) * 420, y: 830 + fr() * 50, vx: (fr() - .5) * 160, vy: -40 - fr() * 60, r: 26 + fr() * 26, kind: 'puff', color: 'rgba(255,240,206,.55)', life: .8, fade: .8 }); }
    if (c.t > 1 && !c.ok) { c.ok = 1; api.spark(c.x, 740); sfx.fx('cheer', { vol: .7 }); burst(c.x, 720, 22, ['#ffd357', '#ff9db6', '#9fe0ee', '#ffffff'], 520, 'star'); cheer(2.6); for (const k in who) if (who[k].here) who[k].hop.kick(3); }
    if (c.t > 2.5) for (const q of castles) if (q.id === c.id) { if (!q.out) { q.out = .001; sfx.fx('crumble', { vol: .35 }); puff(q.x, q.y - 20, 'rgba(255,240,206,.7)', 7); } q.out = Math.min(1, q.out + dt / .6); }
    if (c.t > 4) { castles = castles.filter(q => q.id !== c.id); castles.push({ im: c.im, h: c.h, n: c.n, id: c.id, x: c.slot[0], y: c.slot[1], s: c.slot[2], out: 0 }); motes.add({ x: c.slot[0], y: c.slot[1], r: 60, kind: 'puff', color: 'rgba(255,240,206,.6)', life: .6 }); sfx.fx('thud', { vol: .6 }); castleA = null; save(); }
  }
  // せり上がってから、奥の置き場所へぴょんぴょんと移る。up: 地面から出ている割合
  const castlePose = c => { const u = clamp((c.t - 3.1) / .9, 0, 1); return { x: lerp(c.x, c.slot[0], smooth(u)), y: lerp(BASE + 8, c.slot[1], smooth(u)) - Math.abs(Math.sin(u * Math.PI * 2)) * 60 * (1 - u * .5), s: lerp(1, c.slot[2], smooth(u)), up: lerp(c.up0, 1, easeBack(clamp((c.t - .1) / .8, 0, 1))), sy: 1 + Math.sin(c.t * 9) * .018 * (1 - u) }; };
  function drawRise(g, im, x, y, up) { if (up < .01) return; g.save(); g.beginPath(); g.rect(x - 200, 300, 400, y - 318 + 44 * smooth((up - .82) / .18)); g.clip(); g.drawImage(im, x - 184, y - 320 + (1 - up) * 312, 368, 352); g.restore(); }

  /* ---- 12種そろった大祝い: 宝がたなから飛び出し、ふるいのまわりを回る ---- */
  let fin = null, finN = 0; const FT = 12, fw = [];
  function startFin() {
    fin = { t: 0, v: finN % 3, d: finN % 2 ? -1 : 1, note: 0, k: new Float32Array(12) }; finN++; E.dance = Math.max(E.dance, FT - 1.5); joy = 4; E.bulbTo = 13; if (fin.v === 0) E.duskT = FT - 1.6; else if (fin.v === 1) E.snow = FT - 1; for (const k of ['dino', 'bunny', 'cat', 'frog']) invite(k);
    api.spark(SX, 300); sfx.fx('cheer', { vol: 1 }); sfx.fx('sparkle', { delay: .3 }); [0, 4, 7, 4, 2, 5, 7, 5, 0, 4, 7, 9, 7, 4, 2, 0].forEach((d, i) => sfx.note('bass', d - 7, { vol: .07, delay: .4 + i * .62 })); [7, 9, 11, 14, 11, 9, 7, 9, 11, 9, 7, 4, 5, 7, 9, 7, 5, 4, 2, 4, 5, 7, 9, 11, 12, 14, 16, 14].forEach((d, i) => sfx.note('musicbox', d, { vol: .1, delay: .5 + i * .34 }));
  }
  const finOut = i => fin ? smooth(clamp((fin.t - .15 - i * .13) / .9, 0, 1)) * (1 - smooth(clamp((fin.t - FT + 2.7 - i * .13) / .95, 0, 1))) : 0;
  function finPose(i) { const o = finOut(i), a = i / 12 * TAU + fin.t * .72 * fin.d, c = cellPos(i), z = Math.sin(a), hop = Math.max(0, Math.sin(fin.t * 5.8 - i * .52)) ** 6; return { x: lerp(c[0], SX - 40 + Math.cos(a) * 452, o), y: lerp(c[1], 262 + z * 92 - hop * 30, o) - Math.sin(o * Math.PI) * 60, s: lerp(.72, 1.28 + z * .34, o) * (1 + fin.k[i] * .35), rot: Math.sin(fin.t * 2 + i) * .12 * o + fin.k[i] * 1.6, z: o > .5 ? z : 1, o }; }
  function stepFin(dt) {
    const o = fin.t; fin.t += dt; for (let i = 0; i < 12; i++) fin.k[i] *= .93; const n = Math.floor(fin.t / .95); if (n !== fin.note && fin.t > 1.6 && fin.t < FT - 2.2) { fin.note = n; fw.push({ x: 180 + rnd() * 880, y: 60 + rnd() * 190, t: 0, c: n % 5, s: .8 + rnd() * .7, r: rnd() * 6 }); sfx.fx('pop', { vol: .4, deg: n % 5 }); }
    if (fin.v === 0 && fr() < .03) E.comets.push({ t: 0, x: 100 + fr() * 1100, y: -10 + fr() * 170, s: .8 + fr() * .5 }); if (fin.v === 2 && fr() < .12 && E.bubbles.length < 20) E.bubbles.push({ x: 120 + fr() * 1000, y: 700 + fr() * 60, vx: (fr() - .5) * 200, vy: -160 - fr() * 200, r: 22 + fr() * 32, t: 0, life: 5 + fr() * 4, h: fr() * 360 });
    if (fr() < .6) { const i = Math.floor(fr() * 12), q = finPose(i); if (q.o > .1) front.add({ x: q.x + (fr() - .5) * 60, y: q.y + (fr() - .5) * 60, vy: 40, r: 6 + fr() * 6, kind: 'spark', color: GLOWC[NAMES[i]], life: .7 }); }
    if (o < 6 && fin.t >= 6) { cheer(3); for (const k in who) if (who[k].here) who[k].hop.kick(4); sfx.fx('cheer', { vol: .7 }); } if (fin.t > FT + .6) { fin = null; for (const m of NAMES) cellS[m].kick(3); shelfWob = 1; sfx.fx('thud', { vol: .4 }); save(); }
  }
  function drawFin(g, front) { for (let i = 0; i < 12; i++) { const q = finPose(i); if (q.o <= 0 || (q.z > 0) !== front) continue; K.glow(g, q.x, q.y, 104 * q.s, GLOWC[NAMES[i]], .75 * q.o, false); g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.scale(q.s, q.s); if (NAMES[i] === 'egg') { K.glow(g, 0, -12, 52, '#fff6b8', q.o, false); g.fillStyle = '#ffd357'; K.starPath(g, 0, -20 * q.o, 17 * q.o, Math.sin(fin.t * 3) * .3); g.fill(); g.drawImage(eggLow, -58, -58, 116, 116); } else g.drawImage(SP[NAMES[i]], -58, -58, 116, 116); g.restore(); } }

  /* ---- 思い出: 部屋を出ても残すもの ---- */
  function save() {
    const M = api.memo, idx = n => NAMES.indexOf(n); M.v = 1; M.f = NAMES.map(n => found[n]); M.j = jar.map(k => BITS.indexOf(k)); M.c = castles.filter(c => !c.out).map(c => [c.n, ...c.h]); M.n = nCastle; M.w = ['dino', 'bunny', 'cat', 'frog'].map(k => who[k].here ? 1 : 0);
    M.e = [E.crown > 0 ? 1 : 0, E.chestTo, E.bulbTo > 0 ? 1 : 0, E.boat ? 1 : 0, E.flowerQ]; M.o = (load && !show ? [load.main] : []).concat(order).map(idx); M.g = finN; M.l = loads;
  }
  function recall() {
    const M = api.memo, arr = (v, n) => Array.isArray(v) ? v.slice(0, n) : [], int = (v, a, b) => Number.isFinite(v) ? clamp(Math.floor(v), a, b) : a; if (!M || M.v !== 1 || !Array.isArray(M.f)) return;
    arr(M.f, 12).forEach((v, i) => { found[NAMES[i]] = int(v, 0, 9999); if (found[NAMES[i]]) nFound++; }); if (!nFound) return; jar = arr(M.j, 16).map(v => BITS[int(v, 0, BITS.length - 1)]); nCastle = int(M.n, 0, 9999); finN = int(M.g, 0, 9999); loads = int(M.l, 0, 9999);
    arr(M.c, 2).forEach(q => { if (!Array.isArray(q) || q.length < 8) return; const n = int(q[0], 0, 9999), h = q.slice(1, 8).map(v => int(v, 0, 4)), S0 = SLOT[n % 2]; castles.push({ im: bake(n, h), h, n, id: n % 2, x: S0[0], y: S0[1], s: S0[2], out: 0 }); });
    arr(M.w, 4).forEach((v, i) => { if (v) { const w = who[['dino', 'bunny', 'cat', 'frog'][i]]; w.here = true; w.t = 9; } }); const e = arr(M.e, 5); if (e[0]) E.crown = 1; if (e[1]) E.chest = E.chestTo = 1; if (e[2]) E.bulbs = E.bulbTo = 13; if (e[3]) E.boat = { t: 9, x0: 0, y0: 0, hop: 0 };
    E.flowerQ = int(e[4], 0, FLP.length); for (let i = 0; i < E.flowerQ; i++) E.flowers.push({ x: FLP[i][0], y: FLP[i][1], s: api.spring(1, 120, 8), c: i % 6 }); arr(M.o, 12).forEach(v => { const n = NAMES[int(v, 0, 11)]; if (!order.includes(n)) order.push(n); });
  }

  /* ================= 毎コマの動き ================= */
  let acc = 0, ld = 0, pk = 0, dep = .1; const fly = []; recall(); newLoad(); pour = { t: .4 };
  function update(dt) {
    t += dt; idleT += dt; joy = Math.max(0, joy - dt); beam *= .94; shelfWob *= .92; if (S.held) idleT = 0;
    /* ふるいの動き: つかめば重さのある手ごたえ、はなせばロープでゆれる */
    if (S.held) {
      const k = 660 / (.62 + .38 * clamp(amt, 0, 1)); S.tx = SX + soft(P.x - S.ox - SX, 108, 60); S.ty = SY + soft(P.y - S.oy - SY, 44, 34);
      S.ax = (S.tx - S.x) * k - S.vx * 45; S.ay = (S.ty - S.y) * k - S.vy * 45;
    } else { S.ax = -(S.x - SX) * 13.5 - S.vx * .62 + Math.sin(t * 1.25) * 185; S.ay = (SY - (S.x - SX) * (S.x - SX) / 640 + amt * 9 - S.y) * 170 - S.vy * 9; }
    S.vx += S.ax * dt; S.vy += S.ay * dt; S.x += S.vx * dt; S.y += S.vy * dt;
    const ta = clamp(-(S.x - SX) / 330 * .42 + (S.held ? S.gx / R * soft(P.y - S.gy, 70, 50) / 100 * .55 : 0) - clamp(S.ax / 140000, -.07, .07), -.5, .5); S.va += ((ta - S.a) * 175 - S.va * 15) * dt; S.a += S.va * dt; sq.step(dt); beam += Math.abs(S.ax) * dt * .0012;
    const sp = Math.hypot(S.vx, S.vy), ac = Math.hypot(S.ax, S.ay), jt = clamp(sp / 640, 0, 1.7) * .75 + clamp(ac / 12000, 0, 1) * .45 + clamp(Math.abs(S.va) * .22, 0, .5); J += (jt - J) * .28; jolt *= .87; flow = Math.max(0, J - .06) + jolt + (S.held ? clamp(Math.abs(S.a) - .1, 0, .4) * .7 : 0); stroke *= .95; if (S.held) flow = Math.max(flow, .09 + .27 * Math.min(1, stroke * 1.6)); aim += (clamp(((S.x - SX) * 1.25 + (S.held ? S.gx * .8 : 0)) / GS, -96, 88) - aim) * Math.min(1, dt * 1.6); for (let c = 0; c < GW; c++) if (dig[c] > 0) dig[c] = Math.max(0, dig[c] - dt * .3);
    /* 砂: ゆれると流れ、網から落ちる */
    const ca = Math.cos(S.a), sa = Math.sin(S.a), aX = clamp(S.ax, -9000, 9000), aY = clamp(S.ay, -6000, 6000), gx = 2200 * sa - (aX * ca + aY * sa) * .45, gy = 2200 * ca - (-aX * sa + aY * ca) * .45;
    if (amt > 0 || phase === 'fill') slosh(gx, gy); let sum = 0; for (let i = 0; i < NC; i++) sum += sand[i]; amt = sum / V0;
    if (load && load.put >= load.size && !show && amt > 0) { if (amt < .15 && (flow > .03 || runout)) runout += dt; acc += runout ? Math.max(420, flow * 260) : flow * 235 * clamp(amt * 4 + .35, 0, 1); } else if (amt > 0) acc += flow * 140;
    const n = Math.min(480, Math.floor(acc)); acc = Math.min(acc - n, 60); if (n > 0) sift(n);
    if (n > 90 && fr() < .22) { const u = (fr() + fr() - 1) * 150, c = clamp((S.x + u - GX) / GS | 0, 0, GW - 1); motes.add({ x: S.x + u, y: BASE - hgt[c] * GS + 4, vx: (fr() - .5) * 70, vy: -18 - fr() * 26, r: 20 + fr() * 24, kind: 'puff', color: K.alpha(SANDC[TYPES[load.lowV > 0 ? load.low : load.top]], .26), life: .8, fade: .95 }); }
    const dir = S.vx > 40 ? 1 : S.vx < -40 ? -1 : 0; if (dir) { pk = Math.max(pk, Math.abs(S.vx)); if (dir !== ld) { if (ld && pk > 180) turn(clamp(pk / 700, .2, 1.5)); ld = dir; pk = 0; } }
    if (runout && fr() < .5) { const lx = (fr() - .5) * 260, p = world(lx, floorAt(lx)); motes.add({ x: p[0], y: p[1], vx: S.vx * .5, vy: 90, g: 700, r: 5 + fr() * 4, kind: 'spark', color: '#fff0a8', life: .6 }); }
    if (flow < .05 && amt > .15) for (let k = 0; k < 2; k++) { const lx = Math.sin(t * .37) * 64 + (fr() - .5) * 5, p = world(lx, floorAt(lx) + 2); grain(p[0], p[1], (fr() - .5) * 9, 36 + fr() * 50, load.lowV > 0 ? load.low : load.top, 1); }
    const step = Math.floor((1 - amt / (load ? load.size : 1)) * 9); if (load && !show && load.put >= load.size && step > note && step < 10) { note = step; sfx.note('marimba', note - 1, { vol: .085 }); const b = bodies.find(q => q.main); if (b && note > 3) { const p = world(b.x, b.y - b.r * .6); front.add({ x: p[0] + (rnd() - .5) * 40, y: p[1], r: 10 + note * 1.3, kind: 'spark', color: GLOWC[b.k], life: .7, spin: 2 }); } }
    if (load && !show && load.put >= load.size && (amt < .008 || runout > 1.3)) { sand.fill(0); amt = 0; const b = bodies.find(q => q.main); if (b) { bodies.forEach((q, i) => { if (!q.main) { const p = world(q.x, q.y); fly.push({ k: q.k, t: -.35 - i * .25, x: p[0], y: p[1], rot: q.rot }); } }); reveal(b); bodies = []; } }
    stepGrains(dt); relax(3); stepBodies(dt, gx, gy); if (show) stepShow(dt); if (castleA) stepCastle(dt); if (mold) { mold.t -= dt; const top = hgt[clamp((mold.x - GX) / GS | 0, 4, GW - 5)] * GS, to = mold.t > 0 ? clamp((top + 26 + mold.n * 36) / 312, 0, .9) : 0; mold.up += (to - mold.up) * .11; if (mold.t < 0 && mold.up < .012) mold = null; } if (fin) stepFin(dt); for (let i = fw.length - 1; i >= 0; i--) { fw[i].t += dt; if (fw[i].t > 1.5) fw.splice(i, 1); } if (pour) stepPour(dt); stepWorld(dt);
    if ((t * 20 | 0) !== ((t - dt) * 20 | 0)) hiss.set({ vol: clamp(Math.min(1, ng / 5000) * .034 * (n > 0 || pour ? 1 : .35), 0, .036), f: 1500 + clamp(flow, 0, 1.5) * 700 });
    motes.update(dt); front.update(dt);
  }
  function turn(v) { // 向きがかわる所で、砂が「しゃっ」とはねる
    sfx.fx('rub', { vol: .25 + v * .35, deg: Math.round(v * 3) - 2 }); if (amt < .04) return; const q = colOf(ld * 60), n = Math.round(4 + v * 8);
    for (let i = 0; i < n; i++) { const lx = clamp(colX(q) + (fr() - .5) * 260, -R + 30, R - 30), p = world(lx, surf(lx) - 4); motes.add({ x: p[0], y: p[1], vx: ld * (60 + fr() * 190) * v, vy: -90 - fr() * 190 * v, g: 1100, drag: .2, r: 2.4 + fr() * 2.6, color: K.tone(SANDC[TYPES[load.top]], (fr() * 3 | 0) * .2), life: .5, fade: .2 }); }
  }
  function stepGrains(dt) {
    const push = P.on && !S.held, g0 = G * dt;
    for (let k = 0; k < ng;) {
      pvy[k] += g0; pvx[k] *= .993; px[k] += pvx[k] * dt; py[k] += pvy[k] * dt; let x = px[k], y = py[k];
      if (push && pm[k] !== 3) { const a = x - P.x, b = y - P.y, d = a * a + b * b; if (d < 2700 && d > .01) { const q = Math.sqrt(d), nx = a / q; px[k] = x = P.x + nx * 52; py[k] = y = P.y + b / q * 52; pvx[k] = pvx[k] * .5 + nx * 130; pvy[k] = pvy[k] * .55 + b / q * 60; } }
      const c = (x - GX) / GS | 0; let dead = c < 2 || c >= GW - 2;
      if (!dead) { const h = hgt[c], z = (k * 7 % 16) / 16, gyy = BASE - h * GS + z * (h * .7 + 9); if (y >= gyy && pvy[k] > 0) { const m = pm[k]; if (m === 3) { let b = c; for (let q = -9; q <= 9; q += 3) if (c + q > 3 && c + q < GW - 4 && hgt[c + q] < hgt[b]) b = c + q; pushPile(b, pc[k] / 10 | 0); } if (m === 0) { const u = (c - 230 - aim) / 72; if (fr() < dep * Math.exp(-u * u) && u * u < 3) pushPile(clamp(c + (aim * .42 | 0), 4, GW - 5), pc[k] / 10 | 0); } if ((m === 0 && h > 3 && fr() < .2) || (m === 2 && fr() < .55)) { const s = hgt[c - 2] - hgt[c + 2]; pvy[k] = -(m === 2 ? 14 : 34) - fr() * (m === 2 ? 34 : 80); pvx[k] = (s > 0 ? 1 : s < 0 ? -1 : fr() < .5 ? -1 : 1) * (18 + fr() * 74); py[k] = gyy - 1; pm[k] = 2; } else dead = true; } }
      if (dead) { ng--; px[k] = px[ng]; py[k] = py[ng]; pvx[k] = pvx[ng]; pvy[k] = pvy[ng]; pc[k] = pc[ng]; pm[k] = pm[ng]; } else k++;
    }
  }
  function stepBodies(dt, gx, gy) {
    for (const b of bodies) {
      if (b.hid === undefined) b.hid = true; if (b.hid) { if (load.put > load.size * .5) { b.hid = false; b.y = rest(b.x, b.r); } else continue; }
      const deep = clamp(sand[colOf(b.x)] / 60, 0, 1); b.clk -= dt; b.vx += gx * dt; b.vy += gy * dt; b.vx *= Math.exp(-dt * (.9 + 5 * deep)); b.x += b.vx * dt; b.y += b.vy * dt;
      const lim = R - b.r * .95; if (Math.abs(b.x) > lim) { b.x = clamp(b.x, -lim, lim); b.vx *= -.4; }
      const fy = rest(b.x, b.r), rise = smooth((.94 - amt / load.size) / .6), ys = surf(b.x) + b.r * lerp(1.25, -.3, rise);
      if (deep > .04 && ys < fy) { if (b.y > ys) { b.y += (ys - b.y) * .22; if (b.vy > 0) b.vy *= .3; } }
      if (b.y > fy) { const s = (rest(b.x + 3, b.r) - rest(b.x - 3, b.r)) / 6, L = Math.hypot(s, 1), nx = s / L, ny = -1 / L, vn = b.vx * nx + b.vy * ny; b.y = fy; if (vn < 0) { b.vx -= 1.32 * vn * nx; b.vy -= 1.32 * vn * ny; if (-vn > 230 && b.clk < 0 && deep < .5) { b.clk = .12; sfx.note(b.main ? 'bell' : 'musicbox', (b.main ? 3 : 7) + Math.floor(fr() * 4), { vol: clamp(-vn / 9000, .02, .06), dur: .4 }); } } }
      if (b.main) { b.vr += (-b.rot * 30 - b.vr * 3.4 + b.vx * .055) * dt; b.rot += b.vr * dt; } else b.rot += b.vx / b.r * .7 * dt;
    }
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) { const a = bodies[i], b = bodies[j]; if (a.hid || b.hid) continue; const X = b.x - a.x, Y = b.y - a.y, d = Math.hypot(X, Y) || 1, m = (a.r + b.r) * .92; if (d < m) { const nx = X / d, ny = Y / d, o = m - d, wa = a.main ? .2 : .5, wb = 1 - wa; a.x -= nx * o * wa; a.y -= ny * o * wa; b.x += nx * o * wb; b.y += ny * o * wb; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * 1.3 * wa; a.vy += v * ny * 1.3 * wa; b.vx -= v * nx * 1.3 * wb; b.vy -= v * ny * 1.3 * wb; if (v < -110 && a.clk < 0) { a.clk = .1; sfx.note('musicbox', 8 + Math.floor(fr() * 4), { vol: .035, dur: .3 }); } } } }
  }
  const PT = 1.15; // 砂が流れはじめる時こく
  function stepPour(dt) {
    const p = pour, o = p.t; p.t += dt; const at = q => o < q && p.t >= q;
    if (at(.05)) { who.mole.hop.kick(3); sfx.fx('rub', { vol: .5 }); } if (at(.3)) sfx.fx('rub', { vol: .5, deg: 1 }); if (at(.7)) sfx.fx('whoosh', { vol: .4 }); if (at(PT)) sfx.noise({ f: 1500, to: 900, q: .5, dur: .9, attack: .15, vol: .06 });
    if (p.t > PT + .16 && load.put < load.size) { const d = Math.min(load.size - load.put, load.size * dt / .85), w = load.put / load.size; load.put += d; addSand(d, -34 + Math.sin(p.t * 5) * 46 + (w - .5) * 60); S.vy += 22 * dt * 10; J = Math.max(J, .22); if (load.put >= load.size - 1e-6) load.put = load.size; if (fr() < .5) { const q = world(-40 + (fr() - .5) * 180, -10); motes.add({ x: q[0], y: q[1], vx: (fr() - .5) * 120, vy: -50 - fr() * 70, g: 240, r: 13 + fr() * 13, kind: 'puff', color: K.alpha(SANDC[TYPES[load.top]], .45), life: .5, fade: .8 }); } }
    if (p.t > PT + .75 && phase === 'fill') phase = 'play'; if (p.t > PT + 1.7) { pour = null; if (load.put < load.size) load.put = load.size; }
  }
  function stepWorld(dt) {
    for (const k in who) { const w = who[k]; w.hop.step(dt); w.joy = Math.max(0, w.joy - dt); if (w.here) w.t += dt; } for (const n of NAMES) cellS[n].step(dt); jarS.step(dt); palmS.step(dt); flagS.step(dt); chestS.step(dt);
    for (const k in E.cd) E.cd[k] -= dt; E.duskT = Math.max(0, E.duskT - dt); E.dusk += clamp((E.duskT > 0 ? 1 : 0) - E.dusk, -dt * .8, dt * 1.7); E.dance = Math.max(0, E.dance - dt); E.snow = Math.max(0, E.snow - dt); E.cap = clamp(E.cap + (E.snow > 1 ? dt / 4 : -dt / 7), 0, 1);
    if (E.crown > 0 && E.crown < 1) { E.crown = Math.min(1, E.crown + dt / .75); if (E.crown >= 1) { who.bear.hop.kick(3); sfx.fx('pop', { vol: .7 }); burst(BEAR.x, BEAR.y - 170, 10, ['#ffe58a', '#ffffff'], 200); } }
    E.chest += clamp(E.chestTo - E.chest, -dt * 2, dt * 3.2); if (E.bulbs < E.bulbTo) { E.bulbT -= dt; if (E.bulbT <= 0) { E.bulbT = .11; sfx.note('musicbox', E.bulbs % 13, { vol: .07 }); E.bulbs++; } }
    if (E.flowers.length < E.flowerQ) { E.flowerT = (E.flowerT || 0) - dt; if (E.flowerT <= 0) { E.flowerT = .13; const q = FLP[E.flowers.length]; E.flowers.push({ x: q[0], y: q[1], s: api.spring(0, 120, 8), c: E.flowers.length % 6 }); E.flowers[E.flowers.length - 1].s.to = 1; sfx.fx('pop', { vol: .35, deg: E.flowers.length % 6 }); } } for (const f of E.flowers) f.s.step(dt);
    for (let i = E.bubbles.length - 1; i >= 0; i--) { const b = E.bubbles[i]; b.t += dt; if (b.t < 0) continue; b.vx *= .978; b.vy += (-24 - b.vy) * dt * 1.1; b.x += (b.vx + Math.sin(b.t * 1.7 + b.h) * 24) * dt; b.y += b.vy * dt; if (b.t > b.life || b.y < -60) popBubble(i); }
    for (let i = E.drops.length - 1; i >= 0; i--) { const d = E.drops[i]; d.t += dt; if (d.t < 0) continue; d.vy += 1500 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vx * dt * .02; if (d.y > d.fl && d.vy > 0) { d.y = d.fl; d.vy *= -.48; d.vx *= .7; if (d.n++ < 2 && d.vy < -90) sfx.note('musicbox', 6 + Math.floor(fr() * 6), { vol: .03, dur: .3 }); } if (d.t > 3.6) E.drops.splice(i, 1); }
    for (let i = E.comets.length - 1; i >= 0; i--) { E.comets[i].t += dt; if (E.comets[i].t > 1.3) E.comets.splice(i, 1); }
    for (let i = E.rings.length - 1; i >= 0; i--) { E.rings[i].t += dt; if (E.rings[i].t > 1.2) E.rings.splice(i, 1); }
    if (E.whale) { const w = E.whale, o = w.t; w.t += dt; if (o < 1.5 && w.t >= 1.5) sfx.fx('splash', { vol: .7 }); if (w.t > 1.5 && w.t < 3.8) for (let i = 0; i < 2; i++) { motes.add({ x: w.x - 6 * w.d, y: 606, vx: (fr() - .5) * 230, vy: -250 - fr() * 200, g: 620, drag: .3, r: 5 + fr() * 6, kind: 'drop', color: fr() < .5 ? '#e4fbff' : '#8fdcf2', life: 1.15 }); if (!S.held) { S.vy -= 9; S.vx += (w.x < SX ? 1 : -1) * 2.2; } } if (w.t > 7.4) E.whale = null; }
    if (E.boat) { const b = E.boat; b.t += dt; if (b.hop) { b.hopT = (b.hopT || 0) + dt; if (b.hopT > .7) b.hop = b.hopT = 0; } }
    for (let i = fly.length - 1; i >= 0; i--) { const f = fly[i]; f.t += dt; if (f.t > .8) { fly.splice(i, 1); jar.push(f.k); if (jar.length > 16) jar.shift(); save(); jarS.kick(4); sfx.note('musicbox', 6 + jar.length % 6, { vol: .09 }); burst(JAR.x, JAR.y - 60, 6, ['#ffffff', '#ffe58a'], 130); } }
    if (E.dusk > .3 && fr() < .1) motes.add({ x: 60 + fr() * 1250, y: 760 + fr() * 200, vx: (fr() - .5) * 30, vy: -14 - fr() * 26, r: 5 + fr() * 4, kind: 'glow', color: '#ffe58a', life: 2.6, sway: 26, fade: .6 });
  }
  function popBubble(i) { const b = E.bubbles[i]; E.bubbles.splice(i, 1); sfx.fx('pop', { vol: .5, deg: 7 - b.r / 9 }); front.add({ x: b.x, y: b.y, r: b.r * 1.3, kind: 'ring', color: '#ffffff', life: .35 }); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; front.add({ x: b.x + Math.cos(a) * b.r * .8, y: b.y + Math.sin(a) * b.r * .8, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, g: 200, r: 4, color: K.hsl(k * 60, 80, 80), life: .5 }); } }

  /* ================= 指 ================= */
  const hit = (p, x, y, rx, ry) => { const a = (p.x - x) / rx, b = (p.y - y) / (ry || rx); return a * a + b * b < 1; };
  const greet = (k, x, y) => { const w = who[k]; w.joy = 1.6; w.hop.kick(3.6); sfx.fx('giggle', { vol: .8, deg: { bear: -3, mole: -1, poro: 0, dino: 2, bunny: 2, cat: 1, frog: -2, gull: 3 }[k] }); for (let i = 0; i < 3; i++) front.add({ x: x + (i - 1) * 26, y: y - 60, vy: -70 - i * 12, r: 11, kind: 'heart', color: '#ff8fa6', life: .9 }); };
  const puff = (x, y, c, n = 5) => { for (let i = 0; i < n; i++) motes.add({ x, y, vx: (rnd() - .5) * 190, vy: -30 - rnd() * 130, g: 260, r: 9 + rnd() * 12, kind: 'puff', color: c, life: .55, fade: .8 }); };
  const inSieve = p => hit(p, S.x, S.y + 72, 312, 190);
  function down(p) {
    P.on = true; P.x = p.x; P.y = p.y; idleT = 0; front.add({ x: p.x, y: p.y, r: 34, kind: 'ring', color: 'rgba(255,255,255,.9)', life: .4 });
    for (let i = E.bubbles.length - 1; i >= 0; i--) { const b = E.bubbles[i]; if (b.t > 0 && Math.hypot(b.x - p.x, b.y - p.y) < b.r * 1.35) { popBubble(i); return; } }
    if (fin) for (let i = 11; i >= 0; i--) { const q = finPose(i); if (q.o > .6 && q.z > -.3 && Math.hypot(q.x - p.x, q.y - p.y) < 62 * q.s) { fin.k[i] = 1; burst(q.x, q.y, 9, [GLOWC[NAMES[i]], '#ffffff'], 260); sfx.note('bell', i % 8 + 2, { vol: .12 }); return; } }
    if (inSieve(p)) { S.held = true; S.ox = p.x - S.x; S.oy = p.y - S.y; S.gx = clamp(p.x - S.x, -R, R); S.gy = p.y; sq.kick(2.6); jolt = Math.max(jolt, .55); S.vy += 60; sfx.fx('rub', { vol: .8 }); sfx.note('wood', 0, { vol: .07 }); return; }
    if (p.x > SHELF.x - 14 && p.x < SHELF.x + SHELF.w + 14 && p.y > SHELF.y - 10 && p.y < SHELF.y + SHELF.row * 4 + 24) {
      const i = clamp(Math.floor((p.x - SHELF.sx) / SHELF.cw), 0, 2) + clamp(Math.floor((p.y - SHELF.y - 10) / SHELF.row), 0, 3) * 3, n = NAMES[i], c = cellPos(i); cellS[n].kick(6);
      if (found[n]) { burst(c[0], c[1], 7, [GLOWC[n], '#ffffff'], 170); if (!((E.cd[n] || 0) > 0)) { E.cd[n] = 2.4; event(n, c[0], c[1], false); } else sfx.note('musicbox', i % 10, { vol: .1 }); } else { sfx.note('marimba', i % 6, { vol: .07 }); for (let k = 0; k < 4; k++) front.add({ x: c[0] + (rnd() - .5) * 50, y: c[1] + (rnd() - .5) * 50, r: 6 + rnd() * 4, kind: 'spark', color: '#9ff0ea', life: .6 }); } return;
    }
    if (hit(p, JAR.x, JAR.y - 46, 60, 64)) { jarS.kick(6); sfx.fx('sparkle', { vol: .7 }); burst(JAR.x, JAR.y - 60, 6, ['#ffffff', '#ffe58a'], 130); return; }
    if (hit(p, 1286, 266, 52, 56)) { greet('gull', 1286, 250); return; }
    if (hit(p, CHEST.x, CHEST.y - 52, 100, 74)) { chestS.kick(6); if (E.chestTo) { if (!((E.cd.chest || 0) > 0)) { E.cd.chest = 1.2; event('key', 0, 0, false); } } else { sfx.note('wood', -3, { vol: .16 }); sfx.note('wood', -1, { vol: .14, delay: .1 }); burst(CHEST.x, CHEST.y - 50, 5, '#ffe58a', 120); } return; }
    if (hit(p, bearX(), BEAR.y - 80, 88, 100)) { greet('bear', bearX(), BEAR.y - 90); return; }
    if (hit(p, MOLE.x, MOLE.y - 50, 120, 84)) { greet('mole', MOLE.x, MOLE.y - 80); puff(MOLE.x, MOLE.y, 'rgba(240,206,146,.8)'); return; }
    if (hit(p, PORO.x, PORO.y - 66, 74, 84)) { greet('poro', PORO.x, PORO.y - 100); return; }
    for (const [x, y, k] of SPOTS) if (who[k].here && hit(p, x, y - 52, 62, 70)) { greet(k, x, y - 70); return; }
    if (onPile(p.x, p.y, -8) || onMold(p)) { poke(p); return; }
    for (const c of castles) if (hit(p, c.x, c.y - 62, 84, 90)) { c.w = 1; sfx.fx('sparkle', { vol: .7 }); burst(c.x, c.y - 120, 12, ['#ffd357', '#ff9db6', '#9fe0ee'], 260, 'star'); return; }
    if (onPile(p.x, p.y, 26)) { poke(p); return; }
    if (E.whale && hit(p, E.whale.x, 648, 140, 70)) { E.whale.t = Math.min(E.whale.t, 1.49); sfx.note('flute', -2, { vol: .1 }); return; }
    if (E.boat && E.boat.t > 1.4) { const b = boatPose(); if (hit(p, b.x, b.y - 30, 80, 70)) { event('bottle', 0, 0, false); sfx.note('flute', 2, { vol: .09 }); return; } }
    if (p.x > 1150 && p.y < 250) { palmS.kick(1.7); sfx.fx('whoosh', { vol: .4 }); for (let i = 0; i < 3; i++) motes.add({ x: p.x + (rnd() - .5) * 90, y: p.y + 20, vy: 40, g: 30, r: 11, kind: 'leaf', color: '#7cc96a', life: 1.8, spin: 1.5, sway: 60 }); return; }
    if (p.y > shoreY(p.x) - 6 || (p.x < 210 && p.y > 420) || (p.x > 1040 && p.y > 640)) { if (p.x < 200 && p.y < 810) { flagS.kick(5); sfx.note('marimba', 2, { vol: .1 }); sfx.note('marimba', 4, { vol: .1, delay: .1 }); } else sfx.fx('rub', { vol: .8 }); puff(p.x, p.y, 'rgba(255,238,200,.85)', 6); if (rnd() < .5) motes.add({ x: p.x, y: p.y - 6, vy: -210, vx: (rnd() - .5) * 80, g: 560, r: 11, kind: 'star', color: '#ffb48a', life: .8, spin: 4 }); return; }
    if (p.y > HZ) { sfx.fx('splash', { vol: .6 }); for (let i = 0; i < 8; i++) motes.add({ x: p.x, y: p.y, vx: (rnd() - .5) * 240, vy: -140 - rnd() * 190, g: 640, r: 6 + rnd() * 5, kind: 'drop', color: '#d9fbff', life: .8 }); for (let i = 0; i < 2; i++) motes.add({ x: p.x, y: p.y, r: 60 + i * 34, kind: 'ring', color: 'rgba(255,255,255,.8)', life: .6 + i * .2 }); return; }
    sfx.note('flute', 5 + Math.floor((HZ - p.y) / 80), { vol: .06 }); for (let i = 0; i < 5; i++) motes.add({ x: p.x, y: p.y, vx: (rnd() - .5) * 130, vy: (rnd() - .5) * 90, r: 17 + rnd() * 16, kind: 'puff', color: 'rgba(255,252,240,.75)', life: .9, fade: .9 }); front.add({ x: p.x, y: p.y, vy: -40, r: 13, kind: 'spark', color: '#ffe9a0', life: .8, spin: 2 });
  }
  // 砂山をつつく: へこんで、くずれる。大きい山なら、たたくたびにお城が顔を出す
  function poke(p) {
    dent(p.x, 1, 0); P.dug = p.x; sfx.fx('rub', { vol: .8 }); sfx.fx('crumble', { vol: .5 }); sfx.note('wood', -3, { vol: .08 }); puff(p.x, p.y - 10, 'rgba(255,240,206,.7)', 4);
    if ((pileN > 7000 || mold) && !castleA) { if (!mold) mold = { ...makeCastle(), n: 0, t: 0, up: 0 }; mold.n++; mold.t = 8; sfx.note('marimba', 2 + mold.n * 2, { vol: .11 }); sfx.note('marimba', 4 + mold.n * 2, { vol: .1, delay: .1 }); burst(mold.x, BASE - hgt[(mold.x - GX) / GS | 0] * GS - 20, 6 + mold.n * 3, ['#fff3c0', '#ffd357'], 240, 'star'); if (mold.n >= 3) startCastle(); }
  }
  function move(p) {
    P.x = p.x; P.y = p.y; const ddx = p.x - p.px, ddy = p.y - p.py, m = Math.hypot(ddx, ddy); if (m > .25) stroke = 1; if (S.held || m < 1) return;
    if (onPile(p.x, p.y, 10) && Math.abs(p.x - (P.dug === undefined ? -999 : P.dug)) > 16) { const d = P.dug === undefined ? Math.sign(ddx) : Math.sign(p.x - P.dug); P.dug = p.x; dent(p.x, .42, d); if (fr() < .5) sfx.fx('rub', { vol: .5 }); }
    if (inSieve(p)) { S.vx = clamp(S.vx + ddx * 3.2, -620, 620); S.vy = clamp(S.vy + ddy * 1.6, -260, 260); jolt = Math.max(jolt, clamp(m / 60, 0, .9)); } // 外からぶつけてもゆれる
    if (m > 14 || fr() < .12) { if (p.y > shoreY(p.x)) motes.add({ x: p.x, y: p.y, vx: ddx * 2, vy: -40, g: 200, r: 10 + fr() * 8, kind: 'puff', color: 'rgba(255,238,200,.7)', life: .45, fade: .8 }); else if (p.y > HZ) motes.add({ x: p.x, y: p.y, vx: ddx * 3, vy: -120, g: 600, r: 6, kind: 'drop', color: '#d9fbff', life: .6 }); else motes.add({ x: p.x, y: p.y, r: 7, kind: 'spark', color: '#fff0b8', life: .6, spin: 2 }); }
  }
  function up(p) { P.on = false; P.dug = undefined; if (!S.held) return; S.held = false; if (Math.hypot(p.x - p.sx, p.y - p.sy) < 26 && !p.cancelled) { S.vx += (S.gx > 0 ? -1 : 1) * 330; jolt = 1.25; sq.kick(-2.2); sfx.fx('thud', { vol: .5 }); sfx.fx('rub'); } else { S.vx = clamp(S.vx, -720, 720); sfx.note('wood', -2, { vol: .05 }); } }

  /* ================= 絵 ================= */
  const blink = q => (t + q) % 3.9 < .13;
  const bearX = () => BEAR.x + (pour ? smooth((pour.t - .55) / .3) * (1 - smooth((pour.t - 2.2) / .4)) * 34 : 0) - clamp((SX - 60 - S.x) / 100, 0, 1) * 16;
  const boatPose = () => { const b = E.boat, u = clamp(b.t / 1.35, 0, 1), q = Math.max(0, b.t - 1.35) * .11 + .9, X = 690 + Math.sin(q) * 330, Y = 652 + Math.sin(q * 2) * 16, d = Math.cos(q) >= 0 ? 1 : -1; return { x: lerp(b.x0, X, smooth(u)), y: lerp(b.y0, Y, u * u) - Math.sin(u * Math.PI) * 90 + Math.sin(t * 1.9) * 3 - Math.sin((b.hopT || 0) / .7 * Math.PI) * 46, s: lerp(.35, .8, u), d, r: Math.sin(t * 1.5) * .05 }; };
  function look(x, y) { const T = P.on ? P : show ? show : castleA && castleA.t < 3 ? { x: castleA.x, y: 760 } : { x: S.x, y: S.y + 90 }; return { lookX: clamp((T.x - x) / 300, -1, 1), lookY: clamp((T.y - y) / 300, -1, 1) }; }
  function pose(k, x, y) { const w = who[k], d = E.dance > 0 ? Math.min(1, E.dance) : 0, b = t * 4 * Math.PI / 2; return { ...look(x, y - 80), joy: clamp(Math.max(w.joy, joy * .8, d), 0, 1), t, tilt: d * Math.sin(b * 2) * .13, step: d * Math.sin(b * 2), blink: blink(x * .01), hop: Math.max(0, w.hop.v) * 74 + d * Math.abs(Math.sin(b * 2)) * 9 }; }
  function rope(g, x0, y0, x1, y1, L, side) {
    const d = Math.hypot(x1 - x0, y1 - y0), sg = d < L ? Math.sqrt(L * L - d * d) * .5 : 0, cx = (x0 + x1) / 2 + side * sg, cy = (y0 + y1) / 2 + sg * .25; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1);
    g.strokeStyle = '#8f5f33'; g.lineWidth = 10; g.stroke(); g.strokeStyle = '#d9b16f'; g.lineWidth = 7.4; g.stroke(); g.lineCap = 'butt'; g.setLineDash([4, 6]); g.strokeStyle = 'rgba(255,244,208,.85)'; g.lineWidth = 4.2; g.stroke(); g.setLineDash([]);
  }
  function drawGrains(g) {
    buf.fill(0); const b0 = (BASE - GY) / GS | 0, N = 14; let sm = 0, e0 = -1, e1 = 0, mh = 0; for (let c = 0; c < N * 2 + 1; c++) sm += hgt[c];
    for (let c = N; c < GW - N - 1; c++) { shp[c] = sm / (N * 2 + 1); if (shp[c] > 1.2) { if (e0 < 0) e0 = c; e1 = c; } if (shp[c] > mh) mh = shp[c]; sm += hgt[c + N + 1] - hgt[c - N]; }
    { let q = 0; for (let c = 0; c < 7; c++) q += hgt[c]; for (let c = 3; c < GW - 4; c++) { shn[c] = q / 7; q += hgt[c + 4] - hgt[c - 3]; } }
    // 山: 左から光の当たる丸い円すいとして明るさをつける
    if (e0 >= 0) for (let c = e0, m = (e0 + e1) / 2, w = (e1 - e0) / 2 + 1; c <= e1; c++) {
      const h = hgt[c], u = (c - m) / w, D = Math.min(1, dig[c]), hs = Math.max(1, Math.round(lerp(shp[c], shn[c], D) + Math.sin(c * .21) * .7 + Math.sin(c * .083 + 2) * .9)), z = D > .2 ? 9 : 26, l = Math.max(e0, c - z), r = Math.min(e1, c + z), hp = D > .2 ? shn : shp, sl = (hp[r] - hp[l]) / (r - l + 1), bul = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * Math.min(17, mh * .17)), top = b0 - hs, tot = hs + bul, lit = 5.2 + clamp(sl * 1.5 - u * .55, -1.25, 1.1) * 2;
      for (let k = 0; k < tot; k++) { const y = top + k; if (y < 0 || y >= GH) continue; const d = h - 1 - Math.round(k * h / tot), ty = stack[c * HM + (d < 0 ? 0 : d)], nz = noise[(c * 37 + y * 101 + ((c * y) & 63)) & 4095], v = k / tot; let q = lit + nz - v * v * 1.9 + (k < 3 ? 1.5 - k * .4 : 0); q = q < 0 ? 0 : q > 9 ? 9 : q | 0; buf[y * GW + c] = PAL[ty * 10 + q]; }
    }
    // 落ちる砂: つぶを縦ににじませて濃さをため、うすい幕にする。その上に光るつぶを散らす
    dens.fill(0); let y0 = GH, y1 = 0;
    for (let k = 0; k < ng; k++) {
      const x = (px[k] - GX) / GS | 0, y = (py[k] - GY) / GS | 0; if (x < 2 || x >= GW - 2 || y < 9 || y >= GH) continue; const c = pc[k] / 10 | 0; let i = y * GW + x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (pm[k] >= 2) { buf[i] = PAL[pc[k]]; if (pm[k] === 3) { buf[i + 1] = PAL[pc[k]]; buf[i - GW] = buf[i - GW + 1] = PAL[Math.min(pc[k] + 1, (pc[k] / 10 | 0) * 10 + 9)]; } continue; }
      const v = pvy[k] > 330 ? 8 : pvy[k] > 210 ? 6 : pvy[k] > 110 ? 4 : 2, s = pvx[k] / (pvy[k] + 1); for (let q = 0; q <= v; q++) { const j = i - q * GW - Math.round(q * s), w = 46 - q * 3; dens[j] += w; dens[j + 1] += w >> 1; dens[j - 1] += w >> 1; dty[j] = dty[j + 1] = dty[j - 1] = c; }
    }
    for (let i = Math.max(0, y0 - 9) * GW, e = Math.min(GH, y1 + 1) * GW; i < e; i++) { const d = dens[i]; if (!d) continue; const t4 = dty[i] * 4, n = noise[(i * 7) & 4095]; if (buf[i]) { if (d > 110) buf[i] = VEIL[t4 + 3] | 0xff000000; continue; } const a = d > 200 ? 236 : 24 + d * 1.06; buf[i] = (VEIL[t4 + (n > 0 ? 2 : d > 150 ? 1 : 0) + (n > 1 ? 1 : 0)] | (a << 24)) >>> 0; }
    for (let k = 0; k < ng; k += 3) { const x = (px[k] - GX) / GS | 0, y = (py[k] - GY) / GS | 0; if (x > 1 && x < GW - 1 && y > 0 && y < GH) buf[y * GW + x] = VEIL[(pc[k] / 10 | 0) * 4 + 3] | 0xff000000; }
    cg.putImageData(img, 0, 0); g.drawImage(cv, GX, GY, GW * GS, GH * GS);
  }
  const sandShape = (g, off, k) => { g.beginPath(); g.moveTo(-R, fl[0]); for (let i = 0; i < NC; i += 2) { const s = sand[i] * k, x = colX(i); g.lineTo(x, fl[i] - s + off * Math.sqrt(Math.max(0, 1 - x * x / R / R)) * Math.min(1, s / 24)); } g.lineTo(R, fl[NC - 1]); for (let i = NC - 1; i >= 0; i -= 2) g.lineTo(colX(i), fl[i] + 2); g.closePath(); };
  let pats = null;
  function drawSieve(g) {
    if (!pats) pats = tile.map(c => g.createPattern(c, 'repeat')); const sh = beam > .02 ? Math.sin(t * 38) * clamp(beam, 0, 1) * 1.6 : 0;
    const A = world(-R - 16, -4), B = world(R + 16, -4); rope(g, SX - 226, 106 + sh, A[0], A[1], 277.5, -1); rope(g, SX + 226, 106 + sh, B[0], B[1], 277.5, 1);
    g.save(); g.translate(S.x, S.y); g.rotate(S.a); g.scale(1 + sq.v * .5, 1 - sq.v * .5); g.drawImage(sBack, -280, -45, 560, 270);
    if (pour && load) drawStream(g);
    const M = bodies.find(b => b.main), main = M && !M.hid ? M : null;
    if (amt > .001) {
      const T = load.top, Lw = load.lowV > .002 ? clamp(load.lowV / amt, 0, 1) : 0, topT = Lw >= .995 ? load.low : T, run = (t * 60 * clamp(flow, 0, 1.2)) % 256;
      sandShape(g, -13, 1); g.save(); g.clip(); g.fillStyle = pats[topT]; g.fillRect(-R, -90, R * 2, 300); g.fillStyle = 'rgba(255,248,218,.42)'; g.fillRect(-R, -90, R * 2, 300); g.restore();
      halo(g, main); for (const b of bodies) if (!b.hid) { const y = surf(b.x) - 2; if (b.y + b.r > y && b.y - b.r < y) K.shadow(g, b.x + 6, y + 6, b.r * 1.15, 11, .5, '#7a4a20'); drawBody(g, b); }
      const paint = (ty, k) => { sandShape(g, k === 1 ? 13 : 5, k); g.save(); g.translate(0, run); g.fillStyle = pats[ty]; g.fill(); g.restore(); }; paint(topT, 1); if (Lw > .02 && Lw < .995) paint(load.low, Lw);
      sandShape(g, 13, 1); g.fillStyle = stops(g.createLinearGradient(-R * .7, -20, R * .75, 190), [[0, 'rgba(255,250,222,.34)'], [.35, 'rgba(255,240,200,0)'], [.7, 'rgba(150,84,50,.16)'], [1, 'rgba(110,56,60,.42)']]); g.fill();
      g.strokeStyle = 'rgba(255,250,226,.6)'; g.lineWidth = 3; g.beginPath(); let on = false; for (let i = 1; i < NC - 1; i += 2) { const x = colX(i); if (sand[i] < 3) { on = false; continue; } const y = fl[i] - sand[i] + 13 * Math.sqrt(1 - x * x / R / R) * Math.min(1, sand[i] / 24); if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; } g.stroke();
    } else { halo(g, main); for (const b of bodies) if (!b.hid) drawBody(g, b); }
    g.drawImage(sFront, -280, -45, 560, 270);
    if (main && amt < .6 && load.put >= load.size) { const u = 1 - amt / .6; for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1, a = i * 2.3 + Math.floor(t * .9 + i / 3) * 1.7; K.glow(g, main.x + Math.cos(a) * 34, main.y + Math.sin(a) * 26 - 6, 15 * Math.sin(q * Math.PI) * u, '#fffbe0', 1, true); } }
    g.restore();
  }
  function halo(g, m) { const q = amt / (load ? load.size : 1); if (!m || q > .7 || load.put < load.size) return; const u = 1 - q / .7; K.glow(g, m.x, m.y - 6, 95 + 50 * u + Math.sin(t * 6) * 5, '#fff3b0', .3 + .6 * u, false); g.save(); g.translate(m.x, m.y - 6); g.globalAlpha = u * .85; g.rotate(t * .4); const L = 105 + 85 * u; g.drawImage(rays, -L, -L, L * 2, L * 2); g.restore(); }
  function drawBody(g, b) { g.save(); g.translate(b.x, b.y); g.rotate(b.rot); if (b.main) { g.scale(1.28, 1.28); g.drawImage(SP[b.k], -58, -58, 116, 116); } else g.drawImage(BS[b.k], -28, -28, 56, 56); g.restore(); }
  function bucketPose() {
    const p = pour ? pour.t : -1, x0 = 366, y0 = 408; if (p < .55 || p > 2.85) return { x: x0, y: y0, r: 0, f: p > .1 && p < .6 ? 1 : .35 };
    const up1 = easeOut((p - .55) / .35), tip = smooth((p - .92) / .3) * (1 - smooth((p - 2.05) / .25)), dn = smooth((p - 2.25) / .5), hx = lerp(x0, BEAR.x + 34, up1) + tip * 62, hy = lerp(y0, BEAR.y - 172, up1) + tip * 14; return { x: lerp(hx, x0, dn), y: lerp(hy, y0, dn), r: tip * 1.95, f: p < 1.9 ? 1 : .2 };
  }
  function drawBucket(g) {
    const b = bucketPose(), c = SANDC[TYPES[load ? load.top : 0]]; if (b.r < .05 && b.y > 400) K.shadow(g, b.x + 5, b.y + 25, 34, 7, .35);
    if (pour && pour.t > .55 && pour.t < 2.75) { // くまの両うでが、バケツをささえる
      const u = smooth((pour.t - .64) / .2) * (1 - smooth((pour.t - 2.2) / .2)), x = bearX(), y = BEAR.y - 46, ca = Math.cos(b.r), sa = Math.sin(b.r); if (u > .02) for (const d of [-1, 1]) { const hx = lerp(x + d * 40, b.x + d * 25 * ca - 4 * sa, u), hy = lerp(y - 20, b.y + d * 25 * sa + 4 * ca, u); g.lineCap = 'round'; for (const [c, w] of [['#a06c45', 19], ['#c28d62', 15]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + d * 24, y); g.quadraticCurveTo(x + d * 62, y - 52, hx, hy); g.stroke(); } el(g, hx, hy, 11, 10, '#cf9b70'); }
    }
    if (pour && pour.t < .62) for (let i = 0; i < 4; i++) { const u = (pour.t - .02 - i * .07) / .42; if (u > 0 && u < 1) { const x = lerp(MOLE.x + 40, b.x, u), y = lerp(MOLE.y - 60, b.y - 24, u) - Math.sin(u * Math.PI) * 130; K.ball(g, x, y, 12 - i * 1.4, c, { shine: .3 }); } }
    g.save(); g.translate(b.x, b.y); g.rotate(b.r); if (b.f > .3) { el(g, 0, -24, 27, 13 * b.f, K.tone(c, .15)); el(g, -5, -27, 18, 8 * b.f, K.tone(c, .4)); } else el(g, 0, -24, 27, 8, '#5d7f96');
    g.fillStyle = lin(g, -30, 0, 30, 0, '#a8e0ef', '#5fb4d6', '#3a7fae'); g.beginPath(); g.moveTo(-31, -25); g.quadraticCurveTo(0, -13, 31, -25); g.lineTo(23, 22); g.quadraticCurveTo(0, 31, -23, 22); g.closePath(); g.fill(); g.strokeStyle = '#ffe07a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-28, -8); g.quadraticCurveTo(0, 3, 28, -8); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-31, -25); g.quadraticCurveTo(0, -13, 31, -25); g.stroke(); el(g, -17, 4, 4, 11, 'rgba(255,255,255,.55)', .12); g.restore();
  }
  function drawStream(g) { // ふるいの座標で描く
    const p = pour.t - PT; if (p < -.02 || p > 1.35) return; const b = bucketPose(), ca = Math.cos(-S.a), sa = Math.sin(-S.a), X = b.x + 22 - S.x, Y = b.y + 18 - S.y, x0 = X * ca - Y * sa, y0 = X * sa + Y * ca, x1 = -40, y1 = Math.min(surf(x1) + 6, floorAt(x1)), h0 = clamp((p - 1.05) / .24, 0, 1), h1 = clamp(p / .2, 0, 1), ty = load.put < load.size * .46 && load.lowV > 0 ? load.low : load.top; if (h1 <= h0) return;
    const q = u => [lerp(x0, x1, u * (1.35 - .35 * u)), lerp(y0, y1, u * u * .8 + u * .2)], Lp = [], Rp = []; for (let i = 0; i <= 10; i++) { const u = lerp(h0, h1, i / 10), c = q(u), w = lerp(12, 34, u) + Math.sin(u * 13 - t * 40) * 2.6; Lp.push([c[0] - w * .55, c[1] + w * .3]); Rp.unshift([c[0] + w * .7, c[1] - w * .3]); }
    g.fillStyle = pats[ty]; g.beginPath(); for (const a of Lp.concat(Rp)) g.lineTo(a[0], a[1]); g.closePath(); g.fill(); g.fillStyle = lin(g, x0, 0, x1 + 60, 0, 'rgba(255,250,224,.55)', 'rgba(255,240,200,.1)', 'rgba(150,84,50,.22)'); g.fill();
    g.fillStyle = K.tone(SANDC[TYPES[ty]], .3); g.beginPath(); for (let i = 0; i < 34; i++) { const u = lerp(h0, h1, (i * .618 + t * 2.4) % 1), c = q(u), w = lerp(18, 60, u); g.rect(c[0] + Math.sin(i * 7.3) * w, c[1] + Math.cos(i * 5.1) * 12, 3, 3); } g.fill();
  }
  function drawSea(g) {
    g.fillStyle = '#fffbe0'; for (let i = 0; i < 26; i++) { const y = 440 + (i * 97 % 250), u = (y - 440) / 250, a = Math.sin(t * (1.1 + i % 5 * .23) + i * 2.1); if (a < 0) continue; const x = ((i * 211 + t * (6 + i % 3 * 4)) % 1500) - 80; g.globalAlpha = a * .6; g.beginPath(); g.ellipse(x, y, (12 + u * 30) * a, 1.2 + u * 2.4, 0, 0, TAU); g.fill(); } g.globalAlpha = 1;
    if (E.whale) { const w = E.whale, up = smooth(w.t / 1.1) * (1 - smooth((w.t - 6.2) / 1)); g.save(); g.beginPath(); g.rect(w.x - 220, 400, 440, 284 + Math.sin(t * 2) * 3); g.clip(); g.translate(w.x, 692 + (1 - up) * 120 + Math.sin(t * 1.7) * 5); g.rotate(-.05 * w.d); g.scale(w.d * 1.05, 1.05); whale(g, K, w.t > 1.5, t); g.restore(); g.fillStyle = 'rgba(255,255,255,.7)'; for (const k of [0, 1, 2, 3, 4]) { g.beginPath(); g.ellipse(w.x - 110 + k * 56, 685 + Math.sin(t * 3 + k) * 2, 34 * up, 5 * up, 0, 0, TAU); g.fill(); } }
    if (E.boat) { const b = boatPose(); g.save(); g.translate(b.x, b.y); if (E.boat.t > 1.35 && !E.boat.hop) { el(g, 0, 9 * b.s, 70 * b.s, 7 * b.s, 'rgba(255,255,255,.55)'); } g.rotate(b.r); g.scale(b.s * b.d, b.s); ship(g, K, t); g.restore(); }
    // 波うちぎわ
    const td = Math.sin(t * .8) * 9 + Math.sin(t * .37) * 4, e = x => shoreY(x) + td + Math.sin(x * .031 + t * .9) * 4; g.fillStyle = 'rgba(178,240,238,.66)'; g.beginPath(); g.moveTo(-240, 690); for (let x = -240; x <= 1610; x += 44) g.lineTo(x, e(x)); g.lineTo(1610, 690); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (let x = -240; x <= 1610; x += 22) g.lineTo(x, e(x) + Math.sin(x * .13) * 2); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); for (let x = -240; x <= 1610; x += 44) g.lineTo(x, e(x) - 16 + Math.sin(x * .05 + t) * 4); g.stroke();
  }
  function drawBulbs(g) {
    const sw = clamp((S.x - SX) * .05, -8, 8), P0 = [420, 112], P1 = [1022, 112], at = u => [lerp(P0[0], P1[0], u) + sw * Math.sin(u * Math.PI), 112 + 44 * 4 * u * (1 - u)]; g.strokeStyle = '#8a5a3c'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 14; i++) { const p = at(i / 14); g.lineTo(p[0], p[1]); } g.stroke();
    const C = ['#ff8a7a', '#ffd257', '#7fdcc4', '#8fc4ff', '#ffa6cf']; for (let i = 0; i < 13; i++) { const p = at((i + 1) / 14), c = C[i % 5], on = i < E.bulbs, a = Math.sin(t * 1.6 + i) * .1 + sw * .03; g.save(); g.translate(p[0], p[1]); g.rotate(a); g.fillStyle = '#7a5138'; g.fillRect(-4, 0, 8, 7); if (on) K.glow(g, 0, 17, 42, c, .5 + E.dusk * .5, E.dusk > .2); el(g, 0, 17, 9, 11.5, on ? K.tone(c, .45) : K.tone(c, -.06)); el(g, -3, 13, 2.8, 4, 'rgba(255,255,255,.8)', .3); g.restore(); }
  }
  function drawShelf(g) {
    for (let i = 0; i < 12; i++) { const n = NAMES[i], c = cellPos(i), v = cellS[n].v, sway = Math.sin(t * 30) * shelfWob * 1.2; g.save(); g.translate(c[0] + sway, c[1] + 37); g.rotate(v * .28); g.scale(.74 * (1 + v * .3), .74 * (1 - v * .3)); if (found[n] && finOut(i) < .04) { if (n === 'egg') g.drawImage(eggLow, -58, -108, 116, 116); else g.drawImage(SP[n], -58, -108, 116, 116); } else { g.globalAlpha = .5; g.drawImage(SIL[n], -58, -108, 116, 116); } g.restore(); if (found[n] && !fin && (t * .5 + i * .37) % 3 < .5) { const u = ((t * .5 + i * .37) % 3) / .5; K.glow(g, c[0] - 16, c[1] - 18, 20 * Math.sin(u * Math.PI), '#ffffff', .9, false); } }
    // びん
    const v = jarS.v; g.save(); g.translate(JAR.x, JAR.y); K.shadow(g, 6, -1, 44, 7, .35); g.scale(1 + v * .2, 1 - v * .2); g.fillStyle = 'rgba(214,246,246,.5)'; K.rr(g, -34, -84, 68, 84, 16); g.fill(); jar.forEach((k, i) => { const r = i / 4 | 0; g.drawImage(BS[k], -32 + (i % 4) * 12.4 + (r % 2) * 3, -29 - r * 14.5, 26, 26); }); g.fillStyle = 'rgba(255,255,255,.7)'; K.rr(g, -27, -74, 7, 58, 3.5); g.fill(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; K.rr(g, -34, -84, 68, 84, 16); g.stroke(); K.block(g, -29, -98, 58, 16, 6, '#d99a5c', { lip: 2 }); g.restore();
    // たなの上のカモメ
    const q = pose('gull', 1286, 306), y = 306 - q.hop; K.shadow(g, 1290, 307, 34, 6, .3); g.save(); g.translate(1286, y); g.rotate(q.tilt); line(g, [[-7, -14], [-7, 0]], '#f39a4a', 4); line(g, [[7, -14], [7, 0]], '#f39a4a', 4); el(g, 3, -30, 31, 21, rad(g, 0, -34, 34, '#ffffff', '#f6f1ec', '#c9cbe0'), -.12); g.save(); g.translate(12, -34); g.rotate(-.1 - q.joy * (.9 + Math.sin(t * 16) * .4)); el(g, 8, 4, 23, 10, '#a9bcd9', .2); el(g, 6, 1, 17, 6, '#c9d7ea', .2); g.restore(); el(g, -18, -57, 20, 18.5, rad(g, -18, -57, 23, '#ffffff', '#fbf7f2', '#d3d3e6')); const lx = q.lookX * 4 - 3; g.fillStyle = 'rgba(244,120,106,.4)'; g.beginPath(); g.ellipse(-28 + lx, -50, 5, 3.4, 0, 0, TAU); g.fill(); if (q.joy > .5) { g.strokeStyle = '#46303a'; g.lineWidth = 2.6; for (const d of [-1, 1]) { g.beginPath(); g.arc(-18 + d * 8 + lx, -57, 3.8, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } } else for (const d of [-1, 1]) { el(g, -18 + d * 8 + lx, -59 + q.lookY * 2, 3, q.blink ? .8 : 3.8, '#46303a'); } poly(g, [[-24 + lx, -52], [-12 + lx, -52], [-18 + lx, -43]], '#f6a13d'); g.restore();
  }
  function drawWho(g, k, x, y, s) {
    const w = who[k]; if (!w.here) return; const q = pose(k, x, y); if (w.t < 1.7 && k !== 'poro') { const u = w.t / 1.7, x0 = k === 'dino' ? SX : x < SX ? -190 : 1540, y0 = k === 'dino' ? 260 : y; q.hop += k === 'dino' ? Math.sin(Math.min(1, u * 1.6) * Math.PI) * 90 : Math.abs(Math.sin(u * Math.PI * 4)) * 46; const e = k === 'dino' ? smooth(Math.min(1, u * 1.6)) : smooth(u); x = lerp(x0, x, e); y = lerp(y0, y, k === 'dino' ? e * e : 1); q.joy = 1; }
    K.shadow(g, x + 5, y, 38 * s * (1 - clamp(q.hop / 260, 0, .6)), 9 * s, .32); q.x = x; q.y = y - q.hop; q.s = s; if (k === 'poro') K.buddy(g, q); else if (k === 'dino') dino(g, K, q); else K.friend(g, k, q);
  }
  function drawShow(g, v) {
    const s = show, T1 = leave[s.k] || 2.35, a = smooth(s.t / .22) * (1 - smooth((s.t - T1 + .1) / .55)); g.globalAlpha = a; g.globalCompositeOperation = 'multiply'; g.drawImage(dim, v.x - 2, v.y - 2, v.w + 4, v.h + 4); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    if (a > .01) { const x = s.k === 'key' ? s.x : SX, y = s.k === 'key' ? s.y : 230; g.globalCompositeOperation = 'lighter'; for (const [q, z, al] of [[.22, 1 + Math.sin(s.t * 2.2) * .05, .5], [-.15, .74, .36]]) { g.save(); g.translate(x, y); g.rotate(s.t * q); g.globalAlpha = a * al; const L = 760 * z * easeOut(s.t / .5); g.drawImage(rays, -L, -L, L * 2, L * 2); g.restore(); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; K.glow(g, x, y, 300, s.c, a * .7, false); K.glow(g, x, y, 170, '#fff6d6', a * .8, false); }
    for (const [d, L, w, c] of [[0, 760, 26, '#fffbe2'], [.1, 600, 16, s.c], [.22, 460, 9, '#ffffff']]) { const u = (s.t - d) / .85; if (u > 0 && u < 1) { const r = L * easeOut(u); g.strokeStyle = K.alpha(c, .9 * (1 - u)); g.lineWidth = w * (1 - u) + 1; g.beginPath(); g.arc(s.fx, s.fy, r, 0, TAU); g.stroke(); } }
    if (s.t < .6) K.glow(g, s.x, s.y, 330 + 160 * s.t, '#fffbe8', smooth(s.t / .13) * (1 - smooth((s.t - .13) / .47)) * .95, false);
    g.save(); g.translate(s.x, s.y); g.rotate(s.rot); g.scale(s.s, s.s); const im = n => g.drawImage(n, -58, -58, 116, 116);
    if (s.k === 'egg') { const pop = easeBack((s.t - 1) / .4), jump = s.t > 2; if (s.t < 1) { g.rotate(Math.sin(s.t * 34) * .07 * smooth(s.t - .3)); im(SP.egg); if (s.t > .7) { g.strokeStyle = '#a8673e'; g.lineWidth = 2.4; g.lineJoin = 'round'; g.beginPath(); const N = Math.ceil((s.t - .7) / .3 * 8); for (let i = 0; i <= N; i++) g.lineTo(-44 * .86 + i * 9.5, i % 2 ? -7 : 5); g.stroke(); } } else { if (!jump) dino(g, K, { x: 0, y: 76 - pop * 50, s: .8, headOnly: 1, joy: s.t > 1.35 ? 1 : 0, t, lookY: .4 }); im(eggLow); if (jump) { g.globalAlpha = clamp(1 - (s.t - 2) * 3, 0, 1); } g.save(); g.translate(0, -58 * pop); g.rotate(.16 * pop + Math.sin(t * 7) * .04); im(eggTop); g.restore(); g.globalAlpha = 1; } }
    else im(SP[s.k]);
    if (s.k === 'musicbox' && s.t > .45 && s.t < T1 + .2) { const u = easeBack((s.t - .45) / .4) * (1 - smooth((s.t - T1 + .1) / .3)), c = Math.cos(s.t * 5); g.save(); g.translate(0, -34); g.scale(u, u); el(g, 0, 0, 22, 6, '#ffe07a'); g.scale((Math.abs(c) < .25 ? .25 * (c < 0 ? -1 : 1) : c), 1); K.friend(g, 'bunny', { x: 0, y: -2, s: .62, joy: 1, t }); el(g, 0, -17, 25, 8.5, 'rgba(255,150,190,.95)'); el(g, 0, -20, 19, 5, 'rgba(255,214,230,.95)'); g.restore(); }
    if (s.k === 'shell') K.glow(g, 0, 12, 46 + Math.sin(t * 5) * 6, '#fff6e4', .8 * a, true); if (s.k === 'lantern') K.glow(g, 0, 6, 84 + Math.sin(t * 9) * 5, '#ffb84d', .8 * a, true);
    g.restore();
  }
  function drawCaps(g) { // つもった雪
    for (const [x0, x1, y, h, n] of [[156, 1094, 80, 15, 22], [1074, 1364, 311, 13, 8], [172, 408, 436, 9, 6], [1146, 1282, CHEST.y - 100, 0, 4]]) { if (!h) continue; const k = h * smooth(E.cap); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(x0, y); for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n); g.quadraticCurveTo((a + b) / 2, y - k * (1.5 + (i * 7 % 5) * .16), b, y - (i < n - 1 ? k * .5 : 0)); } g.quadraticCurveTo((x0 + x1) / 2, y + k * .5, x0, y); g.fill(); g.strokeStyle = 'rgba(150,185,230,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0 + 6, y + 1); g.quadraticCurveTo((x0 + x1) / 2, y + k * .3, x1 - 6, y + 1); g.stroke(); }
    g.fillStyle = '#ffffff'; const k = smooth(E.cap); g.beginPath(); g.moveTo(46, 424); g.quadraticCurveTo(30, 470, 14 - 6 * k, 420 + 100 * k); g.quadraticCurveTo(26, 510 * k + 430 * (1 - k), 38, 420 + 108 * k); g.quadraticCurveTo(52, 420 + 84 * k, 62, 420 + 104 * k); g.quadraticCurveTo(74, 420 + 84 * k, 82, 420 + 92 * k); g.quadraticCurveTo(64, 470, 46, 424); g.fill();
  }
  function tint(g, v, c, a) { g.globalAlpha = clamp(a, 0, 1); g.globalCompositeOperation = 'multiply'; g.fillStyle = c; g.fillRect(v.x, v.y, v.w, v.h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  function draw(g, v) {
    g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h); const D = E.dusk;
    for (let i = 0; i < 3; i++) { const x = ((i * 640 + t * (5 + i * 2.4)) % 1950) - 330, s = [1.15, .85, 1][i]; g.globalAlpha = .85; g.drawImage(cl, x, [96, 176, 40][i], 210 * s, 120 * s); } g.globalAlpha = 1;
    if (D > .01) { g.globalAlpha = D * .93; g.drawImage(night, BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.globalAlpha = 1; for (let q = 0; q < 2; q++) { g.globalAlpha = D * (.68 + .32 * Math.sin(t * (1.6 + q * .7) + q * 2)); g.drawImage(starL[q], -240, -50, 1846, 460); } g.globalAlpha = 1; K.glow(g, 620, 214, 150, '#fff4c8', D * .7, true); el(g, 620, 214, 40 * D, 40 * D, '#fffbe2'); el(g, 632, 222, 8 * D, 7 * D, '#f3e6bd'); el(g, 606, 204, 5 * D, 4.5 * D, '#f3e6bd'); for (let i = 0; i < 9; i++) el(g, 620 + Math.sin(t * 1.4 + i * 2) * 10, 442 + i * 27, (14 + i * 6) * D, 2.4 + i * .5, 'rgba(255,246,206,.55)'); }
    for (let i = 0; i < 2; i++) gull(g, ((t * (34 + i * 9) + i * 900) % 1900) - 260, 178 + i * 74 + Math.sin(t * .7 + i) * 18, .82 + i * .15, t * (5.4 + i) + i, 1);
    for (const c of E.comets) if (c.t > 0) { const u = c.t / 1.3, x = c.x + u * 420, y = c.y + u * 230; g.save(); g.globalAlpha = Math.sin(Math.min(1, u) * Math.PI); g.translate(x, y); g.rotate(.5); g.fillStyle = lin(g, -190 * c.s, 0, 0, 0, 'rgba(255,240,180,0)', 'rgba(255,246,206,.95)'); g.beginPath(); g.moveTo(-190 * c.s, 0); g.lineTo(0, -7 * c.s); g.lineTo(0, 7 * c.s); g.fill(); K.glow(g, 0, 0, 46 * c.s, '#ffe9a0', 1, true); g.fillStyle = '#fff'; K.starPath(g, 0, 0, 17 * c.s, t * 3); g.fill(); g.restore(); }
    for (const f of fw) { const u = f.t / 1.5, e = easeOut(Math.min(1, u * 1.6)), L = 170 * f.s * (.25 + .75 * e); g.globalAlpha = (1 - smooth((u - .4) / .6)); K.glow(g, f.x, f.y, L * 1.1, '#fff6d8', .6 * (1 - u), D > .3); g.save(); g.translate(f.x, f.y + u * u * 40); g.rotate(f.r); g.drawImage(fwL[f.c], -L, -L, L * 2, L * 2); g.restore(); g.globalAlpha = 1; }
    drawSea(g); g.drawImage(near, BLEED.x, BLEED.y, BLEED.w, BLEED.h); if (D > .01) { g.globalAlpha = D; g.drawImage(nearN, BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.globalAlpha = 1; } if (E.cap > .01) drawCaps(g);
    g.save(); g.translate(1392, 122); const w = palmS.v * .14 + Math.sin(t * .8) * .02; [[-1, -.95], [1, -1], [-1, .5], [1, .6], [-1, -.35], [1, -.2], [-1, .1]].forEach(([d, a], i) => { g.save(); g.scale(d, 1); g.rotate(a + w * d + Math.sin(t * 1.1 + i) * .025); g.drawImage(fr1, -12, -84, 280, 190); g.restore(); }); for (const [x, y] of [[-12, 12], [10, 16], [0, 26]]) K.ball(g, x, y, 13, '#9a6a44', { shine: .3 }); g.restore();
    { const f = flagS.v, x = 46, y = 364; g.fillStyle = '#ffd257'; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 6; i++) g.lineTo(x + i * 11, y + i * 1.6 + Math.sin(t * 5 - i * .9) * i * (.9 + Math.abs(f))); for (let i = 6; i >= 0; i--) g.lineTo(x + i * 11, y + 32 - i * 2.4 + Math.sin(t * 5 - i * .9) * i * (.9 + Math.abs(f))); g.closePath(); g.fill(); K.glow(g, 48, 752, 90 + Math.sin(t * 3) * 5, '#ffbe66', .3 + D * .6, true); }
    drawBulbs(g); drawShelf(g);
    for (const c of castles) { const k = 1 - smooth(c.out || 0); if (k < .01) continue; K.shadow(g, c.x + 14, c.y + 2, 100, 14, .35 * k); g.drawImage(c.im, c.x - 184 * c.s, c.y - 320 * c.s * k, 368 * c.s, 352 * c.s * k); if (D > .1) K.glow(g, c.x, c.y - 50, 90, '#ffc46a', D * .5, true); }
    if (mold) drawRise(g, mold.im, mold.x, BASE + 8, mold.up);
    if (castleA) { const c = castlePose(castleA); K.shadow(g, c.x + 20 * c.s, BASE + 10 - (BASE + 8 - castleA.slot[1]) * clamp((castleA.t - 3.1) / .9, 0, 1), 200 * c.s, 26 * c.s, .36 * clamp(c.up, 0, 1)); if (castleA.t < 1) drawRise(g, castleA.im, c.x, c.y, c.up); else g.drawImage(castleA.im, c.x - 184 * c.s, c.y - 320 * c.s * c.sy, 368 * c.s, 352 * c.s * c.sy); }
    // 山と落ちる砂
    { let a = -1, b = -1; for (let c = 0; c < GW; c += 4) if (hgt[c] > 1) { if (a < 0) a = c; b = c; } if (a >= 0) K.shadow(g, GX + (a + b) + 14, BASE + 6, (b - a) * 1.18 + 26, 24, .38); } drawGrains(g);
    // もぐら
    { const m = pose('mole', MOLE.x, MOLE.y), dig = pour && pour.t < .6 ? Math.sin(pour.t / .6 * Math.PI * 2) * .5 + .5 : 0, nap = idleT > 9 ? Math.max(0, Math.sin(t * .7)) : 0; g.save(); g.beginPath(); g.rect(60, 740, 240, 194); g.clip(); mole(g, K, { ...m, x: MOLE.x, y: MOLE.y + 14 + nap * 34 - Math.min(26, m.hop), s: MOLE.s, shovel: 1, dig }); g.restore(); g.drawImage(lip, 18, 906, 320, 70); if (D > .01) { g.globalAlpha = D; g.drawImage(lipN, 18, 906, 320, 70); g.globalAlpha = 1; } }
    // くま
    { const x = bearX(), b = pose('bear', x, BEAR.y), p = pour ? pour.t : 9, arm = p > .5 && p < 2.6 ? 1 : undefined, sl = idleT > 14 && !show && !pour && who.bear.joy <= 0, sc = clamp((SX - 60 - S.x) / 100, 0, 1); K.shadow(g, x, BEAR.y + 2, 48, 8, .35); const o = { ...b, x, y: BEAR.y - b.hop, s: BEAR.s, tilt: b.tilt + (p > .9 && p < 2.2 ? .1 : 0) - sc * .16, worry: sc, sleep: sl, scarf: '#4fb3bf' }; if (arm) o.arm = 1; K.friend(g, 'bear', o); if (sl) for (let i = 0; i < 2; i++) { const u = (t * .4 + i * .5) % 1; g.globalAlpha = Math.sin(u * Math.PI) * .7; el(g, x + 46 + u * 26, BEAR.y - 130 - u * 44, 5 + u * 8, 5 + u * 8, 'rgba(255,255,255,.9)'); g.globalAlpha = 1; }
      if (E.crown > 0) { const u = smooth(E.crown), bx = x + Math.sin(o.tilt) * 128, by = o.y - 134; g.save(); g.translate(lerp(SX, bx, u), lerp(226, by, u) - Math.sin(u * Math.PI) * 60 * (E.crown < 1 ? 1 : 0)); g.rotate(o.tilt + (1 - u) * 5); g.scale(lerp(1.3, .6, u), lerp(1.3, .6, u)); g.drawImage(SP.crown, -58, -58, 116, 116); g.restore(); } }
    if (fin) drawFin(g, false); drawBucket(g); drawSieve(g);
    if (fin) drawFin(g, true);
    drawMotes(g, motes); drawWho(g, 'poro', PORO.x, PORO.y, PORO.s);
    { const v2 = chestS.v; K.shadow(g, CHEST.x + 8, CHEST.y + 1, 96, 15, .4); g.save(); g.translate(CHEST.x, CHEST.y); g.scale(1 + v2 * .1, 1 - v2 * .12); g.rotate(v2 * .05); { const o = clamp(E.chest, 0, 1); if (o <= .02 || o >= 1) g.drawImage(chestL[o >= 1 ? 1 : 0], -130, -190, 260, 220); else chest(g, K, o, t); } g.restore(); }
    for (const f of E.flowers) { const q = f.s.v * 1.3; if (q < .02) continue; K.shadow(g, f.x + 4, f.y, 16 * q, 4, .3); g.save(); g.translate(f.x, f.y); g.rotate(Math.sin(t * 1.3 + f.x) * .1); g.scale(q, q); g.drawImage(flw[f.c], -30, -68, 60, 72); g.restore(); }
    for (const [x, y, k, s] of SPOTS) drawWho(g, k, x, y, s);
    for (const d of E.drops) if (d.t > 0) { const s = d.t > 3.1 ? (3.6 - d.t) / .5 : 1; g.save(); g.translate(d.x, d.y - 14); g.rotate(d.rot); g.scale(s * .9, s * .9); g.drawImage(BS[d.k], -28, -28, 56, 56); g.restore(); }
    if (E.snow > 0) { const a = Math.min(1, E.snow / 1.4); g.fillStyle = '#ffffff'; for (let q = 0; q < 2; q++) { g.globalAlpha = a * (q ? .95 : .6); g.beginPath(); for (let i = q; i < flakes.length; i += 2) { const f = flakes[i], y = (f[1] + t * f[3]) % 1120 - 60, x = (f[0] + Math.sin(t * .9 + f[4]) * 34 + t * 14) % 1900 - 260; g.moveTo(x + f[2], y); g.arc(x, y, f[2], 0, TAU); } g.fill(); } g.globalAlpha = 1; }
    if (E.snow > 0 && D < .3) tint(g, v, '#f1eeff', Math.min(1, E.snow));
    for (const b of E.bubbles) if (b.t > 0) { const s = Math.min(1, b.t * 4), r = b.r * s; el(g, b.x, b.y, r, r, stops(g.createRadialGradient(b.x - r * .2, b.y - r * .2, r * .2, b.x, b.y, r), [[0, 'rgba(255,255,255,.06)'], [.7, K.hsl(b.h + t * 40, 85, 82, .16)], [.92, K.hsl(b.h + 90 + t * 40, 90, 78, .5)], [1, 'rgba(255,255,255,.75)']])); el(g, b.x - r * .4, b.y - r * .45, r * .2, r * .11, 'rgba(255,255,255,.95)', -.7); }
    for (const r of E.rings) if (r.t > 0) { const u = r.t / 1.2; g.strokeStyle = `rgba(255,244,196,${.85 * (1 - u)})`; g.lineWidth = 12 * (1 - u) + 1; g.beginPath(); g.arc(r.x, r.y, 60 + 420 * easeOut(u), 0, TAU); g.stroke(); }
    if (show) drawShow(g, v);
    for (const f of fly) if (f.t > 0) { const u = clamp(f.t / .8, 0, 1), s = lerp(1.5, .5, u); g.save(); g.translate(lerp(f.x, JAR.x, smooth(u)), lerp(f.y, JAR.y - 90, smooth(u)) - Math.sin(u * Math.PI) * 170); g.rotate(f.rot + u * 5); g.scale(s, s); g.drawImage(BS[f.k], -28, -28, 56, 56); g.restore(); }
    drawMotes(g, front);
  }
  function hint() {
    if (show || !load || amt < .02 || runout || load.put < load.size * .7) return null; const x = S.x, y = S.y + 52, w = 138; return { path: [[x, y], [x - w, y + 8], [x + w, y - 4], [x - w, y + 8], [x + w, y - 4], [x, y]], ms: 1900 };
  }
  const state = () => ({ phase, sand: +amt.toFixed(3), x: +S.x.toFixed(1), y: +S.y.toFixed(1), tilt: +S.a.toFixed(3), J: +J.toFixed(2), grains: ng, pile: pileN, loads, found: nFound, extra: jar.length, castles: nCastle, show: show ? show.k : '', dusk: +E.dusk.toFixed(2), fin: fin ? +fin.t.toFixed(1) : 0, held: S.held, t: +t.toFixed(1) });
  return { update, draw, down, move, up, hint, state };
}

/* ================= 小窓とおみやげ ================= */
function thumb(g, t, K) {
  g.fillStyle = lin(g, 0, 0, 0, 96, '#4aa6e4', '#94d3f3', '#def4f6'); g.fillRect(0, 0, 300, 98); K.glow(g, 52, 44, 70, '#fffbe0', .9, false); el(g, 52, 44, 17, 17, '#fff3b0');
  g.fillStyle = lin(g, 0, 94, 0, 160, '#6fcdea', '#2a99d8', '#8fe4e2'); g.fillRect(0, 94, 300, 70); g.fillStyle = '#fbecca'; g.beginPath(); g.moveTo(0, 160); g.quadraticCurveTo(80, 150, 160, 158); g.quadraticCurveTo(230, 164, 300, 154); g.lineTo(300, 210); g.lineTo(0, 210); g.fill();
  const a = Math.sin(t * 2.4), x = 150 + a * 24, up = .5 + .5 * Math.sin(t * .9);
  g.fillStyle = lin(g, 90, 0, 220, 0, '#ffd98a', '#efb649', '#d1923a'); g.beginPath(); g.moveTo(60, 201); g.quadraticCurveTo(116, 192, 138, 163); g.quadraticCurveTo(150, 154, 162, 163); g.quadraticCurveTo(184, 192, 240, 201); g.quadraticCurveTo(150, 214, 60, 201); g.fill();
  const vx = Math.cos(t * 2.4) * 26, fall = (n, o) => { g.beginPath(); for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1 + o, x0 = x + u * 58, up = (i * 7 % 5) * 3.1 + (i * 3 % 4) * 1.7; g.moveTo(x0, 118 - u * u * 30 - up); g.quadraticCurveTo(x0 - vx * .15, 146, x0 * .74 + 39 - vx * .8, 176 + Math.abs(u) * 20); } };
  g.lineCap = 'round'; fall(9, 0); g.strokeStyle = 'rgba(246,190,82,.42)'; g.lineWidth = 13; g.stroke();
  for (const [n, o, d, w, c, v] of [[17, 0, 7.3, 3.4, '#d08f2c', 95], [15, .03, 8.9, 3, '#f7c45c', 110], [13, -.03, 11.7, 2.4, '#fff3c4', 124]]) { fall(n, o); g.setLineDash([.1, d]); g.lineDashOffset = -t * v; g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  g.setLineDash([]);
  g.fillStyle = '#bd7d45'; g.fillRect(0, 6, 300, 13); g.fillStyle = 'rgba(255,240,205,.5)'; g.fillRect(0, 8, 300, 3); line(g, [[72, 14], [x - 80, 66]], '#d9b16f', 5); line(g, [[228, 14], [x + 80, 66]], '#d9b16f', 5);
  g.save(); g.translate(x, 66); g.rotate(-a * .1); el(g, 0, 0, 82, 13, '#9a5b34'); K.glow(g, 0, -8 - up * 18, 62, '#fff3b8', .5 + up * .5, false); g.save(); g.translate(2, -4 - up * 19); g.rotate(a * .16); g.scale(.84, .84); TREASURE.crown(g, K); g.restore();
  g.fillStyle = lin(g, 0, 0, 0, 60, '#ffd98a', '#e5ab4a'); g.beginPath(); g.moveTo(-76, 6); g.quadraticCurveTo(-30, -6, 0, 3); g.quadraticCurveTo(40, -7, 76, 6); g.bezierCurveTo(64, 72, -64, 72, -76, 6); g.fill(); g.strokeStyle = 'rgba(255,246,214,.85)'; g.lineWidth = 2; g.beginPath(); for (let i = -3; i < 4; i++) { g.moveTo(i * 22, 12); g.quadraticCurveTo(i * 17, 40, i * 7, 54); } g.moveTo(-66, 30); g.quadraticCurveTo(0, 48, 66, 30); g.stroke();
  g.fillStyle = lin(g, -80, 0, 80, 0, '#f2bd7c', '#d18c4b', '#99593a'); g.beginPath(); g.ellipse(0, 0, 84, 13, 0, 0, Math.PI); g.lineTo(-84, 13); g.ellipse(0, 13, 84, 13, 0, Math.PI, 0, true); g.closePath(); g.fill(); for (const d of [-1, 1]) K.ball(g, d * 86, 7, 9, '#ee6a58'); g.restore();
  for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1; g.fillStyle = '#fffdf0'; K.starPath(g, x - 44 + i * 44, 34 - up * 12 + (i % 2) * 16, 9 * Math.sin(u * Math.PI), 0, 4, .26); g.fill(); }
}
function gift(g, t, K) { K.shadow(g, 0, -4, 44, 8, .3); K.glow(g, 0, -46, 48, '#ffe58a', .35 + .15 * Math.sin(t * 2), false); g.save(); g.translate(0, -47 + Math.sin(t * 1.6) * 1.5); g.rotate(Math.sin(t * 1.3) * .04); g.scale(.98, 1.02); TREASURE.crown(g, K); g.restore(); const u = (t * .6) % 1; g.fillStyle = '#ffffff'; K.starPath(g, -26, -70, 9 * Math.sin(u * Math.PI), 0, 4, .25); g.fill(); }

TOYBOX.room({ id: '04', slug: 'takara', accent: '#e2b04a', create, thumb, gift });
})();
