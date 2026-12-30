'use strict';
// ==== りす（どんぐりのマラカス）====
Animals.def('shake', {
  name: 'りす', color: '#ff8f5a', size: .82, h: 228,
  bake({ part, soft, blob, ell, col, shade, cheeks, rng, lerp }) {
    const F = '#dd8248', C = '#fff0da', D = '#a8562e';
    // しっぽ：付け根(0,0)から右へふくらんで立ちあがり、上で外へくるんと巻く。芯の線に太さを付けて作る
    const N = 64, spine = []; for (let i = 0; i <= N; i++) {
      const u = i / N; let x, y, w;
      if (u < .45) { const t = u / .45, q = 1 - t; x = 3 * q * q * t * 92 + 3 * q * t * t * 14 + t * t * t * 22; y = 3 * q * q * t * 6 + 3 * q * t * t * -110 + t * t * t * -204; w = lerp(13, 33, Math.sin(t * Math.PI * .6)); }
      else { const t = (u - .45) / .55, a = Math.PI + t * Math.PI * 1.8, r = lerp(43, 11, t ** .9); x = 65 + Math.cos(a) * r; y = -204 + Math.sin(a) * r; w = lerp(32, 15, t ** 1.1); }
      spine.push([x, y, w]);
    }
    const dir = i => { const a = spine[Math.max(0, i - 1)], b = spine[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    const side = (i, k) => { const d = dir(i), p = spine[i]; return [p[0] - d[1] * p[2] * k, p[1] + d[0] * p[2] * k]; };
    const strip = (g, a, b, tip) => { g.beginPath(); for (let i = a; i <= b; i++) g.lineTo(...side(i, 1)); if (tip) { const d = dir(b), p = spine[b], t = Math.atan2(d[1], d[0]); g.arc(p[0], p[1], p[2], t + Math.PI / 2, t - Math.PI / 2, true); } for (let i = b; i >= a; i--) g.lineTo(...side(i, -1)); g.closePath(); };
    const tail = part(186, 304, 32, 286, g => {
      strip(g, 0, N, 1); soft(g, F, [-10, -280, 146, 288], { fur: 0 });
      g.save(); strip(g, 0, N, 1); g.clip(); const r = rng(8);
      for (let i = 0; i < 760; i++) { const k = r() * N | 0, p = spine[k], d = dir(k), v = (r() * 2 - 1) * p[2], l = 5 + r() * 8, x = p[0] - d[1] * v, y = p[1] + d[0] * v, o = v / p[2] * .5; g.strokeStyle = col(shade(F, r() < .55 ? .4 : -.26), .22 + r() * .2); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (d[0] - d[1] * o) * l, y + (d[1] + d[0] * o) * l); g.stroke(); }
      g.restore();
      // 巻いた先は、うすいクリーム色。重なりの線を引きなおして、うずまきに見せる
      g.save(); strip(g, 0, N, 1); g.clip(); g.beginPath(); for (let i = N; i >= 50; i--) g.lineTo(...side(i, -1.1)); { const p = spine[48], d = dir(48); for (let j = 0; j <= 8; j++) { const v = (j / 4 - 1) * 1.1 * p[2], o = j % 2 ? -13 : 7; g.lineTo(p[0] - d[1] * v + d[0] * o, p[1] + d[0] * v + d[1] * o); } } for (let i = 50; i <= N; i++) g.lineTo(...side(i, 1.1)); { const p = spine[N], d = dir(N), t = Math.atan2(d[1], d[0]); g.arc(p[0], p[1], p[2] * 1.1, t + Math.PI / 2, t - Math.PI / 2, true); } g.closePath(); soft(g, '#ffe2b8', [36, -238, 66, 66], { fur: .4, line: 0, seed: 9 }); g.restore();
      g.strokeStyle = col(shade(F, -.5), .85); g.lineWidth = 2.8; g.beginPath(); for (let i = 36; i <= N; i++) g.lineTo(...side(i, -1)); const d = dir(N), p = spine[N], t = Math.atan2(d[1], d[0]); g.arc(p[0], p[1], p[2], t - Math.PI / 2, t + Math.PI * .3); g.stroke();
    });
    const ear = part(48, 72, 24, 62, g => { g.strokeStyle = D; g.lineWidth = 3.4; for (const x of [-7, -1, 5]) { g.beginPath(); g.moveTo(x * .4, -36); g.quadraticCurveTo(x * .6, -46, x, -55 + Math.abs(x + 1) * .8); g.stroke(); } blob(g, [[-14, 4], [-17, -14], [-12, -33], [0, -42], [11, -33], [16, -14], [13, 4]]); soft(g, F, [-17, -42, 33, 46], { seed: 3 }); blob(g, [[-7, -2], [-9, -15], [-5, -28], [0, -32], [6, -27], [9, -15], [7, -2]]); g.fillStyle = col('#ffb79a', .85); g.fill(); });
    const head = part(146, 122, 73, 106, g => {
      blob(g, [[0, -98], [36, -91], [57, -62], [63, -32], [40, -5], [0, 2], [-40, -5], [-63, -32], [-57, -62], [-36, -91]]); soft(g, F, [-63, -98, 126, 100], { seed: 4 });
      // 白いほおと、おでこの筋
      g.save(); blob(g, [[0, -98], [36, -91], [57, -62], [63, -32], [40, -5], [0, 2], [-40, -5], [-63, -32], [-57, -62], [-36, -91]]); g.clip();
      for (const k of [-1, 1]) { g.fillStyle = col(C, .95); ell(g, k * 15, -17, 20, 16, k * -.15); g.fill(); } ell(g, 0, -29, 13, 11); g.fill();
      for (const x of [-11, 0, 11]) { g.strokeStyle = col(D, .5); g.lineWidth = 5; g.beginPath(); g.moveTo(x, -99); g.quadraticCurveTo(x * .95, -88, x * .75, -80 + Math.abs(x) * .3); g.stroke(); } g.restore();
      cheeks(g, 0, -25, 43, 16, .55); blob(g, [[-6.5, -39], [0, -42], [6.5, -39], [0, -32]]); g.fillStyle = '#8a4038'; g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, -2, -39, 1.8, 1.2); g.fill();
      g.beginPath(); g.roundRect(-4.2, -26, 8.4, 9.5, 3); g.fillStyle = '#fffdf6'; g.fill(); g.strokeStyle = 'rgba(90,47,66,.75)'; g.lineWidth = 1.5; g.stroke(); // 小さな前歯
    });
    const body = part(120, 110, 60, 102, g => {
      blob(g, [[0, -96], [28, -84], [44, -48], [43, -15], [24, 0], [-24, 0], [-43, -15], [-44, -48], [-28, -84]]); soft(g, F, [-44, -96, 88, 96], { seed: 5 }); g.fillStyle = col(C, .92); ell(g, 0, -38, 27, 34); g.fill();
      // 葉っぱ色のえりまき
      blob(g, [[-28, -86], [0, -77], [28, -86], [25, -72], [0, -62], [-25, -72]]); soft(g, '#5fae7c', [-28, -86, 56, 24], { fur: 0, line: 1.6 });
    });
    const foot = part(56, 34, 28, 28, g => { blob(g, [[-21, -5], [-15, -18], [6, -20], [21, -10], [19, 1], [-13, 2]]); soft(g, F, [-21, -20, 42, 22], { seed: 6 }); });
    const arm = part(40, 66, 19, 12, g => { blob(g, [[-9, -4], [6, -8], [12, 6], [11, 30], [5, 44], [-7, 44], [-12, 30], [-13, 10]]); soft(g, F, [-13, -8, 25, 52], { seed: 7 }); });
    // どんぐり：えだの持ち手の上に、かさ、実、とがった先
    const nut = part(66, 104, 33, 88, g => {
      g.strokeStyle = '#6d4430'; g.lineWidth = 9; g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -26); g.stroke(); g.strokeStyle = '#b27a48'; g.lineWidth = 5; g.stroke();
      blob(g, [[-21, -34], [-23, -52], [-13, -70], [0, -82], [13, -70], [23, -52], [21, -34], [0, -28]]); soft(g, '#f2bd62', [-23, -82, 46, 54], { fur: 0 });
      g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -10, -55, 3.6, 10, .22); g.fill();
      blob(g, [[-26, -38], [0, -42], [26, -38], [22, -24], [0, -15], [-22, -24]]); soft(g, '#8a5636', [-26, -42, 52, 27], { fur: 0 }); g.strokeStyle = 'rgba(255,226,180,.4)'; g.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.arc(i * 9.5, -33, 5, .25, Math.PI - .25); g.stroke(); if (i < 2) { g.beginPath(); g.arc(i * 9.5 + 4.7, -26, 4.4, .25, Math.PI - .25); g.stroke(); } }
    });
    return { tail, ear, head, body, foot, arm, nut };
  },
  draw(g, P, s, { put, eyes, mouth, clamp, lerp, ell }) {
    const ph = s.beat * Math.PI, b = Math.abs(Math.sin(ph)), sway = Math.sin(ph) * .06, sq = 1 + b * .03 - s.hit * .025, L = clamp(s.lift), E = L * L * (3 - 2 * L);
    // しっぽ：拍におくれてゆれ、先ほど大きく動く。持ち上げると、だらん
    g.save(); g.translate(lerp(14, 25, E), lerp(-14, -36, E)); g.rotate(lerp(Math.sin(ph - .9) * .07, 2.5 + Math.sin(s.t * 5 - .8) * .13, E)); g.transform(1, 0, Math.sin(ph - 1.3) * -.09 * (1 - E), lerp(1 + Math.abs(Math.sin(ph - .9)) * .035, 1.04, E), 0, 0); put(g, P.tail, 0, 0, 0, lerp(1, .8, E), lerp(1, .84, E)); g.restore();
    put(g, P.foot, -21, 0, .12 * E, -1, 1); put(g, P.foot, 21, 0, -.12 * E); put(g, P.body, 0, -7, 0, 1 / sq, sq);
    g.save(); g.translate(0, -91 * sq - b * 5); g.rotate(sway); const tw = Math.sin(ph - .6) * .07 + E * .3; put(g, P.ear, -33, -78, -.22 - tw); put(g, P.ear, 33, -78, .22 + tw, -1, 1); put(g, P.head); eyes(g, 0, -52, 25, 10.5, s); mouth(g, 0, -26, 6.5, clamp(s.hit * .9 * (s.solo || s.happy))); g.restore();
    // マラカス：鳴らした側の手を、しゅっと振りおろして戻す。もう片方は拍でゆれる
    for (const k of [-1, 1]) {
      const h = s.side === k ? s.hit : 0, wig = Math.sin(h * 11) * h * .22, a = lerp(-1.12 - b * .1 - h * .85, -.75, E) + wig * .4, n = lerp(.3 + b * .07 + h * .42, 2.5, E) + wig;
      g.save(); g.translate(k * 28, -72 * sq - b * 2); g.scale(k, 1); const hx = -Math.sin(a) * 39, hy = Math.cos(a) * 39; put(g, P.nut, hx, hy, n); put(g, P.arm, 0, 0, a);
      // 白い粒が、ぱらっと飛ぶ
      if (h > .08 && !s.lift) { const f = 1 - h, cx = hx + Math.sin(n) * 56, cy = hy - Math.cos(n) * 56; g.fillStyle = `rgba(255,252,240,${clamp(h * 1.6)})`; for (let i = 0; i < 6; i++) { const q = -2.5 + i * .55 + ((s.n * 7 + i * 5) % 9) * .04, r = 26 + f * (22 + (i * 5 + s.n * 3) % 4 * 7); ell(g, cx + Math.cos(q) * r, cy + Math.sin(q) * r + f * f * 16, 2.2 + (i * 3 + s.n) % 3 * .8); g.fill(); } }
      g.restore();
    }
  },
  peek(g, P, s, { put, eyes, mouth }) { const w = Math.sin(s.t * 5) * .08; put(g, P.ear, -33, -70, -.22 - w); put(g, P.ear, 33, -70, .22 + w, -1, 1); put(g, P.head, 0, 8); eyes(g, 0, -44, 25, 10.5, s); mouth(g, 0, -18, 6.5, 0); }
});

