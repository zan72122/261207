// Particle systems. Each is one draw call:
//  Sparkles: additive twinkles (bursts, glitter that falls, settles and keeps shining a while)
//  Smoke:    soft chimney puffs that rise, swell, drift and thin out
//  Flakes:   leaves / petals that flutter down, lie on the ground, then shrink away
import * as THREE from '../lib/three.module.js';

const POINT_VS = /* glsl */`
  attribute float aSize;
  attribute vec4 aColor;
  uniform float uScale;
  varying vec4 vColor;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = min(aSize * uScale / max(-mv.z, 0.1), 420.0);
    gl_Position = projectionMatrix * mv;
    vColor = aColor;
  }`;

function pointMaterial(tex, additive) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uScale: { value: 500 } },
    vertexShader: POINT_VS,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap;
      varying vec4 vColor;
      void main() {
        vec4 t = texture2D(uMap, gl_PointCoord);
        gl_FragColor = vec4(vColor.rgb * t.rgb, vColor.a * t.a);
        if (gl_FragColor.a < 0.004) discard;
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
}

class PointPool {
  constructor(max, tex, additive) {
    this.max = max;
    this.n = 0;
    this.p = [];
    const g = new THREE.BufferGeometry();
    this.aPos = new Float32Array(max * 3);
    this.aSize = new Float32Array(max);
    this.aCol = new Float32Array(max * 4);
    g.setAttribute('position', new THREE.BufferAttribute(this.aPos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.aSize, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.aCol, 4).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    this.geo = g;
    this.mat = pointMaterial(tex, additive);
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
  }
  setScale(s) { this.mat.uniforms.uScale.value = s; }
  add(o) {
    if (this.p.length >= this.max) {
      // recycle the oldest
      let oi = 0, best = -1;
      for (let i = 0; i < this.p.length; i++) if (this.p[i].age > best) { best = this.p[i].age; oi = i; }
      this.p.splice(oi, 1);
    }
    o.age = 0;
    this.p.push(o);
    return o;
  }
  flush() {
    const n = this.p.length;
    for (let i = 0; i < n; i++) {
      const o = this.p[i];
      this.aPos[i * 3] = o.x; this.aPos[i * 3 + 1] = o.y; this.aPos[i * 3 + 2] = o.z;
      this.aSize[i] = o.size;
      this.aCol[i * 4] = o.r; this.aCol[i * 4 + 1] = o.g; this.aCol[i * 4 + 2] = o.b; this.aCol[i * 4 + 3] = o.a;
    }
    this.geo.setDrawRange(0, n);
    const at = this.geo.attributes;
    at.position.needsUpdate = at.aSize.needsUpdate = at.aColor.needsUpdate = true;
  }
}

const _c = new THREE.Color();

export class Sparkles extends PointPool {
  constructor(tex) { super(700, tex, true); this.points.renderOrder = 10; }
  // quick radial burst
  burst(pos, count, color, opt = {}) {
    const spd = opt.speed ?? 1.4, size = opt.size ?? 0.22;
    for (let i = 0; i < count; i++) {
      const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const v = spd * (0.4 + Math.random() * 0.6);
      _c.set(Array.isArray(color) ? color[i % color.length] : color);
      this.add({ mode: 0, x: pos.x, y: pos.y, z: pos.z,
        vx: s * Math.cos(th) * v, vy: Math.abs(u) * v * (opt.up ?? 1) + (opt.lift ?? 0.4), vz: s * Math.sin(th) * v,
        life: 0.6 + Math.random() * 0.5, base: size * (0.6 + Math.random() * 0.7),
        cr: _c.r, cg: _c.g, cb: _c.b, ph: Math.random() * 6.28, size: 0, r: 0, g: 0, b: 0, a: 0 });
    }
  }
  // glitter rain that lands at landY and keeps twinkling, then fades
  glitter(x, y, z, landY, color) {
    _c.set(color);
    return this.add({ mode: 1, x, y, z, vx: (Math.random() - 0.5) * 0.15, vy: -(0.55 + Math.random() * 0.45), vz: (Math.random() - 0.5) * 0.15,
      landY, landed: false, stay: 9 + Math.random() * 8, base: 0.13 + Math.random() * 0.1,
      cr: _c.r, cg: _c.g, cb: _c.b, ph: Math.random() * 6.28, size: 0, r: 0, g: 0, b: 0, a: 0 });
  }
  // hint: a ring of lights circling something tappable
  orbit(center, radius, count, color, life = 3) {
    _c.set(color);
    for (let i = 0; i < count; i++) {
      this.add({ mode: 2, cx: center.x, cy: center.y, cz: center.z, rad: radius, ang: (i / count) * Math.PI * 2,
        x: center.x, y: center.y, z: center.z, life, base: 0.2, cr: _c.r, cg: _c.g, cb: _c.b, ph: i, size: 0, r: 0, g: 0, b: 0, a: 0 });
    }
  }
  // a single twinkle at a point
  twinkle(x, y, z, color, size = 0.22) {
    _c.set(color);
    this.add({ mode: 3, x, y, z, life: 0.9, base: size, cr: _c.r, cg: _c.g, cb: _c.b, ph: 0, size: 0, r: 0, g: 0, b: 0, a: 0 });
  }
  update(dt, t) {
    const p = this.p;
    for (let i = p.length - 1; i >= 0; i--) {
      const o = p[i];
      o.age += dt;
      let a = 1;
      if (o.mode === 0) {
        if (o.age > o.life) { p.splice(i, 1); continue; }
        o.vx *= 1 - 2.2 * dt; o.vz *= 1 - 2.2 * dt; o.vy = o.vy * (1 - 2.2 * dt) - 0.6 * dt;
        o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
        const k = o.age / o.life;
        a = (1 - k) * (0.7 + 0.3 * Math.sin(o.age * 30 + o.ph));
        o.size = o.base * (k < 0.15 ? k / 0.15 : 1);
      } else if (o.mode === 1) {
        if (!o.landed) {
          o.x += (o.vx + Math.sin(t * 2.3 + o.ph) * 0.18) * dt;
          o.z += (o.vz + Math.cos(t * 1.9 + o.ph) * 0.18) * dt;
          o.y += o.vy * dt;
          if (o.y <= o.landY) { o.y = o.landY; o.landed = true; o.landAt = o.age; }
          a = Math.min(1, o.age * 3) * (0.65 + 0.35 * Math.sin(t * 9 + o.ph));
          o.size = o.base;
        } else {
          const s = o.age - o.landAt;
          if (s > o.stay) { p.splice(i, 1); continue; }
          const fade = s > o.stay - 3 ? (o.stay - s) / 3 : 1;
          const tw = Math.pow(0.5 + 0.5 * Math.sin(t * (2.5 + o.ph * 0.3) + o.ph * 3), 3);
          a = fade * (0.25 + 0.75 * tw);
          o.size = o.base * (0.55 + 0.45 * tw);
        }
      } else if (o.mode === 2) {
        if (o.age > o.life) { p.splice(i, 1); continue; }
        o.ang += dt * 2.2;
        o.x = o.cx + Math.cos(o.ang) * o.rad;
        o.z = o.cz + Math.sin(o.ang) * o.rad;
        o.y = o.cy + Math.sin(o.ang * 2 + o.ph) * 0.12;
        const k = o.age / o.life;
        a = Math.min(1, o.age * 3) * Math.min(1, (1 - k) * 4) * (0.6 + 0.4 * Math.sin(t * 8 + o.ph));
        o.size = o.base;
      } else {
        if (o.age > o.life) { p.splice(i, 1); continue; }
        const k = o.age / o.life;
        a = Math.sin(k * Math.PI);
        o.size = o.base * (0.4 + 0.6 * Math.sin(k * Math.PI));
      }
      o.r = o.cr; o.g = o.cg; o.b = o.cb; o.a = a;
    }
    this.flush();
  }
}

export class Smoke extends PointPool {
  constructor(tex) { super(120, tex, false); this.points.renderOrder = 5; }
  puff(x, y, z, strength = 1) {
    this.add({ x: x + (Math.random() - 0.5) * 0.08, y, z: z + (Math.random() - 0.5) * 0.08,
      vx: 0.05 + Math.random() * 0.05, vy: 0.55 + Math.random() * 0.25, vz: (Math.random() - 0.5) * 0.06,
      life: 4.5 + Math.random() * 1.5, s0: 0.28 + Math.random() * 0.1, str: strength, ph: Math.random() * 6.28,
      size: 0, r: 0.94, g: 0.94, b: 0.95, a: 0 });
  }
  update(dt, t) {
    const p = this.p;
    for (let i = p.length - 1; i >= 0; i--) {
      const o = p[i];
      o.age += dt;
      if (o.age > o.life) { p.splice(i, 1); continue; }
      const k = o.age / o.life;
      // rises, slows, gets pushed by the breeze and swells
      o.vy *= 1 - 0.35 * dt;
      o.vx += (0.32 - o.vx) * 0.6 * dt;
      o.x += (o.vx + Math.sin(t * 0.8 + o.ph) * 0.05) * dt;
      o.y += o.vy * dt;
      o.z += o.vz * dt;
      o.size = o.s0 + k * 1.5;
      const g = 0.93 - k * 0.05;
      o.r = g; o.g = g; o.b = g + 0.01;
      o.a = o.str * 0.75 * Math.min(1, o.age * 2.5) * Math.pow(1 - k, 1.4);
    }
    this.flush();
  }
}

// Instanced flat flakes (leaf / petal). Shrink-to-nothing is how they leave.
export class Flakes {
  constructor(max = 180) {
    this.max = max;
    const shape = new THREE.Shape();
    shape.moveTo(0, -1);
    shape.bezierCurveTo(0.75, -0.55, 0.75, 0.55, 0, 1);
    shape.bezierCurveTo(-0.75, 0.55, -0.75, -0.55, 0, -1);
    const geo = new THREE.ShapeGeometry(shape, 4);
    geo.scale(0.045, 0.07, 1);
    geo.rotateX(-Math.PI / 2);
    this.mat = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.65 });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < max; i++) this.mesh.setColorAt(i, new THREE.Color(1, 1, 1));
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    this.p = [];
    this.dummy = new THREE.Object3D();
    this.col = new THREE.Color();
  }
  spawn(pos, color, vel, groundAt, opt = {}) {
    if (this.p.length >= this.max) {
      // drop the oldest that is already lying on the ground (or the oldest overall)
      let oi = 0, best = -1;
      for (let i = 0; i < this.p.length; i++) {
        const sc = this.p[i].age + (this.p[i].landed ? 1000 : 0);
        if (sc > best) { best = sc; oi = i; }
      }
      this.p.splice(oi, 1);
    }
    this.col.set(color);
    this.p.push({ x: pos.x, y: pos.y, z: pos.z, vx: vel.x, vy: vel.y, vz: vel.z,
      rx: Math.random() * 6, ry: Math.random() * 6, rz: Math.random() * 6,
      wx: (Math.random() - 0.5) * 8, wz: (Math.random() - 0.5) * 8, wy: (Math.random() - 0.5) * 3,
      s: opt.scale ?? 1, ph: Math.random() * 6.28, age: 0, landed: false, stay: opt.stay ?? (18 + Math.random() * 10),
      groundAt, r: this.col.r, g: this.col.g, b: this.col.b });
  }
  update(dt, t) {
    const p = this.p, d = this.dummy;
    for (let i = p.length - 1; i >= 0; i--) {
      const o = p[i];
      o.age += dt;
      let sc = o.s;
      if (!o.landed) {
        // flutter: drag toward a slow terminal speed + sideways sway
        o.vx *= 1 - 1.8 * dt; o.vz *= 1 - 1.8 * dt;
        o.vy += (-9.8 * dt);
        if (o.vy < -0.45) o.vy += (-0.45 - o.vy) * Math.min(1, 6 * dt);
        o.x += (o.vx + Math.sin(t * 3 + o.ph) * 0.25) * dt;
        o.z += (o.vz + Math.cos(t * 2.4 + o.ph) * 0.18) * dt;
        o.y += o.vy * dt;
        o.rx += o.wx * dt; o.ry += o.wy * dt; o.rz += o.wz * dt;
        const gy = o.groundAt(o.x, o.z) + 0.006;
        if (o.y <= gy) { o.y = gy; o.landed = true; o.landAge = o.age; }
      } else {
        // settle flat on the ground
        const k = Math.min(1, 6 * dt);
        o.rx += (Math.round(o.rx / Math.PI) * Math.PI - o.rx) * k;
        o.rz += (Math.round(o.rz / Math.PI) * Math.PI - o.rz) * k;
        const s = o.age - o.landAge;
        if (s > o.stay) {
          const f = 1 - (s - o.stay) / 2.5;
          if (f <= 0) { p.splice(i, 1); continue; }
          sc *= f;
        }
      }
      o.sc = sc;
    }
    for (let i = 0; i < p.length; i++) {
      const o = p[i];
      d.position.set(o.x, o.y, o.z);
      d.rotation.set(o.rx, o.ry, o.rz);
      d.scale.setScalar(o.sc);
      d.updateMatrix();
      this.mesh.setMatrixAt(i, d.matrix);
      this.col.setRGB(o.r, o.g, o.b);
      this.mesh.setColorAt(i, this.col);
    }
    this.mesh.count = p.length;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}
