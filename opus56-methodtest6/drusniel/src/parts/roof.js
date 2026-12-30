import { stream, noise3, hash3 } from '../core/hash.js';
import { add, mul, sub, unit, cross, mix, clamp, frame, WHITE } from './geo.js';
import { roofLattice, roofProfile } from './lattice.js';
import { beam } from './wood.js';
import { snowCover } from './masonry.js';

/**
 * One slope. F: x along the eaves, y up the slope, h out of it. bend(x, y): how far the slope leaves its plane.
 * near: each tile a solid, laid where the map draws that same tile. middle: stepped courses. far: a sheet.
 */
export function tiledSlope(b, slot, surface, F, { width, length, bend = () => 0, seed = 1, tint = WHITE, from = 0 }) {
  const S = b.slot(slot), L = roofLattice(surface), s = L.s, { cw, ch } = L, rnd = stream(seed * 71 + 5), i0 = Math.floor(rnd.next() * L.C), r0 = Math.floor(rnd.next() * L.R / 2) * 2, near = b.lod === 'near', uvOf = (x, y) => [(x / cw + i0) / L.C, (y / ch + r0) / L.R], th = s.thickness, wavy = s.profile > 0.5, clayTint = (x, y) => { const k = 1 + 0.10 * noise3(x * 0.55, y * 0.55, seed, 51), g = 1 - 0.13 * Math.max(0, noise3(x * 0.9, y * 0.35, seed + 9, 52)); return [tint[0] * k * g, tint[1] * k * g * 1.005, tint[2] * k * g * 1.02]; };
  const courses = Math.ceil(length / ch + 0.4), P = (x, y, h) => F.p(x, y, h + bend(x, y));
  if (!near) { const nx = wavy && b.lod === 'middle' ? Math.ceil(width / cw) * 6 : Math.max(2, Math.ceil(width / 0.6)); if (b.lod === 'far') { S.sheet(nx > 40 ? 12 : nx, 8, (i, j) => { const n = nx > 40 ? 12 : nx, x = width * i / n, y = length * j / 8; return [P(x, y, th), ...uvOf(x, y), clayTint(x, y)]; }); return; }
    for (let r = 0; r < courses; r++) { const y0 = r * ch, y1 = Math.min(length, (r + 1.05) * ch); if (y1 <= y0) break; const prof = (x) => (wavy ? s.profileHeight * (roofProfile(((x / cw) % 1 + 1) % 1) - 0.35) : 0); S.sheet(nx, 1, (i, j) => { const x = width * i / nx, y = j ? y1 : y0; return [P(x, y, th * (j ? 1 : 2) + prof(x)), ...uvOf(x, y + (j ? 0 : 0.004)), clayTint(x, y)]; }); S.sheet(nx, 1, (i, j) => { const x = width * i / nx; return [P(x, y0, (j ? th * 2 : 0) + prof(x)), ...uvOf(x, y0 + 0.012), mul(clayTint(x, y0), 0.85)]; }); }
    return; }
  const nx = wavy ? 14 : 8, inset = 0.0035;
  for (let r = 0; r < courses; r++) for (let i = -1; ; i++) {
    const u = L.unit(i + i0, r + r0), x0 = (u.a - i0) * cw + s.gap / 2, x1 = (u.b - i0) * cw - s.gap / 2; if (x0 >= width - 0.02) break; if (x1 <= 0.02) continue;
    const w = x1 - x0, own = hash3(i + 500, r + 500, 88, seed), a = clamp(x0, 0, width), e = clamp(x1, 0, width); if (e - a < 0.025) continue; const yb = (r + u.slip) * ch, extra = r === 0 ? 0.02 : 0; const lift = own[0] * 0.004 + (own[1] > 0.965 ? 0.010 : 0), c = mul(clayTint((a + e) / 2, yb), 1 + (own[2] - 0.5) * 0.14);
    const tail = (sx) => s.tailRound * w * 0.5 * (1 - Math.sqrt(Math.max(1e-4, 1 - sx * sx * 0.98)));
    const at = (x, k) => { const sx = clamp((x - x0) / w * 2 - 1, -1, 1), y = k ? Math.min(length, yb + ch * 1.22) : yb + tail(sx) - extra, t = (y - yb) / ch; const z = th + th * (1 - t) + (wavy ? s.profileHeight * (roofProfile((sx + 1) / 2) - 0.35) : 0) + s.cup * (1 - sx * sx) + s.tilt * 2 * u.tilt[0] * 2 * sx + (lift + s.tilt * 2 * u.tilt[1]) * (1 - t); return [x, y, z]; };
    if (yb + ch * 0.2 > length) continue;
    const tex = (x, y, k) => uvOf(clamp(x, x0 + inset, x1 - inset), k ? y : y + inset + 0.001);
    const top = S.n, X = Array.from({ length: nx + 1 }, (_, q) => mix(a, e, q / nx));
    const N = (x) => { const d = 0.004, p = at(clamp(x - d, x0, x1), 1), q = at(clamp(x + d, x0, x1), 1), dh = (q[2] - p[2]) / Math.max(1e-5, q[0] - p[0]); return unit(F.d(-dh, th / ch, 1)); };
    for (const k of [0, 1]) for (const x of X) { const [px, py, pz] = at(x, k); S.v(P(px, py, pz), N(x), ...tex(px, py, k), c); }
    for (let q = 0; q < nx; q++) S.quad(top + q, top + q + 1, top + nx + 2 + q, top + nx + 1 + q);
    // The tail's thickness, rounded a little at its upper edge.
    const lip = S.n, br = Math.min(0.004, th * 0.4), dark = mul(c, 0.86);
    X.forEach((x, q) => { const [px, py, pz] = at(x, 0), n1 = at(clamp(x + 0.004, x0, x1), 0), n0 = at(clamp(x - 0.004, x0, x1), 0), sl = (n1[1] - n0[1]) / Math.max(1e-5, n1[0] - n0[0]), out = unit([sl, -1, 0]), [tu, tv] = tex(px, py, 0); const nTop = N(x), nOut = F.d(out[0], out[1], 0); S.v(P(px, py, pz), nTop, tu, tv, c); S.v(P(px + out[0] * br * 0.7, py + out[1] * br * 0.7, pz - br * 0.3), unit(add(nTop, nOut)), tu, tv, c); S.v(P(px + out[0] * br, py + out[1] * br, pz - br), nOut, tu, tv, c); S.v(P(px + out[0] * br, py + out[1] * br, pz - th * 1.05), nOut, tu, tv + 0.002, dark); });
    for (let q = 0; q < nx; q++) for (let k = 0; k < 3; k++) { const v = lip + q * 4 + k; S.quad(v + 1, v + 5, v + 4, v); }
    for (const side of [0, 1]) { const x = side ? e : a, f = S.n, n = F.d(side ? 1 : -1, 0, 0); for (const k of [0, 1]) { const p = at(x, k), [tu, tv] = tex(p[0], p[1], k); S.v(P(...p), n, tu, tv, c); S.v(P(p[0], p[1], p[2] - th * 1.05), n, tu, tv, dark); } side ? S.quad(f + 1, f + 3, f + 2, f) : S.quad(f + 1, f, f + 2, f + 3); }
  }
}

