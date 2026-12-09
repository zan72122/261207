'use strict';
/* ---------- 植木鉢のチューリップ と 小さな花びん ---------- */

/* 3D の花びらを持つ花の頭。open: 0 = つぼみ, 1 = 大きく開く */
function drawFlowerHead(g, hx, hy, hz, opt, open, c, t) {
  const L = opt.L * (1 + 0.45 * Math.min(open, 1.1) * (opt.grow || 0));
  const petals = [];
  const n = opt.n || 6;
  const tilt0 = 0.13, tilt1 = opt.wide || 0.85;
  const op = clamp(open, 0, 1.2);
  for (let i = 0; i < n; i++) {
    const outer = i % 2 === 0;
    const phi = i / n * TAU + opt.rot + Math.sin(t * 0.7 + i) * 0.02;
    const a = lerp(tilt0 + (outer ? 0.04 : 0), tilt1 + (outer ? 0.1 : -0.08), op) + Math.sin(t * 1.3 + i * 1.7) * 0.02 * op;
    const len = L * (outer ? 1 : 0.94);
    const cr = Math.cos(phi), sr = Math.sin(phi);
    const rdir = [cr, 0, sr];
    const tdir = [Math.sin(a) * cr, Math.cos(a), Math.sin(a) * sr];
    const ndir = [Math.cos(a) * cr, -Math.sin(a), Math.cos(a) * sr];
    const wdir = [-sr, 0, cr];
    const base = [hx + rdir[0] * L * 0.13, hy, hz + rdir[2] * L * 0.13];
    const N = 10;
    const left = [], right = [];
    const cup = (1 - Math.min(op, 1)) * 0.5 + 0.22;
    const ex = lerp(0.72, 1.05, Math.min(op, 1));
    for (let k = 0; k <= N; k++) {
      const s = k / N;
      // つぼみは卵形、開くと先が外へ反る
      const bClosed = L * 0.2 * Math.sin(Math.PI * s) - L * 0.12 * s * s;
      const bOpen = L * 0.05 * Math.sin(Math.PI * s) + L * 0.22 * s * s * s;
      const bulge = lerp(bClosed, bOpen, Math.min(op, 1));
      const hw = L * (opt.pw || 0.42) * Math.pow(Math.sin(Math.PI * Math.pow(s, ex)), 0.62) * (1 - 0.12 * s);
      const cx = base[0] + tdir[0] * len * s + ndir[0] * bulge;
      const cy = base[1] + tdir[1] * len * s + ndir[1] * bulge;
      const cz = base[2] + tdir[2] * len * s + ndir[2] * bulge;
      const inw = hw * cup;
      for (const sg of [1, -1]) {
        const px = cx + wdir[0] * hw * sg * (1 - cup * 0.3) - ndir[0] * inw;
        const py = cy + wdir[1] * hw * sg - ndir[1] * inw;
        const pz = cz + wdir[2] * hw * sg * (1 - cup * 0.3) - ndir[2] * inw;
        (sg > 0 ? left : right).push(proj(px, py, pz));
      }
    }
    const mid = [base[0] + tdir[0] * len * 0.5, base[1] + tdir[1] * len * 0.5, base[2] + tdir[2] * len * 0.5];
    // 見えているのは花びらの内側か外側か
    const vx = cam.x - mid[0], vy = cam.y - mid[1], vz = cam.z - mid[2];
    const inside = (ndir[0] * vx + ndir[1] * vy + ndir[2] * vz) < 0;
    const light = clamp(0.8 + 0.3 * (ndir[2] * -0.6 + ndir[1] * 0.5 + ndir[0] * 0.2) * (inside ? -1 : 1), 0.62, 1.12);
    petals.push({ left, right, d: depthOf(mid[0], mid[1], mid[2]), inside, light, outer, base: proj(base[0], base[1], base[2]), tip: proj(base[0] + tdir[0] * len, base[1] + tdir[1] * len, base[2] + tdir[2] * len) });
  }
  petals.sort((a, b) => b.d - a.d);
  const hd = depthOf(hx, hy + L * 0.2, hz);
  let centerDone = false;
  const drawCenter = () => {
    if (op < 0.3) return;
    const k = smooth((op - 0.3) / 0.5);
    const cp = proj(hx, hy + L * 0.06, hz);
    const s = cp.s;
    // 花の奥の明るい色
    const glow = g.createRadialGradient(cp.x, cp.y, 0, cp.x, cp.y, L * 0.35 * s);
    glow.addColorStop(0, tc(opt.inBase, c, 0.9 * k)); glow.addColorStop(1, tc(opt.inBase, c, 0));
    g.fillStyle = glow; g.beginPath(); g.ellipse(cp.x, cp.y, L * 0.35 * s, L * 0.22 * s, 0, 0, TAU); g.fill();
    // おしべ（細い棒の先に小さな葯）
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + opt.rot + 0.5;
      const p = proj(hx + Math.cos(a) * L * 0.09, hy + L * 0.24, hz + Math.sin(a) * L * 0.09);
      g.strokeStyle = tc([200, 210, 150], c, k); g.lineWidth = Math.max(0.8, L * 0.022 * s);
      g.beginPath(); g.moveTo(cp.x, cp.y); g.lineTo(p.x, p.y); g.stroke();
      g.fillStyle = tc(opt.anther || [70, 50, 90], c, 0.8 * k);
      g.beginPath(); g.ellipse(p.x, p.y - L * 0.02 * s, L * 0.022 * s, L * 0.05 * s, 0, 0, TAU); g.fill();
    }
    // めしべ
    const pt = proj(hx, hy + L * 0.28, hz);
    g.strokeStyle = tc([214, 228, 150], c, k); g.lineWidth = Math.max(1, L * 0.06 * s); g.lineCap = 'round';
    g.beginPath(); g.moveTo(cp.x, cp.y); g.lineTo(pt.x, pt.y); g.stroke();
    g.fillStyle = tc([236, 240, 180], c, k);
    g.beginPath(); g.ellipse(pt.x, pt.y, L * 0.06 * s, L * 0.035 * s, 0, 0, TAU); g.fill();
  };
  for (const p of petals) {
    if (!centerDone && p.d < hd) { drawCenter(); centerDone = true; }
    const pts = p.left.concat(p.right.reverse());
    g.beginPath();
    g.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
    g.closePath();
    const colTip = p.inside ? opt.inTip : opt.outTip;
    const colBase = p.inside ? opt.inBase : opt.outBase;
    const gr = g.createLinearGradient(p.base.x, p.base.y, p.tip.x, p.tip.y);
    gr.addColorStop(0, tc(mul(colBase, p.light), c));
    gr.addColorStop(0.55, tc(mul(mixc(colBase, colTip, 0.75), p.light), c));
    gr.addColorStop(1, tc(mul(colTip, p.light * 1.04), c));
    g.fillStyle = gr; g.fill();
    g.strokeStyle = tc(mul(colTip, 0.78), c, 0.5); g.lineWidth = Math.max(0.8, p.base.s * 0.12); g.stroke();
    // すじ
    if (opt.vein) {
      g.strokeStyle = tc(mul(colTip, 1.1), c, 0.35); g.lineWidth = Math.max(0.6, p.base.s * 0.1);
      const m = Math.floor(p.left.length / 2);
      g.beginPath(); g.moveTo(p.base.x, p.base.y); g.quadraticCurveTo((p.left[m].x + p.right[p.right.length - 1 - m].x) / 2, (p.left[m].y + p.right[p.right.length - 1 - m].y) / 2, p.tip.x, p.tip.y); g.stroke();
    }
  }
  if (!centerDone) drawCenter();
}

