import * as THREE from 'three';
import { TOUCH, GAZE, toModel } from './stage.mjs';
const V = (x, y, z) => new THREE.Vector3(x, y, z), D = Math.PI / 180;
const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const frame = (d, n) => { const z = d.clone().normalize(), y = n.clone().addScaledVector(z, -n.dot(z)).normalize(), x = y.clone().cross(z); return new THREE.Matrix4().makeBasis(x, y, z); };
function orient(rig, bone, d, n, rd, rn) { rig.solve(); const G = new THREE.Quaternion().setFromRotationMatrix(frame(d, n).multiply(frame(rd, rn).transpose())); const pq = new THREE.Quaternion().setFromRotationMatrix(rig.G[rig.b[bone].parent]); rig.local[bone] = pq.invert().multiply(G); }
export function poseBody(rig) {
  const H = rig.head;
  // 体幹: 触れる側へわずかに身を乗り出し、骨盤と肩に逆の傾き
  rig.rot('spine05', Z, 1.5 * D); rig.rot('spine04', X, 1.5 * D); rig.rot('spine03', Y, 3 * D); rig.rot('spine02', Y, 4 * D); rig.rot('spine02', X, 2 * D); rig.rot('spine01', Z, -2 * D);
  rig.rot('neck01', X, 5 * D); rig.rot('neck01', Y, 5 * D); rig.rot('neck02', Y, 5 * D); rig.rot('neck03', X, 1 * D); rig.rot('head', Y, 8 * D); rig.rot('head', X, 3 * D); rig.rot('head', Z, 5 * D);
  rig.rot('clavicle.L', Z, 4 * D); rig.rot('clavicle.L', Y, -8 * D); rig.rot('clavicle.R', Z, 2 * D);
  const hand = (s) => { const a = H[`finger2-1.${s}`], b = H[`finger5-1.${s}`], c = rig.tail[`finger3-3.${s}`], w = H[`wrist.${s}`]; const d = H[`finger3-1.${s}`].clone().sub(w).normalize(); let n = b.clone().sub(a).cross(c.clone().sub(a)).normalize(); if (n.y < 0) n.negate(); n.addScaledVector(d, -n.dot(d)).normalize(); return { d, n }; };
  const flex = (s, f, k, deg, spread = 0) => { const h = hand(s); const b = `finger${f}-${k}.${s}`; const d = rig.dir(b); let n = h.n; if (f === 1) n = V(s === 'L' ? .15 : -.15, .75, -.6).normalize(); const ax = d.clone().cross(n).negate().normalize(); rig.rot(b, ax, deg * D); if (spread) rig.rot(b, n, spread * D * (s === 'L' ? 1 : -1)); };
  // 左腕: 2ボーン IK。中指の先が TOUCH に来るよう反復補正
  const tip = V(...toModel(TOUCH)); let W = tip.clone().sub(V(...toModel([.150, .015, .07], true)));
  const hdir = V(...toModel([.86, .10, .30], true)).normalize(), hn = V(...toModel([-.22, .86, .46], true)).normalize(), rh = hand('L');
  [[2, 8, 14, 8], [3, 12, 17, 10], [4, 18, 22, 13], [5, 20, 26, 16]].forEach(([f, a, b, c]) => { flex('L', f, 1, a, [0, 0, 5, 1, -4, -10][f]); flex('L', f, 2, b); flex('L', f, 3, c); }); flex('L', 1, 1, 2, 0); flex('L', 1, 2, 10); flex('L', 1, 3, 8);
  for (let it = 0; it < 8; it++) {
    rig.solve(); const S = rig.posedPoint('upperarm01.L'); const l1 = H['lowerarm01.L'].distanceTo(H['upperarm01.L']), l2 = H['wrist.L'].distanceTo(H['lowerarm01.L']); const v = W.clone().sub(S); const L = Math.min(v.length(), (l1 + l2) * .995); const u = v.normalize(); const pole = V(.35, -1, -.25); pole.addScaledVector(u, -pole.dot(u)).normalize(); const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); const E = S.clone().addScaledVector(u, a).addScaledVector(pole, h); const Wc = S.clone().addScaledVector(u, L);
    delete rig.local['upperarm02.L']; delete rig.local['lowerarm02.L']; rig.aim('upperarm01.L', E.clone().sub(S), -8 * D); rig.rot('upperarm02.L', rig.dir('upperarm02.L'), -14 * D); rig.aim('lowerarm01.L', Wc.clone().sub(rig.posedPoint('lowerarm01.L')), 0);
    orient(rig, 'wrist.L', hdir, hn, rh.d, rh.n);
    // 前腕のねじれを手首と分け合う
    const q = rig.local['wrist.L'].clone(), ax = rig.dir('lowerarm02.L'); const tw = 2 * Math.atan2(V(q.x, q.y, q.z).dot(ax), q.w); const t = ((tw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; rig.local['lowerarm02.L'] = new THREE.Quaternion().setFromAxisAngle(ax, t * .6); orient(rig, 'wrist.L', hdir, hn, rh.d, rh.n);
    const T = rig.posedPoint('finger3-3.L', true); W.add(tip.clone().sub(T)); if (it === 7) console.log('touch err mm', (tip.distanceTo(T) * 1e3).toFixed(2), 'reach', (S.distanceTo(rig.posedPoint('wrist.L')) / (l1 + l2)).toFixed(3), 'twist', (t / D).toFixed(0));
  }
  // 右腕: スカートの外でやわらかく浮かせる
  const rr = hand('R');
  rig.aim('upperarm01.R', V(-.40, -.90, -.10), 20 * D); rig.aim('lowerarm01.R', V(-.36, -.76, .50), 10 * D); orient(rig, 'wrist.R', V(-.44, -.72, .50), V(-.80, .36, -.30), rr.d, rr.n);
  { const q = rig.local['wrist.R'].clone(), ax = rig.dir('lowerarm02.R'); const tw = 2 * Math.atan2(V(q.x, q.y, q.z).dot(ax), q.w); const t = ((tw + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; rig.local['lowerarm02.R'] = new THREE.Quaternion().setFromAxisAngle(ax, t * .6); orient(rig, 'wrist.R', V(-.44, -.72, .50), V(-.80, .36, -.30), rr.d, rr.n); console.log('twist R', (t / D).toFixed(0)); }
  [[2, 10, 16, 10], [3, 20, 24, 14], [4, 26, 28, 16], [5, 18, 24, 14]].forEach(([f, a, b, c]) => { flex('R', f, 1, a, [0, 0, 6, 1, -3, -9][f]); flex('R', f, 2, b); flex('R', f, 3, c); }); flex('R', 1, 1, 6); flex('R', 1, 2, 12); flex('R', 1, 3, 10);
  rig.solve();
}
export function gazeDirs(rig) { const t = V(...toModel(GAZE)); const o = {}; for (const e of ['eye.L', 'eye.R']) o[e] = t.clone().sub(rig.posedPoint(e)).normalize().toArray(); return o; }
