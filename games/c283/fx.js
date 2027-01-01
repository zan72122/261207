'use strict';
// Foam that escapes into the room, the puddles it leaves, drifting soap
// bubbles and small particle bursts.
const FOAM_K = 10;
const FOAM_LAYOUT = (() => {
  const l = [[0, 0.42, 0, 0.66]];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * TAU;
    l.push([cos(a) * 0.56, 0.26, sin(a) * 0.56, 0.44 + 0.05 * (k % 2)]);
  }
  l.push([0.14, 0.82, -0.06, 0.4], [-0.2, 0.66, 0.16, 0.36], [0.2, 0.6, 0.2, 0.32]);
  return l;
})();

function blobbyCircle(n = 48) {
  const s = new T.Shape();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU;
    const r = 1 + 0.08 * sin(a * 3 + 1) + 0.05 * sin(a * 7 + 2) + 0.03 * sin(a * 11);
    if (i === 0) s.moveTo(cos(a) * r, sin(a) * r);
    else s.lineTo(cos(a) * r, sin(a) * r);
  }
  const g = new T.ShapeGeometry(s);
  g.rotateX(-PI / 2);
  return g;
}

function buildFoam(scene) {
  const F = { blobs: [], puddles: [], max: 70, pmax: 60, time: 0, volume: 0 };
  F.mat = std(0xffffff, 0.62, 0, { emissive: 0x303030, envMapIntensity: 0.55 });
  F.inst = new T.InstancedMesh(sphere(1, 16, 12), F.mat, F.max * FOAM_K);
  F.inst.castShadow = true;
  F.inst.receiveShadow = true;
  F.inst.frustumCulled = false;
  F.inst.count = 0;
  F.inst.setColorAt(0, new T.Color(1, 1, 1));
  scene.add(F.inst);
  F.pmat = std(0xffffff, 0.03, 0.1, {
    transparent: true,
    opacity: 0.62,
    emissive: 0x0c1826,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    envMapIntensity: 1.7,
  });
  F.pinst = new T.InstancedMesh(blobbyCircle(), F.pmat, F.pmax);
  F.pinst.frustumCulled = false;
  F.pinst.receiveShadow = true;
  F.pinst.count = 0;
  F.pinst.renderOrder = 2;
  F.pinst.setColorAt(0, new T.Color(1, 1, 1));
  scene.add(F.pinst);
  // soap bubbles that drift in the air once the foam has taken over
  F.bmat = phys(0xffffff, 0.02, {
    transparent: true,
    opacity: 0.28,
    iridescence: 1,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [200, 600],
    envMapIntensity: 2.2,
    depthWrite: false,
  });
  F.bubbles = new T.InstancedMesh(sphere(1, 18, 12), F.bmat, 36);
  F.bubbles.frustumCulled = false;
  F.bubbles.count = 0;
  F.bubbles.renderOrder = 6;
  F.bub = Array.from({ length: 36 }, (_, i) => ({ x: rr(-1.5, 2.2), y: rr(0.1, 2.2), z: rr(-1.2, 1.2), r: rr(0.015, 0.045), ph: rr(0, TAU), sp: rr(0.05, 0.14) }));
  scene.add(F.bubbles);
  return F;
}

function spawnBlob(F, x, z, vx, vz, r, color) {
  if (F.blobs.length >= F.max) {
    // feed the nearest blob instead of adding another
    let best = null,
      bd = 1e9;
    for (const b of F.blobs) {
      const d = Math.hypot(b.x - x, b.z - z);
      if (d < bd) (bd = d), (best = b);
    }
    best.rt = Math.min(best.rt + r * 0.35, 0.26);
    best.color.lerp(color, 0.3);
    return best;
  }
  const b = { x, z, vx, vz, r: 0.02, rt: r, color: color.clone(), age: 0, ph: rand() * TAU, spin: rand() * TAU, still: 0 };
  F.blobs.push(b);
  return b;
}

