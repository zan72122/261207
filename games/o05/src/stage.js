// The shop, the checkout, the stretchy basket, the doors and the party ball.
import { Group, Mesh, TubeGeometry, CatmullRomCurve3, Vector3, PlaneGeometry, Shape, MeshBasicMaterial, CylinderGeometry, DoubleSide } from 'three';
import { Kit, V, ball, dome, torus, cyl, box, turned, limb, puff, poly, heart, star, clay, makeClay } from './geo.js';
import { PI, TAU, sin, cos, min, max, clamp, abs, mix, smooth, Spring, AREA } from './util.js';
import { GLYPHS } from './glyphs.js';
import { mitten, PINK, SKY } from './critters.js';

export const REG = 24; // world x of the checkout
export const SHELF_Y = [2.72, 4.74], TOP_Y = 6.76, LANE = 2.9;
export const SLOTS = [];
for (const row of [1, 0]) for (let i = 0; i < 5; i++) SLOTS.push({ x: (i - 2) * 2.32, y: SHELF_Y[row], z: 0.62, row });
// Five cupboards under the shelf: whatever is not on the shelf today is in here.
export const CUPS = [];
for (let i = 0; i < 5; i++) CUPS.push({ x: (i - 2) * 2.32, y: 0.4, z: 0.3, cup: i });
const WOOD = 0xf0b67c, WOOD2 = 0xdd9a5e, CREAM = 0xfff3df, MINT = 0x9be4cf, ROSE = 0xff9dbd;

const quad = new PlaneGeometry(1, 1);
const flat = (k, x, y, z, w, h, c, o = {}) => k.add(quad, c, { p: [x, y, z], s: [w, h, 1], rough: 0.9, ...o });

