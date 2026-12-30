// 色が1つ戻るたびに、その色の友だちが1ぴき加わり、姫のあとをついて歩き、登り、一緒にすべる。
import * as THREE from 'three';
import { attr } from './kit.js';
import { baked } from '../core/baked.js';
import { tint, U } from './tint.js';
import { patch } from '../core/patch.js';
import { v as V, clamp, smooth, ease } from '../core/m.js';
import { LAND } from '../core/layout.js';
const KINDS = [['bunny', 1.0], ['fox', 1.05], ['chick', 1.0], ['turtle', 1.0], ['penguin', 1.05], ['cat', 1.05], ['unicorn', 1.12]], GAP = .92, SG = .68; // 歩くとき／すべるときの間隔
const HOME = [[13.6, 9.5], [15, -1], [5.2, 9.2], [14, 8.4], [6.5, -5.5], [3, 9.4], [15.5, 2.8]];
const RING = [[-.95, 1.15], [.35, 1.5], [-1.35, 2.0], [-.3, 2.15], [1.3, 1.9], [.75, 2.7], [-.9, 3.0]];
export class Friends {
  constructor(scene) {
    this.trail = []; this.D = 0; this.list = KINDS.map(([n, s], i) => {
      const u = { uNod: { value: 0 }, uWob: { value: 0 }, uSq: { value: 0 } }, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .66, envMapIntensity: .8 });
      patch(m, 'friend', { uniforms: { ...u, uRim: U.uRim }, vHead: 'uniform float uNod,uWob,uSq;', vMain: 'float hk = smoothstep(.24,.34,position.y); transformed.z += hk*(position.y-.28)*uNod; transformed.y -= hk*position.z*uNod*.6; transformed.x += smoothstep(.45,.95,position.y)*uWob; float bk = smoothstep(-.1,-.32,position.z); transformed.x += bk*uWob*1.4; transformed.y *= 1.-uSq; transformed.xz *= 1.+uSq*.55;', fHead: 'uniform vec3 uRim;', fEnd: 'float qf = pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.); outgoingLight += diffuseColor.rgb*(.05+uRim*qf*.42);' });
      const me = new THREE.Mesh(baked('f_' + n), m); me.castShadow = me.receiveShadow = true; me.visible = false; me.frustumCulled = false; me.matrixAutoUpdate = false; scene.add(me); return { i, n, me, u, s, state: 'away', d: 0, hop: 0, t: 0, yaw: 0, p: [0, 0, 0], sq: 0, jump: 0, up: [0, 1, 0], happy: 0, spd: 0 };
    });
  }
  get count() { return this.list.filter(f => f.state !== 'away').length; }
  // 姫の通った跡を距離で記録する
  mark(p, yaw, mode, frame, ds) { this.D += ds; const T = this.trail, l = T.at(-1); if (l && this.D - l.d < .045 && l.mode === mode) return; T.push({ d: this.D, p: p.slice(), yaw, mode, f: frame && { p: frame.p, t: frame.t, n: frame.n } }); if (T.length > 1600) T.splice(0, 400); }
  at(d) { const T = this.trail; if (!T.length) return null; let a = 0, b = T.length - 1; if (d <= T[0].d) return T[0]; if (d >= T[b].d) return T[b]; while (b - a > 1) { const m = (a + b) >> 1; if (T[m].d > d) b = m; else a = m; } const A = T[a], B = T[b], k = (d - A.d) / (B.d - A.d || 1); if (A.mode !== B.mode) return k < .5 ? A : B; return { p: V.lerp(A.p, B.p, k), yaw: A.yaw, mode: A.mode, f: A.f && B.f ? { p: V.lerp(A.f.p, B.f.p, k), t: V.lerp(A.f.t, B.f.t, k), n: V.lerp(A.f.n, B.f.n, k) } : null }; }
  join(i, ground) { const f = this.list[i]; if (f.state !== 'away') return; f.state = 'come'; f.t = -.2; f.from = [HOME[i][0], ground(HOME[i][0], HOME[i][1]), HOME[i][1]]; f.me.visible = true; f.p = f.from.slice(); return f; }
  cheer() { for (const f of this.list) f.happy = 2.4 + f.i * .1; }
  poke(f) { f.jump = 1; f.happy = 1; }
  reset() { for (const f of this.list) { f.state = 'away'; f.me.visible = false; } this.trail.length = 0; this.D = 0; this.boardD = null; for (const f of this.list) f.en = 0; }
  update(dt, ground, resting, camPos, sliding, hero) {
    const vD = dt ? (this.D - (this.D0 ?? this.D)) / dt : 0; this.D0 = this.D; let prev = null;
    const M = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), order = this.list.filter(f => f.state !== 'away'); let slot = 0;
    for (const f of order) {
      const old = f.p, k = slot++; f.t += dt; let yaw = f.yaw, up = [0, 1, 0], sit = 0, moving = 0, target;
      if (f.state === 'ride' && this.boardD != null && this.D - this.boardD > SG * (k + 1)) { f.state = 'follow'; f.d = this.D - SG * (k + 1); f.last = 'slide'; f.off = 0; f.en = 1; f.ep = f.p.slice(); }
      if (f.state === 'ride') { f.me.visible = true; } else if (f.state === 'come') {
        const to = [LAND[0] + RING[f.i][0], 0, LAND[2] + RING[f.i][1]], u = clamp(f.t / 2.1), n = 5; if (f.t < 0) { continue; } const e = u; f.p = V.lerp(f.from, to, e); f.p[1] = ground(f.p[0], f.p[2]) + Math.abs(Math.sin(u * Math.PI * n)) * .42 * (1 - u * .4); yaw = u < 1 ? Math.atan2(to[0] - f.from[0], to[2] - f.from[2]) : 0; f.sq = .16 * Math.pow(1 - Math.abs(Math.sin(u * Math.PI * n)), 3); if (u >= 1) { f.state = 'follow'; f.d = this.D; f.off = 1; }
      } else {
        const want = this.D - GAP * (k + 1), cur = this.at(f.d), gap = this.D - f.d; const onSlide = cur?.mode === 'slide'; let v = 0, lim = onSlide ? (sliding ? this.D - SG * (k + 1) : this.D) : want; if (onSlide && prev && prev.last === 'slide') lim = Math.min(lim, prev.d - SG * .9); /* すべり台の上では前の子を追い越さない */ if (f.d < lim) v = onSlide && sliding ? clamp(vD + (lim - f.d) * 3, 0, 12) : clamp((lim - f.d) * 3.2, onSlide ? 3.4 : .3, onSlide ? 9 : 7.5); const step = Math.min(v * dt, Math.max(0, lim - f.d)); f.d += step; f.spd += (step / dt - f.spd) * .2; const a = this.at(f.d); prev = f; if (!a) continue;
        if (a.mode === 'slide' && a.f) { const c = a.f, n = V.norm(c.n), w = Math.sin(f.d * 1.7 + f.i) * .1, b = V.norm(V.cross(n, V.norm(c.t))); f.p = V.add(c.p, V.add(V.mul(n, .02), V.mul(b, w))); if (f.en > 0) { f.en = Math.max(0, f.en - dt / .5); const e = 1 - f.en; f.p = V.lerp(f.ep, f.p, smooth(0, 1, e)); f.p[1] += Math.sin(Math.PI * e) * .45; } up = n; f.t3 = V.norm(c.t); sit = 1; f.sq += (.1 - f.sq) * .2; f.last = 'slide'; }
        else { // 足をそろえて跳ねながらついていく。止まると、姫のまわりに輪になる
          const press = clamp(1 - (this.D - f.d) / (GAP * (k + 1))) * (resting ? 1 : .0), lane = (k % 2 ? 1 : -1) * .34; f.off = (f.off ?? 0) + (press - (f.off ?? 0)) * (1 - Math.exp(-dt * 4)); const l = [Math.cos(a.yaw), 0, -Math.sin(a.yaw)], stair = a.mode === 'climb', q = V.add(a.p, V.mul(l, lane * (stair ? .9 : 1) * (1 - f.off))); q[0] += RING[f.i][0] * f.off; q[2] += RING[f.i][1] * f.off; f.hop += step / (stair ? .5 : .62); const h = Math.abs(Math.sin(f.hop * Math.PI)); const g = stair ? ground(q[0], q[2]) : f.off > .05 || a.mode === 'walk' ? ground(q[0], q[2]) : q[1]; f.gy = f.gy == null || Math.abs(f.gy - g) > 2 ? g : f.gy + (g - f.gy) * (1 - Math.exp(-dt * 16)); if (f.last === 'slide') { f.last = 'walk'; f.jump = .9; f.gy = q[1]; } const go = clamp(f.spd / 1.2); target = [q[0], f.gy + h * (.1 + .05 * go) * go * (1 + (f.happy > 0 ? .5 : 0)), q[2]]; f.p = f.p && V.dist(f.p, target) < 3 ? V.lerp(f.p, target, 1 - Math.exp(-dt * 22)) : target; moving = go; yaw = go > .15 ? a.yaw : Math.atan2(camPos[0] - f.p[0], camPos[2] - f.p[2]) * .8; f.sq += ((1 - h) * .13 * go - f.sq) * .4; if (stair) moving = 1; }
      }
      // 平らな所では、姫や先にいる友だちと重ならないよう、水平に押し離す
      if (!sit && f.state !== 'ride' && f.last !== 'slide' && this.at(f.d)?.mode !== 'climb') for (let n = 0; n < 2; n++) for (const o of [hero && { p: hero, r: .56 }, ...order.slice(0, k).filter(o => o.last !== 'slide' && o.state !== 'ride').map(o => ({ p: o.p, r: .46 }))]) { if (!o || Math.abs(o.p[1] - f.p[1]) > .9) continue; let x = f.p[0] - o.p[0], z = f.p[2] - o.p[2], l = Math.hypot(x, z); if (l >= o.r) continue; if (l < .02) { x = Math.cos(f.i * 2.4); z = Math.sin(f.i * 2.4); l = 1; } const e = (o.r - Math.min(l, o.r)) * (1 - Math.exp(-dt * 26)); f.p[0] += x / l * e; f.p[2] += z / l * e; }
      if (f.jump > 0) { f.jump = Math.max(0, f.jump - dt * 1.7); } if (f.happy > 0) f.happy -= dt; const hj = f.happy > 0 && !moving && !sit ? Math.abs(Math.sin((f.happy + f.i * .37) * 5.2)) * .26 : 0; const jy = Math.sin(Math.PI * clamp(1 - f.jump)) * (f.jump > 0 ? .5 : 0) + hj;
      let d = (yaw - f.yaw) % 6.283; if (d > 3.1416) d -= 6.283; if (d < -3.1416) d += 6.283; f.yaw += d * (1 - Math.exp(-dt * 9));
      if (f.state === 'ride') { continue; }
      if (sit) { Z.set(...f.t3); Y.set(...up); X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X); } else { Z.set(Math.sin(f.yaw), 0, Math.cos(f.yaw)); Y.set(0, 1, 0); X.crossVectors(Y, Z); }
      const t = U.uTime.value; f.u.uSq.value = f.sq + (moving || sit ? 0 : Math.sin(t * 2.6 + f.i * 1.3) * .014) - (jy > .02 ? .06 : 0); f.u.uNod.value = sit ? -.12 : Math.sin(t * (moving ? 9 : 1.7) + f.i) * (moving ? .10 : .05); f.u.uWob.value = Math.sin(t * (sit ? 14 : 3.1) + f.i * 2) * (sit ? .035 : .014);
      const s = f.s * (f.state === 'come' ? smooth(0, .25, f.t) : 1); M.makeBasis(X, Y, Z).scale(new THREE.Vector3(s, s, s)).setPosition(f.p[0], f.p[1] + jy, f.p[2]); f.me.matrix.copy(M); f.me.matrixWorldNeedsUpdate = true;
    }
  }
  // 雲の上に座らせる
  place(f, p, yaw, s = 1) { const t = U.uTime.value; f.p = p.slice(); f.yaw = yaw; f.u.uSq.value = .05 + Math.sin(t * 2.6 + f.i) * .02; f.u.uNod.value = Math.sin(t * 2 + f.i) * .06; f.me.matrix.makeRotationY(yaw).scale(new THREE.Vector3(f.s * s, f.s * s, f.s * s)).setPosition(...p); f.me.matrixWorldNeedsUpdate = true; f.me.visible = true; }
}
