// 書き方の見本（形式だけ。絵や遊びの水準の見本ではない）。
TOYBOX.room({
  id: '00', slug: 'example', accent: '#8fd3c8',
  create(api) {
    const { W, H, BLEED, TAU, clamp, lerp } = api;
    const bg = api.layer(BLEED.w, BLEED.h, g => {            // 動かない絵は最初に1回だけ焼く
      g.translate(-BLEED.x, -BLEED.y);
      const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#dff5ee'); s.addColorStop(1, '#a9ddcf');
      g.fillStyle = s; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h); api.texture(g, 'paper', BLEED.x, BLEED.y, BLEED.w, BLEED.h);
    });
    api.sfx.ambience('birds', .6);
    let t = 0, joy = 0, throws = 0, held = false;
    const b = { x: 683, y: 520, vx: 0, vy: 0, r: 80 }, sq = api.spring(0, 220, 11), motes = api.motes(80);
    return {
      update(dt) {
        t += dt; joy = Math.max(0, joy - dt); sq.step(dt); motes.update(dt);
        if (!held) { b.vx = (b.vx + (683 - b.x) * 6 * dt) * 0.985; b.vy = (b.vy + (520 + Math.sin(t * 1.4) * 30 - b.y) * 6 * dt) * 0.985; b.x += b.vx * dt; b.y += b.vy * dt; }
      },
      draw(g, view) {
        g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        const look = { lookX: (b.x - 1120) / 300, lookY: (b.y - 800) / 300, joy, t };
        api.shadow(g, 1120, 900, 60, 14); api.buddy(g, { x: 1120, y: 900, s: 1.3, blink: t % 3.7 < 0.13, ...look });
        api.shadow(g, 260, 900, 50, 12); api.friend(g, 'bunny', { x: 260, y: 900, s: 1.2, blink: t % 4.3 < 0.13, ...look, lookX: (b.x - 260) / 300 });
        g.save(); g.translate(b.x, b.y); g.scale(1 + sq.v, 1 - sq.v); api.ball(g, 0, 0, b.r, '#f59f8b'); g.restore();
        motes.draw(g);
      },
      down(p) {
        held = Math.hypot(p.x - b.x, p.y - b.y) < b.r * 1.4;
        if (held) { sq.kick(3); api.sfx.fx('pop'); } else { motes.add({ x: p.x, y: p.y, r: 40, kind: 'ring', color: '#ffffff', life: .5 }); api.sfx.fx('drop'); } // 的を外しても反応
      },
      move(p) { if (held) { b.x = lerp(b.x, clamp(p.x, 80, W - 80), 0.6); b.y = lerp(b.y, clamp(p.y, 80, H - 80), 0.6); } },
      up(p) {
        if (!held) return; held = false; b.vx = clamp(p.vx, -2000, 2000); b.vy = clamp(p.vy, -2000, 2000);
        api.sfx.note('marimba', throws % 10); if (++throws % 3 === 0) { joy = 2; api.sfx.fx('cheer'); api.spark(b.x, b.y); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; motes.add({ x: b.x, y: b.y, vx: Math.cos(a) * 300, vy: Math.sin(a) * 300, r: 12, kind: 'star', color: api.pick(['#ffd357', '#ff9db6', '#7cc6ff']), life: api.range(.6, 1.1), spin: 3 }); } }
      },
      hint() { return { path: [[b.x, b.y], [b.x + 220, b.y - 160]], ms: 700 }; },
      state() { return { x: Math.round(b.x), y: Math.round(b.y), throws, held, t: +t.toFixed(1) }; },
    };
  },
  thumb(g, t, k) { g.fillStyle = '#c9ebe1'; g.fillRect(0, 0, 300, 210); k.ball(g, 150, 105 + Math.sin(t * 2) * 25, 40, '#f59f8b'); },   // 300×210、左上が原点
  gift(g, t, k) { k.ball(g, 0, -40, 38, '#f59f8b'); },                                                                                    // 足もとが原点、±50 × 上へ100
});
