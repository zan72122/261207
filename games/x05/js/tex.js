'use strict';
// 床・壁・戸などの質感
const TEX = (() => {
  // 木の床（板は x 方向）
  function wood(ctx, x0, y0, w, h, o) {
    const r = U.rng(o.seed || 1);
    const pw = o.plank || 0.075;
    const [bh, bs, bl] = o.base || [30, 45, 55];
    ctx.save();
    ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    const rows = Math.ceil(h / pw) + 1;
    for (let i = 0; i < rows; i++) {
      const y = y0 + i * pw;
      let x = x0 - r() * (o.len || 0.6);
      while (x < x0 + w) {
        const L = (o.len || 0.6) * (0.55 + r() * 0.9);
        const dl = (r() - 0.5) * 9, dh = (r() - 0.5) * 6, ds = (r() - 0.5) * 10;
        const g = ctx.createLinearGradient(0, y, 0, y + pw);
        g.addColorStop(0, U.hsl(bh + dh, bs + ds, bl + dl + 2));
        g.addColorStop(1, U.hsl(bh + dh, bs + ds, bl + dl - 3));
        ctx.fillStyle = g;
        ctx.fillRect(x, y, L, pw);
        // 木目
        ctx.lineWidth = pw * 0.035;
        const n = 4 + Math.floor(r() * 4);
        for (let k = 0; k < n; k++) {
          ctx.strokeStyle = `rgba(${70 + r() * 30},${38 + r() * 20},${15},${0.05 + r() * 0.1})`;
          const gy = y + pw * (0.1 + 0.8 * r());
          const ph = r() * 6, amp = pw * (0.02 + r() * 0.08), fr = 2 + r() * 5;
          ctx.beginPath();
          for (let s = 0; s <= 24; s++) {
            const xx = x + (L * s) / 24;
            const yy = gy + Math.sin((s / 24) * fr + ph) * amp;
            if (s === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy);
          }
          ctx.stroke();
        }
        if (r() < 0.18) { // ふし
          const kx = x + L * (0.2 + r() * 0.6), ky = y + pw * (0.3 + r() * 0.4);
          const kg = ctx.createRadialGradient(kx, ky, 0, kx, ky, pw * 0.18);
          kg.addColorStop(0, 'rgba(70,35,10,0.35)'); kg.addColorStop(1, 'rgba(70,35,10,0)');
          ctx.fillStyle = kg; ctx.beginPath(); ctx.ellipse(kx, ky, pw * 0.28, pw * 0.14, 0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(45,22,6,0.42)';
        ctx.fillRect(x + L - pw * 0.022, y, pw * 0.022, pw);
        x += L;
      }
      ctx.fillStyle = 'rgba(45,22,6,0.38)';
      ctx.fillRect(x0, y, w, pw * 0.028);
      ctx.fillStyle = 'rgba(255,240,220,0.08)';
      ctx.fillRect(x0, y + pw * 0.028, w, pw * 0.02);
    }
    ctx.restore();
  }
  function woodV(ctx, x0, y0, w, h, o) {
    ctx.save();
    ctx.translate(x0 + w, y0); ctx.rotate(Math.PI / 2);
    wood(ctx, 0, 0, h, w, o);
    ctx.restore();
  }
  // タイル
  function tiles(ctx, x0, y0, w, h, o) {
    const r = U.rng(o.seed || 7);
    const s = o.size || 0.125, gr = o.grout || 0.006;
    const [bh, bs, bl] = o.base || [35, 25, 86];
    ctx.save(); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip();
    ctx.fillStyle = o.groutColor || '#b9ad9c'; ctx.fillRect(x0, y0, w, h);
    for (let y = y0; y < y0 + h; y += s) {
      for (let x = x0; x < x0 + w; x += s) {
        const dl = (r() - 0.5) * 5;
        const g = ctx.createLinearGradient(x, y, x + s, y + s);
        g.addColorStop(0, U.hsl(bh, bs, bl + dl + 3));
        g.addColorStop(1, U.hsl(bh, bs, bl + dl - 2));
        ctx.fillStyle = g;
        U.rr(ctx, x + gr / 2, y + gr / 2, s - gr, s - gr, gr * 0.8); ctx.fill();
        for (let k = 0; k < 6; k++) {
          ctx.fillStyle = `rgba(110,90,70,${0.06 + r() * 0.08})`;
          ctx.beginPath(); ctx.arc(x + r() * s, y + r() * s, s * (0.006 + r() * 0.012), 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }
  // じゅうたん
  function carpet(ctx, x0, y0, w, h, o) {
    const r = U.rng(o.seed || 3);
    ctx.fillStyle = o.color || '#d9c7ae';
    ctx.fillRect(x0, y0, w, h);
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(80,60,40,0.07)';
      const x = x0 + r() * w, y = y0 + r() * h;
      ctx.fillRect(x, y, 0.004 + r() * 0.006, 0.002 + r() * 0.003);
    }
  }
  // 細かい粒（紙・布のざらつき）
  function grain(ctx, px, amount, mono = true) {
    const img = ctx.getImageData(0, 0, px, px);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (Math.random() - 0.5) * amount;
      d[i] += n; d[i + 1] += mono ? n : (Math.random() - 0.5) * amount; d[i + 2] += mono ? n : (Math.random() - 0.5) * amount;
    }
    ctx.putImageData(img, 0, 0);
  }
  // 出入口の範囲（壁の中）
  function gapRect(side) {
    const W = K.WALL, D = K.DOOR, a = 0.5 - D / 2;
    switch (side) {
      case 'N': return [a, 0, D, W];
      case 'S': return [a, 1 - W, D, W];
      case 'W': return [0, a, W, D];
      default: return [1 - W, a, W, D];
    }
  }
  // 壁（上から見た断面）・幅木・すみの陰
  function walls(ctx, doors, o = {}) {
    const W = K.WALL, D = K.DOOR, a = 0.5 - D / 2, b = 0.5 + D / 2;
    // 壁ぎわの陰
    const ao = 0.07;
    const sides = [
      [W, W, 1 - 2 * W, ao, 0, W, 0, W + ao],
      [W, 1 - W - ao, 1 - 2 * W, ao, 0, 1 - W, 0, 1 - W - ao],
      [W, W, ao, 1 - 2 * W, W, 0, W + ao, 0],
      [1 - W - ao, W, ao, 1 - 2 * W, 1 - W, 0, 1 - W - ao, 0],
    ];
    for (const s of sides) {
      const g = ctx.createLinearGradient(s[4], s[5], s[6], s[7]);
      g.addColorStop(0, 'rgba(40,25,10,0.30)'); g.addColorStop(0.35, 'rgba(40,25,10,0.10)'); g.addColorStop(1, 'rgba(40,25,10,0)');
      ctx.fillStyle = g; ctx.fillRect(s[0], s[1], s[2], s[3]);
    }
    // 幅木
    ctx.fillStyle = o.baseboard || '#e9dfd0';
    const bb = 0.007;
    ctx.fillRect(W, W, 1 - 2 * W, bb); ctx.fillRect(W, 1 - W - bb, 1 - 2 * W, bb);
    ctx.fillRect(W, W, bb, 1 - 2 * W); ctx.fillRect(1 - W - bb, W, bb, 1 - 2 * W);
    // 壁の上面
    const wallC = o.wall || '#efe6d8';
    const rects = [];
    const addH = (y, has) => { if (has) { rects.push([0, y, a, W], [b, y, 1 - b, W]); } else rects.push([0, y, 1, W]); };
    const addV = (x, has) => { if (has) { rects.push([x, 0, W, a], [x, b, W, 1 - b]); } else rects.push([x, 0, W, 1]); };
    addH(0, doors.N); addH(1 - W, doors.S); addV(0, doors.W); addV(1 - W, doors.E);
    ctx.save();
    U.shadow(ctx, 0.012, 0.004, 0.006, 'rgba(30,15,0,0.35)');
    ctx.fillStyle = wallC;
    for (const rc of rects) ctx.fillRect(rc[0], rc[1], rc[2], rc[3]);
    ctx.restore();
    // 壁のふち
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (const rc of rects) ctx.fillRect(rc[0], rc[1], rc[2], Math.min(rc[3], 0.004));
    ctx.strokeStyle = 'rgba(90,70,50,0.35)'; ctx.lineWidth = 0.0025;
    for (const rc of rects) ctx.strokeRect(rc[0], rc[1], rc[2], rc[3]);
    // しきい（ふすまのみぞ）
    for (const s of U.SIDES) {
      if (!doors[s]) continue;
      const [x, y, w, h] = gapRect(s);
      ctx.fillStyle = '#c49a6a'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(60,30,8,0.45)';
      const horiz = s === 'N' || s === 'S';
      for (const f of [0.3, 0.62]) {
        if (horiz) ctx.fillRect(x, y + h * f, w, h * 0.1); else ctx.fillRect(x + w * f, y, w * 0.1, h);
      }
      ctx.fillStyle = 'rgba(255,230,190,0.25)';
      if (horiz) ctx.fillRect(x, y, w, h * 0.12); else ctx.fillRect(x, y, w * 0.12, h);
    }
  }
  // 引き戸（open 0=閉 1=開）
  function doorSlab(ctx, side, open, wobble = 0) {
    if (open >= 0.999) return;
    const [x, y, w, h] = gapRect(side);
    const horiz = side === 'N' || side === 'S';
    ctx.save();
    ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    const off = open * (horiz ? w : h);
    const wx = wobble * 0.004;
    ctx.translate(horiz ? off + wx : wx * 0.3, horiz ? wx * 0.3 : off + wx);
    const g = horiz ? ctx.createLinearGradient(0, y, 0, y + h) : ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#a8774a'); g.addColorStop(0.5, '#c08c5a'); g.addColorStop(1, '#8e6038');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(60,30,10,0.55)'; ctx.lineWidth = 0.003;
    ctx.strokeRect(x + 0.003, y + 0.003, w - 0.006, h - 0.006);
    // 取っ手
    ctx.fillStyle = 'rgba(50,25,8,0.6)';
    if (horiz) U.rr(ctx, x + w * 0.12, y + h * 0.3, w * 0.05, h * 0.4, 0.004);
    else U.rr(ctx, x + w * 0.3, y + h * 0.12, w * 0.4, h * 0.05, 0.004);
    ctx.fill();
    ctx.restore();
  }
  // やわらかい光
  function glow(ctx, x, y, r, color, alpha = 1, comp = 'lighter') {
    ctx.save();
    ctx.globalCompositeOperation = comp;
    ctx.globalAlpha = alpha;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.restore();
  }
  // 床に落ちるやわらかい影
  function softShadow(ctx, x, y, rx, ry, a = 0.3, rot = 0) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(30,15,0,${a})`); g.addColorStop(0.6, `rgba(30,15,0,${a * 0.5})`); g.addColorStop(1, 'rgba(30,15,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  return { wood, woodV, tiles, carpet, grain, walls, doorSlab, glow, softShadow, gapRect };
})();
