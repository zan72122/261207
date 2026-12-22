#!/usr/bin/env node
// 1コマあたりの塗り面積（画面何枚分か）と、画素の読み書き回数。 node tools/fill.mjs <html> [id,id]
import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(), only = process.argv[3]; const p = await b.newPage({ viewport: { width: 1366, height: 1024 } });
await p.goto(pathToFileURL(path.resolve(process.argv[2] || 'dist/toybox16.html')).href + '#manual');
const ids = (await p.evaluate(() => TOYBOX.test.ids())).filter(i => !only || only.split(',').includes(i));
await p.evaluate(() => {
  const P = CanvasRenderingContext2D.prototype, C = window.CNT = { img: 0, imgA: 0, rectA: 0, get: 0, getA: 0, put: 0, putA: 0, grad: 0, big: {} };
  const det = c => { const m = c.getTransform(); return Math.abs(m.a * m.d - m.b * m.c); }, scr = 1366 * 1024;
  const w = (n, f) => { const o = P[n]; P[n] = function (...a) { f.call(this, a); return o.apply(this, a); }; };
  w('drawImage', function (a) { C.img++; const W = a.length === 9 ? a[7] : a.length === 5 ? a[3] : a[0].width, H = a.length === 9 ? a[8] : a.length === 5 ? a[4] : a[0].height; const A = Math.min(Math.abs(W * H) * det(this), this.canvas.width * this.canvas.height) / scr; C.imgA += A; if (A > .25) { const k = a[0].width + 'x' + a[0].height + '→' + this.canvas.width + ' ' + this.globalCompositeOperation; C.big[k] = (C.big[k] || 0) + 1; } });
  w('fillRect', function (a) { C.rectA += Math.min(Math.abs(a[2] * a[3]) * det(this), this.canvas.width * this.canvas.height) / scr; });
  w('getImageData', function (a) { C.get++; C.getA += a[2] * a[3]; }); w('putImageData', function (a) { C.put++; C.putA += a[0].width * a[0].height; });
  w('createRadialGradient', function () { C.grad++; }); w('createLinearGradient', function () { C.grad++; });
});
for (const id of ids) {
  const r = await p.evaluate(id => { const T = TOYBOX.test, h = T.make(id, 77), q = document.createElement('canvas').getContext('2d'); q.canvas.width = 1366; q.canvas.height = 1024; T.step(h, 100); const C = window.CNT; let n = 0, mx = 0; for (const k in C) C[k] = k === 'big' ? {} : 0;
    const one = () => { const a0 = C.imgA + C.rectA; T.step(h, 1); T.drawOn(h, q); n++; mx = Math.max(mx, C.imgA + C.rectA - a0); };
    for (let k = 0; k < 3; k++) { const g = T.hint(h); if (g) { g.ms = Math.min(g.ms, 500); T.gestureWith(h, g, one); } for (let i = 0; i < 12; i++) one(); } T.kill(h);
    const o = { max: mx }; for (const k in C) if (k !== 'big') o[k] = C[k] / n; o.big = Object.entries(C.big).map(([k, v]) => k + ' ×' + (v / n).toFixed(1)).join(', '); return o; }, id);
  console.log(`${id} 塗り ${(r.imgA + r.rectA).toFixed(1)}枚(最大${r.max.toFixed(1)}) img${r.img.toFixed(0)} 勾配${r.grad.toFixed(0)} 読${r.get.toFixed(1)}/${(r.getA / 1000).toFixed(0)}k 書${r.put.toFixed(1)}/${(r.putA / 1000).toFixed(0)}k | ${r.big}`);
}
await b.close();
