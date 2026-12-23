// 部屋07 積み木の電車をつなげる
// 車両を本物の「小さな積み木」に見せるため、向きが自由に変わる簡単な立体（真上から37度見おろし）で描く。
(() => {
const K = .6, HZ = .8, TAU = Math.PI * 2;                    // 地面の奥行きの縮み / 高さの縮み
const persp = y => Math.max(.82, Math.min(1.5, .92 + .42 * (y - 440) / 440));
let TK = null; const tk = k => TK || (TK = mk(k));

/* ================= 立体の道具と、車両の絵 ================= */
function mk(k) {
  const { tone, alpha, ball, glow, rr, starPath, heartPath, friend, flower, leaf, cloud, clamp } = k;
  const ramps = new Map();
  const ramp = c => { let r = ramps.get(c); if (!r) { r = []; for (let i = 0; i <= 20; i++) { const u = i / 20; r.push(u < .5 ? tone(c, -(.5 - u) * .84) : tone(c, (u - .5) * .56)); } ramps.set(c, r); } return r; };
  const shade = (c, u) => ramp(c)[Math.round(clamp(u, 0, 1) * 20)];
  const ring = (hl, hw, r, mm) => { const m = mm || (r >= Math.min(hl, hw) ? 4 : 3), A = [], B = [], CN = [], SN = []; for (let q = 0; q < 4; q++) { const cx = (q === 0 || q === 3 ? 1 : -1) * (hl - r), cy = (q < 2 ? 1 : -1) * (hw - r); for (let i = 0; i < m; i++) { const a = (q + i / (m - 1)) * Math.PI / 2; A.push(cx + Math.cos(a) * r); B.push(cy + Math.sin(a) * r); CN.push(Math.cos(a)); SN.push(Math.sin(a)); } } return { A, B, CN, SN, n: m * 4 }; };
  let S = 1, c = 1, si = 0, PT = 0, RL = 0;
  const frame = (s, th, pt = 0, rl = 0) => { S = s; c = Math.cos(th); si = Math.sin(th); PT = pt; RL = rl; };
  const PX = (a, b) => S * (a * c - b * si), PY = (a, b, z) => S * ((a * si + b * c) * K - HZ * (z + a * PT + b * RL));
  const depth = (a, b) => a * si + b * c;
  const X0 = new Float64Array(16), Y0 = new Float64Array(16), X1 = new Float64Array(16), Y1 = new Float64Array(16); let iR = 0, nC = 8, nV = 16;
  function project(R, R2, a0, b0, z0, z1) {
    let mx = -1e9, mn = 1e9, iL = 0; nV = R.n;
    for (let i = 0; i < nV; i++) { const a = R.A[i] + a0, b = R.B[i] + b0, a2 = R2.A[i] + a0, b2 = R2.B[i] + b0; X0[i] = PX(a, b); Y0[i] = PY(a, b, z0); X1[i] = PX(a2, b2); Y1[i] = PY(a2, b2, z1); if (X0[i] > mx) { mx = X0[i]; iR = i; } if (X0[i] < mn) { mn = X0[i]; iL = i; } }
    nC = (iL - iR + nV) % nV;
  }
  function side(g, R, col) {
    const C = ramp(col), xr = X0[iR], xl = X0[(iR + nC) % nV], w = Math.max(.01, xr - xl), G = g.createLinearGradient(xr, 0, xl, 0); let last = 0;
    for (let j = 0; j <= nC; j++) { const i = (iR + j) % nV, nx = R.CN[i] * c - R.SN[i] * si, ny = R.SN[i] * c + R.CN[i] * si; last = Math.max(last, clamp((xr - X0[i]) / w, 0, 1)); G.addColorStop(last, C[Math.round(clamp(.44 + .42 * (-nx * .8 + ny * .42), 0, 1) * 20)]); }
    g.fillStyle = G; g.beginPath(); for (let j = 0; j <= nC; j++) { const i = (iR + j) % nV; g.lineTo(X1[i], Y1[i]); } for (let j = nC; j >= 0; j--) { const i = (iR + j) % nV; g.lineTo(X0[i], Y0[i]); } g.closePath(); g.fill();
  }
  const loop = (g, X, Y) => { g.beginPath(); for (let i = 0; i < nV; i++) g.lineTo(X[i], Y[i]); g.closePath(); };
  function edge(g, a = .55, w = 1.7) { g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = w * S; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let j = 0; j <= nC; j++) { const i = (iR + j) % nV; g.lineTo(X1[i], Y1[i] + w * S * .5); } g.stroke(); }
  // 角の丸い柱（箱・円柱・すぼまり）
  function prism(g, R, a0, b0, z0, z1, col, o) {
    const R2 = o && o.R2 || R; project(R, R2, a0, b0, z0, z1); side(g, R, col); if (o && o.top === -1) return;
    loop(g, X1, Y1); g.fillStyle = shade(col, o && o.top !== undefined ? o.top : .9); g.fill(); if (!o || o.edge !== 0) edge(g, o && o.edge || .5);
  }
  // 底のある箱: back → 中身 → front の順に呼ぶ
  function tubBack(g, R, Ri, a0, z0, z1, col, inner) {
    project(R, Ri, a0, 0, z1, z1); loop(g, X0, Y0); g.fillStyle = shade(col, .88); g.fill();
    let y0 = 1e9, y1 = -1e9; for (let i = 0; i < nV; i++) { if (Y1[i] < y0) y0 = Y1[i]; if (Y1[i] > y1) y1 = Y1[i]; }
    const G = g.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, tone(inner || col, -.2)); G.addColorStop(1, tone(inner || col, -.52)); loop(g, X1, Y1); g.fillStyle = G; g.fill();
  }
  function tubFront(g, R, Ri, a0, z0, z1, col) {
    project(R, R, a0, 0, z0, z1); side(g, R, col); edge(g, .6, 1.8);
    g.fillStyle = shade(col, .92); g.beginPath(); for (let j = 0; j <= nC; j++) { const i = (iR + j) % nV; g.lineTo(X1[i], Y1[i]); } for (let j = nC; j >= 0; j--) { const i = (iR + j) % nV; g.lineTo(PX(Ri.A[i] + a0, Ri.B[i]), PY(Ri.A[i] + a0, Ri.B[i], z1)); } g.closePath(); g.fill();
  }
  // 横の板に絵を描く座標（a=前後, z=高さが上向き）
  function plane(g, b) { g.save(); g.transform(S * c, S * (si * K - HZ * PT), 0, -S * HZ, PX(0, b), PY(0, b, 0)); }
  const near = () => c >= 0 ? 1 : -1;
  function disc(g, a, b, z, R) { g.save(); g.transform(S * c, S * (si * K - HZ * PT), 0, -S * HZ, PX(a, b), PY(a, b, z)); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.restore(); }
  function wface(g, R, col, hub) { g.fillStyle = tone(col, -.28); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.fillStyle = col; g.beginPath(); g.arc(-.6, .8, R * .86, 0, TAU); g.fill(); g.strokeStyle = 'rgba(90,45,30,.35)'; g.lineWidth = 2.2; g.beginPath(); for (let i = 0; i < 3; i++) { const q = i * Math.PI / 3; g.moveTo(Math.cos(q) * R * .72, Math.sin(q) * R * .72); g.lineTo(-Math.cos(q) * R * .72, -Math.sin(q) * R * .72); } g.stroke(); g.fillStyle = hub; g.beginPath(); g.arc(0, 0, R * .34, 0, TAU); g.fill(); }
  function wheel(g, a, b0, sd, z, R, rot, col, hub, im) {
    const b1 = b0 + 7 * sd; g.fillStyle = '#5b3a35'; disc(g, a, b0, z, R); g.fill();
    if (Math.abs(c) < .45) { const xa = PX(a, b0), xb = PX(a, b1), w = Math.abs(xb - xa); g.strokeStyle = '#5b3a35'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo((xa + xb) / 2, PY(a, (b0 + b1) / 2, z + R) + w * .4); g.lineTo((xa + xb) / 2, PY(a, (b0 + b1) / 2, z - R) - w * .4); g.stroke(); }
    else { g.beginPath(); g.moveTo(PX(a, b0), PY(a, b0, z + R)); g.lineTo(PX(a, b1), PY(a, b1, z + R)); g.lineTo(PX(a, b1), PY(a, b1, z - R)); g.lineTo(PX(a, b0), PY(a, b0, z - R)); g.fill(); }
    if (sd * c > -.02) {
      g.save(); g.transform(S * c, S * (si * K - HZ * PT), 0, -S * HZ, PX(a, b1), PY(a, b1, z)); g.rotate(-rot); if (im) g.drawImage(im, -R, -R, R * 2, R * 2); else wface(g, R, col, hub); g.restore();
    }
  }
  // 前後に寝た丸太（ボイラー）
  function log(g, a0, a1, z, r, col) {
    const P = []; for (const a of [a0, a1]) for (let i = 0; i < 14; i++) { const u = i / 14 * TAU; P.push([PX(a, Math.cos(u) * r), PY(a, Math.cos(u) * r, z + Math.sin(u) * r)]); }
    P.sort((p, q) => p[0] - q[0] || p[1] - q[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    let dx = c, dy = si * K; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; let nx = dy, ny = -dx; if (nx * -.5 + ny * -.85 < 0) { nx = -nx; ny = -ny; }
    const mx = PX((a0 + a1) / 2, 0), my = PY((a0 + a1) / 2, 0, z), e = r * S * .98, C = ramp(col), G = g.createLinearGradient(mx + nx * e, my + ny * e, mx - nx * e, my - ny * e);
    G.addColorStop(0, C[13]); G.addColorStop(.2, tone(col, .5)); G.addColorStop(.42, C[12]); G.addColorStop(.7, C[7]); G.addColorStop(1, C[1]);
    g.fillStyle = G; g.beginPath(); for (const p of lo) g.lineTo(p[0], p[1]); for (const p of up) g.lineTo(p[0], p[1]); g.closePath(); g.fill();
  }
  function band(g, a, z, r, col, w) { // 丸太に巻いた帯（見えている半分だけ）
    g.strokeStyle = col; g.lineWidth = w * S; g.lineCap = 'butt'; g.beginPath(); let on = false;
    for (let i = 0; i <= 26; i++) { const u = i / 26 * TAU - 1.2, cu = Math.cos(u), su = Math.sin(u); if (cu * c * .8 + su * .6 > -.02) { const x = PX(a, cu * r), y = PY(a, cu * r, z + su * r); if (on) g.lineTo(x, y); else g.moveTo(x, y); on = true; } else on = false; } g.stroke();
  }
  // 機関車の顔: 玉の鼻先に描くので、こちらを向いた時だけ見える
  function nose(g, a, z, r, o) {
    const cx = PX(a, 0), cy = PY(a, 0, z), rs = r * S; ball(g, cx, cy, rs, '#ffdca6', { shine: .55 });
    let vx = 0, vy = 0, vis = 0; const at = (az, el) => { const la = Math.cos(el) * Math.cos(az), lb = Math.cos(el) * Math.sin(az), lz = Math.sin(el), wx = la * c - lb * si, wy = la * si + lb * c; vis = wy * .8 + lz * .6; vx = cx + rs * wx; vy = cy + rs * (wy * K - lz * HZ); return vis; };
    const df = Math.atan2(c, si); const tn = clamp(df, -1, 1) * .62 * clamp((2.7 - Math.abs(df)) / .7, 0, 1), lx = tn + (o.lookX || 0) * .14, // 顔は少しこちらへ向ける
      ly = -(o.lookY || 0) * .12, joy = o.joy || 0; g.lineCap = 'round';
    for (const d of [-1, 1]) { if (at(d * .98 + tn, -.1) > .12) { g.fillStyle = alpha('#f0745e', .5 * clamp(vis * 2, 0, 1)); g.beginPath(); g.ellipse(vx, vy, 5.4 * S * clamp(vis + .2, .4, 1), 4 * S, 0, 0, TAU); g.fill(); } }
    for (const d of [-1, 1]) {
      if (at(d * .52 + lx, .3 + ly) < .06) continue; const w = clamp(vis * 1.15, .35, 1); g.fillStyle = g.strokeStyle = '#43291c'; g.lineWidth = 2.8 * S;
      if (joy > .5) { g.beginPath(); g.arc(vx, vy + 3 * S, 5 * S * w, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } else if (o.blink) { g.beginPath(); g.moveTo(vx - 4 * S * w, vy); g.lineTo(vx + 4 * S * w, vy); g.stroke(); }
      else { g.beginPath(); g.ellipse(vx, vy, 4.6 * S * w, 6 * S, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(vx - 1.3 * S * w, vy - 2.2 * S, 1.8 * S, 0, TAU); g.fill(); }
    }
    g.strokeStyle = '#a34a35'; g.lineWidth = (joy > .5 ? 4 : 2.6) * S; g.beginPath(); let on = false; for (let i = 0; i <= 8; i++) { const u = i / 4 - 1; if (at(u * .42 + lx, -.2 - .17 * (1 - u * u) * (1 + joy * .5)) > .06) { if (on) g.lineTo(vx, vy); else g.moveTo(vx, vy); on = true; } else on = false; } g.stroke();
  }

  const R = { ch: ring(48, 25, 8), tub: ring(51, 31, 13), tubIn: ring(44.5, 24.5, 9), lch: ring(60, 25, 8), base: ring(58, 30, 12), cab: ring(23, 30, 9), cabIn: ring(17, 24, 6), c6: ring(6, 6, 6), c9: ring(9, 9, 9), c10: ring(10, 10, 10), c14: ring(14.5, 14.5, 14.5), c20: ring(19, 19, 19), c27: ring(27, 27, 27), c29: ring(29, 27, 26), q12: ring(12.5, 12.5, 2.6, 2), bar: [0, 1, 2, 3, 4, 5].map(i => ring(6.4, 28 - i * 2, 2.6, 2)) };

  /* ---- 車両の種類: 色・音の段・横の絵・上に乗るもの ---- */
  const KINDS = {
    bunny: { col: '#ffc53a', deg: 5, art: 'heart', who: 'bunny' }, frog: { col: '#ff9440', deg: 3, art: 'dot', who: 'frog' }, panda: { col: '#ff7c78', deg: 4, art: 'star', who: 'panda' }, elephant: { col: '#7ccb6e', deg: 0, art: 'dot', who: 'elephant' }, fox: { col: '#4f9ff0', deg: 6, art: 'star', who: 'fox' }, pig: { col: '#54c3c9', deg: 2, art: 'heart', who: 'pig' },
    fruit: { col: '#28aeb6', deg: 2, art: 'leaf' }, flower: { col: '#ff86ae', deg: 7, art: 'dot', inner: '#8a5b45' }, star: { col: '#6a68d6', deg: 8, art: 'star' }, pool: { col: '#3fa9f0', deg: 4, art: 'wave' }, cloud: { col: '#ffb48f', deg: 6, art: 'wave' }, flag: { col: '#ffd45c', deg: 3, art: 'stripe' },
    music: { col: '#a273e0', deg: 9, art: 'heart' }, cake: { col: '#ffa9bd', deg: 1, art: 'wave' }, xylo: { col: '#f4a640', deg: 5, art: 'dot' }, block: { col: '#e9b77e', deg: 1, art: 'stripe' },
  };
  function sideArt(g, art, col) {
    const f = Math.abs(c); if (f < .1) return; plane(g, near() * 31.1); g.globalAlpha *= clamp(f * 1.6, 0, 1);
    g.strokeStyle = 'rgba(110,50,40,.13)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-38, 26); g.quadraticCurveTo(-8, 30, 38, 25); g.moveTo(-38, 41); g.quadraticCurveTo(6, 37, 38, 42); g.stroke();
    g.fillStyle = 'rgba(255,252,240,.93)';
    if (art === 'heart') { for (const a of [-24, 0, 24]) { g.save(); g.translate(a, 33); g.scale(1, -1); heartPath(g, 0, 0, a ? 5.5 : 8.5); g.fill(); g.restore(); } }
    else if (art === 'star') { for (const a of [-24, 0, 24]) { starPath(g, a, 33, a ? 6 : 10, Math.PI); g.fill(); } }
    else if (art === 'dot') { g.beginPath(); for (const a of [-30, -10, 10, 30]) { g.moveTo(a + 5.4, 33); g.arc(a, 33, 5.4, 0, TAU); } g.fill(); }
    else if (art === 'leaf') { for (const a of [-22, 0, 22]) { g.beginPath(); g.ellipse(a - 4, 33, 6.8, 3.5, .7, 0, TAU); g.ellipse(a + 4, 33, 6.8, 3.5, -.7, 0, TAU); g.fill(); } }
    else if (art === 'stripe') { for (let a = -32; a <= 32; a += 16) { rr(g, a - 3, 24, 6, 19, 3); g.fill(); } }
    else { g.strokeStyle = g.fillStyle; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let a = -36; a <= 36; a += 6) g.lineTo(a, 33 + Math.sin(a / 36 * Math.PI * 3) * 3.8); g.stroke(); }
    g.restore();
  }
  const put = (g, a, b, z) => { g.save(); g.translate(PX(a, b), PY(a, b, z)); };
  const FRUIT = [[-30, -10, 34, 14, '#ff6b5c'], [-6, -12, 35, 14, '#ffb02e'], [22, -9, 35, 15, '#ff6b5c'], [-26, 12, 37, 13, '#a977e0'], [2, 11, 38, 15.5, '#ff8f3a'], [29, 12, 37, 13, '#ffd83f'], [-10, 0, 54, 13, '#ff5d72'], [16, 1, 55, 12.5, '#9fd64b']];
  const FLOWERS = [[-32, -8, 66, '#ff9ec2'], [0, -10, 78, '#fff3f8'], [31, -7, 68, '#ffd257'], [-17, 9, 60, '#c79bf2'], [15, 10, 62, '#ff7f8f']];
  const CUBES = [[-26, -4, 24, '#ff7468'], [0, 4, 24, '#ffd04a'], [26, -3, 24, '#58b4ee'], [-13, 0, 49, '#7ecb6a'], [13, 0, 49, '#f59bd0'], [0, 0, 74, '#ffab45']];
  const TONES = ['#ff6f6f', '#ffa03f', '#ffd83f', '#7fd06a', '#4fb6ee', '#9a86ea'];
  function cargo(g, m, q) { // q: t 秒 / play 0..1（鳴っている） / lean しなり / joy / look
    const t = q.t, pl = q.play, ln = q.lean, K0 = KINDS[m], hop = Math.sin(clamp(pl, 0, 1) * Math.PI);
    if (K0.who) { put(g, 0, 0, 24 + hop * 9); friend(g, K0.who, { s: .76 * S * (m === 'elephant' ? 1.08 : 1), joy: Math.max(q.joy, pl > .05 ? 1 : 0), lookX: q.lookX, lookY: q.lookY, blink: q.blink, tilt: ln, t }); g.restore(); return; }
    switch (m) {
      case 'fruit': { const L = FRUIT.map((f, i) => [f, depth(f[0], f[1]) + f[2] * .9, i]).sort((x, y) => x[1] - y[1]); for (const [f, , i] of L) { const h = Math.max(0, Math.sin(clamp(pl * 1.6 - (i % 4) * .15, 0, 1) * Math.PI)) * (10 + i * 2), x = PX(f[0], f[1]) + ln * f[2] * S * .5, y = PY(f[0], f[1], f[2] + h); ball(g, x, y, f[3] * S, f[4]); if (f[4] !== '#a977e0') leaf(g, x, y - f[3] * S * .85, 9 * S, -.6 + ln, '#6cbb5a'); } break; }
      case 'flower': for (let i = 0; i < 5; i++) { const f = FLOWERS[i], sw = ln * 1.3 + Math.sin(t * 1.7 + i * 1.3) * .05, h = f[2] * (.94 + hop * .14), x0 = PX(f[0], f[1]), y0 = PY(f[0], f[1], 26), y1 = PY(f[0], f[1], h), x1 = x0 + sw * h * S * .8; g.strokeStyle = '#4fa45a'; g.lineWidth = 3.4 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0, (y0 + y1) / 2, x1, y1); g.stroke(); leaf(g, (x0 + x1) / 2, (y0 + y1) / 2, 13 * S, i % 2 ? -.5 : -2.6, '#6cbb5a'); bloom5(g, x1, y1, 14 * S * (1 + hop * .28), f[3], t * .1 + i + pl * 2); } break;
      case 'star': { put(g, 0, 0, 26); g.rotate(ln * .9); g.fillStyle = '#c98f55'; rr(g, -3.4 * S, -38 * S, 6.8 * S, 40 * S, 3 * S); g.fill(); g.translate(0, -52 * S); g.scale(1 + hop * .16, 1 + hop * .16); g.rotate(Math.sin(t * 1.3) * .08); glow(g, 0, 0, 62 * S, '#ffe08a', .5 + .12 * Math.sin(t * 3) + hop * .4 + (q.night || 0) * .5); const G = g.createRadialGradient(-8 * S, -10 * S, 2, 0, 0, 34 * S); G.addColorStop(0, '#fffbe0'); G.addColorStop(.5, '#ffdc5a'); G.addColorStop(1, '#f7a72c'); g.fillStyle = G; g.strokeStyle = '#ffcf4a'; g.lineJoin = 'round'; g.lineWidth = 8 * S; starPath(g, 0, 0, 27 * S, 0, 5, .56); g.stroke(); g.fill(); g.fillStyle = g.strokeStyle = '#7a4320'; g.lineWidth = 2.2 * S; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); if (pl > .05 || q.joy > .5) { g.arc(d * 7 * S, 0, 3.4 * S, 1.1 * Math.PI, 1.9 * Math.PI); g.stroke(); } else { g.ellipse(d * 7 * S, -1 * S, 2.3 * S, 3 * S, 0, 0, TAU); g.fill(); } } g.beginPath(); g.arc(0, 3 * S, 4 * S, .15 * Math.PI, .85 * Math.PI); g.stroke(); g.restore(); break; }
      case 'pool': { const w = (a) => 38 + a * ln * -.55 + Math.sin(a * .12 + t * 3) * 1.2; const I = R.tubIn; const G = g.createLinearGradient(-40 * S, -50 * S, 40 * S, -10 * S); G.addColorStop(0, '#c9f4ff'); G.addColorStop(.5, '#63cdf5'); G.addColorStop(1, '#2f9be0'); g.fillStyle = G; g.beginPath(); for (let i = 0; i < I.n; i++) g.lineTo(PX(I.A[i], I.B[i]), PY(I.A[i], I.B[i], w(I.A[i]))); g.closePath(); g.fill(); put(g, -2, -3, 27 + Math.sin(t * 2.6) * 1.5 + hop * 12); friend(g, 'duck', { s: .6 * S, joy: pl > .05 ? 1 : q.joy, lookX: q.lookX, lookY: q.lookY, blink: q.blink, tilt: ln * .8 + Math.sin(t * 2.1) * .05, t }); g.restore();
        g.fillStyle = 'rgba(120,214,248,.88)'; g.beginPath(); const y0 = 3; let first = true; project(I, I, 0, 0, 38, 38); for (let j = 0; j <= nC; j++) { const i = (iR + j) % nV; const x = X1[i], y = PY(I.A[i], I.B[i], w(I.A[i])); if (first) { g.moveTo(x, y - 7 * S); first = false; } g.lineTo(x, y); } const xl = X1[(iR + nC) % nV], xr = X1[iR], ym = PY(0, y0, 38); g.quadraticCurveTo((xl + xr) / 2, ym + 9 * S, xr, Y1[iR] - 7 * S); g.fill(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2 * S; g.beginPath(); g.ellipse(PX(-2, 0), PY(-2, 2, 38), 23 * S * (1 + hop * .2), 8 * S, 0, .1, Math.PI - .1); g.stroke(); break; }
      case 'cloud': { put(g, 0, 0, 52 + hop * 8); g.rotate(ln * .7); const p = 1 + Math.sin(t * 1.9) * .025 + hop * .16; g.scale(p, p * (1 - hop * .06)); cloud(g, -5 * S, 0, .6 * S, '#ffffff'); g.fillStyle = 'rgba(244,120,106,.45)'; g.beginPath(); g.ellipse(-17 * S, 3 * S, 5 * S, 3.4 * S, 0, 0, TAU); g.ellipse(17 * S, 3 * S, 5 * S, 3.4 * S, 0, 0, TAU); g.fill(); g.strokeStyle = '#6d5a72'; g.lineWidth = 2.4 * S; g.lineCap = 'round'; const up = pl > .05 || q.joy > .5; g.beginPath(); g.arc(-8 * S, (up ? 0 : -5) * S, 4 * S, (up ? 1.1 : .1) * Math.PI, (up ? 1.9 : .9) * Math.PI); g.stroke(); g.beginPath(); g.arc(8 * S, (up ? 0 : -5) * S, 4 * S, (up ? 1.1 : .1) * Math.PI, (up ? 1.9 : .9) * Math.PI); g.stroke(); g.beginPath(); g.arc(0, 3 * S, 3.4 * S, .1 * Math.PI, .9 * Math.PI); g.stroke(); g.restore(); break; }
      case 'flag': { const L = [[-32, 84, '#ff6f61'], [0, 100, '#ffd04a'], [32, 84, '#4fa8f0']], o = si >= 0 ? L : [...L].reverse(); for (const [a, h, col] of o) { put(g, a, 0, 24); g.rotate(ln * .55); g.fillStyle = '#d9a066'; rr(g, -2.4 * S, -h * S * .82, 4.8 * S, h * S * .82, 2 * S); g.fill(); ball(g, 0, -h * S * .82, 4.6 * S, '#ffe08a'); const G = g.createLinearGradient(0, 0, -36 * S, 0); G.addColorStop(0, tone(col, .2)); G.addColorStop(.5, col); G.addColorStop(1, tone(col, -.12)); g.fillStyle = G; g.beginPath(); const y0 = -h * S * .8, sp = q.wind || 0, dir = c >= 0 ? -1 : 1, W = 33 * S, H = 25 * S, wv = x => Math.sin(t * (5 + sp * 5) - x * 5 + a) * (2.5 + hop * 4) * S * x + (1 - sp) * x * x * 6 * S; for (let i = 0; i <= 6; i++) g.lineTo(dir * W * i / 6, y0 + wv(i / 6)); g.lineTo(dir * W * .72, y0 + H / 2 + wv(.72)); for (let i = 6; i >= 0; i--) g.lineTo(dir * W * i / 6, y0 + H + wv(i / 6)); g.closePath(); g.fill(); g.restore(); } break; }
      case 'music': { prism(g, R.c27, 0, 0, 30, 42, '#ffd36a', { top: .8 }); prism(g, R.c20, 0, 0, 42, 48, '#fff0cd'); put(g, 0, 0, 48 + hop * 10); const sp = Math.cos(t * 1.4 + (q.spin || 0)); g.rotate(ln * .6); g.scale(Math.sign(sp || 1) * Math.max(.3, Math.abs(sp)), 1); friend(g, 'mouse', { s: .52 * S, joy: pl > .05 ? 1 : .4, arm: .9, color: '#e6d3f2', scarf: '#ff8fb3', t }); g.restore(); break; }
      case 'xylo': { const o = [0, 1, 2, 3, 4, 5]; if (si < 0) o.reverse(); for (const i of o) { const on = Math.max(0, 1 - Math.abs((1 - pl) * 7 - i) * .9) * (pl > .02 ? 1 : 0); prism(g, R.bar[i], -36 + i * 14.4, 0, 46 - on * 4, 53 - on * 4, TONES[i], { top: .82 + on * .18 }); } const u = pl > .02 ? (1 - pl) * 7 : 2.5 + Math.sin(t * .9) * 2.2, bz = pl > .02 ? Math.abs(Math.sin(u * Math.PI)) * 16 : 0; ball(g, PX(-36 + clamp(u, 0, 5) * 14.4, 0), PY(-36 + clamp(u, 0, 5) * 14.4, 0, 62 + bz), 9 * S, '#ffffff'); break; }
      case 'cake': { const h = hop * 7; prism(g, R.c29, 0, 0, 30, 54, '#ffe3b8', { top: .96 }); band2(g, R.c29, 47, 55, '#fff6ee'); for (let i = 0; i < 8; i++) { const q0 = i / 8 * TAU + .2, a = Math.cos(q0) * 23, b = Math.sin(q0) * 21; if (depth(a, b) < 6) berry(g, a, b, 58 + h * .6, 5.2); } prism(g, R.c14, 0, 0, 55 + h, 72 + h, '#ffb3c6', { top: .98 }); for (let i = 0; i < 8; i++) { const q0 = i / 8 * TAU + .2, a = Math.cos(q0) * 23, b = Math.sin(q0) * 21; if (depth(a, b) >= 6) berry(g, a, b, 58 + h * .6, 5.2); } berry(g, 0, 0, 80 + h * 1.9, 9.5); break; }
      case 'block': for (let i = 0; i < 6; i++) { const b = CUBES[i], h = Math.sin(clamp(pl * 1.5 - i * .08, 0, 1) * Math.PI) * i * 3.2, off = ln * (b[2] - 20) * .8; prism(g, i === 5 ? R.c14 : R.q12, b[0] + off, b[1], b[2] + h, b[2] + 25 + h, b[3], i === 5 ? { R2: R.c6 } : null); } break;
    }
  }
  function band2(g, R0, z0, z1, col) { project(R0, R0, 0, 0, z0, z1); g.fillStyle = shade(col, .8); g.beginPath(); for (let j = 0; j <= nC; j++) { const i = (iR + j) % nV; g.lineTo(X1[i], Y1[i]); } for (let j = nC; j >= 0; j--) { const i = (iR + j) % nV; g.lineTo(X0[i], Y0[i] + (j % 2 ? 4 : 0) * S); } g.closePath(); g.fill(); }
  function berry(g, a, b, z, r) { const x = PX(a, b), y = PY(a, b, z); ball(g, x, y, r * S, '#ff5468'); }
  function bloom5(g, x, y, r, col, rot) { for (let k = 0; k < 2; k++) { g.fillStyle = k ? col : tone(col, -.24); g.beginPath(); for (let i = 0; i < 5; i++) { const a = rot + i * TAU / 5, px = x + Math.cos(a) * r * .58, py = y + Math.sin(a) * r * .56 + (k ? 0 : r * .12), q = r * (k ? .42 : .45); g.moveTo(px + q, py); g.arc(px, py, q, 0, TAU); } g.fill(); } g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(x, y, r * .34, 0, TAU); g.fill(); g.fillStyle = '#ffb93f'; g.beginPath(); g.arc(x + r * .04, y + r * .05, r * .24, 0, TAU); g.fill(); }
  const hook = (g, a, col) => { const x = PX(a, 0), y = PY(a, 0, 18); ball(g, x, y, 6 * S, col, { shine: 0 }); };
  const spots = (hl) => [[-hl, -1], [-hl, 1], [hl, -1], [hl, 1]];
  function wheels(g, L, hw, R0, rot, col, hub, front, im) { for (const [a, sd] of L) { if ((sd * c >= 0) !== front) continue; if (!front && Math.abs(c) > .72) continue; wheel(g, a, sd * hw, sd, R0, R0, rot, col, hub, im); } }
  const W4 = spots(29), W6 = [[-39, -1], [-39, 1], [-2, -1], [-2, 1], [35, -1], [35, 1]];

  // 車両。原点は床の中心。q に動きの値
  function car(g, m, s, th, q) {
    const M = KINDS[m]; frame(s, th, q.pit || 0, q.rol || 0); const far = si >= 0;
    hook(g, far ? -56 : 56, far ? '#5aa9f2' : '#ff6b62');
    wheels(g, W4, 26, 13, q.rot || 0, '#ffe2ad', '#e8604f', false, q.wc); prism(g, R.ch, 0, 0, 9, 21, '#c98a50', { top: -1 });
    const low = m === 'music' || m === 'cake' || m === 'xylo' || m === 'block', top = low ? 36 : 47;
    tubBack(g, R.tub, R.tubIn, 0, 20, top, M.col, M.inner); if (!low) cargo(g, m, q); tubFront(g, R.tub, R.tubIn, 0, 20, top, M.col);
    if (!low) sideArt(g, M.art, M.col); else { cargo(g, m, q); }
    wheels(g, W4, 26, 13, q.rot || 0, '#ffe2ad', '#e8604f', true, q.wc); hook(g, far ? 56 : -56, far ? '#ff6b62' : '#5aa9f2');
  }
  // 赤い木の機関車
  function loco(g, s, th, q) {
    frame(s, th, q.pit || 0, q.rol || 0); const up = si < -.02, t = q.t, ch = q.puff || 0;
    if (si >= 0) hook(g, -65, '#5aa9f2');
    wheels(g, W6, 26, 15, q.rot, '#ffcf55', '#e2574c', false, q.wl); prism(g, R.lch, 0, 0, 10, 22, '#5a6299', { top: -1 }); prism(g, R.base, 0, 0, 21, 35, '#e2483f');
    const cabin = () => { tubBack(g, R.cab, R.cabIn, -34, 34, 66, '#ef6a52', '#8a3b34'); if (q.driver !== 0) { put(g, -35, 0, 42); friend(g, 'bear', { s: .66 * S, joy: q.joy, lookX: q.lookX, lookY: q.lookY, blink: q.blink, tilt: q.lean || 0, t, scarf: '#ffd257' }); g.rotate(q.lean || 0); cap(g, (q.lookX || 0) * 2 * S); g.restore(); } tubFront(g, R.cab, R.cabIn, -34, 34, 66, '#ef6a52'); if (Math.abs(c) > .12) { plane(g, near() * 30.2); g.fillStyle = '#ffe9b8'; starPath(g, -34, 51, 10, Math.PI); g.fill(); g.restore(); } };
    const boiler = () => { log(g, -14, 44, 56, 23, '#ee5145'); band(g, 2, 56, 23.4, '#ffd36a', 4); band(g, 30, 56, 23.4, '#ffd36a', 4); };
    const top = () => { const d = () => { ball(g, PX(9, 0), PY(9, 0, 82), 9.5 * S, '#ffcf55'); }, m = () => { const z = 78, h = 22 * (1 + ch * .12); prism(g, R.c9, 30, 0, z, z + h, '#4a69b8', { R2: R.c10, edge: .3 }); prism(g, R.c10, 30, 0, z + h - 1, z + h + 9, '#ffcf55', { R2: R.c14, top: .12 }); }; if (up) { m(); d(); } else { d(); m(); } };
    if (up) { nose(g, 47, 55, 23, q); boiler(); top(); cabin(); } else { cabin(); boiler(); top(); nose(g, 47, 55, 23, q); }
    if (Math.abs(c) > .1) { plane(g, near() * 30.4); g.strokeStyle = '#ffd36a'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-50, 28); g.lineTo(50, 28); g.stroke(); g.restore(); }
    wheels(g, W6, 26, 15, q.rot, '#ffcf55', '#e2574c', true, q.wl);
    if (Math.abs(c) > .1) { plane(g, near() * 34); g.strokeStyle = '#fff1d2'; g.lineWidth = 5; g.lineCap = 'round'; const ry = Math.sin(-q.rot) * 7, rx = Math.cos(-q.rot) * 7; g.beginPath(); g.moveTo(-39 + rx, 15 + ry); g.lineTo(35 + rx, 15 + ry); g.stroke(); g.restore(); }
    if (si < 0) hook(g, -65, '#5aa9f2');
  }
  function cap(g, dx) { const y = -70 * .66 * S, u = .66 * S; g.save(); g.translate(dx, y); g.fillStyle = '#4a69b8'; g.beginPath(); g.moveTo(-24 * u, -19 * u); g.quadraticCurveTo(-27 * u, -42 * u, 0, -42 * u); g.quadraticCurveTo(27 * u, -42 * u, 24 * u, -19 * u); g.quadraticCurveTo(0, -28 * u, -24 * u, -19 * u); g.fill(); g.fillStyle = '#35508f'; g.beginPath(); g.ellipse(4 * u, -19 * u, 25 * u, 6 * u, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-9 * u, -35 * u, 8 * u, 3.4 * u, -.4, 0, TAU); g.fill(); g.restore(); }
  return { wface, ring, frame, prism, plane, tubBack, tubFront, near, PX, PY, car, loco, KINDS, shade, R, TONES, log };
}

