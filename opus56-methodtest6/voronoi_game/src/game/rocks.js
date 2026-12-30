// 岩の一生：眠っている → ひびから光がもれる → ひらく → かけらが転がる → 道へ飛ぶ／じゃりになって残る
import * as THREE from 'three';
import { rng, clamp, smooth } from '../core/rng.js';
import { octTable } from '../core/rockshape.js';
import { rockOf } from '../core/fracturer.js';
import { depth } from '../core/voronoi.js';
import { rockMaterial, rockDepth, setOct, druseMaterial, LAYERS } from '../gfx/minerals.js';
import { buildDruse } from '../gfx/druse.js';
import { xfData, allocRows, releaseRows } from '../gfx/shared.js';
import { PALS } from '../gfx/textures.js';
import { oklch } from '../gfx/color.js';

//            半径   網目  破片  たたく回数 宝石 道へ行く数 空洞
export const SIZE = {
  S: { r: 0.34, level: 3, n: 12, hp: 1, gems: 1, tiles: 3, cavity: 0.34, peel: 0 },
  M: { r: 0.6, level: 4, n: 26, hp: 2, gems: 1, tiles: 5, cavity: 0.42, peel: 4 },
  L: { r: 0.95, level: 4, n: 44, hp: 3, gems: 2, tiles: 8, cavity: 0.46, peel: 7 },
  G: { r: 2.0, level: 5, n: 110, hp: 7, gems: 5, tiles: 10, cavity: 0.62, peel: 11 },
  B: { r: 0.2, level: 3, n: 9, hp: 1, gems: 1, tiles: 1, cavity: 0, peel: 0 }, // ころがり玉
};
const REST_MAX = 150; // 地面に残しておくかけらの上限（超えたら古い岩のかけらから光になって消える）
const freeLayers = Array.from({ length: LAYERS }, (_, i) => LAYERS - 1 - i);
let nextId = 1;

