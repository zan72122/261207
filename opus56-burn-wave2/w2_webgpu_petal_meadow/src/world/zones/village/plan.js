// 村の計画図：規則表 → 道の網 → 広場と公共の場所 → 区画割り → 家の仕様 → 裏庭。地形より前（layout）に決まる。
import { TAU, clamp, lerp, spline, vnoise } from '../../../core/math.js';
// ---- 占有台帳：向き付き長方形どうし、道との間隔を調べる ----
const axes = (o) => { const c = Math.cos(o.yaw || 0), s = Math.sin(o.yaw || 0); return [[c, -s], [s, c]]; }; // 局所 x 軸, z 軸（世界 xz）
export const corners = (o) => { const [a, b] = axes(o), w = o.w / 2, d = o.d / 2; return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([u, v]) => [o.x + a[0] * u + b[0] * v, o.z + a[1] * u + b[1] * v]); };
export const toLocal = (o, x, z) => { const [a, b] = axes(o), dx = x - o.x, dz = z - o.z; return [dx * a[0] + dz * a[1], dx * b[0] + dz * b[1]]; };
export const toWorld = (o, u, v) => { const [a, b] = axes(o); return [o.x + a[0] * u + b[0] * v, o.z + a[1] * u + b[1] * v]; };
const rectDist = (o, x, z) => { const [u, v] = toLocal(o, x, z), a = Math.abs(u) - o.w / 2, b = Math.abs(v) - o.d / 2; return a < 0 && b < 0 ? Math.max(a, b) : Math.hypot(Math.max(0, a), Math.max(0, b)); };
function overlap(p, q, gap) { const P = corners({ ...p, w: p.w + gap * 2, d: p.d + gap * 2 }), Qc = corners(q); for (const [x, z] of [...axes(p), ...axes(q)]) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const c of P) { const t = c[0] * x + c[1] * z; a0 = Math.min(a0, t); a1 = Math.max(a1, t); } for (const c of Qc) { const t = c[0] * x + c[1] * z; b0 = Math.min(b0, t); b1 = Math.max(b1, t); } if (a1 < b0 || b1 < a0) return false; } return true; }
export class Occ {
  constructor(R) { this.R = R; this.rects = []; this.roads = []; }
  road(pts, w) { const P = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8)); for (let k = 0; k < n; k++) P.push([lerp(a[0], b[0], k / n), lerp(a[1], b[1], k / n)]); } P.push(pts[pts.length - 1]); this.roads.push({ P, w: w / 2 }); }
  roadDist(x, z) { let d = 1e9; for (const r of this.roads) for (const p of r.P) d = Math.min(d, Math.hypot(p[0] - x, p[1] - z) - r.w); return d; }
  free(o, gap = 0.3, road = 0.4) { const R = Math.hypot(o.w, o.d) / 2; for (const q of this.rects) if (Math.hypot(q.x - o.x, q.z - o.z) < R + q.R + gap && (q.round ? rectDist(o, q.x, q.z) < q.round + gap : overlap(o, q, gap))) return false; if (road > -5) for (const r of this.roads) for (const p of r.P) if (Math.abs(p[0] - o.x) < R + r.w + road && Math.abs(p[1] - o.z) < R + r.w + road && rectDist(o, p[0], p[1]) < r.w + road) return false; return true; }
  add(o) { this.rects.push({ R: o.round || Math.hypot(o.w, o.d) / 2, ...o }); return o; }
  inB(o, pad = 0) { const b = this.R.bounds; return corners(o).every(([x, z]) => x > b.x[0] - pad && x < b.x[1] + pad && z > b.z[0] - pad && z < b.z[1] + pad); }
}
const wpick = (r, W) => { let s = 0; for (const k in W) s += W[k]; let u = r() * s; for (const k in W) if ((u -= W[k]) <= 0) return k; return Object.keys(W)[0]; };
const rg = (r, a) => r.range(a[0], a[1]);
export const hApprox = (x, z) => 6 + clamp(-268 - z, 0, 420) * 0.062;

