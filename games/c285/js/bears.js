// bears.js — こぐまの子と、ママぐま。関節ごとの姿勢を毎フレーム与えて動かす
import * as THREE from '../vendor/three.module.min.js';
import { T, merge, xform } from './craft.js';

function phys(o) { return new THREE.MeshPhysicalMaterial(o); }
function furMat(color, sheenColor) {
  return phys({ color, roughness: 0.86, sheen: 1, sheenColor, sheenRoughness: 0.55, bumpMap: T.fur, bumpScale: 0.6 });
}
function mesh(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
function ell(r, sx, sy, sz, seg = 32) { const g = new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)); g.scale(sx, sy, sz); return g; }
function capsule(r, len, seg = 16) { return new THREE.CapsuleGeometry(r, len, 6, seg); }

const shared = {};
function mats() {
  if (shared.eye) return shared;
  shared.eye = phys({ color: 0x120c08, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02 });
  shared.glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  shared.nose = phys({ color: 0x2a1a12, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1 });
  shared.mouth = phys({ color: 0x5e1a1e, roughness: 0.5 });
  shared.tongue = phys({ color: 0xe0707c, roughness: 0.4, clearcoat: 0.4 });
  shared.blush = new THREE.MeshBasicMaterial({ color: 0xff8f9a, transparent: true, opacity: 0.42, depthWrite: false });
  shared.brow = phys({ color: 0x4a2c18, roughness: 0.8 });
  shared.innerEar = phys({ color: 0xe8a49a, roughness: 0.7, sheen: 0.6, sheenColor: 0xffd0c8 });
  shared.pad = phys({ color: 0x8a5a44, roughness: 0.6 });
  shared.bib = phys({ map: T.bib, roughness: 0.8, sheen: 0.6, sheenColor: 0xffffff, side: THREE.DoubleSide });
  shared.apron = phys({ color: 0xfffbf5, roughness: 0.85, sheen: 0.8, sheenColor: 0xffffff, side: THREE.DoubleSide });
  shared.frill = phys({ color: 0xf2b8c2, roughness: 0.8, sheen: 0.6, sheenColor: 0xffffff });
  shared.bow = phys({ color: 0xe5647a, roughness: 0.55, sheen: 0.8, sheenColor: 0xffc0cc, clearcoat: 0.2 });
  shared.cloth = phys({ color: 0x8fb4d8, roughness: 0.85, sheen: 0.6, sheenColor: 0xe0f0ff });
  return shared;
}

