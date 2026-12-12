// Feathers & down: flutter down, rest on beds (get tossed again) and pile up on the floor.
import * as THREE from 'three';
import { featherTexture } from './textures.js';

const FREE = 1, ONBED = 2, FLOOR = 3, SUCK = 4, DEAD = 0;
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
const _c = new THREE.Color();

class Pool {
  constructor(scene, tex, n, size) {
    this.n = n;
    const geo = new THREE.PlaneGeometry(size[0], size[1]);
    const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.3, side: THREE.DoubleSide, transparent: false, emissive: 0x8a8580 });
    this.mesh = new THREE.InstancedMesh(geo, mat, n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = n;
    for (let i = 0; i < n; i++) {
      const tint = Math.random();
      _c.setRGB(1, 1, 1);
      if (tint < 0.25) _c.setRGB(0.97, 0.94, 0.88);
      else if (tint < 0.35) _c.setRGB(0.9, 0.9, 0.92);
      this.mesh.setColorAt(i, _c);
    }
    scene.add(this.mesh);
    const F = (k) => new Float32Array(n * k);
    this.p = F(3); this.v = F(3); this.r = F(3); this.w = F(3);
    this.state = new Uint8Array(n); this.age = F(1); this.ph = F(1); this.sc = F(1);
    this.bed = new Array(n).fill(null); this.lp = F(2); this.target = new Array(n).fill(null);
    this.cursor = 0;
    this.zero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < n; i++) this.mesh.setMatrixAt(i, this.zero);
  }
  alloc() {
    // free slot first, otherwise the oldest floor feather
    for (let k = 0; k < this.n; k++) {
      const i = (this.cursor + k) % this.n;
      if (this.state[i] === DEAD) { this.cursor = (i + 1) % this.n; return i; }
    }
    let best = -1, bestAge = -1;
    for (let i = 0; i < this.n; i++) if ((this.state[i] === FLOOR || this.state[i] === ONBED) && this.age[i] > bestAge) { bestAge = this.age[i]; best = i; }
    return best;
  }
}