export function buildShop(scene) {
  // Four merged pieces: room (never casts a shadow), shop, checkout, awnings.
  // Whatever the camera is not looking at is culled as a whole.
  const room = new Kit();
  let k = room;
  const put = (kit, o) => {
    const m = kit.mesh({ ao: 0, ...o });
    scene.add(m);
    return m;
  };
  // Floor tiles over the whole street from shop to checkout.
  for (let i = -8; i < 26; i++) for (let j = 0; j < 7; j++) {
    const odd = (i + j) & 1;
    const fx = i * 1.5 + 0.75, sky = AREA && ((fx > 0 && fx < 12) || fx > REG);
    k.add(quad, odd ? (sky ? 0xcfe8fa : 0xffd9de) : 0xfff4e6, { p: [i * 1.5 + 0.75, 0, j * 1.5 - 0.7], r: [-PI / 2, 0, 0], s: [1.5, 1.5, 1], rough: 0.33 });
  }
  for (let i = -8; i <= 26; i++) k.add(box(0.035, 0.012, 10.5, 0.005, 1), 0xf3c4c4, { p: [i * 1.5, 0, 3.8], rough: 0.6 });
  // Wallpaper: candy stripes at the shop, mint at the checkout.
  for (let i = 0; i < 52; i++) {
    const x = -12.5 + i, mint = x > 13;
    flat(k, x, 5, -1.45, 1, 11, mint ? (i & 1 ? 0xc6f0e2 : 0xd8f7ec) : AREA && x > 0 ? (i & 1 ? 0xb9dffb : 0xd0ebff) : i & 1 ? 0xffdfe6 : 0xffebee);
  }
  k.add(box(52, 1.5, 0.12, 0.04, 1), 0xfff8f0, { p: [13, 0.75, -1.4], rough: 0.5 });
  k.add(box(52, 0.14, 0.2, 0.05, 2), 0xffffff, { p: [13, 1.52, -1.36], rough: 0.4 });

  put(room, { cast: false });
  k = new Kit();

  /* ----- shelves ----- */
  const W = 12.3;
  k.add(box(W, 2.5, 0.1, 0.03, 1), 0xffe6bd, { p: [0, 1.3, -1.1], rough: 0.8 });
  k.add(box(W, 0.4, 2.3, 0.06, 2), WOOD, { p: [0, 0.2, -0.1], rough: 0.6 });
  k.add(box(W, 0.26, 2.42, 0.05, 1), WOOD2, { p: [0, 0.13, -0.06], rough: 0.6 });
  k.add(box(W, 0.3, 0.3, 0.06, 2), WOOD, { p: [0, 2.42, 0.94], rough: 0.6 });
  for (let i = 0; i < 6; i++) k.add(box(0.26, 2.3, 2.2, 0.06, 2), WOOD, { p: [(i - 2.5) * 2.32, 1.3, -0.04], rough: 0.6 });
  k.add(box(W, 4.4, 0.16, 0.05, 1), 0xffe9c9, { p: [0, 4.7, -1.12], rough: 0.8 });
  for (let i = 0; i < 25; i++) k.add(box(0.045, 4.1, 0.05, 0.02, 1), 0xf7d6a8, { p: [-5.9 + i * 0.49, 4.7, -1.03], rough: 0.8 });
  for (const y of [SHELF_Y[0], SHELF_Y[1], TOP_Y]) {
    k.add(box(W + 0.16, 0.2, 2.5, 0.08, 2), WOOD, { p: [0, y - 0.1, 0.02], rough: 0.5 });
    // Scalloped lace edge with little price hearts.
    for (let i = 0; i < 27; i++) k.add(ball(10), 0xffffff, { p: [-6.03 + i * 0.4638, y - 0.2, 1.27], s: [0.235, 0.17, 0.045], rough: 0.5 });
    for (const s of [-1, 1]) k.add(box(W / 2 + 0.1, 0.12, 0.1, 0.05, 2), AREA && s > 0 ? 0x6dbdf5 : 0xff8fb2, { p: [s * (W / 4 + 0.05), y - 0.07, 1.28], rough: 0.35 });
  }
  for (const s of [-1, 1]) {
    k.add(box(0.3, 7, 2.46, 0.1, 2), WOOD, { p: [s * 6.2, 3.5, 0], rough: 0.55 });
    k.add(ball(20), 0xffcf4f, { p: [s * 6.2, 7.14, 1.0], s: 0.24, rough: 0.2 });
  }
  // Ten little cushions on top, waiting for ten friends.
  for (let i = 0; i < 10; i++) {
    const n = floor2(i / 2), x = (i % 2 ? 1 : -1) * (1.72 + n * 1.02), z = 0.5 + (n % 2) * 0.15;
    k.add(ball(20), [0xffb3cb, 0xbfe3ff, 0xffe59a, 0xc8f0b8, 0xdcc8ff][n], { p: [x, TOP_Y + 0.05, z], s: [0.44, 0.075, 0.4], rough: 0.85, grain: 0.15 });
  }
  /* ----- awning: a row of striped scallops across the top ----- */
  // Awnings cast nothing: a hard shadow would grey the whole wall.
  let aw = new Kit();
  awning(aw, 0, 9.36, 2.1, 17, 0.98, [0xff86ab, 0xfffaf4], AREA && 0x6fc0f3);
  // Side corners for wide windows: plants, balloons.
  for (const s of [-1, 1]) plant(k, s * 7.7, 0, 1.2, 1.25);
  lamp(k, -8.2, 6.8, 0.6, 0xffd66b);
  windowBay(k, -9.6, 4.4);

  put(aw, { cast: false });
  put(k);
  k = new Kit();
  aw = new Kit();

  /* ----- street between ----- */
  windowBay(k, 11.6, 4.5);
  for (const x of [9.2, 14.2]) plant(k, x, 0, 0.6, 1.1);

  /* ----- checkout ----- */
  const X = REG;
  k.add(box(14.6, 2.02, 2.9, 0.12, 2), 0xfff6ea, { p: [X, 1.01, 2.35], rough: 0.5 });
  k.add(box(14.7, 0.24, 3.0, 0.06, 1), 0xff9dbd, { p: [X, 0.12, 2.37], rough: 0.5 });
  for (let i = 0; i < 15; i++) {
    k.add(box(0.52, 1.36, 0.06, 0.05, 2), i & 1 ? 0xffb9cf : 0x9fe0f0, { p: [X - 6.72 + i * 0.96, 1.02, 3.8], rough: 0.5 });
    k.add(ball(14), 0xffffff, { p: [X - 6.72 + i * 0.96, 1.72, 3.82], s: [0.5, 0.2, 0.05], rough: 0.5 });
  }
  for (const z of [0.98, 3.74]) k.add(box(14.7, 0.26, 0.2, 0.09, 2), 0xff7fa6, { p: [X, 2.1, z], rough: 0.3 });
  k.add(box(14.6, 0.08, 2.6, 0.03, 1), 0x4c5f86, { p: [X, 2.03, 2.36], rough: 0.65 });
  awning(aw, X, 9.36, 2.1, 17, 0.98, AREA ? [0xff86ab, 0xfffaf4] : [0x6fd0ea, 0xfffaf4], AREA && 0x6fc0f3);
  // A stool so the puppy can see over the bags.
  k.add(cyl(0.72, 0.66, 0.2, 28), 0xff9dbd, { p: [X - 2.9, 0.72, 5.0], rough: 0.4 });
  for (const a of [0.8, 2.4, 3.9, 5.5]) k.add(cyl(0.07, 0.07, 0.7, 8), WOOD, { p: [X - 2.9 + sin(a) * 0.5, 0.33, 5.0 + cos(a) * 0.5] });
  // Shelf of presents behind the shopkeeper.
  for (const s of [-1, 1]) {
    for (const y of [3.3, 5.35]) {
      k.add(box(4.2, 0.2, 1.1, 0.08, 2), WOOD, { p: [X + s * 4.7, y, -0.9], rough: 0.5 });
      for (let i = 0; i < 3; i++) gift(k, X + s * 4.7 + (i - 1) * 1.28, y + 0.1, -0.85, 0.86 + ((i * 7 + y) % 3) * 0.1, i + (s > 0 ? 3 : 0) + (y > 4 ? 2 : 0));
    }
  }
  windowBay(k, X, 5.3, 1.05);
  for (const s of [-1, 1]) plant(k, X + s * 8.1, 0, 1.2, 1.25);
  put(k);
  put(aw, { cast: false });

  const ridge = new Kit();
  for (let i = 0; i < 38; i++) ridge.add(box(0.05, 0.03, 2.5, 0.012, 1), 0x6d83ad, { p: [-7.4 + i * 0.4, 2.075, 2.36], rough: 0.5 });
  const belt = ridge.mesh({ ao: 0, cast: false });
  belt.position.x = X;
  scene.add(belt);
  return { belt };
}

