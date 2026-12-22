// 書き方の見本（形式だけ。絵や遊びの水準の見本ではない）。
TOYBOX.room({
  id: '00', slug: 'example', accent: '#8fd3c8',
  create(api) {
    const { W, H, BLEED, TAU, clamp, lerp } = api;
    const bg = api.layer(BLEED.w, BLEED.h, g => {
      g.translate(-BLEED.x, -BLEED.y);
      const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#dff5ee'); s.addColorStop(1, '#a9ddcf');
      g.fillStyle = s; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
    });
    let t = 0, joy = 0, pops = 0, held = false;
    const ball = { x: 683, y: 520, vx: 0, vy: 0, r: 80, sq: 0 };
    return {
      update(dt) {
        t += dt; joy = Math.max(0, joy - dt); ball.sq *= 0.92;
        if (!held) {
          ball.vx = (ball.vx + (683 - ball.x) * 6 * dt) * 0.985; ball.vy = (ball.vy + (520 + Math.sin(t * 1.4) * 30 - ball.y) * 6 * dt) * 0.985;
          ball.x += ball.vx * dt; ball.y += ball.vy * dt;
        }
      },
      draw(g) {
        g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        api.buddy(g, { x: 1120, y: 900, s: 1.3, lookX: (ball.x - 1120) / 300, lookY: (ball.y - 800) / 300, joy, blink: t % 3.7 < 0.13 });
        g.save(); g.translate(ball.x, ball.y); g.scale(1 + ball.sq, 1 - ball.sq);
        const c = g.createRadialGradient(-28, -32, 8, 0, 0, ball.r); c.addColorStop(0, '#fff'); c.addColorStop(1, '#f59f8b');
        g.fillStyle = c; g.beginPath(); g.arc(0, 0, ball.r, 0, TAU); g.fill(); g.restore();
      },
      down(p) { held = Math.hypot(p.x - ball.x, p.y - ball.y) < ball.r * 1.4; if (held) { ball.sq = 0.18; api.sfx.tone({ f: 420, to: 620, dur: 0.15, vol: 0.2 }); } },
      move(p) { if (held) { ball.x = lerp(ball.x, clamp(p.x, 80, W - 80), 0.6); ball.y = lerp(ball.y, clamp(p.y, 80, H - 80), 0.6); } },
      up(p) { if (held) { held = false; ball.vx = clamp(p.vx, -2000, 2000); ball.vy = clamp(p.vy, -2000, 2000); if (++pops % 3 === 0) { joy = 2; api.spark(ball.x, ball.y); } } },
      hint() { return { path: [[ball.x, ball.y], [ball.x + 220, ball.y - 160]], ms: 700 }; },
      state() { return { x: Math.round(ball.x), y: Math.round(ball.y), pops, t: +t.toFixed(1) }; },
    };
  },
  thumb(g, t) {
    g.fillStyle = '#c9ebe1'; g.fillRect(0, 0, 300, 210);
    g.fillStyle = '#f59f8b'; g.beginPath(); g.arc(150, 105 + Math.sin(t * 2) * 25, 40, 0, Math.PI * 2); g.fill();
  },
});
