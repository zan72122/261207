/* ひと蹴りキックボード — 事前描画する絵（木・葉・地面の質感・雲・建物など） */
'use strict';
(function () {
  const KB = window.KB;
  const M = KB.M;
  const A = (KB.A = {});

  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.ceil(w));
    c.height = Math.max(1, Math.ceil(h));
    return c;
  }
  A.makeCanvas = makeCanvas;

  // 縮小→拡大でぼかす（全ブラウザで動く）
  function blurCopy(src, factor) {
    const sw = Math.max(2, Math.round(src.width / factor));
    const sh = Math.max(2, Math.round(src.height / factor));
    const small = makeCanvas(sw, sh);
    const sg = small.getContext('2d');
    sg.imageSmoothingQuality = 'high';
    sg.drawImage(src, 0, 0, sw, sh);
    const out = makeCanvas(src.width, src.height);
    const og = out.getContext('2d');
    og.imageSmoothingQuality = 'high';
    og.drawImage(small, 0, 0, src.width, src.height);
    return out;
  }
  A.blurCopy = blurCopy;

  function scaledCopy(src, f) {
    const out = makeCanvas(src.width * f, src.height * f);
    const g = out.getContext('2d');
    g.imageSmoothingQuality = 'high';
    // 段階的に縮小（エイリアス防止）
    let cur = src;
    let cw = src.width;
    let ch = src.height;
    while (cw * 0.5 > out.width) {
      const nw = Math.ceil(cw * 0.5);
      const nh = Math.ceil(ch * 0.5);
      const tmp = makeCanvas(nw, nh);
      const tg = tmp.getContext('2d');
      tg.imageSmoothingQuality = 'high';
      tg.drawImage(cur, 0, 0, cw, ch, 0, 0, nw, nh);
      cur = tmp;
      cw = nw;
      ch = nh;
    }
    g.drawImage(cur, 0, 0, cw, ch, 0, 0, out.width, out.height);
    return out;
  }
  A.scaledCopy = scaledCopy;

  function tintCopy(src, color, amount) {
    const out = makeCanvas(src.width, src.height);
    const g = out.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = M.css(color, amount);
    g.fillRect(0, 0, out.width, out.height);
    return out;
  }
  A.tintCopy = tintCopy;

  // ------------------------------------------------------------------
  // 落ち葉
  // ------------------------------------------------------------------
  const LEAF_PX = 128;
  function leafPath(g, type, s, rnd) {
    g.beginPath();
    if (type === 'ginkgo') {
      // イチョウ：扇形、真ん中に切れ込み
      g.moveTo(0, 0.5 * s);
      g.lineTo(0.015 * s, 0.12 * s);
      g.bezierCurveTo(0.2 * s, -0.02 * s, 0.42 * s, -0.12 * s, 0.47 * s, -0.24 * s);
      g.bezierCurveTo(0.44 * s, -0.4 * s, 0.24 * s, -0.47 * s, 0.07 * s, -0.42 * s);
      g.lineTo(0, -0.3 * s);
      g.lineTo(-0.07 * s, -0.42 * s);
      g.bezierCurveTo(-0.24 * s, -0.47 * s, -0.44 * s, -0.4 * s, -0.47 * s, -0.24 * s);
      g.bezierCurveTo(-0.42 * s, -0.12 * s, -0.2 * s, -0.02 * s, -0.015 * s, 0.12 * s);
      g.closePath();
    } else if (type === 'maple') {
      // イロハモミジ：7つの切れ込んだ裂片
      const lobes = [-112, -76, -38, 0, 38, 76, 112];
      const lens = [0.32, 0.43, 0.5, 0.52, 0.5, 0.43, 0.32];
      const cx = 0;
      const cy = 0.12 * s;
      const pt = (deg, r) => {
        const a = (deg * Math.PI) / 180;
        return [cx + Math.sin(a) * r * s, cy - Math.cos(a) * r * s];
      };
      let p = pt(lobes[0] - 30, 0.1);
      g.moveTo(p[0], p[1]);
      for (let i = 0; i < lobes.length; i++) {
        const a = lobes[i];
        const L = lens[i] * (0.95 + rnd() * 0.1);
        const l1 = pt(a - 9, L * 0.45);
        const tip = pt(a, L);
        const r1 = pt(a + 9, L * 0.45);
        // 鋸歯
        const sL = pt(a - 6, L * 0.75);
        const sR = pt(a + 6, L * 0.75);
        g.quadraticCurveTo(l1[0], l1[1], sL[0], sL[1]);
        g.lineTo(tip[0], tip[1]);
        g.lineTo(sR[0], sR[1]);
        g.quadraticCurveTo(r1[0], r1[1], ...(i < lobes.length - 1 ? pt((a + lobes[i + 1]) / 2, 0.15) : pt(a + 30, 0.1)));
      }
      g.lineTo(cx, cy);
      g.closePath();
    } else {
      // ケヤキ・サクラ：楕円で先がとがる、縁にギザギザ
      const n = 18;
      const w = type === 'cherry' ? 0.27 : 0.22;
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const y = M.lerp(0.42, -0.5, t);
        const shape = Math.sin(Math.PI * Math.pow(t, 0.8));
        const serr = i % 2 === 0 ? 1 : 0.88;
        pts.push([w * shape * serr * s, y * s]);
      }
      g.moveTo(0, 0.5 * s);
      g.lineTo(0, 0.42 * s);
      for (let i = 0; i <= n; i++) g.lineTo(pts[i][0], pts[i][1]);
      for (let i = n; i >= 0; i--) g.lineTo(-pts[i][0], pts[i][1]);
      g.closePath();
    }
  }

  function makeLeaf(type, c1, c2, seed) {
    const rnd = M.rng(seed);
    const cv = makeCanvas(LEAF_PX, LEAF_PX);
    const g = cv.getContext('2d');
    const s = LEAF_PX * 0.92;
    g.translate(LEAF_PX / 2, LEAF_PX / 2);
    leafPath(g, type, s, rnd);
    const gr = g.createLinearGradient(-s * 0.4, -s * 0.4, s * 0.4, s * 0.4);
    gr.addColorStop(0, M.css(M.shade(c1, 1.12)));
    gr.addColorStop(0.55, M.css(c1));
    gr.addColorStop(1, M.css(c2));
    g.fillStyle = gr;
    g.fill();
    g.save();
    g.clip();
    // 色むら
    for (let i = 0; i < 14; i++) {
      const x = (rnd() - 0.5) * s * 0.8;
      const y = (rnd() - 0.5) * s * 0.8;
      const r = s * (0.05 + rnd() * 0.15);
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      const col = rnd() < 0.5 ? M.shade(c2, 0.85) : M.shade(c1, 1.15);
      rg.addColorStop(0, M.css(col, 0.35));
      rg.addColorStop(1, M.css(col, 0));
      g.fillStyle = rg;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 葉脈
    g.strokeStyle = M.css(M.shade(c2, 0.75), 0.45);
    g.lineWidth = s * 0.012;
    g.beginPath();
    if (type === 'ginkgo') {
      for (let i = -6; i <= 6; i++) {
        const a = (i / 6) * 1.15;
        g.moveTo(0, 0.12 * s);
        g.lineTo(Math.sin(a) * 0.5 * s, 0.12 * s - Math.cos(a) * 0.55 * s);
      }
    } else if (type === 'maple') {
      for (const a of [-112, -76, -38, 0, 38, 76, 112]) {
        const r = (a * Math.PI) / 180;
        g.moveTo(0, 0.12 * s);
        g.lineTo(Math.sin(r) * 0.45 * s, 0.12 * s - Math.cos(r) * 0.45 * s);
      }
    } else {
      g.moveTo(0, 0.45 * s);
      g.lineTo(0, -0.45 * s);
      for (let i = 0; i < 7; i++) {
        const y = M.lerp(0.3, -0.35, i / 6) * s;
        g.moveTo(0, y);
        g.lineTo(0.17 * s, y - 0.1 * s);
        g.moveTo(0, y);
        g.lineTo(-0.17 * s, y - 0.1 * s);
      }
    }
    g.stroke();
    g.restore();
    // 葉柄
    g.strokeStyle = M.css(M.shade(c2, 0.7));
    g.lineWidth = s * 0.02;
    g.beginPath();
    g.moveTo(0, 0.12 * s);
    g.lineTo(0, 0.5 * s);
    g.stroke();
    // 裏面用（少し白っぽく暗い）
    const back = makeCanvas(LEAF_PX, LEAF_PX);
    const bg = back.getContext('2d');
    bg.drawImage(cv, 0, 0);
    bg.globalCompositeOperation = 'source-atop';
    bg.fillStyle = 'rgba(120,100,70,0.28)';
    bg.fillRect(0, 0, LEAF_PX, LEAF_PX);
    return { img: cv, back, blur: blurCopy(cv, 7), blurBack: blurCopy(back, 7), type };
  }

  // ------------------------------------------------------------------
  // 木
  // ------------------------------------------------------------------
  const TREE_RES = 0.6; // 1単位あたりのピクセル
  const PAL = {
    ginkgo: { leaf: ['#8a5a08', '#c98e10', '#e9b51c', '#f7cf3a', '#ffe680', '#fff3b8'], trunk: '#5b4a3c', bark: '#3e3229' },
    maple: { leaf: ['#5a1208', '#8e1f10', '#c23a1a', '#e2602a', '#f58a3a', '#ffc070'], trunk: '#4f4238', bark: '#362c25' },
    zelkova: { leaf: ['#5a2e12', '#8a4a1e', '#b96a2c', '#d88b3c', '#ecae5a', '#f8d08a'], trunk: '#7c7268', bark: '#5c544c' },
    cherry: { leaf: ['#4a1a10', '#7a2a18', '#a8452a', '#cc6a32', '#e49448', '#f4c070'], trunk: '#4a3530', bark: '#2f2220' },
    camphor: { leaf: ['#16240f', '#22381a', '#345226', '#4b6c32', '#6d8c44', '#a4b868'], trunk: '#5a4c40', bark: '#3c322a' },
    pine: { leaf: ['#0f1c12', '#18291a', '#243c25', '#355234', '#4d6b45', '#7f9a68'], trunk: '#5c4636', bark: '#3a2b22' },
  };
  A.PAL = PAL;

  function makeTree(type, seed, heightU) {
    const rnd = M.rng(seed);
    const pal = PAL[type];
    const R = TREE_RES;
    let crownW;
    let crownH;
    let trunkH;
    if (type === 'ginkgo') {
      crownW = heightU * 0.52;
      crownH = heightU * 0.78;
      trunkH = heightU * 0.3;
    } else if (type === 'maple') {
      crownW = heightU * 0.95;
      crownH = heightU * 0.62;
      trunkH = heightU * 0.32;
    } else if (type === 'zelkova') {
      crownW = heightU * 0.9;
      crownH = heightU * 0.66;
      trunkH = heightU * 0.34;
    } else if (type === 'cherry') {
      crownW = heightU * 1.05;
      crownH = heightU * 0.55;
      trunkH = heightU * 0.3;
    } else if (type === 'pine') {
      crownW = heightU * 0.8;
      crownH = heightU * 0.7;
      trunkH = heightU * 0.35;
    } else {
      crownW = heightU * 0.95;
      crownH = heightU * 0.68;
      trunkH = heightU * 0.3;
    }
    const clumpR = (type === 'pine' ? 0.17 : 0.15) * Math.min(crownW, crownH * 1.2);
    const pad = clumpR * 1.45 + 24;
    const wU = crownW * 1.25 + pad * 2;
    const hU = heightU + pad * 2;
    const cv = makeCanvas(wU * R, hU * R);
    const g = cv.getContext('2d');
    g.scale(R, R);
    const bx = wU / 2;
    const by = hU - pad;
    const ccx = bx + (rnd() - 0.5) * crownW * 0.08;
    const ccy = by - heightU + crownH * 0.5;

    // --- 幹と枝 ---
    const tips = [];
    const branches = [];
    function branch(x, y, ang, len, w, depth) {
      const bend = (rnd() - 0.5) * 0.4;
      const x2 = x + Math.sin(ang) * len;
      const y2 = y - Math.cos(ang) * len;
      const mx = (x + x2) / 2 + Math.cos(ang) * len * bend * 0.3;
      const my = (y + y2) / 2 + Math.sin(ang) * len * bend * 0.3;
      branches.push({ x, y, mx, my, x2, y2, w, w2: w * 0.66 });
      if (depth <= 0 || len < 30) {
        tips.push([x2, y2]);
        return;
      }
      let n = 2 + (rnd() < 0.4 ? 1 : 0);
      if (type === 'ginkgo') n = 2;
      for (let i = 0; i < n; i++) {
        let spread;
        if (type === 'ginkgo') spread = (i === 0 ? -1 : 1) * (0.25 + rnd() * 0.25);
        else if (type === 'pine') spread = (i - (n - 1) / 2) * (0.9 + rnd() * 0.4);
        else spread = (i - (n - 1) / 2) * (0.55 + rnd() * 0.35) + (rnd() - 0.5) * 0.2;
        let na = ang + spread;
        // 上向きに戻す
        if (type !== 'pine') na = na * 0.85;
        const nl = len * (0.62 + rnd() * 0.18);
        branch(x2, y2, na, nl, w * 0.66, depth - 1);
      }
      if (type === 'ginkgo' && depth > 1) branch(x2, y2, ang * 0.5 + (rnd() - 0.5) * 0.1, len * 0.8, w * 0.75, depth - 1);
    }
    const trunkW = heightU * 0.045;
    const lean = (rnd() - 0.5) * 0.08;
    branch(bx, by, lean, trunkH, trunkW, type === 'ginkgo' ? 4 : 5);

    // 枝先（葉の塊を置く場所）を樹冠の楕円内に収める
    const clumps = [];
    while (tips.length > 46) tips.splice((rnd() * tips.length) | 0, 1);
    for (const t of tips) {
      const dx = (t[0] - ccx) / (crownW * 0.5);
      const dy = (t[1] - ccy) / (crownH * 0.5);
      const d = Math.hypot(dx, dy);
      let x = t[0];
      let y = t[1];
      if (d > 0.92) {
        x = ccx + (dx / d) * 0.92 * crownW * 0.5;
        y = ccy + (dy / d) * 0.92 * crownH * 0.5;
      }
      clumps.push([x, y]);
    }
    // 樹冠を埋める追加の塊
    const extra = type === 'cherry' ? 24 : 34;
    for (let i = 0; i < extra; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * 0.85;
      let x = ccx + Math.cos(a) * r * crownW * 0.5;
      let y = ccy + Math.sin(a) * r * crownH * 0.5;
      if (type === 'ginkgo') {
        // 円錐ぎみ：上ほど細い
        const ty = (y - (ccy - crownH * 0.5)) / crownH;
        x = ccx + (x - ccx) * (0.45 + 0.6 * ty);
      }
      clumps.push([x, y]);
    }

    const light = [0.62, -0.78];

    function drawBranches(alpha) {
      g.globalAlpha = alpha;
      for (const b of branches) {
        g.strokeStyle = pal.trunk;
        g.lineCap = 'round';
        g.lineWidth = (b.w + b.w2) * 0.5;
        g.beginPath();
        g.moveTo(b.x, b.y);
        g.quadraticCurveTo(b.mx, b.my, b.x2, b.y2);
        g.stroke();
      }
      g.globalAlpha = 1;
    }

    // 幹（太い部分は陰影付き）
    function drawTrunk() {
      const b = branches[0];
      const gr = g.createLinearGradient(b.x - b.w, 0, b.x + b.w, 0);
      gr.addColorStop(0, pal.bark);
      gr.addColorStop(0.55, pal.trunk);
      gr.addColorStop(0.85, M.css(M.shade(M.hex(pal.trunk), 1.35)));
      gr.addColorStop(1, pal.bark);
      g.fillStyle = gr;
      g.beginPath();
      g.moveTo(b.x - b.w * 0.75, b.y + 4);
      g.quadraticCurveTo(b.mx - b.w * 0.55, b.my, b.x2 - b.w2 * 0.5, b.y2);
      g.lineTo(b.x2 + b.w2 * 0.5, b.y2);
      g.quadraticCurveTo(b.mx + b.w * 0.55, b.my, b.x + b.w * 0.75, b.y + 4);
      g.closePath();
      g.fill();
      // 樹皮の筋
      g.strokeStyle = M.css(M.hex(pal.bark), 0.5);
      g.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const t = rnd();
        const x0 = M.lerp(b.x - b.w * 0.6, b.x + b.w * 0.6, t);
        g.beginPath();
        g.moveTo(x0, b.y);
        g.lineTo(x0 + (b.x2 - b.x) * 0.9 + (rnd() - 0.5) * 6, b.y - (b.y - b.y2) * (0.5 + rnd() * 0.5));
        g.stroke();
      }
      // 根元の張り出し
      g.fillStyle = pal.trunk;
      g.beginPath();
      g.moveTo(b.x - b.w * 1.15, b.y + 3);
      g.quadraticCurveTo(b.x - b.w * 0.7, b.y - b.w * 0.2, b.x - b.w * 0.6, b.y - b.w * 0.9);
      g.lineTo(b.x + b.w * 0.6, b.y - b.w * 0.9);
      g.quadraticCurveTo(b.x + b.w * 0.7, b.y - b.w * 0.2, b.x + b.w * 1.15, b.y + 3);
      g.closePath();
      g.fill();
    }

    // 葉の塊を明るさ別に一括描画
    const levels = pal.leaf.length;
    function paintClumps(layer) {
      const paths = [];
      for (let i = 0; i < levels; i++) paths.push(new Path2D());
      const dabR = type === 'pine' ? 7 : type === 'ginkgo' ? 7.5 : 8;
      for (const c of clumps) {
        const cr = clumpR * (0.75 + rnd() * 0.5);
        const n = layer === 0 ? 55 : 105;
        for (let i = 0; i < n; i++) {
          const a = rnd() * Math.PI * 2;
          const rr = Math.sqrt(rnd()) * cr;
          let x = c[0] + Math.cos(a) * rr;
          let y = c[1] + Math.sin(a) * rr * (type === 'pine' ? 0.55 : 0.9);
          if (layer === 0) {
            x -= cr * 0.15;
            y += cr * 0.1;
          }
          // 光の当たり具合：塊の中の位置＋樹冠全体での位置
          const nx = (x - c[0]) / cr;
          const ny = (y - c[1]) / cr;
          const gx = (x - ccx) / (crownW * 0.5);
          const gy = (y - ccy) / (crownH * 0.5);
          let l = 0.5 + 0.32 * (nx * light[0] + ny * light[1]) + 0.25 * (gx * light[0] + gy * light[1]);
          if (layer === 0) l -= 0.32;
          l += (rnd() - 0.5) * 0.25;
          const li = M.clamp(Math.round(l * (levels - 1)), 0, levels - 1);
          const r = dabR * (0.6 + rnd() * 0.8);
          const rot = rnd() * Math.PI;
          paths[li].moveTo(x + Math.cos(rot) * r, y + Math.sin(rot) * r);
          paths[li].ellipse(x, y, r, r * 0.55, rot, 0, Math.PI * 2);
        }
      }
      for (let i = 0; i < levels; i++) {
        g.fillStyle = pal.leaf[i];
        g.fill(paths[i]);
      }
    }

    // 奥の葉（暗い）→ 枝 → 手前の葉（明るい）
    // 樹冠の下地（隙間を少し残して塗る）
    g.save();
    for (const c of clumps) {
      g.fillStyle = M.css(M.shade(M.hex(pal.leaf[1]), 0.9), 0.85);
      g.beginPath();
      g.ellipse(c[0] - clumpR * 0.1, c[1] + clumpR * 0.1, clumpR * 0.62, clumpR * 0.5 * (type === 'pine' ? 0.6 : 1), 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    paintClumps(0);
    drawBranches(0.9);
    drawTrunk();
    paintClumps(1);

    // 逆光の縁の輝き（右上）
    g.globalCompositeOperation = 'source-atop';
    const glow = g.createRadialGradient(ccx + crownW * 0.45, ccy - crownH * 0.5, 0, ccx + crownW * 0.45, ccy - crownH * 0.5, crownW * 0.9);
    const lc = M.hex(pal.leaf[5]);
    glow.addColorStop(0, M.css(lc, type === 'camphor' || type === 'pine' ? 0.18 : 0.38));
    glow.addColorStop(1, M.css(lc, 0));
    g.fillStyle = glow;
    g.fillRect(0, 0, wU, hU);
    // 下の方は少し影
    const sh = g.createLinearGradient(0, by - heightU, 0, by);
    sh.addColorStop(0, 'rgba(0,0,0,0)');
    sh.addColorStop(0.7, 'rgba(20,15,10,0.05)');
    sh.addColorStop(1, 'rgba(20,15,10,0.25)');
    g.fillStyle = sh;
    g.fillRect(0, 0, wU, hU);
    g.globalCompositeOperation = 'source-over';

    return {
      img: cv,
      w: wU,
      h: hU,
      ax: bx,
      ay: by,
      crownW,
      crownH,
      crownCx: ccx - bx,
      crownCy: ccy - by,
      type,
      height: heightU,
    };
  }

  // 柳（池のほとり）：枝垂れの幕
  function makeWillow(seed, heightU) {
    const rnd = M.rng(seed);
    const R = TREE_RES;
    const crownW = heightU * 0.95;
    const pad = 60;
    const wU = crownW * 1.35 + pad * 2;
    const hU = heightU + pad * 2;
    const cv = makeCanvas(wU * R, hU * R);
    const g = cv.getContext('2d');
    g.scale(R, R);
    const bx = wU / 2;
    const by = hU - pad;
    const topY = by - heightU;
    const domeCy = topY + heightU * 0.22;
    // 幹と太い枝
    g.strokeStyle = '#4a3c30';
    g.lineCap = 'round';
    g.lineWidth = heightU * 0.05;
    g.beginPath();
    g.moveTo(bx, by);
    g.quadraticCurveTo(bx - 25, by - heightU * 0.3, bx + 5, by - heightU * 0.58);
    g.stroke();
    g.lineWidth = heightU * 0.022;
    for (let i = 0; i < 6; i++) {
      const a = -1.1 + (i / 5) * 2.2;
      g.beginPath();
      g.moveTo(bx + 5, by - heightU * 0.58);
      g.quadraticCurveTo(bx + Math.sin(a) * crownW * 0.25, domeCy - 40, bx + Math.sin(a) * crownW * 0.42, domeCy + Math.abs(a) * 60);
      g.stroke();
    }
    const cols = ['#4e5a24', '#66742c', '#7f8c36', '#9aa244', '#b8ba58', '#d6d27a'];
    // 奥の幕 → 手前の幕
    for (let pass = 0; pass < 3; pass++) {
      const n = pass === 0 ? 260 : 330;
      for (let i = 0; i < n; i++) {
        const u = rnd() * 2 - 1;
        const sx = bx + u * crownW * 0.5;
        const sy = domeCy - Math.sqrt(Math.max(0, 1 - u * u)) * heightU * 0.2 + rnd() * 30;
        const len = heightU * (0.35 + rnd() * 0.4) * (1 - Math.abs(u) * 0.35);
        const lit = M.clamp(0.25 + u * 0.35 + pass * 0.25 + (rnd() - 0.5) * 0.35, 0, 0.999);
        g.strokeStyle = cols[(lit * cols.length) | 0];
        g.lineWidth = 2 + rnd() * 2.5;
        g.globalAlpha = pass === 0 ? 0.6 : 0.75;
        const sway = (rnd() - 0.5) * 24 - u * 18;
        g.beginPath();
        g.moveTo(sx, sy);
        g.bezierCurveTo(sx + u * 30, sy + len * 0.25, sx + sway, sy + len * 0.7, sx + sway * 1.2, Math.min(by - 20, sy + len));
        g.stroke();
      }
    }
    g.globalAlpha = 1;
    return { img: cv, w: wU, h: hU, ax: bx, ay: by, crownW, crownH: heightU * 0.8, crownCx: 0, crownCy: -heightU * 0.55, type: 'willow', height: heightU };
  }

  // ------------------------------------------------------------------
  // 地面の質感（芝・道）
  // ------------------------------------------------------------------
  function makeGrassTex() {
    const N = 256;
    const cv = makeCanvas(N, N);
    const g = cv.getContext('2d');
    const rnd = M.rng(77);
    g.fillStyle = '#8d9449';
    g.fillRect(0, 0, N, N);
    const cols = ['#6f7a34', '#7d8838', '#9aa052', '#a9a65a', '#b7a85c', '#5f6a2c', '#c2b062', '#86803e'];
    for (let i = 0; i < 5200; i++) {
      g.fillStyle = cols[(rnd() * cols.length) | 0];
      g.globalAlpha = 0.35 + rnd() * 0.5;
      const x = rnd() * N;
      const y = rnd() * N;
      g.fillRect(x, y, 1 + rnd() * 2.5, 1 + rnd() * 1.2);
    }
    // 小さな落ち葉
    const lc = ['#e9b51c', '#d06a2a', '#b84a20', '#c98e10'];
    for (let i = 0; i < 70; i++) {
      g.fillStyle = lc[(rnd() * lc.length) | 0];
      g.globalAlpha = 0.65;
      g.beginPath();
      g.ellipse(rnd() * N, rnd() * N, 2 + rnd() * 2, 1 + rnd(), rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    return cv;
  }

  function makePathTex() {
    const N = 256;
    const cv = makeCanvas(N, N);
    const g = cv.getContext('2d');
    const rnd = M.rng(91);
    g.fillStyle = '#b48b72';
    g.fillRect(0, 0, N, N);
    for (let i = 0; i < 4000; i++) {
      const c = rnd() < 0.5 ? '#9c7562' : '#c9a189';
      g.fillStyle = c;
      g.globalAlpha = 0.25 + rnd() * 0.3;
      g.fillRect(rnd() * N, rnd() * N, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    g.globalAlpha = 1;
    return cv;
  }

  // 落ち葉のじゅうたん（地面に貼る）
  function makeCarpet(colors, seed) {
    const W = 512;
    const H = 256;
    const cv = makeCanvas(W, H);
    const g = cv.getContext('2d');
    const rnd = M.rng(seed);
    for (let i = 0; i < 1600; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.pow(rnd(), 0.7);
      const x = W / 2 + Math.cos(a) * r * W * 0.48;
      const y = H / 2 + Math.sin(a) * r * H * 0.46;
      g.globalAlpha = (1 - r * 0.8) * (0.6 + rnd() * 0.4);
      g.fillStyle = colors[(rnd() * colors.length) | 0];
      g.beginPath();
      g.ellipse(x, y, 5 + rnd() * 6, 2.5 + rnd() * 3, rnd() * Math.PI, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
    return cv;
  }

  // 木漏れ日の影（穴のあいた影）
  function makeDapple(seed) {
    const W = 512;
    const H = 256;
    const cv = makeCanvas(W, H);
    const g = cv.getContext('2d');
    const rnd = M.rng(seed);
    g.fillStyle = 'rgba(30,28,45,1)';
    for (let i = 0; i < 90; i++) {
      const a = rnd() * Math.PI * 2;
      const r = Math.sqrt(rnd()) * 0.9;
      const x = W / 2 + Math.cos(a) * r * W * 0.42;
      const y = H / 2 + Math.sin(a) * r * H * 0.4;
      g.beginPath();
      g.ellipse(x, y, 20 + rnd() * 40, 12 + rnd() * 22, 0, 0, Math.PI * 2);
      g.fill();
    }
    // 光の穴
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 60; i++) {
      const x = W * (0.12 + rnd() * 0.76);
      const y = H * (0.15 + rnd() * 0.7);
      g.beginPath();
      g.ellipse(x, y, 4 + rnd() * 10, 2.5 + rnd() * 6, 0, 0, Math.PI * 2);
      g.fill();
    }
    g.globalCompositeOperation = 'source-over';
    return blurCopy(cv, 5);
  }

  function makeSoftBlob(col) {
    const N = 128;
    const cv = makeCanvas(N, N);
    const g = cv.getContext('2d');
    const gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    gr.addColorStop(0, M.css(col, 1));
    gr.addColorStop(0.5, M.css(col, 0.6));
    gr.addColorStop(1, M.css(col, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, N, N);
    return cv;
  }

  // ------------------------------------------------------------------
  // 雲
  // ------------------------------------------------------------------
  function makeCloud(seed) {
    const W = 640;
    const H = 260;
    const cv = makeCanvas(W, H);
    const g = cv.getContext('2d');
    const rnd = M.rng(seed);
    const puffs = [];
    const n = 16 + ((rnd() * 8) | 0);
    for (let i = 0; i < n; i++) {
      const t = rnd();
      const x = W * (0.15 + t * 0.7);
      const hump = Math.sin(t * Math.PI);
      const r = 30 + hump * 55 * (0.6 + rnd() * 0.6);
      const y = H * 0.72 - hump * 60 * rnd() - r * 0.3;
      puffs.push([x, y, r]);
    }
    // 影の部分
    for (const p of puffs) {
      const gr = g.createRadialGradient(p[0], p[1] + p[2] * 0.3, 0, p[0], p[1] + p[2] * 0.3, p[2]);
      gr.addColorStop(0, 'rgba(190,198,215,0.95)');
      gr.addColorStop(0.7, 'rgba(195,203,220,0.7)');
      gr.addColorStop(1, 'rgba(200,208,225,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(p[0], p[1] + p[2] * 0.3, p[2], 0, Math.PI * 2);
      g.fill();
    }
    // 明るい部分
    for (const p of puffs) {
      const gr = g.createRadialGradient(p[0] + p[2] * 0.2, p[1] - p[2] * 0.3, 0, p[0], p[1], p[2]);
      gr.addColorStop(0, 'rgba(255,253,248,1)');
      gr.addColorStop(0.6, 'rgba(250,248,245,0.8)');
      gr.addColorStop(1, 'rgba(245,245,245,0)');
      g.fillStyle = gr;
      g.beginPath();
      g.arc(p[0], p[1], p[2] * 0.92, 0, Math.PI * 2);
      g.fill();
    }
    return blurCopy(cv, 2.2);
  }

  // ------------------------------------------------------------------
  // 遠くの建物（マンション）
  // ------------------------------------------------------------------
  function makeBuilding(seed, wU, hU, base) {
    const rnd = M.rng(seed);
    const R = 0.25;
    const cv = makeCanvas(wU * R + 2, hU * R + 2);
    const g = cv.getContext('2d');
    g.scale(R, R);
    const gr = g.createLinearGradient(0, 0, wU, 0);
    gr.addColorStop(0, M.css(M.shade(base, 0.9)));
    gr.addColorStop(0.7, M.css(base));
    gr.addColorStop(1, M.css(M.shade(base, 1.08)));
    g.fillStyle = gr;
    g.fillRect(0, 0, wU, hU);
    // 屋上
    g.fillStyle = M.css(M.shade(base, 0.8));
    g.fillRect(0, 0, wU, 14);
    // ベランダの横縞と窓
    const floorH = 46 + rnd() * 10;
    for (let y = 30; y < hU - 20; y += floorH) {
      g.fillStyle = M.css(M.shade(base, 1.12), 0.9);
      g.fillRect(0, y + floorH * 0.55, wU, floorH * 0.18);
      for (let x = 18; x < wU - 30; x += 70) {
        const lit = rnd();
        g.fillStyle = lit < 0.15 ? 'rgba(250,236,200,0.8)' : 'rgba(90,105,125,0.55)';
        g.fillRect(x, y + 6, 36, floorH * 0.45);
      }
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = 'rgba(160,176,192,0.55)';
    g.fillRect(0, 0, cv.width, cv.height);
    return { img: cv, w: wU, h: hU };
  }

  // ------------------------------------------------------------------
  // すべてを準備
  // ------------------------------------------------------------------
  A.build = function () {
    const t0 = performance.now();
    const C1 = M.hex;
    A.leaves = [
      makeLeaf('ginkgo', C1('#f6c823'), C1('#d99a0e'), 1),
      makeLeaf('ginkgo', C1('#ffd84a'), C1('#e0a516'), 2),
      makeLeaf('ginkgo', C1('#eab52a'), C1('#b98612'), 3),
      makeLeaf('maple', C1('#e0442a'), C1('#a3200f'), 4),
      makeLeaf('maple', C1('#f07a2c'), C1('#c9421a'), 5),
      makeLeaf('maple', C1('#d23a1e'), C1('#7e1a0c'), 6),
      makeLeaf('zelkova', C1('#d88b3c'), C1('#9a5222'), 7),
      makeLeaf('zelkova', C1('#c8743a'), C1('#8a441c'), 8),
      makeLeaf('cherry', C1('#d4552c'), C1('#9b3a1d'), 9),
      makeLeaf('cherry', C1('#e88f3c'), C1('#b8582a'), 10),
    ];
    A.treeKinds = {};
    const specs = [
      ['ginkgo', 11, 1650],
      ['ginkgo', 12, 1450],
      ['ginkgo', 13, 1250],
      ['maple', 21, 1050],
      ['maple', 22, 1250],
      ['zelkova', 31, 1600],
      ['cherry', 41, 1050],
      ['camphor', 51, 1400],
      ['pine', 61, 1100],
    ];
    A.trees = specs.map((s) => {
      const t = makeTree(s[0], s[1], s[2]);
      t.mid = scaledCopy(t.img, 0.5);
      t.small = scaledCopy(t.mid, 0.5);
      return t;
    });
    A.willow = makeWillow(71, 1300);
    A.willow.mid = scaledCopy(A.willow.img, 0.5);
    A.willow.small = scaledCopy(A.willow.mid, 0.5);
    // 遠景用：霞をかけた小さい木
    const haze = C1('#b9c6cc');
    A.farTrees = A.trees.map((t) => ({ ...t, img: tintCopy(t.small, haze, 0.35), small: null, mid: null }));
    A.farTrees2 = A.trees.map((t) => ({ ...t, img: tintCopy(t.small, haze, 0.55), small: null, mid: null }));
    A.grassTex = makeGrassTex();
    A.pathTex = makePathTex();
    A.carpets = {
      ginkgo: makeCarpet(['#f2c21f', '#e8b012', '#ffd94a', '#d99a0e'], 101),
      maple: makeCarpet(['#d0401e', '#e86a2a', '#a8240f', '#f09040'], 102),
      zelkova: makeCarpet(['#c8743a', '#a8582a', '#dc9a52', '#8a441c'], 103),
      cherry: makeCarpet(['#c0502a', '#d9822b', '#9b3a1d', '#e8a050'], 104),
    };
    A.dapples = [makeDapple(201), makeDapple(202), makeDapple(203)];
    A.blobDark = makeSoftBlob([20, 18, 30]);
    A.blobLight = makeSoftBlob([255, 250, 230]);
    A.clouds = [makeCloud(301), makeCloud(302), makeCloud(303), makeCloud(304)];
    const bcols = ['#c9c6bf', '#d8d2c6', '#bfc3c4', '#cfc8bd', '#e0dbd0', '#b8b4ae'];
    A.buildings = [];
    for (let i = 0; i < 8; i++) {
      const rr = M.rng(400 + i);
      A.buildings.push(makeBuilding(400 + i, 1100 + rr() * 900, 2600 + rr() * 1800, C1(bcols[i % bcols.length])));
    }
    A.buildMs = performance.now() - t0;
  };
})();
