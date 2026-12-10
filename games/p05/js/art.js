// ---------- 共通の絵（明るく・現実に寄せた質感） ----------
'use strict';
const Art = {};

Art.sky = (ctx, E, stops) => {
  ctx.fillStyle = lin(ctx, 0, E.y0, 0, E.y1, stops);
  ctx.fillRect(E.x0, E.y0, E.x1 - E.x0, E.y1 - E.y0);
};
Art.sun = (ctx, x, y, r, core, glow) => {
  ctx.fillStyle = rad(ctx, x, y, r * 0.5, r * 5, [0, glow, 1, 'rgba(255,255,255,0)']);
  ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  ctx.fillStyle = rad(ctx, x, y, 0, r, [0, '#fffef6', 0.7, core, 1, 'rgba(255,250,220,0.0)']);
  ell(ctx, x, y, r, r); ctx.fill();
};
Art.hills = (ctx, E, base, amp, seed, c0, c1) => {
  const R = rng(seed); const ph = R() * 10, f1 = 0.004 + R() * 0.003, f2 = 0.011 + R() * 0.006;
  ctx.beginPath(); ctx.moveTo(E.x0, E.y1);
  for (let x = E.x0; x <= E.x1 + 20; x += 20) {
    ctx.lineTo(x, base - amp * (0.6 * Math.sin(x * f1 + ph) + 0.4 * Math.sin(x * f2 + ph * 2)));
  }
  ctx.lineTo(E.x1, E.y1); ctx.closePath();
  ctx.fillStyle = lin(ctx, 0, base - amp, 0, base + 120, [0, c0, 1, c1]); ctx.fill();
};
Art.treeLine = (ctx, x0, x1, y, seed, cDark, cLight, size) => {
  const R = rng(seed); size = size || 1;
  for (let x = x0; x < x1; x += 14 * size) {
    const r = (14 + R() * 16) * size, yy = y - R() * 18 * size;
    ctx.fillStyle = cDark; ell(ctx, x, yy, r, r * 0.95); ctx.fill();
    ctx.fillStyle = cLight; ell(ctx, x - r * 0.3, yy - r * 0.35, r * 0.55, r * 0.45); ctx.fill();
  }
};

// 地面（土＋草）
Art.ground = (ctx, x0, x1, y, yb, seed, o) => {
  o = o || {};
  const R = rng(seed);
  ctx.fillStyle = lin(ctx, 0, y, 0, yb, [0, o.soil0 || '#8f6845', 0.25, o.soil1 || '#7a5536', 1, o.soil2 || '#4a3220']);
  ctx.fillRect(x0, y, x1 - x0, yb - y);
  const n = (x1 - x0) * (yb - y) / 700;
  for (let i = 0; i < n; i++) {
    const px = x0 + R() * (x1 - x0), py = y + 24 + R() * (yb - y - 24);
    ell(ctx, px, py, 2 + R() * 5, 1.5 + R() * 3);
    ctx.fillStyle = R() < 0.5 ? 'rgba(255,235,210,0.13)' : 'rgba(40,22,8,0.2)'; ctx.fill();
  }
  if (o.noGrass) return;
  // 草の帯
  ctx.fillStyle = lin(ctx, 0, y - 4, 0, y + 24, [0, o.g0 || '#9bdc6c', 0.35, o.g1 || '#63b545', 1, o.g2 || '#3c8531']);
  ctx.beginPath(); ctx.moveTo(x0, y - 1);
  ctx.lineTo(x1, y - 1);
  for (let x = x1; x >= x0; x -= 9) ctx.lineTo(x, y + 14 + R() * 10);
  ctx.closePath(); ctx.fill();
  // 草の葉
  for (let x = x0; x < x1; x += 2.6) {
    const h = 5 + R() * 11, lean = (R() - 0.5) * 7;
    const c = R();
    ctx.strokeStyle = c < 0.3 ? '#4e9a3a' : c < 0.7 ? '#6fc04c' : '#a5e07a';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, y + 3); ctx.quadraticCurveTo(x + lean * 0.3, y - h * 0.5, x + lean, y - h); ctx.stroke();
  }
};
// 崖の断面
Art.cliffFace = (ctx, x, y, yb, dir, seed) => {
  const R = rng(seed);
  ctx.save();
  ctx.fillStyle = lin(ctx, x - dir * 30, 0, x, 0, [0, 'rgba(0,0,0,0)', 1, 'rgba(30,15,5,0.35)']);
  ctx.fillRect(Math.min(x, x - dir * 30), y + 10, 30, yb - y);
  for (let i = 0; i < 9; i++) {
    const yy = y + 40 + i * 30 + R() * 10;
    ctx.strokeStyle = 'rgba(255,230,200,0.12)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - dir * 4, yy); ctx.lineTo(x - dir * (40 + R() * 60), yy + (R() - 0.5) * 8); ctx.stroke();
  }
  // 根っこ
  ctx.strokeStyle = 'rgba(70,45,25,0.7)'; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const yy = y + 20 + R() * 30;
    ctx.beginPath(); ctx.moveTo(x, yy); ctx.quadraticCurveTo(x + dir * 8, yy + 10, x + dir * (4 + R() * 6), yy + 22 + R() * 14); ctx.stroke();
  }
  ctx.restore();
};

