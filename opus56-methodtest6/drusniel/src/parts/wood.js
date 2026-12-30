import { stream, noise3 } from '../core/hash.js';
import { add, mul, sub, unit, cross, len, mix, clamp, WHITE } from './geo.js';
import { boardLattice } from './lattice.js';

/** A bevelled bar along a line of points. `up` fixes its roll. Faces take boards from the map at random, grain along the bar. */
export function beam(b, slot, surface, points, up, w, d, { seed = 1, bevel = 0.008, tint = WHITE, wobble = 0, step = 0.35, caps = true } = {}) {
  const S = b.slot(slot), L = boardLattice(surface), rnd = stream(seed * 131 + 7), far = b.lod !== 'near';
  if (points.length === 2) { const n = Math.max(1, Math.round(len(sub(points[1], points[0])) / step)); if (!far || wobble > 0) points = Array.from({ length: n + 1 }, (_, i) => add(points[0], mul(sub(points[1], points[0]), i / n))); }
  const bv = Math.min(bevel, w * 0.3, d * 0.3), hw = w / 2, hd = d / 2;
  // Corner points round the section, each belonging to two of the four faces.
  const ring = far ? [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]] : [[-hw + bv, -hd], [hw - bv, -hd], [hw, -hd + bv], [hw, hd - bv], [hw - bv, hd], [-hw + bv, hd], [-hw, hd - bv], [-hw, -hd + bv]];
  const faceN = [[0, -1], [1, 0], [0, 1], [-1, 0]], cols = faceN.map(() => Math.floor(rnd.next() * L.C)), vo = faceN.map(() => rnd.next()), uo = rnd.next();
  const frames = points.map((p, i) => { const t = unit(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)])); let X = cross(up, t); if (len(X) < 1e-3) X = cross(Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], t); X = unit(X); return { p, t, X, Y: cross(t, X) }; });
  let run = 0; const along = points.map((p, i) => (i ? (run += len(sub(p, points[i - 1]))) : 0));
  const wob = (i, k) => wobble * noise3(along[i] * 1.7, k * 3.1, seed * 0.37, 5);
  const place = (i, q) => { const f = frames[i], x = q[0] + wob(i, 0) + q[0] * 6 * wob(i, 2), y = q[1] + wob(i, 1) + q[1] * 6 * wob(i, 3); return add(f.p, add(mul(f.X, x), mul(f.Y, y))); };
  const uvOf = (f, q, i) => { const wide = f % 2 ? d : w, c = f % 2 ? q[1] : q[0], a = L.edge(cols[f]), e = L.edge(cols[f] + 1), span = Math.min(1, wide / ((e - a) * L.cw)) * 0.86; const u = (a + (e - a) * (0.5 + (c / wide) * span + (1 - span / 0.86) * (uo - 0.5) * 0.7)) / L.C, v = along[i] / L.T + vo[f]; return L.across ? [v, u] : [u, v]; };
  const strip = (f, q0, q1, n0, n1) => { const first = S.n; for (let i = 0; i < points.length; i++) { const F = frames[i]; for (const [q, n] of [[q0, n0], [q1, n1]]) { const [u, v] = uvOf(f, q, i); S.v(place(i, q), add(mul(F.X, n[0]), mul(F.Y, n[1])), u, v, tint); } } for (let i = 0; i < points.length - 1; i++) { const a = first + i * 2; S.quad(a, a + 1, a + 3, a + 2); } };
  const k = ring.length; for (let j = 0; j < k; j++) { const q0 = ring[j], q1 = ring[(j + 1) % k]; if (far) strip(j, q0, q1, faceN[j], faceN[j]); else { const f = j >> 1; if (j % 2) strip(f, q0, q1, faceN[f], faceN[(f + 1) % 4]); else strip(f, q0, q1, faceN[f], faceN[f]); } }
  if (caps) for (const end of [0, points.length - 1]) { const F = frames[end], n = mul(F.t, end ? 1 : -1), first = S.n; for (const q of ring) { const a = L.edge(cols[0]), e = L.edge(cols[0] + 1), u = (a + (e - a) * (0.5 + q[0] / w * 0.4)) / L.C, v = vo[0] + q[1] / L.T * 0.3; S.v(place(end, q), n, L.across ? v : u, L.across ? u : v, mul(tint, 0.82)); } for (let j = 1; j < k - 1; j++) end ? S.tri(first, first + j, first + j + 1) : S.tri(first, first + j + 1, first + j); }
}