export class Rock {
  constructor(field, o) {
    this.f = field; this.id = `rock_${String(nextId++).padStart(3, '0')}`;
    const S = SIZE[o.size]; Object.assign(this, { size: o.size, S, egg: !!o.egg, pal: o.pal, x: o.x, z: o.z, hp: S.hp, state: 'intact', seed: o.seed, chain: 0, spot: o.spot ?? -1 });
    const r = rng(o.seed), q = o.size === 'B';
    this.shape = rockOf(o.seed, { radius: S.r, level: S.level, scale: q ? [1, 0.96, 1] : [r.range(0.92, 1.12), r.range(0.8, 1.02), r.range(0.92, 1.1)], planes: q ? 22 : 13 + r.int(5), rough: q ? 0.03 : 0.07, round: q ? 0.75 : 0 });
    const g = field.ground.h(o.x, o.z);
    this.y = o.y ?? g + S.r * (o.size === 'G' ? 0.62 : 0.66); this.gy = g;
    this.layer = freeLayers.pop() ?? 0; setOct(this.layer, octTable(this.shape));
    this.mat = rockMaterial(field.look); const u = this.u = this.mat.uniforms;
    u.uLayer.value = this.layer; u.uPal.value = this.pal; u.uRad.value = S.r; u.uSc.value.set(...this.shape.sc); u.uOff.value.set((o.seed * 0.137) % 1, (o.seed * 0.291) % 1, (o.seed * 0.53) % 1);
    const P = PALS[this.pal]; this.glow = oklch(0.84, P.C * 0.95, P.H); u.uGlow.value.set(...this.glow); this.core = oklch(P.L, P.C, P.H);
    this.geo = new THREE.BufferGeometry(); const nv = this.shape.pos.length / 3;
    this.geo.setAttribute('position', new THREE.BufferAttribute(this.shape.pos, 3)); this.geo.setAttribute('normal', new THREE.BufferAttribute(this.shape.nrm, 3));
    this.geo.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(nv).fill(9), 1)); this.geo.setAttribute('aId', new THREE.BufferAttribute(new Uint8Array(nv * 4), 4)); this.geo.setIndex(new THREE.BufferAttribute(this.shape.idx, 1));
    this.mesh = new THREE.Mesh(this.geo, this.mat); this.mesh.frustumCulled = false; this.mesh.userData.sem = 'rock'; this.mesh.userData.kind = o.size === 'B' ? 'rolling_geode' : o.size === 'G' ? 'great_geode' : 'rock'; this.mesh.userData.whole = true; field.group.add(this.mesh);
    this.depth = rockDepth(u); field.ctx.pipe.cast(this.mesh, this.depth);
    this.rows = 1; this.base = allocRows(1); u.uBase.value = this.base;
    this.born = o.grow ? 0 : 1; this.crackT = 0; this.reach = 0; this.frags = null; this.res = null; this.pending = null; this.body = null; this.openT = 0;
    if (o.size === 'B') { this.body = field.world.add({ x: this.x, y: this.y, z: this.z, r: S.r, rc: S.r, m: 40, sphere: true, roll: 0.0035, e: 0.3, mu: 0.8, drag: 0.1, ref: this }); this.body.isBall = true; }
    else { this.stat = { x: this.x, y: this.y, z: this.z, r: S.r * 0.93, ref: this }; field.world.statics.push(this.stat); }
    if (o.size !== 'S' && !q) field.fracturer.warm?.(this.shape, this.opts([0, S.r, 0])); // 裏方に形を覚えさせ、計算を温める
    this.writeWhole();
  }
  writeWhole() {
    const o = this.base * 16, b = this.body, k = smooth(0, 1, this.born), y = this.y - (1 - k) * this.S.r * 1.3;
    if (b) { this.x = b.x; this.y = b.y; this.z = b.z; this.gy = this.f.ground.h(b.x, b.z); }
    xfData.set(b ? [b.x, b.y, b.z, 1, b.qx, b.qy, b.qz, b.qw] : [this.x, y, this.z, 0.75 + 0.25 * k, 0, 0, 0, 1], o);
    xfData.set([0, 0, 0, 0, Math.max(0, this.y - this.gy - this.S.r * 0.9), this.S.r * 0.95, k, this.gy], o + 8);
  }
  // 世界の点 → 岩の中の座標
  toLocal(p) {
    const b = this.body; let x = p[0] - this.x, y = p[1] - this.y, z = p[2] - this.z;
    if (!b) return [x, y, z];
    const R = b.R; return [R[0] * x + R[3] * y + R[6] * z, R[1] * x + R[4] * y + R[7] * z, R[2] * x + R[5] * y + R[8] * z];
  }
  opts(local) { const s = this.S; return { n: s.n, seed: this.seed + this.f.salt, impact: local, focus: this.size === 'S' || this.size === 'B' ? 0.3 : 0.5, cavity: s.cavity }; }
  // 割れ目の計算。さわった瞬間に始め、つちが当たる時（0.13秒後）には終わっている
  prepare(world) {
    if (this.res || this.pending || this.state === 'open') return;
    const l = this.toLocal(world), d = depth(this.shape, l[0], l[1], l[2]) || 1; this.impact = l.map((v) => v / d);
    if (this.size !== 'S' && this.size !== 'B') { const t = performance.now(); this.f.stats.fractureN = this.S.n; this.pending = this.f.fracturer.later(this.shape, this.opts(this.impact), { urgent: true }).then((r) => { this.res = r; this.pending = null; this.f.stats.fractureMs = performance.now() - t; }); return; } // 中・大は裏方で割り、つちの振り（0.13秒）の間に受け取る
    const t = performance.now(); this.res = this.f.fracturer.now(this.shape, this.opts(this.impact)); this.f.stats.fractureMs = performance.now() - t; this.f.stats.fractureN = this.S.n;
  }
  // ひび割れた形に取りかえる（見た目は1画素も変わらない）
  swap() {
    if (this.frags) return true;
    if (!this.res) return false;
    const r = this.res, rows = allocRows(r.n); if (rows < 0) return false;
    this.f.ctx.pipe.uncast(this.mesh); this.geo.dispose();
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(r.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(r.normal, 4, true)); g.setAttribute('aEdge', new THREE.BufferAttribute(r.edge, 1)); g.setAttribute('aId', new THREE.BufferAttribute(r.id, 4)); g.setIndex(new THREE.BufferAttribute(r.index, 1));
    this.mesh.geometry = g; this.mesh.userData.whole = false; this.f.ctx.pipe.cast(this.mesh, this.depth);
    releaseRows(this.base, this.rows); this.base = rows; this.rows = r.n; this.u.uBase.value = rows;
    const Q = this.body ? [this.body.qx, this.body.qy, this.body.qz, this.body.qw] : [0, 0, 0, 1], R = this.body?.R;
    this.frags = r.frags.map((q, i) => {
      if (!q) return null;
      const c = q.com, w = R ? [R[0] * c[0] + R[1] * c[1] + R[2] * c[2], R[3] * c[0] + R[4] * c[1] + R[5] * c[2], R[6] * c[0] + R[7] * c[1] + R[8] * c[2]] : c;
      return { i, q, x: this.x + w[0], y: this.y + w[1], z: this.z + w[2], Q: Q.slice(), scale: 1, glow: 0, body: null, state: 'held', t: 0 };
    });
    this.held = this.frags.filter(Boolean).length; this.frags.forEach((a) => a && this.writeFrag(a));
    if (this.S.cavity) { const d = buildDruse(r, this.shape, { pal: this.pal, seed: this.seed, max: this.size === 'G' ? 420 : 150 }); if (d && d.count) { this.druse = new THREE.Mesh(d.geometry, druseMaterial(this.u)); this.druse.frustumCulled = false; this.druse.visible = false; this.druse.userData.sem = 'druse'; this.f.group.add(this.druse); } }
    this.u.uHit.value.set(...this.impact, 0);
    return true;
  }
  writeFrag(a) {
    const o = (this.base + a.i) * 16, b = a.body, c = a.q.com, d = xfData;
    if (b) { a.x = b.x; a.y = b.y; a.z = b.z; a.Q[0] = b.qx; a.Q[1] = b.qy; a.Q[2] = b.qz; a.Q[3] = b.qw; }
    const gy = this.f.ground.h(a.x, a.z), held = a.state === 'held';
    d[o] = a.x; d[o + 1] = a.y; d[o + 2] = a.z; d[o + 3] = a.scale; d[o + 4] = a.Q[0]; d[o + 5] = a.Q[1]; d[o + 6] = a.Q[2]; d[o + 7] = a.Q[3];
    d[o + 8] = c[0]; d[o + 9] = c[1]; d[o + 10] = c[2]; d[o + 11] = held ? 0 : Math.max(0.0011, a.glow);
    d[o + 12] = Math.max(0, a.y - gy - a.q.r * 0.8); d[o + 13] = a.q.rmax * (held ? 1.2 : 0.9) * a.scale; d[o + 14] = held ? (c[1] < 0 ? 0.6 : 0) : 0.95; // 地面の影の濃さ。割れて動いた破片だけ 0.95 d[o + 15] = gy;
  }
  release(a, cam, kick, up) {
    const r = this.f.rand, dx = a.x - this.x, dy = a.y - this.y, dz = a.z - this.z, l = Math.hypot(dx, dy, dz) || 1, k = kick * r.range(0.7, 1.25);
    let vx = (dx / l) * k, vz = (dz / l) * k; const vy = Math.max(0, dy / l) * k * 0.7 + up * r.range(0.75, 1.2);
    // 画面へ向かって飛んでこないように、こちら向きの速さだけ弱める
    const cx = cam.x - this.x, cz = cam.z - this.z, cl = Math.hypot(cx, cz) || 1, toward = (vx * cx + vz * cz) / cl;
    if (toward > 0.25) { vx -= (cx / cl) * (toward - 0.25) * 0.8; vz -= (cz / cl) * (toward - 0.25) * 0.8; }
    const spin = 2.2 / Math.max(0.35, a.q.r * 7), q = a.q;
    a.body = this.f.world.add({ x: a.x, y: a.y, z: a.z, qx: a.Q[0], qy: a.Q[1], qz: a.Q[2], qw: a.Q[3], vx, vy, vz, wx: r.gauss() * spin + (dz / l) * k * 1.6, wy: r.gauss() * spin * 0.6, wz: r.gauss() * spin - (dx / l) * k * 1.6, m: Math.max(0.02, q.vol * 1000), hull: q.hull, rmax: q.rmax, r: q.r, I: q.I, ref: this, frag: a });
    a.state = 'free'; a.glow = 0.9; a.t = 0; this.held--;
    if (this.druse) this.druse.visible = true;
  }
  // つちが当たった／玉がぶつかった
  strike(cam, { full = false } = {}) {
    if (this.state === 'open') return null;
    if (!this.swap()) return 'wait';
    this.hp = full ? 0 : this.hp - 1;
    if (this.hp > 0) {
      this.state = 'cracked'; this.crackT = 0; this.reachTo = this.S.r * (0.9 + 1.5 * (1 - this.hp / this.S.hp));
      const im = this.lastLocal || this.impact, c = this.frags.filter((a) => a && a.state === 'held' && a.y > this.gy + 0.04).sort((p, q) => dist(p.q.com, im) - dist(q.q.com, im)).slice(0, this.S.peel);
      c.forEach((a) => this.release(a, cam, 0.9 * Math.sqrt(this.S.r / 0.6), 1.25));
      return 'crack';
    }
    this.state = 'open'; this.openT = 0;
    if (this.stat) { const s = this.f.world.statics, i = s.indexOf(this.stat); if (i >= 0) s.splice(i, 1); }
    const k = 1.15 * Math.sqrt(this.S.r / 0.6);
    this.frags.forEach((a) => a && a.state === 'held' && this.release(a, cam, k, 1.55 * Math.sqrt(this.S.r / 0.6)));
    this.u.uCrack.value.set(0, 0);
    if (this.body) { this.f.world.remove(this.body); this.body = null; }
    this.f.world.wake(this.x, this.y, this.z, this.S.r + 1);
    return 'open';
  }
  update(dt) {
    if (this.born < 1) this.born = Math.min(1, this.born + dt / 1.3);
    if (!this.frags) { if (this.body || this.born < 1 || !this.wrote) { this.writeWhole(); this.wrote = this.born >= 1; } return; }
    if (this.state === 'cracked') {
      this.crackT += dt; const t = this.crackT;
      this.reach += (this.reachTo - this.reach) * (1 - Math.exp(-dt * 7)); this.u.uHit.value.w = this.reach;
      this.u.uCrack.value.set(this.S.r * 0.02 * (0.8 + 0.2 * Math.sin(t * 2.2)), 0.8 + 0.7 * Math.exp(-t * 3) + 0.12 * Math.sin(t * 2.2));
    } else this.openT += dt;
    for (const a of this.frags) {
      if (!a || a.state === 'held' || a.state === 'gone') continue;
      a.t += dt; a.glow = Math.max(0, a.glow - dt * 1.7);
      if (a.state === 'fade') { a.scale = Math.max(0, a.scale - dt * 1.8); if (a.scale <= 0) { this.drop(a); a.state = 'gone'; } }
      else if (a.state === 'fly' && a.fly(dt)) { a.state = 'gone'; a.scale = 0; }
      this.writeFrag(a);
      if (a.state === 'gone') { const o = (this.base + a.i) * 16; xfData[o + 3] = 0; xfData[o + 14] = 0; }
    }
  }
  drop(a) { if (a.body) { this.f.world.remove(a.body); a.body = null; } }
  get alive() { return !this.frags || this.frags.some((a) => a && a.state !== 'gone'); }
  dispose() {
    this.frags?.forEach((a) => a && this.drop(a)); if (this.body) this.f.world.remove(this.body);
    const s = this.f.world.statics, i = this.stat ? s.indexOf(this.stat) : -1; if (i >= 0) s.splice(i, 1);
    this.f.ctx.pipe.uncast(this.mesh); this.f.group.remove(this.mesh); this.geo.dispose(); this.mat.dispose(); this.depth.dispose();
    if (this.druse) { this.f.group.remove(this.druse); this.druse.geometry.dispose(); this.druse.material.dispose(); }
    releaseRows(this.base, this.rows); freeLayers.push(this.layer);
  }
}
const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;

