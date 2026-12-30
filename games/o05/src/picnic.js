// The meadow at the end of the day: evening sky, one big tree, a cloth for two
// pairs of hands, and flowers that stay for every bite somebody enjoyed.
import { Mesh, MeshBasicMaterial, PlaneGeometry, BufferAttribute, Color, InstancedMesh, Matrix4, Quaternion, Euler, Vector3, CircleGeometry, Group } from 'three';
import { Kit, V, ball, cyl, box, limb, puff, poly, clay, heart } from './geo.js';
import { PI, TAU, sin, cos, abs, min, max, mix, smooth, clamp } from './util.js';
import { PINK, SKY } from './critters.js';

export const PIC = 54; // world x of the meadow
const EDGE = 39; // where the shop floor ends
export const CLOTH = { w: 4.7, z0: 1.25, z1: 4.45 };
const quad = new PlaneGeometry(1, 1);

// Three rows of hills, softer the farther they are.
const HILLS = [];
[[-13, 1.0, 0xc3b8d8, 7], [-10, 0.2, 0xa9c9a4, 6.4], [-7, -0.8, 0x9ed08a, 5.6]].forEach(([z, y, h, r], row) => {
  for (let i = 0; i < 5; i++) HILLS.push({ row, h, r, ry: 4.1 + ((i * 7) % 3) * 0.7, x: PIC + (i - 2) * 6.6 + (z % 3) * 1.6, y: y - 2.2, z });
});
// A point on the face of the nearest hills, t = how far up.
export function onHill(row, x, t) {
  let best = null, by = -9;
  for (const q of HILLS) if (q.row === row) { const d = 1 - ((x - q.x) / q.r) ** 2, top = d > 0 ? q.y + q.ry * Math.sqrt(d) : -9; if (top > by) { by = top; best = q; } }
  const d = 1 - ((x - best.x) / best.r) ** 2, foot = row === 2 ? 0.5 : 1.6, y = mix(foot, by - 0.12, t), u = (y - best.y) / best.ry;
  return V(x, y, best.z + 1.4 * Math.sqrt(max(0, d - u * u)));
}

