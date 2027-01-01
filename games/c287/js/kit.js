'use strict';
// Shared helpers: maths, seeded randomness, welded vertex-colour batches,
// rounded and turned shapes, painted canvas textures and a few finishes.
const T = THREE,
  PI = Math.PI,
  TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const UP = V(0, 1, 0);
let _seed = 287;
const rnd = () => {
  _seed = (_seed * 16807) % 2147483647;
  return (_seed - 1) / 2147483646;
};
const rr = (a, b) => a + (b - a) * rnd();
const pick = (a) => a[Math.floor(rnd() * a.length) % a.length];
const damp = (k, dt) => 1 - Math.exp(-k * dt);

const _geo = {};
const cached = (k, f) => _geo[k] || (_geo[k] = f());
const GEO = {
  sphere: (n = 16) => cached('s' + n, () => new T.SphereGeometry(1, n, Math.max(6, Math.round(n * 0.7)))),
  cyl: (n = 12, open = false) =>
    cached('c' + n + open, () => {
      const g = new T.CylinderGeometry(1, 1, 1, n, 1, open);
      g.translate(0, 0.5, 0);
      return g;
    }),
  cone: (n = 12) =>
    cached('k' + n, () => {
      const g = new T.ConeGeometry(1, 1, n, 1);
      g.translate(0, 0.5, 0);
      return g;
    }),
  torus: (t = 0.25, n = 24, arc = TAU) => cached('t' + t + n + arc, () => new T.TorusGeometry(1, t, 8, n, arc)),
  box: () => cached('box', () => new T.BoxGeometry(1, 1, 1)),
  capsule: (r, l, n = 10) => cached('cap' + r + l + n, () => new T.CapsuleGeometry(r, l, 4, n)),
  ico: (d = 1) => cached('i' + d, () => new T.IcosahedronGeometry(1, d)),
};

function roundBox(w, h, d, r, seg = 3) {
  return cached(['rb', w, h, d, r, seg].join(), () => {
    r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
    const sx = Math.max(2, Math.ceil((w / r) * 0.5) + seg);
    const sy = Math.max(2, Math.ceil((h / r) * 0.5) + seg);
    const sz = Math.max(2, Math.ceil((d / r) * 0.5) + seg);
    const g = new T.BoxGeometry(w, h, d, Math.min(sx, 14), Math.min(sy, 14), Math.min(sz, 14));
    const p = g.attributes.position,
      n = g.attributes.normal;
    const hw = w / 2 - r,
      hh = h / 2 - r,
      hd = d / 2 - r;
    const q = V(),
      c = V(),
      dir = V();
    for (let i = 0; i < p.count; i++) {
      q.fromBufferAttribute(p, i);
      c.set(clamp(q.x, -hw, hw), clamp(q.y, -hh, hh), clamp(q.z, -hd, hd));
      dir.subVectors(q, c);
      if (dir.lengthSq() < 1e-12) dir.fromBufferAttribute(n, i);
      dir.normalize();
      q.copy(c).addScaledVector(dir, r);
      p.setXYZ(i, q.x, q.y, q.z);
      n.setXYZ(i, dir.x, dir.y, dir.z);
    }
    return g;
  });
}

function lathe(pts, n = 20, key) {
  const f = () => new T.LatheGeometry(pts.map(([x, y]) => new T.Vector2(Math.max(0, x), y)), n);
  return key ? cached('l' + key, f) : f();
}

// A batch welds many transformed primitives into one vertex-coloured mesh.
const _m4 = new T.Matrix4(),
  _q = new T.Quaternion(),
  _e = new T.Euler();
