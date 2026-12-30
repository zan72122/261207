// A house is a list of parts with numbers. assemble() lays the parts out; swapping a surface, a part or a size is an edit of the data.
import { stream, noise3 } from './core/hash.js';
import { oklch } from './core/oklch.js';
import { Build, frame, add, mul, mix, clamp, smooth, unit, WHITE } from './parts/geo.js';
import { ringMap, renderedWall, stoneCourse, stone } from './parts/masonry.js';
import { boardFace, beam } from './parts/wood.js';
import { gableRoof, leanRoof } from './parts/roof.js';
import { windowUnit, doorUnit, chimney, lamp, leaf } from './parts/fittings.js';
import { resolveSurface, variant, PRESETS } from './surface/recipes.js';

/** Which map each slot wears. `cap` is the roof's own clay at a larger scale, for ridge tiles and pots. */
export const DEFAULT_SET = { tile: 'roof-beaver', plaster: 'plaster-lime', boards: 'board-falu', beam: 'board-beam', trim: 'board-trim', stone: 'plaster-stone', ground: 'plaster-earth' };
export function surfaceSet(given = {}) {
  const wear = { ...DEFAULT_SET, ...given }, recipes = {}; for (const [slot, r] of Object.entries(wear)) recipes[slot] = typeof r === 'string' ? PRESETS[r] : r;
  const t = recipes.tile; recipes.cap = { ...t, shape: { ...t.shape, columns: 4, courses: 4, stagger: 0, tailRound: 0, profile: 0, slip: 0, slipChance: 0, reliefMetres: 0.03 }, weather: { ...t.weather, streak: 0.15 } };
  // A map is named by what it is made of, so that houses which share a surface share its files.
  const files = Object.fromEntries(Object.entries(recipes).map(([k, r]) => { let h = 2166136261; for (const c of JSON.stringify(resolveSurface(r))) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return [k, `${r.family}-${h.toString(16).padStart(8, '0')}`]; }));
  return { recipes, files, resolved: Object.fromEntries(Object.entries(recipes).map(([k, r]) => [k, resolveSurface(r)])) };
}

export const COTTAGE = {
  seed: 7, size: { w: 6.6, d: 5.0, eave: 3.12 }, base: 0.42,
  roof: { pitch: 47, over: 0.42, verge: 0.30, sag: 0.055, sweep: 0.08 },
  gable: 'boards',
  colours: { shutters: '0.52 0.075 235', door: '0.45 0.075 165', frames: '0.97 0.01 90', barge: '0.95 0.012 90', wall: null, boards: null },
  front: [{ kind: 'window', x: 0.74, y: 1.22, w: 0.92, h: 1.12, shutters: true, box: true }, { kind: 'door', x: 2.72, y: 0.42, w: 1.04, h: 1.98, hood: true }, { kind: 'window', x: 4.94, y: 1.22, w: 0.92, h: 1.12, shutters: true, box: true }],
  right: [{ kind: 'window', x: 2.04, y: 1.22, w: 0.92, h: 1.12, shutters: true }],
  back: [{ kind: 'window', x: 1.2, y: 1.22, w: 0.92, h: 1.12 }, { kind: 'window', x: 4.4, y: 1.22, w: 0.92, h: 1.12 }],
  left: [],
  attic: { w: 0.86, h: 0.98, y: 0.52 },
  chimney: { x: -1.55, z: -0.62, rise: 0.78 },
  annex: { side: 'left', w: 2.3, d: 3.5, eave: 2.02, high: 2.78, door: false }
};

