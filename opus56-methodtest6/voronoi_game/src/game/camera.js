// 見る人（画面には映らない）。なぞると見まわし、さわった所へ歩く
import * as THREE from 'three';
import { clamp } from '../core/rng.js';
const wrap = (a) => { while (a > Math.PI) a -= 6.283185307; while (a < -Math.PI) a += 6.283185307; return a; };

export class Walker {
  constructor(cam) { this.cam = cam; this.x = this.z = this.yaw = this.pitch = 0; this.vy = this.vp = 0; this.y = null; this.goal = null; this.face = null; this.speed = 0; this.step = 0; this.eye = 1.55; }
  place(s, stage) { this.stage = stage; this.x = s.x; this.z = s.z; this.yaw = s.yaw || 0; this.pitch = s.pitch ?? -0.14; this.goal = this.face = null; this.y = null; this.vy = this.vp = 0; this.speed = 0; this.path = null; }
  drag(dx, dy) { this.face = null; this.yaw += dx * 0.0032; this.pitch = clamp(this.pitch + dy * 0.0026, -0.95, 0.75); this.vy = dx * 0.0032 * 40; this.vp = dy * 0.0026 * 40; }
  walkTo(x, z, stop = 0) { this.goal = { x, z, stop, t: 0 }; this.path = null; }
  // 点の方をゆっくり向く（k: 画面の中心からずれていてよい角度）
  lookAt(x, y, z, slack = 0.2, hold = 1.4) { this.face = { x, y, z, slack, t: hold }; }
  follow(points, done) { this.path = points.slice(); this.onDone = done; this.goal = null; }
  update(dt, rocks, onStep) {
    let tx = 0, tz = 0, want = 0;
    if (this.path) {
      const p = this.path[0]; if (!p) { this.path = null; const f = this.onDone; this.onDone = null; f?.(); }
      else { tx = p[0] - this.x; tz = p[1] - this.z; const d = Math.hypot(tx, tz); if (d < 0.45) this.path.shift(); want = 2.5; tx /= d || 1; tz /= d || 1; this.lookAt(this.x + tx * 4, (this.y ?? 0) + 0.1, this.z + tz * 4, 0.05, 0.3); }
    } else if (this.goal) {
      const g = this.goal; g.t += dt; tx = g.x - this.x; tz = g.z - this.z; const d = Math.hypot(tx, tz);
      if (d < 0.12 + g.stop || g.t > 9) this.goal = null; else { want = Math.min(2.6, (d - g.stop) * 1.9 + 0.25); tx /= d; tz /= d; }
    }
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * 6));
    if (this.speed > 0.02 && (tx || tz)) {
      let nx = this.x + tx * this.speed * dt, nz = this.z + tz * this.speed * dt;
      if (!this.path) {
        for (const r of rocks) { if (r.state === 'open' || r.size === 'B') continue; const R = r.S.r + 0.62, dx = nx - r.x, dz = nz - r.z, d = Math.hypot(dx, dz); if (d < R && d > 1e-3) { nx = r.x + (dx / d) * R; nz = r.z + (dz / d) * R; const s = Math.sign(dx * tz - dz * tx) || 1; nx += (-dz / d) * -s * dt * 0.9; nz += (dx / d) * -s * dt * 0.9; } }
        if (!this.stage.walkable(nx, nz)) { if (this.stage.walkable(nx, this.z)) nz = this.z; else if (this.stage.walkable(this.x, nz)) nx = this.x; else { nx = this.x; nz = this.z; this.goal = null; } }
      }
      this.x = nx; this.z = nz; this.step += this.speed * dt; if (this.step > 0.62) { this.step = 0; onStep?.(); }
    }
    if (this.face) {
      const f = this.face; f.t -= dt; const yaw = Math.atan2(-(f.x - this.x), -(f.z - this.z)), h = Math.hypot(f.x - this.x, f.z - this.z), pit = Math.atan2(f.y - (this.y ?? 0), h);
      const dy = wrap(yaw - this.yaw), dp = pit - this.pitch, ey = Math.sign(dy) * Math.max(0, Math.abs(dy) - f.slack), ep = Math.sign(dp) * Math.max(0, Math.abs(dp) - f.slack * 0.7);
      const k = 1 - Math.exp(-dt * 2.6); this.yaw += ey * k; this.pitch = clamp(this.pitch + ep * k, -0.8, 0.5); if (f.t <= 0) this.face = null;
    } else { this.yaw += this.vy * dt; this.pitch = clamp(this.pitch + this.vp * dt, -0.95, 0.75); }
    const f = Math.exp(-dt * 6); this.vy *= f; this.vp *= f;
    const gy = this.stage.ground.h(this.x, this.z) + this.eye; this.y = this.y === null ? gy : this.y + (gy - this.y) * (1 - Math.exp(-dt * 7));
    const bob = Math.sin(this.step * 10.1) * 0.012 * Math.min(1, this.speed);
    this.cam.position.set(this.x, this.y + bob, this.z); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); this.cam.updateMatrixWorld();
  }
}
