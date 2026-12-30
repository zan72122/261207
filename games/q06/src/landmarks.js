// 目印。どれも「輪郭・色・音」の三つで見分けがつくように作る。足元は半径0.6ほど、原点は地面。
import * as THREE from 'three';
import { ok, Geo, sph, ell, cap, rbox, fn, box, cyl, ball, torus, lathe, tube, shape2, uber, TAU, rand, lerp, clamp, smooth, mixc, noise2, ease } from './kit.js';

const C = {
  wood: ok(0.62, 0.09, 58), woodL: ok(0.74, 0.09, 68), woodD: ok(0.45, 0.075, 48), rope: ok(0.84, 0.07, 80), gold: ok(0.83, 0.17, 78), goldD: ok(0.68, 0.155, 64),
  red: ok(0.62, 0.21, 27), cream: ok(0.955, 0.03, 85), white: ok(0.97, 0.012, 85), blue: ok(0.58, 0.14, 245), teal: ok(0.68, 0.12, 195), yellow: ok(0.87, 0.16, 90), green: ok(0.66, 0.17, 140), leaf: ok(0.6, 0.16, 142), leafL: ok(0.78, 0.18, 125), ink: ok(0.24, 0.035, 40), stone: ok(0.72, 0.03, 75), stoneD: ok(0.55, 0.035, 60), moss: ok(0.62, 0.12, 128), pink: ok(0.78, 0.13, 10),
};
export const PAL = C;
export const GOLD = [0.27, 0.28, 0.1], WOOD = [0.72, 0, 0], CLAY = [0.5, 0, 0], WET = [0.16, 0, 0], EYE = [0.08, 0, 0];
const planks = (a, b, s = 7) => (p) => mixc(a, b, 0.5 + 0.5 * Math.sin(p.y * s * 3.1 + Math.sin(p.x * 9) * 0.7));

function frond(g, a, len, droop, up, tone) {
  const rows = 15, cols = 4, p = [], ix = [], col = [], nn = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, r = len * t, y = up * Math.sin(t * 1.7) - droop * t * t, w = 0.185 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.09 + t * 0.93)), 0.62) * (j % 2 ? 1 : 0.62);
    for (let i = 0; i <= cols; i++) { const u = i / cols * 2 - 1, au = Math.abs(u); p.push(r + au * 0.1 * (j % 2 ? 1 : 0.2), y - au * au * 0.085 - (j % 2 ? au * 0.02 : 0), u * w); nn.push(0, 1, 0); col.push(t, au); }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * (cols + 1) + i; ix.push(k, k + 1, k + cols + 1, k + 1, k + cols + 2, k + cols + 1); }
  const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals();
  g.add(b, { rot: [0, a, 0], c: (q, n, i) => mixc(mixc(C.leaf, C.leafL, col[i * 2] * 0.85 + tone), ok(0.86, 0.15, 112), col[i * 2 + 1] < 0.1 ? 0.6 : 0), m: [0.5, 0, 0.02] });
}

