import { stream, noise3 } from '../core/hash.js';
import { add, mul, unit, cross, sub, mix, clamp, smooth, WHITE } from './geo.js';

/** The foot of a rectangular house as one unbroken face with rounded corners: s runs round it, starting at front left. */
export function ringMap(W, D, r) {
  const q = Math.PI / 2 * r, a = W - 2 * r, c = D - 2 * r, total = 2 * (a + c) + 4 * q; const parts = [[a, 0], [q, 1], [c, 0], [q, 1], [a, 0], [q, 1], [c, 0], [q, 1]];
  const start = { front: 0, right: a + q, back: a + q + c + q, left: a + q + c + q + a + q };
  const corner = [[W / 2 - r, D / 2 - r], [W / 2 - r, -D / 2 + r], [-W / 2 + r, -D / 2 + r], [-W / 2 + r, D / 2 - r]];
  const base = (s) => { s = ((s % total) + total) % total; let k = 0; while (k < 7 && s >= parts[k][0]) { s -= parts[k][0]; k++; } const side = k >> 1, ang = [0, 1, 2, 3][side] * Math.PI / 2; const dir = (t) => [Math.sin(t), Math.cos(t)];
    if (parts[k][1]) { const t = ang + s / r, [nx, nz] = dir(t); return [corner[side][0] + nx * r, corner[side][1] + nz * r, nx, nz]; }
    const [nx, nz] = dir(ang), prev = corner[(side + 3) % 4], tx = nz, tz = -nx; return [prev[0] + nx * r + tx * s, prev[1] + nz * r + tz * s, nx, nz]; };
  return { total, r, at: (face, x) => start[face] + x - r, p: (s, y, h) => { const [x, z, nx, nz] = base(s); return [x + nx * h, y, z + nz * h]; }, n: (s) => { const b = base(s); return [b[2], 0, b[3]]; }, corners: [a, a + q, a + q + c, a + 2 * q + c, 2 * a + 2 * q + c, 2 * a + 3 * q + c, 2 * a + 3 * q + 2 * c, total] };
}

/**
 * A rendered wall: one sheet with rounded holes. map(s, y, h) places it; top(s) bounds it.
 * The hand of the plasterer is in the shape itself (`uneven`), so its outline is not a ruled line.
 */
