// Everyone who lives in the shop. A critter is a handful of merged meshes
// (body, head, two arms, eyes) so it can breathe, blink, wave and hop.
import { Group, Mesh, MeshStandardMaterial, Color, Matrix4 } from 'three';
import { Kit, V, ball, dome, torus, cyl, box, turned, limb, puff, poly, heart, clay, lod, fuse } from './geo.js';
import { PI, TAU, sin, cos, max, min, abs, clamp, smooth, rnd, Spring } from './util.js';
import { itemGeo, ITEMS } from './items.js';

export const PINK = 0xff7fae, SKY = 0x58b8f7;
const INK = 0x3a2430;
const L = {
  bunny: { c: 0xffc4d8, b: 0xfff4f2, in: 0xff8fb4, foot: 0xffd6e4 },
  bear: { c: 0xd99a5e, b: 0xffe6c2, in: 0xb87440, foot: 0xe8b27c },
  mouse: { c: 0xb9b6e8, b: 0xf6f0ff, in: 0xffafc6, foot: 0xffc3d2 },
  frog: { c: 0x86d36b, b: 0xf0fbcf, in: 0x86d36b, foot: 0x6fc257 },
  penguin: { c: 0x4d8fdc, b: 0xffffff, in: 0xffb13d, foot: 0xffb13d },
  sheep: { c: 0xffe3cf, b: 0xfffaf0, in: 0xffb9b4, foot: 0xffcdb8 },
  puppy: { c: 0xfff0d6, b: 0xffffff, in: 0xc98148, foot: 0xfff6e6 },
};
const geos = new Map();
const G = (key, make) => {
  if (!geos.has(key)) geos.set(key, make());
  return geos.get(key);
};
const soft = { rough: 0.92, grain: 0.32 };

function bodyGeo(kind) {
  const l = L[kind], k = new Kit();
  if (kind === 'puppy') {
    // On four legs, long low body.
    k.add(ball(22), l.c, { p: [0, 0.42, -0.14], s: [0.34, 0.31, 0.47], ...soft });
    k.add(ball(16), l.in, { p: [0.06, 0.55, -0.26], s: [0.3, 0.21, 0.27], ...soft });
    k.add(torus(0.23, 0.045, 8, 20), PINK, { p: [0, 0.62, 0.17], r: [1.0, 0, 0], rough: 0.35 });
    k.add(ball(12), 0xffd23f, { p: [0, 0.47, 0.37], s: 0.075, rough: 0.2 });
    return k.build({ ao: 0.2 });
  }
  const pr = [[0, 0.02], [0.24, 0.03], [0.37, 0.16], [0.39, 0.34], [0.32, 0.56], [0.2, 0.74], [0, 0.78]];
  k.add(turned(pr, 24), l.c, { s: [1, 1, 0.86], ...soft });
  k.add(ball(20), l.b, { p: [0, 0.34, 0.13], s: [0.27, 0.29, 0.235], ...soft });
  for (const s of [-1, 1]) {
    k.add(ball(16), l.foot, { p: [0.19 * s, 0.07, 0.2], s: [0.15, 0.095, 0.21], ...soft });
    if (kind === 'bear' || kind === 'bunny') k.add(puff(heart(0.055), 0.03, 0.01, 2, 5), l.in, { p: [0.19 * s, 0.075, 0.4], rough: 0.6 });
  }
  if (kind === 'bunny') k.add(ball(14), l.b, { p: [0, 0.22, -0.36], s: 0.15, ...soft });
  if (kind === 'bear') k.add(ball(12), l.c, { p: [0, 0.2, -0.34], s: 0.1, ...soft });
  if (kind === 'mouse') k.add(limb([[0, 0.15, -0.3], [0.25, 0.1, -0.5], [0.5, 0.3, -0.45], [0.55, 0.55, -0.4]], [0.04, 0.035, 0.03, 0.02], 14, 7), l.foot, { rough: 0.7 });
  if (kind === 'sheep') {
    for (let i = 0; i < 26; i++) {
      const u = 1 - ((i + 0.5) / 26) * 2, a = i * 2.4, q = Math.sqrt(1 - u * u);
      const z = cos(a) * q * 0.33;
      if (z > 0.2 && abs(u) < 0.75) continue;
      k.add(ball(10), l.b, { p: [sin(a) * q * 0.37, 0.4 + u * 0.32, z], s: 0.15, ...soft });
    }
    // Shopkeeper's apron with a heart pocket.
    k.add(ball(22), 0xff8fb4, { p: [0, 0.31, 0.155], s: [0.3, 0.3, 0.24], rough: 0.7, grain: 0.1 });
    k.add(puff(heart(0.1), 0.05, 0.02, 3, 8), 0xffffff, { p: [0, 0.31, 0.395], rough: 0.5 });
    k.add(torus(0.21, 0.03, 8, 24), 0xfff4f7, { p: [0, 0.62, 0.05], r: [1.3, 0, 0], rough: 0.6 });
  }
  return k.build({ ao: 0.24 });
}