const MAKE = {
  palm() {
    const g = new Geo(), top = new Geo(), N = 10, r = rand(3), at = (t) => [0.34 * t * t - 0.12, 1.62 * t, 0.05 * Math.sin(t * 3)];
    for (let i = 0; i < N; i++) { const a = at(i / N), b = at((i + 1) / N), R = lerp(0.135, 0.085, i / N) + (i === 0 ? 0.03 : 0); g.add(cyl(R * 1.16, R * 0.93, 0.185, 14), { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]], rot: [0, r() * 3, -Math.atan2(b[0] - a[0], b[1] - a[1])], c: (p) => mixc(ok(0.6, 0.07, 58), ok(0.79, 0.075, 72), p.y * 5 + 0.5), m: WOOD }); }
    g.sdf([ell(-0.12, 0, 0, 0.23, 0.1, 0.22, ok(0.6, 0.07, 58), { m: WOOD }), cap(-0.12, 0.08, 0, 0.1, -0.02, 0.17, 0.06, 0.03, ok(0.55, 0.07, 55), { k: 0.08 }), cap(-0.12, 0.08, 0, -0.34, -0.02, 0.06, 0.06, 0.03, ok(0.55, 0.07, 55), { k: 0.08 })], 0.05);
    for (let i = 0; i < 9; i++) frond(top, i / 9 * TAU + 0.2, 0.92 + (i % 2) * 0.1, 0.72 + (i % 3) * 0.12, 0.33 + (i % 2) * 0.14, (i % 2) * 0.12);
    for (let i = 0; i < 4; i++) frond(top, i / 4 * TAU + 0.6, 0.62, 0.18, 0.52, 0.32);
    for (let i = 0; i < 3; i++) top.add(ball(0.105, 14, 10), { at: [Math.cos(i * 2.1 + 0.9) * 0.13, -0.09, Math.sin(i * 2.1 + 0.9) * 0.13], c: (p) => mixc(ok(0.5, 0.09, 52), ok(0.37, 0.07, 45), p.y * 5 + 0.5), m: [0.55, 0, 0] });
    return { parts: [{ g: g.ground() }, { g: top, at: [0.22, 1.63, 0.0], n: 'top' }], h: 2.1,
      anim: (o, k, t) => { o.top.rotation.set(Math.sin(t * 1.1) * 0.035 + Math.sin(k * 26) * 0.13 * k, 0, Math.sin(t * 0.9 + 1) * 0.04 + Math.cos(k * 22) * 0.13 * k); } };
  },
  parasol() {
    const g = new Geo(), can = new Geo(), R = 0.76, seg = 8, rows = 7;
    for (let s = 0; s < seg; s++) {
      const p = [], ix = [], cols = 6, a0 = s / seg * TAU, a1 = (s + 1) / seg * TAU;
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const u = i / cols, t = j / rows, a = lerp(a0, a1, u), arch = Math.sin(u * Math.PI), rr = R * Math.sin(t * 1.25) / Math.sin(1.25) * (1 - 0.05 * (1 - arch) * t), y = 0.4 * Math.cos(t * 1.42) - 0.075 * (1 - arch) * t * t + (j === rows ? 0.02 * arch : 0); p.push(Math.cos(a) * rr, y, -Math.sin(a) * rr); }
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const k = j * (cols + 1) + i; ix.push(k, k + cols + 1, k + 1, k + 1, k + cols + 1, k + cols + 2); }
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); can.add(b, { c: s % 2 ? C.white : C.red, m: [0.72, 0, 0.03] });
      for (let i = 0; i < 4; i++) { const a = lerp(a0, a1, (i + 0.5) / 4); can.add(ball(0.05, 8, 6), { at: [Math.cos(a) * R * 0.975, 0.045, -Math.sin(a) * R * 0.975], s: [1, 1.15, 1], c: s % 2 ? C.white : C.red, m: [0.72, 0, 0.03] }); }
    }
    can.add(cyl(0.028, 0.028, 1.2, 10), { at: [0, -0.22, 0], c: C.white, m: [0.35, 0, 0] }); can.add(ball(0.055), { at: [0, 0.44, 0], c: C.yellow, m: CLAY });
    g.add(box(0.86, 0.035, 0.52, 0.016), { at: [0.12, 0.03, 0.34], rot: [0, 0.18, 0], c: (p) => (Math.abs(((p.x * 7 + 50) % 2) - 1) < 0.5 ? C.teal : C.cream), m: [0.9, 0, 0] });
    g.sdf([sph(-0.42, 0.17, 0.34, 0.17, C.white, { m: [0.35, 0, 0] })], 0.035);
    for (let i = 0; i < 3; i++) { const a = i * TAU / 3; g.add(new THREE.SphereGeometry(0.173, 10, 14, a, TAU / 6), { at: [-0.42, 0.17, 0.34], rot: [0.5, 0, 0.35], c: [C.red, C.yellow, C.blue][i], m: [0.3, 0, 0.02] }); }
    g.add(box(0.26, 0.17, 0.1, 0.035), { at: [0.36, 0.13, 0.36], rot: [0, -0.3, 0], c: ok(0.75, 0.13, 60), m: [0.35, 0, 0] }); g.add(cyl(0.05, 0.05, 0.02, 18), { at: [0.33, 0.13, 0.415], rot: [Math.PI / 2, 0, 0.3], c: C.ink, m: CLAY }); g.add(cyl(0.006, 0.006, 0.2, 6), { at: [0.45, 0.28, 0.32], rot: [0, 0, -0.35], c: C.stone, m: GOLD });
    return { parts: [{ g }, { g: can, at: [0, 0.82, -0.08], n: 'can' }], h: 1.4, anim: (o, k, t) => { o.can.rotation.set(0.17 + Math.sin(t * 1.3) * 0.02 + Math.sin(k * 24) * k * 0.13, k * k * 5, -0.13 + Math.cos(t) * 0.02); } };
  },
  drum() {
    const g = new Geo(), n = 12, skin = new Geo(), body = (y) => 0.36 + 0.1 * Math.sin((y / 0.78) * Math.PI);
    const pts = []; for (let i = 0; i <= 12; i++) pts.push([body(i / 12 * 0.78), i / 12 * 0.78 + 0.05]);
    g.add(lathe([[0, 0.05], [body(0), 0.05]], 36), { c: C.woodD, m: WOOD }); g.add(lathe([pts.at(-1), [0.34, 0.83], [0, 0.82]], 36), { c: C.woodD, m: WOOD });
    // 胴: ギザギザ模様の折れ目に頂点を合わせ、色の境目をくっきり出す
    { const zig = (u) => Math.abs(u - 0.5) * 0.2, dR = (y) => (body(y + 0.01) - body(y - 0.01)) / 0.02, reds = [ok(0.55, 0.15, 32), ok(0.49, 0.14, 30)]; for (let w = 0; w < 12; w++) for (const [b0, b1, z0, z1, rows, col] of [[0, 0.24, 0, 1, 4, reds[w % 2]], [0.24, 0.32, 1, 1, 1, C.teal], [0.32, 0.46, 1, 1, 2, C.yellow], [0.46, 0.78, 1, 0, 5, reds[w % 2]]]) { const P = [], N = [], I = [], k = 6; for (let q = 0; q <= rows; q++) for (let e = 0; e <= k; e++) { const u = e / k, a = (w + u) / 12 * TAU, y = lerp(b0 + zig(u) * z0, b1 + zig(u) * z1, q / rows), r = body(y), n = -dR(y), l = Math.hypot(1, n); P.push(Math.cos(a) * r, y + 0.05, Math.sin(a) * r); N.push(Math.cos(a) / l, n / l, Math.sin(a) / l); } for (let q = 0; q < rows; q++) for (let e = 0; e < k; e++) { const o = q * (k + 1) + e; I.push(o, o + k + 1, o + 1, o + 1, o + k + 1, o + k + 2); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); b.setIndex(I); g.add(b, { c: col, m: [0.5, 0, 0] }); } }
    for (const y of [0.1, 0.78]) g.add(torus(y > 0.5 ? 0.375 : 0.375, 0.04, TAU, 36), { at: [0, y, 0], rot: [Math.PI / 2, 0, 0], c: C.rope, m: [0.85, 0, 0] });
    for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 0.5) / n * TAU, a2 = (i + 1) / n * TAU; for (const [u, v, y0, y1] of [[a0, a1, 0.12, 0.76], [a1, a2, 0.76, 0.12]]) { const P = []; for (let k = 0; k <= 5; k++) { const t = k / 5, a = lerp(u, v, t), y = lerp(y0, y1, t), R = body(y - 0.05) + 0.018; P.push([Math.cos(a) * R, y, Math.sin(a) * R]); } g.add(tube(P, 0.012, 6, 5), { c: C.rope, m: [0.9, 0, 0] }); } }
    skin.add(lathe([[0, 0.03], [0.3, 0.028], [0.355, 0.012], [0.365, -0.03]], 36), { c: (p) => mixc(ok(0.93, 0.05, 78), ok(0.84, 0.085, 66), Math.hypot(p.x, p.z) < 0.15 ? 0.85 : 0), m: [0.82, 0, 0.1] });
    const mal = new Geo(); for (const s of [-1, 1]) mal.in({ at: [s * 0.2, 0, 0.02], rot: [0.25, s * -0.5, 0] }, (q) => { q.add(cyl(0.018, 0.022, 0.42, 8), { at: [0, 0.05, 0.12], rot: [1.35, 0, 0], c: C.woodL, m: WOOD }); q.add(ball(0.062, 12, 10), { at: [0, 0.1, -0.09], c: C.red, m: [0.8, 0, 0] }); });
    return { parts: [{ g: g.ground() }, { g: skin, at: [0, 0.83, 0], n: 'skin' }, { g: mal, at: [0, 0.89, 0], n: 'mal' }], h: 1.05, anim: (o, k) => { const b = Math.abs(Math.sin(k * 13)) * k; o.mal.position.y = 0.89 + b * 0.3; o.mal.rotation.x = -b * 0.7; o.skin.scale.y = 1 - b * 1.6; } };
  },
  bell() {
    const g = new Geo(), b = new Geo();
    for (const s of [-1, 1]) { g.add(box(0.13, 1.36, 0.13, 0.03), { at: [s * 0.47, 0.67, 0], rot: [0, 0, s * 0.05], c: planks(C.wood, C.woodL), m: WOOD }); g.add(box(0.2, 0.12, 0.52, 0.035), { at: [s * 0.49, 0.06, 0], c: C.woodD, m: WOOD }); g.add(box(0.07, 0.42, 0.07, 0.02), { at: [s * 0.485, 0.22, 0.13], rot: [-0.62, 0, 0], c: C.woodD, m: WOOD }); g.add(box(0.07, 0.42, 0.07, 0.02), { at: [s * 0.485, 0.22, -0.13], rot: [0.62, 0, 0], c: C.woodD, m: WOOD }); }
    g.add(box(1.22, 0.14, 0.16, 0.035), { at: [0, 1.32, 0], c: C.woodD, m: WOOD });
    for (const s of [-1, 1]) { g.add(ball(0.09, 16, 12), { at: [s * 0.62, 1.32, 0], c: C.red, m: [0.45, 0, 0] }); g.add(torus(0.075, 0.02, TAU, 16, 6), { at: [s * 0.44, 1.32, 0], rot: [0, Math.PI / 2, 0], c: C.rope, m: [0.9, 0, 0] }); }
    b.add(lathe([[0, 0.02], [0.1, 0.0], [0.17, -0.06], [0.205, -0.2], [0.235, -0.38], [0.31, -0.52], [0.345, -0.58], [0.335, -0.61], [0.29, -0.58], [0.2, -0.4], [0.15, -0.12], [0, -0.05]], 40), { c: (p) => (p.y < -0.44 && p.y > -0.49 ? C.goldD : p.y < -0.13 && p.y > -0.17 ? C.goldD : C.gold), m: GOLD });
    b.add(torus(0.055, 0.02, TAU, 18), { at: [0, 0.05, 0], c: C.goldD, m: GOLD }); b.add(ball(0.075), { at: [0, -0.63, 0], c: C.goldD, m: GOLD }); b.add(tube([[0, -0.68, 0], [0.01, -0.8, 0], [0, -0.92, 0]], 0.018, 8), { c: C.red, m: [0.8, 0, 0] }); b.add(ball(0.045), { at: [0, -0.95, 0], c: C.red, m: [0.8, 0, 0] });
    return { parts: [{ g: g.ground() }, { g: b, at: [0, 1.2, 0], n: 'b' }], h: 1.45, anim: (o, k, t) => { o.b.rotation.x = Math.sin(t * 0.8) * 0.02; o.b.rotation.z = Math.sin(k * 17) * k * 0.62; } };
  },
  boat() {
    const g = new Geo(), hull = [], ix = [], R = 14, S = 10, w = (t) => 0.31 * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(0.2 + t * 0.8))), 0.62), up0 = (t) => 0.1 * Math.pow(Math.abs(t - 0.45) * 2, 2.4) + 0.12 * Math.pow(clamp((t - 0.72) / 0.28), 2);
    const make = (inn) => { const p = [], id = []; for (let j = 0; j <= R; j++) for (let i = 0; i <= S; i++) { const t = j / R, u = i / S * 2 - 1, W = Math.max(0.004, w(t) - inn) , a = u * 1.45, up = up0(t); p.push((t - 0.5) * (1.5 - inn * 2.2), 0.42 * (1 - Math.cos(a) / 1) * 1.05 + up + inn * 0.8, Math.sin(a) / Math.sin(1.45) * W); } for (let j = 0; j < R; j++) for (let i = 0; i < S; i++) { const k = j * (S + 1) + i; inn ? id.push(k, k + 1, k + S + 1, k + 1, k + S + 2, k + S + 1) : id.push(k, k + S + 1, k + 1, k + 1, k + S + 1, k + S + 2); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(id); b.computeVertexNormals(); return b; };
    g.in({ at: [0, 0.075, 0.05], rot: [0.26, 0.42, 0.05] }, (q) => {
      q.add(make(0), { c: (p) => (p.y > 0.36 ? C.white : p.y > 0.29 ? C.red : mixc(C.blue, ok(0.5, 0.13, 248), Math.sin(p.y * 60) * 0.5 + 0.5)), m: [0.55, 0, 0] }); q.add(make(0.035), { c: (p) => mixc(C.woodL, C.wood, Math.sin(p.y * 55) * 0.5 + 0.4), m: WOOD });
      for (const s of [-1, 1]) { const P = []; for (let j = 0; j <= R; j++) { const t = j / R; P.push([(t - 0.5) * 1.5, 0.42 * (1 - Math.cos(1.45)) * 1.05 + up0(t), s * w(t)]); } q.add(tube(P, 0.032, 24, 8), { c: C.woodD, m: WOOD }); q.add(ball(0.034, 10, 8), { at: P[0], c: C.woodD, m: WOOD }); }
      { const Y = (a) => 0.441 * (1 - Math.cos(a)) + up0(0), sec = []; for (let i = 0; i <= 12; i++) { const a = (i / 6 - 1) * 1.45; sec.push([Math.sin(a) / Math.sin(1.45) * w(0), Y(a)]); } q.add(shape2(sec, 0.045, 0.008), { at: [-0.765, 0, 0], rot: [0, Math.PI / 2, 0], c: planks(C.woodD, C.wood), m: WOOD }); q.add(tube([[0.68, 0.16, 0], [0.75, 0.3, 0], [0.765, 0.5, 0], [0.76, 0.69, 0]], 0.036, 12, 8), { c: C.woodD, m: WOOD }); q.add(ball(0.045, 12, 9), { at: [0.76, 0.7, 0], c: C.red, m: [0.45, 0, 0] }); }
      { // 床。船べりの内側いっぱいに張り、下の砂が見えないようにする
        const Y = 0.155, P = [], I = [], half = (t) => Math.max(0.01, w(t) - 0.03) * Math.sin(Math.acos(clamp(1 - (Y - up0(t) - 0.028) / 0.441, -1, 1))) / Math.sin(1.45), n = 16; for (let k = 0; k <= n; k++) { const t = lerp(0.015, 0.86, k / n), h = half(t); for (let e = 0; e <= 12; e++) P.push((t - 0.5) * 1.42, Y, lerp(-h, h, e / 12)); } for (let k = 0; k < n; k++) for (let e = 0; e < 12; e++) { const o = k * 13 + e; I.push(o, o + 1, o + 13, o + 1, o + 14, o + 13); } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); b.computeVertexNormals(); q.add(b, { c: C.woodL, m: WOOD }); for (let i = -2; i <= 2; i++) q.add(box(0.98 - Math.abs(i) * 0.1, 0.01, 0.012, 0.004, 1), { at: [-0.08, Y + 0.003, i * 0.078], c: C.woodD, m: WOOD }); }
      for (const x of [-0.26, 0.22]) q.add(box(0.15, 0.035, 0.52, 0.012), { at: [x, 0.3, 0], c: C.woodL, m: WOOD });
      q.add(cyl(0.02, 0.02, 1.15, 8), { at: [0.1, 0.45, 0.1], rot: [0, 0.35, 1.45], c: C.woodL, m: WOOD }); q.add(box(0.26, 0.03, 0.13, 0.012), { at: [0.66, 0.5, -0.12], rot: [0, 0.35, -0.12], c: C.yellow, m: CLAY });
    });
    return { parts: [{ g: g.ground(), n: 'b' }], h: 0.7, anim: (o, k) => { o.b.rotation.z = Math.sin(k * 14) * k * 0.13; } };
  },
  mushroom() {
    const g = new Geo(), capG = new Geo(), cR = ok(0.63, 0.22, 25), cream = ok(0.95, 0.035, 80);
    g.sdf([cap(0, 0, 0, 0.02, 0.55, 0, 0.2, 0.15, cream, { m: [0.6, 0, 0.02] }), ell(0, 0.02, 0, 0.27, 0.1, 0.27, cream, { k: 0.1 }), ell(0.02, 0.47, 0, 0.25, 0.035, 0.25, ok(0.9, 0.05, 70), { k: 0.04 }),
      cap(0.47, 0, 0.2, 0.48, 0.17, 0.2, 0.07, 0.055, cream, { k: 0.03 }), cap(-0.42, 0, 0.3, -0.44, 0.13, 0.3, 0.06, 0.045, cream, { k: 0.03 })], 0.04);
    const mini = (x, y, z, r) => { g.add(new THREE.SphereGeometry(r, 18, 10, 0, TAU, 0, 1.7), { at: [x, y, z], s: [1, 0.8, 1], c: cR, m: [0.34, 0, 0.03] }); for (let i = 0; i < 4; i++) g.add(ball(r * 0.2, 8, 6), { at: [x + Math.cos(i * 1.7) * r * 0.62, y + r * 0.62, z + Math.sin(i * 1.7) * r * 0.62], s: [1, 0.5, 1], c: C.white, m: CLAY }); };
    mini(0.48, 0.17, 0.2, 0.16); mini(-0.44, 0.14, 0.3, 0.125);
    capG.sdf([ell(0, 0.13, 0, 0.58, 0.36, 0.56, cR, { m: [0.3, 0, 0.03] }), ell(0, -0.13, 0, 0.62, 0.2, 0.6, cream, { sub: 1, k: 0.07, m: [0.7, 0, 0] })], 0.045);
    for (const [a, e, r] of [[0.3, 0.55, 0.105], [1.5, 0.6, 0.12], [2.7, 0.5, 0.1], [3.9, 0.62, 0.115], [5.1, 0.56, 0.1], [0.9, 1.1, 0.09], [3.2, 1.12, 0.1], [2.0, 0.22, 0.075], [4.5, 0.2, 0.08], [5.8, 0.18, 0.075], [0.9, 0.2, 0.07]]) { const n = new THREE.Vector3(Math.cos(a) * Math.cos(e) / 0.58, Math.sin(e) / 0.36, Math.sin(a) * Math.cos(e) / 0.56).normalize(), q = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), n)); capG.add(ball(r, 16, 8), { at: [Math.cos(a) * Math.cos(e) * 0.575, 0.13 + Math.sin(e) * 0.355, Math.sin(a) * Math.cos(e) * 0.555], rot: [q.x, q.y, q.z], s: [1, 0.32, 1], c: C.white, m: [0.45, 0, 0.06] }); }
    return { parts: [{ g: g.ground() }, { g: capG, at: [0.02, 0.58, 0], n: 'c' }], h: 1.05, anim: (o, k, t) => { const s = Math.sin(k * 20) * k * 0.28 + Math.sin(t * 1.4) * 0.012; o.c.scale.set(1 + s, 1 - s * 1.2, 1 + s); o.c.position.y = 0.58 - s * 0.12; } };
  },
  frog() {
    const g = new Geo(), f = new Geo(), r = rand(8), gr = ok(0.74, 0.19, 135), grD = ok(0.6, 0.17, 140), bel = ok(0.93, 0.09, 110);
    g.add(cyl(0.56, 0.52, 0.06, 40), { at: [0, 0.045, 0], c: (p) => mixc(ok(0.72, 0.11, 200), ok(0.5, 0.1, 215), Math.hypot(p.x, p.z) < 0.4 ? 0.7 : 0), m: [0.06, 0, 0.05] });
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + r() * 0.12, s = 0.09 + r() * 0.05; g.sdf([ell(Math.cos(a) * 0.6, 0.05, Math.sin(a) * 0.55, s * 1.25, s * 0.85, s, mixc(C.stone, C.stoneD, r()), { rot: [0, -a + 1.5, 0], m: [0.8, 0, 0] })], 0.045, 0.02); }
    const pad = (x, z, R, a) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, R, 0.25, TAU - 0.25, false); s.lineTo(0, 0); g.add(new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 20 }), { at: [x, 0.085, z], rot: [-Math.PI / 2, 0, a], c: (p) => mixc(grD, ok(0.8, 0.17, 125), Math.hypot(p.x, p.y) / R * 0.8), m: [0.4, 0, 0] }); };
    pad(-0.02, -0.02, 0.31, 0.5); pad(0.36, 0.22, 0.13, 2.2); pad(-0.38, 0.2, 0.12, 4);
    for (let i = 0; i < 6; i++) g.add(ball(0.05, 8, 6), { at: [0.36 + Math.cos(i) * 0.045, 0.14, 0.22 + Math.sin(i) * 0.045], rot: [0, -i, 0.9], s: [1.3, 0.4, 0.7], c: C.pink, m: [0.6, 0, 0.05] }); g.add(ball(0.03, 8, 6), { at: [0.36, 0.155, 0.22], c: C.yellow, m: CLAY });
    f.sdf([ell(0, 0.19, 0, 0.215, 0.17, 0.19, gr, { m: [0.24, 0, 0.02] }), ell(0, 0.32, 0.03, 0.2, 0.135, 0.17, gr, { k: 0.09, m: [0.24, 0, 0.02] }), sph(-0.115, 0.43, 0.05, 0.082, gr, { k: 0.04, m: [0.24, 0, 0.02] }), sph(0.115, 0.43, 0.05, 0.082, gr, { k: 0.04, m: [0.24, 0, 0.02] }),
      cap(-0.2, 0.1, -0.02, -0.25, 0.04, 0.12, 0.085, 0.05, gr, { k: 0.04 }), cap(0.2, 0.1, -0.02, 0.25, 0.04, 0.12, 0.085, 0.05, gr, { k: 0.04 }), cap(-0.1, 0.14, 0.14, -0.12, 0.02, 0.22, 0.045, 0.04, gr, { k: 0.03 }), cap(0.1, 0.14, 0.14, 0.12, 0.02, 0.22, 0.045, 0.04, gr, { k: 0.03 }),
      ell(0, 0.16, 0.17, 0.14, 0.13, 0.09, bel, { paint: 1, soft: 0.06, m: [0.3, 0, 0.02] }), ell(0, 0.265, 0.19, 0.15, 0.045, 0.1, bel, { paint: 1, soft: 0.05, m: [0.3, 0, 0.02] }), sph(-0.15, 0.31, 0.17, 0.035, C.pink, { paint: 1, soft: 0.04 }), sph(0.15, 0.31, 0.17, 0.035, C.pink, { paint: 1, soft: 0.04 }), sph(0, 0.35, -0.12, 0.05, grD, { paint: 1, soft: 0.03 }), sph(0.1, 0.24, -0.15, 0.045, grD, { paint: 1, soft: 0.03 }), sph(-0.12, 0.22, -0.13, 0.04, grD, { paint: 1, soft: 0.03 })], 0.026, 0.09);
    for (const s of [-1, 1]) { f.add(ball(0.058, 16, 12), { at: [s * 0.12, 0.445, 0.09], c: C.white, m: EYE }); f.add(ball(0.04, 14, 10), { at: [s * 0.121, 0.447, 0.118], c: C.ink, m: EYE }); f.add(ball(0.013, 8, 6), { at: [s * 0.121 + 0.014, 0.466, 0.15], c: C.white, m: [0.1, 0, 0.5] }); }
    f.add(tube([[-0.12, 0.3, 0.165], [-0.06, 0.282, 0.2], [0, 0.277, 0.21], [0.06, 0.282, 0.2], [0.12, 0.3, 0.165]], 0.008, 14, 6), { c: C.ink, m: CLAY });
    const sac = new Geo().add(ball(0.09, 16, 12), { c: bel, m: [0.2, 0, 0.05] });
    return { parts: [{ g }, { g: f, at: [-0.02, 0.09, -0.02], n: 'f' }, { g: sac, at: [-0.02, 0.29, 0.14], n: 's' }], h: 0.75, anim: (o, k, t) => { const j = Math.abs(Math.sin(k * 9.4)) * k; o.f.position.y = 0.09 + j * 0.34; o.f.scale.set(1 + j * 0.02 + Math.sin(t * 2.3) * 0.012, 1 + Math.sin(t * 2.3 + 1) * 0.02 - j * 0.05, 1); const z = k > 0 ? Math.abs(Math.sin(k * 18.8)) * Math.min(1, k * 3) : Math.max(0, Math.sin(t * 2.3)) * 0.12; o.s.scale.setScalar(0.35 + z); o.s.position.y = 0.29 + j * 0.34; o.s.position.z = 0.14 + z * 0.06; } };
  },
  parrot() {
    const g = new Geo(), p = new Geo(), wl = new Geo(), R = ok(0.63, 0.22, 27), B = ok(0.55, 0.17, 255), Y = C.yellow;
    g.sdf([cap(0, 0, 0, 0.03, 0.72, 0, 0.09, 0.06, C.wood, { m: WOOD }), cap(0.02, 0.62, 0, -0.42, 0.74, 0.02, 0.05, 0.035, C.wood, { k: 0.06, m: WOOD }), cap(0.02, 0.68, 0, 0.42, 0.72, 0.02, 0.05, 0.035, C.wood, { k: 0.06, m: WOOD }), cap(0, 0.02, 0, 0.18, -0.02, 0.1, 0.06, 0.03, C.wood, { k: 0.07 }), cap(0, 0.02, 0, -0.17, -0.02, 0.1, 0.06, 0.03, C.wood, { k: 0.07 })], 0.042);
    for (const [x, y, a] of [[-0.44, 0.78, 0.6], [-0.36, 0.7, 2.4], [0.44, 0.76, -0.4], [0.36, 0.67, 3.6]]) g.add(ball(0.09, 10, 8), { at: [x, y, 0.03], rot: [0.4, 0, a], s: [1.25, 0.28, 0.62], c: C.leafL, m: [0.5, 0, 0.02] });
    g.add(cyl(0.12, 0.09, 0.08, 18), { at: [0.27, 0.56, 0.08], c: C.teal, m: [0.3, 0, 0] }); g.add(ball(0.09, 12, 8), { at: [0.27, 0.59, 0.08], s: [1, 0.5, 1], c: C.woodL, m: [0.9, 0, 0] });
    p.sdf([ell(0, 0.2, 0, 0.155, 0.22, 0.145, R, { rot: [0.18, 0, 0] }), sph(0, 0.43, 0.05, 0.145, R, { k: 0.08 }), ell(0, -0.02, -0.13, 0.075, 0.24, 0.045, R, { rot: [0.35, 0, 0], k: 0.05 }), ell(0, -0.17, -0.2, 0.055, 0.17, 0.03, B, { rot: [0.35, 0, 0], k: 0.05 }), cap(0, 0.57, 0.02, 0, 0.66, -0.07, 0.035, 0.015, Y, { k: 0.04 }), cap(0.02, 0.56, -0.02, 0.03, 0.61, -0.12, 0.03, 0.012, R, { k: 0.04 }),
      ell(0, 0.18, 0.14, 0.1, 0.15, 0.07, Y, { paint: 1, soft: 0.06 }), sph(-0.095, 0.43, 0.14, 0.06, C.white, { paint: 1, soft: 0.02 }), sph(0.095, 0.43, 0.14, 0.06, C.white, { paint: 1, soft: 0.02 })], 0.026, 0.09);
    p.sdf([cap(0, 0.425, 0.17, 0, 0.36, 0.255, 0.062, 0.022, ok(0.87, 0.1, 80), { m: [0.25, 0, 0] }), cap(0, 0.385, 0.16, 0, 0.345, 0.2, 0.045, 0.02, C.ink, { k: 0.01, m: [0.3, 0, 0] })], 0.02, 0.05);
    for (const s of [-1, 1]) { p.add(ball(0.03, 12, 10), { at: [s * 0.108, 0.445, 0.155], c: C.ink, m: EYE }); p.add(ball(0.01, 6, 5), { at: [s * 0.108 + 0.01, 0.458, 0.18], c: C.white, m: [0.1, 0, 0.5] }); p.add(tube([[s * 0.06, 0.02, 0.05], [s * 0.065, -0.02, 0.07], [s * 0.065, -0.05, 0.05]], 0.02, 6, 6), { c: C.goldD, m: CLAY }); }
    wl.sdf([ell(0, -0.12, 0, 0.045, 0.2, 0.1, B, { rot: [0.15, 0, 0] }), ell(0, -0.02, 0.01, 0.055, 0.1, 0.09, R, { k: 0.06 }), ell(0, -0.1, 0.02, 0.06, 0.05, 0.12, Y, { paint: 1, soft: 0.03 })], 0.026, 0.06);
    const S = 1.18;
    return { parts: [{ g: g.ground() }, { g: p, at: [-0.02, 0.74, 0.03], s: S, n: 'p', kids: [{ g: wl, at: [0.155, 0.31, -0.01], n: 'w1' }, { g: wl, at: [-0.155, 0.31, -0.01], n: 'w2' }] }], h: 1.45, anim: (o, k, t) => { const f = Math.abs(Math.sin(k * 20)) * Math.min(1, k * 2); o.w1.rotation.z = 0.12 + f * 1.9; o.w2.rotation.z = -0.12 - f * 1.9; o.p.position.y = 0.74 + f * 0.1; o.p.rotation.y = Math.sin(t * 0.7) * 0.3; o.p.rotation.z = Math.sin(t * 1.9) * 0.05; } };
  },
  windmill() {
    const g = new Geo(), w = new Geo(), cols = [C.red, C.yellow, C.teal, ok(0.7, 0.16, 330)];
    g.add(cyl(0.055, 0.075, 1.3, 14), { at: [0, 0.64, 0], c: (p) => (Math.floor((p.y + Math.atan2(p.z, p.x) / TAU * 0.26 + 3) / 0.13) % 2 ? C.white : ok(0.72, 0.14, 230)), m: [0.4, 0, 0] });
    g.sdf([ell(0, 0.02, 0, 0.3, 0.12, 0.28, C.stone, { m: [0.85, 0, 0] }), ell(0.18, 0.02, 0.14, 0.14, 0.1, 0.12, C.stoneD, { k: 0.05, m: [0.85, 0, 0] }), ell(-0.2, 0.02, 0.1, 0.13, 0.09, 0.12, C.stone, { k: 0.05, m: [0.85, 0, 0] })], 0.05); g.add(ball(0.075), { at: [0, 1.32, 0], c: C.gold, m: GOLD });
    for (let i = 0; i < 4; i++) w.in({ rot: [0, 0, i * Math.PI / 2] }, (q) => {
      const n = 8, p = [], ix = []; // 紙を折り返した風車の羽根
      for (let j = 0; j <= n; j++) for (let k = 0; k <= n; k++) { const u = j / n, v = k / n, x = 0.6 * u, y = 0.6 * u * v * 0.92, fold = v * u; p.push(x * (1 - 0.18 * v), y, 0.03 + 0.24 * Math.sin(fold * 2.6) * (1 - 0.35 * u)); }
      for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { const a = j * (n + 1) + k; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); q.add(b, { c: (e) => mixc(cols[i], C.white, e.y > e.x * 0.84 ? 0.75 : 0), m: [0.5, 0, 0.06] });
    });
    w.add(ball(0.07), { at: [0, 0, 0.11], c: C.gold, m: GOLD }); w.add(cyl(0.018, 0.018, 0.2, 8), { at: [0, 0, 0.02], rot: [Math.PI / 2, 0, 0], c: C.goldD, m: GOLD });
    return { parts: [{ g: g.ground() }, { g: w, at: [0, 1.32, 0.1], n: 'w', rot: [-0.32, 0, 0] }], h: 1.9, spin: 0, anim: (o, k, t, dt) => { o.v = (o.v || 0.7) + k * dt * 40; o.v = lerp(o.v, 0.7, dt * 1.2); o.a = (o.a || 0) - o.v * dt; o.w.rotation.z = o.a; } };
  },
  statue() {
    const g = new Geo(), s = ok(0.72, 0.055, 65), d = ok(0.56, 0.06, 50), M = [0.88, 0, 0], h = new Geo();
    g.add(box(0.96, 0.16, 0.76, 0.05), { at: [0, 0.07, 0], c: d, m: M });
    h.sdf([rbox(0, 0.5, 0, 0.33, 0.5, 0.26, 0.16, s, { m: M }), rbox(0, 0.93, 0.02, 0.36, 0.13, 0.28, 0.07, s, { k: 0.07, m: M }), ell(0, 0.13, 0.05, 0.36, 0.17, 0.27, s, { k: 0.12, m: M }), rbox(0, 0.72, 0.24, 0.31, 0.05, 0.075, 0.035, s, { k: 0.06, m: M }), cap(0, 0.66, 0.25, 0, 0.47, 0.34, 0.05, 0.09, s, { k: 0.07, m: M }), rbox(-0.37, 0.56, -0.02, 0.05, 0.17, 0.08, 0.04, s, { k: 0.05, m: M }), rbox(0.37, 0.56, -0.02, 0.05, 0.17, 0.08, 0.04, s, { k: 0.05, m: M }),
      ell(-0.155, 0.585, 0.295, 0.085, 0.055, 0.05, s, { sub: 1, k: 0.04, m: M }), ell(0.155, 0.585, 0.295, 0.085, 0.055, 0.05, s, { sub: 1, k: 0.04, m: M }), fn((x, y, z) => { const c = Math.hypot(x, y - 0.52), a = Math.atan2(y - 0.52, x); return a < -0.55 && a > -2.6 ? Math.hypot(c - 0.26, z - 0.3) - 0.026 : 0.2; }, [-0.3, 0.2, 0.2, 0.3, 0.5, 0.36], s, { sub: 1, k: 0.03, m: M }),
      fn((x, y, z) => (0.985 - y) * 0.9 + 0.035 * Math.sin(x * 11 + 1) + 0.025 * Math.sin(z * 14 + x * 5), [0, 0, 0, 0, 0, 0], C.moss, { paint: 1, soft: 0.07, m: [0.95, 0, 0] }), sph(0.32, 0.86, 0.2, 0.1, C.moss, { paint: 1, soft: 0.07, m: [0.95, 0, 0] }), sph(-0.35, 0.1, 0.2, 0.13, C.moss, { paint: 1, soft: 0.08, m: [0.95, 0, 0] })], 0.036, 0.16);
    for (const e of [-1, 1]) h.add(ball(0.035, 12, 9), { at: [e * 0.155, 0.583, 0.278], c: C.ink, m: [0.3, 0, 0] });
    return { parts: [{ g: g.ground() }, { g: h, at: [0, 0.12, 0], n: 'h' }], h: 1.25, anim: (o, k) => { const b = Math.abs(Math.sin(k * 9.4)) * k; o.h.position.y = 0.12 + b * 0.12; o.h.rotation.z = Math.sin(k * 9.4) * k * 0.1; o.h.scale.set(1 + b * 0.03, 1 - b * 0.03, 1); } };
  },
  pillar() {
    const g = new Geo(), s = ok(0.86, 0.035, 80), d = ok(0.68, 0.05, 60), M = [0.8, 0, 0], col = (x, z, H, R, br, seed) => {
      g.add(box(R * 2.7, 0.12, R * 2.7, 0.035), { at: [x, 0.06, z], c: d, m: M }); g.add(torus(R * 1.06, 0.045, TAU, 30), { at: [x, 0.15, z], rot: [Math.PI / 2, 0, 0], c: s, m: M });
      const n = 40, rows = 14, p = [], ix = [];
      for (let j = 0; j <= rows; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, jag = br ? 0.13 * Math.cos(a - 2.2) + 0.045 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 7) : 0, y = Math.min(j / rows, 1) * (H + jag), r = R * (1 - 0.1 * j / rows) * (1 - 0.075 * Math.abs(Math.sin(a * 6))); p.push(Math.cos(a) * r, y, -Math.sin(a) * r); }
      for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + 1, a + n + 1, a + 1, a + n + 2, a + n + 1); }
      const c = p.length / 3; p.push(0, H - 0.02, 0); for (let i = 0; i < n; i++) ix.push(rows * (n + 1) + i, rows * (n + 1) + i + 1, c);
      const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); b.setIndex(ix); b.computeVertexNormals(); g.add(b, { at: [x, 0.15, z], c: (q) => mixc(s, d, (0.5 + 0.5 * Math.sin(Math.atan2(q.z, q.x) * 12)) * 0.35 + (q.y > H - 0.06 ? 0.3 : 0)), m: M });
    };
    col(-0.2, -0.08, 1.22, 0.2, false, 1); g.add(torus(0.215, 0.05, TAU, 30), { at: [-0.2, 1.38, -0.08], rot: [Math.PI / 2, 0, 0], c: s, m: M }); g.add(box(0.62, 0.14, 0.56, 0.035), { at: [-0.2, 1.49, -0.08], c: s, m: M }); g.add(box(0.5, 0.07, 0.44, 0.025), { at: [-0.2, 1.6, -0.08], c: d, m: M });
    col(0.36, 0.16, 0.46, 0.165, true, 5);
    g.add(cyl(0.15, 0.155, 0.36, 24), { at: [-0.18, 0.15, 0.44], rot: [0, 0.5, Math.PI / 2], c: s, m: M });
    const ivy = []; for (let i = 0; i <= 22; i++) { const t = i / 22, a = t * 8 + 0.4; ivy.push([-0.2 + Math.cos(a) * 0.215, 0.2 + t * 1.15, -0.08 + Math.sin(a) * 0.215]); } g.add(tube(ivy, 0.014, 60, 5), { c: C.leaf, m: CLAY });
    ivy.forEach((q, i) => { if (i % 1 === 0) g.add(ball(0.062, 8, 6), { at: q, rot: [i, i * 2, i * 0.7], s: [1.2, 0.3, 0.85], c: i % 2 ? C.leafL : C.green, m: [0.5, 0, 0.02] }); });
    return { parts: [{ g: g.ground(), n: 'g' }], h: 1.7, anim: (o, k) => { o.g.rotation.z = Math.sin(k * 24) * k * 0.05; } };
  },
  geyser() {
    const g = new Geo(), a = ok(0.66, 0.1, 45), b = ok(0.87, 0.07, 75), cr = ok(0.95, 0.03, 90), L = (p) => { const y = p.y; return y > 0.34 ? cr : mixc(a, b, 0.5 + 0.5 * Math.sin(y * 42)); };
    const pts = [[0.62, -0.05]]; for (let i = 0; i <= 5; i++) { const y = i / 5 * 0.38, r = lerp(0.6, 0.27, Math.pow(i / 5, 0.75)); pts.push([r, y], [r - 0.035, y + 0.035]); } pts.push([0.19, 0.4], [0.17, 0.3], [0, 0.29]);
    const lg = lathe(pts, 44), P = lg.attributes.position; for (let i = 0; i < P.count; i++) { const an = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + 0.07 * Math.sin(an * 5 + 1) + 0.045 * Math.sin(an * 9); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } lg.computeVertexNormals(); { const N = lg.attributes.normal, m = pts.length, v = new THREE.Vector3(), q = new THREE.Vector3(); for (let i = 0; i < m; i++) { v.fromBufferAttribute(N, i).add(q.fromBufferAttribute(N, 44 * m + i)).normalize(); N.setXYZ(i, v.x, v.y, v.z); N.setXYZ(44 * m + i, v.x, v.y, v.z); } }
    g.add(lg, { c: L, m: [0.55, 0, 0] }); g.add(cyl(0.2, 0.2, 0.02, 28), { at: [0, 0.335, 0], c: ok(0.75, 0.13, 210), m: [0.05, 0, 0.25] });
    for (const [x, z, r] of [[0.46, 0.33, 0.13], [-0.5, 0.26, 0.11]]) { g.add(cyl(r * 1.25, r * 1.5, 0.09, 24), { at: [x, 0.03, z], c: b, m: CLAY }); g.add(cyl(r, r, 0.02, 24), { at: [x, 0.07, z], c: ok(0.75, 0.13, 210), m: [0.05, 0, 0.25] }); }
    const jet = new Geo().sdf([cap(0, 0, 0, 0, 0.75, 0, 0.12, 0.09, ok(0.93, 0.05, 210), { m: [0.1, 0, 0.35] }), sph(0, 0.85, 0, 0.19, ok(0.98, 0.02, 210), { k: 0.1, m: [0.2, 0, 0.35] }), sph(0.15, 0.74, 0.05, 0.12, ok(0.97, 0.02, 210), { k: 0.07, m: [0.2, 0, 0.35] }), sph(-0.15, 0.76, 0.02, 0.12, ok(0.97, 0.02, 210), { k: 0.07, m: [0.2, 0, 0.35] }), sph(0.03, 0.72, 0.15, 0.11, ok(0.97, 0.02, 210), { k: 0.07, m: [0.2, 0, 0.35] })], 0.05);
    return { parts: [{ g: g.ground(0, 0.2, 0.25) }, { g: jet, at: [0, 0.3, 0], n: 'j' }], h: 0.6, steam: true, anim: (o, k, t) => { const u = k > 0 ? Math.sin(Math.min(1, (1 - k) * 1.25) * Math.PI) : 0, w = 0.13 + 0.04 * Math.sin(t * 5); o.j.scale.set(0.6 + u * 0.6 + Math.sin(t * 31) * 0.03 * u, Math.max(w, u * 1.35), 0.6 + u * 0.6); } };
  },
  lighthouse() {
    const g = new Geo(), lamp = new Geo(), W = C.white, R = ok(0.6, 0.2, 25);
    g.sdf([ell(0, 0.02, 0, 0.56, 0.17, 0.5, C.stone, { m: [0.85, 0, 0] }), ell(0.32, 0.03, 0.22, 0.2, 0.14, 0.17, C.stoneD, { k: 0.05, m: [0.85, 0, 0] }), ell(-0.36, 0.02, 0.2, 0.18, 0.13, 0.16, C.stone, { k: 0.05, m: [0.85, 0, 0] })], 0.055);
    g.add(new THREE.CylinderGeometry(0.21, 0.33, 1.35, 36, 30), { at: [0, 0.8, 0], c: (p) => (Math.floor((p.y + 0.675) / 0.27) % 2 ? R : W), m: [0.4, 0, 0.03] });
    g.add(cyl(0.33, 0.27, 0.07, 32), { at: [0, 1.5, 0], c: C.ink, m: CLAY }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.add(cyl(0.011, 0.011, 0.15, 6), { at: [Math.cos(a) * 0.3, 1.6, Math.sin(a) * 0.3], c: W, m: CLAY }); } g.add(torus(0.3, 0.014, TAU, 32, 6), { at: [0, 1.67, 0], rot: [Math.PI / 2, 0, 0], c: W, m: CLAY });
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.add(cyl(0.016, 0.016, 0.26, 6), { at: [Math.cos(a) * 0.175, 1.66, Math.sin(a) * 0.175], c: C.ink, m: CLAY }); }
    g.add(lathe([[0, 0.24], [0.03, 0.21], [0.12, 0.12], [0.25, 0], [0, 0]], 30), { at: [0, 1.79, 0], c: R, m: [0.4, 0, 0] }); g.add(ball(0.04), { at: [0, 2.05, 0], c: C.gold, m: GOLD });
    g.add(shape2([[-0.09, 0], [0.09, 0], [0.09, 0.2], [0.05, 0.27], [-0.05, 0.27], [-0.09, 0.2]], 0.04, 0.01), { at: [0, 0.16, 0.3], rot: [-0.09, 0, 0], c: C.woodD, m: WOOD }); for (const y of [0.72, 1.12]) g.add(cyl(0.062, 0.062, 0.05, 20), { at: [0, y, 0.265 - (y - 0.72) * 0.09], rot: [Math.PI / 2 - 0.09, 0, 0], c: ok(0.82, 0.16, 72), m: [0.3, 0, 0.3] });
    lamp.add(cyl(0.135, 0.135, 0.22, 20), { c: ok(0.88, 0.16, 82), m: [0.3, 0, 0.5] });
    return { parts: [{ g: g.ground() }, { g: lamp, at: [0, 1.66, 0], n: 'l' }], h: 2.15, beam: 1.66, anim: (o, k) => { o.l.scale.setScalar(1 + Math.sin(k * 20) * k * 0.2); } };
  },
  owl() {
    const g = new Geo(), o = new Geo(), wg = new Geo(), B = ok(0.6, 0.12, 300), BL = ok(0.74, 0.1, 305), F = ok(0.93, 0.045, 80);
    g.sdf([cap(0, 0, 0, 0, 0.4, 0, 0.32, 0.27, C.wood, { m: WOOD }), rbox(0, 0.62, 0, 0.6, 0.17, 0.6, 0.01, C.woodL, { sub: 1, k: 0.03, m: WOOD }), cap(0.2, 0.05, 0.12, 0.46, -0.02, 0.28, 0.1, 0.05, C.wood, { k: 0.09, m: WOOD }), cap(-0.2, 0.05, 0.14, -0.42, -0.02, 0.3, 0.1, 0.05, C.wood, { k: 0.09, m: WOOD }), cap(0.05, 0.05, -0.2, 0.1, -0.02, -0.46, 0.1, 0.05, C.wood, { k: 0.09, m: WOOD }), cap(0.24, 0.28, 0.08, 0.42, 0.44, 0.1, 0.06, 0.045, C.wood, { k: 0.06, m: WOOD })], 0.045);
    for (const r of [0.07, 0.13, 0.19, 0.24]) g.add(torus(r, 0.008, TAU, 26, 5), { at: [0, 0.447, 0], rot: [Math.PI / 2, 0, 0], c: C.wood, m: WOOD });
    for (const [x, y, z, r] of [[0.33, 0.05, -0.2, 0.07], [0.4, 0.03, -0.1, 0.05]]) { g.add(cyl(0.02, 0.025, 0.12, 8), { at: [x, y + 0.04, z], c: F, m: CLAY }); g.add(new THREE.SphereGeometry(r, 14, 8, 0, TAU, 0, 1.6), { at: [x, y + 0.09, z], c: ok(0.8, 0.13, 190), m: [0.4, 0, 0.8] }); }
    o.sdf([ell(0, 0.26, 0, 0.235, 0.27, 0.205, B), ell(0, 0.5, 0.02, 0.24, 0.185, 0.19, B, { k: 0.1 }), cap(-0.14, 0.61, 0.03, -0.22, 0.75, 0.04, 0.06, 0.018, B, { k: 0.06 }), cap(0.14, 0.61, 0.03, 0.22, 0.75, 0.04, 0.06, 0.018, B, { k: 0.06 }), ell(0, 0.08, -0.2, 0.09, 0.06, 0.14, B, { k: 0.06, rot: [-0.4, 0, 0] }),
      ell(0, 0.23, 0.19, 0.155, 0.19, 0.09, F, { paint: 1, soft: 0.05 }), sph(-0.1, 0.505, 0.18, 0.108, F, { paint: 1, soft: 0.03 }), sph(0.1, 0.505, 0.18, 0.108, F, { paint: 1, soft: 0.03 }), ...[[-0.06, 0.27], [0.06, 0.27], [0, 0.2], [-0.09, 0.17], [0.09, 0.17], [0, 0.32]].map(([x, y]) => ell(x, y, 0.2, 0.025, 0.018, 0.05, BL, { paint: 1, soft: 0.02 }))], 0.028, 0.1);
    for (const s of [-1, 1]) { o.add(ball(0.077, 18, 14), { at: [s * 0.1, 0.512, 0.165], s: [1, 1, 0.55], c: ok(0.88, 0.16, 88), m: [0.1, 0, 0.35] }); o.add(ball(0.05, 16, 12), { at: [s * 0.098, 0.512, 0.187], s: [1, 1, 0.55], c: C.ink, m: EYE }); o.add(ball(0.015, 8, 6), { at: [s * 0.098 + 0.018, 0.532, 0.212], c: C.white, m: [0.1, 0, 0.6] }); for (const q of [-0.04, 0, 0.04]) o.add(ball(0.026, 8, 6), { at: [s * 0.09 + q, 0.012, 0.17], s: [0.8, 0.7, 1.4], c: C.goldD, m: CLAY }); }
    o.add(new THREE.ConeGeometry(0.036, 0.085, 10), { at: [0, 0.462, 0.215], rot: [2.75, 0, 0], c: C.gold, m: [0.35, 0, 0] });
    wg.sdf([ell(0, -0.14, 0, 0.05, 0.2, 0.125, ok(0.5, 0.11, 295), { rot: [0.12, 0, 0] })], 0.03, 0.05);
    return { parts: [{ g: g.ground() }, { g: o, at: [0, 0.44, 0.01], n: 'o', kids: [{ g: wg, at: [0.235, 0.37, 0], n: 'w1' }, { g: wg, at: [-0.235, 0.37, 0], n: 'w2' }] }], h: 1.25, anim: (p, k, t) => { const f = Math.abs(Math.sin(k * 12.6)) * k; p.w1.rotation.z = 0.12 + f * 1.4; p.w2.rotation.z = -0.12 - f * 1.4; p.o.scale.y = 1 + Math.sin(t * 1.6) * 0.015 + f * 0.08; p.o.rotation.y = Math.sin(t * 0.5) * 0.22; } };
  },
  crystal() {
    const g = new Geo(), a = ok(0.76, 0.135, 210), b = ok(0.62, 0.2, 322), r = rand(12);
    g.sdf([ell(0, 0.0, 0, 0.5, 0.17, 0.44, ok(0.45, 0.05, 280), { m: [0.85, 0, 0] }), ell(0.3, 0.02, 0.2, 0.19, 0.11, 0.17, ok(0.5, 0.05, 280), { k: 0.05, m: [0.85, 0, 0] })], 0.055);
    const shard = (x, z, H, R, rx, rz, c0, c1) => { const n = 6, p = [], pt = (i, y, rr) => [Math.cos(i / n * TAU) * rr, y, Math.sin(i / n * TAU) * rr], tri = (...q) => q.forEach((v) => p.push(...v)); for (let i = 0; i < n; i++) { const A = pt(i, 0, R * 0.75), B = pt(i + 1, 0, R * 0.75), A2 = pt(i, H * 0.72, R), B2 = pt(i + 1, H * 0.72, R), T = [R * 0.15, H, 0]; tri(A, A2, B, B, A2, B2); tri(A2, T, B2); } const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.computeVertexNormals(); g.add(e, { at: [x, 0.05, z], rot: [rx, r() * 3, rz], c: (q, nn) => mixc(mixc(c0, c1, q.y / H), C.white, 0.08 * Math.abs(nn.x) + (q.y > H * 0.9 ? 0.12 : 0)), m: (q) => [0.12, 0, 0.04 + 0.13 * q.y / H] }); };
    shard(0, -0.02, 1.0, 0.17, 0.05, 0.06, b, a); shard(0.24, 0.06, 0.66, 0.125, 0.15, -0.42, b, a); shard(-0.25, 0.06, 0.74, 0.13, 0.12, 0.4, a, b); shard(0.05, 0.25, 0.46, 0.105, 0.55, -0.08, a, b); shard(-0.16, 0.27, 0.34, 0.08, 0.6, 0.4, b, a); shard(0.3, 0.26, 0.3, 0.075, 0.5, -0.6, a, b);
    return { parts: [{ g: g.ground(0, 0.12, 0.2), n: 'g' }], h: 1.0, light: [ok(0.75, 0.16, 210), 0.9], anim: (o, k, t) => { const s = 1 + Math.sin(k * 26) * k * 0.06; o.g.scale.set(s, s, s); } };
  },
};