export class Feathers {
  constructor(scene) {
    this.pools = [
      new Pool(scene, featherTexture(false), 320, [0.11, 0.055]),
      new Pool(scene, featherTexture(true), 220, [0.075, 0.038]),
    ];
    this.t = 0;
    this.floorCount = 0;
  }
  emit(x, y, z, count, spread = 1, up = 2.2, downRatio = 0.4) {
    for (let k = 0; k < count; k++) {
      const P = Math.random() < downRatio ? this.pools[1] : this.pools[0];
      const i = P.alloc(); if (i < 0) continue;
      P.state[i] = FREE; P.age[i] = 0; P.bed[i] = null; P.target[i] = null;
      const a = Math.random() * Math.PI * 2, rr = Math.random() * 0.15 * spread;
      P.p[i * 3] = x + Math.cos(a) * rr; P.p[i * 3 + 1] = y + Math.random() * 0.05; P.p[i * 3 + 2] = z + Math.sin(a) * rr * 0.7;
      const sp = (0.4 + Math.random() * 1.0) * spread;
      P.v[i * 3] = Math.cos(a) * sp; P.v[i * 3 + 1] = up * (0.5 + Math.random() * 0.7); P.v[i * 3 + 2] = Math.sin(a) * sp * 0.6 + 0.15;
      P.r[i * 3] = Math.random() * 6; P.r[i * 3 + 1] = Math.random() * 6; P.r[i * 3 + 2] = Math.random() * 6;
      P.w[i * 3] = (Math.random() - 0.5) * 8; P.w[i * 3 + 1] = (Math.random() - 0.5) * 8; P.w[i * 3 + 2] = (Math.random() - 0.5) * 8;
      P.ph[i] = Math.random() * 10; P.sc[i] = 0.75 + Math.random() * 0.5;
    }
  }
  // toss feathers resting on a bed near (lx,lz) — called when someone lands
  kickBed(bed, lx, lz, strength) {
    for (const P of this.pools) for (let i = 0; i < P.n; i++) {
      if (P.state[i] !== ONBED || P.bed[i] !== bed) continue;
      const dx = P.lp[i * 2] - lx, dz = P.lp[i * 2 + 1] - lz;
      const d = Math.sqrt(dx * dx + dz * dz);
      const f = strength * Math.exp(-d / 0.6);
      if (f > 0.6) {
        P.state[i] = FREE; P.bed[i] = null;
        P.v[i * 3] = (dx / (d + 0.01)) * f * 0.35 + (Math.random() - 0.5) * 0.3;
        P.v[i * 3 + 1] = f * (0.5 + Math.random() * 0.4);
        P.v[i * 3 + 2] = (dz / (d + 0.01)) * f * 0.25;
        P.w[i * 3] = (Math.random() - 0.5) * 8; P.w[i * 3 + 2] = (Math.random() - 0.5) * 8;
      }
    }
  }
  // puff up floor feathers near a point (pile collapses / scatters)
  kickFloor(x, z, radius, strength) {
    for (const P of this.pools) for (let i = 0; i < P.n; i++) {
      if (P.state[i] !== FLOOR) continue;
      const dx = P.p[i * 3] - x, dz = P.p[i * 3 + 2] - z;
      const d = Math.sqrt(dx * dx + dz * dz);
      if (d < radius) {
        P.state[i] = FREE;
        P.v[i * 3] = (dx / (d + 0.01)) * strength * 0.5; P.v[i * 3 + 1] = strength * (0.4 + Math.random() * 0.6); P.v[i * 3 + 2] = (dz / (d + 0.01)) * strength * 0.4;
      }
    }
  }
  // robot vacuum suction
  suck(x, z, radius, robot) {
    let n = 0;
    for (const P of this.pools) for (let i = 0; i < P.n; i++) {
      if (P.state[i] !== FLOOR) continue;
      const dx = P.p[i * 3] - x, dz = P.p[i * 3 + 2] - z;
      if (dx * dx + dz * dz < radius * radius) { P.state[i] = SUCK; P.target[i] = robot; P.age[i] = 0; n++; }
    }
    return n;
  }
  nearestFloor(x, z, xmin, xmax) {
    let best = null, bd = 1e9;
    for (const P of this.pools) for (let i = 0; i < P.n; i++) {
      if (P.state[i] !== FLOOR) continue;
      const px = P.p[i * 3], pz = P.p[i * 3 + 2];
      if (px < xmin || px > xmax || pz < 0.72 || pz > 1.75) continue;
      const d = (px - x) ** 2 + (pz - z) ** 2;
      if (d < bd) { bd = d; best = [px, pz]; }
    }
    return best;
  }
  clearFar(cx, range) {
    for (const P of this.pools) for (let i = 0; i < P.n; i++) {
      if (P.state[i] !== DEAD && Math.abs(P.p[i * 3] - cx) > range) { P.state[i] = DEAD; P.mesh.setMatrixAt(i, P.zero); }
    }
  }
  clearBed(bed) {
    for (const P of this.pools) for (let i = 0; i < P.n; i++) {
      if (P.state[i] === ONBED && P.bed[i] === bed) { P.state[i] = DEAD; P.mesh.setMatrixAt(i, P.zero); }
    }
  }
  update(dt, beds, wind) {
    this.t += dt;
    const t = this.t;
    let floor = 0;
    for (const P of this.pools) {
      const { p, v, r, w, state } = P;
      for (let i = 0; i < P.n; i++) {
        const st = state[i];
        if (st === DEAD) continue;
        const i3 = i * 3;
        P.age[i] += dt;
        if (st === FREE) {
          // flutter: drag-dominated fall with sideways sway
          const ph = P.ph[i];
          const sway = Math.sin(t * 2.3 + ph) * 0.9;
          v[i3] += (sway * 0.9 + wind) * dt; v[i3 + 2] += Math.cos(t * 1.7 + ph) * 0.3 * dt;
          v[i3 + 1] -= 2.2 * dt;
          const k = Math.exp(-3.6 * dt);
          v[i3] *= k; v[i3 + 1] *= k; v[i3 + 2] *= k;
          if (v[i3 + 1] < -0.32) v[i3 + 1] = -0.32 + (v[i3 + 1] + 0.32) * 0.5;
          p[i3] += v[i3] * dt; p[i3 + 1] += v[i3 + 1] * dt; p[i3 + 2] += v[i3 + 2] * dt;
          r[i3] += w[i3] * dt; r[i3 + 1] += w[i3 + 1] * dt * 0.5; r[i3 + 2] += w[i3 + 2] * dt;
          if (p[i3 + 2] < -1.3) { p[i3 + 2] = -1.3; v[i3 + 2] = Math.abs(v[i3 + 2]); }
          // landing on a bed?
          let landed = false;
          if (v[i3 + 1] < 0) for (const b of beds) {
            const lx = p[i3] - b.x, lz = p[i3 + 2];
            if (!b.field.inside(lx, lz, 0.02)) continue;
            const h = b.field.heightAt(lx, lz);
            if (p[i3 + 1] <= h + 0.008) {
              state[i] = ONBED; P.bed[i] = b; P.lp[i * 2] = lx; P.lp[i * 2 + 1] = lz;
              r[i3] = -Math.PI / 2 + (Math.random() - 0.5) * 0.4; r[i3 + 2] = (Math.random() - 0.5) * 0.4;
              landed = true;
            }
            break;
          }
          if (!landed && p[i3 + 1] <= 0.004) {
            state[i] = FLOOR; P.age[i] = 0;
            p[i3 + 1] = 0.004 + Math.random() * 0.006;
            r[i3] = -Math.PI / 2 + (Math.random() - 0.5) * 0.3; r[i3 + 2] = (Math.random() - 0.5) * 0.3;
          }
        } else if (st === ONBED) {
          const b = P.bed[i];
          const lx = P.lp[i * 2], lz = P.lp[i * 2 + 1];
          p[i3] = b.x + lx; p[i3 + 2] = lz;
          p[i3 + 1] = b.field.heightAt(lx, lz) + 0.006;
          const sv = b.field.velAt(lx, lz);
          if (sv > 0.9) {
            state[i] = FREE; P.bed[i] = null;
            v[i3] = (Math.random() - 0.5) * 0.5; v[i3 + 1] = sv * (0.6 + Math.random() * 0.5); v[i3 + 2] = (Math.random() - 0.5) * 0.3;
          }
        } else if (st === FLOOR) {
          floor++;
        } else if (st === SUCK) {
          const rb = P.target[i];
          const dx = rb.pos.x - p[i3], dz = rb.pos.z - p[i3 + 2];
          p[i3] += dx * Math.min(1, dt * 6); p[i3 + 2] += dz * Math.min(1, dt * 6); p[i3 + 1] = 0.01;
          if (P.age[i] > 0.35) { state[i] = DEAD; P.mesh.setMatrixAt(i, P.zero); continue; }
        }
        // write matrix
        let sc = P.sc[i];
        if (st === SUCK) sc *= Math.max(0, 1 - P.age[i] / 0.35);
        _p.set(p[i3], p[i3 + 1], p[i3 + 2]);
        _e.set(r[i3], r[i3 + 1], r[i3 + 2]);
        _q.setFromEuler(_e);
        _s.set(sc, sc, sc);
        _m.compose(_p, _q, _s);
        P.mesh.setMatrixAt(i, _m);
      }
      P.mesh.instanceMatrix.needsUpdate = true;
    }
    this.floorCount = floor;
  }
}
