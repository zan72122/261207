// 小さな窓の見本。?m=sheet（状態の一覧）|veil|hint|one &s=0..1（満ち具合） &z=大きさ
import { createHud } from '../game/hud.js';
import { diskVoronoi } from '../gfx/gate.js';
import { oklch, css } from '../gfx/color.js';
import { vnoise, rng } from '../core/rng.js';
const Q = new URLSearchParams(location.search), num = (k, d) => +(Q.get(k) ?? d), cv = document.querySelector('canvas'), W = innerWidth, H = innerHeight, m = Q.get('m') || 'sheet';
const GEM = [[0.6, 0.22, 20], [0.72, 0.17, 65], [0.62, 0.17, 155], [0.55, 0.19, 262], [0.55, 0.21, 305], [0.7, 0.14, 215], [0.65, 0.22, 350], [0.8, 0.16, 95]].map((c) => oklch(...c)), CELLS = diskVoronoi(14, num('seed', 1));
// 谷の色の背景（段階1に近い空・砂・岩）
function back(g, x, y, w, h, sd) {
  if (Q.get('bg')) { const a = g.createRadialGradient(x + w * 0.4, y, 0, x + w * 0.4, y, w); a.addColorStop(0, css(0.78, 0.05, 90)); a.addColorStop(0.4, css(0.55, 0.06, 305)); a.addColorStop(1, css(0.34, 0.05, 292)); g.fillStyle = a; g.fillRect(x, y, w, h); return; } // ほらあなの色
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const hz = y + h * 0.5; let a = g.createLinearGradient(0, y, 0, hz); a.addColorStop(0, css(0.68, 0.08, 245)); a.addColorStop(1, css(0.89, 0.035, 95)); g.fillStyle = a; g.fillRect(x, y, w, h * 0.5 + 1);
  a = g.createLinearGradient(0, hz, 0, y + h); a.addColorStop(0, css(0.8, 0.05, 80)); a.addColorStop(1, css(0.7, 0.06, 68)); g.fillStyle = a; g.fillRect(x, hz, w, h * 0.5);
  const r = rng(sd + 3); for (let i = 0; i < 9; i++) { const rx = x + r() * w, s = h * r.range(0.05, 0.16), ry = hz + r.range(-0.02, 0.36) * h; a = g.createLinearGradient(rx - s, ry - s, rx + s, ry + s); a.addColorStop(0, css(0.78, 0.055, 72)); a.addColorStop(1, css(0.47, 0.04, 300)); g.fillStyle = a; g.beginPath(); for (let k = 0; k <= 40; k++) { const t = (k / 40) * 6.2832, q = s * (1 + 0.2 * vnoise(Math.cos(t) * 1.3, Math.sin(t) * 1.3, i, 4)); g.lineTo(rx + Math.cos(t) * q * 1.3, ry + Math.sin(t) * q * 0.85); } g.fill(); }
  g.restore();
}
const d = Math.min(3, devicePixelRatio); cv.width = W * d; cv.height = H * d; const g = cv.getContext('2d'); g.scale(d, d); const rep = {};
const panel = (x, y, w, h) => { back(g, x, y, w, h, x + y); const e = document.createElement('div'); e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;overflow:hidden;transform:translateZ(0)`; document.body.appendChild(e); return e; };
const fill = (h, k, q = true) => { h.setWindow(CELLS); h.show(true); const n = Math.round(14 * k); for (let i = 0; i < n; i++) h.setGem((i * 5) % 14, GEM[i % 8], { quiet: true }); h.setTiles(Math.round(48 * k), 48); for (let i = 0; i < 60; i++) h.update(0.1, 0); };
const run = (h, s, t = 0) => { for (let i = 0; i < s * 60; i++) h.update(1 / 60, t + i / 60); };
if (m === 'sheet') {
  const w = W / 3, h = H / 3, P = [];
  const mk = (i, f) => { const e = panel((i % 3) * w, Math.floor(i / 3) * h, w, h), q = createHud(e); f(q); P.push(q); };
  mk(0, (q) => fill(q, 0)); mk(1, (q) => fill(q, 0.5)); mk(2, (q) => { fill(q, 1); run(q, 0.2); });
  mk(3, (q) => { fill(q, 0.5); q.setGem((7 * 5) % 14, GEM[0]); run(q, num('t', 0.3)); }); mk(4, (q) => { fill(q, 0.3); q.setTiles(22, 48); run(q, 0.35); }); mk(5, (q) => { fill(q, 0.7); q.veil(0.45); });
  mk(6, (q) => { fill(q, 0.2); q.hint(w * 0.4, h * 0.6, 'tap'); run(q, num('th', 3.35)); }); mk(7, (q) => { fill(q, 0.2); q.hint(w * 0.45, h * 0.6, 'drag'); run(q, num('td', 3.45)); }); mk(8, (q) => { fill(q, 0.7); q.veil(1); q.veil(0.5); });
} else {
  const e = panel(0, 0, W, H), t0 = performance.now(), q = createHud(e), t1 = performance.now(); q.setWindow(CELLS); const t2 = performance.now(); fill(q, num('s', 0.5)); window.hud = q; rep.create = t1 - t0; rep.window = t2 - t1;
  if (m === 'veil') { if (Q.get('out')) q.veil(1); q.veil(num('k', 0.5)); }
  if (m === 'hint') { q.hint(W * 0.4, H * 0.6, Q.get('kind') || 'tap'); run(q, num('t', 0.95)); }
  if (m === 'time') { const T = (n, f) => { const a = performance.now(); for (let i = 0; i < n; i++) f(i); return +((performance.now() - a) / n).toFixed(4); }; q.reset(); rep.idle = T(600, () => q.update(1 / 60, 0)); q.setGem(3, GEM[2]); rep.gem = T(40, () => q.update(1 / 60, 0)); q.setTiles(10, 48); rep.tile10 = T(30, () => q.update(1 / 60, 0)); rep.veil = T(60, (i) => q.veil(0.1 + i / 80)); q.veil(0); q.hint(300, 300, 'tap'); q.update(1 / 60, 0); rep.hint = T(200, () => q.update(1 / 60, 0)); }
}
window.rep = rep; requestAnimationFrame(() => requestAnimationFrame(() => (window.__done = true)));
