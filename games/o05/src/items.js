// The goods. Each entry builds the whole item and the piece a pair is left
// holding after pulling it apart. sph: spheres used by the physics.
import { Color } from 'three';
import { Kit, V, ball, dome, torus, cyl, box, turned, cap, limb, puff, poly, heart, clay } from './geo.js';
import { PI, TAU, sin, cos, mix, clamp, smooth, sqrt, abs, hypot } from './util.js';

const C = (h) => new Color(h);
const LEAF = 0x57b947, STEM = 0x8a5a35, CREAM = 0xfff1cf;
const fade = (to, f) => { const t = C(to); return (c, x, y, z, n, wx, wy, wz) => c.lerp(t, clamp(f(x, y, z, wx, wy, wz))); };

const leaf = (k, p, r, s = 1, col = LEAF) =>
  k.add(ball(12), col, { p, r, s: [0.26 * s, 0.05 * s, 0.13 * s], rough: 0.55, tint: fade(0x9ada5a, (x, y, z) => 1 - abs(z) * 3) });

const applePr = [[0, -0.42], [0.16, -0.5], [0.36, -0.44], [0.54, -0.18], [0.59, 0.12], [0.5, 0.38], [0.3, 0.49], [0.12, 0.43], [0, 0.34]];
const berryPr = [[0, -0.62], [0.13, -0.58], [0.34, -0.3], [0.5, 0.06], [0.5, 0.3], [0.33, 0.44], [0, 0.45]];
const orangePr = [[0, -0.48], [0.22, -0.48], [0.47, -0.27], [0.56, 0], [0.47, 0.27], [0.22, 0.47], [0, 0.45]];
const carrotPr = [[0, -0.78], [0.1, -0.75], [0.2, -0.45], [0.31, 0.05], [0.38, 0.42], [0.3, 0.57], [0, 0.58]];
const cornPr = [[0, -0.62], [0.2, -0.6], [0.35, -0.35], [0.37, 0.05], [0.28, 0.45], [0.13, 0.68], [0, 0.72]];
const pudPr = Object.assign([[0, -0.42], [0.52, -0.42], [0.565, -0.38], [0.57, -0.33], [0.46, 0.27], [0.42, 0.34], [0.36, 0.37], [0, 0.38]], { smooth: false });

