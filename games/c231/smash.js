// smash.js — 割れる規則：揺れ・転倒・落下・粉砕、破片、床の山、道具、棚ごと
(function () {
'use strict';
const M = window.SMASH = {};
const S = window.STAGE, K = window.KILN;
const V3 = THREE.Vector3, Q = THREE.Quaternion;
const G = 9.8;
// 条件式で使う定数
M.C = {
  PUSH_K: 1.1,        // 割れなかった時の揺れ ω = eff × PUSH_K / √m
  CHAIN_K: 40.0,      // 破片が当たった時の揺れ ω = CHAIN_K × 破片質量 × 相対速度 / m
  CRACKED_MUL: 1.1,   // ひびが入った物は crack × 1.1 で割れる
  J_ROCK: 7.2,        // 棚が揺れる衝撃（N·s）
  J_TOPPLE: 18.0,     // 棚が倒れる衝撃
  SLIP: 0.045,        // 揺れで落ちる条件：最大傾き × (重心の高さ / 棚の高さ) ≥ SLIP
  BULK: 0.085         // 破片1片が山に足す体積 = 面積 × BULK
};
M.items = []; M.shards = []; M.tools = []; M.waves = []; M.events = []; M.log = []; M.shelfLog = [];
M.time = 0; M.rnd = K.rng(77);

const tv = new V3(), tv2 = new V3(), tv3 = new V3(), tq = new Q(), tq2 = new Q(), tm = new THREE.Matrix4(), I4 = new THREE.Matrix4();
const UP = new V3(0, 1, 0);

// ------------------------------------------------------------ 床の山（高さ場）
const P = M.pile = { x0: -6.9, x1: 6.9, z0: 0.0, z1: 2.9, cell: 0.05 };
P.nx = Math.round((P.x1 - P.x0) / P.cell) + 1; P.nz = Math.round((P.z1 - P.z0) / P.cell) + 1;
P.h = new Float32Array(P.nx * P.nz);
P.noise = new Float32Array(P.nx * P.nz);
P.dirty = false; P.di0 = 1e9; P.di1 = -1; P.dj0 = 1e9; P.dj1 = -1;
P.total = 0; P.peak = 0; P.count = 0;
M.pileHeight = function (x, z) {
  const fx = (x - P.x0) / P.cell, fz = (z - P.z0) / P.cell;
  if (fx < 0 || fz < 0 || fx >= P.nx - 1 || fz >= P.nz - 1) return 0;
  const i = fx | 0, j = fz | 0, u = fx - i, w = fz - j, n = P.nx;
  const a = P.h[i + j * n], b = P.h[i + 1 + j * n], c = P.h[i + (j + 1) * n], d = P.h[i + 1 + (j + 1) * n];
  return (a * (1 - u) + b * u) * (1 - w) + (c * (1 - u) + d * u) * w;
};
M.deposit = function (x, z, vol) {
  const sg = 0.07, A = vol / (2 * Math.PI * sg * sg), R = Math.ceil(sg * 3 / P.cell);
  const ci = Math.round((x - P.x0) / P.cell), cj = Math.round((z - P.z0) / P.cell);
  for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
    if (i < 1 || j < 1 || i >= P.nx - 1 || j >= P.nz - 1) continue;
    const dx = P.x0 + i * P.cell - x, dz = P.z0 + j * P.cell - z;
    const k = i + j * P.nx;
    P.h[k] = Math.min(0.7, P.h[k] + A * Math.exp(-(dx * dx + dz * dz) / (2 * sg * sg)));
    if (P.h[k] > P.peak) P.peak = P.h[k];
  }
  P.total += vol; P.count++;
  P.di0 = Math.min(P.di0, ci - R - 1); P.di1 = Math.max(P.di1, ci + R + 1);
  P.dj0 = Math.min(P.dj0, cj - R - 1); P.dj1 = Math.max(P.dj1, cj + R + 1);
  P.dirty = true;
};
function buildPile(scene) {
  const n = P.nx * P.nz, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  const r = K.rng(5);
  for (let j = 0; j < P.nz; j++) for (let i = 0; i < P.nx; i++) {
    const k = i + j * P.nx, x = P.x0 + i * P.cell, z = P.z0 + j * P.cell;
    pos[k * 3] = x; pos[k * 3 + 1] = -0.02; pos[k * 3 + 2] = z;
    nor[k * 3 + 1] = 1; uv[k * 2] = x * 1.3; uv[k * 2 + 1] = z * 1.3;
    P.noise[k] = r() * 0.012;
  }
  const idx = [];
  for (let j = 0; j < P.nz - 1; j++) for (let i = 0; i < P.nx - 1; i++) {
    const a = i + j * P.nx, b = a + P.nx, c = a + 1, d = b + 1;
    idx.push(a, b, c, c, b, d);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.Uint32BufferAttribute(idx, 1));
  g.boundingSphere = new THREE.Sphere(new V3(0, 0, 1.4), 8);
  const t = new THREE.CanvasTexture(K.rubbleCanvas());
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = S.aniso || 4;
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.72, metalness: 0, envMapIntensity: 0.5 }));
  mesh.receiveShadow = true; mesh.frustumCulled = false;
  scene.add(mesh);
  P.mesh = mesh;
}
function refreshPile() {
  if (!P.dirty) return;
  // 安息角でならす
  const i0 = Math.max(1, P.di0), i1 = Math.min(P.nx - 2, P.di1), j0 = Math.max(1, P.dj0), j1 = Math.min(P.nz - 2, P.dj1);
  const lim = P.cell * 0.85;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = i + j * P.nx;
    for (const o of [1, P.nx]) {
      const d = P.h[k] - P.h[k + o];
      if (d > lim) { const m = (d - lim) * 0.5; P.h[k] -= m; P.h[k + o] += m; }
      else if (-d > lim) { const m = (-d - lim) * 0.5; P.h[k] += m; P.h[k + o] -= m; }
    }
  }
  const pos = P.mesh.geometry.attributes.position, nor = P.mesh.geometry.attributes.normal;
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = i + j * P.nx, h = P.h[k];
    pos.array[k * 3 + 1] = h > 0.0015 ? h - 0.004 + P.noise[k] * Math.min(1, h / 0.03) : -0.02;
    const hx = (P.h[k + 1] - P.h[k - 1]) / (2 * P.cell), hz = (P.h[k + P.nx] - P.h[k - P.nx]) / (2 * P.cell);
    const l = Math.hypot(hx, 1, hz);
    nor.array[k * 3] = -hx / l; nor.array[k * 3 + 1] = 1 / l; nor.array[k * 3 + 2] = -hz / l;
  }
  pos.needsUpdate = true; nor.needsUpdate = true;
  P.dirty = false; P.di0 = 1e9; P.di1 = -1; P.dj0 = 1e9; P.dj1 = -1;
}

