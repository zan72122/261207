// 集まる場所と席。席はひまわりの種の並び。一つの席に一匹。空いたら次の子が使う
const GA = Math.PI * (3 - Math.sqrt(5));
// 席の効き目をくらべる時だけの口（bench/ingame.mjs、index.html?mure=one&birds=256&sheep=256）。何も付けなければ、いつもの遊び
const Q = new URLSearchParams(globalThis.location?.search || ''); const num = (k, d) => Math.min(1024, Math.max(1, Q.get(k) | 0 || d)); export const TRY = { one: Q.get('mure') === 'one', birds: num('birds', 192), sheep: num('sheep', 34) };
export function sunflower(count, gap, hole = 0) { const o = [], k0 = (hole / gap) ** 2 * 1.0; for (let i = 0; i < count; i++) { const r = gap * .62 * Math.sqrt(i + .5 + k0 * 2.6), a = i * GA; o.push([Math.cos(a) * r, Math.sin(a) * r]); } return o; }
export class Places {
  constructor() { this.x = []; this.y = []; this.z = []; this.yaw = []; this.place = []; this.own = []; this.P = []; }
  // 場所を足す。seats = [[x,y,z,向き]…]、c = 場所の中心
  add(name, c, seats) { const p = { name, c, first: this.x.length, n: seats.length, used: 0, open: true }; this.P.push(p); for (const s of seats) { this.x.push(s[0]); this.y.push(s[1]); this.z.push(s[2]); this.yaw.push(s[3] ?? 0); this.place.push(this.P.length - 1); this.own.push(-1); } return this.P.length - 1; }
  free(k) { if (k < 0 || this.own[k] < 0) return; this.own[k] = -1; this.P[this.place[k]].used--; }
  // 来た順に、近くて空いている場所へ。場所の中では「来た向き」の側の席から埋めるので、道筋が交わらない
  assign(ids, fl, names) {
    const ps = this.P.map((p, i) => i).filter(i => this.P[i].open && names.includes(this.P[i].name)), got = []; if (!ps.length) return got; const tot = ps.reduce((s, i) => s + this.P[i].n, 0), near = [...ids].map(i => { let m = 1e9; for (const p of ps) m = Math.min(m, Math.hypot(fl.x[i] - this.P[p].c[0], fl.z[i] - this.P[p].c[2])); return [m, i]; }).sort((a, b) => a[0] - b[0]);
    const share = ids.length / Math.max(tot, 1); let rank = 0;
    for (const [, i] of near) {
      let bp = -1, bs = 1e18; for (const p of ps) { const q = this.P[p]; if (q.used >= q.n) continue; const over = Math.max(0, q.used / q.n - share * .9 - .02), s = Math.hypot(fl.x[i] - q.c[0], fl.z[i] - q.c[2]) * (1 + over * 6) + q.used / q.n * 6; if (s < bs) { bs = s; bp = p; } } if (bp < 0) break; const q = this.P[bp];
      const dx = fl.x[i] - q.c[0], dz = fl.z[i] - q.c[2], l = Math.hypot(dx, dz) + 1e-6, ux = dx / l, uz = dz / l; let bk = -1, bv = 1e18; for (let k = q.first; k < q.first + q.n; k++) { if (this.own[k] >= 0) continue; const sx = this.x[k] - q.c[0], sz = this.z[k] - q.c[2], along = sx * ux + sz * uz, side = Math.abs(sx * uz - sz * ux), v = side * 1.0 - along * .35 + Math.hypot(sx, sz) * .25; if (v < bv) { bv = v; bk = k; } }
      if (bk < 0) continue; this.own[bk] = i; q.used++; got.push([i, bk, rank++]);
    } return got;
  }
}
