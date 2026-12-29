import { mainPath } from '../src/core/path.js'; import { DeerPose, FEET, LEN, FORE_MAX, HIND_MAX } from '../src/core/deerpose.js';
console.log(LEN, FORE_MAX, HIND_MAX);
const d = new DeerPose(mainPath); let mx = {}; const N = 42 * 40;
for (let q = 0; q < N; q++) { const g = 2 + q / 40; d.solve(g); for (const L of d.legs) { const k = L.f.name, m = mx[k] ||= { reachMax: 0, sinkMax: 0, a: {}, err: 0, pitchS: 0 }; m.reachMax = Math.max(m.reachMax, L.reach); m.sinkMax = Math.max(m.sinkMax, d.sink[L.f.hind ? 0 : 1]); if (L.st.stance) m.pitchS = Math.max(m.pitchS, L.pitch);
  for (const [n, v] of Object.entries(L.ang)) { const r = m.a[n + (L.st.stance ? '.st' : '.sw')] ||= [999, -999]; r[0] = Math.min(r[0], v); r[1] = Math.max(r[1], v); } } }
for (const k in mx) console.log(k, 'reach', mx[k].reachMax.toFixed(3), 'sink', mx[k].sinkMax.toFixed(3), 'pitch', mx[k].pitchS.toFixed(2), Object.entries(mx[k].a).map(([n, r]) => n + ' ' + r.map(x => x.toFixed(0)).join('–')).join('  '));
