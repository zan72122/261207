// 部品の軽量化：.tsg（網・糸・球）→ 指定の誤差(m)までまとめた .tsg（網）。形・法線・色の三つを見て畳む。
// usage: lod jobs.txt   行＝ 入力\t出力\t誤差(部品の座標系で m)
#include "meshoptimizer.h"
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <cstring>
#include <cmath>
#include <vector>
#include <string>
#include <fstream>
#include <sstream>
#include <iostream>
#include <algorithm>
#include <unordered_map>
#include <omp.h>
using namespace std; typedef uint32_t u32;
struct V3 { float x, y, z; };
static V3 operator+(V3 a, V3 b) { return {a.x + b.x, a.y + b.y, a.z + b.z}; } static V3 operator-(V3 a, V3 b) { return {a.x - b.x, a.y - b.y, a.z - b.z}; } static V3 operator*(V3 a, float k) { return {a.x * k, a.y * k, a.z * k}; }
static V3 cross(V3 a, V3 b) { return {a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x}; } static float dot(V3 a, V3 b) { return a.x * b.x + a.y * b.y + a.z * b.z; } static float len(V3 a) { return sqrtf(dot(a, a)); } static V3 nrm(V3 a) { float l = len(a); return l > 1e-20f ? a * (1 / l) : V3{0, 1, 0}; }
struct Mesh { vector<V3> P, N, C; vector<u32> I; vector<uint8_t> S; };
static void ortho(V3 t, V3& u, V3& v) { V3 a = fabsf(t.y) < .9f ? V3{0, 1, 0} : V3{1, 0, 0}; u = nrm(cross(t, a)); v = cross(t, u); }
static void sphere(Mesh& m, V3 c, float r, V3 col, int k) { // k: 分割段。0=八面体
    static vector<vector<V3>> SP; static vector<vector<u32>> SI;
#pragma omp critical(sph)
    { if (SP.empty()) { vector<V3> p = {{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}}; vector<u32> i = {0,2,4, 4,2,1, 1,2,5, 5,2,0, 4,3,0, 1,3,4, 5,3,1, 0,3,5}; SP.push_back(p); SI.push_back(i);
        for (int q = 0; q < 5; q++) { unordered_map<uint64_t, u32> e; vector<u32> j; auto mid = [&](u32 a, u32 b) { uint64_t key = a < b ? (uint64_t(a) << 32 | b) : (uint64_t(b) << 32 | a); auto it = e.find(key); if (it != e.end()) return it->second; p.push_back(nrm(p[a] + p[b])); e[key] = p.size() - 1; return u32(p.size() - 1); };
            for (size_t t = 0; t < i.size(); t += 3) { u32 a = i[t], b = i[t + 1], c = i[t + 2], x = mid(a, b), y = mid(b, c), z = mid(c, a); for (u32 w : {a, x, z, x, b, y, z, y, c, x, y, z}) j.push_back(w); } i = j; SP.push_back(p); SI.push_back(i); } } }
    k = max(0, min(k, 5)); u32 o = m.P.size(); for (V3 q : SP[k]) { m.P.push_back(c + q * r); m.N.push_back(q); m.C.push_back(col); } for (u32 q : SI[k]) m.I.push_back(o + q); }