Art.flower = (ctx, x, y, s, petal, center) => {
  ctx.strokeStyle = '#4c9a3a'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 2 * s, y - 7 * s, x, y - 13 * s); ctx.stroke();
  ctx.fillStyle = '#5bb048'; ell(ctx, x - 3 * s, y - 6 * s, 3 * s, 1.4 * s, -0.5); ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * TAU;
    ctx.fillStyle = petal; ell(ctx, x + Math.cos(a) * 3.2 * s, y - 13 * s + Math.sin(a) * 3.2 * s, 2.8 * s, 2.2 * s, a); ctx.fill();
  }
  ctx.fillStyle = center || '#ffd23e'; ell(ctx, x, y - 13 * s, 1.8 * s, 1.8 * s); ctx.fill();
};
Art.flowers = (ctx, x0, x1, y, seed, cols, dens) => {
  const R = rng(seed);
  for (let x = x0; x < x1; x += (dens || 22) * (0.5 + R())) {
    const c = cols[(R() * cols.length) | 0];
    Art.flower(ctx, x, y + 4 + R() * 5, 0.8 + R() * 0.5, c, c === '#ffffff' ? '#f7c531' : '#fff3a0');
  }
};

// 木（揺れるのでスプライトにする）
Art.makeTree = (q, seed, o) => {
  o = o || {};
  const s = o.size || 1;
  const w = 260 * s, h = 360 * s;
  const c = makeCanvas(w * q, h * q), g = c.getContext('2d');
  g.scale(q, q);
  const R = rng(seed);
  const bx = w / 2, by = h - 4;
  // 幹
  g.fillStyle = lin(g, bx - 18 * s, 0, bx + 18 * s, 0, [0, '#5a3d26', 0.45, '#8a6141', 1, '#4a311e']);
  g.beginPath();
  g.moveTo(bx - 20 * s, by); g.quadraticCurveTo(bx - 10 * s, by - 90 * s, bx - 9 * s, by - 170 * s);
  g.lineTo(bx + 9 * s, by - 170 * s); g.quadraticCurveTo(bx + 10 * s, by - 90 * s, bx + 22 * s, by); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(40,25,12,0.35)'; g.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) { const xx = bx - 8 * s + R() * 16 * s; g.beginPath(); g.moveTo(xx, by - 10); g.lineTo(xx + (R() - 0.5) * 4, by - 60 * s - R() * 80 * s); g.stroke(); }
  // 枝
  g.strokeStyle = '#6b4a30'; g.lineCap = 'round';
  [[-1, 150], [1, 135], [-1, 190], [1, 200]].forEach(([d, yy]) => {
    g.lineWidth = 7 * s; g.beginPath(); g.moveTo(bx, by - yy * s); g.quadraticCurveTo(bx + d * 30 * s, by - (yy + 20) * s, bx + d * 60 * s, by - (yy + 50) * s); g.stroke();
  });
  // 葉
  const dark = o.dark || '#2f7a35', mid = o.mid || '#4d9e3f', light = o.light || '#86c95a', hi = o.hi || '#bde58a';
  const cl = [];
  for (let i = 0; i < 16; i++) {
    const a = R() * TAU, rr0 = R();
    cl.push([bx + Math.cos(a) * 80 * s * rr0, by - 235 * s + Math.sin(a) * 70 * s * rr0, (38 + R() * 26) * s]);
  }
  cl.sort((p, q2) => p[1] - q2[1]);
  for (const [x, y, r] of cl) { g.fillStyle = dark; ell(g, x, y + 4, r, r * 0.9); g.fill(); }
  for (const [x, y, r] of cl) {
    g.fillStyle = rad(g, x - r * 0.35, y - r * 0.4, r * 0.1, r * 1.1, [0, light, 0.55, mid, 1, dark]);
    ell(g, x, y, r * 0.93, r * 0.85); g.fill();
  }
  for (let i = 0; i < 90; i++) {
    const [x, y, r] = cl[(R() * cl.length) | 0];
    const a = R() * TAU, d = R() * r * 0.8;
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    g.fillStyle = py < y - r * 0.2 && px < x ? hi : (R() < 0.5 ? light : 'rgba(30,80,30,0.5)');
    ell(g, px, py, 3 * s + R() * 3 * s, 2 * s + R() * 2 * s, R() * 3); g.fill();
  }
  if (o.blossom) {
    for (let i = 0; i < 70; i++) {
      const [x, y, r] = cl[(R() * cl.length) | 0];
      const a = R() * TAU, d = R() * r * 0.85;
      g.fillStyle = R() < 0.5 ? '#ffd1e0' : '#ffb3ca';
      ell(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 3.5 * s, 3 * s); g.fill();
    }
  }
  return { c, w, h, ox: bx, oy: by };
};
Art.drawSprite = (ctx, sp, x, y, ang) => {
  ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang);
  ctx.drawImage(sp.c, -sp.ox, -sp.oy, sp.w, sp.h);
  ctx.restore();
};
Art.makeCloud = (q, seed, s) => {
  const R = rng(seed);
  const w = 260 * s, h = 120 * s;
  const c = makeCanvas(w * q, h * q), g = c.getContext('2d'); g.scale(q, q);
  const blobs = [];
  for (let i = 0; i < 7; i++) blobs.push([40 * s + R() * 180 * s, 70 * s - Math.sin((i / 6) * Math.PI) * 25 * s * R() - 5 * s, (22 + R() * 22) * s]);
  g.fillStyle = 'rgba(160,180,210,0.35)';
  for (const [x, y, r] of blobs) { ell(g, x + 4, y + 8, r, r * 0.8); g.fill(); }
  g.fillStyle = lin(g, 0, 20 * s, 0, 100 * s, [0, '#ffffff', 0.6, '#f4f7fc', 1, '#d5dfee']);
  g.beginPath();
  for (const [x, y, r] of blobs) { g.moveTo(x + r, y); g.ellipse(x, y, r, r * 0.8, 0, 0, TAU); }
  g.fill();
  return { c, w, h, ox: 0, oy: 0 };
};