// 床に落ち着いた破片をまとめる1枚のメッシュ
const PS = M.pileShards = { capV: 90000, capI: 180000, v: 0, i: 0, n: 0 };
function buildPileShards(scene) {
  const g = new THREE.BufferGeometry();
  PS.pos = new Float32Array(PS.capV * 3); PS.nor = new Float32Array(PS.capV * 3); PS.uv = new Float32Array(PS.capV * 2); PS.idx = new Uint32Array(PS.capI);
  g.setAttribute('position', new THREE.BufferAttribute(PS.pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('normal', new THREE.BufferAttribute(PS.nor, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv', new THREE.BufferAttribute(PS.uv, 2).setUsage(THREE.DynamicDrawUsage));
  g.setIndex(new THREE.BufferAttribute(PS.idx, 1).setUsage(THREE.DynamicDrawUsage));
  g.setDrawRange(0, 0);
  g.boundingSphere = new THREE.Sphere(new V3(0, 0, 1.2), 9);
  const mesh = new THREE.Mesh(g, S.glaze);
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  scene.add(mesh); PS.mesh = mesh;
}
function mergeShard(sh) {
  const g = sh.mesh.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, ix = g.index;
  if (PS.v + p.count > PS.capV || PS.i + ix.count > PS.capI) return false;
  sh.mesh.updateMatrixWorld(true);
  const m = sh.mesh.matrixWorld.elements;
  const v0 = PS.v;
  for (let k = 0; k < p.count; k++) {
    const x = p.array[k * 3], y = p.array[k * 3 + 1], z = p.array[k * 3 + 2];
    const o = (v0 + k) * 3;
    PS.pos[o] = m[0] * x + m[4] * y + m[8] * z + m[12];
    PS.pos[o + 1] = m[1] * x + m[5] * y + m[9] * z + m[13];
    PS.pos[o + 2] = m[2] * x + m[6] * y + m[10] * z + m[14];
    const a = n.array[k * 3], b = n.array[k * 3 + 1], c = n.array[k * 3 + 2];
    PS.nor[o] = m[0] * a + m[4] * b + m[8] * c; PS.nor[o + 1] = m[1] * a + m[5] * b + m[9] * c; PS.nor[o + 2] = m[2] * a + m[6] * b + m[10] * c;
    PS.uv[(v0 + k) * 2] = u.array[k * 2]; PS.uv[(v0 + k) * 2 + 1] = u.array[k * 2 + 1];
  }
  for (let k = 0; k < ix.count; k++) PS.idx[PS.i + k] = ix.array[k] + v0;
  const ga = PS.mesh.geometry;
  ga.attributes.position.addUpdateRange(v0 * 3, p.count * 3); ga.attributes.position.needsUpdate = true;
  ga.attributes.normal.addUpdateRange(v0 * 3, p.count * 3); ga.attributes.normal.needsUpdate = true;
  ga.attributes.uv.addUpdateRange(v0 * 2, p.count * 2); ga.attributes.uv.needsUpdate = true;
  ga.index.addUpdateRange(PS.i, ix.count); ga.index.needsUpdate = true;
  PS.v += p.count; PS.i += ix.count; PS.n++;
  ga.setDrawRange(0, PS.i);
  return true;
}

// ------------------------------------------------------------ 粉塵・火花
const FX = M.fx = { cap: 700, n: 0 };
function buildFx(scene) {
  const g = new THREE.BufferGeometry();
  FX.pos = new Float32Array(FX.cap * 3); FX.col = new Float32Array(FX.cap * 4);
  FX.vel = new Float32Array(FX.cap * 3); FX.life = new Float32Array(FX.cap); FX.max = new Float32Array(FX.cap); FX.base = new Float32Array(FX.cap * 3);
  g.setAttribute('position', new THREE.BufferAttribute(FX.pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(FX.col, 4).setUsage(THREE.DynamicDrawUsage));
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  const mat = new THREE.PointsMaterial({ size: 0.09, map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, sizeAttenuation: true });
  const pts = new THREE.Points(g, mat); pts.frustumCulled = false;
  scene.add(pts); FX.points = pts;
  for (let i = 0; i < FX.cap; i++) FX.pos[i * 3 + 1] = -10;
}
let fxCursor = 0;
M.emitDust = function (p, n, spread, col, up, life) {
  for (let k = 0; k < n; k++) {
    const i = fxCursor; fxCursor = (fxCursor + 1) % FX.cap;
    const a = M.rnd() * Math.PI * 2, s = spread * (0.3 + M.rnd());
    FX.pos[i * 3] = p.x; FX.pos[i * 3 + 1] = p.y; FX.pos[i * 3 + 2] = p.z;
    FX.vel[i * 3] = Math.cos(a) * s; FX.vel[i * 3 + 1] = (up || 0.4) * (0.4 + M.rnd()); FX.vel[i * 3 + 2] = Math.sin(a) * s;
    FX.base[i * 3] = col[0]; FX.base[i * 3 + 1] = col[1]; FX.base[i * 3 + 2] = col[2];
    FX.life[i] = FX.max[i] = (life || 1.1) * (0.6 + M.rnd() * 0.6);
  }
};
function stepFx(dt) {
  for (let i = 0; i < FX.cap; i++) {
    if (FX.life[i] <= 0) { FX.col[i * 4 + 3] = 0; continue; }
    FX.life[i] -= dt;
    const f = Math.max(0, FX.life[i] / FX.max[i]);
    FX.vel[i * 3] *= 1 - 2.2 * dt; FX.vel[i * 3 + 2] *= 1 - 2.2 * dt; FX.vel[i * 3 + 1] = FX.vel[i * 3 + 1] * (1 - 1.5 * dt) - 0.25 * dt;
    FX.pos[i * 3] += FX.vel[i * 3] * dt; FX.pos[i * 3 + 1] += FX.vel[i * 3 + 1] * dt; FX.pos[i * 3 + 2] += FX.vel[i * 3 + 2] * dt;
    FX.col[i * 4] = FX.base[i * 3]; FX.col[i * 4 + 1] = FX.base[i * 3 + 1]; FX.col[i * 4 + 2] = FX.base[i * 3 + 2];
    FX.col[i * 4 + 3] = 0.55 * f * Math.min(1, (FX.max[i] - FX.life[i]) * 8);
  }
  FX.points.geometry.attributes.position.needsUpdate = true;
  FX.points.geometry.attributes.color.needsUpdate = true;
}

// ------------------------------------------------------------ 幾何の補助
function closestOnSeg(p, a, b, out) {
  const abx = b.x - a.x, aby = b.y - a.y, abz = b.z - a.z;
  const l2 = abx * abx + aby * aby + abz * abz;
  let t = l2 > 1e-9 ? ((p.x - a.x) * abx + (p.y - a.y) * aby + (p.z - a.z) * abz) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return out.set(a.x + abx * t, a.y + aby * t, a.z + abz * t);
}
function seg2D(px, py, ax, ay, bx, by) {
  const abx = bx - ax, aby = by - ay, l2 = abx * abx + aby * aby;
  let t = l2 > 1e-9 ? ((px - ax) * abx + (py - ay) * aby) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return Math.hypot(px - ax - abx * t, py - ay - aby * t);
}
function segSeg2D(a0, a1, b0, b1) {
  return Math.min(seg2D(a0.x, a0.y, b0.x, b0.y, b1.x, b1.y), seg2D(a1.x, a1.y, b0.x, b0.y, b1.x, b1.y), seg2D(b0.x, b0.y, a0.x, a0.y, a1.x, a1.y), seg2D(b1.x, b1.y, a0.x, a0.y, a1.x, a1.y));
}
function segSeg3D(a0, a1, b0, b1) {
  let best = 1e9;
  for (let k = 0; k <= 6; k++) {
    tv3.lerpVectors(a0, a1, k / 6);
    closestOnSeg(tv3, b0, b1, tv2);
    best = Math.min(best, tv3.distanceTo(tv2));
  }
  return best;
}
// 球と棚の箱。接触したら押し出し、世界座標の法線を返す
const lp = new V3(), cp = new V3(), nW = new V3();
function sphereShelf(p, r, sh) {
  lp.copy(p).applyMatrix4(sh.inv);
  let hit = null;
  for (const c of sh.colliders) {
    if (lp.x < c.min[0] - r || lp.x > c.max[0] + r || lp.y < c.min[1] - r || lp.y > c.max[1] + r || lp.z < c.min[2] - r || lp.z > c.max[2] + r) continue;
    cp.set(Math.max(c.min[0], Math.min(c.max[0], lp.x)), Math.max(c.min[1], Math.min(c.max[1], lp.y)), Math.max(c.min[2], Math.min(c.max[2], lp.z)));
    let dx = lp.x - cp.x, dy = lp.y - cp.y, dz = lp.z - cp.z, d = Math.hypot(dx, dy, dz);
    if (d >= r) continue;
    if (d < 1e-6) {
      // 中に入り込んだ：最短の面から出す
      const pen = [lp.x - c.min[0], c.max[0] - lp.x, lp.y - c.min[1], c.max[1] - lp.y, lp.z - c.min[2], c.max[2] - lp.z];
      let m = 0; for (let k = 1; k < 6; k++) if (pen[k] < pen[m]) m = k;
      dx = dy = dz = 0;
      if (m === 0) { dx = -1; lp.x = c.min[0] - r; } else if (m === 1) { dx = 1; lp.x = c.max[0] + r; }
      else if (m === 2) { dy = -1; lp.y = c.min[1] - r; } else if (m === 3) { dy = 1; lp.y = c.max[1] + r; }
      else if (m === 4) { dz = -1; lp.z = c.min[2] - r; } else { dz = 1; lp.z = c.max[2] + r; }
    } else {
      dx /= d; dy /= d; dz /= d;
      lp.set(cp.x + dx * r, cp.y + dy * r, cp.z + dz * r);
    }
    hit = c;
    nW.set(dx, dy, dz).applyQuaternion(sh.quat);
  }
  if (hit) { p.copy(lp).applyMatrix4(sh.group.matrixWorld); return nW; }
  return null;
}
function nearShelves(x) {
  const out = [];
  for (const sh of S.shelves) if (Math.abs(x - sh.st.x) < 1.6) out.push(sh);
  return out;
}

// ------------------------------------------------------------ 器
M.reset = function (items) {
  M.items = items; M.shards.length = 0; M.tools.length = 0; M.waves.length = 0; M.events.length = 0; M.log.length = 0; M.shelfLog.length = 0;
  M.time = 0; M.rnd = K.rng(77);
  for (const it of items) { it.e0 = new V3(); it.e1 = new V3(); it.th0 = 0; it.dx = 0; it.dz = 1; it.om = 0; it.pushed = {}; }
  for (const sh of S.shelves) {
    sh.beta = 0; sh.omega = 0; sh.state = 'STAND'; sh.group.rotation.x = 0; sh.group.position.x = sh.st.x; sh.shiver = 0; sh.boardShards = []; sh.rockPeak = 0; sh.bounces = 0;
    sh.group.updateMatrixWorld(true); sh.inv = new THREE.Matrix4().copy(sh.group.matrixWorld).invert(); sh.quat = new Q();
  }
};
M.init = function (scene) {
  buildPile(scene); buildPileShards(scene); buildFx(scene);
  M.scene = scene;
};
M.wipe = function () {
  // 床の山と破片を初期化（再挑戦用）
  P.h.fill(0); P.total = 0; P.peak = 0; P.count = 0;
  const pos = P.mesh.geometry.attributes.position;
  for (let k = 0; k < P.nx * P.nz; k++) pos.array[k * 3 + 1] = -0.02;
  pos.needsUpdate = true;
  PS.v = 0; PS.i = 0; PS.n = 0; PS.mesh.geometry.setDrawRange(0, 0);
  for (const s of M.shards) { M.scene.remove(s.mesh); s.mesh.geometry.dispose(); }
  for (const sh of S.shelves) for (const s of (sh.boardShards || [])) { s.mesh.parent && s.mesh.parent.remove(s.mesh); s.mesh.geometry.dispose(); }
  for (const t of M.tools) M.scene.remove(t.mesh);
  for (const w of M.waves) M.scene.remove(w.mesh);
  for (let i = 0; i < FX.cap; i++) FX.life[i] = 0;
};

function itemEnds(it) {
  it.holder.updateMatrix();
  if (it.state === 'FALL') tm.copy(it.holder.matrix);
  else tm.multiplyMatrices(it.shelf.group.matrixWorld, it.holder.matrix);
  it.e0.set(0, it.c0, 0).applyMatrix4(tm);
  it.e1.set(0, it.c1, 0).applyMatrix4(tm);
}
function setPose(it) {
  // 足元の縁を支点にして傾ける（棚のローカル座標）
  const b = it.footR * 0.9;
  const ax = it.dz, az = -it.dx;
  tq.setFromAxisAngle(tv.set(ax, 0, az).normalize(), it.th0);
  it.holder.quaternion.copy(tq);
  tv2.set(-it.dx * b, 0, -it.dz * b).applyQuaternion(tq);
  it.holder.position.set(it.base.x + it.dx * b + tv2.x, it.base.y + tv2.y, it.base.z + it.dz * b + tv2.z);
}
// 押す：dirW は世界座標の向き、dw は角速度の増分
M.push = function (it, dirW, dw, depth, from) {
  if (it.state !== 'STAND' && it.state !== 'WOBBLE') return false;
  tv.copy(dirW).applyQuaternion(tq2.copy(it.shelf.quat).invert());
  tv.y = 0;
  if (tv.lengthSq() < 1e-8) tv.set(0, 0, 1);
  tv.normalize();
  if (tv.z < 0.2) { tv.z = 0.2; tv.normalize(); }
  if (it.th0 < 1e-4 && Math.abs(it.om) < 1e-3) { it.dx = tv.x; it.dz = tv.z; it.om = dw; }
  else {
    const par = tv.x * it.dx + tv.z * it.dz;
    it.om += par * dw;
    const px = tv.x - par * it.dx, pz = tv.z - par * it.dz, k = 0.5 * dw / Math.max(1, Math.abs(it.om));
    let nx = it.dx + px * k, nz = it.dz + pz * k; const l = Math.hypot(nx, nz) || 1;
    it.dx = nx / l; it.dz = nz / l;
  }
  if (it.state === 'STAND') it.state = 'WOBBLE';
  if (depth > it.chainDepth) it.chainDepth = depth;
  if (from !== undefined && from !== null) it.chainFrom = from;
  return true;
};
function stepItem(it, dt) {
  const sh = it.shelf;
  if (it.state === 'WOBBLE' || it.state === 'TIP') {
    const beta = sh.beta * it.dz;
    const tc = it.thetaC - beta;
    const g = G / it.L;
    const acc = it.th0 < tc ? -g * (tc - it.th0) : g * Math.sin(Math.min(1.4, it.th0 - tc)) + g * 0.05;
    it.om += acc * dt;
    if (it.state === 'WOBBLE') it.om *= Math.exp(-1.4 * dt);
    it.th0 += it.om * dt;
    if (it.th0 < 0) {
      it.th0 = -it.th0; it.dx = -it.dx; it.dz = -it.dz; it.om = -it.om * 0.55;
      if (it.dz < 0.2) { it.dz = 0.2; const l = Math.hypot(it.dx, it.dz); it.dx /= l; it.dz /= l; }
      if (Math.abs(it.om) < 0.12 && it.th0 < 0.01) { it.th0 = 0; it.om = 0; it.state = 'STAND'; }
    }
    // ほとんど揺れていなければ立ち直る
    if (it.state === 'WOBBLE' && it.th0 < 0.006 && Math.abs(it.om) < 0.6) { it.th0 = 0; it.om = 0; it.state = 'STAND'; }
    if (it.state === 'WOBBLE' && it.th0 > tc + 0.015) { it.state = 'TIP'; M.events.push({ type: 'tip', item: it }); }
    setPose(it);
    if (it.state === 'TIP') {
      // 重心が棚の縁を越えたら落下、寝たら棚板で割れる
      tv.set(0, it.cgH, 0).applyQuaternion(it.holder.quaternion).add(it.holder.position);
      const bd = it.board;
      if (tv.z > bd.z1 + 0.005 || tv.x < bd.x0 || tv.x > bd.x1) startFall(it);
      else if (it.th0 > 1.2) { itemEnds(it); shatter(it, { energy: it.om * it.H, cause: 'board', dir: tv2.set(it.dx, -1, it.dz) }); return; }
      else domino(it, it.om * it.H);
    }
    if (it.state !== 'FALL' && it.state !== 'BROKEN') itemEnds(it);
  }
  if (it.state === 'FALL') stepFall(it, dt);
}
function domino(it, speed) {
  itemEnds(it);
  for (const o of M.items) {
    if (o === it || o.station !== it.station || (o.state !== 'STAND' && o.state !== 'WOBBLE')) continue;
    if (it.pushed[o.id]) continue;
    const d = segSeg3D(it.e0, it.e1, o.e0, o.e1);
    if (d < it.cr * 0.7 + o.cr) {
      it.pushed[o.id] = 1;
      tv.set(it.dx, 0, it.dz).applyQuaternion(it.shelf.quat);
      const dw = Math.min(12, Math.max(1.5, speed) * 1.6 * Math.sqrt(it.mass / o.mass));
      M.push(o, tv, dw, it.chainDepth + 1, it.id);
      M.events.push({ type: 'chain', from: it, to: o, kind: 'domino' });
    }
  }
}
function startFall(it, vOverride) {
  it.holder.updateMatrixWorld(true);
  const pivotW = tv3.set(it.base.x + it.dx * it.footR * 0.9, it.base.y, it.base.z + it.dz * it.footR * 0.9).applyMatrix4(it.shelf.group.matrixWorld);
  M.scene.attach(it.holder);
  it.state = 'FALL'; it.fallT = 0; it.fallShelf = it.shelf;
  it.q = it.holder.quaternion.clone();
  it.c = new V3(0, it.cgH, 0).applyQuaternion(it.q).add(it.holder.position);
  tv.set(it.dz, 0, -it.dx).applyQuaternion(it.shelf.quat);
  it.w = tv.clone().multiplyScalar(Math.max(1.5, it.om));
  if (vOverride) it.v = vOverride.clone();
  else it.v = new V3().crossVectors(it.w, tv2.copy(it.c).sub(pivotW));
  M.events.push({ type: 'fall', item: it });
}
function stepFall(it, dt) {
  it.fallT += dt;
  it.v.y -= G * dt;
  it.c.addScaledVector(it.v, dt);
  const wl = it.w.length();
  if (wl > 1e-5) { tq.setFromAxisAngle(tv.copy(it.w).divideScalar(wl), wl * dt); it.q.premultiply(tq); }
  it.holder.quaternion.copy(it.q);
  it.holder.position.copy(tv.set(0, -it.cgH, 0).applyQuaternion(it.q).add(it.c));
  itemEnds(it);
  const sp = it.v.length() + wl * it.H * 0.5;
  // 床（破片の山）
  for (const e of [it.e0, it.e1]) {
    if (e.y - it.cr < M.pileHeight(e.x, e.z) + 0.002) { shatter(it, { energy: sp, cause: 'floor', dir: it.v.clone().normalize(), vel: it.v }); return; }
  }
  // 棚の箱
  for (const sh of nearShelves(it.c.x)) {
    // 落ち始めた棚とは少しの間ぶつからない（棚板から離れるまで）
    if (sh === it.fallShelf && it.fallT < 0.3) continue;
    for (const e of [it.e0, it.e1]) {
      tv2.copy(e);
      const n = sphereShelf(tv2, it.cr * 0.9, sh);
      if (n) {
        if (sp > 0.6 && it.v.dot(n) < -0.2) { shatter(it, { energy: sp, cause: 'shelf', dir: it.v.clone().normalize(), vel: it.v }); return; }
        it.v.addScaledVector(n, -1.3 * Math.min(0, it.v.dot(n)));
        it.c.addScaledVector(n, 0.004);
      }
    }
  }
  // 落ちながら隣を倒す
  for (const o of M.items) {
    if (o === it || (o.state !== 'STAND' && o.state !== 'WOBBLE') || Math.abs(o.e0.x - it.c.x) > 1) continue;
    if (it.pushed[o.id]) continue;
    if (segSeg3D(it.e0, it.e1, o.e0, o.e1) < it.cr + o.cr) {
      it.pushed[o.id] = 1;
      tv.copy(it.v); tv.y = 0;
      M.push(o, tv, Math.min(12, it.v.length() * 1.5 * Math.sqrt(it.mass / o.mass)), it.chainDepth + 1, it.id);
      M.events.push({ type: 'chain', from: it, to: o, kind: 'fall' });
    }
  }
  if (it.c.z < it.cr) { it.c.z = it.cr; it.v.z = Math.abs(it.v.z) * 0.3; }
  if (it.fallT > 3) shatter(it, { energy: 1, cause: 'timeout', dir: UP });
}

M.crack = function (it) {
  if (it.cracked) return;
  it.cracked = true;
  const segs = K.CLASS[it.cls].segs;
  const g = K.crackGeometry(it.prof, segs, it.vFoot, M.rnd(), it.isPlate);
  const m = new THREE.Mesh(g, S.crackMat);
  m.renderOrder = 2;
  it.mesh.add(m); it.crackMesh = m;
};

// 道具が当たった：ここで入力の速さを分岐式に代入する
M.hitItem = function (it, tool, speed, dirW, pointW) {
  if (it.state === 'BROKEN') return null;
  if (it.hitT[tool] !== undefined && M.time - it.hitT[tool] < 0.28) return null;
  it.hitT[tool] = M.time;
  const T = S.TOOL[tool] || { factor: 0.5 };
  const eff = speed * T.factor;
  const shatterAt = it.cracked ? it.th.crack * M.C.CRACKED_MUL : it.th.shatter;
  let outcome;
  if (it.state === 'TIP' || it.state === 'FALL') {
    outcome = eff >= it.th.crack ? 'SHATTERED' : 'NUDGED';
  } else if (eff >= shatterAt) outcome = 'SHATTERED';
  else if (eff >= it.th.crack) outcome = 'CRACKED';
  else outcome = 'NUDGED';
  const rec = { t: +M.time.toFixed(3), item: it.id, type: it.type, station: it.station + 1, tool: tool, speed: +speed.toFixed(3), eff: +eff.toFixed(3), crackAt: it.th.crack, shatterAt: +shatterAt.toFixed(3), wasCracked: it.cracked, outcome: outcome };
  M.log.push(rec);
  if (outcome === 'SHATTERED') {
    it.chainDepth = 0;
    if (it.state !== 'FALL') itemEnds(it);
    shatter(it, { energy: eff, cause: tool, dir: dirW.clone().normalize() });
  } else {
    if (outcome === 'CRACKED') M.crack(it);
    const dw = eff * M.C.PUSH_K / Math.sqrt(it.mass) * (outcome === 'NUDGED' ? 0.8 : 1);
    M.push(it, dirW, dw, 0, null);
  }
  M.events.push({ type: 'hit', outcome: outcome, item: it, point: pointW ? pointW.clone() : it.e1.clone(), eff: eff, tool: tool });
  return outcome;
};
M.poke = function (it) {
  if (it.state !== 'STAND' && it.state !== 'WOBBLE') return;
  M.push(it, tv.set(M.rnd() - 0.5, 0, 0.4), 1.1, 0, null);
  M.events.push({ type: 'poke', item: it });
};

function shatter(it, o) {
  if (it.state === 'BROKEN') return;
  const wasFalling = it.state === 'FALL';
  it.state = 'BROKEN';
  it.holder.updateMatrixWorld(true);
  const mw = it.mesh.matrixWorld;
  const wq = new Q(); mw.decompose(tv3, wq, tv2);
  const center = new V3(0, it.H * 0.45, 0).applyMatrix4(it.holder.matrixWorld);
  it.lastCenter = center.clone();
  const axisDir = new V3(0, 1, 0).applyQuaternion(it.holder.getWorldQuaternion(new Q()));
  const parts = K.makeShards(it.prof, it.nShards, it.vFoot, it.fns, M.rnd);
  const e = Math.min(7, Math.max(0.8, o.energy || 1));
  const dir = o.dir || UP;
  const depth = it.chainDepth + 1;
  for (const pt of parts) {
    const mesh = new THREE.Mesh(pt.geom, S.glaze);
    mesh.castShadow = true;
    const p = new V3(pt.c[0], pt.c[1], pt.c[2]).applyMatrix4(mw);
    mesh.position.copy(p); mesh.quaternion.copy(wq);
    M.scene.add(mesh);
    // 外向き
    tv.copy(p).sub(center); tv.addScaledVector(axisDir, -tv.dot(axisDir));
    if (tv.lengthSq() < 1e-6) tv.set(M.rnd() - 0.5, 0, M.rnd() - 0.5);
    tv.normalize();
    const ee = Math.min(e, 6);
    const s = (0.45 + 0.17 * ee) * (0.45 + M.rnd() * 0.9);
    const v = new V3().copy(tv).multiplyScalar(s);
    v.addScaledVector(dir, ee * 0.3 * M.rnd());
    v.y += 0.2 + M.rnd() * (0.5 + 0.12 * ee) + (o.cause === 'floor' ? 0.5 : 0);
    v.z += 0.25 + 0.35 * M.rnd();
    if (o.vel) v.addScaledVector(o.vel, 0.25);
    const w = new V3(M.rnd() - 0.5, M.rnd() - 0.5, M.rnd() - 0.5).normalize().multiplyScalar(5 + M.rnd() * 14);
    const nl = new V3(pt.n[0], pt.n[1], pt.n[2]);
    M.shards.push({ mesh: mesh, p: p, v: v, w: w, q: mesh.quaternion, r: Math.max(0.008, pt.size * 0.42), m: it.mass / parts.length, area: pt.area,
      src: it.id, station: it.station, depth: depth, restT: 0, age: 0, nLocal: nl, t: it.prof.t, onFloor: false, onShelf: null, hits: 0 });
  }
  // 割れる前の器を片付ける
  const footPos = new V3(0, 0, 0).applyMatrix4(it.holder.matrixWorld);
  const footQ = it.mesh.getWorldQuaternion(new Q());
  it.holder.parent && it.holder.parent.remove(it.holder);
  it.mesh.geometry.dispose();
  if (it.crackMesh) it.crackMesh.geometry.dispose();
  const col = K.PATTERN_BODY[it.pat] === 't' ? [0.78, 0.62, 0.5] : [0.92, 0.9, 0.86];
  M.emitDust(center, 10 + it.nShards, 0.5 + e * 0.12, col, 0.5, 1.3);
  M.events.push({ type: 'shatter', item: it, pos: center, footPos: footPos, footQ: footQ, energy: e, cause: o.cause, depth: it.chainDepth, wasFalling: wasFalling });
}
M.shatter = shatter;

// ------------------------------------------------------------ 破片
function stepShards(dt) {
  const list = M.shards;
  for (let k = list.length - 1; k >= 0; k--) {
    const s = list[k];
    s.age += dt;
    s.v.y -= G * dt;
    s.v.multiplyScalar(1 - 0.12 * dt);
    s.p.addScaledVector(s.v, dt);
    const wl = s.w.length();
    if (wl > 1e-4) { tq.setFromAxisAngle(tv.copy(s.w).divideScalar(wl), wl * dt); s.q.premultiply(tq); }
    let contact = false;
    const rest = 0.004 + s.r * 0.25;
    // 床・山
    const h = M.pileHeight(s.p.x, s.p.z);
    if (s.p.y < h + rest) {
      s.p.y = h + rest;
      if (s.v.y < 0) {
        const imp = -s.v.y;
        s.v.y = imp * 0.24; s.v.x *= 0.5; s.v.z *= 0.5; s.w.multiplyScalar(0.45);
        if (imp > 1.3 && s.hits < 2) { s.hits++; M.events.push({ type: 'tink', p: s.p, v: imp, m: s.m }); }
      }
      contact = true; s.onFloor = true; s.onShelf = null;
    }
    // 壁
    if (s.p.z < rest) { s.p.z = rest; s.v.z = Math.abs(s.v.z) * 0.3; }
    if (s.p.x < -S.ROOM_X + rest) { s.p.x = -S.ROOM_X + rest; s.v.x = Math.abs(s.v.x) * 0.3; }
    if (s.p.x > S.ROOM_X - rest) { s.p.x = S.ROOM_X - rest; s.v.x = -Math.abs(s.v.x) * 0.3; }
    // 棚
    if (s.p.y < 2.3) for (const sh of nearShelves(s.p.x)) {
      const n = sphereShelf(s.p, rest + 0.004, sh);
      if (n) {
        const vn = s.v.dot(n);
        if (vn < 0) { s.v.addScaledVector(n, -1.3 * vn); s.v.multiplyScalar(0.6); s.w.multiplyScalar(0.5); }
        contact = true;
        if (n.y > 0.6) { s.onShelf = sh; s.onFloor = false; }
      }
    }
    // 隣の器を揺らす（連鎖の1段目）
    if (s.age < 2.5 && s.v.lengthSq() > 0.36) {
      for (const it of M.items) {
        if (it.station !== s.station || it.id === s.src || (it.state !== 'STAND' && it.state !== 'WOBBLE')) continue;
        if (Math.abs(it.e0.x - s.p.x) > it.cr + 0.1) continue;
        closestOnSeg(s.p, it.e0, it.e1, tv2);
        const d = s.p.distanceTo(tv2);
        if (d < it.cr + 0.006) {
          const rel = s.v.length();
          tv.copy(s.p).sub(tv2).divideScalar(d || 1);
          const vn = s.v.dot(tv);
          if (vn < 0) {
            tv3.copy(s.v); tv3.y = 0;
            const dw = M.C.CHAIN_K * s.m * rel / it.mass;
            M.push(it, tv3, dw, s.depth, s.src);
            M.events.push({ type: 'chain', from: M.items[s.src], to: it, kind: 'shard', dw: dw });
            s.v.addScaledVector(tv, -1.3 * vn); s.v.multiplyScalar(0.5);
          }
          s.p.copy(tv2).addScaledVector(tv, it.cr + 0.007);
        }
      }
    }
    // 眠る
    if (contact && s.v.lengthSq() < 0.05) s.restT += dt; else s.restT = 0;
    if (s.restT > 0.18 || s.age > 7) { sleepShard(s); list.splice(k, 1); continue; }
    s.mesh.position.copy(s.p);
  }
}
function sleepShard(s) {
  // 平らに寝かせる
  tv.copy(s.nLocal).applyQuaternion(s.q);
  const target = tv.y >= 0 ? UP : tv2.set(0, -1, 0);
  tq.setFromUnitVectors(tv.normalize(), target);
  s.q.premultiply(tq);
  if (s.onShelf) {
    s.mesh.position.copy(s.p); s.mesh.quaternion.copy(s.q);
    s.onShelf.group.attach(s.mesh);
    s.onShelf.boardShards.push(s);
    return;
  }
  // 山を積んでから、その上に破片を載せる
  const h0 = M.pileHeight(s.p.x, s.p.z);
  if (s.p.y < h0 + 0.08) {
    M.deposit(s.p.x, s.p.z, s.area * M.C.BULK);
    s.p.y = M.pileHeight(s.p.x, s.p.z) + s.t * 0.5 + 0.004;
  }
  s.mesh.position.copy(s.p); s.mesh.quaternion.copy(s.q);
  if (mergeShard(s)) { M.scene.remove(s.mesh); s.mesh.geometry.dispose(); }
}
M.wakeShelfShards = function (sh, vel) {
  for (const s of sh.boardShards) {
    M.scene.attach(s.mesh);
    s.p = s.mesh.position; s.q = s.mesh.quaternion;
    s.v = new V3(vel.x + (M.rnd() - 0.5) * 0.6, vel.y + M.rnd() * 0.8, vel.z + M.rnd() * 0.8);
    s.w = new V3(M.rnd() - 0.5, M.rnd() - 0.5, M.rnd() - 0.5).multiplyScalar(14);
    s.restT = 0; s.age = 0; s.onShelf = null; s.onFloor = false;
    M.shards.push(s);
  }
  sh.boardShards = [];
};

// ------------------------------------------------------------ 棚ごと（段階3）
M.shelfImpulse = function (sh, J, tool) {
  if (sh.st.kind !== 'tall' || sh.state === 'TOPPLE' || sh.state === 'LYING' || sh.state === 'ROCK') return null;
  const C = M.C;
  let outcome, peak = 0, falls = 0;
  if (J >= C.J_TOPPLE) {
    outcome = 'SHELF_TOPPLED';
    sh.state = 'TOPPLE'; sh.omega = 0.95; sh.released = false;
  } else if (J >= C.J_ROCK) {
    outcome = 'SHELF_ROCKED';
    peak = 0.03 + 0.13 * (J - C.J_ROCK) / (C.J_TOPPLE - C.J_ROCK);
    const bc = Math.atan2(sh.depth / 2, sh.height / 2), L = Math.hypot(sh.depth / 2, sh.height / 2), g = G / L;
    sh.state = 'ROCK'; sh.rockPeak = peak; sh.bounces = 0;
    sh.omega = Math.sqrt(2 * g * (bc * peak - peak * peak / 2));
    for (const it of M.items) {
      if (it.shelf !== sh || (it.state !== 'STAND' && it.state !== 'WOBBLE')) continue;
      const ratio = (it.base.y + it.cgH) / sh.height;
      it.rockFall = peak * ratio >= C.SLIP;
      if (it.rockFall) falls++;
    }
  } else {
    outcome = 'SHELF_STILL';
    sh.shiver = 0.25;
  }
  const rec = { t: +M.time.toFixed(3), tool: tool, J: +J.toFixed(3), J_ROCK: C.J_ROCK, J_TOPPLE: C.J_TOPPLE, outcome: outcome, peak: +peak.toFixed(4), falls: falls };
  M.shelfLog.push(rec);
  M.events.push({ type: 'shelf', outcome: outcome, shelf: sh, J: J });
  return outcome;
};
function stepShelf(sh, dt) {
  if (sh.shiver > 0) { sh.shiver -= dt; sh.group.position.x = sh.st.x + Math.sin(M.time * 90) * 0.003 * sh.shiver * 4; if (sh.shiver <= 0) sh.group.position.x = sh.st.x; }
  if (sh.state !== 'ROCK' && sh.state !== 'TOPPLE') return false;
  const bc = Math.atan2(sh.depth / 2, sh.height / 2), L = Math.hypot(sh.depth / 2, sh.height / 2), g = G / L;
  if (sh.state === 'ROCK') {
    const acc = sh.beta < bc ? -g * (bc - sh.beta) : g * (sh.beta - bc);
    sh.omega += acc * dt; sh.beta += sh.omega * dt;
    // 上段から落とす
    if (sh.beta > sh.rockPeak * 0.55) {
      for (const it of M.items) {
        if (it.shelf !== sh || !it.rockFall || (it.state !== 'STAND' && it.state !== 'WOBBLE')) continue;
        it.rockFall = false;
        const hgt = it.base.y + it.cgH;
        it.chainDepth = Math.max(it.chainDepth, 1);
        it.om = 3;
        startFall(it, new V3((M.rnd() - 0.5) * 0.4, 0.2 + M.rnd() * 0.3, 0.6 + hgt * 0.55 + M.rnd() * 0.5));
        M.events.push({ type: 'chain', from: null, to: it, kind: 'rock' });
      }
    }
    if (sh.beta < 0) {
      sh.beta = 0; sh.omega = -sh.omega * 0.35; sh.bounces++;
      M.events.push({ type: 'thud', shelf: sh, v: sh.omega });
      if (sh.omega < 0.04 || sh.bounces > 4) { sh.omega = 0; sh.state = 'STAND'; }
    }
  } else {
    sh.omega += (g * Math.sin(Math.max(0.02, sh.beta - bc)) + 0.4) * dt;
    sh.beta += sh.omega * dt;
    if (!sh.released && sh.beta > 0.09) {
      sh.released = true;
      for (const it of M.items) {
        if (it.shelf !== sh || it.state === 'BROKEN' || it.state === 'FALL') continue;
        const hgt = it.base.y + it.cgH;
        it.chainDepth = Math.max(it.chainDepth, 1);
        it.om = 3;
        startFall(it, new V3((M.rnd() - 0.5) * 0.5, 0.3 + M.rnd() * 0.4, sh.omega * hgt * 1.1 + 0.4 + M.rnd() * 0.6));
        M.events.push({ type: 'chain', from: null, to: it, kind: 'topple' });
      }
      M.wakeShelfShards(sh, new V3(0, 0.4, 1.4));
    }
    const lie = Math.PI / 2 - 0.02;
    if (sh.beta >= lie) {
      sh.beta = lie; sh.omega = 0; sh.state = 'LYING';
      M.events.push({ type: 'crash', shelf: sh });
      const c = new V3(sh.st.x, 0.2, sh.depth + sh.height * 0.6);
      M.emitDust(c, 90, 1.6, [0.75, 0.68, 0.6], 0.6, 1.8);
    }
  }
  sh.group.rotation.x = sh.beta;
  sh.group.updateMatrixWorld(true);
  sh.inv.copy(sh.group.matrixWorld).invert();
  sh.quat.setFromRotationMatrix(sh.group.matrixWorld);
  return true;
}

// ------------------------------------------------------------ 道具
M.spawnTool = function (type, mesh, p, station) {
  const T = S.TOOL[type];
  const t = { type: type, mesh: mesh, p: p.clone(), prev: p.clone(), v: new V3(), vel: new V3(), w: new V3(), r: type === 'bat' ? 0.09 : T.r, m: T.mass, held: true, free: false, asleep: false, restT: 0, age: 0, shelfHitT: -9, charge: 0 };
  t.station = station || 0; t.home = S.STATIONS[t.station].x;
  mesh.position.copy(p);
  M.scene.add(mesh);
  M.tools.push(t);
  return t;
};
// 持っている道具の移動（入力の結果）。当たり判定は棚の前の面に投影して行う
M.moveHeld = function (t, target, dt, st, sh) {
  t.prev.copy(t.p);
  const k = 1 - Math.exp(-dt * 38);
  t.p.lerp(target, k);
  tv.copy(t.p).sub(t.prev).divideScalar(Math.max(1e-4, dt));
  t.vel.lerp(tv, 0.5);
  t.age += dt;
  if (t.type === 'bat') {
    // バットは動く向きに振り抜く
    const sp = t.vel.length();
    const want = sp > 0.4 ? Math.atan2(-t.vel.x, t.vel.y) + Math.PI * 0.5 * Math.sign(t.vel.x || 1) * 0.0 : 0;
    t.batAng = t.batAng === undefined ? -0.6 : t.batAng;
    const dir2 = sp > 0.4 ? Math.atan2(t.vel.y, t.vel.x) : null;
    if (dir2 !== null) {
      // 先端は進む向きの後ろへ流れる（引きずる振り）
      let ta = dir2 + Math.PI;
      let d = ta - t.batAng; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      t.batAng += d * Math.min(1, dt * 9);
    }
    t.mesh.rotation.set(0, 0, t.batAng - Math.PI / 2);
  } else if (t.type === 'wave') {
    t.charge = Math.min(1, t.age / 1.4);
    const s = 1 + t.charge * 1.6;
    t.mesh.scale.setScalar(s);
    t.mesh.rotation.y += dt * 4; t.mesh.rotation.x += dt * 2.3;
  } else {
    // 転がり
    t.mesh.rotation.z -= (t.p.x - t.prev.x) / t.r;
    t.mesh.rotation.x += (t.p.z - t.prev.z) / t.r;
  }
  t.mesh.position.copy(t.p);
  if (t.type === 'wave') return;
  // 手元から指の下へ飛んでくる間は当てない
  if (t.age < 0.16) { t.vel.set(0, 0, 0); t.prev.copy(t.p); return; }
  // 当たり判定（前の位置から今の位置まで掃く）
  const speed = Math.min(9, t.vel.length());
  if (speed < 0.05) return;
  const steps = Math.max(1, Math.ceil(t.p.distanceTo(t.prev) / 0.025));
  for (let s = 1; s <= steps; s++) {
    tv2.lerpVectors(t.prev, t.p, s / steps);
    for (const it of M.items) {
      if (it.station !== st || it.state === 'BROKEN') continue;
      let d;
      if (t.type === 'bat') {
        const L = S.TOOL.bat.len;
        const ca = Math.cos(t.batAng), sa = Math.sin(t.batAng);
        const a0 = tv3.set(tv2.x + ca * 0.12, tv2.y + sa * 0.12, 0), a1 = { x: tv2.x + ca * L, y: tv2.y + sa * L };
        d = segSeg2D(a0, a1, it.e0, it.e1) - 0.035;
      } else if (t.type === 'bowl') {
        closestOnSeg(tv2, it.e0, it.e1, cp);
        d = tv2.distanceTo(cp) - t.r;
      } else {
        d = seg2D(tv2.x, tv2.y, it.e0.x, it.e0.y, it.e1.x, it.e1.y) - t.r;
      }
      if (d < it.cr * 0.95) M.hitItem(it, t.type, speed, t.vel, tv2);
    }
  }
  // ボウリングを手で棚の足元へ押しつけた場合
  if (t.type === 'bowl' && sh && sh.st.kind === 'tall') {
    const front = sh.depth + t.r;
    if (t.p.z < front && Math.abs(t.p.x - sh.st.x) < 0.95 && t.p.y < 0.4) {
      if (M.time - t.shelfHitT > 0.6 && t.vel.z < 0) { t.shelfHitT = M.time; M.shelfImpulse(sh, t.m * -t.vel.z, 'bowl'); }
      t.p.z = front;
    }
  }
};
M.release = function (t, vel) {
  t.held = false; t.free = true;
  t.v.copy(vel);
  if (t.type === 'bat') t.w.set((M.rnd() - 0.5) * 4, (M.rnd() - 0.5) * 4, -Math.sign(vel.x || 1) * Math.min(18, vel.length() * 3));
};
M.burst = function (p, charge, st) {
  const R = 0.3 + 0.6 * charge, V = 2.6 + 3.6 * charge;
  const mesh = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), S.toolMats.wave.clone());
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 8, 64), S.toolMats.waveRing.clone());
  mesh.add(shell); mesh.add(ring); mesh.position.copy(p); mesh.scale.setScalar(0.05);
  M.scene.add(mesh);
  M.waves.push({ mesh: mesh, shell: shell, ring: ring, t: 0, R: R });
  const hits = [];
  for (const it of M.items) {
    if (it.station !== st || it.state === 'BROKEN') continue;
    closestOnSeg(p, it.e0, it.e1, tv2);
    const d = Math.max(0, p.distanceTo(tv2) - it.cr);
    if (d < R) {
      const eff = V * Math.pow(1 - d / R, 0.7);
      tv.copy(tv2).sub(p); tv.y = 0;
      if (tv.lengthSq() < 1e-6) tv.set(0, 0, 1);
      hits.push([it, eff, tv.clone()]);
    }
  }
  for (const h of hits) M.hitItem(h[0], 'wave', h[1], h[2], h[0].e1);
  // 床や棚の破片も吹き飛ぶ
  for (const s of M.shards) {
    const d = s.p.distanceTo(p);
    if (d < R * 1.4) { tv.copy(s.p).sub(p).normalize(); s.v.addScaledVector(tv, V * (1 - d / (R * 1.4))); s.restT = 0; }
  }
  const sh = S.shelves[st];
  let shelfOutcome = null;
  if (sh.st.kind === 'tall') {
    const c = tv3.set(sh.st.x, 1.06, sh.depth * 0.5);
    const dS = p.distanceTo(c);
    const J = 4.5 * V * Math.max(0, 1 - dS / (R + 0.9));
    shelfOutcome = M.shelfImpulse(sh, J, 'wave');
  }
  M.emitDust(p, 30, 1.2, [0.7, 0.9, 1.0], 0.3, 0.6);
  M.events.push({ type: 'burst', p: p.clone(), R: R, V: V, charge: charge, hits: hits.length, shelf: shelfOutcome });
  M.log.push({ t: +M.time.toFixed(3), tool: 'wave', burst: true, charge: +charge.toFixed(3), R: +R.toFixed(3), V: +V.toFixed(3), hits: hits.length });
  return { R: R, V: V, hits: hits.length, shelf: shelfOutcome };
};
function stepWaves(dt) {
  for (let k = M.waves.length - 1; k >= 0; k--) {
    const w = M.waves[k];
    w.t += dt;
    const f = Math.min(1, w.t / 0.5);
    const s = w.R * (0.15 + 0.85 * (1 - Math.pow(1 - Math.min(1, w.t / 0.3), 3)));
    w.shell.scale.setScalar(s); w.ring.scale.setScalar(s * 1.15);
    w.ring.rotation.x = Math.PI / 2;
    w.shell.material.opacity = 0.7 * (1 - f) * (1 - f); w.ring.material.opacity = 1.0 * (1 - f);
    if (w.t > 0.55) { M.scene.remove(w.mesh); w.shell.geometry.dispose(); w.ring.geometry.dispose(); M.waves.splice(k, 1); }
  }
}
function stepTools(dt) {
  for (const t of M.tools) {
    if (!t.free || t.asleep) continue;
    t.age += dt;
    t.v.y -= G * dt;
    t.p.addScaledVector(t.v, dt);
    let ground = false;
    const h = M.pileHeight(t.p.x, t.p.z);
    if (t.p.y - t.r < h) {
      t.p.y = h + t.r;
      if (t.v.y < 0) {
        const imp = -t.v.y;
        t.v.y = imp * (t.type === 'bowl' ? 0.12 : 0.3);
        if (imp > 1.2) M.events.push({ type: 'toolLand', tool: t, v: imp });
      }
      const fr = (h > 0.03 ? 3.5 : 0.9) * dt;
      t.v.x *= 1 - fr; t.v.z *= 1 - fr;
      ground = true;
    }
    if (t.p.z < t.r) { t.p.z = t.r; t.v.z = Math.abs(t.v.z) * 0.3; }
    // 道具はその段階の持ち場から出ない（隣の棚には届かない）
    const bx0 = t.home - 2.0 + t.r, bx1 = t.home + 2.0 - t.r;
    if (t.p.x < bx0) { t.p.x = bx0; t.v.x = Math.abs(t.v.x) * 0.25; }
    if (t.p.x > bx1) { t.p.x = bx1; t.v.x = -Math.abs(t.v.x) * 0.25; }
    if (t.p.z > 5.5) { t.p.z = 5.5; t.v.z = -Math.abs(t.v.z) * 0.3; }
    for (const sh of nearShelves(t.p.x)) {
      const n = sphereShelf(t.p, t.r, sh);
      if (n) {
        const vn = t.v.dot(n);
        if (vn < 0) {
          if (t.type === 'bowl' && sh.st.kind === 'tall' && M.time - t.shelfHitT > 0.8) { t.shelfHitT = M.time; M.shelfImpulse(sh, t.m * -vn, 'bowl'); }
          t.v.addScaledVector(n, -1.3 * vn); t.v.multiplyScalar(0.8);
          if (-vn > 1) M.events.push({ type: 'toolWood', tool: t, v: -vn });
        }
        if (n.y > 0.6) ground = true;
      }
    }
    const sp = t.v.length();
    if (sp > 0.3) for (const it of M.items) {
      if (it.state === 'BROKEN' || it.station !== t.station || Math.abs(it.e0.x - t.p.x) > 0.6) continue;
      closestOnSeg(t.p, it.e0, it.e1, tv2);
      const d = t.p.distanceTo(tv2);
      if (d < t.r + it.cr) {
        const out = M.hitItem(it, t.type, sp, t.v, tv2);
        if (out === 'SHATTERED') t.v.multiplyScalar(0.78);
        else if (out) {
          tv.copy(t.p).sub(tv2).divideScalar(d || 1);
          const vn = t.v.dot(tv);
          if (vn < 0) t.v.addScaledVector(tv, -1.4 * vn);
          t.p.copy(tv2).addScaledVector(tv, t.r + it.cr + 0.002);
        }
      }
    }
    // 見た目の回転
    if (t.type === 'bat') {
      if (ground) {
        t.w.multiplyScalar(1 - 6 * dt);
        tq.setFromUnitVectors(tv.set(0, 1, 0).applyQuaternion(t.mesh.quaternion), tv2.set(1, 0, 0));
        tv.y = 0;
        const flat = new Q().setFromAxisAngle(tv3.set(0, 0, 1), Math.PI / 2).premultiply(tq2.setFromAxisAngle(UP, Math.atan2(t.v.z, t.v.x) * 0.3));
        t.mesh.quaternion.slerp(flat, Math.min(1, dt * 6));
      }
      const wl = t.w.length();
      if (wl > 1e-4) { tq.setFromAxisAngle(tv.copy(t.w).divideScalar(wl), wl * dt); t.mesh.quaternion.premultiply(tq); }
    } else if (ground) {
      tv.set(t.v.z, 0, -t.v.x).divideScalar(t.r);
      const wl = tv.length();
      if (wl > 1e-4) { tq.setFromAxisAngle(tv.divideScalar(wl), wl * dt); t.mesh.quaternion.premultiply(tq); }
    }
    t.mesh.position.copy(t.p);
    if (ground && sp < 0.06) t.restT += dt; else t.restT = 0;
    if (t.restT > 0.4 || t.age > 9) t.asleep = true;
  }
}

// ------------------------------------------------------------ まとめて進める
M.step = function (dt) {
  const n = dt > 0.02 ? 3 : 2, h = dt / n;
  for (const it of M.items) if (it.state !== 'BROKEN' && it.state !== 'FALL') itemEnds(it);
  for (let s = 0; s < n; s++) {
    M.time += h;
    for (const sh of S.shelves) {
      if (stepShelf(sh, h)) for (const it of M.items) if (it.shelf === sh && it.state !== 'BROKEN' && it.state !== 'FALL') itemEnds(it);
    }
    for (const it of M.items) if (it.state !== 'STAND' && it.state !== 'BROKEN') stepItem(it, h);
    stepShards(h);
    stepTools(h);
  }
  stepWaves(dt);
  stepFx(dt);
  refreshPile();
};
M.busy = function (st) {
  for (const it of M.items) if (it.station === st && (it.state === 'TIP' || it.state === 'FALL' || (it.state === 'WOBBLE' && Math.abs(it.om) > 0.05))) return true;
  for (const s of M.shards) if (s.station === st) return true;
  for (const t of M.tools) if (t.free && !t.asleep) return true;
  if (M.waves.length) return true;
  const sh = S.shelves[st];
  if (sh.state === 'ROCK' || sh.state === 'TOPPLE') return true;
  return false;
};
M.intact = function (st) {
  let n = 0;
  for (const it of M.items) if ((st === undefined || it.station === st) && it.state !== 'BROKEN') n++;
  return n;
};
})();
