// 焼いた後の仕上げの簡略化：物（配置）ごとに、許される誤差まで面を減らす。形・向き・焼いた色の差をいっしょに見る。頂点は新しく作らず、残す番号だけを返す。
// g++ -O3 -march=native -fopenmp -shared -fPIC -std=c++17 -I meshoptimizer/src simp.cpp ... -o libsimp.so
#include "meshoptimizer.h"
#include <vector>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <algorithm>
#include <unordered_map>
#include <omp.h>
using namespace std; typedef unsigned u32;
extern "C" {
// n 個の範囲。I は範囲内の頂点番号（全体番号）、io[k]..io[k+1] が k 番目の三角形×3。A は頂点ごと na 個の値、wa はその重み（誤差 1 ぶんが値いくつぶんか の逆数）。out に詰めて返し、on[k] に個数。
void simp(int n, const long long* io, const u32* I, const float* P, const float* A, int na, const float* wa, const float* err, const uint8_t* lock, u32* out, long long* on, int sloppy) {
#pragma omp parallel for schedule(dynamic, 4)
    for (int k = 0; k < n; k++) { size_t m = io[k + 1] - io[k]; if (!m) { on[k] = 0; continue; } const u32* J = I + io[k]; vector<u32> u(J, J + m); sort(u.begin(), u.end()); u.erase(unique(u.begin(), u.end()), u.end()); size_t nv = u.size(); vector<u32> L(m); if (u.back() - u[0] < 8 * nv) { vector<u32> r(u.back() - u[0] + 1); for (size_t i = 0; i < nv; i++) r[u[i] - u[0]] = i; for (size_t i = 0; i < m; i++) L[i] = r[J[i] - u[0]]; } else for (size_t i = 0; i < m; i++) L[i] = lower_bound(u.begin(), u.end(), J[i]) - u.begin();
        vector<float> p(nv * 3), a(nv * na); vector<uint8_t> lk(nv, 0); bool any = false; for (size_t i = 0; i < nv; i++) { memcpy(&p[i * 3], P + size_t(u[i]) * 3, 12); memcpy(&a[i * na], A + size_t(u[i]) * na, 4 * na); if (lock && lock[u[i]]) lk[i] = 1, any = true; }
        float ex = max(meshopt_simplifyScale(p.data(), nv, 12), 1e-9f), e = err[k]; vector<float> w(na); for (int i = 0; i < na; i++) w[i] = wa[i] * e / ex; vector<u32> D(m); float re; size_t q = meshopt_simplifyWithAttributes(D.data(), L.data(), m, p.data(), nv, 12, a.data(), na * 4, w.data(), na, any ? lk.data() : nullptr, 0, e, meshopt_SimplifyErrorAbsolute | (sloppy == 2 ? 0 : meshopt_SimplifyPrune | meshopt_SimplifyPermissive), &re);
        if (sloppy == 1 && q / 3 > 48) { vector<u32> E(q); float r2; size_t z = meshopt_simplifySloppy(E.data(), D.data(), q, p.data(), nv, 12, nullptr, 0, e * 1.1f / ex, &r2); if (z && z * 5 < q * 2) { D.swap(E); q = z; } }
        for (size_t i = 0; i < q; i++) out[io[k] + i] = u[D[i]]; on[k] = q; } }
}
