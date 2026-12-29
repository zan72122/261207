/* ============================================================
   部品 75  Pile  ─ 丸い物がころがって積もる（汎用：果物・ボール・雪玉・ドングリなど）
     const w = new PARTS.Pile({ ground:(x,z,y)=>床の高さ, g:7 })
     const b = w.add(obj, 半径, { v:Vector3 })  … obj は .position / .quaternion を持つ物。b.in = 入れもの  b.onHit(強さ)
     w.bowl({ c:Vector3 底の中心, r0 底の半径, r1 口の半径, h 高さ }) → 入れもの      w.remove(b)
     w.heads = [{ p:Vector3, r, hit(b) }]  … ぽよんとはね返す丸い物（動物の頭など）    毎フレーム w.step(dt)
   位置を直接ほどく方式（PBD）。200 個くらいまで。止まった物は眠らせて計算を省く。
   ============================================================ */
PARTS.Pile = class {
  constructor({ ground = () => 0, g = 7, cell = .34, wall } = {}) { this.ground = ground; this.g = g; this.cell = cell; this.wall = wall; this.B = []; this.heads = []; this.a = new THREE.Vector3(); this.qq = new THREE.Quaternion(); }
  bowl({ c, r0, r1, h }) { return { c: c.clone(), r0, r1, h, list: [] }; }
  add(o, r, { v, into } = {}) { const b = { o, r, v: v ? v.clone() : new THREE.Vector3(), p: o.position.clone(), l: o.position.clone(), rest: 0, sleep: false, in: into || null, air: true, w: new THREE.Vector3((Math.random() - .5) * 5, (Math.random() - .5) * 3, (Math.random() - .5) * 5) }; if (into) into.list.push(b); this.B.push(b); return b; }
  remove(b) { const i = this.B.indexOf(b); if (i >= 0) this.B.splice(i, 1); if (b.in) { const j = b.in.list.indexOf(b); if (j >= 0) b.in.list.splice(j, 1); this.wake(b.in.list); } else this.wake(this.B.filter(q => q.p.distanceTo(b.p) < .6)); }
  wake(L = this.B) { for (const b of L) { b.sleep = false; b.rest = 0; } }
  step(dt) { const n = dt > .012 ? 2 : 1; for (let i = 0; i < n; i++) this.sub(dt / n); }
  sub(dt) {
    const B = this.B, C = this.cell, H = new Map(), key = (x, y, z) => (x * 73856093 ^ y * 19349663 ^ z * 83492791) | 0; if (!B.length) return;
    for (const b of B) { if (b.sleep) continue; b.v.y -= this.g * dt; b.v.multiplyScalar(1 - .12 * dt); b.l.copy(b.p); b.p.addScaledVector(b.v, dt); b.touch = 0; }
    for (const b of B) { const k = key(Math.floor(b.p.x / C), Math.floor(b.p.y / C), Math.floor(b.p.z / C)); let L = H.get(k); if (!L) H.set(k, L = []); L.push(b); }
    for (let it = 0; it < 3; it++) {
      for (const b of B) { const X = Math.floor(b.p.x / C), Y = Math.floor(b.p.y / C), Z = Math.floor(b.p.z / C); for (let x = X - 1; x <= X + 1; x++) for (let y = Y - 1; y <= Y + 1; y++) for (let z = Z - 1; z <= Z + 1; z++) { const L = H.get(key(x, y, z)); if (L) for (const q of L) { if (q === b || q.sleep && b.sleep || q.id >= b.id && !(q.sleep || b.sleep)) continue; if (q.in !== b.in) continue; const dx = b.p.x - q.p.x, dy = b.p.y - q.p.y, dz = b.p.z - q.p.z, m = b.r + q.r, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= m * m || d2 < 1e-9) continue; const d = Math.sqrt(d2), e = m - d; if (b.sleep || q.sleep) { const s = b.sleep ? b : q, o = b.sleep ? q : b; if (e > .012 && o.v.lengthSq() > .16) { s.sleep = false; s.rest = 0; } } const wb = b.sleep ? 0 : q.sleep ? 1 : .5, wq = q.sleep ? 0 : 1 - wb, k = e / d; b.p.x += dx * k * wb; b.p.y += dy * k * wb; b.p.z += dz * k * wb; q.p.x -= dx * k * wq; q.p.y -= dy * k * wq; q.p.z -= dz * k * wq; b.touch = q.touch = 1; } } }
      for (const b of B) { if (b.sleep) continue; const c = b.in; if (c) { const t = PARTS.clamp((b.p.y - c.c.y) / c.h, 0, 1), R = Math.max(.01, c.r0 + (c.r1 - c.r0) * t - b.r), dx = b.p.x - c.c.x, dz = b.p.z - c.c.z, d = Math.hypot(dx, dz); if (d > R && b.p.y < c.c.y + c.h * 1.5) { b.p.x = c.c.x + dx / d * R; b.p.z = c.c.z + dz / d * R; b.touch = 1; } if (b.p.y < c.c.y + b.r) { b.p.y = c.c.y + b.r; b.touch = 2; } }
        else { if (this.wall) this.wall(b); const y = this.ground(b.p.x, b.p.z, b.p.y) + b.r; if (b.p.y < y) { b.p.y = y; b.touch = 2; } for (const h of this.heads) { const dx = b.p.x - h.p.x, dy = b.p.y - h.p.y, dz = b.p.z - h.p.z, d = Math.hypot(dx, dy, dz), m = b.r + h.r; if (d < m && d > 1e-4) { const k = m / d; b.p.set(h.p.x + dx * k, h.p.y + dy * k, h.p.z + dz * k); b.head = h; b.touch = 1; } } } }
    }
    for (const b of B) {
      if (b.sleep) continue; const vy = b.v.y; b.v.copy(b.p).sub(b.l).divideScalar(dt); const s = b.v.length(); if (s > 7) b.v.multiplyScalar(7 / s); if (b.head) { b.v.y = Math.max(b.v.y, 1.5); b.v.x += (Math.random() - .5) * 1.2; b.v.z += .5 * Math.random(); b.head.hit && b.head.hit(b); b.head = null; } else if (b.touch && vy < -.7 && b.v.y > vy * .4) { b.v.y = -vy * (b.air ? .34 : .20); b.v.x += (Math.random() - .5) * .25 * -vy; b.v.z += (Math.random() - .5) * .25 * -vy; if (b.onHit) b.onHit(-vy); b.air = false; }
      if (b.touch) { const f = Math.exp(-(b.touch === 2 ? 2.6 : 2.2) * dt); b.v.x *= f; b.v.z *= f; b.w.set(b.v.z / b.r, b.w.y * f, -b.v.x / b.r); } const w = b.w.length(); if (w > .02) { this.a.copy(b.w).divideScalar(w); this.qq.setFromAxisAngle(this.a, Math.min(.5, w * dt)); b.o.quaternion.premultiply(this.qq); }
      if (b.touch && b.v.lengthSq() < .012) { b.rest += dt; if (b.rest > .5) { b.sleep = true; b.v.set(0, 0, 0); } } else b.rest = 0; b.o.position.copy(b.p);
    }
  }
};
{ const add = PARTS.Pile.prototype.add; let id = 0; PARTS.Pile.prototype.add = function (...a) { const b = add.apply(this, a); b.id = id++; return b; }; }
