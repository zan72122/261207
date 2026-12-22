// 造形キット：色・質感・発光・陰りを頂点に持たせ、全部を1種類の材質で描く
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, ok } from './util.js';

export const U = { // 全材質で共有する値
  uNight: { value: 0 }, uTime: { value: 0 }, uLamp: { value: ok(.8, .13, 68) }, uRim: { value: .16 }, uRimC: { value: ok(.95, .04, 90) }, uFlash: { value: new THREE.Color(0, 0, 0) },
};
export const mats = [];
export function uber(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: 1, side: o.side || THREE.FrontSide });
  const pulse = { value: 0 };
  m.userData.pulse = pulse;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uPulse: pulse });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFx;attribute vec2 aMat;varying vec3 vFx;varying vec2 vMat;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFx=aFx;vMat=aMat;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFx;varying vec2 vMat;uniform float uNight,uTime,uRim,uPulse;uniform vec3 uLamp,uRimC,uFlash;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMat.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMat.y;')
      .replace('#include <emissivemap_fragment>', `
        float fr=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
        float glow=vFx.x<0.?-vFx.x:vFx.x*uNight;
        totalEmissiveRadiance+=diffuseColor.rgb*(glow*2.2+uLamp*(vFx.y*uNight*1.5)+uFlash)+mix(diffuseColor.rgb,uRimC,.4)*fr*uRim*vFx.z;
        totalEmissiveRadiance+=vec3(1.,.72,.25)*uPulse*(.25+fr*1.6);`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse*=vFx.z;reflectedLight.directDiffuse*=mix(1.,vFx.z,.45);reflectedLight.indirectSpecular*=vFx.z;');
  };
  m.customProgramCacheKey = () => 'uber';
  mats.push(m);
  return m;
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
// ジオメトリに色と質感を塗って配置する。c は色、または (x,y,z,nx,ny,nz)=>色（配置前の座標）
export function P(g, c, o = {}) {
  g = g.clone();
  if (!g.index) { const n = g.attributes.position.count, a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = i; g.setIndex(new THREE.BufferAttribute(a, 1)); }
  else if (!(g.index.array instanceof Uint32Array)) g.setIndex(new THREE.BufferAttribute(new Uint32Array(g.index.array), 1));
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const p = g.attributes.position, nr = g.attributes.normal, n = p.count;
  const col = new Float32Array(n * 3), fx = new Float32Array(n * 3), mt = new Float32Array(n * 2);
  const { r = .72, m = 0, e = 0, ao = null, l = 0 } = o;
  for (let i = 0; i < n; i++) {
    const cc = typeof c === 'function' ? c(p.getX(i), p.getY(i), p.getZ(i), nr.getX(i), nr.getY(i), nr.getZ(i)) : c;
    col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b;
    fx[i * 3] = e; fx[i * 3 + 1] = l; fx[i * 3 + 2] = ao ? ao(p.getX(i), p.getY(i), p.getZ(i)) : 1;
    mt[i * 2] = r; mt[i * 2 + 1] = m;
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aFx', new THREE.BufferAttribute(fx, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(mt, 2));
  return T(g, o.at, o.rot, o.s);
}
export function T(g, at = [0, 0, 0], rot = [0, 0, 0], s = 1) {
  _e.set(...rot); _q.setFromEuler(_e); Array.isArray(s) ? _s.set(...s) : _s.setScalar(s); _p.set(...at);
  _m.compose(_p, _q, _s); g.applyMatrix4(_m); return g;
}
export const merge = l => mergeGeometries(l.flat(Infinity).filter(Boolean), false);
export const G = {
  box: (x, y, z, r = .04, seg = 2) => new RoundedBoxGeometry(x, y, z, seg, Math.min(r, x / 2.01, y / 2.01, z / 2.01)),
  sph: (r = 1, w = 20, h = 14) => new THREE.SphereGeometry(r, w, h),
  dome: (r = 1, a = Math.PI / 2, w = 28, h = 12) => new THREE.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, a),
  cyl: (a, b, h, n = 20, hs = 1, open = false) => new THREE.CylinderGeometry(a, b, h, n, hs, open),
  cone: (r, h, n = 20) => new THREE.ConeGeometry(r, h, n),
  tor: (r, t, a = Math.PI * 2, n = 28, k = 10) => new THREE.TorusGeometry(r, t, k, n, a),
  cap: (r, l, n = 12) => new THREE.CapsuleGeometry(r, l, 5, n),
  lathe: (pts, n = 28, a0 = 0, a = Math.PI * 2) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n, a0, a),
  tube: (pts, r, n = 24, k = 8, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), closed), n, r, k, closed),
  ext: (shape, d, bevel = .02, seg = 10) => new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: seg }).translate(0, 0, -d / 2),
};
export const aoY = (h, lo = .55) => (x, y) => lo + (1 - lo) * clamp(y / h);
export function star(n, R, r) { const s = new THREE.Shape(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + Math.PI / 2, q = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; }

// ── 粘土のようにつながる造形：距離関数の滑らかな合成 → Surface Nets
// prims: {p,r}（r が配列なら楕円体） / {a,b,r,r2} カプセル。c は色、k はなじませ幅。paint は後塗り
export function sculpt(prims, o = {}) {
  const { cell = .035, paint = [], rough = .78 } = o;
  const df = (q, x, y, z) => {
    if (q.a) {
      const bx = q.b[0] - q.a[0], by = q.b[1] - q.a[1], bz = q.b[2] - q.a[2], ax = x - q.a[0], ay = y - q.a[1], az = z - q.a[2];
      const h = clamp((ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz));
      return Math.hypot(ax - bx * h, ay - by * h, az - bz * h) - (q.r + ((q.r2 ?? q.r) - q.r) * h);
    }
    const r = q.r, X = x - q.p[0], Y = y - q.p[1], Z = z - q.p[2];
    if (typeof r === 'number') return Math.hypot(X, Y, Z) - r;
    let x1 = X, y1 = Y, z1 = Z;
    if (q.rz) { const c = Math.cos(q.rz), s = Math.sin(q.rz); x1 = X * c + Y * s; y1 = -X * s + Y * c; }
    if (q.rx) { const c = Math.cos(q.rx), s = Math.sin(q.rx), t = y1 * c + z1 * s; z1 = -y1 * s + z1 * c; y1 = t; }
    const k0 = Math.hypot(x1 / r[0], y1 / r[1], z1 / r[2]), k1 = Math.hypot(x1 / r[0] ** 2, y1 / r[1] ** 2, z1 / r[2] ** 2);
    return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1;
  };
  const f = (x, y, z) => { let d = 9; for (const q of prims) { const e = df(q, x, y, z), k = q.k ?? .06; if (q.sub) { const h = clamp(.5 - .5 * (d + e) / k); d = d + (-e - d) * h + k * h * (1 - h); continue; } const h = clamp(.5 + .5 * (e - d) / k); d = e + (d - e) * h - k * h * (1 - h); } return d; };
  const lo = [9, 9, 9], hi = [-9, -9, -9];
  for (const q of prims) if (!q.sub) for (const c of q.a ? [q.a, q.b] : [q.p]) { const r = q.a ? Math.max(q.r, q.r2 ?? 0) : Array.isArray(q.r) ? Math.max(...q.r) : q.r; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], c[i] - r - cell * 2); hi[i] = Math.max(hi[i], c[i] + r + cell * 2); } }
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1;
  const v = new Float32Array(nx * ny * nz), id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) v[id(i, j, k)] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const map = new Int32Array(nx * ny * nz).fill(-1), pos = [], nor = [], col = [], idx = [], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const grad = (x, y, z) => { const e = .006; const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0; const c = []; for (let q = 0; q < 8; q++) { c[q] = v[id(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; if (c[q] < 0) mask |= 1 << q; }
    if (!mask || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of E) if ((c[a] < 0) !== (c[b] < 0)) { const t = c[a] / (c[a] - c[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    let x = lo[0] + (i + sx / n) * cell, y = lo[1] + (j + sy / n) * cell, z = lo[2] + (k + sz / n) * cell;
    let g = grad(x, y, z), d = f(x, y, z); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; g = grad(x, y, z);
    map[id(i, j, k)] = pos.length / 3; pos.push(x, y, z); nor.push(...g);
    let R = 0, GG = 0, B = 0, W = 0; for (const q of prims) if (!q.sub) { const w = Math.exp(-Math.max(-.02, df(q, x, y, z)) * 55); R += q.c.r * w; GG += q.c.g * w; B += q.c.b * w; W += w; }
    R /= W; GG /= W; B /= W;
    for (const q of paint) { const w = q.fn ? q.fn(x, y, z) : clamp(.5 - df(q, x, y, z) / .03); R += (q.c.r - R) * w; GG += (q.c.g - GG) * w; B += (q.c.b - B) * w; }
    col.push(R, GG, B);
  }
  const quad = (a, b, c, d, flip) => flip ? idx.push(a, c, b, a, d, c) : idx.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = v[id(i, j, k)] < 0;
    if (s !== v[id(i + 1, j, k)] < 0) quad(map[id(i, j - 1, k - 1)], map[id(i, j, k - 1)], map[id(i, j, k)], map[id(i, j - 1, k)], !s);
    if (s !== v[id(i, j + 1, k)] < 0) quad(map[id(i - 1, j, k - 1)], map[id(i - 1, j, k)], map[id(i, j, k)], map[id(i, j, k - 1)], !s);
    if (s !== v[id(i, j, k + 1)] < 0) quad(map[id(i - 1, j - 1, k)], map[id(i, j - 1, k)], map[id(i, j, k)], map[id(i - 1, j, k)], !s);
  }
  const n = pos.length / 3, g = new THREE.BufferGeometry(), fx = new Float32Array(n * 3), mt = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) { fx[i * 3 + 1] = .25; fx[i * 3 + 2] = 1; mt[i * 2] = rough; }
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(idx), 1));
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nor), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
  g.setAttribute('aFx', new THREE.BufferAttribute(fx, 3)); g.setAttribute('aMat', new THREE.BufferAttribute(mt, 2));
  return g;
}
