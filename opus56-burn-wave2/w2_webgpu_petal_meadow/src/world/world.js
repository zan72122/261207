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
    return this;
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
    this.sem.push({ id: o.id, type: o.type, zone, label: o.label || undefined, position: r3(o.position), bounds: r3(o.bounds), yaw: Math.round((o.yaw || 0) * 1000) / 1000, movable: o.movable || null, interact: o.interact ? { ...o.interact, point: r3(o.interact.point) } : null, collision: { ...col, center: r3(col.center), size: r3(col.size) } });
    return o.id;
  }
}
// 局所座標での組み立て用：建物などを「原点＝足元中心、+z＝正面」で書き、まとめて世界へ置く
export class Group {
  constructor(w, zone, { pos, yaw = 0, scale = 1, sid = null }) { this.w = w; this.zone = zone; this.pos = pos; this.yaw = yaw; this.q = Q.yaw(yaw); this.s = scale; this.sid = sid; }
  toWorld(p) { return V.add(this.pos, Q.rot(this.q, V.mul(p, this.s))); }
  place(name, o) { const s = o.scale == null ? [1, 1, 1] : Array.isArray(o.scale) ? o.scale : [o.scale, o.scale, o.scale]; this.w.place(this.zone, name, { sid: this.sid, ...o, pos: this.toWorld(o.pos), quat: Q.mul(this.q, o.quat || Q.yaw(o.yaw || 0)), yaw: undefined, scale: s.map((v) => v * this.s) }); }
  struct(o) { const c = o.collision; return this.w.struct(this.zone, { ...o, position: this.toWorld(o.position), yaw: (o.yaw || 0) + this.yaw, bounds: o.bounds.map((v) => v * this.s), interact: o.interact ? { ...o.interact, point: this.toWorld(o.interact.point) } : null, collision: c ? { ...c, center: this.toWorld(c.center), size: c.size.map((v) => v * this.s), yaw: (c.yaw || 0) + this.yaw } : undefined }); }
  sub({ pos, yaw = 0, scale = 1, sid = this.sid }) { return new Group(this.w, this.zone, { pos: this.toWorld(pos), yaw: this.yaw + yaw, scale: this.s * scale, sid }); }
}
