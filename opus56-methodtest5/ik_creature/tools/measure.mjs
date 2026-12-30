// 歩行の実測。実際に描画される蹄メッシュの底の頂点を世界座標へ運び、地面との関係を測る（計画値ではなく出力を測る）。
//  node tools/measure.mjs [laps=1] → data/gait_measure.json と表
import fs from 'fs'; import * as THREE from 'three'; import { readBin } from './bin.mjs'; import { DeerPose, FEET } from '../src/core/deerpose.js'; import { BI, bindMatrices } from '../src/core/rig.js'; import { mainPath } from '../src/core/path.js'; import { PrincessPose } from '../src/core/princesspose.js'; import { groundH, solidH, groundN } from '../src/core/terrain.js';
import { legCaps, gaps } from './leg_gap.mjs';
const bin = readBin('build/deer.bin.gz'), m = bin.meta.parts.hoof, Q = bin['hoof.pos'], b = m.bb, si = bin['hoof.si'], sw = bin['hoof.sw'], bind = bindMatrices(), pose = new DeerPose(mainPath);
const soles = FEET.map(f => { const bi = BI[(f.hind ? 'hhoof' : 'fhoof') + f.side], inv = bind[bi].clone().invert(), o = []; for (let i = 0; i < Q.length / 3; i++) { const y = b[1] + Q[i * 3 + 1] / 65535 * (b[4] - b[1]); if (y > .006) continue; let k = 0; for (let c = 1; c < 4; c++) if (sw[i * 4 + c] > sw[i * 4 + k]) k = c; if (si[i * 4 + k] !== bi) continue; o.push(new THREE.Vector3(b[0] + Q[i * 3] / 65535 * (b[3] - b[0]), y, b[2] + Q[i * 3 + 2] / 65535 * (b[5] - b[2])).applyMatrix4(inv)); } const toe = o.reduce((a, p, i) => p.x > o[a].x ? i : a, 0); return { bi, o, toe }; });
const N = 120, laps = +(process.argv[2] || 1), strides = Math.round(pose.gait.plan.S.length ? mainPath.len / pose.plan.stride : 42) * laps, stat = a => { const s = [...a].sort((x, y) => x - y), mean = a.reduce((x, y) => x + y, 0) / a.length; return { mean, sd: Math.sqrt(a.reduce((x, y) => x + (y - mean) ** 2, 0) / a.length), min: s[0], p95: s[Math.floor(s.length * .95)], max: s[s.length - 1], n: a.length }; };
if (process.argv.includes('--soles')) { console.log(soles.map(s => s.o[s.toe].toArray().map(x => +x.toFixed(4)))); process.exit(); }
const v = new THREE.Vector3(), res = {};
for (const mode of ['ik', 'slide']) {
  const drift = [], floatMax = [], pen = [], floatMid = [], skid = [], skidV = [], noContact = [], prints = [[], [], [], []], reach = [], swingClr = [], solidPen = []; const T = pose.period;
  FEET.forEach((f, i) => {
    let cur = null, sp = 0, sk = 0, prevLow = null, minClr = 9;
    for (let q = 0; q <= strides * N; q++) {
      const g = 1 + q / N; if (i === 0 || true) { mode === 'ik' ? pose.solve(g) : pose.solveSlide(g); } const L = pose.legs[i], M = pose.M[soles[i].bi], P = soles[i].o; if (mode === 'ik') reach.push(L.reach);
      let lo = 1e9, li = 0; for (let k = 0; k < P.length; k++) { v.copy(P[k]).applyMatrix4(M); const h = v.y - groundH(v.x, v.z); if (h < lo) { lo = h; li = k; } sp = Math.max(sp, solidH(v.x, v.z) - v.y); }   // sp: 倒木・石の上面も含めた貫通（立脚・遊脚を通じて）
      const tp = P[soles[i].toe].clone().applyMatrix4(M), lp = P[li].clone().applyMatrix4(M);
      const sup = L.st.stance;
      if (sup) { cur ||= { x: [], z: [], lo: [], g0: g }; cur.x.push(tp.x); cur.z.push(tp.z); cur.lo.push(lo); }
      if (!sup && cur) { if (cur.g0 > 1) { const n = cur.x.length; let d = 0; for (let a = 0; a < n; a++) for (let c = a + 1; c < n; c++) d = Math.max(d, Math.hypot(cur.x[a] - cur.x[c], cur.z[a] - cur.z[c])); drift.push(d); pen.push(Math.max(0, -Math.min(...cur.lo))); floatMax.push(Math.max(0, Math.max(...cur.lo))); floatMid.push(...cur.lo.map(Math.abs)); const mid = n >> 1; prints[i].push([cur.x[mid], cur.z[mid]]); } cur = null; }
      // 方式に依らない指標：底が地面から 8mm 以内（または食い込み）にある間の、最も低い点の水平移動
      const at = P[li].clone().applyMatrix4(M); if (lo < .008) { if (prevLow) { const pv = P[prevLow.li].clone().applyMatrix4(M), d = Math.hypot(pv.x - prevLow.x, pv.z - prevLow.z); sk += d; skidV.push(d * N / T); } prevLow = { li, x: at.x, z: at.z }; } else prevLow = null;
      if (q && q % N === 0) { skid.push(sk); sk = 0; solidPen.push(sp); sp = 0; } 
      if (!sup) { const k = L.st.t; if (mode === 'slide' || (k > .15 && k < .8)) minClr = Math.min(minClr, lo); } else if (minClr < 9) { swingClr.push(minClr); minClr = 9; }
    }
  });
  const len = []; for (const p of prints) for (let i = 1; i < p.length; i++) len.push(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const reg = []; if (mode === 'ik') for (const [h, f] of [[0, 1], [2, 3]]) for (const p of prints[h].slice(1, -1)) reg.push(Math.min(...prints[f].map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))));
  res[mode] = { strideLength_m: stat(len), supportDrift_mm: stat(drift.map(x => x * 1000)), penetration_mm: stat(pen.map(x => x * 1000)), floatInSupport_mm: stat(floatMax.map(x => x * 1000)), absGapInSupport_mm: stat(floatMid.map(x => x * 1000)), skidPerStride_mm: stat(skid.map(x => x * 1000)), skidSpeed_mps: stat(skidV), swingClearance_mm: stat(swingClr.map(x => x * 1000)), obstaclePenetration_mm: stat(solidPen.map(x => x * 1000)), ...(mode === 'ik' ? { hindOnForeRegister_mm: stat(reg.map(x => x * 1000)), reachRatio: stat(reach) } : {}) };
}
{ // 脚どうしの最小すき間（負＝貫通）。1歩ごとの最小値を集める
  const segs = legCaps(); for (const mode of ['ik', 'slide']) { const o = []; for (let k = 0; k < strides; k++) { let m = 9; for (let q = 0; q < N; q++) { const g = 1 + k + q / N; mode === 'ik' ? pose.solve(g) : pose.solveSlide(g); m = Math.min(m, gaps(pose, segs, g)[0]); } o.push(m * 1000); } res[mode].legGap_mm = stat(o); } }
{ // プリンセスの靴：靴底の点（踵・母趾球・つま先）を同じやり方で測る
  const pb = readBin('assets/princess_base.bin.gz'), pp = new PrincessPose(pb.meta, mainPath, pose); const pts = []; for (const x of [-.055, 0, .06, .125, .165]) for (const z of [-.025, 0, .025]) pts.push(new THREE.Vector3(x, -.080, z)); const skid = [], pen = [], flt = [], drift = [], reach = [], sol = []; const st = pp.feet.map(() => ({ sp: 0, sk: 0, prev: null, b: [], lo: [] }));
  for (let q = 0; q <= strides * N; q++) { const g = 1 + q / N; pose.solve(g); pp.solve(pose.s, pose.t); pp.feet.forEach((F, i) => { const S = st[i], at = p => PrincessPose.bend(p.clone(), F.toe).applyMatrix4(F.M), w = pts.map(at), h = w.map(p => p.y - groundH(p.x, p.z)), li = h.indexOf(Math.min(...h)), lo = h[li]; reach.push(F.reach); for (const p of w) S.sp = Math.max(S.sp, solidH(p.x, p.z) - p.y);
    if (lo < .010) { if (S.prev) { const a = at(pts[S.prev.li]); S.sk += Math.hypot(a.x - S.prev.x, a.z - S.prev.z); } S.prev = { li, x: w[li].x, z: w[li].z }; } else S.prev = null;
    if (F.st.stance) { S.b.push([w[10].x, w[10].z]); S.lo.push(lo); } else if (S.b.length) { const n = S.b.length; if (n > 30) { let d = 0; for (const a of S.b) for (const c of S.b) d = Math.max(d, Math.hypot(a[0] - c[0], a[1] - c[1])); drift.push(d); skid.push(S.sk); pen.push(Math.max(0, -Math.min(...S.lo))); flt.push(Math.max(0, ...S.lo)); sol.push(S.sp); S.sp = 0; } S.b = []; S.lo = []; S.sk = 0; } }); }
  const mm = a => stat(a.map(x => x * 1000)); res.princess = { strideLength_m: pp.stride, ballDrift_mm: mm(drift), skidPerStep_mm: mm(skid), penetration_mm: mm(pen), obstaclePenetration_mm: mm(sol), floatInSupport_mm: mm(flt), reachRatio: stat(reach) };
  for (const k of ['ballDrift_mm', 'skidPerStep_mm', 'penetration_mm', 'obstaclePenetration_mm', 'floatInSupport_mm']) console.log('princess', k.padEnd(20), ['mean', 'p95', 'max'].map(q => res.princess[k][q].toFixed(2)).join(' / ')); }
res.meta = { strides, samplesPerStride: N, period_s: pose.period, speed_mps: pose.plan.stride / pose.period, plannedStride_m: pose.plan.stride, duty: FEET.map(f => f.duty), phase: FEET.map(f => f.phase), hipHeight_m: 1.17, soleVerts: soles.map(s => s.o.length) };
fs.writeFileSync('data/gait_measure.json', JSON.stringify(res, (k, x) => typeof x === 'number' ? +x.toFixed(4) : x, 1)); const F = x => x === undefined ? '—' : x.toFixed(x < 10 ? 2 : 1);
for (const k of Object.keys(res.ik)) console.log(k.padEnd(24), 'IK', ['mean', 'min', 'p95', 'max'].map(q => F(res.ik[k][q])).join(' / '), ' | slide', res.slide[k] ? ['mean', 'min', 'p95', 'max'].map(q => F(res.slide[k][q])).join(' / ') : '—'); console.log(JSON.stringify(res.meta));
