'use strict';
// 動物の人形。体の部品を先に1枚ずつ描いておき（bake）、毎コマは回す・伸ばす・ずらすだけで動かす。
// 座標は足もとが (0,0)、上がマイナス。大きさの目安は、うさぎが高さ約290（耳を含む。頭の上までは約205）。
globalThis.Animals = (() => {
  const { TAU, clamp, lerp, rng, cv, col, shade, blob, ell } = U, all = {}, baked = {}, base = {}; let res = 1;
  // 部品を1枚の絵にする。(ox,oy) は回す中心。draw は中心を (0,0) として描く
  function part(w, h, ox, oy, draw) { const c = cv(w * res, h * res), g = c.getContext('2d'); g.scale(res, res); g.translate(ox, oy); g.lineCap = g.lineJoin = 'round'; draw(g); return { c, w, h, ox, oy }; }
  const put = (g, p, x = 0, y = 0, rot = 0, sx = 1, sy = sx) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy); g.drawImage(p.c, -p.ox, -p.oy, p.w, p.h); g.restore(); };
  // やわらかい塗り：いまのパスを base で塗り、左上から光、右下に影、ふちに細い濃い線。box=[x,y,w,h] は形のおよその範囲
  function soft(g, base, box, o = {}) {
    const [x, y, w, h] = box, r = rng(o.seed || 1), line = o.line ?? 2.2; g.save(); g.fillStyle = col(base); g.fill(); if (line) { g.strokeStyle = col(shade(base, -.55), .85); g.lineWidth = line * 1.7; g.stroke(); } g.save(); g.clip();
    let q = g.createRadialGradient(x + w * .34, y + h * .24, 0, x + w * .45, y + h * .4, Math.max(w, h) * .78); q.addColorStop(0, col(shade(base, .5), .85)); q.addColorStop(.45, col(base, 0)); q.addColorStop(1, col(shade(base, -.42), .8)); g.fillStyle = q; g.fillRect(x - 9, y - 9, w + 18, h + 18);
    if (o.fur !== 0) { const n = (o.fur || 1) * w * h / 26; g.lineWidth = 1.1; for (let i = 0; i < n; i++) { const a = x + r() * w, b = y + r() * h, l = 3 + r() * 5, t = Math.atan2(b - y - h / 2, a - x - w / 2) + (r() - .5) * .8 + (o.comb || 0); g.strokeStyle = col(shade(base, r() < .5 ? .38 : -.24), .2 + r() * .16); g.beginPath(); g.moveTo(a, b); g.lineTo(a + Math.cos(t) * l, b + Math.sin(t) * l); g.stroke(); } }
    g.restore(); g.restore();
  }
  // 目：o.blink 0〜1（閉じ具合）、o.happy>0.5 で笑い目、o.look -1〜1
  function eyes(g, x, y, gap, r, s, c = '#33203a') { for (const k of [-1, 1]) { const ex = x + k * gap; if (s.happy > .5) { g.strokeStyle = c; g.lineWidth = r * .42; g.lineCap = 'round'; g.beginPath(); g.arc(ex, y + r * .45, r * .95, Math.PI * 1.13, Math.PI * 1.87); g.stroke(); continue; } const o = clamp(1 - s.blink, .08, 1); g.fillStyle = c; ell(g, ex, y, r * .9, r * 1.08 * o); g.fill(); if (o > .5) { const lx = (s.look || 0) * r * .22; g.fillStyle = '#fff'; ell(g, ex - r * .28 + lx, y - r * .4, r * .36); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, ex + r * .32 + lx, y + r * .36, r * .17); g.fill(); g.fillStyle = 'rgba(150,110,190,.35)'; ell(g, ex + lx * .5, y + r * .48, r * .5, r * .3); g.fill(); } } }
  const cheeks = (g, x, y, gap, r, a = .5) => { for (const k of [-1, 1]) { const q = g.createRadialGradient(x + k * gap, y, 0, x + k * gap, y, r); q.addColorStop(0, `rgba(255,120,120,${a})`); q.addColorStop(1, 'rgba(255,120,120,0)'); g.fillStyle = q; g.fillRect(x + k * gap - r, y - r, r * 2, r * 2); } };
  // 口：open 0〜1
  const mouth = (g, x, y, w, open, c = '#5a2f42') => { g.strokeStyle = c; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; if (open > .15) { g.fillStyle = '#a8405a'; g.beginPath(); g.moveTo(x - w * .8, y); g.quadraticCurveTo(x, y + 2, x + w * .8, y); g.quadraticCurveTo(x + w * .6, y + w * 1.5 * open + 2, x, y + w * 1.6 * open + 2); g.quadraticCurveTo(x - w * .6, y + w * 1.5 * open + 2, x - w * .8, y); g.fill(); g.stroke(); } else { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * .5, y + w * .7, x, y); g.quadraticCurveTo(x + w * .5, y + w * .7, x + w, y); g.stroke(); } };
  const kit = { part, put, soft, eyes, cheeks, mouth, blob, ell, col, shade, clamp, lerp, rng, TAU };
  function def(id, d) { d.id = id; all[id] = d; }
  // S＝1単位あたりの画素数。人形は最大 0.8 倍で描かれるので、その分だけ細かく焼く
  function bake(id, S) { if (S) res = S * .9 * (all[id].size || 1); return baked[id] = base[id] = all[id].bake(kit); }
  // 場面の色に染める。部品の絵を1回だけ染め直すので、毎コマの手間は増えない
  function tint(id, color, a) { const from = base[id], to = {}; if (!from) return; for (const k in from) { const p = from[k]; if (!a || !p || !p.c || !p.c.getContext) { to[k] = Array.isArray(p) && p[0] && p[0].c ? p.map(q => dye(q, color, a)) : p; continue; } to[k] = dye(p, color, a); } baked[id] = to; }
  function dye(p, color, a) { if (!a) return p; const c = cv(p.c.width, p.c.height), g = c.getContext('2d'); g.drawImage(p.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col(color, a); g.fillRect(0, 0, c.width, c.height); return { ...p, c }; }
  const ready = id => !!baked[id];
  // s＝{t 秒, beat 拍(小数), hit 直前の音からの勢い1→0, n 鳴らした回数, side ±1（鳴らすたび交互）, m 音の高さ, sus のびている音の残り0〜1, lift 持ち上げ0〜1, happy 0〜1, blink 0〜1, look -1〜1, solo 0〜1 主役のとき}
  function draw(g, id, x, y, scale, s) { const d = all[id], k = scale * (d.size || 1); g.save(); g.translate(x, y); g.scale(k, k); if (s.lift) g.rotate(Math.sin(s.t * 7) * .07 * s.lift); d.draw(g, baked[id], s, kit); g.restore(); }
  function peek(g, id, x, y, scale, s) { const d = all[id], k = scale * (d.size || 1); g.save(); g.translate(x, y); g.scale(k, k); d.peek(g, baked[id], s, kit); g.restore(); }
  return { def, bake, tint, ready, draw, peek, all, kit };
})();

