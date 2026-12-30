import { Group, Mesh, InstancedMesh, BufferGeometry, BufferAttribute, InstancedBufferAttribute, Color, Matrix4, Quaternion, Vector3, Euler, SphereGeometry, CylinderGeometry, ConeGeometry, TorusGeometry, CircleGeometry, CatmullRomCurve3, TubeGeometry, CanvasTexture, SRGBColorSpace, MeshStandardMaterial, MeshBasicMaterial, DoubleSide, IcosahedronGeometry, PlaneGeometry, LatheGeometry, Vector2 } from 'three';
import { TAU, clamp, mix, ss, hyp, rnd, seed, lin, baked, Builder, rbox, trs, V3, ease } from './util.js';
import { solid, soft, blade, water, skyMat, U } from './mats.js';

// ── 配置
export const POND = { x: 0.2, z: 3.05, rx: 1.95, rz: 1.2 };
export const SLAB = { x: -0.35, z: -2.75, r: 1.35, y: 0.33 };
export const PEAK = { x: 2.35, z: -1.75, r: 0.72, h: 1.05 };
export const NEST = { x: 4.35, z: 0.75, r: 1.75 };
export const BED = { x: -4.55, z: 1.75 };
export const TREE = { x: 6.15, z: -3.1, r: 0.62 };
export const COOP = { x: -5.5, z: -3.6, a: 0.42 };
export const pondE = (x, z) => hyp((x - POND.x) / POND.rx, (z - POND.z) / POND.rz);
const pathZ = (x) => 1.0 + 0.35 * Math.sin(x * 0.55 + 0.4);
const pathD = (x, z) => Math.abs(z - pathZ(x)) - 0.55 * ss(-6.5, -4.5, x) * (0.8 + 0.2 * Math.sin(x * 2.1));
export function ground(x, z) {
  let h = 0.05 * Math.sin(x * 0.9 + 1) * Math.cos(z * 1.1);
  h -= 0.5 * ss(1.18, 0.6, pondE(x, z));
  h += 0.07 * ss(0.35, 0, Math.abs(pondE(x, z) - 1.28));
  if (z < -4.6) h -= (z + 4.6) ** 2 * 0.1;
  const ax = Math.abs(x) - 8.5; if (ax > 0) h -= ax * ax * 0.05;
  if (z > 5.5) h -= (z - 5.5) ** 2 * 0.05;
  return h;
}

const M = new Matrix4(), Q = new Quaternion(), P = new Vector3(), S = new Vector3(), E = new Euler(), C = new Color();
const noise = (x, z) => 0.5 + 0.25 * Math.sin(x * 1.7 + 1.3 * Math.sin(z * 1.1)) + 0.25 * Math.sin(z * 2.3 + 1.7 * Math.sin(x * 0.8 + 2));

