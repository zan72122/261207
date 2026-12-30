// 姫：指された所まで道を選んで歩き、灯をともし、列車に乗り、手を振る。立っている床は「ホーム」か「展望車」
import { clamp, lerp, wrap, damp } from '../base/math.js'; import { GESTURES } from '../../princess/rig.js'; import { DECK_Y } from './track.js';
const WALK = 1.45, RUN = 2.35;
export class Princess {
  constructor(rig, nav, train) { this.rig = rig; this.nav = nav; this.tr = train; this.on = null; this.p = [-12.5, 0, 0.8]; this.h = -0.5; this.v = 0; this.path = []; this.then = null; this.g = null; this.gq = []; this.look = null; this.pose = 'stand'; this.seatH = 0; this.mood = 0.5; this.wind = [0, 0, 0]; this.face = null; this.hop = 0; this.pal = new Float32Array(rig.pal.length); this.steps = 0; this.onStep = null; this.idle = 0; rig.place(this.p[0], 0, this.p[2], this.h); this.gy = () => 0; }
  get walk() { return this.on ? this.nav.deck : this.nav.walk; }
  get busy() { return this.path.length > 0 || !!this.g || this.gq.length > 0; }
  ground(x, z) { if (this.on) return DECK_Y; const zc = 2.62; return this.bridge ? lerp(0, this.bridge, clamp((z - zc + 0.03) / 0.06)) : 0; } // 乗り降りのときだけ車両の床へ続く
  // 床の上の点へ歩く
  go(x, z, then = null, face = null, run = null) { if (this.pose === 'sit') this.stand(); const P = this.walk.path([this.p[0], this.p[2]], [x, z]); this.path = P; this.then = then; this.face = face; this.idle = 0; let L = 0, a = [this.p[0], this.p[2]]; for (const q of P) { L += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; } this.max = run ?? (L > 3.4 ? RUN : WALK); return L; }
  goRaw(pts, then) { this.path = pts.slice(); this.then = then; this.face = null; this.max = WALK; }
  stop() { this.path = []; this.then = null; }
  gesture(name, target = null, at = null, onAt = null) { this.gq.push({ name, target, at, onAt, t: 0 }); if (this.gq.length > 3) this.gq.splice(1, 1); }
  clearG() { this.gq.length = 0; }
  sit(x, z, h, seatH) { this.go(x, z, () => { this.pose = 'sit'; this.seatH = seatH; }, h); } stand() { this.pose = 'stand'; }
  // 世界の点を姫のいる床の座標へ
  toLocal(p) { return this.on ? this.tr.inv(this.on, p) : p; } toWorld(p) { return this.on ? this.tr.pt(this.on, p) : p; }
  get world() { return this.toWorld(this.p); }
  head() { const q = this.rig.joints('head'); return this.toWorld([q[0], q[1], q[2]]); }
  hand(right = true) { const q = this.rig.joints(right ? 'fingerR' : 'fingerL'); return this.toWorld([q[0], q[1], q[2]]); }
  // 乗り移り: 止まっている列車のそばで座標の取り方だけ替える（見た目は動かない）
  board(car) { const m = car.m, y = this.tr.yaw(car); this.rig.carry(-m[12], -m[13], -m[14], -y, m[12], m[14]); this.p = this.tr.inv(car, this.p); this.h = wrap(this.h - y); this.on = car; this.bridge = 0; }
  leave() { const c = this.on, m = c.m, y = this.tr.yaw(c); const w = this.tr.pt(c, this.p); this.rig.carry(m[12], m[13], m[14], y, 0, 0); this.p = w; this.h = wrap(this.h + y); this.on = null; }
  update(dt) {
    let P = this.p, want = 0, wh = this.h; if (this.path.length) { let q = this.path[0], dx = q[0] - P[0], dz = q[1] - P[2], d = Math.hypot(dx, dz); while (this.path.length > 1 && d < 0.22) { this.path.shift(); q = this.path[0]; dx = q[0] - P[0]; dz = q[1] - P[2]; d = Math.hypot(dx, dz); } let rest = d; for (let i = 1; i < this.path.length; i++) rest += Math.hypot(this.path[i][0] - this.path[i - 1][0], this.path[i][1] - this.path[i - 1][1]); if (this.path.length === 1 && d < 0.05) { this.path = []; const f = this.then; this.then = null; if (f) { f(); P = this.p; wh = this.h; /* 乗り降りで座標の取り方が替わる */ } } else { wh = Math.atan2(dx, dz); const turn = Math.abs(wrap(wh - this.h)); want = Math.min(this.max, Math.sqrt(2 * 2.2 * rest) + 0.12) * clamp(1.25 - turn * 0.85, 0.05, 1); this.d1 = d; } } else if (this.face !== null) { wh = this.face; if (Math.abs(wrap(wh - this.h)) < 0.03) this.face = null; }
    this.v += clamp(want - this.v, -5.5 * dt, 2.8 * dt); if (!this.path.length && this.v < 0.3) this.v = Math.max(0, this.v - 3 * dt); const rate = this.path.length ? 7.5 : 4.2; const dh = clamp(wrap(wh - this.h), -rate * dt, rate * dt); this.h = wrap(this.h + dh * (this.path.length ? 1 : 0.9)); if (this.path.length) { const step = Math.min(this.v * dt, this.d1); const nx = P[0] + Math.sin(this.path.length ? Math.atan2(this.path[0][0] - P[0], this.path[0][1] - P[2]) : this.h) * step, nz = P[2] + Math.cos(Math.atan2(this.path[0][0] - P[0], this.path[0][1] - P[2])) * step; P[0] = nx; P[2] = nz; } P[1] = this.ground(P[0], P[2]);
    if (!this.g && this.gq.length && !this.path.length && (this.face === null || Math.abs(wrap(this.face - this.h)) < 0.4)) { this.g = this.gq.shift(); this.g.t = 0; } const g = this.g; if (g) { const t0 = g.t; g.t += dt; if (g.at !== null && t0 < g.at && g.t >= g.at && g.onAt) g.onAt(); if (g.t >= GESTURES[g.name]) this.g = null; }
    this.idle = this.busy ? 0 : this.idle + dt; const L = (p) => (p ? this.toLocal(p) : null); let w = this.wind; if (this.on) { const m = this.on.m; w = [m[0] * w[0] + m[2] * w[2], 0, m[8] * w[0] + m[10] * w[2]]; } const sp = Math.hypot(w[0], w[2]); if (sp > 7) w = [(w[0] / sp) * 7, 0, (w[2] / sp) * 7];
    this.rig.update(dt, { x: P[0], y: P[1], z: P[2], heading: this.h, speed: this.v, groundY: (x, z) => this.ground(x, z), look: L(this.look), wind: w, pose: this.pose, seatH: this.seatH, gesture: this.g ? { name: this.g.name, t: this.g.t, target: L(this.g.target) } : null, mood: this.mood });
    // 足音: 進んだ距離で
    this.acc = (this.acc || 0) + this.v * dt; const st = 0.42 + this.v * 0.14; if (this.v > 0.4 && this.acc > st) { this.acc = 0; this.steps++; if (this.onStep) this.onStep(this.v, !!this.on); } void damp;
  }
  // 描くための行列（車両に乗っている間は車両の行列を掛ける）
  palette() { const a = this.rig.pal, o = this.pal; if (!this.on) { o.set(a); return o; } const m = this.on.m; for (let i = 0; i < a.length; i += 12) for (let c = 0; c < 4; c++) { const x = a[i + c], y = a[i + 4 + c], z = a[i + 8 + c], w = c === 3 ? 1 : 0; o[i + c] = m[0] * x + m[4] * y + m[8] * z + m[12] * w; o[i + 4 + c] = m[1] * x + m[5] * y + m[9] * z + m[13] * w; o[i + 8 + c] = m[2] * x + m[6] * y + m[10] * z + m[14] * w; } return o; }
}
