// d06 — フライパンの中の生地 → ふくらんで こんがり焼けたカステラ、切り分けたひと切れ
(function () {
  'use strict';
  const D6 = window.D6;
  const C = (D6.cake = {});
  const TAU = Math.PI * 2;

  const TOP = [[0, '#f7e0a0'], [0.22, '#f3d684'], [0.45, '#efc565'], [0.65, '#e6ad4f'], [0.82, '#d8953f'], [1, '#c98034']];
  const SIDE = [[0, '#f4dc94'], [0.35, '#ebc36a'], [0.6, '#dc9d4c'], [0.85, '#c4813a'], [1, '#b36f30']];
  function ramp(st, t) {
    t = D6.clamp(t, 0, 1);
    for (let i = 0; i < st.length - 1; i++) if (t <= st[i + 1][0]) return D6.mix(st[i][1], st[i + 1][1], (t - st[i][0]) / (st[i + 1][0] - st[i][0]));
    return D6.hex(st[st.length - 1][1]);
  }
  C.topCol = (b) => ramp(TOP, b);
  C.sideCol = (b) => ramp(SIDE, b);
  const SPONGE = '#f6d672';

  C.build = function (K) {
    // 焼き色のまだら
    const W = 256, H = 128;
    const cv = D6.canvas(W, H);
    const id = cv.g.createImageData(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = D6.fbm(x * 0.05, y * 0.1, 4), m = D6.fbm(x * 0.21 + 9, y * 0.42, 2);
      const i = (y * W + x) * 4;
      const v = D6.clamp((n - 0.42) * 2.2 + (m - 0.5) * 0.5, 0, 1);
      id.data[i] = 120; id.data[i + 1] = 62; id.data[i + 2] = 22; id.data[i + 3] = v * 200;
    }
    cv.g.putImageData(id, 0, 0);
    C.crustTex = cv.c;
    // 中身（スポンジ）の模様
    const sv = D6.canvas(128, 128);
    D6.seed(321);
    sv.g.fillStyle = SPONGE; sv.g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 520; i++) {
      const x = D6.rnd(128), y = D6.rnd(128), rr = D6.rnd(0.6, 2.4);
      sv.g.fillStyle = D6.r() < 0.7 ? 'rgba(214,160,60,0.55)' : 'rgba(255,240,180,0.8)';
      sv.g.beginPath(); sv.g.ellipse(x, y, rr * 1.3, rr, 0, 0, TAU); sv.g.fill();
    }
    C.spongeTex = sv.c;
    C.K = K;
  };

  // st: { x, floorY, rx, ry, h, dome, bake, gloss, removed:Set, cuts:[angles], pin:[], bub:[], ribbons:[] }
  C.topY = (st) => st.floorY - st.h;
  C.topPoint = function (st, u, v) {
    const d = st.dome * Math.max(0, 1 - (u * u + v * v));
    return [st.x + u * st.rx, C.topY(st) + v * st.ry - d];
  };
  C.secA = (i) => -Math.PI / 2 - Math.PI / 8 + i * Math.PI / 4; // 扇形 i の始まりの角
  C.secMid = (i) => C.secA(i) + Math.PI / 8;

  function topPath(g, st) {
    const ty = C.topY(st);
    g.beginPath();
    if (!st.removed || st.removed.size === 0) { g.ellipse(st.x, ty, st.rx, st.ry, 0, 0, TAU); return; }
    for (let i = 0; i < 8; i++) {
      if (st.removed.has(i)) continue;
      const a0 = C.secA(i), a1 = a0 + Math.PI / 4;
      g.moveTo(st.x, ty);
      g.ellipse(st.x, ty, st.rx, st.ry, 0, a0, a1);
      g.closePath();
    }
  }

  C.draw = function (g, st, t) {
    const ty = C.topY(st);
    const rem = st.removed || new Set();
    // 抜けたところの焼けあと
    if (rem.size) {
      g.save();
      g.fillStyle = 'rgba(150,95,40,0.35)';
      for (const i of rem) {
        const a0 = C.secA(i);
        g.beginPath(); g.moveTo(st.x, st.floorY); g.ellipse(st.x, st.floorY, st.rx * 0.98, st.ry * 0.98, 0, a0, a0 + Math.PI / 4); g.closePath(); g.fill();
      }
      g.restore();
      // 切り口（こちらを向いている面だけ）
      const faces = [];
      for (let i = 0; i < 8; i++) {
        if (rem.has(i)) continue;
        const a0 = C.secA(i), a1 = a0 + Math.PI / 4;
        if (rem.has((i + 7) % 8)) { const nrm = a0 - Math.PI / 2; if (Math.sin(nrm) > 0.02) faces.push(a0); }
        if (rem.has((i + 1) % 8)) { const nrm = a1 + Math.PI / 2; if (Math.sin(nrm) > 0.02) faces.push(a1); }
      }
      faces.sort((p, q) => Math.sin(p) - Math.sin(q));
      for (const a of faces) C.face(g, st.x, st.floorY, ty, st.rx, st.ry, a, st.bake);
    }
    // 側面（手前半分）
    const sc = C.sideCol(st.bake);
    if (st.h > 2) {
      g.save();
      g.beginPath();
      const segs = [];
      for (let i = 0; i < 8; i++) {
        if (rem.has(i)) continue;
        const b0 = C.secA(i), b1 = b0 + Math.PI / 4;
        const lo = Math.max(0, b0), hi = Math.min(Math.PI, b1);
        if (hi > lo) segs.push([lo, hi]);
        const b0b = b0 + TAU, b1b = b1 + TAU;
        const lo2 = Math.max(0, b0b), hi2 = Math.min(Math.PI, b1b);
        if (hi2 > lo2) segs.push([lo2, hi2]);
      }
      for (const [lo, hi] of segs) {
        g.moveTo(st.x + Math.cos(lo) * st.rx, ty + Math.sin(lo) * st.ry);
        g.ellipse(st.x, ty, st.rx, st.ry, 0, lo, hi);
        g.lineTo(st.x + Math.cos(hi) * st.rx, st.floorY + Math.sin(hi) * st.ry);
        g.ellipse(st.x, st.floorY, st.rx, st.ry, 0, hi, lo, true);
        g.closePath();
      }
      const gr = g.createLinearGradient(st.x - st.rx, 0, st.x + st.rx, 0);
      gr.addColorStop(0, D6.rgba(D6.shade(sc, 0.15))); gr.addColorStop(0.4, D6.rgba(sc)); gr.addColorStop(1, D6.rgba(D6.shade(sc, -0.32)));
      g.fillStyle = gr; g.fill();
      g.clip();
      const gv = g.createLinearGradient(0, ty + st.ry - 4, 0, st.floorY + st.ry);
      gv.addColorStop(0, 'rgba(255,240,200,0.25)'); gv.addColorStop(0.3, 'rgba(255,240,200,0)'); gv.addColorStop(1, 'rgba(90,45,15,' + (0.15 + st.bake * 0.25).toFixed(2) + ')');
      g.fillStyle = gv; g.fillRect(st.x - st.rx, ty, st.rx * 2, st.h + st.ry * 2);
      // 側面のきめ
      if (st.bake > 0.3) {
        g.globalAlpha = D6.ss(0.3, 0.9, st.bake) * 0.5;
        g.drawImage(C.crustTex, st.x - st.rx, ty, st.rx * 2, st.h + st.ry);
        g.globalAlpha = 1;
      }
      g.restore();
    }
    // 上の面
    g.save();
    topPath(g, st);
    const tc = C.topCol(st.bake);
    const cx = st.x - st.rx * 0.25, cy = ty - st.ry * 0.3 - st.dome * 0.6;
    const gr = g.createRadialGradient(cx, cy, 5, st.x, ty, st.rx * 1.05);
    gr.addColorStop(0, D6.rgba(D6.shade(tc, 0.22 + st.dome * 0.004)));
    gr.addColorStop(0.55, D6.rgba(tc));
    gr.addColorStop(1, D6.rgba(D6.shade(tc, -0.22 - st.bake * 0.15)));
    g.fillStyle = gr; g.fill();
    g.clip();
    // ふちから焼ける
    const ge = g.createRadialGradient(st.x, ty, st.rx * 0.6, st.x, ty, st.rx * 1.02);
    ge.addColorStop(0, 'rgba(150,80,25,0)'); ge.addColorStop(1, 'rgba(150,80,25,' + (D6.ss(0.15, 0.7, st.bake) * 0.6).toFixed(3) + ')');
    g.save();
    g.fillStyle = ge;
    g.translate(st.x, ty); g.scale(1, st.ry / st.rx); g.translate(-st.x, -ty);
    g.fillRect(st.x - st.rx * 1.2, ty - st.rx * 1.2, st.rx * 2.4, st.rx * 2.4);
    g.restore();
    // まだらの焼き色
    if (st.bake > 0.35) {
      g.globalAlpha = D6.ss(0.35, 1, st.bake) * 0.5;
      g.drawImage(C.crustTex, st.x - st.rx, ty - st.ry - st.dome, st.rx * 2, st.ry * 2 + st.dome);
      g.globalAlpha = 1;
    }
    // 流しこんだ時の帯（だんだん沈む）
    if (st.ribbons) {
      for (const rb of st.ribbons) {
        const a = rb.a;
        if (a <= 0.01) continue;
        g.strokeStyle = 'rgba(255,248,215,' + (0.5 * a).toFixed(3) + ')'; g.lineWidth = 3;
        g.beginPath();
        for (let i = 0; i < rb.pts.length; i++) { const p = C.topPoint(st, rb.pts[i][0], rb.pts[i][1]); if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }
        g.stroke();
        g.strokeStyle = 'rgba(190,140,50,' + (0.25 * a).toFixed(3) + ')'; g.lineWidth = 1.5;
        g.beginPath();
        for (let i = 0; i < rb.pts.length; i++) { const p = C.topPoint(st, rb.pts[i][0], rb.pts[i][1]); if (i) g.lineTo(p[0], p[1] + 2.5); else g.moveTo(p[0], p[1] + 2.5); }
        g.stroke();
      }
    }
    // 穴（泡がはじけたあと）
    if (st.pin) {
      for (const p of st.pin) {
        const q = C.topPoint(st, p.u, p.v);
        const dk = 0.22 + st.bake * 0.25;
        g.fillStyle = 'rgba(' + Math.round(175 - st.bake * 60) + ',' + Math.round(120 - st.bake * 50) + ',50,' + dk.toFixed(2) + ')';
        g.beginPath(); g.ellipse(q[0], q[1], p.r, p.r * 0.6, 0, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255,250,220,' + (0.35 * (1 - st.bake)).toFixed(2) + ')';
        g.beginPath(); g.ellipse(q[0] - p.r * 0.3, q[1] - p.r * 0.5, p.r * 0.6, p.r * 0.25, 0, 0, TAU); g.fill();
      }
    }
    // 焼いている途中の泡
    if (st.bub) {
      for (const b of st.bub) {
        const q = C.topPoint(st, b.u, b.v);
        const l = b.life / b.max;
        const rr = b.r * Math.min(1, l * 3);
        g.fillStyle = 'rgba(255,248,220,0.6)';
        g.beginPath(); g.ellipse(q[0], q[1] - rr * 0.3, rr, rr * 0.7, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(170,120,40,0.4)'; g.lineWidth = 0.8;
        g.beginPath(); g.ellipse(q[0], q[1] - rr * 0.3, rr, rr * 0.7, 0, 0.2, Math.PI - 0.2); g.stroke();
        g.fillStyle = 'rgba(255,255,255,0.9)';
        g.beginPath(); g.arc(q[0] - rr * 0.35, q[1] - rr * 0.6, rr * 0.25, 0, TAU); g.fill();
      }
    }
    // つや（はじめの生地）
    if (st.gloss > 0.01) {
      const gs = g.createRadialGradient(st.x - st.rx * 0.3, ty - st.ry * 0.45, 0, st.x - st.rx * 0.3, ty - st.ry * 0.45, st.rx * 0.5);
      gs.addColorStop(0, 'rgba(255,255,255,' + (0.55 * st.gloss).toFixed(3) + ')'); gs.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gs; g.beginPath(); g.ellipse(st.x - st.rx * 0.3, ty - st.ry * 0.45, st.rx * 0.45, st.ry * 0.22, 0, 0, TAU); g.fill();
    }
    // 焼きあがりのつや
    if (st.bake > 0.75) {
      const a = D6.ss(0.75, 1, st.bake) * 0.35;
      const gs = g.createRadialGradient(st.x - st.rx * 0.28, ty - st.ry * 0.35 - st.dome * 0.7, 0, st.x - st.rx * 0.28, ty - st.ry * 0.35 - st.dome * 0.7, st.rx * 0.45);
      gs.addColorStop(0, 'rgba(255,235,190,' + a.toFixed(3) + ')'); gs.addColorStop(1, 'rgba(255,235,190,0)');
      g.fillStyle = gs; g.fillRect(st.x - st.rx, ty - st.ry - st.dome, st.rx * 2, st.ry * 2 + st.dome);
    }
    // 切れ目
    if (st.cuts && st.cuts.length) {
      for (const c of st.cuts) {
        const len = D6.clamp(c.p, 0, 1);
        const a = c.a;
        const p0 = C.topPoint(st, 0, 0);
        g.lineCap = 'round';
        g.strokeStyle = 'rgba(110,60,20,0.7)'; g.lineWidth = 2.2;
        g.beginPath(); g.moveTo(p0[0], p0[1]);
        for (let k = 1; k <= 12; k++) { const u = Math.cos(a) * k / 12 * len, v = Math.sin(a) * k / 12 * len; const q = C.topPoint(st, u, v); g.lineTo(q[0], q[1]); }
        g.stroke();
        g.strokeStyle = 'rgba(255,230,160,0.5)'; g.lineWidth = 1;
        g.beginPath(); g.moveTo(p0[0], p0[1] + 1.5);
        for (let k = 1; k <= 12; k++) { const u = Math.cos(a) * k / 12 * len, v = Math.sin(a) * k / 12 * len; const q = C.topPoint(st, u, v); g.lineTo(q[0], q[1] + 1.5); }
        g.stroke();
      }
    }
    g.restore();
  };

  // 切り口の面（中心から角度 a の線にそった縦の面）
  C.face = function (g, x, fy, ty, rx, ry, a, bake, rimFactor = 1) {
    const ex = x + Math.cos(a) * rx * rimFactor, ey = Math.sin(a) * ry * rimFactor;
    g.save();
    g.beginPath();
    g.moveTo(x, ty); g.lineTo(ex, ty + ey); g.lineTo(ex, fy + ey); g.lineTo(x, fy); g.closePath();
    g.fillStyle = SPONGE; g.fill();
    g.clip();
    const pat = g.createPattern(C.spongeTex, 'repeat');
    g.fillStyle = pat; g.globalAlpha = 0.9;
    g.fillRect(Math.min(x, ex) - 2, ty - Math.abs(ey) - 4, Math.abs(ex - x) + 4, fy - ty + Math.abs(ey) * 2 + 8);
    g.globalAlpha = 1;
    // 上と下の焼き色
    const H = fy - ty;
    const tc = C.topCol(bake), sc = C.sideCol(bake);
    g.strokeStyle = D6.rgba(D6.shade(tc, -0.1)); g.lineWidth = Math.max(2, H * 0.12);
    g.beginPath(); g.moveTo(x, ty); g.lineTo(ex, ty + ey); g.stroke();
    g.strokeStyle = D6.rgba(D6.shade(sc, -0.15)); g.lineWidth = Math.max(1.5, H * 0.07);
    g.beginPath(); g.moveTo(x, fy); g.lineTo(ex, fy + ey); g.stroke();
    // 面の向きで明るさ
    const lit = -Math.cos(a) * 0.5;
    g.fillStyle = lit > 0 ? 'rgba(255,250,225,' + (lit * 0.3).toFixed(2) + ')' : 'rgba(120,70,20,' + (-lit * 0.25).toFixed(2) + ')';
    g.fillRect(Math.min(x, ex) - 2, ty - Math.abs(ey) - 4, Math.abs(ex - x) + 4, H + Math.abs(ey) * 2 + 8);
    g.restore();
  };

  // ひと切れ：横から見た扇形（左が先っぽ、右が外がわの焼き目）。原点は底のまん中
  C.makeSlice = function (st, scale, K) {
    const L = st.rx * 0.95 * scale, H = Math.max(20, st.h * scale), D = L * 0.26;
    const x0 = -L / 2, x1 = L / 2;
    const spr = D6.sprite(x0 - 6, -H - D - 8, x1 + D * 0.3 + 8, 10, K, (g) => {
      const tc = C.topCol(st.bake), sc = C.sideCol(st.bake);
      D6.shadow(g, 4, 2, L * 0.6, 7 + D * 0.2, 0.28);
      // 上の面（先っぽから奥へ広がる三角）
      g.beginPath(); g.moveTo(x0, -H); g.lineTo(x1, -H); g.lineTo(x1 - L * 0.06, -H - D); g.closePath();
      const gt = g.createLinearGradient(0, -H - D, 0, -H);
      gt.addColorStop(0, D6.rgba(D6.shade(tc, 0.18))); gt.addColorStop(1, D6.rgba(D6.shade(tc, -0.05)));
      g.fillStyle = gt; g.fill();
      g.save(); g.clip(); g.globalAlpha = 0.5; g.drawImage(C.crustTex, x0, -H - D, L, D); g.restore();
      // 外がわの焼き目（右のはし）
      g.beginPath(); g.moveTo(x1, -H); g.lineTo(x1 - L * 0.06, -H - D); g.lineTo(x1 - L * 0.06, -D * 0.95); g.lineTo(x1, 0); g.closePath();
      g.fillStyle = D6.rgba(D6.shade(sc, -0.25)); g.fill();
      // 切り口（ふわふわの黄色）
      g.save();
      g.beginPath(); g.rect(x0, -H, L, H);
      g.fillStyle = SPONGE; g.fill();
      g.clip();
      g.fillStyle = g.createPattern(C.spongeTex, 'repeat');
      g.globalAlpha = 0.85; g.fillRect(x0, -H, L, H); g.globalAlpha = 1;
      const gl = g.createLinearGradient(x0, 0, x1, 0);
      gl.addColorStop(0, 'rgba(255,250,225,0.25)'); gl.addColorStop(1, 'rgba(150,90,30,0.12)');
      g.fillStyle = gl; g.fillRect(x0, -H, L, H);
      // 上の焼き目と下の焼き目
      const tH = Math.max(3, H * 0.13), bH = Math.max(2, H * 0.07);
      const gc = g.createLinearGradient(0, -H, 0, -H + tH);
      gc.addColorStop(0, D6.rgba(D6.shade(tc, -0.15))); gc.addColorStop(0.75, D6.rgba(tc)); gc.addColorStop(1, 'rgba(240,190,90,0)');
      g.fillStyle = gc; g.fillRect(x0, -H, L, tH * 1.3);
      g.fillStyle = D6.rgba(D6.shade(sc, -0.2)); g.fillRect(x0, -bH, L, bH);
      g.restore();
      g.strokeStyle = 'rgba(120,70,25,0.35)'; g.lineWidth = 1;
      g.strokeRect(x0, -H, L, H);
    });
    spr.L = L; spr.H = H; spr.x0s = x0;
    return spr;
  };
  // かじる：先っぽ（左）から順に。かじったところを返す
  C.bite = function (spr, k, n) {
    const g = spr.g;
    const t = (k + 1) / n;
    const L = spr.L, H = spr.H;
    const cx = spr.x0s + L * t;
    const rr = Math.max(8, H * 0.26);
    g.save();
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.beginPath();
    g.rect(-1e3, -1e3, cx + 1e3, 2e3);
    const nb = Math.max(3, Math.round((H * 1.5) / (rr * 1.4)));
    for (let i = 0; i <= nb; i++) { const y = 8 - (H * 1.4 + 16) * (i / nb); g.moveTo(cx + rr, y); g.arc(cx, y, rr, 0, TAU); }
    g.fill();
    if (k >= n - 1) g.fillRect(-1e3, -1e3, 2e3, 2e3);
    g.restore();
    return [cx, -H * 0.5];
  };
})();
