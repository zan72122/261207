// Places the parade passes: biscuit houses, the balloon stall, the strawberry-milk river with its wafer bridge.
import { Group, InstancedMesh, DynamicDrawUsage, Object3D, Shape, Vector3, Quaternion, Color } from 'three';
import { Geo, TAU, sph, lathe, tube, torus, rbox, grid, flip, heart, star, extrude, starShape, candy, mix, clamp, lerp, ss, seeded } from './kit.js';
import { KIND, PAINT } from './props.js';
import { face } from './buddies.js';

const cream = '#fff7ec', gold = '#ffc62e';

const step = (root, w, d, y0 = 0) => { const g = new Geo(); g.add(rbox(w + .5, .3, d + .5, .13, 3), (x, y) => mix('#c98a48', '#eebf7f', clamp(y * 3 + .5)), { at: [0, .13, .1], rough: .85 }); g.add(rbox(w, .3, d, .12, 3), '#fff1de', { at: [0, .36, .05], rough: .7 }); for (let k = 0; k < 9; k++) g.add(sph(.07, .05, .05, 8, 5), KIND[(k * 2) % 7], { at: [(k - 4) * w / 9, .3, d / 2 + .07], rough: .3 }); { const m = g.mesh(); m.position.y = y0; root.add(m); } };
export const STEP = .5, HOUSE_Y = .76, HOUSE_S = .82; // the houses stand on a biscuit step so that the door shows above the marching line; 3.3 high in all
// ---- a biscuit house; the door is a separate part so it can be knocked open ----
const HOUSE = [['#ff9dc0', '#ffd3e2', 5], ['#8fd3f7', '#d3efff', 2], ['#c3a4f4', '#e6d8ff', 4]];
export function makeHouse(k) {
  const [c, c2, kind] = HOUSE[k % 3], root = new Group(), sq = new Group(), g = new Geo(), S = seeded(31 + k); root.add(sq);
  const wc = (x, y) => mix('#dd9a4e', '#f7cd8c', clamp(y * .45 + .5)), W = .9, D = .85;
  // front wall with a real doorway, so the lit room shows when the door opens
  const f = new Shape(); f.moveTo(-1.2, 0); f.lineTo(-1.2, 1.55); f.lineTo(0, 2.55); f.lineTo(1.2, 1.55); f.lineTo(1.2, 0); f.lineTo(.42, 0); f.lineTo(.42, .78); f.absarc(0, .78, .42, 0, Math.PI, false); f.lineTo(-.42, 0); f.closePath();
  g.add(extrude(f, .16, .06, 14, 3), wc, { at: [0, .06, D - .1], rough: .85 }); g.add(rbox(2.4, 1.6, 1.5, .1, 2), wc, { at: [0, .82, -.05], scale: [1, 1, .62], rough: .85 });
  g.add(rbox(.95, 1.3, .06, .02, 1), '#ffeab0', { at: [0, .68, D - .24], glow: .7 }); g.add(heart(.3, .25), c, { at: [0, .82, D - .19], glow: .3 });
  // roof: two frosted slabs that overhang the gable, with drops of icing along the front edge
  for (const q of [-1, 1]) { g.add(rbox(1.98, .2, 2.05, .09, 3), (x, y, z) => mix(c, c2, clamp(y * 3 + .2)), { at: [q * .74, 2.2, 0], rot: [0, 0, -q * .695], rough: .35 });
    for (let j = 0; j < 7; j++) { const t = (j + .5) / 7, x = q * t * 1.46, y = 2.83 - t * 1.24, l = .1 + S() * .16; g.add(tube(v => [0, -l * v, 0], 2, .085, 8), cream, { at: [x, y - .02, 1.05], rough: .4 }); }
    for (let j = 0; j < 9; j++) { const u = .2 + S() * 1.5, z = -.8 + S() * 1.6, x = q * (u * .768 - .02), y = 2.95 - u * .64; g.add(sph(.075, .055, .075, 8, 5), KIND[(j * 3 + k) % 7], { at: [x, y - .06, z], rough: .3 }); }
    g.add(torus(.24, .055, 20, 6), cream, { at: [q * .8, 1.02, D + .06], rough: .5 }); g.add(sph(.21, .21, .03, 16, 6), '#ffd95e', { at: [q * .8, 1.02, D + .04], glow: .7, rough: .3 }); g.add(rbox(.045, .42, .03, .012, 1), cream, { at: [q * .8, 1.02, D + .075] }); g.add(rbox(.42, .045, .03, .012, 1), cream, { at: [q * .8, 1.02, D + .075] });
    for (let j = 0; j < 4; j++) g.add(sph(.1, .09, .1, 9, 6), cream, { at: [q * (.56 + j * .21), .1, D + .08], rough: .5 }); g.add(tube(t => [q * .56, .1 + t * .62, D + .08], 1, .05, 7), cream, { rough: .4 }); }
  for (let j = 0; j <= 8; j++) { const a = j / 8 * Math.PI; g.add(sph(.075, .075, .07, 8, 6), cream, { at: [Math.cos(a) * .53, .84 + Math.sin(a) * .53, D + .08], rough: .45 }); }
  g.add(kind === 5 ? heart(.36, .25) : star(.22, .4, .58), kind === 5 ? '#ff5f8f' : gold, { at: [0, 1.93, D + .1], rough: .2, glow: .1 }); g.add(tube(t => [.92, 2.1 + t * .85, -.3], 1, .13, 12), '#fffaf4', { rough: .2 }); g.add(tube(t => { const a = t * TAU * 2.5; return [.92 + Math.cos(a) * .115, 2.12 + t * .8, -.3 + Math.sin(a) * .115]; }, 34, .04, 5), '#ff6f8f', { rough: .2 });
  const body = new Group(); body.scale.setScalar(HOUSE_S); sq.add(body); body.add(g.mesh());
  const d = new Shape(); d.moveTo(0, 0); d.lineTo(0, .78); d.absarc(.4, .78, .4, Math.PI, 0, true); d.lineTo(.8, 0); d.closePath(); const dg = new Geo().add(extrude(d, .07, .025, 12, 2), (x, y) => mix('#7a3d1f', '#a9633a', clamp(y * .8)), { rough: .3 }); dg.add(heart(.34, .25), c, { at: [.4, .82, .08], rough: .2, glow: .1 }); dg.add(sph(.05, .05, .05, 10, 7), gold, { at: [.68, .5, .08], rough: .2, glow: .15 });
  const door = new Group(); door.add(dg.mesh()); door.position.set(-.4, .08, D + .06); body.add(door);
  sq.position.y = HOUSE_Y; step(root, 2.8, 2.7); step(root, 2.45, 2.1, HOUSE_Y - .51);
  return { type: 'house', up: HOUSE_Y, kind, color: PAINT[kind], root, sq, door, r: 1.45, h: 2.5, open: 0, openT: 0, rattle: 0, s: 0, sv: 0 };
}

