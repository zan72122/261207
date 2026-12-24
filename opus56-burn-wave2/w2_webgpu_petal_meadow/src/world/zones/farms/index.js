// 区画 farms：Ring 2「花の農園と風車」。西の斜面に縞の花畑の絨毯、丘の肩に大風車、低地に温室と大納屋、南東に漆喰の風車。
import { V, Q, TAU, clamp, lerp, sstep, vnoise } from '../../../core/math.js';
import { vary } from '../../../core/oklch.js';
import { scatter } from '../../mesh.js';
import { house, defineArch, PAL } from '../../grammar.js';
import { layout, centroid } from './layout.js';
import { defineMills } from './parts_mill.js';
import { defineFarm } from './parts_farm.js';
import { defineSmall } from './parts_small.js';
import { buildSites } from './sites.js';
import { buildLand } from './land.js';
import { defineEast } from './parts_east.js';
import { layoutEast, buildEast } from './east.js';
const st = {};
export const zone = { id: 'farms', layout(c) { layout(c, st); layoutEast(c, st); }, build(c) { defineArch(c.kit); defineMills(c.kit); defineFarm(c.kit); defineSmall(c.kit); defineEast(c.kit); const t = tools(c); buildSites(c, st, t); buildLand(c, st, t); buildEast(c, st, t); } };
// 地面に沿わせて置く道具一式。busy は大きな物の占有円（木や小物が重ならないように使う）
function tools(c) {
  const busy = [], r = c.rng, tilt = (x, z, yaw, k = 1) => { const n = c.n(x, z); return Q.mul(Q.fromTo([0, 1, 0], V.norm(V.lerp([0, 1, 0], n, k))), Q.yaw(yaw)); };
  const t = { busy, tilt, take: (x, z, rad) => busy.push([x, z, rad]), free: (x, z, rad = 0) => busy.every((b) => Math.hypot(b[0] - x, b[1] - z) > b[2] + rad),
    // 開けた草地か（畑・道・川・建物を避ける）
    open: (x, z, rad = 1) => { const f = c.field(x, z); if (f.road < rad * 0.6 + 0.3 || f.river < 6 || !t.free(x, z, rad)) return false; for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; if (c.field(x + Math.cos(a) * rad, z + Math.sin(a) * rad).parcel) return false; } return !f.parcel; },
    put: (name, x, z, { yaw = r() * TAU, dy = 0, flat = false, k = 1, quat, ...o } = {}) => { const y = c.h(x, z) + dy; let q = flat ? Q.yaw(yaw) : tilt(x, z, yaw, k); if (quat) q = Q.mul(q, quat); c.place(name.includes(':') ? name.slice(1) : 'farms_' + name, { pos: [x, y, z], quat: q, ...o }); return [x, y, z]; },
    // 名前のある物：配置と意味マップを同時に登録
    thing: (id, type, label, name, x, z, { yaw = 0, dy = 0, y, scale = 1, movable = null, act, collide, quat, ...o } = {}) => { const full = name.startsWith(':') ? name.slice(1) : 'farms_' + name, p = c.kit.get(full), s = Array.isArray(scale) ? scale : [scale, scale, scale], yy = (y ?? c.h(x, z)) + dy, sid = 'farms_' + id, ctr = Q.rot(Q.yaw(yaw), [0, 1, 2].map((i) => ((p.lo[i] + p.hi[i]) / 2) * s[i])), lo = Math.max(0, p.lo[1] * s[1]), hi = p.hi[1] * s[1]; c.place(full, { pos: [x, yy, z], ...(quat ? { quat } : { yaw }), scale, sid, ...o }); c.struct({ id: sid, type, label, position: [x + ctr[0], yy + (lo + hi) / 2, z + ctr[2]], bounds: [(p.hi[0] - p.lo[0]) * s[0], hi - lo, (p.hi[2] - p.lo[2]) * s[2]], yaw, movable, interact: act ? { point: [x + Math.sin(yaw) * (p.hi[2] * s[2] + 0.4), yy + 1.1, z + Math.cos(yaw) * (p.hi[2] * s[2] + 0.4)], name: act } : null, collision: collide }); return [x, yy, z]; },
    // 局所座標（原点=敷地の中心、+z=正面）で組む枠
    frame: (x, z, yaw, y0) => { const y = y0 ?? c.h(x, z), W = (u, v) => { const p = Q.rot(Q.yaw(yaw), [u, 0, v]); return [x + p[0], z + p[2]]; }; const f = { x, z, y, yaw, at: W, put: (n, u, v, o = {}) => { const [a, b] = W(u, v); return t.put(n, a, b, { ...o, yaw: yaw + (o.yaw ?? r() * TAU) }); }, fix: (n, u, h, v, { yaw: a = 0, quat, ...o } = {}) => { const [p, q] = W(u, v), qq = Q.mul(Q.yaw(yaw + a), quat || Q.id()); c.place(n.startsWith(':') ? n.slice(1) : 'farms_' + n, { pos: [p, y + h, q], quat: qq, ...o }); return [p, y + h, q]; }, thing: (id, ty, lb, n, u, v, o = {}) => { const [a, b] = W(u, v); return t.thing(id, ty, lb, n, a, b, { ...o, yaw: yaw + (o.yaw || 0) }); } }; return f; },
    // 線に沿って x 方向の部品を継ぎ目なく並べる
    line: (name, P, seg, { skip = () => false, tint, sy = [1, 1], sid } = {}) => { let acc = [P[0]], L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const n = Math.max(1, Math.round(L / seg)), at = (s) => { for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s <= l || i === P.length - 1) return [lerp(P[i - 1][0], P[i][0], s / l), lerp(P[i - 1][1], P[i][1], s / l)]; s -= l; } }; for (let k = 0; k < n; k++) { const a = at((L * k) / n), b = at((L * (k + 1)) / n), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; if (skip(x, z, k, n)) continue; const ya = c.h(...a), yb = c.h(...b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), q = Q.mul(Q.yaw(Math.atan2(-(b[1] - a[1]), b[0] - a[0]) + (r() < 0.5 && !sid ? 0 : 0)), Q.axis([0, 0, 1], Math.atan2(yb - ya, l))); c.place(name.startsWith(':') ? name.slice(1) : 'farms_' + name, { pos: [x, (ya + yb) / 2, z], quat: q, scale: [(l / seg) * 1.01, r.range(...sy), 1], tintA: typeof tint === 'function' ? tint(k) : tint }); } return n; } };
  return t;
}
