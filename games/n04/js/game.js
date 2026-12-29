(async () => {
"use strict";
// ───────────────────────── ゆきの おんせん ─────────────────────────
// 1. 道具箱：数学・乱数・ノイズ・バネ
await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); // 先に幕を見せる
if (!Array.prototype.at) Object.defineProperty(Array.prototype, 'at', { value(i) { return this[i < 0 ? this.length + i : i]; } });
const { PI, sin, cos, abs, min, max, sqrt, pow, floor, ceil, round, hypot, exp, atan2, sign, random } = Math;
const TAU = PI * 2;
const clamp = (x, a = 0, b = 1) => min(b, max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - exp(-k * dt));
const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const hex = c => new T.Color(c);
const outBack = t => { const c = 1.70158; return 1 + (c + 1) * pow(t - 1, 3) + c * pow(t - 1, 2); };
const outElastic = t => t <= 0 ? 0 : t >= 1 ? 1 : pow(2, -9 * t) * sin((t * 8 - .75) * TAU / 3) + 1;
const inOut = t => t < .5 ? 4 * t * t * t : 1 - pow(-2 * t + 2, 3) / 2;
let seed = 20261230;
const rnd = (a = 1, b) => { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; const r = seed / 4294967296; return b === undefined ? r * a : a + r * (b - a); };
const pick = a => a[floor(rnd() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// 値ノイズ（3D）と重ね合わせ
const HASH = new Float32Array(4096); for (let i = 0; i < 4096; i++) HASH[i] = rnd();
const hsh = (x, y, z) => HASH[(Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & 4095];
function noise(x, y, z) {
  const X = floor(x), Y = floor(y), Z = floor(z); let u = x - X, v = y - Y, w = z - Z;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  return lerp(lerp(lerp(hsh(X, Y, Z), hsh(X + 1, Y, Z), u), lerp(hsh(X, Y + 1, Z), hsh(X + 1, Y + 1, Z), u), v),
    lerp(lerp(hsh(X, Y, Z + 1), hsh(X + 1, Y, Z + 1), u), lerp(hsh(X, Y + 1, Z + 1), hsh(X + 1, Y + 1, Z + 1), u), v), w);
}
const fbm = (x, y, z, o = 3) => { let s = 0, a = .5, n = 0; while (o--) { s += a * noise(x, y, z); n += a; a *= .5; x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; } return s / n; };

// バネ。押すと揺れて戻る
class Spring {
  constructor(x = 0, k = 180, c = 12) { this.x = x; this.t = x; this.v = 0; this.k = k; this.c = c; }
  step(dt) { let n = dt > .009 ? 2 : 1; dt /= n; while (n--) { this.v += ((this.t - this.x) * this.k - this.v * this.c) * dt; this.x += this.v * dt; } return this.x; }
}
// 時間つきの出来事
const jobs = [];
const tween = (dur, fn, done, delay = 0) => { const j = { t: -delay, dur, fn, done }; jobs.push(j); return j; };
const later = (sec, fn) => tween(0, null, fn, sec);
function runJobs(dt) {
  for (let i = 0; i < jobs.length; i++) {
    const j = jobs[i]; if (j.dead) continue;
    j.t += dt; if (j.t < 0) continue;
    const k = j.dur > 0 ? clamp(j.t / j.dur) : 1;
    if (j.fn) j.fn(k); if (k >= 1) { j.dead = true; if (j.done) j.done(); }
  }
  for (let i = jobs.length - 1; i >= 0; i--) if (jobs[i].dead) jobs.splice(i, 1);
}
// 2. ねんど造形：なめらかに溶け合う形（SDF）から網目を起こす
const _m = new T.Matrix4(), _e = new T.Euler();
function rotOf(r) { if (!r) return null; _m.makeRotationFromEuler(_e.set(r[0], r[1], r[2])).transpose(); const e = _m.elements; return [e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]]; }
// だ円。o: k=なじみ幅, r=回転, m=左右対称
const EL = (x, y, z, a, b, c, col, o = {}) => ({ y: 0, x, py: y, z, a, b, c, col: hex(col), k: o.k ?? .06, rot: rotOf(o.r), m: o.m, sub: o.sub });
const CP = (p, q, ra, rb, col, o = {}) => ({ y: 1, p, q, ra, rb, col: hex(col), k: o.k ?? .06, m: o.m });
const PT = (x, y, z, a, b, c, col, o = {}) => ({ y: 2, x, py: y, z, a, b, c, col: hex(col), s: o.s ?? .12, rot: rotOf(o.r), m: o.m });
function primD(s, x, y, z) {
  if (s.m) x = abs(x);
  if (s.y === 1) {
    const { p, q } = s, bx = q[0] - p[0], by = q[1] - p[1], bz = q[2] - p[2], ax = x - p[0], ay = y - p[1], az = z - p[2];
    const h = clamp((ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz));
    return hypot(ax - bx * h, ay - by * h, az - bz * h) - lerp(s.ra, s.rb, h);
  }
  x -= s.x; y -= s.py; z -= s.z;
  if (s.rot) { const r = s.rot, X = r[0] * x + r[1] * y + r[2] * z, Y = r[3] * x + r[4] * y + r[5] * z, Z = r[6] * x + r[7] * y + r[8] * z; x = X; y = Y; z = Z; }
  const A = x / s.a, B = y / s.b, C = z / s.c, k0 = sqrt(A * A + B * B + C * C);
  if (s.y === 2) return k0 - 1;
  const A2 = A / s.a, B2 = B / s.b, C2 = C / s.c, k1 = sqrt(A2 * A2 + B2 * B2 + C2 * C2);
  return k1 < 1e-6 ? -min(s.a, s.b, s.c) : k0 * (k0 - 1) / k1;
}
function field(prims, x, y, z) {
  let d = 1e3;
  for (const s of prims) {
    if (s.y === 2) continue;
    const di = primD(s, x, y, z);
    if (s.sub) { const h = clamp(.5 - .5 * (d + di) / s.k); d = lerp(d, -di, h) + s.k * h * (1 - h); continue; }
    if (di - d > s.k) continue;
    const h = clamp(.5 + .5 * (d - di) / s.k); d = lerp(d, di, h) - s.k * h * (1 - h);
  }
  return d;
}
const _c = new T.Color();
function fieldColor(prims, x, y, z) {
  let d = 1e3; _c.setRGB(1, 1, 1);
  for (const s of prims) {
    const di = primD(s, x, y, z);
    if (s.y === 2) { const h = 1 - smooth(-s.s, s.s, di); if (h > 0) _c.lerp(s.col, h); continue; }
    if (s.sub) continue;
    const h = clamp(.5 + .5 * (d - di) / s.k); d = lerp(d, di, h) - s.k * h * (1 - h); _c.lerp(s.col, smooth(.3, .7, h));
  }
  return _c;
}
// サーフェスネット法
function sculptNow(prims, res = 38, tint) {
  const lo = [1e3, 1e3, 1e3], hi = [-1e3, -1e3, -1e3];
  const grow = (x, y, z, r) => { lo[0] = min(lo[0], x - r); hi[0] = max(hi[0], x + r); lo[1] = min(lo[1], y - r); hi[1] = max(hi[1], y + r); lo[2] = min(lo[2], z - r); hi[2] = max(hi[2], z + r); };
  for (const s of prims) if (s.y !== 2 && !s.sub) for (const g of s.m ? [1, -1] : [1]) {
    if (s.y) { grow(g * s.p[0], s.p[1], s.p[2], s.ra); grow(g * s.q[0], s.q[1], s.q[2], s.rb); }
    else if (s.rot) grow(g * s.x, s.py, s.z, max(s.a, s.b, s.c));
    else { grow(g * s.x - s.a, s.py - s.b, s.z - s.c, 0); grow(g * s.x + s.a, s.py + s.b, s.z + s.c, 0); }
  }
  const L = max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]), h = L / res;
  for (let i = 0; i < 3; i++) { lo[i] -= h * 2.2; hi[i] += h * 2.2; }
  const nx = ceil((hi[0] - lo[0]) / h) + 1, ny = ceil((hi[1] - lo[1]) / h) + 1, nz = ceil((hi[2] - lo[2]) / h) + 1, sy = nx, sz = nx * ny;
  const F = new Float32Array(nx * ny * nz), V = new Int32Array(nx * ny * nz).fill(-1);
  for (let k = 0, i = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let a = 0; a < nx; a++) F[i++] = field(prims, lo[0] + a * h, lo[1] + j * h, lo[2] + k * h);
  const P = [], I = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let a = 0; a < nx - 1; a++) {
    const id = a + j * sy + k * sz, f = [F[id], F[id + 1], F[id + sy], F[id + sy + 1], F[id + sz], F[id + sz + 1], F[id + sz + sy], F[id + sz + sy + 1]];
    let m = 0; for (let q = 0; q < 8; q++) if (f[q] < 0) m |= 1 << q; if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [p, q] of E) if ((f[p] < 0) !== (f[q] < 0)) { const t = f[p] / (f[p] - f[q]); x += lerp(p & 1, q & 1, t); y += lerp(p >> 1 & 1, q >> 1 & 1, t); z += lerp(p >> 2, q >> 2, t); n++; }
    V[id] = P.length / 3; P.push(lo[0] + (a + x / n) * h, lo[1] + (j + y / n) * h, lo[2] + (k + z / n) * h);
  }
  const quad = (a, b, c, d, s) => { if (s) I.push(a, b, c, a, c, d); else I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let a = 1; a < nx - 1; a++) {
    const id = a + j * sy + k * sz, s = F[id] < 0;
    if (s !== F[id + 1] < 0) quad(V[id - sy - sz], V[id - sz], V[id], V[id - sy], s);
    if (s !== F[id + sy] < 0) quad(V[id - 1 - sz], V[id - 1], V[id], V[id - sz], s);
    if (s !== F[id + sz] < 0) quad(V[id - 1 - sy], V[id - sy], V[id], V[id - 1], s);
  }
  const n = P.length / 3, pos = new Float32Array(P), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), e = h * .35;
  for (let i = 0; i < n; i++) {
    let x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], gx, gy, gz, g;
    for (let it = 0; it < 2; it++) {
      const d = field(prims, x, y, z);
      gx = field(prims, x + e, y, z) - field(prims, x - e, y, z); gy = field(prims, x, y + e, z) - field(prims, x, y - e, z); gz = field(prims, x, y, z + e) - field(prims, x, y, z - e);
      g = hypot(gx, gy, gz) || 1; const st = clamp(d * 2 * e / g, -h * .5, h * .5); x -= gx / g * st; y -= gy / g * st; z -= gz / g * st;
    }
    pos.set([x, y, z], i * 3); nor.set([gx / g, gy / g, gz / g], i * 3);
    const c = fieldColor(prims, x, y, z); if (tint) tint(c, x, y, z, gx / g, gy / g, gz / g); c.toArray(col, i * 3);
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 3)); G.setAttribute('color', new T.BufferAttribute(col, 3));
  G.setIndex(I); return G;
}
// 前もって高い精度で造形し、軽くしておいた形（assets/shapes.bin）があれば使う。なければその場で造形する
const BIN = readShapes(await (window.__shapes || null)); let sculptNo = 0;
function readShapes(buf) { // 並び：[見出しの長さ][見出しJSON][中身]。位置と番号は、ひとつ前との差で入っている
  if (!buf) return null; try { const u = new Uint8Array(buf), len = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + len))); let o = 4 + len; const take = n => { const r = u.subarray(o, o + n); o += n; return r; };
    const wide = (n, st) => { const L = take(n), M = take(n), a = new Uint16Array(n); for (let c = 0; c < st; c++) { let p = 0; for (let i = c; i < n; i += st) { const z = L[i] | M[i] << 8; p = p + (z >> 1 ^ -(z & 1)) & 65535; a[i] = p; } } return a; }, thin = (n, st) => { const d = take(n), a = new Uint8Array(n); for (let c = 0; c < st; c++) { let p = 0; for (let i = c; i < n; i += st) { p = p + d[i] & 255; a[i] = p; } } return a; };
    const shapes = H.shapes.map(h => ({ ...h, pos: wide(h.n * 3, 3), nor: new Int8Array(thin(h.n * 3, 3).buffer), col: thin(h.n * 3, 3), idx: wide(h.t * 3, 1) })); const ao = (H.ao || []).map(h => ({ ...h, v: thin(h.n, 1) })), ground = H.ground && { ...H.ground, v: thin(H.ground.w * H.ground.h, 1) }; return { shapes, ao, ground }; } catch (e) { return null; }
}
function sculpt(prims, res = 38, tint) {
  const i = sculptNo++, key = prims.length * 1000 + res, b = BIN && BIN.shapes[i]; if (window.__bake) { const g = sculptNow(prims, round(res * window.__bake.fine), tint); window.__bake.shapes[i] = { key, g }; return g; }
  if (!b || b.key !== key) return sculptNow(prims, res, tint);
  const n = b.n, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), q = b.pos, m = b.nor, c = b.col; for (let v = 0; v < n * 3; v++) { const a = v % 3; P[v] = b.lo[a] + q[v] * b.sz; N[v] = m[v] / 127; C[v] = c[v] * c[v] / 65025; }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(P, 3)); G.setAttribute('normal', new T.BufferAttribute(N, 3)); G.setAttribute('color', new T.BufferAttribute(C, 3)); G.setIndex(new T.BufferAttribute(b.idx.slice(), 1)); return G;
}
// 使った形に通し番号をふる。焼いておいた「すみの陰」を、最後にまとめて色へ重ねる
const geoNo = new Map(); const seen = g => { if (!geoNo.has(g)) geoNo.set(g, geoNo.size); return g; };
function shadeCorners() {
  if (!BIN || !BIN.ao) return 0; let done = 0; const list = [...geoNo.keys()]; for (const { i, n, a: soft, v } of BIN.ao) { const g = list[i], c = g && g.attributes.color; if (!c || c.count !== n || !(c.array instanceof Float32Array)) continue; for (let k = 0; k < n; k++) { const a = v[k] / 255; if (soft) { c.array[k * 3] *= .30 + .70 * a; c.array[k * 3 + 1] *= .15 + .85 * a; c.array[k * 3 + 2] *= .2 + .8 * a; } else { c.array[k * 3] *= .24 + .76 * a; c.array[k * 3 + 1] *= .25 + .75 * a; c.array[k * 3 + 2] *= .36 + .64 * a; } } c.needsUpdate = true; done++; } return done;
}
// 正面から見た表面の奥行き（目や鼻を貼る位置）
function faceZ(prims, x, y) { let z = 1.6; for (let i = 0; i < 60; i++) { const d = field(prims, x, y, z); if (d < .001) break; z -= max(d * .7, .002); if (z < -1) break; } return z; }
function faceN(prims, x, y, z) { const e = .01; return v3(field(prims, x + e, y, z) - field(prims, x - e, y, z), field(prims, x, y + e, z) - field(prims, x, y - e, z), field(prims, x, y, z + e) - field(prims, x, y, z - e)).normalize(); }
// 3. 画面・光・質感
const scene = new T.Scene();
const cam = new T.PerspectiveCamera(40, 1, .3, 220);
scene.add(cam);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
const canvas = renderer.domElement; document.body.prepend(canvas);
renderer.toneMapping = T.NeutralToneMapping;
renderer.toneMappingExposure = .92;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
function makeEnv() { const p = new T.PMREMGenerator(renderer), r = new T.RoomEnvironment(); scene.environment = p.fromScene(r, .035).texture; p.dispose(); }
makeEnv(); scene.environmentIntensity = .34;
canvas.addEventListener('webglcontextrestored', () => makeEnv());
const hemi = new T.HemisphereLight(0xeaf4ff, 0xffdcc8, .85); scene.add(hemi);
const sun = new T.DirectionalLight(0xfff0da, 2.9); sun.position.set(-7, 13, 9); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9.5, right: 9.5, top: 9, bottom: -8.5, near: 1, far: 44 });
sun.shadow.bias = -.0003; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const rimL = new T.DirectionalLight(0xffe6f2, .9); rimL.position.set(6, 7, -9); scene.add(rimL);
const lampL = new T.PointLight(0xff9c50, 0, 15, 1.35); lampL.position.set(0, 3.1, -5.6); scene.add(lampL);

const U = { time: { value: 0 }, light: { value: 1 }, melt: { value: 0 }, glint: { value: .35 }, sunD: { value: new T.Vector3(-.5, .6, .6) }, sunC: { value: new T.Color(1, 1, 1) }, skyC: { value: new T.Color(1, 1, 1) }, lamp: { value: 0 }, far: { value: new T.Color(1, 1, 1) } };

// つなぎ目のない細かな起伏（法線の傾きをテクスチャに焼く）
function reliefTex(fn, n = 256) {
  const h = new Float32Array(n * n), a = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = fn(i / n, j / n);
  const at = (i, j) => h[((j + n) % n) * n + (i + n) % n];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const q = (j * n + i) * 4; a[q] = clamp(128 + (at(i + 1, j) - at(i - 1, j)) * 127 * 4, 0, 255); a[q + 1] = clamp(128 + (at(i, j + 1) - at(i, j - 1)) * 127 * 4, 0, 255); a[q + 2] = clamp(at(i, j) * 255, 0, 255); a[q + 3] = 255;
  }
  const t = new T.DataTexture(a, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipMapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// 周期ノイズ
function pnoise(u, v, f) { const X = floor(u * f), Y = floor(v * f); let a = u * f - X, b = v * f - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const g = (i, j) => hsh(((i % f) + f) % f, ((j % f) + f) % f, f); return lerp(lerp(g(X, Y), g(X + 1, Y), a), lerp(g(X, Y + 1), g(X + 1, Y + 1), a), b); }
const rockTex = reliefTex((u, v) => { const r = abs(pnoise(u, v, 6) - .5) * 2, p = pnoise(u, v, 14), q = pnoise(u, v, 40), s = pnoise(u, v, 96); return .4 * r + .3 * p + .2 * q + .1 * s; });
const feltTex = reliefTex((u, v) => { const w = pnoise(u, v, 9) * .12; return .5 * pnoise(u + w, v * 1 + w, 64) + .3 * pnoise(u, v, 110) + .2 * pnoise(u, v, 22); });
const mistTex = reliefTex((u, v) => .52 * pnoise(u, v, 5) + .3 * pnoise(u + .3, v, 11) + .18 * pnoise(u, v + .4, 23));
const waveTex = reliefTex((u, v) => .62 * pnoise(u, v, 6) + .38 * pnoise(u + .13, v, 13));
const snowTex = reliefTex((u, v) => .5 * pnoise(u, v, 12) + .3 * pnoise(u, v, 44) + .2 * pnoise(u, v, 100));
const woodTex = reliefTex((u, v) => { const w = pnoise(u, v, 4) * .25; return .6 * pnoise(u * 1, v + w * .3, 48) * .5 + .4 * abs(sin((v + w * .2) * TAU * 12)) * .5 + .2 * pnoise(u, v, 100); });

// 三方向から起伏を貼る標準マテリアル。ふちに柔らかい光がまわる
function fancy(m, { tex, scale = 1, bump = .5, rim = .3, fill = 0, soft = 0, glow = null } = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTex: { value: tex || feltTex }, uK: { value: new T.Vector4(scale, tex ? bump : 0, rim, fill) }, uSoft: { value: soft }, uLight: U.light });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;varying vec3 vON;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;vON=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;varying vec3 vON;uniform sampler2D uTex;uniform vec4 uK;uniform float uLight,uSoft;uniform mat3 normalMatrix;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      ${tex ? `{vec3 n0=normalize(vON),w=n0*n0;w*=w;w/=w.x+w.y+w.z;vec3 p=vOP*uK.x;
        vec2 a=texture2D(uTex,p.yz).rg-.502,b=texture2D(uTex,p.zx).rg-.502,c=texture2D(uTex,p.xy).rg-.502;
        vec3 g=vec3(0.,a.x,a.y)*w.x+vec3(b.y,0.,b.x)*w.y+vec3(c.x,c.y,0.)*w.z;
        g-=n0*dot(g,n0);normal=normalize(normalMatrix*(n0-g*uK.y*4.));}` : ''}`)
      .replace('#include <opaque_fragment>', `{vec3 vd=normalize(vViewPosition);float fr=pow(1.-saturate(dot(normal,vd)),2.6);
        outgoingLight+=diffuseColor.rgb*(fr*uK.z+uK.w)*uLight;}
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'fancy' + (tex ? 1 : 0);
  return m;
}
const std = (o = {}) => new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, ...o });
const M = {
  felt: fancy(std({ roughness: .92 }), { tex: feltTex, scale: 1.75, bump: .24, rim: .46, fill: .06 }),
  snow: fancy(std({ roughness: .88, color: 0xf1f5ff }), { tex: snowTex, scale: .9, bump: .16, rim: .3, fill: .08 }),
  rock: fancy(std({ roughness: .8 }), { tex: rockTex, scale: .75, bump: .75, rim: .12, fill: .02 }),
  wood: fancy(std({ roughness: .78 }), { tex: woodTex, scale: .55, bump: .3, rim: .1, fill: .03 }),
  satin: fancy(std({ roughness: .42 }), { rim: .16, fill: .03 }),
  matte: fancy(std({ roughness: .82 }), { rim: .2, fill: .03 }),
  gloss: fancy(std({ roughness: .14 }), { rim: .1, fill: .03 }),
  metal: std({ roughness: .25, metalness: .75 }),
  drop: fancy(std({ roughness: .06, transparent: true, opacity: .82 }), { rim: .9, fill: .3 }),
  glow: new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};

// 小さな部品をひとつの網目にまとめる
const PRIM = {
  ball: new T.SphereGeometry(1, 22, 16), bead: new T.SphereGeometry(1, 10, 7), box: new T.BoxGeometry(1, 1, 1), cyl: new T.CylinderGeometry(1, 1, 1, 26), cone: new T.ConeGeometry(1, 1, 20),
  bit: new T.SphereGeometry(1, 6, 4), rod: new T.CylinderGeometry(1, 1, 1, 5), spike: new T.ConeGeometry(1, 1, 4), dot: new T.SphereGeometry(1, 14, 10),
  ico: new T.IcosahedronGeometry(1, 0), chunk: new T.DodecahedronGeometry(1, 0), disc: new T.CylinderGeometry(1, 1, 1, 34), cap: new T.CapsuleGeometry(1, 2, 5, 12)
};
const rbox = (w, h, d, r = .05, s = 3) => new T.RoundedBoxGeometry(w, h, d, s, r);
class Kit {
  constructor() { this.p = []; }
  add(geo, col, pos = [0, 0, 0], sc = 1, rot = [0, 0, 0]) {
    if (typeof geo === 'string') geo = PRIM[geo];
    const s = typeof sc === 'number' ? v3(sc, sc, sc) : v3(...sc), q = new T.Quaternion().setFromEuler(new T.Euler(...rot));
    this.p.push({ geo, col: col == null ? null : hex(col), m: new T.Matrix4().compose(v3(...pos), q, s) }); return this;
  }
  addM(geo, col, m) { this.p.push({ geo: typeof geo === 'string' ? PRIM[geo] : geo, col: col == null ? null : hex(col), m }); return this; }
  build(tint) {
    let nv = 0, ni = 0; for (const { geo } of this.p) { nv += geo.attributes.position.count; ni += geo.index ? geo.index.count : geo.attributes.position.count; }
    const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
    let o = 0, w = 0; const v = v3(), nm = new T.Matrix3(), c = new T.Color();
    for (const { geo, col, m } of this.p) {
      const p = geo.attributes.position, n = geo.attributes.normal, k = geo.attributes.color, flip = m.determinant() < 0; nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m); P.set([v.x, v.y, v.z], (o + i) * 3); const x = v.x, y = v.y, z = v.z;
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.set([v.x, v.y, v.z], (o + i) * 3);
        if (col) c.copy(col); else if (k) c.fromBufferAttribute(k, i); else c.set(0xffffff);
        if (tint) tint(c, x, y, z, v); C.set([c.r, c.g, c.b], (o + i) * 3);
      }
      const q = geo.index, cnt = q ? q.count : p.count;
      for (let i = 0; i < cnt; i += 3) { const a = q ? q.getX(i) : i, b = q ? q.getX(i + 1) : i + 1, d = q ? q.getX(i + 2) : i + 2; I[w++] = o + a; I[w++] = o + (flip ? d : b); I[w++] = o + (flip ? b : d); }
      o += p.count;
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
  }
  mesh(mat, parent, cast = true, recv = true, tint) { const m = new T.Mesh(this.build(tint), mat); m.castShadow = cast; m.receiveShadow = recv; if (parent) parent.add(m); return m; }
}
function meshOf(geo, mat, parent, x = 0, y = 0, z = 0, cast = true, recv = true) { const m = new T.Mesh(seen(geo), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; if (parent) parent.add(m); return m; }
const group = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); if (parent) parent.add(g); return g; };
// 輪の格子から面を張る（縦 rows、横 cols、横方向は一周つながる）
function loopGrid(rows, cols, fn, colFn, closeTop = true, closeBot = true) {
  const P = [], C = [], I = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const p = fn(j / (rows - 1), i / cols * TAU, j, i); P.push(p[0], p[1], p[2]); const c = colFn(p[0], p[1], p[2], j / (rows - 1), i / cols * TAU, p[3] || 0); C.push(c.r, c.g, c.b); }
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols; i++) { const a = j * cols + i, b = j * cols + (i + 1) % cols, c = a + cols, d = b + cols; I.push(a, b, c, b, d, c); }
  const cap = (j, up) => { const n = P.length / 3; let x = 0, y = 0, z = 0; for (let i = 0; i < cols; i++) { const q = (j * cols + i) * 3; x += P[q]; y += P[q + 1]; z += P[q + 2]; } P.push(x / cols, y / cols, z / cols); const q = j * cols * 3; C.push(C[q], C[q + 1], C[q + 2]); for (let i = 0; i < cols; i++) { const a = j * cols + i, b = j * cols + (i + 1) % cols; if (up) I.push(n, b, a); else I.push(n, a, b); } };
  if (closeTop) cap(0, true); if (closeBot) cap(rows - 1, false);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function shapeGeo(pts, depth, bevel = .02, seg = 2, curve = 8) { const g = new T.ExtrudeGeometry(pts, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: curve }); g.translate(0, 0, -depth / 2); g.deleteAttribute('uv'); return g; }
