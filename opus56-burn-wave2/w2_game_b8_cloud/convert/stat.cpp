#include "../src/render/render.h"
#include "game_path.h"
#include "simp.h"
#include <sys/stat.h>
#include <chrono>
void buildCore(Scene&S,World&W,CloudField&C,bool noPrincess);
int main(int c,char**v){auto T0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-T0).count();};
  g_threads=4;std::string cache=v[1];float K=c>2?atof(v[2]):1;World W;W.build(1,cache);Sky sky;sky.build(W.sunDir,1);CloudField C;C.build(W,sky,cache,true);Scene S;S.mat("terrain",Mat(V3(.5f),.9f,Pat::Terrain));buildCore(S,W,C,false);
  for(int n=1;n<=9;n++)for(ZoneReg*z=ZoneReg::head;z;z=z->next)if(z->n==n){Rng R(1*1000003ull+n*7717);S.curZone=n;z->fn(S,W,R);}
  fprintf(stderr,"built %.1f\n",el());
  Spline L=gameLoop(W);printf("loop len %.1f\n",L.length());std::vector<V3> rp;for(float s=0;s<L.length();s+=8)rp.push_back(L.at(s)+V3(0,3,0));
  std::vector<int> lev(S.insts.size());std::vector<float> dd(S.insts.size());std::vector<char> use(S.insts.size(),1);
  parFor((int)S.insts.size(),[&](int i){const Inst&in=S.insts[i];const Mesh&m=*S.meshes[in.mesh];Box3 b=m.bb.xf(in.m);auto db=[&](V3 p){V3 q=vmax(vmax(b.lo-p,p-b.hi),V3(0));return len(q);};float d=1e9;for(auto&p:rp)d=std::min(d,db(p));float dr=std::max(9.f,.8f*d-6)*1.3f;float ds=1e9;for(float x=-13;x<=12;x+=2.5f)ds=std::min(ds,db({x,1.2f,-.5f}));ds=std::max(3.5f,ds*.85f);float D=std::min(dr,ds);dd[i]=D;float px=.0009f*D;float sc=cbrtf(std::fabs(in.m.det()));bool em=!m.sm.empty();if(len(m.bb.size())*sc<1.2f*px&&!em)use[i]=0;lev[i]=std::max(0,(int)floorf(2*log2f(px*K/sc/.0008f)));},256);
  std::map<std::pair<int,int>,int> key;for(size_t i=0;i<S.insts.size();i++)if(use[i]&&S.st[S.insts[i].sid].id.rfind("princess_",0)!=0)key[{S.insts[i].mesh,lev[i]}]++;std::vector<std::pair<int,int>> ks;for(auto&k:key)ks.push_back(k.first);fprintf(stderr,"levels %zu  %.1f\n",ks.size(),el());
  std::vector<SM> out(ks.size());parFor((int)ks.size(),[&](int i){out[i]=simplifyMesh(S,*S.meshes[ks[i].first],.0008f*powf(2,ks[i].second*.5f),ks[i].first);});
  fprintf(stderr,"simplified %.1f\n",el());std::map<std::pair<int,int>,int> kid;for(size_t i=0;i<ks.size();i++)kid[ks[i]]=(int)i;
  std::vector<double> t0(S.st.size()),t1(S.st.size()),v1(S.st.size());std::vector<int> ni(S.st.size()),nu(S.st.size());std::vector<float> md(S.st.size(),1e9);for(size_t i=0;i<S.insts.size();i++){int s=S.insts[i].sid;ni[s]++;t0[s]+=S.meshes[S.insts[i].mesh]->T.size();md[s]=std::min(md[s],dd[i]);auto it=kid.find({S.insts[i].mesh,lev[i]});if(!use[i]||it==kid.end())continue;nu[s]++;t1[s]+=out[it->second].tris();v1[s]+=out[it->second].P.size();}
  std::map<int,std::array<double,3>> zz;double A=0,B=0,Vv=0;std::vector<int> o;for(size_t s=0;s<S.st.size();s++){A+=t0[s];B+=t1[s];Vv+=v1[s];zz[S.st[s].zone][0]+=t0[s];zz[S.st[s].zone][1]+=t1[s];zz[S.st[s].zone][2]+=v1[s];o.push_back((int)s);}
  printf("total %.1fM -> %.3fM tris %.3fM verts\n",A*1e-6,B*1e-6,Vv*1e-6);for(auto&z:zz)printf(" z%d %.1fM -> %.3fM  v%.3fM\n",z.first,z.second[0]*1e-6,z.second[1]*1e-6,z.second[2]*1e-6);
  std::sort(o.begin(),o.end(),[&](int a,int b){return t1[a]>t1[b];});for(int i=0;i<110&&i<(int)o.size();i++){int s=o[i];printf("%s z%d d=%.0f n=%d/%d %.0fk->%.1fk\n",S.st[s].id.c_str(),S.st[s].zone,md[s],nu[s],ni[s],t0[s]*1e-3,t1[s]*1e-3);}
  fprintf(stderr,"done %.1f\n",el());}
