// Beds: soft-body mattress surface (height field), frames, rugs.
import * as THREE from 'three';
import {
  topTexture, weaveBump, woodTexture, tuftTexture, rugTexture,
  FLUFFY_QUILT, AIR_TUBES, AIR_PILLOW,
} from './textures.js';

export const BED_TYPES = [
  {
    key: 'normal', L: 2.0, W: 1.25, base: 0.30, thick: 0.24,
    phys: { K: 220, zeta: 0.2, hMul: 1.0 },
    field: { c2: 3.5, k: 700, d: 20, vol: 0.0, R: 0.28, sag: 0.3 },
    featherAmt: 1.0, sideColor: 0xf4f6f8, duvetColor: 0xffd979, duvetFrom: 0.44, sideRough: 0.85,
    pillows: [
      { x: -0.70, z: -0.02, sx: 0.40, sy: 0.14, sz: 0.66, tex: 'pWhite' },
      { x: -0.46, z: 0.36, sx: 0.32, sy: 0.12, sz: 0.32, tex: 'pYellow', rotY: 0.3 },
    ],
  },
  {
    key: 'water', L: 2.0, W: 1.25, base: 0.27, thick: 0.29,
    phys: { K: 240, zeta: 0.26, hMul: 0.95 },
    field: { c2: 3.0, k: 30, d: 1.6, edge: 14, nu: 0.006, vol: 1.0, R: 0.38, sag: 0.0, cap: 0.06 },
    featherAmt: 0.35, sideColor: 0x2f86c4, duvetColor: null, sideRough: 0.2,
    pillows: [
      { x: -0.70, z: 0.0, sx: 0.40, sy: 0.13, sz: 0.66, tex: 'pBlue' },
    ],
  },
  {
    key: 'fluffy', L: 2.0, W: 1.25, base: 0.30, thick: 0.40,
    phys: { K: 120, zeta: 0.5, hMul: 0.85 },
    field: { c2: 0.5, k: 22, d: 60, vol: 0.0, R: 0.26, sag: 0.22 },
    featherAmt: 2.6, sideColor: 0xfffaf6, duvetColor: 0xfbe4ea, duvetFrom: 0.2, sideRough: 0.95,
    pillows: [
      { x: -0.72, z: -0.26, sx: 0.40, sy: 0.16, sz: 0.56, tex: 'pLace' },
      { x: -0.72, z: 0.30, sx: 0.40, sy: 0.16, sz: 0.56, tex: 'pLace' },
      { x: -0.48, z: 0.05, sx: 0.30, sy: 0.13, sz: 0.30, tex: 'pPink', rotY: -0.25 },
    ],
  },
  {
    key: 'air', L: 2.0, W: 1.25, base: 0.0, thick: 0.46,
    phys: { K: 250, zeta: 0.07, hMul: 1.3 },
    field: { c2: 6, k: 220, d: 7, edge: 10, nu: 0.003, vol: 0.5, R: 0.34, sag: 0.35, cap: 0.06 },
    featherAmt: 0.6, sideColor: 0x8fae86, duvetColor: null, sideRough: 0.35,
    pillows: [
      { x: -0.40, z: 0.30, sx: 0.34, sy: 0.13, sz: 0.34, tex: 'pOrange', rotY: 0.2 },
    ],
  },
];

const NX = 60, NZ = 36;

function smoothstep(a, b, x) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