export function buildWorld(scene) {
  seed(20261230);
  const W = { tick: [] };
  const mSolid = solid(), mSoft = soft({ side: DoubleSide });
  const add = (g, mat = mSolid, cast = true, recv = true) => { const m = new Mesh(g, mat); m.castShadow = cast; m.receiveShadow = recv; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); return m; };

  // 地面。まわりの物の落とす陰りも頂点色に焼く
  const occ = [[NEST.x, NEST.z, 2.5, 0.55], [BED.x, BED.z, 1.9, 0.4], [TREE.x, TREE.z, 2.2, 0.6], [COOP.x, COOP.z, 2.9, 0.6], [SLAB.x, SLAB.z, 1.95, 0.55], [PEAK.x, PEAK.z, 1.3, 0.6]];
  const cG = [lin(0x7fb850), lin(0xa2cc62), lin(0x5c9d4c)], cP = [lin(0xf6d9a6), lin(0xe2b67c)], cS = lin(0xd9c08c), cO = lin(0x6f7a5a);
  const gcol = (x, z) => {
    const n = noise(x, z), n2 = noise(x * 2.7 + 5, z * 2.9); const o = [0, 0, 0]; const pd = ss(0.18, -0.12, pathD(x, z) + 0.13 * (n2 - 0.5)); const e = pondE(x, z), sh = ss(1.42, 1.22, e + 0.08 * (n2 - 0.5));
    let a = 1; for (const q of occ) a *= 1 - q[3] * ss(q[2], q[2] * 0.5, hyp(x - q[0], (z - q[1]) * 1.1));
    for (let i = 0; i < 3; i++) { let v = mix(mix(cG[0][i], cG[1][i], n), cG[2][i], 0.45 * ss(0.6, 1, n2)); v = mix(v, mix(cP[0][i], cP[1][i], n2), pd * 0.92); v = mix(v, cS[i], sh * 0.9); o[i] = v * mix(cO[i] * 1.3, 1, a); }
    return o;
  };
  {
    const nx = 170, nz = 100, x0 = -17, x1 = 17, z0 = -11, z1 = 9, p = [], c = [], ix = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), z = mix(z0, z1, j / nz); p.push(x, ground(x, z), z); c.push(...gcol(x, z)); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.setIndex(ix); g.computeVertexNormals(); add(g, mSolid, false);
    // 手前のつづき（縦長の画面でだけ見える）
    { const nx = 48, nz = 14, p = [], c = [], ix = [], h9 = (x) => ground(x, 9); for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = mix(x0, x1, i / nx), z = 8.8 + j * 1.3; p.push(x, z < 9 ? ground(x, z) - 0.02 : h9(x) - (z - 9) * 0.35, z); c.push(...gcol(x, z)); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; ix.push(a, a + nx + 1, a + 1, a + 1, a + nx + 1, a + nx + 2); } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.setIndex(ix); g.computeVertexNormals(); add(g, mSolid, false); }
  }
  // 草
  {
    const p = [], n = [], c = [], bl = 7;
    for (let b = 0; b < bl; b++) {
      const a = (b / bl) * TAU + rnd(0.6), r = rnd(0.02, 0.1), h = rnd(0.55, 1), w = rnd(0.05, 0.075), lean = rnd(0.16, 0.4), dx = Math.cos(a), dz = Math.sin(a), sx = -dz * w, sz = dx * w; const pt = (t) => [dx * (r + lean * t * t), h * t * (1 - 0.15 * t), dz * (r + lean * t * t)];
      const rows = [0, 0.5, 1].map((t) => { const q = pt(t), k = 1 - t * 0.98; return [[q[0] - sx * k, q[1], q[2] - sz * k], [q[0] + sx * k, q[1], q[2] + sz * k], t]; });
      for (let i = 0; i < 2; i++) { const [A, B, t0] = rows[i], [D, F, t1] = rows[i + 1]; for (const [v, t] of [[A, t0], [B, t0], [D, t1], [B, t0], [F, t1], [D, t1]]) { p.push(...v); n.push(dx * 0.35, 1, dz * 0.35); const k = mix(0.72, 1.22, t); c.push(k, k, k * 0.9); } }
    }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3));
    const L = []; let tries = 0;
    while (L.length < 3600 && tries++ < 60000) {
      const x = rnd(-9.5, 9.5), z = rnd(-6.6, 6.2), e = pondE(x, z); if (e < 1.34) continue; if (pathD(x, z) < 0.12) continue;
      let k = noise(x * 1.3 + 3, z * 1.4), near = 0; for (const q of occ) { const d = hyp(x - q[0], z - q[1]); if (d < q[2] * 0.62) k = -1; else near = Math.max(near, ss(q[2] * 1.15, q[2] * 0.7, d)); }
      near = Math.max(near, ss(1.6, 1.36, e), ss(0.5, 0.15, pathD(x, z)) * 0.7, ss(4.6, 5.6, z), ss(-4.2, -5.4, z)); if (k < 0 || rnd() > k * k * 0.75 + near) continue;
      L.push([x, z, rnd(0.2, 0.34) * (1 + near * 0.5)]);
    }
    const im = new InstancedMesh(g, blade(), L.length); L.forEach(([x, z, s], i) => { im.setMatrixAt(i, M.compose(P.set(x, ground(x, z) - 0.02, z), Q.setFromEuler(E.set(0, rnd(TAU), 0)), S.set(s, s * rnd(0.85, 1.25), s))); const c = gcol(x, z), v = rnd(0.95, 1.22); im.setColorAt(i, C.setRGB(c[0] * v, c[1] * v, c[2] * v * 0.9)); });
    im.receiveShadow = true; im.frustumCulled = false; scene.add(im);
    // きみまるの下じきになった草は寝る。t 秒後に起きることもある
    const h = new Float32Array(L.length).fill(1), ht = new Float32Array(L.length).fill(1), base = im.instanceMatrix.array.slice(), wake = [];
    W.flatten = (x, z, r, down, t) => { L.forEach(([a, b], i) => { const d = hyp(a - x, b - z); if (d < r) ht[i] = down ? Math.min(ht[i], mix(0.12, 1, ss(r * 0.72, r, d))) : 1; }); W.gmove = 1; if (t) wake.push([t, x, z, r]); };
    W.tick.push((dt) => { for (let i = wake.length - 1; i >= 0; i--) if ((wake[i][0] -= dt) < 0) { const [, x, z, r] = wake.splice(i, 1)[0]; W.flatten(x, z, r, 0); W.keep && W.keep(); } if (!W.gmove) return; let mv = 0; const A = im.instanceMatrix.array; for (let i = 0; i < h.length; i++) if (Math.abs(h[i] - ht[i]) > 0.004) { mv = 1; h[i] += (ht[i] - h[i]) * (1 - Math.exp(-dt * (ht[i] < h[i] ? 30 : 4))); for (let k = 4; k < 7; k++) A[i * 16 + k] = base[i * 16 + k] * h[i]; } W.gmove = mv; if (mv) im.instanceMatrix.needsUpdate = true; });
  }
  // 池と石
  {
    const p = [0, 0, 0], e = [0], ix = [], R = 10, T = 72; for (let j = 1; j <= R; j++) for (let i = 0; i < T; i++) { const a = (i / T) * TAU, r = (j / R) * 1.1; p.push(Math.cos(a) * r * POND.rx, 0, Math.sin(a) * r * POND.rz); e.push(j / R); }
    for (let i = 0; i < T; i++) ix.push(0, 1 + ((i + 1) % T), 1 + i); for (let j = 1; j < R; j++) for (let i = 0; i < T; i++) { const a = 1 + (j - 1) * T + i, b = 1 + (j - 1) * T + ((i + 1) % T); ix.push(a, b, a + T, b, b + T, a + T); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('aE', new BufferAttribute(new Float32Array(e), 1)); g.setIndex(ix); g.computeVertexNormals();
    const w = add(g, water(), false); w.position.set(POND.x, -0.13, POND.z); w.updateMatrix(); W.water = w;
    const B = new Builder(), ico = new IcosahedronGeometry(1, 2);
    for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU + rnd(-0.05, 0.05); const k = rnd(1.19, 1.27), x = POND.x + Math.cos(a) * POND.rx * k, z = POND.z + Math.sin(a) * POND.rz * k; if (Math.sin(i * 12.3) > 0.75) continue; const s = rnd(0.1, 0.19); const g2 = ico.clone(), q = g2.attributes.position; const o = rnd(9); for (let v = 0; v < q.count; v++) { const f = 1 + 0.14 * Math.sin(q.getX(v) * 3 + o) * Math.cos(q.getZ(v) * 2.6 + o); q.setXYZ(v, q.getX(v) * f, q.getY(v) * f, q.getZ(v) * f); } g2.computeVertexNormals(); const nn = g2.attributes.normal; for (let v = 0; v < q.count; v++) { P.fromBufferAttribute(q, v).normalize(); nn.setXYZ(v, P.x, P.y, P.z); } B.add(g2, trs([x, ground(x, z) + s * 0.25, z], [rnd(-0.2, 0.2), rnd(TAU), 0], [s * rnd(1, 1.5), s * 0.72, s]), [0xe4ddd6, 0xcfc9cf, 0xf0e3cf, 0xd8cdbb][i % 4], { low: 0x9a8f96 }); }
    add(B.geo());
    // はすの葉と花
    const Lg = new Builder(); const pad = (x, z, s, a) => { const g = new CircleGeometry(1, 22, 0.28, TAU - 0.56), q = g.attributes.position; for (let v = 0; v < q.count; v++) { const X = q.getX(v), Y = q.getY(v), r = hyp(X, Y); q.setXYZ(v, X, 0.1 * r * r, -Y); } g.computeVertexNormals(); Lg.add(g, trs([x, -0.105, z], [0, a, 0], s), 0x7cc668, { low: 0x4f9d58, grad: (a, b, c) => clamp(hyp(a - x, c - z) / s) }); };
    pad(-1.0, 2.62, 0.3, 0.6); pad(-0.72, 3.6, 0.24, 2.6); pad(1.45, 3.35, 0.28, 4); W.pads = [[-1.0, 2.62], [1.45, 3.35]];
    for (let k = 0; k < 2; k++) for (let i = 0; i < 7 - k * 2; i++) { const a = (i / (7 - k * 2)) * TAU + k * 0.4; Lg.add(new SphereGeometry(1, 8, 6), trs([-1.0 + Math.cos(a) * (0.1 - k * 0.04), -0.0 + k * 0.05, 2.62 + Math.sin(a) * (0.1 - k * 0.04)], [Math.sin(a) * (0.75 - k * 0.45), 0, -Math.cos(a) * (0.75 - k * 0.45)], [0.05, 0.1, 0.05]), k ? 0xffd3e2 : 0xff9fc0, { low: 0xfff0f5 }); }
    Lg.add(new SphereGeometry(0.035, 8, 6), trs([-1.0, 0.07, 2.62]), 0xffd34d);
    add(Lg.geo(), mSoft, false);
  }
  // 石板・とんがり岩・木
  { const s = add(baked('slab', 0xb0726a)); s.position.set(SLAB.x, 0, SLAB.z); s.rotation.y = 0.15; s.updateMatrix(); const k = add(baked('peak', 0x7a6a94)); k.position.set(PEAK.x, 0, PEAK.z); k.scale.setScalar(1.05); k.updateMatrix(); const t = add(baked('trunk')); t.position.set(TREE.x, 0, TREE.z); t.scale.set(0.95, 0.86, 0.95); t.updateMatrix(); }
  {
    const puffs = [[0, 4.05, 0, 1.35], [-1.25, 3.5, 0.35, 1.0], [1.25, 3.6, 0.4, 1.1], [-0.5, 3.45, 1.0, 0.85], [0.6, 4.85, -0.2, 0.9], [-0.8, 4.6, 0.1, 0.9], [0.6, 3.4, 0.95, 0.75], [-1.95, 3.1, 0.45, 0.6]];
    const g = new BufferGeometry(); const o = [[0, 0], [0.075, 0.03], [0.1, 0.11], [0.06, 0.185], [0, 0.165], [-0.06, 0.185], [-0.1, 0.11], [-0.075, 0.03]].map((q) => [q[0], q[1], Math.abs(q[0]) * 0.25]), fp = []; for (let i = 0; i < 8; i++) fp.push(0, 0.095, -0.02, ...o[i], ...o[(i + 1) % 8]); g.setAttribute('position', new BufferAttribute(new Float32Array(fp), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(Array(24).fill([0, 0, 1]).flat()), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(72).fill(1), 3));
    const N = 2600, im = new InstancedMesh(g, blade({ key: 'leaf' }), N), tot = puffs.reduce((a, b) => a + b[3] ** 2, 0), up = V3(0, 0, 1), n = V3(), cs = [0xff9dbd, 0xffc4d6, 0xffe3ea, 0xf07fa8].map((c) => new Color(c)); let i = 0;
    for (const q of puffs) { const m = Math.round((N * q[3] ** 2) / tot); for (let k = 0; k < m && i < N; k++) { n.set(rnd(-1, 1), rnd(-0.75, 1), rnd(-0.55, 1)).normalize(); P.set(TREE.x + q[0] + n.x * q[3], q[1] + n.y * q[3] * 0.85, TREE.z + q[2] + n.z * q[3]).addScaledVector(n, rnd(-0.14, 0.06)); Q.setFromUnitVectors(up, n); const r = new Quaternion().setFromAxisAngle(up, rnd(TAU)); Q.multiply(r); const t = new Quaternion().setFromEuler(E.set(rnd(-0.6, 0.3), rnd(-0.4, 0.4), 0)); Q.multiply(t); im.setMatrixAt(i, M.compose(P, Q, S.setScalar(rnd(0.75, 1.3)))); const v = 0.5 + 0.5 * n.y + (q[1] - 3.9) * 0.12; C.copy(cs[3]).lerp(cs[0], clamp(v * 2)).lerp(cs[1], clamp(v * 1.6 - 0.6)).lerp(cs[2], rnd() < 0.18 ? 0.9 : clamp(v - 0.75)); im.setColorAt(i++, C); } }
    im.count = i; im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false; scene.add(im);
    const B = new Builder(); for (const q of puffs) B.add(new IcosahedronGeometry(q[3] * 0.93, 3), trs([TREE.x + q[0], q[1], TREE.z + q[2]], [0, 0, 0], [1, 0.85, 1]), 0xf58fb2, { low: 0xb85a86 }); add(B.geo(), mSolid, true, false);
  }
  // とりごや
  {
    const B = new Builder(), I = trs([COOP.x, 0.05, COOP.z], [0, COOP.a, 0]), at = (p, r, s) => I.clone().multiply(trs(p, r, s)); const wall = 0xffc2b0, wall2 = 0xf6a796, trim = 0xfff4e0, roof = [0xe8556d, 0xf0687c, 0xdb4a64];
    for (const [x, z] of [[-1.15, 0.85], [1.15, 0.85], [-1.15, -0.85], [1.15, -0.85]]) B.add(rbox(0.2, 0.6, 0.2, 0.05), at([x, 0.2, z]), trim, { low: 0xc9a98a });
    B.add(rbox(2.7, 0.16, 2.1, 0.06), at([0, 0.5, 0]), 0xe9c79a, { low: 0xb98a62 });
    for (let i = 0; i < 9; i++) { const x = -1.12 + i * 0.28; if (Math.abs(x) > 0.5) B.add(rbox(0.27, 1.35, 0.1, 0.04), at([x, 1.24, 0.85]), i % 2 ? wall : wall2, { low: 0xd98a80 }); else B.add(rbox(0.27, 0.36, 0.1, 0.04), at([x, 1.76, 0.85]), i % 2 ? wall : wall2); }
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) B.add(rbox(0.1, 1.35, 0.28, 0.04), at([s * 1.24, 1.24, -0.7 + i * 0.29]), i % 2 ? wall : wall2, { low: 0xd98a80 });
    B.add(rbox(2.4, 1.3, 0.1, 0.03), at([0, 1.24, -0.8]), wall2);
    B.add(rbox(1.0, 1.05, 0.5, 0.05), at([0, 1.08, 0.5]), 0x6b3a3e, { low: 0x3e2228 });
    for (const [x, y, w, h] of [[-0.52, 1.1, 0.12, 1.1], [0.52, 1.1, 0.12, 1.1], [0, 1.64, 1.2, 0.14]]) B.add(rbox(w, h, 0.16, 0.04), at([x, y, 0.9]), trim);
    for (const x of [-1.27, 1.27]) B.add(rbox(0.16, 1.45, 0.16, 0.05), at([x, 1.24, 0.87]), trim, { low: 0xdcbf9e });
    // 破風（三角）
    for (let i = 0; i < 7; i++) { const x = -0.96 + i * 0.32, h = 1.0 - Math.abs(x) * 0.83; if (h > 0.08) B.add(rbox(0.31, h, 0.1, 0.04), at([x, 1.92 + h / 2, 0.85]), i % 2 ? wall : wall2); }
    { const h = new Builder(); for (const s of [-1, 1]) h.add(new SphereGeometry(0.12, 12, 10), trs([s * 0.075, 0.05, 0]), 0xffffff); h.add(rbox(0.2, 0.2, 0.2, 0.07), trs([0, -0.045, 0], [0, 0, 0.785]), 0xffffff); const g = h.geo(); B.add(g, at([0, 2.3, 0.92], [0, 0, 0], [1.1, 1.1, 0.4]), 0xe8556d); }
    // かわら：斜面にそって少しずつ重ねる
    { const tile = new CylinderGeometry(0.155, 0.17, 0.56, 12, 1, false), sl = 0.72; for (const q of [-1, 1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { const u = 0.3 + r * 0.44; B.add(tile, at([q * Math.cos(sl) * u, 3.02 - Math.sin(sl) * u + 0.035 * (r % 2 ? 0 : 1) - 0.01 * r, -1.14 + i * 0.285], [0, 0, q * (Math.PI / 2 - sl)], [0.62, 1, 1]), roof[(r * 3 + i * 5 + (q > 0 ? 1 : 0)) % 3], { low: 0xc23f5c }); } for (const q of [-1, 1]) B.add(rbox(1.95, 0.08, 2.5, 0.03), at([q * 0.72, 2.32, 0], [0, 0, -q * sl]), 0xc98a7a); }
    B.add(new CylinderGeometry(0.13, 0.13, 2.55, 10), at([0, 3.06, 0], [Math.PI / 2, 0, 0]), trim);
    // すべり台のような坂道
    B.add(rbox(0.8, 0.07, 1.35, 0.03), at([0, 0.27, 1.55], [0.42, 0, 0]), 0xe6bb86, { low: 0xb98a5c }); for (let i = 0; i < 4; i++) B.add(rbox(0.8, 0.06, 0.07, 0.02), at([0, 0.47 - i * 0.135, 1.2 + i * 0.3], [0.42, 0, 0]), 0xc48f5d);
    add(B.geo());
  }
  // さくと遠くの丘
  {
    const B = new Builder(); for (const [x0, x1, z] of [[-13, -7.6, -4.4], [-3.2, 4.4, -5.0], [7.8, 13, -4.6]]) { const n = Math.round((x1 - x0) / 0.62); for (let i = 0; i <= n; i++) { const x = mix(x0, x1, i / n); B.add(rbox(0.2, 0.86, 0.09, 0.045), trs([x, ground(x, z) + 0.36, z], [0, 0, rnd(-0.05, 0.05)]), 0xfffaf0, { low: 0xd9c9b8 }); } for (const y of [0.24, 0.56]) for (let i = 0; i < n; i++) { const a = mix(x0, x1, i / n), b = mix(x0, x1, (i + 1) / n), ya = ground(a, z) + y, yb = ground(b, z) + y; B.add(rbox(hyp(b - a, yb - ya) + 0.05, 0.1, 0.06, 0.03), trs([(a + b) / 2, (ya + yb) / 2, z - 0.06], [0, 0, Math.atan2(yb - ya, b - a)]), 0xf6ead8, { low: 0xd9c9b8 }); } }
    add(B.geo());
    const F = new Builder(), sp = new SphereGeometry(1, 40, 20); for (const [x, y, z, a, b, c, c2] of [[-13, -15.2, -24, 13, 6.4, 8, 0x9fd26c], [9, -15.6, -25, 15, 6.6, 8, 0x8ecb70], [-1, -17.6, -34, 21, 8, 8, 0x8fd0a0], [-24, -18, -40, 16, 9.6, 8, 0x8fcab8], [22, -18.6, -40, 18, 9.8, 8, 0x93cdbb]]) F.add(sp, trs([x, y, z], [0, 0, 0], [a, b, c]), c2, { low: 0x5fae7f });
    for (let i = 0; i < 60; i++) { const x = rnd(-20, 20), h = [[-13, -15.2, -24, 13, 6.4, 8], [9, -15.6, -25, 15, 6.6, 8]][x < -1 ? 0 : 1], u = (x - h[0]) / h[3]; if (Math.abs(u) > 0.95) continue; const w = rnd(-0.3, 0.75), rr = 1 - u * u - w * w; if (rr < 0.05) continue; const y = h[1] + h[4] * Math.sqrt(rr), s = rnd(0.35, 0.65); F.add(new IcosahedronGeometry(s, 2), trs([x, y + s * 0.6, h[2] + w * h[5]], [0, 0, 0], [1, 1.15, 1]), i % 5 ? (i % 2 ? 0x6fbb63 : 0x86c95f) : 0xffb3cb, { low: i % 5 ? 0x3f8a5a : 0xd77fa3 }); }
    W.far = add(F.geo(), new MeshStandardMaterial({ vertexColors: true, roughness: 1 }), false, false);
  }
  { const sk = new Mesh(new SphereGeometry(90, 48, 32), skyMat()); sk.frustumCulled = false; sk.renderOrder = -10; scene.add(sk); W.sky = sk.material; W.skyMesh = sk; }
  {
    const L = []; for (let i = 0; i < 6; i++) { const x = -22 + i * 9 + rnd(-2, 2), y = rnd(-6.3, -4.6), z = -36 - rnd(6), s = rnd(0.8, 1.35); for (let k = 0; k < 7; k++) L.push([i, x + (k - 3) * 0.95 * s, y + rnd(0.5) * s, z + rnd(-0.5, 0.5), s * (1.35 - Math.abs(k - 3) * 0.24) * rnd(0.85, 1.1)]); }
    const im = new InstancedMesh(new SphereGeometry(1, 20, 14), new MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xaecbe0, emissiveIntensity: 0.42 }), L.length); im.frustumCulled = false; scene.add(im); W.cloud = im.material;
    W.tick.push((dt, t) => { L.forEach((c, i) => { const x = ((c[1] + t * 0.12 + 30) % 60) - 30; im.setMatrixAt(i, M.compose(P.set(x, c[2], c[3]), Q.identity(), S.set(c[4], c[4] * 0.78, c[4]))); }); im.instanceMatrix.needsUpdate = true; });
  }
  // わら：たばねて巣とベッドにする
  {
    const crv = (c, w) => { const g = new CylinderGeometry(0.016, 0.02, 1, 4, 6, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + c * (0.25 - y * y)); p.setX(i, p.getX(i) + w * Math.sin(y * 5)); } g.computeVertexNormals(); g.setAttribute('color', new BufferAttribute(new Float32Array(p.count * 3).fill(1), 3)); return g; };
    const mat = soft(), cs = [0xf4c95d, 0xe8b047, 0xffdf8c, 0xd59a3c, 0xf9d26b].map((c) => new Color(c));
    const nest = new InstancedMesh(crv(0.55, 0.03), mat, 620), t = V3(), n = V3(), b = V3(), m3 = new Matrix4();
    for (let i = 0; i < 620; i++) { const a = rnd(TAU), v = rnd(-0.35, 2.75), R = NEST.r - 0.42, r = 0.44 + rnd(-0.06, 0.05); P.set(NEST.x + Math.cos(a) * (R + Math.cos(v) * r), 0.1 + Math.max(-0.05, Math.sin(v) * r * 1.15), NEST.z + Math.sin(a) * (R + Math.cos(v) * r) * 0.92); t.set(-Math.sin(a), rnd(-0.4, 0.4), Math.cos(a)).addScaledVector(V3(Math.cos(a), 0, Math.sin(a)), rnd(-0.45, 0.45)).normalize(); n.set(-Math.cos(a), 0, -Math.sin(a)).addScaledVector(t, -n.dot(t)).normalize(); b.crossVectors(t, n).normalize(); n.crossVectors(b, t); m3.makeBasis(b, t, n); Q.setFromRotationMatrix(m3); nest.setMatrixAt(i, M.compose(P, Q, S.set(1.5, rnd(0.8, 1.35), 1))); const k = 0.62 + 0.45 * ss(0, 0.5, P.y); C.copy(cs[i % 5]).multiplyScalar(k); nest.setColorAt(i, C); }
    nest.castShadow = nest.receiveShadow = true; nest.frustumCulled = false; scene.add(nest); W.nestStraw = nest;
    const B = new Builder(); const lathe = new LatheGeometry([[0, 0.12], [0.9, 0.15], [1.15, 0.3], [1.3, 0.46], [1.5, 0.36], [1.72, -0.05]].map((p) => new Vector2(p[0], p[1])), 40); B.add(lathe, trs([NEST.x, 0, NEST.z], [0, 0, 0], [1, 1, 0.92]), 0xb07a32, { low: 0x6e4420 }); B.add(new SphereGeometry(1, 24, 10), trs([BED.x, 0.02, BED.z], [0, 0, 0], [1.75, 0.16, 0.95]), 0xd9a24a, { low: 0x9a6a32 }); add(B.geo(), solid({ side: DoubleSide }));
    const fluff = new InstancedMesh(crv(0.2, 0.05), mat, 520); for (let i = 0; i < 520; i++) { const inN = i < 130, a = rnd(TAU), r = Math.sqrt(rnd()); if (inN) P.set(NEST.x + Math.cos(a) * r * 1.1, 0.17 + r * r * 0.12 + rnd(0.05), NEST.z + Math.sin(a) * r * 1.0); else { P.set(BED.x + Math.cos(a) * r * 1.8, 0, BED.z + Math.sin(a) * r * 1.0); P.y = ground(P.x, P.z) + 0.17 * (1 - r * r) + rnd(0.05); } Q.setFromEuler(E.set(Math.PI / 2 + rnd(-0.28, 0.28), rnd(TAU), 0, 'YXZ')); fluff.setMatrixAt(i, M.compose(P, Q, S.set(1.3, rnd(0.5, 0.95), 1))); fluff.setColorAt(i, C.copy(cs[i % 5]).multiplyScalar(inN ? rnd(0.5, 0.66) : rnd(0.85, 1.1))); }
    fluff.receiveShadow = true; fluff.castShadow = true; fluff.frustumCulled = false; scene.add(fluff);
  }
  return W;
}

