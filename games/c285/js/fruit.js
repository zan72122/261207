// fruit.js — ケーキの上の果物。支えを失うとテーブルへ落ち、転がってガラスの器に溜まる
import * as THREE from '../vendor/three.module.min.js';
import { T, merge, xform, rng } from './craft.js';
import { lathe, TABLE, BOWL } from './room.js';

const CAP = 170;
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
const UP = new THREE.Vector3(0, 1, 0);

export const FRUIT_TYPES = {};

function phys(o) { return new THREE.MeshPhysicalMaterial(o); }

function buildGeometries() {
  // 苺（先端を上にして立てる）
  const sp = [[0, 0], [0.0145, 0], [0.018, 0.005], [0.0195, 0.014], [0.018, 0.025], [0.0135, 0.036], [0.007, 0.045], [0.0015, 0.0495], [0, 0.05]];
  const straw = lathe(sp.map(p => [p[0] * 1.12, p[1] * 1.12]), 28);
  const uv = straw.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  const strawMat = phys({ map: T.strawberry, normalMap: T.strawberryN, normalScale: new THREE.Vector2(0.6, 0.6), roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.18, sheen: 0.2 });
  FRUIT_TYPES.straw = { parts: [[straw, strawMat]], r: 0.02, h: 0.056 };
  FRUIT_TYPES.big = { parts: [[straw, strawMat]], r: 0.046, h: 0.125, scale: 2.3 };

  // ブルーベリー
  const bb = xform(new THREE.SphereGeometry(0.011, 18, 12), { p: [0, 0.011, 0], s: [1, 0.92, 1] });
  const crown = xform(new THREE.TorusGeometry(0.0032, 0.0013, 6, 10), { r: [Math.PI / 2, 0, 0], p: [0, 0.0205, 0] });
  FRUIT_TYPES.blue = {
    parts: [[bb, phys({ color: 0x313d6e, roughness: 0.5, sheen: 1, sheenColor: 0x9aaee0, sheenRoughness: 0.4, clearcoat: 0.1 })],
    [crown, phys({ color: 0x1c1d33, roughness: 0.7 })]], r: 0.011, h: 0.022
  };

  // ラズベリー（小さな粒の集まり）
  const drupes = [];
  for (let row = 0; row < 6; row++) {
    const lat = -0.2 + row * 0.33;
    const n = 9 - Math.abs(row - 2);
    for (let k = 0; k < n; k++) {
      const lon = k / n * 6.283 + row * 0.4;
      const x = Math.cos(lat) * Math.cos(lon) * 0.0115, y = Math.sin(lat) * 0.013 + 0.014, z = Math.cos(lat) * Math.sin(lon) * 0.0115;
      drupes.push(xform(new THREE.SphereGeometry(0.0046, 7, 5), { p: [x, y, z] }));
    }
  }
  drupes.push(xform(new THREE.SphereGeometry(0.011, 10, 8), { p: [0, 0.013, 0], s: [1, 1.2, 1] }));
  FRUIT_TYPES.rasp = { parts: [[merge(drupes), phys({ color: 0xc01b4b, roughness: 0.34, clearcoat: 0.5, clearcoatRoughness: 0.3, sheen: 0.6, sheenColor: 0xff8fb0 })]], r: 0.014, h: 0.029 };

  // さくらんぼ
  const ch = xform(new THREE.SphereGeometry(0.0145, 20, 14), { p: [0, 0.0135, 0], s: [1.05, 0.93, 1] });
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.024, 0), new THREE.Vector3(0.003, 0.038, 0.001), new THREE.Vector3(0.01, 0.055, 0.002), new THREE.Vector3(0.02, 0.064, 0.003)]);
  const stem = new THREE.TubeGeometry(curve, 10, 0.0012, 5, false);
  FRUIT_TYPES.cherry = {
    parts: [[ch, phys({ color: 0x9a0c1c, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.05 })],
    [stem, phys({ color: 0x5a6a2a, roughness: 0.7 })]], r: 0.015, h: 0.028
  };

  // キウイの輪切り（クリームに立てかける）
  const kw = new THREE.CylinderGeometry(0.024, 0.024, 0.007, 28, 1);
  xform(kw, { r: [Math.PI / 2 - 0.35, 0, 0], p: [0, 0.022, 0] });
  FRUIT_TYPES.kiwi = {
    parts: [[kw, [phys({ color: 0x7a5a30, roughness: 0.9, sheen: 1, sheenColor: 0xc8a070 }), phys({ map: T.kiwi, roughness: 0.3, clearcoat: 0.6 }), phys({ map: T.kiwi, roughness: 0.3, clearcoat: 0.6 })]]], r: 0.018, h: 0.045
  };

  // 緑のぶどう
  const gr = xform(new THREE.SphereGeometry(0.011, 18, 12), { p: [0, 0.012, 0], s: [0.95, 1.1, 0.95] });
  FRUIT_TYPES.grape = { parts: [[gr, phys({ color: 0x9cc24a, roughness: 0.16, clearcoat: 0.9, sheen: 0.4, sheenColor: 0xe6ffb0, emissive: 0x18240a })]], r: 0.012, h: 0.025 };

  // みかんの房
  const mg = new THREE.SphereGeometry(0.02, 20, 12);
  const mp = mg.attributes.position;
  for (let i = 0; i < mp.count; i++) {
    const x = mp.getX(i), y = mp.getY(i), z = mp.getZ(i);
    const bend = (x / 0.02) * (x / 0.02) * 0.006;
    mp.setXYZ(i, x, y * 0.5 + 0.009 - bend, z * 0.55);
  }
  mg.computeVertexNormals();
  FRUIT_TYPES.mikan = { parts: [[mg, phys({ color: 0xf59a1e, roughness: 0.38, sheen: 0.8, sheenColor: 0xffd28a, clearcoat: 0.4, emissive: 0x3a1400 })]], r: 0.014, h: 0.02 };
}