function awning(k, x, y, z, n, w, cols, right) {
  const h = (n - 1) / 2;
  for (let i = 0; i < n; i++) {
    // With two sides the stripes are mirrored, and the middle one belongs to nobody.
    const c = right ? (abs(i - h) & 1 ? (i > h ? right : cols[0]) : cols[1]) : cols[i & 1], px = x + (i - (n - 1) / 2) * w;
    k.add(box(w, 0.1, 1.9, 0.04, 1), c, { p: [px, y + 0.02, z - 0.72], r: [0.42, 0, 0], rough: 0.7 });
    k.add(puff(poly([[-w / 2, 0.3], [-w / 2, -0.1], [-w * 0.3, -0.34], [w * 0.3, -0.34], [w / 2, -0.1], [w / 2, 0.3]], 0.3), 0.08, 0.03, 1, 3), c, { p: [px, y - 0.45, z + 0.14], rough: 0.7 });
  }
}
function plant(k, x, y, z, s) {
  k.add(turned(Object.assign([[0, 0], [0.42, 0], [0.55, 0.75], [0.6, 0.78], [0.6, 0.95], [0.5, 0.95], [0.46, 0.8], [0, 0.8]], { smooth: false }), 24), 0xff9d7a, { p: [x, y, z], s, rough: 0.6 });
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4, r = 0.25 + (i % 4) * 0.13, h = 1.5 + (i % 5) * 0.3;
    k.add(limb([[0, 0.8, 0], [sin(a) * r * 0.6, h * 0.75, cos(a) * r * 0.6], [sin(a) * r * 2.1, h, cos(a) * r * 2.1]], [0.06, 0.17, 0.03], 8, 8), i % 2 ? 0x63c06a : 0x7fd47a, { p: [x, y, z], s, rough: 0.55 });
  }
}
function lamp(k, x, y, z, c) {
  k.add(cyl(0.025, 0.025, 3, 8), 0x8a6f7a, { p: [x, y + 2, z] });
  k.add(turned(Object.assign([[0.6, -0.35], [0.55, 0], [0.2, 0.42], [0.08, 0.5], [0, 0.5]], {}), 24), c, { p: [x, y, z], rough: 0.4 });
}
function windowBay(k, x, y, s = 1) {
  const z = -1.38;
  k.add(cyl(1.75 * s, 1.75 * s, 0.1, 44), 0xbfe9ff, { p: [x, y, z], r: [PI / 2, 0, 0], rough: 0.6, tint: (c, a, b, d) => c.lerp(c.clone().set(0xffffff), clamp(d * 0.35 + 0.25)) });
  for (const [cx, cy, r] of [[-0.8, 0.35, 0.3], [-0.5, 0.5, 0.36], [-0.15, 0.35, 0.28], [0.5, -0.1, 0.24], [0.78, 0.02, 0.3], [1.05, -0.1, 0.22]]) k.add(ball(14), 0xffffff, { p: [x + cx * s, y + cy * s, z + 0.06], s: [r * s, r * 0.8 * s, 0.05], rough: 0.9 });
  for (const [cx, r] of [[-0.9, 0.75], [0.1, 0.62], [0.95, 0.8]]) k.add(ball(16), 0xa8e08c, { p: [x + cx * s, y - 1.45 * s, z + 0.03], s: [r * s, 0.6 * s, 0.05], rough: 0.9 });
  k.add(torus(1.78 * s, 0.15, 10, 48), 0xfffaf4, { p: [x, y, z + 0.08], rough: 0.4 });
  k.add(box(0.12, 3.4 * s, 0.1, 0.04, 1), 0xfffaf4, { p: [x, y, z + 0.1], rough: 0.4 });
  k.add(box(3.4 * s, 0.12, 0.1, 0.04, 1), 0xfffaf4, { p: [x, y, z + 0.1], rough: 0.4 });
}
export function gift(k, x, y, z, s, i) {
  const c = [0xff8fb2, 0x8fd3ff, 0xffd66b, 0xb9e986, 0xc9a9ff][i % 5], r = [0xffffff, 0xff6f9c, 0xffffff, 0xffe26b, 0xffffff][i % 5];
  k.add(box(s, s * 0.84, s * 0.9, 0.06, 2), c, { p: [x, y + s * 0.42, z], rough: 0.5 });
  k.add(box(s * 0.2, s * 0.86, s * 0.92, 0.03, 1), r, { p: [x, y + s * 0.42, z], rough: 0.35 });
  k.add(box(s * 1.01, s * 0.18, s * 0.92, 0.03, 1), r, { p: [x, y + s * 0.42, z], rough: 0.35 });
  for (const q of [-1, 1]) k.add(torus(0.13 * s, 0.045 * s, 8, 16), r, { p: [x + q * 0.14 * s, y + s * 0.95, z], r: [0, 0, q * 0.5], s: [1.2, 0.85, 1.4], rough: 0.35 });
}