function addPuddle(F, x, z, r, color) {
  for (const p of F.puddles) {
    const d = Math.hypot(p.x - x, p.z - z);
    if (d < (p.r + r) * 0.6) {
      const area = p.r * p.r + r * r * 0.7;
      const nr = Math.min(Math.sqrt(area), 0.9);
      const k = (r * r) / (area + 1e-6);
      p.x = mix(p.x, x, k * 0.5);
      p.z = mix(p.z, z, k * 0.5);
      p.rt = Math.max(p.rt, nr);
      p.color.lerp(color, k * 0.6);
      return p;
    }
  }
  if (F.puddles.length >= F.pmax) F.puddles.shift();
  const p = { x, z, r: 0.01, rt: r, color: color.clone(), rot: rand() * TAU };
  F.puddles.push(p);
  return p;
}

const _m4 = new T.Matrix4(),
  _q = new T.Quaternion(),
  _p = new T.Vector3(),
  _s = new T.Vector3(),
  _c = new T.Color(),
  _e = new T.Euler();

// Moves the foam as a soft crowd: blobs slide, push each other apart, and
// stop at walls and the washer. Each settled blob leaves a puddle.
function stepFoam(F, dt, obstacles) {
  F.time += dt;
  const bl = F.blobs;
  for (const b of bl) {
    b.age += dt;
    b.x += b.vx * dt;
    b.z += b.vz * dt;
    const fr = Math.exp(-2.4 * dt);
    b.vx *= fr;
    b.vz *= fr;
    b.r = damp(b.r, b.rt, 2.5, dt);
  }
  for (let i = 0; i < bl.length; i++)
    for (let j = i + 1; j < bl.length; j++) {
      const a = bl[i],
        b = bl[j];
      const dx = b.x - a.x,
        dz = b.z - a.z,
        d = Math.hypot(dx, dz) + 1e-6,
        min = (a.r + b.r) * 0.82;
      if (d < min) {
        const push = (min - d) * 0.5,
          nx = dx / d,
          nz = dz / d;
        a.x -= nx * push;
        a.z -= nz * push;
        b.x += nx * push;
        b.z += nz * push;
        // the crowd's momentum spreads outward
        const rv = 0.5 * dt * 6;
        b.vx += nx * push * rv * 10;
        b.vz += nz * push * rv * 10;
      }
    }
  for (const b of bl) {
    for (const o of obstacles) {
      const dx = b.x - o.x,
        dz = b.z - o.z;
      const ox = o.hw + b.r * 0.6 - Math.abs(dx),
        oz = o.hd + b.r * 0.6 - Math.abs(dz);
      if (ox > 0 && oz > 0) {
        if (ox < oz) b.x += Math.sign(dx || 1) * ox;
        else b.z += Math.sign(dz || 1) * oz;
      }
    }
    b.x = clamp(b.x, ROOM.x0 + b.r, ROOM.x1 - b.r);
    b.z = clamp(b.z, ROOM.z0 + b.r, ROOM.z1 - b.r);
    const sp = Math.hypot(b.vx, b.vz);
    b.still = sp < 0.03 ? b.still + dt : 0;
    if (b.still > 1.2 && !b.wet) {
      b.wet = addPuddle(F, b.x, b.z, b.r * 1.25, b.color);
    }
  }
  for (const p of F.puddles) p.r = damp(p.r, p.rt, 1.6, dt);
  F.volume = bl.reduce((s, b) => s + b.rt * b.rt * 30, 0);
}

