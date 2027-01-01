// cake.js — 切れ目のない一台に見えて、中は塊の集まり。塊が抜けると支えが変わり、傾き、倒れる
import * as THREE from '../vendor/three.module.min.js';
import { T, merge, xform, rng } from './craft.js';
import { lathe, TABLE, PLATE, makeStand, M as RM } from './room.js';

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _v2 = new THREE.Vector3(), _s = new THREE.Vector3();
const _ray = new THREE.Ray(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _hit = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

// ---- 段階の定義 ----
// rings: [内半径比, 外半径比, 分割数]
const R3 = (a, b, c) => [[0, a[0], a[1]], [a[0], b[0], b[1]], [b[0], 1, c]];
export const STAGES = [
  {
    key: 'round', z: -0.12, x: 0.02, stand: { kind: 'pedestal', r: 0.27 },
    blocks: [{
      R: 0.24, H: 0.18, L: 2, rings: R3([0.4, 6], [0.72, 10], 14), frost: 'cream', crumb: 'vanilla', rosette: true,
      fruit: { rim: ['straw'], mid: ['blue', 'rasp', 'blue', 'grape', 'blue'], core: ['kiwi', 'rasp', 'mikan'] }
    }]
  },
  {
    key: 'tiers', z: -0.45, x: 0.0, stand: { kind: 'pedestal', r: 0.31 },
    blocks: [
      { R: 0.28, H: 0.17, L: 2, rings: R3([0.38, 6], [0.7, 10], 16), frost: 'pink', crumb: 'berry', rosette: true, fruit: { rim: ['straw', 'rasp'] } },
      { parent: 0, R: 0.2, H: 0.15, L: 2, rings: [[0, 0.45, 6], [0.45, 1, 12]], frost: 'cream', crumb: 'vanilla', rosette: true, fruit: { rim: ['blue', 'cherry', 'blue', 'grape'] } },
      { parent: 1, R: 0.13, H: 0.14, L: 2, rings: [[0, 0.5, 5], [0.5, 1, 9]], frost: 'pink', crumb: 'berry', rosette: true, fruit: { rim: ['straw', 'mikan', 'straw'], core: ['cherry'] } }
    ]
  },
  {
    key: 'castle', z: -0.78, x: 0.0, stand: { kind: 'pedestal', r: 0.37 },
    blocks: [
      { R: 0.34, H: 0.2, L: 2, rings: R3([0.4, 6], [0.7, 12], 18), frost: 'lavender', crumb: 'vanilla', rosette: true, fruit: { rim: ['straw', 'blue', 'rasp'] } },
      { parent: 0, R: 0.165, H: 0.3, L: 3, rings: [[0, 0.5, 5], [0.5, 1, 10]], frost: 'cream', crumb: 'berry', merlons: true, fruit: { rim: ['rasp', 'grape'] }, cap: { h: 0.2, r: 0.13, tip: 'big' } },
      ...[0, 1, 2, 3].map(k => ({ parent: 0, at: [0.252, Math.PI / 4 + k * Math.PI / 2], R: 0.072, H: 0.31, L: 4, rings: [[0, 1, 6]], frost: 'pink', crumb: 'berry', windows: true, cap: { h: 0.15, r: 0.085, tip: 'cherry' }, fruit: {} }))
    ]
  },
  {
    key: 'giant', z: -1.7, x: 0.0, stand: { kind: 'board', r: 0.42 },
    blocks: (() => {
      const radii = [0.38, 0.345, 0.31, 0.28, 0.25, 0.22, 0.19, 0.16];
      const hs = [0.25, 0.245, 0.235, 0.225, 0.22, 0.21, 0.2, 0.19];
      const fr = ['cream', 'choco', 'pink', 'mint', 'lemon', 'choco', 'cream', 'pink'];
      const cr = ['vanilla', 'choco', 'berry', 'matcha', 'vanilla', 'choco', 'berry', 'vanilla'];
      const rimF = [['straw', 'blue'], ['rasp', 'grape'], ['straw', 'cherry'], ['kiwi', 'blue'], ['mikan', 'rasp'], ['straw', 'blue'], ['cherry', 'grape'], ['straw', 'rasp']];
      return radii.map((R, i) => ({ parent: i ? i - 1 : undefined, R, H: hs[i], L: 2, rings: [[0, 0.5, 6], [0.5, 1, 12]], frost: fr[i], crumb: cr[i], rosette: true, fruit: { rim: rimF[i], every: 2, ...(i === 7 ? { core: ['big'] } : {}) } }));
    })()
  }
];

const FROST = {
  cream: { color: 0xfcf4e8, rough: 0.46, coat: 0.12 },
  pink: { color: 0xf7c2cc, rough: 0.44, coat: 0.15 },
  choco: { color: 0x5e321f, rough: 0.24, coat: 0.7 },
  mint: { color: 0xcfe9d4, rough: 0.45, coat: 0.12 },
  lemon: { color: 0xf8e7a0, rough: 0.44, coat: 0.15 },
  lavender: { color: 0xe0d2f2, rough: 0.45, coat: 0.12 },
};
const matCache = {};
function frostMat(k) {
  if (matCache['f' + k]) return matCache['f' + k];
  const d = FROST[k];
  const m = new THREE.MeshPhysicalMaterial({ color: d.color, roughness: d.rough, clearcoat: d.coat, clearcoatRoughness: 0.35, normalMap: T.frostN, normalScale: new THREE.Vector2(0.35, 0.35), sheen: 0.35, sheenColor: 0xffffff, sheenRoughness: 0.7, emissive: new THREE.Color(d.color).multiplyScalar(0.035) });
  return (matCache['f' + k] = m);
}
function arcMat(k) {
  if (matCache['a' + k]) return matCache['a' + k];
  const map = { vanilla: T.arcVanilla, choco: T.arcChoco, berry: T.arcBerry, matcha: T.arcMatcha }[k];
  return (matCache['a' + k] = new THREE.MeshStandardMaterial({ map, normalMap: T.crumbN, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.88, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
}
function crumbMat(k) {
  if (matCache['c' + k]) return matCache['c' + k];
  const map = { vanilla: T.crumbVanilla, choco: T.crumbChoco, berry: T.crumbBerry, matcha: T.crumbMatcha }[k];
  return (matCache['c' + k] = new THREE.MeshStandardMaterial({ map, normalMap: T.crumbN, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.88, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
}
function capMat() {
  if (matCache.cap) return matCache.cap;
  return (matCache.cap = new THREE.MeshStandardMaterial({ map: T.crumbCap, normalMap: T.crumbN, normalScale: new THREE.Vector2(0.3, 0.3), roughness: 0.7, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }));
}
function waffleMat() {
  if (matCache.w) return matCache.w;
  return (matCache.w = new THREE.MeshStandardMaterial({ map: T.waffle, roughness: 0.62 }));
}
function chocoDark() {
  if (matCache.cd) return matCache.cd;
  return (matCache.cd = new THREE.MeshPhysicalMaterial({ color: 0x3a2014, roughness: 0.22, clearcoat: 0.8 }));
}

// ---- 塊の形：断面の輪郭を扇形に掃引する ----
// 面の種類 0=クリーム, 1=断面(切り口), 2=断面(水平), 3=断面(弧)
function pieceGeometry(r0, r1, half, y0, y1, R, H, topFrost, outerFrost) {
  const segs = Math.max(2, Math.ceil((half * 2 * Math.max(r1, 0.05)) / 0.018));
  const e = topFrost && outerFrost ? Math.min(0.016, (y1 - y0) * 0.3, (r1 - r0) * 0.35) : 0;
  // 輪郭（r, y）反時計回り：下→外→上→内
  const prof = [];
  prof.push({ r: r0, y: y0 }, { r: r1, y: y0 });
  if (e > 0) {
    prof.push({ r: r1, y: y1 - e, n: [1, 0] });
    for (let i = 1; i < 6; i++) { const t = (i / 6) * Math.PI / 2; prof.push({ r: r1 - e + Math.cos(t) * e, y: y1 - e + Math.sin(t) * e, n: [Math.cos(t), Math.sin(t)] }); }
    prof.push({ r: r1 - e, y: y1, n: [0, 1] });
  } else prof.push({ r: r1, y: y1 });
  prof.push({ r: r0, y: y1 });
  const P = [[], [], [], []], N = [[], [], [], []], U = [[], [], [], []];
  function push(gi, p, n, uv) { P[gi].push(p[0], p[1], p[2]); N[gi].push(n[0], n[1], n[2]); U[gi].push(uv[0], uv[1]); }
  function tri(gi, a, b, c) {
    // a,b,c = {p, n, uv}; 法線に合わせて巻き方向をそろえる
    const ab = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], ac = [c.p[0] - a.p[0], c.p[1] - a.p[1], c.p[2] - a.p[2]];
    const cr = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    const nn = [a.n[0] + b.n[0] + c.n[0], a.n[1] + b.n[1] + c.n[1], a.n[2] + b.n[2] + c.n[2]];
    if (cr[0] * nn[0] + cr[1] * nn[1] + cr[2] * nn[2] < 0) { const t = b; b = c; c = t; }
    push(gi, a.p, a.n, a.uv); push(gi, b.p, b.n, b.uv); push(gi, c.p, c.n, c.uv);
  }
  const angles = [];
  for (let i = 0; i <= segs; i++) angles.push(-half + (2 * half * i) / segs);
  // 掃引面
  for (let k = 0; k < prof.length; k++) {
    const A = prof[k], B = prof[(k + 1) % prof.length];
    if (A.r < 1e-6 && B.r < 1e-6) continue;
    const dr = B.r - A.r, dy = B.y - A.y;
    const len = Math.hypot(dr, dy);
    const en = [dy / len, -dr / len];
    const nA = A.n && B.n ? A.n : en, nB = A.n && B.n ? B.n : en;
    const horizontal = Math.abs(dy) < 1e-6;
    let gi;
    if (horizontal) gi = (A.y >= y1 - 1e-6 && topFrost) ? 0 : 2;
    else if (A.n && B.n) gi = 0;
    else gi = (Math.min(A.r, B.r) >= r1 - 1e-6 && outerFrost) ? 0 : 3;
    // 隣の塊と模様がつながるよう、1片あたり整数周期で巻く
    const kArc = Math.max(1, Math.round(2 * half * Math.max(r1, 0.03) * 5));
    const uvOf = (r, y, a) => {
      const u = (a + half) / (2 * half) * kArc;
      if (gi === 2) return [u * 0.5, r * 3.2];
      if (gi === 0) return horizontal ? [u, r * 6] : [u, y * 5];
      if (gi === 3) return [u * 0.5, Math.min(0.999, y / H)];
      return [Math.min(0.999, r / R), Math.min(0.999, y / H)];
    };
    for (let i = 0; i < segs; i++) {
      const a0 = angles[i], a1 = angles[i + 1];
      const v = (p, a, n) => ({ p: [p.r * Math.cos(a), p.y, p.r * Math.sin(a)], n: [n[0] * Math.cos(a), n[1], n[0] * Math.sin(a)], uv: uvOf(p.r, p.y, a) });
      const q00 = v(A, a0, nA), q01 = v(A, a1, nA), q10 = v(B, a0, nB), q11 = v(B, a1, nB);
      if (A.r < 1e-6) { tri(gi, q00, q10, q11); continue; }
      if (B.r < 1e-6) { tri(gi, q00, q10, q01); continue; }
      tri(gi, q00, q10, q11); tri(gi, q00, q11, q01);
    }
  }
  // 切り口（左右の面）
  for (const a of [-half, half]) {
    const tn = a > 0 ? [-Math.sin(a), 0, Math.cos(a)] : [Math.sin(a), 0, -Math.cos(a)];
    const vs = prof.map(p => ({ p: [p.r * Math.cos(a), p.y, p.r * Math.sin(a)], n: tn, uv: [Math.min(0.999, p.r / R), Math.min(0.999, p.y / H)] }));
    for (let i = 1; i < vs.length - 1; i++) tri(1, vs[0], vs[i], vs[i + 1]);
  }
  const geo = new THREE.BufferGeometry();
  const pos = [], nor = [], uv = [];
  let start = 0;
  for (let gi = 0; gi < 4; gi++) {
    pos.push(...P[gi]); nor.push(...N[gi]); uv.push(...U[gi]);
    const cnt = P[gi].length / 3;
    geo.addGroup(start, cnt, gi);
    start += cnt;
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.computeBoundingBox(); geo.computeBoundingSphere();
  return geo;
}

// 絞り出しのクリーム（星口金のひねり）
let rosetteGeo = null;
function getRosette() {
  if (rosetteGeo) return rosetteGeo;
  const NU = 40, NV = 14;
  const pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) {
    const t = j / NV;
    for (let i = 0; i <= NU; i++) {
      const a = (i / NU) * Math.PI * 2;
      const base = 0.018 * Math.pow(1 - t, 0.75) * (t < 0.12 ? 0.75 + t * 2 : 1);
      const rr = base * (1 + 0.2 * Math.cos(8 * a + t * 7));
      pos.push(Math.cos(a) * rr, t * 0.03, Math.sin(a) * rr);
      uv.push(i / NU, t);
      nor.push(0, 1, 0);
    }
  }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = j * (NU + 1) + i, b = a + NU + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return (rosetteGeo = g);
}

function convexHull(pts) {
  if (pts.length < 3) return pts.slice();
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], hi = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
  hi.pop(); lo.pop();
  return lo.concat(hi);
}

// ---- テーブルの高さ場（皿の山、崩れた塊、床）----
export class Heights {
  constructor() {
    this.cs = 0.03;
    this.nx = Math.ceil((TABLE.x1 - TABLE.x0) / this.cs);
    this.nz = Math.ceil((TABLE.z1 - TABLE.z0) / this.cs);
    this.h = new Float32Array(this.nx * this.nz);
    this.reset();
  }
  base(x, z) {
    const d = Math.hypot(x - PLATE.x, z - PLATE.z);
    if (d < PLATE.well) return PLATE.y;
    if (d < PLATE.r) return PLATE.y + (d - PLATE.well) / (PLATE.r - PLATE.well) * 0.012;
    return TABLE.y + 0.0015;
  }
  reset() {
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
      const x = TABLE.x0 + (i + 0.5) * this.cs, z = TABLE.z0 + (j + 0.5) * this.cs;
      this.h[j * this.nx + i] = this.base(x, z);
    }
  }
  resetPlate() {
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
      const x = TABLE.x0 + (i + 0.5) * this.cs, z = TABLE.z0 + (j + 0.5) * this.cs;
      if (Math.hypot(x - PLATE.x, z - PLATE.z) < PLATE.r + 0.03) this.h[j * this.nx + i] = this.base(x, z);
    }
  }
  cellsNear(x, z, rad, fn) {
    const i0 = Math.max(0, Math.floor((x - rad - TABLE.x0) / this.cs)), i1 = Math.min(this.nx - 1, Math.floor((x + rad - TABLE.x0) / this.cs));
    const j0 = Math.max(0, Math.floor((z - rad - TABLE.z0) / this.cs)), j1 = Math.min(this.nz - 1, Math.floor((z + rad - TABLE.z0) / this.cs));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const cx = TABLE.x0 + (i + 0.5) * this.cs, cz = TABLE.z0 + (j + 0.5) * this.cs;
      if ((cx - x) ** 2 + (cz - z) ** 2 <= rad * rad + this.cs * this.cs * 0.5) fn(j * this.nx + i);
    }
  }
  restY(x, z, rad) {
    let y = this.base(x, z);
    this.cellsNear(x, z, rad, k => { if (this.h[k] > y) y = this.h[k]; });
    return y;
  }
  raise(x, z, rad, top) {
    this.cellsNear(x, z, rad, k => { if (this.h[k] < top) this.h[k] = top; });
  }
  lower(x, z, rad, amount) {
    this.cellsNear(x, z, rad, k => {
      const cx = TABLE.x0 + ((k % this.nx) + 0.5) * this.cs, cz = TABLE.z0 + (Math.floor(k / this.nx) + 0.5) * this.cs;
      this.h[k] = Math.max(this.base(cx, cz), this.h[k] - amount);
    });
  }
  onTable(x, z) { return x > TABLE.x0 + 0.01 && x < TABLE.x1 - 0.01 && z > TABLE.z0 + 0.01 && z < TABLE.z1 - 0.01; }
  onPlate(x, z) { return Math.hypot(x - PLATE.x, z - PLATE.z) < PLATE.r - 0.01; }
}

// ---- 一台のケーキ ----
export class Cake {
  constructor(scene, stageIdx, fruits, seed = 1) {
    this.scene = scene;
    this.stageIdx = stageIdx;
    this.def = STAGES[stageIdx];
    this.fruits = fruits;
    this.r = rng(1000 + stageIdx * 77 + seed);
    this.root = new THREE.Group();
    scene.add(this.root);
    this.stand = makeStand(this.def.stand.r, this.def.stand.kind);
    this.root.add(this.stand);
    this.origin = new THREE.Vector3(this.def.x, TABLE.y, this.def.z);
    this.slide = 0; // 登場時の奥からの移動量
    this.standTop = this.stand.userData.top;
    this.blocks = [];
    this.pieces = [];
    this.meshes = [];
    this.decor = [];
    this.falling = [];
    this.dirty = true;
    this.events = [];
    this.build();
  }

  build() {
    const defs = this.def.blocks;
    for (let bi = 0; bi < defs.length; bi++) {
      const d = defs[bi];
      const parent = d.parent !== undefined ? this.blocks[d.parent] : null;
      const off = new THREE.Vector3(0, parent ? parent.H : this.standTop, 0);
      if (d.at) { off.x = Math.cos(d.at[1]) * d.at[0]; off.z = Math.sin(d.at[1]) * d.at[0]; }
      const b = {
        i: bi, def: d, parent, children: [], R: d.R, H: d.H, L: d.L, off, pieces: [], up: true,
        lean: 0, leanTarget: 0, leanDir: new THREE.Vector2(0, 1), pivot: new THREE.Vector2(), wm: new THREE.Matrix4(),
        mats: [frostMat(d.frost), crumbMat(d.crumb), capMat(), arcMat(d.crumb)], margin: 1, risk: 0, topple: null, fall: null,
        totalMass: 0
      };
      // 祖先までの静的な位置
      b.offTo = new Map();
      let acc = new THREE.Vector3(), cur = b;
      while (cur.parent) { acc = acc.clone().add(cur.off); b.offTo.set(cur.parent, acc.clone()); cur = cur.parent; }
      if (parent) parent.children.push(b);
      this.blocks.push(b);
      const lh = d.H / d.L;
      for (let l = 0; l < d.L; l++) {
        for (let ri = 0; ri < d.rings.length; ri++) {
          const [f0, f1, n] = d.rings[ri];
          const r0 = f0 * d.R, r1 = f1 * d.R, half = Math.PI / n;
          const topFrost = l === d.L - 1, outerFrost = ri === d.rings.length - 1;
          const geo = pieceGeometry(r0, r1, half, l * lh, (l + 1) * lh, d.R, d.H, topFrost, outerFrost);
          const gc = new THREE.Vector3().addVectors(geo.boundingBox.min, geo.boundingBox.max).multiplyScalar(0.5);
          geo.translate(-gc.x, -gc.y, -gc.z);
          const mesh = new THREE.InstancedMesh(geo, b.mats, n);
          mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
          mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
          this.scene.add(mesh);
          this.meshes.push(mesh);
          const phase = (ri % 2) * half * 0.5 + (bi * 0.37);
          for (let s = 0; s < n; s++) {
            const th = phase + s * (2 * Math.PI / n);
            const vol = (r1 * r1 - r0 * r0) * half * lh;
            const rot = new THREE.Matrix4().makeRotationY(-th);
            const p = {
              id: this.pieces.length, stage: this.stageIdx, block: b, ring: ri, layer: l, sector: s, th, half, r0, r1, y0: l * lh, y1: (l + 1) * lh,
              mesh, idx: s, local: rot.clone().multiply(new THREE.Matrix4().makeTranslation(gc.x, gc.y, gc.z)), wm: new THREE.Matrix4(), inv: new THREE.Matrix4(), invOk: false,
              gc: gc.clone(), c: gc.clone().applyMatrix4(rot), mass: vol, state: 'ATTACHED', attached: true,
              fruits: [], decor: [], nb: [], beneath: null, above: [], geo,
              pos: new THREE.Vector3(), quat: new THREE.Quaternion(), sc: new THREE.Vector3(1, 1, 1),
              p0: new THREE.Vector3(), p1: new THREE.Vector3(), q0: new THREE.Quaternion(), q1: new THREE.Quaternion(), s1: new THREE.Vector3(1, 1, 1), t: 0, dur: 0, arc: 0,
              foot: 0.5 * Math.max(r1 - r0, 2 * half * Math.max(gc.x, r1 * 0.5)), hgt: lh
            };
            b.pieces.push(p);
            this.pieces.push(p);
          }
        }
      }
      // 屋根（コーン）
      if (d.cap) {
        const cg = lathe([[0, 0], [d.cap.r, 0], [d.cap.r * 0.98, 0.008], [d.cap.r * 0.55, d.cap.h * 0.45], [d.cap.r * 0.2, d.cap.h * 0.85], [0, d.cap.h]], 32);
        const cgn = cg.toNonIndexed(); cgn.computeBoundingBox();
        const cgc = new THREE.Vector3().addVectors(cgn.boundingBox.min, cgn.boundingBox.max).multiplyScalar(0.5);
        cgn.translate(-cgc.x, -cgc.y, -cgc.z); cgn.computeBoundingSphere();
        const mesh = new THREE.InstancedMesh(cgn, waffleMat(), 1);
        mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
        this.scene.add(mesh); this.meshes.push(mesh);
        const p = {
          id: this.pieces.length, stage: this.stageIdx, block: b, ring: -1, layer: d.L, sector: 0, th: 0, half: Math.PI, r0: 0, r1: d.cap.r, y0: d.H, y1: d.H + d.cap.h,
          mesh, idx: 0, local: new THREE.Matrix4().makeTranslation(0, d.H + cgc.y, 0), wm: new THREE.Matrix4(), inv: new THREE.Matrix4(), invOk: false,
          gc: new THREE.Vector3(0, cgc.y, 0), c: new THREE.Vector3(0, d.H + cgc.y, 0), mass: Math.PI * d.cap.r * d.cap.r * d.cap.h / 3 * 0.5, state: 'ATTACHED', attached: true,
          fruits: [], decor: [], nb: [], beneath: null, above: [], geo: cgn, isCap: true,
          pos: new THREE.Vector3(), quat: new THREE.Quaternion(), sc: new THREE.Vector3(1, 1, 1),
          p0: new THREE.Vector3(), p1: new THREE.Vector3(), q0: new THREE.Quaternion(), q1: new THREE.Quaternion(), s1: new THREE.Vector3(1, 1, 1), t: 0, dur: 0, arc: 0,
          foot: d.cap.r * 0.8, hgt: d.cap.h * 0.6
        };
        b.pieces.push(p); this.pieces.push(p); b.cap = p;
      }
    }
    // 支えと隣接
    for (const b of this.blocks) {
      const byLR = {};
      for (const p of b.pieces) { if (p.isCap) continue; (byLR[p.layer + ':' + p.ring] = byLR[p.layer + ':' + p.ring] || []).push(p); }
      for (const p of b.pieces) {
        if (p.isCap) { p.capSupport = b.pieces.filter(q => !q.isCap && q.layer === b.L - 1); continue; }
        const same = byLR[p.layer + ':' + p.ring];
        const n = same.length;
        p.nb.push(same[(p.sector + 1) % n], same[(p.sector - 1 + n) % n]);
        for (const dr of [-1, 1]) {
          const other = byLR[p.layer + ':' + (p.ring + dr)];
          if (!other) continue;
          for (const q of other) {
            let da = Math.abs(((q.th - p.th + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
            if (da < q.half + p.half - 1e-4) p.nb.push(q);
          }
        }
        if (p.layer > 0) {
          p.beneath = byLR[(p.layer - 1) + ':' + p.ring][p.sector];
          p.beneath.above.push(p);
        } else if (b.parent) {
          const wx = p.c.x + b.off.x, wz = p.c.z + b.off.z;
          p.beneath = this.pieceAt(b.parent, b.parent.L - 1, wx, wz);
          if (p.beneath) p.beneath.above.push(p);
        }
      }
      b.totalMass = b.pieces.reduce((s, p) => s + p.mass, 0);
    }
    this.totalMass = this.pieces.reduce((s, p) => s + p.mass, 0);
    this.buildDecor();
    this.buildFruits();
    this.updateMatrices(0);
  }

  pieceAt(b, layer, x, z) {
    const rr = Math.hypot(x, z), a = Math.atan2(z, x);
    let best = null, bd = 1e9;
    for (const q of b.pieces) {
      if (q.isCap || q.layer !== layer) continue;
      if (rr < q.r0 - 1e-6 || rr > q.r1 + 1e-6) continue;
      const da = Math.abs(((a - q.th + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (da < bd) { bd = da; best = q; }
    }
    return best;
  }

  buildDecor() {
    const rg = getRosette();
    const merlonGeo = new THREE.BoxGeometry(0.03, 0.036, 0.024);
    merlonGeo.translate(0, 0.018, 0);
    const winGeo = lathe([[0, 0], [0.013, 0], [0.013, 0.03], [0.009, 0.04], [0, 0.043]], 12);
    xform(winGeo, { s: [1, 1, 0.25] });
    for (const b of this.blocks) {
      const d = b.def;
      const outer = b.pieces.filter(p => !p.isCap && p.ring === d.rings.length - 1);
      if (d.rosette) {
        const tops = outer.filter(p => p.layer === d.L - 1);
        const mesh = new THREE.InstancedMesh(rg, b.mats[0], tops.length);
        mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
        this.scene.add(mesh); this.meshes.push(mesh);
        tops.forEach((p, i) => {
          const rr = d.R * 0.9 - 0.004;
          const loc = new THREE.Matrix4().compose(new THREE.Vector3(rr, p.y1 - 0.002, 0), new THREE.Quaternion().setFromAxisAngle(UP, this.r() * 6), new THREE.Vector3(1, 0.9 + this.r() * 0.25, 1).multiplyScalar(Math.min(1.15, d.R / 0.24)));
          p.decor.push({ mesh, idx: i, local: new THREE.Matrix4().makeTranslation(-p.gc.x, -p.gc.y, -p.gc.z).multiply(loc) });
        });
      }
      if (d.merlons) {
        const tops = outer.filter(p => p.layer === d.L - 1);
        const mesh = new THREE.InstancedMesh(merlonGeo, b.mats[0], tops.length);
        mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
        this.scene.add(mesh); this.meshes.push(mesh);
        tops.forEach((p, i) => {
          const loc = new THREE.Matrix4().compose(new THREE.Vector3(d.R - 0.016, p.y1, 0), new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 2), new THREE.Vector3(1, 1, 1));
          p.decor.push({ mesh, idx: i, local: new THREE.Matrix4().makeTranslation(-p.gc.x, -p.gc.y, -p.gc.z).multiply(loc) });
        });
      }
      if (d.windows) {
        const mids = outer.filter(p => p.layer === 1 || p.layer === 2).filter(p => p.sector % 2 === 0);
        const mesh = new THREE.InstancedMesh(winGeo, chocoDark(), mids.length);
        mesh.frustumCulled = false; this.scene.add(mesh); this.meshes.push(mesh);
        mids.forEach((p, i) => {
          const loc = new THREE.Matrix4().compose(new THREE.Vector3(d.R + 0.0015, p.y0 + 0.02, 0), new THREE.Quaternion().setFromAxisAngle(UP, Math.PI / 2), new THREE.Vector3(1, 1, 1));
          p.decor.push({ mesh, idx: i, local: new THREE.Matrix4().makeTranslation(-p.gc.x, -p.gc.y, -p.gc.z).multiply(loc) });
        });
      }
    }
    // 土台の裾のパールチョコ（縁取り）
    const root = this.blocks[0];
    const beads = root.pieces.filter(p => !p.isCap && p.layer === 0 && p.ring === root.def.rings.length - 1);
    const beadGeo = new THREE.SphereGeometry(0.0085, 12, 8);
    const beadMat = new THREE.MeshPhysicalMaterial({ color: 0xf3ece0, roughness: 0.2, clearcoat: 1, metalness: 0.15 });
    const perPiece = 3;
    const mesh = new THREE.InstancedMesh(beadGeo, beadMat, beads.length * perPiece);
    mesh.castShadow = true; mesh.frustumCulled = false; this.scene.add(mesh); this.meshes.push(mesh);
    beads.forEach((p, i) => {
      for (let k = 0; k < perPiece; k++) {
        const a = (k - (perPiece - 1) / 2) * (p.half * 2 / perPiece);
        const loc = new THREE.Matrix4().makeTranslation(Math.cos(a) * (root.R + 0.006), 0.0085, Math.sin(a) * (root.R + 0.006));
        p.decor.push({ mesh, idx: i * perPiece + k, local: new THREE.Matrix4().makeTranslation(-p.gc.x, -p.gc.y, -p.gc.z).multiply(loc) });
      }
    });
  }

  buildFruits() {
    for (const b of this.blocks) {
      const f = b.def.fruit || {};
      const d = b.def;
      const top = b.pieces.filter(p => !p.isCap && p.layer === d.L - 1);
      const nr = d.rings.length;
      const place = (list, ring, radiusFrac, every = 1) => {
        if (!list) return;
        const ps = top.filter(p => p.ring === ring);
        let k = 0;
        ps.forEach((p, i) => {
          if (i % every) return;
          const type = list[k++ % list.length];
          const r = d.R * radiusFrac;
          const lp = new THREE.Vector3(r, p.y1 - 0.001, (this.r() - 0.5) * 0.01);
          if (type === 'kiwi') lp.x = (p.r0 + p.r1) / 2;
          this.fruits.add(type, p, lp.sub(p.gc), this.r() * 6.283 + (type === 'kiwi' ? Math.PI / 2 : 0), (this.r() - 0.5) * 0.15);
        });
      };
      place(f.rim, nr - 1, nr === 1 ? 0.5 : 0.76, f.every || 1);
      if (nr >= 3) place(f.mid, nr - 2, (d.rings[nr - 2][0] + d.rings[nr - 2][1]) / 2);
      if (f.core) {
        const cores = top.filter(p => p.ring === 0);
        cores.forEach((p, i) => {
          const type = f.core[i % f.core.length];
          if (type === 'big' && i > 0) return;
          const lp = type === 'big' ? new THREE.Vector3(0, p.y1 - 0.001, 0) : new THREE.Vector3(p.r1 * 0.5, p.y1 - 0.001, 0);
          this.fruits.add(type, p, lp.sub(p.gc), this.r() * 6.283, 0);
        });
      }
      if (b.cap && d.cap.tip) {
        const lp = new THREE.Vector3(0, d.cap.h - 0.004 - b.cap.gc.y, 0);
        this.fruits.add(d.cap.tip, b.cap, lp, 0, 0).capTip = true;
      }
    }
  }

  // ---- 変換 ----
  blockWorld(b) {
    if (b.fall) return b.wm; // 倒れている最中は固有の行列
    const base = b.parent ? b.parent.wm : _m2.makeTranslation(this.origin.x, this.origin.y, this.origin.z + this.slide);
    _m.makeTranslation(b.off.x, b.off.y, b.off.z);
    const w = new THREE.Matrix4().multiplyMatrices(base, _m);
    if (b.lean > 1e-5) {
      const ax = new THREE.Vector3(b.leanDir.y, 0, -b.leanDir.x).normalize();
      const piv = new THREE.Vector3(b.pivot.x, 0, b.pivot.y);
      const L = new THREE.Matrix4().makeTranslation(piv.x, 0, piv.z).multiply(new THREE.Matrix4().makeRotationAxis(ax, b.lean)).multiply(new THREE.Matrix4().makeTranslation(-piv.x, 0, -piv.z));
      w.multiply(L);
    }
    b.wm.copy(w);
    return b.wm;
  }

  updateMatrices(dt) {
    this.stand.position.set(this.origin.x, this.origin.y, this.origin.z + this.slide);
    for (const b of this.blocks) this.blockWorld(b);
    for (const p of this.pieces) {
      if (p.state === 'ATTACHED') p.wm.multiplyMatrices(p.block.wm, p.local);
      else if (p.state === 'GONE') { p.mesh.setMatrixAt(p.idx, ZERO); for (const d of p.decor) d.mesh.setMatrixAt(d.idx, ZERO); continue; }
      else p.wm.compose(p.pos, p.quat, p.sc);
      p.invOk = false;
      p.mesh.setMatrixAt(p.idx, p.wm);
      for (const d of p.decor) { _m.multiplyMatrices(p.wm, d.local); d.mesh.setMatrixAt(d.idx, _m); }
    }
    for (const m of this.meshes) m.instanceMatrix.needsUpdate = true;
  }

  // 塊の中心（世界座標）
  centerOf(p, out) {
    if (p.state === 'ATTACHED') return out.copy(p.c).applyMatrix4(p.block.wm);
    return out.copy(p.pos);
  }

  // ---- 支えの判定 ----
  attachedNeighbors(p) { let n = 0; for (const q of p.nb) if (q.attached) n++; return n; }

  evaluate() {
    if (!this.dirty) return;
    this.dirty = false;
    // 1) 宙に浮いた塊は崩れ落ちる（連鎖）
    let changed = true, guard = 0;
    while (changed && guard++ < 20) {
      changed = false;
      for (const p of this.pieces) {
        if (!p.attached || !p.block.up) continue;
        if (p.isCap) {
          if (!p.capSupport.some(q => q.attached)) { this.crumble(p); changed = true; }
          continue;
        }
        const needs = p.layer > 0 || p.block.parent;
        if (!needs) continue;
        if (p.beneath && p.beneath.attached) continue;
        if (!p.beneath && p.layer === 0 && p.block.parent) { /* 親の外にはみ出した位置 */ }
        if (this.attachedNeighbors(p) < 2) { this.crumble(p); changed = true; }
      }
    }
    // 2) 段ごとの重心と支えの多角形
    for (const b of this.blocks) {
      if (!b.up) continue;
      const pts = [];
      for (const p of b.pieces) {
        if (!p.attached || p.isCap || p.layer !== 0) continue;
        if (b.parent && !(p.beneath && p.beneath.attached)) continue;
        const a0 = p.th - p.half, a1 = p.th + p.half;
        const k = 0.985;
        pts.push([Math.cos(a0) * p.r1 * k, Math.sin(a0) * p.r1 * k], [Math.cos(a1) * p.r1 * k, Math.sin(a1) * p.r1 * k], [Math.cos(p.th) * p.r1 * k, Math.sin(p.th) * p.r1 * k]);
        if (p.r0 > 1e-6) pts.push([Math.cos(a0) * p.r0, Math.sin(a0) * p.r0], [Math.cos(a1) * p.r0, Math.sin(a1) * p.r0]);
        else pts.push([0, 0]);
      }
      // 荷重：この段とその上に載るすべて
      let mx = 0, mz = 0, mass = 0;
      const addBlock = (bb, offset) => {
        for (const p of bb.pieces) {
          if (!p.attached) continue;
          const cx = p.isCap ? 0 : p.c.x, cz = p.isCap ? 0 : p.c.z;
          mx += (cx + offset.x) * p.mass; mz += (cz + offset.z) * p.mass; mass += p.mass;
        }
        for (const ch of bb.children) if (ch.up) addBlock(ch, new THREE.Vector3(offset.x + ch.off.x, 0, offset.z + ch.off.z));
      };
      addBlock(b, new THREE.Vector3());
      if (mass < 1e-9) { b.up = false; b.empty = true; continue; }
      const com = [mx / mass, mz / mass];
      b.com = com; b.loadMass = mass;
      if (pts.length < 3) {
        const dir = Math.hypot(com[0], com[1]) > 1e-4 ? new THREE.Vector2(com[0], com[1]).normalize() : new THREE.Vector2(0, 1);
        const pv = pts.length ? new THREE.Vector2(pts[0][0], pts[0][1]) : new THREE.Vector2(com[0], com[1]);
        this.startTopple(b, dir, pv, 'nosupport');
        continue;
      }
      const hull = convexHull(pts);
      let margin = 1e9, bestE = 0;
      for (let i = 0; i < hull.length; i++) {
        const A = hull[i], B = hull[(i + 1) % hull.length];
        const ex = B[0] - A[0], ez = B[1] - A[1], el = Math.hypot(ex, ez) || 1e-9;
        const dIn = (ex * (com[1] - A[1]) - ez * (com[0] - A[0])) / el;
        if (dIn < margin) { margin = dIn; bestE = i; }
      }
      const A = hull[bestE], B = hull[(bestE + 1) % hull.length];
      const ex = B[0] - A[0], ez = B[1] - A[1], el = Math.hypot(ex, ez) || 1e-9;
      const nOut = new THREE.Vector2(ez / el, -ex / el);
      let tt = ((com[0] - A[0]) * ex + (com[1] - A[1]) * ez) / (el * el);
      tt = Math.max(0, Math.min(1, tt));
      const piv = new THREE.Vector2(A[0] + ex * tt, A[1] + ez * tt);
      b.margin = margin; b.hull = hull;
      // やわらかいケーキは、重心が支えの縁から半径の 35% 以内に寄ると倒れる
      const soft = 0.35 * b.R;
      b.risk = 1 - margin / (0.92 * b.R);
      if (margin < soft) { this.startTopple(b, nOut, piv, 'margin'); continue; }
      const k = Math.max(0, Math.min(1, (b.risk - 0.25) / (1 - 0.35 / 0.92 - 0.25)));
      b.leanTarget = 0.13 * Math.pow(k, 1.5);
      b.leanDirT = nOut; b.pivotT = piv;
    }
  }

  // 宙に浮いた塊が外側へ転げ落ちる
  crumble(p) {
    p.attached = false;
    this.centerOf(p, _v);
    const rootC = new THREE.Vector3(this.origin.x, 0, this.origin.z + this.slide);
    const out = _v.clone().sub(rootC).setY(0);
    if (out.lengthSq() < 1e-6) out.set(0, 0, 1);
    out.normalize();
    const rad = this.blocks[0].R + 0.05 + this.r() * 0.05;
    const land = new THREE.Vector3(rootC.x + out.x * rad, 0, rootC.z + out.z * rad);
    land.x = Math.max(TABLE.x0 + 0.05, Math.min(TABLE.x1 - 0.05, land.x));
    this.toLoose(p, land, out, 'crumble');
    this.events.push({ kind: 'crumble', p });
    for (const f of p.fruits) this.fruits.release(f, out);
  }

  // ---- 倒壊 ----
  startTopple(b, dirLocal, pivLocal, why) {
    if (!b.up) return;
    this.blockWorld(b);
    const e = b.wm.elements;
    const dx = e[0] * dirLocal.x + e[8] * dirLocal.y, dz = e[2] * dirLocal.x + e[10] * dirLocal.y;
    const raw = new THREE.Vector3(dx, 0, dz).normalize();
    const dir = raw.clone();
    // 子の方向（手前）に近いほど、その向きへ寄る。上に載った小さな塔や段は、
    // なぞる指に引かれて手前へ倒れやすい（土台ごとの倒壊は素直に縁の外向き）
    const toKid = new THREE.Vector3(0, 0, 1);
    const ang = Math.acos(Math.max(-1, Math.min(1, dir.dot(toKid))));
    if (b.parent && ang < Math.PI * 0.56) dir.lerp(toKid, 0.8).normalize();
    else if (ang < Math.PI / 4) dir.lerp(toKid, 0.5).normalize();
    const piv = new THREE.Vector3(pivLocal.x, 0, pivLocal.y).applyMatrix4(b.wm);
    const axis = new THREE.Vector3(dir.z, 0, -dir.x).normalize();
    const list = [];
    const collect = bb => { bb.up = false; list.push(bb); for (const ch of bb.children) if (ch.up) collect(ch); };
    collect(b);
    let my = 0, mass = 0;
    for (const bb of list) for (const p of bb.pieces) if (p.attached) { this.centerOf(p, _v); my += (_v.y - piv.y) * p.mass; mass += p.mass; }
    const hcom = Math.max(0.05, my / Math.max(mass, 1e-9));
    b.fall = { start: b.wm.clone(), piv, axis, dir, raw, phi: 0, w: 0.25, hcom, list, why, t: 0, pivH: piv.y - TABLE.y, lean0: b.lean, mass };
    b.lean = 0;
    this.falling.push(b);
    this.events.push({ kind: 'topple', b, dir: dir.clone(), raw, why, mass, block: b.i });
  }

  stepFalls(dt) {
    for (let i = this.falling.length - 1; i >= 0; i--) {
      const b = this.falling[i], F = b.fall;
      F.t += dt;
      const g = 9.8 / Math.max(0.12, F.hcom * 1.4);
      F.w += g * Math.sin(Math.min(1.45, F.phi + F.lean0 + 0.12)) * dt;
      F.phi += F.w * dt;
      const R = new THREE.Matrix4().makeTranslation(F.piv.x, F.piv.y, F.piv.z).multiply(new THREE.Matrix4().makeRotationAxis(F.axis, F.phi)).multiply(new THREE.Matrix4().makeTranslation(-F.piv.x, -F.piv.y, -F.piv.z));
      b.wm.multiplyMatrices(R, F.start);
      for (const bb of F.list) if (bb !== b) this.childWorld(bb);
      // どこかがテーブル（外なら床）に触れた瞬間に崩れる
      let touch = false;
      if (F.phi > 0.05) {
        for (const bb of F.list) {
          for (const p of bb.pieces) {
            if (!p.attached) continue;
            _v.copy(p.c).applyMatrix4(bb.wm);
            const ground = this.heights.onTable(_v.x, _v.z) ? TABLE.y : 0;
            if (_v.y - Math.max(p.foot, p.hgt) * 0.55 < ground) { touch = true; break; }
          }
          if (touch) break;
        }
      }
      if (touch || F.phi + F.lean0 > 1.38) {
        this.falling.splice(i, 1);
        this.breakApart(b);
      }
    }
  }
  childWorld(bb) {
    _m.makeTranslation(bb.off.x, bb.off.y, bb.off.z);
    bb.wm.multiplyMatrices(bb.parent.wm, _m);
    if (bb.lean > 1e-5) {
      const ax = new THREE.Vector3(bb.leanDir.y, 0, -bb.leanDir.x).normalize();
      const L = new THREE.Matrix4().makeTranslation(bb.pivot.x, 0, bb.pivot.y).multiply(new THREE.Matrix4().makeRotationAxis(ax, bb.lean)).multiply(new THREE.Matrix4().makeTranslation(-bb.pivot.x, 0, -bb.pivot.y));
      bb.wm.multiply(L);
    }
  }

  // 倒れた衝撃で塊がばらける。落ちた先でテーブル・皿・床に分かれる
  breakApart(b) {
    const F = b.fall;
    const res = { table: 0, plate: 0, floor: 0 };
    const all = [];
    for (const bb of F.list) for (const p of bb.pieces) if (p.attached) all.push(p);
    let minY = 1e9;
    for (const p of all) { p.wm.multiplyMatrices(p.block.wm, p.local); const y = p.wm.elements[13]; if (y < minY) minY = y; }
    for (const p of all) {
      p.attached = false;
      const pos = new THREE.Vector3().setFromMatrixPosition(p.wm);
      // 倒れた向きへすべり、高い所にあった塊ほど先まで転がる。形は保ったまま潰れる
      const h = Math.max(0, pos.y - minY);
      const slide = 0.05 + Math.min(0.14, F.pivH * 0.8) + h * 0.45 + this.r() * 0.04;
      const land = pos.clone().addScaledVector(F.dir, slide);
      land.x += (this.r() - 0.5) * 0.03; land.z += (this.r() - 0.5) * 0.03;
      land.y = h * 0.5;
      this.toLoose(p, land, F.dir, 'topple', res);
      for (const f of p.fruits) this.fruits.release(f, F.dir, slide * 0.8);
    }
    for (const bb of F.list) { bb.fall = null; bb.down = true; }
    this.events.push({ kind: 'landed', b, res, block: b.i });
  }

  // 塊をテーブル・皿・床のどこかに落とす（移動は stepPieces で進める）
  toLoose(p, land, dir, why, res) {
    p.attached = false;
    p.wm.decompose(p.pos, p.quat, p.sc);
    p.p0.copy(p.pos); p.q0.copy(p.quat);
    p.q1.copy(p.quat).multiply(_q.setFromEuler(new THREE.Euler((this.r() - 0.5) * 0.5, (this.r() - 0.5) * 0.8, (this.r() - 0.5) * 0.5)));
    p.s1.copy(p.sc);
    const bottom = this.bottomOffset(p, p.q1, p.s1), top = this.topOffset(p, p.q1, p.s1);
    const target = new THREE.Vector3();
    if (!this.heights.onTable(land.x, land.z)) {
      target.set(land.x + dir.x * 0.12 + (this.r() - 0.5) * 0.1, bottom, land.z + dir.z * 0.12 + (this.r() - 0.5) * 0.1);
      p.dest = 'FLOOR';
      if (res) res.floor++;
    } else {
      const rad = p.foot * 0.75;
      let y;
      if (why === 'topple') { y = this.heights.base(land.x, land.z) + land.y; this.heights.raise(land.x, land.z, rad, y + bottom + top * 0.85); }
      else { y = this.heights.restY(land.x, land.z, rad); this.heights.raise(land.x, land.z, rad, y + bottom + top * 0.85); }
      target.set(land.x, y + bottom, land.z);
      if (this.heights.onPlate(land.x, land.z)) { p.dest = 'ON_PLATE'; if (res) res.plate++; }
      else { p.dest = 'LOOSE'; if (res) res.table++; }
    }
    p.p1.copy(target);
    p.landC = target.clone();
    p.state = 'TUMBLE';
    p.t = 0;
    const drop = Math.max(0.02, p.p0.y - p.p1.y);
    p.dur = (why === 'topple' ? 0.16 : 0.24) + Math.sqrt(drop) * 0.36 + (p.dest === 'FLOOR' ? 0.15 : 0);
    p.arc = why === 'topple' ? 0.012 : 0.045;
    this.dirty = true;
  }

  // 向き q・大きさ sc のとき、中心から下端／上端までの距離
  bottomOffset(p, q, sc) {
    const bb = p.geo.boundingBox;
    let minY = 1e9;
    for (let i = 0; i < 8; i++) {
      _v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).multiply(sc).applyQuaternion(q);
      if (_v.y < minY) minY = _v.y;
    }
    return -minY * 0.9;
  }
  topOffset(p, q, sc) {
    const bb = p.geo.boundingBox;
    let maxY = -1e9;
    for (let i = 0; i < 8; i++) {
      _v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).multiply(sc).applyQuaternion(q);
      if (_v.y > maxY) maxY = _v.y;
    }
    return maxY * 0.9;
  }

  // 皿へ：ちぎって運ぶ（ケーキから直接、または崩れた塊を掃き寄せて）
  sendToPlate(p, squish) {
    const wasLoose = p.state === 'LOOSE';
    if (p.attached) { p.attached = false; this.dirty = true; }
    p.wm.decompose(p.pos, p.quat, p.sc);
    if (wasLoose && p.landC) this.heights.lower(p.landC.x, p.landC.z, p.foot * 0.7, p.hgt * 0.8);
    p.p0.copy(p.pos); p.q0.copy(p.quat);
    p.s1.set(squish, squish * 0.86, squish);
    p.q1.setFromEuler(new THREE.Euler((this.r() - 0.5) * 0.5, this.r() * 6.283, (this.r() - 0.5) * 0.5));
    const bottom = this.bottomOffset(p, p.q1, p.s1), top = this.topOffset(p, p.q1, p.s1);
    const foot = p.foot * squish * 0.8;
    let best = null, bs = 1e9;
    for (let k = 0; k < 14; k++) {
      const a = this.r() * 6.283, rr = Math.sqrt(this.r()) * Math.max(0.01, PLATE.well - foot * 0.5);
      const x = PLATE.x + Math.cos(a) * rr, z = PLATE.z + Math.sin(a) * rr;
      const y = this.heights.restY(x, z, foot);
      const score = y + rr * 0.55;
      if (score < bs) { bs = score; best = [x, y, z]; }
    }
    const target = new THREE.Vector3(best[0], best[1] + bottom, best[2]);
    this.heights.raise(best[0], best[2], foot, target.y + top * 0.8);
    p.p1.copy(target);
    p.landC = target.clone();
    p.state = 'FLY';
    p.dest = 'ON_PLATE';
    p.t = 0;
    const dist = p.p0.distanceTo(p.p1);
    p.dur = 0.4 + dist * 0.16;
    p.arc = 0.1 + dist * 0.18;
    const c = new THREE.Vector3(this.origin.x, 0, this.origin.z + this.slide);
    for (const f of p.fruits) if (f.state === 'ON_CAKE') {
      const out = new THREE.Vector3(p.pos.x - c.x, 0, p.pos.z - c.z);
      if (out.lengthSq() < 1e-6) out.set(0, 0, 1);
      this.fruits.release(f, out.normalize());
    }
    this.events.push({ kind: wasLoose ? 'sweep' : 'carve', p });
  }

  stepPieces(dt) {
    for (const p of this.pieces) {
      if (p.state !== 'FLY' && p.state !== 'TUMBLE' && p.state !== 'MOUTH') continue;
      p.t += dt;
      const s = Math.min(1, p.t / p.dur);
      if (p.state === 'MOUTH') {
        const e = s * s;
        p.pos.lerpVectors(p.p0, p.mouth, e);
        p.pos.y += Math.sin(s * Math.PI) * 0.06;
        p.sc.copy(p.s1).multiplyScalar(1 - 0.9 * e);
        if (s >= 1) { p.state = 'GONE'; this.events.push({ kind: 'swallow', p }); }
        continue;
      }
      const fall = p.state === 'TUMBLE';
      p.pos.lerpVectors(p.p0, p.p1, fall ? s : (1 - Math.cos(s * Math.PI)) / 2);
      p.pos.y = fall ? p.p0.y + (p.p1.y - p.p0.y) * s * s + p.arc * 4 * s * (1 - s) : p.p0.y + (p.p1.y - p.p0.y) * s + p.arc * 4 * s * (1 - s);
      p.quat.slerpQuaternions(p.q0, p.q1, Math.min(1, s * 1.2));
      if (!fall) p.sc.set(1, 1, 1).lerp(p.s1, s);
      if (s >= 1) {
        p.state = p.dest;
        p.pos.copy(p.p1);
        this.events.push({ kind: 'land', p, dest: p.dest });
      }
    }
  }

  // 傾きを滑らかに追う
  stepLean(dt, time) {
    for (const b of this.blocks) {
      if (!b.up || b.fall) continue;
      const k = Math.min(1, dt * 5);
      const wob = b.leanTarget > 0.02 ? Math.sin(time * 11 + b.i) * 0.006 * Math.min(1, b.leanTarget / 0.1) : 0;
      b.lean += (b.leanTarget + wob - b.lean) * k;
      if (b.leanDirT) { b.leanDir.lerp(b.leanDirT, k).normalize(); b.pivot.lerp(b.pivotT, k); }
    }
  }

  // ---- 指で触れた塊を探す ----
  pick(ray, reachY) {
    let best = null, bd = 1e9;
    for (const p of this.pieces) {
      if (!(p.state === 'ATTACHED' || p.state === 'LOOSE')) continue;
      if (p.state === 'ATTACHED' && !p.block.up) continue;
      if (!p.invOk) { p.inv.copy(p.wm).invert(); p.invOk = true; }
      _ray.copy(ray).applyMatrix4(p.inv);
      if (!_ray.intersectsBox(p.geo.boundingBox)) continue;
      const pa = p.geo.attributes.position.array;
      for (let i = 0; i < pa.length; i += 9) {
        _a.fromArray(pa, i); _b.fromArray(pa, i + 3); _c.fromArray(pa, i + 6);
        const h = _ray.intersectTriangle(_a, _b, _c, true, _hit);
        if (h) {
          _v.copy(_hit).applyMatrix4(p.wm);
          const d = _v.distanceTo(ray.origin);
          if (d < bd) { bd = d; best = { p, point: _v.clone(), dist: d }; }
        }
      }
    }
    return best;
  }

  stats() {
    const s = { attached: 0, loose: 0, plate: 0, floor: 0, moving: 0, gone: 0, eatenMass: 0, plateMass: 0, floorMass: 0, total: this.pieces.length };
    for (const p of this.pieces) {
      if (p.state === 'ATTACHED') s.attached++;
      else if (p.state === 'LOOSE') s.loose++;
      else if (p.state === 'ON_PLATE') { s.plate++; s.plateMass += p.mass; }
      else if (p.state === 'FLOOR') { s.floor++; s.floorMass += p.mass; }
      else if (p.state === 'GONE') { s.gone++; s.eatenMass += p.mass; }
      else { s.moving++; if (p.dest === 'FLOOR') s.floorMass += p.mass; }
    }
    return s;
  }

  dispose() {
    for (const m of this.meshes) { this.scene.remove(m); m.dispose(); }
    this.scene.remove(this.root);
  }
}