function headGeo(kind) {
  const l = L[kind], k = new Kit(), s2 = [-1, 1];
  // Origin at the neck; the skull is centred at y=.4.
  const y = 0.4;
  const skull = kind === 'frog' ? [0.55, 0.42, 0.45] : kind === 'puppy' ? [0.43, 0.38, 0.38] : [0.52, 0.45, 0.45];
  k.add(ball(30), l.c, { p: [0, y, 0], s: skull, ...soft });
  const zf = skull[2];
  for (const s of s2) k.add(ball(14), 0xff8fa8, { p: [0.33 * s * (skull[0] / 0.52), y - 0.1, zf * 0.79], r: [0, 0.62 * s, 0], s: [0.085, 0.055, 0.03], rough: 0.8, grain: 0.15 });
  if (kind === 'bunny') {
    for (const s of s2) {
      k.add(limb([[0.17 * s, y + 0.32, 0], [0.23 * s, y + 0.7, 0], [0.3 * s, y + 1.02, 0.03]], [0.1, 0.15, 0.1], 12, 12), l.c, soft);
      k.add(limb([[0.18 * s, y + 0.42, 0.1], [0.235 * s, y + 0.7, 0.115], [0.29 * s, y + 0.94, 0.1]], [0.035, 0.075, 0.035], 10, 8), l.in, { rough: 0.8 });
    }
  }
  if (kind === 'bear') for (const s of s2) {
    k.add(ball(16), l.c, { p: [0.37 * s, y + 0.34, 0], s: [0.17, 0.17, 0.12], ...soft });
    k.add(ball(12), l.b, { p: [0.37 * s, y + 0.34, 0.07], s: [0.1, 0.1, 0.07], ...soft });
  }
  if (kind === 'mouse') for (const s of s2) {
    k.add(ball(18), l.c, { p: [0.46 * s, y + 0.34, -0.02], s: [0.27, 0.27, 0.08], ...soft });
    k.add(ball(16), l.in, { p: [0.46 * s, y + 0.34, 0.035], s: [0.19, 0.19, 0.05], rough: 0.8 });
  }
  if (kind === 'frog') for (const s of s2) k.add(ball(18), l.c, { p: [0.27 * s, y + 0.34, 0.06], s: 0.18, ...soft });
  if (kind === 'penguin') {
    for (const s of s2) k.add(ball(18), l.b, { p: [0.17 * s, y - 0.02, 0.17], s: [0.27, 0.3, 0.3], rough: 0.85, grain: 0.15 });
    k.add(ball(12), l.b, { p: [0, y - 0.16, 0.2], s: [0.3, 0.2, 0.25], rough: 0.85, grain: 0.15 });
    k.add(limb([[0, y + 0.4, 0], [0.03, y + 0.52, -0.02], [0.12, y + 0.57, -0.02]], [0.06, 0.045, 0.02], 6, 7), l.c, soft);
  }
  if (kind === 'sheep') {
    for (let i = 0; i < 17; i++) {
      const a = (i / 17) * TAU, r = i % 2 ? 0.4 : 0.36;
      k.add(ball(12), l.b, { p: [sin(a) * r, y + 0.3 + cos(a * 2) * 0.03 - max(0, cos(a)) * -0.03, cos(a) * r * 0.8 - 0.08], s: 0.17, ...soft });
    }
    for (let i = 0; i < 6; i++) k.add(ball(12), l.b, { p: [sin(i * 1.05) * 0.17, y + 0.46, cos(i * 1.05) * 0.16 - 0.06], s: 0.18, ...soft });
    for (const s of s2) k.add(ball(14), l.c, { p: [0.55 * s, y + 0.08, -0.02], r: [0, 0, -0.45 * s], s: [0.19, 0.09, 0.07], ...soft });
    // Little ribbon.
    for (const s of s2) k.add(puff(poly([[0, 0], [0.2 * s, 0.13], [0.2 * s, -0.13]], 0.05), 0.09, 0.04, 3, 4), 0xff5f93, { p: [0.3, y + 0.5, 0.2], rough: 0.4 });
    k.add(ball(10), 0xffd23f, { p: [0.3, y + 0.5, 0.25], s: 0.055, rough: 0.25 });
  }
  if (kind === 'puppy') {
    for (const s of s2) k.add(limb([[0.25 * s, y + 0.27, 0], [0.42 * s, y + 0.22, 0], [0.49 * s, y - 0.04, 0.03], [0.46 * s, y - 0.2, 0.05]], [0.08, 0.12, 0.13, 0.08], 12, 10), l.in, soft);
    k.add(ball(14), l.in, { p: [0.17, y + 0.09, 0.2], s: [0.17, 0.19, 0.17], ...soft });
  }
  // Muzzle, nose, mouth.
  if (kind === 'penguin') {
    k.add(ball(14), l.in, { p: [0, y - 0.06, 0.47], s: [0.12, 0.05, 0.1], rough: 0.35 });
  } else if (kind === 'frog') {
    k.add(limb([[-0.24, y - 0.06, 0.4], [-0.1, y - 0.14, 0.43], [0.1, y - 0.14, 0.43], [0.24, y - 0.06, 0.4]], [0.017, 0.02, 0.02, 0.017], 12, 6), INK, { rough: 0.4 });
  } else {
    const mz = kind === 'puppy' ? 0.36 : 0.41, my = y - 0.1;
    k.add(ball(16), l.b, { p: [0, my, mz - 0.04], s: [0.17, 0.12, 0.11], ...soft });
    k.add(ball(12), kind === 'bunny' || kind === 'mouse' ? 0xff6f97 : INK, { p: [0, my + 0.065, mz + 0.055], s: [0.05, 0.036, 0.034], rough: 0.2 });
    for (const s of s2) k.add(limb([[0, my + 0.02, mz + 0.068], [0.025 * s, my - 0.03, mz + 0.068], [0.075 * s, my - 0.025, mz + 0.058]], [0.011, 0.012, 0.01], 6, 5), INK, { rough: 0.4 });
  }
  return k.build({ ao: 0.12 });
}
const EYE = { bunny: [0.2, 0.44, 0.4], bear: [0.2, 0.43, 0.41], mouse: [0.19, 0.42, 0.41], frog: [0.27, 0.77, 0.21], penguin: [0.16, 0.45, 0.45], sheep: [0.19, 0.42, 0.41], puppy: [0.17, 0.44, 0.34] };
function eyeGeo(kind, shut) {
  const [x, , z] = EYE[kind], k = new Kit();
  for (const s of [-1, 1]) {
    if (shut) k.add(limb([[x * s - 0.06, -0.02, z], [x * s, 0.04, z + 0.018], [x * s + 0.06, -0.02, z]], [0.013, 0.017, 0.013], 8, 6), INK, { rough: 0.4 });
    else {
      k.add(ball(16), INK, { p: [x * s, 0, z], r: [0, 0.35 * s, 0], s: [0.062, 0.08, 0.035], rough: 0.08 });
      k.add(ball(8), 0xffffff, { p: [x * s - 0.02, 0.032, z + 0.028], s: [0.021, 0.025, 0.014], rough: 0.3 });
      k.add(ball(6), 0xffffff, { p: [x * s + 0.02, -0.028, z + 0.03], s: 0.0095, rough: 0.3 });
    }
  }
  return k.build({ ao: 0 });
}
function armGeo(kind) {
  const l = L[kind], k = new Kit();
  if (kind === 'penguin') k.add(ball(14), l.c, { p: [0.05, -0.18, 0], r: [0, 0, 0.2], s: [0.07, 0.22, 0.11], ...soft });
  else k.add(limb([[0, 0, 0], [0.09, -0.14, 0.03], [0.12, -0.28, 0.07]], [0.085, 0.09, 0.1], 8, 10), kind === 'sheep' ? l.b : l.c, soft);
  if (kind === 'sheep') k.add(ball(12), l.c, { p: [0.125, -0.31, 0.08], s: 0.095, ...soft });
  return k.build({ ao: 0.1 });
}
function legGeo(kind) {
  const l = L[kind], k = new Kit();
  k.add(limb([[0, 0, 0], [0, -0.16, 0], [0, -0.24, 0.02]], [0.1, 0.09, 0.1], 6, 9), l.c, soft);
  k.add(ball(10), l.foot, { p: [0, -0.26, 0.04], s: [0.105, 0.065, 0.13], ...soft });
  return k.build({ ao: 0.1 });
}

