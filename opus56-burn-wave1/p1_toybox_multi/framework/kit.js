'use strict';
/* 共通の絵と動きの道具箱（状態を持たない）。部屋には api.* として、thumb/gift には第3引数 kit として渡る。
   約束の全文は FRAMEWORK.md。 */
const TOYKIT = (() => {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const easeOut = t => { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, 3); };
  const easeBack = t => { t = clamp(t, 0, 1); const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  function mulberry(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /* ---- 色 ---- */
  const hexCache = new Map();
  function rgb(c) {
    let v = hexCache.get(c); if (v) return v;
    if (c[0] === '#') { const h = c.length === 4 ? c.replace(/#(.)(.)(.)/, '#$1$1$2$2$3$3') : c; v = [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    else { const m = c.match(/[\d.]+/g) || [0, 0, 0]; v = [+m[0], +m[1], +m[2]]; }
    if (hexCache.size > 4000) hexCache.clear(); hexCache.set(c, v); return v;
  }
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${Math.round(lerp(p[0], q[0], t))},${Math.round(lerp(p[1], q[1], t))},${Math.round(lerp(p[2], q[2], t))})`; };
  const alpha = (c, a) => { const p = rgb(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
  // 明るくは黄みへ、暗くは青紫みへ寄せる（灰色ににごらせない）
  const tone = (c, k) => k >= 0 ? mix(c, '#fff6df', k) : mix(c, '#4a2f55', -k);
  const hsl = (h, s, l, a = 1) => `hsla(${((h % 360) + 360) % 360},${s}%,${l}%,${a})`;

  /* ---- 図形の道 ---- */
  function rr(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function starPath(g, x, y, r, rot = 0, n = 5, inner = .5) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = rot - Math.PI / 2 + i * Math.PI / n, d = i % 2 ? r * inner : r; g.lineTo(x + Math.cos(q) * d, y + Math.sin(q) * d); } g.closePath(); }
  function heartPath(g, x, y, r) { g.beginPath(); g.moveTo(x, y + r * .9); g.bezierCurveTo(x - r * 1.5, y - r * .1, x - r * .8, y - r * 1.1, x, y - r * .4); g.bezierCurveTo(x + r * .8, y - r * 1.1, x + r * 1.5, y - r * .1, x, y + r * .9); g.closePath(); }

  /* ---- 光と影（小さな絵を使い回すので軽い） ---- */
  const sprites = new Map();
  function sprite(key, size, paint) { let c = sprites.get(key); if (!c) { if (sprites.size > 160) sprites.clear(); c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size); sprites.set(key, c); } return c; }
  function radial(color, stops) { return (q, s) => { const h = s / 2, gr = q.createRadialGradient(h, h, 0, h, h, h); for (const [p, a] of stops) gr.addColorStop(p, alpha(color, a)); q.fillStyle = gr; q.fillRect(0, 0, s, s); }; }
  // 光のにじみ。add=false なら重ね塗り（明るい背景用）
  function glow(g, x, y, r, color = '#ffe9a0', a = 1, add = true) {
    if (a <= .003 || r <= 0) return; const c = sprite('g' + color, 96, radial(color, [[0, 1], [.18, .72], [.45, .25], [.75, .06], [1, 0]]));
    const ga = g.globalAlpha, op = g.globalCompositeOperation; g.globalAlpha = ga * Math.min(1, a); if (add) g.globalCompositeOperation = 'lighter'; g.drawImage(c, x - r, y - r, r * 2, r * 2); g.globalAlpha = ga; g.globalCompositeOperation = op;
  }
  // 置いた所のやわらかい影（だ円）
  function shadow(g, x, y, rx, ry, a = .28, color = '#3a2440') {
    if (a <= .003) return; const c = sprite('s' + color, 96, radial(color, [[0, 1], [.35, .86], [.62, .45], [.85, .1], [1, 0]]));
    const ga = g.globalAlpha; g.globalAlpha = ga * a; g.drawImage(c, x - rx, y - ry, rx * 2, ry * 2); g.globalAlpha = ga;
  }
  // 左上から光が当たる玉
  function ball(g, x, y, r, color, o = {}) {
    const c = g.createRadialGradient(x - r * .36, y - r * .42, r * .05, x, y, r * 1.02);
    c.addColorStop(0, tone(color, .62)); c.addColorStop(.35, tone(color, .16)); c.addColorStop(.75, tone(color, -.12)); c.addColorStop(1, tone(color, -.34));
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    if (o.shine !== 0) { g.fillStyle = `rgba(255,255,255,${o.shine || .5})`; g.beginPath(); g.ellipse(x - r * .38, y - r * .45, r * .2, r * .13, -.7, 0, TAU); g.fill(); }
  }
  // 角丸の積み木: 上面の明るい縁・下の暗い縁つき
  function block(g, x, y, w, h, r, color, o = {}) {
    const c = g.createLinearGradient(x, y, x + w * .25, y + h); c.addColorStop(0, tone(color, .22)); c.addColorStop(.5, color); c.addColorStop(1, tone(color, -.2));
    g.fillStyle = tone(color, -.36); rr(g, x, y + (o.lip === undefined ? h * .05 : o.lip), w, h, r); g.fill();
    g.fillStyle = c; rr(g, x, y, w, h, r); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.38)'; g.lineWidth = Math.max(1.5, Math.min(w, h) * .035); const i = g.lineWidth * 1.2; rr(g, x + i, y + i, w - i * 2, h - i * 2, Math.max(1, r - i)); g.stroke();
  }

  /* ---- 手ざわりの模様（layer に焼くとき専用。毎コマは使わない） ---- */
  const tiles = {
    paper(q, n, r) { for (let i = 0; i < 2600; i++) { q.fillStyle = r() < .5 ? `rgba(90,60,40,${r() * .10})` : `rgba(255,255,255,${r() * .22})`; q.fillRect(r() * n, r() * n, 1 + r() * 1.4, 1 + r() * 1.4); } for (let i = 0; i < 46; i++) { q.strokeStyle = `rgba(120,90,70,${.04 + r() * .07})`; q.lineWidth = .8; const x = r() * n, y = r() * n, a = r() * 6; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + Math.cos(a + .6) * 16, y + Math.sin(a + .6) * 16); q.stroke(); } },
    felt(q, n, r) { for (let i = 0; i < 1500; i++) { q.strokeStyle = r() < .5 ? `rgba(40,20,40,${.05 + r() * .09})` : `rgba(255,255,255,${.06 + r() * .13})`; q.lineWidth = .7 + r() * .7; const x = r() * n, y = r() * n, a = r() * 6.3, l = 3 + r() * 8; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + Math.cos(a) * l * .5 + 1.5, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); q.stroke(); } },
    wood(q, n, r) { for (let i = 0; i < 44; i++) { const y = r() * n, a = r() * 6.3, k = 1 + Math.floor(r() * 2), m = 1.5 + r() * 5; q.strokeStyle = r() < .55 ? `rgba(90,45,15,${.05 + r() * .13})` : `rgba(255,232,190,${.05 + r() * .14})`; q.lineWidth = .8 + r() * 2.6; q.beginPath(); for (let x = 0; x <= n; x += 16) q.lineTo(x, y + Math.sin(x / n * TAU * k + a) * m); q.stroke(); } },
    sand(q, n, r) { for (let i = 0; i < 5200; i++) { const d = r(); q.fillStyle = d < .4 ? `rgba(120,78,30,${.08 + r() * .2})` : d < .85 ? `rgba(255,244,214,${.1 + r() * .3})` : `rgba(230,150,110,${.12 + r() * .18})`; const s = .8 + r() * 1.7; q.fillRect(r() * n, r() * n, s, s); } },
    cloth(q, n) { for (let i = 0; i < n; i += 4) { q.fillStyle = 'rgba(60,30,50,.075)'; q.fillRect(0, i, n, 1.3); q.fillRect(i, 0, 1.3, n); q.fillStyle = 'rgba(255,255,255,.12)'; q.fillRect(0, i + 2, n, 1.1); q.fillRect(i + 2, 0, 1.1, n); } },
    snow(q, n, r) { for (let i = 0; i < 900; i++) { q.fillStyle = r() < .4 ? `rgba(120,150,205,${.05 + r() * .1})` : `rgba(255,255,255,${.25 + r() * .5})`; const s = .8 + r() * 2; q.beginPath(); q.arc(r() * n, r() * n, s, 0, TAU); q.fill(); } },
    grass(q, n, r) { for (let i = 0; i < 1100; i++) { q.strokeStyle = r() < .5 ? `rgba(30,80,40,${.06 + r() * .13})` : `rgba(235,255,170,${.06 + r() * .16})`; q.lineWidth = .9 + r(); const x = r() * n, y = r() * n, l = 5 + r() * 9; q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + (r() - .5) * 4, y - l * .6, x + (r() - .5) * 9, y - l); q.stroke(); } },
    stone(q, n, r) { for (let i = 0; i < 1500; i++) { q.fillStyle = r() < .5 ? `rgba(50,40,70,${.04 + r() * .1})` : `rgba(255,255,255,${.05 + r() * .13})`; q.beginPath(); q.arc(r() * n, r() * n, .6 + r() * 2.2, 0, TAU); q.fill(); } },
  };
  function texture(g, kind, x, y, w, h, a = 1) {
    const n = 256, c = sprite('t' + kind, n, (q, s) => (tiles[kind] || tiles.paper)(q, s, mulberry(kind.length * 97 + 5)));
    g.save(); g.globalAlpha *= a; g.fillStyle = g.createPattern(c, 'repeat'); g.fillRect(x, y, w, h); g.restore();
  }

  /* ---- 小物 ---- */
  function cloud(g, x, y, s, color = '#ffffff', a = 1) {
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha *= a; const P = [[-62, 8, 30], [-30, -10, 38], [12, -22, 46], [52, -4, 34], [82, 12, 24]];
    g.fillStyle = tone(color, -.13); g.beginPath(); for (const [cx, cy, r] of P) { g.moveTo(cx + r, cy + 5); g.arc(cx, cy + 5, r, 0, TAU); } g.rect(-66, 10, 150, 30); g.fill();
    const c = g.createLinearGradient(0, -66, 0, 36); c.addColorStop(0, tone(color, .5)); c.addColorStop(1, color); g.fillStyle = c; g.beginPath(); for (const [cx, cy, r] of P) { g.moveTo(cx + r - 3, cy - 2); g.arc(cx, cy - 2, r - 3, 0, TAU); } g.fill(); g.restore();
  }
  function flower(g, x, y, r, color, o = {}) { // open 0..1 で開く
    const n = o.n || 5, op = o.open === undefined ? 1 : clamp(o.open, 0, 1.2), a0 = o.rot || 0; g.save(); g.translate(x, y); g.rotate(a0);
    for (const k of [0, 1]) { g.fillStyle = k ? color : tone(color, -.2); for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n); g.beginPath(); g.ellipse(0, -r * (.56 * op) + (k ? 0 : r * .06), r * .36 * lerp(.55, 1, op), r * .5 * lerp(.6, 1, op), 0, 0, TAU); g.fill(); if (k) { g.fillStyle = tone(color, .4); g.beginPath(); g.ellipse(-r * .07, -r * (.68 * op), r * .13 * op, r * .24 * op, 0, 0, TAU); g.fill(); g.fillStyle = color; } g.restore(); } }
    g.fillStyle = o.core || '#ffd357'; g.beginPath(); g.arc(0, 0, r * .25, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(-r * .07, -r * .08, r * .09, 0, TAU); g.fill(); g.restore();
  }
  function leaf(g, x, y, len, ang, color = '#6cbb5a', w = .42) {
    g.save(); g.translate(x, y); g.rotate(ang); const c = g.createLinearGradient(0, -len * w, 0, len * w); c.addColorStop(0, tone(color, .3)); c.addColorStop(.5, color); c.addColorStop(1, tone(color, -.22));
    g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * .45, -len * w * 1.5, len, 0); g.quadraticCurveTo(len * .45, len * w * 1.5, 0, 0); g.fill(); g.strokeStyle = alpha(tone(color, .55), .6); g.lineWidth = Math.max(1, len * .025); g.beginPath(); g.moveTo(len * .06, 0); g.lineTo(len * .9, 0); g.stroke(); g.restore();
  }

  /* ---- ばね ---- */
  function spring(v = 0, k = 170, d = 12) {
    const s = { v, to: v, vel: 0, k, d, kick(p) { s.vel += p; return s; }, set(q) { s.v = s.to = q; s.vel = 0; return s; }, step(dt) { let n = Math.max(1, Math.ceil(dt * Math.sqrt(s.k) / .25)); const h = dt / n; while (n--) { s.vel += ((s.to - s.v) * s.k - s.vel * s.d) * h; s.v += s.vel * h; } return s.v; } };
    return s;
  }

  /* ---- 粒 ---- */
  function motes(max = 160) {
    const a = [];
    return {
      list: a, get n() { return a.length; }, clear() { a.length = 0; },
      add(o) { if (a.length >= max) a.shift(); a.push({ x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: .4, life: 1, r: 8, color: '#ffffff', kind: 'dot', rot: 0, spin: 0, t: 0, sway: 0, fade: .35, ...o }); },
      update(dt) { for (let i = a.length - 1; i >= 0; i--) { const p = a[i]; p.t += dt; if (p.t >= p.life) { a.splice(i, 1); continue; } const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += (p.vx + (p.sway ? Math.sin(p.t * 3 + p.rot) * p.sway : 0)) * dt; p.y += p.vy * dt; p.rot += p.spin * dt; } },
      draw(g) {
        for (const p of a) {
          const u = p.t / p.life, al = Math.min(1, (1 - u) / p.fade) * Math.min(1, p.t * 14 + .25); if (al <= .01) continue; g.save(); g.globalAlpha *= al; g.translate(p.x, p.y);
          switch (p.kind) {
            case 'glow': glow(g, 0, 0, p.r * 2.4, p.color, 1); break;
            case 'spark': glow(g, 0, 0, p.r * 1.9, p.color, .8); g.fillStyle = '#fffdf0'; g.rotate(p.rot); starPath(g, 0, 0, p.r * (1 - u * .4), 0, 4, .28); g.fill(); break;
            case 'star': g.rotate(p.rot); g.fillStyle = p.color; starPath(g, 0, 0, p.r, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.45)'; starPath(g, -p.r * .1, -p.r * .14, p.r * .5, 0); g.fill(); break;
            case 'heart': g.rotate(Math.sin(p.rot) * .3); g.fillStyle = p.color; heartPath(g, 0, 0, p.r * .8); g.fill(); break;
            case 'petal': g.rotate(p.rot); g.scale(1, .55 + .45 * Math.abs(Math.cos(p.t * 4 + p.rot))); g.fillStyle = p.color; g.beginPath(); g.ellipse(0, 0, p.r, p.r * .6, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-p.r * .2, -p.r * .12, p.r * .5, p.r * .2, 0, 0, TAU); g.fill(); break;
            case 'leaf': g.rotate(p.rot); leaf(g, -p.r, 0, p.r * 2, 0, p.color); break;
            case 'drop': g.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2); g.fillStyle = p.color; g.beginPath(); g.moveTo(0, -p.r * 1.5); g.quadraticCurveTo(p.r, 0, 0, p.r); g.quadraticCurveTo(-p.r, 0, 0, -p.r * 1.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(-p.r * .25, p.r * .1, p.r * .22, 0, TAU); g.fill(); break;
            case 'ring': g.strokeStyle = p.color; g.lineWidth = Math.max(1, p.r * .16 * (1 - u)); g.beginPath(); g.arc(0, 0, p.r * (.3 + .7 * easeOut(u)), 0, TAU); g.stroke(); break;
            case 'puff': g.fillStyle = p.color; g.beginPath(); g.arc(0, 0, p.r * (.5 + .6 * easeOut(u)), 0, TAU); g.fill(); break;
            case 'paper': g.rotate(p.rot); g.scale(1, Math.cos(p.t * 6 + p.rot)); g.fillStyle = p.color; g.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); break;
            default: g.fillStyle = p.color; g.beginPath(); g.arc(0, 0, p.r * (1 - u * .35), 0, TAU); g.fill();
          }
          g.restore();
        }
      },
    };
  }

  /* ---- 住人「ぽろ」: どんぐりの子。x,y は足もと、背は約 112×s ---- */
  function buddy(g, o = {}) {
    const s = o.s || 1, joy = clamp(o.joy || 0, 0, 1), lx = clamp(o.lookX || 0, -1, 1), ly = clamp(o.lookY || 0, -1, 1), st = o.step || 0;
    g.save(); g.translate(o.x || 0, o.y || 0); g.rotate(o.tilt || 0); g.scale(s * (1 - joy * .02), s * (1 + joy * .04));
    for (const d of [-1, 1]) { const f = d * st; g.fillStyle = '#8a4d2c'; g.beginPath(); g.ellipse(d * 14, -4 - Math.max(0, f) * 8, 11.5, 7, d * .12, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,220,180,.35)'; g.beginPath(); g.ellipse(d * 14 - 3, -7 - Math.max(0, f) * 8, 4.5, 2.2, 0, 0, TAU); g.fill(); }
    const arm = 1.05 - joy * 1.9 + Math.sin((o.t || 0) * 9) * joy * .18;
    for (const d of [-1, 1]) { g.save(); g.translate(d * 33, -40); g.scale(d, 1); g.rotate(arm); g.fillStyle = '#d58a4d'; g.beginPath(); g.ellipse(11, 0, 14, 7.6, 0, 0, TAU); g.fill(); g.restore(); }
    const b = g.createRadialGradient(-15, -52, 5, 0, -40, 56); b.addColorStop(0, '#ffe2b0'); b.addColorStop(.45, '#f5b872'); b.addColorStop(1, '#cf7c41');
    g.fillStyle = b; g.beginPath(); g.moveTo(-37, -62); g.bezierCurveTo(-42, -26, -22, -2, 0, -2); g.bezierCurveTo(22, -2, 42, -26, 37, -62); g.closePath(); g.fill();
    g.fillStyle = 'rgba(255,240,214,.55)'; g.beginPath(); g.ellipse(0, -22, 19, 14, 0, 0, TAU); g.fill();
    // 赤いマフラー
    g.fillStyle = '#e4574f'; g.beginPath(); g.moveTo(-32, -34); g.quadraticCurveTo(0, -18, 32, -34); g.quadraticCurveTo(33, -28, 29, -23); g.quadraticCurveTo(0, -8, -29, -23); g.quadraticCurveTo(-33, -28, -32, -34); g.fill();
    g.save(); g.translate(19, -24); g.rotate(-.25 + Math.sin((o.t || 0) * 2.2) * .12 - joy * .3); g.fillStyle = '#c9433f'; rr(g, -6, 0, 13, 21, 4); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-6, 13, 13, 3); g.restore();
    g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-12, -26, 9, 2.6, .25, 0, TAU); g.fill();
    // ぼうし（かさ）と葉
    g.save(); g.translate(0, -62); g.rotate(-.05 + lx * .05); const h = g.createRadialGradient(-16, -26, 3, 0, -8, 52); h.addColorStop(0, '#b98458'); h.addColorStop(.5, '#8d5a37'); h.addColorStop(1, '#5f3823');
    g.strokeStyle = '#6b4229'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -34); g.quadraticCurveTo(2, -44, 8, -48); g.stroke(); leaf(g, 6, -45, 22, -.35 + Math.sin((o.t || 0) * 1.7) * .1, '#7cc35a');
    g.fillStyle = h; g.beginPath(); g.moveTo(-43, 2); g.bezierCurveTo(-46, -26, -22, -38, 0, -38); g.bezierCurveTo(22, -38, 46, -26, 43, 2); g.bezierCurveTo(30, 11, -30, 11, -43, 2); g.fill();
    g.strokeStyle = 'rgba(255,220,170,.26)'; g.lineWidth = 2.2; for (let r = 0; r < 3; r++) { const y = -26 + r * 11, w = [24, 34, 40][r]; g.beginPath(); for (let i = 0; i < 6; i++) { const x0 = -w + i * w / 3; g.moveTo(x0, y); g.quadraticCurveTo(x0 + w / 6, y + 8, x0 + w / 3, y); } g.stroke(); }
    g.restore();
    face(g, { y: -47, gap: 14.5, lx, ly, joy, blink: o.blink, sleep: o.sleep, cheek: '#f0745e', eye: '#43291c', mouth: '#a34a35', m: 8.5 });
    g.restore();
  }
  function face(g, f) {
    const ex = f.lx * 4.5, ey = f.y + f.ly * 3.5, joy = f.joy || 0;
    g.fillStyle = alpha(f.cheek || '#f4786a', .42); for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * (f.gap + 9.5) + ex * .5, ey + 9, 6.6, 4.6, 0, 0, TAU); g.fill(); }
    g.fillStyle = g.strokeStyle = f.eye || '#3f2b2a'; g.lineCap = 'round'; g.lineWidth = 3;
    for (const d of [-1, 1]) {
      const x = d * f.gap + ex, y = ey;
      if (f.sleep) { g.beginPath(); g.arc(x, y - 2, 5, .15 * Math.PI, .85 * Math.PI); g.stroke(); }
      else if (joy > .55) { g.beginPath(); g.arc(x, y + 3, 5.4, 1.12 * Math.PI, 1.88 * Math.PI); g.stroke(); }
      else if (f.blink) { g.beginPath(); g.moveTo(x - 4.6, y); g.lineTo(x + 4.6, y); g.stroke(); }
      else { g.beginPath(); g.ellipse(x, y, 4.4, 5.6, 0, 0, TAU); g.fill(); g.save(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 1.3, y - 2, 1.75, 0, TAU); g.fill(); g.globalAlpha *= .7; g.beginPath(); g.arc(x + 1.5, y + 2, .9, 0, TAU); g.fill(); g.restore(); }
      if (f.worry) { g.save(); g.globalAlpha *= f.worry; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - d * 5, y - 11.5); g.lineTo(x + d * 4, y - 9); g.stroke(); g.restore(); }
    }
    if (f.m) { // 口
      const my = ey + f.m; if (joy > .55) { g.fillStyle = f.mouth || '#a8483f'; g.beginPath(); g.moveTo(ex - 6.4, my - .5); g.quadraticCurveTo(ex, my + 1.6, ex + 6.4, my - .5); g.quadraticCurveTo(ex + 5, my + 8.6, ex, my + 8.6); g.quadraticCurveTo(ex - 5, my + 8.6, ex - 6.4, my - .5); g.fill(); g.fillStyle = '#ff9a8c'; g.beginPath(); g.ellipse(ex, my + 6.2, 3.1, 1.9, 0, 0, TAU); g.fill(); }
      else { g.strokeStyle = f.eye || '#3f2b2a'; g.lineWidth = 2.2; g.beginPath(); if (f.worry > .5) g.arc(ex, my + 4.6, 3.2, 1.2 * Math.PI, 1.8 * Math.PI); else { g.moveTo(ex - 4.6, my); g.quadraticCurveTo(ex - 2.3, my + 3.2, ex, my + .4); g.quadraticCurveTo(ex + 2.3, my + 3.2, ex + 4.6, my); } g.stroke(); }
    }
  }

  /* ---- 動物の友だち ---- x,y は足もと、背は約 112×s（うさぎの耳は +22） */
  const KIND = {
    bunny: { c: '#fbf0ea', b: '#fffaf5', in: '#f7b3bb' }, bear: { c: '#cf9460', b: '#f6dfc0', in: '#e8bd90' }, cat: { c: '#93aed0', b: '#eef4fb', in: '#f3b3bd' }, fox: { c: '#f2954e', b: '#fff3e2', in: '#6d4238' },
    pig: { c: '#f9bcc3', b: '#ffe1e2', in: '#f094a4' }, frog: { c: '#8fd16c', b: '#e9f8cf', in: '#8fd16c' }, elephant: { c: '#a8bbdd', b: '#dbe5f6', in: '#f2bcc9' }, mouse: { c: '#cbbfd8', b: '#f4eef8', in: '#f5b6c4' },
    panda: { c: '#fdfaf4', b: '#ffffff', in: '#4d4a63' }, sheep: { c: '#fff7ea', b: '#fffdf6', in: '#f0c3ac' }, penguin: { c: '#4b659a', b: '#ffffff', in: '#4b659a' }, duck: { c: '#ffdc68', b: '#fff4c4', in: '#ffdc68' },
  };
  const FRIENDS = Object.freeze(Object.keys(KIND));
  function friend(g, kind, o = {}) {
    const K = KIND[kind] || KIND.bear, C = o.color || K.c, s = o.s || 1, joy = clamp(o.joy || 0, 0, 1), lx = clamp(o.lookX || 0, -1, 1), ly = clamp(o.lookY || 0, -1, 1), st = o.step || 0, t = o.t || 0;
    const dark = tone(C, -.2), limb = kind === 'panda' ? K.in : kind === 'sheep' ? K.in : C;
    g.save(); g.translate(o.x || 0, o.y || 0); g.rotate(o.tilt || 0); g.scale((o.flip ? -1 : 1) * s, s * (1 + joy * .03));
    const shade = (x, y, r, c) => { const q = g.createRadialGradient(x - r * .4, y - r * .5, r * .1, x, y, r * 1.15); q.addColorStop(0, tone(c, .5)); q.addColorStop(.5, c); q.addColorStop(1, tone(c, -.24)); return q; };
    // しっぽ
    if (kind === 'fox' || kind === 'cat') { g.save(); g.translate(19, -16); g.rotate(-.5 + Math.sin(t * 2.4) * .16 + joy * .2); if (kind === 'fox') { g.fillStyle = shade(20, -10, 26, C); g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(34, 12, 40, -26); g.quadraticCurveTo(14, -30, 0, -6); g.fill(); g.fillStyle = K.b; g.beginPath(); g.moveTo(40, -26); g.quadraticCurveTo(38, -8, 30, -4); g.quadraticCurveTo(26, -16, 24, -27); g.quadraticCurveTo(33, -29, 40, -26); g.fill(); } else { g.strokeStyle = C; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(22, 4, 26, -14, 20, -30); g.stroke(); } g.restore(); }
    if (kind === 'bunny' || kind === 'sheep') { g.fillStyle = '#fff'; g.beginPath(); g.arc(20, -14, 8, 0, TAU); g.fill(); }
    // 足
    for (const d of [-1, 1]) { const up = Math.max(0, d * st) * 8; g.fillStyle = kind === 'penguin' || kind === 'duck' ? '#f39a4a' : tone(limb, -.12); g.beginPath(); g.ellipse(d * 12, -4 - up, 11, 6.5, d * .1, 0, TAU); g.fill(); }
    // 体
    g.fillStyle = shade(-4, -28, 28, kind === 'sheep' ? C : C); if (kind === 'sheep') { g.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.moveTo(Math.cos(a) * 19 + 9, -25 + Math.sin(a) * 16); g.arc(Math.cos(a) * 19, -25 + Math.sin(a) * 16, 9, 0, TAU); } g.rect(-18, -40, 36, 30); g.fill(); } else { g.beginPath(); g.ellipse(0, -25, 23.5, 23.5, 0, 0, TAU); g.fill(); }
    g.fillStyle = K.b; g.globalAlpha *= .92; g.beginPath(); g.ellipse(0, -21, 14.5, 16, 0, 0, TAU); if (kind !== 'sheep') g.fill(); g.globalAlpha /= .92;
    // うで（joy で上がる。arm 0..1 で直接指定も可）
    const up = o.arm === undefined ? joy : clamp(o.arm, 0, 1), aa = 1.15 - up * 2 + Math.sin(t * 9) * joy * .16;
    for (const d of [-1, 1]) { g.save(); g.translate(d * 19, -37); g.scale(d, 1); g.rotate(aa); g.fillStyle = kind === 'penguin' ? tone(C, -.1) : tone(limb, -.05); g.beginPath(); g.ellipse(11, 0, 14, 7.4, 0, 0, TAU); g.fill(); g.restore(); }
    if (o.scarf) { g.fillStyle = o.scarf; g.beginPath(); g.moveTo(-23, -47); g.quadraticCurveTo(0, -34, 23, -47); g.quadraticCurveTo(26, -40, 22, -35); g.quadraticCurveTo(0, -24, -22, -35); g.quadraticCurveTo(-26, -40, -23, -47); g.fill(); g.save(); g.translate(13, -34); g.rotate(-.2 + Math.sin(t * 2) * .1); g.fillStyle = tone(o.scarf, -.15); rr(g, -5, 0, 11, 20, 4); g.fill(); g.restore(); }
    // 頭
    g.save(); g.translate(0, -70); g.rotate(lx * .06 + Math.sin(t * 1.6) * .015);
    const ear = (fn) => { for (const d of [-1, 1]) { g.save(); g.scale(d, 1); fn(d); g.restore(); } };
    const wig = Math.sin(t * 2.1) * .05 + joy * .06;
    if (kind === 'bunny') ear(() => { g.translate(14, -24); g.rotate(.2 + wig); g.fillStyle = shade(-2, -26, 26, C); g.beginPath(); g.ellipse(0, -24, 10.5, 28, 0, 0, TAU); g.fill(); g.fillStyle = K.in; g.beginPath(); g.ellipse(.5, -22, 5, 20, 0, 0, TAU); g.fill(); });
    if (kind === 'bear' || kind === 'panda') ear(() => { g.fillStyle = kind === 'panda' ? K.in : shade(24, -25, 14, C); g.beginPath(); g.arc(25, -24, 12.5, 0, TAU); g.fill(); if (kind === 'bear') { g.fillStyle = K.in; g.beginPath(); g.arc(25, -23, 7, 0, TAU); g.fill(); } });
    if (kind === 'mouse') ear(() => { g.fillStyle = shade(27, -26, 19, C); g.beginPath(); g.arc(28, -25, 18, 0, TAU); g.fill(); g.fillStyle = K.in; g.beginPath(); g.arc(28, -24, 11.5, 0, TAU); g.fill(); });
    if (kind === 'cat' || kind === 'fox') ear(() => { g.translate(21, -20); g.rotate(.18 + wig); g.fillStyle = shade(0, -14, 18, C); g.beginPath(); g.moveTo(-14, 4); g.quadraticCurveTo(-3, -26, 5, -27); g.quadraticCurveTo(14, -18, 14, 8); g.fill(); g.fillStyle = K.in; g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(0, -18, 5, -19); g.quadraticCurveTo(9, -10, 9, 3); g.fill(); });
    if (kind === 'pig') ear(() => { g.translate(20, -22); g.rotate(.45 + wig); g.fillStyle = K.in; g.beginPath(); g.moveTo(-11, 2); g.quadraticCurveTo(-2, -20, 6, -20); g.quadraticCurveTo(14, -10, 10, 7); g.fill(); });
    if (kind === 'elephant') ear(() => { g.translate(28, -2); g.rotate(wig * 2); g.fillStyle = shade(12, 0, 25, C); g.beginPath(); g.ellipse(11, 0, 20, 25, .15, 0, TAU); g.fill(); g.fillStyle = K.in; g.globalAlpha *= .75; g.beginPath(); g.ellipse(12, 1, 12, 17, .15, 0, TAU); g.fill(); });
    if (kind === 'sheep') ear(() => { g.translate(28, -2); g.rotate(.5 + wig); g.fillStyle = K.in; g.beginPath(); g.ellipse(6, 0, 12, 6, 0, 0, TAU); g.fill(); });
    const head = kind === 'sheep' ? K.in : C; g.fillStyle = shade(-3, -2, 34, head); g.beginPath(); g.ellipse(0, 0, kind === 'frog' ? 36 : 33, 29, 0, 0, TAU); g.fill();
    if (kind === 'frog') ear(() => { g.fillStyle = shade(15, -26, 13, C); g.beginPath(); g.arc(16, -25, 12, 0, TAU); g.fill(); });
    if (kind === 'fox') ear(() => { g.fillStyle = K.b; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(18, -4, 32, 5); g.quadraticCurveTo(26, 27, 0, 28.6); g.fill(); });
    if (kind === 'penguin') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -12); g.bezierCurveTo(10, -26, 30, -14, 26, 6); g.bezierCurveTo(23, 22, 10, 27, 0, 27); g.bezierCurveTo(-10, 27, -23, 22, -26, 6); g.bezierCurveTo(-30, -14, -10, -26, 0, -12); g.fill(); }
    if (kind === 'sheep') { g.fillStyle = shade(-4, -26, 30, C); g.beginPath(); for (const [x, y, r] of [[-22, -16, 12], [-11, -25, 13], [4, -28, 14], [18, -21, 12], [27, -10, 9], [-29, -6, 8]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); } g.fill(); }
    const muz = kind === 'bear' || kind === 'panda' || kind === 'cat' || kind === 'mouse' || kind === 'bunny';
    if (kind === 'bear') { g.fillStyle = K.b; g.beginPath(); g.ellipse(lx * 4, 12 + ly * 3, 14, 10.5, 0, 0, TAU); g.fill(); }
    if (kind === 'panda') ear(() => { g.fillStyle = K.in; g.beginPath(); g.ellipse(14.5 + lx * 4, ly * 3 + .5, 9.5, 11, .5, 0, TAU); g.fill(); });
    const fy = kind === 'frog' ? -4 : 0;
    if (kind === 'frog') { const ex = lx * 3, ey = -25 + ly * 2; for (const d of [-1, 1]) { const x = d * 16; if (o.sleep || o.blink || joy > .55) { g.strokeStyle = '#33502c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); if (joy > .55) g.arc(x, ey + 3, 5.4, 1.12 * Math.PI, 1.88 * Math.PI); else g.arc(x, ey - 2, 5, .15 * Math.PI, .85 * Math.PI); g.stroke(); } else { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, ey, 8, 0, TAU); g.fill(); g.fillStyle = '#33432c'; g.beginPath(); g.ellipse(x + ex, ey, 4.4, 5.4, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + ex - 1.3, ey - 1.8, 1.6, 0, TAU); g.fill(); } }
      g.fillStyle = 'rgba(244,130,110,.42)'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 23, 2, 6.5, 4.5, 0, 0, TAU); g.fill(); } g.strokeStyle = '#4d7a3a'; g.lineWidth = 2.8; g.lineCap = 'round'; if (joy > .55) { g.fillStyle = '#b4504a'; g.beginPath(); g.moveTo(-13, 3); g.quadraticCurveTo(0, 8, 13, 3); g.quadraticCurveTo(9, 18, 0, 18); g.quadraticCurveTo(-9, 18, -13, 3); g.fill(); } else { g.beginPath(); g.arc(lx * 2, o.worry > .5 ? 14 : -4, 12, (o.worry > .5 ? 1.28 : .22) * Math.PI, (o.worry > .5 ? 1.72 : .78) * Math.PI); g.stroke(); } }
    else {
      const beak = kind === 'penguin' || kind === 'duck', snout = kind === 'pig' || kind === 'elephant';
      face(g, { y: fy - 1, gap: kind === 'panda' ? 14 : 14.5, lx, ly, joy, blink: o.blink, sleep: o.sleep, worry: o.worry || 0, cheek: '#f4786a', eye: kind === 'panda' && !(joy > .55 || o.sleep || o.blink) ? '#2d2a3e' : kind === 'panda' ? '#ffffff' : '#46303a', m: beak || snout ? 0 : muz ? 12.5 : 11.5 });
      const nx = lx * 5, ny = 8 + ly * 3.4;
      if (kind === 'panda' && !(joy > .55 || o.sleep || o.blink)) { g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 14 + lx * 4.5 - 1.2, ly * 3.5 - 3, 2.2, 0, TAU); g.fill(); } }
      if (muz || kind === 'fox' || kind === 'sheep') { g.fillStyle = kind === 'bunny' || kind === 'cat' || kind === 'mouse' || kind === 'sheep' ? '#ee8593' : '#4b3036'; g.beginPath(); g.ellipse(nx, ny - .5, 4.3, 3.2, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(nx - 1.2, ny - 1.6, 1.4, .8, 0, 0, TAU); g.fill(); }
      if (kind === 'cat' || kind === 'mouse') { g.strokeStyle = 'rgba(80,60,90,.4)'; g.lineWidth = 1.5; for (const d of [-1, 1]) for (const k of [0, 1]) { g.beginPath(); g.moveTo(d * 21 + nx, 9 + k * 4.5); g.lineTo(d * 33 + nx, 7 + k * 7); g.stroke(); } }
      if (kind === 'pig') { g.fillStyle = K.in; g.beginPath(); g.ellipse(nx, ny + 2, 10, 7.6, 0, 0, TAU); g.fill(); g.fillStyle = tone(K.in, .35); g.beginPath(); g.ellipse(nx - 2, ny - .6, 6, 2.6, 0, 0, TAU); g.fill(); g.fillStyle = '#c4586c'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(nx + d * 3.4, ny + 2.4, 1.7, 2.5, 0, 0, TAU); g.fill(); } if (joy > .55) { g.fillStyle = '#b1485a'; g.beginPath(); g.ellipse(nx, ny + 14, 5, 4, 0, 0, TAU); g.fill(); } else { g.strokeStyle = '#a85064'; g.lineWidth = 2.2; g.beginPath(); g.arc(nx, ny + 9, 4.5, .2 * Math.PI, .8 * Math.PI); g.stroke(); } }
      if (kind === 'elephant') { g.save(); g.translate(nx, ny); g.strokeStyle = tone(C, -.1); g.lineCap = 'round'; g.lineWidth = 13; const w = Math.sin(t * 1.8) * 5 + joy * 14; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(0, 14, 2 + w * .4, 22, 9 + w, 22 - joy * 16); g.stroke(); g.strokeStyle = tone(C, .28); g.lineWidth = 6; g.beginPath(); g.moveTo(-2, -1); g.bezierCurveTo(-2, 13, 1 + w * .4, 20, 7 + w, 20.5 - joy * 16); g.stroke(); g.restore(); }
      if (beak) { g.fillStyle = '#f39a4a'; const w = kind === 'duck' ? 12 : 8.5; g.beginPath(); g.moveTo(nx - w, ny); g.quadraticCurveTo(nx, ny - 8, nx + w, ny); g.quadraticCurveTo(nx, ny + 6 + joy * 1, nx - w, ny); g.fill(); if (joy > .55) { g.fillStyle = '#c95f3e'; g.beginPath(); g.moveTo(nx - w * .7, ny + 2.6); g.quadraticCurveTo(nx, ny + 14, nx + w * .7, ny + 2.6); g.quadraticCurveTo(nx, ny + 5, nx - w * .7, ny + 2.6); g.fill(); } g.fillStyle = 'rgba(255,240,200,.6)'; g.beginPath(); g.ellipse(nx - 2, ny - 2.4, w * .38, 1.4, 0, 0, TAU); g.fill(); }
      if (kind === 'duck') { g.strokeStyle = '#f2b93d'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -28); g.quadraticCurveTo(-1, -38, -8, -39); g.moveTo(1, -28); g.quadraticCurveTo(4, -38, 9, -37); g.stroke(); }
    }
    g.restore(); g.restore();
  }

  return Object.freeze({ TAU, clamp, lerp, smooth, easeOut, easeBack, mix, alpha, tone, hsl, rr, starPath, heartPath, glow, shadow, ball, block, texture, cloud, flower, leaf, spring, motes, buddy, friend, FRIENDS, mulberry });
})();
