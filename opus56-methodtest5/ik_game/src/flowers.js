// 花：足あとの座標に咲き、残り続ける（最大900）。つぼみのドミノもここで数える
import { Inst, V, rot } from './shapes.js'; import * as P from './plants.js'; import { U } from './gfx.js'; import { groundH, streamD, EDGE, WATER } from './core/terrain.js';
const R = Math.random;
export class Flowers {
  constructor(world) { this.w = world; const m = P.flowerMat(), gs = P.flowerGeos(); this.K = gs.map(g => { const I = new Inst(g, m, 300, { a: true }); world.add(I.m); return { I, f: [], next: 0 }; }); this.list = []; this.cell = new Map(); this.n = 0; this.wildI = new Inst(gs[2], m, 60, { a: true }); world.add(this.wildI.m); const t = P.TINTS; this.wild = world.wild.map(([x, z], i) => { this.wildI.add(V(x, groundH(x, z), z), rot(0, i, 0), 1.75, t[i % 6][i % 3], [-9, -9, 1]); return { x, z, open: false, t: world.thing('wildbud', x, groundH(x, z) + .26, z, .19, { wild: i, reach: .65 }) }; }); }
  key(x, z) { return Math.floor(x) * 1000 + Math.floor(z); }
  add(x, z, { k = 0, delay = 0, s = 1, silent = false } = {}) {
    const e = Math.hypot(x, z); if (e > EDGE + 1.5) return null; if (streamD(x, z) < 1.12) return null; const K = this.K[k], i = K.next; K.next = (K.next + 1) % K.I.cap; let f = K.f[i]; if (f) { const c = this.cell.get(this.key(f.x, f.z)); c?.splice(c.indexOf(f), 1); } else this.n++; const t = P.TINTS[k][Math.floor(R() * 3)]; f = K.f[i] = { x, z, k, i, b: U.uTime.value + delay, s: (.92 + .4 * R()) * s, y: groundH(x, z) }; if (K.I.m.count <= i) K.I.m.count = i + 1; K.I.set(i, V(x, f.y, z), rot((R() - .5) * .25, R() * 6.28, (R() - .5) * .25), f.s * 1.12, t, [f.b, -9, 0]); const q = this.key(x, z); (this.cell.get(q) || this.cell.set(q, []).get(q)).push(f); this.last = f; if (!silent) this.onAdd?.(f, delay); return f;
  }
  near(x, z, r, out = []) { out.length = 0; for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) for (let j = Math.floor(z - r); j <= Math.floor(z + r); j++) { const c = this.cell.get(i * 1000 + j); if (c) for (const f of c) if (Math.hypot(f.x - x, f.z - z) < r) out.push(f); } return out; }
  boing(f, d = 0) { const a = this.K[f.k].I.a; a.setY(f.i, U.uTime.value + d); a.needsUpdate = true; }
  any() { if (!this.n) return null; for (let q = 0; q < 12; q++) { const K = this.K[Math.floor(R() * 6)]; if (K.f.length) return K.f[Math.floor(R() * K.f.length)]; } return this.last; }
  openWild(i, on = true) { const w = this.wild[i]; w.open = on; const a = this.wildI.a; a.setZ(i, on ? 0 : 1); a.setY(i, U.uTime.value); a.needsUpdate = true; }
  poke(i) { this.wildI.a.setY(i, U.uTime.value); this.wildI.a.needsUpdate = true; }
}
