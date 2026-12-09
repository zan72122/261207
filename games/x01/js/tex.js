'use strict';
// 手続き生成のテクスチャ（床・壁紙・ラグ・布・木漏れ日・雲・毛並み）
(function (G) {
  const T = G.tex = {};

  // ---- フローリング（上から見た平面図。x方向に板が走る） 400cm x 300cm ----
  T.FLOOR_PPC = 3;
  T.makeFloor = function () {
    const ppc = T.FLOOR_PPC, Wc = 400, Dc = 300;
    const w = Wc * ppc, h = Dc * ppc;
    const c = G.canvas(w, h), ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h), px = img.data;
    const r = G.rng(1234);
    const noise = G.Noise(77);
    const plankW = 14; // cm
    const rows = Math.ceil(Dc / plankW);
    const rowInfo = [];
    for (let i = 0; i < rows; i++) {
      const joints = [];
      let x = r() * 120;
      while (x < Wc) { joints.push(x); x += 70 + r() * 80; }
      // 周期を守る（最後と最初の間隔が短すぎないように）
      if (joints.length > 1 && (Wc - joints[joints.length - 1] + joints[0]) < 40) joints.pop();
      const planks = [];
      for (let j = 0; j <= joints.length; j++) {
        planks.push({
          tone: 0.94 + r() * 0.12,
          hue: (r() - 0.5) * 14,
          off: (r() * 4000) | 0,
          k1: 1 + ((r() * 3) | 0), k2: 3 + ((r() * 5) | 0), p1: r() * 6.28, p2: r() * 6.28,
          a1: 3 + r() * 6, a2: 1 + r() * 3,
        });
      }
      rowInfo.push({ joints, planks });
    }
    // 年輪の1次元プロファイル
    const prof = new Float32Array(4096);
    let acc = 0;
    for (let i = 0; i < 4096; i++) {
      acc += (r() - 0.5) * 0.6; acc *= 0.92;
      prof[i] = acc;
    }
    // 細い筋
    const streak = new Float32Array(4096);
    for (let i = 0; i < 4096; i++) streak[i] = r() < 0.06 ? 0.5 + r() * 0.5 : 0;
    const base = [198, 154, 106];
    for (let yy = 0; yy < h; yy++) {
      const dcm = yy / ppc;
      const ri = Math.floor(dcm / plankW);
      const inRow = dcm - ri * plankW;
      const row = rowInfo[Math.min(ri, rows - 1)];
      for (let xx = 0; xx < w; xx++) {
        const xcm = xx / ppc;
        let pi = 0;
        const J = row.joints;
        while (pi < J.length && xcm >= J[pi]) pi++;
        const pk = row.planks[pi === J.length ? 0 : pi] || row.planks[0];
        const wob = pk.a1 * Math.sin(xcm * 6.2832 * pk.k1 / Wc + pk.p1) + pk.a2 * Math.sin(xcm * 6.2832 * pk.k2 / Wc + pk.p2);
        const gi = ((((yy * 3 + pk.off + wob * 3) | 0) % 4096) + 4096) % 4096;
        const g = prof[gi];
        const st = streak[gi];
        const low = noise(xcm * 0.04, dcm * 0.08, 16, 256);
        let k = pk.tone * (0.95 + g * 0.24 + (low - 0.5) * 0.1) - st * 0.08;
        // 継ぎ目
        if (inRow < 0.35 || inRow > plankW - 0.2) k *= 0.66;
        else if (inRow < 0.9) k *= 1.05;
        let dj = 999;
        for (let q = 0; q < J.length; q++) { const d = Math.abs(xcm - J[q]); if (d < dj) dj = d; }
        if (dj < 0.3) k *= 0.6;
        const o = (yy * w + xx) * 4;
        px[o] = G.clamp(base[0] * k + pk.hue, 0, 255);
        px[o + 1] = G.clamp(base[1] * k + pk.hue * 0.5, 0, 255);
        px[o + 2] = G.clamp(base[2] * k, 0, 255);
        px[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  };

  // ---- 壁紙（タイル 512px = 256cm） ----
  T.WALL_PPC = 2;
  T.makeWallpaper = function () {
    const w = 512, h = 512;
    const c = G.canvas(w, h), ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h), px = img.data;
    const r = G.rng(99);
    const noise = G.Noise(5);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = noise.fbm(x / 64, y / 64, 3, 8, 8);
        const v = noise(x / 3, y / 24, 171, 22); // 縦の織り目
        const k = 1 + (r() - 0.5) * 0.035 + (n - 0.5) * 0.04 + (v - 0.5) * 0.025;
        const o = (y * w + x) * 4;
        px[o] = 238 * k; px[o + 1] = 233 * k; px[o + 2] = 224 * k; px[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  };

  // ---- 布の織り目（重ねて使う 96px） ----
  T.makeWeave = function (seed) {
    const w = 96;
    const c = G.canvas(w, w), ctx = c.getContext('2d');
    const img = ctx.createImageData(w, w), px = img.data;
    const r = G.rng(seed || 3);
    for (let y = 0; y < w; y++) {
      for (let x = 0; x < w; x++) {
        const warp = ((x >> 1) + (y >> 1)) & 1;
        let k = 128 + (warp ? 14 : -14) + (r() - 0.5) * 40;
        if (r() < 0.01) k -= 40;
        const o = (y * w + x) * 4;
        px[o] = px[o + 1] = px[o + 2] = k; px[o + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  };

  // ---- ラグ（平面図 ppc=3） ----
  // 1枚つくるのに数十ミリ秒かかるので、(1) 同じ大きさ・色ならつくり置きを使い回し、
  // (2) 新しくつくるときは数行ずつ、毎フレーム少しずつ進める。
  function* rugJob(wcm, dcm, seed, col, border, done) {
    const ppc = 3;
    const w = Math.round(wcm * ppc), h = Math.round(dcm * ppc);
    const c = G.canvas(w, h), ctx = c.getContext('2d');
    const img = ctx.createImageData(w, h), px = img.data;
    const r = G.rng(seed);
    const noise = G.Noise(seed + 1);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const xc = x / ppc, yc = y / ppc;
        const edge = Math.min(xc, yc, wcm - xc, dcm - yc);
        let cc = col;
        if (edge > 6 && edge < 11) cc = border;
        else if (edge > 14 && edge < 15.5) cc = border;
        const n = noise.fbm(x / 9, y / 9, 3);
        const loop = ((x + (y & 1)) % 3 === 0) ? 0.93 : 1.0;
        const k = (0.9 + n * 0.22) * loop * (1 + (r() - 0.5) * 0.08);
        const o = (y * w + x) * 4;
        px[o] = cc[0] * k; px[o + 1] = cc[1] * k; px[o + 2] = cc[2] * k;
        px[o + 3] = edge < 0.7 ? 0 : 255;
      }
      if ((y & 15) === 15) yield;
    }
    ctx.putImageData(img, 0, 0);
    // 房（フリンジ）は省略。縁を少し暗く
    done(c);
  }
  const rugCache = new Map();
  T.rugCacheSize = () => rugCache.size;
  T.makeRug = function (wcm, dcm, seed, col, border, cb, sync) {
    const key = [Math.round(wcm), Math.round(dcm), col.join(','), border.join(',')].join('|');
    let e = rugCache.get(key);
    if (!e) {
      e = { img: null, wait: [] };
      // 置いておくのは12枚まで（古いものから手放す。使用中のラグは自分の絵を持っている）
      if (rugCache.size >= 12) rugCache.delete(rugCache.keys().next().value);
      rugCache.set(key, e);
      const job = rugJob(wcm, dcm, seed, col, border, (img) => { e.img = img; for (const f of e.wait) f(img); e.wait.length = 0; });
      if (sync) { while (!job.next().done) { /* すぐに全部 */ } } else G.jobs.push(job);
    }
    if (e.img) { if (cb) cb(e.img); } else if (cb) e.wait.push(cb);
    return e.img;
  };

  // ---- 木漏れ日（明るい光の中に葉の影。透明部分＝影） 256px タイル ----
  T.makeDapple = function () {
    const s = 256;
    const c = G.canvas(s, s), ctx = c.getContext('2d');
    const r = G.rng(31);
    ctx.fillStyle = 'rgba(255,222,160,1)';
    ctx.fillRect(0, 0, s, s);
    ctx.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 70; i++) {
      const x = r() * s, y = r() * s, rx = 6 + r() * 16, ry = 3 + r() * 8, a = r() * Math.PI;
      for (let ox = -s; ox <= s; ox += s) for (let oy = -s; oy <= s; oy += s) {
        ctx.save(); ctx.translate(x + ox, y + oy); ctx.rotate(a);
        ctx.fillStyle = 'rgba(0,0,0,' + (0.45 + r() * 0.4).toFixed(2) + ')';
        ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    // タイルのままぼかす：3x3 に並べてからぼかし、中央を切り出す
    const big = G.canvas(s * 3, s * 3), bc = big.getContext('2d');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) bc.drawImage(c, i * s, j * s);
    const bl = G.blurCanvas(big, 2, 0.5);
    const out = G.canvas(s, s);
    out.getContext('2d').drawImage(bl, s, s, s, s, 0, 0, s, s);
    return out;
  };

  // ---- ふわっとした煙（白） ----
  T.makePuff = function (seed) {
    const s = 128;
    const c = G.canvas(s, s), ctx = c.getContext('2d');
    const r = G.rng(seed || 11);
    for (let i = 0; i < 9; i++) {
      const a = r() * Math.PI * 2, d = r() * 22;
      const x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d * 0.8;
      const rad = 22 + r() * 18;
      const g = ctx.createRadialGradient(x - rad * 0.2, y - rad * 0.25, 0, x, y, rad);
      g.addColorStop(0, 'rgba(255,255,255,0.55)');
      g.addColorStop(0.5, 'rgba(250,248,244,0.32)');
      g.addColorStop(1, 'rgba(240,236,230,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
    }
    return c;
  };

  // ---- 柔らかい丸（影・光） ----
  T.makeSoftDot = function (rgb) {
    const s = 64;
    const c = G.canvas(s, s), ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, G.rgba(rgb, 1));
    g.addColorStop(0.45, G.rgba(rgb, 0.55));
    g.addColorStop(1, G.rgba(rgb, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    return c;
  };

  // ---- 毛並みのパーツ ----
  // opts: w,h（単位）, ppu（1単位あたりのピクセル）, path(ctx) を単位座標（y下向き、中心原点）で描く,
  // colorFn(nx, ny) → [r,g,b]（ny は上が +）, len（毛の長さ・単位）, flow（毛の流れ：下向きの強さ）
  T.fur = function (o) {
    const pad = o.len * 1.6 + 0.01;
    const W = o.w + pad * 2, H = o.h + pad * 2;
    const ppu = o.ppu;
    const cw = Math.ceil(W * ppu), ch = Math.ceil(H * ppu);
    const c = G.canvas(cw, ch), ctx = c.getContext('2d');
    const r = G.rng(o.seed || 1);
    const toPx = (ux, uy) => [(ux + W / 2) * ppu, (uy + H / 2) * ppu];
    // マスク
    const m = G.canvas(cw, ch), mc = m.getContext('2d');
    mc.setTransform(ppu, 0, 0, ppu, (W / 2) * ppu, (H / 2) * ppu);
    mc.fillStyle = '#fff';
    o.path(mc);
    mc.fill();
    const md = mc.getImageData(0, 0, cw, ch).data;
    const rx = o.w / 2, ry = o.h / 2;
    const L = [-0.45, 0.55, 0.70];
    const ll = Math.hypot(L[0], L[1], L[2]); L[0] /= ll; L[1] /= ll; L[2] /= ll;
    const shadeAt = (nx, ny) => {
      const q = nx * nx + ny * ny;
      const nz = Math.sqrt(Math.max(0.0, 1 - Math.min(1, q)));
      const lam = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
      const ao = 1 - 0.25 * Math.max(0, -ny - 0.3); // 下側は少し暗い
      return (0.52 + 0.6 * lam) * ao;
    };
    const ox = o.cx || 0, oy = o.cy || 0; // 陰影の中心のずれ
    const img = ctx.createImageData(cw, ch), px = img.data;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const i = (y * cw + x) * 4;
        const a = md[i + 3];
        if (!a) continue;
        const ux = x / ppu - W / 2, uy = y / ppu - H / 2;
        const nx = (ux - ox) / rx, ny = -(uy - oy) / ry;
        const col = o.colorFn(nx, ny);
        const k = shadeAt(nx, ny) * (0.96 + r() * 0.08);
        px[i] = G.clamp(col[0] * k, 0, 255);
        px[i + 1] = G.clamp(col[1] * k, 0, 255);
        px[i + 2] = G.clamp(col[2] * k, 0, 255);
        px[i + 3] = a;
      }
    }
    ctx.putImageData(img, 0, 0);
    // 毛の線
    ctx.setTransform(ppu, 0, 0, ppu, (W / 2) * ppu, (H / 2) * ppu);
    ctx.lineCap = 'round';
    const area = o.w * o.h * 0.8 * ppu * ppu;
    const n = Math.min(14000, Math.round(area / (o.density || 7)));
    const flow = o.flow === undefined ? 0.55 : o.flow;
    const lw = Math.max(0.6 / ppu, o.len * 0.09);
    for (let i = 0; i < n; i++) {
      const ux = (r() - 0.5) * o.w, uy = (r() - 0.5) * o.h;
      const p = toPx(ux, uy);
      const ix = Math.floor(p[0]), iy = Math.floor(p[1]);
      if (ix < 0 || iy < 0 || ix >= cw || iy >= ch) continue;
      const inside = md[(iy * cw + ix) * 4 + 3] > 128;
      if (!inside) continue;
      const nx = (ux - ox) / rx, ny = -(uy - oy) / ry;
      // 外向き＋下向き
      let dx = nx * 0.7, dy = -ny * 0.5 + flow; // 画面座標（y下）
      const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const ang = Math.atan2(dy, dx) + (r() - 0.5) * 0.6;
      const len = o.len * (0.5 + r() * 0.7);
      const col = o.colorFn(nx, ny);
      const k = shadeAt(nx, ny) * (0.8 + r() * 0.4);
      ctx.strokeStyle = G.rgba(col, 0.55, k);
      ctx.lineWidth = lw * (0.7 + r() * 0.6);
      ctx.beginPath();
      ctx.moveTo(ux, uy);
      ctx.lineTo(ux + Math.cos(ang) * len, uy + Math.sin(ang) * len);
      ctx.stroke();
    }
    // 輪郭の毛（外にはみ出す）
    const edgeN = Math.round((o.w + o.h) * ppu * 1.3);
    for (let i = 0; i < edgeN; i++) {
      const a = r() * Math.PI * 2;
      // 輪郭点を探す（中心から外へ）
      let ux = 0, uy = 0, found = false;
      for (let t = 1.15; t > 0.2; t -= 0.03) {
        const qx = Math.cos(a) * rx * t + ox, qy = Math.sin(a) * ry * t + oy;
        const p = toPx(qx, qy);
        const ix = Math.floor(p[0]), iy = Math.floor(p[1]);
        if (ix >= 0 && iy >= 0 && ix < cw && iy < ch && md[(iy * cw + ix) * 4 + 3] > 128) { ux = qx; uy = qy; found = true; break; }
      }
      if (!found) continue;
      const nx = (ux - ox) / rx, ny = -(uy - oy) / ry;
      let dx = Math.cos(a), dy = Math.sin(a) + flow * 0.6;
      const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      const ang = Math.atan2(dy, dx) + (r() - 0.5) * 0.7;
      const len = o.len * (0.6 + r() * 0.9);
      const col = o.colorFn(G.clamp(nx, -1, 1), G.clamp(ny, -1, 1));
      const k = shadeAt(G.clamp(nx, -1, 1), G.clamp(ny, -1, 1)) * (0.75 + r() * 0.35);
      ctx.strokeStyle = G.rgba(col, 0.5, k);
      ctx.lineWidth = lw * (0.6 + r() * 0.5);
      ctx.beginPath();
      ctx.moveTo(ux - dx * len * 0.3, uy - dy * len * 0.3);
      ctx.lineTo(ux + Math.cos(ang) * len, uy + Math.sin(ang) * len);
      ctx.stroke();
    }
    return { img: c, w: W, h: H };
  };

  // 楕円パス
  T.ell = (rx, ry, cx, cy) => (ctx) => { ctx.beginPath(); ctx.ellipse(cx || 0, cy || 0, rx, ry, 0, 0, Math.PI * 2); };
})(window.G);
