// 軽い剛体物理。破片のためだけに作った最小のもの。
//   地面    … 破片の角（最大14点）と地面の高さで当てる。だから面で止まり、角で転がる
//   破片どうし … 球で近似する（mode で切り替え。計算を省く実験のため）
//   岩・柱  … 動かない球
// 速度に直接「衝撃」を足して、めり込みと跳ね返りを解く（逐次インパルス法）
export const MODE = { NONE: 0, SPHERE: 1, SPHERE_EARLY: 2, SPHERE_BIG: 3 };

export class World {
  constructor(ground) {
    this.ground = ground;           // { h(x,z), n(x,z,out) }
    this.bodies = [];
    this.statics = [];              // { x,y,z,r, ref }
    this.g = 8.2;                   // 本物の 9.8 より少し軽い。ころころ見せるため
    this.mode = MODE.SPHERE;
    this.iters = 4;
    this.water = null;              // 水面の高さ
    this.onHit = null;              // (body, 速さ, x,y,z)
    this.onStatic = null;           // (body, static, 速さ)
    this.pairs = 0; this.contacts = 0;
    this.grid = new Map();
  }
  add(o) {
    const b = {
      x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0,
      m: 1, r: 0.1, rc: 0.1, hull: null, Ii: [1, 1, 1, 0, 0, 0], e: 0.28, mu: 0.62, roll: 0.012, drag: 0.15,
      sleep: 0, asleep: false, age: 0, sphere: false, ax: 0, az: 0, hits: 0, ...o,
    };
    const I = b.I || [0.4 * b.r * b.r, 0.4 * b.r * b.r, 0.4 * b.r * b.r, 0, 0, 0];
    b.Ii = inv3(I); b.R = new Float64Array(9); b.W = new Float64Array(6);
    // 球として扱うときの半径。破片は平たいので、体積から出す半径と角までの距離の間をとる
    if (!o.rc) b.rc = b.hull ? Math.min(b.rmax * 0.72, b.r * 1.02) : b.r;
    rot(b);
    this.bodies.push(b);
    return b;
  }
  remove(b) { const i = this.bodies.indexOf(b); if (i >= 0) { this.bodies[i] = this.bodies[this.bodies.length - 1]; this.bodies.pop(); } }
  wake(x, y, z, r) { for (const b of this.bodies) if (b.asleep && (b.x - x) ** 2 + (b.y - y) ** 2 + (b.z - z) ** 2 < r * r) { b.asleep = false; b.sleep = 0; } }

