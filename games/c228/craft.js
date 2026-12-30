'use strict';
// The meshes share a small set of finishes. Rigid pieces are welded into
// vertex-coloured batches at assembly time, leaving the joints independent.
const T = THREE,
  PI = Math.PI,
  TAU = PI * 2,
  sin = Math.sin,
  cos = Math.cos;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const v = (...xyz) => new T.Vector3(...xyz);
const gold = 0xffb833,
  butter = 0xffdf72,
  ivory = 0xfff3ce,
  cocoa = 0x552333,
  red = 0xd52b40;
let seed = 455;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function put(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
const group = (p, ...xyz) => put(p, new T.Group(), ...xyz);
const materials = {},
  geometries = {};
function finish(color, style = 'soft', batch = false) {
  const k = [color, style, batch].join('/');
  if (materials[k]) return materials[k];
  const args = { color, vertexColors: batch };
  if (style === 'lit') return (materials[k] = new T.MeshBasicMaterial(args));
  const gloss = style === 'gloss',
    metal = style === 'gold';
  const mat = new T.MeshStandardMaterial({
    ...args,
    roughness: gloss ? 0.235 : metal ? 0.34 : 0.79,
    metalness: metal ? 0.23 : 0,
  });
  if (style === 'soft') {
    mat.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float fluff = pow(1.0-max(0.,dot(normal,normalize(vViewPosition))),3.0);
        float grain = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        outgoingLight *= .968 + grain*.064;
        outgoingLight += fluff * (.046 + diffuseColor.rgb*.09);
        #include <opaque_fragment>`
      );
    };
  }
  mat.userData.kind = style;
  return (materials[k] = mat);
}
function piece(g, geom, c, x, y, z, f) {
  const mesh = new T.Mesh(geom, finish(c, f));
  mesh.castShadow = mesh.receiveShadow = f !== 'lit';
  return put(g, mesh, x, y, z);
}
function ball(g, c, x, y, z, a, b = a, d = a, f = 'soft', n = 0) {
  n = n || (a >= 0.44 ? 28 : a > 0.15 ? 16 : 8);
  const key = 's' + n;
  const o = piece(g, (geometries[key] ??= new T.SphereGeometry(1, n, Math.ceil(n * 0.66))), c, x, y, z, f);
  o.scale.set(a, b, d);
  return o;
}
function block(g, c, x, y, z, w, h, d, r = 0, f = 'soft') {
  r = Math.min(w / 2, h / 2, d / 2, r);
  const key = ['b', w, h, d, r].join();
  if (!geometries[key]) {
    const n = r ? (r > 0.068 ? 5 : 3) : 1,
      geo = new T.BoxGeometry(1, 1, 1, n, n, n);
    const pos = geo.attributes.position,
      norm = geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const a = v().fromBufferAttribute(pos, i);
      const sign = v(Math.sign(a.x), Math.sign(a.y), Math.sign(a.z));
      const dir = a
        .clone()
        .addScaledVector(sign, -0.5 / n)
        .normalize();
      pos.setXYZ(
        i,
        sign.x * (w / 2 - r) + dir.x * r,
        sign.y * (h / 2 - r) + dir.y * r,
        sign.z * (d / 2 - r) + dir.z * r
      );
      if (r) norm.setXYZ(i, ...dir);
    }
    geometries[key] = geo;
  }
  return piece(g, geometries[key], c, x, y, z, f);
}
function drum(g, c, x, y, z, top, base, h, f = 'soft', n = 24) {
  const k = ['c', top, base, h, n].join();
  return piece(g, (geometries[k] ??= new T.CylinderGeometry(top, base, h, n)), c, x, y, z, f);
}
function hoop(g, c, x, y, z, r, t, f = 'soft', n = 32) {
  const k = ['o', r, t, n].join();
  return piece(g, (geometries[k] ??= new T.TorusGeometry(r, t, 8, n)), c, x, y, z, f);
}
function cord(g, c, r, pts, f = 'soft', n = 0) {
  const line = new T.CatmullRomCurve3(pts.map((a) => v(...a)));
  return piece(
    g,
    new T.TubeGeometry(line, n || Math.max(2, (pts.length - 1) * 4), r, 7, false),
    c,
    0,
    0,
    0,
    f
  );
}
function cut(g, c, x, y, z, points, bev = 0.03, depth = 0.05, f = 'soft') {
  const s = new T.Shape(points.map((a) => new T.Vector2(...a)));
  return piece(
    g,
    new T.ExtrudeGeometry(s, {
      bevelThickness: bev,
      bevelSize: bev,
      depth,
      bevelSegments: 3,
      curveSegments: 6,
    }),
    c,
    x,
    y,
    z - depth / 2,
    f
  );
}
function star(g, c, x, y, z, r, f = 'gold', count = 5) {
  const k = 'star' + count;
  if (!geometries[k]) {
    const s = new T.Shape();
    for (let i = 0; i < 2 * count; i++) {
      const a = (PI * i) / count,
        d = i % 2 ? (count === 4 ? 0.28 : 0.52) : 0.83;
      s[i ? 'lineTo' : 'moveTo'](-sin(a) * d, cos(a) * d);
    }
    s.closePath();
    geometries[k] = new T.ExtrudeGeometry(s, {
      bevelThickness: 0.14,
      bevelSize: 0.078,
      depth: 0.12,
      bevelSegments: 3,
    }).translate(0, 0, -0.06);
  }
  const o = piece(g, geometries[k], c, x, y, z, f);
  o.scale.setScalar(r);
  return o;
}
function heart(g, c, x, y, z, r, f = 'soft') {
  if (!geometries.heart) {
    const s = new T.Shape();
    s.moveTo(0, 0.41);
    s.bezierCurveTo(-0.47, 1.14, -1.41, 0.34, 0, -0.79);
    s.bezierCurveTo(1.41, 0.34, 0.47, 1.14, 0, 0.41);
    geometries.heart = new T.ExtrudeGeometry(s, {
      bevelThickness: 0.16,
      bevelSize: 0.115,
      depth: 0.14,
      bevelSegments: 4,
      curveSegments: 10,
    }).translate(0, 0, -0.07);
  }
  const o = piece(g, geometries.heart, c, x, y, z, f);
  o.scale.setScalar(r);
  return o;
}
function petal(g, c, x, y, z, size, n = 5, center = gold) {
  const p = group(g, x, y, z);
  for (let i = 0; i < n; i++) {
    const a = (i * TAU) / n;
    ball(
      p,
      c,
      sin(a) * size * 0.58,
      cos(a) * size * 0.58,
      0,
      size * 0.36,
      size * 0.5,
      size * 0.25
    ).rotation.z = -a;
  }
  ball(p, center, 0, 0, size * 0.18, size * 0.4, size * 0.4, size * 0.26, 'gloss');
  return p;
}
function bake(p, cast = true, receive = true) {
  const by = {};
  p.updateWorldMatrix(true, true);
  const inv = p.matrixWorld.clone().invert();
  p.traverse((o) => {
    if (!o.isMesh) return;
    const mat = o.material;
    const key = mat.isMeshBasicMaterial ? 'lit' : mat.userData.kind;
    const b = (by[key] ??= { p: [], n: [], c: [], i: [] });
    const offset = b.p.length / 3,
      m = inv.clone().multiply(o.matrixWorld);
    const nm = new T.Matrix3().getNormalMatrix(m);
    const geo = o.geometry,
      a = geo.attributes,
      point = v(),
      color = new T.Color();
    for (let j = 0; j < a.position.count; j++) {
      point.fromBufferAttribute(a.position, j).applyMatrix4(m);
      b.p.push(point.x, point.y, point.z);
      point.fromBufferAttribute(a.normal, j).applyNormalMatrix(nm);
      b.n.push(point.x, point.y, point.z);
      if (a.color) color.fromBufferAttribute(a.color, j);
      else color.copy(mat.color);
      b.c.push(color.r, color.g, color.b);
    }
    if (geo.index) for (const id of geo.index.array) b.i.push(id + offset);
    else for (let j = 0; j < a.position.count; j++) b.i.push(offset + j);
  });
  p.clear();
  for (const [kind, b] of Object.entries(by)) {
    const geo = new T.BufferGeometry();
    for (const [attr, src] of [
      ['position', b.p],
      ['normal', b.n],
      ['color', b.c],
    ])
      geo.setAttribute(attr, new T.Float32BufferAttribute(src, 3));
    geo.setIndex(b.i);
    const o = new T.Mesh(geo, finish(0xffffff, kind, true));
    o.castShadow = cast && kind !== 'lit';
    o.receiveShadow = receive && kind !== 'lit';
    p.add(o);
  }
  return p;
}
// Finite contact shadows on the boards below feet, scenery, and cushions.
function shade(g, x, y, z, w, d, opacity = 0.46) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { strength: { value: opacity } },
    vertexShader:
      'varying vec2 xy;void main(){xy=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec2 xy;uniform float strength;void main(){gl_FragColor=vec4(.19,.039,.075,strength*pow(max(0.,1.-dot(xy,xy)),2.5));}',
  });
  const o = put(
    g,
    new T.Mesh((geometries.disk ??= new T.CircleGeometry(1, 36).rotateX(-PI / 2)), mat),
    x,
    y,
    z
  );
  o.scale.set(w, 1, d);
  return o;
}
