// 固定場面03：雨雲を8連打（5歳児のたたき方。0.3秒間隔、すこしずつ位置がずれる）
const { probe, mark } = require('./_lib.cjs');
module.exports = { opts: { fps: 10, seed: 13 }, sheet: { n: 20, cols: 5, tw: 380 }, async run(g) { g.probe = probe; await g.step(1); g.rec = true; await g.step(.5); const J = [[0, 0], [14, 6], [-18, -4], [8, 12], [-6, -14], [22, 2], [-24, 8], [4, 0]]; for (const [dx, dy] of J) { const c = await g.cloud(1); mark(g, 'タップ'); await g.tap(c.px + dx, c.py + dy, .1); await g.step(.2) } await g.step(4) } };
