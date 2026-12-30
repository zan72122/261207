// Tsubukko: little gumdrop, marshmallow and konpeito children who follow the parade.
// A gathering place never has one meeting point. It offers many arrival spots, each child owns one,
// and a light push keeps neighbours (and the big friends) from standing inside each other.
import { InstancedMesh, DynamicDrawUsage, Object3D, Color } from 'three';
import { Geo, TAU, sph, lathe, tube, torus, grid, flip, candy, clamp, lerp, damp, rnd, ss } from './kit.js';

export const KID_R = .27, KID_H = .5;
const DK = '#3b1622', O = new Object3D(), C = new Color();

// ---- shapes: a white body tinted per child, and two faces shared by all shapes ----
function limbs(g, w) { for (const q of [-1, 1]) { g.add(sph(.085, .05, .1, 8, 5), '#e6dcdc', { at: [q * .1, .045, .05], rough: .5 }); g.add(sph(.052, .07, .052, 7, 5), '#ffffff', { at: [q * w, .24, .03], rot: [0, 0, -q * .7], rough: .45 }); } return g; }
function bodies() {
  const gum = limbs(new Geo().add(lathe([[0, .03], [.2, .03], [.245, .09], [.215, .28], [.13, .44], [0, .5]], 16, 2), '#ffffff', { rough: .5, glow: .1 }), .25);
  for (let k = 0; k < 9; k++) { const a = k * 2.4 + 2.2, y = .16 + (k % 4) * .08, r = lerp(.24, .13, clamp((y - .1) / .36)); if (Math.cos(a) > .55) continue; gum.add(sph(.018, .018, .018, 5, 3), '#ffffff', { at: [Math.sin(a) * r, y, Math.cos(a) * r], glow: .5 }); }
  const marsh = limbs(new Geo().add(lathe([[0, .03], [.17, .03], [.235, .08], [.232, .34], [.18, .42], [0, .43]], 16, 2), '#fffaf4', { rough: .8, glow: .1 }), .26);
  const tips = []; for (let k = 0; k < 16; k++) { const y = 1 - (k + .5) / 8, a = k * 2.39996, q = Math.sqrt(1 - y * y); tips.push([Math.cos(a) * q, y, Math.sin(a) * q]); }
  const kon = limbs(new Geo().add(grid(20, 13, (u, v) => { const f = u * TAU, t = v * Math.PI, n = [Math.sin(t) * Math.sin(f), Math.cos(t), Math.sin(t) * Math.cos(f)]; let m = 0; for (const p of tips) m = Math.max(m, n[0] * p[0] + n[1] * p[1] + n[2] * p[2]); const r = .2 * (1 + .24 * ss(.86, 1, m) * (1 - .85 * ss(.6, .95, n[2]))); return [n[0] * r, .265 + n[1] * r, n[2] * r * .98]; }, true), '#ffffff', { rough: .35, glow: .1 }), .24);
  return [gum, marsh, kon].map(g => g.build());
}
function faces() {
  const base = () => { const g = new Geo(); for (const q of [-1, 1]) g.add(sph(.036, .022, .012, 8, 4), '#ff7d9b', { at: [q * .15, .2, .185], rot: [0, q * .7, 0], rough: .9, glow: .16 }); return g; };
  const open = base(), joy = base();
  for (const q of [-1, 1]) {
    open.add(sph(.03, .043, .02, 8, 6), DK, { at: [q * .082, .262, .213], rough: .16 }); open.add(sph(.011, .013, .008, 6, 4), '#ffffff', { at: [q * .082 + .008, .279, .231], glow: .9 });
    joy.add(tube(t => [q * .082 + (t - .5) * .075, .25 + (1 - (2 * t - 1) ** 2) * .032, .224], 6, .0095, 5), DK, { rough: .3 });
  }
  open.add(tube(t => [(t - .5) * .07, .205 - (1 - (2 * t - 1) ** 2) * .02, .236], 6, .008, 5), '#7a2438', { rough: .3 });
  { const D = grid(12, 4, (u, v) => { const x = u * 2 - 1; return [x * .05, .217 - v * .04 * Math.sqrt(Math.max(0, 1 - x * x)), .231 + .012 * (1 - x * x) * Math.sin(v * Math.PI) - Math.abs(x) * .008]; }); joy.add(D.n[2 + 3 * 20] < 0 ? flip(D) : D, '#8f1f3c', { rough: .5 }); joy.add(sph(.021, .009, .008, 8, 4), '#ff7f98', { at: [0, .188, .238], rough: .5 }); } // a wide smile: flat on top, round below
  return [open.build(), joy.build()];
}
const floatGeo = () => { const g = new Geo().add(torus(.3, .1, 22, 8), (x, y, z) => z > -.01 ? '#ff9cc6' : '#eab16a', { rot: [-Math.PI / 2, 0, 0], rough: .3 }); const cs = ['#fff07a', '#7fdcff', '#ffffff', '#c9a2ff']; for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.add(sph(.03, .012, .012, 5, 3), cs[k % 4], { at: [Math.sin(a) * .3, .1, Math.cos(a) * .3], rot: [0, a * 3, 0] }); } return g.build(); };

