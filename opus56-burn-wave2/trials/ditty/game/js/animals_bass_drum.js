'use strict';
// くま（コントラバス）と、たぬき（腹つづみ）。描き方の約束は puppet.js の手本（うさぎ）に合わせる

// ==== くま（コントラバス）====
Animals.def('bass', {
  name: 'くま', color: '#ffb060', size: 1.2, h: 236, // h は size を掛ける前の高さ
  bake({ part, soft, blob, ell, col, shade, cheeks }) {
    const F = '#a56a43', C = '#f4d9ac', L = 1.9, W = '#e39444', D = '#5c3a42';
    const ear = part(60, 60, 30, 46, g => { ell(g, 0, -20, 22, 21); soft(g, F, [-22, -41, 44, 42], { seed: 11, line: L }); ell(g, 1, -17, 12, 11.5); g.fillStyle = col('#e9a878', .85); g.fill(); });
    const head = part(164, 128, 82, 114, g => { blob(g, [[0, -107], [38, -100], [64, -74], [71, -40], [50, -8], [0, 2], [-50, -8], [-71, -40], [-64, -74], [-38, -100]]); soft(g, F, [-71, -107, 142, 109], { seed: 12, line: L }); cheeks(g, 0, -30, 46, 17, .6); g.fillStyle = col(C, .96); blob(g, [[0, -47], [21, -41], [32, -24], [22, -7], [0, -2], [-22, -7], [-32, -24], [-21, -41]]); g.fill(); blob(g, [[-10, -42], [0, -45], [10, -42], [7, -33], [0, -29], [-7, -33]]); g.fillStyle = D; g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, -3.5, -40.5, 3.4, 1.7, -.2); g.fill(); });
    const body = part(160, 136, 80, 124, g => { blob(g, [[0, -114], [38, -102], [62, -62], [63, -24], [36, 0], [-36, 0], [-63, -24], [-62, -62], [-38, -102]]); soft(g, F, [-63, -114, 126, 114], { seed: 13, line: L }); g.fillStyle = col('#dfa873', .62); ell(g, 0, -44, 38, 37); g.fill(); });
    const tie = part(64, 40, 32, 20, g => { for (const k of [-1, 1]) { blob(g, [[k * 3, -4], [k * 23, -14], [k * 27, 0], [k * 23, 13], [k * 3, 4]]); soft(g, '#ff9c4a', [-27, -14, 54, 27], { fur: 0, line: 1.5 }); } blob(g, [[-6, -6], [6, -6], [7, 6], [-7, 6]]); soft(g, '#ffb765', [-7, -6, 14, 12], { fur: 0, line: 1.4 }); });
    const foot = part(72, 42, 36, 34, g => { blob(g, [[-28, -6], [-20, -23], [6, -26], [27, -14], [25, 1], [-16, 2]]); soft(g, F, [-28, -26, 56, 28], { seed: 14, line: L }); g.fillStyle = col('#e9b98a', .8); ell(g, 7, -11, 11, 8); g.fill(); });
    // まっすぐな腕（棹を持つ手・ぶらんと下がる手）と、おなかの前を回って弦をはじく腕
    const arm = part(48, 104, 24, 16, g => { blob(g, [[-13, -6], [6, -11], [15, 4], [13, 40], [15, 66], [5, 80], [-9, 80], [-16, 66], [-13, 40], [-17, 12]]); soft(g, F, [-17, -11, 32, 91], { seed: 15, line: L }); g.strokeStyle = col(shade(F, -.5), .7); g.lineWidth = 2; for (const x of [-5, 3]) { g.beginPath(); g.moveTo(x, 78); g.lineTo(x + (x > 0 ? -.5 : .5), 70); g.stroke(); } });
    const grip = part(44, 40, 22, 20, g => { blob(g, [[-15, -9], [-2, -14], [12, -10], [15, 0], [12, 10], [-2, 14], [-15, 9], [-17, 0]]); soft(g, F, [-17, -14, 32, 28], { seed: 17, line: L }); g.strokeStyle = col(shade(F, -.5), .75); g.lineWidth = 2; for (const y of [-4.5, 4]) { g.beginPath(); g.moveTo(13, y); g.lineTo(3, y); g.stroke(); } });
    const pluck = part(134, 74, 22, 22, g => { blob(g, [[-13, -4], [2, -13], [24, -2], [50, 11], [76, 8], [94, 1], [105, 11], [102, 26], [84, 33], [56, 37], [26, 31], [-4, 16]]); soft(g, F, [-13, -13, 118, 50], { seed: 16, line: L }); g.strokeStyle = col(shade(F, -.5), .7); g.lineWidth = 2; for (const y of [11, 19]) { g.beginPath(); g.moveTo(103, y); g.lineTo(94, y + .5); g.stroke(); } });
    // コントラバス：床につく棒の先が (0,0)
    const bass = part(116, 262, 58, 252, g => {
      g.strokeStyle = col(D); g.lineWidth = 4; g.beginPath(); g.moveTo(0, -14); g.lineTo(0, 0); g.stroke();
      blob(g, [[-6, -128], [6, -128], [5, -212], [-5, -212]]); soft(g, '#b8683a', [-6, -212, 12, 84], { fur: 0, line: 1.6 });
      for (const [k, y] of [[-1, -217], [1, -217], [-1, -226], [1, -226]]) { g.strokeStyle = col(D); g.lineWidth = 3; g.beginPath(); g.moveTo(k * 4, y); g.lineTo(k * 12, y - 1); g.stroke(); g.fillStyle = col(D); ell(g, k * 13, y - 1, 3.4, 2.8); g.fill(); }
      blob(g, [[-6, -208], [6, -208], [6, -228], [9, -238], [0, -247], [-9, -238], [-6, -228]]); soft(g, '#c67a40', [-9, -247, 18, 39], { fur: 0, line: 1.6 }); g.strokeStyle = col(D, .8); g.lineWidth = 1.8; g.beginPath(); g.arc(0, -237.5, 4, -.4, 4.4); g.stroke();
      const hull = [[0, -10], [27, -13], [45, -34], [42, -60], [27, -76], [26, -90], [35, -104], [31, -124], [11, -133], [-11, -133], [-31, -124], [-35, -104], [-26, -90], [-27, -76], [-42, -60], [-45, -34], [-27, -13]]; blob(g, hull); soft(g, W, [-45, -133, 90, 123], { fur: 0, line: L });
      g.save(); blob(g, hull); g.clip(); g.lineWidth = 1.2; for (let i = -5; i <= 5; i++) { g.strokeStyle = col(i % 2 ? shade(W, -.3) : shade(W, .5), .22); g.beginPath(); g.moveTo(i * 9, -4); g.bezierCurveTo(i * 9 + 4, -50, i * 7 - 4, -90, i * 7, -136); g.stroke(); } g.fillStyle = 'rgba(255,246,214,.28)'; ell(g, -24, -108, 7, 15, .2); g.fill(); ell(g, -31, -42, 8, 18, .1); g.fill(); g.restore();
      for (const k of [-1, 1]) { g.strokeStyle = col(D, .9); g.lineWidth = 2.6; g.beginPath(); g.moveTo(k * 17, -80); g.bezierCurveTo(k * 11, -72, k * 27, -58, k * 20, -50); g.stroke(); g.fillStyle = col(D, .9); ell(g, k * 18.6, -79, 2.6); g.fill(); ell(g, k * 19, -51, 2.6); g.fill(); }
      blob(g, [[-5.5, -206], [5.5, -206], [8, -90], [-8, -90]]); soft(g, D, [-8, -206, 16, 116], { fur: 0, line: 1 });
      blob(g, [[-8, -44], [8, -44], [5, -17], [-5, -17]]); soft(g, D, [-8, -44, 16, 27], { fur: 0, line: 1 });
      g.beginPath(); g.roundRect(-14, -62, 28, 6, 2.5); soft(g, C, [-14, -62, 28, 6], { fur: 0, line: 1.3 });
    });
    return { ear, head, body, tie, foot, arm, grip, pluck, bass };
  },
  draw(g, P, s, { put, eyes, mouth, clamp, lerp, ell, col }) {
    const b = Math.abs(Math.sin(s.beat * Math.PI)), w = Math.sin(s.beat * Math.PI), sq = 1 + b * .022 - s.hit * .02, up = s.lift, hang = Math.sin(s.t * 7 - .8) * .22 * up;
    g.save(); g.translate(-20 * (1 - up), 0);
    for (const k of [-1, 1]) put(g, P.foot, k * 33, 7 * up, k * .42 * up + hang, k, 1);
    put(g, P.body, 0, -8, 0, 1 / sq, sq);
    const hy = -112 * sq - b * 5; g.save(); g.translate(0, hy); g.rotate(w * .045 - s.hit * .03 * (1 - up)); const fl = w * .04 + s.hit * .08 + up * .12;
    put(g, P.ear, -48, -76, -.42 - fl); put(g, P.ear, 48, -76, .42 + fl, -1, 1); put(g, P.head); eyes(g, 0, -58, 29, 9.4, s, '#2f1a30'); mouth(g, 0, -21, 7.5, clamp((.3 + s.hit * .6) * Math.max(s.solo, s.happy))); g.restore();
    put(g, P.tie, 0, -103 * sq - b * 3, w * .06);
    if (up) { for (const k of [-1, 1]) put(g, P.arm, k * 50, -98, -k * .3 + hang * 1.2, k * .96, .82); g.restore(); return; }
    // コントラバス。低い音ほど棹の上のほうをおさえる
    const r = .1 + w * .018, c = Math.cos(r), n = Math.sin(r), bx = 62, by = 8, h = s.hit, mid = clamp((s.m - 40) / 17), hold = lerp(-192, -146, mid) + b * 2;
    // 棹を持つ腕は楽器のうしろを通り、手だけが前に出る
    const sx = 46, sy = -98, dx = bx - n * hold - 6 - sx, dy = by + c * hold - sy; put(g, P.arm, sx, sy, Math.atan2(-dx, dy), 1, Math.hypot(dx, dy) / 74);
    g.save(); g.translate(bx, by); g.rotate(r); put(g, P.bass);
    const on = Math.min(3, mid * 4 | 0), a = h * 10; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const x0 = (i - 1.5) * 2.5, x1 = (i - 1.5) * 5, me = i === on && a > .3; g.strokeStyle = me ? '#fffbe6' : 'rgba(255,238,200,.85)'; g.lineWidth = me ? 2.2 : 1.2; if (me) { g.fillStyle = col('#ffe0a0', .3 + h * .4); g.beginPath(); g.moveTo(x0, hold); g.quadraticCurveTo((x0 + x1) / 2 - a * 2, -108, x1, -60); g.quadraticCurveTo((x0 + x1) / 2 + a * 2, -108, x0, hold); g.fill(); } g.beginPath(); g.moveTo(x0, -205); g.lineTo(x0, hold); g.quadraticCurveTo((x0 + x1) / 2 + (me ? Math.sin(s.t * 70) * a * 1.8 : 0), -108, x1, -60); g.lineTo(x1 * .7, -42); g.stroke(); }
    put(g, P.grip, 1, hold, -.12 - h * .08);
    // 胴から低い音がひろがる
    if (h > .08) { g.strokeStyle = col('#ffc684', h * .75); g.lineWidth = 3.4; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(2, -48, 50 + (1 - h) * 22 + i * 13, -.42, .42); g.stroke(); } }
    g.restore();
    put(g, P.pluck, -45 - h * 5, -92 - b * 2, .06 + h * .13);
    g.restore();
  },
  peek(g, P, s, { put, eyes, mouth }) { const w = Math.sin(s.t * 5) * .07; put(g, P.ear, -48, -68, -.42 - w); put(g, P.ear, 48, -68, .42 + w, -1, 1); put(g, P.head, 0, 8); eyes(g, 0, -50, 29, 9.4, s, '#2f1a30'); mouth(g, 0, -13, 7.5, 0); }
});