function restShape(type, x, z) {
  const { L, W } = type;
  let y = 0;
  const e = Math.min(L / 2 - Math.abs(x), W / 2 - Math.abs(z));
  if (e < 0.08) y -= 0.045 * Math.pow(1 - e / 0.08, 2);
  const u = x / L + 0.5;
  if (type.key === 'normal') {
    const d0 = type.duvetFrom;
    const xd = (d0 - 0.5) * L;
    y += 0.055 * smoothstep(xd - 0.01, xd + 0.05, x);
    y += 0.018 * Math.exp(-Math.pow((x - (xd + 0.07)) / 0.04, 2)); // cuff roll
  } else if (type.key === 'fluffy') {
    const xd = (type.duvetFrom - 0.5) * L;
    const s = FLUFFY_QUILT;
    const a = (x + z) / s, b = (x - z) / s;
    const q = Math.pow(Math.sin(Math.PI * a) * Math.sin(Math.PI * b), 2);
    y += smoothstep(xd - 0.02, xd + 0.08, x) * (0.06 + 0.035 * q);
  } else if (type.key === 'air') {
    const t = (z / W + 0.5) * AIR_TUBES;
    const tube = 0.5 - 0.5 * Math.cos(2 * Math.PI * t);
    const xp = (AIR_PILLOW - 0.5) * L;
    y += 0.022 * Math.sqrt(tube) * smoothstep(xp, xp + 0.05, x);
    y += 0.085 * (1 - smoothstep(xp - 0.06, xp + 0.01, x)) * (0.85 + 0.15 * Math.sqrt(tube));
  } else if (type.key === 'water') {
    y += 0.01 * (1 - Math.pow(x / (L / 2), 2)) * (1 - Math.pow(z / (W / 2), 2));
  }
  return y;
}

// ---------- shared materials ----------
let SH = null;
function shared() {
  if (SH) return SH;
  SH = {
    weave: weaveBump(),
    walnut: woodTexture([26, 42, 36], 9),
    cherry: woodTexture([14, 46, 30], 19),
    tuft: tuftTexture('#efd2cf', '#c99c9a'),
    velvet: tuftTexture('#efd2cf', '#efd2cf'),
  };
  SH.weave.repeat.set(1, 1);
  SH.matWalnut = new THREE.MeshStandardMaterial({ map: SH.walnut, roughness: 0.55, color: 0xffffff });
  SH.matCherry = new THREE.MeshStandardMaterial({ map: SH.cherry, roughness: 0.45 });
  SH.matTuft = new THREE.MeshStandardMaterial({ map: SH.tuft, roughness: 0.95 });
  SH.matVelvet = new THREE.MeshStandardMaterial({ color: 0xedd0cd, roughness: 0.95 });
  SH.matGold = new THREE.MeshStandardMaterial({ color: 0xd9b45a, roughness: 0.3, metalness: 0.9 });
  SH.matPad = new THREE.MeshStandardMaterial({ color: 0x5b3a2a, roughness: 0.4 });
  SH.matDark = new THREE.MeshStandardMaterial({ color: 0x4a4f55, roughness: 0.45 });
  return SH;
}

