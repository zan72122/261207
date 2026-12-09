// 地面テクスチャを描く（土・芝生・溝の陰影・小石・排水桝・塀）
(function (G) {
  'use strict';
  const { nearest, smooth, vnoise, fbm, hash2 } = G.Layout;
  const K = 0.75; // 高さ→画面の傾き

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function bicubic(T, nx, ny, cell, x, y) {
    const fx = x / cell - 0.5, fy = y / cell - 0.5;
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const tx = fx - ix, ty = fy - iy;
    const cr = (p0, p1, p2, p3, t) => p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)));
    const row = (j) => {
      j = Math.max(0, Math.min(ny - 1, j));
      const g = (i) => T[j * nx + Math.max(0, Math.min(nx - 1, i))];
      return cr(g(ix - 1), g(ix), g(ix + 1), g(ix + 2), tx);
    };
    return cr(row(iy - 1), row(iy), row(iy + 1), row(iy + 2), ty);
  }

  function blurGrid(A, nx, ny, passes) {
    let a = Float32Array.from(A), b = new Float32Array(A.length);
    for (let p = 0; p < passes; p++) {
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        let s = 0, n = 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          const ii = i + di, jj = j + dj;
          if (ii < 0 || jj < 0 || ii >= nx || jj >= ny) continue;
          s += a[jj * nx + ii]; n++;
        }
        b[j * nx + i] = s / n;
      }
      const t = a; a = b; b = t;
    }
    return a;
  }

  // world: makeWorld の結果, ts: テクスチャの解像度（world px あたり）, PAD: 余白
  function paintGround(world, ts, PAD) {
    const L = world.L, W = world.W, H = world.H, cell = world.cell, nx = world.nx, ny = world.ny;
    const TW = Math.round((W + 2 * PAD) * ts), TH = Math.round((H + 2 * PAD) * ts);
    const cv = document.createElement('canvas');
    cv.width = TW; cv.height = TH;
    const ctx = cv.getContext('2d');

    // ---- 遊び場からの距離（芝生の判定用） ----
    const dPlay = new Float32Array(nx * ny);
    const polys = [world.river, world.flowerLoop, world.pondIn, world.pondOut, world.wheelLoop];
    const halfW = [34, 24, 24, 24, 24];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = (i + 0.5) * cell, y = (j + 0.5) * cell;
      let d = 1e9;
      for (let p = 0; p < polys.length; p++) {
        const P = polys[p];
        const bb = P.bbox;
        const bx = Math.max(bb[0] - x, 0, x - bb[2]), by = Math.max(bb[1] - y, 0, y - bb[3]);
        if (Math.hypot(bx, by) - halfW[p] > d) continue;
        d = Math.min(d, nearest(P, x, y).d - halfW[p]);
      }
      const pd = Math.hypot((x - L.pond.x) / 1.15, y - L.pond.y) - L.pond.r - 6;
      d = Math.min(d, pd);
      const b = L.bed;
      const bdx = Math.max(b.x0 - 14 - x, 0, x - b.x1 - 14), bdy = Math.max(b.y0 - y, 0, y - b.y1 - 14);
      d = Math.min(d, Math.hypot(bdx, bdy));
      const bxd = Math.max(Math.abs(x - L.box.x) - 100, 0), byd = Math.max(Math.abs(y - L.box.y) - 64, 0);
      d = Math.min(d, Math.hypot(bxd, byd) + 10);
      dPlay[j * nx + i] = d;
    }

    const Tb = blurGrid(world.T, nx, ny, 1);
    const Tbig = blurGrid(world.T, nx, ny, 6);

    // ---- 粗いグリッド（2px間隔）で地面の場を作る ----
    const S = 2;
    const gx0 = -PAD, gy0 = -PAD;
    const gw = Math.ceil((W + 2 * PAD) / S) + 2, gh = Math.ceil((H + 2 * PAD) / S) + 2;
    const fShade = new Float32Array(gw * gh);
    const fGrass = new Float32Array(gw * gh);
    const fMat = new Uint8Array(gw * gh);       // 0 土, 1 花壇の土, 2 池の粘土, 3 溝の砂
    const fVar = new Float32Array(gw * gh);
    const fDeep = new Float32Array(gw * gh);
    const fPond = new Float32Array(gw * gh);

    const Lx = -0.45, Ly = -0.6, Lz = 0.66;
    const Ln = Math.hypot(Lx, Ly, Lz);
    const lx = Lx / Ln, ly = Ly / Ln, lz = Lz / Ln;
    const hAt = (x, y) => {
      if (x < 0 || y < 0 || x > W || y > H) {
        const cx = Math.max(0, Math.min(W - 1, x)), cy = Math.max(0, Math.min(H - 1, y));
        return bicubic(Tb, nx, ny, cell, cx, cy);
      }
      return bicubic(Tb, nx, ny, cell, x, y);
    };
    const sampleGrid = (A, x, y) => {
      const fx = Math.max(0, Math.min(nx - 1.001, x / cell - 0.5)), fy = Math.max(0, Math.min(ny - 1.001, y / cell - 0.5));
      const i = Math.floor(fx), j = Math.floor(fy), tx = fx - i, ty = fy - j;
      const k = j * nx + i;
      const i1 = Math.min(nx - 1, i + 1), j1 = Math.min(ny - 1, j + 1);
      return (A[k] * (1 - tx) + A[j * nx + i1] * tx) * (1 - ty) + (A[j1 * nx + i] * (1 - tx) + A[j1 * nx + i1] * tx) * ty;
    };

    for (let gj = 0; gj < gh; gj++) {
      const y = gy0 + gj * S;
      for (let gi = 0; gi < gw; gi++) {
        const x = gx0 + gi * S;
        const k = gj * gw + gi;
        const h = hAt(x, y);
        const hx = hAt(x + 2, y) - hAt(x - 2, y), hy = hAt(x, y + 2) - hAt(x, y - 2);
        const E = 0.6;
        let nxv = -hx / 4 * E, nyv = -hy / 4 * E, nzv = 1;
        const nl = Math.hypot(nxv, nyv, nzv);
        nxv /= nl; nyv /= nl; nzv /= nl;
        const dot = nxv * lx + nyv * ly + nzv * lz;
        let shade = Math.max(0.8, Math.min(1.14, 1 + 0.9 * (dot - lz)));
        const big = (x >= 0 && y >= 0 && x <= W && y <= H) ? sampleGrid(Tbig, x, y) : h;
        const cav = Math.max(0, big - h);
        shade *= 1 - Math.min(0.12, cav * 0.009);
        fShade[k] = shade;

        // 素材
        let mat = 0;
        const inYard = x >= 0 && x <= W && y >= L.fenceY && y <= H;
        if (inYard) {
          const ci = Math.min(nx - 1, Math.max(0, Math.floor(x / cell))), cj = Math.min(ny - 1, Math.max(0, Math.floor(y / cell)));
          const r = world.region[cj * nx + ci];
          if (r === 2) mat = 1;
        }
        const b = L.bed;
        if (x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1) mat = 1;
        fMat[k] = mat;

        // 芝生
        let grass = 0;
        const dp = inYard ? sampleGrid(dPlay, x, y) : 200;
        const dEdge = inYard ? Math.min(x, W - x, H - y) : -50;
        const n1 = fbm(x / 70, y / 70, 3, 11);
        grass = smooth(80, 20, dEdge + (n1 - 0.5) * 90);
        const patch = smooth(0.58, 0.68, fbm(x / 260, y / 260, 3, 5));
        grass = Math.max(grass, patch);
        grass *= smooth(18, 58, dp + (n1 - 0.5) * 40);
        if (mat === 1 || mat === 2) grass = 0;
        if (!inYard && y > L.fenceY) grass = 1;
        fGrass[k] = grass;
        fVar[k] = fbm(x / 45, y / 45, 4, 21);
        fDeep[k] = smooth(1.0, 6.0, cav);
        const pdd = Math.hypot((x - L.pond.x) / 1.15, y - L.pond.y) - L.pond.r;
        fPond[k] = smooth(8, -26, pdd);
      }
    }

    const samp = (A, x, y) => {
      const fx = (x - gx0) / S, fy = (y - gy0) / S;
      const i = Math.max(0, Math.min(gw - 2, Math.floor(fx))), j = Math.max(0, Math.min(gh - 2, Math.floor(fy)));
      const tx = Math.min(1, Math.max(0, fx - i)), ty = Math.min(1, Math.max(0, fy - j));
      const k = j * gw + i;
      return (A[k] * (1 - tx) + A[k + 1] * tx) * (1 - ty) + (A[k + gw] * (1 - tx) + A[k + gw + 1] * tx) * ty;
    };

    // ---- ピクセルごとの色 ----
    const img = ctx.createImageData(TW, TH);
    const px = img.data;
    const inv = 1 / ts;
    for (let ty = 0; ty < TH; ty++) {
      const y = gy0 + (ty + 0.5) * inv;
      for (let tx = 0; tx < TW; tx++) {
        const x = gx0 + (tx + 0.5) * inv;
        const fx = (x - gx0) / S, fy = (y - gy0) / S;
        const gi = Math.min(gw - 1, Math.round(fx)), gj = Math.min(gh - 1, Math.round(fy));
        const mat = fMat[gj * gw + gi];
        const shade = samp(fShade, x, y);
        const grass = samp(fGrass, x, y);
        const v = samp(fVar, x, y) - 0.5;
        const deep = samp(fDeep, x, y);
        const hsh = hash2(tx, ty, 99);
        const hsh2 = hash2(tx >> 1, ty >> 1, 7);
        let r, g, b;
        if (mat === 1) {
          // 花壇の土（乾いた黒土）
          r = 132 + v * 30; g = 108 + v * 24; b = 86 + v * 20;
          const clump = vnoise(x / 3.2, y / 3.2, 4) - 0.5;
          r += clump * 30; g += clump * 26; b += clump * 22;
        } else {
          // 真砂土
          r = 200 + v * 34; g = 174 + v * 30; b = 136 + v * 26;
          // 溝の底：しまった砂
          const ch = deep * 0.85;
          r += (178 - r) * ch; g += (158 - g) * ch; b += (128 - b) * ch;
          // 池の底：ねんど
          const pw = samp(fPond, x, y);
          r += (186 - r) * pw; g += (166 - g) * pw; b += (134 - b) * pw;
          const coarse = vnoise(x / 2.2, y / 2.2, 8) - 0.5;
          r += coarse * 16; g += coarse * 14; b += coarse * 12;
        }
        // 粒
        if (hsh < 0.03) { const d = 0.82 + hsh2 * 0.12; r *= d; g *= d; b *= d; }
        else if (hsh > 0.95) { r += 22; g += 20; b += 16; }
        const gr = (hsh - 0.5) * 7;
        r += gr; g += gr; b += gr;
        // 芝生の下地
        if (grass > 0.01) {
          const gv = fbm(x / 9, y / 9, 2, 33) - 0.5;
          const gr2 = 74 + v * 30 + gv * 30, gg = 112 + v * 34 + gv * 34, gb = 44 + v * 16 + gv * 12;
          const a = Math.min(1, grass * 1.2);
          r = r * (1 - a) + gr2 * a; g = g * (1 - a) + gg * a; b = b * (1 - a) + gb * a;
        }
        r *= shade; g *= shade; b *= shade;
        const o = (ty * TW + tx) * 4;
        px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);

    // 以降はワールド座標で描く
    ctx.setTransform(ts, 0, 0, ts, PAD * ts, PAD * ts);
    const R = rng(12345);

    // ---- 花壇のひび（乾いた土） ----
    {
      const b = L.bed;
      ctx.lineCap = 'round';
      for (let n = 0; n < 70; n++) {
        let x = b.x0 + 10 + R() * (b.x1 - b.x0 - 20), y = b.y0 + 8 + R() * (b.y1 - b.y0 - 16);
        const nr = nearest(world.flowerLoop, x, y);
        if (nr.d < 16) continue;
        ctx.strokeStyle = 'rgba(60,40,28,' + (0.25 + R() * 0.3) + ')';
        ctx.lineWidth = 0.6 + R() * 0.9;
        ctx.beginPath(); ctx.moveTo(x, y);
        let a = R() * Math.PI * 2;
        for (let s = 0; s < 4; s++) { a += (R() - 0.5) * 1.6; x += Math.cos(a) * (5 + R() * 9); y += Math.sin(a) * (5 + R() * 9); ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }

    // ---- 小石 ----
    const pebble = (x, y, r, col) => {
      ctx.fillStyle = 'rgba(40,30,20,0.28)';
      ctx.beginPath(); ctx.ellipse(x + r * 0.35, y + r * 0.35, r * 1.05, r * 0.8, 0.3, 0, Math.PI * 2); ctx.fill();
      const gg = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1);
      gg.addColorStop(0, 'rgb(' + Math.min(255, col[0] + 50) + ',' + Math.min(255, col[1] + 48) + ',' + Math.min(255, col[2] + 44) + ')');
      gg.addColorStop(0.6, 'rgb(' + col[0] + ',' + col[1] + ',' + col[2] + ')');
      gg.addColorStop(1, 'rgb(' + (col[0] * 0.6 | 0) + ',' + (col[1] * 0.6 | 0) + ',' + (col[2] * 0.6 | 0) + ')');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.78, R() * 3, 0, Math.PI * 2); ctx.fill();
    };
    for (let n = 0; n < 420; n++) {
      const x = R() * W, y = L.fenceY + 10 + R() * (H - L.fenceY - 10);
      const gx = samp(fGrass, x, y);
      if (gx > 0.4) continue;
      const fx = (x - gx0) / S, fy = (y - gy0) / S;
      if (fMat[Math.round(fy) * gw + Math.round(fx)] === 1) continue;
      const r = 1.2 + Math.pow(R(), 3) * 5;
      const c = R();
      const col = c < 0.4 ? [150, 140, 128] : c < 0.7 ? [170, 150, 120] : c < 0.9 ? [120, 112, 104] : [196, 186, 170];
      pebble(x, y, r, col);
    }

    // ---- 芝生の葉 ----
    const greens = ['#4f7f2e', '#5e9136', '#6fa03e', '#82ad4a', '#3f6e27', '#90b85a', '#567f33'];
    ctx.lineCap = 'round';
    const area = (W + 2 * PAD) * (H + 2 * PAD);
    const nBlades = Math.min(70000, area / 14);
    for (let n = 0; n < nBlades; n++) {
      const x = -PAD + R() * (W + 2 * PAD), y = L.fenceY - 6 + R() * (H + PAD - L.fenceY + 6);
      const gw2 = samp(fGrass, x, y);
      if (gw2 < 0.2 || R() > gw2) continue;
      const len = 4 + R() * 8;
      const a = -Math.PI / 2 + (R() - 0.5) * 1.3;
      ctx.strokeStyle = greens[(R() * greens.length) | 0];
      ctx.lineWidth = 0.9 + R() * 1.1;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5 + (R() - 0.5) * 3, y + Math.sin(a) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len * K);
      ctx.stroke();
    }
    // クローバー
    for (let n = 0; n < 60; n++) {
      const x = R() * W, y = L.fenceY + R() * (H - L.fenceY);
      if (samp(fGrass, x, y) < 0.8) continue;
      for (let l = 0; l < 3; l++) {
        const a = l * 2.1 + R();
        ctx.fillStyle = 'rgba(70,130,50,0.9)';
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 2.4, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    // ---- 排水桝（グレーチング） ----
    {
      const d = L.drain, s = d.s;
      ctx.fillStyle = '#9d9a92';
      ctx.fillRect(d.x - s / 2 - 8, d.y - s / 2 - 8, s + 16, s + 16);
      ctx.fillStyle = '#b8b5ac';
      ctx.fillRect(d.x - s / 2 - 8, d.y - s / 2 - 8, s + 16, 4);
      ctx.fillStyle = '#26231f';
      ctx.fillRect(d.x - s / 2, d.y - s / 2, s, s);
      const gg = ctx.createLinearGradient(0, d.y - s / 2, 0, d.y + s / 2);
      gg.addColorStop(0, '#0e0d0b'); gg.addColorStop(1, '#2a2722');
      ctx.fillStyle = gg; ctx.fillRect(d.x - s / 2 + 3, d.y - s / 2 + 3, s - 6, s - 6);
      for (let i = 0; i < 12; i++) {
        const xx = d.x - s / 2 + 4 + i * (s - 8) / 11;
        ctx.fillStyle = '#7d7b76';
        ctx.fillRect(xx - 1.6, d.y - s / 2 + 2, 3.2, s - 4);
        ctx.fillStyle = '#b4b2ab';
        ctx.fillRect(xx - 1.6, d.y - s / 2 + 2, 1.2, s - 4);
      }
      ctx.fillStyle = '#8a8882';
      ctx.fillRect(d.x - s / 2, d.y - 2, s, 4);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(d.x - s / 2 - 8, d.y - s / 2 - 8, s + 16, s + 16);
    }

    // ---- 立水栓の足元（コンクリートの水受け） ----
    {
      const f = L.faucet;
      ctx.fillStyle = 'rgba(0,0,0,0.2)';
      ctx.fillRect(f.x - 30, f.y - 6, 64, 44);
      ctx.fillStyle = '#a9a59c';
      ctx.fillRect(f.x - 32, f.y - 10, 64, 44);
      ctx.fillStyle = '#7b7770';
      ctx.fillRect(f.x - 26, f.y - 4, 52, 32);
      ctx.fillStyle = '#5d5a55';
      ctx.beginPath(); ctx.arc(f.x + 12, f.y + 18, 4, 0, Math.PI * 2); ctx.fill();
    }

    // ---- 塀の影 ----
    {
      const gg = ctx.createLinearGradient(0, L.fenceY, 0, L.fenceY + 40);
      gg.addColorStop(0, 'rgba(20,30,20,0.45)'); gg.addColorStop(1, 'rgba(20,30,20,0)');
      ctx.fillStyle = gg; ctx.fillRect(-PAD, L.fenceY, W + 2 * PAD, 40);
    }

    // ---- 塀（ブロック＋板張り）と向こうの木々 ----
    {
      const fy = L.fenceY;
      const blockH = 42 * K, woodH = 150 * K;
      const top = fy - blockH - woodH;
      // 向こうの木
      ctx.fillStyle = '#2f4a25';
      ctx.fillRect(-PAD, -PAD, W + 2 * PAD, top + PAD + 4);
      for (let n = 0; n < 1400; n++) {
        const x = -PAD + R() * (W + 2 * PAD), y = -PAD + R() * (top + PAD + 10);
        const r = 5 + R() * 14;
        const c = R();
        ctx.fillStyle = c < 0.3 ? 'rgba(52,84,38,0.85)' : c < 0.6 ? 'rgba(68,104,46,0.8)' : c < 0.85 ? 'rgba(88,128,58,0.75)' : 'rgba(126,160,80,0.7)';
        ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, R() * 3, 0, Math.PI * 2); ctx.fill();
      }
      // 空のすき間
      for (let n = 0; n < 26; n++) {
        const x = -PAD + R() * (W + 2 * PAD), y = -PAD + R() * (top + PAD - 20);
        ctx.fillStyle = 'rgba(215,235,250,0.55)';
        ctx.beginPath(); ctx.ellipse(x, y, 3 + R() * 6, 2 + R() * 4, R() * 3, 0, Math.PI * 2); ctx.fill();
      }
      // 板張り
      const boardH = 13, gap = 4;
      let y = top;
      let bi = 0;
      ctx.fillStyle = '#2a2a20';
      ctx.fillRect(-PAD, top, W + 2 * PAD, woodH);
      while (y < top + woodH - 2) {
        const h = Math.min(boardH, top + woodH - y);
        const base = 150 + (hash2(bi, 3, 1) - 0.5) * 26;
        const gg = ctx.createLinearGradient(0, y, 0, y + h);
        gg.addColorStop(0, 'rgb(' + (base + 30 | 0) + ',' + (base * 0.72 + 18 | 0) + ',' + (base * 0.5 + 8 | 0) + ')');
        gg.addColorStop(1, 'rgb(' + (base - 6 | 0) + ',' + (base * 0.66 | 0) + ',' + (base * 0.45 | 0) + ')');
        ctx.fillStyle = gg;
        ctx.fillRect(-PAD, y, W + 2 * PAD, h);
        // 木目
        for (let g = 0; g < 7; g++) {
          ctx.strokeStyle = 'rgba(90,55,30,' + (0.12 + R() * 0.18) + ')';
          ctx.lineWidth = 0.6 + R() * 0.8;
          const yy = y + 1.5 + R() * (h - 3);
          ctx.beginPath(); ctx.moveTo(-PAD, yy);
          for (let x = -PAD; x <= W + PAD; x += 60) ctx.lineTo(x, yy + Math.sin(x * 0.01 + g + bi) * 1.2);
          ctx.stroke();
        }
        // 板の継ぎ目とビス
        for (let x = -PAD + ((bi * 137) % 300); x < W + PAD; x += 300) {
          ctx.fillStyle = 'rgba(40,25,10,0.55)'; ctx.fillRect(x, y, 1.5, h);
          ctx.fillStyle = 'rgba(60,60,60,0.8)';
          ctx.beginPath(); ctx.arc(x + 8, y + h / 2, 1.3, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x - 8, y + h / 2, 1.3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.fillRect(-PAD, y, W + 2 * PAD, 1);
        y += h + gap; bi++;
      }
      // 笠木
      ctx.fillStyle = '#6d4a2c'; ctx.fillRect(-PAD, top - 5, W + 2 * PAD, 7);
      ctx.fillStyle = '#9b7148'; ctx.fillRect(-PAD, top - 5, W + 2 * PAD, 2);
      // ブロック塀
      const by = fy - blockH;
      ctx.fillStyle = '#b9b6ad'; ctx.fillRect(-PAD, by, W + 2 * PAD, blockH);
      const rowH = blockH / 2;
      for (let r = 0; r < 2; r++) {
        const yy = by + r * rowH;
        for (let x = -PAD + (r ? 0 : 50); x < W + PAD; x += 100) {
          const c = 178 + (hash2(x | 0, r, 5) - 0.5) * 18;
          ctx.fillStyle = 'rgb(' + (c | 0) + ',' + (c - 3 | 0) + ',' + (c - 10 | 0) + ')';
          ctx.fillRect(x + 1, yy + 1, 98, rowH - 2);
          for (let s = 0; s < 40; s++) {
            ctx.fillStyle = 'rgba(80,80,75,' + (R() * 0.25) + ')';
            ctx.fillRect(x + 2 + R() * 95, yy + 2 + R() * (rowH - 4), 1, 1);
          }
        }
      }
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(-PAD, by, W + 2 * PAD, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-PAD, fy - 2, W + 2 * PAD, 3);
    }

    return { canvas: cv, x0: -PAD, y0: -PAD, w: W + 2 * PAD, h: H + 2 * PAD };
  }

  G.Ground = { paintGround, rng };
})(window);
