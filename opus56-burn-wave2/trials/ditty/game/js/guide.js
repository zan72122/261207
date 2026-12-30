'use strict';
// 手引き：文字を使わない見本。白い手袋の手（たたく・つまんで運ぶ）、始まりの幕、縦向きの時の絵
globalThis.Guide = (() => {
  const { TAU, clamp, lerp, ease, back, rng, cv, col, blob, ell, glow, note } = U;
  const LINE = '#4b2f6b', CREAM = '#fff6dc', PINK = '#ff9db0', TAP = 1.6, DRAG = 2.6, HIT = .42; // HIT＝たたく見本で、指が着く時刻
  let S = 0, hands = null, bits = null, veil = null, veilW = 0;

  // ---- 手袋の手。指先（つまむ所）が (0,0)、手首は下。使う時に傾ける ----
  const HW = 254, HH = 262, HX = 86, HY = 28; // 1枚の大きさと、(0,0) の位置
  // 指＝太い線。まず全部を濃い線で、次に全部を白で描くと、ひとつながりの手袋になる
  function glove(fingers, palm, creases, res) {
    const c = cv(HW * res, HH * res), g = c.getContext('2d'), r = rng(21), run = (p, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); };
    g.scale(res, res); g.translate(HX, HY); g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = g.fillStyle = '#fffaf0'; for (const f of fingers) run(f, f[6]); blob(g, palm); g.fill();
    // 絵の具の明暗：左上から光、右下は藤色の影
    g.globalCompositeOperation = 'source-atop';
    let q = g.createLinearGradient(-50, 20, 120, 200); q.addColorStop(0, 'rgba(255,255,255,.5)'); q.addColorStop(.42, 'rgba(255,246,232,0)'); q.addColorStop(1, 'rgba(158,128,206,.62)'); g.fillStyle = q; g.fillRect(-HX, -HY, HW, HH);
    for (let i = 0; i < 240; i++) { g.fillStyle = r() < .55 ? 'rgba(255,255,255,.2)' : 'rgba(170,140,206,.1)'; ell(g, r() * HW - HX, r() * HH - HY, 5 + r() * 9, 3 + r() * 4, -.6 + r() * .5); g.fill(); }
    // ふちの線は、塗ったあとで下に敷く
    g.globalCompositeOperation = 'destination-over'; g.strokeStyle = LINE; for (const f of fingers) run(f, f[6] + 7); blob(g, palm); g.lineWidth = 7; g.stroke();
    g.globalCompositeOperation = 'source-over';
    // 指の境目と、手の甲の3本のぬい目
    g.strokeStyle = col(LINE, .8); for (const f of creases) run(f, f[6]);
    // 袖口：うさぎ色のふっくらした輪
    blob(g, [[-16, 196], [34, 187], [88, 193], [97, 208], [88, 225], [36, 230], [-14, 226], [-25, 211]]); g.lineWidth = 7; g.strokeStyle = LINE; g.stroke(); g.fillStyle = '#ff9fb2'; g.fill(); g.save(); g.clip(); q = g.createLinearGradient(0, 186, 10, 232); q.addColorStop(0, 'rgba(255,236,226,.75)'); q.addColorStop(.45, 'rgba(255,200,200,0)'); q.addColorStop(1, 'rgba(150,70,140,.5)'); g.fillStyle = q; g.fillRect(-30, 180, 140, 60); g.strokeStyle = 'rgba(150,60,110,.3)'; for (let i = 0; i < 9; i++) run([-8 + i * 12, 192, -11 + i * 12, 208, -8 + i * 12, 225, 1.6], 1.6); g.restore();
    // 影：小さく写して紫にする。引き伸ばすと、ふちがぼける
    const z = .16, s = cv(HW * z, HH * z), h = s.getContext('2d'); h.imageSmoothingQuality = 'high'; h.drawImage(c, 2, 2, s.width - 4, s.height - 4); h.globalCompositeOperation = 'source-in'; h.fillStyle = '#2a1650'; h.fillRect(0, 0, s.width, s.height);
    return { c, s };
  }
  function makeHands() {
    const res = S * 1.15, palm = [[-19, 122], [-15, 100], [30, 92], [84, 98], [104, 116], [103, 152], [88, 190], [76, 204], [2, 204], [-12, 184], [-21, 152]];
    const seams = [[20, 146, 18, 157, 20, 169, 4.2], [42, 143, 41, 155, 42, 168, 4.2], [64, 146, 64, 157, 62, 168, 4.2]];
    hands = {
      // 指を1本だけ伸ばす。ほかの3本は、にぎる
      point: glove([[4, 172, -34, 168, -52, 124, 31], [90, 132, 91, 118, 89, 108, 30], [63, 128, 63, 106, 61, 95, 33], [32, 124, 32, 98, 31, 88, 35], [0, 132, 0, 60, 0, 9, 38]], palm,
        [[17, 78, 22, 100, 18, 116, 4], [46, 82, 49, 98, 46, 112, 4], [76, 96, 79, 107, 76, 117, 4], [-20, 128, -20, 146, -10, 156, 4], ...seams], res),
      // つまむ前：親指と人さし指が開く
      open: glove([[92, 132, 120, 100, 128, 72, 28], [72, 124, 98, 78, 100, 42, 31], [46, 122, 72, 66, 68, 18, 33], [4, 170, -48, 120, -34, 48, 33], [18, 128, 42, 62, 26, 10, 36]], palm,
        [[42, 78, 41, 96, 34, 112, 4], [72, 79, 70, 96, 62, 112, 4], [97, 88, 94, 102, 86, 115, 4], [-14, 112, -4, 122, 6, 122, 4], ...seams], res),
      // つまむ：2本の指先がくっつく
      pinch: glove([[92, 132, 122, 104, 134, 80, 28], [72, 124, 102, 84, 108, 50, 31], [46, 122, 76, 70, 78, 24, 33], [4, 170, -54, 104, -11, 13, 33], [18, 128, 62, 52, 11, 11, 35]], palm,
        [[44, 80, 43, 97, 35, 112, 4], [75, 82, 73, 98, 64, 112, 4], [99, 92, 96, 104, 87, 116, 4], [-14, 112, -4, 122, 6, 122, 4], [0, 0, 3, 9, 0, 19, 4], ...seams], res)
    };
  }
  function makeBits() {
    const k = Math.max(1, S), mk = (w, h, f) => { const c = cv(w * k, h * k), g = c.getContext('2d'); g.scale(k, k); g.translate(w / 2, h / 2); f(g); return { c, w, h }; };
    bits = {
      dot: mk(26, 26, g => { ell(g, 0, 1, 9.5); g.fillStyle = 'rgba(62,34,104,.38)'; g.fill(); ell(g, 0, 0, 7); g.fillStyle = CREAM; g.fill(); ell(g, -2, -2.2, 2.6); g.fillStyle = '#fff'; g.fill(); }),
      // 光の輪（始まりの画面）。大きさは使う時に変える
      halo: (() => { const c = cv(320, 320), g = c.getContext('2d'), q = g.createRadialGradient(160, 160, 0, 160, 160, 160); for (const [p, a] of [[.5, 0], [.62, .06], [.72, .22], [.785, .5], [.81, 1], [.835, .5], [.9, .2], [.96, .05], [1, 0]]) q.addColorStop(p, a === 1 ? 'rgba(255,222,176,.72)' : `rgba(255,${a > .3 ? 178 : 150},${a > .3 ? 140 : 160},${a})`); g.fillStyle = q; g.fillRect(0, 0, 320, 320); return c; })(),
      notes: ['#ffd45e', PINK, '#8fc8ff'].map((c, i) => mk(96, 96, g => { g.translate(i === 1 ? -10 : -1, 4); g.lineJoin = 'round'; for (const [dx, dy] of [[3, 0], [-3, 0], [0, 3], [0, -3], [2.2, 2.2], [-2.2, 2.2], [2.2, -2.2], [-2.2, -2.2]]) { g.fillStyle = LINE; note(g, dx, dy, 1.75, i === 1); } g.fillStyle = c; note(g, 0, 0, 1.75, i === 1); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -14, 12, 4.4, 2.8, -.5); g.fill(); }))
    };
  }
  // 始まりの幕：葉のあいだから、木とうさぎだけが見える窓。小さく描いて引き伸ばすので、ふちがやわらかい
  const VY = -500, VH = 1540;
  function makeVeil() {
    veilW = Math.max(1500, World.W + 120); const z = .1, a = cv(veilW * z, VH * z), g = a.getContext('2d'), r = rng(8); g.scale(z, z); g.translate(veilW / 2, -VY);
    let q = g.createLinearGradient(0, -100, 0, 1040); q.addColorStop(0, 'rgba(44,24,88,.86)'); q.addColorStop(1, 'rgba(32,16,68,.9)'); g.fillStyle = q; g.fillRect(-veilW / 2, VY, veilW, VH);
    g.globalCompositeOperation = 'destination-out'; const hole = (x, y, R, ky, core) => { g.save(); g.translate(x, y); g.scale(1, ky); const w = g.createRadialGradient(0, 0, 0, 0, 0, R); w.addColorStop(0, 'rgba(0,0,0,1)'); w.addColorStop(core, 'rgba(0,0,0,.97)'); for (let i = 1; i <= 8; i++) { const u = i / 8; w.addColorStop(lerp(core, 1, u), `rgba(0,0,0,${.97 * (1 - u * u * (3 - 2 * u))})`); } g.fillStyle = w; g.fillRect(-R, -R, R * 2, R * 2); g.restore(); };
    hole(0, 330, 560, .84, .3); hole(0, 690, 400, .86, .5);
    // 窓のまわりの葉の影
    g.globalCompositeOperation = 'source-over'; for (let i = 0; i < 130; i++) { const t = r() * TAU, d = 1.02 + r() * .75, x = Math.cos(t) * 590 * d, y = 510 + Math.sin(t) * 520 * d; g.fillStyle = r() < .7 ? 'rgba(26,12,60,.15)' : 'rgba(84,52,132,.09)'; ell(g, x, y, 52 + r() * 46, 26 + r() * 20, t + 1.2 + r() * .9); g.fill(); }
    // もう一度なめらかに
    const o = cv(a.width * 2, a.height * 2), h = o.getContext('2d'); h.imageSmoothingQuality = 'high'; for (let i = 0; i < 6; i++) { h.globalAlpha = 1 / (i + 1); const c = document.createElement('canvas'); c.width = o.width; c.height = o.height; const e = c.getContext('2d'); e.imageSmoothingQuality = 'high'; e.drawImage(a, Math.cos(i * 1.05) * 2.2, Math.sin(i * 1.05) * 2.2, o.width, o.height); h.globalCompositeOperation = i ? 'source-over' : 'copy'; h.drawImage(c, 0, 0); } veil = o;
  }
  function resize() { veil = null; if (S === World.S && hands) return; S = World.S; makeHands(); makeBits(); }
  const need = () => { if (!hands) { S = World.S; makeHands(); makeBits(); } };

  // ---- 手を1つ置く。h＝持ち上げ（0 で着く、1 で高い）、press＝押しこみ、flip＝右はじの時は左右を逆に ----
  function hand(g, id, x, y, h, press, flip, a) {
    if (a <= 0) return; const H = hands[id], tilt = lerp(.52, 1.12, clamp((y - 740) / 200)) - h * .13, k = .8 * (1 + h * .1), ga = g.globalAlpha;
    for (let i = 0; i < 2; i++) { g.save(); g.translate(x + (i ? 62 * h : 12 + 66 * h) * flip, y + (i ? -74 * h : 14 + 6 * h)); g.scale(k * flip, k); g.rotate(-tilt); g.scale(1 + press * .05, 1 - press * .06); g.globalAlpha = ga * a * (i ? 1 : .42 - .2 * clamp(h)); g.drawImage(i ? H.c : H.s, -HX, -HY, HW, HH); g.restore(); }
  }
  const flipAt = x => x > 440 ? -1 : 1;
  // たたいた所の輪。q＝着いてからの秒
  function ripple(g, x, y, q, a, big = 1) {
    if (q <= 0 || q > 1) return; const ga = g.globalAlpha; g.save(); g.lineCap = 'round';
    for (let i = 0; i < 2; i++) { const u = clamp((q - i * .14) / .8); if (u <= 0 || u >= 1) continue; const e = 1 - (1 - u) ** 3, R = (16 + 84 * e) * big, w = 9 * (1 - u) + 1.5; g.globalAlpha = ga * a * (1 - u) * .5; g.strokeStyle = LINE; g.lineWidth = w + 4; ell(g, x, y, R); g.stroke(); g.globalAlpha = ga * a * (1 - u * u); g.strokeStyle = i ? '#ffd98a' : CREAM; g.lineWidth = w; ell(g, x, y, R); g.stroke(); }
    const u = clamp(q / .42); if (u < 1) { const e = 1 - (1 - u) ** 2; for (let k = 0; k < 7; k++) { const t = -Math.PI * (.04 + k * .153), c = Math.cos(t), s = Math.sin(t), r0 = (30 + 84 * (1 - (1 - clamp(q / .8)) ** 3)) * big, r1 = r0 + 20 * (1 - e) + 3; for (let j = 0; j < 2; j++) { g.globalAlpha = ga * a * (1 - u * u) * (j ? 1 : .45); g.strokeStyle = j ? '#fff0b4' : LINE; g.lineWidth = j ? 6 : 10; g.beginPath(); g.moveTo(x + c * r0, y + s * r0); g.lineTo(x + c * r1, y + s * r1); g.stroke(); } } }
    g.restore();
  }
  function tapHand(g, x, y, clock, a) {
    const p = clock % TAP, h = p < HIT ? 1 - (p / HIT) ** 2.4 : p < HIT + .15 ? 0 : ease((p - HIT - .15) / (TAP - HIT - .2)), press = p < HIT - .03 ? 0 : Math.max(0, 1 - Math.abs(p - HIT - .05) / .12);
    if (clock > HIT) ripple(g, x, y, p >= HIT ? p - HIT : p + TAP - HIT, a); hand(g, 'point', x, y, h, press, flipAt(x), a);
  }
  // つまんで運ぶ。点線の弧 → つまむ → 運ぶ → 離す
  function dragHand(g, o, a) {
    const p = o.c % DRAG, { x1, y1, x2, y2 } = o, d = Math.hypot(x2 - x1, y2 - y1), cx = (x1 + x2) / 2, cy = Math.max(-60, (y1 + y2) / 2 - Math.min(300, 60 + d * .42)), ga = g.globalAlpha;
    const bx = u => (1 - u) * (1 - u) * x1 + 2 * u * (1 - u) * cx + u * u * x2, by = u => (1 - u) * (1 - u) * y1 + 2 * u * (1 - u) * cy + u * u * y2;
    const u = ease((p - .5) / 1.25), x = bx(u), y = by(u), n = clamp(Math.round(d * 1.12 / 30), 3, 40), D = bits.dot, flip = Math.max(x1, x2) > 470 && Math.min(x1, x2) > -430 ? -1 : 1;
    // 行き先の輪は、ゆっくり脈打つ
    const pu = .5 + .5 * Math.sin(o.c * TAU / 1.3 - 1.2); g.save(); g.lineCap = 'round'; for (let j = 0; j < 2; j++) { g.globalAlpha = ga * a * (j ? .95 : .4); g.strokeStyle = j ? CREAM : LINE; g.lineWidth = j ? 5 : 9; ell(g, x2, y2, 33 + pu * 6); g.stroke(); } g.restore();
    for (let i = 0; i <= n; i++) { const v = i / n, gone = p > .5 && p < 2.3 && v < u + .02, near = Math.max(0, 1 - Math.abs(v - (o.c * .9 % 1.3)) * 7), k = (gone ? .55 : 1) * (1 + near * .35), dx = bx(v), dy = by(v); if (Math.hypot(dx - x2, dy - y2) < 48 || Math.hypot(dx - x1, dy - y1) < 22) continue; g.globalAlpha = ga * a * (gone ? .5 : .95); g.drawImage(D.c, dx - D.w * k / 2, dy - D.h * k / 2, D.w * k, D.h * k); }
    // 運ばれる光の玉
    const oa = a * (p < .3 ? ease(p / .3) : 1 - ease((p - 2) / .4)), R = 44 + 4 * Math.sin(o.c * 6) + 30 * ease((p - 1.82) / .4), ox = x - 15 * flip, oy = y - 14; if (oa > 0) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = ga * oa * .8; g.drawImage(glow('#ffc65e'), ox - R * 2, oy - R * 2, R * 4, R * 4); g.restore(); g.globalAlpha = ga * oa; ell(g, ox, oy, 27); g.fillStyle = 'rgba(120,62,84,.8)'; g.fill(); ell(g, ox, oy, 23.5); g.fillStyle = '#ffd368'; g.fill(); ell(g, ox - 2, oy - 3, 17, 15); g.fillStyle = '#ffe69a'; g.fill(); ell(g, ox - 8, oy - 9, 7, 5, -.6); g.fillStyle = '#fffbe6'; g.fill(); }
    g.globalAlpha = ga; ripple(g, x1, y1, p - .36, a * .8, .7); ripple(g, x2, y2, p - 1.82, a);
    const h = p < .36 ? 1 - ease(p / .36) : p < 1.82 ? .22 * Math.sin(Math.PI * clamp((p - .5) / 1.25)) : .9 * ease((p - 1.86) / .5), ha = a * ease(p / .22) * (1 - ease((p - 1.98) / .36));
    hand(g, p > .34 && p < 1.82 ? 'pinch' : 'open', x, y, h, Math.max(0, 1 - Math.abs(p - .42) / .12), flip, ha);
  }

  // ---- 状態：同じ所への呼び出しは続き、ちがう所なら、消えてから出直す ----
  const mk = () => ({ m: '', x1: 0, y1: 0, x2: 0, y2: 0, tx1: 0, ty1: 0, tx2: 0, ty2: 0, c: 0 }), NEAR = 70; let cur = mk(), next = mk(), want = false, queued = false, a = 0;
  const near = (o, m, x1, y1, x2, y2) => o.m === m && Math.hypot(o.tx1 - x1, o.ty1 - y1) < NEAR && Math.hypot(o.tx2 - x2, o.ty2 - y2) < NEAR;
  function set(o, m, x1, y1, x2, y2) { o.m = m; o.x1 = o.tx1 = x1; o.y1 = o.ty1 = y1; o.x2 = o.tx2 = x2; o.y2 = o.ty2 = y2; o.c = 0; }
  function show(m, x1, y1, x2, y2) {
    if (a > 0 || want) { if (near(cur, m, x1, y1, x2, y2)) { cur.tx1 = x1; cur.ty1 = y1; cur.tx2 = x2; cur.ty2 = y2; want = true; queued = false; return; } set(next, m, x1, y1, x2, y2); queued = true; want = false; if (a <= 0) swap(); return; }
    set(cur, m, x1, y1, x2, y2); want = true; queued = false;
  }
  function swap() { const o = cur; cur = next; next = o; queued = false; want = true; a = 0; }
  const tap = (x, y) => show('tap', x, y, 0, 0), drag = (x1, y1, x2, y2) => show('drag', x1, y1, x2, y2), hide = () => { want = queued = false; };
  function update(dt) {
    if (!want && a <= 0) { if (queued) swap(); return; }
    a = clamp(a + (want ? dt / .4 : -dt / .2)); if (a <= 0 && queued) swap(); cur.c += dt; const f = 1 - Math.exp(-dt * 9); cur.x1 += (cur.tx1 - cur.x1) * f; cur.y1 += (cur.ty1 - cur.y1) * f; cur.x2 += (cur.tx2 - cur.x2) * f; cur.y2 += (cur.ty2 - cur.y2) * f;
  }
  function draw(g) { if (a <= 0) return; need(); g.save(); const k = ease(a); if (cur.m === 'tap') tapHand(g, cur.x1, cur.y1, cur.c, k); else dragHand(g, cur, k); g.restore(); }

  // ---- 始まり。k は 1→0 で、窓がひらいて消える ----
  function intro(g, t, k) {
    if (k <= 0) return; need(); if (!veil) makeVeil(); const e = ease(k), open = 1 + (1 - k) * 1.5; g.save(); g.globalAlpha = ease(k * 1.35);
    g.save(); g.translate(0, 640); g.scale(open, open); g.translate(0, -640); g.drawImage(veil, -veilW / 2, VY, veilW, VH); g.restore();
    // うさぎのまわりの光の輪：ふくらむ輪が2つ、広がって消える
    const X = 0, Y = 676, beat = t * 1.25; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) { const u = (beat * .5 + i * .5) % 1, R = (196 + 92 * u) * (1 + (1 - k) * .8) / .81; g.globalAlpha = e * (1 - u) ** 1.5 * Math.min(1, u * 8) * .55; g.drawImage(bits.halo, X - R, Y - R, R * 2, R * 2); }
    const pu = Math.abs(Math.sin(beat * Math.PI * .5)), R0 = (194 + 9 * pu) * (1 + (1 - k) * .9) / .81; g.globalAlpha = e * (.62 + .3 * pu); g.drawImage(bits.halo, X - R0, Y - R0, R0 * 2, R0 * 2);
    // 静かに回る音符が3つ
    for (let i = 0; i < 3; i++) { const q = t * .42 + i * TAU / 3 - .9, r = 226 * (1 + (1 - k) * .9), x = X + Math.cos(q) * r, y = Y + Math.sin(q) * r * .97 + Math.sin(t * 2 + i * 2) * 5, N = bits.notes[i], z = 1 + .08 * Math.sin(beat * Math.PI + i); g.globalCompositeOperation = 'lighter'; g.globalAlpha = e * .55; g.drawImage(glow(['#ffd45e', PINK, '#8fc8ff'][i]), x - 78, y - 78, 156, 156); g.globalCompositeOperation = 'source-over'; g.globalAlpha = e; g.save(); g.translate(x, y); g.rotate(Math.sin(t * 1.6 + i) * .16); g.drawImage(N.c, -N.w * z / 2, -N.h * z / 2, N.w * z, N.h * z); g.restore(); }
    g.globalAlpha = 1; tapHand(g, 14, 728, t, clamp(k * 2.4 - 1.4)); g.restore();
  }

  // ---- 縦向き：端末が横にたおれると、眠っていたうさぎが起きて、音符がとぶ ----
  let rab = null, rabRes = 0;
  function rabbit(res) { if (rab && rabRes === res) return rab; const K = Animals.kit, part = (w, h, ox, oy, f) => { const c = cv(w * res, h * res), g = c.getContext('2d'); g.scale(res, res); g.translate(ox, oy); g.lineCap = g.lineJoin = 'round'; f(g); return { c, w, h, ox, oy }; }; rabRes = res; return rab = Animals.all.mari.bake({ ...K, part }); }
  const hill = (k, v) => .865 + k * .055 + Math.sin(v * 7.7 + k * 2.4) * .02 + Math.sin(v * 17.8 + k) * .006;
  let seen = -9, born = 0;
  const face = { t: 0, beat: 0, hit: 0, n: 0, side: 1, m: 72, sus: 0, lift: 0, happy: 0, blink: 0, look: 0, solo: 0 };
  function turn(g, W, H, time) {
    const now = performance.now() / 1000; if (now - seen > .5) born = now; seen = now; const t = time ?? now - born, m = Math.min(W, H), L = m * .56, B = L * .74, px = Math.max(1, Math.hypot(g.getTransform().a, g.getTransform().b)), p = t % 3.6, u = back((p - .7) / .75) * (p > .7 ? 1 : 0), pop = p < .4 ? back(p / .4) : 1 - ease((p - 3.38) / .22), wake = ease((p - 1.15) / .3), un = m / 834;
    g.save(); let q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#2a1a5c'); q.addColorStop(.55, '#5b3a86'); q.addColorStop(1, '#a8628f'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 46; i++) { const x = (i * .61803 % 1) * W, y = (i * .37 % 1) ** 1.3 * H * .72, s = (1 + i % 3) * un; g.globalAlpha = .35 + .35 * Math.sin(t * 1.4 + i * 2.1); g.fillStyle = CREAM; ell(g, x, y, s); g.fill(); }
    g.globalAlpha = 1; for (let k = 0; k < 2; k++) { g.fillStyle = k ? '#33205f' : '#5d3a80'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 48; i++) g.lineTo(W * i / 48, hill(k, i / 48) * H); g.lineTo(W, H); g.fill(); if (!k) for (let i = 0; i < 9; i++) { const v = (i + .5 + .3 * Math.sin(i * 5)) / 9, z = m * (.045 + .02 * Math.sin(i * 3.1)), x = v * W, y = hill(0, v) * H + z * .3; g.fillRect(x - z * .1, y - z * 1.2, z * .2, z * 1.4); for (let j = 0; j < 3; j++) { ell(g, x + (j - 1) * z * .42, y - z * (j === 1 ? 1.75 : 1.35), z * .62, z * .56); g.fill(); } } }
    g.translate(W / 2, H * .47); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (.25 + .3 * wake) * clamp(pop); const G = glow('#ffb98a'); g.drawImage(G, -m * .62, -m * .62, m * 1.24, m * 1.24); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; if (pop <= .01) { g.restore(); return; } g.scale(pop, pop);
    // うさぎ色の丸い矢印：端末といっしょに、時計まわりにのびる
    const R = L * .73, grow = clamp(.35 + .65 * ease((p - .35) / .9)); g.lineCap = g.lineJoin = 'round';
    for (let k = 0; k < 2; k++) { const s = k * Math.PI - 1.36, e = s + 1.12 * grow, w = 21 * un; for (let j = 0; j < 2; j++) { g.strokeStyle = g.fillStyle = j ? PINK : LINE; g.lineWidth = j ? w : w + 9 * un; g.beginPath(); g.arc(0, 0, R, s, e); g.stroke(); const hx = Math.cos(e) * R, hy = Math.sin(e) * R; g.save(); g.translate(hx, hy); g.rotate(e + Math.PI / 2); g.beginPath(); g.moveTo(-4 * un, -27 * un); g.lineTo(34 * un, 0); g.lineTo(-4 * un, 27 * un); g.closePath(); g.lineWidth = (j ? 15 : 24) * un; g.stroke(); g.fill(); g.restore(); } g.strokeStyle = 'rgba(255,240,232,.6)'; g.lineWidth = 5 * un; g.beginPath(); g.arc(0, 0, R + 5 * un, s + .03, e - .05); g.stroke(); }
    // 端末
    g.save(); g.rotate(u * Math.PI / 2); const rr = (w, h, r) => { g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, r); };
    g.save(); g.translate(0, 0); g.globalAlpha = .35; g.fillStyle = '#1c0f40'; g.rotate(-u * Math.PI / 2); g.translate(8 * un, 16 * un); g.rotate(u * Math.PI / 2); rr(B + 10 * un, L + 10 * un, 40 * un); g.fill(); g.restore();
    rr(B, L, 36 * un); g.lineWidth = 9 * un; g.strokeStyle = LINE; g.stroke(); q = g.createLinearGradient(-B / 2, -L / 2, B / 2, L / 2); q.addColorStop(0, '#fffdf6'); q.addColorStop(1, '#d3c2ea'); g.fillStyle = q; g.fill();
    rr(B - 44 * un, L - 44 * un, 18 * un); g.save(); g.clip(); g.rotate(-u * Math.PI / 2); const D = L * .72; // 画面の中は、いつも上が上
    q = g.createLinearGradient(0, -D * .5, 0, D * .5); q.addColorStop(0, '#4a4a92'); q.addColorStop(.45, '#c8708a'); q.addColorStop(.72, '#ffc48a'); g.fillStyle = q; g.fillRect(-D, -D, D * 2, D * 2); g.globalAlpha = (1 - wake) * .45; g.fillStyle = '#2a1a5c'; g.fillRect(-D, -D, D * 2, D * 2); g.globalAlpha = 1;
    for (let k = 0; k < 2; k++) { g.fillStyle = k ? '#7f8a48' : '#7d4a78'; ell(g, (k ? -.1 : .35) * D, D * (k ? .98 : .78), D * (k ? 1.2 : .9), D * (k ? .74 : .6)); g.fill(); }
    if (Animals.all.mari) { const z = L * .00275, P = rabbit(Math.min(3, z * px * 1.05)); face.t = wake > .5 ? t : 0; face.blink = wake > .5 ? 0 : 1; face.happy = wake > .6 ? 1 : 0; g.save(); g.translate(0, L * .235 - Math.abs(Math.sin((p - 1.2) * Math.PI * 1.7)) * 12 * un * wake); g.scale(z, z); Animals.kit.put(g, P.body, 0, 96); Animals.all.mari.peek(g, P, face, Animals.kit); g.restore(); } g.restore();
    rr(B - 44 * un, L - 44 * un, 18 * un); g.lineWidth = 4 * un; g.strokeStyle = col(LINE, .8); g.stroke(); g.fillStyle = col(LINE, .7); ell(g, 0, -L / 2 + 11 * un, 3.6 * un); g.fill(); g.restore();
    // 起きたら、音符がとぶ
    need(); if (wake > 0) for (let i = 0; i < 3; i++) { const v = clamp((p - 1.25 - i * .16) / 1.7); if (v <= 0 || v >= 1) continue; const N = bits.notes[i], k = (.8 + .5 * back(v * 4)) * un, x = (i - 1) * L * .3 + Math.sin(v * 5 + i) * 14 * un, y = -B * .42 - v * L * .3 - (i === 1 ? L * .07 : 0); g.globalAlpha = 1 - v ** 4; g.drawImage(N.c, x - N.w * k / 2, y - N.h * k / 2, N.w * k, N.h * k); }
    g.restore();
  }
  return { resize, update, draw, tap, drag, hide, intro, turn };
})();