function heartShape(s = 1) { const h = new T.Shape(); h.moveTo(0, -.9 * s); h.bezierCurveTo(-1.5 * s, .1 * s, -.95 * s, 1.15 * s, 0, .45 * s); h.bezierCurveTo(.95 * s, 1.15 * s, 1.5 * s, .1 * s, 0, -.9 * s); return h; }
function starShape(s = 1, n = 5, inner = .52) { const h = new T.Shape(); for (let i = 0; i < n * 2; i++) { const a = PI / 2 + i * PI / n, r = i % 2 ? s * inner : s; h[i ? 'lineTo' : 'moveTo'](cos(a) * r, sin(a) * r); } h.closePath(); return h; }
// 4. 空と光：夜明け前 → 日の出 → 昼 → 夕やけ → オーロラの夜
const PAL = {
  blue: { top: 0x3f57ae, mid: 0x7f90dc, hor: 0xffc3c8, cloud: 0xc4c0f2, sun: 0xcfc6ff, hemi: 0x94a9ff, gnd: 0x8a84d4, fog: 0x98a4e4, st1: 0xfff6f2, st0: 0xb9bdf0, far: 0xa9b2f2, n: [.85, .8, .2, .72, 1.15, .5, 0, .2] },
  pre: { top: 0x5f86d8, mid: 0xb3b1ee, hor: 0xffc79f, cloud: 0xffd3cf, sun: 0xffd0b4, hemi: 0xb8c2ff, gnd: 0xb494c4, fog: 0xc3bdea, st1: 0xfffaf0, st0: 0xbfb6ea, far: 0xffc3cf, n: [1.35, .9, .25, .82, 1.0, .12, 0, .3] },
  gold: { top: 0x3f9bea, mid: 0x9ad6fa, hor: 0xffeec2, cloud: 0xfff4dc, sun: 0xffdfa6, hemi: 0xd3e6ff, gnd: 0xe9b6b0, fog: 0xc4d6f6, st1: 0xfff8ee, st0: 0xd9bfd8, far: 0xffd3c4, n: [2.25, .8, .27, .92, .3, 0, 0, 1] },
  day: { top: 0x3f97ea, mid: 0x93cdf8, hor: 0xe9f6ff, cloud: 0xffffff, sun: 0xfff2da, hemi: 0xdcebff, gnd: 0xd9cfe6, fog: 0xcfe2fa, st1: 0xffffff, st0: 0xc4d3f2, far: 0xdbe6ff, n: [2.1, .84, .28, .92, .2, 0, 0, .5] },
  dusk: { top: 0x4a4aa8, mid: 0xb980cf, hor: 0xff9a72, cloud: 0xff9fa6, sun: 0xffa37c, hemi: 0xb4a4f4, gnd: 0xd08bb0, fog: 0xb596d2, st1: 0xffe9dc, st0: 0xb18fd6, far: 0xffa8b4, n: [1.35, .86, .24, .8, 1, .25, 0, .35] },
  night: { top: 0x101a58, mid: 0x24408f, hor: 0x5f78c4, cloud: 0x4a5fb4, sun: 0xa9c4ff, hemi: 0x7f98f0, gnd: 0x5a5fae, fog: 0x4a62b0, st1: 0xeaf4ff, st0: 0x7d8fdc, far: 0x8fa4ee, n: [1.2, .82, .18, .62, 1.3, 1, 1, .8] },
}; // n: 日差し, 空の光, 映り込み, ふち, 灯り, 星, オーロラ, 雪のきらめき
const PCOL = ['top', 'mid', 'hor', 'cloud', 'sun', 'hemi', 'gnd', 'fog', 'st1', 'st0', 'far'];
for (const k in PAL) for (const c of PCOL) PAL[k][c] = hex(PAL[k][c]);
const sk = { n: PAL.blue.n.slice() }; for (const c of PCOL) sk[c] = PAL.blue[c].clone();
const skyT = { a: 'blue', b: 'pre', k: 0, rate: .8 };
const setSky = (a, b = a, k = 0, rate = .8) => Object.assign(skyT, { a, b, k, rate });
const skyU = { top: { value: sk.top }, mid: { value: sk.mid }, hor: { value: sk.hor }, cl: { value: sk.cloud }, star: { value: 0 }, aur: { value: 0 }, time: U.time, tx: { value: mistTex }, sunD: U.sunD, sg: { value: 0 } };
const sky = new T.Mesh(new T.SphereGeometry(190, 40, 28), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 top,mid,hor,cl;uniform float star,aur,time,sg;uniform sampler2D tx;
  float h(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float fb(vec2 p){return texture2D(tx,p).b*.55+texture2D(tx,p*2.3+.3).b*.3+texture2D(tx,p*5.1+.7).b*.15;}
  void main(){vec3 n=normalize(d);float y=n.y;
    vec3 c=mix(hor,mid,smoothstep(-.02,.17,y));c=mix(c,top,smoothstep(.13,.6,y));
    float sx=dot(normalize(n.xz+1e-4),normalize(vec2(.55,-1.)));c+=hor*sg*.55*pow(max(0.,sx),6.)*smoothstep(.32,.0,y);
    vec3 g=floor(n*110.),f=fract(n*110.)-.5;float r=h(g);float st=step(.984,r)*smoothstep(.32,.0,length(f))*(.55+.45*sin(time*2.+r*900.));c+=st*star*smoothstep(.03,.2,y)*1.2;
    if(aur>.01){float a=atan(n.x,-n.z);for(int i=0;i<3;i++){float fi=float(i);float w=.2+fi*.085+.05*sin(a*3.1+time*.11+fi*2.)+.028*sin(a*7.3-time*.17+fi);float ray=.5+.5*texture2D(tx,vec2(a*.9+fi*.31+time*.006,.2+fi*.2)).b+.35*sin(a*46.+sin(a*9.+time*.4)*3.);float up=(y-w);float b=smoothstep(-.012,.012,up)*exp(-max(0.,up)*(9.-fi))*ray;
      vec3 ac=mix(vec3(.25,1.,.72),vec3(.62,.42,1.),smoothstep(.0,.2,up));ac=mix(ac,vec3(1.,.5,.8),smoothstep(.12,.34,up)*.6);c+=ac*b*aur*.55*smoothstep(2.5,.9,abs(a));}}
    vec2 q=n.xz/(y+.22);float m=fb(q*.11+vec2(time*.0011,0.));float k=smoothstep(.5,.68,m)*smoothstep(.0,.12,y)*smoothstep(.95,.35,y);c=mix(c,mix(cl*.93,cl,smoothstep(.52,.7,fb(q*.11+vec2(time*.0011-.012,.016)))),k*.72);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }` })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
scene.fog = new T.Fog(0xa3aee6, 26, 210);
function skyStep(dt) {
  const A = PAL[skyT.a], B = PAL[skyT.b], k = 1 - exp(-skyT.rate * dt);
  for (const c of PCOL) { _c.copy(A[c]).lerp(B[c], skyT.k); sk[c].lerp(_c, k); }
  for (let i = 0; i < 8; i++) sk.n[i] = lerp(sk.n[i], lerp(A.n[i], B.n[i], skyT.k), k);
  const n = sk.n; sun.color.copy(sk.sun); sun.intensity = n[0]; hemi.color.copy(sk.hemi); hemi.groundColor.copy(sk.gnd); hemi.intensity = n[1]; scene.environmentIntensity = n[2]; U.light.value = n[3]; U.lamp.value = n[4]; skyU.star.value = n[5]; skyU.aur.value = n[6]; U.glint.value = n[7]; skyU.sg.value = clamp(n[0] / 3) * .8;
  rimL.color.copy(sk.hor); rimL.intensity = .9; scene.fog.color.copy(sk.fog); U.sunC.value.copy(sk.sun).multiplyScalar(n[0] / 3); U.far.value.copy(sk.far); U.skyC.value.copy(sk.mid).lerp(sk.hor, .35);
  U.sunD.value.copy(sun.position).sub(sun.target.position).normalize();
}
// 4.5 湯船：形と、さわれる水面（波の伝わりをその場で計算する）
const POOL = { x: 0, z: -1.55, a: 5.05, b: 3.3 };
const poolD = (x, z) => { const u = (x - POOL.x) / POOL.a, v = (z - POOL.z) / POOL.b, t = atan2(v, u); return hypot(u, v) / (1 + .04 * sin(t * 3 + .8) + .03 * cos(t * 2 - .5) + .018 * sin(t * 5)); };
const poolClamp = (p, lim) => { for (let i = 0; i < 12; i++) { const d = poolD(p.x, p.z); if (d <= lim) break; const k = lim / d; p.x = POOL.x + (p.x - POOL.x) * lerp(1, k, .7); p.z = POOL.z + (p.z - POOL.z) * lerp(1, k, .7); } return p; };
const WAT = (() => {
  const nx = 176, nz = 114, x0 = -5.7, z0 = -5.25, w = 11.4, d = 7.37, dx = w / (nx - 1), N = nx * nz;
  let h = new Float32Array(N), p = new Float32Array(N), q = new Float32Array(N); const f = new Float32Array(N), mask = new Uint8Array(N), data = new Uint16Array(N * 4), edge = [];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) mask[j * nx + i] = i > 0 && j > 0 && i < nx - 1 && j < nz - 1 && poolD(x0 + i * dx, z0 + j * dx) < 1.03 ? 1 : 0;
  const inner = []; for (let k = 0; k < N; k++) if (mask[k]) { (mask[k - 1] && mask[k + 1] && mask[k - nx] && mask[k + nx] ? inner : edge).push(k); } const IN = new Int32Array(inner), ED = new Int32Array(edge);
  const tex = new T.DataTexture(data, nx, nz, T.RGBAFormat, T.HalfFloatType); tex.magFilter = tex.minFilter = T.LinearFilter; tex.needsUpdate = true; const hf = T.DataUtils.toHalfFloat; let acc = 0;
  const S = { tex, lv: 0, lvT: 0, x0, z0, w, d, nx, nz, dx, busy: 0,
    at(x, z) { const u = clamp((x - x0) / dx, 0, nx - 2), v = clamp((z - z0) / dx, 0, nz - 2), i = floor(u), j = floor(v), a = u - i, b = v - j, k = j * nx + i; return lerp(lerp(h[k], h[k + 1], a), lerp(h[k + nx], h[k + nx + 1], a), b); },
    splat(x, z, r, amp, foam = 0) { const i0 = max(1, floor((x - r * 2 - x0) / dx)), i1 = min(nx - 2, ceil((x + r * 2 - x0) / dx)), j0 = max(1, floor((z - r * 2 - z0) / dx)), j1 = min(nz - 2, ceil((z + r * 2 - z0) / dx)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * nx + i; if (!mask[k]) continue; const a = (x0 + i * dx - x) / r, b = (z0 + j * dx - z) / r, g = exp(-(a * a + b * b) * 1.6); h[k] += amp * g; f[k] = min(1.6, f[k] + foam * g); } },
    step(dt) {
      acc = min(acc + dt, .05); S.lv += (S.lvT - S.lv) * (1 - exp(-1.6 * dt)); let did = 0; while (acc >= 1 / 60 - 1e-6) { acc -= 1 / 60; did = 1; const c = .34, dm = .986;
        for (let n = 0; n < IN.length; n++) { const k = IN[n]; q[k] = h[k] + (h[k] - p[k]) * dm + c * (h[k - 1] + h[k + 1] + h[k - nx] + h[k + nx] - 4 * h[k]); }
        for (let n = 0; n < ED.length; n++) { const k = ED[n], c0 = h[k]; q[k] = c0 + (c0 - p[k]) * dm + c * ((mask[k - 1] ? h[k - 1] : c0) + (mask[k + 1] ? h[k + 1] : c0) + (mask[k - nx] ? h[k - nx] : c0) + (mask[k + nx] ? h[k + nx] : c0) - 4 * c0); }
        let m = 0; for (let n = 0; n < IN.length; n++) m += q[IN[n]]; m = m / IN.length * .05; const o = p; p = h; h = q; q = o; for (let n = 0; n < IN.length; n++) { const k = IN[n]; h[k] = clamp((h[k] - m) * .9985, -.7, .9); p[k] -= m; } }
      if (!did) return; const fk = exp(-.62 * dt); for (let k = nx; k < N - nx; k++) { f[k] = (f[k] * .9 + (f[k - 1] + f[k + 1] + f[k - nx] + f[k + nx]) * .025) * fk; const o = k * 4; data[o] = hf(h[k]); data[o + 1] = hf(f[k]); data[o + 2] = hf((h[k + 1] - h[k - 1]) / (2 * dx)); data[o + 3] = hf((h[k + nx] - h[k - nx]) / (2 * dx)); } tex.needsUpdate = true;
    } };
  // 水面の網
  const gx = 128, gz = 84, P = [], UV = [], D = [], I = []; for (let j = 0; j <= gz; j++) for (let i = 0; i <= gx; i++) { const x = x0 + w * i / gx, z = z0 + d * j / gz; P.push(x, 0, z); UV.push((i / gx * (nx - 1) + .5) / nx, (j / gz * (nz - 1) + .5) / nz); D.push(poolD(x, z)); }
  for (let j = 0; j < gz; j++) for (let i = 0; i < gx; i++) { const a = j * (gx + 1) + i, b = a + 1, c = a + gx + 1, e = c + 1; if (min(D[a], D[b], D[c], D[e]) < 1.12) I.push(a, c, b, b, c, e); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uw', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('pd', new T.Float32BufferAttribute(D, 1)); g.setIndex(I);
  const u = S.u = { uW: { value: tex }, uN: { value: waveTex }, uT: U.time, uSky: U.skyC, uSunC: U.sunC, uLamp: U.lamp, uWarm: { value: 0 }, uLight: U.light, uGold: { value: 0 } };
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .16, metalness: 0, transparent: true, opacity: .93, envMapIntensity: .55 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 uw;attribute float pd;varying vec2 vU,vP;varying float vD;uniform sampler2D uW;').replace('#include <begin_vertex>', 'vec3 transformed=position;vU=uw;vP=position.xz;vD=pd;transformed.y+=clamp(texture2D(uW,uw).r,-.5,.6);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec2 vU,vP;varying float vD;uniform sampler2D uW,uN;uniform float uT,uLamp,uWarm,uLight,uGold;uniform vec3 uSky,uSunC;uniform mat3 normalMatrix;vec4 wv;float mk;`)
      .replace('#include <color_fragment>', `wv=texture2D(uW,vU);
        vec2 fl=vP*.055;mk=texture2D(uN,fl+vec2(uT*.010,uT*.006)+wv.ba*.03).b*.6+texture2D(uN,fl*2.1-vec2(uT*.013,-uT*.004)).b*.4;
        float sh=smoothstep(.62,1.0,vD),sw=smoothstep(.36,.68,mk);
        vec3 cw=mix(vec3(.17,.60,.64),vec3(.46,.85,.80),sh*.8);cw=mix(cw,vec3(.50,.87,.84),sw*.6);cw*=1.+wv.r*1.6;
        float fn=texture2D(uN,vP*.33+vec2(uT*.02,0.)).b;float fo=smoothstep(.16,.75,wv.g*(.45+1.1*fn))+smoothstep(.955,1.0,vD+(fn-.5)*.09)*.5;
        cw=mix(cw,vec3(.93,.99,1.),clamp(fo,0.,1.)*.85);diffuseColor.rgb*=cw;`)
      .replace('#include <normal_fragment_maps>', `vec2 dn=(texture2D(uN,vP*.16+vec2(uT*.017,uT*.011)).rg+texture2D(uN,vP*.27-vec2(uT*.013,-uT*.016)).rg-1.004)*1.5;vec2 gr=wv.ba*1.15+dn;normal=normalize(normalMatrix*vec3(-gr.x,1.,-gr.y));`)
      .replace('#include <opaque_fragment>', `{vec3 vd=normalize(vViewPosition);float fr=pow(1.-saturate(dot(normal,vd)),3.);outgoingLight=mix(outgoingLight,uSky*uLight*1.05,fr*.55);
        outgoingLight+=diffuseColor.rgb*.10*uLight;
        float st=0.;for(int i=0;i<6;i++){float lx=(float(i)-2.5)*2.05;float dx=vP.x-lx*(.86-vP.y*.035)+gr.x*1.9;st+=exp(-dx*dx*9.)*(.55+.45*sin(vP.y*9.+gr.y*16.+float(i)));}
        outgoingLight+=vec3(1.,.56,.22)*st*uLamp*.34*smoothstep(1.2,-4.6,vP.y);
        outgoingLight+=vec3(1.,.82,.5)*uGold*(.10+.5*pow(saturate(gr.y*1.2+.12+gr.x*.5),2.));}
      #include <opaque_fragment>`); };
  S.mesh = new T.Mesh(g, m); S.mesh.receiveShadow = true; S.mesh.renderOrder = 2; S.mesh.frustumCulled = false; scene.add(S.mesh); return S;
})();
// 5. 雪山のどうぶつたち
const BLUSH = 0xff8080;
const headOf = (c, o = {}) => [EL(0, 0, 0, o.w || .47, o.h || .42, .41, c), EL(.2, -.13, .05, .28, .25, .29, c, { m: 1, k: .14 })];
const blush = (x = .31, y = -.1, c = BLUSH) => PT(x, y, .3, .1, .068, .16, c, { m: 1, s: .55 });
const bodyOf = (c, belly, o = {}) => [EL(0, .33, 0, .335, .3, .295, c), EL(0, .6, -.01, .235, .25, .215, c, { k: .17 }), ...(belly ? [PT(0, .36, .27, .225, .26, .2, belly, { s: .13 })] : [])];
const earRound = (c, i, r = .16) => [EL(0, .1, 0, r, r, .085, c), PT(0, .1, .09, r * .6, r * .62, .08, i, { s: .2 })];
const earPoint = (c, i, h = .3, tip) => [CP([0, 0, 0], [0, h, -.01], .15, .035, c), EL(0, .02, 0, .17, .1, .08, c, { k: .08 }), PT(0, h * .38, .13, .085, h * .46, .09, i, { s: .2 }), ...(tip ? [PT(0, h, 0, .11, .13, .12, tip, { s: .2 })] : [])];
const SPEC = {
  rabbit: { voice: 1.35, arm: 0xffe6e4, leg: 0xffe6e4, head: () => [...headOf(0xffe6e4), EL(0, -.14, .34, .16, .11, .1, 0xffffff), blush()], nose: ['heart', 0xff7f9c, -.07], mouth: -.165, eye: [.2, .02],
    ear: { g: [EL(0, .3, 0, .115, .36, .07, 0xffe6e4), PT(0, .3, .08, .06, .25, .06, 0xffa9b8, { s: .22 })], p: [.17, .33, -.03], r: [-.08, 0, -.16], flop: 1 }, body: [...bodyOf(0xffe6e4, 0xffffff), EL(0, .27, -.31, .12, .12, .11, 0xffffff)] },
  hamster: { tub: 1, voice: 1.55, arm: 0xf2b45f, hand: 0xffd9c2, leg: 0xffd9c2, size: .9, head: () => [...headOf(0xf2b45f, { w: .49 }), EL(.24, -.15, .14, .24, .2, .24, 0xfffaf2, { m: 1, k: .09 }), EL(0, -.14, .34, .13, .1, .09, 0xfffaf2), PT(0, .26, .3, .06, .24, .3, 0xfffaf2, { s: .2 }), blush(.33, -.13)], nose: ['btn', 0xff8f9e, -.08, .6], mouth: -.16, eye: [.2, .03],
    ear: { g: earRound(0xf2b45f, 0xffb9b0, .125), p: [.29, .32, -.02], r: [0, .1, -.5], flop: .3 }, body: [...bodyOf(0xf2b45f, 0xfffaf2), EL(0, .22, -.29, .06, .06, .06, 0xffd9c2)] },
  pig: { voice: .85, arm: 0xffb0bd, leg: 0xffb0bd, foot: 0xf58ba0, head: () => [...headOf(0xffb0bd, { w: .48 }), EL(0, -.09, .4, .165, .125, .09, 0xff93a7, { k: .03 }), PT(.06, -.09, .49, .028, .045, .05, 0xb8475f, { m: 1, s: .2 }), blush(.33, -.12, 0xff7d8f)], nose: null, mouth: -.24, eye: [.22, .05],
    ear: { g: [CP([0, 0, 0], [.02, .2, .06], .13, .04, 0xffb0bd), PT(0, .1, .13, .07, .1, .08, 0xf58ba0, { s: .2 })], p: [.27, .31, .03], r: [.5, 0, -.35], flop: .6 }, body: [...bodyOf(0xffb0bd, 0xffd0d6), EL(.03, .36, -.32, .055, .055, .07, 0xf58ba0)] },
  bear: { voice: .68, size: 1.08, arm: 0xb87443, leg: 0xb87443, foot: 0x9c5e33, head: () => [...headOf(0xb87443), EL(0, -.14, .34, .2, .15, .13, 0xf4d8ae), blush(.33, -.1, 0xff8468)], nose: ['btn', 0x3a231c, -.065, 1.15], mouth: -.19, eye: [.21, .04],
    ear: { g: earRound(0xb87443, 0xf0b98a), p: [.31, .3, -.03], r: [0, .1, -.5], flop: .2 }, body: [...bodyOf(0xb87443, 0xf4d8ae), EL(0, .26, -.31, .09, .09, .08, 0xb87443)] },
  fox: { voice: 1.1, arm: 0xf77d35, hand: 0x5b3528, leg: 0xf77d35, foot: 0x5b3528, head: () => [...headOf(0xf77d35), EL(0, -.16, .36, .15, .105, .15, 0xfffaf2), PT(.3, -.22, .22, .22, .16, .3, 0xfffaf2, { m: 1, s: .12 }), PT(0, -.3, .3, .3, .14, .3, 0xfffaf2, { s: .14 }), blush(.33, -.1)], nose: ['btn', 0x3a231c, -.1, .8], mouth: -.215, eye: [.205, .02],
    ear: { g: earPoint(0xf77d35, 0xfff0e2, .34, 0x5b3528), p: [.26, .28, -.02], r: [0, .15, -.3], flop: .4 }, body: [...bodyOf(0xf77d35, 0xfffaf2), CP([0, .24, -.26], [.32, .5, -.5], .1, .17, 0xf77d35), EL(.42, .64, -.56, .12, .15, .12, 0xfffaf2, { r: [0, 0, -.5], k: .08 })] },
  panda: { voice: .8, size: 1.03, arm: 0x34323c, leg: 0x34323c, head: () => [...headOf(0xffffff), EL(0, -.15, .33, .16, .12, .11, 0xffffff), PT(.205, .02, .34, .125, .14, .3, 0x34323c, { m: 1, s: .1, r: [0, 0, .5] }), blush(.36, -.14)], nose: ['btn', 0x34323c, -.08, .9], mouth: -.18, eye: [.195, .03], eyeC: 0x17151b,
    ear: { g: earRound(0x34323c, 0x4c4955, .155), p: [.31, .31, -.03], r: [0, .1, -.5], flop: .2 }, body: [...bodyOf(0xffffff, null), PT(0, .7, 0, .5, .16, .5, 0x34323c, { s: .08 }), EL(0, .25, -.3, .08, .08, .07, 0xffffff)] },
  penguin: { voice: 1.15, size: .93, arm: 0x3f5fa8, wing: 1, leg: 0xffa53a, head: () => [EL(0, 0, 0, .45, .43, .41, 0x3f5fa8), EL(0, -.12, .05, .42, .28, .34, 0x3f5fa8, { k: .1 }), PT(.16, -.03, .34, .2, .22, .24, 0xffffff, { m: 1, s: .07 }), PT(0, -.2, .34, .27, .15, .24, 0xffffff, { s: .07 }), blush(.3, -.11)], nose: ['beak', 0xffa53a, -.075, .75], mouth: null, eye: [.185, .03],
    ear: null, body: [...bodyOf(0x3f5fa8, null), PT(0, .4, .27, .23, .33, .22, 0xffffff, { s: .07 }), CP([0, .2, -.26], [0, .16, -.38], .09, .04, 0x3f5fa8)] },
  monkey: { voice: 1.0, arm: 0xd2b896, hand: 0xf2968a, leg: 0xd2b896, foot: 0xf2968a, head: () => { const f = 0xd2b896, sk = 0xf58f85, p = [EL(0, .03, -.02, .45, .43, .41, f), EL(.27, -.12, .02, .23, .24, .25, 0xe2cdb0, { m: 1, k: .1 })]; for (let i = 0; i < 5; i++) p.push(EL(.33 + (i % 2) * .05, -.22 + i * .1, .02, .13, .1, .14, 0xe2cdb0, { m: 1, k: .04, r: [0, 0, .5 - i * .25] })); p.push(EL(0, .43, .02, .14, .09, .16, f, { k: .06 })); return [...p, EL(0, -.09, .22, .27, .25, .2, sk, { k: .045 }), PT(.12, .06, .4, .15, .15, .2, sk, { m: 1, s: .09 }), EL(0, -.17, .36, .17, .12, .1, 0xffa99c, { k: .06 }), blush(.24, -.1, 0xf0605f)]; }, nose: ['nos', 0xb5514c, -.1], mouth: -.2, eye: [.135, .05],
    ear: { g: [EL(.06, 0, 0, .1, .12, .05, 0xf2968a, { k: .03 })], p: [.42, .02, -.02], r: [0, -.3, .1], flop: .3 }, body: [...bodyOf(0xd2b896, 0xf0dfc6), EL(0, .24, -.3, .06, .07, .08, 0xd2b896)] },
  capybara: { voice: .66, size: 1.02, calm: 1, arm: 0xc08a55, hand: 0x96643c, leg: 0xc08a55, foot: 0x96643c, head: () => { const c = 0xc08a55; return [EL(0, .02, -.04, .42, .4, .42, c), EL(0, -.1, .27, .29, .26, .24, c, { k: .16 }), EL(.17, -.16, .16, .22, .2, .26, c, { m: 1, k: .14 }), PT(0, -.03, .55, .2, .15, .12, 0x9a6a46, { s: .45 }), EL(0, .4, -.05, .12, .07, .2, 0xa87342, { k: .08 }), blush(.33, -.1, 0xf08362)]; }, nose: ['nos', 0x4a2d22, -.03, 1.5], mouth: -.17, eye: [.235, .095], eyeS: .95,
    ear: { g: earRound(0xa87342, 0xe0a58a, .085), p: [.27, .33, -.12], r: [0, .3, -.45], flop: .2 }, body: [EL(0, .33, 0, .37, .32, .33, 0xc08a55), EL(0, .6, -.01, .28, .26, .25, 0xc08a55, { k: .17 }), PT(0, .36, .3, .22, .26, .2, 0xd6a873, { s: .3 })] },
  tanuki: { voice: .84, size: 1.0, arm: 0x5d4a44, leg: 0x5d4a44, head: () => { const c = 0xa98b74; return [...headOf(c, { w: .47 }), EL(.33, -.13, .02, .22, .2, .22, 0xf3e4d0, { m: 1, k: .07 }), EL(0, -.15, .35, .17, .12, .12, 0xfaf0e0), PT(.2, -.01, .34, .155, .115, .3, 0x584540, { m: 1, s: .1, r: [0, 0, -.45] }), PT(0, .2, .35, .09, .16, .2, 0xc3a68d, { s: .25 }), blush(.36, -.14)]; }, nose: ['btn', 0x32231f, -.07, 1.05], mouth: -.2, eye: [.185, .025], eyeC: 0x1d1414,
    ear: { g: [...earRound(0x5d4a44, 0xc7a58c, .135)], p: [.3, .31, -.02], r: [0, .1, -.45], flop: .3 }, body: [EL(0, .33, .02, .37, .32, .33, 0xa98b74), EL(0, .6, -.01, .24, .25, .22, 0xa98b74, { k: .17 }), PT(0, .36, .3, .26, .28, .2, 0xfaf0e0, { s: .12 }), CP([0, .22, -.26], [.28, .34, -.46], .12, .15, 0xa98b74), EL(.36, .4, -.52, .12, .12, .12, 0x5d4a44, { k: .06 })] },
  deer: { voice: 1.3, gait: 'bound', arm: 0xe0a065, hand: 0x7a5140, leg: 0xe0a065, foot: 0x7a5140, head: () => { const c = 0xe0a065; return [EL(0, .02, -.02, .43, .41, .4, c), EL(0, -.12, .26, .23, .19, .22, c, { k: .14 }), EL(.18, -.14, .08, .22, .2, .25, c, { m: 1, k: .12 }), PT(0, -.2, .42, .2, .12, .22, 0xfff3e2, { s: .16 }), PT(.13, .3, .24, .035, .035, .2, 0xfff3e2, { m: 1, s: .25 }), PT(0, .36, .2, .035, .035, .2, 0xfff3e2, { s: .25 }), CP([.16, .36, -.03], [.2, .52, -.04], .05, .042, 0xb98558, { m: 1, k: .03 }), CP([.19, .46, -.03], [.28, .54, -.02], .036, .03, 0xb98558, { m: 1, k: .02 }), blush(.31, -.1)]; }, nose: ['btn', 0x4a2d28, -.06, 1.0], mouth: -.175, eye: [.205, .05], eyeS: 1.08,
    ear: { g: [EL(.17, .02, 0, .2, .1, .055, 0xe0a065), PT(.17, .02, .06, .13, .055, .06, 0xffd2c2, { s: .2 })], p: [.33, .2, -.05], r: [0, -.2, .35], flop: .9 }, body: [...bodyOf(0xe0a065, 0xfff3e2), PT(.24, .52, -.12, .05, .05, .2, 0xfff3e2, { m: 1, s: .3 }), PT(.29, .36, -.1, .05, .05, .2, 0xfff3e2, { m: 1, s: .3 }), EL(0, .32, -.3, .07, .09, .06, 0xffffff)] },
  shiba: { voice: .98, arm: 0xeeb06b, hand: 0xfff4e2, leg: 0xeeb06b, foot: 0xfff4e2, head: () => [...headOf(0xeeb06b), EL(0, -.14, .35, .18, .13, .14, 0xfffaf0), PT(.27, -.17, .22, .2, .15, .3, 0xfffaf0, { m: 1, s: .13 }), PT(0, -.28, .3, .3, .12, .3, 0xfffaf0, { s: .14 }), PT(.15, .175, .36, .055, .04, .1, 0xfffaf0, { m: 1, s: .2 }), blush(.34, -.11)], nose: ['btn', 0x32231f, -.06, 1.05], mouth: -.185, w: 1, eye: [.2, .03],
    ear: { g: earPoint(0xeeb06b, 0xffd9c0, .23), p: [.26, .3, -.01], r: [0, .15, -.3], flop: .3 }, body: [...bodyOf(0xeeb06b, 0xfffaf0), CP([0, .3, -.27], [.02, .52, -.4], .1, .1, 0xeeb06b), CP([.02, .52, -.4], [.02, .56, -.26], .1, .07, 0xfff4e2, { k: .08 })] },
  cat: { voice: 1.2, arm: 0xffffff, leg: 0xffffff, foot: 0xffffff, head: () => [...headOf(0xffffff), EL(0, -.15, .33, .17, .115, .11, 0xffffff), PT(.3, .27, .05, .3, .26, .5, 0xf2a050, { s: .09 }), PT(-.32, .28, .05, .27, .23, .5, 0x4d4650, { s: .09 }), blush(.3, -.12)], nose: ['heart', 0xff7d86, -.085], mouth: -.18, w: 1, eye: [.205, .02], whisk: 0x9a8f98, earC: [0xf2a050, 0x4d4650],
    ear: { g: earPoint(0xffffff, 0xffb9b0), p: [.27, .28, -.01], r: [0, .15, -.38], flop: .3 }, body: [...bodyOf(0xffffff, 0xffffff), PT(.22, .5, -.12, .2, .18, .22, 0xf2a050, { s: .1 }), PT(-.22, .32, -.14, .18, .15, .22, 0x4d4650, { s: .1 }), CP([0, .24, -.28], [.3, .52, -.42], .06, .055, 0xf2a050)] },
  owl: { voice: 1.12, size: .92, arm: 0x9d8fc4, wing: 1, leg: 0xffb84a, head: () => [EL(0, 0, 0, .47, .43, .41, 0x9d8fc4), EL(0, -.14, .02, .44, .26, .36, 0x9d8fc4, { k: .12 }), PT(.17, 0, .36, .215, .235, .24, 0xfff3e2, { m: 1, s: .06 }), PT(0, -.16, .38, .12, .12, .2, 0xfff3e2, { s: .1 }), CP([.24, .3, 0], [.36, .52, -.02], .1, .03, 0x7f70ab, { m: 1, k: .06 }), PT(0, .3, .3, .1, .18, .25, 0x7f70ab, { s: .2 }), blush(.34, -.13)], nose: ['beak', 0xffa53a, -.09, .62], mouth: null, eye: [.17, .02], eyeS: 1.2,
    ear: null, body: [...bodyOf(0x9d8fc4, null), PT(0, .4, .27, .24, .32, .22, 0xfff3e2, { s: .08 }), ...[[-.1, .5], [.1, .5], [0, .42], [-.14, .36], [.14, .36], [0, .28]].map(([x, y]) => PT(x, y, .3, .03, .026, .2, 0xb9a8dc, { s: .3 })), CP([0, .22, -.26], [0, .12, -.4], .1, .05, 0x7f70ab)] },
  mammoth: { voice: .5, size: 2.0, big: 1, arm: 0xc28a5c, leg: 0xc28a5c, foot: 0x9a6643, head: () => { const c = 0xc28a5c, d = 0xa06a43, p = [EL(0, .01, 0, .49, .45, .42, c), EL(0, .27, -.04, .33, .22, .3, c, { k: .16 }), EL(.21, -.13, .06, .28, .25, .28, c, { m: 1, k: .14 }), EL(0, .37, -.12, .3, .15, .26, d, { k: .08 })]; for (const [x, y, z, r] of [[0, .64, .02, .085], [.13, .59, .01, .07], [-.13, .59, .01, .07]]) p.push(CP([x * .5, .42, -.02], [x, y, z], .1, r * .62, d, { k: .05 })); for (let i = 0; i < 5; i++) { const x = (i - 2) * .125; p.push(CP([x * .85, .37, .16], [x * 1.12, .245 - (i % 2) * .018, .345 - abs(i - 2) * .03], .085, .062, d, { k: .02 })); } return [...p, EL(0, -.09, .35, .15, .13, .11, c, { k: .1 }), CP([.17, -.21, .31], [.255, -.345, .47], .055, .05, 0xfff6e2, { m: 1, k: .02 }), CP([.255, -.345, .47], [.25, -.3, .63], .05, .03, 0xfff6e2, { m: 1, k: .04 }), blush(.33, -.09, 0xff7f6e)]; }, nose: null, mouth: null, trunk: 1, eye: [.225, .06], eyeS: 1.0, res: 50,
    ear: { g: [EL(.15, -.05, 0, .2, .21, .055, 0xc28a5c), PT(.15, -.05, .06, .12, .13, .07, 0xf5bba2, { s: .2 })], p: [.4, .1, -.06], r: [0, -.35, 0], flop: 1.2 }, body: (() => { const c = 0xc28a5c, d = 0xa06a43, p = [EL(0, .36, 0, .38, .33, .33, c), EL(0, .62, -.01, .3, .27, .27, c, { k: .17 })]; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.push(EL(cos(a) * .33, .17 + (i % 2) * .03, sin(a) * .29, .115, .14, .115, i % 2 ? c : d, { k: .045 })); } for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI; p.push(EL(cos(a) * .25, .74, sin(a) * .2 + .02, .1, .1, .1, d, { k: .05 })); } p.push(CP([0, .34, -.34], [0, .18, -.42], .04, .05, d)); return p; })() },
};
const smileGeo = (r, w, arc = 2.2) => { const g = new T.TorusGeometry(r, w, 7, 18, arc); g.rotateZ(-PI / 2 - arc / 2); g.deleteAttribute('uv'); return g; };
const GEO = {};
function speciesGeo(id) {
  if (GEO[id]) return GEO[id];
  const s = SPEC[id], g = GEO[id] = {}; seed = 400 + id.length * 77;
  const head = s.head(); g.prims = head; g.head = sculpt(head, s.res || 38);
  g.body = sculpt(s.body, 27);
  if (s.ear) { g.ear = sculpt(s.ear.g, 18); if (s.earC) g.earS = s.earC.map(c => { const q = g.ear.clone(), a = q.attributes.color.array; const k = hex(c); for (let i = 0; i < a.length; i += 3) if (a[i + 1] > .75) { a[i] = k.r; a[i + 1] = k.g; a[i + 2] = k.b; } return q; }); }
  const c = s.arm, h = s.hand || c;
  g.arm = s.wing ? sculpt([EL(0, -.17, 0, .055, .22, .13, c), PT(0, -.4, 0, .1, .1, .2, h)], 15) : sculpt([CP([0, 0, 0], [.015, -.25, 0], .085, .088, c), EL(.015, -.29, 0, .1, .095, .1, h, { k: .04 })], 15);
  const f = s.foot || s.leg; g.leg = s.wing ? sculpt([CP([0, 0, 0], [0, -.12, 0], .045, .04, s.leg), EL(0, -.15, .07, .12, .045, .15, f, { k: .03 })], 15) : sculpt([CP([0, .02, 0], [0, -.09, .01], .115, .11, s.leg), EL(0, -.115, .06, .125, .085, .165, f, { k: .05 })], 15);
  const at = (x, y, out = 0) => { const z = faceZ(head, x, y), n = faceN(head, x, y, z); return { p: v3(x, y, z).addScaledVector(n, out), q: new T.Quaternion().setFromUnitVectors(v3(0, 0, 1), n) }; };
  const es = s.eyeS || 1, ec = s.eyeC || 0x2a1a1c;
  g.eye = new Kit().add('ball', ec, [0, 0, 0], [.062 * es, .08 * es, .034]).add('bead', 0xffffff, [.02 * es, .032 * es, .029], [.021, .024, .01]).add('bead', 0xffffff, [-.02 * es, -.03 * es, .028], [.011, .012, .007]).build();
  g.arc = new Kit().add((() => { const a = new T.TorusGeometry(.062 * es, .0165, 8, 20, 2.5); a.rotateZ(PI / 2 - 1.25); return a; })(), ec, [0, -.03, .012]).build();
  g.eyeAt = [at(s.eye[0], s.eye[1], .004), at(-s.eye[0], s.eye[1], .004)];
  const k = new Kit(), dark = 0x5c2f2c;
  if (s.nose) {
    const [t, col, y, sz = 1] = s.nose, a = at(0, y);
    if (t === 'btn') { k.addM('ball', col, new T.Matrix4().compose(a.p, a.q, v3(.062 * sz, .045 * sz, .035 * sz))); k.addM('bead', 0xffffff, new T.Matrix4().compose(a.p.clone().add(v3(-.015 * sz, .02 * sz, .028 * sz)), a.q, v3(.014, .008, .006))); }
    if (t === 'heart') k.addM(shapeGeo(heartShape(.045), .02, .012), col, new T.Matrix4().compose(a.p.clone().add(v3(0, 0, .004)), a.q, v3(1, .85, 1)));
    if (t === 'beak') { g.beakAt = a.p; g.beakUp = new Kit().add('ball', col, [0, .012, .05], [.135 * sz, .05, .115]).build(); g.beakLo = new Kit().add('ball', hex(col).offsetHSL(0, 0, -.05).getHex(), [0, -.012, .04], [.11 * sz, .035, .095]).build(); }
  }
  if (s.nose && s.nose[0] === 'nos') { const [, col, y, sz = 1] = s.nose; for (const m of [-1, 1]) { const a = at(m * .035 * sz, y); k.addM('bead', col, new T.Matrix4().compose(a.p, a.q, v3(.016 * sz, .02 * sz, .012))); } }
  if (s.w) { const a = at(0, s.mouth + .035); for (const m of [-1, 1]) k.addM(smileGeo(.036, .0095, 2.6), dark, new T.Matrix4().compose(a.p.clone().add(v3(m * .036, 0, .004)), a.q, v3(1, 1, 1))); }
  if (s.whisk) for (const m of [-1, 1]) for (const d of [-1, 1]) { const a = at(m * .36, -.13 + d * .03); k.addM('cyl', s.whisk, new T.Matrix4().compose(a.p.add(v3(m * .07, d * .02, .02)), new T.Quaternion().setFromEuler(new T.Euler(0, 0, PI / 2 + m * d * .16)), v3(.005, .19, .005))); }
  if (k.p.length) g.face = k.build();
  if (s.mouth != null && !s.beak) {
    const a = at(s.mouthX || 0, s.mouth); g.mouthAt = a;
    g.smile = new Kit().add(smileGeo(s.wide ? .17 : .05, .0105, s.wide ? 1.7 : 2.2), dark, [0, s.wide ? .15 : .03, .004]).build();
    g.open = new Kit().add('ball', 0x8c2a33, [0, 0, 0], [.072, .062, .03]).add('ball', 0xff8791, [0, -.026, .012], [.046, .03, .022]).build();
  }
  // 頭のてっぺん（手ぬぐいをのせる所）と、ほっぺ（ぽかぽかの赤み）
  let ty = 1; while (ty > 0 && field(head, 0, ty, .04) > 0) ty -= .004; g.top = ty;
  const b = at(s.eye[0] + .115, s.eye[1] - .13, .006); g.cheek = [b, at(-s.eye[0] - .115, s.eye[1] - .13, .006)];
  if (s.trunk) { g.trunkAt = v3(0, -.1, .42); g.trunk = sculpt([CP([0, 0, 0], [0, -.1, 0], .1, .096, 0xc28a5c), PT(0, -.05, .1, .2, .011, .1, 0xa06a43, { s: .5 })], 13); g.tip = new Kit().add('ball', 0xf0b39a, [0, -.17, 0], [.055, .03, .055]).build(); }
  return g;
}
// 6. どうぶつの体と動き
const TOWEL = [0xff9fb2, 0x86ccff, 0xffe08a, 0x9be8bd, 0xd0b4ff, 0xffb98a], towelMemo = {};
const towelGeo = i => towelMemo[i] || (towelMemo[i] = (() => { const c = TOWEL[i], k = new Kit(), w = .36, d = .27; for (let j = 0; j < 3; j++) { const y = .026 + j * .047, s = 1 - j * .025; k.add(rbox(w * s, .05, d * s, .024), c, [j % 2 * .006, y, 0], 1, [0, j * .03, 0]); for (const m of [-1, 1]) k.add(rbox(.032, .053, d * s + .004, .016, 2), 0xffffff, [m * w * .33 * s, y, 0], 1, [0, j * .03, 0]); } return k.build(); })());
const tubGeo = (() => { let g; return () => g || (g = (() => { const wood = (x, y, z, t, a) => hex(floor(a / TAU * 14) % 2 ? 0xe9b877 : 0xdca45f).multiplyScalar(.9 + .1 * abs(sin(a * 7))); const k = new Kit().add(loopGrid(9, 42, (t, a) => { const q = [[.40, .0], [.405, .04], [.43, .2], [.455, .4], [.44, .425], [.415, .41], [.4, .3], [.385, .12], [.37, .06]][round(t * 8)], g = .006 * pow(abs(cos(a * 7)), 12); return [cos(a) * (q[0] - g), q[1], sin(a) * (q[0] - g)]; }, wood, false, false), null).add('disc', 0xd29a58, [0, .05, 0], [.39, .03, .39]); for (const [y, r] of [[.11, .425], [.31, .452]]) k.add(new T.TorusGeometry(r, .016, 7, 40), 0xd9824a, [0, y, 0], 1, [PI / 2, 0, 0]); return k.build(); })()); })();
const milkGeo = new Kit().add(loopGrid(9, 18, (t, a) => { const q = [[.0, .2], [.036, .2], [.036, .165], [.034, .13], [.056, .085], [.06, .05], [.06, -.06], [.054, -.075], [0, -.075]][round(t * 8)]; return [cos(a) * q[0], q[1], sin(a) * q[0]]; }, (x, y) => hex(y > .16 ? 0xff7f8f : y > .1 ? 0xffffff : 0xf2d3ad), false, false), null).build();
const warmGeo = new T.CircleGeometry(1, 20), warmMat = new T.MeshBasicMaterial({ color: 0xff6f78, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, map: (() => { const n = 32, a = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = (j * n + i) * 4; a[q] = a[q + 1] = a[q + 2] = 255; a[q + 3] = 175 * pow(clamp(1 - hypot(i - 15.5, j - 15.5) / 16), .9); } const t = new T.DataTexture(a, n, n); t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; })() });
const blobGeo = new T.PlaneGeometry(1.25, 1.1); blobGeo.rotateX(-PI / 2);
const blobMat = new T.MeshBasicMaterial({ map: (() => { const n = 64, a = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = hypot(i - 31.5, j - 31.5) / 32, q = (j * n + i) * 4; a[q] = 58; a[q + 1] = 58; a[q + 2] = 120; a[q + 3] = 130 * pow(clamp(1 - r), 1.6); } const t = new T.DataTexture(a, n, n); t.magFilter = T.LinearFilter; t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; })(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const _v = v3(), _w = v3(), _u = v3(), _q = new T.Quaternion();
const POSE = () => ({ hop: 0, sq: 1, lean: 0, roll: 0, hp: 0, hy: 0, hr: 0, lx: 0, lz: .22, rx: 0, rz: .22, ll: 0, lr: 0, open: 0, by: 0, tl: -.5, tc: -.17, tum: 0, spin: 0 }), POSE_REST = POSE();
const SOAK = .62, HUG = P => { P.lx = P.rx = -1.3; P.lz = P.rz = -.42; };
const isFlat = s => s.ear.g[0].x > .05;
let animalNo = 0;
class Animal {
  constructor(id) {
    const s = this.s = SPEC[id], g = speciesGeo(id); this.id = id; this.no = animalNo++; this.g = g; this.size = s.size || 1; this.grow = 1;
    this.root = group(scene); this.piv = group(this.root, 0, .62, 0); this.rig = group(this.piv, 0, -.62, 0); this.torso = group(this.rig); meshOf(g.body, M.felt, this.torso);
    this.neck = group(this.torso, 0, .8, .01); this.skull = group(this.neck, 0, .37, .02); meshOf(g.head, M.felt, this.skull);
    if (g.face) meshOf(g.face, M.satin, this.skull, 0, 0, 0, false);
    this.eyes = g.eyeAt.map(a => { const e = group(this.skull); e.position.copy(a.p); e.quaternion.copy(a.q); const ball = meshOf(g.eye, M.gloss, e, 0, 0, 0, false, false), arc = meshOf(g.arc, M.gloss, e, 0, 0, 0, false, false); arc.visible = false; return { e, ball, arc }; });
    this.cheeks = g.cheek.map(a => { const m = new T.Mesh(warmGeo, warmMat); m.position.copy(a.p); m.quaternion.copy(a.q); m.renderOrder = 1; m.scale.setScalar(.001); this.skull.add(m); return m; });
    if (g.mouthAt) { this.mouth = group(this.skull); this.mouth.position.copy(g.mouthAt.p); this.mouth.quaternion.copy(g.mouthAt.q); this.smile = s.w ? null : meshOf(g.smile, M.satin, this.mouth, 0, 0, 0, false, false); this.maw = meshOf(g.open, M.satin, this.mouth, 0, -.01, 0, false, false); this.maw.visible = false; }
    if (g.beakAt) { this.beak = group(this.skull); this.beak.position.copy(g.beakAt); meshOf(g.beakUp, M.satin, this.beak); this.jaw = meshOf(g.beakLo, M.satin, this.beak); }
    if (g.trunk) { this.trunk = []; let p = this.skull, at = g.trunkAt; for (let i = 0; i < 7; i++) { const t = group(p, at.x, at.y, at.z), m = meshOf(g.trunk, M.felt, t); m.scale.set(1.05 - i * .055, 1, 1.05 - i * .055); if (i === 6) meshOf(g.tip, M.satin, t); this.trunk.push(t); p = t; at = v3(0, -.088, 0); } }
    this.ears = []; if (s.ear) for (const m of [1, -1]) { const e = group(this.skull, s.ear.p[0] * m, s.ear.p[1], s.ear.p[2]); const w = meshOf(g.earS ? g.earS[m > 0 ? 0 : 1] : g.ear, M.felt, e); w.scale.x = m; w.rotation.set(s.ear.r[0], s.ear.r[1] * m, s.ear.r[2] * m); this.ears.push({ e, m }); }
    this.arms = [1, -1].map(m => { const a = group(this.torso, .25 * m, .66, .02), w = meshOf(g.arm, M.felt, a); w.scale.x = m; return a; });
    this.legs = [1, -1].map(m => { const l = group(this.rig, .155 * m, .2, .02); meshOf(g.leg, s.wing ? M.satin : M.felt, l); return l; });
    if (s.tub) { this.tub = meshOf(tubGeo(), M.wood, this.root); this.tubW = new T.Mesh(new T.CircleGeometry(.4, 24).rotateX(-PI / 2), new T.MeshStandardMaterial({ color: 0x8fe0dc, roughness: .15 })); this.tubW.position.y = .33; this.tubW.visible = false; this.root.add(this.tubW); for (const l of this.legs) l.visible = false; }
    // 手ぬぐい。待つ間は手に、飛びこむと宙に舞い、あとから頭にのる
    this.tw = meshOf(towelGeo(this.no % TOWEL.length), M.felt, this.arms[1], -.02, -.36, .05); this.tws = s.big ? .85 : id === 'hamster' ? .82 : 1; this.tw.scale.setScalar(.8 * this.tws); this.tw.rotation.set(0, .3, .1); this.twm = 'hand';
    this.shade = new T.Mesh(blobGeo, blobMat); this.shade.renderOrder = 1; this.root.add(this.shade);
    this.P = POSE(); this.Q = POSE(); this.yaw = 0; this.yawT = 0; this.t = rnd(9); this.mode = 'home'; this.mt = 0; this.blink = rnd(1, 4); this.happy = 0; this.look = null; this.wig = new Spring(1, 260, 9); this.earS = new Spring(0, 90, 7); this.ly = 0; this.ph = rnd(TAU);
    this.dep = new Spring(0, 70, 6.5); this.fx = this.fz = this.vx = this.vz = 0; this.r = (s.big ? 1.05 : .53) * (s.big ? 1 : this.size) * (s.tub ? .9 : 1); this.relax = 0; this.warm = 0; this.sigh = rnd(2, 5); this.alert = 0; this.was = false; this.jump = 0; this.coolT = 0; this.shiver = 0;
  }
  get pos() { return this.root.position; }
  get wet() { return this.mode === 'under' || this.mode === 'soak'; }
  set(mode) { this.mode = mode; this.mt = 0; this.ev = 0; }
  poke() { this.wig.v -= 3.2; this.happy = max(this.happy, 1.1); if (this.mode === 'wait' || this.mode === 'home' || this.mode === 'cool') this.jump = .5; }
  handPos(out, i = 1) { this.root.updateWorldMatrix(true, true); return this.arms[i].localToWorld(out.set(0, -.31, 0)); }
  mouthPos(out) { this.root.updateWorldMatrix(true, true); return this.skull.localToWorld(out.set(0, -.16, .5)); }
  topPos(out, dy = 0) { this.root.updateWorldMatrix(true, true); return this.skull.localToWorld(out.set(0, this.g.top + dy, .03)); }
  // ── 来る ──
  go(pts, dur, kind, done) { const c = new T.CatmullRomCurve3(pts, false, 'centripetal'); c.arcLengthDivisions = 100; this.trip = { c, len: c.getLength(), dur, t: 0, done, kind }; this.set('travel'); if (kind === 'ball' && !this.ball) { this.ball = meshOf(snowball, M.snow, scene); } }
  travel(dt, P) {
    const j = this.trip, s = this.s, t = this.t; j.t += dt * (this.rush ? 1.9 : 1); const raw = clamp(j.t / j.dur), u = j.kind === 'slide' || j.kind === 'ball' || j.kind === 'sled' ? smooth(0, 1, raw) : 1 - pow(1 - raw, 1.25);
    j.c.getPointAt(clamp(u), _v); j.c.getPointAt(clamp(u + .012), _w); const sp = j.len / j.dur, gy = ground(_v.x, _v.z), k = j.kind;
    this.pos.set(_v.x, k === 'fly' ? max(gy, _v.y) : gy, _v.z); if (u < .985) this.yawT = atan2(_w.x - _v.x, _w.z - _v.z); if (u > .95) this.yawT = this.pos.x * -.08;
    this.ph += dt * (5.5 + sp * .8); const a = this.ph; let rate = 30; P.open = .7;
    if (k === 'fly') { const e = smooth(1, .9, u); P.lean = .5 * e; P.lz = P.rz = 1.45 + sin(t * 19) * .75 * e; P.ll = P.lr = .8 * e; P.hop = sin(t * 9.5) * .08 * e; if (rnd() < dt * 6) fx.snow(this.pos.x, this.pos.y + .4, this.pos.z, .05); }
    else if (k === 'slide') { const e = smooth(1, .93, u); P.lean = 1.38 * e; P.by = .1 * e; P.lz = P.rz = .4 + e; P.hp = -1.05 * e; P.hop = .02; this.dust(dt, 22); }
    else if (k === 'sled') { P.lz = P.rz = 2.2 + sin(t * 12) * .3; P.lean = -.12; P.roll = sin(t * 5) * .1; P.hop = max(0, sin(u * 21)) * .12; this.dust(dt, 18); }
    else if (k === 'ball') { const R = lerp(.38, .98, u); this.piv.visible = false; this.shade.visible = false; const b = this.ball; b.visible = true; b.position.set(_v.x, gy + R * .92, _v.z); b.scale.setScalar(R); _w.sub(_v).setY(0).normalize(); b.quaternion.premultiply(_q.setFromAxisAngle(_u.set(_w.z, 0, -_w.x), sp * dt / R * (1.6 - raw))); this.dust(dt, 20); if (raw >= 1) { this.piv.visible = this.shade.visible = true; scene.remove(b); this.ball = null; this.wig.v -= 5; this.jump = .5; for (let i = 0; i < 26; i++) fx.snow(this.pos.x + rnd(-.6, .6), this.pos.y + rnd(.2, 1.4), this.pos.z + rnd(-.3, .5), rnd(.1, .24), 2.4); snd.fusa(1); } }
    else if (k === 'hop' || k === 'bound') { const B = k === 'bound', h = abs(sin(a * (B ? .36 : .5))); P.hop = h * (B ? .75 : .42); P.sq = .85 + h * .26; P.lean = .16; P.lx = P.rx = -.9 * h; P.lz = P.rz = .5; P.ll = -.7 * (h - .4); P.lr = .9 * (h - .4); if (h < .12) this.foot(); else this.stepped = 0; }
    else { const w = sin(a), h = abs(cos(a)), W = k === 'waddle' || k === 'stomp'; P.hop = h * (W ? .07 : .11); P.sq = .95 + h * .08; P.lean = W ? .05 : .2; P.roll = W ? w * .14 : w * .05; P.ll = w * 1.05; P.lr = -w * 1.05; P.lx = -w; P.rx = w; P.lz = P.rz = s.wing ? 1.1 : .3; P.hy = -w * .08; if (k === 'stomp') { P.ll *= .6; P.lr *= .6; P.tl = -.7 + w * .2; P.tc = -.18; } if (h < .2) this.foot(); else this.stepped = 0; }
    if (k !== 'fly' && k !== 'stomp') this.dust(dt, 5);
    if (raw >= 1) { this.trip = null; this.rushed = this.rush; this.set('wait'); j.done && j.done(this); } return rate;
  }
  // ── 入る ──
  begin(style, x, z) { this.p0 = this.pos.clone(); this.p1 = v3(x, 0, z); this.sty = style; this.set('enter'); this.look = null; this.vy = 0; this.shiver = 0; if (this.twm === 'hand') { scene.attach(this.tw); this.twm = 'air'; } const e = this.edge = this.p0.clone(); for (let i = 0; i <= 30; i++) { e.lerpVectors(this.p0, this.p1, i / 30); if (poolD(e.x, e.z) < 1.07) break; } e.y = ground(e.x, e.z); }
  arc(u, u0, D, H, from = this.p0) { const k = clamp((u - u0) / D), p = this.pos; p.lerpVectors(from, this.p1, k); p.y = lerp(from.y, -.1, k) + 4 * H * k * (1 - k); return k; }
  hit(pw, soft) { this.fx = this.pos.x; this.fz = this.pos.z; this.vx = this.vz = 0; this.pw = pw; if (soft) { this.dep.x = .05; this.dep.v = -1.2; this.set('soak'); } else { this.dep.x = -.2; this.dep.v = -3.6 - pw * .6; this.set('under'); } this.relax = 0; onHit(this, pw, soft); }
  enter(dt, P) {
    const u = this.mt, t = this.t, y = this.sty; let rate = 26; if (u < .5) this.yawT = atan2(this.p1.x - this.p0.x, this.p1.z - this.p0.z); else if (y !== 'slide' && y !== 'wade' && y !== 'dive' && y !== 'stomp' && y !== 'toe') this.yawT = 0;
    const crouch = (d, k = smooth(0, d, u)) => { P.sq = 1 - .26 * k; P.lx = P.rx = .9 * k; P.lz = P.rz = .5; }, once = (n, at, f) => { if (this.ev < n && u >= at) { this.ev = n; f(); } };
    if (y === 'plop' || y === 'spin') { const D = y === 'spin' ? .98 : .78; if (u < .3) crouch(.3); else { once(1, .3, () => { snd.jump(this.s.voice); this.kick(); }); const k = this.arc(u, .3, D, y === 'spin' ? 2.3 : 1.45); P.sq = 1.08; P.lz = P.rz = 2.35 + sin(t * 22) * .25; P.open = 1; P.ll = -.8; P.lr = -.35; this.happy = .3; if (y === 'spin') P.spin = inOut(k) * TAU; if (k >= 1) this.hit(1); } }
    if (y === 'cannon') { if (u < .42) crouch(.42); else { once(1, .42, () => { snd.jump(this.s.voice); this.kick(); }); const k = this.arc(u, .42, 1.05, 2.6); P.ll = P.lr = -2.1; P.lx = P.rx = -1.45; P.lz = P.rz = -.3; P.spin = k * TAU; P.sq = .9; P.open = .8; P.hp = .25; this.happy = .3; if (k >= 1) this.hit(2.1); } }
    if (y === 'dive') { if (u < .34) crouch(.34); else { once(1, .34, () => { snd.jump(this.s.voice); this.kick(); }); const k = this.arc(u, .34, .92, 2.0); P.tum = lerp(-.35, 2.75, smooth(.05, .95, k)); P.lz = P.rz = 2.95; P.ll = P.lr = .25; P.sq = 1.12; if (k >= 1) this.hit(1.2); } }
    if (y === 'slide') { const k0 = clamp((u - .3) / 1.15), k = 1 - pow(1 - k0, 1.9); if (u < .3) { P.lean = 1.35 * smooth(0, .3, u); P.hop = sin(u / .3 * PI) * .35; } else { once(1, .3, () => snd.slide()); const p = this.pos, ox = p.x, oz = p.z; p.lerpVectors(this.p0, this.p1, k); const d = poolD(p.x, p.z), wet = smooth(1.06, .96, d); p.y = lerp(ground(p.x, p.z), -.12, wet); const e = smooth(1, .8, k0); P.lean = 1.4 * e; P.by = .1; P.hp = -1.05 * e; P.lz = P.rz = 1.3; P.open = 1; this.happy = .3; if (wet > .5) { if (!this.ev2) { this.ev2 = 1; onSkim(this); } WAT.splat(p.x, p.z, .34, -.05, .5); if (rnd() < dt * 40) fx.drop(p.x + rnd(-.3, .3), .1, p.z + rnd(-.3, .3), .05, 1.6, 1.5); } else this.dust(dt, 30); if (k0 >= 1) { this.ev2 = 0; this.hit(.55, true); } } }
    if (y === 'toe') { const e = this.edge; if (u < .62) { const k = smooth(0, .62, u); this.pos.lerpVectors(this.p0, e, k); this.pos.y = ground(this.pos.x, this.pos.z); P.hop = abs(sin(k * PI * 3)) * .08; P.lz = P.rz = .7; P.ll = sin(k * PI * 3) * .5; P.lr = -P.ll; } else if (u < 1.2) { P.ll = -1.35; P.lean = -.16; P.lz = P.rz = 1.3; P.hp = .4; once(1, .86, () => { _v.lerpVectors(e, this.p1, .14); WAT.splat(_v.x, _v.z, .2, -.12, .5); snd.poko(1); fx.ring(_v.x, _v.z, .3); }); } else if (u < 1.75) { P.roll = sin(t * 44) * .05; P.lz = P.rz = .9 + sin(t * 40) * .1; P.open = 1; P.hop = .03; once(2, 1.2, () => { this.happy = 1.4; snd.voice(this.s.voice, 'hi'); fx.hearts(e.x, e.y + 1.8 * this.size, e.z + .3, 3); }); } else { once(3, 1.75, () => snd.jump(this.s.voice)); const k = this.arc(u, 1.75, .62, .85, e); P.lz = P.rz = 1.9; P.ll = -.7; P.lr = -.7; P.open = .6; this.yawT = 0; if (k >= 1) this.hit(.75); } }
    if (y === 'roll') { const k = clamp((u - .25) / 1.3); if (u < .25) crouch(.25); else { once(1, .25, () => snd.roll()); this.pos.lerpVectors(this.p0, this.p1, k); const d = poolD(this.pos.x, this.pos.z), a = smooth(1.35, .95, d); this.pos.y = lerp(ground(this.pos.x, this.pos.z), -.1, smooth(.75, 1, k)) + sin(clamp(k) * PI) * 1.2 * a; P.tum = k * TAU * 2; P.ll = P.lr = -1.9; HUG(P); P.sq = .85; P.hp = .4; if (d > 1.1) this.dust(dt, 26); if (k >= 1) this.hit(1.4); } }
    if (y === 'wade') { const D = 1.9, k = clamp(u / D); this.pos.lerpVectors(this.p0, this.p1, k); const d = poolD(this.pos.x, this.pos.z), w = smooth(1.08, .74, d); this.pos.y = lerp(ground(this.pos.x, this.pos.z), -SOAK * this.size, w); this.ph += dt * 9; const a = sin(this.ph); P.ll = a * .8; P.lr = -a * .8; P.roll = a * .06; P.lz = P.rz = .3 + w * .7; P.hop = abs(a) * .05 * (1 - w); if (w > .1) { WAT.splat(this.pos.x + rnd(-.2, .2), this.pos.z, .36, -.028, .16); once(1, 0, () => { snd.wade(); }); } else if (abs(a) > .9) this.foot(); else this.stepped = 0; if (k >= 1) { this.hit(.35, true); } }
    if (y === 'fly') { const D = 1.9, k = clamp((u - .25) / D); if (u < .25) crouch(.25); else { once(1, .25, () => { snd.flap(); this.kick(); }); const e = smooth(0, .62, k); this.pos.lerpVectors(this.p0, this.p1, e); this.pos.y = lerp(this.p0.y, 0, k) + 2.35 * sin(pow(k, .62) * PI); P.lz = P.rz = 1.5 + sin(t * 21) * .85; P.ll = P.lr = -.3; P.hop = sin(t * 10.5) * .05; P.open = .4; this.happy = .2; if (floor(k * 7) !== this.fl) { this.fl = floor(k * 7); if (k < .9) snd.flap(); } if (k >= 1) this.hit(.5, true); } }
    if (y === 'boat') { if (u < .3) crouch(.3); else { once(1, .3, () => { snd.jump(this.s.voice); this.kick(); }); const k = this.arc(u, .3, .85, 1.25); P.lz = P.rz = 2.5; P.open = 1; P.roll = sin(k * TAU) * .12; this.happy = .3; if (k >= 1) this.hit(.8, true); } }
    if (y === 'belly') { if (u < 1.12) { const b = (u - .1) / .32, w = max(0, sin((b % 1) * PI)); P.lx = P.rx = -1.2 + w * .75; P.lz = P.rz = -.3; P.sq = 1.04 - w * .06; P.lean = -.12; P.hp = -.12; this.yawT = 0; this.happy = .2; const n = floor(b); if (b > 0 && n < 3 && n >= this.ev) { this.ev = n + 1; snd.pon(n); this.wig.v += 1.2; } } else { if (this.ev < 9) { this.ev = 9; snd.jump(this.s.voice); this.kick(); } const k = this.arc(u, 1.12, .9, 1.9); P.lean = 1.45 * smooth(.1, .5, k); P.lz = P.rz = 1.6; P.ll = P.lr = .5; P.hp = -.8 * k; P.open = 1; this.yawT = 0; if (k >= 1) this.hit(1.9); } }
    if (y === 'stomp') { const e = this.edge; if (u < 1.3) { const k = u / 1.3; this.pos.lerpVectors(this.p0, e, k); this.pos.y = ground(this.pos.x, this.pos.z); const w = sin(k * PI * 3); P.ll = w * .5; P.lr = -w * .5; P.roll = w * .07; P.tl = -.6; if (abs(w) < .22) this.foot(); else this.stepped = 0; } else if (u < 1.95) { const k = smooth(1.3, 1.8, u); P.sq = 1 - .2 * k; P.tl = lerp(-.6, -1.9, k); P.tc = -.24; P.hp = -.25 * k; once(1, 1.3, () => { snd.trumpet(); }); P.lz = P.rz = .5; } else { once(2, 1.95, () => { this.kick(); }); const k = this.arc(u, 1.95, .8, 1.35, e); P.lz = P.rz = 2.1; P.ll = P.lr = -.9; P.sq = 1.08; P.tl = -1.9; P.tc = -.25; this.happy = .3; this.yawT = 0; if (k >= 1) this.hit(4.4); } }
    if (y === 'drop') { this.vy -= 13 * dt; this.pos.y += this.vy * dt; P.lz = P.rz = 2.5 + sin(t * 26) * .3; P.ll = sin(t * 20) * .5; P.lr = -P.ll; P.open = 1; if (this.pos.y < 0) { this.pos.y = 0; this.hit(clamp(.5 - this.vy * .13, .6, 1.8), !!this.s.tub); } }
    return rate;
  }
  kick() { for (let i = 0; i < 9; i++) fx.snow(this.pos.x + rnd(-.35, .35), this.pos.y + .1, this.pos.z + rnd(-.2, .35), rnd(.06, .13), 1.7); }
  // ── つかる ──
  float(dt, P) {
    const s = this.s, t = this.t, d = this.dep.step(dt), lv = WAT.at(this.fx, this.fz), sx = WAT.at(this.fx + .3, this.fz) - WAT.at(this.fx - .3, this.fz); this.pos.set(this.fx, WAT.lv + lv * .75 + d + sin(t * 1.25 + this.ph) * .022 - (s.tub ? .27 : SOAK * this.size), this.fz); this.wob = damp(this.wob || 0, clamp(sx * 1.6, -.3, .3), 8, dt); P.roll += this.wob; this.yawT = this.fx * -.035;
    if (rnd() < dt * 5) WAT.splat(this.fx + rnd(-.1, .1), this.fz + rnd(-.1, .1), .34 * (s.big ? 1.8 : 1), rnd(-.012, .012), .06);
  }
  soak(dt, P) {
    this.float(dt, P); const t = this.t, u = this.mt, R = this.relax; if (this.twm === 'head') this.relax = min(1, R + dt / 1.8); this.warm = damp(this.warm, .55 + .45 * R, .8, dt);
    P.lz = P.rz = .95 + sin(t * 1.1 + this.ph) * .16; P.lx = P.rx = -.35; P.hp = -.13 * R; P.hr = sin(t * .75 + this.ph) * .09 * R; P.sq = 1 + sin(t * 1.5 + this.ph) * .018; P.ll = P.lr = -.9; if (this.s.trunk) { P.tl = -.5 + sin(t * .9) * .1; P.tc = -.2 + sin(t * .7) * .05; }
    if (this.alert > 0) this.alert -= dt; if (this.sip > 0) this.sip -= dt;
    this.sigh -= dt * (R > .8 ? 1 : .0); if (this.sigh < 0) { this.sigh = rnd(5, 10); this.ex = 1.3; onSigh(this); } if (this.ex > 0) { this.ex -= dt; P.open = .5 * sin(clamp(this.ex / 1.3) * PI); P.hp -= .12 * sin(clamp(this.ex / 1.3) * PI); if (rnd() < dt * 8) { this.mouthPos(_v); const q = this.yaw + this.ph; steam.puff(_v.x + sin(q) * .22, _v.y - .04, _v.z + .16, .07 * this.size, .3 * this.size, { vx: sin(q) * .5, vz: .75, vy: .16, a: .2, g: .5 }); } }
    const w = (t * .06 + this.ph) % 1; if (!SING.on && R >= 1 && w < .09) { P.lz = P.rz = 2.6; P.sq = 1.06; P.hp = -.25; } // のび
    if (SING.on && u > 1) { const b = beatPhase(), side = sin(b * PI / 2), up = (floor(b / 8) + this.no) % 3; P.roll += side * .13; P.hr += side * .16; P.hop = abs(sin(b * PI)) * .05; P.open = max(P.open, .55 * max(0, sin(b * PI))); if (up === 0) { P.lz = P.rz = 2.45 + side * .3; } if (up === 1) { P.lz = 1.4 + side * .9; P.rz = 1.4 - side * .9; } if (this.s.trunk) { P.tl = -1.7 + side * .1; P.tc = -.2 - side * .08; } }
    if (this.dunk > 0) { this.dunk -= dt; const k = sin(clamp(1 - this.dunk / 1.5) * PI); this.dep.t = -.62 * k * this.size; if (rnd() < dt * 26) { fx.bubble(this.fx + rnd(-.3, .3), this.fz + rnd(.1, .4)); } if (this.dunk <= 0) { this.dep.t = 0; this.dep.v += 2; onPop(this); } }
    return 9;
  }
  update(dt) {
    this.t += dt; this.mt += dt; const P = this.P, t = this.t, s = this.s, m = this.mode; Object.assign(P, POSE_REST);
    const breathe = sin(t * 2.3 + this.ph); P.sq = 1 + breathe * .012; P.lz = P.rz = .24 + breathe * .03; let rate = 12;
    if (m === 'home') { const w = (t * .1 + this.ph) % 1; P.hr = sin(t * .8 + this.ph) * .08; P.roll = sin(t * 1.1) * .03; if (w < .3) { HUG(P); P.roll = sin(t * 40) * .025; } else if (w > .6 && w < .7) P.hop = abs(sin((w - .6) * 10 * PI)) * .18; }
    if (m === 'travel') rate = this.travel(dt, P);
    if (m === 'wait') { P.hr = sin(t * .9 + this.ph) * .05; const w = (t * .15 + this.ph) % 1; if (w < .3) { P.lz = 2.45 + sin(t * 12) * .32; P.open = .6; P.hr += .1; } else if (w < .52) { HUG(P); P.roll = sin(t * 42) * .03; P.sq *= .96; P.hp = .1; if (!this.brr) { this.brr = 1; if (s.breath !== 0) { this.mouthPos(_v); steam.puff(_v.x, _v.y, _v.z, .1, .3, { vz: .7, a: .55, g: .5 }); } } } else if (w < .74) { P.hop = abs(sin((w - .52) / .22 * PI * 2)) * .16; P.open = .6; P.lz = P.rz = 1; } else this.brr = 0; if (s.trunk) { P.tl = w < .3 ? -1.7 + sin(t * 6) * .25 : -.42; P.tc = -.2; } }
    if (m === 'held') { const a = this.ph + t * 9; P.lz = P.rz = 2.3 + sin(a) * .2; P.ll = sin(a) * .55; P.lr = -P.ll; P.open = .8; P.roll = clamp(-(this.hvx || 0) * .05, -.5, .5); this.happy = .2; P.tl = -1.2; rate = 16; }
    if (m === 'enter') rate = this.enter(dt, P);
    if (m === 'under') { this.fx += this.vx * dt; this.fz += this.vz * dt; this.dep.step(dt); this.pos.set(this.fx, WAT.lv + this.dep.x - SOAK * this.size, this.fz); this.yawT = 0; P.lz = P.rz = 2.2; P.open = .3; rate = 40; if (this.mt > .3 && this.mt < .55 && rnd() < dt * 60) fx.bubble(this.fx + rnd(-.35, .35), this.fz + rnd(-.2, .4)); if (this.mt > .34 && !this.ev) { this.ev = 1; this.dep.v = 5.4; } if (this.ev && this.dep.x > -.22) { this.set('soak'); this.wig.v += 2.5; onPop(this); } }
    if (m === 'soak') rate = this.soak(dt, P);
    if (m === 'exit') { const u = this.mt; if (u < .26) { this.float(dt, P); this.dep.t = -.25; P.lz = P.rz = .4; if (this.tubW) this.tubW.visible = false; } else { if (!this.ev) { this.ev = 1; this.p0 = this.pos.clone(); this.dep.t = 0; onLeave(this); } const k = clamp((u - .26) / .85); this.pos.lerpVectors(this.p0, this.p1, k); this.pos.y = lerp(this.p0.y, this.p1.y, k) + 4 * (s.big ? .6 : 1.5) * k * (1 - k); P.lz = P.rz = 2.2; P.ll = -.7; P.lr = -.3; P.open = .8; this.happy = .3; this.yawT = atan2(this.p1.x - this.p0.x, this.p1.z - this.p0.z) * smooth(1, .7, k); if (rnd() < dt * 60) fx.drop(this.pos.x + rnd(-.3, .3), this.pos.y + .3, this.pos.z + rnd(-.2, .2), rnd(.03, .06), .3, .3); if (k >= 1) { this.wig.v -= 3; snd.step(1, 1); this.kick(); this.set('shake'); } rate = 26; } }
    if (m === 'shake') { const u = this.mt, k = smooth(0, .1, u) * smooth(.95, .75, u); P.spin = sin(t * 46) * .42 * k; P.roll = sin(t * 46 + 1) * .1 * k; P.lz = P.rz = .7; this.happy = .3; this.yawT = 0; if (!this.ev) { this.ev = 1; snd.shake(); } if (u < .8 && rnd() < dt * 90) { const a = rnd(TAU); fx.drop(this.pos.x + cos(a) * .4, this.pos.y + rnd(.3, 1.4), this.pos.z + sin(a) * .3, rnd(.025, .05), 2.4, 1); } if (u > .95) { this.set('cool'); this.coolT = rnd(9, 15); this.milk || (this.milk = meshOf(milkGeo, M.gloss, this.arms[0], .02, -.37, .07)); this.milk.visible = true; this.milk.scale.setScalar(s.big ? .8 : 1.15); snd.clink(); } rate = 30; }
    if (m === 'cool') { const u = this.mt % 4.2, k = smooth(.7, 1.1, u) * smooth(2.5, 2.1, u); P.lx = lerp(-.5, -2.25, k); P.lz = lerp(.2, -.42, k); P.hp = -.38 * k; P.lean = -.12 * k; P.rz = lerp(.3, .75, k); if (k > .9) { this.happy = .2; if (!this.gulp) { this.gulp = 1; snd.gulp(); } this.wig.t = 1 + sin(t * 18) * .012; } else { this.wig.t = 1; if (u > 2.6 && this.gulp) { this.gulp = 0; this.happy = .8; onSigh(this); } } if (rnd() < dt * 5) { this.topPos(_v); steam.puff(_v.x + rnd(-.25, .25), _v.y - rnd(0, .4), _v.z, .2, .45, { vy: .5, a: .32, g: .7 }); } this.warm = damp(this.warm, .35, .1, dt); }
    if (this.jump > 0) { this.jump -= dt; P.hop += sin(clamp(1 - this.jump / .5) * PI) * .4; P.lz = P.rz = 2.3; P.open = 1; }
    if (this.look && m !== 'travel' && m !== 'enter' && m !== 'under') { const hy = this.pos.y + 1.2 * this.size; _v.copy(this.look); const dx = _v.x - this.pos.x, dy = _v.y - hy, dz = _v.z - this.pos.z, yw = atan2(dx, dz) - this.yaw, d = hypot(dx, dz); P.hy += clamp(atan2(sin(yw), cos(yw)), -.8, .8); P.hp += clamp(-atan2(dy, d) * .8, -.6, .35); }
    const Q = this.Q, k = 1 - exp(-rate * dt); for (const n in P) if (n !== 'spin' && n !== 'tum' && n !== 'hy' && n !== 'hp') Q[n] += (P[n] - Q[n]) * k; Q.spin = P.spin; Q.tum = P.tum; const kh = 1 - exp(-(m === 'travel' || m === 'enter' ? 20 : 6) * dt); Q.hy += (P.hy - Q.hy) * kh; Q.hp += (P.hp - Q.hp) * kh;
    this.yaw += atan2(sin(this.yawT - this.yaw), cos(this.yawT - this.yaw)) * (1 - exp(-9 * dt));
    const w = this.wig.step(dt), sc = this.size * this.grow, sq = Q.sq * w; this.root.rotation.y = this.yaw; this.root.scale.setScalar(sc);
    this.piv.rotation.x = Q.tum; this.rig.position.y = -.62 + Q.hop + Q.by + (this.tub ? (this.wet ? .02 : .12) : 0); this.rig.scale.set(1 / sqrt(sq), sq, 1 / sqrt(sq)); this.rig.rotation.set(Q.lean, Q.spin, Q.roll);
    if (this.tub) { this.tub.position.y = Q.hop * .8; this.tub.rotation.z = Q.roll * .6; this.tubW.visible = this.wet; }
    this.neck.rotation.set(Q.hp - Q.lean * .7, Q.hy, Q.hr); this.arms[0].rotation.set(Q.lx, 0, Q.lz); this.arms[1].rotation.set(Q.rx, 0, -Q.rz); this.legs[0].rotation.x = Q.ll; this.legs[1].rotation.x = Q.lr;
    if (this.trunk) this.trunk.forEach((g, i) => { g.rotation.x = i ? Q.tc * (1 + i * .12) : Q.tl; g.rotation.z = sin(t * 1.3 - i * .5) * .05; });
    const vy = (Q.hop - this.ly) / max(dt, .001) + this.dep.v * (this.wet ? .6 : 0); this.ly = Q.hop; this.earS.t = clamp(-vy * .13, -.7, .7); const ear = this.earS.step(dt); if (s.ear) for (const e of this.ears) { const f = s.ear.flop; if (isFlat(s)) e.e.rotation.z = (-ear * f * .5 - this.relax * .22 * (this.wet ? 1 : 0)) * e.m + sin(t * 1.7 + e.m) * .02 * f; else e.e.rotation.set(-ear * f * .5, 0, (-ear * f * .35 + sin(t * 1.7) * .025) * e.m); }
    this.blink -= dt; if (this.blink < -.14) this.blink = rnd(1.6, 4.6); if (this.happy > 0) this.happy -= dt; const bliss = m === 'soak' && this.relax > .45 && this.alert <= 0, hp = this.happy > 0 || bliss, by = this.blink < 0 ? .12 : s.calm ? .62 : 1; for (const e of this.eyes) { e.ball.visible = !hp; e.arc.visible = hp; e.ball.scale.y = by; e.arc.rotation.z = bliss && this.happy <= 0 ? PI : 0; e.arc.position.y = bliss && this.happy <= 0 ? -.03 : 0; }
    if (this.mouth) { const o = Q.open; this.maw.visible = o > .12; if (this.smile) this.smile.visible = o <= .12; this.maw.scale.set(.75 + .35 * o, max(.15, o) * 1.15, 1); } if (this.jaw) this.jaw.rotation.x = Q.open * .55;
    for (const c of this.cheeks) c.scale.setScalar(max(.001, this.warm * (s.big ? .15 : .165)));
    this.shade.visible = !this.wet && this.piv.visible && m !== 'enter' && m !== 'exit' && m !== 'held'; if (this.shade.visible) { this.shade.position.y = .03; this.shade.scale.setScalar(.95 / (1 + Q.hop * 1.2)); } this.towel(dt);
  }
  towel(dt) {
    const w = this.tw; if (this.twm === 'air') { const up = this.mode === 'enter' || this.mode === 'under'; _v.set(this.p1.x + sin(this.t * 2.6) * .25, (this.s.big ? 4.3 : 2.55) + sin(this.t * 3.1) * .12, this.p1.z); w.position.lerp(_v, 1 - exp(-3.6 * dt)); w.rotation.set(sin(this.t * 3.3) * .5, w.rotation.y + dt * 2.4, sin(this.t * 2.6) * .45); w.scale.setScalar(damp(w.scale.x, this.size * this.tws, 5, dt)); if (!up && this.mode === 'soak' && this.mt > .42) { this.twm = 'fall'; this.tf = 0; this.t0 = w.position.clone(); this.r0 = w.quaternion.clone(); } }
    if (this.twm === 'fall') { this.tf += dt / .42; const k = min(1, this.tf); this.topPos(_v, -.01); w.position.lerpVectors(this.t0, _v, k * k); w.quaternion.slerpQuaternions(this.r0, _q.setFromEuler(this.root.rotation), smooth(0, 1, k)); if (k >= 1) { this.skull.attach(w); w.position.set(0, this.g.top - .012, .03); w.rotation.set(.03, (this.no % 3 - 1) * .16, (this.no % 2 ? 1 : -1) * .05); w.scale.setScalar(this.tws); this.twm = 'head'; this.wig.v -= 2.4; this.happy = .9; onTowel(this); } }
  }
  foot() { if (!this.stepped) { this.stepped = 1; if (this.s.big) onThud(this); else snd.step(clamp(1.1 - abs(this.pos.z) / 30, .1, 1), this.s.voice); } }
  dust(dt, n) { if (rnd() < dt * n) fx.snow(this.pos.x + rnd(-.2, .2), this.pos.y + .08, this.pos.z, rnd(.05, .12), .9); }
}
const SING = { on: false };
// 7.5 世界：夜明け前の雪山。湯船、岩、湯小屋、ちょうちん、ほら穴、もみの木
const PEAKS = [[-9, -74, 15, 19], [13, -78, 18, 21], [33, -72, 12, 17], [-31, -76, 16, 20], [-52, -70, 11, 18], [55, -76, 15, 20], [2, -88, 17, 18], [-20, -90, 19, 20], [26, -92, 20, 20]];
const ridge = (x, z) => 1 - abs(noise(x, 5, z) * 2 - 1);
function ground(x, z) {
  const d = poolD(x, z), t = max(0, -z - 6.6); let y = .3 + (fbm(x * .24 + 3, 2, z * .24) - .5) * .55 * smooth(1.18, 1.9, d);
  y += .105 * t + .0016 * t * t * smooth(60, 30, t) + (t > 30 ? (t - 30) * .02 : 0); y += .022 * pow(max(0, abs(x) - 7.4), 1.7) * smooth(3, -3, z) * smooth(46, 20, t); y += (fbm(x * .09 + 1, 4, z * .09) - .5) * 3.2 * smooth(4, 20, t) * smooth(2, 9, abs(x)); y -= smooth(0, 10, t) * .5 * smooth(3.4, 0, abs(x)); y += (noise(x * .34, 7, z * .42) - .5) * 1.15 * smooth(3, 9, t) * smooth(60, 36, t);
  if (z < -40) { let m = 0; for (const [px, pz, h, r] of PEAKS) { const e = hypot(x - px, (z - pz) * 1.15); if (e < r) { const k = 1 - e / r; m = max(m, h * pow(k, 1.18) * (.74 + .42 * ridge(x * .16, z * .16) * smooth(0, .3, k) + .14 * ridge(x * .42 + 7, z * .42))); } } y = lerp(y, 3.2, smooth(-40, -54, z)) + m * .56; }
  if (z > 1.7) y = lerp(y, .3, smooth(1.7, 2.3, z)); return lerp(-1.25, y, smooth(.92, 1.055, d));
}
const PASTEL = [0xff9ec4, 0xffd37a, 0x9fe3c6, 0x9fd0ff, 0xcdb0ff, 0xfff2b0];
const world = group(scene);
const groundAO = (() => { const b = BIN && BIN.ground, t = new T.DataTexture(b ? b.v : new Uint8Array([255]), b ? b.w : 1, b ? b.h : 1, T.RedFormat); t.magFilter = T.LinearFilter; t.minFilter = b ? T.LinearMipMapLinearFilter : T.LinearFilter; t.generateMipmaps = !!b; t.anisotropy = 4; t.unpackAlignment = 1; t.needsUpdate = true; return t; })();
const terrain = (() => {
  const xs = [], zs = []; for (let i = 0; i <= 168; i++) { const u = i / 84 - 1; xs.push(sign(u) * (abs(u) * 13 + pow(abs(u), 3.2) * 66)); } for (let j = 0; j <= 190; j++) { const u = j / 190; zs.push(6 - u * 24 - pow(u, 2.1) * 80); }
  const nx = xs.length, nz = zs.length, P = [], C = [], D = [], I = [], c = new T.Color(), s1 = hex(0xf3f6ff), s2 = hex(0xc6d3f4), r1 = hex(0x7f7f9e), r2 = hex(0x9c97b4), fo = hex(0xb4c8dc);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = xs[i], z = zs[j], y = ground(x, z); P.push(x, y, z); const n = fbm(x * .3, 3, z * .3, 3), q = noise(x * 1.3, 9, z * 1.3); c.copy(s1).lerp(s2, clamp(smooth(.3, .75, n) * .75 + (q - .5) * .25)); c.lerp(fo, smooth(-14, -20, z) * smooth(-42, -32, z) * .6); if (z < -44) { const e = .5, sl = hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)); const k = smooth(1.02, 1.42, sl + (noise(x * .7, y * .5, z * .7) - .5) * 1.1) * smooth(.5, 4, y - 3); c.lerp(q > .5 ? r1 : r2, k * .82); } C.push(c.r, c.g, c.b); { const e = 1.1, cv = (ground(x + e, z) + ground(x - e, z) + ground(x, z + e) + ground(x, z - e)) / 4 - y; if (poolD(x, z) > 1.2) { c.r *= 1 - clamp(cv * 2.4, -.05, .30); c.g *= 1 - clamp(cv * 1.8, -.04, .22); } C.splice(-3, 3, c.r, c.g, c.b); } D.push(poolD(x, z)); }
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, d = a + nx, e = d + 1; I.push(a, b, d, b, e, d); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setAttribute('pd', new T.Float32BufferAttribute(D, 1)); g.setIndex(I); g.computeVertexNormals();
  const m = std({ roughness: .9 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uTex: { value: snowTex }, uT: U.time, uLight: U.light, uMelt: U.melt, uGl: U.glint, uSC: U.sunC, uFar: U.far, uAO: { value: groundAO } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vD;attribute float pd;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vD=pd;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying float vD;uniform sampler2D uTex;uniform float uT,uLight,uMelt,uGl;uniform vec3 uSC,uFar;uniform sampler2D uAO;uniform mat3 normalMatrix;float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*91.7);}float wetK;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float t1=texture2D(uTex,vW.xz*.37).b,t2=texture2D(uTex,vW.xz*.09).b;diffuseColor.rgb*=.93+.12*mix(t1,t2,.5);
        float mE=1.075+uMelt*.17;float mm=smoothstep(mE+.035,mE-.035,vD+(t1-.5)*.16+(t2-.5)*.12);wetK=mm;
        vec3 soil=mix(vec3(.30,.28,.35),vec3(.46,.43,.50),smoothstep(.35,.65,texture2D(uTex,vec2(vW.x+vW.z*.7,vW.y*1.6)*.5+vW.xz*.12).b));soil=mix(soil,vec3(.34,.50,.24),smoothstep(.42,.58,t2+(t1-.5)*.5)*smoothstep(1.0,1.12,vD));
        diffuseColor.rgb=mix(diffuseColor.rgb,soil,mm);{vec2 q=vec2((vW.x+20.)/40.,(vW.z+34.)/40.);float o=texture2D(uAO,q).r;vec2 b=smoothstep(vec2(0.),vec2(.04),q)*smoothstep(vec2(1.),vec2(.96),q);o=mix(1.,o,b.x*b.y);diffuseColor.rgb*=mix(vec3(.36,.40,.62),vec3(1.),o);}diffuseColor.rgb*=mix(vec3(1.),uFar,smoothstep(-40.,-56.,vW.z));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,wetK);')
      .replace('#include <normal_fragment_maps>', '{vec2 g=(texture2D(uTex,vW.xz*.55).rg-.502)*1.1+(texture2D(uTex,vW.xz*.13).rg-.502)*1.4;normal=normalize(normal+normalMatrix*vec3(-g.x,0.,-g.y)*(1.-smoothstep(16.,40.,vViewPosition.z)));}')
      .replace('#include <opaque_fragment>', `{vec3 vd=normalize(vViewPosition);float fr=pow(1.-saturate(dot(normal,vd)),3.);outgoingLight+=diffuseColor.rgb*(.05+.2*fr)*uLight*(1.-wetK);
        vec2 q=vW.xz*15.;vec2 ce=floor(q);float r=hh(ce);vec2 o=fract(q)-.5-.3*vec2(hh(ce+7.),hh(ce+13.))+.15;float tw=pow(.5+.5*sin(uT*(1.2+r*2.)+r*700.),14.);float sp=step(.86,r)*smoothstep(.2,.0,length(o))*tw*smoothstep(26.,6.,vViewPosition.z);outgoingLight+=(vec3(.75)+.55*cos(6.283*(r*9.+vec3(0.,.33,.67))))*sp*uGl*2.2*(1.-wetK);}
      #include <opaque_fragment>`); };
  return meshOf(g, m, world, 0, 0, 0, false, true);
})();
const _im = new T.Matrix4(), _iq = new T.Quaternion(), _ie = new T.Euler();
function plant(geo, mat, list, cast = false, recv = true, parent = world) {
  const m = new T.InstancedMesh(seen(geo), mat, list.length); const c = new T.Color(); list.forEach((o, i) => { _iq.setFromEuler(_ie.set(o.rx || 0, o.ry || 0, o.rz || 0)); const s = o.s; _im.compose(_v.set(o.x, o.y, o.z), _iq, typeof s === 'number' ? _w.set(s, s, s) : _w.set(...s)); m.setMatrixAt(i, _im); m.setColorAt(i, c.set(o.c ?? 0xffffff)); });
  m.castShadow = cast; m.receiveShadow = recv; m.computeBoundingSphere(); m.list = list; parent.add(m); return m;
}
// 大きさだけを芽ぶきに合わせて変える
function grow(m, fn) { m.list.forEach((o, i) => { const k = max(.0001, fn(o, i)), s = typeof o.s === 'number' ? [o.s, o.s, o.s] : o.s; _iq.setFromEuler(_ie.set(o.rx || 0, o.ry || 0, o.rz || 0)); _im.compose(_v.set(o.x, o.y, o.z), _iq, _w.set(s[0] * k, s[1] * (o.flat ? pow(k, 1.6) : k), s[2] * k)); m.setMatrixAt(i, _im); }); m.instanceMatrix.needsUpdate = true; }
const matLeaf = fancy(std({ roughness: .85 }), { rim: .22, fill: .03 });
// 雪をのせたもみの木
const mkFir = (seg, tiers, rows) => {
  const g = new Kit().add('cyl', 0x7b5a4c, [0, .25, 0], [.1, .6, .1]), w = new Kit(), q = 5 / tiers; for (let i = 0; i < tiers; i++) { const R = .84 - i * .145 * q, y = .78 + i * .37 * q, lob = a => .87 + .085 * sin(a * 5 + i * 1.7) + .05 * sin(a * 3 + i * 2.6); g.add(loopGrid(rows, seg, (t, a) => { const r = R * pow(t, .85) * (1 + .045 * sin(a * 9 + i * 2) * t); return [cos(a) * r, y + .52 * q - t * .6 * q - .1 * t * t, sin(a) * r]; }, (x, yy, z, t) => hex(0xffffff).multiplyScalar(.56 + .44 * pow(1 - t, .7))), null); w.add(loopGrid(rows + 3, seg, (t, a) => { const L = lob(a), s = min(1, t / .74), c = max(0, (t - .74) / .26), r = R * L * pow(s, .82) * (1 - .1 * c) + .035 * sin(c * PI); return [cos(a) * r, y + .6 * q - s * .5 * q * L + .035 * sin(s * PI) - .085 * c, sin(a) * r]; }, (x, yy, z, t) => hex(0xffffff).lerp(hex(0xb4c4f0), smooth(.66, 1, t) * .75), true, false), null); } return { g: g.build(), w: w.build() };
};
const fir = mkFir(34, 5, 7), firFar = mkFir(18, 4, 4);
seed = 5150; const trees = [];
(() => {
  const T2 = [], G2 = [0x3f7f78, 0x4a8f7c, 0x387071, 0x568f86]; let n = 0; const clear = (x, z) => (z < -39 || abs(x - (z < -24 ? .9 : 0)) > (z < -24 ? 2.3 : 3.5)) && hypot(x + 6.3, z + 10.4) > 4.3 && hypot(x - 8.2, z + 11.2) > 3.6;
  while (T2.length < 150 && n++ < 7000) { const z = -13 - pow(rnd(), .62) * 38, x = rnd(-1, 1) * (11 - z * .62); if (!clear(x, z)) continue; if (z > -17 && abs(x) < 6) continue; if (T2.some(o => hypot(o.x - x, o.z - z) < (z < -30 ? 1.25 : 1.6))) continue; const s = rnd(.95, 1.5) * (z < -30 ? .85 : 1); T2.push({ x, y: ground(x, z) - .08, z, s: [s, s * rnd(1.0, 1.3), s], ry: rnd(TAU), c: pick(G2) }); }
  plant(firFar.g, matLeaf, T2, false, true); plant(firFar.w, M.snow, T2.map(o => ({ ...o, c: 0xffffff })), false, true);
  // 手前の木は1本ずつ。さわると雪が落ちる
  for (const [x, z, s, c] of [[-9.0, -6.4, 1.5, 0x4a8f7c], [9.0, -6.2, 1.5, 0x3f7f78], [4.9, -9.7, 1.6, 0x4a8f7c], [-11.2, -9.6, 1.9, 0x387071], [11.8, -9.4, 1.9, 0x4a8f7c], [-3.6, -15.0, 1.35, 0x3f7f78], [4.2, -16.5, 1.35, 0x568f86]]) { const g = group(world, x, ground(x, z) - .06, z), mat = matLeaf.clone(); mat.onBeforeCompile = matLeaf.onBeforeCompile; mat.customProgramCacheKey = matLeaf.customProgramCacheKey; mat.color = hex(c); meshOf(fir.g, mat, g); const w = meshOf(fir.w, M.snow, g); g.scale.set(s, s * 1.14, s); g.rotation.y = x; trees.push({ g, w, s, x, z, wig: new Spring(1, 150, 6), sw: new Spring(0, 60, 3.4), snow: 1, top: g.position.y + 2.95 * s * 1.14 }); }
})();
// 岩
const ROCKC = [0x8d879c, 0x9b8f98, 0x7f8398];
const rocks = (() => {
  seed = 77; const tint = (c, x, y, z) => { const k = .74 + .42 * smooth(-.1, .55, y) + (fbm(x * 4, y * 4, z * 4) - .5) * .6; c.r *= k; c.g *= k; c.b *= k; }, V = [[EL(0, .2, 0, .62, .44, .5, 0xffffff), EL(.3, .1, .1, .4, .34, .4, 0xf1eaf0, { k: .1 }), EL(-.28, .3, -.1, .36, .32, .36, 0xffffff, { k: .1 })], [EL(0, .18, 0, .55, .36, .52, 0xffffff, { r: [0, 0, .2] }), EL(-.3, .12, .12, .38, .3, .34, 0xf4eef2, { k: .08 })], [EL(0, .28, 0, .46, .52, .44, 0xffffff, { r: [0, 0, -.18] }), EL(.26, .1, .05, .36, .3, .38, 0xeee8f0, { k: .1 })]];
  const W = [[EL(-.1, .6, -.04, .44, .13, .36, 0xffffff), EL(.24, .5, .06, .28, .1, .26, 0xffffff, { k: .1 }), EL(-.3, .6, -.1, .28, .12, .27, 0xffffff, { k: .1 })], [EL(.02, .52, 0, .44, .11, .4, 0xffffff), EL(-.26, .43, .08, .26, .09, .24, 0xffffff, { k: .1 })], [EL(-.04, .78, 0, .33, .13, .32, 0xffffff), EL(.26, .4, .05, .22, .08, .24, 0xffffff, { k: .06 })]];
  const wt = (c, x, y, z) => c.lerp(hex(0xcad7f6), clamp((.55 - y) * 1.3)); const gR = V.map(p => sculpt(p, 20, tint)), gW = W.map(p => sculpt(p, 16, wt)), L = [[], [], []]; let a = 0; while (a < TAU - .05) { const front = sin(a) > .35, s = front ? rnd(.46, .66) : rnd(.62, 1.06), r = 1.085 + (front ? .02 : rnd(0, .05)); const k = r * (1 + .04 * sin(a * 3 + .8) + .03 * cos(a * 2 - .5) + .018 * sin(a * 5)), x = POOL.x + cos(a) * POOL.a * k, z = POOL.z + sin(a) * POOL.b * k; const gap = [-1.7, 0].some(q => abs(x - q) < (q ? .5 : 1.25) && z < -3) || (abs(x) > 4.6 && abs(z + 1.75) < .7); if (!gap) L[floor(rnd(3))].push({ x, y: front ? .02 : ground(x, z) * .5 - .12, z, s: [s, s * (front ? .82 : .95), s], ry: rnd(TAU), c: pick(ROCKC), th: rnd() }); a += s * (gap ? .7 : .86) / hypot(sin(a) * POOL.a, cos(a) * POOL.b); }
  for (const [x, z, s] of [[-6.6, -.4, 1.1], [6.7, -.2, 1.2], [6.5, -5.3, 1.3], [-4.4, -6.5, 1.0], [2.0, -7.2, .8], [-1.0, -7.7, .7], [-6.9, 1.4, .8], [6.4, 1.5, .8]]) L[floor(rnd(3))].push({ x, y: ground(x, z) - .1, z, s, ry: rnd(TAU), c: pick(ROCKC), th: 1.2 });
  const caps = []; L.forEach((l, i) => { plant(gR[i], M.rock, l, true); caps.push(plant(gW[i], M.snow, l.map(o => ({ ...o, c: 0xffffff, flat: 1 })), true)); }); return { caps, L };
})();
// あたたまると、岩の雪がへり、若草とつばきが顔を出す
const spring = (() => {
  seed = 41; const F = [], B = [], S = []; let n = 0; while (F.length < 70 && n++ < 3000) { const a = rnd(TAU), r = rnd(1.1, 1.24), x = POOL.x + cos(a) * POOL.a * r, z = POOL.z + sin(a) * POOL.b * r; if (z > 1.9) continue; F.push({ x, y: ground(x, z) - .02, z, s: rnd(.8, 1.5), ry: rnd(TAU), th: (r - 1.1) / .14 * .75 + rnd(.2), c: pick([0x9ddc6c, 0x7fcf62, 0xb8e67e]) }); }
  const sp = new Kit(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; sp.add('spike', 0xffffff, [cos(a) * .045, .085, sin(a) * .045], [.024, .2, .024], [sin(a) * .5, 0, -cos(a) * .5]); } const grass = plant(sp.build(), M.matte, F); grow(grass, () => 0);
  const lf = sculpt([EL(0, .3, 0, .55, .42, .46, 0x3c8a5c), EL(.42, .22, .05, .36, .3, .34, 0x459866, { k: .1 }), EL(-.42, .23, .03, .38, .32, .36, 0x3c8a5c, { k: .1 }), EL(.1, .58, -.03, .34, .26, .32, 0x4fa572, { k: .1 })], 18, (c, x, y, z) => { const k = .7 + .5 * smooth(0, .8, y) + (noise(x * 9, y * 9, z * 9) - .5) * .4; c.r *= k; c.g *= k; c.b *= k; }), sn = sculpt([EL(.06, .8, -.03, .32, .1, .28, 0xffffff), EL(-.36, .54, 0, .26, .08, .24, 0xffffff), EL(.44, .49, 0, .24, .07, .22, 0xffffff)], 18);
  const at = [[3.95, -6.6, 1.0], [-3.7, -6.9, .9], [7.2, -1.7, 1.0], [-7.1, -1.9, 1.05], [5.95, .75, .85], [-6.05, .6, .9]]; const O = at.map(([x, z, s], i) => ({ x, y: ground(x, z) - .05, z, s, ry: i * 1.3 })); plant(lf, matLeaf, O, true); const cap = plant(sn, M.snow, O.map(o => ({ ...o, flat: 1, th: 1 })), true);
  O.forEach((o, i) => { for (let j = 0; j < 8; j++) { const a = rnd(-.3, PI + .3), e = rnd(.1, 1.1); const x = cos(a) * cos(e) * .62 * o.s, z = sin(a) * cos(e) * .5 * o.s + .02, y = (.3 + sin(e) * .46) * o.s; B.push({ x: o.x + x, y: o.y + y, z: o.z + z, s: rnd(.85, 1.2) * o.s, rx: .7, ry: atan2(x, z) * .6, th: .22 + rnd(.7), c: pick([0xff5a74, 0xff7f98, 0xffe9ee]) }); } });
  const fl = new Kit(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fl.add(new T.SphereGeometry(1, 9, 5), 0xffffff, [cos(a) * .062, .02, sin(a) * .062], [.06, .03, .06], [-sin(a) * .4, 0, cos(a) * .4].map(v => v * .8)); } fl.add(new T.SphereGeometry(1, 9, 6), 0xffd84d, [0, .045, 0], [.034, .035, .034]); const bloom = plant(fl.build(), M.satin, B); grow(bloom, () => 0); let last = -1;
  return { grass, bloom, cap, B, bump: new Map(), set(k) { if (abs(k - last) < .004) return; last = k; grow(grass, o => outBack(smooth(o.th, o.th + .16, k * 1.15))); grow(bloom, o => outBack(smooth(o.th, o.th + .14, k * 1.12))); grow(cap, () => 1 - .8 * smooth(.35, 1, k)); rocks.caps.forEach(c => grow(c, o => 1 - (o.th > 1 ? .2 : .72) * smooth(.12 + o.th * .3, 1, k))); } };
})();
// 湯のしるし（湯気がゆらぐ丸い湯船）
const yuMark = (z = .02, col = 0xffffff) => { const k = new Kit(), b = new T.TorusGeometry(.62, .1, 8, 30, 4.1); b.scale(1, .78, .5); b.rotateZ(PI / 2 + (TAU - 4.1) / 2); k.add(b, col, [0, -.05, z]); for (let i = -1; i <= 1; i++) { const c = new T.CatmullRomCurve3([0, 1, 2, 3, 4].map(j => v3(i * .3 + sin(j * 1.7) * .07, -.22 + j * .2 + (i ? 0 : .1), z))); const t = new T.TubeGeometry(c, 16, .075, 7); t.scale(1, 1, 1); t.deleteAttribute('uv'); k.add(t, col); } return k; };
// 湯小屋
const clothMat = fancy(std({ roughness: .9, side: T.DoubleSide }), { tex: feltTex, scale: 1.6, bump: .2, rim: .1, fill: .08 });
const hut = (() => {
  const x = -6.3, z = -10.4, g = group(world, x, ground(x, z) - .1, z); g.rotation.y = .5; const k = new Kit(), wood = [0xb9805a, 0xab7450, 0xc58c64]; const W = 2.0, H = 1.9; k.add('box', 0x8c5f4a, [0, H / 2, -.95], [W * 2, H, 1.9]); for (let i = 0; i < 14; i++) { const px = -W + .145 + i * (W * 2 - .29) / 13; if (abs(px) < .72) continue; k.add(rbox(.27, H, .08, .03, 2), wood[i % 3], [px, H / 2, .02]); } for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.add(rbox(.08, H, .27, .03, 2), wood[i % 3], [s * (W + .02), H / 2, -.13 - i * .28]);
  k.add('box', 0x4d3542, [0, .8, .0], [1.44, 1.6, .06]); for (const s of [-1, 1]) k.add(rbox(.16, 1.78, .2, .04), 0x7d4f3c, [s * .78, .89, .1]); k.add(rbox(1.95, .18, .24, .05), 0x7d4f3c, [0, 1.72, .12]); const tri = new T.Shape([new T.Vector2(-W - .1, 0), new T.Vector2(W + .1, 0), new T.Vector2(0, 1.42)]); k.add(shapeGeo(tri, 1.9, 0), 0xb9805a, [0, H, -.93]); k.add('disc', 0x7d4f3c, [0, H + .5, .04], [.3, .1, .3], [PI / 2, 0, 0]); k.mesh(M.wood, g);
  const sn = [], A = atan2(1.42, W + .1); for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const t = i / 4; sn.push(EL(s * lerp(.12, W + .42, t), H + 1.56 - t * 1.72, -.85, .62, .2 + .05 * (1 - t), 1.42, 0xffffff, { r: [0, 0, -s * A], k: .12 })); } for (let j = 0; j < 4; j++) sn.push(EL(s * (W + .5), H - .22, .25 - j * .72, .24, .15 + (j % 2) * .04, .36, 0xffffff, { k: .1 })); } sn.push(EL(0, H + 1.62, -.85, .36, .2, 1.46, 0xffffff, { k: .16 })); const roof = meshOf(sculpt(sn, 46, (c, a, y) => c.lerp(hex(0xc4d2f6), smooth(H + .5, H - .5, y) * .5)), M.snow, g); const eav = new Kit(); for (const s of [-1, 1]) { eav.add(rbox(2.95, .12, 2.7, .04), 0x7d4f3c, [s * 1.12, H + .68, -.85], 1, [0, 0, -s * A]); } eav.mesh(M.wood, g);
  const ic = new Kit(); seed = 9; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const t = rnd(.25, 1), l = rnd(.16, .4); ic.add('cone', 0xe6f4ff, [s * lerp(.3, W + .42, t), H + 1.32 - t * 1.72 - l / 2, .52], [.045, l, .045], [PI, 0, 0]); } ic.mesh(M.drop, g, false, false);
  // しょうじの窓（あかりがともる）
  const lit = new T.MeshStandardMaterial({ color: 0xffe2b0, roughness: .9, emissive: 0xffa647, emissiveIntensity: 1 }); const win = new Kit(); for (const s of [-1, 1]) { win.add('box', 0xffffff, [s * 1.38, 1.05, .08], [.62, .62, .02]); } win.add('disc', 0xffffff, [0, H + .5, .1], [.22, .02, .22], [PI / 2, 0, 0]); win.mesh(lit, g, false, false); const lat = new Kit(); for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) lat.add('box', 0x7d4f3c, [s * 1.38 - .3 + i * .2, 1.05, .1], [.03, .64, .03]).add('box', 0x7d4f3c, [s * 1.38, .75 + i * .2, .1], [.64, .03, .03]); } lat.mesh(M.wood, g, false);
  // のれん
  const cloth = [-1, 0, 1].map(i => { const q = group(g, i * .47, 1.6, .2); const P = new T.PlaneGeometry(.455, .92, 6, 8); P.translate(0, -.46, 0); P.deleteAttribute('uv'); const kk = new Kit().add(P, 0xf0566a); const m = kk.mesh(clothMat, q, false); m.userData.i = i; return q; });
  const mk = yuMark(0).mesh(M.matte, g, false, false); mk.position.set(0, 1.12, .235); mk.scale.setScalar(.4);
  const ch = new Kit().add(rbox(.5, .9, .5, .05), 0x9d8f9c, [1.05, H + 1.5, -1.3]).add(rbox(.6, .16, .6, .05), 0xffffff, [1.05, H + 2, -1.3]); ch.mesh(M.matte, g); return { g, cloth, lit, mk, sway: new Spring(0, 40, 3), roof, wig: new Spring(1, 200, 9), chim: g.localToWorld(v3(1.05, H + 2.1, -1.3)), door: v3(x, 0, z).add(v3(0, 0, .5).applyAxisAngle(v3(0, 1, 0), .5)) };
})();
// くまのほら穴
const cave = (() => { const x = 8.3, z = -11.3, g = group(world, x, ground(x, z) - .3, z); g.rotation.y = -.55; const r = sculpt([EL(0, .7, 0, 2.3, 1.75, 1.6, 0x8d879c), EL(-1.3, .4, .3, 1.2, 1.2, 1.1, 0x9b8f98, { k: .3 }), EL(1.4, .5, .1, 1.2, 1.4, 1.2, 0x7f8398, { k: .3 }), EL(0, .55, 1.45, .84, .95, 1.1, 0x3d3a66, { sub: 1, k: .12 })], 34, (c, a, y, b) => { const k = .8 + (fbm(a * 2, y * 2, b * 2) - .5) * .7; c.r *= k; c.g *= k; c.b *= k; if (hypot(a / .92, (y - .55) / 1.02) < 1 && b < 1.42 && b > -.2) c.lerp(hex(0x35325c), .85); }); meshOf(r, M.rock, g); const s = sculpt([EL(0, 2.3, -.1, 1.85, .42, 1.3, 0xffffff), EL(-1.5, 1.5, .3, .9, .3, .85, 0xffffff, { k: .3 }), EL(1.7, 1.75, .1, .9, .3, .95, 0xffffff, { k: .3 }), EL(0, 2.05, .95, .8, .24, .4, 0xffffff, { k: .2 })], 34); meshOf(s, M.snow, g); const ic = new Kit();  ic.mesh(M.drop, g, false, false); return { g, wig: new Spring(1, 200, 9) }; })();
// 雪だるま
const snowman = (() => { const x = 7.15, z = -4.2, g = group(world, x, ground(x, z), z); g.rotation.y = -.5; meshOf(sculpt([EL(0, .5, 0, .62, .58, .6, 0xffffff), EL(0, 1.32, 0, .46, .44, .44, 0xffffff, { k: .05 })], 26, (c, a, y) => c.lerp(hex(0xc9d6f6), smooth(.5, 0, y) * .6)), M.snow, g); const k = new Kit().add('ball', 0x3a3550, [.15, 1.42, .4], .05).add('ball', 0x3a3550, [-.15, 1.42, .4], .05).add('cone', 0xff9a45, [0, 1.3, .55], [.065, .3, .065], [PI / 2, 0, 0]).add('ball', 0xff9fae, [.25, 1.26, .36], [.07, .045, .03], [0, .5, 0]).add('ball', 0xff9fae, [-.25, 1.26, .36], [.07, .045, .03], [0, -.5, 0]).add(smileGeo(.13, .014, 1.7), 0x3a3550, [0, 1.27, .435]).add(new T.TorusGeometry(.36, .085, 10, 28), 0x58b3f0, [0, .96, 0], [1, 1, 1], [PI / 2, 0, 0]).add(rbox(.17, .42, .08, .03), 0x58b3f0, [.2, .74, .52], 1, [-.2, .2, .12]).add('rod', 0x8a6248, [.75, .8, .1], [.03, .62, .03], [0, 0, -1.0]).add('rod', 0x8a6248, [-.75, .8, .1], [.03, .62, .03], [0, 0, 1.0]); k.mesh(M.satin, g); const tw = meshOf(towelGeo(1), M.felt, g, 0, 1.72, 0); tw.scale.setScalar(1.25); return { g, wig: new Spring(1, 210, 8) }; })();
// 縁側と、竹の湯口、ししおどし、石どうろう
const deck = (() => { const k = new Kit(); for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) k.add(rbox(3.96, .12, .27, .03, 2), [0x9c7466, 0x936a5c, 0xa67d6c][(i * 2 + j) % 3], [-6 + j * 4 + (i % 2 ? .7 : -.7), .28, 2.5 + i * .285]); k.mesh(M.wood, world); const un = new Kit().add('box', 0x4a343c, [0, .262, 4.7], [15.6, .08, 4.8]).mesh(M.matte, world); const L = []; seed = 21; for (const [x, z, sx, sz] of [[-6.2, 2.9, 1.5, .8], [6.2, 2.9, 1.2, .9], [-5.4, 2.6, .9, .35], [5.6, 2.55, .8, .3]]) L.push(EL(x, .34, z, sx, .13, sz, 0xffffff, { k: .2 })); meshOf(sculpt(L, 54), M.snow, world); return {}; })();
const bamboo = (len, r, n = 3) => loopGrid(n * 8 + 1, 16, (t, a) => { const q = (t * n) % 1, e = min(q, 1 - q) * len / n, k = r * (1 + .11 * exp(-e * e * 1800)); return [cos(a) * k, len * (.5 - t), sin(a) * k]; }, (x, y, z, t) => { const q = (t * n) % 1; return hex(0x9ccc6e).lerp(hex(0xd9e39a), exp(-min(q, 1 - q) * 22)); });
const spout = (() => { const g = group(world, -1.72, 0, -5.3); const k = new Kit().add(bamboo(1.5, .1, 3), null, [0, 1.02, .12], 1, [PI / 2 + .2, 0, 0]).add(bamboo(1.25, .075, 2), null, [-.28, .6, -.1]).add(bamboo(1.25, .075, 2), null, [.28, .6, -.1]).add(bamboo(.8, .05, 1), null, [0, .88, -.1], 1, [0, 0, PI / 2]); k.mesh(M.satin, g); const P = [], V = [], I = []; for (let j = 0; j <= 14; j++) for (let i = 0; i <= 10; i++) { const t = j / 14, a = i / 10 * TAU, r = .075 * (1 - .25 * t) + .05 * pow(t, 8); P.push(cos(a) * r, .93 - .96 * t * t, .86 + .24 * t + sin(a) * r); V.push(i / 10, t); } for (let j = 0; j < 14; j++) for (let i = 0; i < 10; i++) { const a = j * 11 + i; I.push(a, a + 11, a + 1, a + 1, a + 11, a + 12); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(P, 3)); q.setAttribute('v', new T.Float32BufferAttribute(V, 2)); q.setIndex(I); const m = new T.Mesh(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, tx: { value: snowTex }, c: U.skyC, l: U.light }, vertexShader: 'attribute vec2 v;varying vec2 q;void main(){q=v;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform float time,l;uniform sampler2D tx;uniform vec3 c;void main(){float n=texture2D(tx,vec2(q.x*.7,q.y*.35-time*.9)).b;vec3 k=mix(vec3(.45,.82,.86),vec3(1.),smoothstep(.42,.62,n)*.8+q.y*q.y*.4);gl_FragColor=vec4(mix(k,c,.12)*l,.62+.3*n);\n#include <colorspace_fragment>\n}' })); m.renderOrder = 3; g.add(m); return { g, x: -1.72, z: -4.2 }; })();
const shishi = (() => { const g = group(world, -3.75, .34, 2.75); g.rotation.y = .5; new Kit().add(bamboo(.95, .06, 2), null, [0, .47, -.13]).add(bamboo(.95, .06, 2), null, [0, .47, .13]).add('cyl', 0x8a6248, [0, .62, 0], [.03, .34, .03], [PI / 2, 0, 0]).add(sculpt([EL(-.62, .04, 0, .24, .14, .2, 0x8d879c), EL(-.7, .1, .03, .12, .08, .12, 0xa59db0, { k: .08 })], 16), null).add(sculpt([EL(.5, .03, 0, .28, .13, .25, 0x9b8f98), EL(.56, .1, -.04, .14, .07, .13, 0xaaa2b2, { k: .08 })], 16), null).mesh(M.satin, g); const p = group(g, 0, .62, 0), t = new Kit().add(bamboo(1.25, .1, 3), null, [-.06, 0, 0], 1, [0, 0, PI / 2]).build(); meshOf(t, M.satin, p); return { g, p, a: .42, v: 0, t: 6, tip: 0 }; })();
const toro = (() => { const x = 4.65, z = -5.75, g = group(world, x, ground(x, z) - .05, z); g.scale.setScalar(1.15); const s = 0xa7a3b5; new Kit().add('cyl', s, [0, .08, 0], [.34, .18, .34]).add('cyl', 0x9a96aa, [0, .5, 0], [.13, .75, .13]).add('cyl', s, [0, .92, 0], [.31, .12, .31]).add(rbox(.1, .36, .1, .02), s, [.17, 1.15, .17]).add(rbox(.1, .36, .1, .02), s, [-.17, 1.15, .17]).add(rbox(.1, .36, .1, .02), s, [.17, 1.15, -.17]).add(rbox(.1, .36, .1, .02), s, [-.17, 1.15, -.17]).add('cone', s, [0, 1.47, 0], [.52, .3, .52]).mesh(M.rock, g); meshOf(sculpt([EL(0, 1.58, 0, .48, .15, .48, 0xffffff), EL(0, 1.7, 0, .25, .13, .25, 0xffffff, { k: .1 })], 16), M.snow, g); const l = meshOf(PRIM.box, hut.lit, g, 0, 1.15, 0, false, false); l.scale.set(.3, .32, .3); return { g, wig: new Spring(1, 210, 9) }; })();
// ちょうちん：仲間がふえるたびに、ひとつずつ灯る
const lamps = (() => {
  const N = 8, A = v3(-7.0, 0, -6.0), B = v3(7.0, 0, -6.0), k = new Kit(); for (const p of [A, B]) { const y = ground(p.x, p.z); k.add('cyl', 0x8a5c48, [p.x, y + 2.65, p.z], [.085, 5.3, .085]).add('ball', 0xffffff, [p.x, y + 5.32, p.z], [.17, .1, .17]); p.y = y + 5.08; } const at = t => v3(lerp(A.x, B.x, t), lerp(A.y, B.y, t) - sin(t * PI) * .5, A.z); const rope = new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => at(i / 12))), 50, .018, 5); rope.deleteAttribute('uv'); k.add(rope, 0x6d4a44); k.mesh(M.satin, world, true);
  const body = new Kit().add(loopGrid(25, 26, (t, a) => { const y = 1 - t * 2, r = .25 * pow(1 - pow(abs(y) * .93, 3.2), .5) * (1 + .028 * cos(t * 24 * TAU / 2)); return [cos(a) * r, y * .29, sin(a) * r]; }, () => hex(0xffffff)), null).add('cyl', 0x33232c, [0, .29, 0], [.12, .06, .12]).add('cyl', 0x33232c, [0, -.29, 0], [.12, .06, .12]).add('rod', 0x33232c, [0, .4, 0], [.012, .2, .012]).build();
  const lit = new Float32Array(N), la = new T.InstancedBufferAttribute(lit, 1); body.setAttribute('lit', la); const m = std({ roughness: .75 }); m.onBeforeCompile = s => { s.uniforms.uLamp = U.lamp; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lit;varying float vL,vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=lit*step(.5,color.r);vP=position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vL,vP;uniform float uLamp;').replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(1.25,.72,.36)*vL*(.35+.95*uLamp)*(1.05-abs(vP+.04)*1.9);\n#include <opaque_fragment>'); };
  const im = new T.InstancedMesh(body, m, N); im.castShadow = true; im.frustumCulled = false; world.add(im); const P = Array.from({ length: N }, (_, i) => ({ p: at((i + .75) / (N + .5)), on: 0, k: 0, sw: new Spring(0, 26, 1.6), c: hex(i % 2 ? 0xfff0d8 : 0xff8f7c) })); P.forEach((q, i) => im.setColorAt(i, q.c));
  const hg = new T.BufferGeometry().setFromPoints(P.map(q => q.p.clone().add(v3(0, -.5, .3)))), hc = new Float32Array(N * 3); hg.setAttribute('color', new T.BufferAttribute(hc, 3)); const halo = new T.Points(hg, new T.PointsMaterial({ size: 3.4, map: glowTex(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, vertexColors: true, toneMapped: false })); halo.renderOrder = 5; world.add(halo);
  return { P, light(n) { for (let i = 0; i < N; i++) { const o = [3, 4, 2, 5, 1, 6, 0, 7].indexOf(i); if (o < n && !P[i].on) { P[i].on = 1; P[i].sw.v += 1.5; return P[i].p; } } }, step(dt) { const t = U.time.value; let s = 0; P.forEach((q, i) => { q.k = damp(q.k, q.on, 2.2, dt); s += q.k; lit[i] = q.k * (1 + .05 * sin(t * 5 + i * 2)); const a = q.sw.step(dt) + sin(t * .9 + i) * .035; _iq.setFromEuler(_ie.set(0, 0, a)); _im.compose(_v.set(q.p.x + sin(a) * .5, q.p.y - .5 * cos(a), q.p.z), _iq, _w.set(1, 1, 1)); im.setMatrixAt(i, _im); const e = q.k * U.lamp.value * .5; hc[i * 3] = e; hc[i * 3 + 1] = e * .56; hc[i * 3 + 2] = e * .24; }); la.needsUpdate = im.instanceMatrix.needsUpdate = hg.attributes.color.needsUpdate = true; lampL.intensity = (6 + 2.2 * s) * U.lamp.value; } };
})();
function glowTex() { if (glowTex.t) return glowTex.t; const n = 64, a = new Uint8Array(n * n * 4); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const r = clamp(1 - hypot(i - 31.5, j - 31.5) / 32), q = (j * n + i) * 4, k = 255 * (pow(r, 3) * .75 + pow(r, 12) * .25); a[q] = a[q + 1] = a[q + 2] = 255; a[q + 3] = k; } const t = new T.DataTexture(a, n, n); t.magFilter = T.LinearFilter; t.needsUpdate = true; return glowTex.t = t; }
const snowball = sculpt([EL(0, 0, 0, 1, 1, 1, 0xffffff), ...Array.from({ length: 9 }, (_, i) => { const y = 1 - (i + .5) / 4.5, r = sqrt(1 - y * y), a = i * 2.4; return EL(cos(a) * r * .8, y * .8, sin(a) * r * .8, .3, .3, .3, 0xe2eaff, { k: .12 }); })], 20);
function worldStep(dt) {
  const t = U.time.value; U.melt.value = damp(U.melt.value, clamp(steam.level * 1.02), .5, dt); spring.set(U.melt.value); lamps.step(dt); hut.lit.emissiveIntensity = .25 + .85 * U.lamp.value + .04 * sin(t * 4);
  const s = hut.sway.step(dt); hut.cloth.forEach((q, i) => { q.rotation.x = -s * .9 + sin(t * 1.4 + i) * .05 - .02; q.rotation.z = s * .12 * (i - 1); }); hut.mk.rotation.x = -s * .9; hut.mk.position.z = .235 + max(0, s) * .4;
  for (const o of trees) { const w = o.wig.step(dt), a = o.sw.step(dt) + sin(t * .7 + o.x) * .008; o.g.scale.set(o.s / sqrt(w), o.s * 1.14 * w, o.s / sqrt(w)); o.g.rotation.z = a; o.snow = min(1, o.snow + dt * .035); const q = .25 + .75 * smooth(0, 1, o.snow); o.w.scale.set(lerp(.9, 1, q), 1, lerp(.9, 1, q)); o.w.position.y = -(1 - q) * .13; }
  for (const o of [snowman, toro, hut, cave]) { const w = o.wig.step(dt); o.g.scale.set(1, w, 1).multiplyScalar(o === toro ? 1.15 : 1); if (o === snowman) { o.g.scale.x = o.g.scale.z = 1 / sqrt(w); } }
  const o = shishi; o.t -= dt; if (o.t < 0 && !o.tip) { o.tip = 1; o.v = 0; } if (o.tip) { o.v += (o.tip === 1 ? -7 : 11) * dt; o.a += o.v * dt; if (o.tip === 1 && o.a < -.5) { o.tip = 2; o.v = 0; for (let i = 0; i < 8; i++) fx.drop(-4.2, .75, 2.75, .04, .5, .3); } if (o.tip === 2 && o.a > .42) { o.a = .42; if (o.v > 1) { snd.kon(); o.v *= -.28; } else { o.tip = 0; o.t = 15 + rnd(8); } } } o.p.rotation.z = o.a;
  if (rnd() < dt * (1.2 + 2.6 * steam.level)) steam.puff(hut.chim.x, hut.chim.y, hut.chim.z, .22, 1.0, { vy: .6, vx: .12, d: .2, a: .34, L: 3.4, w: 0 }); if (rnd() < dt * 26) WAT.splat(spout.x + rnd(-.08, .08), spout.z + rnd(-.05, .1), .16, rnd(-.03, .02), .22); if (rnd() < dt * 3) steam.puff(spout.x, .15, spout.z + .1, .15, .5, { a: .3, g: .5 });
}
// 7. 湯気：光のあたるやわらかい粒を重ねる
const steam = (() => {
  // ちぎれ雲のような4種の絵（向きと濃さを焼く）
  const n = 128, S = n * 2, a = new Uint8Array(S * S * 4); for (let q = 0; q < 4; q++) { const D = new Float32Array(n * n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / n * 2 - 1, y = j / n * 2 - 1, r = hypot(x, y); const w = fbm(x * 2.1 + q * 9, y * 2.1, q * 3.7, 4), v = fbm(x * 4.6 + q * 5, y * 4.6, q * 7.1 + 3, 3); D[j * n + i] = pow(clamp(1 - r * (1.0 + (w - .5) * 1.1)), 1.15) * smooth(.22, .72, w * .65 + v * .35 + (1 - r) * .22); }
    const at = (i, j) => D[clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)]; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const o = ((j + (q >> 1) * n) * S + i + (q & 1) * n) * 4; a[o] = clamp(128 - (at(i + 3, j) - at(i - 3, j)) * 420, 0, 255); a[o + 1] = clamp(128 - (at(i, j + 3) - at(i, j - 3)) * 420, 0, 255); a[o + 2] = clamp(at(i, j) * 330, 0, 255); a[o + 3] = 255; } }
  const tex = new T.DataTexture(a, S, S); tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearFilter; tex.needsUpdate = true;
  const N = 200, g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const pos = new Float32Array(N * 3), dat = new Float32Array(N * 4), wrm = new Float32Array(N); const A = [['ip', pos, 3], ['id', dat, 4], ['iw', wrm, 1]].map(([k, b, c]) => { const q = new T.InstancedBufferAttribute(b, c); q.setUsage(T.DynamicDrawUsage); g.setAttribute(k, q); return q; });
  const u = { tx: { value: tex }, c1: { value: sk.st1 }, c0: { value: sk.st0 }, L: U.sunD, sunC: U.sunC, lamp: U.lamp, gold: { value: 0 } };
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec3 ip;attribute vec4 id;attribute float iw;uniform vec3 L;varying vec2 vU,vR;varying float vA,vY,vW;varying vec3 vL;void main(){float c=cos(id.y),s=sin(id.y);vec2 q=mat2(c,s,-s,c)*position.xy;vec4 mv=viewMatrix*vec4(ip,1.);mv.xy+=q*id.x;vec3 wp=ip+q.y*id.x*vec3(0.,1.,0.);vY=wp.y;float t=floor(id.w+.5);vU=(position.xy*.488+.5+vec2(mod(t,2.),floor(t/2.)))*.5;vR=vec2(c,s);vA=id.z*smoothstep(2.,6.5,-mv.z);vW=iw;vL=mat3(viewMatrix)*L;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D tx;uniform vec3 c1,c0,sunC;uniform float lamp,gold;varying vec2 vU,vR;varying float vA,vY,vW;varying vec3 vL;void main(){vec3 t=texture2D(tx,vU).rgb;float a=t.b*vA*smoothstep(-.02,.42,vY);if(a<.003)discard;vec2 n=(t.rg-.502)*2.;n=vec2(n.x*vR.x-n.y*vR.y,n.x*vR.y+n.y*vR.x);float l=clamp(.56+dot(n,normalize(vL.xy+vec2(0.,.35)))*.62,0.,1.);vec3 c=mix(c0,c1,l);c+=vec3(1.,.55,.26)*lamp*vW*.26*(1.-smoothstep(.4,3.6,vY));c+=vec3(1.,.66,.36)*gold*.13*l;gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
    gl_FragColor.rgb*=a;}` });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; scene.add(mesh); const P = Array.from({ length: N }, () => ({ l: 0 })), idx = Array.from({ length: N }, (_, i) => i); let pi = 0, acc = 0;
  const api = { mesh, u, tex, level: 0, target: 0, wind: 0, flood: 0,
    clear: [], // 立っている子の手前だけ、湯気がうすくなる
    puff(x, y, z, s0, s1, o = {}) { let i = 0; for (; i < N; i++) { pi = (pi + 1) % N; if (P[pi].l <= 0) break; } if (i === N) return; Object.assign(P[pi], { x, y, z, s0, s1, vx: 0, vy: .4, vz: 0, d: 1.1, a: .4, L: 1.6, g: .25, w: 1, hf: 0, cl: 1, r: rnd(TAU), wr: rnd(-.25, .25), k: floor(rnd(4)) }, o); if (o.g) P[pi].L = o.g * 2.4; P[pi].l = P[pi].L; },
    // 湯船から立ちのぼる
    rise(n) { const lv = api.level; for (let i = 0; i < n; i++) { const a = rnd(TAU), r = sqrt(rnd()) * .92, back = rnd() < .78; let x = POOL.x + cos(a) * r * POOL.a, z = POOL.z + sin(a) * r * POOL.b; if (back) z = lerp(-3.9, -6.0, rnd()); const f = back ? 1.12 : .3; api.puff(x, .12, z, rnd(.5, .85), rnd(1.5, 2.5) * (.7 + .5 * lv), { hf: 1, vy: rnd(.42, .74) * (.7 + .65 * lv), vx: rnd(-.1, .1), vz: rnd(-.14, .02), d: .1, a: (.17 + .27 * lv) * f, L: rnd(4.6, 6.8) }); } },
    burst(x, z, n, s = 1, sp = 1.6) { for (let i = 0; i < n; i++) { const a = rnd(TAU), r = rnd(.2, 1); api.puff(x + cos(a) * r * .4, rnd(.1, .4), z + sin(a) * r * .3, .35 * s, rnd(1.1, 1.9) * s, { vx: cos(a) * sp * r, vz: sin(a) * sp * r * .6, vy: rnd(.5, 1.3) * sp * .7, d: 1.5, a: rnd(.3, .5), L: rnd(1.4, 2.6) }); } },
    step(dt) {
      api.level = damp(api.level, api.target, .9, dt); const lv = api.level; acc += dt * (1.6 + 19 * lv); const n = floor(acc); acc -= n; if (n) api.rise(n); const t = U.time.value;
      for (const p of P) if (p.l > 0) { p.l -= dt; const k = exp(-p.d * dt); p.vx = p.vx * k + sin(t * .4 + p.y * .7) * .06 * dt; p.vy *= k; p.vz *= k; p.x += (p.vx + sin(p.y * .9 + t * .5 + p.r) * .07 * smooth(.4, 2, p.y)) * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.r += p.wr * dt; }
      idx.sort((i, j) => (P[j].l > 0) - (P[i].l > 0) || P[i].z - P[j].z); let c = 0; for (const i of idx) { const p = P[i]; if (p.l <= 0) break; let w = 1; for (const o of api.clear) if (p.z > o.z - .5) { const dx = p.x - (o.x + (cam.position.x - o.x) * clamp((p.z - o.z) / max(1, cam.position.z - o.z))), k = abs(dx) / (o.r + lerp(p.s0, p.s1, .5) * .55); if (k < 1) w = min(w, lerp(o.k, 1, smooth(.45, 1, k))); } p.cl = damp(p.cl, w, 3.5, dt); const q = 1 - p.l / p.L, s = lerp(p.s0, p.s1, 1 - pow(1 - q, 1.8)); pos[c * 3] = p.x; pos[c * 3 + 1] = p.y; pos[c * 3 + 2] = p.z; dat[c * 4] = s; dat[c * 4 + 1] = p.r; dat[c * 4 + 2] = p.a * p.cl * (p.hf ? lerp(.26, 1, smooth(.5, 2.5, p.y)) : 1) * smooth(0, .16, q) * smooth(1, .45, q); dat[c * 4 + 3] = p.k; wrm[c] = p.w; c++; }
      g.instanceCount = c; mesh.visible = c > 0; A.forEach(b => b.needsUpdate = true); api.count = c;
    } }; return api;
})();
// まっ白な湯気のベール（山場で世界をつつみ、中から晴れていく）
const veilU = { k: { value: 0 }, tx: { value: mistTex }, time: U.time, c1: { value: sk.st1 }, c0: { value: sk.st0 }, as: { value: 1.4 } };
const fogVeil = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: veilU, vertexShader: 'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform float k,time,as;uniform sampler2D tx;uniform vec3 c1,c0;void main(){vec2 p=vec2(u.x*as,u.y);float n=texture2D(tx,p*.13+vec2(time*.02,-time*.045)).b*.55+texture2D(tx,p*.31+vec2(-time*.03,-time*.08)).b*.3+texture2D(tx,p*.7-vec2(0.,time*.13)).b*.15;float r=length(vec2(p.x*.62,p.y*.85-.05));float a=smoothstep(0.,.5,k*1.9-.55+r*.55*(1.-k)+(n-.5)*1.5*(1.-k*.7)-.12);a=clamp(a,0.,1.)*smoothstep(0.,.06,k);vec3 c=mix(c0,c1,smoothstep(.3,.62,n+k*.12));gl_FragColor=vec4(c,a);
  #include <colorspace_fragment>
  }` })); fogVeil.frustumCulled = false; fogVeil.renderOrder = 30; fogVeil.visible = false; scene.add(fogVeil);