/* ================= 部屋 ================= */
// 線路: 画面上のたまご形の輪。駅（下）を右へ出て、右を上り、町の前（上）を左へ、本のトンネル（左）を下って戻る
const P0 = [[350, 862], [520, 876], [700, 886], [880, 890], [1030, 880], [1140, 836], [1190, 750], [1192, 650], [1166, 552], [1086, 480], [950, 448], [800, 460], [650, 441], [500, 452], [350, 459], [250, 500], [204, 560], [195, 640], [197, 720], [240, 806]];
const N = 640, TX = new Float64Array(N), TY = new Float64Array(N); let LEN = 0;
{ const D = [], n = P0.length; for (let i = 0; i < n; i++) { const [a, b, c, d] = [P0[(i + n - 1) % n], P0[i], P0[(i + 1) % n], P0[(i + 2) % n]]; for (let j = 0; j < 40; j++) { const t = j / 40, f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t); D.push([f(0), f(1)]); } }
  const L = [0]; for (let i = 1; i <= D.length; i++) { const p = D[i - 1], q = D[i % D.length]; L.push(L[i - 1] + Math.hypot(q[0] - p[0], (q[1] - p[1]) / K) / persp((p[1] + q[1]) / 2)); } LEN = L[D.length];
  let k = 0; for (let i = 0; i < N; i++) { const s = i / N * LEN; while (L[k + 1] < s) k++; const u = (s - L[k]) / (L[k + 1] - L[k]), p = D[k], q = D[(k + 1) % D.length]; TX[i] = p[0] + (q[0] - p[0]) * u; TY[i] = p[1] + (q[1] - p[1]) * u; } }
const md = (a, n) => ((a % n) + n) % n;
const tp = { x: 0, y: 0 }; const at = s => { const f = md(s, LEN) / LEN * N, i = Math.floor(f) % N, j = (i + 1) % N, u = f - Math.floor(f); tp.x = TX[i] + (TX[j] - TX[i]) * u; tp.y = TY[i] + (TY[j] - TY[i]) * u; return tp; };
const pose = (s, h, o) => { const a = at(s + h * .62), ax = a.x, ay = a.y, b = at(s - h * .62); o.x = (ax + b.x) / 2; o.y = (ay + b.y) / 2; o.th = Math.atan2((ay - b.y) / K, ax - b.x); o.sc = persp(o.y); return o; };
const nearS = (x, y) => { let m = 1e9, k = 0; for (let i = 0; i < N; i++) { const d = (TX[i] - x) ** 2 + ((TY[i] - y) / .8) ** 2; if (d < m) { m = d; k = i; } } return [k / N * LEN, Math.sqrt(m)]; };
const inside = (x, y) => { let r = false; for (let i = 0, j = N - 8; i < N; j = i, i += 8) if ((TY[i] > y) !== (TY[j] > y) && x < (TX[j] - TX[i]) * (y - TY[i]) / (TY[j] - TY[i]) + TX[i]) r = !r; return r; };
const S0 = nearS(905, 890)[0], MOUTH = 704, SM = nearS(196, MOUTH)[0], BACK = nearS(204, 566)[0];
const SPOTS = [[720, 742], [545, 612], [905, 612], [430, 735], [985, 740], [725, 590]];
const DECK = ['bunny', 'fruit', 'star', 'flower', 'pool', 'cloud', 'panda', 'xylo', 'flag', 'music', 'frog', 'cake', 'elephant', 'block', 'fox', 'pig'];
const GAP = 18, SL = 9, HL = 52, LHL = 64, MAXN = 9, RUNN = 8;
const THEMES = [
  { m1: '#3a3aa6', a1: .78, m2: '#7f7ad6', a2: .40, sky: ['#28307e', '#7a6fd0'], puff: ['#ffd9ec', '#d9d3ff', '#c9ecff', '#fff3c4'], bulb: ['#ffd76a', '#ff9ec7', '#8fe0ff', '#c6a6ff'], trail: i => i * 11 + 190, bit: 'spark', bc: ['#fff1b0', '#cfe6ff', '#ffd0f0'] },
  { m1: '#ff9478', a1: .50, m2: '#ffd9b0', a2: .28, sky: ['#ff9a76', '#ffe0a0'], puff: ['#ffe0a8', '#ffc4c0', '#fff0d8', '#ffd0e6'], bulb: ['#fff0a0', '#ffc070', '#ff9a8a', '#ffe08a'], trail: i => 22 + 24 * Math.sin(i * .4), bit: 'petal', bc: ['#ff9fb6', '#ffd0a0', '#fff0c8'] },
  { m1: '#ffc4f0', a1: .46, m2: '#fff0fa', a2: .16, sky: ['#7cc8ff', '#eafaff'], puff: ['#ffb3b3', '#ffdca0', '#fff3a8', '#b8ecb0', '#a8dcff', '#d3bfff'], bulb: ['#ff8a8a', '#ffd35a', '#8fe07a', '#6cc8ff', '#c39bff'], trail: i => i * 15, bit: 'heart', bc: ['#ff8fab', '#ffd35a', '#8fd8ff', '#b5e88a'] },
];