export function makeBear(kind) {
  const S = mats();
  const kid = kind === 'kid';
  const fur = kid ? furMat(0xcf9156, 0xffe1b8) : furMat(0x8c5a38, 0xe8c2a0);
  const light = kid ? furMat(0xf2d2ac, 0xfff2de) : furMat(0xd9b28c, 0xfbe6cf);
  const sc = kid ? 1 : 1.32;
  const root = new THREE.Group();
  const hips = new THREE.Group();
  root.add(hips);
  const J = { root, hips, kind };

  // 胴
  const torso = new THREE.Group();
  hips.add(torso);
  J.torso = torso;
  const bodyR = 0.15 * sc;
  const body = mesh(ell(bodyR, 1, kid ? 1.08 : 1.3, 0.94), fur);
  body.position.y = bodyR * (kid ? 0.95 : 1.15);
  torso.add(body);
  J.body = body;
  const belly = mesh(ell(bodyR * 0.72, 1, 1.15, 0.6), light);
  belly.position.set(0, body.position.y - bodyR * 0.08, bodyR * 0.62);
  torso.add(belly);
  J.belly = belly;

  if (kid) {
    // よだれかけ
    const bibGeo = new THREE.SphereGeometry(bodyR * 1.05, 32, 16, Math.PI * 0.18, Math.PI * 0.64, Math.PI * 0.12, Math.PI * 0.36);
    const bib = mesh(bibGeo, S.bib);
    bib.scale.set(1, 1.08, 0.98);
    bib.position.y = body.position.y;
    torso.add(bib);
    const bibEdge = mesh(new THREE.TorusGeometry(bodyR * 0.62, 0.006, 6, 32, Math.PI), S.frill);
    bibEdge.position.set(0, body.position.y - bodyR * 0.28, bodyR * 0.86); bibEdge.rotation.set(0.35, 0, Math.PI);
    torso.add(bibEdge);
  } else {
    // エプロンとフリル
    const apGeo = new THREE.SphereGeometry(bodyR * 1.04, 32, 20, Math.PI * 0.2, Math.PI * 0.6, Math.PI * 0.35, Math.PI * 0.55);
    const ap = mesh(apGeo, S.apron);
    ap.scale.set(1, 1.3, 0.97); ap.position.y = body.position.y;
    torso.add(ap);
    const fr = mesh(new THREE.TorusGeometry(bodyR * 0.8, 0.012, 8, 40, Math.PI * 0.95), S.frill);
    fr.position.set(0, body.position.y - bodyR * 1.05, bodyR * 0.45); fr.rotation.set(Math.PI / 2 + 0.5, 0, Math.PI * 0.025);
    fr.scale.set(1, 0.9, 1);
    torso.add(fr);
    const pocket = mesh(ell(0.045, 1, 0.8, 0.25), S.frill);
    pocket.position.set(0.05, body.position.y - bodyR * 0.45, bodyR * 0.94);
    torso.add(pocket);
    const tie = mesh(new THREE.TorusGeometry(bodyR * 0.96, 0.01, 6, 40), S.frill);
    tie.rotation.x = Math.PI / 2; tie.position.y = body.position.y + bodyR * 0.1; tie.scale.set(1, 0.95, 1);
    torso.add(tie);
  }

  // 頭
  const neck = new THREE.Group();
  neck.position.y = body.position.y + bodyR * (kid ? 0.92 : 1.15);
  torso.add(neck);
  const head = new THREE.Group();
  neck.add(head);
  J.neck = neck; J.head = head;
  const hr = 0.135 * (kid ? 1 : 1.16);
  const skull = mesh(ell(hr, 1.06, 0.96, 1), fur);
  skull.position.y = hr * 0.88;
  head.add(skull);
  const hy = skull.position.y;
  J.hy = hy; J.hr = hr;
  const muzzle = mesh(ell(hr * 0.48, 1.18, 0.82, 0.9), light);
  muzzle.position.set(0, hy - hr * 0.3, hr * 0.78);
  head.add(muzzle);
  const nose = mesh(ell(hr * 0.15, 1.35, 0.9, 0.9, 20), S.nose);
  nose.position.set(0, hy - hr * 0.12, hr * 1.2);
  head.add(nose);
  const noseGlint = mesh(new THREE.SphereGeometry(hr * 0.035, 8, 6), S.glint, false);
  noseGlint.position.set(hr * 0.05, hy - hr * 0.06, hr * 1.32);
  head.add(noseGlint);
  // 口（開閉）
  const mouth = new THREE.Group();
  mouth.position.set(0, hy - hr * 0.5, hr * 1.1);
  head.add(mouth);
  const mouthIn = mesh(ell(hr * 0.2, 1.2, 1, 0.5, 20), S.mouth, false);
  mouth.add(mouthIn);
  const tongue = mesh(ell(hr * 0.13, 1.2, 0.5, 0.6, 16), S.tongue, false);
  tongue.position.set(0, -hr * 0.1, hr * 0.02);
  mouth.add(tongue);
  const smile = mesh(new THREE.TorusGeometry(hr * 0.15, hr * 0.018, 6, 16, Math.PI), S.nose, false);
  smile.rotation.z = Math.PI; smile.position.set(0, hy - hr * 0.37, hr * 1.13);
  head.add(smile);
  J.mouth = mouth; J.mouthIn = mouthIn; J.tongue = tongue; J.smile = smile;
  // 目
  J.eyes = []; J.brows = [];
  for (const sx of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(sx * hr * 0.42, hy + hr * 0.12, hr * 0.9);
    head.add(eg);
    const eye = mesh(ell(hr * 0.125, 0.92, 1.08, 0.6, 20), S.eye, false);
    eg.add(eye);
    const gl = mesh(new THREE.SphereGeometry(hr * 0.042, 10, 8), S.glint, false);
    gl.position.set(sx * hr * 0.025 + hr * 0.03, hr * 0.045, hr * 0.065);
    eg.add(gl);
    const gl2 = mesh(new THREE.SphereGeometry(hr * 0.018, 8, 6), S.glint, false);
    gl2.position.set(-hr * 0.035, -hr * 0.045, hr * 0.065);
    eg.add(gl2);
    J.eyes.push(eg);
    const brow = mesh(capsule(hr * 0.028, hr * 0.15, 8), S.brow, false);
    brow.rotation.z = Math.PI / 2;
    const bg = new THREE.Group();
    bg.position.set(sx * hr * 0.42, hy + hr * 0.4, hr * 0.88);
    bg.add(brow);
    head.add(bg);
    J.brows.push(bg);
    const blush = mesh(new THREE.CircleGeometry(hr * 0.16, 24), S.blush, false);
    blush.position.set(sx * hr * 0.68, hy - hr * 0.2, hr * 0.78);
    blush.rotation.y = sx * 0.75;
    head.add(blush);
    if (!kid) {
      for (let k = 0; k < 3; k++) {
        const lash = mesh(new THREE.CylinderGeometry(hr * 0.008, hr * 0.004, hr * 0.09, 5), S.eye, false);
        lash.position.set(sx * (hr * 0.08 + k * hr * 0.035), hr * 0.13, hr * 0.02);
        lash.rotation.z = -sx * (0.5 + k * 0.25);
        eg.add(lash);
      }
    }
  }
  // ほっぺ（ふくらむ）
  J.puffs = [];
  for (const sx of [-1, 1]) {
    const pf = mesh(ell(hr * 0.36, 1, 0.9, 0.9), fur);
    pf.position.set(sx * hr * 0.58, hy - hr * 0.28, hr * 0.52);
    pf.scale.setScalar(0.01);
    head.add(pf);
    J.puffs.push(pf);
  }
  // 耳
  J.ears = [];
  for (const sx of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(sx * hr * 0.72, hy + hr * 0.72, -hr * 0.05);
    eg.rotation.z = -sx * 0.35;
    head.add(eg);
    const e = mesh(ell(hr * 0.32, 1, 1, 0.55), fur);
    eg.add(e);
    const ie = mesh(ell(hr * 0.19, 1, 1, 0.3), S.innerEar, false);
    ie.position.z = hr * 0.11; eg.add(ie);
    J.ears.push(eg);
  }
  if (!kid) {
    // 頭のリボン
    const bow = new THREE.Group();
    bow.position.set(hr * 0.35, hy + hr * 0.9, hr * 0.15);
    bow.rotation.set(-0.3, 0, -0.4);
    head.add(bow);
    for (const sx of [-1, 1]) {
      const w = mesh(new THREE.ConeGeometry(hr * 0.22, hr * 0.42, 16), S.bow);
      w.rotation.z = sx * Math.PI / 2; w.position.x = sx * hr * 0.2; w.scale.z = 0.45;
      bow.add(w);
    }
    bow.add(mesh(new THREE.SphereGeometry(hr * 0.09, 12, 8), S.bow));
  }

  // 腕
  J.arms = [];
  for (const sx of [-1, 1]) {
    const sh = new THREE.Group();
    sh.position.set(sx * bodyR * 0.86, body.position.y + bodyR * (kid ? 0.42 : 0.62), bodyR * 0.08);
    torso.add(sh);
    const alen = (kid ? 0.1 : 0.2);
    const arm = mesh(capsule(0.036 * sc, alen), fur);
    arm.position.y = -alen / 2 - 0.01;
    sh.add(arm);
    const paw = new THREE.Group();
    paw.position.y = -alen - 0.03 * sc;
    sh.add(paw);
    const pm = mesh(ell(0.042 * sc, 1, 0.95, 0.9), fur);
    paw.add(pm);
    const pad = mesh(ell(0.025 * sc, 1, 1, 0.4), S.pad, false);
    pad.position.set(0, -0.006, 0.03 * sc); paw.add(pad);
    const finger = mesh(capsule(0.012 * sc, 0.03 * sc, 8), fur);
    finger.position.set(0, 0.045 * sc, 0.012 * sc);
    finger.visible = false;
    paw.add(finger);
    sh.rotation.z = sx * 0.2;
    J.arms.push({ sh, paw, finger, sx });
  }
  // 脚
  J.legs = [];
  for (const sx of [-1, 1]) {
    const lg = new THREE.Group();
    lg.position.set(sx * bodyR * 0.5, kid ? 0.03 : 0.06, kid ? bodyR * 0.2 : 0);
    hips.add(lg);
    const llen = kid ? 0.08 : 0.2;
    const leg = mesh(capsule(0.05 * sc, llen), fur);
    leg.position.y = -llen / 2;
    lg.add(leg);
    const foot = mesh(ell(0.055 * sc, 1, 0.7, 1.35), fur);
    foot.position.set(0, -llen - 0.03 * sc, 0.02 * sc);
    lg.add(foot);
    const sole = mesh(ell(0.034 * sc, 1, 1.2, 0.4), S.pad, false);
    sole.position.set(0, -llen - 0.03 * sc, 0.085 * sc); sole.rotation.x = kid ? -1.2 : -0.2;
    lg.add(sole);
    if (kid) lg.rotation.x = -1.45;
    J.legs.push(lg);
  }
  const tail = mesh(new THREE.SphereGeometry(0.035 * sc, 12, 10), light);
  tail.position.set(0, 0.06 * sc, -bodyR * 0.95);
  torso.add(tail);

  // 布巾（ママ用の小道具）
  if (!kid) {
    const cloth = mesh(new THREE.BoxGeometry(0.1, 0.012, 0.07), S.cloth);
    cloth.visible = false;
    J.arms[1].paw.add(cloth);
    cloth.position.set(0, -0.03, 0.02);
    J.cloth = cloth;
  }

  J.pose = {
    lean: 0, twist: 0, headYaw: 0, headPitch: 0, headRoll: 0, mouth: 0, puff: 0, blink: 0, squint: 0,
    brow: 0, browUp: 0, ears: 0, bellyGrow: 0, armL: [0.2, 0, 0], armR: [-0.2, 0, 0], fingerL: false, fingerR: false, bounce: 0, walk: 0, walkPhase: 0
  };
  J.cur = JSON.parse(JSON.stringify(J.pose));
  J.blinkT = 2 + Math.random() * 2;
  return J;
}