/* ---------- cloth blinds of the cupboards: lift one and hold it ---------- */
export class Blind {
  constructor(i) {
    const cols = AREA ? [[0xff9dbd, 0xffc9da], [0xffb0c9, 0xffdbe6], [0xffe08e, 0xfff2cc], [0x9fd4fa, 0xd3ecfd], [0x7fc6f8, 0xc2e5fd]][i] : [[ROSE, 0xffc9da], [0xffd98a, 0xfff0c8], [MINT, 0xd0f5ea], [0xa9d6ff, 0xd9edff], [0xd3bcff, 0xeadfff]][i];
    this.g = new Group();
    this.g.position.set(CUPS[i].x, 2.3, 1.0);
    const k = new Kit(), n = 9, w = 2.04;
    for (let j = 0; j < n; j++) k.add(ball(12), cols[j & 1], { p: [(j - (n - 1) / 2) * (w / n), -0.5, 0], s: [w / n * 0.62, 0.62, 0.055], rough: 0.9, grain: 0.2 });
    this.cloth = k.mesh({ ao: 0.1 });
    const r = new Kit().add(cyl(0.12, 0.12, w, 16), cols[0], { r: [0, 0, PI / 2], rough: 0.9, grain: 0.2 });
    for (const s of [-1, 1]) r.add(ball(12), 0xffffff, { p: [s * w * 0.5, 0, 0], s: 0.13, rough: 0.5 });
    this.roll = r.mesh({ ao: 0 });
    const t = new Kit().add(puff(heart(0.25), 0.13, 0.055, 3, 8), 0xffffff, { p: [0, -0.3, 0.1], rough: 0.4 }).add(cyl(0.022, 0.022, 0.2, 6), 0xffffff, { p: [0, -0.06, 0.1] });
    this.tab = t.mesh({ ao: 0 });
    this.g.add(this.cloth, this.roll, this.tab);
    this.open = new Spring(0, 120, 15);
    this.stay = 0;
    this.set(0);
  }
  set(o) {
    const L = 1.78 * (1 - o * 0.9), y = -L;
    this.cloth.scale.y = L;
    this.roll.position.y = y;
    this.roll.scale.set(1, 1 + o * 0.75, 1 + o * 0.75);
    this.tab.position.y = y + 0.42 * (1 - o);
    this.tab.position.z = o * 0.12;
  }
}
/* ---------- a wish: a picture on a little cloud ---------- */
export function wishCloud(side) {
  const k = new Kit(), c = 0xfffcf6;
  for (const [x, y, r] of [[-0.34, 0.02, 0.36], [0.34, 0.02, 0.36], [0, 0.18, 0.46], [0, -0.16, 0.44], [-0.24, 0.24, 0.32], [0.24, 0.24, 0.32]]) k.add(ball(16), c, { p: [x, y, 0], s: [r, r, 0.1], rough: 0.9 });
  k.add(ball(10), c, { p: [0.05, 0.7, -0.04], s: [0.12, 0.1, 0.07], rough: 0.9 });
  k.add(torus(0.6, 0.045, 8, 40), side < 0 ? PINK : SKY, { p: [0, 0.03, -0.06], s: [1.16, 0.98, 1], rough: 0.5 });
  return k.mesh({ ao: 0, cast: false });
}

