import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';
import { ROOM } from './room.js';
import { makeBall, makeTeddy, makeBlock, BLOCK_COLORS } from './props.js';

function sh(o) {
  o.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return o;
}

function bx(w, h, d, mat, x, y, z, round = 0) {
  const g = round ? new RoundedBoxGeometry(w, h, d, 2, round) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

const BOOKS = ['#d9534f', '#f0ad4e', '#5bc0de', '#5cb85c', '#8e6fc9', '#f7f2e4'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 }));
const ply = new THREE.MeshStandardMaterial({ color: 0xe3c8a0, roughness: 0.6 });
const plyEdge = new THREE.MeshStandardMaterial({ color: 0xd2b184, roughness: 0.6 });

// 低い棚（開口が +x か -x を向く）
function cubby(len, h, dep, cols, rows, facing) {
  const g = new THREE.Group();
  const t = 0.022;
  g.add(bx(dep, t, len, ply, 0, h - t / 2, 0, 0.004));
  g.add(bx(dep, t, len, ply, 0, 0.04, 0));
  g.add(bx(dep, 0.04, len - 0.02, plyEdge, 0, 0.02, 0));
  for (let r = 1; r < rows; r++) g.add(bx(dep, t, len, ply, 0, 0.04 + ((h - 0.04) * r) / rows, 0));
  for (let c = 0; c <= cols; c++) g.add(bx(dep, h, t, ply, 0, h / 2, -len / 2 + (len * c) / cols));
  g.add(bx(0.01, h, len, plyEdge, -facing * (dep / 2 - 0.005), h / 2, 0));
  return sh(g);
}

