'use strict';
/* ============================================================
   そらとぶ ききゅう  —  1. 土台（数学・かたち作り・材質）
   ============================================================ */
const { PI, sin, cos, abs, min, max, sqrt, floor, ceil, round, pow, atan2, hypot, exp, sign, random } = Math;
const TAU = PI * 2, DEG = PI / 180;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => b + (a - b) * exp(-k * dt);
const easeOutBack = (t) => 1 + 2.4 * pow(t - 1, 3) + 1.4 * pow(t - 1, 2);
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const pick = (a, r = random) => a[floor(r() * a.length)];
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
// なめらかな値ノイズ（地形と色むら用）
const hash2 = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
function noise2(x, y) {
  const xi = floor(x), yi = floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return mix(mix(hash2(xi, yi), hash2(xi + 1, yi), u), mix(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}
const fbm = (x, y) => noise2(x, y) * .55 + noise2(x * 2.1 + 5, y * 2.1 + 9) * .3 + noise2(x * 4.3 + 1, y * 4.3 + 3) * .15;
// キー表 [[x, a, b, ...], ...] をエルミート補間
function keyed(tbl, x) {
  const n = tbl.length;
  if (x <= tbl[0][0]) return tbl[0].slice(1);
  if (x >= tbl[n - 1][0]) return tbl[n - 1].slice(1);
  let i = 0; while (tbl[i + 1][0] < x) i++;
  const p1 = tbl[i], p2 = tbl[i + 1], p0 = tbl[max(0, i - 1)], p3 = tbl[min(n - 1, i + 2)], h = p2[0] - p1[0], t = (x - p1[0]) / h, out = [];
  for (let c = 1; c < p1.length; c++) {
    const m1 = (p2[c] - p0[c]) / (p2[0] - p0[0]) * h, m2 = (p3[c] - p1[c]) / (p3[0] - p1[0]) * h, t2 = t * t, t3 = t2 * t;
    out.push((2 * t3 - 3 * t2 + 1) * p1[c] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[c] + (t3 - t2) * m2);
  }
  return out;
}

/* ---- かたちのキャッシュ ---- */
const geoCache = new Map();
const cached = (k, f) => { let g = geoCache.get(k); if (!g) geoCache.set(k, g = f()); return g; };
const sph = (w = 16, h = 12) => cached('s' + w + '_' + h, () => new T.SphereGeometry(1, w, h));
const dome = (w = 16, h = 8) => cached('d' + w + '_' + h, () => new T.SphereGeometry(1, w, h, 0, TAU, 0, PI / 2));
const cyl = (seg = 16) => cached('c' + seg, () => new T.CylinderGeometry(1, 1, 1, seg));
const cone = (seg = 16) => cached('co' + seg, () => new T.ConeGeometry(1, 1, seg));
const box = () => cached('b', () => new T.BoxGeometry(1, 1, 1));
let rbSeg = 2; const rbox = (w, h, d, r = .06, seg = rbSeg) => cached(`rb${w}_${h}_${d}_${r}_${seg}`, () => new T.RoundedBoxGeometry(w, h, d, seg, min(r, w / 2.01, h / 2.01, d / 2.01)));
const torus = (r, t, a = 8, b = 20, arc = TAU) => cached(`t${r}_${t}_${a}_${b}_${arc}`, () => new T.TorusGeometry(r, t, a, b, arc));
const caps = (r, l, a = 4, b = 10) => cached(`cp${r}_${l}_${a}_${b}`, () => new T.CapsuleGeometry(r, l, a, b));
const lathe = (pts, seg = 28) => new T.LatheGeometry(pts.map((p) => new T.Vector2(max(p[0], .0001), p[1])), seg);
// 角を丸めた円柱。y=0 から h まで
function rcyl(r1, r2, h, b = .04, seg = 22) {
  return cached(`rc${r1}_${r2}_${h}_${b}_${seg}`, () => {
    const p = [[0, 0], [r1 - b, 0]];
    for (let i = 1; i <= 3; i++) { const a = i / 3 * PI / 2; p.push([r1 - b + sin(a) * b, b - cos(a) * b]); }
    for (let i = 0; i <= 3; i++) { const a = i / 3 * PI / 2; p.push([r2 - b + cos(a) * b, h - b + sin(a) * b]); }
    p.push([0, h]);
    return lathe(p, seg);
  });
}
function rrShape(w, h, r, S = T.Shape) {
  const s = new S(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5);
  return s;
}
function polyShape(pts, S = T.Shape) { const s = new S(); pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1]))); s.closePath(); return s; }
const extrude = (shape, depth, bevel = .03, seg = 2, curve = 8) => new T.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve });
// 上が開いた箱（y=0 から h）
function openBox(w, h, d, r = .16, th = .1) {
  return cached(`ob${w}_${h}_${d}_${r}_${th}`, () => {
    const s = rrShape(w, d, r); s.holes.push(rrShape(w - th * 2, d - th * 2, max(.02, r - th), T.Path));
    const g = extrude(s, h - .06, .03); g.rotateX(-PI / 2); g.translate(0, .03, 0); return g;
  });
}
const starShape = (R = 1, r = .5, n = 5) => { const p = []; for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU + PI / 2, q = i % 2 ? r : R; p.push([cos(a) * q, sin(a) * q]); } return polyShape(p); };
const starGeo = (R = 1, r = .52, d = .2, n = 5) => cached(`st${R}_${r}_${d}_${n}`, () => { const g = extrude(starShape(R, r, n), d, d * .4, 1); g.translate(0, 0, -d / 2); return g; });
const heartGeo = (d = .3) => cached('ht' + d, () => {
  const s = new T.Shape(); s.moveTo(0, -.9); s.bezierCurveTo(-.5, -.45, -1, -.1, -1, .35); s.bezierCurveTo(-1, .95, -.25, 1, 0, .45); s.bezierCurveTo(.25, 1, 1, .95, 1, .35); s.bezierCurveTo(1, -.1, .5, -.45, 0, -.9);
  const g = extrude(s, d, d * .35, 2, 10); g.translate(0, 0, -d / 2); return g;
});