// ==== たぬき（腹つづみ）====
Animals.def('drum', {
  name: 'たぬき', color: '#ffd45e', size: 1.05, h: 226,
  bake({ part, soft, blob, ell, col, shade, cheeks }) {
    const F = '#c0935f', K = '#6e4c40', C = '#fbeacb';
    const ear = part(48, 50, 24, 40, g => { blob(g, [[-17, 4], [-19, -13], [-11, -27], [4, -29], [17, -17], [17, 4]]); soft(g, K, [-19, -29, 36, 33], { seed: 21 }); blob(g, [[-9, 2], [-10, -11], [-3, -18], [6, -16], [10, 2]]); g.fillStyle = col('#eebf92', .9); g.fill(); });
    const head = part(172, 124, 86, 110, g => {
      blob(g, [[0, -102], [34, -96], [59, -76], [70, -50], [74, -30], [58, -9], [30, 0], [0, 2], [-30, 0], [-58, -9], [-74, -30], [-70, -50], [-59, -76], [-34, -96]]); soft(g, F, [-74, -102, 148, 104], { seed: 22 });
      // ほおから口もとはクリーム色。目のまわりの濃い模様は左右に分かれた、たれ目の形
      blob(g, [[0, -46], [18, -38], [40, -29], [62, -25], [49, -9], [26, -2], [0, 0], [-26, -2], [-49, -9], [-62, -25], [-40, -29], [-18, -38]]); g.fillStyle = col(C, .92); g.fill();
      for (const k of [-1, 1]) { blob(g, [[k * 13, -57], [k * 24, -68], [k * 39, -62], [k * 53, -44], [k * 60, -26], [k * 48, -19], [k * 32, -29], [k * 17, -42]]); g.fillStyle = col('#7a5645', .95); g.fill(); }
      cheeks(g, 0, -18, 38, 15, .6); ell(g, 0, -36, 8.5, 6.5); g.fillStyle = '#4b2c3a'; g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -2.6, -38.4, 2.8, 1.5, -.2); g.fill();
    });
    const leaf = part(72, 50, 34, 40, g => { g.strokeStyle = '#5f7a35'; g.lineWidth = 3.6; g.beginPath(); g.moveTo(-18, -8); g.quadraticCurveTo(-27, -13, -29, -22); g.stroke(); blob(g, [[-22, -6], [-10, -22], [10, -26], [32, -13], [12, -3], [-8, 0]]); soft(g, '#7fc455', [-22, -26, 54, 26], { fur: 0, line: 1.8 }); g.strokeStyle = 'rgba(70,110,50,.7)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-19, -7); g.quadraticCurveTo(4, -16, 26, -13.5); g.stroke(); for (const [x, y, u, v] of [[-6, -11, 0, -19], [6, -14, 13, -20], [-2, -12, 6, -5], [10, -14, 17, -8]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); } });
    const body = part(156, 126, 78, 114, g => { blob(g, [[0, -106], [34, -97], [62, -64], [70, -30], [43, 0], [-43, 0], [-70, -30], [-62, -64], [-34, -97]]); soft(g, F, [-70, -106, 140, 106], { seed: 23 }); });
    // おなかは別の1枚（中心が 0,0）。ぷるんとゆらすため
    const belly = part(126, 112, 63, 56, g => { blob(g, [[0, -47], [33, -37], [55, -6], [52, 24], [23, 44], [-23, 44], [-52, 24], [-55, -6], [-33, -37]]); soft(g, C, [-56, -47, 112, 91], { seed: 24, fur: .7, line: 1.5 }); g.strokeStyle = col('#c08a62', .8); g.lineWidth = 2.6; g.beginPath(); g.arc(0, 21, 3.4, .3, Math.PI - .3); g.stroke(); });
    const tail = part(96, 70, 14, 50, g => { const hull = [[-6, -4], [16, -26], [46, -38], [70, -26], [72, -4], [48, 11], [16, 12]]; blob(g, hull); soft(g, F, [-6, -38, 78, 50], { seed: 25, comb: .3 }); g.save(); blob(g, hull); g.clip(); blob(g, [[54, -46], [90, -46], [90, 22], [56, 18], [49, 6], [56, -5], [47, -16], [55, -28]]); g.fillStyle = col(K, .85); g.fill(); g.restore(); });
    const foot = part(64, 38, 32, 31, g => { blob(g, [[-25, -5], [-18, -21], [6, -23], [25, -12], [22, 1], [-15, 2]]); soft(g, K, [-25, -23, 50, 25], { seed: 26 }); });
    const arm = part(46, 80, 22, 14, g => { blob(g, [[-11, -5], [5, -9], [14, 4], [13, 32], [15, 46], [6, 57], [-8, 57], [-16, 46], [-13, 32], [-15, 10]]); soft(g, K, [-16, -9, 31, 66], { seed: 27 }); g.strokeStyle = col(shade(K, .45), .7); g.lineWidth = 2; for (const x of [-5, 3]) { g.beginPath(); g.moveTo(x, 55); g.lineTo(x, 48); g.stroke(); } });
    return { ear, head, leaf, body, belly, tail, foot, arm };
  },
  draw(g, P, s, { put, eyes, mouth, clamp, lerp, ell, col }) {
    const b = Math.abs(Math.sin(s.beat * Math.PI)), w = Math.sin(s.beat * Math.PI), h = s.hit, up = s.lift, hi = clamp(s.m), sq = 1 + b * .025 - h * .02, hang = Math.sin(s.t * 7 - .8) * .24 * up;
    put(g, P.tail, 50, -28, -.12 + w * .1 + up * .5 + hang); for (const k of [-1, 1]) put(g, P.foot, k * 31, 7 * up, k * .42 * up + hang, k, 1);
    put(g, P.body, 0, -8, 0, 1 / sq, sq);
    // おなか：たたいた直後につぶれて、横・縦と交互にぷるぷるもどる
    const j = Math.cos((1 - h) * 15) * h * (.13 - hi * .05), px = s.side * lerp(9, 17, hi), py = lerp(-44, -66, hi); put(g, P.belly, 0, -52 - b * 2, 0, 1 + j, 1 - j);
    if (h > .05 && !up) for (let i = 0; i < 2; i++) { const q = (1 - h) * lerp(64, 40, hi) + 18 + i * 15; g.strokeStyle = col('#ffcf4a', h * (.95 - i * .35)); g.lineWidth = 4.2 - i; ell(g, px, py, q, q * .9); g.stroke(); }
    const hy = -103 * sq - b * 5; g.save(); g.translate(0, hy); g.rotate(-w * .055); const fl = b * .05 + h * .1 + up * .15;
    put(g, P.ear, -43, -78, -.34 - fl); put(g, P.ear, 43, -78, .34 + fl, -1, 1); put(g, P.head); eyes(g, 0, -51, 28, 9.8, s, s.happy > .5 || s.blink > .6 ? '#ffe9c4' : '#24122a'); mouth(g, 0, -25, 7, clamp((.3 + h * .6) * Math.max(s.solo, s.happy)));
    put(g, P.leaf, 0, -93 - h * 9 * (1 - up), -.1 + w * .09 + h * .12); g.restore();
    for (const k of [-1, 1]) {
      if (up) { put(g, P.arm, k * 46, -92, -k * .35 + hang * 1.2, k, 1); continue; }
      const mine = s.side === k, e = mine ? clamp(h * 1.5) : 0, tx = lerp(k * (72 + b * 5), px + k * 5, e), ty = lerp(-56 - b * 9, py + 2, e), dx = tx - k * 44, dy = ty + 92; put(g, P.arm, k * 44, -92, Math.atan2(-dx, dy), k, lerp(1, Math.max(.75, Math.hypot(dx, dy) / 46), e));
    }
  },
  peek(g, P, s, { put, eyes, mouth }) { const w = Math.sin(s.t * 5) * .08; put(g, P.ear, -43, -70, -.34 - w); put(g, P.ear, 43, -70, .34 + w, -1, 1); put(g, P.head, 0, 8); eyes(g, 0, -43, 28, 9.8, s, s.happy > .5 || s.blink > .6 ? '#ffe9c4' : '#24122a'); mouth(g, 0, -17, 7, 0); put(g, P.leaf, 0, -85, -.1 + w); }
});
