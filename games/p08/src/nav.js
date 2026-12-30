// Walking, tapping and camera-blocking queries on the grid made by tools/gen_nav.py. No three.js in here: points are plain {x,y,z}.
import { unzlibSync } from 'fflate';
const SURF = ['water', 'stone', 'wood', 'rock'], BIG = 1e9, CAM_R = 0.3;
export const loadNav = async url => { const r = await fetch(url); if (!r.ok) throw new Error(url + ' ' + r.status); return createNav(await r.arrayBuffer()); };

export function createNav(buf) {
  const dv = new DataView(buf), jl = dv.getUint32(4, true), meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, jl)));
  const { nx, nz, x0, z0, cell } = meta, N = nx * nz, raw = unzlibSync(new Uint8Array(buf, 8 + jl)), inv = 1 / cell;
  const u16 = o => { const a = new Float32Array(N); for (let i = 0; i < N; i++) { const v = raw[o + i] | raw[o + N + i] << 8; a[i] = i % nx ? (prev = (prev + v) & 65535) : (prev = v); } for (let i = 0; i < N; i++) a[i] *= 0.001; return a; };
  let prev = 0;
  const H = u16(0), T = u16(2 * N), F = raw.subarray(4 * N, 5 * N), S8 = raw.subarray(5 * N, 6 * N), C08 = raw.subarray(6 * N, 7 * N), C18 = raw.subarray(7 * N, 8 * N);
  let open = false; const BR = meta.bridge, RA = meta.raised;
  const ci = x => { const i = Math.round((x - x0) * inv); return i < 0 ? 0 : i >= nx ? nx - 1 : i; }, cj = z => { const j = Math.round((z - z0) * inv); return j < 0 ? 0 : j >= nz ? nz - 1 : j; };
  const at = (x, z) => cj(z) * nx + ci(x), px = i => x0 + (i % nx) * cell, pz = i => z0 + ((i / nx) | 0) * cell;
  const inside = (x, z) => x >= x0 && z >= z0 && x <= x0 + (nx - 1) * cell && z <= z0 + (nz - 1) * cell;
  const bil = (A, x, z) => { let u = (x - x0) * inv, v = (z - z0) * inv; u = u < 0 ? 0 : u > nx - 1.001 ? nx - 1.001 : u; v = v < 0 ? 0 : v > nz - 1.001 ? nz - 1.001 : v; const i = u | 0, j = v | 0, k = j * nx + i; u -= i; v -= j; return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + nx] * (1 - u) + A[k + nx + 1] * u) * v; };

  // ---- walkable cells and the distance to the nearest edge (metres), one set per bridge state
  const lab = new Int32Array(N);
  let W, D; const sets = [];
  function build(o) {
    const w = new Uint8Array(N), d = new Float32Array(N), m = o ? 3 : 1, a = 1, b = Math.SQRT2;
    for (let i = 0; i < N; i++) { w[i] = F[i] & m ? 1 : 0; d[i] = w[i] ? BIG : 0; }
    for (let j = 1; j < nz - 1; j++) for (let i = 1, k = j * nx + 1; i < nx - 1; i++, k++) if (d[k]) d[k] = Math.min(d[k], d[k - 1] + a, d[k - nx] + a, d[k - nx - 1] + b, d[k - nx + 1] + b);
    for (let j = nz - 2; j > 0; j--) for (let i = nx - 2, k = j * nx + nx - 2; i > 0; i--, k--) if (d[k]) d[k] = Math.min(d[k], d[k + 1] + a, d[k + nx] + a, d[k + nx + 1] + b, d[k + nx - 1] + b);
    for (let i = 0; i < N; i++) d[i] *= cell;
    const l = new Int32Array(N), st = new Int32Array(N); let n = 0;
    for (let s = 0; s < N; s++) if (w[s] && !l[s]) { let p = 0; st[p++] = s; l[s] = ++n; while (p) { const c = st[--p]; for (const e of [c - 1, c + 1, c - nx, c + nx]) if (w[e] && !l[e]) { l[e] = n; st[p++] = e; } } }
    return { W: w, D: d, L: l, C: Int32Array.from({ length: w.reduce((a, b) => a + b, 0) }, (_, i) => i === 0 ? (n = w.indexOf(1)) : (n = w.indexOf(1, n + 1))) };
  }
  let L = lab, C = null;
  function setBridge(o) { open = !!o; const s = sets[+open] ||= build(open); W = s.W; D = s.D; L = s.L; C = s.C; }
  setBridge(true); setBridge(false);

  // ---- camera blockers: grown by the camera's own radius so a point test is enough
  const grow = (src, max) => { const t = new Uint8Array(N), o = new Uint8Array(N), r = 1; const f = (A, B, s) => { for (let i = 0; i < N; i++) { let v = A[i]; for (let q = -r; q <= r; q++) { const k = i + q * s; if (k >= 0 && k < N) { const e = A[k]; if (max ? e > v : e && (!v || e < v)) v = e; } } B[i] = v; } }; f(src, t, 1); f(t, o, nx); return o; };
  const TALL = S8.map((v, k) => v * 0.1 > Math.max(T[k], F[k] & 4 ? H[k] : 0) + 1.6 ? v : 0), ST = grow(TALL, true);           // tall enough to hide her, not only her feet
  const SG = grow(S8, true), C0G = grow(C08, false), C1G = grow(C18, true);
  const raised = (x, y, z, r) => !open && x > RA[0] - r && x < RA[2] + r && z > RA[1] - r && z < RA[3] + r && y < RA[4] + r;
  /** true when a camera at this point would touch a building, a wall, an awning, a tree crown or the ground */
  function solidAt(x, y, z, tall = false) {
    if (!inside(x, z)) return y < 0.35;
    const k = at(x, z), y10 = (y - 0.22) * 10;
    if (y < bil(T, x, z) + 0.3 || (F[k] & 4 && y < H[k] + 0.3)) return true;
    const h = (tall ? ST : SG)[k]; if (h && y10 < h) return true;
    if (C1G[k] && y10 < C1G[k] && y * 10 + 2.2 > C0G[k]) return true;
    return raised(x, y, z, CAM_R);
  }
  /** same test without the margin: is the point really inside something */
  function insideAt(x, y, z) {
    if (!inside(x, z)) return y < 0; const k = at(x, z), y10 = y * 10;
    return y < T[k] - 0.05 || S8[k] > y10 || (C18[k] > y10 && C08[k] < y10) || raised(x, y, z, 0);
  }
  /** ground plus the things on it that one can look over (walls to the hip, crates, carts) */
  const low = (x, z) => { if (!inside(x, z)) return 0; const k = at(x, z), g = F[k] & 4 ? Math.max(T[k], H[k]) : T[k], h = SG[k] * 0.1; return h > g && !ST[k] ? h : g; };
  /** height of whatever hides the view over this spot, ground included */
  const occluder = (x, z) => { if (!inside(x, z)) return 0; const k = at(x, z); let h = Math.max(T[k], F[k] & 4 ? H[k] : 0, S8[k] * 0.1); if (raised(x, 0, z, 0)) h = Math.max(h, RA[4]); return h; };
  /** free length along a ray from (x,y,z), at most max. The point at the returned length never touches anything */
  function clear(x, y, z, dx, dy, dz, max, step = 0.1, tall = false) {
    let s = solidAt(x, y, z, tall);                                // starting inside a margin (she leans on a wall): let the ray find its way out first
    for (let t = step; ; t += step) { if (t > max) t = max; const a = x + dx * t, b = y + dy * t, c = z + dz * t; if (solidAt(a, b, c, tall)) { if (!(s && t < 0.7 && !insideAt(a, b, c))) return Math.max(0, t - step); } else s = false; if (t >= max) return max; }
  }

  // ---- ground
  const height = (x, z) => bil(H, x, z), walkable = (x, z) => inside(x, z) && W[at(x, z)] === 1, room = (x, z) => bil(D, x, z);
  const surface = (x, z) => inside(x, z) ? SURF[F[at(x, z)] >> 4 & 3] : 'water';
  const pt = (x, z) => ({ x, y: height(x, z), z });
  /** closest walkable point; with `from`, only places that can be reached from there on foot */
  function nearest(x, z, from) {
    const lf = from ? L[near(from.x, from.z, 0)] : 0, k = near(x, z, lf); if (k < 0) return null;
    if (walkable(x, z) && (!lf || L[at(x, z)] === lf)) return pt(x, z);
    return pt(px(k), pz(k));
  }
  function near(x, z, lf) {
    const ok = k => W[k] && (!lf || L[k] === lf); const k0 = at(x, z); if (inside(x, z) && ok(k0)) return k0;
    let best = -1, bd = BIG; const u = (x - x0) * inv, v = (z - z0) * inv;                      // one pass over the walkable cells: the same small cost wherever the finger lands
    for (let q = 0; q < C.length; q++) { const k = C[q]; if (lf && L[k] !== lf) continue; const a = k % nx - u, b = ((k / nx) | 0) - v, d = a * a + b * b; if (d < bd) { bd = d; best = k; } }
    return best;
  }
  /** every cell touched by the segment is walkable (and, when asked, keeps `m` metres from the edges) */
  function sight(ax, az, bx, bz, m = 0) {
    let u = (ax - x0) * inv + 0.5, v = (az - z0) * inv + 0.5; const u1 = (bx - x0) * inv + 0.5, v1 = (bz - z0) * inv + 0.5; let i = Math.floor(u), j = Math.floor(v); const i1 = Math.floor(u1), j1 = Math.floor(v1), du = u1 - u, dv = v1 - v, si = du > 0 ? 1 : -1, sj = dv > 0 ? 1 : -1;
    let tu = du ? ((du > 0 ? i + 1 : i) - u) / du : BIG, tv = dv ? ((dv > 0 ? j + 1 : j) - v) / dv : BIG; const eu = du ? Math.abs(1 / du) : BIG, ev = dv ? Math.abs(1 / dv) : BIG;
    for (let n = Math.abs(i1 - i) + Math.abs(j1 - j) + 1; n > 0; n--) {
      const k = j * nx + i; if (!W[k] || D[k] < m) return false;
      if (Math.abs(tu - tv) < 1e-9) { if (!W[k + si] || !W[k + sj * nx]) return false; i += si; j += sj; tu += eu; tv += ev; n--; } else if (tu < tv) { i += si; tu += eu; } else { j += sj; tv += ev; }
    }
    return true;
  }

  // ---- A* (eight neighbours, corners are never cut); arrays are reused and stamped instead of cleared
  const G = new Float32Array(N), Fc = new Float32Array(N), from = new Int32Array(N), stamp = new Uint32Array(N), shut = new Uint32Array(N); let run = 0; const heap = new Int32Array(N); let hn = 0;
  const push = k => { let i = hn++; const f = Fc[k]; while (i) { const p = i - 1 >> 1; if (Fc[heap[p]] <= f) break; heap[i] = heap[p]; i = p; } heap[i] = k; };
  const pop = () => { const top = heap[0], k = heap[--hn], f = Fc[k]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && Fc[heap[c + 1]] < Fc[heap[c]]) c++; if (Fc[heap[c]] >= f) break; heap[i] = heap[c]; i = c; } heap[i] = k; return top; };
  const OI = [1, -1, 0, 0, 1, 1, -1, -1], OJ = [0, 0, 1, -1, 1, -1, 1, -1], OK = OI.map((v, q) => v + OJ[q] * nx);
  function astar(s, g) {
    if (L[s] !== L[g]) return null; run++; hn = 0; const gi = g % nx, gj = (g / nx) | 0, W8 = 1.5;       // slightly greedy: far fewer cells, and the path is pulled straight afterwards
    const h = k => { const a = Math.abs(k % nx - gi), b = Math.abs(((k / nx) | 0) - gj); return (a > b ? a + 0.4142 * b : b + 0.4142 * a) * W8; };
    G[s] = 0; Fc[s] = h(s); from[s] = -1; stamp[s] = run; push(s);
    while (hn) {
      const c = pop(); if (shut[c] === run) continue; shut[c] = run; if (c === g) { const o = []; for (let k = g; k >= 0; k = from[k]) o.push(k); return o.reverse(); }
      for (let q = 0; q < 8; q++) {
        const k = c + OK[q]; if (!W[k] || shut[k] === run) continue; if (q > 3 && (!W[c + OI[q]] || !W[c + OJ[q] * nx])) continue;
        const dd = D[k], n = G[c] + (q > 3 ? 1.4142 : 1) * (dd < 0.5 ? 1 + (0.5 - dd) * 1.6 : 1);
        if (stamp[k] !== run || n < G[k] - 1e-4) { G[k] = n; Fc[k] = n + h(k); from[k] = c; stamp[k] = run; push(k); }
      }
    }
    return null;
  }
  /** smooth list of points to walk from a to b. `[]` when already there; the last point is the closest reachable place to b */
  function path(a, b) {
    const s = near(a.x, a.z, 0), g0 = nearest(b.x, b.z, a); if (s < 0 || !g0) return [];
    const A = walkable(a.x, a.z) ? { x: a.x, z: a.z } : { x: px(s), z: pz(s) }; if (Math.hypot(g0.x - A.x, g0.z - A.z) < 0.05) return [];
    let P;
    if (sight(A.x, A.z, g0.x, g0.z, 0.2)) P = [A, g0];
    else {
      const c = astar(s, at(g0.x, g0.z)); if (!c) return []; const Q = c.map(k => ({ x: px(k), z: pz(k) })); Q[0] = A; if (Q.length > 1) Q[Q.length - 1] = g0; else Q.push(g0);
      P = [Q[0]]; let i = 0;                                 // pull the string: jump to the farthest cell still in sight, keeping off the walls where there is room
      while (i < Q.length - 1) {
        let j = i + 1; const lim = Math.min(D[c[i]], 0.4);
        for (let st = Q.length - 1 - i; st >= 1; st >>= 1) while (j + st < Q.length && sight(Q[i].x, Q[i].z, Q[j + st].x, Q[j + st].z, Math.min(lim, D[c[j + st]], 0.4) * 0.75)) j += st;
        P.push(Q[j]); i = j;
      }
    }
    // round every corner with a short curve that stays on walkable ground
    const R = [P[0]];
    for (let i = 1; i < P.length - 1; i++) {
      const p = P[i], a_ = R[R.length - 1], n = P[i + 1], la = Math.hypot(p.x - a_.x, p.z - a_.z), ln = Math.hypot(n.x - p.x, n.z - p.z); let done = false;
      for (let r = Math.min(1.1, la * 0.5, ln * 0.5); r > 0.12; r *= 0.55) {
        const u = { x: p.x + (a_.x - p.x) / la * r, z: p.z + (a_.z - p.z) / la * r }, v = { x: p.x + (n.x - p.x) / ln * r, z: p.z + (n.z - p.z) / ln * r }, C = [];
        for (let t = 0; t <= 5; t++) { const w = t / 5, e = 1 - w; C.push({ x: u.x * e * e + 2 * p.x * e * w + v.x * w * w, z: u.z * e * e + 2 * p.z * e * w + v.z * w * w }); }
        let ok = true; for (let t = 0; t < 5 && ok; t++) ok = sight(C[t].x, C[t].z, C[t + 1].x, C[t + 1].z); if (ok) { R.push(...C); done = true; break; }
      }
      if (!done) R.push(p);
    }
    R.push(P[P.length - 1]);
    const O = [];                                            // even spacing, so stairs and piers get their heights
    for (let i = 1; i < R.length; i++) { const p = R[i - 1], q = R[i], l = Math.hypot(q.x - p.x, q.z - p.z), n = Math.max(1, Math.ceil(l / 0.5)); for (let t = 1; t <= n; t++) if (l > 1e-4) O.push(pt(p.x + (q.x - p.x) * t / n, p.z + (q.z - p.z) * t / n)); }
    return O;
  }
  const pathLength = P => { let s = 0; for (let i = 1; i < P.length; i++) s += Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z); return s; };
  /** step by delta; walls turn the step along themselves instead of stopping it */
  function moveSlide(pos, delta) {
    let x = pos.x, z = pos.z; if (!walkable(x, z)) { const p = nearest(x, z); x = p.x; z = p.z; }
    const l = Math.hypot(delta.x, delta.z), n = Math.max(1, Math.ceil(l / (cell * 0.5))); let hit = false;
    for (let i = 0; i < n; i++) {
      const dx = delta.x / n, dz = delta.z / n; if (walkable(x + dx, z + dz)) { x += dx; z += dz; continue; } hit = true;
      const e = cell, gx = bil(D, x + e, z) - bil(D, x - e, z), gz = bil(D, x, z + e) - bil(D, x, z - e), gl = Math.hypot(gx, gz) || 1, ux = gx / gl, uz = gz / gl, dot = Math.min(0, dx * ux + dz * uz), sx = dx - ux * dot, sz = dz - uz * dot;
      if (walkable(x + sx, z + sz)) { x += sx; z += sz; } else if (walkable(x + dx, z)) x += dx; else if (walkable(x, z + dz)) z += dz; else break;
    }
    return { x, y: height(x, z), z, hit };
  }

  /** first thing a finger's ray meets. ray = {origin, direction}. -> {x,y,z, kind:'ground'|'water'|'wall', surface, walkable, t} or null (sky).
   *  Piers and the lowered bridge are thin: a ray may pass under them to the water. A wall hit reports the foot of the wall. */
  function raycastGround(ray, max = 160) {
    const o = ray.origin, d = ray.direction, len = Math.hypot(d.x, d.y, d.z), dx = d.x / len, dy = d.y / len, dz = d.z / len, flat = Math.hypot(dx, dz), step = 0.08 / Math.max(flat, 0.3);
    const res = (t, kind, y) => { const x = o.x + dx * t, z = o.z + dz * t; return { x, y, z, kind, surface: kind === 'water' ? 'water' : surface(x, z), walkable: kind === 'ground' && walkable(x, z), t }; };
    const cut = (h, t) => dy < -1e-5 ? Math.min(t, Math.max(t - step, (h - o.y) / dy)) : t;                 // where the ray really crosses that height
    const deck = k => { if (!(F[k] & 4)) return false; if (open) return true; const x = px(k), z = pz(k); return !(x > BR[0] && x < BR[2] && z > BR[1] - 0.05 && z < BR[3] + 0.05); };
    for (let t = 0, py = o.y; t < max; t += step) {
      const x = o.x + dx * t, y = o.y + dy * t, z = o.z + dz * t; if (!inside(x, z)) { if (y <= 0) return res(cut(0, t), 'water', 0); py = y; continue; }
      const k = at(x, z), g = T[k];
      if (py >= H[k] - 0.01 && y <= H[k] && deck(k)) return res(cut(H[k], t), 'ground', H[k]);
      if (g < 0.02) { if (y <= 0) return res(cut(0, t), 'water', 0); }
      else if (y <= g) return py < g - 0.25 ? res(t, 'wall', g) : res(cut(g, t), 'ground', g);               // coming in from the side = quay wall
      if (S8[k] * 0.1 > g + 1.6 && y < S8[k] * 0.1) return res(Math.max(0, t - step), 'wall', g);
      if (raised(x, y, z, 0)) return res(Math.max(0, t - step), 'wall', H[k]);
      py = y;
    }
    if (dy < -1e-5) { const t = -o.y / dy; if (t < 600) return res(t, 'water', 0); }
    return null;
  }
  return { meta, height, walkable, nearest, path, pathLength, setBridge, occluder, surface, raycastGround, moveSlide, sight, room, clear, solidAt, insideAt, low, get bridge() { return open; } };
}
