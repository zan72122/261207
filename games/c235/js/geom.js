// 2D geometry for the chocolate: outlines, molds, crack systems and fragments.
// Shape coordinates are centimetres on the mat: u = world x, v = -world z.
(function () {
  'use strict';
  const CL = window.ClipperLib;
  const K = 1000;
  const TAU = Math.PI * 2;
  const G = {};

  G.rng = function (seed) {
    let s = (seed >>> 0) || 0x9e3779b9;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >>> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  };

  G.area = function (pts) {
    let a = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) a += pts[j].x * pts[i].y - pts[i].x * pts[j].y;
    return a / 2;
  };
  G.perimeter = function (pts) {
    let p = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) p += Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
    return p;
  };
  G.centroid = function (pts) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const f = pts[j].x * pts[i].y - pts[i].x * pts[j].y;
      a += f; cx += (pts[j].x + pts[i].x) * f; cy += (pts[j].y + pts[i].y) * f;
    }
    if (Math.abs(a) < 1e-9) {
      let sx = 0, sy = 0; for (const p of pts) { sx += p.x; sy += p.y; }
      return { x: sx / pts.length, y: sy / pts.length };
    }
    return { x: cx / (3 * a), y: cy / (3 * a) };
  };
  G.bounds = function (pts) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of pts) {
      if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
    }
    return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY, cx: (minX + maxX) / 2, cy: (minY + maxY) / 2 };
  };
  G.pointIn = function (pts, p) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
    }
    return inside;
  };
  G.distSeg = function (p, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    let t = l2 > 0 ? ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  };
  G.distBoundary = function (pts, p) {
    let d = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const e = G.distSeg(p, pts[j], pts[i]);
      if (e < d) d = e;
    }
    return d;
  };
  G.compactness = function (pts) {
    const p = G.perimeter(pts);
    return p > 0 ? 4 * Math.PI * Math.abs(G.area(pts)) / (p * p) : 0;
  };

  G.resample = function (pts, step, closed) {
    if (pts.length < 2) return pts.slice();
    const src = closed ? pts.concat([pts[0]]) : pts;
    const out = [{ x: src[0].x, y: src[0].y }];
    let carry = 0;
    for (let i = 1; i < src.length; i++) {
      const a = src[i - 1], b = src[i];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      let d = step - carry;
      while (d <= len) {
        const t = d / len;
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
        d += step;
      }
      carry = len - (d - step);
    }
    if (closed && out.length > 2) {
      const f = out[0], l = out[out.length - 1];
      if (Math.hypot(f.x - l.x, f.y - l.y) < step * 0.5) out.pop();
    }
    return out;
  };
  G.smoothClosed = function (pts, passes) {
    let cur = pts;
    for (let k = 0; k < passes; k++) {
      const n = cur.length, nx = new Array(n);
      for (let i = 0; i < n; i++) {
        const a = cur[(i - 1 + n) % n], b = cur[i], c = cur[(i + 1) % n];
        nx[i] = { x: (a.x + 2 * b.x + c.x) / 4, y: (a.y + 2 * b.y + c.y) / 4 };
      }
      cur = nx;
    }
    return cur;
  };

  G.toClip = function (pts) { return pts.map(p => ({ X: Math.round(p.x * K), Y: Math.round(p.y * K) })); };
  G.fromClip = function (path) { return path.map(p => ({ x: p.X / K, y: p.Y / K })); };
  G.largest = function (polys) {
    let best = null, ba = 0;
    for (const p of polys) { const a = Math.abs(G.area(p)); if (a > ba) { ba = a; best = p; } }
    return best;
  };
  G.ccw = function (pts) { return G.area(pts) < 0 ? pts.slice().reverse() : pts; };

  G.offset = function (pts, delta) {
    const co = new CL.ClipperOffset(2, 40);
    co.AddPath(G.toClip(pts), CL.JoinType.jtRound, CL.EndType.etClosedPolygon);
    const sol = new CL.Paths();
    co.Execute(sol, delta * K);
    return sol.map(G.fromClip).filter(p => p.length >= 3);
  };
  G.intersect = function (a, b, minArea) {
    const c = new CL.Clipper();
    c.AddPath(G.toClip(a), CL.PolyType.ptSubject, true);
    c.AddPath(G.toClip(b), CL.PolyType.ptClip, true);
    const sol = new CL.Paths();
    c.Execute(CL.ClipType.ctIntersection, sol, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero);
    const m = minArea == null ? 0.02 : minArea;
    return sol.map(G.fromClip).filter(p => p.length >= 3 && G.area(p) > m);
  };
  G.union = function (list) {
    const c = new CL.Clipper();
    for (const p of list) c.AddPath(G.toClip(p), CL.PolyType.ptSubject, true);
    const sol = new CL.Paths();
    c.Execute(CL.ClipType.ctUnion, sol, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero);
    return sol.map(G.fromClip).filter(p => p.length >= 3);
  };

  G.circlePoly = function (cx, cy, r, n) {
    const out = [];
    n = n || 48;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; out.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }); }
    return out;
  };
  G.starPoly = function (cx, cy, R, r, n) {
    const out = [];
    for (let i = 0; i < n * 2; i++) {
      const a = Math.PI / 2 + i / (n * 2) * TAU, rr = i % 2 ? r : R;
      out.push({ x: cx + Math.cos(a) * rr, y: cy + Math.sin(a) * rr });
    }
    return out;
  };
  G.bearPoly = function (cx, cy, s) {
    const head = G.circlePoly(cx, cy - 0.3 * s, 4.7 * s, 56);
    const earL = G.circlePoly(cx - 3.7 * s, cy + 3.5 * s, 1.95 * s, 32);
    const earR = G.circlePoly(cx + 3.7 * s, cy + 3.5 * s, 1.95 * s, 32);
    return G.ccw(G.largest(G.union([head, earL, earR])));
  };

  // A finger stroke becomes a clean, simple, counter-clockwise outline.
  G.cleanLoop = function (raw, minArea) {
    if (!raw || raw.length < 4) return null;
    let pts = G.resample(raw, 0.3, false);
    if (pts.length < 10) return null;
    pts = G.smoothClosed(pts, 2);
    const simp = CL.Clipper.SimplifyPolygon(G.toClip(pts), CL.PolyFillType.pftNonZero).map(G.fromClip);
    let poly = G.largest(simp);
    if (!poly) return null;
    // morphological opening removes hair-thin spikes the mold could not hold
    const shrunk = G.largest(G.offset(poly, -0.32));
    if (!shrunk) return null;
    poly = G.largest(G.offset(shrunk, 0.32));
    if (!poly) return null;
    poly = G.ccw(poly);
    poly = G.resample(poly, 0.38, true);
    poly = G.smoothClosed(poly, 1);
    if (poly.length < 8 || G.area(poly) < (minArea || 6)) return null;
    return poly;
  };

  G.rayLen = function (pts, P, ang) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let best = Infinity;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[j], b = pts[i];
      const ex = b.x - a.x, ey = b.y - a.y;
      const den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-12) continue;
      const wx = a.x - P.x, wy = a.y - P.y;
      const t = (wx * ey - wy * ex) / den;
      const s = (wx * dy - wy * dx) / den;
      if (t > 1e-6 && s >= 0 && s <= 1 && t < best) best = t;
    }
    return best === Infinity ? 0 : best;
  };

  function angDist(a, b) {
    let d = Math.abs(a - b) % TAU;
    return d > Math.PI ? TAU - d : d;
  }
  G.angDist = angDist;

  // Crack rays radiate from the pressed point and head for the nearest walls of
  // the drawn shape, so narrow necks snap across and broad middles break into wedges.
  G.crackSystem = function (shape, P, o) {
    const N = 90;
    const L = new Array(N);
    for (let i = 0; i < N; i++) L[i] = G.rayLen(shape, P, i / N * TAU);
    const cand = [];
    for (let i = 0; i < N; i++) {
      let isMin = true;
      for (let k = 1; k <= 3 && isMin; k++) {
        if (L[(i + k) % N] < L[i] - 1e-7 || L[(i - k + N) % N] < L[i] - 1e-7) isMin = false;
      }
      if (isMin && L[i] > 0) cand.push(i);
    }
    cand.sort((a, b) => L[a] - L[b]);
    const maxRays = o.maxRays;
    const minSep = Math.max(0.62, TAU / maxRays * 0.72);
    const Lmin = cand.length ? L[cand[0]] : Math.min.apply(null, L);
    const chosen = [];
    for (const i of cand) {
      if (chosen.length >= maxRays) break;
      if (chosen.length >= 2 && L[i] > Lmin * o.ratio) break;
      const a = i / N * TAU;
      if (chosen.some(c => angDist(c.ang, a) < minSep)) continue;
      chosen.push({ ang: a, kind: 'wall' });
    }
    const sortedL = L.slice().sort((a, b) => a - b);
    const medianL = sortedL[N >> 1] || 1;
    const centrality = Lmin / medianL;
    let chip = false;
    if (chosen.length === 1 && centrality < 0.4) {
      // only one near wall: a small chip snaps off between two rays
      const a0 = chosen[0].ang;
      chosen.length = 0;
      chosen.push({ ang: a0 - 1.05, kind: 'chip' }, { ang: a0 + 1.05, kind: 'chip' });
      chip = true;
    }
    const narrow = !chip && Lmin < 0.16 * Math.sqrt(Math.abs(G.area(shape)));
    const target = chip || narrow ? 2 : centrality > 0.62 ? maxRays : centrality > 0.38 ? Math.min(3, maxRays) : 2;
    if (!chip && chosen.length === 1 && target > 2) {
      const a0 = chosen[0].ang, jr = G.rng((o.seed || 1) * 7 + 3);
      for (let j = 1; j < target; j++) chosen.push({ ang: a0 + j / target * TAU + (jr() - 0.5) * 0.3, kind: 'fill' });
    }
    const maxL = Math.max.apply(null, L);
    let attracted = 0;
    for (const q of (o.attractors || [])) {
      if (attracted >= 2) break;
      const dq = Math.hypot(q.x - P.x, q.y - P.y);
      if (dq < 0.4 || dq > maxL * 0.8) continue;
      const a = Math.atan2(q.y - P.y, q.x - P.x);
      if (chosen.some(c => angDist(c.ang, a) < 0.42)) continue;
      chosen.push({ ang: a, kind: 'shard' });
      attracted++;
    }
    if (chosen.length < 2) chosen.push({ ang: (chosen.length ? chosen[0].ang : 0) + Math.PI, kind: 'fill' });
    const norm = a => ((a % TAU) + TAU) % TAU;
    chosen.forEach(c => { c.ang = norm(c.ang); });
    chosen.sort((a, b) => a.ang - b.ang);
    const gapLimit = chip || narrow ? 4.5 : 3.6;
    for (let guard = 0; guard < 8; guard++) {
      let gi = -1, gap = 0;
      for (let k = 0; k < chosen.length; k++) {
        const a = chosen[k].ang, b = k + 1 < chosen.length ? chosen[k + 1].ang : chosen[0].ang + TAU;
        if (b - a > gap) { gap = b - a; gi = k; }
      }
      if (gap <= gapLimit && chosen.length >= target) break;
      const a = chosen[gi].ang;
      chosen.push({ ang: norm(a + gap / 2), kind: 'fill' });
      chosen.sort((x, y) => x.ang - y.ang);
    }
    const rnd = G.rng(o.seed || 1);
    const rough = o.rough || 0.2;
    const rays = chosen.map(c => {
      const len = G.rayLen(shape, P, c.ang);
      const dx = Math.cos(c.ang), dy = Math.sin(c.ang), nx = -dy, ny = dx;
      const f1 = 1.3 + rnd() * 1.6, f2 = 3.1 + rnd() * 2.7, p1 = rnd() * TAU, p2 = rnd() * TAU;
      const jag = maxL + 1.5;
      const n = Math.max(3, Math.ceil(jag / 0.32));
      const pts = [{ x: P.x, y: P.y }];
      for (let i = 1; i <= n; i++) {
        const s = i / n * jag;
        const taper = Math.min(1, s / 0.9);
        const off = rough * taper * (0.65 * Math.sin(f1 * s + p1) + 0.35 * Math.sin(f2 * s + p2) + (rnd() - 0.5) * 0.5);
        pts.push({ x: P.x + dx * s + nx * off, y: P.y + dy * s + ny * off });
      }
      pts.push({ x: P.x + dx * 600, y: P.y + dy * 600 });
      return { ang: c.ang, len, kind: c.kind, pts };
    });
    const wedges = [];
    for (let k = 0; k < rays.length; k++) {
      const r1 = rays[k], r2 = rays[(k + 1) % rays.length];
      let a1 = r1.ang, a2 = r2.ang;
      if (a2 <= a1) a2 += TAU;
      const poly = r1.pts.slice();
      const steps = Math.max(2, Math.ceil((a2 - a1) / 0.17));
      for (let i = 1; i < steps; i++) {
        const a = a1 + (a2 - a1) * i / steps;
        poly.push({ x: P.x + Math.cos(a) * 600, y: P.y + Math.sin(a) * 600 });
      }
      for (let i = r2.pts.length - 1; i >= 1; i--) poly.push(r2.pts[i]);
      wedges.push(poly);
    }
    return { P: { x: P.x, y: P.y }, rays, wedges, chip, narrow, Lmin, maxL, centrality };
  };

  // Cut the chocolate by every recorded crack system.
  G.fragment = function (shape, systems) {
    let pieces = [shape];
    for (const sys of systems) {
      const next = [];
      for (const pc of pieces) {
        for (const w of sys.wedges) {
          for (const r of G.intersect(pc, w, 0.06)) next.push(r);
        }
      }
      pieces = next;
    }
    return pieces.map(G.ccw);
  };

  G.halfClip = function (poly, nx, ny, c) {
    // keep points with nx*x + ny*y <= c
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const da = nx * a.x + ny * a.y - c, db = nx * b.x + ny * b.y - c;
      if (da <= 0) out.push(a);
      if ((da <= 0) !== (db <= 0)) {
        const t = da / (da - db);
        out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      }
    }
    return out;
  };

  // Over-pressing powders every piece into Voronoi crumbs.
  G.crumble = function (pieces, rnd, cellArea, cap) {
    const out = [];
    for (const pc of pieces) {
      const A = Math.abs(G.area(pc));
      const n = Math.max(2, Math.min(9, Math.round(A / cellArea)));
      const b = G.bounds(pc);
      const seeds = [];
      for (let g = 0; g < 200 && seeds.length < n; g++) {
        const s = { x: b.minX + rnd() * b.w, y: b.minY + rnd() * b.h };
        if (G.pointIn(pc, s)) seeds.push(s);
      }
      if (seeds.length < 2) { out.push(pc); continue; }
      for (let i = 0; i < seeds.length; i++) {
        let cell = [
          { x: b.minX - 1, y: b.minY - 1 }, { x: b.maxX + 1, y: b.minY - 1 },
          { x: b.maxX + 1, y: b.maxY + 1 }, { x: b.minX - 1, y: b.maxY + 1 }];
        for (let j = 0; j < seeds.length && cell.length >= 3; j++) {
          if (i === j) continue;
          const si = seeds[i], sj = seeds[j];
          const nx = sj.x - si.x, ny = sj.y - si.y;
          const c = nx * (si.x + sj.x) / 2 + ny * (si.y + sj.y) / 2;
          cell = G.halfClip(cell, nx, ny, c);
        }
        if (cell.length < 3) continue;
        for (const r of G.intersect(pc, cell, 0.03)) out.push(G.ccw(r));
      }
      if (out.length >= cap) break;
    }
    return out.slice(0, cap);
  };

  // Douglas–Peucker, then the sharpest convex corner (radians) of a piece.
  G.simplify = function (pts, tol) {
    if (pts.length < 4) return pts.slice();
    const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
    const st = [[0, pts.length - 1]];
    while (st.length) {
      const [a, b] = st.pop();
      let md = 0, mi = -1;
      for (let i = a + 1; i < b; i++) { const d = G.distSeg(pts[i], pts[a], pts[b]); if (d > md) { md = d; mi = i; } }
      if (md > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
    }
    return pts.filter((p, i) => keep[i]);
  };
  G.minCorner = function (poly) {
    const A = Math.abs(G.area(poly));
    // split the loop at its farthest pair so the simplification sees both halves
    let far = 0, fi = 0;
    for (let i = 0; i < poly.length; i++) { const d = Math.hypot(poly[i].x - poly[0].x, poly[i].y - poly[0].y); if (d > far) { far = d; fi = i; } }
    const tol = Math.max(0.05, Math.sqrt(A) * 0.06);
    const h1 = G.simplify(poly.slice(0, fi + 1), tol), h2 = G.simplify(poly.slice(fi).concat([poly[0]]), tol);
    const s = h1.concat(h2.slice(1, -1));
    const pts = G.area(s) < 0 ? s.slice().reverse() : s;
    let best = Math.PI;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[(i - 1 + pts.length) % pts.length], b = pts[i], c = pts[(i + 1) % pts.length];
      const ux = a.x - b.x, uy = a.y - b.y, vx = c.x - b.x, vy = c.y - b.y;
      const cross = vx * uy - vy * ux;
      if (cross <= 0) continue; // reflex corner
      const ang = Math.acos(Math.max(-1, Math.min(1, (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1))));
      if (ang < best) best = ang;
    }
    return best;
  };

  // Scale a fragment outline into a small topping silhouette.
  G.miniature = function (pts, size) {
    const b = G.bounds(pts);
    const c = G.centroid(pts);
    const s = size / Math.max(b.w, b.h, 0.01);
    const out = G.resample(pts.map(p => ({ x: (p.x - c.x) * s, y: (p.y - c.y) * s })), 0.12, true);
    return out.length >= 3 ? out : pts.map(p => ({ x: (p.x - c.x) * s, y: (p.y - c.y) * s }));
  };

  window.G = G;
})();
