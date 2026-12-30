// 歩容計画（footfall planner）。
// 状態は「歩みの時計 g（1.0 = 1ストライド）」だけ。足 i の k 歩目は g = k+φi に着地し、k+φi+β に離地する。
// 体の道のり S(g) は計画表として先に決めておき、足場は「立脚中央に体がどこにいるか」から逆算する。
// → 位置は全て g の純関数。任意の時刻へ飛べる・巻き戻せる・計測が再現する。
import { groundH, groundN, solidH, obstructed, hash2 } from './terrain.js';

export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
export const smoother = t => { t = clamp(t, 0, 1); return t * t * t * (t * (t * 6 - 15) + 10); };

// 体の道のり計画表。dS/dg = ストライド長。途中で歩幅を変える（止まる・歩き出す）と未来側だけ書き換わる。
export class StridePlan {
  constructor(stride, res = 64) { this.res = res; this.S = [0]; this.stride = stride; this.L = stride; this.target = stride; this.keep = 0; }
  extend(n) { while (this.S.length <= n) { this.L += clamp(this.target - this.L, -this.stride * 1.6 / this.res, this.stride * 1.6 / this.res); this.S.push(this.S[this.S.length - 1] + this.L / this.res); } }
  s(g) {
    if (g < 0) return this.S[0] + g * this.stride;
    const u = g * this.res, i = Math.floor(u); this.extend(i + 2);
    return this.S[i] + (this.S[i + 1] - this.S[i]) * (u - i);
  }
  strideAt(g) { return (this.s(g + .02) - this.s(g - .02)) / .04; }
}