// ==== 手本：うさぎ（木琴）====
Animals.def('mari', {
  name: 'うさぎ', color: '#ff9db0', size: 1, h: 290, // color＝この動物の光の色、h＝足もとから頭の上まで
  bake({ part, soft, blob, ell, col, cheeks }) {
    const F = '#fbeee2', P = '#ffb9b6';
    const ear = part(64, 116, 32, 108, g => { blob(g, [[-13, 4], [-21, -40], [-15, -86], [0, -102], [14, -84], [19, -40], [13, 4]]); soft(g, F, [-21, -102, 42, 106], { seed: 3 }); blob(g, [[-6, -8], [-11, -42], [-7, -78], [1, -88], [8, -76], [10, -42], [6, -8]]); g.fillStyle = col(P, .75); g.fill(); });
    const head = part(150, 130, 75, 112, g => { blob(g, [[0, -104], [40, -96], [62, -62], [58, -26], [32, -4], [0, 2], [-32, -4], [-58, -26], [-62, -62], [-40, -96]]); soft(g, F, [-62, -104, 124, 106], { seed: 4 }); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, 0, -24, 25, 17); g.fill(); cheeks(g, 0, -28, 40, 17); blob(g, [[-7, -39], [0, -42], [7, -39], [0, -31]]); g.fillStyle = '#f0808c'; g.fill(); });
    const body = part(130, 120, 65, 112, g => { blob(g, [[0, -104], [32, -90], [50, -50], [48, -16], [26, 0], [-26, 0], [-48, -16], [-50, -50], [-32, -90]]); soft(g, F, [-50, -104, 100, 104], { seed: 5 }); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, 0, -42, 29, 34); g.fill(); blob(g, [[-30, -92], [0, -82], [30, -92], [26, -78], [0, -68], [-26, -78]]); soft(g, '#e8607a', [-30, -92, 60, 24], { fur: 0, line: 1.6 }); });
    const foot = part(60, 34, 30, 28, g => { blob(g, [[-23, -5], [-16, -19], [6, -21], [23, -11], [20, 1], [-14, 2]]); soft(g, F, [-23, -21, 46, 23], { seed: 6 }); });
    const arm = part(42, 74, 20, 12, g => { blob(g, [[-10, -4], [6, -8], [14, 6], [12, 34], [5, 50], [-8, 50], [-14, 34], [-15, 10]]); soft(g, F, [-15, -8, 29, 58], { seed: 7 }); });
    const mallet = part(24, 78, 12, 70, g => { g.strokeStyle = '#a8703c'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -52); g.stroke(); ell(g, 0, -57, 9.5); soft(g, '#ff7d8c', [-9, -66, 19, 19], { fur: 0, line: 1.8 }); });
    // 木琴：丸太の台に、色つきの板が8枚
    const bars = ['#ff7f7f', '#ffa45e', '#ffd45e', '#b4e06a', '#66d6a0', '#62c2f0', '#8c9cf8', '#d08cf0'];
    const xylo = part(196, 74, 98, 64, g => { for (const y of [-34, -8]) { blob(g, [[-90 + (y + 34) * -.1, y - 6], [90, y - 6], [94, y + 5], [-94, y + 5]]); soft(g, '#9a6238', [-94, y - 6, 188, 12], { fur: 0 }); } for (const k of [-1, 1]) { g.strokeStyle = '#6d4126'; g.lineWidth = 7; g.beginPath(); g.moveTo(k * 80, -6); g.lineTo(k * 86, 6); g.stroke(); } bars.forEach((c, i) => { const x = -77 + i * 22, h = 25 - i * 1.5; g.beginPath(); g.roundRect(x - 9.4, -20 - h, 18.8, h * 2, 6); soft(g, c, [x - 9, -20 - h, 19, h * 2], { fur: 0, line: 1.8 }); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x - 6, -14 - h, 3.4, h * 1.5); }); });
    return { ear, head, body, foot, arm, mallet, xylo, bars };
  },
  draw(g, P, s, { put, eyes, mouth, clamp, lerp, ell, col }) {
    const b = Math.abs(Math.sin(s.beat * Math.PI)), sway = Math.sin(s.beat * Math.PI) * .05, sq = 1 + b * .025 - s.hit * .02;
    put(g, P.foot, -24, 0, 0, -1, 1); put(g, P.foot, 24, 0); put(g, P.body, 0, -8, 0, 1 / sq, sq);
    const hy = -100 * sq - b * 5; g.save(); g.translate(0, hy); g.rotate(sway);
    const flop = Math.sin(s.beat * Math.PI - .7) * .1 + s.lift * .5; put(g, P.ear, -25, -88, -.16 - flop); put(g, P.ear, 25, -88, .16 + flop + (s.hit > .6 ? .12 : 0), -1, 1); put(g, P.head); eyes(g, 0, -54, 25, 10.5, s); mouth(g, 0, -25, 7, clamp(s.hit * .9 * (s.solo || s.happy)), '#5a2f42'); g.restore();
    if (!s.lift) put(g, P.xylo, 0, 8);
    // ばち：音の高さに合わせて板をたたく。左右交互
    const at = clamp((s.m - 62) / 28), i = Math.round(at * 7); for (const k of [-1, 1]) { const mine = s.side === k, h = mine ? s.hit : 0, tx = mine ? lerp(k * 34, -77 + i * 22, clamp(h * 1.6)) : k * 36, up = mine ? (1 - h) * 24 : 20 + b * 5; g.save(); g.translate(k * 38, -78); const rot = Math.atan2(-(tx - k * 38), 62) * .8; put(g, P.arm, 0, 0, rot, k, 1); g.translate(-Math.sin(rot) * 46, Math.cos(rot) * 46); put(g, P.mallet, 0, 0, Math.PI + (tx - k * 38) * -.012 - k * .5 + (up - 20) * -.012 * k, 1); g.restore(); if (mine && h > .55 && !s.lift) { g.fillStyle = col(P.bars[i], (h - .55) * 1.8); ell(g, -77 + i * 22, -14, 26 * (1.4 - h)); g.fill(); } }
  },
  // しげみから、のぞく（頭と耳だけ。しげみの上のふちが y=0）
  peek(g, P, s, { put, eyes, mouth }) { const w = Math.sin(s.t * 5) * .08; put(g, P.ear, -25, -80, -.16 - w); put(g, P.ear, 25, -80, .16 + w, -1, 1); put(g, P.head, 0, 8); eyes(g, 0, -46, 25, 10.5, s); mouth(g, 0, -17, 7, 0); }
});