export function renderedWall(b, slot, surface, map, { s0 = 0, s1, y0 = 0, top, openings = [], lines = [], cell = 0.17, uneven = 0.008, round = 0.016, reveal = 0.16, seed = 1, tint = () => WHITE, shift = [0, 0] }) {
  const S = b.slot(slot), T = surface.tileMetres, near = b.lod === 'near'; if (!near) { cell = b.lod === 'middle' ? 0.45 : 1.2; }
  const grid = (lo, hi, marks, step) => { const m = [lo, ...marks.filter((v) => v > lo + 1e-4 && v < hi - 1e-4), hi].sort((a, c) => a - c), out = [lo]; for (let i = 1; i < m.length; i++) { if (m[i] - m[i - 1] < 1e-4) continue; const n = Math.max(1, Math.round((m[i] - m[i - 1]) / step)); for (let k = 1; k <= n; k++) out.push(mix(m[i - 1], m[i], k / n)); } return out; };
  const holes = openings.map((o) => ({ x0: o.x - round, x1: o.x + o.w + round, y0: o.y - round, y1: o.y + o.h + round }));
  const topMin = Math.min(...lines.map(top), top(s0), top(s1)); const xs = grid(s0, s1, [...lines, ...holes.flatMap((h) => [h.x0, h.x1])], cell), ys = grid(y0, topMin, holes.flatMap((h) => [h.y0, h.y1]), cell); const extra = Math.max(...xs.map(top)) > topMin + 0.05 ? Math.ceil((Math.max(...xs.map(top)) - topMin) / cell) : 0;
  const h = (s, y) => { const q = map(s, y, 0); return uneven * (noise3(q[0] * 1.1, q[1] * 1.1, q[2] * 1.1 + seed, 31) + 0.5 * noise3(q[0] * 2.7, q[1] * 2.7, q[2] * 2.7 + seed, 32)); }; const P = (s, y, d = 0) => map(s, y, h(s, y) + d);
  const rows = ys.length + extra, id = [], yAt = (i, j) => (j < ys.length ? ys[j] : mix(topMin, top(xs[i]), (j - ys.length + 1) / extra)); const e = 0.02;
  for (let j = 0; j < rows; j++) for (let i = 0; i < xs.length; i++) { const s = xs[i], y = yAt(i, j), n = unit(cross(sub(P(s + e, y), P(s - e, y)), sub(P(s, y + e), P(s, y - e)))); id.push(S.v(P(s, y), n, s / T + shift[0], y / T + shift[1], tint(P(s, y), s, y))); }
  const inside = (x, y) => holes.some((o) => x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1), W = xs.length;
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < W - 1; i++) { if (j < ys.length - 1 && inside((xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2)) continue; if (Math.abs(yAt(i, j + 1) - yAt(i, j)) + Math.abs(yAt(i + 1, j + 1) - yAt(i + 1, j)) < 1e-5) continue; const a = j * W + i; S.quad(id[a], id[a + 1], id[a + W + 1], id[a + W]); }
  // Round each hole's edge and carry the render into the reveal.
  for (const [k, o] of openings.entries()) { const H = holes[k], X = xs.filter((x) => x >= H.x0 - 1e-6 && x <= H.x1 + 1e-6), Y = ys.filter((y) => y >= H.y0 - 1e-6 && y <= H.y1 + 1e-6); const loop = [...X.map((x) => [x, H.y0]), ...Y.slice(1).map((y) => [H.x1, y]), ...X.slice(0, -1).reverse().map((x) => [x, H.y1]), ...Y.slice(1, -1).reverse().map((y) => [H.x0, y])];
    const steps = near ? [[0, 0], [0.38, 0.076], [0.71, 0.29], [0.92, 0.62], [1, 1]] : [[0, 0], [1, 1]]; const rings = [...steps.map(([f, d]) => [f, -d * round]), [1, -reveal]]; const base = S.n; const n = loop.length;
    for (const [f, d] of rings) for (const [x, y] of loop) { const ix = clamp(x, o.x, o.x + o.w), iy = clamp(y, o.y, o.y + o.h), px = mix(x, ix, f), py = mix(y, iy, f); const inw = [ix - x, iy - y], l = Math.hypot(...inw) || 1; const f2 = d <= -round * 0.99 ? 1 : f; const s = px, wn = unit(cross(sub(P(s + e, py), P(s - e, py)), sub(P(s, py + e), P(s, py - e)))), t = unit(sub(P(s + e, py), P(s - e, py))); const k1 = Math.cos(f2 * Math.PI / 2), k2 = Math.sin(f2 * Math.PI / 2);
      const nn = unit(add(mul(wn, k1), add(mul(t, inw[0] / l * k2), [0, inw[1] / l * k2, 0]))); const dd = Math.min(0, d + round) ; const hold = h(x, y); S.v(map(px, py, hold + d), nn, (px + inw[0] / l * dd * -1) / T + shift[0], (py + inw[1] / l * dd * -1) / T + shift[1], tint(P(px, py), px, py)); }
    for (let r = 0; r < rings.length - 1; r++) for (let i = 0; i < n; i++) { const a = base + r * n + i, c = base + r * n + (i + 1) % n; S.quad(a, c, c + n, a + n); } }
}

/** One dressed or rough stone, rounded like a pillow. F: a face to sit on; x, y, w, h on it; `out` how far it stands proud. */
export function stone(b, slot, surface, F, x, y, w, h, out, seed, { tint = WHITE, power = 6, rough = 0.008, back = 0.06, even = false } = {}) {
  const S = b.slot(slot), near = b.lod === 'near', nx = near ? clamp(Math.round(w / 0.055), 4, 10) : 3, ny = near ? clamp(Math.round(h / 0.055), 4, 8) : 3, T = surface.tileMetres, r = stream(seed), ou = r.next(), ov = r.next(), t = mul(tint, even ? 1 : 0.82 + 0.36 * r.next()), warm = even ? 0 : (r.next() - 0.5) * 0.10, col = [t[0] * (1 + warm), t[1], t[2] * (1 - warm)];
  const ease = (k) => { const a = k * 2 - 1; if (!near) return Math.abs(a) > 0.9 ? Math.sign(a) : Math.sign(a) * 0.80; return Math.sign(a) * (1 - Math.pow(1 - Math.abs(a), 1.8)); }, skew = (r.next() - 0.5) * 0.02;
  S.sheet(nx, ny, (i, j) => { const u = ease(i / nx), v = ease(j / ny), k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), power)), 1 / power) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), power)), 1 / power); const inset = 1 - 0.05 * (1 - k); const px = x + w * (0.5 + u * 0.5 * inset) + skew * v, py = y + h * (0.5 + v * 0.5 * inset); const n = rough * (noise3(px * 9, py * 9, seed, 41) + 0.6 * noise3(px * 21, py * 21, seed, 42)); const side = (out + back) * (1 - k), U4 = u ** 4, V4 = v ** 4, wu = U4 / (U4 + V4 + 1e-6); return [F.p(px + n, py + n * 0.7, -back + (out + back) * k + n * k), (px + Math.sign(u) * side * wu) / T + ou, (py + Math.sign(v) * side * (1 - wu)) / T + ov, col]; });
}

