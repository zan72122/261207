// 立体物の描画（オブリーク投影：画面y = y - z*K）
(function (G) {
  'use strict';
  const K = 0.75;
  const TAU = Math.PI * 2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = (c, m) => 'rgb(' + clamp(c[0] * m, 0, 255) + ',' + clamp(c[1] * m, 0, 255) + ',' + clamp(c[2] * m, 0, 255) + ')';
  const rgba = (c, a, m) => { m = m || 1; return 'rgba(' + clamp(c[0] * m | 0, 0, 255) + ',' + clamp(c[1] * m | 0, 0, 255) + ',' + clamp(c[2] * m | 0, 0, 255) + ',' + a + ')'; };
  const mixc = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const R = G.Ground.rng(777);

  // ---------- 木目のテクスチャ ----------
  const topCache = new Map();
  function woodTop(col, l, w, kind) {
    const key = col.join(',') + '|' + l + '|' + w + '|' + kind;
    if (topCache.has(key)) return topCache.get(key);
    const s = 3;
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(l * s); cv.height = Math.ceil(w * s);
    const c = cv.getContext('2d');
    c.scale(s, s);
    const natural = kind === 'natural';
    const g = c.createLinearGradient(0, 0, 0, w);
    g.addColorStop(0, rgb(col, 1.08)); g.addColorStop(1, rgb(col, 0.97));
    c.fillStyle = g; c.fillRect(0, 0, l, w);
    const rr = G.Ground.rng(l * 7 + w * 13 + col[0]);
    // 木目
    for (let i = 0; i < (natural ? 16 : 10); i++) {
      const y0 = rr() * w;
      c.strokeStyle = natural ? 'rgba(150,95,45,' + (0.10 + rr() * 0.22) + ')' : 'rgba(0,0,0,' + (0.04 + rr() * 0.07) + ')';
      c.lineWidth = 0.4 + rr() * 1.0;
      c.beginPath(); c.moveTo(0, y0);
      const f = 0.02 + rr() * 0.05, a = 0.5 + rr() * 2.0, p = rr() * 6;
      for (let x = 0; x <= l; x += 4) c.lineTo(x, y0 + Math.sin(x * f + p) * a);
      c.stroke();
    }
    if (natural && l > 60) {
      // 節
      const kx = 20 + rr() * (l - 40), ky = w * (0.3 + rr() * 0.4);
      c.strokeStyle = 'rgba(130,80,40,0.35)'; c.lineWidth = 0.8;
      for (let r = 1; r < 5; r++) { c.beginPath(); c.ellipse(kx, ky, r * 2.2, r * 0.9, 0, 0, TAU); c.stroke(); }
    }
    // 面取りのハイライト
    c.strokeStyle = 'rgba(255,250,235,0.55)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(1, w - 1); c.lineTo(1, 1); c.lineTo(l - 1, 1); c.stroke();
    c.strokeStyle = 'rgba(60,35,15,0.30)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(l - 1, 1); c.lineTo(l - 1, w - 1); c.lineTo(1, w - 1); c.stroke();
    topCache.set(key, cv);
    return cv;
  }

  function endGrain(col, r) {
    const key = 'end' + col.join(',') + r;
    if (topCache.has(key)) return topCache.get(key);
    const s = 3, cv = document.createElement('canvas');
    cv.width = cv.height = Math.ceil(r * 2 * s);
    const c = cv.getContext('2d');
    c.scale(s, s);
    c.fillStyle = rgb(col, 1.05);
    c.beginPath(); c.arc(r, r, r, 0, TAU); c.fill();
    for (let i = 1; i < 7; i++) {
      c.strokeStyle = 'rgba(140,90,45,' + (0.12 + 0.03 * i) + ')'; c.lineWidth = 0.6;
      c.beginPath(); c.arc(r + 1.5, r + 1, r * i / 7.5, 0, TAU); c.stroke();
    }
    c.strokeStyle = 'rgba(255,250,235,0.5)'; c.lineWidth = 1.4;
    c.beginPath(); c.arc(r, r, r - 0.8, Math.PI * 0.9, Math.PI * 1.7); c.stroke();
    topCache.set(key, cv);
    return cv;
  }

  // ---------- 積み木 ----------
  function corners(b, grow) {
    const c = Math.cos(b.a), s = Math.sin(b.a);
    const hl = b.l / 2 + (grow || 0), hw = b.w / 2 + (grow || 0);
    return [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]].map(([u, v]) => [b.x + u * c - v * s, b.y + u * s + v * c]);
  }

  function hull(pts) {
    pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    up.pop(); lo.pop();
    return lo.concat(up);
  }

  const SDX = 0.42, SDY = 0.62; // 影の向き（高さ1あたり）

  function shadowPoly(ctx, pts, alpha, blurPx) {
    ctx.save();
    if (blurPx > 0.5) {
      ctx.shadowColor = 'rgba(25,20,10,' + alpha + ')';
      ctx.shadowBlur = blurPx;
      ctx.shadowOffsetX = 4000 * ctx.__px;
      ctx.translate(-4000, 0);
      ctx.fillStyle = '#000';
    } else ctx.fillStyle = 'rgba(25,20,10,' + alpha + ')';
    ctx.beginPath();
    pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function blockShadow(ctx, b) {
    const z0 = b.z || 0, z1 = z0 + b.h;
    let pts;
    if (b.shape === 'cyl') {
      pts = [];
      const r = b.l / 2;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * TAU;
        pts.push([b.x + Math.cos(a) * r + z0 * SDX, b.y + Math.sin(a) * r + z0 * SDY]);
        pts.push([b.x + Math.cos(a) * r + z1 * SDX, b.y + Math.sin(a) * r + z1 * SDY]);
      }
    } else {
      const c = corners(b);
      pts = [];
      for (const p of c) { pts.push([p[0] + z0 * SDX, p[1] + z0 * SDY]); pts.push([p[0] + z1 * SDX, p[1] + z1 * SDY]); }
    }
    const lift = z0;
    shadowPoly(ctx, hull(pts), clamp(0.34 - lift * 0.003, 0.12, 0.34), (3 + lift * 0.12) * ctx.__px);
  }

  function drawBlock(ctx, b, env) {
    const z0 = b.z || 0, z1 = z0 + b.h;
    const col = b.col;
    const wl = env && env.waterline || 0;
    if (b.shape === 'cyl') {
      const r = b.l / 2;
      const yb = b.y - z0 * K, yt = b.y - z1 * K;
      const g = ctx.createLinearGradient(b.x - r, 0, b.x + r, 0);
      g.addColorStop(0, rgb(col, 0.86)); g.addColorStop(0.35, rgb(col, 0.98)); g.addColorStop(0.75, rgb(col, 0.78)); g.addColorStop(1, rgb(col, 0.6));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(b.x - r, yt); ctx.lineTo(b.x - r, yb);
      ctx.arc(b.x, yb, r, Math.PI, 0, true);
      ctx.lineTo(b.x + r, yt);
      ctx.closePath(); ctx.fill();
      if (wl > 0.2) {
        ctx.fillStyle = 'rgba(70,120,140,0.28)';
        ctx.beginPath(); ctx.moveTo(b.x - r, yb - wl * K); ctx.lineTo(b.x - r, yb); ctx.arc(b.x, yb, r, Math.PI, 0, true); ctx.lineTo(b.x + r, yb - wl * K); ctx.arc(b.x, yb - wl * K, r, 0, Math.PI, false); ctx.fill();
      }
      ctx.drawImage(endGrain(col, r), b.x - r, yt - r, r * 2, r * 2);
      return;
    }
    const P = corners(b);
    // 側面
    for (let i = 0; i < 4; i++) {
      const p = P[i], q = P[(i + 1) % 4];
      const ex = q[0] - p[0], ey = q[1] - p[1];
      const el = Math.hypot(ex, ey);
      const nx = ey / el, ny = -ex / el;
      if (ny <= 0.02) continue;
      const m = 0.64 + 0.16 * Math.max(0, -nx) + 0.08 * ny;
      const g = ctx.createLinearGradient(0, Math.min(p[1], q[1]) - z1 * K, 0, Math.max(p[1], q[1]) - z0 * K);
      g.addColorStop(0, rgb(col, m * 1.04)); g.addColorStop(1, rgb(col, m * 0.86));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1] - z0 * K); ctx.lineTo(q[0], q[1] - z0 * K);
      ctx.lineTo(q[0], q[1] - z1 * K); ctx.lineTo(p[0], p[1] - z1 * K);
      ctx.closePath(); ctx.fill();
      // 木口の線
      ctx.strokeStyle = rgba(col, 0.35, 0.55); ctx.lineWidth = 0.7;
      ctx.stroke();
      if (wl > 0.2) {
        const w2 = Math.min(wl, b.h) * K;
        ctx.fillStyle = 'rgba(60,110,130,0.30)';
        ctx.beginPath();
        ctx.moveTo(p[0], p[1] - z0 * K); ctx.lineTo(q[0], q[1] - z0 * K);
        ctx.lineTo(q[0], q[1] - z0 * K - w2); ctx.lineTo(p[0], p[1] - z0 * K - w2);
        ctx.closePath(); ctx.fill();
      }
    }
    // 上面
    ctx.save();
    ctx.translate(b.x, b.y - z1 * K);
    ctx.rotate(b.a);
    ctx.drawImage(woodTop(col, b.l, b.w, b.kind), -b.l / 2, -b.w / 2, b.l, b.w);
    ctx.restore();
  }

  // 水ぎわの白い輪
  function waterRing(ctx, b, t, amt) {
    ctx.save();
    ctx.globalAlpha = clamp(amt, 0, 1);
    const path = (g) => {
      ctx.beginPath();
      if (b.shape === 'cyl') ctx.arc(b.x, b.y, b.l / 2 + g, 0, TAU);
      else { const P = corners(b, g); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); }
    };
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,255,255,0.20)'; ctx.lineWidth = 5; path(4 + Math.sin(t * 5) * 0.8); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.6; path(1.5); ctx.stroke();
    ctx.restore();
  }

  // ---------- 木箱 ----------
  function drawBoxBack(ctx, bx) {
    const x0 = bx.x - bx.w / 2, x1 = bx.x + bx.w / 2, y0 = bx.y - bx.d / 2, y1 = bx.y + bx.d / 2, th = 8, h = bx.h;
    // 内側の奥の壁
    let g = ctx.createLinearGradient(0, y0 + th - h * K, 0, y0 + th);
    g.addColorStop(0, '#a77c4e'); g.addColorStop(1, '#6e4f30');
    ctx.fillStyle = g;
    ctx.fillRect(x0 + th, y0 + th - h * K, x1 - x0 - 2 * th, (h - 3) * K);
    // 底
    g = ctx.createLinearGradient(0, y0 + th, 0, y1 - th);
    g.addColorStop(0, '#5d4228'); g.addColorStop(1, '#7c5a38');
    ctx.fillStyle = g;
    ctx.fillRect(x0 + th, y0 + th - 3 * K, x1 - x0 - 2 * th, y1 - y0 - 2 * th);
    // 板の継ぎ目
    ctx.strokeStyle = 'rgba(40,25,10,0.35)'; ctx.lineWidth = 1;
    for (let i = 1; i < 3; i++) { const yy = y0 + th - h * K + i * (h - 3) * K / 3; ctx.beginPath(); ctx.moveTo(x0 + th, yy); ctx.lineTo(x1 - th, yy); ctx.stroke(); }
  }
  function drawBoxFront(ctx, bx) {
    const x0 = bx.x - bx.w / 2, x1 = bx.x + bx.w / 2, y0 = bx.y - bx.d / 2, y1 = bx.y + bx.d / 2, th = 8, h = bx.h;
    // 手前の外壁
    const g = ctx.createLinearGradient(0, y1 - h * K, 0, y1);
    g.addColorStop(0, '#b88c5a'); g.addColorStop(1, '#8d6840');
    ctx.fillStyle = g;
    ctx.fillRect(x0, y1 - h * K, x1 - x0, h * K);
    ctx.strokeStyle = 'rgba(60,35,15,0.4)'; ctx.lineWidth = 1;
    for (let i = 1; i < 3; i++) { const yy = y1 - h * K + i * h * K / 3; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke(); }
    // 木目
    ctx.strokeStyle = 'rgba(110,70,35,0.22)'; ctx.lineWidth = 0.7;
    for (let i = 0; i < 9; i++) { const yy = y1 - h * K + 2 + i * (h * K - 4) / 9; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.bezierCurveTo(x0 + 60, yy + 1.5, x1 - 60, yy - 1.5, x1, yy); ctx.stroke(); }
    // 取っ手の穴
    ctx.fillStyle = '#3b2814';
    const hy = y1 - h * K * 0.62;
    ctx.beginPath(); ctx.ellipse(bx.x, hy, 18, 5, 0, 0, TAU); ctx.fill();
    // 釘
    ctx.fillStyle = '#555';
    for (const xx of [x0 + 6, x1 - 6]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(xx, y1 - h * K + 6 + i * 11, 1.2, 0, TAU); ctx.fill(); }
    // 縁の上面
    ctx.fillStyle = '#d4ad78';
    ctx.fillRect(x0, y0 - h * K, x1 - x0, th);           // 奥
    ctx.fillRect(x0, y1 - th - h * K, x1 - x0, th);      // 手前
    ctx.fillRect(x0, y0 - h * K, th, y1 - y0);           // 左
    ctx.fillRect(x1 - th, y0 - h * K, th, y1 - y0);      // 右
    ctx.strokeStyle = 'rgba(255,245,220,0.6)'; ctx.lineWidth = 1;
    ctx.strokeRect(x0 + 0.5, y0 - h * K + 0.5, x1 - x0 - 1, y1 - y0 - 1);
    ctx.strokeStyle = 'rgba(80,50,20,0.5)';
    ctx.strokeRect(x0 + th, y0 - h * K + th, x1 - x0 - 2 * th, y1 - y0 - 2 * th);
  }

  // ---------- 花壇のレンガ ----------
  function bricksSprite(L, scale) {
    const b = L.bed, br = 14, hgt = 22;
    const x0 = b.x0 - br, x1 = b.x1 + br, y0 = L.fenceY - 2, y1 = b.y1 + br;
    const pad = 4;
    const cv = document.createElement('canvas');
    const w = x1 - x0 + pad * 2, h = y1 - y0 + hgt * K + pad * 2;
    cv.width = Math.ceil(w * scale); cv.height = Math.ceil(h * scale);
    const c = cv.getContext('2d');
    c.scale(scale, scale);
    c.translate(-x0 + pad, -y0 + hgt * K + pad);
    const rr = G.Ground.rng(91);
    const brick = (bx0, by0, bx1, by1, hz) => {
      const base = [168 + rr() * 30, 86 + rr() * 22, 62 + rr() * 16];
      // 上面
      c.fillStyle = rgb(base, 1.08);
      c.fillRect(bx0, by0 - hz * K, bx1 - bx0, by1 - by0);
      // 手前の面
      const g = c.createLinearGradient(0, by1 - hz * K, 0, by1);
      g.addColorStop(0, rgb(base, 0.86)); g.addColorStop(1, rgb(base, 0.66));
      c.fillStyle = g;
      c.fillRect(bx0, by1 - hz * K, bx1 - bx0, hz * K);
      c.strokeStyle = 'rgba(220,210,190,0.55)'; c.lineWidth = 1;
      c.strokeRect(bx0 + 0.5, by0 - hz * K + 0.5, bx1 - bx0 - 1, by1 - by0 - 1);
      for (let s = 0; s < 6; s++) { c.fillStyle = 'rgba(60,20,10,0.25)'; c.fillRect(bx0 + rr() * (bx1 - bx0), by0 - hz * K + rr() * (by1 - by0), 1.2, 1.2); }
    };
    // 左右の列（奥から手前へ）
    for (let y = y0; y < y1 - br; y += 26) {
      brick(x0, y, x0 + br, Math.min(y + 25, y1 - br), hgt);
      brick(x1 - br, y, x1, Math.min(y + 25, y1 - br), hgt);
    }
    // 手前の列（すき間は開ける）
    for (let x = x0; x < x1 - 1; x += 30) {
      const xa = x, xb = Math.min(x + 29, x1);
      let gap = false;
      for (const g of b.gaps) if (xb > g[0] && xa < g[1]) gap = true;
      if (gap) {
        // すき間の両側だけ切る
        for (const g of b.gaps) {
          if (xb > g[0] && xa < g[1]) {
            if (xa < g[0]) brick(xa, y1 - br, g[0], y1, hgt);
            if (xb > g[1]) brick(g[1], y1 - br, xb, y1, hgt);
          }
        }
        continue;
      }
      brick(xa, y1 - br, xb, y1, hgt);
    }
    return { canvas: cv, x: x0 - pad, y: y0 - hgt * K - pad, w, h };
  }

  // ---------- 植物 ----------
  const LEAF_DRY = [150, 136, 72], LEAF_OK = [62, 132, 48], LEAF_HI = [110, 170, 70];
  function leaf(ctx, x, y, ang, len, wid, col, droop) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    const g = ctx.createLinearGradient(0, -wid, 0, wid);
    g.addColorStop(0, rgb(col, 1.15)); g.addColorStop(1, rgb(col, 0.78));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(len * 0.25, -wid * 1.1, len * 0.7, -wid * 0.9 + droop, len, droop * 1.6);
    ctx.bezierCurveTo(len * 0.7, wid * 0.8 + droop, len * 0.25, wid * 1.05, 0, 0);
    ctx.fill();
    ctx.strokeStyle = rgba(col, 0.6, 0.65); ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, droop * 0.4, len * 0.95, droop * 1.5); ctx.stroke();
    ctx.restore();
  }

  // 茎の形を計算（側面の2D：u=横, z=高さ）
  function stemPts(H, droop, lean, n) {
    const pts = [[0, 0]];
    let a = -Math.PI / 2 + lean, u = 0, z = 0;
    const seg = H / n;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      a += droop * t * t * 0.9 / n * 3;
      u += Math.cos(a) * seg; z += -Math.sin(a) * seg;
      pts.push([u, z, a]);
    }
    return pts;
  }

  function drawSunflower(ctx, p, t) {
    const b = p.b, sw = Math.sin(t * 1.1 + p.ph) * (0.03 + 0.03 * b) + Math.sin(t * 2.7 + p.ph * 2) * 0.012;
    const droop = lerp(2.3, 0.05, easeOut(b)) * (1 + Math.sin(t * 0.8 + p.ph) * 0.04);
    const H = lerp(p.H * 0.72, p.H, b);
    const pts = stemPts(H, droop * p.dir, sw + p.lean * (1 - b * 0.6), 10);
    const leafCol = mixc(LEAF_DRY, LEAF_OK, b);
    const X = (q) => p.x + q[0], Y = (q) => p.y - q[1] * K;
    // 茎
    ctx.strokeStyle = rgb(mixc([120, 118, 66], [70, 120, 46], b), 1);
    ctx.lineCap = 'round';
    ctx.lineWidth = 6.5;
    ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q))); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,220,0.25)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(X(q) - 1.2, Y(q)) : ctx.moveTo(X(q) - 1.2, Y(q))); ctx.stroke();
    // 葉
    for (const [idx, side] of [[3, -1], [4, 1], [6, -1], [7, 1]]) {
      const q = pts[idx];
      const la = side < 0 ? Math.PI : 0;
      const up = lerp(1.2, -0.35, easeOut(b)) * (side < 0 ? -1 : 1);
      const ang = la + up + Math.sin(t * 1.6 + p.ph + idx) * 0.06;
      leaf(ctx, X(q), Y(q), ang, lerp(30, 44, b), lerp(9, 16, b), leafCol, 0);
    }
    // 花
    const top = pts[pts.length - 1];
    const hx = X(top), hy = Y(top);
    const face = easeOut(b);
    const rH = lerp(19, 29, b);
    const hang = (1 - face);
    const cx = hx + Math.cos(top[2]) * rH * 0.4 * hang * p.dir, cy = hy + rH * 0.75 * hang;
    const sq = lerp(0.35, 1.0, face);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((1 - face) * 0.5 * p.dir + sw * 2);
    const petalCol = mixc([158, 124, 58], [255, 198, 22], b);
    const petalCol2 = mixc([130, 100, 46], [246, 170, 10], b);
    const nP = 22;
    const pl = lerp(rH * 0.55, rH * 0.95, b);
    for (let layer = 0; layer < 2; layer++) {
      for (let i = 0; i < nP; i++) {
        const a = (i + layer * 0.5) / nP * TAU;
        const curl = (1 - b) * 0.9 * Math.max(0, Math.sin(a));
        ctx.save();
        ctx.scale(1, sq);
        ctx.rotate(a);
        ctx.translate(rH * 0.62, 0);
        ctx.rotate(curl);
        ctx.fillStyle = rgb(layer ? petalCol : petalCol2, 1);
        ctx.beginPath(); ctx.ellipse(pl * 0.5, 0, pl * 0.55, lerp(2.2, 4.0, b), 0, 0, TAU); ctx.fill();
        ctx.restore();
      }
    }
    // 中心
    ctx.save(); ctx.scale(1, sq);
    const g = ctx.createRadialGradient(-rH * 0.2, -rH * 0.2, 1, 0, 0, rH * 0.7);
    g.addColorStop(0, rgb(mixc([120, 100, 70], [110, 70, 30], b), 1)); g.addColorStop(1, rgb(mixc([80, 64, 44], [60, 36, 14], b), 1));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, rH * 0.66, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(30,18,6,0.35)';
    for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * rH * 0.58; ctx.beginPath(); ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.1, 0, TAU); ctx.fill(); }
    ctx.restore();
    // うつむいた時は裏側（緑のがく）を少し見せる
    if (hang > 0.2) {
      ctx.globalAlpha = clamp((hang - 0.2) * 1.4, 0, 0.9);
      ctx.fillStyle = rgb(mixc([110, 112, 60], [70, 110, 45], b), 1);
      ctx.beginPath(); ctx.ellipse(0, -rH * 0.15 * sq, rH * 0.7, rH * 0.55 * sq, 0, Math.PI, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function easeOut(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }

  function drawSmallFlower(ctx, p, t) {
    const b = p.b;
    const sw = Math.sin(t * 1.4 + p.ph) * (0.04 + 0.04 * b);
    const droop = lerp(1.7, 0.1, easeOut(b));
    const H = lerp(p.H * 0.8, p.H, b);
    const pts = stemPts(H, droop * p.dir, sw, 6);
    const X = (q) => p.x + q[0], Y = (q) => p.y - q[1] * K;
    const leafCol = mixc(LEAF_DRY, LEAF_OK, b);
    // 葉（根元）
    for (let i = 0; i < 4; i++) {
      const a = (i % 2 ? 0 : Math.PI) + (i < 2 ? -0.5 : 0.25) * (i % 2 ? 1 : -1) * lerp(-1.5, 1, b);
      leaf(ctx, p.x, p.y - (i < 2 ? 4 : 14), a + sw, lerp(16, 24, b), lerp(5, 8, b), leafCol, 0);
    }
    ctx.strokeStyle = rgb(mixc([120, 118, 66], [72, 124, 48], b), 1);
    ctx.lineWidth = 3.2; ctx.lineCap = 'round';
    ctx.beginPath(); pts.forEach((q, i) => i ? ctx.lineTo(X(q), Y(q)) : ctx.moveTo(X(q), Y(q))); ctx.stroke();
    const top = pts[pts.length - 1];
    const hx = X(top), hy = Y(top);
    const col = mixc([164, 138, 110], p.col, b);
    const open = easeOut(b);
    const r = lerp(p.r * 0.62, p.r, open);
    ctx.save();
    ctx.translate(hx, hy + (1 - open) * 4);
    ctx.rotate((1 - open) * 1.1 * p.dir);
    const sq = lerp(0.5, 0.9, open);
    if (p.type === 'marigold') {
      for (let ring = 2; ring >= 0; ring--) {
        const rr2 = r * (0.45 + ring * 0.28);
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * TAU + ring * 0.3;
          ctx.fillStyle = rgb(col, 0.82 + ring * 0.09 + (i % 2) * 0.05);
          ctx.beginPath(); ctx.ellipse(Math.cos(a) * rr2 * 0.6, Math.sin(a) * rr2 * 0.6 * sq, rr2 * 0.42, rr2 * 0.34 * sq, a, 0, TAU); ctx.fill();
        }
      }
    } else {
      // ジニア
      for (let layer = 0; layer < 2; layer++) {
        const n = 13;
        for (let i = 0; i < n; i++) {
          const a = (i + layer * 0.5) / n * TAU;
          ctx.save(); ctx.scale(1, sq); ctx.rotate(a);
          ctx.fillStyle = rgb(col, layer ? 1.05 : 0.86);
          ctx.beginPath(); ctx.ellipse(r * (layer ? 0.45 : 0.55), 0, r * (layer ? 0.42 : 0.5), r * 0.2, 0, 0, TAU); ctx.fill();
          ctx.restore();
        }
      }
      ctx.fillStyle = rgb(mixc([120, 100, 60], [200, 160, 40], b), 1);
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.25, r * 0.25 * sq, 0, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  // 塀にからむアサガオ
  function drawAsagao(ctx, p, t) {
    const b = p.b;
    const X0 = p.x, Y0 = p.y;
    ctx.lineCap = 'round';
    // 支柱（竹）
    ctx.strokeStyle = '#b9a56a'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(X0, Y0); ctx.lineTo(X0 + 2, Y0 - p.H * K); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,70,30,0.5)'; ctx.lineWidth = 0.8;
    for (let z = 20; z < p.H; z += 34) { ctx.beginPath(); ctx.moveTo(X0 - 1.5, Y0 - z * K); ctx.lineTo(X0 + 3, Y0 - z * K); ctx.stroke(); }
    // つる
    const n = 22;
    const vpts = [];
    for (let i = 0; i <= n; i++) {
      const z = i / n * p.H * lerp(0.85, 1, b);
      const sag = (1 - b) * Math.sin(i / n * Math.PI) * 6;
      const u = Math.sin(i * 0.9 + p.ph) * 7 + sag + Math.sin(t * 1.2 + i * 0.3 + p.ph) * 0.8;
      vpts.push([X0 + u, Y0 - z * K + (1 - b) * i * 0.4]);
    }
    ctx.strokeStyle = rgb(mixc([140, 130, 70], [80, 130, 50], b), 1); ctx.lineWidth = 1.6;
    ctx.beginPath(); vpts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
    const leafCol = mixc(LEAF_DRY, [58, 126, 50], b);
    for (let i = 2; i < n; i += 2) {
      const q = vpts[i];
      const side = (i / 2) % 2 ? 1 : -1;
      const ang = (side > 0 ? 0 : Math.PI) + lerp(1.2, 0.25, b) * side + Math.sin(t * 1.5 + i) * 0.08;
      heartLeaf(ctx, q[0], q[1], ang, lerp(8, 12, b), leafCol);
    }
    // 花
    for (const fi of p.flowers) {
      const q = vpts[fi.i];
      const fx = q[0] + fi.dx, fy = q[1] + fi.dy;
      const open = easeOut(clamp(b * 1.3 - fi.d, 0, 1));
      if (open < 0.15) {
        // しぼんだつぼみ
        ctx.fillStyle = rgb(mixc([170, 160, 150], fi.col, 0.25), 0.9);
        ctx.save(); ctx.translate(fx, fy); ctx.rotate(0.6 * fi.s);
        ctx.beginPath(); ctx.ellipse(0, 3, 2.2, 6, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(80,70,60,0.4)'; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(-1.5, 0); ctx.lineTo(1.5, 6); ctx.stroke();
        ctx.restore();
      } else {
        const r = lerp(4, 12, open);
        const g = ctx.createRadialGradient(fx, fy, 0.5, fx, fy, r);
        g.addColorStop(0, '#fffdf6'); g.addColorStop(0.22, '#f6f2ff');
        g.addColorStop(0.45, rgb(fi.col, 1.05)); g.addColorStop(1, rgb(fi.col, 0.82));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(fx, fy, r, r * 0.92, 0, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.8;
        for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + 0.3; ctx.beginPath(); ctx.moveTo(fx + Math.cos(a) * r * 0.25, fy + Math.sin(a) * r * 0.25); ctx.lineTo(fx + Math.cos(a) * r * 0.95, fy + Math.sin(a) * r * 0.88); ctx.stroke(); }
      }
    }
  }
  function heartLeaf(ctx, x, y, ang, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    ctx.fillStyle = rgb(col, 1);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(s * 0.3, -s * 0.9, s * 1.3, -s * 0.7, s * 1.5, 0);
    ctx.bezierCurveTo(s * 1.3, s * 0.7, s * 0.3, s * 0.9, 0, 0);
    ctx.fill();
    ctx.strokeStyle = rgba(col, 0.5, 0.7); ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 1.4, 0); ctx.stroke();
    ctx.restore();
  }

  // ---------- 水車 ----------
  function drawWheel(ctx, w, t) {
    const x = w.x, y = w.y, zc = 32, Rr = 42, r1 = 16, hw = 15, n = 8;
    const ang = w.ang;
    const P = (r, a, yy) => [x + Math.cos(a) * r, y + yy - (zc + Math.sin(a) * r) * K];
    const post = (yy) => {
      const px = x, py = y + yy;
      const g = ctx.createLinearGradient(px - 4, 0, px + 4, 0);
      g.addColorStop(0, '#8c6239'); g.addColorStop(1, '#5e3f22');
      ctx.fillStyle = g;
      ctx.fillRect(px - 4, py - (zc + 6) * K, 8, (zc + 6) * K + 2);
      ctx.fillStyle = '#a9794a'; ctx.fillRect(px - 4, py - (zc + 6) * K - 3, 8, 4);
      // 斜めの支え
      ctx.strokeStyle = '#7a5532'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(px - 26, py + 2); ctx.lineTo(px - 2, py - (zc - 4) * K); ctx.moveTo(px + 26, py + 2); ctx.lineTo(px + 2, py - (zc - 4) * K); ctx.stroke();
    };
    post(-hw - 9);
    const ring = (yy, m) => {
      ctx.strokeStyle = rgb([196, 150, 98], m); ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.ellipse(x, y + yy - zc * K, Rr, Rr * K, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = rgb([176, 132, 84], m); ctx.lineWidth = 2.2;
      for (let i = 0; i < n; i++) {
        const a = ang + i / n * TAU + TAU / n / 2;
        const p0 = P(4, a, yy), p1 = P(Rr, a, yy);
        ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
      }
    };
    ring(-hw, 0.72);
    // 羽根（低いものから）
    const pad = [];
    for (let i = 0; i < n; i++) { const a = ang + i / n * TAU; pad.push({ a, s: Math.sin(a) }); }
    pad.sort((p, q) => p.s - q.s);
    for (const pd of pad) {
      const a = pd.a;
      const q0 = P(r1, a, -hw), q1 = P(Rr + 5, a, -hw), q2 = P(Rr + 5, a, hw), q3 = P(r1, a, hw);
      const m = 0.72 + 0.3 * (0.5 + 0.5 * Math.cos(a + 0.8));
      const wetDark = (pd.s < -0.4 && w.wet > 0.1) ? 0.85 : 1;
      ctx.fillStyle = rgb([206, 162, 108], m * wetDark);
      ctx.beginPath(); ctx.moveTo(q0[0], q0[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q2[0], q2[1]); ctx.lineTo(q3[0], q3[1]); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(80,50,20,0.45)'; ctx.lineWidth = 0.8; ctx.stroke();
    }
    ring(hw, 1.0);
    // 軸
    ctx.strokeStyle = '#7d7d82'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(x, y - hw - 12 - zc * K); ctx.lineTo(x, y + hw + 12 - zc * K); ctx.stroke();
    ctx.fillStyle = '#9c7048';
    ctx.beginPath(); ctx.ellipse(x, y + hw - zc * K, 6, 6 * K, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#c8c8cc'; ctx.beginPath(); ctx.arc(x, y + hw - zc * K, 2, 0, TAU); ctx.fill();
    post(hw + 9);
  }

  // ---------- アヒル ----------
  function drawDuck(ctx, d, t) {
    const s = d.s;
    ctx.save();
    ctx.translate(d.x, d.y - d.z * K);
    ctx.scale(d.face * s, s);
    ctx.rotate(d.tilt);
    if (d.float > 0.5) {
      // 水面より下は隠す
      ctx.beginPath(); ctx.rect(-40, -80, 80, 80 - 4 + Math.sin(t * 2 + d.ph) * 0.6); ctx.clip();
    }
    // からだ
    let g = ctx.createRadialGradient(-6, -22, 3, 0, -12, 26);
    g.addColorStop(0, '#fff3a6'); g.addColorStop(0.45, '#ffd935'); g.addColorStop(1, '#e9a612');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-24, -24);
    ctx.quadraticCurveTo(-22, -12, -14, -4);
    ctx.quadraticCurveTo(0, 2, 16, -4);
    ctx.quadraticCurveTo(24, -10, 20, -20);
    ctx.quadraticCurveTo(10, -26, -4, -22);
    ctx.quadraticCurveTo(-16, -20, -24, -24);
    ctx.fill();
    // 羽
    ctx.strokeStyle = 'rgba(200,130,0,0.6)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-12, -16); ctx.quadraticCurveTo(-2, -8, 8, -14); ctx.stroke();
    // 頭
    g = ctx.createRadialGradient(9, -39, 2, 12, -34, 13);
    g.addColorStop(0, '#fff6b8'); g.addColorStop(0.5, '#ffd935'); g.addColorStop(1, '#eaa714');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(11, -33, 11.5, 0, TAU); ctx.fill();
    // くちばし
    g = ctx.createLinearGradient(20, -36, 20, -26);
    g.addColorStop(0, '#ffa040'); g.addColorStop(1, '#e46a10');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(19, -35); ctx.quadraticCurveTo(31, -36, 31, -30); ctx.quadraticCurveTo(28, -26, 19, -28); ctx.closePath(); ctx.fill();
    // 目
    ctx.fillStyle = '#1b1a18'; ctx.beginPath(); ctx.ellipse(14, -37, 2.2, 2.6, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(14.8, -38, 0.8, 0, TAU); ctx.fill();
    // てかり
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(6, -39, 3.2, 1.6, -0.6, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-8, -21, 5, 1.6, -0.2, 0, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------- 立水栓とホース ----------
  function drawFaucet(ctx, f, t, open) {
    const x = f.x, y = f.y, hw = 12, H = 98;
    const yb = y + hw, yt = yb - H * K;
    // 本体（手前の面）
    let g = ctx.createLinearGradient(x - hw, 0, x + hw, 0);
    g.addColorStop(0, '#b3aa9a'); g.addColorStop(0.45, '#a19785'); g.addColorStop(1, '#7f766a');
    ctx.fillStyle = g;
    ctx.fillRect(x - hw, yt, hw * 2, H * K);
    // 石目
    ctx.fillStyle = 'rgba(60,50,40,0.12)';
    for (let i = 0; i < 18; i++) ctx.fillRect(x - hw + ((i * 37) % 22), yt + 6 + ((i * 53) % (H * K - 10)), 2, 1.2);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x - hw, yt, 3, H * K);
    // 笠
    ctx.fillStyle = '#7d7466';
    ctx.fillRect(x - hw - 2, yt - 2, hw * 2 + 4, 5);
    ctx.fillStyle = '#c9c0ae';
    ctx.fillRect(x - hw - 2, yt - 2 - hw * 2 * K - 2, hw * 2 + 4, hw * 2 * K + 2);
    // 蛇口（真ちゅう）
    const ty = yb - 72 * K;
    g = ctx.createLinearGradient(x - 6, 0, x + 6, 0);
    g.addColorStop(0, '#f1d27a'); g.addColorStop(0.5, '#c99a3b'); g.addColorStop(1, '#8a6420');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, ty, 6.5, 5, 0, 0, TAU); ctx.fill();
    ctx.fillRect(x - 4, ty, 8, 10);
    ctx.beginPath(); ctx.ellipse(x, ty + 10, 4.5, 2.5, 0, 0, TAU); ctx.fill();
    // ハンドル
    ctx.save(); ctx.translate(x, ty - 7);
    ctx.fillStyle = '#9a7a30'; ctx.fillRect(-1.5, 0, 3, 4);
    ctx.scale(1, 0.55); ctx.rotate(open * 0.9);
    ctx.fillStyle = '#e6e6ea'; ctx.strokeStyle = '#8a8a92'; ctx.lineWidth = 0.8;
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.ellipse(6, 0, 6, 2.4, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.fillStyle = '#b02a2a'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x - 3.5, ty - 2, 1.5, 9);
  }

  function hosePts(L, wob) {
    const f = L.faucet, n = L.nozzle;
    const bx = n.x - Math.cos(n.ang) * 12, by = n.y - Math.sin(n.ang) * 12;
    return [[f.x + 1, f.y + 20], [f.x - 18, f.y + 52], [f.x - 20, f.y + 90], [f.x + 6, by + 8 + wob * 0.3], [bx - 22 + wob, by + 2 + wob * 0.6], [bx, by]];
  }

  function drawHose(ctx, L, t, wob) {
    const f = L.faucet;
    const ty = f.y + 12 - 72 * K + 12;
    const pts = catmullPts(hosePts(L, wob), 8);
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(f.x, ty);
      ctx.quadraticCurveTo(f.x + 1, f.y + 12, pts[0][0], pts[0][1]);
      for (const p of pts) ctx.lineTo(p[0], p[1]);
    };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.save(); ctx.translate(3, 4);
    ctx.strokeStyle = 'rgba(20,25,10,0.26)'; ctx.lineWidth = 10; path(); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = '#1c5a27'; ctx.lineWidth = 9.5; path(); ctx.stroke();
    ctx.strokeStyle = '#2e8a3c'; ctx.lineWidth = 7; path(); ctx.stroke();
    ctx.save(); ctx.translate(-1.3, -1.8);
    ctx.strokeStyle = 'rgba(180,245,180,0.6)'; ctx.lineWidth = 1.8; path(); ctx.stroke();
    ctx.restore();
    // 蛇口とのつなぎ
    ctx.fillStyle = '#f0b429'; ctx.fillRect(f.x - 5, ty - 4, 10, 6);
  }
  function catmullPts(P, sub) {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let k = 0; k < sub; k++) {
        const t = k / sub, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((c) => 0.5 * (2 * p1[c] + (-p0[c] + p2[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (-p0[c] + 3 * p1[c] - 3 * p2[c] + p3[c]) * t3)));
      }
    }
    out.push(P[P.length - 1]);
    return out;
  }

  function drawNozzle(ctx, L, t, lift) {
    const n = L.nozzle;
    ctx.save();
    ctx.translate(n.x, n.y - lift * K);
    ctx.rotate(n.ang - lift * 0.012);
    // 影
    ctx.fillStyle = 'rgba(20,20,10,0.25)';
    ctx.beginPath(); ctx.ellipse(6, 8 + lift * 0.4, 22, 6, 0, 0, TAU); ctx.fill();
    // グリップ
    let g = ctx.createLinearGradient(0, -8, 0, 8);
    g.addColorStop(0, '#ffe066'); g.addColorStop(0.5, '#f2c21b'); g.addColorStop(1, '#b8860b');
    ctx.fillStyle = '#2f8a3c';
    ctx.fillRect(-12, -5, 10, 10);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-4, -7); ctx.lineTo(22, -5); ctx.lineTo(22, 5); ctx.lineTo(-4, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(22, -4, 6, 8);
    ctx.fillStyle = '#9a9a9a';
    ctx.fillRect(27, -3, 2, 6);
    ctx.fillStyle = '#3a8f45';
    ctx.beginPath(); ctx.moveTo(2, 6); ctx.lineTo(8, 6); ctx.lineTo(4, 16); ctx.lineTo(0, 15); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // 水の流れ出し（ノズル→着水点）
  function drawJet(ctx, L, t, pow, lift) {
    const n = L.nozzle, s = L.source;
    const ca = Math.cos(n.ang), sa = Math.sin(n.ang);
    const x0 = n.x + ca * 29, y0 = n.y + sa * 29 - (6 + lift) * K;
    const x1 = s.x - 4, y1 = s.y;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - 10 * pow;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = ['rgba(200,230,240,0.35)', 'rgba(235,250,255,0.5)', 'rgba(255,255,255,0.75)'][i];
      ctx.lineWidth = [11, 7, 2.2][i] * (0.6 + 0.4 * pow);
      ctx.beginPath(); ctx.moveTo(x0, y0 + (i === 2 ? -1.5 : 0)); ctx.quadraticCurveTo(mx, my + (i === 2 ? -1.5 : 0), x1, y1); ctx.stroke();
    }
    // 流れる光
    ctx.setLineDash([3, 9]); ctx.lineDashOffset = -t * 120;
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(x0, y0 + 1); ctx.quadraticCurveTo(mx, my + 1, x1, y1); ctx.stroke();
    ctx.setLineDash([]);
  }

  // ---------- 小物 ----------
  function drawBucket(ctx, b, t) {
    const x = b.x, y = b.y, r0 = 22, r1 = 17, H = 38;
    ctx.fillStyle = 'rgba(25,25,10,0.25)';
    ctx.beginPath(); ctx.ellipse(x + 14, y + 12, 24, 13, 0.4, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(x - r0, 0, x + r0, 0);
    g.addColorStop(0, '#2e7fd6'); g.addColorStop(0.35, '#58a6f0'); g.addColorStop(1, '#1d5ea8');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - r1, y); ctx.lineTo(x - r0, y - H * K);
    ctx.lineTo(x + r0, y - H * K); ctx.lineTo(x + r1, y);
    ctx.arc(x, y, r1, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#16467e';
    ctx.beginPath(); ctx.arc(x, y - H * K, r0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(150,120,80,0.9)';
    ctx.beginPath(); ctx.arc(x + 2, y - H * K + 4, r0 - 4, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#6fb6ff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(x, y - H * K, r0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(x - r0, y - H * K); ctx.quadraticCurveTo(x - 10, y - H * K + 20, x + 4, y - H * K + 22); ctx.stroke();
  }
  function drawShovel(ctx, s) {
    ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(-0.5);
    ctx.fillStyle = 'rgba(25,25,10,0.22)'; ctx.fillRect(-20, 3, 46, 7);
    ctx.fillStyle = '#e8463a'; ctx.fillRect(-22, -3, 26, 5);
    ctx.fillStyle = '#c42f25'; ctx.fillRect(-26, -4, 5, 7);
    ctx.fillStyle = '#ef5a4c';
    ctx.beginPath(); ctx.moveTo(4, -9); ctx.quadraticCurveTo(30, -12, 32, 0); ctx.quadraticCurveTo(30, 12, 4, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(8, -6, 16, 2);
    ctx.restore();
  }
  function drawCan(ctx, c) {
    const x = c.x, y = c.y;
    ctx.fillStyle = 'rgba(25,25,10,0.25)';
    ctx.beginPath(); ctx.ellipse(x + 16, y + 10, 34, 12, 0.3, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(x - 22, 0, x + 22, 0);
    g.addColorStop(0, '#3aa060'); g.addColorStop(0.4, '#5cc47e'); g.addColorStop(1, '#2a7a45');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - 20, y); ctx.lineTo(x - 18, y - 40 * K); ctx.quadraticCurveTo(x, y - 48 * K, x + 18, y - 40 * K); ctx.lineTo(x + 20, y);
    ctx.quadraticCurveTo(x, y + 8, x - 20, y); ctx.fill();
    // 注ぎ口
    ctx.strokeStyle = '#3aa060'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + 16, y - 10); ctx.lineTo(x + 40, y - 40 * K); ctx.stroke();
    ctx.fillStyle = '#2a7a45'; ctx.beginPath(); ctx.ellipse(x + 42, y - 41 * K, 5, 4, -0.6, 0, TAU); ctx.fill();
    // 取っ手
    ctx.strokeStyle = '#2f8a52'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x - 14, y - 38 * K); ctx.quadraticCurveTo(x - 4, y - 66 * K, x + 10, y - 40 * K); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x - 12, y - 34 * K, 4, 22);
  }
  function drawSandals(ctx, s) {
    for (const dx of [-12, 12]) {
      ctx.save(); ctx.translate(s.x + dx, s.y + (dx > 0 ? 4 : 0)); ctx.rotate(dx > 0 ? 0.12 : -0.08);
      ctx.fillStyle = 'rgba(25,25,10,0.22)'; ctx.beginPath(); ctx.ellipse(2, 3, 10, 21, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#f07aa0'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 21, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#fbd3df'; ctx.beginPath(); ctx.ellipse(0, -1, 7.5, 18, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#e0457a'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-8, -6); ctx.quadraticCurveTo(0, -14, 8, -6); ctx.stroke();
      ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.arc(0, -10, 3, 0, TAU); ctx.fill();
      ctx.restore();
    }
  }
  function drawBall(ctx, b, t) {
    const r = 26, x = b.x, y = b.y - r * K - Math.abs(Math.sin(t * 0.6)) * 0;
    ctx.fillStyle = 'rgba(25,25,10,0.25)';
    ctx.beginPath(); ctx.ellipse(b.x + 12, b.y + 6, r * 1.05, r * 0.6, 0.3, 0, TAU); ctx.fill();
    const cols = ['#ff4b4b', '#ffffff', '#2f86ff', '#ffffff', '#ffd23a', '#ffffff'];
    const rot = Math.sin(t * 0.5) * 0.05;
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = cols[i];
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.arc(x, y, r, rot + i / 6 * TAU - Math.PI / 2, rot + (i + 1) / 6 * TAU - Math.PI / 2);
      ctx.closePath(); ctx.fill();
    }
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 2, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.65)'); g.addColorStop(0.4, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,0.3)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#eee'; ctx.beginPath(); ctx.arc(x, y, 4, 0, TAU); ctx.fill();
  }

  // ---------- チョウ ----------
  function drawButterfly(ctx, f, t) {
    const flap = Math.abs(Math.sin(f.fl));
    ctx.save();
    // 影
    ctx.fillStyle = 'rgba(20,20,10,0.16)';
    ctx.beginPath(); ctx.ellipse(f.x + f.z * SDX, f.y + f.z * SDY, 7 * (0.4 + flap * 0.6), 4, 0, 0, TAU); ctx.fill();
    ctx.translate(f.x, f.y - f.z * K);
    ctx.rotate(f.dir);
    const col = f.col, edge = f.edge;
    for (const side of [-1, 1]) {
      ctx.save(); ctx.scale(side * (0.25 + flap * 0.75), 1);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(0, -1); ctx.bezierCurveTo(6, -12, 14, -10, 12, -2); ctx.bezierCurveTo(10, 1, 4, 1, 0, 0); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, 1); ctx.bezierCurveTo(7, 2, 10, 9, 5, 10); ctx.bezierCurveTo(2, 9, 0, 5, 0, 1); ctx.fill();
      ctx.fillStyle = edge;
      ctx.beginPath(); ctx.arc(10, -7, 2, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#3a3428';
    ctx.beginPath(); ctx.ellipse(0, 0, 1.3, 5.5, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a3428'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(-3, -9); ctx.moveTo(0, -5); ctx.lineTo(3, -9); ctx.stroke();
    ctx.restore();
  }

  // ---------- 葉っぱ（落ち葉・木の枝） ----------
  function drawLeafSprite(ctx, x, y, a, s, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s);
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(0, -6, 8, 0); ctx.quadraticCurveTo(0, 6, -8, 0); ctx.fill();
    ctx.strokeStyle = 'rgba(40,60,20,0.5)'; ctx.lineWidth = 0.6;
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.stroke();
    ctx.restore();
  }

  function drawCanopy(ctx, c, t) {
    // 画面の端からのぞく枝
    for (const lf of c.leaves) {
      const sw = Math.sin(t * 0.9 + lf.ph) * lf.amp + Math.sin(t * 2.3 + lf.ph * 1.7) * lf.amp * 0.3;
      ctx.save();
      ctx.translate(lf.x + sw * 6, lf.y + sw * 2);
      ctx.rotate(lf.a + sw * 0.15);
      ctx.fillStyle = lf.col;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.quadraticCurveTo(lf.s * 0.5, -lf.s * 0.42, lf.s, 0); ctx.quadraticCurveTo(lf.s * 0.5, lf.s * 0.42, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  // ---------- 虹 ----------
  function drawRainbow(ctx, rb, a) {
    if (a <= 0.005) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const cols = [[255, 40, 40], [255, 140, 20], [255, 230, 30], [70, 210, 60], [40, 150, 255], [80, 70, 230], [150, 60, 210]];
    const band = rb.r * 0.085;
    const steps = 36;
    for (let i = 0; i < steps; i++) {
      const f = i / (steps - 1);
      const ci = f * (cols.length - 1);
      const c0 = cols[Math.floor(ci)], c1 = cols[Math.min(cols.length - 1, Math.floor(ci) + 1)];
      const c = mixc(c0, c1, ci - Math.floor(ci));
      ctx.strokeStyle = rgba(c, a * 0.2);
      ctx.lineWidth = band / steps * 1.6;
      ctx.beginPath(); ctx.arc(rb.x, rb.y, rb.r - f * band, Math.PI + rb.cut, TAU - rb.cut); ctx.stroke();
    }
    // 外側の淡い虹
    for (let i = 0; i < 20; i++) {
      const f = i / 19;
      const ci = (1 - f) * (cols.length - 1);
      const c = cols[Math.round(ci)];
      ctx.strokeStyle = rgba(c, a * 0.06);
      ctx.lineWidth = band * 1.1 / 20 * 1.6;
      ctx.beginPath(); ctx.arc(rb.x, rb.y, rb.r * 1.2 + f * band * 1.1, Math.PI + rb.cut, TAU - rb.cut); ctx.stroke();
    }
    // 内側の明るさ
    const g = ctx.createRadialGradient(rb.x, rb.y, rb.r * 0.5, rb.x, rb.y, rb.r - band);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,' + (a * 0.12) + ')');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(rb.x, rb.y, rb.r - band, Math.PI, TAU); ctx.fill();
    ctx.restore();
  }

  // ---------- 手（ヒント） ----------
  function drawHand(ctx, x, y, s, press, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.rotate(-0.35);
    const sc = 1 - press * 0.08;
    ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath(); ctx.ellipse(10, 46, 22, 9, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffdcc2'; ctx.strokeStyle = '#b97f5c'; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
    ctx.beginPath();
    // 人さし指（先が原点）
    ctx.moveTo(-5, 2);
    ctx.quadraticCurveTo(-6, -2, 0, -2);
    ctx.quadraticCurveTo(6, -2, 5, 2);
    ctx.lineTo(6, 26);
    // 中指・薬指・小指（にぎる）
    ctx.quadraticCurveTo(14, 20, 19, 27);
    ctx.quadraticCurveTo(26, 24, 29, 32);
    ctx.quadraticCurveTo(36, 31, 36, 40);
    ctx.quadraticCurveTo(38, 60, 22, 66);
    ctx.lineTo(0, 66);
    ctx.quadraticCurveTo(-14, 60, -16, 46);
    // 親指
    ctx.quadraticCurveTo(-26, 36, -18, 31);
    ctx.quadraticCurveTo(-12, 30, -6, 38);
    ctx.lineTo(-5, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(185,127,92,0.6)'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(6, 28); ctx.quadraticCurveTo(12, 34, 18, 30); ctx.moveTo(19, 30); ctx.quadraticCurveTo(24, 36, 29, 34); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-1, 4, 2, 4, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function drawGhost(ctx, h, t, a) {
    const b = { x: h.x, y: h.y, a: h.a, l: 120, w: 28 };
    const P = corners(b, 3);
    const pulse = 0.5 + 0.5 * Math.sin(t * 4);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(255,255,255,' + (0.18 + pulse * 0.17) + ')';
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 + pulse * 0.35) + ')';
    ctx.lineWidth = 3 + pulse * 2;
    ctx.setLineDash([10, 7]); ctx.lineDashOffset = -t * 20;
    ctx.beginPath(); P.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  G.Draw = {
    K, SDX, SDY, corners, hull, shadowPoly, blockShadow, drawBlock, waterRing,
    drawBoxBack, drawBoxFront, bricksSprite,
    drawSunflower, drawSmallFlower, drawAsagao, drawWheel, drawDuck,
    drawFaucet, drawHose, drawNozzle, drawJet,
    drawBucket, drawShovel, drawCan, drawSandals, drawBall,
    drawButterfly, drawLeafSprite, drawCanopy, drawRainbow, drawHand, drawGhost,
    rgb, rgba, mixc, lerp, clamp, easeOut
  };
})(window);
