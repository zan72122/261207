import { mainPath } from '../src/core/path.js'; import { DeerPose } from '../src/core/deerpose.js'; import { BI, V, J } from '../src/core/rig.js'; import { groundH } from '../src/core/terrain.js'; import fs from 'fs';
const d = new DeerPose(mainPath), out = [], g0 = +(process.argv[2] || 5);
for (let q = 0; q < 12; q++) { d.solve(g0 + q / 12); const inv = d.T.clone().invert(), P = v => { const r = v.clone().applyMatrix4(inv); return [r.x, r.y]; }; const f = { legs: [], t: [] };
  for (const L of d.legs) { const pts = [...(L.sTop ? [L.sTop] : []), L.J[0], L.J[1], L.J[2], L.J[3], L.coffin, L.toe].map(P); f.legs.push({ n: L.f.name, st: L.st.stance, pts }); }
  const o = n => V(0, 0, 0).setFromMatrixPosition(d.M[BI[n]]); f.t = ['pelvis', 'l1', 'l2', 'thorax', 'neck0', 'neck1', 'neck2', 'neck3', 'neck4', 'head'].map(n => P(o(n))); const no = V(...J.nose).applyMatrix4(d.bindInv[BI.head]).applyMatrix4(d.M[BI.head]); f.t.push(P(no));
  f.g = []; for (let x = -1.4; x < 1.6; x += .05) { const w = V(x, 0, 0).applyMatrix4(d.T); f.g.push(P(V(w.x, groundH(w.x, w.z), w.z))); } out.push(f); }
fs.writeFileSync(process.argv[3], JSON.stringify(out));
