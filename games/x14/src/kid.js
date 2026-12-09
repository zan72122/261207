import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// 5歳児の体のサイズ（メートル）
export const K = {
  pelvisY: 0.528,
  hipX: 0.056,
  hipDrop: 0.035,
  thigh: 0.225,
  shin: 0.215,
  ankleY: 0.062,
  shoulderX: 0.118,
  shoulderY: 0.255,
  upper: 0.2,
  fore: 0.18,
  neckY: 0.325,
  headUp: 0.105,
  headR: 0.125,
};

const V = THREE.Vector3;
const UP = new V(0, 1, 0);
const _c = new THREE.Color();

function paint(geo, hex) {
  _c.set(hex);
  const n = geo.attributes.position.count;
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    a[i * 3] = _c.r;
    a[i * 3 + 1] = _c.g;
    a[i * 3 + 2] = _c.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return geo;
}

function merge(list) {
  return mergeGeometries(list, false);
}

function capY(r, len, hex, y0 = 0, rs = 12) {
  const g = new THREE.CapsuleGeometry(r, len, 4, rs);
  g.translate(0, y0 + len / 2, 0);
  return paint(g, hex);
}

function sph(r, hex, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, ws = 16, hs = 12) {
  const g = new THREE.SphereGeometry(r, ws, hs);
  g.scale(sx, sy, sz);
  g.translate(x, y, z);
  return paint(g, hex);
}

function lathe(pts, hex, sz = 0.8, seg = 28) {
  const g = new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    seg
  );
  g.scale(1, 1, sz);
  return paint(g, hex);
}

function buildBody(s) {
  const parts = [];
  parts.push(
    lathe(
      [
        [0.0, -0.03],
        [0.098, -0.03],
        [0.11, 0.0],
        [0.117, 0.06],
        [0.12, 0.13],
        [0.118, 0.19],
        [0.11, 0.232],
        [0.092, 0.262],
        [0.058, 0.281],
        [0.0, 0.29],
      ],
      s.shirt
    )
  );
  if (s.stripe) {
    // ボーダー
    for (const y of [0.04, 0.1, 0.16, 0.22]) {
      const r = y < 0.2 ? 0.1205 : 0.113;
      const g = new THREE.CylinderGeometry(r, r, 0.022, 28, 1, true);
      g.scale(1, 1, 0.8);
      g.translate(0, y, 0);
      parts.push(paint(g, s.stripe));
    }
  }
  const collar = new THREE.TorusGeometry(0.05, 0.011, 8, 22);
  collar.rotateX(Math.PI / 2);
  collar.scale(1, 1, 0.85);
  collar.translate(0, 0.282, 0.004);
  parts.push(paint(collar, s.collar || s.shirt));
  const neck = new THREE.CylinderGeometry(0.036, 0.04, 0.1, 14);
  neck.translate(0, 0.32, 0);
  parts.push(paint(neck, s.skin));
  if (s.skirt) {
    parts.push(
      lathe(
        [
          [0.15, -0.128],
          [0.158, -0.137],
          [0.166, -0.13],
          [0.142, -0.07],
          [0.119, -0.005],
          [0.113, 0.035],
          [0.0, 0.035],
        ],
        s.bottom,
        0.85,
        30
      )
    );
  } else {
    parts.push(
      lathe(
        [
          [0.0, -0.095],
          [0.112, -0.095],
          [0.12, -0.07],
          [0.12, -0.02],
          [0.114, 0.035],
          [0.0, 0.035],
        ],
        s.bottom,
        0.82
      )
    );
  }
  return merge(parts);
}

function buildHead(s) {
  const R = K.headR;
  const head = new THREE.SphereGeometry(R, 30, 22);
  head.scale(1, 0.97, 0.95);
  const skin = new THREE.Color(s.skin);
  const blush = new THREE.Color('#f39a92');
  const nor = head.attributes.normal;
  const col = new Float32Array(nor.count * 3);
  const c1 = new V(0.56, -0.3, 0.77).normalize();
  const c2 = new V(-0.56, -0.3, 0.77).normalize();
  const n = new V();
  const tmp = new THREE.Color();
  for (let i = 0; i < nor.count; i++) {
    n.fromBufferAttribute(nor, i);
    const w = Math.max(n.dot(c1), n.dot(c2));
    const b = THREE.MathUtils.smoothstep(w, 0.9, 0.99) * 0.55;
    tmp.copy(skin).lerp(blush, b);
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
  }
  head.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const parts = [head];
  parts.push(sph(0.03, s.skin, 0.121, -0.012, -0.004, 0.55, 1, 0.8, 12, 10));
  parts.push(sph(0.03, s.skin, -0.121, -0.012, -0.004, 0.55, 1, 0.8, 12, 10));
  parts.push(sph(0.016, s.skin, 0, -0.024, 0.117, 1.1, 0.85, 0.9, 12, 10));
  return merge(parts);
}

