// 指の操作：1本＝見回し（つむじ風と姫の上からなら、その物を動かす）、2本＝平行移動とピンチ、軽く触れる＝その場所・相手へ。
// マウスはドラッグ・右ドラッグ・ホイール。どの操作とみなすかは gesture.js が決め、ここはブラウザーとゲームへつなぐ
import { V, clamp } from './base/math.js'; import { W } from './world.js'; import { pickGround, pickNear, minPitch, MIN_D, MAX_D } from './camera.js'; import { Gesture } from './gesture.js';
const GRAB_MAX = 0.13; // 画面に大きく写った物：当たりの半径を、画面の短い辺のこの割合までに縮める（つむじ風）。姫はつかめなくする（近寄ったときは見回しを優先する）
const REACH = 32; // つかんだ物を運べる、カメラからの距離の上限（メートル）。姫が10秒ほどで着ける範囲
export class Input {
  constructor(cv, app) {
    this.cv = cv; this.app = app; this.last = -99; this.held = null; this.g = new Gesture(this);
    const on = (t, f) => cv.addEventListener(t, f, { passive: false }), G = this.g, at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const wake = () => { this.touch(); app.audio && app.audio.unlock(); };
    on('pointerdown', (e) => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { /* 合成イベントでは失敗してよい */ } G.down(e.pointerId, ...at(e), { type: e.pointerType || 'touch', pan: e.button === 2 || e.shiftKey, primary: e.isPrimary }); wake(); });
    on('pointermove', (e) => { if (!G.f.has(e.pointerId)) return; e.preventDefault(); if (e.pointerType === 'mouse' && e.buttons === 0) return G.cancel(e.pointerId, 'lost'); /* 外で離した */ G.move(e.pointerId, ...at(e)); if (G.mode !== 'wait') this.touch(); });
    on('pointerup', (e) => { if (!G.f.has(e.pointerId)) return; e.preventDefault(); G.up(e.pointerId, ...at(e)); wake(); });
    on('pointercancel', (e) => { G.cancel(e.pointerId); wake(); }); on('lostpointercapture', (e) => G.cancel(e.pointerId, 'lost'));
    // 離した知らせが届かなかったときの備え
    // touchend が pointerup より先に来るブラウザーでもタップを消さないよう、少し待ってから片づける
    for (const t of ['touchend', 'touchcancel']) window.addEventListener(t, (e) => { if (e.touches.length) return; const l = [...G.f.values()].filter((f) => f.type === 'touch'); if (l.length) setTimeout(() => { for (const f of l) if (G.f.get(f.id) === f) G.cancel(f.id, 'lost'); }, 60); });
    window.addEventListener('blur', () => G.reset('blur')); window.addEventListener('pagehide', () => G.reset('hide')); document.addEventListener('visibilitychange', () => document.hidden && G.reset('hide'));
    on('wheel', (e) => { e.preventDefault(); this.touch(); if (!this.held) this.zoom(Math.exp(clamp(e.deltaY * (e.deltaMode ? 24 : 1), -240, 240) * (e.ctrlKey ? 0.008 : 0.0014))); }); on('contextmenu', (e) => e.preventDefault()); for (const t of ['gesturestart', 'gesturechange', 'gestureend', 'touchstart', 'touchmove', 'dblclick']) window.addEventListener(t, (e) => e.cancelable && e.preventDefault(), { passive: false });
  }
  touch() { this.last = this.app.time; this.app.game && (this.app.game.idle = 0); }
  sc() { return Math.min(this.cv.clientWidth, this.cv.clientHeight) || 800; }
  // ---- カメラ
  // 始まりの寄りの途中でも、見回しは向きだけを変える（寄りは続く）。山場の構図の間は、その構図を中心に見回す
  orbit(dx, dy) { const a = this.app, c = a.cam, k = 2.7 / this.sc(); a.dragT = a.time; if (a.intro < 1) a.introP = 1; c.tyaw -= dx * k; c.tpitch = clamp(c.tpitch + dy * k * 0.8, minPitch(c.tdist), 1.35); if (c.cine) { c.cine.oy -= dx * k; c.cine.op = clamp(c.cine.op + dy * k * 0.8, -0.6, 1.1); } }
  zoom(f) { const a = this.app, c = a.cam; a.dragT = a.time; if (a.intro < 1) { this.zl = (this.zl || 0) + Math.log(f); if (Math.abs(this.zl) < 0.08) return; a.intro = 1; } c.tdist = clamp(c.tdist * f, MIN_D, MAX_D); if (c.cine) c.cine.oz = clamp(c.cine.oz * f, 0.3, 2.2); }
  pan(dx, dy) { this.app.dragT = this.app.time; const c = this.app.cam, k = (2 * Math.tan(c.fy / 2) * Math.max(2, c.d)) / (this.cv.clientHeight || 800), s = Math.sin(c.yaw), o = Math.cos(c.yaw), fz = dy * k * 1.25, fx = -dx * k; if (c.follow < 1) c.follow = 1; /* 指で動かしたら、すぐ応える（速さの上限は残る） */ c.pan[0] += fx * o - fz * s; c.pan[1] += -fx * s - fz * o; const p = this.app.rig.p, x = p[0] + c.pan[0], z = p[2] + c.pan[1], r = Math.hypot(x, z), R = 74; if (r > R) { c.pan[0] = (x * R) / r - p[0]; c.pan[1] = (z * R) / r - p[2]; } this.app.panHold = this.app.time; }
  pinch(f, dx, dy) { if (f !== 1) this.zoom(f); this.pan(dx, dy); }
  // ---- タップ：触れた瞬間に相手を決めておき、離したときに実行する
  size() { return [this.cv.clientWidth, this.cv.clientHeight]; }
  ray(cx, cy) { const [w, h] = this.size(); return this.app.cam.ray(cx / w, cy / h); }
  pick(cx, cy) { const a = this.app; if (!a.game || !a.cam.iVP) return null; /* 読み込みの途中 */ const h = this.size()[1], d = this.ray(cx, cy), e = a.cam.eye, gp = pickGround(e, d), gd = gp ? V.dist(e, gp) : 400; const tol = (24 / h) * 2 * Math.tan(a.cam.fy / 2); let best = null, bd = 1e9; const test = (o, r, f, pri = 0) => { const v = V.sub(o, e), t = V.dot(v, d); if (t < 0.3 || t > gd + r + 2.5) return; const m = Math.hypot(...V.mad(v, d, -t)), R = r + tol * t; if (m < R) { const s = t - pri + (m / R) * 0.6 + (m > r ? 0.7 + (1.6 * (m - r)) / (R - r) : 0); /* 指の真下にある物を、近くをかすめる物より優先する */ if (s < bd) { bd = s; best = f; } } }; a.targets(test); return { hit: !!best, run: best, gp }; }
  tap(c, y) { if (typeof c === 'number') c = this.pick(c, y); /* 検査は座標で呼ぶ */ const a = this.app, g = a.game; if (!c) return null; const gp = c.gp; if (c.run) c.run(); else if (gp) { if (!a.daily.tapField(gp[0], gp[2])) g.walk(gp[0], gp[2]); g.mark(gp); g.emit('tap', gp); } this.lastTap = { hit: c.hit, gp }; return this.lastTap; }
  // ---- 物をつかむ：つかんでいる間、カメラは止まる
  // 演出がカメラを動かしている間（始まりの寄りと山場）は、つかめない
  canGrab() { const a = this.app; return !!a.game && a.intro >= 1 && !a.camAuto && !(a.cam.ck > 0) && !!a.cam.iVP; }
  grabbable(cx, cy) { if (!this.canGrab()) return null; const a = this.app, e = a.cam.eye, d = this.ray(cx, cy), gp = pickGround(e, d), gd = gp ? V.dist(e, gp) : 400, tn = 2 * Math.tan(a.cam.fy / 2), [w, h] = this.size(); let best = null, bt = 1e9; a.grabs((o, r, thing) => { const v = V.sub(o, e), t = V.dot(v, d); if (t < 0.3 || t > gd + r + 1.5 || t > bt) return; const m = (GRAB_MAX * Math.min(w, h) * t * tn) / h; if (r > m) { if (!thing.near) return; r = m; } if (Math.hypot(...V.mad(v, d, -t)) < r) { bt = t; best = thing; } }); return best; }
  grab(thing, x, y) { if (!this.canGrab() || !thing.ok()) return false; const e = this.app.cam.eye, d = this.ray(x, y), f = thing.foot(), t = Math.hypot(f[0] - e[0], f[2] - e[2]) / (Math.hypot(d[0], d[2]) || 1); /* つかんだ高さの面の上で動かす。奥へ手前へ運んでも、指の下からずれない */ this.lift = clamp(e[1] + d[1] * t - f[1], 0.05, 1.6); this.far = pickNear(e, d, this.lift, t) ?? t; this.off = [f[0] - e[0] - d[0] * this.far, f[2] - e[2] - d[2] * this.far]; this.reach = Math.max(REACH, this.far + 6); this.held = thing; this.at = [x, y]; this.app.cam.freeze(true); thing.start(); return true; }
  carry(x, y) { this.at = [x, y]; }
  drop(why) { const t = this.held; if (!t) return; if (why === 'up' && t.ok()) this.place(0); /* 最後のコマのあとに動いた分 */ this.held = null; this.app.cam.freeze(false); t.end(why); }
  // 毎コマ：つかんだ物を指の下へ。物が消えたり演出が始まったりしたら手を離す
  update(dt) { const t = this.held; if (!t) return; const a = this.app; if (!t.ok()) return this.g.gone(); this.touch(); a.dragT = a.time; /* 山場の構図へは、手を離してから寄る */ if (!(t.sure && this.g.flicky())) this.place(dt); }
  place(dt) { const t = this.held, a = this.app, [w, h] = this.size(), e = a.cam.eye, x = clamp(this.at[0], 0, w); let y = clamp(this.at[1], 0, h), d, u; do { d = this.ray(x, y); u = pickNear(e, d, this.lift, this.far, this.reach); y += 8; } while (u === null && y < h); /* 空や遠すぎる所を指している間は、指の真下で届くいちばん遠い所へ */ if (u === null) return; this.far = u; const k = Math.exp(-6 * dt); this.off[0] *= k; this.off[1] *= k; this.lift = 0.92 + (this.lift - 0.92) * k; /* つかんだ点と物の中心のずれは、運ぶうちになくす。0.92 は、つむじ風と姫の中心の高さ */ t.move(e[0] + d[0] * u + this.off[0], e[2] + d[2] * u + this.off[1]); }
}
