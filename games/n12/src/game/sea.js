// the ones who live in the sea. one kind keeps the ship company on every leg; whoever was met comes to say goodbye at dawn.
// they never appear in the climax itself: that scene is about things falling silent
import * as THREE from 'three';
import { toy, add, glow, V3, ADD } from './kit.js';
import { GEO, LOAD } from './assets.js';
import { G, lin, toyMat, NS } from './mats.js';
import { ISLES, byId, world, dockD } from './shared.js';
import { HC } from './crew.js';
import { sin, cos, PI, TAU, min, max, exp, lerp, rnd, clamp, abs, ss, hypot, atan2, damp, floor } from './util.js';
const _v = new V3, _w = new V3, _o = new THREE.Object3D, _m = new THREE.Matrix4, _x = new V3, _y = new V3, _z = new V3, wrap = a => ((a + PI) % TAU + TAU) % TAU - PI, SUB = m => { m.u.uSub.value = 1; };
const wet = n => { const g = toy(n); g.mats.forEach(SUB); g.onMat = SUB; return g; };
export const KIN = ['fish', 'otter', 'whale', 'turtle', 'jelly'];

class Mate { // shared: where to be, how to get there, coming up and going down
  constructor(sea, id, R, depth) { this.sea = sea; this.g = sea.g; this.id = id; this.R = R; this.o = new THREE.Group(); this.o.visible = false; sea.g.world.scene.add(this.o); this.p = new V3; this.v = new V3; this.k = this.kT = 0; this.ry = 0; this.depth = depth; this.st = null; this.top = 5.5; this.th = 0; this.joy = 0; this.see = 2; }
  show(st, from) { if (this.kT === 1 && this.st) { this.st = st; return; } this.st = st; this.kT = 1; this.k = 0; const [x, z, ry] = st(); if (from) this.p.set(from[0], 0, from[1]); else this.p.set(x, 0, z); this.v.set(0, 0, 0); this.ry = ry; }
  hide() { this.kT = 0; }
  get on() { return this.k > .01 || this.kT > 0; }
  move(dt, t) {
    this.k = damp(this.k, this.tight > 0 ? 0 : this.kT, !this.kT ? 1.5 : this.tight > 0 ? 3 : 1.1, dt); if (!this.kT && this.k < .012) { this.k = 0; this.o.visible = false; return false; } this.o.visible = true; this.joy = max(0, this.joy - dt);
    const s = this.g.ship, [x, z, ry] = this.st(), dx = x - this.p.x, dz = z - this.p.z, d = hypot(dx, dz), sp = min(this.top, d * 1.3), f = 1 - exp(-dt * 2.2); const cv = this.st.moves ? s.spd : 0, wx = -sin(s.ry) * cv, wz = -cos(s.ry) * cv; this.v.x += ((d > .01 ? dx / d * sp : 0) + wx - this.v.x) * f; this.v.z += ((d > .01 ? dz / d * sp : 0) + wz - this.v.z) * f; if (d > 26) { this.p.x = x; this.p.z = z; }
    this.p.x += this.v.x * dt; this.p.z += this.v.z * dt;
    { // keep off the shore; where it gets too narrow, dive and come up again further on
      const w = this.g.water, n = this.R + .9, q = w.sd(this.p.x, this.p.z); if (q < n) { const e = .5; let gx = w.sd(this.p.x + e, this.p.z) - w.sd(this.p.x - e, this.p.z), gz = w.sd(this.p.x, this.p.z + e) - w.sd(this.p.x, this.p.z - e); const l = hypot(gx, gz) || 1; gx /= l; gz /= l; const c = min(1, dt * 9) * (n - q); this.p.x += gx * c; this.p.z += gz * c; const i = this.v.x * gx + this.v.z * gz; if (i < 0) { this.v.x -= gx * i; this.v.z -= gz * i; } } this.tight = q < n * .72 ? .9 : max(0, (this.tight || 0) - dt); }
    { const c = cos(s.ry), n = sin(s.ry), a = this.p.x - s.x, b = this.p.z - s.z, lx = a * c - b * n, lz = a * n + b * c, W = 1.5 + this.R, e = 1 - (lz / (3.6 + this.R)) ** 2; if (e > 0 && this.solid) { const w = W * Math.sqrt(e); if (abs(lx) < w) { const nx = lx + (Math.sign(lx || 1) * w - lx) * min(1, dt * 5); this.p.x = s.x + nx * c + lz * n; this.p.z = s.z - nx * n + lz * c; } } }
    const v = hypot(this.v.x, this.v.z), want = v > 1 ? atan2(-this.v.x, -this.v.z) : ry; this.ry = wrap(this.ry + wrap(want - this.ry) * (1 - exp(-dt * 1.8))); this.sp = v; return true;
  }
  up(t) { const k = this.k; return this.g.water.height(this.p.x, this.p.z, t) - (1 - k * k * (3 - 2 * k)) * this.depth; }
  greet() { this.sea.met.add(this.id); }
}
// ---------- a school of small fish. together they make a rainbow
class Fish extends Mate {
  constructor(sea) {
    super(sea, 'fish', 1.6, .9); this.N = 64; this.at = 1.5; this.arcs = []; this.top = 7; this.see = 3.2; const q = GEO.sea_fish.o, geo = new THREE.BufferGeometry(); for (const a in q.attributes) geo.setAttribute(a, q.attributes[a]); geo.setIndex(q.index); const T = new Float32Array(this.N * 3); this.f = [...Array(this.N)].map((_, i) => { const h = i % 8, c = HC[h]; T.set([c.r * 1.05 + .02, c.g * 1.05 + .02, c.b * 1.05 + .02], i * 3); return { h, col: floor(i / 8), a: rnd(TAU), r: rnd(.5, 1.9), y: rnd(.06, .42), w: rnd(.7, 1.1), ph: rnd(TAU), t: -1 }; });
    geo.setAttribute('aTint', new THREE.InstancedBufferAttribute(T, 3)); const m = toyMat({ tint: true }); SUB(m); this.m = new THREE.InstancedMesh(geo, m, this.N); this.m.frustumCulled = false; this.m.layers.enable(1); this.m.receiveShadow = true; this.o.add(this.m);
  }
  // everybody leaps along nested arcs: red outside, violet inside
  arc(x, z, ax, az, R = 1.9, fr = null) { if (this.arcs.length) return false; const A = { x, z, ax, az, R, t: 0, fr }; this.arcs.push(A); this.g.audio.arc(); return true; }
  // an arch that faces whoever is looking
  face(x, z, R) { const c = this.g.world.cam.matrixWorld.elements, l = hypot(c[0], c[2]); return this.arc(x, z, c[0] / l, c[2] / l, R); }
  tap(p) { this.greet(); if (this.face(p.x, p.z, 1.7)) return true; const h = floor(rnd(8)); this.next = [p.x - this.p.x, p.z - this.p.z]; this.fan = 1; this.g.audio.fin(h); this.g.audio.fin((h + 2) % 8); this.g.fx.splash(p.x, p.z, .6, HC[h]); this.g.water.ripple(p.x, p.z, .6, -.12); return true; } // already leaping: a splash now, one more arch right after
  tick(dt, t) {
    const vis = this.move(dt, t); if (!vis) { this.arcs.length = 0; this.next = null; return; } const g = this.g, A = this.arcs[0], D = 1.25, u0 = this.up(t); if ((this.at -= dt) < 0 && this.kT) { this.at = rnd(5, 7); this.sea.stage?.arc?.(this); }
    if (A) { A.t += dt; if (A.fr) [A.x, A.z, A.ax, A.az] = A.fr(); if (A.t > D + 1.25) { this.arcs.shift(); if (this.next) { const n = this.next; this.next = null; this.face(this.p.x + n[0], this.p.z + n[1], 1.7); } } } this.fan = max(0, (this.fan || 0) - dt / .8); const wide = 1 + .7 * sin(this.fan * PI);
    for (let i = 0; i < this.N; i++) {
      const f = this.f[i]; f.a += dt * f.w * (1 + this.sp * .12); const sx = this.p.x + cos(f.a) * f.r * 1.25 * wide, sz = this.p.z + sin(f.a) * f.r * wide, sy = u0 - f.y + .05 * sin(t * 2 + f.ph), run = clamp(this.sp / 3); let k = this.k, x = sx, y = sy, z = sz; _z.set(sin(f.a) * (1 - run) * f.r + sin(this.ry) * run * 2, .10 * sin(t * 3 + f.ph), -cos(f.a) * (1 - run) * f.r + cos(this.ry) * run * 2).normalize(); _y.set(0, 1, 0);
      if (A) { const T = A.t - f.col * .125 - f.h * .012, u = T / D; if (u > -.35 && u < 1.3) { const R = A.R + (7 - f.h) * .15, a = clamp(u) * PI, ux = -cos(a) * R, uy = sin(a) * R * .98 - .28, e = ss(-.35, 0, u) * (1 - ss(1, 1.3, u)); const X = A.x + A.ax * ux, Z = A.z + A.az * ux; x = lerp(sx, X, e); z = lerp(sz, Z, e); y = lerp(sy, uy, e); if (u > 0 && u < 1) { _z.set(-A.ax * sin(a), -cos(a), -A.az * sin(a)).normalize(); _y.set(-cos(a) * A.ax, sin(a), -cos(a) * A.az); }
        if (u > .06 && !(f.s & 1)) { f.s |= 1; if (i % 3 === 0) { g.fx.splash(X, Z, .3, HC[f.h]); g.water.ripple(X, Z, .35, .08); } g.water.paint(X, Z, .35, HC[f.h].r * .5, HC[f.h].g * .5, HC[f.h].b * .5, .4); } if (u > .95 && !(f.s & 2)) { f.s |= 2; if (i % 3 === 0) { g.fx.splash(X, Z, .35, HC[f.h]); g.water.ripple(X, Z, .4, -.1); if (i % 6 === 0) g.audio.fin(f.h); } g.water.paint(X, Z, .4, HC[f.h].r * .5, HC[f.h].g * .5, HC[f.h].b * .5, .5); } } } else f.s = 0;
      const wag = .30 * sin(t * 13 * f.w + f.ph); _x.crossVectors(_y, _z).normalize(); _y.crossVectors(_z, _x); _z.addScaledVector(_x, wag).normalize(); _x.crossVectors(_y, _z).normalize(); const s = (.9 + .35 * (f.ph / TAU)) * (.2 + .8 * k); _m.makeBasis(_x.multiplyScalar(s), _y.multiplyScalar(s), _z.multiplyScalar(s)); _m.setPosition(x, y, z); this.m.setMatrixAt(i, _m); } this.m.instanceMatrix.needsUpdate = true;
  }
}
// ---------- otters on their backs, paddling along; a clam goes tock, tock
class Otters extends Mate {
  constructor(sea) { super(sea, 'otter', 1.3, .8); this.solid = true; this.see = 1.9; this.u = [[-.78, 0, 1], [.02, -.10, 1.08], [.80, .06, .94]].map(([x, z, s], i) => { const g = new THREE.Group(), b = wet('sea_otter'); b.scale.setScalar(s); g.position.set(x, 0, z); this.o.scale.setScalar(1.28); g.add(b); const c = wet('sea_clam'); c.position.set(0, .34 * s, -.04); g.add(c); this.o.add(g); return { g, b, c, i, x, z, cv: 0, cy: 0, spin: 0, s }; }); this.nt = 2; this.who = 0; }
  clack(u, k = 1) { if (u.cy > .02) return; u.cv = 2.5 * k; this.g.audio.clack(u.i, k); }
  tap(p) { this.greet(); this.joy = 2; let b = this.u[0], bd = 1e9; for (const u of this.u) { u.g.getWorldPosition(_v); const d = hypot(_v.x - p.x, _v.z - p.z); if (d < bd) { bd = d; b = u; } } b.spin = b.spin > 0 ? b.spin : 1; this.u.forEach((u, i) => this.sea.later(.15 + i * .16, () => this.clack(u, 1.15))); this.g.audio.giggle(b.i); this.g.water.ripple(this.p.x, this.p.z, .7, -.12); return true; }
  tick(dt, t) {
    if (!this.move(dt, t)) return; const y = this.up(t); this.o.position.set(this.p.x, y, this.p.z); this.o.rotation.y = this.ry; if ((this.nt -= dt) < 0) { this.nt = rnd(.32, .4) * (this.who % 6 === 5 ? 5 : 1); this.clack(this.u[this.who++ % 3], .75); }
    for (const u of this.u) { u.cv -= 11 * dt; u.cy += u.cv * dt; if (u.cy < 0) { u.cy = 0; u.cv = 0; } u.c.position.y = .33 * u.s + u.cy; u.c.rotation.set(.15, sin(t + u.i), u.cy * 6); const a = sin(t * 1.5 + u.i * 1.3); u.g.position.y = .035 * a; u.b.rotation.set(.05 * sin(t * 1.2 + u.i), .07 * sin(t * .8 + u.i * 2), .10 * a); if (u.spin > 0) { u.spin = max(0, u.spin - dt / 1.1); const e = 1 - u.spin; u.b.rotation.z = e * e * (3 - 2 * e) * TAU; u.c.visible = true; u.c.position.y += .55 * sin(e * PI); if (e > .5 && !u.sp) { u.sp = 1; u.g.getWorldPosition(_v); this.g.fx.splash(_v.x, _v.z, .6); } } else u.sp = 0; }
    if (this.sp > 1.5 && rnd() < dt * 7) this.g.water.paint(this.p.x + sin(this.ry) * 1.2 + rnd(-.8, .8), this.p.z + cos(this.ry) * 1.2, .3, 0, .05, .08, .5);
  }
}
// ---------- a whale with a rainbow in its breath
const ARC = 'varying vec2 u; uniform float uK; void main(){vec2 q=vec2(u.x*1.72,(u.y+1.)*.86); float r=length(q); float h=(r-1.18)/.42; if(h<-.15||h>1.15)discard; vec3 c=clamp(abs(fract(vec3(0.,.67,.33)+(1.-h)*.80)*6.-3.)-1.,0.,1.); c=mix(vec3(dot(c,vec3(.33))),c,.85); float a=smoothstep(-.15,.12,h)*smoothstep(1.15,.88,h)*smoothstep(-1.,-.45,u.y); gl_FragColor=vec4(c*a*uK,1.);}';
class Whale extends Mate {
  constructor(sea) {
    super(sea, 'whale', 1.7, 3.2); this.solid = true; this.see = 3.6; this.top = 6; this.b = new THREE.Group(); this.o.add(this.b); this.b.add(wet('sea_whale')); this.tail = new THREE.Group(); this.tail.position.set(0, .42, 3.15); this.tail.add(wet('sea_fluke')); this.b.add(this.tail); this.fin = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * .95, -.28, -.75); const f = wet('sea_fin'); f.scale.x = s; g.add(f); this.b.add(g); return g; }); this.o.scale.setScalar(.92); this.ct = 2.2; this.dip = 0; this.sp0 = 0; this.vy = this.hy = 0;
    this.bow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, ...ADD, uniforms: { uK: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ARC })); this.bow.renderOrder = 9; this.bow.visible = false; this.bow.layers.enable(1); sea.g.world.scene.add(this.bow); this.bk = 0; this.bt = 0;
  }
  spout(k = 1) { if (this.sp0 > 0) return; this.sp0 = 1.5; this.g.audio.spout(k); this.bt = 5; this.sea.later(.6, () => this.g.play.crew.forEach((r, i) => this.sea.later(i * .06, () => r.cheer(.8)))); }
  tap() { this.greet(); this.vy += 1.5; this.g.audio.whale(1); this.joy = 2.5; this.spout(1); return true; }
  tick(dt, t) {
    const g = this.g; if (!this.move(dt, t)) { this.bow.visible = false; this.bk = 0; return; } if (this.kT && (this.ct -= dt) < 0) { this.ct = rnd(9, 12); g.audio.whale(.8); this.spout(.8); }
    this.vy += (-this.hy * 9 - this.vy * 1.9) * dt; this.hy += this.vy * dt; const y = this.up(t) * .6 - .10 + this.hy * .35 + .10 * sin(t * .8); this.o.position.set(this.p.x, y, this.p.z); this.o.rotation.y = this.ry; this.b.rotation.set(.05 * sin(t * .8 + 1) + .10 * this.hy + (1 - this.k) * .25, 0, .04 * sin(t * .6)); const w = 1.4 + this.sp * .25; this.tail.rotation.x = .30 * sin(t * w) + .1; this.fin.forEach((f, i) => { f.rotation.z = (i ? -1 : 1) * (.22 + .22 * sin(t * 1.3) + (this.joy > 0 ? .5 * sin(t * 9) : 0)); });
    if (this.sp0 > 0) { this.sp0 -= dt; const q = _v.set(0, 1.1, -.75); this.b.updateWorldMatrix(true, false); q.applyMatrix4(this.b.matrixWorld); const pw = ss(0, .3, this.sp0) * ss(1.5, 1.2, this.sp0); for (let i = 0; i < 12; i++) { const a = rnd(TAU), r = rnd(.05, 1.0), h = rnd(4.4, 6.4) * (.4 + .6 * pw); g.fx.drop(q.x, q.y, q.z, cos(a) * r + this.v.x, h, sin(a) * r + this.v.z, rnd(.5, 1.0)); if (i < 5) g.fx.sp.add(q.x, q.y, q.z, cos(a) * r * .8 + this.v.x, h * .92, sin(a) * r * .8 + this.v.z, .34, .42, .50, rnd(.30, .55), rnd(.7, 1.2), 6.2, .25); } this.bp = [q.x, q.z]; }
    this.bt = max(0, this.bt - dt); this.bk = damp(this.bk, this.bt > .8 && this.bt < 4.5 ? 1 : 0, 1.6, dt); const B = this.bow; B.visible = this.bk > .01; if (B.visible && this.bp) { const c = g.world.cam; B.position.set(this.p.x + (this.bp[0] - this.p.x) * .3, 1.95, this.p.z + (this.bp[1] - this.p.z) * .3); B.rotation.set(0, atan2(c.position.x - B.position.x, c.position.z - B.position.z), 0); B.scale.set(3.4, 1.9, 1); B.material.uniforms.uK.value = this.bk * (.62 - .3 * G.uNight.value); }
    if ((this.pt = (this.pt || 0) - dt) < 0 && this.k > .5) { this.pt = .16; const c = cos(this.ry), s = sin(this.ry), sd = rnd() < .5 ? -1 : 1, lz = rnd(-1.6, 1.8); g.water.paint(this.p.x + sd * 1.05 * c + lz * s, this.p.z - sd * 1.05 * s + lz * c, .38, 0, .05, .08, .42); }
  }
}
// ---------- mother turtle and three little ones behind her
class Turtles extends Mate {
  constructor(sea) { super(sea, 'turtle', 1.0, 1.1); this.solid = true; this.see = 2.2; const mk = s => { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.add(wet('sea_turtle')); const f = [[-1, -.36, 1], [1, -.36, 1], [-1, .46, .55], [1, .46, .55]].map(([x, z, q]) => { const a = new THREE.Group(); a.position.set(x * .40, .0, z); const m = wet('sea_flip'); m.scale.set(x * q, q, q); a.add(m); b.add(a); return a; }); g.scale.setScalar(s); this.sea.g.world.scene.add(g); g.visible = false; return { g, b, f, s, ph: rnd(TAU), p: new V3, ry: 0, hy: 0, vy: 0, sp: 0 }; }; this.all = [mk(1.18), mk(.54), mk(.50), mk(.52)]; this.tr = []; }
  tap(p) { this.greet(); this.joy = 2.2; let b = this.all[0], bd = 1e9; for (const u of this.all) { const d = hypot(u.p.x - p.x, u.p.z - p.z) * (u.s > 1 ? 1 : .6); if (d < bd) { bd = d; b = u; } } this.g.audio.turtle(b.s); this.all.forEach((u, i) => this.sea.later(u === b ? 0 : .25 + i * .14, () => { u.vy = u.s > 1 ? 1.7 : 3.2; if (u.s < 1) u.sp = 1; this.g.fx.splash(u.p.x, u.p.z, u.s * .7); })); return true; }
  tick(dt, t) {
    const vis = this.move(dt, t); for (const u of this.all) u.g.visible = vis; if (!vis) { this.tr.length = 0; return; } const y = this.up(t), w = this.g.water; if (!this.tr.length) { for (let i = 0; i < 60; i++) this.tr.push([this.p.x + sin(this.ry) * i * .06, this.p.z + cos(this.ry) * i * .06, this.ry]); } const h = this.tr[0]; if (hypot(this.p.x - h[0], this.p.z - h[1]) > .06) { this.tr.unshift([this.p.x, this.p.z, this.ry]); if (this.tr.length > 80) this.tr.pop(); }
    this.all.forEach((u, i) => { if (!i) { u.p.copy(this.p); u.ry = this.ry; } else { const q = this.tr[min(this.tr.length - 1, 13 + i * 13)], sd = (i % 2 ? 1 : -1) * .42, c = cos(q[2]), s = sin(q[2]), X = q[0] + sd * c, Z = q[1] - sd * s; if (hypot(u.p.x - X, u.p.z - Z) > 9) u.p.set(X, 0, Z); u.p.x = damp(u.p.x, X, 3, dt); u.p.z = damp(u.p.z, Z, 3, dt); u.ry += wrap(q[2] - u.ry) * (1 - exp(-dt * 3)); }
      u.vy -= 7 * dt; u.hy += u.vy * dt; if (u.hy < 0) { if (u.vy < -1.4) this.g.fx.splash(u.p.x, u.p.z, u.s * .5); u.hy = 0; u.vy = 0; } const wy = i ? w.height(u.p.x, u.p.z, t) - (y < -.4 ? -y : 0) : y; u.g.position.set(u.p.x, wy + u.hy + .02 * sin(t * 1.7 + u.ph), u.p.z); u.sp = max(0, u.sp - dt / .8); u.g.rotation.set(0, u.ry, 0); u.b.rotation.set(.06 * sin(t * 1.4 + u.ph), u.sp ? (1 - u.sp) * TAU : 0, .05 * sin(t * 1.1 + u.ph)); const r = 2.1 + min(3, this.sp) * .55 + (u.s < 1 ? 1.6 : 0); u.f.forEach((f, k) => { const sd = k % 2 ? 1 : -1, fr = k < 2, a = sin(t * r + u.ph + (fr ? 0 : 1.6)), wv = fr && this.joy > 0 && !i && k === 1 ? 1 : 0; f.rotation.set(0, sd * (fr ? .20 * a - .1 : -1.0 + .22 * a), wv ? .9 + .35 * sin(t * 11) : sd * (-.06 + .30 * a * (fr ? 1 : .6))); }); });
    if (this.sp > .8 && rnd() < dt * 5) w.paint(this.p.x + rnd(-.6, .6), this.p.z + rnd(-.6, .6), .3, 0, .05, .06, .35);
  }
}
// ---------- jellyfish: soft lamps under the evening sea
class Jellies extends Mate {
  constructor(sea) { super(sea, 'jelly', .4, 1.6); this.see = 0; this.j = [...Array(12)].map((_, i) => { const g = wet('sea_jelly'); g.mats.forEach(m => { m.u.uTintC.value.copy(HC[i % 8]); m.u.uTintK.value = .62; }); g.visible = false; sea.g.world.scene.add(g); const h = glow(2.6, 'float k=(exp(-r*r*5.)*.9+exp(-r*r*40.)*1.2)*smoothstep(-.42,.12,u.y);'); h.u.uC.value.copy(HC[i % 8]); h.visible = false; sea.g.world.scene.add(h); return { g, h, i, c: HC[i % 8], p: new V3, k: 0, ph: rnd(TAU), gl: .35, ry: 0, up: 0, uv: 0, s: rnd(.8, 1.25), new: true }; }); }
  seat(q, first) { const s = this.g.ship, c = cos(s.ry), n = sin(s.ry); if (this.sea.stage?.fix) { const [x, z] = this.sea.stage.fix(q.i); q.p.set(x, 0, z); } else { const sd = q.i % 2 ? 1 : -1, lx = sd * rnd(2.6, 7.5), lz = first ? rnd(-13, 3) : rnd(-17, -11); q.p.set(s.x + lx * c + lz * n, 0, s.z - lx * n + lz * c); } q.k = 0; }
  light(q, k = 1) { q.gl = max(q.gl, 1.3 * k); q.uv = max(q.uv, 1.5 * k); this.g.audio.jelly(q.c, q.i % 8, k); this.g.fx.spark(q.p.x, .3 + q.up, q.p.z, q.c, 8, .9, .17, 1.3, .8, .1); this.sea.ring(q.p.x, q.p.z, q.c); }
  tap(p, q) { this.greet(); this.light(q || this.near(p), 1.2); return true; }
  near(p) { let b = this.j[0], bd = 1e9; for (const q of this.j) { const d = hypot(q.p.x - p.x, q.p.z - p.z); if (d < bd) { bd = d; b = q; } } return b; }
  show(st) { if (!this.kT) this.j.forEach(q => { this.seat(q, true); }); this.st = st; this.kT = 1; }
  tick(dt, t) {
    this.k = damp(this.k, this.kT, 1.5, dt); const on = this.kT || this.k > .01, s = this.g.ship, w = this.g.water; if (!on) { this.k = 0; for (const q of this.j) q.g.visible = q.h.visible = false; return; } const f = s.forward(_w); this.nt = max(0, (this.nt || 0) - dt);
    for (const q of this.j) { const dx = q.p.x - s.x, dz = q.p.z - s.z, al = dx * f.x + dz * f.z, d = hypot(dx, dz), land = w.sd(q.p.x, q.p.z); if (this.kT && !this.sea.stage?.fix && (al < -9 || d > 24 || land < .9)) this.seat(q); q.k = damp(q.k, land < .9 ? 0 : this.kT, 1.6, dt); if (d < 4.4 && q.gl < .5 && !this.nt && this.kT) { this.nt = .5; this.light(q, .7); }
      q.uv += (-(q.up) * 2.2 - q.uv * 1.3) * dt; q.up = max(0, q.up + q.uv * dt); q.gl = damp(q.gl, .34, .55, dt); const pu = sin(t * 2.1 + q.ph), b = q.s * (.3 + .7 * q.k), y = w.height(q.p.x, q.p.z, t) - .16 + .05 * sin(t * 1.1 + q.ph) + q.up * .95 - (1 - q.k) * 1.5; q.p.x += .12 * sin(t * .4 + q.ph) * dt; q.g.visible = q.k > .02; q.g.position.set(q.p.x, y, q.p.z); q.g.scale.set(b * (1 + .07 * pu), b * (1 - .10 * pu), b * (1 + .07 * pu)); q.g.rotation.set(.10 * sin(t * .9 + q.ph), q.ph, .10 * cos(t * .8 + q.ph)); const e = q.gl * q.k; q.g.emis(q.c, e * .95); q.h.visible = q.k > .05; q.h.position.set(q.p.x, y + .1, q.p.z); q.h.scale.setScalar(1.7 + 1.3 * q.gl); q.h.u.uK.value = e * (.30 + .35 * max(G.uNight.value, ss(2, 3.2, this.g.play.tod)));
      if ((q.pt = (q.pt || rnd(.3)) - dt) < 0 && q.k > .3 && d < 20) { q.pt = .3; w.paint(q.p.x, q.p.z, .75, q.c.r * .16 * e, q.c.g * .16 * e, q.c.b * .16 * e, 0); } }
  }
}
export class Sea {
  constructor(g) { this.g = g; this.met = new Set; this.q = []; this.m = null; this.cur = null; this.stage = null; }
  later(d, f) { this.q.push([d, f]); }
  make() { if (this.m || !LOAD.done) return this.m; return this.m = { fish: new Fish(this), otter: new Otters(this), whale: new Whale(this), turtle: new Turtles(this), jelly: new Jellies(this) }; }
  ring(x, z, c) { this.g.play.wring(x, z, c); }
  order() { const a = KIN.slice(0, 4), v = this.g.play.voyage; for (let i = 0; i < v % 4; i++) a.push(a.shift()); return [...a, 'jelly']; }
  // places given in the ship's own frame: x to the right, z aft
  by(x, z) { const s = this.g.ship, f = () => { const c = cos(s.ry), n = sin(s.ry); return [s.x + x * c + z * n, s.z - x * n + z * c, s.ry]; }; f.moves = 1; return f; }
  // or in front of a pier: x along it, z out to sea from the ship
  at(id, x, z, ry = 0) { const I = byId[id], [X, , Z] = world(I, x, 0, dockD(I) + z); return () => [X, Z, I.ry + ry]; }
  hideAll() { if (this.m) for (const k in this.m) this.m[k].hide(); this.cur = null; this.stage = null; }
  leg(n) { const M = this.make(); if (!M) return; this.hideAll(); const id = this.order()[min(n, 4)], m = M[id], s = this.g.ship, w = this.g.water; this.cur = id; const sd = q => { const [x, z] = this.by(q * 7, -7)(); return w.sd(x, z); }, side = sd(1) >= sd(-1) - .5 ? 1 : -1; this.side = side;
    const pos = { fish: [4.4, -5.0], otter: [4.3, -4.6], whale: [6.6, -6.2], turtle: [4.6, -4.4], jelly: [0, 0] }[id]; this.stage = { arc: f => { const fr = () => { const c = cos(s.ry), n = sin(s.ry), x = side * 3.9, z = -7.0; return [s.x + x * c + z * n, s.z - x * n + z * c, c, -n]; }; f.arc(...fr(), 2.1, fr); this.met.add('fish'); } }; this.later(1.6, () => { if (this.cur === id) { const st = this.by(side * pos[0], pos[1]), a = this.by(side * (pos[0] + 4), pos[1] - 1)(); m.show(st, a); this.met.add(id); if (id === 'fish') m.at = 1.7; if (id === 'whale') m.ct = 1.5; } }); }
  port(id) { const M = this.make(); if (!M || !this.cur) return; const k = this.cur, m = M[k], pos = { fish: [5.0, 1.9, 0], otter: [-2.6, 3.1, .20], whale: [6.0, .7, 2.62], turtle: [5.3, 2.0, 1.2], jelly: [0, 0, 0] }[k]; this.stage = { arc: f => { const [x, z] = this.at(id, 4.9, 1.8)(); f.face(x, z, 1.1); }, fix: k === 'jelly' ? i => { const a = [[-4.6, 1.6], [-3.5, 2.9], [-1.9, 2.4], [-.4, 3.3], [1.5, 2.5], [3.0, 3.4], [4.6, 2.3], [6.0, 1.3], [6.4, -.4], [8.4, -1.6], [6.6, 3.0], [-6.0, -.4]][i]; const [x, z] = this.at(id, a[0], a[1])(); return [x, z]; } : null }; m.st = this.at(id, ...pos); if (k === 'jelly') m.j.forEach(q => m.seat(q)); }
  // dawn at the lighthouse: everybody who was met comes to see the ship off
  dawn() { const M = this.make(); if (!M) return; this.hideAll(); const L = 'light'; this.stage = { arc: f => { const [x, z] = this.at(L, 7.4, .2)(); f.face(x, z, 1.5); } }; const put = { whale: [-9.4, -2.6, -2.1], turtle: [7.6, 4.4, 1.3], otter: [-7.4, 4.0, .25], fish: [7.4, .4, 0] }; let d = .2; for (const k of ['whale', 'fish', 'otter', 'turtle']) if (this.met.has(k)) { const p = put[k]; this.later(d, () => { M[k].show(this.at(L, ...p), this.at(L, p[0] * 1.5, p[1] + 3)()); if (k === 'whale') M[k].ct = 1.4; if (k === 'fish') M[k].at = 1.2; }); d += .7; } }
  // in the home harbour somebody comes by to say hello
  home() { const M = this.make(); if (!M || !this.met.size) return; this.hideAll(); const a = [...this.met].filter(k => k !== 'jelly' && k !== 'whale'); if (!a.length) return; const k = a[this.g.play.voyage % a.length], p = { fish: [-5.4, 1.5, 0], otter: [-5.5, 1.1, .25], turtle: [5.6, 1.5, 1.9] }[k]; this.stage = { arc: f => { const [x, z] = this.at('home', -5.3, 1.6)(); f.face(x, z, .9); } }; this.cur = k; M[k].show(this.at('home', ...p), this.at('home', p[0] * 1.6, p[1] + 4)()); }
  // the creature under the finger
  hit(x, y) { const M = this.m; if (!M) return null; const P = this.g.play, c = this.g.world.cam, px = this.g.h / (2 * Math.tan(c.fov * PI / 360)); let b = null, bd = 1; const test = (m, p, R, q) => { const [sx, sy, z] = P.screen(p), d = hypot(sx - x, sy - y) / max(30, R * px / p.distanceTo(c.position)); if (z < 1 && d < bd) { bd = d; b = [m, q]; } };
    for (const k in M) { const m = M[k]; if (!m.kT || m.k < .3) continue; if (k === 'jelly') { for (const q of m.j) if (q.k > .3) test(m, _v.copy(q.g.position), .75, q); } else if (k === 'whale') { for (const z of [-1.4, .2, 1.8]) test(m, _v.set(m.p.x + sin(m.ry) * z, .5, m.p.z + cos(m.ry) * z), 1.25); } else if (k === 'turtle') { m.all.forEach(u => test(m, _v.copy(u.g.position), u.s * .95)); } else test(m, _v.set(m.p.x, .1, m.p.z), m.R + (k === 'fish' ? .5 : .1)); } return b; }
  tap(h, x, y) { const p = this.g.play.sea(x, y) || h[0].p; h[0].tap(p, h[1]); }
  update(dt, t) {
    const sh = this.g.ship; if (!this.quiet) for (const I of ISLES) { const d = hypot(I.x - sh.x, I.z - sh.z) - I.R; if (d < 13) this.g.fx.air(I, clamp((13 - d) / 6), dt); }
    const Q = this.q; this.q = []; for (const e of Q) { e[0] -= dt; if (e[0] <= 0) e[1](); else this.q.push(e); } const U = G.uSee.value; let n = 0; if (this.m) for (const k in this.m) { const m = this.m[k]; m.tick(dt, t); if (m.k > .02 && m.see && n < NS) { U[n].set(m.p.x, m.p.z, m.see, m.k); n++; } else if (k === 'jelly' && m.k > .02) for (const q of m.j) if (q.k > .1 && n < NS && hypot(q.p.x - this.g.ship.x, q.p.z - this.g.ship.z) < 12) { U[n].set(q.p.x, q.p.z, .7, q.k); n++; } } for (; n < NS; n++) U[n].w = 0;
  }
}
