// Boats, the rowing ferry, the drawbridge, the nine doors, the clock, the bell and the lighthouse optic.
// Meshes come from assets/boats.bin (tools/gen_boats.py). Local axes: +z = bow, y = 0 waterline. yaw: forward = (sin yaw, 0, cos yaw).
import * as THREE from 'three';
import { material, U } from './shared.js';
import { dynMaterial } from './dynmat.js';
import { loadPack } from './meshpack.js';
const V3 = THREE.Vector3, v3 = (x, y, z) => new V3(x, y, z), PI = Math.PI, sin = Math.sin, cos = Math.cos;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), sat = x => clamp(x, 0, 1), mix = (a, b, t) => a + (b - a) * t, ss = x => { x = sat(x); return x * x * (3 - 2 * x); };
const cb = (f, o) => typeof f === 'function' ? [f, o || {}] : [null, f && typeof f === 'object' ? f : { instant: f === true }];      // (done, opts) or (opts) or (instant)
const wrap = a => { a = (a + PI) % (2 * PI); return (a < 0 ? a + 2 * PI : a) - PI; };
const hex = (h, g = 1.75) => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** g);
/** long low swell shared by everything afloat, so neighbours move together. Weaker inside the harbour. */
export function swell(x, z, t) { const a = .45 + .55 * sat((z - 14) / 40); return a * (.050 * sin(.36 * x * .47 + .36 * z * .88 + t * 1.02) + .030 * sin(-.62 * x * .55 + .62 * z * .83 + t * 1.55 + 1.3) + .014 * sin(1.35 * x + .5 * z + t * 2.3 + .7)); }

// paint slots: 1 main, 2 sheer strake / pennant, 3 rubbing strake
const PAINT = { teal: ['#3d8296', '#f0e6cd', '#c9603f'], red: ['#ab4c3a', '#f0e6cd', '#2f5f78'], cream: ['#efe3c4', '#3c6c86', '#a9503c'], green: ['#4f8a6c', '#f2e4bb', '#d9a441'], ochre: ['#d29a3e', '#f4ecd6', '#3b6f86'], navy: ['#3d5b93', '#f2ead6', '#d8a94c'], plum: ['#7d5b8d', '#f0e2c6', '#d3a24a'], white: ['#efece2', '#b5503e', '#3f7488'], grey: ['#8e9a9c', '#d9cfb6', '#6d5a48'] };
// berths. yaw is the heading alongside; way = the course from the fog bank through the moon road; tie = where the ropes go
const S = PI, W = -PI / 2, E = PI / 2;
const FLEET = [     // off = where the lane lies beside the berth, turn = [radius, degrees] of the last bend
  { kind: 'fishing', paint: 'teal', x: -22.95, z: 11.2, yaw: S, tie: 'westpier-', off: [-1.9, 0], T: 21, turn: [10, 45], way: [[24, 76], [4, 57.5], [-14, 46], [-31, 37.6], [-35, 31.2], [-33, 26.2]] },
  { kind: 'sailing', paint: 'navy', x: -10.8, z: 7.42, yaw: W, tie: 'quay', off: [0, 2.7], T: 20, turn: [9, 85], way: [[28, 78], [16, 56], [6, 38], [2.4, 27]] },
  { kind: 'fishing', paint: 'red', x: 12.4, z: 7.32, yaw: W, tie: 'quay', off: [0, 2.6], T: 19.5, turn: [8, 85], way: [[36, 82], [31, 60], [25.4, 41], [23.4, 28]] },
  { kind: 'fishing', paint: 'ochre', x: 4.2, z: 7.32, yaw: W, tie: 'quay', off: [0, 2.6], T: 19.5, turn: [9, 85], way: [[28, 82], [23, 60], [18, 41], [16.2, 28]] },
  { kind: 'fishing', paint: 'green', x: -28.2, z: 7.32, yaw: E, tie: 'quay', off: [0, 2.6], T: 22, turn: [9.5, 85], way: [[12, 76], [-6, 57], [-25, 45], [-37, 34], [-40.4, 25.6]] },
  { kind: 'sailing', paint: 'white', x: 25.3, z: 11.8, yaw: S, tie: 'eastpier-', off: [-2.0, 0], T: 19, turn: [22, 8], way: [[40, 82], [33, 58], [26, 40], [22.6, 28]] },
  { kind: 'fishing', paint: 'plum', x: 19.4, z: 7.32, yaw: E, tie: 'quay', off: [0, 2.8], T: 20.5, turn: [8.5, 85], way: [[22, 84], [14, 60], [9, 41], [7.8, 28]] },
  { kind: 'sailing', paint: 'cream', x: 31.1, z: 11.8, yaw: S, tie: 'eastpier+', off: [1.9, 0], T: 19, turn: [22, 8], way: [[42, 82], [38.5, 60], [36.5, 42], [35.2, 29]] },
];
const MOORED = [{ kind: 'fishing', paint: 'grey', x: -17.05, z: 11.2, yaw: S, tie: 'westpier+' }, { kind: 'skiff', paint: 'green', x: -34.8, z: 7.15, yaw: E, tie: 'quay' }, { kind: 'skiff', paint: 'white', x: -2.16, z: -8.4, yaw: S, tie: 'canal' }];
const DOORS = { fisher: '#3f6f8c', granny: '#7a5a86', bridge: '#93503f', baker: '#a4553d', child: '#3f7f95', clock: '#4d5f93', flower: '#5c8a70', ferry: '#4a8a86', light: '#c8564a' };
const SIZE = { fishing: { w: 2 * PI / 2.7, z: .20, roll: 1.5, l: 2.5, b: .95 }, sailing: { w: 2 * PI / 3.4, z: .17, roll: 1.25, l: 3.3, b: 1.05 }, skiff: { w: 2 * PI / 2.05, z: .22, roll: 1.2, l: 1.9, b: .8 } };
const TOWN = { x: 28.2, z: 19.72, yaw: W, off: [0, 1.5], dock: [28.2, 1.02, 17.75] }, ISLE = { x: 45.12, z: 31.2, yaw: 0, off: [-1.5, 0], dock: [47.1, 1.02, 31.2] };

