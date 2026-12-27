// kitpack.cpp DIR OUT.glb — the shapes that move in the game (giant clam, fish, jellyfish, turtles, rays, whale) as one GLB, one mesh for each, with the shadow they throw on themselves
#include "geom.h"
#include "w2_flat.h"
#include "glb.h"
#include <map>
int main(int,char**a){std::string dir=a[1];auto P=loadParts(dir+"/kit.bin");std::vector<std::string> nm;{FILE*f=fopen((dir+"/kit.tsv").c_str(),"r");char l[256];while(f&&fgets(l,256,f)){int i,t;char n[128];if(sscanf(l,"%d\t%127[^\t]\t%d",&i,n,&t)==3){nm.resize(std::max<size_t>(nm.size(),i+1));nm[i]=n;}}}
  std::map<int,std::vector<const OPart*>> by;for(auto&p:P)by[p.inst].push_back(&p);Glb G;struct KV{uint16_t p[4];int8_t n[4];uint8_t c[4];uint16_t m[2];};static_assert(sizeof(KV)==20,"");
  std::vector<GlbAttr> at={{"POSITION",5123,3,"VEC3",false,0},{"NORMAL",5120,4,"VEC4",true,8},{"_C",5121,4,"VEC4",true,12},{"_M",5123,2,"VEC2",false,16}};
  for(auto&q:by){std::vector<OPart> tmp;for(auto p:q.second)tmp.push_back(*p);Flat F;{std::vector<const OPart*> v;for(auto&p:tmp)v.push_back(&p);F.build(v);}vec3 lo(INF),hi(-INF);size_t nv=0;for(auto&p:tmp)for(auto&v:p.V){lo=vmin(lo,v.p);hi=vmax(hi,v.p);nv++;}vec3 e=vmax(hi-lo,vec3(1e-5f));float R=length(e);std::vector<uint8_t> B(nv*20);std::vector<uint32_t> I;size_t o=0;
    for(auto&p:tmp){pfor(p.V.size(),[&](size_t i){auto&v=p.V[i];KV k;memset(&k,0,20);Rng r(i*31+5);Frame f(v.n);float w=0;const int N=96;for(int s=0;s<N;s++){vec3 d=f.toWorld(cosHemi({(s+r.f())/N,r.f()}));if(!F.occ(v.p+v.n*(R*.0015f),d,R*1e-4f,R))w+=1;}for(int j=0;j<3;j++){k.p[j]=(uint16_t)std::lround(65535*sat((v.p[j]-lo[j])/e[j]));k.n[j]=(int8_t)std::lround(127*clampf(v.n[j],-1,1));k.c[j]=(uint8_t)std::lround(255*std::sqrt(sat(v.col[j])));}k.n[3]=(int8_t)std::lround(127*w/N);k.c[3]=(uint8_t)std::lround(255*sat(v.tip));k.m[0]=p.mat;k.m[1]=(uint16_t)std::lround(65535*sat((v.ph+4)/20.f));memcpy(&B[(o+i)*20],&k,20);},64);for(auto i:p.I)I.push_back(o+i);o+=p.V.size();}
    float l0[3]={0,0,0},h1[3]={65535,65535,65535};int k=G.mesh(nm[q.first],B,20,I,at,l0,h1);auto S=Glb::S;G.node(nm[q.first],k,",\"translation\":["+S(lo.x)+","+S(lo.y)+","+S(lo.z)+"],\"scale\":["+S(e.x/65535)+","+S(e.y/65535)+","+S(e.z/65535)+"]");}
  G.write(a[2]);fflush(stdout);_exit(0);}