// ---------- こねこ ----------
Art.kitten = (ctx, x, y, o) => {
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y);
  const sc = (o.scale == null ? 1 : o.scale) * 1.2;
  ctx.scale(sc * (o.face || 1), sc * (o.squash || 1));
  if (o.rot) ctx.rotate(o.rot);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  const mv = o.moving, ph = o.phase || 0;
  const bob = mv ? -Math.abs(Math.sin(ph)) * 2.4 : Math.sin(t * 2) * 0.5;
  const fur = '#f3a35c', furD = '#d9813a', furL = '#ffd29c', cream = '#fff4e4';
  // しっぽ
  ctx.save(); ctx.translate(-21, -21 + bob);
  ctx.rotate(-0.5 + Math.sin(t * 2.3) * 0.3 + (mv ? 0.25 : 0) + (o.air ? -0.6 : 0));
  ctx.lineCap = 'round';
  ctx.strokeStyle = furD; ctx.lineWidth = 7.5;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-16, -4, -14, -20); ctx.quadraticCurveTo(-12, -32, -3, -33); ctx.stroke();
  ctx.strokeStyle = fur; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -1); ctx.quadraticCurveTo(-15, -5, -13, -20); ctx.quadraticCurveTo(-11, -30, -3, -31); ctx.stroke();
  ctx.restore();
  // 足
  const leg = (lx, p, near) => {
    const sw = mv ? Math.sin(ph + p) * 5 : 0;
    const lift = mv ? Math.max(0, -Math.cos(ph + p)) * 3 : 0;
    ctx.fillStyle = near ? fur : furD;
    rr(ctx, lx + sw - 4, -13 + bob * 0.4 - lift, 8, 13 - (o.air ? 3 : 0), 4); ctx.fill();
    ctx.fillStyle = cream; ell(ctx, lx + sw, -1.5 - lift, 4.2, 2.4); ctx.fill();
  };
  leg(-14, Math.PI, false); leg(12, 0, false);
  // 体
  ctx.fillStyle = rad(ctx, 0, -28 + bob, 2, 30, [0, furL, 0.5, fur, 1, furD], -2, -20 + bob);
  ell(ctx, -2, -20 + bob, 23, 13.5); ctx.fill();
  ctx.fillStyle = cream; ell(ctx, 4, -12 + bob, 13, 5.5); ctx.fill();
  ctx.strokeStyle = 'rgba(190,100,40,0.55)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-12 + i * 8, -20 + bob, 9, -2.1, -1.4); ctx.stroke(); }
  leg(-8, 0, true); leg(17, Math.PI, true);
  // 頭
  const hx = 19, hy = -34 + bob + (o.look || 0) * -2;
  ctx.save(); ctx.translate(hx, hy); ctx.rotate((o.look || 0) * -0.35 + (o.tilt || 0));
  const ear = (a, b, c2, d) => {
    ctx.fillStyle = fur; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(c2[0], c2[1]); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffb3b3'; ctx.beginPath();
    ctx.moveTo(lerp(a[0], b[0], 0.25) + d, lerp(a[1], b[1], 0.25) + 2); ctx.lineTo(lerp(b[0], c2[0], 0.1), b[1] + 5); ctx.lineTo(lerp(c2[0], b[0], 0.25) - d, lerp(c2[1], b[1], 0.25) + 1); ctx.closePath(); ctx.fill();
  };
  ear([-13, -6], [-10, -24], [-1, -12], 1); ear([1, -13], [11, -25], [14, -5], 0);
  ctx.fillStyle = rad(ctx, -4, -7, 2, 20, [0, furL, 0.6, fur, 1, furD]);
  ell(ctx, 0, 0, 16.5, 14.5); ctx.fill();
  ctx.strokeStyle = 'rgba(190,100,40,0.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-2, -14); ctx.lineTo(-1, -8); ctx.moveTo(3, -14); ctx.lineTo(3, -9); ctx.stroke();
  ctx.fillStyle = cream; ell(ctx, 6, 6, 8.5, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,140,150,0.35)'; ell(ctx, 12, 4, 3.5, 2.2); ctx.fill(); ell(ctx, -6, 4, 3.5, 2.2); ctx.fill();
  // 目
  const blink = o.blink;
  const eye = (ex, ey) => {
    if (blink) {
      ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(ex, ey, 3, 0.2, Math.PI - 0.2); ctx.stroke(); return;
    }
    ctx.fillStyle = '#2b2018'; ell(ctx, ex, ey, 3.3, 4.3); ctx.fill();
    ctx.fillStyle = '#fff'; ell(ctx, ex - 1, ey - 1.6, 1.4, 1.4); ctx.fill();
    ell(ctx, ex + 1.2, ey + 1.6, 0.6, 0.6); ctx.fill();
  };
  if (o.happy) {
    ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-1, 0, 3, Math.PI + 0.3, -0.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(9, 0, 3, Math.PI + 0.3, -0.3); ctx.stroke();
  } else { eye(-1, -1); eye(9.5, -1); }
  ctx.fillStyle = '#ff8f9a'; ctx.beginPath(); ctx.moveTo(4.5, 3.5); ctx.lineTo(8.5, 3.5); ctx.lineTo(6.5, 6); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#7a4a3a'; ctx.lineWidth = 1.1;
  ctx.beginPath(); ctx.moveTo(6.5, 6); ctx.quadraticCurveTo(5, 9, 3, 8); ctx.moveTo(6.5, 6); ctx.quadraticCurveTo(8, 9, 10, 8); ctx.stroke();
  if (o.mouth) { ctx.fillStyle = '#c0505a'; ell(ctx, 6.5, 9.5, 2.2, 2.2 * o.mouth); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(12, 6); ctx.lineTo(24, 4); ctx.moveTo(12, 7.5); ctx.lineTo(24, 9);
  ctx.moveTo(1, 6); ctx.lineTo(-10, 4); ctx.moveTo(1, 7.5); ctx.lineTo(-10, 9);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
};

