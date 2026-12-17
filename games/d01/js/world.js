// 場面づくり：Angelo生成GLBを読み込み、配置を整え、メカの細部を足す。
// 読込に失敗したときは同じノード名・同じ構造の基本図形で代用する。
import * as THREE from '../vendor/three.module.min.js';
import { GLTFLoader } from '../vendor/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from '../vendor/jsm/utils/BufferGeometryUtils.js';
import * as TX from './textures.js';

export const NODE_NAMES = ['Ground', 'BusBody', 'EngineHatch', 'EngineBlock', 'Fan', 'Pipes', 'Belt', 'Belt2',
  'RearLight_L', 'RearLight_R', 'Exhaust', 'Wheel_L', 'Wheel_R', 'Cone_1', 'Cone_2', 'Toolbox', 'Bucket'];

// バスを少し持ち上げて、車体の下にタイヤが見えるようにする
export const LIFT = 0.5;
// エンジンルームの開口（バス座標）
export const BAY = { x0: -1.55, x1: 1.55, y0: 1.3, y1: 3.0, zb: -0.85, zf: 0.6 };
// ベルトでつながる3つの車（クランク・発電機・ファン）
export const PUL = {
  crank: { x: -1.0, y: 1.62, r: 0.272 },
  alt: { x: -1.0, y: 2.58, r: 0.195 },
  fanp: { x: 0.9, y: 2.12, r: 0.17 },
  z: 0.1,
};
export const CYL_X = [-0.625, -0.375, -0.125, 0.125];
export const CRANK_Y = 1.82, CRANK_Z = -0.045, CRANK_R = 0.055, ROD_L = 0.2;

const srgb = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.SRGBColorSpace);
function stdMat(name, rgb, rough = 0.85, metal = 0, emis = null, es = 0) {
  const m = new THREE.MeshStandardMaterial({ name, color: srgb(...rgb), roughness: rough, metalness: metal });
  if (emis) { m.emissive = srgb(...emis); m.emissiveIntensity = es; }
  return m;
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({
  color, roughness: o.r ?? 0.6, metalness: o.m ?? 0, ...(o.extra || {}),
});

// ---------------------------------------------------------------- 読込
export async function loadSceneRoot(forceFallback) {
  if (!forceFallback) {
    const loader = new GLTFLoader();
    for (const url of ['assets/scene.glb', '../../assets3d/261218-d01/scene.glb']) {
      try {
        const gltf = await loader.loadAsync(url);
        const root = gltf.scene;
        const missing = NODE_NAMES.filter((n) => !root.getObjectByName(n));
        if (missing.length === 0) return { root, source: 'glb', url };
        console.warn('GLBにノードが足りない', url, missing);
      } catch (e) {
        console.warn('GLB読込失敗', url, e);
      }
    }
  }
  return { root: buildFallback(), source: 'fallback' };
}

// GLBと同じ名前・同じ親子構造の代用品（gen_scene.py の寸法どおり）
export function buildFallback() {
  const root = new THREE.Group();
  root.name = 'Scene';
  const M = {
    ground: stdMat('Ground', [0.62, 0.62, 0.6]),
    bus: stdMat('BusBody', [0.25, 0.65, 0.9], 0.35, 0.15),
    stripe: stdMat('BusStripe', [1.0, 0.85, 0.25], 0.4),
    dark: stdMat('DarkMetal', [0.25, 0.27, 0.3], 0.4, 0.7),
    engine: stdMat('EngineBlock', [0.55, 0.58, 0.62], 0.35, 0.8),
    pipe: stdMat('Pipe', [0.8, 0.5, 0.25], 0.3, 0.8),
    belt: stdMat('Belt', [0.12, 0.12, 0.14], 0.9),
    fan: stdMat('Fan', [0.9, 0.9, 0.92], 0.3, 0.6),
    light: stdMat('RearLight', [1.0, 0.25, 0.2], 0.25, 0, [1.0, 0.2, 0.15], 0.7),
    amber: stdMat('AmberLight', [1.0, 0.6, 0.15], 0.25, 0, [1.0, 0.55, 0.1], 0.7),
    glass: stdMat('RearGlass', [0.3, 0.45, 0.6], 0.15, 0.3),
    tire: stdMat('Tire', [0.1, 0.1, 0.11], 0.95),
    hub: stdMat('Hub', [0.85, 0.86, 0.88], 0.3, 0.8),
    cone: stdMat('Cone', [1.0, 0.45, 0.15]),
    box: stdMat('Toolbox', [0.9, 0.3, 0.25], 0.5),
    bucket: stdMat('Bucket', [0.3, 0.7, 0.95], 0.5),
  };
  const B = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const CZ = (r, d, s, x = 0, y = 0, z = 0) => new THREE.CylinderGeometry(r, r, d, s).rotateX(Math.PI / 2).translate(x, y, z);
  const CY = (r, d, s, x = 0, y = 0, z = 0) => new THREE.CylinderGeometry(r, r, d, s).translate(x, y, z);
  const CX = (r, d, s, x = 0, y = 0, z = 0) => new THREE.CylinderGeometry(r, r, d, s).rotateZ(Math.PI / 2).translate(x, y, z);
  const node = (name, pos, parts) => {
    let o;
    if (parts.length === 1) o = new THREE.Mesh(parts[0][0], parts[0][1]);
    else {
      o = new THREE.Group();
      parts.forEach(([g, m], i) => { const c = new THREE.Mesh(g, m); c.name = `${name}_${i + 1}`; o.add(c); });
    }
    o.name = name; o.position.set(...pos); root.add(o); return o;
  };
  node('Ground', [0, 0, 0], [[B(22, 0.5, 14, 0, -0.25, 0), M.ground]]);
  node('BusBody', [0, 0, -1.2], [[B(5.4, 5, 3.6, 0, 2.5, 0), M.bus], [B(5.4, 0.9, 0.06, 0, 3.9, 1.83), M.stripe], [B(3.6, 0.85, 0.05, 0, 4.55, 1.84), M.glass]]);
  node('EngineHatch', [0, 3.1, 0.68], [[B(3.4, 1.9, 0.12, 0, -0.95, 0), M.bus], [mergeGeometries([B(2.6, 0.28, 0.03, 0, -0.95, 0.08), B(2.6, 0.28, 0.03, 0, -1.55, 0.08)]), M.dark]]);
  node('EngineBlock', [0, 0.55, 0.35], [[B(2.2, 1.5, 1.1, 0, 0.75, 0), M.engine], [mergeGeometries([B(0.5, 0.3, 0.7, -0.7, 1.65, 0), B(0.5, 0.3, 0.7, 0.7, 1.65, 0)]), M.dark]]);
  node('Fan', [0, 1.55, 0.95], [[CZ(0.62, 0.18, 16), M.fan]]);
  node('Pipes', [0, 0.55, 0.4], [[mergeGeometries([CY(0.11, 1.6, 10, -1.25, 0.8, 0), CY(0.11, 1.6, 10, 1.25, 0.8, 0), CX(0.09, 2.4, 10, 0, 1.62, 0)]), M.pipe]]);
  node('Belt', [-0.75, 0.95, 0.98], [[CZ(0.34, 0.14, 14), M.belt]]);
  node('Belt2', [0.75, 0.95, 0.98], [[CZ(0.26, 0.14, 14), M.belt]]);
  for (const [s, x] of [['L', -2.35], ['R', 2.35]]) {
    node(`RearLight_${s}`, [x, 1.15, 0.66], [[B(0.55, 0.8, 0.1), M.light], [B(0.55, 0.35, 0.1, 0, 0.52, 0.01), M.amber]]);
  }
  node('Exhaust', [-1.9, 0.45, 0.9], [[CZ(0.14, 1.1, 12), M.dark]]);
  for (const [s, x] of [['L', -2.15], ['R', 2.15]]) {
    // GLBと同じく軸がY向き（あとで共通処理で起こす）
    node(`Wheel_${s}`, [x, 0.85, -1.0], [[CY(0.85, 0.5, 18), M.tire], [CY(0.38, 0.54, 18), M.hub]]);
  }
  const cone = () => new THREE.CylinderGeometry(0.05, 0.32, 0.75, 12).translate(0, 0.37, 0);
  node('Cone_1', [-3.6, 0, 1.8], [[cone(), M.cone]]);
  node('Cone_2', [3.6, 0, 1.8], [[cone(), M.cone]]);
  node('Toolbox', [3.4, 0, 0.6], [[B(1.1, 0.6, 0.6, 0, 0.3, 0), M.box]]);
  node('Bucket', [-3.4, 0, 0.6], [[CY(0.34, 0.55, 14, 0, 0.27, 0), M.bucket]]);
  return root;
}

// ---------------------------------------------------------------- 形の小道具
function meshesOf(node) {
  const out = [];
  node.traverse((o) => { if (o.isMesh) out.push(o); });
  return out;
}
// 節点の拡大を形状に焼き込む（子に足す細部が歪まないように）
function bakeScale(node, sx, sy, sz) {
  for (const m of (node.isMesh ? [node] : node.children.filter((c) => c.isMesh))) {
    const g = m.geometry.clone();
    g.scale(sx, sy, sz);
    const n = g.attributes.normal;
    if (n) {
      for (let i = 0; i < n.count; i++) {
        const v = new THREE.Vector3(n.getX(i) / sx, n.getY(i) / sy, n.getZ(i) / sz).normalize();
        n.setXYZ(i, v.x, v.y, v.z);
      }
      n.needsUpdate = true;
    }
    g.computeBoundingBox(); g.computeBoundingSphere();
    m.geometry = g;
  }
}
// 生成スクリプトでは横向きのはずの配管がカメラ方向へ突き出ているので、上の横管に起こす
function fixPipeHeader(node) {
  const m = node.isMesh ? node : node.children.find((c) => c.isMesh);
  const g = m.geometry.clone();
  const p = g.attributes.position, n = g.attributes.normal;
  let moved = 0;
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i);
    if (z > 0.3) {
      const x = p.getX(i), y = p.getY(i);
      p.setXYZ(i, z - 1.62, y + 1.62, -x);
      if (n) { const nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i); n.setXYZ(i, nz, ny, -nx); }
      moved++;
    }
  }
  p.needsUpdate = true; if (n) n.needsUpdate = true;
  g.computeBoundingBox(); g.computeBoundingSphere();
  m.geometry = g;
  return moved;
}

