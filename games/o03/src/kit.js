// Geometry builder + the one shared "candy" material.
// Every mesh carries vertex colour and aM = (roughness, glow), so the whole game needs only a few shader programs.
import { BufferGeometry, Float32BufferAttribute, Matrix4, Matrix3, Vector3, Euler, Quaternion, Color, MeshStandardMaterial, Shape, ExtrudeGeometry, Mesh, Group } from 'three';

export const TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = a => a[Math.random() * a.length | 0];
export function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const cc = new Map();
export function col(h) { if (h && h.length === 3 && typeof h !== 'string') return h; let c = cc.get(h); if (!c) { const k = new Color(h); c = [k.r, k.g, k.b]; cc.set(h, c); } return c; }
export const mix = (a, b, t) => { a = col(a); b = col(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };

const _m = new Matrix4(), _n = new Matrix3(), _v = new Vector3(), _q = new Quaternion(), _e = new Euler(), _s = new Vector3();

// ---- primitives return {p:[],n:[],i:[]} ------------------------------------------------
// general smooth surface; wrapped seams share vertices so shading stays smooth
export function grid(nu, nv, fn, wu = false, wv = false) {
  const p = [], i = [], cu = wu ? nu : nu + 1, cv = wv ? nv : nv + 1;
  for (let b = 0; b < cv; b++) for (let a = 0; a < cu; a++) { const q = fn(a / nu, b / nv); p.push(q[0], q[1], q[2]); }
  for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) {
    const a1 = (a + 1) % cu, b1 = (b + 1) % cv, A = b * cu + a, B = b * cu + a1, C = b1 * cu + a1, D = b1 * cu + a;
    i.push(A, B, D, B, C, D);
  }
  return finish(p, i);
}
function finish(p, i) {
  let vol = 0, cx = 0, cy = 0, cz = 0; const N = p.length / 3;
  for (let k = 0; k < p.length; k += 3) { cx += p[k]; cy += p[k + 1]; cz += p[k + 2]; } cx /= N; cy /= N; cz /= N;
  const n = new Float32Array(p.length);
  for (let k = 0; k < i.length; k += 3) {
    const a = i[k] * 3, b = i[k + 1] * 3, c = i[k + 2] * 3;
    const ax = p[a] - cx, ay = p[a + 1] - cy, az = p[a + 2] - cz, bx = p[b] - cx, by = p[b + 1] - cy, bz = p[b + 2] - cz, dx = p[c] - cx, dy = p[c + 1] - cy, dz = p[c + 2] - cz;
    vol += ax * (by * dz - bz * dy) - ay * (bx * dz - bz * dx) + az * (bx * dy - by * dx);
    const ex = bx - ax, ey = by - ay, ez = bz - az, fx = dx - ax, fy = dy - ay, fz = dz - az;
    const nx = ey * fz - ez * fy, ny = ez * fx - ex * fz, nz = ex * fy - ey * fx;
    for (const q of [a, b, c]) { n[q] += nx; n[q + 1] += ny; n[q + 2] += nz; }
  }
  const s = vol < 0 ? -1 : 1;
  if (s < 0) for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; }
  // weld normals of coincident poles
  for (let k = 0; k < n.length; k += 3) { const l = Math.hypot(n[k], n[k + 1], n[k + 2]) || 1; n[k] *= s / l; n[k + 1] *= s / l; n[k + 2] *= s / l; }
  return { p, n, i };
}
export function flip(g) { const n = g.n.map(v => -v), i = g.i.slice(); for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } return { p: g.p, n, i }; }
export const sph = (rx, ry = rx, rz = rx, w = 24, h = 14) => { // analytic normals: no pole artefacts
  const p = [], n = [], i = [];
  for (let b = 0; b <= h; b++) for (let a = 0; a <= w; a++) {
    const t = b / h * Math.PI, f = a / w * TAU, x = Math.sin(t) * Math.cos(f), y = Math.cos(t), z = Math.sin(t) * Math.sin(f);
    p.push(x * rx, y * ry, z * rz); const l = Math.hypot(x / rx, y / ry, z / rz); n.push(x / rx / l, y / ry / l, z / rz / l);
  }
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const A = b * (w + 1) + a, B = A + 1, D = A + w + 1, C = D + 1; i.push(A, B, D, B, C, D); }
  return { p, n, i };
};
// profile: [[r,y],...] optionally smoothed with Catmull-Rom; mod(theta,v,r,y)->[r,y] to flute or drip
export function lathe(prof, w = 28, sub = 1, mod) {
  let P = prof;
  if (sub > 1) {
    P = []; const g = k => prof[clamp(k, 0, prof.length - 1)];
    for (let k = 0; k < prof.length - 1; k++) for (let j = 0; j < sub; j++) {
      const t = j / sub, a = g(k - 1), b = g(k), c = g(k + 1), d = g(k + 2);
      P.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t)));
    }
    P.push(prof[prof.length - 1]);
  }
  const h = P.length - 1;
  return grid(w, h, (u, v) => { let [r, y] = P[Math.round(v * h)]; const f = u * TAU; if (mod) [r, y] = mod(f, v, r, y); r = Math.max(r, 0.0005); return [Math.sin(f) * r, y, Math.cos(f) * r]; }, true);
}
export const torus = (R, r, w = 32, h = 12, arc = 1, mod) => grid(w, h, (u, v) => { const a = u * TAU * arc, b = v * TAU; let q = r; if (mod) q = mod(a, b, r); return [Math.cos(a) * (R + q * Math.cos(b)), Math.sin(a) * (R + q * Math.cos(b)), q * Math.sin(b)]; }, arc === 1, true);
// tube along fn(t)->[x,y,z] with radius rad(t); round caps
export function tube(fn, seg = 20, rad = .05, w = 8) {
  const R = typeof rad === 'function' ? rad : () => rad, P = [], T = [], Nn = [], B = [], cap = 3;
  for (let k = 0; k <= seg; k++) P.push(new Vector3(...fn(k / seg)));
  for (let k = 0; k <= seg; k++) T.push(P[Math.min(seg, k + 1)].clone().sub(P[Math.max(0, k - 1)]).normalize());
  let nn = Math.abs(T[0].y) < .9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0);
  for (let k = 0; k <= seg; k++) { nn = nn.clone().addScaledVector(T[k], -nn.dot(T[k])).normalize(); Nn.push(nn); B.push(T[k].clone().cross(nn)); }
  const rows = []; for (let c = cap; c >= 1; c--) { const a = c / cap * Math.PI / 2; rows.push([0, -Math.sin(a) * R(0), Math.cos(a) * R(0)]); }
  for (let k = 0; k <= seg; k++) rows.push([k, 0, R(k / seg)]);
  for (let c = 1; c <= cap; c++) { const a = c / cap * Math.PI / 2; rows.push([seg, Math.sin(a) * R(1), Math.cos(a) * R(1)]); }
  const h = rows.length - 1;
  return grid(w, h, (u, v) => { const [k, off, r] = rows[Math.round(v * h)], a = u * TAU, rr = Math.max(r, .0004), c = Math.cos(a) * rr, s = Math.sin(a) * rr, p = P[k], t = T[k], n = Nn[k], b = B[k];
    return [p.x + t.x * off + n.x * c + b.x * s, p.y + t.y * off + n.y * c + b.y * s, p.z + t.z * off + n.z * c + b.z * s]; }, true);
}
export const cap = (r, len, w = 12) => tube(t => [0, -len * t, 0], 1, r, w); // hangs down from the pivot
export function rbox(w, h, d, r = .1, s = 3, div = 1) { // rounded box; div subdivides flat faces (for vertex painting)
  const p = [], n = [], i = [], hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  const axis = (H) => { const a = []; for (let k = 0; k <= s; k++) a.push([-H, -Math.cos(k / s * Math.PI / 2)]); const m = Math.max(1, Math.round(H * 2 / div)); for (let k = 1; k < m; k++) a.push([lerp(-H, H, k / m), 0]); for (let k = 0; k <= s; k++) a.push([H, Math.sin(k / s * Math.PI / 2)]); return a; };
  const X = axis(hx), Y = axis(hy), Z = axis(hz);
  const face = (U, V, f) => { const o = p.length / 3, L = U.length; for (const b of V) for (const a of U) { const [c, q] = f(a, b); const l = Math.hypot(...q) || 1; n.push(q[0] / l, q[1] / l, q[2] / l); p.push(c[0] + q[0] / l * r, c[1] + q[1] / l * r, c[2] + q[2] / l * r); }
    for (let b = 0; b < V.length - 1; b++) for (let a = 0; a < L - 1; a++) { const A = o + b * L + a, B = A + 1, D = A + L, C = D + 1; i.push(A, B, D, B, C, D); } };
  for (const g of [1, -1]) {
    face(g > 0 ? X : X.slice().reverse(), Y, (a, b) => [[a[0], b[0], g * hz], [a[1], b[1], g]]);
    face(g > 0 ? Z.slice().reverse() : Z, Y, (a, b) => [[g * hx, b[0], a[0]], [g, b[1], a[1]]]);
    face(X, g > 0 ? Z.slice().reverse() : Z, (a, b) => [[a[0], g * hy, b[0]], [a[1], g, b[1]]]);
  }
  return { p, n, i };
}
export function extrude(shape, depth, bevel = .04, seg = 10, bs = 3) {
  const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: bs, curveSegments: seg });
  const p = Array.from(g.attributes.position.array), n = Array.from(g.attributes.normal.array); for (let k = 2; k < p.length; k += 3) p[k] -= depth / 2;
  const i = []; for (let k = 0; k < p.length / 3; k++) i.push(k); return { p, n, i };
}
export const heartShape = (s = 1) => { const h = new Shape(); h.moveTo(0, -.55 * s); h.bezierCurveTo(-.95 * s, .02 * s, -.62 * s, .72 * s, 0, .3 * s); h.bezierCurveTo(.62 * s, .72 * s, .95 * s, .02 * s, 0, -.55 * s); return h; };
export const starShape = (s = 1, k = .52, n = 5) => { const h = new Shape(); for (let a = 0; a < n * 2; a++) { const q = Math.PI / 2 + a * Math.PI / n, r = a % 2 ? s * k : s; h[a ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } h.closePath(); return h; };
export const heart = (s, d = .12) => extrude(heartShape(s), s * d, s * .16, 10, 3);
export const star = (s, d = .12, k = .55, n = 5) => extrude(starShape(s * .84, k, n), s * d, s * .16, 2, 3);

// ---- builder ---------------------------------------------------------------------------
export class Geo {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; }
  // o: at,rot,scale,rough,glow, ao:[y0,y1,dark] ; color: hex | (x,y,z,nx,ny,nz)=>rgb in local (pre-transform) space
  add(g, color, o = {}) {
    const s = o.scale === undefined ? [1, 1, 1] : typeof o.scale === 'number' ? [o.scale, o.scale, o.scale] : o.scale, r = o.rot || [0, 0, 0], a = o.at || [0, 0, 0];
    _m.compose(_v.set(...a), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), _s.set(...s)); _n.getNormalMatrix(_m);
    const b = this.p.length / 3, rough = o.rough ?? .42, glow = o.glow ?? 0, fn = typeof color === 'function' ? color : null, C = fn ? null : col(color), neg = s[0] * s[1] * s[2] < 0;
    for (let k = 0; k < g.p.length; k += 3) {
      const x = g.p[k], y = g.p[k + 1], z = g.p[k + 2]; const cl = fn ? col(fn(x, y, z, g.n[k], g.n[k + 1], g.n[k + 2])) : C;
      _v.set(x, y, z).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z); let f = 1; if (o.ao) f = lerp(o.ao[2], 1, ss(o.ao[0], o.ao[1], _v.y));
      _v.set(g.n[k], g.n[k + 1], g.n[k + 2]).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z);
      this.c.push(cl[0] * f, cl[1] * f * (f < 1 ? .97 : 1), cl[2] * f); this.m.push(rough, glow);
    }
    for (let k = 0; k < g.i.length; k += 3) neg ? this.i.push(b + g.i[k], b + g.i[k + 2], b + g.i[k + 1]) : this.i.push(b + g.i[k], b + g.i[k + 1], b + g.i[k + 2]);
    return this;
  }
  build() {
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new Float32BufferAttribute(this.c, 3)); g.setAttribute('aM', new Float32BufferAttribute(this.m, 2)); g.setIndex(this.i); return g;
  }
  mesh(mat = candy, cast = true, recv = true) { const m = new Mesh(this.build(), mat); m.castShadow = cast; m.receiveShadow = recv; return m; }
}

