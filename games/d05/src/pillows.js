// Pillows & cushions: simple soft rigid bodies that rest on the mattress surface.
import * as THREE from 'three';
import { pillowTexture } from './textures.js';

let TEX = null;
function textures() {
  if (TEX) return TEX;
  TEX = {
    pWhite: pillowTexture('#fbfcfd', '#c9d8ea'),
    pYellow: pillowTexture('#ffcf5a', '#f0a830', 'button'),
    pBlue: pillowTexture('#cfe9f7', '#7ab8dc'),
    pLace: pillowTexture('#fff7f5', '#f3c4cf', 'lace'),
    pPink: pillowTexture('#f6a9bd', '#d9708e', 'button'),
    pOrange: pillowTexture('#ff9f55', '#e0702a', 'button'),
  };
  return TEX;
}

function puffyBox(sx, sy, sz) {
  const g = new THREE.BoxGeometry(1, 1, 1, 10, 3, 10);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const ex = Math.abs(2 * x), ez = Math.abs(2 * z);
    const tf = (1 - 0.72 * Math.pow(ex, 3)) * (1 - 0.72 * Math.pow(ez, 3));
    y *= tf;
    x *= 1 - 0.07 * Math.pow(ez, 4);
    z *= 1 - 0.07 * Math.pow(ex, 4);
    p.setXYZ(i, x * sx, y * sy, z * sz);
  }
  g.computeVertexNormals();
  return g;
}

const _v = new THREE.Vector3();

export class Pillow {
  constructor(def, bed, scene) {
    this.def = def; this.bed = bed;
    const tex = textures()[def.tex];
    this.mesh = new THREE.Mesh(puffyBox(def.sx, def.sy, def.sz), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
    this.mesh.castShadow = true; this.mesh.receiveShadow = true;
    this.mesh.userData.pillow = this;
    this.mesh.rotation.order = 'YZX';
    scene.add(this.mesh);
    this.pos = new THREE.Vector3(); this.vel = new THREE.Vector3();
    this.theta = 0; this.omega = 0; this.phi = 0; this.omegaX = 0;
    this.squash = 0; this.squashV = 0;
    this.drag = null; this.resting = true; this.onFloor = false;
    this.reset();
  }
  reset() {
    const b = this.bed, d = this.def;
    this.pos.set(b.x + d.x, b.field.restAt(d.x, d.z) + d.sy * 0.42, d.z);
    this.vel.set(0, 0, 0);
    this.theta = 0; this.omega = 0; this.phi = 0; this.omegaX = 0;
    this.squash = 0; this.squashV = 0; this.drag = null; this.onFloor = false;
    this.yaw = d.rotY || 0;
    this.sync();
  }
  halfHeight() {
    const d = this.def;
    const c = Math.abs(Math.cos(this.theta)), s = Math.abs(Math.sin(this.theta));
    const cx = Math.abs(Math.cos(this.phi)), sxp = Math.abs(Math.sin(this.phi));
    return 0.5 * (d.sy * 0.85 * c * cx + d.sx * s * 0.9 + d.sz * sxp * 0.9) + 0.005;
  }
  jolt(vy, vx, spin) {
    if (this.drag) return;
    this.vel.y = Math.max(this.vel.y, vy);
    this.vel.x += vx;
    this.omega += spin; this.omegaX += spin * (Math.random() - 0.5) * 0.8;
    this.resting = false;
  }
  step(dt, g, fx) {
    const d = this.def;
    if (this.drag) {
      const t = this.drag.target;
      _v.copy(t).sub(this.pos).multiplyScalar(Math.min(1, dt * 18));
      this.pos.add(_v);
      this.vel.copy(_v).divideScalar(Math.max(dt, 1e-3));
      this.theta += (0.25 * Math.sin(performance.now() * 0.004) - this.theta) * dt * 3;
      this.sync(dt);
      return;
    }
    this.vel.y -= g * dt;
    const drag = Math.exp(-0.4 * dt);
    this.vel.x *= drag; this.vel.z *= drag;
    this.pos.addScaledVector(this.vel, dt);
    this.theta += this.omega * dt; this.phi += this.omegaX * dt;
    const b = this.bed;
    const lx = this.pos.x - b.x, lz = this.pos.z;
    let ground = 0, sv = 0, onBed = false;
    if (b.field.inside(lx, lz, -0.03)) {
      const hx = d.sx * 0.3;
      ground = Math.max(b.field.heightAt(lx - hx, lz), b.field.heightAt(lx + hx, lz), b.field.heightAt(lx, lz));
      sv = b.field.velAt(lx, lz);
      onBed = true;
    }
    // headboard / foot / frame walls keep pillows on the bed when low
    const L = b.type.L;
    if (this.pos.y < 1.1 && this.pos.x < b.x - L / 2 + d.sx * 0.45 && this.pos.x > b.x - L / 2 - 0.4) {
      this.pos.x = b.x - L / 2 + d.sx * 0.45; if (this.vel.x < 0) this.vel.x *= -0.3;
    }
    if (Math.abs(this.pos.z) > 2.0) { this.pos.z = Math.sign(this.pos.z) * 2.0; this.vel.z *= -0.3; }
    const dxb = this.pos.x - b.x;
    if (Math.abs(dxb) > 1.35) { this.pos.x = b.x + Math.sign(dxb) * 1.35; this.vel.x *= -0.3; }
    if (this.pos.z < -1.25) { this.pos.z = -1.25; this.vel.z = Math.abs(this.vel.z) * 0.3; }
    const hh = this.halfHeight();
    if (this.pos.y - hh < ground) {
      this.pos.y = ground + hh;
      const rel = this.vel.y - sv;
      if (rel < 0) {
        const impact = -rel;
        this.vel.y = sv - rel * (onBed ? 0.32 : 0.12);
        if (impact > 1.0) {
          this.squashV -= impact * 0.9;
          if (fx) fx.pillowImpact(this, impact, onBed);
        }
        if (Math.abs(this.vel.y - sv) < 0.25) this.vel.y = sv;
      }
      const fr = Math.exp(-7 * dt);
      this.vel.x *= fr; this.vel.z *= fr;
      this.omega *= Math.exp(-6 * dt); this.omegaX *= Math.exp(-6 * dt);
      const tT = Math.round(this.theta / Math.PI) * Math.PI;
      this.omega += (tT - this.theta) * 40 * dt;
      const tP = Math.round(this.phi / Math.PI) * Math.PI;
      this.omegaX += (tP - this.phi) * 40 * dt;
      this.onFloor = !onBed;
    }
    this.sync(dt);
  }
  sync(dt = 0) {
    if (dt) {
      this.squashV += (-this.squash * 260 - this.squashV * 14) * dt;
      this.squash += this.squashV * dt;
      this.squash = Math.max(-0.45, Math.min(0.3, this.squash));
    }
    const s = this.squash;
    this.mesh.position.copy(this.pos);
    this.mesh.rotation.set(this.phi, this.yaw, this.theta);
    this.mesh.scale.set(1 - s * 0.4, 1 + s, 1 - s * 0.4);
  }
}