// ---- where to stand ------------------------------------------------------
const vdc = i => { let r = 0, f = .5; while (i) { r += f * (i & 1); i >>= 1; f /= 2; } return r; };
// beside the marching line: rows on the near side of the road, as far apart as the picture is deep, so that the row in front does not cover the faces behind; spot i keeps its place in the line when more children come
export function marchSpot(i, front, back, near, rows = 3) { const r = i % rows; return [lerp(front, back, vdc(i + 1)), lerp(1.42, near, r / (rows - 1)) + Math.sin(i * 7.3) * .07]; } // no two children share the same x
// on the plaza: a honeycomb of candidates minus everything that must stay clear, thinned out so that n children fill it evenly as seen on the screen (depth counts less than width)
const DIM = .6;
// shade(x, z) tells how much of the time a big friend, the cake or the wagon stands between that place and the eye: such places are taken last
export function plazaSpots(n, cx, busy, shade = () => 0) {
  const P = []; for (let r = 0; r < 30; r++) for (let c = 0; c < 34; c++) { const x = (c - 17 + (r % 2) * .5) * .58, z = -5.6 + r * .5; if (Math.hypot(x, z) > 8.9 || z > 6.45) continue; if (((x - .3) / 6.75) ** 2 + ((z - .9) / 4.75) ** 2 < 1) continue; if (Math.abs(x) < 2.1 && z < 0) continue; if (busy.some(b => Math.hypot(x - b[0], z - b[1]) < b[2])) continue; const h = shade(x + cx, z); if (h < .97) P.push([x + cx, z, 1e9, (1 - DIM * h) ** 2]); }
  const out = []; let last = P.length ? P[0] : [cx, 6, 0]; while (out.length < n && P.length) { out.push(last); let b = 0, bi = 0; for (let i = 0; i < P.length; i++) { const p = P[i]; p[2] = Math.min(p[2], (p[0] - last[0]) ** 2 + ((p[1] - last[1]) * .62) ** 2); if (p[2] * p[3] > b) { b = p[2] * p[3]; bi = i; } } last = P[bi]; if (b < .01) break; }
  return out;
}