/** Courses of stones along a face. */
export function stoneCourse(b, slot, surface, F, { width, courses = [0.26, 0.24], out = 0.07, seed = 1, tint = WHITE, holes = [], mean = 0.42 }) {
  const r = stream(seed * 53 + 1); let y = 0;
  for (const [k, ch] of courses.entries()) { let x = 0; while (x < width - 1e-3) { let w = mean * r.range(0.62, 1.45); if (width - x - w < mean * 0.5) w = width - x; if (!holes.some((o) => x + w > o.x + 0.02 && x < o.x + o.w - 0.02 && y + ch > o.y + 0.02 && y < o.y + o.h)) stone(b, slot, surface, F, x + 0.005, y + 0.004, w - 0.010, ch - 0.008 + r.range(-0.008, 0.008), out + r.range(-0.012, 0.014), seed * 1000 + k * 100 + Math.round(x * 37), { tint }); x += w; } y += ch; }
}

/** Snow lying on a slope: rounded at its edges, hanging a little over the eaves. ridge: tan of the pitch where two slopes meet. */
export function snowCover(b, F, { width, length, bend = () => 0, thick = 0.18, base = 0.02, seed = 1, ridge = 0, mirror = false }) {
  const S = b.slot('snow'), near = b.lod === 'near', cell = near ? 0.16 : b.lod === 'middle' ? 0.7 : 2.5, R = thick * 1.1, lip = near ? [0, 0.02, 0.10, 0.28, 0.6, 1] : [0, 0.12, 1];
  const line = (lo, hi, both, step = cell) => { const a = lip.map((k) => lo + k * R), e = both ? lip.map((k) => hi - k * R).reverse() : [hi], n = Math.max(1, Math.round((e[0] - a[a.length - 1]) / step)), m = []; for (let i = 1; i < n; i++) m.push(mix(a[a.length - 1], e[0], i / n)); return [...a, ...m, ...e]; };
  const X = line(-0.03, width + 0.03, true), Y = line(-0.05, length, !ridge, Math.min(cell, 0.55)) /* close enough up the slope to follow its sweep */, dome = (d) => Math.sqrt(Math.max(0, 1 - Math.pow(1 - clamp(d / R, 0, 1), 2)));
  const point = (i, j) => { const x = X[i], y = Y[j], k = dome(x + 0.03) * dome(width + 0.03 - x) * dome(y + 0.05) * (ridge ? 1 : dome(length - y)); const o = mirror ? width - x : x; /* both sides of a ridge must agree on how deep the snow is there */ const h = thick * (1 + 0.28 * noise3(o * 0.55, y * 0.55, seed, 91) + 0.17 * noise3(o * 1.7, y * 1.9, seed, 92) + 0.05 * noise3(o * 5.3, y * 4.1, seed, 94)) * k; const edge = 0.03 * noise3(o * 1.9, seed, y * 1.9, 93), sag = Math.sin(Math.PI * Math.min(1, k)) * 0.035 * smooth(R, 0, y + 0.05); return [F.p(x + (x < R ? 1 : x > width - R ? -1 : 0) * edge, y - sag + edge * smooth(R, 0, y) + (ridge ? (h + base + bend(clamp(x, 0, width), length)) * ridge * smooth(length - 0.5, length, y) : 0), base + bend(clamp(x, 0, width), clamp(y, 0, length)) + h), x, y, WHITE]; }; S.sheet(X.length - 1, Y.length - 1, point);
  // Snow hangs a little over the eaves, so it has an underside there.
  S.sheet(X.length - 1, 1, (i, j) => (j ? [F.p(X[i], 0.12, 0.004 + bend(clamp(X[i], 0, width), 0.12)), X[i], 0.12, [0.8, 0.8, 0.8]] : [...point(i, 0).slice(0, 3), [0.8, 0.8, 0.8]]), true);
}

/** Snow on a small ledge: from (x0) to (x1) along a wall, at height y, between h0 and h1 out of it. */
export function snowPad(b, F, x0, x1, y, h0, h1, { thick = 0.07, seed = 1 } = {}) { const G = { X: F.X, Y: mul(F.N, -1) }, o = F.p(x0, y, h1), N = cross(G.X, G.Y); stone(b, 'snow', { tileMetres: 1 }, { p: (x, z, h = 0) => add(o, add(mul(G.X, x), add(mul(G.Y, z), mul(N, h)))) }, 0, 0, x1 - x0, h1 - h0, thick, seed, { power: 5, back: 0.01, rough: 0.006, tint: [1, 1, 1], even: true }); }
