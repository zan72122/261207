// Furniture-store bed showroom: oak floor, white walls with big windows, sheer curtains, plants.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { woodFloorTexture, wallTexture, backdropTexture, cloudsTexture, leafTexture, moteTexture } from './textures.js';

export const WALLZ = -1.45;
export const BAY = 3.0;
const WIN = { x0: -1.0, x1: 1.0, y0: 0.95, y1: 2.78 };
const CEIL = 3.4;

export class Room {
  constructor(scene) {
    this.scene = scene;
    this.t = 0;
    // floor
    const ft = woodFloorTexture();
    this.floorPeriod = 2.4;
    const FW = 36, FD = 9;
    ft.repeat.set(FW / this.floorPeriod, FD / this.floorPeriod);
    const floor = this.floor = new THREE.Mesh(new THREE.PlaneGeometry(FW, FD), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.42, envMapIntensity: 0.6 }));
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, WALLZ + FD / 2); floor.receiveShadow = true;
    scene.add(floor);
    // ceiling
    const ceil = this.ceil = new THREE.Mesh(new THREE.PlaneGeometry(FW, FD), new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 1 }));
    ceil.rotation.x = Math.PI / 2; ceil.position.set(0, CEIL, WALLZ + FD / 2); scene.add(ceil);
    // outside view (parallax layers)
    const bd = backdropTexture(); bd.repeat.set(1.4, 1);
    this.backdrop = new THREE.Mesh(new THREE.PlaneGeometry(36, 6), new THREE.MeshBasicMaterial({ map: bd, toneMapped: true }));
    this.backdrop.position.set(0, 2.2, WALLZ - 6);
    scene.add(this.backdrop);
    const cl = this.cloudTex = cloudsTexture(); cl.repeat.set(1.5, 1);
    this.clouds = new THREE.Mesh(new THREE.PlaneGeometry(36, 4.4), new THREE.MeshBasicMaterial({ map: cl, transparent: true, depthWrite: false }));
    this.clouds.position.set(0, 2.6, WALLZ - 5.9);
    scene.add(this.clouds);

    // shared materials
    this.wallTex = wallTexture();
    this.matWall = new THREE.MeshStandardMaterial({ map: this.wallTex, roughness: 0.95 });
    this.matFrame = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    this.matCurtain = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 1, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false });
    this.matPot = new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.35 });
    this.matSoil = new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 });
    this.matLeaf = new THREE.MeshStandardMaterial({ map: leafTexture(), roughness: 0.6, side: THREE.DoubleSide });
    this.matRod = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: 0.3, metalness: 0.8 });
    this.curtains = [];
    this.leaves = [];

    // dust motes in the sunlight
    const N = 110;
    const pos = new Float32Array(N * 3);
    this.motes = [];
    for (let i = 0; i < N; i++) {
      this.motes.push({ x: (Math.random() - 0.5) * 6, y: 0.3 + Math.random() * 2.8, z: -1.1 + Math.random() * 2.4, ph: Math.random() * 10 });
    }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.moteGeo = pg;
    this.moteMesh = new THREE.Points(pg, new THREE.PointsMaterial({ map: moteTexture(), size: 0.022, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xfff6dd }));
    this.moteMesh.frustumCulled = false;
    scene.add(this.moteMesh);
  }

  makeBay(parent) {
    const G = new THREE.Group();
    parent.add(G);
    const bucket = new Map();
    const stash = (m) => { m.updateMatrix(); const g = m.geometry.clone().applyMatrix4(m.matrix); if (g.index) { /* keep */ } (bucket.get(m.material) || bucket.set(m.material, []).get(m.material)).push(g); };
    const half = BAY / 2;
    const wallPiece = (x0, x1, y0, y1) => {
      const w = x1 - x0, h = y1 - y0;
      const geo = new THREE.PlaneGeometry(w, h);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (x0 + uv.getX(i) * w) / 2, (y0 + uv.getY(i) * h) / 2);
      const m = new THREE.Mesh(geo, this.matWall);
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, WALLZ);
      stash(m);
    };
    wallPiece(-half, WIN.x0, 0, CEIL);
    wallPiece(WIN.x1, half, 0, CEIL);
    wallPiece(WIN.x0, WIN.x1, 0, WIN.y0);
    wallPiece(WIN.x0, WIN.x1, WIN.y1, CEIL);
    // window reveal (wall thickness)
    const rev = (sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), this.matWall); m.position.set(x, y, z); stash(m); };
    rev(0.02, WIN.y1 - WIN.y0, 0.25, WIN.x0 - 0.01, (WIN.y0 + WIN.y1) / 2, WALLZ - 0.125);
    rev(0.02, WIN.y1 - WIN.y0, 0.25, WIN.x1 + 0.01, (WIN.y0 + WIN.y1) / 2, WALLZ - 0.125);
    rev(WIN.x1 - WIN.x0, 0.02, 0.25, 0, WIN.y1 + 0.01, WALLZ - 0.125);
    // frame
    const fr = (sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), this.matFrame); m.position.set(x, y, z); stash(m); };
    const zf = WALLZ - 0.2, H = WIN.y1 - WIN.y0, yc = (WIN.y0 + WIN.y1) / 2;
    fr(0.07, H, 0.08, WIN.x0 + 0.035, yc, zf);
    fr(0.07, H, 0.08, WIN.x1 - 0.035, yc, zf);
    fr(WIN.x1 - WIN.x0, 0.07, 0.08, 0, WIN.y1 - 0.035, zf);
    fr(WIN.x1 - WIN.x0, 0.07, 0.08, 0, WIN.y0 + 0.035, zf);
    fr(0.05, H, 0.07, 0, yc, zf);
    fr(WIN.x1 - WIN.x0, 0.04, 0.07, 0, WIN.y0 + H * 0.68, zf);
    // sill
    fr(WIN.x1 - WIN.x0 + 0.16, 0.04, 0.3, 0, WIN.y0 - 0.02, WALLZ - 0.08);
    // baseboard
    fr(BAY, 0.09, 0.02, 0, 0.045, WALLZ + 0.01);
    // curtain rod + curtains
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 2.9, 10), this.matRod);
    rod.rotation.z = Math.PI / 2; rod.position.set(0, WIN.y1 + 0.18, WALLZ + 0.12); G.add(rod);
    for (const s of [-1, 1]) {
      const geo = new THREE.PlaneGeometry(0.62, 2.55, 12, 18);
      const base = Float32Array.from(geo.attributes.position.array);
      const m = new THREE.Mesh(geo, this.matCurtain);
      m.position.set(s * 1.12, WIN.y1 + 0.17 - 1.275, WALLZ + 0.14);
      G.add(m);
      this.curtains.push({ m, base, s, ph: Math.random() * 10 });
    }
    // potted plant at the bay boundary
    const plant = new THREE.Group(); plant.position.set(half, 0, WALLZ + 0.38); G.add(plant);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.38, 24), this.matPot);
    pot.position.y = 0.19; pot.castShadow = true; pot.receiveShadow = true; plant.add(pot);
    const soil = new THREE.Mesh(new THREE.CircleGeometry(0.155, 20), this.matSoil); soil.rotation.x = -Math.PI / 2; soil.position.y = 0.36; plant.add(soil);
    const shape = new THREE.Shape();
    shape.moveTo(-0.04, 0); shape.quadraticCurveTo(-0.055, 0.5, 0, 1); shape.quadraticCurveTo(0.055, 0.5, 0.04, 0); shape.closePath();
    const lg = new THREE.ShapeGeometry(shape, 12);
    for (let k = 0; k < 9; k++) {
      const leaf = new THREE.Mesh(lg, this.matLeaf);
      const a = (k / 9) * Math.PI * 2 + Math.random() * 0.4;
      const piv = new THREE.Group(); piv.position.set(Math.cos(a) * 0.05, 0.34, Math.sin(a) * 0.05); piv.rotation.y = -a;
      leaf.scale.set(1, 0.65 + Math.random() * 0.45, 1);
      leaf.rotation.z = (Math.random() - 0.5) * 0.2;
      piv.add(leaf); piv.rotation.x = 0; plant.add(piv);
      const tilt = 0.12 + Math.random() * 0.18;
      this.leaves.push({ piv, a, tilt, ph: Math.random() * 6, kick: 0 });
    }
    for (const [mat, list] of bucket) {
      const merged = mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)), false);
      const m = new THREE.Mesh(merged, mat);
      m.receiveShadow = true;
      G.add(m);
    }
    return G;
  }

  shake(amount) { for (const l of this.leaves) l.kick = Math.max(l.kick, amount); }

  update(dt, camX) {
    this.t += dt; const t = this.t;
    const snap = Math.round(camX / this.floorPeriod) * this.floorPeriod;
    this.floor.position.x = snap; this.ceil.position.x = snap;
    this.backdrop.position.x = camX * 0.82;
    this.clouds.position.x = camX * 0.84;
    this.cloudTex.offset.x = (t * 0.0035) % 1;
    for (const c of this.curtains) {
      const pa = c.m.geometry.attributes.position; const arr = pa.array, b = c.base;
      for (let i = 0; i < pa.count; i++) {
        const x = b[i * 3], y = b[i * 3 + 1];
        const down = (1.275 - y) / 2.55; // 0 top .. 1 bottom
        const pleat = Math.sin(x * 26 + c.s) * 0.035;
        const breeze = Math.sin(t * 0.9 + c.ph + y * 1.4) * 0.05 * down * down + Math.sin(t * 2.1 + x * 5 + c.ph) * 0.012 * down;
        arr[i * 3 + 2] = pleat + breeze + 0.02 * down;
        arr[i * 3] = x + Math.sin(t * 0.7 + c.ph) * 0.03 * down * down;
      }
      pa.needsUpdate = true;
      c.m.geometry.computeVertexNormals();
    }
    for (const l of this.leaves) {
      l.kick *= Math.exp(-dt * 2.5);
      const sway = Math.sin(t * 1.2 + l.ph) * 0.015 + Math.sin(t * 9 + l.ph) * l.kick * 0.12;
      l.piv.rotation.x = l.tilt + sway;
    }
    const pos = this.moteGeo.attributes.position.array;
    for (let i = 0; i < this.motes.length; i++) {
      const m = this.motes[i];
      m.y += Math.sin(t * 0.3 + m.ph) * 0.02 * dt + 0.008 * dt;
      m.x += Math.cos(t * 0.23 + m.ph) * 0.03 * dt;
      if (m.y > 3.1) m.y = 0.3;
      let rx = ((m.x - camX) % 6 + 9) % 6 - 3;
      pos[i * 3] = camX + rx; pos[i * 3 + 1] = m.y; pos[i * 3 + 2] = m.z;
    }
    this.moteGeo.attributes.position.needsUpdate = true;
  }
}