export class RockField {
  constructor(ctx, { look, ground, seed, fracturer }) {
    Object.assign(this, { ctx, look, ground, fracturer, world: ctx.world, rand: rng(seed + 5), salt: seed * 101, rocks: [], stats: { fractureMs: 0, fractureN: 0 } });
    this.group = new THREE.Group();
  }
  add(o) { const r = new Rock(this, o); this.rocks.push(r); return r; }
  // 指の下の岩。少しずれても拾う（指の太さぶん）
  pick(ray, cam, px) {
    let best = null, bd = 1e9; const o = ray.origin, d = ray.direction;
    for (const r of this.rocks) {
      if (r.state === 'open' || r.born < 0.5) continue;
      const lx = r.x - o.x, ly = r.y - o.y, lz = r.z - o.z, t = lx * d.x + ly * d.y + lz * d.z; if (t < 0.1) continue;
      const m2 = lx * lx + ly * ly + lz * lz - t * t, R = r.S.r * 1.02 + px * t; if (m2 > R * R) continue;
      const score = t + Math.max(0, Math.sqrt(m2) - r.S.r) * 6; if (score < bd) { bd = score; best = r; }
    }
    if (!best) return null;
    return { rock: best, ...this.surface(best, ray) };
  }
  // 視線が岩の表面に当たる点と向き
  surface(r, ray) {
    const o = ray.origin, d = ray.direction, a = r.toLocal([o.x, o.y, o.z]), b = r.toLocal([o.x + d.x, o.y + d.y, o.z + d.z]), v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], c = -(a[0] * v[0] + a[1] * v[1] + a[2] * v[2]);
    let t = c - r.shape.bound, hit = false; const st = r.shape.bound / 24;
    for (let i = 0; i < 48; i++, t += st) if (depth(r.shape, a[0] + v[0] * t, a[1] + v[1] * t, a[2] + v[2] * t) < 1) { hit = true; break; }
    if (hit) { let lo = t - st, hi = t; for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; if (depth(r.shape, a[0] + v[0] * m, a[1] + v[1] * m, a[2] + v[2] * m) < 1) hi = m; else lo = m; } t = hi; } else t = c;
    let p = [a[0] + v[0] * t, a[1] + v[1] * t, a[2] + v[2] * t]; const k = depth(r.shape, ...p) || 1; if (!hit) p = p.map((q) => q / k);
    const l = Math.hypot(...p) || 1, n = r.body ? [d.x * -1, 0.3, d.z * -1] : p.map((q) => q / l), nl = Math.hypot(...n);
    const w = hit ? [o.x + d.x * t, o.y + d.y * t, o.z + d.z * t] : [r.x + p[0], r.y + p[1], r.z + p[2]];
    return { point: w, normal: n.map((q) => q / nl), local: p };
  }
  // 転がる玉の行き先：なるべく低い所の、まだ眠っている近い岩
  target(from, used) {
    let best = null, bs = 1e9;
    for (const r of this.rocks) {
      if (r === from || r.state === 'open' || r.size === 'B' || r.size === 'G' || r.born < 1) continue;
      const d = Math.hypot(r.x - from.x, r.z - from.z); if (d > 7.5 || d < 0.3) continue;
      const s = d + Math.max(0, r.y - r.S.r * 0.66 - (from.gy ?? from.y)) * 9 + (r.egg ? -1.6 : 0); if (s < bs) { bs = s; best = r; }
    }
    return best;
  }
  resting() { let n = 0; for (const r of this.rocks) if (r.frags) for (const a of r.frags) if (a && a.state === 'free') n++; return n; }
  update(dt) {
    for (const r of this.rocks) r.update(dt);
    // かけらが増えすぎたら、古い岩のものから光にもどす
    let over = this.resting() - REST_MAX;
    if (over > 0) for (const r of this.rocks) { if (over <= 0) break; if (r.state !== 'open' || r.openT < 4) continue; for (const a of r.frags) if (a && a.state === 'free' && over > 0) { a.state = 'fade'; over--; } }
    for (let i = this.rocks.length - 1; i >= 0; i--) if (!this.rocks[i].alive) { this.rocks[i].dispose(); this.rocks.splice(i, 1); }
  }
  dispose() { this.rocks.forEach((r) => r.dispose()); this.rocks.length = 0; }
}