export class GaitPlanner {
  // feet: [{name, phase, duty, fwd, lat, yaw, clear, sole}]  fwd/lat は体原点からの中立足場（進行方向/右）。sole は足場の点から見た足裏の点 [前, 右]
  constructor({ path, plan, feet, search = .20, lane = 0 }) {
    Object.assign(this, { path, plan, feet, search, lane }); this.memo = new Map();
  }
  reset() { this.memo.clear(); }
  // 足 i の k 歩目の足場
  hold(i, k) {
    const key = i + ':' + k; let h = this.memo.get(key); if (h) return h;
    const f = this.feet[i], gm = k + f.phase + f.duty / 2, s = this.plan.s(gm);
    const jf = (hash2(i * 7.3 + 1, k * 1.7) - .5) * .03, jl = (hash2(i * 3.1 + 5, k * 2.9) - .5) * .018;
    let [x, z] = this.path.off(s + f.fwd + jf, this.lane + f.lat + jl);
    // 後肢は同側前肢の足跡をなぞる（direct register）。前の足跡が近ければそちらへ寄せる
    let front = null; if (f.register !== undefined) {
      const fr = this.feet[f.register], kf = Math.round(k + f.phase + f.duty / 2 - (fr.phase + fr.duty / 2) - (fr.fwd - f.fwd) / this.plan.stride);
      const p = front = this.hold(f.register, kf), dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz), w = .75 * (1 - smooth((d - .10) / .22));
      x += dx * w; z += dz * w;
    }
    // 候補点探索：平らで、足の裏のどの点も障害物に掛からない所を選ぶ（蹄先の1点だけで判定すると、後ろへ伸びる蹄底が石に刺さる）
    const dir = this.path.dir(s + f.fwd), yw = Math.atan2(dir[1], dir[0]) + f.yaw * Math.sign(f.lat), cy = Math.cos(yw), sy = Math.sin(yw), hit = (X, Z, m) => (f.sole || [[0, 0]]).some(([a, b]) => obstructed(X + cy * a - sy * b, Z + sy * a + cy * b, m)); let best = null;
    // 後足は後ろへ 30cm まで探し、まだ離れきらない同じ側の前足の跡を追い越す所を避ける（追い越すと、後脚が前脚を突き抜ける）
    for (let a = front ? -12 : -8; a <= 8; a++) for (let b = -2; b <= 2; b++) {
      const df = a / 8 * this.search, dl = b / 2 * this.search * .30, X = x + dir[0] * df - dir[1] * dl, Z = z + dir[1] * df + dir[0] * dl;
      const n = groundN(X, Z, .06), dev = df * df * 1.0 + dl * dl * 2.0;
      let c = dev * 40 + (1 - n[1]) * 1.2; if (hit(X, Z, .015)) c += 50; else if (hit(X, Z, .055)) c += .45;
      if (front) c += 12 * smooth(((X - front.x) * dir[0] + (Z - front.z) * dir[1] - .06) / .10);
      if (!best || c < best.c) best = { c, x: X, z: Z, n };
    }
    const L = this.plan.strideAt(gm);
    h = { x: best.x, y: groundH(best.x, best.z), z: best.z, n: best.n, yaw: Math.atan2(dir[1], dir[0]) + f.yaw * Math.sign(f.lat), s, k, i, L, blocked: best.c > 40 };
    if (this.memo.size > 4000) this.memo.clear();
    this.memo.set(key, h); return h;
  }
  // 時計 g における足 i の状態
  foot(i, g) {
    const f = this.feet[i], u = g - f.phase, k = Math.floor(u), l = u - k;
    if (l < f.duty) return { stance: true, k, t: l / f.duty, l, a: this.hold(i, k), b: null };
    const t = (l - f.duty) / (1 - f.duty);
    return { stance: false, k, t, l, a: this.hold(i, k), b: this.hold(i, k + 1), arc: this.arc(i, k) };
  }
  // 障害物を越える持ち上げ。this.sweep(i, a, b, step, t) は「持ち上げ無しの足の外形」の世界座標の点列を返す（鹿と人がそれぞれ用意する）。
  // 49時刻ぶん外形を動かし、どの点も地物の上面＋余裕を越えるのに必要な高さを求め、なめらかな台形 lift(t) = A·r(t/c)·r((1−t)/(1−d)) のうち A が最小の形で覆う。
  arc(i, k) {
    const key = 'a' + i + ':' + k; let r = this.memo.get(key); if (r) return r;
    const a = this.hold(i, k), b = this.hold(i, k + 1), step = Math.hypot(b.x - a.x, b.z - a.z), need = [];
    r = { need: 0, c: .5, d: .5, step }; this.memo.set(key, r); if (!this.sweep) return r;
    for (let j = 2; j <= 46; j++) { const t = j / 48, w = smooth(t / .22) * smooth((1 - t) / .22); let m = 0; for (const [x, y, z] of this.sweep(i, a, b, step, t)) { const gy = groundH(x, z), sy = solidH(x, z); m = Math.max(m, sy > gy + .003 ? sy + .014 - y : gy + .012 * w - .010 * (1 - w) - y); } if (m > .002) need.push([t, m]); }
    if (!need.length) return r; let best = 1e9;
    for (const c of [.16, .22, .30, .40, .50]) for (const d of [.40, .50, .60, .70, .78, .84]) { if (d < c) continue; let A = 0; for (const [t, m] of need) A = Math.max(A, m / Math.max(1e-3, liftShape(t, c, d))); const cost = A * (1 + .35 * (d - c)) + .012 * (c < .2 || d > .8 ? 1 : 0); if (cost < best) { best = cost; r.need = Math.min(A, .34); r.c = c; r.d = d; } }
    return r;
  }
}
export const liftShape = (t, c, d) => smoother(t / c) * smoother((1 - t) / (1 - d));
// 遊脚の水平進行 0→1。離地直後は遅れ、中盤で追い越し、着地前に減速（着地速度≒0）
export function swingProgress(t) { t = clamp(t, 0, 1); const u = 1 - Math.pow(1 - t, 1.12); return smooth(u) * .8 + smoother(u) * .2; }