function appleK(half) {
  const k = new Kit();
  k.add(turned(applePr, 30, half), 0xf0304a, { rough: 0.27, tint: fade(0xffc24d, (x, y, z) => smooth((y - 0.22) * 3.2) * 0.75 + (sin(Math.atan2(x, z) * 9) * 0.5 + 0.5) * 0.12) });
  k.add(limb([[0, 0.36, 0], [0.02, 0.52, 0], [0.07, 0.68, 0]], [0.035, 0.03, 0.045], 6, 7), STEM, { rough: 0.8 });
  leaf(k, [0.24, 0.62, 0], [0.2, 0.3, 0.45], 0.95);
  if (half) {
    k.add(cap(applePr), 0xe8384f, { p: [0, 0, 0.0], rough: 0.4 });
    k.add(cap(applePr, 0.05), 0xfff6da, { p: [0, 0, 0.012], rough: 0.5 });
    k.add(ball(16), 0xf7e6a4, { p: [0, 0, 0.012], s: [0.2, 0.24, 0.012], rough: 0.5 });
    for (const s of [-1, 1]) k.add(ball(10), 0x6b3a24, { p: [0.1 * s, 0, 0.02], r: [0, 0, -0.35 * s], s: [0.05, 0.1, 0.035], rough: 0.3 });
  }
  return k;
}
function bananaK(half) {
  const k = new Kit(), Y = 0xffd83b;
  const tint = fade(0xc8d84e, (x, y) => smooth((y - 0.3) * 3) * 0.7);
  if (half) {
    k.add(limb([[-0.42, 0.34, 0], [-0.36, -0.06, 0], [-0.08, -0.32, 0], [0.24, -0.34, 0]], [0.09, 0.22, 0.25, 0.25], 14, 12), Y, { rough: 0.42, tint });
    k.add(limb([[0.2, -0.34, 0], [0.42, -0.27, 0], [0.56, -0.18, 0]], [0.215, 0.2, 0.15], 8, 12), 0xfff3c4, { rough: 0.6 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + 0.5;
      k.add(ball(10), 0xffe680, { p: [0.24 + 0.02 * i, -0.33 + cos(a) * 0.27, sin(a) * 0.27], r: [a, 0, 0.3], s: [0.16, 0.05, 0.12], rough: 0.5 });
    }
    k.add(limb([[-0.43, 0.32, 0], [-0.47, 0.5, 0]], [0.07, 0.06], 4, 8), 0x8b6a2f, { rough: 0.7 });
    return k;
  }
  for (let i = 0; i < 3; i++) {
    const z = (i - 1) * 0.29, b = (i - 1) * 0.12, d = abs(i - 1) * 0.05;
    k.add(limb([[-0.36, 0.5 - d, z * 0.35], [-0.44, 0.1 - d, z * 0.8], [-0.16, -0.32 - d, z], [0.3, -0.4 - d, z + b], [0.62, -0.12 - d, z + b * 1.5]], [0.08, 0.2, 0.235, 0.2, 0.06], 18, 12), Y, { rough: 0.4, tint });
    k.add(ball(8), 0x6d4a26, { p: [0.655, -0.08 - d, z + b * 1.55], s: 0.055, rough: 0.8 });
  }
  k.add(limb([[-0.36, 0.42, 0], [-0.33, 0.66, 0]], [0.13, 0.1], 5, 9), 0x9a7a35, { rough: 0.8 });
  return k;
}
function berryK(half) {
  const k = new Kit();
  k.add(turned(berryPr, 26, half), 0xf72c4d, { rough: 0.3, tint: fade(0xffa0a0, (x, y) => smooth((y - 0.26) * 5) * 0.5) });
  const rows = [[-0.42, 0.24, 5], [-0.22, 0.4, 8], [0, 0.485, 9], [0.2, 0.52, 9]];
  rows.forEach(([y, r, n], j) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + (j % 2) * 0.5) / n) * TAU;
      if (half && cos(a) > -0.05) continue;
      k.add(ball(6), 0xffdf6e, { p: [sin(a) * r, y, cos(a) * r], r: [0.3, a, 0], s: [0.028, 0.044, 0.02], rough: 0.4 });
    }
  });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU;
    if (half && cos(a) > 0.3) continue;
    leaf(k, [sin(a) * 0.23, 0.46, cos(a) * 0.23], [0, a - PI / 2, -0.22], 1.05, 0x4fae3f);
  }
  k.add(limb([[0, 0.42, 0], [0, 0.56, 0], [0.07, 0.68, 0]], [0.045, 0.035, 0.045], 6, 7), 0x4fae3f, { rough: 0.6 });
  if (half) {
    k.add(cap(berryPr), 0xf23a56, { rough: 0.4 });
    k.add(cap(berryPr, 0.07), 0xff8493, { p: [0, 0, 0.012], rough: 0.5 });
    k.add(cap(berryPr, 0.2), 0xffc2c6, { p: [0, 0.0, 0.02], rough: 0.5 });
    k.add(cap(berryPr, 0.32), 0xfff6f0, { p: [0, 0.03, 0.028], rough: 0.5 });
  }
  return k;
}
function orangeK(half) {
  const k = new Kit();
  k.add(turned(orangePr, 28, half), 0xff9224, { rough: 0.42, grain: 0.1, tint: fade(0xffb53c, (x, y) => y * 0.8) });
  k.add(ball(8), 0x7ba83c, { p: [0, 0.455, 0], s: [0.08, 0.035, 0.08], rough: 0.6 });
  leaf(k, [0.2, 0.5, 0], [0, 0.35, 0.28], 0.95);
  if (half) {
    k.add(cap(orangePr), 0xff9a2e, { rough: 0.5 });
    k.add(cap(orangePr, 0.045), 0xfff0cc, { p: [0, 0, 0.01], rough: 0.6 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      k.add(puff(poly([[0.05, 0], [0.42, -0.135], [0.47, 0], [0.42, 0.135]], 0.05), 0.05, 0.02, 2, 3), 0xffa53a, { p: [0, -0.01, 0.02], r: [0, 0, a], s: [0.98, 0.9, 1], rough: 0.25, tint: fade(0xffd06a, (x) => 1 - x * 2.6) });
    }
  }
  return k;
}
function grapesK(half) {
  const k = new Kit(), P = 0x8d5bd6;
  const rows = half ? [[0.2, 0.17, 3], [-0.1, 0.15, 3], [-0.36, 0, 1]] : [[0.3, 0.3, 6], [0.06, 0.34, 6], [-0.2, 0.22, 4], [-0.44, 0.06, 2], [0.1, 0, 1]];
  rows.forEach(([y, r, n], j) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + (j % 2) * 0.5) / n) * TAU + 0.3;
      k.add(ball(14), P, { p: [sin(a) * r, y + sin(i * 5.1) * 0.03, cos(a) * r], s: 0.2, rough: 0.24, tint: fade(i % 3 ? 0xb48cf0 : 0x7343c0, (x, y) => 0.45 + y * 0.45) });
    }
  });
  const h = half ? 0.38 : 0.46;
  k.add(limb([[0, h - 0.14, 0], [0, h + 0.12, 0], [0.1, h + 0.26, 0]], [0.05, 0.04, 0.05], 6, 7), 0x7a8f3e, { rough: 0.7 });
  leaf(k, [0.2, h + 0.1, 0.05], [0.3, 0.2, 0.25], 1.05);
  if (!half) leaf(k, [-0.2, h + 0.08, 0], [-0.2, 0.5, -0.3], 0.95);
  return k;
}
function tops(k, y, n = 5) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = i ? 0.17 : 0;
    k.add(limb([[0, y - 0.06, 0], [sin(a) * b * 0.8, y + 0.11, cos(a) * b * 0.8], [sin(a) * b * 1.8, y + 0.22 + (i ? 0 : 0.07), cos(a) * b * 1.8]], [0.05, 0.085, 0.045], 8, 8), i % 2 ? 0x57b947 : 0x74cc58, { rough: 0.6 });
  }
}
function carrotK(half) {
  const k = new Kit();
  const pr = half ? [[0, -0.36], [0.27, -0.36], [0.31, -0.32], [0.38, 0.16], [0.3, 0.31], [0, 0.32]] : carrotPr;
  if (half) pr.smooth = false;
  const bands = (c, x, y) => { const s = smooth((sin(y * 17 + sin(Math.atan2(x, 1)) * 0.6) - 0.78) * 5); c.multiplyScalar(1 - s * 0.14); };
  k.add(turned(pr, 24), 0xff8430, { rough: 0.45, tint: bands });
  tops(k, half ? 0.3 : 0.55);
  if (half) k.add(cyl(0.255, 0.255, 0.03, 24), 0xffb468, { p: [0, -0.362, 0], rough: 0.5, tint: fade(0xff9a45, (x, y, z) => 1 - (x * x + z * z) * 40) });
  return k;
}
function broccoliK(half) {
  const k = new Kit(), G = 0x3fa34a;
  k.add(limb([[0, -0.5, 0], [0, -0.2, 0], [0, 0.08, 0]], [0.18, 0.17, 0.26], 8, 12), 0xa6d977, { rough: 0.6 });
  const pts = half
    ? [[0, 0.24, 0, 0.27], [-0.24, 0.1, 0, 0.21], [0.24, 0.1, 0.02, 0.21], [0, 0.12, 0.2, 0.2]]
    : [[0, 0.36, 0, 0.32], [-0.34, 0.16, 0.05, 0.27], [0.34, 0.16, 0.05, 0.27], [0, 0.14, 0.32, 0.27], [0, 0.14, -0.3, 0.26], [0.22, 0.3, 0.2, 0.22], [-0.22, 0.3, 0.2, 0.22]];
  for (const [x, y, z, r] of pts) {
    k.add(ball(14), G, { p: [x, y, z], s: r, rough: 0.85, grain: 0.7 });
    for (let i = 0; i < 9; i++) {
      const u = 1 - (i + 0.4) / 9 * 1.25, a = i * 2.4, q = sqrt(Math.max(0, 1 - u * u));
      k.add(ball(8), i % 2 ? 0x49b055 : 0x389143, { p: [x + sin(a) * q * r * 0.84, y + u * r * 0.84, z + cos(a) * q * r * 0.84], s: r * 0.42, rough: 0.9, grain: 0.8 });
    }
  }
  if (half) k.add(cyl(0.165, 0.165, 0.03, 18), 0xe2f5bd, { p: [0, -0.5, 0], rough: 0.6 });
  return k;
}
function cornK(half) {
  const k = new Kit();
  const top = half ? 0.2 : 0.72;
  const rAt = (y) => (y < -0.35 ? 0.33 : 0.36 - Math.max(0, y) ** 1.6 * 0.42);
  if (half) k.add(cyl(0.33, 0.33, 0.6, 20), 0xffcf3a, { p: [0, -0.12, 0] });
  else k.add(turned(cornPr, 20), 0xf5b92c, { rough: 0.5 });
  for (let j = 0, y = -0.36; y < top - 0.06; j++, y += 0.125) {
    const r = rAt(y), n = 12;
    if (r < 0.1) break;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      k.add(ball(8), (i * 7 + j * 5) % 6 ? 0xffd640 : 0xffe88a, { p: [sin(a) * r, y, cos(a) * r], r: [0, a, 0], s: [0.1 * (r / 0.36), 0.074, 0.062], rough: 0.28 });
    }
  }
  if (half) k.add(cyl(0.26, 0.26, 0.04, 20), CREAM, { p: [0, 0.185, 0], tint: fade(0xf0d890, (x, y, z) => 1 - (x * x + z * z) * 30) });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.6;
    k.add(limb([[0, -0.62, 0], [sin(a) * 0.33, -0.42, cos(a) * 0.33], [sin(a) * 0.46, -0.05, cos(a) * 0.46], [sin(a) * 0.6, 0.22, cos(a) * 0.6]], [0.14, 0.17, 0.12, 0.025], 12, 8), i % 2 ? 0x7cc85a : 0x93d56b, { rough: 0.6 });
  }
  return k;
}
const slice = (s = 1) => {
  const S = poly([[-0.46 * s, -0.5 * s], [0.46 * s, -0.5 * s], [0.46 * s, 0.1 * s], [0.6 * s, 0.22 * s], [0.52 * s, 0.5 * s], [0.18 * s, 0.56 * s], [-0.18 * s, 0.56 * s], [-0.52 * s, 0.5 * s], [-0.6 * s, 0.22 * s], [-0.46 * s, 0.1 * s]], 0.14 * s);
  return S;
};
function breadK(half) {
  const k = new Kit(), d = half ? 0.3 : 0.92;
  k.add(puff(slice(), d, 0.08, 4, 4), 0xd98a3d, { rough: 0.68, grain: 0.3, tint: fade(0xf0b765, (x, y) => 0.5 - y) });
  for (const z of half ? [1, -1] : [1]) k.add(puff(slice(0.87), 0.05, 0.02, 2, 4), 0xfff0cd, { p: [0, 0, z * (d / 2)], rough: 0.85, grain: 0.3 });
  if (half) k.add(puff(heart(0.27), 0.07, 0.03, 3, 8), 0xff5d7a, { p: [0, -0.03, d / 2 + 0.03], rough: 0.2 });
  else for (const z of [-0.18, 0.14]) k.add(limb([[-0.42, 0.51, z], [0, 0.575, z], [0.42, 0.51, z]], [0.03, 0.05, 0.03], 8, 8), 0xf6c985, { rough: 0.7 });
  return k;
}
function milkK(half) {
  const k = new Kit(), s = half ? 0.72 : 1, h = 0.86 * s, w = 0.7 * s;
  k.add(box(w, h, w, 0.05 * s, 2), 0xfffaf2, { p: [0, -0.2 * s, 0], rough: 0.42 });
  k.add(box(w * 1.012, h * 0.32, w * 1.012, 0.05 * s, 2), 0x66b8f5, { p: [0, -0.2 * s - h * 0.33, 0], rough: 0.4 });
  const g = puff(poly([[-w / 2, 0], [w / 2, 0], [0.05 * s, 0.3 * s], [-0.05 * s, 0.3 * s]], 0.025 * s), w * 0.97, 0.03 * s, 2, 2);
  k.add(g, 0x66b8f5, { p: [0, h / 2 - 0.22 * s, 0], r: [0, PI / 2, 0], rough: 0.42 });
  k.add(box(w * 0.96, 0.15 * s, 0.075 * s, 0.03 * s, 2), 0xfffaf2, { p: [0, h / 2 + 0.13 * s, 0], rough: 0.4 });
  // A drop of milk with a small splash crown, readable from across the room.
  const z = w / 2 + 0.005;
  k.add(ball(14), 0x3f8fdf, { p: [0, 0.0, z], s: [0.16 * s, 0.16 * s, 0.025], rough: 0.3 });
  k.add(puff(poly([[-0.13 * s, 0], [0.13 * s, 0], [0, 0.29 * s]], 0.04 * s), 0.045, 0.018, 2, 3), 0x3f8fdf, { p: [0, 0.035 * s, z], rough: 0.3 });
  k.add(ball(8), 0xffffff, { p: [-0.055 * s, 0.03 * s, z + 0.02], s: [0.035 * s, 0.05 * s, 0.015], rough: 0.2 });
  return k;
}
function cheeseK(half) {
  const k = new Kit(), s = half ? 0.74 : 1;
  const w = poly([[-0.62 * s, -0.36 * s], [0.62 * s, -0.36 * s], [0.62 * s, 0.42 * s]], 0.09 * s);
  k.add(puff(w, 0.8 * s, 0.05, 3, 4), 0xffcb3d, { rough: 0.45, tint: fade(0xffe07a, (x, y, z) => (abs(z) > 0.36 * s ? 0.55 : 0)) });
  const holes = [[0.34, -0.1, 0.15], [0.05, -0.18, 0.1], [0.44, 0.17, 0.08], [-0.22, -0.23, 0.07]];
  for (const z of [1, -1]) for (const [x, y, r] of holes) k.add(ball(12), 0xe89f1f, { p: [x * s, y * s, z * 0.4 * s], s: [r * s, r * s, 0.012], rough: 0.7 });
  return k;
}
function donutK(half) {
  const k = new Kit(), arc = half ? PI : TAU, n = half ? 16 : 30;
  const st = half ? [0, 0, -PI / 2] : [0, 0, 0], at = half ? [-0.17, 0, 0] : [0, 0, 0];
  k.add(torus(0.39, 0.225, 12, n, arc), 0xe3a35a, { p: at, r: st, rough: 0.7, grain: 0.25 });
  k.add(torus(0.39, 0.232, 12, n, arc), 0xff86b4, {
    p: [at[0], 0, 0.035], r: st, s: [1, 1, 0.98], rough: 0.2,
  });
  const cols = [0xffffff, 0xffe04a, 0x6fd3ff, 0x9be35a, 0xb98bff];
  for (let i = 0; i < (half ? 11 : 22); i++) {
    const a = half ? -PI / 2 + ((i + 0.5) / 11) * PI : (i / 22) * TAU, r = 0.39 + sin(i * 4.3) * 0.12;
    k.add(limb([[-0.045, 0, 0], [0.045, 0, 0]], [0.02, 0.02], 2, 6), cols[i % 5], { p: [at[0] + cos(a) * r, sin(a) * r, 0.035 + sqrt(Math.max(0, 0.23 ** 2 - (r - 0.39) ** 2)) + 0.004], r: [0, 0, i * 1.7], rough: 0.3 });
  }
  if (half) for (const y of [1, -1]) {
    k.add(ball(14), 0xffe3a6, { p: [at[0] - 0.005, y * 0.39, 0], s: [0.02, 0.2, 0.2], rough: 0.8 });
    k.add(ball(12), 0xff6f8e, { p: [at[0] - 0.015, y * 0.39, 0], s: [0.02, 0.09, 0.09], rough: 0.3 });
  }
  return k;
}
function pudK(half) {
  const k = new Kit();
  k.add(turned(pudPr, 30, half), 0xffd97a, { rough: 0.3, tint: (c, x, y) => { if (y > 0.2 + sin(Math.atan2(x, 1) * 7) * 0.03) c.set(0x9a4f1c); } });
  k.add(turned(Object.assign([[0, 0.375], [0.4, 0.37], [0.415, 0.385], [0, 0.4]], { smooth: false }), 30, half), 0x8a431a, { rough: 0.15 });
  if (half) {
    k.add(cap(pudPr), 0xffe6a0, { rough: 0.4, tint: (c, x, y) => { if (y > 0.24) c.set(0x9a4f1c); } });
  }
  const z = half ? -0.16 : 0;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU;
    if (half && cos(a) > 0.2) continue;
    k.add(ball(10), 0xfffaf0, { p: [sin(a) * 0.12, 0.44, z + cos(a) * 0.12], s: 0.105, rough: 0.6 });
  }
  k.add(ball(16), 0xf0274b, { p: [0, 0.57, z], s: 0.135, rough: 0.15 });
  k.add(limb([[0, 0.67, z], [0.05, 0.8, z], [0.14, 0.88, z]], [0.016, 0.016, 0.022], 6, 6), 0x5fa83c, { rough: 0.6 });
  return k;
}
function cakeK(half) {
  const k = new Kit(), a = half ? 0.3 : 0.52, R = 1.05;
  const wedge = (r) => poly([[-R * 0.52, 0], [r - R * 0.52, -Math.tan(a) * r], [r - R * 0.52 + 0.05, 0], [r - R * 0.52, Math.tan(a) * r]], 0.07);
  const flat = (g) => g.rotateX(-PI / 2);
  const lay = [[0xffe3a0, -0.32, 0.2], [0xfffaf0, -0.17, 0.12], [0xffe3a0, -0.02, 0.2], [0xfffaf0, 0.15, 0.16]];
  for (const [c, y, h] of lay) k.add(flat(puff(wedge(c === 0xfffaf0 ? R + 0.02 : R), h, 0.035, 2, 4)), c, { p: [0, y, 0], rough: c === 0xfffaf0 ? 0.45 : 0.8, grain: c === 0xfffaf0 ? 0 : 0.35 });
  for (const s of half ? [0] : [-1, 1]) k.add(ball(10), 0xff5f7c, { p: [0.02, -0.17, s * 0.27], s: [0.1, 0.055, 0.06], rough: 0.3 });
  for (let i = 0; i < 6; i++) {
    const b = (i / 6) * TAU;
    k.add(ball(10), 0xffffff, { p: [0.18 + sin(b) * 0.14, 0.27, cos(b) * 0.14], s: 0.105, rough: 0.5 });
  }
  k.join(berryK(false), { p: [0.18, 0.5, 0], r: [PI, 0, 0], s: 0.46 });
  return k;
}
function onigiriK(half) {
  const k = new Kit(), W = 0xfffcf4, T = [[-0.64, -0.46], [0.64, -0.46], [0, 0.66]];
  const grains = (n, z, both) => {
    for (let i = 0; i < n; i++) {
      const u = i * 0.618 % 1, y = mix(-0.34, 0.34, (i * 0.3819) % 1), hw = mix(0.46, 0.08, (y + 0.46) / 1.1), x = mix(-hw, hw, u);
      if (half && hypot(x, y + 0.06) < 0.24) continue;
      k.add(ball(7), 0xffffff, { p: [x, y, both && i % 2 ? -z : z], r: [0, 0, i * 1.9], s: [0.062, 0.032, 0.022], rough: 0.5 });
    }
  };
  if (half) {
    // Cut like a sandwich, facing you: rice all round, the pickled plum in the middle.
    k.add(puff(poly(T, 0.24), 0.3, 0.07, 4, 5), W, { rough: 0.72, grain: 0.22 });
    grains(30, 0.15);
    k.add(ball(16), 0xffc9bb, { p: [0, -0.06, 0.13], s: [0.22, 0.21, 0.035], rough: 0.7 });
    k.add(ball(16), 0xf0473f, { p: [0, -0.06, 0.14], s: [0.165, 0.155, 0.07], rough: 0.28 });
    k.add(box(0.52, 0.12, 0.35, 0.03, 2), 0x2d4436, { p: [0, -0.43, 0], rough: 0.6, grain: 0.35 });
    return k;
  }
  k.add(puff(poly(T, 0.24), 0.56, 0.16, 4, 5), W, { rough: 0.72, grain: 0.22 });
  grains(34, 0.275, true);
  k.add(box(0.5, 0.36, 0.6, 0.03, 2), 0x2d4436, { p: [0, -0.31, 0], rough: 0.6, grain: 0.35 });
  return k;
}