// ---- balloons in the shapes of the sweets that buy them ----------------------
export const balloonShape = k => k === 5 || k === 0 ? 1 : k === 1 ? 2 : 0;
export function balloonGeo() {
  const knot = (g, c = '#ffffff') => g.add(lathe([[0, .07], [.03, .05], [.055, 0], [0, .01]], 9, 1), c, { at: [0, -.02, 0], rough: .3 });
  const o = { rough: .12, glow: .1 }, shine = (g, x, y, z) => g.add(sph(.05, .085, .02, 8, 5), '#ffffff', { at: [x, y, z], rot: [-.35, -.5, .35], glow: .8 });
  const a = knot(new Geo().add(lathe([[0, .03], [.12, .1], [.3, .36], [.33, .56], [.24, .78], [.1, .87], [0, .88]], 20, 3), '#ffffff', o)); shine(a, -.15, .66, .25);
  const b = knot(new Geo().add(heart(.72, .3), '#ffffff', { at: [0, .43, 0], ...o })); shine(b, -.17, .62, .2);
  const c = knot(new Geo().add(extrude(starShape(.36, .6), .14, .11, 3, 4), '#ffffff', { at: [0, .42, 0], ...o })); shine(c, -.1, .5, .19);
  return [a, b, c].map(g => g.build());
}
const _u = new Vector3(0, 1, 0), _d = new Vector3(), _q = new Quaternion(), O = new Object3D(), C = new Color();
export class Balloons { // drawing only: main.js decides where each balloon wants to be
  constructor(max) { const I = g => { const m = new InstancedMesh(g, candy, max); m.frustumCulled = false; m.count = 0; m.instanceMatrix.setUsage(DynamicDrawUsage); return m; }; this.max = max; this.list = []; this.m = balloonGeo().map(I); this.m.forEach(m => { m.castShadow = true; m.setColorAt(0, C.set('#fff')); }); this.str = I(new Geo().add(tube(t => [0, t, 0], 1, .013, 4), '#fff3e6', { rough: .6 }).build()); this.meshes = [...this.m, this.str]; }
  draw(time) { const c = [0, 0, 0]; let s = 0; for (const b of this.list) { const k = balloonShape(b.k), i = c[k]++; O.position.set(b.x, b.y, b.z); O.rotation.set(0, Math.sin(time * .8 + b.ph) * .35, clamp(-b.vx * .09, -.4, .4) + Math.sin(time * 1.6 + b.ph) * .05); O.scale.set(b.sc * (1 + b.sq * .4), b.sc * (1 - b.sq * .5), b.sc * (1 + b.sq * .4)); O.updateMatrix(); this.m[k].setMatrixAt(i, O.matrix); this.m[k].setColorAt(i, b.c);
      _d.set(b.x - b.hx, b.y - b.hy, b.z - b.hz); const l = Math.max(.05, _d.length()); O.position.set(b.hx, b.hy, b.hz); O.quaternion.copy(_q.setFromUnitVectors(_u, _d.multiplyScalar(1 / l))); O.scale.set(b.sc, l, b.sc); O.updateMatrix(); this.str.setMatrixAt(s++, O.matrix); }
    this.m.forEach((m, i) => { m.count = c[i]; m.visible = c[i] > 0; if (c[i]) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; } }); this.str.count = s; this.str.visible = s > 0; if (s) this.str.instanceMatrix.needsUpdate = true; }
}

