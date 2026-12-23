// 固定場面07：雪雲を3回タップ、つづけて わた雲を3回タップ。種類のちがいと、着地したあとの変化
const { probe, mark } = require('./_lib.cjs');
module.exports = { opts: { fps: 8, seed: 17 }, sheet: { n: 24, cols: 6, tw: 330 }, async run(g) { g.probe = probe; await g.step(1); g.rec = true; await g.step(.4); for (const k of [2, 0]) { for (let i = 0; i < 3; i++) { const c = await g.cloud(k); mark(g, (k ? '雪' : 'わた') + 'タップ'); await g.tap(c.px, c.py, .12); await g.step(.5) } await g.step(3.2) } await g.step(1); g.rec = false; await g.snap('still_end') } };
