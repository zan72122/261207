/* ひと蹴りキックボード — 公園の風景（空・地面・池・木・遊具など） */
'use strict';
(function () {
  const KB = window.KB;
  const { M, C, V } = KB;
  const S = (KB.Scene = {});

  // ------------------------------------------------------------------
  // 配置（固定・乱数は種で固定）
  // ------------------------------------------------------------------
  S.generate = function () {
    const A = KB.A;
    const rnd = M.rng(2024);
    const trees = [];
    const kindIdx = (type) => {
      const list = [];
      A.trees.forEach((t, i) => {
        if (t.type === type) list.push(i);
      });
      return list[(rnd() * list.length) | 0];
    };
    const pick = (weights) => {
      let s = 0;
      for (const w of weights) s += w[1];
      let r = rnd() * s;
      for (const w of weights) {
        r -= w[1];
        if (r <= 0) return w[0];
      }
      return weights[0][0];
    };
    function addTree(x, z, type, scale) {
      if (C.inPond(x, z)) return;
      // 池の岸に近すぎる木は少しずらす
      const i = type === 'willow' ? -1 : kindIdx(type);
      trees.push({
        kind: 'tree',
        x,
        z,
        i,
        type,
        scale: scale || 0.85 + rnd() * 0.3,
        flip: rnd() < 0.5 ? -1 : 1,
        seed: rnd() * 100,
      });
    }
    // 1列目：道のすぐ奥（イチョウ並木とモミジ）
    for (let x = -900; x < 4350; ) {
      const z = 1.3 + rnd() * 0.42;
      addTree(x, z, pick([['ginkgo', 5], ['maple', 3], ['zelkova', 1.5], ['cherry', 1]]));
      x += 430 + rnd() * 300;
    }
    // 2列目
    for (let x = -1000; x < 4200; ) {
      const z = 1.95 + rnd() * 0.65;
      addTree(x, z, pick([['ginkgo', 3], ['maple', 2], ['zelkova', 2], ['cherry', 1.5], ['camphor', 1.5]]));
      x += 330 + rnd() * 260;
    }
    // 池の右側の道沿い
    for (let x = 9250; x < 12000; ) {
      addTree(x, 1.3 + rnd() * 0.5, pick([['ginkgo', 3], ['maple', 2], ['camphor', 1]]));
      x += 420 + rnd() * 300;
    }
    // 低い公園（奥）
    for (let z = 3.4; z < 11; z *= 1.16) {
      const step = 260 * z;
      for (let x = -9000; x < 19000; x += step * (0.7 + rnd() * 0.7)) {
        const zz = z * (0.95 + rnd() * 0.1);
        // 池の周り（岸から少し離れたところ）は別に置くので空ける
        if (zz < C.PZF + 0.9 && x > C.pondL(Math.min(zz, C.PZF)) - 700 && x < C.pondR(Math.min(zz, C.PZF)) + 700) continue;
        if (x > 1800 && x < 3700 && zz > 4.2 && zz < 5.6) continue; // 遊具のあたり
        addTree(x, zz, pick([['camphor', 4], ['zelkova', 2.5], ['ginkgo', 2], ['maple', 1.5], ['pine', 1], ['cherry', 1]]), 0.9 + rnd() * 0.4);
      }
    }
    // 池の向こう岸
    for (let x = 4100; x < 9900; x += 330 + rnd() * 240) {
      const z = C.PZF + 0.25 + rnd() * 1.4;
      addTree(x, z, pick([['pine', 2], ['maple', 3], ['camphor', 2.5], ['ginkgo', 1.5], ['zelkova', 1]]), 0.85 + rnd() * 0.3);
    }
    // 池の左右の岸
    for (let z = 1.55; z < C.PZF; z += 0.45 + rnd() * 0.4) {
      addTree(C.pondL(z) - 260 - rnd() * 400, z, pick([['maple', 3], ['ginkgo', 2], ['pine', 1.5], ['cherry', 1]]));
      addTree(C.pondR(z) + 260 + rnd() * 400, z, pick([['maple', 2], ['camphor', 2], ['pine', 1.5], ['ginkgo', 1.5]]));
    }
    // 柳
    trees.push({ kind: 'tree', x: C.pondR(5.4) - 150, z: 5.4, i: -1, type: 'willow', scale: 1.05, flip: 1, seed: 3 });
    trees.push({ kind: 'tree', x: C.pondL(3.2) - 60, z: 3.2, i: -1, type: 'willow', scale: 0.95, flip: -1, seed: 7 });
    S.trees = trees;
    // 水面に映るもの（向こう岸）
    S.reflectables = trees.filter((t) => t.z > C.PZF - 0.4 && t.z < 9.5 && t.x > C.PC - C.PA - 600 && t.x < C.PC + C.PA + 600);

    // 地面に落ちる木の影と落ち葉のじゅうたん
    S.decals = [];
    for (const t of trees) {
      if (t.z > 2.8 || t.type === 'willow') continue;
      const spr = A.trees[t.i];
      const sc = t.scale;
      if (t.type !== 'camphor' && t.type !== 'pine') {
        S.decals.push({ kind: 'carpet', x: t.x + (rnd() - 0.5) * 80, z: t.z - 0.03, rx: spr.crownW * sc * 0.5, rz: 0.12 + rnd() * 0.05, type: t.type, a: 0.75 });
      }
      const ch = -spr.crownCy * sc; // 樹冠中心の高さ
      const L = ch * 1.35;
      t.shadow = {
        x: t.x + spr.crownCx * sc * t.flip - 0.5 * L,
        z: t.z - (0.866 * L) / C.ZU,
        rx: spr.crownW * sc * 0.55,
        rz: (spr.crownH * sc * 0.75) / C.ZU,
        img: (rnd() * 3) | 0,
        trunkL: spr.height * sc * 0.32 * 1.35,
        trunkW: spr.height * sc * 0.04,
      };
    }

    // 外灯・ベンチ・水飲み・遊具
    S.props = [];
    for (let x = 650; x < 4300; x += 1650) S.props.push({ kind: 'lamp', x, z: 1.13 });
    S.props.push({ kind: 'lamp', x: 9300, z: 1.13 });
    S.props.push({ kind: 'bench', x: 2280, z: 1.2 });
    S.props.push({ kind: 'bench', x: -350, z: 1.22 });
    S.props.push({ kind: 'swing', x: 2500, z: 4.8 });
    S.props.push({ kind: 'slide', x: 3250, z: 5.0 });
    S.props.push({ kind: 'swan', x: 8250, z: 6.25, flip: -1 });
    S.props.push({ kind: 'swan', x: 8560, z: 6.32, flip: -1 });
    S.props.push({ kind: 'pier', x: 8420, z: 6.5 });
    S.reflectProps = S.props.filter((p) => p.kind === 'swan' || p.kind === 'pier');
    // 葦
    const reedSpots = [
      [C.pondL(1.25) + 90, 1.25],
      [C.pondL(1.6) + 60, 1.6],
      [C.pondL(2.4) + 40, 2.4],
      [C.pondR(1.3) - 120, 1.3],
      [C.pondR(1.9) - 70, 1.9],
      [C.pondR(3.2) - 60, 3.2],
      [C.pondL(4.4) + 50, 4.4],
    ];
    for (const r of reedSpots) S.props.push({ kind: 'reeds', x: r[0], z: r[1], seed: rnd() * 100 });
    // 岸の石（手前）
    S.stones = [];
    for (let x = C.pondL(C.PZN) - 40; x < C.pondR(C.PZN) + 40; x += 22 + rnd() * 30) {
      S.stones.push({ x, z: C.PZN - 0.012 + rnd() * 0.016, r: 9 + rnd() * 13, c: 0.7 + rnd() * 0.45, e: 0.55 + rnd() * 0.35, h: rnd() });
    }
    // 手前の草むら
    S.tufts = [];
    for (let x = -1500; x < 11000; x += 34 + rnd() * 50) {
      const z = 0.55 + rnd() * 0.3;
      S.tufts.push({ x, z, h: 26 + rnd() * 38, n: 5 + ((rnd() * 6) | 0), seed: rnd() * 100, hue: rnd() });
    }
    // 道の落ち葉（固定）
    S.groundLeaves = [];
    for (let x = -1200; x < 10500; x += 14 + rnd() * 26) {
      const z = 0.86 + rnd() * 0.3;
      S.groundLeaves.push({ x, z, li: (rnd() * 10) | 0, rot: rnd() * 6.28, s: 26 + rnd() * 14, f: rnd() < 0.3 });
    }
    // 遠くの建物
    S.buildings = [];
    for (let x = -14000; x < 26000; ) {
      const z = 16 + rnd() * 10;
      S.buildings.push({ x, z, b: (rnd() * A.buildings.length) | 0 });
      x += 1300 + rnd() * 1800;
    }
    // 雲
    S.clouds = [];
    for (let i = 0; i < 6; i++) {
      S.clouds.push({ x: -20000 + i * 9000 + rnd() * 4000, yh: 150 + rnd() * 330, s: 0.8 + rnd() * 0.9, i: i % 4 });
    }
    // 水面のきらめき
    S.glints = [];
    for (let i = 0; i < 90; i++) {
      const z = M.lerp(2.2, C.PZF - 0.3, Math.pow(rnd(), 0.6));
      const x = M.lerp(C.pondL(z) + 200, C.pondR(z) - 100, Math.pow(rnd(), 0.5));
      S.glints.push({ x, z, ph: rnd() * 6.28, sp: 1.5 + rnd() * 3, len: 20 + rnd() * 50 });
    }
    S.ripLines = [];
    for (let i = 0; i < 46; i++) {
      const z = M.lerp(C.PZN + 0.15, C.PZF - 0.2, Math.pow(rnd(), 1.4));
      S.ripLines.push({ x0: M.lerp(C.pondL(z), C.pondR(z), rnd()), z, len: 80 + rnd() * 300, ph: rnd() * 6.28 });
    }
    S.floatLeaves = [];
    for (let i = 0; i < 36; i++) {
      const z = M.lerp(C.PZN + 0.1, 3.5, Math.pow(rnd(), 1.3));
      S.floatLeaves.push({ x: M.lerp(C.pondL(z) + 100, C.pondR(z) - 100, rnd()), z, li: (rnd() * 10) | 0, rot: rnd() * 6.28, s: 26 + rnd() * 10, ph: rnd() * 6 });
    }
    // 落ち葉の山（道の上・キックボードで舞い上がる）
    S.piles = [];
    for (const px of [820, 2700, 3700]) {
      const leaves = [];
      for (let i = 0; i < 64; i++) {
        const a = rnd() * Math.PI * 2;
        const r = Math.sqrt(rnd());
        leaves.push({ x: px + Math.cos(a) * r * 130, z: 1.0 + Math.sin(a) * r * 0.07, li: (rnd() * 10) | 0, rot: rnd() * 6.28, s: 26 + rnd() * 12, h: (1 - r) * 18 * rnd(), on: true });
      }
      S.piles.push({ x: px, leaves });
    }
    S.puddle = { x: 1880, z: 1.0, rx: 150, rz: 0.045 };
  };

  S.resetDynamic = function () {
    for (const p of S.piles) for (const l of p.leaves) l.on = true;
  };

  // ------------------------------------------------------------------
  // 空
  // ------------------------------------------------------------------
  S.drawSky = function (g, st) {
    const dp = st.dayPhase;
    const top = M.mix(M.hex('#4d86c8'), M.hex('#5878b2'), dp);
    const mid = M.mix(M.hex('#93bde2'), M.hex('#d9bf9a'), dp);
    const hor = M.mix(M.hex('#e2ebe8'), M.hex('#f6d29a'), dp);
    const gr = g.createLinearGradient(0, 0, 0, V.hy + 10);
    gr.addColorStop(0, M.css(top));
    gr.addColorStop(0.6, M.css(mid));
    gr.addColorStop(1, M.css(hor));
    g.fillStyle = gr;
    g.fillRect(0, 0, V.W, V.hy + 4);
    // 太陽の光（右上の画面外）
    const sx = V.W * 0.9;
    const sy = V.hy - M.lerp(560, 360, dp) * V.S * V.zoom;
    const R = 1100 * V.S;
    const sg = g.createRadialGradient(sx, sy, 0, sx, sy, R);
    const sc = M.mix(M.hex('#fff6dc'), M.hex('#ffd890'), dp);
    sg.addColorStop(0, M.css(sc, 0.95));
    sg.addColorStop(0.18, M.css(sc, 0.55));
    sg.addColorStop(0.5, M.css(sc, 0.16));
    sg.addColorStop(1, M.css(sc, 0));
    g.fillStyle = sg;
    g.fillRect(0, 0, V.W, V.hy + 4);
    S.sunX = sx;
    S.sunY = sy;

    // 雲
    const A = KB.A;
    for (const c of S.clouds) {
      const z = 50;
      const span = 54000;
      let x = (((c.x - V.camX * 0.3 - st.cloudShift) % span) + span) % span - span * 0.5;
      const sxc = V.W * 0.5 + (x * V.S) / z * 3;
      const img = A.clouds[c.i];
      const w = img.width * c.s * V.S * 1.1;
      const h = img.height * c.s * V.S * 1.1;
      const syc = V.hy - c.yh * V.S * V.zoom - h * 0.7;
      if (sxc + w * 0.5 < 0 || sxc - w * 0.5 > V.W) continue;
      g.globalAlpha = 0.92;
      g.drawImage(img, sxc - w * 0.5, syc, w, h);
    }
    g.globalAlpha = 1;

    // 遠くの山なみ（かすみ）
    const z = 70;
    const k = V.k(z);
    g.fillStyle = M.css(M.mix(M.hex('#9fb3c6'), M.hex('#c7a998'), dp), 0.55);
    g.beginPath();
    g.moveTo(0, V.hy + 2);
    for (let px = 0; px <= V.W + 20; px += 20) {
      const wx = V.camX + (px - V.W * 0.5) / k;
      const h = 95 + M.fbm(wx / 9000) * 70 + M.fbm(wx / 2500 + 3) * 22;
      g.lineTo(px, V.hy - h * V.S * V.zoom * 0.55);
    }
    g.lineTo(V.W, V.hy + 2);
    g.closePath();
    g.fill();
  };

  // ------------------------------------------------------------------
  // 地面（遠くから手前へ帯で描く）
  // ------------------------------------------------------------------
  const BANDS = [60, 40, 28, 20, 15, 11.5, 9, 7.6, C.PZF, 5.8, 5.0, 4.3, 3.7, 3.2, 2.8, 2.45, 2.15, 1.9, 1.7, 1.52, 1.38, 1.26, C.PZN, C.PATH_ZF, C.PATH_ZN, 0.8, 0.7, 0.6, 0.5, 0.42, 0.35, 0.28, 0.2];
  S.BANDS = BANDS;
  const tmpPts = [];

  function edgePoints(z, x0, x1, n, out) {
    out.length = 0;
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      out.push(V.sx(x, z), V.sy(C.ground(x, z), z));
    }
    return out;
  }

  function stripPath(g, zf, zn, x0f, x1f, x0n, x1n) {
    const n = 18;
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const x = x0f + ((x1f - x0f) * i) / n;
      const px = V.sx(x, zf);
      const py = V.sy(C.ground(x, zf), zf);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    for (let i = n; i >= 0; i--) {
      const x = x0n + ((x1n - x0n) * i) / n;
      g.lineTo(V.sx(x, zn), V.sy(C.ground(x, zn), zn));
    }
    g.closePath();
  }

  let grassPat = null;
  let pathPat = null;
  function patternFor(g, img, zm, scaleU, foreshorten) {
    const pat = g.createPattern(img, 'repeat');
    if (pat.setTransform && window.DOMMatrix) {
      const k = V.k(zm);
      const sxp = k * scaleU;
      const syp = sxp * foreshorten;
      const ox = V.sx(0, zm);
      const oy = V.sy(0, zm);
      pat.setTransform(new DOMMatrix([sxp, 0, 0, syp, ox, oy]));
    }
    return pat;
  }

  S.drawFloor = function (g, st) {
    const A = KB.A;
    const dp = st.dayPhase;
    const haze = M.mix(M.hex('#c4ced0'), M.hex('#e2c9a4'), dp);
    const lawnFar = M.hex('#8e9a52');
    // 地平線のかすみ
    const hz = V.sy(C.DROP, 60);
    g.fillStyle = M.css(M.mix(haze, lawnFar, 0.25));
    g.fillRect(0, V.hy, V.W, Math.max(0, hz - V.hy) + 4);
    function paint(zf, zn, x0f, x1f, x0n, x1n) {
      if (x1f <= x0f && x1n <= x0n) return;
      const zm = (zf + zn) * 0.5;
      const isPath = zf === C.PATH_ZF && zn === C.PATH_ZN;
      const hazeAmt = M.smooth(1.6, 30, zm) * 0.75;
      const fore = M.clamp((C.CAM_H + 60) / (C.ZU * zm), 0.05, 1);
      stripPath(g, zf, zn, x0f, x1f, x0n, x1n);
      if (isPath) {
        g.fillStyle = '#b08870';
        g.fill();
        g.globalAlpha = 0.9;
        g.fillStyle = patternFor(g, A.pathTex, zm, 1.6, fore);
        g.fill();
        g.globalAlpha = 1;
      } else {
        g.fillStyle = M.css(M.mix(M.mix(lawnFar, M.hex('#a3a058'), M.clamp(1.2 - zm, 0, 1) * 0.3), haze, hazeAmt));
        g.fill();
        g.globalAlpha = 1 - hazeAmt;
        g.fillStyle = patternFor(g, A.grassTex, zm, zm < 1 ? 2.4 : 3.2, fore);
        g.fill();
        g.globalAlpha = 1;
      }
    }
    // 池を描いたあと、坂の上の芝生（池より手前にある高い地面）を描き直して、
    // 坂の上からは尾根のむこうの池が正しく隠れるようにする
    function coverPondWithHill() {
      if (!S.pondVisible()) return;
      for (let bi = 0; bi < BANDS.length - 1; bi++) {
        const zf = BANDS[bi];
        const zn = BANDS[bi + 1];
        if (zf > C.PZF || zn < C.PZN) continue;
        const [xa] = V.xRange(zf, 120);
        if (xa >= C.XS1) continue;
        paint(zf, zn, xa, Math.min(C.pondL(zf), C.XS1), xa, Math.min(C.pondL(zn), C.XS1));
      }
    }
    let pondDone = false;
    for (let bi = 0; bi < BANDS.length - 1; bi++) {
      const zf = BANDS[bi];
      const zn = BANDS[bi + 1];
      // 画面外ならとばす
      const yTop = V.sy(C.ground(V.camX, zf), zf);
      if (yTop > V.H + 40) break;
      if (!pondDone && zn < C.PZN) {
        S.drawPond(g, st);
        coverPondWithHill();
        pondDone = true;
      }
      const [xa, xb] = V.xRange(zf, 120);
      const inPondBand = zn >= C.PZN && zf <= C.PZF;
      if (inPondBand) {
        paint(zf, zn, xa, C.pondL(zf), xa, C.pondL(zn));
        paint(zf, zn, C.pondR(zf), xb, C.pondR(zn), xb);
      } else {
        paint(zf, zn, xa, xb, xa, xb);
      }
      if (zf === C.PATH_ZF && zn === C.PATH_ZN) S.drawPathDetail(g, st);
    }
    if (!pondDone) {
      S.drawPond(g, st);
      coverPondWithHill();
    }
  };

  // 道のブロックの目地と縁石
  S.drawPathDetail = function (g) {
    const zs = [C.PATH_ZF, 1.0667, 1.0333, 1.0, 0.9667, 0.9333, C.PATH_ZN];
    const [xa, xb] = V.xRange(C.PATH_ZN, 60);
    g.strokeStyle = 'rgba(70,48,40,0.32)';
    g.lineWidth = Math.max(1, 1.3 * V.S);
    g.beginPath();
    for (let r = 0; r < zs.length; r++) {
      const z = zs[r];
      const n = 24;
      for (let i = 0; i <= n; i++) {
        const x = xa + ((xb - xa) * i) / n;
        const px = V.sx(x, z);
        const py = V.sy(C.ground(x, z), z);
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
    }
    const BL = 88;
    for (let r = 0; r < zs.length - 1; r++) {
      const z0 = zs[r];
      const z1 = zs[r + 1];
      const off = r % 2 ? BL * 0.5 : 0;
      let x = Math.floor((xa - off) / BL) * BL + off;
      for (; x < xb; x += BL) {
        g.moveTo(V.sx(x, z0), V.sy(C.ground(x, z0), z0));
        g.lineTo(V.sx(x, z1), V.sy(C.ground(x, z1), z1));
      }
    }
    g.stroke();
    // 縁石
    for (const [z0, z1, col] of [
      [C.PATH_ZF + 0.012, C.PATH_ZF, '#c9c3b6'],
      [C.PATH_ZN, C.PATH_ZN - 0.012, '#d6d0c2'],
    ]) {
      g.fillStyle = col;
      stripPath(g, z0, z1, xa, xb, xa, xb);
      g.fill();
    }
  };

  // ------------------------------------------------------------------
  // 池
  // ------------------------------------------------------------------
  const pondZs = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    pondZs.push(C.PZN + (C.PZF - C.PZN) * Math.pow(t, 1.6));
  }
  function pondPath(g, y) {
    g.beginPath();
    for (let i = 0; i < pondZs.length; i++) {
      const z = pondZs[i];
      const px = V.sx(C.pondL(z), z);
      const py = V.sy(y, z);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    for (let i = pondZs.length - 1; i >= 0; i--) {
      const z = pondZs[i];
      g.lineTo(V.sx(C.pondR(z), z), V.sy(y, z));
    }
    g.closePath();
  }

  S.pondVisible = function () {
    const [xa, xb] = V.xRange(2.5, 200);
    return xb > C.PC - C.PA - 400 && xa < C.PC + C.PA + 400;
  };

  S.drawPond = function (g, st) {
    if (!S.pondVisible()) return;
    const A = KB.A;
    const wt = st.worldTime;
    const dp = st.dayPhase;
    // 岸（土と石）
    pondPath(g, C.DROP);
    const yf = V.sy(C.WATER, C.PZF);
    const yn = V.sy(C.WATER, C.PZN);
    g.fillStyle = '#5e5446';
    g.fill();
    g.save();
    pondPath(g, C.DROP);
    g.clip();
    // 水面
    pondPath(g, C.WATER);
    const wg = g.createLinearGradient(0, yf, 0, yn);
    wg.addColorStop(0, M.css(M.mix(M.hex('#d5e0df'), M.hex('#f2d3a0'), dp)));
    wg.addColorStop(0.12, M.css(M.mix(M.hex('#a9c2c8'), M.hex('#d7bf98'), dp)));
    wg.addColorStop(0.45, M.css(M.mix(M.hex('#6f93a2'), M.hex('#8b8f8a'), dp)));
    wg.addColorStop(1, '#2e4a4c');
    g.fillStyle = wg;
    g.fill();
    g.clip();
    // 向こう岸のものの映りこみ
    g.globalAlpha = 0.5;
    for (const t of S.reflectables) {
      S.drawTreeSprite(g, t, wt, true);
    }
    for (const p of S.reflectProps) S.drawProp(g, p, st, true);
    g.globalAlpha = 1;
    // 映りこみを水の色になじませる
    const ov = g.createLinearGradient(0, yf, 0, yn);
    ov.addColorStop(0, 'rgba(120,150,160,0.15)');
    ov.addColorStop(0.5, 'rgba(70,100,110,0.3)');
    ov.addColorStop(1, 'rgba(40,70,75,0.45)');
    g.fillStyle = ov;
    g.fillRect(0, yf - 4, V.W, yn - yf + 8);
    // 風の波紋（横筋）
    g.lineWidth = Math.max(1, 1.2 * V.S);
    for (const r of S.ripLines) {
      const z = r.z;
      const k = V.k(z);
      const x = r.x0 + Math.sin(wt * 0.3 + r.ph) * 120 - ((wt * 25) % 600);
      const a = 0.1 + 0.08 * Math.sin(wt * 0.8 + r.ph);
      const px = V.sx(x, z);
      const py = V.sy(C.WATER, z);
      if (px < -400 || px > V.W + 400) continue;
      g.strokeStyle = `rgba(235,242,240,${a})`;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + r.len * k, py);
      g.stroke();
    }
    // 日のきらめき
    g.globalCompositeOperation = 'lighter';
    for (const s of S.glints) {
      const b = Math.pow(Math.max(0, Math.sin(wt * s.sp + s.ph)), 6);
      if (b < 0.05) continue;
      const k = V.k(s.z);
      const px = V.sx(s.x, s.z);
      const py = V.sy(C.WATER, s.z);
      if (px < -50 || px > V.W + 50) continue;
      g.fillStyle = `rgba(255,244,214,${b * 0.85})`;
      g.fillRect(px - s.len * k * 0.5, py - 1.2 * V.S, s.len * k, 2.4 * V.S);
    }
    g.globalCompositeOperation = 'source-over';
    // 浮いている落ち葉
    for (const f of S.floatLeaves) {
      const k = V.k(f.z);
      const px = V.sx(f.x + Math.sin(wt * 0.2 + f.ph) * 15, f.z);
      if (px < -60 || px > V.W + 60) continue;
      const py = V.sy(C.WATER, f.z) + Math.sin(wt * 1.3 + f.ph) * 1.2 * k;
      const lf = A.leaves[f.li];
      const s = f.s * k;
      g.save();
      g.translate(px, py);
      g.scale(1, 0.32);
      g.rotate(f.rot);
      g.drawImage(lf.img, -s * 0.5, -s * 0.5, s, s);
      g.restore();
    }
    // 波紋の輪
    KB.FX.drawRipples(g, st);
    g.restore();
  };

  // ------------------------------------------------------------------
  // 地面の飾り（影・落ち葉のじゅうたん・水たまり・落ち葉の山）
  // ------------------------------------------------------------------
  function groundRect(x, z, rx, rz) {
    // 地面上の楕円領域の、画面上の外接長方形
    const zf = z + rz;
    const zn = Math.max(0.15, z - rz);
    const yT = V.sy(C.ground(x, zf), zf);
    const yB = V.sy(C.ground(x, zn), zn);
    const xL = V.sx(x - rx, z);
    const xR = V.sx(x + rx, z);
    return [xL, yT, xR - xL, yB - yT];
  }
  S.groundRect = groundRect;

  S.drawGroundDecals = function (g, st) {
    const A = KB.A;
    const wt = st.worldTime;
    // 落ち葉のじゅうたん
    for (const d of S.decals) {
      const r = groundRect(d.x, d.z, d.rx, d.rz);
      if (r[0] > V.W || r[0] + r[2] < 0 || r[1] > V.H) continue;
      g.globalAlpha = d.a;
      g.drawImage(A.carpets[d.type], r[0], r[1], r[2], r[3]);
    }
    g.globalAlpha = 1;
    // 水たまり
    S.drawPuddle(g, st);
    // 道の落ち葉
    const [xa, xb] = V.xRange(0.86, 80);
    for (const l of S.groundLeaves) {
      if (l.x < xa || l.x > xb) continue;
      drawFlatLeaf(g, l.x, l.z, l.li, l.rot, l.s, l.f, 0);
    }
    // 落ち葉の山
    for (const p of S.piles) {
      if (p.x < xa - 200 || p.x > xb + 200) continue;
      for (const l of p.leaves) if (l.on) drawFlatLeaf(g, l.x, l.z, l.li, l.rot, l.s, false, l.h);
    }
    // 木の影（木漏れ日）
    g.globalAlpha = 0.34;
    for (const t of S.trees) {
      if (!t.shadow) continue;
      const sh = t.shadow;
      const sway = Math.sin(wt * 0.9 + t.seed) * 14 + M.noise(wt * 0.5 + t.seed) * 10;
      const r = groundRect(sh.x + sway, sh.z, sh.rx, sh.rz);
      if (r[0] > V.W || r[0] + r[2] < 0 || r[1] > V.H || r[1] + r[3] < 0) continue;
      g.drawImage(A.dapples[sh.img], r[0], r[1], r[2], r[3]);
      // 幹の影
      const x0 = t.x;
      const z0 = t.z;
      const x1 = t.x - 0.5 * sh.trunkL;
      const z1 = Math.max(0.2, t.z - (0.866 * sh.trunkL) / C.ZU);
      const w = sh.trunkW * 0.5;
      g.fillStyle = 'rgba(30,28,45,1)';
      g.beginPath();
      g.moveTo(V.sx(x0 - w, z0), V.sy(C.ground(x0, z0), z0));
      g.lineTo(V.sx(x0 + w, z0), V.sy(C.ground(x0, z0), z0));
      g.lineTo(V.sx(x1 + w, z1), V.sy(C.ground(x1, z1), z1));
      g.lineTo(V.sx(x1 - w, z1), V.sy(C.ground(x1, z1), z1));
      g.closePath();
      g.fill();
    }
    g.globalAlpha = 1;
  };

  // 道に寝ている葉
  function drawFlatLeaf(g, x, z, li, rot, size, flipped, h) {
    const A = KB.A;
    const k = V.k(z);
    const px = V.sx(x, z);
    const py = V.sy(C.ground(x, z) - (h || 0), z);
    if (px < -60 || px > V.W + 60 || py > V.H + 30) return;
    const lf = A.leaves[li];
    const s = size * k;
    const fore = M.clamp((C.CAM_H + 40) / (C.ZU * z), 0.15, 0.6);
    g.save();
    g.translate(px, py);
    g.scale(1, fore);
    g.rotate(rot);
    g.drawImage(flipped ? lf.back : lf.img, -s * 0.5, -s * 0.5, s, s);
    g.restore();
  }
  S.drawFlatLeaf = drawFlatLeaf;

  S.drawPuddle = function (g, st) {
    const p = S.puddle;
    const r = groundRect(p.x, p.z, p.rx, p.rz);
    if (r[0] > V.W || r[0] + r[2] < 0) return;
    const cx = r[0] + r[2] / 2;
    const cy = r[1] + r[3] / 2;
    g.save();
    g.translate(cx, cy);
    // 縁の濡れた色
    g.fillStyle = 'rgba(90,60,50,0.35)';
    g.beginPath();
    g.ellipse(0, 0, r[2] * 0.56, r[3] * 0.62, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(0, 0, r[2] * 0.5, r[3] * 0.5, 0, 0, Math.PI * 2);
    const gr = g.createLinearGradient(0, -r[3] * 0.5, 0, r[3] * 0.5);
    const dp = st.dayPhase;
    gr.addColorStop(0, M.css(M.mix(M.hex('#6f92b8'), M.hex('#9a8a8a'), dp)));
    gr.addColorStop(1, M.css(M.mix(M.hex('#b9d0e2'), M.hex('#e8c89a'), dp)));
    g.fillStyle = gr;
    g.fill();
    g.clip();
    // 空の映りこみの雲と木の影
    g.fillStyle = 'rgba(255,255,255,0.35)';
    g.beginPath();
    g.ellipse(-r[2] * 0.12, r[3] * 0.1, r[2] * 0.2, r[3] * 0.18, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(80,70,30,0.35)';
    g.beginPath();
    g.ellipse(r[2] * 0.25, -r[3] * 0.25, r[2] * 0.3, r[3] * 0.3, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    KB.FX.drawPuddleRipples(g, st, cx, cy, r[2], r[3]);
  };

  // ------------------------------------------------------------------
  // 木を描く
  // ------------------------------------------------------------------
  S.drawTreeSprite = function (g, t, wt, mirror) {
    const A = KB.A;
    const base = t.type === 'willow' ? A.willow : A.trees[t.i];
    const k = V.k(t.z) * t.scale;
    let spr = base;
    let img = base.img;
    let res = 0.6;
    if (t.z > 7.5 && t.type !== 'willow') {
      img = A.farTrees2[t.i].img;
      res = 0.15;
    } else if (t.z > 3.6 && t.type !== 'willow') {
      img = A.farTrees[t.i].img;
      res = 0.15;
    } else if (k * V.dpr < 0.3 && base.small) {
      img = base.small;
      res = 0.15;
    } else if (k * V.dpr < 0.75 && base.mid) {
      img = base.mid;
      res = 0.3;
    }
    const px = V.sx(t.x, t.z);
    if (px + spr.w * k < -50 || px - spr.w * k > V.W + 50) return;
    const ground = C.ground(t.x, t.z);
    let py;
    let d;
    if (mirror) {
      const ym = V.sy(C.WATER, t.z);
      py = ym + (ym - V.sy(ground, t.z));
      d = -k;
    } else {
      py = V.sy(ground, t.z) + 3 * k;
      d = k;
    }
    const sway = (Math.sin(wt * 0.75 + t.seed) * 0.6 + M.noise(wt * 0.35 + t.seed) * 0.8) * 0.014;
    g.setTransform(k * t.flip, 0, sway * k, d, px, py);
    g.drawImage(img, -spr.ax, -spr.ay, spr.w, spr.h);
    g.setTransform(1, 0, 0, 1, 0, 0);
  };

  // ------------------------------------------------------------------
  // 小物
  // ------------------------------------------------------------------
  S.drawProp = function (g, p, st, mirror) {
    const k = V.k(p.z);
    const px = V.sx(p.x, p.z);
    if (px < -600 * k || px > V.W + 600 * k) return;
    const gy = p.kind === 'swan' || p.kind === 'pier' ? C.WATER : C.ground(p.x, p.z);
    let py = V.sy(gy, p.z);
    g.save();
    if (mirror) {
      const ym = V.sy(C.WATER, p.z);
      g.translate(px, ym + (ym - py));
      g.scale(k, -k);
    } else {
      g.translate(px, py);
      g.scale(k, k);
    }
    const wt = st.worldTime;
    switch (p.kind) {
      case 'lamp':
        drawLamp(g);
        break;
      case 'bench':
        drawBench(g);
        break;
      case 'swing':
        drawSwing(g, wt);
        break;
      case 'slide':
        drawSlide(g);
        break;
      case 'swan':
        g.scale(p.flip || 1, 1);
        drawSwanBoat(g, wt, p.x);
        break;
      case 'pier':
        drawPier(g);
        break;
      case 'reeds':
        drawReeds(g, wt, p.seed);
        break;
    }
    g.restore();
  };

  function drawLamp(g) {
    // 公園の外灯
    const gr = g.createLinearGradient(-8, 0, 8, 0);
    gr.addColorStop(0, '#2d3a36');
    gr.addColorStop(0.6, '#56665f');
    gr.addColorStop(1, '#2a3431');
    g.fillStyle = gr;
    g.fillRect(-7, -760, 14, 760);
    g.fillRect(-14, -40, 28, 40);
    // 灯具
    g.fillStyle = '#2a3431';
    g.beginPath();
    g.moveTo(-34, -780);
    g.lineTo(34, -780);
    g.lineTo(22, -820);
    g.lineTo(-22, -820);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(235,238,230,0.9)';
    g.fillRect(-26, -778, 52, 34);
    g.fillStyle = '#2a3431';
    g.fillRect(-30, -746, 60, 8);
    g.fillRect(-6, -840, 12, 22);
  }

  function drawBench(g) {
    // 木のベンチ（鉄の脚）
    g.fillStyle = '#2f2f2f';
    g.fillRect(-150, -70, 10, 70);
    g.fillRect(140, -70, 10, 70);
    g.fillRect(-130, -70, 8, 66);
    g.fillRect(122, -70, 8, 66);
    const wood = ['#9a6a42', '#b07a4c', '#8a5c38'];
    for (let i = 0; i < 3; i++) {
      g.fillStyle = wood[i];
      g.fillRect(-170, -78 - i * 9, 340, 8);
    }
    // 背もたれ
    g.fillStyle = '#2f2f2f';
    g.fillRect(-150, -170, 8, 95);
    g.fillRect(142, -170, 8, 95);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = wood[(i + 1) % 3];
      g.fillRect(-170, -165 + i * 24, 340, 16);
    }
  }

  function drawSwing(g, wt) {
    // ブランコ（鉄の枠・2つの座板）
    g.strokeStyle = '#c4473a';
    g.lineWidth = 16;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-340, 0);
    g.lineTo(-280, -520);
    g.lineTo(-220, 0);
    g.moveTo(340, 0);
    g.lineTo(280, -520);
    g.lineTo(220, 0);
    g.stroke();
    g.strokeStyle = '#d9b23a';
    g.lineWidth = 18;
    g.beginPath();
    g.moveTo(-300, -520);
    g.lineTo(300, -520);
    g.stroke();
    for (const [x, ph] of [
      [-120, 0],
      [120, 2.1],
    ]) {
      const a = Math.sin(wt * 1.9 + ph) * 0.08;
      const sx = x + Math.sin(a) * 400;
      const sy = -520 + Math.cos(a) * 400;
      g.strokeStyle = '#777';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x - 30, -520);
      g.lineTo(sx - 30, sy);
      g.moveTo(x + 30, -520);
      g.lineTo(sx + 30, sy);
      g.stroke();
      g.fillStyle = '#2f6fb0';
      g.fillRect(sx - 45, sy - 4, 90, 14);
    }
  }

  function drawSlide(g) {
    // すべり台
    g.strokeStyle = '#8c8c8c';
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(-260, 0);
    g.lineTo(-260, -460);
    g.moveTo(-160, 0);
    g.lineTo(-160, -460);
    g.stroke();
    g.lineWidth = 6;
    for (let y = -60; y > -450; y -= 60) {
      g.beginPath();
      g.moveTo(-260, y);
      g.lineTo(-160, y);
      g.stroke();
    }
    g.fillStyle = '#e0a020';
    g.fillRect(-275, -480, 140, 22);
    g.fillStyle = '#d7d7d7';
    g.beginPath();
    g.moveTo(-140, -480);
    g.quadraticCurveTo(80, -380, 200, -40);
    g.lineTo(300, -20);
    g.lineTo(300, 0);
    g.lineTo(180, -10);
    g.quadraticCurveTo(70, -340, -140, -450);
    g.closePath();
    g.fill();
    g.strokeStyle = '#9fa3a6';
    g.lineWidth = 6;
    g.stroke();
  }

  function drawSwanBoat(g, wt, seed) {
    const bob = Math.sin(wt * 1.1 + seed) * 4;
    g.translate(0, bob);
    // 船体
    g.fillStyle = '#f2f0ea';
    g.beginPath();
    g.moveTo(-260, -20);
    g.quadraticCurveTo(-270, -140, -150, -150);
    g.lineTo(160, -140);
    g.quadraticCurveTo(250, -120, 250, -20);
    g.lineTo(240, 10);
    g.lineTo(-250, 10);
    g.closePath();
    g.fill();
    g.fillStyle = 'rgba(160,165,170,0.6)';
    g.fillRect(-250, -40, 500, 50);
    // 屋根
    g.fillStyle = '#e8e6e0';
    g.fillRect(-160, -300, 300, 18);
    g.fillStyle = '#bbb';
    g.fillRect(-150, -285, 8, 140);
    g.fillRect(120, -285, 8, 140);
    // 首と頭
    g.strokeStyle = '#f4f2ec';
    g.lineWidth = 46;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(190, -120);
    g.quadraticCurveTo(300, -260, 220, -380);
    g.stroke();
    g.fillStyle = '#f4f2ec';
    g.beginPath();
    g.ellipse(250, -395, 55, 38, 0.2, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#e08a2a';
    g.beginPath();
    g.moveTo(295, -400);
    g.lineTo(350, -380);
    g.lineTo(295, -375);
    g.closePath();
    g.fill();
    g.fillStyle = '#222';
    g.beginPath();
    g.arc(270, -405, 7, 0, Math.PI * 2);
    g.fill();
    // 翼の飾り
    g.fillStyle = '#e4e1d8';
    g.beginPath();
    g.moveTo(-230, -60);
    g.quadraticCurveTo(-150, -230, 60, -150);
    g.quadraticCurveTo(-60, -110, -230, -60);
    g.fill();
  }

  function drawPier(g) {
    g.fillStyle = '#7a5d44';
    g.fillRect(-400, -36, 800, 22);
    g.fillStyle = '#5a4433';
    for (let x = -380; x <= 380; x += 95) g.fillRect(x, -30, 16, 60);
  }

  function drawReeds(g, wt, seed) {
    const rnd = M.rng((seed * 1000) | 0);
    for (let i = 0; i < 28; i++) {
      const x = (rnd() - 0.5) * 220;
      const h = 180 + rnd() * 220;
      const bend = Math.sin(wt * 1.2 + seed + i * 0.3) * 0.08 + 0.06;
      g.strokeStyle = i % 3 === 0 ? '#9c8f55' : i % 3 === 1 ? '#7d7a3e' : '#b8a768';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x, 0);
      g.quadraticCurveTo(x + bend * h * 0.3, -h * 0.6, x + bend * h, -h);
      g.stroke();
      if (i % 4 === 0) {
        // 穂
        g.fillStyle = '#6e4a2c';
        g.beginPath();
        g.ellipse(x + bend * h, -h - 18, 7, 26, bend, 0, Math.PI * 2);
        g.fill();
      }
    }
  }

  // 岸の石（手前）
  S.drawStone = function (g, s) {
    const k = V.k(s.z);
    const px = V.sx(s.x, s.z);
    if (px < -60 || px > V.W + 60) return;
    const py = V.sy(C.DROP, s.z);
    const r = s.r * k;
    const base = s.h < 0.5 ? [178, 168, 150] : [156, 152, 140];
    const gr = g.createLinearGradient(px, py - r, px, py + r * 0.6);
    gr.addColorStop(0, M.css(M.shade(base, s.c * 1.18)));
    gr.addColorStop(1, M.css(M.shade(base, s.c * 0.78)));
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(px, py + r * 0.35, r * 1.25, r * s.e, (s.h - 0.5) * 0.3, 0, Math.PI * 2);
    g.fill();
  };

  // 手前の草
  S.drawTuft = function (g, t, wt) {
    const k = V.k(t.z);
    const px = V.sx(t.x, t.z);
    if (px < -100 || px > V.W + 100) return;
    const py = V.sy(C.ground(t.x, t.z), t.z);
    if (py > V.H + 80 || py < 0) return;
    const rnd = M.rng((t.seed * 997) | 0);
    g.lineCap = 'round';
    for (let i = 0; i < t.n; i++) {
      const dx = (rnd() - 0.5) * 30;
      const h = t.h * (0.6 + rnd() * 0.6);
      const lean = (rnd() - 0.5) * 0.6 + Math.sin(wt * 1.6 + t.seed + i) * 0.12 - 0.1;
      const c = t.hue < 0.5 ? (i % 2 ? '#7f8a3a' : '#a5a24e') : i % 2 ? '#b8a45a' : '#8c8a44';
      g.strokeStyle = c;
      g.lineWidth = Math.max(1, 3.2 * k);
      g.beginPath();
      g.moveTo(px + dx * k, py);
      g.quadraticCurveTo(px + (dx + lean * h * 0.4) * k, py - h * 0.6 * k, px + (dx + lean * h) * k, py - h * k);
      g.stroke();
    }
  };

  // 遠くの建物
  S.drawBuilding = function (g, b) {
    const A = KB.A;
    const bd = A.buildings[b.b];
    const k = V.k(b.z);
    const px = V.sx(b.x, b.z);
    const w = bd.w * k;
    if (px + w < 0 || px - w > V.W) return;
    const py = V.sy(C.DROP + 40, b.z);
    const h = bd.h * k;
    g.globalAlpha = 0.9;
    g.drawImage(bd.img, px - w / 2, py - h, w, h);
    g.globalAlpha = 1;
  };

  // 光の筋（木の間から）
  S.drawRays = function (g, st) {
    const wt = st.worldTime;
    g.save();
    g.globalCompositeOperation = 'lighter';
    const sx = S.sunX;
    const sy = S.sunY;
    for (let i = 0; i < 6; i++) {
      const a = 2.0 + i * 0.12 + Math.sin(wt * 0.1 + i) * 0.015;
      const len = V.H * 2.2;
      const w = 0.03 + (i % 3) * 0.012;
      const al = (0.012 + 0.008 * Math.sin(wt * 0.4 + i * 1.7)) * (1 - st.cloudDim * 0.8);
      const gr = g.createLinearGradient(sx, sy, sx + Math.cos(a) * len, sy + Math.sin(a) * len);
      gr.addColorStop(0, `rgba(255,240,200,${al * 2})`);
      gr.addColorStop(0.5, `rgba(255,235,190,${al})`);
      gr.addColorStop(1, 'rgba(255,235,190,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + Math.cos(a - w) * len, sy + Math.sin(a - w) * len);
      g.lineTo(sx + Math.cos(a + w) * len, sy + Math.sin(a + w) * len);
      g.closePath();
      g.fill();
    }
    g.restore();
  };
})();
