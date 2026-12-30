// たくさんの夜を続けて遊び、どの段階でも止まらないか・空白が長くならないかを調べる。node verify/soak.js <遊び方> <はじめの種> <夜の数>
const run = require('./sim.js'), st = process.argv[2] || 'explore', a = +process.argv[3] || 100, n = +process.argv[4] || 12; let miss = 0, bad = 0, gap = 0, late = 0; const T = [];
for (let i = 0; i < n; i++) { const o = run(st, a + i * 7, 300); bad += o.bad; gap = Math.max(gap, o.gMax); if (o.gMax > 3.5) { late++; console.log('  空白', st, o.seed, o.gMax.toFixed(1)); } if (!o.aurora) { miss++; console.log('  とどかない', st, o.seed, 'lamps', o.lamps); } else T.push(o.aurora); }
T.sort((x, y) => x - y); console.log(st, n + '夜', '山場に届かない', miss, '/ 異常', bad, '/ 空白の最長', gap.toFixed(1), '/ 3.5秒こえ', late, '/ オーロラまで', T.length ? T[0].toFixed(0) + '〜' + T[T.length - 1].toFixed(0) + '秒' : '―');
