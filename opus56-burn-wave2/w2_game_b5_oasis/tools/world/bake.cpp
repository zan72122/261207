// 光の焼き込みと法線：g++ -O3 -march=native -fopenmp -shared -fPIC bake.cpp -lembree4 -o libbake.so
#include <embree4/rtcore.h>
#include <cmath>
#include <cstdint>
#include <vector>
#include <algorithm>
#include <cstring>
struct V3 { float x, y, z; };
static V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; }
static V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; }
static V3 operator*(V3 a, float s) { return {a.x * s, a.y * s, a.z * s}; }
static float dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; }
static V3 norm(V3 a) { float l = std::sqrt(dot(a, a)); return l > 1e-20f ? a * (1 / l) : V3{0, 1, 0}; }
extern "C" {
// 角の法線：同じ位置に集まる面のうち、角度が近い物だけを角の大きさで平均する
void crease(const float* P, const int* wid, int nw, const int* F, int nf, float ca, float* out) {
  std::vector<V3> fn(nf); std::vector<int> st(nw + 1, 0), lst(nf * 3); const V3* p = (const V3*)P;
  for (int i = 0; i < nf; i++) { fn[i] = norm(cross(p[F[i * 3 + 1]] - p[F[i * 3]], p[F[i * 3 + 2]] - p[F[i * 3]])); for (int k = 0; k < 3; k++) st[wid[F[i * 3 + k]] + 1]++; }
  for (int i = 0; i < nw; i++) st[i + 1] += st[i]; { std::vector<int> c(st.begin(), st.end() - 1); for (int i = 0; i < nf * 3; i++) lst[c[wid[F[i]]]++] = i; }
  auto ang = [&](int c) { int f = c / 3, k = c % 3; V3 a = p[F[f * 3 + k]], b = p[F[f * 3 + (k + 1) % 3]], d = p[F[f * 3 + (k + 2) % 3]]; return std::acos(std::max(-1.f, std::min(1.f, dot(norm(b - a), norm(d - a))))); };
  std::vector<float> an(nf * 3); for (int i = 0; i < nf * 3; i++) an[i] = ang(i);
  // 1点のまわりで、稜線の折れが緩い隣どうしをつなぎ、つながった組ごとに1つの法線を持たせる
  std::vector<int> par(nf * 3); for (int i = 0; i < nf * 3; i++) par[i] = i; auto root = [&](int a) { while (par[a] != a) { par[a] = par[par[a]]; a = par[a]; } return a; }; std::vector<V3> sm(nf * 3, V3{0, 0, 0});
  for (int w = 0; w < nw; w++) for (int q = st[w]; q < st[w + 1]; q++) { int c = lst[q], f = c / 3, k = c % 3, n1 = wid[F[f * 3 + (k + 1) % 3]], n2 = wid[F[f * 3 + (k + 2) % 3]]; for (int r = q + 1; r < st[w + 1]; r++) { int e = lst[r], g = e / 3, m = e % 3, a = wid[F[g * 3 + (m + 1) % 3]], b = wid[F[g * 3 + (m + 2) % 3]]; if ((a == n1 || a == n2 || b == n1 || b == n2) && dot(fn[f], fn[g]) >= ca) par[root(c)] = root(e); } }
  for (int i = 0; i < nf * 3; i++) { int r = root(i); sm[r] = sm[r] + fn[i / 3] * an[i]; }
  for (int i = 0; i < nf * 3; i++) { V3 s = norm(sm[root(i)]); if (dot(s, fn[i / 3]) < 0.05f) s = fn[i / 3]; out[i * 3] = s.x; out[i * 3 + 1] = s.y; out[i * 3 + 2] = s.z; }
}
struct Sc { RTCDevice d; RTCScene s; };
void* scene_new() { Sc* q = new Sc; q->d = rtcNewDevice("threads=4"); q->s = rtcNewScene(q->d); return q; }
void scene_add(void* h, const float* P, int nv, const unsigned* F, int nf) { Sc* q = (Sc*)h; RTCGeometry g = rtcNewGeometry(q->d, RTC_GEOMETRY_TYPE_TRIANGLE); void* v = rtcSetNewGeometryBuffer(g, RTC_BUFFER_TYPE_VERTEX, 0, RTC_FORMAT_FLOAT3, 12, nv); memcpy(v, P, (size_t)nv * 12); void* i = rtcSetNewGeometryBuffer(g, RTC_BUFFER_TYPE_INDEX, 0, RTC_FORMAT_UINT3, 12, nf); memcpy(i, F, (size_t)nf * 12); rtcCommitGeometry(g); rtcAttachGeometry(q->s, g); rtcReleaseGeometry(g); }
void scene_done(void* h) { rtcCommitScene(((Sc*)h)->s); }
static inline bool hit(RTCScene s, V3 o, V3 d, float t0, float t1) { RTCRay r; r.org_x = o.x; r.org_y = o.y; r.org_z = o.z; r.dir_x = d.x; r.dir_y = d.y; r.dir_z = d.z; r.tnear = t0; r.tfar = t1; r.mask = -1; r.flags = 0; r.time = 0; r.id = 0; rtcOccluded1(s, &r); return r.tfar < 0; }
static inline uint32_t pcg(uint32_t& s) { s = s * 747796405u + 2891336453u; uint32_t w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
// 空の見え方 0..1。ns 本を法線のまわりへ。遠い遮りほど弱く数える
void ao(void* h, const float* P, const float* N, int n, int ns, float dist, float* out) { RTCScene s = ((Sc*)h)->s;
#pragma omp parallel for schedule(dynamic, 512)
  for (int i = 0; i < n; i++) { V3 p = ((V3*)P)[i], m = ((V3*)N)[i], a = std::fabs(m.y) < 0.9f ? V3{0, 1, 0} : V3{1, 0, 0}, t = norm(cross(a, m)), b = cross(m, t); uint32_t r = i * 9781u + 7u; float j0 = pcg(r) / 4294967296.f, j1 = pcg(r) / 4294967296.f, w = 0, o = 0; V3 q = p + m * 0.012f; for (int k = 0; k < ns; k++) { float u = (k + j0) / ns, v = std::fmod(k * 0.61803398875f + j1, 1.f), sr = std::sqrt(u), ph = 6.2831853f * v; V3 d = t * (sr * std::cos(ph)) + b * (sr * std::sin(ph)) + m * std::sqrt(1 - u); float g = d.y < -0.05f ? 0.35f : 1.f; w += g; RTCRayHit rh; rh.ray = {q.x, q.y, q.z, 0.f, d.x, d.y, d.z, 0.f, dist, 0xffffffffu, 0, 0}; rh.hit.geomID = RTC_INVALID_GEOMETRY_ID; rtcIntersect1(s, &rh); if (rh.hit.geomID == RTC_INVALID_GEOMETRY_ID) o += g; else { float e = rh.ray.tfar / dist; o += g * e * e * 0.75f; } } out[i] = o / w; }
}
// 灯りの当たり方。L：x,y,z,強さ
void lamps(void* h, const float* P, const float* N, int n, const float* L, int nl, float R, float* out) { RTCScene s = ((Sc*)h)->s; const float c = R; float lo[2] = {1e9, 1e9}, hi[2] = {-1e9, -1e9}; for (int i = 0; i < nl; i++) { lo[0] = std::min(lo[0], L[i * 4]); hi[0] = std::max(hi[0], L[i * 4]); lo[1] = std::min(lo[1], L[i * 4 + 2]); hi[1] = std::max(hi[1], L[i * 4 + 2]); } int nx = (int)((hi[0] - lo[0]) / c) + 1, nz = (int)((hi[1] - lo[1]) / c) + 1; std::vector<std::vector<int>> G(nx * nz); for (int i = 0; i < nl; i++) G[(int)((L[i * 4 + 2] - lo[1]) / c) * nx + (int)((L[i * 4] - lo[0]) / c)].push_back(i);
#pragma omp parallel for schedule(dynamic, 512)
  for (int i = 0; i < n; i++) { V3 p = ((V3*)P)[i], m = ((V3*)N)[i], q = p + m * 0.015f; float a = 0; int gx = (int)std::floor((p.x - lo[0]) / c), gz = (int)std::floor((p.z - lo[1]) / c); for (int z = gz - 1; z <= gz + 1; z++) for (int x = gx - 1; x <= gx + 1; x++) { if (x < 0 || z < 0 || x >= nx || z >= nz) continue; for (int k : G[z * nx + x]) { V3 l = {L[k * 4], L[k * 4 + 1], L[k * 4 + 2]}, d = l - p; float r2 = dot(d, d), r = std::sqrt(r2); if (r > R) continue; d = d * (1 / std::max(r, 1e-4f)); float nl2 = dot(d, m) * 0.75f + 0.25f; if (r < 0.35f) nl2 = std::max(nl2, 0.6f); if (nl2 <= 0) continue; float f = 1 - r2 / (R * R); f = f * f * nl2 * L[k * 4 + 3] / (0.30f + r2); if (f < 0.002f) continue; if (r > 0.45f && hit(s, q, d, 0.f, r - 0.40f)) continue; a += f; } } out[i] = a; }
}
}
extern "C" {
// 真下・真上へ1本：当たった高さ（当たらなければ nan）
void probe(void* h, const float* P, int n, float dy, float reach, float* out) { RTCScene s = ((Sc*)h)->s;
#pragma omp parallel for schedule(static, 2048)
  for (int i = 0; i < n; i++) { RTCRayHit r; r.ray = {P[i * 3], P[i * 3 + 1], P[i * 3 + 2], 0.f, 0.f, dy, 0.f, 0.f, reach, 0xffffffffu, 0, 0}; r.hit.geomID = RTC_INVALID_GEOMETRY_ID; rtcIntersect1(s, &r); out[i] = r.hit.geomID == RTC_INVALID_GEOMETRY_ID ? NAN : P[i * 3 + 1] + dy * r.ray.tfar; }
}
// 立てるか：足もとから背の高さまで、まわり rad に物があれば 1
void block(void* h, const float* P, int n, float rad, float lo, float hi, uint8_t* out) { RTCScene s = ((Sc*)h)->s;
#pragma omp parallel for schedule(dynamic, 1024)
  for (int i = 0; i < n; i++) { V3 p = ((V3*)P)[i]; bool b = hit(s, {p.x, p.y + lo, p.z}, {0, 1, 0}, 0, hi - lo) || hit(s, {p.x, p.y + hi, p.z}, {0, -1, 0}, 0, hi - lo); for (int k = 0; k < 8 && !b; k++) { float a = k * 0.7853982f; V3 d = {std::cos(a), 0, std::sin(a)}; for (int j = 0; j < 3 && !b; j++) b = hit(s, {p.x, p.y + lo + (hi - lo) * j * 0.5f, p.z}, d, 0, rad); } out[i] = b; }
}
}
