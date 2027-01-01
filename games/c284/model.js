// Small shared meshes. Bake static groups with vertex colours to keep draw calls low.
const T = THREE,
  PI = Math.PI,
  TAU = 2 * PI,
  sin = Math.sin,
  cos = Math.cos,
  V = T.Vector3;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, u) => a + (b - a) * u;
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
let seed = 217;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const canvas = document.getElementById('world');
const render = new T.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
});
render.shadowMap.enabled = true;
render.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(32, 1, 0.18, 100);
const ivory = 0xfff3d3,
  ink = 0x382033,
  gold = 0xffb520,
  sun = 0xffdb50,
  red = 0xef3834,
  mint = 0x13beb5;
const geo = {},
  mats = {};
function mat(c, s = 0) {
  if (c.isMaterial) return c;
  let id = c + '-' + s;
  return (mats[id] ??=
    s < 0
      ? new T.MeshBasicMaterial({ color: c })
      : new T.MeshPhongMaterial({
          color: c,
          specular: s === 2 ? 0xffdf9c : s ? 0x64504a : 0x151219,
          shininess: s === 2 ? 57 : s ? 34 : 13,
        }));
}
function put(p, m, x, y, z) {
  p.add(m);
  m.position.set(x, y, z);
  return m;
}
function group(p, x = 0, y = 0, z = 0) {
  return put(p, new T.Group(), x, y, z);
}
function mesh(p, g, c, x, y, z, s = 0) {
  let m = put(p, new T.Mesh(g, mat(c, s)), x, y, z);
  m.castShadow = m.receiveShadow = s >= 0 && !m.material.transparent;
  return m;
}
const detailBall = new T.SphereGeometry(1, 12, 8);
const unitBall = new T.SphereGeometry(1, 16, 11),
  smallBall = new T.SphereGeometry(1, 9, 6);
