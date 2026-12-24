// 部品棚：名前つき部品（LOD 3段）を登録する。実体は GPU の束ね描画が引く。
import { Mesh } from './mesh.js';
import { pack } from '../core/oklch.js';
export class Kit {
  constructor() { this.list = []; this.by = new Map(); }
  has(n) { return this.by.has(n); }
  // define(名前, (mb, detail, rng?)=>void, { lods:3, tintA, tintB })。detail は 2(近) 1(中) 0(遠)
  define(name, fn, o = {}) {
    if (this.by.has(name)) return name; const lods = [], n = o.lods || 3;
    for (let k = 0; k < n; k++) { const mb = new Mesh(); fn(mb, 2 - k); if (!mb.I.length) throw new Error(`部品 ${name} の detail=${2 - k} が空`); lods.push(mb); }
    let r = 0, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const P = lods[0].P; for (let i = 0; i < P.length; i += 3) { r = Math.max(r, Math.hypot(P[i], P[i + 1], P[i + 2])); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], P[i + a]); hi[a] = Math.max(hi[a], P[i + a]); } }
    if (!Number.isFinite(r) || P.some((v) => !Number.isFinite(v))) throw new Error(`部品 ${name} に非数の頂点`);
    const p = { id: this.list.length, name, lods, radius: r, lo, hi, tintA: o.tintA || [0.82, 0.04, 80], tintB: o.tintB || [0.6, 0.1, 30], px: o.px || [70, 16] }; this.list.push(p); this.by.set(name, p); return name;
  }
  get(n) { const p = this.by.get(n); if (!p) throw new Error('未登録の部品: ' + n); return p; }
  // GPU 用に全部品を1本の頂点列・番号列へ
  bake() {
    let nv = 0, ni = 0; for (const p of this.list) for (const m of p.lods) { nv += m.P.length / 3; ni += m.I.length; }
    const vb = new ArrayBuffer(nv * 24), f = new Float32Array(vb), u = new Uint32Array(vb), ib = new Uint32Array(ni); let v = 0, i = 0; const table = [];
    const oct = (x, y, z) => { const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; let a = x / s, b = y / s; if (z < 0) { const c = (1 - Math.abs(b)) * (a >= 0 ? 1 : -1), d = (1 - Math.abs(a)) * (b >= 0 ? 1 : -1); a = c; b = d; } return (((Math.round(a * 32767) & 0xffff) | ((Math.round(b * 32767) & 0xffff) << 16)) >>> 0); };
    for (const p of this.list) { const e = { radius: p.radius, px: p.px, lods: [] }; for (const m of p.lods) { e.lods.push({ first: i, count: m.I.length }); for (let k = 0; k < m.P.length / 3; k++) { const o = (v + k) * 6; f[o] = m.P[k * 3]; f[o + 1] = m.P[k * 3 + 1]; f[o + 2] = m.P[k * 3 + 2]; u[o + 3] = oct(m.N[k * 3], m.N[k * 3 + 1], m.N[k * 3 + 2]); u[o + 4] = m.C[k]; u[o + 5] = m.X[k]; } for (const q of m.I) ib[i++] = q + v; v += m.P.length / 3; } table.push(e); }
    return { verts: u, idx: ib, table, nv, ni };
  }
}
export const tintU32 = (lch) => pack(lch);