static bool load(const string& f, Mesh& m, float err) {
    ifstream s(f, ios::binary); if (!s) return false; u32 h[6]; s.read((char*)h, 24); if (h[0] != 0x474d5354) return false; auto rd = [&](void* p, size_t n) { s.read((char*)p, n); };
    if (h[1] == 0) { m.P.resize(h[2]); m.N.resize(h[2]); rd(m.P.data(), h[2] * 12); rd(m.N.data(), h[2] * 12); m.C.assign(h[2], {1, 1, 1}); if (h[5] & 1) rd(m.C.data(), h[2] * 12); if (h[5] & 2) s.seekg(h[2] * 16, ios::cur); if (h[5] & 4) s.seekg(h[2] * 12, ios::cur); m.I.resize(h[3] * 3); rd(m.I.data(), h[3] * 12); m.S.assign(h[3], 0); if (h[5] & 8) rd(m.S.data(), h[3]); }
    else if (h[1] == 1) { vector<float> cp(h[2] * 4); vector<u32> off(h[3] + 1); rd(cp.data(), h[2] * 16); rd(off.data(), (h[3] + 1) * 4); s.seekg(h[3] * 16, ios::cur); vector<V3> cc(h[2], {1, 1, 1}); if (h[5] & 1) rd(cc.data(), h[2] * 12);
        for (u32 q = 0; q < h[3]; q++) { u32 a = off[q], b = off[q + 1]; if (b < a + 2) continue; // 芯の間引き：弦のずれが err を超えない範囲で飛ばす
            vector<u32> k = {a}; u32 i = a; auto Q = [&](u32 z) { return V3{cp[z * 4], cp[z * 4 + 1], cp[z * 4 + 2]}; }; float mr = 0; for (u32 z = a; z < b; z++) mr = max(mr, cp[z * 4 + 3]); if (mr < err * .12f) continue;
            while (i < b - 1) { u32 j = i + 1; while (j + 1 < b) { V3 p = Q(i), d = Q(j + 1) - p; float l = len(d); bool ok = true; for (u32 z = i + 1; z <= j && ok; z++) { V3 w = Q(z) - p; float t = l > 0 ? dot(w, d) / (l * l) : 0; if (len(w - d * t) > err * .7f || fabsf(cp[z * 4 + 3] - (cp[i * 4 + 3] * (1 - t) + cp[(j + 1) * 4 + 3] * t)) > err * .7f) ok = false; } if (!ok) break; j++; } k.push_back(j); i = j; }
            int ns = mr < err * 1.2f ? 3 : mr < err * 4 ? 4 : mr < err * 12 ? 6 : mr < err * 40 ? 8 : 12; float infl = 1.f / cosf(M_PI / ns) * .5f + .5f; u32 o = m.P.size(); V3 u, v, t0 = nrm(Q(k[1]) - Q(k[0])); ortho(t0, u, v);
            for (size_t z = 0; z < k.size(); z++) { V3 t = nrm(Q(k[min(z + 1, k.size() - 1)]) - Q(k[z ? z - 1 : 0])); u = nrm(u - t * dot(u, t)); v = cross(t, u); for (int w = 0; w < ns; w++) { float g = 2 * M_PI * w / ns; V3 n = u * cosf(g) + v * sinf(g); m.P.push_back(Q(k[z]) + n * (cp[k[z] * 4 + 3] * infl)); m.N.push_back(n); m.C.push_back(cc[k[z]]); } }
            for (size_t z = 0; z + 1 < k.size(); z++) for (int w = 0; w < ns; w++) { u32 p = o + z * ns + w, q2 = o + z * ns + (w + 1) % ns; for (u32 x : {p, q2, p + ns, q2, q2 + ns, p + ns}) m.I.push_back(x); }
            for (int e = 0; e < 2; e++) { u32 r = o + (e ? (k.size() - 1) * ns : 0); for (int w = 1; w + 1 < ns; w++) { if (e) for (u32 x : {r, r + w, r + w + 1}) m.I.push_back(x); else for (u32 x : {r, r + w + 1, r + w}) m.I.push_back(x); } } }
        m.S.assign(m.I.size() / 3, 0);
        // 糸の巻き向きを外向きにそろえる
        for (size_t t = 0; t < m.I.size(); t += 3) { V3 a = m.P[m.I[t]], g = cross(m.P[m.I[t + 1]] - a, m.P[m.I[t + 2]] - a); if (dot(g, m.N[m.I[t]] + m.N[m.I[t + 1]] + m.N[m.I[t + 2]]) < -1e-14f) swap(m.I[t + 1], m.I[t + 2]); } }
    else { vector<float> cp(h[2] * 4); rd(cp.data(), h[2] * 16); s.seekg(h[2] * 16, ios::cur); vector<V3> cc(h[2], {1, 1, 1}); if (h[5] & 1) rd(cc.data(), h[2] * 12); for (u32 i = 0; i < h[2]; i++) { float r = cp[i * 4 + 3], e = err / r; if (e > 1.6f) continue; int k = e > .45f ? 0 : e > .12f ? 1 : e > .030f ? 2 : e > .0075f ? 3 : 4; sphere(m, {cp[i * 4], cp[i * 4 + 1], cp[i * 4 + 2]}, r * (k == 0 ? 1.12f : 1.f), cc[i], k); } m.S.assign(m.I.size() / 3, 0); }
    return true; }
