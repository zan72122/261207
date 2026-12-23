// 固定場面01：開いてから12秒、まったく触らない。最初の1分で「何をすればよいか」が伝わるか
const { probe, mark } = require('./_lib.cjs');
module.exports = { opts: { fps: 5, seed: 11 }, sheet: { n: 16 }, async run(g) { g.probe = probe; await g.snap('still_open'); g.rec = true; await g.step(6); mark(g, '6秒'); await g.step(6); g.rec = false; await g.snap('still_12s') } };
