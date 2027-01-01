'use strict';
// Shared helpers: seeded randomness, cached finishes, canvas textures and a
// welding batch that turns many small boxes into one vertex-coloured mesh.
const T = THREE;
const PI = Math.PI, TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

function seeded(s) {
  let x = Math.floor(s) % 2147483647;
  if (x <= 0) x += 2147483646;
  const f = () => { x = (x * 16807) % 2147483647; return (x - 1) / 2147483646; };
  f.range = (a, b) => a + (b - a) * f();
  f.pick = (arr) => arr[Math.floor(f() * arr.length) % arr.length];
  return f;
}
const rnd = seeded(28107);

// ---------- finishes ----------
const FIN = {};
function finish(key, make) { return FIN[key] || (FIN[key] = make()); }
function matte(color, rough = 0.82, extra = {}) {
  return finish('m' + color + '/' + rough + JSON.stringify(extra), () =>
    new T.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: 0 }, extra)));
}
function batchMat(rough = 0.8, extra = {}) {
  return finish('b' + rough + JSON.stringify(Object.keys(extra)) + (extra.map ? extra.map.uuid : ''), () =>
    new T.MeshStandardMaterial(Object.assign({ vertexColors: true, roughness: rough, metalness: 0 }, extra)));
}

// ---------- canvas textures ----------
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
function canvasTex(w, h, draw, opt = {}) {
  const c = canvas(w, h);
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = opt.linear ? T.NoColorSpace : T.SRGBColorSpace;
  t.anisotropy = 4;
  if (opt.repeat !== false) { t.wrapS = t.wrapT = T.RepeatWrapping; }
  return t;
}
function noiseFill(g, w, h, base, amp, n, rng, size = 2) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const a = (rng() - 0.5) * amp;
    g.fillStyle = a > 0 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${-a})`;
    const s = size * (0.5 + rng());
    g.fillRect(rng() * w, rng() * h, s, s);
  }
}

// ---------- welding batch ----------
class Batch {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.k = 0; }
  add(geom, m, color, uvScale = 0) {
    const P = geom.attributes.position, N = geom.attributes.normal, U = geom.attributes.uv;
    const nm = new T.Matrix3().getNormalMatrix(m);
    const col = new T.Color(color);
    const v = new T.Vector3(), nv = new T.Vector3();
    for (let j = 0; j < P.count; j++) {
      v.fromBufferAttribute(P, j).applyMatrix4(m);
      nv.fromBufferAttribute(N, j).applyMatrix3(nm).normalize();
      this.p.push(v.x, v.y, v.z); this.n.push(nv.x, nv.y, nv.z);
      this.c.push(col.r, col.g, col.b);
      if (uvScale) {
        const ax = Math.abs(nv.x), ay = Math.abs(nv.y), az = Math.abs(nv.z);
        if (az >= ax && az >= ay) this.u.push(v.x / uvScale, v.y / uvScale);
        else if (ax >= ay) this.u.push(v.z / uvScale, v.y / uvScale);
        else this.u.push(v.x / uvScale, v.z / uvScale);
      } else if (U) this.u.push(U.getX(j), U.getY(j));
      else this.u.push(0, 0);
    }
    if (geom.index) for (let j = 0; j < geom.index.count; j++) this.i.push(geom.index.getX(j) + this.k);
    else for (let j = 0; j < P.count; j++) this.i.push(j + this.k);
    this.k += P.count;
    return this;
  }
  box(w, h, d, x, y, z, color, rot = null, uvScale = 0) {
    const m = new T.Matrix4();
    const q = new T.Quaternion();
    if (rot) q.setFromEuler(new T.Euler(rot[0] || 0, rot[1] || 0, rot[2] || 0));
    m.compose(V3(x, y, z), q, V3(w, h, d));
    return this.add(Batch.unitBox, m, color, uvScale);
  }
  geo(geom, x, y, z, color, rot = null, scale = null, uvScale = 0) {
    const m = new T.Matrix4();
    const q = new T.Quaternion();
    if (rot) q.setFromEuler(new T.Euler(rot[0] || 0, rot[1] || 0, rot[2] || 0));
    m.compose(V3(x, y, z), q, scale ? V3(scale[0], scale[1], scale[2]) : V3(1, 1, 1));
    return this.add(geom, m, color, uvScale);
  }
  build() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2));
    g.setIndex(this.k > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
  mesh(mat, shadow = true) {
    const m = new T.Mesh(this.build(), mat);
    m.castShadow = shadow; m.receiveShadow = true;
    return m;
  }
}
Batch.unitBox = new T.BoxGeometry(1, 1, 1);

// rounded box used for furniture tops and bricks
function roundedBox(w, h, d, r = 0.02, seg = 3) {
  const g = new T.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
  const p = g.attributes.position, v = new T.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const c = V3(clamp(v.x, -hx, hx), clamp(v.y, -hy, hy), clamp(v.z, -hz, hz));
    const dlt = v.clone().sub(c);
    if (dlt.lengthSq() > 1e-9) dlt.setLength(r);
    c.add(dlt);
    p.setXYZ(i, c.x, c.y, c.z);
  }
  g.computeVertexNormals();
  return g;
}

function ease(t) { t = clamp(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
function damp(a, b, k, dt) { return mix(a, b, 1 - Math.exp(-k * dt)); }
