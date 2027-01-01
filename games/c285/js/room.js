// room.js — 台所つきの食堂、長いテーブル、子の皿、果物を受けるガラスの器
import * as THREE from '../vendor/three.module.min.js';
import { T, merge, xform, rng } from './craft.js';

export const TABLE = { x0: -0.45, x1: 0.45, z0: -2.15, z1: 1.05, y: 0.76 };
export const PLATE = { x: 0.16, z: 0.6, r: 0.175, well: 0.15, y: 0.778 };
export const BOWL = { x: -0.27, z: 0.86, r: 0.145, depth: 0.1, y: 0.772 };
export const KID_SEAT = { x: 0.8, z: 0.6 };
export const MAMA_HOME = { x: -0.75, z: -2.32 };
export const CEIL = 2.75;

function std(o) { return new THREE.MeshStandardMaterial(o); }
function phys(o) { return new THREE.MeshPhysicalMaterial(o); }

function shadowed(m, cast = true, recv = true) { m.castShadow = cast; m.receiveShadow = recv; return m; }

function roundedRect(w, d, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -d / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function lathe(points, seg = 48) {
  return new THREE.LatheGeometry(points.map(p => new THREE.Vector2(p[0], p[1])), seg);
}

export const M = {};

export function buildRoom(scene) {
  const g = new THREE.Group();
  scene.add(g);

  M.floor = std({ map: T.floor, roughness: 0.62, metalness: 0 });
  M.wall = std({ map: T.wall, roughness: 0.92 });
  M.paint = std({ color: 0xf7f1e6, roughness: 0.6 });
  M.wood = std({ map: T.table, roughness: 0.42, metalness: 0 });
  M.darkWood = std({ color: 0x8a5a36, roughness: 0.5 });
  M.cabinet = std({ color: 0xa9bfa0, roughness: 0.55 });
  M.brass = std({ color: 0xd3a85a, roughness: 0.3, metalness: 1 });
  M.copper = phys({ color: 0xd98b5f, roughness: 0.25, metalness: 1, clearcoat: 0.4 });
  M.marble = std({ map: T.marble, roughness: 0.25 });
  M.tile = std({ map: T.tile, roughness: 0.3 });
  M.glaze = phys({ color: 0xfbfaf6, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08 });
  M.glazeBlue = phys({ color: 0x5b7fb8, roughness: 0.2, clearcoat: 1 });
  M.glass = phys({ color: 0xf2f8ff, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.26, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 });
  M.silver = phys({ color: 0xdfe3e8, roughness: 0.18, metalness: 1, clearcoat: 0.3 });
  M.cloth = std({ map: T.gingham, roughness: 0.85, side: THREE.DoubleSide });
  M.curtain = phys({ color: 0xf6e7d6, roughness: 0.9, sheen: 1, sheenColor: 0xffffff, sheenRoughness: 0.6, side: THREE.DoubleSide });
  M.rug = std({ map: T.rug, roughness: 0.95 });
  M.garden = new THREE.MeshBasicMaterial({ map: T.garden, color: new THREE.Color(1.25, 1.25, 1.2) });
  M.painting = std({ map: T.painting, roughness: 0.7 });
  M.leaf = std({ color: 0x5f9a4a, roughness: 0.6, side: THREE.DoubleSide });
  M.pot = std({ color: 0xc46b48, roughness: 0.8 });
  M.stove = std({ color: 0x2f2f33, roughness: 0.4, metalness: 0.4 });

  // 床・壁・天井
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.8), M.floor);
  floor.rotation.x = -Math.PI / 2; floor.position.set(-0.15, 0, -0.1);
  g.add(shadowed(floor, false, true));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.35, 64), M.rug);
  rug.rotation.x = -Math.PI / 2; rug.scale.set(1, 1.6, 1); rug.position.set(0, 0.004, -0.5);
  g.add(shadowed(rug, false, true));

  const back = new THREE.Mesh(new THREE.PlaneGeometry(5.2, CEIL), M.wall);
  back.position.set(-0.15, CEIL / 2, -3.2); g.add(shadowed(back, false, true));
  const right = new THREE.Mesh(new THREE.PlaneGeometry(6.8, CEIL), M.wall);
  right.rotation.y = -Math.PI / 2; right.position.set(2.3, CEIL / 2, -0.1); g.add(shadowed(right, false, true));
  const left = new THREE.Mesh(new THREE.PlaneGeometry(6.8, CEIL), M.wall);
  left.rotation.y = Math.PI / 2; left.position.set(-2.6, CEIL / 2, -0.1); g.add(shadowed(left, false, true));
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 6.8), M.paint);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(-0.15, CEIL, -0.1); g.add(ceil);

  // 腰板と回り縁（壁の下半分）
  const wains = [];
  const panelH = 0.86;
  wains.push(xform(new THREE.BoxGeometry(5.2, panelH, 0.02), { p: [-0.15, panelH / 2, -3.19] }));
  wains.push(xform(new THREE.BoxGeometry(5.2, 0.04, 0.045), { p: [-0.15, panelH + 0.02, -3.18] }));
  wains.push(xform(new THREE.BoxGeometry(5.2, 0.1, 0.03), { p: [-0.15, 0.05, -3.18] }));
  wains.push(xform(new THREE.BoxGeometry(0.02, panelH, 6.8), { p: [2.29, panelH / 2, -0.1] }));
  wains.push(xform(new THREE.BoxGeometry(0.045, 0.04, 6.8), { p: [2.28, panelH + 0.02, -0.1] }));
  wains.push(xform(new THREE.BoxGeometry(0.03, 0.1, 6.8), { p: [2.28, 0.05, -0.1] }));
  wains.push(xform(new THREE.BoxGeometry(0.02, panelH, 6.8), { p: [-2.59, panelH / 2, -0.1] }));
  wains.push(xform(new THREE.BoxGeometry(0.045, 0.04, 6.8), { p: [-2.58, panelH + 0.02, -0.1] }));
  for (let i = 0; i < 9; i++) {
    const z = -3.0 + i * 0.75;
    wains.push(xform(new THREE.BoxGeometry(0.012, 0.56, 0.6), { p: [2.275, 0.44, z] }));
  }
  // 天井の回り縁
  wains.push(xform(new THREE.BoxGeometry(5.2, 0.08, 0.08), { p: [-0.15, CEIL - 0.04, -3.16] }));
  wains.push(xform(new THREE.BoxGeometry(0.08, 0.08, 6.8), { p: [2.26, CEIL - 0.04, -0.1] }));
  g.add(shadowed(new THREE.Mesh(merge(wains), M.paint), false, true));

  // 右壁の窓
  {
    const wz0 = -1.75, wz1 = 0.05, wy0 = 0.98, wy1 = 2.32;
    const cz = (wz0 + wz1) / 2, cy = (wy0 + wy1) / 2, ww = wz1 - wz0, wh = wy1 - wy0;
    const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), M.garden);
    glassPane.rotation.y = -Math.PI / 2; glassPane.position.set(2.32, cy, cz);
    g.add(glassPane);
    const fr = [];
    fr.push(xform(new THREE.BoxGeometry(0.09, 0.07, ww + 0.16), { p: [2.27, wy0 - 0.03, cz] }));
    fr.push(xform(new THREE.BoxGeometry(0.16, 0.035, ww + 0.26), { p: [2.23, wy0 - 0.07, cz] }));
    fr.push(xform(new THREE.BoxGeometry(0.09, 0.07, ww + 0.16), { p: [2.27, wy1 + 0.03, cz] }));
    fr.push(xform(new THREE.BoxGeometry(0.09, wh + 0.14, 0.07), { p: [2.27, cy, wz0 - 0.04] }));
    fr.push(xform(new THREE.BoxGeometry(0.09, wh + 0.14, 0.07), { p: [2.27, cy, wz1 + 0.04] }));
    fr.push(xform(new THREE.BoxGeometry(0.05, wh, 0.035), { p: [2.29, cy, cz] }));
    fr.push(xform(new THREE.BoxGeometry(0.05, 0.03, ww), { p: [2.29, cy + 0.2, cz] }));
    g.add(shadowed(new THREE.Mesh(merge(fr), M.paint), true, true));
    // カーテン（ひだ）
    for (const side of [-1, 1]) {
      const geo = new THREE.PlaneGeometry(0.48, wh + 0.5, 40, 8);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i);
        p.setZ(i, Math.sin(x * 46) * 0.03 * (0.7 + 0.3 * (0.5 - y / (wh + 0.5))));
        p.setX(i, x * (0.86 + 0.14 * (y / (wh + 0.5) + 0.5)));
      }
      geo.computeVertexNormals();
      const c = new THREE.Mesh(geo, M.curtain);
      c.rotation.y = -Math.PI / 2;
      c.position.set(2.2, cy + 0.08, side < 0 ? wz0 - 0.2 : wz1 + 0.2);
      g.add(shadowed(c, true, true));
    }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, ww + 1.1, 12), M.brass);
    rod.rotation.x = Math.PI / 2; rod.position.set(2.2, wy1 + 0.22, cz); g.add(rod);
    // 窓辺の鉢植え
    const pot = new THREE.Mesh(lathe([[0, 0], [0.06, 0], [0.075, 0.11], [0.08, 0.12], [0.07, 0.12], [0, 0.1]], 24), M.pot);
    pot.position.set(2.2, wy0 - 0.05, wz1 - 0.3); g.add(shadowed(pot));
    const lv = [];
    const r = rng(41);
    for (let i = 0; i < 9; i++) {
      const lg = new THREE.SphereGeometry(0.05, 12, 8);
      xform(lg, { s: [0.35, 1, 0.12], p: [0, 0.05, 0] });
      xform(lg, { r: [0.3 + r() * 0.6, i / 9 * 6.283, 0], p: [0, 0.12, 0] });
      lv.push(lg);
    }
    const plant = new THREE.Mesh(merge(lv), M.leaf);
    plant.position.copy(pot.position); g.add(shadowed(plant));
  }

  // 台所（奥の壁）
  {
    const cx0 = -2.55, cx1 = 0.55, cz = -2.9, depth = 0.58, h = 0.88;
    const w = cx1 - cx0, mx = (cx0 + cx1) / 2;
    const cab = [];
    cab.push(xform(new THREE.BoxGeometry(w, h - 0.08, depth - 0.04), { p: [mx, (h - 0.08) / 2 + 0.08, cz] }));
    const doorMats = [];
    const doors = 5;
    for (let i = 0; i < doors; i++) {
      const dx = cx0 + (i + 0.5) * (w / doors);
      doorMats.push(xform(new THREE.BoxGeometry(w / doors - 0.03, h - 0.2, 0.02), { p: [dx, h / 2 + 0.02, cz + depth / 2 - 0.01] }));
      doorMats.push(xform(new THREE.BoxGeometry(w / doors - 0.14, h - 0.34, 0.012), { p: [dx, h / 2 + 0.02, cz + depth / 2 + 0.005] }));
    }
    g.add(shadowed(new THREE.Mesh(merge(cab), M.cabinet), true, true));
    g.add(shadowed(new THREE.Mesh(merge(doorMats), M.cabinet), true, true));
    const knobs = [];
    for (let i = 0; i < doors; i++) {
      const dx = cx0 + (i + 0.5) * (w / doors) + (i % 2 ? -1 : 1) * (w / doors / 2 - 0.08);
      knobs.push(xform(new THREE.SphereGeometry(0.016, 12, 8), { p: [dx, h - 0.2, cz + depth / 2 + 0.02] }));
    }
    g.add(new THREE.Mesh(merge(knobs), M.brass));
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.04, depth + 0.03), M.marble);
    top.position.set(mx, h + 0.02, cz + 0.01); g.add(shadowed(top));
    const toe = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, depth - 0.1), M.stove);
    toe.position.set(mx, 0.04, cz - 0.03); g.add(toe);
    const splash = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.62), M.tile);
    splash.position.set(mx, h + 0.35, -3.185); g.add(shadowed(splash, false, true));
    // コンロとやかん
    const stove = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.46), M.stove);
    stove.position.set(-1.7, h + 0.05, cz); g.add(stove);
    const kettle = new THREE.Mesh(lathe([[0, 0], [0.1, 0], [0.12, 0.05], [0.11, 0.12], [0.07, 0.16], [0.03, 0.18], [0.035, 0.2], [0, 0.205]], 32), M.copper);
    kettle.position.set(-1.85, h + 0.06, cz); g.add(shadowed(kettle));
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 0.13, 10), M.copper);
    spout.position.set(-1.74, h + 0.14, cz); spout.rotation.z = -0.9; g.add(spout);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.009, 8, 20, Math.PI), M.darkWood);
    handle.position.set(-1.85, h + 0.22, cz); g.add(handle);
    const pot2 = new THREE.Mesh(lathe([[0, 0], [0.13, 0], [0.13, 0.13], [0.125, 0.13], [0.125, 0.01], [0, 0.01]], 32), M.silver);
    pot2.position.set(-1.52, h + 0.06, cz - 0.02); g.add(shadowed(pot2));
    // 棚と瓶
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.03, 0.24), M.darkWood);
    shelf.position.set(-0.9, 1.72, -3.08); g.add(shadowed(shelf));
    const jarCols = [0xf0b860, 0xe06a6a, 0xf3efe4, 0x9ec27a, 0x6a4a30];
    for (let i = 0; i < 6; i++) {
      const jh = 0.14 + (i % 3) * 0.04;
      const jar = new THREE.Mesh(lathe([[0, 0], [0.055, 0], [0.058, jh * 0.9], [0.04, jh], [0, jh]], 24), M.glass);
      jar.position.set(-1.55 + i * 0.26, 1.735, -3.08); g.add(jar);
      const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, jh * 0.6, 20), std({ color: jarCols[i % 5], roughness: 0.8 }));
      fill.position.set(-1.55 + i * 0.26, 1.735 + jh * 0.3, -3.08); g.add(fill);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.025, 20), M.darkWood);
      lid.position.set(-1.55 + i * 0.26, 1.735 + jh + 0.01, -3.08); g.add(lid);
    }
    // 吊るした調理器具
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.9, 8), M.brass);
    rail.rotation.z = Math.PI / 2; rail.position.set(-0.1, 1.45, -3.15); g.add(rail);
    for (let i = 0; i < 4; i++) {
      const x = -0.42 + i * 0.22;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.26, 8), M.silver);
      stem.position.set(x, 1.31, -3.14); g.add(stem);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 8, 0, 6.283, 0, 1.6), M.silver);
      head.position.set(x, 1.17, -3.13); head.rotation.x = Math.PI; g.add(head);
    }
  }

  // 額縁
  {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.04), M.darkWood);
    frame.position.set(1.25, 1.75, -3.17); g.add(shadowed(frame));
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), M.painting);
    pic.position.set(1.25, 1.75, -3.145); g.add(pic);
  }

  // テーブル
  {
    const w = TABLE.x1 - TABLE.x0, d = TABLE.z1 - TABLE.z0;
    const cx = (TABLE.x0 + TABLE.x1) / 2, cz = (TABLE.z0 + TABLE.z1) / 2;
    const shape = roundedRect(w, d, 0.06);
    const topGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3, curveSegments: 6 });
    topGeo.rotateX(Math.PI / 2);
    // 天板の UV を上から見た座標に合わせる
    const p = topGeo.attributes.position, uv = topGeo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + w / 2) / w * 0.5, (p.getZ(i) + d / 2) / d);
    const top = new THREE.Mesh(topGeo, M.wood);
    top.position.set(cx, TABLE.y - 0.01, cz);
    g.add(shadowed(top));
    const legGeo = lathe([[0.035, 0], [0.028, 0.05], [0.03, 0.3], [0.04, 0.36], [0.03, 0.42], [0.035, 0.62], [0.045, 0.66], [0.045, 0.72], [0, 0.72]], 20);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(legGeo, M.wood);
      leg.position.set(cx + sx * (w / 2 - 0.07), 0, cz + sz * (d / 2 - 0.09));
      g.add(shadowed(leg));
    }
    const apron = [];
    apron.push(xform(new THREE.BoxGeometry(0.02, 0.1, d - 0.22), { p: [cx - w / 2 + 0.07, TABLE.y - 0.09, cz] }));
    apron.push(xform(new THREE.BoxGeometry(0.02, 0.1, d - 0.22), { p: [cx + w / 2 - 0.07, TABLE.y - 0.09, cz] }));
    apron.push(xform(new THREE.BoxGeometry(w - 0.14, 0.1, 0.02), { p: [cx, TABLE.y - 0.09, TABLE.z0 + 0.09] }));
    apron.push(xform(new THREE.BoxGeometry(w - 0.14, 0.1, 0.02), { p: [cx, TABLE.y - 0.09, TABLE.z1 - 0.09] }));
    g.add(shadowed(new THREE.Mesh(merge(apron), M.wood)));
    // ランナー（ギンガム）
    const rg = new THREE.PlaneGeometry(0.44, d + 0.36, 4, 80);
    const rp = rg.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const y = rp.getY(i);
      const half = d / 2;
      let yy = y, zz = 0;
      if (y > half) { zz = -(y - half); yy = half + 0.005; }
      if (y < -half) { zz = -(-half - y); yy = -half - 0.005; }
      rp.setY(i, yy); rp.setZ(i, zz);
    }
    rg.computeVertexNormals();
    const runner = new THREE.Mesh(rg, M.cloth);
    runner.rotation.x = -Math.PI / 2; runner.position.set(cx, TABLE.y + 0.0015, cz);
    g.add(shadowed(runner, false, true));
  }

  // 子の椅子（ハイチェア）
  {
    const c = new THREE.Group();
    const parts = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      parts.push(xform(new THREE.CylinderGeometry(0.018, 0.024, 0.6, 10), { p: [sx * 0.17, 0.3, sz * 0.17], r: [sz * 0.08, 0, -sx * 0.08] }));
    }
    parts.push(xform(new THREE.BoxGeometry(0.36, 0.035, 0.34), { p: [0, 0.6, 0] }));
    parts.push(xform(new THREE.BoxGeometry(0.03, 0.42, 0.32), { p: [0.18, 0.82, 0] }));
    for (let i = 0; i < 3; i++) parts.push(xform(new THREE.BoxGeometry(0.02, 0.36, 0.03), { p: [0.17, 0.8, -0.1 + i * 0.1] }));
    for (const sz of [-1, 1]) parts.push(xform(new THREE.BoxGeometry(0.3, 0.025, 0.03), { p: [0.02, 0.76, sz * 0.16] }));
    parts.push(xform(new THREE.BoxGeometry(0.32, 0.02, 0.02), { p: [0, 0.2, 0.19] }));
    parts.push(xform(new THREE.BoxGeometry(0.32, 0.02, 0.02), { p: [0, 0.2, -0.19] }));
    c.add(shadowed(new THREE.Mesh(merge(parts), M.wood)));
    const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 24), std({ color: 0xe88a96, roughness: 0.9 }));
    cushion.scale.z = 1.05; cushion.position.y = 0.635; c.add(shadowed(cushion));
    c.position.set(KID_SEAT.x, 0, KID_SEAT.z);
    g.add(c);
  }
  // ママの椅子（テーブル左側、空席）
  {
    const parts = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(xform(new THREE.CylinderGeometry(0.018, 0.02, 0.46, 10), { p: [sx * 0.19, 0.23, sz * 0.19] }));
    parts.push(xform(new THREE.BoxGeometry(0.44, 0.04, 0.44), { p: [0, 0.47, 0] }));
    for (let i = 0; i < 4; i++) parts.push(xform(new THREE.BoxGeometry(0.02, 0.46, 0.035), { p: [-0.2, 0.72, -0.15 + i * 0.1] }));
    parts.push(xform(new THREE.BoxGeometry(0.03, 0.05, 0.44), { p: [-0.2, 0.97, 0] }));
    const ch = new THREE.Mesh(merge(parts), M.wood);
    ch.position.set(-0.78, 0, -0.35);
    g.add(shadowed(ch));
    M.mamaChairPos = new THREE.Vector3(-0.78, 0.49, -0.35);
  }

  // 子の皿
  const plate = new THREE.Mesh(lathe([[0, 0.004], [0.1, 0.004], [0.13, 0.008], [PLATE.well, 0.012], [0.172, 0.024], [0.19, 0.028], [0.193, 0.024], [0.178, 0.017], [0.13, 0.002], [0.1, 0], [0, 0]].reverse(), 64), M.glaze);
  plate.position.set(PLATE.x, TABLE.y, PLATE.z);
  g.add(shadowed(plate));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.0025, 6, 64), M.glazeBlue);
  rim.rotation.x = Math.PI / 2; rim.position.set(PLATE.x, TABLE.y + 0.027, PLATE.z); g.add(rim);
  // コップの牛乳
  {
    const cup = new THREE.Mesh(lathe([[0, 0], [0.04, 0], [0.045, 0.11], [0.043, 0.11], [0.038, 0.004], [0, 0.004]], 28), M.glass);
    cup.position.set(0.37, TABLE.y, 0.92); g.add(cup);
    const milk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.037, 0.075, 24), phys({ color: 0xfbfaf4, roughness: 0.3, sheen: 0.5 }));
    milk.position.set(0.37, TABLE.y + 0.042, 0.92); g.add(shadowed(milk));
  }

  // 果物のガラス器
  const bowlGeo = lathe([[0, 0], [0.05, 0], [0.055, 0.008], [0.03, 0.012], [0.035, 0.022], [0.07, 0.03], [0.115, 0.055], [0.14, 0.085], [BOWL.r + 0.003, 0.11], [BOWL.r - 0.004, 0.112], [0.132, 0.086], [0.108, 0.058], [0.065, 0.036], [0, 0.026]], 64);
  const bowl = new THREE.Mesh(bowlGeo, M.glass);
  bowl.position.set(BOWL.x, TABLE.y, BOWL.z); bowl.renderOrder = 5;
  g.add(bowl);
  const bowlRim = new THREE.Mesh(new THREE.TorusGeometry(BOWL.r, 0.004, 8, 64), phys({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.5, clearcoat: 1 }));
  bowlRim.rotation.x = Math.PI / 2; bowlRim.position.set(BOWL.x, TABLE.y + 0.111, BOWL.z); g.add(bowlRim);

  // ペンダントランプ
  const lampGroup = new THREE.Group();
  {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.55, 6), std({ color: 0x333333 }));
    cord.position.y = 0.27; lampGroup.add(cord);
    const shade = new THREE.Mesh(lathe([[0.03, 0.02], [0.05, 0], [0.16, -0.14], [0.2, -0.2], [0.195, -0.205], [0.155, -0.145], [0.045, -0.005], [0.025, 0.02]], 40), phys({ color: 0xe9d7b8, roughness: 0.5, side: THREE.DoubleSide }));
    lampGroup.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.6, 1.7) }));
    bulb.position.y = -0.09; lampGroup.add(bulb);
    lampGroup.position.set(0.05, CEIL - 0.55, 0.6);
    g.add(lampGroup);
  }

  return { group: g, lamp: lampGroup, plate, bowl };
}