function ball(p, c, x, y, z, w, h = w, d = w, s = 0) {
  let a = Math.max(w, h, d);
  let m = mesh(
    p,
    p.userData.far
      ? smallBall
      : p.userData.cloud
        ? unitBall
        : a < 0.2
          ? smallBall
          : a < 0.54
            ? detailBall
            : a < 0.77
              ? unitBall
              : (geo.sphere ??= new T.SphereGeometry(1, 28, 18)),
    c,
    x,
    y,
    z,
    s,
  );
  m.scale.set(w, h, d);
  return m;
}
function bevel(w, h, d, r) {
  r = Math.min(w / 2, h / 2, d / 2, r);
  if (!r) return new T.BoxGeometry(w, h, d);
  const g = new T.BoxGeometry(w, h, d, 5, 5, 5),
    pos = g.attributes.position,
    normal = g.attributes.normal;
  let vec = new V(),
    core = new V(),
    radii = new V(w / 2, h / 2, d / 2);
  for (let i = 0; i < pos.count; i++) {
    vec.fromBufferAttribute(pos, i);
    for (let k of ['x', 'y', 'z']) {
      let u = vec[k] / radii[k];
      core[k] = Math.sign(u) * (radii[k] - r);
      vec[k] = Math.sign(u) * Math.max(0, (Math.abs(u) - 0.2) / 0.8);
    }
    vec.normalize();
    normal.setXYZ(i, vec.x, vec.y, vec.z);
    vec.multiplyScalar(r).add(core);
    pos.setXYZ(i, vec.x, vec.y, vec.z);
  }
  return g;
}
function box(p, c, x, y, z, w, h, d, r = 0, s = 0) {
  let id = [w, h, d, r].join();
  return mesh(p, (geo[id] ??= bevel(w, h, d, r)), c, x, y, z, s);
}
function cyl(p, c, x, y, z, r, h, b = r, s = 0, n = 24) {
  let id = 'c' + [b / r, n].join();
  let m = mesh(p, (geo[id] ??= new T.CylinderGeometry(1, b / r, 1, n)), c, x, y, z, s);
  m.scale.set(r, h, r);
  return m;
}
function ring(p, c, x, y, z, r, t, s = 0, arc = TAU) {
  let id = 'r' + [t / r, arc].join();
  let m = mesh(p, (geo[id] ??= new T.TorusGeometry(1, t / r, 8, 36, arc)), c, x, y, z, s);
  m.scale.setScalar(r);
  return m;
}
function line(p, c, pts, r, s = 0, loops = false) {
  const curve = new T.CatmullRomCurve3(
    pts.map((a) => new V(...a)),
    loops,
  );
  let m = mesh(p, new T.TubeGeometry(curve, Math.max(6, pts.length * 3), r, 7, loops), c, 0, 0, 0, s);
  m.userData.unique = true;
  return m;
}
function shape(p, c, x, y, z, pts, th = 0.06, r = 0.025, s = 0) {
  let path = new T.Shape(pts.map((a) => new T.Vector2(...a)));
  path.closePath();
  let m = mesh(
    p,
    new T.ExtrudeGeometry(path, { depth: th, bevelSize: r, bevelThickness: r, bevelSegments: 3 }),
    c,
    x,
    y,
    z,
    s,
  );
  m.userData.unique = true;
  return m;
}
function star(p, c, x, y, z, r, s = 1) {
  const pts = Array.from({ length: 10 }, (_, i) => [
    sin((i * PI) / 5) * (i % 2 ? 0.48 : 1),
    cos((i * PI) / 5) * (i % 2 ? 0.48 : 1),
  ]);
  let m = mesh(
    p,
    (geo.star ??= new T.ExtrudeGeometry(new T.Shape(pts.map((a) => new T.Vector2(...a))), {
      depth: 0.22,
      bevelSize: 0.095,
      bevelThickness: 0.095,
      bevelSegments: 3,
    })),
    c,
    x,
    y,
    z,
    s,
  );
  m.scale.setScalar(r);
  return m;
}
function bake(p, { cast = true, receive = true, tint = null } = {}) {
  const types = new Map(),
    inv = new T.Matrix4(),
    rel = new T.Matrix4(),
    col = new T.Color();
  p.updateWorldMatrix(true, true);
  inv.copy(p.matrixWorld).invert();
  p.traverse((m) => {
    if (!m.isMesh || m.material.transparent || m.material.map || m.userData.skip || m.material.vertexColors)
      return;
    let k = m.material.isMeshBasicMaterial
      ? -1
      : m.material.shininess === 57
        ? 2
        : m.material.shininess === 34
          ? 1
          : 0;
    if (!types.has(k)) types.set(k, []);
    types.get(k).push(m);
  });
  types.forEach((list, k) => {
    let pos = [],
      norm = [],
      colors = [],
      idx = [],
      count = 0;
    for (let m of list) {
      rel.multiplyMatrices(inv, m.matrixWorld);
      const g = m.geometry.clone().applyMatrix4(rel),
        v = g.attributes.position;
      col.copy(m.material.color);
      for (let i = 0; i < v.count; i++) {
        pos.push(v.getX(i), v.getY(i), v.getZ(i));
        let n = g.attributes.normal;
        norm.push(n.getX(i), n.getY(i), n.getZ(i));
        let light = tint ? tint(v.getX(i), v.getY(i), v.getZ(i)) : 1;
        colors.push(col.r * light, col.g * light, col.b * light);
      }
      if (g.index) for (let i of g.index.array) idx.push(i + count);
      else for (let i = 0; i < v.count; i++) idx.push(i + count);
      count += v.count;
      m.removeFromParent();
      if (m.userData.unique) m.geometry.dispose();
      g.dispose();
    }
    let g = new T.BufferGeometry();
    for (let [name, data] of [
      ['position', pos],
      ['normal', norm],
      ['color', colors],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(data, 3));
    g.setIndex(idx);
    let m = mesh(
      p,
      g,
      (mats['b' + k] ??= Object.assign(mat(0xffffff, k).clone(), { vertexColors: true })),
      0,
      0,
      0,
      k,
    );
    m.castShadow = cast && k >= 0;
    m.receiveShadow = receive && k >= 0;
    m.userData.unique = true;
  });
  return p;
}
function discard(o) {
  if (!o) return;
  o.removeFromParent();
  o.traverse((m) => {
    if (m.userData.unique) m.geometry.dispose();
  });
}
function texture(size, paint) {
  let a = document.createElement('canvas');
  a.width = a.height = size;
  paint(a.getContext('2d'), size);
  let tex = new T.CanvasTexture(a);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
const blurTex = texture(128, (ctx, n) => {
  let g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (let [t, a] of [
    [0, 1],
    [0.38, 0.73],
    [0.7, 0.23],
    [1, 0],
  ])
    g.addColorStop(t, 'rgba(255,255,255,' + a + ')');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, n, n);
});
function shade(p, x, y, z, w, d, alpha = 0.42) {
  let m = mesh(
    p,
    (geo.plane ??= new T.PlaneGeometry(1, 1)),
    (mats['sh' + alpha] ??= new T.MeshBasicMaterial({
      map: blurTex,
      color: 0x451631,
      opacity: alpha,
      transparent: true,
      depthWrite: false,
    })),
    x,
    y,
    z,
  );
  m.scale.set(w, d, 1);
  m.rotation.x = -PI / 2;
  return m;
}