// ==== ふくろう（オカリナ）====
Animals.def('oca', {
  name: 'ふくろう', color: '#8fc8ff', size: .95, h: 214,
  bake({ part, soft, blob, ell, col, shade, cheeks }) {
    const F = '#8fa3c4', D = '#6d80a8', W = '#fff8ee', Y = '#ffc95a';
    const scal = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, .2, Math.PI - .2); g.stroke(); };
    const horn = part(48, 52, 24, 42, g => { for (const [x, l, a] of [[7, 17, .5], [1, 23, .12], [-6, 28, -.3]]) { g.save(); g.translate(x, 2); g.rotate(a); blob(g, [[-7, 0], [-7, -l * .5], [0, -l], [7, -l * .5], [7, 0]]); soft(g, D, [-7, -l, 14, l], { seed: 3, fur: .8, line: 1.8 }); g.restore(); } });
    const head = part(158, 128, 79, 114, g => {
      blob(g, [[0, -104], [42, -97], [66, -64], [64, -28], [38, -3], [0, 3], [-38, -3], [-64, -28], [-66, -64], [-42, -97]]); soft(g, F, [-66, -104, 132, 107], { seed: 4 });
      g.strokeStyle = col(shade(F, .45), .7); g.lineWidth = 2; for (const [x, y] of [[0, -96], [-11, -91], [11, -91]]) scal(g, x, y, 4.5);
      // ハート形の白い面
      blob(g, [[0, -76], [17, -87], [41, -82], [53, -58], [45, -31], [24, -12], [0, -3], [-24, -12], [-45, -31], [-53, -58], [-41, -82], [-17, -87]]); soft(g, W, [-53, -87, 106, 84], { seed: 6, line: 1.3, fur: .6 });
      for (const k of [-1, 1]) { const q = g.createRadialGradient(k * 24, -50, 6, k * 24, -50, 25); q.addColorStop(0, 'rgba(160,190,235,.5)'); q.addColorStop(1, 'rgba(160,190,235,0)'); g.fillStyle = q; g.fillRect(k * 24 - 26, -76, 52, 52); }
      cheeks(g, 0, -27, 34, 14, .5);
    });
    const beak = part(30, 32, 15, 10, g => { blob(g, [[0, -7], [9, -2], [7, 9], [0, 16], [-7, 9], [-9, -2]]); soft(g, Y, [-9, -7, 18, 23], { fur: 0, line: 1.7 }); });
    const body = part(152, 128, 76, 118, g => {
      blob(g, [[0, -110], [38, -101], [66, -64], [64, -24], [36, 0], [-36, 0], [-64, -24], [-66, -64], [-38, -101]]); soft(g, F, [-66, -110, 132, 110], { seed: 5 });
      blob(g, [[0, -98], [28, -84], [41, -48], [32, -12], [0, -3], [-32, -12], [-41, -48], [-28, -84]]); g.fillStyle = col(W, .85); g.fill();
      g.strokeStyle = col('#a9b9d8', .85); g.lineWidth = 2.4; for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - (r & 1); i++) scal(g, (i - (3 - (r & 1)) / 2) * 16, -50 + r * 12, 6);
    });
    const foot = part(48, 30, 24, 16, g => { for (const x of [-10, 10, 0]) { ell(g, x, x ? 0 : 3, 7.5, 8.5); soft(g, Y, [x - 8, -8, 16, 18], { fur: 0, line: 1.6 }); } });
    // つばさ：先に3枚の羽。肩が (0,0)
    const wing = part(66, 96, 32, 16, g => {
      for (const [x, y, a] of [[13, 50, -.3], [-9, 56, .22], [2, 60, 0]]) { ell(g, x, y, 11, 19, a); soft(g, D, [x - 12, y - 19, 24, 38], { fur: 0, line: 1.8 }); }
      blob(g, [[-12, -5], [6, -10], [21, 6], [23, 32], [12, 52], [-9, 53], [-20, 34], [-21, 10]]); soft(g, F, [-21, -10, 44, 63], { seed: 7, line: 1.8 }); g.strokeStyle = col(shade(F, .45), .75); g.lineWidth = 2; for (const [x, y] of [[-8, 26], [8, 26], [0, 37]]) scal(g, x, y, 6);
    });
    // 水色の丸いオカリナ。吹き口が (0,0)、右の先から音が出る
    const pipe = part(100, 72, 44, 8, g => {
      g.beginPath(); g.roundRect(-7.5, -4, 15, 20, 5); soft(g, '#a9e4f6', [-8, -4, 16, 20], { fur: 0, line: 1.8 });
      blob(g, [[-35, 32], [-27, 15], [-2, 8], [22, 12], [42, 17], [46, 27], [29, 45], [0, 55], [-26, 49]]); soft(g, '#6cc9ee', [-35, 8, 81, 47], { fur: 0 });
      g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -15, 18, 8, 3.4, -.35); g.fill(); for (const [x, y, r] of [[-8, 28, 4], [6, 25, 4], [19, 26, 3.5], [0, 40, 3.4], [14, 39, 3.2]]) { g.fillStyle = '#2f6f9c'; ell(g, x, y, r); g.fill(); }
      g.fillStyle = '#2f6f9c'; ell(g, 43, 22, 2.8, 4.6, .1); g.fill();
    });
    return { horn, head, beak, body, foot, wing, pipe };
  },
  draw(g, P, s, { put, eyes, clamp, lerp, ell }) {
    const ph = s.beat * Math.PI, b = Math.abs(Math.sin(ph)), L = clamp(s.lift), E = L * L * (3 - 2 * L), play = clamp(Math.max(s.hit, s.sus * 2.5)) * (1 - E), puff = clamp(s.sus * 1.6) * (1 - E), sq = 1 + b * .022 - s.hit * .015;
    put(g, P.foot, -22, -4, .1); put(g, P.foot, 22, -4, -.1); put(g, P.body, 0, -8, 0, (1 + puff * .085) / sq, sq * (1 + puff * .02));
    const hy = -96 * sq - b * 4 - puff * 4, rot = Math.sin(ph) * .055 - puff * .03; g.save(); g.translate(0, hy); g.rotate(rot);
    const w = Math.sin(ph - .7) * .08 + E * .25; put(g, P.horn, -43, -86, -w); put(g, P.horn, 43, -86, w, -1, 1); put(g, P.head); eyes(g, 0, -50, 24, 14, s); put(g, P.beak, 0, -34); g.restore();
    // オカリナ：吹く時は、くちばしへ。持ち上げられると、首のひもでぶらさがる
    const ox = lerp(-Math.sin(rot) * -16, Math.sin(s.t * 6) * 4, E), oy = lerp(hy - 13 + (1 - play) * 6, hy + 12, E), or = lerp(-.05 + Math.sin(ph) * .05 - play * .05, Math.sin(s.t * 6) * .2, E);
    if (E > .01) { g.strokeStyle = `rgba(214,120,92,${E})`; g.lineWidth = 3; g.beginPath(); g.moveTo(-30, hy - 2); g.quadraticCurveTo(-14, hy + 12, ox, oy + 4); g.quadraticCurveTo(14, hy + 12, 30, hy - 2); g.stroke(); }
    put(g, P.pipe, ox, oy, or);
    for (const k of [-1, 1]) { const flap = -1.55 + Math.sin(s.t * 24) * .62, hold = .8 - b * .04 + Math.sin(s.t * 13 + k) * .05 * play - play * -.06; g.save(); g.translate(k * (53 + puff * 4), -80 * sq - puff * 2 + (1 - play) * 4 * (1 - E)); g.scale(k, 1); put(g, P.wing, 0, 0, lerp(hold, flap, E), lerp(.86, 1, E)); g.restore(); }
    // 先から、小さな音の輪
    if (s.sus > .02 && !s.lift) { const x0 = ox + 50, y0 = oy + 16; for (let i = 0; i < 3; i++) { const q = (s.t * 1.1 + i / 3) % 1, a = clamp(s.sus * 2) * Math.sin(q * Math.PI) * .95; g.strokeStyle = `rgba(222,244,255,${a})`; g.lineWidth = 3.4 - q * 1.4; ell(g, x0 + 4 + q * 40 + Math.sin(q * 5 + s.t) * 3, y0 - q * 60, 5.5 + q * 14, 3.2 + q * 7.5, .3); g.stroke(); } }
  },
  peek(g, P, s, { put, eyes }) { const w = Math.sin(s.t * 5) * .08; put(g, P.horn, -43, -78, -w); put(g, P.horn, 43, -78, w, -1, 1); put(g, P.head, 0, 8); eyes(g, 0, -42, 24, 14, s); put(g, P.beak, 0, -26); }
});
