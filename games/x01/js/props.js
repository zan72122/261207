'use strict';
// 通り道の障害物（ざぶとん・クッション・ビーズクッション・絵本・ソファの山・ふとんの山）
(function (G) {
  G.Z0 = 360;   // 通り道（動物が歩く面）までの距離 cm
  G.ZW = 460;   // 奥の壁までの距離 cm
  G.CAMH = 80;  // 目の高さ cm
  const P = G.persp = (h, dz) => G.CAMH - (G.CAMH - h) * G.Z0 / (G.Z0 + dz);
  const SPR = 5; // 1cmあたりのピクセル

  let WEAVE = null;
  function weave(ctx) {
    if (!WEAVE) WEAVE = ctx.createPattern(G.tex.makeWeave(7), 'repeat');
    return WEAVE;
  }

  // y上向き・cm単位で描けるスプライト
  function sprite(wcm, hcm, pad, draw) {
    const padL = pad[0], padB = pad[1], padR = pad[2], padT = pad[3];
    const cw = (wcm + padL + padR) * SPR, ch = (hcm + padB + padT) * SPR;
    const c = G.canvas(cw, ch), ctx = c.getContext('2d');
    ctx.setTransform(SPR, 0, 0, -SPR, padL * SPR, (hcm + padT) * SPR);
    draw(ctx, c);
    return { img: c, ppc: SPR, ox: padL * SPR, oy: (hcm + padT) * SPR };
  }

  // 布の塗り：縦グラデ＋織り目＋縁の陰
  function fabric(ctx, pathFn, col, y0, y1, o) {
    o = o || {};
    ctx.save();
    pathFn(ctx);
    const g = ctx.createLinearGradient(0, y1, 0, y0);
    g.addColorStop(0, G.rgb(col, o.top || 1.1));
    g.addColorStop(0.55, G.rgb(col, o.mid || 0.98));
    g.addColorStop(1, G.rgb(col, o.bot || 0.74));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.clip();
    if (o.pattern) o.pattern(ctx);
    // 横方向の丸み（左右の端を暗く）
    if (o.x0 !== undefined) {
      const hg = ctx.createLinearGradient(o.x0, 0, o.x1, 0);
      hg.addColorStop(0, 'rgba(0,0,0,0.22)');
      hg.addColorStop(0.18, 'rgba(0,0,0,0)');
      hg.addColorStop(0.45, 'rgba(255,255,255,0.06)');
      hg.addColorStop(0.82, 'rgba(0,0,0,0)');
      hg.addColorStop(1, 'rgba(0,0,0,0.26)');
      ctx.fillStyle = hg;
      ctx.fillRect(o.x0 - 5, y0 - 5, o.x1 - o.x0 + 10, y1 - y0 + 10);
    }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = o.weaveA === undefined ? 0.22 : o.weaveA;
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = weave(ctx);
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.restore();
    ctx.restore();
    // 縁の陰
    ctx.save();
    pathFn(ctx);
    ctx.lineWidth = o.edgeW || 0.6;
    ctx.strokeStyle = G.rgba(col, 0.55, 0.55);
    ctx.stroke();
    ctx.restore();
  }

  // ふっくらした四角（クッションの正面＋天面）
  function pillowPath(x, yb, w, yt, bul, pinch) {
    pinch = pinch === undefined ? 1.2 : pinch;
    return (ctx) => {
      const mid = (yb + yt) / 2;
      ctx.beginPath();
      ctx.moveTo(x - pinch, yb - pinch * 0.4);
      ctx.quadraticCurveTo(x + w / 2, yb - bul * 0.7, x + w + pinch, yb - pinch * 0.4);
      ctx.quadraticCurveTo(x + w + bul, mid, x + w + pinch, yt + pinch * 0.4);
      ctx.quadraticCurveTo(x + w / 2, yt + bul * 0.55, x - pinch, yt + pinch * 0.4);
      ctx.quadraticCurveTo(x - bul, mid, x - pinch, yb - pinch * 0.4);
      ctx.closePath();
    };
  }

  // 1つのクッション（横長に寝かせたもの）。ybot/ytop は見かけの高さ（cm）
  function drawPillow(ctx, x, yb, w, yt, col, o) {
    o = o || {};
    const bul = o.bul || (yt - yb) * 0.22;
    const path = pillowPath(x, yb, w, yt, bul, o.pinch);
    fabric(ctx, path, col, yb - bul, yt + bul, { x0: x - bul, x1: x + w + bul, pattern: o.pattern, top: 1.14, bot: 0.7 });
    // 天面のハイライト
    if (o.topBand) {
      ctx.save(); path(ctx); ctx.clip();
      const g = ctx.createLinearGradient(0, yt - o.topBand, 0, yt + bul);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(255,250,240,0.22)');
      ctx.fillStyle = g; ctx.fillRect(x - 5, yt - o.topBand, w + 10, o.topBand + bul + 2);
      ctx.restore();
    }
    // パイピング（縫い目）
    const sy = o.seamY !== undefined ? o.seamY : yb + (yt - yb) * 0.42;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 0.6, sy);
    ctx.quadraticCurveTo(x + w / 2, sy - bul * 0.35, x + w + 0.6, sy);
    ctx.strokeStyle = G.rgba(col, 0.9, 0.62); ctx.lineWidth = 0.9; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 0.4, sy + 0.45);
    ctx.quadraticCurveTo(x + w / 2, sy - bul * 0.35 + 0.45, x + w + 0.4, sy + 0.45);
    ctx.strokeStyle = G.rgba(col, 0.7, 1.22); ctx.lineWidth = 0.4; ctx.stroke();
    // 角のしわ
    const r = o.rng || Math.random;
    ctx.strokeStyle = G.rgba(col, 0.35, 0.6);
    ctx.lineWidth = 0.45;
    for (let k = 0; k < 4; k++) {
      const cx = k % 2 ? x + w : x, cy = k < 2 ? yb : yt;
      const sx = k % 2 ? -1 : 1, syy = k < 2 ? 1 : -1;
      for (let q = 0; q < 2; q++) {
        ctx.beginPath();
        ctx.moveTo(cx + sx * 1, cy + syy * 0.6);
        ctx.quadraticCurveTo(cx + sx * (4 + r() * 4), cy + syy * (1.5 + r() * 2), cx + sx * (7 + r() * 6), cy + syy * (1 + r() * 3.5));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 柄
  const stripes = (col2, x0, w, step) => (ctx) => {
    ctx.fillStyle = G.rgba(col2, 0.85);
    for (let x = x0; x < x0 + w + step; x += step) ctx.fillRect(x, -50, step * 0.35, 300);
  };
  const dots = (col2, x0, y0, w, h, step, r) => (ctx) => {
    ctx.fillStyle = G.rgba(col2, 0.9);
    let row = 0;
    for (let y = y0 - step; y < y0 + h + step; y += step * 0.8, row++) {
      for (let x = x0 - step + (row % 2) * step / 2; x < x0 + w + step; x += step) {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  };
  const gingham = (col2, x0, y0, w, h, step) => (ctx) => {
    ctx.fillStyle = G.rgba(col2, 0.35);
    for (let x = x0 - step; x < x0 + w + step; x += step * 2) ctx.fillRect(x, y0 - 5, step, h + 10);
    for (let y = y0 - step; y < y0 + h + step; y += step * 2) ctx.fillRect(x0 - 5, y, w + 10, step);
  };

  const PAL = {
    mustard: [214, 162, 62], pink: [221, 158, 156], sage: [148, 168, 136], navy: [62, 74, 104],
    terracotta: [196, 112, 82], cream: [236, 226, 206], indigo: [52, 66, 112], rust: [178, 92, 60],
    sky: [150, 184, 210], lilac: [178, 160, 196], mint: [168, 206, 188], white: [238, 234, 226],
    linen: [196, 189, 177], greige: [176, 168, 156], blueGray: [122, 140, 156], olive: [142, 146, 104],
  };
  G.PAL = PAL;

  // 天面の丸い高さ関数
  const roundTop = (w, h, r) => (lx) => {
    if (lx < 0 || lx > w) return 0;
    const e = Math.min(lx, w - lx);
    if (e >= r) return h;
    const t = e / r;
    return h * (0.55 + 0.45 * Math.sqrt(1 - (1 - t) * (1 - t)));
  };

  const O = G.obstacles = {};

  // ざぶとん
  O.zabuton = function (rng) {
    const w = 56, h = 8, D = 56;
    const col = [PAL.indigo, PAL.mustard, PAL.rust, PAL.sage][(rng() * 4) | 0];
    const spr = sprite(w, 20, [6, 14, 6, 8], (ctx) => {
      const yb = P(0, -D / 2), yf = P(h, -D / 2), ybk = P(h, D / 2);
      // 接地の影
      shadowEllipse(ctx, w / 2, yb + 1, w * 0.62, 3.2, 0.45);
      // 前の厚み＋天面を一つの形で
      const path = (c) => {
        c.beginPath();
        c.moveTo(-1, yb + 1.2);
        c.quadraticCurveTo(w / 2, yb - 1.2, w + 1, yb + 1.2);
        c.quadraticCurveTo(w + 3, (yb + ybk) / 2, w - 2.5, ybk + 0.3);
        c.quadraticCurveTo(w / 2, ybk + 2.2, 2.5, ybk + 0.3);
        c.quadraticCurveTo(-3, (yb + ybk) / 2, -1, yb + 1.2);
        c.closePath();
      };
      fabric(ctx, path, col, yb - 2, ybk + 2, { x0: -3, x1: w + 3, top: 1.18, mid: 1.05, bot: 0.7, pattern: col === PAL.indigo ? kasuri(rng, w, yb, ybk) : null });
      // 前の縁（厚みの面）
      ctx.save(); path(ctx); ctx.clip();
      const g = ctx.createLinearGradient(0, yf + 0.5, 0, yb);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,0.12)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
      ctx.fillStyle = g; ctx.fillRect(-5, yb - 3, w + 10, yf - yb + 3.5);
      ctx.restore();
      // 中央の房
      const cy = (yf + ybk) / 2 + 0.5;
      ctx.fillStyle = G.rgb([220, 196, 120]);
      ctx.beginPath(); ctx.ellipse(w / 2, cy, 1.6, 0.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath(); ctx.ellipse(w / 2, cy - 0.6, 3.5, 1.0, 0, 0, Math.PI * 2); ctx.fill();
    });
    return { type: 'zabuton', w, h, spr, top: roundTop(w, h, 6), bounce: 0, soft: 1.0 };
  };
  function kasuri(rng, w, y0, y1) {
    return (ctx) => {
      ctx.strokeStyle = 'rgba(230,232,240,0.55)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 26; i++) {
        const x = rng() * w, y = y0 + rng() * (y1 - y0);
        ctx.beginPath(); ctx.moveTo(x - 1.2, y); ctx.lineTo(x + 1.2, y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, y - 0.6); ctx.lineTo(x, y + 0.6); ctx.stroke();
      }
    };
  }

  function shadowEllipse(ctx, cx, cy, rx, ry, a) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(20,12,6,' + a + ')');
    g.addColorStop(0.6, 'rgba(20,12,6,' + (a * 0.45) + ')');
    g.addColorStop(1, 'rgba(20,12,6,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  G.shadowEllipse = shadowEllipse;

  // 重ねたクッション（2〜3段）
  O.stack = function (rng) {
    const n = 2 + (rng() < 0.45 ? 1 : 0);
    const w = 48, t = 13, D = 46;
    const cols = [PAL.mustard, PAL.pink, PAL.sage, PAL.navy, PAL.terracotta, PAL.cream, PAL.sky, PAL.lilac];
    const layers = [];
    for (let i = 0; i < n; i++) {
      const c = cols[(rng() * cols.length) | 0];
      layers.push({ dx: (rng() - 0.5) * 5, w: w - rng() * 4, col: c, pat: rng() });
    }
    const h = n * t;
    const spr = sprite(w + 10, h + 10, [8, 14, 8, 10], (ctx) => {
      shadowEllipse(ctx, w / 2, P(0, -D / 2) + 1, w * 0.6, 3.4, 0.5);
      for (let i = 0; i < n; i++) {
        const L = layers[i];
        const y0 = i * t, y1 = (i + 1) * t;
        const yb = P(y0, -D / 2) + (i ? 1.0 : 0), yt = P(y1, -D / 2);
        const ytop = i === n - 1 ? P(y1, D / 2) : yt + 1.2;
        const x = (w - L.w) / 2 + L.dx;
        let pattern = null;
        if (L.pat < 0.25) pattern = stripes(G.mix(L.col, [255, 255, 255], 0.55), x - 3, L.w + 6, 3.2);
        else if (L.pat < 0.45) pattern = dots([250, 246, 236], x - 3, yb - 3, L.w + 6, ytop - yb + 6, 4.2, 0.55);
        else if (L.pat < 0.6) pattern = gingham([255, 255, 255], x - 3, yb - 3, L.w + 6, ytop - yb + 6, 2.0);
        drawPillow(ctx, x, yb, L.w, ytop, L.col, { rng, pattern, topBand: ytop - yt, seamY: yb + (yt - yb) * 0.5 });
      }
    });
    return { type: 'stack', w, h, spr, top: roundTop(w, h, 7), bounce: 0.15, soft: 1.3 };
  };

  // ビーズクッション（はねる）
  O.beanbag = function (rng) {
    const w = 74, h = 44, D = 70;
    const col = [PAL.blueGray, PAL.pink, PAL.olive, PAL.greige][(rng() * 4) | 0];
    const spr = sprite(w + 10, h + 16, [8, 16, 8, 10], (ctx) => {
      const yb = P(0, -D / 2);
      shadowEllipse(ctx, w / 2, yb + 1.5, w * 0.6, 4.2, 0.55);
      const path = (c) => {
        c.beginPath();
        c.moveTo(2, yb + 2);
        c.bezierCurveTo(w * 0.3, yb - 1.5, w * 0.7, yb - 1.5, w - 2, yb + 2);
        c.bezierCurveTo(w + 4, yb + 14, w + 1, h - 4, w * 0.72, h + 1);
        c.bezierCurveTo(w * 0.58, h + 4.5, w * 0.42, h + 4.5, w * 0.28, h + 1);
        c.bezierCurveTo(-1, h - 4, -4, yb + 14, 2, yb + 2);
        c.closePath();
      };
      fabric(ctx, path, col, yb - 2, h + 5, { x0: -4, x1: w + 4, top: 1.2, mid: 1.0, bot: 0.66 });
      // 立体の陰影（右下に影、左上に光）
      ctx.save(); path(ctx); ctx.clip();
      const rg = ctx.createRadialGradient(w * 0.36, h * 0.72, 2, w * 0.5, h * 0.45, w * 0.62);
      rg.addColorStop(0, 'rgba(255,255,255,0.18)');
      rg.addColorStop(0.6, 'rgba(255,255,255,0)');
      rg.addColorStop(1, 'rgba(0,0,0,0.25)');
      ctx.fillStyle = rg; ctx.fillRect(-5, yb - 5, w + 10, h + 15);
      // しわ
      ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const x0 = 8 + rng() * (w - 16), y0 = 6 + rng() * (h - 10);
        const a = rng() * Math.PI, l = 4 + rng() * 8;
        ctx.strokeStyle = G.rgba(col, 0.45, 0.6); ctx.lineWidth = 0.7;
        ctx.beginPath(); ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(x0 + Math.cos(a) * l * 0.5 + 1.5, y0 + Math.sin(a) * l * 0.5 - 1, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l);
        ctx.stroke();
        ctx.strokeStyle = G.rgba(col, 0.35, 1.25); ctx.lineWidth = 0.4;
        ctx.beginPath(); ctx.moveTo(x0 + 0.5, y0 + 0.6);
        ctx.quadraticCurveTo(x0 + Math.cos(a) * l * 0.5 + 2, y0 + Math.sin(a) * l * 0.5 - 0.4, x0 + Math.cos(a) * l + 0.5, y0 + Math.sin(a) * l + 0.6);
        ctx.stroke();
      }
      // 縫い目
      ctx.strokeStyle = G.rgba(col, 0.5, 0.55); ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(w * 0.5, h + 3); ctx.quadraticCurveTo(w * 0.56, h * 0.5, w * 0.5, yb); ctx.stroke();
      ctx.restore();
    });
    const top = (lx) => {
      if (lx < 0 || lx > w) return 0;
      const t = lx / w;
      return h * Math.pow(Math.sin(Math.PI * G.clamp((t - 0.02) / 0.96, 0, 1)), 0.55);
    };
    return { type: 'beanbag', w, h, spr, top, bounce: 0.62, soft: 2.2 };
  };

  // 絵本の山（かたい）
  O.books = function (rng) {
    const n = 4 + ((rng() * 3) | 0);
    const items = [];
    let y = 0;
    const cols = [[200, 70, 60], [60, 120, 170], [240, 190, 60], [90, 150, 90], [230, 130, 150], [120, 90, 160], [250, 140, 60]];
    for (let i = 0; i < n; i++) {
      const th = 1.6 + rng() * 1.8;
      items.push({ y, th, w: 26 + rng() * 10, dx: (rng() - 0.5) * 6, col: cols[(rng() * cols.length) | 0] });
      y += th;
    }
    const w = 36, h = y, D = 26;
    const spr = sprite(w + 8, h + 10, [6, 10, 6, 8], (ctx) => {
      shadowEllipse(ctx, w / 2, P(0, -D / 2) + 0.5, w * 0.58, 2.2, 0.5);
      for (let i = 0; i < n; i++) {
        const it = items[i];
        const x = (w - it.w) / 2 + it.dx;
        const yb = P(it.y, -D / 2), yt = P(it.y + it.th, -D / 2);
        const last = i === n - 1;
        const ytop = last ? P(it.y + it.th, D / 2) : yt;
        // 表紙（上下の板）とページ
        ctx.fillStyle = G.rgb(it.col, 0.8);
        ctx.fillRect(x, yb, it.w, yt - yb);
        ctx.fillStyle = 'rgb(243,236,220)';
        ctx.fillRect(x + 0.6, yb + 0.35, it.w - 1.2, (yt - yb) - 0.7);
        ctx.fillStyle = 'rgba(160,140,110,0.35)';
        for (let k = 0; k < 4; k++) ctx.fillRect(x + 0.6, yb + 0.45 + k * (yt - yb - 0.9) / 4, it.w - 1.2, 0.08);
        if (last) {
          // 天面（表紙）
          ctx.fillStyle = G.rgb(it.col, 1.05);
          ctx.beginPath();
          ctx.moveTo(x, yt); ctx.lineTo(x + it.w, yt); ctx.lineTo(x + it.w - 1.6, ytop); ctx.lineTo(x + 1.6, ytop); ctx.closePath();
          ctx.fill();
          // 表紙の絵（太陽と丘）
          ctx.save(); ctx.clip();
          ctx.fillStyle = 'rgba(255,240,200,0.9)';
          ctx.beginPath(); ctx.ellipse(x + it.w * 0.7, (yt + ytop) / 2 + 0.5, 2.4, 1.0, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(90,160,90,0.9)';
          ctx.beginPath(); ctx.ellipse(x + it.w * 0.3, yt, it.w * 0.35, 1.4, 0, Math.PI, 0, true); ctx.fill();
          ctx.restore();
        }
      }
    });
    return { type: 'books', w, h, spr, top: (lx) => (lx < 3 || lx > w - 3) ? (lx < 0 || lx > w ? 0 : h * 0.9) : h, bounce: 0, soft: 0.1 };
  };

  // ソファの山（クッションを積んだソファ）
  O.sofa = function (rng, first) {
    const w = 200, D = 88;
    const fab = first ? PAL.linen : [PAL.linen, PAL.greige, [150, 160, 172], [178, 160, 140]][(rng() * 4) | 0];
    const pileCols = first ? [PAL.navy, PAL.mustard, PAL.pink, PAL.sage] : [PAL.navy, PAL.mustard, PAL.pink, PAL.sage, PAL.terracotta, PAL.sky, PAL.lilac].sort(() => rng() - 0.5).slice(0, 4);
    const layers = [
      { cx: 65, w: 70, y0: 44, y1: 62 },
      { cx: 64, w: 62, y0: 62, y1: 80 },
      { cx: 66, w: 54, y0: 80, y1: 98 },
      { cx: 65, w: 46, y0: 98, y1: 116 },
    ];
    const spr = sprite(w + 20, 140, [10, 16, 10, 12], (ctx) => {
      const yFloor = P(0, -D / 2);
      shadowEllipse(ctx, w / 2, yFloor + 2, w * 0.56, 5, 0.55);
      // 背もたれの枠（いちばん奥）
      const backTop = P(88, D / 2);
      fabric(ctx, (c) => { G.rrect(c, 2, P(30, D / 2), w - 4, backTop - P(30, D / 2), 5); }, fab, P(30, D / 2), backTop, { x0: 0, x1: w, top: 1.05, bot: 0.8 });
      // 背もたれクッション 3つ
      for (let i = 0; i < 3; i++) {
        const x = 23 + i * 51.3;
        const yb = P(44, 20), yt = P(83, 20);
        fabric(ctx, (c) => { G.rrect(c, x, yb, 50.3, yt - yb, 7); }, fab, yb, yt, { x0: x, x1: x + 50.3, top: 1.12, mid: 1.0, bot: 0.72 });
        // 背もたれのふくらみの影
        ctx.save();
        const g = ctx.createLinearGradient(0, yb, 0, yb + 8);
        g.addColorStop(0, 'rgba(0,0,0,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(x, yb, 50.3, 8);
        ctx.restore();
      }
      // 脚
      const legs = [6, w - 10];
      for (const lx of legs) {
        const g = ctx.createLinearGradient(lx, 0, lx + 4, 0);
        g.addColorStop(0, 'rgb(110,72,40)'); g.addColorStop(0.4, 'rgb(160,112,66)'); g.addColorStop(1, 'rgb(96,62,34)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(lx, P(12, -40)); ctx.lineTo(lx + 4, P(12, -40)); ctx.lineTo(lx + 3.2, P(0, -40)); ctx.lineTo(lx + 0.8, P(0, -40)); ctx.closePath(); ctx.fill();
      }
      // 座面の土台
      const baseB = P(12, -D / 2), baseT = P(30, -D / 2);
      fabric(ctx, (c) => { G.rrect(c, 20, baseB, w - 40, baseT - baseB, 2); }, fab, baseB, baseT, { x0: 20, x1: w - 20, top: 0.95, bot: 0.7 });
      // 座面クッション 3つ（正面＋天面）
      for (let i = 0; i < 3; i++) {
        const x = 22.5 + i * 51.7;
        const yb = P(30, -D / 2), yf = P(44, -D / 2), yt = P(44, 20);
        const path = (c) => {
          c.beginPath();
          c.moveTo(x + 2, yb);
          c.lineTo(x + 48.5, yb);
          c.quadraticCurveTo(x + 51.5, yb + 1, x + 51.2, yf);
          c.quadraticCurveTo(x + 51, yt, x + 47, yt + 0.6);
          c.lineTo(x + 4.5, yt + 0.6);
          c.quadraticCurveTo(x + 0.4, yt, x + 0.3, yf);
          c.quadraticCurveTo(x, yb + 1, x + 2, yb);
          c.closePath();
        };
        fabric(ctx, path, fab, yb, yt, { x0: x, x1: x + 51.5, top: 1.2, mid: 1.08, bot: 0.78 });
        // 正面と天面の境（パイピング）
        ctx.save();
        ctx.strokeStyle = G.rgba(fab, 0.9, 0.7); ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(x + 0.8, yf); ctx.quadraticCurveTo(x + 25.8, yf + 0.9, x + 50.8, yf); ctx.stroke();
        ctx.strokeStyle = G.rgba(fab, 0.8, 1.2); ctx.lineWidth = 0.35;
        ctx.beginPath(); ctx.moveTo(x + 0.8, yf + 0.5); ctx.quadraticCurveTo(x + 25.8, yf + 1.4, x + 50.8, yf + 0.5); ctx.stroke();
        ctx.restore();
      }
      // ひじかけ（左右）
      for (const ax of [0, w - 22]) {
        const yb = P(12, -D / 2), yf = P(60, -D / 2), yt = P(60, D / 2);
        const path = (c) => {
          c.beginPath();
          c.moveTo(ax + 1, yb);
          c.lineTo(ax + 21, yb);
          c.quadraticCurveTo(ax + 22.5, yb + 2, ax + 22.3, yf - 3);
          c.quadraticCurveTo(ax + 22.8, yt + 0.6, ax + 17, yt + 0.8);
          c.lineTo(ax + 5, yt + 0.8);
          c.quadraticCurveTo(ax - 0.8, yt + 0.6, ax - 0.3, yf - 3);
          c.quadraticCurveTo(ax - 0.5, yb + 2, ax + 1, yb);
          c.closePath();
        };
        fabric(ctx, path, fab, yb, yt, { x0: ax - 1, x1: ax + 23, top: 1.2, mid: 1.02, bot: 0.74 });
        ctx.save();
        ctx.strokeStyle = G.rgba(fab, 0.8, 0.7); ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(ax + 0.5, yf - 2); ctx.quadraticCurveTo(ax + 11, yf - 0.8, ax + 21.5, yf - 2); ctx.stroke();
        ctx.restore();
      }
      // 山のクッション
      for (let i = 0; i < layers.length; i++) {
        const L = layers[i];
        const x = L.cx - L.w / 2;
        const yb = P(L.y0, -22) + (i ? 1.2 : 0), yt = P(L.y1, -22);
        const ytop = L.y1 < G.CAMH ? P(L.y1, 22) : yt + 1.0;
        const col = pileCols[i];
        let pattern = null;
        if (i === 0) pattern = stripes(G.mix(col, [255, 255, 255], 0.6), x - 4, L.w + 8, 3.6);
        if (i === 2) pattern = dots([250, 246, 236], x - 3, yb - 3, L.w + 6, ytop - yb + 6, 4.5, 0.6);
        drawPillow(ctx, x, yb, L.w, ytop, col, { rng, pattern, topBand: Math.max(0, ytop - yt), bul: 3.6 });
      }
      // もたれかかったクッション（右側の坂）
      ctx.save();
      ctx.translate(120, 58);
      ctx.rotate(-0.62);
      drawPillow(ctx, -24, -2, 46, 16, first ? PAL.terracotta : pileCols[3], { rng, bul: 3.2 });
      ctx.restore();
    });
    const top = (lx) => {
      if (lx < 0 || lx > w) return 0;
      let h = 0;
      if (lx < 22) h = 60 * (lx < 4 ? 0.86 + 0.14 * (lx / 4) : 1);
      else if (lx > w - 22) h = 60 * (lx > w - 4 ? 0.86 + 0.14 * ((w - lx) / 4) : 1);
      else h = 44;
      for (const L of layers) {
        const e = Math.min(lx - (L.cx - L.w / 2), (L.cx + L.w / 2) - lx);
        if (e >= 0) h = Math.max(h, L.y1 - (e < 2.5 ? (1 - e / 2.5) * 5 : 0));
      }
      if (lx >= 98 && lx <= 146) h = Math.max(h, G.lerp(86, 56, (lx - 98) / 48));
      return h;
    };
    return { type: 'sofa', w, h: 116, spr, top, bounce: 0.08, soft: 0.8, mountain: true, peakL: 65, peakH: 116, bigSoft: true };
  };

  // ふとんの山（たたんだ布団を積んだもの）
  O.futon = function (rng) {
    const n = 5, t = 14.5, w = 112, D = 70;
    const cols = [[236, 214, 214], [206, 222, 236], [238, 226, 196], [214, 230, 210], [232, 220, 236], [246, 240, 230]];
    const items = [];
    for (let i = 0; i < n; i++) items.push({ dx: (rng() - 0.5) * 6, w: w - 6 - rng() * 8, col: cols[(rng() * cols.length) | 0], pat: rng() });
    const h = n * t;
    const spr = sprite(w + 14, h + 30, [8, 14, 8, 12], (ctx) => {
      shadowEllipse(ctx, w / 2, P(0, -D / 2) + 1.5, w * 0.58, 4.5, 0.55);
      for (let i = 0; i < n; i++) {
        const it = items[i];
        const x = (w - it.w) / 2 + it.dx;
        const yb = P(i * t, -D / 2) + (i ? 1 : 0), yt = P((i + 1) * t, -D / 2);
        const ytop = (i + 1) * t < G.CAMH ? P((i + 1) * t, D / 2) : yt + 0.8;
        const light = G.mix(it.col, [255, 255, 255], 0.5);
        let pattern = null;
        if (it.pat < 0.35) pattern = stripes(G.mix(it.col, [120, 120, 150], 0.25), x - 3, it.w + 6, 5);
        else if (it.pat < 0.6) pattern = dots(G.mix(it.col, [200, 120, 130], 0.35), x - 3, yb - 3, it.w + 6, ytop - yb + 6, 6, 1.1);
        else if (it.pat < 0.75) pattern = gingham(light, x - 3, yb - 3, it.w + 6, ytop - yb + 6, 3);
        drawPillow(ctx, x, yb, it.w, ytop, it.col, { rng, pattern, topBand: Math.max(0, ytop - yt), bul: 2.6, pinch: 0.4, seamY: yb + (yt - yb) * 0.5 });
        // 折り目（右端が丸く折り返している）
        ctx.save();
        ctx.strokeStyle = G.rgba(it.col, 0.5, 0.6); ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(x + it.w - 6, yb + 1); ctx.quadraticCurveTo(x + it.w + 1.5, (yb + yt) / 2, x + it.w - 6, yt - 0.5); ctx.stroke();
        ctx.restore();
      }
      // てっぺんの枕
      const yb = P(h, -16) + 1, yt = P(h + 12, -16);
      drawPillow(ctx, w / 2 - 22, yb, 44, yt, [246, 244, 238], { rng, bul: 3 });
    });
    const top = (lx) => {
      if (lx < 0 || lx > w) return 0;
      const e = Math.min(lx, w - lx);
      let hh = h * (e < 5 ? 0.6 + 0.4 * (e / 5) : 1);
      const pe = Math.min(lx - (w / 2 - 22), (w / 2 + 22) - lx);
      if (pe >= 0) hh = Math.max(hh, h + 12 * (pe < 5 ? pe / 5 : 1));
      return hh;
    };
    return { type: 'futon', w, h: h + 12, spr, top, bounce: 0.1, soft: 1.2, mountain: true, peakL: w / 2, peakH: h + 12 };
  };
})(window.G);
