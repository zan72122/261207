// bear.cpp — sculpts the sleeping white bear as one smooth solid (distance field), meshes it, plants solid fur tufts on it and bakes soft shade + sun shade.
// g++ -O3 -march=native -fopenmp bear.cpp -o bear && ./bear OUTDIR
// Local frame: +x = where the bear's body points, +y = up, +z = the bear's right. The viewer stands on the -z side. 1 unit is about a paw's width (130 m in the game).
#include <cstdio>
#include <cmath>
#include <cstdlib>
#include <vector>
#include <string>
#include <random>
#include <unordered_map>
#include <algorithm>
#include <cstdint>
using namespace std; typedef float F;
struct V { F x, y, z; V operator+(V o) const { return {x + o.x, y + o.y, z + o.z}; } V operator-(V o) const { return {x - o.x, y - o.y, z - o.z}; } V operator*(F s) const { return {x * s, y * s, z * s}; } V operator*(V o) const { return {x * o.x, y * o.y, z * o.z}; } V operator/(V o) const { return {x / o.x, y / o.y, z / o.z}; } };
static F dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; } static F len(V a) { return sqrtf(dot(a, a)); } static V nrm(V a) { F l = len(a); return l > 1e-12f ? a * (1 / l) : V{0, 1, 0}; } static V cross(V a, V b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static F clampf(F x, F a, F b) { return x < a ? a : x > b ? b : x; } static F ss(F a, F b, F x) { x = clampf((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); } static F mixf(F a, F b, F t) { return a + (b - a) * t; } static V mixv(V a, V b, F t) { return a + (b - a) * t; }
struct M { V a, b, c; V mul(V p) const { return a * p.x + b * p.y + c * p.z; } V inv(V p) const { return {dot(a, p), dot(b, p), dot(c, p)}; } }; // columns
static M eul(F yaw, F pitch, F roll) { // yaw about y, pitch about z (nose up +), roll about x
  F cy = cosf(yaw), sy = sinf(yaw), cp = cosf(pitch), sp = sinf(pitch), cr = cosf(roll), sr = sinf(roll);
  auto R = [&](V p) { V q{p.x, p.y * cr - p.z * sr, p.y * sr + p.z * cr}; q = {q.x * cp - q.y * sp, q.x * sp + q.y * cp, q.z}; return V{q.x * cy + q.z * sy, q.y, -q.x * sy + q.z * cy}; }; return {R({1, 0, 0}), R({0, 1, 0}), R({0, 0, 1})}; }
static F ell(V p, V c, V r) { p = p - c; V q = p / r; F k0 = len(q), k1 = len(q / r); return k1 < 1e-9f ? -min(r.x, min(r.y, r.z)) : k0 * (k0 - 1) / k1; }
static F ellR(V p, V c, V r, const M &m) { return ell(m.inv(p - c), {0, 0, 0}, r); }
static F rcone(V p, V a, V b, F r1, F r2) { V ba = b - a; F l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2; V pa = p - a; F y = dot(pa, ba), z = y - l2; V q = pa * l2 - ba * y; F x2 = dot(q, q), y2 = y * y * l2, z2 = z * z * l2; F k = (rr > 0 ? 1.f : rr < 0 ? -1.f : 0.f) * rr * rr * x2; if ((z > 0 ? 1.f : -1.f) * a2 * z2 > k) return sqrtf(x2 + z2) * il2 - r2; if ((y > 0 ? 1.f : -1.f) * a2 * y2 < k) return sqrtf(x2 + y2) * il2 - r1; return (sqrtf(x2 * a2 * il2) + y * rr) * il2 - r1; }
static F smin(F a, F b, F k) { F h = max(k - fabsf(a - b), 0.f) / k; return min(a, b) - h * h * k * .25f; } static F smax(F a, F b, F k) { return -smin(-a, -b, k); }
static uint32_t hs(int x, int y, int z) { uint32_t h = x * 374761393u + y * 668265263u + z * 2147483647u; h = (h ^ (h >> 13)) * 1274126177u; return h ^ (h >> 16); } static F hf(int x, int y, int z) { return (hs(x, y, z) & 0xffffff) / 16777215.f; }
static F noise(V p) { int x = (int)floorf(p.x), y = (int)floorf(p.y), z = (int)floorf(p.z); F fx = p.x - x, fy = p.y - y, fz = p.z - z; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz); auto L = [&](int k) { return mixf(mixf(hf(x, y, z + k), hf(x + 1, y, z + k), fx), mixf(hf(x, y + 1, z + k), hf(x + 1, y + 1, z + k), fx), fy); }; return mixf(L(0), L(1), fz); }
// ------------------------------------------------------------------ pose
static const F RAD = 3.14159265f / 180;
static const V HC{6.75f, 4.05f, -1.55f}; static const F HS = 1.20f; static const M HM = eul(42 * RAD, -21 * RAD, -6 * RAD); // the head: turned towards the viewer, chin on the paws, a little tilted
static const V EARL{-.42f, 1.72f, -1.62f}, EARR{-.42f, 1.72f, 1.62f}; static const M EML = eul(24 * RAD, 10 * RAD, -26 * RAD), EMR = eul(-24 * RAD, 10 * RAD, 26 * RAD); static const F ER = .92f;
static const V EYEL{1.78f, .36f, -1.02f}, EYER{1.78f, .36f, 1.02f};
static V toHead(V p) { return HM.inv(p - HC) * (1 / HS); }
struct Parts { F torso, limbs, head, earL, earR, jaw, muz; };
static F torsoD(V p) { F d = ell(p, {1.5f, 3.5f, .2f}, {4.1f, 3.9f, 3.8f}); d = smin(d, ell(p, {-2.2f, 4.7f, .4f}, {5.0f, 5.3f, 4.6f}), 1.6f); d = smin(d, ell(p, {-5.8f, 4.1f, .2f}, {4.1f, 4.4f, 4.2f}), 1.4f); d = smin(d, rcone(p, {2.6f, 3.9f, 0}, {5.6f, 3.6f, -.75f}, 3.0f, 2.35f), 1.5f); d = smin(d, ell(p, {-9.8f, 3.0f, -.5f}, {.95f, .75f, .8f}), .6f); return d; }
static F pawD(V p, V c, F yaw, F s) { M m = eul(yaw, 0, 0); V q = m.inv(p - c) * (1 / s); F d = ell(q, {0, 0, 0}, {1.35f, .95f, 1.22f}); for (int i = 0; i < 4; i++) { F a = (i - 1.5f); d = smin(d, ell(q, {.98f - .10f * a * a, -.10f, a * .60f}, {.62f, .66f, .40f}), .16f); } return d * s; }
static F limbsD(V p) {
  F d = smin(ell(p, {2.7f, 2.9f, -2.55f}, {2.35f, 2.5f, 1.65f}), rcone(p, {1.6f, 1.35f, -3.95f}, {5.6f, .95f, -4.35f}, 1.45f, 1.08f), .9f); d = smin(d, pawD(p, {7.05f, .85f, -4.45f}, 6 * RAD, .98f), .45f);
  F e = smin(ell(p, {2.7f, 2.9f, 2.5f}, {2.35f, 2.5f, 1.7f}), rcone(p, {2.6f, 1.3f, 3.2f}, {7.3f, .95f, 1.55f}, 1.4f, 1.05f), .9f); e = smin(e, pawD(p, {8.6f, .85f, 1.05f}, 20 * RAD, .98f), .45f); d = min(d, e);
  F h = smin(ell(p, {-4.9f, 2.55f, -3.15f}, {3.05f, 2.65f, 1.85f}), rcone(p, {-6.0f, .9f, -4.5f}, {-3.0f, .85f, -5.05f}, 1.0f, .95f), .8f); h = smin(h, pawD(p, {-1.75f, .85f, -5.2f}, 8 * RAD, .90f), .4f); return min(d, h); }
static F earD(V h, int s) { const V c = s < 0 ? EARL : EARR; const M &m = s < 0 ? EML : EMR; V q = m.inv(h - c); F d = ell(q, {0, 0, 0}, {.46f, ER, ER}); return smax(d, -ell(q, {.50f, .04f, 0}, {.50f, .66f, .66f}), .16f); }
static F skullD(V h) {
  V a{h.x, h.y, fabsf(h.z)}; F d = ell(a, {-.15f, .20f, 0}, {2.25f, 2.02f, 2.32f}); d = smin(d, ell(a, {.55f, .72f, 0}, {1.55f, 1.35f, 1.62f}), .5f); d = smin(d, ell(a, {.25f, -.72f, 1.28f}, {1.62f, 1.30f, 1.28f}), .7f); // skull, forehead, cheeks
  F eye = ell(a, {1.70f, .40f, 1.02f}, {.55f, .50f, .55f}); d = smax(d, -(eye + .06f), .60f); d = smin(d, ell(a, {1.46f, .36f, 1.0f}, {.50f, .46f, .54f}), .30f); // a soft hollow with the closed lid resting in it
  return d; }
static F muzzleD(V h) { V a{h.x, h.y, fabsf(h.z)}; F d = ell(a, {1.80f, -.48f, 0}, {1.50f, .94f, 1.22f}); d = smin(d, ell(a, {2.58f, -.66f, .44f}, {.74f, .60f, .70f}), .35f); d = smin(d, rcone(a, {1.1f, .32f, 0}, {2.75f, .0f, 0}, .88f, .48f), .45f); F mouth = ell(a, {2.0f, -1.42f, 0}, {1.55f, .55f, .90f}); d = smax(d, -mouth, .10f); return d; }
static F jawD(V h) { V a{h.x, h.y, fabsf(h.z)}; F d = ell(a, {1.45f, -1.18f, 0}, {1.38f, .44f, .84f}); d = smin(d, ell(a, {.4f, -1.55f, 0}, {1.5f, .75f, 1.3f}), .5f); return d; }
static F noseD(V h) { V a{h.x, h.y, fabsf(h.z)}; F d = ell(a, {3.10f, .04f, .0f}, {.36f, .31f, .54f}); d = smin(d, ell(a, {3.14f, -.20f, 0}, {.30f, .26f, .30f}), .24f); d = smax(d, -ell(a, {3.42f, -.05f, .25f}, {.13f, .08f, .115f}), .07f); return d; }
static Parts parts(V p) { V h = toHead(p); Parts o; o.torso = torsoD(p); o.limbs = limbsD(p); F sk = skullD(h), mz = muzzleD(h); o.head = smin(sk, mz, .42f) * HS; o.muz = mz * HS; o.earL = earD(h, -1) * HS; o.earR = earD(h, 1) * HS; o.jaw = jawD(h) * HS; return o; }
static F rough(V p) { return 0; }
static F body(V p, const Parts &q) { F d = smin(q.torso, q.limbs, .55f); F h = smin(q.head, min(q.earL, q.earR), .28f); return min(min(smin(q.torso, h, .75f), d), smin(h, q.limbs, .10f)); }
static F SDF(V p) { Parts q = parts(p); return min(body(p, q), q.jaw); } // for shade
static F upper(V p) { Parts q = parts(p); F d = body(p, q); return max(d, -(p.y + .6f)); }
static F jawS(V p) { return jawD(toHead(p)) * HS; }
static F noseS(V p) { return noseD(toHead(p)) * HS; }
static F tongueS(V p) { V h = toHead(p); return ell(h, {1.85f, -.98f, 0}, {1.0f, .16f, .60f}) * HS; }
template <class D> static V grad(D f, V p, F e = .012f) { return nrm({f(p + V{e, 0, 0}) - f(p - V{e, 0, 0}), f(p + V{0, e, 0}) - f(p - V{0, e, 0}), f(p + V{0, 0, e}) - f(p - V{0, 0, e})}); }
// ------------------------------------------------------------------ surface nets
struct Mesh { vector<V> p, n; vector<uint32_t> i; };
template <class D> static Mesh nets(D f, V lo, V hi, F s) {
  int nx = (int)ceilf((hi.x - lo.x) / s) + 1, ny = (int)ceilf((hi.y - lo.y) / s) + 1, nz = (int)ceilf((hi.z - lo.z) / s) + 1; vector<F> g((size_t)nx * ny * nz); auto G = [&](int x, int y, int z) -> F & { return g[((size_t)z * ny + y) * nx + x]; };
  const int B = 8;
#pragma omp parallel for collapse(2) schedule(dynamic)
  for (int bz = 0; bz < nz; bz += B) for (int by = 0; by < ny; by += B) for (int bx = 0; bx < nx; bx += B) { V c = lo + V{(bx + B * .5f) * s, (by + B * .5f) * s, (bz + B * .5f) * s}; F d = f(c); bool far = fabsf(d) > B * s * 1.6f + .5f; for (int z = bz; z < min(nz, bz + B); z++) for (int y = by; y < min(ny, by + B); y++) for (int x = bx; x < min(nx, bx + B); x++) G(x, y, z) = far ? d : f(lo + V{x * s, y * s, z * s}); }
  Mesh m; vector<int> id((size_t)nx * ny * nz, -1); auto K = [&](int x, int y, int z) { return ((size_t)z * ny + y) * nx + x; };
  for (int z = 0; z < nz - 1; z++) for (int y = 0; y < ny - 1; y++) for (int x = 0; x < nx - 1; x++) { F v[8]; int neg = 0; for (int k = 0; k < 8; k++) { v[k] = G(x + (k & 1), y + ((k >> 1) & 1), z + (k >> 2)); neg += v[k] < 0; } if (!neg || neg == 8) continue; V a{0, 0, 0}; int c = 0; for (int e = 0; e < 12; e++) { static const int E[12][2] = {{0, 1}, {2, 3}, {4, 5}, {6, 7}, {0, 2}, {1, 3}, {4, 6}, {5, 7}, {0, 4}, {1, 5}, {2, 6}, {3, 7}}; int i = E[e][0], j = E[e][1]; if ((v[i] < 0) == (v[j] < 0)) continue; F t = v[i] / (v[i] - v[j]); V p{(F)(i & 1), (F)((i >> 1) & 1), (F)(i >> 2)}, q{(F)(j & 1), (F)((j >> 1) & 1), (F)(j >> 2)}; a = a + mixv(p, q, t); c++; } a = a * (1.f / c); id[K(x, y, z)] = m.p.size(); m.p.push_back(lo + V{(x + a.x) * s, (y + a.y) * s, (z + a.z) * s}); }
  auto quad = [&](int a, int b, int c, int d, bool fl) { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (fl) swap(b, d); for (int q : {a, b, c, a, c, d}) m.i.push_back(q); };
  for (int z = 1; z < nz - 1; z++) for (int y = 1; y < ny - 1; y++) for (int x = 1; x < nx - 1; x++) { bool s0 = G(x, y, z) < 0; if (s0 != (G(x + 1, y, z) < 0)) quad(id[K(x, y - 1, z - 1)], id[K(x, y, z - 1)], id[K(x, y, z)], id[K(x, y - 1, z)], !s0); if (s0 != (G(x, y + 1, z) < 0)) quad(id[K(x - 1, y, z - 1)], id[K(x - 1, y, z)], id[K(x, y, z)], id[K(x, y, z - 1)], !s0); if (s0 != (G(x, y, z + 1) < 0)) quad(id[K(x - 1, y - 1, z)], id[K(x, y - 1, z)], id[K(x, y, z)], id[K(x - 1, y, z)], !s0); }
  m.n.resize(m.p.size());
#pragma omp parallel for schedule(static, 512)
  for (size_t i = 0; i < m.p.size(); i++) { for (int k = 0; k < 2; k++) { F d = f(m.p[i]); V n = grad(f, m.p[i]); m.p[i] = m.p[i] - n * clampf(d, -s * .5f, s * .5f); } m.n[i] = grad(f, m.p[i], .03f); }
  return m; }
// ------------------------------------------------------------------ shade
static vector<V> DIRS; static void mkdirs(int n) { for (int i = 0; i < n; i++) { F y = (i + .5f) / n, a = i * 2.399963f, r = sqrtf(1 - y * y); DIRS.push_back({cosf(a) * r, y, sinf(a) * r}); } }
static F GROUND = .15f; static V SUNL; // sun in the local frame, given on the command line
static F scene(V p) { return min(SDF(p), p.y - GROUND); }
static F ao(V p, V n) { V t = fabsf(n.y) < .9f ? nrm(cross(n, {0, 1, 0})) : V{1, 0, 0}, b = cross(n, t); F s = 0, w = 0; for (V d : DIRS) { V r = t * d.x + n * d.y + b * d.z; F vis = 1, x = .10f; for (int k = 0; k < 11 && x < 5.5f; k++) { F h = scene(p + n * .03f + r * x); if (h < .01f) { vis = min(vis, ss(1.5f, 5.5f, x)); break; } vis = min(vis, max(ss(1.5f, 5.5f, x), clampf(5 * h / x, 0, 1))); x += max(h, .08f); } s += vis * d.y; w += d.y; } return s / w; }
static F sun(V p, V n) { F vis = 1, x = .15f; for (int k = 0; k < 40 && x < 16; k++) { F h = scene(p + n * .05f + SUNL * x); if (h < .005f) return 0; vis = min(vis, clampf(9 * h / x, 0, 1)); x += clampf(h, .05f, .8f); } return vis; }
// which way the hair lies: away from the nose on the head, backwards and down on the body, along the limbs
static V flow(V p, V n, const Parts &q) {
  V h = toHead(p); V hd = nrm(h - V{3.2f, .15f, 0}); hd = nrm(hd + V{0, h.y < .1f ? -.35f : .05f, (h.z > 0 ? .30f : -.30f) * ss(1.6f, -.4f, h.x)}); V fh = HM.mul(hd);
  if (min(q.earL, q.earR) < .12f) { int s = q.earL < q.earR ? -1 : 1; V c = s < 0 ? EARL : EARR; V e = nrm(h - (c + V{.1f, -.55f, 0})); fh = HM.mul(e); }
  V fb = nrm({-1.f, -.42f - .5f * ss(4.5f, 1.5f, p.y), p.z < 0 ? -.12f : .12f}); V fl = nrm({p.x > -.2f || p.z < -4.0f ? .72f : -.3f, -.75f, p.z < 0 ? -.30f : .30f}); if (p.x > 5.4f || p.x < -.6f) fl = nrm({.85f, -.45f, p.z < -4 ? -.4f : .2f});
  F wl = clampf(.5f + (q.torso - q.limbs) / 1.0f, 0, 1); V b = nrm(mixv(fb, fl, wl)); F wh = clampf(.5f + (min(q.torso, q.limbs) - min(q.head, min(min(q.earL, q.earR), q.jaw))) / 1.2f, 0, 1); V f = nrm(mixv(b, fh, wh));
  V j{noise(p * 1.3f) - .5f, noise(p * 1.3f + V{9, 3, 1}) - .5f, noise(p * 1.3f + V{4, 7, 2}) - .5f}; f = nrm(f + j * .75f); f = f - n * dot(f, n); return nrm(f); }
struct W { F head, jaw, ear, muz; };
static W weights(V p, const Parts &q) { W w; F hd = min(q.head, min(q.earL, q.earR)); w.head = ss(-.95f, .85f, q.torso - hd); if (q.limbs < hd - .02f) w.head = 0; w.jaw = 0; F e = min(q.earL, q.earR); V h = toHead(p); const V c = h.z < 0 ? EARL : EARR; F up = dot((h.z < 0 ? EML : EMR).inv(h - c), {0, 1, 0}); w.ear = e < q.head + .35f ? ss(-.75f, .10f, up) * ss(.25f, -.05f, e) : 0; w.muz = ss(1.2f, 2.9f, h.x) * ss(.5f, 0, q.muz); return w; }
// ------------------------------------------------------------------ output
static void wr(const string &f, const void *d, size_t n) { FILE *o = fopen(f.c_str(), "wb"); fwrite(d, 1, n, o); fclose(o); }
int main(int c, char **v) {
  string out = v[1]; SUNL = c > 4 ? nrm({(F)atof(v[2]), (F)atof(v[3]), (F)atof(v[4])}) : nrm({.3f, .3f, -.9f}); V EYE = c > 7 ? V{(F)atof(v[5]), (F)atof(v[6]), (F)atof(v[7])} : V{8, 0, -13}; F DENS = c > 8 ? atof(v[8]) : 1; F q = c > 9 ? atof(v[9]) : 1; mkdirs(q < 1 ? 14 : 40);
  auto dump = [&](const char *name, Mesh &m, int kind) { size_t N = m.p.size(); vector<F> o(N * 16);
#pragma omp parallel for schedule(dynamic, 256)
    for (size_t i = 0; i < N; i++) { V p = m.p[i], n = m.n[i]; Parts q = parts(p); W w = weights(p, q); if (kind == 1) w = {1, ss(-.6f, 1.2f, toHead(p).x), 0, 0}; if (kind == 2) w = {1, 0, 0, 1}; if (kind == 3) w = {1, .9f, 0, 0}; V f = flow(p, n, q); F a = ao(p, n), s = sun(p, n); F r[16] = {p.x, p.y, p.z, n.x, n.y, n.z, w.head, w.jaw, w.ear, w.muz, a, s, f.x, f.y, f.z, 0}; copy(r, r + 16, &o[i * 16]); }
    wr(out + "/" + name + ".v", o.data(), o.size() * 4); wr(out + "/" + name + ".i", m.i.data(), m.i.size() * 4); printf("%s verts %zu tris %zu\n", name, N, m.i.size() / 3); };
  F st = q < 1 ? .11f : .07f; Mesh up = nets(upper, {-12, -.7f, -7.5f}, {11.5f, 11.f, 6.5f}, st); { V a = HM.mul(V{0, 0, 0}) + HC; (void)a; }
  V hb = HC + HM.mul(V{1.6f, -1.2f, 0}) * HS; Mesh jw = nets(jawS, hb - V{3.2f, 1.9f, 3.2f}, hb + V{3.2f, 1.9f, 3.2f}, .06f); V nb = HC + HM.mul(V{3.15f, 0, 0}) * HS; Mesh ns = nets(noseS, nb - V{.95f, .8f, .95f}, nb + V{.95f, .8f, .95f}, .028f); V tb = HC + HM.mul(V{1.95f, -1.0f, 0}) * HS; Mesh tg = nets(tongueS, tb - V{1.7f, .8f, 1.7f}, tb + V{1.7f, .8f, 1.7f}, .06f);
  dump("body", up, 0); dump("jaw", jw, 1); dump("nose", ns, 2); dump("tongue", tg, 3);
  // tufts: dart throwing on the triangles that can be seen
  struct T { V p, n, f; F L, w, r, a, s; W k; }; vector<T> ts; mt19937 rng(7); uniform_real_distribution<F> U(0, 1);
  auto plant = [&](Mesh &m, bool jaw) { vector<double> cdf; double A = 0; for (size_t t = 0; t < m.i.size(); t += 3) { V a = m.p[m.i[t]], b = m.p[m.i[t + 1]], d = m.p[m.i[t + 2]]; A += .5 * len(cross(b - a, d - a)); cdf.push_back(A); }
    F cell = .42f; unordered_map<int64_t, vector<int>> H; auto key = [&](V p, int i, int j, int k) { return ((int64_t)((int)floorf(p.x / cell) + i + 512) << 40) | ((int64_t)((int)floorf(p.y / cell) + j + 512) << 20) | (int64_t)((int)floorf(p.z / cell) + k + 512); }; vector<F> rad; vector<V> pts;
    int want = (int)(A * 620 * DENS); for (int it = 0; it < want; it++) { double u = U(rng) * A; size_t t = lower_bound(cdf.begin(), cdf.end(), u) - cdf.begin(); if (t >= cdf.size()) continue; F r1 = sqrtf(U(rng)), r2 = U(rng); V a = m.p[m.i[t * 3]], b = m.p[m.i[t * 3 + 1]], d = m.p[m.i[t * 3 + 2]]; V p = a * (1 - r1) + b * (r1 * (1 - r2)) + d * (r1 * r2); if (p.y < -.05f) continue; V n = jaw ? grad(jawS, p, .03f) : grad(upper, p, .03f); V toE = nrm(EYE - p); if (dot(n, toE) < -.42f) continue;
      Parts q = parts(p); V h = toHead(p); F hd = min(q.head, min(q.earL, q.earR)); F wh = jaw ? 1 : clampf(.5f + (min(q.torso, q.limbs) - hd) / 1.6f, 0, 1); F e = min(q.earL, q.earR);
      F sz = mixf(1.0f, .50f, wh); F L = mixf(.80f, .42f, wh); if (wh > .5f) { F fr = ss(.6f, 2.4f, h.x); L = mixf(L, .15f, fr); sz = mixf(sz, .31f, fr); F ck = ss(.5f, 1.4f, fabsf(h.z)) * ss(.4f, -.8f, h.y) * ss(1.7f, .4f, h.x); L = mixf(L, .52f, ck); sz = mixf(sz, .62f, ck); if (e < .16f) { V c = h.z < 0 ? EARL : EARR; V l = (h.z < 0 ? EML : EMR).inv(h - c); bool inner = l.x > .02f && l.y * l.y + l.z * l.z < .42f; L = inner ? .30f : .36f; sz = inner ? .36f : .36f; } }
      F lm = clampf(.5f + (q.torso - q.limbs) / 1.0f, 0, 1) * (1 - wh); L = mixf(L, .56f, lm); sz = mixf(sz, .74f, lm); if (p.y < 2.0f && lm > .5f) { F fx = max(ss(5.6f, 6.6f, p.x), ss(-3.2f, -2.4f, p.x) * ss(-4.2f, -4.6f, p.z)); L *= mixf(.80f, .42f, fx); sz *= mixf(.85f, .60f, fx); if (fx > .15f + .45f * U(rng)) continue; }
      if (jaw) { F mfront = ss(.6f, 1.8f, h.x); L = mixf(.42f, .08f, mfront); sz = mixf(.5f, .26f, mfront); if (h.y > -1.22f && h.x > .7f) continue; }
      if (!jaw) { for (V E : {EYEL, EYER}) { V d = h - E; F dz = fabsf(h.z) - fabsf(E.z); if (h.z * E.z < 0) continue; F rz = dz < 0 ? .74f : .52f; F el = sqrtf(dz * dz / (rz * rz) + (d.y + .03f) * (d.y + .03f) / (.32f * .32f)); el = sqrtf(el * el + (h.x > 2.55f ? 9 * (h.x - 2.55f) * (h.x - 2.55f) : 0)); if (h.x > .7f && el < 1.0f) goto skip; if (h.x > .7f && el < 2.f) { L = min(L, .13f); sz = min(sz, .25f); } } { F lip = ss(-.55f, -.95f, h.y) * ss(.5f, 1.1f, h.x) * ss(1.9f, 1.3f, fabsf(h.z)) * (wh > .5f ? 1.f : 0.f); L = mixf(L, .07f, lip); sz = mixf(sz, .26f, lip); } if (noseS(p) < .035f) continue; if (h.x > 1.0f && h.y < -.95f && fabsf(h.z) < 1.0f && jawS(p) < .5f && muzzleD(h) < .05f && n.y < -.3f) continue; if (h.x > .4f && e >= .16f && fabsf(h.z) < 1.0f && ell(h, {2.0f, -1.42f, 0}, {1.55f, .55f, .90f}) < .04f) continue; { V nh = HM.inv(n), g = h - V{2.0f, -1.42f, 0}; g = {g.x / 2.4f, g.y / .30f, g.z / .81f}; if (h.x > .2f && ell(h, {2.0f, -1.42f, 0}, {1.55f, .55f, .90f}) < .22f && dot(nh, g) < 0) continue; } }
      { F rd = .134f * sz; bool ok = true; for (int i = -1; i <= 1 && ok; i++) for (int j = -1; j <= 1 && ok; j++) for (int k = -1; k <= 1 && ok; k++) { auto f = H.find(key(p, i, j, k)); if (f == H.end()) continue; for (int o : f->second) if (len(pts[o] - p) < (rd + rad[o]) * .5f) { ok = false; break; } } if (!ok) continue; H[key(p, 0, 0, 0)].push_back(pts.size()); pts.push_back(p); rad.push_back(rd);
        W w = weights(p, q); if (jaw) w = {1, ss(-.6f, 1.2f, h.x), 0, 0}; F rr = U(rng); ts.push_back({p, n, flow(p, n, q), min(jaw || wh > .5f ? mixf(.62f, .34f, ss(-.1f, -.7f, h.y)) : 9.f, L * 1.32f * (.62f + .76f * U(rng)) * (.8f + .5f * noise(p * 1.1f))), sz * .125f * (.7f + .6f * U(rng)), rr, 0, 0, w}); }
    skip:; } };
  plant(up, false); plant(jw, true);
#pragma omp parallel for schedule(dynamic, 128)
  for (size_t i = 0; i < ts.size(); i++) { T &t = ts[i]; t.a = ao(t.p + t.n * .06f, t.n); t.s = sun(t.p + t.n * (.10f + t.L * .2f), t.n); }
  { size_t b = ts.size(); ts.erase(remove_if(ts.begin(), ts.end(), [](const T &t) { V h = toHead(t.p); return t.a < .16f && !(len(h - V{.2f, -1.2f, 0}) < 3.4f && h.y < .2f); }), ts.end()); printf("in cracks %zu\n", b - ts.size()); }
  vector<F> o; for (T &t : ts) for (F x : {t.p.x, t.p.y, t.p.z, t.n.x, t.n.y, t.n.z, t.f.x, t.f.y, t.f.z, t.L, t.w, t.r, t.a, t.s, t.k.head, t.k.jaw, t.k.ear, t.k.muz}) o.push_back(x); wr(out + "/tufts.f", o.data(), o.size() * 4); printf("tufts %zu\n", ts.size());
  // frame of the head for the shaders
  FILE *j = fopen((out + "/bear.json").c_str(), "w"); auto P = [&](const char *k, V a, const char *e) { fprintf(j, "\"%s\":[%.5f,%.5f,%.5f]%s", k, a.x, a.y, a.z, e); }; fprintf(j, "{"); P("HC", HC, ","); P("HX", HM.a, ","); P("HY", HM.b, ","); P("HZ", HM.c, ","); fprintf(j, "\"HS\":%.4f,", HS); P("EARL", EARL, ","); P("EARR", EARR, ","); P("EYEL", EYEL, ","); P("EYER", EYER, ","); fprintf(j, "\"tufts\":%zu}", ts.size()); fclose(j); }
