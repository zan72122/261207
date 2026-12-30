// 歩いて、しぐさをする者（姫・里の人）。動作は generator で「順番どおり」に書く
import * as THREE from 'three';
import { Human } from '../actors/figure.js';
import * as L from '../world/layout.js';
import { clamp, lerp, smooth } from '../engine/common.js';
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const _v = V3();
export class Walker {
  constructor(G, kind, x, z, yaw = 0, scale = 1) { this.G = G; this.kind = kind; this.h = new Human(G.F, kind, scale); this.x = x; this.z = z; this.yaw = yaw; this.v = 0; this.y = L.groundY(x, z); this.posing = false; this.gen = null; this.lookAt = null; this.k = 12; this.step = 0; this.max = 2.0; G.scene.add(this.h.mesh); this.sync(); this.h.solve(0); }
  get busy() { return !!this.gen; }
  run(g) { if (this.gen) { const o = this.gen; this.gen = null; try { o.return(); } catch (e) { console.error(e); } } this.posing = false; this.sit = null; this.gen = g; return this; }
  sync() { const h = this.h; h.pos.set(this.x, this.y, this.z); h.yaw = this.yaw; }
  P(x, y, z, out = V3()) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return out.set(this.x + x * c + z * s, this.y + y, this.z - x * s + z * c); }
  // ── 部品
  *wait(t, f) { let a = 0; while (a < t) { a += this.G.dt; f && f(Math.min(a / t, 1), a); yield; } }
  *tw(t, f) { let a = 0; for (;;) { a += this.G.dt; const u = Math.min(a / t, 1); f(u * u * (3 - 2 * u), u); yield; if (u >= 1) return; } }
  *face(x, z, sp = 9) { for (let i = 0; i < 90; i++) { const e = wrap(Math.atan2(x - this.x, z - this.z) - this.yaw); if (Math.abs(e) < .04) return; this.yaw += Math.sign(e) * Math.min(Math.abs(e), sp * this.G.dt * clamp(Math.abs(e) * 1.6, .25, 1)); yield; } }
  *go(x, z, o = {}) { const G = this.G, pts = L.route(this.x, this.z, x, z); if (!pts.length) return false; let tot = Math.hypot(pts[0][0] - this.x, pts[0][1] - this.z); for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); this.posing = false; let i = 0; const stop = o.stop ?? .06; let guard = 0;
    while (i < pts.length) { const p = pts[i], dx = p[0] - this.x, dz = p[1] - this.z, d = Math.hypot(dx, dz); const last = i === pts.length - 1; if (d < (last ? stop : .16)) { tot -= 0; i++; continue; } const top = Math.min(o.max ?? 9, this.slow ?? 9, tot > 5.5 ? this.run_ ?? 3.35 : this.max), want = last ? Math.min(top, .55 + d * 2.6) : top, e = wrap(Math.atan2(dx, dz) - this.yaw), turn = Math.sign(e) * Math.min(Math.abs(e), 10 * G.dt); this.yaw += turn; const k = clamp(1.25 - Math.abs(e) * .7, .12, 1); this.v += (want * k - this.v) * (1 - Math.exp(-G.dt * 7)); const s = Math.min(this.v * G.dt, d); this.x += dx / d * s; this.z += dz / d * s; tot = Math.max(0, tot - s); this.moved = s; if (++guard > 6000) return false; yield; }
    this.v = Math.min(this.v, .6); return true; }
  // 相手のそば(距離 r)へ行って向きあう。sides で立つ向きの候補を絞れる
  *near(x, z, r = .8, o = {}) { let b = null, bd = 1e9; const ax = o.from ?? this; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (!L.free(X, Z)) continue; const d = Math.hypot(X - ax.x, Z - ax.z) + (o.prefer !== undefined ? Math.abs(wrap(a - o.prefer)) * (o.w ?? 2) : 0); if (d < bd) { bd = d; b = [X, Z]; } } if (!b) { const n = L.nearestFree(x, z); if (n) b = n; else return false; } const ok = yield* this.go(b[0], b[1], o); yield* this.face(x, z); return ok; }
  idle(t) { const h = this.h, T = this.G.time + this.x, p = h.t; h.base(p); p.sp[0] = .015 + Math.sin(T * 1.6) * .012; p.hip[1] = Math.sin(T * 1.6) * .003 - .004; p.hip[0] = Math.sin(T * .43) * .012; p.hr[2] = Math.sin(T * .43) * .025; p.sp[2] = -p.hr[2] * .8; p.hd[1] = Math.sin(T * .31 + 1) * .22 * Math.max(0, Math.sin(T * .17)); return p; }
  lookTo(p, x, y, z, k = 1) { const h = this.h, dy = y - (this.y + (h.f.hy || 1) * h.s), d = Math.hypot(x - this.x, z - this.z); const e = clamp(wrap(Math.atan2(x - this.x, z - this.z) - this.yaw), -1.05, 1.05); p.hd[1] += e * k; p.hd[0] += clamp(-Math.atan2(dy, d), -.5, .6) * k; }
  update(dt) {
    this.moved = 0; if (this.gen) { let r; try { r = this.gen.next(); } catch (e) { console.error('act', this.kind, e.stack); r = { done: true }; } if (r.done) { this.gen = null; this.posing = false; } } if (!this.moved) this.v *= Math.exp(-dt * 12); const gy = L.groundY(this.x, this.z); this.y += (gy - this.y) * (1 - Math.exp(-dt * 16)); this.sync(); const h = this.h; let k = this.k;
    if (!this.posing) { if (this.v > .12) { h.walk(h.t, this.v / h.s, this.moved / h.s); k = 24; const s = Math.floor(h.phase / Math.PI); if (s !== this.step) { this.step = s; this.onStep && this.onStep(); } } else this.idle(); this.pose && this.pose(h.t); }
    if (this.lookAt && !this.noLook) { const q = typeof this.lookAt === 'function' ? this.lookAt(_v) : this.lookAt; if (q) { const d = Math.hypot(q.x - this.x, q.z - this.z); if (d < 9 && Math.abs(wrap(Math.atan2(q.x - this.x, q.z - this.z) - this.yaw)) < 1.9) this.lookTo(h.t, q.x, q.y, q.z, .75); } }
    h.ease(dt, k); h.solve(dt); }
  // ── しぐさの型（姿勢の目標を書く）
  crouch(p, d = .5, lean = .5) { const J = this.h.J, H = J[0].y; p.hip[1] = -H * d; p.hip[2] = -H * .16 * d; p.sp[0] = lean; p.hr[0] = .12 * d; p.hd[0] = -lean * .35; p.fl[2] = .09; p.fr[2] = -.09; p.fl[0] *= 1.25; p.fr[0] *= 1.25; p.fr[3] = .45 * d; p.kl = [.35, 0, 1]; p.kr = [-.35, 0, 1]; return p; }
  seiza(p, look = .1) { const J = this.h.J, H = J[0].y; p.hip[1] = -H + H * .46; p.hip[2] = -.05; p.sp[0] = .06; p.hd[0] = look; for (const [n, s] of [['fl', 1], ['fr', -1]]) p[n] = [s * J[13].x * 1.1, .075, -H * .44, 1.25]; p.kl = [.12, -.2, 1]; p.kr = [-.12, -.2, 1]; const y = J[0].y * .52, z = .17 * H / .5; p.hl = [.05, y, z]; p.hR = [-.05, y, z]; return p; }
  agura(p) { const J = this.h.J, H = J[0].y; p.hip[1] = -H + H * .27; p.sp[0] = .16; p.hd[0] = .22; p.fl = [-.045, .06, H * .40, .5, -1.0]; p.fr = [.045, .06, H * .30, .5, 1.0]; p.kl = [1.1, .15, .55]; p.kr = [-1.1, .15, .55]; p.hl = [.10, H * .55, H * .42]; p.hR = [-.10, H * .55, H * .42]; return p; }
}
