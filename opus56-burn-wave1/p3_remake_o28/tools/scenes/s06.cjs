// 固定場面06：雨雲の上で指を左右にゴシゴシ（往復4回・2.8秒）。いちばん自然に出る横の動き
const { probe, mark } = require('./_lib.cjs');
module.exports = { opts: { fps: 10, seed: 16 }, sheet: { n: 20, cols: 5, tw: 380 }, async run(g) { g.probe = probe; await g.step(1); g.rec = true; await g.step(.5); const c = await g.cloud(1), P = [[c.px, c.py]]; for (let i = 0; i < 8; i++)P.push([c.px + (i % 2 ? -95 : 95), c.py + (i % 3) * 8 - 8]); mark(g, 'こする'); await g.drag(P, 2.8); mark(g, '離す'); await g.step(3) } };