function buildEye() {
  return merge([
    sph(0.0185, '#22150f', 0, 0, 0, 0.82, 1.14, 0.5, 12, 8),
    sph(0.0058, '#ffffff', 0.0055, 0.0078, 0.0085, 1, 1, 1, 8, 6),
    sph(0.003, '#ffffff', -0.004, -0.006, 0.0085, 1, 1, 1, 8, 6),
  ]);
}

function buildHair(s) {
  const hc = s.hairColor;
  const parts = [];
  const tilt = s.hair === 'short' ? -0.86 : s.hair === 'bob' ? -0.72 : -0.76;
  const cap = new THREE.SphereGeometry(0.1335, 30, 18, 0, Math.PI * 2, 0, 1.98);
  cap.rotateX(tilt);
  cap.scale(1.0, 0.985, 0.975);
  parts.push(paint(cap, hc));
  const tie = s.tie || '#e8506a';
  if (s.hair === 'short') {
    parts.push(sph(0.034, hc, 0.025, 0.122, 0.02, 1.2, 0.45, 1.1, 12, 8));
  } else if (s.hair === 'bob') {
    const band = new THREE.SphereGeometry(0.143, 36, 10, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 1.1, 0.95);
    band.scale(1.02, 1.0, 0.98);
    parts.push(paint(band, hc));
  } else if (s.hair === 'pigtails') {
    for (const sx of [1, -1]) {
      const g = new THREE.SphereGeometry(0.047, 14, 12);
      g.scale(0.78, 1.3, 0.82);
      g.rotateZ(sx * 0.55);
      g.translate(sx * 0.148, -0.02, -0.05);
      parts.push(paint(g, hc));
      parts.push(sph(0.018, tie, sx * 0.125, 0.02, -0.045, 1, 1, 1, 10, 8));
    }
  } else if (s.hair === 'ponytail') {
    const g = new THREE.SphereGeometry(0.05, 14, 12);
    g.scale(0.82, 1.65, 0.82);
    g.rotateX(0.35);
    g.translate(0, -0.015, -0.155);
    parts.push(paint(g, hc));
    parts.push(sph(0.02, tie, 0, 0.06, -0.128, 1, 1, 1, 10, 8));
  } else if (s.hair === 'bun') {
    parts.push(sph(0.056, hc, 0, 0.115, -0.07, 1, 0.95, 1, 16, 12));
    const t = new THREE.TorusGeometry(0.035, 0.008, 6, 16);
    t.rotateX(Math.PI / 2 + 0.6);
    t.translate(0, 0.088, -0.055);
    parts.push(paint(t, tie));
  }
  return merge(parts);
}

function buildCap() {
  const parts = [];
  const crown = new THREE.CylinderGeometry(0.118, 0.13, 0.078, 30);
  crown.translate(0, 0.118, -0.008);
  parts.push(paint(crown, '#22325e'));
  const band = new THREE.CylinderGeometry(0.131, 0.133, 0.02, 30, 1, true);
  band.translate(0, 0.086, -0.008);
  parts.push(paint(band, '#d6ad48'));
  const visor = new THREE.CylinderGeometry(0.1, 0.1, 0.01, 24, 1, false, -Math.PI / 2, Math.PI);
  visor.scale(1, 1, 0.72);
  visor.rotateX(0.32);
  visor.translate(0, 0.085, 0.095);
  parts.push(paint(visor, '#151515'));
  const pin = sph(0.014, '#e8c25a', 0, 0.12, 0.119, 1, 1, 0.4, 10, 8);
  parts.push(pin);
  const g = merge(parts);
  g.rotateX(-0.12);
  return g;
}

