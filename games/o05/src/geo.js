// Clay-like toy geometry: every object is built in code, coloured per vertex and
// merged, so a whole apple or a whole shelf is one draw call with one material.
import {
  BufferGeometry, BufferAttribute, Color, Matrix4, Euler, Quaternion, Vector3, Vector2,
  SphereGeometry, BoxGeometry, LatheGeometry, ShapeGeometry, Shape, ExtrudeGeometry, TorusGeometry,
  CylinderGeometry, CatmullRomCurve3, MeshStandardMaterial, Mesh,
} from 'three';
import { PI, TAU, sin, cos, clamp, smooth, max, min, sqrt } from './util.js';

const _m = new Matrix4(), _e = new Euler(), _q = new Quaternion(), _p = new Vector3(), _s = new Vector3();
const _n = new Matrix4(), _v = new Vector3(), _c = new Color();
export const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);

export class Kit {
  constructor() {
    this.parts = [];
  }
  // o: p position, r rotation, s scale, rough, grain, tint(color, x, y, z, nx, ny, nz)
  add(geo, color, o = {}) {
    const { p = [0, 0, 0], r = [0, 0, 0], s = 1, rough = 0.5, grain = 0, tint } = o;
    _s.set(...(Array.isArray(s) ? s : [s, s, s]));
    _m.compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s);
    if (o.m) _m.premultiply(o.m);
    this.parts.push({ geo, m: _m.clone(), c: new Color(color), rough, grain, tint });
    return this;
  }
  join(kit, o = {}) {
    const { p = [0, 0, 0], r = [0, 0, 0], s = 1 } = o;
    _s.set(...(Array.isArray(s) ? s : [s, s, s]));
    const m = new Matrix4().compose(_p.set(...p), _q.setFromEuler(_e.set(...r)), _s);
    for (const a of kit.parts) this.parts.push({ ...a, m: m.clone().multiply(a.m) });
    return this;
  }
  // ao darkens the underside a little, like light that cannot reach the bottom.
  build({ ao = 0.22 } = {}) {
    let nv = 0, ni = 0;
    for (const a of this.parts) {
      nv += a.geo.attributes.position.count;
      ni += a.geo.index ? a.geo.index.count : a.geo.attributes.position.count;
    }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), S = new Float32Array(nv * 2);
    const I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let o = 0, k = 0, y0 = 1e9, y1 = -1e9;
    for (const a of this.parts) {
      const gp = a.geo.attributes.position, gn = a.geo.attributes.normal;
      _n.copy(a.m).invert().transpose();
      const flip = a.m.determinant() < 0;
      for (let i = 0; i < gp.count; i++) {
        _v.fromBufferAttribute(gp, i).applyMatrix4(a.m);
        const j = (o + i) * 3, x = _v.x, y = _v.y, z = _v.z;
        P[j] = x; P[j + 1] = y; P[j + 2] = z;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        _v.fromBufferAttribute(gn, i).transformDirection(_n);
        N[j] = _v.x; N[j + 1] = _v.y; N[j + 2] = _v.z;
        _c.copy(a.c);
        if (a.tint) a.tint(_c, gp.getX(i), gp.getY(i), gp.getZ(i), _v, x, y, z);
        C[j] = _c.r; C[j + 1] = _c.g; C[j + 2] = _c.b;
        S[(o + i) * 2] = a.rough;
        S[(o + i) * 2 + 1] = a.grain;
      }
      const ix = a.geo.index;
      const cnt = ix ? ix.count : gp.count;
      for (let i = 0; i < cnt; i += 3) {
        const A = ix ? ix.getX(i) : i, B = ix ? ix.getX(i + 1) : i + 1, D = ix ? ix.getX(i + 2) : i + 2;
        I[k++] = o + A; I[k++] = o + (flip ? D : B); I[k++] = o + (flip ? B : D);
      }
      o += gp.count;
    }
    if (ao) {
      const h = max(0.001, y1 - y0);
      for (let i = 0; i < nv; i++) {
        const t = clamp((P[i * 3 + 1] - y0) / (h * 0.6)), up = N[i * 3 + 1];
        const f = 1 - ao * (1 - smooth(t)) * (0.55 - 0.45 * up);
        C[i * 3] *= f; C[i * 3 + 1] *= f * (1 - ao * 0.12 * (1 - t)); C[i * 3 + 2] *= f;
      }
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(P, 3));
    g.setAttribute('normal', new BufferAttribute(N, 3));
    g.setAttribute('color', new BufferAttribute(C, 3));
    g.setAttribute('surf', new BufferAttribute(S, 2));
    g.setIndex(new BufferAttribute(I, 1));
    g.computeBoundingSphere();
    this.parts.length = 0;
    return g;
  }
  mesh(opt = {}) {
    const m = new Mesh(this.build(opt), opt.mat || clay);
    m.castShadow = opt.cast !== false;
    m.receiveShadow = opt.receive !== false;
    return m;
  }
}