export function makePlan(rng, R) {
  const P = R.plaza, S = R.streets, G = R.gates, occ = new Occ(R), r = rng.fork('net'), plaza = { x: P.x, z: P.z, r: rg(r, P.r), shape: r.pick(P.shapes) };
  const at = (a, d) => [plaza.x + Math.cos(a) * d, plaza.z + Math.sin(a) * d], wob = (k = 1) => (r() - 0.5) * 2 * S.wobble * k, streets = [], add = (id, kind, pts, width, seg = 9) => { const s = { id, kind, width, pts: pts.length > 2 ? spline(pts, seg) : pts, raw: pts }; streets.push(s); return s; };
  // 集会堂：広場の北。seed で左右に振れ、北通りは反対側へ回り込む
  const swing = (0.35 + 0.65 * r()) * P.hallSwing * (r() < 0.5 ? -1 : 1), ha = -Math.PI / 2 + swing, side = swing > 0 ? -1 : 1, hp = at(ha, plaza.r + P.hallDist);
  const hall = { x: hp[0], z: hp[1], yaw: Math.atan2(plaza.x - hp[0], plaza.z - hp[1]), w: 14, d: 23 };
  const lat = (k, back) => { const f = [Math.sin(hall.yaw), Math.cos(hall.yaw)], x = [Math.cos(hall.yaw), -Math.sin(hall.yaw)]; return [hall.x + x[0] * k + f[0] * back, hall.z + x[1] * k + f[1] * back]; };
  // 本通り（南門→広場→北口）と枝道
  const g = G; add('S', 'main', [g.south, [15.5 + wob(0.45), -371], [18.5 + wob(0.35), -392], at(Math.PI / 2, plaza.r - 1)], S.main);
  const nA = ha + side * 0.78; add('N', 'main', [at(nA, plaza.r - 1), lat(side * 11.5, 5), lat(side * 11.2, -9), [lerp(lat(side * 7, -20)[0], 20, 0.5), -492], g.north], S.main * 0.85);
  const fork = [72 + wob(0.8), -434 + wob(0.9)]; add('E', 'branch', [at(-0.05 + wob(0.02), plaza.r - 1), [56 + wob(0.5), -431 + wob(0.5)], fork], S.branch * 1.12);
  add('ET', 'branch', [fork, [88 + wob(0.4), -449 + wob(0.4)], g.tower], S.branch); add('EF', 'branch', [fork, [89 + wob(0.4), -419 + wob(0.4)], g.farm], S.branch);
  add('W', 'branch', [at(Math.PI + wob(0.02), plaza.r - 1), [-20 + wob(0.4), -431 + wob(0.8)], [-46 + wob(0.4), -429 + wob(0.8)], g.west], S.branch);
  // 環状の小路：卵形＋雑音。どこか1か所が欠ける
  const rx = rg(r, S.ringX), rs = rg(r, S.ringSouth), rn = rg(r, S.ringNorth), ns = r() * 99, ring = (a) => { const k = 1 + S.ringNoise * 1.6 * vnoise(Math.cos(a) * 1.7 + ns, Math.sin(a) * 1.7 + ns, 7); return [plaza.x + rx * k * Math.cos(a), plaza.z + (Math.sin(a) < 0 ? rn : rs) * k * Math.sin(a)]; };
  const gap = rg(r, S.ringGap), g0 = r.pick([0.75, 2.45, -0.75, -2.4]) + r.range(-0.15, 0.15), RP = []; for (let i = 0; i <= 26; i++) RP.push(ring(g0 + gap / 2 + ((TAU - gap) * i) / 26)); add('R', 'lane', RP, S.lane, 4);
  // 行き止まりの路地：環から外（または内）へ
  const nAl = r.int(...S.alleys), aa = r() * TAU; for (let i = 0; i < nAl; i++) { const a = aa + ((i + 0.2 + r() * 0.6) / nAl) * TAU, da = Math.atan2(Math.sin(a - g0), Math.cos(a - g0)); if (Math.abs(da) < gap / 2 + 0.05) continue; const p = ring(a), L = rg(r, S.alleyLen); let q = [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L * 0.8]; const b = R.bounds; q = [clamp(q[0], b.x[0] + 9, b.x[1] - 9), clamp(q[1], b.z[0] + 7, b.z[1] - 7)]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 9) continue; const m = [lerp(p[0], q[0], 0.5) + wob(0.4), lerp(p[1], q[1], 0.5) + wob(0.4)]; if (streets.some((s) => s.id !== 'R' && s.pts.some((t) => Math.hypot(t[0] - q[0], t[1] - q[1]) < 11))) continue; add('A' + i, 'alley', [p, m, q], S.alley, 6); }
  for (const s of streets) occ.road(s.pts, s.width); occ.add({ x: plaza.x, z: plaza.z, w: plaza.r * 2, d: plaza.r * 2, round: plaza.r + 0.4, tag: 'plaza' }); occ.add({ ...hall, tag: 'hall' });
  const plan = { rng, R, plaza, hall, streets, occ, lots: [], yards: [], sites: {}, side };
  publicSites(plan, rng.fork('site')); subdivide(plan, rng.fork('lot')); backyards(plan, rng.fork('yard')); tieEnds(plan); return plan;
}
// 行き止まりをなくす：環の欠けた口どうし、路地の先を、空いた地面を通る細い小道で公共の場所や別の道へつなぐ。通せない時は小さな休み場で終える
function tieEnds(plan) {
  const { occ, streets, sites } = plan, ring = streets.find((s) => s.id === 'R'); plan.rests = []; let n = 0;
  const clear = (x, z, w, skip) => occ.rects.every((q) => q === skip || (q.round ? Math.hypot(q.x - x, q.z - z) > q.round + w : rectDist(q, x, z) > w));
  // a から b へ：まっすぐから左右へ少しずつ曲げ、家・庭・公共の場所に掛からない線を選ぶ
  const route = (a, b, skip) => { const dx = b[0] - a[0], dz = b[1] - a[1]; for (const k of [0.05, -0.05, 0.16, -0.16, 0.28, -0.28, 0.42, -0.42, 0.58, -0.58]) { const raw = [a, [a[0] + dx * 0.3 - dz * k, a[1] + dz * 0.3 + dx * k], [a[0] + dx * 0.7 - dz * k * 0.9, a[1] + dz * 0.7 + dx * k * 0.9], b], pts = spline(raw, 7); if (pts.every(([x, z], i) => i < 2 || i > pts.length - 2 || clear(x, z, 1.25, skip))) return { raw, pts }; } return null; };
  const tie = (a, b, skip) => { const w = route(a, b, skip); if (!w) return false; const s = { id: 'C' + n++, kind: 'alley', tie: true, width: 1.7, ...w }; streets.push(s); occ.road(s.pts, s.width); return true; };
  const ends = [[ring.pts[0], ring], [ring.pts[ring.pts.length - 1], ring], ...streets.filter((s) => s.kind === 'alley').map((s) => [s.pts[s.pts.length - 1], s])]; let open = ends; if (Math.hypot(ends[0][0][0] - ends[1][0][0], ends[0][0][1] - ends[1][0][1]) < 34 && tie(ends[0][0], ends[1][0])) open = ends.slice(2);
  for (const [e, st] of open) { const root = st === ring ? null : st.pts[0], C = [];
    for (const k of ['look', 'well', 'mayp', 'green', 'garden', 'oven', 'wash']) { const o = sites[k]; if (!o) continue; const q = toWorld(o, 0, o.d / 2 + 0.3), L = Math.hypot(q[0] - e[0], q[1] - e[1]); if (L > 2 && L < 27) C.push([L - 5, q, o]); }
    for (const s of streets) { if (s === st || s.tie) continue; let best = null; for (const p of s.pts) { const L = Math.hypot(p[0] - e[0], p[1] - e[1]); if (L < 30 && !(root && Math.hypot(p[0] - root[0], p[1] - root[1]) < 13) && (!best || L < best[0])) best = [L, p, null]; } if (best) C.push(best); }
    if (C.sort((a, b) => a[0] - b[0]).some(([, q, o]) => tie(e, q, o))) continue;
    const p = st.pts[st.pts.length - 3] || root, f = st === ring && e === ring.pts[0] ? ring.pts[2] : p, l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, g = [(e[0] - f[0]) / l, (e[1] - f[1]) / l]; for (const [u, v] of [[2.2, 0], [1.8, 1.4], [1.8, -1.4], [1.0, 2.4], [1.0, -2.4]]) { const x = e[0] + g[0] * u - g[1] * v, z = e[1] + g[1] * u + g[0] * v; if (!clear(x, z, 1.9)) continue; const o = { x, z, yaw: Math.atan2(-g[0], -g[1]), w: 4, d: 4, tag: 'rest' }; occ.add(o); plan.rests.push(o); break; } }
}
// 道沿いの1点：弧長 s の位置と法線
export function along(st, s) { const P = st.pts; let a = 0; for (let i = 0; i < P.length - 1; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (a + l >= s || i === P.length - 2) { const t = l ? clamp((s - a) / l, 0, 1) : 0, d = [(P[i + 1][0] - P[i][0]) / (l || 1), (P[i + 1][1] - P[i][1]) / (l || 1)]; return { x: lerp(P[i][0], P[i + 1][0], t), z: lerp(P[i][1], P[i + 1][1], t), dir: d, nor: [-d[1], d[0]] }; } a += l; } }
export const lengthOf = (st) => st.pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - st.pts[i - 1][0], p[1] - st.pts[i - 1][1]) : 0), 0);
export const districtOf = (R, x, z) => { const P = R.plaza, d = Math.hypot(x - P.x, z - P.z); if (d < 36) return 'plaza'; if (x > 58) return 'east'; if (x < -14) return 'west'; return z > P.z ? 'south' : 'north'; };
// 道に面した長方形を1つ作る（正面＝道の側）
function lotAt(st, s, side, w, d, set) { const p = along(st, s), n = [p.nor[0] * side, p.nor[1] * side], q = st.width / 2 + set + d / 2; return { x: p.x + n[0] * q, z: p.z + n[1] * q, w, d, yaw: Math.atan2(-n[0], -n[1]) }; }
// 公共の場所：井戸・パン窯・洗濯場・物見・緑地。道沿いに空きを探して先に押さえる
function publicSites(plan, r) { const { occ, streets, sites, R } = plan, by = (id) => streets.find((s) => s.id === id), seek = (name, ids, w, d, set, ok = () => true) => { for (let t = 0; t < 400; t++) { const st = by(r.pick(ids)); if (!st) continue; const L = lengthOf(st), o = lotAt(st, r.range(5, L - 4), r() < 0.5 ? -1 : 1, w, d, set); if (!occ.inB(o, 2) || !ok(o) || !occ.free(o, 0.6, 0.3)) continue; o.tag = name; occ.add(o); sites[name] = o; return o; } return null; };
  seek('well', ['S'], 6.5, 6, 1.0, (o) => o.z > -386 && o.z < -362); seek('cart', ['S'], 7, 4.6, 0.5, (o) => o.z > -384 && o.z < -360); seek('mayp', ['R'], 13, 12, 1.0, (o) => o.z > -396 && (o.x < 6 || o.x > 32) && o.x > -22 && o.x < 62);
  seek('oven', ['E', 'R'], 8, 6.5, 0.8, (o) => o.x > 56 && o.z > -462 && o.z < -398); seek('wash', ['R', 'EF', 'ET'], 9.5, 7, 0.9, (o) => o.x > 58); seek('buns', ['ET', 'EF'], 5, 3.2, 0.4, (o) => o.x > 74);
  seek('look', ['R', 'W'], 9, 10, 0.8, (o) => o.x < -16 && o.z < -452) || seek('look', ['R', 'W', 'N'], 8, 8.5, 0.6, (o) => o.x < 8 && o.z < -436); seek('garden', ['W', 'R'], 15, 12, 0.8, (o) => o.x < -22 && o.z > -470 && o.z < -385); seek('green', ['W', 'R'], 12, 11, 0.8, (o) => o.x < -18); }