export class Fruits {
  constructor(scene) {
    buildGeometries();
    this.list = [];
    this.meshes = {};
    this.bowlPile = [];
    for (const [k, def] of Object.entries(FRUIT_TYPES)) {
      this.meshes[k] = def.parts.map(([geo, mat]) => {
        const m = new THREE.InstancedMesh(geo, mat, k === 'big' ? 4 : CAP);
        m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
        for (let i = 0; i < m.count; i++) m.setMatrixAt(i, ZERO);
        scene.add(m);
        return m;
      });
      this.meshes[k].used = 0;
    }
    this.r = rng(99);
    this.events = [];
  }

  // piece の局所座標に載せる
  add(type, piece, localPos, yaw, tilt = 0) {
    const def = FRUIT_TYPES[type];
    const ms = this.meshes[type];
    const idx = ms.used++;
    const sc = def.scale || 1;
    const local = new THREE.Matrix4().compose(localPos, new THREE.Quaternion().setFromEuler(new THREE.Euler(tilt, yaw, 0)), new THREE.Vector3(sc, sc, sc));
    const f = {
      type, idx, def, piece, local, state: 'ON_CAKE', stage: piece.stage,
      pos: new THREE.Vector3(), quat: new THREE.Quaternion(), scale: sc,
      p0: new THREE.Vector3(), p1: new THREE.Vector3(), t: 0, dur: 0, arc: 0, spin: new THREE.Vector3(),
      wm: new THREE.Matrix4(), radius: def.r * sc
    };
    piece.fruits.push(f);
    this.list.push(f);
    return f;
  }

  worldOf(f) {
    if (f.state === 'ON_CAKE') f.wm.multiplyMatrices(f.piece.wm, f.local);
    return f.wm;
  }

  // 支えを失った果物：いまの位置から外側へ跳ねてテーブルに落ちる
  release(f, outward, slide = 0) {
    if (f.state !== 'ON_CAKE') return;
    this.worldOf(f);
    f.wm.decompose(f.pos, f.quat, _s);
    f.state = 'HOP';
    f.p0.copy(f.pos);
    const land = f.p0.clone().addScaledVector(outward, 0.06 + slide + this.r() * 0.05);
    land.x += (this.r() - 0.5) * 0.04; land.z += (this.r() - 0.5) * 0.04;
    const onTable = land.x > TABLE.x0 + 0.02 && land.x < TABLE.x1 - 0.02 && land.z > TABLE.z0 + 0.02 && land.z < TABLE.z1 - 0.02;
    f.toFloor = !onTable;
    land.y = onTable ? TABLE.y + 0.0015 : 0.0;
    f.p1.copy(land);
    const drop = Math.max(0.02, f.p0.y - land.y);
    f.dur = 0.22 + Math.sqrt(drop) * 0.42;
    f.arc = 0.05 + this.r() * 0.04;
    f.t = 0;
    f.spin.set((this.r() - 0.5) * 14, (this.r() - 0.5) * 6, (this.r() - 0.5) * 14);
    this.events.push({ kind: 'fruitHop', f });
  }

  flick(f) {
    _v.setFromMatrixPosition(this.worldOf(f));
    const out = new THREE.Vector3(BOWL.x - _v.x, 0, BOWL.z - _v.z).normalize();
    this.release(f, out, 0.02);
  }

  bowlSlot(radius) {
    // いちばん低く落ち着ける位置を探す
    let best = null, bestY = 1e9;
    for (let k = 0; k < 36; k++) {
      const a = this.r() * 6.283, rr = Math.sqrt(this.r()) * (BOWL.r - radius - 0.006);
      const x = BOWL.x + Math.cos(a) * rr, z = BOWL.z + Math.sin(a) * rr;
      const rn = rr / BOWL.r;
      let y = BOWL.y + 0.008 + BOWL.depth * Math.pow(rn, 2.2) * 0.9;
      for (const o of this.bowlPile) {
        const dx = o.x - x, dz = o.z - z, d2 = dx * dx + dz * dz, rs = (o.r + radius) * 0.92;
        if (d2 < rs * rs) y = Math.max(y, o.y + Math.sqrt(rs * rs - d2) - radius * 0.0);
      }
      if (y < bestY) { bestY = y; best = { x, y, z, r: radius }; }
    }
    this.bowlPile.push(best);
    return best;
  }