// 姿勢を補間して各関節に反映する
export function applyPose(J, dt, time) {
  const P = J.pose, C = J.cur;
  const k = Math.min(1, dt * 9);
  for (const key of Object.keys(P)) {
    const v = P[key];
    if (Array.isArray(v)) for (let i = 0; i < 3; i++) C[key][i] += (v[i] - C[key][i]) * k;
    else if (typeof v === 'number') C[key] += (v - C[key]) * (key === 'mouth' ? Math.min(1, dt * 16) : k);
    else C[key] = v;
  }
  J.blinkT -= dt;
  let blink = C.blink;
  if (J.blinkT < 0) { if (J.blinkT < -0.12) J.blinkT = 2.2 + Math.random() * 2.5; else blink = Math.max(blink, 1); }
  J.torso.rotation.x = C.lean;
  J.torso.rotation.y = C.twist;
  J.hips.position.y = Math.abs(Math.sin(C.walkPhase)) * 0.025 * C.walk + C.bounce;
  J.head.rotation.set(C.headPitch, C.headYaw, C.headRoll);
  J.neck.position.y += 0;
  const mo = Math.max(0, C.mouth);
  J.mouth.scale.set(0.75 + mo * 0.55, 0.12 + mo * 1.2, 1);
  J.mouth.position.y = J.hy - J.hr * (0.5 + mo * 0.06);
  J.mouthIn.visible = mo > 0.06;
  J.tongue.visible = mo > 0.25;
  J.smile.visible = mo < 0.08;
  J.smile.scale.set(1, C.squint > 0.5 || C.puff > 0.3 ? 0.6 : 1, 1);
  const pf = C.puff;
  for (const p of J.puffs) { const s = 0.01 + pf * 1.0; p.scale.set(s, s * 0.95, s); }
  const open = Math.max(0, 1 - Math.max(blink, C.squint * 0.82));
  for (const e of J.eyes) e.scale.set(1, 0.08 + open * 0.92, 1);
  J.brows.forEach((b, i) => { const sx = i ? 1 : -1; b.rotation.z = sx * C.brow * 0.5; b.position.y = J.hy + J.hr * (0.4 + C.browUp * 0.12); });
  J.ears.forEach((e, i) => { const sx = i ? 1 : -1; e.rotation.z = -sx * (0.35 + C.ears * 0.7); e.rotation.x = C.ears * 0.4; });
  const bg = 1 + C.bellyGrow;
  J.belly.scale.set(bg, 1 + C.bellyGrow * 0.6, 1 + C.bellyGrow * 1.6);
  J.body.scale.set(1 + C.bellyGrow * 0.35, 1 + C.bellyGrow * 0.15, 1 + C.bellyGrow * 0.55);
  const arms = [C.armL, C.armR];
  J.arms.forEach((a, i) => { a.sh.rotation.set(arms[i][0], arms[i][1], arms[i][2]); a.finger.visible = i ? C.fingerR : C.fingerL; });
  if (J.kind === 'mama') {
    J.legs.forEach((l, i) => { l.rotation.x = Math.sin(C.walkPhase + i * Math.PI) * 0.5 * C.walk; });
  }
}