const TULIP_MAIN = { L: 12.5, rot: 0.3, grow: 1, pw: 0.58, wide: 0.86, vein: true,
  outBase: [214, 120, 150], outTip: [242, 96, 146], inBase: [255, 226, 120], inTip: [250, 140, 178], anther: [110, 70, 110] };
const TULIP_Y = { L: 8.6, rot: 1.1, grow: 0.5, pw: 0.56, wide: 0.78, vein: true,
  outBase: [150, 170, 70], outTip: [255, 206, 40], inBase: [255, 240, 150], inTip: [255, 214, 60], anther: [150, 110, 50] };
const TULIP_R = { L: 8.2, rot: 0.6, grow: 0.5, pw: 0.56, wide: 0.8, vein: true,
  outBase: [200, 60, 50], outTip: [232, 52, 48], inBase: [250, 210, 90], inTip: [240, 70, 60], anther: [120, 70, 50] };

const Pot = {
  x: 6, z: 150, rTop: 15, rBot: 11, h: 19,
  open: 0, ov: 0, openTarget: 0, c: 0, sway: 0,
  heads: [
    { dx: 0, dz: 0, h: 54, opt: TULIP_MAIN, delay: 0 },
    { dx: -12, dz: -3, h: 40, opt: TULIP_Y, delay: 0.35 },
    { dx: 12, dz: 3, h: 36, opt: TULIP_R, delay: 0.55 }
  ],
  leaves: [
    { az: 2.6, L: 32, w: 6.2, arch: 0.75, col: [92, 140, 86] },
    { az: 0.4, L: 30, w: 5.8, arch: 0.7, col: [100, 150, 90] },
    { az: -1.4, L: 28, w: 5.8, arch: 0.85, col: [86, 134, 80] },
    { az: 1.7, L: 26, w: 5.2, arch: 0.6, col: [108, 156, 94] },
    { az: 4.0, L: 27, w: 5.6, arch: 0.9, col: [94, 144, 86] }
  ],
  headPos(i, t) {
    const hd = this.heads[i];
    const sw = Math.sin(t * 0.9 + i * 1.9) * 0.6 + this.sway * Math.sin(t * 6 + i) * 2;
    return { x: this.x + hd.dx + sw, y: hd.h, z: this.z + hd.dz + Math.cos(t * 0.7 + i) * 0.4 };
  },
  // 綿玉が着地する場所（主役の花の真ん中）
  centerTarget(t) { const p = this.headPos(0, t); return { x: p.x, y: p.y + this.heads[0].opt.L * 0.95, z: p.z }; },
  headScreen() { const p = this.headPos(0, G.t); return proj(p.x, p.y + 4, p.z); },
  openAmount(i) { return clamp((this.open - this.heads[i].delay * 0.5) / (1 - this.heads[i].delay * 0.5), 0, 1.15); },
  update(dt) {
    // ばねで「ぱあっ」と開く
    const k = 26, damp = 5.5;
    const a = (this.openTarget - this.open) * k - this.ov * damp;
    this.ov += a * dt; this.open += this.ov * dt;
    this.sway = Math.max(0, this.sway - dt * 0.6);
  },
  draw(g, t) {
    const c = this.c;
    const { x, z, rTop, rBot, h } = this;
    // 影
    fillSoftEllipse(g, groundEllipse(x, z - 5, rBot * 1.9), [50, 25, 20], 0.38);
    // 鉢
    const N = 28, side = [];
    for (let i = 0; i <= N; i++) { const a = Math.PI + i / N * Math.PI; side.push(proj(x + Math.cos(a) * rBot, 0, z + Math.sin(a) * rBot)); }
    for (let i = N; i >= 0; i--) { const a = Math.PI + i / N * Math.PI; side.push(proj(x + Math.cos(a) * rTop, h, z + Math.sin(a) * rTop)); }
    polyPath(g, side);
    const l = proj(x - rTop, h, z), r = proj(x + rTop, h, z);
    const pg = g.createLinearGradient(l.x, 0, r.x, 0);
    pg.addColorStop(0, tc([150, 72, 44], c)); pg.addColorStop(0.35, tc([214, 118, 74], c)); pg.addColorStop(0.6, tc([200, 102, 62], c)); pg.addColorStop(1, tc([132, 62, 38], c));
    g.fillStyle = pg; g.fill();
    // 縁
    const rim = [];
    for (let i = 0; i <= N; i++) { const a = Math.PI + i / N * Math.PI; rim.push(proj(x + Math.cos(a) * (rTop + 0.8), h, z + Math.sin(a) * (rTop + 0.8))); }
    for (let i = N; i >= 0; i--) { const a = Math.PI + i / N * Math.PI; rim.push(proj(x + Math.cos(a) * (rTop + 0.8), h - 3.2, z + Math.sin(a) * (rTop + 0.8))); }
    polyPath(g, rim); g.fillStyle = pg; g.fill();
    g.strokeStyle = tc([120, 56, 34], c, 0.5); g.lineWidth = 1; g.stroke();
    // 土
    const top = groundEllipse(x, z, rTop, h);
    g.fillStyle = tc([84, 56, 40], c);
    g.beginPath(); g.ellipse(top.x, top.y, top.rx, top.ry, 0, 0, TAU); g.fill();
    g.fillStyle = tc([110, 76, 54], c, 0.6);
    for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = (i % 5) / 5 * rTop * 0.85; const p = proj(x + Math.cos(a) * rr, h, z + Math.sin(a) * rr); g.beginPath(); g.arc(p.x, p.y, Math.max(1, p.s * 0.5), 0, TAU); g.fill(); }
    // 葉（奥 → 手前の順）
    const lv = this.leaves.map((L) => ({ L, d: depthOf(x + Math.cos(L.az) * 8, h + 6, z + Math.sin(L.az) * 8) })).sort((a, b) => b.d - a.d);
    const stemD = depthOf(x, h + 10, z);
    let stemsDone = false;
    for (const o of lv) {
      if (!stemsDone && o.d < stemD) { this.drawStems(g, t); stemsDone = true; }
      this.drawLeaf(g, o.L, t);
    }
    if (!stemsDone) this.drawStems(g, t);
  },
  drawLeaf(g, L, t) {
    const c = this.c;
    const bx = this.x + Math.cos(L.az) * 2, bz = this.z + Math.sin(L.az) * 2, by = this.h;
    const dirx = Math.cos(L.az), dirz = Math.sin(L.az);
    const wob = Math.sin(t * 0.8 + L.az * 3) * 0.6;
    const N = 12, left = [], right = [];
    for (let k = 0; k <= N; k++) {
      const s = k / N;
      const out = L.L * (0.12 + 0.6 * s * s) * (1 - L.arch * 0.3);
      const up = L.L * L.arch * Math.sin(s * Math.PI * 0.62) - L.L * 0.25 * s * s * s;
      const cx = bx + dirx * out, cy = by + up + wob * s, cz = bz + dirz * out;
      const w = L.w * Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.92 + 0.08)), 0.6) * (1 - s * 0.5) * 0.5;
      left.push(proj(cx - dirz * w, cy, cz + dirx * w));
      right.push(proj(cx + dirz * w, cy, cz - dirx * w));
    }
    const pts = left.concat(right.reverse());
    polyPath(g, pts);
    const a = left[0], b = left[left.length - 1];
    const gr = g.createLinearGradient(a.x, a.y, b.x, b.y);
    gr.addColorStop(0, tc(mul(L.col, 0.8), c)); gr.addColorStop(0.5, tc(mul(L.col, 1.08), c)); gr.addColorStop(1, tc(mul(L.col, 0.95), c));
    g.fillStyle = gr; g.fill();
    g.strokeStyle = tc(mul(L.col, 0.7), c, 0.5); g.lineWidth = 1; g.stroke();
    // 葉の白いつや
    g.strokeStyle = tc([200, 225, 190], c, 0.35); g.lineWidth = Math.max(1, a.s * 0.25);
    g.beginPath();
    const mid = left.map((p, i) => ({ x: (p.x + right[right.length - 1 - i].x) / 2, y: (p.y + right[right.length - 1 - i].y) / 2 }));
    g.moveTo(mid[0].x, mid[0].y); for (const p of mid) g.lineTo(p.x, p.y); g.stroke();
  },
  drawStems(g, t) {
    const c = this.c;
    const order = this.heads.map((hd, i) => ({ i, d: depthOf(this.x + hd.dx, hd.h, this.z + hd.dz) })).sort((a, b) => b.d - a.d);
    for (const o of order) {
      const hd = this.heads[o.i];
      const hp = this.headPos(o.i, t);
      const b = proj(this.x + hd.dx * 0.3, this.h, this.z + hd.dz * 0.3);
      const m = proj(this.x + hd.dx * 0.7 + (hp.x - this.x - hd.dx) * 0.3, (this.h + hp.y) / 2, this.z + hd.dz * 0.8);
      const e = proj(hp.x, hp.y, hp.z);
      g.strokeStyle = tc([96, 146, 80], c); g.lineWidth = Math.max(1.5, e.s * 0.95); g.lineCap = 'round';
      g.beginPath(); g.moveTo(b.x, b.y); g.quadraticCurveTo(m.x, m.y, e.x, e.y); g.stroke();
      g.strokeStyle = tc([150, 196, 120], c, 0.6); g.lineWidth = Math.max(0.6, e.s * 0.3);
      g.beginPath(); g.moveTo(b.x - e.s * 0.2, b.y); g.quadraticCurveTo(m.x - e.s * 0.2, m.y, e.x - e.s * 0.2, e.y); g.stroke();
      drawFlowerHead(g, hp.x, hp.y, hp.z, hd.opt, this.openAmount(o.i), c, t);
    }
  }
};

