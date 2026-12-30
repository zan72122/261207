// 岩とかけらの質感の見本。?v=before|near|crack|open|fall|pals|turn&k=種類(0..2)&pal=0..7
import * as THREE from 'three';
import { stand } from './stand.js';
import { makeRock, octTable } from '../core/rockshape.js';
import { fracture } from '../core/voronoi.js';
import { rng } from '../core/rng.js';
import { rockMaterial, rockDepth, setOct, druseMaterial } from '../gfx/minerals.js';
import { buildDruse } from '../gfx/druse.js';
import { LOOKS } from '../gfx/rocklooks.js';
import { PALS } from '../gfx/textures.js';
import { xfData, allocRows } from '../gfx/shared.js';
import { oklch } from '../gfx/color.js';
const Q = new URLSearchParams(location.search), v = Q.get('v') || 'before', K = Object.values(LOOKS), num = (k, d) => +(Q.get(k) ?? d);
const ctx = stand(); let layer = 0;
// opt: kind,pal,rad,cut(割る),drop(i,frag)→見せない,pose(i,frag)→{p,q},crack:[幅,強さ,届いた距離]
function put(seed, x, z, o) {
  const rad = o.rad || 0.6, s = makeRock(seed, { radius: rad, level: 4 }), m = rockMaterial(K[o.kind || 0]), u = m.uniforms, hit = o.hit || [0.15 * rad / 0.6, 0.4 * rad / 0.6, 0.35 * rad / 0.6]; setOct(layer, octTable(s));
  const f = o.cut ? fracture(s, { n: o.n || 26, seed, impact: hit, cavity: 0.42 }) : { frags: [{ com: [0, 0, 0], rmax: rad }], position: s.pos, normal: s.nrm, index: s.idx };
  const g = new THREE.BufferGeometry(), nv = f.position.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(f.position, 3)); g.setAttribute('normal', o.cut ? new THREE.BufferAttribute(f.normal, 4, true) : new THREE.BufferAttribute(f.normal, 3));
  g.setAttribute('aEdge', new THREE.BufferAttribute(f.edge || new Float32Array(nv).fill(9), 1)); g.setAttribute('aId', new THREE.BufferAttribute(f.id || new Uint8Array(nv * 4), 4)); g.setIndex(new THREE.BufferAttribute(f.index, 1));
  u.uBase.value = allocRows(f.frags.length); u.uLayer.value = layer++; u.uPal.value = o.pal || 0; u.uRad.value = rad; u.uSc.value.set(...s.sc); u.uOff.value.set(seed * 0.137, seed * 0.291, seed * 0.53);
  const P = PALS[o.pal || 0]; u.uGlow.value.set(...oklch(0.84, P.C * 0.95, P.H));
  if (o.crack) { u.uHit.value.set(...hit, o.crack[2]); u.uCrack.value.set(o.crack[0], o.crack[1]); }
  const gy = ctx.ground.h(x, z), y = gy + (o.y ?? rad * 0.7);
  f.frags.forEach((q, i) => {
    if (!q) return; const w = (u.uBase.value + i) * 16, c = q.com, t = o.pose ? o.pose(i, q, [x, y, z]) : { p: [x + c[0], y + c[1], z + c[2]], q: [0, 0, 0, 1] }, hide = o.drop && o.drop(i, q);
    xfData.set([...t.p, hide ? 0 : 1, ...t.q, ...c, t.glow ?? (o.cut && !o.crack ? 0.001 : 0), Math.max(0, t.p[1] - gy - q.rmax * 0.8), q.rmax, hide ? 0 : 1, gy], w);
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; ctx.scene.add(mesh); ctx.pipe.cast(mesh, rockDepth(u));
  if (o.cut && !o.crack) { const d = buildDruse(f, s, { pal: o.pal || 0, seed }), dm = new THREE.Mesh(d.geometry, druseMaterial(u)); dm.frustumCulled = false; ctx.scene.add(dm); }
  return { s, f, u, rad };
}
const front = (cx, cz, k = 0.1) => (i, q) => (q.com[0] * cx + q.com[2] * cz + q.com[1] * 0.45) > k;
let look = [0, 1.35, 3.6, 0, 0.35, 0, 45];
if (v === 'before') { put(11, -1.55, 0, { kind: 0, pal: 0 }); put(12, 0, 0, { kind: 1, pal: 4 }); put(13, 1.55, 0, { kind: 2, pal: 6 }); }
if (v === 'near') { put(11 + num('k', 0), 0, 0, { kind: num('k', 0), pal: [0, 4, 6][num('k', 0)] }); look = [num('side', 0) ? -1.1 : 0.5, 1.0, num('side', 0) ? -1.1 : 1.35, 0, 0.42, 0, 45]; }
if (v === 'far') { for (let i = 0; i < 9; i++) put(11 + i, -3.2 + (i % 3) * 3.2, -1 - Math.floor(i / 3) * 3, { kind: i % 3, pal: i % 8 }); look = [0, 1.6, 6, 0, 0.6, 0, 45]; }
if (v === 'crack') { put(11, -1.55, 0, { cut: 1, kind: 0, pal: 0, crack: [0.012, 1, 0.35] }); put(12, 0, 0, { cut: 1, kind: 1, pal: 4, crack: [0.012, 1, 0.7] }); put(13, 1.55, 0, { cut: 1, kind: 2, pal: 6, crack: [0.016, 1.3, 2] }); }
if (v === 'open') { const k = num('k', 0); put(num('seed', 13), 0, 0, { cut: 1, kind: k, pal: num('pal', [0, 4, 6][k]), drop: front(0.15, 1, 0.12) }); look = [0.25, 1.15, 1.75, 0, 0.42, 0, 45]; }
if (v === 'pals') { for (let i = 0; i < 8; i++) put(20 + i, -2.1 + (i % 4) * 1.4, i < 4 ? -0.75 : 0.75, { cut: 1, kind: i % 3, pal: i, rad: 0.56, drop: front(0, 1, 0.1) }); look = [0, 2.3, 4.3, 0, 0.25, 0, 42]; }
if (v === 'turn') { const a = num('a', 0) * 0.12; [0, 5, 6].forEach((p, j) => { let best = 0; put(31 + j, -1 + j, 0, { cut: 1, n: 14, kind: j, pal: p, rad: 0.85, y: 0.42, pose: (i, q, c) => { const ax = [Math.cos(a), Math.sin(a) * 0.3, 0], l = Math.hypot(...ax), h = 0.35 + a / 2; void best; return i === 2 ? { p: [c[0], c[1], c[2]], q: [Math.sin(h) * ax[0] / l, Math.sin(h) * ax[1] / l + 0, 0, Math.cos(h)] } : { p: [0, -50, 0], q: [0, 0, 0, 1] }; } }); }); look = [0, 1.0, 1.9, 0, 0.38, 0, 45]; }
if (v === 'fall') {
  const jobs = [], w = ctx.world, k = num('k', 0), pose = [];
  const one = (seed, x, z, o) => { const rad = o.rad || 0.6; jobs.push([seed, x, z, o]); void rad; };
  one(13, -0.5, 0, { kind: k, pal: num('pal', 0) }); one(17, 0.7, -0.5, { kind: k, pal: num('pal2', 1), rad: 0.42 });
  const list = jobs.map(([seed, x, z, o]) => { const B = [], r = rng(seed + 5); const h = put(seed, x, z, { ...o, cut: 1, pose: (i, q, c) => { const l = Math.hypot(...q.com) || 1; const b = w.add({ x: c[0] + q.com[0], y: c[1] + q.com[1] + 0.05, z: c[2] + q.com[2], hull: q.hull, I: q.I, m: q.vol * 1000, r: q.r, rmax: q.rmax, vx: (q.com[0] / l) * 1.2, vy: 0.8 + r(), vz: (q.com[2] / l) * 1.2 + 0.4, wx: r.gauss() * 4, wy: r.gauss() * 3, wz: r.gauss() * 4 }); B.push([b, i, q]); return { p: c, q: [0, 0, 0, 1] }; } }); return [h, B]; });
  for (let i = 0; i < num('steps', 260); i++) w.step(1 / 60);
  for (const [h, B] of list) for (const [b, i, q] of B) { const o = (h.u.uBase.value + i) * 16, gy = ctx.ground.h(b.x, b.z); xfData.set([b.x, b.y, b.z, 1, b.qx, b.qy, b.qz, b.qw, ...q.com, 0.001, Math.max(0, b.y - gy - q.r), q.r * 1.1, 1, gy], o); }
  void pose; look = num('near', 0) ? [0, 0.62, 1.7, -0.2, 0.12, 0.5, 42] : [0, 1.5, 2.9, 0, 0.1, 0.1, 45];
}
ctx.look(...look); ctx.env(0, 1, 0.6); ctx.frame(1); window.__stats = ctx.pipe.stats; ctx.done();
