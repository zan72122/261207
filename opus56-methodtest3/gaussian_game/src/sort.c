// 深度の並べ替え（WebAssembly SIMD）。かたまりごとの範囲の列を受け取り、奥から手前へ並べた番号を返す。
// 鍵は float のビット列（そのまま区分線形の対数）なので log を呼ばない。
#include <wasm_simd128.h>
typedef unsigned int u32;
#define NB 40960
static u32 cnt[NB];
__attribute__((export_name("sort"))) u32 sort(const float*px,const float*py,const float*pz,const u32*rg,u32 nr,u32*keys,u32*ids,u32*out,const float*V,float zmin){
 for(u32 i=0;i<NB;i++)cnt[i]=0;union{float f;u32 u;}z0={zmin};const u32 b0=z0.u,cap=NB-1;u32 m=0;
 const v128_t a=wasm_f32x4_splat(-V[2]),b=wasm_f32x4_splat(-V[6]),c=wasm_f32x4_splat(-V[10]),d=wasm_f32x4_splat(-V[14]),ZM=wasm_f32x4_splat(zmin),B0=wasm_i32x4_splat((int)b0),CAP=wasm_i32x4_splat((int)cap);
 for(u32 r=0;r<nr;r++){const u32 s=rg[r*3],n=rg[r*3+1],tag=rg[r*3+2];for(u32 i=0;i<n;i+=4){const u32 q0=s+i;v128_t w=wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(a,wasm_v128_load(px+q0)),wasm_f32x4_mul(b,wasm_v128_load(py+q0))),wasm_f32x4_add(wasm_f32x4_mul(c,wasm_v128_load(pz+q0)),d));
   u32 msk=wasm_i32x4_bitmask(wasm_f32x4_gt(w,ZM));if(i+4>n)msk&=(1u<<(n-i))-1;if(!msk)continue;v128_t k=wasm_i32x4_min(wasm_u32x4_shr(wasm_i32x4_sub(w,B0),11),CAP);u32 kk[4];wasm_v128_store(kk,k);while(msk){const u32 q=__builtin_ctz(msk);msk&=msk-1;ids[m]=(q0+q)|tag;keys[m]=kk[q];cnt[kk[q]]++;m++;}}}
 u32 acc=0;for(int k=NB-1;k>=0;k--){const u32 t=cnt[k];cnt[k]=acc;acc+=t;}for(u32 i=0;i<m;i++)out[cnt[keys[i]]++]=ids[i];return m;}