/* ---- Kit：部品を集めて1つのメッシュに焼き込む ----
   頂点色 + aSurf(ざらつき, 金属, 発光, けば) を持たせ、材質はほぼ1種類で全部描く */
const kTmpC = new T.Color(), kTmpC2 = new T.Color(), kv = V(), kn = V(), km3 = new T.Matrix3();
class Kit {
  constructor() { this.pos = []; this.nor = []; this.col = []; this.srf = []; this.idx = []; this.n = 0; this.base = null; }
  // o: p位置 r回転 s拡縮 / rough metal glow fuzz / top=上側の色 / fn(x,y,z,nx,ny,nz)=>色
  add(geo, color, o = {}) {
    const s = o.s === undefined ? [1, 1, 1] : typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s, p = o.p || [0, 0, 0], r = o.r || [0, 0, 0];
    const m = new T.Matrix4().compose(V(...p), new T.Quaternion().setFromEuler(new T.Euler(r[0], r[1], r[2], o.o || 'XYZ')), V(...s));
    if (o.m) m.premultiply(o.m);
    if (this.base) m.premultiply(this.base);
    km3.getNormalMatrix(m);
    const flip = m.determinant() < 0, gp = geo.attributes.position, gn = geo.attributes.normal, off = this.n;
    const ro = o.rough ?? .42, me = o.metal ?? 0, gl = o.glow ?? 0, fz = o.fuzz ?? 0;
    let y0 = 0, y1 = 1; if (o.top !== undefined) { geo.computeBoundingBox(); y0 = geo.boundingBox.min.y; y1 = geo.boundingBox.max.y; kTmpC2.set(o.top); }
    for (let i = 0; i < gp.count; i++) {
      const lx = gp.getX(i), ly = gp.getY(i), lz = gp.getZ(i);
      kv.set(lx, ly, lz).applyMatrix4(m); kn.set(gn.getX(i), gn.getY(i), gn.getZ(i)).applyMatrix3(km3).normalize();
      this.pos.push(kv.x, kv.y, kv.z); this.nor.push(kn.x, kn.y, kn.z);
      kTmpC.set(o.fn ? o.fn(lx, ly, lz, gn.getX(i), gn.getY(i), gn.getZ(i), i) : color);
      if (o.top !== undefined) kTmpC.lerp(kTmpC2, clamp((ly - y0) / (y1 - y0)));
      this.col.push(kTmpC.r, kTmpC.g, kTmpC.b); this.srf.push(ro, me, gl, fz);
    }
    const ix = geo.index, cnt = ix ? ix.count : gp.count;
    for (let i = 0; i < cnt; i += 3) {
      const a = off + (ix ? ix.getX(i) : i), b = off + (ix ? ix.getX(i + 1) : i + 1), c = off + (ix ? ix.getX(i + 2) : i + 2);
      flip ? this.idx.push(a, c, b) : this.idx.push(a, b, c);
    }
    this.n += gp.count; return this;
  }
  at(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.base = new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), V(s, s, s)); return this; }
  frame(m) { this.base = m ? m.clone() : null; return this; }
  // 足もとを少し暗くして接地感を出す
  ao(y0, y1, amt = .35, tint) { for (let i = 0; i < this.n; i++) { const u = 1 - sstep(y0, y1, this.pos[i * 3 + 1]), k = 1 - amt * u; for (let c = 0; c < 3; c++) this.col[i * 3 + c] *= tint ? mix(1, tint[c], u) : k; } return this; }
  geo() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.col, 3)); g.setAttribute('aSurf', new T.Float32BufferAttribute(this.srf, 4));
    g.setIndex(this.n > 65535 ? new T.BufferAttribute(new Uint32Array(this.idx), 1) : new T.BufferAttribute(new Uint16Array(this.idx), 1));
    return g;
  }
  mesh(mat = M.toy, cast = true, recv = true) { const m = new T.Mesh(this.geo(), mat); m.castShadow = cast; m.receiveShadow = recv; return m; }
}

