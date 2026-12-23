// 固定場面05：雨雲をつかんで下へ引き（0.8秒で画面高の1/4）、1秒とめて離す
const { probe, mark } = require('./_lib.cjs');
module.exports = { opts: { fps: 10, seed: 15 }, sheet: { n: 20, cols: 5, tw: 380 }, async run(g) { g.probe = probe; await g.step(1); g.rec = true; await g.step(.5); const c = await g.cloud(1); mark(g, 'つかむ'); await g.drag([[c.px, c.py], [c.px + 6, c.py + 190]], .8, { hold: 1 }); mark(g, '離す'); await g.step(4) } };