// ── 花：割れた場所・置いた場所に咲いて、ずっと残る
export class Flowers {
  constructor(scene, cap = 260) {
    const B = new Builder(); B.add(new CylinderGeometry(0.018, 0.024, 0.42, 5), trs([0, 0.2, 0]), 0x6fb04a, { low: 0x4d8a3c });
    for (const s of [-1, 1]) B.add(new SphereGeometry(1, 6, 4), trs([s * 0.075, 0.12, 0], [0, 0, s * -0.75], [0.09, 0.018, 0.04]), 0x7cc255);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; B.add(new SphereGeometry(1, 7, 4), trs([Math.cos(a) * 0.105, 0.42 + 0.0, Math.sin(a) * 0.105], [0, -a, 0.32], [0.085, 0.026, 0.06]), 0xffffff, { tag: 1 }); }
    B.add(new SphereGeometry(1, 9, 5), trs([0, 0.435, 0], [0, 0, 0], [0.062, 0.045, 0.062]), 0xffc93c);
    const m = blade({ key: 'fl' }), f = m.onBeforeCompile; m.onBeforeCompile = (s) => { f(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTag;').replace('#include <color_vertex>', 'vColor=color*mix(vec3(1.),instanceColor.xyz,aTag);'); };
    this.im = new InstancedMesh(B.geo(), m, cap); this.im.frustumCulled = false; this.im.castShadow = true; this.im.receiveShadow = true; for (let i = 0; i < cap; i++) { this.im.setMatrixAt(i, M.makeScale(0, 0, 0)); this.im.setColorAt(i, C.setHex(0xffffff)); } scene.add(this.im); this.L = []; this.cap = cap; this.k = 0;
  }
  ok(x, z) { return pondE(x, z) > 1.4 && hyp(x - NEST.x, z - NEST.z) > 1.95 && hyp((x - BED.x) / 1.25, z - BED.z) > 1.35 && hyp(x - SLAB.x, z - SLAB.z) > 1.6 && hyp(x - PEAK.x, z - PEAK.z) > 0.95 && Math.abs(x) < 7.6 && z > -4.4 && z < 5.2 && !(x < -3.8 && z < -2); }
  add(x, z, color, delay = 0, keep) { if (!keep) { if (!this.ok(x, z)) return false; for (const f of this.L) if (hyp(f.x - x, f.z - z) < 0.24) return false; } const f = { x, z, y: ground(x, z), s: rnd(0.72, 1.12), a: rnd(TAU), t: -delay }; const i = this.k++ % this.cap; this.L[i] = f; this.im.setColorAt(i, C.setHex(color)); this.im.instanceColor.needsUpdate = true; return true; }
  ring(x, z, cols, n = 9, r0 = 0.75, r1 = 1.35) { let k = 0; for (let i = 0; i < n * 2 && k < n; i++) { const a = (i / n) * TAU * 1.31 + rnd(0.5), r = rnd(r0, r1) + (r0 > 0.6 && r0 < 1.5 ? 0.5 * Math.max(0, Math.sin(a)) ** 3 : 0); if (this.add(x + Math.cos(a) * r, z + Math.sin(a) * r * 0.9, cols[k % cols.length], k * 0.07)) k++; } return k; }
  step(dt) { let ch = false; this.L.forEach((f, i) => { if (f.t > 1.2) return; ch = true; f.t += dt; const s = f.t <= 0 ? 0 : f.s * ease.elastic(clamp(f.t / 1.1)); this.im.setMatrixAt(i, M.compose(P.set(f.x, f.y - 0.02, f.z), Q.setFromEuler(E.set(0.2, f.a, 0.1)), S.set(s, s, s))); }); if (ch) this.im.instanceMatrix.needsUpdate = true; this.im.count = this.L.length; this.im.visible = this.L.length > 0; }
}

// ── 旗：割れ方ずかん。まだ見ていない割れ方は影絵、見つけたら色がつく
const FC = 256;
export class Flags {
  constructor(scene) {
    this.c = document.createElement('canvas'); this.c.width = FC * 4; this.c.height = FC * 2; this.g = this.c.getContext('2d'); this.tex = new CanvasTexture(this.c); this.tex.colorSpace = SRGBColorSpace; this.tex.anisotropy = 4;
    const A = V3(COOP.x + 1.0, 3.42, COOP.z + 0.3), Z = V3(TREE.x - 1.0, 3.3, TREE.z + 0.2); this.at = (u) => V3(mix(A.x, Z.x, u), mix(A.y, Z.y, u) - 0.75 * 4 * u * (1 - u), mix(A.z, Z.z, u));
    const rope = new Mesh(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 24 }, (_, i) => this.at(i / 23))), 60, 0.025, 6), new MeshStandardMaterial({ color: 0xc99a6a, roughness: 0.9 })); rope.castShadow = true; scene.add(rope);
    const mat = new MeshStandardMaterial({ map: this.tex, roughness: 0.85, side: DoubleSide, transparent: false, alphaTest: 0.5 }); this.m = []; this.got = Array(8).fill(0);
    for (let i = 0; i < 8; i++) { const g = new PlaneGeometry(0.98, 1.02, 6, 6); g.translate(0, -0.5, 0); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) * 0.98 + 0.01 + (i % 4)) / 4, (uv.getY(k) * 0.98 + 0.01 + (i < 4 ? 1 : 0)) / 2); const m = new Mesh(g, mat); m.position.copy(this.at(0.108 + (i / 7) * 0.735)); m.castShadow = true; scene.add(m); this.m.push({ m, spin: 0, s: 1, v: 0 }); this.draw(i); }
    this.tex.needsUpdate = true;
  }
  world(i) { return this.m[i].m.position; }
  open(i, quiet) { if (this.got[i]) return false; this.got[i] = 1; if (quiet) { this.draw(i); this.tex.needsUpdate = true; } else this.m[i].spin = 0.0001; return true; }
  step(dt, t) { this.m.forEach((o, i) => { let ry = 0; if (o.spin > 0) { const a = o.spin; o.spin += dt * 1.25; if (a < 0.42 && o.spin >= 0.42) { this.draw(i); this.tex.needsUpdate = true; } ry = ease.io(clamp(o.spin)) * TAU * 2; o.m.scale.setScalar(1 + 0.8 * Math.sin(clamp(o.spin) * Math.PI)); if (o.spin >= 1.3) { o.spin = 0; o.m.scale.setScalar(1); } } o.m.rotation.set(-0.18 + 0.09 * Math.sin(t * 1.4 + i * 0.8), ry, 0.05 * Math.sin(t * 1.1 + i * 1.3)); }); }
  draw(i) {
    const g = this.g, on = this.got[i], x0 = (i % 4) * FC, y0 = i < 4 ? 0 : FC; g.save(); g.setTransform(1, 0, 0, 1, x0, y0); g.clearRect(0, 0, FC, FC);
    const bg = ['#bfe8a0', '#ffd9a0', '#a9e3f2', '#fbe3cf', '#ffc9d6', '#d8c7f5', '#c9d8f2', '#fff0a8'][i];
    g.beginPath(); g.moveTo(10, 4); g.lineTo(246, 4); g.lineTo(246, 206); g.quadraticCurveTo(128, 296, 10, 206); g.closePath(); g.fillStyle = on ? bg : '#f3ead9'; g.fill(); g.lineWidth = 12; g.strokeStyle = on ? '#ffffff' : '#ded0b8'; g.stroke();
    g.translate(128, 118); this.icon(g, i, on); g.restore();
  }
  icon(g, i, on) {
    const F = (c) => (on ? c : '#cdbda3'), el = (x, y, a, b, c, r = 0) => { g.fillStyle = F(c); g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }, poly = (p, c) => { g.fillStyle = F(c); g.beginPath(); p.forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](q[0], q[1])); g.fill(); };
    const face = (x, y, s, sm = 1) => { if (!on) return; g.fillStyle = '#33201f'; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(x + k * 15 * s, y, 5.5 * s, 7.5 * s, 0, 0, 7); g.fill(); } g.strokeStyle = '#33201f'; g.lineWidth = 4.5 * s; g.lineCap = 'round'; g.beginPath(); g.arc(x, y + 5 * s, 8 * s, 0.2, Math.PI - 0.2); g.stroke(); };
    const white = (y, a, b) => { g.fillStyle = F('#fff'); g.beginPath(); for (let k = 0; k <= 60; k++) { const t = (k / 60) * TAU, r = 1 + 0.1 * Math.sin(t * 5 + 1); g.lineTo(Math.cos(t) * a * r, y + Math.sin(t) * b * r); } g.fill(); }; const Y = '#ffb81f', gap = () => { if (!on) { g.strokeStyle = '#f3ead9'; g.lineWidth = 7; g.stroke(); } };
    const hat = (x, y, s, c = '#fff8ea') => poly([[-36, 0], [-24, -10], [-12, 2], [0, -10], [12, 2], [24, -10], [36, 0], [30, -26], [14, -44], [-14, -44], [-30, -26]].map((p) => [x + p[0] * s, y + p[1] * s]), c);
    if (i === 0) { white(46, 86, 26); el(0, 12, 50, 46, Y); gap(); face(0, 10, 1.1); for (const [x, y] of [[-84, 10], [84, 4], [70, 56]]) { for (let k = 0; k < 5; k++) el(x + Math.cos(k * 1.257) * 10, y + Math.sin(k * 1.257) * 10, 8, 8, '#ff8fb0'); el(x, y, 6, 6, '#fff3a0'); } }
    if (i === 1) { white(30, 92, 46); el(0, 14, 44, 38, Y); gap(); poly([[-42, 0], [-4, 0], [-8, 20], [-34, 20]], '#3a3350'); poly([[42, 0], [4, 0], [8, 20], [34, 20]], '#3a3350'); el(74, -66, 20, 20, '#ff8a3c'); for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; el(74 + Math.cos(a) * 32, -66 + Math.sin(a) * 32, 5, 5, '#ff8a3c'); } }
    if (i === 2) { el(0, -4, 42, 40, Y); gap(); face(0, -8, 1); g.lineWidth = 24; for (let k = 0; k < 10; k++) { g.strokeStyle = F(k % 2 ? '#fff' : '#ff6a7d'); g.beginPath(); g.ellipse(0, 30, 62, 22, 0, k * 0.628, k * 0.628 + 0.63); g.stroke(); } g.strokeStyle = F('#3aa9cf'); g.lineWidth = 9; for (const y of [66, 84]) { g.beginPath(); for (let x = -90; x <= 90; x += 6) g.lineTo(x, y + 6 * Math.sin(x * 0.12 + y)); g.stroke(); } }
    if (i === 3) { for (const [x, y, r] of [[-46, 6, 26], [46, 6, 26], [0, -14, 34], [-26, -10, 28], [26, -10, 28]]) el(x, y, r, r, '#fff'); el(-60, 32, 22, 11, '#8a5f54', -0.3); el(60, 32, 22, 11, '#8a5f54', 0.3); el(0, 40, 44, 42, '#8a5f54'); gap(); face(0, 34, 1.1); el(0, -46, 34, 28, Y); gap(); face(0, -50, 0.7); }
    if (i === 4) { el(0, 34, 58, 54, '#fffaf0'); gap(); poly([[-9, 40], [9, 40], [0, 58]], '#f7a531'); if (on) face(0, 26, 0.9); el(0, -36, 38, 32, Y); gap(); face(0, -40, 0.75); el(-8, 64, 8, 11, '#f0523f'); el(8, 64, 8, 11, '#f0523f'); }
    if (i === 5) { poly([[-20, -96], [66, -96], [60, 96], [-34, 96]], '#b98457'); g.fillStyle = F('#fff'); g.beginPath(); g.moveTo(-14, -74); g.lineTo(26, -74); g.lineTo(34, 20); g.lineTo(-22, 20); g.fill(); el(6, 30, 44, 42, Y); gap(); face(6, 28, 1); }
    if (i === 6) { poly([[-86, 92], [-40, 18], [0, 64], [40, 18], [86, 92]], '#9a97b8'); el(-46, 6, 34, 26, '#fff8ea', -0.5); el(46, 6, 34, 26, '#fff8ea', 0.5); el(0, -10, 40, 38, Y); gap(); face(0, -8, 0.95); poly([[-40, -30], [40, -30], [40, -18], [-40, -18]], '#fff'); el(0, -24, 8, 8, '#ff4b4b'); if (on) { g.strokeStyle = '#ffd23c'; g.lineWidth = 7; for (let k = 0; k < 7; k++) { const a = -Math.PI * (0.1 + k * 0.133); g.beginPath(); g.moveTo(Math.cos(a) * 62, -14 + Math.sin(a) * 58); g.lineTo(Math.cos(a) * 88, -14 + Math.sin(a) * 84); g.stroke(); } } }
    if (i === 7) { for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU, r = k % 2 ? 84 : 66; el(Math.cos(a) * r, Math.sin(a) * r * 0.95, 9, 9, ['#ff6f91', '#ffb81f', '#5cc6e8', '#9ad45c'][k % 4]); } el(0, 0, 40, 50, '#f5b921'); gap(); if (on) { el(-14, -20, 9, 13, '#fff3b0', 0.5); } }
  }
}