// ---- the balloon stall, kept by a round marshmallow ---------------------------
export function makeShop() {
  const root = new Group(), sq = new Group(), g = new Geo(); root.add(sq);
  g.add(rbox(2.3, .86, .95, .1, 3), (x, y) => mix('#f3a9c4', '#ffd9e6', clamp(y + .5)), { at: [0, .45, .1], rough: .6 }); g.add(rbox(2.5, .13, 1.12, .06, 2), '#fff3df', { at: [0, .93, .12], rough: .5 });
  for (let k = 0; k < 9; k++) g.add(tube(v => [0, -(.1 + .07 * Math.sin(k * 2.2)) * v, 0], 2, .09, 8), '#fff3df', { at: [-1.12 + k * .28, .92, .62], rough: .5 }); for (let k = 0; k < 3; k++) g.add(k === 1 ? heart(.42, .25) : star(.2, .4, .58), k === 1 ? '#ff5f8f' : gold, { at: [(k - 1) * .74, .42, .6], rough: .2, glow: .1 });
  for (const q of [-1, 1]) { g.add(tube(t => [q * 1.12, .05 + t * 2.3, -.28], 1, .075, 10), '#fffaf4', { rough: .2 }); g.add(tube(t => { const a = t * TAU * 6; return [q * 1.12 + Math.cos(a) * .066, .1 + t * 2.2, -.28 + Math.sin(a) * .066]; }, 60, .024, 5), '#ff6f8f', { rough: .2 }); }
  const roof = grid(56, 6, (u, v) => { const x = (u - .5) * 2.9, a = v * 1.2, w = Math.abs(Math.sin(u * Math.PI * 7)); return [x, 2.56 - (1 - Math.cos(a)) * .85 - (v > .95 ? .09 + .1 * w : 0), -.55 + Math.sin(a) * 1.5]; }), stripe = x => (Math.floor((x / 2.9 + .5) * 7) % 2 ? '#fff7ec' : '#ff8fb8'); g.add(roof, stripe, { rough: .45 }); g.add(flip(roof), x => mix(stripe(x), '#d9708f', .25), { rough: .8 });
  // a bunch on each corner: what the stall sells, seen from far away
  const R = [[-1.32, 2.25, 0], [-1.05, 2.5, 5], [-1.5, 2.62, 1], [1.32, 2.25, 4], [1.05, 2.5, 6], [1.5, 2.62, 2]]; for (const [x, y, k] of R) { const c = KIND[k], at = [x, y, .12]; if (balloonShape(k) === 1) g.add(heart(.52, .32), c, { at, rough: .12, glow: .1 }); else if (balloonShape(k) === 2) g.add(extrude(starShape(.27, .6), .1, .08, 3, 3), c, { at, rough: .12, glow: .1 }); else g.add(sph(.24, .28, .24, 16, 11), c, { at, rough: .12, glow: .1 }); g.add(sph(.035, .06, .015, 6, 4), '#ffffff', { at: [x - .09, y + .1, .33], glow: .8 }); g.add(tube(t => [lerp(x, Math.sign(x) * 1.12, t), lerp(y - .26, 1.5, t), .05 - t * .3], 4, .011, 4), '#fff3e6'); }
  sq.add(g.mesh());
  const keeper = new Group(), b = new Geo(), ry = y => .43 - .05 * ((y - .5) / .5) ** 4; b.add(lathe([[0, 0], [.33, .0], [.42, .08], [.43, .5], [.41, .82], [.3, .95], [0, .97]], 26, 3), (x, y) => mix('#ffe1ea', '#fffaf4', clamp(y * 1.6)), { rough: .8, glow: .08 }); for (const q of [-1, 1]) b.add(sph(.1, .13, .1, 10, 8), '#fff3f0', { at: [q * .46, .36, .1], rot: [0, 0, -q * .7], rough: .7 });
  for (const q of [-1, 1]) b.add(sph(.15, .1, .07, 12, 8), '#ff7fae', { at: [q * .13, 1.0, .12], rot: [0, 0, q * .35], rough: .3 }); b.add(sph(.06, .06, .06, 10, 7), gold, { at: [0, 1.0, .16], rough: .2 });
  const F = face(b, (x, y) => Math.sqrt(Math.max(.01, ry(y) ** 2 - x * x)), { y: .62, dx: .15, s: 1, my: .13, cx: .27 }); keeper.add(b.mesh(), F.eyes, F.happy, F.smile, F.open); keeper.position.set(0, .78, -.18); keeper.scale.setScalar(.98); sq.add(keeper);
  sq.position.y = STEP * .7; step(root, 2.8, 2);
  return { type: 'shop', root, sq, keeper, F, r: 1.5, h: 2.9, joy: 0, ky: 0, kv: 0, s: 0, sv: 0 };
}

