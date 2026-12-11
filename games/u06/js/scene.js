'use strict';
// ---- 背景：空・地面（ぬれ／かわき）・遠景・水たまり・枝のしずく ----
let PR = 1;
const PUDDLES = [
  { x: 185, y: 742, rx: 125, ry: 36, sd: 1.3 },
  { x: 850, y: 792, rx: 150, ry: 38, sd: 2.1 },
  { x: 470, y: 380, rx: 82, ry: 21, sd: 3.7 }
];
const BUSHES = [{ x: 62, y: 468, rx: 108, ry: 62 }, { x: 1140, y: 452, rx: 100, ry: 58 }];
const CAT_SPOTS = [{ x: 150, y: 520, dir: 1 }, { x: 1060, y: 505, dir: -1 }];
const BENCH = { x: 930, y: 334 };
const BENCH_SPOTS = [{ x: 902, y: 297 }, { x: 952, y: 298 }];

const Scene = {
  cvWet: null, cvDry: null, cvFar: null, cvMarks: null, mctx: null,
  clouds: [], cloudSpr: [], branches: [], ripples: [], splashes: [], glints: [], rain: [],
  build() {
    this.cvBase = null; this.cvSky = null; this.skyKey = ''; this.baseMarks = -1;
    this.buildGround();
    this.buildFar();
    this.buildClouds();
    this.buildBranches();
    this.cvMarks = mkCanvas(W * PR, (H - GY0) * PR);
    this.mctx = this.cvMarks.getContext('2d');
    PUDDLES.forEach(p => {
      const path = new Path2D();
      for (let i = 0; i <= 64; i++) {
        const a = i / 64 * TAU;
        const r = 1 + 0.1 * Math.sin(3 * a + p.sd) + 0.07 * Math.sin(5 * a + p.sd * 2) + 0.04 * Math.sin(8 * a);
        const x = p.x + Math.cos(a) * p.rx * r, y = p.y + Math.sin(a) * p.ry * r;
        if (i) path.lineTo(x, y); else path.moveTo(x, y);
      }
      path.closePath();
      p.path = path; p.rip = [];
    });
  },
  gctx(cv) { const c = cv.getContext('2d'); c.setTransform(PR, 0, 0, PR, 0, -GY0 * PR); return c; },
  buildGround() {
    const gw = W / 2, gh = (H - GY0) / 2;
    const tD = mkCanvas(gw, gh), tW = mkCanvas(gw, gh);
    const xD = tD.getContext('2d'), xW = tW.getContext('2d');
    const iD = xD.createImageData(gw, gh), iW = xW.createImageData(gw, gh);
    const dD = iD.data, dW = iW.data;
    const sky = [205, 218, 228];
    for (let j = 0; j < gh; j++) {
      const Y = GY0 + j * 2;
      const t = clamp((Y - HZ) / (H - HZ), 0, 1);
      const Z = 1 / (t + 0.6);
      const ny = Z * 81;
      const sheen = 0.07 + Math.pow(1 - t, 2.2) * 0.45;
      for (let i = 0; i < gw; i++) {
        const X = i * 2;
        const nx = (X - 600) * Z / 18.75;
        const n = fbm(nx, ny, 4);
        const m = vnoise(nx * 0.11 + 50, ny * 0.11);
        const g = Math.random() - 0.5;
        const k = (j * gw + i) * 4;
        const v = (n - 0.5) * 58 + (m - 0.5) * 22 + g * 14;
        dD[k] = 210 + v; dD[k + 1] = 190 + v * 0.95; dD[k + 2] = 156 + v * 0.85; dD[k + 3] = 255;
        const w = (n - 0.5) * 40 + (m - 0.5) * 30 + g * 9;
        let r = 122 + w, gg = 103 + w * 0.95, b = 86 + w * 0.85;
        const sh = sheen * (0.75 + 0.5 * m);
        r = lerp(r, sky[0], sh); gg = lerp(gg, sky[1], sh); b = lerp(b, sky[2], sh);
        dW[k] = r; dW[k + 1] = gg; dW[k + 2] = b; dW[k + 3] = 255;
      }
    }
    xD.putImageData(iD, 0, 0); xW.putImageData(iW, 0, 0);
    this.cvDry = mkCanvas(W * PR, (H - GY0) * PR);
    this.cvWet = mkCanvas(W * PR, (H - GY0) * PR);
    const cD = this.gctx(this.cvDry), cW = this.gctx(this.cvWet);
    cD.drawImage(tD, 0, GY0, W, H - GY0);
    cW.drawImage(tW, 0, GY0, W, H - GY0);
    // こまかい粒
    const tile = mkCanvas(96, 96), tc = tile.getContext('2d');
    for (let i = 0; i < 900; i++) {
      tc.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.5)';
      tc.fillRect(Math.random() * 96 | 0, Math.random() * 96 | 0, 1, 1);
    }
    [cD, cW].forEach(c => {
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.12;
      c.fillStyle = c.createPattern(tile, 'repeat'); c.fillRect(0, 0, W * PR, (H - GY0) * PR);
      c.restore();
    });
    // 小石（同じ位置にかわき版・ぬれ版）
    const R = seeded(7);
    const dryT = [[176, 166, 152], [218, 208, 192], [158, 138, 116], [196, 182, 160]];
    const wetT = [[92, 84, 78], [122, 114, 106], [100, 84, 70], [110, 100, 92]];
    for (let i = 0; i < 1300; i++) {
      const tt = Math.pow(R(), 0.8);
      const y = HZ + 6 + tt * (H - HZ - 6), x = R() * W;
      const r = (0.5 + tt * 2.2) * (0.45 + R() * (R() < 0.08 ? 2.2 : 1));
      const ti = Math.floor(R() * 4), rot = R() * 3;
      cD.fillStyle = 'rgba(95,72,50,0.22)'; ell(cD, x + r * 0.25, y + r * 0.35, r * 1.05, r * 0.7, rot); cD.fill();
      cD.fillStyle = rgba(dryT[ti]); ell(cD, x, y, r, r * 0.68, rot); cD.fill();
      cD.fillStyle = 'rgba(255,255,255,0.22)'; ell(cD, x - r * 0.3, y - r * 0.25, r * 0.45, r * 0.3, rot); cD.fill();
      cW.fillStyle = 'rgba(40,30,22,0.25)'; ell(cW, x + r * 0.2, y + r * 0.3, r * 1.05, r * 0.7, rot); cW.fill();
      cW.fillStyle = rgba(wetT[ti]); ell(cW, x, y, r, r * 0.68, rot); cW.fill();
      cW.fillStyle = 'rgba(255,255,255,0.55)'; ell(cW, x - r * 0.35, y - r * 0.3, r * 0.3, r * 0.18, 0); cW.fill();
    }
    // ぬれた落ち葉（雨のあいだに落ちたので、物の下にはない）
    for (let i = 0; i < 46; i++) {
      const x = R() * W, y = HZ + 20 + R() * (H - HZ - 30);
      if (SLOTS.some(s => gdist(x, y, s.x, s.y) < 150)) continue;
      if (PUDDLES.some(p => Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry) < 1.15)) continue;
      const sz = (0.5 + (y - HZ) / (H - HZ)) * (7 + R() * 5);
      const col = R() < 0.65 ? [232, 186, 58] : (R() < 0.5 ? [170, 112, 60] : [120, 150, 60]);
      cW.save(); cW.translate(x, y); cW.scale(1, K); cW.rotate(R() * TAU);
      cW.fillStyle = rgba(col);
      cW.beginPath(); cW.moveTo(0, 0); cW.arc(0, 0, sz, -0.75, 0.75); cW.closePath(); cW.fill();
      cW.strokeStyle = rgba(mixC(col, [60, 40, 20], 0.4), 0.6); cW.lineWidth = 0.8;
      cW.beginPath(); cW.moveTo(0, 0); cW.lineTo(-sz * 0.45, 0); cW.stroke();
      cW.fillStyle = 'rgba(255,255,255,0.25)'; cW.beginPath(); cW.arc(0, 0, sz * 0.8, -0.5, -0.1); cW.lineTo(0, 0); cW.fill();
      cW.restore();
    }
  },
  buildFar() {
    this.cvFar = mkCanvas(W * PR, 560 * PR);
    const c = this.cvFar.getContext('2d'); c.setTransform(PR, 0, 0, PR, 0, 0);
    const R = seeded(31);
    // 団地（遠く、かすんで）
    const bld = (x, y, w, h) => {
      c.fillStyle = 'rgba(238,234,226,0.8)'; c.fillRect(x, y, w, h);
      c.fillStyle = 'rgba(200,208,218,0.55)';
      for (let yy = y + 10; yy < y + h - 8; yy += 16) for (let xx = x + 8; xx < x + w - 12; xx += 22) c.fillRect(xx, yy, 13, 8);
      c.fillStyle = 'rgba(220,214,204,0.7)'; c.fillRect(x, y, w, 5);
    };
    bld(150, 128, 260, 150); bld(960, 150, 210, 130); bld(560, 170, 120, 110);
    // 木
    const trees = [[50, 300, 92, 'g'], [250, 296, 78, 'g2'], [410, 300, 66, 'y'], [575, 298, 58, 'g'], [850, 300, 82, 'g2'], [1015, 300, 68, 'y'], [1160, 300, 90, 'g']];
    const pal = { g: [[58, 108, 52], [118, 168, 82]], g2: [[66, 118, 60], [140, 180, 90]], y: [[205, 160, 40], [252, 222, 110]] };
    trees.forEach(([x, by, r, k]) => {
      const cy = by - 60 - r * 0.65;
      c.fillStyle = '#6d5440'; c.beginPath(); c.moveTo(x - 7, by); c.lineTo(x - 4, cy); c.lineTo(x + 4, cy); c.lineTo(x + 7, by); c.fill();
      const [d, l] = pal[k];
      for (let i = 0; i < 70; i++) {
        const a = R() * TAU, rr = Math.sqrt(R()) * r;
        const px = x + Math.cos(a) * rr, py = cy + Math.sin(a) * rr * 0.8;
        const lt = clamp(0.5 - (py - cy) / (r * 1.6) + (R() - 0.5) * 0.3, 0, 1);
        c.fillStyle = rgba(mixC(d, l, lt), 0.95);
        circ(c, px, py, r * (0.22 + R() * 0.18)); c.fill();
      }
    });
    // すべり台
    const sx = 700;
    c.strokeStyle = '#9aa3ab'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(sx - 20, 300); c.lineTo(sx - 8, 222); c.moveTo(sx + 6, 300); c.lineTo(sx + 16, 222); c.stroke();
    c.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const yy = 290 - i * 13; c.beginPath(); c.moveTo(sx - 18 + i * 1.7, yy); c.lineTo(sx + 7 + i * 1.6, yy); c.stroke(); }
    c.fillStyle = '#e8584b'; c.fillRect(sx - 10, 214, 36, 9);
    c.strokeStyle = '#e8584b'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx - 8, 214); c.lineTo(sx - 8, 196); c.lineTo(sx + 24, 196); c.lineTo(sx + 24, 214); c.stroke();
    const sg = c.createLinearGradient(0, 220, 0, 300); sg.addColorStop(0, '#dfe6ec'); sg.addColorStop(1, '#aeb9c2');
    c.fillStyle = sg; c.beginPath(); c.moveTo(sx + 24, 216); c.lineTo(sx + 34, 222); c.quadraticCurveTo(sx + 90, 270, sx + 130, 298); c.lineTo(sx + 112, 302); c.quadraticCurveTo(sx + 70, 274, sx + 22, 226); c.closePath(); c.fill();
    c.strokeStyle = '#3f8fd0'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx + 34, 220); c.quadraticCurveTo(sx + 90, 266, sx + 132, 296); c.stroke();
    c.strokeStyle = '#2f78b8'; c.beginPath(); c.moveTo(sx + 22, 224); c.quadraticCurveTo(sx + 70, 272, sx + 112, 300); c.stroke();
    // 生けがき
    for (let x = -10; x < W + 20; x += 9) {
      const y = 290 + Math.sin(x * 0.05) * 2;
      for (let k = 0; k < 3; k++) {
        c.fillStyle = rgba(mixC([60, 110, 55], [125, 170, 85], R() * 0.9));
        circ(c, x + R() * 8, y - 4 + R() * 12, 8 + R() * 6); c.fill();
      }
    }
    c.fillStyle = 'rgba(50,60,40,0.18)'; c.fillRect(0, 303, W, 4);
    // ベンチ
    const bx = BENCH.x, byy = BENCH.y;
    c.fillStyle = '#8d939a'; c.fillRect(bx - 66, byy - 16, 8, 18); c.fillRect(bx + 58, byy - 16, 8, 18);
    c.fillRect(bx - 64, byy - 44, 5, 30); c.fillRect(bx + 59, byy - 44, 5, 30);
    const wood = (y, h) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#a77a4f'); g.addColorStop(1, '#7b5534'); c.fillStyle = g; c.fillRect(bx - 76, y, 152, h); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(bx - 76, y, 152, 1); };
    wood(byy - 38, 6); wood(byy - 29, 6); wood(byy - 20, 4); wood(byy - 15, 4);
    c.fillStyle = 'rgba(40,40,30,0.2)'; c.fillRect(bx - 70, byy + 1, 140, 4);
    // しげみ
    BUSHES.forEach(b => {
      c.fillStyle = 'rgba(40,50,30,0.28)'; ell(c, b.x, b.y + b.ry * 0.55, b.rx * 1.05, b.ry * 0.35); c.fill();
      for (let i = 0; i < 520; i++) {
        const a = -Math.PI * R(), rr = Math.sqrt(R());
        const px = b.x + Math.cos(a) * rr * b.rx, py = b.y + b.ry * 0.5 + Math.sin(a) * rr * b.ry * 1.25;
        const lt = clamp(0.25 + (b.y + b.ry * 0.5 - py) / (b.ry * 1.6) + (R() - 0.5) * 0.35, 0, 1);
        c.fillStyle = rgba(mixC([38, 84, 40], [120, 176, 80], lt));
        ell(c, px, py, 6 + R() * 3, 3 + R() * 2, R() * 3); c.fill();
      }
      for (let i = 0; i < 26; i++) {
        const a = -Math.PI * R(), rr = Math.sqrt(R()) * 0.9;
        c.fillStyle = 'rgba(255,255,255,0.75)';
        circ(c, b.x + Math.cos(a) * rr * b.rx, b.y + b.ry * 0.5 + Math.sin(a) * rr * b.ry * 1.25, 1.1); c.fill();
      }
    });
  },
  buildClouds() {
    this.cloudSpr = [];
    for (let k = 0; k < 4; k++) {
      const s = mkCanvas(320 * PR * 0.5, 170 * PR * 0.5), c = s.getContext('2d');
      c.scale(PR * 0.5, PR * 0.5);
      const R = seeded(100 + k);
      for (let i = 0; i < 16; i++) {
        const x = 70 + R() * 180, y = 100 + R() * 22 - Math.sin((x - 60) / 200 * Math.PI) * 24, r = 20 + R() * 24;
        const g = c.createRadialGradient(x - r * 0.2, y - r * 0.3, r * 0.1, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(244,246,250,0.95)'); g.addColorStop(1, 'rgba(230,236,244,0)');
        c.fillStyle = g; circ(c, x, y, r); c.fill();
      }
      this.cloudSpr.push(s);
    }
    if (!this.clouds.length) {
      for (let i = 0; i < 7; i++) this.clouds.push({ k: i % 4, x: rnd(-100, W), y: rnd(10, 170), s: rnd(0.7, 1.3), v: rnd(3, 9) });
    }
  },
  buildBranches() {
    this.branches = [this.makeBranch(false, 11), this.makeBranch(true, 23)];
  },
  makeBranch(flip, seed) {
    const R = seeded(seed), bw = flip ? 300 : 400, bh = 200;
    const cv = mkCanvas(bw * PR, bh * PR), c = cv.getContext('2d'); c.setTransform(PR, 0, 0, PR, 0, 0);
    if (flip) { c.translate(bw, 0); c.scale(-1, 1); }
    const P = (u) => ({ x: u * (bw - 30), y: 14 + Math.sin(u * 2.6) * 26 + u * 30 });
    c.strokeStyle = '#5b4330'; c.lineCap = 'round';
    for (let i = 0; i < 20; i++) { const a = P(i / 20), b = P((i + 1) / 20); c.lineWidth = 9 - i * 0.35; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
    const tips = [];
    const n = flip ? 12 : 16;
    for (let i = 0; i < n; i++) {
      const u = 0.1 + i / n * 0.88, p = P(u);
      const ang = Math.PI / 2 + (R() - 0.5) * 1.3, len = 36 + R() * 22, wid = 11 + R() * 6;
      c.save(); c.translate(p.x, p.y); c.rotate(ang - Math.PI / 2);
      const g = c.createLinearGradient(-wid, 0, wid, len); g.addColorStop(0, '#7fb357'); g.addColorStop(1, '#4e8a38');
      c.fillStyle = g;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(wid, len * 0.45, 0, len); c.quadraticCurveTo(-wid, len * 0.45, 0, 0); c.fill();
      c.strokeStyle = 'rgba(210,235,170,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, len - 3); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(wid * 0.6, len * 0.4, 0, len * 0.8); c.fill();
      c.restore();
      let tx = p.x + Math.cos(ang) * len, ty = p.y + Math.sin(ang) * len;
      if (flip) tx = bw - tx;
      if (ty > 40) tips.push({ x: tx, y: ty, r: R() * 3, g: 0.4 + R() * 0.8, fall: false, fy: 0, vy: 0, ty: 0, fx: 0 });
    }
    return { cv, bw, bh, flip, tips, ph: R() * 6 };
  },
  rebuildMarks(objs) {
    const c = this.mctx;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cvMarks.width, this.cvMarks.height);
    c.setTransform(PR, 0, 0, PR, 0, -GY0 * PR);
    objs.forEach(o => { const tr = TR[o.trace.type]; if (tr.mud) tr.mud(c, o); });
    this.baseMarks = -1;
  },
  inPuddle(x, y) { return PUDDLES.find(p => Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry) < 0.92); },
  // ---- 毎フレーム ----
  drawSky(c, S) {
    const key = S.cloud.toFixed(2) + '|' + S.rainbow.toFixed(2);
    if (key !== this.skyKey) { this.skyKey = key; this.bakeSky(S); }
    c.drawImage(this.cvSky, -200, -50, W + 400, HZ + 60);
    const ov = S.cloud;
    c.globalAlpha = 0.8 + ov * 0.2;
    this.clouds.forEach(cl => {
      const s = cl.s * (1 + ov * 0.3);
      c.drawImage(this.cloudSpr[cl.k], cl.x, cl.y - 50 * s, 320 * s, 170 * s);
    });
    c.globalAlpha = 1;
  },
  bakeSky(S) {
    const sp = PR * 0.5;
    if (!this.cvSky) this.cvSky = mkCanvas((W + 400) * sp, (HZ + 60) * sp);
    const c = this.cvSky.getContext('2d');
    c.setTransform(sp, 0, 0, sp, 200 * sp, 50 * sp);
    const ov = S.cloud;
    const top = mixC([112, 176, 234], [196, 205, 216], ov), mid = mixC([168, 210, 242], [214, 220, 228], ov), hz = mixC([226, 239, 246], [232, 235, 238], ov);
    const g = c.createLinearGradient(0, -50, 0, HZ + 10);
    g.addColorStop(0, rgba(top)); g.addColorStop(0.55, rgba(mid)); g.addColorStop(1, rgba(hz));
    c.fillStyle = g; c.fillRect(-200, -50, W + 400, HZ + 60);
    if (S.rainbow > 0.01) {
      c.save(); c.globalAlpha = S.rainbow * 0.5;
      const cx = 620, cy = 650, r0 = 480, r1 = 548;
      const rg = c.createRadialGradient(cx, cy, r0, cx, cy, r1);
      const cols = ['rgba(150,90,210,0)', 'rgba(150,90,210,0.8)', 'rgba(80,120,240,0.9)', 'rgba(80,200,120,0.9)', 'rgba(250,230,70,0.95)', 'rgba(250,150,50,0.9)', 'rgba(240,70,60,0.85)', 'rgba(240,70,60,0)'];
      cols.forEach((st, i) => rg.addColorStop(i / (cols.length - 1), st));
      c.fillStyle = rg; c.beginPath(); c.arc(cx, cy, r1, Math.PI, TAU); c.arc(cx, cy, r0, TAU, Math.PI, true); c.fill();
      c.restore();
    }
    if (ov > 0.01) { c.fillStyle = 'rgba(215,220,228,' + (ov * 0.45) + ')'; c.fillRect(-200, -50, W + 400, HZ + 60); }
  },
  updateClouds(dt, S) {
    this.clouds.forEach(cl => { cl.x += cl.v * dt * (1 + S.cloud); if (cl.x > W + 50) { cl.x = -380; cl.y = rnd(10, 170); } });
  },
  drawGround(c, S) {
    const m = S.marks;
    if (this.baseMarks < 0 || (Math.abs(m - this.baseMarks) > 0.2) || ((m === 0 || m === 1) && m !== this.baseMarks)) this.bakeBase(m);
    c.drawImage(this.cvBase, 0, 0, W, H);
  },
  bakeBase(m) {
    if (!this.cvBase) this.cvBase = mkCanvas(W * PR, H * PR);
    const c = this.cvBase.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cvBase.width, this.cvBase.height);
    c.setTransform(PR, 0, 0, PR, 0, 0);
    c.drawImage(this.cvWet, 0, GY0, W, H - GY0);
    if (m > 0.01) { c.globalAlpha = m; c.drawImage(this.cvMarks, 0, GY0, W, H - GY0); c.globalAlpha = 1; }
    c.drawImage(this.cvFar, 0, 0, W, 560);
    this.baseMarks = m;
  },
  drawPuddles(c, S, T) {
    const ov = S.cloud;
    PUDDLES.forEach(p => {
      c.save(); c.clip(p.path);
      const g = c.createLinearGradient(0, p.y - p.ry, 0, p.y + p.ry);
      g.addColorStop(0, rgba(mixC([214, 232, 242], [222, 226, 230], ov)));
      g.addColorStop(1, rgba(mixC([132, 178, 220], [176, 186, 198], ov)));
      c.fillStyle = g; c.fillRect(p.x - p.rx * 1.3, p.y - p.ry * 1.3, p.rx * 2.6, p.ry * 2.6);
      // 雲のうつりこみ
      c.fillStyle = 'rgba(255,255,255,0.35)';
      ell(c, p.x + Math.sin(T * 0.05 + p.sd) * p.rx * 0.4, p.y + p.ry * 0.2, p.rx * 0.35, p.ry * 0.25); c.fill();
      c.lineWidth = 1.4;
      p.rip.forEach(r => {
        const a = (1 - r.t / r.life) * r.s;
        c.strokeStyle = 'rgba(255,255,255,' + (a * 0.7) + ')';
        ell(c, r.x, r.y, r.r, r.r * 0.32); c.stroke();
        if (r.r > 10) { c.strokeStyle = 'rgba(90,110,130,' + (a * 0.25) + ')'; ell(c, r.x, r.y + 1.5, r.r - 4, (r.r - 4) * 0.32); c.stroke(); }
      });
      c.restore();
      c.strokeStyle = 'rgba(70,55,42,0.35)'; c.lineWidth = 3; c.stroke(p.path);
      c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 1.2; c.stroke(p.path);
    });
  },
  addRipple(x, y, s) {
    const p = this.inPuddle(x, y);
    if (p) { p.rip.push({ x, y, r: 1, t: 0, life: 1.4 + s, s: clamp(s, 0.3, 1), v: 26 + s * 14 }); if (p.rip.length > 30) p.rip.shift(); return true; }
    return false;
  },
  splash(x, y, n, col) {
    for (let i = 0; i < n; i++) this.splashes.push({ x, y, vx: rnd(-40, 40), vy: rnd(-90, -40), t: 0, life: rnd(0.3, 0.5), col: col || '255,255,255' });
  },
  updateFx(dt, S, T, isDry) {
    PUDDLES.forEach(p => { p.rip.forEach(r => { r.t += dt; r.r += r.v * dt; }); p.rip = p.rip.filter(r => r.t < r.life); });
    this.splashes.forEach(s => { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 400 * dt; });
    this.splashes = this.splashes.filter(s => s.t < s.life);
    // 日のきらめき
    if (S.sun > 0.5 && Math.random() < dt * 1.6) {
      const p = Math.random() < 0.5 ? pick(PUDDLES) : null;
      const x = p ? p.x + rnd(-0.7, 0.7) * p.rx : rnd(40, W - 40), y = p ? p.y + rnd(-0.5, 0.5) * p.ry : rnd(HZ + 30, H - 10);
      if (!isDry(x, y)) this.glints.push({ x, y, t: 0, life: rnd(0.6, 1.1), s: rnd(3, 6) });
    }
    this.glints.forEach(g => g.t += dt); this.glints = this.glints.filter(g => g.t < g.life);
    // 雨
    const want = Math.round(S.rain * 170);
    while (this.rain.length < want) this.rain.push(this.newDrop(true));
    if (this.rain.length > want) this.rain.length = want;
    this.rain.forEach((d, i) => {
      d.y += d.v * dt; d.x -= d.v * 0.08 * dt;
      if (d.y >= d.ty) {
        if (!this.addRipple(d.x, d.ty, 0.5) && Math.random() < 0.3) this.splash(d.x, d.ty, 2);
        this.rain[i] = this.newDrop(false);
      }
    });
    // 枝のしずく
    this.branches.forEach(b => {
      b.tips.forEach(tp => {
        if (!tp.fall) {
          tp.r += dt * tp.g * (0.6 + S.rain * 3);
          if (tp.r > 3.4) {
            const P = this.tipPos(b, tp, T);
            tp.fall = true; tp.fx = P.x; tp.fy = P.y; tp.vy = 0; tp.ty = rnd(HZ + 120, H - 20);
            if (Math.random() < 0.45) { const pd = pick(PUDDLES.slice(0, 2)); tp.fx = pd.x + rnd(-0.6, 0.6) * pd.rx; tp.ty = pd.y + rnd(-0.4, 0.4) * pd.ry; }
          }
        } else {
          tp.vy += 1500 * dt; tp.fy += tp.vy * dt;
          if (tp.fy >= tp.ty) {
            tp.fall = false; tp.r = 0;
            if (this.addRipple(tp.fx, tp.ty, 1)) { if (S.quiet < 0.5 && Math.random() < 0.5) Snd.plip(0.022); }
            else this.splash(tp.fx, tp.ty, 3);
          }
        }
      });
    });
  },
  newDrop(any) { return { x: rnd(-20, W + 80), y: any ? rnd(-50, H) : rnd(-60, -10), v: rnd(700, 950), ty: rnd(HZ + 4, H) }; },
  tipPos(b, tp, T) {
    const sw = Math.sin(T * 0.8 + b.ph) * 0.02 + Math.sin(T * 1.9 + b.ph) * 0.006;
    const ox = b.flip ? W - b.bw : 0;
    const px = b.flip ? b.bw : 0, py = 14;
    const dx = tp.x - px, dy = tp.y - py;
    const s = b.flip ? -sw : sw;
    return { x: ox + px + dx * Math.cos(s) - dy * Math.sin(s), y: py + dx * Math.sin(s) + dy * Math.cos(s) - 10 };
  },
  drawFxLow(c) {
    // きらめき（地面）
    this.glints.forEach(g => {
      const a = Math.sin(Math.PI * g.t / g.life);
      c.fillStyle = 'rgba(255,255,250,' + (a * 0.9) + ')';
      const s = g.s * a;
      c.beginPath(); c.moveTo(g.x - s, g.y); c.lineTo(g.x, g.y - s * 0.25); c.lineTo(g.x + s, g.y); c.lineTo(g.x, g.y + s * 0.25); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(g.x, g.y - s * 0.6); c.lineTo(g.x + s * 0.18, g.y); c.lineTo(g.x, g.y + s * 0.6); c.lineTo(g.x - s * 0.18, g.y); c.closePath(); c.fill();
    });
  },
  drawFxHigh(c, S, T) {
    if (this.rain.length) {
      c.strokeStyle = 'rgba(235,242,250,0.55)'; c.lineWidth = 1.3; c.beginPath();
      this.rain.forEach(d => { c.moveTo(d.x, d.y); c.lineTo(d.x + 1.6, d.y - 20); });
      c.stroke();
    }
    this.splashes.forEach(s => { c.fillStyle = 'rgba(' + s.col + ',' + (0.8 * (1 - s.t / s.life)) + ')'; circ(c, s.x, s.y, 1.5); c.fill(); });
    // 前景の枝
    this.branches.forEach(b => {
      const sw = Math.sin(T * 0.8 + b.ph) * 0.02 + Math.sin(T * 1.9 + b.ph) * 0.006;
      c.save();
      if (b.flip) { c.translate(W, 14 - 10); c.rotate(-sw); c.drawImage(b.cv, -b.bw, -14, b.bw, b.bh); }
      else { c.translate(0, 14 - 10); c.rotate(sw); c.drawImage(b.cv, 0, -14, b.bw, b.bh); }
      c.restore();
      b.tips.forEach(tp => {
        let x, y, r;
        if (tp.fall) { x = tp.fx; y = tp.fy; r = 2.6; c.fillStyle = 'rgba(225,238,250,0.85)'; ell(c, x, y, r * 0.8, r * 1.4); c.fill(); return; }
        const P = this.tipPos(b, tp, T); x = P.x; y = P.y + tp.r * 0.6; r = tp.r;
        if (r < 0.5) return;
        c.fillStyle = 'rgba(215,232,248,0.75)'; circ(c, x, y, r); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.95)'; circ(c, x - r * 0.35, y - r * 0.35, r * 0.35); c.fill();
      });
    });
  }
};
