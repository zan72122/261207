// 想定解と代表的な失敗を実際の Sim で走らせ、到達状態と段数を確かめる。
const R = require('../js/rules.js');
const P = (kind, x, z, o) => ({ id: kind + x + z, kind, x, z, o: 'ESWN'.indexOf(o) });
const cases = [
  [1, 'S1 none', []],
  [1, 'S1 ball x=10', [P('ball', 10, 8, 'N')]],
  [1, 'S1 ball x=12', [P('ball', 12, 8, 'N')]],
  [1, 'S1 ball x=14', [P('ball', 14, 8, 'N')]],
  [1, 'S1 foul', [P('ball', 11, 8, 'N'), P('domino', 11, 2, 'E')]],
  [1, 'S1 wrong head', [P('ball', 13, 8, 'N'), P('domino', 13, 4, 'W')]],
  [1, 'S1 alarm', [P('ball', 11, 8, 'N'), P('alarm', 11, 5, 'N')]],
  [2, 'S2 solution', [P('bucket', 7, 8, 'E'), P('ball', 9, 8, 'E')]],
  [2, 'S2 start only', []],
  [3, 'S3 solution', [P('bucket', 2, 0, 'S'), P('can', 7, 8, 'E'), P('ball', 9, 8, 'E')]],
];
for (const [sid, name, pl] of cases) {
  const st = R.STAGES[sid - 1];
  pl.forEach(p => { if (!R.canPlace(st, pl.filter(q => q !== p), p.x, p.z)) console.log('  !! cannot place', p); });
  const s = new R.Sim(st, pl);
  s.begin();
  const out = s.runToEnd();
  console.log(name.padEnd(16), out.padEnd(10), 'steps', s.steps(), 't=' + s.time.toFixed(1), s.fired.map(f => s.nodes[f.idx].kind).join('>'), s.trash ? 'trash->' + s.trash.x + ',' + s.trash.z : '');
}