function drawFoam(F, t) {
  let n = 0;
  for (const b of F.blobs) {
    const wob = 1 + 0.04 * sin(t * 2.1 + b.ph);
    for (let k = 0; k < FOAM_K; k++) {
      const [ox, oy, oz, os] = FOAM_LAYOUT[k];
      const a = b.spin;
      const rx = ox * cos(a) - oz * sin(a),
        rz = ox * sin(a) + oz * cos(a);
      const w = 1 + 0.05 * sin(t * (2.4 + k * 0.13) + b.ph + k);
      _p.set(b.x + rx * b.r, oy * b.r * wob, b.z + rz * b.r);
      _s.setScalar(os * b.r * w);
      _m4.compose(_p, _q, _s);
      F.inst.setMatrixAt(n, _m4);
      _c.copy(b.color).lerp(new T.Color(1, 1, 1), k > 6 ? 0.35 : 0.1);
      F.inst.setColorAt(n, _c);
      n++;
    }
  }
  F.inst.count = n;
  F.inst.instanceMatrix.needsUpdate = true;
  if (F.inst.instanceColor) F.inst.instanceColor.needsUpdate = true;
  let m = 0;
  for (const p of F.puddles) {
    _p.set(p.x, 0.006 + (m % 7) * 0.0004, p.z);
    _q.setFromEuler(_e.set(0, p.rot, 0));
    _s.set(p.r, 1, p.r);
    _m4.compose(_p, _q, _s);
    F.pinst.setMatrixAt(m, _m4);
    _c.copy(p.color).lerp(new T.Color(0.62, 0.8, 0.98), 0.55).multiplyScalar(0.9);
    F.pinst.setColorAt(m, _c);
    m++;
  }
  F.pinst.count = m;
  F.pinst.instanceMatrix.needsUpdate = true;
  if (F.pinst.instanceColor) F.pinst.instanceColor.needsUpdate = true;
  _q.identity();
}

function drawBubbles(F, t, amount) {
  const n = Math.round(clamp(amount) * F.bub.length);
  for (let i = 0; i < n; i++) {
    const b = F.bub[i];
    const y = ((b.y + t * b.sp) % 2.4) + 0.05;
    _p.set(b.x + sin(t * 0.5 + b.ph) * 0.2, y, b.z + cos(t * 0.4 + b.ph) * 0.15);
    _s.setScalar(b.r * smooth(Math.min(y / 0.3, (2.45 - y) / 0.3)));
    _m4.compose(_p, _q, _s);
    F.bubbles.setMatrixAt(i, _m4);
  }
  F.bubbles.count = n;
  F.bubbles.instanceMatrix.needsUpdate = true;
}

// Particles: splashes, pops, sparkles.
function buildParticles(scene) {
  const P = { list: [], max: 360 };
  P.mat = std(0xffffff, 0.3, 0, { emissive: 0x222222 });
  P.inst = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), P.mat, P.max);
  P.inst.frustumCulled = false;
  P.inst.count = 0;
  P.inst.setColorAt(0, new T.Color(1, 1, 1));
  scene.add(P.inst);
  return P;
}
function burst(P, pos, n, color, speed = 1, size = 0.012, life = 0.8, up = 1) {
  for (let i = 0; i < n; i++) {
    if (P.list.length >= P.max) P.list.shift();
    const a = rand() * TAU,
      e = rr(0.2, 1);
    P.list.push({
      x: pos.x,
      y: pos.y,
      z: pos.z,
      vx: cos(a) * e * speed,
      vy: rr(0.5, 1.5) * speed * up,
      vz: sin(a) * e * speed,
      s: size * rr(0.6, 1.4),
      life,
      t: 0,
      c: new T.Color(color).offsetHSL(rr(-0.03, 0.03), 0, rr(-0.05, 0.05)),
      g: 3.2,
    });
  }
}
function stepParticles(P, dt) {
  P.list = P.list.filter((p) => (p.t += dt) < p.life);
  for (const p of P.list) {
    p.vy -= p.g * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (p.y < 0.01) {
      p.y = 0.01;
      p.vy *= -0.3;
      p.vx *= 0.6;
      p.vz *= 0.6;
    }
  }
  let n = 0;
  for (const p of P.list) {
    _p.set(p.x, p.y, p.z);
    _s.setScalar(p.s * (1 - (p.t / p.life) ** 2));
    _m4.compose(_p, _q, _s);
    P.inst.setMatrixAt(n, _m4);
    P.inst.setColorAt(n, p.c);
    n++;
  }
  P.inst.count = n;
  P.inst.instanceMatrix.needsUpdate = true;
  if (P.inst.instanceColor) P.inst.instanceColor.needsUpdate = true;
}