  step(dt) {
    const B = this.bodies, G = this.ground, nn = _n;
    this.pairs = this.contacts = 0;
    for (const b of B) {
      if (b.asleep) continue;
      b.age += dt; b.hits = 0;
      let k = b.drag;
      if (this.water !== null && b.y < this.water) { const d = Math.min(1, (this.water - b.y) / b.r); b.vy += this.g * dt * 0.62 * d; k += 3.2 * d; }
      b.vy -= this.g * dt; b.vx += b.ax * dt; b.vz += b.az * dt;
      const f = Math.exp(-k * dt); b.vx *= f; b.vy *= f; b.vz *= f;
      const w = Math.exp(-(k * 0.9 + 0.12) * dt); b.wx *= w; b.wy *= w; b.wz *= w;
    }
    if (this.mode !== MODE.NONE) this.collide();
    for (const b of B) {
      if (b.asleep) continue;
      for (const s of this.statics) {
        const dx = b.x - s.x, dy = b.y - s.y, dz = b.z - s.z, rr = b.rc + s.r, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= rr * rr || d2 < 1e-9) continue;
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, pen = rr - d;
        const vn = b.vx * nx + b.vy * ny + b.vz * nz;
        if (vn < -0.35 && this.onStatic) this.onStatic(b, s, -vn);
        impulse(b, -nx * b.rc, -ny * b.rc, -nz * b.rc, nx, ny, nz, Math.min(2.2, pen * 9), b.e, b.mu);
        b.x += nx * pen * 0.25; b.y += ny * pen * 0.25; b.z += nz * pen * 0.25;
      }
      // 地面
      const h0 = G.h(b.x, b.z);
      if (b.y - b.rmax > h0 + 0.35) continue;
      G.n(b.x, b.z, nn);
      const nx = nn[0], ny = nn[1], nz = nn[2];
      let best = 0, hx = 0, hy = 0, hz = 0;
      if (b.sphere || !b.hull) {
        const pen = (h0 - b.y) * ny + b.r;
        if (pen > 0) {
          const v = impulse(b, -nx * b.r, -ny * b.r, -nz * b.r, nx, ny, nz, Math.min(2, pen * 8), b.e, b.mu);
          best = pen; hx = b.x; hy = h0; hz = b.z; b.hits = 1; if (v > 0.5 && this.onHit) this.onHit(b, v, hx, hy, hz);
          this.contacts++;
        }
      } else {
        const H = b.hull, R = b.R, m = H.length;
        // まず、もぐっている角を集める
        let c = 0;
        for (let i = 0; i < m; i += 3) {
          const px = R[0] * H[i] + R[1] * H[i + 1] + R[2] * H[i + 2], py = R[3] * H[i] + R[4] * H[i + 1] + R[5] * H[i + 2], pz = R[6] * H[i] + R[7] * H[i + 1] + R[8] * H[i + 2];
          const pen = (G.h(b.x + px, b.z + pz) - b.y - py) * ny;
          if (pen > -0.004) { const k = c * 4; _c[k] = px; _c[k + 1] = py; _c[k + 2] = pz; _c[k + 3] = pen; c++; }
        }
        if (c) {
          b.hits = c; this.contacts += c;
          let vmax = 0;
          for (let it = 0; it < this.iters; it++) for (let k = 0; k < c * 4; k += 4) {
            const v = impulse(b, _c[k], _c[k + 1], _c[k + 2], nx, ny, nz, _c[k + 3] > 0 ? Math.min(1.6, _c[k + 3] * 7) : 0, it ? 0 : b.e, b.mu);
            if (v > vmax) { vmax = v; hx = b.x + _c[k]; hy = b.y + _c[k + 1]; hz = b.z + _c[k + 2]; }
          }
          for (let k = 3; k < c * 4; k += 4) if (_c[k] > best) best = _c[k];
          if (vmax > 0.5 && this.onHit) this.onHit(b, vmax, hx, hy, hz);
        }
      }
      if (best > 0.006) { const p = Math.min(0.05, (best - 0.006) * 0.35); b.x += nx * p; b.y += ny * p; b.z += nz * p; }
      if (b.hits) { const f = Math.exp(-b.roll * 60 * dt); b.wx *= f; b.wy *= f; b.wz *= f; }
    }
    for (const b of B) {
      if (b.asleep) continue;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      const hx = b.wx * dt * 0.5, hy = b.wy * dt * 0.5, hz = b.wz * dt * 0.5, { qx, qy, qz, qw } = b;
      b.qx += hx * qw + hy * qz - hz * qy; b.qy += hy * qw + hz * qx - hx * qz; b.qz += hz * qw + hx * qy - hy * qx; b.qw -= hx * qx + hy * qy + hz * qz;
      const l = 1 / Math.sqrt(b.qx * b.qx + b.qy * b.qy + b.qz * b.qz + b.qw * b.qw); b.qx *= l; b.qy *= l; b.qz *= l; b.qw *= l;
      rot(b);
      const v2 = b.vx * b.vx + b.vy * b.vy + b.vz * b.vz, w2 = (b.wx * b.wx + b.wy * b.wy + b.wz * b.wz) * b.r * b.r;
      if (b.hits && v2 + w2 < 0.006) { b.sleep += dt; if (b.sleep > 0.35 && !b.sphere) { b.asleep = true; b.vx = b.vy = b.vz = b.wx = b.wy = b.wz = 0; } } else b.sleep = Math.max(0, b.sleep - dt * 2);
    }
  }

  collide() {
    const B = this.bodies, g = this.grid, cs = 0.42;
    g.clear();
    for (let i = 0; i < B.length; i++) {
      const b = B[i];
      if (this.mode === MODE.SPHERE_BIG && b.r < 0.085) continue;
      const k = (Math.floor(b.x / cs) + 512) * 1048576 + (Math.floor(b.y / cs) + 512) * 1024 + Math.floor(b.z / cs) + 512;
      let l = g.get(k); if (!l) g.set(k, l = []); l.push(i);
    }
    const it = 2;
    for (let q = 0; q < it; q++) for (const [k, l] of g) for (const i of l) {
      const a = B[i];
      for (const o of NB) {
        const l2 = g.get(k + o); if (!l2) continue;
        for (const j of l2) {
          if (o === 0 && j <= i) continue;
          const b = B[j];
          if (a.asleep && b.asleep) continue;
          if (this.mode === MODE.SPHERE_EARLY && a.age > 0.6 && b.age > 0.6) continue;
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, rr = a.rc + b.rc, d2 = dx * dx + dy * dy + dz * dz;
          this.pairs++;
          if (d2 >= rr * rr || d2 < 1e-10) continue;
          const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d, pen = rr - d;
          const wa = a.asleep ? 0 : 1 / a.m, wb = b.asleep ? 0 : 1 / b.m;
          pair(a, b, nx, ny, nz, Math.min(1.2, pen * 5), 0.18, 0.4, this);
          if (q === 0) { const p = pen * 0.16 / (wa + wb); a.x -= nx * p * wa; a.y -= ny * p * wa; a.z -= nz * p * wa; b.x += nx * p * wb; b.y += ny * p * wb; b.z += nz * p * wb; }
        }
      }
    }
  }
}

