// 長時間耐久：node soak.cjs <ゲーム内の分数> <seed> [out.ppm のフォルダ]
const { P, world, draw, save } = require('./sim.cjs');
const min = +process.argv[2] || 10, seed = +process.argv[3] || 1, out = process.argv[4];
const w = world(seed), D = w.D, F = w.F, R = P.makeRng(seed * 77 + 1);
const cols = [[1, .6, .7], [1, .9, .55], [.65, .9, .75], [.75, .7, .95], [1, .75, .5]];
let removed = 0, spawned = 0, worst = 0, errs = [], topBad = 0, topN = 0, maxB = 0, minGap = 1e9;
const spawn = () => { let best = null, bd = -1; for (let k = 0; k < 24; k++) { const x = (R() - .5) * 860, y = (R() - .5) * 420, i = D.nearest(x, y, 1e5); const d = i < 0 ? 1e9 : Math.hypot(D.x[i] - x, D.y[i] - y); if (d > bd) { bd = d; best = [x, y]; } } const n = 150 + (R() * 70 | 0); if (D.spawn(best[0], best[1], n, cols[R() * 5 | 0], R() < .3 ? cols[R() * 5 | 0] : null)) spawned += n; };
for (let k = 0; k < 5; k++) spawn();
const fingers = [null, null]; const frames = min * 3600; const t0 = Date.now();
for (let f = 0; f < frames; f++) {
  for (let q = 0; q < 2; q++) {
    let g = fingers[q];
    if (!g && R() < (q ? .004 : .03) && D.n) { const i = R() * D.n | 0, dr = R(); const x = D.x[i] + (R() - .5) * 20, y = D.y[i] + (R() - .5) * 20; if (R() < .15) { const b = D.byId.get(D.comp[i]); D.poke(b, x, y); } else if (D.grab(q + 1, x, y)) fingers[q] = { x, y, tx: (R() - .5) * 1100, ty: (R() - .5) * 640, v: 2 + R() * R() * 60, n: 1 + (R() * 4 | 0) }; }
    else if (g) { const dx = g.tx - g.x, dy = g.ty - g.y, d = Math.hypot(dx, dy); if (d < g.v) { g.x = g.tx; g.y = g.ty; if (--g.n <= 0) { D.release(q + 1); fingers[q] = null; } else { g.tx = (R() - .5) * 1100; g.ty = (R() - .5) * 640; } } else { g.x += dx / d * g.v; g.y += dy / d * g.v; } if (fingers[q]) D.moveGrab(q + 1, g.x, g.y); }
  }
  if (R() < .01 && D.tops.length < 90) { const i = R() * D.n | 0; D.addTop('b', D.x[i], D.y[i], 8 + R() * 5); }
  if (R() < .0012 && D.blobs.length) { const b = D.blobs[R() * D.blobs.length | 0]; if (b.n >= P.CRUMB) { removed += b.n; D.remove(b.id); F.onRemove(D); } }
  if (D.n < 850 && f % 60 === 0) spawn();
  w.tick();
  if (D.n !== spawned - removed) { console.log('粒子数の不一致', f, D.n, spawned - removed); process.exit(1); }
  if (f % 10 === 0) { maxB = Math.max(maxB, D.blobs.length); for (const b of D.blobs) if (b.n >= P.CRUMB && b.age > .5) { const e = Math.abs(b.area / (b.n * P.A0) - 1); errs.push(e); if (e > worst) worst = e; } for (const t of D.tops) if (t.blob) { topN++; if (F.sample(F.Sm, t.x, t.y) < .9) topBad++; } }
  if (out && f % (frames / 16 | 0) === (frames / 16 | 0) - 1) save(draw(w, .5), `${out}/k${String(f / (frames / 16) | 0).padStart(2, '0')}.ppm`);
}
errs.sort((a, b) => a - b);
let bad = 0; for (let i = 0; i < D.n; i++) if (!Number.isFinite(D.x[i] + D.y[i] + D.vx[i])) bad++;
console.log(JSON.stringify({ min, seed, sec: (Date.now() - t0) / 1000, n: D.n, blobs: D.blobs.map(b => b.n), maxB, areaErr: { median: errs[errs.length >> 1], p99: errs[errs.length * .99 | 0], p999: errs[errs.length * .999 | 0], worst }, topOutside: topBad / topN, stats: D.stats, nan: bad }));
