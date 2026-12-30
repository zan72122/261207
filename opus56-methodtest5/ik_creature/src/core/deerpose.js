// 大鹿の姿勢ソルバ。入力は時計 g と時刻 t だけ。キーフレームは無い。
//  1) 計画器から足4本の状態  2) 体幹（骨盤・胸郭）を足場の高さと立脚の位相から作る
//  3) 蹄→球節を決め、前肢・後肢それぞれの解剖学的な拘束つき解析IKで関節を解く  4) 首・頭・耳・尾
import * as THREE from 'three';
import { V, J, BI, BONES, boneMat, COFFIN, legPts, neckCurve, NECK_N, NECK_TA, NECK_TB, TAIL_N, tailPts, EAR, EYE, JAW, bindMatrices, bindNeck } from './rig.js';
import { clamp, lerp, smooth, smoother, swingProgress, GaitPlanner, StridePlan, liftShape } from './gait.js';
import { groundH } from './terrain.js'; import './props.js';
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const dist = (a, b) => V(...J[a]).distanceTo(V(...J[b]));
export const LEN = { hum: dist('shoulder', 'elbow'), rad: dist('elbow', 'carpus'), mcar: dist('carpus', 'fFet'), fem: dist('hip', 'stifle'), tib: dist('stifle', 'hock'), mtar: dist('hock', 'hFet') };
const FF_PAS = V(...J.fFet).sub(V(...J.fToe)).sub(COFFIN).setZ(0), HF_PAS = V(...J.hFet).sub(V(...J.hToe)).sub(COFFIN).setZ(0);

// 歩容（側対歩型の常歩）：左後→左前→右後→右前、接地率 0.64
export const FEET = [
  { name: 'HL', phase: 0, duty: .635, fwd: -.505, lat: -.105, yaw: .07, clear: .056, hind: true, side: 'L', register: 1 },
  { name: 'FL', phase: .245, duty: .645, fwd: .475, lat: -.110, yaw: .09, clear: .058, hind: false, side: 'L' },
  { name: 'HR', phase: .5, duty: .635, fwd: -.505, lat: .105, yaw: .07, clear: .056, hind: true, side: 'R', register: 3 },
  { name: 'FR', phase: .745, duty: .645, fwd: .475, lat: .110, yaw: .09, clear: .058, hind: false, side: 'R' },
];
export const STRIDE = 1.5;
const HOOF = [[.010, 0], [.004, -.024], [.004, .024], [-.045, -.037], [-.045, .037], [-.098, -.020], [-.098, .020], [-.075, 0]]; for (const f of FEET) f.sole = HOOF;
const HOOF3 = [...HOOF.map(([a, b]) => [a, 0, b]), [-.115, .085, 0]];      // 持ち上げ量の計算用（最後の点は副蹄のあたり）

// --- 前肢：肩甲骨の回転で肩を決めたあと、上腕＋（橈骨＋中手骨）を解く。立脚中は手根をほぼ伸ばしきり、遊脚だけ手根を折る
const EL_EXT = 168 * D2R;
function foreD(f, rho) {
  const e = EL_EXT - f, k = .035 + rho * f, { hum: h, rad: r, mcar: c } = LEN;
  const de = Math.sqrt(r * r + c * c + 2 * r * c * Math.cos(k)), be = Math.atan2(c * Math.sin(k), r + c * Math.cos(k));
  return { D: Math.sqrt(h * h + de * de - 2 * h * de * Math.cos(e + be)), e, k, de, be };
}
// --- 後肢：膝と飛節は相反装置で連動する（膝が曲がれば飛節も曲がる）。1自由度なので長さだけで決まる
const ST_EXT = 152 * D2R, HK_EXT = 171 * D2R, HK_C = .98;
function hindD(f) {
  const S = ST_EXT - f, K = HK_EXT - HK_C * f, a2 = -(Math.PI - S), a3 = a2 + (Math.PI - K), { fem, tib, mtar } = LEN;
  const x = tib * Math.sin(a2) + mtar * Math.sin(a3), y = fem + tib * Math.cos(a2) + mtar * Math.cos(a3);
  return { D: Math.hypot(x, y), S, K, a2, a3, th: Math.atan2(x, y) };
}
function solveMono(fn, D, hi) { let a = 0, b = hi; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (fn(m).D > D) a = m; else b = m; } return (a + b) / 2; }
export const FORE_MAX = foreD(0, 0).D, HIND_MAX = hindD(0).D;