function buildShoe(s) {
  const body = new THREE.CapsuleGeometry(0.036, 0.085, 4, 12);
  body.rotateX(Math.PI / 2);
  body.scale(0.9, 0.62, 1);
  body.translate(0, -0.036, 0.03);
  const toe = new THREE.SphereGeometry(0.04, 14, 10);
  toe.scale(0.88, 0.56, 0.62);
  toe.translate(0, -0.041, 0.083);
  const sole = new THREE.CapsuleGeometry(0.038, 0.088, 3, 12);
  sole.rotateX(Math.PI / 2);
  sole.scale(0.94, 0.25, 1.02);
  sole.translate(0, -0.052, 0.03);
  return merge([paint(body, '#f3f1ec'), paint(toe, s.shoe), paint(sole, s.shoe)]);
}

let FACE = null;
function faceGeos() {
  if (FACE) return FACE;
  const eyes = (sy) =>
    [1, -1].map((sx) => {
      const g = buildEye();
      g.scale(1, sy, 1);
      const d = new V(sx * 0.37, 0.025, 0.93).normalize();
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0, 0, 1), d));
      const pos = d.clone().multiplyScalar(K.headR * 0.948);
      pos.z *= 0.985;
      g.translate(pos.x, pos.y, pos.z);
      return g;
    });
  const smile = () => {
    const g = new THREE.TorusGeometry(0.02, 0.0042, 6, 14, Math.PI);
    g.rotateZ(Math.PI);
    g.rotateX(0.4);
    g.translate(0, -0.047, 0.113);
    return paint(g, '#9a3d35');
  };
  const open = () => {
    const o = new THREE.CircleGeometry(0.026, 16, Math.PI, Math.PI);
    o.scale(1, 0.95, 1);
    paint(o, '#7a2723');
    const tongue = new THREE.CircleGeometry(0.014, 12, Math.PI, Math.PI);
    tongue.translate(0, -0.011, 0.0008);
    paint(tongue, '#e77b7b');
    const top = new THREE.PlaneGeometry(0.05, 0.004);
    top.translate(0, -0.001, 0.0006);
    paint(top, '#7a2723');
    const g = merge([o, tongue, top].map((x) => x.toNonIndexed()));
    g.rotateX(0.38);
    g.translate(0, -0.043, 0.112);
    return g;
  };
  const ni = (list) => merge(list.map((x) => (x.index ? x.toNonIndexed() : x)));
  FACE = {
    smile: ni([...eyes(1), smile()]),
    open: ni([...eyes(1), open()]),
    bsmile: ni([...eyes(0.12), smile()]),
    bopen: ni([...eyes(0.12), open()]),
  };
  return FACE;
}

// 2関節のIK
const _D = new V();
const _B = new V();
function ik(A, T, L1, L2, pole, outJ, outE) {
  _D.subVectors(T, A);
  let dist = _D.length();
  if (dist < 1e-6) {
    _D.set(0, -1, 0);
    dist = 1e-6;
  } else _D.divideScalar(dist);
  dist = Math.min(Math.max(dist, Math.abs(L1 - L2) + 1e-3), L1 + L2 - 1e-4);
  const a = (L1 * L1 + dist * dist - L2 * L2) / (2 * dist);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  _B.copy(pole).addScaledVector(_D, -pole.dot(_D));
  if (_B.lengthSq() < 1e-8) _B.set(0, 0, 1);
  _B.normalize();
  outJ.copy(A).addScaledVector(_D, a).addScaledVector(_B, h);
  outE.copy(A).addScaledVector(_D, dist);
}

const _dir = new V();
function place(mesh, a, b) {
  mesh.position.copy(a);
  _dir.subVectors(b, a).normalize();
  mesh.quaternion.setFromUnitVectors(UP, _dir);
}

export function makePose() {
  return {
    pelvis: new V(0, K.pelvisY, 0),
    pitch: 0,
    roll: 0,
    yaw: 0,
    breath: 0,
    headYaw: 0,
    headPitch: 0,
    headRoll: 0,
    ankle: [new V(0.065, K.ankleY, 0), new V(-0.065, K.ankleY, 0)],
    footYaw: [0, 0],
    footPitch: [0, 0],
    kneePole: [new V(0.12, 0, 1), new V(-0.12, 0, 1)],
    hand: [new V(0.15, 0.3, 0.03), new V(-0.15, 0.3, 0.03)],
    elbowPole: [new V(1, -0.5, -0.8), new V(-1, -0.5, -0.8)],
  };
}

