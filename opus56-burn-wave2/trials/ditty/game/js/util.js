'use strict';
// 絵の道具
globalThis.U = (() => {
  const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, ease = t => (t = clamp(t), t * t * (3 - 2 * t)), back = t => { t = clamp(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; };
  const rng = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mix = (a, b, t) => [0, 1, 2].map(i => lerp(a[i], b[i], t));
  const col = (h, a) => rgb(typeof h === 'string' ? hex(h) : h, a);
  const shade = (h, k) => { const c = typeof h === 'string' ? hex(h) : h; return k < 0 ? mix(c, [30, 14, 52], -k) : mix(c, [255, 248, 224], k); };
  // なめらかに閉じた形
  function blob(g, p, open) { const n = p.length; g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 0; i < (open ? n - 1 : n); i++) { const a = p[open ? Math.max(0, i - 1) : (i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[open ? Math.min(n - 1, i + 2) : (i + 2) % n]; g.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } if (!open) g.closePath(); }
  const ell = (g, x, y, rx, ry = rx, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); };
  const glowCache = {};
  function glow(c, core = .25) { const k = c + core; if (glowCache[k]) return glowCache[k]; const s = cv(128, 128), g = s.getContext('2d'), q = hex(c), w = mix(q, [255, 255, 255], .75), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, rgb(w, 1)); r.addColorStop(core * .5, rgb(w, .85)); r.addColorStop(core, rgb(q, .5)); r.addColorStop(.6, rgb(q, .13)); r.addColorStop(1, rgb(q, 0)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return glowCache[k] = s; }
  const star = (g, x, y, r, k = .45, n = 5, rot = -Math.PI / 2) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };
  // 音符のかたち（文字ではなく絵）
  function note(g, x, y, s, two) { g.save(); g.translate(x, y); g.scale(s, s); ell(g, -6, 9, 6.5, 5, -.35); g.fill(); g.fillRect(-1.2, -14, 2.8, 23); if (two) { ell(g, 14, 5, 6.5, 5, -.35); g.fill(); g.fillRect(18.8, -18, 2.8, 23); g.beginPath(); g.moveTo(-1.2, -14); g.lineTo(21.6, -18.5); g.lineTo(21.6, -12); g.lineTo(-1.2, -7.5); g.fill(); } else { g.beginPath(); g.moveTo(1.6, -14); g.quadraticCurveTo(12, -8, 8, 3); g.quadraticCurveTo(9, -5, 1.6, -7); g.fill(); } g.restore(); }
  return { TAU, clamp, lerp, ease, back, rng, cv, hex, rgb, mix, col, shade, blob, ell, glow, star, note };
})();