// 台座（段階ごと）
export function makeStand(radius, kind) {
  const grp = new THREE.Group();
  if (kind === 'board') {
    const geo = new THREE.CylinderGeometry(radius, radius + 0.01, 0.045, 64);
    const mesh = new THREE.Mesh(geo, M.darkWood);
    mesh.position.y = 0.0225;
    grp.add(shadowed(mesh));
    const lip = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.006, 6, 64), M.brass);
    lip.rotation.x = Math.PI / 2; lip.position.y = 0.045; grp.add(lip);
    grp.userData.top = 0.045;
  } else {
    const h = 0.085;
    const geo = lathe([[0, 0], [0.13, 0], [0.135, 0.008], [0.09, 0.018], [0.04, 0.03], [0.034, 0.06], [0.05, h - 0.012], [radius, h - 0.008], [radius + 0.004, h - 0.002], [radius - 0.004, h], [0, h]], 64);
    const mesh = new THREE.Mesh(geo, M.glaze);
    grp.add(shadowed(mesh));
    const lip = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.001, 0.003, 6, 80), M.brass);
    lip.rotation.x = Math.PI / 2; lip.position.y = h - 0.004; grp.add(lip);
    grp.userData.top = h;
  }
  return grp;
}

export function makeFork() {
  const parts = [];
  parts.push(xform(new THREE.BoxGeometry(0.018, 0.004, 0.11), { p: [0, 0, 0.1] }));
  parts.push(xform(new THREE.CylinderGeometry(0.011, 0.011, 0.004, 16), { p: [0, 0, 0.155] }));
  parts.push(xform(new THREE.BoxGeometry(0.01, 0.004, 0.04), { p: [0, 0, 0.03] }));
  parts.push(xform(new THREE.BoxGeometry(0.026, 0.005, 0.018), { p: [0, 0, 0.004] }));
  for (let i = 0; i < 4; i++) parts.push(xform(new THREE.BoxGeometry(0.0042, 0.0042, 0.05), { p: [-0.0093 + i * 0.0062, 0, -0.03] }));
  const geo = merge(parts);
  geo.translate(0, 0, 0.055);
  const m = new THREE.Mesh(geo, M.silver);
  m.castShadow = true;
  return m;
}
