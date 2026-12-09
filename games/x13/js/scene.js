/* x13 ポンプでポン — 舞台（市民プールの夏の昼）
   空・入道雲・木・フェンス・プールサイド・コースロープ・空気入れ・ホース・しぶき・トンボ・葉っぱ */
(function () {
  'use strict';
  const X = (window.X13 = window.X13 || {});
  const P = {}; // 使い回し用の投影結果

  const S = (X.scene = {
    W: 1,
    H: 1,
    dpr: 1,
    DZ: 0.14, // プールサイドの高さ（水面から）
    depth: 0.95, // 水深
    sun: (function () {
      const v = [0.6, 0.22, 0.77];
      const l = Math.hypot(v[0], v[1], v[2]);
      return [v[0] / l, v[1] / l, v[2] / l];
    })(),
    caches: {},
    clouds: [],
    trees: []
  });

  function mkCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  S.mkCanvas = mkCanvas;

  /* ---------------- レイアウト ---------------- */
  S.layout = function (W, H, dpr) {
    S.W = W;
    S.H = H;
    S.dpr = dpr;
    const portrait = H > W * 1.05;
    S.portrait = portrait;
    const beta = (20 * Math.PI) / 180;
    const f = portrait ? Math.max(0.7 * W, 0.45 * H) : 0.62 * Math.min(H, W / 1.25);
    const horizonY = portrait ? 0.235 * H : 0.215 * H;
    X.setCam({ Hc: 1.3, beta: beta, f: f, cx: W * 0.5, cy: horizonY + f * Math.tan(beta), W: W, H: H });
    const cam = X.cam;
    S.horizonY = horizonY;

    // 奥のプールの縁
    const farSY = horizonY + (portrait ? 0.085 : 0.095) * H;
    let uf = X.unproject(cam.cx, farSY, 0);
    S.yFar = X.clamp(uf ? uf.y : 10, 6, 16);
    // 手前のプールサイドの縁
    const nearSY = portrait ? 0.84 * H : 0.885 * H;
    const un = X.unproject(cam.cx, nearSY, S.DZ);
    S.yNear = un ? Math.max(0.3, un.y) : 0.9;
    // 動物が待つ場所（右のプールサイド、プールの 1/3 くらいの奥行き）→ そこから右の縁を決める
    const yw = S.yNear + (S.yFar - S.yNear) * (portrait ? 0.4 : 0.33);
    const wantSX = portrait ? 0.84 * W : 0.875 * W;
    const Fw = yw * cam.cb + (cam.Hc - S.DZ) * cam.sb;
    const xs = ((wantSX - cam.cx) * Fw) / f;
    S.xR = xs - 0.62;
    S.wait = { x: xs, y: yw, z: S.DZ, side: 'right' };

    // 空気入れを押す浮き輪の位置
    const hs = portrait ? X.unproject(W * 0.6, H * (W / H < 0.6 ? 0.56 : 0.6), 0) : X.unproject(W * 0.5, H * 0.655, 0);
    S.home = { x: hs.x, y: hs.y };
    // 浮き輪の大きさ（m）
    S.ringR = 0.4;
    S.ringr = 0.15;

    // コースロープ
    S.yRope = S.yNear + (S.yFar - S.yNear) * 0.74;

    // 空気入れ（画面座標）
    if (portrait) S.pump = { x: W * 0.17, y: H * 0.985, s: Math.min(H * 0.31, W * 0.56) };
    else S.pump = { x: W * 0.115, y: H * 0.985, s: H * 0.5 };

    S.buildCaches();
  };

  /* 奥行き y での画面左右の端（水面上の x） */
  S.xAtScreen = function (sx, y, z) {
    const cam = X.cam;
    const F = y * cam.cb + (cam.Hc - (z || 0)) * cam.sb;
    return ((sx - cam.cx) * F) / cam.f;
  };

  /* ---------------- 下ごしらえ（キャッシュ） ---------------- */
  S.buildCaches = function () {
    const W = S.W,
      H = S.H,
      d = S.dpr;
    const C = S.caches;
    C.sky = mkCanvas(W * d, H * d);
    drawSky(C.sky.getContext('2d'), W, H, d);
    C.back = mkCanvas(W * d, H * d);
    drawBack(C.back.getContext('2d'), W, H, d);
    C.near = mkCanvas(W * d, H * d);
    drawNear(C.near.getContext('2d'), W, H, d);
    buildClouds();
    buildTrees();
  };

  function noisePattern(ctx, alpha, dark) {
    const c = mkCanvas(96, 96);
    const g = c.getContext('2d');
    const img = g.createImageData(96, 96);
    const R = X.mulberry(7);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = R();
      const on = v > 0.5;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = on ? 255 : dark || 0;
      img.data[i + 3] = Math.floor(R() * 255 * alpha);
    }
    g.putImageData(img, 0, 0);
    return ctx.createPattern(c, 'repeat');
  }

  function drawSky(g, W, H, d) {
    g.setTransform(d, 0, 0, d, 0, 0);
    const hy = S.horizonY;
    const gr = g.createLinearGradient(0, 0, 0, hy + H * 0.15);
    gr.addColorStop(0, '#2f78cf');
    gr.addColorStop(0.45, '#5d9fe3');
    gr.addColorStop(0.8, '#a9d0f2');
    gr.addColorStop(1, '#d9ecf8');
    g.fillStyle = gr;
    const skyBottom = pt(0, S.yFar, S.DZ)[1] + 1;
    g.fillRect(0, 0, W, skyBottom);
    // 太陽のある右上がまぶしい
    const sg = g.createRadialGradient(W * 1.02, -H * 0.08, 0, W * 1.02, -H * 0.08, H * 0.75);
    sg.addColorStop(0, 'rgba(255,253,240,0.95)');
    sg.addColorStop(0.18, 'rgba(255,250,225,0.45)');
    sg.addColorStop(0.5, 'rgba(255,248,230,0.1)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = sg;
    g.fillRect(0, 0, W, skyBottom);
  }

  /* 雲（入道雲と小さな積雲） */
  function cloudSprite(w, h, tower, seed) {
    const d = S.dpr;
    const c = mkCanvas(w * d, h * d);
    const g = c.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    const R = X.mulberry(seed);
    const puffs = [];
    const base = h * 0.9;
    if (tower) {
      // 入道雲：下が広く、上へもくもく
      for (let i = 0; i < 70; i++) {
        const tt = R();
        const yy = base - tt * h * 0.78;
        const half = w * (0.46 - tt * 0.22) * (0.75 + R() * 0.3);
        const xx = w * 0.5 + (R() * 2 - 1) * half * 0.8 + Math.sin(tt * 5) * w * 0.03;
        const rr = h * (0.07 + R() * 0.08) * (1.1 - tt * 0.4);
        puffs.push([xx, yy, rr]);
      }
      for (let i = 0; i < 18; i++) puffs.push([w * (0.08 + R() * 0.84), base - R() * h * 0.12, h * (0.05 + R() * 0.05)]);
    } else {
      for (let i = 0; i < 22; i++) {
        const tt = R();
        const xx = w * (0.15 + R() * 0.7);
        const yy = base - R() * h * 0.45 * (1 - Math.abs(xx / w - 0.5) * 1.4);
        puffs.push([xx, yy, h * (0.14 + R() * 0.14) * (1 - Math.abs(xx / w - 0.5))]);
        void tt;
      }
    }
    puffs.sort((a, b) => b[1] - a[1]);
    for (const p of puffs) {
      const gr = g.createRadialGradient(p[0] + p[2] * 0.35, p[1] - p[2] * 0.4, p[2] * 0.1, p[0], p[1], p[2]);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.5, '#f6f8fb');
      gr.addColorStop(0.86, 'rgba(214,225,237,0.96)');
      gr.addColorStop(1, 'rgba(214,225,237,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(p[0], p[1], p[2], 0, X.TAU);
      g.fill();
    }
    // 底を平らに・青っぽい陰
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = '#000';
    g.fillRect(0, base, w, h);
    g.globalCompositeOperation = 'source-atop';
    const sh = g.createLinearGradient(0, base - h * 0.35, 0, base);
    sh.addColorStop(0, 'rgba(150,170,200,0)');
    sh.addColorStop(1, 'rgba(140,160,195,0.45)');
    g.fillStyle = sh;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  function buildClouds() {
    const W = S.W,
      H = S.H,
      hy = S.horizonY;
    S.clouds = [];
    const big = Math.min(W, H * 1.6);
    S.clouds.push({ img: cloudSprite(big * 0.36, big * 0.3, true, 11), x: W * 0.12, y: hy + big * 0.03, w: big * 0.36, h: big * 0.3, v: -2.2 });
    S.clouds.push({ img: cloudSprite(big * 0.24, big * 0.19, true, 23), x: W * 0.68, y: hy + big * 0.035, w: big * 0.24, h: big * 0.19, v: -1.6 });
    for (let i = 0; i < 4; i++) {
      const w = big * X.rand(0.1, 0.17);
      S.clouds.push({ img: cloudSprite(w, w * 0.45, false, 40 + i), x: W * (0.1 + i * 0.27), y: hy * X.rand(0.25, 0.75), w: w, h: w * 0.45, v: -X.rand(3, 6) });
    }
  }

  S.drawClouds = function (g, dt) {
    const W = S.W;
    for (const c of S.clouds) {
      c.x += c.v * dt;
      if (c.x + c.w < -10) c.x = W + 10;
      g.drawImage(c.img, c.x, c.y - c.h, c.w, c.h);
    }
  };

  /* 木（夏の濃い緑）。風でゆっくり揺れる */
  function treeSprite(w, h, seed) {
    const d = S.dpr;
    const c = mkCanvas(w * d, h * d);
    const g = c.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    const R = X.mulberry(seed);
    // 幹と枝
    g.strokeStyle = '#4f4034';
    g.lineCap = 'round';
    g.lineWidth = w * 0.055;
    g.beginPath();
    g.moveTo(w * 0.5, h);
    g.quadraticCurveTo(w * 0.47, h * 0.78, w * 0.5, h * 0.55);
    g.stroke();
    g.lineWidth = w * 0.025;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(w * 0.5, h * (0.75 - i * 0.06));
      g.quadraticCurveTo(w * (0.5 + (i % 2 ? 0.12 : -0.12)), h * (0.6 - i * 0.05), w * (0.5 + (i % 2 ? 0.22 : -0.22)), h * (0.5 - i * 0.05));
      g.stroke();
    }
    // 樹冠のかたまり（ローブ）
    const lobes = [];
    const nL = 7 + Math.floor(R() * 4);
    for (let i = 0; i < nL; i++) {
      const a = (i / nL) * Math.PI * 1.1 + Math.PI * 0.95 + (R() - 0.5) * 0.4;
      const rr = 0.18 + R() * 0.13;
      lobes.push([w * (0.5 + Math.cos(a) * 0.24), h * (0.42 + Math.sin(a) * 0.24), w * rr]);
    }
    lobes.push([w * 0.5, h * 0.34, w * 0.26]);
    lobes.push([w * 0.5, h * 0.18, w * 0.2]);
    const inside = (x, y) => {
      for (const L of lobes) if ((x - L[0]) ** 2 + (y - L[1]) ** 2 < L[2] * L[2]) return L;
      return null;
    };
    // 下地（影の色）
    g.fillStyle = '#1f3d1c';
    for (const L of lobes) {
      g.beginPath();
      g.arc(L[0], L[1], L[2] * 0.97, 0, X.TAU);
      g.fill();
    }
    // 葉の小さなかたまりを光の向きで塗る
    const pal = ['#1b3519', '#24461f', '#2f5a26', '#3c6e2d', '#4d8335', '#659a40', '#86b553', '#a8cc6e'];
    const lx = 0.62,
      ly = -0.78;
    for (let i = 0; i < 900; i++) {
      const x = R() * w,
        y = R() * h * 0.8;
      const L = inside(x, y);
      if (!L) continue;
      const nx = (x - L[0]) / L[2],
        ny = (y - L[1]) / L[2];
      let lit = nx * lx + ny * ly; // -1..1
      lit = lit * 0.5 + 0.5;
      const depthK = 1 - (y / h) * 0.35;
      let idx = Math.floor(X.clamp(lit * depthK * 6.2 + (R() - 0.5) * 2.2, 0, 7));
      g.fillStyle = pal[idx];
      g.beginPath();
      g.ellipse(x, y, w * (0.018 + R() * 0.02), w * (0.012 + R() * 0.012), R() * 3.14, 0, X.TAU);
      g.fill();
    }
    // 縁に少し空を透かす（葉のすき間）
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 160; i++) {
      const L = lobes[Math.floor(R() * lobes.length)];
      const a = R() * X.TAU;
      const px = L[0] + Math.cos(a) * L[2] * 1.0,
        py = L[1] + Math.sin(a) * L[2] * 1.0;
      // ほかのかたまりの内側なら穴をあけない（輪郭だけ）
      let inner = false;
      for (const M of lobes) if (M !== L && (px - M[0]) ** 2 + (py - M[1]) ** 2 < (M[2] * 0.95) ** 2) inner = true;
      if (inner) continue;
      g.beginPath();
      g.arc(px, py, w * (0.01 + R() * 0.016), 0, X.TAU);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    return c;
  }

  function buildTrees() {
    const W = S.W;
    S.trees = [];
    const yT = S.yFar + 15;
    const sprites = [];
    for (let i = 0; i < 5; i++) sprites.push(treeSprite(160, 200, 100 + i * 7));
    // 画面の左右いっぱいに並べる
    const xL = S.xAtScreen(-W * 0.1, yT, 0),
      xRr = S.xAtScreen(W * 1.1, yT, 0);
    let x = xL;
    let i = 0;
    while (x < xRr) {
      const hT = X.rand(5.0, 7.5);
      S.trees.push({ img: sprites[i % sprites.length], x: x, y: yT + X.rand(-1, 2), h: hT, ph: X.rand(0, 6) });
      x += X.rand(3.0, 5.0);
      i++;
    }
    S.trees.sort((a, b) => b.y - a.y);
  }

  S.drawTrees = function (g, t) {
    for (const tr of S.trees) {
      X.project(tr.x, tr.y, 0, P);
      const hh = tr.h * P.k;
      const ww = hh * 0.8;
      if (P.x + ww < -20 || P.x - ww > S.W + 20) continue;
      const sway = Math.sin(t * 0.7 + tr.ph) * 0.012 + Math.sin(t * 1.9 + tr.ph * 2) * 0.004;
      g.save();
      g.translate(P.x, P.y);
      g.rotate(sway);
      g.drawImage(tr.img, -ww / 2, -hh, ww, hh);
      g.restore();
    }
  };

  /* 奥と右のプールサイド・フェンス・小物（動かないもの） */
  function poly(g, pts) {
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      X.project(pts[i][0], pts[i][1], pts[i][2], P);
      if (i === 0) g.moveTo(P.x, P.y);
      else g.lineTo(P.x, P.y);
    }
    g.closePath();
  }
  function pt(x, y, z) {
    X.project(x, y, z, P);
    return [P.x, P.y];
  }

  function drawBack(g, W, H, d) {
    g.setTransform(d, 0, 0, d, 0, 0);
    const DZ = S.DZ,
      yF = S.yFar,
      xR = S.xR,
      yN = S.yNear;
    const xL = -60,
      xRR = xR + 40;
    const yFence = yF + 4,
      fenceH = 1.9;

    // フェンスの向こうの地面（芝）
    g.fillStyle = '#6e8f4a';
    poly(g, [
      [xL, yFence, DZ],
      [xRR, yFence, DZ],
      [xRR, yF + 30, DZ],
      [xL, yF + 30, DZ]
    ]);
    g.fill();

    // フェンス（金網）
    const fA = pt(0, yFence, DZ),
      fB = pt(0, yFence, DZ + fenceH);
    g.fillStyle = 'rgba(70,95,80,0.22)';
    g.fillRect(-10, fB[1], W + 20, fA[1] - fB[1]);
    // 金網のひし形
    X.project(0, yFence, DZ, P);
    const kF = P.k;
    const step = Math.max(3, 0.12 * kF);
    g.save();
    g.beginPath();
    g.rect(-10, fB[1], W + 20, fA[1] - fB[1]);
    g.clip();
    g.strokeStyle = 'rgba(55,75,65,0.35)';
    g.lineWidth = Math.max(0.5, step * 0.12);
    const hh = fA[1] - fB[1];
    for (let x = -hh; x < W + hh; x += step) {
      g.beginPath();
      g.moveTo(x, fB[1]);
      g.lineTo(x + hh, fA[1]);
      g.moveTo(x + hh, fB[1]);
      g.lineTo(x, fA[1]);
      g.stroke();
    }
    g.restore();
    // 支柱と手すり
    g.strokeStyle = '#3f5a48';
    g.lineWidth = Math.max(1.2, 0.05 * kF);
    for (let x = Math.floor(S.xAtScreen(-20, yFence, DZ) / 2.5) * 2.5; x < S.xAtScreen(W + 20, yFence, DZ); x += 2.5) {
      const a = pt(x, yFence, DZ),
        b = pt(x, yFence, DZ + fenceH);
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    g.lineWidth = Math.max(1.5, 0.06 * kF);
    g.beginPath();
    g.moveTo(-10, fB[1]);
    g.lineTo(W + 10, fB[1]);
    g.stroke();

    // プールサイド（奥＋右）コンクリート
    const deck = g.createLinearGradient(0, fA[1], 0, pt(0, yF, DZ)[1]);
    deck.addColorStop(0, '#cfc9bb');
    deck.addColorStop(1, '#e4dfd3');
    g.fillStyle = deck;
    g.beginPath();
    let p0 = pt(xL, yF, DZ);
    g.moveTo(p0[0], p0[1]);
    let p1 = pt(xR, yF, DZ);
    g.lineTo(p1[0], p1[1]);
    let p2 = pt(xR, Math.max(0.4, yN - 0.6), DZ);
    g.lineTo(p2[0], p2[1]);
    let p3 = pt(xRR, Math.max(0.4, yN - 0.6), DZ);
    g.lineTo(p3[0], p3[1]);
    let p4 = pt(xRR, yFence, DZ);
    g.lineTo(p4[0], p4[1]);
    let p5 = pt(xL, yFence, DZ);
    g.lineTo(p5[0], p5[1]);
    g.closePath();
    g.fill();
    g.save();
    g.clip();
    g.fillStyle = noisePattern(g, 0.12, 90);
    g.fillRect(0, 0, W, H);
    // 目地
    g.strokeStyle = 'rgba(120,110,95,0.25)';
    g.lineWidth = 1;
    for (let x = Math.floor(S.xAtScreen(-50, yF, DZ)); x < xRR; x += 1.5) {
      const a = pt(x, yF + 0.3, DZ),
        b = pt(x, yFence, DZ);
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    for (let y = Math.ceil(yN); y < yF; y += 1.5) {
      const a = pt(xR + 0.3, y, DZ),
        b = pt(xRR, y, DZ);
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    // 濡れたところ（水際が少し濃い）
    const wet = g.createLinearGradient(0, pt(0, yF + 0.9, DZ)[1], 0, pt(0, yF, DZ)[1]);
    wet.addColorStop(0, 'rgba(120,110,95,0)');
    wet.addColorStop(1, 'rgba(110,100,85,0.25)');
    g.fillStyle = wet;
    g.fillRect(0, 0, W, H);
    g.restore();

    // 右のプールサイドのフェンス（奥へ向かう）
    if (!S.portrait) {
      const xs = xR + 3.6;
      g.fillStyle = 'rgba(70,95,80,0.22)';
      poly(g, [
        [xs, Math.max(0.5, yN - 0.5), DZ],
        [xs, yFence, DZ],
        [xs, yFence, DZ + fenceH],
        [xs, Math.max(0.5, yN - 0.5), DZ + fenceH]
      ]);
      g.fill();
      g.strokeStyle = '#3f5a48';
      g.lineWidth = 2;
      for (let y = Math.ceil(yN); y <= yFence; y += 2.5) {
        const a = pt(xs, y, DZ),
          b = pt(xs, y, DZ + fenceH);
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.stroke();
      }
      const a = pt(xs, Math.max(0.5, yN - 0.5), DZ + fenceH),
        b = pt(xs, yFence, DZ + fenceH);
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }

    // 小物：ビート板・タオル・ビーチサンダル（右のプールサイド）
    drawFlatRect(g, xR + 1.2, yF - 1.6, 0.3, 0.45, 0.35, ['#2f7fe0', '#1d5fb8'], 0.03);
    drawFlatRect(g, xR + 1.5, yF - 3.4, 0.45, 0.6, -0.2, ['#ffd84a', '#f6b52a'], 0.02, true);
    drawFlatRect(g, xR + 0.85, yF - 0.7, 0.1, 0.25, 0.2, ['#ff7aa8', '#e05086'], 0.015);
    drawFlatRect(g, xR + 1.0, yF - 0.65, 0.1, 0.25, 0.05, ['#ff7aa8', '#e05086'], 0.015);

    // 奥のふち（笠石）と側面のタイル
    const fc1 = pt(xL, yF, 0),
      fc2 = pt(xR, yF, DZ);
    const tile = g.createLinearGradient(0, fc2[1], 0, fc1[1]);
    tile.addColorStop(0, '#f6f5f0');
    tile.addColorStop(0.35, '#dde6ea');
    tile.addColorStop(0.55, '#1f4f8f');
    tile.addColorStop(1, '#163e74');
    g.fillStyle = tile;
    poly(g, [
      [xL, yF, 0],
      [xR, yF, 0],
      [xR, yF, DZ],
      [xL, yF, DZ]
    ]);
    g.fill();
    // 右側面
    g.fillStyle = '#bfcbd1';
    poly(g, [
      [xR, Math.max(0.4, yN - 0.6), 0],
      [xR, yF, 0],
      [xR, yF, DZ],
      [xR, Math.max(0.4, yN - 0.6), DZ]
    ]);
    g.fill();
    const rg = g.createLinearGradient(pt(xR, yN + 1, DZ)[0], 0, pt(xR + 0.1, yN + 1, DZ)[0], 0);
    void rg;
    g.fillStyle = 'rgba(25,70,130,0.9)';
    poly(g, [
      [xR, Math.max(0.4, yN - 0.6), 0],
      [xR, yF, 0],
      [xR, yF, DZ * 0.45],
      [xR, Math.max(0.4, yN - 0.6), DZ * 0.45]
    ]);
    g.fill();
    // 笠石の上面（白く丸いふち）
    g.fillStyle = '#f3f1ea';
    poly(g, [
      [xL, yF, DZ],
      [xR, yF, DZ],
      [xR + 0.28, yF + 0.28, DZ],
      [xL, yF + 0.28, DZ]
    ]);
    g.fill();
    poly(g, [
      [xR, Math.max(0.4, yN - 0.6), DZ],
      [xR, yF, DZ],
      [xR + 0.28, yF + 0.28, DZ],
      [xR + 0.28, Math.max(0.4, yN - 0.6), DZ]
    ]);
    g.fill();
    // ふちのハイライト線
    g.strokeStyle = 'rgba(255,255,255,0.9)';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(fc1[0] - 999, pt(0, yF, DZ)[1]);
    g.lineTo(pt(xR, yF, DZ)[0], pt(xR, yF, DZ)[1]);
    g.lineTo(pt(xR, Math.max(0.4, yN - 0.6), DZ)[0], pt(xR, Math.max(0.4, yN - 0.6), DZ)[1]);
    g.stroke();
  }

  function drawFlatRect(g, cx, cy, w, h, rot, cols, thick, striped) {
    const DZ = S.DZ;
    const c = Math.cos(rot),
      s = Math.sin(rot);
    const corners = [
      [-w / 2, -h / 2],
      [w / 2, -h / 2],
      [w / 2, h / 2],
      [-w / 2, h / 2]
    ].map((q) => [cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c]);
    // 影
    g.fillStyle = 'rgba(60,50,40,0.25)';
    g.beginPath();
    corners.forEach((q, i) => {
      X.project(q[0] - 0.03, q[1] - 0.03, DZ, P);
      if (i === 0) g.moveTo(P.x, P.y);
      else g.lineTo(P.x, P.y);
    });
    g.closePath();
    g.fill();
    // 側面
    g.fillStyle = cols[1];
    g.beginPath();
    corners.forEach((q, i) => {
      X.project(q[0], q[1], DZ, P);
      if (i === 0) g.moveTo(P.x, P.y);
      else g.lineTo(P.x, P.y);
    });
    corners
      .slice()
      .reverse()
      .forEach((q) => {
        X.project(q[0], q[1], DZ + thick, P);
        g.lineTo(P.x, P.y);
      });
    g.closePath();
    g.fill();
    // 上面
    g.fillStyle = cols[0];
    g.beginPath();
    corners.forEach((q, i) => {
      X.project(q[0], q[1], DZ + thick, P);
      if (i === 0) g.moveTo(P.x, P.y);
      else g.lineTo(P.x, P.y);
    });
    g.closePath();
    g.fill();
    if (striped) {
      g.save();
      g.clip();
      g.strokeStyle = 'rgba(255,255,255,0.8)';
      g.lineWidth = 2;
      for (let k = -2; k <= 2; k++) {
        const a = [cx + (k * w) / 6 * c - (-h / 2) * s, cy + (k * w) / 6 * s + (-h / 2) * c];
        const b = [cx + (k * w) / 6 * c - (h / 2) * s, cy + (k * w) / 6 * s + (h / 2) * c];
        X.project(a[0], a[1], DZ + thick, P);
        g.beginPath();
        g.moveTo(P.x, P.y);
        X.project(b[0], b[1], DZ + thick, P);
        g.lineTo(P.x, P.y);
        g.stroke();
      }
      g.restore();
    }
  }

  /* 手前のプールサイド（浮き輪より手前に描く） */
  function drawNear(g, W, H, d) {
    g.setTransform(d, 0, 0, d, 0, 0);
    const DZ = S.DZ,
      yN = S.yNear;
    const top = pt(0, yN, DZ)[1];
    // 笠石（丸いふち）
    const cop = g.createLinearGradient(0, top, 0, top + H * 0.035);
    cop.addColorStop(0, '#ffffff');
    cop.addColorStop(0.25, '#f1efe8');
    cop.addColorStop(1, '#d9d5ca');
    g.fillStyle = cop;
    g.fillRect(0, top, W, H * 0.035 + 1);
    // 床
    const y2 = top + H * 0.035;
    const deck = g.createLinearGradient(0, y2, 0, H);
    deck.addColorStop(0, '#c9c3b5');
    deck.addColorStop(1, '#ddd7ca');
    g.fillStyle = deck;
    g.fillRect(0, y2, W, H - y2 + 2);
    g.fillStyle = noisePattern(g, 0.16, 80);
    g.fillRect(0, y2, W, H - y2 + 2);
    // ふちの影（ふちの下に落ちる影）
    const sh = g.createLinearGradient(0, y2, 0, y2 + H * 0.02);
    sh.addColorStop(0, 'rgba(70,60,50,0.28)');
    sh.addColorStop(1, 'rgba(70,60,50,0)');
    g.fillStyle = sh;
    g.fillRect(0, y2, W, H * 0.02);
    // 目地
    g.strokeStyle = 'rgba(110,100,85,0.25)';
    g.lineWidth = 1;
    for (let x = -12; x < 12; x += 1.0) {
      const a = pt(x, yN - 0.3, DZ),
        b = pt(x * 1.0, Math.max(0.05, yN - 3), DZ);
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
    // ふちの水しぶき跡（濡れ）
    g.fillStyle = 'rgba(100,90,75,0.12)';
    const R = X.mulberry(3);
    for (let i = 0; i < 14; i++) {
      g.beginPath();
      g.ellipse(R() * W, y2 + R() * H * 0.04, W * (0.01 + R() * 0.03), H * (0.004 + R() * 0.008), 0, 0, X.TAU);
      g.fill();
    }
    // 笠石のハイライト線
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.fillRect(0, top, W, Math.max(1, H * 0.003));
    S.nearTop = top;
  }

  /* ---------------- コースロープ ---------------- */
  const ROPE_COLS = ['#d8343a', '#d8343a', '#f4f4f0', '#2a63c8', '#2a63c8', '#f4f4f0'];
  S.drawRope = function (g, t) {
    const y = S.yRope;
    const x0 = Math.max(-60, S.xAtScreen(-30, y, 0));
    const x1 = S.xR - 0.05;
    const step = 0.13;
    const start = Math.floor(x0 / step) * step;
    X.project(0, y, 0, P);
    const k = P.k;
    const rw = step * k * 0.52,
      rh = 0.06 * k;
    // 水面の影
    g.fillStyle = 'rgba(10,60,80,0.18)';
    const yy = P.y;
    g.fillRect(-5, yy - rh * 0.2, S.W + 10, rh * 0.8);
    for (let x = start, i = Math.round(start / step); x < x1; x += step, i++) {
      const h = X.waveH(x, y, t) + X.rippleH(x, y, t) * 0.8;
      X.project(x, y, h + 0.012, P);
      const col = ROPE_COLS[((i % 6) + 6) % 6];
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(P.x, P.y, rw, rh, 0, Math.PI, 0);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.45)';
      g.beginPath();
      g.ellipse(P.x + rw * 0.15, P.y - rh * 0.55, rw * 0.45, rh * 0.22, 0, 0, X.TAU);
      g.fill();
    }
  };

  /* ---------------- 空気入れ ---------------- */
  // press: 0（上）〜1（押し込み）
  S.pumpGeom = function () {
    const p = S.pump;
    const s = p.s;
    const press = S.pumpPress || 0;
    const hy = p.y - s * (0.97 - 0.2 * press);
    return {
      handleX: p.x,
      handleY: hy,
      handleW: s * 0.5,
      handleH: s * 0.085,
      nozzle: { x: p.x + s * 0.13, y: p.y - s * 0.085 },
      hit: { x: p.x - s * 0.42, y: p.y - s * 1.15, w: s * 0.84, h: s * 1.2 }
    };
  };

  S.drawPump = function (g, press, squash) {
    const p = S.pump;
    const s = p.s;
    g.save();
    g.translate(p.x, p.y);
    g.scale(1 + squash * 0.02, 1 - squash * 0.03);
    // 影
    g.fillStyle = 'rgba(40,35,30,0.28)';
    g.beginPath();
    g.ellipse(-s * 0.08, -s * 0.01, s * 0.38, s * 0.06, 0, 0, X.TAU);
    g.fill();
    // 足台
    const fp = g.createLinearGradient(0, -s * 0.09, 0, 0);
    fp.addColorStop(0, '#5a6068');
    fp.addColorStop(1, '#2c3036');
    g.fillStyle = fp;
    roundRect(g, -s * 0.3, -s * 0.07, s * 0.6, s * 0.07, s * 0.03);
    g.fill();
    g.fillStyle = '#6f767e';
    g.beginPath();
    g.ellipse(0, -s * 0.07, s * 0.3, s * 0.035, 0, 0, X.TAU);
    g.fill();
    // 下のつば
    const cw = s * 0.105;
    cylinder(g, 0, -s * 0.07, -s * 0.13, cw * 1.18, ['#2a2f35', '#4b525a', '#8a929b', '#3a4048']);
    // 本体
    cylinder(g, 0, -s * 0.13, -s * 0.72, cw, ['#0f3f7e', '#2a80e0', '#a9d6ff', '#1b5fb4']);
    // 目盛りのような溝（文字ではなく凹凸）
    g.strokeStyle = 'rgba(10,40,90,0.35)';
    g.lineWidth = s * 0.004;
    for (let i = 0; i < 3; i++) {
      const yy = -s * (0.2 + i * 0.025);
      g.beginPath();
      g.ellipse(0, yy, cw, cw * 0.28, 0, 0.05, Math.PI - 0.05);
      g.stroke();
    }
    // 上のふた
    cylinder(g, 0, -s * 0.72, -s * 0.77, cw * 1.12, ['#2a2f35', '#4b525a', '#8a929b', '#3a4048']);
    g.fillStyle = '#5b636c';
    g.beginPath();
    g.ellipse(0, -s * 0.77, cw * 1.12, cw * 0.3, 0, 0, X.TAU);
    g.fill();
    g.fillStyle = '#1e2227';
    g.beginPath();
    g.ellipse(0, -s * 0.77, s * 0.03, s * 0.01, 0, 0, X.TAU);
    g.fill();
    // 軸（クロム）
    const hy = -s * (0.97 - 0.2 * press);
    const sg = g.createLinearGradient(-s * 0.022, 0, s * 0.022, 0);
    sg.addColorStop(0, '#7d858d');
    sg.addColorStop(0.45, '#f4f7fa');
    sg.addColorStop(0.7, '#c3cad1');
    sg.addColorStop(1, '#6a727a');
    g.fillStyle = sg;
    g.fillRect(-s * 0.02, hy, s * 0.04, -s * 0.77 - hy);
    // 取っ手（T字）
    const hw = s * 0.25,
      hh = s * 0.085;
    const hg = g.createLinearGradient(0, hy - hh / 2, 0, hy + hh / 2);
    hg.addColorStop(0, '#ffe680');
    hg.addColorStop(0.35, '#ffc41f');
    hg.addColorStop(1, '#c98800');
    g.fillStyle = 'rgba(40,30,10,0.25)';
    roundRect(g, -hw + s * 0.01, hy - hh / 2 + s * 0.012, hw * 2, hh, hh / 2);
    g.fill();
    g.fillStyle = hg;
    roundRect(g, -hw, hy - hh / 2, hw * 2, hh, hh / 2);
    g.fill();
    // 取っ手の上面のつや
    g.fillStyle = 'rgba(255,255,240,0.65)';
    roundRect(g, -hw * 0.9, hy - hh * 0.38, hw * 1.8, hh * 0.22, hh * 0.11);
    g.fill();
    // 握りのすべり止め（凹凸）
    g.strokeStyle = 'rgba(150,95,0,0.22)';
    g.lineWidth = s * 0.006;
    for (let i = 0; i < 5; i++) {
      for (const sgn of [-1, 1]) {
        const xx = sgn * (hw * 0.55 + i * hw * 0.08);
        g.beginPath();
        g.moveTo(xx, hy - hh * 0.25);
        g.lineTo(xx, hy + hh * 0.3);
        g.stroke();
      }
    }
    // 真ん中の留め具
    g.fillStyle = '#3c4248';
    g.beginPath();
    g.ellipse(0, hy + hh * 0.05, s * 0.04, s * 0.032, 0, 0, X.TAU);
    g.fill();
    // ノズル
    g.fillStyle = '#2b3036';
    roundRect(g, s * 0.1, -s * 0.11, s * 0.06, s * 0.045, s * 0.01);
    g.fill();
    g.restore();
  };

  function cylinder(g, cx, yBot, yTop, rx, cols) {
    const gr = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
    gr.addColorStop(0, cols[0]);
    gr.addColorStop(0.42, cols[1]);
    gr.addColorStop(0.72, cols[2]);
    gr.addColorStop(1, cols[3]);
    g.fillStyle = gr;
    const ry = rx * 0.28;
    g.beginPath();
    g.moveTo(cx - rx, yTop);
    g.lineTo(cx - rx, yBot);
    g.ellipse(cx, yBot, rx, ry, 0, Math.PI, 0, true);
    g.lineTo(cx + rx, yTop);
    g.ellipse(cx, yTop, rx, ry, 0, 0, Math.PI, true);
    g.closePath();
    g.fill();
  }

  function roundRect(g, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + r, y);
    g.lineTo(x + w - r, y);
    g.quadraticCurveTo(x + w, y, x + w, y + r);
    g.lineTo(x + w, y + h - r);
    g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    g.lineTo(x + r, y + h);
    g.quadraticCurveTo(x, y + h, x, y + h - r);
    g.lineTo(x, y + r);
    g.quadraticCurveTo(x, y, x + r, y);
    g.closePath();
  }
  S.roundRect = roundRect;

  /* ---------------- ホース ---------------- */
  function bez(p0, p1, p2, p3, t) {
    const u = 1 - t;
    return {
      x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
      y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
    };
  }
  S.hosePath = function (end, endUp) {
    const n = S.pumpGeom().nozzle;
    const p0 = { x: n.x + S.pump.s * 0.03, y: n.y };
    const top = S.nearTop;
    const p1 = { x: p0.x + (end.x - p0.x) * 0.45, y: Math.min(p0.y, top + S.H * 0.06) };
    const p2 = { x: end.x - (end.x - p0.x) * 0.25, y: Math.min(end.y + (endUp ? -S.H * 0.04 : S.H * 0.06), top - S.H * 0.01) };
    return [p0, p1, p2, end];
  };
  S.drawHose = function (g, path, bulgeT, width) {
    const [p0, p1, p2, p3] = path;
    const w = width;
    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const line = () => {
      g.beginPath();
      g.moveTo(p0.x, p0.y);
      g.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    };
    // 影
    g.strokeStyle = 'rgba(30,30,30,0.18)';
    g.lineWidth = w;
    g.translate(-w * 0.25, w * 0.6);
    line();
    g.stroke();
    g.translate(w * 0.25, -w * 0.6);
    g.strokeStyle = '#202429';
    g.lineWidth = w;
    line();
    g.stroke();
    g.strokeStyle = '#3f464d';
    g.lineWidth = w * 0.7;
    line();
    g.stroke();
    // 蛇腹
    g.strokeStyle = 'rgba(15,18,22,0.75)';
    g.lineWidth = w * 0.72;
    g.setLineDash([w * 0.16, w * 0.3]);
    line();
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = 'rgba(190,200,210,0.55)';
    g.lineWidth = w * 0.14;
    g.translate(w * 0.1, -w * 0.18);
    line();
    g.stroke();
    g.translate(-w * 0.1, w * 0.18);
    // 空気のふくらみ
    if (bulgeT >= 0 && bulgeT <= 1) {
      const b = bez(p0, p1, p2, p3, bulgeT);
      const gr = g.createRadialGradient(b.x + w * 0.2, b.y - w * 0.25, w * 0.1, b.x, b.y, w * 0.95);
      gr.addColorStop(0, '#7b858e');
      gr.addColorStop(0.6, '#3d444b');
      gr.addColorStop(1, '#1d2125');
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(b.x, b.y, w * 0.95, w * 0.85, 0, 0, X.TAU);
      g.fill();
    }
    // 先の金具
    g.fillStyle = '#111417';
    g.beginPath();
    g.arc(p3.x, p3.y, w * 0.62, 0, X.TAU);
    g.fill();
    g.fillStyle = '#8b939b';
    g.beginPath();
    g.arc(p3.x - w * 0.12, p3.y - w * 0.15, w * 0.2, 0, X.TAU);
    g.fill();
    g.restore();
  };

  /* ---------------- 手（お手本） ---------------- */
  S.drawHand = function (g, x, y, s, alpha, pressK) {
    if (alpha <= 0.01) return;
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.scale(s, s);
    g.lineJoin = 'round';
    g.lineCap = 'round';
    const skin = g.createLinearGradient(60, -120, -10, 10);
    skin.addColorStop(0, '#ffe6d2');
    skin.addColorStop(0.5, '#f8c9a8');
    skin.addColorStop(1, '#e8a985');
    const edge = 'rgba(170,100,70,0.45)';
    // 影（取っ手の上）
    g.fillStyle = 'rgba(30,20,10,0.18)';
    g.beginPath();
    g.ellipse(-8, 6, 22, 6, 0, 0, X.TAU);
    g.fill();
    // うで（右上から）
    g.fillStyle = skin;
    g.strokeStyle = edge;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(26, -58);
    g.quadraticCurveTo(60, -110, 120, -190);
    g.lineTo(160, -160);
    g.quadraticCurveTo(100, -90, 56, -38);
    g.closePath();
    g.fill();
    g.stroke();
    // 袖（夏のTシャツ）
    g.fillStyle = '#ff9db5';
    g.beginPath();
    g.moveTo(104, -176);
    g.lineTo(150, -230);
    g.lineTo(200, -190);
    g.lineTo(150, -140);
    g.closePath();
    g.fill();
    // 手の甲
    g.fillStyle = skin;
    g.beginPath();
    g.moveTo(8, -34);
    g.bezierCurveTo(4, -56, 26, -70, 44, -60);
    g.bezierCurveTo(60, -50, 62, -30, 52, -18);
    g.bezierCurveTo(40, -6, 20, -10, 8, -34);
    g.closePath();
    g.fill();
    g.stroke();
    // にぎった指（3本）
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse(26 + i * 9, -12 + i * 3, 8, 9.5, -0.5, 0, X.TAU);
      g.fill();
      g.stroke();
    }
    // 人さし指（下へのばす）
    g.beginPath();
    g.moveTo(4, -40);
    g.quadraticCurveTo(-4, -20, -6, -4);
    g.quadraticCurveTo(-6, 3, 1, 3);
    g.quadraticCurveTo(8, 2, 10, -6);
    g.quadraticCurveTo(13, -22, 18, -34);
    g.closePath();
    g.fill();
    g.stroke();
    // 爪
    g.fillStyle = 'rgba(255,236,228,0.95)';
    g.beginPath();
    g.ellipse(2, -3, 4, 3, 0.2, 0, X.TAU);
    g.fill();
    // 親指
    g.fillStyle = skin;
    g.beginPath();
    g.ellipse(14, -44, 6.5, 12, 0.7, 0, X.TAU);
    g.fill();
    g.stroke();
    // つや
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath();
    g.ellipse(36, -50, 10, 5, -0.5, 0, X.TAU);
    g.fill();
    void pressK;
    g.restore();
  };

  /* ---------------- しぶき・きらめき ---------------- */
  S.drops = [];
  S.foams = [];
  S.sparks = [];
  S.addSplash = function (x, y, z, n, power, spread) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * X.TAU;
      const sp = (0.25 + Math.random() * 0.9) * (spread || 1);
      S.drops.push({
        x: x + Math.cos(a) * 0.05,
        y: y + Math.sin(a) * 0.05,
        z: z,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        vz: (1.0 + Math.random() * 1.6) * power,
        r: 0.006 + Math.random() * 0.012
      });
    }
  };
  S.addFoam = function (x, y, r0, r1, dur) {
    S.foams.push({ x: x, y: y, r0: r0, r1: r1, t: 0, dur: dur || 0.9 });
  };
  S.addSpark = function (sx, sy, size, delay) {
    S.sparks.push({ x: sx, y: sy, s: size, t: -(delay || 0), dur: 0.7 });
  };
  S.updateFx = function (dt, t) {
    for (let i = S.drops.length - 1; i >= 0; i--) {
      const d = S.drops[i];
      d.vz -= 9.8 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.z += d.vz * dt;
      if (d.z < X.waveH(d.x, d.y, t) && d.vz < 0) {
        if (Math.random() < 0.12) X.addRipple(d.x, d.y, 0.0012);
        S.drops.splice(i, 1);
      }
    }
    for (let i = S.foams.length - 1; i >= 0; i--) {
      S.foams[i].t += dt;
      if (S.foams[i].t > S.foams[i].dur) S.foams.splice(i, 1);
    }
    for (let i = S.sparks.length - 1; i >= 0; i--) {
      S.sparks[i].t += dt;
      if (S.sparks[i].t > S.sparks[i].dur) S.sparks.splice(i, 1);
    }
  };
  S.drawFoams = function (g, t) {
    for (const f of S.foams) {
      const u = f.t / f.dur;
      const r = X.lerp(f.r0, f.r1, X.easeOut(u));
      X.project(f.x, f.y, 0.005, P);
      const rx = r * P.k;
      // 楕円の縦横比は見下ろす角度から
      const ry = rx * ((X.cam.Hc) / Math.hypot(X.cam.Hc, f.y)) * 1.05;
      const al = Math.pow(1 - u, 0.8);
      g.fillStyle = 'rgba(255,255,255,' + (0.1 * al).toFixed(3) + ')';
      g.beginPath();
      g.ellipse(P.x, P.y, rx, ry, 0, 0, X.TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,' + (0.8 * al).toFixed(3) + ')';
      g.lineWidth = Math.max(1.5, 0.035 * P.k * (1 - u * 0.5));
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,' + (0.35 * al).toFixed(3) + ')';
      g.lineWidth = Math.max(1, 0.015 * P.k);
      g.beginPath();
      g.ellipse(P.x, P.y, rx * 0.6, ry * 0.6, 0, 0, X.TAU);
      g.stroke();
    }
  };
  S.drawDrops = function (g) {
    for (const d of S.drops) {
      X.project(d.x, d.y, d.z, P);
      const r = Math.max(1, d.r * P.k);
      g.fillStyle = 'rgba(225,245,255,0.85)';
      g.beginPath();
      g.arc(P.x, P.y, r, 0, X.TAU);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,0.95)';
      g.beginPath();
      g.arc(P.x + r * 0.3, P.y - r * 0.3, r * 0.4, 0, X.TAU);
      g.fill();
    }
  };
  S.drawSparks = function (g) {
    for (const s of S.sparks) {
      if (s.t < 0) continue;
      const u = s.t / s.dur;
      const a = Math.sin(u * Math.PI);
      const L = s.s * (0.5 + a);
      g.save();
      g.translate(s.x, s.y);
      g.globalCompositeOperation = 'lighter';
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, L * 0.5);
      gr.addColorStop(0, 'rgba(255,255,240,' + (0.9 * a).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(255,255,240,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(0, 0, L * 0.5, 0, X.TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,255,245,' + (0.85 * a).toFixed(3) + ')';
      g.lineWidth = Math.max(1, s.s * 0.06);
      g.beginPath();
      g.moveTo(-L, 0);
      g.lineTo(L, 0);
      g.moveTo(0, -L);
      g.lineTo(0, L);
      g.stroke();
      g.restore();
    }
  };

  /* ---------------- トンボ（シオカラトンボ） ---------------- */
  S.dragonfly = null;
  S.initDragonfly = function () {
    S.dragonfly = { x: S.home.x - 1.5, y: S.home.y + 2.5, z: 0.8, vx: 0, vy: 0, vz: 0, tx: 0, ty: 3, tz: 0.7, mode: 'fly', mt: 0, head: 0, perch: null, flee: 0 };
    pickDfTarget(S.dragonfly);
  };
  function pickDfTarget(df) {
    const y = X.rand(S.yNear + 0.9, S.yNear + (S.yRope - S.yNear) * 0.6);
    const xl = S.xAtScreen(S.W * 0.3, y, 0),
      xr = Math.min(S.xR - 0.3, S.xAtScreen(S.W * 0.9, y, 0));
    df.tx = X.rand(xl, xr);
    df.ty = y;
    df.tz = X.rand(0.3, 0.75);
    df.mt = X.rand(0.6, 2.2);
  }
  S.updateDragonfly = function (dt, t, perchSpots) {
    const df = S.dragonfly;
    if (!df) return;
    df.mt -= dt;
    if (df.mode === 'perch') {
      if (df.perch && df.perch.get) {
        const q = df.perch.get();
        if (q) {
          df.x = q.x;
          df.y = q.y;
          df.z = q.z + 0.015;
        } else df.mode = 'fly';
      }
      if (df.mt <= 0) {
        df.mode = 'fly';
        df.perch = null;
        pickDfTarget(df);
      }
    } else {
      const dx = df.tx - df.x,
        dy = df.ty - df.y,
        dz = df.tz - df.z;
      const dist = Math.hypot(dx, dy, dz);
      const sp = df.flee > 0 ? 4 : 2.2;
      if (dist > 0.05) {
        const ax = (dx / dist) * sp * 4 - df.vx * 4,
          ay = (dy / dist) * sp * 4 - df.vy * 4,
          az = (dz / dist) * sp * 4 - df.vz * 4;
        const near = X.clamp(dist / 0.6, 0, 1);
        df.vx += ax * dt * near + (-df.vx * 6 * dt) * (1 - near);
        df.vy += ay * dt * near + (-df.vy * 6 * dt) * (1 - near);
        df.vz += az * dt * near + (-df.vz * 6 * dt) * (1 - near);
      }
      df.x += df.vx * dt + Math.sin(t * 23) * 0.002;
      df.y += df.vy * dt;
      df.z += df.vz * dt + Math.sin(t * 17) * 0.0015;
      if (Math.abs(df.vx) + Math.abs(df.vy) > 0.15) df.head = Math.atan2(-df.vy * 0.4, df.vx);
      df.flee = Math.max(0, df.flee - dt);
      if (df.mt <= 0) {
        // ときどき浮き輪やロープにとまる
        if (perchSpots && perchSpots.length && Math.random() < 0.4 && df.flee <= 0) {
          const ps = X.pick(perchSpots);
          const q = ps.get();
          if (q) {
            df.tx = q.x;
            df.ty = q.y;
            df.tz = q.z + 0.02;
            df.target = ps;
            df.mt = 2.5;
            df.goingPerch = true;
            return;
          }
        }
        df.goingPerch = false;
        pickDfTarget(df);
      }
      if (df.goingPerch && df.target) {
        const q = df.target.get();
        if (!q) df.goingPerch = false;
        else {
          df.tx = q.x;
          df.ty = q.y;
          df.tz = q.z + 0.02;
          if (Math.hypot(df.x - q.x, df.y - q.y, df.z - q.z) < 0.06) {
            df.mode = 'perch';
            df.perch = df.target;
            df.mt = X.rand(3, 6);
            df.goingPerch = false;
            df.vx = df.vy = df.vz = 0;
          }
        }
      }
    }
  };
  S.scareDragonfly = function (wx, wy) {
    const df = S.dragonfly;
    if (!df) return;
    if (Math.hypot(df.x - wx, df.y - wy) < 1.2) {
      df.mode = 'fly';
      df.perch = null;
      df.goingPerch = false;
      df.flee = 1.0;
      df.tx = df.x + (df.x - wx) * 2 + X.rand(-0.5, 0.5);
      df.ty = X.clamp(df.y + 1.2, S.yNear + 1, S.yRope - 0.5);
      df.tz = X.rand(0.7, 1.0);
      df.mt = 1.2;
    }
  };
  S.drawDragonfly = function (g, t) {
    const df = S.dragonfly;
    if (!df) return;
    X.project(df.x, df.y, df.z, P);
    const k = P.k * 2.3; // 少し大きめ
    const L = 0.05 * k;
    if (L < 1.5) return;
    // 水面の影
    const sh = {};
    X.project(df.x - 0.08, df.y + 0.1, 0, sh);
    g.fillStyle = 'rgba(0,40,60,0.15)';
    g.beginPath();
    g.ellipse(sh.x, sh.y, L * 0.5, L * 0.15, 0, 0, X.TAU);
    g.fill();
    g.save();
    g.translate(P.x, P.y);
    const dir = Math.cos(df.head) >= 0 ? 1 : -1;
    g.scale(dir, 1);
    g.rotate(dir > 0 ? -Math.sin(df.head) * 0.4 : Math.sin(df.head) * 0.4);
    const flap = df.mode === 'perch' ? 0 : Math.sin(t * 70);
    // はね（4枚）
    for (let i = 0; i < 2; i++) {
      for (const side of [-1, 1]) {
        g.save();
        g.translate(L * (0.12 - i * 0.1), 0);
        const ang = side * (df.mode === 'perch' ? 0.15 + i * 0.05 : 0.2 + flap * 0.35);
        g.rotate(ang);
        g.scale(1, side);
        g.fillStyle = 'rgba(235,245,255,' + (df.mode === 'perch' ? 0.5 : 0.28) + ')';
        g.strokeStyle = 'rgba(120,130,140,0.35)';
        g.lineWidth = Math.max(0.5, L * 0.02);
        g.beginPath();
        g.ellipse(-L * 0.04, -L * 0.42, L * 0.09, L * 0.42, 0.05, 0, X.TAU);
        g.fill();
        g.stroke();
        g.restore();
      }
    }
    // 腹（水色・先が黒）
    const ab = g.createLinearGradient(0, -L * 0.04, 0, L * 0.04);
    ab.addColorStop(0, '#b8d4ea');
    ab.addColorStop(1, '#7a9cbc');
    g.fillStyle = ab;
    S.roundRect(g, -L * 0.85, -L * 0.035, L * 0.75, L * 0.07, L * 0.035);
    g.fill();
    g.fillStyle = '#1e2328';
    S.roundRect(g, -L * 1.0, -L * 0.03, L * 0.22, L * 0.06, L * 0.03);
    g.fill();
    // 胸
    g.fillStyle = '#3a3f37';
    g.beginPath();
    g.ellipse(L * 0.02, 0, L * 0.13, L * 0.07, 0, 0, X.TAU);
    g.fill();
    // 頭・目
    g.fillStyle = '#5d7f8e';
    g.beginPath();
    g.arc(L * 0.18, 0, L * 0.075, 0, X.TAU);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)';
    g.beginPath();
    g.arc(L * 0.2, -L * 0.03, L * 0.022, 0, X.TAU);
    g.fill();
    g.restore();
  };

  /* ---------------- 浮かぶ葉っぱ ---------------- */
  S.leaves = [];
  S.spawnLeaf = function (fromTree) {
    const y = X.rand(S.yNear + 1.2, S.yRope - 0.3);
    const x = S.xAtScreen(X.rand(0.15, 0.85) * S.W, y, 0);
    S.leaves.push({ x: x, y: y, z: fromTree ? X.rand(2.5, 3.5) : 0, vz: 0, rot: X.rand(0, 6), vr: X.rand(-0.3, 0.3), vx: X.rand(-0.04, 0.04), vy: X.rand(-0.03, 0.02), falling: !!fromTree, s: X.rand(0.8, 1.2), col: X.pick(['#5f9a33', '#7aa83a', '#a3a338']) });
  };
  S.updateLeaves = function (dt, t) {
    for (let i = S.leaves.length - 1; i >= 0; i--) {
      const l = S.leaves[i];
      if (l.falling) {
        l.z -= dt * 0.6;
        l.x += Math.sin(t * 2.2 + l.rot) * dt * 0.35;
        l.rot += dt * 2.5;
        const h = X.waveH(l.x, l.y, t);
        if (l.z <= h) {
          l.falling = false;
          X.addRipple(l.x, l.y, 0.0016);
        }
      } else {
        const gg = X.waveGrad(l.x, l.y, t);
        l.vx += -gg.gx * dt * 0.8;
        l.vy += -gg.gy * dt * 0.8;
        l.vx *= 1 - dt * 0.15;
        l.vy *= 1 - dt * 0.15;
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        l.rot += l.vr * dt;
        l.z = X.waveH(l.x, l.y, t) + X.rippleH(l.x, l.y, t);
        if (l.y < S.yNear + 0.3 || l.y > S.yRope - 0.15) l.vy *= -1;
        if (l.x > S.xR - 0.2) l.vx = -Math.abs(l.vx);
        l.age = (l.age || 0) + dt;
        if (l.age > 90 || S.xAtScreen(-40, l.y, 0) > l.x) S.leaves.splice(i, 1);
      }
    }
  };
  S.drawLeaves = function (g) {
    for (const l of S.leaves) {
      X.project(l.x, l.y, l.z + 0.003, P);
      const L = 0.07 * l.s * P.k;
      if (L < 1) continue;
      const flat = l.falling ? 0.7 : X.cam.Hc / Math.hypot(X.cam.Hc, l.y);
      if (!l.falling) {
        const sh = {};
        X.project(l.x - 0.04, l.y + 0.05, 0, sh);
        g.fillStyle = 'rgba(0,40,60,0.16)';
        g.beginPath();
        g.ellipse(sh.x, sh.y, L * 0.9, L * 0.45 * flat, l.rot, 0, X.TAU);
        g.fill();
      }
      g.save();
      g.translate(P.x, P.y);
      g.scale(1, flat);
      g.rotate(l.rot);
      g.fillStyle = l.col;
      g.beginPath();
      g.moveTo(-L, 0);
      g.quadraticCurveTo(-L * 0.2, -L * 0.55, L, 0);
      g.quadraticCurveTo(-L * 0.2, L * 0.55, -L, 0);
      g.fill();
      g.strokeStyle = 'rgba(40,70,20,0.6)';
      g.lineWidth = Math.max(0.6, L * 0.05);
      g.beginPath();
      g.moveTo(-L * 1.15, 0);
      g.lineTo(L * 0.9, 0);
      g.stroke();
      g.restore();
    }
  };

  /* 右上の日ざし */
  S.drawGlare = function (g, t) {
    const W = S.W,
      H = S.H;
    g.save();
    g.globalCompositeOperation = 'screen';
    const a = 0.16 + Math.sin(t * 0.3) * 0.03;
    const gr = g.createRadialGradient(W * 1.0, -H * 0.05, 0, W * 1.0, -H * 0.05, H * 0.6);
    gr.addColorStop(0, 'rgba(255,250,225,' + a.toFixed(3) + ')');
    gr.addColorStop(1, 'rgba(255,250,225,0)');
    g.fillStyle = gr;
    g.fillRect(W * 0.4, 0, W * 0.6, H * 0.6);
    g.restore();
  };
})();
