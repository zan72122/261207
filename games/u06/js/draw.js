'use strict';
// ---- 物（バケツ・木箱・マット・かさ）と生きもの、足あとの絵 ----
const FP = {
  bucket: { hw: 72, hd: 72, h: 92, rb: 78 },
  crate: { hw: 100, hd: 75, h: 100, rb: 118 },
  mat: { hw: 115, hd: 80, h: 8, rb: 128 },
  umbrella: { hw: 118, hd: 118, h: 84, rb: 120 }
};
function umbTips(x, y, R) {
  const t = [];
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16; t.push({ a, x: x + Math.cos(a) * R, y: y + Math.sin(a) * R * K }); }
  return t;
}
function fpPath(c, kind, x, y, grow) {
  const g = grow || 0;
  c.beginPath();
  if (kind === 'bucket') c.ellipse(x, y, 72 + g, (72 + g) * K, 0, 0, TAU);
  else if (kind === 'crate') c.rect(x - 100 - g, y - (75 + g) * K, 200 + 2 * g, (150 + 2 * g) * K);
  else if (kind === 'mat') c.rect(x - 115 - g, y - (80 + g) * K, 230 + 2 * g, (160 + 2 * g) * K);
  else {
    const t = umbTips(x, y, 118 + g);
    c.moveTo(t[0].x, t[0].y);
    for (let i = 0; i < 8; i++) {
      const b = t[(i + 1) % 8], am = t[i].a + TAU / 16, r = (118 + g) * 0.86;
      c.quadraticCurveTo(x + Math.cos(am) * r, y + Math.sin(am) * r * K, b.x, b.y);
    }
    c.closePath();
  }
}
function fpInside(kind, lx, ly, m) {
  m = m || 0;
  if (kind === 'bucket') return lx * lx + ly * ly < (72 - m) * (72 - m);
  if (kind === 'crate') return Math.abs(lx) < 100 - m && Math.abs(ly) < 75 - m;
  if (kind === 'mat') return Math.abs(lx) < 115 - m && Math.abs(ly) < 80 - m;
  return lx * lx + ly * ly < (104 - m) * (104 - m);
}
function fpEdge(kind, a) {
  const ca = Math.abs(Math.cos(a)) || 1e-6, sa = Math.abs(Math.sin(a)) || 1e-6;
  if (kind === 'bucket') return 72;
  if (kind === 'crate') return Math.min(100 / ca, 75 / sa);
  if (kind === 'mat') return Math.min(115 / ca, 80 / sa);
  return 106;
}
function bead(c, x, y, r) {
  c.fillStyle = 'rgba(0,0,0,0.12)'; ell(c, x + r * 0.2, y + r * 0.3, r, r * 0.8); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.3)'; ell(c, x, y, r, r * 0.8); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.95)'; circ(c, x - r * 0.35, y - r * 0.3, r * 0.32); c.fill();
}
// --- 影 ---
function drawShadow(c, o) {
  const f = FP[o.kind], L = o.lift;
  const a = 0.34 * (1 - clamp(L / 120, 0, 0.7));
  const s = 1 + L / 160;
  const g = c.createRadialGradient(o.x, o.y - 4, 4, o.x, o.y - 4, f.hw * 1.08 * s);
  g.addColorStop(0, 'rgba(45,35,28,' + a + ')'); g.addColorStop(0.75, 'rgba(45,35,28,' + (a * 0.6) + ')'); g.addColorStop(1, 'rgba(45,35,28,0)');
  c.save(); c.translate(0, o.y - 4); c.scale(1, K * f.hd / f.hw); c.translate(0, -(o.y - 4));
  c.fillStyle = g; circ(c, o.x, o.y - 4, f.hw * 1.08 * s); c.fill();
  c.restore();
}
// --- 赤いバケツ（さかさ）---
function drawBucket(c, x, y, L) {
  const R = 72, r = 52, h = 92, yb = y - L, yt = yb - h, kb = R * K, kt = r * K;
  c.beginPath(); c.moveTo(x - R, yb); c.lineTo(x - r, yt); c.ellipse(x, yt, r, kt, 0, Math.PI, TAU); c.lineTo(x + R, yb); c.ellipse(x, yb, R, kb, 0, 0, Math.PI); c.closePath();
  const g = c.createLinearGradient(x - R, 0, x + R, 0);
  g.addColorStop(0, '#93201c'); g.addColorStop(0.18, '#cf3d33'); g.addColorStop(0.36, '#f46e5f'); g.addColorStop(0.47, '#e95443'); g.addColorStop(0.78, '#c9372d'); g.addColorStop(1, '#801816');
  c.fillStyle = g; c.fill();
  c.lineWidth = 7; c.strokeStyle = 'rgba(120,15,15,0.3)'; c.beginPath(); c.ellipse(x, yb - 7, R - 2, kb, 0, 0.05, Math.PI - 0.05); c.stroke();
  c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,200,190,0.4)'; c.beginPath(); c.ellipse(x, yb - 12, R - 3.6, kb, 0, 0.12, Math.PI - 0.12); c.stroke();
  const g2 = c.createRadialGradient(x - 14, yt - 4, 4, x, yt, r);
  g2.addColorStop(0, '#f6826f'); g2.addColorStop(1, '#c73b31');
  c.fillStyle = g2; ell(c, x, yt, r, kt); c.fill();
  c.strokeStyle = 'rgba(110,15,15,0.35)'; c.lineWidth = 1.5; ell(c, x, yt + 1, r - 9, kt - 5); c.stroke();
  c.strokeStyle = 'rgba(255,215,205,0.55)'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, yt, r, kt, 0, 0.1, Math.PI - 0.1); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.22)'; ell(c, x + 8, yt + 2, 18, 5); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.moveTo(x - 38, yb - 14); c.lineTo(x - 29, yb - 14); c.lineTo(x - 22, yt + 8); c.lineTo(x - 28, yt + 8); c.closePath(); c.fill();
  bead(c, x + 22, yb - 40, 3); bead(c, x - 8, yb - 62, 2.4); bead(c, x + 40, yb - 22, 2.2); bead(c, x - 18, yt + 1, 2.6); bead(c, x + 30, yt - 3, 2);
  const cy = yb + 34 + Math.min(L, 40) * 0.35;
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(40,30,30,0.25)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x - R + 6, yb - 24); c.quadraticCurveTo(x, cy + 2, x + R - 6, yb - 24); c.stroke();
  c.strokeStyle = '#f1efe6'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(x - R + 6, yb - 25); c.quadraticCurveTo(x, cy, x + R - 6, yb - 25); c.stroke();
  c.fillStyle = '#b52d26'; circ(c, x - R + 6, yb - 25, 4); c.fill(); circ(c, x + R - 6, yb - 25, 4); c.fill();
}
// --- 木箱（さかさ）---
function drawCrate(c, x, y, L) {
  const hw = 100, hb = 93, d2 = 75 * K, h = 100;
  const yf = y + d2 - L, yk = y - d2 - L, tf = yf - h, tk = yk - h;
  c.fillStyle = '#3b2b1f';
  c.beginPath(); c.moveTo(x - hb, tk); c.lineTo(x + hb, tk); c.lineTo(x + hw, tf); c.lineTo(x - hw, tf); c.closePath(); c.fill();
  const n = 5, gap = 8, sl = (150 - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) {
    const d0 = i * (sl + gap), d1 = d0 + sl;
    const ya = tk + d0 * K, yb = tk + d1 * K, wa = lerp(hb, hw, d0 / 150), wb = lerp(hb, hw, d1 / 150);
    const g = c.createLinearGradient(0, ya, 0, yb); g.addColorStop(0, '#caa071'); g.addColorStop(1, '#a87b4d');
    c.fillStyle = g; c.beginPath(); c.moveTo(x - wa, ya); c.lineTo(x + wa, ya); c.lineTo(x + wb, yb); c.lineTo(x - wb, yb); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(105,68,38,0.35)'; c.lineWidth = 0.8;
    c.beginPath(); c.moveTo(x - wa + 10, ya + (yb - ya) * 0.4); c.bezierCurveTo(x - 30, ya + (yb - ya) * 0.2, x + 20, ya + (yb - ya) * 0.7, x + wa - 14, ya + (yb - ya) * 0.5); c.stroke();
    c.fillStyle = 'rgba(255,240,215,0.35)'; c.fillRect(x - wb, yb - 1.2, 2 * wb, 1.2);
    c.fillStyle = 'rgba(70,45,25,0.18)'; ell(c, x - 30 + i * 13, ya + (yb - ya) * 0.5, 16, (yb - ya) * 0.35); c.fill();
  }
  c.fillStyle = '#2e2118'; c.fillRect(x - hw, tf, 2 * hw, h);
  const gp = 7, ph = (h - 2 * gp) / 3;
  for (let i = 0; i < 3; i++) {
    const y0 = tf + i * (ph + gp);
    const g = c.createLinearGradient(0, y0, 0, y0 + ph); g.addColorStop(0, '#b98a58'); g.addColorStop(1, '#8e6339');
    c.fillStyle = g; c.fillRect(x - hw, y0, 2 * hw, ph);
    c.strokeStyle = 'rgba(95,60,32,0.4)'; c.lineWidth = 0.9;
    for (let k = 0; k < 2; k++) { c.beginPath(); c.moveTo(x - hw + 18, y0 + 8 + k * 10); c.bezierCurveTo(x - 20, y0 + 4 + k * 12, x + 30, y0 + 14 + k * 6, x + hw - 18, y0 + 9 + k * 9); c.stroke(); }
    c.fillStyle = 'rgba(255,235,205,0.3)'; c.fillRect(x - hw, y0, 2 * hw, 1.5);
    c.fillStyle = 'rgba(40,25,15,0.25)'; c.fillRect(x - hw, y0 + ph - 2, 2 * hw, 2);
  }
  [-1, 1].forEach(s => {
    const px = x + s * (hw - 9) - 9;
    const g = c.createLinearGradient(px, 0, px + 18, 0); g.addColorStop(0, '#a87a4a'); g.addColorStop(1, '#8a5f36');
    c.fillStyle = g; c.fillRect(px, tf, 18, h);
    c.fillStyle = 'rgba(255,235,205,0.3)'; c.fillRect(px, tf, 1.5, h);
    c.fillStyle = '#4a4440';
    for (let i = 0; i < 3; i++) { circ(c, px + 9, tf + 10 + i * (ph + gp), 1.6); c.fill(); }
  });
  c.fillStyle = 'rgba(40,25,15,0.25)'; c.fillRect(x - hw, yf - 3, 2 * hw, 3);
  c.fillStyle = 'rgba(255,255,255,0.12)';
  c.beginPath(); c.moveTo(x - 40, tk); c.lineTo(x - 10, tk); c.lineTo(x - 30, tf); c.lineTo(x - 64, tf); c.closePath(); c.fill();
  bead(c, x + 30, tk + 20, 2.4); bead(c, x - 50, tk + 50, 2); bead(c, x + 60, tf + 20, 2.2);
}
// --- ゴムマット（穴あき）---
function drawMat(c, x, y, L) {
  const hw = 115, d2 = 80 * K, t = 7, yt = y - L - t;
  c.fillStyle = '#2f6048'; c.fillRect(x - hw, yt + d2, 2 * hw, t);
  const g = c.createLinearGradient(0, yt - d2, 0, yt + d2);
  g.addColorStop(0, '#7cbc98'); g.addColorStop(0.3, '#58a07c'); g.addColorStop(1, '#45896a');
  c.fillStyle = g; c.fillRect(x - hw, yt - d2, 2 * hw, 2 * d2);
  c.strokeStyle = 'rgba(255,255,255,0.07)'; c.lineWidth = 1;
  for (let i = -hw + 8; i < hw; i += 10) { c.beginPath(); c.moveTo(x + i, yt - d2); c.lineTo(x + i - 8, yt + d2); c.stroke(); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
    const hx = x - hw + (i + 0.5) * (2 * hw / 6), hy = yt - d2 + (j + 0.5) * (2 * d2 / 4);
    c.fillStyle = 'rgba(64,50,40,0.92)'; ell(c, hx, hy, 9, 9 * K); c.fill();
    c.strokeStyle = 'rgba(30,72,52,0.95)'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(hx, hy, 8, 8 * K, 0, Math.PI, TAU); c.stroke();
    c.strokeStyle = 'rgba(200,240,215,0.35)'; c.lineWidth = 1; c.beginPath(); c.ellipse(hx, hy, 9.5, 9.5 * K, 0, 0.2, Math.PI - 0.2); c.stroke();
  }
  c.strokeStyle = 'rgba(28,70,48,0.7)'; c.lineWidth = 2; c.strokeRect(x - hw + 1, yt - d2 + 1, 2 * hw - 2, 2 * d2 - 2);
  const s = c.createLinearGradient(0, yt - d2, 0, yt + d2);
  s.addColorStop(0, 'rgba(255,255,255,0.3)'); s.addColorStop(0.5, 'rgba(255,255,255,0)');
  c.fillStyle = s; c.fillRect(x - hw, yt - d2, 2 * hw, 2 * d2);
  bead(c, x - 60, yt - 6, 2.4); bead(c, x + 34, yt + 12, 2.2); bead(c, x + 80, yt - 20, 2);
}
// --- 黄色いかさ（ひらいたまま）---
function drawUmbrella(c, x, y, L) {
  const R = 118, h = 84, yb = y - L, ax = x, ay = yb - h;
  const tips = umbTips(x, yb, R);
  const ctrl = a => ({ x: x + Math.cos(a) * R * 0.74, y: yb + Math.sin(a) * R * 0.74 * K - h });
  const panels = [];
  for (let i = 0; i < 8; i++) panels.push({ i, j: (i + 1) % 8, am: tips[i].a + TAU / 16 });
  panels.sort((p, q) => Math.sin(p.am) - Math.sin(q.am));
  panels.forEach(p => {
    const A = tips[p.i], B = tips[p.j], ca = ctrl(A.a), cb = ctrl(B.a);
    const sc = { x: x + Math.cos(p.am) * R * 0.9, y: yb + Math.sin(p.am) * R * 0.9 * K - 5 };
    c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(ca.x, ca.y, A.x, A.y); c.quadraticCurveTo(sc.x, sc.y, B.x, B.y); c.quadraticCurveTo(cb.x, cb.y, ax, ay); c.closePath();
    const lum = 0.86 + 0.13 * Math.sin(p.am) - 0.07 * Math.cos(p.am);
    const base = [252, 206, 48];
    const g = c.createLinearGradient(ax, ay, sc.x, sc.y);
    g.addColorStop(0, rgba(base.map(v => Math.min(255, v * lum * 1.06)))); g.addColorStop(1, rgba(base.map(v => v * lum * 0.9)));
    c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(190,140,20,0.55)'; c.lineWidth = 1; c.stroke();
  });
  tips.forEach(t => { if (Math.sin(t.a) > -0.4) { c.fillStyle = '#5c5650'; circ(c, t.x, t.y - 1, 2.2); c.fill(); } });
  c.fillStyle = 'rgba(255,255,255,0.28)'; ell(c, x - 34, yb - h * 0.6, 28, 10, -0.35); c.fill();
  c.strokeStyle = '#8d8a86'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay + 1); c.lineTo(ax, ay - 9); c.stroke();
  c.fillStyle = '#e9e6e0'; circ(c, ax, ay - 10, 2.6); c.fill();
  bead(c, x + 30, yb - 40, 2.6); bead(c, x - 60, yb - 14, 2.2); bead(c, x + 72, yb - 8, 2); bead(c, x - 12, yb - 58, 2);
}
function drawObject(c, o) {
  const L = o.lift + (o.bounce || 0);
  if (o.kind === 'bucket') drawBucket(c, o.x, o.y, L);
  else if (o.kind === 'crate') drawCrate(c, o.x, o.y, L);
  else if (o.kind === 'mat') drawMat(c, o.x, o.y, L);
  else drawUmbrella(c, o.x, o.y, L);
  if (o.snail) {
    const s = o.snail;
    drawSnail(c, o.x + s.dx, o.y + s.dy - L, s.dir, s.ext + Math.sin(T * 1.3) * 0.06 * s.ext, s.rot, 1.4);
  }
}
// ---- 生きもの ----
const CAT = { fur: '#ec9f55', dark: '#bf6d32', light: '#fcf0e2', ear: '#f2b3a6', nose: '#d98585' };
function drawCat(c, x, y, dir, pose, ph, blink, s) {
  c.save(); c.translate(x, y); c.scale(dir * (s || 1), (s || 1));
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (pose === 'sit') catSit(c, ph, blink);
  else if (pose === 'walk') catWalk(c, ph);
  else catCurl(c, ph);
  c.restore();
}
function catHead(c, hx, hy, blink) {
  c.fillStyle = CAT.fur;
  tri(c, hx - 14, hy - 3, hx - 12, hy - 22, hx - 1, hy - 10); c.fill();
  tri(c, hx + 14, hy - 3, hx + 12, hy - 22, hx + 1, hy - 10); c.fill();
  c.fillStyle = CAT.ear;
  tri(c, hx - 11, hy - 6, hx - 11, hy - 17, hx - 5, hy - 10); c.fill();
  tri(c, hx + 11, hy - 6, hx + 11, hy - 17, hx + 5, hy - 10); c.fill();
  const g = c.createRadialGradient(hx - 4, hy - 5, 2, hx, hy, 17);
  g.addColorStop(0, '#f6b56f'); g.addColorStop(1, CAT.fur);
  c.fillStyle = g; ell(c, hx, hy, 16, 13.5); c.fill();
  c.strokeStyle = CAT.dark; c.lineWidth = 2;
  c.beginPath(); c.moveTo(hx - 5, hy - 12); c.lineTo(hx - 4, hy - 7); c.moveTo(hx, hy - 13); c.lineTo(hx, hy - 7); c.moveTo(hx + 5, hy - 12); c.lineTo(hx + 4, hy - 7); c.stroke();
  c.fillStyle = CAT.light; ell(c, hx - 3.6, hy + 5, 5.2, 4.2); c.fill(); ell(c, hx + 3.6, hy + 5, 5.2, 4.2); c.fill();
  if (blink < 0.2) {
    c.strokeStyle = '#4a3020'; c.lineWidth = 1.5;
    c.beginPath(); c.arc(hx - 6, hy - 2, 3, 0.2, Math.PI - 0.2); c.moveTo(hx + 9, hy - 1); c.arc(hx + 6, hy - 2, 3, 0.2, Math.PI - 0.2); c.stroke();
  } else {
    c.fillStyle = '#c4cc55'; ell(c, hx - 6, hy - 1.5, 3.4, 3.8 * blink); c.fill(); ell(c, hx + 6, hy - 1.5, 3.4, 3.8 * blink); c.fill();
    c.fillStyle = '#1e1a14'; ell(c, hx - 6, hy - 1.5, 1.3, 3.2 * blink); c.fill(); ell(c, hx + 6, hy - 1.5, 1.3, 3.2 * blink); c.fill();
    c.fillStyle = '#fff'; circ(c, hx - 5, hy - 3, 0.8); c.fill(); circ(c, hx + 7, hy - 3, 0.8); c.fill();
  }
  c.fillStyle = CAT.nose; tri(c, hx - 2.2, hy + 2.2, hx + 2.2, hy + 2.2, hx, hy + 4.4); c.fill();
  c.strokeStyle = '#7a4a35'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(hx, hy + 4.4); c.lineTo(hx, hy + 6); c.quadraticCurveTo(hx - 2, hy + 8, hx - 4, hy + 6.5); c.moveTo(hx, hy + 6); c.quadraticCurveTo(hx + 2, hy + 8, hx + 4, hy + 6.5); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 0.7;
  c.beginPath(); c.moveTo(hx - 7, hy + 5); c.lineTo(hx - 20, hy + 3); c.moveTo(hx - 7, hy + 6.5); c.lineTo(hx - 19, hy + 8); c.moveTo(hx + 7, hy + 5); c.lineTo(hx + 20, hy + 3); c.moveTo(hx + 7, hy + 6.5); c.lineTo(hx + 19, hy + 8); c.stroke();
}
function catSit(c, ph, blink) {
  const sw = Math.sin(ph);
  c.strokeStyle = CAT.fur; c.lineWidth = 7.5;
  c.beginPath(); c.moveTo(-14, -6); c.quadraticCurveTo(-28, 4, -6, 3); c.quadraticCurveTo(12, 3, 22 + sw * 3, -3 - Math.abs(sw) * 7); c.stroke();
  c.strokeStyle = CAT.dark; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(4, 0); c.lineTo(4, 6); c.moveTo(13, -1); c.lineTo(14, 5); c.stroke();
  const g = c.createLinearGradient(-22, -50, 16, 0); g.addColorStop(0, '#f4b06a'); g.addColorStop(1, '#d9873f');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-3, -46); c.bezierCurveTo(-25, -44, -27, -4, -14, -1); c.lineTo(15, -1); c.bezierCurveTo(19, -14, 15, -40, 7, -46); c.closePath(); c.fill();
  c.fillStyle = '#e0904a'; ell(c, -10, -13, 13.5, 12); c.fill();
  c.strokeStyle = CAT.dark; c.lineWidth = 2.4;
  c.beginPath(); c.arc(-10, -13, 9, -2.4, -1.2); c.moveTo(-20, -24); c.quadraticCurveTo(-14, -28, -8, -26); c.moveTo(-22, -34); c.quadraticCurveTo(-15, -38, -9, -36); c.stroke();
  c.fillStyle = CAT.light; ell(c, 5, -27, 8.5, 15); c.fill();
  c.fillStyle = CAT.fur; c.fillRect(-1, -22, 7, 21); c.fillRect(7.5, -22, 7, 21);
  c.fillStyle = CAT.light; ell(c, 2.5, -1.5, 4.5, 2.6); c.fill(); ell(c, 11, -1.5, 4.5, 2.6); c.fill();
  catHead(c, 3, -55, blink);
}
function catWalk(c, ph) {
  const leg = (x0, p, dark) => {
    const sw = Math.sin(p) * 7, lift = Math.max(0, Math.cos(p)) * 4;
    c.strokeStyle = dark ? CAT.dark : CAT.fur; c.lineWidth = 6.5;
    c.beginPath(); c.moveTo(x0, -20); c.quadraticCurveTo(x0 + sw * 0.3, -10, x0 + sw, -lift); c.stroke();
  };
  leg(-20, ph + Math.PI, true); leg(18, ph, true);
  c.strokeStyle = CAT.fur; c.lineWidth = 6;
  c.beginPath(); c.moveTo(-28, -27); c.quadraticCurveTo(-48, -30, -45, -52 + Math.sin(ph * 0.5) * 3); c.stroke();
  const g = c.createLinearGradient(0, -38, 0, -12); g.addColorStop(0, '#de8c45'); g.addColorStop(1, '#f6c08a');
  c.fillStyle = g; ell(c, -2, -25, 31, 12.5); c.fill();
  c.fillStyle = CAT.light; ell(c, 2, -16.5, 20, 4.5); c.fill();
  c.strokeStyle = CAT.dark; c.lineWidth = 2.6;
  for (let k = -20; k <= 12; k += 8) { c.beginPath(); c.moveTo(k, -36.5); c.quadraticCurveTo(k - 3, -31, k - 1, -27); c.stroke(); }
  leg(-14, ph, false); leg(24, ph + Math.PI, false);
  c.fillStyle = CAT.fur;
  tri(c, 24, -40, 25, -54, 33, -44); c.fill(); tri(c, 33, -44, 39, -55, 42, -39); c.fill();
  c.fillStyle = CAT.ear; tri(c, 26, -42, 27, -50, 31, -44); c.fill();
  ell(c, 33, -34, 12.5, 11); c.fillStyle = CAT.fur; c.fill();
  c.fillStyle = CAT.light; ell(c, 41, -30, 6.5, 4.8); c.fill();
  c.fillStyle = '#c4cc55'; ell(c, 37, -37, 2.4, 2.8); c.fill();
  c.fillStyle = '#1e1a14'; ell(c, 37.6, -37, 0.9, 2.3); c.fill();
  c.fillStyle = CAT.nose; circ(c, 46.5, -32, 1.6); c.fill();
}
function catCurl(c, ph) {
  const b = 1 + 0.04 * Math.sin(ph);
  const g = c.createRadialGradient(-6, -18, 4, 0, -10, 36);
  g.addColorStop(0, '#f6b56f'); g.addColorStop(1, '#d98843');
  c.fillStyle = g; ell(c, 0, -11, 33, 15 * b); c.fill();
  c.strokeStyle = CAT.dark; c.lineWidth = 2.6;
  for (let k = -18; k <= 8; k += 9) { c.beginPath(); c.moveTo(k, -24 * b); c.quadraticCurveTo(k + 4, -17, k + 2, -11); c.stroke(); }
  c.strokeStyle = CAT.fur; c.lineWidth = 7.5;
  c.beginPath(); c.moveTo(-31, -6); c.quadraticCurveTo(-12, 7, 16, 1); c.stroke();
  c.fillStyle = CAT.fur; tri(c, 14, -20, 15, -31, 22, -23); c.fill(); tri(c, 24, -23, 30, -32, 32, -18); c.fill();
  ell(c, 22, -14, 12.5, 10); c.fill();
  c.fillStyle = CAT.light; ell(c, 25, -9, 6, 4); c.fill();
  c.strokeStyle = '#4a3020'; c.lineWidth = 1.4;
  c.beginPath(); c.arc(19, -16, 2.6, 0.3, Math.PI - 0.3); c.moveTo(29, -15); c.arc(27, -16, 2.6, 0.3, Math.PI - 0.3); c.stroke();
  c.fillStyle = CAT.nose; circ(c, 24, -11.5, 1.4); c.fill();
}
function drawSparrow(c, x, y, dir, peck, fly, wing, s) {
  c.save(); c.translate(x, y); c.scale(dir * (s || 1), (s || 1));
  c.lineCap = 'round';
  if (!fly) { c.strokeStyle = '#a07860'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(-1, -6); c.lineTo(-2.5, 0); c.moveTo(2, -6); c.lineTo(3, 0); c.stroke(); }
  c.fillStyle = '#6b4a2e'; c.beginPath(); c.moveTo(-8, -13); c.lineTo(-21, -19); c.lineTo(-22, -15); c.lineTo(-8, -9); c.closePath(); c.fill();
  c.fillStyle = '#a97c52'; ell(c, 0, -12, 12, 8.5, -0.15); c.fill();
  c.fillStyle = '#e4d9c8'; ell(c, 2, -8.6, 9, 4.6, -0.1); c.fill();
  if (fly) {
    const wa = Math.sin(wing);
    c.fillStyle = '#7d5634';
    c.beginPath(); c.moveTo(-4, -15); c.quadraticCurveTo(-6, -15 - 20 * wa, -15, -13 - 24 * wa); c.quadraticCurveTo(-6, -12 - 6 * wa, 5, -13); c.closePath(); c.fill();
  } else {
    c.fillStyle = '#8a5e38'; ell(c, -3, -13.5, 9.5, 5.6, -0.25); c.fill();
    c.strokeStyle = '#4a3020'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(-9, -15); c.lineTo(-2, -16); c.moveTo(-10, -12.5); c.lineTo(-3, -13); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.moveTo(-6, -11); c.lineTo(1, -12); c.stroke();
  }
  const hx = 8 + peck * 4, hy = -19 + peck * 10;
  c.fillStyle = '#8c5530'; circ(c, hx, hy, 6.6); c.fill();
  c.fillStyle = '#f3eee6'; ell(c, hx + 0.5, hy + 2.3, 5.3, 3.6); c.fill();
  c.fillStyle = '#222'; circ(c, hx + 0.6, hy + 2.6, 1.35); c.fill(); ell(c, hx + 3.6, hy + 5.4, 2.5, 2.2); c.fill();
  c.fillStyle = '#111'; circ(c, hx + 3.2, hy - 0.8, 1.15); c.fill();
  c.fillStyle = '#3d3833'; tri(c, hx + 5.8, hy - 0.6, hx + 10, hy + 1, hx + 5.8, hy + 2.4); c.fill();
  c.restore();
}
function drawFrog(c, x, y, dir, puff, hop, s) {
  c.save(); c.translate(x, y); c.scale(dir * (s || 1), (s || 1));
  if (hop > 0) c.rotate(-0.35 * Math.sin(Math.PI * hop));
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (hop > 0.05) {
    const e = Math.sin(Math.PI * hop);
    c.strokeStyle = '#6db23f'; c.lineWidth = 4;
    c.beginPath(); c.moveTo(-9, -6); c.lineTo(-11 - 12 * e, -2 + 3 * e); c.lineTo(-19 - 12 * e, 1 + 2 * e); c.stroke();
  }
  const g = c.createLinearGradient(0, -18, 0, 0); g.addColorStop(0, '#97d961'); g.addColorStop(1, '#5e9e36');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-15, -1); c.bezierCurveTo(-17, -12, -8, -17, 4, -16); c.bezierCurveTo(12, -16, 18, -12, 18, -8); c.bezierCurveTo(17, -4, 12, -2, 6, -1); c.closePath(); c.fill();
  c.fillStyle = '#eef1dc'; ell(c, 1, -2.4, 10, 2.4); c.fill();
  if (hop <= 0.05) {
    c.fillStyle = '#6db23f'; ell(c, -8, -5, 9, 5, -0.25); c.fill();
    c.strokeStyle = '#4f8f2e'; c.lineWidth = 0.9; c.stroke();
    c.fillStyle = '#7dbf4a'; ell(c, -2, -0.6, 5, 1.6); c.fill();
  }
  c.strokeStyle = '#6db23f'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, -6); c.lineTo(10, -0.6); c.stroke();
  c.fillStyle = '#7dbf4a'; ell(c, 11, -0.5, 3, 1.2); c.fill();
  if (puff > 0.02) {
    c.fillStyle = 'rgba(246,244,222,0.97)'; ell(c, 12.5, -4, 3 + puff * 5.5, 2 + puff * 4.2); c.fill();
    c.strokeStyle = 'rgba(170,175,140,0.6)'; c.lineWidth = 0.8; c.stroke();
  }
  c.strokeStyle = '#5a4a35'; c.lineWidth = 2; c.beginPath(); c.moveTo(17, -10.5); c.lineTo(9, -13); c.lineTo(0, -11); c.stroke();
  c.fillStyle = '#86cc52'; circ(c, 8, -15, 4.6); c.fill();
  c.fillStyle = '#2b2a22'; circ(c, 8.6, -15.4, 2.8); c.fill();
  c.fillStyle = '#fff'; circ(c, 9.4, -16.4, 0.9); c.fill();
  c.restore();
}
function drawSnail(c, x, y, dir, ext, rot, s) {
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(dir * (s || 1), (s || 1));
  c.lineCap = 'round';
  const e = clamp(ext, 0, 1.2);
  const g = c.createLinearGradient(0, -8, 0, 0); g.addColorStop(0, '#dccfbb'); g.addColorStop(1, '#a9967f');
  c.fillStyle = g;
  c.beginPath(); c.moveTo(-17, 0); c.quadraticCurveTo(-12, -4.5, 2, -4.6); c.quadraticCurveTo(13, -5, 16, -6.5); c.quadraticCurveTo(20, -3.5, 19, 0); c.closePath(); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.35)'; ell(c, 8, -4.5, 7, 1); c.fill();
  c.strokeStyle = '#a9967f'; c.lineWidth = 1.7;
  c.beginPath(); c.moveTo(15, -5.5); c.lineTo(17 + 3 * e, -5.5 - 12 * e); c.moveTo(13, -5); c.lineTo(13.5 + e, -5 - 10 * e); c.moveTo(18, -2); c.lineTo(20.5 + e, -1.2); c.stroke();
  c.fillStyle = '#56493d'; circ(c, 17 + 3 * e, -5.5 - 12 * e, 1.5); c.fill(); circ(c, 13.5 + e, -5 - 10 * e, 1.4); c.fill();
  const sx = -3, sy = -12, r = 10.5;
  const sg = c.createRadialGradient(sx - 3, sy - 4, 1, sx, sy, r);
  sg.addColorStop(0, '#ecbd7c'); sg.addColorStop(0.6, '#b97e46'); sg.addColorStop(1, '#7f5331');
  c.fillStyle = sg; circ(c, sx, sy, r); c.fill();
  c.strokeStyle = 'rgba(92,56,30,0.85)'; c.lineWidth = 1.3; c.beginPath();
  for (let k = 0; k <= 50; k++) {
    const th = k / 50 * 2.4 * TAU, rr = 1 + (k / 50) * (r - 2.2);
    const px = sx + 1 + Math.cos(th) * rr, py = sy - 0.5 + Math.sin(th) * rr;
    if (k) c.lineTo(px, py); else c.moveTo(px, py);
  }
  c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.45)'; c.lineWidth = 1.4; c.beginPath(); c.arc(sx, sy, r - 2, -2.6, -1.6); c.stroke();
  c.restore();
}
// ゆめのように半透明で描く「さっきまでの姿」
function ghost(c, x, y, r, a, fn) {
  if (a <= 0.01) return;
  const g = c.createRadialGradient(x, y, 2, x, y, r);
  g.addColorStop(0, 'rgba(255,253,235,' + (0.5 * a) + ')'); g.addColorStop(1, 'rgba(255,253,235,0)');
  c.fillStyle = g; circ(c, x, y, r); c.fill();
  c.save(); c.globalAlpha = a * 0.62; fn(); c.restore();
}
// ---- 足あと・あと ----
const DUST = 'rgba(128,96,66,0.55)', MUD = 'rgba(52,38,26,0.7)';
function printCat(c, x, y, a, mud, glow) {
  c.save(); c.translate(x, y); c.scale(1, K); c.rotate(a); c.scale(1.6, 1.6);
  if (glow) { c.fillStyle = 'rgba(255,250,215,' + (0.6 * glow) + ')'; circ(c, 1, 0, 11); c.fill(); }
  c.fillStyle = mud ? MUD : DUST;
  ell(c, -1.5, 0, 4.6, 5.4); c.fill();
  [[4.6, -5.2], [6.7, -1.9], [6.7, 1.9], [4.6, 5.2]].forEach(([tx, ty]) => { ell(c, tx, ty, 1.9, 1.6); c.fill(); });
  if (mud) { c.fillStyle = 'rgba(225,235,245,0.22)'; ell(c, -2.5, -1.6, 2.2, 2.4); c.fill(); }
  c.restore();
}
function printBird(c, x, y, a, mud, glow) {
  c.save(); c.translate(x, y); c.scale(1, K); c.rotate(a); c.scale(1.3, 1.3);
  if (glow) { c.fillStyle = 'rgba(255,250,215,' + (0.6 * glow) + ')'; circ(c, 2, 0, 9); c.fill(); }
  c.strokeStyle = mud ? MUD : 'rgba(118,88,60,0.62)'; c.lineWidth = 1.5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0); c.lineTo(8, 0); c.moveTo(0, 0); c.lineTo(6.4, -4.2); c.moveTo(0, 0); c.lineTo(6.4, 4.2); c.moveTo(0, 0); c.lineTo(-4.5, 0); c.stroke();
  c.restore();
}
function printFrog(c, x, y, a, mud, glow) {
  c.save(); c.translate(x, y); c.scale(1, K); c.rotate(a); c.scale(1.2, 1.2);
  if (glow) { c.fillStyle = 'rgba(255,250,215,' + (0.6 * glow) + ')'; circ(c, 0, 0, 14); c.fill(); }
  c.strokeStyle = mud ? MUD : DUST; c.fillStyle = c.strokeStyle; c.lineWidth = 1.3; c.lineCap = 'round';
  [-1, 1].forEach(s => {
    c.beginPath();
    for (let k = -1.5; k <= 1.5; k++) { const an = k * 0.4; c.moveTo(6, s * 4); c.lineTo(6 + Math.cos(an) * 4, s * 4 + Math.sin(an) * 4); }
    c.stroke();
    ell(c, -4, s * 7, 5, 1.8, s * 0.2); c.fill();
    c.beginPath(); for (let k = -2; k <= 2; k++) { const an = k * 0.3 + s * 0.2; c.moveTo(-8, s * 7.5); c.lineTo(-8 - Math.cos(an) * 5, s * 7.5 + Math.sin(an) * 5); } c.stroke();
  });
  c.restore();
}
function chalkStub(c, x, y, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang);
  c.fillStyle = 'rgba(60,40,30,0.25)'; ell(c, 1, 3.5, 11, 2.5); c.fill();
  c.fillStyle = col; c.fillRect(-10, -3.5, 18, 7);
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-10, -3.5, 18, 2);
  c.fillStyle = col; ell(c, 8, 0, 2.2, 3.5); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.5)'; ell(c, 8, 0, 1.6, 2.8); c.fill();
  c.restore();
}
