// Third-person camera. The finger holds the scene: it sticks while touched, glides when let go, and never enters a wall.
import * as THREE from 'three';
import { MOON_DIR } from './shared.js';
const R = Math.PI / 180, { clamp, lerp } = THREE.MathUtils, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); return (a < 0 ? a + 2 * Math.PI : a) - Math.PI; }, sat = x => clamp(x, 0, 1), soft = x => { x = sat(x); return x * x * x * (x * (6 * x - 15) + 10); }, approach = (dt, tau) => 1 - Math.exp(-dt / tau);
export const CAM = { dist: 6.2, fov: 44, chest: 1.12, frame: 0.38, minPitch: 4 * R, maxPitch: 58 * R, townPitch: 13 * R, seaPitch: 6.5 * R, gain: 1.7, wait: 3, turn: 38 * R };

export function createRig(ctx, nav) {
  const cam = ctx.camera, moonYaw = Math.atan2(MOON_DIR.x, MOON_DIR.z);
  const piv = V(), pos = V(), look = V(), dir = V(), a = V(), b = V(), fx = V(), fl = V(), smv = V(), off = V(), hub = V();
  const s = { yaw: 0, pitch: CAM.townPitch, vy: 0, vp: 0, dist: CAM.dist, lift: 0, held: false, side: 0, esc: 0, rise: 0, sinceDrag: 99, ready: false, tilt: 0, turnRate: 0, ax: 0, ay: 0, hist: [], clock: 0 };
  const screenH = () => ctx.dom?.clientHeight || (typeof innerHeight === 'number' ? innerHeight : 834);
  // vertical field of view: 44 on a 4:3 screen, opened a little on narrow windows so the sides are not lost
  const baseFov = () => clamp(2 * Math.atan(Math.tan(CAM.fov * R / 2) * Math.max(1, 1.25 / (cam.aspect || 1.333))) / R, 42, 62);
  const ray = (yaw, pitch, out) => out.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
  // `ahead` seconds: the same question from where she will be then
  const free = (yaw, pitch, ahead = 0, max = CAM.dist) => { ray(yaw, pitch, dir); return nav.clear(hub.x + smv.x * ahead, hub.y, hub.z + smv.z * ahead, dir.x, dir.y, dir.z, max, 0.12, true); };
  const facingMoon = yaw => soft((-Math.cos(yaw - moonYaw) - 0.25) / 0.6);           // 1 when the view looks along the moon's road
  const restPitch = yaw => lerp(CAM.townPitch, CAM.seaPitch, facingMoon(yaw));

  // ---- the living pose behind the princess -> pos, look (a point one metre ahead), fovL
  let fovL = CAM.fov;
  function follow(dt, target, vel) {
    const h = CAM.chest; if (!s.ready) { piv.set(target.x, target.y + h, target.z); smv.set(0, 0, 0); s.ready = true; if (s.dist > CAM.dist) s.dist = CAM.dist; }
    const jump = Math.hypot(target.x - piv.x, target.z - piv.z) > 6; if (jump) { piv.set(target.x, target.y + h, target.z); }
    const kx = approach(dt, 0.10); piv.x += (target.x - piv.x) * kx; piv.z += (target.z - piv.z) * kx; piv.y += (target.y + h - piv.y) * approach(dt, 0.22);
    // leaning on a wall: hang the camera from a point a little off it
    a.set(0, 0, 0); if (nav.solidAt(piv.x, piv.y, piv.z)) search: for (let r = 0.15; r < 0.8; r += 0.15) for (let q = 0; q < 12; q++) { const x = Math.sin(q * Math.PI / 6) * r, z = Math.cos(q * Math.PI / 6) * r; if (!nav.solidAt(piv.x + x, piv.y, piv.z + z)) { a.set(x, 0, z); break search; } }
    off.lerp(a, approach(dt, jump ? 1e-3 : 0.2)); hub.copy(piv).add(off);
    // finger
    const f = baseFov(), k = f * R / screenH() * CAM.gain; s.sinceDrag += dt; s.clock += dt;
    if (s.ax || s.ay) {
      const dy = s.ax * k; let dp = -s.ay * k * 0.85; if ((s.pitch < CAM.minPitch + 0.09 && dp < 0) || (s.pitch > CAM.maxPitch - 0.12 && dp > 0)) dp *= 0.4;     // soft near the limits
      s.yaw += dy; s.pitch += dp; s.sinceDrag = 0; s.hist.push([s.clock, dy, dp]); s.ax = s.ay = 0; s.vy = s.vp = 0;
    } else if (!s.held) { s.yaw += s.vy * dt; s.pitch += s.vp * dt; const e = Math.exp(-dt / 0.24); s.vy *= e; s.vp *= Math.exp(-dt / 0.22); if (Math.abs(s.vy) < 0.004) s.vy = 0; if (Math.abs(s.vp) < 0.004) s.vp = 0; }
    while (s.hist.length && s.clock - s.hist[0][0] > 0.09) s.hist.shift();
    s.pitch = clamp(s.pitch, CAM.minPitch, CAM.maxPitch);
    // drift round to her back while she walks
    smv.x += ((vel?.x || 0) - smv.x) * approach(dt, 0.45); smv.z += ((vel?.z || 0) - smv.z) * approach(dt, 0.45); const sp = Math.hypot(smv.x, smv.z); let want = 0;
    if (!s.held && s.sinceDrag > CAM.wait && sp > 0.35) {
      let by = Math.atan2(-smv.x, -smv.z), best = 0, bc = 1e9; for (const o of [0, 0.35, -0.35, 0.8, -0.8, 1.3, -1.3]) { const c = Math.abs(o) * 1.6 + (CAM.dist - free(by + o, Math.max(s.pitch, 0.2))) * 0.6; if (c < bc) { bc = c; best = o; } } by += best;
      const d = wrap(by - s.yaw), ad = Math.abs(d), g = ad < 0.10 ? 0 : (ad - 0.10) * 0.75 * (ad > 2.2 ? lerp(1, 0.28, sat((ad - 2.2) / 0.9)) : 1);          // walking straight at the viewer turns the camera only slowly
      want = Math.sign(d) * Math.min(g, CAM.turn) * sat((sp - 0.35) / 0.7); s.pitch += (restPitch(s.yaw) - s.pitch) * approach(dt, 2.6) * sat((s.sinceDrag - CAM.wait) / 2);
    }
    // a corner is about to come between them: slide round it on the open side instead of being squeezed
    if (!s.held && s.sinceDrag > 0.5 && sp > 0.35) {
      const q = Math.max(s.pitch, 0.12), c0 = Math.min(free(s.yaw, q, 0.5), free(s.yaw, q, 1)); if (c0 < 5) { const l = free(s.yaw + 0.45, q, 0.8) + free(s.yaw + 0.9, q, 0.8) * 0.6, e = free(s.yaw - 0.45, q, 0.8) + free(s.yaw - 0.9, q, 0.8) * 0.6; if (Math.abs(l - e) > 0.4) s.side = Math.sign(l - e); want = want * 0.4 + s.side * CAM.turn * 1.3 * sat((5 - c0) / 2.5); } else s.side = 0;
    }
    // squeezed against a wall with nobody steering: swing to the nearest open side
    if (s.held || s.sinceDrag < 0.35) s.esc = 0; else if (!s.esc && s.dist < 2.2) { const q = Math.max(s.pitch, s.rise); for (let o = 0.25; o < 3.1 && !s.esc; o += 0.25) for (const g of [1, -1]) if (free(s.yaw + g * o, q) > 4.6) { s.esc = g; break; } }
    else if (s.esc && free(s.yaw, Math.max(s.pitch, s.rise)) > 5 && free(s.yaw + s.esc * 0.15, Math.max(s.pitch, s.rise)) > 5) s.esc = 0;
    if (s.esc) want = s.esc * CAM.turn * 1.7;
    s.turnRate += (want - s.turnRate) * approach(dt, s.held ? 0.05 : 0.45); s.yaw = wrap(s.yaw + s.turnRate * dt);
    // ground that climbs behind her (stairs) and things to look over: raise the view smoothly before it is needed
    let need = 0; const sy = Math.sin(s.yaw), cy = Math.cos(s.yaw); for (const t of [0, 0.4, 0.8]) for (let d = 2; d < 6.3; d += 0.45) { const x = hub.x + smv.x * t + sy * d, z = hub.z + smv.z * t + cy * d, g = nav.low(x, z); if (g + 0.6 > hub.y) need = Math.max(need, Math.atan2(g + 0.6 - hub.y, d)); }
    need = Math.min(need, 50 * R); s.rise += (need - s.rise) * approach(dt, need > s.rise ? 0.22 : 0.7); const q0 = Math.max(s.pitch, s.rise);
    // walls: whiskers see a corner before the camera reaches it; pull in fast, let out slowly; in tight places look over from above
    const f0 = free(s.yaw, q0); const lift = sat((3.0 - f0) / 2.4) * 40 * R; s.lift += (lift - s.lift) * approach(dt, lift > s.lift ? 0.16 : 0.7);
    let p = Math.min(q0 + s.lift, 72 * R), want_ = free(s.yaw, p); const hard = want_;
    for (const o of [0.09, -0.09, 0.2, -0.2]) want_ = Math.min(want_, free(s.yaw + o, p) + Math.abs(o) * 7 + 0.2);
    if (sp > 0.3) for (const t of [0.2, 0.45, 0.8]) want_ = Math.min(want_, free(s.yaw + s.turnRate * t, p, t) + t * 7);
    s.dist = want_ < s.dist ? lerp(s.dist, want_, approach(dt, 0.10)) : lerp(s.dist, want_, approach(dt, 0.75)); ray(s.yaw, p, dir);
    const hit = d => nav.solidAt(hub.x + dir.x * d, hub.y + dir.y * d, hub.z + dir.z * d); while (s.dist > 0.1 && hit(s.dist)) s.dist -= 0.08;      // never inside anything, whatever the easing says
    pos.copy(hub).addScaledVector(dir, s.dist);
    // she stands 38% up the picture; looking low over the sea the view tips up so that the moon and its road are both inside
    const m = facingMoon(s.yaw) * soft((16 * R - s.pitch) / (9 * R)); fovL = f + 2 * m; const half = Math.tan(fovL * R / 2), t0 = Math.atan((1 - 2 * CAM.frame) * half); s.tilt = lerp(t0, 10.2 * R, m) * sat(s.dist / 2.4);
    const e = -p + s.tilt; look.set(pos.x - Math.sin(s.yaw) * Math.cos(e), pos.y + Math.sin(e), pos.z - Math.cos(s.yaw) * Math.cos(e));
  }

  let titled = false, fresh = false;          // fresh: title() was called in this very frame
  // ---- shots: one blend from where the camera is now to a fixed pose, or back to the living one
  let shot = null;          // { from:{pos,look,fov}, to:null|{pos,look,fov}, t, time, hold, ease, arc, done }
  const queue = [], out = { pos: V(), look: V(), fov: CAM.fov };
  const EASE = { inOut: soft, out: x => 1 - (1 - sat(x)) ** 3, in: x => sat(x) ** 2, linear: sat };
  const snap = () => ({ pos: out.pos.clone(), look: out.look.clone(), fov: out.fov });
  /** lowest bulge that carries the straight way over the roofs */
  const arcOver = (p, q) => { for (let h = 0; h <= 18; h += 1.5) { let ok = true; for (let i = 1; i < 24 && ok; i++) { const t = i / 24; ok = !nav.solidAt(lerp(p.x, q.x, t), lerp(p.y, q.y, t) + h * 4 * t * (1 - t), lerp(p.z, q.z, t)); } if (ok) return h; } return 0; };
  /** nudge a wished-for camera place out of walls, toward what it looks at, then upward */
  const outOfWall = (p, l) => { for (let i = 0; i < 40 && nav.solidAt(p.x, p.y, p.z); i++) { a.copy(l).sub(p); const d = a.length(); if (d > 1.6 && i < 22) p.addScaledVector(a, 0.15 / d); else p.y += 0.25; } return p; };
  const toV = p => Array.isArray(p) ? V(...p) : V(p.x, p.y, p.z);
  function start(o) {
    titled = false;
    const to = { pos: outOfWall(toV(o.pos), toV(o.look)), look: toV(o.look), fov: o.fov || CAM.fov }, from = snap();
    shot = { from, to, t: 0, time: Math.max(0.001, o.time ?? 1.6), hold: o.hold ?? Infinity, ease: EASE[o.ease] || (typeof o.ease === 'function' ? o.ease : soft), arc: arcOver(from.pos, to.pos), sway: o.sway ?? 0.05, done: o.done };
  }
  /** focus({pos,look,time,hold,ease,fov}) or a list of them; resolves when the last hold is over or it was let go. Without hold it stays until release(). */
  function focus(o, opts) { end(); const L = (Array.isArray(o) ? o : [o]).map(q => ({ ...opts, ...q })); return new Promise(res => { L[L.length - 1].done = res; queue.length = 0; queue.push(...L.slice(1)); start(L[0]); }); }
  const end = () => { const d = [shot?.done, ...queue.map(q => q.done)]; queue.length = 0; for (const f of d) f?.(); if (shot) shot.done = null; };
  function release(time = 1.1) { if (!shot || !shot.to) return; end(); shot = { from: snap(), to: null, t: 0, time: Math.max(0.001, time), hold: 0, ease: soft, arc: null, sway: 0 }; }
  /** two people talking, seen from the side that is open and closest to where the camera already is. a = princess, b = the other (feet). */
  function talk(pa, pb, o = {}) {
    const mx = (pa.x + pb.x) / 2, mz = (pa.z + pb.z) / 2, y = Math.max(pa.y, pb.y), dx = pb.x - pa.x, dz = pb.z - pa.z, gap = Math.hypot(dx, dz) || 1, line = Math.atan2(-dx, -dz), D = 3.0 + gap * 0.95, cur = Math.atan2(out.pos.x - mx, out.pos.z - mz); let best = null, bs = 1e9;
    for (const sg of [-1, 1]) for (const w of [38, 52, 66, 80, 94]) for (const el of [7, 13, 22]) {               // behind the princess's shoulder .. straight from the side
      const yaw = line + sg * w * R, c = Math.cos(el * R), ux = Math.sin(yaw) * c, uy = Math.sin(el * R), uz = Math.cos(yaw) * c, len = nav.clear(mx, y + 1.25, mz, ux, uy, uz, D, 0.12);
      const sc = (D - len) * 2.2 + Math.abs(wrap(yaw - cur)) * 0.5 + Math.abs(w - 60) * 0.012 + (el - 7) * 0.03; if (sc < bs) { bs = sc; best = { ux, uy, uz, len }; }
    }
    return focus({ pos: V(mx + best.ux * best.len, y + 1.25 + best.uy * best.len, mz + best.uz * best.len), look: V(mx, y + 1.18, mz), time: 1.3, fov: best.len < 2.6 ? 48 : 40, ...o });
  }
  /** title picture: call every frame with seconds. She stands at the pier's end, seen from the sea, the town behind her. */
  const start0 = ctx.anchors?.start || [-20, 1.02, 26.4];
  function title(t) {
    const w = t * 2 * Math.PI / 96, yaw = -0.46 + 0.13 * Math.sin(w), d = 7.4 + 0.9 * Math.cos(w * 0.7), y = start0[1] + 0.95 + 0.30 * Math.sin(w * 1.3 + 1);
    out.pos.set(start0[0] + Math.sin(yaw) * d, y, start0[2] + Math.cos(yaw) * d); out.look.set(start0[0] + 1.3 + 0.35 * Math.sin(w * 0.8), start0[1] + 2.15, start0[2] - 4); out.fov = baseFov() - 6; titled = fresh = true; if (shot) { end(); shot = null; } put();
  }
  function put() { cam.position.copy(out.pos); cam.up.set(0, 1, 0); cam.lookAt(out.look); if (Math.abs(cam.fov - out.fov) > 1e-3) { cam.fov = out.fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); }

  function update(dt, target, vel) {
    dt = Math.min(dt, 0.1);
    if (fresh) { fresh = false; follow(dt, target, vel); return; }                       // the title keeps the picture; the living pose stays warm underneath
    if (titled) { titled = false; const from = snap(); follow(dt, target, vel); shot = { from, to: null, t: 0, time: 2.6, hold: 0, ease: soft, arc: null, sway: 0 }; } else follow(dt, target, vel);
    if (!shot) { out.pos.copy(pos); out.look.copy(look); out.fov = fovL; return put(); }
    shot.t += dt; const S = shot, w = S.ease(S.t / S.time), to = S.to || { pos, look, fov: fovL }; if (S.arc === null) S.arc = arcOver(S.from.pos, pos);
    out.pos.lerpVectors(S.from.pos, to.pos, w); out.pos.y += S.arc * 4 * w * (1 - w); out.fov = lerp(S.from.fov, to.fov, w);
    // turn by direction and reach separately, so the aim never sweeps through the camera itself
    a.copy(S.from.look).sub(S.from.pos); b.copy(to.look).sub(to.pos); const la = a.length(), lb = b.length(); a.divideScalar(la); b.divideScalar(lb); fx.copy(a).lerp(b, w); if (fx.lengthSq() < 0.05) fx.set(-a.z, 0.1, a.x); fx.normalize(); out.look.copy(out.pos).addScaledVector(fx, lerp(la, lb, w));
    if (S.sway && w > 0) { const q = S.t; out.pos.x += Math.sin(q * 0.5) * S.sway * w; out.pos.y += Math.sin(q * 0.37 + 1) * S.sway * 0.6 * w; }                        // breath, not shake
    if (!nav.solidAt(to.pos.x, to.pos.y, to.pos.z)) for (let i = 0; i < 30 && nav.solidAt(out.pos.x, out.pos.y, out.pos.z); i++) out.pos.y += 0.2;                   // safety on the way
    put();
    if (S.t >= S.time) { if (!S.to) shot = null; else if (S.t >= S.time + S.hold) { if (queue.length) { const d = S.done; start(queue.shift()); d?.(); } else release(S.time > 1.4 ? 1.4 : S.time); } }
  }
  return {
    update, focus, release, talk, title,
    /** finger moved, css pixels */
    drag(dx, dy) { if (titled) return; s.ax += dx; s.ay += dy; s.sinceDrag = 0; release(0.8); },
    /** finger down / up: ends a shot (not one that this very tap has just begun), holds the scene still, then lets it glide */
    down() { if (shot?.to && shot.t > 0.6) release(0.9); s.held = true; s.vy = s.vp = 0; s.hist.length = 0; s.turnRate = 0; }, up() { s.held = false; let y = 0, p = 0; if (s.hist.length > 1) { const T = Math.max(0.03, s.clock - s.hist[0][0]); for (const h of s.hist) { y += h[1]; p += h[2]; } s.vy = clamp(y / T, -3, 3) * 0.85; s.vp = clamp(p / T, -1.6, 1.6) * 0.7; } s.hist.length = 0; },
    /** put the camera behind her at once (start of a stage, after the ferry) */
    snap(target, yaw = s.yaw, pitch = restPitch(yaw)) { end(); shot = null; titled = false; s.ready = false; s.yaw = wrap(yaw); s.pitch = clamp(pitch, CAM.minPitch, CAM.maxPitch); s.vy = s.vp = s.turnRate = s.ax = s.ay = s.lift = s.rise = s.esc = 0; s.dist = CAM.dist; for (let i = 0; i < 12 || (i < 45 && (s.esc || s.dist < 2.2)); i++) follow(0.1, target, null); out.pos.copy(pos); out.look.copy(look); out.fov = fovL; put(); },
    lookToward(x, z) { s.yaw = Math.atan2(piv.x - x, piv.z - z); }, get yaw() { return s.yaw; }, set yaw(v) { s.yaw = wrap(v); }, get pitch() { return s.pitch; }, set pitch(v) { s.pitch = clamp(v, CAM.minPitch, CAM.maxPitch); }, get dist() { return s.dist; }, /** 0..1: how much she fills the view; fade her when it rises */ get near() { return sat((1.5 - s.dist) / 0.8); }, get busy() { return !!shot; }, get held() { return s.held; },
  };
}
