// ゲーム全体の長時間耐久（窯・棚・具材・顔・ひよこ込み）。でたらめな指 3 本で遊び続ける
// node gamesoak.cjs <ゲーム内の分数> <seed> [最後の画面.png]
const open = require('./shot.cjs'); const min = +process.argv[2] || 5, seed = +process.argv[3] || 1, out = process.argv[4];
(async () => {
  const { b, p, errs, req } = await open(1366, 1024, 1); const t0 = Date.now();
  await p.evaluate(seed => {
    const G = window.__game, g = G.g, D = g.D, W = 1366, H = 1024; g.lite = 1e9; g.clock = 20; let s = seed * 7919 + 13; const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
    let mass = D.n; const sp = D.spawn.bind(D), rm = D.remove.bind(D); D.spawn = (...a) => { const n = D.n, r = sp(...a); mass += D.n - n; return r; }; D.remove = (...a) => { const n = D.n, r = rm(...a); mass += D.n - n; return r; };
    const F = [null, null, null], st = window.__st = { err: [], massBad: 0, nan: 0, topN: 0, topOut: 0, maxBlobs: 0, minN: 1e9, maxN: 0, maxParts: 0, maxTops: 0, offscreen: 0, blobChk: 0, faces: 0, faceMiss: 0, steps: 0, ms: 0, slow: 0, acts: 0, baked: 0, jump: 0, stuckOven: 0 }; let px = null;
    const rnd = () => [R() * W, 100 + R() * (H - 100)], oven = () => { const o = G.screen(385, 300, 20); return [o.x + (R() - .5) * 90, o.y]; };
    window.__soak = n => { for (let f = 0; f < n; f++) {
      for (let q = 0; q < 3; q++) { const a = F[q], id = 50 + q; if (!a) { if (R() < [.05, .012, .004][q]) { let x, y; const k = R(); if (k < .62 && D.n) { const i = R() * D.n | 0, c = G.screen(D.x[i], D.y[i], 20); x = c.x; y = c.y; } else if (k < .85) { const c = G.screen(...[[-350, -228], [-420, -100], [-462, 38], [350, -228], [420, -100], [462, 38]][R() * 6 | 0], 45); x = c.x; y = c.y; } else [x, y] = rnd(); G.down(id, x, y); st.acts++; const t = R() < .13 ? oven() : rnd(); F[q] = { x, y, tx: t[0], ty: t[1], v: 3 + R() * R() * 70, n: R() < .22 ? 0 : 1 + (R() * 5 | 0), w: R() * 12 | 0 }; } }
        else { if (a.n <= 0) { if (--a.w <= 0) { G.up(id); F[q] = null; } continue; } const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy); if (d <= a.v) { a.x = a.tx; a.y = a.ty; if (--a.n > 0) { const t = R() < .13 ? oven() : rnd(); a.tx = t[0]; a.ty = t[1]; } } else { a.x += dx / d * a.v; a.y += dy / d * a.v; } G.move(id, a.x, a.y); } }
      const t = performance.now(); g.step(); const e = performance.now() - t; st.ms += e; if (e > 16) st.slow++; st.steps++;
      if (D.n !== mass) st.massBad++;
      if (f % 10 === 0) { st.maxBlobs = Math.max(st.maxBlobs, D.blobs.length); st.minN = Math.min(st.minN, D.n); st.maxN = Math.max(st.maxN, D.n); st.maxParts = Math.max(st.maxParts, g.parts.length); st.maxTops = Math.max(st.maxTops, D.tops.length); st.stuckOven = Math.max(st.stuckOven, g.oven.length);
        for (let i = 0; i < D.n; i += 7) if (!Number.isFinite(D.x[i] + D.y[i] + D.vx[i] + D.vy[i])) st.nan++;
        for (const b of D.blobs) if (b.n >= 20 && b.age > .5) { { const e = b.area / (b.n * 124.708) - 1; st.err.push(Math.abs(e)); if (Math.abs(e) > .06) { st.big = (st.big || 0) + 1; if (!st.worst || Math.abs(e) > Math.abs(st.worst.e)) st.worst = { e: +e.toFixed(3), n: b.n, elong: +b.elong.toFixed(2), age: +b.age.toFixed(2), s: +b.s.toFixed(3), grabbed: b.grabbed, suck: !!b.suck, err: +b.err.toFixed(2), step: st.steps, q: [b.q1, b.q2].map(v => +v.toFixed(2)), y: +b.y.toFixed(0), x: +b.x.toFixed(0), hist: (b._h || []).join(' ') }; } b._h = [...(b._h || []).slice(-8), b.n + ':' + b.area.toFixed(0) + ':' + b.s.toFixed(2)]; } st.blobChk++; const c = G.screen(b.x, b.y, 10); if (c.x < 20 || c.x > W - 20 || c.y < 20 || c.y > H - 10) st.offscreen++; st.faces++; if (!D.tops.some(t => t.type === 'face' && t.blob === b.id)) st.faceMiss++; }
        for (const t of D.tops) if (t.blob && t.type !== 'face') { st.topN++; if (g.F.sample(g.F.Sm, t.x, t.y) < .9) st.topOut++; } } }
      g.draw(); st.baked = g.baked; };
  }, seed);
  const chunk = 1200, N = min * 3600; for (let i = 0; i < N; i += chunk) { await p.evaluate(n => window.__soak(n), Math.min(chunk, N - i)); await p.waitForTimeout(150); }
  const r = await p.evaluate(() => { const s = window.__st, e = s.err.sort((a, b) => a - b); const g = window.__game.g; s.areaMed = e[e.length >> 1]; s.areaP99 = e[e.length * .99 | 0]; s.areaWorst = e[e.length - 1]; delete s.err; s.msPerStep = s.ms / s.steps; delete s.ms; s.topOutPct = 100 * s.topOut / Math.max(1, s.topN); s.shelf = g.breads.length; s.pages = g.R.pages.length; s.stats = g.D.stats; s.heapMB = performance.memory ? performance.memory.usedJSHeapSize / 1e6 : 0; s.gl = g.R.gl.getError(); return s; });
  console.log(JSON.stringify({ min, seed, realSec: (Date.now() - t0) / 1000, ...r, errs: errs.filter(e => !/GPU stall/.test(e)).slice(0, 5), req: req.length }));
  if (out) await p.screenshot({ path: out, timeout: 90000 }); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