const NB = [0, 1, 1024 - 1, 1024, 1024 + 1, 1048576 - 1024 - 1, 1048576 - 1024, 1048576 - 1024 + 1, 1048576 - 1, 1048576, 1048576 + 1, 1048576 + 1024 - 1, 1048576 + 1024, 1048576 + 1024 + 1];
const _n = [0, 1, 0], _c = new Float64Array(64 * 4);

function inv3([a, b, c, d, e, f]) { // 対称行列 xx,yy,zz,xy,yz,zx
  const A = b * c - e * e, B = f * e - d * c, C = d * e - b * f, D = a * A + d * B + f * C;
  return [A / D, (a * c - f * f) / D, (a * b - d * d) / D, B / D, (d * f - a * e) / D, C / D];
}
// 姿勢の行列 R と、世界座標での慣性の逆行列 W
export function rot(b) {
  const { qx: x, qy: y, qz: z, qw: w, R, W, Ii: I } = b;
  R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w);
  R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w);
  R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y);
  const a = R[0] * I[0] + R[1] * I[3] + R[2] * I[5], c = R[0] * I[3] + R[1] * I[1] + R[2] * I[4], d = R[0] * I[5] + R[1] * I[4] + R[2] * I[2];
  const e = R[3] * I[0] + R[4] * I[3] + R[5] * I[5], f = R[3] * I[3] + R[4] * I[1] + R[5] * I[4], g = R[3] * I[5] + R[4] * I[4] + R[5] * I[2];
  const h = R[6] * I[0] + R[7] * I[3] + R[8] * I[5], i = R[6] * I[3] + R[7] * I[1] + R[8] * I[4], j = R[6] * I[5] + R[7] * I[4] + R[8] * I[2];
  W[0] = a * R[0] + c * R[1] + d * R[2]; W[1] = e * R[3] + f * R[4] + g * R[5]; W[2] = h * R[6] + i * R[7] + j * R[8];
  W[3] = a * R[3] + c * R[4] + d * R[5]; W[4] = e * R[6] + f * R[7] + g * R[8]; W[5] = a * R[6] + c * R[7] + d * R[8];
}

