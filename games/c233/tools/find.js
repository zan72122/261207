// 2個までの配置で各到達状態の例を探す（TRACE.md の補足例の出所）
const R = require('../js/rules.js');
const sid = +(process.argv[2] || 1);
const st = R.STAGES[sid - 1];
const kinds = Object.keys(st.tray);
const found = {};
const cells = [];
for (let x = st.region.x0; x <= st.region.x1; x++) for (let z = 0; z < 10; z++) if (R.canPlace(st, [], x, z)) cells.push([x, z]);
const startF = st.fixed.find(f => f.k === 'start');
const firstCells = cells.filter(([x, z]) => z === startF.z && x > startF.x && x <= startF.x + startF.r);
let n = 0;
for (const [x1, z1] of firstCells) for (const k1 of kinds) for (let o1 = 0; o1 < 4; o1++) {
  for (const [x2, z2] of [[null, null]].concat(cells)) for (const k2 of (x2 === null ? [null] : kinds)) for (let o2 = 0; o2 < (x2 === null ? 1 : 4); o2++) {
    if (x2 === x1 && z2 === z1) continue;
    if (k2 && k2 === k1 && st.tray[k1] < 2) continue;
    const pl = [{ id: 'a', kind: k1, x: x1, z: z1, o: o1 }];
    if (k2) pl.push({ id: 'b', kind: k2, x: x2, z: z2, o: o2 });
    const s = new R.Sim(st, pl); s.begin(); const out = s.runToEnd(); n++;
    if (!found[out] || pl.length < found[out].pl.length) found[out] = { pl, steps: s.steps(), fired: s.fired.map(f => s.nodes[f.idx].kind).join('>') };
  }
}
console.log('sims', n);
for (const k in found) console.log(k.padEnd(11), JSON.stringify(found[k].pl.map(p => `${p.kind}@${p.x},${p.z}:${'ESWN'[p.o]}`)), found[k].steps, found[k].fired);
