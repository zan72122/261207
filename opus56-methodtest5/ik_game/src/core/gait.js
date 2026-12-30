// その場で決める歩行（ライブ歩行）。体の行き先だけを渡すと、脚が自分で足場を選んで踏む。
// 眺める版は「決まった道の関数」だったが、遊びでは行き先が毎瞬変わるので、脚ごとの状態で進める。
import { groundH, clamp, lerp, ss } from './terrain.js';
const fr = x => x - Math.floor(x), TAU = Math.PI * 2;
export class Gait {
  // legs: [{ home:[前,右], off:歩様の位相(並歩), offT:位相(速歩), hind }]
  constructor(legs, o = {}) { this.o = { step: v => .52 + .34 * v, duty: v => lerp(.66, .46, ss(.9, 2.3, v)), lift: v => .055 + .035 * v, trot: v => ss(1.45, 2.1, v), turnR: .42, idleTol: .07, idleT: .34, minF: .75, ...o }; this.ph = 0; this.mv = 0; this.legs = legs.map((l, i) => ({ ...l, i, x: 0, y: 0, z: 0, yaw: 0, sw: false, s: 1, T: .3, fx: 0, fz: 0, fy: 0, tx: 0, tz: 0, up: 0, pitch: 0, last: 0, t0: 9 })); this.onStep = null; this.time = 0; }
  place(r) { for (const L of this.legs) { const [x, z] = this.home(L, r.x, r.z, r.yaw); L.x = x; L.z = z; L.y = groundH(x, z); L.yaw = r.yaw; L.sw = false; L.s = 1; L.up = L.pitch = 0; } }
  home(L, x, z, yaw) { const c = Math.cos(yaw), s = Math.sin(yaw), [a, b] = L.home; return [x + c * a - s * b, z + s * a + c * b]; }
  // 1本の脚を浮かせる。onLift は足が離れた瞬間（足あとの花はここで開く）
  start(L, T, lift) { L.sw = true; L.s = 0; L.T = T; L.fx = L.x; L.fz = L.z; L.fy = L.y; L.fyaw = L.yaw; L.tx = L.x; L.tz = L.z; L.ty = L.yaw; L.lift = lift; L.t0 = 0; this.onLift?.(L); }
  stomp(L) { if (!L.sw) this.start(L, .26, this.o.lift(1.6)); }
  // r: { x,z,yaw, v:前進速度, w:旋回速度(rad/s) }
  update(dt, r) {
    const o = this.o, sp = Math.abs(r.v) + Math.abs(r.w) * o.turnR, mv = sp > .05; this.time += dt; this.mv += ((mv ? 1 : 0) - this.mv) * Math.min(1, dt * 7); const duty = this.duty = o.duty(sp), f = this.f = mv ? Math.max(o.minF, sp / o.step(sp), Math.abs(r.w) * (o.turnF || 0)) * (o.fk || 1) : 0, k = o.trot(sp); this.ph += f * dt; this.k = k; let swing = 0; for (const L of this.legs) if (L.sw) swing++;
    const start = (L, T) => this.start(L, T, o.lift(sp));
    let worst = null, wd = o.idleTol;
    for (const L of this.legs) {
      L.t0 += dt; const off = lerp(L.off, L.offT, k), ph = fr(this.ph + off);
      if (!L.sw) {
        if (mv) { if (ph < 1 - duty && L.lp > ph + .3 || ph < (1 - duty) * .5 && L.t0 > .9 * (1 - duty) / f + .35 / f) start(L, (1 - duty) / f); }
        const [hx, hz] = this.home(L, r.x, r.z, r.yaw), d = Math.hypot(hx - L.x, hz - L.z), dy = Math.abs(Math.atan2(Math.sin(r.yaw - L.yaw), Math.cos(r.yaw - L.yaw))) * .12; if (!mv && d + dy > wd) { wd = d + dy; worst = L; }
        if (mv && !L.sw && o.maxLat && !this.legs.some(q => q !== L && q.sw && q.hind === L.hind) && Math.abs((L.z - hz) * Math.cos(r.yaw) - (L.x - hx) * Math.sin(r.yaw)) > o.maxLat) start(L, .24);   // 曲がる時、横に開きすぎる前に踏みかえる
        if (mv && d > (o.maxOff || .52) && !L.sw) start(L, .22);                                                    // 急に向きを変えて置き去りになった脚は、順番を待たずに踏み直す
      } L.lp = ph;
      if (L.sw) {
        L.s = Math.min(1, L.s + dt / L.T); const s = L.s, ta = (1 - s) * L.T + (mv ? .5 * duty / f : 0), y2 = r.yaw + r.w * ta, ym = r.yaw + r.w * ta * .5, px = r.x + Math.cos(ym) * r.v * ta, pz = r.z + Math.sin(ym) * r.v * ta, [hx, hz] = this.home(L, px, pz, y2), q = s < .15 ? 1 : 1 - ss(.55, .85, s);
        L.tx += (hx - L.tx) * q; L.tz += (hz - L.tz) * q; L.ty = y2; const u = lerp(s, s - Math.sin(TAU * s) / TAU, .72), g1 = groundH(L.tx, L.tz); L.x = lerp(L.fx, L.tx, u); L.z = lerp(L.fz, L.tz, u); const dyw = Math.atan2(Math.sin(L.ty - L.fyaw), Math.cos(L.ty - L.fyaw)); L.yaw = L.fyaw + dyw * u;
        const dist = Math.hypot(L.tx - L.fx, L.tz - L.fz), h = L.lift * clamp(dist / .30, .45, 1.15), arc = Math.pow(Math.sin(Math.PI * Math.pow(s, .82)), 1.15); L.up = h * arc; L.y = Math.max(lerp(L.fy, g1, u) + L.up, groundH(L.x, L.z) + L.up * .8); L.pitch = -.95 * ss(0, .12, s) * ss(.62, .28, s) + .20 * ss(.62, .85, s) * ss(1, .9, s); L.fold = Math.sin(Math.PI * clamp(s * 1.12, 0, 1)) ** 1.1;
        if (L.s >= 1) { L.sw = false; L.x = L.tx; L.z = L.tz; L.y = groundH(L.x, L.z); L.up = L.pitch = L.fold = 0; L.t0 = 0; this.onStep?.(L, sp); }
      } else { L.fold = 0; L.pitch = 0; }
    }
    if (!mv && worst && !swing) start(worst, o.idleT);
  }
}