export function buildMeadow(scene) {
  // Sky: painted, never shaded.
  const g = new PlaneGeometry(64, 26, 1, 24), P = g.attributes.position, C = new Float32Array(P.count * 3), c = new Color();
  const stops = [[0, 0xffe3a8], [0.24, 0xffc49a], [0.45, 0xffa9b4], [0.72, 0xc9a6e0], [1, 0x8f9fe0]].map(([t, h]) => [t, new Color(h)]);
  for (let i = 0; i < P.count; i++) {
    const t = clamp((P.getY(i) + 9) / 20);
    let j = 0;
    while (j < stops.length - 2 && t > stops[j + 1][0]) j++;
    c.copy(stops[j][1]).lerp(stops[j + 1][1], smooth((t - stops[j][0]) / (stops[j + 1][0] - stops[j][0])));
    C.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new BufferAttribute(C, 3));
  const flat = (o) => new MeshBasicMaterial({ toneMapped: false, fog: false, ...o });
  const sky = new Mesh(g, flat({ vertexColors: true }));
  sky.position.set(PIC, 6, -16);
  scene.add(sky);
  const sun = new Group();
  [[3.1, 0xffd9a0, 0.35], [2.4, 0xffe2ac, 0.55], [1.75, 0xfff3cf, 1]].forEach(([r, h, o], i) => {
    const m = new Mesh(new CircleGeometry(r, 48), flat({ color: h, transparent: o < 1, opacity: o }));
    m.position.z = i * 0.05;
    sun.add(m);
  });
  sun.position.set(PIC + 5.6, 5.4, -15.5);
  scene.add(sun);

  const k = new Kit();
  // Clouds and hills.
  for (const [x, y, s] of [[-9, 11, 1.5], [1.5, 12.3, 1.15], [11, 10.4, 1.3]]) for (const [a, b, r] of [[-1, 0, 0.8], [0, 0.25, 1.1], [1.1, 0, 0.85], [0.3, -0.15, 1.2]]) k.add(ball(16), 0xffe6de, { p: [PIC + x + a * s, y + b * s, -14.5], s: [r * s, r * 0.62 * s, 0.4], rough: 1 });
  for (const q of HILLS) k.add(ball(26), q.h, { p: [q.x, q.y, q.z], s: [q.r, q.ry, 1.4], rough: 1 });
  scene.add(k.mesh({ ao: 0, cast: false, receive: false }));
  // Ground: one soft lawn with darker tufts.
  k.add(quad, 0x9ddb7d, { p: [PIC, 0, 0], r: [-PI / 2, 0, 0], s: [34, 15, 1], rough: 0.95, grain: 0.3 });
  for (let i = 0; i < 90; i++) {
    const x = ((i * 0.7548777) % 1 - 0.5) * 20, z = mix(-5, 6, (i * 0.5698403) % 1);
    if (abs(x) < CLOTH.w + 0.3 && z > 0.9 && z < 4.8) continue;
    for (let j = 0; j < 3; j++) k.add(limb([[0, 0, 0], [(j - 1) * 0.07, 0.16, 0], [(j - 1) * 0.17, 0.3 + (i % 3) * 0.06, 0.02]], [0.035, 0.03, 0.008], 4, 5), i % 2 ? 0x74c263 : 0x86cf6c, { p: [PIC + x, 0, z], rough: 0.8 });
  }
  // The tree on the left, with room to lean against.
  const tx = PIC - 7.4, tz = -2.6;
  k.add(limb([[0, 0, 0], [0.15, 1.6, 0], [-0.1, 3.4, 0.1], [0.1, 5.2, 0]], [0.95, 0.6, 0.5, 0.4], 14, 14), 0xb98560, { p: [tx, 0, tz], rough: 0.9, grain: 0.4 });
  k.add(limb([[0, 3.2, 0], [1.2, 4.3, 0.3], [2.5, 4.9, 0.5]], [0.34, 0.26, 0.16], 8, 10), 0xb98560, { p: [tx, 0, tz], rough: 0.9, grain: 0.4 });
  for (const [x, y, z, r, h] of [[-1.9, 6.0, 0, 1.9, 0x79c365], [0.3, 7.4, -0.4, 2.3, 0x86cf6c], [2.4, 6.2, 0.2, 1.8, 0x91d873], [0.3, 5.7, 1.2, 1.6, 0x9ade7a], [-1.0, 7.9, 0.4, 1.5, 0x91d873], [2.0, 7.6, -0.2, 1.5, 0x79c365]]) k.add(ball(22), h, { p: [tx + x, y, tz + z], s: [r, r * 0.86, r * 0.9], rough: 0.95, grain: 0.45 });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 2.6 * ((i * 0.618) % 1), y = 6.5 + sin(a) * r * 0.62; k.add(ball(8), i % 2 ? 0xffb7cd : 0xffffff, { p: [tx + 0.3 + cos(a) * r, y, tz + 1.95 - r * 0.32], s: [0.14, 0.14, 0.09], rough: 0.7 }); }
  // A log to sit on, for the second row.
  k.add(cyl(0.34, 0.36, 8.6, 18), 0xc79468, { p: [PIC - 0.4, 0.32, -1.75], r: [0, 0, PI / 2], rough: 0.9, grain: 0.4 });
  for (const s of [-1, 1]) for (const [r, h, d] of [[0.34, 0xf3d3a4, 0], [0.22, 0xe5bb85, 0.012], [0.12, 0xf3d3a4, 0.024]]) k.add(cyl(r, r, 0.05, 18), h, { p: [PIC - 0.4 + s * (4.3 + d), 0.32, -1.75], r: [0, 0, PI / 2], rough: 0.8 });
  // A string of flags from the tree to a post: pink half, sky half.
  k.add(cyl(0.1, 0.12, 6.2, 12), 0xf3c795, { p: [PIC + 7.6, 3.1, -2.2], rough: 0.7 });
  k.add(ball(14), 0xffcf4f, { p: [PIC + 7.6, 6.3, -2.2], s: 0.2, rough: 0.3 });
  const fy = (u) => 6.1 - sin(u * PI) * 1.1, fxp = (u) => mix(PIC - 4.8, PIC + 7.5, u);
  const line = [];
  for (let i = 0; i <= 10; i++) line.push([fxp(i / 10), fy(i / 10), -2.2]);
  k.add(limb(line, [0.025, 0.025], 40, 5), 0xfff6ea, { rough: 0.8 });
  for (let i = 0; i < 15; i++) {
    const u = (i + 0.5) / 15, col = i % 2 ? 0xfffaf0 : i < 7.5 ? PINK : SKY;
    k.add(puff(poly([[-0.3, 0], [0.3, 0], [0, -0.62]], 0.06), 0.05, 0.02, 1, 2), col, { p: [fxp(u), fy(u) - 0.02, -2.18], r: [0, 0, -cos(u * PI) * 0.28], rough: 0.8 });
  }
  // The back door of the shop: a post and a sill, and you step out into the evening.
  k.add(box(0.5, 11, 0.5, 0.1, 2), 0xf0b67c, { p: [EDGE, 5.5, -1.2], rough: 0.6 });
  k.add(box(0.7, 0.1, 7.4, 0.04, 1), 0xffe6bd, { p: [EDGE, 0.03, 2.2], rough: 0.8 });
  scene.add(k.mesh({ ao: 0, cast: true }));
  return { sun };
}

