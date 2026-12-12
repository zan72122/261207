// The little inspector: a toy-like 3D girl with a yellow safety helmet.
import * as THREE from 'three';
import { makeCanvas, toTex } from './textures.js';

const SKIN = '#ffd9c2';

function faceTexture(kind) {
  const W = 512, H = 256, c = makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = SKIN; g.fillRect(0, 0, W, H);
  const cx = 128, ey = 134, ex = 31;
  // cheeks
  for (const s of [-1, 1]) {
    const rg = g.createRadialGradient(cx + s * 46, 156, 0, cx + s * 46, 156, 16);
    rg.addColorStop(0, 'rgba(255,120,130,0.55)'); rg.addColorStop(1, 'rgba(255,120,130,0)');
    g.fillStyle = rg; g.fillRect(cx + s * 46 - 16, 140, 32, 32);
  }
  g.fillStyle = '#2a1a14'; g.strokeStyle = '#2a1a14'; g.lineCap = 'round';
  if (kind === 'smile' || kind === 'wow') {
    for (const s of [-1, 1]) {
      g.fillStyle = '#2a1a14';
      g.beginPath(); g.ellipse(cx + s * ex, ey, 8.5, 12.5, 0, 0, 7); g.fill();
      g.fillStyle = '#ffffff';
      g.beginPath(); g.arc(cx + s * ex - 2.5, ey - 5, 3.4, 0, 7); g.fill();
      g.beginPath(); g.arc(cx + s * ex + 3, ey + 4, 1.5, 0, 7); g.fill();
    }
  } else if (kind === 'blink') {
    g.lineWidth = 3.5;
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * ex, ey - 2, 9, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  } else if (kind === 'happy') {
    g.lineWidth = 4.5;
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * ex, ey + 4, 9, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
  }
  // mouth
  if (kind === 'wow') {
    g.fillStyle = '#9e3b3b'; g.beginPath(); g.ellipse(cx, 164, 7.5, 9.5, 0, 0, 7); g.fill();
    g.fillStyle = '#ff8a8a'; g.beginPath(); g.ellipse(cx, 168, 4.5, 4, 0, 0, 7); g.fill();
  } else if (kind === 'happy') {
    g.fillStyle = '#9e3b3b'; g.beginPath(); g.moveTo(cx - 13, 156); g.quadraticCurveTo(cx, 182, cx + 13, 156); g.closePath(); g.fill();
    g.fillStyle = '#ff8a8a'; g.beginPath(); g.ellipse(cx, 168, 6, 4, 0, 0, 7); g.fill();
  } else {
    g.strokeStyle = '#a84a44'; g.lineWidth = 3.5;
    g.beginPath(); g.arc(cx, 152, 10, 0.18 * Math.PI, 0.82 * Math.PI); g.stroke();
  }
  // tiny nose highlight
  g.fillStyle = 'rgba(230,150,130,0.5)'; g.beginPath(); g.ellipse(cx, 146, 2.5, 2, 0, 0, 7); g.fill();
  return toTex(c);
}

function helmetTexture() {
  const W = 256, H = 128, c = makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#ffc928'; g.fillRect(0, 0, W, H);
  const cx = 64, cy = 80, a = 15, w = 0.61;
  g.fillStyle = '#ffffff';
  g.fillRect(cx - a * w * 1.15, cy - a * 0.38 - 3, a * 2 * w * 1.15, a * 0.76 + 6);
  g.fillRect(cx - a * 0.38 * w - 3 * w, cy - a * 1.15, (a * 0.76 + 6) * w, a * 2.3);
  g.fillStyle = '#1ea84a';
  g.fillRect(cx - a * w, cy - a * 0.38, a * 2 * w, a * 0.76);
  g.fillRect(cx - a * 0.38 * w, cy - a, a * 0.76 * w, a * 2);
  return toTex(c);
}

