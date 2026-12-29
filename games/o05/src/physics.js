// A small rigid-body solver. Every item is a cluster of spheres; contacts are
// corrected by position in short sub-steps, which keeps a basket full of
// fruit calm even while two people yank the basket around.
import { max, min, abs, sqrt, exp, clamp } from './util.js';
import { BK, LANE } from './stage.js';

const SUB = 6;
export class World {
  constructor() {
    this.bodies = [];
    this.g = -15;
    this.bk = { x: 0, vx: 0, ax: 0, d: 0, vd: 0, on: true };
    this.floorHit = null;
    this.xLim = 6.3;
    this.xMid = 0;
    this.N = 0;
    this.c = [];
  }
  add(o) {
    const n = o.sph.length, s = o.s || 1;
    const b = {
      x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, qx: 0, qy: 0, qz: 0, qw: 1, wx: 0, wy: 0, wz: 0,
      px: 0, py: 0, pz: 0, rx: 0, ry: 0, rz: 0, n, loc: new Float32Array(n * 4), off: new Float32Array(n * 3),
      im: 1, ii: 1, R: 0, held: false, ghost: false, inB: false, out: false, air: true, still: 0, gs: 1, hit: 0, ...o.st,
    };
    let R = 0, m = 0;
    for (let i = 0; i < n; i++) {
      const p = o.sph[i];
      for (let j = 0; j < 4; j++) b.loc[i * 4 + j] = p[j] * s;
      R = max(R, sqrt(p[0] ** 2 + p[1] ** 2 + p[2] ** 2) * s + p[3] * s);
      m = max(m, p[3] * s);
    }
    b.R = R;
    b.r0 = m;
    const mass = o.mass || max(0.35, m * m * m * 8);
    b.im = 1 / mass;
    b.ii = 1 / (0.45 * mass * (R * 0.8) ** 2);
    this.bodies.push(b);
    return b;
  }
  remove(b) {
    const i = this.bodies.indexOf(b);
    if (i >= 0) this.bodies.splice(i, 1);
  }
  step(dt) {
    const h = dt / SUB;
    for (let i = 0; i < SUB; i++) this.sub(h);
    for (const b of this.bodies) if (b.hit > 0) b.hit -= dt;
  }
  sub(h) {
    const B = this.bodies, n = B.length, bk = this.bk;
    bk.d += bk.vd * h;
    const hw = BK.hw + bk.d;
    for (let i = 0; i < n; i++) {
      const b = B[i];
      b.wdx = b.wdy = b.wdz = 0;
      if (b.ghost) continue;
      if (!b.held) {
        b.vy += this.g * b.gs * h;
        if (b.inB) b.vx -= clamp(bk.ax, -40, 40) * 0.22 * h;
        const f = exp(-(b.inB ? 0.9 : 0.25) * h), wf = exp(-(b.inB ? 3.2 : 0.9) * h);
        b.vx *= f; b.vz *= f;
        b.wx *= wf; b.wy *= wf; b.wz *= wf;
      }
      // While in the basket a body lives in the basket's moving frame.
      const cx = b.inB ? bk.vx * h : 0;
      b.x += cx;
      b.px = b.x; b.py = b.y; b.pz = b.z;
      b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h;
      this.spin(b, b.wx * h, b.wy * h, b.wz * h);
      this.place(b);
    }
    // Contacts.
    const C = this.c;
    let k = 0;
    const push = (a, b, nx, ny, nz, d, ax, ay, az, bx, by, bz, fr, e) => {
      // Generalised inverse masses at the contact.
      const wa = a.held ? 0 : a.im, wb = b && !b.held ? b.im : 0;
      let ca = 0, cb = 0, a1 = 0, a2 = 0, a3 = 0, b1 = 0, b2 = 0, b3 = 0;
      if (wa) { a1 = ay * nz - az * ny; a2 = az * nx - ax * nz; a3 = ax * ny - ay * nx; ca = a.ii * (a1 * a1 + a2 * a2 + a3 * a3); }
      if (wb) { b1 = by * nz - bz * ny; b2 = bz * nx - bx * nz; b3 = bx * ny - by * nx; cb = b.ii * (b1 * b1 + b2 * b2 + b3 * b3); }
      const w = wa + wb + ca + cb;
      if (!w) return;
      // Relative normal speed before the correction, for the bounce.
      let vx = a.vx + a.wy * az - a.wz * ay, vy = a.vy + a.wz * ax - a.wx * az, vz = a.vz + a.wx * ay - a.wy * ax;
      if (b) { vx -= b.vx + b.wy * bz - b.wz * by; vy -= b.vy + b.wz * bx - b.wx * bz; vz -= b.vz + b.wx * by - b.wy * bx; }
      const vn = vx * nx + vy * ny + vz * nz;
      const l = min(d, 0.035) / w;
      if (wa) { a.x += nx * l * wa; a.y += ny * l * wa; a.z += nz * l * wa; a.wdx += a1 * l * a.ii; a.wdy += a2 * l * a.ii; a.wdz += a3 * l * a.ii; }
      if (wb) { b.x -= nx * l * wb; b.y -= ny * l * wb; b.z -= nz * l * wb; b.wdx -= b1 * l * b.ii; b.wdy -= b2 * l * b.ii; b.wdz -= b3 * l * b.ii; }
      const c = C[k] || (C[k] = {});
      k++;
      c.a = a; c.b = b; c.nx = nx; c.ny = ny; c.nz = nz; c.l = l; c.vn = vn; c.fr = fr; c.e = e;
      c.ax = ax; c.ay = ay; c.az = az; c.bx = bx; c.by = by; c.bz = bz;
    };
    for (let i = 0; i < n; i++) {
      const a = B[i];
      if (a.ghost) continue;
      for (let j = i + 1; j < n; j++) {
        const b = B[j];
        if (b.ghost || (a.held && b.held)) continue;
        if (a.mate === b && a.mate) continue;
        const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z, RR = a.R + b.R;
        if (dx > RR || dx < -RR || dy > RR || dy < -RR || dz > RR || dz < -RR || dx * dx + dy * dy + dz * dz > RR * RR) continue;
        if (a.inB !== b.inB && (a.inB ? b : a).y < BK.rim) continue;
        for (let p = 0; p < a.n; p++) {
          const ax = a.off[p * 3], ay = a.off[p * 3 + 1], az = a.off[p * 3 + 2], ar = a.loc[p * 4 + 3];
          for (let q = 0; q < b.n; q++) {
            const bx = b.off[q * 3], by = b.off[q * 3 + 1], bz = b.off[q * 3 + 2], br = b.loc[q * 4 + 3];
            const ex = a.x + ax - b.x - bx, ey = a.y + ay - b.y - by, ez = a.z + az - b.z - bz, r = ar + br, d2 = ex * ex + ey * ey + ez * ez;
            if (d2 >= r * r || d2 < 1e-9) continue;
            const l = sqrt(d2), nx = ex / l, ny = ey / l, nz = ez / l;
            push(a, b, nx, ny, nz, r - l, ax - nx * ar, ay - ny * ar, az - nz * ar, bx + nx * br, by + ny * br, bz + nz * br, 0.45, 0.12);
          }
        }
      }
      if (a.held) continue;
      const lim = this.xLim;
      for (let p = 0; p < a.n; p++) {
        const ax = a.off[p * 3], ay = a.off[p * 3 + 1], az = a.off[p * 3 + 2], r = a.loc[p * 4 + 3];
        const X = a.x + ax, Y = a.y + ay, Z = a.z + az;
        if (a.inB) {
          const lx = X - bk.x, lz = Z - LANE;
          const up = max(0, Y - BK.rim), dn = max(0, BK.rim - Y);
          const wx = max(0.45, hw - dn * 0.05 - up * 0.42) - r * 0.92, wz = max(0.4, BK.hd - dn * 0.04 - up * 0.36) - r * 0.92;
          const X1 = max(0.03, wx), Z1 = max(0.03, wz);
          if (Y - r < BK.y0) push(a, null, 0, 1, 0, BK.y0 - Y + r, ax, ay - r, az, 0, 0, 0, 0.6, 0.1);
          if (lx > X1) push(a, null, -1, 0, 0, lx - X1, ax + r, ay, az, 0, 0, 0, 0.12, 0.05);
          else if (lx < -X1) push(a, null, 1, 0, 0, -X1 - lx, ax - r, ay, az, 0, 0, 0, 0.12, 0.05);
          if (lz > Z1) push(a, null, 0, 0, -1, lz - Z1, ax, ay, az + r, 0, 0, 0, 0.12, 0.05);
          else if (lz < -Z1) push(a, null, 0, 0, 1, -Z1 - lz, ax, ay, az - r, 0, 0, 0, 0.12, 0.05);
        } else {
          if (Y < r) {
            if (a.air) { a.air = false; this.floorHit && this.floorHit(a, -a.vy); }
            else if (a.vy < -2.4 && a.hit <= 0) { a.hit = 0.15; this.floorHit && this.floorHit(a, -a.vy); }
            push(a, null, 0, 1, 0, r - Y, ax, ay - r, az, 0, 0, 0, 0.55, 0.52);
          }
          const mx = X - this.xMid;
          if (mx > lim - r) push(a, null, -1, 0, 0, mx - lim + r, ax + r, ay, az, 0, 0, 0, 0.1, 0.4);
          else if (mx < r - lim) push(a, null, 1, 0, 0, r - lim - mx, ax - r, ay, az, 0, 0, 0, 0.1, 0.4);
          if (!a.out && Z - r > 1.5) a.out = true;
          if (a.out && Z - r < 1.42) push(a, null, 0, 0, 1, 1.42 - Z + r, ax, ay, az - r, 0, 0, 0, 0.1, 0.3);
          if (Z + r > 4.35) push(a, null, 0, 0, -1, Z + r - 4.35, ax, ay, az + r, 0, 0, 0, 0.1, 0.3);
        }
      }
    }
    // New velocities from the corrected positions.
    const ih = 1 / h;
    for (let i = 0; i < n; i++) {
      const b = B[i];
      if (b.ghost || b.held) continue;
      b.vx = (b.x - b.px) * ih; b.vy = (b.y - b.py) * ih; b.vz = (b.z - b.pz) * ih;
      if (b.wdx || b.wdy || b.wdz) {
        this.spin(b, b.wdx, b.wdy, b.wdz);
        b.wx += b.wdx * ih; b.wy += b.wdy * ih; b.wz += b.wdz * ih;
      }
    }
    for (let i = 0; i < k; i++) {
      const { a, b, nx, ny, nz, l, vn, fr, e, ax, ay, az, bx, by, bz } = C[i];
      let vx = a.vx + a.wy * az - a.wz * ay, vy = a.vy + a.wz * ax - a.wx * az, vz = a.vz + a.wx * ay - a.wy * ax;
      if (b) { vx -= b.vx + b.wy * bz - b.wz * by; vy -= b.vy + b.wz * bx - b.wx * bz; vz -= b.vz + b.wx * by - b.wy * bx; }
      const v = vx * nx + vy * ny + vz * nz;
      let tx = vx - v * nx, ty = vy - v * ny, tz = vz - v * nz;
      const t = sqrt(tx * tx + ty * ty + tz * tz);
      const wa = a.held ? 0 : a.im, wb = b && !b.held ? b.im : 0;
      const ia = a.held ? 0 : a.ii, ib = b && !b.held ? b.ii : 0;
      // Bounce, and stop the correction itself from launching anything.
      const goal = vn < -1.1 ? -e * vn : 0;
      const jn = (goal - v) / (wa + wb || 1);
      if (v > goal ? v > max(goal, 0.6) : true) this.kick(a, b, nx * jn, ny * jn, nz * jn, ax, ay, az, bx, by, bz, wa, wb, 0, 0);
      if (t > 1e-5) {
        const w = wa + wb + (ia * (ax * ax + ay * ay + az * az) + ib * (bx * bx + by * by + bz * bz)) * 0.7;
        const jt = min((fr * l) * ih, t / w) / t;
        this.kick(a, b, -tx * jt, -ty * jt, -tz * jt, ax, ay, az, bx, by, bz, wa, wb, ia, ib);
      }
    }
    for (let i = 0; i < n; i++) {
      const b = B[i];
      if (b.ghost || b.held) continue;
      const v = sqrt(b.vx * b.vx + b.vy * b.vy + b.vz * b.vz), w = sqrt(b.wx * b.wx + b.wy * b.wy + b.wz * b.wz);
      if (v > 15) { const s = 15 / v; b.vx *= s; b.vy *= s; b.vz *= s; }
      if (w > 14) { const s = 14 / w; b.wx *= s; b.wy *= s; b.wz *= s; }
      // Things on the ground stop rolling after a while; piles go quiet.
      if (!b.inB && !b.air && b.y < b.R + 0.05) { const f = exp(-1.6 * h); b.vx *= f; b.vz *= f; b.wx *= f; b.wy *= f; b.wz *= f; }
      if (v < 0.35 && w < 0.7) { const f = exp(-9 * h); b.vx *= f; b.vz *= f; b.wx *= f; b.wy *= f; b.wz *= f; }
      if (!(b.x === b.x && b.y === b.y && b.qw === b.qw)) this.heal(b);
      if (b.inB) {
        // Absolute guard: nothing is ever squeezed out through the slats.
        b.x = clamp(b.x, bk.x - hw + 0.2, bk.x + hw - 0.2);
        b.z = clamp(b.z, LANE - BK.hd + 0.2, LANE + BK.hd - 0.2);
        if (b.y < BK.y0 + 0.12) { b.y = BK.y0 + 0.12; if (b.vy < 0) b.vy = 0; }
      } else if (b.y < 0.1) { b.y = 0.1; if (b.vy < 0) b.vy = 0; }
    }
  }
  heal(b) {
    b.x = this.bk.x; b.y = 3; b.z = LANE;
    b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = b.qx = b.qy = b.qz = 0;
    b.qw = 1;
  }
  kick(a, b, x, y, z, ax, ay, az, bx, by, bz, wa, wb, ia, ib) {
    if (wa) {
      a.vx += x * wa; a.vy += y * wa; a.vz += z * wa;
      if (ia) { a.wx += (ay * z - az * y) * ia; a.wy += (az * x - ax * z) * ia; a.wz += (ax * y - ay * x) * ia; }
    }
    if (wb) {
      b.vx -= x * wb; b.vy -= y * wb; b.vz -= z * wb;
      if (ib) { b.wx -= (by * z - bz * y) * ib; b.wy -= (bz * x - bx * z) * ib; b.wz -= (bx * y - by * x) * ib; }
    }
  }
  spin(b, x, y, z) {
    const { qx, qy, qz, qw } = b;
    b.qx += 0.5 * (x * qw + y * qz - z * qy);
    b.qy += 0.5 * (y * qw + z * qx - x * qz);
    b.qz += 0.5 * (z * qw + x * qy - y * qx);
    b.qw += 0.5 * (-x * qx - y * qy - z * qz);
    const l = 1 / sqrt(b.qx ** 2 + b.qy ** 2 + b.qz ** 2 + b.qw ** 2);
    b.qx *= l; b.qy *= l; b.qz *= l; b.qw *= l;
  }
  place(b) {
    const { qx: x, qy: y, qz: z, qw: w, loc, off } = b;
    const a = 1 - 2 * (y * y + z * z), c = 2 * (x * y - w * z), d = 2 * (x * z + w * y);
    const e = 2 * (x * y + w * z), f = 1 - 2 * (x * x + z * z), g = 2 * (y * z - w * x);
    const i = 2 * (x * z - w * y), j = 2 * (y * z + w * x), k = 1 - 2 * (x * x + y * y);
    for (let n = 0; n < b.n; n++) {
      const X = loc[n * 4], Y = loc[n * 4 + 1], Z = loc[n * 4 + 2];
      off[n * 3] = a * X + c * Y + d * Z;
      off[n * 3 + 1] = e * X + f * Y + g * Z;
      off[n * 3 + 2] = i * X + j * Y + k * Z;
    }
  }
}
