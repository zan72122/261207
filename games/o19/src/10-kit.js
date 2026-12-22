/* ============================================================
   10-kit  造形キット：形を数式から作るための小さな道具箱
   ============================================================ */
const TAU = Math.PI * 2, PI = Math.PI, HPI = Math.PI / 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mod = (a, n) => ((a % n) + n) % n;
const sin = Math.sin, cos = Math.cos, abs = Math.abs, sqrt = Math.sqrt, max = Math.max, min = Math.min, exp = Math.exp;
function mulberry(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry(1919);

/* 色：OKLCH で定義して線形RGBへ（純白・純黒・無彩色の灰は使わない） */
function ok(L, Ch, h) {
  const a = Ch * cos(h * PI / 180), b = Ch * sin(h * PI / 180);
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
  return [
    max(0, 4.0767416621 * l - 3.3077115913 * m + .2309699292 * s),
    max(0, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s),
    max(0, -.0041960863 * l - .7034186147 * m + 1.707614701 * s)];
}
/* 素材番号 */
const MT = { PAINT: 0, BRASS: 1, WOOD: 2, TIN: 3, PORC: 4, CLOTH: 5, GLOW: 6, STEEL: 7, JEWEL: 8, SKIN: 9 };
/* 共通の色 */
const COL = {
  brass: ok(.755, .128, 78), brassD: ok(.58, .11, 68), rose: ok(.80, .09, 45), steel: ok(.68, .022, 245), blued: ok(.42, .13, 262),
  ivory: ok(.94, .03, 85), cream: ok(.91, .045, 80), pink: ok(.76, .13, 5), hotpink: ok(.66, .19, 5), red: ok(.58, .20, 25), ruby: ok(.50, .20, 15),
  mint: ok(.83, .09, 170), teal: ok(.58, .10, 195), sky: ok(.76, .10, 235), navy: ok(.32, .08, 265), lilac: ok(.76, .11, 305), violet: ok(.52, .16, 300),
  yellow: ok(.87, .14, 90), orange: ok(.74, .16, 55), leaf: ok(.62, .13, 145), green: ok(.52, .11, 150),
  maple: ok(.80, .07, 70), oak: ok(.66, .085, 62), walnut: ok(.42, .06, 48), mahog: ok(.40, .085, 38), dark: ok(.24, .03, 300), skin: ok(.88, .05, 55), blush: ok(.74, .13, 20)
};

/* ---- 形の入れ物 ---- */
class G {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.i = []; }
  get count() { return this.p.length / 3; }
  v(x, y, z, a, b, c) { this.p.push(x, y, z); this.n.push(a, b, c); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
  quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  paint(col, mat = 0, tint = 0) { const n = this.count; this.c = new Array(n * 3); this.m = new Array(n * 3); for (let k = 0; k < n; k++) { this.c[k * 3] = col[0]; this.c[k * 3 + 1] = col[1]; this.c[k * 3 + 2] = col[2]; this.m[k * 3] = mat; this.m[k * 3 + 1] = tint; this.m[k * 3 + 2] = 1; } return this; }
  /* 頂点ごとの塗り分け：f(x,y,z) が [色,素材,差し色] を返す（null なら据え置き） */
  paintBy(f) { const n = this.count; for (let k = 0; k < n; k++) { const r = f(this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2], this.n[k * 3], this.n[k * 3 + 1], this.n[k * 3 + 2]); if (!r) continue; if (r[0]) { this.c[k * 3] = r[0][0]; this.c[k * 3 + 1] = r[0][1]; this.c[k * 3 + 2] = r[0][2]; } if (r[1] !== undefined) this.m[k * 3] = r[1]; if (r[2] !== undefined) this.m[k * 3 + 1] = r[2]; } return this; }
  move(x, y, z) { const p = this.p; for (let k = 0; k < p.length; k += 3) { p[k] += x; p[k + 1] += y; p[k + 2] += z; } return this; }
  scale(x, y = x, z = x) { const p = this.p, n = this.n; for (let k = 0; k < p.length; k += 3) { p[k] *= x; p[k + 1] *= y; p[k + 2] *= z; let a = n[k] / x, b = n[k + 1] / y, c = n[k + 2] / z; const l = Math.hypot(a, b, c) || 1; n[k] = a / l; n[k + 1] = b / l; n[k + 2] = c / l; } if (x * y * z < 0) { const i = this.i; for (let k = 0; k < i.length; k += 3) { const t = i[k]; i[k] = i[k + 1]; i[k + 1] = t; } } return this; }
  _rot(a, u, v) { const s = sin(a), c = cos(a); for (const q of [this.p, this.n]) for (let k = 0; k < q.length; k += 3) { const x = q[k + u], y = q[k + v]; q[k + u] = x * c - y * s; q[k + v] = x * s + y * c; } return this; }
  rx(a) { return this._rot(a, 1, 2); } ry(a) { return this._rot(a, 2, 0); } rz(a) { return this._rot(a, 0, 1); }
  /* 自由変形：f(x,y,z)->[x,y,z]。法線は近傍差分で直す */
  warp(f) { const e = 1e-3, p = this.p, n = this.n; for (let k = 0; k < p.length; k += 3) { const x = p[k], y = p[k + 1], z = p[k + 2]; let nx = n[k], ny = n[k + 1], nz = n[k + 2]; let tx = abs(nx) < .8 ? 1 : 0, ty = 1 - tx; let ax = ty * nz, ay = -tx * nz, az = tx * ny - ty * nx; const l = Math.hypot(ax, ay, az); ax /= l; ay /= l; az /= l; const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax; const o = f(x, y, z), u = f(x + ax * e, y + ay * e, z + az * e), v = f(x + bx * e, y + by * e, z + bz * e); const ux = u[0] - o[0], uy = u[1] - o[1], uz = u[2] - o[2], vx = v[0] - o[0], vy = v[1] - o[1], vz = v[2] - o[2]; let cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx; const L = Math.hypot(cx, cy, cz) || 1; p[k] = o[0]; p[k + 1] = o[1]; p[k + 2] = o[2]; n[k] = cx / L; n[k + 1] = cy / L; n[k + 2] = cz / L; } return this; }
  add(...gs) { for (const g of gs) { if (!g) continue; const o = this.count; if (g.c.length !== g.p.length) g.paint(COL.ivory); for (let k = 0; k < g.p.length; k++) { this.p.push(g.p[k]); this.n.push(g.n[k]); this.c.push(g.c[k]); this.m.push(g.m[k]); } for (let k = 0; k < g.i.length; k++) this.i.push(g.i[k] + o); } return this; }
  copy() { const g = new G(); g.p = this.p.slice(); g.n = this.n.slice(); g.c = this.c.slice(); g.m = this.m.slice(); g.i = this.i.slice(); return g; }
  build() {
    if (this.c.length !== this.p.length) this.paint(COL.ivory);
    const b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.p), 3));
    b.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(this.n), 3));
    b.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.c), 3));
    b.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(this.m), 3));
    b.setIndex(new THREE.BufferAttribute(this.count > 65535 ? new Uint32Array(this.i) : new Uint16Array(this.i), 1));
    return b;
  }
}
const merge = (...gs) => new G().add(...gs);

