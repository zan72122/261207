/* 柴犬：描画とアニメーション */
(function () {
  'use strict';
  const G = window.G;

  const C = {
    fur: '#c8742f', furD: '#9a501f', furL: '#de9450',
    cream: '#f4e7cf', creamD: '#dcc5a0',
    nose: '#1b1515', eye: '#23140c',
  };

  // ---- 形の定義（ベジェ → 折れ線） ----
  function poly(segs, steps) {
    steps = steps || 12;
    const pts = [];
    let cx = segs[0][0], cy = segs[0][1];
    pts.push([cx, cy]);
    for (let i = 1; i < segs.length; i++) {
      const s = segs[i];
      if (s[0] === 'L') {
        cx = s[1]; cy = s[2]; pts.push([cx, cy]);
      } else if (s[0] === 'C') {
        for (let k = 1; k <= steps; k++) {
          const t = k / steps, u = 1 - t;
          const x = u * u * u * cx + 3 * u * u * t * s[1] + 3 * u * t * t * s[3] + t * t * t * s[5];
          const y = u * u * u * cy + 3 * u * u * t * s[2] + 3 * u * t * t * s[4] + t * t * t * s[6];
          pts.push([x, y]);
        }
        cx = s[5]; cy = s[6];
      }
    }
    return pts;
  }
  function pathPoly(x, p) {
    x.beginPath();
    x.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) x.lineTo(p[i][0], p[i][1]);
    x.closePath();
  }
  function inPoly(px, py, p) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function bbox(p) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    return [a, b, c, d];
  }

  // 毛並み（内部の短いストローク）
  function furStrokes(x, p, n, dir, cols, len, seed, alpha) {
    const r = G.rng(seed);
    const [a, b, c, d] = bbox(p);
    x.save();
    pathPoly(x, p);
    x.clip();
    x.lineCap = 'round';
    for (let ci = 0; ci < cols.length; ci++) {
      x.strokeStyle = cols[ci];
      x.globalAlpha = alpha;
      x.lineWidth = 1.1;
      x.beginPath();
      for (let i = 0; i < n / cols.length; i++) {
        const px = a + r() * (c - a), py = b + r() * (d - b);
        if (!inPoly(px, py, p)) continue;
        const [dx, dy] = dir(px, py);
        const l = len * (0.6 + r() * 0.8);
        const bend = (r() - 0.5) * 0.5;
        x.moveTo(px, py);
        x.quadraticCurveTo(px + dx * l * 0.5 - dy * l * bend, py + dy * l * 0.5 + dx * l * bend, px + dx * l, py + dy * l);
      }
      x.stroke();
    }
    x.restore();
  }

  // ふちの毛（細い毛でシルエットをやわらかく）
  function edgeTufts(x, p, spacing, len, col, flow, seed, from, to) {
    const r = G.rng(seed);
    x.save();
    x.strokeStyle = col;
    x.lineCap = 'round';
    const n = p.length;
    const i0 = from || 0, i1 = to || n;
    let area = 0;
    for (let i = 0; i < n; i++) { const q = p[i], s2 = p[(i + 1) % n]; area += q[0] * s2[1] - s2[0] * q[1]; }
    const sgn = area > 0 ? 1 : -1;
    let acc = 0;
    for (let i = i0; i < i1 - 1 && i < n - 1; i++) {
      const q = p[i], s2 = p[i + 1];
      const dx = s2[0] - q[0], dy = s2[1] - q[1];
      const sl = Math.sqrt(dx * dx + dy * dy) || 1;
      acc += sl;
      while (acc >= spacing) {
        acc -= spacing;
        const f = 1 - acc / sl;
        const bx0 = q[0] + dx * f, by0 = q[1] + dy * f;
        const nx = (dy / sl) * sgn, ny = (-dx / sl) * sgn;
        let ox = nx * 0.75 + flow[0] * 0.55 + (r() - 0.5) * 0.5, oy = ny * 0.75 + flow[1] * 0.55 + (r() - 0.5) * 0.5;
        const ol = Math.sqrt(ox * ox + oy * oy) || 1; ox /= ol; oy /= ol;
        const l = len * (0.45 + r() * 0.8);
        const bx = bx0 - nx * 2.5, by = by0 - ny * 2.5;
        x.globalAlpha = 0.55 + r() * 0.45;
        x.lineWidth = 0.9 + r() * 1.1;
        x.beginPath();
        x.moveTo(bx, by);
        x.quadraticCurveTo(bx + ox * l * 0.5 + flow[0] * l * 0.2, by + oy * l * 0.5 + flow[1] * l * 0.2, bx + ox * l, by + oy * l);
        x.stroke();
      }
    }
    x.restore();
  }

  // ---- 体 ----
  const BODY = poly([
    [-104, -2],
    ['C', -130, -30, -128, -98, -100, -138],
    ['C', -80, -170, -50, -202, -18, -228],
    ['L', 40, -238],
    ['C', 68, -216, 82, -170, 76, -128],
    ['C', 72, -108, 60, -96, 46, -92],
    ['C', 24, -88, 8, -76, 6, -50],
    ['C', 4, -22, -8, -4, -34, -2],
  ]);
  const BIB = poly([
    [14, -244],
    ['L', 42, -240],
    ['C', 68, -216, 82, -170, 76, -128],
    ['C', 72, -110, 64, -100, 54, -96],
    ['C', 46, -104, 36, -104, 30, -112],
    ['C', 24, -140, 22, -180, 26, -204],
    ['C', 24, -222, 20, -234, 14, -244],
  ]);
  const THIGH = poly([
    [-108, -18],
    ['C', -116, -72, -86, -120, -40, -116],
    ['C', 2, -112, 12, -62, -2, -26],
    ['C', -12, -6, -60, -2, -94, -4],
  ]);
  const LEG = poly([
    [37, -134],
    ['C', 40, -92, 41, -42, 41, -14],
    ['L', 71, -14],
    ['C', 71, -42, 71, -92, 69, -134],
  ]);
  const TAIL_SPINE = [[-98, -126], [-128, -176], [-96, -218], [-62, -208], [-36, -200], [-36, -170], [-60, -164]];

  // ---- 頭（頭ローカル座標）----
  const HC = [44, -276];
  const PIV = [6, -238];
  const HEAD = poly([
    [-50, 24],
    ['C', -62, -10, -46, -56, -4, -58],
    ['C', 24, -58, 40, -38, 42, -20],
    ['C', 54, -15, 68, -11, 80, -7],
    ['C', 89, -4, 91, 8, 84, 12],
    ['C', 76, 17, 64, 21, 54, 24],
    ['C', 52, 30, 46, 34, 38, 36],
    ['C', 30, 52, 8, 62, -16, 58],
    ['C', -34, 54, -46, 42, -50, 24],
  ]);
  const MASK = poly([
    [38, -13],
    ['C', 52, -9, 68, -5, 80, -2],
    ['C', 88, 2, 88, 10, 84, 12],
    ['C', 76, 17, 64, 21, 54, 24],
    ['C', 52, 30, 46, 34, 38, 36],
    ['C', 30, 52, 8, 62, -16, 58],
    ['C', -20, 48, -10, 30, 4, 20],
    ['C', 16, 12, 26, -2, 38, -13],
  ]);
  const EAR = poly([
    [-19, 2],
    ['C', -18, -18, -12, -36, -3, -48],
    ['C', 1, -53, 6, -52, 9, -47],
    ['C', 16, -34, 20, -16, 20, 2],
  ]);
  const EAR_IN = poly([
    [-10, 0],
    ['C', -10, -14, -6, -28, -1, -37],
    ['C', 1, -40, 4, -39, 5, -36],
    ['C', 9, -26, 11, -12, 11, 0],
  ]);
  const EYE = poly([[-10, 1.5], ['C', -6, -6.5, 5, -7.5, 10, -2.5], ['C', 7, 4.5, -2, 6, -10, 1.5]], 10);

  let spr = null;
  let L = null;

  function sprite(bounds, R, draw) {
    const [x0, y0, x1, y1] = bounds;
    const c = G.makeCanvas((x1 - x0) * R, (y1 - y0) * R);
    const x = c.getContext('2d');
    x.setTransform(R, 0, 0, R, -x0 * R, -y0 * R);
    draw(x);
    return { c, x0, y0, w: x1 - x0, h: y1 - y0 };
  }
  function drawSprite(x, s) { x.drawImage(s.c, s.x0, s.y0, s.w, s.h); }

  function buildSprites(R) {
    spr = {};
    spr.farLeg = sprite([10, -140, 80, 4], R, (x) => {
      x.translate(-24, 2);
      drawLeg(x, 0.8);
    });
    spr.body = sprite([-145, -262, 92, 6], R, (x) => {
      // 胴
      pathPoly(x, BODY);
      let g = x.createRadialGradient(-6, -196, 18, -28, -120, 175);
      g.addColorStop(0, '#e19a55'); g.addColorStop(0.5, C.fur); g.addColorStop(1, '#a3561f');
      x.fillStyle = g; x.fill();
      x.save(); pathPoly(x, BODY); x.clip();
      // 背中の濃い毛
      g = x.createLinearGradient(-118, -170, -70, -120);
      g.addColorStop(0, 'rgba(105,45,12,0.5)'); g.addColorStop(1, 'rgba(105,45,12,0)');
      x.fillStyle = g; x.fillRect(-145, -262, 140, 262);
      // 下側の陰
      g = x.createLinearGradient(0, -120, 0, 0);
      g.addColorStop(0, 'rgba(90,40,10,0)'); g.addColorStop(1, 'rgba(90,40,10,0.28)');
      x.fillStyle = g; x.fillRect(-145, -120, 240, 126);
      x.restore();
      furStrokes(x, BODY, 900, () => [-0.35, 1], ['rgba(240,172,104,1)', 'rgba(125,60,22,1)'], 8, 3, 0.18);
      edgeTufts(x, BODY, 2.2, 7, '#b8672a', [-0.4, 0.6], 7, 0, Math.floor(BODY.length * 0.42));
      // 太もも
      pathPoly(x, THIGH);
      g = x.createRadialGradient(-62, -94, 8, -50, -62, 84);
      g.addColorStop(0, '#e39d58'); g.addColorStop(0.65, C.fur); g.addColorStop(1, '#a55a22');
      x.fillStyle = g; x.fill();
      furStrokes(x, THIGH, 340, () => [-0.6, 0.8], ['rgba(245,182,112,1)', 'rgba(128,60,22,1)'], 7, 4, 0.2);
      x.save(); pathPoly(x, THIGH); x.clip();
      const cg = x.createRadialGradient(-4, -18, 2, -4, -18, 26);
      cg.addColorStop(0, 'rgba(246,234,212,0.95)'); cg.addColorStop(1, 'rgba(246,234,212,0)');
      x.fillStyle = cg;
      x.beginPath(); x.arc(-4, -18, 26, 0, Math.PI * 2); x.fill();
      x.restore();
      edgeTufts(x, THIGH, 2.4, 6, '#c47432', [-0.5, 0.6], 8, 0, Math.floor(THIGH.length * 0.55));
      // 後ろ足（手前）
      x.save();
      g = x.createLinearGradient(0, -20, 0, 0);
      g.addColorStop(0, C.fur); g.addColorStop(0.5, '#ead8b8'); g.addColorStop(1, C.cream);
      x.fillStyle = g;
      x.beginPath(); x.ellipse(-36, -9, 33, 10, 0, 0, Math.PI * 2); x.fill();
      x.strokeStyle = 'rgba(150,120,90,0.45)'; x.lineWidth = 1;
      for (const tx of [-8, -14, -20]) { x.beginPath(); x.moveTo(tx, -13); x.lineTo(tx - 1, -3); x.stroke(); }
      x.restore();
    });
    spr.nearLeg = sprite([28, -140, 90, 4], R, (x) => drawLeg(x, 1));
    spr.bib = sprite([0, -252, 96, -80], R, (x) => {
      pathPoly(x, BIB);
      const g = x.createLinearGradient(20, -240, 76, -110);
      g.addColorStop(0, '#f7ecd8'); g.addColorStop(0.6, C.cream); g.addColorStop(1, '#e2cda8');
      x.fillStyle = g; x.fill();
      furStrokes(x, BIB, 380, () => [0.12, 1], ['rgba(255,252,244,1)', 'rgba(196,170,132,1)'], 8, 5, 0.26);
      edgeTufts(x, BIB, 2, 8, '#f3e6cd', [0.1, 1], 6, 0, BIB.length);
    });
    spr.tail = sprite([-160, -245, -10, -100], R, (x) => drawTail(x));
    spr.head = sprite([-72, -72, 100, 76], R, (x) => drawHeadBase(x));
    spr.ear = sprite([-28, -60, 30, 6], R, (x) => drawEar(x, 1));
    spr.earFar = sprite([-28, -60, 30, 6], R, (x) => drawEar(x, 0.78));
  }

  function drawLeg(x, shade) {
    pathPoly(x, LEG);
    const g = x.createLinearGradient(37, 0, 71, 0);
    g.addColorStop(0, G.rgb(G.shade(G.hex(C.furD), shade + 0.05)));
    g.addColorStop(0.45, G.rgb(G.shade(G.hex(C.fur), shade)));
    g.addColorStop(1, G.rgb(G.shade(G.hex(C.furL), shade)));
    x.fillStyle = g; x.fill();
    x.save(); pathPoly(x, LEG); x.clip();
    // 白い靴下と前側
    const g2 = x.createLinearGradient(0, -80, 0, -40);
    g2.addColorStop(0, 'rgba(244,231,207,0)'); g2.addColorStop(1, G.rgb(G.shade(G.hex(C.cream), shade)));
    x.fillStyle = g2; x.fillRect(30, -90, 50, 90);
    x.fillStyle = G.rgb(G.shade(G.hex(C.cream), shade), 0.85);
    x.beginPath(); x.moveTo(60, -134); x.lineTo(69, -134); x.lineTo(72, -14); x.lineTo(61, -14); x.closePath(); x.fill();
    x.restore();
    furStrokes(x, LEG, 160, () => [0.05, 1], ['rgba(255,240,220,1)', 'rgba(120,60,20,1)'], 6, 9, 0.18);
    edgeTufts(x, LEG, 2.4, 4.5, G.rgb(G.shade(G.hex('#c87534'), shade)), [0, 0.8], 10, 0, Math.floor(LEG.length * 0.5));
    // 足先
    const g3 = x.createRadialGradient(52, -12, 2, 54, -7, 18);
    g3.addColorStop(0, G.rgb(G.shade(G.hex('#fbf3e4'), shade)));
    g3.addColorStop(1, G.rgb(G.shade(G.hex(C.creamD), shade)));
    x.fillStyle = g3;
    x.beginPath(); x.ellipse(57, -8, 18, 9, 0, 0, Math.PI * 2); x.fill();
    x.strokeStyle = 'rgba(150,120,90,0.5)'; x.lineWidth = 1;
    for (const tx of [51, 58, 65]) { x.beginPath(); x.moveTo(tx, -13); x.lineTo(tx + 1, -3); x.stroke(); }
  }

  function bezAt(P, t) {
    const u = 1 - t;
    return [
      u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
      u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1],
    ];
  }
  function tailPts() {
    const A = TAIL_SPINE.slice(0, 4), B = TAIL_SPINE.slice(3, 7);
    const pts = [];
    for (let i = 0; i <= 16; i++) pts.push(bezAt(A, i / 16));
    for (let i = 1; i <= 12; i++) pts.push(bezAt(B, i / 12));
    return pts;
  }
  function drawTail(x) {
    const pts = tailPts();
    x.lineCap = 'round'; x.lineJoin = 'round';
    const stroke = (w, col, off) => {
      x.strokeStyle = col; x.lineWidth = w;
      x.beginPath();
      pts.forEach((p, i) => (i ? x.lineTo(p[0] + off[0], p[1] + off[1]) : x.moveTo(p[0] + off[0], p[1] + off[1])));
      x.stroke();
    };
    stroke(36, C.creamD, [0, 2]);
    stroke(33, C.cream, [0, 1]);
    // 上面の赤毛（外側）
    x.save();
    x.beginPath();
    x.rect(-160, -260, 200, 200);
    x.clip();
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)];
      const dx = q[0] - o[0], dy = q[1] - o[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
      const nx = -dy / l, ny = dx / l; // 外側へ
      const w = 15 * (1 - (i / n) * 0.5);
      const g = x.createRadialGradient(p[0] - nx * 6, p[1] - ny * 6, 1, p[0] - nx * 4, p[1] - ny * 4, w);
      g.addColorStop(0, C.furL); g.addColorStop(1, C.fur);
      x.fillStyle = g;
      x.beginPath(); x.arc(p[0] - nx * 6, p[1] - ny * 6, w, 0, Math.PI * 2); x.fill();
    }
    x.restore();
    // 毛先
    const r = G.rng(12);
    x.lineWidth = 1.2;
    for (let i = 0; i < 260; i++) {
      const k = Math.floor(r() * (pts.length - 1));
      const p = pts[k], q = pts[k + 1];
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
      const side = r() < 0.6 ? -1 : 1;
      const nx = (-dy / l) * side, ny = (dx / l) * side;
      const rr = 10 + r() * 9;
      const bx = p[0] + nx * rr * 0.6, by = p[1] + ny * rr * 0.6;
      x.strokeStyle = side < 0 ? (r() < 0.5 ? 'rgba(230,150,80,0.6)' : 'rgba(150,70,25,0.5)') : 'rgba(250,240,225,0.7)';
      x.beginPath();
      x.moveTo(bx, by);
      x.lineTo(bx + nx * 9 - (dx / l) * 5, by + ny * 9 - (dy / l) * 5);
      x.stroke();
    }
  }

  function drawHeadBase(x) {
    pathPoly(x, HEAD);
    let g = x.createRadialGradient(-6, -34, 6, 4, -4, 74);
    g.addColorStop(0, '#e29c58'); g.addColorStop(0.55, C.fur); g.addColorStop(1, '#a5591f');
    x.fillStyle = g; x.fill();
    furStrokes(x, HEAD, 520, (px, py) => {
      const dx = px - 6, dy = py + 6;
      const l = Math.sqrt(dx * dx + dy * dy) || 1;
      return [dx / l * 0.8 - 0.25, dy / l * 0.8 + 0.25];
    }, ['rgba(246,178,110,1)', 'rgba(128,60,22,1)'], 5, 21, 0.2);
    // 顔の白（裏白）
    pathPoly(x, MASK);
    g = x.createLinearGradient(30, -14, 20, 58);
    g.addColorStop(0, '#f8efdf'); g.addColorStop(0.6, '#f2e4c9'); g.addColorStop(1, '#e2cca6');
    x.fillStyle = g; x.fill();
    furStrokes(x, MASK, 300, (px, py) => [0.55, 0.65], ['rgba(255,252,245,1)', 'rgba(205,180,145,1)'], 5, 22, 0.25);
    // 白と赤の境目をなじませる
    edgeTufts(x, MASK, 1.8, 5, '#f4e7cf', [-0.3, -0.7], 23, Math.floor(MASK.length * 0.62), MASK.length);
    // 麻呂眉
    const eb = x.createRadialGradient(11, -35, 0.5, 11, -35, 8);
    eb.addColorStop(0, 'rgba(248,236,212,0.95)'); eb.addColorStop(1, 'rgba(248,236,212,0)');
    x.fillStyle = eb;
    x.beginPath(); x.ellipse(11, -35, 9, 6, -0.35, 0, Math.PI * 2); x.fill();
    // 鼻筋の明るさ
    g = x.createLinearGradient(44, -20, 46, -6);
    g.addColorStop(0, 'rgba(255,205,150,0.4)'); g.addColorStop(1, 'rgba(255,205,150,0)');
    x.fillStyle = g;
    x.beginPath(); x.moveTo(40, -20); x.lineTo(80, -8); x.lineTo(79, -2); x.lineTo(40, -11); x.closePath(); x.fill();
    // ほおのふくらみ
    g = x.createRadialGradient(14, 34, 3, 14, 34, 38);
    g.addColorStop(0, 'rgba(255,255,255,0.32)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.arc(14, 34, 38, 0, Math.PI * 2); x.fill();
    // 輪郭の毛
    edgeTufts(x, HEAD, 1.8, 5, '#c17030', [-0.4, 0.1], 24, 0, Math.floor(HEAD.length * 0.28));
    edgeTufts(x, HEAD, 1.8, 7, '#efe1c5', [-0.1, 1], 25, Math.floor(HEAD.length * 0.7), HEAD.length - 1);
    // 目のまわりのくぼみ
    g = x.createRadialGradient(25, -17, 2, 25, -17, 17);
    g.addColorStop(0, 'rgba(90,40,10,0.28)'); g.addColorStop(1, 'rgba(90,40,10,0)');
    x.fillStyle = g; x.beginPath(); x.arc(25, -17, 17, 0, Math.PI * 2); x.fill();
  }

  function drawEar(x, shade) {
    pathPoly(x, EAR);
    const g = x.createLinearGradient(-17, 0, 19, -30);
    g.addColorStop(0, G.rgb(G.shade(G.hex(C.furD), shade + 0.1)));
    g.addColorStop(0.6, G.rgb(G.shade(G.hex(C.fur), shade)));
    g.addColorStop(1, G.rgb(G.shade(G.hex(C.furL), shade)));
    x.fillStyle = g; x.fill();
    pathPoly(x, EAR_IN);
    const g2 = x.createLinearGradient(0, -40, 0, 0);
    g2.addColorStop(0, G.rgb(G.shade(G.hex('#e9bfa2'), shade)));
    g2.addColorStop(1, G.rgb(G.shade(G.hex('#f6e6cf'), shade)));
    x.fillStyle = g2; x.fill();
    furStrokes(x, EAR_IN, 60, () => [0.2, -1], ['rgba(255,250,240,1)'], 8, 31, 0.6);
    edgeTufts(x, EAR, 4, 5, G.rgb(G.shade(G.hex(C.fur), shade)), [0, -0.3], 32, 0, EAR.length);
  }

  // ---- 状態 ----
  const st = {
    x: 150, y: 950, s: 0.8,
    b: 0, sneezeT: -1, S: 0, happy: 0, hopT: -1,
    breath: 0, blinkT: 2, blink: 0, earTw: 0, earTwT: 3, lookT: 2, look: 0, lookTarget: 0,
    tailPh: 0, tailAmp: 0.05, lickT: -1, shakeT: -1,
    headAng: 0, headDx: 0, headDy: 0, lean: 0, lid: 0, wrinkle: 0, nostril: 0, mouth: 0, tongue: 0, earBack: 0,
    jerk: 0, jerkPh: 0, puff: 0,
  };

  function layout(Lay, k) {
    L = Lay;
    st.x = Lay.dogX; st.y = Lay.dogY; st.s = Lay.dogS;
    buildSprites(k * st.s * 1.15);
  }

  function update(dt, t) {
    st.breath += dt * (st.b > 0 ? 3.5 : 1.6) * Math.PI * 2 / 2.4;
    // まばたき
    st.blinkT -= dt;
    if (st.blinkT <= 0) { st.blink = 1; st.blinkT = 2.2 + Math.random() * 3.5; }
    st.blink = Math.max(0, st.blink - dt * 7);
    // 耳ぴくっ
    st.earTwT -= dt;
    if (st.earTwT <= 0) { st.earTw = 1; st.earTwT = 2.5 + Math.random() * 5; }
    st.earTw = Math.max(0, st.earTw - dt * 5);
    // よそ見
    st.lookT -= dt;
    if (st.lookT <= 0) { st.lookTarget = -0.12 + Math.random() * 0.14; st.lookT = 1.5 + Math.random() * 3; }
    st.look = G.approach(st.look, st.lookTarget, 3, dt);
    // しっぽ
    const wagSpeed = st.happy > 0.1 ? 13 : 3;
    st.tailPh += dt * wagSpeed;
    st.tailAmp = G.approach(st.tailAmp, st.happy > 0.1 ? 0.16 : 0.04, 3, dt);

    // 目標ポーズ
    const b = st.b;
    st.jerkPh += dt * (2.4 + b * 1.6) * Math.PI * 2;
    const pulse = Math.pow(Math.max(0, Math.sin(st.jerkPh)), 3);
    let tHead = st.look - 0.05 - b * 0.42 - pulse * 0.07 * b;
    let tLean = -0.05 * b;
    let tLid = Math.max(st.blink, b * 0.75 + pulse * 0.2 * b);
    let tWr = b, tNos = b * 0.8 + pulse * 0.3 * b, tMouth = b * 0.22, tTongue = 0, tEar = b * 0.7, tDx = -b * 6, tDy = -b * 4;
    let rate = 10;
    if (st.happy > 0) {
      tMouth = Math.max(tMouth, 0.75 * st.happy);
      tTongue = st.happy;
      tLid = Math.max(st.blink, 0.32 * st.happy);
      tHead += -0.06 * st.happy + Math.sin(t * 2.2) * 0.03 * st.happy;
    }
    if (st.sneezeT >= 0) {
      const s = st.sneezeT;
      st.sneezeT += dt;
      const S = st.S;
      if (s < 0.09) {
        const k = s / 0.09;
        tHead = G.lerp(-0.45 * S, 0.26 + 0.1 * S, k); tLean = 0.06 + 0.06 * S; tDx = 10 + 10 * S; tDy = 6;
        tLid = 1; tWr = 1; tNos = 0.3; tMouth = 0; tEar = -0.4; rate = 60;
      } else if (s < 0.38) {
        tHead = 0.24 + 0.1 * S; tLean = 0.05 + 0.05 * S; tDx = 8 + 8 * S; tDy = 6; tLid = 1; tWr = 0.6; tMouth = 0.05; tEar = -0.3 + (s - 0.09) * 2; rate = 25;
        st.puff = 1 - (s - 0.09) / 0.29;
      } else if (s < 1.25) {
        const k = (s - 0.38) / 0.87;
        tHead = 0.02 + Math.sin(k * Math.PI * 6) * 0.09 * (1 - k); tLean = 0; tDx = 0; tDy = 0;
        tLid = k < 0.3 ? 0.8 : st.blink; tWr = 0; tMouth = 0; tEar = Math.sin(k * Math.PI * 6) * 0.25 * (1 - k); rate = 18;
        if (k > 0.55 && k < 0.8) { tTongue = 0.8; tMouth = 0.15; }
      } else {
        st.sneezeT = -1;
      }
    }
    // ぴょん
    let hop = 0;
    if (st.hopT >= 0) {
      st.hopT += dt;
      const k = st.hopT;
      if (k < 1.3) hop = Math.abs(Math.sin(k * Math.PI / 0.65)) * 26 * (1 - k / 1.6);
      else st.hopT = -1;
    }
    st.hop = hop;
    st.headAng = G.approach(st.headAng, tHead, rate, dt);
    st.lean = G.approach(st.lean, tLean, rate * 0.7, dt);
    st.headDx = G.approach(st.headDx, tDx, rate, dt);
    st.headDy = G.approach(st.headDy, tDy, rate, dt);
    st.lid = G.approach(st.lid, tLid, 22, dt);
    st.wrinkle = G.approach(st.wrinkle, tWr, 12, dt);
    st.nostril = G.approach(st.nostril, tNos, 14, dt);
    st.mouth = G.approach(st.mouth, tMouth, 10, dt);
    st.tongue = G.approach(st.tongue, tTongue, 10, dt);
    st.earBack = G.approach(st.earBack, tEar, 12, dt);
    st.puff = Math.max(0, st.puff - dt * 2);
  }

  // ---- 変換 ----
  function M() { return [1, 0, 0, 1, 0, 0]; }
  function mul(m, n) {
    return [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  }
  const T = (x, y) => [1, 0, 0, 1, x, y];
  const Sc = (a, b) => [a, 0, 0, b === undefined ? a : b, 0, 0];
  const Ro = (a) => [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0];
  function ap(m, x, y) { return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }

  function bodyM() {
    let m = T(st.x, st.y - st.hop * st.s);
    m = mul(m, Sc(st.s));
    m = mul(m, Ro(st.lean));
    return m;
  }
  function headM() {
    let m = bodyM();
    const br = Math.sin(st.breath) * 1.2;
    m = mul(m, T(PIV[0] + st.headDx, PIV[1] + st.headDy + br));
    m = mul(m, Ro(st.headAng));
    m = mul(m, T(HC[0] - PIV[0], HC[1] - PIV[1]));
    return m;
  }
  function nose() {
    const p = ap(headM(), 90, 2);
    return { x: p[0], y: p[1] };
  }
  function noseDir() {
    const m = headM();
    const a = ap(m, 60, 2), b = ap(m, 100, 2);
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy);
    return { x: dx / l, y: dy / l };
  }

  function setM(x, m, base) {
    x.setTransform(base[0] * m[0] + base[2] * m[1], base[1] * m[0] + base[3] * m[1],
      base[0] * m[2] + base[2] * m[3], base[1] * m[2] + base[3] * m[3],
      base[0] * m[4] + base[2] * m[5] + base[4], base[1] * m[4] + base[3] * m[5] + base[5]);
  }

  function draw(x, base, S) {
    if (!spr) return;
    x.save();
    // 足元の影
    setM(x, T(st.x, st.y), base);
    const sw = 1 - st.hop / 80;
    x.fillStyle = `rgba(30,35,45,${0.28 * sw})`;
    x.beginPath(); x.ellipse(-20 * st.s, 0, 130 * st.s * sw, 16 * st.s * sw, 0, 0, Math.PI * 2); x.fill();
    if (S && S.sun > 0.05) {
      x.fillStyle = `rgba(30,40,60,${0.18 * S.sun * sw})`;
      x.beginPath(); x.ellipse(10 * st.s, 28 * st.s, 120 * st.s, 26 * st.s, 0.05, 0, Math.PI * 2); x.fill();
    }
    const bm = bodyM();
    // 奥の前足
    setM(x, bm, base);
    drawSprite(x, spr.farLeg);
    // 胴（呼吸でふくらむ）
    const inflate = 1 + Math.sin(st.breath) * 0.012 + st.b * 0.045;
    const im = mul(bm, mul(T(0, -120), mul(Sc(1 + (inflate - 1) * 0.6, inflate), T(0, 120))));
    setM(x, im, base);
    drawSprite(x, spr.body);
    // しっぽ
    const wag = Math.sin(st.tailPh) * st.tailAmp;
    setM(x, mul(bm, mul(T(-98, -126), mul(Ro(wag), T(98, 126)))), base);
    drawSprite(x, spr.tail);
    // 手前の前足と胸の白
    setM(x, bm, base);
    drawSprite(x, spr.nearLeg);
    // 首
    const hm = headM();
    const j1 = ap(hm, -24, 54), j2 = ap(hm, 34, 38), j3 = ap(hm, -50, 18);
    const inv = invert(bm);
    const a1 = ap(inv, j1[0], j1[1]), a2 = ap(inv, j2[0], j2[1]), a3 = ap(inv, j3[0], j3[1]);
    setM(x, bm, base);
    const ng = x.createRadialGradient(-6, -196, 18, -28, -120, 175);
    ng.addColorStop(0, '#e19a55'); ng.addColorStop(0.5, C.fur); ng.addColorStop(1, '#a3561f');
    x.fillStyle = ng;
    x.beginPath();
    x.moveTo(-20, -226); x.lineTo(a3[0], a3[1]); x.lineTo(a1[0], a1[1]); x.lineTo(a2[0], a2[1]); x.lineTo(42, -238); x.lineTo(20, -196); x.closePath();
    x.fill();
    x.fillStyle = '#f2e4c9';
    x.beginPath();
    x.moveTo(a1[0], a1[1]); x.lineTo(a2[0], a2[1]); x.lineTo(42, -238); x.lineTo(16, -240); x.closePath();
    x.fill();
    setM(x, im, base);
    drawSprite(x, spr.bib);
    // 頭
    setM(x, mul(hm, mul(T(-24, -44), mul(Ro(-0.34 - st.earBack * 0.5 - st.earTw * 0.15), Sc(0.94)))), base);
    drawSprite(x, spr.earFar);
    const puff = 1 + st.puff * 0.05;
    setM(x, mul(hm, mul(T(14, 24), mul(Sc(puff), T(-14, -24)))), base);
    drawSprite(x, spr.head);
    setM(x, hm, base);
    drawFace(x);
    setM(x, mul(hm, mul(T(10, -50), mul(Ro(0.08 - st.earBack * 0.55 + st.earTw * 0.2), Sc(1)))), base);
    drawSprite(x, spr.ear);
    x.restore();
  }

  function invert(m) {
    const det = m[0] * m[3] - m[1] * m[2];
    const a = m[3] / det, b = -m[1] / det, c = -m[2] / det, d = m[0] / det;
    return [a, b, c, d, -(a * m[4] + c * m[5]), -(b * m[4] + d * m[5])];
  }

  function drawFace(x) {
    // しわ
    if (st.wrinkle > 0.02) {
      x.save();
      x.globalAlpha = st.wrinkle * 0.75;
      x.strokeStyle = '#7a3b12';
      x.lineWidth = 1.8; x.lineCap = 'round';
      const yt = (wx) => -17 + (wx - 42) * 0.26;
      for (const wx of [47, 54, 61, 68]) {
        x.beginPath();
        x.moveTo(wx, yt(wx) + 1.5);
        x.quadraticCurveTo(wx + 3, yt(wx) + 4.5, wx + 1, yt(wx) + 8);
        x.stroke();
      }
      x.strokeStyle = 'rgba(255,214,168,0.65)';
      x.lineWidth = 1;
      for (const wx of [50, 57, 64]) {
        x.beginPath(); x.moveTo(wx, yt(wx) + 2); x.lineTo(wx + 2, yt(wx) + 7); x.stroke();
      }
      x.restore();
    }
    // 口
    const m = st.mouth;
    if (m > 0.03) {
      x.fillStyle = '#3a1a16';
      x.beginPath();
      x.moveTo(81, 14);
      x.quadraticCurveTo(78, 26 + 16 * m, 62, 30 + 12 * m);
      x.quadraticCurveTo(52, 30 + 4 * m, 50, 25);
      x.quadraticCurveTo(66, 21, 81, 14);
      x.fill();
      if (st.tongue > 0.03) {
        const tg = st.tongue;
        x.fillStyle = '#e57f8b';
        x.beginPath();
        x.ellipse(68, 26 + 10 * m + 6 * tg, 9, 5 + 7 * tg * m + 3 * tg, 0.15, 0, Math.PI * 2);
        x.fill();
        x.strokeStyle = 'rgba(170,60,75,0.6)'; x.lineWidth = 1;
        x.beginPath(); x.moveTo(68, 24 + 10 * m); x.lineTo(69, 29 + 10 * m + 8 * tg); x.stroke();
      }
    }
    x.strokeStyle = '#1e1414';
    x.lineWidth = 2.2; x.lineCap = 'round';
    x.beginPath();
    x.moveTo(83, 11);
    x.quadraticCurveTo(81, 16, 75, 18);
    x.quadraticCurveTo(64, 22 - m * 2, 52, 25);
    x.stroke();
    // 鼻
    const ns = 1 + st.nostril * 0.16;
    x.save();
    x.translate(82, 1);
    x.scale(ns * 1.08, ns * 1.08);
    const g = x.createRadialGradient(-1, -4, 1, 0, 0, 11);
    g.addColorStop(0, '#4a4243'); g.addColorStop(0.5, '#221b1b'); g.addColorStop(1, '#0d0a0a');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(-8, -5); x.bezierCurveTo(-4, -9.5, 6, -8.5, 9, -3); x.bezierCurveTo(11, 2, 8, 7, 3, 8);
    x.bezierCurveTo(-2, 9, -8, 6, -9, 1); x.closePath();
    x.fill();
    x.fillStyle = '#050303';
    x.beginPath(); x.ellipse(6.5, 2.5, 1.6 + st.nostril * 0.8, 2.6 + st.nostril * 0.6, 0.5, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.55)';
    x.beginPath(); x.ellipse(0, -4.5, 3.5, 1.6, -0.2, 0, Math.PI * 2); x.fill();
    x.restore();
    // 目
    x.save();
    x.translate(25, -17);
    x.rotate(-0.2);
    pathPoly(x, EYE);
    x.fillStyle = C.eye; x.fill();
    x.save();
    pathPoly(x, EYE); x.clip();
    const eg = x.createRadialGradient(1, 0, 0.5, 1, 0, 8);
    eg.addColorStop(0, '#5b3518'); eg.addColorStop(0.6, '#2a170b'); eg.addColorStop(1, '#0e0805');
    x.fillStyle = eg; x.fillRect(-11, -9, 22, 18);
    x.fillStyle = 'rgba(255,255,255,0.95)';
    x.beginPath(); x.arc(3.4, -2.2, 2, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.5)';
    x.beginPath(); x.arc(-2.5, 1.8, 0.8, 0, Math.PI * 2); x.fill();
    // まぶた
    const lid = G.clamp(st.lid, 0, 1);
    if (lid > 0.02) {
      x.fillStyle = C.fur;
      x.beginPath();
      x.moveTo(-12, -9); x.lineTo(12, -9);
      x.lineTo(12, -8 + 12 * lid);
      x.quadraticCurveTo(0, -6 + 14 * lid, -12, -3 + 10 * lid);
      x.closePath(); x.fill();
    }
    x.restore();
    x.strokeStyle = '#120a06';
    x.lineWidth = 1.6;
    if (lid > 0.85) {
      x.beginPath(); x.moveTo(-10, 1.5); x.quadraticCurveTo(0, 4.5, 10, -1.5); x.stroke();
    } else {
      pathPoly(x, EYE); x.stroke();
    }
    x.restore();
  }

  G.Dog = {
    st, layout, update, draw, nose, noseDir,
    headM, bodyM,
    sneeze(S) { st.sneezeT = 0; st.S = S; st.puff = 1; },
    hop() { st.hopT = 0; },
    get busy() { return st.sneezeT >= 0; },
  };
})();