// ── さくの小さな旗：まちがいずかん
export class SmallFlags {
  constructor(scene) {
    this.c = document.createElement('canvas'); this.c.width = FC * 5; this.c.height = FC; this.g = this.c.getContext('2d'); this.tex = new CanvasTexture(this.c); this.tex.colorSpace = SRGBColorSpace; this.tex.anisotropy = 4; const mat = new MeshStandardMaterial({ map: this.tex, roughness: 0.85, side: DoubleSide, alphaTest: 0.5 }); this.m = []; this.got = Array(5).fill(0);
    for (let i = 0; i < 5; i++) { const g = new PlaneGeometry(0.74, 0.77, 4, 4); g.translate(0, -0.38, 0); const uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) * 0.98 + 0.01 + i) / 5, uv.getY(k) * 0.98 + 0.01); const x = [-2.65, -1.5, 1.05, 2.2, 3.35][i], m = new Mesh(g, mat); m.position.set(x, 1.0, -4.6); m.castShadow = true; scene.add(m); this.m.push({ m, spin: 0 }); this.draw(i); } this.tex.needsUpdate = true;
  }
  world(i) { return this.m[i].m.position; }
  open(i, quiet) { if (this.got[i]) return false; this.got[i] = 1; if (quiet) { this.draw(i); this.tex.needsUpdate = true; } else this.m[i].spin = 0.0001; return true; }
  step(dt, t) { this.m.forEach((o, i) => { let ry = 0; if (o.spin > 0) { const a = o.spin; o.spin += dt * 1.25; if (a < 0.42 && o.spin >= 0.42) { this.draw(i); this.tex.needsUpdate = true; } ry = ease.io(clamp(o.spin)) * TAU * 2; const k = Math.sin(clamp(o.spin) * Math.PI); o.m.scale.setScalar(1 + 0.9 * k); o.m.position.y = 1.0 + 0.8 * k; o.m.position.z = -4.6 + 0.8 * k; if (o.spin >= 1.3) { o.spin = 0; o.m.scale.setScalar(1); } } o.m.rotation.set(-0.12 + 0.06 * Math.sin(t * 1.5 + i), ry, 0.03 * Math.sin(t * 1.2 + i * 1.7)); }); }
  draw(i) {
    const g = this.g, on = this.got[i], bg = ['#ffe3ea', '#ffe0b0', '#b9e8f5', '#e6f3c4', '#dccdf7'][i], F = (c) => (on ? c : '#cdbda3'), K = '#33201f', el = (x, y, a, b, c, r = 0) => { g.fillStyle = F(c); g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); }, poly = (p, c) => { g.fillStyle = F(c); g.beginPath(); p.forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](q[0], q[1])); g.fill(); }, gap = () => { if (!on) { g.strokeStyle = '#f3ead9'; g.lineWidth = 7; g.stroke(); } };
    const eyes = (x, y, s, w = 15) => { if (!on) return; for (const k of [-1, 1]) { g.fillStyle = K; g.beginPath(); g.ellipse(x + k * w * s, y, 5.5 * s, 7.5 * s, 0, 0, 7); g.fill(); } }, beak = (x, y, s) => poly([[x - 9 * s, y], [x + 9 * s, y], [x, y + 13 * s]], '#f59a2b'), egg = (x, y, s, c) => { g.fillStyle = F(c); g.beginPath(); g.moveTo(x, y - 58 * s); g.bezierCurveTo(x + 34 * s, y - 58 * s, x + 47 * s, y - 8 * s, x + 45 * s, y + 14 * s); g.bezierCurveTo(x + 42 * s, y + 58 * s, x - 42 * s, y + 58 * s, x - 45 * s, y + 14 * s); g.bezierCurveTo(x - 47 * s, y - 8 * s, x - 34 * s, y - 58 * s, x, y - 58 * s); g.fill(); }, zig = (x, y, s, c, up) => { const p = []; for (let k = 0; k <= 8; k++) p.push([x + (-44 + k * 11) * s, y + (k % 2 ? 8 : -6) * s]); poly([...p, [x + 38 * s, y + up * 34 * s], [x + 14 * s, y + up * 50 * s], [x - 14 * s, y + up * 50 * s], [x - 38 * s, y + up * 34 * s]], c); };
    g.save(); g.setTransform(1, 0, 0, 1, i * FC, 0); g.clearRect(0, 0, FC, FC); g.beginPath(); g.roundRect(12, 8, 232, 232, 34); g.fillStyle = on ? bg : '#f3ead9'; g.fill(); g.lineWidth = 12; g.strokeStyle = on ? '#fff' : '#ded0b8'; g.stroke(); g.translate(128, 124);
    if (i === 0) { // ひつじの顔（まき毛・耳・ひとみ）の上に、ヒナが すわっている
      for (const [x, y, r] of [[-58, 40, 27], [58, 40, 27], [-44, 72, 27], [44, 72, 27], [0, 84, 30], [-42, 12, 27], [42, 12, 27], [0, 2, 30]]) el(x, y, r, r, '#fff'); el(0, 44, 56, 50, '#fff');
      for (const k of [-1, 1]) { el(k * 56, 40, 23, 11, '#b98a7c', k * 0.45); gap(); } el(0, 52, 36, 38, '#b98a7c'); gap(); eyes(0, 46, 1.15, 14); el(0, 68, 9, 6, '#7a4c42'); for (const [x, y, r] of [[-20, 16, 15], [0, 11, 17], [20, 16, 15]]) el(x, y, r, r, '#fff');
      el(0, -44, 35, 34, '#ffdc4e'); gap(); for (const [x, y] of [[-22, -14], [0, -9], [22, -14]]) el(x, y, 15, 12, '#fff'); eyes(0, -50, 0.85); beak(0, -44, 0.85); }
    if (i === 1) { g.lineCap = g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = F('#f59a2b'); for (const p of [[[-16, 40], [-44, 66], [-66, 62]], [[16, 40], [34, 78], [60, 80]]]) { g.beginPath(); p.forEach((q, k) => g[k ? 'lineTo' : 'moveTo'](...q)); g.stroke(); } egg(0, -12, 1.12, '#ffb3c7'); gap(); if (on) { el(0, -16, 36, 18, '#2b1713'); for (const x of [-14, 14]) el(x, -16, 8, 10, '#fff'); for (const x of [-11, 17]) el(x, -15, 4, 6, '#2b1713'); } g.strokeStyle = F('#ff8a3c'); g.lineWidth = 8; for (const y of [-40, -10, 20]) { g.beginPath(); g.moveTo(-92, y); g.lineTo(-66, y); g.stroke(); } }
    if (i === 2) { g.lineWidth = 9; g.strokeStyle = F('#b98457'); g.beginPath(); g.moveTo(-26, 20); g.lineTo(-26, -88); g.stroke(); poly([[-20, -86], [58, -44], [-20, -14]], '#7cc668'); gap(); el(14, 0, 31, 31, '#8fd3f5'); gap(); eyes(14, -4, 0.8); beak(14, 3, 0.75); zig(0, 34, 1.5, '#fff1dc', 1); g.strokeStyle = F('#3aa9cf'); g.lineWidth = 11; for (const y of [78, 98]) { g.beginPath(); for (let x = -92; x <= 92; x += 6) g.lineTo(x, y - 4 + 7 * Math.sin(x * 0.12 + y)); g.stroke(); } }
    if (i === 3) { el(0, -26, 50, 46, '#fffaf0'); gap(); for (const x of [-15, 0, 15]) el(x, -72, 10, 14, '#f0523f'); eyes(0, -32, 1); beak(0, -20, 1); for (const [x, c] of [[-54, '#ffb3c7'], [0, '#9ddbea'], [54, '#fff1dc']]) { egg(x, 56, 0.66, c); gap(); } }
    if (i === 4) { zig(0, 22, 1.45, '#cbb5f3', 1); gap(); el(0, 0, 44, 36, '#ffb81f'); gap(); eyes(0, -6, 1.15, 16); if (on) { g.fillStyle = '#7d2a2c'; g.beginPath(); g.arc(0, 6, 14, 0, Math.PI); g.fill(); } g.save(); g.translate(6, -52); g.rotate(0.22); zig(0, 0, 1.2, '#cbb5f3', -1); gap(); g.restore(); }
    g.restore();
  }
}