static void save(const string& f, const Mesh& m) { ofstream s(f, ios::binary); u32 h[6] = {0x474d5354, 0, (u32)m.P.size(), (u32)(m.I.size() / 3), 0, 9}; s.write((char*)h, 24); s.write((char*)m.P.data(), m.P.size() * 12); s.write((char*)m.N.data(), m.N.size() * 12); s.write((char*)m.C.data(), m.C.size() * 12); s.write((char*)m.I.data(), m.I.size() * 4); s.write((char*)m.S.data(), m.S.size()); }
int main(int c, char** v) {
    struct Job { string a, b; float e; size_t sz; }; vector<Job> J; { ifstream f(v[1]); string l; while (getline(f, l)) { stringstream q(l); Job j; string e; getline(q, j.a, '\t'); getline(q, j.b, '\t'); getline(q, e, '\t'); j.e = atof(e.c_str()); ifstream z(j.a, ios::binary | ios::ate); j.sz = z.tellg(); J.push_back(j); } }
    sort(J.begin(), J.end(), [](const Job& a, const Job& b) { return a.sz > b.sz; }); size_t done = 0, ti = 0, to = 0;
#pragma omp parallel for schedule(dynamic, 1)
    for (size_t k = 0; k < J.size(); k++) { Mesh m; if (!load(J[k].a, m, J[k].e)) { fprintf(stderr, "load fail %s\n", J[k].a.c_str()); continue; } float e = J[k].e; size_t t0 = m.I.size() / 3; if (!t0) { save(J[k].b, m); continue; }
        // 物質の境で頂点を分ける
        { unordered_map<uint64_t, u32> mp; vector<uint8_t> own(m.P.size(), 255); size_t n = m.I.size(); for (size_t i = 0; i < n; i++) { u32 a = m.I[i]; uint8_t s = m.S[i / 3]; if (own[a] == 255) own[a] = s; else if (own[a] != s) { uint64_t key = uint64_t(a) << 8 | s; auto it = mp.find(key); if (it == mp.end()) { m.P.push_back(m.P[a]); m.N.push_back(m.N[a]); m.C.push_back(m.C[a]); it = mp.emplace(key, m.P.size() - 1).first; } m.I[i] = it->second; } } }
        size_t nv = m.P.size(); vector<u32> rm(nv); { struct K { V3 p; V3 n; V3 c; }; vector<K> q(nv); for (size_t i = 0; i < nv; i++) { V3 n = m.N[i]; q[i] = {m.P[i], {roundf(n.x * 64), roundf(n.y * 64), roundf(n.z * 64)}, {roundf(m.C[i].x * 200), roundf(m.C[i].y * 200), roundf(m.C[i].z * 200)}}; } vector<uint8_t> sv(nv, 0); for (size_t i = 0; i < m.I.size(); i++) sv[m.I[i]] = m.S[i / 3]; for (size_t i = 0; i < nv; i++) q[i].c.x += sv[i] * 1000.f; size_t u = meshopt_generateVertexRemap(rm.data(), m.I.data(), m.I.size(), q.data(), nv, sizeof(K)); vector<V3> P(u), N(u), C(u); meshopt_remapVertexBuffer(P.data(), m.P.data(), nv, 12, rm.data()); meshopt_remapVertexBuffer(N.data(), m.N.data(), nv, 12, rm.data()); meshopt_remapVertexBuffer(C.data(), m.C.data(), nv, 12, rm.data()); meshopt_remapIndexBuffer(m.I.data(), m.I.data(), m.I.size(), rm.data()); m.P.swap(P); m.N.swap(N); m.C.swap(C); nv = u; }
        vector<uint8_t> vs(nv, 0); for (size_t i = 0; i < m.I.size(); i++) vs[m.I[i]] = m.S[i / 3];
        float ex = meshopt_simplifyScale(&m.P[0].x, nv, 12); vector<float> A(nv * 7); for (size_t i = 0; i < nv; i++) { float* a = &A[i * 7]; a[0] = m.N[i].x; a[1] = m.N[i].y; a[2] = m.N[i].z; a[3] = sqrtf(max(m.C[i].x, 0.f)); a[4] = sqrtf(max(m.C[i].y, 0.f)); a[5] = sqrtf(max(m.C[i].z, 0.f)); a[6] = vs[i]; }
        float wn = .55f * e / max(ex, 1e-9f), wc = 5.f * e / max(ex, 1e-9f), W[7] = {wn, wn, wn, wc, wc, wc, wc * 4}; vector<u32> D(m.I.size()); float re = 0;
        size_t n = meshopt_simplifyWithAttributes(D.data(), m.I.data(), m.I.size(), &m.P[0].x, nv, 12, A.data(), 28, W, 7, nullptr, 0, e, meshopt_SimplifyErrorAbsolute | meshopt_SimplifyPrune | meshopt_SimplifyPermissive, &re);
        // 位相に縛られて減り切らない細い網（扇珊瑚など）は、升目でまとめる版と比べて軽い方へ
        if (n / 3 > 64) { vector<u32> E(n); float r2; size_t q = meshopt_simplifySloppy(E.data(), D.data(), n, &m.P[0].x, nv, 12, nullptr, 0, e * 1.0f / max(ex, 1e-9f), &r2); if (q * 5 < n * 2 && q) { D.assign(E.begin(), E.begin() + q); n = q; } }
        D.resize(n); vector<uint8_t> S(n / 3); for (size_t i = 0; i < n / 3; i++) S[i] = vs[D[i * 3]]; m.I.swap(D); m.S.swap(S); vector<u32> f(nv); size_t u = n ? meshopt_optimizeVertexFetchRemap(f.data(), m.I.data(), n, nv) : 0; if (n) { vector<V3> P(u), N(u), C(u); meshopt_remapVertexBuffer(P.data(), m.P.data(), nv, 12, f.data()); meshopt_remapVertexBuffer(N.data(), m.N.data(), nv, 12, f.data()); meshopt_remapVertexBuffer(C.data(), m.C.data(), nv, 12, f.data()); meshopt_remapIndexBuffer(m.I.data(), m.I.data(), n, f.data()); m.P.swap(P); m.N.swap(N); m.C.swap(C); } else { m.P.clear(); m.N.clear(); m.C.clear(); }
        save(J[k].b, m);
#pragma omp critical
        { done++; ti += t0; to += n / 3; if (done % 400 == 0) fprintf(stderr, "[lod] %zu/%zu  %.1fM -> %.2fM\n", done, J.size(), ti / 1e6, to / 1e6); } }
    fprintf(stderr, "[lod] done %zu  %.1fM -> %.2fM\n", J.size(), ti / 1e6, to / 1e6); }
