// power.js — 動力。六つの受け持ち＋時計の針。各受け持ちは自分の時計 τ を持ち、噛み合う歯車は必ず同じ τ で回る（歯がずれない）
export const RATE = [4.2, 3.0, 3.4, 2.0, 3.2, 4.6];
const chainAt = (c, s) => { const { L, U, R } = c, dx = U[0] - L[0], dy = U[1] - L[1], D = Math.hypot(dx, dy), ux = dx / D, uy = dy / D; let nx = -uy, ny = ux; if (ny < 0) { nx = -nx; ny = -ny; } const P = 2 * D + 2 * Math.PI * R; s = ((s % P) + P) % P; if (s < D) return [L[0] + nx * R + ux * s, L[1] + ny * R + uy * s]; s -= D; if (s < Math.PI * R) { const a = s / R; return [U[0] + (nx * Math.cos(a) + ux * Math.sin(a)) * R, U[1] + (ny * Math.cos(a) + uy * Math.sin(a)) * R]; } s -= Math.PI * R; if (s < D) return [U[0] - nx * R - ux * s, U[1] - ny * R - uy * s]; const a = (s - D) / R; return [L[0] - (nx * Math.cos(a) + ux * Math.sin(a)) * R, L[1] - (ny * Math.cos(a) + uy * Math.sin(a)) * R]; };
export class Power {
  constructor(shafts, world) { this.sh = shafts; this.w = world; this.g = RATE.map(r => ({ tau: 0, v: 0, on: 0, full: r, kick: 0, back: 0, surge: 0 })); this.by = Array.from({ length: 7 }, () => []); shafts.forEach((s, i) => this.by[s[7]].push(i)); this.clock = 0; this.clockShown = -1; }
  // リンク仕掛け：受け持ちの軸の一回転ぶんの姿（32 コマ）を滑らかにつないで再生する。chain は二つの輪に掛かった鎖の桶
  setLinks(M, buf) {
    const L = M.links; this.nk = L.nk; this.key = new Int16Array(buf); this.lk = Array.from({ length: 7 }, () => []); L.s.forEach((s, i) => this.lk[this.sh[s][7]].push({ s, d: L.d[i], o: i * L.nk * 7, k: L.sc[i] / 32767 }));
    this.ch = Array.from({ length: 7 }, () => []); for (const c of M.chain || []) for (const [s, s0] of c.b) this.ch[this.sh[s][7]].push({ s, s0, c }); this.q = new Float32Array(7);
  }
  links(g) {
    const t = this.g[g].tau, K = this.key, n = this.nk, q = this.q; if (!K) return;
    for (const l of this.lk[g]) {
      let f = this.sh[l.d][6] * t / (2 * Math.PI); f = (f - Math.floor(f)) * n; const i1 = Math.min(n - 1, f | 0), u = f - i1, i0 = (i1 + n - 1) % n, i2 = (i1 + 1) % n, i3 = (i1 + 2) % n, a = l.o + i0 * 7, b = l.o + i1 * 7, c = l.o + i2 * 7, d = l.o + i3 * 7;
      const w0 = u * (-.5 + u * (1 - .5 * u)), w1 = 1 + u * u * (-2.5 + 1.5 * u), w2 = u * (.5 + u * (2 - 1.5 * u)), w3 = u * u * (-.5 + .5 * u); const sg = p => K[p] * K[b] + K[p + 1] * K[b + 1] + K[p + 2] * K[b + 2] + K[p + 3] * K[b + 3] < 0 ? -1 : 1, sa = sg(a), sc = sg(c), sd = sg(d);
      for (let j = 0; j < 4; j++) q[j] = (K[a + j] * sa * w0 + K[b + j] * w1 + K[c + j] * sc * w2 + K[d + j] * sd * w3) / 32767; for (let j = 4; j < 7; j++) q[j] = (K[a + j] * w0 + K[b + j] * w1 + K[c + j] * w2 + K[d + j] * w3) * l.k; this.w.setPose(l.s, q[0], q[1], q[2], q[3], q[4], q[5], q[6]);
    }
    for (const { s, s0, c } of this.ch[g]) { const a = chainAt(c, s0), b = chainAt(c, s0 + c.v * t); this.w.setPose(s, 0, 0, 0, 1, b[0] - a[0], b[1] - a[1], 0); }
  }
  kick(g, k) { const q = this.g[g]; if (!q) return; q.kick = Math.min(9, q.kick + k); }
  rate(g) { return this.g[g].v / this.g[g].full; }
  wake(g) { this.g[g].on = 1; this.g[g].surge = 1; }
  update(dt, clockSec) {
    this.sp = 0; for (let i = 0; i < 6; i++) { const q = this.g[i]; q.surge *= Math.exp(-dt * .55); const tgt = q.on * q.full * (1 + 1.5 * q.surge); q.v += (tgt - q.v) * (1 - Math.exp(-dt * (tgt > q.v ? .95 : .55))); if (Math.abs(q.v) < .002 && !q.on) q.v = 0; q.kick *= Math.exp(-dt * 2.6); if (q.kick < .003) q.kick = 0; q.d = (q.v + q.kick) * dt; this.sp += Math.min(1, q.v / q.full) / 6; if (q.d === 0) continue; q.tau += q.d; for (const s of this.by[i]) if (this.sh[s][6]) this.w.setAngle(s, this.sh[s][6] * q.tau); this.links(i); }
    const c = clockSec - 1200; if (Math.abs(c - this.clockShown) > .01) { this.clockShown = c; for (const s of this.by[6]) this.w.setAngle(s, this.sh[s][6] * c); }
  }
  // 床が回る分：広場の遊星歯車の上に居る人を運ぶ
  carry(x, z) { const D = this.disc; if (!D) return null; const r = Math.hypot(x, z); if (r > 6.45) return null; const f = (i) => ({ cx: this.sh[i][0], cz: this.sh[i][2], a: this.sh[i][6] * this.sh[i][4] * this.g[3].d }); if (r > D.ring0) return f(D.ring); for (const p of D.planet) if (Math.hypot(x - this.sh[p][0], z - this.sh[p][2]) < D.pr) return f(p); if (r < D.sr) return f(D.sun); return null; }
}
