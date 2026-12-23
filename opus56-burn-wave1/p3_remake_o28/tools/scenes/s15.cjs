// 再検証15：縦持ちスマホで90秒の自由遊び。3秒に1コマ
const { probe } = require('./_lib.cjs'), { play } = require('./s13.cjs');
module.exports = { opts: { fps: 10, seed: 35, w: 390, h: 844, scale: .8 }, sheet: { n: 30, cols: 10, tw: 200 }, async run(g) { g.probe = probe; await g.step(1.5); await play(g, 90, 3) } };
