// 物理だけを Node で動かし、台本どおりの操作の途中経過を画像（PPM）にする
const fs = require('fs'), path = require('path');
const S = path.join(__dirname, '..', 'src');
const src = fs.readFileSync(S + '/physics.js', 'utf8') + fs.readFileSync(S + '/field.js', 'utf8') + ';globalThis.P={Dough,Field,A0,D0,MAXP,CRUMB,heightOf,makeRng,clamp};';
(0, eval)(src);
const P = globalThis.P, clamp = P.clamp;
const bounds = { x0: -500, x1: 500, y0: -270, y1: 270 };
function world(seed) {
  const D = new P.Dough({ bounds, seed: seed || 3 }), F = new P.Field(bounds);
  return { D, F, tick() { D.step(); for (const e of D.events) if (e.type === 'merge' || e.type === 'crumb') F.onMerge(e.a, e.b); const ev = D.events; D.events = []; F.update(D, 1 / 60); return ev; } };
}
function draw(w, sc) {
  sc = sc || 0.6; const { D, F } = w, X0 = -540, Y0 = -310, WW = Math.round(1080 * sc), HH = Math.round(620 * sc), buf = Buffer.alloc(WW * HH * 3);
  for (let j = 0; j < HH; j++) for (let i = 0; i < WW; i++) {
    const X = X0 + i / sc, Y = Y0 + (HH - 1 - j) / sc, h = F.height(X, Y), o = (j * WW + i) * 3;
    let r = 214, g = 180, b = 140;
    if (h > 0) {
      const hx = (F.height(X + 3, Y) - h) / 3, hy = (F.height(X, Y + 3) - h) / 3, l = 1 / Math.hypot(hx, hy, 1), d = clamp((hx * 0.5 - hy * 0.55 + 0.68) * l, 0, 1);
      const c = (Math.round((Y - F.y0) / 8) * F.W + Math.round((X - F.x0) / 8)) * 4, sp = Math.pow(d, 30) * 60, k = 255 * (0.45 + 0.6 * d);
      r = F.texB[c] * k + sp; g = F.texB[c + 1] * k + sp; b = F.texB[c + 2] * k + sp;
    }
    buf[o] = clamp(r, 0, 255); buf[o + 1] = clamp(g, 0, 255); buf[o + 2] = clamp(b, 0, 255);
  }
  const dot = (x, y, r, c) => { const cx = (x - X0) * sc, cy = HH - 1 - (y - Y0) * sc; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) { const a = Math.round(cx + i), b = Math.round(cy + j); if (a >= 0 && b >= 0 && a < WW && b < HH) { const o = (b * WW + a) * 3; buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2]; } } };
  for (const t of D.tops) dot(t.x, t.y, Math.round(t.r * sc), t.blob ? [90, 40, 120] : [40, 60, 200]);
  if (w.dots) for (let i = 0; i < D.n; i++) dot(D.x[i], D.y[i], 1, [40, 40, 40]);
  for (const g of D.grabs) dot(g.tx, g.ty, 4, [255, 0, 0]);
  return { WW, HH, buf };
}
function save(im, f) { fs.writeFileSync(f, Buffer.concat([Buffer.from(`P6\n${im.WW} ${im.HH}\n255\n`), im.buf])); }
module.exports = { P, world, draw, save, bounds };