// 蹄の角度（0=接地 +で踵が上がる）
export const heelSched = t => .62 * clamp((t - .80) / .20, 0, 1) ** 1.6;                 // 立脚末期の踵離れ
function hoofSwing(t, hind) {
  const pk = hind ? 1.02 : 1.12;
  if (t < .30) return lerp(.62, pk, Math.sin(t / .30 * Math.PI / 2));
  if (t < .84) return lerp(pk, -.13, smooth((t - .30) / .54));
  return lerp(-.13, 0, smooth((t - .84) / .16));
}
// 蹄先の高さ：前半に山、着地直前に小さな二山目。離地の瞬間は速度0から上がる
function swingHeight(clr, t) { return clr * Math.sin(Math.PI * t * (1 + .9 * Math.max(0, 1 - t) ** 1.5)) * smooth(t / .10) + clr * .30 * bump(t, .80, .13) * smooth((1 - t) / .16) * smooth(t / .2); }
const _q = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'YZX'), _one = V(1, 1, 1);
const bump = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));

export class DeerPose {
  constructor(path, opts = {}) {
    this.path = path; this.plan = opts.plan || new StridePlan(path.len / Math.round(path.len / STRIDE));
    this.gait = new GaitPlanner({ path, plan: this.plan, feet: FEET, lane: opts.lane || 0 });
    this.gait.sweep = (i, a, b, step, t) => { const f = FEET[i], h = swingProgress(t), y = swingHeight(f.clear * clamp(step, 0, 1), t), p = hoofSwing(t, f.hind), c = Math.cos(p), s = Math.sin(p); let dy = b.yaw - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const w = a.yaw + dy * smooth(t), cy = Math.cos(w), sy = Math.sin(w), X = lerp(a.x, b.x, h), Y = lerp(a.y, b.y, h) + y, Z = lerp(a.z, b.z, h); return HOOF3.map(([u, v, r]) => { const q = u * c + v * s; return [X + cy * q - sy * r, Y - u * s + v * c, Z + sy * q + cy * r]; }); };
    this.bind = bindMatrices(); this.bindInv = this.bind.map(m => m.clone().invert());
    this.M = BONES.map(() => new THREE.Matrix4());            // 世界行列
    this.legs = FEET.map(f => ({ f, pts: legPts(f.side, f.hind), J: Array.from({ length: 7 }, () => V(0, 0, 0)), toe: V(0, 0, 0), n: V(0, 1, 0), info: {} }));
    this.P = new THREE.Matrix4(); this.T = new THREE.Matrix4(); this.neck = null; this.look = { yaw: 0, pitch: 0 };
    this.needs = new Map(); this.head = { pos: V(0, 0, 0) }; this.period = 1.42;
  }
  // 足場の並びに沿った滑らかな地面（体幹はこれに乗る）
  carpet(s, fwd) { let h = 0, W = 0; for (let j = -4; j <= 4; j++) { const w = Math.exp(-((j / 2.4) ** 2)); for (const l of [-.11, .11]) { const [x, z] = this.path.off(s + fwd + j * .17, this.gait.lane + l); h += w * groundH(x, z); W += w; } } return h / W; }
  // 体幹の基準姿勢（沈み込み抜き）
  frames(g) {
    const { path, plan } = this, s = plan.s(g), act = clamp(plan.strideAt(g) / plan.stride, 0, 1.3), lane = this.gait.lane;
    const bT = FEET[1].duty / 2, bH = FEET[0].duty / 2;
    const cH = Math.cos(TAU * (g - FEET[0].phase - bH)), cF = Math.cos(TAU * (g - FEET[1].phase - bT));   // +1: 左が立脚中央
    const c2H = Math.cos(2 * TAU * (g - FEET[0].phase - bH)), c2F = Math.cos(2 * TAU * (g - FEET[1].phase - bT));
    const yH = this.carpet(s, -.56), yF = this.carpet(s, .40), pitch = Math.atan2(yF - yH, .96) * .82;
    const pel = path.off(s - .56, lane - cH * .013 * act), tho = path.off(s + .16, lane - cF * .012 * act);
    const dH = path.dir(s - .56, .45), dF = path.dir(s + .30, .45);
    const yawP = Math.atan2(-dH[1], dH[0]) - .055 * act * Math.cos(TAU * (g - FEET[0].phase - .02));       // 前に出す側の腰が前へ
    const yawT = Math.atan2(-dF[1], dF[0]) - .030 * act * Math.cos(TAU * (g - FEET[1].phase - .02));
    const rolP = cH * .042 * act, rolT = cF * .030 * act;                                                   // 遊脚側が沈む
    const hipDrop = -.022 + .013 * c2H * act, shDrop = -.020 + .013 * c2F * act;
    this.P.compose(V(pel[0], yH + J.pelvis[1] + hipDrop, pel[1]), _q.setFromEuler(_e.set(rolP, yawP, pitch - .012 * act * c2H)), _one);
    const yT = lerp(yH, yF, (.16 + .56) / .96);
    this.T.compose(V(tho[0], yT + J.thorax[1] + shDrop * .8 + hipDrop * .2, tho[1]), _q.setFromEuler(_e.set(rolT, yawT, pitch + .012 * act * c2F)), _one);
    return { s, act, cH, cF, c2H, c2F, pitch, yawT };
  }
  // 脚の届く範囲に体を合わせるための沈み込み。1/32歩ごとの必要量を先読みし、最大値を滑らかに包む
  needAt(j) {
    let r = this.needs.get(j); if (r) return r; const g = j / 32; this.frames(g); r = [0, 0];
    for (const L of this.legs) { this.foot(L, g); const i = L.f.hind ? 0 : 1; r[i] = Math.max(r[i], this.reachGap(L)); }
    if (this.needs.size > 3000) this.needs.clear(); this.needs.set(j, r); return r;
  }
  sinkAt(g) {
    const c = g * 32, j0 = Math.round(c), R = 9, o = [0, 0]; let W = 0;
    for (let j = j0 - R; j <= j0 + R; j++) { let m0 = 0, m1 = 0; for (let k = -4; k <= 4; k++) { const n = this.needAt(j + k); m0 = Math.max(m0, n[0]); m1 = Math.max(m1, n[1]); } const w = Math.exp(-(((j - c) / 3.2) ** 2)); o[0] += w * m0; o[1] += w * m1; W += w; }
    return [o[0] / W, o[1] / W];
  }
  solve(g, t = g * this.period) {
    this.g = g; this.t = t; const sink = this.sink = this.sinkAt(g), { s, act, cF, c2F, pitch, yawT } = this.frames(g); this.s = s;
    this.P.elements[13] -= sink[0]; this.T.elements[13] -= lerp(sink[0], sink[1], .85);
    const brea = Math.sin(t * TAU / 3.6);
    for (const L of this.legs) { this.foot(L, g); this.reachGap(L); }
    this.trunk(brea);
    for (const L of this.legs) this.leg(L);
    this.headNeck(g, t, act, c2F, cF, yawT, pitch); this.tail(t, act);
    return this;
  }
  // 比較用 (b)：単純な往復スライド。骨盤・胸郭・首・頭・尾は (a) とまったく同じ行列を使い、脚だけを股関節・肩を軸に正弦で前後に振る（足場計画もIKも無い）。
  // 振り幅は「後ろへ振る半周期の平均速度＝体の速度」になる値＝この方式で滑りが最小寄りになる設定。
  solveSlide(g, t = g * this.period) {
    this.g = g; this.t = t; const { plan } = this, sink = this.sink = this.sinkAt(g), { s, act, cF, c2F, pitch, yawT } = this.frames(g); this.s = s;
    this.P.elements[13] -= sink[0]; this.T.elements[13] -= lerp(sink[0], sink[1], .85); this.trunk(Math.sin(t * TAU / 3.6));
    const R = new THREE.Matrix4(), A = new THREE.Matrix4(), BP = new THREE.Matrix4().copy(this.P).multiply(this.bindInv[BI.pelvis]), BT = new THREE.Matrix4().copy(this.T).multiply(this.bindInv[BI.thorax]);
    for (const L of this.legs) {
      const f = L.f, B = f.hind ? BP : BT, piv = f.hind ? L.pts[0] : L.pts[1], len = piv.y, amp = plan.stride / 4 / len * act, ph = g - f.phase - f.duty / 2, a = amp * Math.sin(TAU * ph) * -1; L.slideBack = Math.cos(TAU * ph) > 0;
      if (!f.hind) this.M[BI['scap' + f.side]].copy(B).multiply(this.bind[BI['scap' + f.side]]);
      R.makeTranslation(piv.x, piv.y, piv.z).multiply(A.makeRotationZ(a)).multiply(A.makeTranslation(-piv.x, -piv.y, -piv.z)); R.premultiply(B);
      for (const b of f.hind ? ['fem', 'tib', 'mtar', 'hpas', 'hhoof'] : ['hum', 'rad', 'mcar', 'fpas', 'fhoof']) this.M[BI[b + f.side]].copy(R).multiply(this.bind[BI[b + f.side]]);
      const jn = f.hind ? ['fem', 'tib', 'mtar', 'hpas'] : ['hum', 'rad', 'mcar', 'fpas']; jn.forEach((b, i) => L.J[i].setFromMatrixPosition(this.M[BI[b + f.side]])); const hm = this.M[BI[(f.hind ? 'hhoof' : 'fhoof') + f.side]];
      L.toe.setFromMatrixPosition(hm); L.F = V(1, 0, 0).transformDirection(hm); L.n.set(0, 1, 0).transformDirection(hm); L.R = V(0, 0, 1).transformDirection(hm); L.st = { stance: L.slideBack, t: 0 }; L.load = 0; L.swing = 0; L.coffin = L.toe.clone();
    }
    this.headNeck(g, t, act, c2F, cF, yawT, pitch); this.tail(t, act); return this;
  }
  trunk(brea) {
    const { M, P, T } = this; M[BI.pelvis].copy(P); M[BI.thorax].copy(T);
    // 腰椎2節：骨盤と胸郭の姿勢をエルミートで繋ぐ
    const p0 = V(0, 0, 0).applyMatrix4(P), p1 = V(0, 0, 0).applyMatrix4(T), q0 = new THREE.Quaternion().setFromRotationMatrix(P), q1 = new THREE.Quaternion().setFromRotationMatrix(T);
    const t0 = V(.72, .045, 0).applyQuaternion(q0), t1 = V(.72, -.045, 0).applyQuaternion(q1), pts = neckCurve(p0, p1, t0, t1, 3), one = V(1, 1, 1);
    for (const [i, n] of [[1, 'l1'], [2, 'l2']]) M[BI[n]].compose(pts[i], q0.clone().slerp(q1, i / 3), one);
    const e = 1 + .012 * brea; M[BI.thorax].scale(V(1, 1, e)); M[BI.l2].scale(V(1, 1 + .004 * brea, 1 + .016 * brea));
  }
  // 足先：立脚は世界に固定、遊脚は弧を描く
  foot(L, g) {
    const f = L.f, st = this.gait.foot(this.legs.indexOf(L), g), a = st.a; L.st = st;
    if (st.stance) { L.toe.set(a.x, a.y, a.z); L.n.set(...a.n); L.yaw = a.yaw; L.pitch = heelSched(st.t) * clamp(a.L / this.plan.stride, 0, 1); L.load = smooth(st.t / .35) * smooth((1 - st.t) / .35); L.swing = 0; }
    else {
      const b = st.b, t = st.t, h = swingProgress(t), k = clamp(st.arc.step / 1.2, 0, 1), amp = clamp(st.arc.step / 1.0, 0, 1);
      L.toe.set(lerp(a.x, b.x, h), lerp(a.y, b.y, h), lerp(a.z, b.z, h));
      // 蹄先の高さ：前半に山（手根・飛節の折れ）、着地直前に小さな二山目
      const y = swingHeight(f.clear * amp, t);
      L.toe.y += y + st.arc.need * liftShape(t, st.arc.c, st.arc.d); L.n.set(...a.n).lerp(V(...b.n), smooth(t)).normalize();
      let dy = b.yaw - a.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); L.yaw = a.yaw + dy * smooth(t);
      L.pitch = lerp(heelSched(1) * clamp(a.L / this.plan.stride, 0, 1) * (1 - t), hoofSwing(t, f.hind), k); L.load = 0; L.swing = k;
      L.obs = st.arc.need;
    }
    const F = V(Math.cos(L.yaw), 0, Math.sin(L.yaw)); F.addScaledVector(L.n, -F.dot(L.n)).normalize();
    L.F = F; L.R = V(0, 0, 0).crossVectors(F, L.n).normalize();
  }
  fetlock(L, pitch, out) {                                     // 蹄先を支点に蹄と繋（つなぎ）を起こす
    const pas = L.f.hind ? HF_PAS : FF_PAS, a = -.17 * L.load + .05, c = Math.cos(a), s = Math.sin(a);   // 荷重で繋が寝る
    const px = pas.x * c + pas.y * s * -1 * -1 * -1, py = pas.x * s * 1 + pas.y * c;                       // +z 回りの回転（a<0 で前から見て寝る）
    const X = COFFIN.x + px, Y = COFFIN.y + py, C = Math.cos(pitch), S = Math.sin(pitch), x = X * C + Y * S, y = -X * S + Y * C;
    const cx = COFFIN.x * C + COFFIN.y * S, cy = -COFFIN.x * S + COFFIN.y * C;
    out.set(0, 0, 0).addScaledVector(L.F, x).addScaledVector(L.n, y).add(L.toe);
    L.coffin = (L.coffin || V(0, 0, 0)).set(0, 0, 0).addScaledVector(L.F, cx).addScaledVector(L.n, cy).add(L.toe); return out;
  }
  origin(L, out) {                                             // 股関節／（肩甲骨の回転込みの）肩関節
    if (L.f.hind) return out.copy(L.pts[0]).sub(V(...J.pelvis)).applyMatrix4(this.P);
    const inv = this._ti = new THREE.Matrix4().copy(this.T).invert(), q = L.toe.clone().applyMatrix4(inv), rel = q.x - (.46 - J.thorax[0]);
    const sg = L.sig = clamp(.36 * rel, -.24, .22) + .10 * L.swing * Math.sin(Math.PI * clamp(L.st.t, 0, 1)) * .6;
    const st = L.pts[0], sh = L.pts[1], dx = sh.x - st.x, dy = sh.y - st.y, c = Math.cos(sg), s = Math.sin(sg);
    const slide = -.012 * L.load + .010 * L.swing * smooth(L.st.t / .28) * smooth((1 - L.st.t) / .28);                                                       // 肩帯の筋の吊り：荷重側は肩甲骨が上へ残り胸が沈む
    L.sTop = V(st.x - J.thorax[0], st.y - J.thorax[1] - slide, st.z).applyMatrix4(this.T);
    return out.set(st.x + dx * c - dy * s - J.thorax[0], st.y + dx * s + dy * c - J.thorax[1] - slide, sh.z).applyMatrix4(this.T);
  }
  reachGap(L) {
    const o = this.origin(L, V(0, 0, 0)), hard = (L.f.hind ? HIND_MAX : FORE_MAX) * .992, st = L.st, fe = V(0, 0, 0), p0 = L.pitch, gap = p => this.fetlock(L, p, fe).distanceTo(o);
    // 踵を上げて届くならそれで済ます（踵離れは届く範囲から自然に出る）。D(p)=max となる角度を刻み＋二分法で求める
    const rise = (max, lim) => { let p = p0; if (gap(p) <= max) return p; while (p < lim) { const q = Math.min(lim, p + .04); if (gap(q) <= max) { let lo = p, hi = q; for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; if (gap(m) > max) lo = m; else hi = m; } return hi; } p = q; } return Math.max(p0, lim); };
    // 離地の前から脚を少し緩めておき、伸びきりから急に折れるのを防ぐ。緩めるための踵上げは 1.2 rad で頭打ちにする
    const ease = (L.f.hind ? .012 : .024) * (st.stance ? smooth((st.t - .76) / .24) : 1 - smooth((st.t - .08) / .30)), lim = st.stance ? 1.15 * smooth((st.t - .45) / .3) : lerp(1.2, 0, smooth((st.t - .25) / .4)), pe = rise(hard * (1 - ease), lim * 1.3), cap = pe > .9 ? .9 + .3 * Math.tanh((pe - .9) / .3) : pe;
    L.pitch = Math.max(p0, cap, rise(hard, lim));
    const D = gap(L.pitch); if (D <= hard) return 0;
    const dy = o.y - fe.y, hx = Math.sqrt(Math.max(0, D * D - dy * dy)); return hx < hard ? dy - Math.sqrt(hard * hard - hx * hx) : .05;
  }
  leg(L) {
    const { M } = this, s = L.f.side, o = this.origin(L, L.J[0]), F = this.fetlock(L, L.pitch, L.J[3]);
    const d = V(0, 0, 0).subVectors(F, o), D = d.length(), u = d.clone().divideScalar(D);
    // 脚の面：体の前方向と蹄の向きの間。右向きの法線 lat
    const bf = V(1, 0, 0).transformDirection(L.f.hind ? this.P : this.T), fwd = bf.multiplyScalar(.7).addScaledVector(L.F, .3);
    fwd.addScaledVector(V(0, 0, 1).transformDirection(L.f.hind ? this.P : this.T), (s === 'L' ? -1 : 1) * (L.f.hind ? .16 : -.04)); // 膝は少し外、肘は体側
    const lat = V(0, 0, 0).crossVectors(u, fwd).normalize(); const w = V(0, 0, 0).crossVectors(lat, u).normalize();
    L.lat = lat; L.reach = D / (L.f.hind ? HIND_MAX : FORE_MAX);
    if (L.f.hind) {
      const f = solveMono(hindD, D, 1.75), r = hindD(f); L.ang = { stifle: r.S / D2R, hock: r.K / D2R };
      // 平面内：大腿の向き = u から th だけ戻す
      const dir = a => V(0, 0, 0).addScaledVector(u, Math.cos(a)).addScaledVector(w, Math.sin(a));
      L.J[1].copy(o).addScaledVector(dir(-r.th), LEN.fem); L.J[2].copy(L.J[1]).addScaledVector(dir(r.a2 - r.th), LEN.tib);
      boneMat(M[BI['fem' + s]], o, L.J[1], lat); boneMat(M[BI['tib' + s]], L.J[1], L.J[2], lat); boneMat(M[BI['mtar' + s]], L.J[2], F, lat);
      boneMat(M[BI['hpas' + s]], F, L.coffin, L.R); this.hoof(M[BI['hhoof' + s]], L);
    } else {
      const t = L.st.t, rho = L.swing * 1.15 * smooth(t / .30) * smooth((.90 - t) / .42);
      const f = solveMono(x => foreD(x, rho), D, 1.6), r = foreD(f, rho); L.ang = { elbow: r.e / D2R, carpus: 180 - r.k / D2R };
      const h = LEN.hum, A = Math.acos(clamp((h * h + D * D - r.de * r.de) / (2 * h * D), -1, 1));
      const el = L.J[1].copy(o).addScaledVector(u, h * Math.cos(A)).addScaledVector(w, -h * Math.sin(A));
      const u2 = V(0, 0, 0).subVectors(F, el).normalize(), w2 = V(0, 0, 0).crossVectors(lat, u2);
      L.J[2].copy(el).addScaledVector(u2, LEN.rad * Math.cos(r.be)).addScaledVector(w2, LEN.rad * Math.sin(r.be));
      boneMat(M[BI['scap' + s]], L.sTop, o, V(0, 0, 1).transformDirection(this.T)); boneMat(M[BI['hum' + s]], o, el, lat); boneMat(M[BI['rad' + s]], el, L.J[2], lat); boneMat(M[BI['mcar' + s]], L.J[2], F, lat);
      boneMat(M[BI['fpas' + s]], F, L.coffin, L.R); this.hoof(M[BI['fhoof' + s]], L);
    }
  }
  hoof(m, L) { const C = Math.cos(L.pitch), S = Math.sin(L.pitch), x = V(0, 0, 0).addScaledVector(L.F, C).addScaledVector(L.n, -S), y = V(0, 0, 0).addScaledVector(L.F, S).addScaledVector(L.n, C); m.makeBasis(x, y, L.R).setPosition(L.toe); }
  headNeck(g, t, act, c2F, cF, yawT, pitch) {
    const { M, T } = this, base = V(...J.neckBase).sub(V(...J.thorax)).applyMatrix4(T);
    // 頭は体の揺れから半分切り離して空間に安定させる。前肢の着地で軽く沈む（1ストライドに2回）
    const Ly = this.look.yaw, Lp = this.look.pitch, yaw = yawT + Ly * .55, c = Math.cos(yaw), sn = Math.sin(yaw), bas = this.T.elements;
    const nod = act * (.022 * Math.cos(2 * TAU * (g - FEET[1].phase - .02)) * -1), fa = act * .016 * Math.sin(2 * TAU * (g - FEET[1].phase - .05));
    const lx = J.poll[0] - J.neckBase[0] + .035 + fa, ly = J.poll[1] - J.neckBase[1] - .075 + nod + pitch * .30 + Lp * .1;
    const poll = V(base.x + lx * c, base.y + ly, base.z - lx * sn);
    const cp = Math.cos(yawT), sp = Math.sin(yawT);
    const rt = (v, y) => V(v.x * Math.cos(y) + v.z * Math.sin(y), v.y, -v.x * Math.sin(y) + v.z * Math.cos(y));
    const ta = NECK_TA.clone().transformDirection(T).multiplyScalar(NECK_TA.length()), tb = rt(NECK_TB, yaw);
    let pts; const want = this.neckLen ||= bindNeck.reduce((a, p, i) => i ? a + p.distanceTo(bindNeck[i - 1]) : 0, 0);
    for (let k = 0; k < 4; k++) { pts = neckCurve(base, poll, ta, tb, NECK_N, pts); let l = 0; for (let i = 0; i < NECK_N; i++) l += pts[i].distanceTo(pts[i + 1]); poll.sub(base).multiplyScalar(want / l).add(base); }
    const Zt = V(0, 0, 1).transformDirection(T), hy = yawT + Ly, hp = -.60 + pitch * .35 + Lp + act * .02 * c2F, Zh = V(Math.sin(hy), 0, Math.cos(hy));
    const Zr = V(0, 0, 0).copy(Zh).addScaledVector(V(0, 1, 0), (this.look.roll || 0)).normalize();
    for (let i = 0; i < NECK_N; i++) boneMat(M[BI['neck' + i]], pts[i], pts[i + 1], Zt.clone().lerp(Zr, (i + .5) / NECK_N));
    const nose = V(Math.cos(hy) * Math.cos(hp), Math.sin(hp), -Math.sin(hy) * Math.cos(hp)).add(pts[NECK_N]);
    const H = boneMat(M[BI.head], pts[NECK_N], nose, Zr); this.head.pos.copy(pts[NECK_N]);
    // 頭に付く部品
    const hb = this.bindInv[BI.head], at = (n, p, rx, ry, rz) => { const o = V(...p).applyMatrix4(hb); M[BI[n]].copy(H).multiply(new THREE.Matrix4().makeTranslation(o.x, o.y, o.z)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz))); };
    const chew = this.chew || 0; at('jaw', JAW, 0, 0, -.03 * chew);
    const tw = (sd) => { const k = Math.floor(t / 1.9 + sd * .47), fr = t / 1.9 + sd * .47 - k, r = Math.abs(Math.sin(k * 12.9898 + sd * 78.233) * 43758.5453) % 1; return (r - .5) * 1.0 * smooth(fr / .12) + ((Math.abs(Math.sin((k - 1) * 12.9898 + sd * 78.233) * 43758.5453) % 1) - .5) * 1.0 * (1 - smooth(fr / .12)) + (r > .72 ? .22 * Math.sin(fr * 60) * Math.exp(-fr * 9) : 0); };
    const eL = tw(1), eR = tw(2), eb = act * .05 * c2F;
    at('earL', [EAR[0], EAR[1], -EAR[2]], .08 * eL + eb, .55 * eL, .10 * eL); at('earR', EAR, -.08 * eR - eb, -.55 * eR, .10 * eR);
    const bk = t / 3.3, bf = bk - Math.floor(bk), blink = this.blink ?? Math.max(0, 1 - Math.abs(bf - .5) / .022); this.blinkAmt = blink;
    at('lidL', [EYE[0], EYE[1], -EYE[2]], 0, 0, -blink * .95); at('lidR', EYE, 0, 0, -blink * .95);
  }
  tail(t, act) {
    const { M, P } = this, b = tailPts(), rel = b.map(p => p.clone().sub(V(...J.pelvis))); const k = Math.floor(t / 4.1), fr = t / 4.1 - k, fl = Math.exp(-fr * 5) * Math.sin(fr * 34) * .55;
    let p = rel[0].clone().applyMatrix4(P), q = new THREE.Quaternion().setFromRotationMatrix(P);
    for (let i = 0; i < TAIL_N; i++) {
      const sw = .10 * act * Math.sin(TAU * this.g - i * .6) + fl * (i + 1) / 2.2, d = b[i + 1].clone().sub(b[i]);
      d.applyAxisAngle(V(1, 0, 0), sw).applyQuaternion(q); const n = p.clone().add(d); boneMat(M[BI['tail' + i]], p, n, V(0, Math.sin(-sw), Math.cos(sw)).applyQuaternion(q)); p = n;
    }
  }
}
