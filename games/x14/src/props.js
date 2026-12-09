import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const plastic = (c, r = 0.35) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
const plush = (c) =>
  new THREE.MeshPhysicalMaterial({ color: c, roughness: 1, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.5) });

function shadowAll(o) {
  o.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return o;
}

const plasticVC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38 });
const plushVC = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 1, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(0.55, 0.55, 0.55) });

// 色ごとの部品を頂点カラーで1つの形にまとめる（描画を軽くする）
function flatten(group, keep = []) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const geos = [];
  let isPlush = false;
  const rm = [];
  group.traverse((o) => {
    if (!o.isMesh || keep.includes(o)) return;
    let p = o.parent;
    while (p && p !== group) {
      if (keep.includes(p)) return;
      p = p.parent;
    }
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone());
    for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
    g.clearGroups();
    g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    const c = o.material.color;
    const n = g.attributes.position.count;
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      a[i * 3] = c.r;
      a[i * 3 + 1] = c.g;
      a[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    if (o.material.isMeshPhysicalMaterial) isPlush = true;
    geos.push(g);
    rm.push(o);
  });
  for (const o of rm) o.parent.remove(o);
  const m = new THREE.Mesh(mergeGeometries(geos, false), isPlush ? plushVC : plasticVC);
  m.castShadow = m.receiveShadow = true;
  group.add(m);
  return group;
}

function mesh(g, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  return o;
}

export const BLOCK_COLORS = ['#e2453d', '#f3c235', '#3b82d0', '#47a856', '#d9b382', '#f08a3a'];

// 積み木はぜんぶ1つのインスタンスでまとめて描く
let POOL = null;
export function initBlocks(scene, max = 72) {
  const geo = new RoundedBoxGeometry(0.064, 0.064, 0.064, 2, 0.007);
  const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.5 }), max);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.count = 0;
  mesh.frustumCulled = false;
  scene.add(mesh);
  const items = [];
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);
  const col = new THREE.Color();
  POOL = {
    mesh,
    add(color) {
      if (items.length >= max) return new THREE.Object3D();
      const o = new THREE.Object3D();
      const i = items.length;
      items.push(o);
      mesh.count = items.length;
      o.userData.setColor = (c) => {
        mesh.setColorAt(i, col.set(c));
        mesh.instanceColor.needsUpdate = true;
      };
      o.userData.setColor(color);
      return o;
    },
    sync() {
      for (let i = 0; i < items.length; i++) {
        const o = items[i];
        if (!o.visible) mesh.setMatrixAt(i, zero);
        else {
          o.updateMatrix();
          mesh.setMatrixAt(i, o.matrix);
        }
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
  return POOL;
}

export function makeBlock(color) {
  return POOL.add(color);
}

export function makeBall() {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 32, 20),
    new THREE.MeshStandardMaterial({ map: T.ballTexture(), roughness: 0.28 })
  );
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function makeCar() {
  const g = new THREE.Group();
  const red = plastic('#d8342f', 0.3);
  g.add(mesh(new RoundedBoxGeometry(0.1, 0.045, 0.19, 2, 0.012), red, 0, 0.042, 0));
  g.add(mesh(new RoundedBoxGeometry(0.088, 0.045, 0.085, 2, 0.012), plastic('#f4f4f2', 0.3), 0, 0.08, -0.01));
  g.add(mesh(new THREE.BoxGeometry(0.09, 0.028, 0.07), plastic('#7fb6dc', 0.1), 0, 0.083, -0.01));
  const wg = new THREE.CylinderGeometry(0.024, 0.024, 0.018, 16).rotateZ(Math.PI / 2);
  const wm = plastic('#222222', 0.6);
  for (const x of [-0.052, 0.052]) for (const z of [-0.058, 0.058]) g.add(mesh(wg, wm, x, 0.024, z));
  return flatten(g);
}

export function makeBook(seed = 1) {
  const g = new THREE.Group();
  const tex = T.bookPageTexture(seed);
  const cover = plastic('#3f7fc4', 0.6);
  const halves = [];
  for (const side of [-1, 1]) {
    const h = new THREE.Group();
    const c = mesh(new THREE.BoxGeometry(0.13, 0.005, 0.17), cover, side * 0.065, -0.004, 0);
    const pt = tex.clone();
    pt.repeat.set(0.5, 1);
    pt.offset.set(side < 0 ? 0 : 0.5, 0);
    pt.needsUpdate = true;
    const page = mesh(
      new THREE.PlaneGeometry(0.122, 0.16).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: pt, roughness: 0.8 }),
      side * 0.062,
      0.0,
      0
    );
    h.add(c, page);
    g.add(h);
    halves.push(h);
  }
  g.userData.halves = halves;
  // open: 0 = 閉じ, 1 = 開き
  g.userData.setOpen = (o) => {
    const a = (1 - o) * (Math.PI / 2 - 0.02) + 0.18 * o;
    halves[0].rotation.z = -a;
    halves[1].rotation.z = a;
  };
  g.userData.setOpen(1);
  return shadowAll(g);
}

