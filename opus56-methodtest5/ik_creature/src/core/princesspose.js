// プリンセスの姿勢ソルバ。鹿と同じ考え方（足場計画→足→骨盤→脚IK→体幹→腕IK）。骨は「静立姿勢からの変位行列」で持つ。
import * as THREE from 'three'; import { V, BI, bindMatrices } from './rig.js'; import { clamp, lerp, smooth, swingProgress, GaitPlanner, liftShape } from './gait.js'; import { groundH } from './terrain.js';
const TAU = Math.PI * 2, X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
export const PFEET = [{ name: 'L', phase: 0, duty: .62, fwd: -.035, lat: -.062, yaw: .06, clear: .045, side: 'L' }, { name: 'R', phase: .5, duty: .62, fwd: -.035, lat: .062, yaw: .06, clear: .045, side: 'R' }];
const HEEL = .055, BALL = .125, ANK = .080;                                            // 足首の真下から踵・母趾球まで、足首の高さ
const SHOE = [[-.062, 0], [-.045, -.034], [-.045, .034], [.05, -.045], [.05, .045], [.125, -.042], [.125, .042], [.187, 0]], SOLE3 = [...SHOE.map(([a, b]) => [a, -ANK, b]), [-.055, -.01, 0]]; for (const f of PFEET) f.sole = SHOE;      // 靴底の点（足首の真下から見た [前, 右]）
const FWD = .30, DUTYMID = .31;
const m4 = () => new THREE.Matrix4(), rotOf = m => new THREE.Quaternion().setFromRotationMatrix(m), _o = V(1, 1, 1);
export class PrincessPose {
  constructor(meta, path, deer, { lane = .77, fwd = FWD, stride } = {}) {
    this.meta = meta; this.path = path; this.deer = deer; this.lane = lane; this.fwd = fwd; this.stride = stride || path.len / 56; const L = this.stride; this.plan = { stride: L, s: g => g * L, strideAt: () => L };
    this.gait = new GaitPlanner({ path, plan: this.plan, feet: PFEET, lane, search: .27 }); this.gait.sweep = (i, a, b, step, t) => { const F = this.swingBase(PFEET[i], a, b, t, {}), c = Math.cos(F.pitch), s = Math.sin(F.pitch), cy = Math.cos(F.yaw), sy = Math.sin(F.yaw); return SOLE3.map(([u, v, r]) => { const q = u * c + v * s; return [F.ank.x + cy * q - sy * r, F.ank.y - u * s + v * c, F.ank.z + sy * q + cy * r]; }); }; this.names = meta.bones; this.B = Object.fromEntries(meta.bones.map((b, i) => [b, i])); this.J = {}; this.par = {}; for (const b of meta.bones) { const [h, t, p] = meta.joints[b]; this.J[b] = { h: V(...h), t: V(...t) }; this.par[b] = p; }
    this.W = this.names.map(m4); this.Q = {}; this.ph0 = .15; this.needs = new Map(); this.feet = PFEET.map(f => ({ f, ank: V(0, 0, 0), knee: V(0, 0, 0), hip: V(0, 0, 0), pitch: 0 }));
    // 手の静立基底（指の向き・掌の向き）
    this.hand = {}; for (const s of ['L', 'R']) { const j = n => this.J[n + '.' + s], f = j('finger3-1').h.clone().sub(j('wrist').h).normalize(), d = j('metacarpal1').t.clone().sub(j('metacarpal4').t), n = V(0, 0, 0).crossVectors(f, d).normalize(); if (s === 'R') n.negate(); this.hand[s] = { f, n, q: this.basis(f, n) }; }
    this.look = { yaw: 0, pitch: 0, roll: 0 }; this.handOn = 1; this.anchor = null; this.curlL = .20; this.curlR = .55;
  }
  basis(f, n) { const F = f.clone().normalize(), N = n.clone().addScaledVector(F, -n.dot(F)).normalize(), S = V(0, 0, 0).crossVectors(F, N); return rotOf(m4().makeBasis(F, N, S)); }
  set(b, q, p) { this.Q[b] = q; const h = this.J[b].h; this.W[this.B[b]].compose(p.clone().sub(h.clone().applyQuaternion(q)), q, _o); }        // 関節 h が世界の p に来る剛体変位
  at(b, v) { return v.clone().applyMatrix4(this.W[this.B[b]]); }
  child(b, q) { const p = this.par[b]; this.set(b, q ? this.Q[p].clone().multiply(q) : this.Q[p].clone(), this.at(p, this.J[b].h)); }                     // 親に対する局所回転（静立座標軸）
  aim(b, pos, end, to, tw) { const q0 = tw || this.Q[this.par[b]], v = end.clone().sub(this.J[b].h).applyQuaternion(q0).normalize(), q = new THREE.Quaternion().setFromUnitVectors(v, to.clone().sub(pos).normalize()).multiply(q0); this.set(b, q, pos); }
  pit(t) { return t < .16 ? lerp(-.30, 0, smooth(t / .16)) : t < .52 ? 0 : .78 * smooth((t - .52) / .48) ** 1.2; }                       // 立脚中の足の角度：踵で着き、平らになり、踵から離れる
  place(h, p, out) { const d = V(Math.cos(h.yaw), 0, Math.sin(h.yaw)), n = V(...h.n), D = d.addScaledVector(n, -d.dot(n)).normalize(), c = Math.cos(p), s = Math.sin(p), piv = p < 0 ? -HEEL : BALL, x = -piv, y = ANK; return out.set(h.x, h.y, h.z).addScaledVector(D, piv + x * c + y * s).addScaledVector(n, -x * s + y * c + .001); }
  // 遊脚の足首（障害物の持ち上げを除く）
  swingBase(f, A, B, t, F) { const h = swingProgress(t), a = this.place(A, this.pit(1), V(0, 0, 0)), b = this.place(B, this.pit(0), V(0, 0, 0)); F.ank = (F.ank || V(0, 0, 0)).lerpVectors(a, b, h); F.ank.y += f.clear * Math.sin(Math.PI * Math.pow(t, .8)); F.pitch = t < .5 ? lerp(this.pit(1), .10, smooth(t / .5)) : lerp(.10, this.pit(0), smooth((t - .5) / .5)); let dy = B.yaw - A.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); F.yaw = A.yaw + dy * smooth(t); return F; }
  foot(i, gp) {
    const F = this.feet[i], f = F.f, st = this.gait.foot(i, gp); F.st = st;
    if (st.stance) { F.pitch = this.pit(st.t); this.place(st.a, F.pitch, F.ank); F.yaw = st.a.yaw; F.n = V(...st.a.n); }
    else { this.swingBase(f, st.a, st.b, st.t, F); F.ank.y += st.arc.need * liftShape(st.t, st.arc.c, st.arc.d); F.n = V(...st.a.n).lerp(V(...st.b.n), st.t).normalize(); }
    F.toe = Math.max(0, F.pitch) * (st.stance ? 1 : 1 - smooth(clamp(st.t / .35, 0, 1)));      // 母趾球から先の折れ。踵が上がっても、つま先は地面に平らに残る
    return F;
  }
  // 靴の点（足首座標）を、つま先の折れ込みで動かす
  static bend(p, toe) { const u = p.x - BALL; if (u > -.02 && toe) { const w = smooth(clamp((u + .02) / .03, 0, 1)), a = toe * w, c = Math.cos(a), s = Math.sin(a), y = p.y + ANK; p.x = BALL + u * c - y * s; p.y = -ANK + u * s + y * c; } return p; }
  frame(gp) {
    const s = this.plan.s(gp), c1 = Math.cos(TAU * (gp - DUTYMID)), c2 = Math.cos(2 * TAU * (gp - DUTYMID)), p = this.path.off(s, this.lane - c1 * .018), d = this.path.dir(s, .4), yaw = Math.atan2(-d[1], d[0]); let h = 0, w = 0; for (let j = -3; j <= 3; j++) { const k = Math.exp(-((j / 1.8) ** 2)), q = this.path.off(s + j * .14, this.lane); h += k * groundH(q[0], q[1]); w += k; } h /= w;
    const yp = yaw - .075 * Math.cos(TAU * gp), roll = c1 * .035, qP = new THREE.Quaternion().setFromAxisAngle(Y, yp).multiply(new THREE.Quaternion().setFromAxisAngle(X, roll)).multiply(new THREE.Quaternion().setFromAxisAngle(Z, -.03));
    return { s, yaw, c1, c2, h, qP, pos: V(p[0], h + this.J.root.h.y - .022 + .012 * c2, p[1]).add(V(this.J.root.h.x, 0, 0).applyAxisAngle(Y, yaw)) };
  }
  need(j) { let r = this.needs.get(j); if (r !== undefined) return r; const gp = j / 24, F = this.frame(gp); r = 0; this.set('root', F.qP, F.pos); for (let i = 0; i < 2; i++) { const f = this.foot(i, gp), hip = this.at('root', this.J['upperleg01.' + f.f.side].h); const D = hip.distanceTo(f.ank), max = this.legLen() * .997; if (D > max) { const dy = hip.y - f.ank.y, hx = Math.sqrt(Math.max(0, D * D - dy * dy)); r = Math.max(r, hx < max ? dy - Math.sqrt(max * max - hx * hx) : .05); } } if (this.needs.size > 3000) this.needs.clear(); this.needs.set(j, r); return r; }
  legLen() { return this._ll ||= this.J['upperleg01.R'].h.distanceTo(this.J['lowerleg01.R'].h) + this.J['lowerleg01.R'].h.distanceTo(this.J['foot.R'].h); }
  sink(gp) { const c = gp * 24, j0 = Math.round(c); let o = 0, W = 0; for (let j = j0 - 7; j <= j0 + 7; j++) { let m = 0; for (let k = -3; k <= 3; k++) m = Math.max(m, this.need(j + k)); const w = Math.exp(-(((j - c) / 2.6) ** 2)); o += w * m; W += w; } return o / W; }
  // 2骨IK：根元 o, 先 t, 長さ a b, 曲げ方向 pole
  ik2(o, t, a, b, pole) { const d = t.clone().sub(o), D = clamp(d.length(), .05, (a + b) * .9995), u = d.normalize(), p = pole.clone().addScaledVector(u, -pole.dot(u)).normalize(), c = clamp((a * a + D * D - b * b) / (2 * a * D), -1, 1); return { j: o.clone().addScaledVector(u, a * c).addScaledVector(p, a * Math.sqrt(1 - c * c)), e: o.clone().addScaledVector(u, D) }; }
  solve(sDeer, t, deer) {
    const gp = this.gp = (sDeer + this.fwd) / this.stride, q = (a, x) => new THREE.Quaternion().setFromAxisAngle(a, x), J = this.J; const sk = this.sink(gp), F = this.F = this.frame(gp); F.pos.y -= sk; this.set('root', F.qP, F.pos); this.yaw = F.yaw; const brea = Math.sin(t * TAU / 3.9);
    // 脚
    for (let i = 0; i < 2; i++) { const f = this.foot(i, gp), s = '.' + f.f.side; this.child('pelvis' + s); f.hip.copy(this.at('root', J['upperleg01' + s].h)); const fw = V(Math.cos(f.yaw), 0, Math.sin(f.yaw)), pole = X.clone().applyQuaternion(F.qP).multiplyScalar(.5).addScaledVector(fw, .5), a = J['upperleg01' + s].h.distanceTo(J['lowerleg01' + s].h), b = J['lowerleg01' + s].h.distanceTo(J['foot' + s].h), r = this.ik2(f.hip, f.ank, a, b, pole); f.knee.copy(r.j); f.reach = f.hip.distanceTo(f.ank) / (a + b); f.err = r.e.distanceTo(f.ank);
      this.aim('upperleg01' + s, f.hip, J['lowerleg01' + s].h, r.j); this.child('upperleg02' + s); this.aim('lowerleg01' + s, r.j, J['foot' + s].h, f.ank); this.child('lowerleg02' + s);
      const D = fw.addScaledVector(f.n, -fw.dot(f.n)).normalize(), c = Math.cos(f.pitch), sn = Math.sin(f.pitch), x = D.clone().multiplyScalar(c).addScaledVector(f.n, -sn), y = D.clone().multiplyScalar(sn).addScaledVector(f.n, c); f.M = m4().makeBasis(x, y, V(0, 0, 0).crossVectors(x, y)).setPosition(f.ank); this.set('foot' + s, rotOf(f.M), f.ank); }
    // 体幹：骨盤の回旋を胸で打ち消し、頭は進行方向＋視線
    const cY = .075 * Math.cos(TAU * gp), k = 1 / 5; ['spine05', 'spine04', 'spine03', 'spine02', 'spine01'].forEach((b, i) => { this.child(b, q(Y, (cY * 1.65) * k).multiply(q(X, -F.c1 * .035 * 1.15 * k)).multiply(q(Z, .03 * k + (i > 2 ? .004 * brea : 0)))); });
    const L = this.look, up = L.pitch, ny = L.yaw - cY * .65; ['neck01', 'neck02', 'neck03'].forEach(b => this.child(b, q(Y, ny * .17).multiply(q(Z, up * .15 - .012)))); this.child('head', q(Y, ny * .49).multiply(q(Z, up * .55 + .010 * F.c2)).multiply(q(X, L.roll)));
    // 腕
    const sw = Math.sin(TAU * (gp - DUTYMID)); for (const s of ['R', 'L']) { const S = s === 'L' ? -1 : 1, e = '.' + s; const onDeer = s === 'L' && this.anchor && this.handOn > 0; this.child('clavicle' + e, q(X, -S * (onDeer ? .02 : -.02)).multiply(q(Y, -.03 * S * sw * (onDeer ? 0 : 1)))); this.child('shoulder01' + e);
      const o = this.at('shoulder01' + e, J['upperarm01' + e].h), a = J['upperarm01' + e].h.distanceTo(J['lowerarm01' + e].h), b = J['lowerarm01' + e].h.distanceTo(J['wrist' + e].h), ch = this.Q.spine01, dir = v => v.clone().applyQuaternion(ch); let tgt, pole, Hq;
      if (onDeer) { const A = this.anchorWorld(), n = A.n, fw = V(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), fd = fw.clone().multiplyScalar(.80).addScaledVector(Y, .55).addScaledVector(n, -.10); fd.addScaledVector(n, -fd.dot(n) - .12).normalize(); Hq = this.basis(fd, n.clone().negate()).multiply(this.hand[s].q.clone().invert()); const palm = J['metacarpal2' + e].t.clone().add(J['metacarpal3' + e].t).multiplyScalar(.5).addScaledVector(this.hand[s].n, .013).sub(J['wrist' + e].h).applyQuaternion(Hq); tgt = A.p.clone().addScaledVector(n, .012).sub(palm); pole = dir(V(-.55, -1, S * .15)); this.contact = A.p; }
      else { const sa = .26 * sw * S * 1, el = .42 + .16 * Math.max(0, sw * S); const d1 = V(Math.sin(sa) * 1, -Math.cos(sa), S * .40).normalize(), el0 = o.clone().add(dir(d1).multiplyScalar(a)), d2 = V(Math.sin(sa + el), -Math.cos(sa + el), S * .34).normalize(); tgt = el0.clone().add(dir(d2).multiplyScalar(b)); pole = dir(V(-1, -.1, S * .3)); const fd = d2.clone().add(V(.05, -.12, -S * .16)).normalize(); Hq = this.basis(dir(fd), dir(V(-.25, .0, -S))).multiply(this.hand[s].q.clone().invert()); }
      if (s === 'R' && this.rightHand) { const r = this.rightHand(this, F, sw); if (r) { tgt = r.p; Hq = this.basis(r.f, r.n).multiply(this.hand[s].q.clone().invert()); pole = r.pole || pole; } }
      const r = this.ik2(o, tgt, a, b, pole); this.aim('upperarm01' + e, o, J['lowerarm01' + e].h, r.j); this.child('upperarm02' + e); this.aim('lowerarm01' + e, r.j, J['wrist' + e].h, r.e, this.Q['upperarm02' + e]);
      // 手首のひねりの半分を前腕の先で受ける
      const ax = r.e.clone().sub(r.j).normalize(), rel = Hq.clone().multiply(this.Q['lowerarm01' + e].clone().invert()); let tw = 2 * Math.atan2(rel.x * ax.x + rel.y * ax.y + rel.z * ax.z, rel.w); tw = Math.atan2(Math.sin(tw), Math.cos(tw)); const q1 = this.Q['lowerarm01' + e]; this.set('lowerarm01' + e, q(ax, tw * .25).multiply(q1), r.j); this.set('lowerarm02' + e, q(ax, tw * .62).multiply(q1), r.j.clone().addScaledVector(ax, b * .5)); this.set('wrist' + e, Hq, r.e); this['armErr' + s] = r.e.distanceTo(tgt); this['elbow' + s] = r.j; this['wrist' + s] = r.e; this['shoulder' + s] = o;
      for (let i = 1; i <= 4; i++) this.child('metacarpal' + i + e); const H = this.hand[s], cu = s === 'L' ? this.curlL : this.curlR; for (let f = 1; f <= 5; f++) for (let j = 1; j <= 3; j++) { const b = `finger${f}-${j}${e}`, d = J[b].t.clone().sub(J[b].h).normalize(), axs = V(0, 0, 0).crossVectors(d, H.n).normalize(), c = cu * (f === 1 ? .35 : [.75, 1, .8][j - 1] * (.8 + .1 * f)); let r2 = q(axs, c); if (j === 1 && f > 1) r2.premultiply(q(H.n, (f - 3.2) * .05 * S * (onDeer ? (this.splayL ?? 4.4) : 3.0) * -1)); this.child(b, r2); } }
    return this;
  }
  // 鹿の皮膚の1点（骨の重みつき）を今の姿勢へ運ぶ
  anchorWorld() { const A = this.anchor, M = this.deer.M, p = V(0, 0, 0), n = V(0, 0, 0); for (let i = 0; i < 4; i++) { if (!A.w[i]) continue; const D = m4().copy(M[A.b[i]]).multiply(this.deer.bindInv[A.b[i]]); p.addScaledVector(A.p.clone().applyMatrix4(D), A.w[i]); n.addScaledVector(A.n.clone().transformDirection(D), A.w[i]); } return { p, n: n.normalize() }; }
}
export function anchorOn(bin, target, part = 'body') { const m = bin.meta.parts[part], b = m.bb, Q = bin[part + '.pos'], N = bin[part + '.nrm'], si = bin[part + '.si'], sw = bin[part + '.sw']; let k = 0, bd = 9; const at = i => V(b[0] + Q[i * 3] / 65535 * (b[3] - b[0]), b[1] + Q[i * 3 + 1] / 65535 * (b[4] - b[1]), b[2] + Q[i * 3 + 2] / 65535 * (b[5] - b[2])), T = V(...target); for (let i = 0; i < Q.length / 3; i++) { const d = at(i).distanceToSquared(T); if (d < bd) { bd = d; k = i; } } return { p: at(k), n: V(N[k * 3], N[k * 3 + 1], N[k * 3 + 2]).normalize(), b: [...si.slice(k * 4, k * 4 + 4)], w: [...sw.slice(k * 4, k * 4 + 4)].map(x => x / 255) }; }