/* ---------- the cloth: folded like an accordion, one corner for each of you ---------- */
export class Cloth {
  constructor() {
    this.g = new Group();
    this.g.position.set(PIC, 0.05, 0);
    const nx = 12, nz = 8, { w, z0, z1 } = CLOTH;
    this.half = [-1, 1].map((s) => {
      const k = new Kit(), a = s < 0 ? [0xff8fb2, 0xffbdd1, 0xfff3f4] : [0x6dbdf5, 0xb4defb, 0xf2f9ff];
      const cw = w / nx, ch = (z1 - z0) / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) k.add(quad, a[(i & 1) + (j & 1)], { p: [s * (i + 0.5) * cw, 0, z0 + (j + 0.5) * ch], r: [-PI / 2, 0, 0], s: [cw, ch, 1], rough: 0.95, grain: 0.22 });
      const m = k.mesh({ ao: 0, cast: false });
      m.frustumCulled = false;
      this.g.add(m);
      m.base = m.geometry.attributes.position.array.slice();
      m.side = s;
      return m;
    });
    this.k = [-1, -1];
    this.set(0, 0.14);
    this.set(1, 0.14);
    // Hearts sewn on the outer corners: here is where to pull.
    this.tabs = [-1, 1].map((s) => {
      const m = new Kit().add(puff(heart(0.3), 0.14, 0.06, 3, 8), s < 0 ? PINK : SKY, { r: [-0.9, 0, 0], rough: 0.5 }).mesh({ ao: 0 });
      this.g.add(m);
      return m;
    });
  }
  // k: how far this half is spread, 0..1
  set(i, k) {
    if (abs(k - this.k[i]) < 0.002) return;
    this.k[i] = k;
    const m = this.half[i], p = m.geometry.attributes.position, A = p.array, b = m.base, n = m.geometry.attributes.normal, N = n.array, up = (1 - k) * 0.34;
    for (let v = 0; v < A.length; v += 3) {
      const u = abs(b[v]) / CLOTH.w, f = u * 6 * PI;
      A[v] = b[v] * k;
      A[v + 1] = (0.5 - 0.5 * cos(f)) * up;
      const sl = clamp((sin(f) * up * 6 * PI * 0.5) / (CLOTH.w * max(0.12, k)), -1.6, 1.6), l = Math.hypot(sl, 1);
      N[v] = (-sl * m.side) / l; N[v + 1] = 1 / l; N[v + 2] = 0;
    }
    p.needsUpdate = n.needsUpdate = true;
  }
  corner(i, out) { return out.set(PIC + (i ? 1 : -1) * (CLOTH.w * this.k[i] + 0.15), 0.3 + (1 - this.k[i]) * 0.2, 3.7); }
}