/** One board: section across, stations along. ends(c) gives where it starts and stops at each point across. */
function board(S, L, col, F, { x0, x1, ends, lift, thick, tint, bevel, shift, lap = 0, step = 0.28, plain = false }) {
  const w = x1 - x0; if (w < 0.012) return; const bv = Math.min(bevel, w * 0.25), a = L.edge(col), e = L.edge(col + 1), full = (e - a) * L.cw, m = Math.min(0.006, w * 0.1);
  const slope = (c) => lift + lap * (0.5 - (c - x0) / w);
  const sec = plain ? [[x0, 0, 0], [x1, 0, 0]] : [[x0, -thick, -1], [x0, -bv, -1], [x0 + bv, 0, 0], [x1 - bv, 0, 0], [x1, -bv, 1], [x1, -thick, 1]];
  const mid = ends((x0 + x1) / 2); if (!(mid[1] - mid[0] > 0.01)) return; const n = Math.max(1, Math.round((mid[1] - mid[0]) / step)), first = S.n, k = sec.length;
  const P = (c, y, h) => (L.across ? F.p(y, c, h) : F.p(c, y, h)), D = (s, h) => (L.across ? F.d(0, s, h) : F.d(s, 0, h));
  const uv = (c, y, h = 0) => { const deep = Math.max(0, -h - bv), cc = clamp(m + (c - x0) * (1 - 2 * m / w) + (c < (x0 + x1) / 2 ? deep : -deep), m, w - m); /* a flank borrows the strip just inside the edge, so its grain is not one smeared column */ const u = (a + Math.min(e - a, (cc + (full - w) * 0.5 * (w < full * 0.9 ? 1 : 0)) / L.cw)) / L.C, v = y / L.T + shift; return L.across ? [v, u] : [u, v]; };
  const nf = unit([lap / w, 1, 0]);
  for (let j = 0; j <= n; j++) for (const [c, h, s] of sec) { const [y0, y1] = ends(c), y = mix(y0, y1, j / n), [u, v] = uv(c, y, h); S.v(P(c, y, slope(c) + h), s ? D(s, 0) : D(nf[0], nf[1]), u, v, typeof tint === 'function' ? tint(P(c, y, 0)) : tint); }
  const q = (A, B, C, Dd) => (L.across ? S.quad(A, Dd, C, B) : S.quad(A, B, C, Dd));
  for (let j = 0; j < n; j++) for (let i = 0; i < k - 1; i++) { const A = first + j * k + i; q(A, A + 1, A + k + 1, A + k); }
  if (!plain) for (const j of [0, n]) { const f2 = S.n, nn = L.across ? F.d(j ? 1 : -1, 0, 0) : F.d(0, j ? 1 : -1, 0); for (const [c, h] of sec) { const [y0, y1] = ends(c), [u, v] = uv(c, j ? y1 : y0); S.v(P(c, j ? y1 : y0, slope(c) + h), nn, u, v, mul(typeof tint === 'function' ? tint(P(c, y0, 0)) : tint, 0.7)); } for (let i = 1; i < k - 1; i++) ((j > 0) !== L.across) ? S.tri(f2, f2 + i, f2 + i + 1) : S.tri(f2, f2 + i + 1, f2 + i); }
}

/**
 * Boards over a face. bottom(x) and top(x) bound it (a gable's top is a peak); openings are { x, y, w, h }.
 * near: every board is a solid with its own patch of the map. Otherwise one flat sheet wears the whole map.
 */
