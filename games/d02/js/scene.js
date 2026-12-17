'use strict';
/* =========================================================
   はいけい（そら・き・えだ・さく・くさはら・いけ）と とまりば
   仮想座標：たかさ 834、はばは がめんに あわせて VW
   ========================================================= */
window.Scene = (function () {
  const VH = 834;
  const PI = Math.PI;

  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function ell(c, x, y, rx, ry, r) { c.beginPath(); c.ellipse(x, y, rx, ry, r || 0, 0, PI * 2); }

  function layout(VW) {
    const L = { VW, VH };
    L.groundY = 652;
    L.fence = { x0: VW * 0.55, x1: VW + 30, top: 510, postTop: 486, bottom: 700 };
    L.pond = { cx: VW * 0.665, cy: 772, rx: VW * 0.125, ry: 46, surf: 766 };
    L.branch = { x0: VW * 0.04, x1: VW * 0.52 };
    L.branchY = (x) => { // えだの うえの めん
      const u = Math.max(0, Math.min(1, (x - L.branch.x0) / (L.branch.x1 - L.branch.x0)));
      const yc = 338 - 30 * u - 12 * Math.sin(PI * u);
      const th = 44 - 28 * u;
      return { top: yc - th / 2, yc, th };
    };
    L.perches = [
      { id: 'b1', type: 'branch', x: VW * 0.20 },
      { id: 'b2', type: 'branch', x: VW * 0.37 },
      { id: 'f1', type: 'fence', x: VW * 0.66 },
      { id: 'f2', type: 'fence', x: VW * 0.85 },
      { id: 'g1', type: 'ground', x: VW * 0.27, y: 742 },
      { id: 'g2', type: 'ground', x: VW * 0.43, y: 748 },
      { id: 'w1', type: 'water', x: VW * 0.615, y: L.pond.surf },
      { id: 'w2', type: 'water', x: VW * 0.715, y: L.pond.surf }
    ];
    for (const p of L.perches) {
      if (p.type === 'branch') p.y = L.branchY(p.x).top + 3;
      if (p.type === 'fence') p.y = L.fence.top + 1;
    }
    L.albumBtn = { x: VW - 86, y: VH - 86 };
    return L;
  }

  /* ---------------- そら ---------------- */
  function drawSky(c, L) {
    const g = c.createLinearGradient(0, 0, 0, 660);
    g.addColorStop(0, '#78c4f6'); g.addColorStop(0.55, '#b4e1ff'); g.addColorStop(1, '#eaf8ff');
    c.fillStyle = g; c.fillRect(0, 0, L.VW, 700);
    // おひさま
    const sx = L.VW - 140, sy = 96;
    const sg = c.createRadialGradient(sx, sy, 20, sx, sy, 170);
    sg.addColorStop(0, 'rgba(255,250,200,0.95)'); sg.addColorStop(0.35, 'rgba(255,245,190,0.45)'); sg.addColorStop(1, 'rgba(255,245,190,0)');
    c.fillStyle = sg; c.fillRect(sx - 180, sy - 180, 360, 360);
    ell(c, sx, sy, 50, 50); c.fillStyle = '#fff3a0'; c.fill();
    c.lineWidth = 4; c.strokeStyle = '#ffd25a'; c.stroke();
  }

  /* ---------------- じめん ---------------- */
  function drawLand(c, L, R) {
    const VW = L.VW;
    // とおくの おか
    c.fillStyle = '#b5e3c0';
    c.beginPath(); c.moveTo(0, 600);
    for (let x = 0; x <= VW; x += 20) c.lineTo(x, 560 - Math.sin(x / 260 + 1.2) * 34 - Math.sin(x / 90) * 6);
    c.lineTo(VW, 700); c.lineTo(0, 700); c.closePath(); c.fill();
    c.fillStyle = '#9fd99f';
    c.beginPath(); c.moveTo(0, 640);
    for (let x = 0; x <= VW; x += 20) c.lineTo(x, 612 - Math.sin(x / 180 + 3.1) * 22);
    c.lineTo(VW, 700); c.lineTo(0, 700); c.closePath(); c.fill();
    // とおくの き
    for (let i = 0; i < 7; i++) {
      const x = VW * (0.22 + i * 0.12) + R() * 30, y = 600 - Math.sin(x / 180 + 3.1) * 22 + 6;
      c.fillStyle = '#7fc489'; ell(c, x, y - 18, 22 + R() * 10, 20 + R() * 8); c.fill();
    }

    // さく
    drawFence(c, L);

    // くさはら
    const gg = c.createLinearGradient(0, L.groundY, 0, VH);
    gg.addColorStop(0, '#9edc74'); gg.addColorStop(1, '#72c053');
    c.fillStyle = gg;
    c.beginPath(); c.moveTo(0, L.groundY + 6);
    for (let x = 0; x <= VW; x += 24) c.lineTo(x, L.groundY + Math.sin(x / 70) * 4);
    c.lineTo(VW, VH); c.lineTo(0, VH); c.closePath(); c.fill();
    // しげみ（さくの したに）
    for (let x = L.fence.x0 - 30; x < VW + 40; x += 46 + R() * 20) {
      const y = L.groundY + 2;
      const r = 26 + R() * 14;
      c.fillStyle = '#6dbb58'; ell(c, x, y, r * 1.2, r); c.fill();
      c.fillStyle = '#86cf68'; ell(c, x - r * 0.3, y - r * 0.35, r * 0.6, r * 0.45); c.fill();
    }
    // くさ と はな
    for (let i = 0; i < 90; i++) {
      const x = R() * VW, y = L.groundY + 16 + R() * (VH - L.groundY - 20);
      if (inPond(L, x, y, 24)) continue;
      c.strokeStyle = 'rgba(70,150,60,0.55)'; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x - 5, y + 4); c.lineTo(x - 2, y - 6); c.moveTo(x, y + 4); c.lineTo(x + 1, y - 9); c.moveTo(x + 4, y + 4); c.lineTo(x + 7, y - 5); c.stroke();
    }
    const fcols = ['#ff8fb8', '#ffd84a', '#ffffff', '#c9a8ff', '#ff9e7a'];
    for (let i = 0; i < 46; i++) {
      const x = R() * VW, y = L.groundY + 20 + R() * (VH - L.groundY - 30);
      if (inPond(L, x, y, 30)) continue;
      drawFlower(c, x, y, 6 + R() * 4, fcols[(R() * fcols.length) | 0]);
    }
    drawPond(c, L, R);
    drawTree(c, L, R);
  }

  function inPond(L, x, y, m) {
    const p = L.pond; const dx = (x - p.cx) / (p.rx + m), dy = (y - p.cy) / (p.ry + m);
    return dx * dx + dy * dy < 1;
  }

  function drawFlower(c, x, y, r, col) {
    c.strokeStyle = '#4f9e45'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y + r * 0.6); c.lineTo(x, y + r * 2.2); c.stroke();
    c.fillStyle = col;
    for (let k = 0; k < 5; k++) { const a = k * PI * 2 / 5; ell(c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.55); c.fill(); }
    c.fillStyle = col === '#ffd84a' ? '#ff9a3d' : '#ffd84a'; ell(c, x, y, r * 0.38, r * 0.38); c.fill();
  }

  /* ---------------- さく ---------------- */
  function drawFence(c, L) {
    const F = L.fence;
    const wood = '#fff6e6', line = '#c4a06e';
    c.lineJoin = 'round';
    for (let x = F.x0; x < F.x1; x += 96) {
      c.beginPath();
      c.moveTo(x - 13, F.bottom); c.lineTo(x - 13, F.postTop + 12); c.quadraticCurveTo(x, F.postTop - 8, x + 13, F.postTop + 12); c.lineTo(x + 13, F.bottom); c.closePath();
      c.fillStyle = wood; c.fill(); c.lineWidth = 3; c.strokeStyle = line; c.stroke();
      c.fillStyle = 'rgba(196,160,110,0.25)'; c.fillRect(x + 4, F.postTop + 14, 6, F.bottom - F.postTop - 20);
    }
    for (const [y, h] of [[F.top, 22], [F.top + 88, 18]]) {
      c.beginPath(); c.rect(F.x0 - 30, y, F.x1 - F.x0 + 40, h);
      c.fillStyle = wood; c.fill(); c.lineWidth = 3; c.strokeStyle = line; c.stroke();
      c.fillStyle = 'rgba(196,160,110,0.22)'; c.fillRect(F.x0 - 28, y + h - 7, F.x1 - F.x0 + 36, 5);
    }
  }

  /* ---------------- いけ ---------------- */
  function pondPath(c, p, grow) {
    c.beginPath(); c.ellipse(p.cx, p.cy, p.rx + (grow || 0), p.ry + (grow || 0) * 0.5, 0, 0, PI * 2);
  }
  function drawPond(c, L, R) {
    const p = L.pond;
    // いし
    for (let a = 0; a < PI * 2; a += 0.22) {
      const x = p.cx + Math.cos(a) * (p.rx + 8), y = p.cy + Math.sin(a) * (p.ry + 5);
      c.fillStyle = (Math.round(a * 10) % 3) ? '#c9ccd6' : '#b5b9c7';
      ell(c, x, y, 15 + R() * 6, 9 + R() * 3); c.fill();
    }
    pondPath(c, p);
    const g = c.createLinearGradient(0, p.cy - p.ry, 0, p.cy + p.ry);
    g.addColorStop(0, '#8fdcff'); g.addColorStop(1, '#4fa9e6');
    c.fillStyle = g; c.fill();
    c.lineWidth = 3; c.strokeStyle = '#3d8fc9'; c.stroke();
    // ひかり
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.ellipse(p.cx - p.rx * 0.35, p.cy - p.ry * 0.25, p.rx * 0.25, p.ry * 0.18, 0, PI * 1.1, PI * 1.6); c.stroke();
    c.beginPath(); c.ellipse(p.cx + p.rx * 0.4, p.cy + p.ry * 0.35, p.rx * 0.15, p.ry * 0.12, 0, PI * 1.1, PI * 1.7); c.stroke();
    // はすのは
    lily(c, p.cx - p.rx * 0.72, p.cy + p.ry * 0.15, 18, true);
    lily(c, p.cx + p.rx * 0.78, p.cy - p.ry * 0.05, 15, false);
    // がま
    for (let i = 0; i < 4; i++) {
      const x = p.cx + p.rx * 0.95 + i * 9, y = p.cy - p.ry * 0.2 + i * 6;
      c.strokeStyle = '#4f9e45'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x, y + 20); c.quadraticCurveTo(x + 3, y - 30, x - 2 + i, y - 62 + i * 8); c.stroke();
      if (i % 2 === 0) { c.fillStyle = '#9a6a43'; ell(c, x - 1 + i, y - 58 + i * 8, 5, 13); c.fill(); }
    }
  }
  function lily(c, x, y, r, flower) {
    c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, 0.3, PI * 2 - 0.15); c.closePath();
    c.fillStyle = '#5cbf5a'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#3e9a45'; c.stroke();
    c.scale(1, 1);
    if (flower) {
      c.fillStyle = '#ffb3cf';
      for (let k = 0; k < 6; k++) { const a = -PI / 2 + (k - 2.5) * 0.4; ell(c, x + Math.cos(a) * 6, y - 6 + Math.sin(a) * 6, 4, 8, a + PI / 2); c.fill(); }
      c.fillStyle = '#ffe066'; ell(c, x, y - 6, 3.5, 3.5); c.fill();
    }
  }

  /* ---------------- き と えだ ---------------- */
  function drawTree(c, L, R) {
    const VW = L.VW;
    const tx = VW * 0.045;
    const bark = '#a57148', barkD = '#7d5232', line = '#6a4429';
    // みき
    c.beginPath();
    c.moveTo(-40, -20); c.lineTo(tx + 34, -20);
    c.bezierCurveTo(tx + 30, 300, tx + 40, 560, tx + 70, 690);
    c.quadraticCurveTo(tx + 20, 676, tx - 10, 700); c.quadraticCurveTo(-30, 690, -40, 700); c.closePath();
    const tg = c.createLinearGradient(-40, 0, tx + 60, 0);
    tg.addColorStop(0, barkD); tg.addColorStop(0.6, bark); tg.addColorStop(1, '#b98256');
    c.fillStyle = tg; c.fill(); c.lineWidth = 3.5; c.strokeStyle = line; c.stroke();
    c.strokeStyle = 'rgba(90,55,30,0.45)'; c.lineWidth = 2.5; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const y = 380 + i * 34 + R() * 12, x = tx - 10 + R() * 30;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6, y + 10, x + 2, y + 24); c.stroke();
    }
    // とりの おうち
    const hx = tx + 6, hy = 470;
    c.save(); c.translate(hx, hy);
    c.fillStyle = '#ffb3c7'; c.strokeStyle = '#b5587a'; c.lineWidth = 3;
    c.beginPath(); c.rect(-30, -20, 60, 62); c.fill(); c.stroke();
    c.fillStyle = '#ff7aa2'; c.beginPath(); c.moveTo(-40, -16); c.lineTo(0, -52); c.lineTo(40, -16); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#5a3a2a'; ell(c, 0, 8, 11, 11); c.fill();
    c.strokeStyle = '#b5587a'; c.beginPath(); c.moveTo(-6, 30); c.lineTo(6, 30); c.stroke();
    c.restore();

    // えだ
    const B = L.branch;
    c.beginPath();
    const steps = 24;
    for (let i = 0; i <= steps; i++) { const x = B.x0 + (B.x1 - B.x0) * i / steps; const b = L.branchY(x); i === 0 ? c.moveTo(x, b.yc - b.th / 2) : c.lineTo(x, b.yc - b.th / 2); }
    const endB = L.branchY(B.x1);
    c.quadraticCurveTo(B.x1 + 14, endB.yc, B.x1, endB.yc + endB.th / 2);
    for (let i = steps; i >= 0; i--) { const x = B.x0 + (B.x1 - B.x0) * i / steps; const b = L.branchY(x); c.lineTo(x, b.yc + b.th / 2); }
    c.closePath();
    const bg = c.createLinearGradient(0, 290, 0, 360);
    bg.addColorStop(0, '#c08a5e'); bg.addColorStop(1, '#8d5d39');
    c.fillStyle = bg; c.fill(); c.lineWidth = 3.5; c.strokeStyle = line; c.stroke();
    c.strokeStyle = 'rgba(255,230,200,0.35)'; c.lineWidth = 3;
    c.beginPath();
    for (let i = 0; i <= steps; i++) { const x = B.x0 + (B.x1 - B.x0) * i / steps; const b = L.branchY(x); i === 0 ? c.moveTo(x, b.yc - b.th / 2 + 6) : c.lineTo(x, b.yc - b.th / 2 + 6); }
    c.stroke();
    // こえだ と は
    const twig = (x, up) => {
      const b = L.branchY(x);
      const y0 = up ? b.yc - b.th / 2 + 2 : b.yc + b.th / 2 - 2;
      const ex = x + 30, ey = y0 + (up ? -38 : 34);
      c.strokeStyle = line; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y0); c.quadraticCurveTo(x + 6, (y0 + ey) / 2, ex, ey); c.stroke();
      c.strokeStyle = '#a57148'; c.lineWidth = 3.5; c.stroke();
      leaf(c, ex, ey, 0.4); leaf(c, ex - 8, ey + (up ? 10 : -8), -0.8);
    };
    twig(VW * 0.29, false); twig(VW * 0.46, false); twig(B.x1 - 10, true);

    // は（うえの もりもり）
    const blobs = [];
    for (let i = 0; i < 26; i++) {
      const u = i / 25;
      blobs.push([-40 + u * VW * 0.44 + R() * 30, 60 + Math.sin(u * PI) * 70 - 40 + R() * 60, 58 + R() * 34]);
    }
    for (const [x, y, r] of blobs) { c.fillStyle = '#4fa552'; ell(c, x, y + 8, r, r * 0.9); c.fill(); }
    for (const [x, y, r] of blobs) { c.fillStyle = '#69bf5f'; ell(c, x, y, r * 0.92, r * 0.82); c.fill(); }
    for (const [x, y, r] of blobs) { c.fillStyle = '#86d474'; ell(c, x - r * 0.25, y - r * 0.28, r * 0.45, r * 0.35); c.fill(); }
    // さくら いろの はな
    for (let i = 0; i < 16; i++) {
      const x = R() * VW * 0.42, y = 20 + R() * 140;
      c.fillStyle = '#ffc2d6';
      for (let k = 0; k < 5; k++) { const a = k * PI * 2 / 5; ell(c, x + Math.cos(a) * 5, y + Math.sin(a) * 5, 4.5, 4.5); c.fill(); }
      c.fillStyle = '#fff0a0'; ell(c, x, y, 3, 3); c.fill();
    }
  }
  function leaf(c, x, y, a) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(12, -12, 26, 0); c.quadraticCurveTo(12, 12, 0, 0); c.closePath();
    c.fillStyle = '#69bf5f'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#3e8f45'; c.stroke();
    c.restore();
  }

  /* ---------------- くも（まいフレーム） ---------------- */
  function makeClouds(VW) {
    const R = rng(7);
    const arr = [];
    for (let i = 0; i < 5; i++) arr.push({ x: R() * VW, y: 60 + R() * 230, s: 0.7 + R() * 0.6, v: 6 + R() * 8 });
    return arr;
  }
  function drawClouds(c, clouds, VW, dt) {
    for (const cl of clouds) {
      cl.x += cl.v * dt;
      if (cl.x > VW + 160) cl.x = -160;
      const s = cl.s;
      c.save(); c.translate(cl.x, cl.y); c.scale(s, s);
      c.fillStyle = 'rgba(255,255,255,0.92)';
      ell(c, 0, 0, 60, 30); c.fill(); ell(c, -40, 8, 36, 22); c.fill(); ell(c, 42, 8, 40, 22); c.fill(); ell(c, 8, -18, 34, 28); c.fill();
      c.restore();
    }
  }

  /* ---------------- くみたて ---------------- */
  function build(pw, ph, K, VW) {
    const L = layout(VW);
    const sky = document.createElement('canvas'); sky.width = pw; sky.height = ph;
    const sc = sky.getContext('2d'); sc.setTransform(K, 0, 0, K, 0, 0);
    drawSky(sc, L);
    const land = document.createElement('canvas'); land.width = pw; land.height = ph;
    const lc = land.getContext('2d'); lc.setTransform(K, 0, 0, K, 0, 0);
    drawLand(lc, L, rng(20261217));
    return { L, sky, land, clouds: makeClouds(VW) };
  }

  return { build, drawClouds, layout, VH, drawFlower };
})();