// ---- material --------------------------------------------------------------------------
export const U = { uRim: { value: .32 }, uLamp: { value: 1 } };
export function makeMat(o = {}) {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...o });
  m.onBeforeCompile = s => {
    s.uniforms.uRim = U.uRim; s.uniforms.uLamp = U.uLamp;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aM;varying vec2 vM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM=aM;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;uniform float uRim;uniform float uLamp;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vM.x;')
      .replace('#include <emissivemap_fragment>', `float fr=1.-saturate(dot(normal,normalize(vViewPosition)));
        totalEmissiveRadiance+=diffuseColor.rgb*(fr*fr*fr*uRim+vM.y*uLamp);`);
  };
  m.customProgramCacheKey = () => 'candy';
  return m;
}
// meadow and hills: the same material, but the hue drifts with the time of day (green -> lilac -> violet)
export const LAND = { c: { value: new Color('#fff') }, k: { value: 0 } };
export function makeLand() {
  const m = makeMat(), base = m.onBeforeCompile;
  m.onBeforeCompile = s => { base(s); s.uniforms.uLand = LAND.c; s.uniforms.uLandK = LAND.k;
    s.fragmentShader = s.fragmentShader.replace('uniform float uLamp;', 'uniform float uLamp;uniform vec3 uLand;uniform float uLandK;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat ll=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb,uLand*(.3+ll*1.15),uLandK);'); };
  m.customProgramCacheKey = () => 'land'; return m;
}
export const candy = makeMat();
export const grp = (...c) => { const g = new Group(); for (const o of c) g.add(o); return g; };
