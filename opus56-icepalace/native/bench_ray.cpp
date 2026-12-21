// ビルド時の光線追跡（GI/AO焼き込みの中心処理）の速度測定。tools/bench_bake.mjs のJS移植版と同じメッシュ・同じ光線・1スレッド
#include "common.h"
std::string OUT="build";
static std::vector<char> rd(const char*f){FILE*h=fopen(f,"rb");std::vector<char> b;char t[65536];size_t n;while((n=fread(t,1,65536,h)))b.insert(b.end(),t,t+n);fclose(h);return b;}
int main(int c,char**v){Mesh m;auto P=rd(v[1]),I=rd(v[2]);m.p.resize(P.size()/12);memcpy(m.p.data(),P.data(),P.size());m.i.resize(I.size()/4);memcpy(m.i.data(),I.data(),I.size());int N=atoi(v[3]);
 Timer t0;BVH B;B.build(m);double tb=t0.s();unsigned s=12345;auto rnd=[&]{s=s*1664525u+1013904223u;return (s>>8)/16777216.f;};std::vector<V3> o(N),d(N);for(int i=0;i<N;i++){o[i]=V3(rnd()*6-3,rnd()*3+.3f,rnd()*8-4);V3 q(rnd()*2-1,rnd()*2-1,rnd()*2-1);d[i]=norm(q+V3(1e-4f,0,0));}
 Timer t1;double sum=0;int hits=0;for(int i=0;i<N;i++){Hit h;if(B.hit(o[i],d[i],30,h)){sum+=h.t;hits++;}}double tr=t1.s();printf("{\"build\":%.4f,\"trace\":%.4f,\"hits\":%d,\"sum\":%.3f}\n",tb,tr,hits,sum);}