class Batch {
  constructor() {
    this.parts = [];
  }
  add(geo, color, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0, jitter = 0) {
    _e.set(rx, ry, rz, 'YXZ');
    const m = new T.Matrix4().compose(V(x, y, z), _q.setFromEuler(_e).clone(), V(sx, sy, sz));
    this.parts.push({ geo, color: new T.Color(color), m, jitter });
    return this;
  }
  addM(geo, color, m, jitter = 0) {
    this.parts.push({ geo, color: new T.Color(color), m: m.clone(), jitter });
    return this;
  }
  get empty() {
    return !this.parts.length;
  }
  geometry() {
    let nv = 0,
      ni = 0;
    for (const p of this.parts) {
      nv += p.geo.attributes.position.count;
      ni += p.geo.index ? p.geo.index.count : p.geo.attributes.position.count;
    }
    const pos = new Float32Array(nv * 3),
      nor = new Float32Array(nv * 3),
      col = new Float32Array(nv * 3),
      uv = new Float32Array(nv * 2);
    const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let vo = 0,
      io = 0;
    const q = V(),
      nm = new T.Matrix3();
    for (const p of this.parts) {
      const P = p.geo.attributes.position,
        N = p.geo.attributes.normal,
        U = p.geo.attributes.uv;
      nm.getNormalMatrix(p.m);
      for (let i = 0; i < P.count; i++) {
        q.fromBufferAttribute(P, i).applyMatrix4(p.m);
        pos[(vo + i) * 3] = q.x;
        pos[(vo + i) * 3 + 1] = q.y;
        pos[(vo + i) * 3 + 2] = q.z;
        q.fromBufferAttribute(N, i).applyMatrix3(nm).normalize();
        nor[(vo + i) * 3] = q.x;
        nor[(vo + i) * 3 + 1] = q.y;
        nor[(vo + i) * 3 + 2] = q.z;
        const j = p.jitter ? 1 + (rnd() - 0.5) * p.jitter : 1;
        col[(vo + i) * 3] = p.color.r * j;
        col[(vo + i) * 3 + 1] = p.color.g * j;
        col[(vo + i) * 3 + 2] = p.color.b * j;
        if (U) {
          uv[(vo + i) * 2] = U.getX(i);
          uv[(vo + i) * 2 + 1] = U.getY(i);
        }
      }
      const flip = p.m.determinant() < 0;
      const cnt = p.geo.index ? p.geo.index.count : P.count;
      for (let j = 0; j < cnt; j += 3) {
        const a = p.geo.index ? p.geo.index.getX(j) : j,
          b = p.geo.index ? p.geo.index.getX(j + 1) : j + 1,
          c = p.geo.index ? p.geo.index.getX(j + 2) : j + 2;
        idx[io + j] = vo + a;
        idx[io + j + 1] = vo + (flip ? c : b);
        idx[io + j + 2] = vo + (flip ? b : c);
      }
      vo += P.count;
      io += cnt;
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    g.setAttribute('color', new T.BufferAttribute(col, 3));
    g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    return g;
  }
  mesh(mat, shadow = true) {
    const m = new T.Mesh(this.geometry(), mat);
    m.castShadow = shadow;
    m.receiveShadow = true;
    return m;
  }
}

// Orient a unit +Y segment from a to b.
function segment(o, a, b, r = 1) {
  const d = V().subVectors(b, a);
  const len = Math.max(1e-4, d.length());
  o.position.copy(a);
  o.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
  o.scale.set(r, len, r);
  return len;
}

// ---------- painted textures ----------
function paint(w, h, draw, opt = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new T.CanvasTexture(c);
  if (opt.srgb !== false) t.colorSpace = T.SRGBColorSpace;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  if (opt.repeat) t.repeat.set(opt.repeat[0], opt.repeat[1]);
  t.anisotropy = 8;
  return t;
}
function speckle(g, w, h, n, a, dark = true) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = dark ? `rgba(40,24,10,${rr(0, a)})` : `rgba(255,248,230,${rr(0, a)})`;
    g.fillRect(rr(0, w), rr(0, h), rr(1, 2.5), rr(1, 2.5));
  }
}
const TEX = {};
TEX.cobble = () =>
  paint(1024, 1024, (g, w, h) => {
    g.fillStyle = '#5a4d43';
    g.fillRect(0, 0, w, h);
    const rows = 14,
      rh = h / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 11,
        cw = w / cols,
        off = (r % 2) * cw * 0.5;
      for (let c = -1; c <= cols; c++) {
        const sw = cw * rr(0.8, 0.92),
          sh = rh * rr(0.76, 0.88);
        const x = c * cw + off + (cw - sw) / 2 + rr(-3, 3),
          y = r * rh + (rh - sh) / 2 + rr(-2, 2);
        const k = rr(0.82, 1.08),
          warm = rr(-10, 14);
        const base = [158 * k + warm, 145 * k + warm * 0.5, 128 * k];
        for (const ox of [0, -w, w]) {
          const gr = g.createRadialGradient(x + ox + sw * 0.4, y + sh * 0.35, 2, x + ox + sw / 2, y + sh / 2, sw * 0.7);
          gr.addColorStop(0, `rgb(${base[0] + 24},${base[1] + 22},${base[2] + 20})`);
          gr.addColorStop(0.7, `rgb(${base[0]},${base[1]},${base[2]})`);
          gr.addColorStop(1, `rgb(${base[0] - 38},${base[1] - 36},${base[2] - 32})`);
          g.fillStyle = gr;
          g.beginPath();
          if (g.roundRect) g.roundRect(x + ox, y, sw, sh, Math.min(sw, sh) * 0.42);
          else g.ellipse(x + ox + sw / 2, y + sh / 2, sw / 2, sh / 2, 0, 0, TAU);
          g.fill();
        }
      }
    }
    speckle(g, w, h, 9000, 0.22);
    speckle(g, w, h, 3000, 0.12, false);
  });
