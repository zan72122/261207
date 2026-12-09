'use strict';
// 演出：ヒントの手・しゃぼん玉・光の道・暗がり
const FX = (() => {
  const PI2 = Math.PI * 2;
  const bubbles = [], dots = [], ripples = [];
  // ---- ヒントの手（画面座標で描く） ----
  function hand(ctx, x, y, s, press, alpha) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = alpha;
    // 指先の光
    const pr = 14 + press * 10;
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, pr * 1.8);
    g.addColorStop(0, `rgba(255,245,210,${0.55 + press * 0.3})`); g.addColorStop(1, 'rgba(255,245,210,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, pr * 1.8, 0, PI2); ctx.fill();
    ctx.rotate(-0.35);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetX = 4; ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(255,250,244,0.95)';
    ctx.strokeStyle = 'rgba(120,90,70,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-7, 2);
    ctx.arc(0, 2, 7, Math.PI, 0);           // 指先
    ctx.lineTo(7, 34);
    ctx.quadraticCurveTo(12, 28, 17, 33); ctx.quadraticCurveTo(22, 30, 26, 36);
    ctx.quadraticCurveTo(31, 34, 33, 41);
    ctx.quadraticCurveTo(36, 62, 22, 76);
    ctx.lineTo(-6, 76);
    ctx.quadraticCurveTo(-18, 66, -20, 52);
    ctx.quadraticCurveTo(-24, 40, -15, 38);
    ctx.quadraticCurveTo(-9, 40, -7, 46);
    ctx.closePath();
    ctx.fill(); ctx.shadowColor = 'rgba(0,0,0,0)'; ctx.stroke();
    ctx.strokeStyle = 'rgba(120,90,70,0.3)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.quadraticCurveTo(0, -3, 3, 0); ctx.stroke();
    ctx.restore();
  }
  // ---- しゃぼん玉 ----
  function addBubbles(n, x0, y0, x1, y1) {
    for (let i = 0; i < n; i++) {
      bubbles.push({ x: U.lerp(x0, x1, Math.random()), y: U.lerp(y0, y1, Math.random()), r: 0.03 + Math.random() * 0.06, vx: (Math.random() - 0.5) * 0.08, vy: -0.08 - Math.random() * 0.12, ph: Math.random() * 6, life: 0, max: 4 + Math.random() * 4, delay: Math.random() * 2.5 });
    }
  }
  function addDots(n, x, y, spread) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * PI2, v = 0.1 + Math.random() * 0.35;
      dots.push({ x, y, vx: Math.cos(a) * v * spread, vy: Math.sin(a) * v * spread - 0.1, life: 0, max: 0.8 + Math.random() * 0.8, r: 0.006 + Math.random() * 0.01, hue: 35 + Math.random() * 25 });
    }
  }
  function addRipple(x, y, size = 1) { ripples.push({ x, y, t: 0, size }); }
  function update(dt) {
    for (let i = bubbles.length - 1; i >= 0; i--) {
      const b = bubbles[i];
      if (b.delay > 0) { b.delay -= dt; continue; }
      b.life += dt; b.x += (b.vx + Math.sin(b.life * 1.7 + b.ph) * 0.03) * dt; b.y += b.vy * dt;
      if (b.life > b.max) { addDots(4, b.x, b.y, 0.25); bubbles.splice(i, 1); }
    }
    for (let i = dots.length - 1; i >= 0; i--) {
      const d = dots[i]; d.life += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 0.15 * dt; d.vx *= 0.98;
      if (d.life > d.max) dots.splice(i, 1);
    }
    for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt; if (ripples[i].t > 0.6) ripples.splice(i, 1); }
  }
  function drawWorld(ctx, t) {
    for (const b of bubbles) {
      if (b.delay > 0) continue;
      const a = Math.min(1, b.life / 0.4) * Math.min(1, (b.max - b.life) / 0.3);
      ctx.save(); ctx.globalAlpha = a;
      const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
      g.addColorStop(0, 'rgba(255,255,255,0.05)'); g.addColorStop(0.8, 'rgba(200,230,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0.4)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, PI2); ctx.fill();
      const hue = (t * 60 + b.ph * 50) % 360;
      ctx.strokeStyle = `hsla(${hue},90%,75%,0.55)`; ctx.lineWidth = b.r * 0.08;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.96, 0.3 + t, 2.2 + t); ctx.stroke();
      ctx.strokeStyle = `hsla(${(hue + 140) % 360},90%,75%,0.45)`;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.96, 3.2 + t, 4.8 + t); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.ellipse(b.x - b.r * 0.4, b.y - b.r * 0.45, b.r * 0.16, b.r * 0.09, -0.7, 0, PI2); ctx.fill();
      ctx.restore();
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const d of dots) {
      const a = 1 - d.life / d.max;
      const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r * 3);
      g.addColorStop(0, `hsla(${d.hue},100%,80%,${a})`); g.addColorStop(1, `hsla(${d.hue},100%,60%,0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * 3, 0, PI2); ctx.fill();
    }
    ctx.restore();
    for (const r of ripples) {
      const p = r.t / 0.6;
      ctx.strokeStyle = `rgba(255,248,225,${0.7 * (1 - p)})`; ctx.lineWidth = 0.008 * r.size;
      ctx.beginPath(); ctx.arc(r.x, r.y, (0.02 + p * 0.09) * r.size, 0, PI2); ctx.stroke();
    }
  }
  // ---- 一周した道の光 ----
  function drawTrail(ctx, trail, sweep, alpha, t) {
    if (!trail || trail.length < 2 || alpha <= 0.01) return;
    const n = Math.floor(trail.length * U.clamp(sweep, 0, 1));
    if (n < 2) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, a] of [[0.07, 0.12], [0.035, 0.25], [0.012, 0.7]]) {
      ctx.strokeStyle = `rgba(255,200,110,${a * alpha})`; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(trail[0][0], trail[0][1]);
      for (let i = 1; i < n; i++) ctx.lineTo(trail[i][0], trail[i][1]);
      ctx.stroke();
    }
    // 先頭の光
    const h = trail[n - 1];
    const g = ctx.createRadialGradient(h[0], h[1], 0, h[0], h[1], 0.09);
    g.addColorStop(0, `rgba(255,240,200,${0.9 * alpha})`); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h[0], h[1], 0.09, 0, PI2); ctx.fill();
    ctx.restore();
  }
  // ---- 最初の暗がり（リビングのまわり） ----
  function drawDark(ctx, VW, VH, rect, dark, t) {
    if (dark <= 0.001) return;
    ctx.save();
    ctx.fillStyle = `rgba(16,10,6,${dark})`;
    ctx.beginPath(); ctx.rect(0, 0, VW, VH);
    ctx.rect(rect[0], rect[1], rect[2], rect[3]);
    ctx.fill('evenodd');
    ctx.restore();
  }
  function vignette(ctx, VW, VH, a) {
    const g = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.35, VW / 2, VH / 2, Math.max(VW, VH) * 0.75);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(20,8,0,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  }
  return { hand, addBubbles, addDots, addRipple, update, drawWorld, drawTrail, drawDark, vignette, get busy() { return bubbles.length > 0; } };
})();
