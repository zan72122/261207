// 魚の群れ・くじら・ふくろう・森のほたる・降りて来た星・灯りの炎
import * as THREE from 'three';
import { U } from '../engine/shading.js';
import { FishMesh, Whale, Owl } from './creatures.js';
import { Glows, SPARK } from './fx.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), F = V(), R1 = V(), UP = V(0, 1, 0), U1 = V();

export class Critters {
  constructor(G) {
    this.G = G; const { R, cast, world } = G, D = world.info.data; this.D = D; this.t = 0;
    // 魚：四つの群れ。島の上をめぐる輪の上を、少しずつずれて泳ぐ
    this.fish = new FishMesh(R, cast, 132); this.fn = 0; this.fwant = 0; this.F = Array.from({ length: 132 }, (_, i) => { const s = i % 4, k = i >> 2; return { s, a: Math.sin(k * 7.7 + s) * .55 + (k % 3) * TAU / 3, r: (Math.sin(k * 12.9) * .9), h: Math.sin(k * 4.1 + s * 2) * .55, v: .9 + .2 * Math.sin(k * 3.3), ph: k * 1.7, z: [.25, .22, .30, .24][s] * (.85 + .3 * Math.abs(Math.sin(k * 9.1))), p: V(), o: V(0, 0, 0), g: 0, px: 0, pz: 0 }; });
    this.school = [{ c: V(31.5, 1.7, .3), rx: 4.4, rz: 4.0, w: .20 }, { c: V(27.6, 1.5, 3.2), rx: 2.6, rz: 2.4, w: -.28 }, { c: V(30.0, 2.7, -2.4), rx: 6.4, rz: 4.6, w: .15 }, { c: V(24.8, 2.1, -.6), rx: 5.0, rz: 6.0, w: -.13 }]; this.lure = null; this.scare = null;
    this.whale = new Whale(R, cast); this.whale.mesh.visible = false; this.whaleOn = 0; this.wa = -.5; this.whaleP = V(51, .95, 2); this.whaleV = 1;
    const o = D.owl[0]; this.owl = new Owl(R, cast); this.owl.group.position.set(o[0], o[1], o[2]); this.owl.group.rotation.y = o[3]; this.owlLook = null; this.owlT = 0;
    const g = this.glow = new Glows(R, 260); // 灯りの炎 40、ほたる 46、星 70、魔法の本の後光 16 …
    this.lampG = world.info.lamps.map((l) => ({ i: g.add(0), p: V(l[0], l[1], l[2]), k: 0, s: l[4] ?? .08 }));
    let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); this.fire = Array.from({ length: 46 }, () => { const a = rnd() * TAU, r = 2 + rnd() * 6.4; return { i: g.add(0), x: -30 + Math.cos(a) * r, y: 1.0 + rnd() * 2.2, z: Math.sin(a) * r, s: rnd() * 9 }; }); this.fireK = 0;
    this.stars = Array.from({ length: 74 }, (_, k) => { const a = rnd() * TAU, r = 1.2 + rnd() * 7.8; return { i: g.add(1), x: Math.cos(a) * r, y: 2.5 + rnd() * 3.4, z: -30.8 + Math.sin(a) * r, s: rnd() * 9, big: k % 5 === 0 }; }); this.starK = 0; this.starSpin = 0; this.starTw = 0;
    this.aura = Array.from({ length: 16 }, () => g.add(0)); this.con = (D.stars ?? []).map((s) => ({ a: g.add(1), b: g.add(0), p: V(s[0], s[1], s[2]), k: 0 })); this.conK = 0; this.line = Array.from({ length: 22 }, () => g.add(0)); this.lineK = 0; this.bub = g.add(8); this.bubP = V(...D.bubble[0].slice(0, 3)); this.bubK = 0; this.bubOn = false; this.hole = g.add(0); this.holeK = 0;
  }
  flare(i) { const l = this.lampG[i]; if (l) l.k = 1; }
  spout() { const w = this.whale.mesh, f = V(0, .95, 1.75).applyQuaternion(w.quaternion).add(w.position); return f; }
  update(dt) {
    const G = this.G, t = (this.t += dt), g = this.glow, P = G.princess.pos, nite = G.nightK;
    // 魚
    this.fn = damp(this.fn, this.fwant, .8, dt); const n = Math.min(132, Math.round(this.fn)); if (n > 0) {
      const { iA, iQ, iB } = this.fish.at; if (this.lure) { this.lure.t -= dt; if (this.lure.t < 0) this.lure = null; } if (this.scare) { this.scare.t -= dt; if (this.scare.t < 0) this.scare = null; }
      for (let i = 0; i < n; i++) { const f = this.F[i], S = this.school[f.s]; f.a += S.w * f.v * dt * (this.scare ? 2.5 : 1); let x = S.c.x + Math.sin(f.a) * (S.rx + f.r), z = S.c.z + Math.cos(f.a) * (S.rz + f.r), y = S.c.y + f.h + Math.sin(t * .5 + f.ph) * .22; const L = this.lure; f.g = damp(f.g, L && i % 3 === 0 ? 1 : 0, 1.6, dt); if (f.g > .01) { const q = this.lp ?? (this.lp = V()); if (L) q.copy(L.p); const a = f.a * 3 + f.ph, r = 1.0 + Math.abs(f.r) * 1.0; x += (q.x + Math.sin(a) * r - x) * f.g; z += (q.z + Math.cos(a) * r - z) * f.g; y += (q.y + .25 + f.h * .8 - y) * f.g; }
        const s = this.scare; if (s) { const dx = x - s.p.x, dy = y - s.p.y, dz = z - s.p.z, d = Math.hypot(dx, dy, dz) + .01, k = Math.max(0, 1 - d / 2.6) * Math.sin(clamp(s.t / 1.6, 0, 1) * Math.PI) * 1.5; f.o.set(dx / d * k, dy / d * k * .5, dz / d * k); } else f.o.multiplyScalar(Math.exp(-dt * 3)); x += f.o.x; y += f.o.y; z += f.o.z; const r = Math.hypot(x, z); if (r < 11.4) { x *= 11.4 / r; z *= 11.4 / r; }
        const vx = (x - f.p.x) / Math.max(dt, 1e-3), vy = (y - f.p.y) / Math.max(dt, 1e-3), vz = (z - f.p.z) / Math.max(dt, 1e-3), sp = Math.hypot(vx, vz); f.p.set(x, y, z); if (sp > .02 && sp < 30) { const w = Math.atan2(vx, vz); f.yaw = (f.yaw ?? w) + Math.atan2(Math.sin(w - (f.yaw ?? w)), Math.cos(w - (f.yaw ?? w))) * Math.min(1, dt * 7); f.pit = damp(f.pit ?? 0, clamp(-Math.atan2(vy, sp + .3), -.6, .6), 5, dt); } const cy = Math.cos((f.yaw ?? 0) / 2), sy = Math.sin((f.yaw ?? 0) / 2), cp = Math.cos((f.pit ?? 0) / 2), spp = Math.sin((f.pit ?? 0) / 2), k = i * 4; iA.array[k] = x; iA.array[k + 1] = y; iA.array[k + 2] = z; iA.array[k + 3] = f.z * Math.min(1, this.fn - i); iQ.array[k] = cy * spp; iQ.array[k + 1] = sy * cp; iQ.array[k + 2] = -sy * spp; iQ.array[k + 3] = cy * cp; iB.array[k] = f.s; iB.array[k + 1] = t * (6 + sp * 2.2) + f.ph; iB.array[k + 2] = .6 + Math.min(1, sp * .4); }
    } this.fish.commit(n);
    // くじら：海の島の外を大きくゆっくり
    if (this.whaleOn > 0) { const w = this.whale, m = w.mesh; m.visible = true; this.wa += dt * .035 * this.whaleV; this.whaleV = damp(this.whaleV, 1, .4, dt); const a = Math.sin(this.wa) * .95 + 1.45, r = 47 + 3 * Math.sin(this.wa * 1.7); const x = Math.sin(a) * r, z = Math.cos(a) * r, y = 1.0 + Math.sin(t * .22) * 1.3 - (1 - this.whaleOn) * 16; const dir = Math.cos(this.wa) >= 0 ? 1 : -1; this.wdir = damp(this.wdir ?? dir, dir, .6, dt); m.position.set(x, y, z); const yaw = a + Math.PI / 2 * this.wdir + Math.PI * (1 - Math.abs(this.wdir)) * .5; m.rotation.set(-Math.cos(t * .22) * .06 - (this.spoutK ?? 0) * .10, yaw, Math.sin(t * .3) * .05, 'YXZ'); this.spoutK = damp(this.spoutK ?? 0, 0, .8, dt); w.sw.value.set(t * 1.05, .42 + .2 * this.whaleV - .2, 0, 0); this.whaleP.copy(m.position); }
    // ふくろう
    this.owlT -= dt; this.owl.update(dt, this.owlT > 0 && this.owlLook ? this.owlLook : F.copy(P).setY(P.y + 1.1));
    // 灯り
    for (const l of this.lampG) { l.k = damp(l.k, 0, .9, dt); const e = G.lampVisible(l.p) ? G.sky.lampOn.value : 0, fl = .93 + .05 * Math.sin(t * 7 + l.p.x * 3) + .03 * Math.sin(t * 17 + l.p.z); g.set(l.i, l.p.x, l.p.y, l.p.z, (.30 + l.k * .55) * (.6 + .4 * e), 1.0 * fl, .50 * fl, .17 * fl, (.10 + .55 * nite) * e + l.k * 1.5 * (e > 0 ? 1 : 0)); }
    this.fireK = damp(this.fireK, G.grown('forest') * (.35 + .65 * nite), .7, dt); for (const f of this.fire) { const a = t * .3 + f.s; g.set(f.i, f.x + Math.sin(a * 1.3) * .9, f.y + Math.sin(a * 1.9 + f.s) * .45, f.z + Math.cos(a) * .9, .085, 1.5, 1.7, .35, this.fireK * smooth(.1, .8, Math.sin(t * 1.3 + f.s * 5)) * 1.6); }
    this.starK = damp(this.starK, G.grown('star') * (.25 + .75 * Math.max(nite, .15)), .6, dt); this.starTw = damp(this.starTw, 0, .7, dt); this.starSp = damp(this.starSp ?? 0, 0, .35, dt); this.starSpin += dt * (.012 + this.starSp); const lk = this.dimK = damp(this.dimK ?? 0, G.things && G.story.asleepAt('constellation') ? 1 : 0, 1, dt), dimS = 1 - .45 * lk, dimI = 1 - .55 * lk; const cs = Math.cos(this.starSpin), sn = Math.sin(this.starSpin); for (const s of this.stars) { const dz = s.z + 31.5, x = s.x * cs - dz * sn, z = s.x * sn + dz * cs - 31.5, tw = .6 + .4 * Math.sin(t * (1.4 + (s.s % 1.3)) + s.s * 7) + this.starTw * 1.4; g.set(s.i, x, s.y + Math.sin(t * .5 + s.s) * .12, z, (s.big ? .30 : .16) * (1 + this.starTw * .5) * dimS, 1.7, 1.45, .95, this.starK * tw * 1.5 * dimI, t * .1 + s.s); }
    this.conK = damp(this.conK, G.grown('star'), 1, dt); this.con.forEach((c, i) => { const b = .5 + .5 * Math.sin(t * 2.4 + i * 2); const un = G.things?.lit[i] ? 0 : lk, pu = Math.pow(.5 + .5 * Math.sin(t * 3.6 - i * 1.4), 2) * un; if (un > .5 && this.conK > .5 && Math.random() < dt * 5) G.fx.add(SPARK, c.p, { jit: .2, sp: .35, s: .10, c: [2.6, 2.1, 1.3], life: 1.6, drag: 1.2, v: c.p.clone().set(0, -.35, 0) }); const e = this.conK * (.8 + .5 * b + c.k * 1.6 + pu * .8); g.set(c.a, c.p.x, c.p.y + Math.sin(t * .8 + i) * .05, c.p.z, .34 + .12 * c.k + un * .16 + pu * .34, 2.0, 1.6, .9, Math.min(1.6, e), .1 * Math.sin(t + i)); g.set(c.b, c.p.x, c.p.y + Math.sin(t * .8 + i) * .05, c.p.z, .36 + un * .20 + pu * .30, .9, .6, .28, Math.min(1.2, e) * .7); });
    { const L = this.line.length / 2; this.line.forEach((id, i) => { const s = i < L ? 0 : 1, k = ((i % L) + .5) / L, A = this.con[s]?.p, B = this.con[s + 1]?.p; if (!A) return; const on = clamp(this.lineK * L * 2 - i, 0, 1); g.set(id, A.x + (B.x - A.x) * k, A.y + (B.y - A.y) * k + .05 * Math.sin(k * 3.1), A.z + (B.z - A.z) * k, .085, 1.6, 1.3, .8, on * (.8 + .3 * Math.sin(t * 5 + i))); }); }
    this.bubK = damp(this.bubK, this.bubOn ? 1 : 0, this.bubOn ? 1.2 : 30, dt); { const b = this.bubP, w = t * 1.2; g.set(this.bub, b.x, b.y + .22 + Math.sin(w) * .07, b.z, .62 * this.bubK, 1, 1, 1, this.bubK * 1.5, .1 * Math.sin(w * .7)); } this.holeK = damp(this.holeK, 0, .8, dt); { const h = this.D.hollow[0]; g.set(this.hole, h[0], h[1] + .1, h[2], .75, 1.4, .8, .3, this.holeK + .22 * G.grown('forest')); }
    g.commit(); void U;
  }
  face(q, f) { F.copy(f).normalize(); R1.crossVectors(UP, F).normalize(); U1.crossVectors(F, R1); M.makeBasis(R1, U1, F); return q.setFromRotationMatrix(M); }
}
void Q;