/** a smooth line through the way points by arc length, ending in the lane beside the berth and exactly parallel to it */
export function course(d, L) {
  const h = [sin(d.yaw), cos(d.yaw)], ex = d.x + d.off[0], ez = d.z + d.off[1], lx = ex - h[0] * L * .45, lz = ez - h[1] * L * .45, [R, deg] = d.turn, o = Math.hypot(...d.off), n = [d.off[0] / o, d.off[1] / o], arc = [1, .66, .33, 0].map(k => { const f = k * deg * PI / 180; return v3(lx - h[0] * R * sin(f) + n[0] * R * (1 - cos(f)), 0, lz - h[1] * R * sin(f) + n[1] * R * (1 - cos(f))); });
  const pts = [...d.way.map(p => v3(p[0], 0, p[1])), ...arc, v3(ex - h[0] * L * .2, 0, ez - h[1] * L * .2), v3(ex, 0, ez)];
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 400; c.getLengths(); return c;
}
/** the ferry pushes off sideways (off), rows a curve, comes alongside and drifts in */
export function ferryCourse(from, to, yaw) {
  const a = v3(from.x + from.off[0], 0, from.z + from.off[1]), b = v3(to.x + to.off[0], 0, to.z + to.off[1]), loop = to === ISLE && Math.abs(wrap(yaw - W)) < .5;
  const p = loop ? [a, v3(a.x - 2.6, 0, a.z + .35), v3(a.x - 5.4, 0, a.z + 3.0), v3(a.x - 4.2, 0, a.z + 6.6), v3(a.x + .6, 0, a.z + 7.4), v3(a.x + 9, 0, a.z + 5.2), v3(b.x - 2.6, 0, b.z - 4.6), v3(b.x - .2, 0, b.z - 1.4), b]
    : to === ISLE ? [a, v3(a.x + 3, 0, a.z + .1), v3(a.x + 8.6, 0, a.z + 2.2), v3(b.x - 2.4, 0, b.z - 4.2), v3(b.x - .2, 0, b.z - 1.4), b]
    : [a, v3(a.x - .5, 0, a.z + 2), v3(a.x - 3.2, 0, a.z + 3.9), v3(a.x - 6.6, 0, a.z + 2.2), v3(b.x + 7, 0, b.z + 2.6), v3(b.x + 2.6, 0, b.z + .2), b];
  const c = new THREE.CatmullRomCurve3(p, false, 'centripetal'); c.arcLengthDivisions = 300; c.getLengths(); return c;
}
export async function createBoats(ctx, water) {
  const pack = await loadPack('assets/boats.bin'), root = new THREE.Group(); root.name = 'boats'; ctx.scene.add(root);
  const A = ctx.anchors, bus = ctx.bus, say = (k, d) => bus?.emit(k, d); water ||= ctx.water;
  const openSky = { value: new THREE.Vector4(1e6, 1e6, 1, 1) };       // outside the probe map = nothing blocks the moon (for things high above the street)
  const T = v3(0, 0, 0), T2 = v3(0, 0, 0), lights = [], pickables = [];
  // same buffers, new paint: only the colour (and the light group) differ between copies
  const cache = new Map();
  function painted(name, cols, group, deep = 1.75) {
    const key = name + cols + group; if (cache.has(key)) return cache.get(key);
    const src = pack.get(name).geometry, g = new THREE.BufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); g.setIndex(src.index);
    const c = src.attributes.aCol.array.slice(), x = src.attributes.aX.array.slice(), P = cols.map(c => hex(c, deep)), n = c.length / 4;
    for (let i = 0; i < n; i++) { const s = x[i * 4 + 3]; if (s >= 1 && s <= 3 && P[s - 1]) for (let k = 0; k < 3; k++) c[i * 4 + k] *= P[s - 1][k] * 1.05; if (s === 9 && group !== undefined) x[i * 4 + 1] = group + 1; }
    g.setAttribute('aCol', new THREE.BufferAttribute(c, 4)); if (group !== undefined) g.setAttribute('aX', new THREE.BufferAttribute(x, 4)); g.computeBoundingSphere(); g.computeBoundingBox(); cache.set(key, g); return g;
  }
  const geo = n => { const g = pack.get(n).geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g; };
  function add(g, m, { cast = true, reflect = true, parent = root, name = '' } = {}) { const o = new THREE.Mesh(g, m); o.name = name; if (!reflect) o.userData.noReflect = true; if (cast) ctx.casters.push(o); else o.userData.noShadow = true; parent.add(o); return o; }

  // ------------------------------------------------------------ boats
  const ropes = [], wallRings = []; let rings = null;
  function makeBoat(d, id, state) {
    const mat = dynMaterial(), o = add(painted(d.kind, PAINT[d.paint]), mat, { name: 'boat_' + id }), ex = pack.get(d.kind).extra, u = mat.uniforms;
    const b = { id, kind: d.kind, def: d, mesh: o, state, pos: o.position, yaw: d.yaw, speed: 0, level: 0, fade: 1, u, ex, size: SIZE[d.kind], y: 0, vy: 0, roll: 0, vr: 0, pitch: 0, vp: 0, lean: 0, ph: id.length * 1.7 + d.x, lampPos: v3(0, 0, 0), rock(p = 1) { b.vr += (sin(b.ph * 7) > 0 ? 1 : -1) * .32 * p; b.vp += .10 * p; b.vy -= .10 * p; } };
    o.rotation.order = 'YXZ'; o.position.set(d.x, 0, d.z); lights.push({ id, pos: b.lampPos, power: 1.9, r: 9, get level() { return o.visible ? b.level : 0; } });
    pickables.push({ obj: o, radius: d.kind === 'sailing' ? 3 : 2.4, kind: 'boat', id }); return b;
  }
  /** spring towards the water surface under bow, stern and both sides */
  function float(b, dt, t) {
    const o = b.mesh, s = sin(b.yaw), c = cos(b.yaw), { w, z, l, b: bw, roll } = b.size, x = o.position.x, q = o.position.z;
    const H = water?.heightAt ? (a, b) => .7 * swell(a, b, t) + water.heightAt(a, b) : (a, b) => swell(a, b, t), hf = H(x + s * l, q + c * l), ha = H(x - s * l, q - c * l), hp = H(x + c * bw * 1.6, q - s * bw * 1.6), hs = H(x - c * bw * 1.6, q + s * bw * 1.6);
    const ty = (hf + ha + hp + hs) / 4 * .9, tp = -(hf - ha) / (2 * l) * 1.3 - Math.min(b.speed, 6) * .006, tr = (hp - hs) / (3.2 * bw) * roll + b.lean, n = dt > .034 ? 2 : 1, h = dt / n;
    for (let i = 0; i < n; i++) { b.vy += (w * w * 1.6 * (ty - b.y) - 2 * .32 * w * b.vy) * h; b.y += b.vy * h; b.vr += (w * w * (tr - b.roll) - 2 * z * .55 * w * b.vr) * h; b.roll += b.vr * h; b.vp += (w * w * 1.5 * (tp - b.pitch) - 2 * .3 * w * b.vp) * h; b.pitch += b.vp * h; }
    o.position.y = b.y; o.rotation.set(b.pitch, b.yaw, b.roll); o.updateMatrix(); o.matrixWorld.copy(o.matrix); b.lampPos.fromArray(b.ex.lamp).applyMatrix4(o.matrix);
    b.u.uEmis.value = b.level * (1 + .035 * sin(t * 9 + b.ph) + .025 * sin(t * 15.3 + b.ph * 3)); b.u.uSway.value = b.kind === 'sailing' ? .5 + .5 * sat(b.speed / 4) : 0; b.u.uFade.value = b.fade;
  }
  const boats = FLEET.map((d, i) => { const b = makeBoat(d, 'boat' + i, 'away'); b.i = i; b.mesh.visible = false; const [a, z] = d.way[0]; b.mesh.position.set(a, 0, z); return b; });
  const moored = MOORED.map((d, i) => { const b = makeBoat(d, 'moored' + i, 'moored'); tie(b, true); return b; });

  const EASE = .56, POW = 1.6, VMAX = 1 / (EASE + (1 - EASE) / (POW + 1)), along = t => t < EASE ? VMAX * t : VMAX * (EASE + (1 - EASE) / (POW + 1) * (1 - Math.pow(1 - (t - EASE) / (1 - EASE), POW + 1)));
  function sendHome(i, done_, opts_) { const [onArrive, opts] = cb(done_, opts_);
    const b = boats[i]; if (!b || b.state !== 'away') { if (b?.state === 'home') onArrive?.(b); return b; }
    if (opts.instant) { b.mesh.visible = true; b.fade = b.level = 1; dock(b, false); onArrive?.(b); return b; }
    b.state = 'sailing'; b.curve ||= course(b.def, b.ex.len); b.t = 0; b.T = opts.time || b.def.T; b.len = b.curve.getLength(); b.done = onArrive; b.fade = 0; b.level = 0; b.mesh.visible = true; b.first = true; b.wk = 0; return b;
  }
  function dock(b, bump = true) {
    const d = b.def; b.state = 'home'; b.speed = 0; b.lean = 0; b.yaw = d.yaw; b.pos.x = d.x; b.pos.z = d.z; tie(b, !bump);
    if (bump) { b.vr += .30 * (b.tieSide || 1); b.vp += .05; b.nudge = 1; water?.ripple?.(d.x + sin(d.yaw) * 2, d.z + cos(d.yaw) * 2, .9); water?.ripple?.(d.x - sin(d.yaw) * 2, d.z - cos(d.yaw) * 2, .7); say('boatHome', { i: b.i, x: d.x, z: d.z, total: boats.filter(q => q.state === 'home').length }); }
  }
  function sail(b, dt) {
    b.t += dt / b.T; const t = Math.min(b.t, 1), s = along(t), L = b.len; b.curve.getPointAt(s, T); b.curve.getTangentAt(Math.min(s, .9999), T2); let yaw = Math.atan2(T2.x, T2.z);
    yaw += wrap(b.def.yaw - yaw) * ss((s - .95) / .05); const out = 1 - ss((t - .80) / .20); T.x += b.def.off[0] * (out - 1); T.z += b.def.off[1] * (out - 1); if (b.first) { b.yaw = yaw; b.first = false; b.pos.set(T.x, 0, T.z); }
    const dy = wrap(yaw - b.yaw), moved = Math.hypot(T.x - b.pos.x, T.z - b.pos.z); b.yaw += dy * (1 - Math.exp(-dt * 7)); b.speed = moved / Math.max(dt, 1e-4); b.lean += ((b.kind === 'sailing' ? .075 * sat(b.speed / 4) : 0) - clamp(dy / Math.max(dt, 1e-3), -1, 1) * .05 * sat(b.speed / 3) - b.lean) * (1 - Math.exp(-dt * 1.6));
    b.pos.x = T.x; b.pos.z = T.z; const sec = b.t * b.T; b.level = ss((sec - .1) / 1.3); b.fade = ss((sec - .5) / 1.8); wakeOf(b, dt); if (b.t >= 1) { dock(b); const f = b.done; b.done = null; f?.(b); }
  }
  function wakeOf(b, dt) { b.wk = (b.wk || 0) - dt; if (b.wk > 0 || b.speed < .15) return; b.wk = .07; const f = b.ex.len * .30; water?.wake?.(b.pos.x + sin(b.yaw) * f, b.pos.z + cos(b.yaw) * f, b.yaw, b.speed); }

  // ------------------------------------------------------------ mooring ropes: one mesh, two ropes a boat, bent every frame
  const NS = 9, NR = 5, MAXR = (FLEET.length + MOORED.length + 1) * 2, RV = NS * (NR + 1);
  const rp = new Float32Array(MAXR * RV * 3), rn = new Float32Array(MAXR * RV * 3), rg = new THREE.BufferGeometry();
  { const uv = new Float32Array(MAXR * RV * 2), col = new Float32Array(MAXR * RV * 4), x = new Float32Array(MAXR * RV * 4), ix = [];
    for (let r = 0; r < MAXR; r++) for (let i = 0; i < NS; i++) for (let j = 0; j <= NR; j++) { const q = r * RV + i * (NR + 1) + j; uv.set([i * .35, j / NR * .2], q * 2); col.set([1.0, .95, .86, 7], q * 4); if (i < NS - 1 && j < NR) ix.push(q, q + NR + 1, q + 1, q + 1, q + NR + 1, q + NR + 2); }
    rg.setAttribute('position', new THREE.BufferAttribute(rp, 3).setUsage(THREE.DynamicDrawUsage)); rg.setAttribute('normal', new THREE.BufferAttribute(rn, 3).setUsage(THREE.DynamicDrawUsage)); rg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); rg.setAttribute('aCol', new THREE.BufferAttribute(col, 4)); rg.setAttribute('aX', new THREE.BufferAttribute(x, 4)); rg.setIndex(ix); rg.boundingSphere = new THREE.Sphere(v3(0, 1, 10), 60); }
  const ropeMat = dynMaterial(), ropeMesh = add(rg, ropeMat, { cast: false, reflect: false, name: 'moorings' }); ropeMat.uniforms.uBaseY.value = .4;
  function tie(b, now) {
    if (b.ropes) { for (const r of b.ropes) r.on = 1; return; } const d = b.def, h = [sin(d.yaw), cos(d.yaw)], ends = [];
    const half = b.ex.len / 2, piles = [7, 9.6, 12.2, 14.8, 17.4];
    for (const sg of [1, -1]) {
      const x = d.x + h[0] * half * sg, z = d.z + h[1] * half * sg;
      if (d.tie === 'quay') { const q = x + h[0] * .75 * sg; ends.push([q, .80, 6.10]); wallRings.push([q, .86, 6.0, 0]); }
      else if (d.tie === 'canal') { const q = z + h[1] * .7 * sg; ends.push([-1.10, .80, q]); wallRings.push([-1.0, .86, q, -PI / 2]); }
      else { const px = { 'westpier-': -21.62, 'westpier+': -18.38, 'eastpier-': 26.72, 'eastpier+': 29.68 }[d.tie], want = z + h[1] * sg * .6, pz = piles.reduce((a, q) => Math.abs(q - want) < Math.abs(a - want) ? q : a); ends.push([px + Math.sign(d.x - px) * .13, 1.30, pz]); }
    }
    b.ropes = ends.map((e, k) => { const r = { b, k, e: v3(...e), g: now ? 1 : 0, on: 1, L: 0, slot: ropes.length }; ropes.push(r); return r; }); b.tieSide = Math.sign((ends[0][0] - d.x) * cos(d.yaw) - (ends[0][2] - d.z) * sin(d.yaw)) || 1; if (rings) syncRings();
  }
  function bend(dt) {
    let hi = 0; for (const r of ropes) {
      r.g = r.on ? Math.min(1, r.g + dt / .9) : Math.max(0, r.g - dt / .5); hi = Math.max(hi, r.slot + 1); const o = r.slot * RV * 3; if (r.g <= 0) { rp.fill(-50, o, o + RV * 3); continue; }
      const R = r.b.ex.rings, a = R[r.k], c = R[r.k + 2], M = r.b.mesh.matrix; T.fromArray(a).applyMatrix4(M); T2.fromArray(c).applyMatrix4(M); if (T2.distanceToSquared(r.e) < T.distanceToSquared(r.e)) T.copy(T2);
      const dx = r.e.x - T.x, dy = r.e.y - T.y, dz = r.e.z - T.z, D = Math.hypot(dx, dy, dz); if (!r.L) r.L = D * 1.035 + .05; const sag = Math.min(.5, Math.sqrt(Math.max(.375 * D * (r.L - D), .0004))) * r.g, hl = Math.hypot(dx, dz) || 1, sx = dz / hl, sz = -dx / hl, k1 = r.g;
      for (let i = 0; i < NS; i++) {
        const t = i / (NS - 1) * k1, y = T.y + dy * t - sag * 4 * t * (1 - t), x = T.x + dx * t, z = T.z + dz * t, sl = (dy - sag * 4 * (1 - 2 * t)) / D, il = 1 / Math.hypot(1, sl), ux = -dx / hl * sl * il, uy = il, uz = -dz / hl * sl * il;
        for (let j = 0; j <= NR; j++) { const a = j / NR * 2 * PI, c = cos(a), s = sin(a), nx = sx * c + ux * s, ny = uy * s, nz = sz * c + uz * s, q = o + (i * (NR + 1) + j) * 3; rn[q] = nx; rn[q + 1] = ny; rn[q + 2] = nz; rp[q] = x + nx * .019; rp[q + 1] = y + ny * .019; rp[q + 2] = z + nz * .019; }
      }
    }
    rg.setDrawRange(0, hi * (NS - 1) * NR * 6); rg.attributes.position.needsUpdate = rg.attributes.normal.needsUpdate = true;
  }
  function syncRings() { const m = new THREE.Matrix4(); wallRings.forEach((r, i) => { m.makeRotationY(r[3]).setPosition(r[0], r[1], r[2]); rings.setMatrixAt(i, m); }); rings.count = wallRings.length; rings.instanceMatrix.needsUpdate = true; }
  for (const b of boats) if (b.def.tie === 'quay') { tie(b, false); for (const r of b.ropes) r.on = 0; }      // the iron rings are on the wall from the start
  rings = new THREE.InstancedMesh(geo('wallring'), ropeMat, 32); rings.name = 'wallrings'; rings.frustumCulled = false; rings.userData.noReflect = rings.userData.noShadow = true; root.add(rings); syncRings();

  // ------------------------------------------------------------ the ferry
  const fd = { kind: 'skiff', paint: 'teal', x: TOWN.x, z: TOWN.z, yaw: E, tie: 'none' }, fb = makeBoat(fd, 'ferry', 'home'), oarMesh = add(geo('oar'), dynMaterial({ uniforms: { uProbeR: openSky } }), { name: 'oar' }); pickables.at(-1).kind = 'ferry'; oarMesh.matrixAutoUpdate = false;
  const SEAT_H = .40, riders = [];       // SEAT_H: how high above the feet a sitting character's seat is
  const ferry = {
    boat: fb, mesh: fb.mesh, oar: oarMesh, pos: fb.pos, get yaw() { return fb.yaw; }, dockedAt: 'town', t: 0, stroke: 0, phase: 0, rowing: 0, get speed() { return fb.speed; },
    get lit() { return ferry._lit; }, set lit(v) { ferry._lit = !!v; }, _lit: false, light(f = true) { ferry.lit = f !== false; if (f?.instant) fb.level = 1; }, get sailing() { return fb.state === 'sailing'; }, get at() { return ferry.dockedAt; }, poke() { return poke(fb); },
    place(where = 'town') { const p = where === 'island' ? ISLE : TOWN; fb.state = 'home'; fb.speed = fb.lean = 0; fb.pos.x = p.x; fb.pos.z = p.z; fb.yaw = where === 'town' ? E : p.yaw; ferry.dockedAt = where; ferry.rowing = 0; },
    local(x, y, z, v = v3(0, 0, 0)) { return v.set(x, y, z).applyMatrix4(fb.mesh.matrix); },
    /** where a seated passenger's root (feet) goes */
    seat: Object.assign(v => { const s = fb.ex.seat; return ferry.local(s[0], s[1] - SEAT_H, s[2] + .06, v); }, { x: 0, y: 0, z: 0 }),      // also carries x, y, z, refreshed every frame
    seat2: Object.assign(v => ferry.local(0, .49 - SEAT_H, -.66, v), { x: 0, y: 0, z: 0 }),
    seatTop(v) { return ferry.local(...fb.ex.seat, v); }, rowerPos(v) { return ferry.local(...fb.ex.rower, v); },
    grip(v, k = 0) { return v.set(-.90 + .26 * k, .03, 0).applyMatrix4(oarMesh.matrix); }, dockPoint(which = ferry.dockedAt || 'town', v = v3(0, 0, 0)) { return v.fromArray((which === 'town' ? TOWN : ISLE).dock); },
    /** the game places its passengers on ferry.seat / seat2 itself; the boat only answers to the weight */
    board() { fb.rock(.6); }, leave() { fb.rock(.5); },
    /** ride(char, 'seat'|'rower') hands the character over: she hops in and moves with the boat until alight(char) */
    ride(char, role = 'seat', onDone, instant) { return hop(char, role, onDone, instant); }, setRower(char, onDone, instant) { return hop(char, 'rower', onDone, instant); },
    alight(char, onDone, to) { const i = riders.findIndex(r => r.c === char); const r = i < 0 ? { c: char, role: 'seat' } : riders[i]; if (i < 0) riders.push(r); r.off = true; r.k = 0; r.done = onDone; r.to = to ? v3(to.x, to.y ?? 1.02, to.z) : ferry.dockPoint(); if (r.role === 'rower') r.to.x += ferry.dockedAt === 'island' ? 0 : -1.1, r.to.z += ferry.dockedAt === 'island' ? -1 : 0; r.from = char.root.position.clone(); fb.rock(.35); return r; },
    sail(to, f_, o_) { const [onArrive, opts] = cb(f_, o_);
      if (ferry.dockedAt === to) { onArrive?.(); return false; } const a = to === 'island' ? TOWN : ISLE, b = to === 'island' ? ISLE : TOWN; if (opts.instant) { ferry.dockedAt = to; fb.pos.set(b.x, 0, b.z); fb.yaw = b.yaw; onArrive?.(); return true; }
      fb.curve = ferryCourse(a, b, fb.yaw); fb.a = a; fb.b = b; fb.len = fb.curve.getLength();
      fb.t = 0; fb.T = opts.time || (fb.len > 30 ? 13 : 12); fb.done = onArrive; fb.to = to; fb.endYaw = b.yaw; fb.state = 'sailing'; ferry.dockedAt = null; ferry.phase = .5; return true;
    },
  };
  function hop(char, role, done, instant) { let r = riders.find(q => q.c === char); if (!r) riders.push(r = { c: char }); Object.assign(r, { role, k: instant ? 1 : 0, done, off: false, from: char.root.position.clone() }); if (!instant) fb.rock(.45); return r; }
  function row(dt, t) {
    fb.level += ((ferry._lit ? 1 : 0) - fb.level) * (1 - Math.exp(-dt * 1.6)); let want = 0;
    if (fb.state === 'sailing') {
      fb.t += dt / fb.T; const u = Math.min(fb.t, 1), r = .20, v = 1 / (1 - r), s = u < r ? v * u * u / (2 * r) : u > 1 - r ? 1 - v * (1 - u) * (1 - u) / (2 * r) : v * (u - r / 2); want = u < .93 ? 1 : 0;
      fb.curve.getPointAt(sat(s), T); fb.curve.getTangentAt(clamp(s, .001, .999), T2); const o0 = 1 - ss(u / .16), o1 = ss((u - .84) / .16); T.x -= fb.a.off[0] * o0 + fb.b.off[0] * o1; T.z -= fb.a.off[1] * o0 + fb.b.off[1] * o1; let yaw = Math.atan2(T2.x, T2.z); yaw += wrap(fb.endYaw - yaw) * ss((s - .92) / .08); const pull = .05 * sin(ferry.phase * 2 * PI) * sat(fb.speed), x = T.x + sin(fb.yaw) * pull, z = T.z + cos(fb.yaw) * pull, dy = wrap(yaw - fb.yaw);
      fb.speed += (Math.hypot(x - fb.pos.x, z - fb.pos.z) / Math.max(dt, 1e-4) - fb.speed) * (1 - Math.exp(-dt * 8)); fb.pos.x = x; fb.pos.z = z; fb.yaw += dy * (1 - Math.exp(-dt * 5)); fb.lean = -.02 * sin(ferry.phase * 2 * PI); wakeOf(fb, dt); ferry.t = u;
      if (fb.t >= 1) { fb.state = 'home'; fb.speed = 0; fb.lean = 0; ferry.dockedAt = fb.to; fb.vr += .22; fb.pos.x = (fb.to === 'town' ? TOWN : ISLE).x; fb.pos.z = (fb.to === 'town' ? TOWN : ISLE).z; water?.ripple?.(fb.pos.x, fb.pos.z, .7); say('ferry', { at: fb.to }); const f = fb.done; fb.done = null; f?.(); }
    }
    // one long oar: catch, pull, lift, swing back
    ferry.rowing += (want - ferry.rowing) * (1 - Math.exp(-dt * 2.2)); const R = ferry.rowing; if (R > .02) { const p0 = ferry.phase; ferry.phase = (ferry.phase + dt / 1.9 * (.6 + .4 * R)) % 1; if (p0 > .93 && ferry.phase < .5 && R > .5) { ferry.local(-2.3, 0, -.6, T); water?.ripple?.(T.x, T.z, .55); } }
    const f = ferry.phase, pull = f < .5, q = pull ? f * 2 : f * 2 - 1, sw = pull ? mix(.50, -.55, ss(q)) : mix(-.55, .50, ss(q)), dip = pull ? ss(q / .16) * ss((1 - q) / .16) : 0; ferry.stroke = sw;
    const near = 1 - ss((Math.min(Math.hypot(fb.pos.x - TOWN.x, fb.pos.z - TOWN.z), Math.hypot(fb.pos.x - ISLE.x, fb.pos.z - ISLE.z)) - 3) / 2.5), swing = mix(-1.28, mix(sw, -1.02 + sw * .55, near), R), el = mix(.10, mix(.20, .50, dip), R), roll = mix(0, dip * 1.25, R), ce = cos(el);
    const m = oarMesh.matrix, X = T.set(-ce * cos(swing), -sin(el), ce * sin(swing)), Y = v3(0, 1, 0).addScaledVector(X, -X.y).normalize(), Z = v3(0, 0, 0).crossVectors(X, Y); Y.applyAxisAngle(X, roll); Z.applyAxisAngle(X, roll); m.makeBasis(X, Y, Z).setPosition(...fb.ex.pivot).premultiply(fb.mesh.matrix); oarMesh.matrixWorldNeedsUpdate = true;
    for (let i = riders.length - 1; i >= 0; i--) {
      const r = riders[i], c = r.c, D = .95; r.k = Math.min(1, r.k + dt / D); if (r.off) T.copy(r.to); else r.role === 'seat' ? ferry.seat(T) : ferry.rowerPos(T); const k = ss(r.k);
      if (r.k < 1) { const y0 = r.from.y, y1 = T.y; T.set(mix(r.from.x, T.x, k), mix(y0, y1, k) + .22 * 4 * k * (1 - k), mix(r.from.z, T.z, k)); c.face?.(Math.atan2((r.off ? r.to.x : fb.pos.x) - r.from.x, (r.off ? r.to.z : fb.pos.z) - r.from.z), false); }
      else if (!r.off) c.face?.(fb.yaw, r.set && fb.state === 'sailing'); c.setPos ? c.setPos(T.x, T.y, T.z) : c.root.position.copy(T);
      if (r.k >= 1 && !r.set && !r.off) { r.set = true; c.play?.(r.role === 'seat' ? 'sit' : 'hold'); fb.rock(.5); const f = r.done; r.done = null; f?.(); }
      if (r.k >= 1 && r.off) { riders.splice(i, 1); c.play?.('idle'); const f = r.done; r.done = null; f?.(); }
    }
  }

  // ------------------------------------------------------------ drawbridge: deck, balance beams and chains turn as a parallelogram
  const UP = 78 * PI / 180, H = v3(...A.bridge.hinge), TOP = v3(...A.bridge.top), deck = add(geo('deck'), dynMaterial(), { name: 'bridge_deck' }), skyMat = dynMaterial({ uniforms: { uProbeR: openSky } }), arms = add(geo('arms'), skyMat, { name: 'bridge_arms' }), chains = add(geo('chains'), skyMat, { name: 'bridge_chains', cast: false });
  deck.material.uniforms.uBaseY.value = 1.2; deck.position.copy(H); arms.position.copy(TOP); let brA = UP, brV = 0, brMode = null, brT = 0, brDone = null; const tip = pack.get('arms').extra.tip;
  const bridge = { get t() { return 1 - brA / UP; }, get angle() { return brA; }, down: false, lower(f, o) { const [done, op] = cb(f, o); if (op.instant) { bridge.setDown(); done?.(); return; } if (bridge.down || brMode === 'down') { done?.(); return; } brMode = 'down'; brT = 0; brDone = done; }, raise(f, o) { const [done, { instant }] = cb(f, o); bridge.down = false; if (instant) { brA = UP; brMode = null; pose(); done?.(); } else { brMode = 'up'; brT = 0; brDone = done; } }, setDown() { brA = 0; brMode = null; bridge.down = true; pose(); }, deck, arms };
  function pose() { deck.rotation.z = arms.rotation.z = brA; const c = cos(brA), s = sin(brA); chains.position.set(TOP.x + c * tip[0] - s * tip[1], TOP.y + s * tip[0] + c * tip[1], TOP.z); chains.rotation.x = 0; }
  function moveBridge(dt) {
    if (!brMode) return; brT += dt;
    if (brMode === 'down') {      // the beams creak loose, gravity takes over, the weight slows it, a soft bump on the sill
      const D = 3.4, t = brT / D; if (t < 1) { const k = t < .12 ? .012 * sin(t / .12 * PI) * -1 : 0; brA = UP * (1 - ss((t - .10) / .90) ** 1.15 + k * -1); } else { const b = brT - D; if (!bridge.hit) { bridge.hit = true; say('bridgeDown', { x: -.9, z: .6 }); water?.ripple?.(-2.4, .6, 1.1); water?.ripple?.(-3.6, 1.4, .8); } brA = .035 * Math.exp(-b * 5.5) * Math.abs(sin(b * 9)); if (b > .9) { brA = 0; brMode = null; bridge.hit = false; bridge.down = true; const f = brDone; brDone = null; f?.(); } }
    } else { brA = UP * ss(brT / 3.2); if (brT >= 3.2) { brMode = null; const f = brDone; brDone = null; f?.(); } }
    pose();
  }
  pose(); pickables.push({ obj: arms, radius: 2.2, kind: 'bridge', id: 'bridge' });

  // ------------------------------------------------------------ doors. Inward, to 87 degrees: further would sink the leaf into the side wall of the hall
  const OPEN = 87 * PI / 180, D = {}, P0 = U.uProbeR.value;
  for (const [k, h] of Object.entries(A.houses)) {
    const pr = { value: new THREE.Vector4().copy(P0) }, m = dynMaterial({ uniforms: { uProbeR: pr } }), o = add(painted('door', [DOORS[k] || '#6b7f58'], h.g, 1.6), m, { reflect: false, name: 'door_' + k }); m.uniforms.uBaseY.value = h.door[1]; o.position.set(...h.hinge); o.rotation.y = h.rot; D[k] = { o, h, pr, a: 0, v: 0, to: 0 };
  }
  const doors = { open(k, f) { const { instant } = cb(f)[1], d = D[k]; if (!d) return; d.to = 1; if (instant) d.a = 1; }, close(k, f) { const { instant } = cb(f)[1], d = D[k]; if (!d) return; d.to = 0; if (instant) d.a = 0; }, t: k => D[k]?.a ?? 0, all: D };
  function swing(dt) {
    for (const k in D) {
      const d = D[k]; if (d.to !== d.a || d.v || !d.init) { const w = d.to ? 3.6 : 4.4, n = dt > .02 ? 2 : 1, h = dt / n; for (let i = 0; i < n; i++) { d.v += (w * w * (d.to - d.a) - 2 * .82 * w * d.v) * h; d.a += d.v * h; } if (d.a < 0) { d.a = 0; d.v *= -.2; } if (d.a > 1.02) { d.a = 1.02; d.v = 0; } if (Math.abs(d.to - d.a) < .0006 && Math.abs(d.v) < .003) { d.a = d.to; d.v = 0; } d.o.rotation.y = d.h.rot + d.a * OPEN; }
      const q = P0, f = .7 * (1 - d.a) + .1; d.pr.value.set(q.x - d.h.dir[0] * f, q.y - d.h.dir[2] * f, q.z, q.w); d.init = true;       // closed: read the moon just outside the wall, not inside it
    }
  }

  // ------------------------------------------------------------ clock: stopped at 8:20; once the gear is back it runs on to midnight, then ticks
  const hands = A.clock.flatMap(c => ['handS', 'handL'].map((n, i) => { const g = new THREE.Group(), o = add(geo(n), skyMat, { reflect: false, cast: false, parent: g, name: 'clock_' + n }); g.position.set(...c.p); g.position.x += sin(c.rot) * .02; g.position.z += cos(c.rot) * .02; g.rotation.y = c.rot; root.add(g); return { o, i }; }));
  let min = 8 * 60 + 20, ck = -1, tick = 0, shown = min; const clock = { running: false, minutes: () => shown, start(f) { const { instant } = cb(f)[1]; if (clock.running) return; clock.running = true; ck = instant ? 9 : 0; }, stop() { clock.running = false; ck = -1; min = 500; } };
  function turn(dt) {
    if (ck >= 0) { ck += dt; if (ck < 5.2) { const t = ck / 5.2; min = ck < .7 ? 500 + 1.2 * sin(ck * 26) * sat(ck * 2) : mix(500, 720, ss((ck - .7) / 4.5)); shown = min; } else { tick += dt; if (tick >= 1) { tick -= 1; min += 1; } if (min < 720) min = 720; const k = sat(tick / .16); shown = min - 1 + 1 * (k < 1 ? k * k * (2.7 * k - 1.7) : 1 + .10 * Math.exp(-(tick - .16) * 9) * sin((tick - .16) * 40)); } }
    for (const h of hands) h.o.rotation.z = -(h.i ? shown / 60 : shown / 720) * 2 * PI;
  }

  // ------------------------------------------------------------ bell
  const bellG = new THREE.Group(), bellM = add(geo('bell'), skyMat, { reflect: false, parent: bellG, name: 'bell' }), clap = add(geo('clapper'), skyMat, { reflect: false, cast: false, parent: bellG, name: 'clapper' }); bellG.position.set(A.bell[0], A.bell[1] + .48, A.bell[2]); clap.position.set(0, -.20, 0); root.add(bellG); pickables.push({ obj: bellM, radius: 1.6, kind: 'bell', id: 'bell' });
  let ba = 0, bv = 0, ca = 0, cv = 0, left = 0, total = 0, side = 0; const bell = { ring(n = 3) { if (typeof n !== 'number') n = 3; left += n; total = left; if (Math.abs(bv) + Math.abs(ba) < .05) bv = 1.1; }, get ringing() { return left > 0; }, get angle() { return ba; } };
  function peal(dt) {
    if (!left && Math.abs(ba) + Math.abs(bv) + Math.abs(ca - ba) < 1e-4) return; const n = Math.ceil(dt / .012), h = dt / n, w = 2 * PI / 1.75;
    for (let i = 0; i < n; i++) {
      const e = .5 * bv * bv + .5 * w * w * ba * ba, eT = .5 * (w * .50) ** 2, drive = left > 0 ? (e < eT ? 1.5 : -.4) : -.42; bv += (-w * w * ba + drive * bv) * h; ba += bv * h; cv += (-((w * 1.28) ** 2) * ca - .5 * cv) * h; ca += cv * h; const rel = ca - ba, lim = .40;
      if (Math.abs(rel) > lim) { ca = ba + Math.sign(rel) * lim; cv = bv - (cv - bv) * .25; const s = Math.sign(rel); if (left > 0 && s !== side) { side = s; left--; say('bell', { big: true, k: total - left, n: total, x: A.bell[0], y: A.bell[1], z: A.bell[2] }); } }
    }
    bellG.rotation.x = 0; bellM.rotation.x = ba; clap.position.set(0, -.20 * cos(ba), -.20 * sin(ba)); clap.rotation.x = ca;
  }

  // ------------------------------------------------------------ lighthouse optic and its two soft shafts of light
  const lensMat = dynMaterial({ uniforms: { uProbeR: openSky } }), lensM = add(geo('lens'), lensMat, { cast: false, reflect: false, name: 'lens' }); lensM.position.set(...A.beam); lensMat.uniforms.uEmisCol.value.set(1, .66, .34);
  const bg = (() => { const p = [], ix = [], ns = 28, nl = 14; for (const s of [1, -1]) { const o = p.length / 3; for (let i = 0; i <= nl; i++) for (let j = 0; j <= ns; j++) p.push((i / nl) ** 1.6, j / ns * 2 * PI, s); for (let i = 0; i < nl; i++) for (let j = 0; j < ns; j++) { const a = o + i * (ns + 1) + j; ix.push(a, a + 1, a + ns + 1, a + 1, a + ns + 2, a + ns + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(v3(0, 0, 0), 96); return g; })();
  const beamMat = material({ uniforms: { uOn: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vert: /* glsl */`out vec3 vP,vN,vA; out float vS; void main(){ float u=position.x,s=position.z,c=cos(position.y),q=sin(position.y),r=mix(.40,3.3,u); vec3 p=vec3(s*(.62+u*92.),r*c-u*2.4,r*q); mat3 M=mat3(modelMatrix); vP=(modelMatrix*vec4(p,1.)).xyz; vN=M*vec3(0.,c,q); vA=normalize(M*vec3(s*92.,-2.4,0.)); vS=u; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
    frag: /* glsl */`uniform float uOn; in vec3 vP,vN,vA; in float vS;
float h2(vec3 p){ p=fract(p*.3183+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float nz(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h2(i),h2(i+vec3(1,0,0)),f.x),mix(h2(i+vec3(0,1,0)),h2(i+vec3(1,1,0)),f.x),f.y),mix(mix(h2(i+vec3(0,0,1)),h2(i+vec3(1,0,1)),f.x),mix(h2(i+vec3(0,1,1)),h2(i+vec3(1,1,1)),f.x),f.y),f.z); }
void main(){ if(vP.y<uClipY) discard; vec3 V=cameraPosition-vP; float d=length(V); V/=d; float ca=dot(V,vA); vec3 W=V-vA*ca; float sn=max(length(W),.05); float ch=abs(dot(normalize(vN),W/sn)); float r=mix(.40,3.3,vS);
 vec3 q=vP*vec3(.16,.30,.16)+vec3(uTime*.10,0.,uTime*.05); float fog=.45+.75*nz(q)+.35*nz(q*2.7+3.);
 float I=pow(ch,1.9)*min(1./sn,2.2)*exp(-vS*2.7)*(1.-smoothstep(.72,1.,vS))*(.50/(r+.35))*fog*smoothstep(1.5,9.,d)*exp(-d*.0045); outColor=vec4(vec3(1.,.74,.45)*I*uOn,1.); }` });
  const beam = add(bg, beamMat, { cast: false, name: 'beam' }); beam.position.copy(lensM.position); beam.visible = false; beam.renderOrder = 20;
  let la = -1.02, lv = 0, ll = 0, lon = false, lt = 0; const lens = { on(f) { const { instant } = cb(f)[1]; if (lon) return; lon = true; if (instant) { ll = 1; lv = 2 * PI / 17; lt = 9; } }, off() { lon = false; ll = lv = lt = 0; }, get t() { return ll; }, get lit() { return lon; }, get angle() { return la; }, mesh: lensM, beam };
  function shine(dt, t) { if (lon) { lt += dt; ll = ss(lt / 2.6); lv += (2 * PI / 17 * ss((lt - 1.6) / 4) - lv) * (1 - Math.exp(-dt * 1.4)); la += lv * dt; } lensM.rotation.y = beam.rotation.y = la; lensMat.uniforms.uEmis.value = ll * .42; beamMat.uniforms.uOn.value = ss((ll - .25) / .75) * .55 * (1 + .02 * sin(t * 7)); beam.visible = ll > .25; }
  pickables.push({ obj: lensM, radius: 2, kind: 'lens', id: 'lens' });

  // ------------------------------------------------------------ halo round every boat lantern, so a far light in the fog reads as a light (and is mirrored in the water)
  const all = [...boats, ...moored, fb], hp = new Float32Array(all.length * 3), hl = new Float32Array(all.length), hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3).setUsage(THREE.DynamicDrawUsage)); hg.setAttribute('aL', new THREE.BufferAttribute(hl, 1).setUsage(THREE.DynamicDrawUsage)); hg.boundingSphere = new THREE.Sphere(v3(0, 0, 40), 140);
  const haloMat = material({ uniforms: { uPx: { value: 400 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vert: /* glsl */`in float aL; out float vL; uniform float uPx; void main(){ vec4 v=viewMatrix*vec4(position,1.); float d=-v.z; vL=aL*exp(-d*.010)*smoothstep(1.2,4.,d); float s=uPx*1.15/d,m=uPx*.030; vL*=mix(1.,.55,smoothstep(m,0.,s-m)); v.z+=.35; gl_Position=projectionMatrix*v; gl_PointSize=aL<.01?0.:clamp(max(s,m),2.,220.); if(aL<.01) gl_Position=vec4(2.,2.,2.,1.); }`,
    frag: /* glsl */`in float vL; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float g=(1.-r); outColor=vec4(vec3(1.,.55,.22)*vL*g*g*(.10+.85*exp(-r*26.)),1.); }` });
  const halo = new THREE.Points(hg, haloMat); halo.name = 'halos'; halo.renderOrder = 19; halo.userData.noShadow = true; const vp = new THREE.Vector4(); halo.onBeforeRender = (r, s, cam) => { r.getCurrentViewport(vp); haloMat.uniforms.uPx.value = vp.w * .5 * cam.projectionMatrix.elements[5]; haloMat.uniformsNeedUpdate = true; }; root.add(halo);

  // ------------------------------------------------------------ frame
  function update(dt) {
    const t = U.uTime.value; dt = Math.min(dt, .1);
    for (const b of boats) if (b.state === 'sailing') sail(b, dt); else if (b.state === 'home') b.level += (1 - b.level) * Math.min(1, dt * 2);
    row(0, t); for (const b of all) if (b.mesh.visible) float(b, dt, t); row(dt, t); ferry.seat(T); ferry.seat.x = T.x; ferry.seat.y = T.y; ferry.seat.z = T.z; ferry.seat2(T); ferry.seat2.x = T.x; ferry.seat2.y = T.y; ferry.seat2.z = T.z;
    bend(dt); moveBridge(dt); swing(dt); turn(dt); peal(dt); shine(dt, t);
    all.forEach((b, i) => { b.lampPos.toArray(hp, i * 3); hl[i] = b.mesh.visible ? b.level : 0; }); hg.attributes.position.needsUpdate = hg.attributes.aL.needsUpdate = true;
  }
  /** a tap: the boat rocks and its little bell answers */
  function poke(p) { const o = p?.obj || p?.mesh || p, b = typeof p === 'number' ? boats[p] : typeof p === 'string' ? all.find(q => q.id === p) : all.find(q => q.mesh === o); if (!b) return false; b.rock(1); water?.ripple?.(b.pos.x + cos(b.yaw) * 1.1, b.pos.z - sin(b.yaw) * 1.1, .7); water?.ripple?.(b.pos.x - cos(b.yaw) * 1.1, b.pos.z + sin(b.yaw) * 1.1, .5); say('bell', { small: true, id: b.id, x: b.pos.x, y: 1.5, z: b.pos.z }); return true; }
  function reset() { for (const b of boats) { b.state = 'away'; b.mesh.visible = false; b.level = 0; b.done = null; if (b.ropes) for (const r of b.ropes) { r.on = 0; r.g = 0; } } riders.length = 0; fb.state = 'home'; fb.pos.set(TOWN.x, 0, TOWN.z); fb.yaw = E; ferry.dockedAt = 'town'; ferry.lit = false; ferry.rowing = 0; bridge.raise(true); for (const k in D) doors.close(k, true); clock.stop(); lens.off(); left = 0; }
  const counts = { boats: boats.length, moored: moored.length, ferry: 1, doors: Object.keys(D).length, clockFaces: A.clock.length, bell: 1, lens: 1, bridge: 1, get home() { return boats.filter(b => b.state === 'home').length; } };
  update(1e-4); for (let i = 0; i < 40; i++) for (const b of all) float(b, .05, U.uTime.value + i * .05 - 2);
  return { root, boats, moored, sendHome, ferry, bridge, doors, clock, bell, lens, lights, poke, reset, swell, update, pickables, counts, landing: { x: 29.1, y: 1.02, z: 12.6 }, all };
}