const one = (r) => [[0, 0, 0, r]];
export const ITEMS = {
  apple: { kin: 'bunny', col: 0xf0304a, mk: appleK, sph: one(0.52), bot: 0.48 },
  banana: { kin: 'bunny', col: 0xffd83b, mk: bananaK, sph: [[-0.28, 0.12, 0, 0.36], [0.06, -0.2, 0, 0.4], [0.38, -0.18, 0, 0.32]], bot: 0.64 },
  berry: { kin: 'bunny', col: 0xf72c4d, mk: berryK, sph: [[0, 0.1, 0, 0.45], [0, -0.28, 0, 0.3]], bot: 0.6 },
  orange: { kin: 'bunny', col: 0xff9224, mk: orangeK, sph: one(0.52), bot: 0.47 },
  grapes: { kin: 'bunny', col: 0x8d5bd6, mk: grapesK, sph: [[0, 0.16, 0, 0.45], [0, -0.3, 0, 0.32]], bot: 0.62 },
  carrot: { kin: 'frog', col: 0xff8430, mk: carrotK, sph: [[0, 0.3, 0, 0.36], [0, -0.1, 0, 0.3], [0, -0.52, 0, 0.2]], bot: 0.77, lean: 0.25 },
  broccoli: { kin: 'frog', col: 0x3fa34a, mk: broccoliK, sph: [[0, 0.22, 0, 0.5], [0, -0.32, 0, 0.2]], bot: 0.62 },
  corn: { kin: 'frog', col: 0xffd640, mk: cornK, sph: [[0, 0.3, 0, 0.34], [0, -0.24, 0, 0.42]], bot: 0.68 },
  bread: { kin: 'mouse', col: 0xe9a052, mk: breadK, sph: [[-0.22, 0, 0.12, 0.42], [0.22, 0, -0.12, 0.42]], bot: 0.5, turn: -0.35 },
  cheese: { kin: 'mouse', col: 0xffcb3d, mk: cheeseK, sph: [[0.28, -0.04, 0, 0.38], [-0.24, -0.18, 0, 0.24]], bot: 0.36, turn: -0.4 },
  milk: { kin: 'penguin', col: 0x66b8f5, mk: milkK, sph: [[0, -0.28, 0, 0.42], [0, 0.18, 0, 0.36]], bot: 0.63, turn: -0.4 },
  onigiri: { kin: 'penguin', col: 0xfffcf4, mk: onigiriK, sph: [[-0.26, -0.16, 0, 0.35], [0.26, -0.16, 0, 0.35], [0, 0.22, 0, 0.34]], bot: 0.46, turn: -0.2 },
  donut: { kin: 'bear', col: 0xff86b4, mk: donutK, sph: [[-0.27, 0, 0, 0.32], [0.27, 0, 0, 0.32], [0, 0.27, 0, 0.32], [0, -0.27, 0, 0.32]], bot: 0.61, tilt: -0.2 },
  pudding: { kin: 'bear', col: 0xffd97a, mk: pudK, sph: [[0, -0.1, 0, 0.47], [0, 0.4, 0, 0.24]], bot: 0.42 },
  cake: { kin: 'bear', col: 0xfffaf0, mk: cakeK, sph: [[0.18, -0.02, 0, 0.44], [-0.26, -0.08, 0, 0.28]], bot: 0.42, turn: -0.9 },
};
export const NAMES = Object.keys(ITEMS);
NAMES.forEach((n, i) => { ITEMS[n].name = n; ITEMS[n].note = i; });

