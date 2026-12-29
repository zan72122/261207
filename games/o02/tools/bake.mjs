import { writeFileSync } from 'fs';
import { sphere, ell, cap, smin, smax, rotX, rotZ, noise, fbm, hex, cmix, ss, cl, mix, len, mesh, pack } from './sdf.mjs';
const out = {};
const add = (name, o) => { const t = Date.now(), m = mesh(o); out[name] = pack(m); console.log(name.padEnd(10), 'verts', m.P.length, 'tris', m.I.length / 3, Date.now() - t + 'ms'); };

// ── ひよこ（正面 +z、足もと y=0）
{
  const body = (p) => {
    let d = ell(p, [0, 0.34, -0.02], [0.3, 0.265, 0.3]);
    d = smin(d, sphere(p, [0, 0.605, 0.05], 0.245), 0.17);
    d = smin(d, ell(rotX(p, 0.6, [0, 0.4, -0.3]), [0, 0.4, -0.31], [0.1, 0.07, 0.13]), 0.12);
    // あたまの ひとふさ
    d = smin(d, cap(p, [0, 0.83, 0.04], [0.02, 0.93, 0.0], 0.035, 0.012), 0.05);
    return d;
  };
  add('chick', { f: body, min: [-0.45, 0, -0.55], max: [0.45, 1.05, 0.45], h: 0.052, ao: 0.35,
    col: (p) => cmix([214, 214, 214], [255, 255, 255], ss(0.1, 0.55, p[1])),
    fur: (p) => mix(0.75, 1, ss(0.25, 0.1, Math.abs(p[1] - 0.6) + Math.max(0, 0.2 - p[2]))) * mix(1, 0.6, ss(0.12, 0.24, p[2]) * ss(0.5, 0.56, p[1])) });
  add('chickwing', { f: (p) => { let d = ell(rotZ(p, 0.15), [0.0, -0.11, 0], [0.045, 0.15, 0.13]); d = smin(d, ell(p, [0.01, -0.2, -0.09], [0.035, 0.08, 0.06]), 0.05); return d; },
    min: [-0.15, -0.36, -0.24], max: [0.15, 0.12, 0.24], h: 0.045, ao: 0.2, col: () => [250, 250, 250], fur: () => 0.7 });
}
// ── おかあさん にわとり
{
  const W = hex(0xfff6e6), Wsh = hex(0xf2d9bd), RED = hex(0xf0523f), OR = hex(0xf7a531);
  add('hen', { f: (p) => {
      let d = ell(p, [0, 0.83, -0.05], [0.66, 0.58, 0.76]);
      d = smin(d, sphere(p, [0, 0.98, 0.36], 0.46), 0.35);
      d = smin(d, ell(p, [0, 0.6, 0.1], [0.6, 0.38, 0.6]), 0.3);
      for (const [x, y, z, r] of [[0, 1.62, -1.02, 0.13], [0.13, 1.5, -1.1, 0.12], [-0.13, 1.5, -1.1, 0.12], [0.1, 1.32, -1.12, 0.11], [-0.1, 1.32, -1.12, 0.11]])
        d = smin(d, cap(p, [x * 0.6, 1.0, -0.55], [x, y, z], 0.24, r), 0.1);
      return d;
    }, min: [-0.95, 0, -1.4], max: [0.95, 1.95, 1.0], h: 0.088, ao: 0.6,
    col: (p) => { let c = cmix(Wsh, W, ss(0.25, 0.9, p[1])); c = cmix(c, hex(0xf3b98a), 0.75 * ss(1.25, 1.65, p[1] - (p[2] + 0.6) * 0.3) * ss(-0.75, -1.0, p[2])); return c; },
    fur: () => 1 });
  // 頭：首のつけ根が原点
  const comb = (p) => { const q = [p[0] * 1.55, p[1], p[2]]; let d = 9; for (const [y, z, r] of [[0.99, 0.36, 0.1], [1.075, 0.2, 0.135], [1.0, 0.02, 0.115], [0.9, -0.11, 0.08]]) d = smin(d, sphere(q, [0, y, z], r), 0.05); return d * 0.8; };
  const wat = (p) => { let d = 9; for (const s of [-1, 1]) d = Math.min(d, ell(p, [s * 0.07, 0.4, 0.45], [0.07, 0.12, 0.07])); return d; };
  const skin = (p) => { let d = cap(p, [0, -0.08, -0.06], [0, 0.42, 0.1], 0.42, 0.32); return smin(d, ell(p, [0, 0.62, 0.15], [0.355, 0.34, 0.345]), 0.2); };
  add('henhead', { f: (p) => smin(smin(skin(p), comb(p), 0.04), wat(p), 0.03), min: [-0.6, -0.6, -0.6], max: [0.6, 1.4, 0.75], h: 0.068, ao: 0.4,
    col: (p) => { const r = ss(0.03, -0.01, Math.min(comb(p), wat(p)) - Math.max(0, skin(p)) * 0 - 0.012); return cmix(cmix(W, hex(0xf7dcb8), ss(0.25, -0.3, p[1]) * 0.6), RED, r); },
    fur: (p) => (Math.min(comb(p), wat(p)) < 0.045 ? 0 : 1) * mix(1, 0.45, ss(0.28, 0.42, p[2]) * ss(0.4, 0.5, p[1])) });
  add('henwing', { f: (p) => {
      let d = ell(p, [0, -0.2, -0.05], [0.11, 0.34, 0.36]);
      for (const [y, z, r] of [[-0.48, -0.12, 0.13], [-0.42, -0.34, 0.13], [-0.26, -0.5, 0.12]]) d = smin(d, ell(p, [0.01, y, z], [0.075, r, r]), 0.05);
      return d; }, min: [-0.25, -0.75, -0.75], max: [0.25, 0.3, 0.45], h: 0.075, ao: 0.3,
    col: (p) => cmix(W, hex(0xf3b98a), 0.65 * ss(0.38, 0.6, len(0, p[1] + 0.05, p[2] - 0.05))), fur: () => 0.75 });
}
// ── ひつじ
{
  const K = []; for (let i = 0; i < 46; i++) { const y = 1 - (i + 0.5) / 23, r = Math.sqrt(1 - y * y), a = i * 2.39996 + 0.4; K.push([0.52 * r * Math.cos(a), 0.92 + 0.4 * y, 0.68 * r * Math.sin(a), 0.225 + 0.03 * Math.sin(i * 7.1)]); }
  add('sheep', { f: (p) => { let d = ell(p, [0, 0.92, 0], [0.54, 0.42, 0.7]); for (const k of K) d = smin(d, sphere(p, k, k[3]), 0.045); d = smin(d, sphere(p, [0, 1.05, -0.93], 0.17), 0.05); return d; },
    min: [-0.95, 0.15, -1.25], max: [0.95, 1.7, 1.1], h: 0.072, ao: 0.4, col: (p) => cmix(hex(0xe9d3c4), hex(0xfff8ee), ss(0.55, 1.15, p[1])), fur: () => 1 });
  const T = [[0, 0.3, 0.12, 0.17], [0.16, 0.25, 0.08, 0.14], [-0.16, 0.25, 0.08, 0.14], [0.08, 0.36, -0.02, 0.15], [-0.08, 0.36, -0.02, 0.15], [0, 0.24, 0.24, 0.12], [0.22, 0.14, -0.06, 0.13], [-0.22, 0.14, -0.06, 0.13], [0, 0.2, -0.14, 0.2]];
  const wool = (p) => { let d = 9; for (const k of T) d = smin(d, sphere(p, k, k[3]), 0.04); return d; };
  const face = (p) => { let d = ell(p, [0, 0.03, 0.12], [0.285, 0.31, 0.3]); d = smin(d, ell(p, [0, -0.1, 0.32], [0.2, 0.165, 0.16]), 0.15); for (const s of [-1, 1]) d = smin(d, ell(rotZ(p, s * -0.35, [s * 0.3, 0.06, 0]), [s * 0.42, 0.06, 0.02], [0.18, 0.09, 0.065]), 0.06); return d; };
  add('sheephead', { f: (p) => smin(face(p), wool(p), 0.02), min: [-0.75, -0.45, -0.5], max: [0.75, 0.7, 0.65], h: 0.056, ao: 0.35,
    col: (p) => { const w = wool(p) < face(p); if (w) return hex(0xfff8ee); let c = cmix(hex(0x7a5148), hex(0x9a6a5c), ss(0.2, 0.45, p[2]) * ss(0.05, -0.1, p[1])); return cmix(c, hex(0xd98f86), ss(0.34, 0.42, Math.abs(p[0])) * ss(0.02, 0.06, p[2]) * 0.8); },
    fur: (p) => (wool(p) < face(p) + 0.005 ? 1 : 0.16) });
}
// ── 木の幹
{
  const f = (p) => {
    const y = p[1]; const tw = [p[0] + 0.12 * Math.sin(y * 0.8), y, p[2]];
    let d = cap(tw, [0, -0.3, 0], [0, 3.4, 0], 0.62, 0.4);
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, l = 1.15 + 0.25 * Math.sin(i * 5); d = smin(d, cap(p, [Math.cos(a) * 0.3, 0.55, Math.sin(a) * 0.3], [Math.cos(a) * l, -0.12, Math.sin(a) * l], 0.24, 0.12), 0.4); }
    d = smin(d, cap(p, [0, 2.3, 0], [-1.0, 3.5, 0.3], 0.24, 0.15), 0.25); d = smin(d, cap(p, [0, 2.6, 0], [1.0, 3.6, 0.1], 0.24, 0.15), 0.25);
    const a = Math.atan2(p[2], p[0]); d += 0.035 * Math.sin(a * 11 + 2.5 * noise(p[0] * 2, y * 0.9, p[2] * 2)) * ss(0, 0.6, y + 0.4);
    return d * 0.8; };
  add('trunk', { f, min: [-1.7, -0.2, -1.7], max: [1.7, 3.9, 1.7], h: 0.115, ao: 0.6, ground: true,
    col: (p) => { const g = Math.sin(Math.atan2(p[2], p[0]) * 11 + 2.5 * noise(p[0] * 2, p[1] * 0.9, p[2] * 2)); let c = cmix(hex(0x9a6844), hex(0xb98457), 0.5 - 0.5 * g); return cmix(c, hex(0x8fa853), 0.55 * ss(0.5, 0.0, p[1]) * ss(-0.2, 0.4, noise(p[0] * 2.3, p[1] * 2, p[2] * 2.3))); } });
}
// ── 石
{
  const flat = (p) => { let d = ell(p, [0, 0.0, 0], [1.42, 0.55, 1.02]); d = smax(d, p[1] - 0.34 - 0.02 * noise(p[0] * 1.4, 0, p[2] * 1.4), 0.16); return d + 0.05 * fbm(p[0] * 1.5, p[1] * 1.5, p[2] * 1.5); };
  add('slab', { f: flat, min: [-1.75, -0.12, -1.35], max: [1.75, 0.7, 1.35], h: 0.105, ao: 0.4, ground: true,
    col: (p, n) => { const v = 0.5 + 0.9 * fbm(p[0] * 2, p[1] * 5, p[2] * 2, 3); return cmix(cmix(hex(0xc58f74), hex(0xf0c9a2), cl(v)), hex(0xffdfb8), 0.4 * ss(0.6, 0.95, n[1])); } });
  const peak = (p) => { let d = cap(p, [0, 0.05, 0], [0.08, 0.95, 0], 0.62, 0.17); d = smin(d, sphere(p, [0.5, 0.1, 0.25], 0.36), 0.12); d = smin(d, sphere(p, [-0.48, 0.05, 0.3], 0.28), 0.1);
    const fx = Math.abs(noise(p[0] * 1.1 + 4, p[1] * 1.1, p[2] * 1.1)); return (d + 0.1 * fbm(p[0] * 2.1, p[1] * 2.1, p[2] * 2.1) + 0.05 * fx) * 0.85; };
  add('peak', { f: peak, min: [-1.1, -0.12, -1], max: [1.15, 1.4, 1.0], h: 0.085, ao: 0.45, ground: true,
    col: (p, n) => { const v = cl(0.5 + 0.9 * fbm(p[0] * 2.4, p[1] * 2.4, p[2] * 2.4)); return cmix(cmix(hex(0x8f8fae), hex(0xc3bfd6), v), hex(0xa5bd6a), 0.75 * ss(0.55, 0.95, n[1] + 0.35 * noise(p[0] * 4, p[1] * 4, p[2] * 4)) * ss(1.0, 0.6, p[1])); } });
}
// ── おおきな木のスプーン（受け皿の底の中心が原点、柄は +z へ）
{
  const f = (p) => {
    const q = [p[0], p[1] - 0.44, p[2]];
    const o = len(q[0], q[1] * 1.0, q[2]) - 0.6; const i = 0.53 - len(q[0], q[1], q[2]);
    let bowl = smax(smax(o, i, 0.04), q[1] + 0.1 + 0.0 * p[2], 0.06);
    const h = cap(p, [0, 0.27, 0.54], [0, 0.5, 1.15], 0.095, 0.075), h2 = cap(p, [0, 0.5, 1.15], [0, 0.56, 2.15], 0.075, 0.105);
    return smin(bowl, smin(h, h2, 0.12), 0.1); };
  add('spoon', { f, min: [-0.75, -0.3, -0.75], max: [0.75, 0.85, 2.4], h: 0.062, ao: 0.3,
    col: (p) => cmix(hex(0xd99a55), hex(0xf2c480), cl(0.5 + 0.5 * Math.sin(p[0] * 26 + 3 * noise(p[0] * 2, p[1] * 2, p[2] * 0.8)))) });
}
writeFileSync(new URL('../src/meshes.js', import.meta.url), '// tools/bake.mjs が生成。手で直さない\nexport default ' + JSON.stringify(out) + ';\n');