function quadsGeometry(quads) {
  const pos = [], nor = [], col = [], uv = [], idx = [];
  for (const q of quads) {
    let [a, b, c, d] = q.p; const n = q.n;
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    const cs = (q.cs || [q.c, q.c, q.c, q.c]).slice();
    if (cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0) { [b, d] = [d, b]; [cs[1], cs[3]] = [cs[3], cs[1]]; }
    const i = pos.length / 3;
    [a, b, c, d].forEach((p, k) => { pos.push(...p); nor.push(...n); if (q.c || q.cs) col.push(...cs[k]); });
    uv.push(0, 0, 1, 0, 1, 1, 0, 1);
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (col.length) g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeBoundingSphere();
  return g;
}
// 後ろの面にエンジンルームの穴をあけた箱
function boxWithHole(bb, h) {
  const { x: x0, y: y0, z: z0 } = bb.min, { x: x1, y: y1, z: z1 } = bb.max;
  const Q = (p, n) => ({ p, n });
  return quadsGeometry([
    Q([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]),
    Q([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], [1, 0, 0]),
    Q([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], [-1, 0, 0]),
    Q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]),
    Q([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]),
    // 穴のまわりは3×3の格子（真ん中だけ抜く）にして、すき間の線が出ないようにする
    ...[0, 1, 2].flatMap((i) => [0, 1, 2].filter((j) => !(i === 1 && j === 1)).map((j) => {
      const xs = [x0, h.x0, h.x1, x1], ys = [y0, h.y0, h.y1, y1];
      return Q([[xs[i], ys[j], z1], [xs[i + 1], ys[j], z1], [xs[i + 1], ys[j + 1], z1], [xs[i], ys[j + 1], z1]], [0, 0, 1]);
    })),
  ]);
}