export function makeTeddy(color = '#b07a48', s = 1) {
  const g = new THREE.Group();
  const fur = plush(color);
  const light = plush('#ead2b0');
  const dark = plastic('#20140c', 0.2);
  const S = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const o = mesh(new THREE.SphereGeometry(r, 12, 9), m, x, y, z);
    o.scale.set(sx, sy, sz);
    g.add(o);
    return o;
  };
  S(0.07, fur, 0, 0.075, 0, 1, 1.1, 0.9);
  S(0.058, fur, 0, 0.18, 0.005);
  S(0.022, fur, 0.045, 0.225, -0.005, 1, 1, 0.6);
  S(0.022, fur, -0.045, 0.225, -0.005, 1, 1, 0.6);
  S(0.026, light, 0, 0.168, 0.048, 1, 0.8, 0.7);
  S(0.009, dark, 0, 0.176, 0.066);
  S(0.0075, dark, 0.022, 0.195, 0.05);
  S(0.0075, dark, -0.022, 0.195, 0.05);
  S(0.026, fur, 0.07, 0.1, 0.02, 0.8, 1.3, 0.8);
  S(0.026, fur, -0.07, 0.1, 0.02, 0.8, 1.3, 0.8);
  S(0.03, fur, 0.04, 0.025, 0.05, 0.9, 0.8, 1.4);
  S(0.03, fur, -0.04, 0.025, 0.05, 0.9, 0.8, 1.4);
  S(0.036, light, 0, 0.075, 0.05, 1, 1.1, 0.5);
  flatten(g);
  g.scale.setScalar(s);
  return g;
}

export function makeRabbit() {
  const g = new THREE.Group();
  const fur = plush('#f6f1ea');
  const pink = plush('#f2b6c0');
  const dark = plastic('#2a1a14', 0.2);
  const S = (r, m, x, y, z, sx = 1, sy = 1, sz = 1, rz = 0) => {
    const o = mesh(new THREE.SphereGeometry(r, 12, 9), m, x, y, z);
    o.scale.set(sx, sy, sz);
    o.rotation.z = rz;
    g.add(o);
    return o;
  };
  S(0.06, fur, 0, 0.065, 0, 1, 1.1, 0.9);
  S(0.05, fur, 0, 0.16, 0.005);
  S(0.02, fur, 0.022, 0.25, -0.005, 0.8, 2.6, 0.6, -0.15);
  S(0.02, fur, -0.022, 0.25, -0.005, 0.8, 2.6, 0.6, 0.15);
  S(0.012, pink, 0.022, 0.25, 0.004, 0.7, 2.3, 0.4, -0.15);
  S(0.012, pink, -0.022, 0.25, 0.004, 0.7, 2.3, 0.4, 0.15);
  S(0.007, dark, 0.02, 0.172, 0.044);
  S(0.007, dark, -0.02, 0.172, 0.044);
  S(0.007, pink, 0, 0.155, 0.05);
  S(0.024, fur, 0.04, 0.02, 0.045, 0.9, 0.7, 1.3);
  S(0.024, fur, -0.04, 0.02, 0.045, 0.9, 0.7, 1.3);
  return flatten(g);
}

