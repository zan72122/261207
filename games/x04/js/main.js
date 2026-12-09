'use strict';
// 起動・入力・描画ループ
(function () {
  const G = window.G;
  const C = G.C;
  const W = G.W;
  const A = G.Art;
  const { clamp, rand, rgb, mix } = G;
  const TAU = Math.PI * 2;

  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  G.ctx = ctx;
  let bg = null;
  let vignette = null;
  let builtPS = 0;
  let fg = [];
  let dapple = [];
  const M = { ps: 1, ex: 0, ey: 0 }; // ワールド→デバイスピクセル
  let quality = 1; // 重い端末では解像度を少しずつ下げる

  // ---------------------------------------------------------------- レイアウト
  function layout() {
    const Wd = Math.max(200, window.innerWidth);
    const Hd = Math.max(200, window.innerHeight);
    const dev = window.devicePixelRatio || 1;
    let dpr = Math.max(Math.min(dev, 1), Math.min(dev, 2) * quality);
    const maxPx = 3.4e6 * quality * quality;
    if (Wd * Hd * dpr * dpr > maxPx) dpr = Math.sqrt(maxPx / (Wd * Hd));
    canvas.width = Math.round(Wd * dpr);
    canvas.height = Math.round(Hd * dpr);
    canvas.style.width = Wd + 'px';
    canvas.style.height = Hd + 'px';
    let scale;
    let oy;
    if (Wd < Hd * 1.05) {
      // 縦長：左右の幹が画面の端に少し見える広さにする
      oy = Hd * 0.74;
      scale = Math.max(Wd / 1400, oy / 1800); // 細長い画面でも木のてっぺんは見せない
    } else {
      scale = Math.min(Wd / 1400, Hd / 960);
      oy = Hd / 2 + 280 * scale;
    }
    const ox = Wd / 2;
    G.view = { W: Wd, H: Hd, dpr, scale, ox, oy, x0: -ox / scale, x1: (Wd - ox) / scale, y0: -oy / scale, y1: (Hd - oy) / scale };
    const ps = scale * dpr;
    if (!builtPS || Math.abs(ps / builtPS - 1) > 0.15) {
      buildSprites(ps);
      builtPS = ps;
    }
    for (const tr of W.trees) if (!tr.crown || tr.crownPS !== builtPS) {
      A.buildCrown(tr, builtPS);
      tr.crownPS = builtPS;
    }
    bg = A.renderBG(G.view);
    buildVignette();
    buildForegroundLayout();
  }

  function buildSprites(ps) {
    A.buildFruits(ps);
    A.buildClumps(ps);
    A.buildLeaves(ps);
    A.buildClouds(ps);
    A.buildMisc(ps);
    A.buildForeground(ps);
  }

  function buildVignette() {
    const v = G.view;
    const { cv, c } = A.mk(v.W * v.dpr * 0.5, v.H * v.dpr * 0.5);
    const w = cv.width;
    const h = cv.height;
    const g = c.createRadialGradient(w / 2, h * 0.55, Math.min(w, h) * 0.35, w / 2, h * 0.55, Math.hypot(w, h) * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(18,26,16,0.32)');
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
    vignette = cv;
  }

  function buildForegroundLayout() {
    const v = G.view;
    const r = G.rng(808);
    fg = [];
    const yStart = 78;
    const yEnd = v.y1 + 50;
    for (let y = yStart; y < yEnd; y += 26 + r() * 14) {
      for (let x = v.x0 - 40; x < v.x1 + 40; x += 70 + r() * 70) {
        const per = clamp(0.75 + (y - 80) / 260, 0.75, 1.8);
        const k = r();
        const kind = k < 0.06 ? 'dandelion' : k < 0.09 ? 'puff' : k < 0.15 ? 'clover' : 'tuft';
        fg.push({ x: x + r() * 40, y: y + r() * 12, kind, sp: kind === 'tuft' ? A.tufts[(r() * A.tufts.length) | 0] : A[kind], sc: per * (0.8 + r() * 0.35), ph: r() * TAU, flip: r() < 0.5 });
      }
    }
    fg.sort((a, b) => a.y - b.y);
    dapple = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 16; i++) dapple.push({ side: s, x: s * (220 + r() * 700), y: -10 + r() * 80, r: 14 + r() * 30, ph: r() * TAU });
    }
  }

  // ---------------------------------------------------------------- 雲
  const clouds = [];
  function initClouds() {
    const r = G.rng(31);
    for (let i = 0; i < 7; i++) {
      clouds.push({ x: -900 + r() * 1800, y: -640 - r() * 700, sp: (r() * 4) | 0, sc: 0.7 + r() * 0.6, v: 5 + r() * 9 });
    }
  }

  // ---------------------------------------------------------------- 行列ヘルパー
  function setWorld(shx, shy) {
    const v = G.view;
    M.ps = v.scale * v.dpr;
    M.ex = (v.ox + shx) * v.dpr;
    M.ey = (v.oy + shy) * v.dpr;
    ctx.setTransform(M.ps, 0, 0, M.ps, M.ex, M.ey);
  }
  function drawRot(sp, x, y, rot, s) {
    const c = Math.cos(rot) * M.ps;
    const sn = Math.sin(rot) * M.ps;
    ctx.setTransform(c, sn, -sn, c, M.ex + x * M.ps, M.ey + y * M.ps);
    ctx.drawImage(sp.cv, -sp.ax * s, -sp.ay * s, sp.w * s, sp.h * s);
  }
  function resetWorld() {
    ctx.setTransform(M.ps, 0, 0, M.ps, M.ex, M.ey);
  }

  // ---------------------------------------------------------------- 空
  function drawSky() {
    const v = G.view;
    ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    const s = W.sun;
    const hz = v.oy + C.HZ * v.scale;
    const g = ctx.createLinearGradient(0, Math.min(0, hz - 900 * v.scale), 0, hz);
    g.addColorStop(0, rgb(mix([150, 170, 194], [70, 136, 212], s)));
    g.addColorStop(0.55, rgb(mix([184, 198, 212], [134, 184, 232], s)));
    g.addColorStop(1, rgb(mix([216, 222, 228], [214, 232, 242], s)));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, v.W, Math.max(0, hz + 10));
  }

  function drawSunClouds(dt) {
    const v = G.view;
    const s = W.sun;
    // 太陽
    const sx = C.SUN_X;
    const sy = C.SUN_Y;
    ctx.globalAlpha = 0.25 + 0.75 * s;
    ctx.drawImage(A.glow.cv, sx - 340, sy - 340, 680, 680);
    ctx.globalAlpha = 0.5 + 0.5 * s;
    const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 34);
    g.addColorStop(0, 'rgba(255,255,250,1)');
    g.addColorStop(0.7, 'rgba(255,250,220,0.95)');
    g.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, 34, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    // 流れる雲
    for (const cl of clouds) {
      cl.x += cl.v * dt * (1 + W.wind);
      if (cl.x > v.x1 + 400) cl.x = v.x0 - 400;
      A.blit(ctx, A.clouds[cl.sp], cl.x, cl.y, cl.sc);
    }
    // 太陽をかくす大きな雲（変化のときに流れていく）
    const ev = W.ev;
    let off = 0;
    if (ev.state === 1) off = G.smooth((ev.t - 0.5) / 2.6) * 1100;
    else if (ev.state === 2) off = 1100 + (W.t % 1000) * 0;
    if (off < 1090) {
      const breathe = Math.sin(W.t * 0.2) * 14;
      ctx.globalAlpha = 1 - G.smooth((off - 700) / 400);
      // 雲のふち（銀色に光る）
      ctx.globalAlpha *= 0.55;
      ctx.drawImage(A.glow.cv, sx - 260 + off, sy - 200, 520, 400);
      ctx.globalAlpha = (1 - G.smooth((off - 700) / 400)) * 1;
      A.blit(ctx, A.clouds[0], sx + 30 + breathe + off, sy + 80, 1.55);
      A.blit(ctx, A.clouds[2], sx - 90 + breathe * 0.6 + off * 1.1, sy + 40, 1.1);
      ctx.globalAlpha = 1;
    }
  }

  // ---------------------------------------------------------------- 木
  function drawBranch(tr) {
    const b = tr.bough;
    const N = 16;
    const L = [];
    const R = [];
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const v = 1 - u;
      const w2 = u * u;
      const x = v * v * b.A[0] + 2 * u * v * b.C[0] + u * u * b.B[0] + b.dx * w2 + G.crownSway(tr) * v * 0.5;
      const y = v * v * b.A[1] + 2 * u * v * b.C[1] + u * u * b.B[1] + b.dy * w2;
      pts.push([x, y, 24 * v + 4 * u]);
    }
    for (let i = 0; i <= N; i++) {
      const p = pts[i];
      const q = pts[Math.min(N, i + 1)];
      const o = pts[Math.max(0, i - 1)];
      let tx = q[0] - o[0];
      let ty = q[1] - o[1];
      const tl = Math.hypot(tx, ty) || 1;
      tx /= tl;
      ty /= tl;
      L.push([p[0] - ty * p[2] * 0.5, p[1] + tx * p[2] * 0.5]);
      R.push([p[0] + ty * p[2] * 0.5, p[1] - tx * p[2] * 0.5]);
    }
    const bark = tr.oak ? [92, 80, 68] : [104, 88, 74];
    ctx.fillStyle = rgb(bark);
    ctx.beginPath();
    ctx.moveTo(L[0][0], L[0][1]);
    for (const p of L) ctx.lineTo(p[0], p[1]);
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(40,30,22,0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < L.length; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, L[i][0], L[i][1]);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(210,195,170,0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < R.length; i++) (i ? ctx.lineTo : ctx.moveTo).call(ctx, R[i][0], R[i][1]);
    ctx.stroke();
    // 小枝
    ctx.strokeStyle = rgb(G.mul(bark, 0.9));
    ctx.lineCap = 'round';
    for (const k of [5, 8, 11, 13]) {
      const p = pts[k];
      ctx.lineWidth = Math.max(1.5, p[2] * 0.35);
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.quadraticCurveTo(p[0] + tr.side * 8, p[1] + 20, p[0] + tr.side * (k % 2 ? 18 : -14), p[1] + 42);
      ctx.stroke();
    }
  }

  function drawTrees(trunkAnimals) {
    for (const tr of W.trees) {
      const sw = G.crownSway(tr);
      const cr = tr.crown;
      ctx.drawImage(cr.cv, cr.x + sw, cr.y + sw * 0.12, cr.w, cr.h);
    }
    for (const a of trunkAnimals) G.Animals.drawAnimal(ctx, a);
    for (const tr of W.trees) drawBranch(tr);
    for (const tr of W.trees) {
      const set = A.clumps[tr.oak ? 'oak' : 'apple'];
      for (const e of tr.edge) {
        const p = G.clumpPos(tr, e, false);
        A.blit(ctx, set[e.kind][e.vi], p[0], p[1], e.s);
      }
    }
    for (const tr of W.trees) {
      const set = A.clumps[tr.oak ? 'oak' : 'apple'];
      for (const cl of tr.bough.clumps) {
        if (!cl.back) continue;
        const p = G.clumpPos(tr, cl, true);
        A.blit(ctx, set[cl.kind + 'B'][cl.vi % 2], p[0], p[1], cl.s);
      }
      for (const cl of tr.bough.clumps) {
        if (cl.back) continue;
        const p = G.clumpPos(tr, cl, true);
        A.blit(ctx, set[cl.kind][cl.vi], p[0], p[1], cl.s);
      }
    }
    // 実っている木の実
    for (const tr of W.trees) {
      for (const sl of tr.slots) {
        if (!sl.on || sl.g < 0.04) continue;
        const p = G.slotPos(tr, sl);
        const F = A.fruits[sl.k];
        drawRot(F.sp, p[0], p[1], sl.rot + Math.sin(W.t * 1.7 + sl.ph) * 0.08, 0.95 * G.smooth(sl.g));
      }
    }
    resetWorld();
    // 日なたの木の実のきらめき
    if (W.sun > 0.05) {
      ctx.globalCompositeOperation = 'screen';
      for (const tr of W.trees) {
        for (let i = 0; i < tr.slots.length; i += 3) {
          const sl = tr.slots[i];
          if (!sl.on || sl.g < 1) continue;
          const tw = Math.sin(W.t * 2.3 + sl.ph * 3);
          if (tw < 0.6) continue;
          const p = G.slotPos(tr, sl);
          ctx.globalAlpha = W.sun * (tw - 0.6) * 1.6;
          ctx.drawImage(A.glow.cv, p[0] - 14, p[1] - 16, 28, 28);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
  }

  // ---------------------------------------------------------------- シーソー
  function drawHandle(hs) {
    const top = -C.T / 2 - 3 - C.HANDLE_H;
    const col = [232, 186, 46];
    const hi = [255, 240, 170];
    A.pipe(ctx, hs, -C.T / 2 - 2, hs, top + 2, 6.5, col, hi);
    A.pipe(ctx, hs - 9, top, hs + 9, top, 6, col, hi);
    // 根元の金具
    ctx.fillStyle = '#6d6d6a';
    ctx.fillRect(hs - 7, -C.T / 2 - 4, 14, 3);
  }

  function drawSeesaw(seatedSorted) {
    const sp = A.plank;
    const pxw = sp.cv.width / sp.w;
    for (const side of [-1, 1]) {
      const ang = G.sideAng(side);
      ctx.save();
      ctx.translate(0, -C.PIV_H);
      ctx.rotate(ang);
      if (side < 0) ctx.drawImage(sp.cv, 0, 0, Math.ceil(sp.ax * pxw) + 1, sp.cv.height, -sp.ax, -sp.ay, sp.ax + 1 / pxw, sp.h);
      else ctx.drawImage(sp.cv, Math.floor(sp.ax * pxw), 0, sp.cv.width - Math.floor(sp.ax * pxw), sp.cv.height, 0, -sp.ay, sp.w - sp.ax, sp.h);
      drawHandle(side * C.HANDLE_S);
      ctx.restore();
    }
    // 軸受け
    ctx.save();
    ctx.translate(0, -C.PIV_H);
    ctx.fillStyle = '#3f7e56';
    A.roundRect(ctx, -15, -2, 30, 18, 3);
    ctx.fill();
    ctx.rotate(W.P.th);
    ctx.fillStyle = '#58585a';
    ctx.fillRect(-24, C.T / 2 - 1, 48, 5);
    ctx.restore();
    const g = ctx.createRadialGradient(-3, -C.PIV_H - 3, 1, 0, -C.PIV_H, 10);
    g.addColorStop(0, '#f0f0f0');
    g.addColorStop(0.5, '#a4a4a8');
    g.addColorStop(1, '#4a4a4e');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -C.PIV_H, 8.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3a3a3c';
    ctx.beginPath();
    ctx.arc(0, -C.PIV_H, 2.6, 0, TAU);
    ctx.fill();
    for (const a of seatedSorted) G.Animals.drawAnimal(ctx, a);
  }

  // ---------------------------------------------------------------- 影
  function drawShadows() {
    const a0 = 0.32 + 0.4 * W.sun;
    const sh = A.shadow.cv;
    const xl = G.plankPt(-C.L, 0)[0];
    const xr = G.plankPt(C.L, 0)[0];
    ctx.globalAlpha = a0 * 0.5;
    ctx.drawImage(sh, xl - 20, -1, xr - xl + 40, 16);
    for (const side of [-1, 1]) {
      const p = G.plankPt(side * C.L * 0.93, 0);
      const h = Math.max(0, -p[1]);
      const k = 1 / (1 + h / 50);
      ctx.globalAlpha = a0 * 0.6 * k;
      ctx.drawImage(sh, p[0] - 60, 1, 120, 14);
    }
    ctx.globalAlpha = a0 * 0.4;
    ctx.drawImage(sh, -70, -2, 140, 16);
    ctx.globalAlpha = 1;
    for (const a of W.animals) G.Animals.drawShadow(ctx, a, a0);
    for (const f of W.fruits) {
      if (f.st !== 0 || f.y < -200) continue;
      const h = Math.max(0, f.dz - f.y);
      const k = 1 / (1 + h / 40);
      const w = f.r * 2.6;
      ctx.globalAlpha = a0 * 0.6 * k;
      ctx.drawImage(sh, f.x - w / 2, f.dz - w * 0.14, w, w * 0.28);
    }
    for (const b of W.birds) {
      if (b.st !== 'ground') continue;
      ctx.globalAlpha = a0 * 0.4;
      ctx.drawImage(sh, b.x - 12, b.depth - 3, 24, 6);
    }
    ctx.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- 手前の草花
  function drawForeground() {
    const t = W.t;
    const base = W.wind * 0.22 + W.gust * 0.5;
    for (const f of fg) {
      const sway = base + Math.sin(t * 1.9 + f.ph + f.x * 0.004) * (0.05 + W.wind * 0.05);
      const s = f.sc * M.ps;
      const sx = f.flip ? -s : s;
      ctx.setTransform(sx, 0, sway * s, s, M.ex + f.x * M.ps, M.ey + f.y * M.ps);
      ctx.drawImage(f.sp.cv, -f.sp.ax, -f.sp.ay, f.sp.w, f.sp.h);
    }
    resetWorld();
  }

  // ---------------------------------------------------------------- 光
  function drawLight() {
    const v = G.view;
    const s = W.sun;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const cw = canvas.width;
    const ch = canvas.height;
    if (s < 0.999) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = rgb(mix([206, 214, 226], [255, 255, 255], s));
      ctx.fillRect(0, 0, cw, ch);
    }
    if (s > 0.001) {
      ctx.globalCompositeOperation = 'soft-light';
      ctx.fillStyle = 'rgba(255,180,96,' + 0.34 * s + ')';
      ctx.fillRect(0, 0, cw, ch);
      // 光の筋
      ctx.globalCompositeOperation = 'screen';
      ctx.setTransform(M.ps, 0, 0, M.ps, M.ex, M.ey);
      const sx = C.SUN_X;
      const sy = C.SUN_Y;
      for (let i = 0; i < 6; i++) {
        const a = 1.28 + i * 0.12 + Math.sin(W.t * 0.13 + i) * 0.02;
        const wv = 0.03 + 0.015 * Math.sin(W.t * 0.3 + i * 2);
        const len = 1300;
        const al = s * (0.07 + 0.05 * Math.sin(W.t * 0.4 + i * 1.7));
        const g = ctx.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
        g.addColorStop(0, 'rgba(255,240,200,0)');
        g.addColorStop(0.25, 'rgba(255,236,190,' + al + ')');
        g.addColorStop(1, 'rgba(255,236,190,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + Math.cos(a - wv) * len, sy + Math.sin(a - wv) * len);
        ctx.lineTo(sx + Math.cos(a + wv) * len, sy + Math.sin(a + wv) * len);
        ctx.closePath();
        ctx.fill();
      }
      // 太陽のまわりの光
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const px = M.ex + sx * M.ps;
      const py = M.ey + sy * M.ps;
      const R = Math.max(cw, ch) * 0.6;
      const g2 = ctx.createRadialGradient(px, py, 0, px, py, R);
      g2.addColorStop(0, 'rgba(255,240,200,' + 0.3 * s + ')');
      g2.addColorStop(0.3, 'rgba(255,230,180,' + 0.08 * s + ')');
      g2.addColorStop(1, 'rgba(255,230,180,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, cw, ch);
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(vignette, 0, 0, cw, ch);
  }

  function drawDapple() {
    if (W.sun < 0.02) return;
    ctx.globalCompositeOperation = 'screen';
    for (const d of dapple) {
      const tr = W.trees[d.side < 0 ? 0 : 1];
      const sw = G.crownSway(tr) * 2.2;
      const flick = 0.5 + 0.5 * Math.sin(W.t * 1.3 + d.ph);
      ctx.globalAlpha = W.sun * 0.22 * flick;
      const r = d.r * (0.8 + 0.3 * flick);
      ctx.drawImage(A.glow.cv, d.x + sw - r, d.y - r * 0.3, r * 2, r * 0.6);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  // ---------------------------------------------------------------- 描画全体
  const GROUND = { walk: 1, eat: 1, idle: 1 };
  let lastNow = performance.now();
  function render(dt) {
    const v = G.view;
    const sh = W.camShake;
    const shx = sh > 0 ? (Math.random() - 0.5) * sh : 0;
    const shy = sh > 0 ? (Math.random() - 0.5) * sh : 0;
    drawSky();
    setWorld(shx, shy);
    drawSunClouds(dt);
    ctx.setTransform(1, 0, 0, 1, shx * v.dpr, shy * v.dpr);
    ctx.drawImage(bg, 0, 0);
    setWorld(shx, shy);
    drawDapple();

    const trunkA = [];
    const seatA = [];
    const airA = [];
    const items = [];
    for (const a of W.animals) {
      if (a.st === 'trunk') trunkA.push(a);
      else if (a.st === 'seat') seatA.push(a);
      else if (a.st === 'air') airA.push(a);
      else if (GROUND[a.st]) {
        a.key = a.depth;
        items.push(a);
      }
    }
    seatA.sort((p, q) => Math.abs(p.s) - Math.abs(q.s));
    drawTrees(trunkA);
    drawShadows();
    drawSeesaw(seatA);
    for (const a of airA) G.Animals.drawAnimal(ctx, a);

    // 地面の上のもの（奥から順に）
    for (const f of W.fruits) {
      if (f.st === 1 || f.st === 2) {
        f.key = f.dz + f.layer * 0.3;
        items.push(f);
      }
    }
    for (const b of W.birds) {
      if (b.st === 'ground') {
        b.key = b.depth;
        items.push(b);
      }
    }
    // 落ち葉（地面に落ちたもの）
    for (const l of W.leaves) {
      if (l.st !== 1) continue;
      const sp = A.leafSprites[l.sp];
      ctx.globalAlpha = Math.min(1, (6 - l.life) / 1.5);
      ctx.setTransform(M.ps * l.sc, 0, 0, M.ps * l.sc * 0.45, M.ex + l.x * M.ps, M.ey + l.y * M.ps);
      ctx.rotate(l.rot);
      ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
    }
    ctx.globalAlpha = 1;
    resetWorld();
    items.sort((p, q) => p.key - q.key);
    for (const it of items) {
      if (it.k !== undefined) {
        const F = A.fruits[it.k];
        if (it.st === 2) ctx.globalAlpha = Math.max(0, it.a);
        drawRot(F.sp, it.x, it.y, it.rot, 1);
        if (it.st === 2) ctx.globalAlpha = 1;
      } else if (it.sq !== undefined) {
        resetWorld();
        G.Animals.drawAnimal(ctx, it);
      } else {
        resetWorld();
        G.Animals.drawBird(ctx, it);
      }
    }
    // 落ちてくる木の実
    for (const f of W.fruits) {
      if (f.st !== 0) continue;
      drawRot(A.fruits[f.k].sp, f.x, f.y, f.rot, 1);
    }
    // 舞う葉
    for (const l of W.leaves) {
      if (l.st !== 0) continue;
      const sp = A.leafSprites[l.sp];
      const c = Math.cos(l.rot) * M.ps * l.sc;
      const s = Math.sin(l.rot) * M.ps * l.sc;
      const fy = Math.cos(l.fl);
      ctx.setTransform(c, s, -s * fy, c * fy, M.ex + l.x * M.ps, M.ey + l.y * M.ps);
      ctx.drawImage(sp.cv, -sp.ax, -sp.ay, sp.w, sp.h);
    }
    resetWorld();
    for (const b of W.birds) if (b.st === 'fly') G.Animals.drawBird(ctx, b);
    for (const f of W.flies) G.Animals.drawFly(ctx, f);
    drawForeground();

    // 最初のヒント：下がっている端がやさしく光る
    if (W.st.firstTap < 0 && W.t > 1.2) {
      const down = W.P.th > 0 ? 1 : -1;
      const p = G.plankPt(down * 360, C.T / 2 + 14);
      const pulse = 0.5 + 0.5 * Math.sin(W.t * 3.2);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = 0.55 + 0.45 * pulse;
      const r = 60 + 22 * pulse;
      ctx.drawImage(A.glow.cv, p[0] - r, p[1] - r, r * 2, r * 2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }
    // タップの波紋
    for (const r of W.ripples) {
      const k = r.t / 0.8;
      ctx.strokeStyle = 'rgba(255,255,250,' + 0.5 * (1 - k) + ')';
      ctx.lineWidth = 3 * (1 - k) + 0.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 12 + 70 * G.smooth(k), 0, TAU);
      ctx.stroke();
    }
    drawLight();
  }

  // ---------------------------------------------------------------- 入力
  const pointers = new Map();
  let dragOwner = null;
  function toWorld(cx, cy) {
    const v = G.view;
    return [(cx - v.ox) / v.scale, (cy - v.oy) / v.scale];
  }
  function doTap(w) {
    const a = G.Animals.hitTest(w[0], w[1]);
    if (a && G.Animals.poke(a)) {
      W.ripples.push({ x: w[0], y: w[1], t: 0 });
      return;
    }
    G.tapSide(w[0] < 0 ? -1 : 1, w[0], w[1]);
  }
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    G.Audio.init();
    const w = toWorld(e.clientX, e.clientY);
    const tp = G.toPlank(w[0], w[1]);
    const nearPlank = Math.abs(tp[0]) > 70 && Math.abs(tp[0]) < C.L + 30 && tp[1] > -60 && tp[1] < 120;
    const pt = { x0: e.clientX, y0: e.clientY, mode: 'pending', s0: nearPlank ? clamp(tp[0], -C.L, C.L) : 0 };
    if (!nearPlank || dragOwner) {
      pt.mode = 'done';
      doTap(w);
    }
    pointers.set(e.pointerId, pt);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      /* 無視 */
    }
  });
  canvas.addEventListener('pointermove', (e) => {
    const pt = pointers.get(e.pointerId);
    if (!pt) return;
    if (pt.mode === 'pending' && Math.hypot(e.clientX - pt.x0, e.clientY - pt.y0) > 12 && !dragOwner) {
      pt.mode = 'drag';
      dragOwner = pt;
      if (W.st.firstTap < 0) W.st.firstTap = W.t;
    }
    if (pt.mode === 'drag') {
      const w = toWorld(e.clientX, e.clientY);
      G.dragPlank(pt.s0, w[1]);
    }
  });
  function endPointer(e, cancel) {
    const pt = pointers.get(e.pointerId);
    if (!pt) return;
    pointers.delete(e.pointerId);
    if (pt.mode === 'drag') {
      G.endDrag();
      dragOwner = null;
      return;
    }
    if (pt.mode === 'pending' && !cancel) doTap(toWorld(e.clientX, e.clientY));
  }
  canvas.addEventListener('pointerup', (e) => endPointer(e, false));
  canvas.addEventListener('pointercancel', (e) => endPointer(e, true));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault());

  // ---------------------------------------------------------------- ループ
  const STEP = 1 / 120;
  let acc = 0;
  let last = performance.now();
  // 描画が重いときは解像度を下げる（最大3段階）
  let perfT = 0;
  let perfN = 0;
  let lowered = 0;
  function watchPerf(raw) {
    if (lowered >= 3 || W.t < 3 || raw > 0.25 || G.fixedQuality) return;
    perfT += raw;
    perfN++;
    if (perfT < 4) return;
    const avg = perfT / perfN;
    perfT = 0;
    perfN = 0;
    if (avg > 1 / 40 && G.view.dpr > 1.02) {
      quality *= 0.8;
      lowered++;
      layout();
    }
  }
  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    watchPerf(dt);
    if (dt > 0.1) dt = 0.1;
    if (dt < 0) dt = 0;
    acc += dt;
    let n = 0;
    while (acc >= STEP && n < 14) {
      G.step(STEP);
      acc -= STEP;
      n++;
    }
    if (n >= 14) acc = 0;
    G.frameCleanup();
    render(dt);
    requestAnimationFrame(frame);
  }

  // テスト用（画面には何も出ない）
  G.debugAdvance = function (sec) {
    const n = Math.round(sec / STEP);
    for (let i = 0; i < n; i++) {
      G.step(STEP);
      if (i % 2 === 0) G.frameCleanup();
    }
    G.frameCleanup();
  };

  // ---------------------------------------------------------------- 起動
  function start() {
    G.Art.buildFruits(1);
    G.buildTrees();
    layout();
    initClouds();
    G.Animals.spawnBird(false);
    W.birds[0].x = 520;
    W.birds[0].y = W.birds[0].depth;
    W.birds[0].st = 'ground';
    G.Animals.spawnFly();
    let rt = null;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(layout, 160);
    });
    requestAnimationFrame((t) => {
      last = t;
      requestAnimationFrame(frame);
    });
  }
  start();
})();