// ---------- 電池 ----------
Art.battery = (ctx, x, y, o) => {
  o = o || {};
  const t = o.t || 0;
  ctx.save(); ctx.translate(x, y);
  if (o.glow) {
    const p = 0.75 + 0.25 * Math.sin(t * 4);
    ctx.fillStyle = rad(ctx, 0, -24, 4, 52 * p, [0, 'rgba(255,250,190,' + (0.75 * o.glow) + ')', 1, 'rgba(255,240,150,0)']);
    ctx.fillRect(-60, -84, 120, 120);
  }
  if (o.ang) { ctx.translate(0, -22); ctx.rotate(o.ang); ctx.translate(0, 22); }
  const s = o.s || 1; ctx.scale(s, s);
  // 影
  if (!o.noShadow) { ctx.fillStyle = 'rgba(0,0,0,0.18)'; ell(ctx, 0, 0, 13, 3); ctx.fill(); }
  const cyl = (a, b, c) => lin(ctx, -11, 0, 11, 0, [0, a, 0.35, b, 0.55, b, 1, c]);
  ctx.fillStyle = cyl('#1d5b33', '#4fc27a', '#164a29');
  rr(ctx, -11, -40, 22, 40, 4); ctx.fill();
  ctx.fillStyle = cyl('#9a6b1e', '#f6cf6a', '#7d5512');
  rr(ctx, -11, -40, 22, 13, 4); ctx.fill();
  ctx.fillRect(-11, -31, 22, 4);
  ctx.fillStyle = cyl('#888', '#f2f2f2', '#777');
  rr(ctx, -5, -45, 10, 6, 2); ctx.fill();
  ctx.fillStyle = cyl('#777', '#e8e8e8', '#666');
  rr(ctx, -10, -3, 20, 3, 1.5); ctx.fill();
  // 雷マーク
  ctx.fillStyle = '#fff36b';
  ctx.beginPath(); ctx.moveTo(2, -24); ctx.lineTo(-5, -12); ctx.lineTo(0, -12); ctx.lineTo(-2, -4); ctx.lineTo(5, -16); ctx.lineTo(0, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, -6, -38, 3, 34, 1.5); ctx.fill();
  ctx.restore();
};