const geos = new Map();
export function itemGeo(name, half) {
  const key = name + (half ? '/' : '');
  if (!geos.has(key)) geos.set(key, ITEMS[name].mk(!!half).build({ ao: 0.18 }));
  return geos.get(key);
}

/* ---------- the big ones on top of the shelf ---------- */
const melonPr = [[0, -0.98], [0.4, -0.94], [0.82, -0.6], [1.0, 0], [0.82, 0.6], [0.4, 0.93], [0, 0.95]];
export const BIGS = {
  melon: { note: 0, col: 0x3fae55, mini: 'berry' },
  cake: { note: 4, col: 0xfffaf0, mini: 'cake' },
  donut: { note: 7, col: 0xff86b4, mini: 'donut' },
};
export function bigGeo(name) {
  const key = 'BIG' + name;
  if (geos.has(key)) return geos.get(key);
  const k = new Kit();
  if (name === 'melon') {
    k.add(turned(melonPr, 48), 0x57c265, {
      rough: 0.28, tint: (c, x, y, z) => {
        const a = Math.atan2(x, z) + sin(y * 9 + sin(y * 23) * 0.6) * 0.09;
        if (sin(a * 9) > 0.25) c.set(0x1f7a3d);
      },
    });
    k.add(limb([[0, 0.9, 0], [0.04, 1.12, 0], [0.2, 1.2, 0], [0.26, 1.08, 0]], [0.07, 0.05, 0.045, 0.03], 12, 8), 0x7ba83c, { rough: 0.6 });
    leaf(k, [-0.26, 1.0, 0.05], [0.2, 0.2, -0.1], 1.6);
  } else if (name === 'cake') {
    const t = [[-0.62, 0.98, 0.62], [-0.08, 0.74, 0.5], [0.38, 0.5, 0.44]];
    t.forEach(([y, r, h], j) => {
      const pr = Object.assign([[0, -h / 2], [r, -h / 2], [r + 0.02, -h / 2 + 0.04], [r + 0.02, h / 2 - 0.08], [r - 0.06, h / 2], [0, h / 2]], { smooth: false });
      k.add(turned(pr, 40), [0xffb3cd, 0xfffaf0, 0xffd0e0][j], { p: [0, y, 0], rough: 0.42 });
      const n = 18 - j * 4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        k.add(ball(10), 0xffffff, { p: [sin(a) * r, y + h / 2 - 0.02, cos(a) * r], s: 0.085, rough: 0.5 });
        if (i % 3 === 0) { k.add(turned(berryPr, 12), 0xf72c4d, { p: [sin(a) * (r - 0.03), y + h / 2 + 0.12, cos(a) * (r - 0.03)], r: [PI, 0, 0], s: 0.2, rough: 0.3 }); }
        k.add(ball(8), 0xfff1f6, { p: [sin(a) * (r + 0.02), y - h / 2 + 0.05, cos(a) * (r + 0.02)], s: 0.065, rough: 0.5 });
      }
    });
    k.join(berryK(false), { p: [0, 0.84, 0], r: [PI, 0, 0], s: 0.5 });
  } else k.join(donutK(false), { s: 1.55 });
  geos.set(key, k.build({ ao: 0.25 }));
  return geos.get(key);
}
export { clay };
