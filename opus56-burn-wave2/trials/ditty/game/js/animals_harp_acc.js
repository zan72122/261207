'use strict';
// 動物の人形：しか（角のハープ）と、かえる（赤いアコーディオン）
{
  const { TAU } = U;
  // 太さの変わる枝（角・足）の形。p=[[x,y,太さの半分],...] をなめらかにつなぐ
  const branch = (g, p) => {
    const q = [], N = 7, at = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < N + (i === p.length - 2 ? 1 : 0); j++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)], t = j / N; q.push([0, 1, 2].map(k => at(a[k], b[k], c[k], d[k], t))); }
    const n = q.map((v, i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), e = q[q.length - 1], en = n[n.length - 1];
    g.beginPath(); q.forEach((v, i) => g.lineTo(v[0] + n[i][0] * v[2], v[1] + n[i][1] * v[2])); g.arc(e[0], e[1], Math.max(.1, e[2]), Math.atan2(en[1], en[0]), Math.atan2(en[1], en[0]) - Math.PI, true); for (let i = q.length - 1; i >= 0; i--) g.lineTo(q[i][0] - n[i][0] * q[i][2], q[i][1] - n[i][1] * q[i][2]); g.closePath();
  };
  // なめらかに追いかける値。時間が進んでいない・大きく飛んだ時は、すぐその値にする
  const follow = (P, k, to, t, sp) => { const d = t - P.t[k]; P.t[k] = t; return P.v[k] = d > 0 && d < .3 ? P.v[k] + (to - P.v[k]) * Math.min(1, d * sp) : to; };
  const memo = () => ({ t: {}, v: {} }), E = { blink: 0, happy: 0, look: 0 };

  // ==== しか（角のハープ）====
  // 弦の位置 [x, 上のはし, 下のはし]。角がハートの形に曲がり、その内がわに7本
  const STR = [[-48, -205, -121], [-32, -209, -106], [-16, -202, -92], [0, -186, -90], [16, -202, -92], [32, -209, -106], [48, -205, -121]], GOLD = '#ffe9a8';
  const strings = (g, P, s, { clamp }) => {
    const on = Math.round(clamp((s.m - 60) / 32) * 6), h = s.hit, ring = Math.max(h, s.sus * .5);
    for (let i = 0; i < 7; i++) {
      const [x, a, b] = STR[i], me = i === on ? ring : Math.abs(i - on) === 1 ? ring * .3 : 0, amp = me * 5 * Math.sin(s.t * 70 + i * 2), mid = (a + b) / 2; g.lineCap = 'round';
      if (me > .05) { g.strokeStyle = GOLD; g.globalAlpha = .4 * me; g.lineWidth = 9; g.beginPath(); g.moveTo(x, a); g.quadraticCurveTo(x, mid, x, b); g.stroke(); g.globalAlpha = .55; g.lineWidth = 2; g.beginPath(); g.moveTo(x, a); g.quadraticCurveTo(x - amp * 2, mid, x, b); g.stroke(); }
      g.globalAlpha = 1; g.strokeStyle = '#8a5a34'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, a); g.quadraticCurveTo(x + amp * 2, mid, x, b); g.stroke(); g.strokeStyle = me > .3 ? '#fffbe2' : '#ffd766'; g.lineWidth = 2.4; g.stroke();
    }
    if (ring > .05) { const [x, a, b] = STR[on], y = b + (a - b) * (1 - h), im = U.glow(GOLD); g.globalCompositeOperation = 'lighter'; g.globalAlpha = ring * .55; g.drawImage(im, x - 30, a - 14, 60, b - a + 28); g.globalAlpha = clamp(ring * 1.5); g.drawImage(im, x - 17, y - 17, 34, 34); g.drawImage(im, x - 10, y + 12, 20, 20); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  };
  const deerHead = (g, P, s, kit, still) => {
    const { put, eyes, mouth, clamp } = kit, w = Math.sin(s.beat * Math.PI - .6) * .07 + s.hit * .08;
    put(g, P.horn); strings(g, P, s, kit);
    put(g, P.ear, -41, -66, -1.12 - w + s.lift * .35); put(g, P.ear, 41, -66, 1.12 + w - s.lift * .35, -1, 1); put(g, P.head);
    // うっとり目をとじる：主役のとき、または4拍ごとに
    const c = follow(P.m, 'c', !still && !s.lift && s.happy < .5 && s.sus + s.hit > .2 && (s.solo || Math.floor(s.beat / 4) & 1) ? 1 : 0, s.t, 9);
    if (c > .55) { g.strokeStyle = '#33203a'; g.lineWidth = 3.8; g.lineCap = 'round'; for (const k of [-1, 1]) { g.beginPath(); g.arc(k * 26, -62, 10, .12 * Math.PI, .88 * Math.PI); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(k * 34, -56); g.lineTo(k * 39, -52.5); g.moveTo(k * 30, -53); g.lineTo(k * 33, -48.5); g.stroke(); g.lineWidth = 3.8; } }
    else { E.blink = Math.max(s.blink, c * 1.8); E.happy = s.happy; E.look = s.look; eyes(g, 0, -56, 26, 10.5, E); }
    mouth(g, 0, -15, 6.5, still ? 0 : clamp(s.hit * .8 * (s.solo || s.happy)));
  };
  Animals.def('harp', {
    name: 'しか', color: GOLD, size: 1, h: 338,
    bake({ part, soft, blob, ell, col, cheeks }) {
      const C = '#c07a48', W = '#fdeccd', B = '#e6bd80', H = '#6a4050', dots = (g, a) => { g.fillStyle = 'rgba(255,248,226,.92)'; for (const [x, y, r] of a) { ell(g, x, y, r, r * .92); g.fill(); } };
      const leaf = (g, x, y, r, c) => { g.save(); g.translate(x, y); g.rotate(r); blob(g, [[0, 0], [7, -8], [0, -21], [-7, -8]]); soft(g, c, [-7, -21, 14, 21], { fur: 0, line: 1.3 }); g.restore(); };
      const flower = (g, x, y, r, c) => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = r * (.78 + .24 * Math.cos(a * 5)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); soft(g, c, [x - r, y - r, r * 2, r * 2], { fur: 0, line: 1.3 }); g.fillStyle = '#ffe08a'; ell(g, x, y, r * .32); g.fill(); };
      const horn = part(210, 160, 105, 236, g => { for (const k of [-1, 1]) { g.save(); g.scale(k, 1);
        branch(g, [[60, -136, 6], [78, -146, 5], [90, -166, 2.6]]); soft(g, B, [54, -170, 40, 40], { fur: .5, line: 1.8 }); branch(g, [[66, -176, 6], [80, -190, 4.6], [84, -212, 2.4]]); soft(g, B, [60, -216, 30, 46], { fur: .5, line: 1.8 }); branch(g, [[44, -212, 5], [48, -222, 4], [46, -231, 2.2]]); soft(g, B, [38, -234, 16, 26], { fur: .4, line: 1.8 });
        branch(g, [[12, -84, 9.5], [32, -98, 9.5], [57, -126, 9], [70, -162, 8], [62, -199, 7], [38, -214, 6], [14, -207, 5], [2, -191, 3]]); soft(g, B, [8, -220, 72, 140], { fur: .7, seed: 3 }); g.restore(); }
        leaf(g, -5, -192, -1.1, '#8ccb6a'); leaf(g, 5, -192, 1.1, '#8ccb6a'); flower(g, 0, -194, 10, '#ff9db0'); leaf(g, 70, -166, 1.5, '#8ccb6a'); flower(g, 71, -160, 8.5, '#fff2d8'); leaf(g, -62, -132, -2, '#8ccb6a'); flower(g, -61, -130, 8.5, '#ffc46a'); });
      const ear = part(50, 76, 25, 68, g => { blob(g, [[-9, 3], [-17, -24], [-10, -50], [1, -62], [12, -48], [16, -24], [9, 3]]); soft(g, C, [-17, -62, 33, 65], { seed: 8 }); blob(g, [[-4, -6], [-9, -26], [-5, -44], [1, -51], [7, -42], [9, -26], [5, -6]]); g.fillStyle = 'rgba(255,214,190,.9)'; g.fill(); });
      const head = part(134, 126, 67, 112, g => { blob(g, [[0, -102], [34, -96], [55, -66], [50, -36], [31, -9], [0, 2], [-31, -9], [-50, -36], [-55, -66], [-34, -96]]); soft(g, C, [-55, -102, 110, 104], { seed: 9 }); g.save(); blob(g, [[0, -42], [18, -36], [31, -20], [24, -5], [0, 0], [-24, -5], [-31, -20], [-18, -36]]); g.fillStyle = col(W, .95); g.fill(); g.restore(); dots(g, [[0, -86, 4.2], [-13, -80, 3.2], [13, -80, 3.2]]); g.fillStyle = col(W, .8); for (const k of [-1, 1]) { ell(g, k * 25, -75, 7.5, 3.6, k * .3); g.fill(); } cheeks(g, 0, -34, 36, 13.5, .65); blob(g, [[-9, -34], [0, -37], [9, -34], [5, -26], [0, -23], [-5, -26]]); g.fillStyle = H; g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; ell(g, -3, -33, 2.8, 1.6); g.fill(); });
      const body = part(160, 146, 80, 138, g => { for (const k of [-1, 1]) { blob(g, [[k * 30, -9], [k * 58, -11], [k * 64, -3], [k * 50, 2], [k * 30, 2]]); soft(g, H, [k * 47 - 18, -12, 36, 14], { fur: 0, line: 1.6 }); blob(g, [[k * 34, -60], [k * 56, -48], [k * 64, -26], [k * 52, -5], [k * 26, -3], [k * 16, -30]]); soft(g, C, [k * 40 - 25, -60, 50, 57], { seed: 10 + k }); dots(g, [[k * 41, -48, 4], [k * 53, -36, 4.2], [k * 43, -31, 3.4], [k * 55, -20, 3.2]]); }
        blob(g, [[0, -130], [19, -124], [25, -100], [35, -72], [38, -36], [25, -6], [-25, -6], [-38, -36], [-35, -72], [-25, -100], [-19, -124]]); soft(g, C, [-38, -130, 76, 124], { seed: 12 }); g.fillStyle = col(W, .92); blob(g, [[0, -112], [15, -102], [20, -78], [12, -56], [0, -44], [-12, -56], [-20, -78], [-15, -102]]); g.fill(); dots(g, [[-28, -70, 3.2], [28, -70, 3.2], [-31, -55, 3.6], [31, -55, 3.6]]);
        blob(g, [[-27, -120], [0, -110], [27, -120], [26, -105], [0, -93], [-26, -105]]); soft(g, '#7a78cc', [-27, -120, 54, 27], { fur: 0, line: 1.6 }); ell(g, 0, -91, 7.5); soft(g, '#ffd45e', [-8, -99, 16, 16], { fur: 0, line: 1.6 }); });
      const leg = part(34, 86, 17, 10, g => { blob(g, [[-8, 60], [8, 60], [10, 71], [-10, 71]]); soft(g, H, [-10, 59, 20, 13], { fur: 0, line: 1.6 }); blob(g, [[0, -6], [10, 2], [9, 30], [7.5, 61], [-7.5, 61], [-9, 30], [-10, 2]]); soft(g, C, [-10, -6, 20, 67], { seed: 13 }); });
      const tail = part(44, 44, 8, 34, g => { blob(g, [[-3, 0], [2, -16], [18, -28], [29, -26], [26, -12], [10, 3]]); soft(g, W, [-3, -28, 32, 31], { seed: 14 }); });
      return { horn, ear, head, body, leg, tail, m: memo() };
    },
    draw(g, P, s, kit) {
      const { put } = kit, b = Math.abs(Math.sin(s.beat * Math.PI)), sq = 1 + b * .02 - s.hit * .015, w = Math.sin(s.beat * Math.PI), d = s.lift;
      put(g, P.tail, 48, -30, w * .22 + s.hit * .2); put(g, P.body, 0, 0, 0, 1 / sq, sq);
      // 前足は拍ごとに、とんとんと足ぶみ。持ち上げると、ぶらぶら
      const k = Math.floor(s.beat) & 1, up = Math.max(0, w * (k ? -1 : 1)) * 5 * (1 - d), sw = Math.sin(s.t * 6) * .2 * d; put(g, P.leg, -14, -71 - (k ? up : 0), .02 + sw + d * .1, 1, 1 + d * .1); put(g, P.leg, 14, -71 - (k ? 0 : up), -.02 + sw - d * .1, -1, 1 + d * .1);
      g.save(); g.translate(0, -107 * sq - b * 4); g.rotate(w * .06 + (s.side || 1) * s.hit * .035); deerHead(g, P, s, kit); g.restore();
    },
    peek(g, P, s, kit) { g.save(); g.translate(0, 8); g.rotate(Math.sin(s.t * 2.4) * .04); deerHead(g, P, s, kit, 1); g.restore(); }
  });

  // ==== かえる（赤いアコーディオン）====
  const NP = 7; // 蛇腹の山の数
  const frogMouth = (g, y, o) => {
    g.strokeStyle = '#4a4a34'; g.lineWidth = 3; g.lineCap = g.lineJoin = 'round'; const w = 37 - o * 5;
    if (o > .1) { g.fillStyle = '#a8405a'; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 9, w, y); g.bezierCurveTo(w * .8, y + 12 + o * 27, -w * .8, y + 12 + o * 27, -w, y); g.fill(); g.stroke(); if (o > .35) { g.fillStyle = '#ff8f98'; g.beginPath(); g.ellipse(0, y + 6 + o * 13.5, w * .42, o * 5, 0, 0, TAU); g.fill(); } }
    else { g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + 20, w, y); g.stroke(); }
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * (w - 3.5), y - 3.5); g.quadraticCurveTo(k * (w + 1), y - 3, k * (w + 3.5), y + 2.5); g.stroke(); }
  };
  Animals.def('acc', {
    name: 'かえる', color: '#a6e36a', size: 1, h: 200,
    bake({ part, soft, blob, ell, col, cheeks }) {
      const G = '#93d257', Y = '#f8f4c4', R = '#e8485a';
      const head = part(186, 142, 93, 128, g => { for (const k of [-1, 1]) { ell(g, k * 41, -91, 25, 25); soft(g, G, [k * 41 - 25, -116, 50, 50], { seed: 21, fur: .25 }); } blob(g, [[0, -88], [44, -88], [74, -62], [80, -36], [62, -10], [28, 1], [-28, 1], [-62, -10], [-80, -36], [-74, -62], [-44, -88]]); soft(g, G, [-80, -90, 160, 91], { seed: 22, fur: .25 });
        // 目のふくらみと頭のつなぎ目のふち線を、頭の色でならす
        for (const k of [-1, 1]) { const q = g.createRadialGradient(k * 41, -86, 4, k * 41, -86, 21); q.addColorStop(0, col('#a9de72')); q.addColorStop(.75, col('#a2da69', .95)); q.addColorStop(1, col('#a2da69', 0)); g.fillStyle = q; ell(g, k * 41, -86, 21); g.fill(); }
        g.save(); blob(g, [[0, -34], [40, -34], [62, -28], [50, -10], [26, -3], [-26, -3], [-50, -10], [-62, -28], [-40, -34]]); g.fillStyle = col(Y, .6); g.fill(); g.restore(); cheeks(g, 0, -40, 58, 17, .6); g.fillStyle = 'rgba(70,110,50,.75)'; for (const k of [-1, 1]) { ell(g, k * 6, -62, 2, 2.6, k * .3); g.fill(); } g.fillStyle = 'rgba(110,176,60,.6)'; for (const [x, y, r] of [[-12, -78, 4], [6, -80, 5], [60, -62, 3.6]]) { ell(g, x, y, r, r * .8); g.fill(); } });
      const body = part(124, 104, 62, 96, g => { blob(g, [[0, -90], [34, -84], [50, -52], [48, -16], [24, 0], [-24, 0], [-48, -16], [-50, -52], [-34, -84]]); soft(g, G, [-50, -90, 100, 90], { seed: 23, fur: .25 }); g.fillStyle = col(Y, .9); ell(g, 0, -40, 34, 36); g.fill(); });
      const toes = g => { blob(g, [[-10, -10], [2, -13], [16, -11], [32, -9], [33, -1], [22, 0], [14, 2], [2, 1], [-8, 3], [-16, -2]]); soft(g, G, [-16, -13, 49, 16], { fur: 0, seed: 24 }); g.fillStyle = 'rgba(255,214,130,.85)'; for (const [x, y] of [[-10, -2], [8, -2], [27, -4.5]]) { ell(g, x, y, 4.6, 3.4); g.fill(); } };
      const thigh = part(84, 72, 34, 62, g => { g.save(); g.translate(8, 0); toes(g); g.restore(); blob(g, [[-14, -6], [-24, -28], [-6, -50], [16, -46], [28, -22], [18, -5]]); soft(g, G, [-24, -50, 52, 45], { seed: 25, fur: .25 }); });
      const leg = part(50, 110, 22, 10, g => { blob(g, [[0, -4], [11, 4], [10, 28], [7, 46], [10, 66], [7, 88], [-7, 88], [-9, 66], [-6, 46], [-10, 28], [-11, 4]]); soft(g, G, [-11, -4, 22, 92], { seed: 26, fur: .25 }); });
      const foot = part(66, 34, 24, 20, g => toes(g));
      const arm = part(40, 74, 20, 12, g => { blob(g, [[0, -8], [11, 0], [9, 24], [9, 44], [-9, 44], [-9, 24], [-11, 0]]); soft(g, G, [-11, -8, 22, 52], { seed: 27, fur: .25 }); });
      const hand = part(40, 40, 20, 20, g => { blob(g, [[-9, -13], [0, -10], [11, -13], [12, -5], [9, 0], [13, 8], [5, 11], [-6, 9], [-12, 2], [-13, -7]]); soft(g, G, [-13, -13, 26, 24], { fur: 0, seed: 28 }); g.fillStyle = 'rgba(255,240,170,.7)'; for (const [x, y] of [[-8, -9], [8, -9], [9, 6]]) { ell(g, x, y, 3); g.fill(); } });
      // アコーディオン：両はしの箱（k=-1 は鍵盤、k=1 は丸ボタン）と、蛇腹の山1つ
      const box = k => part(46, 84, 23, 42, g => { g.beginPath(); g.roundRect(-18, -36, 36, 72, 10); soft(g, R, [-18, -36, 36, 72], { fur: 0 }); g.strokeStyle = '#ffd98a'; g.lineWidth = 2; g.beginPath(); g.roundRect(-14, -32, 28, 64, 7); g.stroke(); if (k < 0) { g.beginPath(); g.roundRect(-13, -26, 17, 52, 3); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = 'rgba(90,40,70,.8)'; g.lineWidth = 1.3; g.stroke(); for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(-13, -26 + i * 52 / 7); g.lineTo(4, -26 + i * 52 / 7); g.stroke(); } g.fillStyle = '#5a3a62'; for (const i of [1, 2, 4, 5, 6]) g.fillRect(-13, -28.2 + i * 52 / 7, 9, 4.4); } else for (let i = 0; i < 10; i++) { ell(g, -5 + (i & 1) * 10, -22 + (i >> 1) * 11, 3.3); g.fillStyle = '#fffaf0'; g.fill(); g.strokeStyle = 'rgba(90,40,70,.6)'; g.lineWidth = 1; g.stroke(); } });
      const pleat = part(20, 72, 10, 36, g => { g.beginPath(); g.moveTo(-9, -26); g.lineTo(0, -31); g.lineTo(9, -26); g.lineTo(9, 26); g.lineTo(0, 31); g.lineTo(-9, 26); g.closePath(); const q = g.createLinearGradient(-9, 0, 9, 0); q.addColorStop(0, '#b33a58'); q.addColorStop(.12, '#e9b79a'); q.addColorStop(.5, '#fff6e0'); q.addColorStop(.88, '#eec3a2'); q.addColorStop(1, '#b33a58'); g.fillStyle = q; g.fill(); g.strokeStyle = '#7d2f4e'; g.lineWidth = 2; g.stroke(); g.strokeStyle = '#ffce6a'; g.lineWidth = 3.4; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-6, k * 25); g.lineTo(0, k * 28.4); g.lineTo(6, k * 25); g.stroke(); } });
      return { head, body, thigh, leg, foot, arm, hand, box0: box(-1), box1: box(1), pleat, m: memo() };
    },
    draw(g, P, s, { put, eyes, clamp, lerp }) {
      const b = Math.abs(Math.sin(s.beat * Math.PI)), w = Math.sin(s.beat * Math.PI), L = s.lift, sq = 1 + b * .03 - s.hit * .03, top = -L * 46;
      // 足：いつもは折りたたみ、持ち上げると、びよーんとのびる
      if (L > .04) { const st = L * (1 + Math.sin(s.t * 9) * .1), sw = Math.sin(s.t * 6) * .12; for (const k of [-1, 1]) { const a = -k * .1 + sw, n = 88 * (.3 + .55 * st), x = k * 24, y = top - 14; put(g, P.leg, x, y, a, k, n / 88); put(g, P.foot, x - Math.sin(a) * n, y + Math.cos(a) * n, a + k * .5, k, 1); } }
      else for (const k of [-1, 1]) put(g, P.thigh, k * 46, 0, 0, k, 1 + b * .03);
      put(g, P.body, 0, top - 4, 0, 1 / sq, sq);
      g.save(); g.translate(0, top - 80 * sq - b * 5); g.rotate(w * .05); put(g, P.head); eyes(g, 0, -91, 41, 12, s); frogMouth(g, -33, clamp(Math.max(s.sus, s.hit * .5) * 1.1 + s.happy * .12)); g.restore();
      // 蛇腹：2拍でひとまわり。音が出ているほど大きく開く。扇のように上が広がる
      const amp = follow(P.m, 'a', L ? .1 : .4 + .6 * Math.max(s.sus, s.hit), s.t, 10), open = L ? .1 + Math.sin(s.t * 9) * .06 : .5 - .5 * Math.cos(s.beat * Math.PI) * amp, half = lerp(15, 40, open), a = .06 + open * .3, r = half / a, cy = top - 37 - b * 2;
      g.save(); g.translate(0, cy); g.rotate(-w * .03);
      // 腕は箱のうしろ、手だけ前に出して、ふちをつかむ
      const ex = Math.sin(a) * r + Math.cos(a) * 16, ey = r - Math.cos(a) * r + Math.sin(a) * 16, sx = 2 * half / NP / 17;
      for (const k of [-1, 1]) { const dx = k * (ex + 18 - 50), dy = ey + 11 + 32; put(g, P.arm, k * 50, -32, Math.atan2(-dx, dy), k, Math.max(.6, Math.hypot(dx, dy) / 40)); }
      for (let i = 0; i < NP; i++) { const q = a * ((i + .5) / NP * 2 - 1); put(g, P.pleat, Math.sin(q) * r, r - Math.cos(q) * r, q, sx, 1); }
      put(g, P.box0, -ex, ey, -a); put(g, P.box1, ex, ey, a);
      // 鳴らした音の高さの鍵盤が光る
      if (s.hit > .05) { const y = lerp(22, -22, clamp((s.m - 48) / 36)), im = U.glow('#a6e36a'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = s.hit; g.drawImage(im, -ex - 8 - 24, ey + y - 24, 48, 48); g.globalAlpha = s.hit * .5; g.drawImage(im, ex - 24, ey - y - 24, 48, 48); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      for (const k of [-1, 1]) put(g, P.hand, k * (ex + 18), ey + 11 + (s.side === k ? s.hit * 4 : 0), k * .25, -k, 1);
      g.restore();
    },
    peek(g, P, s, { put, eyes }) { g.save(); g.translate(0, 8); g.rotate(Math.sin(s.t * 2.8) * .05); put(g, P.head); eyes(g, 0, -91, 41, 12, s); frogMouth(g, -33, 0); g.restore(); }
  });
}
