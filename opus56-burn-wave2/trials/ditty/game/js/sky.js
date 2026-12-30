'use strict';
// 空のもの：月・またたく星・流れ星・星座。背景のあと、大きな木の前に描く（木の葉にかくれる）。
// 座標は、高さ1000、横の中心が0。光る絵は resize のあとに1回だけ描いて使い回す。
globalThis.Sky = (() => {
  const { TAU, clamp, lerp, ease, rng, cv, hex, mix, rgb, col, blob, ell, glow, star } = U;
  let S = 1, W = 1334, art = null, sc = -1, B = 0, T = 0, last = null;
  const toward = (v, to, d) => v < to ? Math.min(to, v + d) : Math.max(to, v - d);

  // ---- 月 ----
  const MOON = [
    { x: -556, y: 90, R: 46, thin: true, on: s => s === 1, hit: 84 },
    { x: 585, y: 141, R: 76, thin: false, on: s => s === 2 || s === 3, hit: 104 }
  ].map(m => Object.assign(m, { a: 0, b: 9, tilt: 0 }));
  const rings = Array.from({ length: 5 }, () => ({ l: 0, x: 0, y: 0, r0: 0, r1: 0, m: 1 })); let ringK = 0;
  const ring = (x, y, r0, r1, m, wait = 0) => { const q = rings[ringK++ % rings.length]; q.x = x; q.y = y; q.r0 = r0; q.r1 = r1; q.m = m; q.l = m + wait; };

  // 細い月のかたち：円から、少しずらした円を引いた残り
  function crescent(g, R) { const d = .33 * R, r = .97 * R, f = Math.atan2(-.42, -.9), a = (d * d + R * R - r * r) / (2 * d), A = Math.acos(a / R), I = Math.acos((a - d) / r); g.beginPath(); g.arc(0, 0, R, f + A, f + TAU - A); g.arc(Math.cos(f) * d, Math.sin(f) * d, r, f + TAU - I, f + I, true); g.closePath(); }
  function bakeMoon(m) {
    const R = m.R, z = S * 1.12, e = R + 6, c = cv(e * 2 * z, e * 2 * z), g = c.getContext('2d'), r = rng(31); g.scale(z, z); g.translate(e, e);
    if (m.thin) { g.fillStyle = 'rgba(25,44,98,.72)'; ell(g, 0, 0, R - 1); g.fill(); crescent(g, R); g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#fff0c4'; g.stroke(); } else ell(g, 0, 0, R);
    let q = g.createRadialGradient(-R * .3, -R * .35, R * .1, 0, 0, R * 1.05); q.addColorStop(0, '#fffbe8'); q.addColorStop(.55, '#fff0cc'); q.addColorStop(.86, '#f6d9b8'); q.addColorStop(1, '#dcb6c4'); g.fillStyle = m.thin ? '#fff3cf' : q; g.fill();
    g.save(); g.clip();
    for (let k = 0; k < 230; k++) { const a = r() * TAU, d = Math.sqrt(r()) * R, x = Math.cos(a) * d, y = Math.sin(a) * d, up = clamp(.5 - (x + y) / R * .4), s = R * (.05 + r() * .09); g.fillStyle = col(r() < up ? '#fffdf0' : ['#f3cfae', '#e3bfd0', '#ffe6b8'][r() * 3 | 0], .1 + r() * .12); ell(g, x, y, s, s * .5, -.6 + (r() - .5)); g.fill(); }
    // うすいクレーター。顔に見えないよう、大きさも場所もばらばらに置く
    if (!m.thin) for (const [x, y, s, w] of [[-.4, .34, .27, .5], [.4, -.4, .19, .2], [-.12, -.66, .1, 0], [.3, .56, .13, .1], [-.68, -.2, .1, .9], [.68, .16, .08, 0]]) { const X = x * R, Y = y * R, Z = s * R; g.fillStyle = 'rgba(255,253,240,.4)'; ell(g, X + Z * .1, Y + Z * .13, Z * 1.06, Z * .9, w); g.fill(); for (const v of [1, .93, .84]) { g.fillStyle = 'rgba(232,200,186,.3)'; ell(g, X, Y, Z * v, Z * .84 * v, w); g.fill(); } for (let k = 0; k < 9; k++) { g.fillStyle = col(k % 2 ? '#e2c2c4' : '#f6e2cc', .3); const a = r() * TAU, d = Math.sqrt(r()) * Z * .7; ell(g, X + Math.cos(a) * d, Y + Math.sin(a) * d * .8, Z * .3, Z * .16, -.6); g.fill(); } }
    g.restore(); return c;
  }

  // ---- 使い回す光の絵 ----
  const radial = (n, stops) => { const c = cv(n, n), g = c.getContext('2d'), h = n / 2, q = g.createRadialGradient(h, h, 0, h, h, h); for (const [k, s] of stops) q.addColorStop(k, s); g.fillStyle = q; g.fillRect(0, 0, n, n); return c; };
  function sparkle(c) { const n = Math.ceil(64 * Math.max(1, S)), o = cv(n, n), g = o.getContext('2d'); g.scale(n / 64, n / 64); g.drawImage(glow(c, .12), 0, 0, 64, 64); g.translate(32, 32); g.fillStyle = 'rgba(255,253,240,.95)'; const l = 27, w = 2.1; g.beginPath(); g.moveTo(0, -l); g.quadraticCurveTo(w * .5, -w * .5, l * .82, 0); g.quadraticCurveTo(w * .5, w * .5, 0, l); g.quadraticCurveTo(-w * .5, w * .5, -l * .82, 0); g.quadraticCurveTo(-w * .5, -w * .5, 0, -l); g.fill(); return o; }
  // 角のまるい星
  function bakeStar(c, R) { const e = R * 1.3, z = S * 1.15, o = cv(e * 2 * z, e * 2 * z), g = o.getContext('2d'); g.scale(z, z); g.translate(e, e); g.lineJoin = 'round'; const lo = rgb(mix(hex(c), [255, 160, 110], .28)); star(g, 0, 0, R * .86, .54); g.lineWidth = R * .3; g.strokeStyle = lo; g.stroke(); g.fillStyle = lo; g.fill(); star(g, -R * .03, -R * .05, R * .8, .54); g.lineWidth = R * .2; const q = g.createLinearGradient(-R * .5, -R * .8, R * .5, R * .8); q.addColorStop(0, '#fffdf0'); q.addColorStop(.6, rgb(mix(hex(c), [255, 255, 255], .3))); q.addColorStop(1, c); g.strokeStyle = g.fillStyle = q; g.stroke(); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, -R * .26, -R * .3, R * .16, R * .09, -.7); g.fill(); return o; }

  // ---- 星座：点と線。-1〜1 の箱の中に描く ----
  const both = (half, mid) => half.concat(mid || [], half.slice().reverse().filter(p => p[0]).map(p => [-p[0], p[1]]));
  const SHAPES = [
    // 音符
    { c: '#ffe08a', p: [[-.22, .56], [-.4, .86], [-.7, .84], [-.8, .56], [-.5, .4], [-.22, -.62], [.74, -.86], [.74, .34], [.56, .64], [.26, .62], [.16, .34], [.46, .18], [-.22, -.24], [.74, -.48]], e: [[5, 0], [0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 7], [12, 13]], fill: [[0, 1, 2, 3, 4], [7, 8, 9, 10, 11]], quad: [[5, 6, 13, 12]] },
    // うさぎの顔
    { c: '#ffb0c8', loop: both([[0, .92], [-.46, .8], [-.72, .42], [-.6, .04], [-.36, -.14], [-.56, -.56], [-.44, -.98], [-.18, -.8], [-.1, -.22]]), eye: [[-.28, .32], [.28, .32]], nose: [[0, .54]] },
    // くまの顔
    { c: '#ffbe78', loop: both([[0, .88], [-.52, .74], [-.84, .28], [-.74, -.2], [-.97, -.46], [-.93, -.78], [-.66, -.94], [-.38, -.8], [-.3, -.54]]), eye: [[-.34, .04], [.34, .04]], nose: [[0, .36]], ring: [[-.34, .46], [-.18, .26], [.18, .26], [.34, .46], [.18, .66], [-.18, .66]] },
    // ハート
    { c: '#ff9c9c', loop: both([[0, .88], [-.46, .46], [-.84, .02], [-.86, -.42], [-.52, -.72], [-.16, -.62], [0, -.32]]) },
    // とり
    { c: '#9cd4ff', loop: [[.98, -.2], [.72, -.46], [.42, -.42], [.2, -.14], [0, -.62], [-.38, -.9], [-.42, -.36], [-.3, -.02], [-.62, .02], [-.96, -.12], [-.9, .28], [-.46, .42], [.04, .6], [.5, .42], [.76, .02]], eye: [[.6, -.2]] },
    // 花
    { c: '#d8b4ff', loop: Array.from({ length: 20 }, (_, k) => { const a = -Math.PI / 2 + (Math.floor(k / 4) + [-.5, -.3, 0, .3][k % 4]) * TAU / 5, r = [.28, .58, .7, .58][k % 4]; return [Math.cos(a) * r, -.3 + Math.sin(a) * r]; }), nose: [[0, -.3]], stem: [[0, .06], [.04, .5], [0, .96]], leaf: [[.4, .3]] }
  ].map(s => {
    if (s.loop) { const n = s.loop.length; s.p = s.loop.slice(); s.e = s.loop.map((_, i) => [i, (i + 1) % n]); }
    if (s.ring) { const n = s.p.length; s.p.push(...s.ring); s.ring.forEach((_, i) => s.e.push([n + i, n + (i + 1) % s.ring.length])); }
    if (s.stem) { const n = s.p.length; s.p.push(...s.stem, ...s.leaf); s.e.push([n, n + 1], [n + 1, n + 3], [n + 1, n + 2]); }
    // 点がともる順番：線が着いた時
    s.at = s.p.map((_, i) => { let k = 99; s.e.forEach((e, j) => { if (e[0] === i) k = Math.min(k, j); if (e[1] === i) k = Math.min(k, j + 1); }); return k; }); return s;
  });
  // 残る場所。木の葉・まるい月・細い月と、画面の上すみにかかる手前の葉（World の front）をよける
  const SLOT = [[-474, 46], [-614, 176], [446, 46], [457, 150], [-484, 148], [529, 38]], HALF = 35, STEPS = 8, STAGE = { x: -566, y: 148, h: 73 };
  function drawCon(g, s, x, y, h, k, face) { // k＝何本めの線まで（小数）。face＝中の絵のうすさ 0〜1
    const X = i => x + s.p[i][0] * h, Y = i => y + s.p[i][1] * h, u = h / 40; g.save(); g.lineCap = g.lineJoin = 'round';
    if (face > .01) { g.fillStyle = col(s.c, .3 * face); if (s.loop) { blob(g, s.loop.map(p => [x + p[0] * h, y + p[1] * h])); g.fill(); if (s.ring) { g.fillStyle = col('#fff6e0', .22 * face); ell(g, x, y + .48 * h, .32 * h, .2 * h); g.fill(); } } else { for (const f of s.fill) { blob(g, f.map(i => [X(i), Y(i)])); g.fill(); } g.beginPath(); s.quad[0].forEach(i => g.lineTo(X(i), Y(i))); g.fill(); } }
    for (const [w, c] of [[5.5, col(s.c, .2)], [1.7, col(mix(hex(s.c), [255, 255, 255], .45), .85)]]) { g.lineWidth = w * u ** .6; g.strokeStyle = c; g.beginPath(); for (let j = 0; j < s.e.length && j < k; j++) { const [a, b] = s.e[j], f = Math.min(1, k - j); g.moveTo(X(a), Y(a)); g.lineTo(lerp(X(a), X(b), f), lerp(Y(a), Y(b), f)); } g.stroke(); }
    const G = glow(s.c, .2); for (let i = 0; i < s.p.length; i++) { const f = clamp((k - s.at[i]) * 2 + .001 + (s.at[i] === 0 ? 1 : 0)); if (!f) continue; const z = (i % 3 ? 15 : 21) * u ** .8 * (.4 + .6 * f + .5 * Math.sin(f * Math.PI)); g.drawImage(G, X(i) - z / 2, Y(i) - z / 2, z, z); g.fillStyle = '#fffdf2'; ell(g, X(i), Y(i), (i % 3 ? 1.5 : 2.2) * u ** .8 * f); g.fill(); }
    if (face > .01) for (const [L, z] of [[s.eye, 24], [s.nose, 19]]) if (L) for (const p of L) { const q = z * u ** .85 * face; g.drawImage(G, x + p[0] * h - q / 2, y + p[1] * h - q / 2, q, q); g.fillStyle = '#fffdf2'; ell(g, x + p[0] * h, y + p[1] * h, 2.9 * u * face); g.fill(); }
    g.restore();
  }
  const bakeCon = s => { const e = HALF + 14, c = cv(e * 2 * S, e * 2 * S), g = c.getContext('2d'); g.scale(S, S); drawCon(g, s, e, e, HALF, 99, 1); return c; };
  let concerts = 0, tr = null, conA = 0, lone = 1;
  function trace() { if (!concerts) concerts = 1; tr = { i: (concerts - 1) % 6, k: 0, f: 0, hold: 0, fly: 0 }; return STEPS * 2; }

  // ---- またたく星 ----
  const TW = []; function scatter() { const r = rng(23), o = TW; o.length = 0; for (let k = 0; k < 2600 && o.length < 40; k++) { const x = (r() - .5) * (W - 24), y = 10 + r() ** 1.1 * 200; if ((x / 500) ** 2 + ((y - 215) / 215) ** 2 < .84 || o.some(q => Math.hypot(q.x - x, q.y - y) < 25)) continue; if (MOON.some(m => Math.hypot(m.x - x, m.y - y) < m.R + 12) || SLOT.some(q => Math.hypot(q[0] - x, q[1] - y) < 34)) continue; o.push({ x, y, s: 13 + r() ** 2 * 19, ph: (r() * 8 | 0) / 8, c: r() * 3 | 0 }); } }

  // ---- 流れ星と星くず ----
  const HUE = ['#ffdc7a', '#ffb0cc', '#9ce0ff'], shots = [], LIFE = 3.6; let side = 1, hue = 0;
  const bits = Array.from({ length: 72 }, () => ({ l: 0, m: 1, x: 0, y: 0, vx: 0, vy: 0, s: 0, r: 0, c: 0 })); let bitK = 0;
  const bit = (x, y, vx, vy, s, m, c) => { const b = bits[bitK++ % bits.length]; b.x = x; b.y = y; b.vx = vx; b.vy = vy; b.s = s; b.m = b.l = m; b.c = c; b.r = Math.random() * 6; };
  // 画面の端から入り、葉の外がわを弧を描いて下り、木の枝の下へ消える
  const px = (o, u) => { const v = 1 - u; return o.s * (v * v * (W / 2 + 60) + 2 * v * u * (o.x1) + u * u * o.x2); }, py = (o, u) => { const v = 1 - u; return v * v * o.y0 + 2 * v * u * o.y1 + u * u * o.y2; };
  function shoot() { if (shots.length >= 3) return null; side = shots.length ? -shots[shots.length - 1].s : Math.random() < (MOON[1].a > .5 ? .3 : .5) ? 1 : -1; const o = { s: side, u: 0, h: hue++ % 3, y0: 30 + Math.random() * 60, x1: 610 + Math.random() * 30, y1: 70 + Math.random() * 50, x2: 395 + Math.random() * 50, y2: 440 + Math.random() * 30, x: 0, y: 0, pop: 0 }; o.color = HUE[o.h]; o.x = px(o, 0); o.y = py(o, 0); shots.push(o); return o; }

  function resize() { S = World.S; W = World.W; art = null; scatter(); }
  function bake() { art = { moon: MOON.map(bakeMoon), halo: radial(256, [[0, 'rgba(255,246,220,.62)'], [.3, 'rgba(255,240,214,.5)'], [.42, 'rgba(236,220,255,.24)'], [.7, 'rgba(210,205,255,.08)'], [1, 'rgba(200,200,255,0)']]), ring: radial(256, [[0, 'rgba(255,244,210,0)'], [.79, 'rgba(255,236,200,0)'], [.9, 'rgba(255,244,214,.62)'], [.94, 'rgba(236,222,255,.3)'], [1, 'rgba(210,205,255,0)']]), tw: ['#fff0c0', '#cfe0ff', '#ffd0e4'].map(sparkle), star: HUE.map(c => bakeStar(c, 36)), con: [] }; }

  function update(dt, t, beat, scene) {
    const db = last == null ? 0 : beat - last; last = beat; B = beat; T = t; if (sc < 0) for (const m of MOON) m.a = m.on(scene) ? 1 : 0; sc = scene;
    for (const m of MOON) { m.a = toward(m.a, m.on(scene) ? 1 : 0, dt / 1.8); m.b += dt; }
    const night = scene >= 1 && scene <= 3; lone = toward(lone, night ? 1 : 0, dt / 1.8); conA = toward(conA, [.3, .9, 1, 1, .42][scene] || 0, dt / 1.8);
    for (const q of rings) if (q.l > 0) q.l -= dt;
    for (let i = shots.length - 1; i >= 0; i--) { const o = shots[i]; o.u += dt / LIFE; o.x = px(o, o.u); o.y = py(o, o.u); if (Math.random() < dt * 9) bit(o.x + (Math.random() - .5) * 26, o.y + (Math.random() - .5) * 26, o.s * 16, -6, 7 + Math.random() * 7, .9, o.h); if (o.u >= 1) shots.splice(i, 1); }
    for (const b of bits) if (b.l > 0) { b.l -= dt; const d = Math.exp(-dt * 2.1); b.vx *= d; b.vy = b.vy * d + 46 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 1.6; }
    // 星座：2拍で1まとまりずつ。音が止まっていても、時計で進む
    if (tr) { const s = SHAPES[tr.i], n = s.e.length, k0 = tr.k; if (tr.k < n) { tr.k = Math.min(n, tr.k + (db > 0 && db < 1 ? db : dt * 1.5) / 2 * n / STEPS); if (Math.floor(tr.k) > Math.floor(k0)) { const e = s.e[Math.floor(tr.k) - 1][1], x = STAGE.x + s.p[e][0] * STAGE.h, y = STAGE.y + s.p[e][1] * STAGE.h; for (let j = 0; j < 3; j++) { const a = Math.random() * TAU; bit(x, y, Math.cos(a) * 46, Math.sin(a) * 46 - 10, 8 + Math.random() * 6, .8, tr.i % 3); } } if (tr.k >= n) { ring(STAGE.x, STAGE.y, 50, 250, 1.5); for (let j = 0; j < 16; j++) { const a = j / 16 * TAU; bit(STAGE.x + Math.cos(a) * 60, STAGE.y + Math.sin(a) * 60, Math.cos(a) * 120, Math.sin(a) * 120, 11 + Math.random() * 8, 1.3, j % 3); } } } else if (tr.hold < 2.6) { tr.hold += dt; tr.f = clamp(tr.hold / .7); } else if ((tr.fly += dt / 2) >= 1) tr = null; }
  }

  const put = (g, c, x, y, w, h = w) => g.drawImage(c, x - w / 2, y - h / 2, w, h);
  function draw(g, t, beat) {
    if (!art) bake(); g.save(); const pulse = Math.abs(Math.sin(beat * Math.PI));
    if (lone > .01) { g.globalCompositeOperation = 'lighter'; for (const q of TW) { const v = .5 + .5 * Math.cos((beat / 4 - q.ph) * TAU), p = v * v * v; g.globalAlpha = lone * (.16 + .84 * p); put(g, art.tw[q.c], q.x, q.y, q.s * (.62 + .5 * p)); } g.globalCompositeOperation = 'source-over'; }
    // 残った星座
    const n = Math.min(6, concerts); for (let i = 0; i < n; i++) { if (tr && tr.i === i) continue; const s = SHAPES[i], q = SLOT[i], e = HALF + 14, c = art.con[i] || (art.con[i] = bakeCon(s)), dim = tr && q[0] < 0 ? lerp(.12, 1, ease(tr.fly)) : 1; g.globalAlpha = conA * dim * (.8 + .2 * Math.sin(t * .9 + i * 2)); put(g, c, q[0], q[1], e * 2); const b = beat / 2 + i * .37, w = Math.floor(b), k = (w * 5 + i) % s.p.length, f = Math.sin((b - w) * Math.PI); g.globalAlpha = conA * dim * f * .9; put(g, art.tw[i % 3], q[0] + s.p[k][0] * HALF, q[1] + s.p[k][1] * HALF, 26 * (.6 + .4 * f)); }
    // 月：さわると、ゆっくりはずむ
    MOON.forEach((m, i) => { if (m.a < .01) return; const a = ease(m.a * 1.35), sp = Math.exp(-m.b * 1.5) * Math.sin(m.b * 5.2), y = m.y + (1 - ease(m.a)) * (m.thin ? -22 : 34) - 26 * Math.exp(-m.b * 1.7) * Math.abs(Math.sin(m.b * 3.4)), k = 1 + .02 * Math.sin(t * .8), H = m.R * (m.thin ? 5.4 : 5.2) * (1 + .035 * pulse + .16 * Math.exp(-m.b * 1.4)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (m.thin ? .42 : .8); put(g, art.halo, m.x, y, H); g.globalCompositeOperation = 'source-over'; g.globalAlpha = a; g.save(); g.translate(m.x, y); g.rotate(.03 * Math.sin(t * .5) + sp * .1); g.scale(k * (1 + sp * .1), k * (1 - sp * .1)); put(g, art.moon[i], 0, 0, (m.R + 6) * 2); g.restore(); });
    // 描いている途中の星座
    if (tr) { const s = SHAPES[tr.i], f = ease(tr.fly), q = SLOT[tr.i], x = lerp(STAGE.x, q[0], f), y = lerp(STAGE.y, q[1], f) - 40 * Math.sin(f * Math.PI), h = lerp(STAGE.h, HALF, f) * (1 + .1 * Math.sin(tr.f * Math.PI) + (tr.f >= 1 ? .025 * pulse * (1 - f) : 0)); g.globalAlpha = lerp(1, conA, f); g.globalCompositeOperation = 'lighter'; g.globalAlpha *= .3; put(g, glow(s.c, .25), x, y, h * 4.2); g.globalCompositeOperation = 'source-over'; g.globalAlpha = lerp(1, conA, f); drawCon(g, s, x, y, h, tr.k, tr.f); const j = Math.floor(tr.k); if (j < s.e.length) { const e = s.e[j], v = tr.k - j, hx = x + lerp(s.p[e[0]][0], s.p[e[1]][0], v) * h, hy = y + lerp(s.p[e[0]][1], s.p[e[1]][1], v) * h; g.globalCompositeOperation = 'lighter'; put(g, art.tw[0], hx, hy, 58 + 10 * pulse); put(g, glow(s.c, .25), hx, hy, 74); g.globalCompositeOperation = 'source-over'; } }
    g.globalCompositeOperation = 'lighter';
    for (const q of rings) if (q.l > 0 && q.l <= q.m) { const k = 1 - q.l / q.m, z = lerp(q.r0, q.r1, 1 - (1 - k) * (1 - k)) * 2; g.globalAlpha = (1 - k) * .85; put(g, art.ring, q.x, q.y, z); }
    for (const b of bits) if (b.l > 0) { const k = b.l / b.m, a = clamp(k * 2.2), z = b.s * (.7 + .3 * k); g.globalAlpha = a * .75; put(g, glow(HUE[b.c], .25), b.x, b.y, z * 3); }
    g.globalCompositeOperation = 'source-over';
    for (const b of bits) if (b.l > 0) { const k = b.l / b.m, z = b.s * (.6 + .4 * k) * 1.5, c = Math.cos(b.r) * z / 92 * 1, s = Math.sin(b.r) * z / 92; g.globalAlpha = clamp(k * 2.2); g.save(); g.transform(c, s, -s, c, b.x, b.y); put(g, art.star[b.c], 0, 0, 92); g.restore(); }
    g.globalCompositeOperation = 'lighter';
    // 流れ星：尾は、通ってきた道の光のつぶ
    for (const o of shots) { const c = glow(o.color, .25), v = clamp(o.u * 9) * clamp((1 - o.u) * 6); for (let k = 18; k > 0; k--) { const u = o.u - k * .018; if (u < 0) continue; const f = 1 - k / 19; g.globalAlpha = v * f * f * .52; put(g, c, px(o, u), py(o, u), 18 + 66 * f); } for (let k = 2; k < 9; k += 2) { const u = o.u - k * .034; if (u < 0) continue; g.globalAlpha = v * (.35 + .5 * Math.abs(Math.sin(t * 5 + k * 1.7))) * (1 - k / 10); put(g, art.tw[o.h === 1 ? 2 : o.h === 2 ? 1 : 0], px(o, u) + Math.sin(k * 9) * 11, py(o, u) + Math.cos(k * 7) * 11, 24); } g.globalAlpha = v * .62; put(g, c, o.x, o.y, 172 + 14 * pulse); g.globalCompositeOperation = 'source-over'; g.globalAlpha = v; g.save(); g.translate(o.x, o.y); g.rotate(Math.sin(t * 2.2) * .22 - o.s * .12); const z = 36 * 2.6 * (1 + .06 * pulse) * (.5 + .5 * v); put(g, art.star[o.h], 0, 0, z); g.restore(); g.globalCompositeOperation = 'lighter'; }
    g.restore();
  }

  // 流れ星は、見た目よりずっと大きめにさわれる。月と重なったら流れ星が先
  function hit(x, y) { let o = null, d = 96; for (const q of shots) { const e = Math.hypot(q.x - x, q.y - y); if (e < d && q.u > .03) { d = e; o = q; } } if (o) return { type: 'star', x: o.x, y: o.y, o }; for (const m of MOON) if (m.a > .5 && Math.hypot(m.x - x, m.y - y) < m.hit) return { type: 'moon', x: m.x, y: m.y, o: m }; return null; }
  // さわったあとの色を返す（光の音符の色に使える）
  function tap(h) { if (!h) return null; if (h.type === 'moon') { const m = h.o; m.b = 0; ring(m.x, m.y, m.R * .9, m.R * 3.4, 1.9); ring(m.x, m.y, m.R * .9, m.R * 2.6, 1.9, .35); for (let k = 0; k < 7; k++) { const a = Math.random() * TAU; bit(m.x + Math.cos(a) * m.R, m.y + Math.sin(a) * m.R, Math.cos(a) * 60, Math.sin(a) * 60 - 20, 8 + Math.random() * 6, 1.4, 0); } return '#fff0c4'; } const i = shots.indexOf(h.o); if (i < 0) return null; shots.splice(i, 1); const o = h.o; ring(o.x, o.y, 24, 170, 1); for (let k = 0; k < 18; k++) { const a = k / 18 * TAU + Math.random() * .3, v = 110 + Math.random() * 190; bit(o.x, o.y, Math.cos(a) * v, Math.sin(a) * v - 40, 13 + Math.random() * 15, 1.1 + Math.random() * .7, k % 4 ? o.h : (o.h + 1) % 3); } return o.color; }
  return { resize, update, draw, shoot, hit, tap, trace, get tracing() { return !!tr; }, get concerts() { return concerts; }, set concerts(n) { concerts = Math.max(0, n | 0); } };
})();

// ほたる：黄緑の光の玉。動物をよけて草地を8の字にただよい、指について来る。体に重なる時は、うしろを通ったようにうすくなる。
globalThis.Flies = (() => {
  const { TAU, clamp, lerp, ease, rng, glow } = U, N = 16, COL = ['#cdf66a', '#e2f77e', '#a8f08a'], r = rng(61);
  // ただよう場所 [x, y, よこはば, たてはば]：動物の席・しげみ・きのこのすき間（木の下と、手前の草むら）。前から順に使う
  const HOME = [[-330, 480, 84, 16], [420, 925, 62, 18], [-330, 922, 76, 20], [400, 476, 76, 16], [20, 935, 70, 16], [318, 826, 24, 22], [-306, 858, 28, 28], [22, 530, 38, 26], [510, 464, 60, 12], [-520, 466, 56, 12], [160, 944, 60, 8], [-215, 478, 42, 10], [280, 482, 46, 12], [-120, 942, 60, 10], [-30, 562, 28, 22], [590, 472, 40, 10]];
  // st: 0 かくれている／1 ただよう／2 指について行く
  const F = Array.from({ length: N }, (_, i) => ({ i, st: 0, w: .2 + i * .3, a: 0, k: 0, x: 0, y: 560, fx: 0, fy: 560, id: null, hx: HOME[i][0], hy: HOME[i][1], A: HOME[i][2], B: HOME[i][3], ox: 0, oy: 0, d: 1, v: .34 + r() * .22, ph: r() * TAU, bl: 1.1 + r() * .9, c: COL[i % 3] }));
  const chain = []; let count = 0;
  const leave = f => { const i = chain.indexOf(f); if (i >= 0) chain.splice(i, 1); f.id = null; };
  // 動物の体（さわれる範囲と同じだ円。しげみからのぞく顔も）から押し出す量を px, py に、いちばん近い体までの近さを near に入れる（1＝体のふち）
  let px = 0, py = 0, near = 9;
  function bodies(x, y) { px = py = 0; near = 9; const G = globalThis.Game; if (!G || !G.list || !G.depth) return; for (const a of G.list) { if (!a.on && a.spot >= 0 && a.peek > 0 && G.spotOf) { const q = G.spotOf(a.spot), R = 118 * Math.max(.6, q.s), dx = (x - q.x) / R, dy = (y - (q.y - 88 * q.s)) / R, n = Math.hypot(dx, dy) || .01; if (n < near) near = n; if (n < 1.3) { px += dx / n * (1.3 - n) * R; py += dy / n * (1.3 - n) * R; } continue; } const d = a.on && Animals.all[a.id]; if (!d) continue; const k = G.depth(a.y) * (d.size || 1), h = Math.min(d.h || 200, 240) * k, rx = Math.max(72, 82 * k) + 8, ry = Math.max(82, h * .62) + 8, dx = (x - a.x) / rx, dy = (y - (a.y - h * .46 - (a.air || 0))) / ry, n = Math.hypot(dx, dy) || .01; if (n < near) near = n; if (n < 1.3) { px += dx / n * (1.3 - n) * rx; py += dy / n * (1.3 - n) * ry; } }
    // しげみときのこの上も空ける（指がそちらに取られて、ほたるが付いて来なくなるため）
    for (const q of World.HIDE) { const rx = 132 * q.s, ry = 111 * q.s, dx = (x - q.x) / rx, dy = (y - (q.y - 60 * q.s)) / ry, n = Math.hypot(dx, dy) || .01; if (n < 1.08) { px += dx / n * (1.08 - n) * rx; py += dy / n * (1.08 - n) * ry; } }
    const M = globalThis.Flora && Flora.mush; if (M) for (const m of M) { const R = 78 * m.size, dx = (x - m.x) / R, dy = (y - (m.y - 42 * m.size)) / R, n = Math.hypot(dx, dy) || .01; if (n < 1.35) { px += dx / n * (1.35 - n) * R; py += dy / n * (1.35 - n) * R; } } }
  function update(dt, t, fingers) {
    for (const f of F) {
      if (f.st) { bodies(f.x, f.y); const to = lerp(f.st === 2 ? .5 : .12, 1, clamp((near - .78) / .3)); f.d += (to - f.d) * (1 - Math.exp(-dt * 6)); }
      const want = f.i < count; if (f.st === 0) { f.a = Math.max(0, f.a - dt * 4); if (want && (f.w -= dt) <= 0) { f.st = 1; f.k = 0; f.fx = f.x = (r() < .5 ? -1 : 1) * (50 + r() * 34); f.fy = f.y = 500 + r() * 40; f.a = 0; } continue; }
      f.a = clamp(f.a + (want ? dt / .9 : -dt / .9)); if (!want && f.a <= 0) { leave(f); f.st = 0; f.w = .3 + r() * 2; continue; }
      if (f.st === 1) { f.k = Math.min(1, f.k + dt / 3); const q = t * f.v + f.ph, e = ease(f.k), x = f.hx + Math.sin(q) * f.A, y = f.hy + Math.sin(q * 2) * f.B, s = 1 - Math.exp(-dt * 2); bodies(x + f.ox * .5, y + f.oy * .5); f.ox += (px - f.ox) * s; f.oy += (py - f.oy) * s; f.x = lerp(f.fx, x + f.ox, e); f.y = lerp(f.fy, clamp(y + f.oy, 456, 952), e) - Math.sin(e * Math.PI) * 26; if (want && fingers) for (const p of fingers) if (Math.hypot(p.x - f.x, p.y - f.y) < 90) { f.st = 2; f.id = p.id; chain.push(f); break; } }
      else { let on = false; if (fingers) for (const p of fingers) if (p.id === f.id) on = true; if (!on) { leave(f); f.st = 1; f.k = 0; f.fx = f.x; f.fy = f.y; } }
    }
    // 前の光を追いかけて、1れつにつらなる
    if (fingers) for (const p of fingers) { let ax = p.x, ay = p.y, gap = 46; for (const f of chain) if (f.id === p.id) { const dx = f.x - ax, dy = f.y - ay, d = Math.hypot(dx, dy) || 1, s = 1 - Math.exp(-dt * 13), tx = ax + dx / d * gap, ty = ay + dy / d * gap; f.x += (tx - f.x) * s; f.y += (ty - f.y) * s; ax = f.x; ay = f.y; gap = 34; } }
  }
  function release(id) { const o = []; for (let i = 0; i < chain.length; i++) { const f = chain[i]; if (f.id !== id) continue; o.push({ x: f.x, y: f.y, color: f.c }); chain.splice(i--, 1); f.id = null; f.st = 0; f.w = 2 + r() * 3; f.a = 0; } return o; }
  function draw(g, t) {
    g.save();
    for (const f of F) { const A = f.a * f.d; if (A < .01) continue; const on = f.st === 2, d = .78 + clamp((f.y - 480) / 420) * .45, b = on ? .92 + .08 * Math.sin(t * 6 + f.ph) : .68 + .32 * (.5 + .5 * Math.sin(t * f.bl + f.ph)), y = f.y + (on ? Math.sin(t * 5 + f.ph * 3) * 4 : 0), c = glow(f.c, .22); let z = 160 * d; g.globalCompositeOperation = 'lighter'; g.globalAlpha = A * b * .16; g.drawImage(c, f.x - z / 2, y + 36 * d - z * .13, z, z * .26); g.globalCompositeOperation = 'source-over'; z = 114 * d * (.72 + .28 * b); g.globalAlpha = A * b * .92; g.drawImage(c, f.x - z / 2, y - z / 2, z, z); g.globalCompositeOperation = 'lighter'; g.globalAlpha = A * b * .16; g.drawImage(c, f.x - z / 2, y - z / 2, z, z); z = 24 * d; g.globalAlpha = A * (.25 + .4 * b); g.drawImage(c, f.x - z / 2, y - z / 2, z, z); }
    g.restore();
  }
  return { update, release, draw, list: F, get count() { return count; }, set count(n) { count = clamp(n | 0, 0, N); } };
})();