/* ---------- shapes ---------- */
const memo = new Map();
const cached = (key, make) => {
  if (!memo.has(key)) memo.set(key, make());
  return memo.get(key);
};
// lod.k below 1 makes the same shapes with fewer triangles, for whoever stands far away.
export const lod = { k: 1 };
export const ball = (seg = 20) => (lod.k < 1 && (seg = max(7, round2(seg * lod.k))), cached('b' + seg, () => new SphereGeometry(1, seg, max(6, round2(seg * 0.7)))));
const round2 = (x) => Math.round(x);
export const dome = (seg = 20) => cached('d' + seg, () => new SphereGeometry(1, seg, round2(seg * 0.4), 0, TAU, 0, PI / 2));
export const torus = (R, r, a = 10, b = 28, arc = TAU) => new TorusGeometry(R, r, a, b, arc);
export const cyl = (rt, rb, h, seg = 20, open = false) => new CylinderGeometry(rt, rb, h, seg, 1, open);

export function box(w, h, d, r = 0.08, seg = 2) {
  r = min(r, w / 2, h / 2, d / 2);
  const n = seg * 2 + 1, g = new BoxGeometry(1, 1, 1, n, n, n);
  const pos = g.attributes.position, nor = g.attributes.normal;
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < pos.count; i++) {
    // Move every grid line into a corner, then inflate the corners.
    const f = (u) => {
      const t = Math.round((u + 0.5) * n);
      return t <= seg ? [-1, t / seg - 1] : [1, (t - seg - 1) / seg];
    };
    const [sx, cx] = f(pos.getX(i)), [sy, cy] = f(pos.getY(i)), [sz, cz] = f(pos.getZ(i));
    _v.set(cx, cy, cz);
    // The face axis stays at full length; the others sweep the rounded edge.
    const nx = nor.getX(i), ny = nor.getY(i), nz = nor.getZ(i);
    const q = (c) => Math.tan((c * PI) / 4);
    _v.set(nx ? nx : q(cx), ny ? ny : q(cy), nz ? nz : q(cz)).normalize();
    pos.setXYZ(i, sx * hx + _v.x * r, sy * hy + _v.y * r, sz * hz + _v.z * r);
    nor.setXYZ(i, _v.x, _v.y, _v.z);
  }
  return g;
}

// Turned solid. half=true keeps the back half; cap() gives the cut face.
export function turned(prof, seg = 28, half = false) {
  const pts = spline2(prof);
  return new LatheGeometry(pts, half ? round2(seg / 2) : seg, half ? PI / 2 : 0, half ? PI : TAU);
}
export function cap(prof, inset = 0) {
  const pts = spline2(prof), s = new Shape();
  const cx = 0, cy = (pts[0].y + pts[pts.length - 1].y) / 2;
  const f = (p, k) => [cx + k * max(0, p.x - inset), cy + (p.y - cy) * (1 - inset * 1.6)];
  s.moveTo(...f(pts[0], 1));
  for (const p of pts) s.lineTo(...f(p, 1));
  for (let i = pts.length - 1; i >= 0; i--) s.lineTo(...f(pts[i], -1));
  return new ShapeGeometry(s);
}
export function spline2(prof, n = 4) {
  if (prof.smooth === false) return prof.map((p) => new Vector2(max(0, p[0]), p[1]));
  const c = new CatmullRomCurve3(prof.map((p) => V(p[0], p[1], 0)), false, 'centripetal');
  return c.getPoints((prof.length - 1) * n).map((p) => new Vector2(max(0, p.x), p.y));
}

// Tube with a radius per control point and rounded ends.
export function limb(points, radii, seg = 14, rad = 10) {
  if (lod.k < 1) { seg = max(3, round2(seg * lod.k)); rad = max(5, round2(rad * lod.k * 1.4)); }
  const curve = new CatmullRomCurve3(points.map((p) => (Array.isArray(p) ? V(...p) : p)), false, 'centripetal');
  const fr = curve.computeFrenetFrames(seg, false);
  const rAt = (t) => {
    const x = t * (radii.length - 1), i = min(radii.length - 2, Math.floor(x)), f = smooth(x - i);
    return radii[i] * (1 - f) + radii[i + 1] * f;
  };
  const rings = [];
  const ends = 4;
  for (let i = 0; i < ends; i++) rings.push([0, -cos((i / ends) * PI * 0.5), sin((i / ends) * PI * 0.5)]);
  for (let i = 0; i <= seg; i++) rings.push([i, 0, 1]);
  for (let i = ends - 1; i >= 0; i--) rings.push([seg, cos((i / ends) * PI * 0.5), sin((i / ends) * PI * 0.5)]);
  const P = [], I = [];
  const o = V();
  for (const [i, along, rr] of rings) {
    curve.getPointAt(i / seg, o);
    const r = rAt(i / seg), T = fr.tangents[i], A = fr.normals[i], B = fr.binormals[i];
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * TAU, c = cos(a) * r * rr, s = sin(a) * r * rr;
      P.push(o.x + T.x * along * r + A.x * c + B.x * s, o.y + T.y * along * r + A.y * c + B.y * s, o.z + T.z * along * r + A.z * c + B.z * s);
    }
  }
  const w = rad + 1;
  for (let i = 0; i < rings.length - 1; i++)
    for (let j = 0; j < rad; j++) {
      const a = i * w + j, b = a + w;
      I.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3));
  g.setIndex(I);
  g.computeVertexNormals();
  seam(g, rings.length, w);
  return g;
}
function seam(g, rows, w) {
  const n = g.attributes.normal;
  for (let i = 0; i < rows; i++) {
    const a = i * w, b = a + w - 1;
    _v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, _v.x, _v.y, _v.z);
    n.setXYZ(b, _v.x, _v.y, _v.z);
  }
}

