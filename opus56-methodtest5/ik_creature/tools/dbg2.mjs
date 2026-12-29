import { mainPath } from '../src/core/path.js'; import { DeerPose } from '../src/core/deerpose.js';
const d = new DeerPose(mainPath); const which = process.argv[2] || 'FL', g0 = +(process.argv[3] || 5);
for (let q = 0; q <= 40; q++) { const g = g0 + q / 40; d.solve(g); const L = d.legs.find(l => l.f.name === which); const inv = d._ti.copy(L.f.hind ? d.P : d.T).invert(), r = L.toe.clone().applyMatrix4(inv), o = L.J[0].clone().applyMatrix4(inv);
 console.log(g.toFixed(3), L.st.stance ? 'ST' : 'sw', L.st.t.toFixed(2), 'toe', r.toArray().map(x => x.toFixed(3)).join(' '), 'top', o.toArray().map(x => x.toFixed(3)).join(' '), 'reach', L.reach.toFixed(3), 'pitch', L.pitch.toFixed(2), 'sink', d.sink.map(x => x.toFixed(3)).join(' '), Object.values(L.ang).map(x => x.toFixed(0)).join(' ')); }