// 湯気の中の虹
const bow = (() => {
  const P = [], V = [], I = [], n = 96; for (let i = 0; i <= n; i++) for (const r of [0, 1]) { const a = PI * i / n; P.push(cos(PI - a), sin(PI - a), 0); V.push(i / n, r); } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const mk = (r0, r1, flip, amp) => { const g = new T.BufferGeometry(), p = P.slice(); for (let i = 0; i < V.length / 2; i++) { const r = V[i * 2 + 1] ? r1 : r0; p[i * 3] *= r * 1.12; p[i * 3 + 1] *= r; } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('v', new T.Float32BufferAttribute(V, 2)); g.setIndex(I); const u = { k: { value: 0 }, a: { value: 0 }, time: U.time, tx: { value: mistTex }, hit: { value: new T.Vector2(-9, 0) }, fl: { value: flip }, moon: { value: 0 } };
    const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: u, vertexShader: 'attribute vec2 v;varying vec2 q;void main(){q=v;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform float k,a,time,fl,moon;uniform vec2 hit;uniform sampler2D tx;
      vec3 sp(float t){vec3 c=mix(vec3(.62,.32,.96),vec3(.25,.45,1.),smoothstep(.02,.2,t));c=mix(c,vec3(.2,.80,.92),smoothstep(.18,.36,t));c=mix(c,vec3(.36,.88,.42),smoothstep(.34,.5,t));c=mix(c,vec3(1.,.90,.28),smoothstep(.48,.64,t));c=mix(c,vec3(1.,.58,.2),smoothstep(.62,.78,t));return mix(c,vec3(1.,.28,.36),smoothstep(.76,.94,t));}
      void main(){float t=mix(q.y,1.-q.y,fl);float e=smoothstep(0.,.16,q.y)*smoothstep(1.,.86,q.y);float n=texture2D(tx,vec2(q.x*1.6+time*.008,q.y*.25-time*.02)).b;float rv=smoothstep(0.,.08,k*1.1-q.x);vec3 c=sp(t);c=mix(c,vec3(.86,.95,1.),moon*.32);float h=exp(-pow((q.x-hit.x)*14.,2.))*hit.y;c+=h*.5;float ends=smoothstep(.02,.17,q.x)*smoothstep(.98,.83,q.x);float al=e*rv*a*(.8+.6*(n-.35))*mix(.12,1.,ends);al=clamp(al+h*.4*e*rv,0.,.95);float lead=smoothstep(.06,.0,abs(k*1.1-q.x-.03))*step(k,.97);c=mix(c,vec3(1.),lead*.6);gl_FragColor=vec4(c,al);
      #include <colorspace_fragment>
      }` })); m.renderOrder = 4; m.visible = false; scene.add(m); m.position.set(0, -.9, -8.2); return { m, u, amp }; };
  const A = mk(6.15, 7.75, 0, .86), B = mk(8.75, 9.75, 1, .4); let on = 0, moon = 0;
  return { A, B, get on() { return on; }, show(m = 0) { on = 1; moon = m; A.u.k.value = B.u.k.value = 0; A.m.visible = true; B.m.visible = false; tween(3, k => A.u.k.value = inOut(k)); later(3.2, () => { if (on) { B.m.visible = true; tween(3, k => B.u.k.value = inOut(k)); } }); }, hide() { on = 0; },
    touch(q) { A.u.hit.value.set(q, 1.3); }, step(dt) { for (const o of [A, B]) { if (!o.m.visible) continue; o.u.a.value = damp(o.u.a.value, on * o.amp, on ? 1.6 : .35, dt); o.u.moon.value = moon; o.u.hit.value.y = damp(o.u.hit.value.y, 0, 3, dt); if (!on && o.u.a.value < .01) o.m.visible = false; } } };
})();

// 雪：ふだんは静かに、山場では光る粒になって降る
const flakes = (() => {
  const N = 950, p = new Float32Array(N * 3), s = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p.set([random() * 24, random() * 12, random() * 22], i * 3); s.set([random(), random(), random()], i * 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 3)); const u = { time: { value: 0 }, H: { value: 800 }, tw: { value: 0 }, dens: { value: .5 }, lit: { value: new T.Color(1, 1, 1) } };
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: u, vertexShader: `attribute vec3 s;uniform float time,H,tw,dens;varying float a,k,h;void main(){vec3 p=position;float v=mix(.55,1.05,s.x)*mix(1.,.62,tw);p.y=mod(p.y-time*v,12.);p.x=mod(p.x+sin(time*.5+s.y*20.)*.7+time*.12,24.)-12.;p.z=mod(p.z+cos(time*.4+s.z*20.)*.5,22.)-15.;vec4 m=viewMatrix*vec4(p.x,p.y-.2,p.z,1.);gl_Position=projectionMatrix*m;float b=mix(.055,.105,s.y*s.y);k=step(.42,s.z)*tw;float w=.5+.5*sin(time*(3.+s.x*4.)+s.z*60.);w=pow(w,3.);gl_PointSize=b*(1.+k*(1.7+4.4*w)*mix(1.,1.7,step(.8,s.x)))*H/-m.z;a=step(s.z*.999,dens+tw*.5)*smoothstep(0.,.8,p.y)*smoothstep(12.,10.6,p.y)*smoothstep(.8,3.,-m.z)*mix(.85,.3+1.*w,k);h=s.x;}`,
    fragmentShader: `varying float a,k,h;uniform vec3 lit;void main(){if(a<.01)discard;vec2 q=gl_PointCoord*2.-1.;float r=length(q);float d=smoothstep(1.,.15,r);float st=max(0.,1.-abs(q.x)*abs(q.y)*42.-r*.95);st=st*st*1.15+smoothstep(.26,.0,r)+.34*pow(max(0.,1.-r),2.4);float z=mix(d*.9,st,k);vec3 c=mix(lit,.72+.42*cos(6.283*(h+vec3(0.,.33,.67))),k*.66);c=mix(c,vec3(1.),k*smoothstep(.34,.04,r));gl_FragColor=vec4(c*mix(1.,1.25,k),z*a);
    #include <colorspace_fragment>
    }` });
  const pts = new T.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 7; scene.add(pts); return { u, tw: 0, dens: .5, step(dt) { u.time.value += dt; u.tw.value = damp(u.tw.value, this.tw, 1.2, dt); u.dens.value = damp(u.dens.value, this.dens, .8, dt); u.lit.value.copy(sk.st1); } };
})();
// 8. 音：すべてその場で合成する。湯の音と、やわらかい琴とオルゴール
const snd = (() => {
  let ctx = null, out, wet, musG, on = false; const mtof = m => 440 * pow(2, (m - 69) / 12);
  const SCALE = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 89, 91, 93];
  function build(c) {
    ctx = c; const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -20; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .2;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7200; lp.Q.value = .4; const g = ctx.createGain(); g.gain.value = .62; const lim = ctx.createWaveShaper(), cv0 = new Float32Array(1025); for (let i = 0; i <= 1024; i++) cv0[i] = Math.tanh((i / 512 - 1) * 1.9) * .5; lim.curve = cv0; comp.connect(lp); lp.connect(g); g.connect(lim); lim.connect(ctx.destination); // どれだけ連打しても -6dB を超えない
    out = ctx.createGain(); out.connect(comp); musG = ctx.createGain(); musG.gain.value = .5; musG.connect(out);
    const n = floor(ctx.sampleRate * 1.5), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let l = 0; for (let i = 0; i < n; i++) { l += ((random() * 2 - 1) - l) * .35; d[i] = l * pow(1 - i / n, 3.2) * min(1, i / 300); } }
    const cv = ctx.createConvolver(); cv.buffer = ir; wet = ctx.createGain(); wet.gain.value = .55; wet.connect(cv); cv.connect(out);
    const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; build.noise = nb; on = true; ambient();
  }
  function tone(f, t, v, dur, { type = 'sine', to, a = .004, dest = out, send = .25, curve } = {}) {
    if (!on) return; t = max(t, ctx.currentTime); const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + (curve || dur * .7));
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(dest); if (send) { const s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(wet); } o.start(t); o.stop(t + dur + .03); return o;
  }
  function hush(t, v, dur, f0, f1, q = .8, type = 'bandpass', send = .1) { if (!on) return; t = max(t, ctx.currentTime); const s = ctx.createBufferSource(); s.buffer = build.noise; s.loop = true; const b = ctx.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b); b.connect(g); g.connect(out); if (send) { const w = ctx.createGain(); w.gain.value = send; g.connect(w); w.connect(wet); } s.start(t, random()); s.stop(t + dur + .02); }
  const hi = f => clamp(1.15 - f / 2600, .35, 1); // 高い音ほど小さく
  const marimba = (m, t, v, dest) => { const f = mtof(m); v *= hi(f); tone(f, t, v, .5, { a: .003, dest }); tone(f * 3.95, t, v * .16, .09, { a: .002, dest, send: 0 }); };
  const music = (m, t, v, dest) => { const f = mtof(m); v *= hi(f); tone(f, t, v, 1.1, { a: .004, dest, send: .5 }); tone(f * 2, t, v * .22, .6, { dest, send: .4 }); tone(f * 3.01, t, v * .06, .25, { dest, send: 0 }); };
  const pad = (m, t, v, dur, dest) => { const f = mtof(m); if (!on) return; const g = ctx.createGain(), o = ctx.createOscillator(), l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 900; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * .3); g.gain.linearRampToValueAtTime(.0001, t + dur * 1.05); o.connect(l); l.connect(g); g.connect(dest); o.start(t); o.stop(t + dur * 1.1); };
  const koto = (m, t, v, dest) => { const f = mtof(m); v *= hi(f); tone(f * 1.006, t, v, 1.3, { to: f, curve: .05, a: .003, dest, send: .35 }); tone(f * 2, t, v * .34, .55, { a: .002, dest, send: .2 }); tone(f * 3, t, v * .12, .22, { a: .002, dest, send: 0 }); };
  const now = () => on ? ctx.currentTime : 0;
  const api = {
    get ctx() { return ctx; }, get on() { return on; }, build,
    wake() { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { build(new C()); } catch (e) { return; } } if (ctx.state !== 'running') ctx.resume().catch(() => {}); },
    sleep() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
    voice(p, kind = 'hi') { const t = now(); if (!on) return; const C = { hi: [[1, 1.35, .13], [1.3, 1.1, .14]], yay: [[.95, 1.5, .16], [1.5, 1.62, .3]], yum: [[1.05, .92, .16], [1.0, 1.28, .22]], tee: [[1.4, 1.2, .08], [1.5, 1.25, .08], [1.62, 1.3, .1]] }[kind]; let q = t; const base = 330 * p; for (const [a, b, d] of C) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(), vb = ctx.createOscillator(), vg = ctx.createGain(); o.type = 'triangle'; o2.type = 'sine'; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(700 + 260 * p, q); f.frequency.linearRampToValueAtTime(1150 + 260 * p, q + d); for (const x of [o, o2]) { x.frequency.setValueAtTime(base * a, q); x.frequency.exponentialRampToValueAtTime(base * b, q + d * .8); } vb.frequency.value = 11; vg.gain.value = base * .025; vb.connect(vg); vg.connect(o.frequency); g.gain.setValueAtTime(.0001, q); g.gain.linearRampToValueAtTime(.17, q + .025); g.gain.setValueAtTime(.15, q + d * .6); g.gain.exponentialRampToValueAtTime(.0001, q + d + .05); const h = ctx.createGain(); h.gain.value = .5; o.connect(f); o2.connect(h); h.connect(g); f.connect(g); g.connect(out); const s = ctx.createGain(); s.gain.value = .2; g.connect(s); s.connect(wet); for (const x of [o, o2, vb]) { x.start(q); x.stop(q + d + .08); } q += d + .012; } },
    // 湯と雪
    jump(p) { const t = now(); tone(240 * p, t, .09, .2, { to: 520 * p }); hush(t, .05, .16, 500, 900, 1, 'bandpass', .05); },
    splash(p) { const t = now(), v = min(1, .45 + p * .3), L = .3 + .16 * p; tone(170 / sqrt(p + .3), t, .26 * v, .3 + .08 * p, { to: 48, send: .2 }); hush(t, .2 * v, L, 1100, 260, .6, 'lowpass', .35); hush(t + .05, .1 * v, L * 1.5, 1500, 420, .9, 'bandpass', .4); for (let i = 0; i < 4 + p * 3; i++) this.poko(rnd(.6, 1.5), .16 + i * .06 + rnd(.05), .05); },
    poko(k = 1, d = 0, v = .09) { const t = now() + d, f = 330 * k; tone(f, t, v, .09, { to: f * 1.9, a: .003, send: .3 }); },
    bub() { const t = now(), f = rnd(620, 980); tone(f, t, .05, .07, { to: f * 1.5, a: .003, send: .35 }); },
    scrub() { const t = now(); hush(t, .035, .11, rnd(900, 1300), rnd(500, 700), 1.1, 'bandpass', .1); if (rnd() < .5) this.poko(rnd(1.2, 1.9), 0, .03); },
    pop() { const t = now(); hush(t, .08, .2, 500, 1200, .9, 'bandpass', .3); tone(260, t, .08, .14, { to: 560 }); },
    kapon() { const t = now(); for (const [f, v, d] of [[392, .17, .34], [587, .09, .22], [1046, .035, .09]]) tone(f, t, v, d, { to: f * .985, a: .002, send: 1.15 }); hush(t, .05, .05, 900, 500, 1, 'bandpass', .8); },
    kon() { const t = now(); for (const [f, v, d] of [[523, .15, .2], [830, .07, .12], [262, .1, .24]]) tone(f, t, v, d, { a: .002, send: .9 }); },
    pofu() { const t = now(); hush(t, .12, .14, 700, 260, .7, 'lowpass', .1); tone(180, t, .08, .12, { to: 120 }); music(79, t + .06, .05); },
    fusa(k = 1) { const t = now(); hush(t, .13 * k, .34, 900, 260, .6, 'lowpass', .15); hush(t + .08, .07 * k, .3, 700, 300, .7, 'lowpass', .1); },
    slide() { const t = now(); hush(t, .09, .8, 420, 1300, .8); tone(300, t, .05, .7, { to: 660, a: .1 }); },
    roll() { const t = now(); for (let i = 0; i < 5; i++) { hush(t + i * .21, .07, .12, 420, 240, .8, 'lowpass'); tone(200 + i * 34, t + i * .21, .07, .14, { to: 250 + i * 34 }); } },
    wade() { const t = now(); for (let i = 0; i < 5; i++) { hush(t + .3 + i * .3, .075, .28, 420, 800, .8, 'bandpass', .3); this.poko(.7 + i * .08, .4 + i * .3, .04); } },
    flap() { const t = now(); hush(t, .07, .13, 340, 620, .8, 'lowpass', .1); },
    pon(i) { const t = now(), f = [196, 220, 262][i]; tone(f * 1.25, t, .2, .22, { to: f, curve: .05, send: .3 }); hush(t, .05, .05, 500, 300, .8, 'lowpass'); },
    trumpet() { const t = now(); if (!on) return; for (const [m, d] of [[62, 0], [67, .2]]) { const f = mtof(m); tone(f * .8, t + d, .11, .42, { to: f, curve: .1, a: .05, send: .45 }); tone(f * 1.6, t + d, .045, .36, { to: f * 2, curve: .1, a: .05, send: .3 }); tone(f * 2.4, t + d, .02, .3, { to: f * 3, curve: .1, a: .05 }); } },
    thud(v) { const t = now(); tone(95, t, .24 * v, .32, { to: 42, send: .3 }); hush(t, .06 * v, .2, 240, 120, .7, 'lowpass', .3); },
    steam(v = 1) { const t = now(); hush(t, .1 * v, 1.9, 500, 1500, .5, 'bandpass', .5); },
    sigh(p) { if (!on) return; const t = now(), o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(), b = 300 * p; o.type = 'triangle'; f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(420, t + .9); o.frequency.setValueAtTime(b * 1.16, t); o.frequency.linearRampToValueAtTime(b * 1.25, t + .14); o.frequency.exponentialRampToValueAtTime(b * .78, t + .95); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.085, t + .14); g.gain.exponentialRampToValueAtTime(.0001, t + 1.02); o.connect(f); f.connect(g); g.connect(out); const s = ctx.createGain(); s.gain.value = .4; g.connect(s); s.connect(wet); o.start(t); o.stop(t + 1.06); hush(t + .1, .035, .8, 900, 380, .7, 'bandpass', .3); },
    shake() { const t = now(); for (let i = 0; i < 7; i++) hush(t + i * .1, .05, .08, 700, 420, .8, 'bandpass', .1); },
    clink() { const t = now(); music(88, t, .05); music(91, t + .06, .035); },
    gulp() { for (let i = 0; i < 3; i++) this.poko(.52 + i * .05, i * .24, .1); },
    step(v, p = 1) { const t = now(); hush(t, .055 * v, .09, 620, 360, .9, 'lowpass', 0); tone(140 + 30 * p, t, .05 * v, .06, { to: 90, send: 0 }); },
    lamp(i = 0) { const t = now(), b = [67, 69, 71, 74, 76, 79, 81, 83][i % 8]; music(b, t, .1); music(b + 7, t + .1, .06); },
    spot() { const t = now(); [67, 71, 74, 79].forEach((m, i) => music(m, t + i * .07, .07)); },
    harp(i) { const S = [67, 69, 71, 74, 76, 79, 81, 83, 86, 88]; music(S[clamp(round(i * 9), 0, 9)], now(), .1); },
    note(i) { const S = [55, 59, 62, 64, 67, 69, 71, 74, 76, 79, 81, 83, 86, 88, 43], m = S[i % 15]; const t = now(); koto(m, t, .12); music(m + 12 > 88 ? m : m + 12, t, .05); },
    tink() { const t = now(), m = pick([79, 81, 83, 86, 88]); music(m, t, .05); },
    dawn() { const t = now(); [[43, 0], [55, 0], [62, .25], [67, .5], [71, .75], [74, 1.0], [79, 1.3], [83, 1.6], [86, 1.9]].forEach(([m, d]) => { music(m, t + d, .12); }); for (const m of [43, 50, 59, 62, 67]) pad(m, t, .07, 5.5, out); [79, 83, 86, 91, 86, 83, 86, 91].forEach((m, i) => music(m, t + 2.3 + i * .11, .045)); },
    hello(p) { api.voice(p, 'hi'); },
    // 伴奏。入っている数が多いほど、音が重なっていく
    song: 'yu', bpm: 84, start: 0, next: 0, step16: 0, duck: 1, layer: 0,
    setSong(s) { this.song = s; this.bpm = s === 'niji' ? 104 : 84; this.step16 = 0; this.start = now() + .12; this.simStart = U.time.value; this.next = this.start; },
    tick() {
      if (!on || ctx.state !== 'running') return; if (!this.next) this.setSong(this.song); const d16 = 60 / this.bpm / 4; if (this.next < ctx.currentTime - .5) { const k = ceil((ctx.currentTime - this.next) / d16 / 16) * 16; this.next += k * d16; this.step16 += k; }
      musG.gain.setTargetAtTime(this.duck * .74, ctx.currentTime, .4);
      while (this.next < ctx.currentTime + .22) { SONGS[this.song](this.step16, this.next, d16); this.next += d16; this.step16++; }
    }
  };
  // 湯の流れる音と、遠い風
  function ambient() { const s = ctx.createBufferSource(); s.buffer = build.noise; s.loop = true; const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 760; b.Q.value = .7; const g = ctx.createGain(); g.gain.value = .013; const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.3; lg.gain.value = .005; lfo.connect(lg); lg.connect(g.gain); const lf2 = ctx.createOscillator(), l2 = ctx.createGain(); lf2.frequency.value = 1.7; l2.gain.value = 190; lf2.connect(l2); l2.connect(b.frequency); s.connect(b); b.connect(g); g.connect(out); const w = ctx.createBiquadFilter(); w.type = 'lowpass'; w.frequency.value = 260; const wg = ctx.createGain(); wg.gain.value = .016; s.connect(w); w.connect(wg); wg.connect(out); for (const x of [s, lfo, lf2]) x.start(); }
  const CH = { G: [43, 59, 62, 67], Em: [40, 59, 64, 67], C: [36, 60, 64, 67], D: [38, 57, 62, 66], Am: [45, 60, 64, 69], Bm: [47, 59, 62, 66] };
  const YU_CH = ['G', 'Em', 'C', 'D', 'G', 'Em', 'Am', 'G', 'C', 'Em', 'Am', 'D', 'Em', 'C', 'D', 'G'];
  const YU_ML = { 0: 74, 4: 76, 8: 79, 16: 76, 22: 74, 24: 71, 32: 69, 36: 71, 40: 74, 48: 69, 64: 74, 68: 76, 72: 79, 78: 81, 80: 83, 86: 81, 88: 79, 96: 76, 100: 74, 104: 71, 108: 69, 112: 67, 128: 79, 134: 81, 136: 83, 144: 81, 150: 79, 152: 76, 160: 74, 164: 76, 168: 79, 176: 76, 184: 74, 192: 71, 196: 74, 200: 76, 206: 79, 208: 81, 214: 79, 216: 76, 224: 74, 228: 71, 232: 69, 240: 67 };
  const SONGS = {
    yu(s, t, d) { const b = floor(s / 16) % 16, q = s % 16, c = CH[YU_CH[b]], L = api.layer, lp = floor(s / 256); if (q === 0) { pad(c[2], t, .03 + .02 * L, d * 16, musG); if (L > .15) pad(c[0] + 12, t, .05 + .07 * L, d * 16, musG); if (L > .5) pad(c[3], t, .03, d * 16, musG); }
      const ar = { 0: c[1], 4: c[2], 8: c[3], 12: c[2] }[q]; if (ar && L < .4) koto(ar, t, .05, musG); if (L >= .4) { const a2 = { 0: c[1], 2: c[2], 4: c[3], 6: c[2], 8: c[1] + 12, 10: c[3], 12: c[2], 14: c[3] }[q]; if (a2) koto(a2, t, q ? .042 : .07, musG); } if (L > .28 && q === 0) marimba(c[0] + 12, t, .13, musG); if (L > .28 && q === 10) marimba(c[0] + 19, t, .06, musG);
      const m = YU_ML[s % 256]; if (m && (s >= 16 || L > 0)) { if (lp % 2 === 0) koto(m, t, .12, musG); else music(m, t, .085, musG); if (L > .7 && s % 8 === 0) music(m + 12 > 91 ? m : m + 12, t, .025, musG); } if (L > .6 && (q === 4 || q === 12)) hushM(t, .01); },
    niji(s, t, d) { const b = floor(s / 16) % 16, q = s % 16, c = CH[YU_CH[b]]; if (q === 0) { pad(c[1], t, .05, d * 16, musG); pad(c[2], t, .045, d * 16, musG); pad(c[3], t, .04, d * 16, musG); } if (q % 8 === 0) { marimba(c[0] + 12, t, .17, musG); tone(105, t, .15, .16, { to: 52, dest: musG, send: 0 }); } if (q === 6 || q === 14) marimba(c[0] + 19, t, .08, musG); if (q % 8 === 4) hushM(t, .022); if (q % 4 === 2) hushM(t, .009);
      const a2 = [c[1], 0, c[2], c[3], 0, c[2], c[1] + 12, 0][s % 8]; if (a2) koto(a2, t, .05, musG); const m = YU_ML[s % 256]; if (m) { koto(m, t, .12, musG); music(m, t, .08, musG); if (floor(s / 256) % 2) music(m + 4 > 88 ? m - 8 : m - 5, t, .035, musG); } if (s % 64 === 56) [79, 83, 86, 91].forEach((n, i) => music(n, t + i * d * 1.5, .03, musG)); }
  };
  function hushM(t, v) { const s = ctx.createBufferSource(); s.buffer = build.noise; const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 3400; b.Q.value = .8; const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06); s.connect(b); b.connect(g); g.connect(musG); s.start(t, random() * .8); s.stop(t + .08); }
  return api;
})();
const beatPhase = () => { if (snd.on && snd.ctx.state === 'running' && snd.start) return max(0, (snd.ctx.currentTime - snd.start) * snd.bpm / 60); return (U.time.value - (snd.simStart || 0)) * snd.bpm / 60; };
// 9. しずく・雪けむり・きらきら
const noteGeo = () => { const k = new Kit().add('ball', null, [-.3, -.62, 0], [.36, .27, .2], [0, 0, .35]).add('cyl', null, [.02, .1, 0], [.065, 1.45, .065]).add(rbox(.5, .2, .13, .05), null, [.24, .72, 0], 1, [0, 0, -.35]); return k.build(); };
const fx = (() => {
  class Pool {
    constructor(geo, mat, n) { this.n = n; this.m = new T.InstancedMesh(geo, mat, n); this.m.frustumCulled = false; this.m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.p = Array.from({ length: n }, () => ({ l: 0 })); this.i = 0; for (let i = 0; i < n; i++) { this.m.setMatrixAt(i, _im.makeScale(0, 0, 0)); this.m.setColorAt(i, _c.set(0xffffff)); } scene.add(this.m); this.live = 0; }
    add(o) { const p = this.p[this.i], i = this.i; this.i = (this.i + 1) % this.n; Object.assign(p, { vx: 0, vy: 0, vz: 0, g: 0, d: .5, L: 1, s: .1, rx: rnd(TAU), ry: rnd(TAU), wx: 0, wy: 0, face: 0, grow: .12, floor: -99 }, o); p.l = p.L; this.m.setColorAt(i, _c.set(o.c)); this.m.instanceColor.needsUpdate = true; }
    step(dt) { let any = 0, live = 0; for (const p of this.p) if (p.l > 0) { live = 1; break; } if (!live && !this.m.visible) return; this.m.visible = !!live; for (let i = 0; i < this.n; i++) { const p = this.p[i]; if (p.l <= 0) { if (p.z0) { p.z0 = 0; this.m.setMatrixAt(i, _im.makeScale(0, 0, 0)); any = 1; } continue; } any = 1; p.z0 = 1; p.l -= dt; const k = exp(-p.d * dt); p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.wet && p.y < 0 && p.vy < 0 && poolD(p.x, p.z) < 1) { if (p.s > .045) WAT.splat(p.x, p.z, .1, -.035, .1); p.l = 0; } if (p.y < p.floor) { p.y = p.floor; p.vy *= -.35; } p.rx += p.wx * dt; p.ry += p.wy * dt; const u = 1 - p.l / p.L, s = p.s * min(1, u / p.grow) * (1 - pow(u, 4)); if (p.face) _iq.copy(cam.quaternion).multiply(_q.setFromAxisAngle(_w.set(0, 0, 1), p.rx)); else _iq.setFromEuler(_ie.set(p.rx, p.ry, 0)); this.m.setMatrixAt(i, _im.compose(_v.set(p.x, p.y, p.z), _iq, _w.set(s, s, s))); } if (any) this.m.instanceMatrix.needsUpdate = true; }
  }
  const col = o => new T.MeshStandardMaterial({ roughness: .5, emissive: 0xffffff, emissiveIntensity: 0, ...o });
  const snowP = new Pool(new T.IcosahedronGeometry(1, 1), fancy(col({ roughness: 1 }), { rim: .1, fill: .2 }), 170), dropM = col({ roughness: .05, transparent: true, opacity: .85 }), dropP = new Pool(new T.SphereGeometry(1, 9, 7), fancy(dropM, { rim: 1.1, fill: .35 }), 240), note = new Pool(noteGeo(), fancy(col({ roughness: .35 }), { rim: .3, fill: .4 }), 40);
  const star = new Pool(shapeGeo(starShape(1), .3, .12), fancy(col({}), { rim: .3, fill: .35 }), 160), heart = new Pool(shapeGeo(heartShape(.9), .3, .16, 2, 6), fancy(col({ roughness: .3 }), { rim: .3, fill: .3 }), 90);
  const puff = new Pool(new T.SphereGeometry(1, 10, 8), fancy(col({ roughness: 1 }), { rim: .1, fill: .25 }), 110), conf = new Pool(new T.BoxGeometry(1, .62, .1), fancy(col({ side: T.DoubleSide }), { rim: 0, fill: .3 }), 260);
  // 光の粒
  const N = 620, pos = new Float32Array(N * 3).fill(-999), cl = new Float32Array(N * 3), sz = new Float32Array(N), P = Array.from({ length: N }, () => ({ l: 0 })); const g = new T.BufferGeometry(); const A = [['position', pos, 3], ['color', cl, 3], ['size', sz, 1]].map(([n, a, k]) => { const b = new T.BufferAttribute(a, k); b.setUsage(T.DynamicDrawUsage); g.setAttribute(n, b); return b; });
  const pm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { map: { value: glowTex() }, H: { value: 800 } }, vertexShader: 'attribute float size;attribute vec3 color;varying vec3 c;uniform float H;void main(){c=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=size*H/-m.z;}', fragmentShader: 'uniform sampler2D map;varying vec3 c;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(c*a,a);\n#include <colorspace_fragment>\n}' });
  const pts = new T.Points(g, pm); pts.frustumCulled = false; scene.add(pts); let pi = 0;
  const glow = o => { const p = P[pi]; pi = (pi + 1) % N; Object.assign(p, { vx: 0, vy: 0, vz: 0, g: 0, d: 1, L: .8, s: .3, tw: 0 }, o); p.l = p.L; p.q = hex(o.c); };
  return {
    pm, glow,
    spark(x, y, z, c, s = 1) { glow({ x, y, z, c, s: .34 * s, vx: rnd(-.3, .3), vy: rnd(-.1, .5), vz: rnd(-.3, .3), L: rnd(.5, 1), tw: 1 }); },
    puff(x, y, z, c, s = .16) { puff.add({ x, y, z, c, s: s * rnd(.7, 1.2), vx: rnd(-.5, .5), vy: rnd(.3, .9), vz: rnd(-.2, .4), d: 2.5, L: rnd(.35, .65) }); },
    burst(x, y, z, n = 10, cols = PASTEL, sp = 2, s = .085) { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(.4), e = rnd(.2, 1.2); star.add({ x, y, z, c: pick(cols), s: s * rnd(.7, 1.3), vx: cos(a) * sp * e, vy: sp * rnd(.5, 1.4), vz: sin(a) * sp * e * .6 + .5, g: 4.2, d: 1.2, L: rnd(.7, 1.2), face: 1, wx: rnd(-4, 4) }); } for (let i = 0; i < n; i++) this.spark(x + rnd(-.3, .3), y + rnd(-.2, .4), z + .2, pick(cols), 1.1); },
    hearts(x, y, z, n = 6, s = .12) { for (let i = 0; i < n; i++) heart.add({ x: x + rnd(-.45, .45), y: y + rnd(-.1, .3), z: z + rnd(0, .3), c: pick([0xff5f8a, 0xff86a8, 0xffa3bb, 0xff7a6e]), s: s * rnd(.7, 1.2), vx: rnd(-.5, .5), vy: rnd(.8, 1.7), vz: .15, d: .9, L: rnd(1, 1.7), face: 1, rx: rnd(-.35, .35), wx: rnd(-.6, .6) }); },
    confetti(x, y, z, n, spread = 4) { for (let i = 0; i < n; i++) conf.add({ x: x + rnd(-spread, spread), y: y + rnd(0, 2.5), z: z + rnd(-spread, spread) * .7, c: pick(PASTEL), s: rnd(.07, .13), vx: rnd(-.6, .6), vy: rnd(-.4, .4), vz: rnd(-.4, .4), g: .75, d: .9, L: rnd(3, 5.4), wx: rnd(-5, 5), wy: rnd(-5, 5), grow: .04 }); },
    crumbs(x, y, z, cols, n = 10, s = .05, sp = 1.4) { for (let i = 0; i < n; i++) puff.add({ x, y, z, c: pick(cols), s: s * rnd(.6, 1.3), vx: rnd(-sp, sp), vy: rnd(.6, 2.2) * sp * .7, vz: rnd(-.4, 1) * sp, g: 6, d: .6, L: rnd(.4, .75), grow: .02 }); },
    snow(x, y, z, s = .1, sp = 1) { snowP.add({ x, y, z, c: 0xffffff, s, vx: rnd(-.7, .7) * sp, vy: rnd(.3, 1.3) * sp, vz: rnd(-.4, .6) * sp, g: 2.4, d: 1.6, L: rnd(.45, .95), grow: .06, wx: rnd(-3, 3) }); },
    drop(x, y, z, s = .05, up = 2, sp = 1) { dropP.add({ x, y, z, c: pick([0xbdf3ef, 0xd8fbff, 0xffffff]), s: s * rnd(.7, 1.3), vx: rnd(-1, 1) * sp, vy: up * rnd(.6, 1.2), vz: rnd(-1, 1) * sp, g: 8.5, d: .25, L: rnd(.6, 1.3), grow: .02, wet: 1 }); },
    crown(x, z, p) { const n = floor(12 + p * 14); for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(.3), r = .3 + .13 * p, v = rnd(.7, 1.25); dropP.add({ x: x + cos(a) * r, y: .08, z: z + sin(a) * r * .8, c: pick([0xbdf3ef, 0xd8fbff, 0xffffff]), s: rnd(.035, .085) * (1 + .16 * p), vx: cos(a) * v * (.8 + .5 * p), vy: v * (2.4 + 1.15 * p), vz: sin(a) * v * (.7 + .4 * p), g: 8.5, d: .2, L: rnd(.8, 1.5), grow: .02, wet: 1 }); } },
    bubble(x, z) { dropP.add({ x, y: .02, z, c: 0xffffff, s: rnd(.04, .1), vy: .05, L: rnd(.25, .5), grow: .3 }); },
    ring(x, z, s) { for (let i = 0; i < 5; i++) this.drop(x, .06, z, .035, 1.2, .5); },
    notes(x, y, z, n = 1, c) { for (let i = 0; i < n; i++) note.add({ x: x + rnd(-.3, .3), y, z: z + .2, c: c ?? pick([0xff7f98, 0xffb54a, 0x55c1f0, 0x9d82ee, 0x56cc8c]), s: rnd(.13, .19), vx: rnd(-.4, .4), vy: rnd(.7, 1.2), vz: .1, d: .7, L: rnd(1.1, 1.8), face: 1, rx: rnd(-.3, .3), wx: rnd(-.8, .8) }); },
    step(dt) { snowP.step(dt); dropP.step(dt); note.step(dt); star.step(dt); heart.step(dt); puff.step(dt); conf.step(dt); const t = U.time.value; for (let i = 0; i < N; i++) { const p = P[i]; if (p.l <= 0) { sz[i] = 0; continue; } p.l -= dt; const k = exp(-p.d * dt); p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; pos.set([p.x, p.y, p.z], i * 3); const u = max(0, p.l / p.L), f = u * (p.tw ? .72 + .28 * sin(t * 24 + i * 7) : 1); cl.set([p.q.r * f, p.q.g * f, p.q.b * f], i * 3); sz[i] = p.s * (.4 + .6 * u); } A.forEach(a => a.needsUpdate = true); }
  };
})();
// 10. 桶のピラミッド（温泉に入った数）・ゆず・ふきだし・お手本の手
const headIcon = {};
function iconOf(id) { if (headIcon[id]) return headIcon[id]; const s = SPEC[id], g = speciesGeo(id), pr = s.trunk ? [...g.prims, CP([0, -.1, .42], [0, -.34, .56], .1, .085, 0xc28a5c), CP([0, -.34, .56], [0, -.34, .72], .085, .07, 0xc28a5c)] : g.prims, k = new Kit().add(sculpt(pr, 22), null); if (s.ear) { const e = [0, 1].map(i => { if (g.earS) return g.earS[i]; return sculpt(s.ear.g, 12); }); [1, -1].forEach((m, i) => k.addM(e[i], null, new T.Matrix4().compose(v3(s.ear.p[0] * m, s.ear.p[1], s.ear.p[2]), new T.Quaternion().setFromEuler(new T.Euler(s.ear.r[0], s.ear.r[1] * m, s.ear.r[2] * m)), v3(m, 1, 1)))); } for (const a of g.eyeAt) k.addM(g.eye, null, new T.Matrix4().compose(a.p, a.q, v3(1.35, 1.35, 1))); if (g.face) k.add(g.face, null); if (g.beakUp) k.add(g.beakUp, null, g.beakAt.toArray()); if (g.smile && !s.w) k.addM(g.smile, null, new T.Matrix4().compose(g.mouthAt.p, g.mouthAt.q, v3(1.2, 1.2, 1))); return headIcon[id] = k.build(); }
const goldMat = fancy(new T.MeshStandardMaterial({ color: 0xffd45e, vertexColors: true, roughness: .28, metalness: .35 }), { rim: .5, fill: .25 });
const pyr = (() => {
  const X = 3.2, Y = .345, Z = 2.98, g = group(world, X, Y, Z), at = []; let i = 0; for (let r = 0; r < 5; r++) for (let c = 0; c < 5 - r; c++) at.push(v3((c - (4 - r) / 2) * .47, r * .281, 0)); const S = .5; // 下の段から順に積む
  const ghost = new Kit().add(new T.TorusGeometry(.225, .011, 6, 34), 0xffffff, [0, .0, 0], 1, [PI / 2, 0, 0]).add(new T.TorusGeometry(.205, .011, 6, 34), 0xffffff, [0, .22, 0], 1, [PI / 2, 0, 0]).build(); const gm = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .3, depthWrite: false }); const gh = new T.InstancedMesh(ghost, gm, 15); gh.renderOrder = 3; g.add(gh); const stand = new Kit().add(rbox(2.72, .07, .6, .03), 0x9c6a4e, [0, -.035, 0]).mesh(M.wood, g);
  const plate = new Kit().add('disc', 0xfff6e4, [0, 0, 0], [.135, .03, .135], [PI / 2, 0, 0]).add(new T.TorusGeometry(.135, .014, 6, 30), 0xd9824a, [0, 0, .012]).build(), B = [], by = {}; const gd = at.map(() => 1); const m = new T.Matrix4();
  const api = { g, at, B, by, world: k => at[k].clone().add(g.position).add(v3(0, .13, 0)), count: 0,
    // 入ったどうぶつの顔がついた桶が、湯船から飛んでくる
    add(a, from) { const k = api.count++; if (k >= 15) return; const b = group(scene), t = meshOf(tubGeo(), k === 14 ? goldMat : M.wood, b, 0, .225, 0); t.rotation.x = PI; t.scale.setScalar(S); const d = group(b, 0, .115, .235); d.rotation.x = -.05; meshOf(plate, M.satin, d, 0, 0, 0, false); const h = meshOf(iconOf(a.id), M.satin, d, 0, a.s.big ? .012 : -.002, .02, false, false), z = a.s.big ? .19 : .215; h.scale.set(z, z, z * .4); const o = { b, d, wig: new Spring(1, 240, 9), a, flip: new Spring(0, 60, 8), k }; B.push(o); by[a.id] = o; const to = at[k].clone().add(g.position); b.position.copy(from); b.visible = true;
      tween(1.0, u => { const e = inOut(u); b.position.lerpVectors(from, to, e); b.position.y += sin(u * PI) * 1.9; b.rotation.set(0, u * TAU * 2, sin(u * PI) * .8); b.scale.setScalar(lerp(.35, 1, smooth(0, .45, u))); }, () => { b.rotation.set(0, 0, 0); g.attach(b); b.position.copy(at[k]); o.set = 1; gd[k] = 0; o.wig.v -= 5; for (const q of B) if (q !== o && q.set) q.wig.v -= 1.2; snd.kapon(); fx.burst(to.x, to.y + .3, to.z + .3, 6, undefined, 1.3, .055); }, .35); },
    step(dt) { const t = U.time.value; gm.opacity = .26 + .1 * sin(t * 2); at.forEach((p, k) => { const s = gd[k] > .5 && k < [5, 9, 12, 14, 15].find(v => v > api.count || v === 15) && (k < 5 || k === api.count) ? 1 + (k === api.count ? .06 * sin(t * 5) : 0) : .0001; m.makeScale(s, s, s).setPosition(p); gh.setMatrixAt(k, m); }); gh.instanceMatrix.needsUpdate = true; for (const o of B) { const w = o.wig.step(dt); if (!o.set) continue; o.b.scale.set(1 / sqrt(w), w, 1 / sqrt(w)); if (SING.on) o.b.position.y = at[o.k].y + abs(sin(beatPhase() * PI + o.k * .4)) * .05; else o.b.position.y = at[o.k].y; o.flip.t = o.a.wet || !G.free ? 0 : .5; o.d.rotation.y = o.flip.step(dt) * 1.1; } } };
  return api;
})();

// ゆず
const yuzuGeo = new Kit().add(sculpt([EL(0, 0, 0, .17, .15, .17, 0xffcf33), EL(0, .15, 0, .03, .02, .03, 0x7da64a, { k: .03 })], 14), null).add('ball', 0x5f9f4a, [.05, .17, .01], [.075, .012, .035], [0, .4, .3]).build(), yuzu = [];
function addYuzu(x, z) { const m = meshOf(yuzuGeo, M.satin, scene); const o = { m, fx: x, fz: z, vx: rnd(-.3, .3), vz: rnd(-.3, .3), r: .17, dep: new Spring(1.6, 60, 5), yuzu: 1, sp: rnd(TAU), hx: x, hz: z }; o.dep.t = 0; yuzu.push(o); later(.32, () => { WAT.splat(x, z, .2, -.16, .4); snd.poko(1.1); }); return o; }
// 湯に入りたいふきだし
const wishG = (() => { const k = new Kit().add('disc', 0xffffff, [0, 0, 0], [.3, .05, .3], [PI / 2, 0, 0]).add('ball', 0xffffff, [-.2, -.3, 0], [.065, .065, .03]).add('ball', 0xffffff, [-.29, -.4, 0], [.036, .036, .02]); const y = yuMark(0, 0xff6f80); for (const p of y.p) { p.m.premultiply(new T.Matrix4().makeScale(.3, .3, .3)); p.m.premultiply(new T.Matrix4().makeTranslation(0, -.01, .045)); k.p.push(p); } return k.build(); })();
const wishes = Array.from({ length: 5 }, () => { const m = new T.Mesh(wishG, M.satin); m.visible = false; m.k = new Spring(0, 160, 13); scene.add(m); return m; });
function wishStep(dt) { const L = herd.filter(a => a.mode === 'wait' && (a.mt > .3)); wishes.forEach((m, i) => { if (m.a && (!L.includes(m.a))) m.k.t = 0; if (!m.a || (m.k.t === 0 && m.k.x < .05)) { const a = L.find(a => !wishes.some(q => q.a === a)); m.a = a || null; if (a) { m.k.t = 1; m.k.x = 0; } } const s = max(0, m.k.step(dt)); m.visible = !!m.a && s > .02; if (m.visible) { const a = m.a, z = a.s.big ? 1.5 : 1, t = U.time.value; m.position.set(a.pos.x + (a.pos.x > 0 ? -.05 : .3) * a.size, a.pos.y + (a.s.big ? 1.72 : 1.98) * a.size + (a.s.ear && a.id === 'rabbit' ? .25 : 0) + sin(t * 2.4 + i) * .04, a.pos.z + .25); m.quaternion.copy(cam.quaternion); m.scale.setScalar(s * .92 * z * (1 + .05 * sin(t * 5 + i))); } }); }
const hand = (() => { const c = 0xffffff, g = sculpt([EL(0, -.62, 0, .34, .32, .19, c), CP([-.08, -.45, .02], [-.08, .02, .03], .115, .105, c, { k: .08 }), CP([.13, -.42, .06], [.14, -.3, .13], .115, .11, c, { k: .05 }), CP([.33, -.5, .04], [.32, -.42, .11], .1, .095, c, { k: .05 }), CP([-.3, -.62, .02], [-.46, -.36, .06], .105, .09, c, { k: .08 }), CP([0, -.86, 0], [0, -1.08, 0], .24, .25, 0xff8fae, { k: .03 })], 34); const m = new T.Mesh(g, fancy(std({ roughness: .6, transparent: true, opacity: 0, depthTest: true }), { rim: -.25, fill: .22 })); m.renderOrder = 40; m.visible = false; const G = group(cam); G.add(m); G.position.z = -1.9; return { G, m, a: 0 }; })();
// ── しゃぼん玉（ふれると割れる）──
const soap = (() => {
  const N = 34, P = Array.from({ length: N }, () => ({ l: 0 })), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.time }, vertexShader: 'varying vec3 n,v;varying float h;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(normalMatrix*mat3(instanceMatrix)*normal);v=normalize(-p.xyz);h=instanceMatrix[3].x+instanceMatrix[3].z;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n,v;varying float h;uniform float t;void main(){vec3 q=normalize(n);float f=1.-max(0.,dot(q,normalize(v)));vec3 c=.62+.42*cos(6.283*(f*1.1+h*.23+q.y*.35+t*.08+vec3(0.,.33,.67)));float s=smoothstep(.93,.99,dot(q,normalize(vec3(-.45,.62,.64))))+.55*smoothstep(.95,.99,dot(q,normalize(vec3(.42,-.5,.72))));float a=.10+.78*pow(f,2.3)+s;gl_FragColor=vec4(mix(c,vec3(1.),min(1.,s+.25)),min(a,1.));\n#include <colorspace_fragment>\n}' });
  const im = new T.InstancedMesh(new T.SphereGeometry(1, 20, 14), m, N); im.frustumCulled = false; im.renderOrder = 6; im.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(im); let k = 0;
  const api = { P, add(x, y, z, s = .12, up = .5) { const p = P[k]; k = (k + 1) % N; Object.assign(p, { x, y, z, s: s * rnd(.7, 1.35), vx: rnd(-.25, .25), vy: up * rnd(.7, 1.2), vz: rnd(-.12, .2), l: rnd(4.5, 8), a: 0, ph: rnd(TAU) }); }, pop(p) { p.l = 0; snd.bub(); for (let i = 0; i < 6; i++) fx.drop(p.x, p.y, p.z, .022, .9, .8); fx.spark(p.x, p.y, p.z, pick(PASTEL), 1.4); },
    hit(x, y) { for (const p of P) if (p.l > 0 && near(p, x, y, p.s * 1.25, 24)) { api.pop(p); return true; } return false; },
    step(dt) { const t = U.time.value; P.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.a = min(1, p.a + dt * 4); p.vy = damp(p.vy, .34, .8, dt); p.x += (p.vx + sin(t * .9 + p.ph) * .16) * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.l <= 0 || p.y > 6.5) { p.l = 0; fx.spark(p.x, p.y, p.z, 0xffffff, .9); } } const s = p.l > 0 ? p.s * outBack(p.a) : 0, w = 1 + sin(t * 5 + p.ph) * .035; im.setMatrixAt(i, _im.makeScale(s * w, s / w, s).setPosition(p.x || 0, p.y || 0, p.z || 0)); }); im.instanceMatrix.needsUpdate = true; } }; return api;
})();

// ── あわあわスポンジ：こすると泡のかつらとひげができ、もぐると流れる ──
const foamMat = fancy(std({ roughness: .5, color: 0xffffff }), { rim: .22, fill: .2 });
const foamHat = sculpt([...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU; return EL(cos(a) * .33, .02 + .035 * sin(i * 2.4), sin(a) * .29, .15, .135, .145, i % 2 ? 0xffffff : 0xeaf5ff, { k: .035 }); }), ...Array.from({ length: 5 }, (_, i) => { const a = (i + .4) / 5 * TAU; return EL(cos(a) * .19, .16, sin(a) * .17, .13, .12, .13, i % 2 ? 0xf4faff : 0xffffff, { k: .035 }); })], 34);
const foamBeard = sculpt([EL(0, -.12, 0, .13, .12, .1, 0xffffff), EL(.13, -.03, -.02, .115, .1, .09, 0xeaf5ff, { m: 1, k: .03 }), EL(.24, .08, -.08, .095, .085, .08, 0xffffff, { m: 1, k: .03 }), EL(.06, -.2, .0, .08, .08, .07, 0xf4faff, { m: 1, k: .03 })], 28);
function foamUp(a, d) {
  if (!a.fo) { const hat = meshOf(foamHat, foamMat, a.skull, 0, a.g.top - .13, 0), beard = meshOf(foamBeard, foamMat, a.skull, 0, -.27, .4); a.fo = { k: 0, v: 0, hat, beard, w: new Spring(1, 210, 8), t: 0, full: 0 }; hat.scale.setScalar(.001); beard.scale.setScalar(.001); }
  const f = a.fo, was = f.k; f.k = min(1, f.k + d); f.t = 0; f.w.v += .8; a.happy = max(a.happy, .7); if (was < 1 && f.k >= 1) { f.full = 1; f.w.v += 6; a.wig.v -= 2; a.happy = 2; snd.voice(a.s.voice, 'yay'); snd.harp(.4); later(.12, () => snd.harp(.65)); later(.24, () => snd.harp(.9)); a.topPos(_v); fx.hearts(_v.x, _v.y, _v.z, 5, .12); for (let i = 0; i < 4; i++) soap.add(_v.x + rnd(-.4, .4), _v.y + rnd(0, .3), _v.z + .2, .14, 1); }
}
function rinse(a) { const f = a.fo; if (!f || f.k < .08) return false; const n = ceil(f.k * 9); a.topPos(_v); const p = _v.clone(); for (let i = 0; i < n * 2; i++) fx.puff(p.x + rnd(-.35, .35), p.y - rnd(0, .3), p.z + rnd(0, .3), 0xffffff, .13); for (let i = 0; i < n; i++) soap.add(p.x + rnd(-.45, .45), p.y - rnd(0, .4), p.z + rnd(0, .3), .13, 1.2); for (let i = 0; i < 12; i++) fx.spark(p.x + rnd(-.5, .5), p.y + rnd(-.7, .2), p.z + .3, pick([0xffffff, 0xfff0b0, 0xbfeaff]), 1.6); f.k = 0; f.full = 0; a.happy = 1.6; a.shine = 3; snd.pofu(); later(.1, () => snd.harp(.95)); return true; }
function foamStep(dt) { for (const a of herd) { if (a.twm === 'head') a.tw.position.y = a.g.top - .012 + (a.fo ? .13 * smooth(.1, .7, a.fo.v) * a.fo.w.x : 0); if (a.shine > 0) { a.shine -= dt; if (rnd() < dt * 7) { a.topPos(_v); fx.spark(_v.x + rnd(-.45, .45), _v.y - rnd(0, .8), _v.z + .35, 0xffffff, 1.5); } } const f = a.fo; if (!f) continue; f.t += dt; if (f.t > 24) f.k = max(0, f.k - dt * .06); f.v = damp(f.v, f.k, 9, dt); const w = f.w.step(dt), h = smooth(0, .55, f.v), b = smooth(.42, 1, f.v), br = 1 + sin(U.time.value * 2.2 + a.ph) * .02; f.hat.visible = h > .01; f.beard.visible = b > .01; const H = a.id === 'owl' || a.id === 'penguin' ? .9 : 1; f.hat.scale.set(h * H / sqrt(w), h * w * br * H, h * H / sqrt(w)); f.beard.scale.set(b / sqrt(w), b * w, b); if (f.k > .3 && rnd() < dt * .35 * f.k) { a.topPos(_v); soap.add(_v.x + rnd(-.3, .3), _v.y, _v.z + .2, .1); } } }
const sponge = (() => {
  const H0 = v3(.62, .36, 3.02), g = group(scene, H0.x, H0.y, H0.z); const body = new Kit().add(rbox(.62, .15, .4, .06, 3), 0xffd85c, [0, .16, 0]).add(rbox(.6, .1, .385, .045, 3), 0xff8fa8, [0, .055, 0]); for (let i = 0; i < 11; i++) body.add('bead', 0xe9b63a, [rnd(-.25, .25), .236, rnd(-.14, .14)], [rnd(.018, .035), .008, rnd(.018, .035)]); for (let i = 0; i < 7; i++) body.add('bead', 0xe9b63a, [-.26 + i * .087, .16 + rnd(-.03, .03), .2], [rnd(.014, .024), rnd(.014, .024), .006]); body.mesh(M.matte, g); const suds = meshOf(sculpt([EL(-.2, .27, .05, .11, .08, .1, 0xffffff), EL(-.06, .29, -.03, .12, .1, .11, 0xf0f8ff, { k: .03 }), EL(.09, .27, .06, .1, .075, .1, 0xffffff, { k: .03 }), EL(.2, .25, -.05, .08, .06, .08, 0xf0f8ff, { k: .03 }), EL(-.27, .2, .14, .06, .06, .06, 0xffffff, { k: .03 })], 26), foamMat, g);
  const dish = new Kit().add(rbox(.86, .07, .56, .03), 0xb07a55, [H0.x, H0.y - .02, H0.z]).add(rbox(.1, .1, .5, .02), 0x96654a, [H0.x - .28, H0.y - .06, H0.z]).add(rbox(.1, .1, .5, .02), 0x96654a, [H0.x + .28, H0.y - .06, H0.z]).mesh(M.wood, scene);
  const to = H0.clone(), wig = new Spring(1, 220, 9); let acc = 0, lx = 0, ly = 0, tilt = 0, sq = 0, idle = 0; const nudge = () => { wig.v += 4; snd.bub(); for (let i = 0; i < 3; i++) soap.add(g.position.x + rnd(-.25, .25), g.position.y + .35, g.position.z, .11, .9); };
  const api = { g, H0, held: null, used: 0, nudge, grab(x, y) { api.held = 1; lx = x; ly = y; wig.v -= 3; snd.pofu(); nudge(); },
    drive(x, y) { const d = hypot(x - lx, y - ly); lx = x; ly = y; const a = animalAt(x, y, 1.15, true); let p; if (a) { a.root.updateWorldMatrix(true, true); a.topPos(_v); const D = _v.distanceTo(cam.position) - .75 * a.size; const r = cast3(x, y); p = to.copy(r.origin).addScaledVector(r.direction, D); } else { p = onY(x, y, .55, to); p.z = clamp(p.z, -7.5, 3.4); p.x = clamp(p.x, -7, 7); p.y = max(.55, ground(p.x, p.z) + .3); }
      acc += d; if (acc < 13) return; const q = acc; acc = 0; if (a) { api.used++; foamUp(a, min(.12, q / (pxAt(a.pos) * a.size * 7.5))); tilt = (tilt > 0 ? -1 : 1) * .35; sq = 1; snd.scrub(); if (a.wet) { a.dep.v += rnd(-.25, .35); a.alert = 0; } for (let i = 0; i < 2; i++) fx.puff(to.x + rnd(-.2, .2), to.y + rnd(-.1, .2), to.z + .1, 0xffffff, .075); if (rnd() < .3) soap.add(to.x + rnd(-.2, .2), to.y + .15, to.z, .1, .8); } else if (rnd() < .4) { soap.add(to.x, to.y + .15, to.z, .12, .7); if (poolD(to.x, to.z) < 1) { WAT.splat(to.x, to.z, .2, -.06, .4); snd.poko(rnd(1, 1.5), 0, .05); } } },
    drop() { api.held = null; to.copy(H0); }, step(dt) { const far = g.position.distanceTo(H0); const k = api.held ? 22 : 7; g.position.x = damp(g.position.x, to.x, k, dt); g.position.y = damp(g.position.y, to.y + (api.held ? 0 : min(.9, far * .3)), k, dt); g.position.z = damp(g.position.z, to.z, k, dt); tilt = damp(tilt, 0, 6, dt); sq = damp(sq, 0, 8, dt); const u = api.held || far > .3 ? 1 : 0; g.rotation.x = damp(g.rotation.x, u ? 1.05 : 0, 10, dt); g.rotation.z = damp(g.rotation.z, tilt + (u ? .12 : 0), 14, dt); g.rotation.y = damp(g.rotation.y, u ? 0 : -.22, 8, dt); const w = wig.step(dt) * (1 - sq * .1); g.scale.set(1.12 / sqrt(w), 1.12 * w, 1.12 / sqrt(w)); idle += dt; if (!api.held && idle > (api.used ? 9 : 3.4)) { idle = 0; wig.v += api.used ? 1.2 : 3; soap.add(H0.x + rnd(-.2, .2), H0.y + .4, H0.z, .1, .8); } } }; return api;
})();

// ── 山場のたびに、ゆきの人形が縁側のそばに増える ──
const pals = (() => {
  const W0 = 0xffffff, W1 = 0xe6eeff, kinds = [
    () => ({ s: [EL(0, .16, 0, .3, .21, .24, W0), EL(0, .2, .06, .25, .19, .2, W0, { k: .1 })], x: k => { for (const m of [1, -1]) k.add('ball', 0x4f9b55, [.1 * m, .43, -.02], [.055, .15, .018], [-.25, 0, -.42 * m]).add('ball', 0xd8363f, [.1 * m, .23, .235], [.034, .034, .022]); k.add('ball', 0xff9fb0, [0, .185, .262], [.022, .016, .012]); } }),
    () => ({ s: [EL(0, .18, 0, .22, .2, .21, W0), EL(0, .4, .02, .16, .15, .15, W0, { k: .06 }), EL(.21, .2, 0, .06, .1, .1, W1, { m: 1, k: .04, r: [0, 0, .4] })], x: k => { k.add('cone', 0xff9d3c, [0, .4, .19], [.04, .09, .04], [PI / 2, 0, 0]); for (const m of [1, -1]) k.add('ball', 0x33262e, [.07 * m, .44, .145], [.022, .026, .016]); k.add('ball', 0xe8505b, [0, .56, .02], [.05, .03, .06]); } }),
    () => ({ s: [EL(0, .17, 0, .26, .19, .23, W0), EL(0, .4, .03, .23, .2, .2, W0, { k: .06 }), EL(.15, .57, .01, .07, .075, .05, W1, { m: 1, k: .03 }), EL(0, .36, .2, .09, .065, .07, W1, { k: .03 })], x: k => { for (const m of [1, -1]) k.add('ball', 0x33262e, [.09 * m, .44, .205], [.024, .029, .016]); k.add('ball', 0x33262e, [0, .385, .275], [.032, .022, .018]); k.add(new T.TorusGeometry(.19, .042, 8, 26), 0x5fb0ee, [0, .27, .02], [1, 1, 1.1], [PI / 2, 0, 0]).add(rbox(.07, .15, .03, .012), 0x5fb0ee, [.09, .19, .2], 1, [-.2, 0, .1]); } }),
    () => ({ s: [EL(0, .15, 0, .24, .17, .22, W0), EL(0, .38, .02, .235, .19, .19, W0, { k: .05 }), CP([.13, .5, 0], [.19, .62, -.01], .065, .02, W1, { m: 1, k: .03 })], x: k => { for (const m of [1, -1]) k.add('ball', 0x4a6a3a, [.09 * m, .41, .185], [.03, .03, .016]).add('rod', 0x8a6a5a, [.24 * m, .35, .1], [.006, .16, .006], [0, 0, PI / 2 + .12 * m]); k.add('ball', 0xff8fa0, [0, .355, .212], [.022, .016, .014]); } })];
  const geos = kinds.map(f => { const q = f(), k = new Kit().add(sculpt(q.s, 30), null); q.x(k); return k.build(); }), mikan = new Kit().add('ball', 0xffa63a, [0, .05, 0], [.085, .068, .085]).add('ball', 0x5f9f4a, [.03, .122, 0], [.045, .007, .022], [0, .5, .2]).build(); const L = [], AT = [[-1.06, 2.42], [-1.74, 2.44], [-1.42, 3.04], [-.38, 2.42], [-.76, 3.04], [-.1, 3.04], [-2.08, 3.04], [1.34, 2.42]]; // 手前4つは縁側の上
  return { L, geos, add() { const n = L.length; if (n >= 8) { const o = L.find(o => !o.mk); if (!o) return; o.mk = meshOf(mikan, M.satin, o.g, 0, o.top, 0); o.mk.scale.setScalar(.01); tween(.5, k => o.mk.scale.setScalar(max(.01, outBack(k)))); o.wig.v -= 5; snd.kapon(); return; } const [x, z] = AT[n], k = [0, 2, 1, 3][n % 4], g = group(scene, x, 6, z); g.rotation.y = rnd(-.35, .35); const m = meshOf(geos[k], M.snow, g); const o = { g, m, x, z, y: z > 2.8 ? .31 : ground(x, z) + .02, top: [.36, .55, .58, .55][k], wig: new Spring(1, 230, 8), hop: 0, k }; L.push(o); tween(.75, u => { g.position.y = lerp(o.y + 4.6, o.y, u * u); g.rotation.z = sin(u * 9) * .25 * (1 - u); }, () => { g.rotation.z = 0; o.set = 1; o.wig.v -= 9; snd.fusa(.8); snd.lamp(n % 8); for (let i = 0; i < 12; i++) fx.snow(x + rnd(-.25, .25), o.y + .08, z + rnd(-.1, .25), .09, 1.2); fx.burst(x, o.y + .4, z + .2, 7, undefined, 1.3, .055); }); },
    poke(o) { o.hop = .6; o.wig.v -= 3; snd.voice([1.7, 1.25, 1.95, 1.5][o.k], 'tee'); fx.burst(o.x, o.y + .4, o.z + .2, 5, undefined, 1.1, .045); }, step(dt) { L.forEach((o, i) => { const w = o.wig.step(dt); o.m.scale.set(1.15 / sqrt(w), 1.15 * w, 1.15 / sqrt(w)); if (!o.set) return; o.hop = max(0, o.hop - dt); const b = SING.on ? abs(sin(beatPhase() * PI + i * .8)) * .09 : 0; o.g.position.y = o.y + b + sin(clamp(1 - o.hop / .6) * PI) * .42 * (o.hop > 0 ? 1 : 0); }); } };
})();

// ── 夜の山場：空へのぼる紙のちょうちん ──
const skyLamps = (() => {
  const N = 30, geo = loopGrid(16, 24, (t, a) => { const q = pow(abs(cos(a)), .78) * sign(cos(a)), p = pow(abs(sin(a)), .78) * sign(sin(a)), r = lerp(.2, .3, smooth(0, .85, 1 - t)) * (t < .04 ? .75 : 1); return [q * r, .42 - t * .84, p * r]; }, (x, y, z, t, a) => t > .93 ? hex(0xb8602a) : hex(0xff8a4a).lerp(hex(0xffd98a), smooth(.15, .8, t)).lerp(hex(0xfffbe6), smooth(.5, .95, t) * .8).multiplyScalar(lerp(.8, 1.3, smooth(.1, .9, t)) * (1 - .3 * pow(abs(cos(a * 3)), 14)))); const mat = new T.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true }); const im = new T.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.visible = false; scene.add(im);
  const hp = new Float32Array(N * 3), hc = new Float32Array(N * 3), hg = new T.BufferGeometry(); hg.setAttribute('position', new T.BufferAttribute(hp, 3)); hg.setAttribute('color', new T.BufferAttribute(hc, 3)); const halo = new T.Points(hg, new T.PointsMaterial({ size: 13, map: glowTex(), transparent: true, blending: T.AdditiveBlending, depthWrite: false, vertexColors: true, toneMapped: false, fog: false })); halo.frustumCulled = false; halo.visible = false; scene.add(halo);
  const P = Array.from({ length: N }, () => ({ y: -99, k: 0 })), put = (p, i, first) => { const z = -11 - rnd() * 24, w = 6 + -z * .42; p.x = rnd(-w, w); p.z = z; p.y = ground(p.x, z) + (first ? rnd(-6, 1.5) : -1.2); p.v = rnd(.42, .72); p.s = rnd(.8, 1.35) * (1 + -z * .012); p.ph = rnd(TAU); p.f = 0; p.b = 0; }; let on = 0, k = 0;
  const api = { P, im, halo, get on() { return on; }, show() { on = 1; P.forEach((p, i) => put(p, i, true)); im.visible = halo.visible = true; }, hide() { on = 0; }, hit(x, y) { if (k < .3) return false; for (let i = 0; i < N; i++) { const p = P[i]; if (p.y > ground(p.x, p.z) && near(p, x, y, p.s * .55, 26)) { p.b = 1; p.v = 1.9; snd.lamp(i); snd.tink(); for (let j = 0; j < 9; j++) fx.glow({ x: p.x + rnd(-.5, .5) * p.s, y: p.y + rnd(-.5, .5) * p.s, z: p.z + .4, c: pick([0xffd58a, 0xffb070, 0xfff3c8]), s: 1.0 * p.s, vx: rnd(-.6, .6), vy: rnd(-.2, .9), L: rnd(.6, 1.3), tw: 1 }); return true; } } return false; },
    step(dt) { k = damp(k, on, on ? .9 : .7, dt); if (k < .01 && !on) { im.visible = halo.visible = false; return; } if (!im.visible) return; const t = U.time.value; P.forEach((p, i) => { p.b = damp(p.b, 0, 1.4, dt); p.v = damp(p.v, .52, .5, dt); p.y += p.v * dt; p.x += sin(t * .35 + p.ph) * .12 * dt; if (p.y > 17 && on) put(p, i); const f = k * smooth(17, 13, p.y), s = p.s * (.4 + .6 * f) * (1 + p.b * .25); _iq.setFromEuler(_ie.set(sin(t * .8 + p.ph) * .07, p.ph + t * .12, sin(t * .7 + p.ph * 2) * .09)); im.setMatrixAt(i, _im.compose(_v.set(p.x, p.y, p.z), _iq, _w.set(s, s, s))); hp[i * 3] = p.x; hp[i * 3 + 1] = p.y - .1; hp[i * 3 + 2] = p.z; const g = f * (.6 + .06 * sin(t * 6 + p.ph * 5) + p.b * .6); hc[i * 3] = g; hc[i * 3 + 1] = g * .56; hc[i * 3 + 2] = g * .2; }); mat.opacity = min(1, k * 1.2); im.instanceMatrix.needsUpdate = true; hg.attributes.position.needsUpdate = hg.attributes.color.needsUpdate = true; } }; return api;
})();

// ── 夕方の山場：手のひらほどの雪の結晶が、ゆっくり舞い降りる ──
const crystals = (() => {
  const mk = v => { const k = new Kit(); for (let i = 0; i < 6; i++) { const a = i * PI / 3, c = cos(a), s = sin(a), bar = (r, l, th, da) => { const b = a + da; k.add(rbox(l, th, .05, .012, 1), 0xffffff, [c * r + cos(b) * l * .5 * (da ? 1 : 0), s * r + sin(b) * l * .5 * (da ? 1 : 0), 0], 1, [0, 0, b]); }; bar(.27, .54, .062, 0); for (const [r, l] of [[[.24, .16], [.37, .13]], [[.18, .2], [.32, .1], [.43, .07]], [[.3, .2]]][v]) { bar(r, l, .045, PI / 3); bar(r, l, .045, -PI / 3); } if (v === 2) k.add('bead', 0xffffff, [c * .54, s * .54, 0], [.055, .055, .035]); } k.add('disc', 0xffffff, [0, 0, 0], [.1, .06, .1], [PI / 2, 0, 0]); return k.build(); };
  const mat = fancy(std({ roughness: .12, transparent: true, opacity: .94 }), { rim: .75, fill: .34 }), M3 = [0, 1, 2].map(v => { const m = new T.InstancedMesh(mk(v), mat, 7); m.frustumCulled = false; m.visible = false; m.renderOrder = 6; for (let i = 0; i < 7; i++) m.setColorAt(i, _c.set([0xe8f6ff, 0xffe3f2, 0xfff2cf, 0xe6e0ff][(i + v) % 4])); scene.add(m); return m; }), P = Array.from({ length: 21 }, () => ({ y: -99, l: 0 })); let on = 0;
  const put = (p, up) => { p.x = rnd(-6.6, 6.6); p.z = rnd(-6.2, 2.2); p.y = up ? rnd(5.5, 13) : rnd(7, 9.5); p.s = rnd(.62, 1.05); p.v = rnd(.45, .72); p.a = rnd(TAU); p.w = rnd(-.5, .5); p.ph = rnd(TAU); p.l = 1; };
  const api = { P, M3, get on() { return on; }, show() { on = 1; P.forEach(p => put(p, true)); M3.forEach(m => m.visible = true); }, hide() { on = 0; }, hit(x, y) { for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.l > 0 && near(p, x, y, p.s * .62, 30)) { p.l = 0; snd.harp(rnd()); later(.09, () => snd.harp(rnd(.5, 1))); snd.tink(); fx.burst(p.x, p.y, p.z, 12, [0xffffff, 0xcfeaff, 0xffd7ec, 0xfff0b8], 1.9, .075); for (let j = 0; j < 10; j++) fx.spark(p.x + rnd(-.4, .4), p.y + rnd(-.4, .4), p.z + .1, pick(PASTEL), 2); if (on) later(rnd(1, 2.5), () => put(p)); return true; } } return false; },
    step(dt) { if (!M3[0].visible) return; let any = on; const t = U.time.value; P.forEach((p, i) => { if (p.l > 0) { any = 1; p.y -= p.v * dt; p.x += sin(t * .6 + p.ph) * .28 * dt; p.a += p.w * dt; const g = poolD(p.x, p.z) < 1 ? 0 : ground(p.x, p.z); if (p.y < g + .12) { p.l = 0; if (g === 0) { WAT.splat(p.x, p.z, .22, -.07, .35); fx.ring(p.x, p.z, .2); snd.tink(); } for (let j = 0; j < 5; j++) fx.spark(p.x + rnd(-.3, .3), p.y + rnd(0, .4), p.z, 0xffffff, 1.4); if (on) later(rnd(.2, 2), () => put(p)); } } const s = p.l > 0 ? p.s : 0; _iq.setFromEuler(_ie.set(sin(t * .7 + p.ph) * .35, sin(t * .9 + p.ph * 2) * .6, p.a)); M3[i % 3].setMatrixAt(floor(i / 3), _im.compose(_v.set(p.x || 0, p.y, p.z || 0), _iq, _w.set(s, s, s))); }); M3.forEach(m => { m.instanceMatrix.needsUpdate = true; m.visible = !!any; }); } }; return api;
})();
const soapWarm = () => [skyLamps.im, skyLamps.halo, ...crystals.M3];
// 11. 進行：あつまる → 大きな子 → 日の出と虹 → 自由に出たり入ったり → また虹
const G = { phase: 'gather', n: 0, dips: 0, rounds: 0, exits: 0, free: false, t: 0, last: 0, idle: 0, auto: 0 };
const herd = [], CAST = [ // だれが、どこから、どうやって来て、どう入るか
  ['monkey', -7.2, -7.6, 'walk', 'wade'], ['rabbit', -9.4, -10.5, 'hop', 'spin'], ['penguin', 10.6, -15, 'slide', 'slide'], ['capybara', -2.6, -12.4, 'waddle', 'wade'], ['fox', 7.4, -16.5, 'bound', 'dive'], ['cat', -5.0, -8.7, 'walk', 'toe'], ['pig', 2.6, -13.6, 'walk', 'plop'], ['hamster', 1.4, -20, 'sled', 'boat'], ['deer', -12.4, -16.5, 'bound', 'toe'], ['tanuki', -9.6, -13.2, 'waddle', 'belly'], ['owl', 4.9, -9.5, 'fly', 'fly'], ['shiba', -1.6, -22, 'walk', 'plop'], ['panda', 5.4, -25, 'ball', 'roll'], ['bear', 7.5, -9.3, 'waddle', 'cannon'], ['mammoth', .9, -35, 'stomp', 'stomp']];
const BANK = [[-5.95, -2.1], [5.95, -2.1], [-3.35, -5.85], [3.05, -5.9], [-5.5, -4.3], [5.55, -4.2], [-.2, -6.0]].map(([x, z]) => ({ x, z, who: null }));
const SLOTS = [[-1.8, -1.6], [1.8, -1.6], [0, -1.5], [-3.6, -1.75], [3.6, -1.75], [-.92, .2], [.92, .2], [-2.65, .0], [2.65, .0], [-2.25, -3.45], [2.25, -3.45], [-3.75, -3.15], [3.75, -3.15], [.05, .86]].map(([x, z]) => ({ x, z, who: null })), BIG = { x: 0, z: -3.35, who: null };
const want = n => n < 1 ? 1 : n < 3 ? 2 : n < 5 ? 3 : n < 9 ? 4 : 5; // 入っている数が多いほど、いちどに近づいてくる数がふえる
const by = {}, mam = () => by.mammoth, inBath = () => herd.filter(a => a.wet).length;
function cast() { for (const [id, x, z, kind, sty] of CAST) { const a = new Animal(id); a.kind = kind; a.sty0 = sty; a.home = v3(x, id === 'owl' ? 5.4 : ground(x, z), z); a.pos.copy(a.home); a.yaw = a.yawT = atan2(-x, -1.5 - z); herd.push(a); by[id] = a; if (a.s.big) a.root.visible = false; } }
function freeBank(a) { let b = null, bd = 1e9; for (const s of BANK) if (!s.who) { if (s === BANK[6] && !a.s.big) continue; const d = hypot(s.x - a.pos.x, (s.z - a.pos.z) * .6) + (a.s.big && s !== BANK[6] ? 99 : 0); if (d < bd) { bd = d; b = s; } } return b; }
function call(a, rush) {
  if (a.mode !== 'home') return false; const b = freeBank(a); if (!b) return false; b.who = a; a.bank = b; a.rush = rush; a.called = 1; a.root.visible = true; const p = a.pos.clone(), e = v3(b.x, 0, b.z), pts = [p]; if (a.id === 'owl') pts.push(v3(p.x - .6, p.y + .8, p.z + 1.2), v3(lerp(p.x, e.x, .6), 3.4, lerp(p.z, e.z, .5))); else { if (p.z < -9) pts.push(v3(lerp(p.x, e.x, .45) + (p.x < 0 ? -.4 : .4), 0, lerp(p.z, -7.4, .55))); if (abs(e.x) > 5) pts.push(v3(sign(e.x) * 6.6, 0, min(e.z - 1.6, -5.2))); } pts.push(e); if (a.id === 'owl') e.y = ground(e.x, e.z);
  let L = 0; for (let i = 1; i < pts.length; i++) L += hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); const sp = { walk: 4.4, hop: 4.6, bound: 5.6, waddle: 3.1, slide: 6.2, sled: 6, ball: 5.6, fly: 3.6, stomp: 3.6 }[a.kind] * (1 + .025 * G.n);
  if (a.id === 'cat') { hut.sway.v += 7; snd.fusa(.5); } if (a.id === 'owl' || a.id === 'fox') shakeTree(trees[2]); if (a.id === 'bear') cave.wig.v += 2; a.poke(); a.wake = 1; snd.spot(); a.go(pts, clamp(L / sp, 1.5, a.s.big ? 9 : 4.6), a.kind, arrived); return true;
}
function arrived(a) { snd.voice(a.s.voice, 'hi'); a.happy = 1; a.wig.v -= 2; if (a.rushed) later(.15, () => a.mode === 'wait' && dip(a)); }
function slotFor(a) { if (a.s.big) return BIG; let b = null, bd = 1e9; for (const s of SLOTS) if (!s.who) { const tiny = s === SLOTS[13]; const d = hypot(s.x - a.pos.x, (s.z - a.pos.z) * .8) + (tiny ? (a.s.tub ? -30 : 40) : 0) + (a.s.big ? 0 : rnd(1.4)); if (d < bd) { bd = d; b = s; } } return b; }
const releaseBank = a => { if (a.bank) { a.bank.who = null; a.bank = null; } };
// 湯に入る
function dip(a, style, at) {
  if (a.mode !== 'wait' && a.mode !== 'cool' && a.mode !== 'held' && a.mode !== 'shake') return false; const s = a.slot || slotFor(a); if (!s) return false; s.who = a; a.slot = s; releaseBank(a); if (a.milk) a.milk.visible = false; a.wig.t = 1; const sty = style || (a.was && !a.s.big && !['slide', 'fly', 'boat'].includes(a.sty0) && rnd() < .3 ? pick(['spin', 'cannon', 'plop', 'roll', 'dive']) : a.sty0); a.begin(sty, at ? at.x : s.x, at ? at.z : s.z); a.happy = .5; G.last = 0; return true;
}
function onHit(a, pw, soft) {
  rinse(a);
  const x = a.pos.x, z = a.pos.z, s = min(pw, 2.4); WAT.splat(x, z, .42 + .16 * s, soft ? -.09 * pw : -.24 - .07 * s, .5 + .3 * s); if (a.s.big) { WAT.splat(x, z, 1.5, -.42, 1.6); } if (!soft) { fx.crown(x, z, s); snd.splash(min(pw, 3)); } else { snd.splash(pw * .5); fx.ring(x, z, .3); fx.ring(x, z, .3); } steam.burst(x, z, floor(4 + pw * 4), .8 + .16 * s, .9 + .3 * s);
  for (const o of floaters()) if (o !== a) { const dx = o.fx - x, dz = o.fz - z, d = max(.5, hypot(dx, dz)), k = pw * .95 / (d + .4); o.vx += dx / d * k; o.vz += dz / d * k; later(d * .16, () => { o.dep.v += min(1.5, pw * .75) / (1 + d * .3) * (a.s.big ? 1.5 : 1); }); if (o.s && d < 2.2 && pw > 1) { o.alert = 1.4; o.happy = 0; } }
  G.dips++; if (!a.was) { a.was = true; if (!a.s.big) G.n++; const p = v3(x, .8, z); pyr.add(a, p); const lamp = floor((G.n + 1) / 2); later(.9, () => { const q = lamps.light(a.s.big ? 8 : lamp); if (q) { snd.lamp(lamp); for (let i = 0; i < 10; i++) fx.spark(q.x + rnd(-.3, .3), q.y - .5 + rnd(-.3, .3), q.z + .3, 0xffc27a, 1.6); } }); } steamAim(); if (a.s.big) finale(a);
}
function onPop(a) { rinse(a); WAT.splat(a.fx, a.fz, .4, .13, .35); fx.crown(a.fx, a.fz, .1); snd.pop(); if (a.mode === 'soak' && a.mt < .1) { a.happy = 0; a.alert = .9; } }
function onSkim(a) { snd.splash(.6); fx.crown(a.pos.x, a.pos.z, .5); }
function onTowel(a) { snd.pofu(); later(.5, () => { if (a.mode === 'soak') { a.sigh = 0; a.relax = .85; } }); fx.hearts(a.pos.x, a.pos.y + 1.7 * a.size, a.pos.z + .3, 3, .1); a.topPos(_v); steam.puff(_v.x, _v.y + .1, _v.z, .2, .6, { a: .4, g: .6 }); }
function onSigh(a) { snd.sigh(a.s.voice); a.mouthPos(_v); if (rnd() < .5) fx.notes(_v.x, _v.y + .3, _v.z, 1); steam.level = min(1.1, steam.level + .006); }
function onLeave(a) { WAT.splat(a.fx, a.fz, .45, -.2, .5); fx.crown(a.fx, a.fz, .5); snd.pop(); snd.jump(a.s.voice); if (a.slot) { a.slot.who = null; a.slot = null; } G.exits++; steamAim(); }
let quake = 0; const shakeCam = { x: 0 };
function onThud(a) { const v = smooth(-42, -6, a.pos.z); snd.thud(.35 + .65 * v); quake = max(quake, .035 + .05 * v); for (const o of trees) if (rnd() < .45 * v + .1) shakeTree(o, .5); for (const o of herd) if (o.wet) { o.dep.v += .32 * v; o.alert = max(o.alert, 1.6); } WAT.splat(0, -1.5, 1.3, .05 * v, .02); for (const q of pyr.B) q.wig.v += .8 * v; for (const l of lamps.P) l.sw.v += rnd(-.6, .6) * v; for (let i = 0; i < 6; i++) fx.snow(a.pos.x + rnd(-1, 1), a.pos.y + .1, a.pos.z + rnd(-.5, .7), rnd(.12, .26), 1.5); }
const steamAim = () => { const n = inBath() + (herd.some(a => a.mode === 'enter') ? 1 : 0); steam.target = clamp(.05 + .95 * pow(n / 15, 1.05)); snd.layer = G.free ? .75 : n / 14; if (G.phase === 'gather') setSky('blue', 'pre', n / 14, .5); };
function exitTo(a, spot) { if (a.mode !== 'soak') return false; const b = spot || freeBank(a); if (!b) return false; b.who = a; a.bank = b; a.p1 = v3(b.x, ground(b.x, b.z), b.z); a.dunk = 0; a.set('exit'); return true; }
// ── 湯に浮かぶものどうしの、やさしい押しあい ──
const floaters = () => { const L = []; for (const a of herd) if (a.wet) L.push(a); for (const y of yuzu) L.push(y); return L; };
function floatStep(dt) {
  const L = floaters(); for (const o of L) { if (o.drag) { const d = o.drag, k = 1 - exp(-9 * dt), px = o.fx, pz = o.fz; o.fx = lerp(o.fx, d.x, k); o.fz = lerp(o.fz, d.z, k); o.vx = (o.fx - px) / max(dt, .004); o.vz = (o.fz - pz) / max(dt, .004); const sp = hypot(o.vx, o.vz); if (sp > .5) WAT.splat(o.fx, o.fz, o.r * .8, -.03 * min(2, sp), .12); } else { const t = o.yuzu ? null : o.slot; if (t) { o.vx += (t.x - o.fx) * 1.5 * dt; o.vz += (t.z - o.fz) * 1.5 * dt; } else if (o.yuzu) { const q = U.time.value * .13 + o.sp; o.vx += sin(q * 2.1) * .09 * dt; o.vz += cos(q * 1.7) * .07 * dt; const e = .25; o.vx -= (WAT.at(o.fx + e, o.fz) - WAT.at(o.fx - e, o.fz)) * 5 * dt; o.vz -= (WAT.at(o.fx, o.fz + e) - WAT.at(o.fx, o.fz - e)) * 5 * dt; } const f = exp(-(o.yuzu ? .7 : 1.9) * dt); o.vx *= f; o.vz *= f; o.fx += o.vx * dt; o.fz += o.vz * dt; } }
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; let dx = b.fx - a.fx, dz = b.fz - a.fz; const d = hypot(dx, dz) || .01, m = a.r + b.r; if (d < m) { const k = (m - d) * min(1, 9 * dt), wa = a.drag || (a.s && a.s.big) ? 0 : b.drag ? 1 : a.yuzu ? (b.yuzu ? .5 : 1) : b.yuzu ? 0 : .5; dx /= d; dz /= d; a.fx -= dx * k * wa; a.fz -= dz * k * wa; b.fx += dx * k * (1 - wa) * (b.s && b.s.big ? 0 : 1); b.fz += dz * k * (1 - wa) * (b.s && b.s.big ? 0 : 1); if (d < m * .8) { a.vx -= dx * dt; b.vx += dx * dt; } } }
  for (const o of L) { const p = poolClamp({ x: o.fx, z: o.fz }, 1 - o.r / 4.4); o.fx = p.x; o.fz = p.z; if (o.yuzu) { const d = o.dep.step(dt); o.m.position.set(o.fx, WAT.lv + WAT.at(o.fx, o.fz) * .9 + d + .035, o.fz); o.m.rotation.z = clamp(-(o.vx) * .8, -1, 1) + sin(U.time.value * 1.3 + o.sp) * .12; o.m.rotation.x = clamp(o.vz * .8, -1, 1); o.m.rotation.y += o.vx * dt * 2; } }
}
// ── 山場 ──
function finale(a) {
  G.phase = 'white'; G.t = 0; WAT.lvT = .13; quake = .16; snd.steam(1.2); snd.thud(.9); fx.crown(a.pos.x, a.pos.z, 3.2); fx.crown(a.pos.x, a.pos.z + .4, 2.4); later(.12, () => fx.crown(a.pos.x, a.pos.z + .9, 3)); for (let i = 0; i < 40; i++) { const q = rnd(TAU), v = rnd(.6, 2.6); fx.drop(a.pos.x + cos(q) * v * .5, .2, a.pos.z + .6 + sin(q) * v * .4, rnd(.08, .19), rnd(3, 7.5), 2.2); }
  for (let i = 0; i < 36; i++) later(.1 + rnd(.5), () => { const q = rnd(TAU), x = POOL.x + cos(q) * POOL.a, z = POOL.z + sin(q) * POOL.b; fx.drop(x, .1, z, rnd(.06, .12), 2.6, 1.6); fx.snow(x * 1.05, .3, z * 1.05, .14, 1.4); }); later(.9, () => WAT.lvT = 0); whiteOut();
}
function whiteOut() { G.phase = 'white'; G.t = 0; snd.duck = .12; steam.target = 1; fogVeil.visible = true; tween(1.5, k => veilU.k.value = smooth(0, 1, k), () => { G.rounds++; G.kind = ['night', 'gold', 'dusk'][G.rounds % 3]; const night = G.night = G.kind === 'night'; setSky(G.kind, G.kind, 0, 3); if (night) skyLamps.show(); if (G.kind === 'dusk') crystals.show(); flakes.tw = 1; flakes.dens = 1; steam.u.gold.value = WAT.u.uGold.value = night ? 0 : G.kind === 'dusk' ? .7 : 1; framing(0, false); later(1.0, sunrise); }, .55); }
function sunrise() { G.phase = 'niji'; G.t = 0; G.idle = 0; snd.dawn(); bow.show(G.night ? 1 : 0); tween(3.4, k => { veilU.k.value = 1 - smooth(0, 1, k); }, () => { fogVeil.visible = false; }); SING.on = true; for (const a of herd) { a.alert = 2.6; a.happy = 0; } later(2.6, () => { herd.forEach((a, i) => { later(i * .05, () => { a.happy = 2.2; snd.voice(a.s.voice, 'yay'); a.wig.v -= 2; }); }); }); later(3.2, () => { snd.duck = 1; snd.setSong('niji'); }); }
function toFree() { G.phase = 'free'; crystals.hide(); G.free = true; G.t = 0; G.exits = 0; G.auto = 1.5; SING.on = false; bow.hide(); snd.setSong('yu'); snd.layer = .75; flakes.tw = .12; flakes.dens = .55; if (!G.night) steam.u.gold.value = WAT.u.uGold.value = .35; steamAim(); later(1.2, () => pals.add()); }
function shakeTree(o, k = 1) { o.sw.v += rnd(-1, 1) * .5 * k + .25 * k; o.wig.v -= 1.6 * k; const n = floor((6 + 20 * o.snow) * k); if (o.snow > .15) snd.fusa(k * .8); for (let i = 0; i < n; i++) { const a = rnd(TAU), r = rnd(.2, .8) * o.s, h = rnd(.4, 1); later(rnd(.25), () => fx.snow(o.x + cos(a) * r * (1.15 - h), o.g.position.y + h * 2.7 * o.s, o.z + sin(a) * r * (1.15 - h) + .2, rnd(.09, .2), .8)); } o.snow = max(0, o.snow - .6 * k); }
let callCd = 1.2, order = CAST.slice(1, -1).map(c => c[0]); // 来る順番は、遊ぶたびに変わる
function director(dt) {
  G.t += dt; G.last += dt; callCd -= dt;
  if (G.phase === 'gather') { const near = herd.filter(a => !a.was && a.called).length, next = order.map(id => by[id]).find(a => a.mode === 'home'); if (next && callCd <= 0 && near < want(G.n)) { if (call(next)) callCd = .75; }
    if (G.n >= 3 && yuzu.length < min(7, G.n - 2) && rnd() < dt * .8) { const q = rnd(TAU); addYuzu(cos(q) * 2.8, POOL.z + sin(q) * 1.6); }
    if (G.n >= 14 && !mam().called && herd.every(a => a.s.big || (a.mode === 'soak' && a.twm === 'head')) && G.last > 1.6) { mam().bank = null; G.phase = 'quake'; G.t = 0; snd.duck = .35; for (const a of herd) a.alert = 9; later(.4, () => { call(mam()); }); } }
  if (G.phase === 'niji' && ((G.t > 26 && G.idle > 6) || G.t > 80)) toFree();
  if (G.phase === 'free') { const inn = herd.filter(a => a.mode === 'soak'), out = herd.filter(a => a.mode === 'cool' || a.mode === 'exit' || a.mode === 'shake'); G.auto -= dt; if (G.kind === 'gold') setSky(G.t < 45 ? 'gold' : 'day', G.t < 45 ? 'day' : 'dusk', G.t < 45 ? smooth(0, 30, G.t) : smooth(45, 85, G.t) * .8, .4); else if (G.kind === 'dusk') setSky('dusk', 'night', smooth(12, 75, G.t) * .8, .4); else { setSky('night', 'blue', smooth(10, 60, G.t), .4); if (G.t > 40 && skyLamps.on) skyLamps.hide(); }
    if (G.auto < 0 && G.t < 62 && out.length < 5 && inn.length > 6) { G.auto = rnd(2.2, 4.6); const c = inn.filter(a => !a.s.big && a.mt > 6 && !a.drag); if (c.length) exitTo(pick(c)); }
    for (const a of herd) if (a.mode === 'cool' && !a.held) { a.coolT -= dt; if (a.coolT < 0) dip(a); }
    if (G.t > 45 && G.exits >= 5 && herd.every(a => a.mode === 'soak' && a.twm === 'head') && G.last > 1.2) { mam().spray = 2.2; snd.trumpet(); later(.9, () => { skyLamps.hide(); whiteOut(); }); G.phase = 'ready'; } }
  const m = mam(); if (m && m.spray > 0) { m.spray -= dt; m.P.tl = -1.9; if (m.mode === 'soak') { m.root.updateWorldMatrix(true, true); m.trunk[6].localToWorld(_v.set(0, -.16, 0)); for (let i = 0; i < 3; i++) fx.drop(_v.x, _v.y, _v.z, rnd(.04, .08), 5.2, 1.5); if (rnd() < dt * 30) steam.puff(_v.x + rnd(-.5, .5), _v.y + rnd(.2, 1), _v.z, .2, .7, { a: .4, g: .5 }); } }
  // ひとりで入ってしまう（さわらないとき）
  if (G.phase === 'gather' || G.phase === 'quake') { if (G.idle > 11 && G.last > 3.4) { const a = herd.find(a => a.mode === 'wait' && a.mt > 1.5); if (a) dip(a); } }
}
// ── カメラ ──
const camP = v3(0, 5.2, 11.1), camL = v3(0, 1.86, -3), tP = v3(), tL = v3(); let camK = 2, look0 = 0;
function framing(dt, snap) {
  const as = cam.aspect, w = max(1, 1.42 / as), t = U.time.value, ph = G.phase; let far = 0; if (ph === 'niji' || ph === 'ready') { tP.set(sin(t * .13) * 1.1, 4.5, 13.0); tL.set(0, 2.55, -4); camK = 1.0; } else if (ph === 'quake') { tP.set(0, 5.0, 12.0); tL.set(0, 2.0, -5); camK = 1.3; } else if (ph === 'white') { tP.set(0, 4.8, 12.3); tL.set(0, 2.1, -4); camK = 1.5; } else if (ph === 'free') { tP.set(0, 5.1, 11.8); tL.set(0, 1.75, -3.4); camK = .7; } else { tP.set(0, 5.2, 11.1); tL.set(0, 1.86, -3); camK = 1.4; }
  tP.sub(tL).multiplyScalar(w).add(tL); const k = snap ? 1 : 1 - exp(-camK * dt); camP.lerp(tP, k); camL.lerp(tL, k); quake = max(0, quake - quake * 5 * dt); cam.position.copy(camP); cam.position.x += sin(t * .23) * .07; cam.position.y += sin(t * .31) * .035 + sin(t * 47) * quake; cam.lookAt(camL); cam.updateMatrixWorld();
  sun.target.position.set(0, 0, -2.5); sun.position.set(-6.5, 10.5, 9.5); rimL.position.set(5, 8, -14);
}
// 12. 指：タップとドラッグだけ
const W = () => innerWidth, H = () => innerHeight, ray = new T.Raycaster(), ndc = new T.Vector2(), plane = new T.Plane();
const toScreen = (p, out = {}) => { _w.copy(p).project(cam); out.x = (_w.x + 1) / 2 * W(); out.y = (1 - _w.y) / 2 * H(); out.z = _w.z; return out; };
const pxAt = p => { _w.copy(p).applyMatrix4(cam.matrixWorldInverse); return H() / 2 / (Math.tan(cam.fov * PI / 360) * max(.1, -_w.z)); };
const cast3 = (x, y) => { ndc.set(x / W() * 2 - 1, 1 - y / H() * 2); ray.setFromCamera(ndc, cam); return ray.ray; };
const onY = (x, y, h, out = v3()) => { const r = cast3(x, y); plane.set(_u.set(0, 1, 0), -h); return r.intersectPlane(plane, out) || out.set(0, h, -40); };
const fingers = new Map();
function animalAt(x, y, k = 1, rub) { let best = null, bd = 1e9; for (const a of herd) { if (!a.root.visible || a.mode === 'under' || a.mode === 'enter' || a.mode === 'exit' || (rub && a.mode === 'travel')) continue; const wet = a.wet, c = _v.set(a.pos.x, a.pos.y + (wet ? 1.12 : .85) * a.size, a.pos.z), r = pxAt(c) * (wet ? .56 : .72) * a.size, s = toScreen(c.clone()), d = hypot(s.x - x, (s.y - y) * (wet ? 1 : .8)), lim = max(a.mode === 'home' ? 26 : 38, r) * k; if (d < lim && d / lim < bd) { bd = d / lim; best = a; } } return best; }
const near = (p, x, y, r, m = 36) => { const s = toScreen(p); return s.z < 1 && hypot(s.x - x, s.y - y) < max(m, pxAt(p) * r); };
function down(e) {
  e.preventDefault(); snd.wake(); G.idle = 0; demo = null; const x = e.clientX, y = e.clientY, f = { id: e.pointerId, x, y, x0: x, y0: y, kind: 'none', moved: false, t: U.time.value }; fingers.set(e.pointerId, f); try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
  if (!sponge.held && near(_u.copy(sponge.g.position).add(v3(0, .12, 0)), x, y, .5, 34)) { f.kind = 'sponge'; sponge.grab(x, y); return; }
  const a0 = animalAt(x, y); if ((!a0 || a0.mode === 'home') && (soap.hit(x, y) || crystals.hit(x, y))) return;
  const a = a0; if (a) { f.kind = 'animal'; f.a = a; a.wig.v -= 1.4; if (!a.drag && !a.held) f.can = a.mode === 'wait' || a.mode === 'cool' || (a.mode === 'soak' && !a.s.big); return; }
  for (const o of yuzu) if (near(o.m.position, x, y, .3, 24)) { f.kind = 'yuzu'; f.a = o; o.dep.v -= 3; snd.poko(1.3); WAT.splat(o.fx, o.fz, .22, -.1, .3); return; }
  touchWorld(x, y, f);
}
// 動物のほかも、さわれば何かが返ってくる
function touchWorld(x, y, f) {
  const p = v3(); for (const o of pyr.B) if (o.set && near(pyr.world(o.k), x, y, .27, 20)) { o.wig.v -= 4; o.flip.v += 9; snd.kapon(); later(.1, () => snd.voice(o.a.s.voice, 'tee')); if (o.a.wet) { o.a.wig.v -= 3; o.a.happy = 1; } return; }
  for (const o of pals.L) if (o.set && near(p.set(o.x, o.y + .28, o.z), x, y, .36, 26)) { pals.poke(o); return; }
  if (near(p.copy(shishi.g.position).add(v3(0, .6, 0)), x, y, .75)) { if (!shishi.tip) { shishi.tip = 1; shishi.v = 0; } else snd.kon(); return; }
  if (near(p.copy(snowman.g.position).add(v3(0, .95, 0)), x, y, .8)) { snowman.wig.v -= 5; snd.voice(1.5, 'tee'); for (let i = 0; i < 10; i++) fx.snow(snowman.g.position.x + rnd(-.5, .5), snowman.g.position.y + rnd(.4, 1.6), snowman.g.position.z + .4, .1, 1.2); return; }
  for (const [i, l] of lamps.P.entries()) if (near(p.copy(l.p).add(v3(0, -.5, 0)), x, y, .42, 26)) { l.sw.v += (x > toScreen(p).x ? -1 : 1) * 3; snd.lamp(i); for (let j = 0; j < 6; j++) fx.spark(l.p.x + rnd(-.3, .3), l.p.y - .5 + rnd(-.3, .3), l.p.z + .3, 0xffc27a, 1.3); if (!l.on) { l.k = 1; } return; }
  if (near(p.copy(toro.g.position).add(v3(0, 1, 0)), x, y, .7)) { toro.wig.v -= 3; snd.lamp(2); for (let j = 0; j < 8; j++) fx.spark(p.x + rnd(-.3, .3), p.y + .4 + rnd(-.2, .4), p.z + .4, 0xffc27a, 1.3); return; }
  const w = onY(x, y, 0, v3()); if (poolD(w.x, w.z) < 1.0) { f.kind = 'water'; f.lx = w.x; f.lz = w.z; WAT.splat(w.x, w.z, .26, -.22, .5); snd.poko(rnd(.8, 1.3)); snd.tink(); fx.ring(w.x, w.z, .3); steam.puff(w.x, .15, w.z, .18, .7, { a: .4, g: .7 }); return; }
  if (skyLamps.hit(x, y)) return;
  if (bow.on) { const q = bowAt(x, y); if (q != null) { f.kind = 'bow'; f.q = q; playBow(q, x, y); return; } }
  for (const o of trees) if (near(p.set(o.x, o.g.position.y + 1.5 * o.s, o.z), x, y, .85 * o.s)) { shakeTree(o); snd.tink(); return; }
  if (near(p.copy(hut.g.position).add(v3(.2, 1.3, .3)), x, y, 1.9)) { hut.sway.v += 6; hut.wig.v -= 1.2; snd.lamp(5); later(.12, () => snd.lamp(6)); return; }
  if (near(p.copy(cave.g.position).add(v3(0, 1.1, .8)), x, y, 1.7)) { cave.wig.v -= 1.5; snd.voice(.62, 'yum'); steam.puff(p.x - .4, p.y, p.z + .8, .3, .9, { vz: .8, a: .5, g: .8 }); return; }
  const o = hitGround(x, y); if (o && o.z > -34) { const k = 1 + max(0, -o.z) * .05; for (let i = 0; i < 10; i++) fx.snow(o.x + rnd(-.25, .25) * k, o.y + .1, o.z, rnd(.07, .16) * k, 1.4); for (let i = 0; i < 6; i++) fx.spark(o.x + rnd(-.4, .4) * k, o.y + rnd(.1, .6) * k, o.z + .1, pick(PASTEL), 1.1 * k); snd.fusa(.45); snd.tink(); return; }
  star(x, y);
}
function hitGround(x, y) { const r = cast3(x, y), d = r.direction, o = r.origin; let t = 4; for (let i = 0; i < 160; i++, t += .18 + t * .012) { const px = o.x + d.x * t, py = o.y + d.y * t, pz = o.z + d.z * t; if (pz < -100) return null; if (py < ground(px, pz)) return v3(px, py, pz); } return null; }
function star(x, y) { const r = cast3(x, y), p = r.origin.clone().addScaledVector(r.direction, 40), s = rnd() < .5 ? 1 : -1; snd.harp(rnd()); snd.harp(rnd()); for (let i = 0; i < 26; i++) { const u = i / 26; later(u * .5, () => fx.glow({ x: p.x + s * u * 9, y: p.y - u * u * 4, z: p.z, c: pick([0xffffff, 0xfff0b8, 0xbfe6ff]), s: 1.9 * (1 - u * .4), vx: rnd(-.3, .3), vy: -rnd(.1, .6), L: rnd(.6, 1.2), tw: 1 })); } }
function bowAt(x, y) { const r = cast3(x, y), z = bow.A.m.position.z; plane.set(_u.set(0, 0, 1), -z); const p = r.intersectPlane(plane, v3()); if (!p) return null; const dx = p.x / 1.12, dy = p.y - bow.A.m.position.y, R = hypot(dx, dy); return R > 5.4 && R < 8.7 && dy > 0 ? clamp(1 - atan2(dy, dx) / PI) : null; }
function playBow(q, x, y) { bow.touch(q); snd.harp(q); const r = cast3(x, y), p = r.origin.clone().addScaledVector(r.direction, (bow.A.m.position.z + .5 - r.origin.z) / r.direction.z); for (let i = 0; i < 5; i++) fx.spark(p.x + rnd(-.4, .4), p.y + rnd(-.4, .4), p.z, pick(PASTEL), 2.2); const L = herd.filter(a => a.wet); if (L.length) { const a = L[clamp(round(q * (L.length - 1)), 0, L.length - 1)]; a.happy = 1; a.dep.v += .6; } }
function giggle(a) {
  a.happy = 1.5; a.alert = 0; const r = a.fo && a.fo.k > .25 && !a.s.big && !a.s.tub ? 2 : G.phase === 'niji' ? 3 : (a.gig = ((a.gig || 0) + 1)) % 3; if (a.s.big || a.s.tub) later(.5, () => rinse(a)); if (a.s.big) { a.spray = 1.5; a.wig.v -= 2; snd.trumpet(); return; } if (r === 3) { const i = herd.indexOf(a); snd.note(i); a.dep.v += 1.6; a.topPos(_v); fx.notes(_v.x, _v.y + .2, _v.z, 2); WAT.splat(a.fx, a.fz, .4, -.12, .3); return; }
  snd.voice(a.s.voice, r === 1 ? 'tee' : 'yum'); a.topPos(_v); if (r === 1) { a.dep.v += 1.8; WAT.splat(a.fx, a.fz, .45, -.2, .5); fx.crown(a.fx, a.fz + .2, .25); snd.poko(1.1); fx.hearts(_v.x, _v.y + .1, _v.z, 4, .11); } else if (r === 2 && !a.s.tub) { a.dunk = 1.5; snd.poko(.8); later(.4, () => snd.poko(1)); later(.8, () => snd.poko(1.25)); } else { a.sigh = 0; fx.notes(_v.x, _v.y, _v.z, 2); } steam.burst(a.fx, a.fz, 3, .8, .5);
}
function tap(a) {
  if (a.mode === 'home') { if (a.s.big) return; if (!call(a, true)) { a.poke(); snd.voice(a.s.voice, 'hi'); } return; }
  if (a.mode === 'travel') { if (a.s.big) { a.poke(); return; } a.rush = true; a.happy = 1; snd.voice(a.s.voice, 'hi'); return; }
  if (a.mode === 'wait' || a.mode === 'cool' || a.mode === 'shake') { if (!dip(a)) { a.poke(); snd.voice(a.s.voice, 'tee'); } return; }
  if (a.mode === 'soak') { if (G.phase === 'free' && !a.s.big && a.mt > .8) { if (exitTo(a)) return; } giggle(a); return; } a.poke();
}
function move(e) {
  const f = fingers.get(e.pointerId); if (!f) return; e.preventDefault(); f.x = e.clientX; f.y = e.clientY; G.idle = 0; if (!f.moved && hypot(f.x - f.x0, f.y - f.y0) > 14) { f.moved = true;
    if (f.kind === 'animal' && f.can && !f.a.held && !f.a.drag) { const a = f.a; if (a.mode === 'soak') { f.kind = 'swim'; a.drag = { x: a.fx, z: a.fz }; a.happy = 1; const w = onY(f.x0, f.y0, .3); f.ox = a.fx - w.x; f.oz = a.fz - w.z; } else if (a.mode === 'wait' || a.mode === 'cool') { f.kind = 'hold'; a.held = f; a.hp0 = a.pos.clone(); if (a.milk) a.milk.visible = false; a.wig.t = 1; a.set('held'); snd.jump(a.s.voice); } }
    if (f.kind === 'yuzu') { f.a.drag = { x: f.a.fx, z: f.a.fz }; } }
  if (f.kind === 'sponge') { sponge.drive(f.x, f.y); return; }
  if (f.kind === 'swim' || f.kind === 'yuzu') { if (f.a.drag) { const w = onY(f.x, f.y, f.kind === 'swim' ? .3 : 0); f.a.drag.x = w.x + (f.ox || 0); f.a.drag.z = w.z + (f.oz || 0); f.out = poolD(f.a.drag.x, f.a.drag.z) > 1.16; const p = poolClamp({ x: f.a.drag.x, z: f.a.drag.z }, .97); f.a.drag.x = p.x; f.a.drag.z = p.z; if (f.kind === 'swim') f.a.happy = max(f.a.happy, .3); } }
  if (f.kind === 'water') { const w = onY(f.x, f.y, 0), d = hypot(w.x - f.lx, w.z - f.lz); if (d > .12 && poolD(w.x, w.z) < 1.02) { WAT.splat(w.x, w.z, .2, -.075, .28); f.acc = (f.acc || 0) + d; if (f.acc > .7) { f.acc = 0; snd.poko(rnd(.9, 1.5), 0, .05); fx.ring(w.x, w.z, .2); } for (const y of yuzu) { const e = hypot(y.fx - w.x, y.fz - w.z); if (e < .6) { y.vx += (w.x - f.lx) * 2.2; y.vz += (w.z - f.lz) * 2.2; } } f.lx = w.x; f.lz = w.z; } }
  if (f.kind === 'bow' && bow.on) { const q = bowAt(f.x, f.y); if (q != null && abs(q - f.q) > .07) { f.q = q; playBow(q, f.x, f.y); } }
}
function up(e, cancel) {
  const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); G.idle = 0; if (f.kind === 'animal') { if (!cancel || !f.moved) tap(f.a); return; }
  if (f.kind === 'sponge') { if (!f.moved) sponge.nudge(); sponge.drop(); return; }
  if (f.kind === 'swim') { const a = f.a; a.drag = null; if (a.slot && !cancel) { const s = a.slot; swapSlot(a); } if (f.out && G.phase === 'free' && !cancel) exitTo(a); return; } if (f.kind === 'yuzu') { f.a.drag = null; return; }
  if (f.kind === 'hold') { const a = f.a; a.held = null; if (a.mode !== 'held') return; const d = poolD(a.pos.x, a.pos.z), moved = hypot(a.pos.x - a.hp0.x, a.pos.z - a.hp0.z); if (d < 1.14 && !cancel) { const p = poolClamp({ x: a.pos.x, z: a.pos.z }, .84); a.slot = null; const s = nearestSlot(p, a); if (!s) { back(a); return; } s.who = a; a.slot = s; releaseBank(a); a.pos.x = p.x; a.pos.z = p.z; a.set('wait'); dip(a, 'drop', p); } else back(a); }
}
const nearestSlot = (p, a) => { if (a.s.big) return BIG; let b = null, bd = 1e9; for (const s of SLOTS) if (!s.who || s.who === a) { const d = hypot(s.x - p.x, s.z - p.z) + (s === SLOTS[13] && !a.s.tub ? 5 : 0); if (d < bd) { bd = d; b = s; } } return b; };
// 引っぱって動かした先に近い場所へ、居場所を入れかえる
function swapSlot(a) { if (a.s.big) return; let b = a.slot, bd = hypot(b.x - a.fx, b.z - a.fz); for (const s of SLOTS) { const d = hypot(s.x - a.fx, s.z - a.fz); if (d < bd - .2 && !(s.who && s.who.mode !== 'soak')) { bd = d; b = s; } } if (b !== a.slot) { const o = b.who, s0 = a.slot; s0.who = o; if (o) o.slot = s0; b.who = a; a.slot = b; } }
function back(a) { const b = a.bank || freeBank(a) || BANK[6], p = a.pos.clone(), q = v3(b.x, ground(b.x, b.z), b.z); b.who = a; a.bank = b; a.back = 1; tween(.42, k => { if (a.mode !== 'held') return; a.pos.lerpVectors(p, q, inOut(k)); a.pos.y += sin(k * PI) * .4; }, () => { a.back = 0; if (a.mode === 'held') { a.set('wait'); a.wig.v -= 3; a.kick(); snd.step(1); } }); }
function dragStep(dt) { for (const f of fingers.values()) if (f.kind === 'hold' && f.a.mode === 'held') { const a = f.a, w = onY(f.x, f.y, .9, v3()); w.z = clamp(w.z, -7.2, 1.6); w.x = clamp(w.x, -6.6, 6.6); const px = a.pos.x; a.pos.x = damp(a.pos.x, w.x, 14, dt); a.pos.z = damp(a.pos.z, w.z, 14, dt); a.pos.y = damp(a.pos.y, max(.75, ground(a.pos.x, a.pos.z) + .55), 10, dt); a.hvx = damp(a.hvx || 0, (a.pos.x - px) / max(dt, .004), 9, dt); if (rnd() < dt * 5 && poolD(a.pos.x, a.pos.z) < 1) steam.puff(a.pos.x, .1, a.pos.z, .15, .4, { a: .3 }); } }
canvas.addEventListener('pointerdown', down, { passive: false }); canvas.addEventListener('pointermove', move, { passive: false }); canvas.addEventListener('pointerup', e => up(e)); canvas.addEventListener('pointercancel', e => up(e, true));
for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'dblclick', 'contextmenu', 'selectstart']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
for (const n of ['pointerup', 'touchend', 'click']) addEventListener(n, () => snd.wake());
document.addEventListener('visibilitychange', () => document.hidden ? snd.sleep() : snd.on && snd.wake());

// 13. ほうっておくと、白い手がお手本を見せる（しばらくすると本当に入る）
let demo = null, demoCd = 0;
function handAt(p, press) { _v.copy(p).applyMatrix4(cam.matrixWorldInverse); const k = 1.9 / max(.5, -_v.z); hand.m.position.set(_v.x * k + .0075, _v.y * k - .03 - .014 * (1 - press), 0); hand.m.scale.setScalar(.1 * (1 - .1 * press)); hand.m.rotation.set(-.25, -.15, .12); }
function demoStep(dt) {
  if (!fingers.size) G.idle += dt; demoCd -= dt; if (!demo && G.idle > 5 && demoCd <= 0) { let a = null; if (G.phase === 'gather' || G.phase === 'quake') a = herd.find(a => a.mode === 'wait' && a.mt > .8); else if (G.phase === 'free') a = herd.find(a => a.mode === 'cool') || null; if (a) demo = { a, t: 0, d: 1.5 }; }
  let on = 0; if (demo) { const o = demo, a = o.a; o.t += dt; const u = o.t / o.d; if (a.mode !== 'wait' && a.mode !== 'cool' && u < .45) { demo = null; } else { on = smooth(0, .15, u) * smooth(1, .86, u); if (!o.p) o.p = v3(a.pos.x, a.pos.y + .75 * a.size, a.pos.z + .5); handAt(o.p, smooth(.42, .5, u) * smooth(.66, .56, u)); if (u > .5 && !o.did) { o.did = 1; a.wig.v -= 2; if (G.idle > 9 && G.phase !== 'free') dip(a); } if (u >= 1) { demo = null; demoCd = 1.6; } } }
  hand.a = damp(hand.a, on, 14, dt); hand.m.visible = hand.a > .02; hand.m.material.opacity = hand.a;
}
// 14. まわす
const lookP = v3();
function step(dt) {
  U.time.value += dt; runJobs(dt); dragStep(dt); demoStep(dt); director(dt); floatStep(dt); WAT.step(dt);
  const news = herd.find(a => a.mode === 'enter') || (G.phase === 'quake' ? mam() : null) || herd.find(a => a.mode === 'travel' && a.pos.z > -9);
  for (const a of herd) { const m = a.mode; if (SING.on && G.t < 6 && a.wet) a.look = lookP.set(0, 6, -9); else if (m === 'wait') a.look = news && news !== a && news.mode === 'enter' ? news.pos : cam.position; else if (m === 'soak') a.look = news && a.alert > 0 ? (news === a ? null : news.pos) : (a.relax < .4 || a.alert > 0) ? cam.position : null; else if (m === 'cool') a.look = cam.position; else a.look = null; a.update(dt); }
  if (news && news.mode === 'enter' && news.mt < .1) for (const o of herd) if (o.wet && rnd() < .5) o.alert = max(o.alert, 1.5);
  steam.clear.length = 0; for (const a of herd) if (a.pos.z < -3 && a.root.visible && ['wait', 'cool', 'shake', 'travel'].includes(a.mode) && a.pos.z > -16) steam.clear.push({ x: a.pos.x, z: a.pos.z, r: a.s.big ? 1.5 : .55, k: a.s.big ? .12 : .3 });
  steam.step(dt); bow.step(dt); flakes.step(dt); fx.step(dt); pyr.step(dt); soap.step(dt); foamStep(dt); sponge.step(dt); pals.step(dt); skyLamps.step(dt); crystals.step(dt); wishStep(dt); worldStep(dt); skyStep(dt); framing(dt); snd.tick();
}
let pr = min(devicePixelRatio || 1, 2);
/* 動きが重いときだけ、細かさ→影の順にそっと軽くする。軽くしても速くならないなら（省電力で30コマ止まりなど）、細かさは元に戻す */
function makeTuner(top, setPr, halfShadow) {
  let cur = top, n = 0, sum = 0, slow = 0, skip = 30, before = 0, done = false;
  return raw => {
    if (done || raw >= .2) return; if (skip-- > 0) return; sum += raw; if (++n < 60) return; const avg = sum / n; n = sum = 0;
    if (before) { if (avg > before * .93) { done = true; setPr(cur = top); if (avg > .036) halfShadow(); return; } before = 0; }
    slow = avg > .0205 ? slow + 1 : 0; if (slow < 3) return; slow = 0;
    if (cur > 1) { if (cur === top) before = avg; cur = max(1, cur - (cur === top ? .5 : .25)); setPr(cur); skip = 20; } else { halfShadow(); done = true; }
  };
}
let shadowTick = -1; const tune = makeTuner(pr, v => { pr = v; resize(); }, () => { renderer.shadowMap.autoUpdate = false; shadowTick = 0; });
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const k = h * pr / (2 * Math.tan(cam.fov * PI / 360)); fx.pm.uniforms.H.value = k; flakes.u.H.value = k; veilU.as.value = w / h; }
addEventListener('resize', resize); addEventListener('orientationchange', () => setTimeout(resize, 250));
resize();
let last = 0, running = true;
function frame(t) { if (running) requestAnimationFrame(frame); const raw = (t - last) / 1000 || .016; last = t; step(clamp(raw, .001, .05)); if (shadowTick >= 0) renderer.shadowMap.needsUpdate = !(shadowTick++ & 1); renderer.render(scene, cam); tune(raw); }
// はじまり：いちばん乗りのさるが、もう岸で待っている
for (const [id] of CAST) { speciesGeo(id); iconOf(id); await new Promise(r => setTimeout(r)); }
cast(); if (!window.__fixed) { const s = seed; seed = (random() * 4294967295) >>> 0; shuffle(order); seed = s; } { const a = by.monkey, b = BANK[0]; b.who = a; a.bank = b; a.called = 1; a.pos.set(b.x, ground(b.x, b.z), b.z); a.yaw = a.yawT = .4; a.set('wait'); }
if (window.__bake) window.__bake.list = [...geoNo.keys()]; const aoDone = shadeCorners();
lamps.light(1); steam.level = .1; steam.target = .06; for (let i = 0; i < 90; i++) steam.step(1 / 20); setSky('blue', 'pre', 0, 1); framing(0, true);
{ // 山場で使う質感も、幕のうらで先に準備しておく
  const w = group(scene), g = PRIM.ico.clone(); g.setAttribute('color', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); for (const m of [...Object.values(M), goldMat, clothMat]) { const q = new T.Mesh(g, m); q.castShadow = q.receiveShadow = true; w.add(q); } w.position.set(0, -3, 0); const hid = [bow.A.m, bow.B.m, fogVeil, by.mammoth.root, ...wishes, hand.m, ...soapWarm()]; const was = hid.map(o => o.visible); hid.forEach(o => o.visible = true); fx.confetti(0, -9, 0, 1, 1); renderer.compile(scene, cam); step(1 / 60); hid.forEach(o => o.visible = true); renderer.render(scene, cam); hid.forEach((o, i) => o.visible = was[i]); scene.remove(w); }
step(1 / 60); renderer.render(scene, cam);
const veil = document.getElementById('veil'); veil.classList.add('off'); setTimeout(() => veil.remove(), 1000);
last = performance.now(); requestAnimationFrame(frame);
window.__n04 = { bootMs: performance.now(), sculptNo, baked: !!BIN, aoDone, world, terrain, rocks, spring, geoList: [...geoNo.keys()], G, step, render: () => renderer.render(scene, cam), stop() { running = false; }, go() { running = true; last = performance.now(); requestAnimationFrame(frame); }, herd, by, cam, toScreen, snd, steam, WAT, bow, flakes, pyr, soap, sponge, pals, skyLamps, crystals, foamUp, rinse, order, renderer, scene, v3, BANK, SLOTS, yuzu, dip, call, exitTo, setSky, whiteOut, framing, Animal, SPEC, trees, lamps, fogVeil, veilU, toFree, camP, camL, poolD, ground, wishes, sun, hemi };
})();