/* ---- 共通ユニフォームと材質 ---- */
const hex = (h) => new T.Color(h);
const RAINBOW = [0xff5d5d, 0xff9a3d, 0xffd93d, 0x62d26f, 0x4db8ff, 0x7b7bf0, 0xd070f0];
const mTmp = new T.Matrix4(), qTmp = new T.Quaternion(), eTmp = new T.Euler(), cTmp = new T.Color();
const pA = V(), pB = V(), pC = V(), fA = V(), fB = V(), fv = V();
const scene = new T.Scene();
const U = { uTime: { value: 0 }, uGlow: { value: 0 }, uRim: { value: .55 }, uNight: { value: 0 }, uWind: { value: 1 } };
function toyMat(opt = {}, kind = '') {
  const has = (k) => kind.split(' ').includes(k), m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: opt.env ?? .55, side: opt.side ?? T.FrontSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aSurf; varying vec4 vSurf; uniform float uTime, uWind;${has('lit') ? ' attribute float aLit; varying float vLit;' : ''}${has('quilt') ? ' uniform float uSew, uHop; uniform vec4 uQ; uniform vec2 uQy; uniform vec3 uFrom;' : ''}${has('fade') ? ' attribute float aFade; varying float vFade;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vSurf = aSurf;
      ${has('lit') ? 'vLit = aLit;' : ''}${has('fade') ? 'vFade = aFade;' : ''}${has('ribbon') ? `
      float rl = -transformed.y; transformed.x += sin(uTime*2.6 + rl*1.9 + aSurf.x*9.)*0.13*rl; transformed.z += cos(uTime*2.1 + rl*1.6 + aSurf.x*7.)*0.10*rl;` : ''}${has('cloth') ? `
      float cl = max(0., 2.2 - transformed.y), cw = .55 + .45 * uWind; transformed.z += (sin(uTime*2.3 + transformed.x*1.5 + aSurf.x*20.)*.11 + .05*uWind) * cl * cw; transformed.x += sin(uTime*1.7 + aSurf.x*31.) * .03 * cl * cw; transformed.y += .03 * cl * cl * (uWind - 1.);` : ''}${has('quilt') ? `
      float qi = floor(aSurf.y * 32. + .5) - 1.; vSurf.y = 0.;
      if (qi > -.5) { // 0〜17：模様。台（-1）はここを通らないので、いつも地面にある
        float qv = (floor(qi/6.) + .5) / 3., qg = clamp((uSew - qi) / 5., 0., 1.), qe = qg*qg*(3.-2.*qg), qa = (1.-qe) * 1.25; vec3 qc = vec3(uQ.x - uQ.z*.5 + (mod(qi,6.)+.5)*uQ.z/6., uQy.x + uQy.y*qv, uQ.y + uQ.w*(.5-qv)), qr = transformed - qc;
        qr.yz = mat2(cos(qa), sin(qa), -sin(qa), cos(qa)) * qr.yz; transformed = mix(uFrom, qc, qe) + qr * mix(.34, 1., qe*qe) * step(.001, qg); transformed.y += sin(qe*3.1416) * uQ.w * .5;
        float qh = uHop - qi * .42; transformed.y += qh > 0. && qh < 1. ? sin(qh*3.1416) * uQ.w * .16 : 0.; }` : ''}${has('sway') ? `
      vec3 ip = vec3(0.0);
      #ifdef USE_INSTANCING
        ip = instanceMatrix[3].xyz;
      #endif
      float sw = max(transformed.y, 0.0);
      transformed.x += sin(uTime * 1.4 + ip.x * 0.6 + ip.z * 0.45) * 0.022 * sw * uWind;
      transformed.z += cos(uTime * 1.1 + ip.x * 0.4 - ip.z * 0.5) * 0.016 * sw * uWind;` : ''}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vSurf; uniform float uGlow, uRim, uTime, uNight;${has('lit') ? ' varying float vLit;' : ''}${has('fade') ? ' varying float vFade; float by2(vec2 a){ a = floor(a); return fract(a.x*.5 + a.y*a.y*.75); } float by8(vec2 a){ return ((by2(a*.25)*.25 + by2(a*.5))*.25 + by2(a)); }' : ''}`)
      .replace('#include <color_fragment>', `${has('fade') ? 'float bq = by8(gl_FragCoord.xy); if (vFade >= 0. ? bq >= vFade : bq < 1. + vFade) discard;' : ''}\n#include <color_fragment>\n${has('sway') || has('lit') || has('quilt') ? ' diffuseColor.rgb = mix(diffuseColor.rgb, (diffuseColor.rgb * .72 + dot(diffuseColor.rgb, vec3(.3,.55,.15)) * .28) * vec3(.42,.50,.92), uNight * (1. - step(.45, vSurf.z))' + (has('lit') ? ' * (1. - vLit * step(.4, vSurf.z))' : '') + ');' : ''}${has('lit') ? ' diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(vec3(.37,.51,.79), vec3(1.,.74,.34), vLit), step(.45, vSurf.z)); if (vSurf.z > .4 && vSurf.z < .45) diffuseColor.rgb *= mix(vec3(1.), vec3(1.,.80,.40), vLit * (.35 + .65 * uNight));' : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vSurf.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vSurf.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vSurf.z * ' + (has('lit') ? 'mix(.05, vSurf.z < .45 ? 1.5 + uGlow * .6 : .75 + uGlow, vLit);' : '(0.18 + uGlow);'))
      .replace('#include <opaque_fragment>', `
        float rim = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);
        outgoingLight += diffuseColor.rgb * rim * vSurf.w * uRim;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toy' + kind;
  return m;
}
const M = { toy: toyMat(), prop: toyMat({ env: .4 }), sway: toyMat({ env: .28 }, 'sway'), two: toyMat({ side: T.DoubleSide }), lit: toyMat({ env: .4 }, 'lit'), cloth: toyMat({ side: T.DoubleSide, env: .3 }, 'cloth'), ribbon: toyMat({ side: T.DoubleSide }, 'ribbon') };

/* ---- 符号つき距離から、つぎ目のないふわふわの形を作る（ナイーブ・サーフェスネット） ---- */
function surfNet(f, lo, hi, c) {
  const n = [0, 1, 2].map((i) => ceil((hi[i] - lo[i]) / c) + 1), [nx, ny, nz] = n, val = new Float32Array(nx * ny * nz), id = (x, y, z) => x + nx * (y + ny * z);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) val[id(x, y, z)] = f(lo[0] + x * c, lo[1] + y * c, lo[2] + z * c);
  const vi = new Int32Array(nx * ny * nz).fill(-1), P = [], I = [];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let sx = 0, sy = 0, sz = 0, k = 0;
    const e = (x0, y0, z0, x1, y1, z1) => { const a = val[id(x + x0, y + y0, z + z0)], b = val[id(x + x1, y + y1, z + z1)]; if ((a < 0) === (b < 0)) return; const t = a / (a - b); sx += x0 + (x1 - x0) * t; sy += y0 + (y1 - y0) * t; sz += z0 + (z1 - z0) * t; k++; };
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { e(0, a, b, 1, a, b); e(a, 0, b, a, 1, b); e(a, b, 0, a, b, 1); }
    if (k) { vi[id(x, y, z)] = P.length / 3; P.push(lo[0] + (x + sx / k) * c, lo[1] + (y + sy / k) * c, lo[2] + (z + sz / k) * c); }
  }
  const quad = (a, b, d, e, fl) => (fl ? I.push(a, b, d, a, d, e) : I.push(a, d, b, a, e, d));
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const s = val[id(x, y, z)] < 0;
    if (s !== val[id(x + 1, y, z)] < 0) quad(vi[id(x, y - 1, z - 1)], vi[id(x, y, z - 1)], vi[id(x, y, z)], vi[id(x, y - 1, z)], s);
    if (s !== val[id(x, y + 1, z)] < 0) quad(vi[id(x - 1, y, z - 1)], vi[id(x - 1, y, z)], vi[id(x, y, z)], vi[id(x, y, z - 1)], s);
    if (s !== val[id(x, y, z + 1)] < 0) quad(vi[id(x - 1, y - 1, z)], vi[id(x, y - 1, z)], vi[id(x, y, z)], vi[id(x - 1, y, z)], s);
  }
  return { P, I };
}