export class Field {
  constructor(type) {
    this.type = type;
    this.nx = NX; this.nz = NZ;
    this.dx = type.L / (NX - 1); this.dz = type.W / (NZ - 1);
    const N = NX * NZ;
    this.u = new Float32Array(N); this.v = new Float32Array(N); this.a = new Float32Array(N);
    this.rest = new Float32Array(N); this.pin = new Uint8Array(N); this.damp = new Float32Array(N);
    this.top = type.base + type.thick;
    const fp = type.field;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const x = -type.L / 2 + i * this.dx, z = -type.W / 2 + j * this.dz;
      this.rest[j * NX + i] = restShape(type, x, z);
      // sponge near the walls so reflected waves die down instead of piling up in corners
      const e = Math.min(type.L / 2 - Math.abs(x), type.W / 2 - Math.abs(z));
      const sp = Math.max(0, 1 - e / 0.22);
      this.damp[j * NX + i] = fp.d + (fp.edge || 0) * sp * sp;
    }
    this.presses = [];
    this.energy = 0; this.disp = 0;
    this.awake = 0;
  }
  reset() { this.u.fill(0); this.v.fill(0); this.awake = 0; this.energy = 0; this.disp = 0; }
  press(lx, lz, depth, R, vel) {
    this.presses.push({ lx, lz, depth, R, vel });
  }
  step(h) {
    const { nx, nz, u, v, a, pin, damp } = this;
    const p = this.type.field;
    const ix2 = p.c2 / (this.dx * this.dx), iz2 = p.c2 / (this.dz * this.dz);
    const k = p.k, d = p.d, nu = p.nu || 0;
    const vx2 = 1 / (this.dx * this.dx), vz2 = 1 / (this.dz * this.dz);
    const N0 = nx * nz;
    let meanU = 0;
    if (p.vol) { for (let idx = 0; idx < N0; idx++) meanU += u[idx]; meanU /= N0; }
    const press = -p.vol * 520 * meanU;
    for (let j = 0; j < nz; j++) {
      const row = j * nx;
      const rb = j > 0 ? row - nx : row + nx, rf = j < nz - 1 ? row + nx : row - nx;
      for (let i = 0; i < nx; i++) {
        const idx = row + i, uc = u[idx];
        const ul = u[i > 0 ? idx - 1 : idx + 1], ur = u[i < nx - 1 ? idx + 1 : idx - 1];
        const ub = u[rb + i], uf = u[rf + i];
        let acc = ix2 * (ul + ur - 2 * uc) + iz2 * (ub + uf - 2 * uc) - k * uc - damp[idx] * v[idx];
        if (nu) {
          const vc = v[idx];
          acc += nu * (vx2 * (v[i > 0 ? idx - 1 : idx + 1] + v[i < nx - 1 ? idx + 1 : idx - 1] - 2 * vc) + vz2 * (v[rb + i] + v[rf + i] - 2 * vc));
        }
        a[idx] = acc + press;
      }
    }
    const N = N0;
    const cap = p.cap || 0.1;
    let en = 0, ds = 0;
    for (let idx = 0; idx < N; idx++) {
      const vv = v[idx] + a[idx] * h;
      let uu = u[idx] + vv * h;
      if (uu > cap) { uu = cap + (uu - cap) * 0.6; v[idx] = vv * 0.6; } else v[idx] = vv;
      u[idx] = uu; en += vv * vv; ds += uu * uu;
    }
    this.energy = Math.sqrt(en / N);
    this.disp = Math.sqrt(ds / N);
    // contact constraints (feet / finger)
    if (this.presses.length || this.hadPins) pin.fill(0);
    this.hadPins = false;
    if (this.presses.length) {
      for (const pr of this.presses) {
        const ci = (pr.lx + this.type.L / 2) / this.dx, cj = (pr.lz + this.type.W / 2) / this.dz;
        const ri = Math.ceil((pr.R * 2.2) / this.dx), rj = Math.ceil((pr.R * 2.2) / this.dz);
        const i0 = Math.max(0, Math.floor(ci - ri)), i1 = Math.min(nx - 1, Math.ceil(ci + ri));
        const j0 = Math.max(0, Math.floor(cj - rj)), j1 = Math.min(nz - 1, Math.ceil(cj + rj));
        const iR2 = 1 / (pr.R * pr.R);
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const dxw = (i - ci) * this.dx, dzw = (j - cj) * this.dz;
          const r2 = dxw * dxw + dzw * dzw;
          const target = -pr.depth * Math.exp(-r2 * iR2);
          if (target > -0.002) continue;
          const idx = j * nx + i;
          if (u[idx] > target) {
            u[idx] = target; if (v[idx] > pr.vel) v[idx] = pr.vel;
            pin[idx] = 1; this.hadPins = true;
          }
        }
      }
      this.awake = 2.0;
    }
  }
  sample(arr, lx, lz) {
    let fi = (lx + this.type.L / 2) / this.dx, fj = (lz + this.type.W / 2) / this.dz;
    fi = Math.min(this.nx - 1.001, Math.max(0, fi)); fj = Math.min(this.nz - 1.001, Math.max(0, fj));
    const i = fi | 0, j = fj | 0, tx = fi - i, tz = fj - j;
    const n = this.nx, idx = j * n + i;
    return (arr[idx] * (1 - tx) + arr[idx + 1] * tx) * (1 - tz) + (arr[idx + n] * (1 - tx) + arr[idx + n + 1] * tx) * tz;
  }
  heightAt(lx, lz) { return this.top + this.sample(this.rest, lx, lz) + this.sample(this.u, lx, lz); }
  restAt(lx, lz) { return this.top + this.sample(this.rest, lx, lz); }
  velAt(lx, lz) { return this.sample(this.v, lx, lz); }
  inside(lx, lz, margin = 0) { return Math.abs(lx) < this.type.L / 2 - margin && Math.abs(lz) < this.type.W / 2 - margin; }
}