/** Half-round caps along a line, each lapping the next. Their clay comes from the larger-scale `cap` map. */
export function ridgeCaps(b, slot, surface, points, { radius = 0.115, size = 0.34, seed = 1, tint = WHITE, up = [0, 1, 0], slope = 1, mortar = null }) {
  const S = b.slot(slot), L = roofLattice(surface), rnd = stream(seed * 19 + 2), near = b.lod === 'near', seg = near ? 12 : 6; const total = points.length - 1, at = (d) => { let i = 0, k = d; for (; i < total - 1; i++) { const l = Math.hypot(...sub(points[i + 1], points[i])); if (k <= l) break; k -= l; } const l = Math.hypot(...sub(points[i + 1], points[i])); return add(points[i], mul(sub(points[i + 1], points[i]), k / l)); };
  const edge = 0.022 - radius * slope * 0.92, high = (0.022 + radius * 0.36 - edge) / (1 - Math.cos(1.45)); // the foot of a cap rests on the tiles, whatever the pitch
  if (mortar) { const M = b.slot('plaster'), T = mortar.tileMetres, hw = radius * 0.90, lo = edge - 0.10, hi = edge + 0.03, X = [0, 0, 1]; for (const side of [-1, 1]) M.sheet(points.length - 1, 1, (i, j) => { const p = points[i]; return [[p[0], p[1] + (j ? hi : lo), p[2] + side * hw], p[0] / T, (j ? hi : lo) / T + 0.3, [0.62, 0.58, 0.52]]; }, side < 0);
    for (const end of [0, total]) { const p = points[end], k = M.n, dir = end ? 1 : -1, ring = Array.from({ length: seg + 1 }, (_, j) => { const a = mix(-1.45, 1.45, j / seg); return [Math.sin(a) * radius * 0.97, edge + (Math.cos(a) - Math.cos(1.45)) * high * 0.96]; }); const at2 = ([z, y]) => [p[0] - dir * 0.012, p[1] + y, z]; M.v(at2([0, edge - 0.02]), [dir, 0, 0], 0.5, 0.5, [0.62, 0.58, 0.52]); for (const r of [[-radius * 0.97, edge - 0.10], ...ring, [radius * 0.97, edge - 0.10]]) M.v(at2(r), [dir, 0, 0], 0.5 + r[0] / T, 0.5 + r[1] / T, [0.62, 0.58, 0.52]); for (let j = 0; j < seg + 2; j++) dir > 0 ? M.tri(k, k + 2 + j, k + 1 + j) : M.tri(k, k + 1 + j, k + 2 + j); } }
  let run = 0; for (let i = 0; i < total; i++) run += Math.hypot(...sub(points[i + 1], points[i])); const n = Math.max(1, Math.round(run / size)), step = run / n;
  for (let i = 0; i < n; i++) { const p = at(i * step), q = at(Math.min(run, (i + 1) * step + (i < n - 1 ? 0.05 : 0))), t = unit(sub(q, p)), X = unit(cross(t, up)), Y = cross(X, t); const u = L.unit(Math.floor(rnd.next() * L.C), Math.floor(rnd.next() * L.R)), ci = Math.floor(rnd.next() * L.C), ri = Math.floor(rnd.next() * L.R), roll = (rnd.next() - 0.5) * 0.10, c = mul(tint, 0.9 + rnd.next() * 0.22), yo = (rnd.next() - 0.5) * 0.008; const a0 = L.edge(ci, ri), a1 = L.edge(ci + 1, ri);
    const ringAt = (k, rad, extra = 0) => (j) => { const ang = mix(-1.45, 1.45, j / seg) + roll, base = k ? q : p; return add(base, add(mul(X, Math.sin(ang) * rad), add(mul(Y, edge + (Math.cos(ang) - Math.cos(1.45)) * high * rad / radius + yo), mul(t, extra)))); };
    const R0 = radius * 1.05, R1 = radius * 0.90, rows = [ringAt(0, R0 - 0.014), ringAt(0, R0 - 0.003, -0.002), ringAt(0, R0, 0.004), ringAt(1, R1)];
    S.sheet(seg, rows.length - 1, (j, k) => [rows[k](j), mix(a0 + (a1 - a0) * 0.12, a1 - (a1 - a0) * 0.12, j / seg) / L.C, (ri + 0.34 + (k > 2 ? 0.5 : 0.01 * k)) / L.R, k ? c : mul(c, 0.45)]); }
}