TEX.tiles = () =>
  paint(512, 512, (g, w, h) => {
    const s = w / 2;
    for (let ty = 0; ty < 2; ty++)
      for (let tx = 0; tx < 2; tx++) {
        const x0 = tx * s,
          y0 = ty * s,
          cx = x0 + s / 2,
          cy = y0 + s / 2;
        g.fillStyle = '#f5f0e4';
        g.fillRect(x0, y0, s, s);
        g.strokeStyle = '#1d4c9a';
        g.lineWidth = 6;
        g.strokeRect(x0 + 5, y0 + 5, s - 10, s - 10);
        g.lineWidth = 2;
        g.strokeRect(x0 + 14, y0 + 14, s - 28, s - 28);
        // eight-petal rosette
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          g.save();
          g.translate(cx, cy);
          g.rotate(a);
          g.fillStyle = i % 2 ? '#2e9aa3' : '#1d4c9a';
          g.beginPath();
          g.ellipse(0, -s * 0.2, s * 0.07, s * 0.17, 0, 0, TAU);
          g.fill();
          g.restore();
        }
        g.fillStyle = '#c23a2e';
        g.beginPath();
        g.arc(cx, cy, s * 0.085, 0, TAU);
        g.fill();
        g.fillStyle = '#f5f0e4';
        g.beginPath();
        g.arc(cx, cy, s * 0.035, 0, TAU);
        g.fill();
        // corner tulips
        for (const [qx, qy] of [
          [x0 + 14, y0 + 14],
          [x0 + s - 14, y0 + 14],
          [x0 + 14, y0 + s - 14],
          [x0 + s - 14, y0 + s - 14],
        ]) {
          g.save();
          g.translate(qx, qy);
          g.rotate(Math.atan2(cy - qy, cx - qx) + PI / 2);
          g.fillStyle = '#c23a2e';
          g.beginPath();
          g.moveTo(0, -s * 0.13);
          g.quadraticCurveTo(s * 0.06, -s * 0.04, 0, 0);
          g.quadraticCurveTo(-s * 0.06, -s * 0.04, 0, -s * 0.13);
          g.fill();
          g.strokeStyle = '#2f7a4a';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, s * 0.04);
          g.stroke();
          g.restore();
        }
      }
    speckle(g, w, h, 1500, 0.08);
  });
