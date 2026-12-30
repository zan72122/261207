'use strict';
// ==== きつね（ヴァイオリン）====
Animals.def('vln', {
  name: 'きつね', color: '#ff7a6a', size: 1, h: 268,
  bake({ part, soft, blob, ell, col, cheeks, shade, TAU }) {
    const F = '#f68c3c', W = '#fff3e4', D = '#6e3d4e', V = '#a9452f', inside = (g, path, fn) => { g.save(); path(); g.clip(); fn(); g.restore(); };
    // しっぽ：つけ根が (0,0)。普段のものと、持ち上げた時の「ふわっ」の2枚
    const tail = (pts, box, tip) => { const [x, y, w, h] = box, path = g => blob(g, pts); return part(w + 12, h + 12, 6 - x, 6 - y, g => { path(g); soft(g, F, box, { seed: 11, comb: -.4 }); inside(g, () => path(g), () => { blob(g, tip); soft(g, W, [x, y, w, 62], { seed: 12, line: 1.1 }); }); path(g); g.strokeStyle = col(shade(F, -.55), .85); g.lineWidth = 3.4; g.stroke(); }); };
    const tailA = tail([[8, -14], [2, 8], [-34, 12], [-72, -8], [-92, -52], [-90, -98], [-66, -142], [-54, -146], [-46, -118], [-36, -84], [-26, -52]], [-94, -146, 102, 160], [[-104, -84], [-88, -96], [-80, -82], [-68, -98], [-58, -84], [-46, -100], [-30, -92], [-30, -160], [-110, -160]]);
    const tailB = tail([[8, -14], [4, 10], [-26, 20], [-48, 14], [-70, 14], [-88, -8], [-108, -20], [-110, -48], [-124, -72], [-112, -98], [-112, -126], [-88, -142], [-72, -166], [-54, -148], [-34, -132], [-38, -106], [-24, -82], [-28, -56]], [-124, -166, 134, 188], [[-134, -92], [-112, -102], [-98, -86], [-84, -104], [-68, -88], [-54, -106], [-38, -92], [-18, -100], [-18, -180], [-134, -180]]);
    const ear = part(66, 84, 33, 76, g => { const path = () => blob(g, [[-26, 6], [-25, -24], [-15, -54], [-3, -69], [9, -56], [22, -26], [26, 6]]); path(); soft(g, F, [-26, -69, 52, 75], { seed: 13 }); inside(g, path, () => { blob(g, [[-40, -36], [-18, -44], [-6, -38], [6, -45], [30, -36], [20, -90], [-30, -90]]); soft(g, D, [-26, -72, 52, 34], { seed: 14, line: 0 }); }); blob(g, [[-14, 4], [-14, -18], [-7, -34], [-1, -42], [6, -34], [13, -16], [15, 4]]); g.fillStyle = '#ffdccb'; g.fill(); path(); g.strokeStyle = col(shade(F, -.55), .85); g.lineWidth = 3.4; g.stroke(); });
    const head = part(160, 126, 80, 112, g => {
      const path = () => blob(g, [[0, -103], [36, -97], [58, -73], [70, -38], [48, -18], [20, -1], [0, 4], [-20, -1], [-48, -18], [-70, -38], [-58, -73], [-36, -97]]);
      path(); soft(g, F, [-70, -103, 140, 107], { seed: 15 });
      inside(g, path, () => { for (const k of [-1, 1]) { blob(g, [[k * 1, -30], [k * 8, -46], [k * 26, -44], [k * 46, -40], [k * 60, -56], [k * 84, -50], [k * 76, -8], [k * 40, 14], [0, 14]]); soft(g, W, k < 0 ? [-74, -50, 74, 56] : [0, -50, 74, 56], { seed: 16 + k, line: 0 }); } blob(g, [[-12, -14], [0, -34], [12, -14], [12, 12], [-12, 12]]); g.fillStyle = col(W); g.fill(); });
      path(); g.strokeStyle = col(shade(F, -.55), .85); g.lineWidth = 3.4; g.stroke();
      cheeks(g, 0, -30, 45, 17); blob(g, [[-9, -37], [0, -41], [9, -37], [0, -27]]); g.fillStyle = '#5a2f46'; g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; ell(g, -3, -37, 2.6, 1.6); g.fill();
    });
    const body = part(130, 120, 65, 112, g => { const path = () => blob(g, [[0, -104], [32, -90], [50, -50], [48, -16], [26, 0], [-26, 0], [-48, -16], [-50, -50], [-32, -90]]); path(); soft(g, F, [-50, -104, 100, 104], { seed: 18 }); inside(g, path, () => { blob(g, [[0, -100], [26, -84], [32, -52], [24, -22], [0, -8], [-24, -22], [-32, -52], [-26, -84]]); soft(g, W, [-32, -100, 64, 92], { seed: 19, line: 0 }); }); blob(g, [[-30, -92], [0, -82], [30, -92], [26, -78], [0, -66], [-26, -78]]); soft(g, '#3f9c9a', [-30, -92, 60, 26], { fur: 0, line: 1.6 }); });
    const foot = part(60, 34, 30, 28, g => { blob(g, [[-23, -5], [-16, -19], [6, -21], [23, -11], [20, 1], [-14, 2]]); soft(g, D, [-23, -21, 46, 23], { seed: 20 }); });
    const arm = part(42, 74, 20, 12, g => { const path = () => blob(g, [[-10, -4], [6, -8], [14, 6], [12, 34], [5, 50], [-8, 50], [-14, 34], [-15, 10]]); path(); soft(g, F, [-15, -8, 29, 58], { seed: 21 }); inside(g, path, () => { blob(g, [[-20, 32], [-8, 27], [0, 32], [8, 27], [20, 32], [20, 60], [-20, 60]]); soft(g, D, [-15, 28, 30, 26], { seed: 22, line: 0 }); }); path(); g.strokeStyle = col(shade(F, -.55), .85); g.lineWidth = 3.4; g.stroke(); });
    const paw = part(30, 26, 15, 13, g => { blob(g, [[-10, -6], [0, -9], [10, -5], [11, 4], [2, 9], [-10, 6]]); soft(g, D, [-10, -9, 21, 18], { seed: 23, fur: 0 }); g.strokeStyle = 'rgba(255,225,215,.4)'; g.lineWidth = 1.5; for (const k of [-3, 3]) { g.beginPath(); g.moveTo(k, 1); g.lineTo(k + .6, 7); g.stroke(); } });
    // ヴァイオリン：あご側の端が (0,0)、うずまきが右（+x）
    const violin = part(134, 60, 8, 30, g => {
      g.beginPath(); g.roundRect(56, -4.5, 48, 9, 3); soft(g, '#5a3040', [56, -5, 48, 10], { fur: 0, line: 1.6 }); ell(g, 107, 0, 8.5, 8); soft(g, V, [98, -8, 17, 16], { fur: 0, line: 1.8 }); g.strokeStyle = col(shade(V, .45), .9); g.lineWidth = 1.8; g.beginPath(); g.arc(107, 0, 4, .4, 5); g.stroke(); for (const k of [-1, 1]) for (const x of [92, 99]) { g.strokeStyle = '#4a2838'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(x, k * 5); g.lineTo(x + 1, k * 10); g.stroke(); }
      blob(g, [[0, 0], [4, -16], [18, -22], [31, -14], [37, -12], [44, -16], [56, -17], [63, -8], [64, 0], [63, 8], [56, 17], [44, 16], [37, 12], [31, 14], [18, 22], [4, 16]]); soft(g, V, [0, -22, 64, 44], { fur: 0, line: 2.2 }); g.strokeStyle = 'rgba(255,214,150,.6)'; g.lineWidth = 1.3; blob(g, [[4, 0], [7, -13], [18, -18], [31, -10], [37, -8.5], [45, -12], [55, -13], [59, -6], [60, 0], [59, 6], [55, 13], [45, 12], [37, 8.5], [31, 10], [18, 18], [7, 13]]); g.stroke();
      g.strokeStyle = '#4a2030'; g.lineWidth = 2.2; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(26, k * 9.5); g.quadraticCurveTo(32, k * 5, 40, k * 8); g.stroke(); }
      g.fillStyle = '#4a2838'; blob(g, [[2, -4], [16, -5], [18, 0], [16, 5], [2, 4]]); g.fill(); g.beginPath(); g.roundRect(48, -4, 50, 8, 2.5); g.fill(); g.strokeStyle = 'rgba(255,240,214,.85)'; g.lineWidth = .8; for (const k of [-2.4, -.8, .8, 2.4]) { g.beginPath(); g.moveTo(16, k); g.lineTo(98, k * .8); g.stroke(); } g.fillStyle = '#f3cf98'; g.beginPath(); g.roundRect(31, -7, 3.6, 14, 1.5); g.fill();
      g.fillStyle = 'rgba(255,255,255,.28)'; ell(g, 14, -13, 8, 3, -.3); g.fill();
    });
    const bow = part(122, 26, 12, 13, g => { g.strokeStyle = '#fff2d6'; g.lineWidth = 3; g.beginPath(); g.moveTo(3, 4); g.lineTo(101, 4); g.stroke(); g.strokeStyle = '#4c2436'; g.lineWidth = 5.6; g.beginPath(); g.moveTo(-5, -2); g.quadraticCurveTo(50, 0, 103, -4); g.lineTo(103, 4); g.stroke(); g.strokeStyle = '#c4713c'; g.lineWidth = 3; g.beginPath(); g.moveTo(-5, -2); g.quadraticCurveTo(50, 0, 103, -4); g.lineTo(103, 3.4); g.stroke(); g.fillStyle = '#4c2436'; g.beginPath(); g.roundRect(-1, -2, 13, 8, 2); g.fill(); });
    return { tailA, tailB, ear, head, body, foot, arm, paw, violin, bow, pos: 0, at: -1 };
  },
  draw(g, P, s, { put, eyes, mouth, clamp, lerp }) {
    const b = Math.abs(Math.sin(s.beat * Math.PI)), sw = Math.sin(s.beat * Math.PI), sq = 1 + b * .025 - s.hit * .015, L = s.lift, high = clamp((s.m - 58) / 32);
    // 弓：1つの音で端から端へ。次の音（n の偶奇）で折り返す。急に音が変わっても、なめらかに追う
    const go = (s.n % 2 ? 1 : -1) * (1 - 2 * clamp(Math.max(s.sus, s.hit * .8))), dt = s.t - P.at; P.pos = dt > 0 && dt < .2 ? P.pos + (go - P.pos) * (1 - Math.exp(-dt * 20)) : go; P.at = s.t;
    const fl = L > .3 ? U.back((L - .3) / .7) : 0, wag = sw * .05 + Math.sin(s.beat * Math.PI * .5 + 1) * .05; if (fl) put(g, P.tailB, -22, -12, wag + Math.sin(s.t * 9) * .05, .86 + fl * .2); else put(g, P.tailA, -22, -12, wag, 1 + L * .2 + s.hit * .02);
    const kick = L * Math.sin(s.t * 8) * .25; put(g, P.foot, -24, L * 4, kick, -1, 1); put(g, P.foot, 24, L * 4, kick); put(g, P.body, 0, -8, 0, 1 / sq, sq);
    // 楽器はあごの下から、右ななめ下へ。左手（画面の右）が首をささえる
    const up = -b * 3, va = .36 + sw * .025, c = Math.cos(va), n = Math.sin(va), vx = -20, vy = -92 + up, grip = lerp(86, 72, high) + Math.sin(s.t * 26) * s.sus * 1.2, gx = vx + c * grip, gy = vy + n * grip;
    const ax = 34, ay = -74 + up, ar = Math.atan2(-(gx - ax), gy + 6 - ay); put(g, P.arm, ax, ay, ar, -1, Math.hypot(gx - ax, gy + 6 - ay) / 46); put(g, P.violin, vx, vy, va);
    g.save(); g.translate(0, -100 * sq - b * 5); g.rotate(.07 + sw * .045); const tw = Math.sin(s.beat * Math.PI - .7) * .06 + (s.hit > .6 ? .1 : 0); put(g, P.ear, -36, -78, -.3 - tw - L * .25); put(g, P.ear, 36, -78, .3 + tw + L * .25, -1, 1); put(g, P.head); eyes(g, 0, -56, 27, 10.5, s); mouth(g, 0, -20, 6.5, clamp(s.hit * .9 * (s.solo || s.happy))); g.restore();
    put(g, P.paw, gx, gy + 1, va);
    const cx = vx + c * 42, cy = vy + n * 42, ba = -.66 + (high - .5) * .16 + sw * .02, d = 48 + P.pos * 20, bc = Math.cos(ba), bn = Math.sin(ba), hx = cx - bc * d, hy = cy - bn * d;
    if (s.hit > .05) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, s.hit) * .7; g.drawImage(U.glow('#ff7a6a'), cx - 34, cy - 34, 68, 68); g.restore(); }
    put(g, P.bow, hx, hy, ba); const sx = -37, sy = -76 + up; put(g, P.arm, sx, sy, Math.atan2(-(hx - sx), hy - sy), 1, Math.hypot(hx - sx, hy - sy) / 44);
  },
  peek(g, P, s, { put, eyes, mouth }) { const w = Math.sin(s.t * 5) * .08; put(g, P.ear, -36, -70, -.3 - w); put(g, P.ear, 36, -70, .3 + w, -1, 1); put(g, P.head, 0, 8); eyes(g, 0, -48, 27, 10.5, s); mouth(g, 0, -12, 6.5, 0); }
});