// ── 羽の ふとん：失敗しておどろくたび、めんどりの羽が1枚ずつ巣にたまる
export class Down {
  constructor(scene, cap = 28) {
    const T = 7, W = 5, p = [], c = [], ix = []; for (let j = 0; j <= T; j++) for (let i = 0; i <= W; i++) { const v = j / T, u = (i / W) * 2 - 1, w = 0.36 * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.07)) ** 0.7 * (0.72 + 0.28 * v); p.push(u * w, 0.34 * v * v + 0.12 * (1 - Math.abs(u)), v * 1.5 - 0.6); const k = mix(0.86, 1, v) * (Math.abs(u) < 0.1 ? 0.92 : 1); c.push(k, k * 0.985, k * 0.95); } for (let j = 0; j < T; j++) for (let i = 0; i < W; i++) { const a = j * (W + 1) + i; ix.push(a, a + W + 1, a + 1, a + 1, a + W + 1, a + W + 2); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.setIndex(ix); g.computeVertexNormals(); this.im = new InstancedMesh(g, soft({ side: DoubleSide, roughness: 0.95 }), cap); this.im.frustumCulled = false; this.im.castShadow = this.im.receiveShadow = true; this.im.count = 0; this.im.visible = false; scene.add(this.im); this.L = []; this.cap = cap;
  }
  get n() { return this.L.length; }
  add(x, y, z, quiet) { const i = this.L.length; if (i >= this.cap) return false; const a = i * 2.4 + 0.5, ed = i % 3 === 2, r = ed ? 1.34 : 0.3 + 0.78 * Math.sqrt(((i * 0.62) % 1) * 0.9 + 0.05); this.L.push({ x, y, z, t: quiet ? 9 : 0, T: 2.6 + rnd(0.5), gx: NEST.x + Math.cos(a) * r, gz: NEST.z + Math.sin(a) * r * 0.9, gy: ed ? 0.55 : 0.24 + 0.1 * r * r + 0.004 * i, a: a + rnd(-0.6, 0.6), b: ed ? 0.5 : 0.12 + rnd(0.2), s: rnd(0.34, 0.46), ph: rnd(TAU), hop: 0, v: 0 }); return true; }
  puff(v) { for (const f of this.L) if (f.t >= f.T) { f.v = v * rnd(0.5, 1.2); f.hop = 0.01; } }
  step(dt, t) {
    let n = 0; for (const f of this.L) { const was = f.t < f.T; f.t += dt; const u = clamp(f.t / f.T), k = 1 - u; if (f.hop > 0) { f.hop += f.v * dt; f.v -= 5 * dt; if (f.hop <= 0) f.hop = f.v = 0; } const sw = was ? 0.9 * k * Math.sin(f.t * 3.1 + f.ph) : 0; P.set(mix(f.x, f.gx, ss(0, 1, u)) + sw, mix(f.y, f.gy, u * u) + 1.5 * Math.sin(Math.PI * Math.min(1, u * 1.15)) * k + f.hop, mix(f.z, f.gz, ss(0, 1, u)) + sw * 0.4); Q.setFromEuler(E.set(-f.b + (was ? Math.sin(f.t * 3.1 + f.ph) * 0.7 * k : 0), f.a + k * 3 + f.hop * 2, (was ? 0.9 * k * Math.cos(f.t * 3.1 + f.ph) : 0), 'YXZ')); E.order = 'XYZ'; this.im.setMatrixAt(n++, M.compose(P, Q, S.setScalar(f.s * (was ? 1 + 0.5 * k : 1)))); if (was && f.t >= f.T && this.land) this.land(f); }
    this.im.count = n; this.im.visible = n > 0; if (n) this.im.instanceMatrix.needsUpdate = true;
  }
}