export function boardFace(b, slot, surface, F, { width, bottom = () => 0, top, openings = [], seed = 1, tint = WHITE, battens = false, thick = 0.022 }) {
  const S = b.slot(slot), L = boardLattice(surface), rnd = stream(seed * 977 + 3), near = b.lod === 'near'; let peak = 0, low = 1e9; for (let i = 0; i <= 40; i++) { peak = Math.max(peak, top(width * i / 40)); low = Math.min(low, bottom(width * i / 40)); }
  const start = Math.floor(rnd.next() * L.C), nails = surface.shape.nailSpacing || 1;
  // The span a board covers, less the openings it meets.
  const spans = (c0, c1, lo, hi) => { let out = [[lo, hi]]; for (const o of openings) { const [oc0, oc1, o0, o1] = L.across ? [o.y, o.y + o.h, o.x, o.x + o.w] : [o.x, o.x + o.w, o.y, o.y + o.h]; if (c1 <= oc0 + 0.004 || c0 >= oc1 - 0.004) continue; out = out.flatMap(([p, q]) => { const r = []; if (o0 > p) r.push([p, Math.min(q, o0)]); if (o1 < q) r.push([Math.max(p, o1), q]); return r.length || o0 > p || o1 < q ? r : []; }); } return out.filter(([p, q]) => q > p); };
  const reach = L.across ? peak : width, first = L.across ? low : 0;
  const xAt = (y) => { let x0 = 0, x1 = width; while (x0 < width / 2 && top(x0) < y) x0 += 0.01; while (x1 > width / 2 && top(x1) < y) x1 -= 0.01; return [x0, x1]; };
  // Cut the boards where an opening's edge falls inside one, so that no board hangs over a hole.
  const cuts = openings.flatMap((o) => (L.across ? [o.y, o.y + o.h] : [o.x, o.x + o.w]));
  for (let i = 0; i < 4000; i++) {
    const c0 = first + (L.edge(start + i) - L.edge(start)) * L.cw, c1 = first + (L.edge(start + i + 1) - L.edge(start)) * L.cw; if (c0 >= reach) break;
    const g = surface.shape.joint * 0.5, lift = near ? (rnd.next() - 0.5) * 0.005 : 0, shift = Math.floor(rnd.next() * nails) / nails; const parts = [c0, ...cuts.filter((c) => c > c0 + 0.014 && c < c1 - 0.014).sort((p, q) => p - q), Math.min(c1, reach)];
    for (let k = 0; k < parts.length - 1; k++) {
      const a = parts[k], e = parts[k + 1]; const lohi = L.across ? xAt((a + e) / 2) : [bottom((a + e) / 2), top((a + e) / 2)];
      for (const [p, q] of spans(a, e, lohi[0], lohi[1])) {
        const ends = L.across ? (c) => { const [x0, x1] = xAt(c); return [p === lohi[0] ? x0 : p, q === lohi[1] ? x1 : q]; } : (c) => [p === lohi[0] ? bottom(c) : p, q === lohi[1] ? top(c) : q];
        const each = near ? 1 + (rnd.next() - 0.5) * 0.10 : 1; const t = typeof tint === 'function' ? (pp) => mul(tint(pp), each) : mul(tint, each);
        board(S, L, start + i, F, { x0: a + (near && k === 0 ? g : 0), x1: e - (near && k === parts.length - 2 ? g : 0), ends, lift, thick, tint: t, bevel: 0.0035, shift: near ? shift : 0, lap: near ? surface.shape.lap : 0, plain: !near, step: near ? 0.28 : b.lod === 'middle' ? 1.4 : 20 });
      }
    }
    // What shows between two boards is the dark behind them, not the far side of the house.
    if (near && c1 < reach - 0.02) { const lohi = L.across ? xAt(c1) : [bottom(c1), top(c1)]; for (const [p, q] of spans(c1 - 0.005, c1 + 0.005, lohi[0], lohi[1])) if (q - p > 0.02) board(S, L, start + i, F, { x0: c1 - 0.013, x1: c1 + 0.013, ends: () => [p, q], lift: -0.016, thick: 0.01, tint: [0.10, 0.09, 0.09], bevel: 0.001, shift, plain: true, step: 5 }); }
    if (battens && b.lod !== 'far' && !L.across && i > 0) { const c = c0, w = 0.046; for (const [p, q] of spans(c - w / 2, c + w / 2, bottom(c), top(c))) if (c > w && c < width - w) board(S, L, start + i + 4, F, { x0: c - w / 2, x1: c + w / 2, ends: (x) => [p === bottom(c) ? bottom(x) : p, q === top(c) ? top(x) : q], lift: 0.02, thick: 0.02, tint, bevel: 0.004, shift: (shift + 0.5) % 1, plain: false, step: near ? 0.28 : 2 }); }
  }
}