export function assemble(recipe = COTTAGE, { lod = 'near', set = surfaceSet(recipe.surfaces) } = {}) {
  const b = new Build(lod), S = set.resolved, { w: W, d: D, eave } = recipe.size, seed = recipe.seed, tan = Math.tan(recipe.roof.pitch * Math.PI / 180), rgb = (v) => (v ? oklch(v) : WHITE), C = recipe.colours; const col = Object.fromEntries(Object.entries(C).map(([k, v]) => [k, rgb(v)])); const near = lod === 'near';
  // Tints are relative to the pale paint of `board-trim`, whose own colour they replace.
  const paint = S.trim.shape.paintColour, over = (c) => c.map((v, i) => v / paint[i]); const trim = { shutters: over(col.shutters), door: over(col.door), frames: over(col.frames), barge: over(col.barge) };
  const faces = { front: frame([-W / 2, 0, D / 2], [1, 0, 0], [0, 1, 0]), right: frame([W / 2, 0, D / 2], [0, 0, -1], [0, 1, 0]), back: frame([W / 2, 0, -D / 2], [-1, 0, 0], [0, 1, 0]), left: frame([-W / 2, 0, -D / 2], [0, 0, 1], [0, 1, 0]) };
  // The wall: one unbroken coat round all four corners.
  const M = ringMap(W, D, 0.045), holes = Object.keys(faces).flatMap((f) => (recipe[f] || []).map((o) => ({ ...o, x: M.at(f, o.x) }))); const plasterGable = recipe.gable === 'plaster'; const along = (s) => { const p = M.p(s, 0, 0); return p; };
  const top = plasterGable ? (s) => { const p = along(s); return Math.abs(Math.abs(p[0]) - W / 2) < 0.06 ? eave + Math.max(0, (D / 2 - Math.abs(p[2]))) * tan + 0.05 : eave + 0.05; } : () => eave + 0.05;
  const wallTint = (p, s, y) => { const splash = smooth(0.75, 0.0, y - recipe.base * 0.6 + 0.25 * noise3(s * 1.7, 0, seed, 71)), lee = smooth(0.7, 0, eave - y) * 0.10, m = 1 + 0.055 * noise3(s * 0.45, y * 0.5, seed, 72), run = Math.max(0, noise3(s * 6.5, y * 0.25, seed, 73)) * smooth(1.1, 0, eave - y) * 0.07; const k = m * (1 - lee - run); return [col.wall[0] * k * mix(1, 0.72, splash), col.wall[1] * k * mix(1, 0.67, splash), col.wall[2] * k * mix(1, 0.58, splash)]; };
  col.wall ??= WHITE;
  const mid = plasterGable ? [M.at('right', D / 2), M.at('left', D / 2)] : [];
  const boarded = recipe.walls === 'boards', boardTint = (p) => { const m = 1 + 0.08 * noise3(p[0] * 0.8 + p[2] * 0.8, p[1] * 0.4, seed, 74); return mul(col.boards ?? WHITE, m); };
  if (!boarded) renderedWall(b, 'plaster', S.plaster, (s, y, h) => M.p(s, y, h), { s0: 0, s1: M.total, y0: recipe.base - 0.12, top, lines: [...M.corners, ...mid, ...M.corners.flatMap((c) => [c - 0.0225])], openings: holes, seed, tint: wallTint, reveal: 0.2 });
  else { for (const [k, f] of Object.entries(faces)) boardFace(b, 'boards', S.boards, f, { width: k === 'front' || k === 'back' ? W : D, bottom: () => recipe.base - 0.03, top: () => eave + 0.075 / Math.cos(recipe.roof.pitch * Math.PI / 180), openings: recipe[k] || [], seed: seed + 11 + k.length, tint: boardTint, battens: recipe.battens ?? true, thick: 0.05 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) beam(b, 'trim', S.trim, [[sx * (W / 2 - 0.05), recipe.base - 0.05, sz * (D / 2 - 0.05)], [sx * (W / 2 - 0.05), eave + 0.04, sz * (D / 2 - 0.05)]], [0, 0, 1], 0.17, 0.17, { seed: seed + 21 + sx + 3 * sz, tint: trim.barge, bevel: 0.008 }); }
  // The foot of stones, with mortar behind them.
  renderedWall(b, 'plaster', S.plaster, (s, y, h) => M.p(s, y, h + 0.018), { s0: 0, s1: M.total, y0: -0.12, top: () => recipe.base + 0.01, lines: M.corners, cell: 0.3, uneven: 0.004, seed: seed + 2, tint: () => [0.34, 0.32, 0.29] });
  for (const [k, f] of Object.entries(faces)) { const width = k === 'front' || k === 'back' ? W : D, doors = (recipe[k] || []).filter((o) => o.kind === 'door').map((o) => ({ x: o.x + 0.055, y: 0.42, w: o.w, h: 2 })); const F = frame(f.p(-0.055, -0.10, 0), f.X, f.Y); stoneCourse(b, 'stone', S.stone, F, { width: width + 0.11, courses: [0.28, recipe.base + 0.10 - 0.28], out: 0.055, seed: seed + width * 10 + k.length }); }
  const fit = (f, o, i, casing) => { const s = seed * 100 + i * 17 + o.x * 10; if (o.kind === 'door') { doorUnit(b, S, f, o, { seed: s, tint: trim.door, frameTint: trim.frames, depth: casing ? 0.05 : 0.10 }); if (o.hood) hood(f, o, s); } else windowUnit(b, S, f, o, { seed: s, tint: trim.frames, shutters: o.shutters ? trim.shutters : null, box: o.box ? { tint: trim.shutters, ...(o.box.blooms ? o.box : {}) } : null, casing, depth: casing ? 0.06 : 0.11, sill: casing ? null : 'stone', lit: recipe.lit || 0, snow: recipe.snow || 0 }); };
  const hood = (f, o, s) => { const reach = 0.74, a = 20 * Math.PI / 180, x0 = o.x - 0.30, wd = o.w + 0.60, y = o.y + o.h + 0.10; const F = frame(f.p(x0, y, reach), f.X, unit(add(mul(f.N, -Math.cos(a)), [0, Math.sin(a), 0]))); leanRoof(b, S, F, { width: wd, length: reach / Math.cos(a) + 0.02, seed: s, bargeTint: trim.barge, tint: WHITE, rafterStep: 0.42, rafterReach: 2, thick: 0.12, snow: recipe.snow || 0 }); for (const x of [x0 + 0.11, x0 + wd - 0.11]) { beam(b, 'beam', S.beam, [f.p(x, y - 0.62, 0.05), f.p(x, y + 0.30, 0.05)], f.N, 0.09, 0.09, { seed: s + x }); beam(b, 'beam', S.beam, [f.p(x, y - 0.02, 0.02), f.p(x, y - 0.02, reach - 0.10)], [0, 1, 0], 0.08, 0.09, { seed: s + x + 1 }); const arc = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return f.p(x, y - 0.55 + 0.50 * Math.pow(t, 0.75), 0.08 + 0.50 * Math.pow(t, 1.5)); }); beam(b, 'beam', S.beam, arc, f.N, 0.06, 0.075, { seed: s + x + 2 }); } beam(b, 'beam', S.beam, [f.p(x0 + 0.03, y + 0.01, reach - 0.12), f.p(x0 + wd - 0.03, y + 0.01, reach - 0.12)], [0, 1, 0], 0.09, 0.09, { seed: s + 5 }); };
  for (const [k, f] of Object.entries(faces)) (recipe[k] || []).forEach((o, i) => fit(f, o, i + k.length * 7, boarded));
  // Boarded gables stand a little proud on a beam.
  if (recipe.gable === 'boards') for (const k of ['right', 'left']) { const f = faces[k].at(0, eave - 0.10, 0.075), g = recipe.attic, o = g ? { kind: 'window', x: D / 2 - g.w / 2, y: g.y, w: g.w, h: g.h } : null; const topAt = (x) => (D / 2 - Math.abs(x - D / 2)) * tan + 0.10 + 0.06; boardFace(b, 'boards', S.boards, f.at(-0.0, 0, 0), { width: D, top: topAt, openings: o ? [o] : [], seed: seed + k.length, battens: recipe.battens ?? true, tint: boardTint, thick: 0.05 }); if (o) fit(f, o, 90 + k.length, true); beam(b, 'beam', S.beam, [f.p(-0.10, -0.06, -0.02), f.p(D + 0.10, -0.06, -0.02)], f.N, 0.16, 0.17, { seed: seed + 41 + k.length, wobble: 0.004, bevel: 0.012 }); for (let i = 0; i < 6; i++) { const x = mix(0.12, D - 0.12, i / 5); beam(b, 'beam', S.beam, [f.p(x, -0.19, -0.09), f.p(x, -0.19, 0.075)], [0, 1, 0], 0.10, 0.11, { seed: seed + 50 + i, bevel: 0.01 }); } }
  const roof = gableRoof(b, S, { W, D, eave, ...recipe.roof, pitch: recipe.roof.pitch * Math.PI / 180, seed, bargeTint: trim.barge, snow: recipe.snow || 0 });
  if (recipe.chimney) { const c = recipe.chimney; chimney(b, S, { x: c.x, z: c.z, y0: roof.heightAt(c.x, Math.abs(c.z) + 0.3) - 0.15, top: roof.ridgeY + c.rise, seed: seed + 9, tint: col.wall, snow: recipe.snow || 0 }); }
  if (recipe.annex) annex(b, S, recipe, faces, { trim, col, boardTint, fit });
  if (recipe.lamp !== false) { const d = (recipe.front || []).find((o) => o.kind === 'door'); if (d) lamp(b, S, faces.front, d.x + d.w + 0.45, d.y + 1.52, { glow: recipe.lit || 0 }); }
  return b;
}

