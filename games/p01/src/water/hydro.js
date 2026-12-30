// 水の量は数値で持つ。水は増えも減りもしない：源 → 移動中 → 池。全部の合計はいつも同じ
export class Hydro {
  constructor() { this.R = {}; this.K = {}; this.t = 0; this.pending = []; }
  // 池：底面積 A、底 y0。水位 = y0 + 量/A
  res(id, { area, bottom, vol = 0, cap = Infinity }) { return this.R[id] = { id, A: area, y0: bottom, V: vol, cap, get level() { return this.y0 + this.V / this.A; } }; }
  // 流れ：from → to。q=最大流量[m3/s], delay=届くまで[s], ramp=開ききるまで[s], limit=この水位で止まる
  link(id, o) { return this.K[id] = { id, open: 0, target: 0, Q: 0, moved: 0, ramp: 1.2, delay: .5, ...o }; }
  set(id, v) { this.K[id].target = v; }
  step(dt) {
    this.t += dt;
    for (const k of Object.values(this.K)) { k.open += Math.max(-dt / k.ramp, Math.min(dt / k.ramp, k.target - k.open)); const a = this.R[k.from], b = k.to ? this.R[k.to] : null; let q = k.q * k.open * (k.head ? Math.min(1, Math.sqrt(Math.max(0, (a.level - k.head) / (k.headRef ?? .2)))) : 1);
      if (k.limit !== undefined && b) { const inFly = this.inTransit(k.to), room = (k.limit - b.y0) * b.A - b.V - inFly; q = Math.min(q, Math.max(0, room) / dt, k.q * Math.max(.0, Math.min(1, room / (k.q * 1.6)))); }
      const v = Math.min(q * dt, a.V); k.Q = v / dt; if (v > 0) { a.V -= v; k.moved += v; this.pending.push({ t: this.t + k.delay, to: k.to, v }); } }
    let i = 0; while (i < this.pending.length) { const p = this.pending[i]; if (p.t <= this.t) { this.R[p.to].V += p.v; this.pending[i] = this.pending[this.pending.length - 1]; this.pending.pop(); } else i++; }
  }
  inTransit(to) { let s = 0; for (const p of this.pending) if (p.to === to) s += p.v; return s; }
  total() { let s = 0; for (const r of Object.values(this.R)) s += r.V; for (const p of this.pending) s += p.v; return s; }
}