/* ---------- basket ---------- */
export const BK = { hw: 1.72, hd: 1.06, y0: 0.5, rim: 1.78 };
export class Basket {
  constructor() {
    this.g = new Group();
    const k = new Kit(), { hw, hd, y0, rim } = BK, R = 0.36;
    const ring = (y, g, r, c, o) => {
      const p = [], w = hw + g, d = hd + g;
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) for (let i = 0; i <= 4; i++) {
        const a0 = { '11': 0, '1-1': -PI / 2, '-1-1': PI, '-11': PI / 2 }[`${sx}${sz}`];
        const a = a0 + (sx * sz > 0 ? 1 - i / 4 : 1 - i / 4) * (PI / 2);
        p.push(V(sx * (w - R) + cos(a) * R, y, sz * (d - R) + sin(a) * R));
      }
      k.add(new TubeGeometry(new CatmullRomCurve3(p, true, 'centripetal'), 96, r, 8, true), c, o);
    };
    ring(rim, 0.1, 0.105, 0xff6f9f, { rough: 0.28 });
    ring(rim - 0.17, 0.08, 0.05, 0xffffff, { rough: 0.3 });
    ring((y0 + rim) / 2 - 0.05, 0.05, 0.05, 0xffa3c2, { rough: 0.32 });
    ring(y0 + 0.02, 0.0, 0.09, 0xff6f9f, { rough: 0.3 });
    k.add(box(hw * 2, 0.1, hd * 2, 0.05, 1), 0xffc6d8, { p: [0, y0 - 0.05, 0], rough: 0.5 });
    const slat = (x, z) => k.add(limb([[x, y0, z], [x * 1.02, (y0 + rim) / 2, z * 1.025], [x * 1.045, rim, z * 1.06]], [0.052, 0.045, 0.052], 6, 7), 0xffa3c2, { rough: 0.32 });
    const n = 12;
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) slat(mix(-hw + 0.12, hw - 0.12, i / n), s * (hd - 0.01));
    for (let i = 1; i < 7; i++) for (const s of [-1, 1]) slat(s * (hw - 0.01), mix(-hd, hd, i / 7));
    // One big grip for each pair of hands.
    for (const s of [-1, 1]) {
      k.add(limb([[s * (hw + 0.06), rim, 0.62], [s * (hw + 0.42), rim + 0.12, 0.44], [s * (hw + 0.55), rim + 0.16, 0], [s * (hw + 0.42), rim + 0.12, -0.44], [s * (hw + 0.06), rim, -0.62]], [0.12, 0.15, 0.17, 0.15, 0.12], 20, 12), s < 0 ? PINK : SKY, { rough: 0.35 });
      k.add(puff(heart(0.13), 0.08, 0.03, 3, 6), 0xffffff, { p: [s * (hw + 0.55), rim + 0.17, 0.16], rough: 0.4 });
    }
    // The bow stays the same size while the basket stretches behind it.
    const bow = new Kit();
    for (const s of [-1, 1]) bow.add(puff(poly([[0, 0], [0.42 * s, 0.24], [0.42 * s, -0.24]], 0.09), 0.16, 0.07, 3, 5), 0xffffff, { p: [0, rim - 0.12, hd + 0.2], rough: 0.4 });
    bow.add(ball(14), 0xff5f93, { p: [0, rim - 0.12, hd + 0.28], s: [0.12, 0.13, 0.1], rough: 0.3 });
    this.g.add(bow.mesh({ ao: 0 }));
    this.m = k.mesh({ ao: 0.1 });
    this.base = this.m.geometry.attributes.position.array.slice();
    this.g.add(this.m);
    this.wheels = [];
    const wk = new Kit();
    wk.add(cyl(0.25, 0.25, 0.16, 24), 0x7a6fb0, { r: [PI / 2, 0, 0], rough: 0.5 });
    wk.add(cyl(0.14, 0.14, 0.18, 18), 0xffffff, { r: [PI / 2, 0, 0], rough: 0.3 });
    for (let i = 0; i < 4; i++) wk.add(box(0.05, 0.2, 0.19, 0.02, 1), 0xffd23f, { r: [0, 0, (i * PI) / 4], rough: 0.3 });
    const wg = wk.build({ ao: 0 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const w = new Mesh(wg, clay);
      w.castShadow = true;
      w.position.set(sx * 1.2, 0.25, sz * 0.92);
      w.sx = sx;
      this.wheels.push(w);
      this.g.add(w);
    }
    this.d = -1;
    this.setStretch(0);
  }
  setStretch(d) {
    if (abs(d - this.d) < 0.002) return;
    this.d = d;
    const a = this.m.geometry.attributes.position, b = this.base, A = a.array, w = BK.hw - 0.3;
    for (let i = 0; i < A.length; i += 3) A[i] = b[i] + d * clamp(b[i] / w, -1, 1);
    a.needsUpdate = true;
    this.m.geometry.boundingSphere.radius = 3.4 + d;
    for (const q of this.wheels) q.position.x = q.sx * (1.2 + d);
  }
}