// 区画割り：格の高い道から順に、両側へ家を詰めていく
function subdivide(plan, r) { const { occ, streets, R, plaza, lots } = plan, C = R.lots, H = R.house, target = r.int(...C.count), V = C.vista;
  const sees = (o, top) => { // 丘の上の目から広場の中央帯が隠れないか
    if (o.z < plaza.z + plaza.r || Math.abs(o.x - lerp(V.eye[0], plaza.x, (V.eye[2] - o.z) / (V.eye[2] - plaza.z))) > V.half + o.w / 2) return true; const e = V.eye, dz = e[2] - o.z, y = hApprox(o.x, o.z) + top, k = (e[1] - y) / dz; return e[1] - k * (e[2] - plaza.z - plaza.r * 0.6) < hApprox(plaza.x, plaza.z) + V.clear; };
  const tryLot = (st, s, side, pass) => { const f = r.fork(`${st.id}${side}${Math.round(s * 10)}${pass}`), p = along(st, s), dist = districtOf(R, p.x, p.z), D = R.districts[dist], F = R.features, has = (k) => f() < F[k];
    const h = { style: wpick(f, D.style), floors: f.pick(D.floors), roof: f() < D.thatch ? 'thatch' : 'tile', roofIdx: f.pick(D.roof), w: rg(f, H.w), d: rg(f, H.d), pitch: rg(f, H.pitch), dist, shop: f() < D.shop && st.kind !== 'alley' ? f.pick(R.shops) : null, seed: f.int(1, 1e9) };
    if (pass > 1) { h.w = Math.max(H.w[0], h.w * 0.85); h.d = H.d[0]; } if (h.roof === 'thatch') h.floors = Math.min(2, h.floors);
    h.wing = h.w > 7.4 && has('wing') ? f.pick([-1, 1]) : 0; h.turret = !h.wing && h.floors > 1 && has('turret') ? f.pick([-1, 1]) : 0; h.stair = h.floors > 1 && !h.turret && has('stair') ? f.pick([-1, 1]) : 0; h.veranda = h.floors > 1 && !h.wing && !h.turret && has('veranda'); h.oriel = h.floors > 1 && !h.veranda && has('oriel'); h.dormer = has('dormer') && h.roof === 'tile' ? f.int(1, 2) : 0; h.patch = has('patch');
    const jet = h.style === 'timber' && h.floors > 1 ? 0.32 : 0, set = rg(f, C.setback[st.kind]) + (h.wing ? 1.3 : 0) + (h.turret ? 0.4 : 0), sw = h.stair ? 1.5 : 0, o = lotAt(st, s, side, h.w + jet * 2 + sw, h.d + jet * 2, set); const top = h.floors * 2.55 + 0.6 + (h.d / 2) * h.pitch; if (!sees(o, top)) { if (h.floors > 1) { h.floors = 1; h.turret = h.stair = 0; h.veranda = h.oriel = false; if (!sees(o, 3.2 + (h.d / 2) * h.pitch)) return 0; } else return 0; }
    if (!occ.inB(o) || !occ.free(o, C.gap[0] / 2 + 0.35, 0.7)) return 0; const c = toWorld(o, h.stair ? -h.stair * 0.75 : 0, 0); h.x = c[0]; h.z = c[1]; h.yaw = o.yaw; h.lot = o; h.street = st.id; h.front = set; o.tag = 'house'; occ.add(o); lots.push(h); return o.w; };
  // 広場に面する列：円周に沿って、道と集会堂の口を避けて並べる
  { const n = 40, a0 = r() * TAU; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, st = { id: 'P', kind: 'plaza', width: 0, pts: [[plaza.x + Math.cos(a) * plaza.r + Math.sin(a) * 0.5, plaza.z + Math.sin(a) * plaza.r - Math.cos(a) * 0.5], [plaza.x + Math.cos(a) * plaza.r - Math.sin(a) * 0.5, plaza.z + Math.sin(a) * plaza.r + Math.cos(a) * 0.5]] }; if (Math.sin(a) > 0.72) continue; st.id = 'P' + i; tryLot(st, 0.5, -1, 0); if (lots.length >= 9) break; } }
  const order = [['S', 0], ['S', 1], ['S', 2], ['N', 0], ['E', 0], ['W', 0], ['S', 1], ['ET', 0], ['EF', 0], ['R', 0], ...streets.filter((s) => s.kind === 'alley').map((s) => [s.id, 0]), ['R', 1], ['W', 1], ['S', 2], ['N', 1], ['ET', 2], ['EF', 2], ['R', 2], ['W', 2], ['R', 3], ['S', 3], ['N', 3]]; const cap = { S: 5, N: 5, E: 4, W: 6, ET: 3, EF: 3, R: 13 };
  for (const [id, pass] of order) { const st = streets.find((s) => s.id === id); if (!st) continue; const L = lengthOf(st); let n = 0; for (const side of r() < 0.5 ? [-1, 1] : [1, -1]) { let s = 5 + r() * 3; while (s < L - 3) { if (lots.length >= target || n >= (cap[id] || 2)) break; if (r() < C.skip) { s += 5; continue; } const w = tryLot(st, s, side, pass); if (w) { n++; s += w + rg(r, C.gap); } else s += 1.1; } } }
}
// 裏庭：家の背中側に空きがあれば庭を一つ割り当てる
function backyards(plan, r) { const { occ, lots, yards, R } = plan; for (const h of lots) { let done = false; for (const [w, d] of [[7.5, 7], [6.5, 5.5], [5, 4]]) { if (done) break; for (const du of [0, 1.5, -1.5]) { const p = toWorld(h, du, -(h.d / 2 + d / 2 + 0.7)), o = { x: p[0], z: p[1], yaw: h.yaw, w, d }; if (!occ.inB(o, 3) || !occ.free(o, 0.2, 0.4)) continue; o.kind = wpick(r, w < 6 ? { laundry: 2, wood: 3, flower: 2 } : R.yards); o.tag = 'yard'; o.house = h; occ.add(o); yards.push(o); done = true; break; } } } }