/* ---------- flowers: one for every bite, and they stay ---------- */
export class Flowers {
  constructor(scene, cap = 150) {
    this.n = 0;
    this.cap = cap;
    this.grow = new Float32Array(cap);
    const make = (h, mid) => {
      const k = new Kit();
      k.add(limb([[0, 0, 0], [0.03, 0.3, 0], [0, 0.6, 0]], [0.03, 0.025, 0.025], 6, 6), 0x5fb553, { rough: 0.7 });
      k.add(ball(8), 0x74c263, { p: [0.13, 0.2, 0], r: [0, 0, 0.6], s: [0.15, 0.035, 0.07], rough: 0.7 });
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; k.add(ball(9), h, { p: [cos(a) * 0.15, 0.64 + sin(a) * 0.15, 0.02], r: [0, 0, a], s: [0.13, 0.085, 0.04], rough: 0.6 }); }
      k.add(ball(10), mid, { p: [0, 0.64, 0.05], s: [0.09, 0.09, 0.05], rough: 0.6 });
      return k.build({ ao: 0.2 });
    };
    this.im = [[0xff8fb2, 0xffe26b], [0xffffff, 0xffc23f], [0x7cc6f8, 0xfff0b0]].map(([a, b]) => { const m = new InstancedMesh(make(a, b), clay, cap / 3); m.count = 0; m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; });
    this.m = new Matrix4(); this.q = new Quaternion(); this.e = new Euler(); this.v = new Vector3(); this.s = new Vector3();
  }
  // The first ones grow beside the cloth; then they climb the hills, where nobody's head is in the way.
  spot(i) {
    const u = (i * 0.618034 + 0.13) % 1, w = (i * 0.754877 + 0.4) % 1;
    if (i % 4 === 0) return V(PIC + (i % 8 ? -1 : 1) * mix(5.4, 7.6, u), 0, mix(-0.9, -4.2, w));
    if (i % 4 === 1 && i < 30) return V(PIC + mix(-5.2, 6.6, u), 0, mix(-2.6, -4.8, w));
    return onHill(i % 5 === 4 ? 1 : 2, PIC + mix(-6.4, 8.4, u), mix(0.1, 0.92, w));
  }
  add(quiet) {
    if (this.n >= this.cap) {
      // The meadow is full: one that is already there jumps up again.
      const i = (this.again = ((this.again || 0) + 37) % this.cap);
      this.grow[i] = 0.35;
      return this.spot(i);
    }
    const i = this.n++;
    this.grow[i] = quiet ? 1 : 0.001;
    this.put(i);
    this.im.forEach((m, j) => (m.count = Math.ceil((this.n - j) / 3)));
    return this.spot(i);
  }
  put(i) {
    const p = this.spot(i), g = this.grow[i], k = (g < 1 ? 1 + sin(g * PI) * 0.35 : 1) * smooth(g) * (0.95 + ((i * 7) % 5) * 0.09) * (p.z < -5 ? 1.45 : 1.15);
    this.m.compose(p, this.q.setFromEuler(this.e.set(-0.12, sin(i * 9) * 0.35, sin(i * 5) * 0.12)), this.s.set(k, k, k));
    this.im[i % 3].setMatrixAt(Math.floor(i / 3), this.m);
    this.im[i % 3].instanceMatrix.needsUpdate = true;
  }
  step(dt) {
    for (let i = 0; i < this.n; i++) if (this.grow[i] < 1) { this.grow[i] = min(1, this.grow[i] + dt * 1.6); this.put(i); }
  }
}