/* ---------- paper bag at the checkout ---------- */
export function paperBag(col) {
  const k = new Kit(), w = 1.05, d = 0.62, h = 2.0;
  const kraft = { rough: 0.85, grain: 0.18 };
  const side = (W, r, x, z) => {
    const n = 9, s = new Shape();
    s.moveTo(-W, 0);
    s.lineTo(W, 0);
    for (let i = 0; i <= n * 2; i++) s.lineTo(W - (i / (n * 2)) * W * 2, h + (i & 1 ? 0.12 : 0));
    s.closePath();
    k.add(puff(s, 0.06, 0.015, 1, 1), 0xf7cf9b, { p: [x, 0, z], r: [0, r, 0], ...kraft });
  };
  side(w, 0, 0, d);
  side(w, 0, 0, -d);
  side(d, PI / 2, w, 0);
  side(d, PI / 2, -w, 0);
  k.add(box(w * 2, 0.06, d * 2, 0.02, 1), 0xe8b87f, { p: [0, 0.04, 0] });
  k.add(puff(heart(0.42), 0.12, 0.05, 3, 10), col, { p: [0, 1.12, d + 0.06], rough: 0.4 });
  k.add(box(w * 1.98, 0.14, 0.05, 0.02, 1), col, { p: [0, 0.42, d + 0.02], rough: 0.5 });
  return k.mesh({ ao: 0.25 });
}

/* ---------- cash register with a row of lamps ---------- */
export function cashier() {
  const k = new Kit();
  k.add(box(2.5, 0.85, 1.5, 0.14, 3), 0xff9dbd, { p: [0, 0.43, 0], rough: 0.35 });
  k.add(puff(poly([[-0.7, 0], [0.75, 0], [0.75, 0.35], [-0.45, 1.0], [-0.7, 1.0]], 0.12), 2.3, 0.07, 3, 4), 0xffb5cd, { p: [0, 0.82, 0], r: [0, -PI / 2, 0], rough: 0.35 });
  const cols = [0xffe26b, 0x8fdcff, 0xb9e986, 0xffffff];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) k.add(ball(12), cols[(r + c) % 4], { p: [-0.8 + c * 0.4, 1.28 + r * 0.19, 0.42 - r * 0.32], s: [0.135, 0.09, 0.12], r: [0.5, 0, 0], rough: 0.25 });
  k.add(box(2.1, 0.8, 0.22, 0.1, 3), 0x4c5f86, { p: [0, 2.25, -0.3], rough: 0.25 });
  k.add(box(0.3, 0.5, 0.2, 0.05, 1), 0xffb5cd, { p: [0, 1.8, -0.3] });
  const g = new Group();
  g.add(k.mesh({ ao: 0.15 }));
  const drawer = new Kit().add(box(2.2, 0.5, 1.3, 0.1, 2), 0xffd9e5, { rough: 0.4 }).add(ball(14), 0xffd23f, { p: [0, 0, 0.68], s: [0.18, 0.12, 0.1], rough: 0.2 }).mesh({ ao: 0 });
  drawer.position.set(0, 0.4, 0.14);
  g.add(drawer);
  const lamps = [];
  const mat = [0, 1].map((on) => new MeshBasicMaterial({ color: on ? 0xffe35c : 0x2f3e60 }));
  const hg = puff(heart(0.13), 0.05, 0.02, 2, 6);
  for (let i = 0; i < 10; i++) {
    const m = new Mesh(hg, mat[0]);
    m.position.set(-0.76 + (i % 5) * 0.38, 2.42 - floor2(i / 5) * 0.35, -0.16);
    g.add(m);
    lamps.push(m);
  }
  return { g, drawer, lamps, mat };
}
const floor2 = Math.floor;

