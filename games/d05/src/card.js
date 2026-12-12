// Inspection board next to each bed: 8 star slots, then a big red "hanamaru" stamp.
import * as THREE from 'three';
import { makeCanvas, toTex, drawStar } from './textures.js';

export const STARS = 8;
const CW = 256, CH = 320, PW = 0.36, PH = 0.45;
const RING = { x: 128, y: 205, r: 72 };

function slotXY(i) {
  const a = -Math.PI / 2 + (i * Math.PI * 2) / STARS;
  return [RING.x + Math.cos(a) * RING.r, RING.y + Math.sin(a) * RING.r];
}

function bedIcon(g, kind, x, y) {
  // headboard + mattress silhouette (side view)
  g.save(); g.translate(x, y);
  g.lineJoin = 'round';
  const top = { normal: '#ffd979', water: '#3a9be0', fluffy: '#f6b9c9', air: '#6fbf62' }[kind];
  if (kind !== 'air') {
    g.fillStyle = { normal: '#8a5a3a', water: '#7a3a28', fluffy: '#e8c2c0' }[kind];
    g.fillRect(-62, -34, 10, 58);   // headboard
    g.fillRect(-56, 10, 118, 12);   // base
  }
  g.fillStyle = top;
  const h = kind === 'fluffy' ? 22 : 16;
  g.beginPath();
  if (kind === 'water') {
    g.moveTo(-52, 10); g.lineTo(-52, -4);
    for (let s = 0; s <= 10; s++) g.lineTo(-52 + s * 11.4, -4 + Math.sin(s * 1.4) * 4);
    g.lineTo(62, 10);
  } else if (kind === 'fluffy') {
    g.moveTo(-52, 10); g.lineTo(-52, -4);
    for (let s = 0; s < 5; s++) g.arc(-40 + s * 23, -6, 12, Math.PI, 0);
    g.lineTo(62, 10);
  } else if (kind === 'air') {
    g.moveTo(-58, 22); g.lineTo(-58, -6);
    for (let s = 0; s < 6; s++) g.arc(-48 + s * 20, -6, 10, Math.PI, 0);
    g.lineTo(62, 22);
  } else {
    g.moveTo(-52, 10); g.lineTo(-52, -h + 6); g.lineTo(62, -h + 6); g.lineTo(62, 10);
  }
  g.closePath(); g.fill();
  g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.25)'; g.stroke();
  if (kind === 'normal') { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(-36, -14, 13, 7, 0, 0, 7); g.fill(); }
  g.restore();
}

