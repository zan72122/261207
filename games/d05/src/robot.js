// A round robot vacuum that wanders the floor and tidies up fallen feathers.
import * as THREE from 'three';
import { setHum, sfx } from './audio.js';

export class Robot {
  constructor(scene) {
    const G = this.group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.07, 40), new THREE.MeshStandardMaterial({ color: 0x2f3338, roughness: 0.35 }));
    body.position.y = 0.045; G.add(body);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.012, 40), new THREE.MeshStandardMaterial({ color: 0xe9ecef, roughness: 0.25 }));
    lid.position.y = 0.085; G.add(lid);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.012, 24), new THREE.MeshStandardMaterial({ color: 0x3a3f45, roughness: 0.3 }));
    cap.position.set(0, 0.093, -0.03); G.add(cap);
    this.led = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), new THREE.MeshStandardMaterial({ color: 0x55ccff, emissive: 0x55ccff, emissiveIntensity: 2 }));
    this.led.position.set(0, 0.095, 0.09); G.add(this.led);
    const bumper = new THREE.Mesh(new THREE.CylinderGeometry(0.172, 0.172, 0.04, 40, 1, true, -Math.PI * 0.4, Math.PI * 0.8), new THREE.MeshStandardMaterial({ color: 0x1d2024, roughness: 0.6, side: THREE.DoubleSide }));
    bumper.position.y = 0.045; G.add(bumper);
    const brush = this.brush = new THREE.Group(); brush.position.set(0.11, 0.012, 0.1); G.add(brush);
    const bm = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.8 });
    for (let k = 0; k < 3; k++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.004, 0.006), bm);
      b.position.x = 0.035; const piv = new THREE.Group(); piv.rotation.y = (k * Math.PI * 2) / 3; piv.add(b); brush.add(piv);
    }
    G.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    scene.add(G);
    this.pos = new THREE.Vector3(1.2, 0, 1.3);
    this.heading = Math.PI;
    this.target = null; this.waitT = 4; this.t = 0; this.moving = false;
  }
  update(dt, camX, feathers, pillows) {
    this.t += dt;
    const xmin = camX - 2.1, xmax = camX + 2.1;
    if (this.waitT > 0) {
      this.waitT -= dt; this.moving = false;
    } else {
      if (!this.target || Math.random() < dt * 0.05) {
        const f = feathers.floorCount > 3 ? feathers.nearestFloor(this.pos.x, this.pos.z, xmin, xmax) : null;
        if (f) this.target = new THREE.Vector2(f[0], f[1]);
        else this.target = new THREE.Vector2(xmin + Math.random() * (xmax - xmin), 0.95 + Math.random() * 0.6);
      }
      const dx = this.target.x - this.pos.x, dz = this.target.y - this.pos.z;
      const want = Math.atan2(dx, dz);
      let da = want - this.heading; da = Math.atan2(Math.sin(da), Math.cos(da));
      this.heading += Math.max(-2.2 * dt, Math.min(2.2 * dt, da));
      const speed = Math.abs(da) > 0.8 ? 0.05 : 0.26;
      this.pos.x += Math.sin(this.heading) * speed * dt;
      this.pos.z += Math.cos(this.heading) * speed * dt;
      this.moving = true;
      if (dx * dx + dz * dz < 0.02) { this.target = null; if (Math.random() < 0.35) this.waitT = 1 + Math.random() * 3; }
    }
    // stay in the open floor lane in front of the beds
    if (this.pos.z < 0.92) { this.pos.z = 0.92; this.target = null; }
    if (this.pos.z > 1.6) { this.pos.z = 1.6; this.target = null; }
    if (this.pos.x < xmin - 0.6) this.pos.x = xmin - 0.6;
    if (this.pos.x > xmax + 0.6) this.pos.x = xmax + 0.6;
    for (const p of pillows) {
      if (!p.onFloor) continue;
      const dx = this.pos.x - p.pos.x, dz = this.pos.z - p.pos.z; const d = Math.hypot(dx, dz);
      if (d < 0.42 && d > 1e-4) { this.pos.x += (dx / d) * (0.42 - d); this.pos.z += (dz / d) * (0.42 - d); this.target = null; }
    }
    const n = feathers.suck(this.pos.x, this.pos.z, 0.2, this);
    if (n > 0) sfx.suck();
    this.group.position.set(this.pos.x, 0, this.pos.z);
    this.group.rotation.y = this.heading;
    this.brush.rotation.y += dt * (this.moving ? 14 : 2);
    this.led.material.emissiveIntensity = 1.2 + Math.sin(this.t * 3) * 0.8;
    setHum(this.moving);
  }
}