// ==== はりねずみ（トライアングルと鈴）====
Animals.def('glock', {
  name: 'はりねずみ', color: '#d0a6ff', size: .72, h: 226,
  bake({ part, soft, blob, ell, col, cheeks, shade, rng, TAU }) {
    const F = '#fce6cd', Q = '#a47a92', T = '#f6dcd0';
    // 丸い先の毛のたば。はけのように、中心から外へ
    const tuft = (g, a, r0, r1, w, c) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(r0, -w * .55); g.quadraticCurveTo((r0 + r1) / 2, -w * 1.05, r1 - w, -w); g.arc(r1 - w, 0, w, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo((r0 + r1) / 2, w * 1.05, r0, w * .55); g.closePath(); const q = g.createLinearGradient(r0, 0, r1, 0); q.addColorStop(0, col(shade(c, -.32))); q.addColorStop(.55, col(c)); q.addColorStop(.8, col(shade(c, .3))); q.addColorStop(1, T); g.fillStyle = q; g.fill(); g.strokeStyle = col(shade(c, -.5), .7); g.lineWidth = 2.6; g.stroke(); g.strokeStyle = 'rgba(255,246,236,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(r0 + (r1 - r0) * .45, -w * .4); g.lineTo(r1 - w, -w * .45); g.stroke(); g.restore(); };
    const ring = (n, a0, a1, r0, r1, w, seed, sy) => part(250, 236, 125, 128, g => { const r = rng(seed); g.scale(1, sy); for (let i = 0; i < n; i++) { const j = i % 2 ? (i + 1) / 2 : n - 1 - i / 2, a = a0 + (a1 - a0) * j / (n - 1); tuft(g, a, r0, r1 * (.96 + r() * .07), w, shade(Q, (r() - .5) * .14)); } });
    const S = Math.PI / 2, back = ring(19, -S - 2.45, -S + 2.45, 44, 112, 13.5, 31, .98), mid = ring(16, -S - 2.1, -S + 2.1, 36, 90, 13, 32, .98);
    const fringe = part(150, 90, 75, 78, g => { for (const [x, y, a, l, w] of [[-50, -28, -2.55, 30, 11], [50, -28, -.59, 30, 11], [-41, -40, -2.3, 34, 12], [41, -40, -.84, 34, 12], [-27, -46, -2.02, 36, 12.5], [27, -46, -1.12, 36, 12.5], [-10, -48, -1.7, 38, 13], [11, -48, -1.44, 38, 13]]) { g.save(); g.translate(x, y); tuft(g, a, -10, l, w, Q); g.restore(); } });
    const ear = part(48, 48, 24, 36, g => { blob(g, [[-15, 2], [-17, -14], [-7, -27], [8, -27], [17, -13], [14, 2]]); soft(g, F, [-17, -28, 34, 30], { seed: 33 }); blob(g, [[-8, 0], [-9, -11], [0, -19], [9, -11], [8, 0]]); g.fillStyle = 'rgba(255,170,170,.7)'; g.fill(); });
    const head = part(144, 122, 72, 104, g => { blob(g, [[-16, -78], [0, -72], [16, -78], [44, -80], [60, -54], [54, -22], [28, -2], [0, 4], [-28, -2], [-54, -22], [-60, -54], [-44, -80]]); soft(g, F, [-60, -80, 120, 84], { seed: 34 }); g.fillStyle = 'rgba(255,255,255,.65)'; ell(g, 0, -20, 25, 18); g.fill(); cheeks(g, 0, -24, 40, 17); ell(g, 0, -34, 9.5, 7.5); g.fillStyle = '#5a2f46'; g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, -3, -36.6, 3, 2); g.fill(); });
    const body = part(130, 112, 65, 104, g => { blob(g, [[0, -96], [34, -84], [52, -48], [48, -16], [26, 0], [-26, 0], [-48, -16], [-52, -48], [-34, -84]]); soft(g, F, [-52, -96, 104, 96], { seed: 35 }); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, 0, -40, 31, 32); g.fill(); blob(g, [[-30, -84], [0, -74], [30, -84], [26, -70], [0, -59], [-26, -70]]); soft(g, '#8f7ad6', [-30, -84, 60, 25], { fur: 0, line: 1.8 }); });
    const foot = part(60, 34, 30, 28, g => { blob(g, [[-21, -5], [-15, -18], [6, -20], [21, -11], [18, 1], [-13, 2]]); soft(g, F, [-21, -20, 42, 22], { seed: 36 }); });
    const arm = part(42, 68, 20, 12, g => { blob(g, [[-10, -4], [6, -8], [14, 6], [12, 30], [5, 45], [-8, 45], [-14, 30], [-15, 10]]); soft(g, F, [-15, -8, 29, 53], { seed: 37 }); });
    // トライアングル：つまむひもの上が (0,0)。右下の角が開いている
    const tri = part(80, 88, 40, 6, g => { g.strokeStyle = '#8f7ad6'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(-3, 14); g.moveTo(0, 0); g.lineTo(3, 14); g.stroke(); const path = () => { g.beginPath(); g.moveTo(20, 66); g.lineTo(-23, 66); g.quadraticCurveTo(-31, 66, -27, 58); g.lineTo(-4, 17); g.quadraticCurveTo(0, 11, 4, 17); g.lineTo(28, 59); }; for (const [c, w] of [['#6a5c86', 10.5], ['#c9d2e6', 7], ['#f4f8ff', 2.6]]) { path(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); } });
    const stick = part(24, 72, 12, 62, g => { g.strokeStyle = '#6a5c86'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -48); g.stroke(); g.strokeStyle = '#d8e0f0'; g.lineWidth = 3.8; g.stroke(); ell(g, 0, -50, 6.5); soft(g, '#c39cf5', [-6, -56, 13, 13], { fur: 0, line: 1.6 }); });
    const bell = part(34, 36, 17, 7, g => { g.strokeStyle = '#b5762a'; g.lineWidth = 2.6; ell(g, 0, 0, 3.4); g.stroke(); ell(g, 0, 13, 11.5); soft(g, '#ffc93e', [-12, 2, 24, 24], { fur: 0, line: 2 }); g.strokeStyle = '#a9682a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-9, 15); g.quadraticCurveTo(0, 18.5, 9, 15); g.stroke(); g.fillStyle = '#7a4630'; ell(g, 0, 19.5, 2.6); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, -4, 8, 3, 2.2, -.5); g.fill(); });
    const spark = part(76, 76, 38, 38, g => { U.star(g, 0, 0, 34, .16, 4); g.fillStyle = 'rgba(255,255,255,.95)'; g.fill(); U.star(g, 0, 0, 18, .3, 4, -Math.PI / 4); g.fill(); });
    return { back, mid, fringe, ear, head, body, foot, arm, tri, stick, bell, spark, bells: [[-2.62, 98], [-2.12, 104], [-1.36, 106], [-.86, 103], [-.4, 98]] };
  },
  // 背中のとげと鈴。原点は首
  brush(g, P, s, { put }, w, w2) {
    put(g, P.back, 0, -28, w2, 1 + s.hit * .015); for (let i = 0; i < P.bells.length; i++) { const q = P.bells[i], a = q[0] + w2; put(g, P.bell, Math.cos(a) * q[1], -28 + Math.sin(a) * q[1] * .98 - 6, Math.sin(s.t * 15 + i * 1.7) * .4 * Math.max(s.hit, s.lift * .7) + w * 1.5); }
    put(g, P.mid, 0, -28, w * .6);
  },
  face(g, P, s, { put, eyes, mouth, clamp }, w) { g.save(); g.rotate(w); put(g, P.fringe, 0, -28); put(g, P.ear, -47, -66, -.5 - w); put(g, P.ear, 47, -66, .5 - w, -1, 1); put(g, P.head); eyes(g, 0, -47, 26, 10.5, s); mouth(g, 0, -20, 6.5, clamp(s.hit * .9 * (s.solo || s.happy))); g.restore(); },
  draw(g, P, s, k) {
    const { put, clamp, lerp } = k, b = Math.abs(Math.sin(s.beat * Math.PI)), sw = Math.sin(s.beat * Math.PI), sq = 1 + b * .03 - s.hit * .02, L = s.lift, run = Math.sin(s.t * 17) * L, ny = -78 * sq - b * 5, h = clamp(s.hit);
    g.save(); g.translate(0, ny); this.brush(g, P, s, k, sw * .05, sw * .03 + Math.sin(s.beat * Math.PI - .8) * .035); g.restore();
    put(g, P.foot, -24, L * 6 - run * 6, run * .5, -1, 1); put(g, P.foot, 24, L * 6 + run * 6, run * .5); put(g, P.body, 0, -8, 0, 1 / sq, sq);
    g.save(); g.translate(0, ny); this.face(g, P, s, k, sw * .05); g.restore();
    // 右手（画面の左）の棒が、ぶらさげたトライアングルをたたく
    const up = -b * 3, ra = -2.15 + sw * .05 + run * .25, tx = 38 - Math.sin(ra) * 43, ty = -66 + up + Math.cos(ra) * 43; put(g, P.arm, 38, -66 + up, ra, -1, 1);
    const swing = Math.sin(s.t * 21) * h * .2 + sw * .05 + run * .15; put(g, P.tri, tx, ty, swing);
    const go = clamp(h * 1.5), la = lerp(-.35 - b * .08, -1.12, go) - run * .3, bx = -38 - Math.sin(la) * 42, by = -66 + up + Math.cos(la) * 42; put(g, P.stick, bx, by, lerp(.55, 1.35, go) + run * .2); put(g, P.arm, -38, -66 + up, la);
    if (h > .04) { const mx = tx - Math.sin(swing) * 46, my = ty + Math.cos(swing) * 46, r = 60 + h * 14; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = h * .75; g.drawImage(U.glow('#d0a6ff'), mx - r, my - r, r * 2, r * 2); g.restore(); g.save(); g.globalAlpha = Math.min(1, h * 1.6); put(g, P.spark, mx + 15, my - 18, (1 - h) * .9, .35 + h * .65); g.restore(); }
  },
  peek(g, P, s, k) { const w = Math.sin(s.t * 5) * .05; g.save(); g.translate(0, 8); this.brush(g, P, s, k, w, -w); this.face(g, P, s, k, w); g.restore(); }
});