const mesh = (geo, cast = true) => {
  const m = new Mesh(geo, clay);
  m.castShadow = cast;
  m.receiveShadow = true;
  return m;
};

// The same friend seen from far away: one mesh and a hat, arms up, for the hills behind the picnic.
export function farFriend(kind, hat) {
  const g = new Group(), at = (x, y, z, r = 0) => new Matrix4().makeRotationZ(r).setPosition(x, y, z);
  const m = new Mesh(G('far' + kind, () => {
    lod.k = 0.55;
    const parts = [[bodyGeo(kind), at(0, 0, 0)], [headGeo(kind), at(0, 0.66, 0.02)], [eyeGeo(kind, true), at(0, 0.66 + EYE[kind][1], 0.02)]];
    const arm = armGeo(kind);
    lod.k = 1;
    for (const s of [-1, 1]) parts.push([arm, new Matrix4().makeRotationZ(s * 2.2).scale(V(s, 1, 1)).setPosition(0.25 * s, 0.6, 0.06)]);
    return fuse(parts);
  }), clay);
  const h = new Mesh(itemGeo(hat, false), clay), d = ITEMS[hat], s = 0.62;
  h.scale.setScalar(s);
  h.position.set(0, 0.66 + (kind === 'frog' ? 0.78 : kind === 'bunny' ? 0.76 : 0.8) + d.bot * s - 0.03, 0.05);
  h.rotation.set(-0.08, d.turn ? d.turn * 0.6 : 0, 0.1);
  g.add(m, h);
  return g;
}

