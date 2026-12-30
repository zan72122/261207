// 鹿の首の花かざり＝「花のちから」の残量。12輪のうち、ちからのぶんだけ花がひらいて光る（実1つで4輪）。
// 花は、首まわりの毛皮の面から毛の外へ出して付ける。どこから見ても数が分かるように、ひらく順は飛び飛びにする
import * as THREE from 'three'; import { Mesh3, Inst, V, L, TAU, rgb } from './shapes.js'; import { mat, U } from './gfx.js'; import { Surf } from './surf.js'; import { J } from './core/rig.js';
const N = 12, LEAF = 36, ORD = [0, 6, 3, 9, 1, 7, 4, 10, 2, 8, 5, 11], UP = V(0, 1, 0), _p = V(), _n = V(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _t = V();
export class Garland {
  constructor(deer) {
    this.deer = deer; this.group = new THREE.Group(); const S = this.S = new Surf(deer.body, deer.pose, ['body']);
    // 首のつけねをななめに一周する輪。前（胸）で低く、背で高い
    const a = V(...J.neck0), ax = V(...J.neck1).sub(a).normalize(), f = V(ax.y, -ax.x, 0), pick = t => { let b = 0, m = 1e9; const drop = -.015 - .075 * Math.cos(t); for (let i = 0; i < S.n; i++) { const x = S.P[i * 3] - a.x - ax.x * .06, y = S.P[i * 3 + 1] - a.y - ax.y * .06, z = S.P[i * 3 + 2], u = x * ax.x + y * ax.y - drop; if (Math.abs(u) > .06) continue; const F = x * f.x + y * f.y, w = Math.atan2(z, F), dw = Math.atan2(Math.sin(w - t), Math.cos(w - t)), e = u * u * 3 + (dw * .16) ** 2; if (e < m) { m = e; b = i; } } return b; };
    this.at = Array.from({ length: N }, (_, k) => pick(k / N * TAU)); this.lf = Array.from({ length: LEAF }, (_, k) => pick((k + .5) / LEAF * TAU)); this.lv = new Float32Array(N);
    const g = new Mesh3(); for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const t = (k + r * .5) / 6 * TAU, e = r ? .75 : .28; g.leaf(V(0, r * .05, 0), V(Math.cos(t) * Math.cos(e), Math.sin(e), Math.sin(t) * Math.cos(e)), V(-Math.cos(t) * .5, 1, -Math.sin(t) * .5), r ? .72 : 1, r ? .62 : .82, L(.96, .02, 90), { seg: 3, a: 1, fold: .2, curl: r ? -.2 : .35 }); } g.ball(V(0, .20, 0), .20, L(.90, .15, 90), 8);
    this.fl = new Inst(g.geo(), mat({ side: THREE.DoubleSide, vp: 'attribute vec3 iTint;attribute vec4 iA;varying float vL;', v0: 'vL=iA.x;float cl=1.-iA.x;p.xz*=mix(1.,.42,cl*step(.01,col.a));p.y*=1.+cl*.7;vC=mix(vC,vC*mix(vec3(.62,.86,.50),iTint,iA.x),col.a);', fp: 'varying float vL;', fs: 'wrap=.55;trans=.4;rough=.55;emis=alb*OK(0.93,0.09,88)*vL*(.42+.10*sin(uTime*3.+vW.x*20.)+uGlow*1.1);' }), N, { a: true });
    const l = new Mesh3(); for (const s of [-1, 1]) l.leaf(V(0, 0, 0), V(s * .9, .38, .15), V(0, 1, 0), 1, .52, L(.60, .135, 138), { seg: 3, tip: L(.72, .14, 124), curl: .5 }); this.le = new Inst(l.geo(), mat({ side: THREE.DoubleSide, vp: 'attribute vec3 iTint;', fs: 'wrap=.5;trans=.45;tcol=OK(0.970,0.105,117,1.2);rough=.6;' }), LEAF); this.group.add(this.fl.m, this.le.m); for (let k = 0; k < N; k++) this.fl.add(V(0, -9, 0), null, .001, rgb([L(.93, .085, 88), L(.90, .085, 350), L(.97, .03, 95)][k % 3]), [0, 0]); for (let k = 0; k < LEAF; k++) this.le.add(V(0, -9, 0), null, .001, [1, 1, 1]); this.front = V(); this.fn = V(1, 0, 0); this.pop = 0;
  }
  // pw: 0..1。返り値は、このコマで新しくひらいた花の数
  update(dt, pw) {
    const S = this.S.ready(), n = Math.min(N, Math.ceil(pw * N - 1e-6)); let born = 0; for (let o = 0; o < N; o++) { const k = ORD[o], g = o < n ? 1 : 0, v = this.lv[k]; if (g && v < .02) { born++; } this.lv[k] += (g - v) * Math.min(1, dt * (g ? 5 : 3)); S.at(this.at[k], _p); S.nrm(this.at[k], _n); if (!k) { this.front.copy(_p).addScaledVector(_n, .045); this.fn.copy(_n); } const q = this.lv[k]; _q.setFromUnitVectors(UP, _n); _r.setFromAxisAngle(UP, k * 1.3); _q.multiply(_r); this.fl.set(k, _t.copy(_p).addScaledVector(_n, .026), _q, .030 + .022 * q + .008 * Math.sin(Math.min(1, q) * Math.PI), null, [q, 0]); }
    for (let k = 0; k < LEAF; k++) { S.at(this.lf[k], _p); S.nrm(this.lf[k], _n); _q.setFromUnitVectors(UP, _n); _r.setFromAxisAngle(UP, k * 2.4); _q.multiply(_r); this.le.set(k, _t.copy(_p).addScaledVector(_n, .016), _q, .042 + .010 * (k % 3)); } return born;
  }
}
