// neardist TRIS.f32 PTS.f32 OUT.f32 MAXD — for every point the exact distance to the nearest triangle, up to MAXD (grid of cells, all processors)
#include <cstdio>
#include <cstdlib>
#include <cmath>
#include <vector>
#include <thread>
#include <atomic>
#include <algorithm>
#include <unordered_map>
struct V{float x,y,z;};static V operator-(V a,V b){return{a.x-b.x,a.y-b.y,a.z-b.z};}static V operator+(V a,V b){return{a.x+b.x,a.y+b.y,a.z+b.z};}static V operator*(V a,float s){return{a.x*s,a.y*s,a.z*s};}static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static float d2(V p,V a,V b,V c){V ab=b-a,ac=c-a,ap=p-a;float d1=dot(ab,ap),d2=dot(ac,ap);auto L=[&](V q){V d=p-q;return dot(d,d);};if(d1<=0&&d2<=0)return L(a);V bp=p-b;float d3=dot(ab,bp),d4=dot(ac,bp);if(d3>=0&&d4<=d3)return L(b);float vc=d1*d4-d3*d2;if(vc<=0&&d1>=0&&d3<=0)return L(a+ab*(d1/(d1-d3+1e-20f)));V cp=p-c;float d5=dot(ab,cp),d6=dot(ac,cp);if(d6>=0&&d5<=d6)return L(c);float vb=d5*d2-d1*d6;if(vb<=0&&d2>=0&&d6<=0)return L(a+ac*(d2/(d2-d6+1e-20f)));float va=d3*d6-d5*d4;if(va<=0&&d4-d3>=0&&d5-d6>=0)return L(b+(c-b)*((d4-d3)/(d4-d3+d5-d6+1e-20f)));float q=1/(va+vb+vc+1e-30f);return L(a+ab*(vb*q)+ac*(vc*q));}
static std::vector<V> rd(const char*f){FILE*h=fopen(f,"rb");fseek(h,0,SEEK_END);long n=ftell(h)/12;rewind(h);std::vector<V> v(n);if(fread(v.data(),12,n,h)!=(size_t)n)exit(1);fclose(h);return v;}
int main(int,char**a){auto T=rd(a[1]),P=rd(a[2]);float M=atof(a[4]);const float C=std::max(.1f,M);auto K=[&](int x,int y,int z){return((uint64_t)(x+8192)<<40)|((uint64_t)(y+8192)<<20)|(uint64_t)(z+8192);};auto F=[&](float v){return(int)std::floor(v/C);};std::unordered_map<uint64_t,std::vector<uint32_t>> G;for(auto&p:P)for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)for(int k=-1;k<2;k++)G[K(F(p.x)+i,F(p.y)+j,F(p.z)+k)];
  for(size_t t=0;t<T.size();t+=3){V l=T[t],h=T[t];for(int q=1;q<3;q++){V v=T[t+q];l={std::min(l.x,v.x),std::min(l.y,v.y),std::min(l.z,v.z)};h={std::max(h.x,v.x),std::max(h.y,v.y),std::max(h.z,v.z)};}for(int x=F(l.x);x<=F(h.x);x++)for(int y=F(l.y);y<=F(h.y);y++)for(int z=F(l.z);z<=F(h.z);z++){auto g=G.find(K(x,y,z));if(g==G.end())continue;V m={(x+.5f)*C,(y+.5f)*C,(z+.5f)*C};if(d2(m,T[t],T[t+1],T[t+2])<.76f*C*C)g->second.push_back(t);}}
  std::vector<float> o(P.size());std::atomic<size_t> n{0};std::vector<std::thread> W;for(unsigned w=0;w<std::thread::hardware_concurrency();w++)W.emplace_back([&]{for(;;){size_t i=n.fetch_add(256);if(i>=P.size())return;for(size_t e=std::min(i+256,P.size());i<e;i++){V p=P[i];float b=M*M;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){auto g=G.find(K(F(p.x)+x,F(p.y)+y,F(p.z)+z));for(auto t:g->second)b=std::min(b,d2(p,T[t],T[t+1],T[t+2]));}o[i]=std::sqrt(b);}}});for(auto&t:W)t.join();FILE*h=fopen(a[3],"wb");fwrite(o.data(),4,o.size(),h);fclose(h);}