/* ---------- party ball with two ropes ---------- */
export class PartyBall {
  constructor() {
    this.g = new Group();
    const shell = Object.assign([], { smooth: false });
    for (let i = 0; i <= 12; i++) shell.push([sin((i / 12) * PI / 2) * 1.12, -cos((i / 12) * PI / 2) * 1.12]);
    shell.push([1.16, 0.0], [1.12, 0.04], [1.03, 0.03]);
    for (let i = 12; i >= 0; i--) shell.push([sin((i / 12) * PI / 2) * 1.03, -cos((i / 12) * PI / 2) * 1.03]);
    this.half = [-1, 1].map((s) => {
      const p = new Group(), k = new Kit();
      p.position.set(0, 1.14, 0);
      const g = turned(shell, 40);
      k.add(g, s < 0 ? 0xff8fb4 : 0x7fcdfa, {
        p: [0, -1.14, 0], r: [0, 0, s < 0 ? -PI / 2 : PI / 2], rough: 0.3,
        tint: (c, x, y, z, n) => { if (Math.hypot(x, y, z) < 1.075) c.set(0xffe27a); else if (sin(Math.atan2(x, z) * 8) > 0.55) c.set(0xffffff); },
      });
      for (let i = 0; i < 5; i++) k.add(puff(star(0.17), 0.06, 0.025, 2, 2), 0xffd84a, { p: [s * (0.35 + 0.26 * (i % 2)), -1.14 + sin(i * 1.4 - 2.2) * 0.75, 1.0 - (i % 2) * 0.12 - abs(sin(i * 1.4 - 2.2)) * 0.32], r: [-sin(i * 1.4 - 2.2) * 0.7, s * 0.4, i], rough: 0.2 });
      p.add(k.mesh({ ao: 0 }));
      p.side = s;
      this.g.add(p);
      return p;
    });
    const knob = new Kit().add(ball(16), 0xffd23f, { p: [0, 1.2, 0], s: 0.17, rough: 0.2 }).add(cyl(0.03, 0.03, 3, 8), 0xffffff, { p: [0, 2.8, 0] }).mesh({ ao: 0 });
    this.g.add(knob);
    this.ropes = [-1, 1].map((s) => {
      const r = new Group();
      const cord = new Mesh(new CylinderGeometry(0.055, 0.055, 1, 10), clayWhite());
      const link = new Mesh(cord.geometry, cord.material);
      const grip = new Group();
      const gk = new Kit();
      gk.add(torus(0.42, 0.13, 12, 32), s < 0 ? PINK : SKY, { rough: 0.3 });
      gk.add(ball(12), 0xffd23f, { p: [0, 0.5, 0], s: 0.14, rough: 0.2 });
      grip.add(gk.mesh({ ao: 0 }));
      const mt = mitten(s < 0 ? PINK : SKY, s < 0 ? 1 : -1);
      mt.position.set(0, -0.15, 0.32);
      mt.scale.setScalar(1.05);
      grip.add(mt);
      const wheel = new Kit().add(cyl(0.26, 0.26, 0.16, 24), 0xffd23f, { r: [PI / 2, 0, 0], rough: 0.25 }).mesh({ ao: 0 });
      r.add(cord, link, grip, wheel);
      Object.assign(r, { cord, link, grip, wheel, side: s, mt });
      return r;
    });
  }
}
let _cw;
const clayWhite = () => _cw || (_cw = new MeshBasicMaterial({ color: 0xfff2dc }));
export function cordBetween(m, a, b) {
  m.position.copy(a).add(b).multiplyScalar(0.5);
  const d = b.clone().sub(a), l = d.length();
  m.scale.set(1, max(0.001, l), 1);
  m.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.divideScalar(l || 1));
}

