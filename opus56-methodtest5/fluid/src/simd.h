// 束計算の薄い包み。AVX-512 は 16 本、AVX2 は 8 本、WASM/SSE は 4 本。端数はマスクで落とす
#pragma once
#if defined(__AVX512F__)
#include <immintrin.h>
struct vf{__m512 v;static constexpr int W=16;vf(){}vf(__m512 a):v(a){}vf(float a):v(_mm512_set1_ps(a)){}static vf load(const float*p){return _mm512_loadu_ps(p);}};typedef __mmask16 vm;
inline vf operator+(vf a,vf b){return _mm512_add_ps(a.v,b.v);}inline vf operator-(vf a,vf b){return _mm512_sub_ps(a.v,b.v);}inline vf operator*(vf a,vf b){return _mm512_mul_ps(a.v,b.v);}inline vf operator/(vf a,vf b){return _mm512_div_ps(a.v,b.v);}
inline vf vsqrt(vf a){return _mm512_sqrt_ps(a.v);}inline vm lt(vf a,vf b){return _mm512_cmp_ps_mask(a.v,b.v,_CMP_LT_OQ);}inline vm head(int k){return k>=16?0xffff:(vm)((1u<<k)-1);}inline vm mand(vm a,vm b){return a&b;}inline bool none(vm a){return a==0;}inline vf sel(vm m,vf a){return _mm512_maskz_mov_ps(m,a.v);}inline vf sel(vm m,vf a,vf b){return _mm512_mask_blend_ps(m,b.v,a.v);}inline float hsum(vf a){return _mm512_reduce_add_ps(a.v);}
#elif defined(__AVX2__)
#include <immintrin.h>
struct vf{__m256 v;static constexpr int W=8;vf(){}vf(__m256 a):v(a){}vf(float a):v(_mm256_set1_ps(a)){}static vf load(const float*p){return _mm256_loadu_ps(p);}};typedef __m256 vm;
inline vf operator+(vf a,vf b){return _mm256_add_ps(a.v,b.v);}inline vf operator-(vf a,vf b){return _mm256_sub_ps(a.v,b.v);}inline vf operator*(vf a,vf b){return _mm256_mul_ps(a.v,b.v);}inline vf operator/(vf a,vf b){return _mm256_div_ps(a.v,b.v);}
inline vf vsqrt(vf a){return _mm256_sqrt_ps(a.v);}inline vm lt(vf a,vf b){return _mm256_cmp_ps(a.v,b.v,_CMP_LT_OQ);}inline vm head(int k){return _mm256_cmp_ps(_mm256_setr_ps(0,1,2,3,4,5,6,7),_mm256_set1_ps((float)k),_CMP_LT_OQ);}inline vm mand(vm a,vm b){return _mm256_and_ps(a,b);}inline bool none(vm a){return !_mm256_movemask_ps(a);}inline vf sel(vm m,vf a){return _mm256_and_ps(m,a.v);}inline vf sel(vm m,vf a,vf b){return _mm256_blendv_ps(b.v,a.v,m);}inline float hsum(vf a){alignas(32)float t[8];_mm256_store_ps(t,a.v);return t[0]+t[1]+t[2]+t[3]+t[4]+t[5]+t[6]+t[7];}
#elif defined(__wasm_simd128__)
#include <wasm_simd128.h>
struct vf{v128_t v;static constexpr int W=4;vf(){}vf(v128_t a):v(a){}vf(float a):v(wasm_f32x4_splat(a)){}static vf load(const float*p){return wasm_v128_load(p);}};typedef v128_t vm;
inline vf operator+(vf a,vf b){return wasm_f32x4_add(a.v,b.v);}inline vf operator-(vf a,vf b){return wasm_f32x4_sub(a.v,b.v);}inline vf operator*(vf a,vf b){return wasm_f32x4_mul(a.v,b.v);}inline vf operator/(vf a,vf b){return wasm_f32x4_div(a.v,b.v);}
inline vf vsqrt(vf a){return wasm_f32x4_sqrt(a.v);}inline vm lt(vf a,vf b){return wasm_f32x4_lt(a.v,b.v);}inline vm head(int k){return wasm_f32x4_lt(wasm_f32x4_make(0,1,2,3),wasm_f32x4_splat((float)k));}inline vm mand(vm a,vm b){return wasm_v128_and(a,b);}inline bool none(vm a){return !wasm_v128_any_true(a);}inline vf sel(vm m,vf a){return wasm_v128_and(m,a.v);}inline vf sel(vm m,vf a,vf b){return wasm_v128_bitselect(a.v,b.v,m);}inline float hsum(vf a){return wasm_f32x4_extract_lane(a.v,0)+wasm_f32x4_extract_lane(a.v,1)+wasm_f32x4_extract_lane(a.v,2)+wasm_f32x4_extract_lane(a.v,3);}
#else
#include <cmath>
struct vf{float v;static constexpr int W=1;vf(){}vf(float a):v(a){}static vf load(const float*p){return *p;}};typedef bool vm;
inline vf operator+(vf a,vf b){return a.v+b.v;}inline vf operator-(vf a,vf b){return a.v-b.v;}inline vf operator*(vf a,vf b){return a.v*b.v;}inline vf operator/(vf a,vf b){return a.v/b.v;}
inline vf vsqrt(vf a){return std::sqrt(a.v);}inline vm lt(vf a,vf b){return a.v<b.v;}inline vm head(int k){return k>0;}inline vm mand(vm a,vm b){return a&&b;}inline bool none(vm a){return !a;}inline vf sel(vm m,vf a){return m?a:vf(0.f);}inline vf sel(vm m,vf a,vf b){return m?a:b;}inline float hsum(vf a){return a.v;}
#endif
inline vf&operator+=(vf&a,vf b){a=a+b;return a;}