// Puffy extrusion of a 2D outline.
export function puff(shape, depth, bevel = 0.06, seg = 3, curve = 6) {
  const g = new ExtrudeGeometry(shape, {
    depth: max(0.001, depth - bevel * 2), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
}
export function poly(pts, r = 0.1) {
  // Polygon with rounded corners.
  const s = new Shape(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n];
    const u = [a[0] - b[0], a[1] - b[1]], v = [c[0] - b[0], c[1] - b[1]];
    const lu = sqrt(u[0] ** 2 + u[1] ** 2), lv = sqrt(v[0] ** 2 + v[1] ** 2), ru = min(r, lu / 2), rv = min(r, lv / 2);
    const p = [b[0] + (u[0] / lu) * ru, b[1] + (u[1] / lu) * ru], q = [b[0] + (v[0] / lv) * rv, b[1] + (v[1] / lv) * rv];
    i ? s.lineTo(...p) : s.moveTo(...p);
    s.quadraticCurveTo(b[0], b[1], q[0], q[1]);
  }
  s.closePath();
  return s;
}
export function heart(s = 1) {
  const h = new Shape();
  h.moveTo(0, -0.9 * s);
  h.bezierCurveTo(-0.35 * s, -0.6 * s, -1 * s, -0.15 * s, -1 * s, 0.35 * s);
  h.bezierCurveTo(-1 * s, 0.95 * s, -0.25 * s, 1.0 * s, 0, 0.45 * s);
  h.bezierCurveTo(0.25 * s, 1.0 * s, 1 * s, 0.95 * s, 1 * s, 0.35 * s);
  h.bezierCurveTo(1 * s, -0.15 * s, 0.35 * s, -0.6 * s, 0, -0.9 * s);
  return h;
}
export function star(r = 1, k = 0.52, n = 5, round = 0.12) {
  const p = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * TAU + PI / 2, q = i % 2 ? r * k : r;
    p.push([cos(a) * q, sin(a) * q]);
  }
  return poly(p, r * round);
}

// Several finished meshes frozen into one: [[geometry, matrix], ...]
export function fuse(list) {
  const out = new BufferGeometry(), nv = list.reduce((n, [g]) => n + g.attributes.position.count, 0), I = [];
  for (const [name, w] of [['position', 3], ['normal', 3], ['color', 3], ['surf', 2]]) {
    const A = new Float32Array(nv * w);
    let o = 0;
    for (const [g, m] of list) {
      const a = g.attributes[name];
      _n.copy(m).invert().transpose();
      for (let i = 0; i < a.count; i++, o += w) {
        if (w === 2) { A[o] = a.getX(i); A[o + 1] = a.getY(i); continue; }
        _v.fromBufferAttribute(a, i);
        if (name === 'position') _v.applyMatrix4(m); else if (name === 'normal') _v.transformDirection(_n);
        A[o] = _v.x; A[o + 1] = _v.y; A[o + 2] = _v.z;
      }
    }
    out.setAttribute(name, new BufferAttribute(A, w));
  }
  let b = 0;
  for (const [g] of list) { for (const i of g.index.array) I.push(b + i); b += g.attributes.position.count; }
  out.setIndex(I);
  out.computeBoundingSphere();
  return out;
}

/* ---------- material ---------- */
const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
export function makeClay(par = {}, extra = '') {
  const m = new MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0, ...par });
  m.onBeforeCompile = (s) => {
    s.uniforms.uGlow = m.userData.uGlow || (m.userData.uGlow = { value: 0 });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 surf;varying vec2 vSurf;varying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurf=surf;vObj=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vSurf;varying vec3 vObj;uniform float uGlow;float gN=.5;' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        if(vSurf.y>.004){gN=n3(vObj*17.)*.55+n3(vObj*43.)*.45;diffuseColor.rgb*=1.+(gN-.5)*vSurf.y;}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vSurf.x+(gN-.5)*vSurf.y*.4,.08,1.);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(vSurf.y>.004){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gN),hy=dFdy(gN);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
        normal=normalize(abs(dt)*normal-vSurf.y*.016*sign(dt)*(hx*r1+hy*r2));}`)
      .replace('#include <opaque_fragment>', `{float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=diffuseColor.rgb*(rim*.34)+vec3(1.,.93,.86)*rim*.035;
        outgoingLight+=diffuseColor.rgb*uGlow;}${extra}
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'clay' + extra;
  return m;
}
export const clay = makeClay();
// Same look, but lit from inside while a finger holds it or when it sparkles.
export const glowClay = (g = 0.22) => {
  const m = makeClay();
  m.userData.uGlow = { value: g };
  return m;
};