/* ---------- entrance doors that carry the title ---------- */
function letter(ch) {
  const s = new Shape();
  const shapes = [];
  let cur = null;
  for (const c of GLYPHS[ch].c) {
    if (c[0] === 0) { cur = new Shape(); cur.moveTo(c[1], c[2]); shapes.push(cur); }
    else if (c[0] === 1) cur.lineTo(c[1], c[2]);
    else if (c[0] === 2) cur.quadraticCurveTo(c[1], c[2], c[3], c[4]);
    else cur.bezierCurveTo(c[1], c[2], c[3], c[4], c[5], c[6]);
  }
  const area = (q) => { const p = q.getPoints(6); let a = 0; for (let i = 0; i < p.length; i++) { const n = p[(i + 1) % p.length]; a += p[i].x * n.y - n.x * p[i].y; } return a / 2; };
  const info = shapes.map((q) => ({ q, a: area(q) })).sort((a, b) => abs(b.a) - abs(a.a));
  const outer = [], sg = Math.sign(info[0].a);
  for (const i of info) {
    if (Math.sign(i.a) === sg) outer.push(i.q);
    else {
      const p = i.q.getPoint(0);
      const host = outer.find((o) => { const b = o.getPoints(4).reduce((m, v) => [min(m[0], v.x), min(m[1], v.y), max(m[2], v.x), max(m[3], v.y)], [1e9, 1e9, -1e9, -1e9]); return p.x > b[0] && p.x < b[2] && p.y > b[1] && p.y < b[3]; }) || outer[0];
      host.holes.push(i.q);
    }
  }
  return outer;
}
export function buildDoors() {
  const words = ['ふたりで', 'おかいもの'], cols = [[0xff5f93, 0xffa52e, 0x3db8f5, 0x55c15a], [0xff7a4d, 0xe9639f, 0x7d78ea, 0x35b9b0, 0xf2a21c]];
  return [-1, 1].map((s, d) => {
    const g = new Group(), k = new Kit(), W = 11.4, H = 13.4, cx = (s * W) / 2;
    const frame = s < 0 ? 0xff9dbd : 0x8dd2f7, frame2 = s < 0 ? 0xffc4d6 : 0xbfe6fb;
    k.add(box(W, H, 0.3, 0.12, 2), frame, { p: [cx, H / 2 - 2.6, 0], rough: 0.45 });
    // Glass with a view of blurred shelves, and slanting shine.
    k.add(box(5.0, 5.0, 0.08, 0.3, 4), 0xfff9ef, { p: [s * 3.95, 3.0, 0.16], rough: 0.4 });
    k.add(box(4.6, 4.6, 0.08, 0.24, 4), 0xd2f1fb, { p: [s * 3.95, 3.0, 0.2], rough: 0.12 });
    for (const [x, w] of [[-0.9, 0.7], [0.1, 0.28]]) k.add(puff(poly([[x, -1.9], [x + w, -1.9], [x + w + 1.3, 1.9], [x + 1.3, 1.9]], 0.08), 0.02, 0.005, 1, 2), 0xf1fcff, { p: [s * 3.95, 3.0, 0.24], rough: 0.2 });
    // Kick board with hearts.
    for (let i = 0; i < 7; i++) k.add(puff(heart(0.22), 0.12, 0.05, 3, 7), i & 1 ? 0xffffff : frame2, { p: [s * (1.2 + i), -0.25, 0.2], rough: 0.4 });
    k.add(box(0.2, H, 0.42, 0.08, 2), 0xffffff, { p: [s * 0.1, H / 2 - 2.6, 0], rough: 0.4 });
    // Title: one word on each door, so opening the shop splits the title between two people.
    const list = [...words[d]], size = d ? 0.0124 : 0.0145, adv = d ? 1.26 : 1.46;
    const total = list.length * adv;
    k.add(box(total + 0.5, 1.75, 0.16, 0.36, 5), 0xfffaf0, { p: [s * (total / 2 + 0.55), 7.1, 0.22], rough: 0.5 });
    list.forEach((ch, i) => {
      const px = d ? 0.55 + (i + 0.5) * adv : -0.55 - total + (i + 0.5) * adv, py = 7.1 + sin(i * 2.1 + d) * 0.09;
      for (const sh of letter(ch)) {
        const geo = puff(sh, 16, 3.2, 3, 5);
        geo.translate(-50, -36, 0);
        k.add(geo, cols[d][i], { p: [px, py, 0.37], s: size, r: [0, 0, sin(i * 3.3) * 0.07], rough: 0.28 });
      }
    });
    const aw = new Kit();
    awning(aw, cx, 9.7, 1.0, 12, 0.95, s < 0 ? [0xff7fa6, 0xfffaf4] : [0x5fbdf0, 0xfffaf4]);
    g.add(k.mesh({ ao: 0 }), aw.mesh({ ao: 0, cast: false }));
    const mt = mitten(s < 0 ? PINK : SKY, s < 0 ? 1 : -1);
    mt.scale.setScalar(1.7);
    mt.position.set(s * 1.25, 2.3, 0.75);
    g.add(mt);
    // Handle plate behind the mitten.
    const hk = new Kit().add(box(0.5, 1.9, 0.16, 0.22, 4), 0xffd23f, { p: [s * 0.62, 2.4, 0.3], rough: 0.2 }).mesh({ ao: 0 });
    g.add(hk);
    g.mt = mt;
    g.side = s;
    return g;
  });
}

/* ---------- capsule for the souvenir ---------- */
export function capsule(col) {
  const g = new Group();
  const lo = new Kit().add(dome(28), col, { r: [PI, 0, 0], s: 0.95, rough: 0.25 }).add(torus(0.95, 0.07, 10, 40), 0xffffff, { r: [PI / 2, 0, 0], rough: 0.3 });
  for (let i = 0; i < 5; i++) lo.add(puff(star(0.15), 0.05, 0.02, 2, 2), 0xffffff, { p: [sin(i * 1.25 - 2.5) * 0.86, -0.36, cos(i * 1.25 - 2.5) * 0.86], r: [0, i * 1.25 - 2.5, 0], rough: 0.3 });
  const hi = new Kit().add(dome(28), 0xfffaf0, { s: 0.95, rough: 0.2 }).add(ball(14), col, { p: [0, 0.98, 0], s: 0.13, rough: 0.3 });
  g.lo = lo.mesh({ ao: 0.15 });
  g.hi = hi.mesh({ ao: 0 });
  g.add(g.lo, g.hi);
  return g;
}