export function copyPose(a, o) {
  o.pelvis.copy(a.pelvis);
  o.pitch = a.pitch;
  o.roll = a.roll;
  o.yaw = a.yaw;
  o.breath = a.breath;
  o.headYaw = a.headYaw;
  o.headPitch = a.headPitch;
  o.headRoll = a.headRoll;
  for (let i = 0; i < 2; i++) {
    o.ankle[i].copy(a.ankle[i]);
    o.footYaw[i] = a.footYaw[i];
    o.footPitch[i] = a.footPitch[i];
    o.kneePole[i].copy(a.kneePole[i]);
    o.hand[i].copy(a.hand[i]);
    o.elbowPole[i].copy(a.elbowPole[i]);
  }
  return o;
}

export function lerpPose(a, b, w, o) {
  const L = (x, y) => x + (y - x) * w;
  o.pelvis.lerpVectors(a.pelvis, b.pelvis, w);
  o.pitch = L(a.pitch, b.pitch);
  o.roll = L(a.roll, b.roll);
  o.yaw = L(a.yaw, b.yaw);
  o.breath = L(a.breath, b.breath);
  o.headYaw = L(a.headYaw, b.headYaw);
  o.headPitch = L(a.headPitch, b.headPitch);
  o.headRoll = L(a.headRoll, b.headRoll);
  for (let i = 0; i < 2; i++) {
    o.ankle[i].lerpVectors(a.ankle[i], b.ankle[i], w);
    o.footYaw[i] = L(a.footYaw[i], b.footYaw[i]);
    o.footPitch[i] = L(a.footPitch[i], b.footPitch[i]);
    o.kneePole[i].lerpVectors(a.kneePole[i], b.kneePole[i], w);
    o.hand[i].lerpVectors(a.hand[i], b.hand[i], w);
    o.elbowPole[i].lerpVectors(a.elbowPole[i], b.elbowPole[i], w);
  }
  return o;
}

const _S = new V();
const _E = new V();
const _W = new V();
const _H = new V();
const _Kn = new V();
const _A = new V();