/* ---- 回転体（ろくろ）。角の立つ所は自動で折り目にする ---- */
function lathe(prof, seg = 28, crease = 32, a0 = 0, a1 = TAU) {
  const g = new G(), cr = cos(crease * PI / 180), N = []; { let q = 0; const L = prof.length; for (let k = 0; k < L; k++) { const a = prof[k], b = prof[(k + 1) % L]; q += a[0] * b[1] - b[0] * a[1]; } if (q < -1e-7 || (L === 2 && abs(prof[0][1] - prof[1][1]) < 1e-6 && prof[1][0] > prof[0][0])) prof = prof.slice().reverse(); } // 輪郭の向きをそろえ、必ず外向きの面にする
  for (let k = 0; k < prof.length - 1; k++) { const dx = prof[k + 1][0] - prof[k][0], dy = prof[k + 1][1] - prof[k][1], l = Math.hypot(dx, dy) || 1; N.push([dy / l, -dx / l]); }
  const rows = [];
  const row = (pt, n) => { const s = g.count; for (let j = 0; j <= seg; j++) { const a = a0 + (a1 - a0) * j / seg; g.v(pt[0] * cos(a), pt[1], -pt[0] * sin(a), n[0] * cos(a), n[1], -n[0] * sin(a)); } return s; };
  for (let k = 0; k < prof.length - 1; k++) {
    const nm = (o) => { if (!o) return N[k]; const d = o[0] * N[k][0] + o[1] * N[k][1]; if (d < cr) return N[k]; const x = o[0] + N[k][0], y = o[1] + N[k][1], l = Math.hypot(x, y); return [x / l, y / l]; };
    const A = row(prof[k], nm(N[k - 1])), B = row(prof[k + 1], nm(N[k + 1]));
    for (let j = 0; j < seg; j++) { if (prof[k][0] > 1e-6) g.tri(A + j, A + j + 1, B + j + 1); if (prof[k + 1][0] > 1e-6) g.tri(A + j, B + j + 1, B + j); }
  }
  return g;
}
/* 滑らかな輪郭（Catmull-Rom） */
function curvePts(pts, n, closed = false) {
  const out = [], L = pts.length, segs = closed ? L : L - 1, D = pts[0].length;
  for (let s = 0; s < segs; s++) for (let k = 0; k < n; k++) {
    const t = k / n, P = i => closed ? pts[mod(i, L)] : pts[clamp(i, 0, L - 1)], a = P(s - 1), b = P(s), c = P(s + 1), d = P(s + 2), q = [];
    for (let x = 0; x < D; x++) q.push(.5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t * t + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t * t * t));
    out.push(q);
  }
  if (!closed) out.push(pts[L - 1].slice());
  return out;
}
/* ---- 押し出し（面取りつき）。輪郭はXY平面、厚みは+Z ---- */
const area = c => { let s = 0; for (let k = 0; k < c.length; k++) { const a = c[k], b = c[(k + 1) % c.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function extr(outline, holes = [], h = .1, bev = .015, opt = {}) {
  const g = new G(), cr = cos((opt.crease || 34) * PI / 180), top = [], conts = [];
  const norm = (c, ccw) => (area(c) > 0) === ccw ? c : c.slice().reverse();
  conts.push(norm(outline, true)); for (const q of holes) conts.push(norm(q, false));
  const ts = opt.topScale || 1;
  for (const c of conts) {
    const L = c.length, en = [], inset = [];
    for (let k = 0; k < L; k++) { const a = c[k], b = c[(k + 1) % L], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; en.push([dy / l, -dx / l]); }
    for (let k = 0; k < L; k++) { const p = en[mod(k - 1, L)], q = en[k]; let mx = p[0] + q[0], my = p[1] + q[1]; const ml = Math.hypot(mx, my) || 1; mx /= ml; my /= ml; const s = bev / max(.45, mx * q[0] + my * q[1]); inset.push([(c[k][0] - mx * s) * ts, (c[k][1] - my * s) * ts]); }
    top.push(inset);
    for (let k = 0; k < L; k++) {
      const a = c[k], b = c[(k + 1) % L], ia = inset[k], ib = inset[(k + 1) % L], e = en[k], p = en[mod(k - 1, L)], q = en[(k + 1) % L];
      const nn = o => { if (o[0] * e[0] + o[1] * e[1] < cr) return e; const x = o[0] + e[0], y = o[1] + e[1], l = Math.hypot(x, y); return [x / l, y / l]; };
      const na = nn(p), nb = nn(q);
      const v0 = g.v(a[0], a[1], 0, na[0], na[1], 0), v1 = g.v(b[0], b[1], 0, nb[0], nb[1], 0), v2 = g.v(lerp(b[0], ib[0], ts < 1 ? .85 : 0), lerp(b[1], ib[1], ts < 1 ? .85 : 0), h - bev, nb[0], nb[1], 0), v3 = g.v(lerp(a[0], ia[0], ts < 1 ? .85 : 0), lerp(a[1], ia[1], ts < 1 ? .85 : 0), h - bev, na[0], na[1], 0);
      g.quad(v0, v1, v2, v3);
      if (bev > 0) { const s = Math.SQRT1_2, w0 = g.v(g.p[v3 * 3], g.p[v3 * 3 + 1], h - bev, na[0] * s, na[1] * s, s), w1 = g.v(g.p[v2 * 3], g.p[v2 * 3 + 1], h - bev, nb[0] * s, nb[1] * s, s), w2 = g.v(ib[0], ib[1], h, nb[0] * s, nb[1] * s, s), w3 = g.v(ia[0], ia[1], h, na[0] * s, na[1] * s, s); g.quad(w0, w1, w2, w3); }
    }
  }
  const V2 = c => c.map(q => new THREE.Vector2(q[0], q[1]));
  const cv = V2(top[0]), hv = top.slice(1).map(V2), f = THREE.ShapeUtils.triangulateShape(cv, hv), all = cv.concat(...hv), base = g.count;
  for (const q of all) g.v(q.x, q.y, h, 0, 0, 1);
  for (const t of f) g.tri(base + t[0], base + t[1], base + t[2]);
  if (opt.back) { const b2 = g.count, fl = [].concat(...conts); for (const q of fl) g.v(q[0], q[1], 0, 0, 0, -1); for (const t of f) g.tri(b2 + t[2], b2 + t[1], b2 + t[0]); }
  return g;
}
const flat = g => g.rx(-HPI);                          // XY平面の形を床置き（+Yが上）にする
const circ = (r, n = 32, cx = 0, cy = 0, a0 = 0) => { const o = []; for (let k = 0; k < n; k++) { const a = a0 + TAU * k / n; o.push([cx + r * cos(a), cy + r * sin(a)]); } return o; };
function rrect(w, h, r, n = 5) { const o = []; for (const [sx, sy, a] of [[1, 1, 0], [-1, 1, HPI], [-1, -1, PI], [1, -1, PI * 1.5]]) for (let k = 0; k <= n; k++) { const t = a + HPI * k / n; o.push([sx * (w / 2 - r) + r * cos(t), sy * (h / 2 - r) + r * sin(t)]); } return o; }
const rbox = (w, h, d, r = .02, n = 3) => { const b = min(r, w * .3, h * .3, d * .3); const g = flat(extr(rrect(w, d, max(b * 1.2, .001), n), [], h, b, { back: true })); return g; };   // 底面 y=0
/* 球・楕円体 */
function ball(r = 1, w = 16, h = 11, ry = r, rz = r) { const g = new G(); for (let j = 0; j <= h; j++) for (let k = 0; k <= w; k++) { const t = PI * j / h, a = TAU * k / w, x = sin(t) * cos(a), y = cos(t), z = -sin(t) * sin(a); const l = Math.hypot(x / r, y / ry, z / rz); g.v(x * r, y * ry, z * rz, x / r / l, y / ry / l, z / rz / l); } for (let j = 0; j < h; j++) for (let k = 0; k < w; k++) { const a = j * (w + 1) + k, b = a + w + 1; if (j < h - 1) g.tri(a, b, b + 1); if (j > 0) g.tri(a, b + 1, a + 1); } return g; }
const cyl = (r0, r1, h, seg = 18, bev = 0) => lathe(bev ? [[0, 0], [r0, 0], [r1, h - bev], [r1 - bev, h], [0, h]] : [[0, 0], [r0, 0], [r1, h], [0, h]], seg);
/* 管：点列に沿って掃引。rは数値か関数(t) */
function tube(pts, r, rs = 8, closed = false, squash = 1) {
  const g = new G(), n = pts.length, R = typeof r === 'function' ? r : () => r; let U = null; const fr = [];
  for (let k = 0; k < n; k++) {
    const a = pts[closed ? mod(k - 1, n) : max(0, k - 1)], b = pts[closed ? (k + 1) % n : min(n - 1, k + 1)]; let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...t) || 1; t = t.map(q => q / l);
    if (!U) { U = abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; } const d = U[0] * t[0] + U[1] * t[1] + U[2] * t[2]; let u = [U[0] - d * t[0], U[1] - d * t[1], U[2] - d * t[2]]; const ul = Math.hypot(...u) || 1; u = u.map(q => q / ul); U = u;
    fr.push([u, [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], t]);
  }
  const ring = (k, nrm) => { const s = g.count, [u, w, t] = fr[k], q = R(n > 1 ? k / (n - 1) : 0); for (let j = 0; j <= rs; j++) { const a = TAU * j / rs, c = cos(a), e = sin(a) * squash; const dx = u[0] * c + w[0] * e, dy = u[1] * c + w[1] * e, dz = u[2] * c + w[2] * e; if (nrm) g.v(pts[k][0] + dx * q, pts[k][1] + dy * q, pts[k][2] + dz * q, nrm[0], nrm[1], nrm[2]); else { const c2 = cos(a), e2 = sin(a) / squash; let x = u[0] * c2 + w[0] * e2, y = u[1] * c2 + w[1] * e2, z = u[2] * c2 + w[2] * e2; const l = Math.hypot(x, y, z); g.v(pts[k][0] + dx * q, pts[k][1] + dy * q, pts[k][2] + dz * q, x / l, y / l, z / l); } } return s; };
  const S = []; for (let k = 0; k < n; k++) S.push(ring(k)); if (closed) S.push(S[0]);
  for (let k = 0; k < S.length - 1; k++) for (let j = 0; j < rs; j++) g.quad(S[k] + j, S[k + 1] + j, S[k + 1] + j + 1, S[k] + j + 1);
  if (!closed) for (const e of [0, n - 1]) { const sg = e ? 1 : -1, t = fr[e][2].map(q => q * sg), s = ring(e, t), c = g.v(pts[e][0], pts[e][1], pts[e][2], ...t); for (let j = 0; j < rs; j++) e ? g.tri(c, s + j + 1, s + j) : g.tri(c, s + j, s + j + 1); }
  // 巻き方向の補正
  { let s = 0; for (let k = 0; k < min(g.i.length, 600); k += 3) { const [a, b, c] = [g.i[k] * 3, g.i[k + 1] * 3, g.i[k + 2] * 3], p = g.p; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; s += (uy * vz - uz * vy) * g.n[a] + (uz * vx - ux * vz) * g.n[a + 1] + (ux * vy - uy * vx) * g.n[a + 2]; } if (s < 0) for (let k = 0; k < g.i.length; k += 3) { const t = g.i[k]; g.i[k] = g.i[k + 1]; g.i[k + 1] = t; } }
  return g;
}
const rod = (a, b, r, rs = 7) => tube([a, b], r, rs);
const torus = (R, r, n = 32, rs = 8) => { const p = []; for (let k = 0; k < n; k++) { const a = TAU * k / n; p.push([R * cos(a), 0, -R * sin(a)]); } return tube(p, r, rs, true); };
const radial = (n, f) => { const g = new G(); for (let k = 0; k < n; k++) { const q = f(k); if (q) g.add(q.ry(TAU * k / n)); } return g; };

/* ---- 歯車：モジュール m、圧力角20°のインボリュート歯形 ---- */
const MOD = 1 / 12;                                     // すべての噛み合いで共通のモジュール（ピッチ半径 = 歯数/24）
function gearOutline(N, m = MOD, internal = false) {
  const rp = N * m / 2, pa = 20 * PI / 180, rb = rp * cos(pa), add = internal ? m * 1.12 : m * .92, ded = internal ? m * .9 : m * 1.12, ra = rp + add, rf = max(rp - ded, rb * .6), out = [];
  const inv = r => { if (r <= rb) return 0; const t = sqrt(r * r / rb / rb - 1); return t - Math.atan(t); };
  const back = internal ? -.012 : .02, half = PI / 2 / N - back * m / rp / 2 + inv(rp), rs = max(rf, rb), K = N > 60 ? 3 : 4;
  for (let t = 0; t < N; t++) {
    const c = TAU * t / N, L = [];
    if (rf < rb) L.push([rf, half + .06 / N]);
    for (let k = 0; k <= K; k++) { const r = lerp(rs, ra, k / K); L.push([r, half - inv(r)]); }
    for (const [r, a] of L) out.push([r * cos(c - a), r * sin(c - a)]);
    for (const [r, a] of L.slice().reverse()) out.push([r * cos(c + a), r * sin(c + a)]);
  }
  return out;
}
/* 肉抜き窓：spokes本の腕を残した扇形の穴 */
function spokeHoles(n, r0, r1, w, curve = 0, k = 9) { const H = []; for (let s = 0; s < n; s++) { const o = [], a = TAU * s / n, b = TAU * (s + 1) / n; const e0 = w / 2 / r0, e1 = w / 2 / r1; for (let j = 0; j <= k; j++) { const t = lerp(a + e1, b - e1, j / k); o.push([r1 * cos(t + curve), r1 * sin(t + curve)]); } for (let j = 1; j < 5 && curve; j++) { const r = lerp(r1, r0, j / 5), e = w / 2 / r, t = b - e + curve * (r - r0) / (r1 - r0); o.push([r * cos(t), r * sin(t)]); } for (let j = 0; j <= k; j++) { const t = lerp(b - e0, a + e0, j / k); o.push([r0 * cos(t), r0 * sin(t)]); } for (let j = 1; j < 5 && curve; j++) { const r = lerp(r0, r1, j / 5), e = w / 2 / r, t = a + e + curve * (r - r0) / (r1 - r0); o.push([r * cos(t), r * sin(t)]); } H.push(o); } return H; }
function gear(N, h = .12, o = {}) {
  const m = o.m || MOD, rp = N * m / 2, holes = [];
  if (o.spokes) holes.push(...spokeHoles(o.spokes, o.r0 || rp * .3, o.r1 || rp - m * 2.6, o.w || rp * .13, o.curve || 0, N > 40 ? 12 : 7));
  if (o.drill) for (let k = 0; k < o.drill[0]; k++) { const a = TAU * k / o.drill[0]; holes.push(circ(o.drill[2], 14, o.drill[1] * cos(a), o.drill[1] * sin(a))); }
  if (o.bore) holes.push(circ(o.bore, o.boreN || 28));
  return flat(extr(gearOutline(N, m), holes, h, o.bev || .014, { topScale: o.top || 1 })).paint(o.col || COL.brass, o.mat ?? MT.BRASS);
}
/* 内歯車（外側も歯にできる）：Nin=内歯、Nout=外歯(0なら円 rOut) */
function ringGear(Nin, Nout, rOut, h = .12, bev = .014, extraHoles = []) { return flat(extr(Nout ? gearOutline(Nout) : circ(rOut, 180), [gearOutline(Nin, MOD, true), ...extraHoles], h, bev)).paint(COL.brass, MT.BRASS); }

/* ---- 陰関数の彫刻（SDF → Surface Nets）：木馬・動物・人形を継ぎ目なく彫る ---- */
const S = {
  sph: (x, y, z, cx, cy, cz, r) => Math.hypot(x - cx, y - cy, z - cz) - r,
  ell: (x, y, z, cx, cy, cz, a, b, c) => { x -= cx; y -= cy; z -= cz; const k = Math.hypot(x / a, y / b, z / c), q = Math.hypot(x / a / a, y / b / b, z / c / c); return q < 1e-9 ? -min(a, b, c) : k * (k - 1) / q; },
  cap: (x, y, z, a, b, r0, r1 = r0) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(px - bx * h, py - by * h, pz - bz * h) - lerp(r0, r1, h); },
  chain: (x, y, z, pts) => { let d = 1e9; for (let k = 0; k < pts.length - 1; k++) d = min(d, S.cap(x, y, z, pts[k], pts[k + 1], pts[k][3], pts[k + 1][3])); return d; },
  u: (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * .25; },
  cut: (a, b, k) => -S.u(-a, b, k)
};
function sculpt(f, lo, hi, cell) {
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1, V = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), g = new G(), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[at(i, j, k)] = f(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], e = cell * .35;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = []; let neg = 0; for (let q = 0; q < 8; q++) { const w = V[at(i + (q & 1), j + (q >> 1 & 1), k + (q >> 2))]; v.push(w); if (w < 0) neg++; } if (neg === 0 || neg === 8) continue;
    let x = 0, y = 0, z = 0, c = 0; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); c++; }
    x = lo[0] + (i + x / c) * cell; y = lo[1] + (j + y / c) * cell; z = lo[2] + (k + z / c) * cell;
    let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), d = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(a, b, d) || 1; id[at(i, j, k)] = g.v(x, y, z, a / l, b / l, d / l);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = V[at(i, j, k)] < 0;
    if (s !== V[at(i + 1, j, k)] < 0) { const q = [id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)]]; s ? g.quad(...q) : g.quad(...q.reverse()); }
    if (s !== V[at(i, j + 1, k)] < 0) { const q = [id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)]]; s ? g.quad(...q) : g.quad(...q.reverse()); }
    if (s !== V[at(i, j, k + 1)] < 0) { const q = [id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)]]; s ? g.quad(...q) : g.quad(...q.reverse()); }
  }
  return g;
}

