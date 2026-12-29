/* ============================================================
   部品 83  Butterflies  ─ 庭を舞う蝶（汎用：花畑・公園・お祭りの夜は光る粒にもなる）
     const b = new PARTS.Butterflies({ n:4, rest:[Vector3,…止まる場所], colors:[[L,C,H],…], size:.07 }); scene.add(b.group)
     b.call(Vector3|null) … 近くの 2 匹が寄ってくる（指の先など）   b.scatter(Vector3) … ふわっと散る   b.glow = 0..1   毎フレーム b.update(dt)
   ============================================================ */
PARTS.Butterflies = class {
  constructor({ n = 4, rest = [], colors = [[.93, .06, 95], [.84, .10, 350], [.84, .09, 235], [.90, .10, 60]], size = .07, seed = 3 } = {}) {
    const R = this.R = PARTS.rng(seed), { oklch } = PARTS; this.rest = rest; this.glow = 0; this.group = new THREE.Group(); this.L = [];
    const wing = (() => { const p = [[0, 0], [.16, .42], [.55, .82], [.95, .86], [1.05, .50], [.80, .12], [.62, -.02], [.72, -.30], [.62, -.66], [.36, -.74], [.12, -.40], [0, 0]].map(q => new THREE.Vector3(q[0], q[1], 0)), c = new THREE.CatmullRomCurve3(p, false, 'catmullrom', .5).getPoints(40), v = [], col = [], k = []; for (let i = 0; i < c.length - 1; i++) { for (const [q, e] of [[new THREE.Vector3(.34, .10, .03), 0], [c[i], 1], [c[i + 1], 1]]) { v.push(q.x, q.z, -q.y); col.push(e); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(col, 1)); g.computeVertexNormals(); return g; })();
    for (let i = 0; i < n; i++) { const c = oklch(...colors[i % colors.length]), m = new THREE.MeshStandardMaterial({ color: c, roughness: .7, side: THREE.DoubleSide, emissive: c, emissiveIntensity: .16 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float edge; varying float vE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=edge;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vE;').replace('#include <color_fragment>', 'diffuseColor.rgb=mix(mix(vec3(1.),diffuseColor.rgb,smoothstep(.0,.62,vE)),diffuseColor.rgb*.42,smoothstep(.84,.93,vE));'); }; m.customProgramCacheKey = () => 'bfly';
      const g = new THREE.Group(), w = [1, -1].map(s => { const o = new THREE.Mesh(wing, m); o.scale.set(s, 1, 1); const h = new THREE.Group(); h.add(o); g.add(h); return h; }), b = new THREE.Mesh(new THREE.CapsuleGeometry(.055, .62, 4, 8).rotateX(Math.PI / 2), PARTS.solid({ color: oklch(.38, .05, 45), rough: .7 })); g.add(b); g.scale.setScalar(size * (.85 + .3 * R())); this.group.add(g); const p = rest.length ? rest[Math.floor(R() * rest.length)].clone() : new THREE.Vector3(); g.position.copy(p).add(new THREE.Vector3(0, .5, 0)); this.L.push({ g, w, m, p: g.position, v: new THREE.Vector3(), to: p, t: R() * 9, wait: 1 + R() * 3, f: 0, yaw: R() * 6, sit: 0 }); }
  }
  call(p) { this.at = p; } scatter(p) { for (const b of this.L) if (b.p.distanceTo(p) < 1.6) { b.v.add(b.p.clone().sub(p).setLength(1.6)); b.v.y += 1.2; b.sit = 0; b.wait = 2; this.pick(b); } }
  pick(b) { if (this.rest.length) b.to = this.rest[Math.floor(this.R() * this.rest.length)]; }
  update(dt) {
    const near = this.at ? [...this.L].sort((a, b) => a.p.distanceTo(this.at) - b.p.distanceTo(this.at)).slice(0, 2) : [];
    for (const b of this.L) {
      b.t += dt; const k = near.indexOf(b), to = k >= 0 ? this.at.clone().add(new THREE.Vector3(k ? .16 : -.14, .20 + .05 * k, .02)) : b.to.clone(), d = to.clone().sub(b.p), L = d.length(), sit = k < 0 && L < .07; if (sit) { b.sit += dt; b.p.lerp(b.to, 1 - Math.exp(-8 * dt)); b.v.multiplyScalar(Math.exp(-9 * dt)); if (b.sit > b.wait) { b.sit = 0; b.wait = 2 + this.R() * 5; b.v.y = .8; this.pick(b); } }
      else { b.sit = 0; const s = .55 + .5 * Math.min(1, L), a = d.multiplyScalar(s / Math.max(.05, L)); a.y += Math.sin(b.t * 5.3) * .42 + Math.min(.5, Math.max(0, L - .3) * .5); a.x += Math.sin(b.t * 2.1 + b.yaw) * .30 * Math.min(1, L * 2); a.z += Math.cos(b.t * 1.7) * .22 * Math.min(1, L * 2); b.v.lerp(a, 1 - Math.exp(-3.2 * dt)); b.p.addScaledVector(b.v, dt); if (Math.hypot(b.v.x, b.v.z) > .08) { let q = Math.atan2(b.v.x, b.v.z) + Math.PI - b.g.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); b.g.rotation.y += q * (1 - Math.exp(-4 * dt)); } }
      b.f += dt * (sit ? 2.4 : 24 + 5 * Math.sin(b.t * 1.3)); const a = sit ? .75 + .45 * Math.sin(b.f) : .35 + .95 * Math.sin(b.f); b.w[0].rotation.z = a; b.w[1].rotation.z = -a; b.g.rotation.x = sit ? .25 : -.18; b.m.emissiveIntensity = .16 + .9 * this.glow;
    }
  }
};
