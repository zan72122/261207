// 固定場面02：雨雲を1回だけ短くタップ
const { probe, mark } = require('./_lib.cjs');
module.exports = { opts: { fps: 10, seed: 12 }, sheet: { n: 20, cols: 5, tw: 380 }, async run(g) { g.probe = probe; await g.step(1); g.rec = true; await g.step(.5); const c = await g.cloud(1); mark(g, 'タップ'); await g.tap(c.px, c.py, .1); await g.step(5.5) } };
