// 大鹿の骨格定義（単位 m、前=+x 上=+y 右=+z、体高1.5m）。成獣アカシカの骨の比率に合わせた静立姿勢。
import * as THREE from 'three';
export const V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
export const J = {
  pelvis: [-.56, 1.36, 0], l1: [-.32, 1.375, 0], l2: [-.08, 1.365, 0], thorax: [.16, 1.35, 0],
  neckBase: [.47, 1.24, 0], poll: [1.0, 1.90, 0], nose: [1.385, 1.625, 0],
  tail: [-.785, 1.395, 0],
  scapTop: [.345, 1.40, .10], shoulder: [.555, 1.045, .185], elbow: [.36, .825, .165], carpus: [.385, .455, .13], fFet: [.372, .145, .115], fToe: [.50, 0, .115],
  hip: [-.56, 1.25, .125], stifle: [-.395, .90, .195], hock: [-.70, .555, .135], hFet: [-.682, .150, .12], hToe: [-.554, 0, .12],
};
export const NECK_N = 5, TAIL_N = 3;
// 首の静立曲線（基部→後頭）
export const neckCurve = (a, b, ta, tb, n, out = []) => {     // Hermite、等パラメータ
  for (let i = 0; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t; out[i] = (out[i] || V(0, 0, 0)).set(0, 0, 0).addScaledVector(a, 2 * t3 - 3 * t2 + 1).addScaledVector(ta, t3 - 2 * t2 + t).addScaledVector(b, -2 * t3 + 3 * t2).addScaledVector(tb, t3 - t2); }
  return out;
};
export const NECK_TA = V(.62, .42, 0), NECK_TB = V(.46, .74, 0);
export const bindNeck = neckCurve(V(...J.neckBase), V(...J.poll), NECK_TA, NECK_TB, NECK_N);

export const BONES = ['pelvis', 'l1', 'l2', 'thorax', ...Array.from({ length: NECK_N }, (_, i) => 'neck' + i), 'head', 'jaw', 'earL', 'earR', 'lidL', 'lidR',
  ...Array.from({ length: TAIL_N }, (_, i) => 'tail' + i),
  ...['L', 'R'].flatMap(s => ['scap', 'hum', 'rad', 'mcar', 'fpas', 'fhoof', 'fem', 'tib', 'mtar', 'hpas', 'hhoof'].map(b => b + s))];
export const BI = Object.fromEntries(BONES.map((b, i) => [b, i]));

const _x = V(0, 0, 0), _y = V(0, 0, 0), _z = V(0, 0, 0);
// 骨の行列：原点 p0、x軸 = p0→p1、z軸 ≒ lat（右）
export function boneMat(M, p0, p1, lat) {
  _x.subVectors(p1, p0).normalize(); _z.copy(lat).addScaledVector(_x, -lat.dot(_x)).normalize(); _y.crossVectors(_z, _x);
  return M.makeBasis(_x, _y, _z).setPosition(p0);
}
export const COFFIN = V(-.062, .058, 0);                       // 蹄先から見た蹄関節
export const legPts = (side, hind) => { const s = side === 'L' ? -1 : 1, f = n => V(J[n][0], J[n][1], J[n][2] * s); return hind ? [f('hip'), f('stifle'), f('hock'), f('hFet'), f('hToe')] : [f('scapTop'), f('shoulder'), f('elbow'), f('carpus'), f('fFet'), f('fToe')]; };
export const EAR = [.985, 1.945, .085], EYE = [1.115, 1.838, .076], JAW = [1.06, 1.74, 0];
export function tailPts() { const a = V(...J.tail), o = [a]; for (let i = 1; i <= TAIL_N; i++) o.push(o[i - 1].clone().add(V(-.028 - .004 * i, -.05, 0))); return o; }
export function bindMatrices() {
  const M = BONES.map(() => new THREE.Matrix4()), Z = V(0, 0, 1);
  for (const n of ['pelvis', 'l1', 'l2', 'thorax']) M[BI[n]].setPosition(...J[n]);
  for (let i = 0; i < NECK_N; i++) boneMat(M[BI['neck' + i]], bindNeck[i], bindNeck[i + 1], Z);
  boneMat(M[BI.head], V(...J.poll), V(...J.nose), Z);
  const H = M[BI.head]; for (const n of ['jaw', 'earL', 'earR', 'lidL', 'lidR']) M[BI[n]].copy(H);
  M[BI.jaw].setPosition(...JAW); M[BI.earL].setPosition(EAR[0], EAR[1], -EAR[2]); M[BI.earR].setPosition(...EAR);
  M[BI.lidL].setPosition(EYE[0], EYE[1], -EYE[2]); M[BI.lidR].setPosition(...EYE);
  const tp = tailPts(); for (let i = 0; i < TAIL_N; i++) boneMat(M[BI['tail' + i]], tp[i], tp[i + 1], Z);
  for (const s of ['L', 'R']) {
    const [st, sh, el, ca, ff, ft] = legPts(s, false), [hi, sti, ho, hf, ht] = legPts(s, true);
    boneMat(M[BI['scap' + s]], st, sh, Z); boneMat(M[BI['hum' + s]], sh, el, Z); boneMat(M[BI['rad' + s]], el, ca, Z); boneMat(M[BI['mcar' + s]], ca, ff, Z);
    boneMat(M[BI['fpas' + s]], ff, ft.clone().add(COFFIN), Z); M[BI['fhoof' + s]].setPosition(ft);
    boneMat(M[BI['fem' + s]], hi, sti, Z); boneMat(M[BI['tib' + s]], sti, ho, Z); boneMat(M[BI['mtar' + s]], ho, hf, Z);
    boneMat(M[BI['hpas' + s]], hf, ht.clone().add(COFFIN), Z); M[BI['hhoof' + s]].setPosition(ht);
  }
  return M;
}