// ---------- 光の輪の扉（テレポーター） ----------
Art.teleporter = (ctx, x, y, p, t) => {
  ctx.save(); ctx.translate(x, y);
  // 足元の光
  if (p > 0) {
    ctx.fillStyle = rad(ctx, 0, 0, 5, 150, [0, 'rgba(190,250,255,' + 0.55 * p + ')', 1, 'rgba(190,250,255,0)']);
    ell(ctx, 0, 0, 150, 34); ctx.fill();
  }
  // 台
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ell(ctx, 2, 4, 74, 13); ctx.fill();
  ctx.fillStyle = lin(ctx, 0, -14, 0, 6, [0, '#e4e8ec', 0.5, '#b5bcc4', 1, '#7f8790']);
  ell(ctx, 0, -3, 70, 12); ctx.fill();
  ctx.fillStyle = lin(ctx, -60, 0, 60, 0, [0, '#c9d0d6', 0.5, '#f4f6f8', 1, '#aab2ba']);
  ell(ctx, 0, -8, 62, 9); ctx.fill();
  const cy = -100, rx = 52, ry = 86;
  // 内側
  if (p > 0) {
    ctx.save();
    ell(ctx, 0, cy, rx - 4, ry - 4); ctx.clip();
    ctx.fillStyle = rad(ctx, 0, cy, 4, ry, [0, 'rgba(255,255,255,' + 0.95 * p + ')', 0.35, 'rgba(170,245,255,' + 0.8 * p + ')', 1, 'rgba(90,170,255,' + 0.35 * p + ')']);
    ctx.fillRect(-rx, cy - ry, rx * 2, ry * 2);
    ctx.globalAlpha = 0.55 * p;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const a = t * 1.6 + i * TAU / 4;
      ctx.beginPath(); ctx.ellipse(0, cy, rx * 0.65, ry * 0.65, 0, a, a + 1.2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, cy, rx * 0.35, ry * 0.35, 0, -a * 1.3, -a * 1.3 + 1); ctx.stroke();
    }
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(210,225,240,0.18)'; ell(ctx, 0, cy, rx - 4, ry - 4); ctx.fill();
  }
  // 輪
  if (p > 0) {
    ctx.strokeStyle = 'rgba(160,240,255,' + 0.25 * p + ')'; ctx.lineWidth = 34;
    ell(ctx, 0, cy, rx, ry); ctx.stroke();
    ctx.strokeStyle = 'rgba(200,250,255,' + 0.4 * p + ')'; ctx.lineWidth = 22;
    ell(ctx, 0, cy, rx, ry); ctx.stroke();
  }
  ctx.strokeStyle = lin(ctx, -rx, cy - ry, rx, cy + ry, [0, '#f0f3f6', 0.5, '#9aa5b0', 1, '#d9dee3']);
  ctx.lineWidth = 12; ell(ctx, 0, cy, rx, ry); ctx.stroke();
  ctx.strokeStyle = p > 0 ? 'rgba(235,255,255,' + (0.6 + 0.4 * p) + ')' : 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 3; ell(ctx, 0, cy, rx - 2, ry - 2); ctx.stroke();
  // ランプ
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * TAU;
    const lx = Math.cos(a) * rx, ly = cy + Math.sin(a) * ry;
    const on = p > 0 ? (0.6 + 0.4 * Math.sin(t * 5 - i)) * p : 0;
    ctx.fillStyle = on > 0 ? 'rgba(255,255,220,' + (0.35 + on * 0.65) + ')' : '#8d98a3';
    ell(ctx, lx, ly, 4, 4); ctx.fill();
  }
  // 支柱
  ctx.fillStyle = lin(ctx, -10, 0, 10, 0, [0, '#8e98a2', 0.5, '#e6eaee', 1, '#7d8791']);
  rr(ctx, -40, -30, 12, 24, 3); ctx.fill(); rr(ctx, 28, -30, 12, 24, 3); ctx.fill();
  ctx.restore();
};
// 電池の台座
Art.pedestal = (ctx, x, y, fill, t) => {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ell(ctx, 3, 2, 32, 6); ctx.fill();
  ctx.fillStyle = lin(ctx, -26, 0, 26, 0, [0, '#9aa3ab', 0.45, '#eef1f3', 1, '#8a939c']);
  rr(ctx, -26, -58, 52, 58, 6); ctx.fill();
  ctx.fillStyle = lin(ctx, 0, -64, 0, -54, [0, '#f5f7f9', 1, '#aeb6be']);
  rr(ctx, -30, -64, 60, 10, 4); ctx.fill();
  ctx.fillStyle = '#3c434a'; rr(ctx, -14, -62, 28, 7, 3); ctx.fill();
  // ランプ
  const on = fill >= 1;
  ctx.fillStyle = on ? rad(ctx, 0, -30, 1, 12, [0, '#ffffff', 0.4, '#8dffb0', 1, '#33c46a']) : '#6d757d';
  ell(ctx, 0, -30, 8, 8); ctx.fill();
  if (on) { ctx.fillStyle = rad(ctx, 0, -30, 4, 40, [0, 'rgba(140,255,180,0.5)', 1, 'rgba(140,255,180,0)']); ell(ctx, 0, -30, 40, 40); ctx.fill(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 1.5; ell(ctx, 0, -30, 8, 8); ctx.stroke();
  // 置き場のヒント
  if (fill <= 0) {
    const b = Math.sin(t * 3) * 4;
    ctx.globalAlpha = 0.45 + 0.2 * Math.sin(t * 3);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    rr(ctx, -11, -110 + b, 22, 40, 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(-8, -64 + b * 0.5); ctx.lineTo(8, -64 + b * 0.5); ctx.lineTo(0, -56 + b * 0.5); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
};
Art.cable = (ctx, x0, x1, y, p, t) => {
  ctx.strokeStyle = 'rgba(60,66,72,0.85)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y - 4); ctx.lineTo(x1, y - 4); ctx.stroke();
  if (p > 0) {
    const L = x1 - x0, hx = x0 + L * Math.min(1, p);
    ctx.strokeStyle = 'rgba(150,255,200,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x0, y - 4); ctx.lineTo(hx, y - 4); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      const px = x0 + ((t * 120 + i * L / 3) % L);
      if (px > hx) continue;
      ctx.fillStyle = 'rgba(220,255,235,0.9)'; ell(ctx, px, y - 4, 4, 3); ctx.fill();
    }
  }
};

// ---------- UI ----------
Art.hand = (ctx, x, y, s, press) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.35);
  const sk = '#ffd8b8', ln = '#c98d68';
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; rr(ctx, -6, 10, 44, 46, 16); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = ln; ctx.fillStyle = sk;
  const dy = press ? 4 : 0;
  rr(ctx, -9, -2 + dy, 18, 48, 9); ctx.fill(); ctx.stroke();
  rr(ctx, -12, 26, 46, 40, 15); ctx.fill(); ctx.stroke();
  rr(ctx, 8, 22, 14, 22, 7); ctx.fill(); ctx.stroke();
  rr(ctx, 20, 26, 13, 20, 6.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = sk; ctx.fillRect(-7, 28, 14, 10);
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; rr(ctx, -4, 2 + dy, 5, 12, 2.5); ctx.fill();
  ctx.restore();
  if (press) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3;
    ell(ctx, x, y, 22 * s, 22 * s); ctx.stroke();
  }
};
Art.button = (ctx, x, y, r, icon, pulse, alpha) => {
  ctx.save(); ctx.translate(x, y);
  ctx.globalAlpha = alpha == null ? 1 : alpha;
  const sc = 1 + (pulse || 0) * 0.08;
  ctx.scale(sc, sc);
  if (pulse) { ctx.fillStyle = 'rgba(255,255,255,' + 0.35 * pulse + ')'; ell(ctx, 0, 0, r * 1.35, r * 1.35); ctx.fill(); }
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ell(ctx, 0, 5, r, r); ctx.fill();
  ctx.fillStyle = rad(ctx, -r * 0.3, -r * 0.4, 2, r * 1.2, [0, '#ffffff', 0.7, '#f2f5f8', 1, '#d4dbe2']);
  ell(ctx, 0, 0, r, r); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ell(ctx, 0, 0, r - 1, r - 1); ctx.stroke();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const col = '#ff8a3d';
  if (icon === 'rotate') {
    // 小さな写真が回る
    ctx.save(); ctx.rotate(-0.25);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9aa6b2'; ctx.lineWidth = 2;
    rr(ctx, -12, -11, 24, 22, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8fd0ff'; ctx.fillRect(-9, -8, 18, 11);
    ctx.fillStyle = '#6cc04a'; ctx.fillRect(-9, 0, 18, 3);
    ctx.restore();
    ctx.strokeStyle = col; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, -0.3, -Math.PI * 1.25, true); ctx.stroke();
    const a = -Math.PI * 1.25, ax = Math.cos(a) * r * 0.62, ay = Math.sin(a) * r * 0.62;
    ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(ax - 9, ay - 3); ctx.lineTo(ax + 7, ay - 7); ctx.lineTo(ax + 3, ay + 9); ctx.closePath(); ctx.fill();
  } else if (icon === 'rewind') {
    ctx.strokeStyle = '#4aa8ff'; ctx.lineWidth = 5.5;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.6, Math.PI * 0.75, Math.PI * 2.35); ctx.stroke();
    const a = Math.PI * 0.75, ax = Math.cos(a) * r * 0.6, ay = Math.sin(a) * r * 0.6;
    ctx.fillStyle = '#4aa8ff'; ctx.beginPath();
    ctx.moveTo(ax - 10, ay + 2); ctx.lineTo(ax + 4, ay - 10); ctx.lineTo(ax + 6, ay + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#4aa8ff';
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(0, -7); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(10, -7); ctx.lineTo(10, 7); ctx.closePath(); ctx.fill();
  } else if (icon === 'play') {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.moveTo(-r * 0.28, -r * 0.4); ctx.lineTo(r * 0.45, 0); ctx.lineTo(-r * 0.28, r * 0.4); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
};
// 写真（ポラロイド風のふち）
Art.polaroid = (ctx, img, w, h, o) => {
  o = o || {};
  const b = o.border == null ? Math.max(6, Math.min(w, h) * 0.06) : o.border;
  const bb = o.bottom == null ? b * 3 : o.bottom;
  ctx.fillStyle = 'rgba(0,0,0,' + (o.shadow == null ? 0.22 : o.shadow) + ')';
  rr(ctx, -w / 2 - b + 5, -h / 2 - b + 8, w + 2 * b, h + b + bb, 4); ctx.fill();
  ctx.fillStyle = lin(ctx, 0, -h / 2 - b, 0, h / 2 + bb, [0, '#ffffff', 1, '#f1efe9']);
  rr(ctx, -w / 2 - b, -h / 2 - b, w + 2 * b, h + b + bb, 4); ctx.fill();
  if (img) ctx.drawImage(img, -w / 2, -h / 2, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1; ctx.strokeRect(-w / 2, -h / 2, w, h);
};

// ---------- 生き物・小物 ----------
Art.butterfly = (ctx, x, y, t, c1, c2) => {
  const f = Math.abs(Math.sin(t * 14));
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = c1;
  ell(ctx, -5 * (0.3 + f * 0.7), -4, 7 * (0.3 + f * 0.7), 6, -0.4); ctx.fill();
  ell(ctx, 5 * (0.3 + f * 0.7), -4, 7 * (0.3 + f * 0.7), 6, 0.4); ctx.fill();
  ctx.fillStyle = c2;
  ell(ctx, -4 * (0.3 + f * 0.7), 3, 4.5 * (0.3 + f * 0.7), 4, 0.4); ctx.fill();
  ell(ctx, 4 * (0.3 + f * 0.7), 3, 4.5 * (0.3 + f * 0.7), 4, -0.4); ctx.fill();
  ctx.fillStyle = '#4a3a2a'; rr(ctx, -1.2, -7, 2.4, 13, 1.2); ctx.fill();
  ctx.restore();
};
Art.bird = (ctx, x, y, t, s) => {
  const f = Math.sin(t * 9);
  ctx.strokeStyle = 'rgba(60,70,90,0.75)'; ctx.lineWidth = 2.2 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 10 * s, y - f * 6 * s); ctx.quadraticCurveTo(x - 4 * s, y - 2 * s, x, y + 1 * s);
  ctx.quadraticCurveTo(x + 4 * s, y - 2 * s, x + 10 * s, y - f * 6 * s); ctx.stroke();
};
Art.balloon = (ctx, x, y, c, t) => {
  ctx.strokeStyle = 'rgba(90,90,90,0.6)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x, y + 24); ctx.quadraticCurveTo(x + Math.sin(t * 3) * 6, y + 45, x, y + 70); ctx.stroke();
  ctx.fillStyle = rad(ctx, x - 6, y - 8, 2, 30, [0, '#ffffff', 0.25, c, 1, c]);
  ell(ctx, x, y, 18, 23); ctx.fill();
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 4, y + 25); ctx.lineTo(x + 4, y + 25); ctx.lineTo(x, y + 21); ctx.fill();
};
Art.star = (ctx, x, y, r, c) => {
  ctx.fillStyle = c; ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr0 = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr0, y + Math.sin(a) * rr0);
  }
  ctx.closePath(); ctx.fill();
};
Art.sparkle = (ctx, x, y, r, a) => {
  ctx.fillStyle = 'rgba(255,255,240,' + a + ')';
  ctx.beginPath();
  ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill();
};
// 板の床
Art.woodFloor = (ctx, x0, x1, y, yb, seed, c0, c1) => {
  const R = rng(seed);
  ctx.fillStyle = lin(ctx, 0, y, 0, yb, [0, c0, 1, c1]);
  ctx.fillRect(x0, y, x1 - x0, yb - y);
  const rows = 6, rh = (yb - y) / rows;
  for (let r = 0; r < rows; r++) {
    const yy = y + r * rh;
    ctx.fillStyle = 'rgba(60,30,10,0.18)'; ctx.fillRect(x0, yy, x1 - x0, 1.5);
    let x = x0 - R() * 200;
    while (x < x1) {
      const L = 160 + R() * 180;
      ctx.fillStyle = 'rgba(255,240,220,' + (R() * 0.08) + ')'; ctx.fillRect(x, yy + 1.5, L, rh - 1.5);
      ctx.fillStyle = 'rgba(60,30,10,0.2)'; ctx.fillRect(x + L, yy, 1.5, rh);
      ctx.strokeStyle = 'rgba(90,50,20,0.08)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x + 10, yy + rh * 0.5); ctx.quadraticCurveTo(x + L * 0.5, yy + rh * 0.3, x + L - 10, yy + rh * 0.6); ctx.stroke();
      x += L;
    }
  }
  ctx.fillStyle = lin(ctx, 0, y, 0, y + 30, [0, 'rgba(255,255,255,0.18)', 1, 'rgba(255,255,255,0)']);
  ctx.fillRect(x0, y, x1 - x0, 30);
};
Art.stripes = (ctx, x0, x1, y0, y1, c0, c1, w) => {
  ctx.fillStyle = c0; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.fillStyle = c1;
  for (let x = Math.floor(x0 / (w * 2)) * w * 2; x < x1; x += w * 2) ctx.fillRect(x, y0, w, y1 - y0);
};
Art.windowFrame = (ctx, x, y, w, h, drawOutside) => {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  drawOutside(ctx);
  // ガラスの反射
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath(); ctx.moveTo(x + w * 0.1, y); ctx.lineTo(x + w * 0.35, y); ctx.lineTo(x + w * 0.05, y + h); ctx.lineTo(x - w * 0.2, y + h); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x - 10, y + h + 10, w + 20, 6);
  ctx.strokeStyle = '#fbfaf6'; ctx.lineWidth = 12; ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h * 0.45); ctx.lineTo(x + w, y + h * 0.45); ctx.stroke();
  ctx.fillStyle = lin(ctx, 0, y + h, 0, y + h + 14, [0, '#ffffff', 1, '#d9d6cf']);
  ctx.fillRect(x - 16, y + h + 2, w + 32, 12);
};