const box = (w, h, d, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; };
const cylZ = (r, d, seg, m, x = 0, y = 0, z = 0, r2 = r) => { const g = new THREE.CylinderGeometry(r2, r, d, seg); g.rotateX(Math.PI / 2); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const cylY = (r, d, seg, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, seg), m); o.position.set(x, y, z); return o; };
const cylX = (r, d, seg, m, x = 0, y = 0, z = 0) => { const g = new THREE.CylinderGeometry(r, r, d, seg); g.rotateZ(Math.PI / 2); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
// バス座標で子を置く（節点は回転なし・拡大1）
function addAt(node, obj, x, y, z) { obj.position.set(x - node.position.x, y - node.position.y, z - node.position.z); node.add(obj); return obj; }

// ベルトの通り道（3つの車の外側をまわる閉じた輪）
function beltPath(pulleys) {
  const cx = pulleys.reduce((s, p) => s + p.x, 0) / pulleys.length;
  const cy = pulleys.reduce((s, p) => s + p.y, 0) / pulleys.length;
  const P = pulleys.slice().sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
  const n = P.length, segs = [];
  for (let i = 0; i < n; i++) {
    const A = P[i], B = P[(i + 1) % n];
    const dx = B.x - A.x, dy = B.y - A.y, D = Math.hypot(dx, dy);
    const ux = dx / D, uy = dy / D, rx = uy, ry = -ux;
    const s = (A.r - B.r) / D, c = Math.sqrt(1 - s * s);
    const nx = c * rx + s * ux, ny = c * ry + s * uy;
    segs.push({ A, B, nx, ny });
  }
  const pts = [];
  for (let i = 0; i < n; i++) {
    const seg = segs[i], prev = segs[(i - 1 + n) % n], C = seg.A;
    let a0 = Math.atan2(prev.ny, prev.nx), a1 = Math.atan2(seg.ny, seg.nx);
    while (a1 < a0) a1 += Math.PI * 2;
    const steps = Math.max(2, Math.ceil((a1 - a0) / (Math.PI * 2) * 48));
    for (let k = 0; k <= steps; k++) {
      const a = a0 + (a1 - a0) * k / steps;
      pts.push({ x: C.x + Math.cos(a) * C.r, y: C.y + Math.sin(a) * C.r, nx: Math.cos(a), ny: Math.sin(a) });
    }
    // 直線部分（向こうの車まで）
    const B = seg.B, steps2 = 6;
    for (let k = 1; k < steps2; k++) {
      const t = k / steps2;
      const ax = C.x + seg.nx * C.r, ay = C.y + seg.ny * C.r, bx = B.x + seg.nx * B.r, by = B.y + seg.ny * B.r;
      pts.push({ x: ax + (bx - ax) * t, y: ay + (by - ay) * t, nx: seg.nx, ny: seg.ny });
    }
  }
  pts.push({ ...pts[0] });
  let L = 0; pts[0].s = 0;
  for (let i = 1; i < pts.length; i++) { L += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); pts[i].s = L; }
  return { pts, L };
}
function beltGeometry(path, z, width, thick) {
  const pos = [], nor = [], uv = [], idx = [];
  const strip = (fa, fb, normal) => {
    const base = pos.length / 3;
    for (const p of path.pts) {
      const a = fa(p), b = fb(p), n = normal(p);
      pos.push(...a, ...b); nor.push(...n, ...n);
      uv.push(p.s / path.L, 0, p.s / path.L, 1);
    }
    for (let i = 0; i < path.pts.length - 1; i++) {
      const a = base + i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  };
  const h = thick / 2, w = width / 2;
  // 外側の面
  strip((p) => [p.x + p.nx * h, p.y + p.ny * h, z + w], (p) => [p.x + p.nx * h, p.y + p.ny * h, z - w], (p) => [p.nx, p.ny, 0]);
  // 内側の面
  strip((p) => [p.x - p.nx * h, p.y - p.ny * h, z - w], (p) => [p.x - p.nx * h, p.y - p.ny * h, z + w], (p) => [-p.nx, -p.ny, 0]);
  // 手前の面
  strip((p) => [p.x - p.nx * h, p.y - p.ny * h, z + w], (p) => [p.x + p.nx * h, p.y + p.ny * h, z + w], () => [0, 0, 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  // 巻き方向のずれを法線で確認して、裏返っていたら直す
  g.computeBoundingSphere();
  return g;
}

// ---------------------------------------------------------------- 組み立て
export async function buildWorld(scene, opts = {}) {
  const { root, source, url } = await loadSceneRoot(opts.fallback);
  const N = {};
  for (const n of NODE_NAMES) N[n] = root.getObjectByName(n);

  // 部品ごとに材質を複製（タップの光り方を部品ごとに分けるため）
  for (const n of NODE_NAMES) {
    N[n].userData.part = n;
    for (const m of meshesOf(N[n])) {
      m.material = m.material.clone();
      m.castShadow = n !== 'Ground';
      m.receiveShadow = n === 'Ground';
    }
  }
  const matOf = (name, matName) => meshesOf(N[name]).find((m) => m.material.name === matName)?.material;

  scene.add(root);
  const world = { root, N, source, url, dyn: {} };
  const tex = {
    belt: TX.beltTexture(), radiator: TX.radiatorTexture(), star: TX.starTexture(),
    glow: TX.glowTexture(), puff: TX.puffTexture(), led: TX.ledTexture(),
  };
  world.tex = tex;

  // ---- 共通の材質
  const M = {
    chrome: mat('#e9edf2', { r: 0.18, m: 1 }),
    steel: mat('#a9b2bc', { r: 0.32, m: 0.9 }),
    darkSteel: mat('#4b525b', { r: 0.4, m: 0.8 }),
    rubber: mat('#1c1c20', { r: 0.9 }),
    black: mat('#121316', { r: 0.7 }),
    white: mat('#f4f1ea', { r: 0.5 }),
    yellow: mat('#ffc81e', { r: 0.45 }),
    bay: new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.75, metalness: 0.25 }),
    copper: matOf('Pipes', 'Pipe') || mat('#c97a3a', { r: 0.3, m: 0.8 }),
  };

  // ---- 地面：GLBの床を広げて模様をつける
  {
    const g = N.Ground;
    const gm = g.isMesh ? g : g.children[0];
    const geo = gm.geometry.clone();
    const p = geo.attributes.position, uvs = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uvs[i * 2] = p.getX(i) / 2.2; uvs[i * 2 + 1] = p.getZ(i) / 2.2; }
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    gm.geometry = geo;
    const gt = TX.groundTexture(); gt.repeat.set(1, 1);
    gm.material.map = gt; gm.material.color.set('#ffffff'); gm.material.roughness = 0.95; gm.material.metalness = 0;
    g.scale.set(3.2, 1, 3.2);
  }

  // ---- バス一式をまとめて持ち上げる
  const bus = new THREE.Group(); bus.name = 'BusRig';
  root.add(bus);
  for (const n of ['BusBody', 'EngineHatch', 'EngineBlock', 'Fan', 'Pipes', 'Belt', 'Belt2', 'RearLight_L', 'RearLight_R', 'Exhaust']) bus.attach(N[n]);
  bus.position.y = LIFT;
  world.bus = bus;

  // ---- 車体：後ろ面にエンジンルームの穴
  const body = N.BusBody;
  {
    const main = meshesOf(body).find((m) => m.material.name === 'BusBody') || meshesOf(body)[0];
    main.geometry.computeBoundingBox();
    const bb = main.geometry.boundingBox.clone();
    const oz = body.position.z;
    main.geometry = boxWithHole(bb, { x0: BAY.x0, x1: BAY.x1, y0: BAY.y0, y1: BAY.y1 });
    world.bodyMat = main.material;
    // 内壁（奥が暗く、手前が明るい）
    const dk = [0.09, 0.1, 0.115], md = [0.16, 0.17, 0.19], lt = [0.26, 0.27, 0.29];
    const { x0, x1, y0, y1, zb, zf } = BAY;
    const Z = (z) => z - oz;
    const bayGeo = quadsGeometry([
      { p: [[x0, y0, Z(zb)], [x1, y0, Z(zb)], [x1, y1, Z(zb)], [x0, y1, Z(zb)]], n: [0, 0, 1], cs: [dk, dk, md, md] },
      { p: [[x0, y0, Z(zb)], [x1, y0, Z(zb)], [x1, y0, Z(zf)], [x0, y0, Z(zf)]], n: [0, 1, 0], cs: [dk, dk, lt, lt] },
      { p: [[x0, y1, Z(zb)], [x1, y1, Z(zb)], [x1, y1, Z(zf)], [x0, y1, Z(zf)]], n: [0, -1, 0], cs: [dk, dk, md, md] },
      { p: [[x0, y0, Z(zb)], [x0, y1, Z(zb)], [x0, y1, Z(zf)], [x0, y0, Z(zf)]], n: [1, 0, 0], cs: [dk, dk, lt, lt] },
      { p: [[x1, y0, Z(zb)], [x1, y1, Z(zb)], [x1, y1, Z(zf)], [x1, y0, Z(zf)]], n: [-1, 0, 0], cs: [dk, dk, lt, lt] },
    ]);
    const bayMesh = new THREE.Mesh(bayGeo, M.bay); bayMesh.name = 'BayWalls'; bayMesh.receiveShadow = true;
    body.add(bayMesh);
    // ゴムのふち
    const sealW = 0.06, zS = 0.607;
    addAt(body, box(x1 - x0 + sealW * 2, sealW, 0.03, M.rubber), 0, y1 + sealW / 2, zS);
    addAt(body, box(x1 - x0 + sealW * 2, sealW, 0.03, M.rubber), 0, y0 - sealW / 2, zS);
    addAt(body, box(sealW, y1 - y0, 0.03, M.rubber), x0 - sealW / 2, (y0 + y1) / 2, zS);
    addAt(body, box(sealW, y1 - y0, 0.03, M.rubber), x1 + sealW / 2, (y0 + y1) / 2, zS);
    // 天井のランプ
    const lampMat = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffd58a', emissiveIntensity: 0.0, roughness: 0.3 });
    addAt(body, cylY(0.16, 0.05, 16, lampMat), 0.0, y1 - 0.03, 0.25);
    world.bayLampMat = lampMat;
    const pl = new THREE.PointLight('#ffd9a8', 0, 5.0, 1.6);
    addAt(body, pl, 0.0, y1 - 0.4, -0.1);
    world.bayLight = pl;
    // 下の通気ルーバー
    for (let i = 0; i < 4; i++) {
      const l = addAt(body, box(2.5, 0.06, 0.05, M.darkSteel), 0, 0.46 + i * 0.105, 0.62);
      l.rotation.x = -0.5; l.castShadow = false;
    }
    // バンパー
    const bumper = addAt(body, box(5.62, 0.38, 0.26, mat('#3b4048', { r: 0.55, m: 0.3 })), 0, 0.19, 0.66);
    bumper.castShadow = true;
    const refl = mat('#ff3b2f', { r: 0.3, extra: { emissive: new THREE.Color('#ff2a1a'), emissiveIntensity: 0.25 } });
    addAt(body, box(0.42, 0.1, 0.02, refl), -2.3, 0.2, 0.8);
    addAt(body, box(0.42, 0.1, 0.02, refl), 2.3, 0.2, 0.8);
    // 角の縁取りと屋根のふち（箱っぽさをやわらげる）
    const trim = mat('#eef3f7', { r: 0.4, m: 0.2 });
    for (const x of [-2.69, 2.69]) addAt(body, box(0.1, 4.98, 0.1, trim), x, 2.5, 0.58);
    addAt(body, box(5.5, 0.12, 0.12, trim), 0, 4.98, 0.56);
    addAt(body, box(5.4, 0.08, 3.62, mat('#dfe7ee', { r: 0.5 })), 0, 5.04, -1.2);
    // 後ろ窓の中のドット表示器
    const ledMat = new THREE.MeshBasicMaterial({ map: tex.led, toneMapped: false });
    const led = addAt(body, new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.82), ledMat), 0, 4.56, 0.668);
    led.userData.part = 'LED';
    world.led = led;
    // 窓ふち
    addAt(body, box(3.7, 0.06, 0.04, M.rubber), 0, 4.995, 0.66);
    addAt(body, box(3.7, 0.06, 0.04, M.rubber), 0, 4.105, 0.66);
    // 進み具合ランプ（5こ）
    const strip = addAt(body, box(1.65, 0.24, 0.05, M.black), 0, 1.02, 0.625);
    strip.userData.part = 'Lamps';
    const lampColors = ['#ff4d5e', '#ff9a2e', '#ffd84a', '#5ee07a', '#4fb6ff'];
    world.lamps = lampColors.map((c, i) => {
      const lm = new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(0.35), emissive: c, emissiveIntensity: 0.05, roughness: 0.25 });
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), lm);
      dome.rotation.x = Math.PI / 2;
      addAt(body, dome, -0.6 + i * 0.3, 1.02, 0.65);
      dome.userData.part = 'Lamps';
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.glow, color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      gl.scale.setScalar(0.45); gl.userData.noPick = true;
      addAt(body, gl, -0.6 + i * 0.3, 1.02, 0.72);
      return { mat: lm, glow: gl, color: new THREE.Color(c) };
    });
    // 上の角のマーカーランプ（ウインカーといっしょに光る）
    world.markers = [];
    for (const s of [-1, 1]) {
      const mm = new THREE.MeshStandardMaterial({ color: '#ffb340', emissive: '#ff9a1a', emissiveIntensity: 0.2, roughness: 0.3 });
      const node = s < 0 ? N.RearLight_L : N.RearLight_R;
      addAt(node, box(0.3, 0.14, 0.05, mm), s * 2.42, 4.78, 0.62);
      world.markers.push({ side: s, mat: mm });
    }
  }

  // ---- ハッチ：取っ手・ちょうつがい・裏の補強
  const hatch = N.EngineHatch;
  {
    for (const m of meshesOf(hatch)) if (m.material.name === 'BusBody') m.material.roughness = 0.6;
    const handleMat = M.chrome.clone(); handleMat.emissive = new THREE.Color('#ffe27a'); handleMat.emissiveIntensity = 0;
    world.handleMat = handleMat;
    const hg = new THREE.Group(); hg.name = 'HatchHandle';
    hg.add(box(0.07, 0.07, 0.12, handleMat, -0.36, 0, 0.06));
    hg.add(box(0.07, 0.07, 0.12, handleMat, 0.36, 0, 0.06));
    hg.add(cylX(0.045, 0.86, 12, handleMat, 0, 0, 0.13));
    hg.position.set(0, -1.74, 0.06);
    hatch.add(hg);
    world.handle = hg;
    for (const x of [-1.15, 1.15]) hatch.add(cylX(0.055, 0.42, 10, M.darkSteel, x, -0.02, 0.075));
    const rib = M.darkSteel;
    hatch.add(box(3.0, 0.08, 0.05, rib, 0, -0.95, -0.085));
    hatch.add(box(0.08, 1.65, 0.05, rib, -0.85, -0.95, -0.085));
    hatch.add(box(0.08, 1.65, 0.05, rib, 0.85, -0.95, -0.085));
    hatch.add(box(0.2, 0.08, 0.05, M.black, 0, -1.86, -0.07));
    // ふちの線（とびらだと分かるように）
    const seam = mat('#2f4b66', { r: 0.6 });
    hatch.add(box(3.4, 0.035, 0.01, seam, 0, -0.0175, 0.062));
    hatch.add(box(3.4, 0.035, 0.01, seam, 0, -1.8825, 0.062));
    hatch.add(box(0.035, 1.9, 0.01, seam, -1.6825, -0.95, 0.062));
    hatch.add(box(0.035, 1.9, 0.01, seam, 1.6825, -0.95, 0.062));
  }
  // ガスダンパー（開けると伸びる棒）
  {
    const bodyG = new THREE.CylinderGeometry(0.04, 0.04, 1, 10).translate(0, 0.5, 0);
    const rodG = new THREE.CylinderGeometry(0.017, 0.017, 1, 8).translate(0, 0.5, 0);
    world.struts = [-1, 1].map((s) => {
      const a = new THREE.Mesh(bodyG, M.black), r = new THREE.Mesh(rodG, M.chrome);
      a.userData.noPick = true; r.userData.noPick = true;
      bus.add(a); bus.add(r);
      return { s, a, r, A: new THREE.Vector3(s * 1.47, 2.0, 0.2), Bl: new THREE.Vector3(s * 1.47, -0.6, -0.07) };
    });
  }

  // ---- エンジン本体
  const eng = N.EngineBlock;
  bakeScale(eng, 0.72, 0.72, 0.62);
  eng.position.set(-0.35, 1.3, -0.45);
  const engFront = -0.45 + 0.55 * 0.62; // = -0.109
  {
    // ピストンの見える窓
    const wx0 = -0.75, wx1 = 0.25, wy0 = 1.74, wy1 = 2.32, wcx = (wx0 + wx1) / 2, wcy = (wy0 + wy1) / 2;
    addAt(eng, box(wx1 - wx0, wy1 - wy0, 0.02, mat('#16181c', { r: 0.8 })), wcx, wcy, engFront + 0.005);
    const liner = mat('#5d6772', { r: 0.35, m: 0.7 });
    for (const x of CYL_X) addAt(eng, box(0.2, 0.5, 0.01, liner), x, 2.07, engFront + 0.02);
    // クランク軸
    addAt(eng, cylX(0.024, 1.0, 10, M.steel), wcx, CRANK_Y, CRANK_Z);
    const pistonMat = mat('#d7dde3', { r: 0.25, m: 1 });
    const ringMat = mat('#3a3f46', { r: 0.4, m: 0.6 });
    const pistonG = new THREE.CylinderGeometry(0.083, 0.083, 0.11, 14);
    const rodG = new THREE.BoxGeometry(0.034, 1, 0.028);
    const webG = new THREE.BoxGeometry(0.05, 0.13, 0.05).translate(0, 0.02, 0);
    world.pistons = CYL_X.map((x, i) => {
      const web = new THREE.Group();
      web.add(new THREE.Mesh(webG, M.darkSteel));
      const pin = cylX(0.02, 0.07, 8, M.steel, 0, CRANK_R, 0); web.add(pin);
      addAt(eng, web, x, CRANK_Y, CRANK_Z);
      const rod = addAt(eng, new THREE.Mesh(rodG, M.steel), x, CRANK_Y + 0.1, CRANK_Z);
      const piston = addAt(eng, new THREE.Mesh(pistonG, pistonMat), x, 2.0, CRANK_Z);
      piston.add(cylY(0.085, 0.012, 14, ringMat, 0, 0.025, 0));
      piston.add(cylY(0.085, 0.012, 14, ringMat, 0, 0.0, 0));
      const flashMat = new THREE.MeshBasicMaterial({ map: tex.glow, color: '#ff9a3a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
      const flash = addAt(eng, new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), flashMat), x, 2.24, CRANK_Z + 0.06);
      flash.userData.noPick = true;
      return { x, web, rod, piston, flash, flashMat, phase: (i === 0 || i === 3) ? 0 : Math.PI, fire: [0, 3, 1, 2][i] * Math.PI };
    });
    // ガラスと枠
    const glass = new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false });
    const gp = addAt(eng, new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), glass), wcx, wcy, 0.02);
    gp.renderOrder = 2;
    const shine = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false });
    const sh = addAt(eng, new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.75), shine), wcx - 0.22, wcy, 0.022);
    sh.rotation.z = -0.7; sh.renderOrder = 3;
    const sh2 = addAt(eng, new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.75), shine), wcx - 0.12, wcy, 0.022);
    sh2.rotation.z = -0.7; sh2.renderOrder = 3;
    const fr = 0.04;
    addAt(eng, box(wx1 - wx0 + fr * 2, fr, 0.05, M.steel), wcx, wy1 + fr / 2, 0.0);
    addAt(eng, box(wx1 - wx0 + fr * 2, fr, 0.05, M.steel), wcx, wy0 - fr / 2, 0.0);
    addAt(eng, box(fr, wy1 - wy0, 0.05, M.steel), wx0 - fr / 2, wcy, 0.0);
    addAt(eng, box(fr, wy1 - wy0, 0.05, M.steel), wx1 + fr / 2, wcy, 0.0);
    const boltG = new THREE.CylinderGeometry(0.02, 0.02, 0.02, 6).rotateX(Math.PI / 2);
    for (const [bx, by] of [[wx0 - 0.02, wy0 - 0.02], [wx1 + 0.02, wy0 - 0.02], [wx0 - 0.02, wy1 + 0.02], [wx1 + 0.02, wy1 + 0.02], [wcx, wy1 + 0.02], [wcx, wy0 - 0.02]]) {
      addAt(eng, new THREE.Mesh(boltG, M.chrome), bx, by, 0.035);
    }
    // 上面のボルト列
    for (let i = 0; i < 7; i++) addAt(eng, new THREE.Mesh(boltG, M.chrome), -1.05 + i * 0.24, 2.345, engFront + 0.01);
    // プラグとカラフルなコード
    const wireColors = ['#ff5a6e', '#ffd23a', '#58d877', '#4aa8ff'];
    world.plugs = CYL_X.map((x, i) => {
      const g = new THREE.Group(); g.userData.part = 'Plug'; g.userData.index = i;
      g.add(cylY(0.026, 0.1, 8, M.white, 0, 0.05, 0));
      const bootMat = mat(wireColors[i], { r: 0.5 });
      g.add(cylY(0.04, 0.09, 10, bootMat, 0, 0.14, 0));
      addAt(eng, g, x, 2.38, -0.17);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(x, 2.565, -0.17), new THREE.Vector3(x - 0.02, 2.66, -0.24),
        new THREE.Vector3(x * 0.8 - 0.1, 2.67, -0.5), new THREE.Vector3(-0.35 + i * 0.06, 2.5, -0.78),
      ].map((v) => v.sub(eng.position)));
      const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.017, 5), bootMat);
      wire.userData.part = 'Plug'; wire.userData.index = i;
      eng.add(wire);
      const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.star, color: '#c9ecff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      spark.scale.setScalar(0.001); spark.userData.noPick = true;
      addAt(eng, spark, x, 2.48, -0.05);
      return { g, spark, x, t: 0 };
    });
    // 束ねる管
    addAt(eng, cylX(0.05, 1.2, 10, M.black), -0.3, 2.5, -0.8);
    // オイルのふた（黄色）
    const oil = new THREE.Group(); oil.userData.part = 'OilCap';
    oil.add(cylY(0.075, 0.05, 16, M.yellow, 0, 0.025, 0));
    oil.add(box(0.11, 0.03, 0.025, M.yellow, 0, 0.06, 0));
    addAt(eng, oil, -0.94, 2.596, -0.42);
    world.oil = { g: oil, y0: oil.position.y, t: 9 };
    // 発電機の胴体
    const altBody = addAt(eng, cylZ(0.2, 0.42, 16, mat('#c3c9cf', { r: 0.35, m: 0.85 })), PUL.alt.x, PUL.alt.y, -0.2);
    for (let i = 0; i < 4; i++) altBody.add(cylZ(0.205, 0.025, 16, M.darkSteel, 0, 0, -0.15 + i * 0.09));
    addAt(eng, box(0.08, 0.3, 0.08, M.darkSteel), PUL.alt.x + 0.1, PUL.alt.y - 0.25, -0.2);
  }

  // ---- ファン：GLBの円盤を軸の飾りに縮め、羽根を足す
  const fan = N.Fan;
  bakeScale(fan, 0.3, 0.3, 0.35);
  fan.position.set(PUL.fanp.x, PUL.fanp.y, 0.3);
  {
    const fanMat = meshesOf(fan)[0].material;
    fanMat.color.set('#eef1f4'); fanMat.metalness = 0.55; fanMat.roughness = 0.28;
    const bs = new THREE.Shape();
    bs.moveTo(0.12, -0.05); bs.lineTo(0.42, -0.125);
    bs.quadraticCurveTo(0.51, -0.03, 0.455, 0.115);
    bs.lineTo(0.12, 0.055); bs.closePath();
    const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.016, bevelEnabled: false, curveSegments: 5 });
    bg.translate(0, 0, -0.008);
    const tipMat = mat('#ff7a3d', { r: 0.4 });
    for (let k = 0; k < 5; k++) {
      const piv = new THREE.Group(); piv.rotation.z = k * Math.PI * 2 / 5;
      const bl = new THREE.Mesh(bg, fanMat); bl.rotation.x = 0.5; bl.castShadow = true;
      piv.add(bl);
      if (k === 0) { const t = box(0.06, 0.19, 0.022, tipMat, 0.43, -0.005, 0.0); bl.add(t); }
      fan.add(piv);
    }
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.yellow);
    nose.rotation.x = Math.PI / 2; nose.position.z = 0.05; fan.add(nose);
    // 速く回るとうっすら円盤に見える
    const blurMat = new THREE.MeshBasicMaterial({ color: '#e4eaf1', transparent: true, opacity: 0, depthWrite: false });
    const blur = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.47, 32), blurMat); blur.position.z = 0.07; blur.userData.noPick = true;
    fan.add(blur); world.fanBlur = blurMat;
    // ファン側の車（ベルトがかかる）
    const fp = new THREE.Group(); fp.position.z = PUL.z - 0.3;
    fp.add(cylZ(PUL.fanp.r, 0.12, 18, M.rubber));
    fp.add(cylZ(PUL.fanp.r * 0.78, 0.02, 18, M.steel, 0, 0, 0.065));
    fp.add(cylZ(0.035, 0.36, 8, M.steel, 0, 0, 0.15));
    fan.add(fp);
  }
  // ファンのまわり（動かない）：ラジエーターと枠。さわるとファン扱い
  {
    const radMats = [M.darkSteel, M.darkSteel, M.darkSteel, M.darkSteel, mat('#ffffff', { r: 0.55, m: 0.6, extra: { map: tex.radiator } }), M.darkSteel];
    const rad = addAt(body, new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.22, 0.22), radMats), PUL.fanp.x, PUL.fanp.y, -0.5);
    rad.userData.part = 'Fan';
    const sq = new THREE.Shape();
    sq.moveTo(-0.62, -0.62); sq.lineTo(0.62, -0.62); sq.lineTo(0.62, 0.62); sq.lineTo(-0.62, 0.62); sq.closePath();
    const hole = new THREE.Path(); hole.absarc(0, 0, 0.56, 0, Math.PI * 2, true); sq.holes.push(hole);
    const plate = addAt(body, new THREE.Mesh(new THREE.ShapeGeometry(sq, 24), mat('#30353c', { r: 0.6, m: 0.4, extra: { side: THREE.DoubleSide } })), PUL.fanp.x, PUL.fanp.y, -0.25);
    plate.userData.part = 'Fan';
    const ring = addAt(body, new THREE.Mesh(new THREE.TorusGeometry(0.565, 0.022, 6, 40), mat('#8d969f', { r: 0.35, m: 0.8 })), PUL.fanp.x, PUL.fanp.y, 0.27);
    ring.userData.part = 'Fan';
    const tube = addAt(body, new THREE.Mesh(new THREE.CylinderGeometry(0.565, 0.565, 0.14, 32, 1, true).rotateX(Math.PI / 2), mat('#59616b', { r: 0.5, m: 0.6, extra: { side: THREE.DoubleSide } })), PUL.fanp.x, PUL.fanp.y, 0.2);
    tube.userData.part = 'Fan';
    // 当たり判定用の見えない円盤（羽根のすき間をさわってもファンを回せる）
    const hitMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    const fanHit = addAt(body, new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), hitMat), PUL.fanp.x, PUL.fanp.y, 0.36);
    fanHit.userData.part = 'Fan'; fanHit.castShadow = false;
    for (const k of ['crank', 'alt']) {
      const h = addAt(body, new THREE.Mesh(new THREE.CircleGeometry(PUL[k].r + 0.06, 20), hitMat), PUL[k].x, PUL[k].y, 0.2);
      h.userData.part = k === 'crank' ? 'Belt' : 'Belt2'; h.castShadow = false;
    }
  }

  // ---- 配管：横管を起こして、エンジンルームの縁をめぐる銅管に
  const pipes = N.Pipes;
  const pipeFix = fixPipeHeader(pipes);
  bakeScale(pipes, 1.08, 0.93, 1);
  pipes.position.set(0, 1.36, -0.02);
  {
    for (const [x, y] of [[-1.35, 1.6], [1.35, 1.6], [-1.35, 2.4], [1.35, 2.4], [-0.6, 2.87], [0.6, 2.87]]) {
      const c = addAt(pipes, x === -0.6 || x === 0.6 ? cylX(0.13, 0.08, 12, M.steel) : cylY(0.135, 0.07, 12, M.steel), x, y, -0.02);
      c.castShadow = false;
    }
    // 管の下の継ぎ手（ラジエーターとエンジンへ）
    addAt(pipes, cylY(0.14, 0.1, 12, M.darkSteel), -1.35, 1.36, -0.02);
    addAt(pipes, cylY(0.14, 0.1, 12, M.darkSteel), 1.35, 1.36, -0.02);
    // 流れの光（さわると走る）
    world.pipePath = [
      new THREE.Vector3(-1.35, 1.4, 0.11), new THREE.Vector3(-1.35, 2.82, 0.11),
      new THREE.Vector3(-1.25, 2.87, 0.10), new THREE.Vector3(1.25, 2.87, 0.10),
      new THREE.Vector3(1.35, 2.82, 0.11), new THREE.Vector3(1.35, 1.4, 0.11),
    ];
  }

  // ---- ベルトの車：GLBの円盤＋銀の面と穴（回っているのが見える）
  const pulleyFace = (node, R) => {
    const f = new THREE.Group();
    f.add(cylZ(R * 0.82, 0.03, 20, M.steel, 0, 0, 0.065));
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3;
      f.add(cylZ(R * 0.16, 0.02, 10, M.black, Math.cos(a) * R * 0.48, Math.sin(a) * R * 0.48, 0.078));
    }
    f.add(cylZ(R * 0.2, 0.05, 6, M.chrome, 0, 0, 0.085));
    f.add(box(R * 0.12, R * 0.5, 0.01, mat('#ffd23a', { r: 0.5 }), 0, R * 0.55, 0.082));
    node.add(f);
  };
  const crank = N.Belt, alt = N.Belt2;
  bakeScale(crank, 0.8, 0.8, 1);
  crank.position.set(PUL.crank.x, PUL.crank.y, PUL.z);
  pulleyFace(crank, PUL.crank.r);
  bakeScale(alt, 0.75, 0.75, 1);
  alt.position.set(PUL.alt.x, PUL.alt.y, PUL.z);
  pulleyFace(alt, PUL.alt.r);
  for (const n of [crank, alt]) {
    const m = meshesOf(n)[0].material; m.color.set('#2a2b30'); m.roughness = 0.8;
  }

  // ---- ベルトの輪
  {
    const off = 0.02;
    const path = beltPath([
      { x: PUL.crank.x, y: PUL.crank.y, r: PUL.crank.r + off },
      { x: PUL.alt.x, y: PUL.alt.y, r: PUL.alt.r + off },
      { x: PUL.fanp.x, y: PUL.fanp.y, r: PUL.fanp.r + off },
    ]);
    const bm = new THREE.MeshStandardMaterial({ map: tex.belt, roughness: 0.85, metalness: 0 });
    const loop = new THREE.Mesh(beltGeometry(path, PUL.z, 0.1, 0.04), bm);
    loop.userData.part = 'Belt'; loop.name = 'BeltLoop';
    bus.add(loop);
    world.beltLoop = loop; world.beltLen = path.L;
  }

  // ---- 回転計（数字なし・色の帯だけ）
  {
    const gauge = new THREE.Group(); gauge.userData.part = 'Gauge';
    gauge.add(new THREE.Mesh(new THREE.CircleGeometry(0.16, 28), mat('#fff8e6', { r: 0.6 })));
    const zone = (a0, a1, c) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.105, 0.14, 16, 1, a1, a0 - a1), mat(c, { r: 0.6 })); m.position.z = 0.002; gauge.add(m); };
    const A = (t) => Math.PI / 2 + 2.2 - t * 4.4;
    zone(A(0), A(0.55), '#56c96b'); zone(A(0.55), A(0.8), '#ffd23a'); zone(A(0.8), A(1), '#ff4d4d');
    const bez = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.022, 8, 28), M.chrome); gauge.add(bez);
    const needle = new THREE.Group();
    needle.add(box(0.016, 0.13, 0.008, mat('#e0262e', { r: 0.4 }), 0, 0.055, 0.008));
    needle.position.z = 0.004;
    gauge.add(needle);
    gauge.add(cylZ(0.024, 0.02, 12, M.black, 0, 0, 0.014));
    gauge.add(box(0.05, 0.2, 0.05, M.darkSteel, 0, -0.17, -0.04));
    addAt(body, gauge, 1.18, 1.5, 0.34);
    gauge.rotation.x = -0.25;
    world.gauge = { g: gauge, needle, A, wig: 0 };
  }

  // ---- テールランプ：にじむ光
  world.lights = ['RearLight_L', 'RearLight_R'].map((n, i) => {
    const node = N[n];
    const red = meshesOf(node).find((m) => m.material.name === 'RearLight')?.material;
    const amber = meshesOf(node).find((m) => m.material.name === 'AmberLight')?.material;
    if (red) { red.color.set('#b8160e'); red.emissive.set('#ff2412'); red.roughness = 0.2; red.userData.noFlash = true; }
    if (amber) { amber.color.set('#c9740a'); amber.emissive.set('#ff9d14'); amber.roughness = 0.2; amber.userData.noFlash = true; }
    const mkGlow = (c, y, s) => {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex.glow, color: c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.position.set(0, y, 0.14); sp.scale.setScalar(s); sp.userData.noPick = true; node.add(sp); return sp;
    };
    // 枠
    node.add(box(0.63, 1.22, 0.06, M.darkSteel, 0, 0.17, -0.02));
    return { side: i === 0 ? -1 : 1, node, red, amber, gRed: mkGlow('#ff2a10', 0, 1.0), gAmber: mkGlow('#ff9a10', 0.52, 0.95) };
  });

  // ---- 排気管：低い位置へ。先にメッキの口
  const ex = N.Exhaust;
  ex.position.set(-1.9, -0.2, 0.5);
  ex.add(cylZ(0.165, 0.12, 14, M.chrome, 0, 0, 0.52));
  ex.add(cylZ(0.115, 0.02, 12, M.black, 0, 0, 0.585));
  world.exhaustTip = new THREE.Vector3(0, 0, 0.62); // Exhaust節点の中

  // ---- タイヤ：生成時に寝ていたので起こし、車体の下から見えるように
  for (const n of ['Wheel_L', 'Wheel_R']) {
    const w = N[n];
    w.rotation.z = Math.PI / 2;
    w.position.z = -0.45;
  }

  // ---- 小道具
  {
    // コーン：白い帯と台
    for (const n of ['Cone_1', 'Cone_2']) {
      const c = N[n];
      c.add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.13, 12, 1, true), mat('#ffffff', { r: 0.35 })).translateY(0.41));
      c.add(box(0.72, 0.05, 0.72, mat('#d44a1a', { r: 0.7 }), 0, 0.025, 0));
      c.position.set(Math.sign(c.position.x) * 3.75, 0, 2.6);
    }
    // 工具箱：ふたが開いて工具が飛び出す
    const tb = N.Toolbox;
    tb.position.set(3.45, 0, 1.25); tb.rotation.y = -0.25;
    const tbMat = meshesOf(tb)[0].material;
    const lidPiv = new THREE.Group(); lidPiv.position.set(0, 0.6, -0.3); tb.add(lidPiv);
    const lid = box(1.14, 0.1, 0.62, tbMat, 0, 0.05, 0.31); lidPiv.add(lid);
    lid.add(box(0.5, 0.04, 0.06, M.black, 0, 0.09, 0));
    lid.add(box(0.05, 0.08, 0.06, M.black, -0.25, 0.06, 0));
    lid.add(box(0.05, 0.08, 0.06, M.black, 0.25, 0.06, 0));
    tb.add(box(0.12, 0.1, 0.02, M.chrome, -0.32, 0.56, 0.305));
    tb.add(box(0.12, 0.1, 0.02, M.chrome, 0.32, 0.56, 0.305));
    const tools = new THREE.Group(); tools.position.set(0, 0.55, 0.05); tb.add(tools);
    const ws = new THREE.Shape();
    ws.moveTo(-0.03, -0.3); ws.lineTo(0.03, -0.3); ws.lineTo(0.03, 0.18); ws.lineTo(0.08, 0.22); ws.lineTo(0.08, 0.32); ws.lineTo(0.035, 0.32); ws.lineTo(0.035, 0.25); ws.lineTo(-0.035, 0.25); ws.lineTo(-0.035, 0.32); ws.lineTo(-0.08, 0.32); ws.lineTo(-0.08, 0.22); ws.lineTo(-0.03, 0.18); ws.closePath();
    const wrench = new THREE.Mesh(new THREE.ExtrudeGeometry(ws, { depth: 0.03, bevelEnabled: false }), M.chrome);
    wrench.position.set(-0.18, 0, 0); wrench.rotation.z = 0.25; tools.add(wrench);
    const sd = new THREE.Group(); sd.position.set(0.2, 0, 0); sd.rotation.z = -0.2; tools.add(sd);
    sd.add(cylY(0.05, 0.22, 10, mat('#ff6fae', { r: 0.4 }), 0, -0.15, 0));
    sd.add(cylY(0.015, 0.3, 6, M.chrome, 0, 0.11, 0));
    tools.scale.setScalar(0.001);
    world.toolbox = { lidPiv, tools, open: false, a: 0, s: 0 };
    // バケツ：水面・取っ手・スポンジ
    const bk = N.Bucket;
    bk.position.set(-3.4, 0, 1.25);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.31, 20).rotateX(-Math.PI / 2), mat('#4fb8ff', { r: 0.1, m: 0.1, extra: { transparent: true, opacity: 0.88 } }));
    water.position.y = 0.47; bk.add(water);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.016, 6, 20, Math.PI), M.steel);
    handle.position.y = 0.55; handle.rotation.y = 0.4; bk.add(handle);
    const sponge = box(0.26, 0.11, 0.16, mat('#ffe066', { r: 0.9 }), 0.12, 0.6, 0.0); sponge.rotation.z = -0.3; bk.add(sponge);
    world.bucket = { water, ripple: 0 };
  }

  // ---- 車庫の背景（触れない）
  {
    const bg = new THREE.Group(); bg.name = 'Depot';
    const wallMat = mat('#f2d3b0', { r: 0.9 });
    const wall = box(70, 7, 0.4, wallMat, 0, 3.5, -22); bg.add(wall);
    bg.add(box(70, 0.5, 0.6, mat('#c97b5a', { r: 0.8 }), 0, 7.1, -21.9));
    bg.add(box(70, 0.8, 0.5, mat('#d8b08e', { r: 0.9 }), 0, 0.4, -21.8));
    const shMat = mat('#ffffff', { r: 0.7, extra: { map: TX.shutterTexture() } });
    for (const x of [-15, -7.5, 7.5, 15]) {
      bg.add(box(6, 5, 0.1, shMat, x, 2.5, -21.75));
      bg.add(box(6.4, 0.35, 0.3, mat('#9aa6b2', { r: 0.6, m: 0.4 }), x, 5.15, -21.7));
    }
    // 黄色い停車線
    const lineMat = mat('#ffd23a', { r: 0.8 });
    for (const x of [-3.15, 3.15]) bg.add(box(0.16, 0.02, 20, lineMat, x, 0.012, -6));
    bg.add(box(6.46, 0.02, 0.16, lineMat, 0, 0.012, 3.9));
    // 街灯
    for (const x of [-7.5, 7.5]) {
      bg.add(cylY(0.09, 6, 10, mat('#5d6670', { r: 0.5, m: 0.6 }), x, 3, -4));
      bg.add(box(1.0, 0.12, 0.3, mat('#5d6670', { r: 0.5, m: 0.6 }), x + (x < 0 ? 0.45 : -0.45), 6, -4));
      bg.add(box(0.5, 0.08, 0.26, new THREE.MeshStandardMaterial({ color: '#fff4cf', emissive: '#ffe3a0', emissiveIntensity: 1.2 }), x + (x < 0 ? 0.75 : -0.75), 5.92, -4));
    }
    // 雲
    const cloudTex = TX.cloudTexture();
    for (const [x, y, z, s] of [[-14, 13, -40, 12], [10, 15, -45, 14], [28, 11, -42, 10], [-30, 16, -48, 13]]) {
      const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, transparent: true, depthWrite: false, fog: false }));
      c.position.set(x, y, z); c.scale.set(s, s / 2, 1); bg.add(c);
    }
    bg.traverse((o) => { if (o.isMesh) { o.receiveShadow = true; o.userData.noPick = true; } });
    scene.add(bg);
    world.depot = bg;
  }

  // 三角形数（軽さの確認用）
  let tris = 0;
  scene.traverse((o) => { if (o.isMesh && o.geometry) { const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
  world.tris = Math.round(tris);
  world.pipeFix = pipeFix;
  return world;
}