function capsule(r, len, mat) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), mat);
  m.castShadow = true;
  return m;
}
function sphere(r, mat, ws = 20, hs = 14) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, ws, hs), mat);
  m.castShadow = true;
  return m;
}

export class Girl {
  constructor(scene) {
    const M = {
      skin: new THREE.MeshStandardMaterial({ color: SKIN, roughness: 0.6 }),
      shirt: new THREE.MeshStandardMaterial({ color: 0xff97b2, roughness: 0.85 }),
      over: new THREE.MeshStandardMaterial({ color: 0x5c93d8, roughness: 0.8 }),
      sock: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }),
      hair: new THREE.MeshStandardMaterial({ color: 0x4b2e20, roughness: 0.45 }),
      tie: new THREE.MeshStandardMaterial({ color: 0xff4f6d, roughness: 0.5 }),
      helmet: new THREE.MeshStandardMaterial({ map: helmetTexture(), roughness: 0.28, envMapIntensity: 0.9 }),
      helmetRim: new THREE.MeshStandardMaterial({ color: 0xffc928, roughness: 0.3 }),
      button: new THREE.MeshStandardMaterial({ color: 0xffe08a, roughness: 0.3, metalness: 0.6 }),
    };
    this.faces = { smile: faceTexture('smile'), blink: faceTexture('blink'), wow: faceTexture('wow'), happy: faceTexture('happy') };
    M.face = new THREE.MeshStandardMaterial({ map: this.faces.smile, roughness: 0.6 });
    this.M = M;

    const root = this.root = new THREE.Group();
    const body = this.body = new THREE.Group();
    root.add(body);

    // legs
    this.legs = [];
    for (const s of [-1, 1]) {
      const hip = new THREE.Group(); hip.position.set(s * 0.072, 0, 0); body.add(hip);
      const th = capsule(0.056, 0.11, M.over); th.position.y = -0.095; hip.add(th);
      const knee = new THREE.Group(); knee.position.y = -0.19; hip.add(knee);
      const sh = capsule(0.048, 0.1, M.over); sh.position.y = -0.08; knee.add(sh);
      const ankle = new THREE.Group(); ankle.position.y = -0.175; knee.add(ankle);
      const sockLeg = capsule(0.04, 0.03, M.sock); sockLeg.position.y = 0.005; ankle.add(sockLeg);
      const foot = sphere(0.05, M.sock, 14, 10); foot.scale.set(0.95, 0.75, 1.6); foot.position.set(0, -0.015, 0.035); ankle.add(foot);
      this.legs.push({ hip, knee, ankle, s });
    }
    // torso
    const pelvis = sphere(0.115, M.over); pelvis.scale.set(1.05, 0.75, 0.85); pelvis.position.y = 0.02; body.add(pelvis);
    const chest = this.chest = new THREE.Group(); chest.position.y = 0.04; body.add(chest);
    const torso = capsule(0.112, 0.13, M.shirt); torso.position.y = 0.13; torso.scale.set(1, 1, 0.82); chest.add(torso);
    const belly = sphere(0.114, M.over, 20, 10); belly.scale.set(1.0, 0.6, 0.84); belly.position.y = 0.055; chest.add(belly);
    const bib = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.03), M.over); bib.position.set(0, 0.12, 0.08); bib.castShadow = true; chest.add(bib);
    for (const s of [-1, 1]) {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.12, 0.025), M.over);
      strap.position.set(s * 0.06, 0.2, 0.075); strap.rotation.z = s * 0.12; chest.add(strap);
      const btn = sphere(0.013, M.button, 8, 6); btn.position.set(s * 0.06, 0.165, 0.098); chest.add(btn);
    }
    // arms
    this.arms = [];
    for (const s of [-1, 1]) {
      const sh = new THREE.Group(); sh.position.set(s * 0.125, 0.235, 0); chest.add(sh);
      const sleeve = sphere(0.055, M.shirt, 14, 10); sleeve.position.y = -0.02; sh.add(sleeve);
      const up = capsule(0.04, 0.08, M.skin); up.position.y = -0.07; sh.add(up);
      const elbow = new THREE.Group(); elbow.position.y = -0.135; sh.add(elbow);
      const fo = capsule(0.036, 0.075, M.skin); fo.position.y = -0.055; elbow.add(fo);
      const hand = sphere(0.043, M.skin, 12, 10); hand.position.y = -0.12; elbow.add(hand);
      this.arms.push({ sh, elbow, s });
    }
    // head
    const neck = this.neck = new THREE.Group(); neck.position.y = 0.30; chest.add(neck);
    const head = this.head = new THREE.Group(); head.position.y = 0.155; neck.add(head);
    const hs = new THREE.Mesh(new THREE.SphereGeometry(0.165, 36, 24), M.face); hs.castShadow = true; head.add(hs);
    for (const s of [-1, 1]) { const ear = sphere(0.035, M.skin, 10, 8); ear.position.set(s * 0.16, -0.01, 0.0); ear.scale.set(0.6, 1, 0.8); head.add(ear); }
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.176, 32, 20, Math.PI - 0.55, Math.PI + 1.1, 0, Math.PI * 0.66), M.hair);
    hairBack.position.set(0, 0.0, -0.008); hairBack.castShadow = true; head.add(hairBack);
    const bangs = new THREE.Mesh(new THREE.SphereGeometry(0.172, 28, 14, Math.PI / 2 - 1.0, 2.0, 0, 1.2), M.hair);
    bangs.position.set(0, 0.004, 0.004); head.add(bangs);
    this.tails = [];
    for (const s of [-1, 1]) {
      const anchor = new THREE.Group(); anchor.position.set(s * 0.15, 0.02, -0.07); head.add(anchor);
      const tie = sphere(0.026, M.tie, 10, 8); anchor.add(tie);
      const tail = sphere(0.062, M.hair, 14, 12); tail.scale.set(0.78, 1.35, 0.78); tail.position.set(s * 0.025, -0.075, 0); anchor.add(tail);
      this.tails.push({ anchor, s, ang: 0, vel: 0 });
    }
    // helmet
    const helm = new THREE.Group(); helm.position.set(0, 0.045, -0.005); helm.rotation.x = -0.12; head.add(helm);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.188, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2), M.helmet); dome.castShadow = true; helm.add(dome);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.205, 0.016, 36), M.helmetRim); rim.position.y = 0.004; rim.castShadow = true; helm.add(rim);
    const peak = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.012, 36, 1, false, -Math.PI * 0.32, Math.PI * 0.64), M.helmetRim);
    peak.position.set(0, 0.0, 0.03); peak.scale.set(1, 1, 1.12); peak.rotation.x = 0.1; helm.add(peak);
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.188, 0.012, 8, 30, Math.PI), M.helmetRim);
    ridge.rotation.y = Math.PI / 2; helm.add(ridge);

    root.traverse((o) => { if (o.isMesh) { o.receiveShadow = false; o.castShadow = o.geometry.boundingSphere ? o.geometry.boundingSphere.radius > 0.03 : true; } });
    root.traverse((o) => { if (o.isMesh && !o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); });
    root.traverse((o) => { if (o.isMesh) o.castShadow = o.geometry.boundingSphere.radius > 0.03; });
    scene.add(root);

    this.t = 0; this.blinkT = 2.5; this.faceKind = 'smile';
    this.lookYaw = 0; this.lookT = 3;
    this.armL = 0; this.armR = 0;
  }

  setFace(kind) {
    if (this.faceKind === kind) return;
    this.faceKind = kind;
    this.M.face.map = this.faces[kind];
  }

  // s: { compress 0..1, air bool, vy, cheer 0..1, facing, idle }
  pose(dt, s) {
    this.t += dt;
    const t = this.t;
    const c = Math.max(0, Math.min(1, s.compress));
    const a = c * 0.95 + (s.air ? s.tuck : 0);
    for (const L of this.legs) {
      L.hip.rotation.x = -a - (s.air ? s.legFwd : 0);
      L.knee.rotation.x = 2 * a;
      L.ankle.rotation.x = -a + (s.air ? s.legFwd : 0);
      L.hip.rotation.z = L.s * (0.04 + (s.air ? 0.08 * s.spread : 0));
    }
    const legLen = 0.19 + 0.175;
    this.body.position.y = 0.065 + legLen * Math.cos(a);
    this.body.rotation.x = a * 0.2;
    this.chest.rotation.x = -a * 0.1;
    const breath = s.air ? 0 : Math.sin(t * 2.2) * 0.012;
    this.chest.scale.set(1 + breath, 1 - breath * 0.5, 1 + breath);

    // arms
    let up = 0, out = 0.25, back = 0;
    if (s.cheer > 0) {
      up = 2.5 + Math.sin(t * 11) * 0.25 * s.cheer; out = 0;
    } else if (s.air) {
      const rise = Math.max(0, Math.min(1, s.vy / 3.2));
      const fall = Math.max(0, Math.min(1, -s.vy / 3.2));
      up = 0.5 + rise * 2.2 + fall * 0.9;
      back = -fall * 0.3;
    } else {
      up = 0.18 + c * 0.25; back = c * 0.9;
      if (s.idle) up += Math.sin(t * 1.6) * 0.05;
    }
    this.armL += (up - this.armL) * Math.min(1, dt * 14);
    for (const A of this.arms) {
      A.sh.rotation.z = A.s * (this.armL + out * 0.2);
      A.sh.rotation.x = back;
      A.elbow.rotation.x = -0.25 - (s.air ? 0.1 : 0.2);
      A.elbow.rotation.z = A.s * (s.cheer > 0 ? 0.3 : 0.1);
    }

    // head look
    this.lookT -= dt;
    if (this.lookT < 0) { this.lookT = 2 + Math.random() * 3; this.lookYawT = (Math.random() - 0.5) * 0.7; }
    const targetYaw = s.idle ? (this.lookYawT || 0) : 0;
    this.lookYaw += (targetYaw - this.lookYaw) * Math.min(1, dt * 3);
    this.head.rotation.y = this.lookYaw;
    const tilt = s.air ? -Math.max(-0.25, Math.min(0.25, s.vy * 0.06)) : -c * 0.22;
    this.head.rotation.x += (tilt - this.head.rotation.x) * Math.min(1, dt * 10);
    this.head.rotation.z = Math.sin(t * 1.3) * 0.03;

    // pigtails: spring driven by vertical acceleration
    for (const T of this.tails) {
      const target = Math.max(-0.2, Math.min(1.3, -s.vy * 0.22 + c * 0.6));
      T.vel += ((target - T.ang) * 90 - T.vel * 7) * dt;
      T.ang += T.vel * dt;
      T.anchor.rotation.z = T.s * (0.15 + T.ang * 0.9);
    }

    // squash & stretch
    const st = s.air ? Math.max(-0.05, Math.min(0.08, Math.abs(s.vy) * 0.018)) : -c * 0.05;
    this.root.scale.set(1 - st * 0.5, 1 + st, 1 - st * 0.5);

    // face
    this.blinkT -= dt;
    let face = 'smile';
    if (s.cheer > 0) face = 'happy';
    else if (s.air && (Math.abs(s.vy) < 1.2 && s.big)) face = 'wow';
    else if (c > 0.55) face = 'happy';
    if (face === 'smile' && this.blinkT < 0) { face = 'blink'; if (this.blinkT < -0.12) this.blinkT = 2 + Math.random() * 3; }
    this.setFace(face);

    this.root.rotation.y += ((s.facing || 0) - this.root.rotation.y) * Math.min(1, dt * 6);
  }
}