export function makeRings() {
  const g = new THREE.Group();
  const wood = plastic('#d8b07a', 0.55);
  g.add(mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.03, 24), wood, 0, 0.015, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.2, 10), wood, 0, 0.12, 0));
  g.add(mesh(new THREE.SphereGeometry(0.02, 12, 10), plastic('#e2453d'), 0, 0.225, 0));
  const cols = ['#e2453d', '#f08a3a', '#f3c235', '#47a856', '#3b82d0'];
  const rings = [];
  cols.forEach((c, i) => {
    const r = 0.062 - i * 0.008;
    const t = mesh(new THREE.TorusGeometry(r, 0.016, 12, 28).rotateX(Math.PI / 2), plastic(c, 0.3), 0, 0.047 + i * 0.032, 0);
    g.add(t);
    rings.push(t);
  });
  g.userData.rings = rings;
  shadowAll(g);
  return flatten(g, [rings[4]]);
}

export function makeXylophone() {
  const g = new THREE.Group();
  const wood = plastic('#c89a62', 0.5);
  g.add(mesh(new THREE.BoxGeometry(0.03, 0.03, 0.24), wood, -0.09, 0.015, 0).rotateY(0.18));
  g.add(mesh(new THREE.BoxGeometry(0.03, 0.03, 0.17), wood, 0.07, 0.015, 0).rotateY(-0.12));
  const cols = ['#e2453d', '#f08a3a', '#f3c235', '#7cc552', '#36aee0', '#3b6fd0', '#8a5bd6'];
  const bars = [];
  cols.forEach((c, i) => {
    const len = 0.2 - i * 0.013;
    const b = mesh(new RoundedBoxGeometry(0.032, 0.012, len, 2, 0.004), plastic(c, 0.4), -0.09 + i * 0.027, 0.037, 0);
    g.add(b);
    bars.push(b);
  });
  g.userData.bars = [];
  return flatten(g);
}

export function makeMallet() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.16, 8), plastic('#d8b07a', 0.5), 0, 0.08, 0));
  g.add(mesh(new THREE.SphereGeometry(0.014, 12, 10), plastic('#e2453d', 0.3), 0, 0.165, 0));
  return flatten(g);
}

export function makeCrayon(color) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.07, 8), plastic(color, 0.7), 0, 0.035, 0));
  g.add(mesh(new THREE.ConeGeometry(0.0055, 0.012, 8), plastic(color, 0.7), 0, 0.076, 0));
  return flatten(g);
}

export function makePaper(kind, seed) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(0.3, 0.23).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: T.drawingTexture(kind, seed), roughness: 0.9 })
  );
  m.receiveShadow = true;
  return m;
}

// 落ちたおもちゃの簡単な物理
export class Dropper {
  constructor() {
    this.list = [];
  }
  drop(obj, restY = 0, tipX = 0) {
    obj.userData.v = new THREE.Vector3((Math.random() - 0.5) * 0.3, 0.4, (Math.random() - 0.5) * 0.3);
    obj.userData.restY = restY;
    obj.userData.tipX = tipX;
    this.list.push(obj);
  }
  update(dt) {
    for (let i = this.list.length - 1; i >= 0; i--) {
      const o = this.list[i];
      const v = o.userData.v;
      v.y -= 9.8 * dt;
      o.position.addScaledVector(v, dt);
      const ry = o.userData.restY;
      if (o.position.y <= ry) {
        o.position.y = ry;
        v.y = -v.y * 0.28;
        v.x *= 0.55;
        v.z *= 0.55;
        if (Math.abs(v.y) < 0.25) v.y = 0;
      }
      o.rotation.x += (o.userData.tipX - o.rotation.x) * Math.min(1, dt * 7);
      o.rotation.z += (0 - o.rotation.z) * Math.min(1, dt * 7);
      if (v.y === 0 && o.position.y <= ry + 1e-4 && Math.abs(v.x) + Math.abs(v.z) < 0.01 && Math.abs(o.rotation.x - o.userData.tipX) < 0.01) {
        this.list.splice(i, 1);
      }
      v.x *= 1 - dt * 3;
      v.z *= 1 - dt * 3;
    }
  }
}