/* ---- 置いた時の陰りを焼き込む：形をボクセルに置き換えて周囲の隠れ具合を測る ---- */
function bakeAO(list, strength = 1, ground = true) {
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const g of list) for (let k = 0; k < g.p.length; k++) { const a = k % 3; lo[a] = min(lo[a], g.p[k]); hi[a] = max(hi[a], g.p[k]); }
  const ext = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), c = ext / 44, n = [0, 1, 2].map(a => Math.ceil((hi[a] - lo[a]) / c) + 3), O = new Uint8Array(n[0] * n[1] * n[2]);
  const mark = (x, y, z) => { O[((x - lo[0]) / c + 1 | 0) + n[0] * (((y - lo[1]) / c + 1 | 0) + n[1] * ((z - lo[2]) / c + 1 | 0))] = 1; };
  for (const g of list) { const p = g.p, I = g.i; for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3, L = max(Math.hypot(p[b] - p[a], p[b + 1] - p[a + 1], p[b + 2] - p[a + 2]), Math.hypot(p[d] - p[a], p[d + 1] - p[a + 1], p[d + 2] - p[a + 2]), Math.hypot(p[d] - p[b], p[d + 1] - p[b + 1], p[d + 2] - p[b + 2])), s = clamp(Math.ceil(L / c * 1.3), 1, 24); for (let u = 0; u <= s; u++) for (let v = 0; v <= s - u; v++) { const f = u / s, h = v / s, w = 1 - f - h; mark(p[a] * w + p[b] * f + p[d] * h, p[a + 1] * w + p[b + 1] * f + p[d + 1] * h, p[a + 2] * w + p[b + 2] * f + p[d + 2] * h); } } }
  const D = []; for (let k = 0; k < 14; k++) { const y = 1 - (k + .5) / 14 * .92, r = sqrt(1 - y * y), a = k * 2.39996; D.push([r * cos(a), y, r * sin(a)]); }
  for (const g of list) for (let k = 0; k < g.count; k++) {
    const nx = g.n[k * 3], ny = g.n[k * 3 + 1], nz = g.n[k * 3 + 2], x0 = g.p[k * 3] + nx * c * 1.7, y0 = g.p[k * 3 + 1] + ny * c * 1.7, z0 = g.p[k * 3 + 2] + nz * c * 1.7; let tx = abs(ny) < .9 ? 0 : 1, ty = 1 - tx, ax = ty * nz, ay = -tx * nz, az = tx * ny - ty * nx, l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l; const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax; let oc = 0, w = 0;
    for (const d of D) { const x = ax * d[0] + nx * d[1] + bx * d[2], y = ay * d[0] + ny * d[1] + by * d[2], z = az * d[0] + nz * d[1] + bz * d[2]; w += d[1]; for (let s = 1; s < 11; s++) { const q = s * c * 1.25, X = x0 + x * q, Y = y0 + y * q, Z = z0 + z * q; if (ground && Y < 0) { oc += d[1] * .55; break; } const i = (X - lo[0]) / c + 1 | 0, j = (Y - lo[1]) / c + 1 | 0, m = (Z - lo[2]) / c + 1 | 0; if (i < 0 || j < 0 || m < 0 || i >= n[0] || j >= n[1] || m >= n[2]) break; if (O[i + n[0] * (j + n[1] * m)]) { oc += d[1] * (1 - s / 14); break; } } }
    g.m[k * 3 + 2] = clamp(1 - strength * 1.05 * oc / w, .12, 1);
  }
}