export function buildFurniture(world) {
  const scene = new THREE.Group();
  world.add(scene);
  const { xL, xR, zB } = ROOM;
  const updaters = [];

  // ラグ
  const rug = new THREE.Mesh(
    new RoundedBoxGeometry(1.5, 0.01, 0.92, 2, 0.004),
    new THREE.MeshStandardMaterial({ map: T.rugTexture(), roughness: 1 })
  );
  rug.position.set(0, 0.002, -0.2);
  rug.receiveShadow = true;
  scene.add(rug);

  // 左の壁の棚
  const shelfL = cubby(1.5, 0.78, 0.32, 3, 2, 1);
  shelfL.position.set(xL + 0.17, 0, -1.1);
  scene.add(shelfL);
  const binCols = ['#ef7f5f', '#6fb3d9', '#f3c45a', '#8cc56c', '#e58fb3', '#9d8ad6'];
  const bins = new THREE.Group();
  let bi = 0;
  for (let c = 0; c < 3; c++) {
    for (let r = 0; r < 2; r++) {
      const zc = -1.1 - 0.75 + 0.25 + c * 0.5;
      const yb = 0.051 + r * 0.37;
      if ((c + r) % 3 === 1) {
        // 本
        let z = zc - 0.19;
        const R = T.rng(c * 7 + r);
        while (z < zc + 0.19) {
          const w = 0.018 + R() * 0.02;
          const hh = 0.18 + R() * 0.1;
          const b = bx(0.17 + R() * 0.05, hh, w, BOOKS[Math.floor(R() * BOOKS.length)], xL + 0.2, yb + hh / 2, z + w / 2);
          b.rotation.x = (R() - 0.5) * 0.06;
          bins.add(b);
          z += w + 0.003;
        }
      } else {
        const m = new THREE.MeshStandardMaterial({ color: binCols[bi++ % binCols.length], roughness: 0.4 });
        bins.add(bx(0.27, 0.26, 0.42, m, xL + 0.19, yb + 0.13, zc, 0.02));
      }
    }
  }
  scene.add(sh(bins));
  // 棚の上のくま・植木鉢
  const bear = makeTeddy('#c48b55', 0.95);
  bear.position.set(xL + 0.17, 0.78, -1.55);
  bear.rotation.y = Math.PI / 2 - 0.2;
  scene.add(bear);
  const pot = new THREE.Group();
  pot.add(bx(0.12, 0.1, 0.12, new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.3 }), 0, 0.05, 0, 0.02));
  const leafM = new THREE.MeshStandardMaterial({ color: 0x4e8f3a, roughness: 0.55, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), leafM);
    const a = (i / 9) * Math.PI * 2;
    l.scale.set(0.55, 0.14, 1);
    l.position.set(Math.cos(a) * 0.045, 0.13 + (i % 3) * 0.025, Math.sin(a) * 0.045);
    l.rotation.set(0.5 * Math.sin(a), -a, 0.5 * Math.cos(a));
    pot.add(l);
  }
  pot.position.set(xL + 0.17, 0.78, -0.6);
  scene.add(sh(pot));

  // 右の壁：低い棚とかご
  const shelfR = cubby(0.9, 0.6, 0.32, 2, 1, -1);
  shelfR.position.set(xR - 0.17, 0, -1.2);
  scene.add(shelfR);
  const basket = new THREE.MeshStandardMaterial({ color: 0xb98d5a, roughness: 0.9 });
  for (const z of [-1.42, -0.98]) scene.add(bx(0.28, 0.24, 0.38, basket, xR - 0.18, 0.18, z, 0.03));
  // 金魚鉢
  const bowl = new THREE.Group();
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 32, 24, 0, Math.PI * 2, 0.5, Math.PI - 0.5),
    new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide })
  );
  const water = new THREE.Mesh(
    new THREE.SphereGeometry(0.123, 32, 20, 0, Math.PI * 2, 0.95, Math.PI - 0.95),
    new THREE.MeshStandardMaterial({ color: 0x9fd4e6, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false })
  );
  const gravel = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 8, 0, Math.PI * 2, 2.4, 0.74), new THREE.MeshStandardMaterial({ color: 0xa89c88, roughness: 1 }));
  bowl.add(gravel, water, glass);
  const fish = new THREE.Group();
  const orange = new THREE.MeshStandardMaterial({ color: 0xf06a1f, roughness: 0.35 });
  const fb = new THREE.Mesh(new THREE.SphereGeometry(0.022, 14, 10), orange);
  fb.scale.set(0.6, 0.85, 1.4);
  const ft = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.035, 10).rotateX(-Math.PI / 2), orange);
  ft.scale.set(0.3, 1.3, 1);
  ft.position.z = -0.038;
  const fe = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), new THREE.MeshStandardMaterial({ color: 0x111111 }));
  fe.position.set(0.011, 0.005, 0.017);
  const fe2 = fe.clone();
  fe2.position.x = -0.011;
  fish.add(fb, ft, fe, fe2);
  fish.userData.dynamic = true;
  bowl.add(fish);
  bowl.position.set(xR - 0.17, 0.6 + 0.12, -1.05);
  scene.add(bowl);
  updaters.push((t) => {
    const a = t * 0.55;
    fish.position.set(Math.cos(a) * 0.06, -0.02 + Math.sin(t * 0.9) * 0.012, Math.sin(a) * 0.06);
    fish.rotation.y = -a + Math.PI;
    ft.rotation.y = Math.sin(t * 9) * 0.45;
  });

  // 観葉植物（奥の右すみ）
  const plant = new THREE.Group();
  const potM = new THREE.MeshStandardMaterial({ color: 0xd8d2c6, roughness: 0.4 });
  plant.add(new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.34, 28), potM).translateY(0.17));
  plant.add(new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.155, 0.02, 24), new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: 1 })).translateY(0.33));
  const stemM = new THREE.MeshStandardMaterial({ color: 0x6d5a3a, roughness: 0.8 });
  const NL = 70;
  const leafGeo = new THREE.SphereGeometry(0.06, 8, 5);
  leafGeo.scale(0.5, 0.08, 1);
  leafGeo.translate(0, 0, 0.055);
  const leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide }), NL);
  const R = T.rng(5);
  const leafData = [];
  for (let s = 0; s < 3; s++) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 1.1, 8), stemM);
    st.position.set((s - 1) * 0.04, 0.85, (s % 2) * 0.03);
    st.rotation.z = (s - 1) * 0.12;
    plant.add(st);
  }
  const dummy = new THREE.Object3D();
  for (let i = 0; i < NL; i++) {
    const h = 0.6 + R() * 0.9;
    const a = R() * Math.PI * 2;
    const rr = 0.08 + R() * 0.22 * Math.sin(((h - 0.55) / 1.0) * Math.PI);
    leafData.push({ x: Math.cos(a) * rr, y: h, z: Math.sin(a) * rr, a, tilt: -0.3 + R() * 0.6, ph: R() * 6 });
    leaves.setColorAt(i, new THREE.Color().setHSL(0.27 + R() * 0.06, 0.5, 0.25 + R() * 0.15));
  }
  plant.add(leaves);
  plant.position.set(xR - 0.3, 0, zB + 0.3);
  scene.add(sh(plant));
  updaters.push((t) => {
    for (let i = 0; i < NL; i++) {
      const d = leafData[i];
      dummy.position.set(d.x, d.y, d.z);
      dummy.rotation.set(d.tilt + Math.sin(t * 1.1 + d.ph) * 0.05, -d.a + Math.PI / 2, Math.sin(t * 0.8 + d.ph) * 0.06);
      dummy.updateMatrix();
      leaves.setMatrixAt(i, dummy.matrix);
    }
    leaves.instanceMatrix.needsUpdate = true;
  });

  // 引き戸（右の壁、手前）
  const door = new THREE.Group();
  const doorWood = new THREE.MeshStandardMaterial({ color: 0xcfa56f, roughness: 0.55 });
  door.add(bx(0.04, 1.92, 0.95, doorWood, 0, 0.96, 0, 0.01));
  door.add(
    bx(0.012, 0.7, 0.55, new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.2, transparent: true, opacity: 0.85, emissive: 0xe8eef2, emissiveIntensity: 0.25 }), -0.022, 1.42, 0)
  );
  door.add(bx(0.02, 0.16, 0.035, new THREE.MeshStandardMaterial({ color: 0x8e6a40, roughness: 0.5 }), -0.025, 0.95, -0.38, 0.006));
  door.add(bx(0.06, 0.05, 1.05, plyEdge, 0.01, 1.945, 0));
  door.position.set(xR - 0.03, 0, 0.85);
  scene.add(door);

  // 壁の絵
  const art = [
    ['train', 3, 0, 1.55, zB + 0.016, 0, -0.06],
    ['sun', 4, 0.02, 1.16, zB + 0.016, 0, 0.05],
    ['flower', 5, xL + 0.016, 1.3, -1.5, Math.PI / 2, 0.04],
    ['house', 6, xL + 0.016, 1.38, -0.85, Math.PI / 2, -0.05],
    ['cat', 7, xL + 0.016, 1.25, -0.2, Math.PI / 2, 0.03],
    ['rainbow', 8, xR - 0.016, 1.32, -1.25, -Math.PI / 2, -0.03],
    ['flower', 9, xR - 0.016, 1.28, -0.45, -Math.PI / 2, 0.05],
  ];
  const tapeM = new THREE.MeshStandardMaterial({ color: 0xf3ead0, roughness: 0.6 });
  for (const [kind, seed, x, y, z, ry, rz] of art) {
    const g = new THREE.Group();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.27), new THREE.MeshStandardMaterial({ map: T.drawingTexture(kind, seed), roughness: 0.9 }));
    p.receiveShadow = true;
    g.add(p);
    for (const sx of [-1, 1]) {
      const tp = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.022), tapeM);
      tp.position.set(sx * 0.15, 0.125, 0.002);
      tp.rotation.z = sx * 0.6;
      g.add(tp);
    }
    g.position.set(x, y, z);
    g.rotation.set(0, ry, rz);
    scene.add(g);
  }

  // 輪かざり（奥の壁の上）
  const ringCols = ['#ef5b5b', '#f7a541', '#f6d44a', '#7ac15a', '#4fa3e0', '#9a72d8', '#f08fc0'];
  const ringGeo = new THREE.TorusGeometry(0.028, 0.0045, 4, 10);
  ringGeo.scale(1, 1.35, 1);
  const NR = 150;
  const chain = new THREE.InstancedMesh(ringGeo, new THREE.MeshStandardMaterial({ roughness: 0.85 }), NR);
  const swags = [
    [ROOM.xL + 0.05, 0.0],
    [0.0, ROOM.xR - 0.05],
  ];
  const ringData = [];
  let ri = 0;
  for (const [a, b] of swags) {
    const n = NR / 2;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      ringData.push({ x: a + (b - a) * u, u, swag: ringData.length < n ? 0 : 1, i: ri });
      chain.setColorAt(ri, new THREE.Color(ringCols[ri % ringCols.length]));
      ri++;
    }
  }
  scene.add(chain);
  updaters.push((t) => {
    for (const d of ringData) {
      const sag = 0.32 + Math.sin(t * 0.7 + d.swag * 2) * 0.008;
      const y = ROOM.H - 0.12 - Math.sin(d.u * Math.PI) * sag;
      const z = zB + 0.06 + Math.sin(d.u * Math.PI) * (0.02 + Math.sin(t * 0.9 + d.swag) * 0.01);
      dummy.position.set(d.x, y, z);
      const slope = Math.cos(d.u * Math.PI) * sag * Math.PI / (ROOM.xR - ROOM.xL) * 2;
      dummy.rotation.set(0, d.i % 2 ? Math.PI / 2 : 0, Math.PI / 2 + Math.atan(slope));
      dummy.updateMatrix();
      chain.setMatrixAt(d.i, dummy.matrix);
    }
    chain.instanceMatrix.needsUpdate = true;
  });

  // 床に散らばる積み木
  const loose = [
    [-1.65, 1.35, 0], [-1.55, 1.42, 1], [1.95, 1.25, 2], [-0.95, -1.75, 3], [0.95, -1.82, 4], [2.0, 0.15, 5],
  ];
  for (const [x, z, c] of loose) {
    const b = makeBlock(BLOCK_COLORS[c]);
    b.position.set(x, 0.032, z);
    b.rotation.y = x * 3 + z;
    scene.add(b);
  }
  const ball2 = makeBall();
  ball2.scale.setScalar(0.7);
  ball2.position.set(-2.05, 0.07, -0.1);
  scene.add(ball2);

  return {
    group: scene,
    update(t) {
      for (const u of updaters) u(t);
    },
  };
}
