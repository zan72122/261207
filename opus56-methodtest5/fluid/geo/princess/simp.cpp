// 網の間引き：領域ごとに目標の三角形数を与え、色・法線・補助値の差も形の誤差と同じく数える（meshoptimizer を使う）
// 入力 bin: u32 nv,nt,na,nr / float P[nv*3] / float A[nv*na]（重み済みの属性） / u32 I[nt*3] / u8 R[nt]（三角形の領域） / u32 target[nr]（三角形数）
// 出力 bin: u32 nt / u32 I[nt*3]（頂点番号は入力のまま）
#include "../../third_party/meshoptimizer/meshoptimizer.h"
#include <cstdio>
#include <vector>
#include <cstdint>
#include <cstdlib>
int main(int c,char**v){FILE*f=fopen(v[1],"rb");if(!f)return 1;uint32_t h[4];auto rd=[&](void*p,size_t n){if(fread(p,1,n,f)!=n){fprintf(stderr,"短い\n");exit(1);}};rd(h,16);size_t nv=h[0],nt=h[1],na=h[2],nr=h[3];std::vector<float> P(nv*3),A(nv*na+1);std::vector<uint32_t> I(nt*3),T(nr);std::vector<uint8_t> R(nt);rd(P.data(),nv*12);rd(A.data(),nv*na*4);rd(I.data(),nt*12);rd(R.data(),nt);rd(T.data(),nr*4);fclose(f);
 std::vector<float> W(na,1.f);std::vector<uint32_t> out;std::vector<uint8_t> own(nv,255),lock(nv,0);for(size_t t=0;t<nt;t++)for(int k=0;k<3;k++){auto&o=own[I[t*3+k]];if(o==255)o=R[t];else if(o!=R[t])lock[I[t*3+k]]=1;}
 for(size_t r=0;r<nr;r++){std::vector<uint32_t> J;for(size_t t=0;t<nt;t++)if(R[t]==r)J.insert(J.end(),&I[t*3],&I[t*3]+3);if(J.empty())continue;std::vector<uint32_t> D(J.size());float e=0;size_t n=J.size();if(T[r]*3<J.size())n=meshopt_simplifyWithAttributes(D.data(),J.data(),J.size(),P.data(),nv,12,A.data(),na*4,W.data(),na,lock.data(),T[r]*3,1e9f,meshopt_SimplifySparse,&e);else D=J;D.resize(n);printf("  領域%zu %zu → %zu 誤差 %.4f\n",r,J.size()/3,n/3,e);out.insert(out.end(),D.begin(),D.end());}
 f=fopen(v[2],"wb");uint32_t m=out.size()/3;fwrite(&m,4,1,f);fwrite(out.data(),4,out.size(),f);fclose(f);}