/** A gable roof over a W by D body whose walls end at `eave`: two slopes, ridge, barge boards, rafters, soffit. */
export function gableRoof(b, set, { W, D, eave, pitch, over = 0.42, verge = 0.32, sag = 0.05, sweep = 0.07, seed = 1, rafters = true, bargeTint = WHITE, tint = WHITE, capTint = WHITE, snow = 0 }) {
  const tan = Math.tan(pitch), cos = Math.cos(pitch), sin = Math.sin(pitch), w = W + 2 * verge, L = (D / 2 + over) / cos, base = 0.10; const bend = (x, y) => -sag * Math.sin(Math.PI * clamp(x / w, 0, 1)) * Math.pow(clamp(y / L, 0, 1), 0.8) + sweep * Math.pow(Math.max(0, 1 - y / (L * 0.42)), 2) + 0.012 * noise3(x * 0.8, y * 0.8, seed, 61);
  const ridgeY = eave + D / 2 * tan, slopes = [frame([-w / 2, eave - over * tan, D / 2 + over], [1, 0, 0], [0, sin, -cos]), frame([w / 2, eave - over * tan, -D / 2 - over], [-1, 0, 0], [0, sin, cos])].map((f) => f.at(0, 0, base));
  slopes.forEach((F, k) => { const flip = (x) => (k ? w - x : x), bd = (x, y) => bend(flip(x), y); tiledSlope(b, 'tile', set.tile, F, { width: w, length: L - 0.01, bend: bd, seed: seed + k, tint }); if (snow) snowCover(b, F, { width: w, length: L, bend: bd, thick: snow, seed: seed + 5, ridge: tan, ridgeBase: base });
    const under = b.slot('beam'), T = set.beam.tileMetres; under.sheet(10, 6, (i, j) => { const x = w * i / 10, y = L * j / 6; return [F.p(x, y, bd(x, y) - 0.012), x / T, y / T, [1.7, 1.62, 1.5]]; }, true); under.sheet(10, 1, (i, j) => { const x = w * i / 10; return [F.p(x, -0.004, bd(x, 0) + (j ? 0.012 : -0.014)), x / T, j * 0.03, [0.7, 0.68, 0.66]]; });
    if (rafters && b.lod !== 'far') { const n = Math.max(3, Math.round(w / 0.62)); for (let i = 0; i <= n; i++) { const x = mix(0.12, w - 0.12, i / n); const line = [0.03, over / cos * 0.5, over / cos + 0.12].map((y) => F.p(x, y, bd(x, y) - 0.012 - 0.055)); beam(b, 'beam', set.beam, line, F.N, 0.075, 0.105, { seed: seed * 31 + i + k * 100, bevel: 0.006 }); } }
    for (const x of [-0.017, w + 0.017]) { const line = Array.from({ length: 9 }, (_, j) => { const y = mix(-0.03, L - 0.02, j / 8); return F.p(x, y, bd(clamp(x, 0, w), clamp(y, 0, L)) - 0.045); }); beam(b, 'trim', set.trim, line, F.N, 0.032, 0.19, { seed: seed + 7 + x + k, bevel: 0.005, tint: bargeTint }); } });
  const crest = Array.from({ length: 13 }, (_, i) => { const x = w * i / 12, y = L; const p = slopes[0].p(x, y, bend(x, y) + 0.030); return [p[0], p[1], 0]; }); ridgeCaps(b, 'cap', set.cap, crest, { seed, tint: capTint, slope: tan, mortar: set.plaster }); const peak = ridgeY + base / cos;
  // A short board hides where the two barge boards meet.
  for (const s of [-1, 1]) beam(b, 'trim', set.trim, [[s * (w / 2 + 0.036), peak - 0.34, 0], [s * (w / 2 + 0.036), peak - 0.015, 0]], [1, 0, 0], 0.17, 0.022, { seed: seed + 91 + s, bevel: 0.005, tint: bargeTint });
  return { ridgeY: ridgeY + base / cos, heightAt: (x, z) => eave + (D / 2 - Math.abs(z)) * tan + (base + bend(x + w / 2, (D / 2 + over - Math.abs(z)) / cos)) / cos };
}

