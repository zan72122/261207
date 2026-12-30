// 三人称カメラ。ドラッグでどちらへも回せる。壁と幹をよけ、見せ場では決まった構図へ寄る
import * as THREE from 'three';
import { POSTS, postT, thickT } from './nav.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)); const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const PILLARS = [[0, 0, .95, 6], [-34.1, 0, 1.35, 4.5]];

export class Cam {
  constructor(G) { this.G = G; for (const t of G.world.info.touches) if (t.kind === 'mushroom') POSTS.push([t.pos[0], t.pos[2], t.r * .95, t.pos[1] - 1.2, t.pos[1] + t.r * .5]); this.yaw = 0; this.pitch = .20; this.dist = 4.4; this.d = 4.4; this.tgt = V(); this.free = 9; this.shot = null; this.w = 0; this.fov = 50; this.wide = 0; this.p = V(0, 2, 8); this.l = V(); this.zoom = 1; this.shake = 0; this.vy = 0; this.vp = 0; this.lift = 0; }
  // 壁と太い幹までの空き
  _room(d) { const o = this.tgt; let w = thickT(o, d, 9); for (const [x, z, r, top] of PILLARS) { const ox = o.x - x, oz = o.z - z; if (Math.hypot(ox, oz) > 14) continue; const b = ox * d.x + oz * d.z, c = ox * ox + oz * oz - r * r, a = d.x * d.x + d.z * d.z, q = b * b - a * c; if (q > 0 && c > 0) { const s = (-b - Math.sqrt(q)) / a; if (s > 0 && s < w && o.y + d.y * s < top) w = s; } } return w - Math.max(.45, .12 / Math.max(.05, Math.hypot(d.x, d.z))); }
  drag(dx, dy) { const k = 3.4 / Math.min(this.G.R.css[0], 1400); this.yaw -= dx * k * 1.5; this.pitch = clamp(this.pitch + dy * k, -.42, 1.12); this.free = 0; this.vy = -dx * k * 1.5; }
  // 構図: {p, l, fov, dur, in, out} p と l は関数でもよい（毎フレーム呼ばれる）。cut:true は白い霧をはさんで切り替える
  play(s) { s = { dur: 3, in: 1.1, out: 1.1, fov: 46, t: 0, ...s }; if (this.shot) s.prev = { p: this.p.clone(), l: this.l.clone(), fov: this.G.R.cam.fov }; this.shot = s; return s; }
  get busy() { return !!this.shot; }
  update(dt) {
    const G = this.G, P = G.princess, pos = P.pos, inside = Math.hypot(pos.x, pos.z) < 9.2; this.free += dt;
    const sp = G.hero.v; if (this.free > 1.6 && sp > .6 && !this.shot) { const want = Math.atan2(Math.sin(P.yaw + Math.PI), Math.cos(P.yaw + Math.PI)), e = wrap(want - this.yaw); if (Math.abs(e) < 2.6) this.yaw += clamp(e, -1, 1) * dt * .85 * Math.min(1, (this.free - 1.6)); this.pitch = damp(this.pitch, inside ? .20 : .24, .5, dt); }
    if (this.free > .02) { this.yaw += this.vy * Math.exp(-this.free * 7) * .9 * Math.min(3, dt * 60); if (this.free > .6) this.vy = 0; }
    { const a = G.guidePos?.aim; if (a && G.idle > 6.8 && this.free > 5 && !this.shot && sp < .3) { const e = wrap(Math.atan2(pos.x - a[0], pos.z - a[1]) - this.yaw); if (Math.abs(e) > .35) this.yaw += clamp(e, -1, 1) * dt * .55; } } // 迷っていたら、次の本の方へそっと向く
    this.wide = damp(this.wide, G.wideWant ?? 0, 1.2, dt); const base = (inside ? 4.1 : 4.7) + this.wide * (inside ? 1.5 : 3.2); const h = .92 + this.wide * .55; const t = V(pos.x, pos.y + h, pos.z); { const r = Math.hypot(pos.x, pos.z), K = Math.abs(pos.x) < Math.abs(pos.z) ? 'x' : 'z', l = Math.abs(pos[K]); if (r > 8.2 && r < 10.9 && l < 1.3) t[K] = clamp(t[K], -.5, .5); /* 戸口では、見る点を通り道のまん中へ寄せる */ else if (r > 10.2 && r < 11) { t.x *= 11 / r; t.z *= 11 / r; } /* 外壁のすぐ下では、少し外へ */ } if (!this.init) { this.tgt.copy(t); this.init = 1; } this.tgt.x = damp(this.tgt.x, t.x, 9, dt); this.tgt.y = damp(this.tgt.y, t.y, 5, dt); this.tgt.z = damp(this.tgt.z, t.z, 9, dt);
    // うしろに空きが無いときは、近づくかわりに上へ回りこんで見下ろす。壁の中へは決して入らない
    const p0 = this.pitch - this.wide * .10, dir = (p) => V(Math.sin(this.yaw) * Math.cos(p), Math.sin(p), Math.cos(this.yaw) * Math.cos(p)), top = 1.45, need = Math.min(base, 2.5); let up = 0; if (this._room(dir(p0)) < need && p0 < top) { let bw = -9; for (let k = 0; k <= 14; k++) { const p = p0 + (top - p0) * k / 14, w = this._room(dir(p)); if (w > bw + .02) { bw = w; up = p - p0; } if (w >= need) break; } }
    this.lift = damp(this.lift, up, up > this.lift ? 14 : 2.4, dt); const pitch = Math.min(Math.max(p0, top), p0 + this.lift), cp = Math.cos(pitch), d = dir(pitch); let lim = Math.min(base * (pitch < 0 ? 1 + pitch * .7 : 1), Math.max(.30, this._room(d)));
    { const pt = postT(this.tgt, d); if (pt < lim + .55) lim = Math.max(Math.min(lim, .9), pt - .55); /* 柱が近すぎるときは、柱のない側へそっと回りこむ */ if (pt < 5 && pt < base + .4 && this.free > .5) { const e = .10, D = (q) => { const g = V(Math.sin(this.yaw + q) * cp, d.y, Math.cos(this.yaw + q) * cp); return postT(this.tgt, g) > 5 && this._room(g) > 2; }; let s = 0; for (let k = 1; k < 11 && !s; k++) s = D(e * k) ? 1 : D(-e * k) ? -1 : 0; this.yaw += s * dt * 1.1; } }
    if (d.y < 0) { const g = G.nav.height(this.tgt.x, this.tgt.z) + .28; const m = (g - this.tgt.y) / d.y; if (m > 0 && m < lim) lim = Math.max(.7, m); }
    this.d = lim < this.d ? damp(this.d, lim, 16, dt) : damp(this.d, lim, 2.2, dt); if (this.d > lim + .02) this.d = lim + .02;
    const p = this.tgt.clone().addScaledVector(d, this.d), l = this.tgt.clone(); const near = clamp((1.8 - this.d) / 1.2, 0, 1); l.y += near * .18; if (!inside) { const g = G.nav.height(p.x, p.z); if (G.nav.tag(p.x, p.z) && p.y < g + .35) p.y = g + .35; }
    let fov = G.R.css[0] / G.R.css[1] < 1 ? 66 : 50; let fade = 1; const s = this.shot;
    if (s) {
      s.t += dt; const k = s.t < s.in ? s.t / s.in : s.t > s.dur - s.out ? Math.max(0, (s.dur - s.t) / s.out) : 1; const kk = clamp(s.t / s.dur, 0, 1); const sp = typeof s.p === 'function' ? s.p(kk, s.t) : s.p, sl = typeof s.l === 'function' ? s.l(kk, s.t) : s.l;
      if (s.cut) { const c = s.cutT ?? .42; const inn = s.noIn ? 1 : s.t; let on = 1; if (!s.noIn && s.t < c) on = 0; if (s.t > s.dur - c && !s.noOut) on = 0; const e1 = s.noIn ? 1 : Math.abs(inn - c) / c, e2 = s.noOut ? 1 : Math.abs(s.dur - c - s.t) / c; fade = Math.min(1, e1, e2); fade = fade * fade * (3 - 2 * fade); if (on) { p.copy(sp); l.copy(sl); fov = s.fov * (fov / 50); this.cutOn = 1; } else { this.cutOn = 0; if (s.prev && s.t < c) { p.copy(s.prev.p); l.copy(s.prev.l); fov = s.prev.fov; } } }
      else { const w = ease(clamp(k, 0, 1)); if (s.prev && s.t < s.dur * .5) { p.copy(s.prev.p); l.copy(s.prev.l); fov = s.prev.fov; } p.lerp(sp, w); l.lerp(sl, w); fov += (s.fov * (fov / 50) - fov) * w; }
      if (s.t >= s.dur) { this.cutOn = 0; s.end?.(); if (this.shot === s) this.shot = null; }
    }
    this.fade = fade; G.R.mFinal.uniforms.uFade.value = Math.min(fade, G.fadeIn ?? 1); const c = G.R.cam; if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.position.copy(p); c.up.set(0, 1, 0); c.lookAt(l); this.p.copy(p); this.l.copy(l); if (s && s.focus) G.R.focus.copy(typeof s.focus === 'function' ? s.focus() : s.focus); else G.R.focus.set(pos.x, pos.y + .5, pos.z); G.R.shadowR = s?.shadowR ?? 6.5;
  }
}

// 指。短い触れ＝タップ、動かしたら＝見回し。何本触れていても 1 本ずつ見る
export class Input {
  constructor(el, onTap, onDrag) {
    const P = new Map(); const end = (e, ok) => { const p = P.get(e.pointerId); P.delete(e.pointerId); if (p && ok && !p.drag && e.timeStamp - p.t < 4000) onTap(p.x, p.y); };
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); P.set(e.pointerId, { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.timeStamp, drag: false }); try { el.setPointerCapture(e.pointerId); } catch {} });
    el.addEventListener('pointermove', (e) => { const p = P.get(e.pointerId); if (!p) return; if (!p.drag && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 26) { p.drag = true; p.lx = e.clientX; p.ly = e.clientY; } if (p.drag) { const k = 1 / Math.max(1, [...P.values()].filter((q) => q.drag).length); onDrag((e.clientX - p.lx) * k, (e.clientY - p.ly) * k); p.lx = e.clientX; p.ly = e.clientY; } });
    el.addEventListener('pointerup', (e) => end(e, true)); el.addEventListener('pointercancel', (e) => end(e, false)); for (const n of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart']) document.addEventListener(n, (e) => e.preventDefault(), { passive: false }); document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  }
}