TEX.stripes = () =>
  paint(512, 512, (g, w, h) => {
    const n = 8,
      sw = w / n;
    for (let i = 0; i < n; i++) {
      g.fillStyle = i % 2 ? '#f3e5c8' : '#c42f36';
      g.fillRect(i * sw, 0, sw, h);
      const gr = g.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
      gr.addColorStop(0, 'rgba(0,0,0,0.10)');
      gr.addColorStop(0.5, 'rgba(255,255,255,0.05)');
      gr.addColorStop(1, 'rgba(0,0,0,0.10)');
      g.fillStyle = gr;
      g.fillRect(i * sw, 0, sw, h);
    }
    for (let y = 0; y < h; y += 3) {
      g.fillStyle = `rgba(0,0,0,${rr(0.01, 0.05)})`;
      g.fillRect(0, y, w, 1);
    }
    speckle(g, w, h, 3000, 0.06);
  });
TEX.wood = () =>
  paint(512, 512, (g, w, h) => {
    g.fillStyle = '#8b5a33';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 140; i++) {
      const x = rr(0, w),
        a = rr(0.04, 0.16),
        amp = rr(2, 9),
        f = rr(0.004, 0.02);
      g.strokeStyle = rnd() < 0.5 ? `rgba(60,30,12,${a})` : `rgba(190,130,80,${a * 0.6})`;
      g.lineWidth = rr(1, 3.5);
      g.beginPath();
      for (let y = 0; y <= h; y += 8) g.lineTo(x + Math.sin(y * f + i) * amp, y);
      g.stroke();
    }
    speckle(g, w, h, 2500, 0.1);
  });
TEX.waffle = () =>
  paint(256, 256, (g, w, h) => {
    g.fillStyle = '#d99b55';
    g.fillRect(0, 0, w, h);
    for (let k = -w; k < w * 2; k += 32) {
      for (const s of [1, -1]) {
        g.strokeStyle = 'rgba(140,78,30,0.85)';
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(k, 0);
        g.lineTo(k + s * h, h);
        g.stroke();
        g.strokeStyle = 'rgba(255,214,150,0.55)';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(k + 5, 0);
        g.lineTo(k + 5 + s * h, h);
        g.stroke();
      }
    }
    speckle(g, w, h, 900, 0.15);
  });
TEX.rib = () =>
  paint(
    64,
    64,
    (g, w, h) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, h);
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(0,0,0,0.0)');
      gr.addColorStop(0.5, 'rgba(0,0,0,0.26)');
      gr.addColorStop(1, 'rgba(0,0,0,0.0)');
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
    },
    { srgb: true }
  );
TEX.sign = () =>
  paint(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#2a5fae');
    gr.addColorStop(1, '#1a3f7c');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e7b94c';
    g.lineWidth = 10;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.lineWidth = 3;
    g.strokeRect(28, 28, w - 56, h - 56);
    // painted cone, no lettering
    const cx = w / 2,
      cy = h / 2 + 10;
    g.fillStyle = '#d99b55';
    g.beginPath();
    g.moveTo(cx - 38, cy - 20);
    g.lineTo(cx + 38, cy - 20);
    g.lineTo(cx, cy + 80);
    g.closePath();
    g.fill();
    g.strokeStyle = 'rgba(120,60,20,0.8)';
    g.lineWidth = 3;
    for (let i = -3; i <= 3; i++) {
      g.beginPath();
      g.moveTo(cx + i * 14 - 20, cy - 20);
      g.lineTo(cx + i * 7, cy + 60);
      g.stroke();
    }
    g.fillStyle = '#fbf6ea';
    g.beginPath();
    g.arc(cx, cy - 34, 40, 0, TAU);
    g.fill();
    g.fillStyle = '#9cc56b';
    g.beginPath();
    g.arc(cx - 18, cy - 58, 20, 0, TAU);
    g.fill();
    g.fillStyle = '#f08aa5';
    g.beginPath();
    g.arc(cx + 20, cy - 60, 18, 0, TAU);
    g.fill();
    // ornamental flourishes either side
    g.strokeStyle = '#e7b94c';
    g.lineWidth = 5;
    for (const s of [-1, 1]) {
      g.beginPath();
      for (let t = 0; t <= 1; t += 0.05) {
        const x = cx + s * (80 + t * 130),
          y = h / 2 + Math.sin(t * TAU * 1.5) * 26;
        t ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
      for (let k = 0; k < 3; k++) {
        g.fillStyle = k % 2 ? '#c42f36' : '#f3e5c8';
        g.beginPath();
        g.arc(cx + s * (110 + k * 45), h / 2 + (k % 2 ? 20 : -20), 9, 0, TAU);
        g.fill();
      }
    }
  });