export class Bed {
  constructor(typeIndex, scene) {
    const type = BED_TYPES[typeIndex];
    this.type = type; this.typeIndex = typeIndex;
    this.group = new THREE.Group();
    this.field = new Field(type);
    this.index = typeIndex;
    this.buildMattress();
    this.buildFrame();
    this.buildRug();
    scene.add(this.group);
  }
  get x() { return this.group.position.x; }

  buildMattress() {
    const { type, field } = this;
    const sh = shared();
    const N = NX * NZ;
    const pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), uv1 = new Float32Array(N * 2), col = new Float32Array(N * 3);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const idx = j * NX + i;
      const x = -type.L / 2 + i * field.dx, z = -type.W / 2 + j * field.dz;
      pos[idx * 3] = x; pos[idx * 3 + 1] = field.top + field.rest[idx]; pos[idx * 3 + 2] = z;
      uv[idx * 2] = i / (NX - 1); uv[idx * 2 + 1] = 1 - j / (NZ - 1);
      uv1[idx * 2] = x * 9; uv1[idx * 2 + 1] = z * 9;
      col[idx * 3] = col[idx * 3 + 1] = col[idx * 3 + 2] = 1;
    }
    const indices = [];
    for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) {
      const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setAttribute('uv1', new THREE.BufferAttribute(uv1, 2));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(indices);
    g.computeVertexNormals();
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, field.top, 0), 1.4);
    const map = topTexture(type.key, type.L, type.W);
    const bump = sh.weave.clone(); bump.channel = 1; bump.needsUpdate = true;
    let mat;
    if (type.key === 'water') {
      mat = new THREE.MeshPhysicalMaterial({ map, vertexColors: true, roughness: 0.12, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
    } else if (type.key === 'air') {
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.95, bumpMap: bump, bumpScale: 1.5 });
    } else {
      mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.92, bumpMap: bump, bumpScale: 2.0 });
    }
    this.top = new THREE.Mesh(g, mat);
    this.top.receiveShadow = true; this.top.castShadow = true;
    this.top.userData.bed = this;
    this.group.add(this.top);

    // sides: perimeter ring of the top grid, 3 rows down to the base
    const ring = [];
    for (let i = 0; i < NX; i++) ring.push([i, 0]);
    for (let j = 1; j < NZ; j++) ring.push([NX - 1, j]);
    for (let i = NX - 2; i >= 0; i--) ring.push([i, NZ - 1]);
    for (let j = NZ - 2; j >= 1; j--) ring.push([0, j]);
    ring.push([0, 0]);
    this.ring = ring.map(([i, j]) => j * NX + i);
    const R = ring.length, ROWS = 4;
    const spos = new Float32Array(R * ROWS * 3), scol = new Float32Array(R * ROWS * 3);
    this.ringOut = [];
    const sideC = new THREE.Color(type.sideColor), duvC = type.duvetColor != null ? new THREE.Color(type.duvetColor) : null;
    for (let r = 0; r < R; r++) {
      const [i, j] = ring[r];
      const ox = i === 0 ? -1 : i === NX - 1 ? 1 : 0, oz = j === 0 ? -1 : j === NZ - 1 ? 1 : 0;
      this.ringOut.push([ox, oz]);
      const x = -type.L / 2 + i * field.dx;
      const inDuvet = duvC && (x / type.L + 0.5) > type.duvetFrom + 0.02;
      for (let row = 0; row < ROWS; row++) {
        const c = inDuvet && row < 3 ? duvC : sideC;
        const k = (r * ROWS + row) * 3;
        scol[k] = c.r; scol[k + 1] = c.g; scol[k + 2] = c.b;
      }
    }
    const sidx = [];
    for (let r = 0; r < R - 1; r++) for (let row = 0; row < ROWS - 1; row++) {
      const a = r * ROWS + row, b = a + 1, c = a + ROWS, d = c + 1;
      sidx.push(a, c, b, c, d, b);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(spos, 3).setUsage(THREE.DynamicDrawUsage));
    sg.setAttribute('color', new THREE.BufferAttribute(scol, 3));
    sg.setIndex(sidx);
    sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, field.top, 0), 1.6);
    const smat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: type.sideRough, envMapIntensity: type.key === 'air' ? 1.0 : 0.4 });
    this.side = new THREE.Mesh(sg, smat);
    this.side.receiveShadow = true; this.side.castShadow = true;
    this.group.add(this.side);
    this.ROWS = ROWS;
    this.updateMesh(true);
  }

  updateMesh(force = false) {
    const f = this.field;
    if (!force && f.awake <= 0) return;
    const pos = this.top.geometry.attributes.position.array;
    const N = NX * NZ;
    for (let idx = 0; idx < N; idx++) pos[idx * 3 + 1] = f.top + f.rest[idx] + f.u[idx];
    const col = this.top.geometry.attributes.color.array;
    if (this.type.key === 'water') {
      for (let idx = 0; idx < N; idx++) {
        const c = Math.min(1.25, Math.max(0.55, 1 + f.u[idx] * 3.2));
        col[idx * 3] = c * 0.96; col[idx * 3 + 1] = c; col[idx * 3 + 2] = Math.min(1.2, c * 1.04);
      }
    } else {
      // soft occlusion: deep pockets in the fabric get a little less light
      const ao = this.type.key === 'fluffy' ? 2.2 : 1.3;
      for (let idx = 0; idx < N; idx++) {
        const uu = f.u[idx];
        const c = uu < 0 ? Math.max(0.6, 1 + uu * ao) : 1;
        col[idx * 3] = c; col[idx * 3 + 1] = c * (0.985 + 0.015 * c); col[idx * 3 + 2] = c * (0.97 + 0.03 * c);
      }
    }
    this.top.geometry.attributes.color.needsUpdate = true;
    this.top.geometry.attributes.position.needsUpdate = true;
    this.top.geometry.computeVertexNormals();
    // sides
    const sp = this.side.geometry.attributes.position.array;
    const base = this.type.base, ROWS = this.ROWS;
    for (let r = 0; r < this.ring.length; r++) {
      const idx = this.ring[r];
      const x = pos[idx * 3], y = pos[idx * 3 + 1], z = pos[idx * 3 + 2];
      const [ox, oz] = this.ringOut[r];
      const fr = [0, 0.35, 0.8, 1], bul = [0, 0.016, 0.012, 0.004];
      for (let row = 0; row < ROWS; row++) {
        const k = (r * ROWS + row) * 3;
        sp[k] = x + ox * bul[row];
        sp[k + 1] = row === 0 ? y : y + (base - y) * fr[row];
        sp[k + 2] = z + oz * bul[row];
      }
    }
    this.side.geometry.attributes.position.needsUpdate = true;
    this.side.geometry.computeVertexNormals();
  }

  buildFrame() {
    const { type } = this;
    const sh = shared();
    const G = this.group;
    const L = type.L, W = type.W;
    const box = (sx, sy, sz, mat, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mat);
      m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; G.add(m); return m;
    };
    if (type.key === 'normal') {
      box(L + 0.08, 0.16, W + 0.06, sh.matWalnut, 0, type.base - 0.08, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(0.07, 0.14, 0.07, sh.matWalnut, sx * (L / 2 - 0.02), 0.07, sz * (W / 2 - 0.01));
      box(0.05, 0.92, W + 0.1, sh.matWalnut, -L / 2 - 0.065, 0.14 + 0.46, 0);
      box(0.09, 0.045, W + 0.16, sh.matWalnut, -L / 2 - 0.065, 1.08, 0);
      box(0.045, 0.3, W + 0.06, sh.matWalnut, L / 2 + 0.06, 0.29, 0);
    } else if (type.key === 'water') {
      const top = type.base + type.thick + 0.012;
      box(L + 0.06, type.base, W + 0.06, sh.matCherry, 0, type.base / 2, 0);
      const t = 0.07, hgt = top;
      box(L + 2 * t + 0.02, hgt, t, sh.matCherry, 0, hgt / 2, W / 2 + t / 2 + 0.005);
      box(L + 2 * t + 0.02, hgt, t, sh.matCherry, 0, hgt / 2, -W / 2 - t / 2 - 0.005);
      box(t, hgt, W + 0.02, sh.matCherry, L / 2 + t / 2 + 0.005, hgt / 2, 0);
      box(t, hgt, W + 0.02, sh.matCherry, -L / 2 - t / 2 - 0.005, hgt / 2, 0);
      // padded caps on the rails
      const capGeoX = new THREE.CylinderGeometry(0.042, 0.042, L + 2 * t + 0.04, 16); capGeoX.rotateZ(Math.PI / 2);
      const capGeoZ = new THREE.CylinderGeometry(0.042, 0.042, W + 2 * t + 0.02, 16); capGeoZ.rotateX(Math.PI / 2);
      for (const sz of [-1, 1]) { const m = new THREE.Mesh(capGeoX, sh.matPad); m.position.set(0, top + 0.01, sz * (W / 2 + t / 2)); m.castShadow = true; G.add(m); }
      for (const sx of [-1, 1]) { const m = new THREE.Mesh(capGeoZ, sh.matPad); m.position.set(sx * (L / 2 + t / 2), top + 0.01, 0); m.castShadow = true; G.add(m); }
      // bookcase headboard
      box(0.24, 0.95, W + 0.26, sh.matCherry, -L / 2 - t - 0.13, 0.475, 0);
      box(0.2, 0.02, W + 0.1, sh.matDark, -L / 2 - t - 0.11, 0.72, 0);
    } else if (type.key === 'fluffy') {
      box(L + 0.06, 0.24, W + 0.06, sh.matVelvet, 0, type.base - 0.12, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.06, 12), sh.matGold);
        leg.position.set(sx * (L / 2 - 0.04), 0.03, sz * (W / 2 - 0.04)); G.add(leg);
      }
      const hb = box(0.1, 1.05, W + 0.24, sh.matTuft, -L / 2 - 0.08, 0.06 + 0.525, 0);
      sh.tuft.repeat.set(1, 1);
      hb.material = sh.matTuft;
      const arch = new THREE.CylinderGeometry((W + 0.24) / 2, (W + 0.24) / 2, 0.1, 40, 1, false, 0, Math.PI);
      arch.rotateZ(Math.PI / 2); arch.rotateX(Math.PI / 2);
      const am = new THREE.Mesh(arch, sh.matTuft);
      am.scale.set(1, 0.42, 1); am.position.set(-L / 2 - 0.08, 1.11, 0); am.castShadow = true; G.add(am);
    } else if (type.key === 'air') {
      // little electric pump with hose
      const pump = box(0.2, 0.13, 0.15, sh.matDark, -L / 2 - 0.25, 0.065, 0.32);
      pump.material = new THREE.MeshStandardMaterial({ color: 0x3d6fb3, roughness: 0.4 });
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-L / 2 - 0.15, 0.06, 0.32), new THREE.Vector3(-L / 2 - 0.08, 0.04, 0.42),
        new THREE.Vector3(-L / 2 + 0.02, 0.06, 0.5), new THREE.Vector3(-L / 2 + 0.06, 0.2, W / 2 + 0.02),
      ]);
      const hose = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.018, 8), new THREE.MeshStandardMaterial({ color: 0x333a40, roughness: 0.5 }));
      hose.castShadow = true; G.add(hose);
    }
  }

  buildRug() {
    const { type } = this;
    const tex = rugTexture(type.key);
    let geo;
    if (type.key === 'fluffy') { geo = new THREE.CircleGeometry(1.5, 48); }
    else geo = new THREE.PlaneGeometry(type.L + 0.85, type.W + 1.2);
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 1, polygonOffset: true, polygonOffsetFactor: -1 - this.typeIndex, polygonOffsetUnits: -1 - this.typeIndex }));
    m.position.set(0.05, 0.003 + this.typeIndex * 0.0015, 0.2); m.receiveShadow = true;
    if (type.key === 'fluffy') m.scale.set(0.97, 1, 0.9);
    this.group.add(m);
  }

  // world helpers
  local(xw, zw) { return [xw - this.group.position.x, zw - this.group.position.z]; }
  heightAtW(xw, zw) { return this.field.heightAt(xw - this.group.position.x, zw - this.group.position.z); }
  insideW(xw, zw, m = 0) { return this.field.inside(xw - this.group.position.x, zw - this.group.position.z, m); }
}
