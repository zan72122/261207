// 世界の統括：区画担当（zones）の layout → 地形 → build の順に呼び、配置・構造物・意味マップを集める。
import { RNG, V, Q, M4, clamp, spline } from '../core/math.js';
import { buildTerrain, bakeFields, riverY, riverZ, riverHalf } from './terrain.js';
import { Kit } from './kit.js';
import { ZONES } from './zones/index.js';
import { defineShared } from './shared.js';
export class World {
  constructor(seed = 1, only = null) { this.seed = seed; this.roads = []; this.parcels = []; this.clears = []; this.flats = []; this.structures = []; this.sem = []; this.instances = []; this.kit = new Kit(); defineShared(this.kit); this.zoneStats = {}; this.only = only; this._ids = new Set(); }
  zones() { return ZONES.filter((z) => !this.only || z.id === 'shared' || this.only.includes(z.id)); }
  ctx(z) {
    const w = this, rng = RNG(`${z.id}/${this.seed}`);
    const c = { world: w, zone: z.id, rng, kit: w.kit, V, Q,
      // layout 段階で使う
      road: (pts, width = 3, kind = 'dirt', perSeg = 8) => { const P = pts.length > 2 ? spline(pts, perSeg) : pts; const r = { pts: P, width, kind, zone: z.id }; w.roads.push(r); return r; },
      parcel: (poly, o = {}) => { if (w.parcels.length >= 250) throw new Error('畑は全体で250区画まで'); const p = { poly, angle: 0, width: 1.6, species: [5], gap: 0.25, ...o, zone: z.id }; w.parcels.push(p); return p; },
      clear: (x, z2, wd, d, yaw = 0) => { w.clears.push({ x, z: z2, w: wd, d, yaw }); }, clearRound: (x, z2, r) => { w.clears.push({ x, z: z2, w: r * 2, d: r * 2, round: true }); },
      flat: (x, z2, r, r2, o = {}) => { const e = { x, z: z2, r, r2, y: null, dy: 0, ...o }; w.flats.push(e); return e; },
      // build 段階で使う
      h: (x, z2) => w.T.heightAt(x, z2), n: (x, z2) => w.T.normalAt(x, z2, 1), slope: (x, z2) => w.T.slopeAt(x, z2), field: (x, z2) => w.F.at(x, z2), riverY, riverZ, riverHalf,
      place: (name, o) => w.place(z.id, name, o), struct: (o) => w.struct(z.id, o), group: (o) => new Group(w, z.id, o) };
    return c;
  }
  prepare() { this._z = this.zones().map((z) => ({ z, c: this.ctx(z) })); for (const { z, c } of this._z) if (z.layout) z.layout(c); this.T = buildTerrain(this); this.F = bakeFields(this, this.T); }
  terrainOnly() { this.prepare(); }
  build() {
    const t0 = Date.now(); this.prepare(); this.tTerrain = Date.now() - t0;
    for (const { z, c } of this._z) { const n0 = this.instances.length, s0 = this.structures.length, t = Date.now(); if (z.build) z.build(c); this.zoneStats[z.id] = { instances: this.instances.length - n0, structures: this.structures.length - s0, ms: Date.now() - t }; }
    this.F = bakeFields(this, this.T); // build 中に増えた空き地・道・畑を反映
    this.treesOut = this.treesInHouses().filter((q) => !q.i.sid); if (this.treesOut.length) { const X = new Set(this.treesOut.map((q) => q.i)); this.instances = this.instances.filter((i) => !X.has(i)); } // まいた木が建物の中へ入ったら外す
    this.unifySem();
    return this;
  }
  // 建物の当たり判定の内側に立つ木を探す（建物の中から屋根を突き抜ける木を防ぐ）
  treesInHouses() {
    const L = this.kit.list, T = /tree|_round|poplar|_elm|_oak|willow|apple|cherry|_pear/, X = /swing|stair|bench|ladder|petal/, o = [], C = new Map(), key = (x, z) => Math.floor(x / 64) + ',' + Math.floor(z / 64);
    for (const e of this.sem) if (['building', 'house', 'shop', 'tower'].includes(e.type)) for (const b of e.collision.parts || [e.collision]) { const r = Math.hypot(b.size[0], b.size[2]) / 2 + 1; for (let x = Math.floor((b.center[0] - r) / 64); x <= Math.floor((b.center[0] + r) / 64); x++) for (let z = Math.floor((b.center[2] - r) / 64); z <= Math.floor((b.center[2] + r) / 64); z++) { const k = x + ',' + z; (C.get(k) || C.set(k, []).get(k)).push([e, b]); } }
    for (const i of this.instances) { const p = L[i.prefab]; if (!T.test(p.name) || X.test(p.name)) continue; const hh = (p.hi[1] - p.lo[1]) * i.scale[1]; if (hh < 2) continue;
      for (const [e, b] of C.get(key(i.pos[0], i.pos[2])) || []) { const c = Math.cos(b.yaw || 0), s = Math.sin(b.yaw || 0), dx = i.pos[0] - b.center[0], dz = i.pos[2] - b.center[2], lx = c * dx - s * dz, lz = s * dx + c * dz; if ((b.shape === 'cylinder' ? Math.hypot(dx, dz) < b.size[0] / 2 + 0.3 : Math.abs(lx) < b.size[0] / 2 + 0.3 && Math.abs(lz) < b.size[2] / 2 + 0.3) && i.pos[1] < b.center[1] + b.size[1] / 2 && i.pos[1] + hh > b.center[1] - b.size[1] / 2) { o.push({ i, name: p.name, id: e.id }); break; } } }
    return o;
  }
  // 意味マップの書き方を統一する：基準点と軸はすべて世界座標、灯の反応点は光る部品の中心、地面の下の反応点は持ち上げる
  unifySem() {
    const by = new Map(), r3 = (a) => a.map((v) => Math.round(v * 100) / 100), L = this.kit.list; for (const i of this.instances) if (i.sid) (by.get(i.sid) || by.set(i.sid, []).get(i.sid)).push(i);
    const glow = (p) => { if (p.glow !== undefined) return p.glow; const m = p.lods[0], s = [0, 0, 0]; let n = 0; for (let k = 0; k < m.X.length; k++) if (((m.X[k] >>> 18) & 255) > 0) { for (let q = 0; q < 3; q++) s[q] += m.P[k * 3 + q]; n++; } return (p.glow = n ? s.map((v) => v / n) : null); };
    for (const e of this.sem) {
      const q = Q.yaw(e.yaw || 0), [w, h, d] = e.bounds, at = (x, y, z) => r3(V.add(e.position, Q.rot(q, [x, y, z]))), m = e.movable;
      if (m) { const M = { ...m }; if (typeof m.pivot === 'string') { const k = m.pivot; if (k === 'side') { M.pivot = at(-w / 2, 0, 0); if (m.kind === 'shutter') M.pivots = [M.pivot, at(w / 2, 0, 0)]; if (m.kind === 'slide') M.pivot = at(0, 0, 0); } else M.pivot = k === 'back' ? at(0, h / 2, -d / 2) : k === 'top' ? at(0, h / 2, 0) : at(0, 0, 0); }
        if (m.axis && m.axis.filter((v) => Math.abs(v) > 1e-6).length === 1 && Math.abs(m.axis[1]) < 1e-6 && m.space !== 'world') M.axis = Q.rot(q, m.axis).map((v) => Math.round(v * 1000) / 1000); M.space = 'world'; e.movable = M; }
      if (e.interact) { if (e.type === 'lamp') { let b = null; for (const i of by.get(e.id) || []) { const g = glow(L[i.prefab]); if (g) { const p = V.add(i.pos, Q.rot(i.quat, g.map((v, k) => v * i.scale[k]))); if (!b || p[1] > b[1]) b = p; } } if (b) e.interact.point = r3(b); }
        const p = e.interact.point, g = this.T.heightAt(p[0], p[2]); if (p[1] < g) p[1] = Math.round((g + 0.5) * 100) / 100; }
    }
  }
  // 1個の部品を置く。pos 必須。yaw か quat、scale は数か [x,y,z]。tintA/tintB は [L,C,H]
  place(zone, name, o) {
    const p = this.kit.get(name), s = o.scale == null ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale], q = o.quat || Q.yaw(o.yaw || 0);
    if (!o.pos || o.pos.some((v) => !Number.isFinite(v)) || s.some((v) => !Number.isFinite(v))) throw new Error(`place ${name}: 座標が不正 ${JSON.stringify(o.pos)}`);
    this.instances.push({ zone, prefab: p.id, pos: o.pos, quat: q, scale: s, tintA: o.tintA || p.tintA, tintB: o.tintB || p.tintB, seed: o.seed != null ? o.seed : (this.instances.length * 2654435761) >>> 0, anim: o.anim || 0, sid: o.sid || null, noShadow: !!o.noShadow });
  }
  // 名前を持つ構造物。semantics.json に1件ずつ載る
  struct(zone, o) {
    if (!o.id || this._ids.has(o.id)) throw new Error('構造物IDが空か重複: ' + o.id); this._ids.add(o.id);
    this.structures.push(o.id); const r3 = (a) => a.map((v) => Math.round(v * 100) / 100);
    const col = o.collision || { shape: 'box', center: o.position, size: o.bounds, yaw: o.yaw || 0 };
    this.sem.push({ id: o.id, type: o.type, zone, label: o.label || undefined, position: r3(o.position), bounds: r3(o.bounds), yaw: Math.round((o.yaw || 0) * 1000) / 1000, movable: o.movable || null, interact: o.interact ? { ...o.interact, point: r3(o.interact.point) } : null, collision: { ...col, yaw: Math.round((col.yaw || 0) * 1000) / 1000, center: r3(col.center), size: r3(col.size), ...(col.parts ? { parts: col.parts.map((p) => ({ ...p, center: r3(p.center), size: r3(p.size), yaw: Math.round((p.yaw || 0) * 1000) / 1000 })) } : {}) } });
    return o.id;
  }
}
// 局所座標での組み立て用：建物などを「原点＝足元中心、+z＝正面」で書き、まとめて世界へ置く
export class Group {
  constructor(w, zone, { pos, yaw = 0, scale = 1, sid = null }) { this.w = w; this.zone = zone; this.pos = pos; this.yaw = yaw; this.q = Q.yaw(yaw); this.s = scale; this.sid = sid; }
  toWorld(p) { return V.add(this.pos, Q.rot(this.q, V.mul(p, this.s))); }
  place(name, o) { const s = o.scale == null ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale]; this.w.place(this.zone, name, { sid: this.sid, ...o, pos: this.toWorld(o.pos), quat: Q.mul(this.q, o.quat || Q.yaw(o.yaw || 0)), yaw: undefined, scale: s.map((v) => v * this.s) }); }
  struct(o) { const c = o.collision; return this.w.struct(this.zone, { ...o, position: this.toWorld(o.position), yaw: (o.yaw || 0) + this.yaw, bounds: o.bounds.map((v) => v * this.s), interact: o.interact ? { ...o.interact, point: this.toWorld(o.interact.point) } : null, collision: c ? { ...c, center: this.toWorld(c.center), size: c.size.map((v) => v * this.s), yaw: (c.yaw || 0) + this.yaw, ...(c.parts ? { parts: c.parts.map((p) => ({ ...p, center: this.toWorld(p.center), size: p.size.map((v) => v * this.s), yaw: (p.yaw || 0) + this.yaw })) } : {}) } : undefined }); }
  sub({ pos, yaw = 0, scale = 1, sid = this.sid }) { return new Group(this.w, this.zone, { pos: this.toWorld(pos), yaw: this.yaw + yaw, scale: this.s * scale, sid }); }
}