function hanamaru(g, cx, cy, R, alpha = 1) {
  g.save();
  g.globalAlpha = alpha;
  g.strokeStyle = '#e8344e'; g.lineCap = 'round'; g.lineJoin = 'round';
  // petals
  g.lineWidth = 7;
  g.beginPath();
  for (let s = 0; s <= 200; s++) {
    const a = (s / 200) * Math.PI * 2;
    const r = R * (0.84 + 0.16 * Math.abs(Math.sin(a * 5)));
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    s ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  // spiral
  g.lineWidth = 8;
  g.beginPath();
  for (let s = 0; s <= 160; s++) {
    const t = s / 160, a = -Math.PI * 0.6 + t * Math.PI * 2 * 2.6;
    const r = R * 0.66 * (0.15 + 0.85 * t);
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    s ? g.lineTo(x, y) : g.moveTo(x, y);
  }
  g.stroke();
  g.restore();
}

export class Card {
  constructor(bed) {
    this.bed = bed;
    this.canvas = makeCanvas(CW, CH);
    this.tex = toTex(this.canvas);
    const G = this.group = new THREE.Group();
    const L = bed.type.L;
    G.position.set(L / 2 + 0.36, 0, 0.7);
    bed.group.add(G);
    const metal = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, roughness: 0.3, metalness: 0.85 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 10), metal);
    pole.position.y = 0.3; pole.castShadow = true; G.add(pole);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.02, 24), metal);
    foot.position.y = 0.01; foot.castShadow = true; G.add(foot);
    const board = this.board = new THREE.Group();
    board.position.y = 0.6 + PH / 2 - 0.03; board.rotation.set(-0.12, -0.26, 0);
    G.add(board);
    const back = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.03, PH + 0.03, 0.012), new THREE.MeshStandardMaterial({ color: 0x7d8a96, roughness: 0.5, metalness: 0.3 }));
    back.position.z = -0.008; back.castShadow = true; board.add(back);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: this.tex, roughness: 0.85 }));
    board.add(paper);
    this.paper = paper;
    // hanko stamp (hidden until used)
    const st = this.stampObj = new THREE.Group();
    const wood = new THREE.MeshStandardMaterial({ color: 0xc8955b, roughness: 0.55 });
    const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.038, 0.16, 18), wood); h1.position.y = 0.11;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 18, 12), wood); knob.position.y = 0.2;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.035, 28), new THREE.MeshStandardMaterial({ color: 0x6b4a32, roughness: 0.6 }));
    base.position.y = 0.02;
    const rubber = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.008, 28), new THREE.MeshStandardMaterial({ color: 0xd0283e, roughness: 0.7 }));
    rubber.position.y = 0.0;
    st.add(h1, knob, base, rubber);
    st.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    st.rotation.x = Math.PI / 2; // axis along +z (toward viewer)
    st.visible = false;
    board.add(st);
    this.reset();
  }
  reset() {
    this.stars = 0; this.stamped = false; this.stampT = -1; this.pop = -1; this.popT = 0;
    this.draw();
  }
  draw() {
    const g = this.canvas.getContext('2d');
    g.clearRect(0, 0, CW, CH);
    g.fillStyle = '#fffdf8'; g.fillRect(0, 0, CW, CH);
    g.fillStyle = 'rgba(0,0,0,0.04)'; for (let y = 120; y < CH; y += 24) g.fillRect(14, y, CW - 28, 2);
    // clip at top
    g.fillStyle = '#c9ced4'; g.fillRect(CW / 2 - 40, 0, 80, 16);
    bedIcon(g, this.bed.type.key, CW / 2, 70);
    for (let i = 0; i < STARS; i++) {
      const [x, y] = slotXY(i);
      let sc = 1;
      if (i === this.pop) sc = 1 + 0.6 * Math.sin(Math.min(1, this.popT / 0.35) * Math.PI);
      if (i < this.stars) drawStar(g, x, y, 22 * sc, 10 * sc, '#ffc21a', '#e08e00', 3);
      else drawStar(g, x, y, 20, 9, '#e9ecef', '#9aa2ab', 3);
    }
    if (this.stamped) hanamaru(g, RING.x, RING.y, 92, 0.92);
    this.tex.needsUpdate = true;
  }
  slotWorld(i, out) {
    const [x, y] = slotXY(Math.min(STARS - 1, i));
    out.set((x / CW - 0.5) * PW, (0.5 - y / CH) * PH, 0.01);
    this.paper.updateWorldMatrix(true, false);
    return out.applyMatrix4(this.paper.matrixWorld);
  }
  addStar() {
    if (this.stars >= STARS) return;
    this.stars++; this.pop = this.stars - 1; this.popT = 0;
    this.draw();
  }
  startStamp() { this.stampT = 0; this.stampObj.visible = true; }
  // returns true at the moment of impact
  update(dt) {
    let hit = false;
    if (this.pop >= 0) {
      this.popT += dt;
      this.draw();
      if (this.popT > 0.4) { this.pop = -1; this.draw(); }
    }
    if (this.stampT >= 0) {
      const t0 = this.stampT; this.stampT += dt; const t = this.stampT;
      const cy = (0.5 - RING.y / CH) * PH;
      const st = this.stampObj;
      let z, sc = 1, sq = 1;
      if (t < 0.45) { const k = t / 0.45; z = 0.55 - 0.5 * k * k; sc = Math.min(1, k * 2.5); }
      else if (t < 0.6) { z = 0.03; sq = 0.8; if (t0 < 0.45) hit = true; }
      else if (t < 1.2) { const k = (t - 0.6) / 0.6; z = 0.03 + 0.6 * k; sc = 1 - k; }
      else { st.visible = false; this.stampT = -1; z = 0.6; sc = 0.001; }
      st.position.set(0, cy, z);
      st.scale.set(sc, sc * sq, sc);
      if (hit) { this.stamped = true; this.draw(); this.board.rotation.x = -0.2; }
    }
    this.board.rotation.x += (-0.12 - this.board.rotation.x) * Math.min(1, dt * 6);
    return hit;
  }
}
