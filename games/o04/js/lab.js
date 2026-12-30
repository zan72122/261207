/* 実機で手ざわりを測るおとな用の画面。 index.html?lab で開いたときだけ読み込まれる。
   指の位置と、つまんだ頂点が画面に描かれた位置を毎フレーム比べる。右のボタンで、量を1つずつ変えて触りくらべられる。 */
(function () {
'use strict';
const F = SOFT.FEEL, BASE = { ...F }, G = O04.g, el = (t, s, p) => { const e = document.createElement(t); e.style.cssText = s; (p || document.body).appendChild(e); return e; };
const SETS = [['ねらいの値', {}], ['追随を弱く', { grab:.05 }], ['沈みを半分', { sink1:.08, sink2:.09 }], ['つぶれなし', { squash:0 }], ['弾みなし', { bodyZeta:.9, localZeta:.9 }], ['ゆれ2倍速', { bodyHz:8.8, localHz:14.7 }], ['ゆれ半分の速さ', { bodyHz:2.2, localHz:3.7 }], ['身の粘りなし', { holdZeta:.086, holdSoft:1 }], ['落ちる：ふわり', { fallG:[10,10], fallV:[5.5,5.5] }], ['落ちる：ストン', { fallG:[31,31], fallV:[42,42] }], ['着地：浅く', { landSink:[.12,.12] }], ['着地：深く', { landSink:[.42,.42] }], ['全部おなじ重さ', { fallG:[19,19], fallV:[15,15], landSink:[.25,.25], landHz:[.73,.73], bounce:.3, sag:[.03,.03] }]];
const box = el('div', 'position:absolute;left:10px;bottom:10px;padding:10px 14px;border-radius:12px;background:rgba(0,20,40,.72);color:#fff;font:14px/1.55 -apple-system,sans-serif;white-space:pre;pointer-events:none'), bar = el('div', 'position:absolute;right:10px;bottom:10px;display:flex;flex-direction:column;gap:6px');
let name = SETS[0][0]; const btns = SETS.map(([n, v]) => { const b = el('button', 'padding:9px 14px;border:0;border-radius:10px;font:14px -apple-system,sans-serif;background:#fff;color:#123;touch-action:manipulation', bar); b.textContent = n; b.addEventListener('pointerdown', e => { e.stopPropagation(); Object.assign(F, BASE, v); name = n; btns.forEach(x => x.style.background = x === b ? '#ffd54a' : '#fff'); }); return b; }); btns[0].style.background = '#ffd54a';
const T = { down: 0, first: '-', lag: '-', sink: '-', over: '-', zero: '-', settle: '-' }, times = []; let cur = null, after = null, last = 0, evT = 0;
document.addEventListener('pointerdown', () => { evT = performance.now(); }, true);
const pos = (f, i) => [f.s.x[i*3], f.s.x[i*3+1], f.s.x[i*3+2]];
function tick(now) {
  requestAnimationFrame(tick); if (last) { times.push(now - last); if (times.length > 90) times.shift(); } last = now; const p = [...O04.ptrs.values()].find(q => q.c);
  if (p && (!cur || cur.c !== p.c)) { const c = p.c; cur = { c, p, f: p.f, i: c.i, p0: c.p0.slice(), q0: G.project(c.p0), x0: p.x, y0: p.y, px: p.x, py: p.y, pt: now, max: 0, lags: [], seen: false, S: p.f.s.S, t0: evT }; after = null; }
  if (cur && p && p.c === cur.c) { const q = pos(cur.f, cur.i), s = G.project(q), d = [0,1,2].reduce((a, k) => a + (q[k] - cur.p0[k]) * cur.c.push[k], 0) / cur.S; cur.max = Math.max(cur.max, d); cur.d = d;
    if (!cur.seen && d * cur.S * G.H / (2*G.tv*s[2]) > 2) { cur.seen = true; T.first = (performance.now() - cur.t0).toFixed(0) + ' ms（描画予約まで）'; }
    const vx = p.x - cur.px, vy = p.y - cur.py, dt = Math.max(1, now - cur.pt), v = Math.hypot(vx, vy) / dt; if (v > .25) { const ex = (p.x - cur.x0) - (s[0] - cur.q0[0]), ey = (p.y - cur.y0) - (s[1] - cur.q0[1]); cur.lags.push((ex*vx + ey*vy) / Math.hypot(vx, vy) / v); if (cur.lags.length > 5) { const l = cur.lags.slice(-20).sort((a, b) => a - b); T.lag = l[l.length >> 1].toFixed(1) + ' ms'; } } cur.px = p.x; cur.py = p.y; cur.pt = now; T.sink = (cur.max * 100).toFixed(0) + ' %（半径比）'; }
  else if (cur) { after = { ...cur, t: now, lo: 0, z: 0, l: 0 }; cur = null; }
  if (after && after.f.on) { const q = pos(after.f, after.i), d = [0,1,2].reduce((a, k) => a + (q[k] - after.p0[k]) * after.c.push[k], 0) / after.S, t = now - after.t; if (after.d > .08) { if (!after.z && d <= 0) { after.z = t; T.zero = t.toFixed(0) + ' ms'; } after.lo = Math.min(after.lo, d); T.over = (-after.lo / after.d * 100).toFixed(0) + ' %'; if (Math.abs(d) > .05 * after.d) T.settle = (t / 1000).toFixed(2) + ' s'; } if (t > 1600) after = null; }
  const m = times.reduce((a, b) => a + b, 0) / (times.length || 1), w = Math.max(0, ...times);
  box.textContent = `設定　　　　　　${name}\n描画　　　　　　${(1000/m).toFixed(0)} fps（最悪 ${w.toFixed(0)} ms）／解像度 ×${O04.S.dpr.toFixed(2)}\n動いて見えるまで ${T.first}\n追随の遅れ　　　${T.lag}　目標 8以下\n沈みの最大　　　${T.sink}　目標 30\n重さ　　　　　　${O04.fruits.filter(f => f.on).map(f => f.s.W.toFixed(1)).join(' ')}\n元の形を過ぎる　${T.zero}　目標 60\n行き過ぎ　　　　${T.over}　目標 32\n収まるまで　　　${T.settle}　目標 0.8`;
}
requestAnimationFrame(tick);
})();