  update(dt) {
    const out = [];
    for (const f of this.list) {
      const st = f.state;
      if (st === 'HOP') {
        f.t += dt;
        const s = Math.min(1, f.t / f.dur);
        f.pos.lerpVectors(f.p0, f.p1, s);
        f.pos.y = f.p0.y + (f.p1.y - f.p0.y) * s * s + f.arc * 4 * s * (1 - s);
        _q.setFromEuler(new THREE.Euler(f.spin.x * dt, f.spin.y * dt, f.spin.z * dt));
        f.quat.multiply(_q);
        if (s >= 1) {
          if (f.toFloor) { f.state = 'FLOOR'; f.pos.y = 0.001; out.push({ kind: 'fruitFloor', f }); }
          else {
            f.state = 'ROLL';
            const ex = f.pos.x - BOWL.x, ez = f.pos.z - BOWL.z, el = Math.hypot(ex, ez) || 1;
            f.entry = new THREE.Vector3(BOWL.x + ex / el * (BOWL.r + 0.02), TABLE.y + 0.0015, BOWL.z + ez / el * (BOWL.r + 0.02));
            f.speed = 0.35 + this.r() * 0.2;
            f.pos.y = TABLE.y + 0.0015;
            out.push({ kind: 'fruitLand', f });
          }
        }
      } else if (st === 'ROLL') {
        _v.subVectors(f.entry, f.pos); _v.y = 0;
        const d = _v.length();
        f.speed = Math.min(1.1, f.speed + dt * 1.6);
        const step = Math.min(d, f.speed * dt);
        if (d > 1e-5) {
          _v.multiplyScalar(1 / d);
          f.pos.addScaledVector(_v, step);
          const axis = new THREE.Vector3().crossVectors(UP, _v).normalize();
          _q.setFromAxisAngle(axis, step / Math.max(0.008, f.radius));
          f.quat.premultiply(_q);
        }
        if (d < 0.004) {
          f.state = 'INTO'; f.t = 0; f.dur = 0.34;
          f.p0.copy(f.pos);
          const slot = this.bowlSlot(f.radius);
          f.p1.set(slot.x, slot.y, slot.z);
          f.arc = 0.09;
        }
      } else if (st === 'INTO') {
        f.t += dt;
        const s = Math.min(1, f.t / f.dur);
        f.pos.lerpVectors(f.p0, f.p1, s);
        f.pos.y = f.p0.y + (f.p1.y - f.p0.y) * s + f.arc * 4 * s * (1 - s);
        if (s >= 1) {
          f.state = 'IN_BOWL';
          // 器の中では上を向いて落ち着く
          const yaw = this.r() * 6.283;
          f.quat.setFromEuler(new THREE.Euler((this.r() - 0.5) * 0.9, yaw, (this.r() - 0.5) * 0.9));
          out.push({ kind: 'fruitBowl', f });
        }
      }
    }
    // 行列
    for (const f of this.list) {
      const ms = this.meshes[f.type];
      if (f.state === 'GONE') { for (const m of ms) m.setMatrixAt(f.idx, ZERO); continue; }
      if (f.state === 'ON_CAKE') this.worldOf(f);
      else f.wm.compose(f.pos, f.quat, _s.set(f.scale, f.scale, f.scale));
      for (const m of ms) m.setMatrixAt(f.idx, f.wm);
    }
    for (const k in this.meshes) for (const m of this.meshes[k]) m.instanceMatrix.needsUpdate = true;
    return out;
  }

  counts() {
    const c = { onCake: 0, moving: 0, bowl: 0, floor: 0 };
    for (const f of this.list) {
      if (f.state === 'ON_CAKE') c.onCake++;
      else if (f.state === 'IN_BOWL') c.bowl++;
      else if (f.state === 'FLOOR') c.floor++;
      else if (f.state !== 'GONE') c.moving++;
    }
    return c;
  }

  // 床の果物だけ片づける（段階の切り替え時）
  clearStage(stageIdx) {
    for (const f of this.list) if (f.stage === stageIdx && (f.state === 'FLOOR' || f.state === 'ON_CAKE')) f.state = 'GONE';
  }

  // 画面上の果物を拾う
  hitTest(ray, maxDist) {
    let best = null, bd = maxDist;
    for (const f of this.list) {
      if (f.state !== 'ON_CAKE') continue;
      _v.setFromMatrixPosition(this.worldOf(f));
      _v.y += f.def.h * f.scale * 0.5;
      const d = ray.distanceSqToPoint(_v);
      const rr = f.radius * 1.5;
      if (d < rr * rr) {
        const t = _v.sub(ray.origin).dot(ray.direction);
        if (t < bd) { bd = t; best = f; }
      }
    }
    return best ? { f: best, dist: bd } : null;
  }
}