/** A single slope on its own: lean-tos, hoods over doors. o: the lower left corner, seen from outside. */
export function leanRoof(b, set, F0, { width, length, sag = 0.015, seed = 1, bargeTint = WHITE, tint = WHITE, rafterStep = 0.55, rafterReach = 0.5, thick = 0.16, snow = 0 }) {
  const F = F0.at(0, 0, 0.05), bend = (x, y) => -sag * Math.sin(Math.PI * clamp(x / width, 0, 1)) * Math.sin(Math.PI * clamp(y / length, 0, 1)); tiledSlope(b, 'tile', set.tile, F, { width, length, bend, seed, tint }); if (snow) snowCover(b, F, { width, length, bend, thick: snow * 0.75, seed: seed + 5 }); const T = set.beam.tileMetres, U = b.slot('beam'); U.sheet(4, 4, (i, j) => { const x = width * i / 4, y = length * j / 4; return [F.p(x, y, bend(x, y) - 0.012), x / T, y / T, [1.7, 1.62, 1.5]]; }, true); U.sheet(4, 1, (i, j) => { const x = width * i / 4; return [F.p(x, -0.004, (j ? 0.012 : -0.014)), x / T, j * 0.03, [0.7, 0.68, 0.66]]; });
  for (const x of [-0.015, width + 0.015]) beam(b, 'trim', set.trim, [F.p(x, -0.02, -thick * 0.22), F.p(x, length, -thick * 0.22)], F.N, 0.028, thick, { seed: seed + x, bevel: 0.005, tint: bargeTint });
  if (b.lod !== 'far') { const n = Math.max(1, Math.round(width / rafterStep)); for (let i = 0; i <= n; i++) { const x = mix(0.08, width - 0.08, i / n); beam(b, 'beam', set.beam, [F.p(x, 0.02, -0.055), F.p(x, Math.min(length, rafterReach), -0.055)], F.N, 0.06, 0.085, { seed: seed * 7 + i, bevel: 0.005 }); } }
}
