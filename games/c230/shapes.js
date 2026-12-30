'use strict';
const T = THREE,
  PI = Math.PI,
  TAU = 2 * PI,
  V = (x, y, z) => new T.Vector3(x, y, z);
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x)),
  lerp = (a, b, t) => a + (b - a) * t;
function randomStream(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
const rand = randomStream(230);
const pick = (a) => a[Math.floor(rand() * a.length)];
const materials = new Map();
function mat(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c)) materials.set(c, new T.MeshLambertMaterial({ color: c }));
  return materials.get(c);
}
function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
function mesh(p, geo, c, x, y, z) {
  const m = new T.Mesh(geo, mat(c));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
}
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 12, 8),
  pebble = new T.IcosahedronGeometry(1, 0),
  dot = new T.SphereGeometry(1, 7, 5),
  ballGeo = new T.SphereGeometry(1, 26, 18);
function size(m, x, y, z) {
  m.scale.set(x, y, z);
  return m;
}
function box(p, c, x, y, z, w, h, d) {
  return size(mesh(p, cube, c, x, y, z), w, h, d);
}
function oval(p, c, x, y, z, w, h = w, d = w, geo = sphere) {
  return size(mesh(p, geo, c, x, y, z), w, h, d);
}
function bead(p, c, x, y, z, w, h = w, d = w) {
  return oval(p, c, x, y, z, w, h, d, dot);
}
function ball(p, c, x, y, z, w, h = w, d = w) {
  return oval(p, c, x, y, z, w, h, d, ballGeo);
}
const tubes = new Map();
function cyl(p, c, x, y, z, r, h, t = r, n = 20) {
  const id = n + '|' + t / r;
  if (!tubes.has(id)) tubes.set(id, new T.CylinderGeometry(t / r, 1, 1, n));
  return size(mesh(p, tubes.get(id), c, x, y, z), r, h, r);
}
function rod(p, c, a, b, r, t = r, n = 8) {
  let v = V(...a),
    w = V(...b),
    m = cyl(p, c, ...v.clone().lerp(w, 0.5).toArray(), r, v.distanceTo(w), t, n);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), w.sub(v).normalize());
  return m;
}
function pipe(p, c, pts, r, n = 16, s = 6) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => V(...a))), n, r, s), c, 0, 0, 0);
}
function ring(p, c, x, y, z, r, d, n = 36) {
  return mesh(p, new T.TorusGeometry(r, d, 8, n), c, x, y, z);
}
function disk(p, c, x, y, z, r, h, n = 36) {
  const m = cyl(p, c, x, y, z, r, h, r, n);
  m.rotation.x = PI / 2;
  return m;
}
function cut(p, c, points, d, b = 0.02) {
  const s = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  return mesh(
    p,
    new T.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: b > 0,
      bevelSegments: 2,
      bevelSize: b,
      bevelThickness: b,
      curveSegments: 8,
    }),
    c,
    0,
    0,
    0
  );
}
function star(p, c, x, y, z, r, points = 5, inner = 0.53) {
  const a = Array.from({ length: points * 2 }, (_, i) => {
    const q = (i * PI) / points,
      rad = r * (i % 2 ? inner : 1);
    return [Math.sin(q) * rad, Math.cos(q) * rad];
  });
  const m = cut(p, c, a, r * 0.18, r * 0.06);
  m.position.set(x, y, z);
  return m;
}
function texture(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const map = new T.CanvasTexture(cv);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
// Bake rigid, differently coloured parts into indexed geometry in local space.
// Movable parts are attached after baking or placed in their own group.
const painted = new T.MeshLambertMaterial({ vertexColors: true });
function bake(root, material = painted, shadows = true) {
  root.updateWorldMatrix(true, true);
  let positions = [],
    normals = [],
    colors = [],
    indices = [];
  const inv = root.matrixWorld.clone().invert(),
    q = V();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const geo = o.geometry,
      pos = geo.attributes.position,
      norm = geo.attributes.normal;
    let local = inv.clone().multiply(o.matrixWorld),
      normal = new T.Matrix3().getNormalMatrix(local);
    const base = positions.length / 3,
      color = o.material.color;
    for (let j = 0; j < pos.count; j++) {
      q.fromBufferAttribute(pos, j).applyMatrix4(local);
      positions.push(q.x, q.y, q.z);
      q.fromBufferAttribute(norm, j).applyNormalMatrix(normal);
      normals.push(q.x, q.y, q.z);
      colors.push(color.r, color.g, color.b);
    }
    for (let j = 0; j < (geo.index ? geo.index.count : pos.count); j++)
      indices.push(base + (geo.index ? geo.index.getX(j) : j));
  });
  root.clear();
  if (!indices.length) return;
  const geo = new T.BufferGeometry();
  for (const [key, src] of [
    ['position', positions],
    ['normal', normals],
    ['color', colors],
  ])
    geo.setAttribute(key, new T.Float32BufferAttribute(src, 3));
  geo.setIndex(indices);
  const m = mesh(root, geo, material, 0, 0, 0);
  m.castShadow = shadows;
  return m;
}
function flush(root) {
  root.traverse((m) => {
    if (m.geometry && m.material.vertexColors) m.geometry.dispose();
  });
  root.clear();
}
const shadowMap = texture(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, '#32101cbb');
  g.addColorStop(0.52, '#491e3055');
  g.addColorStop(1, '#60152500');
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
const plane = new T.PlaneGeometry();
const shade = new T.MeshBasicMaterial({ map: shadowMap, transparent: true, depthWrite: false });
function shadow(p, x, y, z, w, d, opacity = 0.64) {
  const a = shade.clone();
  a.opacity = opacity;
  const s = size(mesh(p, plane, a, x, y, z), w, d, 1);
  s.rotation.x = -PI / 2;
  s.castShadow = s.receiveShadow = false;
  return s;
}
