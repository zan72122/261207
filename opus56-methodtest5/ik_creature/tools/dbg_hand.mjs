// 指先どうしの間隔（開き具合）の確認
import { readBin } from './bin.mjs'; import { DeerPose } from '../src/core/deerpose.js'; import { PrincessPose, anchorOn } from '../src/core/princesspose.js'; import { mainPath } from '../src/core/path.js';
const b = readBin('assets/princess_base.bin.gz'), d = readBin('build/deer.bin.gz'), dp = new DeerPose(mainPath), p = new PrincessPose(b.meta, mainPath, dp); p.anchor = anchorOn(d, [.44, 1.27, .25]);
for (const v of [1.6, 0, -1.6, -3]) { p.splayL = v; dp.solve(5, 7); p.solve(dp.s, 7); const t = [2, 3, 4, 5].map(f => p.J[`finger${f}-3.L`].t.clone().applyMatrix4(p.W[p.B[`finger${f}-3.L`]])); console.log(v, t.slice(1).map((q, i) => (q.distanceTo(t[i]) * 1000).toFixed(0) + 'mm').join(' ')); }