// ---- the children ---------------------------------------------------------
const CW = .62, GX = 104, GZ = 52, OX = -36, OZ = -16;
export class Crowd {
  constructor(max) {
    this.max = max; this.list = []; this.spots = null; this.spread = true; this.point = [0, 0]; this.pairs = 0; this.head = new Int16Array(GX * GZ); this.next = new Int16Array(max); this.t = 0;
    const inst = (g, n, cast) => { const m = new InstancedMesh(g, candy, n); m.castShadow = cast; m.receiveShadow = false; m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(DynamicDrawUsage); return m; };
    this.body = bodies().map(g => { const m = inst(g, max, true); m.setColorAt(0, C.set('#fff')); return m; }); this.face = faces().map(g => inst(g, max, false)); this.ring = inst(floatGeo(), max + 4, false); this.rings = 0;
    this.meshes = [...this.body, ...this.face, this.ring];
  }
  get n() { return this.list.length; }
  add(x, y, z, color, arc) { if (this.list.length >= this.max) return null; const i = this.list.length, k = { i, s: i % 3, x, y, z, vx: 0, vz: 0, tx: x, tz: z, jy: 0, jv: 0, sq: 0, sv: 0, yaw: 0, spin: 0, joy: 0, blink: rnd(1, 4), ph: rnd(.16), sc: rnd(.92, 1.12), c: new Color(color), a: null, vis: true, wet: 0 }; if (arc) this.arc(k, arc); this.list.push(k); return k; }
  arc(k, a) { k.a = { t: -(a.delay || 0), d: a.d || .9, fx: k.x, fy: k.y, fz: k.z, tx: a.x, ty: a.y || 0, tz: a.z, h: a.h || 2.2, done: a.done, live: a.live, to: a.to }; if (a.delay) k.vis = !a.hideFirst; }
  jump(k, v = 4) { if (k.a || k.jy > .4) return; k.jv = Math.max(k.jv, v); k.jy = Math.max(k.jy, .001); k.joy = Math.max(k.joy, .9); k.sv += 1.2; }
  clear() { this.list.length = 0; this.spots = null; }
  // every child takes the nearest spot that nobody has taken yet
  settle(spots) { this.spots = spots; const free = spots.map((_, i) => i); for (const k of this.list) { let b = 1e9, bi = 0; for (let j = 0; j < free.length; j++) { const s = spots[free[j]], d = (s[0] - k.x) ** 2 + (s[1] - k.z) ** 2; if (d < b) { b = d; bi = j; } } const s = spots[free.length ? free.splice(bi, 1)[0] : 0]; k.tx = s[0]; k.tz = s[1]; } }
  // blocks: [x, z, r] discs of the big friends, the cake, the wagon
  step(dt, beat, o) {
    const L = this.list, n = L.length, head = this.head, next = this.next; this.t += dt; this.pairs = 0;
    for (const k of L) {
      if (k.a) { const a = k.a; a.t += dt; if (a.t > 0) { k.vis = true; const t = clamp(a.t / a.d); if (a.live) { a.tx = k.tx; a.tz = k.tz; a.ty = o.floor(k.tx, k.tz); } if (a.to) [a.tx, a.ty, a.tz] = a.to(); k.x = lerp(a.fx, a.tx, t); k.z = lerp(a.fz, a.tz, t); k.y = lerp(a.fy, a.ty, t) + Math.sin(t * Math.PI) * a.h; k.spin = Math.sin(t * TAU) * .8 * (k.i % 2 ? 1 : -1); /* the face stays in view the whole way */ k.joy = .5; if (t >= 1) { k.a = null; k.spin = 0; k.y = a.ty; k.sv -= 3; k.vx = k.vz = 0; if (a.done) a.done(k); } } continue; }
      if (k.home) continue; const tx = this.spread ? k.tx : this.point[0], tz = this.spread ? k.tz : this.point[1], dx = tx - k.x, dz = tz - k.z, d = Math.hypot(dx, dz), v = Math.min(d * 4.2, o.speed), q = 1 - Math.exp(-9 * dt), ux = d > .01 ? dx / d : 0, uz = d > .01 ? dz / d : 0;
      k.vx += (ux * v - k.vx) * q; k.vz += (uz * v - k.vz) * q; k.x += k.vx * dt; k.z += k.vz * dt; k.go = d > .7;
    }
    for (let it = 0; it < 2; it++) { // push neighbours apart through a uniform grid
      head.fill(-1); for (let i = 0; i < n; i++) { const k = L[i]; k.off = k.a || k.home; if (k.off) continue; const c = clamp((k.x - OX) / CW | 0, 0, GX - 1) + GX * clamp((k.z - OZ) / CW | 0, 0, GZ - 1); k.cell = c; next[i] = head[c]; head[c] = i; }
      for (let i = 0; i < n; i++) { const k = L[i]; if (k.off) continue; const cx = k.cell % GX, cz = k.cell / GX | 0;
        for (let gz = Math.max(0, cz - 1); gz <= Math.min(GZ - 1, cz + 1); gz++) for (let gx = Math.max(0, cx - 1); gx <= Math.min(GX - 1, cx + 1); gx++) for (let j = head[gz * GX + gx]; j >= 0; j = next[j]) { if (j <= i) continue; this.pairs++; const m = L[j]; let dx = m.x - k.x, dz = m.z - k.z, d2 = dx * dx + dz * dz; if (d2 >= .2916) continue; if (d2 < 1e-6) { dx = Math.sin(i * 12.9 + j) * .01; dz = Math.cos(i * 7.7 + j) * .01; d2 = dx * dx + dz * dz; } const d = Math.sqrt(d2), p = (.54 - d) * .3 / d; k.x -= dx * p; k.z -= dz * p; m.x += dx * p; m.z += dz * p; }
        for (const b of o.blocks) { const dx = k.x - b[0], dz = k.z - b[1], r = b[2] + KID_R, d2 = dx * dx + dz * dz; if (d2 < r * r) { const d = Math.sqrt(d2) || .01, p = (r - d) / d * .5; k.x += dx * p; k.z += dz * p; } } }
    }
    for (const k of L) { if (!k.a && !k.home) k.y = damp(k.y, o.floor(k.x, k.z), 16, dt); /* on the plaza the feet stand on the plaza, not on the grass under it */ if (k.jv || k.jy > 0) { k.jv -= 20 * dt; k.jy += k.jv * dt; if (k.jy <= 0) { k.sv -= clamp(-k.jv * .4, 0, 2.6); k.jy = 0; k.jv = 0; } } k.sv += (-k.sq * 210 - k.sv * 13) * dt; k.sq = clamp(k.sq + k.sv * dt, -.4, .4); k.joy = Math.max(0, k.joy - dt); k.blink -= dt; if (k.blink < 0) k.blink = rnd(1.6, 5); const w = !k.a && !k.home && o.wet ? o.wet(k.x, k.z) : 0; k.wet = damp(k.wet, w, 9, dt); k.yaw = damp(k.yaw, k.go && !k.a && Math.abs(k.vx) + Math.abs(k.vz) > 1.6 ? Math.atan2(k.vx, k.vz) * .55 : o.face(k), 6, dt); }
  }
  float(x, y, z, s, sq = 0) { if (this.rings >= this.max + 4) return; O.position.set(x, y, z); O.rotation.set(Math.sin(this.t * 2 + x) * .06, 0, Math.sin(this.t * 1.7 + z) * .06); O.scale.set(s * (1 + sq), s, s * (1 + sq)); O.updateMatrix(); this.ring.setMatrixAt(this.rings++, O.matrix); }
  draw(beat, hop) {
    const c = [0, 0, 0], f = [0, 0], S = .92;
    for (const k of this.list) { if (!k.vis) continue; const p = ((beat + k.ph) % 1 + 1) % 1, cr = p < .2, u = cr ? 0 : (p - .2) / .8, dry = 1 - k.wet, y0 = k.a || k.home ? 0 : hop * 4 * u * (1 - u) * dry, hs = k.a ? .12 : cr ? -Math.sin(p / .2 * Math.PI) * .13 : .05 * Math.sin(u * Math.PI), s = k.sc * S * (k.size ?? 1), sy = Math.max(.4, 1 + k.sq + hs * dry), sx = 1 - (sy - 1) * .5, w = k.wet * (.07 + Math.sin(this.t * 2.4 + k.i) * .035);
      O.position.set(k.x, k.y + y0 + k.jy + w, k.z); O.rotation.set(0, k.yaw + k.spin, Math.sin(beat * Math.PI + k.ph * 9) * .09 * (k.home ? .5 : 1)); O.scale.set(s * sx, s * sy, s * sx); O.updateMatrix(); const b = this.body[k.s]; b.setMatrixAt(c[k.s], O.matrix); b.setColorAt(c[k.s]++, k.c); const j = k.joy > 0 || k.blink < .13 || k.asleep ? 1 : 0; k.fj = j; k.fi = f[j]; this.face[j].setMatrixAt(f[j]++, O.matrix); if (k.wet > .05 && k.jy < .3) this.float(k.x, .1 + w, k.z, .55 + .45 * k.wet); }
    this.body.forEach((m, i) => { m.count = c[i]; m.visible = c[i] > 0; if (c[i]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }); this.face.forEach((m, i) => { m.count = f[i]; m.visible = f[i] > 0; if (f[i]) m.instanceMatrix.needsUpdate = true; }); this.ring.count = this.rings; this.ring.visible = this.rings > 0; if (this.rings) this.ring.instanceMatrix.needsUpdate = true;
  }
}