TOYBOX.room({
  id: '07', slug: 'densha', accent: '#e2574c',
  create(api) {
    const { W, H, BLEED, clamp, lerp, smooth, easeOut, easeBack, tone, mix, alpha, ball, glow, shadow, rr, starPath, heartPath, flower, leaf, cloud, texture, sfx, range, pick, rand } = api;
    const D = tk(api), R = D.R;

    /* ---------- 焼いておく絵 ---------- */
    const strip = (g, w0, w1, dy, from = 0, to = N) => { // 線路に沿った帯（w は地面の幅）
      g.beginPath(); const e = (i, w) => { const p = TX[md(i + 1, N)] - TX[md(i - 1, N)], q = (TY[md(i + 1, N)] - TY[md(i - 1, N)]) / K, l = Math.hypot(p, q) || 1, j = md(i, N), s = persp(TY[j]) * w; g.lineTo(TX[j] - q / l * s, TY[j] + p / l * s * K + dy * persp(TY[j])); };
      for (let i = from; i <= to; i++) e(i, w0); for (let i = to; i >= from; i--) e(i, w1); g.closePath(); g.fill();
    };
    const bg = api.layer(BLEED.w, BLEED.h, g => {
      g.translate(-BLEED.x, -BLEED.y); const X = BLEED.x, Y = BLEED.y, BW = BLEED.w, G = (x0, y0, x1, y1, ...c) => { const q = g.createLinearGradient(x0, y0, x1, y1); c.forEach((v, i) => q.addColorStop(i / (c.length - 1), v)); return q; };
      // かべ
      g.fillStyle = G(0, Y, 0, 262, '#fde9c9', '#fbd9b0'); g.fillRect(X, Y, BW, 330);
      for (let x = X; x < X + BW; x += 56) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, Y, 28, 322); }
      for (let i = 0; i < 40; i++) { const x = X + 14 + (i * 112) % BW + (Math.floor(i * 112 / BW) % 2) * 56, y = -30 + Math.floor(i * 112 / BW) * 74; g.fillStyle = 'rgba(240,160,120,.20)'; starPath(g, x, y, 9, .1); g.fill(); }
      texture(g, 'paper', X, Y, BW, 330, .7);
      // はば木と床
      g.fillStyle = G(0, 236, 0, 268, '#fffaf0', '#ead3b6'); g.fillRect(X, 238, BW, 28); g.fillStyle = 'rgba(120,70,50,.22)'; g.fillRect(X, 264, BW, 6);
      g.fillStyle = G(0, 268, 0, H + 60, '#d9a066', '#e8b67c', '#dda76b'); g.fillRect(X, 268, BW, 830);
      { let y = 268, h = 30; const r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(77); while (y < 1100) { let x = X - r() * 200; while (x < X + BW) { const w = 260 + r() * 260; g.fillStyle = `rgba(${r() < .5 ? '120,60,20' : '255,235,190'},${.04 + r() * .1})`; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(110,60,30,.25)'; g.fillRect(x, y, 2, h); x += w; } g.fillStyle = 'rgba(110,60,30,.28)'; g.fillRect(X, y, BW, 1.6); g.fillStyle = 'rgba(255,240,210,.35)'; g.fillRect(X, y + 1.6, BW, 1.4); y += h; h += 3.2; } }
      texture(g, 'wood', X, 268, BW, 830, .8);
      g.fillStyle = G(0, 268, 0, 330, 'rgba(110,60,50,.30)', 'rgba(110,60,50,0)'); g.fillRect(X, 268, BW, 62);
      // じゅうたん
      const rug = (i) => { const p = [[92 + i, 318 + i * .7], [1274 - i, 318 + i * .7], [1392 - i, 1006 - i], [-26 + i, 1006 - i]], r = 62; g.beginPath(); for (let q = 0; q < 4; q++) { const a = p[q], b = p[(q + 1) % 4], z = p[(q + 3) % 4], ta = Math.hypot(a[0] - z[0], a[1] - z[1]), tb = Math.hypot(b[0] - a[0], b[1] - a[1]); g.lineTo(a[0] + (z[0] - a[0]) * r / ta, a[1] + (z[1] - a[1]) * r / ta); g.quadraticCurveTo(a[0], a[1], a[0] + (b[0] - a[0]) * r / tb, a[1] + (b[1] - a[1]) * r / tb); } g.closePath(); };
      g.save(); g.translate(5, 13); g.fillStyle = 'rgba(80,35,40,.16)'; rug(-9); g.fill(); g.fillStyle = 'rgba(80,35,40,.22)'; rug(-3); g.fill(); g.restore();
      g.fillStyle = '#e77f68'; rug(0); g.fill(); g.fillStyle = '#fff0d3'; rug(13); g.fill();
      g.save(); rug(13); g.clip(); for (let i = 0; i < 60; i++) { for (const y of [338, 990]) { g.fillStyle = ['#f2a65a', '#6fbfa5', '#ef8d8d'][i % 3]; const x = -20 + i * 24.5, d = y < 500 ? 1 : -1; g.beginPath(); g.moveTo(x, y - 6 * d); g.lineTo(x + 20, y - 6 * d); g.lineTo(x + 10, y + 7 * d); g.fill(); } } g.restore();
      g.save(); rug(32); g.fillStyle = G(0, 340, 0, 990, '#9ad0a0', '#aedd9f', '#9fd596'); g.fill(); g.clip();
      // フェルトの丘と池
      const patch = (x, y, rx, ry, c1, rot, st) => { g.fillStyle = 'rgba(50,90,60,.16)'; g.beginPath(); g.ellipse(x + 3, y + 6, rx, ry, rot, 0, TAU); g.fill(); g.fillStyle = c1; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); g.strokeStyle = st; g.lineWidth = 3; g.setLineDash([11, 9]); g.lineCap = 'round'; g.beginPath(); g.ellipse(x, y, rx - 10, ry - 8, rot, 0, TAU); g.stroke(); g.setLineDash([]); };
      patch(700, 672, 452, 172, '#b9e5a6', 0, 'rgba(255,255,255,.65)'); patch(40, 560, 190, 90, '#8cc890', .2, 'rgba(255,255,255,.4)'); patch(1330, 860, 190, 100, '#8cc890', -.2, 'rgba(255,255,255,.4)'); patch(560, 985, 330, 46, '#8fcb92', 0, 'rgba(255,255,255,.35)');
      patch(690, 672, 150, 54, '#a5dff0', -.05, 'rgba(255,255,255,.85)'); g.fillStyle = 'rgba(255,255,255,.4)'; for (const [x, y, w] of [[640, 658, 34], [716, 690, 42], [752, 654, 22]]) { rr(g, x, y, w, 5, 3); g.fill(); }
      const r2 = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(4242); for (let i = 0; i < 64; i++) { const x = r2() * 1366, y = 350 + r2() * 620, q = nearS(x, y)[1]; if (q < 66 || (Math.abs(x - 690) < 170 && Math.abs(y - 672) < 66)) continue; const s = persp(y); if (i % 3 === 0) { flower(g, x, y, 7.5 * s, ['#ffffff', '#ffe07a', '#ffc2d4'][i % 9 / 3], { rot: i }); } else { g.strokeStyle = 'rgba(70,140,80,.45)'; g.lineWidth = 3 * s; g.lineCap = 'round'; for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(x + d * 3 * s, y); g.quadraticCurveTo(x + d * 4 * s, y - 7 * s, x + d * 8 * s, y - (11 - Math.abs(d) * 3) * s); g.stroke(); } } }
      texture(g, 'felt', 0, 330, 1366, 680, 1); g.restore();
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.setLineDash([14, 10]); rug(38); g.stroke(); g.setLineDash([]);
      // 木の線路
      for (const [w, d, a] of [[50, 13, .10], [44, 11, .14], [39, 9, .18]]) { g.fillStyle = `rgba(50,50,30,${a})`; strip(g, -w, w, d); }
      g.fillStyle = '#a86a3a'; strip(g, -36, 36, 9); g.fillStyle = '#c98d54'; strip(g, -36, 36, 6);
      for (let i = 0; i < 32; i++) { g.fillStyle = ['#f0c890', '#ecc087', '#f4cf9b'][i % 3]; strip(g, -36, 36, 0, i * 20, i * 20 + 20); }
      g.strokeStyle = 'rgba(150,90,45,.16)'; g.lineWidth = 1.6; for (const w of [-31, -27, -9, -3, 4, 10, 28, 32]) { for (let i = (w + 40) % 7; i < N; i += 46) { g.beginPath(); for (let j = i; j < i + 34; j += 3) { const a = md(j + 1, N), b = md(j - 1, N), p = TX[a] - TX[b], q = (TY[a] - TY[b]) / K, l = Math.hypot(p, q), z = md(j, N), s = persp(TY[z]) * (w + Math.sin(j * .13) * 1.5); g.lineTo(TX[z] - q / l * s, TY[z] + p / l * s * K); } g.stroke(); } }
      for (const w of [-19, 19]) { g.fillStyle = '#a56b3e'; strip(g, w - 4.6, w + 4.6, 0); g.fillStyle = '#c4884f'; strip(g, w - 1.5, w + 4.6, .8); g.fillStyle = 'rgba(255,246,220,.6)'; strip(g, w + 4.6, w + 6.4, 0); }
      g.fillStyle = 'rgba(255,250,228,.7)'; strip(g, -36, -33.6, 0); g.fillStyle = 'rgba(255,240,205,.5)'; strip(g, 34, 36, 0);
      for (let i = 0; i < 32; i++) { g.fillStyle = 'rgba(130,75,40,.5)'; strip(g, -36, 36, 0, i * 20, i * 20 + .5); const j = i * 20; g.beginPath(); g.fillStyle = 'rgba(130,75,40,.28)'; g.ellipse(TX[j], TY[j], 6 * persp(TY[j]), 4.4 * persp(TY[j]), 0, 0, TAU); g.fill(); }
      // かべの物: 絵・ガーランド・たな
      const pic = (x, y, w, h, fn) => { g.fillStyle = 'rgba(120,70,50,.2)'; rr(g, x + 4, y + 7, w, h, 8); g.fill(); g.fillStyle = G(x, y, x + w, y + h, '#e9b77e', '#c98a50'); rr(g, x, y, w, h, 8); g.fill(); g.save(); rr(g, x + 9, y + 9, w - 18, h - 18, 4); g.clip(); g.translate(x + 9, y + 9); fn(w - 18, h - 18); g.restore(); };
      pic(206, 72, 142, 108, (w, h) => { g.fillStyle = '#bfe6f5'; g.fillRect(0, 0, w, h); ['#ff8f86', '#ffc85c', '#fff08a', '#9fdc8c', '#86c8f5'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); g.arc(w * .5, h * .92, 62 - i * 7, Math.PI, TAU); g.stroke(); }); g.fillStyle = '#8fce7d'; g.beginPath(); g.ellipse(w * .3, h + 8, 70, 30, 0, 0, TAU); g.ellipse(w * .85, h + 10, 60, 28, 0, 0, TAU); g.fill(); });
      g.fillStyle = 'rgba(120,70,50,.18)'; rr(g, 1046, 176, 264, 14, 5); g.fill(); g.fillStyle = G(0, 160, 0, 178, '#f0c890', '#c98a50'); rr(g, 1040, 160, 268, 17, 6); g.fill(); for (const x of [1072, 1266]) { g.fillStyle = '#b97c46'; g.beginPath(); g.moveTo(x, 177); g.lineTo(x + 14, 177); g.lineTo(x + 7, 202); g.fill(); }
      [['#5aa9e6', 15, 62], ['#ff8a70', 18, 72], ['#ffd15c', 13, 58], ['#7cc88a', 17, 68], ['#b18be0', 14, 60]].reduce((x, [c, w, h]) => { g.fillStyle = G(x, 0, x + w, 0, tone(c, .2), tone(c, -.22)); rr(g, x, 161 - h, w, h, 3); g.fill(); g.fillStyle = 'rgba(255,245,215,.8)'; g.fillRect(x + 2, 161 - h + 9, w - 4, 3); g.fillRect(x + 2, 161 - 14, w - 4, 3); return x + w + 1.5; }, 1058);
      ball(g, 1170, 138, 23, '#ff9fb6'); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 6; g.beginPath(); g.ellipse(1170, 138, 22, 7, -.3, 0, TAU); g.stroke();
      g.save(); g.translate(1232, 161); D.frame(1, .3); D.prism(g, R.q12, -14, 0, 0, 24, '#6fc3e8'); D.prism(g, R.q12, 16, 2, 0, 24, '#ffb04a'); D.prism(g, R.c14, 1, 0, 24, 48, '#f07a6a', { R2: R.c6 }); g.restore();
      g.strokeStyle = '#c98a50'; g.lineWidth = 3; for (const [x0, x1] of [[-240, 206], [206, 520], [850, 1120], [1120, 1606]]) { g.beginPath(); g.moveTo(x0, -10); g.quadraticCurveTo((x0 + x1) / 2, 62, x1, -10); g.stroke(); const n = Math.round((x1 - x0) / 46); for (let i = 0; i < n; i++) { const u = (i + .5) / n, x = lerp(x0, x1, u), y = -10 + 72 * 2 * u * (1 - u), c = ['#ff8a7a', '#ffd15c', '#7cc8a0', '#79b8ee', '#f5a3c4'][i % 5]; g.fillStyle = G(x - 15, y, x + 15, y + 30, tone(c, .2), tone(c, -.1)); g.beginPath(); g.moveTo(x - 16, y - 1); g.lineTo(x + 16, y - 1); g.lineTo(x, y + 32); g.fill(); } }
      { const kx = 958, ky = 92; g.fillStyle = 'rgba(120,70,50,.2)'; rr(g, kx - 33, ky - 40, 76, 146, 16); g.fill(); const W1 = G(kx - 38, 0, kx + 38, 0, '#dca066', '#ad6f3e'); g.fillStyle = W1; rr(g, kx - 38, ky - 46, 76, 146, 18); g.fill(); g.fillStyle = '#7d4a2e'; rr(g, kx - 24, ky + 30, 48, 60, 9); g.fill(); g.fillStyle = 'rgba(60,25,20,.25)'; g.fillRect(kx - 22, ky + 30, 44, 7); ball(g, kx, ky - 8, 33, '#ffcf6a', { shine: 0 }); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(kx, ky - 8, 27, 0, TAU); g.fill(); g.fillStyle = '#e9a77c'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.arc(kx + Math.cos(a) * 22, ky - 8 + Math.sin(a) * 22, i % 3 ? 1.6 : 2.8, 0, TAU); g.fill(); } }
      // 窓のまわりの光
      glow(g, 640, 90, 420, '#fff3c8', .5, false);
    });
    const bgg = bg.getContext('2d');

    // 本のトンネル（正面の口は透明な穴）
    const TUN = { x: 60, y: 372, w: 272, h: 346 };
    const tunnel = api.layer(TUN.w, TUN.h, g => {
      g.translate(-TUN.x, -TUN.y); const cx = 196, y1 = MOUTH - 138, dp = 142, w2 = 122, rise = 36;
      const piles = [[72, 66], [254, 66]], cs = [['#f2a14e', 0], ['#5fb2e8', 1], ['#ef7f8d', 0], ['#7ac58b', 1], ['#a88be6', 0], ['#ffcf5c', 1]];
      piles.forEach(([x, w], s) => { let y = MOUTH; for (let i = 0; i < 6; i++) { const [c, sp] = cs[(i + s * 3) % 6], h = 23, j = [2, -4, 3, -2, 4, 0][(i + s * 2) % 6], x0 = x + j; y -= h;
        const q = g.createLinearGradient(x0, y, x0 + w, y + h); q.addColorStop(0, tone(c, .25)); q.addColorStop(.6, c); q.addColorStop(1, tone(c, -.2)); g.fillStyle = tone(c, -.4); rr(g, x0, y + 1.5, w, h, 5); g.fill(); g.fillStyle = q; rr(g, x0, y, w, h - 1.5, 5); g.fill();
        if (sp) { const p = g.createLinearGradient(0, y + 4, 0, y + h - 5); p.addColorStop(0, '#fffdf2'); p.addColorStop(1, '#ecd9b4'); g.fillStyle = p; rr(g, x0 + (s ? 5 : 0), y + 4, w - 5, h - 9.5, 2); g.fill(); g.strokeStyle = 'rgba(160,120,80,.35)'; g.lineWidth = 1; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x0 + 5, y + 4 + k * 3.4); g.lineTo(x0 + w - 5, y + 4 + k * 3.4); g.stroke(); } } else { g.fillStyle = 'rgba(255,240,190,.9)'; g.fillRect(x0 + 9, y + 2, 4, h - 5); g.fillRect(x0 + w - 13, y + 2, 4, h - 5); if (i % 2) heartPath(g, x0 + w / 2, y + h / 2 - 1, 6); else starPath(g, x0 + w / 2, y + h / 2 - 1, 6.5); g.fill(); } } });
      // 屋根: ひらいて伏せた大きな本
      const pg = (yo, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - w2 + 8, y1 + yo); g.quadraticCurveTo(cx - 46, y1 - rise + yo - 8, cx, y1 - rise + yo + 4); g.quadraticCurveTo(cx + 46, y1 - rise + yo - 8, cx + w2 - 8, y1 + yo); g.lineTo(cx + w2 - 10, y1 + yo + 9); g.quadraticCurveTo(cx + 44, y1 - rise + yo + 6, cx, y1 - rise + yo + 18); g.quadraticCurveTo(cx - 44, y1 - rise + yo + 6, cx - w2 + 10, y1 + yo + 9); g.closePath(); g.fill(); };
      for (let i = 4; i >= 0; i--) pg(i * 2.6 + 1, i % 2 ? '#e9d3a8' : '#fff9e6');
      const cover = d => { const q = g.createLinearGradient(cx, 0, cx + d * w2, 0); q.addColorStop(0, d < 0 ? '#5d8fe0' : '#4a78ca'); q.addColorStop(1, d < 0 ? '#7aa9f0' : '#3a61ad'); g.fillStyle = q; g.beginPath(); g.moveTo(cx, y1 - rise); g.quadraticCurveTo(cx + d * 50, y1 - rise - 10, cx + d * w2, y1 + 2); g.lineTo(cx + d * w2, y1 + 2 - dp); g.quadraticCurveTo(cx + d * 50, y1 - rise - 10 - dp, cx, y1 - rise - dp); g.closePath(); g.fill(); };
      cover(-1); cover(1); g.save(); g.beginPath(); g.rect(TUN.x, TUN.y, TUN.w, y1 - TUN.y + 4); g.clip(); 
      g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(cx - 8, y1 - rise); g.lineTo(cx + 8, y1 - rise); g.lineTo(cx + 8, y1 - rise - dp); g.lineTo(cx - 8, y1 - rise - dp); g.fill();
      g.strokeStyle = '#ffd98a'; g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(cx + d * 20, y1 - rise - 14); g.quadraticCurveTo(cx + d * 58, y1 - rise - 16, cx + d * (w2 - 11), y1 - 12); g.lineTo(cx + d * (w2 - 11), y1 + 14 - dp); g.quadraticCurveTo(cx + d * 58, y1 - rise + 6 - dp, cx + d * 20, y1 - rise + 10 - dp); g.closePath(); g.stroke(); }
      g.save(); g.transform(1, .2, 0, .86, cx + 64, y1 - rise - 56); g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(0, 0, 27, .5, TAU - .5); g.quadraticCurveTo(2, 0, 23.7, 13); g.fill(); starPath(g, 22, -6, 8); g.fill(); g.restore();
      g.save(); g.transform(1, -.2, 0, .86, cx - 64, y1 - rise - 56); g.fillStyle = '#fff3c8'; starPath(g, -4, 2, 23, .1); g.fill(); starPath(g, 26, -20, 8); g.fill(); starPath(g, 20, 26, 6); g.fill(); g.restore(); g.restore();
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - w2, y1 + 1); g.quadraticCurveTo(cx - 50, y1 - rise - 10, cx, y1 - rise); g.quadraticCurveTo(cx + 50, y1 - rise - 10, cx + w2, y1 + 1); g.stroke();
    });
    const HOLE = { x: 141, y: MOUTH - 134, w: 111, h: 134 };

    // 町の積み木（1個ずつの絵）
    const TH = .2, BS = 1; const wood = (w, h, fn) => { const c = api.layer(w, h, g => { g.translate(w / 2, h - 10); D.frame(BS, TH); fn(g); g.globalCompositeOperation = 'source-atop'; texture(g, 'wood', -w / 2, -h, w, h * 1.1, .55); }); return { c, w, h }; };
    const pr = D.ring; const face = (g, b, fn) => { D.plane(g, b); fn(); g.restore(); };
    const box = (hl, hw, h, col, deco) => { const o = wood(hl * 2 + hw + 26, h * HZ + hw * 1.6 + 30, g => { D.prism(g, pr(hl, hw, 4), 0, 0, 0, h, col); if (deco) face(g, hw + .2, () => deco(g)); }); o.hw = hw; return o; };
    const cone = (r, h, col, r2 = 2.5) => wood(r * 2 + 24, h * HZ + r * 1.4 + 26, g => D.prism(g, pr(r, r, r), 0, 0, 0, h, col, { R2: pr(r2, r2, r2) }));
    const cyl = (r, h, col, deco) => { const o = wood(r * 2 + 24, h * HZ + r * 1.4 + 26, g => { D.prism(g, pr(r, r, r), 0, 0, 0, h, col); if (deco) { g.save(); g.scale(1, 1); face(g, r * .98, () => deco(g)); g.restore(); } }); o.hw = r; return o; };
    const gable = (hl, hw, h, col) => wood(hl * 2 + hw + 30, h * HZ + hw * 1.6 + 28, g => { const q = (a, b, z) => [D.PX(a, b), D.PY(a, b, z)], poly = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(v => g.lineTo(v[0], v[1])); g.closePath(); g.fill(); g.strokeStyle = c; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); }; const f = [q(-hl, hw, 0), q(hl, hw, 0), q(0, hw, h)], b = [q(-hl, -hw, 0), q(hl, -hw, 0), q(0, -hw, h)]; poly(tone(col, .22), f[0], f[2], b[2], b[0]); poly(tone(col, -.24), f[1], f[2], b[2], b[1]); poly(col, ...f); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(...f[0]); g.lineTo(...f[2]); g.lineTo(...f[1]); g.stroke(); face(g, hw + .2, () => { g.fillStyle = 'rgba(255,250,230,.85)'; g.beginPath(); g.arc(0, h * .36, h * .15, 0, TAU); g.fill(); }); });
    const win = (g, a, z, w, h, c = '#8a6a78') => { g.fillStyle = '#fffaf0'; rr(g, a - w / 2 - 2.5, z - h / 2 - 2.5, w + 5, h + 5, 3); g.fill(); g.fillStyle = c; rr(g, a - w / 2, z - h / 2, w, h, 2); g.fill(); }, door = (g, a, w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(a - w / 2, 0); g.lineTo(a - w / 2, h - w / 2); g.arc(a, h - w / 2, w / 2, Math.PI, 0, true); g.lineTo(a + w / 2, 0); g.fill(); };
    const star3 = wood(52, 52, g => { g.fillStyle = '#e59a2c'; starPath(g, 1, -16, 19); g.fill(); g.fillStyle = '#ffd34d'; starPath(g, 0, -18, 18); g.fill(); });
    // 町の区画: [絵, 右ずれ, 高さ(px), 段階, 窓[[a,z,w,h]...]]
    const wn = (o, L, f) => { o.win = L; return o; };
    const mkBox = (hl, hw, h, col, L, dr) => wn(box(hl, hw, h, col, g => { for (const v of L) win(g, ...v); if (dr) door(g, ...dr); }), L);
    const TOWN = [
      { x: 1082, p: [[mkBox(38, 26, 56, '#ffd98f', [[-20, 34, 14, 16], [20, 34, 14, 16]], [0, 17, 32, '#c26a48']), 0, 0, 1], [gable(44, 28, 38, '#ef6a5c'), 0, 45, 1], [cone(17, 52, '#58b06a'), -52, 0, 2], [cone(12, 38, '#74c47c'), 50, 0, 3]] },
      { x: 980, p: [[cyl(25, 62, '#6cb9ee', g => { win(g, 0, 36, 14, 20); }), 0, 0, 1], [cyl(21, 40, '#f7f0dc', g => { win(g, 0, 20, 12, 14); }), 0, 49, 2], [cone(31, 48, '#ffb340'), 0, 81, 3], [cone(29, 22, '#ffb340', 25), 0, 49, 1, 2]] },
      { x: 880, p: [[mkBox(42, 26, 48, '#f7a5b8', [[-24, 26, 18, 20], [24, 26, 18, 20]], [0, 17, 34, '#a65b86']), 0, 0, 1], [mkBox(30, 22, 38, '#fff0d0', [[-13, 20, 12, 16], [13, 20, 12, 16]]), 0, 38, 2], [gable(36, 24, 34, '#8f86e0'), 0, 68, 3], [box(46, 28, 8, '#ffffff', g => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ff7f7a' : '#fff'; g.fillRect(-46 + i * 15.4, 0, 15.4, 8); } }), 0, 38, 1, 2]] },
      { x: 772, p: [[mkBox(30, 26, 82, '#8fd3b4', [[-13, 58, 13, 17], [13, 58, 13, 17]], [0, 18, 36, '#3f8f86']), 0, 0, 1], [box(25, 22, 42, '#fff3d8', g => { g.fillStyle = '#e2574c'; g.beginPath(); g.arc(0, 21, 16, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 21, 12.5, 0, TAU); g.fill(); g.strokeStyle = '#5b4a70'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 21); g.lineTo(0, 30); g.moveTo(0, 21); g.lineTo(6, 18); g.stroke(); }), 0, 65, 2], [cone(27, 44, '#ff8468'), 0, 98, 3], [gable(34, 27, 26, '#e2574c'), 0, 65, 1, 2]] },
      { x: 662, p: [[wn(box(46, 24, 52, '#c4a6ee', g => { door(g, 0, 32, 38, '#6d4f96'); win(g, -33, 32, 12, 18); win(g, 33, 32, 12, 18); }), [[-33, 32, 12, 18], [33, 32, 12, 18]]), 0, 0, 1], [cyl(16, 34, '#e0cdf8'), -34, 41, 2], [cyl(16, 34, '#e0cdf8'), 34, 41, 2], [cone(20, 38, '#ff9ec2'), -34, 68, 3], [cone(20, 38, '#ff9ec2'), 34, 68, 3], [star3, 0, 41, 1]] },
      { x: 552, p: [[box(40, 24, 62, '#ffb765', g => { g.fillStyle = '#9a5a3c'; g.beginPath(); g.moveTo(-22, 0); g.lineTo(-22, 20); g.arc(0, 20, 22, Math.PI, 0, true); g.lineTo(22, 0); g.fill(); }), 0, 0, 1], [mkBox(30, 20, 34, '#7fc4f0', [[-14, 18, 12, 14], [14, 18, 12, 14]]), 0, 49, 2], [gable(36, 22, 32, '#ff7468'), 0, 76, 3], [cyl(12, 26, '#fff0cf'), 0, 49, 1, 2]] },
      { x: 450, p: [[cyl(9, 22, '#b98352'), 0, 0, 1], [cone(34, 48, '#4fae72'), 0, 14, 1], [cone(27, 42, '#66bf7c'), 0, 38, 2], [star3, 0, 68, 3], [cone(17, 44, '#83cc86'), 44, 0, 3]] },
      { x: 356, p: [[mkBox(36, 26, 54, '#fff0cc', [[-18, 33, 14, 16]], [14, 18, 34, '#5a9fd8']), 0, 0, 1], [gable(42, 28, 40, '#4f9fe0'), 0, 43, 1], [cyl(8, 40, '#ef7a68'), 24, 44, 2], [cone(15, 44, '#74c47c'), 48, 0, 3]] },
    ];
    // クッションの山・おもちゃ箱・駅
    const cushion = (g, x, y, w, h, c, rot, pat) => { g.save(); g.translate(x, y); g.rotate(rot); const p = () => { g.beginPath(); g.moveTo(-w * .5, -h * .36); g.quadraticCurveTo(0, -h * .74, w * .5, -h * .36); g.quadraticCurveTo(w * .58, 0, w * .5, h * .4); g.quadraticCurveTo(0, h * .62, -w * .5, h * .4); g.quadraticCurveTo(-w * .58, 0, -w * .5, -h * .36); g.closePath(); }; const q = g.createRadialGradient(-w * .2, -h * .3, 8, 0, 0, w * .66); q.addColorStop(0, tone(c, .35)); q.addColorStop(.5, c); q.addColorStop(1, tone(c, -.3)); p(); g.fillStyle = q; g.fill(); g.save(); p(); g.clip(); g.fillStyle = 'rgba(255,255,255,.4)'; pat(g, w, h); texture(g, 'cloth', -w, -h, w * 2, h * 2, .9); g.restore(); g.strokeStyle = alpha(tone(c, .5), .8); g.lineWidth = 3; g.setLineDash([9, 6]); g.beginPath(); g.moveTo(-w * .47, h * .3); g.quadraticCurveTo(0, h * .5, w * .47, h * .3); g.stroke(); g.setLineDash([]); g.restore(); };
    const cush = [api.layer(280, 130, g => cushion(g, 140, 64, 230, 92, '#f28a7c', .02, (q, w) => { for (let x = -w; x < w; x += 34) q.fillRect(x, -90, 14, 180); })), api.layer(250, 120, g => cushion(g, 125, 60, 196, 86, '#69b7d8', -.05, (q, w) => { for (let i = 0; i < 26; i++) { q.beginPath(); q.arc(-w * .5 + (i % 7) * 34, -40 + Math.floor(i / 7) * 28 + (i % 2) * 12, 7, 0, TAU); q.fill(); } })), api.layer(210, 110, g => cushion(g, 105, 56, 156, 78, '#ffd06a', .05, (q) => { for (let i = 0; i < 12; i++) { starPath(q, -70 + (i % 5) * 36, -26 + Math.floor(i / 5) * 30, 9); q.fill(); } }))];
    const BOX = { x: 116, y: 978 };
    const BR = pr(82, 38, 7), BI = pr(74, 30, 5), boxF = g => { g.translate(130, 150); D.frame(1.25, 0); }; // おもちゃ箱: 奥 → おもちゃ → 前板 の3枚
    const boxBack = api.layer(260, 170, g => { boxF(g); D.tubBack(g, BR, BI, 0, 0, 58, '#eab571', '#a8683f'); });
    const boxToys = api.layer(260, 170, g => { boxF(g); const y = -46; ball(g, -58, y - 16, 27, '#5ab4ea'); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.beginPath(); g.ellipse(-58, y - 16, 26, 9, -.5, 0, TAU); g.stroke(); g.save(); g.translate(8, y + 34); g.rotate(-.08); api.friend(g, 'bunny', { s: .74, color: '#ffd9e2', scarf: '#8fd0a8', lookX: .4, lookY: -.3, t: 1 }); g.restore(); g.save(); g.translate(62, y + 6); D.frame(1.15, .35); D.prism(g, R.q12, 0, 0, 0, 25, '#ffb43f'); D.prism(g, R.c14, 1, 0, 25, 50, '#ef6a5c', { R2: R.c6 }); g.restore(); g.save(); g.translate(-22, y + 8); D.frame(1.1, -.3); D.prism(g, R.q12, 0, 0, 0, 25, '#7ecb6a'); g.restore(); g.fillStyle = '#c98a50'; g.save(); g.translate(38, y); g.rotate(.3); rr(g, -3, -46, 6, 50, 3); g.fill(); g.fillStyle = '#ffd34d'; starPath(g, 0, -54, 15); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; starPath(g, -2, -56, 7); g.fill(); g.restore(); });
    const boxPic = api.layer(260, 170, g => { boxF(g); D.tubFront(g, BR, BI, 0, 0, 58, '#eab571'); D.plane(g, 38.2); g.fillStyle = '#e2574c'; g.fillRect(-76, 7, 152, 8); g.fillRect(-76, 45, 152, 6); for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) { g.fillStyle = ['#5ab4ea', '#ffc53a', '#7ecb6a'][i % 3]; g.beginPath(); g.moveTo(-72 + i * 18 - 7, 20); g.lineTo(-72 + i * 18 + 7, 20); g.lineTo(-72 + i * 18, 39); g.fill(); } g.fillStyle = '#fff6e0'; g.beginPath(); g.arc(0, 30, 21, 0, TAU); g.fill(); g.fillStyle = '#ffb52e'; starPath(g, 0, 30, 16, Math.PI); g.fill(); g.restore(); g.globalCompositeOperation = 'source-atop'; texture(g, 'wood', -130, -150, 260, 180, .8); });
    // 窓から落ちる日だまり / 夜空・花・ハートの光の模様（ごほうびの時に床で回る）
    const sun = api.layer(520, 330, g => { for (let k = 6; k >= 0; k--) for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { const x = 24 + i * 172 + j * 88, y = 24 + j * 140, e = k * 3.2; g.fillStyle = 'rgba(255,228,160,.2)'; g.beginPath(); g.moveTo(x - e, y - e); g.lineTo(x + 152 + e, y - e); g.lineTo(x + 230 + e, y + 124 + e); g.lineTo(x + 78 - e, y + 124 + e); g.fill(); } });
    const projPic = []; const projector = i => projPic[i] || (projPic[i] = [[250, [[72, 6, 13], [148, 9, 17]]], [440, [[232, 12, 20], [318, 16, 15], [398, 18, 24]]]].map(([r, L]) => api.layer(r * 2, r * 2, g => { g.translate(r, r); let n = 0; for (const [d, m, z] of L) for (let q = 0; q < m; q++) { const a = q / m * TAU + d, c = [['#ffe9a0', '#bcd8ff', '#ffc6ee', '#d5c4ff'], ['#ffd98a', '#ffb0a0', '#fff0b8', '#ffc0d4'], ['#ff9db0', '#ffd77a', '#b6f0a4', '#9fdcff', '#cdb4ff']][i], col = c[n++ % c.length]; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a + Math.PI / 2); for (let k = 4; k >= 0; k--) { g.globalAlpha = k ? .13 : .8; g.fillStyle = col; const e = z * (1 + k * .22); if (i === 0) starPath(g, 0, 0, e, 0, 5, .5); else if (i === 1) { g.beginPath(); for (let b = 0; b < 5; b++) { const w = b / 5 * TAU; g.moveTo(Math.cos(w) * e * .55 + e * .46, Math.sin(w) * e * .55); g.arc(Math.cos(w) * e * .55, Math.sin(w) * e * .55, e * .46, 0, TAU); } } else heartPath(g, 0, 0, e * .8); g.fill(); } g.restore(); } }, .8)));
    const station = api.layer(420, 270, g => { g.translate(210, 236); D.frame(1.3, 0); D.prism(g, pr(152, 34, 6), 0, 0, 0, 26, '#f0c890'); D.plane(g, 34.2); for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#fff6e2' : '#ff8a74'; g.fillRect(-152 + i * 30.4, 16, 30.4, 9); } g.restore();
      D.prism(g, pr(46, 20, 4), 84, -8, 26, 88, '#ffe9bd'); D.plane(g, 12.2); g.save(); g.translate(84, 26); door(g, 20, 24, 44, '#4f9fe0'); win(g, -20, 30, 28, 26, '#ffe28a'); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(-21, 17, 2, 26); g.fillRect(-34, 29, 28, 2); g.restore(); g.restore();
      D.frame(1.3, 0); const q = (a, b, z) => [D.PX(a, b), D.PY(a, b, z)], f = [q(28, 16, 86), q(140, 16, 86), q(84, -8, 126)], u = [q(28, -30, 86), q(140, -30, 86)]; const L = g.createLinearGradient(0, f[2][1], 0, f[0][1]); L.addColorStop(0, '#ff8a70'); L.addColorStop(1, '#d9493f'); g.fillStyle = L; g.strokeStyle = '#e2574c'; g.lineJoin = 'round'; g.lineWidth = 8; g.beginPath(); g.moveTo(...f[0]); g.lineTo(...q(48, -8, 122)); g.lineTo(...q(120, -8, 122)); g.lineTo(...f[1]); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = 'rgba(255,240,220,.5)'; g.lineWidth = 3; for (let i = 1; i < 6; i++) { const x0 = lerp(f[0][0], f[1][0], i / 6), xx = lerp(q(48, -8, 0)[0], q(120, -8, 0)[0], i / 6); g.beginPath(); g.moveTo(x0, f[0][1]); g.lineTo(xx, q(0, -8, 122)[1]); g.stroke(); }
      g.globalCompositeOperation = 'source-atop'; texture(g, 'wood', -210, -236, 420, 270, .6); });
    // わたの煙
    const cotton = {}; const puffPic = c => cotton[c] || (cotton[c] = api.layer(76, 76, g => { for (const [x, y, r] of [[26, 42, 17], [48, 45, 18], [38, 27, 19], [54, 30, 14], [22, 27, 12]]) { const q = g.createRadialGradient(x - 6, y - 8, 1, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(.55, tone(c, .3)); q.addColorStop(1, alpha(tone(c, -.08), .15)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } }, 1));
    puffPic('#fff6ea'); for (const th of THEMES) for (const c of th.puff) puffPic(c);

    /* ---------- 状態 ---------- */
    let t = 0, phase = 'wait', pt = 0, rounds = 0, mood = 0, theme = 0, drawN = 0, nid = 1, beat = 0, beatS = 0, base = S0, cheer = 0, trailA = 0, popWait = 0, autoWait = 0, whistleT = 0, cool = 9, wave = null;
    const spr = (k, d) => api.spring(0, k, d);
    const loco = { s: S0, v: 0, a: 0, hl: LHL, x: 0, y: 0, th: 0, sc: 1, pit: spr(210, 9), lean: spr(90, 6), sq: spr(260, 11), puff: 0, rot: 0, tug: 0, joy: 0, smoke: 0 };
    const train = [], free = [], fx = api.motes(230), dust = api.motes(26), smoke = [], ripples = [];
    let hold = null, tug = null, finger = { x: 700, y: 700, on: false };
    const plush = [['sheep', 1172, 458, .96, 0], ['elephant', 1302, 640, 1.16, 1], ['pig', 1318, 790, 1.12, 0], ['frog', 52, 800, 1.12, 0]].map(([k, x, y, s], i) => ({ k, x, y, s, j: 0, hop: spr(220, 9), i }));
    const cat = { x: 1268, y: 290, j: 0, hop: spr(200, 9) }, poro = { x: 1084, y: 990, j: 0, hop: spr(220, 9) };
    const town = TOWN.map((o, i) => ({ ...o, i, y: 396 + (i % 2) * 6, lv: 0, light: 0, sq: spr(240, 9), done: 0, u: o.p.map(() => 0), to: o.p.map(() => 0), dl: o.p.map(() => 0) }));
    const lid = spr(120, 9), boxSq = spr(260, 11), curtain = spr(26, 2.6), clockK = { a: 0, k: 0 }, ship = { x: 420, dir: 1, spin: 0, hop: spr(60, 4) }, cushSq = spr(180, 8), tunSq = spr(220, 9);
    const blooms = []; { for (let i = 0; i < 42; i++) { const s = (i + .5) / 42 * LEN, a = at(s), x = a.x, y = a.y, b = at(s + 6), dx = b.x - x, dy = (b.y - y) / K, l = Math.hypot(dx, dy), sd = i % 2 ? 1 : -1, w = persp(y) * (56 + (i * 7 % 3) * 9) * sd, X = x - dy / l * w, Y = y + dx / l * w * K; if (X > 60 && X < 334 && Y < 735) continue; if (Y > 905 && (X > 930 || X < 250)) continue; blooms.push({ s, x: X, y: Y, r: persp(Y) * (12 + i % 3 * 2.5), c: ['#ff8fae', '#ffd14d', '#ffffff', '#b99af0', '#ff9a6a', '#7cc4f5'][(i * 5) % 6], u: 0, on: false, baked: false, g: i % 3 }); } }
    const mkCar = m => ({ id: nid++, m, hl: HL, st: 'loose', x: 0, y: 0, z: 0, vz: 0, vx: 0, vy: 0, th: .1, sc: 1, s: 0, v: 0, a: 0, tk: 0, ex: 0, rot: 0, tilt: 0, pit: spr(230, 8), lean: spr(95, 5.5), sq: spr(280, 11), play: 0, spin: 0, joy: 0, mag: 0, f: null });
    const nextKind = () => { const used = [...train, ...free].map(c => c.m); let k; do { k = DECK[drawN++ % DECK.length]; } while (used.includes(k)); return k; };
    for (let i = 0; i < 5; i++) { const c = mkCar(nextKind()); c.x = SPOTS[i][0]; c.y = SPOTS[i][1]; c.th = [.12, -.35, .3, .45, -.2][i]; free.push(c); }

    /* ---------- 小さな道具 ---------- */
    const half = i => i < 0 ? LHL : train[i].hl, body = i => i < 0 ? loco : train[i];
    const gapD = i => half(i - 1) + half(i) + GAP + train[i].ex;
    const tail = () => train.length ? train[train.length - 1] : loco;
    const o1 = {}, slotOf = (k = 0) => { const b = tail(); return pose(b.s - b.hl - GAP - HL - k * (HL * 2 + GAP), HL, o1); };
    const burst = (x, y, n, kind, cols, v = 260, r = 11, g = 260) => { for (let i = 0; i < n; i++) { const a = rand() * TAU, q = v * range(.4, 1); fx.add({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q * .8 - v * .35, g, drag: 1.6, r: r * range(.7, 1.2), kind, color: pick(cols), life: range(.5, 1), spin: range(-5, 5), rot: rand() * 6 }); } };
    const puff = (x, y, r, vx, vy, col, life = 1.5) => { if (smoke.length > 46) smoke.shift(); smoke.push({ x, y, r, vx, vy, c: col, t: 0, life, rot: rand() * 6 }); };
    const chimney = () => { D.frame(loco.sc, loco.th, loco.pit.v); return [loco.x + D.PX(30, 0), loco.y + D.PY(30, 0, 112)]; };
    let shows = 0; // 指で車両の仕かけを動かした回数
    const play = (c, big) => { if (big) shows++; c.play = 1; c.spin += 3; c.sq.kick(big ? 3.4 : 2.2); c.lean.kick(range(-1, 1) > 0 ? 1.4 : -1.4); const x = c.x, y = c.y - 62 * c.sc - c.z; if (c.m === 'pool') { for (let i = 0; i < 6; i++) fx.add({ x: x + range(-24, 24), y: y + 24, vx: range(-120, 120), vy: range(-260, -140), g: 620, r: range(4, 7), kind: 'drop', color: '#8fdcfa', life: .6 }); } else if (c.m === 'cloud') puff(x + range(-10, 10), y - 10, 15, range(-20, 20), -46, '#fff6ea', 1.2); else if (c.m === 'flower') { for (let i = 0; i < 4; i++) fx.add({ x, y, vx: range(-110, 110), vy: range(-170, -80), g: 150, r: 8, kind: 'petal', color: pick(['#ff9ec2', '#ffd257', '#fff3f8']), life: 1.1, spin: 3 }); } else if (big) { for (let i = 0; i < 3; i++) fx.add({ x: x + range(-20, 20), y: y - 10, vx: range(-70, 70), vy: range(-150, -80), g: 60, r: 9, kind: c.m === 'star' ? 'spark' : pick(['heart', 'star']), color: pick(['#ffd34d', '#ff8fab', '#ffffff']), life: .8, spin: 2 }); } };
    const INST = { star: 'musicbox', music: 'musicbox', xylo: 'marimba', pool: 'pluck', cloud: 'flute', cake: 'pluck' };
    const sing = (c, oct, vol) => sfx.note(INST[c.m] || 'marimba', D.KINDS[c.m].deg + oct, { vol, dur: c.m === 'cloud' ? .3 : 0 });
    const toot = (big) => { whistleT = big ? .9 : .5; loco.sq.kick(big ? 5 : 3.4); const [x, y] = chimney(), th = THEMES[theme]; for (let i = 0; i < (big ? 7 : 4); i++) puff(x + range(-5, 5), y - i * 5, range(16, 26) * loco.sc, range(-40, 40), range(-150, -60), mood > .4 ? pick(th.puff) : '#fff6ea', range(1.1, 1.8)); fx.add({ x, y, r: 60, kind: 'ring', color: '#fffaf0', life: .6 }); for (const [f, d, l] of big ? [[392, 0, .16], [523, 0, .16], [392, .3, .55], [523, .3, .55]] : [[392, 0, .3], [523, .02, .3]]) { sfx.tone({ f, to: f * .985, dur: l, vol: .085, delay: d, attack: .04, type: 'triangle' }); sfx.tone({ f: f / 2, dur: l, vol: .05, delay: d, attack: .05 }); } };
    const allJoy = v => { cheer = Math.max(cheer, v); };
    const addRipple = (x, y, c = '#ffffff') => { if (ripples.length > 8) ripples.shift(); ripples.push({ x, y, t: 0, c }); };

    // つながった瞬間: カチッ。衝撃は連結器のばねを伝って先頭まで届く
    function couple(c, i, soft) {
      cool = 0; c.old = false; c.st = 'train'; c.f = null; c.mag = 0; c.z = 0; c.vz = 0; c.tilt = 0; const n = train.length; if (i === undefined || i > n) i = n;
      const p = body(i - 1), next = train[i]; train.splice(i, 0, c); c.ex = 0; c.v = p.v + (soft ? 150 : 210); c.s = p.s - (p.hl + c.hl + GAP) - (i === n ? 26 : 4); c.tk = 0;
      if (next) { next.ex = (c.s - next.s) - (c.hl + next.hl + GAP); }
      pose(c.s, c.hl, c); c.sq.kick(3.6); c.pit.kick(-.9); c.lean.kick(2.2); c.joy = 1.4; loco.joy = Math.max(loco.joy, 1); poro.j = Math.max(poro.j, .8); c.play = Math.max(c.play, .9);
      const h = pose(p.s - p.hl - GAP / 2, 10, o1), y = h.y - 18 * h.sc; fx.add({ x: h.x, y, r: 74 * h.sc, kind: 'ring', color: '#fff6c8', life: .42 }); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; fx.add({ x: h.x, y, vx: Math.cos(a) * 230, vy: Math.sin(a) * 190, drag: 3, r: 9, kind: 'spark', color: '#ffe27a', life: .5, spin: 3 }); }
      sfx.fx('snap'); sfx.note('wood', Math.min(train.length, 9) - 3, { vol: .2 }); sfx.note('marimba', Math.min(train.length - 1, 11), { vol: .15, delay: .05 }); wave = { t: 0, i: train.indexOf(c) - 1, back: false, n: 0 };
    }
    // コトン…と先頭まで伝わり、そのあと先頭から1両ずつ音で返事をする（いまの並び順のメロディ）
    function stepWave(dt) {
      const w = wave; if (!w) return; w.t -= dt; if (w.t > 0) return; const run = phase === 'run' || phase === 'gala';
      if (!w.back) { if (w.i >= 0) { const c = train[w.i--]; if (c) { c.sq.kick(2); c.pit.kick(-1); c.lean.kick(1.5); } w.t = .055; if (!run) sfx.note('wood', Math.max(-3, w.i), { vol: .07 }); } else { w.back = true; w.t = .16; loco.sq.kick(3); loco.pit.kick(1.1); loco.lean.kick(-1.6); const [x, y] = chimney(); puff(x, y, 17 * loco.sc, range(-14, 14), -70, '#fff6ea', 1.3); loco.puff = 1; if (run) wave = null; } }
      else { const c = train[w.n++]; if (!c || phase !== 'wait') { wave = null; return; } c.play = 1; c.sq.kick(2.4); sing(c, 0, .12); w.t = .17; }
    }
    const drop = c => { const k = free.indexOf(c); if (k >= 0) free.splice(k, 1); };
    const flyTo = (c, kind, x, y, hgt, dur, wait = 0) => { c.st = 'fly'; c.f = { kind, x0: c.x, y0: c.y, x, y, hgt, dur, wait, u: 0, th0: c.th, th: kind === 'land' ? range(-.4, .45) : 0, z0: c.z }; if (!free.includes(c)) free.push(c); };
    const freeSpot = c => { let best = SPOTS[0], bd = -1; for (const s of SPOTS) { let d = 1e9; for (const o of free) if (o !== c) { const f = o.f && o.f.kind === 'land' ? o.f : o; d = Math.min(d, Math.hypot(f.x - s[0], (f.y - s[1]) * 1.5)); } d = Math.min(d, 400); if (d > bd + 1) { bd = d; best = s; } } return best; };
    const popOut = (wait = 0) => { const c = mkCar(nextKind()); c.x = BOX.x; c.y = BOX.y - 20; c.z = 70; const s = freeSpot(c); flyTo(c, 'land', s[0] + range(-16, 16), s[1] + range(-12, 12), 250, .85, wait); c.f.box = true; return c; };
    const detach = c => { const i = train.indexOf(c); if (i < 0) return; const nx = train[i + 1], pv = body(i - 1); train.splice(i, 1); if (nx) nx.ex = (pv.s - nx.s) - (pv.hl + nx.hl + GAP); c.st = 'loose'; c.vx = c.vy = 0; free.push(c); sfx.fx('pop', { deg: -1 }); c.sq.kick(3); };

    // 手をはなした場所で決まる: しっぽ・すきま・先頭の前・線路の上・じゅうたん
    function decide(c, vx, vy) {
      const s = slotOf(), dT = Math.hypot(c.x - s.x, (c.y - s.y) * 1.1); if (train.length < MAXN && dT < 205) return joinFly(c);
      for (let i = 0; i < train.length; i++) { const p = body(i - 1), j = pose(p.s - p.hl - GAP / 2, 10, o1); if (Math.hypot(c.x - j.x, c.y - j.y) < 84 * j.sc) { couple(c, (drop(c), i), true); return; } }
      const h = pose(loco.s + LHL * .6, 20, o1), hd = Math.hypot(c.x - h.x, c.y - h.y), q = nearS(c.x, c.y);
      if (hd < 125) return leap(c);
      if (q[1] < 56 && phase !== 'gala') { c.st = 'rail'; c.s = q[0]; c.v = clamp(vx * .5, -160, 160); c.vz = 0; sfx.note('wood', 0, { vol: .12 }); return; }
      if (inside(c.x, c.y) && q[1] > 60) { c.st = 'loose'; c.vx = clamp(vx, -900, 900) * .55; c.vy = clamp(vy, -900, 900) * .55; return; }
      const f = freeSpot(c); flyTo(c, 'land', f[0], f[1], 120, .55); sfx.fx('drop');
    }
    const joinFly = (c, wait = 0, hgt = 46, dur = .2) => { flyTo(c, 'join', 0, 0, hgt, dur, wait); };
    const leap = c => { flyTo(c, 'join', 0, 0, 230, .8 + train.length * .03); loco.sq.kick(4); loco.joy = 1; const [x, y] = chimney(); puff(x, y, 24, 0, -90, '#fff6ea', 1.2); sfx.fx('pop', { deg: 3 }); sfx.fx('whoosh', { vol: .5 }); };

    /* ---------- 進行 ---------- */
    const setPhase = p => { phase = p; pt = 0; };
    function rise(k, lv, wave) { const T = town[k]; T.lv = Math.max(T.lv, lv); let d = 0; T.p.forEach((q, i) => { const want = q[3] <= T.lv && !(q[4] && T.lv >= q[4]) ? 1 : 0; if (want && !T.to[i]) { T.to[i] = 1; T.dl[i] = d; d += .1; } else if (!want && T.to[i]) { T.to[i] = 0; } }); T.sq.kick(2.4); sfx.note(wave ? 'bell' : 'wood', 7 - k + (wave ? 2 : 0), { vol: wave ? .06 : .17 }); if (!wave) sfx.note('marimba', 7 - k, { vol: .1, delay: .08 }); }
    function gala() {
      setPhase('gala'); theme = rounds % 3; rounds++; const p = loco, x = p.x, y = p.y - 40; api.spark(x, y); allJoy(3); sfx.fx('cheer'); trailA = 0; tunSq.kick(3); for (const T of town) T.done = 0;
      const th = THEMES[theme]; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + range(-.1, .1), q = range(200, 430), c = Math.cos(a), n = Math.sin(a); fx.add({ x: x + c * 84, y: y + n * 62, vx: c * q, vy: n * q * .8 - 130, g: 130, drag: 1.5, r: range(9, 17), kind: th.bit === 'spark' ? (i % 4 ? 'star' : 'spark') : th.bit, color: pick(th.bit === 'spark' ? ['#ffe27a', '#ffc9e6', '#bfe4ff', '#fff6cf'] : th.bc), life: range(1, 1.7), spin: range(-4, 4) }); } fx.add({ x, y: y + 10, r: 60, kind: 'glow', color: '#ffb84e', life: .8, fade: .8 }); toot(true); autoWait = .5;
    }
    function stepTrain(dt) {
      const spd = hold && phase === 'run' ? .5 : 1; let want = 0;
      if (phase === 'whistle') want = pt < .5 ? 0 : -34; else if (phase === 'run') want = 215 * spd; else if (phase === 'gala') want = 345;
      if (phase === 'gala') { const rem = base + LEN * 2 - loco.s; want = Math.min(want, Math.sqrt(Math.max(0, 2 * 230 * rem)) + 3); if (rem < 1.5) { base = loco.s = base + LEN * 2; loco.v = 0; for (const c of train) c.old = true; setPhase('arrive'); } }
      const h = dt / 4; for (let q = 0; q < 4; q++) {
        loco.a = 0; for (const c of train) c.a = 0;
        for (let i = 0; i < train.length; i++) { const c = train[i], p = body(i - 1), e = p.s - c.s - gapD(i), dv = p.v - c.v; let f = dv * .7, tk = 0; if (e > SL) { f = 1500 * (e - SL) + 17 * dv; tk = 1; } else if (e < -SL) { f = 1500 * (e + SL) + 17 * dv; tk = -1; } f = clamp(f, -16000, 16000); c.a += f; p.a -= f * .55; if (tk && tk !== c.tk && Math.abs(dv) > 16) jolt(c, i, tk, Math.abs(dv)); if (Math.abs(e) < SL * .9 || tk) c.tk = Math.abs(e) < SL * .6 ? 0 : tk || c.tk; }
        if (phase === 'wait' || phase === 'arrive') { loco.a += (base - loco.s) * 130 - loco.v * 13; for (const c of train) c.a -= c.v * 2.2; } else loco.a = clamp((want - loco.v) * 5, -420, phase === 'gala' ? 200 : 135);
        if (tug) tug.b.a += clamp(tug.f, -5200, 5200); if (hold && hold.m > 0) tail().a -= hold.m * (train.length ? 420 : 900);
        loco.v += loco.a * h; loco.s += loco.v * h; for (const c of train) { c.v += c.a * h; c.s += c.v * h; }
      }
      for (const c of train) { c.ex *= Math.exp(-7 * dt); if (Math.abs(c.ex) < .05) c.ex = 0; }
    }
    function jolt(c, i, sign, dv) { const k = clamp(dv / 90, .2, 1.5); c.pit.kick(sign * k * 1.8); c.lean.kick(-sign * k * 2.1); c.sq.kick(k * .9); if (pt > .1 && k > .3 && (phase !== 'gala' || pt < 1)) { sfx.note('wood', 2 + Math.min(i, 9), { vol: clamp(.05 + k * .1, 0, .17) }); const y = c.y + 6; fx.add({ x: c.x - 40 * sign * Math.cos(c.th), y, vx: -40 * sign, vy: -24, r: 13 * k + 4, kind: 'puff', color: 'rgba(255,250,235,.75)', life: .4 }); } if (i === 0) { loco.pit.kick(-sign * k * .5); } }

    function sequence() { // 走った距離で拍を刻む。前の車両から順に、その車両の音を鳴らす
      const step = phase === 'gala' ? 74 : 62; if (loco.s - beatS < step) return; beatS = loco.s; beat++; const n = train.length, M = Math.max(4, n), i = beat % M, r = Math.floor(beat / M) % 4; loco.puff = 1; if (beat % 2 === 0) { const [x, y] = chimney(), th = THEMES[theme]; puff(x, y, range(15, 20) * loco.sc * (phase === 'gala' ? 1.35 : 1), -Math.cos(loco.th) * 50 + range(-14, 14), range(-86, -60), phase === 'gala' ? th.puff[(beat >> 1) % th.puff.length] : '#fff6ea', phase === 'gala' ? 2.3 : 1.5); }
      sfx.noise({ f: beat % 2 ? 520 : 380, kind: 'lowpass', dur: .08, vol: .055 }); if (beat % 4 === 0) sfx.note('bass', [0, 0, -2, 2][r], { vol: .1 });
      if (i < n) { const c = train[i]; play(c, phase === 'gala'); sing(c, [0, 0, 2, -1][r], phase === 'gala' ? .13 : .1); if (phase === 'gala' && i % 2 === 0) sfx.note('musicbox', D.KINDS[c.m].deg + 5, { vol: .05, delay: .1 }); }
    }

    const upd = c => { c.pit.step(1 / 60); c.lean.step(1 / 60); c.sq.step(1 / 60); c.play = Math.max(0, c.play - 1 / 60 * 1.7); c.joy = Math.max(0, c.joy - 1 / 60); };
    function update(dt) {
      t += dt; pt += dt; cool += dt; if (hold) hold.age += dt; cheer = Math.max(0, cheer - dt); whistleT = Math.max(0, whistleT - dt); loco.puff = Math.max(0, loco.puff - dt * 5); loco.joy = Math.max(0, loco.joy - dt);
      if (tug) { const b = tug.b, a = at(b.s), ax = a.x, ay = a.y, q = at(b.s + 8), tx = q.x - ax, ty = q.y - ay, l = Math.hypot(tx, ty) || 1; tug.f = ((tug.x - tug.x0) * tx + (tug.y - tug.y0) * ty) / l * 34; }
      stepTrain(dt); stepWave(dt); if (phase !== 'wait' && phase !== 'arrive') sequence();
      const ds = loco.v * dt; loco.rot += ds / 15; pose(loco.s, LHL, loco); loco.pit.to = clamp(loco.a * .00016, -.05, .05); upd2(loco, dt);
      for (const c of train) { const x0 = c.x; pose(c.s, c.hl, c); c.rot += c.v * dt / 13; c.lean.to = clamp((c.x - x0) * .003, -.03, .03); upd(c); }
      // 進行
      if (phase === 'wait') { if (train.length >= 3 && cool > 1.15 && !free.some(c => c.st === 'fly' && c.f.kind === 'join')) { setPhase('whistle'); toot(true); poro.j = 1.4; allJoy(1); } }
      else if (phase === 'whistle') { if (pt > .95) { setPhase('run'); beatS = loco.s; for (const T of town) T.done = 0; } }
      else if (phase === 'run') { if (loco.s > base + md(SM - S0, LEN) + 74) gala(); }
      else if (phase === 'gala') { autoWait -= dt; if (autoWait <= 0 && pt < 5 && train.length + free.filter(c => c.st === 'fly' && c.f.kind === 'join').length < MAXN) { autoWait = .3; let c = free.filter(q => q.st === 'loose' || q.st === 'rail').sort((a, b) => a.x - b.x)[0]; if (!c) { c = mkCar(nextKind()); c.x = BOX.x; c.y = BOX.y - 20; c.z = 70; flyTo(c, 'join', 0, 0, 270, .8); c.f.box = true; lid.kick(9); boxSq.kick(-2); } else { flyTo(c, 'join', 0, 0, 190, .75); sfx.fx('drop', { deg: train.length * .7 }); } } }
      else if (phase === 'arrive') arrive(dt);
      if (phase === 'run' || phase === 'gala') { for (const T of town) { if (!T.done && loco.y < 520 && loco.x < T.x + 24) { T.done = 1; rise(T.i, phase === 'run' ? Math.min(3, rounds + 1) : T.lv, phase === 'gala'); T.light = 1; if (phase === 'run') burst(T.x, T.y - 40, 5, 'star', ['#ffe27a', '#fff', '#ffb0c0'], 170, 8, 260); } } }
      const g1 = phase === 'gala' ? 1 : phase === 'arrive' && pt < .7 ? 1 : 0; mood += clamp(g1 - mood, -dt * .7, dt * .9);
      if (phase === 'gala') { trailA = Math.min(LEN * .97, trailA + Math.max(0, loco.v) * dt); if (rand() < .28) { const c = train.length ? pick(train) : loco, th = THEMES[theme]; fx.add({ x: c.x + range(-30, 30), y: c.y - range(20, 90), vx: range(-20, 20), vy: range(-50, -10), r: range(6, 12), kind: th.bit, color: pick(th.bc), life: range(.8, 1.5), spin: 2, sway: 20 }); } for (const b of blooms) if (!b.on && b.g === (rounds - 1) % 3 && loco.s > base + LEN && md(loco.s - b.s, LEN) < 40) { b.on = true; sfx.note('musicbox', 3 + (Math.floor(b.s / 60) % 7), { vol: .035 }); } }
      for (const b of blooms) if (b.on && !b.baked) { b.u = Math.min(1, b.u + dt * 1.6); if (b.u >= 1) { b.baked = true; bloom(bgg, b); } }
      // 散らばっている車両
      const want = phase === 'wait' ? 3 : phase === 'run' ? 3 : 0; let have = 0, joins = 0; for (const c of free) { if (c.st !== 'fly' || c.f.kind !== 'join') have++; else joins++; } popWait -= dt; if (want && have < want && train.length + have + joins < RUNN && popWait <= 0) { popWait = 1.1; popOut(); lid.kick(9); boxSq.kick(-2); sfx.fx('pop', { deg: 2 }); }
      stepFree(dt);
      // まわりの物
      for (const T of town) { T.sq.step(dt); T.light = Math.max(0, T.light - dt * .5); for (let i = 0; i < T.p.length; i++) { if (T.dl[i] > 0) { T.dl[i] -= dt; continue; } T.u[i] = clamp(T.u[i] + (T.to[i] ? dt * 1.9 : -dt * 4), 0, 1); } }
      const near = finger.on || hold; for (const p of plush) { p.hop.step(dt); p.j = Math.max(0, p.j - dt); } cat.hop.step(dt); cat.j = Math.max(0, cat.j - dt); poro.hop.step(dt); poro.j = Math.max(0, poro.j - dt);
      if (phase === 'gala' && Math.floor(t * 2.2) !== Math.floor((t - dt) * 2.2)) { plush[Math.floor(t * 2.2) % plush.length].hop.kick(230); if (Math.floor(t * 2.2) % 3 === 0) poro.hop.kick(240); if (Math.floor(t * 2.2) % 4 === 1) cat.hop.kick(160); }
      lid.step(dt); if (lid.v < 0 && lid.vel < 0) { lid.v = 0; lid.vel *= -.3; } boxSq.step(dt); curtain.to = Math.sin(t * .7) * .5 + Math.sin(t * .31) * .4; curtain.step(dt); clockK.a = Math.sin(t * 2.6) * .32 * (1 + clockK.k); clockK.k = Math.max(0, clockK.k - dt * .6); cushSq.step(dt); tunSq.step(dt);
      ship.x += ship.dir * 15 * dt * (1 + ship.spin); if (ship.x > 1500) ship.dir = -1; if (ship.x < 190) ship.dir = 1; ship.spin = Math.max(0, ship.spin - dt * 1.5); ship.hop.step(dt);
      // 機関車のひと息
      loco.smoke -= dt; if (phase === 'wait' && loco.smoke <= 0) { loco.smoke = range(1.6, 2.6); const [x, y] = chimney(); puff(x, y, 13 * loco.sc, range(-10, 10), -40, '#fff6ea', 1.9); loco.puff = 1; loco.sq.kick(.8); }
      if (phase === 'whistle' && pt > .3 && Math.floor(pt * 12) !== Math.floor((pt - dt) * 12)) { const [x, y] = chimney(); puff(x, y, 18, range(-60, 60), -110, '#fff6ea', 1.1); }
      for (let i = smoke.length - 1; i >= 0; i--) { const p = smoke[i]; p.t += dt; if (p.t > p.life) { smoke.splice(i, 1); continue; } const k = Math.exp(-1.3 * dt); p.vx = p.vx * k + 5 * dt; p.vy = p.vy * k - 8 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt; if (ripples[i].t > .7) ripples.splice(i, 1); }
      if (mood < .1 && Math.floor(t * 1.6) !== Math.floor((t - dt) * 1.6)) dust.add({ x: range(420, 1000), y: range(300, 800), vx: range(6, 16), vy: range(-9, 4), r: range(3, 6), kind: 'glow', color: '#fff3c8', life: range(4, 7), drag: 0, fade: .5, sway: 9 });
      dust.update(dt); fx.update(dt);
    }
    const shift = d => { loco.s += d; for (const c of train) c.s += d; base += d; beatS += d; };
    const upd2 = (c, dt) => { c.pit.step(dt); c.lean.step(dt); c.sq.step(dt); };
    function arrive(dt) {
      if (pt - dt <= 0) { sfx.note('bell', 5, { vol: .1 }); sfx.note('bell', 7, { vol: .1, delay: .18 }); allJoy(1.6); toot(false); }
      if (pt > .75 && popWait <= 0) {
        let i = train.length - 1; while (i >= 0 && !train[i].old) i--;
        if (i >= 0) { popWait = .13; const c = train[i], nx = train[i + 1], pv = body(i - 1); train.splice(i, 1); if (nx) nx.ex = (pv.s - nx.s) - (pv.hl + nx.hl + GAP); c.st = 'loose'; flyTo(c, 'box', BOX.x + range(-26, 26), BOX.y - 34, 200 + rand() * 90, .72); sfx.fx('drop', { deg: train.length - 3 }); }
        else if (free.filter(c => !(c.f && c.f.kind === 'box')).length < 5) { popWait = .17; popOut(); boxSq.kick(-2); sfx.fx('pop', { deg: free.length }); }
        else { shift(S0 - base); popWait = .5; setPhase('wait'); }
      }
    }
    function stepFree(dt) {
      for (let k = free.length - 1; k >= 0; k--) {
        const c = free[k]; upd(c); c.mag = Math.max(0, c.mag - dt * 4);
        if (c.st === 'held') {
          const h = hold; if (!h) { c.st = 'loose'; continue; } const x0 = c.x, y0 = c.y, s = slotOf(), fx1 = clamp(h.x, 40, W - 40), fy1 = clamp(h.y, 330, H - 34), d = Math.hypot(fx1 - s.x, (fy1 - s.y) * 1.1), m = train.length < MAXN ? smooth(1 - (d - 60) / 150) : 0; h.m = m; c.mag = m;
          const wob = m * Math.sin(t * 46) * 2.2, tx = lerp(fx1, s.x, m * .62) + wob, ty = lerp(fy1, s.y, m * .62), e = 1 - Math.exp(-24 * dt); c.x += (tx - c.x) * e; c.y += (ty - c.y) * e; c.sc = persp(c.y); const zz = lerp(40, 16, m) * c.sc; c.z += (zz - c.z) * (1 - Math.exp(-16 * dt)); c.vx = (c.x - x0) / dt; c.vy = (c.y - y0) / dt;
          const target = m > .02 ? s.th : clamp(c.vy * .0006, -.5, .5); let dth = md(target - c.th + Math.PI, TAU) - Math.PI; c.th += dth * (1 - Math.exp(-(4 + m * 16) * dt)); c.lean.to = clamp(-c.vx * .0006, -.4, .4); const tl = clamp(c.vx * .00022, -.2, .2); c.tilt += (tl - c.tilt) * .2; if (m > .1 && Math.floor(t * 20) !== Math.floor((t - dt) * 20)) sfx.fx('tick', { vol: .25 + m * .4, deg: m * 6 });
          if (Math.hypot(c.x - s.x, (c.y - s.y) * 1.1) < 46 && h.age > .12) { drop(c); hold = null; couple(c); }
          continue;
        }
        if (c.st === 'fly') {
          const f = c.f; if (f.wait > 0) { f.wait -= dt; continue; } if (f.box && f.u === 0) { c.x = f.x0; c.y = f.y0; } f.u = Math.min(1, f.u + dt / f.dur); const u = f.u;
          if (f.kind === 'join') { let q = 0; for (const o of free) { if (o === c) break; if (o.f && o.f.kind === 'join' && o.f.wait <= 0) q++; } const s = slotOf(q); if (f.tx === undefined) { f.tx = s.x; f.ty = s.y; } f.tx += (s.x - f.tx) * (.12 + u * .5); f.ty += (s.y - f.ty) * (.12 + u * .5); f.x = f.tx; f.y = f.ty; c.th += (md(s.th - c.th + Math.PI, TAU) - Math.PI) * .16; }
          else if (f.kind === 'land') c.th = lerp(f.th0, f.th, u); else c.th += dt * 5;
          const w = f.kind === 'join' ? u * u * (3 - 2 * u) : u; c.x = lerp(f.x0, f.x, w); c.y = lerp(f.y0, f.y, w); c.z = 4 * f.hgt * u * (1 - u) + f.z0 * (1 - u) + (f.kind === 'box' ? 60 * u : 0); c.sc = persp(c.y) * (f.box ? lerp(.45, 1, smooth(u * 2)) : f.kind === 'box' ? lerp(1, .55, smooth(u * 2 - 1)) : 1); c.tilt = f.hgt > 100 ? Math.sin(u * Math.PI) * -.25 * Math.sign(f.x - f.x0) : 0;
          if (u >= 1) { c.tilt = 0; if (f.kind === 'join') { drop(c); couple(c, undefined, true); } else if (f.kind === 'box') { drop(c); boxSq.kick(2.6); lid.kick(7); sfx.note('wood', 4 - (k % 6), { vol: .12 }); } else { c.st = 'loose'; c.f = null; c.z = 0; c.vz = -120; c.vx = c.vy = 0; bounce(c, 260); } }
          continue;
        }
        if (c.st === 'rail') { c.v *= Math.exp(-1.2 * dt); if (c.z > 0 || c.vz) grav(c, dt); c.s = md(c.s + c.v * dt, LEN); c.rot += c.v * dt / 13; const x = {}; pose(c.s, c.hl, x); c.x += (x.x - c.x) * .3; c.y += (x.y - c.y) * .3; c.sc = persp(c.y); c.tilt *= .8; c.th += (md(x.th - c.th + Math.PI, TAU) - Math.PI) * .25; c.lean.to = 0;
          const ahead = md(c.s - loco.s, LEN); if (ahead < LHL + HL + 34 || (Math.abs(loco.v) > 20 && ahead < 190)) leap(c); else { const beh = md(tail().s - tail().hl - GAP - HL - c.s, LEN); if (beh < 60 || beh > LEN - HL * 1.6) joinFly(c); else if (beh < 200) c.v += 420 * dt; } if (phase === 'gala' && c.st === 'rail' && ahead < 500) leap(c); continue; }
        // じゅうたんの上: ころころ転がって止まる
        grav(c, dt); c.tilt *= .8; c.lean.to = 0; const sp = Math.hypot(c.vx, c.vy); if (sp > 1) { const fr = Math.exp(-2.6 * dt); c.vx *= fr; c.vy *= fr; const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt; if (sp > 30) { const a = Math.atan2(c.vy / K, c.vx), d1 = md(a - c.th + Math.PI, TAU) - Math.PI, back = Math.abs(d1) > Math.PI / 2; c.th += (back ? md(a + Math.PI - c.th + Math.PI, TAU) - Math.PI : d1) * Math.min(1, sp * .012 * dt * 2); c.rot += (back ? -1 : 1) * sp * dt / 13; } if (nearS(nx, ny)[1] < 84 || !inside(nx, ny)) { const s = slotOf(); if (Math.hypot(nx - s.x, ny - s.y) < 230 && train.length < MAXN) { joinFly(c); continue; } const cx = 700 - nx, cy = 665 - ny, l = Math.hypot(cx, cy) || 1, dot = (c.vx * cx + c.vy * cy) / l; if (dot < 0) { c.vx -= 1.6 * dot * cx / l; c.vy -= 1.6 * dot * cy / l; sfx.note('wood', 0, { vol: clamp(-dot / 1600, .03, .12) }); } c.x += cx / l * 90 * dt; c.y += cy / l * 90 * dt; } else { c.x = nx; c.y = ny; } }
        c.sc = persp(c.y); for (const o of free) if (o !== c && o.st === 'loose') { const dx = c.x - o.x, dy = (c.y - o.y) * 1.7, d = Math.hypot(dx, dy) || 1, m = 118 * c.sc; if (d < m) { const p = (m - d) * 3.2; c.vx += dx / d * p; c.vy += dy / d * p * .6; } }
        if (nearS(c.x, c.y)[1] < 78) { const cx = 700 - c.x, cy = 665 - c.y, l = Math.hypot(cx, cy) || 1; c.x += cx / l * 60 * dt; c.y += cy / l * 60 * dt; }
      }
    }
    const bounce = (c, v) => { c.sq.kick(clamp(v / 90, .8, 4)); c.lean.kick(range(-1, 1) * 1.6); addRipple(c.x, c.y); sfx.fx('thud', { vol: clamp(v / 700, .15, .5), deg: 3 }); };
    const grav = (c, dt) => { if (c.z <= 0 && c.vz <= 0) { c.z = 0; c.vz = 0; return; } c.vz -= 1900 * dt; c.z += c.vz * dt; if (c.z <= 0) { const v = -c.vz; c.z = 0; c.vz = v > 150 ? v * .32 : 0; if (v > 120) bounce(c, v); } };

    /* ---------- 描く ---------- */
    const bloom = (g, b) => { const u = easeBack(b.u); if (u <= 0) return; g.strokeStyle = '#5fae62'; g.lineCap = 'round'; leaf(g, b.x, b.y + b.r * .3, b.r * 1.25 * u, .5, '#6cbb5a'); leaf(g, b.x, b.y + b.r * .3, b.r * 1.25 * u, Math.PI - .5, '#6cbb5a'); shadow(g, b.x + 2, b.y + b.r * .5, b.r * u, b.r * .5 * u, .3); flower(g, b.x, b.y, b.r * u, b.c, { rot: b.s, n: 5 + b.g % 2 }); };
    const q0 = { wc: api.layer(40, 40, g => { g.translate(20, 20); g.scale(20 / 13, 20 / 13); D.wface(g, 13, '#ffe2ad', '#e8604f'); }), wl: api.layer(44, 44, g => { g.translate(22, 22); g.scale(22 / 15, 22 / 15); D.wface(g, 15, '#ffcf55', '#e2574c'); }) }; const look = (x, y) => { let tx = loco.x, ty = loco.y - 40; if (hold) { tx = hold.c.x; ty = hold.c.y - 40; } else if (finger.on) { tx = finger.x; ty = finger.y; } q0.lookX = clamp((tx - x) / 260, -1, 1); q0.lookY = clamp((ty - y) / 260, -1, 1); };
    const blinkAt = i => md(t + i * 1.37, 3.9) < .13;
    function under(g, x, y, sc, th, z, hl = 52) { const a = Math.abs(Math.cos(th)), b = Math.abs(Math.sin(th)), k = 1 + z * .0016; shadow(g, x + 7 * sc + z * .2, y + 5 * sc + z * .1, sc * (a * hl + b * 32) * 1.32 * k, sc * K * (b * hl + a * 32) * 1.5 * k, clamp(.42 - z * .0012, .1, .42)); }
    function drawCar(g, c, noShadow) {
      if (!noShadow) under(g, c.x, c.y, c.sc, c.th, c.z); look(c.x, c.y - 60); q0.t = t + c.id; q0.play = c.play; q0.lean = c.lean.v; q0.joy = c.joy > 0 || cheer > 0 || c.st === 'held' ? 1 : 0; if (c.st === 'held') q0.joy = c.mag > .3 ? 1 : .4; q0.blink = blinkAt(c.id); q0.rot = c.rot; q0.pit = clamp(c.pit.v, -.22, .22); q0.rol = 0; q0.spin = c.spin; q0.wind = c.st === 'train' ? clamp(loco.v / 300, 0, 1) : c.st === 'held' ? clamp(Math.abs(c.vx) / 700, 0, 1) : 0; q0.night = mood * (theme === 0 ? 1 : .4);
      g.save(); g.translate(c.x, c.y - c.z); if (tug && tug.b === c) pull(g); if (c.tilt) { g.translate(0, -44); g.rotate(c.tilt); g.translate(0, 44); } const v = clamp(c.sq.v, -.25, .25); g.scale(1 - v * .45, 1 + v * .6); D.car(g, c.m, c.sc, c.th, q0); g.restore();
    }
    function link(g, p, c) { const x0 = p.x - Math.cos(p.th) * (p.hl + 1) * p.sc, y0 = p.y - (Math.sin(p.th) * (p.hl + 1) * K + 18 * HZ) * p.sc, x1 = c.x + Math.cos(c.th) * (c.hl + 4) * c.sc, y1 = c.y + (Math.sin(c.th) * (c.hl + 4) * K - 18 * HZ) * c.sc; g.lineCap = 'round'; g.strokeStyle = '#8a5a35'; g.lineWidth = 8 * c.sc; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = '#f4c063'; g.lineWidth = 4.4 * c.sc; g.beginPath(); g.moveTo(x0, y0 - 1); g.lineTo(x1, y1 - 1); g.stroke(); }
    const pull = g => { const dx = tug.x - tug.x0, dy = tug.y - tug.y0, l = Math.hypot(dx, dy), k = l > 1 ? 26 * (1 - Math.exp(-l / 70)) / l : 0; g.translate(dx * k, dy * k); g.rotate(clamp(dx * .0009, -.12, .12)); };
    function drawLoco(g) { const c = loco; under(g, c.x, c.y, c.sc, c.th, 0, 64); look(c.x + 60, c.y - 60); q0.t = t; q0.joy = cheer > 0 || c.joy > 0 || whistleT > 0 ? 1 : 0; q0.blink = blinkAt(0); q0.rot = c.rot; q0.pit = clamp(c.pit.v, -.16, .16); q0.rol = 0; q0.lean = c.lean.v * .5; q0.puff = c.puff; g.save(); g.translate(c.x, c.y - (phase === 'run' || phase === 'gala' ? Math.abs(Math.sin(c.rot * .5)) * 1.6 : 0)); if (tug && tug.b === c) pull(g); const v = clamp(c.sq.v, -.25, .25); g.scale(1 - v * .4, 1 + v * .55); D.loco(g, c.sc, c.th, q0); g.restore(); }
    function drawBody(g, i) { if (i < 0) drawLoco(g); else { link(g, body(i - 1), train[i]); drawCar(g, train[i]); } }

    function sky(g) { // 窓・カーテン・時計・飛行船
      const th = THEMES[theme], x = 478, y = -60, w = 326, h = 254, G = g.createLinearGradient(0, y, 0, y + h); G.addColorStop(0, mix('#8ad0f7', th.sky[0], mood)); G.addColorStop(1, mix('#e2f6ff', th.sky[1], mood)); g.fillStyle = G; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
      const nite = theme === 0 ? mood : 0; if (nite < 1) glow(g, 560, 20 + (theme === 1 ? mood * 70 : 0), 130 + (theme === 1 ? mood * 60 : 0), theme === 1 && mood > 0 ? '#fff0b0' : '#fff7cf', .9 * (1 - nite), false); if (nite > 0) { g.globalAlpha = nite; for (let i = 0; i < 9; i++) { g.globalAlpha = nite * (.55 + .45 * Math.sin(t * 2 + i * 1.7)); const z = 9 + i % 3 * 3; g.drawImage(starPic, 540 + (i * 53) % 200 - z, 8 + (i * 47) % 120 - z, z * 2, z * 2); } g.globalAlpha = 1; }
      cloud(g, 500 + md(t * 7, 420) - 40, 66, .62, mix('#ffffff', th.sky[1], mood * .5)); cloud(g, 500 + md(t * 4.4 + 230, 460) - 60, 14, .46, mix('#ffffff', th.sky[1], mood * .5), .9);
      g.fillStyle = mix('#9bd58b', ['#4b4f98', '#e8a870', '#a8e09a'][theme], mood * .8); g.beginPath(); g.ellipse(540, 206, 150, 58, 0, 0, TAU); g.fill(); g.fillStyle = mix('#7fc67c', ['#3d4289', '#d98f62', '#8fd08c'][theme], mood * .8); g.beginPath(); g.ellipse(740, 212, 160, 66, 0, 0, TAU); g.fill(); g.restore();
      g.fillStyle = '#fffaf0'; g.fillRect(x - 12, y, 12, h + 8); g.fillRect(x + w, y, 12, h + 8); g.fillRect(x + w / 2 - 6, y, 12, h); g.fillRect(x, 70, w, 10); g.fillStyle = 'rgba(150,100,70,.22)'; g.fillRect(x + w / 2 + 4, y, 3, h); g.fillRect(x, 79, w, 3); g.fillRect(x, y, 3, h); g.fillStyle = 'rgba(120,70,50,.2)'; g.fillRect(x - 30, 212, w + 60, 7); g.fillStyle = '#fffaf0'; rr(g, x - 32, 193, w + 64, 20, 6); g.fill(); g.fillStyle = 'rgba(150,100,70,.18)'; g.fillRect(x - 30, 207, w + 60, 5);
      for (const d of [-1, 1]) { const cx = d < 0 ? 430 : 852, sw = curtain.v; for (let i = 4; i >= 0; i--) { const x0 = cx - d * i * 21, k = i / 4, s0 = sw * (4 + k * 15) + Math.sin(t * 1.3 + i * .8) * 2.6, c = i % 2 ? '#ff9f8c' : '#f58873', G2 = g.createLinearGradient(x0 - 17, 0, x0 + 17, 0); G2.addColorStop(0, tone(c, .22)); G2.addColorStop(.6, c); G2.addColorStop(1, tone(c, -.2)); g.fillStyle = G2; g.beginPath(); g.moveTo(x0 - 15, -60); g.quadraticCurveTo(x0 - 19 + s0 * .3, 110, x0 - 18 + s0, 226); g.quadraticCurveTo(x0 + s0, 238, x0 + 18 + s0, 226); g.quadraticCurveTo(x0 + 19 + s0 * .3, 110, x0 + 15, -60); g.fill(); } }
      // ふりこと針
      const kx = 958, ky = 92; g.save(); g.translate(kx, ky + 28); g.rotate(clockK.a); g.strokeStyle = '#ffdf8a'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 4); g.lineTo(0, 40); g.stroke(); ball(g, 0, 44, 10, '#ffcf55'); g.restore(); g.strokeStyle = '#6a4560'; g.lineCap = 'round'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(kx, ky - 8); g.lineTo(kx + Math.cos(t * .05) * 12, ky - 8 + Math.sin(t * .05) * 12); g.moveTo(kx, ky - 8); g.lineTo(kx + Math.cos(t * .4 - 1.5) * 19, ky - 8 + Math.sin(t * .4 - 1.5) * 19); g.stroke();
    }
    function airship(g) { const x = ship.x, y = 78 + Math.sin(t * .8) * 8 + ship.hop.v; g.save(); g.translate(x, y); g.scale(ship.dir * 1.05, 1.05); g.rotate(Math.sin(t * .8 + 1) * .04); g.fillStyle = '#e2574c'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(-44, 0); g.lineTo(-76, d * 25); g.lineTo(-62, 0); g.fill(); } const G = g.createRadialGradient(-10, -15, 4, 0, 0, 64); G.addColorStop(0, '#fffdf2'); G.addColorStop(.6, '#ffe6b8'); G.addColorStop(1, '#e8b27a'); g.fillStyle = G; g.beginPath(); g.ellipse(0, 0, 62, 28, 0, 0, TAU); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(240,104,86,.85)'; for (const a of [-34, 0, 34]) { g.beginPath(); g.ellipse(a, 0, 8, 32, 0, 0, TAU); g.fill(); } g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-6, -15, 40, 7, 0, 0, TAU); g.fill(); g.restore(); g.fillStyle = '#c98a50'; rr(g, -18, 29, 36, 15, 6); g.fill(); g.fillStyle = mix('#bfe9ff', '#ffe28a', mood); for (const a of [-10, 1, 12]) { g.beginPath(); g.arc(a - 1, 35, 3.6, 0, TAU); g.fill(); } g.fillStyle = 'rgba(120,80,60,.55)'; g.beginPath(); g.ellipse(-24, 36, 3, 14 * Math.abs(Math.cos(t * (9 + ship.spin * 14))) + 3, 0, 0, TAU); g.fill(); g.restore(); }

    function drawTown(g) {
      const th = THEMES[theme]; for (const T of town) {
        const k = clamp(T.sq.v, -.2, .2), dance = phase === 'gala' && T.lv ? Math.abs(Math.sin(t * 5.2 + T.i * .8)) * 5 : 0; shadow(g, T.x + 8, T.y - 1, 62, 17, .34);
        for (let i = 0; i < T.p.length; i++) { const q = T.p[i], sp = q[0], u = T.u[i]; if (q[3] === 1 && !q[4] || u > 0) { let x = T.x + q[1], y = T.y - q[2], r = 0, a = 1; if (q[3] === 1 && !q[4]) { const e = easeBack(u), L = [[-30, 6, -1.57], [34, 10, 1.75], [8, 14, .5]][i % 3]; x = lerp(T.x + L[0], x, e); y = lerp(T.y + L[1] - 6, y, e) - Math.sin(clamp(u, 0, 1) * Math.PI) * 54; r = L[2] * (1 - e); y += Math.abs(Math.sin(r)) * (sp.h * .36 - sp.w * .5 + 14); } else { a = smooth(u * 3); y -= (1 - easeOut(u)) * 150 - Math.max(0, Math.sin(u * Math.PI * 2.2 - 3.6)) * 10; r = (1 - u) * .5 * (i % 2 ? 1 : -1); }
          y -= dance * (.4 + q[2] / 80); g.save(); g.globalAlpha = a; g.translate(x, y); if (r) { g.translate(0, -sp.h * .36); g.rotate(r); g.translate(0, sp.h * .36); } g.scale(1 - k * .4, 1 + k * .5); g.drawImage(sp.c, -sp.w / 2, -sp.h + 10, sp.w, sp.h);
          const lt = Math.max(T.light * .8, mood) * u; if (sp.win && lt > .02) { g.save(); g.transform(Math.cos(TH), Math.sin(TH) * K, 0, -HZ, -sp.hw * Math.sin(TH), sp.hw * Math.cos(TH) * K); g.globalAlpha = lt; g.fillStyle = '#ffe27a'; for (const v of sp.win) g.fillRect(v[0] - v[2] / 2, v[1] - v[3] / 2, v[2], v[3]); for (const v of sp.win) glow(g, v[0], v[1], 24, '#ffcf60', lt * .6); g.restore(); } g.restore(); } }
      }
    }
    const light = (g, back) => { const th = THEMES[theme]; for (const b of bulbs) { if ((b[1] < 560) !== back) continue; const on = .55 + .45 * Math.sin(b[3] * 1.05 - t * 6), c = th.bulb[b[3] % th.bulb.length], z = 15 * b[2]; glow(g, b[0], b[1], 30 * b[2], c, mood * on); g.globalAlpha = mood; g.drawImage(bulbPic, b[0] - z, b[1] - z, z * 2, z * 2); g.globalAlpha = 1; } };
    const order = []; const ent = (y, k, o, i) => { order.push({ y, k, o, i }); };
    const stars = []; { let v = 0, h = 0; for (let i = 0; i < 46; i++) { v = (v + .7549) % 1; h = (h + .5698) % 1; stars.push([20 + v * 1330, 8 + h * 225, 6 + (i * 7) % 5 * 1.7]); } }
    const bulbPic = api.layer(60, 60, g => { glow(g, 30, 30, 28, '#ffffff', .7, false); g.fillStyle = '#fffdf2'; g.beginPath(); g.arc(30, 30, 10, 0, TAU); g.fill(); }, 1);
    const starPic = api.layer(64, 64, g => { glow(g, 32, 32, 32, '#ffffff', .55, false); g.fillStyle = '#fffbe6'; starPath(g, 32, 32, 14, 0, 5, .48); g.fill(); }, 1);
    const bulbs = []; for (let i = 0; i < 46; i++) { const s = i / 46 * LEN, a = at(s), x = a.x, y = a.y, b = at(s + 6), dx = b.x - x, dy = (b.y - y) / K, l = Math.hypot(dx, dy), w = persp(y) * -47; const X = x - dy / l * -w, Y = y + dx / l * -w * K; if (!(X < 330 && Y < 712) && !(X > 1010 && X < 1160 && Y > 840)) bulbs.push([X, Y, persp(y), i]); }

    function draw(g) {
      const th = THEMES[theme]; g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h); sky(g); airship(g);
      const day = 1 - mood; if (day > .02) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .27 * day * (.88 + .12 * Math.sin(t * .6)); g.drawImage(sun, 468 + curtain.v * 5, 470, 520, 330); g.restore(); }
      for (const b of blooms) if (b.on && !b.baked) bloom(g, b);
      for (const r of ripples) { const u = r.t / .7, s = persp(r.y); g.globalAlpha = 1 - u; g.strokeStyle = r.c; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.ellipse(r.x, r.y, (22 + 62 * easeOut(u)) * s, (22 + 62 * easeOut(u)) * s * K, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      if (mood > .01) {
        g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = th.a1 * mood; g.fillStyle = th.m1; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.restore();
        if (theme === 0) { g.save(); g.beginPath(); g.rect(546, 0, 89, 70); g.clip(); glow(g, 590, 34, 92, '#fff0b8', mood); g.globalAlpha = mood; ball(g, 590, 34, 27, '#ffe7a0', { shine: 0 }); g.restore(); }
        if (theme === 0) for (let i = 0; i < stars.length; i++) { const v = stars[i], a = mood * (.55 + .45 * Math.sin(t * 2.4 + i * 1.9)); const z = v[2] * 2.3 * (.9 + a * .2); g.globalAlpha = a; g.drawImage(starPic, v[0] - z, v[1] - z, z * 2, z * 2); g.globalAlpha = 1; }
        else if (theme === 1) { g.save(); g.beginPath(); g.rect(478, 0, 326, 192); g.clip(); glow(g, 592, 112, 150, '#ffd98a', mood); g.globalAlpha = mood; ball(g, 592, 112, 38, '#ffc24d', { shine: 0 }); g.fillStyle = '#fff0dc'; g.fillRect(635, 0, 12, 192); g.fillRect(540, 70, 210, 10); g.restore();
          g.save(); g.globalCompositeOperation = 'lighter'; const G = g.createRadialGradient(592, 112, 60, 592, 112, 1000); G.addColorStop(0, 'rgba(255,205,120,0)'); G.addColorStop(.16, `rgba(255,205,120,${.2 * mood})`); G.addColorStop(1, 'rgba(255,150,100,0)'); g.fillStyle = G; for (let i = 0; i < 6; i++) for (const w of [.085, .05]) { const a = .72 + i * .3 + Math.sin(t * .5 + i) * .05, L = 1050; g.beginPath(); g.moveTo(592, 112); g.lineTo(592 + Math.cos(a - w) * L, 112 + Math.sin(a - w) * L); g.lineTo(592 + Math.cos(a + w) * L, 112 + Math.sin(a + w) * L); g.fill(); } g.restore(); }
        else { const e = easeOut(mood); g.save(); g.lineCap = 'butt'; ['#ff7f86', '#ffb155', '#ffe566', '#8bdc7c', '#6cc3ff', '#b493f5'].forEach((c, i) => { g.strokeStyle = c; g.globalAlpha = .78 * mood; g.lineWidth = 21; g.beginPath(); g.ellipse(700, 420, 480 - i * 20, 366 - i * 20, 0, Math.PI, Math.PI + Math.PI * e); g.stroke(); }); g.globalAlpha = .3 * mood; g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.ellipse(700, 420, 486, 372, 0, Math.PI, Math.PI + Math.PI * e); g.stroke(); g.restore(); cloud(g, 226, 398, .9, '#ffffff', mood); cloud(g, 1172, 392, .8, '#ffffff', mood); }
      }
      if (mood > .01) { const P = projector(theme), e = easeOut(mood); g.save(); g.globalCompositeOperation = 'lighter'; if (theme < 2) { g.save(); g.translate(690, 668); g.scale(1, .5); glow(g, 0, 0, 580, theme ? '#ff7a4a' : '#5a62e8', mood * (theme ? .4 : .55)); g.restore(); } g.beginPath(); g.moveTo(0, 332); g.lineTo(1366, 332); g.lineTo(1366, 1000); g.lineTo(0, 1000); g.clip(); g.translate(690, 668); g.scale(e, e * K * .92); g.globalAlpha = mood * (theme === 2 ? .5 : .62) * (.86 + .14 * Math.sin(t * 3)); g.save(); g.rotate(t * .22); g.drawImage(P[0], -250, -250, 500, 500); g.restore(); g.rotate(-t * .13); g.drawImage(P[1], -440, -440, 880, 880); g.restore(); }
      drawTown(g);
      // 光る線路
      if (mood > .01 && trailA > 4) { g.save(); g.lineCap = 'round'; const DT1 = 31, off = md(loco.s, DT1), n = Math.floor(trailA / DT1); for (let i = 1; i <= n; i++) { const ss = loco.s - off - i * DT1 + DT1, a = at(ss), x = a.x, y = a.y, b = at(ss + 5), dx = b.x - x, dy = (b.y - y) / K, l = Math.hypot(dx, dy) || 1, sc = persp(y), nx = -dy / l * 25 * sc, ny = dx / l * 25 * sc * K, id = Math.round(ss / DT1), w = .5 + .5 * Math.sin(id * .55 - t * 8), col = api.hsl(Math.round(th.trail(id)), 96, 70 + Math.round(w * 4) * 3); if (id % 2) glow(g, x, y, 44 * sc, theme === 1 ? '#ffb45a' : '#ffffff', mood * .22); g.globalAlpha = mood * clamp((n - i) / 8, .1, 1); g.strokeStyle = col; g.lineWidth = (10 + w * 3.4) * sc; g.beginPath(); g.moveTo(x - nx, y - ny); g.lineTo(x + nx, y + ny); g.stroke(); } g.restore(); }
      // つなげる場所のしるし（やわらかい光）
      if (train.length < MAXN && (phase === 'wait' || phase === 'run' || hold)) { const s = slotOf(), a = hold ? .5 + .25 * Math.sin(t * 7) + hold.m * .3 : .12 + .1 * Math.sin(t * 2.4); g.save(); g.translate(s.x, s.y); g.scale(1, K); glow(g, 0, 0, 92 * s.sc, '#fff2a8', a); g.restore(); }

      if (mood > .01) light(g, true);
      // 奥から手前へ
      order.length = 0; ent(MOUTH, 'tun'); ent(452, 'cush'); for (let i = 0; i < plush.length; i++) ent(plush[i].y, 'plush', plush[i], i); for (const c of free) if (c.st === 'loose' || c.st === 'rail') ent(c.y, 'car', c);
      for (let i = -1; i < train.length; i++) { const b = body(i), ds = md(b.s - SM + LEN / 2, LEN) - LEN / 2, st = ds > -b.hl - 12 && ds < b.hl + 14; ent(st ? MOUTH + .5 + ds * .01 : ds < 0 && ds > -400 ? Math.min(b.y, MOUTH - 1) : b.y, st ? 'exit' : 'body', b, i); }
      order.sort((a, b) => a.y - b.y || (b.i || 0) - (a.i || 0));
      for (const e of order) switch (e.k) {
        case 'car': drawCar(g, e.o); break; case 'body': drawBody(g, e.i); break;
        case 'exit': { const ds = md(e.o.s - SM + LEN / 2, LEN) - LEN / 2, u = clamp((ds + e.o.hl + 12) / (e.o.hl * 2), 0, 1); g.save(); g.beginPath(); g.rect(HOLE.x, HOLE.y, HOLE.w, HOLE.h + 2); g.rect(0, MOUTH, 900, 400); g.clip(); drawBody(g, e.i); if (u < 1) { g.globalAlpha = 1 - u; dark(g); } g.restore(); break; }
        case 'tun': { dark(g); const v = tunSq.v; g.save(); g.translate(196, MOUTH); g.scale(1 - clamp(v, -.1, .1) * .3, 1 + clamp(v, -.1, .1) * .5); shadow(g, 14, 2, 150, 20, .3); g.drawImage(tunnel, TUN.x - 196, TUN.y - MOUTH, TUN.w, TUN.h); g.restore(); if (mood > .02) glow(g, 196, MOUTH - 50, 130, '#ffe08a', mood * .5); break; }
        case 'plush': { const p = e.o; look(p.x, p.y - 70); const up = Math.max(0, p.hop.v); shadow(g, p.x + 5, p.y + 1, 46 * p.s, 13 * p.s, .34); g.save(); g.translate(p.x, p.y - up); api.friend(g, p.k, { s: p.s * (1 + Math.sin(t * 1.8 + p.i) * .008), joy: p.j > 0 || cheer > 0 || phase === 'gala' ? 1 : 0, lookX: q0.lookX, lookY: q0.lookY, blink: blinkAt(p.i + 3), t: t + p.i, tilt: Math.sin(t * .9 + p.i * 2) * .025, scarf: ['#ff9a6a', '#ffd257', '#7cc4f5', '#ff8fae'][p.i] }); g.restore(); break; }
        case 'cush': { const v = clamp(cushSq.v, -.2, .2); shadow(g, 1272, 446, 150, 30, .4); g.save(); g.translate(1268, 452); g.scale(1 + v * .3, 1 - v * .5); g.drawImage(cush[0], -140, -108, 280, 130); g.drawImage(cush[1], -118, -166, 250, 120); g.drawImage(cush[2], -112, -212, 210, 110); g.restore(); look(cat.x, cat.y - 60); g.save(); g.translate(cat.x, cat.y - 8 - Math.max(0, cat.hop.v) + v * 40); api.friend(g, 'cat', { s: .98, joy: cat.j > 0 || cheer > 0 || phase === 'gala' ? 1 : 0, lookX: q0.lookX, lookY: q0.lookY, blink: blinkAt(9), t }); g.restore(); break; }
      }
      // 手前: おもちゃ箱と駅
      { const v = clamp(boxSq.v, -.2, .2), pic = (im, dy) => { g.save(); g.translate(BOX.x, BOX.y); g.scale(1 + v * .25, 1 - v * .45); g.drawImage(im, -130, -150 + dy, 260, 170); g.restore(); }; shadow(g, BOX.x + 8, BOX.y + 4, 146, 32, .42); pic(boxBack, 0); pic(boxToys, -Math.max(0, lid.v) * 26 + Math.sin(t * 1.5) * 1.2);
        for (const c of free) if (c.st === 'fly' && (c.f.kind === 'box' || (c.f.box && c.f.u < .35)) && !(c.f.wait > 0)) drawCar(g, c, true); pic(boxPic, 0); }
      shadow(g, 1190, 1022, 220, 24, .34); g.drawImage(station, 970, 780, 420, 270); { look(poro.x, poro.y - 60); shadow(g, poro.x + 4, poro.y + 2, 48, 13, .34); const up = Math.max(0, poro.hop.v); api.buddy(g, { x: poro.x, y: poro.y - up, s: 1.02, joy: poro.j > 0 || cheer > 0 || phase === 'gala' ? 1 : 0, lookX: q0.lookX, lookY: q0.lookY, blink: blinkAt(5), t }); }
      for (const p of smoke) { const u = p.t / p.life, r = p.r * (1 + 1.5 * easeOut(u)), im = puffPic(p.c); g.save(); g.globalAlpha = Math.min(1, p.t * 10) * (1 - u * u) * (.95 - mood * .25); g.translate(p.x, p.y); g.rotate(p.rot + p.t * .3); g.drawImage(im, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6); g.restore(); }
      for (const c of free) if (c.st === 'held' || (c.st === 'fly' && c.f.kind !== 'box' && !(c.f.box && c.f.u < .35) && !(c.f.wait > 0))) drawCar(g, c);
      if (hold && hold.m > .04) { const p = tail(), h = pose(p.s - p.hl - 6, 10, o1), c = hold.c, x1 = h.x, y1 = h.y - 16 * h.sc, x0 = c.x + Math.cos(c.th) * 56 * c.sc, y0 = c.y - c.z - 16 * c.sc + Math.sin(c.th) * 56 * K * c.sc; g.save(); g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.strokeStyle = ['rgba(255,240,160,.9)', 'rgba(255,255,255,.9)', 'rgba(255,214,120,.8)'][k]; g.globalAlpha = hold.m; g.lineWidth = 4 - k; g.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8, w = Math.sin(u * Math.PI) * Math.sin(u * 9 + t * 26 + k * 2) * (12 - k * 2); g.lineTo(lerp(x0, x1, u), lerp(y0, y1, u) + w); } g.stroke(); } g.restore(); glow(g, x1, y1, 44, '#fff0a0', hold.m); glow(g, x0, y0, 44, '#fff0a0', hold.m); }
      if (phase === 'gala' && pt < 1.7) { const a = Math.sin(clamp(pt / 1.7, 0, 1) * Math.PI) * .34; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(210, 690); g.rotate(pt * .5); for (let i = 0; i < 12; i++) { const L = 330 + (i % 3) * 70, G = g.createLinearGradient(30, 0, L, 0); G.addColorStop(0, `rgba(255,214,120,${a})`); G.addColorStop(1, 'rgba(255,180,90,0)'); g.fillStyle = G; g.rotate(TAU / 12); g.beginPath(); g.moveTo(24, -6); g.lineTo(L, -34); g.lineTo(L, 34); g.lineTo(24, 6); g.fill(); } g.restore(); }
      dust.draw(g);
      if (mood > .01) {
        g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = th.a2 * mood; g.fillStyle = th.m2; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); g.restore();
        light(g, false);
        for (const T of town) if (T.lv) glow(g, T.x, T.y - 40, 82, '#ffcf70', mood * .34);
        if (theme === 0) { const c = Math.cos(loco.th), s = Math.sin(loco.th) * K, x = loco.x + c * 66 * loco.sc, y = loco.y - 44 * loco.sc + s * 66 * loco.sc, hid = Math.hypot(loco.x - 196, loco.y - 600) < 120 ? 0 : clamp(1 + Math.sin(loco.th) * 1.5, 0, 1); if (hid > .02) { g.save(); g.globalCompositeOperation = 'lighter'; const L = 260, G = g.createLinearGradient(x, y, x + c * L, y + s * L + 26); G.addColorStop(0, `rgba(255,240,180,${.6 * mood * hid})`); G.addColorStop(1, 'rgba(255,230,150,0)'); g.fillStyle = G; const nx = -s, ny = c, w = 74; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + c * L + nx * w, y + s * L + ny * w * .75 + 36); g.lineTo(x + c * L - nx * w, y + s * L - ny * w * .75 + 36); g.fill(); g.restore(); glow(g, x, y, 60, '#fff3c0', mood * .9 * hid); } }
      }
      fx.draw(g);
    }
    const dark = g => { const G = g.createLinearGradient(0, HOLE.y, 0, MOUTH); G.addColorStop(0, 'rgba(52,28,58,.88)'); G.addColorStop(.6, 'rgba(60,34,62,.62)'); G.addColorStop(1, 'rgba(70,40,60,.22)'); g.fillStyle = G; g.fillRect(HOLE.x - 6, HOLE.y - 4, HOLE.w + 12, HOLE.h + 4); };

    /* ---------- 指 ---------- */
    const hitD = (c, p) => Math.hypot(p.x - c.x, (p.y - (c.y - 40 * c.sc - (c.z || 0))) * .95) / (c.sc || 1);
    let rubD = 0;
    function grab(c, p, ox, oy) { c.st = 'held'; c.f = null; c.vz = 0; hold = { c, x: p.x + ox, y: p.y + oy, ox, oy, age: 0, m: 0, moved: 0 }; c.sq.kick(3.2); c.play = Math.max(c.play, .8); c.joy = .6; sfx.fx('pop'); sing(c, 0, .1); addRipple(c.x, c.y); }
    function down(p) {
      finger.on = true; finger.x = p.x; finger.y = p.y; rubD = 0; hold = null; tug = null;
      let best = null, bd = 1e9; for (const c of free) { if (c.st === 'fly' && !(c.f.kind === 'land' && c.f.u > .2)) continue; const d = hitD(c, p); if (d < 88 && d < bd) { bd = d; best = c; } }
      let bb = null, bi = -1; for (let i = -1; i < train.length; i++) { const b = body(i), d = hitD(b, p) * (i < 0 ? .86 : 1); if (d < 72 && d < bd) { bd = d; bb = b; bi = i; } }
      if (bb) { tug = { b: bb, i: bi, x: p.x, y: p.y, x0: p.x, y0: p.y, f: 0, far: 0 }; bb.sq.kick(2.6); fx.add({ x: p.x, y: p.y, r: 46, kind: 'ring', color: '#fff6c8', life: .4 }); if (bi < 0) { shows++; toot(false); for (const c of train) c.play = Math.max(c.play, .6); if (phase === 'gala') { allJoy(2); burst(bb.x, bb.y - 80, 8, THEMES[theme].bit, THEMES[theme].bc, 260, 11, 80); } } else { play(bb, true); sing(bb, 0, .14); } return; }
      if (best) { best.y = clamp(best.y, 330, H - 34); return grab(best, p, best.x - p.x, best.y - p.y); }
      poke(p);
    }
    function poke(p) {
      const d = (x, y) => Math.hypot(p.x - x, p.y - y); fx.add({ x: p.x, y: p.y, r: 40, kind: 'ring', color: '#ffffff', life: .5 });
      for (const q of plush) if (d(q.x, q.y - 56) < 76) { q.j = 1.4; q.hop.kick(340); sfx.fx('giggle', { deg: q.i }); return; }
      if (d(cat.x, cat.y - 56) < 74) { cat.j = 1.4; cat.hop.kick(260); cushSq.kick(3); sfx.fx('giggle', { deg: 3 }); return; }
      if (d(1268, 390) < 130) { cushSq.kick(4.5); cat.hop.kick(300); sfx.fx('thud', { vol: .35, deg: 4 }); return; }
      if (d(poro.x, poro.y - 56) < 82) { poro.j = 1.4; poro.hop.kick(340); sfx.fx('giggle'); return; }
      if (p.x > 1200 && p.y > 850) { poro.j = 1; poro.hop.kick(240); sfx.note('bell', 5, { vol: .12 }); sfx.note('bell', 7, { vol: .1, delay: .16 }); burst(1289, 896, 4, 'star', ['#ffe27a', '#fff'], 150, 8, 200); return; }
      if (Math.abs(p.x - BOX.x) < 130 && p.y > 850) { boxSq.kick(3); lid.kick(8); sfx.note('wood', 1, { vol: .16 }); if ((phase === 'wait' || phase === 'run') && free.length < 6 && train.length + free.length < MAXN) { popOut(); sfx.fx('pop', { deg: 2 }); } else burst(BOX.x, BOX.y - 90, 5, 'star', ['#ffe27a', '#ff9fb6', '#8fd8ff'], 220, 9, 300); return; }
      if (d(ship.x, 84) < 90) { ship.spin = 3; ship.hop.kick(-160); sfx.fx('whoosh', { vol: .4 }); burst(ship.x, 110, 5, 'heart', ['#ff9fb6', '#ffd257'], 120, 9, 120); return; }
      if (d(958, 120) < 74) { clockK.k = 1.6; sfx.fx('tick'); sfx.note('bell', 2, { vol: .08 }); return; }
      if (p.x > 400 && p.x < 884 && p.y < 240) { curtain.kick(p.x < 640 ? 9 : -9); sfx.fx('whoosh', { vol: .3 }); for (let i = 0; i < 3; i++) dust.add({ x: p.x, y: p.y, vx: range(-30, 30), vy: range(-20, 30), r: 6, kind: 'glow', color: '#fff3c8', life: 1.6, fade: .5 }); return; }
      if (p.x > 78 && p.x < 316 && p.y > 400 && p.y < 706) { tunSq.kick(2.4); sfx.fx('rub', { vol: .5 }); sfx.note('wood', -1, { vol: .14 }); for (let i = 0; i < 4; i++) fx.add({ x: 196 + range(-60, 60), y: 470, vx: range(-70, 70), vy: range(-120, -60), g: 60, r: 9, kind: i % 2 ? 'star' : 'paper', color: pick(['#ffe27a', '#fffaf0', '#9fc4ff']), life: 1.1, spin: 3 }); return; }
      for (const T of town) if (Math.abs(p.x - T.x) < 53 && p.y < 420 && p.y > 230) { T.sq.kick(3.4); T.light = 1; sfx.note('wood', 7 - T.i, { vol: .16 }); sfx.note('musicbox', 7 - T.i, { vol: .06 }); burst(T.x, T.y - 50, 4, 'star', ['#ffe27a', '#fff'], 150, 8, 240); return; }
      if (p.y < 268) { fx.add({ x: p.x, y: p.y, r: 9, vy: -30, kind: 'star', color: '#ffd98a', life: .8, spin: 2 }); sfx.fx('tick', { vol: .7 }); return; }
      const q = nearS(p.x, p.y); if (q[1] < 48) { sfx.note('marimba', Math.floor(q[0] / LEN * 10), { vol: .12 }); for (let i = -2; i <= 2; i++) { const a = at(q[0] + i * 34); fx.add({ x: a.x, y: a.y, vy: -40, r: 8 - Math.abs(i), kind: 'spark', color: '#ffe9a0', life: .5 + Math.abs(i) * .1 }); } return; }
      addRipple(p.x, p.y); sfx.fx('drop', { vol: .7, deg: Math.round((1024 - p.y) / 160) }); for (let i = 0; i < 4; i++) fx.add({ x: p.x, y: p.y, vx: range(-90, 90), vy: range(-150, -60), g: 260, r: range(5, 8), kind: 'petal', color: pick(['#ffffff', '#ffe07a', '#ffc2d4']), life: .7, spin: 3 });
      for (const c of free) if (c.st === 'loose') { const dd = d(c.x, c.y); if (dd < 210) { c.vz = Math.max(c.vz, 240 - dd * .6); c.z = Math.max(c.z, .1); c.sq.kick(1.6); c.joy = .7; } }
    }
    function move(p) {
      finger.x = p.x; finger.y = p.y; const st = Math.hypot(p.x - p.px, p.y - p.py);
      if (hold) { hold.moved += st; hold.x = p.x + hold.ox; hold.y = p.y + hold.oy; return; }
      if (tug) { tug.x = p.x; tug.y = p.y; tug.far += st; const L = Math.hypot(p.x - tug.x0, p.y - tug.y0); if (tug.i >= 0 && L > 118 && phase !== 'arrive' && phase !== 'whistle') { const c = tug.b; tug = null; if (train.includes(c)) { detach(c); grab(c, p, clamp(c.x - p.x, -30, 30), clamp(c.y - p.y, 20, 52)); hold.moved = 200; cool = 0; } } return; }
      rubD += st; if (rubD > 64) { rubD = 0; if (p.y > 340) { addRipple(p.x, p.y); if (rand() < .5) fx.add({ x: p.x, y: p.y, vx: range(-50, 50), vy: -80, g: 200, r: 6, kind: 'petal', color: pick(['#ffffff', '#ffe07a', '#ffc2d4']), life: .6, spin: 3 }); } else fx.add({ x: p.x, y: p.y, r: 7, vy: -20, kind: 'star', color: '#ffd98a', life: .7, spin: 2 }); sfx.fx('rub', { vol: .25 }); }
    }
    function up(p) {
      finger.on = false; const h = hold; hold = null; tug = null; if (!h) return; const c = h.c; if (!free.includes(c)) return; c.st = 'loose'; c.mag = 0;
      if (h.moved < 16 && h.age < .45) { c.vz = 330; play(c, true); const s = slotOf(), dx = s.x - c.x, dy = s.y - c.y, l = Math.hypot(dx, dy) || 1, go = phase === 'wait' || phase === 'run'; c.vx = go ? dx / l * 430 : 0; c.vy = go ? dy / l * 430 : 0; if (l < 190 && train.length < MAXN) joinFly(c, .12, 90, .34); return; } // タップだけの子でも、しっぽのほうへ1歩ずつ近づいてつながる
      c.vz = 0; c.z = Math.max(c.z, .1); decide(c, p.cancelled ? 0 : p.vx, p.cancelled ? 0 : p.vy);
    }

    function hint() {
      const onTun = s => { const d = md(s - BACK + 190, LEN); return d < md(SM - BACK, LEN) + 250; };
      if (phase === 'wait' || phase === 'run') {
        const ms = 950, L = free.filter(c => c.st === 'loose' || c.st === 'rail'), n = train.length; if (n < MAXN && L.length && !(phase === 'wait' && n >= 3 && cool > .2)) {
          const b = tail(), ss = b.s - b.hl - GAP - HL + loco.v * .62 * ms / 1000; if (!onTun(ss)) { const s = pose(ss, HL, {}); let k = null, bd = 1e9; for (const c of L) { const d = Math.hypot(c.x - s.x, c.y - s.y); if (d < bd) { bd = d; k = c; } } const x0 = k.x, y0 = k.y - 38 * k.sc; return { path: [[x0, y0], [clamp(x0 + s.x - k.x, 20, W - 20), clamp(y0 + s.y - k.y, 160, H - 20)]], ms }; } }
        if (phase === 'wait') return null;
      }
      if (phase === 'run' || phase === 'gala') { const n = train.length, i0 = Math.floor(t * .7) % (n + 1); for (let k = 0; k <= n; k++) { const i = (i0 + k) % (n + 1) - 1, b = body(i); if (onTun(b.s)) continue; const s = pose(b.s + b.v * .07, b.hl, {}); return { path: [[s.x, s.y - 40 * s.sc]], ms: 110 }; } }
      return null;
    }
    const state = () => ({ phase, n: train.length, train: train.map(c => c.m).join(' '), loose: free.length, held: !!hold, shows, rounds, town: town.map(T => T.lv).join(''), flowers: blooms.filter(b => b.on).length, s: Math.round(loco.s), v: Math.round(loco.v), mood: +mood.toFixed(2), ship: Math.round(ship.x), t: +t.toFixed(1) });
    sfx.ambience('birds', .55); popWait = 1.5; pose(loco.s, LHL, loco); for (const c of free) c.sc = persp(c.y);
    return { update, draw, down, move, up, hint, state };
  },

  /* ---------- おうちの小窓とおみやげ（何枚も同時に描かれるので、軽い平たい絵で） ---------- */
  thumb(g, t, k) {
    const v = t * 46, G = g.createLinearGradient(0, 0, 0, 110); G.addColorStop(0, '#fff3d6'); G.addColorStop(1, '#ffd6a2'); g.fillStyle = G; g.fillRect(0, 0, 300, 112);
    for (let i = 0; i < 4; i++) { const x = 350 - (v * .5 + i * 102) % 408, h = [40, 58, 34, 48][i]; slab(g, x - 17, 108 - h, 34, h, ['#7fc4f0', '#ffd15c', '#f7a5b8', '#8fd3b4'][i], 4); g.fillStyle = i % 2 ? '#58b06a' : '#ef6a5c'; g.beginPath(); g.moveTo(x - 27, 108 - h); g.lineTo(x, 80 - h); g.lineTo(x + 27, 108 - h); g.fill(); g.fillStyle = '#fffbe6'; g.fillRect(x - 7, 120 - h, 14, 14); }
    g.fillStyle = '#9ed69a'; g.fillRect(0, 104, 300, 106); g.fillStyle = '#c0e9ae'; g.beginPath(); g.ellipse(150, 216, 220, 50, 0, 0, TAU); g.fill(); g.fillStyle = '#a86a3a'; g.fillRect(0, 164, 300, 26); g.fillStyle = '#f0c890'; g.fillRect(0, 158, 300, 25); g.fillStyle = '#bd8049'; g.fillRect(0, 164, 300, 4); g.fillRect(0, 175, 300, 4);
    const by = i => 171 - Math.abs(Math.sin(t * 7 + i)) * 2.6, wagon = (x, y, c, inside) => { k.shadow(g, x + 3, 174, 50, 10, .4); g.fillStyle = k.tone(c, -.42); g.fillRect(x - 34, y - 48, 68, 20); inside(y); slab(g, x - 36, y - 38, 72, 21, c, 8); g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); for (const a of [-20, 0, 20]) { g.moveTo(x + a + 5, y - 27); g.arc(x + a, y - 27, 5, 0, TAU); } g.fill(); wheels2(g, [x - 22, x + 22], y - 9, 10.5, v / 11, '#ffe2ad'); };
    g.fillStyle = '#c98a50'; g.fillRect(40, 148, 120, 7);
    wagon(22, by(2), '#28aeb6', y => { for (const [a, b, c] of [[-22, 50, '#ff6b5c'], [2, 53, '#ffb02e'], [24, 50, '#a977e0'], [-9, 66, '#9fd64b'], [14, 66, '#ff6b5c']]) { g.fillStyle = c; g.beginPath(); g.arc(22 + a, y - b, 13, 0, TAU); g.fill(); } });
    wagon(114, by(1), '#ffc53a', y => k.friend(g, 'bunny', { x: 114, y: y - 28, s: .82, joy: 1, t, tilt: Math.sin(t * 7) * .05 }));
    k.shadow(g, 216, 175, 66, 12, .42); g.save(); g.translate(218, by(0)); g.scale(1.28, 1.28); mini(g, t, v / 14, k); g.restore();
    g.fillStyle = '#fffaf0'; for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1; g.globalAlpha = (1 - u) * .95; g.beginPath(); g.arc(244 - u * 90, 62 - u * 40, 8 + u * 15, 0, TAU); g.arc(230 - u * 90, 65 - u * 40, 6 + u * 11, 0, TAU); g.fill(); } g.globalAlpha = 1;
  },
  gift(g, t, k) { g.save(); g.translate(-1, -Math.abs(Math.sin(t * 5)) * 2); mini(g, t, t * 3, k); g.restore(); },
});
function slab(g, x, y, w, h, c, r) { g.fillStyle = g.strokeStyle = c; g.lineJoin = 'round'; g.lineWidth = r; g.strokeRect(x + r / 2, y + r / 2, w - r, h - r); g.fillRect(x + r / 2, y + r / 2, w - r, h - r); }
function wheels2(g, xs, y, r, rot, c) { g.fillStyle = '#5b3a35'; g.beginPath(); for (const x of xs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); g.fillStyle = c; g.beginPath(); for (const x of xs) { g.moveTo(x + r * .8, y); g.arc(x, y, r * .8, 0, TAU); } g.fill(); g.strokeStyle = '#e2574c'; g.lineWidth = r * .22; g.lineCap = 'round'; g.beginPath(); for (const x of xs) { const a = Math.cos(rot) * r * .55, b = Math.sin(rot) * r * .55; g.moveTo(x - a, y - b); g.lineTo(x + a, y + b); g.moveTo(x + b, y - a); g.lineTo(x - b, y + a); } g.stroke(); }
// 平たい絵の機関車。足もと中央が原点、幅±49・高さ92
function mini(g, t, rot, k) {
  const L = (y0, y1, c) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, k.tone(c, .4)); q.addColorStop(.35, c); q.addColorStop(1, k.tone(c, -.3)); return q; };
  slab(g, -47, -24, 88, 13, '#4f5fa8', 8); slab(g, -48, -38, 88, 18, L(-38, -20, '#e2483f'), 8); g.fillStyle = '#ffd36a'; g.fillRect(-42, -27, 78, 3);
  g.strokeStyle = L(-65, -35, '#ee5145'); g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, -50); g.lineTo(18, -50); g.stroke(); g.fillStyle = '#ffd36a'; g.fillRect(-1, -65, 4, 30); g.fillRect(12, -65, 4, 30);
  slab(g, -47, -76, 35, 44, L(-76, -32, '#ef6a52'), 8); g.fillStyle = '#7a3a38'; g.fillRect(-39, -68, 19, 17); g.fillStyle = '#ffe9b8'; k.starPath(g, -29.5, -42, 6.5); g.fill(); slab(g, -52, -83, 45, 11, '#4a69b8', 10);
  g.fillStyle = '#ffcf55'; g.beginPath(); g.arc(-3, -66, 6.5, Math.PI, TAU); g.fill(); g.fillStyle = '#4a69b8'; g.beginPath(); g.moveTo(9, -62); g.lineTo(7, -80); g.lineTo(23, -80); g.lineTo(21, -62); g.fill(); slab(g, 3, -88, 24, 10, '#ffcf55', 8);
  k.ball(g, 30, -47, 18, '#ffdca6'); g.fillStyle = 'rgba(240,116,94,.55)'; g.beginPath(); g.arc(20, -41, 3.6, 0, TAU); g.arc(43, -41, 3.2, 0, TAU); g.fill();
  g.fillStyle = g.strokeStyle = '#43291c'; if (t % 3.4 < .13) { g.fillRect(22, -50, 7, 2.4); g.fillRect(36, -50, 7, 2.4); } else { g.beginPath(); g.ellipse(26, -50, 3, 4.2, 0, 0, TAU); g.ellipse(39, -50, 3, 4.2, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.fillRect(24.4, -53, 2, 2); g.fillRect(37.4, -53, 2, 2); }
  g.strokeStyle = '#a34a35'; g.lineWidth = 2.4; g.beginPath(); g.arc(32.5, -44, 6, .2 * Math.PI, .8 * Math.PI); g.stroke();
  wheels2(g, [-33, -3, 27], -11, 11.5, rot, '#ffcf55'); g.strokeStyle = '#fff1d2'; g.lineWidth = 3.6; const a = Math.cos(rot) * 4.5, b = Math.sin(rot) * 4.5; g.beginPath(); g.moveTo(-33 + a, -11 + b); g.lineTo(27 + a, -11 + b); g.stroke();
}
})();
