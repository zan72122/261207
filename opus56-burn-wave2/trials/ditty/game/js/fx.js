'use strict';
// 光：木にたまる灯りの実・飛ぶ音符・花火・花びら。絵は resize() のあと1回だけ描き、あとは使い回す。
// 毎コマの使い捨てを避けるため、粒・音符・花火はあらかじめ用意した入れ物を使い回す。
globalThis.FX = (() => {
  const { TAU, clamp, lerp, ease, back, rng, cv, hex, rgb, mix, col, shade, blob, ell, star, note } = U;
  const R = rng(20261230), MAX = 500, MAXORB = 60, MAXFW = 7, FWN = 56, CREAM = '#ffe9a8', GOLD = '#ffd873', L = World.LAMPS, NL = L.length;
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  // 季節ごとの花の色（うすい・ふつう・こい・しべ）
  const BLOOM = [['#ffe2ec', '#ffbcd4', '#ff94ba', '#ffe48a'], ['#fffbe6', '#fff0ae', '#ffd45e', '#ff9d5c'], ['#fff2d2', '#ffd08a', '#ff9f6a', '#fff0a0'], ['#f6f6ff', '#dcdcff', '#b4c4ff', '#ffe9a8']];

  // ---- 絵の使い回し：同じ種類・同じ色は1枚だけ ----
  let sprites = new Map();
  function sprite(kind, color, w, h, draw, fine = 1.2) { const key = kind + color; let s = sprites.get(key); if (s) return s; if (sprites.size > 260) sprites.clear(); const z = World.S * fine, c = cv(w * z, h * z), g = c.getContext('2d'); g.scale(z, z); g.translate(w / 2, h / 2); draw(g); s = { c, w, h, x: -w / 2, y: -h / 2 }; sprites.set(key, s); return s; }
  const hue = c => typeof c === 'string' && c[0] === '#' && c.length === 7 ? c : CREAM;

  // 灯りの実。直径24で描き、上（糸の先）が y=-13 に来る
  function lampSprite(color, shape, half) {
    return sprite((half ? 'half' : 'lamp') + shape, color, 46, 56, g => {
      const c0 = hex(color), c = half ? [c0[0] * .86, c0[1] * .74, c0[2] * .82] : c0, pale = half ? mix(c0, [255, 244, 208], .55) : mix(c, [255, 252, 232], .72), deep = shade(mix(c, [255, 90, 60], .12), -.24), rim = col(shade(c, -.42), .85);
      const fill = (cx, cy, r) => { const q = g.createRadialGradient(cx - r * .12, cy, r * .08, cx, cy, r); q.addColorStop(0, rgb(pale)); q.addColorStop(half ? .3 : .42, rgb(mix(pale, c, .72))); q.addColorStop(half ? .62 : .8, rgb(c)); q.addColorStop(1, rgb(deep)); return q; };
      g.lineJoin = g.lineCap = 'round'; g.strokeStyle = rim; g.lineWidth = 1.5;
      if (shape === 0) { // ちょうちん
        g.fillStyle = col(shade(c, -.5)); g.beginPath(); g.moveTo(0, 12); g.lineTo(0, 18); g.stroke(); ell(g, 0, 19, 2, 3); g.fill();
        ell(g, 0, 1, 13, 11.4); g.fillStyle = fill(0, 1, 13.5); g.fill(); g.stroke(); g.save(); g.clip(); g.strokeStyle = col(shade(c, -.3), .5); g.lineWidth = 1.1; for (const k of [4.4, 9.6]) { ell(g, 0, 1, k, 12); g.stroke(); } g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 1, 9.6, PI * 1.08, PI * 1.38); g.stroke(); g.restore();
        g.fillStyle = col(shade(c, -.5)); for (const y of [-11, 12]) { g.beginPath(); g.moveTo(-5.5, y - 1.8); g.lineTo(5.5, y - 1.8); g.lineTo(4.6, y + 1.8); g.lineTo(-4.6, y + 1.8); g.closePath(); g.fill(); }
      } else if (shape === 1) { // 星
        star(g, 0, 2, 13.4, .54); g.lineWidth = 6; g.strokeStyle = rim; g.stroke(); g.lineWidth = 3.4; g.strokeStyle = rgb(c); g.stroke(); g.fillStyle = fill(0, 2, 14); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, -3.4, -3, 2.6, 1.6, -.7); g.fill();
      } else if (shape === 2) { // しずく
        g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(3, -6, 11.6, -1, 11.6, 6); g.bezierCurveTo(11.6, 13, 6.4, 17, 0, 17); g.bezierCurveTo(-6.4, 17, -11.6, 13, -11.6, 6); g.bezierCurveTo(-11.6, -1, -3, -6, 0, -14); g.closePath(); g.fillStyle = fill(0, 6, 15); g.fill(); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 6, 7.6, PI * .86, PI * 1.2); g.stroke();
      } else { // 音符
        const N = (d, f) => { g.fillStyle = f; for (let k = 0; k < 8; k++) note(g, -1 + cos(k * PI / 4) * d, 3 + sin(k * PI / 4) * d, 1.12); };
        N(2.4, rim); N(1.3, rgb(c)); g.fillStyle = rgb(mix(c, pale, .75)); note(g, -1, 3, 1.05); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, -9.4, 11, 2.4, 1.5, -.5); g.fill();
      }
    });
  }
  const budSprite = lit => sprite(lit ? 'budB' : 'budA', '', 18, 22, g => { const f = (k, c) => { blob(g, [[0, -8 * k], [4.6 * k, 0], [3.7 * k, 5.4 * k], [0, 7.2 * k], [-3.7 * k, 5.4 * k], [-4.6 * k, 0]]); g.fillStyle = c; g.fill(); }; if (lit) { f(1.12, 'rgba(214,140,110,.55)'); f(.98, '#ffe9b4'); g.fillStyle = '#fffdf2'; } else { f(1.05, 'rgba(120,70,120,.2)'); f(.92, 'rgba(255,240,222,.34)'); g.fillStyle = 'rgba(255,252,240,.4)'; } ell(g, -1.3, .4, 1.3, 2.7, .2); g.fill(); g.fillStyle = lit ? '#a9b866' : 'rgba(150,170,110,.5)'; for (const q of [-1, 1]) { ell(g, q * 1.9, -6.4, 3, 1.5, q * .6); g.fill(); } });
  // 光の音符：にじみ → 色のふち → 明るい芯。どの背景でも音符のかたちに見える
  const noteSprite = color => sprite('note', color, 64, 68, g => { const c = hex(color); g.translate(-2, 3); const N = (d, f, k = 12) => { g.fillStyle = f; for (let i = 0; i < k; i++) note(g, cos(i * TAU / k) * d, sin(i * TAU / k) * d, 1.4); }; N(6, rgb(c, .05)); N(4.4, rgb(c, .09)); N(3, rgb(shade(c, -.3), .5)); N(2.2, rgb(c)); g.fillStyle = rgb(mix(c, [255, 255, 246], .62)); note(g, 0, 0, 1.36); g.fillStyle = '#fffdf4'; ell(g, -10.4, 10.6, 3.4, 2, -.5); g.fill(); });
  const starSprite = color => sprite('star', color, 24, 24, g => { g.fillStyle = col(color, .55); star(g, 0, 0, 11.5, .36, 4); g.fill(); g.fillStyle = col(color); star(g, 0, 0, 10, .3, 4); g.fill(); g.fillStyle = '#fffdf0'; star(g, 0, 0, 7.5, .27, 4); g.fill(); });
  const petalSprite = color => sprite('petal', color, 26, 26, g => { const c = hex(color), q = g.createLinearGradient(0, 10, 0, -11); q.addColorStop(0, rgb(shade(c, -.1))); q.addColorStop(.45, rgb(c)); q.addColorStop(1, rgb(mix(c, [255, 255, 255], .6))); g.fillStyle = q; g.beginPath(); g.moveTo(0, 11); g.bezierCurveTo(-10, 4, -9, -8, -3.4, -11); g.quadraticCurveTo(-1, -10.4, 0, -7.6); g.quadraticCurveTo(1, -10.4, 3.4, -11); g.bezierCurveTo(9, -8, 10, 4, 0, 11); g.fill(); });
  const fwSprite = color => sprite('fw', color, 280, 280, g => { const c = hex(color); for (let k = 0; k < 5; k++) { g.save(); g.rotate(k * TAU / 5 + PI / 2); const q = g.createRadialGradient(0, -70, 6, 0, -66, 72); q.addColorStop(0, rgb(c, .1)); q.addColorStop(.7, rgb(c, .3)); q.addColorStop(1, rgb(c, 0)); g.fillStyle = q; blob(g, [[0, -14], [30, -52], [42, -92], [22, -126], [0, -132], [-22, -126], [-42, -92], [-30, -52]]); g.fill(); g.restore(); } }, .5);
  const leafSprite = color => sprite('leaf', color, 30, 20, g => { const c = hex(color), q = g.createLinearGradient(-12, -6, 12, 6); q.addColorStop(0, rgb(shade(c, .3))); q.addColorStop(1, rgb(shade(c, -.22))); g.fillStyle = q; g.beginPath(); g.moveTo(-13, 0); g.bezierCurveTo(-6, -9, 6, -8, 13, 1); g.bezierCurveTo(5, 8, -6, 7, -13, 0); g.fill(); g.strokeStyle = col(shade(c, -.4), .5); g.lineWidth = 1; g.beginPath(); g.moveTo(-13, 0); g.quadraticCurveTo(0, -2, 10, 1); g.stroke(); });
  const ringSprite = color => sprite('ring', color, 100, 100, g => { const c = hex(color), q = g.createRadialGradient(0, 0, 32, 0, 0, 49); q.addColorStop(0, rgb(c, 0)); q.addColorStop(.5, rgb(c, .3)); q.addColorStop(.66, rgb(c, .95)); q.addColorStop(.75, rgb(mix(c, [255, 255, 255], .75), 1)); q.addColorStop(.84, rgb(c, .85)); q.addColorStop(1, rgb(c, 0)); g.fillStyle = q; g.fillRect(-50, -50, 100, 100); });
  // 木に咲く花。v はこさの違い、rot は向きの違い
  function flowerSprite(season, v, rot) {
    const P = BLOOM[season];
    return sprite('flower' + season + v + rot, '', 68, 70, g => {
      const base = hex(P[[1, 0, 2][v]]), tip = mix(base, [255, 255, 255], v === 2 ? .3 : .42), core = mix(hex(P[2]), base, v === 2 ? .1 : .3);
      const petal = (r, w) => { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w * .55, -r * .22, -w, -r * .78, -w * .42, -r); g.quadraticCurveTo(-w * .14, -r * .98, 0, -r * .84); g.quadraticCurveTo(w * .14, -r * .98, w * .42, -r); g.bezierCurveTo(w, -r * .78, w * .55, -r * .22, 0, 0); };
      const each = f => { for (let k = 0; k < 5; k++) { g.save(); g.rotate(rot * TAU / 15 + k * TAU / 5); f(); g.restore(); } };
      g.save(); g.translate(1.5, 4); g.fillStyle = 'rgba(70,30,96,.2)'; each(() => { petal(29, 17); g.fill(); }); g.restore();
      each(() => { petal(28, 16.5); const q = g.createLinearGradient(0, 0, 0, -28); q.addColorStop(0, rgb(core)); q.addColorStop(.5, rgb(base)); q.addColorStop(1, rgb(tip)); g.fillStyle = q; g.fill(); g.strokeStyle = rgb(shade(base, -.16), .55); g.lineWidth = .9; g.stroke(); });
      g.strokeStyle = col(P[2], .9); g.lineWidth = 1.1; g.fillStyle = P[3]; for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + .3, d = 9 + k % 2 * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a) * d, sin(a) * d); g.stroke(); ell(g, cos(a) * d, sin(a) * d, 1.8); g.fill(); } ell(g, 0, 0, 3.4); g.fill();
    });
  }

  // いまの座標変換を1回だけ読み、あとは数だけで置く（save/restore をくり返さない）
  let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
  const hold = g => { const m = g.getTransform(); A = m.a; B = m.b; C = m.c; D = m.d; E = m.e; F = m.f; };
  const put = (g, s, x, y, rot, sx, sy) => { const c = cos(rot), n = sin(rot), a = c * sx, b = n * sx, p = -n * sy, d = c * sy; g.setTransform(A * a + C * b, B * a + D * b, A * p + C * d, B * p + D * d, A * x + C * y + E, B * x + D * y + F); g.drawImage(s.c, s.x, s.y, s.w, s.h); };
  const home = g => g.setTransform(A, B, C, D, E, F);
  const dot = (g, img, x, y, r) => g.drawImage(img, x - r, y - r, r * 2, r * 2);

  // ---- 粒：500個まで（花火の粒もふくむ） ----
  const SPARK = 0, STAR = 1, PETAL = 2, LEAF = 3, NOTE = 4, RING = 5;
  const pool = Array.from({ length: MAX }, () => ({ k: 0, x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 0, age: 0, life: 1, size: 1, rot: 0, vr: 0, ph: 0, end: 0, sp: null })); let n = 0, cur = 0;
  // soft＝空きがなければあきらめる粒（花びら・落ち葉・星くず）。花火が上がっている間は、5つぶんの空きを残しておく
  function add(k, x, y, sp, size, life, soft) { const room = MAX - fwn * FWN, lim = soft ? (fwn ? Math.min(room, MAX - 5 * FWN) : MAX) - 40 : room; let p; if (n < lim) p = pool[n++]; else if (soft || !n) return null; else p = pool[cur = (cur + 1) % n]; p.k = k; p.x = x; p.y = y; p.sp = sp; p.size = size; p.life = life; p.vx = p.vy = p.g = p.drag = p.age = p.vr = p.end = 0; p.rot = 0; p.ph = R() * TAU; return p; }
  function burst(x, y, color, count = 14) { color = hue(color); const gl = U.glow(color), st = starSprite(color), a0 = R() * TAU; count = Math.min(count, 60); for (let i = 0; i < count; i++) { const a = a0 + i * TAU / count + (R() - .5) * .5, v = 130 + R() * 230, s = i % 3 === 0, p = add(s ? STAR : SPARK, x, y, s ? st : gl, s ? .7 + R() * .8 : 7 + R() * 8, .55 + R() * .5); if (!p) return; p.vx = cos(a) * v; p.vy = sin(a) * v - 60; p.g = 260; p.drag = 3.2; p.vr = (R() - .5) * 6; } }
  function rise(x, y, color) { const p = add(NOTE, x + (R() - .5) * 26, y, noteSprite(hue(color)), .72 + R() * .34, 1.5 + R() * .4); if (p) { p.vy = -150; p.drag = .7; p.vx = (R() - .5) * 40; } }
  function ring(x, y, color, size = 1) { color = hue(color); const s = ringSprite(color); let p = add(RING, x, y, s, 1.5 * size, .5); p = p && add(RING, x, y, s, 1 * size, .62); if (p) p.age = -.09; }
  function petals(count, color) { const P = BLOOM[World.season % 4], W = World.W; for (let i = 0; i < count; i++) { const p = add(PETAL, (R() - .5) * (W + 200), -30 - R() * 40, petalSprite(color ? hue(color) : P[R() * 3 | 0]), .8 + R() * .75, 9 + R() * 3, true); if (!p) return; p.age = -R() * Math.min(4, count / 40); p.vy = 95 + R() * 70; p.vx = 16 + R() * 26; p.vr = (R() - .5) * 3; p.rot = R() * TAU; } }
  const treePetal = c => { const b = FL[R() * FL.length | 0], p = add(PETAL, b.x, b.y + 10, petalSprite(c), .7 + R() * .6, 4.5 + R() * 2, true); if (p) { p.vy = 60 + R() * 50; p.vx = (R() - .4) * 60; p.vr = (R() - .5) * 3; p.rot = R() * TAU; } };
  function leaves(count, color) { const s = hex(World.SEASON[World.season % 4][0]), c = color ? hue(color) : '#' + s.map(v => (v | 0).toString(16).padStart(2, '0')).join(''); for (let i = 0; i < count; i++) { const b = FL[R() * FL.length | 0], p = add(LEAF, b.x, b.y + 20, leafSprite(c), .7 + R() * .6, 5 + R() * 2, true); if (!p) return; p.age = -R() * .8; p.vy = 80 + R() * 50; p.vx = (R() - .5) * 70; p.vr = (R() - .5) * 2.6; p.rot = R() * TAU; p.end = 590 + R() * 180; } }

  function stepParticles(dt) {
    for (let i = 0; i < n; i++) {
      const p = pool[i]; p.age += dt; if (p.age < 0) continue;
      if (p.age >= p.life || p.y > 1040) { pool[i] = pool[--n]; pool[n] = p; i--; continue; }
      const e = p.drag ? Math.max(0, 1 - p.drag * dt) : 1; p.vx *= e; p.vy = p.vy * e + p.g * dt; let vx = p.vx;
      if (p.k === PETAL || p.k === LEAF) { if (p.end && p.y > p.end) { p.life = Math.min(p.life, p.age + .9); p.end = 0; p.vx = p.vy = p.vr = 0; p.k = -LEAF; } else { vx += sin(p.age * 2.3 + p.ph) * 62; p.y += sin(p.age * 4.6 + p.ph) * 18 * dt; } } else if (p.k === NOTE) vx += sin(p.age * 4 + p.ph) * 46;
      p.x += vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    }
  }

  // ---- 光の音符：ふわっと浮いてから、弧を描いて実へ。onHit があれば、灯すのは受け取った側にまかせる ----
  const orbs = Array.from({ length: MAXORB }, () => ({ on: false, i: -1, x: 0, y: 0, ax: 0, ay: 0, bx: 0, by: 0, tx: 0, ty: 0, t: 0, T: 1, wait: 0, color: CREAM, sp: null, gl: null, fill: '', fill2: '', hit: null, dust: 0, no: 0 })); let on = 0, serial = 0;
  function orb(x, y, color, index, opt) {
    let o = null, old = null; for (const q of orbs) { if (!q.on) { o = q; break; } if (!old || q.no < old.no) old = q; } if (!o) { arrive(old); return orb(x, y, color, index, opt); } // 満員なら、いちばん古い音符をすぐ届ける
    color = hue(color); const i = index == null || !L[index] ? -1 : index, l = i < 0 ? null : L[i], tx = l ? l.x : (R() - .5) * 60, ty = l ? l.y + l.l + 13 * l.s : 250, side = (x < tx ? -1 : 1) * (.5 + R() * .7), dist = Math.hypot(tx - x, ty - y);
    o.on = true; on++; o.no = ++serial; o.i = i; o.x = x; o.y = y; o.tx = tx; o.ty = ty; o.ax = x + side * 95; o.ay = y - 150 - R() * 50; o.bx = tx + side * (50 + dist * .16); o.by = ty - 40 - dist * .1; o.t = 0; o.T = .78 + clamp(dist / 900) * .22; o.wait = opt && opt.delay || 0; o.hit = opt && opt.onHit || null; o.color = color; o.sp = noteSprite(color); o.gl = U.glow(color, .08); o.fill = col(color, .22); o.fill2 = col(color, .8); o.dust = 0;
  }
  let ox = 0, oy = 0;
  function at(o, u) { u = clamp(u); const w = .42 * u + .58 * u * u * u * (2 - u), v = 1 - w, a = v * v * v, b = 3 * v * v * w, c = 3 * v * w * w, d = w * w * w; ox = a * o.x + b * o.ax + c * o.bx + d * o.tx; oy = a * o.y + b * o.ay + c * o.by + d * o.ty; }
  function arrive(o) { o.on = false; on--; const f = o.hit; o.hit = null; if (o.i >= 0) { if (!f) setLit(o.i, o.color); burst(o.tx, o.ty, o.color, 5); } else { ring(o.tx, o.ty, o.color, .6); burst(o.tx, o.ty, o.color, 5); } if (f) f(o.i, o.color); }
  function stepOrbs(dt) { for (const o of orbs) { if (!o.on) continue; if (o.wait > 0) { o.wait -= dt; continue; } o.t += dt; if (o.t >= o.T) { arrive(o); continue; } if ((o.dust -= dt) < 0) { o.dust = .07 + on * .003; at(o, o.t / o.T); const p = add(SPARK, ox, oy, o.gl, 5 + R() * 5, .5, true); if (p) { p.vx = (R() - .5) * 50; p.vy = 14; p.g = 60; } } } }

  // 先の細い帯（音符の尾・指のあと）
  const bx = new Float32Array(48), by = new Float32Array(48), bw = new Float32Array(48);
  function ribbon(g, m, k) { if (m < 2) return; g.beginPath(); for (let s = 1, i = 0; i >= 0;) { const a = Math.max(0, i - 1), b = Math.min(m - 1, i + 1), dx = bx[b] - bx[a], dy = by[b] - by[a], q = bw[i] * k * s / (Math.hypot(dx, dy) || 1); g.lineTo(bx[i] - dy * q, by[i] + dx * q); if (s > 0) { if (i === m - 1) s = -1; else i++; } else i--; } g.closePath(); g.fill(); }
  function drawTails(g) {
    if (!on) return; for (const o of orbs) { if (!o.on || o.wait > 0) continue; const u = o.t / o.T, m = 13; for (let k = 0; k < m; k++) { at(o, u - k * .027); bx[k] = ox; by[k] = oy; bw[k] = 7 * (1 - k / m) * clamp(u * 6); } g.fillStyle = o.fill; ribbon(g, m, 1.7); g.fillStyle = o.fill2; ribbon(g, m, .85); g.fillStyle = 'rgba(255,252,236,.72)'; ribbon(g, m - 4, .32); }
  }
  function drawHalos(g) { if (!on) return; for (const o of orbs) { if (!o.on || o.wait > 0) continue; at(o, o.t / o.T); dot(g, o.gl, ox, oy, 46); } }
  function drawNotes(g) { if (!on) return; for (const o of orbs) { if (!o.on || o.wait > 0) continue; const u = o.t / o.T, s = 1.12 * back(u * 4.5) * (u > .84 ? 1 - (u - .84) * 2.6 : 1); at(o, u); put(g, o.sp, ox, oy, sin(o.t * 9 + o.no) * .28, s, s); } home(g); }

  // ---- 灯りの実 ----
  const lit = new Array(NL).fill(undefined), power = new Array(NL).fill(0), pop = new Float32Array(NL).fill(9), amp = new Float32Array(NL), lsp = new Array(NL).fill(null), lgl = new Array(NL).fill(null), lx = new Float32Array(NL), ly = new Float32Array(NL), la = new Float32Array(NL), high = new Float32Array(NL), SHAPE = L.map((_, i) => (i + (i >> 2) * 3 + (i >> 4)) % 4);
  { let a = 1e9, b = -1e9; for (const l of L) { a = Math.min(a, l.y + l.l); b = Math.max(b, l.y + l.l); } L.forEach((l, i) => high[i] = (b - l.y - l.l) / (b - a)); }
  let bl = 0, waveT = 9, clearing = null;
  // k＝灯りの強さ（0.5 で半分、1 で満灯、色なしで消す）。強くなった時だけ、ぽんっとふくらむ
  function setLit(i, color, k = 1) {
    const l = L[i]; if (!l) return; if (!color || k <= 0) { lit[i] = undefined; power[i] = 0; pop[i] = 9; return; } if (clearing) return;
    color = hue(color); k = k < 1 ? .5 : 1; const up = k > power[i]; if (lit[i] === color && power[i] === k) return; lit[i] = color; power[i] = k; lsp[i] = lampSprite(color, SHAPE[i], k < 1); lgl[i] = U.glow(color, .1); if (!up) return;
    pop[i] = 0; amp[i] = k < 1 ? .34 : .95; if (k < 1) return; const x = l.x, y = l.y + l.l + 13 * l.s, st = starSprite(color), a0 = R() * TAU; ring(x, y, color, 1.05);
    for (let j = 0; j < 15; j++) { const big = j % 3 < 2, a = a0 + j * TAU / 15, v = big ? 190 + R() * 130 : 110 + R() * 90, p = add(big ? STAR : SPARK, x, y, big ? st : lgl[i], big ? .6 + R() * .7 : 9 + R() * 6, .6 + R() * .5); if (!p) break; p.vx = cos(a) * v; p.vy = sin(a) * v - 30; p.g = 150; p.drag = 3.4; p.vr = (R() - .5) * 5; }
  }
  function wave() { waveT = 0; }
  function clearLamps(done) { for (const o of orbs) if (o.on) o.i = -1; if (clearing) { const f = clearing.done; clearing.done = () => { if (f) f(); if (done) done(); }; } else clearing = { t: 0, done }; }
  function stepClear(dt) { if (!clearing) return; clearing.t += dt; let left = 0; for (let i = 0; i < NL; i++) { if (!lit[i]) continue; if (clearing.t < .1 + (1 - high[i]) * .75 + (L[i].ph % 1) * .35) { left++; continue; } const c = lit[i], x = lx[i], y = ly[i]; lit[i] = undefined; power[i] = 0; const s = petalSprite(c); for (let k = 0; k < 3; k++) { const p = add(PETAL, x + (R() - .5) * 16, y + (R() - .5) * 12, s, .65 + R() * .5, 2.6 + R() * 1.8, true); if (p) { p.vx = (R() - .5) * 130; p.vy = 50 + R() * 70; p.vr = (R() - .5) * 4; p.rot = R() * TAU; } } const q = add(SPARK, x, y, lgl[i], 26, .5, true); if (q) q.vy = -30; } if (!left && clearing.t > .3) { const f = clearing.done; clearing = null; if (f) f(); } }

  function drawLamps(g, t, beat) {
    const b = beat || 0, hop = 1 - abs(sin(b * PI)), wind = sin(t * .7) * .05; let any = 0, bud = 0;
    for (let i = 0; i < NL; i++) { const l = L[i], a = la[i] = wind + sin(t * 1.25 + l.ph) * .075 + (lit[i] ? sin(b * PI + l.ph) * .035 : 0), len = lit[i] ? l.l : l.l * .55; lx[i] = l.x + sin(a) * (len + 13 * l.s); ly[i] = l.y + cos(a) * (len + 13 * l.s); any += power[i]; }
    // 糸：まだの実と灯った実を、それぞれ1本の道でまとめて引く
    g.lineCap = 'round'; for (let q = 0; q < 2; q++) { g.beginPath(); for (let i = 0; i < NL; i++) { if (!!lit[i] !== !!q) continue; const l = L[i], len = (q ? l.l : l.l * .55 + 13 * l.s - 7); g.moveTo(l.x, l.y); g.lineTo(l.x + sin(la[i]) * len, l.y + cos(la[i]) * len); } g.globalAlpha = q ? 1 : 1 - clamp(bl * 1.3); g.strokeStyle = q ? 'rgba(255,240,206,.62)' : 'rgba(255,246,220,.2)'; g.lineWidth = q ? 1.5 : 1.1; g.stroke(); }
    // つぼみ。いまの段だけ、またたく
    const dim = budSprite(false), bri = budSprite(true), show = 1 - clamp(bl * 1.3); g.globalAlpha = show; for (let i = 0; i < NL; i++) if (!lit[i] && L[i].tier !== api.tier) put(g, dim, lx[i], ly[i], -la[i], L[i].s, L[i].s);
    home(g); g.globalCompositeOperation = 'lighter'; const cg = U.glow(CREAM); for (let i = 0; i < NL; i++) if (!lit[i] && L[i].tier === api.tier) { g.globalAlpha = show * (.16 + .34 * (.5 + .5 * sin(t * 2.6 + L[i].ph * 2))); dot(g, cg, lx[i], ly[i], 21); }
    // 灯りのにじみ：数が増えるほど1つずつは控えめにして、白くとばさない
    if (any) { g.globalAlpha = (.05 + .12 * clamp(any / NL)) * (.85 + .15 * hop) * (1 - .4 * bl); g.drawImage(U.glow('#ff9a62', .02), -560, -105, 1120, 650); }
    const base = lerp(.72, .4, clamp(any / 90)) * (1 - .45 * bl), wp = waveT / 1.2 * 1.36 - .18;
    for (let i = 0; i < NL; i++) { if (!lit[i]) continue; const d = (wp - high[i]) / .15, w = waveT < 1.3 ? Math.exp(-d * d) : 0, p = pop[i] < .7 ? (1 - pop[i] / .7) * amp[i] : 0, h = power[i] < 1, tw = h && L[i].tier === api.tier ? .5 + .5 * sin(t * 2.6 + L[i].ph * 2) : 0; g.globalAlpha = Math.min(1, base * (h ? .3 + tw * .5 : .86 + hop * .28 + .1 * sin(t * 2 + L[i].ph)) + w * .2 + p * .45); dot(g, lgl[i], lx[i], ly[i], ((h ? 32 + tw * 5 : 44) + w * 12 + p * 34) * L[i].s); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < NL; i++) { const s = L[i].s; if (!lit[i]) { if (L[i].tier === api.tier) { const k = .5 + .5 * sin(t * 2.6 + L[i].ph * 2); g.globalAlpha = show * (.62 + .38 * k); put(g, bri, lx[i], ly[i], -la[i], s * (1.05 + k * .16), s * (1.05 + k * .16)); g.globalAlpha = 1; } continue; } const d = (wp - high[i]) / .15, w = waveT < 1.3 ? Math.exp(-d * d) : 0, q = pop[i], z = q < .9 ? 1 + amp[i] * Math.exp(-q * 5.6) * cos(q * 14.5) * clamp(q * 16 + .2) : 1, h = power[i] < 1 ? .8 + (L[i].tier === api.tier ? .05 * sin(t * 2.6 + L[i].ph * 2) : 0) : 1, e = s * z * h * (1 + w * .42 + hop * .035 + bl * .12); put(g, lsp[i], lx[i], ly[i], -la[i] * 1.5, e, e); }
    home(g);
  }

  // ---- 満開：木の葉の上に、下から上へ咲く花 ----
  const FL = (() => { const r = rng(31), o = []; for (let k = 0; k < 6000 && o.length < 300; k++) { const x = (r() * 2 - 1) * 446, y = 18 + r() * 412; if (Math.pow(abs(x) / 446, y < 220 ? 2.15 : 2.6) + Math.pow(abs(y - 212 - abs(x) * .05) / 204, y < 220 ? 2.15 : 2.6) > 1 || (y > 318 && abs(x) < 125)) continue; let ok = true; for (const q of o) if (Math.hypot(q.x - x, q.y - y) < 31) { ok = false; break; } if (ok) o.push({ x, y, s: .56 + r() * .42, v: r() < .46 ? 0 : r() < .62 ? 1 : 2, r: r() * 3 | 0, ph: r() * TAU, th: clamp(1 - y / 410) * .7 + r() * .14, sp: null }); } return o.sort((a, b) => a.s - b.s); })(); let flSeason = -1, shed = 0;
  function drawBlossom(g, t, beat) { const k = bl; if (k <= 0) return; if (flSeason < 0) { const se = flSeason = World.season % 4; for (const f of FL) f.sp = flowerSprite(se, f.v, f.r); } const hop = abs(sin((beat || 0) * PI)); for (const f of FL) { const u = (k - f.th) / .16; if (u <= 0) continue; const z = f.s * (u < 1 ? Math.max(.05, back(u)) : 1) * (1 + .03 * hop); put(g, f.sp, f.x + sin(t * .9 + f.x * .01) * 2.4, f.y, sin(t * 1.3 + f.ph) * .09, z, z); } home(g); }

  // ---- 花火：花の形に開き、しだれて消える。動きは式で決まるので、尾も同じ式で描ける ----
  const fws = Array.from({ length: MAXFW }, () => ({ on: false, x: 0, y: 0, t: 0, wait: 0, from: 0, rot: 0, sp: null, c1: '', c2: '', g1: null, g2: null, no: 0, vx: new Float32Array(FWN), vy: new Float32Array(FWN), f: new Float32Array(FWN) })); let fwn = 0; const OUT = 40, FL_LIFE = 2.7;
  function firework(x, y, color, opt) {
    let f = null; for (const q of fws) if (!q.on) { f = q; break; } if (!f) { f = fws[0]; for (const q of fws) if (q.no < f.no) f = q; } else fwn++;
    color = hue(color); const c2 = '#' + mix(hex(color), [255, 244, 196], .62).map(v => (v | 0).toString(16).padStart(2, '0')).join(''); f.on = true; f.no = ++serial; f.x = x; f.y = y; f.t = 0; f.wait = f.from = opt && opt.delay || 0; f.c1 = color; f.c2 = c2; f.g1 = U.glow(color, .16); f.g2 = U.glow(c2, .16); f.sp = fwSprite(color); const rot = f.rot = R() * TAU;
    for (let i = 0; i < FWN; i++) { const o = i < OUT, m = o ? OUT : FWN - OUT, a = rot + i % OUT * TAU / m, r = o ? 134 * (.6 + .4 * abs(cos((a - rot) * 2.5))) : 52; f.vx[i] = cos(a) * r * (.97 + R() * .06); f.vy[i] = sin(a) * r * (.97 + R() * .06); f.f[i] = R(); }
    while (n > MAX - fwn * FWN) n--; // 粒の総数を守る
  }
  const fx_ = (f, i, t) => f.x + f.vx[i] * (1 - Math.exp(-3.6 * t)), fy_ = (f, i, t) => f.y + f.vy[i] * (1 - Math.exp(-3.6 * t)) + 15 * t * t + 5 * t * t * t;
  function stepFw(dt) { for (const f of fws) { if (!f.on) continue; if (f.wait > 0) { f.wait -= dt; continue; } if ((f.t += dt) > FL_LIFE) { f.on = false; fwn--; } } }
  function drawFw(g) {
    if (!fwn) return; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const f of fws) {
      if (!f.on) continue;
      if (f.wait > 0) { const u = 1 - f.wait / f.from, m = 10; for (let k = 0; k < m; k++) { const e = clamp(u - k * .03), q = 1 - (1 - e) * (1 - e); bx[k] = f.x + sin(e * 9) * 5; by[k] = lerp(f.y + 430, f.y, q); bw[k] = 5 * (1 - k / m); } g.globalAlpha = .7; g.fillStyle = f.c2; ribbon(g, m, 1); dot(g, f.g1, bx[0], by[0], 26); g.globalAlpha = 1; continue; }
      // 明るい木の上では、足し算の光は白くとぶ。色をそのまま塗る
      const solid = abs(f.x) < 520 && f.y < 460; g.globalCompositeOperation = solid ? 'source-over' : 'lighter';
      const t = f.t, fade = t < 1.25 ? 1 : ease(1 - (t - 1.25) / (FL_LIFE - 1.25)), lag = Math.min(t, .3 + t * .2);
      if (t < .7) { g.globalAlpha = .5 * (1 - t / .7); dot(g, f.g1, f.x, f.y, 60 + 150 * ease(t / .5)); }
      { const e = 1 - Math.exp(-3.6 * t); g.globalAlpha = .85 * clamp(1 - (t - .5) / 1.3); put(g, f.sp, f.x, f.y + 15 * t * t, f.rot, e, e); home(g); }
      for (let L2 = 0; L2 < 2; L2++) { g.strokeStyle = L2 ? f.c2 : f.c1; const a = L2 ? OUT : 0, b = L2 ? FWN : OUT; for (let s = 0; s < 3; s++) { const t0 = Math.max(0, t - lag * (1 - s / 3)), t1 = Math.max(0, t - lag * (1 - (s + 1) / 3)); g.globalAlpha = fade * (solid ? [.3, .6, .95] : [.16, .34, .56])[s]; g.lineWidth = [1.8, 2.8, 3.8][s] * (solid ? 1.25 : 1); g.beginPath(); for (let i = a; i < b; i++) { g.moveTo(fx_(f, i, t0), fy_(f, i, t0)); g.lineTo(fx_(f, i, t1), fy_(f, i, t1)); } g.stroke(); } }
      for (let i = 0; i < FWN; i++) { const tw = t > 1 ? .55 + .45 * sin(t * 13 + f.f[i] * 40) : 1; g.globalAlpha = fade * tw; dot(g, i < OUT ? f.g1 : f.g2, fx_(f, i, t), fy_(f, i, t), i < OUT ? 13 : 10); }
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'lighter';
  }

  // ---- 指の光の尾 ----
  const TN = 26, TLIFE = .6, trails = Array.from({ length: 6 }, () => ({ id: null, on: false, held: false, m: 0, x: new Float32Array(TN), y: new Float32Array(TN), a: new Float32Array(TN), color: CREAM, fill: '', gl: null, st: null, walk: 0 }));
  function trail(id, x, y, color) { // 星くずの帯。色を省くと金色
   
    let q = null, free = null; for (const r of trails) { if (r.held && r.id === id) { q = r; break; } if (!r.on && !free) free = r; } if (!q) { q = free || trails[0]; q.id = id; q.on = q.held = true; q.m = 0; q.walk = 0; q.color = ''; } color = color ? hue(color) : GOLD; if (q.color !== color) { q.color = color; q.fill = col(color, .36); q.gl = U.glow(color, .1); q.st = starSprite(color); }
    const d = q.m ? Math.hypot(q.x[0] - x, q.y[0] - y) : 99; if (d < 5) return; if (q.m < TN) q.m++; for (let i = q.m - 1; i > 0; i--) { q.x[i] = q.x[i - 1]; q.y[i] = q.y[i - 1]; q.a[i] = q.a[i - 1]; } q.x[0] = x; q.y[0] = y; q.a[0] = 0;
    q.walk += Math.min(d, 90); for (let k = 0; q.walk > 15 && k < 5; k++) { q.walk -= 15; const u = q.m > 1 ? R() : 0, s = R() < .55, p = add(s ? STAR : SPARK, lerp(x, q.x[Math.min(1, q.m - 1)], u) + (R() - .5) * 30, lerp(y, q.y[Math.min(1, q.m - 1)], u) + (R() - .5) * 30, s ? q.st : q.gl, s ? .7 + R() * 1 : 6 + R() * 8, .7 + R() * .6, true); if (p) { p.vx = (R() - .5) * 36; p.vy = 6 + R() * 26; p.g = 34; p.vr = (R() - .5) * 3; } }
  }
  const endTrail = id => { for (const r of trails) if (r.held && r.id === id) { r.held = false; r.id = null; } };
  function stepTrails(dt) { for (const q of trails) { if (!q.on) continue; for (let i = 0; i < q.m; i++) q.a[i] += dt; while (q.m && q.a[q.m - 1] > TLIFE) q.m--; if (!q.m && !q.held) q.on = false; } }
  function drawTrails(g) { for (const q of trails) { if (!q.on || q.m < 2) continue; for (let i = 0; i < q.m; i++) { bx[i] = q.x[i]; by[i] = q.y[i]; bw[i] = 15 * (1 - q.a[i] / TLIFE) * (1 - i / q.m * .5) * (i ? i === 1 ? .82 : 1 : .4); } g.fillStyle = q.fill; ribbon(g, q.m, 1.25); ribbon(g, q.m, .8); g.fillStyle = 'rgba(255,253,238,.6)'; ribbon(g, q.m, .3); } }
  function drawTips(g) { for (const q of trails) if (q.on && q.m) { g.globalAlpha = .9 * (1 - q.a[0] / TLIFE); dot(g, q.gl, q.x[0], q.y[0], 40); } g.globalAlpha = 1; }

  // ---- 進める・描く ----
  function update(dt, t, beat) {
    waveT += dt; for (let i = 0; i < NL; i++) pop[i] += dt; stepClear(dt); stepOrbs(dt); stepFw(dt); stepTrails(dt); stepParticles(dt);
    const to = clamp(api.blossom), falling = to < bl - .01; bl += clamp(to - bl, -dt * .55, dt * 1.6); if (bl <= 0) flSeason = -1; if ((falling || bl > .55) && (shed -= dt) < 0) { shed = falling ? .025 : .1; treePetal(BLOOM[flSeason < 0 ? World.season % 4 : flSeason][R() * 3 | 0]); }
  }
  function lamps(g, t, beat) { g.save(); hold(g); drawBlossom(g, t, beat); drawLamps(g, t, beat); g.restore(); }
  function over(g, t) {
    if (!n && !on && !fwn && !trails.some(q => q.on)) return; g.save(); hold(g);
    for (let i = 0; i < n; i++) { const p = pool[i], k = abs(p.k); if (p.age < 0 || (k !== PETAL && k !== LEAF)) continue; const u = p.age / p.life; g.globalAlpha = clamp(p.age * 5) * clamp((1 - u) * 5); const f = p.k < 0 ? .8 : cos(p.age * 3.1 + p.ph), w = abs(f) < .22 ? (f < 0 ? -.22 : .22) : f; put(g, p.sp, p.x, p.y, p.rot, p.size * w, p.size); }
    g.globalAlpha = 1; home(g); drawTails(g); drawTrails(g); g.globalCompositeOperation = 'lighter'; drawFw(g); drawHalos(g); drawTips(g);
    for (let i = 0; i < n; i++) { const p = pool[i]; if (p.age < 0 || p.k !== SPARK) continue; const u = p.age / p.life; g.globalAlpha = 1 - u * u; dot(g, p.sp, p.x, p.y, p.size * (1 - u * .5)); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    for (let i = 0; i < n; i++) { const p = pool[i]; if (p.age < 0 || p.k !== STAR) continue; const u = p.age / p.life; g.globalAlpha = (1 - u * u) * (.78 + .22 * sin(p.age * 16 + p.ph)); const z = p.size * (1 - u * .45); put(g, p.sp, p.x, p.y, p.rot, z, z); }
    g.globalAlpha = 1; drawNotes(g);
    for (let i = 0; i < n; i++) { const p = pool[i]; if (p.age < 0) continue; const u = p.age / p.life; if (p.k === RING) { const e = 1 - (1 - u) * (1 - u), s = p.size * (.25 + e * .95); g.globalAlpha = (1 - u) * .95; put(g, p.sp, p.x, p.y, 0, s, s); } else if (p.k === NOTE) { const s = p.size * back(Math.min(1, p.age * 5)); g.globalAlpha = u > .55 ? 1 - (u - .55) / .45 : 1; put(g, p.sp, p.x, p.y, sin(p.age * 3 + p.ph) * .25, s, s); } }
    g.restore();
  }
  function resize() { sprites = new Map(); flSeason = -1; for (let i = 0; i < NL; i++) if (lit[i]) lsp[i] = lampSprite(lit[i], SHAPE[i], power[i] < 1); n = 0; for (const o of orbs) if (o.on) o.sp = noteSprite(o.color); for (const q of trails) if (q.on) q.st = starSprite(q.color); }

  const api = { resize, update, orb, lit, power, setLit, clearLamps, lamps, tier: 0, wave, burst, rise, ring, trail, endTrail, firework, petals, leaves, blossom: 0, over, get flying() { return on; }, get count() { return n + fwn * FWN; } };
  return api;
})();
