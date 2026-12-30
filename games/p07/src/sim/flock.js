// 群れ。鳥（立体）と羊（平面）で同じ計算を使う。
// 近くの仲間は空間ハッシュ（升に分けて数え上げ整列）で探す。升に大勢入ると、升のぶんだけ組み合わせが増えて重くなる。
// そこで「集まる場所」には最初から席を用意し、席に着いた個体は押し合いの計算から外す（places.js の Places）。
export const FREE = 0, GO = 1, SIT = 2;   // 群れて動く／席へ向かう／席で休む（計算から外れる）
export class Flock {
  constructor(cap, o = {}) {
    this.cap = cap; this.n = 0; const F = () => new Float32Array(cap); this.x = F(); this.y = F(); this.z = F(); this.vx = F(); this.vy = F(); this.vz = F(); this.gx = F(); this.gy = F(); this.gz = F(); this.sx = F(); this.sy = F(); this.sz = F(); this.vmax = F(); this.wait = F(); this.st = new Uint8Array(cap); this.seat = new Int32Array(cap).fill(-1);
    this.flat = !!o.flat; this.R = o.R; this.sep = o.sep; this.kS = o.kS ?? 1; this.kA = o.kA ?? .6; this.kC = o.kC ?? .4; this.kG = o.kG ?? 1; this.amax = o.amax ?? 10; this.arr = o.arr ?? 1.2; this.kmax = o.kmax || 0; this.slot = o.slot ?? .12;
    this.H = 1 << (o.bits || 11); this.head = new Int32Array(this.H + 1); this.list = new Int32Array(cap); this.key = new Int32Array(cap); this.pairs = 0; this.active = 0; this.maxCell = 0;
  }
  add(x, y, z, v) { const i = this.n++; this.x[i] = this.gx[i] = x; this.y[i] = this.gy[i] = y; this.z[i] = this.gz[i] = z; this.vmax[i] = v; this.st[i] = FREE; return i; }
  hash(i, j, k) { return ((i * 73856093) ^ (j * 19349663) ^ (k * 83492791)) & (this.H - 1); }
  build() { // 席に着いた個体は升に入れない＝だれからも探されない
    const { n, x, y, z, st, head, list, key, flat, H } = this, q = 1 / this.R; head.fill(0); let m = 0, mc = 0;
    for (let i = 0; i < n; i++) { if (st[i] === SIT) { key[i] = -1; continue; } const h = this.hash(Math.floor(x[i] * q), flat ? 0 : Math.floor(y[i] * q), Math.floor(z[i] * q)); key[i] = h; head[h]++; m++; }
    let s = 0; for (let h = 0; h < H; h++) { const c = head[h]; if (c > mc) mc = c; s += c; head[h] = s; } head[H] = s; for (let i = n - 1; i >= 0; i--) if (key[i] >= 0) list[--head[key[i]]] = i; this.active = m; this.maxCell = mc;
  }
  step(dt) {
    this.build(); const { n, x, y, z, vx, vy, vz, gx, gy, gz, sx, sy, sz, st, head, list, flat, R, sep, kS, kA, kC, kG, vmax, arr, wait, kmax } = this, R2 = R * R, q = 1 / R, S2 = sep * sep, seen = this.seen || (this.seen = new Int32Array(27)); let pairs = 0;
    for (let i = 0; i < n; i++) {
      if (st[i] === SIT) continue; const px = x[i], py = y[i], pz = z[i], ci = Math.floor(px * q), cj = flat ? 0 : Math.floor(py * q), ck = Math.floor(pz * q); let ax = 0, ay = 0, az = 0, mx = 0, my = 0, mz = 0, cx = 0, cy = 0, cz = 0, c = 0, ns = 0; const j0 = flat ? 0 : -1, j1 = flat ? 0 : 1;
      search: for (let a = -1; a <= 1; a++) for (let b = j0; b <= j1; b++) for (let d = -1; d <= 1; d++) {
        const h = this.hash(ci + a, cj + b, ck + d); let dup = false; for (let s = 0; s < ns; s++) if (seen[s] === h) { dup = true; break; } if (dup) continue; seen[ns++] = h; // 別の升が同じ番号になった時に二度数えない
        for (let p = head[h], e = head[h + 1]; p < e; p++) { const j = list[p]; if (j === i) continue; pairs++; const dx = px - x[j], dy = flat ? 0 : py - y[j], dz = pz - z[j], r2 = dx * dx + dy * dy + dz * dz; if (r2 > R2) continue; c++; mx += vx[j]; my += vy[j]; mz += vz[j]; cx -= dx; cy -= dy; cz -= dz; if (r2 < S2) { const r = Math.sqrt(r2) + 1e-4, w = (1 - r / sep) / r; ax += dx * w; ay += dy * w; az += dz * w; } if (kmax && c >= kmax) break search; }
      }
      let tx = gx[i] - px, ty = flat ? 0 : gy[i] - py, tz = gz[i] - pz; const go = st[i] === GO, D = Math.sqrt(tx * tx + ty * ty + tz * tz) + 1e-5; let sp = vmax[i]; if (go) sp *= Math.min(1, D / arr + .10); if (wait[i] > 0) { wait[i] -= dt; sp *= .25; } const w = sp / D; let soft = 1; if (go) { soft = Math.min(1, D / (arr * 1.1)); soft = .04 + .96 * soft * soft; } // 席の近くでは押し合いより席を優先
      let fx = (tx * w - vx[i]) * kG * 2.2 + ax * kS * vmax[i] * 6 * soft, fy = (ty * w - vy[i]) * kG * 2.2 + ay * kS * vmax[i] * 6 * soft, fz = (tz * w - vz[i]) * kG * 2.2 + az * kS * vmax[i] * 6 * soft;
      if (c && !go) { const k = 1 / c; fx += (mx * k - vx[i]) * kA + cx * k * kC; fy += (my * k - vy[i]) * kA + cy * k * kC; fz += (mz * k - vz[i]) * kA + cz * k * kC; }
      const f = Math.sqrt(fx * fx + fy * fy + fz * fz), am = this.amax; if (f > am) { const k = am / f; fx *= k; fy *= k; fz *= k; } sx[i] = fx; sy[i] = flat ? 0 : fy; sz[i] = fz;
    }
    this.pairs = pairs;
    for (let i = 0; i < n; i++) { if (st[i] === SIT) continue; vx[i] += sx[i] * dt; vy[i] += sy[i] * dt; vz[i] += sz[i] * dt; const v = Math.sqrt(vx[i] ** 2 + vy[i] ** 2 + vz[i] ** 2), m = vmax[i] * 1.15; if (v > m) { const k = m / v; vx[i] *= k; vy[i] *= k; vz[i] *= k; } x[i] += vx[i] * dt; y[i] += vy[i] * dt; z[i] += vz[i] * dt;
      if (st[i] === GO && this.seat[i] >= 0) { const d = (gx[i] - x[i]) ** 2 + (flat ? 0 : (gy[i] - y[i]) ** 2) + (gz[i] - z[i]) ** 2; if (d < this.slot * this.slot) { st[i] = SIT; vx[i] = vy[i] = vz[i] = 0; } } }
  }
}