/* 小さなガラスびんに挿した、つぼみ */
const COSMOS = { L: 2.6, rot: 0.2, grow: 0.6, pw: 0.52, wide: 1.45, n: 8,
  outBase: [210, 110, 150], outTip: [236, 120, 170], inBase: [255, 200, 220], inTip: [242, 128, 178], anther: [240, 190, 40] };
const Vase = {
  x: -30, z: 102, r: 3.4, h: 12, c: 0, open: 0, ov: 0, openTarget: 0,
  stems: [{ dx: -2.5, dz: 0.5, h: 24, rot: 0.2 }, { dx: 1.8, dz: -0.6, h: 27, rot: 1.0 }, { dx: 3.2, dz: 1, h: 21, rot: 2.1 }],
  update(dt) {
    const a = (this.openTarget - this.open) * 22 - this.ov * 5;
    this.ov += a * dt; this.open += this.ov * dt;
  },
  draw(g, t) {
    const c = this.c, { x, z, r, h } = this;
    fillSoftEllipse(g, groundEllipse(x, z - 2.5, r * 2.2), [50, 30, 30], 0.3);
    // 茎と花（びんの中の茎も透けて見える）
    for (let i = 0; i < this.stems.length; i++) {
      const s = this.stems[i];
      const sw = Math.sin(t * 1.1 + i * 2) * 0.5;
      const b = proj(x + s.dx * 0.2, 1, z + s.dz * 0.2);
      const e = proj(x + s.dx + sw, s.h, z + s.dz);
      g.strokeStyle = tc([90, 140, 70], c); g.lineWidth = Math.max(1, e.s * 0.35); g.lineCap = 'round';
      g.beginPath(); g.moveTo(b.x, b.y); g.quadraticCurveTo((b.x + e.x) / 2 + e.s, (b.y + e.y) / 2, e.x, e.y); g.stroke();
      // 小さな葉
      const lp = proj(x + s.dx * 0.6 + sw * 0.5, s.h * 0.62, z + s.dz * 0.6);
      g.fillStyle = tc([96, 150, 76], c);
      g.beginPath(); g.ellipse(lp.x + lp.s * 1.2 * (i % 2 ? 1 : -1), lp.y, lp.s * 1.5, lp.s * 0.5, (i % 2 ? -0.5 : 0.5), 0, TAU); g.fill();
      const o = clamp(this.open - i * 0.12, 0, 1.15);
      drawFlowerHead(g, x + s.dx + sw, s.h, z + s.dz, Object.assign({}, COSMOS, { rot: s.rot }), o, c, t + i);
    }
    // ガラスびん
    const N = 20, body = [];
    for (let i = 0; i <= N; i++) { const a = Math.PI + i / N * Math.PI; body.push(proj(x + Math.cos(a) * r, 0, z + Math.sin(a) * r)); }
    for (let i = N; i >= 0; i--) { const a = Math.PI + i / N * Math.PI; const rr = r * (h > 0 ? 1 : 1); body.push(proj(x + Math.cos(a) * rr * 0.82, h, z + Math.sin(a) * rr * 0.82)); }
    polyPath(g, body);
    const l = proj(x - r, h / 2, z), rr = proj(x + r, h / 2, z);
    const gg = g.createLinearGradient(l.x, 0, rr.x, 0);
    gg.addColorStop(0, 'rgba(200,225,235,0.45)'); gg.addColorStop(0.25, 'rgba(255,255,255,0.65)'); gg.addColorStop(0.45, 'rgba(210,235,240,0.18)'); gg.addColorStop(1, 'rgba(180,210,220,0.45)');
    g.fillStyle = gg; g.fill();
    g.strokeStyle = 'rgba(150,180,190,0.55)'; g.lineWidth = 1; g.stroke();
    // 水
    const wl = groundEllipse(x, z, r * 0.92, h * 0.55);
    g.strokeStyle = 'rgba(160,200,215,0.6)'; g.beginPath(); g.ellipse(wl.x, wl.y, wl.rx, wl.ry, 0, 0, TAU); g.stroke();
    const mo = groundEllipse(x, z, r * 0.82, h);
    g.strokeStyle = 'rgba(235,245,250,0.9)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(mo.x, mo.y, mo.rx, mo.ry, 0, 0, TAU); g.stroke();
  }
};