// ---- river and bridge ----------------------------------------------------------
export const RW = 2.45, ARCH = .72, BL = 3.7; // half width of the river, height and half length of the bridge
export const bend = z => z > -3 && z < 3.5 ? 0 : (z > 0 ? 1 - Math.cos((z - 3.5) * .3) : -(1 - Math.cos((z + 3) * .16))) * .9;
export const archY = dx => { const a = Math.abs(dx) / BL; return a >= 1 ? 0 : ARCH * Math.cos(a * Math.PI / 2) ** 2; };
export function makeRiver() {
  const root = new Group(), g = new Geo();
  const up = m => { let y = 0; for (let k = 1; k < m.n.length; k += 3) y += m.n[k]; return y < 0 ? flip(m) : m; };
  g.add(up(grid(10, 60, (u, v) => { const z = lerp(16, -46, v ** .9), x = (u - .5) * 2 * RW + bend(z); return [x, .025, z]; })), (x, y, z) => { const e = Math.abs(x - bend(z)) / RW; return mix(mix('#ff9fc2', '#ffc6da', .5 + .5 * Math.sin(z * .9 + x * 1.3)), '#ffeaf1', ss(.72, 1, e) * .8); }, { rough: .18, glow: .1 });
  for (const q of [-1, 1]) { g.add(grid(8, 90, (u, v) => { const z = lerp(16, -46, v), a = u * Math.PI, r = .2 + .045 * Math.sin(z * 5); return [bend(z) + q * (RW + .06) + Math.cos(a) * r, Math.sin(a) * r * .8, z]; }), '#fff4e4', { rough: .5 }); }
  const river = g.mesh(candy, false, true); river.frustumCulled = false; root.add(river);
  // wafer bridge: a thick arch under the road tiles and a low candy rail on both sides
  const b = new Geo(), sh = new Shape(), N = 26; sh.moveTo(-BL, -.12); for (let k = 0; k <= N; k++) { const x = lerp(-BL, BL, k / N); sh.lineTo(x, archY(x) - .1); } sh.lineTo(BL, -.12); for (let k = 0; k <= N; k++) { const x = lerp(2.3, -2.3, k / N); sh.lineTo(x, Math.max(-.1, .4 * Math.cos(x / 2.3 * Math.PI / 2) ** .8 - .06)); } sh.closePath();
  b.add(extrude(sh, 2.0, .03, 4, 1), (x, y, z) => mix('#e2a35a', '#f8d79c', clamp(.5 + .5 * Math.sin(x * 5) * 1.4)), { rough: .8 });
  const bm = b.mesh(), bridge = new Group(); bridge.add(bm); const r = new Geo();
  for (const q of [-1, 1]) { const P = t => { const x = lerp(-BL + .35, BL - .35, t); return [x, archY(x) + .34 + .06 * Math.sin(t * Math.PI), q * 1.12]; }; r.add(tube(P, 34, .065, 9), '#fffaf4', { rough: .2 }); r.add(tube(t => { const p = P(t), a = t * TAU * 13; return [p[0], p[1] + Math.cos(a) * .056, p[2] + Math.sin(a) * .056]; }, 200, .024, 5), '#ff7f9f', { rough: .2 });
    for (let k = 0; k < 7; k++) { const x = lerp(-BL + .35, BL - .35, k / 6), y = archY(x); r.add(tube(t => [x, y - .08 + t * .42, q * 1.12], 1, .05, 7), '#fff1dc', { rough: .5 }); r.add(lathe([[0, .22], [.08, .19], [.13, .04], [.11, 0]], 12, 2), KIND[[5, 1, 2, 4, 6, 0, 5][k]], { at: [x, y + .36 + .05 * Math.sin(k / 6 * Math.PI), q * 1.12], rough: .3, glow: .1 }); } }
  bridge.add(r.mesh()); root.add(bridge);
  // marshmallows and strawberries drift down the stream so that it visibly flows
  const mm = new Geo().add(rbox(.34, .2, .3, .09, 3), '#fffaf4', { rough: .8 }).build(), be = new Geo().add(lathe([[0, -.12], [.1, -.06], [.16, .05], [.1, .13], [0, .14]], 12, 2), '#ff4d6d', { rot: [1.2, 0, 0], rough: .2 }).build(), dash = new Geo().add(sph(.12, .012, .42, 10, 4), '#fff0f5', { glow: .15 }).build();
  const I = (geo, n) => { const m = new InstancedMesh(geo, candy, n); m.frustumCulled = false; m.receiveShadow = true; m.instanceMatrix.setUsage(DynamicDrawUsage); root.add(m); return m; }, S = seeded(77), fl = [I(mm, 7), I(be, 6), I(dash, 26)].map((m, t) => ({ m, a: Array.from({ length: m.count }, (_, i) => ({ z: lerp(12, -30, (i + S() * .7) / m.count), o: (S() - .5) * 2 * (t === 2 ? 2 : 1.75), r: S() * TAU, v: t === 2 ? 1.5 : 1, p: S() * TAU })) }));
  return { type: 'river', root, river, bridge, fl, x: 0, flow(dt, time) { for (const { m, a } of fl) { a.forEach((f, i) => { f.z += f.v * dt * 1.1; if (f.z > 13) f.z -= 44; const t = m === fl[2].m; O.position.set(bend(f.z) + f.o, t ? .035 : .05 + Math.sin(time * 2 + f.p) * .03, f.z); O.rotation.set(t ? 0 : Math.sin(time * 1.3 + f.p) * .15, t ? 0 : f.r + time * .2, 0); O.scale.setScalar(t ? .8 + .3 * Math.sin(f.p + time) : 1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; } } };
}
export const inRiver = (dx, z) => ss(RW + .35, RW - .15, Math.abs(dx - bend(z)));