const cache = {};
let shared;
export const lmMaterial = () => (shared ||= uber({ side: THREE.DoubleSide }));
function part(p, o, mat) {
  const m = new THREE.Mesh(p.geo ||= p.g.build(), mat); m.castShadow = m.receiveShadow = true;
  if (p.at) m.position.set(...p.at); if (p.rot) m.rotation.set(...p.rot); if (p.s) m.scale.setScalar(p.s); if (p.n) o[p.n] = m;
  for (const k of p.kids || []) m.add(part(k, o, mat)); return m;
}
// 目印を1つ置く。poke() で動き、update() で息づく。
export function makeLandmark(type) {
  const def = (cache[type] ||= MAKE[type]()), group = new THREE.Group(), o = {}, phase = Math.random() * 9;
  for (const p of def.parts) group.add(part(p, o, lmMaterial()));
  const L = { type, group, h: def.h, def, k: 0, poke() { L.k = 1; }, update(dt, t) { L.k = Math.max(0, L.k - dt / 1.25); def.anim(o, L.k > 0 ? ease.io(L.k) : 0, t + phase, dt); const q = L.k > 0.82 ? Math.sin((1 - L.k) / 0.18 * Math.PI) : 0; group.scale.set(1 + q * 0.1, 1 - q * 0.12, 1 + q * 0.1); } };
  L.update(0, 0); return L;
}
export const TYPES = Object.keys(MAKE);