/** A boarded lean-to against a gable wall. */
function annex(b, S, recipe, faces, { trim, col, boardTint, fit }) {
  const { w: W, d: D } = recipe.size, a = recipe.annex, seed = recipe.seed + 60, sx = a.side === 'left' ? -1 : 1, x0 = sx * W / 2, x1 = x0 + sx * a.w, z = a.z ?? -0.35, zf = z + a.d / 2, zb = z - a.d / 2; const H = (t) => mix(a.eave, a.high, t), base = 0.24;
  const front = sx < 0 ? frame([x1, 0, zf], [1, 0, 0], [0, 1, 0]) : frame([x0, 0, zf], [1, 0, 0], [0, 1, 0]), back = sx < 0 ? frame([x0, 0, zb], [-1, 0, 0], [0, 1, 0]) : frame([x1, 0, zb], [-1, 0, 0], [0, 1, 0]), end = sx < 0 ? frame([x1, 0, zb], [0, 0, 1], [0, 1, 0]) : frame([x1, 0, zf], [0, 0, -1], [0, 1, 0]);
  const up = (x) => clamp(x / a.w, 0, 1), rise = sx < 0 ? up : (x) => 1 - up(x), o = a.window === false ? [] : [{ kind: 'window', x: a.w / 2 - 0.42, y: 0.98, w: 0.84, h: 0.86 }];
  boardFace(b, 'boards', S.boards, front, { width: a.w, bottom: () => base - 0.03, top: (x) => H(rise(x)) + 0.02, openings: o, seed: seed + 1, tint: boardTint, battens: recipe.battens ?? true, thick: 0.05 }); boardFace(b, 'boards', S.boards, back, { width: a.w, bottom: () => base - 0.03, top: (x) => H(1 - rise(x)) + 0.02, seed: seed + 2, tint: boardTint, battens: recipe.battens ?? true, thick: 0.05 }); boardFace(b, 'boards', S.boards, end, { width: a.d, bottom: () => base - 0.03, top: () => a.eave + 0.02, seed: seed + 3, tint: boardTint, battens: recipe.battens ?? true, thick: 0.05 }); o.forEach((q) => fit(front, q, 200, true));
  for (const [zz, k] of [[zf, 0], [zb, 1]]) beam(b, 'trim', S.trim, [[x1 - sx * 0.025, base - 0.04, zz - Math.sign(zz - z) * 0.025], [x1 - sx * 0.025, a.eave + 0.02, zz - Math.sign(zz - z) * 0.025]], [0, 0, 1], 0.13, 0.13, { seed: seed + 7 + k, tint: trim.barge, bevel: 0.006 });
  for (const [F, w] of [[front, a.w], [back, a.w], [end, a.d]]) stoneCourse(b, 'stone', S.stone, frame(F.p(-0.03, -0.12, 0), F.X, F.Y), { width: w + 0.06, courses: [base + 0.10], out: 0.055, seed: seed + w * 7 });
  const over = 0.30, ang = Math.atan2(a.high - a.eave, a.w), L = (a.w + over) / Math.cos(ang) - 0.02, side = 0.22, wd = a.d + 2 * side; const F = sx < 0 ? frame([x1 - over, a.eave - over * Math.tan(ang), zb - side], [0, 0, 1], [Math.cos(ang), Math.sin(ang), 0]) : frame([x1 + over, a.eave - over * Math.tan(ang), zf + side], [0, 0, -1], [-Math.cos(ang), Math.sin(ang), 0]); leanRoof(b, S, F.at(0, 0, 0.09), { width: wd, length: L, seed, bargeTint: trim.barge, rafterStep: 0.6, rafterReach: 0.55, snow: recipe.snow || 0 });
}

