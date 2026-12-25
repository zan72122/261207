// カメラ：姫のまわりを回る目。指で回す・つまんで寄る。形（箱・円柱）と床にぶつかったら手前で止まる。触っていない時だけ、そっと良い向きへ戻る
import * as THREE from 'three';
const V = () => new THREE.Vector3(), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
export class Rig {
  constructor(cam, world) { this.cam = cam; this.w = world; this.yaw = 2.6; this.pit = .20; this.dist = 5.6; this.tYaw = this.yaw; this.tPit = this.pit; this.tDist = this.dist; this.focus = V(); this.tFocus = V(); this.eye = V(); this.vy = 0; this.vp = 0; this.free = 99; this.real = this.dist; this.shot = null; this.look = V(); this.side = V(); this.min = 2.1; this.max = 12.5; this.off = V(); this.first = true; this.sh = 0; this.ck = 0; this.dy = 0; this.dp = 0; this.via = null; this.lift = 0; this.push = 0; this.hop = null; this.oy = this.yaw; this.op = this.pit; this._d = V(); }
  drag(dx, dy) { this.free = 0; const k = 3.3 / Math.max(innerHeight, 1); this.tYaw -= dx * k; this.tPit = clamp(this.tPit + dy * k * .8, -.20, 1.15); this.vy = -dx * k; this.vp = dy * k * .5; }
  zoom(f) { this.free = 0; this.tDist = clamp(this.tDist * f, this.min, this.max); }
  reach(yaw, pit, D) { this._d.set(Math.sin(yaw) * Math.cos(pit), Math.sin(pit), Math.cos(yaw) * Math.cos(pit)); return this.w.sweep(this.focus, this._d, D, .34); }
  // いまの所と、0.6 秒先に歩いて行く所の、両方で見通せる距離
  near2(yaw, pit, D) { let l = this.reach(yaw, pit, D); const q = this.lead; if (q && l > 1 && (q.x || q.z)) { this.focus.add(q); l = Math.min(l, this.reach(yaw, pit, D)); this.focus.sub(q); } return l; }
  // 望みの向きが柱や木でふさがっていたら、姫がよく見える近くの向きへそらす（0.3 秒ごとに選び直す）
  best(w, dt) {
    if ((this.ck -= dt) > 0) return; this.ck = .2; this.hur = this.near2(this.yaw, this.pit, 3.2) < 1.8; const D = Math.max(w.dist, 2.6); let m = -1e9, y = 0, p = 0; for (const dp of [0, .26, .52]) for (const a of [0, .25, -.25, .5, -.5, .8, -.8, 1.15, -1.15, 1.6, -1.6, 2.1, -2.1, 2.6, -2.6, 3.1]) { const l = this.near2(w.yaw + a, w.pit + dp, D), v = 3 * l / D - Math.max(0, 2.4 - l) * 1.4 - Math.abs(a) * .5 - dp * .9 - Math.abs(wrap(a - this.dy)) * .22 - Math.abs(dp - this.dp) * .2; if (v > m) { m = v; y = a; p = dp; } } this.dy = y; this.dp = p; this.via = this.route(w.yaw + y, w.pit + p);
  }
  // 望みの向きまでまっすぐ回ると柱などに当たる時は、上や反対側から回り込む道すじを探し、その途中の向きを返す（まっすぐ行けるなら null）
  route(gy, gp) {
    const D = 3.2, dy = wrap(gy - this.yaw), n = Math.ceil(Math.abs(dy) / .16); let ok = true; for (let i = 1; i <= n && ok; i++) if (this.reach(this.yaw + dy * i / n, this.pit + (gp - this.pit) * i / n, D) < 1.4) ok = false; if (ok) return null;
    const A = 24, PT = [.12, .4, .75, 1.1], N = A * 4, st = Math.PI * 2 / A, c = (this._c ||= new Float32Array(N)), g = (this._g ||= new Float32Array(N)), from = (this._f ||= new Int16Array(N)), dn = (this._n ||= new Uint8Array(N)); c.fill(-1); g.fill(1e9); from.fill(-1); dn.fill(0);
    const pi = p => { let b = 0; for (let i = 1; i < 4; i++) if (Math.abs(PT[i] - p) < Math.abs(PT[b] - p)) b = i; return b; }, ai = a => ((Math.round(a / st) % A) + A) % A, cost = k => { if (c[k] < 0) { const l = this.reach((k % A) * st, PT[k / A | 0], D); c[k] = 1 + (l < 1.4 ? 40 : l < 1.8 ? 2 : 0) + (k / A | 0) * .12; } return c[k]; };
    const s0 = pi(this.pit) * A + ai(this.yaw), e = pi(gp) * A + ai(gy); g[s0] = 0; for (;;) { let b = -1, m = 1e9; for (let k = 0; k < N; k++) if (!dn[k] && g[k] < m) { m = g[k]; b = k; } if (b < 0 || b === e) break; dn[b] = 1; const a = b % A, q = b / A | 0; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const yy = q + y; if (yy < 0 || yy > 3) continue; const k = yy * A + (a + x + A) % A, v = m + cost(k) * (y ? .9 : 1); if (v < g[k]) { g[k] = v; from[k] = b; } } }
    const P = []; for (let k = e; k >= 0 && k !== s0; k = from[k]) P.push(k); if (P.length < 2) return null; const k = P[Math.max(P.length - 2, 0)]; return [(k % A) * st, PT[k / A | 0]];
  }
  // 望みの構図へ（演出）。{yaw,pit,dist,at,rate,t}
  frame(s) { this.shot = s; } release() { this.shot = null; }
  update(dt, pr, moving, want) {
    this.free += dt; const s = this.shot;
    if (s) { const r = s.rate ?? 1.2; if (this.free > (s.hold ?? 1.2)) { const gy = s.yaw + (s.sw || 0) * Math.sin((s.t += dt) * .45); if ((this.ck -= dt) <= 0) { this.ck = .3; this.via = this.route(gy, s.pit); } const v = this.via, q = v ? Math.max(r, 2.6) : r; this.tYaw = this.tYaw + clamp(wrap((v ? v[0] : gy) - this.tYaw), -(s.max ?? 9), s.max ?? 9) * (1 - Math.exp(-q * dt)); this.tPit = damp(this.tPit, v ? v[1] : s.pit, q, dt); this.tDist = damp(this.tDist, s.dist, r, dt); } if (s.mix !== undefined) this.off.lerp(s.at.clone().sub(pr).multiplyScalar(s.mix), 1 - Math.exp(-r * dt)); }
    else { this.off.multiplyScalar(Math.exp(-1.4 * dt)); if (this.free > (want && want.k ? 1.2 : 2.2) && want) { this.best(want, dt); const v = this.via, r = Math.max(want.k || (moving ? .75 : .38), this.hur ? 2.4 : v ? 2.6 : this.dy || this.dp ? 1.5 : 0);      // いまの向きがもうすぐふさがる時は、早めに回る
      this.tYaw += clamp(wrap((v ? v[0] : want.yaw + this.dy) - this.tYaw), -1.2, 1.2) * (1 - Math.exp(-r * dt)); this.tPit = damp(this.tPit, v ? v[1] : want.pit + this.dp, r, dt); this.tDist = damp(this.tDist, want.dist, r * .8, dt); } else if (this.free > .02) { this.tYaw += this.vy * dt * 14; this.tPit = clamp(this.tPit + this.vp * dt * 14, -.20, 1.15); this.vy *= Math.exp(-5 * dt); this.vp *= Math.exp(-5 * dt); } }
    this.yaw += (this.tYaw - this.yaw) * (1 - Math.exp(-11 * dt)); this.pit = damp(this.pit, this.tPit, 10, dt); this.dist = damp(this.dist, this.tDist, 6, dt);
    this.tFocus.copy(pr); this.tFocus.y += clamp(.72 + .09 * this.dist, .85, 1.55); this.tFocus.add(this.off); if (this.first) { this.focus.copy(this.tFocus); this.first = false; } const nr = clamp((3 - this.real) / 2, 0, 1); this.focus.lerp(this.tFocus, 1 - Math.exp(-(5.5 + 16 * nr) * dt)); this.focus.y = damp(this.focus.y, this.tFocus.y - .22 * nr, 1.5, dt);
    // すぐ後ろが壁や扉なら、そちらへは回さない（最後によかった向きに留める。姫が動いてそこもふさがったら、近くの空いた向きへ）
    // その前に、壁や柱が近い時はカメラを上へ持ち上げて、少し見下ろす形で姫の全身を見せる
    const R = .34, up = (y, p, on) => { let b = this.reach(y, p, this.dist), l = 0; if (b < 1.9 && this.dist > 1.9) for (const q of [.22, .44, .66, .88]) { if (p + q > 1.22) break; const m = this.reach(y, p + q, this.dist); if (m > b + .15) { b = m; l = q; } if (b > 2.2) break; } if (on) this.lw = l; return b; };
    // 回し続けたら、柱などを越えて向こう側の空いた向きへ、すっと移る
    if (this.hop !== null) { const e = wrap(this.hop - this.yaw), m = Math.min(Math.abs(e), 5.5 * dt); this.yaw += Math.sign(e) * m; this.tYaw = this.oy = this.yaw; this.op = this.pit; this.vy = 0; up(this.yaw, this.pit, true); if (Math.abs(e) < .03) this.hop = null; }
    else if (up(this.yaw, this.pit, true) < 1.35) { this.push += wrap(this.tYaw - this.oy); if (Math.abs(this.push) > .38) { const q = Math.sign(this.push); this.push = 0; for (let k = 2; k < 30; k++) if (up(this.oy + q * k * .11, this.op) > 1.7) { this.hop = this.oy + q * k * .11; break; } }
      if (up(this.oy, this.op, true) < 1.35) { let m = 1e9; for (const p of [this.op, .45, .9]) for (let k = -12; k <= 12; k++) { const a = this.oy + k * .26, c = Math.abs(k) * .26 + Math.abs(p - this.op); if (c < m && up(a, p) > 1.7) { m = c; this.ny = a; this.np = p; } } if (m < 1e9) { const q = 1 - Math.exp(-9 * dt); this.oy += wrap(this.ny - this.oy) * q; this.op += (this.np - this.op) * q; } } this.yaw = this.tYaw = this.oy; this.pit = this.tPit = this.op; this.vy = this.vp = 0; } else { this.oy = this.yaw; this.op = this.pit; this.push = 0; }
    this.lift = damp(this.lift, this.lw, this.lw > this.lift ? 7 : 1.8, dt); const pp = this.pit + this.lift, d = this.side.set(Math.sin(this.yaw) * Math.cos(pp), Math.sin(pp), Math.cos(this.yaw) * Math.cos(pp)); let L = this.w.sweep(this.focus, d, this.dist, R); L = Math.max(L, .5); this.real = L < this.real ? damp(this.real, L, 18, dt) : damp(this.real, L, 2.4, dt); if (this.real > L + .4) this.real = L + .4;
    this.eye.copy(this.focus).addScaledVector(d, this.real); this.w.pushOut(this.eye, R * .8); const g = this.w.top(this.eye.x, this.eye.z) + .30; if (this.eye.y < g) this.eye.y = g;
    this.cam.position.copy(this.eye); this.look.copy(this.focus); this.look.y -= .42 * clamp((2.6 - this.real) / 1.6, 0, 1);
    // 壁を背にしていて姫の後ろへ回れない時は、案内中の貝のほうへ視線だけを少し振る（姫は画面に残す）
    let pa = 0; const at = !s && want && want.at; const ex = this.look.x - this.eye.x, ez = this.look.z - this.eye.z; if (at && this.free > 1.2 && this.real > 2.4) { const h = Math.atan(Math.tan(this.cam.fov * Math.PI / 360) * this.cam.aspect), a = wrap(Math.atan2(at.x - this.eye.x, at.z - this.eye.z) - Math.atan2(ex, ez)), m = Math.min(h * .76, Math.max(h - .096, 0)); if (Math.abs(a) > h * .85) pa = clamp(a - Math.sign(a) * h * .85, -m, m); }
    this.pan = damp(this.pan || 0, pa, pa ? 1.6 : 3.2, dt); if (Math.abs(this.pan) > 1e-4) { const c = Math.cos(this.pan), q = Math.sin(this.pan); this.look.x = this.eye.x + ex * c + ez * q; this.look.z = this.eye.z + ez * c - ex * q; }
    if (this.sh > .001) { this.sh *= Math.exp(-3 * dt); } this.cam.lookAt(this.look); this.cam.updateMatrixWorld();
  }
}
export { damp, clamp, wrap };
