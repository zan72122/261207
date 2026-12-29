// power.js — 動力。六つの受け持ち＋時計の針。各受け持ちは自分の時計 τ を持ち、噛み合う歯車は必ず同じ τ で回る（歯がずれない）
export const RATE = [4.2, 3.0, 3.4, 2.0, 3.2, 4.6];
export class Power {
  constructor(shafts, world) { this.sh = shafts; this.w = world; this.g = RATE.map(r => ({ tau: 0, v: 0, on: 0, full: r, kick: 0, back: 0, surge: 0 })); this.by = Array.from({ length: 7 }, () => []); shafts.forEach((s, i) => this.by[s[7]].push(i)); this.clock = 0; this.clockShown = -1; }
  kick(g, k) { const q = this.g[g]; if (!q) return; q.kick = Math.min(9, q.kick + k); }
  rate(g) { return this.g[g].v / this.g[g].full; }
  wake(g) { this.g[g].on = 1; this.g[g].surge = 1; }
  update(dt, clockSec) {
    this.sp = 0; for (let i = 0; i < 6; i++) { const q = this.g[i]; q.surge *= Math.exp(-dt * .55); const tgt = q.on * q.full * (1 + 1.5 * q.surge); q.v += (tgt - q.v) * (1 - Math.exp(-dt * (tgt > q.v ? .95 : .55))); if (Math.abs(q.v) < .002 && !q.on) q.v = 0; q.kick *= Math.exp(-dt * 2.6); if (q.kick < .003) q.kick = 0; q.d = (q.v + q.kick) * dt; this.sp += Math.min(1, q.v / q.full) / 6; if (q.d === 0) continue; q.tau += q.d; for (const s of this.by[i]) this.w.setAngle(s, this.sh[s][6] * q.tau); }
    const c = clockSec - 1200; if (Math.abs(c - this.clockShown) > .01) { this.clockShown = c; for (const s of this.by[6]) this.w.setAngle(s, this.sh[s][6] * c); }
  }
  // 床が回る分：広場の遊星歯車の上に居る人を運ぶ
  carry(x, z) { const D = this.disc; if (!D) return null; const r = Math.hypot(x, z); if (r > 6.45) return null; const f = (i) => ({ cx: this.sh[i][0], cz: this.sh[i][2], a: this.sh[i][6] * this.sh[i][4] * this.g[3].d }); if (r > D.ring0) return f(D.ring); for (const p of D.planet) if (Math.hypot(x - this.sh[p][0], z - this.sh[p][2]) < D.pr) return f(p); if (r < D.sr) return f(D.sun); return null; }
}