// 動かない相手との接触を1点解く。腕 (px,py,pz)、向き n。返り値＝ぶつかった速さ
// 質量は打ち消し合うので 1 とみなす（慣性も質量1あたりで持っている）
function impulse(b, px, py, pz, nx, ny, nz, bias, e, mu) {
  const W = b.W;
  const vx = b.vx + b.wy * pz - b.wz * py, vy = b.vy + b.wz * px - b.wx * pz, vz = b.vz + b.wx * py - b.wy * px;
  const vn = vx * nx + vy * ny + vz * nz;
  const target = vn < -0.45 ? -e * vn : 0, need = Math.max(target, bias) - vn;
  if (need <= 0) return 0;
  let cx = py * nz - pz * ny, cy = pz * nx - px * nz, cz = px * ny - py * nx;
  let ix = W[0] * cx + W[3] * cy + W[5] * cz, iy = W[3] * cx + W[1] * cy + W[4] * cz, iz = W[5] * cx + W[4] * cy + W[2] * cz;
  const j = need / (1 + cx * ix + cy * iy + cz * iz);
  b.vx += nx * j; b.vy += ny * j; b.vz += nz * j; b.wx += ix * j; b.wy += iy * j; b.wz += iz * j;
  // まさつ
  const ux = b.vx + b.wy * pz - b.wz * py, uy = b.vy + b.wz * px - b.wx * pz, uz = b.vz + b.wx * py - b.wy * px, un = ux * nx + uy * ny + uz * nz;
  let tx = ux - un * nx, ty = uy - un * ny, tz = uz - un * nz;
  const tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
  if (tl > 1e-5) {
    tx /= tl; ty /= tl; tz /= tl;
    cx = py * tz - pz * ty; cy = pz * tx - px * tz; cz = px * ty - py * tx;
    ix = W[0] * cx + W[3] * cy + W[5] * cz; iy = W[3] * cx + W[1] * cy + W[4] * cz; iz = W[5] * cx + W[4] * cy + W[2] * cz;
    const t = -Math.min(mu * j, tl / (1 + cx * ix + cy * iy + cz * iz));
    b.vx += tx * t; b.vy += ty * t; b.vz += tz * t; b.wx += ix * t; b.wy += iy * t; b.wz += iz * t;
  }
  return -vn;
}

function pair(a, b, nx, ny, nz, bias, e, mu, w) {
  const ra = a.rc, rb = b.rc;
  const ax = nx * ra, ay = ny * ra, az = nz * ra, bx = -nx * rb, by = -ny * rb, bz = -nz * rb;
  const dvx = (b.vx + b.wy * bz - b.wz * by) - (a.vx + a.wy * az - a.wz * ay), dvy = (b.vy + b.wz * bx - b.wx * bz) - (a.vy + a.wz * ax - a.wx * az), dvz = (b.vz + b.wx * by - b.wy * bx) - (a.vz + a.wx * ay - a.wy * ax);
  const vn = dvx * nx + dvy * ny + dvz * nz, need = Math.max(vn < -0.45 ? -e * vn : 0, bias) - vn;
  if (need <= 0) return;
  if (vn < -0.5) { if (a.asleep) { a.asleep = false; a.sleep = 0; } if (b.asleep) { b.asleep = false; b.sleep = 0; } }
  const wa = a.asleep ? 0 : 1 / a.m, wb = b.asleep ? 0 : 1 / b.m, j = need / (wa + wb);
  a.vx -= nx * j * wa; a.vy -= ny * j * wa; a.vz -= nz * j * wa; b.vx += nx * j * wb; b.vy += ny * j * wb; b.vz += nz * j * wb;
  // まさつ（回転へも伝える）
  let tx = dvx - vn * nx, ty = dvy - vn * ny, tz = dvz - vn * nz; const tl = Math.sqrt(tx * tx + ty * ty + tz * tz);
  if (tl > 1e-5) {
    tx /= tl; ty /= tl; tz /= tl;
    const t = Math.min(mu * j, tl / (3.5 * (wa + wb)));
    a.vx += tx * t * wa; a.vy += ty * t * wa; a.vz += tz * t * wa; b.vx -= tx * t * wb; b.vy -= ty * t * wb; b.vz -= tz * t * wb;
    if (wa) spin(a, ax, ay, az, tx * t * wa, ty * t * wa, tz * t * wa);
    if (wb) spin(b, bx, by, bz, -tx * t * wb, -ty * t * wb, -tz * t * wb);
  }
}
function spin(b, px, py, pz, jx, jy, jz) {
  const cx = py * jz - pz * jy, cy = pz * jx - px * jz, cz = px * jy - py * jx, W = b.W;
  b.wx += W[0] * cx + W[3] * cy + W[5] * cz; b.wy += W[3] * cx + W[1] * cy + W[4] * cz; b.wz += W[5] * cx + W[4] * cy + W[2] * cz;
}
