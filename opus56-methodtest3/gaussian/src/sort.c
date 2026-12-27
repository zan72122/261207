// 深度ソート（WebAssembly SIMD）。float のビット列はそのまま区分線形の対数なので、log を呼ばずに鍵が作れる。
#include <wasm_simd128.h>
typedef unsigned int u32;typedef unsigned char u8;
#define NB 81920
static u32 cnt[NB];
__attribute__((export_name("sort"))) u32 sort(const float*px,const float*py,const float*pz,const u8*rank,u32 n,const u32*mir,u32 nm,u32*keys,u32*ids,u32*out,const float*V,float tx,float ty,float zmin,u32 lr,u32 lrm){
 for(u32 i=0;i<NB;i++)cnt[i]=0;union{float f;u32 u;}z0={zmin};u32 b0=z0.u,m=0;const u32 cap=NB-1;
 v128_t a=wasm_f32x4_splat(-V[2]),b=wasm_f32x4_splat(-V[6]),c=wasm_f32x4_splat(-V[10]),d=wasm_f32x4_splat(-V[14]);
 v128_t x0=wasm_f32x4_splat(V[0]),x1=wasm_f32x4_splat(V[4]),x2=wasm_f32x4_splat(V[8]),x3=wasm_f32x4_splat(V[12]),y0=wasm_f32x4_splat(V[1]),y1=wasm_f32x4_splat(V[5]),y2=wasm_f32x4_splat(V[9]),y3=wasm_f32x4_splat(V[13]);
 v128_t TX=wasm_f32x4_splat(tx+.02f),TY=wasm_f32x4_splat(ty+.02f),M0=wasm_f32x4_splat(.35f),ZM=wasm_f32x4_splat(zmin),B0=wasm_i32x4_splat((int)b0),CAP=wasm_i32x4_splat((int)cap);
#define TEST(X,Y,Z) \
  v128_t w=wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(a,X),wasm_f32x4_mul(b,Y)),wasm_f32x4_add(wasm_f32x4_mul(c,Z),d));\
  v128_t sx=wasm_f32x4_abs(wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(x0,X),wasm_f32x4_mul(x1,Y)),wasm_f32x4_add(wasm_f32x4_mul(x2,Z),x3)));\
  v128_t sy=wasm_f32x4_abs(wasm_f32x4_add(wasm_f32x4_add(wasm_f32x4_mul(y0,X),wasm_f32x4_mul(y1,Y)),wasm_f32x4_add(wasm_f32x4_mul(y2,Z),y3)));\
  v128_t ok=wasm_v128_and(wasm_f32x4_gt(w,ZM),wasm_v128_and(wasm_f32x4_lt(sx,wasm_f32x4_add(wasm_f32x4_mul(w,TX),M0)),wasm_f32x4_lt(sy,wasm_f32x4_add(wasm_f32x4_mul(w,TY),M0))));\
  u32 msk=wasm_i32x4_bitmask(ok);
#define EMIT(ID) v128_t k=wasm_i32x4_min(wasm_u32x4_shr(wasm_i32x4_sub(w,B0),10),CAP);u32 kk[4];wasm_v128_store(kk,k);while(msk){u32 q=__builtin_ctz(msk);msk&=msk-1;ids[m]=ID;keys[m]=kk[q];cnt[kk[q]]++;m++;}
 for(u32 i=0;i<n;i+=4){u32 rk=0;for(u32 q=0;q<4;q++)rk|=(rank[i+q]<lr)<<q;if(!rk)continue;TEST(wasm_v128_load(px+i),wasm_v128_load(py+i),wasm_v128_load(pz+i));msk&=rk;if(i+4>n)msk&=(1u<<(n-i))-1;if(!msk)continue;EMIT(i+q)}
 for(u32 j=0;j<nm;j+=4){u32 id[4],rk=0;float X[4],Y[4],Z[4];for(u32 q=0;q<4;q++){u32 i=j+q<nm?mir[j+q]:mir[0];id[q]=i;rk|=(j+q<nm&&rank[i]<lrm)<<q;X[q]=px[i];Y[q]=-py[i];Z[q]=pz[i];}if(!rk)continue;TEST(wasm_v128_load(X),wasm_v128_load(Y),wasm_v128_load(Z));msk&=rk;if(!msk)continue;EMIT(id[q]|0x80000000u)}
 u32 acc=0;for(int k=NB-1;k>=0;k--){u32 t=cnt[k];cnt[k]=acc;acc+=t;}for(u32 i=0;i<m;i++)out[cnt[keys[i]]++]=ids[i];return m;}