export class Kid {
  constructor(spec, mats, blobTex) {
    this.spec = spec;
    this.seed = Math.random() * 100;
    const root = (this.root = new THREE.Group());
    this.torso = new THREE.Group();
    root.add(this.torso);
    const body = (this.body = new THREE.Mesh(buildBody(spec), mats.body));
    this.torso.add(body);
    this.head = new THREE.Group();
    this.head.position.set(0, K.neckY, 0);
    this.torso.add(this.head);
    const hc = (this.headC = new THREE.Group());
    hc.position.y = K.headUp;
    this.head.add(hc);
    hc.add(new THREE.Mesh(buildHead(spec), mats.skin));
    hc.add(new THREE.Mesh(buildHair(spec), mats.hair));
    if (spec.cap) hc.add(new THREE.Mesh(buildCap(), mats.body));
    // 顔（目と口）は表情ごとに1つにまとめた形を切りかえる
    const F = faceGeos();
    this.faces = {};
    for (const k of Object.keys(F)) {
      const m = new THREE.Mesh(F[k], mats.eye);
      m.visible = k === 'smile';
      hc.add(m);
      this.faces[k] = m;
    }
    this.mouthOpen = false;
    this.blinking = false;

    const ua = merge([capY(0.035, K.upper, spec.skin, 0), capY(0.047, K.upper * 0.4, spec.shirt, -0.012)]);
    const fa = merge([capY(0.031, K.fore, spec.skin, 0), sph(0.039, spec.skin, 0, K.fore + 0.03, 0, 0.92, 1.12, 0.78, 14, 10)]);
    const thParts = [capY(0.053, K.thigh, spec.legs || spec.skin, 0)];
    if (!spec.skirt) thParts.push(capY(0.064, K.thigh * 0.36, spec.bottom, -0.012));
    const th = merge(thParts);
    const sh = merge([capY(0.045, K.shin, spec.legs || spec.skin, 0), paint(new THREE.CylinderGeometry(0.049, 0.047, 0.075, 14).translate(0, K.shin - 0.025, 0), spec.sock || '#ffffff')]);
    const shoe = buildShoe(spec);
    const mk = (g) => {
      const m = new THREE.Mesh(g, mats.body);
      root.add(m);
      return m;
    };
    this.ua = [mk(ua), mk(ua)];
    this.fa = [mk(fa), mk(fa)];
    this.th = [mk(th), mk(th)];
    this.sh = [mk(sh), mk(sh)];
    this.shoe = [mk(shoe), mk(shoe)];
    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    // 小さい部分は影を落とさない（軽くするため）
    for (const m of [...this.fa, ...this.shoe, ...this.ua, ...Object.values(this.faces)]) m.castShadow = false;

    const blob = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.42, depthWrite: false, color: 0x000000 })
    );
    blob.position.y = 0.012;
    blob.renderOrder = 2;
    root.add(blob);
    this.blob = blob;

    this.pose = makePose();
    this.blinkT = 1 + Math.random() * 3;
    this.blinkA = 0;
    this.lean = 0;
    this.leanV = 0;
    this.hop = 0;
    this.happy = 0;
    this.shoulderTop = [new V(), new V()];
    this.backPoint = new V();
  }

  setExpression(open) {
    this.mouthOpen = open;
    this.updateFace();
  }

  updateFace() {
    const key = (this.blinking ? 'b' : '') + (this.mouthOpen ? 'open' : 'smile');
    if (key === this.faceKey) return;
    this.faceKey = key;
    for (const k in this.faces) this.faces[k].visible = k === key;
  }

  // 押されたとき（前によろける）
  jolt(s = 1) {
    this.leanV += 2.3 * s;
  }
  effort(s = 1) {
    this.leanV += 1.2 * s;
  }

  tick(dt) {
    // 押しの揺れ（ばね）
    const acc = -140 * this.lean - 11 * this.leanV;
    this.leanV += acc * dt;
    this.lean += this.leanV * dt;
    // まばたき
    this.blinkT -= dt;
    if (this.blinkT < 0) {
      this.blinkA = 0.14;
      this.blinkT = 1.6 + Math.random() * 4.5;
      if (Math.random() < 0.15) this.blinkT = 0.25;
    }
    let b = false;
    if (this.blinkA > 0) {
      this.blinkA -= dt;
      b = true;
    }
    if (b !== this.blinking) {
      this.blinking = b;
      this.updateFace();
    }
  }

  apply() {
    const p = this.pose;
    this.torso.position.copy(p.pelvis);
    this.torso.rotation.set(p.pitch + this.lean, p.yaw, p.roll, 'YXZ');
    const b = p.breath;
    this.body.scale.set(1 + b * 0.5, 1 + b * 0.25, 1 + b);
    this.head.rotation.set(p.headPitch - this.lean * 0.6, p.headYaw, p.headRoll, 'YXZ');
    this.torso.updateMatrix();
    for (let i = 0; i < 2; i++) {
      const sx = i === 0 ? 1 : -1;
      _S.set(sx * K.shoulderX, K.shoulderY, 0).applyMatrix4(this.torso.matrix);
      ik(_S, p.hand[i], K.upper, K.fore, p.elbowPole[i], _E, _W);
      place(this.ua[i], _S, _E);
      place(this.fa[i], _E, _W);
      _H.set(sx * K.hipX, -K.hipDrop, 0).applyAxisAngle(UP, p.yaw).add(p.pelvis);
      ik(_H, p.ankle[i], K.thigh, K.shin, p.kneePole[i], _Kn, _A);
      place(this.th[i], _H, _Kn);
      place(this.sh[i], _Kn, _A);
      this.shoe[i].position.copy(_A);
      this.shoe[i].rotation.set(p.footPitch[i], p.footYaw[i], 0, 'YXZ');
    }
    this.root.updateMatrixWorld(true);
    for (let i = 0; i < 2; i++) {
      const sx = i === 0 ? 1 : -1;
      this.shoulderTop[i].set(sx * 0.098, K.shoulderY + 0.05, -0.012).applyMatrix4(this.torso.matrixWorld);
    }
    this.backPoint.set(0, 0.2, -0.13).applyMatrix4(this.torso.matrixWorld);
  }

  // 立ち・歩き・走り
  standPose(t, o = {}) {
    const p = this.pose;
    const amp = o.amp || 0;
    const ph = o.phase || 0;
    const step = (o.step ?? 0.066) * amp;
    const lift = (o.lift ?? 0.045) * amp;
    const bob = (o.bob ?? 0.008) * amp;
    const sp = Math.sin(ph);
    const cp = Math.cos(ph);
    p.pelvis.set(Math.sin(ph) * 0.006 * amp, K.pelvisY - bob + bob * Math.cos(2 * ph), 0);
    p.pitch = o.lean || 0;
    p.yaw = -0.07 * amp * sp;
    p.roll = 0.025 * amp * cp;
    p.breath = 0.018 * Math.sin(t * 1.7 + this.seed);
    p.ankle[0].set(0.064, K.ankleY + lift * Math.max(0, cp), step * sp);
    p.ankle[1].set(-0.064, K.ankleY + lift * Math.max(0, -cp), -step * sp);
    p.footPitch[0] = -0.25 * lift * 10 * Math.max(0, cp) * sp;
    p.footPitch[1] = 0.25 * lift * 10 * Math.max(0, -cp) * sp;
    p.footYaw[0] = 0.08;
    p.footYaw[1] = -0.08;
    p.kneePole[0].set(0.1, 0, 1);
    p.kneePole[1].set(-0.1, 0, 1);
    p.headPitch = o.headPitch ?? 0.05;
    p.headRoll = 0;
    // 腕：ふりふり
    const swing = (o.swing ?? 0.06) * amp;
    const ay = o.armY ?? 0.43;
    p.hand[0].set(0.15, ay + Math.abs(sp) * swing * 0.4, 0.03 - swing * sp);
    p.hand[1].set(-0.15, ay + Math.abs(sp) * swing * 0.4, 0.03 + swing * sp);
    p.elbowPole[0].set(0.6, -0.3, -1);
    p.elbowPole[1].set(-0.6, -0.3, -1);
  }

  sitPose(kind, t) {
    const p = this.pose;
    p.breath = 0.02 * Math.sin(t * 1.6 + this.seed);
    p.yaw = 0;
    p.roll = 0;
    p.headRoll = 0;
    p.footYaw[0] = p.footYaw[1] = 0;
    p.footPitch[0] = p.footPitch[1] = 0;
    p.elbowPole[0].set(0.8, -0.4, -0.6);
    p.elbowPole[1].set(-0.8, -0.4, -0.6);
    if (kind === 'long') {
      p.pelvis.set(0, 0.112, -0.07);
      p.pitch = 0.1;
      p.ankle[0].set(0.1, 0.05, 0.34);
      p.ankle[1].set(-0.1, 0.05, 0.34);
      p.kneePole[0].set(0.2, 1, 0.3);
      p.kneePole[1].set(-0.2, 1, 0.3);
      p.footPitch[0] = p.footPitch[1] = -1.15;
    } else if (kind === 'vee') {
      p.pelvis.set(0, 0.112, -0.07);
      p.pitch = 0.12;
      p.ankle[0].set(0.2, 0.05, 0.3);
      p.ankle[1].set(-0.2, 0.05, 0.3);
      p.kneePole[0].set(0.4, 1, 0.2);
      p.kneePole[1].set(-0.4, 1, 0.2);
      p.footPitch[0] = p.footPitch[1] = -1.15;
      p.footYaw[0] = 0.35;
      p.footYaw[1] = -0.35;
    } else if (kind === 'cross') {
      p.pelvis.set(0, 0.11, -0.05);
      p.pitch = 0.14;
      p.ankle[0].set(-0.05, 0.05, 0.17);
      p.ankle[1].set(0.06, 0.05, 0.12);
      p.kneePole[0].set(1, 0.25, 0.4);
      p.kneePole[1].set(-1, 0.25, 0.4);
      p.footYaw[0] = -1.25;
      p.footYaw[1] = 1.25;
    } else {
      // 正座
      p.pelvis.set(0, 0.235, -0.03);
      p.pitch = 0.08;
      p.ankle[0].set(0.07, 0.042, -0.1);
      p.ankle[1].set(-0.07, 0.042, -0.1);
      p.kneePole[0].set(0.05, -0.15, 1);
      p.kneePole[1].set(-0.05, -0.15, 1);
      p.footYaw[0] = p.footYaw[1] = Math.PI;
      p.footPitch[0] = p.footPitch[1] = -0.15;
    }
    p.headPitch = 0.2;
    p.headYaw = 0;
  }

  // 前の子の肩に手を置く（targetKid のワールド座標→自分のローカル）
  holdTargets(front, out0, out1) {
    const inv = this._inv || (this._inv = new THREE.Matrix4());
    inv.copy(this.root.matrixWorld).invert();
    out0.copy(front.shoulderTop[0]).applyMatrix4(inv);
    out1.copy(front.shoulderTop[1]).applyMatrix4(inv);
    out0.z -= 0.035;
    out1.z -= 0.035;
    out0.y -= 0.005;
    out1.y -= 0.005;
  }
}