export class Critter {
  constructor(kind, scale = 1) {
    this.kind = kind;
    this.root = new Group();
    this.in = new Group();
    this.root.add(this.in);
    this.scale = scale;
    this.root.scale.setScalar(scale);
    const dog = kind === 'puppy';
    this.body = mesh(G('b' + kind, () => bodyGeo(kind)));
    this.in.add(this.body);
    this.head = new Group();
    this.head.position.set(0, dog ? 0.52 : 0.66, dog ? 0.32 : 0.02);
    this.in.add(this.head);
    this.head.add(mesh(G('h' + kind, () => headGeo(kind))));
    this.eyes = mesh(G('e' + kind, () => eyeGeo(kind)), false);
    this.smile = mesh(G('s' + kind, () => eyeGeo(kind, true)), false);
    this.eyes.position.y = this.smile.position.y = EYE[kind][1];
    this.smile.visible = false;
    this.head.add(this.eyes, this.smile);
    this.arms = [];
    if (dog) {
      for (const [x, z] of [[-0.18, 0.18], [0.18, 0.18], [-0.18, -0.42], [0.18, -0.42]]) {
        const m = mesh(G('leg', () => legGeo(kind)));
        m.position.set(x, 0.32, z);
        this.in.add(m);
        this.arms.push(m);
      }
      this.tail = mesh(G('tail', () => new Kit().add(limb([[0, 0, 0], [0, 0.16, -0.1], [0, 0.32, -0.06]], [0.07, 0.075, 0.05], 8, 9), L.puppy.in, soft).build()));
      this.tail.position.set(0, 0.52, -0.55);
      this.in.add(this.tail);
    } else {
      for (const s of [-1, 1]) {
        const a = new Group(), m = mesh(G('a' + kind, () => armGeo(kind)));
        m.scale.x = s;
        a.position.set(0.25 * s, 0.6, 0.06);
        a.add(m);
        a.side = s;
        this.in.add(a);
        this.arms.push(a);
      }
    }
    this.t = rnd(10);
    this.blink = rnd(1, 4);
    this.joy = 0;
    this.squash = new Spring(0, 260, 11);
    this.look = 0;
    this.nod = new Spring(0, 220, 12);
    this.wave = 0;
    this.walk = 0;
    this.wag = 0.3;
    this.up = 0; // 0 arms down, 1 arms up
    this.upNow = 0;
  }
  // A souvenir friend: hat from the most bought thing, something in the hand.
  dress(hat, hold, gem) {
    if (hat) {
      const h = mesh(itemGeo(hat, false)), d = ITEMS[hat];
      const s = 0.62, top = this.kind === 'frog' ? 0.78 : this.kind === 'bunny' ? 0.76 : 0.8;
      h.scale.setScalar(s);
      h.position.set(0, top + d.bot * s - 0.03, this.kind === 'bunny' ? 0.1 : 0.02);
      h.rotation.set(-0.08, d.turn ? d.turn * 0.6 : 0, 0.1);
      this.hat = h;
      this.head.add(h);
    }
    if (hold) {
      const h = mesh(itemGeo(hold, true));
      h.scale.setScalar(0.42);
      h.position.set(0.14, -0.38, 0.2);
      h.rotation.set(0.2, 0, 0.1);
      this.arms[1].add(h);
    }
    if (gem) {
      const m = mesh(G('gem', () => {
        const k = new Kit();
        for (let i = 0; i < 15; i++) {
          const a = (i / 15) * TAU;
          k.add(ball(8), i % 2 ? 0xffd84a : 0xfff3b0, { p: [sin(a) * 0.265, -Math.max(0, cos(a)) * 0.05, cos(a) * 0.235], s: 0.05, rough: 0.12 });
        }
        k.add(puff(heart(0.1), 0.07, 0.03, 3, 6), 0xff3f7d, { p: [0, -0.11, 0.28], rough: 0.08 });
        return k.build({ ao: 0 });
      }));
      m.position.set(0, 0.67, 0.02);
      this.in.add(m);
    }
    return this;
  }
  hop(p = 1) {
    this.squash.v -= 6 * p;
  }
  cheer(sec = 1.2) {
    this.joy = max(this.joy, sec);
  }
  update(dt) {
    this.t += dt;
    const t = this.t, dog = this.kind === 'puppy';
    this.blink -= dt;
    if (this.blink < -0.12) this.blink = rnd(1.6, 5);
    this.joy = max(0, this.joy - dt);
    const happy = this.joy > 0;
    this.smile.visible = happy;
    this.eyes.visible = !happy;
    this.eyes.scale.y = this.blink < 0 ? 0.12 : 1;
    const q = this.squash.step(dt), breathe = sin(t * 2.2) * 0.012;
    this.in.scale.set(1 - q * 0.5 - breathe * 0.4, 1 + q + breathe, 1 - q * 0.5);
    this.nod.step(dt);
    this.head.rotation.x = this.nod.x + sin(t * 1.3) * 0.02 + (happy ? -0.1 : 0);
    this.head.rotation.z = sin(t * 0.9) * 0.05 + (happy ? sin(t * 11) * 0.07 : 0);
    this.head.rotation.y += (this.look - this.head.rotation.y) * min(1, dt * 7);
    if (dog) {
      this.tail.rotation.z = sin(t * (happy ? 26 : 9)) * (happy ? 0.7 : this.wag);
      const w = this.walk;
      this.arms.forEach((a, i) => (a.rotation.x = sin(t * 17 + (i === 0 || i === 3 ? 0 : PI)) * 0.75 * w));
      this.in.position.y = abs(sin(t * 17)) * 0.05 * w;
    } else {
      this.upNow += (max(this.up, happy ? 1 : 0) - this.upNow) * min(1, dt * 10);
      for (const a of this.arms) {
        const s = a.side;
        let z = s * (0.12 + sin(t * 1.7 + s) * 0.05) + s * this.upNow * (1.95 + sin(t * 12 + s) * 0.22);
        if (this.wave > 0 && s > 0) z = 2.3 + sin(t * 10) * 0.4;
        a.rotation.z = z;
        a.position.z = 0.06 + this.upNow * 0.14;
        a.position.x = s * (0.25 + this.upNow * 0.1);
        a.rotation.x = -0.25 - this.upNow * 0.25 - this.walk * sin(t * 13) * 0.8 * s;
      }
      this.wave = max(0, this.wave - dt);
      this.in.rotation.z = this.walk * sin(t * 13) * 0.1;
      this.in.position.y = this.walk * abs(sin(t * 13)) * 0.09;
    }
  }
}

/* ---------- the pair of mittens: "this takes two" ---------- */
export function mitten(color, side = 1) {
  const m = new Mesh(G('mit' + color + side, () => {
    const k = new Kit(), o = { rough: 0.85, grain: 0.25 };
    k.add(ball(20), color, { p: [0, 0.2, 0], s: [0.36, 0.42, 0.2], ...o });
    k.add(limb([[-0.2 * side, 0.02, 0.02], [-0.42 * side, 0.18, 0.05], [-0.46 * side, 0.32, 0.06]], [0.13, 0.135, 0.12], 8, 10), color, o);
    k.add(torus(0.225, 0.095, 10, 22), 0xffffff, { p: [0, -0.23, 0], r: [PI / 2, 0, 0], s: [1.12, 0.8, 1], rough: 0.95, grain: 0.5 });
    k.add(puff(heart(0.14), 0.05, 0.02, 3, 7), 0xffffff, { p: [0.02 * side, 0.22, 0.19], rough: 0.5 });
    return k.build({ ao: 0.12 });
  }), clay);
  m.castShadow = true;
  return m;
}
