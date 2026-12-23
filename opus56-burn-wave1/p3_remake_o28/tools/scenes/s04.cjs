// 固定場面04：雨雲を3秒長押しして離す
const { probe, mark } = require('./_lib.cjs');
module.exports = { opts: { fps: 10, seed: 14 }, sheet: { n: 20, cols: 5, tw: 380 }, async run(g) { g.probe = probe; await g.step(1); g.rec = true; await g.step(.5); const c = await g.cloud(1); mark(g, '押す'); await g.down(c.px, c.py); await g.step(3); mark(g, '離す'); await g.up(c.px, c.py); await g.step(3) } };
