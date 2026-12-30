// 花：足あとの座標に咲き、残り続ける（最大900）。つぼみのドミノもここで数える
import { Matrix4 } from 'three'; import { Inst, V, rot } from './shapes.js'; import * as P from './plants.js'; import { U } from './gfx.js'; import { groundH, streamD, EDGE, WATER } from './core/terrain.js';
const R = Math.random; export const MAXF = 900; const _m = new Matrix4(), _n = [];
export class Flowers {
  constructor(world) { this.w = world; const m = P.flowerMat(), gs = P.flowerGeos(); this.K = gs.map(g => { const I = new Inst(g, m, MAXF, { a: true }); world.add(I.m); return { I, f: [] }; }); this.order = []; this.cell = new Map(); this.n = 0; this.wildI = new Inst(gs[2], m, 60, { a: true }); world.add(this.wildI.m); const t = P.TINTS; this.wild = world.wild.map(([x, z], i) => { this.wildI.add(V(x, groundH(x, z), z), rot(0, i, 0), 1.75, t[i % 6][i % 3], [-9, -9, 1]); return { x, z, open: false, t: world.thing('wildbud', x, groundH(x, z) + .26, z, .19, { wild: i, reach: .65 }) }; }); }
  key(x, z) { return Math.floor(x) * 1000 + Math.floor(z); }
  add(x, z, { k = 0, delay = 0, s = 1, silent = false, g = 0 } = {}) {
    const e = Math.hypot(x, z); if (e > EDGE + 1.5) return null; if (streamD(x, z) < 1.12) return null; if (!g) { const o = this.near(x, z, .19, _n)[0]; if (o) { this.grow(o); if (!silent) this.onAdd?.(o, delay); return o; } } if (this.n >= MAXF) this.drop(this.order.shift()); const K = this.K[k], i = K.f.length; let f; this.n++; const t = P.TINTS[k][Math.floor(R() * 3)]; f = K.f[i] = { x, z, k, i, b: U.uTime.value + delay, s: (.92 + .4 * R()) * s, y: groundH(x, z), g: Math.max(1, g) }; K.I.m.count = i + 1; this.order.push(f); f.s *= 1 + .17 * (f.g - 1); K.I.set(i, V(x, f.y, z), rot((R() - .5) * .25, R() * 6.28, (R() - .5) * .25), f.s * 1.12, t, [f.b, -9, 0]); const q = this.key(x, z); (this.cell.get(q) || this.cell.set(q, []).get(q)).push(f); this.last = f; if (!silent) this.onAdd?.(f, delay); return f;
  }
  // 花は4段まで大きく育つ（日をかさねて同じ道を歩くほど、道の花が大輪になる）
  grow(f) { this.boing(f); if (f.g >= 4) return; const k = (1 + .17 * f.g) / (1 + .17 * (f.g - 1)); f.g++; f.s *= k; const m = this.K[f.k].I.m; m.getMatrixAt(f.i, _m); const e = _m.elements; for (let i = 0; i < 12; i++) e[i] *= k; m.setMatrixAt(f.i, _m); m.instanceMatrix.needsUpdate = true; }
  // いちばん古い花をしまう（最後の1本を空いた所へ詰める）
  drop(f) { const K = this.K[f.k], j = K.f.length - 1, I = K.I, c = this.cell.get(this.key(f.x, f.z)); c?.splice(c.indexOf(f), 1); if (f.i !== j) { const g = K.f[j]; I.m.getMatrixAt(j, _m); I.m.setMatrixAt(f.i, _m); for (const A of [I.tint, I.a]) { for (let q = 0; q < A.itemSize; q++) A.array[f.i * A.itemSize + q] = A.array[j * A.itemSize + q]; A.needsUpdate = true; } I.m.instanceMatrix.needsUpdate = true; K.f[f.i] = g; g.i = f.i; } K.f.pop(); I.m.count = j; this.n--; f.gone = 1; }
  near(x, z, r, out = []) { out.length = 0; for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) for (let j = Math.floor(z - r); j <= Math.floor(z + r); j++) { const c = this.cell.get(i * 1000 + j); if (c) for (const f of c) if (Math.hypot(f.x - x, f.z - z) < r) out.push(f); } return out; }
  boing(f, d = 0) { const a = this.K[f.k].I.a; a.setY(f.i, U.uTime.value + d); a.needsUpdate = true; }
  any() { if (!this.n) return null; for (let q = 0; q < 12; q++) { const K = this.K[Math.floor(R() * 6)]; if (K.f.length) return K.f[Math.floor(R() * K.f.length)]; } return this.last; }
  openWild(i, on = true) { const w = this.wild[i]; w.open = on; const a = this.wildI.a; a.setZ(i, on ? 0 : 1); a.setY(i, U.uTime.value); a.needsUpdate = true; }
  poke(i) { this.wildI.a.setY(i, U.uTime.value); this.wildI.a.needsUpdate = true; }
}