// ---------- finishes ----------
function softRim(mat, rim = 0.16, key = 'rim') {
  mat.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float rimF = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6);
       outgoingLight += rimF * ${rim.toFixed(3)} * (vec3(1.0, 0.82, 0.62) * 0.55 + diffuseColor.rgb * 0.5);
       #include <opaque_fragment>`
    );
  };
  mat.customProgramCacheKey = () => key + rim;
  return mat;
}
function worldGrain(mat, amt = 0.16, scale = 5.0, key = 'grain') {
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWP;
        float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
          return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
                     mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float gn = vn(vWP * ${scale.toFixed(2)}) * 0.6 + vn(vWP * ${(scale * 4.3).toFixed(2)}) * 0.4;
        diffuseColor.rgb *= ${(1 - amt / 2).toFixed(3)} + gn * ${amt.toFixed(3)};`
      );
  };
  mat.customProgramCacheKey = () => key + amt + scale;
  return mat;
}

const MAT = {};
function buildMaterials() {
  MAT.folk = softRim(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 }), 0.2, 'folk');
  MAT.eye = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0 });
  MAT.town = worldGrain(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), 0.2, 3.0, 'town');
  MAT.glow = new T.MeshBasicMaterial({ vertexColors: true, fog: true });
  MAT.wood = worldGrain(new T.MeshStandardMaterial({ vertexColors: true, map: TEX.wood(), roughness: 0.66 }), 0.08, 9, 'wood');
  MAT.brass = new T.MeshStandardMaterial({ color: 0xd9ac4f, metalness: 1, roughness: 0.3 });
  MAT.copper = new T.MeshStandardMaterial({ color: 0xc2794a, metalness: 1, roughness: 0.34 });
  MAT.chrome = new T.MeshStandardMaterial({ color: 0xe9eaee, metalness: 1, roughness: 0.14 });
  const tiles = TEX.tiles();
  tiles.repeat.set(4, 1);
  MAT.tiles = new T.MeshStandardMaterial({ map: tiles, roughness: 0.28, metalness: 0 });
  const stripes = TEX.stripes();
  MAT.awning = softRim(new T.MeshStandardMaterial({ map: stripes, roughness: 0.92, side: T.DoubleSide }), 0.08, 'awn');
  const valance = TEX.stripes();
  valance.repeat.set(3, 1);
  MAT.valance = new T.MeshStandardMaterial({ map: valance, roughness: 0.92, side: T.DoubleSide });
  const cob = TEX.cobble();
  cob.repeat.set(36, 36);
  MAT.cobble = new T.MeshStandardMaterial({ map: cob, bumpMap: cob, bumpScale: 2.2, roughness: 0.86 });
  MAT.waffle = new T.MeshStandardMaterial({ map: TEX.waffle(), roughness: 0.78 });
  MAT.sign = new T.MeshStandardMaterial({ map: TEX.sign(), roughness: 0.5 });
  MAT.decoGlass = new T.MeshBasicMaterial({ vertexColors: true });
  MAT.decoSoft = softRim(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, side: T.DoubleSide }), 0.12, 'deco');
  MAT.string = new T.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.9 });
  MAT.ribTex = TEX.rib();
}
const FLAVOURS = [
  { ice: 0xfbf6ec, top: 0xfffaf0 }, // mastic vanilla
  { ice: 0xf4a6bd, top: 0xffc9d6 }, // strawberry
  { ice: 0xb9d98a, top: 0xd3eaa8 }, // pistachio
  { ice: 0x8a5a3c, top: 0xa87552 }, // chocolate
  { ice: 0xffd37a, top: 0xffe3a3 }, // apricot
];
