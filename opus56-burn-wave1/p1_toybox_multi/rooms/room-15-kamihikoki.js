// 部屋15: 紙飛行機を遠くへ飛ばす。つまんで、投げるようにはらうと、丘から町・湖・山・雲・海をこえて旅が進む。
(() => {
 const { sin, cos, abs, min, max, floor, ceil, round, hypot, atan2, exp, pow, sqrt, PI } = Math;
 const TAU = PI * 2, TW = 2048, GL = 856; // TW=くり返す景色の幅、GL=立つ所の高さ
 const lin = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => Array.isArray(c) ? q.addColorStop(c[0], c[1]) : q.addColorStop(i / (st.length - 1), c)); return q; };
 const ell = (g, x, y, a, b, r = 0) => { g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
 // 線をつなぐ: [x,y] 直線 / [cx,cy,x,y] なめらかな曲線
 const pen = (g, p, ...q) => { g.beginPath(); g.moveTo(p[0], p[1]); for (const c of q) c.length === 2 ? g.lineTo(c[0], c[1]) : c.length === 4 ? g.quadraticCurveTo(c[0], c[1], c[2], c[3]) : g.bezierCurveTo(c[0], c[1], c[2], c[3], c[4], c[5]); };
 const shape = (g, c, ...p) => { g.fillStyle = c; pen(g, ...p); g.fill(); }, dot = (g, c, x, y, a, b, r) => { g.fillStyle = c; ell(g, x, y, a, b, r); }, ink = (g, c, w) => { g.strokeStyle = c; g.lineWidth = w; };
 const mod = (a, n) => ((a % n) + n) % n;

 /* ================= 紙飛行機（立体を計算して描く。小窓・おみやげも同じもの） ================= */
 // 動物が描き足すクレヨンの絵。原点中心・半径1
 const DOODLE = {
  heart(g) { pen(g, [0, .85], [-1.5, -.1, -.8, -1.1, 0, -.4], [.8, -1.1, 1.5, -.1, 0, .85]); g.fill(); },
  star(g) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, d = i % 2 ? .5 : 1.08; g.lineTo(cos(a) * d, sin(a) * d); } g.closePath(); g.fill(); g.stroke(); },
  flower(g, c2) { for (let i = 0; i < 5; i++) ell(g, cos(i * TAU / 5 - 1.57) * .58, sin(i * TAU / 5 - 1.57) * .58, .42, .42); dot(g, c2, 0, 0, .32, .32); },
  sun(g) { ell(g, 0, 0, .56, .56); g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; g.moveTo(cos(a) * .78, sin(a) * .78); g.lineTo(cos(a) * 1.1, sin(a) * 1.1); } g.stroke(); },
  fish(g, c2) { ell(g, -.15, 0, .78, .5); pen(g, [.45, 0], [1.1, -.5], [1.1, .5]); g.fill(); dot(g, c2, -.5, -.1, .12, .12); },
  swirl(g) { g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * .42, d = .1 + i * .036; g.lineTo(cos(a) * d, sin(a) * d); } g.stroke(); },
  paw(g) { ell(g, 0, .32, .56, .46); for (const [x, y] of [[-.68, -.2], [-.25, -.6], [.25, -.6], [.68, -.2]]) ell(g, x, y, .23, .28); },
  leaf(g, c2) { pen(g, [-1, .5], [-.4, -1.1, 1, -.6], [.6, .9, -1, .5]); g.fill(); ink(g, c2, .13); pen(g, [-1, .5], [.7, -.42]); g.stroke(); },
  moon(g) { g.beginPath(); g.arc(0, 0, .95, .6, 5.1); g.quadraticCurveTo(-.5, -.1, .78, .54); g.fill(); },
  wave(g) { g.beginPath(); for (const y of [-.42, .36]) { g.moveTo(-1, y); g.quadraticCurveTo(-.5, y - .6, 0, y); g.quadraticCurveTo(.5, y + .6, 1, y); } g.stroke(); },
 };
 const PEN = { // だれが何色で何を描くか
  bunny: ['heart', '#ff6f9c'], bear: ['sun', '#ffb52e'], sheep: ['swirl', '#8f7df0'], fox: ['leaf', '#ff8a3c'], mouse: ['flower', '#c07be8'], pig: ['flower', '#ff86ab'],
  cat: ['fish', '#3fa6f2'], panda: ['paw', '#5a6fd8'], frog: ['leaf', '#4fbf5a'], duck: ['wave', '#2fb8d6'], elephant: ['star', '#4f8df5'], penguin: ['star', '#ffc31f'],
 };
 const SLOT = [[1, -58, 45], [-1, -58, 45], [1, -28, 24], [-1, -28, 24], [1, -63, 19], [-1, -63, 19], [1, 8, 16], [-1, 8, 16]]; // 羽の上の置き場所 [左右, 前後, 幅方向]
 function plane(g, K, o) {
  const s = o.s || 1, th = o.th || 0, ph = o.ph || 0, ps = (o.ps || 0) - .34, fl = o.flex || 0, el = .74;
  const ct = cos(th), st = sin(th), cp = cos(ph), sp = sin(ph), cy = cos(ps), sy = sin(ps), ce = cos(el), se = sin(el);
  const T = (x, y, z) => { const y1 = y * cp - z * sp, z1 = y * sp + z * cp, x2 = x * ct - z1 * st, z2 = x * st + z1 * ct, x3 = x2 * cy - y1 * sy, y3 = x2 * sy + y1 * cy; return [x3, y3 * se - z2 * ce, y3 * ce + z2 * se, y3, z2]; };
  const N = [106, 0, 3], F = [], hi = o.hi || '#ffffff', lo = o.lo || '#8fa9dc', zt = 20 + fl * 26;
  for (const d of [-1, 1]) {
   F.push({ w: d, p: [N, [-80, d * 78, zt], [-88, d * 7, 11]] });
   F.push({ w: 0, d, p: [N, [-88, d * 7, 11], [-74, 0, -33]] });
  }
  for (const f of F) {
   f.q = f.p.map(v => T(...v)); const [a, b, c] = f.q, ux = b[0] - a[0], uy = b[3] - a[3], uz = b[4] - a[4], vx = c[0] - a[0], vy = c[3] - a[3], vz = c[4] - a[4];
   let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const L = hypot(nx, ny, nz) || 1; nx /= L; ny /= L; nz /= L;
   f.back = ny * ce + nz * se < 0; if (f.back) { nx = -nx; ny = -ny; nz = -nz; } f.lum = max(0, nx * -.5 + ny * .22 + nz * .84); f.z = (a[2] + b[2] + c[2]) / 3;
  }
  F.sort((a, b) => a.z - b.z);
  g.save(); g.translate(o.x || 0, o.y || 0); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
  for (const f of F) {
   const [a, b, c] = f.q, k = f.w ? .42 + f.lum * .7 : .1 + f.lum * .5, base = K.mix(lo, hi, min(1, k)), tail = K.mix(lo, hi, min(1, max(0, k - .2)));
   g.fillStyle = lin(g, a[0], a[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2, [base, tail]);
   pen(g, [a[0], a[1]], [b[0], b[1]], [c[0], c[1]]); g.closePath(); g.fill(); ink(g, base, 2); g.stroke();
   if (f.w) {
    const B = -(zt - 3 - (11 - 3) * 78 / 7) / (186 - 194 * 78 / 7), C = (11 - 3 + 194 * B) / 7; // 羽の面 z=3+B(u-106)+C v
    const O = T(0, 0, 3 - 106 * B), U = T(1, 0, B), V = T(0, f.w, C);
    g.save(); pen(g, [a[0], a[1]], [b[0], b[1]], [c[0], c[1]]); g.closePath(); g.clip(); g.transform(U[0], U[1], V[0], V[1], O[0], O[1]);
    if (f.back) g.globalAlpha *= .6;
    ink(g, o.stripe || '#f0524f', 7); pen(g, [96, -1], [-82, 69]); g.stroke(); // はじめからある赤い線
    if (!o.lite) { ink(g, 'rgba(255,255,255,.5)', 1.4); pen(g, [90, 1], [-78, 67]); g.stroke(); ink(g, 'rgba(110,140,200,.34)', 1.6); pen(g, [104, 1], [-86, 34]); g.stroke(); }
    if (o.draws) for (let i = 0; i < o.draws.length; i++) { const q = o.draws[i], S = SLOT[q.slot]; if (!q || S[0] !== f.w || q.a <= .01) continue; g.save(); g.translate(S[1], S[2]); g.rotate(q.r || 0); g.scale(14.5 * q.a, 14.5 * q.a * (f.w > 0 ? 1 : -1)); ink(g, g.fillStyle = q.c, .3); DOODLE[q.k](g, '#fff7d8'); g.restore(); }
    g.restore();
    ink(g, 'rgba(255,255,255,.9)', 1.8); pen(g, [a[0], a[1]], [b[0], b[1]]); g.stroke();
   } else if (!o.lite) { ink(g, 'rgba(90,120,190,.28)', 1.5); pen(g, [a[0], a[1]], [b[0], b[1]]); g.stroke(); }
  }
  g.restore();
 }

 /* ================= 景色を描く筆（すべて焼き込み用） ================= */
 function brushes(K) {
  const { tone, mix, alpha, ball, mulberry } = K, A = {};
  // 幅 TW でつながる、なめらかな山なみ
  A.pf = (seed, amp, base, ks = [1, 2, 3, 5]) => { const r = mulberry(seed), a = ks.map(k => [k * TAU / TW, r() * TAU, amp * .62 / pow(k, .85)]); return x => { let y = base; for (const q of a) y += sin(x * q[0] + q[1]) * q[2]; return y; }; };
  A.path = (g, f, y1) => { g.beginPath(); g.moveTo(0, y1); for (let x = 0; x <= TW; x += 8) g.lineTo(x, f(x)); g.lineTo(TW, y1); g.closePath(); };
  A.band = (g, f, y0, y1, st, rim) => { A.path(g, f, y1); g.fillStyle = lin(g, 0, y0, 0, y1, st); g.fill(); if (rim) { ink(g, rim, 3); g.beginPath(); for (let x = -8; x <= TW + 8; x += 8) g.lineTo(x, f(x) + 1.5); g.stroke(); } };
  A.wrap = (g, x, m, fn) => { for (const d of [0, TW, -TW]) if (x + d > -m && x + d < TW + m) { g.save(); g.translate(x + d, 0); fn(); g.restore(); } };
  A.haze = (g, y0, y1, c, a) => { g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, y0, 0, y1, [alpha(c, 0), alpha(c, a)]); g.fillRect(0, y0, TW, y1 - y0 + 2); g.restore(); };
  // 葉のかたまり
  A.crown = (g, P, col, r, n = 16, dab = 1) => {
   for (const [x, y, q] of P) ball(g, x, y, q, col, { shine: 0 });
   for (const [x, y, q] of P) for (let i = 0; i < n; i++) { const a = r() * TAU, d = sqrt(r()) * q * .92, px = x + cos(a) * d, py = y + sin(a) * d, up = (-cos(a) * .5 - sin(a) * .8) * d / q; dot(g, alpha(tone(col, up > 0 ? .28 + up * .4 : up * .4 - .08), .5), px, py, (2.2 + r() * 3.4) * dab, (1.4 + r() * 2) * dab, r() * 3); }
  };
  A.trunk = (g, x, y, w, h, col = '#a06b43') => { shape(g, lin(g, x - w, 0, x + w, 0, [tone(col, .25), col, tone(col, -.35)]), [x - w * .5, y - h], [x - w * .45, y - h * .3, x - w * 1.05, y], [x, y + w * .3, x + w * 1.05, y], [x + w * .45, y - h * .3, x + w * .5, y - h]); };
  A.tree = (g, x, y, s, col, r, tr) => { g.save(); g.translate(x, y); g.scale(s, s); K.shadow(g, 6, 0, 62, 11, .3, '#1f4a3a'); A.trunk(g, 0, 0, 13, 84, tr); A.crown(g, [[-38, -86, 34], [38, -88, 34], [-20, -122, 35], [24, -126, 34], [2, -152, 30], [0, -96, 38]], col, r); g.restore(); };
  A.poplar = (g, x, y, s, col, r) => { g.save(); g.translate(x, y); g.scale(s, s); K.shadow(g, 4, 0, 32, 8, .28, '#1f4a3a'); A.trunk(g, 0, 0, 8, 50); A.crown(g, [[0, -56, 25], [-6, -92, 26], [6, -126, 24], [0, -158, 19], [1, -182, 12]], col, r, 14); g.restore(); };
  A.pine = (g, x, y, s, col, r) => { g.save(); g.translate(x, y); g.scale(s, s); K.shadow(g, 4, 0, 46, 9, .28, '#1f3a4a'); A.trunk(g, 0, 0, 9, 40, '#8a5a3c'); for (let i = 0; i < 4; i++) { const w = 60 - i * 12, yy = -26 - i * 40, h = 66; g.fillStyle = lin(g, -w, 0, w, 0, [tone(col, .3), col, tone(col, -.32)]); pen(g, [0, yy - h], [-w * .35, yy - h * .4, -w, yy]); for (let k = 0; k < 6; k++) g.quadraticCurveTo(-w + (k + .5) * w / 3, yy + 13, -w + (k + 1) * w / 3, yy + 1); g.quadraticCurveTo(w * .35, yy - h * .4, 0, yy - h); g.fill(); ink(g, alpha(tone(col, .5), .35), 2); for (let k = 0; k < 6; k++) { const q = -.75 + k * .22, t0 = .25 + r() * .3; pen(g, [q * w * t0, yy - h * (1 - t0)], [q * w * .85, yy - 6]); g.stroke(); } } g.restore(); };
  // 雲: 下に影色、上から光
  A.cumulus = (g, x, y, w, h, r, hi, lo, n = 18) => {
   const P = []; for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1, q = (1 - u * u); P.push([x + u * w * .43 + (r() - .5) * w * .05, y - h * .16 - r() * q * h * .5, h * (.15 + q * .17 + r() * .05)]); }
   P.sort((a, b) => a[1] - b[1]); g.fillStyle = lo; g.beginPath(); for (const [a, b, q] of P) { g.moveTo(a + q, b + 4); g.arc(a, b + 4, q, 0, TAU); } g.fill(); K.rr(g, x - w * .47, y - h * .3, w * .94, h * .33, h * .16); g.fill();
   for (const [a, b, q] of P) { const c = g.createRadialGradient(a - q * .32, b - q * .42, q * .08, a - q * .08, b - q * .1, q * 1.02); c.addColorStop(0, alpha(hi, 1)); c.addColorStop(.55, alpha(hi, .78)); c.addColorStop(1, alpha(hi, 0)); g.fillStyle = c; g.beginPath(); g.arc(a, b, q * 1.02, 0, TAU); g.fill(); }
  };
  A.peak = (g, x, y, w, h, col, snow, r) => {
   const L = [], R = []; for (let i = 0; i <= 8; i++) { const u = i / 8, e = pow(u, 1.25); L.push([x - w * .5 * e + (i && i < 8 ? (r() - .5) * w * .035 : 0), y - h * (1 - u)]); R.push([x + w * .5 * e + (i && i < 8 ? (r() - .5) * w * .035 : 0), y - h * (1 - u)]); }
   g.fillStyle = lin(g, x, y - h, x, y, [tone(col, .22), col, tone(col, .3)]); g.beginPath(); L.forEach(p => g.lineTo(...p)); [...R].reverse().forEach(p => g.lineTo(...p)); g.fill();
   g.fillStyle = alpha(tone(col, -.24), .5); g.beginPath(); g.moveTo(x, y - h); for (let i = 1; i <= 8; i++) g.lineTo(x + (i % 2 ? .06 : -.02) * w * i / 8 + w * .03, y - h * (1 - i / 8)); [...R].reverse().forEach(p => g.lineTo(...p)); g.fill();
   if (snow) { const k = 3; g.save(); g.beginPath(); g.moveTo(x, y - h - 2); for (let i = 1; i <= k; i++) g.lineTo(L[i][0], L[i][1]); const m = max(7, round(w / 90)) | 1, xa = L[k][0], xb = R[k][0]; for (let i = 1; i < m; i++) g.lineTo(xa + (xb - xa) * i / m, L[k][1] + (i % 2 ? -h * .07 : h * .06)); for (let i = k; i >= 1; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); g.fillStyle = snow; g.fill(); g.clip(); g.fillStyle = alpha(mix(col, '#7f9be0', .5), .36); pen(g, [x, y - h], [x + w * .03, y - h * .8], [x - w * .01, y - h * .7], [x + w * .03, y - h * .5], [x + w * .4, y - h * .5]); g.closePath(); g.fill(); g.restore(); }
  };
  // 家（足もと中央が原点）。まどの位置は winAt と同じ式
  A.win = (g, x, y, w, h, on) => { g.fillStyle = '#fff6e6'; K.rr(g, x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10, 9); g.fill(); g.fillStyle = on ? lin(g, 0, y - h / 2, 0, y + h / 2, ['#fff3b8', '#ffcf6a']) : lin(g, x - w / 2, y - h / 2, x + w / 2, y + h / 2, ['#a8dcf4', '#6fa8d8']); K.rr(g, x - w / 2, y - h / 2, w, h, 5); g.fill(); shape(g, 'rgba(255,255,255,.4)', [x - w * .4, y + h * .2], [x - w * .05, y - h * .42], [x + w * .14, y - h * .42], [x - w * .22, y + h * .3]); g.fillStyle = '#fff6e6'; g.fillRect(x - 2, y - h / 2, 4, h); g.fillRect(x - w / 2, y - 2, w, 4); };
  A.house = (g, w, h, wall, roof, r, o = {}) => {
   const rh = o.rh || w * .42; K.shadow(g, 10, 2, w * .66, 15, .34, '#3a2a50');
   g.fillStyle = lin(g, -w / 2, 0, w / 2, 0, [tone(wall, .3), wall, tone(wall, -.16)]); K.rr(g, -w / 2, -h, w, h, 6); g.fill(); g.save(); K.rr(g, -w / 2, -h, w, h, 6); g.clip(); K.texture(g, 'paper', -w / 2, -h, w, h, .8);
   g.fillStyle = 'rgba(120,70,60,.13)'; for (let i = 0; i < w * h / 2600; i++) K.rr(g, -w / 2 + r() * w, -r() * h, 15, 7, 2), g.fill(); g.fillStyle = lin(g, 0, -h, 0, -h + 34, ['rgba(90,40,70,.32)', 'rgba(90,40,70,0)']); g.fillRect(-w / 2, -h, w, 34); g.fillStyle = tone(wall, -.2); g.fillRect(-w / 2, -14, w, 14); g.restore();
   const roofPath = () => { g.beginPath(); if (o.flat) { g.moveTo(-w * .57, -h + 8); g.lineTo(-w * .44, -h - rh); g.lineTo(w * .44, -h - rh); g.lineTo(w * .57, -h + 8); } else { g.moveTo(-w * .6, -h + 10); g.quadraticCurveTo(-w * .2, -h - rh * .55, 0, -h - rh); g.quadraticCurveTo(w * .2, -h - rh * .55, w * .6, -h + 10); } g.closePath(); };
   if (o.chim) { g.fillStyle = '#d98f77'; g.fillRect(w * .2, -h - rh * .92, 22, rh * .7); g.fillStyle = 'rgba(90,30,50,.25)'; g.fillRect(w * .2 + 13, -h - rh * .92, 9, rh * .7); K.block(g, w * .2 - 5, -h - rh * .98, 32, 10, 3, '#f4d9bd', { lip: 2 }); }
   roofPath(); g.fillStyle = lin(g, -w * .4, -h - rh, w * .4, -h, [tone(roof, .3), roof, tone(roof, -.24)]); g.fill(); g.save(); roofPath(); g.clip(); for (let j = 0; j * 15 < rh + 20; j++) for (let i = -8; i < 9; i++) { ink(g, (i + j) % 3 ? 'rgba(80,20,50,.17)' : 'rgba(255,240,210,.3)', 2); g.beginPath(); g.arc(i * 19 + (j % 2) * 9.5, -h - rh + j * 15, 9.5, .1, PI - .1); g.stroke(); } g.restore(); ink(g, alpha(tone(roof, .55), .7), 3); g.beginPath(); if (!o.flat) { g.moveTo(-w * .58, -h + 7); g.quadraticCurveTo(-w * .2, -h - rh * .55, 0, -h - rh + 2); } else { g.moveTo(-w * .55, -h + 6); g.lineTo(-w * .43, -h - rh + 2); g.lineTo(w * .43, -h - rh + 2); } g.stroke();
   const dw = o.dw || w * .24, dx = o.dx || 0; g.fillStyle = '#fff2dc'; K.rr(g, dx - dw / 2 - 6, -h * .33 - 6, dw + 12, h * .33 + 6, dw * .5); g.fill(); g.fillStyle = lin(g, dx - dw / 2, 0, dx + dw / 2, 0, [tone(o.door || '#5fa8a0', .2), tone(o.door || '#5fa8a0', -.18)]); pen(g, [dx - dw / 2, 0], [dx - dw / 2, -h * .33 + dw / 2]); g.arc(dx, -h * .33 + dw / 2, dw / 2, PI, 0); g.lineTo(dx + dw / 2, 0); g.fill(); dot(g, '#ffd76b', dx + dw * .28, -h * .15, 3.4, 3.4);
   if (o.wins) for (const [x, y, a, b] of o.wins) { A.win(g, x, y, a, b); if (o.box) { K.block(g, x - a / 2 - 6, y + b / 2 + 3, a + 12, 11, 3, '#c98d5c', { lip: 2 }); for (let i = 0; i < 6; i++) { K.leaf(g, x - a / 2 + i * a / 5, y + b / 2 + 4, 10, -2.2 + r() * 1.2, '#6cbb5a'); K.flower(g, x - a / 2 + i * a / 5, y + b / 2 - 2 - r() * 4, 6.5, ['#ff8fae', '#ffd05a', '#ffffff'][i % 3], {}); } } }
  };
  A.grassEdge = (g, f, c1, c2, r, step = 6, h = 15) => { for (let x = -4; x < TW + 6; x += step) { ink(g, r() < .5 ? c1 : c2, 2 + r() * 1.8); const y = f(x) + 4, l = h * (.5 + r() * .8), d = (r() - .4) * 11; pen(g, [x, y], [x + d * .2, y - l * .6, x + d, y - l]); g.stroke(); } };
  // 地面の道（みんなが立つ帯）
  A.road = (g, f, w, col, r, o = {}) => {
   const pass = (ww, c, dy = 0) => { ink(g, c, ww); g.lineCap = 'butt'; g.beginPath(); for (let x = -20; x <= TW + 20; x += 16) g.lineTo(x, f(x) + dy); g.stroke(); };
   pass(w + 9, alpha(tone(col, -.4), .45), 5); pass(w, col); pass(w * .62, alpha(tone(col, .4), .55), -w * .06);
   for (let i = 0; i < (o.n || 210); i++) { const x = r() * TW, y = f(x) + (r() - .5) * w * .86, q = 2 + r() * 5.5; dot(g, r() < .55 ? alpha(tone(col, -.28), .55) : alpha(tone(col, .6), .75), x, y, q, q * .5); }
   if (o.tuft) for (let i = 0; i < 340; i++) { const x = r() * TW, d = r() < .5 ? -1 : 1, y = f(x) + d * w * (.47 + r() * .06), l = 7 + r() * 11; ink(g, r() < .5 ? o.tuft : tone(o.tuft, .22), 2.2); pen(g, [x, y + 3], [x + (r() - .5) * 9, y - l]); g.stroke(); }
  };
  A.meadow = (g, r, f, st, tuft, o = {}) => {
   A.band(g, f, 730, 1100, st, alpha(tone(st[0], .6), .8)); g.save(); A.path(g, f, 1100); g.clip(); K.texture(g, 'grass', 0, 720, TW, 390, 1);
   for (let i = 0; i < 46; i++) { const x = r() * TW, y = 770 + r() * 320, a = 60 + r() * 130; g.fillStyle = r() < .5 ? alpha(tone(st[0], .5), .13) : alpha(tone(st[2] || st[1], -.3), .1); A.wrap(g, x, a, () => ell(g, 0, y, a, a * .17)); } g.restore();
   A.grassEdge(g, f, tone(tuft, .3), tuft, r); A.road(g, A.pf(o.rs || 5, 9, 872), o.rw || 92, o.road || '#eed9a4', r, { tuft });
   const cols = o.cols || ['#ffffff', '#ffd357', '#ff9db6', '#bfa8ff']; for (let i = 0; i < (o.n || 120); i++) { const x = r() * TW; let y = 768 + r() * 320; if (abs(y - 872) < 64) y += y < 872 ? -52 : 64; const z = 5 + (y - 760) / 60 + r() * 2; A.wrap(g, x, 14, () => { ink(g, alpha(tuft, .8), 2); pen(g, [0, y + z * 1.7], [0, y]); g.stroke(); K.flower(g, 0, y, z, cols[floor(r() * cols.length)], { rot: r() * 6, n: 5 + floor(r() * 2) }); }); }
  };
  // 手前の草むら
  A.tuft = (g, r, col, n, h, fl) => { for (let i = 0; i < n; i++) { const x = (i / (n - 1) - .5) * 130, l = h * (.55 + r() * .5) * (1 - abs(x) / 180), d = x * .35 + (r() - .5) * 34; shape(g, lin(g, 0, 0, 0, -l, [tone(col, -.3), col, tone(col, .32)]), [x - 5, 6], [x - 3 + d * .2, -l * .6, x + d, -l], [x + 6 + d * .2, -l * .5, x + 6, 6]); } if (fl) for (let i = 0; i < fl.length; i++) { const x = (i - (fl.length - 1) / 2) * 36 + (r() - .5) * 14, y = -h * (.75 + r() * .4); ink(g, tone(col, -.1), 4); pen(g, [x * .7, 4], [x * .8, y * .5, x, y]); g.stroke(); K.flower(g, x, y, 19 + r() * 6, fl[i], { rot: r() * 6 }); } };
  return A;
 }

 /* ================= 土地（景色と、着いたときの大きな歓迎） ================= */
 function lands(K, A, E) {
  const { tone, mix, alpha, clamp, lerp, smooth, easeOut, easeBack, mulberry, glow, shadow } = K, api = K, sfx = K.sfx;
  const wash = (g, r, n, y0, y1, c, a) => { for (let i = 0; i < n; i++) { const x = r() * TW, y = y0 + r() * (y1 - y0), w = 60 + r() * 150; A.wrap(g, x, w, () => { dot(g, alpha(c, a), 0, y, w, w * .16); }); } };
  const arc = (g, x, y, R, w, a, u = 1) => { // 虹の橋。u で左からのびる
   if (a <= .01) return; g.save(); g.globalAlpha *= a; g.lineCap = 'butt'; const C = ['#ff7f8e', '#ffb45e', '#ffe873', '#8fe08a', '#74c8f5', '#a99cf2'];
   for (let i = 0; i < 6; i++) { ink(g, alpha(C[i], .5), w * 1.12); g.beginPath(); g.arc(x, y, R - i * w, PI, PI + PI * u); g.stroke(); } g.restore();
  };
  const spin = (o) => { E.mw.add(o); };

  /* ---- 0 丘の草原 ---- */
 // 紙飛行機の群れ: 輪になって回り、ハートを描いて飛び去る
 const flock = (g, w) => { const out = smooth((w.t - 9) / 2.5); if (w.t > 12) return; for (let i = 0; i < 12; i++) { const at = T => { const q = T - .1 - i * .11, e = smooth(q / 1.8), a = q * 1.7 - i * TAU / 12 * smooth((T - 1.5) / 2.2) * 1, h = smooth((T - 3.6) / 1.6) * (1 - smooth((T - 7) / 1.4)), cx = w.x + 260, cy = 470, R = 210, ex = cos(a) * R * 1.45, ey = sin(a) * R, z = a + PI / 2, hx = 16 * pow(sin(z), 3) * 15, hy = -(13 * cos(z) - 5 * cos(2 * z) - 2 * cos(3 * z) - cos(4 * z)) * 14; return [lerp(cx - 1300 + q * 260, cx + lerp(ex, hx, h), e) + out * 1500, lerp(cy + 300 - q * 90, cy + lerp(ey, hy, h), e) - out * 500]; }; const c = RAIN[i % 7], p = at(w.t), b = at(w.t - .05), th = atan2(b[1] - p[1], p[0] - b[0]); if (w.t < .1 + i * .11) continue; g.lineCap = 'round'; for (let k = 0; k < 2; k++) { g.globalAlpha = .55 - k * .3; ink(g, c, 10 - k * 4); g.beginPath(); for (let j = 0; j < 4; j++) g.lineTo(...at(w.t - .06 - (k * 3 + j) * .08)); g.stroke(); } g.globalAlpha = 1; plane(g, K, { x: p[0], y: p[1], s: .56, lite: 1, th, ph: -.3 + sin(w.t * 3 + i) * .3, hi: tone(c, .42), lo: tone(c, -.16), stripe: '#ffffff' }); } };
  const hill = {
   sky: ['#4aa6ee', '#93d3f8', '#dcf3f6', '#f6fbe6'], sun: [1120, 170, '#fff2b8', 1], haze: '#e4f5f4', cloud: ['#ffffff', '#a9cdee'], L: 9000, S: 1500, midFill: '#7cc46a', nearFill: '#4a9c4c',
   friends: ['bunny', 'sheep', 'fox', 'bear'], comp: ['bird', ['#6fb6f2', '#ffffff', '#ffb45c']], amb: { birds: .7, wind: .45, waves: 0, night: 0 }, sprout: 'flower',
   far(g, r) {
    const m = A.pf(3, 40, 620); for (const [x, y, w, h, c] of [[240, 700, 620, 250, '#a5c9ec'], [690, 700, 520, 190, '#aecfee'], [1180, 700, 700, 290, '#9ec4ea'], [1660, 700, 560, 210, '#a9ccec']]) A.wrap(g, x, w, () => A.peak(g, 0, y, w, h, c, '#f7fcff', r));
    A.haze(g, 480, 720, '#e4f5f4', .85); A.band(g, m, 580, 920, ['#b7dfd8', '#a4d6b4'], 'rgba(255,255,255,.4)'); for (let i = 0; i < 70; i++) { const x = r() * TW, q = 7 + r() * 9; A.wrap(g, x, 30, () => K.ball(g, 0, m(x) + 2 - q * .3, q, mix('#8fcdb0', '#a9dcc6', r()), { shine: 0 })); }
    const n = A.pf(8, 34, 690); A.band(g, n, 640, 920, ['#b5e2a0', '#8fd08a'], 'rgba(255,255,230,.5)'); for (let i = 0; i < 5; i++) { const x0 = 160 + i * 410, c = ['#d9eb96', '#a6da8e', '#f3e39a', '#9ad69a', '#e4ef9f'][i]; A.wrap(g, x0, 240, () => { g.save(); g.beginPath(); for (let k = 0; k <= 20; k++) { const x = -150 + k * 15; g.lineTo(x, n(x0 + x) + 10 + pow((x) / 150, 2) * 16); } for (let k = 20; k >= 0; k--) { const x = -150 + k * 15; g.lineTo(x * 1.15, n(x0 + x) + 78 - pow(x / 150, 2) * 20); } g.closePath(); g.fillStyle = alpha(c, .85); g.fill(); g.clip(); ink(g, 'rgba(70,140,70,.25)', 3); for (let k = 0; k < 24; k++) { pen(g, [-160 + k * 13, n(x0)], [-230 + k * 19, n(x0) + 90]); g.stroke(); } g.restore(); }); }
   },
   mid(g, r, bloom) {
    const a = A.pf(21, 62, 706), b = A.pf(33, 40, 792), C = bloom ? ['#ffd3e0', '#ffe9a0', '#ffffff', '#d7c5ff'] : null;
    A.band(g, a, 620, 980, ['#a5dc78', '#7cc66c', '#6cba66'], 'rgba(250,255,200,.75)'); g.save(); A.path(g, a, 980); g.clip(); K.texture(g, 'grass', 0, 600, TW, 400, .8); wash(g, r, 22, 720, 860, '#e2f7a0', .16);
    g.strokeStyle = '#f0e0ae'; g.lineCap = 'round'; for (const [x, w] of [[420, 1], [1420, -1]]) for (let i = 0; i < 26; i++) { const u = i / 26; g.lineWidth = 5 + u * 13; g.beginPath(); const px = q => x + sin(q * 5.2) * 70 * w * (.3 + q), py = q => a(x) + 4 + q * 150; g.moveTo(px(u), py(u)); g.lineTo(px(u + .05), py(u + .05)); g.stroke(); } g.restore();
    for (const [x, y, s, c] of [[420, 6, .62, '#ff8a78'], [1444, 4, .5, '#5fa9e0'], [1530, 14, .56, '#ffb45c']]) A.wrap(g, x + 46, 90, () => { g.translate(0, a(x + 46) + y + 10); g.scale(s, s); A.house(g, 110, 76, '#fff1d6', c, r, { chim: 1, wins: [[-32, -40, 24, 26], [32, -40, 24, 26]] }); });
    for (let i = 0; i < 26; i++) { const x = r() * TW, s = .4 + r() * .3; A.wrap(g, x, 60, () => (r() < .24 ? A.poplar : A.tree)(g, 0, a(x) + 8 + r() * 24, s, bloom && i % 3 === 0 ? '#ffb3cd' : ['#6fc060', '#58b06a', '#8bcf5e'][i % 3], r)); }
    if (C) for (let i = 0; i < 900; i++) { const x = r() * TW, y = a(x) + 8 + pow(r(), 1.3) * 110; dot(g, C[i % 4], x, y, 2.6 + r() * 1.6, 2 + r()); }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(222,244,240,.34)'; g.fillRect(0, 480, TW, 500); g.restore();
    A.band(g, b, 750, 980, ['#93d468', '#6cbd5e'], 'rgba(250,255,200,.7)'); g.save(); A.path(g, b, 980); g.clip(); K.texture(g, 'grass', 0, 740, TW, 240, 1); g.restore();
    for (let i = 0; i < 9; i++) { const x = 90 + i * 226 + r() * 60; A.wrap(g, x, 40, () => { g.translate(0, b(x) + 10 + r() * 14); const z = .8 + r() * .25, f = r() < .5 ? -1 : 1; g.scale(z * f, z); shadow(g, 2, 3, 26, 6, .3, '#1f4a3a'); g.fillStyle = '#6b5a66'; g.fillRect(-10, -7, 4, 9); g.fillRect(8, -7, 4, 9); for (const [u, v, q] of [[-12, -14, 9], [-3, -19, 10], [8, -17, 10], [14, -12, 8], [0, -11, 11]]) K.ball(g, u, v, q, '#fffaf0', { shine: 0 }); dot(g, '#6b5a66', -20, -17, 6, 5, .5); }); }
    for (let i = 0; i < 6; i++) { const x = 150 + i * 340 + r() * 90; A.wrap(g, x, 120, () => (i % 3 === 2 ? A.poplar : A.tree)(g, 0, b(x) + 12, .72 + r() * .2, bloom ? '#ffb7d0' : ['#58b45c', '#7cc957', '#4faa66'][i % 3], r)); }
    if (C) for (let i = 0; i < 700; i++) { const x = r() * TW, y = b(x) + 6 + r() * 120; K.flower(g, x, y, 4 + r() * 4, C[i % 4], {}); }
   },
   mid2(g, r) { this.mid(g, r, true); },
   near(g, r) { A.meadow(g, r, A.pf(41, 9, 750), ['#a8dd6c', '#7cc85a', '#4d9f4c'], '#5cab4a', { rs: 5 }); },
   spr: {
    tree: [230, 260, (g, r) => A.tree(g, 115, 240, 1.22, '#62b856', r)], tree2: [230, 260, (g, r) => A.tree(g, 115, 240, 1.18, '#8ccb55', r)], pop: [120, 290, (g, r) => A.poplar(g, 60, 272, 1.32, '#5fb26a', r)],
    fence: [230, 90, g => { for (const y of [-52, -28]) K.block(g, 8, 78 + y, 214, 12, 5, '#e2b27c', { lip: 3 }); for (let i = 0; i < 5; i++) { shadow(g, 32 + i * 42, 79, 16, 4, .3, '#1f4a3a'); K.block(g, 23 + i * 42, 10, 17, 68, 6, '#efc48e', { lip: 3 }); } }],
    bush: [190, 110, (g, r) => { shadow(g, 98, 94, 80, 12, .3, '#1f4a3a'); A.crown(g, [[40, 66, 28], [80, 50, 36], [120, 54, 34], [152, 70, 24], [96, 74, 26]], '#6fc05c', r); for (let i = 0; i < 13; i++) K.flower(g, 26 + r() * 138, 34 + r() * 48, 9 + r() * 4, ['#ff9db6', '#ffffff', '#ffe27a'][i % 3], { rot: r() * 6 }); }],
    hay: [130, 100, (g, r) => { shadow(g, 68, 86, 62, 10, .32, '#1f4a3a'); g.fillStyle = lin(g, 10, 20, 110, 88, ['#ffe9a0', '#f0c463', '#cf9640']); K.rr(g, 14, 20, 100, 66, 30); g.fill(); ink(g, 'rgba(160,100,30,.45)', 2.4); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(46, 53, 5 + i * 6, 0, TAU); g.stroke(); } for (let i = 0; i < 26; i++) { ink(g, r() < .5 ? 'rgba(255,245,190,.8)' : 'rgba(170,110,40,.4)', 1.6); const x = 24 + r() * 86, y = 24 + r() * 56; pen(g, [x, y], [x + 12, y + (r() - .5) * 6]); g.stroke(); } }],
    fg1: [190, 160, (g, r) => { g.translate(95, 150); A.tuft(g, r, '#4fa24a', 17, 104, ['#ffffff', '#ffd357']); }], fg2: [190, 160, (g, r) => { g.translate(95, 150); A.tuft(g, r, '#5cb04e', 15, 92, ['#ff9db6', '#ffffff', '#bfa8ff']); }],
   },
   props(add, r) { for (let x = 60, i = 0; x < 9600; i++) { if (abs(x - 700) > 210 && abs(x - 1500) > 210) add(['tree', 'fence', 'bush', 'pop', 'fence', 'tree2', 'hay', 'bush'][i % 8], x, 772 + r() * 14, .92 + r() * .2); x += 210 + r() * 210; } },
   fg: { s: ['fg1', 'fg2'], gap: 205, y: 1068, par: 1.25 },
   sky2(g) { // とおくの凧
    for (let i = 0; i < 3; i++) { const u = E.t * .5 + i * 2.1, x = mod(420 + i * 560 - E.cam.x * .13, 1960) - 260 + sin(u) * 26, y = 250 + i * 74 - (i % 2) * 90 + sin(u * 1.7) * 18, a = .5 + sin(u * 1.3) * .14, c = ['#ff7d72', '#ffc53d', '#8a7df0'][i], s = 1 - i * .12;
     ink(g, 'rgba(255,255,255,.6)', 1.6); pen(g, [x, y], [x - 60, y + 190, x - 150, 700]); g.stroke(); g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
     ink(g, c, 3); g.beginPath(); g.moveTo(0, 44); for (let k = 1; k < 7; k++) g.lineTo(sin(u * 4 - k) * 8, 44 + k * 14); g.stroke(); for (let k = 2; k < 7; k += 2) { dot(g, k % 4 ? '#ffffff' : c, sin(u * 4 - k) * 8, 44 + k * 14, 7, 4, .5); }
     shape(g, tone(c, .25), [0, -40], [-30, 0], [0, 46]); shape(g, tone(c, -.08), [0, -40], [30, 0], [0, 46]); dot(g, 'rgba(255,255,255,.75)', 0, -4, 9, 9); g.restore(); }
   },
   // 旅から帰った丘: 花の波が広がり、出会ったみんなが順にとびはねる
   show: {
    reveal: 760, up(w, dt) { if (w.every(.16, dt, 5)) { const x = w.x + (E.rand() - .3) * 1100; spin({ x, y: 720 + E.rand() * 200, vx: 30, vy: -170 - E.rand() * 120, g: 60, r: 12, kind: 'petal', color: E.pick(['#ffb7d0', '#ffe27a', '#ffffff', '#cdb8ff']), life: 3, sway: 60, spin: 2, rot: E.rand() * 6 }); } if (w.every(.4, dt, 6)) sfx.note('marimba', [0, 2, 3, 5, 7, 5, 3, 2][w.n++ % 8], { vol: .12 }); },
    back(g, w) { E.met.forEach((k, i) => { if (k === E.host) return; const x = w.x + [-350, 160, 300, 440, 580, 720, 860, -490][i], a = easeBack(clamp((w.t - .2 - i * .12) / .4, 0, 1)); if (a <= 0) return; const j = abs(sin(w.t * 5 - i * .7)) * 34 * max(.18, 1 - w.t / 9); shadow(g, x, 802, 40, 9, .3, '#1f4a3a'); K.friend(g, k, { x, y: 800 - j + (1 - a) * 80, s: 1.05 * max(.01, a), joy: w.t < 9 ? 1 : .4, t: E.t + i, lookX: (E.pl.x - x) / 300, lookY: (E.pl.y - 730) / 300, blink: mod(E.t + i * .7, 3.9) < .12 }); }); },
    sky(g, w) { arc(g, 760, 760, 560, 24, .75 * smooth(w.t / 1.2), smooth(w.t / 1.6)); },
    front: flock,
   },
  };

  /* ---- 1 菜の花畑: 着いた所から、つぼみが波になっていっせいに咲く ---- */
  const plant = (bloom, seed) => (g) => {
   const r = mulberry(seed); g.lineCap = 'round'; const top = [];
   for (let i = 0; i < 4; i++) { const x = 48 + (i - 1.5) * 15 + (r() - .5) * 6, y = 34 + abs(i - 1.5) * 12 + r() * 8; ink(g, lin(g, 0, 150, 0, 30, ['#3f8f45', '#7cc55a']), 4); pen(g, [48, 154], [48 + (x - 48) * .2, 90, x, y]); g.stroke(); top.push([x, y]); }
   for (let i = 0; i < 6; i++) K.leaf(g, 48, 142 - i * 15, 34 - i * 3, i % 2 ? -.5 - r() * .3 : PI + .5 + r() * .3, i % 2 ? '#6cbb52' : '#58a84c', .3);
   for (const [x, y] of top) for (let i = 0; i < (bloom ? 13 : 9); i++) { const a = r() * TAU, d = sqrt(r()) * (bloom ? 16 : 9), px = x + cos(a) * d, py = y + sin(a) * d * .8 - 2; if (bloom) { const c = ['#ffd21f', '#ffe14a', '#ffc60a'][i % 3]; g.fillStyle = tone(c, -.12); for (let k = 0; k < 4; k++) ell(g, px + cos(k * 1.57 + a) * 4, py + 1 + sin(k * 1.57 + a) * 4, 4.2, 3.6); g.fillStyle = c; for (let k = 0; k < 4; k++) ell(g, px + cos(k * 1.57 + a) * 3.8, py + sin(k * 1.57 + a) * 3.8, 3.8, 3.4); dot(g, '#fff6b0', px - 1, py - 1, 1.8, 1.8); } else { dot(g, ['#8fce58', '#a8dc62', '#d7e25c'][i % 3], px, py, 3.4, 4.4); } }
  };
  const hash = (i, j) => { const v = sin(i * 127.1 + j * 311.7) * 43758.5453; return v - floor(v); };
  // 植物の列: w があれば着いた所から波が広がって咲く
  const rows = (g, w, list, pick) => {
   const [x0, x1] = E.span(120), p = E.pl, near = E.air ? clamp(1 - (GL - p.y) / 420, 0, 1) : 0;
   for (const [y, sc, gap, j] of list) for (let i = floor(x0 / gap); i * gap < x1; i++) {
    const h = hash(i, j), x = i * gap + (h - .5) * gap * .7, d = w ? hypot(x - w.x, (y - GL) * 1.4) : 0, q = w ? w.t - .15 - d / 820 : -1, b = clamp(q / .32, 0, 1), dx = x - p.x + 60;
    const wave = q > 0 ? sin(q * 8.5) * exp(-q * 1.5) : 0, sway = sin(E.t * 1.5 + x * .012 + j) * .06 + wave * .34 + near * exp(-dx * dx / 26000) * .5;
    const pop = b <= 0 ? .82 : lerp(.82, 1, easeBack(b)) + wave * .1; E.put(g, pick(b, h), x, y - max(0, wave) * 16 * sc, sc * pop * (.9 + h * .2), sway);
   }
  };
  const sakura = (g, x, y, s, r) => { g.save(); g.translate(x, y); g.scale(s, s); shadow(g, 6, 0, 74, 12, .3, '#3f3a5a'); g.strokeStyle = lin(g, -20, 0, 20, 0, ['#a8745e', '#6f4640']); g.lineCap = 'round'; for (const [a, b, c, d, e] of [[0, 0, -6, -90, 20], [-3, -60, -58, -118, 11], [0, -70, 56, -126, 11], [-4, -84, 4, -150, 10]]) { g.lineWidth = e; pen(g, [a, b], [(a + c) / 2 + 4, b + (d - b) * .4, c, d]); g.stroke(); }
   A.crown(g, [[-74, -112, 32], [74, -118, 33], [-46, -142, 38], [48, -148, 38], [0, -170, 40], [-16, -122, 36], [26, -120, 34], [-84, -140, 20], [88, -144, 18]], '#ffc2d6', r, 26, 1.1); for (let i = 0; i < 70; i++) { const a = r() * TAU, d = sqrt(r()); g.globalAlpha = .9; K.flower(g, cos(a) * d * 92, -138 + sin(a) * d * 48, 5 + r() * 3, r() < .5 ? '#ffffff' : '#ffaeca', { core: '#ff7fa6' }); } g.restore(); };
  const nano = {
   sky: ['#6bb8f3', '#b4e0fa', '#ffeef0', '#fff6dd'], sun: [1060, 200, '#fff0c0', 1], cloud: ['#ffffff', '#c3cdf0'], L: 6100, S: 1500, midFill: '#7ec05e', nearFill: '#4c9a48',
   friends: ['mouse', 'pig', 'bunny'], comp: ['fly', ['#ffffff', '#ffe04a', '#bfe3ff']], amb: { birds: .8, wind: .35, waves: 0, night: 0 }, sprout: 'flower',
   far(g, r) { A.wrap(g, 1240, 900, () => { A.peak(g, 0, 760, 1500, 340, '#9db4e6', '#ffffff', r); }); A.haze(g, 480, 740, '#ffeef0', .9); const m = A.pf(13, 34, 640); A.band(g, m, 600, 920, ['#c9c6ec', '#d6d9e6'], 'rgba(255,255,255,.5)'); const n = A.pf(18, 26, 694); A.band(g, n, 660, 920, ['#cfe6b4', '#a8d894'], 'rgba(255,255,240,.6)'); for (let i = 0; i < 120; i++) { const x = r() * TW, q = 8 + r() * 11; A.wrap(g, x, 30, () => K.ball(g, 0, n(x) + 4 - q * .4 + r() * 10, q, mix('#ffc4d8', '#f7b1cc', r()), { shine: 0 })); } },
   mid(g, r, bloom) {
    const a = A.pf(24, 40, 730), b = A.pf(37, 26, 800); A.band(g, a, 680, 980, bloom ? ['#ffe75c', '#f2cf3c', '#9fcb58'] : ['#b9dd78', '#8fca66', '#77bb5e'], 'rgba(255,255,200,.8)'); g.save(); A.path(g, a, 980); g.clip(); K.texture(g, 'grass', 0, 660, TW, 320, 1);
    for (let k = 0; k < 9; k++) { ink(g, bloom ? 'rgba(110,160,50,.4)' : 'rgba(60,130,60,.26)', 3 + k); g.beginPath(); for (let x = 0; x <= TW; x += 16) g.lineTo(x, a(x) + 14 + k * k * 1.9 + k * 6); g.stroke(); } if (bloom) for (let i = 0; i < 2600; i++) { const x = r() * TW, y = a(x) + 4 + r() * 130; dot(g, ['#ffdc2e', '#fff08a', '#ffcf14'][i % 3], x, y, 2.4 + r() * 2.4, 1.8 + r() * 1.6); } g.restore();
    for (let i = 0; i < 15; i++) { const x = 40 + i * 137 + r() * 60; A.wrap(g, x, 80, () => sakura(g, 0, a(x) + 14 + r() * 8, .42 + r() * .12, r)); }
    A.band(g, b, 770, 980, bloom ? ['#ffe04a', '#e6c83e', '#86c058'] : ['#a5d86c', '#74bd5a'], 'rgba(255,255,210,.8)'); g.save(); A.path(g, b, 980); g.clip(); K.texture(g, 'grass', 0, 760, TW, 220, 1); if (bloom) for (let i = 0; i < 2600; i++) { const x = r() * TW, y = b(x) + 4 + r() * 90; dot(g, ['#ffd21f', '#fff08a', '#ffc60a'][i % 3], x, y, 3 + r() * 3, 2.4 + r() * 2); } g.restore();
   },
   mid2(g, r) { this.mid(g, r, true); },
   near(g, r) { A.meadow(g, r, A.pf(44, 7, 752), ['#9ed468', '#74c057', '#4c9a48'], '#58a648', { rs: 6, road: '#ecd7ae', n: 60, cols: ['#ffffff', '#ffe27a'] }); },
   spr: { bud2: [150, 170, g => { plant(0, 3)(g); g.translate(52, 5); plant(0, 7)(g); }, 14], b12: [150, 170, g => { plant(1, 5)(g); g.translate(52, 5); plant(1, 13)(g); }, 14], b22: [150, 170, g => { plant(1, 9)(g); g.translate(52, -3); plant(1, 21)(g); }, 14], bud: [96, 170, plant(0, 3), 14], b1: [96, 170, plant(1, 5), 14], b2: [96, 170, plant(1, 9), 14], sakura: [300, 300, (g, r) => sakura(g, 146, 280, 1.24, r)], fg1: [190, 160, (g, r) => { g.translate(95, 150); A.tuft(g, r, '#58a84c', 13, 82); }] },
   props(add, r) { for (let x = 260; x < 6600;) { if (abs(x - 1500) > 230) add('sakura', x, 772, .95 + r() * .25); x += 520 + r() * 380; } },
   fg: { s: ['fg1'], gap: 420, y: 1080, par: 1.25 },
   back(g, w) { const S = E.land.spr; rows(g, w, [[768, .46, 58, 1], [792, .5, 64, 2], [815, .5, 66, 6], [837, .5, 68, 7]], (b, h) => b < .3 ? S.bud2 : h < .5 ? S.b12 : S.b22); },
   front(g, w) { const S = E.land.spr; rows(g, w, [[1006, .84, 60, 3], [1050, 1.02, 72, 4], [1104, 1.26, 90, 5]], (b, h) => b < .3 ? S.bud : h < .5 ? S.b2 : S.b1); },
   show: {
    reveal: 820, up(w, dt) {
     if (w.t < 1.7 && w.every(.07, dt, 1.7)) for (const d of [-1, 1]) { const x = w.x + d * w.t * 820; spin({ x, y: 800 + E.rand() * 200, vx: d * 130, vy: -330 - E.rand() * 240, g: 190, drag: .7, r: 9 + E.rand() * 6, kind: 'petal', color: E.pick(['#ffdf3a', '#fff3a0', '#ffc2d6', '#ffffff']), life: 2.8, sway: 70, spin: 3, rot: E.rand() * 6 }); }
     if (w.every(.13, dt, 6)) { spin({ x: w.x + (E.rand() - .3) * 1200, y: 420 + E.rand() * 120, vx: 40, vy: 60, r: 9, kind: 'petal', color: '#ffc2d6', life: 5, sway: 80, spin: 2, rot: E.rand() * 6, drag: .1 }); }
     if (w.every(.12, dt, 1.4)) { sfx.note('musicbox', [0, 1, 2, 3, 5, 6, 7, 8, 10, 12, 13, 15][w.n++ % 12], { vol: .11 }); }
    },
    sky(g, w) { const a = smooth(w.t / .8) * (.55 + .45 * exp(-max(0, w.t - 4) * .3)); E.rays(g, 1060, 200, 900, '#fff3b0', a * .5); },
    front(g, w) { // 花びらの川が、宙返りしながら空へのぼる
     for (let i = 0; i < 72; i++) { const u = (w.t - .5) * .3 - i * .0072; if (u <= 0 || u >= 1) continue; const f = TAU * smooth((u - .28) / .46), h = hash(i, 4), a = sin(u * PI), x = w.x - 640 + 2000 * u + sin(f) * 215 + (h - .5) * 60, y = 640 - 200 * smooth(u * 1.6) + (cos(f) - 1) * 175 + (hash(i, 5) - .5) * 60; g.globalAlpha = min(1, a * 3); dot(g, ['#ffb3cb', '#ffe04a', '#ffffff', '#ff96b8'][i % 4], x, y, 9 + h * 6, (5 + h * 3) * (.4 + .6 * abs(sin(w.t * 5 + i))), w.t * 2 + i); } g.globalAlpha = 1;
     for (let i = 0; i < 9; i++) { const q = w.t - .5 - i * .16; if (q < 0) continue; const a = i * 2.4, R = 60 + easeOut(q / 2.4) * (200 + i * 34), x = w.x + 200 + cos(a + q * .7) * R * 1.35, y = 610 + sin(a * 1.3 + q * .9) * R * .55 - easeOut(q / 3) * 60; E.fly(g, x, y, .9 + (i % 3) * .22, ['#ffffff', '#ffe04a', '#ffb0cc', '#a9dcff'][i % 4], q * 12 + i, sin(q * 2 + i) * .4, clamp(q * 3, 0, 1) * clamp((13 - w.t) / 2, 0, 1)); } },
   },
  };

  /* ---- 2 町: 家がつぎつぎにはずんで、窓に明かりがともり、動物が顔を出す ---- */
  const HS = [['h1', 210, 250, '#ffe3cf', '#f2796b', { chim: 1, door: '#5fa8a0', wins: [[-62, -96, 38, 48], [62, -96, 38, 48]] }], ['h2', 180, 300, '#cfe8f7', '#5b8fd6', { rh: 120, door: '#ef9a5c', wins: [[-50, -112, 34, 44], [50, -112, 34, 44]] }], ['h3', 230, 220, '#fff0b8', '#ef9d4e', { flat: 1, rh: 74, door: '#7a86d8', dx: -44, wins: [[60, -62, 60, 52]] }], ['h4', 190, 280, '#ffd3de', '#a57bd0', { rh: 104, chim: 1, door: '#5fae7a', wins: [[-54, -104, 36, 44], [54, -104, 36, 44]] }], ['h5', 220, 260, '#d5f0d2', '#3fa58f', { flat: 1, rh: 82, door: '#e0706e', wins: [[-64, -92, 40, 48], [64, -92, 40, 48]] }]];
  const popY = h => -h + 62; // 顔を出す窓の高さ
  const houseSpr = {}; for (const [k, w, h, c, roof, o] of HS) houseSpr[k] = [w * 1.34, h + (o.rh || w * .42) + 60, (g, r) => { g.translate(w * .67, h + (o.rh || w * .42) + 36); A.house(g, w, h, c, roof, r, { ...o, box: 1 }); A.win(g, 0, popY(h), 84, 74); K.block(g, -52, popY(h) + 40, 104, 13, 4, '#fff1d8', { lip: 3 }); }, 24];
  const town = {
   sky: ['#5db4ec', '#a9dcf5', '#fdeccf', '#ffe3c4'], sun: [1090, 190, '#ffe9b0', 1], cloud: ['#ffffff', '#cbc6e8'], L: 7600, S: 1500, midFill: '#93cd86', nearFill: '#d8a988',
   friends: ['cat', 'panda', 'elephant'], comp: ['bird', ['#ffffff', '#c9d8f5', '#ffe0e8']], amb: { birds: .5, wind: .25, waves: 0, night: 0 }, sprout: 'flower', dust: '#ffeede', dabs: ['#ffd9a0', '#ffffff', '#ffb7c6'],
   far(g, r) {
    const m = A.pf(5, 30, 640); A.band(g, m, 600, 920, ['#c4ddf0', '#d9e9ea'], 'rgba(255,255,255,.5)'); const C = ['#e9c9d8', '#cfd8f0', '#f3dcc4', '#d3e6dc', '#e2d0ec'];
    for (let i = 0; i < 74; i++) { const x = r() * TW, w = 26 + r() * 34, h = 40 + r() * 70, y = m(x) + 40, c = C[i % 5]; A.wrap(g, x, 90, () => { g.fillStyle = lin(g, -w / 2, 0, w / 2, 0, [tone(c, .3), tone(c, -.08)]); g.fillRect(-w / 2, y - h, w, h + 30); shape(g, tone(mix(c, ['#e88f86', '#7fa2d8', '#e8b070'][i % 3], .6), .1), [-w * .62, y - h + 2], [0, y - h - w * .7], [w * .62, y - h + 2]); g.fillStyle = 'rgba(255,248,214,.85)'; for (let a = 0; a < 3; a++) for (let b = -1; b < 2; b += 2) g.fillRect(b * w * .22 - 3, y - h + 12 + a * 18, 6, 9); }); }
    for (const [x, s] of [[520, 1], [1560, .86]]) A.wrap(g, x, 200, () => { g.translate(0, 700); g.scale(s, s); for (const [u, w, h, c] of [[-70, 44, 170, '#dfd3ea'], [70, 44, 150, '#d6cde6'], [0, 84, 130, '#ece2f2'], [-22, 36, 230, '#e6daf0'], [30, 30, 196, '#dccfe8']]) { g.fillStyle = lin(g, u - w / 2, 0, u + w / 2, 0, [tone(c, .5), tone(c, -.1)]); g.fillRect(u - w / 2, -h, w, h); shape(g, '#9fa6dc', [u - w * .66, -h + 2], [u, -h - w * 1.3], [u + w * .66, -h + 2]); g.fillStyle = '#fff3c4'; K.rr(g, u - 5, -h + 18, 10, 18, 5); g.fill(); } });
    A.haze(g, 520, 760, '#fdeccf', .75);
   },
   mid(g, r) {
    const a = A.pf(26, 40, 760), b = A.pf(39, 18, 832), W = ['#ffe9d6', '#fff3c8', '#d9ecf8', '#ffdbe4', '#def2d8', '#f0e2fa'], RF = ['#f08b7c', '#6f9ede', '#f0a860', '#b08ad6', '#5cb39c', '#ea7f98'];
    A.band(g, a, 700, 980, ['#b6dc96', '#94ca86'], 'rgba(255,255,220,.7)'); for (let i = 0; i < 17; i++) { const x = 40 + i * 122 + r() * 34, s = .5 + r() * .12, w = 120 + r() * 40, h = 110 + r() * 70; A.wrap(g, x, 130, () => { g.translate(0, a(x) + 26); if (i % 4 === 3) return A.tree(g, 0, 0, .74, '#7cc070', r); g.scale(s * 1.2, s * 1.2); A.house(g, w, h, W[i % 6], RF[(i * 5) % 6], r, { flat: i % 3 === 0, chim: i % 2, wins: [[-w * .27, -h * .66, 26, 30], [w * .27, -h * .66, 26, 30]] }); }); }
    g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,240,222,.36)'; g.fillRect(0, 480, TW, 500); g.restore();
    A.band(g, b, 800, 980, ['#9ed68a', '#7fc276'], 'rgba(255,255,220,.8)'); for (let i = 0; i < 40; i++) { const x = r() * TW; A.wrap(g, x, 50, () => K.ball(g, 0, b(x) + 6, 18 + r() * 14, ['#7cc070', '#93cf78', '#68b06a'][i % 3], { shine: 0 })); }
   },
   near(g, r) { // 石だたみ
    g.fillStyle = lin(g, 0, 756, 0, 1100, ['#f6dcc0', '#ecc2a2', '#cf9a80']); g.fillRect(0, 758, TW, 345); const C = ['#f9e3c8', '#f3d2b4', '#eec4a8', '#f6dcd0', '#e9c0b0', '#fbead6']; let y = 772; for (let j = 0; y < 1100; j++) { const h = 13 + j * 2.7, w = h * 2.3, n = round(TW / w), ww = TW / n; for (let i = 0; i < n; i++) { const x = i * ww + (j % 2) * ww / 2, c = C[floor(r() * 6)]; A.wrap(g, x, ww, () => { g.fillStyle = 'rgba(140,80,80,.32)'; K.rr(g, 2, y + 3, ww - 4, h - 3, h * .32); g.fill(); g.fillStyle = lin(g, 0, y, 0, y + h, [tone(c, .4), c, tone(c, -.1)]); K.rr(g, 2, y + 1, ww - 4, h - 4, h * .32); g.fill(); }); } y += h; }
    K.texture(g, 'stone', 0, 758, TW, 345, .8); K.texture(g, 'sand', 0, 758, TW, 345, .22); for (let x = 0; x < TW; x += 64) K.block(g, x + 1, 748, 62, 21, 6, x % 128 ? '#f7e6d0' : '#efd7c4', { lip: 4 }); g.fillStyle = lin(g, 0, 770, 0, 800, ['rgba(130,70,80,.28)', 'rgba(130,70,80,0)']); g.fillRect(0, 773, TW, 30);
   },
   spr: { ...houseSpr,
    lamp: [90, 270, g => { shadow(g, 48, 252, 30, 7, .32); g.fillStyle = lin(g, 36, 0, 54, 0, ['#8fa3d8', '#5a6aa8', '#3f4c86']); g.fillRect(41, 70, 8, 180); K.rr(g, 32, 232, 26, 20, 5); g.fill(); K.glow(g, 45, 44, 44, '#fff0a8', .9, false); g.fillStyle = lin(g, 20, 0, 70, 0, ['#fffbe0', '#ffe28a']); K.rr(g, 27, 22, 36, 46, 12); g.fill(); g.fillStyle = '#5a6aa8'; K.rr(g, 21, 14, 48, 11, 5); g.fill(); g.fillRect(27, 66, 36, 6); }],
    cart: [210, 200, (g, r) => { shadow(g, 108, 182, 84, 11, .3); for (let i = 0; i < 26; i++) { const x = 34 + (i % 9) * 18, y = 82 - floor(i / 9) * 17 - r() * 6; K.leaf(g, x, y + 14, 20, -1.6 + (r() - .5), '#6cbb5a'); K.flower(g, x, y, 13, ['#ff7fa0', '#ffd24a', '#ffffff', '#b98cf0', '#ff9d5c'][i % 5], { rot: r() * 6 }); } K.block(g, 18, 90, 176, 52, 8, '#79c4e0'); g.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { K.rr(g, 30 + i * 34, 98, 16, 36, 4); g.globalAlpha = .45; g.fill(); g.globalAlpha = 1; } for (const x of [54, 156]) { K.ball(g, x, 158, 25, '#d99060', { shine: 0 }); dot(g, '#ffe9c8', x, 158, 17, 17); ink(g, '#c98050', 4); for (let i = 0; i < 4; i++) { pen(g, [x - cos(i * .785) * 17, 158 - sin(i * .785) * 17], [x + cos(i * .785) * 17, 158 + sin(i * .785) * 17]); g.stroke(); } dot(g, '#c98050', x, 158, 5, 5); } }],
    ptree: [180, 260, (g, r) => { A.tree(g, 88, 214, 1.02, '#7ac463', r, '#b07a50'); K.block(g, 50, 196, 78, 46, 8, '#f08b7c'); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(56, 210, 66, 7); }],
    fg1: [230, 130, (g, r) => { K.block(g, 14, 64, 202, 60, 10, '#fff1dc'); for (let i = 0; i < 20; i++) { const x = 28 + i * 9.2; K.leaf(g, x, 66, 34, -1.57 + (r() - .5) * 1.6, i % 2 ? '#58a84c' : '#79c25c'); } for (let i = 0; i < 9; i++) K.flower(g, 30 + i * 21, 38 + r() * 20, 17, ['#ff7f9c', '#ffffff', '#ffd24a'][i % 3], { rot: r() * 6 }); }, 6],
   },
   props(add, r) { for (let x = 120, i = 0; x < 8300; i++) { const h = i % 5; add(HS[(i * 2) % 5][0], x, 770, 1 + r() * .12); add(['lamp', 'cart', 'ptree', 'lamp'][i % 4], x + 178, 784, 1); x += 330 + r() * 36; if (i === 3) x = max(x, 1330); } },
   fg: { s: ['fg1'], gap: 560, y: 1082, par: 1.2 },
   show: {
    up(w, dt) { let i = 0; for (const p of E.land.props) { if (p.s[0] !== 'h') continue; const d = p.x - w.x; if (abs(d) > 1500) continue; const q = w.t - .25 - abs(d) / 620, z = q > 0 ? exp(-q * .34) : 0, k = sin(q * 7.4); if (q > 0 && !p.on) { p.on = 1; p.kind = ['mouse', 'bunny', 'frog', 'panda', 'penguin', 'bear'][w.n % 6]; sfx.note('marimba', [0, 2, 3, 5, 7, 8, 10][w.n % 7], { vol: .17 }); sfx.fx('pop', { deg: w.n % 5, vol: .6 }); w.n++; for (let j = 0; j < 4; j++) spin({ x: p.x + (E.rand() - .5) * 90, y: p.y - 420 * p.sc, vx: (E.rand() - .5) * 160, vy: -160 - E.rand() * 90, r: 15, kind: j % 2 ? 'heart' : 'star', color: ['#ff7fa0', '#ffd24a', '#7cc6ff', '#a98cf0'][j], life: 1.8, drag: .8, spin: 2 }); } p.dy = q > 0 ? -max(0, k) * 44 * z : 0; p.sq = q > 0 ? (k > 0 ? k * .05 : k * .09) * z : 0; i++; } if (w.every(.32, dt, 5)) sfx.note(w.n++ % 2 ? 'wood' : 'bass', [0, 3, 1, 4][floor(w.t / .32) % 4], { vol: .11 }); },
    back(g, w) {
     const [x0, x1] = E.span(260); for (const p of E.land.props) { if (!p.on || p.x < x0 || p.x > x1) continue; const h = HS.find(q => q[0] === p.s)[2], q = w.t - .25 - abs(p.x - w.x) / 620, u = easeBack(clamp(q / .35, 0, 1)); g.save(); g.translate(p.x, p.y + (p.dy || 0)); g.scale(p.sc * (1 - (p.sq || 0) * .5), p.sc * (1 + (p.sq || 0))); const y = popY(h); g.save(); K.rr(g, -42, y - 37, 84, 76, 5); g.fillStyle = lin(g, 0, y - 37, 0, y + 39, ['#ffd98a', '#ff9f5c']); g.fill(); g.clip(); K.friend(g, p.kind, { x: sin(w.t * 2 + p.x) * 4, y: y + 96 - u * 34 + sin(w.t * 5 + p.x) * 3, s: .82, joy: 1, t: E.t + p.x }); g.restore(); K.block(g, -52, y + 40, 104, 13, 4, '#fff1d8', { lip: 3 }); g.restore(); }
     // 三角の旗のひも
     const D = easeBack(clamp((w.t - .5) / .9, 0, 1)); if (D > 0) for (let k = -2; k < 5; k++) { const a = w.x - 60 + k * 330, b = a + 330, y = 366 - (1 - D) * 420 + (k % 2) * 16, sag = 74 + sin(E.t * 1.6 + k) * 8, at = u => [a + (b - a) * u, y + sin(u * PI) * sag]; ink(g, '#ffffff', 3.5); g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(...at(i / 10)); g.stroke(); for (let i = 0; i < 7; i++) { const [px, py] = at((i + .5) / 7), s = sin(E.t * 3 + i + k) * 7; shape(g, ['#ff7f7a', '#ffc94a', '#6fcf8a', '#62b6f0', '#b48cf0'][mod(i + k * 7, 5)], [px - 17, py], [px + 17, py], [px + s, py + 42]); shape(g, 'rgba(255,255,255,.28)', [px - 17, py], [px, py], [px + s, py + 42]); } }
    },
    sky(g, w) { E.rays(g, 1090, 190, 900, '#fff0b8', .45 * smooth(w.t)); },
   },
  };

  /* ---- 3 湖: 水の花がひらき、魚がアーチをえがき、虹がかかる ---- */
  const lily = (o) => (g, r) => { const X = 85, Y = o ? 84 : 78; shadow(g, X, 92, 74, 12, .22, '#1a4a78'); dot(g, lin(g, 20, 70, 140, 100, ['#8fdc84', '#4fae6a']), X, 88, 70, 15); ink(g, 'rgba(230,255,200,.6)', 2); for (let i = 0; i < 9; i++) { const a = i * .7; pen(g, [X, 88], [X + cos(a) * 62, 88 + sin(a) * 13]); g.stroke(); }
   if (!o) { shape(g, lin(g, 0, 40, 0, 84, ['#ff9dc0', '#ffd0e0']), [X, 36], [X - 26, 64, X, 84], [X + 26, 64, X, 36]); dot(g, 'rgba(255,255,255,.4)', X - 6, 62, 4, 14, .15); return; }
   for (const [n, len, w, c] of [[9, 62, 15, '#ff8fb6'], [7, 50, 14, '#ffb0cc'], [5, 36, 12, '#ffd3e2']]) for (let i = 0; i < n; i++) { const a = -PI * (.06 + .88 * i / (n - 1)); g.save(); g.translate(X, Y); g.rotate(a); shape(g, lin(g, 0, 0, len, 0, [tone(c, .5), c]), [0, 0], [len * .5, -w * 1.2, len, 0], [len * .5, w * 1.2, 0, 0]); g.restore(); } dot(g, '#ffd84a', X, Y - 6, 13, 8); };
  const sea = (g, r, y0, y1, C, n = 260) => { g.fillStyle = lin(g, 0, y0, 0, y1, C); g.fillRect(0, y0, TW, y1 - y0); for (let i = 0; i < n; i++) { const x = r() * TW, u = pow(r(), 1.3), y = y0 + 4 + u * (y1 - y0), w = 14 + u * 60 + r() * 20; ink(g, r() < .6 ? `rgba(255,255,255,${.14 + r() * .32})` : 'rgba(20,70,140,.13)', 1.5 + u * 3); g.lineCap = 'round'; A.wrap(g, x, w, () => { pen(g, [-w / 2, y], [-w / 4, y - 3 - u * 4, 0, y], [w / 4, y + 3 + u * 4, w / 2, y]); g.stroke(); }); } };
  const boat = (g, x, y, s, c) => { g.save(); g.translate(x, y); g.scale(s, s); dot(g, 'rgba(255,255,255,.5)', 0, 8, 44, 6); shape(g, lin(g, 0, -12, 0, 10, [tone('#b9764a', .3), '#a0623c']), [-38, -10], [40, -10], [32, 10, 18, 10], [-20, 10], [-34, 8, -38, -10]); g.fillStyle = '#8a5a3c'; g.fillRect(-3, -86, 4, 78); shape(g, lin(g, 0, -80, 36, -10, ['#ffffff', '#e4ecfa']), [4, -82], [40, -48, 38, -18], [4, -18]); shape(g, c, [-6, -70], [-32, -40, -32, -18], [-6, -18]); g.restore(); };
  const fishJump = (g, x, y, span, h, u, c, s = 1) => { if (u <= 0 || u >= 1) return; const px = x + (u - .5) * span, py = y - sin(u * PI) * h, a = atan2(-cos(u * PI) * h * PI, span); g.save(); g.translate(px, py); g.rotate(a); g.scale(s, s); shape(g, tone(c, -.12), [-22, 0], [-42, -22, -52, -20], [-42, 0, -52, 20], [-42, 20, -22, 0]); dot(g, lin(g, 0, -18, 0, 18, [tone(c, .35), c, '#fff4e4']), 0, 0, 34, 17); shape(g, tone(c, -.18), [-10, -14], [0, -32, 12, -13]); dot(g, 'rgba(255,255,255,.55)', -4, -7, 13, 4); dot(g, '#fff', 19, -4, 6, 6); dot(g, '#3d3040', 21, -4, 3.2, 3.6); dot(g, 'rgba(255,110,110,.45)', 14, 5, 5, 3.4); g.restore(); };
  const lake = {
   sky: ['#4fa9e6', '#a4daf4', '#e3f5f0', '#f8f8e0'], sun: [1080, 180, '#fff2c0', 1], cloud: ['#ffffff', '#b2cfec'], L: 7200, S: 1500, midFill: '#49a3d6', nearFill: '#2f86bf',
   friends: ['frog', 'duck', 'elephant'], comp: ['bird', ['#ffffff', '#ffd968', '#9fd6f5']], amb: { birds: .5, wind: .2, waves: .4, night: 0 }, sprout: 'splash', markC: ['#ff8a5c', '#ffc53d', '#ff7fa0', '#7a9cf5'], dust: '#f2ddb8', dabs: ['#e4f8ff', '#a9e0f7', '#ffffff'], leafCs: ['#8fdc84', '#ffd0e0', '#ff9dc0'], leafK: 'petal',
   far(g, r) { for (const [x, w, h, c] of [[180, 640, 300, '#8fb4e2'], [620, 560, 230, '#9dc0e8'], [1080, 760, 340, '#86aede'], [1560, 620, 260, '#97bbe6'], [1900, 460, 200, '#a5c6ea']]) A.wrap(g, x, w, () => A.peak(g, 0, 706, w, h, c, '#ffffff', r)); A.haze(g, 500, 720, '#e3f5f0', .7); const n = A.pf(10, 16, 672); A.band(g, n, 650, 706, ['#8ccab0', '#6fb79c']); for (let i = 0; i < 90; i++) { const x = r() * TW; A.wrap(g, x, 30, () => A.pine(g, 0, 700, .2 + r() * .16, '#5fae92', r)); } g.save(); g.globalAlpha = .85; sea(g, r, 700, 920, ['#c9ecf6', '#7cc8ec', '#4aa6da'], 120); g.restore(); for (let i = 0; i < 50; i++) { const x = r() * TW, w = 30 + r() * 90; g.fillStyle = r() < .5 ? 'rgba(134,174,222,.28)' : 'rgba(95,174,146,.24)'; A.wrap(g, x, w, () => K.rr(g, -w / 2, 704 + r() * 50, w, 5 + r() * 5, 4) || g.fill()); } },
   mid(g, r) { sea(g, r, 744, 980, ['rgba(124,200,236,0)', '#66bce6', '#3f9ad0'], 190); for (const [x, w] of [[330, 330], [1330, 400]]) A.wrap(g, x, w, () => { shadow(g, 0, 770, w * .56, 16, .3, '#1a4a78'); shape(g, lin(g, 0, 700, 0, 772, ['#a9dc7a', '#6fbb66']), [-w / 2, 768], [-w * .3, 716, 0, 712], [w * .34, 716, w / 2, 768], [0, 784, -w / 2, 768]); for (let i = 0; i < 7; i++) { const u = -w * .36 + i * w * .12; (i % 3 === 1 ? A.tree : A.pine)(g, u, 742 - cos(u / w * 3) * 20 + 14, .4 + r() * .16, ['#4fa678', '#6fc060', '#ff9fc0'][i % 3], r); } }); boat(g, 820, 786, .8, '#ff8f7c'); boat(g, 1800, 800, .92, '#ffd05a'); boat(g, 60, 800, .7, '#8fb0f5'); },
   near(g, r) { // 木のさんばし
    sea(g, r, 748, 1100, ['rgba(86,180,226,0)', '#4aa9dc', '#3a93cc', '#2f7fb8', '#2b74ae'], 210); g.fillStyle = 'rgba(20,50,100,.3)'; g.fillRect(0, 926, TW, 26); for (let x = 70; x < TW; x += 256) { g.fillStyle = lin(g, x - 14, 0, x + 14, 0, ['#c98d5c', '#8a5a3c']); g.fillRect(x - 13, 920, 26, 64); dot(g, 'rgba(255,255,255,.35)', x, 982, 26, 6); }
    const n = 32, w = TW / n; for (let i = 0; i < n; i++) { const c = ['#e6b880', '#dca970', '#eec592', '#d9a26c'][floor(r() * 4)], x = i * w; g.fillStyle = lin(g, 0, 806, 0, 926, [tone(c, .32), c, tone(c, -.12)]); K.rr(g, x + 1.5, 806 + r() * 3, w - 3, 118, 5); g.fill(); g.save(); K.rr(g, x + 1.5, 806, w - 3, 118, 5); g.clip(); g.translate(x, 806); g.rotate(PI / 2); K.texture(g, 'wood', 0, -w, 120, w, 1); g.restore(); dot(g, 'rgba(110,60,30,.5)', x + w / 2, 818, 2.6, 2.6); ell(g, x + w / 2, 912, 2.6, 2.6); } g.fillStyle = lin(g, 0, 920, 0, 942, ['#e8b482', '#b97c4c', '#7f5034']); g.fillRect(0, 920, TW, 21); g.fillStyle = 'rgba(255,250,220,.4)'; g.fillRect(0, 804, TW, 4);
   },
   spr: { lily: [170, 110, lily(0), 22], lily2: [170, 110, lily(1), 22], reed: [150, 220, (g, r) => { for (let i = 0; i < 13; i++) { const x = 40 + r() * 70, h = 90 + r() * 90, d = (r() - .5) * 40; ink(g, lin(g, 0, 210, 0, 210 - h, ['#3f8f5a', '#8fce68']), 6 - r() * 2); g.lineCap = 'round'; pen(g, [x, 208], [x, 208 - h * .6, x + d, 208 - h]); g.stroke(); if (i % 3 === 0) { ink(g, lin(g, x - 6, 0, x + 12, 0, ['#c08a5a', '#8a5636']), 13); pen(g, [x + d * .9, 214 - h], [x + d, 180 - h]); g.stroke(); } } }, 12], post: [60, 120, g => { shadow(g, 32, 104, 24, 6, .3); g.fillStyle = lin(g, 16, 0, 44, 0, ['#e2ad78', '#b87a4c', '#8f5a38']); g.fillRect(17, 24, 26, 80); dot(g, '#f0c896', 30, 24, 13, 5); ink(g, '#fff3dc', 6); pen(g, [17, 52], [30, 60, 43, 52]); g.stroke(); }, 16], fg1: [170, 110, lily(1), 14], fg2: [150, 220, (g, r) => { for (let i = 0; i < 12; i++) { const x = 30 + i * 8, h = 80 + r() * 90, d = (r() - .5) * 60; shape(g, lin(g, 0, 212, 0, 212 - h, ['#2f7f5a', '#7cc868']), [x - 5, 214], [x, 212 - h * .6, x + d, 212 - h], [x + 9, 212 - h * .5, x + 6, 214]); } }, 8] },
   props(add, r) { for (let x = 40, i = 0; x < 7900; i++) { add('lily', x, 774 + (i % 3) * 13, .6 + r() * .3); if (i % 3 === 0) add('reed', x + 80, 806, .9 + r() * .3); if (i % 2) add('post', x + 60, 826, 1); x += 128 + r() * 70; } },
   fg: { s: ['fg1', 'fg2', 'fg1'], gap: 330, y: 1066, par: 1.2 },
   back(g) { const [x0, x1] = E.span(40); g.lineCap = 'round'; for (let i = floor(x0 / 92); i * 92 < x1; i++) { const h = hash(i, 3), a = max(0, sin(E.t * 1.4 + h * 20)); if (a < .1) continue; dot(g, `rgba(255,255,255,${a * .75})`, i * 92 + h * 60, 770 + h * 30, 16 * a, 2.4); } },
   show: {
    up(w, dt) { if (w.every(.24, dt, 6.5)) { const n = w.n++; sfx.note('marimba', [5, 7, 8, 10, 8, 7, 5, 3, 2, 3][n % 10], { vol: .14 }); if (n % 2) sfx.fx('drop', { vol: .5, deg: n % 6 }); const x = w.x + ((n * 5) % 9 - 2) * 140; for (let i = 0; i < 6; i++) spin({ x, y: 790, vx: (E.rand() - .5) * 200, vy: -140 - E.rand() * 160, g: 560, r: 5 + E.rand() * 5, kind: 'drop', color: '#e9faff', life: .8 }); } },
    mid(g, w) { arc(g, 800, 800, 610, 27, .72 * smooth((w.t - .3) / 1.4), smooth((w.t - .3) / 1.7)); },
    back(g, w) { // 水の柱が音にあわせてのびる
     const F = min(1, w.t * 1.6) * clamp((11 - w.t) / 2, 0, 1); if (F > 0) for (let i = 0; i < 9; i++) { const x = w.x - 260 + i * 150, h = (150 + 130 * sin(w.t * 2.6 - i * .7) + 60 * sin(w.t * 5 + i * 1.9)) * F * clamp(w.t * 2 - i * .1, 0, 1); if (h < 10) continue; const q = lin(g, 0, 790 - h, 0, 790, ['rgba(255,255,255,.95)', 'rgba(190,235,252,.75)', 'rgba(150,215,245,.15)']); shape(g, q, [x - 9, 792], [x - 5, 790 - h * .7, x - 20, 790 - h * .9], [x, 790 - h * 1.14, x + 20, 790 - h * .9], [x + 5, 790 - h * .7, x + 9, 792]); g.fillStyle = 'rgba(255,255,255,.9)'; for (let k = 0; k < 5; k++) { const u = mod(w.t * 1.2 + k * .2 + i * .13, 1), d = k % 2 ? 1 : -1; ell(g, x + d * (10 + u * 46), 790 - h * (1 - u * u) - sin(u * 3) * 16, 4.5 - u * 2, 5.5 - u * 2); } }
     for (let i = 0; i < 9; i++) { const q = (w.t - .4 - i * .3) / 1.25, c = ['#ff8a5c', '#ffc53d', '#ff7fa0', '#7a9cf5', '#5cc8b0'][i % 5]; if (w.t < 12) fishJump(g, w.x - 190 + ((i * 4) % 9) * 135, 796, 210, 250 + (i % 3) * 90, mod(q, 2.6) < 1 && q > 0 ? mod(q, 2.6) : 0, c, 1.05 + (i % 3) * .2); }
    },
   },
  };

  /* ---- 4 秋の山: ねむっていた山が目をさまし、木々が赤や金にそまっていく ---- */
  const ell2 = (g, x, y, r) => { g.lineTo(x - 20, y + r); g.quadraticCurveTo(x, y - r, x + 20, y + r); };
  const MX = w0 => 800 - (E.cam.x - 1070) * .24, FALL = ['#f2703d', '#ffb52e', '#e8503f', '#ffd24a', '#f58f3a'];
  const mush = (g, x, y, s, c) => { shadow(g, x + 3, y + 1, 18 * s, 4 * s, .3); g.fillStyle = '#fff3dc'; K.rr(g, x - 6 * s, y - 20 * s, 12 * s, 21 * s, 5 * s); g.fill(); shape(g, lin(g, x - 20 * s, y - 40 * s, x + 20 * s, y - 16 * s, [tone(c, .35), c, tone(c, -.2)]), [x - 21 * s, y - 16 * s], [x - 16 * s, y - 42 * s, x, y - 42 * s], [x + 16 * s, y - 42 * s, x + 21 * s, y - 16 * s], [x, y - 10 * s, x - 21 * s, y - 16 * s]); dot(g, 'rgba(255,255,255,.85)', x - 8 * s, y - 26 * s, 4 * s, 3 * s); ell(g, x + 6 * s, y - 32 * s, 3.4 * s, 2.6 * s); ell(g, x + 11 * s, y - 21 * s, 3 * s, 2.2 * s); };
  const mount = {
   sky: ['#5ea9e8', '#b3dbf2', '#fdeccb', '#ffdfae'], sun: [1130, 170, '#ffe6a4', 1], cloud: ['#ffffff', '#d3c5df'], L: 7400, S: 1500, midFill: '#6fae62', midFill2: '#e8993c', nearFill: '#b0713c',
   friends: ['bear', 'fox', 'panda'], comp: ['bird', ['#ffb45c', '#ffffff', '#f0806a']], amb: { birds: .3, wind: .6, waves: 0, night: 0 }, sprout: 'flower', markC: ['#ff7f5c', '#ffd24a', '#ffffff', '#ffa03d'], dust: '#ffe9c4', leafC: '#f2703d', leafCs: FALL, dabs: ['#ffd98a', '#ffb45c', '#fff1cc'],
   far(g, r) { for (const [x, w, h, c] of [[140, 700, 330, '#a9b2e0'], [900, 560, 250, '#b7bfe6'], [1420, 780, 370, '#a3addd'], [1880, 520, 260, '#b4bce5']]) A.wrap(g, x, w, () => A.peak(g, 0, 760, w, h, c, '#ffffff', r)); A.haze(g, 480, 780, '#fdeccb', .85); const n = A.pf(12, 30, 700); A.band(g, n, 660, 920, ['#c3cfb4', '#a5c08e'], 'rgba(255,250,220,.5)'); },
   mid(g, r, fall) {
    const a = A.pf(27, 34, 742), b = A.pf(36, 26, 806), C = fall ? FALL : ['#5fae62', '#78bf62', '#4f9f66', '#8bc866', '#66b45c']; A.band(g, a, 700, 980, fall ? ['#f0b04c', '#d98a3c'] : ['#8fc873', '#62a85c'], 'rgba(255,250,210,.6)');
    for (let i = 0; i < 74; i++) { const x = r() * TW, d = r(); A.wrap(g, x, 60, () => (i % 5 === 4 ? A.pine : A.tree)(g, 0, a(x) + 6 + d * 44, .4 + d * .2, i % 5 === 4 ? '#4f9a78' : C[i % 5], r)); } g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = fall ? 'rgba(255,226,170,.26)' : 'rgba(236,244,214,.26)'; g.fillRect(0, 480, TW, 500); g.restore();
    A.band(g, b, 780, 980, fall ? ['#f2c257', '#d99440'] : ['#9ad070', '#6cb35c'], 'rgba(255,250,210,.7)'); g.save(); A.path(g, b, 980); g.clip(); K.texture(g, 'grass', 0, 760, TW, 220, .9); if (fall) for (let i = 0; i < 700; i++) { dot(g, alpha(FALL[i % 5], .8), r() * TW, 790 + r() * 180, 3 + r() * 3, 2, r() * 3); } g.restore(); for (let i = 0; i < 12; i++) { const x = i * 171 + r() * 80; A.wrap(g, x, 90, () => (i % 3 === 2 ? A.pine : A.tree)(g, 0, b(x) + 12, .74 + r() * .16, i % 3 === 2 ? '#4a9474' : C[(i * 3) % 5], r)); }
   },
   mid2(g, r) { this.mid(g, r, true); },
   near(g, r) { A.meadow(g, r, A.pf(46, 9, 752), ['#d9cd66', '#c9a84a', '#a8713a'], '#b08a3a', { rs: 8, road: '#f0d5a2', n: 40, cols: ['#ffffff', '#ffd24a', '#ff9f6b'] }); for (let i = 0; i < 420; i++) { const x = r() * TW, y = 764 + r() * 330, z = 7 + (y - 760) / 40; A.wrap(g, x, 24, () => K.leaf(g, 0, y, z * 1.7, r() * TAU, FALL[i % 5], .5)); } },
   spr: { maple: [230, 260, (g, r) => A.tree(g, 115, 240, 1.2, '#7cc05c', r)], maple2: [230, 260, (g, r) => A.tree(g, 115, 240, 1.2, '#f0603c', r)], gink: [120, 290, (g, r) => A.poplar(g, 60, 272, 1.32, '#8fcb5c', r)], gink2: [120, 290, (g, r) => A.poplar(g, 60, 272, 1.32, '#ffc533', r)], pine: [170, 270, (g, r) => A.pine(g, 85, 250, 1.12, '#4f9f7c', r)], oak: [230, 260, (g, r) => A.tree(g, 115, 240, 1.12, '#66b45c', r)], oak2: [230, 260, (g, r) => A.tree(g, 115, 240, 1.12, '#ff9a3a', r)], mush: [130, 90, g => { mush(g, 40, 72, 1.2, '#f0574a'); mush(g, 82, 74, 1.5, '#ff9a4a'); mush(g, 112, 72, .9, '#f0574a'); }], stump: [140, 90, (g, r) => { shadow(g, 72, 74, 60, 10, .3); shape(g, lin(g, 20, 0, 118, 0, ['#c08a5a', '#a06a42', '#74482e']), [30, 28], [18, 76], [70, 86, 122, 76], [108, 28]); dot(g, '#f0cfa0', 69, 28, 40, 12); ink(g, 'rgba(150,90,50,.6)', 2); for (let i = 1; i < 4; i++) { g.beginPath(); g.ellipse(69, 28, i * 10, i * 3, 0, 0, TAU); g.stroke(); } }], fg1: [190, 160, (g, r) => { g.translate(95, 150); A.tuft(g, r, '#d99a3c', 14, 96, ['#ff7f5c', '#ffffff']); }], fg2: [190, 160, (g, r) => { g.translate(95, 150); for (let i = 0; i < 9; i++) { const x = (i - 4) * 13, d = x * .7 + (r() - .5) * 20, h = 100 + r() * 44; ink(g, '#c49a52', 3.4); pen(g, [x, 6], [x, -h * .6, x + d, -h]); g.stroke(); for (let k = 0; k < 16; k++) { const u = k / 16; ink(g, alpha(k % 2 ? '#fff6e0' : '#f4dcb4', .9), 3); pen(g, [x + d * (1 - u * .2), -h + u * 40], [x + d * (1 - u * .2) + (k % 2 ? 11 : -11), -h + u * 40 + 13]); g.stroke(); } } }] },
   props(add, r) { for (let x = 100, i = 0; x < 8000; i++) { if (x < 1330 || x > 2260) add(['maple', 'mush', 'gink', 'pine', 'stump', 'oak', 'mush', 'maple', 'gink'][i % 9], x, 770 + r() * 16, .95 + r() * .2); x += 170 + r() * 200; } },
   fg: { s: ['fg1', 'fg2'], gap: 300, y: 1072, par: 1.25 },
   farDyn(g, w) { // 大きな山と、その顔
    const x = MX(), y = 850; if (x < -900 || x > 2300) return; const u = w ? smooth((w.t - .7) / .5) : 0, B = w ? sin(min(w.t * 5, 40)) * 9 * exp(-w.t * .3) : 0, br = sin(E.t * 1.1) * .008; g.save(); g.translate(x, y); g.scale(1 - B * .0016 - br, 1 + B * .002 + br); const s = E.land.spr; if (s.big) g.drawImage(s.big.c, -520, -600, 1040, 620); if (u > 0 && s.bigr) { g.save(); g.beginPath(); const ry = 30 - 680 * smooth((w.t - .3) / 2.8); g.moveTo(-530, 40); for (let i = -13; i <= 13; i++) ell2(g, i * 40, ry + sin(i * 2.1 + w.t * 2) * 16, 26); g.lineTo(530, 40); g.closePath(); g.clip(); g.drawImage(s.bigr.c, -520, -600, 1040, 620); g.restore(); }
    const lx = clamp((E.sx(E.pl.x) - x) / 500, -1, 1) * 9, ly = clamp((E.sy(E.pl.y) - 520) / 400, -1, 1) * 6; g.lineCap = 'round'; g.strokeStyle = g.fillStyle = '#4d3b52'; g.lineWidth = 9;
    for (const d of [-1, 1]) { const ex = d * 92, ey = -318; dot(g, 'rgba(255,120,110,.42)', d * 150, -272, 36, 22); g.fillStyle = g.strokeStyle = '#4d3b52'; if (u < .5) { g.beginPath(); g.arc(ex, ey - 8, 24, .16 * PI, .84 * PI); g.stroke(); } else if (w.t < 4.5 && sin(w.t * 2.2) > .1) { g.beginPath(); g.arc(ex, ey + 14, 25, 1.14 * PI, 1.86 * PI); g.stroke(); } else { const b = mod(E.t, 4.3) < .14 ? .12 : 1; ell(g, ex + lx, ey + ly, 17, 23 * b); g.fillStyle = '#fff'; if (b > .5) { ell(g, ex + lx - 5, ey + ly - 9, 6.5, 6.5); ell(g, ex + lx + 6, ey + ly + 8, 3, 3); } } }
    g.strokeStyle = '#4d3b52'; if (u < .5) { g.lineWidth = 7; g.beginPath(); g.arc(0, -268, 15, .15 * PI, .85 * PI); g.stroke(); const q = mod(E.t * .5, 1); dot(g, `rgba(255,255,255,${.7 * (1 - q)})`, 40 + q * 26, -290 - q * 40, 8 + q * 20, 8 + q * 20); } else { const o = w.t < 5 ? .6 + .4 * sin(w.t * 6) : .35; shape(g, '#a8483f', [-42, -276], [0, -262, 42, -276], [34, -276 + 54 * (o + .3), 0, -274 + 56 * (o + .3)], [-34, -276 + 54 * (o + .3), -42, -276]); dot(g, '#ff9a8c', 0, -276 + 44 * (o + .3), 18, 8); }
    g.restore(); if (w && w.t > 1 && w.t < 7) for (let i = 0; i < 4; i++) { const q = mod((w.t - 1) / 2.2 + i / 4, 1); ink(g, alpha(['#fff6c8', '#ffd9a0', '#ffffff', '#ffc4a8'][i], (1 - q) * .75), 12 * (1 - q) + 2); g.beginPath(); g.arc(x, y - 268, 70 + q * 760, PI * 1.06, PI * 1.94); g.stroke(); }
   },
   show: {
    reveal: 620, up(w, dt) { if (w.every(.075, dt, 6)) { spin({ x: w.x - 500 + E.rand() * 1500, y: 300 + E.rand() * 420, vx: 90 + E.rand() * 90, vy: -90 + E.rand() * 160, r: 13 + E.rand() * 8, kind: 'leaf', color: E.pick(FALL), life: 3, sway: 90, spin: 2.6, rot: E.rand() * 6, drag: .1 }); } if (w.every(.36, dt, 5.5)) { const n = [0, 3, 5, 3, 4, 2, 3, 0][w.n++ % 8]; sfx.note('flute', n + 2, { vol: .12 }); sfx.note('flute', n + 2, { vol: .05, delay: .5 }); sfx.note('bass', n, { vol: .1 }); } },
   },
  };
  const bigMount = red => (g, r) => { // 顔のある丸い山
   g.translate(520, 600); const f = x => -560 * pow(cos(min(1, abs(x) / 505) * PI / 2), .86) + sin(x * .03) * 5, P = () => { g.beginPath(); g.moveTo(-512, 20); for (let x = -510; x <= 510; x += 10) g.lineTo(x, f(x)); g.lineTo(512, 20); g.closePath(); }; P(); g.fillStyle = lin(g, -300, -500, 340, 20, red ? ['#ffd27a', '#f59a4a', '#d9603f'] : ['#b5dc9c', '#7fbe80', '#5a9c78']); g.fill(); g.save(); P(); g.clip();
   const C = red ? FALL : ['#7cc276', '#93cd7c', '#66b070', '#a5d684']; const T = []; for (let i = 0; i < 520; i++) { const x = (r() - .5) * 1010, y = f(x) + 26 + r() * (20 - f(x)); if (abs(x) < 206 && y > -384 && y < -196) continue; if (y < -478 + abs(x) * .3) continue; T.push([x, y]); } for (let i = 0; i < 260; i++) { const w = 196 + i % 130 * 2.36, x = i < 130 ? w : -w, y = f(x) + 12 + r() * 96; if (y > -478 + w * .3 && y < 16) T.push([x + r() * 8, y]); } T.sort((a, b) => a[1] - b[1]); for (const [x, y] of T) { const q = 12 + r() * 12; K.ball(g, x, y, q, C[floor(r() * C.length)], { shine: 0 }); }
   g.globalAlpha = .95; const FC = red ? '#ffd9a4' : '#c4e2b2', h = g.createRadialGradient(-30, -320, 30, 0, -290, 220); h.addColorStop(0, FC); h.addColorStop(.72, FC); h.addColorStop(1, alpha(FC, 0)); dot(g, h, 0, -290, 216, 104); g.globalAlpha = 1;
   g.fillStyle = lin(g, 0, -570, 0, -400, ['#ffffff', '#eaf1ff']); pen(g, [-230, -640], [-206, -440]); for (let i = 0; i < 9; i++) g.quadraticCurveTo(-190 + i * 46, -388 - (i % 2) * 34, -160 + i * 46, -446 + (i % 3) * 8); g.lineTo(260, -640); g.fill(); shape(g, 'rgba(120,140,210,.2)', [20, -600], [90, -480, 60, -400], [300, -400], [260, -600]); g.restore(); };
  mount.spr.big = [1040, 620, bigMount(0), 0]; mount.spr.bigr = [1040, 620, bigMount(1), 0];

  /* ---- 5 雲の海: 虹色の紙飛行機の群れが集まり、輪になって飛ぶ ---- */
  const RAIN = ['#ff7f8e', '#ffab5c', '#ffd84a', '#7fd98a', '#62bff5', '#8a90f5', '#d08af0'];
  const cloudBank = (g, r, f, n, s, hi, lo, y1) => { A.path(g, x => f(x) + 34 * s, y1); g.fillStyle = lin(g, 0, 640, 0, y1, [lo, tone(lo, .3), hi]); g.fill(); for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) { const x = (i + r() * .7) / n * TW, w = (170 + r() * 190) * s; A.wrap(g, x, w, () => A.cumulus(g, 0, f(x) + (52 + k * 46) * s, w, w * .4, r, hi, lo, 11)); } };
  const cloudL = {
   sky: ['#2f74d6', '#6fb0f2', '#ffd6e6', '#fff0d8'], sun: [1070, 210, '#fff0cc', 1], cloud: ['#ffffff', '#c3c8f2'], L: 7000, S: 1500, midFill: '#f3ecfa', nearFill: '#e9e6fb', bounce: 1,
   friends: ['sheep', 'bunny', 'elephant'], comp: ['plane', RAIN], amb: { birds: 0, wind: .6, waves: 0, night: .25 }, sprout: 'puff', markC: ['#ffd3e2', '#cfe8ff', '#fff2c0', '#e2d6ff', '#d2f5dc'], dust: '#ffffff', leafK: 'puff', leafCs: ['rgba(255,255,255,.8)', 'rgba(255,220,235,.8)'], dabs: ['#ffffff', '#ffe3ee', '#dfeaff'],
   far(g, r) { const C = [['#ffe9ee', '#d9b9dc'], ['#fff3ea', '#e4c2d4'], ['#f7eaff', '#bfb4e6']]; for (let i = 0; i < 9; i++) { const x = i * 228 + r() * 90, w = 280 + r() * 200, h = 200 + r() * 200, c = C[i % 3]; A.wrap(g, x, w, () => A.cumulus(g, 0, 790, w, h, r, c[0], c[1], 20)); } A.haze(g, 560, 800, '#ffeef0', .7); g.fillStyle = lin(g, 0, 760, 0, 920, ['rgba(255,238,240,0)', '#fbeaf2']); g.fillRect(0, 740, TW, 180); },
   mid(g, r) { cloudBank(g, r, A.pf(28, 34, 752), 12, 1, '#fff6fa', '#d3c6ec', 980); },
   near(g, r) { const f = A.pf(47, 8, 776); cloudBank(g, r, f, 15, .92, '#ffffff', '#c9d2f4', 1100); g.fillStyle = lin(g, 0, 800, 0, 1100, ['rgba(255,255,255,0)', 'rgba(255,248,252,.9)', 'rgba(216,214,246,.95)']); g.fillRect(0, 800, TW, 300); for (let i = 0; i < 74; i++) { const x = r() * TW, y = 838 + r() * 250, w = 90 + r() * 150; A.wrap(g, x, w, () => { dot(g, 'rgba(176,184,232,.26)', 0, y + 9, w * .56, 17); dot(g, 'rgba(255,255,255,.9)', -4, y, w * .5, 14); }); } for (let i = 0; i < 90; i++) { g.fillStyle = ['rgba(255,214,228,.6)', 'rgba(255,244,196,.7)', 'rgba(206,232,255,.7)'][i % 3]; const q = 3 + r() * 5; ell(g, r() * TW, 820 + r() * 260, q, q * .6); } },
   spr: { puffA: [260, 190, (g, r) => A.cumulus(g, 130, 176, 230, 170, r, '#ffffff', '#c3cdf2', 14), 14], puffB: [200, 150, (g, r) => A.cumulus(g, 100, 136, 176, 124, r, '#fff2f7', '#e0bfdc', 12), 14], mob: [120, 380, (g, r) => { for (let i = 0; i < 3; i++) { const x = 28 + i * 32, y = 120 + (i * 7 % 3) * 70; ink(g, 'rgba(255,255,255,.75)', 2); pen(g, [x, 0], [x, y]); g.stroke(); const c = ['#ffd45a', '#ff9dbb', '#8fc6ff'][i]; glow(g, x, y + 16, 34, c, .5, false); g.fillStyle = c; K.starPath(g, x, y + 16, 18, .1, 5, .55); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; K.starPath(g, x - 2, y + 13, 9, .1, 5, .55); g.fill(); } }, 0], cast: [250, 340, (g, r) => { for (const [x, w, h, c] of [[66, 58, 150, '#ffe4ec'], [186, 58, 130, '#e2e6ff'], [126, 80, 196, '#fff4e2']]) { g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, ['#ffffff', c, tone(c, -.12)]); g.fillRect(x - w / 2, 310 - h, w, h); shape(g, lin(g, x - w / 2, 0, x + w / 2, 0, ['#ffc4d6', '#f08fb0', '#cf6f9c']), [x - w * .64, 314 - h], [x - w * .1, 290 - h - w * .3, x, 296 - h - w * 1.05], [x + w * .1, 290 - h - w * .3, x + w * .64, 314 - h]); g.fillStyle = '#8fb6f0'; K.rr(g, x - 9, 332 - h, 18, 28, 9); g.fill(); g.fillStyle = '#ffd45a'; K.starPath(g, x, 290 - h - w * 1.05, 10); g.fill(); } A.cumulus(g, 126, 330, 240, 84, r, '#ffffff', '#c9cdf2', 11); }, 14], fg1: [320, 190, (g, r) => A.cumulus(g, 160, 186, 300, 170, r, '#ffffff', '#cdd3f6', 14), 10], fg2: [260, 150, (g, r) => A.cumulus(g, 130, 146, 240, 130, r, '#fff6fb', '#dcc6ea', 12), 10] },
   props(add, r) { for (let x = 60, i = 0; x < 7600; i++) { const k = ['puffA', 'mob', 'puffB', 'cast', 'puffB', 'mob', 'puffA'][i % 7]; if (k === 'mob') add(k, x, 470 + r() * 60, 1); else if (k !== 'cast' || abs(x - 1500) > 300) add(k, x, 800 + r() * 14, .85 + r() * .3); x += 190 + r() * 170; } },
   fg: { s: ['fg1', 'fg2'], gap: 420, y: 1110, par: 1.25 },
   show: {
    up(w, dt) { for (const p of E.land.props) { const d = abs(p.x - w.x), q = w.t - .1 - d / 700; if (d < 1400) { const k = q > 0 ? sin(q * 7) * exp(-q * .7) : 0; p.dy = -max(0, k) * 60; p.sq = k * .12; } } if (w.every(.2, dt, 6)) { const n = w.n++; sfx.note('musicbox', [0, 2, 3, 5, 7, 8, 10, 8, 7, 5, 3, 2][n % 12] + 2, { vol: .1 }); if (n % 4 === 0) sfx.note('pad', [0, 3, 1, 4][(n / 4) % 4], { vol: .1 }); } },
    sky(g, w) { arc(g, 740, 840, 660, 30, .7 * smooth((w.t - .2) / 1.4), smooth((w.t - .2) / 1.8)); E.rays(g, 1070, 210, 900, '#fff2cc', .4 * smooth(w.t)); },
    front(g, w) { // 群れ: 遠くから来て、大きな輪とハートをえがく
     flock(g, w);
    },
   },
  };

  /* ---- 6 南の島: 沖の島が、じつは大きなカメ。頭を出してにっこりする ---- */
  const palm = (g, x, y, s, r) => { g.save(); g.translate(x, y); g.scale(s, s); shadow(g, 8, 0, 54, 9, .3, '#6a4a3a'); for (let i = 0; i < 13; i++) { const u = i / 13, px = sin(u * 1.5) * 34, w = 13 - u * 5; g.fillStyle = lin(g, px - w, 0, px + w, 0, ['#e0b07c', '#b47c4e', '#8a5a38']); K.rr(g, px - w, -u * 190 - 17, w * 2, 19, 5); g.fill(); } g.translate(36, -196);
   for (const [a, l] of [[-2.9, 104], [-.2, 108], [-2.35, 112], [-.75, 114], [.35, 88], [2.8, 86], [-1.55, 90]]) { const c = ['#4fb56a', '#6fcb62', '#3fa468'][floor(r() * 3)], at = u => [cos(a) * l * u, sin(a) * l * u + l * .5 * u * u]; for (let i = 1; i < 15; i++) { const u = i / 14, [px, py] = at(u), [qx, qy] = at(u - .05), d = atan2(py - qy, px - qx); for (const k of [-1, 1]) K.leaf(g, qx, qy, 40 * (1.1 - u * .5), d + k * (.85 - u * .5), k < 0 ? c : tone(c, .16), .17); } }
   K.ball(g, -10, 6, 12, '#9a6a42'); K.ball(g, 12, 9, 12, '#8a5a38'); g.restore(); };
  const isle = {
   sky: ['#1f9ae6', '#74d2f2', '#dff8f2', '#fff7da'], sun: [1110, 170, '#fff4c4', 1], cloud: ['#ffffff', '#b4d9f0'], L: 7200, S: 1500, midFill: '#35bcd6', nearFill: '#ecc98c',
   friends: ['pig', 'cat', 'frog'], comp: ['bird', ['#ff7a6b', '#ffd24a', '#4fc3f0', '#6fd07a']], amb: { birds: .4, wind: .2, waves: .8, night: 0 }, sprout: 'shell', markC: ['#ff9dbb', '#ffc987', '#fff0d8', '#c3b0ff'], dust: '#fff0cf', dabs: ['#fff0c9', '#ffe0a0', '#ffffff'], leafC: '#fff0cf', leafCs: ['#6fcb62', '#ffd24a', '#ff8fae'],
   far(g, r) { for (let i = 0; i < 8; i++) { const w = 220 + r() * 200, x = i * 256 + r() * 100; A.wrap(g, x, w, () => A.cumulus(g, 0, 668, w, w * .5, r, '#ffffff', '#bfe0f2', 14)); } A.haze(g, 560, 664, '#e6fbf4', .5); sea(g, r, 660, 920, ['#5fcbe8', '#34b4dc', '#2aa3d2'], 170); for (const [x, w] of [[300, 260], [1240, 340], [1700, 190]]) A.wrap(g, x, w, () => { shape(g, lin(g, 0, 620, 0, 668, ['#8fd0b4', '#69b8a4']), [-w / 2, 668], [-w * .2, 622, 0, 628], [w * .3, 634, w / 2, 668]); }); },
   mid(g, r) { sea(g, r, 706, 980, ['rgba(52,180,220,0)', '#3cc4dc', '#5fdcd8'], 210); boat(g, 330, 760, .7, '#ff8f7c'); boat(g, 1640, 770, .84, '#ffd05a'); },
   near(g, r) { const f = A.pf(49, 8, 770), h = A.pf(50, 7, 800); sea(g, r, 742, 830, ['rgba(95,220,216,0)', '#7fe6dc', '#a9f0e4'], 60); for (const [q, c] of [[-14, 'rgba(255,255,255,.55)'], [0, '#ffffff']]) { A.path(g, x => f(x) + 14 + q + sin(x * TAU / 128) * 4, 1100); g.fillStyle = c; g.fill(); } A.band(g, h, 800, 1100, ['#e9cf9c', '#ffeec6', '#fbdca4', '#eebd7c']); g.save(); A.path(g, h, 1100); g.clip(); K.texture(g, 'sand', 0, 780, TW, 320, .9); wash(g, r, 40, 860, 1080, '#ffffff', .16); wash(g, r, 24, 880, 1090, '#c98a4a', .08); for (let i = 0; i < 46; i++) { const x = r() * TW, y = 850 + r() * 230; ink(g, 'rgba(190,130,70,.2)', 3); pen(g, [x, y], [x + 40, y - 8, x + 80, y], [x + 120, y + 8, x + 160, y]); g.stroke(); } g.restore(); },
   spr: {
    palm: [290, 330, (g, r) => palm(g, 128, 310, 1.12, r)],
    hib: [200, 140, (g, r) => { shadow(g, 104, 122, 80, 11, .28); A.crown(g, [[44, 92, 28], [84, 76, 36], [126, 82, 33], [158, 98, 24]], '#4fb56a', r); for (let i = 0; i < 9; i++) K.flower(g, 36 + r() * 130, 56 + r() * 54, 17, ['#ff5f86', '#ff9a4a', '#ffd24a'][i % 3], { rot: r() * 6, core: '#fff3b0' }); }],
    sol: [230, 260, g => { shadow(g, 122, 240, 92, 12, .3); g.fillStyle = lin(g, 108, 0, 120, 0, ['#ffffff', '#cbb8a6']); g.fillRect(110, 56, 9, 184); for (let i = 0; i < 6; i++) { shape(g, i % 2 ? '#ffffff' : '#ff7a72', [114, 26], [10 + i * 35 + 18, 40, 10 + i * 35, 108], [27 + i * 35, 94, 45 + i * 35, 108], [45 + i * 35, 44, 114, 26]); } K.block(g, 38, 214, 66, 20, 8, '#5fc4e8'); }],
    ball: [90, 90, g => { shadow(g, 48, 72, 34, 8, .3); K.ball(g, 44, 42, 31, '#ffffff'); for (let i = 0; i < 3; i++) { g.fillStyle = ['rgba(255,90,100,.8)', 'rgba(255,200,50,.85)', 'rgba(70,160,240,.8)'][i]; g.beginPath(); g.moveTo(40, 34); g.arc(44, 42, 31, i * 2.09 - .4, i * 2.09 + .65); g.fill(); } }],
    fg1: [220, 190, (g, r) => { g.translate(110, 186); for (let i = 0; i < 7; i++) { const a = -2.6 + i * .35; K.leaf(g, 0, 0, 130 + r() * 40, a, ['#3fa468', '#5cc070', '#2f9a62'][i % 3], .22); } for (const [x, y, c] of [[-40, -60, '#ff5f86'], [34, -74, '#ffb52e']]) K.flower(g, x, y, 30, c, { core: '#fff3b0' }); }, 6],
    turtle: [860, 470, (g, r) => { const f = x => 350 - 236 * pow(cos((x - 430) / 350 * PI / 2), .7); g.beginPath(); for (let x = 80; x <= 780; x += 10) g.lineTo(x, f(x)); g.quadraticCurveTo(740, 420, 430, 420); g.quadraticCurveTo(120, 420, 80, 350); g.save(); g.fillStyle = lin(g, 200, 120, 520, 400, ['#c8ee8a', '#7fcf6c', '#3fa468']); g.fill(); g.clip(); g.lineWidth = 9; g.strokeStyle = 'rgba(40,130,80,.36)'; for (let i = 0; i < 5; i++) { const x = 150 + i * 140; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k * TAU / 6 + .52; g.lineTo(x + cos(a) * 82, 270 + (i % 2) * 40 + sin(a) * 66); } g.stroke(); } K.texture(g, 'grass', 80, 100, 700, 340, .8); dot(g, 'rgba(200,140,70,.25)', 430, 420, 400, 62); dot(g, '#ffe9b8', 430, 424, 400, 58); g.restore(); palm(g, 330, 150, .5, r); palm(g, 560, 172, .44, r); A.crown(g, [[430, 122, 20], [460, 114, 25], [490, 126, 19]], '#5cc070', r); for (let i = 0; i < 26; i++) { const x = 170 + r() * 520; K.flower(g, x, f(x) + 18 + r() * 110, 9 + r() * 5, ['#ff7fa0', '#ffffff', '#ffd24a'][i % 3], { rot: r() * 6 }); } }, 0],
   },
   props(add, r) { for (let x = 90, i = 0; x < 7900; i++) { const k = ['palm', 'hib', 'ball', 'palm', 'sol', 'hib'][i % 6]; if (x < 1330 || x > 2230) add(k, x, 818 + r() * 12, .95 + r() * .2, i % 4 === 3 ? -1 : 1); x += 210 + r() * 220; } },
   fg: { s: ['fg1'], gap: 720, y: 1092, par: 1.25 },
   midDyn(g, w) { // カメの島
    const x = 770 - (E.cam.x - 1070) * .4, s = E.land.spr.turtle; if (!s || x < -800 || x > 2300) return; const q = w ? w.t : -1, u = easeBack(clamp((q - .5) / .8, 0, 1)), b = sin(E.t * 1.3) * 5 - u * 26 + (q > 0 && q < 6 ? sin(q * 5) * 8 : 0), sm = q > 1.2 && q < 5.5 ? 1 : 0; g.save(); g.translate(x, 806 + b); shadow(g, 0, 8 - b, 420, 30, .3, '#0f5f86');
    const fin = (fx, a) => { g.save(); g.translate(fx, -34); g.rotate(a); dot(g, lin(g, 0, -30, 0, 40, ['#a6e08c', '#5cb874']), 0, 44, 40, 78); g.fillStyle = 'rgba(40,130,80,.2)'; for (const [i, j] of [[-8, 30], [10, 56], [-6, 82]]) ell(g, i, j, 11, 9); g.restore(); }; if (u > 0) { fin(-250, .9 + sin(q * 5) * .4 * u); fin(190, -.7 - sin(q * 5 + 1) * .4 * u); }
    g.drawImage(s.c, -430, -400, 860, 470);
    if (u > 0) { g.save(); g.translate(290 - 60 * (1 - u), 90 - 186 * u); g.rotate(sin(E.t * 1.4) * .04); shape(g, lin(g, -70, 0, 60, 60, ['#a6e08c', '#6cc478']), [-120, 120], [-70, 40, -50, 0], [40, 30], [0, 90, -20, 130]); const h = g.createRadialGradient(-30, -40, 10, 0, 0, 105); h.addColorStop(0, '#d5f7a8'); h.addColorStop(.6, '#9adc84'); h.addColorStop(1, '#5cb874'); dot(g, h, 0, 0, 92, 78);
     dot(g, 'rgba(255,120,110,.45)', -52, 22, 18, 12); ell(g, 60, 22, 16, 12); ink(g, g.fillStyle = '#3d4a3a', 7); g.lineCap = 'round'; for (const d of [-30, 40]) { if (sm && sin(q * 2) > -.2) { g.beginPath(); g.arc(d, 4, 13, 1.14 * PI, 1.86 * PI); g.stroke(); } else { ell(g, d - 4, -6, 11, mod(E.t, 3.7) < .13 ? 2 : 15); dot(g, '#fff', d - 8, -12, 4.5, 4.5); g.fillStyle = '#3d4a3a'; } } shape(g, '#b4504a', [-18, 24], [6, 34, 28, 24], [24, sm ? 58 : 42, 5, sm ? 58 : 42], [-14, sm ? 58 : 42, -18, 24]); g.restore(); }
    g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 15; i++) ell(g, -400 + i * 57, 14 - b * .6 + sin(E.t * 2 + i) * 4, 38, 8); g.restore();
    if (q > .6 && q < 11) for (let i = 0; i < 6; i++) { const z = mod((q - .6 - i * .42) / 1.7, 2.1), c = ['#5f8fe8', '#6fb6f5'][i % 2]; if (q > .6 + i * .42) fishJump(g, 30 + ((i * 5) % 6) * 110, 800, 250, 190 + (i % 3) * 60, z, c, 1.7); }
   },
   show: {
    up(w, dt) { if (w.t > .5 && !w.sp) { w.sp = 1; sfx.fx('splash', { vol: .9 }); } if (w.every(.3, dt, 6)) { const n = w.n++; sfx.note('marimba', [0, 3, 5, 4, 3, 7, 5, 8, 7, 5][n % 10] + 1, { vol: .15 }); if (n % 2) sfx.note('wood', n % 5, { vol: .09 }); for (let i = 0; i < 5; i++) spin({ x: w.x + 150 + E.rand() * 700, y: 740, vx: (E.rand() - .5) * 220, vy: -260 - E.rand() * 260, g: 620, r: 6 + E.rand() * 6, kind: 'drop', color: '#e4fbff', life: 1 }); spin({ x: w.x + E.rand() * 900, y: 520 + E.rand() * 80, vx: 50, vy: -60, r: 16, kind: 'petal', color: ['#ff7fa0', '#ffb52e', '#ffffff'][n % 3], life: 3, sway: 60, spin: 2 }); } },
    sky(g, w) { E.rays(g, 1110, 170, 950, '#fff8cc', .5 * smooth(w.t)); arc(g, 820, 760, 600, 22, .55 * smooth((w.t - 1) / 1.4), smooth((w.t - 1) / 1.8)); },
   },
  };

  /* ---- 7 夕焼けの海: 着いた所は大きなくじらの背中。金色の潮をふき上げる ---- */
  const wave = (g, y, amp, c0, c1, ph, h) => { const [x0, x1] = E.span(30); g.fillStyle = lin(g, 0, y - amp, 0, y + h, [c0, c1]); g.beginPath(); g.moveTo(x0, y + h); for (let x = x0; x <= x1 + 24; x += 24) g.lineTo(x, y + sin(x * .016 + E.t * 1.1 + ph) * amp + sin(x * .0071 - E.t * .7 + ph) * amp); g.lineTo(x1 + 24, y + h); g.fill(); ink(g, 'rgba(255,232,200,.6)', 3); g.beginPath(); for (let x = x0; x <= x1 + 24; x += 24) g.lineTo(x, y + sin(x * .016 + E.t * 1.1 + ph) * amp + sin(x * .0071 - E.t * .7 + ph) * amp); g.stroke(); };
  const whaleY = w => { const p = E.pl; return w ? (sin(E.t * 1.2) * 5 - 6) * smooth(w.t) : lerp(190, 0, smooth((p.x - 300) / 900)); };
  const sunset = {
   sky: ['#5b55b8', '#b96bb4', '#ff8f84', '#ffcf86'], cloud: ['#ffd9cf', '#c983b8'], L: 7000, S: 1500, midFill: '#7a55ad', nearFill: '#4b3f94', wet: 1,
   friends: ['penguin', 'duck', 'mouse'], comp: ['bird', ['#fff3e4', '#ffd0b8', '#ffffff']], amb: { birds: .1, wind: .2, waves: .9, night: .2 }, sprout: 'splash', markC: ['#ff8a7a', '#ffc53d', '#ff9dc0', '#9a8cf5'], dabs: ['#ffe6c8', '#ffc2b0', '#ffffff'], dust: '#ffe4d0',
   sky2b(g) { const y = 600; glow(g, 930, y, 620, '#ffb05c', .75); glow(g, 930, y, 260, '#ffe08a', .9); dot(g, lin(g, 0, y - 110, 0, y + 110, ['#fff6cc', '#ffd268', '#ff9a5c']), 930, y, 108, 108); },
   far(g, r) { for (let i = 0; i < 22; i++) { const x = r() * TW, y = 420 + r() * 180, w = 160 + r() * 260; A.wrap(g, x, w, () => { dot(g, lin(g, 0, y - 12, 0, y + 12, ['rgba(255,226,196,.7)', 'rgba(226,120,150,.5)']), 0, y, w * .5, 5 + r() * 8); }); } sea(g, r, 664, 920, ['#ffb98a', '#e0819c', '#9a62b0', '#7a55ad'], 200); for (const [x, w] of [[260, 300], [1560, 380]]) A.wrap(g, x, w, () => { shape(g, lin(g, 0, 612, 0, 668, ['#a274b8', '#c97fa8']), [-w / 2, 668], [-w * .24, 608, 0, 626], [w * .2, 600, w / 2, 668]); }); },
   mid(g, r) { sea(g, r, 724, 980, ['rgba(154,98,176,0)', '#a867b0', '#7a55ad'], 190); boat(g, 520, 772, .8, '#ff8f7c'); boat(g, 1500, 776, .9, '#ffd98a'); },
   near(g, r) { sea(g, r, 764, 1100, ['rgba(140,88,176,0)', '#8a5ab2', '#6a4fa8', '#4b3f94'], 230); },
   spr: {
    buoy: [110, 170, g => { dot(g, 'rgba(255,240,220,.6)', 55, 150, 46, 8); shape(g, lin(g, 20, 0, 90, 0, ['#ff9a8a', '#e85a5f', '#a83a62']), [26, 150], [40, 70], [70, 70], [84, 150], [55, 162, 26, 150]); g.fillStyle = '#fff1dc'; g.fillRect(35, 98, 40, 16); g.fillStyle = '#7a4a78'; g.fillRect(46, 46, 18, 26); glow(g, 55, 40, 40, '#ffe08a', .9, false); dot(g, '#ffe9a0', 55, 40, 13, 13); }],
    rock: [250, 330, (g, r) => { A.crown(g, [[60, 290, 34], [110, 276, 44], [164, 284, 40], [204, 298, 26]], '#8a6aa8', r, 10); dot(g, 'rgba(255,236,220,.6)', 128, 312, 112, 10); shape(g, lin(g, 98, 0, 156, 0, ['#fff6e8', '#ffdcd0', '#c993b0']), [96, 250], [108, 92], [146, 92], [158, 250]); g.fillStyle = '#ee6a68'; for (const y of [124, 184]) { pen(g, [106 - (y - 92) * .076, y], [148 + (y - 92) * .076, y], [151 + (y - 92) * .076, y + 30], [103 - (y - 92) * .076, y + 30]); g.fill(); } glow(g, 127, 74, 74, '#ffe9a0', .95, false); g.fillStyle = '#ffefb0'; g.fillRect(114, 60, 26, 30); shape(g, '#c94f64', [104, 62], [127, 20, 150, 62]); }],
   },
   props(add, r) { for (let x = 120, i = 0; x < 7700; i++) { if (x < 1000 || x > 2200) add(i % 3 ? 'buoy' : 'rock', x, i % 3 ? 838 : 806, .95 + r() * .2); x += 420 + r() * 300; } },
   midDyn(g) { for (let i = 0; i < 46; i++) { const h = hash(i, 7), y = 672 + h * h * 190, a = max(0, sin(E.t * (1.2 + h) + i * 2)); dot(g, `rgba(255,236,170,${a * .85})`, 930 + (hash(i, 2) - .5) * (120 + (y - 660) * 2.4), y, 10 + (y - 660) * .16, 2.4); } },
   back(g, w) { wave(g, 800, 6, 'rgba(178,104,176,.75)', 'rgba(120,80,176,.0)', 0, 90); const [x0, x1] = E.span(700), X = 1500; if (X < x0 || X > x1) return; // くじら
    const y = GL + 8 + whaleY(w), jo = w && w.t < 7, tl = sin(E.t * 1.5) * .1 + (w ? sin(min(w.t, 8) * 4) * .1 : 0); g.save(); g.translate(X, y); g.save(); g.translate(-330, 40); g.rotate(-.18 + tl); shape(g, lin(g, 0, -260, 0, 20, ['#7f8ff0', '#5766c8', '#3f4aa8']), [70, 60], [-30, -40, -28, -170], [-120, -170, -146, -262], [-40, -272, -8, -214], [30, -276, 128, -240], [96, -160, 16, -164], [30, -70, 130, -30]); ink(g, 'rgba(255,214,190,.7)', 5); pen(g, [-146, -262], [-40, -272, -8, -214], [30, -276, 128, -240]); g.stroke(); g.restore();
    const B = () => { pen(g, [-420, 120], [-340, 6, -190, -2, 20, -2], [200, -2, 260, -14, 350, -66], [450, -122, 640, -104, 690, -4], [716, 70, 700, 170, 650, 260], [-400, 260]); g.closePath(); }; B(); g.fillStyle = lin(g, 0, -10, 0, 190, ['#8fa2ff', '#6478dc', '#4453b4', '#38449c']); g.fill(); g.save(); B(); g.clip(); shape(g, lin(g, 200, 90, 660, 200, ['#ffe9e0', '#ffd3cc']), [730, 36], [560, 60, 420, 100, 220, 260], [730, 280]); ink(g, 'rgba(190,120,150,.45)', 5); for (let i = 0; i < 6; i++) { pen(g, [720, 62 + i * 22], [540, 84 + i * 24, 280 + i * 26, 270]); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < 16; i++) ell(g, -330 + i * 52, 24 + hash(i, 5) * 40, 6 + hash(i, 6) * 9, 5 + hash(i, 6) * 5); g.restore(); ink(g, 'rgba(255,222,196,.85)', 6); g.lineCap = 'round'; pen(g, [-290, 24], [-180, -1, -90, -1, 20, -1], [200, -1, 260, -13, 350, -65], [450, -121, 620, -105, 682, -20]); g.stroke();
    dot(g, 'rgba(255,120,130,.5)', 470, 34, 30, 17); g.strokeStyle = g.fillStyle = '#2f2c5c'; g.lineWidth = 8; if (jo) { g.beginPath(); g.arc(520, 0, 21, 1.12 * PI, 1.88 * PI); g.stroke(); } else { ell(g, 520, -10, 15, mod(E.t, 4.1) < .14 ? 2 : 20); dot(g, '#fff', 514, -18, 6, 6); } ink(g, '#5a3f78', 6); pen(g, [706, 38], [630, 72, 566, 26]); g.stroke(); dot(g, '#4453b4', 420, -98, 28, 7, .02); g.restore(); },
   front(g, w) { const [x0, x1] = E.span(700); wave(g, 936, 7, 'rgba(150,92,180,.86)', 'rgba(92,72,170,.9)', 2, 70); wave(g, 990, 8, 'rgba(112,78,178,.94)', '#4b3f94', 4, 170); if (w && x1 > 1500 && x0 < 2300) { const q = w.t - .5, F = clamp(q / .5, 0, 1) * lerp(1, .3, smooth((q - 7) / 3)); if (F <= 0) return; const x = 1920, y = GL - 90 + whaleY(w), H = 400 * F * (1 + sin(q * 6) * .05); // 潮
    g.save(); g.lineCap = 'round'; glow(g, x, y - H, 330 * F, '#ffd27a', .55); for (let k = 0; k < 14; k++) { const a = (k - 6.5) / 6.5; g.lineJoin = 'round'; ink(g, alpha(['#fff3c4', '#ffd98a', '#ffb8a0', '#ffe0f0', '#cfe0ff'][k % 5], .8), 12 - abs(a) * 4); g.beginPath(); const jet = u => g.lineTo(x + a * 330 * u * F, y - H * (1 - pow(u * 1.5 - 1, 2)) * (1 - abs(a) * .16) + (u > .666 ? (u - .666) * 260 : 0)); for (let i = 0; i <= 15; i++) jet(i / 18); g.stroke(); for (const [p, e] of [[.83, .92], [.92, 1]]) { g.globalAlpha *= .5; g.beginPath(); jet(p); jet((p + e) / 2); jet(e); g.stroke(); } g.globalAlpha = 1; } for (let i = 0; i < 46; i++) { const u = mod(q * .62 + hash(i, 1), 1), a = (hash(i, 2) - .5) * 2, px = x + a * 360 * u * F, py = y - H * 1.05 * (1 - pow(u * 1.5 - 1, 2)) * (1 - abs(a) * .14) + (u > .666 ? (u - .666) * 260 : 0); g.globalAlpha = 1 - u * .7; g.fillStyle = ['#ffffff', '#ffe89a', '#ffc4b4', '#ffd6f0', '#d6e4ff'][i % 5]; if (i % 4) ell(g, px, py, 5 + (i % 3) * 2, 6 + (i % 3) * 2); else { K.starPath(g, px, py, 13, q * 3 + i); g.fill(); } } g.restore(); } },
   show: {
    mid(g, w) { if (E.land.lap && w.t < 14) for (let i = 0; i < 5; i++) { const q = w.t - 1.2 - i * .4; if (q > 0) fishJump(g, 150 + (i * 2 % 5) * 270, 850, 250, 330 + (i % 3) * 50, mod(q / 1.7, 1.9), ['#ff9dc0', '#8f9cf5', '#ffc46a'][(i + E.land.lap) % 3], 1.5); } },
    up(w, dt) { if (w.t > .45 && !w.sp) { w.sp = 1; sfx.fx('splash', { vol: 1 }); sfx.fx('whoosh', { vol: 1, deg: 3 }); } if (w.every(.42, dt, 7)) { const n = w.n++; sfx.note('bell', [0, 2, 4, 7, 5, 4, 2, 5][n % 8] + 2, { vol: .1 }); sfx.note('pad', [0, 0, 3, 3, 1, 1, 4, 4][n % 8] - 5, { vol: .12 }); spin({ x: w.x + 100 + E.rand() * 700, y: 700, vx: 30, vy: -90, r: 18, kind: 'heart', color: E.pick(['#ff9db6', '#ffd08a', '#fff0d8']), life: 2.6, sway: 40, spin: 1 }); } },
    sky(g, w) { arc(g, 930, 700, 520, 18, .5 * smooth((w.t - .8) / 1.4), smooth((w.t - .8) / 1.8)); E.rays(g, 930, 600, 1100, '#ffe0a0', .4 * smooth(w.t)); },
   },
  };
  E.ride = x => E.land && E.land.d.wet ? whaleY(E.land.w) * (1 - smooth((abs(x - 1500) - 330) / 110)) : 0;

  /* ---- 8 星の島: 流れ星がふりそそぎ、星がむすばれて空いっぱいの紙飛行機になる ---- */
  const CON = [[330, 0], [-250, -150], [-190, -30], [-150, 130], [-60, 20]], LINK = [[0, 1], [1, 2], [2, 0], [2, 4], [4, 3], [3, 0], [4, 0]];
  const starL = {
   sky: ['#171a52', '#373a92', '#7d60c0', '#f0a4cc'], cloud: ['#b9b4f2', '#6a62b8'], L: 4700, S: 1500, midFill: '#5a4aa6', nearFill: '#6d58b4', night: 1, noBirds: 1, noCl: 1, bounce: 1,
   friends: ['bunny', 'mouse', 'sheep'], comp: ['plane', RAIN], amb: { birds: 0, wind: .2, waves: 0, night: 1 }, sprout: 'star', markC: ['#ffe27a', '#ffb0d0', '#9fe0ff', '#c8f0a8'], dust: '#e6d8ff', leafC: '#ffe27a', leafK: 'spark', leafCs: ['#ffe27a', '#ffffff', '#ffb0d0'], dabs: ['#ffe27a', '#ffffff', '#cdb8ff'],
   sky2b(g, w) { const V = E.view; if (E.land.lap) for (let k = 0; k < 4; k++) { // 2周目からはオーロラ
     g.beginPath(); for (let i = 0; i <= 14; i++) g.lineTo(V.x + i / 14 * V.w, 250 + k * 44 + sin(i * .62 + E.t * .5 + k * .8) * 58 + sin(i * .27 - E.t * .3) * 40); for (let i = 14; i >= 0; i--) g.lineTo(V.x + i / 14 * V.w, 40 + k * 44 + sin(i * .62 + E.t * .5 + k * .8 - .4) * 58); g.fillStyle = lin(g, 0, 20 + k * 44, 0, 330 + k * 44, ['rgba(120,240,210,0)', alpha(['#6ff0c8', '#7fd4ff', '#b79cff', '#ff9fd8'][(k + E.land.lap) % 4], .36), 'rgba(120,240,210,0)']); g.fill(); }
    for (let i = 0; i < 120; i++) { const h = hash(i, 1), x = V.x + h * V.w, y = V.y + hash(i, 2) * 660; g.fillStyle = `rgba(255,250,226,${.3 + .6 * abs(sin(E.t * (.6 + h) + i))})`; const q = 1.4 + hash(i, 3) * 2.6; g.fillRect(x, y, q, q); }
    const x = 1130 - (E.cam.x - 1070) * .02, y = 230, W = E.land.w, u = W ? smooth((W.t - .3) / .5) : 0; glow(g, x, y, 340, '#ffeeb0', .5 + u * .25); const m = g.createRadialGradient(x - 34, y - 40, 10, x, y, 112); m.addColorStop(0, '#fffbe2'); m.addColorStop(.7, '#ffe9a6'); m.addColorStop(1, '#f2c878'); dot(g, m, x, y, 106, 106); g.fillStyle = 'rgba(224,170,90,.28)'; for (const [a, b, c] of [[-52, -44, 17], [48, -56, 12], [64, 30, 15], [-30, 64, 13]]) ell(g, x + a, y + b, c, c * .85); dot(g, 'rgba(255,130,110,.4)', x - 50, y + 18, 15, 10); ell(g, x + 50, y + 18, 15, 10); g.strokeStyle = g.fillStyle = '#8a5a4a'; g.lineWidth = 6; g.lineCap = 'round'; for (const d of [-30, 30]) { if (u < .5) { g.beginPath(); g.arc(x + d, y - 6, 11, .15 * PI, .85 * PI); g.stroke(); } else { g.beginPath(); g.arc(x + d, y + 6, 12, 1.14 * PI, 1.86 * PI); g.stroke(); } } g.beginPath(); g.arc(x, y + 20, u < .5 ? 8 : 18, .12 * PI, .88 * PI); g.stroke(); },
   far(g, r) { for (let i = 0; i < 6; i++) { const x = i * 341 + r() * 140, y = 560 + r() * 130, w = 150 + r() * 130; A.wrap(g, x, w, () => { for (const [a, b, q] of [[0, .3, .17], [-.17, .17, .19], [.18, .16, .2], [-.32, .05, .15], [.33, .05, .15], [.02, .1, .25]]) K.ball(g, a * w, y + b * w, q * w, '#7f6fcc', { shine: 0 }); dot(g, lin(g, 0, y - 16, 0, y + 16, ['#c3b4f5', '#9484dc']), 0, y, w / 2, w * .1); K.shadow(g, 0, y, w * .3, 6, .2); for (let k = 0; k < 3; k++) { const px = (k - 1) * w * .24; glow(g, px, y - 26, 26, '#ffe9a0', .8, false); g.fillStyle = '#ffeaa0'; K.starPath(g, px, y - 26 - k % 2 * 10, 10); g.fill(); } }); } const n = A.pf(15, 40, 748); A.band(g, n, 690, 920, ['#a58be0', '#6d58b8'], 'rgba(255,230,255,.4)'); },
   mid(g, r) { const b = A.pf(38, 34, 790); A.band(g, b, 740, 980, ['#9a83e0', '#6752b4', '#5a4aa6'], 'rgba(255,225,255,.55)'); for (let i = 0; i < 520; i++) { const x = r() * TW, y = b(x) + 6 + r() * 170; g.fillStyle = ['rgba(255,240,180,.8)', 'rgba(255,200,230,.7)', 'rgba(200,225,255,.7)'][i % 3]; const q = 1.2 + r() * 2.2; ell(g, x, y, q, q); } for (let i = 0; i < 17; i++) { const x = i * 120 + r() * 60, h = 40 + r() * 44, c = ['#ff9fcb', '#8fd0ff', '#c9a6ff'][i % 3]; A.wrap(g, x, 60, () => { const y = b(x) + 8; glow(g, 0, y - h * .5, h, c, .4, false); for (const [a, k] of [[-14, .7], [12, .8], [0, 1]]) { shape(g, lin(g, a - 9, 0, a + 9, 0, [tone(c, .5), c, tone(c, -.25)]), [a - 9, y], [a - 8, y - h * k * .7], [a, y - h * k], [a + 8, y - h * k * .7], [a + 9, y]); } }); } },
   near(g, r) { const f = A.pf(51, 9, 756); A.band(g, f, 740, 1100, ['#d3bdf7', '#a78be0', '#6d58b4'], 'rgba(255,240,255,.8)'); g.save(); A.path(g, f, 1100); g.clip(); K.texture(g, 'sand', 0, 740, TW, 360, .5); wash(g, r, 40, 790, 1080, '#ffe9ff', .1); g.restore(); A.road(g, A.pf(9, 9, 872), 96, '#ffe6b4', r); for (let i = 0; i < 260; i++) { const x = r() * TW, y = 775 + r() * 315, c = ['#fff0a8', '#ffffff', '#ffc4e0', '#bfe4ff'][i % 4], q = 3 + r() * 5; if (i % 5 === 0) { glow(g, x, y, q * 4, c, .5, false); g.fillStyle = c; K.starPath(g, x, y, q * 1.5, r() * 6); g.fill(); } else { dot(g, alpha(c, .7), x, y, q * .4, q * .3); } } },
   spr: {
    stree: [230, 290, (g, r) => { shadow(g, 118, 270, 66, 11, .35, '#2a1f5a'); A.trunk(g, 115, 270, 14, 110, '#8f7ad0'); A.crown(g, [[76, 160, 36], [154, 158, 36], [96, 122, 38], [138, 118, 37], [116, 88, 32], [115, 146, 40]], '#8f86ea', r); for (let i = 0; i < 9; i++) { const x = 62 + r() * 108, y = 78 + r() * 96, c = ['#ffe27a', '#ffb0d0', '#a8e4ff'][i % 3]; glow(g, x, y, 24, c, .8, false); g.fillStyle = c; K.starPath(g, x, y, 11, r() * 6, 5, .55); g.fill(); } }],
    crys: [150, 170, (g, r) => { shadow(g, 78, 152, 58, 10, .35, '#2a1f5a'); glow(g, 75, 100, 74, '#ff9fd0', .5, false); for (const [x, h, a, c] of [[44, 82, -.24, '#8fd0ff'], [106, 88, .22, '#ffb0dc'], [74, 128, 0, '#c9a6ff']]) { g.save(); g.translate(x, 152); g.rotate(a); shape(g, lin(g, -20, 0, 20, 0, [tone(c, .6), c, tone(c, -.25)]), [-17, 0], [-19, -h * .7], [0, -h], [19, -h * .7], [17, 0]); shape(g, 'rgba(255,255,255,.45)', [-10, -6], [-11, -h * .68], [-2, -h * .9], [-3, -6]); g.restore(); } }],
    fg1: [190, 150, (g, r) => { g.translate(95, 144); A.tuft(g, r, '#7f6fd8', 13, 96); for (const [x, y, c] of [[-34, -78, '#ffe27a'], [20, -100, '#ffb0d0']]) { glow(g, x, y, 46, c, .7, false); g.fillStyle = c; K.starPath(g, x, y, 21, .2, 5, .55); g.fill(); } }],
   },
   props(add, r) { for (let x = 110, i = 0; x < 5400; i++) { if (abs(x - 1500) > 200) add(['stree', 'crys', 'crys'][i % 3], x, 776 + r() * 16, .95 + r() * .25); x += 230 + r() * 200; } },
   fg: { s: ['fg1'], gap: 330, y: 1074, par: 1.25 },
   show: {
    up(w, dt) { if (w.every(.16, dt, 6.5)) { const n = w.n++; sfx.note('musicbox', [0, 4, 2, 7, 5, 9, 7, 12, 10, 8, 5, 3][n % 12] + 1, { vol: .09 }); if (n % 6 === 0) sfx.note('pad', [0, 3, 4, 1][(n / 6) % 4], { vol: .11 }); spin({ x: w.x - 300 + E.rand() * 1200, y: 780 + E.rand() * 200, vy: -110 - E.rand() * 90, r: 12, kind: 'spark', color: E.pick(['#ffe27a', '#ffffff', '#ffb0d0', '#a8e4ff']), life: 1.8, sway: 30 }); } },
    sky(g, w) {
     g.lineCap = 'round'; if (w.t < 9) for (let i = 0; i < 26; i++) { const h = hash(i, 11), q = mod(w.t * (.55 + h * .3) + hash(i, 12) * 2, 2), a = q < 1 ? sin(q * PI) * clamp((9 - w.t) / 2, 0, 1) * clamp(w.t * 2, 0, 1) : 0; if (a <= 0) continue; const x = 1500 - h * 1500 - q * 520 + 300, y = -80 + hash(i, 13) * 420 + q * 360, c = ['#fff3b0', '#ffd0e4', '#bfe6ff'][i % 3]; g.globalAlpha = a; for (let k = 0; k < 3; k++) { ink(g, alpha(c, .22 + k * .26), 8 - k * 2.4); pen(g, [x + 190 - k * 62, y - 131 + k * 43], [x, y]); g.stroke(); } glow(g, x, y, 34, c, 1); g.fillStyle = '#fffef0'; K.starPath(g, x, y, 13, w.t * 4 + i); g.fill(); g.globalAlpha = 1; }
     const cx = 660 + sin(E.t * .5) * 24, cy = 350 + sin(E.t * .9) * 16, u = (w.t - 1.6) / 1.6; if (u > 0) { g.save(); g.translate(cx, cy); g.rotate(-.14 + sin(E.t * .7) * .05); for (let i = 0; i < 7; i++) { const [a, b] = LINK[i], q = clamp(u * 7 - i, 0, 1); if (q <= 0) continue; const A0 = CON[a], B0 = CON[b], x = lerp(A0[0], B0[0], q), y = lerp(A0[1], B0[1], q); for (const [lw, al] of [[16, .16], [5, .85]]) { ink(g, `rgba(255,244,200,${al})`, lw); g.beginPath(); g.moveTo(...A0); g.lineTo(x, y); g.stroke(); } } g.fillStyle = `rgba(210,220,255,${.2 * smooth(u - 1)})`; g.beginPath(); for (const i of [0, 1, 2]) g.lineTo(...CON[i]); g.fill(); g.beginPath(); for (const i of [0, 4, 3]) g.lineTo(...CON[i]); g.fill(); CON.forEach(([x, y], i) => { const s = easeBack(clamp(u * 3 - i * .4, 0, 1)); glow(g, x, y, 80 * s, '#fff0b0', .9); g.fillStyle = '#fffbe0'; K.starPath(g, x, y, 24 * s + sin(E.t * 4 + i) * 2, E.t * .6 + i, 5, .5); g.fill(); }); g.restore(); }
    },
   },
  };
  return [hill, nano, town, lake, mount, cloudL, isle, sunset, starL];
 }

 /* ================= 部屋の本体 ================= */
 TOYBOX.room({
  id: '15', slug: 'kamihikoki', accent: '#5aa7f0',
  create(api) {
   const { clamp, lerp, smooth, easeOut, easeBack, mix, alpha, tone, glow, shadow, sfx } = api, A = brushes(api);
   const probeC = api.layer(10, 10), rs = max(1, probeC.width / 10), free = [probeC];
   const mk = (w, h, k, paint) => { const c = free.pop() || api.canvas(1, 1); c.width = ceil(w * k); c.height = ceil(h * k); const g = c.getContext('2d'); g.setTransform(k, 0, 0, k, 0, 0); if (paint) paint(g); return { c, w, h, k }; };
   const E = { t: 0, mw: api.motes(230), ms: api.motes(70), rand: api.rand, pick: api.pick, cam: { x: 0, y: 0, z: 1 }, met: [], air: false, land: null, view: { x: -240, y: -60, w: 1846, h: 1144 } };
   const cam = E.cam, mw = E.mw, ms = E.ms;
   const LANDS = lands(api, A, E), NL = LANDS.length;

   /* ---- 座標 ---- */
   const sx = x => (x - cam.x - 683) * cam.z + 683, sy = y => (y - cam.y - GL) * cam.z + GL, wx = x => (x - 683) / cam.z + 683 + cam.x, wy = y => (y - GL) / cam.z + GL + cam.y;
   E.span = m => [wx(E.view.x) - m, wx(E.view.x + E.view.w) + m]; E.sx = sx; E.sy = sy;
   const worldT = g => { g.translate(683, GL); g.scale(cam.z, cam.z); g.translate(-683 - cam.x, -GL - cam.y); };
   E.put = (g, s, x, y, sc = 1, sway = 0) => { g.save(); g.transform(sc, 0, -sway * sc, sc, x, y); g.drawImage(s.c, -s.w / 2, -(s.h - s.oy), s.w, s.h); g.restore(); };
   E.rays = (g, x, y, R, c, a, n = 12) => { if (E.land.moon) { a *= .4; c = '#cfdcff'; } if (a <= .01) return; g.save(); g.translate(x, y); g.rotate(E.t * .05); const q = g.createRadialGradient(0, 0, 30, 0, 0, R); q.addColorStop(0, alpha(c, a)); q.addColorStop(1, alpha(c, 0)); g.fillStyle = q; g.beginPath(); for (let i = 0; i < n; i++) { const b = i * TAU / n, d = .11 + (i % 3) * .035; g.moveTo(0, 0); g.lineTo(cos(b - d) * R, sin(b - d) * R); g.lineTo(cos(b + d) * R, sin(b + d) * R); } g.fill(); g.restore(); };
   E.fly = (g, x, y, s, c, ph, rot, a = 1) => { if (a <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s); const f = .35 + .65 * abs(sin(ph)); for (const d of [-1, 1]) { g.save(); g.scale(d * f, 1); g.fillStyle = tone(c, d < 0 ? .1 : -.06); g.beginPath(); g.ellipse(11, -8, 12, 10, -.5, 0, TAU); g.ellipse(9, 7, 8, 7, .5, 0, TAU); g.fill(); dot(g, 'rgba(255,255,255,.55)', 12, -9, 5, 4, -.5); g.restore(); } dot(g, '#7a5a4a', 0, 0, 2.2, 8); g.restore(); };
   E.bird = (g, x, y, s, c, ph, rot, a = 1) => { if (a <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(rot); g.scale(s, s); const w = sin(ph), bel = tone(c, .6);
    shape(g, tone(c, -.22), [4, -4], [-8, -20 * w - 8, -26, -40 * w - 2], [-16, -12 * w + 2, -12, 2]); shape(g, tone(c, -.1), [-18, 0], [-42, -7], [-38, 4], [-17, 6]);
    dot(g, c, -2, 0, 22, 11.5, -.04); g.beginPath(); g.arc(19, -6, 10.5, 0, TAU); g.fill(); dot(g, bel, 0, 5, 15, 6); shape(g, '#f7a03c', [28, -9], [39, -4.5], [28, -2]); dot(g, '#3d3040', 22, -8, 2.3, 2.7); dot(g, 'rgba(244,120,106,.5)', 18, -2.5, 3, 2);
    shape(g, tone(c, .18), [9, -3], [2, -24 * w - 6, -14, -46 * w - 4], [-13, -14 * w + 4, -9, 4], [0, 6, 9, -3]); g.restore(); };

   /* ---- 土地の用意（少しずつ焼く） ---- */
   // 2周目は夕方、3周目は月夜。夕焼けの海と星の島は、その色のまま
   const TOD = [{}, { sky: ['#5f7fd8', '#b79be4', '#ffb3a0', '#ffe2a4'], c: '#ff7d4e', a: .2, sun: ['#ffbe70', 1], cloud: ['#ffe6d6', '#cf97c6'] }, { sky: ['#1c2566', '#3a4ba6', '#7a80d4', '#d8bbea'], c: '#3a30b0', a: .4, sun: ['#dbe4ff', .5], cloud: ['#b9c1f2', '#6f79c8'], moon: 1 }];
   function build(n, home) {
    const i = n % NL, d = LANDS[i], lap = floor(n / NL), q0 = d.wet || d.night ? TOD[0] : TOD[lap % 3], seed = 211 + i * 37, o = { n, i, d, lap, home, moon: q0.moon, sky: q0.sky || d.sky, sun: q0.sun ? [d.sun[0], d.sun[1], ...q0.sun] : d.sun, cloud: q0.cloud || d.cloud, spr: {}, props: [], rings: [], marks: [], old: [], jobs: [], w: null, L: d.L, pool: [] };
    const dye = (g, a, x, y, w, h) => { if (!q0.c) return; g.globalCompositeOperation = 'source-atop'; g.fillStyle = alpha(q0.c, q0.a * a); g.fillRect(x, y, w, h); }, fill = c => c && q0.c ? mix(c, q0.c, q0.a) : c;
    o.fill = [fill(d.midFill), fill(d.midFill2 || d.midFill), fill(d.nearFill)];
    // 前に立てた旗と、そのとき会った動物
    o.fl = flags[i].map(q => ({ x: q[0], kind: q[1], t: 9 })); if (!home) { let j = 0; for (const q of o.fl.slice(-5)) { const atS = abs(q.x - d.S) < 560; if (atS && (!i || j > 1)) continue; if (!o.old.some(f => f.kind === q.kind)) o.old.push({ kind: q.kind, x: atS ? d.S + (d.wet ? 800 : 440) + j++ * 128 : q.x - 118, y: GL, run: 0, joy: 0, hop: 0, look: 0, t: 0 }); } }
    const strip = (k, y0, h, sc) => { if (d[k]) o.jobs.push(() => { const s = o[k] = mk(TW, h, sc, g => { g.translate(0, -y0); d[k](g, api.mulberry(seed)); dye(g, k === 'near' ? .75 : 1, 0, y0, TW, h); }); s.y0 = y0; o.pool.push(s); }); };
    strip('near', 700, 400, min(rs, 1.3)); strip('mid', 480, 500, min(rs, 1.15)); strip('mid2', 480, 500, min(rs, 1.15)); strip('far', 380, 540, 1);
    for (const k in d.spr) { const q = d.spr[k]; o.jobs.push(() => { const s = o.spr[k] = mk(q[0], q[1], rs, g => { q[2](g, api.mulberry(seed + k.length * 7 + k.charCodeAt(k.length - 1))); dye(g, q0.moon ? .3 : .6, 0, 0, q[0], q[1]); }); s.oy = q[3] === undefined ? 20 : q[3]; o.pool.push(s); }); }
    o.cl = []; for (let i = 0; i < 2; i++) o.jobs.push(() => { const s = mk(600, 330, 1, g => A.cumulus(g, 300, 302, 560, 262, api.mulberry(40 + i * 9), o.cloud[0], o.cloud[1], 19 + i * 3)); s.oy = 0; o.cl[i] = s; o.pool.push(s); });
    const r = api.mulberry(seed + 5); if (d.props) d.props((s, x, y, sc = 1, fl = 1) => o.props.push({ s, x, y, sc, fl, a: 0, v: 0, ph: r() * 6 }), r); o.props.sort((a, b) => a.y - b.y);
    const alt = [300, 430, 235, 560, 340, 260, 480]; for (let x = (n && !home ? d.S + 1250 : 1480), i = 0; x < d.L - 420; x += 800, i++) o.rings.push({ x, tx: x, y: GL - (home && !i ? (been > 4 ? 450 : 300) : alt[(i + n) % 7]), t: 0, ph: i * 1.3 });
    return o;
   }
   // 雲の輪（にじ色がほんのり）。むこう半分と手前半分
   const ringHalfArt = front => mk(260, 300, rs, g => { const r = api.mulberry(front ? 4 : 9), P = [], RB = ['#ff86a6', '#ffb469', '#ffe27a', '#9fe39a', '#8ccfff', '#b9a4ff']; for (let i = 0; i < 17; i++) { const u = (front ? -PI / 2 : PI / 2) + i / 16 * PI, q = 18 + r() * 8 + (front ? 4 : -2); P.push([130 + cos(u) * 86 + (r() - .5) * 6, 158 + sin(u) * 102 + (r() - .5) * 6, q, RB[min(5, floor(abs((i - 8) / 8) * 5.9))]]); }
    g.fillStyle = front ? '#bccdf0' : '#aebfe6'; for (const [x, y, q] of P) ell(g, x + 1, y + 4, q, q); for (const [x, y, q, c] of P) { const h = g.createRadialGradient(x - q * .35, y - q * .45, q * .1, x, y, q); h.addColorStop(0, '#ffffff'); h.addColorStop(.5, mix(c, '#ffffff', front ? .5 : .3)); h.addColorStop(1, alpha(mix(c, '#ffffff', .3), 0)); dot(g, h, x, y, q, q); }
    if (front) { glow(g, 130, 48, 60, '#fff0a0', .7, false); g.lineJoin = 'round'; for (const [q, c] of [[36, '#ffffff'], [29, '#ffc531'], [15, '#ffe58c']]) { ink(g, g.fillStyle = c, 6); api.starPath(g, 130, 48, q, 0, 5, .56); g.fill(); g.stroke(); } } });
   const ringF = ringHalfArt(1), ringB = ringHalfArt(0);
   const work = (o, all) => { while (o.jobs.length) { o.jobs.shift()(); if (!all) break; } };
   const drop = o => { for (const s of o.pool) { s.c.width = s.c.height = 1; free.push(s.c); } o.pool.length = 0; };
   // 思い出: n=着いた回数 f=土地ごとの旗 m=会った動物 d=羽の絵。知らない形なら、はじめから
   const M = api.memo || {}, arrOf = v => Array.isArray(v) ? v : [], flags = LANDS.map((_, i) => arrOf(arrOf(M.f)[i]).filter(q => Array.isArray(q) && q[0] > 0 && q[0] < 20000 && PEN[q[1]]).slice(-8));
   let visited = M.n > 0 ? min(9999, floor(M.n)) : 0; if ((visited + 1) % NL === 0) visited++; const been = visited; const lap0 = floor(visited / NL) * NL; E.met = arrOf(M.m).filter(k => PEN[k]).slice(-8);
   let land = build(lap0, 1), next = build(visited + 1); work(land, true); E.land = land;
   const save = () => { M.n = visited; M.f = flags; M.m = E.met.slice(); M.c = pl.cnt; M.d = pl.draws.map(q => [q.slot, q.kind, round(q.r * 100) / 100]); };

   /* ---- 状態 ---- */
   let t = 0, mode = 'ready', throws = 0, ringsN = 0, veil = 0, windA = 0, touchT = 9, arr = null, seq = 0, spinN = 0, lastFx = 0, wait = 0;
   const pl = E.pl = { x: 700, y: GL - 214, v: 0, th: .1, da: .1, cut: 0, ph: -.4, ps: 0, s: 1.28, side: 1, roll: -.24, trick: 0, tl: 0, ft: 0, x0: 700, loops: 0, boost: 0, flex: api.spring(0, 150, 9), pop: api.spring(0, 200, 10), cnt: M.c > 0 ? floor(M.c) : 0, draws: arrOf(M.d).filter(q => Array.isArray(q) && SLOT[q[0]] && PEN[q[1]]).slice(0, 8).map(q => ({ slot: q[0], kind: q[1], k: PEN[q[1]][0], c: PEN[q[1]][1], a: 1, r: +q[2] || 0, t: 1 })) };
   const hand = { x: 0, y: 0, vx: 0, vy: 0, pk: 0, pvx: 0, pvy: 0, sx: 0, sy: 0, far: 0, ox: 0, oy: 0, lx: 0, ly: 0 };
   let fr = { kind: 'bunny', x: 700, y: GL, run: 0, joy: 0, hop: 0, look: 0, t: 0 };
   const poro = { x: 470, v: 0, joy: 0, hop: 0, step: 0 }, tr = [], comp = { a: 0, on: 0, leave: 0 }, tint = ['#ffffff'];
   cam.x = 700 - 430;
   const flyS = sfx.hold({ type: 'noise', kind: 'bandpass', f: 500, q: 1.1, vol: 0 }), amb = {}; for (const k of ['birds', 'wind', 'waves', 'night']) amb[k] = sfx.ambience(k, (land.d.amb[k] || 0));
   const windy = i => ({ x: api.range(-300, 1700), y: api.range(120, 780), l: api.range(90, 260), z: api.range(1.1, 1.9) }), winds = Array.from({ length: 9 }, windy);
   const restY = () => GL - (HOLD[fr && fr.kind] || 252), HOLD = { bunny: 262, elephant: 256, mouse: 262, frog: 262 };
   const V0 = 520, G = 900, SCREEN = 1380; // SCREEN=1回で必ず進む長さ

   const puffRing = (x, y, c, n, sp, r, kind = 'puff') => { for (let i = 0; i < n; i++) { const a = i / n * TAU; mw.add({ x: x + cos(a) * 14, y: y + sin(a) * 14, vx: cos(a) * sp, vy: sin(a) * sp, r, kind, color: c, life: .7, drag: 3.2, spin: 2, rot: a }); } };
   const bumpProps = (x, k, rad, y) => { for (const p of land.props) { const d = p.x - x; if (abs(d) < rad) p.v += k * (1 - abs(d) / rad); } };

   /* ---- 投げる ---- */
   function grab(p) {
    mode = 'held'; const X = wx(p.x), Y = wy(p.y); Object.assign(hand, { x: X, y: Y, vx: 0, vy: 0, pk: 0, pvx: 0, pvy: 0, sx: p.x, sy: p.y, far: 0, ox: pl.x - X, oy: pl.y - Y, lx: X, ly: Y });
    pl.pop.kick(2.4); pl.flex.kick(7); sfx.fx('pop', { deg: 2, vol: .8 }); sfx.fx('rub', { vol: .5, deg: 4 }); if (fr) { fr.joy = max(fr.joy, .4); fr.hop = .25; }
    for (let i = 0; i < 5; i++) mw.add({ x: pl.x + api.range(-60, 60), y: pl.y + api.range(-30, 30), vx: api.range(-80, 80), vy: api.range(-120, -20), r: 8, kind: 'spark', color: '#fff2b0', life: .6 });
   }
   function launch(p) {
    let vx = hand.pvx, vy = hand.pvy, sp = hypot(vx, vy); const dx = p.x - p.sx, dy = p.y - p.sy, dl = hypot(dx, dy);
    if (sp < 240) { if (dl > 40) { vx = dx / dl * 260; vy = dy / dl * 260; sp = 260; } else { vx = 200; vy = -60; sp = 180; } }
    let th = atan2(-vy, vx); const k = smooth((sp - 200) / 1900); pl.v = 470 + 600 * k; pl.side = 1; pl.roll = pl.ph; pl.ps = 0;
    if (cos(th) < -.12) { if (th < 0) th += TAU; th = clamp(th, 1.8, 3.35); pl.da = th; pl.side = -1; pl.roll = PI; pl.v = max(pl.v, 620); } else { th = clamp(th, -.6, 1.2); if (k < .4) th = max(th, .16); }
    pl.th = th; mode = 'fly'; pl.ft = 0; pl.x0 = pl.x; const D = land.L + 260 - pl.x; pl.cut = D > (land.home ? 2800 : 2540) && D < 3500 && k < .5 ? 1 : 0; pl.loops = 0; pl.boost = 0; pl.trick = 0; pl.pow = k; throws++; comp.on = 0; comp.leave = 0; tr.length = 0; pl.flex.kick(10 + k * 10); pl.pop.kick(-1.5); seq = 0; pl.saved = 0; E.air = true;
    sfx.fx('whoosh', { vol: .7 + k * .6, deg: k * 5 }); sfx.note('flute', 2 + round(clamp(th, 0, 1.4) * 4), { vol: .1 }); sfx.note('flute', 5 + round(clamp(th, 0, 1.4) * 4), { vol: .09, delay: .12 });
    puffRing(pl.x, pl.y, 'rgba(255,255,255,.75)', 9 + round(k * 7), 130 + k * 220, 12 + k * 8); for (let i = 0; i < 3 + k * 7; i++) mw.add({ x: pl.x, y: pl.y, vx: api.range(-260, 60), vy: api.range(-170, 170), r: api.range(6, 11), kind: 'spark', color: '#fff0a8', life: .8, drag: 2 });
    const nx = land.rings.find(q => !q.t && q.x > pl.x + 700); if (nx && land.w && abs(pl.x - land.d.S) < 200) nx.tx = pl.x + 900; if (fr) { fr.joy = 1; fr.hop = .5; land.old.push(fr); if (land.old.length > 7) land.old.shift(); fr = null; } poro.joy = 1; bumpProps(pl.x, 1.4 + k * 2, 420);
   }
   // 飛んでいる間のタップ: 上のほうなら宙返り、下のほうならきりもみ
   function trick(p) {
    const X = wx(p.x), Y = wy(p.y); pl.flex.kick(8);
    if (mode === 'arrive' || Y > pl.y + 90) { spinN = min(2, spinN + 1); pl.boost = max(pl.boost, .5); sfx.fx('whoosh', { vol: .5, deg: 5 }); [5, 7, 6, 8].forEach((n, i) => sfx.note('musicbox', n + (seq % 3), { vol: .08, delay: i * .07 })); }
    else if (pl.tl < 2 && pl.side > 0) { pl.tl++; if (pl.tl === 1 && pl.trick <= 0) startLoop(); }
    seq++; mw.add({ x: X, y: Y, r: 74, kind: 'ring', color: '#ffffff', life: .55 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + t; mw.add({ x: X, y: Y, vx: cos(a) * 190, vy: sin(a) * 190, r: 11, kind: 'star', color: api.pick(['#fff3a8', '#ffc9dc', '#c9ecff', '#ffffff']), life: .75, drag: 2.4, spin: 4, rot: a }); }
   }
   function startLoop() { pl.trick = TAU; pl.loops++; pl.v = lerp(pl.v, 660, .7); sfx.fx('whoosh', { vol: .6, deg: 2 + pl.loops }); for (let i = 0; i < 6; i++) sfx.note('musicbox', 3 + i + min(4, pl.loops), { vol: .09, delay: i * .09 }); if (comp.a < .1) comp.on = 1; }

   function flight(dt) {
    const cth = cos(pl.th), alt = GL - 26 - pl.y, dist = pl.x - pl.x0; pl.ft += dt; let dth, V = V0;
    if (pl.trick > 0) { // 宙返り: 円をかきながら少し前へ
     const w = min(pl.trick, 6.9 * dt); pl.trick -= w; pl.th += w; pl.v = lerp(pl.v, 700, .08); pl.x += 430 * dt; if (alt < 150) pl.y -= 160 * dt; if (pl.trick <= 0) { pl.th = pl.loops > 3 ? .05 : .22; pl.v = pl.loops > 3 ? 540 : 660; pl.tl = max(0, pl.tl - 1); if (pl.tl > 0) startLoop(); }
    } else {
     const late = pl.ft - 1.6 - pl.pow * 2 + pl.cut * .9; pl.v += (-G * sin(pl.th) - G / 7 * pow(pl.v / V, 2)) * dt; if (pl.boost > 0) { pl.boost -= dt; pl.v += 520 * dt; } pl.v = clamp(pl.v, 150, 1150);
     dth = G * (pl.side * pl.v / (V * V) - cth / pl.v);
     if (pl.side < 0) { dth = min(dth, -3.4); if (cth > .55 && pl.ft > .15) { pl.side = 1; pl.roll = PI; pl.th = atan2(sin(pl.th), cth); pl.v = max(pl.v, 520); } }
     else if (cos(pl.th) > .25 && sin(pl.th) < .95) { dth -= .85 * (atan2(sin(pl.th), cth) - .02); if (alt < 170 && pl.th < -.05 && late < .4) dth += (4 + pl.v / 90) * (1 - alt / 170) * (pl.v > 380 ? 1 : .3); }
     if (pl.y < 130 && sin(pl.th) > 0 && cth > 0) dth -= 5;
     // どの向きに投げても、画面1つ分は前へ: 上がりきったら追い風、落ちてきたら地面の手前で引き起こす
     if (dist < SCREEN && pl.side > 0) { if (cth < .5) pl.x += 330 * (.5 - max(-.5, cth)) * dt; if (alt < 300 && sin(pl.th) < -.35) dth = max(dth, 6.4 * (1.25 - alt / 300)); }
     // 弱い投げも、ひと休みする前に風がもう一度すくい上げる
     if (dist < SCREEN && alt < 135 && pl.side > 0) { dth += 3.2 * clamp(.36 - pl.th, 0, 1); pl.v = max(pl.v, 455); pl.y -= 70 * dt; if (pl.saved < 1) { pl.saved = 1; sfx.note('flute', 3, { vol: .08 }); sfx.note('flute', 6, { vol: .08, delay: .14 }); } if (floor(t * 24) !== floor((t - dt) * 24)) mw.add({ x: pl.x + api.range(-80, 120), y: GL + 10, vx: 120, vy: api.range(-260, -150), r: api.range(6, 11), kind: api.pick(['petal', 'leaf', 'puff']), color: api.pick(['#ffffff', '#d8f5b0', '#fff2b8']), life: 1.1, spin: 4 }); }
     // 雲の輪は少し引きよせる
     for (const q of land.rings) { const dx = q.x - pl.x; if (!q.t && late < 1.4 && dx > 0 && dx < 330 && abs(q.y - pl.y) < 190 && cth > .3) { const a = atan2(pl.y - q.y, dx + 60); dth += (a - pl.th) * 3.4 * (1 - dx / 400); pl.y += (q.y - pl.y) * .9 * dt; } }
     pl.th += clamp(dth, -7, 7) * dt; if (late > 0 && dist > SCREEN - 100) { pl.y += min(230, late * 95) * dt; if (late > .7 && pl.th > .06) pl.th -= 1.9 * dt; }
     if (pl.cut && dist > 700) pl.y += min(420, alt / max(80, land.L - 830 - pl.x) * pl.v) * dt;
    }
    // 雲の門が近いと吸いこまれる
    if (pl.x > land.L - 650) { const u = clamp((pl.x - land.L + 650) / 500, 0, 1); if (pl.trick <= 0) { pl.side = 1; pl.th = lerp(atan2(sin(pl.th), cos(pl.th)), clamp((pl.y - (GL - 330)) / 400, -.5, .6), .1 * u); pl.v = max(pl.v, 640 + u * 420); } }
    const ox = pl.x; pl.x += cos(pl.th) * pl.v * dt; pl.y -= sin(pl.th) * pl.v * dt; pl.roll = lerp(pl.roll, pl.side < 0 ? PI : -.14 + sin(t * 2.2) * .12, pl.side > 0 ? .11 : 0);
    for (const q of land.rings) if (!q.t && ox < q.x && pl.x >= q.x && abs(q.y - pl.y) < 118) hitRing(q);
    if (pl.y > GL - 26) { if (pl.x > land.L - 700) { pl.y = GL - 27; pl.th = .3; pl.v = max(pl.v, 560); } else if (pl.ft < 1.1 || dist < SCREEN - 200) { pl.y = GL - 27; pl.th = .5; pl.v = max(pl.v * .92, 640); pl.flex.kick(9); landFx(pl.x, .8); } else touchDown(); }
   }
   function hitRing(q) {
    q.t = .001; const late = pl.ft > 1.6 + pl.pow * 2; pl.boost = late ? .06 : .16; pl.v = max(pl.v, late ? 520 : 585); pl.th = lerp(pl.th, late ? 0 : .12, .6); pl.flex.kick(9); ringsN++; spinN = max(spinN, 1); comp.on = 1; const n = seq++ % 5;
    [0, 2, 4, 7].forEach((d, i) => sfx.note('bell', d + n + 1, { vol: .1, delay: i * .06 })); sfx.fx('whoosh', { vol: .35, deg: 6 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; mw.add({ x: q.x + cos(a) * 34, y: q.y + sin(a) * 92, vx: 170 + cos(a) * 150, vy: sin(a) * 210, r: api.range(8, 15), kind: i % 2 ? 'spark' : 'star', color: ['#ffe27a', '#ff9db6', '#8fd4ff', '#b7f0a0', '#cbb4ff'][i % 5], life: api.range(.7, 1.2), drag: 2, spin: 3 }); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; mw.add({ x: q.x + cos(a) * 30, y: q.y + sin(a) * 90, vx: cos(a) * 60, vy: sin(a) * 120, r: 26, kind: 'puff', color: 'rgba(255,255,255,.8)', life: .8, drag: 2, fade: .9 }); }
   }
   function touchDown() {
    mode = 'slide'; pl.y = GL - 26; pl.vx = max(160, cos(pl.th) * pl.v * .72); pl.hop = land.d.bounce ? 260 : 120; pl.sl = 0; pl.flex.kick(-9); pl.pop.kick(-2.2); pl.roll = atan2(sin(pl.roll), cos(pl.roll)); pl.side = 1; E.air = false; pl.tl = 0; pl.trick = 0; comp.on = 0; bumpProps(pl.x, 2.4, 300); landFx(pl.x, 1);
    if (!fr) callFriend();
   }
   function landFx(x, k) {
    const s = land.d.sprout; if (s === 'splash') { sfx.fx('splash', { vol: .6 * k }); for (let i = 0; i < 12; i++) mw.add({ x, y: GL - 6, vx: api.range(-190, 190), vy: api.range(-330, -120), g: 760, r: api.range(5, 10), kind: 'drop', color: '#dff5ff', life: .8 }); mw.add({ x, y: GL, r: 110, kind: 'ring', color: '#ffffff', life: .8 }); }
    else { sfx.fx('thud', { vol: .35 * k, deg: 4 }); for (let i = 0; i < 9; i++) mw.add({ x: x + api.range(-30, 60), y: GL + 6, vx: api.range(-70, 190), vy: api.range(-150, -30), g: 120, r: api.range(10, 20), kind: i % 3 ? 'puff' : 'leaf', color: i % 3 ? alpha(land.d.dust || '#fff6d8', .7) : (land.d.leafC || '#a8dd6c'), life: .8, drag: 1.6, spin: 3 }); }
   }
   const nextKind = (x = pl.x) => { const L = land.d.friends, q = L.filter(k => !land.old.some(f => f.kind === k && abs(f.x - x) < 1500)), Q = q.length ? q : L; return Q[(throws + visited) % Q.length]; };
   function callFriend() { const kind = nextKind(); fr = { kind, x: max(pl.x + 520, wx(E.view.x + E.view.w) + 90), y: GL, run: 0, joy: .5, hop: 0, look: 0, t: 0 }; }

   /* ---- 新しい土地へ ---- */
   function enterLand() {
    drop(land); work(next, true); land = E.land = next; visited++; next = build(visited + 1); const keep = pl.x; pl.x = 0; pl.th = atan2(sin(pl.th), cos(pl.th)); const y0 = clamp(pl.y, 380, 600); cam.x += pl.x - keep; for (const q of tr) q.x += pl.x - keep; for (const m of mw.list) m.x += pl.x - keep; poro.x = -500; for (const k in amb) amb[k].set(land.d.amb[k] || 0);
    mode = 'arrive'; pl.tl = 0; pl.trick = 0; arr = { t: 0, d: 2.25, y: y0, o: pl.y - y0 }; save(); fr = { kind: E.host = nextKind(land.d.S), x: land.d.S + 210, y: GL, run: 0, joy: .6, hop: 0, look: 0, t: 0 }; [0, 2, 3, 5].forEach((n, i) => sfx.note('pad', n + 5, { vol: .07, delay: i * .1, dur: 1.6 })); comp.on = 1;
   }
   function arriveStep(dt) {
    arr.t += dt; const u = clamp(arr.t / arr.d, 0, 1), S = land.d.S, X0 = 0, Y1 = GL - 26, h = (a, b, m0, m1, q) => (2 * q * q * q - 3 * q * q + 1) * a + (q * q * q - 2 * q * q + q) * m0 + (-2 * q * q * q + 3 * q * q) * b + (q * q * q - q * q) * m1;
    const nx = h(X0, S, 1750, 900, u), ny = h(arr.y, Y1, -520, 240, u) - sin(u * PI * 3) * 42 * (1 - u) + arr.o * (1 - smooth(arr.t / 1.1)), dx = nx - pl.x, dy = ny - pl.y; if (dx * dx + dy * dy > .5) pl.th = lerp(pl.th, clamp(atan2(-dy, max(.5, dx)), -.9, .9), .25); pl.x = nx; pl.y = ny; pl.v = hypot(dx, dy) / dt; pl.roll = lerp(atan2(sin(pl.roll), cos(pl.roll)), 0, .1);
    if (u > .34 && u - dt / arr.d <= .34) spinN = 1; if (u >= 1) { touchDown(); welcome(); }
   }
   function welcome() {
    land.w = { t: 0, x: pl.x, n: 0, every(p, dt, end) { return this.t < end && floor(this.t / p) !== floor((this.t - dt) / p); } }; if (land.d.show && land.d.show.start) land.d.show.start(land.w);
    api.spark(sx(pl.x) + 60, sy(pl.y) - 60); sfx.fx('cheer', { vol: .9 }); poro.joy = 1; if (fr) { fr.joy = 1; fr.hop = .5; } for (const f of land.old) if (abs(f.x - pl.x) < 1100) { f.joy = 1; f.hop = .7; }
   }

   /* ---- 拾って、絵を足して、返す ---- */
   const seen = q => !q.t || q.t > 5; // 見えている輪
   function pickUp() { mode = 'pick'; pl.pt = 0; pl.px = pl.x; pl.py = pl.y; if (!fr) callFriend(); fr.fx = fr.x; fr.side = fr.x > pl.x ? 1 : -1; if (land.w && land.w.t < 3) return;
    // 近くの輪は、つぎの目あてとして前へすべっていく（持っている飛行機や顔に重ならない）
    let k = 0, e = -1e9; for (const q of land.rings.filter(q => seen(q) && q.x > pl.x - 420).sort((a, b) => a.x - b.x)) { if (q.x < pl.x + 1250) { q.tx = pl.x + 790 + k * 760; q.ty = GL - (k ? 420 : 330); if (q.tx > land.L - 380) q.ty = GL - 640; k++; } else if (q.tx < e + 760) { q.tx = e + 760; if (q.tx > land.L - 420) land.rings.splice(land.rings.indexOf(q), 1); } e = q.tx; } }
   function pickStep(dt) {
    const a0 = pl.pt; pl.pt += dt; const T1 = .5, T2 = .84, T3 = .86, u = clamp(pl.pt / T1, 0, 1); fr.x = lerp(fr.fx, pl.px, easeOut(u)); fr.run = u < 1 ? 1 : 0;
    if (pl.pt > T1) { const e = clamp((pl.pt - T1) / (T2 - T1), 0, 1), q = smooth(e) + sin(e * PI) * e * .12; pl.x = pl.px; pl.y = lerp(pl.py, restY(), q); pl.th = lerp(pl.th, .12, .2); pl.roll = lerp(pl.roll, -.24, .2); if (a0 <= T1) { sfx.fx('pop', { vol: .6 }); fr.hop = .3; } }
    if (a0 < T3 && pl.pt >= T3) { addDraw(fr.kind); mode = 'ready'; wait = 0; fr.joy = .9; fr.t = 0; }
   }
   // 着いた所に、拾った動物の旗を立てる。花や星もさく
   function plant(kind) {
    const F = flags[land.i]; let x = round(pl.x + 122), n = 0; while (n++ < 4 && F.some(q => abs(q[0] - x) < 70)) x += 78; const j = F.findIndex(q => abs(q[0] - x) < 70); if (j >= 0) { F.splice(j, 1); land.fl.splice(j, 1); } if (F.length > 7) { F.shift(); land.fl.shift(); }
    F.push([x, kind]); land.fl.push({ x, kind, t: 0 }); sfx.note('wood', 4, { vol: .12, delay: .1 }); if (land.d.sprout !== 'splash') for (let i = 0; i < 4; i++) { land.marks.push({ x: pl.x + [-150, -74, 200, 268][i], y: GL + [52, 74, 60, 40][i], k: land.d.sprout, c: api.pick(land.d.markC || ['#ff8fae', '#ffd357', '#ffffff', '#b79cff', '#ff9f6b']), t: -.12 * i, r: i, n: 5 + i % 3 }); if (land.marks.length > 36) land.marks.shift(); }
   }
   function addDraw(kind) {
    plant(kind);
    const [k, c] = PEN[kind], n = pl.cnt | 0; pl.cnt = n + 1; const slot = n % 8, i = pl.draws.findIndex(q => q.slot === slot); if (i >= 0) pl.draws.splice(i, 1); pl.draws.push({ slot, kind, k, c, a: 0, r: api.range(-.35, .35), t: 0 });
    if (!E.met.includes(kind)) E.met.push(kind); if (E.met.length > 8) E.met.shift(); save(); for (let j = 0; j < 3; j++) sfx.fx('rub', { vol: .7, deg: 3 + j, delay: j * .09 }); sfx.note('marimba', 5 + n % 5, { vol: .13, delay: .28 }); sfx.fx('giggle', { vol: .7, delay: .34 }); pl.pop.kick(2);
    for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; mw.add({ x: pl.x - 20, y: pl.y, vx: cos(a) * 170, vy: sin(a) * 130 - 40, r: 10, kind: j % 2 ? 'star' : 'spark', color: j % 2 ? c : '#fff2b0', life: .8, drag: 2, spin: 3 }); }
   }

   /* ---- 的を外したタップにも、その場らしい返事 ---- */
   function touchWorld(p) {
    const X = wx(p.x), Y = wy(p.y); let hit = false; touchT = 0; pl.pop.kick(.9); pl.flex.kick(3);
    for (const f of [fr, ...land.old]) if (f && abs(f.x - X) < 90 && Y > GL - 200 && Y < GL + 30) { f.hop = .5; f.joy = 1; hit = true; sfx.fx('giggle'); break; }
    if (!hit && abs(poro.x - X) < 80 && Y > GL - 140 && Y < GL + 50) { poro.hop = .5; poro.joy = 1; hit = true; sfx.fx('giggle', { deg: 2 }); }
    if (!hit) for (let i = land.props.length - 1; i >= 0; i--) { const q = land.props[i], s = land.spr[q.s]; if (s && abs(q.x - X) < s.w * .42 * q.sc && Y < q.y + 10 && Y > q.y - s.h * .92 * q.sc) { q.v += 3.4 * (X < q.x ? 1 : -1); hit = true; sfx.note('wood', 3 + i % 5, { vol: .12 }); for (let j = 0; j < 7; j++) mw.add({ x: X + api.range(-50, 50), y: Y + api.range(-30, 30), vx: api.range(-60, 60), vy: api.range(-60, 10), g: 90, r: api.range(8, 13), kind: land.d.leafK || 'leaf', color: api.pick(land.d.leafCs || ['#8ccb55', '#b7e07a', '#ffe27a']), life: 1.6, sway: 50, spin: 3, rot: api.range(0, 6) }); break; } }
    if (Y > 748) { if (Y < 830 || Y > 912 || !hit) { land.marks.push({ x: X, y: max(Y, 772), k: land.d.sprout, c: api.pick(land.d.markC || ['#ff8fae', '#ffd357', '#ffffff', '#b79cff', '#ff9f6b']), t: 0, r: api.range(0, 6), n: 5 + floor(api.range(0, 3)) }); if (land.marks.length > 36) land.marks.shift(); sfx.note('marimba', round(clamp((p.x - 100) / 130, 0, 9)), { vol: .13 }); if (land.d.sprout === 'splash') sfx.fx('drop'); } for (let j = 0; j < 6; j++) mw.add({ x: X, y: Y, vx: api.range(-120, 120), vy: api.range(-190, -50), g: 330, r: api.range(5, 9), kind: 'dot', color: api.pick(land.d.dabs || ['#c8ef8a', '#fff6c8', '#ffffff']), life: .7 }); }
    else if (!hit) { for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; mw.add({ x: X + cos(a) * 20, y: Y + sin(a) * 12, vx: cos(a) * 60, vy: sin(a) * 34, r: 26, kind: 'puff', color: alpha(land.d.cloud[0], .8), life: 1.5, drag: 1.4, fade: .9 }); } sfx.note('flute', round(clamp((820 - p.y) / 90, 0, 8)) + 2, { vol: .07, dur: .3 }); mw.add({ x: X, y: Y, vx: 210, vy: -60, r: 12, kind: 'spark', color: '#ffffff', life: .8 }); }
    mw.add({ x: X, y: Y, r: 62, kind: 'ring', color: '#ffffff', life: .45 }); if (fr) fr.look = 1.2;
   }

   /* ================= 毎コマ ================= */
   function update(dt) {
    t += dt; E.t = t; touchT += dt; const calm = mode === 'ready' || mode === 'pick'; if (throws && calm && floor(t * 8) !== floor((t - dt) * 8)) work(next, false);
    mw.update(dt); ms.update(dt); pl.flex.step(dt); pl.pop.step(dt); if (land.w) { const w = land.w, s = land.d.show; w.t += dt; if (s && s.up) s.up(w, dt); }
    // 機体
    if (mode === 'held') {
     const k = .5; pl.x = lerp(pl.x, hand.x + hand.ox, k); pl.y = lerp(pl.y, hand.y + hand.oy, k); hand.ox *= .9; hand.oy = lerp(hand.oy, -18, .1);
     const ivx = (hand.x - hand.lx) / dt, ivy = (hand.y - hand.ly) / dt; hand.lx = hand.x; hand.ly = hand.y; hand.vx = lerp(hand.vx, ivx, .45); hand.vy = lerp(hand.vy, ivy, .45); const sp = hypot(hand.vx, hand.vy); hand.pk *= .94; if (sp >= hand.pk) { hand.pk = sp; hand.pvx = hand.vx; hand.pvy = hand.vy; } else { hand.pvx *= .94; hand.pvy *= .94; }
     pl.ps = lerp(pl.ps, hand.vx < -420 ? PI : hand.vx > -60 ? 0 : pl.ps, .16); pl.th = lerp(pl.th, clamp(-hand.vy / 1500, -.55, .65) + .12, .2); pl.roll = lerp(pl.roll, -.3 + clamp(hand.vy / 2600, -.4, .4) + sin(t * 7) * .04, .2); pl.flex.to = clamp(sp / 2600, 0, .7); if (sp > 700 && floor(t * 30) !== floor((t - dt) * 30)) mw.add({ x: pl.x - 40, y: pl.y, vx: -hand.vx * .1, vy: -hand.vy * .1, r: 9, kind: 'puff', color: 'rgba(255,255,255,.6)', life: .4 });
    } else if (mode === 'fly') flight(dt); else if (mode === 'arrive') arriveStep(dt);
    else if (mode === 'slide') { pl.sl += dt; pl.x += pl.vx * dt; pl.vx *= exp(-4.2 * dt); if (pl.hop) { pl.y -= pl.hop * dt; pl.hop -= 1150 * dt; if (pl.y >= GL - 26) { pl.y = GL - 26; pl.hop = pl.hop < -190 ? -pl.hop * .5 : 0; if (pl.hop) landFx(pl.x, .5); } } pl.th = lerp(atan2(sin(pl.th), cos(pl.th)), pl.hop > 0 ? .14 : 0, .16); pl.roll = lerp(pl.roll, .1, .1); if (pl.sl > .5 && !pl.hop) pickUp(); }
    else if (mode === 'pick') pickStep(dt);
    else { wait += dt; const b = sin(t * 2.1), y = restY() + b * 7; pl.x = lerp(pl.x, fr.x + 4, .2); pl.y = lerp(pl.y, y, .2); pl.th = lerp(pl.th, .13 + sin(t * 2.1 + .8) * .05, .15); pl.roll = lerp(pl.roll, -.24 + sin(t * 1.3) * .1, .1); pl.ps = lerp(pl.ps, 0, .2); pl.flex.to = .1 + b * .12; if (floor(t / 1.7) !== floor((t - dt) / 1.7)) mw.add({ x: pl.x + api.range(-70, 90), y: pl.y + api.range(-34, 20), r: 13, kind: 'spark', color: '#fff6c8', life: .8, spin: 1.5 }); }
    if (mode === 'fly' || mode === 'arrive') { pl.flex.to = clamp(pl.v / 900 - .3, 0, .8) + (pl.trick > 0 ? .5 : 0); pl.s = lerp(pl.s, 1.2, .06); } else { pl.s = lerp(pl.s, mode === 'held' ? 1.36 : mode === 'slide' ? 1.12 : 1.28, .12); if (mode !== 'held') pl.flex.to = pl.flex.to * .9; }
    if (spinN > 0) { pl.spin = (pl.spin || 0) + dt * 10.5; if (pl.spin >= TAU) { pl.spin = 0; spinN--; } } pl.ph = pl.roll + (pl.spin || 0);
    for (const q of pl.draws) if (q.a < 1) { q.t += dt; q.a = easeBack(clamp(q.t / .38, 0, 1)); }
    const dA = pl.th - pl.da; pl.da += clamp(atan2(sin(dA), cos(dA)), -.24, .24); // 見える向きは、はねても1コマで変わらない
    // 軌跡
    if (mode === 'fly' || mode === 'arrive' || mode === 'slide') tr.push({ x: pl.x - cos(pl.da) * 60, y: pl.y + sin(pl.da) * 60, n: pl.da, r: pl.ph, v: pl.v }); else tr.splice(0, 4); if (tr.length > 100) tr.shift(); if (mode === 'slide') tr.splice(0, 4);
    // 輪・小物のゆれ
    for (const q of land.rings) { if (q.t) { q.t += dt; if (q.t > 5 && q.t < 5 + dt * 1.5 && (mode !== 'fly' && abs(q.x - pl.x) < 520 || land.rings.some(o => o !== q && seen(o) && min(abs(o.x - q.x), abs(o.tx - q.x)) < 560))) q.t = 5; if (q.t > 6) q.t = 0; } if (q.tx !== q.x) q.x += clamp((q.tx - q.x) * .08, -24, 24); if (q.ty) q.y = lerp(q.y, q.ty, .08); }
    const [a0, a1] = E.span(200); for (const q of land.props) if (q.x > a0 && q.x < a1) { if (E.air && abs(q.x - pl.x) < 90 && pl.y > 480) q.v += 5 * dt * (1 + (pl.y - 480) / 200); q.v += (-q.a * 60 - q.v * 3.2) * dt; q.a += q.v * dt; }
    for (const m of land.marks) m.t += dt; for (const f of land.fl) f.t += dt;
    if (land.moon && land.w && land.w.t < 7) skyFlowers(dt);
    // みんな
    const near = f => { f.t += dt; f.hop = max(0, f.hop - dt); f.joy = max(mode === 'held' && f === fr ? .3 : 0, f.joy - dt * (f === fr ? .3 : .22)); f.look = max(0, f.look - dt); }; if (fr) near(fr); land.old.forEach(near);
    // 見送りの動物どうしは、重ならないように歩いてよける
    for (const f of land.old) { let m = 0; for (const o of [fr, abs(poro.v) < 60 ? poro : null, ...land.old]) if (o && o !== f) { const q = f.x - o.x; if (abs(q) < (f.run ? 132 : 116)) m += o === fr || o === poro ? (q > 60 ? 1 : -1) : q > 0 || (q === 0 && land.old.indexOf(f) > land.old.indexOf(o)) ? 1 : -1; } f.run = m ? 1 : 0; if (m) { f.side = m < 0 ? 1 : -1; f.x += (m < 0 ? -210 : 210) * dt; } }
    if (mode === 'fly' && !fr && (pl.ft > 1.6 && pl.y > 520 && sin(pl.th) < 0)) callFriend(); if (fr && mode === 'fly') fr.x = max(fr.x, pl.x + 240);
    const px = mode === 'fly' || mode === 'arrive' ? pl.x - 250 : pl.x - 232, d = px - poro.x, tv = clamp(d * 3, -300, 900); if (poro.x < pl.x - 1300) poro.x = pl.x - 1300; poro.v = lerp(poro.v, abs(d) < 6 ? 0 : tv, .12); if (mode !== 'held') poro.x += poro.v * dt; poro.step += abs(poro.v) * dt * .045; poro.joy = max(land.w && land.w.t < 5 ? .9 : 0, poro.joy - dt * .45); poro.hop = max(0, poro.hop - dt);
    if (abs(poro.v) > 260 && floor(t * 9) !== floor((t - dt) * 9)) mw.add({ x: poro.x - 16, y: GL + 24, vx: -40, vy: -34, r: 12, kind: 'puff', color: alpha(land.d.dust || '#fff6d8', .6), life: .5, fade: .9 });
    // なかまの鳥たち
    if (mode === 'fly' && pl.ft > .7) comp.on = 1; comp.a = clamp(comp.a + (comp.on && E.air ? dt * .9 : -dt * .8), 0, 1); comp.leave = E.air ? 0 : comp.leave + dt;
    // 雲の門
    if (mode === 'fly' && pl.x > land.L + 260) enterLand(); const vt = mode === 'fly' ? smooth((pl.x - land.L + 260) / 480) : mode === 'arrive' ? 1 - smooth((pl.x - 60) / 520) : 0; veil = vt;
    // カメラ
    const fly = mode === 'fly' || mode === 'arrive', h = GL - pl.y, zt = fly ? lerp(1, .8, smooth((h - 190) / 520)) : 1; cam.z += (zt - cam.z) * (1 - exp(-dt * (fly ? 1.9 : 2.6)));
    const lead = mode === 'fly' ? 470 : mode === 'arrive' ? 520 : 430, tx = (mode === 'held' ? (fr ? fr.x : pl.x) : pl.x) - lead; cam.x += (tx - cam.x) * (1 - exp(-dt * (fly ? lerp(1.5, 5.5, smooth(pl.ft / 1.2 + (mode === 'arrive' ? 1 : 0))) : mode === 'held' ? 1 : 3.4))); cam.y = lerp(cam.y, fly ? min(0, (pl.y - 190) * .7) : 0, .08);
    for (const q of winds) { q.x -= (60 + (fly ? pl.v * 1.5 : 0)) * q.z * dt; if (q.x < -520) { q.x = 1700 + api.range(0, 300); q.y = api.range(100, 780); q.l = api.range(90, 260); } } windA = lerp(windA, fly ? clamp(pl.v / 900, .25, .9) : .12, .05);
    if (floor(t * 20) !== floor((t - dt) * 20)) flyS.set({ f: 300 + (fly ? pl.v * .9 : 0), vol: fly ? clamp(pl.v / 9000, .01, .09) : 0 });
    const am = land.d.air; if (am) am(dt);
   }

   /* ================= 絵 ================= */
   function strip(g, s, cx, q, view, fill) {
    const z = lerp(1, cam.z, q), dy = cam.y * q; g.save(); g.translate(683, GL); g.scale(z, z); g.translate(-683, -GL - dy); const x0 = (view.x - 683) / z + 681, x1 = (view.x + view.w - 683) / z + 685; let x = x0, n = 0;
    while (x < x1 && n++ < 6) { const u = mod(x + cx, TW), w = min(TW - u, x1 - x) + .001; g.drawImage(s.c, u * s.k, 0, min(w, TW - u) * s.k, s.c.height, x, s.y0, w + .7, s.h); x += w; }
    if (fill) { const b = (view.y + view.h - GL) / z + GL + dy - s.y0 - s.h + 2; if (b > 0) { g.fillStyle = fill; g.fillRect(x0, s.y0 + s.h - 1, x1 - x0, b); } } g.restore();
   }
   function ringHalf(g, q, front) {
    const a = q.t ? clamp((q.t - 5) / 1, 0, 1) : 1, b = q.t && q.t < .5 ? q.t / .5 : 0; if (a <= 0 && !b) return; const s = b ? 1 + easeOut(b) * .5 : easeBack(a), al = b ? 1 - b : a; g.save(); g.globalAlpha *= al; g.translate(q.x, q.y + sin(t * 1.4 + q.ph) * 7); g.rotate(.14 + sin(t * 1.1 + q.ph) * .05); g.scale(s, s);
    const r = front ? ringF : ringB; if (land.d.night) glow(g, 0, 0, 170, '#cfd8ff', .25); g.drawImage(r.c, -130, -158, 260, 300); g.restore();
   }
   function trail(g) {
    const n = tr.length; if (n < 3) return; const cols = ['#ffffff', '#ffffff', ...pl.draws.map(q => q.c)], m = cols.length; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const st = max(0, n - (E.air ? 100 : 60)), CH = 5, seg = ceil((n - st) / CH);
    for (let c = 0; c < CH; c++) { const i0 = st + c * seg, i1 = min(n - 1, i0 + seg); if (i1 <= i0) continue; const u = (c + 1) / CH; g.globalAlpha = pow(u, 1.5) * .85 * min(1, n / 30); for (let j = 0; j < m; j++) { const off = m === 1 ? 0 : (j / (m - 1) - .5); ink(g, j > 1 ? tone(cols[j], .25) : '#ffffff', (m > 4 ? 6 : 8) * u + 1.5); g.beginPath(); for (let i = i0; i <= i1; i += 2) { const q = tr[i], w = off * (24 + m * 7) * cos(q.r); g.lineTo(q.x - sin(q.n) * w, q.y - cos(q.n) * w); } const q = tr[i1], w = off * (24 + m * 7) * cos(q.r); g.lineTo(q.x - sin(q.n) * w, q.y - cos(q.n) * w); g.stroke(); } } g.restore();
   }
   function comps(g) {
    if (comp.a <= .01) return; const d = land.d.comp, n = 3 + min(3, ringsN % 4), N = tr.length; for (let i = 0; i < n; i++) { const k = max(0, N - 14 - i * 13), q = tr[k] || pl, e = easeOut(clamp(comp.a * 1.5 - i * .12, 0, 1)), side = i % 2 ? 1 : -1, lv = comp.leave, x = q.x - 60 - i * 34 - (1 - e) * 620 + lv * 700, y = q.y + side * (74 + i * 16) + sin(t * 2.4 + i * 1.7) * 14 - (1 - e) * 240 - lv * 420, a = clamp(e * 1.6, 0, 1), c = d[1][i % d[1].length], rot = clamp(-(q.n ? atan2(sin(q.n), cos(q.n)) : 0), -3.2, 3.2) * (d[0] === 'fly' ? .3 : 1);
     if (d[0] === 'fly') E.fly(g, x, y, 1.25, c, t * 13 + i, rot + .3, a); else if (d[0] === 'plane') { g.save(); g.globalAlpha *= a; plane(g, api, { x, y, s: .42, lite: 1, th: q.n || 0, ph: q.r || 0, hi: tone(c, .35), lo: tone(c, -.2), stripe: '#ffffff' }); g.restore(); } else if (d[0] === 'star') { glow(g, x, y, 46, c, .8 * a); g.save(); g.globalAlpha *= a; g.fillStyle = c; api.starPath(g, x, y, 17, t * 2 + i); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; api.starPath(g, x - 2, y - 3, 8, t * 2 + i); g.fill(); g.restore(); } else E.bird(g, x, y, 1.05, c, t * 11 + i * 1.4, rot, a); }
   }
   function tub(g, x, y, c, s) { g.save(); g.translate(x, y); g.scale(s, s); dot(g, 'rgba(255,255,255,.5)', 0, 12, 74, 11); shape(g, lin(g, -56, 0, 56, 0, [tone(c, .35), c, tone(c, -.28)]), [-58, -26], [-52, 14, -34, 17], [34, 17], [52, 14, 58, -26], [0, -12, -58, -26]); ink(g, tone(c, .55), 7); g.lineCap = 'round'; pen(g, [-58, -26], [0, -12, 58, -26]); g.stroke(); ink(g, 'rgba(255,255,255,.5)', 4); pen(g, [-50, -4], [0, 8, 50, -4]); g.stroke(); g.restore(); }
   function drawFriend(g, f, i) {
    const cur = f === fr, wet = land.d.wet ? smooth((abs(f.x - land.d.S) - 330) / 110) : 0, hop = f.hop > 0 ? abs(sin(f.hop * 12.5)) * 30 : 0, run = f.run ? sin(t * 26) : 0, ho = cur && (mode === 'ready' || (mode === 'pick' && pl.pt > .5)) ? 1 : 0, bob = sin(t * 1.8 + f.x * .01) * 5 * wet, y = GL + bob - hop - (f.run ? abs(run) * 12 : 0) - wet * 6 + (E.ride ? E.ride(f.x) : 0);
    if (wet < .5) shadow(g, f.x, GL + 3, 52 - hop * .4, 12, .32, '#2a3a5a'); api.friend(g, f.kind, { x: f.x, y, s: 1.42, joy: f.joy, arm: ho ? 1 : undefined, step: run, flip: f.run && f.side > 0, t: t + i, lookX: clamp((pl.x - f.x) / 260, -1, 1), lookY: ho ? -.8 : clamp((pl.y - GL + 100) / 240, -1, 1), blink: mod(t + i * .9, 4.1) < .13, tilt: f.run ? -.08 * (f.side || 1) : 0 }); if (wet > .02) tub(g, f.x, GL + 10 + bob, PEN[f.kind][1], wet);
   }
   function drawPoro(g) {
    const wet = land.d.wet ? smooth((abs(poro.x - land.d.S) - 330) / 110) : 0, run = clamp(abs(poro.v) / 260, 0, 1), hop = poro.hop > 0 ? abs(sin(poro.hop * 12.5)) * 26 : 0, bob = (sin(t * 1.9 + 2) * 5 - 6) * wet, y = GL + 14 - hop - abs(sin(poro.step)) * 9 * run + bob + (E.ride ? E.ride(poro.x) : 0), look = calmLook() && poro.joy < .3 && run < .1 && wait > 1.6, s = 1.12, lx = clamp((pl.x - poro.x) / 300, -1, 1), ly = clamp((pl.y - GL + 70) / 300, -1, 1);
    if (wet < .5) shadow(g, poro.x, GL + 16, 46, 11, .32, '#2a3a5a'); api.buddy(g, { x: poro.x, y, s, joy: poro.joy, step: sin(poro.step) * run, tilt: run * .1, lookX: look ? .7 : lx, lookY: look ? -.3 : ly, t, blink: mod(t, 3.7) < .13 });
    if (look) { g.save(); g.translate(poro.x + 5, y - 53 * s); g.rotate(-.12 + sin(t * .7) * .05); g.scale(s, s); for (const d of [-1, 1]) { g.fillStyle = lin(g, 0, -9, 0, 9, ['#7d8fc4', '#46548c']); api.rr(g, d * 13 - 9, -9, 19, 18, 6); g.fill(); dot(g, '#cfeaff', d * 13 + 1, 0, 6, 6.4); dot(g, 'rgba(255,255,255,.9)', d * 13 - 1, -2, 2, 2); } g.fillStyle = '#5b6aa6'; g.fillRect(-5, -4, 10, 7); dot(g, '#d58a4d', -24, 6, 8, 7); ell(g, 25, 6, 8, 7); g.restore(); }
    if (wet > .02) tub(g, poro.x, GL + 20 + bob * .8, '#e4574f', .84 * wet);
   }
   const calmLook = () => mode === 'ready';
   // 旗: 白い布に、動物（丘では土地）の絵
   const FC = {};
   function flag(g, x, y, s, k, c, a, buoy) {
    if (a <= .01) return; const key = k + c, C = FC[key] ||= mk(104, 84, rs, q => {
     ink(q, tone(c, .1), 9); q.lineJoin = 'round'; pen(q, [8, 10], [40, 6, 92, 16], [84, 44, 92, 72], [42, 62, 8, 72]); q.closePath(); q.stroke(); q.fillStyle = lin(q, 8, 0, 92, 0, ['#ffffff', '#fff3dd', '#ffffff']); q.fill(); q.translate(48, 40); q.scale(20, 20); ink(q, q.fillStyle = c, .3); DOODLE[k](q, '#fff7d8'); });
    FC.pole ||= mk(60, 176, rs, q => { shadow(q, 30, 166, 24, 6, .28); q.fillStyle = lin(q, 21, 0, 31, 0, ['#f0c795', '#b07a4c']); api.rr(q, 21, 12, 10, 154, 5); q.fill(); dot(q, '#ffd76a', 26, 11, 8, 8); });
    const w = sin(t * 3.2 + x * .02); g.save(); g.translate(x, y); g.scale(s, s * a); if (buoy) shape(g, lin(g, -22, 0, 22, 0, [tone(c, .3), tone(c, -.2)]), [-24, 0], [0, -34, 24, 0], [0, 14, -24, 0]); g.drawImage(FC.pole.c, -26, -166, 60, 176); g.transform(1 + w * .04, w * .07, 0, 1, 4, -156); g.drawImage(C.c, -8, 0, 104, 84); g.restore();
   }
   // 丘には、旅で着いた土地の旗がならぶ
   const TRIP = [, ['flower', '#f5ac12'], ['heart', '#ff7288'], ['fish', '#3fa6f2'], ['leaf', '#f2793a'], ['swirl', '#8f7df0'], ['sun', '#ff9a34'], ['wave', '#2a9fcb'], ['star', '#6a5cd6']];
   function homeFlags(g) { const n = min(NL - 1, land.home ? been : NL - 1), x0 = land.home ? 858 : land.d.S + 120; for (let i = 1; i <= n; i++) flag(g, x0 + (i - 1) * 86, 784 + (i % 2) * 10, .86, TRIP[i][0], TRIP[i][1], 1); }
   function moonSky(g) { const q = land.sun, y = q[1] - cam.y * .1; for (let k = 0; k < 3; k++) { g.fillStyle = alpha('#ffffff', .5 + .4 * sin(t * 1.7 + k * 2.1)); g.beginPath(); for (let i = k; i < 42; i += 3) { const x = -230 + (i * 337.7) % 1830, z = -40 + (i * 191.3) % 480 - cam.y * .1, r = 1.8 + (i * 7 % 5) * .55; g.moveTo(x + r, z); g.arc(x, z, r, 0, TAU); } g.fill(); } }
   // 月夜のごほうびには、空に光の花がひらく
   function skyFlowers(dt) {
    const w = land.w; if (!w.every(.62, dt, 6.5)) return; const x = api.range(260, 1240), y = api.range(120, 380), c = api.pick(['#ffd76a', '#ff9dc0', '#8fd8ff', '#b8f0a0', '#d0b4ff']); sfx.note('musicbox', 4 + floor(w.t * 1.6) % 6, { vol: .07 });
    ms.add({ x, y, r: 60, kind: 'glow', color: c, life: .8 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, v = [270, 190, 230, 190][i % 4]; ms.add({ x, y, vx: cos(a) * v, vy: sin(a) * v, g: 70, r: i % 4 ? 6 : 12, kind: i % 4 ? 'dot' : 'star', color: i % 2 ? '#fff6d0' : c, life: 1.6, drag: 1.7, spin: 2, rot: a }); }
   }
   function gate(g, x, dir) { // 雲の門（つぎの土地への入り口）
    const [a, b] = E.span(420); if (x < a - 900 || x > b + 500) return; const c = land.cl; for (let i = 0; i < 9; i++) { const y = 230 + i * 92, k = (i * 7) % 3; E.put(g, c[i % 2], x + dir * (220 + k * 70) + sin(t * .5 + i) * 14, y + 70, 1.15 + k * .16, 0); }
   }
   function mark(g, m) {
    const a = easeBack(clamp(m.t / .4, 0, 1)); if (a <= .01) return; const sw = sin(t * 1.8 + m.r) * .08;
    if (m.k === 'flower') { const H = 40; g.save(); g.translate(m.x, m.y + 8); g.rotate(sw); g.scale(a, a); ink(g, '#58a84c', 5); g.lineCap = 'round'; pen(g, [0, 0], [4, -H * .5, 0, -H]); g.stroke(); api.leaf(g, 1, -10, 20, -.5, '#6cbb52'); api.leaf(g, 0, -14, 18, PI + .5, '#6cbb52'); api.flower(g, 0, -H, 21, m.c, { rot: m.r, n: m.n }); g.restore(); }
    else if (m.k === 'splash') { const q = mod(m.t, 3.2) / 3.2; ink(g, alpha('#ffffff', (1 - q) * .8), 4); g.beginPath(); g.ellipse(m.x, m.y, 20 + q * 70, 6 + q * 18, 0, 0, TAU); g.stroke(); const u = m.t / .9; if (u < 1) { g.save(); g.translate(m.x - 50 + u * 100, m.y - sin(u * PI) * 130); g.rotate(-1 + u * 2.2); dot(g, tone(m.c, .1), 0, 0, 24, 12); pen(g, [-18, 0], [-38, -12], [-38, 12]); g.fill(); dot(g, '#fff', 12, -3, 4, 4); dot(g, '#3d3040', 13, -3, 2.2, 2.2); g.restore(); } }
    else if (m.k === 'star') { glow(g, m.x, m.y - 26, 60, m.c, .55 + sin(t * 3 + m.r) * .2); g.save(); g.translate(m.x, m.y - 26 + sin(t * 2 + m.r) * 4); g.rotate(sw * 2); g.scale(a, a); g.fillStyle = m.c; api.starPath(g, 0, 0, 22, 0, 5, .55); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; api.starPath(g, -3, -4, 11, 0, 5, .55); g.fill(); g.restore(); }
    else if (m.k === 'puff') { g.save(); g.translate(m.x, m.y); g.scale(a, a * (1 + sw)); g.fillStyle = tone(m.c, -.08); for (const [x, y, r] of [[-20, 0, 17], [0, -9, 23], [22, 0, 16]]) ell(g, x, y + 3, r, r); g.fillStyle = tone(m.c, .45); for (const [x, y, r] of [[-21, -2, 14], [-2, -12, 19], [21, -2, 13]]) ell(g, x, y, r, r); g.restore(); }
    else if (m.k === 'shell') { g.save(); g.translate(m.x, m.y); g.rotate(sw + (m.r - 3) * .1); g.scale(a, a); shadow(g, 3, 4, 26, 7, .3); shape(g, lin(g, 0, -30, 0, 4, [tone(m.c, .5), m.c]), [0, 3], [-22, -14], [-18, -36, 0, -36], [18, -36, 22, -14]); ink(g, tone(m.c, -.25), 2); for (let i = -2; i < 3; i++) { pen(g, [0, 1], [i * 9, -31 + abs(i) * 4]); g.stroke(); } g.restore(); }
   }

   function draw(g, view) {
    E.view = view; const d = land.d, w = land.w, cx = cam.x, X = view.x, Y = view.y, VW = view.w, VH = view.h;
    g.fillStyle = lin(g, 0, Y - cam.y * .1, 0, 880, land.sky); g.fillRect(X, Y, VW, VH); if (land.moon) moonSky(g); if (land.sun) { const [x, y, c, a] = land.sun; glow(g, x, y - cam.y * .1, 420, c, .6 * a, false); glow(g, x, y - cam.y * .1, 150, '#ffffff', .95 * a, false); if (land.moon) { const z = y - cam.y * .1; dot(g, lin(g, x, z - 60, x, z + 60, ['#fffbe6', '#ffe9ae']), x, z, 58, 58); dot(g, 'rgba(230,190,120,.35)', x - 20, z - 16, 12, 11); ell(g, x + 22, z + 14, 9, 8); ell(g, x - 6, z + 28, 7, 6); } } if (d.sky2b) d.sky2b(g); if (w && d.show && d.show.sky) d.show.sky(g, w);
    if (land.cl[1] && !d.noCl) for (let i = 0; i < 6; i++) { const s = land.cl[i % 2], q = .26 + ((i * 5 + land.n * 3) % 4) * .12, x = mod(i * 420 + land.n * 290 + t * (5 + q * 9) - cx * (.03 + q * .09), 2520) - 560; if (x > X - 400 && x < X + VW + 400) { g.globalAlpha = .55 + q * .5; E.put(g, s, x, 150 + ((i * 137 + land.n * 71) % 230) - cam.y * .16, q, 0); } } g.globalAlpha = 1;
    if (d.sky2) d.sky2(g, w); strip(g, land.far, cx * .1, .3, view);
    for (let i = 0; i < 5; i++) { const x = mod(t * 46 + i * 34 - cx * .16 + 900, 2700) - 500, y = 330 + (i % 3) * 22 + i * 9 + sin(t * .7 + i) * 9, f = sin(t * 6 + i * 1.2) * 7; if (d.noBirds) break; ink(g, 'rgba(255,255,255,.9)', 3.4); g.lineCap = 'round'; pen(g, [x - 15, y - f], [x - 5, y - 5, x, y], [x + 5, y - 5, x + 15, y - f]); g.stroke(); }
    if (d.farDyn) d.farDyn(g, w);
    const R = w && d.show && d.show.reveal ? w.t * d.show.reveal : 0; if (!(R > 1900 && land.mid2)) strip(g, land.mid, cx * .4, .6, view, land.fill[0]); if (R > 0 && land.mid2) { g.save(); if (R <= 1900) { g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = R * (1 + sin(a * 9 + w.t * 3) * .03); g.lineTo(sx(w.x) + cos(a) * q, 850 + sin(a) * q * .8); } g.clip(); } strip(g, land.mid2, cx * .4, .6, view, land.fill[1]); g.restore(); }
    if (d.midDyn) d.midDyn(g, w); if (w && d.show && d.show.mid) d.show.mid(g, w);
    strip(g, land.near, cx, 1, view, land.fill[2]);
    g.save(); worldT(g); const [a0, a1] = E.span(180);
    for (const p of land.props) if (p.x > a0 && p.x < a1 && land.spr[p.s]) { g.save(); if (p.fl < 0) { g.translate(p.x * 2, 0); g.scale(-1, 1); } if (p.dy) g.translate(0, p.dy); if (p.sq) { g.translate(p.x, p.y); g.scale(1 - p.sq * .5, 1 + p.sq); g.translate(-p.x, -p.y); } E.put(g, land.spr[w && land.spr[p.s + '2'] && w.t * 760 > abs(p.x - w.x) + 90 ? p.s + '2' : p.s], p.x, p.y, p.sc, p.a * .16 + sin(t * 1.2 + p.ph) * .008); g.restore(); }
    if (!land.i) homeFlags(g); for (const f of land.fl) if (f.x > a0 && f.x < a1 && (land.i || land.home || abs(f.x - d.S - 480) > 480)) { const q = PEN[f.kind], wet = d.wet && abs(f.x - d.S) > 420, y = 806 + (E.ride ? E.ride(f.x) : 0) + (wet ? 34 + sin(t * 1.8 + f.x) * 5 : 0); if (wet) dot(g, 'rgba(255,255,255,.5)', f.x, y + 4, 40, 9); flag(g, f.x, y, .92, q[0], q[1], easeBack(clamp(f.t / .5, 0, 1)), wet); }
    if (d.back) d.back(g, w); if (w && d.show && d.show.back) d.show.back(g, w); for (const m of land.marks) if (m.x > a0 && m.x < a1 && m.y < GL + 10) mark(g, m);
    drawPoro(g); land.old.forEach((f, i) => { if (f.x > a0 && f.x < a1) drawFriend(g, f, i); }); if (fr) drawFriend(g, fr, 3);
    for (const m of land.marks) if (m.x > a0 && m.x < a1 && m.y >= GL + 10) mark(g, m);
    const h = clamp((GL - pl.y) / 700, 0, 1); shadow(g, pl.x, GL + 6, 92 - h * 46, 15 - h * 6, .34 - h * .2, '#2a3a5a');
    for (const q of land.rings) if (q.x > a0 && q.x < a1) ringHalf(g, q, false); trail(g); comps(g);
    if (mode === 'ready' || mode === 'held') glow(g, pl.x, pl.y, 190, '#fffbe2', .5 + sin(t * 2.6) * .12, false); const sq = pl.pop.v * .22; g.save(); g.translate(pl.x, pl.y); g.scale(1 + sq, 1 - sq * .5); plane(g, api, { s: pl.s, th: pl.da, ph: pl.ph, ps: pl.ps, flex: pl.flex.v, draws: pl.draws }); g.restore();
    for (const q of land.rings) if (q.x > a0 && q.x < a1) ringHalf(g, q, true); if (d.front) d.front(g, w); if (w && d.show && d.show.front) d.show.front(g, w); mw.draw(g); gate(g, land.L, 1); if (land.n && !land.home) gate(g, -60, -1); g.restore();
    const F = d.fg; if (F) { const z = cam.z, par = F.par; g.save(); g.translate(683, GL); g.scale(z, z); g.translate(-683, -GL - cam.y * 1.1); const x0 = (X - 683) / z + 683 - 140, x1 = (X + VW - 683) / z + 683 + 140, o = cx * par; for (let i = floor((x0 + o) / F.gap); i * F.gap - o < x1; i++) { const q = sin(i * 91.7) * .5 + .5, s = land.spr[F.s[mod(i, F.s.length)]]; if (s) E.put(g, s, i * F.gap - o + q * F.gap * .5, F.y + q * 22, .95 + q * .35, sin(t * 1.3 + i * 1.1) * .07 + (E.air ? .12 : 0)); } g.restore(); }
    g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (const q of winds) { g.globalAlpha = windA * .5; g.lineWidth = 2.4 * q.z * .8; pen(g, [q.x, q.y], [q.x + q.l * .3, q.y - 14, q.x + q.l * .7, q.y + 14, q.x + q.l * (1 + windA), q.y - 4]); g.stroke(); } g.globalAlpha = 1; ms.draw(g);
    if (veil > .005) { g.fillStyle = alpha(tone(d.cloud[0], .5), min(1, veil * 1.15)); g.fillRect(X, Y, VW, VH); if (land.cl[1]) for (let i = 0; i < 5; i++) { g.globalAlpha = min(1, veil * 1.3); const x = mod(i * 470 - cx * 1.5, 2500) - 500; E.put(g, land.cl[i % 2], x, 330 + (i * 263 % 760), 1.35, 0); } g.globalAlpha = 1; g.save(); worldT(g); g.globalAlpha = veil; trail(g); plane(g, api, { x: pl.x, y: pl.y, s: pl.s, th: pl.da, ph: pl.ph, flex: pl.flex.v, draws: pl.draws }); g.restore(); }
   }

   return {
    update, draw,
    down(p) {
     const can = mode === 'ready' || mode === 'pick' || (mode === 'slide' && pl.sl > .3), dx = p.x - sx(pl.x), dy = p.y - sy(pl.y);
     if (can && hypot(dx, dy * 1.15) < 165) { if (mode !== 'ready') { if (!fr) callFriend(); if (mode === 'pick' && pl.pt < 1) addDraw(fr.kind); } grab(p); }
     else if (mode === 'fly' || mode === 'arrive') trick(p); else touchWorld(p); lastFx = t;
    },
    move(p) {
     if (mode === 'held') { hand.x = wx(p.x); hand.y = wy(clamp(p.y, 40, 980)); hand.far = max(hand.far, hypot(p.x - p.sx, p.y - p.sy)); return; }
     if (mode === 'ready') { const x = sx(pl.x), y = sy(pl.y), ax = p.x - p.px, ay = p.y - p.py, L = ax * ax + ay * ay, u = L ? clamp(((x - p.px) * ax + (y - p.py) * ay) / L, 0, 1) : 0; if (hypot(p.px + ax * u - x, p.py + ay * u - y) < 95 || (fr && abs(p.x - sx(fr.x)) < 80 && p.y > y && p.y < GL + 20 && L > 16)) { grab(p); hand.sx = p.x; return; } }
     if (t - lastFx > .06) { lastFx = t; mw.add({ x: wx(p.x), y: wy(p.y), vy: -20, r: 9, kind: 'spark', color: '#ffffff', life: .5 }); if (p.y > 740) bumpProps(wx(p.x), .5, 140); }
    },
    up(p) { if (mode !== 'held') return; if (p.cancelled) { mode = 'ready'; if (!fr) { callFriend(); fr.x = pl.x; } return; } launch(p); },
    hint() { if (mode !== 'ready' && !(mode === 'pick' && pl.pt > .68)) return null; const x = round(sx(pl.x)), y = round(sy(restY())); return { path: [[x, y], [x - 40, y + 14], [x + 170, y - 40], [x + 420, y - 150]], ms: 620 }; },
    state() { return { land: land.i, flags: land.fl.length, visited, mode, throws, rings: ringsN, draws: pl.draws.length, x: round(pl.x), alt: round(GL - pl.y), th: +pl.th.toFixed(2), marks: land.marks.length, wind: round(winds[0].x), t: +t.toFixed(1) }; },
    dispose() { flyS.stop(); },
   };
  },
  // 小窓: 青空を横切る紙飛行機と、流れる町
  thumb(g, t, K) {
   g.fillStyle = lin(g, 0, 0, 0, 210, ['#4aa6ee', '#a5dcfa', '#fdf3dc']); g.fillRect(0, 0, 300, 210); K.glow(g, 246, 40, 60, '#fff3b0', .9, false); K.cloud(g, mod(210 - t * 9, 420) - 60, 52, .42); K.cloud(g, mod(20 - t * 14, 440) - 70, 96, .32);
   g.fillStyle = '#9fd8c0'; g.beginPath(); g.moveTo(0, 210); for (let x = 0; x <= 300; x += 20) g.lineTo(x, 150 + sin(x * .022 + t * .35) * 11); g.lineTo(300, 210); g.fill();
   const C = ['#ff9a86', '#ffd06b', '#8ec9f0', '#ffa9c4', '#a9d98a']; for (let i = 0; i < 6; i++) { const x = mod(i * 62 - t * 30, 372) - 46, h = 30 + (i * 13 % 22); g.fillStyle = i % 2 ? '#fff3dc' : '#ffe6cf'; g.fillRect(x, 186 - h, 36, h + 8); shape(g, C[i % 5], [x - 6, 187 - h], [x + 18, 164 - h], [x + 42, 187 - h]); g.fillStyle = '#7fb6dc'; K.rr(g, x + 12, 196 - h, 12, 13, 3); g.fill(); }
   g.fillStyle = lin(g, 0, 184, 0, 210, ['#98d96b', '#5fae55']); g.beginPath(); g.moveTo(0, 210); for (let x = 0; x <= 300; x += 20) g.lineTo(x, 188 + sin(x * .03 + t * 1.1) * 4); g.lineTo(300, 210); g.fill();
   const y = 92 + sin(t * 1.5) * 13, th = cos(t * 1.5) * -.18 + .1; g.lineCap = 'round'; for (const [d, c] of [[-9, '#ff8fae'], [0, '#ffffff'], [9, '#ffd86b']]) { ink(g, c, 6); g.beginPath(); for (let i = 0; i <= 10; i++) g.lineTo(112 - i * 13, 92 + sin((t - i * .055) * 1.5) * 13 + d + i * .4); g.stroke(); } plane(g, K, { x: 156, y, s: .84, th, ph: -.2 + sin(t * 1.1) * .16, draws: [{ slot: 0, k: 'heart', c: '#ff6f9c', a: 1 }, { slot: 1, k: 'star', c: '#ffc31f', a: 1 }] });
  },
  gift(g, t, K) { K.shadow(g, 2, -3, 40, 7, .28); plane(g, K, { x: -4, y: -46 - abs(sin(t * 1.6)) * 5, s: .5, th: .3 + sin(t * 1.6) * .07, ph: -.3, draws: [{ slot: 0, k: 'heart', c: '#ff6f9c', a: 1 }, { slot: 1, k: 'star', c: '#ffb52e', a: 1 }] }); },
 });
})();