/** The ground it stands on: trodden earth, a way of flat stones, and grass that keeps off both. */
export function yard(b, set, { radius = 90, seed = 3, grass = 1, house = COTTAGE }) {
  const path = !!house.front?.some((o) => o.kind === 'door'), S = b.slot('ground'), T = set.ground.tileMetres, { w: W, d: D } = house.size, turf = 13; const pathX = (z) => (house.front?.find((o) => o.kind === 'door')?.x ?? W / 2) + 0.52 - W / 2 + 0.9 * Math.sin((z - D / 2) * 0.28) * smooth(0, 6, z - D / 2), H = (x, z) => { const far = smooth(1.2, 9, Math.hypot(Math.max(0, Math.abs(x) - W / 2), Math.max(0, Math.abs(z) - D / 2))); return -0.02 + 0.03 * noise3(x * 0.7, z * 0.7, seed, 81) + far * 0.45 * noise3(x * 0.16, z * 0.16, seed, 82) + smooth(18, 90, Math.hypot(x, z)) * (5 + 6 * noise3(x * 0.03, z * 0.03, seed, 85)); };
  const n = b.lod === 'near' ? 96 : 40, rings = b.lod === 'near' ? 74 : 26; const worn = (x, z) => { const dx = Math.abs(x) - W / 2, dz = Math.abs(z) - D / 2, foot = Math.hypot(Math.max(0, dx), Math.max(0, dz)); return Math.max(smooth(0.9, 0.15, foot), z > D / 2 - 0.3 ? smooth(1.35, 0.55, Math.abs(x - pathX(z))) : 0, z > D / 2 ? smooth(1.3, 0.3, z - D / 2) * smooth(3.4, 2.2, Math.abs(x)) : 0); };
  const soil = oklch('0.93 0.02 85'), sod = oklch('0.66 0.115 126'); S.sheet(n, rings, (i, j) => { const a = i / n * 6.28318, r = radius * Math.pow(j / rings, 2.2), x = Math.sin(a) * r, z = Math.cos(a) * r, k = clamp(worn(x, z) + 0.25 * noise3(x * 2.1, z * 2.1, seed, 83), 0, 1); return [[x, H(x, z), z], x / T, -z / T, [mix(sod[0], soil[0], k), mix(sod[1], soil[1], k), mix(sod[2], soil[2], k)]]; }, true);
  const r = stream(seed * 401); if (path) for (let z = D / 2 + 0.80, k = 0; z < 11; k++) { const dep = r.range(0.30, 0.46); let x = pathX(z) - 0.68; const x9 = pathX(z) + 0.68; while (x < x9 - 0.14) { const w = Math.min(r.range(0.30, 0.62), x9 - x); const F = frame([x + 0.012, H(x, z) - 0.015, z + dep / 2 + r.range(-0.02, 0.02)], [1, 0, r.range(-0.06, 0.06)], [0, 0, -1]); stone(b, 'stone', set.stone, F, 0, 0, w - 0.03, dep - 0.03, 0.045 + r.range(-0.008, 0.008), k * 40 + Math.round(x * 10), { back: 0.03, power: 5, rough: 0.012 }); x += w; } z += dep; }
  if (grass > 0) { const G = b.slot('plain'), greens = ['0.52 0.11 128', '0.58 0.12 122', '0.46 0.10 134', '0.66 0.10 112'].map(oklch), N = Math.round((b.lod === 'near' ? 70000 : 8000) * grass); for (let i = 0; i < N; i++) { const a = r.next() * 6.2832, d = Math.pow(r.next(), 0.72) * turf, x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < W / 2 + 0.09 && Math.abs(z) < D / 2 + 0.09) continue; if (house.annex) { const q = house.annex, s = q.side === 'left' ? -1 : 1, u = (x * s - W / 2); if (u > -0.1 && u < q.w + 0.09 && Math.abs(z - (q.z ?? -0.35)) < q.d / 2 + 0.09) continue; } const k = worn(x, z); if (r.next() < k * 1.02) continue; const tall = r.range(0.04, 0.10) * (1 + 0.8 * Math.max(0, noise3(x * 0.6, z * 0.6, seed, 84))) * (1 - 0.6 * k), w = r.range(0.004, 0.008) * (1 + d * 0.07), t = r.next() * 6.283, lx = Math.sin(t) * tall * 0.45, lz = Math.cos(t) * tall * 0.45, px = Math.cos(t) * w, pz = -Math.sin(t) * w, y = H(x, z) - 0.01, c = mul(r.pick(greens), r.range(0.75, 1.15)), nn = unit([lx * 2, 0.9, lz * 2]), f = G.n; G.v([x - px, y, z - pz], nn, 0, 0, mul(c, 0.45)); G.v([x + px, y, z + pz], nn, 0, 0, mul(c, 0.45)); G.v([x - px * 0.7 + lx * 0.4, y + tall * 0.6, z - pz * 0.7 + lz * 0.4], nn, 0, 0, mul(c, 0.85)); G.v([x + px * 0.7 + lx * 0.4, y + tall * 0.6, z + pz * 0.7 + lz * 0.4], nn, 0, 0, mul(c, 0.85)); G.v([x + lx, y + tall, z + lz], nn, 0, 0, mul(c, 1.15)); G.tri(f, f + 1, f + 3); G.tri(f, f + 3, f + 2); G.tri(f + 2, f + 3, f + 4); } }
  return { H, pathX };
}
